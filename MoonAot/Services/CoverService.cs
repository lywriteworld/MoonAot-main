using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Xml;
using SD = System.Drawing;

namespace MoonAot.Services;

/// <summary>
/// 封面提取（无第三方依赖）：
///  - EPUB：container.xml → OPF manifest，按 cover-image / meta cover / 图片项 顺序挑选，并校验图片魔数；
///  - PDF：扫描前 8MB 的内嵌 JPEG；
///  - MOBI/AZW3：EXTH 201/202 缩略图，失败时回退 FirstImageRecord。
/// </summary>
public static class CoverService
{
    /// <summary>封面候选（参考静读天下 getInnerCoverImages：列出所有候选再挑最像封面的）。</summary>
    public sealed class CoverCandidate
    {
        public byte[] Data = Array.Empty<byte>();
        public string Source = "";        // embedded / page1 / page2 / page3 / mobi
        public string Ext = ".jpg";
        public int Width, Height, Score;
        public string? Label;             // 供 UI 展示（如"书内封面 / 第 2 页"）
    }

    /// <summary>统一封面 dispatcher（参考 calibre-web BookMeta）：收集全部候选并按质量打分排序。</summary>
    public static List<CoverCandidate> ExtractCandidates(string path, string format)
    {
        var list = new List<CoverCandidate>();
        try
        {
            switch (format)
            {
                case "EPUB":
                {
                    var d = TryEpub(path, out var ex);
                    if (d != null) list.Add(new CoverCandidate { Data = d, Source = "embedded", Ext = ex, Label = "书内封面" });
                    break;
                }
                case "PDF":
                    list.AddRange(CollectPdfCandidates(path));
                    break;
                case "MOBI":
                case "AZW3":
                case "AZW":
                {
                    var d = TryMobiThumbnail(path, out var ex);
                    if (d != null) list.Add(new CoverCandidate { Data = d, Source = "embedded", Ext = ex, Label = "书内封面" });
                    break;
                }
                case "CBZ":
                {
                    var d = TryCbzFirstImage(path, out var ex);
                    if (d != null) list.Add(new CoverCandidate { Data = d, Source = "embedded", Ext = ex, Label = "首图封面" });
                    break;
                }
            }
        }
        catch { }
        foreach (var c in list) c.Score = ScoreCandidate(c);
        return list.OrderByDescending(c => c.Score).ToList();
    }

    /// <summary>兼容旧调用：返回质量分最高的候选。</summary>
    public static byte[]? Extract(string path, string format, out string ext)
    {
        ext = ".jpg";
        var best = ExtractCandidates(path, format).FirstOrDefault();
        if (best == null) return null;
        ext = best.Ext;
        return best.Data;
    }

    /// <summary>
    /// 封面质量评分（参考静读天下 MEASURE_COVER_RATIO / isCoverHeightError / verifyBookCoverSizes）：
    /// 竖版比例、分辨率、非空白内容三项加权，排除扉页/版权页/横版内页图。
    /// </summary>
    private static int ScoreCandidate(CoverCandidate c)
    {
        int score = 0;
        try
        {
            using var ms = new MemoryStream(c.Data);
            using var img = SD.Image.FromStream(ms);
            c.Width = img.Width; c.Height = img.Height;
            double ratio = (double)c.Height / Math.Max(1, c.Width);
            score += ratio >= 1.3 ? 45 : ratio >= 1.15 ? 32 : ratio >= 1.0 ? 12 : -30;
            if (c.Width >= 500 && c.Height >= 650) score += 20;
            else if (c.Width >= 300 && c.Height >= 400) score += 12;
            else score -= 12;

            // 内容方差：纯白/单色的扉页、空白页直接降权
            using var small = new SD.Bitmap(32, 32);
            using (var gg = SD.Graphics.FromImage(small))
            {
                gg.InterpolationMode = SD.Drawing2D.InterpolationMode.Low;
                gg.DrawImage(img, 0, 0, 32, 32);
            }
            double sum = 0, sum2 = 0; int n = 0, colorful = 0;
            for (int y = 0; y < 32; y += 2)
                for (int x = 0; x < 32; x += 2)
                {
                    var p = small.GetPixel(x, y);
                    double l = p.R * 0.30 + p.G * 0.59 + p.B * 0.11;
                    sum += l; sum2 += l * l; n++;
                    int mx = Math.Max(p.R, Math.Max(p.G, p.B));
                    int mn = Math.Min(p.R, Math.Min(p.G, p.B));
                    if (mx - mn > 35 && mx < 245) colorful++;
                }
            double mean = sum / Math.Max(1, n);
            double var = sum2 / Math.Max(1, n) - mean * mean;
            score += var > 900 ? 25 : var > 220 ? 12 : -40;
            // 彩色封面加分（目录/正文页几乎全是黑白）
            double colorFrac = (double)colorful / Math.Max(1, n);
            score += colorFrac > 0.08 ? 16 : colorFrac > 0.03 ? 8 : 0;
        }
        catch { score -= 25; }

        // 书内显式封面最可信；PDF 第 1 页通常是封面/扉页，权重高于后面的目录/正文页
        if (c.Source == "embedded") score += 8;
        else if (c.Source == "page1") score += 36;
        else if (c.Source == "page2") score += 7;
        return score;
    }

