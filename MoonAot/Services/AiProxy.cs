using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using MoonAot.Store;

namespace MoonAot.Services;

/// <summary>
/// OpenAI 兼容协议的宿主代理（E-01/E-03/E-04）。
/// 之所以放在 C# 宿主而不是浏览器直连：规避 CORS、密钥不进入 WebView2 的 DOM/日志、
/// 便于统一超时与重试。请求体用 Utf8JsonWriter 手写，避免 NativeAOT 反射序列化。
/// </summary>
public static class AiProxy
{
    private static readonly HttpClient Http = new(new SocketsHttpHandler
    {
        PooledConnectionLifetime = TimeSpan.FromMinutes(5),
        MaxConnectionsPerServer = 6,
        AllowAutoRedirect = false,
    })
    { Timeout = Timeout.InfiniteTimeSpan };

    private const int MaxBodyChars = 200_000;

    private static string ChatEndpoint(string url)
    {
        var u = (url ?? "").Trim().TrimEnd('/');
        if (u.EndsWith("/chat/completions", StringComparison.OrdinalIgnoreCase)) return u;
        // 常见形态：https://host/v1、https://host/v1/chat/completions、https://host/openai/deployments/x
        if (u.Contains("/chat/completions", StringComparison.OrdinalIgnoreCase)) return u;
        return u + "/chat/completions";
    }

    private static string SpeechEndpoint(string url)
    {
        var u = (url ?? "").Trim().TrimEnd('/');
        if (u.EndsWith("/audio/speech", StringComparison.OrdinalIgnoreCase)) return u;
        var chat = "/chat/completions";
        if (u.EndsWith(chat, StringComparison.OrdinalIgnoreCase)) u = u[..^chat.Length];
        return u.TrimEnd('/') + "/audio/speech";
    }

