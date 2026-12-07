#!/workspace/pwenv/bin/python3
"""contact.py <dir> <prefix> <bspname> <out.png> [scale]: review sheet of a baked boss: walk + run + idle sheets, then the battle row (fig, hurt, down, strike w/c, map) at 2x."""
import sys, os
from PIL import Image
d, pre, bsp, out = sys.argv[1:5]; S = float(sys.argv[5]) if len(sys.argv) > 5 else 0.5
BG = (120, 125, 135, 255)
def ld(n):
    p = os.path.join(d, n); return Image.open(p).convert('RGBA') if os.path.exists(p) else None
def flat(im, s):
    bg = Image.new('RGBA', im.size, BG); bg.alpha_composite(im); return bg.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
tops = [flat(x, S) for x in [ld(pre + 'walk.webp'), ld(pre + 'run.webp')] if x]
mids = [flat(x, S) for x in [ld(pre + 'idle.webp'), ld(pre + 'swag.webp'), ld(pre + 'hurt.webp'), ld(pre + 'kn.webp'), ld(pre + 'down.webp')] if x]
bot = [flat(x, 2 * S * 1.6) for x in [ld(pre + 'fig.webp'), ld(pre + 'fig_hurt.webp'), ld(pre + 'fig_down.webp'), ld('bsp_%s_w.webp' % bsp), ld('bsp_%s_c.webp' % bsp), ld(pre + 'map.webp'), ld(pre + 'lie.webp')] if x]
rows = [tops, mids, bot]
W = max(sum(i.width + 6 for i in r) for r in rows); H = sum(max(i.height for i in r) + 6 for r in rows)
c = Image.new('RGBA', (W, H), (60, 62, 70, 255)); y = 0
for r in rows:
    x = 0
    for i in r: c.alpha_composite(i, (x, y)); x += i.width + 6
    y += max(i.height for i in r) + 6
c.save(out); print(out, c.size)
