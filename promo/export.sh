#!/bin/bash
set -euo pipefail
tmp=artifacts/film
out=promo/output
mkdir -p "$out"
printf "file 'opening.mp4'\nfile 'ending.mp4'\n" > "$tmp/sequence.txt"
master="$out/Zox-UI-4K.mp4"
web="$out/Zox-UI-1080p.mp4"
ffmpeg -hide_banner -loglevel warning -y -f concat -safe 1 -i "$tmp/sequence.txt" \
    -i "$tmp/audio/Mix.wav" -map 0:v:0 -map 1:a:0 -c:v copy -tag:v hvc1 \
    -bsf:v hevc_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1 \
    -af 'volume=4dB,alimiter=limit=0.76:attack=5:release=80:level=0:latency=1' \
    -c:a aac -b:a 320k -ar 48000 -t 40 -movflags +faststart \
    -metadata title='Zox UI' -metadata artist='Zox UI' \
    -metadata description='为你和 Agent 设计的 React 组件库' "$master"

ffmpeg -hide_banner -loglevel warning -y -i "$master" -map 0:v -map 0:a \
    -vf 'scale=1920:1080:flags=lanczos+accurate_rnd,setsar=1' -pix_fmt yuv420p \
    -c:v libx264 -profile:v high -crf 16 -preset fast -threads 8 -g 120 -c:a copy \
    -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart "$web"