    private static HttpRequestMessage Make(string url, string? apiKey)
    {
        var msg = new HttpRequestMessage(HttpMethod.Post, url);
        msg.Headers.TryAddWithoutValidation("Accept", "application/json");
        if (!string.IsNullOrWhiteSpace(apiKey))
            msg.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey!.Trim());
        // 明确禁止把密钥写进任何日志：Log.* 只记录状态与脱敏后的错误摘要。
        return msg;
    }

    private static byte[] BuildChatBody(AiProxyRequest req)
    {
        using var ms = new MemoryStream();
        using (var w = new Utf8JsonWriter(ms))
        {
            w.WriteStartObject();
            w.WriteString("model", string.IsNullOrWhiteSpace(req.Model) ? "gpt-4o-mini" : req.Model);
            w.WriteNumber("temperature", Math.Clamp(req.Temperature, 0, 2));
            w.WriteNumber("max_tokens", Math.Clamp(req.MaxTokens, 16, 32000));
            w.WriteBoolean("stream", false);
            w.WriteStartArray("messages");
            foreach (var m in req.Messages ?? new List<AiMessageDto>())
            {
                w.WriteStartObject();
                w.WriteString("role", string.IsNullOrWhiteSpace(m.Role) ? "user" : m.Role);
                if (string.IsNullOrEmpty(m.Image))
                {
                    w.WriteString("content", m.Content ?? "");
                }
                else
                {
                    w.WriteStartArray("content");
                    w.WriteStartObject();
                    w.WriteString("type", "text");
                    w.WriteString("text", m.Content ?? "");
                    w.WriteEndObject();
                    w.WriteStartObject();
                    w.WriteString("type", "image_url");
                    w.WriteStartObject("image_url");
                    w.WriteString("url", m.Image);
                    w.WriteEndObject();
                    w.WriteEndObject();
                    w.WriteEndArray();
                }
                w.WriteEndObject();
            }
            w.WriteEndArray();
            w.WriteEndObject();
        }
        return ms.ToArray();
    }

    /// <summary>把上游错误转换成用户可读的中文提示，绝不回显密钥或堆栈。</summary>
    private static string FriendlyError(int status, string upstream)
    {
        var brief = (upstream ?? "").Replace('\r', ' ').Replace('\n', ' ').Trim();
        if (brief.Length > 180) brief = brief[..180];
        // 上游有时会把 Authorization 回显在 message 里，做一次兜底脱敏。
        brief = System.Text.RegularExpressions.Regex.Replace(brief, @"(sk-|ghp_|Bearer\s+)[A-Za-z0-9_\-]{8,}", "$1***");
        return status switch
        {
            401 or 403 => "接口密钥无效或没有权限，请在「设置」中检查 API Key 与接口地址。",
            404 => "接口地址不正确（404）。请确认 Base URL 是否需要以 /v1 结尾。" + (brief.Length > 0 ? " " + brief : ""),
            429 => "调用过于频繁或额度不足（429），请稍后重试或更换模型。",
            400 => "请求被上游拒绝（400），通常是模型名或视觉能力不匹配。" + (brief.Length > 0 ? " " + brief : ""),
            >= 500 => "AI 服务暂时不可用（" + status + "），已自动重试；可稍后再试。",
            _ => "AI 调用失败" + (status > 0 ? "（" + status + "）" : "") + (brief.Length > 0 ? "：" + brief : ""),
        };
    }

    private static AiProxyResult Fail(string message, int latency = 0) => new()
    { Ok = false, Error = message, LatencyMs = latency };

    public static async Task<AiProxyResult> ChatAsync(AiProxyRequest req)
    {
        if (req == null || string.IsNullOrWhiteSpace(req.Url)) return Fail("尚未配置 AI 接口地址。");
        var sw = Stopwatch.StartNew();
        var endpoint = ChatEndpoint(req.Url);
        var body = BuildChatBody(req);
        int attempts = 2; // E-04：一次自动重试，不阻断朗读主流程
        string lastError = "";
        int lastStatus = 0;

        for (int attempt = 0; attempt < attempts; attempt++)
        {
            try
            {
                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(Math.Clamp(req.TimeoutSeconds, 5, 180)));
                using var msg = Make(endpoint, req.ApiKey);
                msg.Content = new ByteArrayContent(body);
                msg.Content.Headers.ContentType = new MediaTypeHeaderValue("application/json");
                using var resp = await Http.SendAsync(msg, HttpCompletionOption.ResponseContentRead, cts.Token).ConfigureAwait(false);
                var text = await resp.Content.ReadAsStringAsync(cts.Token).ConfigureAwait(false);
                if (text.Length > MaxBodyChars) text = text[..MaxBodyChars];
                if (!resp.IsSuccessStatusCode)
                {
                    lastStatus = (int)resp.StatusCode;
                    string upstream = "";
                    try
                    {
                        using var d = JsonDocument.Parse(text);
                        if (d.RootElement.TryGetProperty("error", out var er))
                            upstream = er.ValueKind == JsonValueKind.String ? er.GetString() ?? "" :
                                (er.TryGetProperty("message", out var em) ? em.GetString() ?? "" : "");
                    }
                    catch { }
                    lastError = FriendlyError(lastStatus, upstream);
                    if (lastStatus is 429 or >= 500 && attempt + 1 < attempts)
                    {
                        await Task.Delay(400, CancellationToken.None).ConfigureAwait(false);
                        continue;
                    }
                    sw.Stop();
                    return Fail(lastError, (int)sw.ElapsedMilliseconds);
                }

                using var doc = JsonDocument.Parse(text);
                var root = doc.RootElement;
                string content = "";
                if (root.TryGetProperty("choices", out var choices) && choices.ValueKind == JsonValueKind.Array
                    && choices.GetArrayLength() > 0)
                {
                    var first = choices[0];
                    if (first.TryGetProperty("message", out var message) &&
                        message.TryGetProperty("content", out var c))
                    {
                        if (c.ValueKind == JsonValueKind.String) content = c.GetString() ?? "";
                        else if (c.ValueKind == JsonValueKind.Array)
                        {
                            var sb = new StringBuilder();
                            foreach (var part in c.EnumerateArray())
                                if (part.TryGetProperty("text", out var pt) && pt.ValueKind == JsonValueKind.String)
                                    sb.Append(pt.GetString());
                            content = sb.ToString();
                        }
                    }
                    else if (first.TryGetProperty("text", out var t) && t.ValueKind == JsonValueKind.String)
                        content = t.GetString() ?? "";
                }
                int ptTokens = 0, ctTokens = 0;
                if (root.TryGetProperty("usage", out var usage))
                {
                    if (usage.TryGetProperty("prompt_tokens", out var p)) p.TryGetInt32(out ptTokens);
                    if (usage.TryGetProperty("completion_tokens", out var c2)) c2.TryGetInt32(out ctTokens);
                }
                sw.Stop();
                if (content.Length == 0) return Fail("上游返回了空内容，请确认模型是否支持当前请求（视觉请求需多模态模型）。", (int)sw.ElapsedMilliseconds);
                return new AiProxyResult
                {
                    Ok = true, Content = content,
                    PromptTokens = ptTokens, CompletionTokens = ctTokens,
                    LatencyMs = (int)sw.ElapsedMilliseconds,
                };
            }
            catch (OperationCanceledException)
            {
                sw.Stop();
                return Fail("AI 请求超时，已停止等待；可重试或改用本地朗读。", (int)sw.ElapsedMilliseconds);
            }
            catch (Exception ex)
            {
                lastError = ex.Message;
                if (attempt + 1 < attempts) { await Task.Delay(400, CancellationToken.None).ConfigureAwait(false); continue; }
            }
        }
        sw.Stop();
        return Fail("无法连接 AI 接口，请检查网络、代理与接口地址。" +
                    (lastStatus > 0 ? "（" + lastStatus + "）" : ""), (int)sw.ElapsedMilliseconds);
    }

    public sealed class SpeechResult
    {
        public bool Ok;
        public byte[] Bytes = Array.Empty<byte>();
        public string Mime = "audio/mpeg";
        public string? Error;
    }

    public static async Task<SpeechResult> SpeechAsync(AiSpeechRequest req)
    {
        var bad = new SpeechResult { Error = "尚未配置语音合成接口。" };
        if (req == null || string.IsNullOrWhiteSpace(req.Url) || string.IsNullOrWhiteSpace(req.Input)) return bad;
        try
        {
            using var ms = new MemoryStream();
            using (var w = new Utf8JsonWriter(ms))
            {
                w.WriteStartObject();
                w.WriteString("model", string.IsNullOrWhiteSpace(req.Model) ? "tts-1" : req.Model);
                w.WriteString("voice", string.IsNullOrWhiteSpace(req.Voice) ? "alloy" : req.Voice);
                w.WriteString("input", req.Input.Length > 4000 ? req.Input[..4000] : req.Input);
                w.WriteNumber("speed", Math.Clamp(req.Speed, 0.25, 4));
                w.WriteString("response_format", "mp3");
                w.WriteEndObject();
            }
            using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(Math.Clamp(req.TimeoutSeconds, 5, 90)));
            using var msg = Make(SpeechEndpoint(req.Url), req.ApiKey);
            msg.Content = new ByteArrayContent(ms.ToArray());
            msg.Content.Headers.ContentType = new MediaTypeHeaderValue("application/json");
            using var resp = await Http.SendAsync(msg, HttpCompletionOption.ResponseContentRead, cts.Token).ConfigureAwait(false);
            if (!resp.IsSuccessStatusCode)
            {
                var t = await resp.Content.ReadAsStringAsync(cts.Token).ConfigureAwait(false);
                return new SpeechResult { Error = FriendlyError((int)resp.StatusCode, t) };
            }
            var bytes = await resp.Content.ReadAsByteArrayAsync(cts.Token).ConfigureAwait(false);
            if (bytes.Length < 128) return new SpeechResult { Error = "语音合成返回内容为空。" };
            var mime = resp.Content.Headers.ContentType?.MediaType ?? "audio/mpeg";
            return new SpeechResult { Ok = true, Bytes = bytes, Mime = mime };
        }
        catch (OperationCanceledException) { return new SpeechResult { Error = "语音合成超时，已切换到本地朗读。" }; }
        catch (Exception ex) { return new SpeechResult { Error = "语音合成不可用：" + ex.Message }; }
    }

    /// <summary>E-03 连通性自检：用极小请求验证地址、密钥与模型名。</summary>
    public static async Task<AiSelfTestResult> SelfTestAsync(AiProxyRequest req)
    {
        var probe = new AiProxyRequest
        {
            Url = req?.Url ?? "", ApiKey = req?.ApiKey,
            Model = req?.Model ?? "", TimeoutSeconds = 15, MaxTokens = 16, Temperature = 0,
            Feature = "selftest",
            Messages = new List<AiMessageDto>
            {
                new() { Role = "system", Content = "You are a connectivity probe. Reply with exactly: OK" },
                new() { Role = "user", Content = "ping" },
            },
        };
        var r = await ChatAsync(probe).ConfigureAwait(false);
        return new AiSelfTestResult
        {
            Ok = r.Ok,
            LatencyMs = r.LatencyMs,
            Message = r.Ok ? "连接正常，模型可用。" : (r.Error ?? "自检失败。"),
        };
    }
}
