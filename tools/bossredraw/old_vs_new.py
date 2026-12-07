#!/workspace/pwenv/bin/python3
"""old_vs_new.py <name> <oldpre> <newpre> <bsp> <out.png> : old (left block) vs new (right block): front idle/stand, side walk frames 0/2/4/6, back, battle fig / hurt / down, strike w/c.
oldpre/newpre are file prefixes (old art extracted to /workspace/boss-redraw/old, new from this tree's world/)."""
import sys, os
from PIL import Image, ImageDraw
name, OP, NP, BSP, OUT = sys.argv[1:6]
OLD = os.environ.get('OLDDIR', '/workspace/boss-redraw/old'); NEW = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'world')
BG = (128, 133, 145, 255)
def L(d, n):
    for suf in ['', '__L4582', '_cel51']:
        p = os.path.join(d, n.replace('.webp', suf + '.webp'))
        if os.path.exists(p): return Image.open(p).convert('RGBA')
def cell(im, c, r): return im.crop((c * 208, r * 272, c * 208 + 208, r * 272 + 272))
def block(d, pre, bsp_old):
    walk = L(d, pre + 'walk.webp'); idle = L(d, pre + 'idle.webp') or walk
    ic = cell(idle, 0, 0) if idle.width > 832 or idle is walk else cell(idle, 0, 0)
    tiles = [ic] + [cell(walk, c, 2) for c in (0, 2, 4, 6)] + [cell(walk, 0, 3)]
    row1 = Image.new('RGBA', (208 * len(tiles), 272), BG)
    for i, t in enumerate(tiles): row1.alpha_composite(t, (i * 208, 0))
    figs = [x for x in [L(d, n) for n in [pre + 'fig.webp', pre + 'fig_hurt.webp', pre + 'fig_down.webp', ('bsp_%s_w.webp' % BSP), ('bsp_%s_c.webp' % BSP)]] if x is not None]
    row2 = Image.new('RGBA', (sum(f.width for f in figs) + 4 * len(figs), 224), BG); x = 0
    for f in figs: f = f.crop((0, 0, f.width, min(f.height, 224))); row2.alpha_composite(f, (x, 224 - f.height)); x += f.width + 4
    W = max(row1.width, row2.width); c = Image.new('RGBA', (W, 272 + 224 + 6), BG); c.alpha_composite(row1, (0, 0)); c.alpha_composite(row2, (0, 278)); return c
o = block(OLD, OP, BSP)
n = block(NEW, NP, BSP)
# old strike poses live under the old name in /old (extracted before editing)
W = o.width + n.width + 30; H = o.height + 30
c = Image.new('RGBA', (W, H), (40, 40, 50, 255)); d = ImageDraw.Draw(c)
d.text((6, 4), f'OLD {name}', fill=(255, 255, 255, 255)); d.text((o.width + 36, 4), f'NEW {name}', fill=(255, 255, 255, 255))
c.alpha_composite(o, (0, 24)); c.alpha_composite(n, (o.width + 30, 24)); c.convert('RGB').save(OUT); print(OUT, c.size)
