using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace MoonAot.Store;

/// <summary>
/// NativeAOT 源生成 JSON 上下文（禁止反射序列化，保证 AOT 可用）。
/// 统一 camelCase、压缩输出；空值不落盘以缩小 10 万级书库文件。
/// </summary>
[JsonSourceGenerationOptions(
    WriteIndented = false,
    PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase,
    DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
    GenerationMode = JsonSourceGenerationMode.Metadata)]
[JsonSerializable(typeof(BookRecord))]
[JsonSerializable(typeof(List<BookRecord>))]
[JsonSerializable(typeof(ConfigRecord))]
[JsonSerializable(typeof(Dictionary<string, ConfigRecord>))]
[JsonSerializable(typeof(AppSettings))]
[JsonSerializable(typeof(NoteView))]
[JsonSerializable(typeof(List<NoteView>))]
[JsonSerializable(typeof(LibraryItem))]
[JsonSerializable(typeof(List<LibraryItem>))]
[JsonSerializable(typeof(LibraryPage))]
[JsonSerializable(typeof(BookDetail))]
[JsonSerializable(typeof(CountItem))]
[JsonSerializable(typeof(List<CountItem>))]
[JsonSerializable(typeof(Facets))]
[JsonSerializable(typeof(StatsDto))]
[JsonSerializable(typeof(OkDto))]
[JsonSerializable(typeof(ImportResultDto))]
[JsonSerializable(typeof(JobStatus))]
[JsonSerializable(typeof(FontsDto))]
[JsonSerializable(typeof(AppInfoDto))]
[JsonSerializable(typeof(NnBookDto))]
[JsonSerializable(typeof(List<NnBookDto>))]
[JsonSerializable(typeof(BookConfigDto))]
[JsonSerializable(typeof(BookNoteRecord))]
[JsonSerializable(typeof(List<BookNoteRecord>))]
// ---- AI 伴读（NativeAOT 必须显式注册）----
[JsonSerializable(typeof(AiKeyValueDto))]
[JsonSerializable(typeof(List<AiKeyValueDto>))]
[JsonSerializable(typeof(AiStoreSetDto))]
[JsonSerializable(typeof(AiStoreListDto))]
[JsonSerializable(typeof(AiBackupDto))]
[JsonSerializable(typeof(AiMessageDto))]
[JsonSerializable(typeof(List<AiMessageDto>))]
[JsonSerializable(typeof(AiProxyRequest))]
[JsonSerializable(typeof(AiProxyResult))]
[JsonSerializable(typeof(AiSpeechRequest))]
[JsonSerializable(typeof(AiSelfTestResult))]
[JsonSerializable(typeof(AiTranslateRequest))]
[JsonSerializable(typeof(AiTranslateResult))]
[JsonSerializable(typeof(BookTextChunk))]
[JsonSerializable(typeof(List<BookTextChunk>))]
[JsonSerializable(typeof(BookTextResult))]
[JsonSerializable(typeof(AiSearchRequest))]
[JsonSerializable(typeof(AiSearchHit))]
[JsonSerializable(typeof(List<AiSearchHit>))]
[JsonSerializable(typeof(AiSearchResult))]
[JsonSerializable(typeof(AiUsageEntry))]
[JsonSerializable(typeof(List<AiUsageEntry>))]
[JsonSerializable(typeof(AiUsageResult))]
[JsonSerializable(typeof(AiUsageAddDto))]
[JsonSerializable(typeof(MoonAot.Server.MoonServer.FileTextDto))]
[JsonSerializable(typeof(MoonAot.Services.CoverPickerDto))]
[JsonSerializable(typeof(MoonAot.Services.OnlineCoverHit))]
[JsonSerializable(typeof(MoonAot.Services.InnerCoverDto))]
[JsonSerializable(typeof(List<MoonAot.Services.OnlineCoverHit>))]
[JsonSerializable(typeof(List<MoonAot.Services.InnerCoverDto>))]
[JsonSerializable(typeof(List<string>))]
[JsonSerializable(typeof(string))]
[JsonSerializable(typeof(Dictionary<string, string>))]
[JsonSerializable(typeof(Dictionary<string, long>))]
internal sealed partial class JsonContext : JsonSerializerContext
{
}

/// <summary>按类型取对应的 JsonTypeInfo（AOT 安全的泛型包装）。</summary>
internal static class Info<T>
{
    public static readonly System.Text.Json.Serialization.Metadata.JsonTypeInfo<T> I =
        (System.Text.Json.Serialization.Metadata.JsonTypeInfo<T>)JsonContext.Default.GetTypeInfo(typeof(T))!;
}
