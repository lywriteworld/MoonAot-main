using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.Net;
using System.Text.Json;
using MoonAot.Services;
using MoonAot.Store;

namespace MoonAot.Server;

/// <summary>
/// AI 伴读 HTTP 接口（A~F 共用的宿主侧）。
///   /api/ai/ping                 健康检查
///   /api/ai/store[?scope=&key=]  统一 KV：GET / POST / DELETE；/list、/clear
///   /api/ai/backup               GET 导出 / POST 导入
///   /api/ai/proxy                POST OpenAI 兼容 chat / vision
///   /api/ai/selftest             POST 连通性自检
///   /api/ai/tts                  POST 语音合成（直接返回音频字节）
///   /api/ai/translate            POST 划词词典
///   /api/ai/booktext             GET 全书正文 / POST 阅读器增量推送
///   /api/ai/search               POST 关键词检索
///   /api/ai/usage                GET 统计 / POST 记一次调用 / DELETE 清零
///   /api/ai/stats                GET 各类缓存占用
/// </summary>
public sealed partial class MoonServer
{
    private void HandleAi(HttpListenerContext ctx, string[] seg, HttpListenerRequest req)
    {
        string s1 = seg.Length > 1 ? seg[1] : "";
        string s2 = seg.Length > 2 ? seg[2] : "";
        string query = req.Url?.Query ?? "";
        switch (s1)
        {
            case "ping":
                SendJsonString(ctx, 200, "{\"ok\":true,\"version\":1,\"store\":" + AiStore.Count().ToString(CultureInfo.InvariantCulture) + "}");
                return;

            case "store": HandleAiStore(ctx, s2, req, query); return;
            case "backup": HandleAiBackup(ctx, req); return;
            case "proxy": HandleAiProxy(ctx, req); return;
            case "selftest": HandleAiSelfTest(ctx, req); return;
            case "tts": HandleAiSpeech(ctx, req); return;
            case "translate": HandleAiTranslate(ctx, req); return;
            case "booktext": HandleAiBookText(ctx, req, query); return;
            case "search": HandleAiSearch(ctx, req); return;
            case "usage": HandleAiUsage(ctx, req, query); return;
            case "stats": HandleAiStats(ctx); return;
            default:
                SendText(ctx, 404, "unknown ai api");
                return;
        }
    }

    // ---------- 统一 KV ----------

    private void HandleAiStore(HttpListenerContext ctx, string sub, HttpListenerRequest req, string query)
    {
        if (sub == "list" && req.HttpMethod == "GET")
        {
            var scope = QueryValue(query, "scope");
            var items = string.IsNullOrWhiteSpace(scope) ? AiStore.List(null, 50000) : AiStore.List(scope, 50000);
            SendJson(ctx, 200, new AiStoreListDto { Items = items });
            return;
        }
        if (sub == "clear" && req.HttpMethod == "POST")
        {
            using var body = ReadJson(req);
            var scope = body != null ? (GetString(body.RootElement, "scope") ?? "") : "";
            int removed = AiStore.Clear(scope);
            SendJsonString(ctx, 200, "{\"ok\":true,\"removed\":" + removed.ToString(CultureInfo.InvariantCulture) + "}");
            return;
        }
        if (sub == "prune" && req.HttpMethod == "POST")
        {
            using var body = ReadJson(req);
            var scope = body != null ? (GetString(body.RootElement, "scope") ?? "") : "";
            int keep = body != null ? (int)Math.Clamp(GetLong(body.RootElement, "keep"), 0, 100000) : 0;
            int removed = AiStore.Prune(scope, keep);
            SendJsonString(ctx, 200, "{\"ok\":true,\"removed\":" + removed.ToString(CultureInfo.InvariantCulture) + "}");
            return;
        }
        if (string.IsNullOrEmpty(sub))
        {
            if (req.HttpMethod == "GET")
            {
                var scope = QueryValue(query, "scope");
                var key = QueryValue(query, "key");
                var value = AiStore.Get(scope, key);
                SendJsonString(ctx, 200, "{\"ok\":true,\"value\":" + JsonStr(value) + "}");
                return;
            }
            if (req.HttpMethod is "POST" or "PUT")
            {
                using var body = ReadJson(req);
                if (body == null) { SendText(ctx, 400, "body required"); return; }
                var scope = GetString(body.RootElement, "scope") ?? "";
                var key = GetString(body.RootElement, "key") ?? "";
                var value = GetString(body.RootElement, "value") ?? "";
                bool ok = AiStore.Set(scope, key, value);
                SendJsonString(ctx, ok ? 200 : 400, "{\"ok\":" + (ok ? "true" : "false") + "}");
                return;
            }
            if (req.HttpMethod == "DELETE")
            {
                bool ok = AiStore.Delete(QueryValue(query, "scope"), QueryValue(query, "key"));
                SendJsonString(ctx, 200, "{\"ok\":" + (ok ? "true" : "false") + "}");
                return;
            }
        }
        SendText(ctx, 404, "unknown ai store route");
    }

