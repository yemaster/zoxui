#!/bin/bash
set -euo pipefail
dst=artifacts/film
# Render the native 3840 x 2160 timeline into independent HEVC segments.
"$dst/draw" --raw 3840 60 "$1" "$2" "${WORKERS:-7}" | \
  ffmpeg -hide_banner -loglevel warning -y -f rawvideo -pixel_format rgba \
    -video_size 3840x2160 -framerate 60 -i pipe:0 -an -filter_threads 3 \
    -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' \
    -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
    -c:v hevc_videotoolbox -tag:v hvc1 -b:v 40M -g 90 -allow_sw 1 "$dst/$3.mp4"
