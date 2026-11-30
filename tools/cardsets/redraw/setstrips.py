#!/usr/bin/env python3
"""Uniform sets: still takes are edited in strips (4 poses per 16:9 image) to keep the generation count down.
compose: lay the current-clothes redraw takes (gen/rd_*) into equal cells on the gray background -> sets/_src/<strip>.jpg
cut <set>: split each generated strip (sets/<set>/strips/<strip>.jpg) back into per-pose takes (sets/<set>/gen/<take>.jpg)
by the least-ink column near each equal cell boundary (same rule as fitsheets.split)."""
import sys, json
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, (_FFD + '/tools/cardsets'))
from post_yankii import cutout
R = Path('/workspace/fff-testenv/work/redraw'); S = R/'sets'
STRIPS = {  # small in-game sizes only (<=258 px tall cels, board slash tiles); card faces + roster kneel are singles
    'ryo_s1': ['ryo_hurt', 'ryo_charge', 'ryo_wind', 'ryo_swing1'],
    'ryo_s2': ['ryo_hay', 'ryo_backfinish'],
    'aoi_s1': ['aoi_hurt', 'aoi_slash0', 'aoi_slash1', 'aoi_slash2'],
    'aoi_s2': ['aoi_slash3', 'aoi_slash4', 'aoi_slash5'],
    'aoi_s3': ['aoi_slash6', 'aoi_slash7'],
}
SINGLE = ['ryo_idle', 'ryo_concept', 'ryo_stand', 'ryo_kneel', 'ryo_down', 'ryo_act', 'ryo_ds',
          'aoi_idle', 'aoi_wind', 'aoi_kneel', 'aoi_down']  # edited one by one from gen/rd_<take>_v1.jpg
BG = (200, 202, 208); W, H = 1280, 720
def compose():
    for name, takes in STRIPS.items():
        cw = W // len(takes); can = Image.new('RGB', (W, H), BG)
        cuts = [cutout(Image.open(R/'gen'/f'rd_{t}_v1.jpg')) for t in takes]
        bbs = [c.getbbox() for c in cuts]; sc = min(min((cw - 12) / (b[2] - b[0]), (H - 40) / (b[3] - b[1])) for b in bbs)
        for i, (c, b) in enumerate(zip(cuts, bbs)):
            f = c.crop(b); f = f.resize((round(f.width * sc), round(f.height * sc)), Image.LANCZOS)
            can.paste(f, (i * cw + (cw - f.width) // 2, H - 20 - f.height), f)
        can.save(S/'_src'/f'{name}.jpg', quality=95); print(name, round(sc, 3))
def cut(set_id):
    d = S/set_id; (d/'gen').mkdir(parents=True, exist_ok=True)
    for name, takes in STRIPS.items():
        p = d/'strips'/f'{name}.jpg'
        if not p.exists(): continue
        src = Image.open(p).convert('RGB'); a = np.array(cutout(src))[:, :, 3] > 0; col = a.sum(0).astype(float); Wd = src.width; n = len(takes)
        cuts = [0]
        for i in range(1, n):
            c = i * Wd / n; lo, hi = int(c - Wd / n * 0.3), int(c + Wd / n * 0.3)
            k = lo + int(np.argmin(col[lo:hi] + np.abs(np.arange(lo, hi) - c) * 0.02)); cuts.append(k)
        cuts.append(Wd)
        for i, t in enumerate(takes):
            piece = src.crop((cuts[i], 0, cuts[i + 1], src.height))
            pad = Image.new('RGB', (piece.width + 40, piece.height), src.getpixel((2, 2))); pad.paste(piece, (20, 0))
            pad.save(d/'gen'/f'{t}.jpg', quality=95)
        print(set_id, name, cuts)
if __name__ == '__main__':
    compose() if sys.argv[1] == 'compose' else cut(sys.argv[2])
