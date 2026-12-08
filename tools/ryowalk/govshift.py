#!/usr/bin/env python3
"""govshift.py <oldworld> <tree>: Ryo's longer legs (ryo-walk, Erik t3898u) move his head and hips up in every walk / jog / rdy cell, so the
worn-gear overlays gov_<item>_ryo_<sheet> (phones / lamp glass ride the head top, ofuda / spork the hip line, the same rule as
tools/ryoaoi/govfix.py) are moved per cell by the offset between the old and the new uniform sheet, and LAMP_EAR (ear anchor %, per row /
frame) moves with the head. The gear art itself is unchanged. Run after the new sheets are staged in <tree>/world."""
import sys, os, re, json
import numpy as np
from PIL import Image
O, T = sys.argv[1], sys.argv[2]; CW, CH = 208, 272; HEAD = ('phones', 'lampglass')
def pts(cell):
    a = np.asarray(cell)[:, :, 3] > 110; ys = np.where(a.any(1))[0]
    if not len(ys): return None
    y0, y1 = ys[0], ys[-1]; hx = np.where(a[y0:y0 + 22].any(0))[0]; hy = int(y0 + 0.47 * (y1 - y0)); px = np.where(a[max(0, hy - 3):hy + 4].any(0))[0]
    return (hx.mean(), y0), ((px.min() + px.max()) / 2 if len(px) else hx.mean(), hy)
OFF = {}
for sh in ('walk', 'jog', 'rdy'):
    old = Image.open(os.path.join(O, f'ryo_{sh}.webp')).convert('RGBA'); new = Image.open(os.path.join(T, 'world', f'ryo_{sh}.webp')).convert('RGBA')
    cols, rows = old.width // CW, old.height // CH
    for r in range(rows):
        for c in range(cols):
            b = (c * CW, r * CH, (c + 1) * CW, (r + 1) * CH); po, pn = pts(old.crop(b)), pts(new.crop(b))
            OFF[(sh, r, c)] = [(float(pn[i][0] - po[i][0]), float(pn[i][1] - po[i][1])) for i in (0, 1)]
n = 0
for f in sorted(os.listdir(os.path.join(O))):
    m = re.match(r'gov_([a-z]+)_ryo_(walk|jog|rdy)\.webp$', f)
    if not m: continue
    item, sh = m.groups(); ov = Image.open(os.path.join(O, f)).convert('RGBA'); idx = 0 if item in HEAD else 1
    out = Image.new('RGBA', ov.size, (0, 0, 0, 0)); cols, rows = ov.width // CW, ov.height // CH
    for r in range(rows):
        for c in range(cols):
            dx, dy = OFF[(sh, r, c)][idx]; cell = ov.crop((c * CW, r * CH, (c + 1) * CW, (r + 1) * CH))
            tile = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); tile.paste(cell, (round(dx), round(dy)), cell); out.paste(tile, (c * CW, r * CH))
    out.save(os.path.join(T, 'world', f), lossless=True); n += 1
p = os.path.join(T, 'index.html'); s = open(p).read(); m = re.search(r'var LAMP_EAR = (\{.*?\});', s); L = json.loads(m.group(1))
for k in ('ryo_walk', 'ryo_jog', 'ryo_rdy'):
    if k not in L: continue
    sh = k.split('_')[1]
    for d, row in enumerate(L[k]):
        for i, q in enumerate(row):
            dx, dy = OFF[(sh, d, i)][0]; row[i] = [round(q[0] + dx / 192 * 100, 1), round(q[1] + dy / 256 * 100, 1)]
s = s[:m.start(1)] + json.dumps(L, separators=(',', ':')) + s[m.end(1):]; open(p, 'w').write(s)
print('gov', n, 'lamp_ear rows moved', json.dumps({k: [round(OFF[(k, 0, 0)][0][1], 1), round(OFF[(k, 1, 0)][0][1], 1)] for k in ('walk', 'jog', 'rdy')}))
