#!/usr/bin/env bash
# One-shot Linux packaging run for the FreeWhispr checkout, executed inside WSL.
set -euo pipefail

SRC=/mnt/c/Dev/Alfagun74/FreeWhispr
WORK="$HOME/freewhispr-build"
NODE_DIR="$HOME/node24"

mkdir -p "$WORK"
echo "== syncing sources =="
rsync -a --delete \
  --exclude node_modules \
  --exclude dist \
  --exclude .git \
  --exclude .cache \
  "$SRC/" "$WORK/"

echo "== node 24 =="
if [ ! -x "$NODE_DIR/bin/node" ]; then
  mkdir -p "$NODE_DIR"
  url=$(curl -fsSL https://nodejs.org/dist/latest-v24.x/SHASUMS256.txt | awk '{print $2}' | grep 'linux-x64.tar.xz' | head -1)
  curl -fsSL "https://nodejs.org/dist/latest-v24.x/$url" -o /tmp/node24.tar.xz
  tar -xJf /tmp/node24.tar.xz -C "$NODE_DIR" --strip-components=1
fi
export PATH="$NODE_DIR/bin:$PATH"
node -v
npm -v

cd "$WORK"
echo "== npm ci =="
npm ci --no-audit --no-fund

echo "== model binaries =="
npm run download:whisper-cpp
npm run download:llama-server
npm run download:whisper-vad-model

echo "== renderer =="
npm run build:renderer

echo "== linux packages =="
export CSC_IDENTITY_AUTO_DISCOVERY=false
npx electron-builder --linux AppImage deb --publish never

echo "== artifacts =="
ls -la "$WORK/dist" | sed -n '1,40p'
