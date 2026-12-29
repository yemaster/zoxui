"""Prepare the film's typography from the library's own Latin font."""
from pathlib import Path
import subprocess, sys, types
try:
    import brotli
except ImportError:
    sys.modules["brotli"] = types.SimpleNamespace(decompress=lambda b:
        subprocess.run(["brotli", "-d", "-c"], input=b, stdout=subprocess.PIPE, check=True).stdout)
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

cache = Path("artifacts/film/cache")
cache.mkdir(parents=True, exist_ok=True)
f = TTFont("dist/geist-latin-wght-normal.woff2")
f.flavor = None
for weight in (450, 550, 610, 660):
    instantiateVariableFont(f, {"wght": weight}).save(cache / f"geist{weight}.ttf")
