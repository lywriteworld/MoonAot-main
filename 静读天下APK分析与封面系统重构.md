# 静读天下 Android 版分析与封面系统重构（2026-11-18）

## 一、APK 能查看到什么

`base.apk`（35MB，2024-10-26）**未加壳**，含 5 个 DEX（约 26MB）、`resources.arsc`、`assets/`、`res/`。本机没有 Java/jadx/apktool，因此用 Python 直接解析 **DEX 字符串表**（`string_ids` → MUTF-8），共提取 174,555 条字符串，据此还原其封面功能的结构与行为。

> 说明：静读天下是闭源商业软件。本次只做**资源、配置常量与行为层面**的观察用于设计参考，未反编译、未复制其专有代码实现。

## 二、从 DEX 还原的封面体系

| 发现的字符串 / 类名 | 含义 |
| --- | --- |
| `cover_search_engine`、`PrefDownloadCover$MyWebViewClient` / `OnSaveImage` | 可配置**在线封面搜索**，内嵌 WebView 打开图片搜索页由用户挑图 |
| `https://www.google.com/search?tbm=isch&q=`、`https://www.bing.com/images/search?q=`、`https://pic.sogou.com/pics?...`、`https://images.search.yahoo.com/...`、`https://search.douban.com/book/subject_search?search_text=`、`https://www.goodreads.com/search?query=` | 内置多个图片/图书搜索源 |
| `coverDownloadList`、`downloadShelfBookCovers(Final)`、`checkDownloadBookCover` | 批量封面下载队列 |
| `create table covers2 (filename text, cover text)` | 封面缓存表（按文件名） |
| `MEASURE_COVER_RATIO`、`isCoverHeightError`、`checkCoverHeightAndSetBackground`、`verifyBookCoverSizes`、`cover_quality`、`coverWidth`、`shelfCoverSize` | **封面比例与尺寸校验** |
| `pdfCheckBookcover`、`getInnerCoverImages`、`innerCoverImages`、`selectedInnerCover`、`getEpub3CoverItem`、`getCbzCoverBitmap` | 列出**书内图片候选**供用户选择 |
| `DATABASE_CREATE_RANDOMCOVERS`、`cover100` ~ `cover105`、`defaultCover`、`getCoverRes`、`setDefaultCover` | **6 套内置随机设计封面**（无封面时兜底） |
| `rebuildCover(Thread)`、`refreshShelfCovers`、`generateBookCovers`、`REBUILD_COVER_END` | 重建/刷新封面 |
| `change_cover`、`setBookCover`、`EDITCOVER_TAG`、`selected_cover_color` | 手动更换封面、自定义封面颜色 |
| `HIDE_EBOOK_COVER`、`show_coverflow`、`CoverFlow_imageWidth/Height` | 封面展示控制与书架布局 |

**核心结论**：静读天下不是「找一个封面」，而是 **多来源 → 比例校验 → 用户可选 → 内置封面库兜底** 的完整体系；且在线封面是**用户主动触发的单本搜索**（自动批量抓图片搜索会被限流，实测连续请求豆瓣后半段全部返回空）。

## 三、MoonAot 按此重新做的封面系统

### 1. 统一候选 + 质量评分（对应 `MEASURE_COVER_RATIO` / `getInnerCoverImages`）

- `CoverService.ExtractCandidates()` 不再「取第一张」，而是收集全部候选并打分：
  - **竖版比例** 高/宽 ≥1.3 → +45；横版 → −30
  - **分辨率** ≥500×650 → +20
  - **内容方差**（32×32 灰度采样）：纯白/单色的扉页、空白页 → −40
  - 书内显式封面 +8、第 1 页 +6、第 2 页 +3
- PDF 用 PDFium **渲染前 3 页**（第一页常是扉页/版权页）+ 最多 6 张书内嵌图，一起参与评分。
- 实测《财富自由之路》9 个候选：书内封面 98 分 > 第 1 页 96 > 第 2 页 93；《吉米多维奇》第 1 页 96 分优于所有内嵌横图（33 分）。

### 2. 内置设计封面库（对应 `cover100~105` / RANDOMCOVERS）

弃用「巨大书名 + 渐变」占位封面，改为 **6 套构图模板**（经典双线框 / 色块 / 网格卡片 / 同心弧 / 书脊 / 波浪），按书名 FNV-1a 哈希稳定分配；书名缩到 27px 小字排版 + 作者 + 格式角标，样例见 `tests/design-covers/`。

### 3. 选择封面弹窗（对应 `PrefDownloadCover` / `selectedInnerCover`）

右键书籍 → **「选择封面…」**，一次请求返回两组候选：

| Tab | 来源 | 实现 |
| --- | --- | --- |
| 书内图片 | PDF 渲染前 3 页 + 内嵌图 / EPUB 封面 | 后端缩略成 dataUrl 展示，点选后 `cover-apply {id,index}` |
| 在线封面 | 豆瓣图书（静读天下内置源） | 清洗书名 → 解析 `window.__DATA__.items` → 标题/作者匹配打分 → 后端并发抓缩略图（绕过防盗链）→ 点选后 `cover-apply {id,url}` |

- 清洗 z-lib 文件名：`陈柏瑜《玄空阳宅学》`→`玄空阳宅学`、去副标题/版次/文件 ID。
- 安全：下载 URL 限定 `doubanio.com` / `douban.com`，避免 SSRF。
- 单本、用户主动触发，不做批量抓取。

