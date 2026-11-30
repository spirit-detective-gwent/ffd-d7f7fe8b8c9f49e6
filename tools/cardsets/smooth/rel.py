#!/usr/bin/env python3
"""Per-frame comparison of a set's clip strip against the default (current-clothes) clip: bbox height ratio, feet and centre offsets.
A frame whose ratio / offset sits far from the clip's median is a 'jump' between animation steps. Usage: rel.py [set ...]"""
import sys, json
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent)); import scan
from scipy import ndimage as ndi
BASE = Path('/workspace/fff-testenv/work/challengers_work/cardbase')
def bbox(c, ds=1):
    m = c[..., 3] > 24
    if not m.any(): return None
    lab, n = ndi.label(m, structure=np.ones((3, 3))); sz = ndi.sum(m, lab, range(1, n + 1)); keep = np.isin(lab, [i + 1 for i in range(n) if sz[i] >= 0.25 * sz.max()])
    ys, xs = np.where(keep); return ys.min(), ys.max(), xs.min(), xs.max()
def run(setname, only_small=True):
    res = []
    for p in sorted((scan.R / 'cbsets' / setname).glob('*.webp')):
        g = scan.geom(p.name)
        if g is None: continue
        mob = p.name.endswith('_mob.webp'); key = p.name.replace('.webp', '')[len('cb_' + ('aoi' if '_aoi_' in p.name else 'ryo') + '_' + setname + '_'):]
        bf = BASE / (key + '.png')
        if not bf.exists(): continue
        a = np.asarray(Image.open(p).convert('RGBA')); b = np.asarray(Image.open(bf).convert('RGBA'))
        if a.shape[:2] != b.shape[:2]: res.append((p.name, 'SIZE MISMATCH', a.shape, b.shape)); continue
        fa, fb = scan.cells(a, g), scan.cells(b, g); rows = []
        for i, (x, y) in enumerate(zip(fa, fb)):
            bx, by = bbox(x), bbox(y)
            if bx is None or by is None: rows.append(None); continue
            rows.append(((bx[1] - bx[0] + 1) / (by[1] - by[0] + 1), bx[1] - by[1], (bx[2] + bx[3]) / 2 - (by[2] + by[3]) / 2))
        ok = [r for r in rows if r]
        if len(ok) < 3: continue
        mr = np.median([r[0] for r in ok]); mf = np.median([r[1] for r in ok]); mc = np.median([r[2] for r in ok]); ch = fa[0].shape[0]
        bad = [(i, round(r[0] / mr, 2), int(r[1] - mf), int(r[2] - mc)) for i, r in enumerate(rows) if r and (abs(r[0] / mr - 1) > 0.10 or abs(r[1] - mf) > 0.035 * ch or abs(r[2] - mc) > 0.06 * ch)]
        res.append((p.name, 'median h-ratio %.2f feet %+d cx %+d' % (mr, mf, mc), bad))
    return res
if __name__ == '__main__':
    for s in (sys.argv[1:] or sorted(d.name for d in (scan.R / 'cbsets').iterdir() if d.is_dir())):
        print('==', s)
        for r in run(s): print('  ', r)
