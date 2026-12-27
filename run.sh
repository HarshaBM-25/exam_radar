#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ ! -f frontend/out/index.html ]; then
  (cd frontend && npm ci && npm run build)
fi
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements.txt
exec .venv/bin/python -m uvicorn --app-dir backend server:app --host 127.0.0.1 --port 8000
