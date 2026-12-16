#!/usr/bin/env python3
"""grid.py STRIP.png N OUT.png [COLS]: re-lay a prev.py strip of N cells as a grid of COLS columns (default 3), each cell trimmed to the figures."""
import sys
import numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); n = int(sys.argv[2]); out = sys.argv[3]; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 3
w = im.width // n; cells = [im.crop((i * w, 0, (i + 1) * w, im.height)) for i in range(n)]
a = [np.asarray(c).astype(int) for c in cells]; bg = np.array([223, 230, 216])
xs, ys = [], []
for c in a:
    m = (np.abs(c - bg).sum(2) > 40); m[:, :40] = False
    yy, xx = np.nonzero(m)
    if len(xx): xs += [xx.min(), xx.max()]; ys += [yy.min(), yy.max()]
x0, x1, y0, y1 = max(0, min(xs) - 10), min(w, max(xs) + 10), max(0, min(ys) - 10), min(im.height, max(ys) + 10)
cells = [c.crop((x0, y0, x1, y1)) for c in cells]
for i, c in enumerate(cells):
    from PIL import ImageDraw
    d = ImageDraw.Draw(c); lab = Image.open(sys.argv[1]).convert('RGB').crop((i * w, 0, i * w + 60, 30)); c.paste(lab, (0, 0))
cw, ch = cells[0].size; rows = (n + cols - 1) // cols; S = Image.new('RGB', (cw * cols, ch * rows), 'white')
for i, c in enumerate(cells): S.paste(c, ((i % cols) * cw, (i // cols) * ch))
S.save(out); print(S.size)
