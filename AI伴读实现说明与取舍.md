# AI 伴读 · 实现说明与取舍

> 依据：`PC端电子书阅读器_AI伴读功能文档_最终版.md`（2026-12-03，A–F 六大能力域 / 58 项功能 / V-01–V-20 验收标准）
> 对象：`lywriteworld/MoonAot-main`（Windows / WebView2 / NativeAOT + Vue 书架 + Readest 静态阅读器）
> 本文档说明「需求 → 代码」的映射、实际交付范围、取舍理由与验证结果，取代任何历史版本的功能说明。

---

## 一、架构约束（决定所有实现选择）

| 约束 | 影响 |
| --- | --- |
| 阅读器 `Assets/nnreader/` 是 **Readest 预构建 Next.js 静态导出**，只有压缩 chunk | 不能改内核。AI 能力以独立脚本 `ai-companion.js` 经 `reader.html` 注入，通过 `foliate-view` / `getContents()` 返回的 iframe 文档旁路工作 |
| C# 宿主是 **NativeAOT**，`System.Text.Json` 使用源生成上下文（禁止反射） | 所有新增 DTO 必须在 `JsonContext.cs` 显式注册；请求体用 `Utf8JsonWriter` 手写 |
| 书架是另一套 Vue 应用 | AI 界面全部位于阅读器；持久化一律走宿主 HTTP API，不进 Vue store |
| 不内置任何模型 / OCR 引擎 / 神经 TTS | 文本、视觉、语音走用户自配的 OpenAI 兼容接口（BYOK）；离线基线为 WebView2 `speechSynthesis` |
| 本机单用户 | 用 SQLite WAL + 一张通用 `ai_kv` 表承载全部 AI 派生数据，避免多表迁移 |

---

## 二、需求 → 改动范围映射

