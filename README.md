<div align="center">

<img src="./docs/_theme/icon-256.png" alt="Folio Logo" width="88" height="88" />

# Folio

**笔记、博客与研究，写在同一张纸上。**

*本地优先（Local-First）· 零第三方依赖 · 纯 Markdown 明文存储 · 类 Notion 块编辑 + 静态博客阅读器 + 学术科研工作台*

<p align="center">
  <a href="https://novasheep.github.io/Folio/home.html"><img src="https://img.shields.io/badge/Live_Demo-在线体验-0f766e?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo"></a>
  <a href="https://github.com/novasheep/Folio/actions/workflows/deploy-pages.yml"><img src="https://img.shields.io/github/actions/workflow/status/novasheep/Folio/deploy-pages.yml?style=for-the-badge&label=GitHub%20Pages&logo=githubactions&logoColor=white" alt="Deploy to GitHub Pages"></a>
  <a href="https://github.com/novasheep/Folio/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Python-3.8+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.8+">
  <img src="https://img.shields.io/badge/Dependencies-Zero-10b981?style=for-the-badge" alt="Zero Dependencies">
</p>

<p align="center">
  <a href="#-在线体验-live-demo">🚀 在线体验</a> ·
  <a href="#-核心亮点与界面预览">✨ 界面预览</a> ·
  <a href="#-下载与快速上手教程">📦 下载安装</a> ·
  <a href="#-通过-github-actions-一键部署个人博客">🌐 一键部署</a> ·
  <a href="#-快捷键与斜杠命令速查">⌨️ 快捷键</a> ·
  <a href="#-常见问题-faq">❓ FAQ</a>
</p>

<br />

<img src="./assets/screenshots/01-home.png" alt="Folio 引导首页" width="100%" />

</div>

---

## ✨ 为什么打造 Folio？

在日常学习、技术沉淀与学术科研中，我们经常在四五个割裂的工具间疲于奔命：用 Notion / 飞书记笔记、用 Hexo / Hugo 折腾博客构建、用 PDF 阅读器看论文、用 LaTeX 写公式、再担心云端订阅费或数据锁定……

**Folio** 把这一切收拢到**一个轻量、零依赖、纯文本的本地工作台**中：

- **✍️ 写作像 Notion / 飞书一样顺手**：内置专属块编辑器（`editor.html`），支持 `/` 斜杠命令、拖拽排序、源码分屏、6 套笔记与科研模板、全操作撤销重做。
- **📖 阅读像极速静态博客一样优雅**：内置全离线 Docsify 阅读器（`index.html`），开箱即享毫秒级 **BM25 中英文全文检索**、三态主题与自定义配色、右侧大纲跟随高亮。
- **🎓 为论文与长文深度定制**：全离线内置 **KaTeX**（数学 + 化学公式）、**Mermaid**（流程图 / 时序图 / 思维导图）、**双向文献脚注跳转**与 **PDF 整页内嵌全屏预览**。
- **💻 像原生桌面软件一样随开随关**：Windows 一键生成带独立图标的桌面快捷方式与系统托盘常驻，无黑框静默运行；全部内容以标准 `.md` 明文保存，Git 推送即可通过 **GitHub Actions** 自动上线为个人博客！

### 与常见方案对比

| 特性维度 | **Folio** | Notion / 飞书 | Obsidian | Hexo / Hugo |
| :--- | :---: | :---: | :---: | :---: |
| **纯 Markdown 本地明文存储** | ✅ 原生 | ❌ 云端专有库 | ✅ 原生 | ✅ 原生 |
| **零第三方依赖（免 Node / npm）** | ✅ 仅需 Python 3.8+ | ☁️ 在线服务 | ⚙️ 需客户端 | ❌ 需构建链 |
| **类 Notion 块编辑 + `/` 斜杠命令** | ✅ 内置 | ✅ 原生 | 🔌 需插件 | ❌ 无 |
| **PDF 整页内嵌 / 全屏 / 拖拽伸长** | ✅ 原生 | ⚠️ 需付费/外链 | ✅ 支持 | ❌ 需手写 |
| **离线 BM25 中英文全文检索** | ✅ 毫秒级内置 | ☁️ 需联网 | ✅ 本地 | 🔌 需插件 |
| **一键托管为在线个人博客** | ✅ GitHub Actions 自动上线 | ⚠️ 免费版受限 | 💰 Publish 收费 | ✅ 需配置 CI |
| **在线沙盒免安装即刻体验** | ✅ GitHub Pages 直开 | ❌ 需注册登录 | ❌ 需下载安装 | ❌ 仅静态浏览 |

