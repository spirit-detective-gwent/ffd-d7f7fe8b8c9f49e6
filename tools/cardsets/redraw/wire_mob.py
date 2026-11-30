#!/usr/bin/env python3
"""Replace the inline phone (mob) sheets of Aoi's 7 board clips with the redraw (out/mob/<clip>.png, from
mobfit.py). Same pixel size; webp within ~+10% of the old bytes, else q72 (soft alpha edges cost ~2x the old bytes). Idempotent (matches by clip block)."""
import re, io, base64, sys
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
from PIL import Image
CS = Path(sys.argv[1] if len(sys.argv) > 1 else _FFD); M = Path('/workspace/fff-testenv/work/redraw/out/mob')
s = open(CS/'index.html').read(); n0 = len(s)
for c in ['aoi_rising', 'aoi_kata', 'aoi_counter', 'aoi_flurry', 'aoi_heal', 'aoi_back', 'aoi_slash']:
    i = s.find('"%s":{' % c); j = s.find('"mob":', i); assert 0 < j - i < 1000, (c, j - i)
    k = s.find('"sheet":"data:image/', j); assert 0 < k - j < 1000, (c, k - j)
    m = re.compile(r'"sheet":"data:image/(\w+);base64,([A-Za-z0-9+/=]+)"').match(s, k)
    old = Image.open(io.BytesIO(base64.b64decode(m.group(2)))); im = Image.open(M/f'{c}.png').convert('RGBA')
    assert old.size == im.size, (c, old.size, im.size)
    for q in (92, 90, 88, 85, 82, 80, 76, 72):
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=4); d = base64.b64encode(b.getvalue()).decode()
        if len(d) <= len(m.group(2)) * 1.10: break
    s = s[:m.start()] + '"sheet":"data:image/webp;base64,' + d + '"' + s[m.end():]
    print(c, old.size, len(m.group(2)), '->', len(d), 'q', q)
open(CS/'index.html', 'w').write(s); print('delta', len(s) - n0)
