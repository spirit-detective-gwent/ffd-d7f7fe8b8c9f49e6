#!/usr/bin/env python3
"""v6568-smooth: frame-by-frame slip scan of the uniform-set card-battle art (cbsets/<set>/*.webp): stray pixels, pin-holes, hard alpha rims,
feet-line / figure-height jumps between frames. Usage: scan.py <set> [<set> ...]  (default all). Writes nothing."""
import sys, json, re
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
Image.MAX_IMAGE_PIXELS = None
R = Path(__file__).resolve().parents[3]
META = json.load(open('/workspace/fff-testenv/work/challengers_work/cardclips_meta.json'))
CB = json.load(open(R / 'tools/cardsets/cbclips.json'))
def geom(fname):
    """-> list of (kind, cols, rows, cellw, cellh, nframes) or None for stills"""
    key = fname.replace('.webp', ''); mob = key.endswith('_mob'); kb = key[:-4] if mob else key
    ent = CB.get(kb)
    if not ent: return None
    base = META[ent['b']]; im = base['mob'] if mob else base
    n = im['n']
    if not mob and base.get('cols'): return dict(cols=base['cols'], rows=-(-n // base['cols']), n=n)
    return dict(cols=n, rows=1, n=n)
def cells(a, g):
    H, W = a.shape[:2]; cw, ch = W // g['cols'], H // g['rows']; out = []
    for i in range(g['n']):
        r, c = divmod(i, g['cols']); out.append(a[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw])
    return out
def frame_stats(c, scale):
    al = c[..., 3]; m = al > 24
    if not m.any(): return None
    lab, n = ndi.label(m, structure=np.ones((3, 3))); sz = ndi.sum(m, lab, range(1, n + 1)); big = int(np.argmax(sz)) + 1
    thr = max(6, int(14 * scale * scale))
    dist = ndi.distance_transform_edt(lab != big) if n > 1 else None
    stray = sum(1 for i in range(n) if i + 1 != big and sz[i] < thr)
    ys, xs = np.where(lab == big)
    edge = m & ~ndi.binary_erosion(m); hard = float(((al >= 232) & edge).sum()) / max(1, edge.sum())
    holes = ndi.binary_fill_holes(m) & ~m; hl, hn = ndi.label(holes)
    small = sum(1 for i in range(1, hn + 1) if (hl == i).sum() <= max(6, 10 * scale * scale))
    return dict(top=int(ys.min()), bot=int(ys.max()), h=int(ys.max() - ys.min() + 1), cx=float(xs.mean()), stray=stray, holes=small, hard=round(hard, 2))
def scan_file(p, verbose=False):
    g = geom(p.name); im = Image.open(p).convert('RGBA'); a0 = np.asarray(im)
    if g is None: frames = [a0]; g = dict(n=1)
    else: frames = cells(a0, g)
    ch = frames[0].shape[0]; ds = 1
    if ch > 700:
        ds = 4; frames = [f[::ds, ::ds] for f in frames]
    scale = frames[0].shape[0] / 112.0
    st = [frame_stats(f, scale) for f in frames]; ok = [s for s in st if s]
    out = dict(file=p.name, n=len(frames), ds=ds, stray=sum(s['stray'] for s in ok), holes=sum(s['holes'] for s in ok), hard=round(float(np.mean([s['hard'] for s in ok])), 2) if ok else 0, empty=len(st) - len(ok))
    if len(ok) > 2:
        bots = [s['bot'] for s in ok]; hs = [s['h'] for s in ok]; mb = np.median(bots); mh = np.median(hs)
        tol = 0.03 * frames[0].shape[0] + 1
        out['feet_dev'] = [i for i, s in enumerate(st) if s and abs(s['bot'] - mb) > tol]
        out['h_dev'] = [i for i, s in enumerate(st) if s and abs(s['h'] - mh) > 0.12 * mh]
        steps = [abs(st[i]['top'] - st[i + 1]['top']) for i in range(len(st) - 1) if st[i] and st[i + 1]]
        out['maxstep'] = round(max(steps) / frames[0].shape[0], 2) if steps else 0
    return out
if __name__ == '__main__':
    sets = sys.argv[1:] or sorted(d.name for d in (R / 'cbsets').iterdir() if d.is_dir())
    for s in sets:
        for p in sorted((R / 'cbsets' / s).glob('*.webp')):
            r = scan_file(p)
            flag = r['stray'] or r['holes'] or r.get('feet_dev') or r.get('h_dev') or r['empty']
            print(('! ' if flag else '  ') + json.dumps(r), flush=True)