    // ==================== EPUB ====================
    private sealed class OpfItem
    {
        public string Id = "", Href = "", MediaType = "", Properties = "";
    }

    private static byte[]? TryEpub(string path, out string ext)
    {
        ext = ".jpg";
        var zip = ZipLite.Open(path);
        if (zip == null) return null;

        var container = zip.Find("META-INF/container.xml");
        if (container == null) return null;
        var containerBytes = zip.Read(container);
        if (containerBytes == null) return null;
        var rootFile = ExtractXmlAttr(containerBytes, "rootfile", "full-path");
        if (rootFile == null) return null;

        var opfEntry = zip.Find(rootFile);
        if (opfEntry == null)
        {
            var fileName = Path.GetFileName(rootFile.Replace('\\', '/'));
            opfEntry = zip.Entries.FirstOrDefault(e => !e.IsDirectory &&
                e.NameLower.EndsWith("/" + fileName.ToLowerInvariant()));
        }
        if (opfEntry == null) return null;
        var opfBytes = zip.Read(opfEntry);
        if (opfBytes == null) return null;
        var opfText = Encoding.UTF8.GetString(opfBytes);

        var items = new List<OpfItem>();
        foreach (Match m in Regex.Matches(opfText, @"<item\s[^>]*>", RegexOptions.IgnoreCase))
        {
            var tag = m.Value;
            var item = new OpfItem
            {
                Id = GetAttr(tag, "id") ?? "",
                Href = GetAttr(tag, "href") ?? "",
                MediaType = (GetAttr(tag, "media-type") ?? "").ToLowerInvariant(),
                Properties = GetAttr(tag, "properties") ?? "",
            };
            if (item.Href.Length > 0) items.Add(item);
        }

        var candidates = new List<OpfItem>();
        // 1) EPUB3 properties="cover-image"
        candidates.AddRange(items.Where(i => i.Properties.Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Contains("cover-image", StringComparer.OrdinalIgnoreCase)));

        // 2) EPUB2 <meta name="cover" content="id">
        var metaCover = Regex.Match(opfText,
            @"<meta\s[^>]*name\s*=\s*['""]cover['""][^>]*>", RegexOptions.IgnoreCase);
        if (metaCover.Success)
        {
            var content = GetAttr(metaCover.Value, "content");
            if (!string.IsNullOrEmpty(content))
            {
                var byId = items.FirstOrDefault(i => string.Equals(i.Id, content, StringComparison.Ordinal));
                if (byId != null) candidates.Add(byId);
                else if (content.Contains('/')) // 少数书 content 直接是 href
                {
                    var byHref = items.FirstOrDefault(i => string.Equals(i.Href, content, StringComparison.OrdinalIgnoreCase));
                    if (byHref != null) candidates.Add(byHref);
                }
            }
        }

        // 3) id/href 含 cover 的图片
        candidates.AddRange(items.Where(i =>
            (i.MediaType.StartsWith("image/", StringComparison.Ordinal) ||
             IsImageExt(Path.GetExtension(i.Href))) &&
            ((i.Id + i.Href).Contains("cover", StringComparison.OrdinalIgnoreCase))));

        // 4) 所有图片（最后兜底，取尺寸足够大的第一张）
        var fallbackImages = items.Where(i =>
            i.MediaType.StartsWith("image/", StringComparison.Ordinal) ||
            IsImageExt(Path.GetExtension(i.Href))).ToList();
        candidates.AddRange(fallbackImages);

        var opfDir = Path.GetDirectoryName(rootFile.Replace('\\', '/'))?.Replace('\\', '/') ?? "";
        var tried = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        // 标记封面（cover-image / meta cover / 名字含 cover）：按声明顺序逐个尝试
        var marked = candidates.Take(candidates.Count - fallbackImages.Count).ToList();
        foreach (var item in marked)
        {
            var data = TryReadImage(zip, opfDir, item, tried, minBytes: 256, out ext);
            if (data != null) return data;
        }

        // 兜底：全部图片——竖图优先，其次文档声明顺序，最后体积（封面通常是靠前的竖版大图）
        var collected = new List<(OpfItem Item, byte[] Data, string Ext, int Index)>();
        int fi = 0;
        foreach (var item in fallbackImages)
        {
            var data = TryReadImage(zip, opfDir, item, tried, minBytes: 8 * 1024, out var fext);
            if (data != null) collected.Add((item, data, fext, fi));
            fi++;
        }
        foreach (var c in collected
            .OrderBy(c => JpegSize(c.Data, out int cw, out int ch) && cw > ch ? 1 : 0)
            .ThenBy(c => c.Index)
            .ThenByDescending(c => c.Data.Length))
        {
            ext = c.Ext;
            return c.Data;
        }
        return null;
    }

