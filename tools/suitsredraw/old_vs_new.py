#!/usr/bin/env python3
"""old_vs_new.py <old_world_dir> <new_world_dir> <out.png> : old (K1/K2) vs new (N1/N2) side by side: map stand, walk (front, side, back), battle stance / hit / KO."""
import sys, os
from PIL import Image, ImageDraw
O, N, OUT = sys.argv[1:4]
def L(d, n): return Image.open(os.path.join(d, n + '.webp')).convert('RGBA')
def cell(d, n, c, r, cw=208, ch=272): return L(d, n).crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
BG = (118, 118, 134, 255)
def col(d, pre, k):
    parts = [cell(d, f'{pre}_walk', 0, 0), cell(d, f'{pre}_walk', 2, 1), cell(d, f'{pre}_walk', 0, 3)]
    row1 = Image.new('RGBA', (208 * 3, 272), BG)
    for i, p in enumerate(parts): row1.alpha_composite(p, (i * 208, 0))
    row2 = Image.new('RGBA', (124 * 2 + 248 + 99, 256), BG); x = 0
    for n in ('fig', 'fig_hurt'): row2.alpha_composite(L(d, f'{pre}_{n}'), (x, 0)); x += 124
    row2.alpha_composite(L(d, f'{pre}_fig_down'), (x, 0)); x += 248; row2.alpha_composite(L(d, f'{pre}_map'), (x, 0))
    return row1, row2
W = 208 * 3 + 12 + 124 * 2 + 248 + 99
blocks = []
LOOKSET = {'A': ('c2_suitK1', 'c2_suitN1', 'THE SUIT (look A)'), 'B': ('c2_suitK2', 'c2_suitN2', 'KITSUNE RUNNER (look B)'), 'C': ('bouncerK', 'bouncerN', 'BLACK-SUIT BOUNCER'), 'D': ('ck_dealerK', 'ck_dealerN', 'CLUB DEALER / BARTENDER')}
if len(sys.argv) > 4: LOOKSET = {k: v for k, v in LOOKSET.items() if k in sys.argv[4]}
for lk, (po, pn, title) in LOOKSET.items():
    for d, pre, tag in ((O, po, 'OLD'), (N, pn, 'NEW')):
        r1, r2 = col(d, pre, tag); im = Image.new('RGBA', (W, 272 + 256 + 26), BG); ImageDraw.Draw(im).text((8, 6), f'{title}: {tag}', fill=(255, 255, 255, 255))
        im.alpha_composite(r1, (0, 22)); im.alpha_composite(r2, (0, 22 + 272)); blocks.append(im)
H = sum(b.height for b in blocks)
OUTIM = Image.new('RGBA', (W, H), BG); y = 0
for b in blocks: OUTIM.alpha_composite(b, (0, y)); y += b.height
OUTIM.convert('RGB').save(OUT); print(OUT, OUTIM.size)