    private void HandleAiBackup(HttpListenerContext ctx, HttpListenerRequest req)
    {
        if (req.HttpMethod == "GET")
        {
            var scopesRaw = QueryValue(ctx.Request.Url?.Query ?? "", "scopes");
            List<string>? scopes = null;
            if (!string.IsNullOrWhiteSpace(scopesRaw))
            {
                scopes = new List<string>();
                foreach (var s in scopesRaw.Split(',')) if (!string.IsNullOrWhiteSpace(s)) scopes.Add(s.Trim());
            }
            SendJson(ctx, 200, AiStore.Export(scopes));
            return;
        }
        if (req.HttpMethod == "POST")
        {
            using var body = ReadJson(req);
            if (body == null) { SendText(ctx, 400, "body required"); return; }
            AiBackupDto? backup;
            try
            {
                backup = JsonSerializer.Deserialize(body.RootElement.GetRawText(), Info<AiBackupDto>.I);
            }
            catch { backup = null; }
            if (backup == null || backup.Version != 1)
            {
                SendJsonString(ctx, 400, "{\"ok\":false,\"error\":\"备份格式或版本不受支持\"}");
                return;
            }
            int n = AiStore.Import(backup);
            SendJsonString(ctx, 200, "{\"ok\":true,\"imported\":" + n.ToString(CultureInfo.InvariantCulture) + "}");
            return;
        }
        SendText(ctx, 405, "method");
    }

    // ---------- AI 代理 ----------

    private static AiProxyRequest ParseProxy(JsonElement root)
    {
        var r = new AiProxyRequest
        {
            Url = GetString(root, "url") ?? "",
            ApiKey = GetString(root, "apiKey"),
            Model = GetString(root, "model") ?? "",
            Feature = GetString(root, "feature") ?? "chat",
            Temperature = GetDouble(root, "temperature"),
            MaxTokens = (int)Math.Clamp(GetLong(root, "maxTokens"), 0, 32000),
            TimeoutSeconds = (int)Math.Clamp(GetLong(root, "timeoutSeconds"), 5, 180),
        };
        if (r.MaxTokens <= 0) r.MaxTokens = 1200;
        if (r.Temperature <= 0) r.Temperature = 0.3;
        if (r.TimeoutSeconds <= 0) r.TimeoutSeconds = 60;
        if (root.TryGetProperty("messages", out var arr) && arr.ValueKind == JsonValueKind.Array)
        {
            foreach (var m in arr.EnumerateArray())
            {
                if (m.ValueKind != JsonValueKind.Object) continue;
                var msg = new AiMessageDto
                {
                    Role = GetString(m, "role") ?? "user",
                    Content = GetString(m, "content") ?? "",
                    Image = GetString(m, "image"),
                };
                r.Messages.Add(msg);
            }
        }
        return r;
    }

    private void HandleAiProxy(HttpListenerContext ctx, HttpListenerRequest req)
    {
        if (req.HttpMethod != "POST") { SendText(ctx, 405, "method"); return; }
        using var body = ReadJson(req);
        if (body == null) { SendText(ctx, 400, "body required"); return; }
        var p = ParseProxy(body.RootElement);
        var sw = Stopwatch.StartNew();
        var result = AiProxy.ChatAsync(p).GetAwaiter().GetResult();
        sw.Stop();
        if (result.LatencyMs <= 0) result.LatencyMs = (int)sw.ElapsedMilliseconds;
        RecordUsage(p.Feature, result.PromptTokens, result.CompletionTokens, result.Ok);
        SendJson(ctx, 200, result);
    }

