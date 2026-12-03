using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using MoonAot.Store;

namespace MoonAot.Services;

/// <summary>文件分类与 MIME 表。</summary>
public static class FileKinds
{
    public static readonly HashSet<string> Audio = new(StringComparer.OrdinalIgnoreCase)
    { ".mp3", ".flac", ".wav", ".ogg", ".m4a", ".aac", ".wma", ".opus", ".ape", ".aiff", ".alac" };

    public static readonly HashSet<string> Video = new(StringComparer.OrdinalIgnoreCase)
    { ".mp4", ".mkv", ".webm", ".avi", ".mov", ".wmv", ".m4v", ".ts", ".flv", ".m3u8", ".mpg", ".mpeg", ".3gp" };

    public static readonly HashSet<string> Image = new(StringComparer.OrdinalIgnoreCase)
    { ".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp", ".ico", ".tif", ".tiff", ".svg", ".avif" };

    public static readonly HashSet<string> Archive = new(StringComparer.OrdinalIgnoreCase)
    { ".zip", ".cbz" };

    public static readonly HashSet<string> Book = new(StringComparer.OrdinalIgnoreCase)
    { ".txt", ".epub", ".pdf", ".mobi", ".azw3", ".md", ".markdown" };

    /// <summary>可用代码编辑器打开并保存的文本格式。</summary>
    public static readonly HashSet<string> Code = new(StringComparer.OrdinalIgnoreCase)
    {
        ".json", ".jsonc", ".cs", ".py", ".pyw", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".vue",
        ".css", ".scss", ".less", ".xml", ".yaml", ".yml", ".toml", ".ini", ".cfg", ".conf", ".sql",
        ".sh", ".bash", ".bat", ".cmd", ".ps1", ".java", ".kt", ".kts", ".c", ".h", ".cpp", ".hpp",
        ".cc", ".go", ".rs", ".php", ".rb", ".lua", ".r", ".dart", ".swift", ".asm", ".log", ".env",
        ".props", ".csproj", ".sln", ".gradle", ".editorconfig", ".gitignore",
    };

    public static readonly HashSet<string> Doc = new(StringComparer.OrdinalIgnoreCase) { ".docx" };
    public static readonly HashSet<string> Sheet = new(StringComparer.OrdinalIgnoreCase) { ".xlsx", ".xls", ".csv" };
    public static readonly HashSet<string> Slide = new(StringComparer.OrdinalIgnoreCase) { ".pptx" };
    public static readonly HashSet<string> Model = new(StringComparer.OrdinalIgnoreCase)
    { ".fbx", ".obj", ".glb", ".gltf", ".stl", ".3ds", ".dae", ".ply", ".3mf" };
    public static readonly HashSet<string> Cad = new(StringComparer.OrdinalIgnoreCase) { ".dxf" };

    public static string KindOf(string path)
    {
        var ext = Path.GetExtension(path);
        if (Book.Contains(ext)) return "book";
        if (Audio.Contains(ext)) return "audio";
        if (Video.Contains(ext)) return "video";
        if (Image.Contains(ext)) return "image";
        if (Archive.Contains(ext)) return "zip";
        if (Code.Contains(ext)) return "code";
        if (Doc.Contains(ext)) return "doc";
        if (Sheet.Contains(ext)) return "sheet";
        if (Slide.Contains(ext)) return "slide";
        if (Model.Contains(ext)) return "model";
        if (Cad.Contains(ext)) return "cad";
        return "other";
    }

    public static bool IsMedia(string path) => KindOf(path) is "audio" or "video" or "image";

    public static string MimeOf(string path)
    {
        var ext = Path.GetExtension(path).ToLowerInvariant();
        return ext switch
        {
            ".html" or ".htm" => "text/html; charset=utf-8",
            ".js" or ".mjs" => "text/javascript; charset=utf-8",
            ".css" => "text/css; charset=utf-8",
            ".json" => "application/json; charset=utf-8",
            ".jsonl" => "application/json",
            ".map" => "application/json",
            ".txt" or ".md" => "text/plain; charset=utf-8",
            ".fb2" => "application/x-fictionbook+xml",
            ".cbz" => "application/vnd.comicbook+zip",
            ".azw" or ".azw3" or ".mobi" => "application/x-mobipocket-ebook",
            ".xml" => "text/xml; charset=utf-8",
            ".csv" => "text/csv; charset=utf-8",
            ".png" => "image/png",
            ".jpg" or ".jpeg" => "image/jpeg",
            ".gif" => "image/gif",
            ".bmp" => "image/bmp",
            ".webp" => "image/webp",
            ".avif" => "image/avif",
            ".svg" => "image/svg+xml",
            ".ico" => "image/x-icon",
            ".tif" or ".tiff" => "image/tiff",
            ".ttf" => "font/ttf",
            ".otf" => "font/otf",
            ".woff" => "font/woff",
            ".woff2" => "font/woff2",
            ".mp3" => "audio/mpeg",
            ".flac" => "audio/flac",
            ".wav" => "audio/wav",
            ".ogg" => "audio/ogg",
            ".opus" => "audio/ogg",
            ".m4a" => "audio/mp4",
            ".aac" => "audio/aac",
            ".wma" => "audio/x-ms-wma",
            ".ape" => "audio/x-ape",
            ".aiff" => "audio/aiff",
            ".mp4" or ".m4v" => "video/mp4",
            ".webm" => "video/webm",
            ".mkv" => "video/x-matroska",
            ".avi" => "video/x-msvideo",
            ".mov" => "video/quicktime",
            ".wmv" => "video/x-ms-wmv",
            ".ts" => "video/mp2t",
            ".flv" => "video/x-flv",
            ".mpg" or ".mpeg" => "video/mpeg",
            ".3gp" => "video/3gpp",
            ".m3u8" => "application/vnd.apple.mpegurl",
            ".epub" => "application/epub+zip",
            ".pdf" => "application/pdf",
            ".zip" or ".cbz" => "application/zip",
            ".wasm" => "application/wasm",
            ".webmanifest" or ".manifest" => "application/manifest+json",
            ".bcmap" => "application/octet-stream",
            ".pfb" => "application/octet-stream",
            _ => "application/octet-stream",
        };
    }
}

/// <summary>本地文件系统浏览、系统打开/定位。</summary>
public static class FsService
{
    public static bool OpenPath(string path)
    {
        try
        {
            if (!File.Exists(path) && !Directory.Exists(path)) return false;
            Process.Start(new ProcessStartInfo { FileName = path, UseShellExecute = true });
            return true;
        }
        catch (Exception ex)
        {
            Log.Warn("打开失败 " + path + ": " + ex.Message);
            return false;
        }
    }

    public static bool RevealPath(string path)
    {
        try
        {
            if (!File.Exists(path) && !Directory.Exists(path)) return false;
            var args = Directory.Exists(path) ? "\"" + path + "\"" : "/select,\"" + path + "\"";
            Process.Start(new ProcessStartInfo { FileName = "explorer.exe", Arguments = args, UseShellExecute = true });
            return true;
        }
        catch (Exception ex)
        {
            Log.Warn("定位失败 " + path + ": " + ex.Message);
            return false;
        }
    }
}