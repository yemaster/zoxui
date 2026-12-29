#!/bin/bash
# Self-contained review cut from the template grid through the meeting page.
set -euo pipefail
cd "$(dirname "$0")/.."
ffmpeg -hide_banner -loglevel warning -y -ss 18 -i promo/output/Zox-UI-4K.mp4 -t 6 \
  -vf 'scale=1920:1080:flags=lanczos+accurate_rnd,setsar=1' -pix_fmt yuv420p \
  -af 'afade=t=in:d=0.12,afade=t=out:st=5.74:d=0.26' -ar 48000 -c:a aac -b:a 256k \
  -c:v libx264 -profile:v high -crf 16 -preset fast -threads 6 -g 120 \
  -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart \
  -metadata title='Zox UI · 独立会议信息页' promo/output/Zox-UI-Preview.mp4

ffmpeg -hide_banner -loglevel error -y -ss 22 -i promo/output/Zox-UI-4K.mp4 \
  -frames:v 1 -update 1 promo/output/Zox-UI-Meeting.png

# Read the six revised shots in sequence, with exactly the in-film typography.
ffmpeg -hide_banner -loglevel error -y -i promo/output/Zox-UI-1080p.mp4 -an \
  -vf "select='eq(n,516)+eq(n,909)+eq(n,1125)+eq(n,1635)+eq(n,2064)+eq(n,2328)',scale=1152:648:flags=lanczos+accurate_rnd,format=rgb24,tile=2x3:padding=6:color=0xc9cfd9" \
  -frames:v 1 -update 1 promo/output/Zox-UI-Scenes.png