### 4. 封面来源标记与保护（对应 `setBookCover` / `rebuildCover`）

`books` 表新增 `cover_source`：`manual` / `embedded` / `rendered` / `online` / `generated`，自动迁移旧库。
**用户主动选过的（manual / online）在「重建封面」和启动自动升级时永不覆盖**；其余按新管线重跑。

### 5. 存量书自动升级

启动一次性任务（标记 `data/covers/.moon_cover_pipeline_v2`）按新管线重做全书库，**无需手动点击**。

## 四、端到端验证

| 项目 | 结果 |
| --- | --- |
| C# 编译 / 前端 typecheck + build / NativeAOT 发布 | 通过，`publish/` 含 `MoonAot.exe` + `pdfium.dll` |
| 自动升级（真实书库 47 本） | 47/47 成功，来源分布 embedded 17 / rendered 30，cover_version 93 → 140 |
| `cover-picker` API | HTTP 200，书内候选 9 个 + 在线候选 12 个，均含缩略图 dataUrl，4.5s |
| 在线匹配精度 | 《财富自由之路》+ 李笑来 → score 120，精确命中豆瓣条目 |
| `cover-apply` 在线封面 | 成功写入真实豆瓣封面（46KB），`cover_source=online` |
| 手动封面保护 | 重建封面后仍为 `manual`、版本号不变 |
| 设计封面库 | 6 套模板全部生成成功（16–30KB），文字清晰无重叠 |

## 五、使用方式

1. **右键任意书籍 → 选择封面…**，在「书内图片 / 在线封面」里点一张即可换封面。
2. 设置 → 维护 → **重建封面**：按新管线重跑全部自动封面（不会覆盖你手动选过的）。
3. 发布目录必须整体携带 `pdfium.dll`（7.5MB），缺失时自动回退到书内图 / 设计封面，不会崩溃。

## 六、补充：PDF 扫描白边自动裁剪（2026-11-18 第五轮）

### 问题

扫描版 PDF 的页面是整张 A4 纸，真正的书页只占 60~70%；双页扫描更极端——《玄空阳宅学》左半是内容、右半整片空白加一条书脊线，内容只占 40%。按整页渲染导致：
- 书架封面四周一大圈空白，书名显得很小
- 阅读器 `fit-page` 按整页缩放，内容更小

对 46 张真实封面做行/列投影量化：平均内容占比 87.9%，最低的 6 本只有 40%~59%。

### 实现

1. **自动裁白边**（`PdfRenderer.ToJpeg`）：
   - 先按 900px 高分辨率渲染，裁边后再输出 600px，保证裁剪后仍清晰。
   - 行/列投影统计非白像素（任一通道 <232），取累计 **0.4% 分位**作为内容边界，可忽略扫描噪点、单像素黑边、书脊细线。
   - 内容区留 2% 内边距；内容占比 <94% 且 >12% 才裁，满版封面不破坏构图、近空白页不误裁。
   - 实测《玄空阳宅学》600×424（横版双页）→ **600×719**（干净竖版），右侧空白与书脊线消失。

2. **评分修正**：裁边后目录/正文页因文字密集方差升高，一度被误选为封面。调整权重：
   - 第 1 页 +36（封面/扉页优先）、第 2 页 +7、书内封面 +8
   - 新增彩色像素比例加分（+8 / +16），真实封面常有彩色，目录页纯黑白
   - 结果：6 本测试书全部重新选回第 1 页，不再误选目录页。

3. **阅读器**（`Assets/nnreader/reader.html`）：
   - 默认缩放由 `default`(fit-page) 改为 **`fullwidth`**，页面宽度铺满、内容更大。
   - 缩放面板新增「**裁边**」按钮：向 `/api/pdftrim/{bookId}` 取同一算法算出的四边白边比例，以内容区中心为 `transform-origin` 做居中放大（上限 1.6×，不裁剪内容、不破坏滚动）；切回其他模式自动清除。
   - `/api/pdftrim` 只渲染第 1 页 400px，结果按书 id 缓存。
   - 未采用「改 PDF CropBox 生成副本」方案：会额外占用与原书库同量级的磁盘、还需改文件服务，代价过高；如日后需要阅读时也彻底去白边可再做。

4. **存量升级**：一次性标记改为 `.moon_cover_pipeline_v3`，启动后 47 本全部重跑（日志：处理 47 本，生成 47 本封面，约 10 秒）。前几轮测试留下的 4 个 `manual` 旧标记已重置为自动来源，避免这些书跳过升级。

### 验证

| 项目 | 结果 |
| --- | --- |
| 全书库自动升级 | 47/47，来源 embedded 1 / rendered 46，cover_version 总和 307 → 354 |
| 《玄空阳宅学》 | 600×424 → **600×719**（竖版，右侧 50% 空白与书脊线消失） |
| 《四柱八字阐微与实务（中）》 | 600×971 → **600×746**（上下白边裁掉） |
| `pdftrim` API | `{"left":0,"top":0.0919,"right":0.4975,"bottom":0.0424}`，与量化结果一致 |
| 候选选择 | 6 本典型书全部选回第 1 页，目录页不再误选 |

对比图见 `tests/covers-before/`（裁边前）与 `tests/covers-after/`（裁边后）。

> 注意：扉页内部的留白（如书名在上、出版社在下、中间大片白）是**原书设计内容**，不是扫描白边，自动裁剪不会撕开它。想要更饱满的封面，右键 →「选择封面…」可挑书内其他页或在线真实封面。

