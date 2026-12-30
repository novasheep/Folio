# 发布为个人博客与静态知识库

Folio 的阅读端（`docs/` 目录）天生是一个**纯静态前端站点**，不依赖任何后端数据库。这意味着你在本地写完笔记、做好归档筛选后，可以**零成本一键发布**为公开的个人技术博客或实验室共享知识库。

---

## 1. 发布前准备：归档私有草稿

如果你有些笔记（如未发表论文草稿、个人周报、实验原始日志）只想留在本地编辑、不想在公开博客中显示：

1. 在专属编辑器左侧栏，将对应文档或整个目录点击 **「归档」**；
2. 归档配置会自动写入 `docs/_theme/archive.json`，同时自动从 `docs/_theme/search-index.json` 搜索索引中剔除；
3. 公开站点的顶部导航栏、侧边栏与搜索结果都会自动隐藏已归档内容，只展示你想公开的博客与知识文档。

> [!IMPORTANT]
> 归档功能隐藏的是前端展示与搜索索引，源文件仍存在于 Git 仓库的 `docs/` 中。如果包含**高度机密的未发表数据或隐私文件**，建议不要提交到公开仓库，而是将其路径加入 `.gitignore` 或使用私有仓库托管。

---

## 2. 方案一：GitHub Pages + GitHub Actions（最推荐，完全免费）

仓库已内置开箱即用的自动化部署工作流 `.github/workflows/deploy-pages.yml`，每次推送都会自动重建 BM25 搜索索引、统计面板与静态清单，并上线阅读器与在线沙盒编辑器：

1. 将你的 Folio 仓库推送到 GitHub（或直接 Fork 仓库）；
2. 打开仓库的 **Settings → Pages**；
3. 在 **Build and deployment → Source** 选择 **`GitHub Actions`**；
4. 推送任意提交（或在 **Actions → Deploy Folio to GitHub Pages** 点击 **`Run workflow`**）；
5. 等待约 30 秒，即可通过 `https://<你的用户名>.github.io/<仓库名>/` 访问你的在线博客、知识库与沙盒编辑器！

> [!TIP]
> 仓库已内置 `docs/.nojekyll` 文件，确保 GitHub Pages 不会误过滤下划线开头的 `_theme/` 和 `_sidebar.md` 目录。

---

## 3. 方案二：Vercel / Cloudflare Pages（国内访问更快）

如果你希望绑定自定义域名并获得全球 CDN 加速：

1. 登录 [Vercel](https://vercel.com/) 或 [Cloudflare Pages](https://pages.cloudflare.com/) 并关联你的 Git 仓库；
2. 构建配置非常简洁：
   - **Framework Preset**：`Other`（无框架）
   - **Build Command**：留空（无需构建命令，静态文件已就绪）
   - **Output Directory**：`docs`
3. 每次你在本地写完文章并 `git push`，云端会在 10 秒内自动同步更新！

---

## 4. 日常写作与发布工作流建议

```mermaid
flowchart LR
    A[桌面双击启动 Folio] --> B[在编辑器中写作/整理笔记]
    B --> C[Ctrl+S 自动保存并重建搜索索引]
    C --> D[在阅读站预览排版与公式]
    D --> E[git commit & push]
    E --> F[在线博客自动同步上线]
```

只需一条简单的日常节奏：**本地沉浸写作 → 归档过滤隐私 → Git 推送发布**，一份数据同时服务于你的「本地个人知识库」与「在线个人博客」。