---

## 🌐 在线体验 (Live Demo)

无需下载安装，直接通过 GitHub Pages 体验 Folio 的全部三个核心界面！
其中**在线编辑器**内置了**静态沙盒模式**——你在网页上创建文档、使用 `/` 斜杠命令、切换分屏、应用模板等所有修改都会暂存在你的浏览器本地，随时可点击顶部 `✨ 在线体验 · 重置` 恢复初始状态。

| 体验入口 | 在线地址 | 推荐体验操作 |
| :--- | :--- | :--- |
| **🏠 引导首页** | [**novasheep.github.io/Folio/home.html**](https://novasheep.github.io/Folio/home.html) | 极简纸张排版风格入口，一键切换阅读器与编辑器 |
| **📖 阅读器 / 博客站** | [**novasheep.github.io/Folio/**](https://novasheep.github.io/Folio/) | 按 `Ctrl+K` 试搜 `KaTeX`、切换深浅色主题、查看学术排版与 PDF 预览 |
| **✍️ Notion 风格编辑器** | [**novasheep.github.io/Folio/editor.html**](https://novasheep.github.io/Folio/editor.html) | 输入 `/` 唤出斜杠命令、体验块编辑/源码分屏/模板管理（浏览器沙盒保存） |

---

## 📸 核心亮点与界面预览

### 1. 博客级极速阅读器 · 浅色 / 深色与学术排版引擎

支持 **浅色 / 深色 / 跟随系统** 三态主题，以及自定义强调色、字号、阅读宽度与正文颜色。全离线内置 KaTeX 多行数学/化学公式、Mermaid 流程图/时序图/思维导图、双向文献脚注与多语言代码高亮。

<table>
  <tr>
    <td width="50%">
      <img src="./assets/screenshots/02-reader-light.png" alt="Folio 浅色阅读器" />
      <p align="center"><b>浅色阅读器首页</b> · 指标卡片、面包屑、阅读时长与右侧大纲</p>
    </td>
    <td width="50%">
      <img src="./assets/screenshots/03-reader-dark.png" alt="Folio 深色模式与 KaTeX 学术公式" />
      <p align="center"><b>深色模式 + 学术公式</b> · 双栏对照、多行 align 对齐与化学方程式</p>
    </td>
  </tr>
</table>

### 2. 毫秒级离线 BM25 中英文全文检索

构建脚本 `scripts/build_index.py` 会自动对所有公开文档执行中英文分词并生成 BM25 倒排索引（`docs/_theme/search-index.json`）。在阅读器任意页面按下 **`Ctrl+K`** 或 **`/`**，0.3ms 级别精准检索并直达具体章节。

<img src="./assets/screenshots/04-search-modal.png" alt="BM25 离线全文检索弹窗" width="100%" />

### 3. 类 Notion / 飞书三模编辑器 · PDF 内嵌与源码分屏

无需在「所见即所得」和「纯 Markdown 掌控力」之间妥协——顶部工具栏一键在 **块编辑模式 / Markdown 源码分屏 / 真实预览** 间切换，并原生支持 **PDF 整页内嵌预览（支持全屏、折叠与拖拽伸长）**。

<table>
  <tr>
    <td width="50%">
      <img src="./assets/screenshots/05-editor-block.png" alt="Notion 风格块编辑与 PDF 整页预览" />
      <p align="center"><b>块编辑模式 + PDF 整页内嵌</b> · 边看论文原件边写精读笔记</p>
    </td>
    <td width="50%">
      <img src="./assets/screenshots/06-editor-split.png" alt="Markdown 源码编辑模式" />
      <p align="center"><b>Markdown 源码模式</b> · 完整格式工具栏，大段粘贴与精细排版无压力</p>
    </td>
  </tr>
</table>

### 4. 暗黑沉浸写作 & GitHub Pages 在线沙盒模式

编辑器同样完整支持深色护眼主题、自定义画布宽度与左侧目录/模板管理；部署到 GitHub Pages 后，编辑器会自动激活 **在线体验沙盒模式**，让访客无需克隆仓库也能直接试用你的编辑器。

<img src="./assets/screenshots/07-editor-demo-dark.png" alt="暗黑模式编辑器与在线体验沙盒" width="100%" />

---

## 🏗️ 系统架构与工作流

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
        D1["标准 Markdown 文档与目录"]
        D2["本地 PDF 文献与图片资源"]
        D3["BM25 倒排搜索索引 + 统计面板"]
    end

    subgraph R["📖 阅读与发布端 (index.html)"]
        direction TB
        R1["毫秒级全文检索 · 主题自定义"]
        R2["KaTeX 公式 · Mermaid · PDF 全屏"]
        R3["GitHub Actions 自动部署在线博客"]
    end

    W -- "Ctrl+S 自动保存并重建索引" --> D
    D -- "本地热重载 / Git Push" --> R
```

---

## 📦 下载与快速上手教程

> **环境要求**：仅需系统自带 **Python 3.8+**，**无需安装任何 `pip` 第三方包，无需 Node.js / npm**！

### 方式一：Windows 用户（推荐 · 像普通桌面软件一样使用）

1. **获取稳定版（推荐下载 Release 便携包）**：
   - **直接下载稳定版压缩包（无需 Git）**：前往 [**GitHub Releases**](https://github.com/novasheep/Folio/releases/latest) 下载 `Folio-v*-portable.zip`，解压到任意目录（例如 `D:\Folio`）即可开箱使用（纯净本地版，无任何在线演示附加代码）。
   - **Git 用户克隆**：
     ```bash
     git clone https://github.com/novasheep/Folio.git
     cd Folio
     ```
2. **创建桌面快捷方式（仅首次需要）**：
   进入 `bin/` 目录，双击 **`bin/创建桌面快捷方式.bat`**，桌面上会自动生成一个带专属图标的 **Folio** 快捷方式。
3. **随开随关，优雅常驻**：
   - **启动**：双击桌面 **Folio** 图标（或 `bin/启动 Folio.bat`），后台**无黑框静默启动**并自动打开浏览器，同时在任务栏右下角显示 Folio 托盘图标。
   - **托盘菜单**：左键双击托盘图标直达页面；右键托盘图标可一键跳转首页 / 阅读器 / 编辑器、手动重建搜索索引或彻底退出后台服务。
   - **关闭**：右键任务栏托盘图标选择 **「退出 Folio」**，或直接双击 `bin/关闭 Folio.bat`。

### 方式二：macOS / Linux 用户

```bash
git clone https://github.com/novasheep/Folio.git
cd Folio
chmod +x bin/start.sh bin/stop.sh

./bin/start.sh   # 后台启动本地热重载服务并自动打开浏览器
./bin/stop.sh    # 一键停止后台服务
```

或者直接用 Python 一行启动（自定义端口）：

```bash
python3 scripts/serve_docs.py --port 3888
```

启动后即可在浏览器访问：
- 🏠 引导首页：`http://localhost:3888/home.html`
- 📖 阅读器 / 博客站：`http://localhost:3888/#/`
- ✍️ Notion 风格编辑器：`http://localhost:3888/editor.html`

> 💡 **小贴士**：为保持初始界面清爽，内置的「使用教程」默认处于折叠/隐藏状态。进入阅读器后，点击右上角 **⚙️ 设置图标 → 界面与功能 → 开启「显示使用教程」**，即可随时查阅完整排版示例与 PDF 内嵌演示。

---

## 🚀 通过 GitHub Actions 一键部署个人博客

本项目采用 **三分支隔离架构**（`main` 纯净稳定本地版 / `dev` 日常开发分支 / `demo` 独立在线演示分支），并内置开箱即用的 GitHub Actions 工作流 [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml)！推送至 `demo` 分支时会自动重建 **BM25 搜索索引、统计面板与静态清单**并上线 GitHub Pages，完全不影响本地纯净版。

### 3 步拥有你的免费在线知识库 & 博客：

1. **Fork 本仓库**（点击右上角 `Fork` 到你自己的 GitHub 账号下）。
2. 打开你仓库的 **Settings → Pages → Build and deployment**，将 **Source** 修改为 **`GitHub Actions`**。
3. 推送任意提交（或在 **Actions → Deploy Folio to GitHub Pages** 点击 **`Run workflow`** 手动触发一次）。
4. 等待约 30 秒，即可通过 `https://<你的用户名>.github.io/Folio/` 访问你的专属在线博客与沙盒编辑器！

> 🔒 **隐私保护提示**：对于不想公开的草稿或实验原始日志，在本地编辑器左侧栏点击 **「归档」**，即可将其从公开导航、侧边栏与搜索索引中隐藏；高度机密文件建议加入 `.gitignore` 或使用私有仓库托管。

<details>
<summary><b>🌐 也支持 Vercel / Cloudflare Pages 一键托管（点击展开）</b></summary>

1. 登录 [Vercel](https://vercel.com/) 或 [Cloudflare Pages](https://pages.cloudflare.com/) 并导入你 Fork 的仓库；
2. 配置项如下：
   - **Framework Preset**：`Other`
   - **Build Command**：`python3 scripts/build_index.py`（或留空，直接使用仓库中已生成的索引）
   - **Output Directory**：`docs`
3. 每次 `git push` 后约 10 秒即可全球 CDN 同步上线。

</details>

---

## ⌨️ 快捷键与斜杠命令速查

### 常用快捷键

| 快捷键 | 生效位置 | 功能说明 |
| :--- | :---: | :--- |
| `Ctrl + K` / `/` | 阅读器 | 呼出毫秒级离线 BM25 全文检索弹窗 |
| `Ctrl + S` | 编辑器 | 保存当前文档并自动触发 BM25 索引更新 |
| `Ctrl + Z` / `Ctrl + Y` | 编辑器 | 全操作撤销与重做 |
| `Ctrl + A`（连按两次） | 块编辑器 | 第一次全选当前块文本，第二次选中画布全部区块 |
| `Esc` | 编辑器 / 阅读器 | 退出真实预览模式或关闭当前弹窗 |

### 编辑器 `/` 斜杠命令面板

在块编辑器任意空行输入 `/`（英文斜杠），支持中英文关键字即时筛选：

- **排版结构**：一级/二级/三级标题、待办清单、无序/有序列表、引用块、分割线
- **学术与图表**：KaTeX 数学公式块、Mermaid 流程图/时序图/思维导图、双向文献脚注、交互式表格
- **富媒体与提示**：6 色 GitHub 提示框（`NOTE` / `TIP` / `IMPORTANT` / `WARNING` / `CAUTION`）、上传图片、内嵌本地 PDF 卡片、多语言代码块

### 内置 6 套高频模板（支持自定义编辑与新建）

1. **空白页面** — 纯净自由起草
2. **技术博客 / 长文笔记** — 摘要 + 背景 + 核心原理 + 总结
3. **文献精读 7 段式** — 研究问题、核心方法、创新点、实验、局限性、差异借鉴、下一步
4. **实验记录与消融分析** — 环境配置、量化对比表、误差归因
5. **周度组会汇报** — 本周进展、阻塞问题、下周计划
6. **审稿回复 (Rebuttal)** — Reviewer 逐条回复结构

---

## 📂 目录结构

```text
Folio/
├── .github/
│   ├── workflows/
│   │   ├── deploy-pages.yml     # GitHub Actions 自动构建索引并部署 GitHub Pages
│   │   └── release.yml          # 推送 v* 标签自动打包 portable.zip 并发布 Release
│   ├── ISSUE_TEMPLATE/          # Bug 反馈与功能建议模板
│   └── PULL_REQUEST_TEMPLATE.md # PR 规范模板
├── assets/screenshots/          # README 展示截图
├── bin/                         # 跨平台一键启停脚本
│   ├── 启动 Folio.bat           # Windows 无黑框一键启动（含系统托盘）
│   ├── 关闭 Folio.bat           # Windows 一键停止后台服务与托盘
│   ├── 创建桌面快捷方式.bat      # 一键生成带独立图标的桌面快捷方式
│   └── start.sh / stop.sh       # macOS / Linux 一键启停脚本
├── docs/                        # 全部文档与纯静态站点（GitHub Pages 发布目录）
│   ├── .nojekyll                # 防止 GitHub Pages 忽略下划线开头的目录
│   ├── home.html                # 平台极简引导首页
│   ├── index.html               # 阅读器 / 个人博客主入口
│   ├── editor.html              # Notion 风格三模编辑器（内置在线沙盒模式）
│   ├── README.md                # 阅读器默认首页
│   ├── stats.md                 # 自动生成的知识库统计面板
│   ├── _sidebar.md              # 侧边栏与顶栏导航配置
│   ├── _pdfs/                   # 本地 PDF 文献库（内置示例 sample.pdf）
│   ├── _theme/                  # 主题样式、图标、BM25 索引、模板配置与全离线 vendor 库
│   └── tutorial/                # 内置使用教程与学术排版完全指南
├── scripts/                     # 零依赖 Python 本地服务、BM25 索引构建、托盘与快捷方式脚本
│   ├── serve_docs.py            # 本地热重载与编辑 API 服务
│   ├── build_index.py           # 一体化构建：BM25 索引 + 统计面板 + 静态文件清单
│   ├── tray_app.ps1             # Windows 系统托盘常驻程序
│   └── create-shortcut.ps1      # 桌面快捷方式生成器
├── CONTRIBUTING.md              # 贡献指南与多分支开发规范
├── LICENSE                      # MIT 开源协议
└── README.md                    # 项目总览与使用手册
```

---

## ❓ 常见问题 FAQ

<details>
<summary><b>Q1: 为什么在 GitHub Pages 上打开编辑器时，提示「在线体验模式」？</b></summary>

GitHub Pages 是纯静态托管服务，没有运行本地 Python 写盘后端。因此 Folio 编辑器会自动切换到**在线体验沙盒模式**，将你在网页上做的所有修改保存在浏览器的 `localStorage` 中，方便免安装体验。如果需要将编辑结果直接保存为本地 `.md` 文件并配合 Git 同步，请克隆/下载仓库到本地运行 `bin/启动 Folio.bat` 或 `./bin/start.sh`。

</details>

<details>
<summary><b>Q2: 完全断网（离线环境）下公式、流程图和代码高亮能正常显示吗？</b></summary>

**可以！** Folio 已将 Docsify、KaTeX（含全部字体与 `mhchem` 化学扩展）、Mermaid、Prism 语法高亮和 Marked 全部内置于 `docs/_theme/vendor/` 中，不依赖任何外部 CDN，断网状态下也能 100% 流畅渲染与检索。

</details>

<details>
<summary><b>Q3: Windows 双击启动脚本提示找不到 Python 怎么办？</b></summary>

请前往 [python.org](https://www.python.org/downloads/) 下载安装 Python 3.8 或更高版本，安装时务必勾选底部的 **`Add Python to PATH`**，然后重新双击 `bin/启动 Folio.bat` 即可。

</details>

---

## 🤝 参与贡献与许可协议

欢迎提交 Issue 反馈建议或发起 Pull Request 共同完善 Folio！贡献指南请参阅 [CONTRIBUTING.md](./CONTRIBUTING.md)。

- 如果 **Folio** 对你的笔记整理、技术博客或论文科研有帮助，欢迎点亮右上角的 **⭐ Star** 支持一下！
- 本项目基于 [MIT License](./LICENSE) 开源，你可以自由修改、分发并定制为你的个人知识库、公开博客或实验室科研平台。

<div align="center">
  <br />
  Made with ❤️ by <a href="https://github.com/novasheep">novasheep</a>
</div>
