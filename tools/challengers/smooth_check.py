#!/usr/bin/env python3
"""Frame-by-frame slip scan for the challenger cel sheets (and any 8x4 / 4x4 sheet): stray pixels, hard alpha edges, foot-line / height / x jitter.
Usage: python3 tools/challengers/smooth_check.py [sheet.webp ...]   (default: every world/hc_* and tn_junY sheet)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
R = Path(__file__).resolve().parents[2]
CW, CH = 208, 272
def cells(im, kind):
    a = np.asarray(im.convert('RGBA'))
    if kind in ('map', 'fig'): return [[a]]
    cols = 8 if kind == 'walk' else 4
    return [[a[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW] for c in range(cols)] for r in range(4)]
def stats(c):
    al = c[..., 3]; m = al > 24
    if not m.any(): return None
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    sizes = ndi.sum(m, lab, range(1, n + 1)); big = int(np.argmax(sizes)) + 1
    # a part counts as stray if tiny and not near the main body (>3px from it)
    dist = ndi.distance_transform_edt(lab != big)
    stray = [(i + 1, int(s)) for i, s in enumerate(sizes) if i + 1 != big and s < 60 and dist[lab == i + 1].min() > 1.5]
    near = [(i + 1, int(s)) for i, s in enumerate(sizes) if i + 1 != big and s < 12]
    ys, xs = np.where(m)
    er = ndi.binary_erosion(m); edge = m & ~er; nedge = max(1, edge.sum())
    semi = ((al > 24) & (al < 232) & edge).sum() + ((al > 24) & (al < 232) & ~edge).sum() * 0
    hard = float(((al >= 232) & edge).sum()) / nedge
    # speckle: isolated opaque pixel holes / specks inside main body (alpha < 24 pixel fully surrounded by opaque)
    holes = ndi.binary_fill_holes(m) & ~m
    hl, hn = ndi.label(holes); hole_n = int(sum(1 for i in range(1, hn + 1) if (hl == i).sum() <= 10))
    return dict(h=int(ys.max() - ys.min() + 1), top=int(ys.min()), bot=int(ys.max()), cx=float(xs.mean()), stray=len(stray) + len(near), straypx=sum(s for _, s in stray + near), hard=round(hard, 2), holes=hole_n)
def scan(path, verbose=True):
    p = Path(path); kind = p.stem.split('_')[-1]
    if kind not in ('walk', 'idle', 'map', 'fig'): return []
    rows = cells(Image.open(p), kind); issues = []
    for r, row in enumerate(rows):
        st = [stats(c) for c in row]; ok = [s for s in st if s]
        if not ok: continue
        mb = np.median([s['bot'] for s in ok]); mh = np.median([s['h'] for s in ok]); mx = np.median([s['cx'] for s in ok])
        for c, s in enumerate(st):
            if not s: issues.append((p.name, r, c, 'EMPTY')); continue
            if s['stray']: issues.append((p.name, r, c, f"stray x{s['stray']} ({s['straypx']}px)"))
            if s['holes']: issues.append((p.name, r, c, f"holes {s['holes']}"))
            if s['hard'] > 0.8 and kind in ('walk', 'idle', 'map', 'fig'): issues.append((p.name, r, c, f"hard-edge {s['hard']}"))
            if kind in ('walk', 'idle'):
                if abs(s['bot'] - mb) > 3: issues.append((p.name, r, c, f"foot-line {s['bot']} vs {mb:.0f}"))
                if abs(s['h'] - mh) > 7 and abs(s['bot'] - mb) <= 3: issues.append((p.name, r, c, f"height {s['h']} vs {mh:.0f}"))
                if abs(s['cx'] - mx) > 9: issues.append((p.name, r, c, f"x-jump {s['cx']:.0f} vs {mx:.0f}"))
        # step-to-step jitter in the loop (consecutive frames)
        for c in range(len(ok) - 1):
            if st[c] and st[c + 1] and abs(st[c]['top'] - st[c + 1]['top']) > 8: issues.append((p.name, r, c, f"head bob step {abs(st[c]['top']-st[c+1]['top'])}px"))
    return issues
if __name__ == '__main__':
    files = sys.argv[1:] or sorted(str(f) for f in list((R / 'world').glob('hc_*_*.webp')) + list((R / 'world').glob('tn_junY_*.webp')))
    tot = 0
    for f in files:
        iss = scan(f); tot += len(iss)
        print(Path(f).name, len(iss), 'issue(s)')
        for i in iss[:40]: print('   ', i[1:])
    print('TOTAL', tot); sys.exit(1 if tot else 0)
