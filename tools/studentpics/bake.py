#!/usr/bin/env python3
"""v6568-studentpics: painted dialogue busts for the opening-fight students (tut1/2/3).
Raws (/workspace/fff-testenv/out/v6568/review_studentpics/work/raw/*.jpg, 768x1024) are GenerateImage 3:4 paintings made with existing busts (saeki_calm, bully2_neutral/angry,
saeki_beaten, masa_beaten) as style refs and the stu_*_fig sprites as design refs -- the same pipeline as the
sukajan/angry busts. This script: LANCZOS to 360x480, webp q78 m6 -> portraits/stu_<id>_<mood>.webp.
Mori's beaten raw came back with full-strength wisps; they are faded here to match the other two beaten busts.
Run from repo root: python3 tools/studentpics/bake.py"""
from pathlib import Path
from PIL import Image
import numpy as np
ROOT = Path(__file__).resolve().parents[2]
RAW = Path('/workspace/fff-testenv/out/v6568/review_studentpics/work/raw')  # raws kept out of the repo (2 MB)
def fade_wisps(im, k=0.12):
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    H, W = r.shape
    xx = np.mgrid[0:H, 0:W][1]
    side = (xx < W * 0.27) | (xx > W * 0.73)
    purple = side & (b > g * 1.25) & (r > g * 1.05) & (b > 45)
    base = np.array([22, 22, 24], np.float32)
    w = np.clip((b - g) / 50.0, 0, 1) * (1 - k)
    m = (purple * w)[..., None]
    a = a * (1 - m) + base * m
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
for f in sorted(RAW.glob('stu_*.jpg')):
    im = Image.open(f).convert('RGB')
    if f.stem == 'stu_mori_beaten':
        im = fade_wisps(im)
    im = im.resize((360, 480), Image.LANCZOS)
    out = ROOT / 'portraits' / (f.stem + '.webp')
    im.save(out, 'WEBP', quality=78, method=6)
    print(out.name, out.stat().st_size)
