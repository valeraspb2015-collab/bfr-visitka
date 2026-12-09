#!/usr/bin/env bash
# Запуск: один процесс отдаёт и API, и готовый фронтенд.
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f frontend/build/index.html ]; then
  bash build.sh
fi

cd backend
exec python -m uvicorn server:app --host 0.0.0.0 --port "${PORT:-8000}"
