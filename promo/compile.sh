#!/bin/sh
set -eu
mkdir -p artifacts/film
clang++ -std=c++20 -O3 -ffast-math -mcpu=native -Wall -Wextra -Wno-missing-field-initializers -framework CoreGraphics -framework Foundation -framework CoreText -framework ImageIO -framework Accelerate promo/film.cpp -o artifacts/film/draw
