#!/usr/bin/env python3
"""sheet.py CLIPDIR OUT.png [N] [COLS]: contact sheet of a capture: N frames evenly from the strike to the end, cropped to the action box
(union of pixels that change vs the pre-strike frame, below the HUD), labelled with the frame number. BOX=x0,y0,x1,y1 forces the crop."""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from crop import boxes, trim
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 16; COLS = int(sys.argv[4]) if len(sys.argv) > 4 else 8
L = json.load(open(os.path.join(d, 'log.json'))); st = L.get('strike', 12); n = L['frames']
fr = lambda i: np.asarray(Image.open(os.path.join(d, 'f%04d.png' % i)).convert('RGB')).astype(int)
BX = boxes(L)
n = trim(L, float(os.environ.get('TAILS', '0.3'))) + 1; idx = [int(st + (n - 1 - st) * k / (N - 1)) for k in range(N)] if not os.environ.get('IDX') else [int(v) for v in os.environ['IDX'].split(',')]
ims = []
for i in idx:
    im = Image.open(os.path.join(d, 'f%04d.png' % i)).convert('RGB').crop(BX[i]).resize((320, 246), Image.LANCZOS)
    ImageDraw.Draw(im).text((4, 4), str(i), fill=(200, 0, 0)); ims.append(im)
W, Hh = ims[0].size; rows = (len(ims) + COLS - 1) // COLS; S = Image.new('RGB', (W * COLS, Hh * rows), (255, 255, 255))
for k, im in enumerate(ims): S.paste(im, ((k % COLS) * W, (k // COLS) * Hh))
S.save(out); print('frames', idx)
