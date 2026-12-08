#!/usr/bin/env bash
# Rebuilds the three TikTok ads from the real game. Usage: ./promo/build.sh [1|2|3|all]
# Needs: node + playwright (chromium), python3 + numpy, ffmpeg; for ad 3 the voice also needs edge-tts (pip install edge-tts).
set -e
cd "$(dirname "$0")"
WHICH=${1:-all}
mkdir -p build ../media
# the real worker.js + index.html on localhost:8766 (Telegram calls are mocked, nothing is sent anywhere)
pkill -f devserver.mjs 2>/dev/null || true
(setsid nohup node --no-warnings devserver.mjs > build/srv.log 2>&1 &) ; sleep 1
python3 audio.py sfx build/audio/sfx
if [[ $WHICH == 1 || $WHICH == all ]]; then
  node ad1_viral.js
  CTA=14.0625 python3 audio.py music viral 18 build/audio/viral.wav
  python3 mix.py ad1 build/audio/viral.wav ../media/gryadka_ad1_viral.mp4 0.55
fi
if [[ $WHICH == 2 || $WHICH == all ]]; then
  node ad2_cozy.js
  python3 audio.py music cozy 22 build/audio/cozy.wav
  python3 mix.py ad2 build/audio/cozy.wav ../media/gryadka_ad2_cozy.mp4 0.6
fi
if [[ $WHICH == 3 || $WHICH == all ]]; then
  python3 ad3/voice.py          # cached: delete ad3/vo/*.mp3 after editing ad3/lines.txt
  node ad3_discovery.js
  python3 audio.py music disc 22 build/audio/disc.wav
  python3 mix.py ad3 build/audio/disc.wav ../media/gryadka_ad3_discovery.mp4 0.22
fi
pkill -f devserver.mjs || true
ls -la ../media/gryadka_ad*.mp4
