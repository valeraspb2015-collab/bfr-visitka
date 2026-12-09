#!/usr/bin/env bash
# Сборка перед запуском: зависимости бэкенда + сборка фронтенда.
set -euo pipefail
cd "$(dirname "$0")"

python -m pip install --quiet --upgrade pip
python -m pip install --quiet -r backend/requirements.txt

cd frontend
npm install --no-audit --no-fund
npm run build
cd ..

echo "Сборка готова: backend + frontend/build"