| 域 | 条目 | 交付状态 | 改动位置 |
| --- | --- | --- | --- |
| A | A-01 正文朗读 | ✅ 本地 TTS 为基线；可选云端 AI 语音 | `ai-companion.js` 朗读引擎；`POST /api/ai/tts` → `AiProxy.SpeechAsync` |
| A | A-02 播放/暂停/上一段/下一段/停止 | ✅ 面板 + 字幕窗 + 全局快捷键 | `speech` 对象、`buildReadTab()`、`onHotkey()` |
| A | A-03 语速档位 + 0.25–5x 滑条 | ✅ 滑条即时生效，六档快捷键 | `[data-ai-rate]`、`updateRateUI` 由 `rate-val` 同步 |
| A | A-04 多音色 / 男女声 | ✅ 系统语音下拉 + 性别偏好，朗读中切换不丢位置 | `voiceOptions()`、`pickVoice()` |
| A | A-05 语调与停顿 | ✅ pitch 滑条、句间/段间停顿分别可调 | `cfg.pitch` / `sentencePause` / `paragraphPause` |
| A | A-06 中英混排 | ✅ 按 CJK / 拉丁字符切段并分别选音色 | `langSegments()` |
| A | A-07 句级高亮 + 跟随滚动 | ✅ CSS Custom Highlight API（不改阅读器 DOM） | `findRange()` / `highlight()` / `ensureHighlightStyle()` |
| A | A-08 断点续读 / 状态记录 | ✅ 锚点（章节 + 内容指纹 + 段落首句）持久化，指纹不匹配时模糊回退并提示 | `anchorFor()`、`saveReadState()`、`resumeIndex()`；`ai_kv:state` |
| A | A-09 段落跳过 | ✅ 按段落首 40 字哈希按书保存 | `skipKeySet()`；`ai_kv:skips` |
| A | A-10 多文档独立朗读 | ✅ 每本书一个 WebView2 窗口，`speechSynthesis` 天然隔离 | 架构层面满足 |
| A | A-11 朗读文稿导出 | ✅ TXT / Markdown（含图表讲解，带来源标记） | `exportScript()` |
| A | A-12 字幕悬浮窗 | ⚠️ 页内可拖动、置顶、字号、高对比度（非 OS 级独立窗口） | `setSubtitle()`、`makeDraggable()` |
| A | A-13 本地 TTS 兜底 | ✅ 云端语音 2 s 超时即降级，保留位置与队列 | `speech.cloud()` 的 `AbortController` |
| B | B-01 / B-02 手动与自动检测 | ✅ 按钮 + 开关 + 单锚点自动上限 | `manualExplain()`、`prepareChartForReading()`、`cfg.autoLimit` |
| B | B-03 内容区截图 | ⚠️ 抓内容 iframe 内 PDF.js `canvas` 或 `img`/`svg` 合成离屏画布 | `capturePageImage()` |
| B | B-04 / B-05 读图与讲解生成 | ✅ 视觉模型多模态请求，模板化提示词 + 禁止虚构数据 | `chartPrompt()`、`SYS_CHART_TAIL`、`POST /api/ai/proxy` |
| B | B-06 与正文连续朗读 | ✅ 讲解结果插入当前朗读队列，不打断听书 | `speech.append()` |
| B | B-07 查看/编辑/重生成 | ✅ 可编辑文本框 + 保存编辑进缓存 | `buildChartTab()` |
| B | B-08 缓存与失效 | ✅ 缓存键 = 书 + 锚点 + 内容指纹 + 模板/详略 + 提示词版本 + 模型 | `chartCacheKey()`；`ai_kv:explain` |
| B | B-09 预生成队列 | ⚠️ 检测到含图页即预取、翻页 `abort` 未完成请求、同页去重 | `prefetchCurrent()`、`abortPrefix('pre:')` |
| B | B-10 三级降级 | ✅ ①图注朗读 ②标记「待讲解」可逐页/批量补讲 ③断网本地 TTS 继续 | `explainPage()`、`markPending()`、`buildChartTab()` 待讲解列表 |
| B | B-11 / B-12 模板、详略、自定义提示词与脚本 | ✅ 学术/口语/故事三模板 + 精简/详细 + 脚本按名保存跨书复用 | `TEMPLATES`、`DETAILS`、`ai_kv:script` |
| B | B-13 格式边界 | ✅ 读取 `/api/library` 的格式；TXT 不适用、CBZ 仅整页描述、扫描件走 OCR 提示 | `loadBookMeta()`、提示词中的格式约束 |
| B | B-14 扫描件 OCR | ⚠️ 无独立 OCR 引擎，改由视觉模型在讲解前做 OCR | `SYS_CHART_TAIL` 中「若为扫描件，请先做 OCR」 |
| C | C-01 / C-02 关键词检索 + 增量索引 | ✅ 服务端抽取 EPUB/TXT/MD/FB2；PDF/MOBI 由阅读器翻页增量推送；按书籍指纹缓存 | `AiBookText.cs`、`GET/POST /api/ai/booktext`、`POST /api/ai/search` |
| C | C-03 语义检索 | ⚠️ 关键词召回 + AI 重排，无向量库 | `doSearch(mode='semantic')`、`SYS_RERANK` |
| C | C-04 划词词典 | ✅ 复用既有 MyMemory 免费翻译，中英方向自动判断 | `showSelectionPopup()`、`POST /api/ai/translate` |
| C | C-05 划词 AI 释义 | ✅ 悬浮面板展开、复制、一键朗读 | 同上，`feature=explain` |
| C | C-06 摘要 + 先听摘要 | ✅ 章节/全书摘要、直接朗读、结果缓存 | `makeSummary()`；`ai_kv:summary` |
| C | C-07 通俗化改写 | ✅ 原文/改写对照，改写版可朗读，不改书籍文件 | `rewriteText()` |
| C | C-08 术语释义 | ⚠️ 白名单驱动的按需解释，未做全量术语识别 | `cfg.termExplain` / `termWhitelist` |
| C | C-09 对话读书 | ✅ 基于页内上下文 + 全书候选段 + 复用已有讲解；附引用锚点；按书存历史 | `sendChat()`；`ai_kv:chat` |
| D | D-01 参数预设（全局 / 每本书） | ✅ 预设保存 + 本书覆盖，单独配置项优先 | `snapshotParams()`、`cfg.bookOverrides` |
| D | D-02 角色音色模拟 | ⚠️ 引号/「说：」对白启发式 + 手动校正映射，非人物聚类 | `detectRole()`、`cfg.roleVoices` |
| E | E-01 / E-02 接口与多模型预设 | ✅ 文本/视觉/语音分别指定模型，预设一键切换，切换后缓存自动失效 | `buildSettingsTab()`、`ai_kv:config` |
| E | E-03 自检与首次引导 | ✅ 无配置时显示四步引导；自检返回延迟与可读错误 | `POST /api/ai/selftest` → `AiProxy.SelfTestAsync` |
| E | E-04 异常与重试 | ✅ 一次自动重试、脱敏中文错误、不阻断朗读 | `AiProxy.ChatAsync`、`FriendlyError()` |
| E | E-05 调用计数 / 成本 / 阈值 | ✅ 按天 + 功能统计、可配单价、月度成本估算、达阈值 80% 提醒 | `RecordUsage()`、`GET /api/ai/usage`、`renderUsage()` |
| E | E-06 单锚点上限与去重 | ✅ 默认自动触发 1 次；手动重生成不计入；同键请求合并 | `auto:<anchor>` 计数、`flights` 去重表 |
| E | E-07 截图外传开关与首次告知 | ✅ **默认关闭**，首次触发弹出明确告知；关闭后图表讲解停用、正文朗读不受影响 | `checkConsent()`、`cfg.allowScreenshot` |
| E | E-08 临时图片清理 | ✅ **更强**：截图只以内存 data URL 传递，从不落盘；启动清理过期 pending 条目 | `capturePageImage()`、`PurgeExpired`/`Prune` |
| E | E-09 并发/队列/缓存键 | ✅ 请求去重、翻页取消、队列上限配置、统一缓存键 | `abortPrefix()`、`cfg.queueLimit`、`chartCacheKey()` |
| F | F-01 数据实体 | ✅ `ai_kv(scope,key,value,updated_at)` 统一承载 11 类实体 | `Database.cs` 建表、`AiStore.cs` |
| F | F-02 锚点与失效回退 | ✅ 内容指纹 + 章节/段落首句模糊回退并提示偏移 | `anchorFor()` / `resumeIndex()` |
| F | F-03 缓存生命周期 | ✅ 按 scope 查看占用、清理、LRU 裁剪、过期清理 | `/api/ai/stats`、`/api/ai/store/prune` |
| F | F-04 自动保存 / 崩溃恢复 | ✅ 写入即时落 WAL + localStorage 镜像回灌；防抖 ≤ 700 ms | `store.set()`、`flushAll()`、`initStore()` |
| F | F-05 备份 / 跨设备 | ✅ 版本化 JSON 导出/导入，按 (scope,key) 覆盖，不含书籍源文件 | `/api/ai/backup` |
| 八 | 快捷键 / 无障碍 | ✅ 7 个可自定义快捷键 + 冲突检测 + 输入框焦点禁用；全键盘可达、aria-live 字幕、高对比度、字号、中英界面 | `DEFAULT_HOTKEYS`、`onHotkey()`、`I18N` |

