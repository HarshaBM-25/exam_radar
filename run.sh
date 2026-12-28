#!/bin/sh
set -eu
cd "$(dirname "$0")/frontend"
if [ ! -f out/index.html ]; then
  npm ci
  npm run build
fi
exec node preview.mjs
