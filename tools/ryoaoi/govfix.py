#!/usr/bin/env python3
"""govfix.py <oldgovdir> <oldsheetdir> <tree> <sitmeta.json> <outdir>: the worn-gear overlays (gov_<item>_<who>_<sheet>: phones, lamp glass,
ofuda, spork) were cut for the old Ryo / Aoi heads and hips. Every overlay cell is moved by the offset between the old sprite and the new
code-painted one in that same cell (head items follow the head top, hip items the hip line), so the gear sits on the new body. Writes
world-ready webp files plus lamp_ear.json (LAMP_EAR shifted the same way). The gear art itself is not redrawn."""
import sys, os, json, re
import numpy as np
from PIL import Image
G, O, T, SM, OUT = sys.argv[1:6]; os.makedirs(OUT, exist_ok=True); CW, CH = 208, 272
HEAD = ('phones', 'lampglass')
def pts(cell):
    a = np.asarray(cell)[:, :, 3] > 110; ys = np.where(a.any(1))[0]
    if not len(ys): return None
    y0, y1 = ys[0], ys[-1]; hx = np.where(a[y0:y0 + 22].any(0))[0]; hy = int(y0 + 0.47 * (y1 - y0)); px = np.where(a[max(0, hy - 3):hy + 4].any(0))[0]
    return (hx.mean(), y0), ((px.min() + px.max()) / 2 if len(px) else hx.mean(), hy)
def newsheet(who, sh):
    p = os.path.join(T, 'world', f'{who}_{sh}.webp'); return Image.open(p).convert('RGBA')
shift = {}; n = 0
for f in sorted(os.listdir(G)):
    m = re.match(r'gov_([a-z]+)_(ryo|aoi)_(walk|jog|rdy|sit|midsit)(_annex)?(_cap)?\.png$', f)
    if not m: continue
    item, who, sh, ann, cap = m.groups(); ov = Image.open(os.path.join(G, f)).convert('RGBA'); hi = item in HEAD; idx = 0 if hi else 1
    if sh in ('walk', 'jog', 'rdy'):
        old = Image.open(os.path.join(O, f'{who}_{sh}.png')).convert('RGBA'); new = newsheet(who, sh)
        cols, rows = ov.width // CW, ov.height // CH; out = Image.new('RGBA', ov.size, (0, 0, 0, 0))
        oc, oh = old.width // cols, old.height // rows  # old sheet cell size (may differ from 208x272)
        for r in range(rows):
            for c in range(cols):
                po = pts(old.crop((c * oc, r * oh, (c + 1) * oc, (r + 1) * oh)).resize((CW, CH))); pn = pts(new.crop((c * CW, r * CH, (c + 1) * CW, (r + 1) * CH)))
                dx, dy = (0, 0) if not po or not pn else (pn[idx][0] - po[idx][0], pn[idx][1] - po[idx][1])
                if hi and item == 'lampglass': shift.setdefault(f'{who}_{sh}', {})[f'{r},{c}'] = (float(dx), float(dy))
                cell = ov.crop((c * CW, r * CH, (c + 1) * CW, (r + 1) * CH)); out.paste(cell, (c * CW + round(dx), r * CH + round(dy)), cell)
    else:  # sit stills: same px canvas as before (fit.py); old sprite vs the fitted new one
        k = f'{who}_{sh}' + (ann or '') + (cap or ''); src = f'{who}_{sh}' + (cap or '')
        old = Image.open(os.path.join(O, f'{src}.png')).convert('RGBA'); new = Image.open(os.path.join(T, 'world', f'{src}.webp')).convert('RGBA')
        po, pn = pts(old), pts(new); dx, dy = pn[idx][0] - po[idx][0], pn[idx][1] - po[idx][1]
        out = Image.new('RGBA', ov.size, (0, 0, 0, 0)); out.paste(ov, (round(dx), round(dy)), ov)
    out.save(os.path.join(OUT, f[:-4] + '.webp'), lossless=True); n += 1
json.dump(shift, open(os.path.join(OUT, 'lamp_shift.json'), 'w')); print('gov', n)