    private void HandleAiSelfTest(HttpListenerContext ctx, HttpListenerRequest req)
    {
        if (req.HttpMethod != "POST") { SendText(ctx, 405, "method"); return; }
        using var body = ReadJson(req);
        if (body == null) { SendText(ctx, 400, "body required"); return; }
        var p = ParseProxy(body.RootElement);
        var result = AiProxy.SelfTestAsync(p).GetAwaiter().GetResult();
        SendJson(ctx, 200, result);
    }

    private void HandleAiSpeech(HttpListenerContext ctx, HttpListenerRequest req)
    {
        if (req.HttpMethod != "POST") { SendText(ctx, 405, "method"); return; }
        using var body = ReadJson(req);
        if (body == null) { SendText(ctx, 400, "body required"); return; }
        var root = body.RootElement;
        var p = new AiSpeechRequest
        {
            Url = GetString(root, "url") ?? "",
            ApiKey = GetString(root, "apiKey"),
            Model = GetString(root, "model") ?? "",
            Voice = GetString(root, "voice") ?? "alloy",
            Input = GetString(root, "input") ?? "",
            Speed = GetDouble(root, "speed") <= 0 ? 1 : GetDouble(root, "speed"),
            TimeoutSeconds = 30,
        };
        var result = AiProxy.SpeechAsync(p).GetAwaiter().GetResult();
        if (!result.Ok)
        {
            SendJsonString(ctx, 502, "{\"ok\":false,\"error\":" + JsonStr(result.Error ?? "语音合成失败") + "}");
            return;
        }
        RecordUsage("tts", 0, 0, true);
        WriteBody(ctx, 200, result.Bytes, result.Mime, false, null, "no-store");
    }

    // ---------- 划词词典（复用已有免费翻译服务） ----------

    private void HandleAiTranslate(HttpListenerContext ctx, HttpListenerRequest req)
    {
        if (req.HttpMethod != "POST") { SendText(ctx, 405, "method"); return; }
        using var body = ReadJson(req);
        if (body == null) { SendText(ctx, 400, "body required"); return; }
        var text = GetString(body.RootElement, "text") ?? "";
        var pair = GetString(body.RootElement, "langPair") ?? "en|zh-CN";
        if (string.IsNullOrWhiteSpace(text))
        {
            SendJson(ctx, 200, new AiTranslateResult { Ok = false, Error = "没有选中文字。" });
            return;
        }
        try
        {
            var list = TranslateService.TranslateAsync(new List<string> { text }, pair).GetAwaiter().GetResult();
            var value = list.Count > 0 ? list[0] : "";
            SendJson(ctx, 200, new AiTranslateResult
            {
                Ok = !string.IsNullOrWhiteSpace(value),
                Text = value,
                Error = string.IsNullOrWhiteSpace(value) ? "词典服务暂时不可用，可使用 AI 释义。" : null,
            });
        }
        catch (Exception ex)
        {
            SendJson(ctx, 200, new AiTranslateResult { Ok = false, Error = "翻译失败：" + ex.Message });
        }
    }

    // ---------- 全书正文 / 检索 ----------

    private void HandleAiBookText(HttpListenerContext ctx, HttpListenerRequest req, string query)
    {
        if (req.HttpMethod == "GET")
        {
            var id = QueryValue(query, "id");
            bool rebuild = QueryBool(query, "rebuild");
            SendJson(ctx, 200, AiBookText.Get(id, rebuild));
            return;
        }
        if (req.HttpMethod == "POST")
        {
            using var body = ReadJson(req);
            if (body == null) { SendText(ctx, 400, "body required"); return; }
            var root = body.RootElement;
            var id = GetString(root, "bookId") ?? "";
            var fp = GetString(root, "fingerprint") ?? "";
            var chunks = new List<BookTextChunk>();
            if (root.TryGetProperty("chunks", out var arr) && arr.ValueKind == JsonValueKind.Array)
            {
                foreach (var c in arr.EnumerateArray())
                {
                    if (c.ValueKind != JsonValueKind.Object) continue;
                    chunks.Add(new BookTextChunk
                    {
                        Chapter = GetString(c, "chapter") ?? "",
                        Text = GetString(c, "text") ?? "",
                    });
                    if (chunks.Count >= 200) break;
                }
            }
            bool ok = AiBookText.Push(id, fp, chunks);
            SendJsonString(ctx, ok ? 200 : 400, "{\"ok\":" + (ok ? "true" : "false") + "}");
            return;
        }
        SendText(ctx, 405, "method");
    }