---

## 三、明确取舍与替代方案

| 文档要求 | 取舍 | 理由 | 替代方案 |
| --- | --- | --- | --- |
| OS 级置顶字幕独立窗口 | 页内可拖动 + 置顶浮层 | 需新建宿主窗口与第二个 WebView2，改动面大且会与主窗口生命周期耦合 | 现方案已可任意摆放/置顶于应用内；两本书各自窗口天然独立 |
| 专用离线 OCR（B-14） | 视觉模型提示词内先 OCR 再讲解 | 打包 OCR 引擎会显著增大体积且中文图表识别率需额外评测 | 指向 localhost 的视觉模型即可做到「截图不出本机」 |
| 向量数据库语义检索（C-03） | 关键词召回 + AI 重排 Top-N | 无需嵌入服务/向量库，零新增依赖，本地 49 本书规模足够 | 结果按相关度排序、可跳转/直接朗读 |
| 持久化 FTS5 增量索引（C-02） | 按书籍指纹缓存正文分块；PDF 由阅读器翻页推送 | e_sqlite3 是否带 FTS5 不可假定；推送式增量实现更贴合渲染器真实可用文本 | `ai_kv:booktext` 缓存 + `Pushed` 标记（以阅读器为权威来源，不被文件指纹重建覆盖） |
| 任意 DOM 区域像素级截图（B-03） | 抓 `canvas`（PDF.js）或页内 `img`/`svg` 合成 | 阅读器内核不可改，无 html2canvas；跨域资源还会污染画布 | 纯 CSS 绘制、无位图元素的图表会明确报告「未发现可解析图像」，不发送空白图 |
| 人物自动聚类 / 剧本化朗读（D-02） | 引号与「某某说：」启发式 + 手动校正 | 无条件做角色 diarisation 需要 NLP 模型，且 V-17 的 85% 一致率需标注语料才能认证 | 映射按书保存，可手工精确指定音色 |
| 术语自动识别（C-08） | 白名单驱动的按需解释 | 逐句术语识别会成倍增加 AI 调用并打断听书 | 用户配置关注术语，按配置插入简短解释 |
| V-01–V-20 的量化指标 | 交付可测行为 + 46 项 E2E，不宣称数值达标 | 准确率/召回率/延迟阈值需标注语料与真机音频测量 | 文档列出对应实现点与验证方式，由用户在目标机型复测 |
| D-01 平台 / D-02 计费 / D-03 默认值 / D-04 本地视觉 / D-06 语种 | Windows 单平台；仅 BYOK；截图外传**默认关闭**；本地模型通过 Base URL 指向 localhost 支持；界面 zh/en | 均为部署形态选择，不影响功能定义 | 见「设置」页说明 |

