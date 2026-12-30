#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PID_FILE="$REPO_ROOT/.preview.pid"

if [[ -f "$PID_FILE" ]]; then
  PID="$(cat "$PID_FILE")"
  if kill -0 "$PID" 2>/dev/null; then
    kill "$PID" 2>/dev/null || true
    echo "[Folio] 已停止本地服务 (PID=$PID)"
  fi
  rm -f "$PID_FILE"
else
  echo "[Folio] 当前没有正在运行的服务。"
fi
