#!/bin/sh
# Build script for 'Pinjam Seratus, Balik Ceramah' (1080x1920, 24fps, Blocky Toon 3D Shorts)
# Usage:
#   sh build.sh stills   # Stage 1 visual QA: key stills + contact_sheet.jpg + readcheck + mix.wav
#   sh build.sh full     # Stage 2 full render: video.mp4 + mix.wav + mux (-14 LUFS) + self-checks
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/data/user/0/ai.antialp/files/home/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the lemo-opuscar library folder"; exit 1; }

MODE="${1:-full}"
SIZE="1080x1920"
FPS="24"
WORKERS="${WORKERS:-4}"
mkdir -p "$HERE/out" "$HERE/stills"

cd "$LIB"

# Export events & check text/captions (fast=1 skips 3D WebGL inside readcheck loop)
node core/render/events.mjs "$HERE" --size "$SIZE"
node core/render/readcheck.mjs "$HERE" --size "$SIZE" --q "fast=1"

# Build mixed audio (user's real voice + procedural marimba/pizzicato bed + comic SFX)
"$LIB/.venv/bin/python" "$HERE/mix.py"

if [ "$MODE" = "stills" ]; then
  node core/render/still.mjs "$HERE" \
    00.4 01.8 05.2 10.2 12.5 17.6 19.2 20.9 25.0 29.0 32.0 34.3 35.1 39.5 40.9 44.4 48.3 50.5 \
    --size "$SIZE" --out "$HERE/stills"
  "$LIB/.venv/bin/python" core/render/sheet.py "$HERE/out/contact_sheet.jpg" \
    "$HERE"/stills/t_*.jpg --cols 6 --w 320
  echo "stills + contact_sheet.jpg ready in $HERE/out/"
  exit 0
fi

# Full 24fps render
node core/render/video.mjs "$HERE" --size "$SIZE" --fps "$FPS" --workers "$WORKERS" --out "$HERE/out/video.mp4"

# Master to -14 LUFS with subtle film grain (1)
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/pinjam-ceramah.mp4" "$FPS" 1

# Also produce key contact sheet & poster.jpg for QA & delivery
node core/render/still.mjs "$HERE" \
  00.4 01.8 10.2 17.6 19.2 20.9 29.0 32.0 34.3 35.1 40.9 44.4 48.3 50.5 \
  --size "$SIZE" --out "$HERE/stills"
cp "$HERE/stills/t_48.3.jpg" "$HERE/poster.jpg"
"$LIB/.venv/bin/python" core/render/sheet.py "$HERE/out/contact_sheet.jpg" \
  "$HERE"/stills/t_*.jpg --cols 7 --w 300

# Final technical self-checks (loudness + blackdetect)
echo "=== Loudness (ebur128) ==="
ffmpeg -hide_banner -nostats -i "$HERE/pinjam-ceramah.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|LRA|Peak):" | head -3
echo "=== Black frame check ==="
ffmpeg -hide_banner -nostats -i "$HERE/pinjam-ceramah.mp4" -vf blackdetect=d=0.1:pix_th=0.1 -an -f null - 2>&1 | grep blackdetect || echo "No black frames detected."
echo "DONE: $HERE/pinjam-ceramah.mp4"
