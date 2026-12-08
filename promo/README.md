# TikTok ads for «Грядка»

Three vertical ads (1080×1920, 30 fps, H.264 + AAC) recorded from the **real game**: every shot is the game's own code
(`doAction`, `fishTap`, `openTop`, `doVillage`, weather via `wxAt`) running in Chromium with a virtual clock.
Only captions, zooms, flashes and the final CTA are overlays.

| File | Concept | Length | Sound |
|---|---|---|---|
| `media/gryadka_ad1_viral.mp4` | Hook / Viral: beat-synced cuts, 1–3 words | 18 s | 128 BPM track + SFX |
| `media/gryadka_ad2_cozy.mp4` | Cozy Gaming: slow push-ins, cross-fades | 22 s | lo-fi 85 BPM + soft SFX |
| `media/gryadka_ad3_discovery.mp4` | Game Discovery: first-person voice, word-by-word subtitles | ~21 s | voice + quiet music |

All three end with the same CTA: «Грядка — твоя собственная ферма прямо в Telegram», «Играй бесплатно», `🔍 @GryadkaGame_bot`.
Text stays inside TikTok's safe zone (not in the top ~150 px, the right ~120 px or the bottom ~380 px of 1920).

## Rebuild

```bash
./promo/build.sh        # all three; or ./promo/build.sh 2
```

Needs node + playwright (Chromium), python3 + numpy, ffmpeg, and `edge-tts` for the voice of ad 3.

## What to edit

| Want to change | File |
|---|---|
| Scenes, order, timings, on-screen words | `ad1_viral.js`, `ad2_cozy.js`, `ad3_discovery.js` |
| Voice lines of ad 3 (`*yellow*`, `_green_` highlight words) | `ad3/lines.txt`, then delete `ad3/vo/*.mp3` |
| Voice (male/female) | `python3 ad3/voice.py --voice ru-RU-SvetlanaNeural` |
| CTA text, caption styles, zoom/flash effects | `lib.js` (`__fx`) |
| Music and sound effects (synthesized, no samples or licences) | `audio.py` |
| Music volume, loudness (−14 LUFS) | `mix.py`, `build.sh` |

`build/` (frames, wavs) is temporary and not committed.
