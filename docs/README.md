# Folio · 笔记、博客与科研一体化工作台

> **像 Notion / 飞书文档一样顺手地写笔记，像静态博客一样优雅地展示与分享，同时深度适配研究生读论文、写论文、做实验的全流程需求。**

---

## 为什么打造 Folio？

日常学习与科研中，我们常常在多个工具之间频繁切换：用 Notion / 飞书记零散笔记、用 Hexo / Hugo 搭个人博客、用 Zotero / PDF 阅读器看文献、用 Overleaf / Word 写论文、用 Excel 记录实验指标……数据分散在不同平台，检索困难且容易受限于云端订阅。

**Folio** 坚持 **Local-First（本地优先）+ 纯 Markdown 存储 + 零第三方依赖** 的理念，将三大高频场景融为一体：

<div class="stat-grid">
  <div class="stat-card"><div class="stat-card-title">笔记工作台</div><div class="stat-card-value">块编辑</div><div class="stat-card-hint">类 Notion 斜杠命令与源码分屏</div></div>
  <div class="stat-card"><div class="stat-card-title">个人博客站</div><div class="stat-card-value">毫秒检索</div><div class="stat-card-hint">离线 BM25 索引 + 一键部署</div></div>
  <div class="stat-card"><div class="stat-card-title">论文与实验</div><div class="stat-card-value">学术排版</div><div class="stat-card-hint">LaTeX / Mermaid / 脚注 / PDF</div></div>
  <div class="stat-card"><div class="stat-card-title">软件级体验</div><div class="stat-card-value">快捷方式</div><div class="stat-card-hint">桌面图标 + 系统托盘自由启停</div></div>
</div>

---

## 核心功能全景

| 能力维度 | 核心特性 | 适用场景 |
| :--- | :--- | :--- |
| **类 Notion / 飞书双模编辑器** | 支持「块编辑 / 源码分屏 / 真实预览」三模式无缝切换、`/` 斜杠命令、交互式表格、页面模板库、目录归档、全操作 `Ctrl+Z` 撤销重做 | 日常笔记、课程整理、技术博客起草、组会纪要 |
| **博客级阅读体验** | 顶栏导航自动联动、侧边栏折叠记忆、右侧大纲随滚动高亮、三态主题（浅色/深色/跟随系统）、自定义强调色/字号/阅读宽度 | 个人知识库、公开技术博客、团队 Wiki |
| **学术级排版引擎** | 完整 KaTeX 多行数学/化学公式、Mermaid 流程图/时序图/思维导图、双向文献脚注跳转、多语言代码高亮、双栏对照卡片 | 论文推导、算法架构图、文献综述与方法设计 |
| **PDF 整页内嵌预览** | 直接在 Markdown 中嵌入本地 PDF，支持**整页预览、一键全屏、折叠收起与底部拖拽伸长** | 边看论文原件边写精读笔记、开题报告归档 |
| **毫秒级离线全文检索** | 内置中英文分词 + BM25 倒排索引，`Ctrl+K` 或 `/` 一键唤起，支持前缀匹配与章节精准跳转 | 跨数百篇笔记与论文快速回溯灵感与实验结论 |
| **类桌面软件一键启停** | 一键生成 Windows 桌面快捷方式（附独立图标与系统托盘菜单），无黑框静默启动，右键即可打开/退出 | 像安装好的本地客户端一样随开随用 |

---

## 平台结构与工作流

```mermaid
flowchart LR
    subgraph W["✍️ 写作与编辑端 (editor.html)"]
        direction TB
        W1["块编辑 + 斜杠命令 /"]
        W2["Markdown 源码分屏"]
        W3["6 套笔记与科研模板"]
    end

    subgraph D["📁 本地纯文本仓库 (docs/)"]
        direction TB
        D1["Markdown 文档与目录"]
        D2["PDF 文献与图片资源"]
        D3["BM25 倒排搜索索引"]
    end

    subgraph R["📖 阅读与展示端 (index.html)"]
        direction TB
        R1["极速检索 · 主题自定义"]
        R2["KaTeX 公式 · Mermaid 图表"]
        R3["PDF 全屏预览 · 静态博客发布"]
    end

    W -- "Ctrl+S 自动保存" --> D
    D -- "热重载实时刷新" --> R
```

---

## 新手 3 步快速开始

1. **创建桌面快捷方式（推荐）**：双击项目根目录下的 `创建桌面快捷方式.bat`，桌面上会出现带图标的 **Folio** 快捷方式，以后像普通软件一样双击即开，右键任务栏托盘图标即可优雅退出。
2. **随时开启或隐藏使用教程**：为了保持界面极致清爽，**「使用教程」（含文档写作与学术排版指南）默认处于隐藏状态**。你可以点击右上角 **齿轮设置图标 → 界面与功能 → 开启「显示使用教程」** 随时查看，也可以直接点击下方链接进入：
   - [5 分钟快速上手与桌面快捷方式](tutorial/README.md)
   - [Notion 风格专属编辑器详解](tutorial/editor-guide.md)
   - [文档写作与学术排版完全指南（含 PDF 预览示例）](tutorial/guide.md)
   - [发布为个人博客与静态知识库](tutorial/blog-and-deploy.md)
3. **建立你的专属知识空间**：点击右上角 **铅笔图标** 进入 [`editor.html`](editor.html)，在左侧栏点击 `+` 自由新建你自己的目录（如 `笔记`、`博客`、`论文精读`、`实验记录`）与文档，所有内容自动同步到侧边栏与顶部导航栏。

> [!TIP]
> 按 `Ctrl+K` 或 `/` 即可呼出全站毫秒级全文检索；点击右上角齿轮图标还可自定义深浅色主题、强调色、字号与阅读宽度。
