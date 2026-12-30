# Contributing to Folio

感谢你关注并愿意参与 **Folio** 的共建！无论是修复一个小 Bug、优化排版样式、新增科研/笔记模板，还是完善文档教程，都非常欢迎。

## 开发原则

Folio 坚持以下核心设计理念，请在提交改动前尽量保持一致：

1. **零第三方依赖（Zero Dependencies）**：后端仅使用 Python 3.8+ 标准库，前端所有渲染库（Docsify、KaTeX、Mermaid、Prism、Marked）均本地离线内置于 `docs/_theme/vendor/`。
2. **纯 Markdown 明文优先（Local-First）**：所有用户文档均以标准 Markdown 存储在 `docs/` 目录下，不绑定专有数据库格式。
3. **静态部署友好**：`docs/` 必须能直接作为纯静态站点在 GitHub Pages / Vercel / Cloudflare Pages 运行，包括编辑器的在线体验沙盒模式。

## 本地运行与调试

```bash
git clone https://github.com/novasheep/Folio.git
cd Folio
python scripts/serve_docs.py --port 3888
```

修改文档或索引逻辑后，可运行以下命令重建 BM25 搜索索引、统计面板与静态清单：

```bash
python scripts/build_index.py
```

## 多分支开发规范

本仓库采用清晰的三分支隔离模型，确保**本地纯净版**与**在线演示站**互不干扰：

- **`main`**：稳定发布分支（纯净本地版），不含任何在线演示专用代码；发布新版本时在 `main` 上打 `vX.Y.Z` 标签自动打包便携版 Release 供用户下载。
- **`dev`**：日常开发与集成分支，新功能与修复优先合并到 `dev` 验证无误后再合入 `main`。
- **`demo`**：在线演示专用分支，专供 GitHub Pages 部署（包含演示站跳转与在线沙盒编辑器），与本地核心代码完全隔离。
- **`feat/*` / `fix/*` / `docs/*`**：从 `dev` 切出的短期特性/修复分支，PR 合并后删除。

## 提交 Pull Request

1. Fork 本仓库并基于 `dev` 分支创建特性分支：`git checkout -b feat/your-feature origin/dev`
2. 保持提交记录清晰简洁（推荐使用 Conventional Commits，如 `feat: ...`、`fix: ...`、`docs: ...`）
3. 推送分支并向 `dev` 发起 Pull Request，附上改动说明及界面截图（如涉及 UI 变更）
