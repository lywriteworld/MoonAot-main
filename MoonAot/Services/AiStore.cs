using System;
using System.Collections.Generic;
using MoonAot.Store;

namespace MoonAot.Services;

/// <summary>
/// AI 伴读统一持久化层（F-01 ~ F-05）。
/// 用一张 ai_kv(scope, key, value) 表承载配置、朗读状态、讲解缓存、对话历史、
/// 调用统计与全文索引缓存，避免为每类数据建表带来的迁移成本。
/// value 一律为 JSON 字符串；写入即时提交 + WAL，进程被强杀也不会丢失已落盘操作。
/// </summary>
public static class AiStore
{
    private static long Now => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

    private static string CleanScope(string scope)
    {
        var s = (scope ?? "").Trim();
        return s.Length == 0 ? "misc" : (s.Length > 48 ? s[..48] : s);
    }

    private static string CleanKey(string key)
    {
        var s = (key ?? "").Trim();
        return s.Length > 256 ? s[..256] : s;
    }

    public static string? Get(string scope, string key)
    {
        scope = CleanScope(scope); key = CleanKey(key);
        try
        {
            using var cn = Database.Instance.Open();
            using var cmd = cn.CreateCommand();
            cmd.CommandText = "SELECT value FROM ai_kv WHERE scope=$s AND key=$k LIMIT 1;";
            cmd.Parameters.AddWithValue("$s", scope);
            cmd.Parameters.AddWithValue("$k", key);
            return cmd.ExecuteScalar() as string;
        }
        catch (Exception ex) { Log.Warn("AI 读取失败: " + ex.Message); return null; }
    }

    public static bool Set(string scope, string key, string value)
    {
        scope = CleanScope(scope); key = CleanKey(key);
        if (key.Length == 0) return false;
        value ??= "";
        lock (Database.Instance.SyncRoot)
        {
            try
            {
                using var cn = Database.Instance.Open();
                using var cmd = cn.CreateCommand();
                cmd.CommandText = """
                    INSERT INTO ai_kv(scope, key, value, updated_at) VALUES($s,$k,$v,$t)
                    ON CONFLICT(scope, key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at;
                    """;
                cmd.Parameters.AddWithValue("$s", scope);
                cmd.Parameters.AddWithValue("$k", key);
                cmd.Parameters.AddWithValue("$v", value);
                cmd.Parameters.AddWithValue("$t", Now);
                return cmd.ExecuteNonQuery() > 0;
            }
            catch (Exception ex) { Log.Warn("AI 写入失败: " + ex.Message); return false; }
        }
    }

    public static bool Delete(string scope, string key)
    {
        scope = CleanScope(scope); key = CleanKey(key);
        lock (Database.Instance.SyncRoot)
        {
            try
            {
                using var cn = Database.Instance.Open();
                using var cmd = cn.CreateCommand();
                cmd.CommandText = "DELETE FROM ai_kv WHERE scope=$s AND key=$k;";
                cmd.Parameters.AddWithValue("$s", scope);
                cmd.Parameters.AddWithValue("$k", key);
                return cmd.ExecuteNonQuery() > 0;
            }
            catch (Exception ex) { Log.Warn("AI 删除失败: " + ex.Message); return false; }
        }
    }

    /// <summary>按 scope 列出记录；不传 scope 则导出全部（备份用）。</summary>
    public static List<AiKeyValueDto> List(string? scope = null, int limit = 5000)
    {
        var list = new List<AiKeyValueDto>();
        try
        {
            using var cn = Database.Instance.Open();
            using var cmd = cn.CreateCommand();
            cmd.CommandText = string.IsNullOrWhiteSpace(scope)
                ? "SELECT scope,key,value,updated_at FROM ai_kv ORDER BY updated_at DESC LIMIT $l;"
                : "SELECT scope,key,value,updated_at FROM ai_kv WHERE scope=$s ORDER BY updated_at DESC LIMIT $l;";
            if (!string.IsNullOrWhiteSpace(scope)) cmd.Parameters.AddWithValue("$s", CleanScope(scope));
            cmd.Parameters.AddWithValue("$l", Math.Clamp(limit, 1, 50000));
            using var r = cmd.ExecuteReader();
            while (r.Read())
                list.Add(new AiKeyValueDto
                {
                    Scope = r.GetString(0), Key = r.GetString(1),
                    Value = r.GetString(2), UpdatedAt = r.GetInt64(3),
                });
        }
        catch (Exception ex) { Log.Warn("AI 列举失败: " + ex.Message); }
        return list;
    }

