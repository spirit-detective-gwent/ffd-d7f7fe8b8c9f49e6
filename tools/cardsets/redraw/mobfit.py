#!/usr/bin/env python3
"""Phone (mob) sheets for Aoi's big board clips. CLIPS[id].mob carries its own small inline sheet that
viewOf() uses whenever the page is not pc-desk, i.e. on every phone. The per-clip transform
old-full-frame -> old-mob-frame (median alpha-box scale + median bottom-centre offset) is measured on the
live art and applied unchanged to the redrawn full frames, so placement/scale on the phone board match.
usage: mobfit.py <full_sheet.png> <clip> <out.png>    (old frames: redraw/frames + game_old inline mob)"""
import sys, re, io, base64, json
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
import numpy as np
from PIL import Image
R = Path('/workspace/fff-testenv/work/redraw')
META = json.load(open(R/'frames/meta.json'))
_OLD = None
def old_mob(clip):
    global _OLD
    if _OLD is None: _OLD = open(R/'game_old/index.html').read()
    s = _OLD; i = s.find('"%s":{' % clip); j = s.find('"mob":', i); k = s.find('"sheet":"data:', j)
    m = re.compile(r'"sheet":"data:image/\w+;base64,([^"]+)"').match(s, k)
    blk = s[j:k]; w = int(re.search(r'"w":(\d+)', blk).group(1)); h = int(re.search(r'"h":(\d+)', blk).group(1))
    return Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA'), w, h
def frames_of(sheet, w, h, n, cols):
    return [sheet.crop(((i % cols) * w, (i // cols) * h, (i % cols + 1) * w, (i // cols + 1) * h)) for i in range(n)]
def box(im):
    a = np.array(im)[:, :, 3] > 40; ys, xs = np.where(a)
    if len(xs) < 10: return None
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def transform(clip):
    m = META[clip]; ms, mw, mh = old_mob(clip)
    of = [Image.open(R/'frames'/f'{clip}_{i}.png').convert('RGBA') for i in range(m['n'])]
    mf = frames_of(ms, mw, mh, m['n'], ms.width // mw)
    S, X, Y = [], [], []
    for a, b in zip(of, mf):
        ba, bb = box(a), box(b)
        if not ba or not bb: continue
        S.append((bb[3] - bb[1]) / (ba[3] - ba[1]))
    s = float(np.median(S))
    for a, b in zip(of, mf):
        ba, bb = box(a), box(b)
        if not ba or not bb: continue
        X.append((bb[0] + bb[2]) / 2 - (ba[0] + ba[2]) / 2 * s); Y.append(bb[3] - ba[3] * s)
    return s, float(np.median(X)), float(np.median(Y)), mw, mh, ms.width // mw, ms.size
def build(full, clip, out):
    m = META[clip]; s, dx, dy, mw, mh, mcols, msize = transform(clip)
    nf = frames_of(full, m['w'], m['h'], m['n'], m['cols'])
    sheet = Image.new('RGBA', msize, (0, 0, 0, 0))
    for i, f in enumerate(nf):
        c = f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.LANCZOS)
        tmp = Image.new('RGBA', (mw + 2 * c.width, mh + 2 * c.height), (0, 0, 0, 0))
        tmp.alpha_composite(c, (round(dx) + c.width, round(dy) + c.height))
        sheet.alpha_composite(tmp.crop((c.width, c.height, c.width + mw, c.height + mh)), ((i % mcols) * mw, (i // mcols) * mh))
    sheet.save(out); return s, dx, dy, msize
if __name__ == '__main__':
    print(build(Image.open(sys.argv[1]).convert('RGBA'), sys.argv[2], sys.argv[3]))
