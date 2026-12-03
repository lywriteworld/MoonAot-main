using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using MoonAot.Store;

namespace MoonAot.Services;

public sealed class OnlineCoverHit
{
    public string Title { get; set; } = "";
    public string Subtitle { get; set; } = "";
    public string Url { get; set; } = "";
    public string ThumbUrl { get; set; } = "";
    public string? ThumbData { get; set; }   // 后端抓取的缩略图 dataUrl，绕过前端防盗链
    public int Score { get; set; }
}

/// <summary>
/// 在线封面搜索（参考静读天下 cover_search_engine / PrefDownloadCover / coverDownloadList）。
/// 使用其内置的豆瓣图书搜索源；单本、用户主动触发，避免批量抓取被限流。
/// </summary>
public sealed class InnerCoverDto
{
    public int Index { get; set; }
    public string Label { get; set; } = "";
    public string Source { get; set; } = "";
    public string DataUrl { get; set; } = "";
}

public sealed class CoverPickerDto
{
    public bool Ok { get; set; } = true;
    public string? Error { get; set; }
    public string Query { get; set; } = "";
    public List<OnlineCoverHit> Online { get; set; } = new();
    public List<InnerCoverDto> Inner { get; set; } = new();
}

public static class OnlineCoverService
{
    private static readonly HttpClient Http = BuildClient();

    private static HttpClient BuildClient()
    {
        var c = new HttpClient { Timeout = TimeSpan.FromSeconds(15) };
        c.DefaultRequestHeaders.Add("User-Agent",
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36");
        c.DefaultRequestHeaders.Add("Accept", "text/html,application/xhtml+xml");
        return c;
    }

    /// <summary>清洗 z-lib 风格书名为搜索词：去掉作者前缀、副标题、版次噪声。</summary>
    public static string CleanQuery(string? title)
    {
        var t = (title ?? "").Trim();
        var m = Regex.Match(t, @"^[^《》]{1,12}《([^》]+)》");
        if (m.Success) t = m.Groups[1].Value;
        t = Regex.Split(t, @"[（(\[【;；:：,，]")[0];
        t = Regex.Replace(t, @"(修订版|珍藏版|完整版|第[0-9一二三四五六七八九十]+版|畅销\d+年.*|全集|上下册)$", "").Trim();
        return t.Length > 16 ? t[..16] : t;
    }

    private static string Norm(string? s) =>
        Regex.Replace(s ?? "", @"[\s\(\)（）\[\]【】《》,，。\.\-_:：;；!！?？'""“”]", "").ToLowerInvariant();

    private static int Score(string query, string? author, string itemTitle, string abstractText)
    {
        var b = Norm(query);
        var t = Norm(itemTitle);
        if (b.Length == 0 || t.Length == 0) return 0;
        int s = t == b ? 100 : (b.Contains(t) || t.Contains(b)) ? 80
            : (int)(b.ToHashSet().Intersect(t.ToHashSet()).Count() / (double)Math.Max(1, b.ToHashSet().Count) * 60);
        var ab = Norm(abstractText);
        var au = Norm(author);
        if (au.Length > 0 && ab.Contains(au)) s += 20;
        return s;
    }

    /// <summary>按书名+作者搜索候选封面，返回按匹配度排序的结果。</summary>
    public static async Task<List<OnlineCoverHit>> SearchAsync(string? title, string? author)
    {
        var q = CleanQuery(title);
        if (q.Length == 0) return new List<OnlineCoverHit>();
        var queries = new List<string> { q };
        if (!string.IsNullOrWhiteSpace(author)) queries.Add(q + " " + author.Trim());

        var byUrl = new Dictionary<string, OnlineCoverHit>(StringComparer.Ordinal);
        foreach (var query in queries)
        {
            try
            {
                var url = "https://search.douban.com/book/subject_search?search_text=" + Uri.EscapeDataString(query);
                using var resp = await Http.GetAsync(url);
                if (!resp.IsSuccessStatusCode) continue;
                var html = await resp.Content.ReadAsStringAsync();
                var m = Regex.Match(html, @"window\.__DATA__\s*=\s*(\{.*?\});", RegexOptions.Singleline);
                if (!m.Success) continue;
                using var doc = JsonDocument.Parse(m.Groups[1].Value);
                if (!doc.RootElement.TryGetProperty("items", out var items)) continue;
                int best = 0;
                foreach (var it in items.EnumerateArray())
                {
                    var itTitle = GetStr(it, "title");
                    var cover = GetStr(it, "cover_url");
                    if (string.IsNullOrEmpty(cover)) continue;
                    var abstractText = GetStr(it, "abstract");
                    var sc = Score(q, author, itTitle, abstractText);
                    best = Math.Max(best, sc);
                    if (sc < 45) continue;
                    var large = cover.Replace("/subject/m/", "/subject/l/", StringComparison.OrdinalIgnoreCase);
                    if (!byUrl.ContainsKey(large))
                        byUrl[large] = new OnlineCoverHit
                        {
                            Title = itTitle,
                            Subtitle = abstractText.Length > 60 ? abstractText[..60] : abstractText,
                            Url = large,
                            ThumbUrl = cover,
                            Score = sc,
                        };
                }
                if (best >= 80) break; // 已有高置信结果，不再追加请求
            }
            catch (Exception ex) { Log.Warn("在线封面搜索失败: " + ex.Message); }
        }
        return byUrl.Values.OrderByDescending(h => h.Score).Take(12).ToList();
    }

    /// <summary>下载选中的封面；仅允许豆瓣图片域名，避免 SSRF。</summary>
    public static async Task<byte[]?> DownloadAsync(string? url)
    {
        if (string.IsNullOrWhiteSpace(url)) return null;
        if (!Uri.TryCreate(url, UriKind.Absolute, out var u) ||
            u.Scheme != "https" ||
            !(u.Host.EndsWith("doubanio.com", StringComparison.OrdinalIgnoreCase) ||
              u.Host.EndsWith("douban.com", StringComparison.OrdinalIgnoreCase)))
            return null;
        try
        {
            using var req = new HttpRequestMessage(HttpMethod.Get, u);
            req.Headers.Referrer = new Uri("https://book.douban.com/");
            using var resp = await Http.SendAsync(req);
            if (!resp.IsSuccessStatusCode) return null;
            var data = await resp.Content.ReadAsByteArrayAsync();
            if (data.Length < 2048 || !CoverService.IsImageMagic(data)) return null;
            return data;
        }
        catch (Exception ex) { Log.Warn("下载在线封面失败: " + ex.Message); return null; }
    }

    private static string GetStr(JsonElement e, string name) => JsonUtil.GetStr(e, name) ?? "";
}
