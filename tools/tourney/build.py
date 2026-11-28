"""v6568-tourney: bake world/<pre>_{walk,idle,map,fig}.webp from specs.SPECS (key characters) and specs.AMB (ambient customers, map+fig only).
Usage: build.py [pre ...]  (bases come from world/ or, for sheets only inlined in index.html, from tools/tourney/ext/)."""
import sys, os
from pathlib import Path
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from recolor import apply
R = Path(__file__).resolve().parents[2]; WLD = R / 'world'; EXT = Path(__file__).resolve().parent / 'ext'
def src(base, kind):
    for f in (WLD / f'{base}_{kind}.webp', EXT / f'{base}_{kind}.webp'):
        if f.exists(): return Image.open(f).convert('RGBA')
    raise FileNotFoundError(base + '_' + kind)
def bake(pre, base, rules, kinds):
    rules = [dict(r) for r in rules]
    fig, meds = apply(src(base, 'fig'), 'fig', rules)
    fig.save(WLD / f'{pre}_fig.webp', 'WEBP', quality=92, method=6)
    for kind in kinds:
        im, _ = apply(src(base, kind), kind, rules, dict(meds))
        im.save(WLD / f'{pre}_{kind}.webp', 'WEBP', quality=92, method=6)
    print(pre, '<-', base, 'ok')
if __name__ == '__main__':
    from specs import SPECS, AMB
    only = sys.argv[1:]
    for pre, (base, rules) in SPECS.items():
        if not only or pre in only: bake(pre, base, rules, ['walk', 'idle', 'map'])
    for pre, (base, rules) in AMB.items():
        if not only or pre in only: bake(pre, base, rules, ['map'])
