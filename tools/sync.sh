#!/usr/bin/env bash
# 更新 grand-landmark 的版本號（version.js）、快取參數（?v=...）與內嵌更新提示。
# 用法：NOTE="這次更新了什麼" bash tools/sync.sh [版本號]
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
exec node "$DIR/bump_version.js" "${1:-}" "${NOTE:-}"
