#!/usr/bin/env python3
"""contact.py <dir> <out_prefix> : review sheets of the baked files in <dir> (walk/idle per look, figs, act, clips) on a grey ground."""
import sys, os
from PIL import Image
D, O = sys.argv[1], sys.argv[2]
def L(n): return Image.open(os.path.join(D, n + '.webp')).convert('RGBA')
def on(bg, im, xy): bg.alpha_composite(im, xy)
for lk in ('N1', 'N2'):
    w, i = L(f'c2_suit{lk}_walk'), L(f'c2_suit{lk}_idle')
    W = Image.new('RGBA', (w.width + i.width, w.height), (120, 120, 135, 255)); on(W, w, (0, 0)); on(W, i, (w.width, 0)); W.convert('RGB').save(f'{O}_walk_{lk}.png')
    a = L(f'c2x_act_suit{lk}'); h = L(f'c2_suit{lk}_hurt'); kn = L(f'c2_suit{lk}_kn')
    A = Image.new('RGBA', (a.width + h.width + kn.width, a.height), (120, 120, 135, 255)); on(A, a, (0, 0)); on(A, h, (a.width, 0)); on(A, kn, (a.width + h.width, 0)); A.convert('RGB').save(f'{O}_act_{lk}.png')
X = Image.new('RGBA', (1500, 600), (120, 120, 135, 255)); x = 0
for lk in ('N1', 'N2'):
    for n in ('fig', 'fig_hurt'):
        on(X, L(f'c2_suit{lk}_{n}'), (x, 0)); x += 128
    on(X, L(f'c2_suit{lk}_fig_down'), (x, 0)); x += 252
    on(X, L(f'c2_suit{lk}_map'), (x, 0)); x += 104
y = 260
for lk in ('N1', 'N2'):
    c = L(f'c2_suit{lk}_clip_hook'); on(X, c, (0, y)); s = L(f'c2_suit{lk}_clip_shell'); on(X, s, (c.width, y)) if c.width + s.width <= 1500 else None; y += 0
    break
X2 = Image.new('RGBA', (850 * 2, 192 * 4), (120, 120, 135, 255)); y = 0
for lk in ('N1', 'N2'):
    on(X2, L(f'c2_suit{lk}_clip_hook'), (0, y)); on(X2, L(f'c2_suit{lk}_clip_shell'), (850, y)); y += 192
    lie = L(f'c2_suit{lk}_lie'); on(X2, lie, (0, y)); y += 192
X.crop((0, 0, x, 256)).convert('RGB').save(f'{O}_figs.png'); X2.convert('RGB').save(f'{O}_clips.png')
print('ok')