**DRM 边界**：不支持受 DRM 保护的商业电子书；此项为全局能力边界，AI 伴读同样遵守。

---

## 四、主动优化（超出文档要求）

1. **单表通用 KV + 版本化备份信封**：11 类实体共用 `ai_kv`，避免逐类建表与迁移；备份/恢复一条路径，WAL 保证崩溃后可恢复。
2. **离线优先双写**：配置与状态先写内存 + `localStorage` 镜像，再异步回灌宿主；宿主不可用时自动降级，恢复后补齐，不会丢设置。
3. **宿主代理加固**：API Key 不进日志、不进 DOM；200 KB 响应上限；可配超时；错误统一脱敏为中文提示（`sk-…`/`Bearer …` 会被打码）。
4. **统一请求门**：`flights` 表同时承担去重、取消、按前缀 abort，图表/对话/摘要/检索共用，取代散落的临时 fetch。
5. **CSS Custom Highlight**：句级高亮不修改阅读器 DOM，避免破坏 foliate 分页器与 PDF textLayer。
6. **修掉映射阶段发现的一处遗留**：`Models.cs` 中 `AppSettings` 重复的两行 `<summary>` 注释合并为一行。
7. **修复增量索引的两处真实缺陷**：`Pushed` 标记 + 缓存优先读取，保证 PDF 阅读器推送的正文不会被服务端按文件指纹重建覆盖；书籍暂时不在书库时缓存仍可检索。

---

## 五、新增 / 修改文件清单

**新增**

| 文件 | 作用 |
| --- | --- |
| `MoonAot/Assets/nnreader/ai-companion.js` | 阅读器侧全部 AI 交互（约 1,900 行，十段式结构） |
| `MoonAot/Server/MoonServer.Ai.cs` | `/api/ai/*` 全部端点（store / backup / proxy / selftest / tts / translate / booktext / search / usage / stats） |
| `MoonAot/Services/AiProxy.cs` | OpenAI 兼容代理：chat、vision、speech、自检、重试与脱敏 |
| `MoonAot/Services/AiStore.cs` | SQLite KV 持久化、LRU、备份导入导出 |
| `MoonAot/Services/AiBookText.cs` | 全书正文抽取、增量索引、关键词检索 |
| `MoonAot/Store/AiModels.cs` | 全部新 DTO（AOT 源生成用） |
| `tests/ai-companion.e2e.mjs` | 46 项端到端用例 |
| `AI伴读实现说明与取舍.md` | 本文档 |