    private static byte[]? TryReadImage(ZipLite zip, string opfDir, OpfItem item,
        HashSet<string> tried, int minBytes, out string ext)
    {
        ext = ".jpg";
        if (string.IsNullOrEmpty(item.MediaType) || !item.MediaType.StartsWith("image/", StringComparison.Ordinal))
        {
            // 未标 media-type 或不是图片时，按扩展名再判一次
            if (!IsImageExt(Path.GetExtension(item.Href))) return null;
        }
        var fullPath = NormalizeZipPath(string.IsNullOrEmpty(opfDir) ? item.Href : opfDir + "/" + item.Href);
        if (!tried.Add(fullPath)) return null;

        var entry = zip.Find(fullPath);
        entry ??= zip.Entries.FirstOrDefault(e => !e.IsDirectory &&
            e.NameLower.EndsWith("/" + fullPath.ToLowerInvariant()));
        entry ??= zip.Entries.FirstOrDefault(e => !e.IsDirectory &&
            Path.GetFileName(e.NameLower) == Path.GetFileName(fullPath.ToLowerInvariant()));
        if (entry == null || entry.IsDirectory) return null;

        var data = zip.Read(entry);
        if (data == null || data.Length < minBytes || !IsImageMagic(data)) return null;
        ext = DetectImageExt(data, Path.GetExtension(entry.NameLower));
        return data;
    }

    private static string NormalizeZipPath(string p)
    {
        var parts = p.Split('/', StringSplitOptions.RemoveEmptyEntries);
        var stack = new List<string>();
        foreach (var part in parts)
        {
            if (part == ".") continue;
            if (part == "..") { if (stack.Count > 0) stack.RemoveAt(stack.Count - 1); continue; }
            stack.Add(part);
        }
        return string.Join('/', stack);
    }

    private static bool IsImageExt(string ext) => ext.ToLowerInvariant() is
        ".jpg" or ".jpeg" or ".png" or ".webp" or ".gif" or ".bmp" or ".avif";

