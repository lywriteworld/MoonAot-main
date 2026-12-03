# GitHub 现成项目调研与封面/作者方案改造（2026-11-18）

## 一、检索到的现成项目

检索关键词：`ebook metadata cover extraction all formats EPUB PDF MOBI AZW3`、`calibre PDF cover render first page`、`Kavita PDF cover PDFium`，结果如下：

| 项目 | 语言 / 规模 | 覆盖格式 | 封面策略 | 元数据策略 |
| --- | --- | --- | --- | --- |
| **calibre**（最权威） | Python，官方 `ebook-meta` | 40+ 格式：EPUB/PDF/MOBI/AZW3/FB2/CBZ/DOCX/TXT… | PDF 用 **poppler `pdftoppm` 渲染第一页**；`--disallow-rendered-cover` 参数印证「EPUB 默认封面 = 渲染第一页」机制 | `pdfinfo -enc UTF-8` 读 Info dict + **XMP 元数据**双源 |
| **Kavita**（技术栈最接近） | C# / .NET，11.8k stars | EPUB / PDF / CBZ / CBR | `BookService.GetPdfCoverImage()` 用 **Docnet（PDFium 绑定）渲染 PDF 第一页**；issue #1507/#3150 明确「封面 = 第一页」 | 每格式专用 handler + 统一 Book 元数据 |
| **calibre-web** | Python | EPUB/PDF/CBZ/FB2/音频 | PDF 用 **Wand(ImageMagick) 渲染第一页**；EPUB 四级 fallback：`cover-image` → `meta[name=cover]` → `guide` 引用 → HTML 内 img | **统一 `BookMeta` dispatcher**；PDF = XMP + DocumentInfo 双源；多个 `dc:creator` 合并 |
| **PHP eBook**（MIT） | PHP | EPUB/PDF/MOBI/AZW3/KFX/FB2/CBZ/CBR/有声书 | PDF 用 imagick 渲染封面 | smalot/pdfparser 读 PDF 元数据 |
| **eBookManagement** | Python | EPUB/MOBI/AZW3/PDF/漫画/有声书 | PyPDF2 + `pdf2image`(poppler) 渲染；可选 OCR | 多源聚合：Google Books / Open Library / Goodreads，置信度与人工确认 |

**共同结论（也是本次一直做不对的根因）**：成熟项目的 PDF 封面**都不是「抓文件里的内嵌 JPEG」，而是「渲染第一页为图片」**。我们之前抓内嵌图，于是拿到 K 线图、内页横图，或干脆抓不到而退回大字占位封面。

## 二、以 Kavita + calibre 为参考的改造

### 1. 封面：PDF 首页渲染（核心改造）

- 引入官方 **PDFium** 原生二进制（NuGet `bblanchon.PDFium.Win32`，与 Kavita 的 Docnet 同源），`libs/pdfium.dll` 随程序发布，纯 P/Invoke，NativeAOT 安全、完全离线。
- 新增 `Services/PdfRenderer.cs`：`FPDF_InitLibrary` → `FPDF_LoadDocument`（UTF-8 中文路径，失败回退整文件内存加载）→ `FPDF_LoadPage(0)` → `FPDFBitmap_CreateEx(BGRA)` → `FPDF_RenderPageBitmap` → GDI+ 转 JPEG（600px 宽）。
- `CoverService.TryPdf` 新优先级：**首页渲染 → 内嵌竖版 JPEG（竖图/位置靠前优先）→ 生成式兜底封面**。
- EPUB 兜底同步改为「竖图优先 → 声明顺序 → 体积」。

### 2. 元数据：统一多源 + 质检（参考 calibre-web / calibre）

- PDF：Info dict + 尾部 XMP 双源；字节级多编码解码（UTF-16 → UTF-8 → **GB18030** → Latin1）+ `LooksGoodText` 乱码质检；乱码/过短元数据回退文件名。
- 文件名：`(作者)` 提取 + z-library/1lib/annas 资源站标记与 `_075128` 文件 ID 清理；书名尾随作者括号自动剥离。
- 统一占位作者过滤：`Unknown / Unknown Author / Anonymous / N/A / 佚名 / 作者不详` 等全部视为无作者。
- EPUB：多个 `dc:creator` 合并（最多 3 个）。

### 3. 存量书自动升级（无需手动操作）

- 启动时一次性任务（标记文件 `data/covers/.pdf_page_cover_v1`）：把已导入 PDF 的旧封面**强制重新渲染首页**。
- 设置 → 维护 → 「重建封面」也会对 PDF 强制重新渲染（可用于日后换封面或算法升级）。

## 三、验证结果

| 验证项 | 结果 |
| --- | --- |
| C# 编译 / 前端 typecheck + build | 通过 |
| NativeAOT 发布 | 通过，`publish/` 含 `MoonAot.exe`(15MB) + `pdfium.dll`(7.5MB) |
| 真实 PDF 首页渲染 | 4/4 成功，输出 600×848 / 868 / 930 / 857 竖版 JPEG |
| 中文路径加载 | UTF-8 路径直接打开成功（《财富自由之路》334 页正常解析）；内存加载作为兜底 |
| 元数据实测 | 《专注的真相》→ 李笑来；《吉米多维奇…题解1》→ 费定晖 周学圣；The Calculus Lifesaver → Adrian Banner |
| 存量书自动升级（真实书库 46 本 PDF） | 启动 25 秒内全部完成：cover_version 46 → 92，封面文件全部重写为 600px 首页渲染图 |

## 四、部署注意

**必须整个 `publish` 文件夹一起用**，其中 `pdfium.dll` 是 PDF 首页渲染所需；缺失时会自动回退到「内嵌图 / 生成兜底封面」，不会崩溃。
