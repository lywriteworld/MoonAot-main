using System.Collections.Generic;

namespace MoonAot.Store;

// ==================== AI 伴读 DTO ====================
// 说明：全部类型都必须在 JsonContext.cs 显式注册，NativeAOT 下禁止反射序列化。

/// <summary>ai_kv 中的一条记录（F-01 数据实体的统一载体）。</summary>
public class AiKeyValueDto
{
    public string Scope { get; set; } = "";
    public string Key { get; set; } = "";
    public string Value { get; set; } = "";
    public long UpdatedAt { get; set; }
}

public class AiStoreSetDto
{
    public string Scope { get; set; } = "";
    public string Key { get; set; } = "";
    public string Value { get; set; } = "";
}

public class AiStoreListDto
{
    public List<AiKeyValueDto> Items { get; set; } = new();
}

/// <summary>备份导出信封；Version 用于导入时的结构校验（F-05）。</summary>
public class AiBackupDto
{
    public int Version { get; set; } = 1;
    public long ExportedAt { get; set; }
    public List<AiKeyValueDto> Items { get; set; } = new();
}

/// <summary>OpenAI 兼容消息。Image 非空时自动构造多模态 content 数组。</summary>
public class AiMessageDto
{
    public string Role { get; set; } = "user";
    public string Content { get; set; } = "";
    public string? Image { get; set; }
}

public class AiProxyRequest
{
    /// <summary>完整端点或 Base URL（Base URL 会自动补 /chat/completions）。</summary>
    public string Url { get; set; } = "";
    public string? ApiKey { get; set; }
    public string Model { get; set; } = "";
    public List<AiMessageDto> Messages { get; set; } = new();
    public double Temperature { get; set; } = 0.3;
    public int MaxTokens { get; set; } = 1200;
    /// <summary>调用分类，用于 E-05 统计：chart/chat/summary/rewrite/explain/search/term/...</summary>
    public string Feature { get; set; } = "chat";
    public int TimeoutSeconds { get; set; } = 60;
}

public class AiProxyResult
{
    public bool Ok { get; set; }
    public string Content { get; set; } = "";
    public int PromptTokens { get; set; }
    public int CompletionTokens { get; set; }
    public int LatencyMs { get; set; }
    public string? Error { get; set; }
}

public class AiSpeechRequest
{
    public string Url { get; set; } = "";
    public string? ApiKey { get; set; }
    public string Model { get; set; } = "";
    public string Voice { get; set; } = "alloy";
    public string Input { get; set; } = "";
    public double Speed { get; set; } = 1;
    public int TimeoutSeconds { get; set; } = 30;
}

public class AiSelfTestResult
{
    public bool Ok { get; set; }
    public string Message { get; set; } = "";
    public int LatencyMs { get; set; }
}

public class AiTranslateRequest
{
    public string Text { get; set; } = "";
    public string LangPair { get; set; } = "en|zh-CN";
}

public class AiTranslateResult
{
    public bool Ok { get; set; }
    public string Text { get; set; } = "";
    public string? Error { get; set; }
}

/// <summary>检索用的正文分块，Index 即位置锚点的段落序号（F-02）。</summary>
public class BookTextChunk
{
    public int Index { get; set; }
    public string Chapter { get; set; } = "";
    public string Text { get; set; } = "";
}

public class BookTextResult
{
    public bool Ok { get; set; }
    public string BookId { get; set; } = "";
    public string Fingerprint { get; set; } = "";
    public bool Truncated { get; set; }
    /// <summary>正文来自阅读器增量推送（PDF/MOBI/扫描件）。此时以阅读器为准，不再按文件指纹重建。</summary>
    public bool Pushed { get; set; }
    public string? Note { get; set; }
    public List<BookTextChunk> Chunks { get; set; } = new();
}

public class AiSearchRequest
{
    public string BookId { get; set; } = "";
    public string Query { get; set; } = "";
    public int Limit { get; set; } = 20;
}

public class AiSearchHit
{
    public int Index { get; set; }
    public string Chapter { get; set; } = "";
    public string Text { get; set; } = "";
    public int Score { get; set; }
}

public class AiSearchResult
{
    public bool Ok { get; set; }
    public List<AiSearchHit> Hits { get; set; } = new();
    public string? Note { get; set; }
}

/// <summary>E-05 调用统计：按天 + 功能聚合。</summary>
public class AiUsageEntry
{
    public string Day { get; set; } = "";
    public string Feature { get; set; } = "";
    public int Calls { get; set; }
    public int PromptTokens { get; set; }
    public int CompletionTokens { get; set; }
    public double Cost { get; set; }
}

public class AiUsageResult
{
    public List<AiUsageEntry> Items { get; set; } = new();
}

public class AiUsageAddDto
{
    public string Feature { get; set; } = "chat";
    public int PromptTokens { get; set; }
    public int CompletionTokens { get; set; }
    public double Cost { get; set; }
}
