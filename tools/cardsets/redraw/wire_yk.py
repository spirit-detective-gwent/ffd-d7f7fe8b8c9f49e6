#!/usr/bin/env python3
"""Wire the Yankii uniform set as cb_<who>_yankii_<base> keys: webp files in cbsets/ plus IMG entries
(URL strings, like roster/ keys) inserted at the head of window.ASSETS.img. Idempotent."""
import re, sys, io
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
from PIL import Image
CS = Path(sys.argv[1] if len(sys.argv) > 1 else _FFD); YK = Path('/workspace/fff-testenv/work/redraw/out/yk')
(CS/'cbsets').mkdir(exist_ok=True)
s = open(CS/'index.html').read()
s = re.sub(r'"cb_(?:ryo|aoi)_yankii_[a-z0-9_]+":"cbsets/[^"]+",', '', s)
ent = []; tot = 0
for f in sorted(YK.glob('cb_*_yankii_*.png')):
    k = f.stem; im = Image.open(f).convert('RGBA'); out = CS/'cbsets'/f'{k}.webp'
    im.save(out, 'WEBP', quality=88, method=4); tot += out.stat().st_size
    ent.append(f'"{k}":"cbsets/{k}.webp?v=rd6568",')
H = 'window.ASSETS={"img":{'; assert s.count(H) == 1
s = s.replace(H, H + ''.join(ent)); open(CS/'index.html', 'w').write(s)
print(len(ent), 'keys', tot, 'bytes in cbsets/')
