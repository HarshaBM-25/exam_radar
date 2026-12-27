#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ ! -f out/index.html ]; then
  npm ci
  npm run build
fi
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
exec .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8000
