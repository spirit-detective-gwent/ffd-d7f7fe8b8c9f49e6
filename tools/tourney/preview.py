"""preview: base vs repaint (fig + map), 2x. usage: preview.py out.png [pre ...]"""
import sys, os
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from recolor import apply
import specs, importlib
from build import src
out = sys.argv[1]; only = sys.argv[2:]
S = dict(specs.SPECS); S.update(getattr(specs, 'AMB', {}))
items = [(k, v) for k, v in S.items() if not only or k in only]
im = Image.new('RGB', (len(items) * 260, 420), (70, 70, 80)); d = ImageDraw.Draw(im)
for i, (pre, (base, rules)) in enumerate(items):
    f0 = src(base, 'fig'); f1, meds = apply(f0, 'fig', [dict(r) for r in rules])
    m1, _ = apply(src(base, 'map'), 'map', [dict(r) for r in rules], dict(meds))
    for j, q in enumerate((f0, f1)):
        q2 = q.resize((q.width * 2 // 2 * 1, q.height)); im.paste(q, (i * 260 + j * 126, 10), q)
    m1.thumbnail((120, 200)); im.paste(m1, (i * 260 + 70, 210), m1)
    d.text((i * 260 + 4, 404), pre, fill=(255, 255, 0))
im = im.resize((im.width, im.height)); im.save(out); print(out)
