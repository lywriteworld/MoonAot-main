using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using SD = System.Drawing;
using SDI = System.Drawing.Imaging;

namespace MoonAot.Services;

/// <summary>
/// PDF 首页渲染（参考 Kavita/Docnet 与 calibre/pdftoppm 的做法：PDF 封面 = 渲染第一页，而非抓内嵌图片）。
/// 使用官方 PDFium 二进制（随发布目录附带 pdfium.dll），纯 P/Invoke，NativeAOT 安全、完全离线。
/// </summary>
public static class PdfRenderer
{
    private const string Dll = "pdfium.dll";
    private static readonly object Gate = new();
    private static bool _initialized;
    private static bool _available = true;

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern void FPDF_InitLibrary();

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern IntPtr FPDF_LoadDocument(byte[] path, byte[] password);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern IntPtr FPDF_LoadMemDocument64(byte[] data, ulong size, byte[] password);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern int FPDF_GetPageCount(IntPtr doc);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern IntPtr FPDF_LoadPage(IntPtr doc, int pageIndex);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern double FPDF_GetPageWidth(IntPtr page);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern double FPDF_GetPageHeight(IntPtr page);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern IntPtr FPDFBitmap_CreateEx(int width, int height, int format, IntPtr firstScan, int stride);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern void FPDFBitmap_FillRect(IntPtr bitmap, int left, int top, int width, int height, uint color);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern void FPDF_RenderPageBitmap(IntPtr bitmap, IntPtr page, int startX, int startY,
        int sizeX, int sizeY, int rotate, int flags);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern IntPtr FPDFBitmap_GetBuffer(IntPtr bitmap);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern int FPDFBitmap_GetStride(IntPtr bitmap);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern void FPDFBitmap_Destroy(IntPtr bitmap);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern void FPDF_ClosePage(IntPtr page);

    [DllImport(Dll, CallingConvention = CallingConvention.Cdecl)]
    private static extern void FPDF_CloseDocument(IntPtr doc);

    /// <summary>渲染 PDF 第一页为 JPEG（兼容旧调用）。</summary>
    public static byte[]? RenderFirstPage(string path, int targetWidth = 600)
    {
        var pages = RenderPages(path, 1, targetWidth);
        return pages.Count > 0 ? pages[0] : null;
    }

    /// <summary>
    /// 渲染 PDF 前 count 页为 JPEG 列表（参考静读天下 pdfCheckBookcover / getInnerCoverImages：
    /// 第一页常是扉页/版权页，需要多页候选再挑最像封面的那张）。
    /// </summary>
    public static List<byte[]> RenderPages(string path, int count, int targetWidth = 600)
    {
        var result = new List<byte[]>();
        if (!_available || !File.Exists(path) || count <= 0) return result;
        lock (Gate)
        {
            try
            {
                if (!_initialized) { FPDF_InitLibrary(); _initialized = true; }

                IntPtr doc = IntPtr.Zero;
                try
                {
                    // 1) UTF-8 路径直接打开（PDFium Windows 版按 UTF-8 解析路径）
                    doc = FPDF_LoadDocument(Utf8Z(path), null!);
                    if (doc == IntPtr.Zero)
                    {
                        // 2) 中文路径兜底：整文件读入内存
                        var mem = File.ReadAllBytes(path);
                        doc = FPDF_LoadMemDocument64(mem, (ulong)mem.Length, null!);
                    }
                    if (doc == IntPtr.Zero) return result;
                    int pages = Math.Min(count, FPDF_GetPageCount(doc));
                    for (int pi = 0; pi < pages; pi++)
                    {
                        var page = FPDF_LoadPage(doc, pi);
                        if (page == IntPtr.Zero) continue;
                        try
                        {
                            double pw = FPDF_GetPageWidth(page), ph = FPDF_GetPageHeight(page);
                            if (pw <= 0 || ph <= 0) continue;
                            // 先按高分辨率渲染，裁掉扫描白边后再缩到目标宽度，保证内容清晰
                            int renderW = Math.Max(targetWidth, 900);
                            double scale = Math.Min(renderW / pw, 1500.0 / ph);
                            int w = Math.Max(1, (int)(pw * scale));
                            int h = Math.Max(1, (int)(ph * scale));

                            var bitmap = FPDFBitmap_CreateEx(w, h, 4 /*BGRA*/, IntPtr.Zero, 0);
                            if (bitmap == IntPtr.Zero) continue;
                            try
                            {
                                FPDFBitmap_FillRect(bitmap, 0, 0, w, h, 0xFFFFFFFF);
                                FPDF_RenderPageBitmap(bitmap, page, 0, 0, w, h, 0, 0x01 /*FPDF_ANNOT*/);
                                var jpg = ToJpeg(bitmap, w, h, targetWidth);
                                if (jpg != null && jpg.Length > 4096) result.Add(jpg);
                            }
                            finally { FPDFBitmap_Destroy(bitmap); }
                        }
                        finally { FPDF_ClosePage(page); }
                    }
                    return result;
                }
                finally { if (doc != IntPtr.Zero) FPDF_CloseDocument(doc); }
            }
            catch (DllNotFoundException) { _available = false; return result; }
            catch (BadImageFormatException) { _available = false; return result; }
            catch (Exception ex)
            {
                Log.Warn("PDF 首页渲染失败: " + ex.Message);
                return result;
            }
        }
    }

