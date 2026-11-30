#!/usr/bin/env python3
"""Figure count per sheet: set gens vs default gens (column runs of ink after cutout). Flags mismatches."""
import sys
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, (_FFD + '/tools/cardsets'))
from post_yankii import cutout
R = Path('/workspace/fff-testenv/work/redraw')
def count(p):
    im = Image.open(p).convert('RGB').resize((640, 360)); a = np.array(cutout(im))[:, :, 3] > 0
    c = a.sum(0) > 3; runs = 0; prev = False; w = 0
    for v in list(c) + [False]:
        if v: w += 1
        elif prev:
            runs += w >= 12; w = 0
        prev = v
    return runs
s = sys.argv[1]; bad = []
for p in sorted((R/'sets'/s/'gens').glob('*.jpg')):
    a, b = count(R/'gens'/p.name), count(p)
    if a != b: bad.append((p.stem, a, b))
print(s, 'mismatch (name, default, set):', bad)
