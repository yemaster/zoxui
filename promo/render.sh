#!/bin/bash
# Run from any directory on the Mac used to produce the film.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ! -f dist/geist-latin-wght-normal.woff2 ]]; then npm run build:lib; fi
"${PYTHON:-python}" promo/prepare.py
"${PYTHON:-python}" promo/sound.py
sh promo/compile.sh
bash promo/segment.sh 0 1680 opening
bash promo/segment.sh 1680 2400 ending
bash promo/export.sh
bash promo/preview.sh
artifacts/film/draw --poster
artifacts/film/draw --mark
"${PYTHON:-python}" promo/check.py