    /// <summary>
    /// 返回第一页四周白边占整页的比例（左/上/右/下，0~1），供阅读器精确裁边放大显示。
    /// 与封面使用同一套 ContentBounds 算法，保证书架封面和阅读器看到的内容区域一致。
    /// </summary>
    public static (double L, double T, double R, double B)? GetFirstPageInsets(string path)
    {
        if (!_available || !File.Exists(path)) return null;
        lock (Gate)
        {
            try
            {
                if (!_initialized) { FPDF_InitLibrary(); _initialized = true; }
                IntPtr doc = FPDF_LoadDocument(Utf8Z(path), null!);
                if (doc == IntPtr.Zero)
                {
                    var mem = File.ReadAllBytes(path);
                    doc = FPDF_LoadMemDocument64(mem, (ulong)mem.Length, null!);
                }
                if (doc == IntPtr.Zero || FPDF_GetPageCount(doc) < 1) return null;
                try
                {
                    var page = FPDF_LoadPage(doc, 0);
                    if (page == IntPtr.Zero) return null;
                    try
                    {
                        double pw = FPDF_GetPageWidth(page), ph = FPDF_GetPageHeight(page);
                        if (pw <= 0 || ph <= 0) return null;
                        int w = 400, h = Math.Clamp((int)(400 * ph / pw), 1, 800);

                        var bitmap = FPDFBitmap_CreateEx(w, h, 4, IntPtr.Zero, 0);
                        if (bitmap == IntPtr.Zero) return null;
                        try
                        {
                            FPDFBitmap_FillRect(bitmap, 0, 0, w, h, 0xFFFFFFFF);
                            FPDF_RenderPageBitmap(bitmap, page, 0, 0, w, h, 0, 0x01);
                            var buf = FPDFBitmap_GetBuffer(bitmap);
                            int stride = FPDFBitmap_GetStride(bitmap);
                            if (buf == IntPtr.Zero || stride <= 0) return null;
                            var px = new byte[stride * h];
                            for (int y = 0; y < h; y++) Marshal.Copy(buf + y * stride, px, y * stride, stride);
                            var crop = ContentBounds(px, stride, w, h);
                            return (crop.Left / (double)w, crop.Top / (double)h,
                                    (w - crop.Right) / (double)w, (h - crop.Bottom) / (double)h);
                        }
                        finally { FPDFBitmap_Destroy(bitmap); }
                    }
                    finally { FPDF_ClosePage(page); }
                }
                finally { FPDF_CloseDocument(doc); }
            }
            catch { return null; }
        }
    }

    private static byte[] Utf8Z(string s)
    {
        var body = Encoding.UTF8.GetBytes(s);
        var z = new byte[body.Length + 1];
        Array.Copy(body, z, body.Length);
        return z;
    }

