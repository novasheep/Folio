#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PID_FILE="$REPO_ROOT/.preview.pid"
PORT="${1:-3888}"
URL="http://localhost:${PORT}/home.html"

python3 "$REPO_ROOT/scripts/build_index.py"

if [[ -f "$PID_FILE" ]] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
  echo "[Folio] 服务已在运行 (PID=$(cat "$PID_FILE")) -> $URL"
else
  nohup python3 "$REPO_ROOT/scripts/serve_docs.py" --port "$PORT" >/dev/null 2>&1 &
  echo $! > "$PID_FILE"
  sleep 0.6
  echo "[Folio] 本地工作台已启动 (PID=$(cat "$PID_FILE")) -> $URL"
fi

if command -v open >/dev/null 2>&1; then
  open "$URL"
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL" >/dev/null 2>&1 &
fi