**修改**

| 文件 | 改动 |
| --- | --- |
| `MoonAot/Assets/nnreader/reader.html` | `</body>` 前注入 `<script src="/ai-companion.js"></script>` |
| `MoonAot/Server/MoonServer.cs` | 新增 `case "ai": HandleAi(...)` |
| `MoonAot/Store/Database.cs` | 新增 `ai_kv` 表与两个索引；文档注释补充 |
| `MoonAot/Store/JsonContext.cs` | 注册 24 个新 DTO（NativeAOT 必需） |
| `MoonAot/Store/Models.cs` | 合并重复 XML 注释 |
| `CHANGELOG.md` | 新增 v1.4.0 条目 |
| `MoonAot/bin/Release/net10.0/win-x64/publish/**` | 重新 NativeAOT 发布：新 exe/pdb、新 Assets（含注入标签与 AI 脚本） |

---

## 六、验证结果

| 项目 | 结果 |
| --- | --- |
| C# `dotnet build -c Release` | 0 错误 / 0 警告 |
| 前端 `vue-tsc --noEmit` + `vite build` | 通过 |
| `node --check ai-companion.js` | 通过 |
| E2E `tests/ai-companion.e2e.mjs` | **46 / 46 通过**（含朗读、滑条、云端降级、截图告知、视觉请求、缓存命中/失效、三级降级、自检、关键词/语义检索、划词词典、对话引用、持久化、备份、缓存统计、快捷键、无障碍、无脚本异常） |
| NativeAOT 发布 | 成功，`MoonAot.exe` 15,024,128 字节；publish 含 `ai-companion.js` 与注入后的 `reader.html` |
| 真机 HTTP 冒烟（`MoonAot.exe --serve=…`） | `/shelf/`、`/reader.html`、`/ai-companion.js`、`/api/ai/ping`、`/api/ai/stats`、`/api/ai/backup`、`/api/library/stats` 均 200 |
| 端点实测 | store 增/查/列/删、usage 记/查/清、backup 导/导入、translate（返回「你好」）、无凭证时 proxy/selftest 友好报错，均通过 |
| 正文索引实测 | EPUB 抽取 1,275 段；PDF/合成 ID 的阅读器增量推送可被检索命中；EPUB 缓存未被误覆盖 |
| 冒烟数据 | 已从发布目录数据库清理，`ai_kv` 仅保留 1 条有效 EPUB 正文缓存 |

> 沙箱内 `reg.exe` 被安全策略拦截，`dotnet publish` 需显式注入 MSVC `PATH`/`LIB` 并加 `-p:IlcUseEnvironmentalTools=true`；**用户本机普通环境直接 `dotnet publish -c Release -r win-x64` 即可**，无需这些参数。

---

## 七、使用方式

1. 运行发布目录中的 `MoonAot.exe`，打开任意书籍。
2. 点击左下角「✦」展开 AI 伴读面板。**无需任何配置**即可使用本地离线朗读、语速/音色/停顿、句级高亮、字幕窗、划词词典、关键词检索、文稿导出与断点续读。
3. 需要图表讲解 / AI 释义 / 摘要 / 改写 / 对话 / 云端语音时，在「设置」填 Base URL（通常 `https://…/v1`）、API Key 与模型名，点「连通性自检」。
4. 首次触发图表讲解会弹出截图外传告知；允许后自动检测才可用。可随时在「设置」或「治理」关闭。
5. 「治理」页可查看调用统计与成本、清理各类缓存、导出/导入备份。

**快捷键（可在设置中改绑）**：`Alt+P` 播放/暂停、`Alt+←/→` 上/下一段、`Alt+S` 停止、`Alt+G` 触发读图、`Alt+D` 切换详略、`Alt+B` 字幕窗。输入框获得焦点时自动禁用。
