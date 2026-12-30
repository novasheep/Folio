#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Folio 本地服务：带自动热重载（Live Reload）与专属编辑器 API（仅用 Python 标准库）。

安全边界：
- 仅监听本地静态预览与写接口，写接口仅允许操作 docs/ 目录内的 .md 文件（防路径穿越）。
- 自动刷新 BM25 倒排搜索索引与知识库统计面板。
"""

from __future__ import annotations

import argparse
import base64
import http.server
import json
import os
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import time
import urllib.parse
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = REPO_ROOT / "docs"
INDEX_SCRIPT = REPO_ROOT / "scripts" / "build_index.py"
ARCHIVE_FILE = DOCS_DIR / "_theme" / "archive.json"
TEMPLATES_FILE = DOCS_DIR / "_theme" / "templates.json"
DIRS_FILE = DOCS_DIR / "_theme" / "dirs.json"
SETTINGS_FILE = DOCS_DIR / "_theme" / "settings.json"
IGNORE_FILES = {"search-index.json", "stats.md", "settings.json"}
ACTIVE_TABS: dict[str, float] = {}
ACTIVE_SSE_TABS: set[str] = set()
EVER_CONNECTED = False
LAST_EMPTY_TS = 0.0
TAB_TTL_SEC = 180.0
DEFAULT_DIR_LABELS = {
    "tutorial": "使用教程",
}


def load_settings_data() -> dict:
    if SETTINGS_FILE.exists():
        try:
            d = json.loads(SETTINGS_FILE.read_text(encoding="utf-8"))
            if isinstance(d, dict):
                return {
                    "reader": d.get("reader") if isinstance(d.get("reader"), dict) else {},
                    "editor": d.get("editor") if isinstance(d.get("editor"), dict) else {},
                }
        except Exception:
            pass
    return {"reader": {}, "editor": {}}


def load_dirs_labels() -> dict:
    labels = dict(DEFAULT_DIR_LABELS)
    if DIRS_FILE.exists():
        try:
            d = json.loads(DIRS_FILE.read_text(encoding="utf-8"))
            if isinstance(d, dict):
                for k, v in d.items():
                    if str(k).strip() and str(v).strip():
                        labels[str(k).strip()] = str(v).strip()
        except Exception:
            pass
    for p in sorted(DOCS_DIR.iterdir()):
        if p.is_dir() and not p.name.startswith(("_", ".")):
            labels.setdefault(p.name, p.name)
    return labels


DEFAULT_TEMPLATES = [
    {
        "id": "blank",
        "name": "空白页面",
        "desc": "仅包含一级标题的纯净空白文档",
        "builtin": True,
        "content": "# {{title}}\n\n",
    },
    {
        "id": "blog",
        "name": "技术博客 / 长文笔记模板",
        "desc": "适合知识沉淀与博客发布，包含摘要、正文结构、总结与参考资料",
        "builtin": True,
        "content": "# {{title}}\n\n> **摘要**：用 2–3 句话概括本文解决的问题、核心观点与适合的读者。\n\n- **标签**：`#笔记` `#博客`\n- **创建日期**：\n\n## 1. 背景与动机\n\n## 2. 核心原理与实践\n\n## 3. 常见坑点与最佳实践\n\n## 4. 总结与延伸阅读\n",
    },
    {
        "id": "paper",
        "name": "文献精读 7 段式模板",
        "desc": "覆盖研究问题、核心方法、创新点、实验、局限性与课题借鉴",
        "builtin": True,
        "content": "# {{title}}\n\n- **作者 / 年份 / 发表**：\n- **原文链接 / PDF**：[sample.pdf](_pdfs/sample.pdf ':ignore')\n\n## 1. 研究问题\n\n## 2. 核心方法\n\n## 3. 核心创新点\n\n## 4. 实验设计与主要结论\n\n## 5. 局限性与失效场景\n\n## 6. 与本课题的差异与借鉴\n\n## 7. 下一步行动\n",
    },
    {
        "id": "exp",
        "name": "实验记录与消融分析模板",
        "desc": "包含实验配置、量化指标对比表、消融分析与误差归因",
        "builtin": True,
        "content": "# {{title}}\n\n## 1. 实验目标与环境配置\n\n- **数据集与版本**：\n- **随机种子 / 硬件**：\n- **对比基线**：Baseline-A / Baseline-B vs Ours\n\n## 2. 量化结果对比\n\n| 方法 | 核心指标 (Acc / F1) | 推理耗时 | 备注 |\n| :--- | :---: | :---: | :--- |\n| Baseline-A | - | - | - |\n| Baseline-B | - | - | - |\n| **Ours** | **-** | **-** | **最优** |\n\n## 3. 消融实验与典型失败案例\n\n## 4. 结论与下一步迭代\n",
    },
    {
        "id": "weekly",
        "name": "周度学习与组会汇报模板",
        "desc": "按文献阅读、实验代码、论文写作、问题阻塞与下周计划结构化记录",
        "builtin": True,
        "content": "# {{title}}\n\n## 本周完成\n\n- [ ] 论文阅读：\n- [ ] 代码与实验：\n- [ ] 笔记与论文撰写：\n\n## 关键发现与思考\n\n## 遇到的阻塞问题\n\n## 下周计划与需导师确认事项\n",
    },
    {
        "id": "rebuttal",
        "name": "审稿意见回复 (Rebuttal) 模板",
        "desc": "逐条拆解审稿人意见、回应策略、修改定位与补实验结果",
        "builtin": True,
        "content": "# {{title}}\n\n## Reviewer #1\n\n> **Comment 1**: 在此粘贴审稿人原话。\n\n**Response**: 感谢审稿人的宝贵建议。我们已补充了以下实验/说明：\n\n- **修改位置**：Section X.Y, Page Z\n- **补充结论**：\n",
    },
]


def load_archive_data() -> dict:
    if ARCHIVE_FILE.exists():
        try:
            d = json.loads(ARCHIVE_FILE.read_text(encoding="utf-8"))
            return {
                "files": list(dict.fromkeys(d.get("files") or [])),
                "dirs": list(dict.fromkeys(d.get("dirs") or [])),
            }
        except Exception:
            pass
    return {"files": [], "dirs": []}


def load_templates_data() -> list:
    if TEMPLATES_FILE.exists():
        try:
            d = json.loads(TEMPLATES_FILE.read_text(encoding="utf-8"))
            if isinstance(d, list) and d:
                return d
            if isinstance(d, dict) and isinstance(d.get("templates"), list) and d["templates"]:
                return d["templates"]
        except Exception:
            pass
    return DEFAULT_TEMPLATES


_last_md_mtime = 0.0
_last_rebuild_ts = 0.0


def safe_doc_path(rel_path: str) -> Path | None:
    clean = rel_path.strip().lstrip("/\\").replace("\\", "/")
    if not clean or ".." in clean.split("/"):
        return None
    if not clean.lower().endswith(".md"):
        return None
    target = (DOCS_DIR / clean).resolve()
    try:
        target.relative_to(DOCS_DIR.resolve())
    except ValueError:
        return None
    return target


def extract_h1_title(p: Path) -> str:
    try:
        with p.open("r", encoding="utf-8", errors="ignore") as f:
            for _ in range(30):
                line = f.readline()
                if not line:
                    break
                m = re.match(r"^\s*#\s+(.+?)\s*$", line)
                if m:
                    return re.sub(r"[`*_~]", "", m.group(1)).strip()
    except OSError:
        pass
    return p.stem


def insert_sidebar_entry(rel_posix: str, title: str) -> None:
    sidebar = DOCS_DIR / "_sidebar.md"
    if not sidebar.exists():
        return
    sb_text = sidebar.read_text(encoding="utf-8")
    if f"({rel_posix})" in sb_text:
        return
    lines = sb_text.splitlines()
    top_dir = rel_posix.split("/")[0] if "/" in rel_posix else ""

    if not top_dir:
        entry = f"- [{title}]({rel_posix})"
        insert_at = 0
        for idx, ln in enumerate(lines):
            if ln.startswith("- **"):
                insert_at = idx
                break
            if ln.startswith("- ["):
                insert_at = idx + 1
        lines.insert(insert_at, entry)
        sidebar.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")
        return

    entry = f"  - [{title}]({rel_posix})"
    marker_re = re.compile(r"^\-\s+\*\*.*[\(（]" + re.escape(top_dir) + r"[\)）]\*\*", re.I)
    group_idx = -1
    cur_group = -1
    for idx, ln in enumerate(lines):
        if ln.startswith("- **"):
            cur_group = idx
            if marker_re.search(ln.strip()):
                group_idx = idx
                break
        elif cur_group != -1 and f"({top_dir}/" in ln:
            group_idx = cur_group
            break

    if group_idx != -1:
        insert_at = group_idx + 1
        while insert_at < len(lines):
            ln = lines[insert_at]
            if ln.startswith("  -") or ln.startswith("\t-"):
                insert_at += 1
            else:
                break
        lines.insert(insert_at, entry)
    else:
        lbl = load_dirs_labels().get(top_dir, top_dir)
        lines.extend(["", f"- **{lbl}**", entry])

    sidebar.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")


def sync_sidebar_link(old_rel: str, new_rel: str | None, new_title: str | None) -> None:
    sidebar = DOCS_DIR / "_sidebar.md"
    if not sidebar.exists():
        return
    sb = sidebar.read_text(encoding="utf-8")
    old_no_ext = re.sub(r"\.md$", "", old_rel, flags=re.I)
    if new_rel is None:
        lines = sb.splitlines()
        out = [
            ln for ln in lines
            if f"({old_rel})" not in ln and f"({old_no_ext})" not in ln and f"(/{old_rel})" not in ln
        ]
        sidebar.write_text("\n".join(out) + "\n", encoding="utf-8")
        return

    pattern = re.compile(
        r"\[([^\]]+)\]\((/?(?:" + re.escape(old_rel) + r"|" + re.escape(old_no_ext) + r"))\)"
    )

    def repl(m: re.Match) -> str:
        t = new_title.strip() if new_title and new_title.strip() else m.group(1)
        return f"[{t}]({new_rel})"

    updated = pattern.sub(repl, sb)
    if updated != sb:
        sidebar.write_text(updated, encoding="utf-8")


def trigger_index_rebuild() -> None:
    global _last_rebuild_ts
    _last_rebuild_ts = time.time()
    try:
        subprocess.Popen(
            [sys.executable, str(INDEX_SCRIPT)],
            cwd=str(REPO_ROOT),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    except Exception:
        pass


def scan_latest_mtime() -> tuple[float, float]:
    latest_any = 0.0
    latest_md = 0.0
    for p in DOCS_DIR.rglob("*"):
        if not p.is_file() or p.name in IGNORE_FILES:
            continue
        try:
            mt = p.stat().st_mtime
        except OSError:
            continue
        if mt > latest_any:
            latest_any = mt
        if p.suffix.lower() == ".md" and mt > latest_md:
            latest_md = mt
    return latest_any, latest_md


class LiveReloadHandler(http.server.SimpleHTTPRequestHandler):
    # 显式锁定静态资源 MIME 类型，彻底避免部分 Windows 电脑注册表把 .svg / .js 误判为 text/plain 导致图标裂图
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".webp": "image/webp",
        ".ico": "image/x-icon",
        ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".md": "text/markdown; charset=utf-8",
        ".woff2": "font/woff2",
        ".pdf": "application/pdf",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DOCS_DIR), **kwargs)

    def log_message(self, format: str, *args) -> None:
        if args and "/__livereload_ts" in str(args[0]):
            return
        super().log_message(format, *args)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        super().end_headers()

    def _send_json(self, data: dict, status: int = 200) -> None:
        payload = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        global _last_md_mtime
        parsed = urllib.parse.urlparse(self.path)

        if parsed.path == "/__livereload_ts":
            latest_any, latest_md = scan_latest_mtime()
            now = time.time()
            if _last_md_mtime > 0 and latest_md > _last_md_mtime and (now - _last_rebuild_ts) > 2.0:
                trigger_index_rebuild()
            _last_md_mtime = latest_md
            self._send_json({"ts": latest_any})
            return

        if parsed.path == "/__api/files":
            md_files = []
            titles = {}
            for p in sorted(DOCS_DIR.rglob("*.md")):
                rel = p.relative_to(DOCS_DIR).as_posix()
                if rel.startswith("_theme/"):
                    continue
                md_files.append(rel)
                titles[rel] = extract_h1_title(p)
            pdfs = [p.relative_to(DOCS_DIR).as_posix() for p in sorted(DOCS_DIR.rglob("*.pdf"))]
            self._send_json({"files": md_files, "titles": titles, "dirs": load_dirs_labels(), "pdfs": pdfs, "archive": load_archive_data()})
            return

        if parsed.path == "/__api/archive":
            self._send_json(load_archive_data())
            return

        if parsed.path == "/__api/templates":
            self._send_json({"templates": load_templates_data()})
            return

        if parsed.path == "/__api/settings":
            self._send_json(load_settings_data())
            return

        if parsed.path == "/__api/session":
            global EVER_CONNECTED, LAST_EMPTY_TS
            qs = urllib.parse.parse_qs(parsed.query)
            tid = (qs.get("tabId") or [""])[0].strip() or f"sse_{time.time_ns()}"
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Connection", "keep-alive")
            self.end_headers()
            EVER_CONNECTED = True
            ACTIVE_SSE_TABS.add(tid)
            ACTIVE_TABS[tid] = time.time()
            LAST_EMPTY_TS = 0.0
            try:
                self.wfile.write(b": connected\n\n")
                self.wfile.flush()
                while tid in ACTIVE_SSE_TABS:
                    time.sleep(5)
                    if tid not in ACTIVE_SSE_TABS:
                        break
                    self.wfile.write(b": ping\n\n")
                    self.wfile.flush()
                    ACTIVE_TABS[tid] = time.time()
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
                pass
            finally:
                ACTIVE_SSE_TABS.discard(tid)
                ACTIVE_TABS.pop(tid, None)
                if EVER_CONNECTED and not (ACTIVE_TABS or ACTIVE_SSE_TABS):
                    LAST_EMPTY_TS = time.time()
            return

        if parsed.path == "/__api/client_status":
            now = time.time()
            stale = [tid for tid, ts in list(ACTIVE_TABS.items()) if (tid not in ACTIVE_SSE_TABS) and (now - ts > TAB_TTL_SEC)]
            for tid in stale:
                ACTIVE_TABS.pop(tid, None)
            live_tabs = set(ACTIVE_TABS.keys()) | ACTIVE_SSE_TABS
            if EVER_CONNECTED and not live_tabs and LAST_EMPTY_TS == 0.0:
                LAST_EMPTY_TS = now
            idle_sec = (now - LAST_EMPTY_TS) if (EVER_CONNECTED and not live_tabs and LAST_EMPTY_TS > 0.0) else 0.0
            self._send_json({
                "everConnected": EVER_CONNECTED,
                "activeTabs": len(live_tabs),
                "idleSeconds": round(idle_sec, 2),
            })
            return

        if parsed.path == "/__api/file":
            qs = urllib.parse.parse_qs(parsed.query)
            rel = (qs.get("path") or [""])[0]
            target = safe_doc_path(rel)
            if not target or not target.exists():
                self._send_json({"error": "文件不存在或路径无效"}, status=404)
                return
            content = target.read_text(encoding="utf-8", errors="ignore")
            self._send_json({"path": target.relative_to(DOCS_DIR).as_posix(), "content": content})
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path not in {
            "/__api/file", "/__api/new", "/__api/newdir", "/__api/renamedir", "/__api/deletedir",
            "/__api/upload", "/__api/archive", "/__api/templates", "/__api/settings", "/__api/heartbeat", "/__api/reveal", "/__api/export_pdf", "/__api/rename", "/__api/delete"
        }:
            self._send_json({"error": "Not Found"}, status=404)
            return

        length = int(self.headers.get("Content-Length") or "0")
        raw = self.rfile.read(min(length, 30 * 1024 * 1024))
        try:
            body = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json({"error": "JSON 解析失败"}, status=400)
            return

        if parsed.path == "/__api/archive":
            data = {
                "files": sorted(set(str(x).strip().lstrip("/") for x in (body.get("files") or []) if str(x).strip())),
                "dirs": sorted(set(str(x).strip().strip("/") for x in (body.get("dirs") or []) if str(x).strip())),
            }
            ARCHIVE_FILE.parent.mkdir(parents=True, exist_ok=True)
            ARCHIVE_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            trigger_index_rebuild()
            self._send_json({"ok": True, "archive": data})
            return

        if parsed.path == "/__api/templates":
            tpls = body.get("templates")
            if not isinstance(tpls, list):
                self._send_json({"error": "模板数据格式无效"}, status=400)
                return
            TEMPLATES_FILE.parent.mkdir(parents=True, exist_ok=True)
            TEMPLATES_FILE.write_text(json.dumps({"templates": tpls}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            self._send_json({"ok": True})
            return

        if parsed.path == "/__api/reveal":
            rel = str(body.get("path") or "").strip().lstrip("/")
            target = (DOCS_DIR / rel).resolve() if rel else DOCS_DIR.resolve()
            try:
                target.relative_to(DOCS_DIR.resolve())
            except ValueError:
                self._send_json({"error": "非法路径"}, status=400)
                return
            if not target.exists():
                self._send_json({"error": "文件或目录不存在"}, status=404)
                return
            try:
                if sys.platform == "win32":
                    if target.is_file():
                        subprocess.Popen(["explorer.exe", "/select,", str(target)])
                    else:
                        subprocess.Popen(["explorer.exe", str(target)])
                elif sys.platform == "darwin":
                    subprocess.Popen(["open", "-R", str(target)] if target.is_file() else ["open", str(target)])
                else:
                    subprocess.Popen(["xdg-open", str(target.parent if target.is_file() else target)])
                self._send_json({"ok": True})
            except Exception as exc:
                self._send_json({"error": f"打开文件夹失败: {exc}"}, status=500)
            return

        if parsed.path == "/__api/export_pdf":
            rel = str(body.get("path") or "").strip().lstrip("/")
            target = safe_doc_path(rel)
            if not target or not target.exists():
                self._send_json({"error": "文档不存在或路径无效"}, status=404)
                return

            browser = None
            candidates = []
            if sys.platform == "win32":
                pf86 = os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")
                pf64 = os.environ.get("ProgramFiles", r"C:\Program Files")
                lad = os.environ.get("LOCALAPPDATA", "")
                candidates = [
                    os.path.join(pf86, "Microsoft", "Edge", "Application", "msedge.exe"),
                    os.path.join(pf64, "Microsoft", "Edge", "Application", "msedge.exe"),
                    os.path.join(lad, "Microsoft", "Edge", "Application", "msedge.exe"),
                    os.path.join(pf64, "Google", "Chrome", "Application", "chrome.exe"),
                    os.path.join(pf86, "Google", "Chrome", "Application", "chrome.exe"),
                    os.path.join(lad, "Google", "Chrome", "Application", "chrome.exe"),
                ]
            elif sys.platform == "darwin":
                candidates = [
                    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
                    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                ]
            for c in candidates:
                if c and os.path.isfile(c):
                    browser = c
                    break
            if not browser:
                for cmd in ("msedge", "microsoft-edge", "google-chrome", "chromium", "chromium-browser"):
                    found = shutil.which(cmd)
                    if found:
                        browser = found
                        break
            if not browser:
                self._send_json({"error": "未找到 Edge 或 Chrome 浏览器，无法后台生成 PDF"}, status=500)
                return

            doc_title = target.stem
            try:
                for ln in target.read_text(encoding="utf-8", errors="ignore").splitlines()[:40]:
                    m_h1 = re.match(r"^\s*#\s+(.+?)\s*$", ln)
                    if m_h1:
                        clean = re.sub(r"[*_`~]|\[([^\]]+)\]\([^)]+\)", lambda mm: mm.group(1) or "", m_h1.group(1))
                        clean = re.sub(r'[\\/:*?"<>|]+', "_", clean).strip(" .")
                        if clean:
                            doc_title = clean[:80]
                        break
            except Exception:
                pass

            route = rel[:-3] if rel.lower().endswith(".md") else rel
            if route == "README":
                route = ""
            encoded_route = urllib.parse.quote(route, safe="/")
            port = self.server.server_address[1]
            url = f"http://127.0.0.1:{port}/index.html?export=pdf#/{encoded_route}"

            tmp_dir = tempfile.mkdtemp(prefix="doc_pdf_")
            out_pdf = Path(tmp_dir) / "output.pdf"
            prof_dir = Path(tmp_dir) / "profile"
            try:
                cmd = [
                    browser,
                    "--headless=new",
                    "--disable-gpu",
                    "--no-first-run",
                    "--no-default-browser-check",
                    "--disable-extensions",
                    "--no-pdf-header-footer",
                    "--virtual-time-budget=8000",
                    f"--user-data-dir={prof_dir}",
                    f"--print-to-pdf={out_pdf}",
                    url,
                ]
                kwargs = {"stdout": subprocess.DEVNULL, "stderr": subprocess.PIPE, "timeout": 35}
                if sys.platform == "win32":
                    kwargs["creationflags"] = getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000)
                subprocess.run(cmd, **kwargs)
                if not out_pdf.exists() or out_pdf.stat().st_size < 500:
                    self._send_json({"error": "PDF 生成失败，请稍后重试"}, status=500)
                    return
                pdf_bytes = out_pdf.read_bytes()
            except subprocess.TimeoutExpired:
                self._send_json({"error": "PDF 生成超时"}, status=504)
                return
            except Exception as exc:
                self._send_json({"error": f"PDF 生成异常: {exc}"}, status=500)
                return
            finally:
                shutil.rmtree(tmp_dir, ignore_errors=True)

            fname_enc = urllib.parse.quote(f"{doc_title}.pdf")
            self.send_response(200)
            self.send_header("Content-Type", "application/pdf")
            self.send_header("Content-Length", str(len(pdf_bytes)))
            self.send_header("Content-Disposition", f'attachment; filename="document.pdf"; filename*=UTF-8\'\'{fname_enc}')
            self.send_header("X-PDF-Filename", fname_enc)
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(pdf_bytes)
            return

        if parsed.path == "/__api/heartbeat":
            global EVER_CONNECTED, LAST_EMPTY_TS
            tid = str(body.get("tabId") or "").strip()
            act = str(body.get("action") or "ping").strip()
            now = time.time()
            if tid:
                if act == "bye":
                    ACTIVE_SSE_TABS.discard(tid)
                    ACTIVE_TABS.pop(tid, None)
                    if EVER_CONNECTED and not (ACTIVE_TABS or ACTIVE_SSE_TABS):
                        LAST_EMPTY_TS = now
                else:
                    EVER_CONNECTED = True
                    ACTIVE_TABS[tid] = now
                    LAST_EMPTY_TS = 0.0
            self._send_json({"ok": True, "activeTabs": len(set(ACTIVE_TABS.keys()) | ACTIVE_SSE_TABS)})
            return

        if parsed.path == "/__api/settings":
            scope = str(body.get("scope") or "").strip()
            data = body.get("data")
            if scope not in {"reader", "editor"} or not isinstance(data, dict):
                self._send_json({"error": "设置数据格式无效"}, status=400)
                return
            cur = load_settings_data()
            cur[scope] = data
            SETTINGS_FILE.parent.mkdir(parents=True, exist_ok=True)
            SETTINGS_FILE.write_text(json.dumps(cur, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            self._send_json({"ok": True, "settings": cur})
            return

        if parsed.path == "/__api/rename":
            old_rel = str(body.get("oldPath") or "").strip()
            new_name = str(body.get("newFilename") or "").strip()
            new_title = str(body.get("newTitle") or "").strip()
            old_target = safe_doc_path(old_rel)
            if not old_target or not old_target.exists():
                self._send_json({"error": "原文档不存在"}, status=404)
                return
            if not new_name:
                new_name = old_target.name
            if not new_name.lower().endswith(".md"):
                new_name += ".md"
            if "/" in new_name or "\\" in new_name or ".." in new_name:
                self._send_json({"error": "文件名不能包含路径分隔符"}, status=400)
                return
            new_target = (old_target.parent / new_name).resolve()
            try:
                new_target.relative_to(DOCS_DIR.resolve())
            except ValueError:
                self._send_json({"error": "目标路径无效"}, status=400)
                return
            if new_target != old_target and new_target.exists():
                self._send_json({"error": "同名文件已存在，请换一个文件名"}, status=409)
                return

            content = old_target.read_text(encoding="utf-8", errors="ignore")
            if new_title:
                if re.search(r"^\s*#\s+.+$", content, re.M):
                    content = re.sub(r"^\s*#\s+.+$", "# " + new_title, content, count=1, flags=re.M)
                else:
                    content = f"# {new_title}\n\n" + content
                old_target.write_text(content, encoding="utf-8")

            if new_target != old_target:
                old_target.rename(new_target)

            old_posix = old_target.relative_to(DOCS_DIR).as_posix()
            new_posix = new_target.relative_to(DOCS_DIR).as_posix()
            sync_sidebar_link(old_posix, new_posix, new_title or extract_h1_title(new_target))

            arch = load_archive_data()
            if old_posix in arch["files"]:
                arch["files"] = [new_posix if x == old_posix else x for x in arch["files"]]
                ARCHIVE_FILE.parent.mkdir(parents=True, exist_ok=True)
                ARCHIVE_FILE.write_text(json.dumps(arch, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

            trigger_index_rebuild()
            self._send_json({"ok": True, "path": new_posix, "title": new_title or extract_h1_title(new_target)})
            return

        if parsed.path == "/__api/delete":
            rel_del = str(body.get("path") or "").strip()
            target_del = safe_doc_path(rel_del)
            if not target_del or not target_del.exists():
                self._send_json({"error": "文档不存在"}, status=404)
                return
            del_posix = target_del.relative_to(DOCS_DIR).as_posix()
            if del_posix in {"README.md", "_sidebar.md"}:
                self._send_json({"error": "核心系统文档不允许删除"}, status=400)
                return
            target_del.unlink()
            sync_sidebar_link(del_posix, None, None)
            arch = load_archive_data()
            if del_posix in arch["files"]:
                arch["files"] = [x for x in arch["files"] if x != del_posix]
                ARCHIVE_FILE.parent.mkdir(parents=True, exist_ok=True)
                ARCHIVE_FILE.write_text(json.dumps(arch, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            trigger_index_rebuild()
            self._send_json({"ok": True})
            return

        if parsed.path == "/__api/newdir":
            dir_name = str(body.get("dirName") or "").strip().strip("/\\")
            label = str(body.get("label") or dir_name).strip()
            if not dir_name or not re.match(r"^[a-zA-Z0-9\u4e00-\u9fff_-]+$", dir_name) or dir_name.startswith(("_", ".")):
                self._send_json({"error": "文件夹名仅支持字母、数字、中文、下划线与短横线"}, status=400)
                return
            dest_dir = (DOCS_DIR / dir_name).resolve()
            try:
                dest_dir.relative_to(DOCS_DIR.resolve())
            except ValueError:
                self._send_json({"error": "目录路径无效"}, status=400)
                return
            if dest_dir.exists():
                self._send_json({"error": "同名目录已存在"}, status=409)
                return
            dest_dir.mkdir(parents=True, exist_ok=True)
            readme = dest_dir / "README.md"
            readme.write_text(f"# {label}\n\n在此整理与沉淀「{label}」相关文档。\n", encoding="utf-8")

            labels = load_dirs_labels()
            labels[dir_name] = label
            DIRS_FILE.parent.mkdir(parents=True, exist_ok=True)
            DIRS_FILE.write_text(json.dumps(labels, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

            sidebar = DOCS_DIR / "_sidebar.md"
            rel_readme = f"{dir_name}/README.md"
            if sidebar.exists():
                sb_text = sidebar.read_text(encoding="utf-8").rstrip()
                if f"({rel_readme})" not in sb_text:
                    sidebar.write_text(sb_text + f"\n\n- **{label}**\n  - [{label}总览]({rel_readme})\n", encoding="utf-8")

            trigger_index_rebuild()
            self._send_json({"ok": True, "dir": dir_name, "label": label, "readme": rel_readme})
            return

        if parsed.path == "/__api/renamedir":
            old_dir = str(body.get("oldDir") or "").strip().strip("/\\")
            new_dir = str(body.get("newDir") or old_dir).strip().strip("/\\")
            new_label = str(body.get("newLabel") or "").strip()
            if not old_dir:
                self._send_json({"error": "原目录名不能为空"}, status=400)
                return

            labels = load_dirs_labels()
            old_label = labels.get(old_dir, old_dir)

            # 根目录仅支持修改显示名称
            if old_dir == "根目录":
                if not new_label:
                    self._send_json({"error": "显示名称不能为空"}, status=400)
                    return
                labels["根目录"] = new_label
                DIRS_FILE.parent.mkdir(parents=True, exist_ok=True)
                DIRS_FILE.write_text(json.dumps(labels, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                self._send_json({"ok": True, "oldDir": "根目录", "newDir": "根目录", "label": new_label})
                return

            if "/" in old_dir or "\\" in old_dir or ".." in old_dir or old_dir.startswith(("_", ".")):
                self._send_json({"error": "原目录不允许重命名"}, status=400)
                return
            if not new_dir or not re.match(r"^[a-zA-Z0-9\u4e00-\u9fff_-]+$", new_dir) or new_dir.startswith(("_", ".")) or new_dir == "根目录":
                self._send_json({"error": "路径名称仅支持字母、数字、中文、下划线与短横线"}, status=400)
                return
            if not new_label:
                new_label = new_dir

            src_dir = (DOCS_DIR / old_dir).resolve()
            dst_dir = (DOCS_DIR / new_dir).resolve()
            try:
                src_dir.relative_to(DOCS_DIR.resolve())
                dst_dir.relative_to(DOCS_DIR.resolve())
            except ValueError:
                self._send_json({"error": "目录路径无效"}, status=400)
                return
            if not src_dir.exists() or not src_dir.is_dir():
                self._send_json({"error": "原目录不存在"}, status=404)
                return
            if dst_dir != src_dir and dst_dir.exists():
                self._send_json({"error": "目标路径名称已存在，请换一个名称"}, status=409)
                return

            if dst_dir != src_dir:
                src_dir.rename(dst_dir)

            # 更新 dirs.json
            if old_dir in labels and old_dir != new_dir:
                del labels[old_dir]
            labels[new_dir] = new_label
            DIRS_FILE.parent.mkdir(parents=True, exist_ok=True)
            DIRS_FILE.write_text(json.dumps(labels, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

            # 更新 archive.json
            arch = load_archive_data()
            if old_dir != new_dir:
                arch["dirs"] = [new_dir if x == old_dir else x for x in arch["dirs"]]
                arch["files"] = [
                    (new_dir + x[len(old_dir):]) if x.startswith(old_dir + "/") else x
                    for x in arch["files"]
                ]
                ARCHIVE_FILE.parent.mkdir(parents=True, exist_ok=True)
                ARCHIVE_FILE.write_text(json.dumps(arch, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

            # 同步更新 docs/_sidebar.md（路径前缀 + 分组中文名）
            sidebar = DOCS_DIR / "_sidebar.md"
            if sidebar.exists():
                sb_lines = sidebar.read_text(encoding="utf-8").splitlines()
                new_lines = []
                cur_grp_idx = -1
                grp_matched = set()
                for idx, ln in enumerate(sb_lines):
                    if ln.startswith("- **"):
                        cur_grp_idx = idx
                    elif cur_grp_idx != -1 and (f"({old_dir}/" in ln or f"(/{old_dir}/" in ln):
                        grp_matched.add(cur_grp_idx)
                    if old_dir != new_dir:
                        ln = ln.replace(f"({old_dir}/", f"({new_dir}/").replace(f"(/{old_dir}/", f"(/{new_dir}/")
                    new_lines.append(ln)
                for g_idx in grp_matched:
                    new_lines[g_idx] = f"- **{new_label}**"
                if not grp_matched and old_label != new_label:
                    for idx, ln in enumerate(new_lines):
                        if ln.strip() == f"- **{old_label}**":
                            new_lines[idx] = f"- **{new_label}**"
                sidebar.write_text("\n".join(new_lines).rstrip() + "\n", encoding="utf-8")

            trigger_index_rebuild()
            self._send_json({"ok": True, "oldDir": old_dir, "newDir": new_dir, "label": new_label})
            return

        if parsed.path == "/__api/deletedir":
            dir_name = str(body.get("dirName") or "").strip().strip("/\\")
            if not dir_name or "/" in dir_name or "\\" in dir_name or ".." in dir_name or dir_name in {"根目录", "_theme", "_uploads"} or dir_name.startswith(("_", ".")):
                self._send_json({"error": "该目录不允许删除"}, status=400)
                return
            dest_dir = (DOCS_DIR / dir_name).resolve()
            try:
                dest_dir.relative_to(DOCS_DIR.resolve())
            except ValueError:
                self._send_json({"error": "目录路径无效"}, status=400)
                return
            if not dest_dir.exists() or not dest_dir.is_dir():
                self._send_json({"error": "目录不存在"}, status=404)
                return

            shutil.rmtree(dest_dir)

            if DIRS_FILE.exists():
                try:
                    dmap = json.loads(DIRS_FILE.read_text(encoding="utf-8"))
                    if isinstance(dmap, dict) and dir_name in dmap:
                        del dmap[dir_name]
                        DIRS_FILE.write_text(json.dumps(dmap, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                except Exception:
                    pass

            arch = load_archive_data()
            arch["dirs"] = [x for x in arch["dirs"] if x != dir_name]
            arch["files"] = [x for x in arch["files"] if not x.startswith(dir_name + "/")]
            ARCHIVE_FILE.parent.mkdir(parents=True, exist_ok=True)
            ARCHIVE_FILE.write_text(json.dumps(arch, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

            sidebar = DOCS_DIR / "_sidebar.md"
            if sidebar.exists():
                sb_lines = sidebar.read_text(encoding="utf-8").splitlines()
                kept = [ln for ln in sb_lines if f"({dir_name}/" not in ln and f"(/{dir_name}/" not in ln]
                cleaned_lines = []
                i = 0
                while i < len(kept):
                    ln = kept[i]
                    if ln.startswith("- **"):
                        has_child = (i + 1 < len(kept)) and (kept[i + 1].startswith("  -") or kept[i + 1].startswith("\t-"))
                        if not has_child:
                            i += 1
                            continue
                    cleaned_lines.append(ln)
                    i += 1
                sb_out = re.sub(r"\n{3,}", "\n\n", "\n".join(cleaned_lines)).strip() + "\n"
                sidebar.write_text(sb_out, encoding="utf-8")

            trigger_index_rebuild()
            self._send_json({"ok": True})
            return

        if parsed.path == "/__api/upload":
            filename = str(body.get("filename") or "file").strip()
            safe_name = re.sub(r"[^a-zA-Z0-9\u4e00-\u9fff._-]", "_", Path(filename).name)
            b64 = str(body.get("data") or "")
            if "," in b64:
                b64 = b64.split(",", 1)[1]
            try:
                blob = base64.b64decode(b64)
            except Exception:
                self._send_json({"error": "文件解码失败"}, status=400)
                return
            ext = Path(safe_name).suffix.lower()
            if ext == ".pdf":
                dest_dir = DOCS_DIR / "_pdfs"
            else:
                dest_dir = DOCS_DIR / "_uploads"
            dest_dir.mkdir(parents=True, exist_ok=True)
            dest = dest_dir / safe_name
            if dest.exists():
                dest = dest_dir / f"{dest.stem}_{int(time.time())}{ext}"
            dest.write_bytes(blob)
            rel_posix = dest.relative_to(DOCS_DIR).as_posix()
            self._send_json({"ok": True, "path": rel_posix, "name": dest.name})
            return

        rel = str(body.get("path") or "")
        target = safe_doc_path(rel)
        if not target:
            self._send_json({"error": "仅允许操作 docs/ 目录下的 .md 文件"}, status=400)
            return

        if parsed.path == "/__api/new" and target.exists():
            self._send_json({"error": "目标文件已存在"}, status=409)
            return

        content = str(body.get("content") or "")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")

        if parsed.path == "/__api/new" and body.get("addToSidebar"):
            title = str(body.get("title") or target.stem).strip()
            insert_sidebar_entry(target.relative_to(DOCS_DIR).as_posix(), title)

        trigger_index_rebuild()
        self._send_json({"ok": True, "path": target.relative_to(DOCS_DIR).as_posix()})


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=3888)
    args = parser.parse_args()

    global _last_md_mtime
    _, _last_md_mtime = scan_latest_mtime()

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("", args.port), LiveReloadHandler) as httpd:
        httpd.daemon_threads = True
        httpd.serve_forever()


if __name__ == "__main__":
    main()
