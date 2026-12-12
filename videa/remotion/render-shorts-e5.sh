#!/bin/bash
# vyrenderuje shorty epizody 5 do out/shorts-e5
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p out/shorts-e5
for id in e5-short-1-stromecek e5-short-2-kapr e5-short-3-slunovrat e5-short-4-hlaholice e5-short-5-cyril e5-short-6-mikulcice e5-short-7-cyrilice; do
  npx remotion render src/index.ts $id out/shorts-e5/$id.mp4 --public-dir=.. \
    --browser-executable=$B --codec=h264 --crf=22 --concurrency=4 2>&1 | grep -E "rror"
  echo "HOTOVO $id"
done
echo VSE_HOTOVO