    private void HandleAiSearch(HttpListenerContext ctx, HttpListenerRequest req)
    {
        if (req.HttpMethod != "POST") { SendText(ctx, 405, "method"); return; }
        using var body = ReadJson(req);
        if (body == null) { SendText(ctx, 400, "body required"); return; }
        var root = body.RootElement;
        var p = new AiSearchRequest
        {
            BookId = GetString(root, "bookId") ?? "",
            Query = GetString(root, "query") ?? "",
            Limit = (int)Math.Clamp(GetLong(root, "limit"), 1, 60),
        };
        if (p.Limit <= 0) p.Limit = 20;
        SendJson(ctx, 200, AiBookText.Search(p));
    }

    // ---------- 调用治理（E-05） ----------

    private static void RecordUsage(string feature, int prompt, int completion, bool ok)
    {
        var day = DateTime.Now.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var featureKey = string.IsNullOrWhiteSpace(feature) ? "chat" : feature!;
        lock (Database.Instance.SyncRoot)
        {
            var raw = AiStore.Get("usage", day);
            List<AiUsageEntry> entries;
            try { entries = string.IsNullOrWhiteSpace(raw)
                    ? new List<AiUsageEntry>()
                    : (JsonSerializer.Deserialize(raw!, Info<List<AiUsageEntry>>.I) ?? new List<AiUsageEntry>()); }
            catch { entries = new List<AiUsageEntry>(); }
            var hit = entries.Find(e => e.Feature == featureKey);
            if (hit == null) { hit = new AiUsageEntry { Day = day, Feature = featureKey }; entries.Add(hit); }
            hit.Calls++;
            hit.PromptTokens += Math.Max(0, prompt);
            hit.CompletionTokens += Math.Max(0, completion);
            if (!ok) hit.Calls = Math.Max(0, hit.Calls); // 失败也计数，便于发现异常
            AiStore.Set("usage", day, JsonSerializer.Serialize(entries, Info<List<AiUsageEntry>>.I));
        }
    }

    private void HandleAiUsage(HttpListenerContext ctx, HttpListenerRequest req, string query)
    {
        if (req.HttpMethod == "DELETE") { AiStore.Clear("usage"); SendJsonString(ctx, 200, "{\"ok\":true}"); return; }
        if (req.HttpMethod == "POST")
        {
            using var body = ReadJson(req);
            if (body == null) { SendText(ctx, 400, "body required"); return; }
            var root = body.RootElement;
            RecordUsage(GetString(root, "feature") ?? "chat",
                (int)GetLong(root, "promptTokens"), (int)GetLong(root, "completionTokens"), true);
            SendJsonString(ctx, 200, "{\"ok\":true}");
            return;
        }
        var from = QueryValue(query, "from");
        var all = new List<AiUsageEntry>();
        foreach (var kv in AiStore.List("usage", 5000))
        {
            if (!string.IsNullOrEmpty(from) && string.CompareOrdinal(kv.Key, from) < 0) continue;
            try
            {
                var items = JsonSerializer.Deserialize(kv.Value, Info<List<AiUsageEntry>>.I);
                if (items != null) all.AddRange(items);
            }
            catch { }
        }
        SendJson(ctx, 200, new AiUsageResult { Items = all });
    }

    private void HandleAiStats(HttpListenerContext ctx)
    {
        string[] scopes = { "config", "state", "explain", "chat", "usage", "booktext", "preset", "pending" };
        var sb = new System.Text.StringBuilder("{\"ok\":true,\"scopes\":{");
        for (int i = 0; i < scopes.Length; i++)
        {
            if (i > 0) sb.Append(',');
            sb.Append(JsonStr(scopes[i])).Append(":{\"count\":")
              .Append(AiStore.Count(scopes[i]).ToString(CultureInfo.InvariantCulture))
              .Append(",\"bytes\":")
              .Append(AiStore.Bytes(scopes[i]).ToString(CultureInfo.InvariantCulture))
              .Append('}');
        }
        sb.Append("}}");
        SendJsonString(ctx, 200, sb.ToString());
    }
}
