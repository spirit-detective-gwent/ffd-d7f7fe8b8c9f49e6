"""v6568-hhch2: bake world/<pre>_{walk,idle,map,fig}.webp from SPECS. Usage: build.py [pre ...] (run from anywhere)."""
import sys, os
from pathlib import Path
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from recolor import apply
from specs import SPECS
R = Path(__file__).resolve().parents[2]; WLD = R / 'world'; EXT = Path('/workspace/fff-testenv/work/hhch2_work/ext')
def src(base, kind):
    for f in (WLD / f'{base}_{kind}.webp', EXT / f'{base}_{kind}.webp'):
        if f.exists(): return Image.open(f).convert('RGBA')
    raise FileNotFoundError(base + '_' + kind)
only = sys.argv[1:]
for pre, (base, rules) in SPECS.items():
    if only and pre not in only: continue
    rules = [dict(r) for r in rules]
    fig, meds = apply(src(base, 'fig'), 'fig', rules)
    fig.save(WLD / f'{pre}_fig.webp', 'WEBP', quality=92, method=6)
    for kind in ['walk', 'idle', 'map']:
        im, _ = apply(src(base, kind), kind, rules, dict(meds))
        im.save(WLD / f'{pre}_{kind}.webp', 'WEBP', quality=92, method=6)
    print(pre, '<-', base, 'ok')
