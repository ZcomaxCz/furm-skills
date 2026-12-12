#!/bin/bash
# vyrenderuje shorty epizody 4 do out/shorts-e4
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p out/shorts-e4
for id in e4-short-1-bohemia e4-short-2-kalhoty e4-short-3-mydlo e4-short-4-duhovky e4-short-5-halloween e4-short-6-rim e4-short-7-zip; do
  npx remotion render src/index.ts $id out/shorts-e4/$id.mp4 --public-dir=.. \
    --browser-executable=$B --codec=h264 --crf=22 --concurrency=4 2>&1 | grep -E "rror"
  echo "HOTOVO $id"
done
echo VSE_HOTOVO
