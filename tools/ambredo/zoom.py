#!/usr/bin/env python3
"""zoom.py CLIPDIR OUT.png F1,F2,... [SCALE]: the close-up box of each frame at SCALE x (nearest), side by side, frame numbers on top."""
import sys, os, json
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from crop import boxes
d, out, fr = sys.argv[1], sys.argv[2], [int(v) for v in sys.argv[3].split(',')]; S = float(sys.argv[4]) if len(sys.argv) > 4 else 3
L = json.load(open(os.path.join(d, 'log.json'))); BX = boxes(L); ims = []
for i in fr:
    off = L['frames'] - len(L['bbs']); bb = L['bbs'][i - off] if 0 <= i - off < len(L['bbs']) else None; b = BX[i]
    if bb and bb[4] == 2: m = 6; b = (int(bb[0] - m), int(min(bb[1], bb[1] + bb[3] - 60) - m), int(bb[0] + bb[2] + m), int(bb[1] + bb[3] + m))
    im = Image.open(os.path.join(d, 'f%04d.png' % i)).convert('RGB').crop(b); hh = int(110 * S); im = im.resize((max(1, int(im.width * hh / im.height)), hh), Image.NEAREST)
    ImageDraw.Draw(im).text((4, 4), str(i), fill=(220, 0, 0)); ims.append(im)
W = sum(m.width for m in ims); H = max(m.height for m in ims); C = Image.new('RGB', (W, H), 'white'); x = 0
for m in ims: C.paste(m, (x, 0)); x += m.width
C.save(out)