    // ==================== PDF ====================
    /// <summary>PDF 候选：渲染前 3 页 + 书内嵌图片，全部交给质量评分挑选。</summary>
    private static List<CoverCandidate> CollectPdfCandidates(string path)
    {
        var list = new List<CoverCandidate>();
        // 1) 参考 calibre/Kavita/静读天下：渲染前几页（第一页常是扉页/版权页）
        var pages = PdfRenderer.RenderPages(path, 3);
        for (int i = 0; i < pages.Count; i++)
            list.Add(new CoverCandidate { Data = pages[i], Source = "page" + (i + 1), Ext = ".jpg", Label = $"第 {i + 1} 页" });

        try
        {
            using var fs = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read);
            var len = Math.Min(fs.Length, 32L * 1024 * 1024);
            var buf = new byte[len];
            int got = 0;
            while (got < len)
            {
                int n = fs.Read(buf, got, (int)(len - got));
                if (n <= 0) break;
                got += n;
            }
            // 2) 收集内嵌 JPEG，记录偏移与宽高
            var candidates = new List<(int Offset, int W, int H, int Size, byte[] Data)>();
            for (int i = 0; i < got - 3; i++)
            {
                if (buf[i] != 0xFF || buf[i + 1] != 0xD8 || buf[i + 2] != 0xFF) continue;
                int end = -1;
                for (int j = i + 3; j < got - 1; j++)
                {
                    if (buf[j] != 0xFF || buf[j + 1] != 0xD9) continue;
                    int size = j + 2 - i;
                    if (size >= 20 * 1024) end = j;
                    break;
                }
                if (end < 0) { i += 2; continue; }
                var data = new byte[end + 2 - i];
                Array.Copy(buf, i, data, 0, data.Length);
                if (!JpegSize(data, out int w, out int h)) { i = end; continue; }
                candidates.Add((i, w, h, data.Length, data));
                i = end;
            }
            foreach (var c in candidates
                .OrderBy(c => c.H > c.W ? 0 : 1)
                .ThenBy(c => c.Offset)
                .ThenByDescending(c => c.Size)
                .Take(6))
            {
                list.Add(new CoverCandidate { Data = c.Data, Source = "embedded", Ext = ".jpg", Label = "书内图片" });
            }
        }
        catch { }
        return list;
    }

    /// <summary>解析 JPEG SOF 段的宽高。</summary>
    private static bool JpegSize(byte[] d, out int w, out int h)
    {
        w = h = 0;
        int i = 2;
        while (i + 8 < d.Length)
        {
            if (d[i] != 0xFF) { i++; continue; }
            byte m = d[i + 1];
            if (m == 0xD8 || (m >= 0xD0 && m <= 0xD7)) { i += 2; continue; }
            if (m is 0xC0 or 0xC1 or 0xC2 or 0xC3)
            {
                h = (d[i + 5] << 8) | d[i + 6];
                w = (d[i + 7] << 8) | d[i + 8];
                return w > 0 && h > 0;
            }
            if (m == 0xD9 || m == 0xDA) return false;
            int segLen = (d[i + 2] << 8) | d[i + 3];
            if (segLen < 2) return false;
            i += 2 + segLen;
        }
        return false;
    }

    // ==================== MOBI ====================
    private static byte[]? TryMobiThumbnail(string path, out string ext)
    {
        ext = ".jpg";
        try
        {
            using var fs = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read);
            var head = new byte[78];
            if (fs.Read(head, 0, head.Length) != head.Length) return null;
            int recordCount = (head[76] << 8) | head[77]; // PalmDB 记录数是 2 字节，不是 4 字节
            if (recordCount <= 0 || recordCount > 200000) return null;

            var offsets = new long[Math.Min(recordCount, 1024)];
            var ofs = new byte[offsets.Length * 8];
            if (fs.Read(ofs, 0, ofs.Length) != ofs.Length) return null;
            for (int i = 0; i < offsets.Length; i++) offsets[i] = BE32(ofs, i * 8);

            long rec0Start = offsets[0];
            long rec0End = offsets.Length > 1 ? offsets[1] : Math.Min(fs.Length, rec0Start + 256 * 1024);
            int rec0Len = (int)Math.Min(Math.Max(1, rec0End - rec0Start), 512 * 1024);
            var rec0 = new byte[rec0Len];
            fs.Position = rec0Start;
            int got = 0;
            while (got < rec0Len)
            {
                int n = fs.Read(rec0, got, rec0Len - got);
                if (n <= 0) break;
                got += n;
            }
            if (got < 128) return null;
            if (Encoding.ASCII.GetString(rec0, 16, 4) != "MOBI") return null;

            int mobiHeaderLen = (int)BE32(rec0, 20);
            // FirstImageRecord 在 MOBI 头 0x5C，相对记录 0 的偏移是 16+0x5C=108
            int firstImageIndex = (int)BE32(rec0, 108);
            long? thumbOffset = null;
            long thumbLen = 0;

            // ⚠ EXTH flags 位于记录偏移 0x80（MOBI 头 0x70 + PalmDOC 16）
            int exthFlags = (int)BE32(rec0, 0x80);
            if ((exthFlags & 0x40) != 0)
            {
                int exthStart = 16 + mobiHeaderLen;
                if (exthStart + 12 <= rec0.Length && Encoding.ASCII.GetString(rec0, exthStart, 4) == "EXTH")
                {
                    int count = (int)BE32(rec0, exthStart + 8);
                    int pos = exthStart + 12;
                    for (int i = 0; i < count && pos + 8 <= rec0.Length; i++)
                    {
                        int type = (int)BE32(rec0, pos);
                        int recLen = (int)BE32(rec0, pos + 4);
                        if (recLen < 8 || pos + recLen > rec0.Length) break;
                        int dataLen = recLen - 8;
                        if (dataLen >= 4)
                        {
                            long val = BE32(rec0, pos + 8);
                            if (type == 201) thumbOffset = val;
                            else if (type == 202) thumbLen = val;
                        }
                        pos += recLen;
                    }
                }
            }

            if (thumbOffset is > 0 && thumbLen > 0)
            {
                // 官方 KindleUnpack 中 201 是文件绝对偏移；部分书籍给的是记录号，两种都尝试
                if (thumbOffset.Value + thumbLen <= fs.Length)
                {
                    fs.Position = thumbOffset.Value;
                    var data = new byte[thumbLen];
                    if (fs.Read(data, 0, data.Length) == data.Length && IsImageMagic(data))
                    {
                        ext = DetectImageExt(data, ".jpg");
                        return data;
                    }
                }
                if (thumbOffset.Value < recordCount)
                {
                    int idx = (int)thumbOffset.Value;
                    long start = offsets[idx];
                    long end = idx + 1 < offsets.Length ? offsets[idx + 1] : fs.Length;
                    long len = Math.Min(end - start, thumbLen > 0 ? thumbLen : end - start);
                    if (len > 0 && len < 32L * 1024 * 1024)
                    {
                        fs.Position = start;
                        var data = new byte[len];
                        if (fs.Read(data, 0, data.Length) == data.Length && IsImageMagic(data))
                        {
                            ext = DetectImageExt(data, ".jpg");
                            return data;
                        }
                    }
                }
            }

            // 回退：FirstImageRecord 起找第一张图片
            if (firstImageIndex > 0 && firstImageIndex < offsets.Length)
            {
                for (int idx = firstImageIndex; idx < offsets.Length && idx < firstImageIndex + 16; idx++)
                {
                    long start = offsets[idx];
                    long end = idx + 1 < offsets.Length ? offsets[idx + 1] : fs.Length;
                    long len = end - start;
                    if (len <= 0 || len > 32L * 1024 * 1024) continue;
                    var data = new byte[len];
                    fs.Position = start;
                    if (fs.Read(data, 0, data.Length) != data.Length) continue;
                    if (!IsImageMagic(data)) continue;
                    ext = DetectImageExt(data, ".jpg");
                    return data;
                }
            }
        }
        catch { }
        return null;
    }

    private static long BE32(byte[] buf, int off) =>
        (long)((uint)buf[off] << 24 | (uint)buf[off + 1] << 16 | (uint)buf[off + 2] << 8 | buf[off + 3]);

    /// <summary>CBZ 漫画：取包内第一张图片作为封面（按路径名自然排序）。</summary>
    private static byte[]? TryCbzFirstImage(string path, out string ext)
    {
        ext = ".jpg";
        try
        {
            var zip = ZipLite.Open(path);
            if (zip is null) return null;
            var img = zip.Entries
                .Where(e => !e.IsDirectory && IsImageExt(System.IO.Path.GetExtension(e.Name)))
                .OrderBy(e => e.NameLower, StringComparer.Ordinal)
                .FirstOrDefault();
            if (img is null) return null;
            var data = zip.Read(img);
            if (data == null || data.Length <= 256) return null;
            ext = System.IO.Path.GetExtension(img.Name).ToLowerInvariant();
            if (ext is not (".jpg" or ".jpeg" or ".png" or ".webp")) ext = ".jpg";
            return data;
        }
        catch { }
        return null;
    }

    // ==================== 生成式兜底封面 ====================

    /// <summary>
    /// 书内无封面时，按书名/作者/格式生成设计感竖版封面（GDI+）。
    /// 配色由书名哈希决定，同一本书每次生成结果稳定。
    /// </summary>
    /// <summary>
    /// 内置设计封面库（参考静读天下 DATABASE_CREATE_RANDOMCOVERS / cover100~105）：
    /// 6 套构图模板按书名哈希稳定分配，抽象图形为主、书名小字排版，避免"大字占位封面"。
    /// </summary>
    public static byte[]? GenerateFallback(string? title, string? author, string format)
    {
        try
        {
            const int W = 600, H = 840;
            var t = string.IsNullOrWhiteSpace(title) ? "未命名" : title.Trim();
            var a = string.IsNullOrWhiteSpace(author) ? "" : author.Trim();
            if (t.Length > 28) t = t[..28] + "…";
            if (a.Length > 18) a = a[..18] + "…";
            var hash = StableHash(t);
            int idx = (int)(hash % PALETTES.Length);
            var pal = PALETTES[idx];
            var fmt = (format ?? "").ToUpperInvariant() is "EPUB" or "PDF" or "MOBI" or "AZW3" or "MD"
                ? format!.ToUpperInvariant() : "TXT";

            using var bmp = new SD.Bitmap(W, H);
            using var g = SD.Graphics.FromImage(bmp);
            g.SmoothingMode = SD.Drawing2D.SmoothingMode.AntiAlias;
            g.TextRenderingHint = SD.Text.TextRenderingHint.AntiAlias;
            g.PixelOffsetMode = SD.Drawing2D.PixelOffsetMode.HighQuality;

            switch (idx)
            {
                case 0: DrawClassic(g, W, H, pal); break;
                case 1: DrawColorBlock(g, W, H, pal); break;
                case 2: DrawGridCard(g, W, H, pal); break;
                case 3: DrawArcs(g, W, H, pal); break;
                case 4: DrawSpine(g, W, H, pal); break;
                default: DrawWave(g, W, H, pal); break;
            }

            // 统一文字排版：小号书名（最多 2 行）+ 细线 + 作者 + 格式角标
            bool darkInk = idx is 1 or 2 or 4;
            DrawCaption(g, W, H, t, a, fmt, pal, darkInk);

            using var ms = new MemoryStream();
            using var cp = new SD.Imaging.EncoderParameters(1);
            cp.Param[0] = new SD.Imaging.EncoderParameter(SD.Imaging.Encoder.Quality, 88L);
            var codec = PdfRenderer.JpegCodec();
            if (codec != null) bmp.Save(ms, codec, cp);
            else bmp.Save(ms, SD.Imaging.ImageFormat.Jpeg);
            return ms.ToArray();
        }
        catch { return null; }
    }

    private static void DrawCaption(SD.Graphics g, int W, int H, string title, string author,
        string fmt, Palette pal, bool darkInk)
    {
        var ink = darkInk ? SD.Color.FromArgb(235, 34, 40, 48) : SD.Color.FromArgb(240, 248, 248, 250);
        var sub = darkInk ? SD.Color.FromArgb(170, 70, 76, 86) : SD.Color.FromArgb(170, 225, 228, 234);
        using var titleFont = new SD.Font(FontFamilyRef(), 27f, SD.FontStyle.Bold);
        using var smallFont = new SD.Font(FontFamilyRef(), 14f, SD.FontStyle.Regular);
        using var tagFont = new SD.Font(FontFamilyRef(), 12f, SD.FontStyle.Bold);

        // 书名最多 2 行，每行 12 字
        var lines = new List<string>();
        for (int i = 0; i < title.Length && lines.Count < 2; i += 12)
            lines.Add(title.Substring(i, Math.Min(12, title.Length - i)));
        if (lines.Count == 2 && title.Length > 24) lines[1] = lines[1].TrimEnd('…') + "…";

        float y = H - 168f;
        using var inkBr = new SD.SolidBrush(ink);
        foreach (var line in lines)
        {
            var lw = g.MeasureString(line, titleFont).Width;
            g.DrawString(line, titleFont, inkBr, 56f + 0f, y);
            y += titleFont.GetHeight(g) * 1.2f;
        }
        using var linePen = new SD.Pen(SD.Color.FromArgb(160, pal.Accent), 2.5f);
        g.DrawLine(linePen, 56, y + 8, 56 + 72, y + 8);
        if (author.Length > 0)
        {
            using var subBr = new SD.SolidBrush(sub);
            g.DrawString(author, smallFont, subBr, 56f, y + 20);
        }
        // 右上角格式小标签
        using var tagBr = new SD.SolidBrush(SD.Color.FromArgb(120, pal.Accent));
        g.FillRectangle(tagBr, W - 92, 40, 52, 24);
        using var tagInk = new SD.SolidBrush(SD.Color.White);
        var tw = g.MeasureString(fmt, tagFont).Width;
        g.DrawString(fmt, tagFont, tagInk, W - 92 + (52 - tw) / 2f, 44);
    }

    private static void DrawClassic(SD.Graphics g, int W, int H, Palette pal)
    {
        using var bg = new SD.Drawing2D.LinearGradientBrush(new SD.Rectangle(0, 0, W, H),
            pal.Top, pal.Bottom, 60f);
        g.FillRectangle(bg, 0, 0, W, H);
        using var frame = new SD.Pen(SD.Color.FromArgb(70, pal.Accent), 1.5f);
        g.DrawRectangle(frame, 34, 34, W - 68, H - 68);
        g.DrawRectangle(frame, 42, 42, W - 84, H - 84);
        using var ring = new SD.Pen(SD.Color.FromArgb(95, pal.Accent), 2f);
        for (int k = 0; k < 4; k++)
            g.DrawEllipse(ring, 110 + k * 32, 180 + k * 32, 380 - k * 64, 380 - k * 64);
        using var dot = new SD.SolidBrush(SD.Color.FromArgb(200, pal.Accent));
        g.FillEllipse(dot, 284, 354, 32, 32);
    }

    private static void DrawColorBlock(SD.Graphics g, int W, int H, Palette pal)
    {
        g.Clear(SD.Color.FromArgb(0xF2, 0xEF, 0xE8));
        using var top = new SD.SolidBrush(pal.Top);
        g.FillRectangle(top, 0, 0, W, 470);
        using var acc = new SD.SolidBrush(pal.Accent);
        g.FillRectangle(acc, 0, 462, W, 8);
        using var big = new SD.SolidBrush(SD.Color.FromArgb(38, SD.Color.White));
        g.FillEllipse(big, 300, 60, 380, 380);
        g.FillEllipse(big, 370, 130, 240, 240);
    }

    private static void DrawGridCard(SD.Graphics g, int W, int H, Palette pal)
    {
        using var bg = new SD.Drawing2D.LinearGradientBrush(new SD.Rectangle(0, 0, W, H),
            pal.Top, pal.Bottom, 45f);
        g.FillRectangle(bg, 0, 0, W, H);
        using var grid = new SD.Pen(SD.Color.FromArgb(28, SD.Color.White), 1f);
        for (int x = 0; x < W; x += 40) g.DrawLine(grid, x, 0, x, H);
        for (int y = 0; y < H; y += 40) g.DrawLine(grid, 0, y, W, y);
        using var card = new SD.SolidBrush(SD.Color.FromArgb(244, 246, 246, 242));
        g.FillRectangle(card, 70, 250, W - 140, 300);
        using var edge = new SD.Pen(SD.Color.FromArgb(150, pal.Accent), 2f);
        g.DrawRectangle(edge, 70, 250, W - 140, 300);
        using var mark = new SD.SolidBrush(pal.Accent);
        g.FillRectangle(mark, 70, 250, 6, 300);
    }

    private static void DrawArcs(SD.Graphics g, int W, int H, Palette pal)
    {
        using var bg = new SD.Drawing2D.LinearGradientBrush(new SD.Rectangle(0, 0, W, H),
            pal.Top, pal.Bottom, 30f);
        g.FillRectangle(bg, 0, 0, W, H);
        for (int k = 0; k < 6; k++)
        {
            using var p = new SD.Pen(SD.Color.FromArgb(40 + k * 20, pal.Accent), 2f + k);
            g.DrawArc(p, -260 - k * 40, H - 620 - k * 40, 900 + k * 80, 900 + k * 80, 250, 160);
        }
        using var dot = new SD.SolidBrush(SD.Color.FromArgb(180, pal.Accent));
        g.FillRectangle(dot, 56, 120, 46, 5);
    }

    private static void DrawSpine(SD.Graphics g, int W, int H, Palette pal)
    {
        g.Clear(SD.Color.FromArgb(0xEE, 0xEC, 0xE7));
        using var spine = new SD.SolidBrush(pal.Top);
        g.FillRectangle(spine, 0, 0, 66, H);
        using var acc = new SD.SolidBrush(pal.Accent);
        g.FillRectangle(acc, 66, 0, 5, H);
        using var line = new SD.Pen(SD.Color.FromArgb(60, pal.Top), 1f);
        for (int x = 110; x < W - 40; x += 34) g.DrawLine(line, x, 60, x, H - 220);
        using var box = new SD.SolidBrush(SD.Color.FromArgb(30, pal.Accent));
        g.FillRectangle(box, 100, 90, W - 170, 180);
    }

    private static void DrawWave(SD.Graphics g, int W, int H, Palette pal)
    {
        using var bg = new SD.Drawing2D.LinearGradientBrush(new SD.Rectangle(0, 0, W, H),
            pal.Top, pal.Bottom, 75f);
        g.FillRectangle(bg, 0, 0, W, H);
        for (int k = 0; k < 5; k++)
        {
            var pts = new List<SD.PointF>();
            int baseY = H - 300 + k * 46;
            for (int x = 0; x <= W; x += 12)
                pts.Add(new SD.PointF(x, baseY + (float)Math.Sin(x / 90.0 + k * 0.7) * (26 - k * 3)));
            pts.Add(new SD.PointF(W, H)); pts.Add(new SD.PointF(0, H));
            using var br = new SD.SolidBrush(SD.Color.FromArgb(28 + k * 16, pal.Accent));
            g.FillPolygon(br, pts.ToArray());
        }
        using var ring = new SD.Pen(SD.Color.FromArgb(70, SD.Color.White), 2f);
        g.DrawEllipse(ring, 220, 150, 160, 160);
    }

    /// <summary>稳定哈希（FNV-1a），保证同一书名跨进程生成同款配色。</summary>
    private static uint StableHash(string s)
    {
        uint h = 2166136261;
        foreach (char c in s)
        {
            h ^= c;
            h *= 16777619;
        }
        return h;
    }

    private static SD.FontFamily FontFamilyRef()
    {
        try { return new SD.FontFamily("Microsoft YaHei"); }
        catch { return SD.FontFamily.GenericSansSerif; }
    }

    private readonly record struct Palette(SD.Color Top, SD.Color Bottom, SD.Color Accent);

    private static readonly Palette[] PALETTES =
    {
        new(SD.Color.FromArgb(0x14, 0x1E, 0x33), SD.Color.FromArgb(0x24, 0x35, 0x55), SD.Color.FromArgb(0xC9, 0xA2, 0x61)), // 藏青+金
        new(SD.Color.FromArgb(0x1F, 0x3A, 0x34), SD.Color.FromArgb(0x2F, 0x55, 0x4B), SD.Color.FromArgb(0x8F, 0xC7, 0xA8)), // 墨绿
        new(SD.Color.FromArgb(0x2B, 0x2F, 0x38), SD.Color.FromArgb(0x45, 0x4B, 0x57), SD.Color.FromArgb(0xD8, 0xC3, 0xA5)), // 炭灰+米
        new(SD.Color.FromArgb(0x3A, 0x22, 0x2A), SD.Color.FromArgb(0x5A, 0x33, 0x3C), SD.Color.FromArgb(0xE0, 0xA8, 0x9C)), // 酒红
        new(SD.Color.FromArgb(0x1B, 0x2A, 0x44), SD.Color.FromArgb(0x33, 0x4C, 0x70), SD.Color.FromArgb(0x9E, 0xC5, 0xE8)), // 靛蓝
        new(SD.Color.FromArgb(0x33, 0x2B, 0x1E), SD.Color.FromArgb(0x55, 0x46, 0x31), SD.Color.FromArgb(0xD9, 0xB8, 0x82)), // 赭石
    };

    // ==================== 候选缓存 / UI 预览（参考静读天下 getInnerCoverImages / selectedInnerCover） ====================

    private static readonly System.Collections.Concurrent.ConcurrentDictionary<string,
        (DateTime Expire, List<CoverCandidate> Items)> CandidateCache = new();

    public static List<CoverCandidate> CandidatesFor(string bookId, string path, string format)
    {
        if (CandidateCache.TryGetValue(bookId, out var e) && e.Expire > DateTime.Now) return e.Items;
        var list = ExtractCandidates(path, format);
        CandidateCache[bookId] = (DateTime.Now.AddMinutes(10), list);
        return list;
    }

    public static byte[]? CandidateData(string bookId, int index)
    {
        if (!CandidateCache.TryGetValue(bookId, out var e) || e.Expire <= DateTime.Now) return null;
        return index >= 0 && index < e.Items.Count ? e.Items[index].Data : null;
    }

    /// <summary>候选图缩成小 JPEG dataUrl，供选封面弹窗展示。</summary>
    public static string? ToDataUrl(byte[] data, int width = 200)
    {
        try
        {
            using var ms = new MemoryStream(data);
            using var img = SD.Image.FromStream(ms);
            int h = Math.Max(1, (int)(img.Height * (width / (double)img.Width)));
            using var small = new SD.Bitmap(width, h);
            using (var g = SD.Graphics.FromImage(small))
            {
                g.InterpolationMode = SD.Drawing2D.InterpolationMode.HighQualityBicubic;
                g.DrawImage(img, 0, 0, width, h);
            }
            using var outMs = new MemoryStream();
            using var cp = new SD.Imaging.EncoderParameters(1);
            cp.Param[0] = new SD.Imaging.EncoderParameter(SD.Imaging.Encoder.Quality, 72L);
            var codec = PdfRenderer.JpegCodec();
            if (codec != null) small.Save(outMs, codec, cp);
            else small.Save(outMs, SD.Imaging.ImageFormat.Jpeg);
            return "data:image/jpeg;base64," + Convert.ToBase64String(outMs.ToArray());
        }
        catch { return null; }
    }

    // ==================== 工具 ====================
    public static bool IsImageMagic(byte[] data)    {
        if (data.Length >= 3 && data[0] == 0xFF && data[1] == 0xD8 && data[2] == 0xFF) return true;
        if (data.Length >= 8 && data[0] == 0x89 && data[1] == 0x50 && data[2] == 0x4E && data[3] == 0x47) return true;
        if (data.Length >= 6 && data[0] == 'G' && data[1] == 'I' && data[2] == 'F') return true;
        if (data.Length >= 12 && data[8] == 'W' && data[9] == 'E' && data[10] == 'B' && data[11] == 'P') return true;
        if (data.Length >= 2 && data[0] == 'B' && data[1] == 'M') return true;
        if (data.Length >= 12 && data[0] == 0x52 && data[1] == 0x49 && data[2] == 0x46 && data[3] == 0x46 &&
            data[8] == 'W' && data[9] == 'E' && data[10] == 'B' && data[11] == 'P') return true;
        return false;
    }

    public static string DetectImageExt(byte[] data, string fallback)
    {
        if (data.Length >= 3 && data[0] == 0xFF && data[1] == 0xD8 && data[2] == 0xFF) return ".jpg";
        if (data.Length >= 8 && data[0] == 0x89 && data[1] == 0x50 && data[2] == 0x4E && data[3] == 0x47) return ".png";
        if (data.Length >= 12 && data[8] == 'W' && data[9] == 'E' && data[10] == 'B' && data[11] == 'P') return ".webp";
        if (data.Length >= 6 && data[0] == 'G' && data[1] == 'I' && data[2] == 'F') return ".gif";
        if (data.Length >= 2 && data[0] == 'B' && data[1] == 'M') return ".bmp";
        return string.IsNullOrEmpty(fallback) ? ".jpg" : fallback;
    }

    private static string? ExtractXmlAttr(byte[] bytes, string tag, string attr)
    {
        try
        {
            var doc = new XmlDocument();
            doc.Load(XmlReader.Create(new MemoryStream(bytes)));
            var nodes = doc.GetElementsByTagName(tag);
            foreach (XmlNode n in nodes)
            {
                var v = n.Attributes?[attr]?.Value;
                if (!string.IsNullOrEmpty(v)) return v;
            }
        }
        catch { }
        return null;
    }

    private static string? GetAttr(string tag, string name)
    {
        var m = Regex.Match(tag, name + @"\s*=\s*['""]([^'""]*)['""]", RegexOptions.IgnoreCase);
        return m.Success ? m.Groups[1].Value : null;
    }
}
