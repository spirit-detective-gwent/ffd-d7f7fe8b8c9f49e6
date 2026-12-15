#!/usr/bin/env python3
"""c2where.py PNG...: where sprite_check's C2 (straight un-outlined edge) run is, with its colour (debug helper)."""
import sys, json, numpy as np, pathlib
from PIL import Image
import scipy.ndimage as ndi
cfg = json.load(open(pathlib.Path(__file__).resolve().parents[1] / 'sprite_check/sprite_check.json'))
for p in sys.argv[1:]:
    a = np.asarray(Image.open(p).convert('RGBA')); mask = a[..., 3] >= cfg['mask_alpha']
    b = mask & ~ndi.binary_erosion(mask, iterations=1); br = b & ~(a[..., :3].max(axis=2) < cfg['C10']['boundary_vmax'])
    br[:2] = br[-2:] = False; br[:, :2] = br[:, -2:] = False; best = (0,)
    for ax in (0, 1):
        m = br if ax == 0 else br.T
        for x in range(m.shape[1]):
            ys = np.nonzero(m[:, x])[0]; run = 1
            for u, v in zip(ys, ys[1:]):
                run = run + 1 if v == u + 1 else 1
                if run > best[0]: best = (run, ax, x, int(v))
    if best[0] >= cfg['C2']['cut_len']:
        run, ax, x, y = best; yy = y - run // 2
        px = a[yy, x] if ax == 0 else a[x, yy]
        print(pathlib.Path(p).name, 'vert' if ax == 0 else 'horiz', 'x', x if ax == 0 else yy, 'y', yy if ax == 0 else x, 'run', run, 'rgba', px.tolist(), 'of', a.shape[1], 'x', a.shape[0])
