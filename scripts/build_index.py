#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Folio 一体化构建脚本：
1. 生成高速 BM25 倒排搜索索引 -> docs/_theme/search-index.json
2. 刷新知识库统计面板 -> docs/stats.md
"""

from __future__ import annotations

import json
import re
from collections import defaultdict
from datetime import datetime
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = REPO_ROOT / "docs"
INDEX_OUT = DOCS_DIR / "_theme" / "search-index.json"
MANIFEST_OUT = DOCS_DIR / "_theme" / "files-manifest.json"
STATS_OUT = DOCS_DIR / "stats.md"
DIRS_FILE = DOCS_DIR / "_theme" / "dirs.json"
TEMPLATES_FILE = DOCS_DIR / "_theme" / "templates.json"

SKIP_NAMES = {"_sidebar.md", "_navbar.md", "_coverpage.md"}
DEFAULT_CAT_MAP = {
    "tutorial": "使用教程",
}

CODE_BLOCK_RE = re.compile(r"```[\s\S]*?```", re.M)
INLINE_CODE_RE = re.compile(r"`([^`]+)`")
LINK_RE = re.compile(r"\[([^\]]+)\]\([^)]+\)")
IMG_RE = re.compile(r"!\[[^\]]*\]\([^)]+\)")
HTML_RE = re.compile(r"<[^>]+>")
MD_SYM_RE = re.compile(r"[#>*_~|]+")
WS_RE = re.compile(r"\s+")
EN_TOKEN_RE = re.compile(r"[a-z0-9_-]{2,}")
ZH_RUN_RE = re.compile(r"[\u4e00-\u9fff]+")
CJK_RE = re.compile(r"[\u4e00-\u9fff]")


def load_cat_map() -> dict[str, str]:
    cats = dict(DEFAULT_CAT_MAP)
    if DIRS_FILE.exists():
        try:
            d = json.loads(DIRS_FILE.read_text(encoding="utf-8"))
            if isinstance(d, dict):
                for k, v in d.items():
                    if str(k).strip() and str(v).strip():
                        cats[str(k).strip()] = str(v).strip()
        except Exception:
            pass
    return cats


def clean_md(text: str) -> str:
    text = CODE_BLOCK_RE.sub(" ", text)
    text = IMG_RE.sub(" ", text)
    text = LINK_RE.sub(r"\1", text)
    text = INLINE_CODE_RE.sub(r"\1", text)
    text = HTML_RE.sub(" ", text)
    text = MD_SYM_RE.sub(" ", text)
    return WS_RE.sub(" ", text).strip()


def tokenize(text: str) -> list[str]:
    lower = text.lower()
    tokens: list[str] = EN_TOKEN_RE.findall(lower)
    for run in ZH_RUN_RE.findall(lower):
        if len(run) == 1:
            tokens.append(run)
        else:
            for i in range(len(run) - 1):
                tokens.append(run[i : i + 2])
            for ch in run:
                tokens.append(ch)
    return tokens


def split_sections(md_text: str, page_title: str, rel_url: str, category: str) -> list[dict]:
    sections: list[dict] = []
    cur_h = page_title
    buf: list[str] = []

    def flush():
        body = clean_md("\n".join(buf))
        if not body and cur_h == page_title:
            return
        title = page_title if cur_h == page_title else f"{page_title} · {cur_h}"
        sections.append({"u": rel_url, "t": title, "h": cur_h, "c": category, "b": body[:600]})

    for line in md_text.splitlines():
        m = re.match(r"^(#{1,3})\s+(.+?)\s*$", line)
        if m:
            flush()
            cur_h = clean_md(m.group(2))
            buf = []
        else:
            buf.append(line)
    flush()
    return sections


def load_archive_rules() -> tuple[set[str], set[str]]:
    arch_file = DOCS_DIR / "_theme" / "archive.json"
    if not arch_file.exists():
        return set(), set()
    try:
        d = json.loads(arch_file.read_text(encoding="utf-8"))
        return set(d.get("files") or []), set(d.get("dirs") or [])
    except Exception:
        return set(), set()


def is_archived(rel_posix: str, arch_files: set[str], arch_dirs: set[str]) -> bool:
    if rel_posix in arch_files:
        return True
    if "/" not in rel_posix and "根目录" in arch_dirs:
        return True
    for d in arch_dirs:
        if d and d != "根目录" and (rel_posix == d or rel_posix.startswith(d + "/")):
            return True
    return False


def build_all() -> None:
    cat_map = load_cat_map()
    arch_files, arch_dirs = load_archive_rules()
    md_files = [
        p for p in sorted(DOCS_DIR.rglob("*.md"))
        if p.name not in SKIP_NAMES
        and not p.relative_to(DOCS_DIR).as_posix().startswith("_theme/")
        and not is_archived(p.relative_to(DOCS_DIR).as_posix(), arch_files, arch_dirs)
    ]

    # 1. 更新统计面板
    non_stats = [p for p in md_files if p != STATS_OUT]
    total_words = 0
    sec_stats: dict[str, list[int]] = defaultdict(lambda: [0, 0])
    for p in non_stats:
        txt = p.read_text(encoding="utf-8", errors="ignore")
        w = len(CJK_RE.findall(txt)) + len(re.findall(r"[A-Za-z0-9_]+", txt))
        total_words += w
        rel = p.relative_to(DOCS_DIR)
        sec = rel.parts[0] if len(rel.parts) > 1 else "root"
        sec_stats[sec][0] += 1
        sec_stats[sec][1] += w

    pdf_count = len(list(DOCS_DIR.rglob("*.pdf")))
    tpl_count = 0
    if TEMPLATES_FILE.exists():
        try:
            td = json.loads(TEMPLATES_FILE.read_text(encoding="utf-8"))
            tpl_list = td.get("templates") if isinstance(td, dict) else td
            if isinstance(tpl_list, list):
                tpl_count = len(tpl_list)
        except Exception:
            pass
    dir_count = len([p for p in DOCS_DIR.iterdir() if p.is_dir() and not p.name.startswith(("_", "."))])

    sec_labels = {"root": "首页与指南", **cat_map}
    rows = [f"| {sec_labels.get(k, k)} | {v[0]} | {v[1]:,} |" for k, v in sorted(sec_stats.items())]
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    STATS_OUT.parent.mkdir(parents=True, exist_ok=True)
    STATS_OUT.write_text(
        "\n".join(
            [
                "# 知识库统计面板",
                "",
                f"> 更新时间：`{now_str}`（启动服务、保存文档或运行 `scripts/build_index.py` 时自动刷新）",
                "",
                '<div class="stat-grid">',
                f'  <div class="stat-card"><div class="stat-card-title">公开文档</div><div class="stat-card-value">{len(non_stats)}</div><div class="stat-card-hint">共 {total_words:,} 字</div></div>',
                f'  <div class="stat-card"><div class="stat-card-title">知识板块</div><div class="stat-card-value">{dir_count}</div><div class="stat-card-hint">docs/ 一级目录</div></div>',
                f'  <div class="stat-card"><div class="stat-card-title">PDF 文献</div><div class="stat-card-value">{pdf_count}</div><div class="stat-card-hint">docs/_pdfs/</div></div>',
                f'  <div class="stat-card"><div class="stat-card-title">页面模板</div><div class="stat-card-value">{tpl_count}</div><div class="stat-card-hint">编辑器内置与自定义</div></div>',
                "</div>",
                "",
                "## 各板块文档规模",
                "",
                "| 板块 | 文档数 | 字数 |",
                "| :--- | :---: | :---: |",
                *rows,
                "",
            ]
        ),
        encoding="utf-8",
    )

    # 2. 构建倒排搜索索引（仅索引未归档文档）
    docs: list[dict] = []
    inverted: dict[str, list[list[float]]] = defaultdict(list)
    for md_path in md_files:
        rel = md_path.relative_to(DOCS_DIR)
        rel_url = "/" + rel.as_posix().removesuffix(".md")
        if rel_url == "/README":
            rel_url = "/"
        raw = md_path.read_text(encoding="utf-8", errors="ignore")
        m_h1 = re.search(r"^#\s+(.+?)\s*$", raw, re.M)
        page_title = clean_md(m_h1.group(1)) if m_h1 else md_path.stem
        top_dir = rel.parts[0] if len(rel.parts) > 1 else ""
        category = cat_map.get(top_dir, "平台总览")

        for sec in split_sections(raw, page_title, rel_url, category):
            doc_id = len(docs)
            docs.append({"u": sec["u"], "t": sec["t"], "c": sec["c"], "b": sec["b"]})
            weights: dict[str, float] = defaultdict(float)
            for tok in tokenize(page_title):
                weights[tok] += 5.0
            for tok in tokenize(sec["h"]):
                weights[tok] += 3.0
            for tok in tokenize(sec["b"]):
                weights[tok] += 1.0
            for tok, w in weights.items():
                inverted[tok].append([doc_id, round(min(w, 30.0), 1)])

    payload = {
        "generated_at": now_str,
        "doc_count": len(docs),
        "token_count": len(inverted),
        "docs": docs,
        "inverted": dict(inverted),
    }
    INDEX_OUT.parent.mkdir(parents=True, exist_ok=True)
    INDEX_OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    # 3. 生成静态站点文件清单（供 GitHub Pages / Vercel 在线体验沙盒编辑器使用）
    all_md_files: list[str] = []
    all_titles: dict[str, str] = {}
    for p in sorted(DOCS_DIR.rglob("*.md")):
        rel_posix = p.relative_to(DOCS_DIR).as_posix()
        if rel_posix.startswith("_theme/") or p.name in SKIP_NAMES:
            continue
        all_md_files.append(rel_posix)
        raw_txt = p.read_text(encoding="utf-8", errors="ignore")
        m_h1 = re.search(r"^\s*#\s+(.+?)\s*$", raw_txt, re.M)
        all_titles[rel_posix] = clean_md(m_h1.group(1)) if m_h1 else p.stem
    all_pdfs = [p.relative_to(DOCS_DIR).as_posix() for p in sorted(DOCS_DIR.rglob("*.pdf"))]
    manifest = {
        "generated_at": now_str,
        "files": all_md_files,
        "titles": all_titles,
        "dirs": cat_map,
        "pdfs": all_pdfs,
        "archive": {"files": sorted(arch_files), "dirs": sorted(arch_dirs)},
    }
    MANIFEST_OUT.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[Folio] 已更新统计面板、搜索索引与静态清单 ({len(docs)} 个章节, {len(inverted)} 个倒排词元)")


if __name__ == "__main__":
    build_all()
