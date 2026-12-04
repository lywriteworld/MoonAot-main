using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using MoonAot.Store;

namespace MoonAot.Services;

/// <summary>
/// 全书正文抽取与检索（C-01/C-02）。
/// 服务端可直接读 TXT/MD/FB2/EPUB；PDF、MOBI、扫描件没有可用的服务端文字层时，
/// 由阅读器把已渲染页面的文字通过 POST /api/ai/booktext 增量推送上来，
/// 两者共用同一份按「书籍指纹」失效的缓存，不必全量重扫。
/// </summary>
public static class AiBookText
{
    private const int MaxRawChars = 8_000_000;
    private const int MaxChunks = 1500;
    private const int ChunkSize = 700;

    private static string Fingerprint(BookRecord b)
    {
        try
        {
            var fi = new FileInfo(b.FilePath);
            return fi.Length + ":" + fi.LastWriteTimeUtc.Ticks;
        }
        catch { return b.FilePath + ":" + b.FileSize; }
    }

    private static string CacheJson(BookTextResult r) => JsonSerializer.Serialize(r, Info<BookTextResult>.I);

    private static BookTextResult? ReadCache(string bookId)
    {
        var raw = AiStore.Get("booktext", bookId);
        if (string.IsNullOrWhiteSpace(raw)) return null;
        try { return JsonSerializer.Deserialize(raw!, Info<BookTextResult>.I); }
        catch { return null; }
    }

    public static BookTextResult Get(string bookId, bool rebuild = false)
    {
        // 先读缓存：阅读器推送的正文即便对应书籍已不在书库也应可检索（崩溃恢复场景）。
        var cached = rebuild ? null : ReadCache(bookId);
        var b = DbStore.Instance.GetBook(bookId);
        var fp = b == null ? "" : Fingerprint(b);
        if (cached != null && cached.Chunks.Count > 0 && (cached.Pushed || (fp.Length > 0 && cached.Fingerprint == fp)))
            return cached;
        if (b == null) return new BookTextResult { BookId = bookId, Note = "未找到该书籍。" };

        var result = Extract(b);
        result.BookId = bookId;
        result.Fingerprint = fp;
        AiStore.Set("booktext", bookId, CacheJson(result));
        return result;
    }

    /// <summary>阅读器推送的增量正文（PDF/MOBI/扫描件走这条路径）。</summary>
    public static bool Push(string bookId, string fingerprint, List<BookTextChunk> chunks)
    {
        if (string.IsNullOrWhiteSpace(bookId)) return false;
        var existing = ReadCache(bookId) ?? new BookTextResult { BookId = bookId };
        // 同一指纹的重复段落按「章节 + 文本前 40 字」去重，实现增量构建而非全量覆盖。
        var seen = new HashSet<string>(StringComparer.Ordinal);
        foreach (var c in existing.Chunks) seen.Add(c.Chapter + "|" + Head(c.Text));
        foreach (var c in chunks ?? new List<BookTextChunk>())
        {
            if (string.IsNullOrWhiteSpace(c.Text)) continue;
            var k = c.Chapter + "|" + Head(c.Text);
            if (!seen.Add(k)) continue;
            existing.Chunks.Add(new BookTextChunk { Chapter = c.Chapter ?? "", Text = c.Text.Trim() });
        }
        for (int i = 0; i < existing.Chunks.Count && i < MaxChunks; i++) existing.Chunks[i].Index = i;
        if (existing.Chunks.Count > MaxChunks)
            existing.Chunks.RemoveRange(MaxChunks, existing.Chunks.Count - MaxChunks);
        existing.Ok = true;
        existing.Pushed = true;
        existing.Fingerprint = string.IsNullOrWhiteSpace(fingerprint) ? existing.Fingerprint : fingerprint!;
        existing.Note = null;
        return AiStore.Set("booktext", bookId, CacheJson(existing));
    }

    private static string Head(string s)
    {
        var t = (s ?? "").Trim();
        return t.Length <= 40 ? t : t[..40];
    }

    private static BookTextResult Extract(BookRecord b)
    {
        var ext = Path.GetExtension(b.FilePath).ToLowerInvariant();
        var chunks = new List<BookTextChunk>();
        string? note = null;
        bool truncated = false;
        try
        {
            switch (ext)
            {
                case ".txt":
                case ".md":
                case ".markdown":
                    Split(TextCodec.ReadTxt(b.FilePath), "全文", chunks);
                    break;
                case ".fb2":
                    Split(StripMarkup(File.ReadAllText(b.FilePath, Encoding.UTF8), true), "全文", chunks);
                    break;
                case ".epub":
                    ExtractEpub(b.FilePath, chunks);
                    break;
                default:
                    note = ext switch
                    {
                        ".pdf" => "PDF 没有服务端文字层；阅读器会在翻页时把可见文字增量写入索引。",
                        ".mobi" or ".azw3" => "该格式由阅读器解析，翻页时增量写入索引。",
                        ".cbz" or ".cbr" or ".fbz" => "图像书没有正文文字，请使用图表讲解。",
                        _ => "当前格式暂不支持服务端全文抽取，可使用当前页朗读与 AI 问答。",
                    };
                    break;
            }
        }
        catch (Exception ex) { note = "正文抽取失败：" + ex.Message; }
        if (chunks.Count > MaxChunks) { chunks.RemoveRange(MaxChunks, chunks.Count - MaxChunks); truncated = true; }
        for (int i = 0; i < chunks.Count; i++) chunks[i].Index = i;
        return new BookTextResult
        {
            Ok = note == null, Chunks = chunks, Truncated = truncated, Note = note,
        };
    }