    /// <summary>
    /// PDFium BGRA 位图 → 自动裁掉扫描白边 → 等比缩放到目标宽度 → JPEG。
    /// 扫描版 PDF 常是整张 A4，真实书页只占 60~70%（双页扫描甚至只有一半），
    /// 不裁边会导致封面四周一大片空白、内容显得很小。
    /// </summary>
    private static byte[]? ToJpeg(IntPtr pdfBitmap, int w, int h, int outWidth)
    {
        var buffer = FPDFBitmap_GetBuffer(pdfBitmap);
        int stride = FPDFBitmap_GetStride(pdfBitmap);
        if (buffer == IntPtr.Zero || stride <= 0) return null;

        // 1) 一次性读出 BGRA 像素
        var pixels = new byte[(long)stride * h > int.MaxValue ? 0 : stride * h];
        if (pixels.Length == 0) return null;
        for (int y = 0; y < h; y++)
            Marshal.Copy(buffer + y * stride, pixels, y * stride, stride);

        var crop = ContentBounds(pixels, stride, w, h);
        double keep = (double)(crop.Width * crop.Height) / Math.Max(1, w * h);
        // 白边明显（内容 <94%）且不是几乎空白的页（>12%）才裁，避免破坏满版封面构图
        bool doCrop = keep < 0.94 && keep > 0.12;
        if (!doCrop) crop = new SD.Rectangle(0, 0, w, h);

        // 2) 转成 GDI+ Bitmap
        using var bmp = new SD.Bitmap(w, h, SDI.PixelFormat.Format32bppArgb);
        var data = bmp.LockBits(new SD.Rectangle(0, 0, w, h),
            SDI.ImageLockMode.WriteOnly, SDI.PixelFormat.Format32bppArgb);
        try
        {
            for (int y = 0; y < h; y++)
                Marshal.Copy(pixels, y * stride, data.Scan0 + y * data.Stride, w * 4);
        }
        finally { bmp.UnlockBits(data); }

        // 3) 裁剪 + 高质量缩放到目标宽度
        int outH = Math.Clamp((int)(outWidth * (double)crop.Height / Math.Max(1, crop.Width)), 1, 1600);
        using var final = new SD.Bitmap(outWidth, outH, SDI.PixelFormat.Format32bppArgb);
        using (var g = SD.Graphics.FromImage(final))
        {
            g.InterpolationMode = SD.Drawing2D.InterpolationMode.HighQualityBicubic;
            g.SmoothingMode = SD.Drawing2D.SmoothingMode.HighQuality;
            g.PixelOffsetMode = SD.Drawing2D.PixelOffsetMode.HighQuality;
            g.CompositingQuality = SD.Drawing2D.CompositingQuality.HighQuality;
            g.DrawImage(bmp, new SD.Rectangle(0, 0, outWidth, outH), crop, SD.GraphicsUnit.Pixel);
        }

        using var codecParams = new SDI.EncoderParameters(1);
        codecParams.Param[0] = new SDI.EncoderParameter(SDI.Encoder.Quality, 88L);
        var codec = JpegCodec();
        using var ms = new MemoryStream();
        if (codec != null) final.Save(ms, codec, codecParams);
        else final.Save(ms, SDI.ImageFormat.Jpeg);
        return ms.ToArray();
    }

    /// <summary>
    /// 用行/列投影求内容边界：累计到 0.4% 分位才认定为内容，
    /// 可忽略扫描噪点、单像素黑边与书脊细线；再留 2% 内边距。
    /// </summary>
    private static SD.Rectangle ContentBounds(byte[] px, int stride, int w, int h)
    {
        var rows = new int[h];
        var cols = new int[w];
        for (int y = 0; y < h; y += 2)
        {
            int off = y * stride;
            for (int x = 0; x < w; x += 2)
            {
                int i = off + x * 4;
                // 任一通道 <232 视为非白（兼容米黄纸张、浅灰底纹）
                if (px[i] < 232 || px[i + 1] < 232 || px[i + 2] < 232)
                {
                    rows[y]++; cols[x]++;
                }
            }
        }
        long rt = 0, ct = 0;
        foreach (var v in rows) rt += v;
        foreach (var v in cols) ct += v;
        if (rt == 0 || ct == 0) return new SD.Rectangle(0, 0, w, h);

        int top = Quantile(rows, rt, false);
        int bottom = Quantile(rows, rt, true);
        int left = Quantile(cols, ct, false);
        int right = Quantile(cols, ct, true);
        if (right <= left || bottom <= top) return new SD.Rectangle(0, 0, w, h);

        int padX = Math.Max(6, (int)((right - left) * 0.02));
        int padY = Math.Max(6, (int)((bottom - top) * 0.02));
        left = Math.Max(0, left - padX);
        top = Math.Max(0, top - padY);
        right = Math.Min(w - 1, right + padX);
        bottom = Math.Min(h - 1, bottom + padY);
        return SD.Rectangle.FromLTRB(left, top, right + 1, bottom + 1);
    }

    private static int Quantile(int[] a, long total, bool fromEnd)
    {
        long acc = 0, target = (long)(total * 0.004) + 1;
        if (!fromEnd)
        {
            for (int i = 0; i < a.Length; i++) { acc += a[i]; if (acc >= target) return i; }
            return a.Length - 1;
        }
        for (int i = a.Length - 1; i >= 0; i--) { acc += a[i]; if (acc >= target) return i; }
        return 0;
    }

    public static SDI.ImageCodecInfo? JpegCodec()
    {
        foreach (var c in SDI.ImageCodecInfo.GetImageEncoders())
            if (c.MimeType == "image/jpeg") return c;
        return null;
    }
}
