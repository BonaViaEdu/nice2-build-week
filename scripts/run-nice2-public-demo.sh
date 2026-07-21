#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${NICE2_DEMO_PORT:-5190}"

unset OPENAI_API_KEY NICE2_MODEL_API_KEY NICE2_MODEL_BASE_URL NICE2_MODEL_NAME
export NICE2_DEMO_MODE=1
export VITE_NICE2_OPERATOR=1
export VITE_NICE2_DEMO_MODE=1

cd "$ROOT/apps/web"
exec npm run dev -- --host 127.0.0.1 --port "$PORT"
