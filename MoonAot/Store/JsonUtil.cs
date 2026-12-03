using System.Text.Json;

namespace MoonAot.Store;

/// <summary>
/// JSON 读取辅助（收编各文件重复的 GetLong/GetStr 实现，避免多处维护同一逻辑）。
/// </summary>
public static class JsonUtil
{
    /// <summary>读取 long 属性，兼容数字与字符串两种形式；缺省返回 0。</summary>
    public static long GetLong(JsonElement e, string prop)
    {
        if (!e.TryGetProperty(prop, out var v)) return 0;
        if (v.ValueKind == JsonValueKind.Number && v.TryGetInt64(out var n)) return n;
        if (v.ValueKind == JsonValueKind.String && long.TryParse(v.GetString(), out var s)) return s;
        return 0;
    }

    /// <summary>读取 string 属性；缺省返回 null。</summary>
    public static string? GetStr(JsonElement e, string prop)
    {
        if (!e.TryGetProperty(prop, out var v)) return null;
        if (v.ValueKind == JsonValueKind.String) return v.GetString();
        return null;
    }
}