    private static void ExtractEpub(string path, List<BookTextChunk> chunks)
    {
        var zip = ZipLite.Open(path); // 可能返回 null
        if (zip == null) return;
        var entries = zip.Entries
            .Where(e => !e.IsDirectory &&
                (e.NameLower.EndsWith(".xhtml") || e.NameLower.EndsWith(".html") || e.NameLower.EndsWith(".htm")) &&
                !e.NameLower.Contains("nav") && !e.NameLower.Contains("toc"))
            .OrderBy(e => e.Name, StringComparer.OrdinalIgnoreCase)
            .ToList();
        int total = 0;
        foreach (var e in entries)
        {
            if (total > MaxRawChars || chunks.Count >= MaxChunks) break;
            var bytes = zip.Read(e);
            if (bytes == null || bytes.Length == 0) continue;
            var html = Encoding.UTF8.GetString(bytes);
            var heading = Regex.Match(html, @"<h[1-3][^>]*>(.*?)</h[1-3]>",
                RegexOptions.IgnoreCase | RegexOptions.Singleline);
            var chapter = heading.Success ? Clean(heading.Groups[1].Value) : Path.GetFileNameWithoutExtension(e.Name);
            var text = StripMarkup(html, false);
            total += text.Length;
            Split(text, chapter, chunks);
        }
    }

    private static string StripMarkup(string html, bool keepParagraphs)
    {
        if (string.IsNullOrEmpty(html)) return "";
        var s = html;
        s = Regex.Replace(s, @"<(script|style)[^>]*>.*?</\1>", " ", RegexOptions.IgnoreCase | RegexOptions.Singleline);
        s = Regex.Replace(s, @"<!--.*?-->", " ", RegexOptions.Singleline);
        s = Regex.Replace(s, @"<(p|div|br|li|section|h[1-6]|tr)[^>]*>", "\n", RegexOptions.IgnoreCase);
        s = Regex.Replace(s, @"</(p|div|li|section|h[1-6]|tr)>", "\n", RegexOptions.IgnoreCase);
        s = Regex.Replace(s, @"<[^>]+>", keepParagraphs ? "\n" : " ");
        s = System.Net.WebUtility.HtmlDecode(s);
        s = Regex.Replace(s, @"[ \t\u00a0]+", " ");
        s = Regex.Replace(s, @"\n{3,}", "\n\n");
        return s.Trim();
    }

    private static string Clean(string s) => Regex.Replace(StripMarkup(s, false), @"\s+", " ").Trim();

    private static void Split(string text, string chapter, List<BookTextChunk> chunks)
    {
        if (string.IsNullOrWhiteSpace(text)) return;
        var paras = Regex.Split(text, @"\n+\s*|\r\n+");
        var sb = new StringBuilder();
        foreach (var raw in paras)
        {
            var p = raw.Trim();
            if (p.Length == 0) continue;
            if (sb.Length + p.Length > ChunkSize && sb.Length > 0)
            {
                chunks.Add(new BookTextChunk { Chapter = chapter, Text = sb.ToString().Trim() });
                sb.Clear();
                if (chunks.Count >= MaxChunks) return;
            }
            if (sb.Length > 0) sb.Append('\n');
            sb.Append(p);
        }
        if (sb.Length > 0 && chunks.Count < MaxChunks)
            chunks.Add(new BookTextChunk { Chapter = chapter, Text = sb.ToString().Trim() });
    }

    /// <summary>关键词检索（C-01）。语义检索由前端把候选段交给模型重排（C-03）。</summary>
    public static AiSearchResult Search(AiSearchRequest req)
    {
        var res = new AiSearchResult();
        var q = (req?.Query ?? "").Trim();
        if (string.IsNullOrWhiteSpace(q) || string.IsNullOrWhiteSpace(req?.BookId))
            return new AiSearchResult { Ok = false, Note = "请输入检索内容。" };
        var book = Get(req!.BookId);
        var terms = q.Split(new[] { ' ', '\t', ',', '，', '、', ';' }, StringSplitOptions.RemoveEmptyEntries)
            .Where(t => t.Length > 0).Distinct().Take(8).ToList();
        var hits = new List<AiSearchHit>();
        foreach (var c in book.Chunks)
        {
            int score = 0;
            foreach (var t in terms)
            {
                var count = CountOccurrences(c.Text, t);
                if (count > 0) score += Math.Min(count, 5) * (t.Length > 1 ? 2 : 1);
            }
            if (score > 0) hits.Add(new AiSearchHit
            {
                Index = c.Index, Chapter = c.Chapter, Score = score,
                Text = c.Text.Length > 420 ? c.Text[..420] : c.Text,
            });
        }
        res.Hits = hits.OrderByDescending(h => h.Score)
            .ThenBy(h => h.Index)
            .Take(Math.Clamp(req!.Limit <= 0 ? 20 : req.Limit, 1, 60)).ToList();
        res.Ok = true;
        res.Note = book.Note;
        return res;
    }

    private static int CountOccurrences(string text, string term)
    {
        int n = 0, i = 0;
        while ((i = text.IndexOf(term, i, StringComparison.OrdinalIgnoreCase)) >= 0)
        { n++; i += Math.Max(1, term.Length); if (n >= 6) break; }
        return n;
    }
}
