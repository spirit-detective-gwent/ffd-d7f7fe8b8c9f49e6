#!/usr/bin/env python3
"""v6568-challengers: bake each handheld challenger's OWN overworld sheets (world/hc_<id>_{walk,idle,map,fig}.webp).
Handmade repaint of an existing cel sheet (tools/challengers/recolor.py) + hand-drawn overlays (tools/challengers/overlays.py),
same grids as the base so the base's frame counts carry over (the nqOwnLook pattern).
Usage: python3 tools/challengers/build.py [id ...]   (run from anywhere; reads bases from index.html's inlined sheets or world/)"""
import sys, os, json, base64
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from recolor import apply
import overlays
import smooth
R = HERE.parents[1]; WLD = R / 'world'; EXT = Path(os.environ.get('HC_EXT', '/tmp/hc_ext'))
def ensure_ext():
    EXT.mkdir(parents=True, exist_ok=True)
    if (EXT / '.done').exists(): return
    L = [l for l in open(R / 'index.html', encoding='utf8') if l.startswith('window.ASSETS=')][0]
    A, _ = json.JSONDecoder().raw_decode(L[len('window.ASSETS='):].rstrip().rstrip(';'))
    for k, v in A['img'].items():
        if v.startswith('data:'): (EXT / f'{k}.webp').write_bytes(base64.b64decode(v.split(',', 1)[1]))
    (EXT / '.done').write_text('1')
# stable keys the tourney branch already reads for Kurosawa 'Rewind' Jun (CAST.jun.pre = tn_junY): same filenames, new art
OUT = {'jun': 'tn_junY'}
def src(base, kind):
    for f in (WLD / f'{base}_{kind}.webp', EXT / f'{base}_{kind}.webp'):
        if f.exists(): return Image.open(f).convert('RGBA')
    raise FileNotFoundError(base + '_' + kind)
def bake(cid, base, rules, kinds=('walk', 'idle', 'map', 'fig')):
    ensure_ext()
    fig, meds = apply(src(base, 'fig'), 'fig', [dict(r) for r in rules])
    done = {'fig': fig}
    for kind in kinds:
        if kind == 'fig': continue
        done[kind], _ = apply(src(base, kind), kind, [dict(r) for r in rules], dict(meds))
    for kind, im in done.items():
        im = smooth.clean(overlays.paint(cid, kind, im), kind)
        im.save(WLD / f'{OUT.get(cid, "hc_" + cid)}_{kind}.webp', 'WEBP', quality=92, method=6)
    print(OUT.get(cid, 'hc_' + cid), '<-', base, 'ok')
if __name__ == '__main__':
    from specs import SPECS
    only = sys.argv[1:]
    for cid, (base, rules) in SPECS.items():
        if not only or cid in only: bake(cid, base, rules)