    public static int Count(string? scope = null)
    {
        try
        {
            using var cn = Database.Instance.Open();
            using var cmd = cn.CreateCommand();
            cmd.CommandText = string.IsNullOrWhiteSpace(scope)
                ? "SELECT COUNT(*) FROM ai_kv;"
                : "SELECT COUNT(*) FROM ai_kv WHERE scope=$s;";
            if (!string.IsNullOrWhiteSpace(scope)) cmd.Parameters.AddWithValue("$s", CleanScope(scope));
            return Convert.ToInt32(cmd.ExecuteScalar() ?? 0);
        }
        catch { return 0; }
    }

    public static long Bytes(string? scope = null)
    {
        try
        {
            using var cn = Database.Instance.Open();
            using var cmd = cn.CreateCommand();
            cmd.CommandText = string.IsNullOrWhiteSpace(scope)
                ? "SELECT COALESCE(SUM(LENGTH(value)),0) FROM ai_kv;"
                : "SELECT COALESCE(SUM(LENGTH(value)),0) FROM ai_kv WHERE scope=$s;";
            if (!string.IsNullOrWhiteSpace(scope)) cmd.Parameters.AddWithValue("$s", CleanScope(scope));
            return Convert.ToInt64(cmd.ExecuteScalar() ?? 0);
        }
        catch { return 0; }
    }

    public static int Clear(string scope) => Prune(CleanScope(scope), 0);

    /// <summary>LRU 清理：保留最近 keep 条（F-03 缓存生命周期）。</summary>
    public static int Prune(string scope, int keep)
    {
        scope = CleanScope(scope);
        lock (Database.Instance.SyncRoot)
        {
            try
            {
                using var cn = Database.Instance.Open();
                using var cmd = cn.CreateCommand();
                cmd.CommandText = """
                    DELETE FROM ai_kv WHERE scope=$s AND key NOT IN
                      (SELECT key FROM ai_kv WHERE scope=$s ORDER BY updated_at DESC LIMIT $k);
                    """;
                cmd.Parameters.AddWithValue("$s", scope);
                cmd.Parameters.AddWithValue("$k", Math.Max(0, keep));
                return cmd.ExecuteNonQuery();
            }
            catch (Exception ex) { Log.Warn("AI 清理失败: " + ex.Message); return 0; }
        }
    }

    /// <summary>异常退出后清理过期条目（E-08 残留清理、F-03）。</summary>
    public static int PurgeExpired(string scope, long ttlMs)
    {
        scope = CleanScope(scope);
        var cutoff = Now - Math.Max(0, ttlMs);
        lock (Database.Instance.SyncRoot)
        {
            try
            {
                using var cn = Database.Instance.Open();
                using var cmd = cn.CreateCommand();
                cmd.CommandText = "DELETE FROM ai_kv WHERE scope=$s AND updated_at < $t;";
                cmd.Parameters.AddWithValue("$s", scope);
                cmd.Parameters.AddWithValue("$t", cutoff);
                return cmd.ExecuteNonQuery();
            }
            catch { return 0; }
        }
    }

    public static AiBackupDto Export(IReadOnlyCollection<string>? scopes = null)
    {
        var items = new List<AiKeyValueDto>();
        if (scopes == null || scopes.Count == 0) items = List(null, 50000);
        else foreach (var s in scopes) items.AddRange(List(s, 50000));
        return new AiBackupDto { Version = 1, ExportedAt = Now, Items = items };
    }

    /// <summary>导入备份；按 (scope,key) 覆盖，返回写入条数。</summary>
    public static int Import(AiBackupDto backup)
    {
        if (backup == null || backup.Version != 1 || backup.Items == null) return 0;
        int n = 0;
        foreach (var it in backup.Items)
        {
            if (string.IsNullOrWhiteSpace(it.Key)) continue;
            if (Set(it.Scope, it.Key, it.Value ?? "")) n++;
        }
        return n;
    }
}
