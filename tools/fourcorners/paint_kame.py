#!/usr/bin/env python3
"""Kame-jii (the old noodle-stall man on Nails' block) - handmade in-engine cel sheets + cart prop.

Code-painted with PIL (never GenerateImage / art/_unused_generated_DO_NOT_USE). Same cel conventions as
tools/oldwoman/paint_tome.py (Tome-baa): ink outline, flat fills, one shadow tone, painted at 4x and downscaled.
He is his own figure: small, stooped, bald crown with white side hair and a white moustache, a twisted white
hachimaki, an indigo samue jacket with rolled sleeves, a long beige maekake apron, charcoal trousers, white tabi
and wooden geta. Full body in every frame (head to geta), nothing cut off.

Sheets (cell 208x272, content 192x256 at (8,8); rows = down, left, right, up):
  fc_kameY_idle   4x4  stand, breathing (recovered / normal)
  fc_kameY_walk   8x4  short shuffle
  fc_kameY_map    88x256 front stand;  fc_kameY_fig 124x192 front (recovered portrait)
  fc_kamePY_idle  4x4  POINT pose (arm out, finger, purple eyes) for down/left/right; up row = turned to the wall, head bowed
  fc_kamePY_map / fc_kamePY_fig  the turned/pointing portrait (purple eyes)
  fc_kame_cart_off / fc_kame_cart_on  the yatai noodle cart, lantern dark / lit (240x232)
"""
import math, os, sys
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(os.environ.get('KAME_OUT', str(Path(__file__).resolve().parents[2] / 'world')))
PREV = Path(os.environ.get('KAME_PREV', '/workspace/four-corners/art_preview'))
SCALE = 4
INK = (40, 32, 30, 255)
SKIN, SKIN_S, SKIN_H = (226, 186, 152, 255), (198, 152, 118, 255), (240, 208, 178, 255)
HAIR, HAIR_S = (238, 236, 230, 255), (196, 192, 186, 255)
TOWEL, TOWEL_S = (248, 246, 240, 255), (206, 202, 194, 255)
JKT, JKT_S, JKT_H = (52, 70, 112, 255), (36, 50, 84, 255), (72, 92, 138, 255)
UNDER = (232, 226, 212, 255)
APR, APR_S = (196, 170, 128, 255), (166, 140, 100, 255)
TROU, TROU_S = (70, 66, 70, 255), (50, 47, 52, 255)
TABI = (240, 238, 232, 255)
GETA, GETA_S = (150, 108, 70, 255), (112, 78, 48, 255)
HANAO = (168, 46, 48, 255)
EYE_P, EYE_PG = (214, 120, 255, 255), (170, 80, 230, 160)
BROW = (226, 224, 218, 255)
MOUTH = (128, 74, 66, 255)


def blank(w, h): return Image.new('RGBA', (w, h), (0, 0, 0, 0))
def S(v): return int(round(v * SCALE))
def ell(d, b, fill, ink=INK, w=2.2):
    x0, y0, x1, y1 = b; b = [S(min(x0, x1)), S(min(y0, y1)), S(max(x0, x1)), S(max(y0, y1))]
    if fill: d.ellipse(b, fill=fill)
    if ink and w: d.ellipse(b, outline=ink, width=S(w))
def poly(d, pts, fill, ink=INK, w=2.2):
    p = [(S(x), S(y)) for x, y in pts]
    if fill: d.polygon(p, fill=fill)
    if ink and w: d.line(p + [p[0]], fill=ink, width=S(w), joint='curve')
def ln(d, pts, col=INK, w=2.0): d.line([(S(x), S(y)) for x, y in pts], fill=col, width=S(w), joint='curve')
def rr(d, b, r, fill, ink=INK, w=2.0):
    x0, y0, x1, y1 = b; d.rounded_rectangle([S(min(x0, x1)), S(min(y0, y1)), S(max(x0, x1)), S(max(y0, y1))], radius=S(r), fill=fill, outline=ink if (ink and w) else None, width=S(w) if (ink and w) else 0)
def down(im, w, h): return im.resize((w, h), Image.Resampling.LANCZOS)


def limb(d, a, b, wa, wb, fill, ink=INK):
    """a tapered limb segment a->b as a polygon (wa/wb = half widths)."""
    ax, ay = a; bx, by = b; dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
    poly(d, [(ax + nx * wa, ay + ny * wa), (bx + nx * wb, by + ny * wb), (bx - nx * wb, by - ny * wb), (ax - nx * wa, ay - ny * wa)], fill, ink, 2.0)


def geta(d, x, y, facing, lift=0):
    y -= lift
    if facing == 0 or facing == 3:
        rr(d, [x - 7, y - 6, x + 7, y + 1], 2, TABI, INK, 1.6)
        rr(d, [x - 9, y + 1, x + 9, y + 5], 1.5, GETA, INK, 1.8)
        rr(d, [x - 7, y + 5, x - 3, y + 8], 0.5, GETA_S, INK, 1.2); rr(d, [x + 3, y + 5, x + 7, y + 8], 0.5, GETA_S, INK, 1.2)
        if facing == 0: ln(d, [(x - 4, y - 1), (x, y - 5), (x + 4, y - 1)], HANAO, 1.6)
    else:
        sg = -1 if facing == 1 else 1
        poly(d, [(x - 6, y - 7), (x + 6, y - 7), (x + 6 + sg * 4, y + 1), (x - 6, y + 1)], TABI, INK, 1.6)
        rr(d, [x - 10, y + 1, x + 11, y + 5], 1.5, GETA, INK, 1.8)
        rr(d, [x - 8, y + 5, x - 4, y + 8], 0.5, GETA_S, INK, 1.2); rr(d, [x + 4, y + 5, x + 8, y + 8], 0.5, GETA_S, INK, 1.2)
        ln(d, [(x + sg * 2, y - 2), (x + sg * 7, y - 5)], HANAO, 1.6)


def legs(d, ox, hip_y, gy, facing, sl, sr, lift_l, lift_r):
    ank = gy - 12
    if facing in (0, 3):
        for side, st, lf in ((-1, sl, lift_l), (1, sr, lift_r)):
            hx = ox + side * 9
            fx = ox + side * 9
            poly(d, [(hx - 10, hip_y), (hx + 10, hip_y), (fx + 7, ank - lf), (fx - 7, ank - lf)], TROU, INK, 2.0)
            ln(d, [(fx + side * -2, hip_y + 30), (fx + side * -1, ank - lf - 4)], TROU_S, 1.6)
        for side, lf in ((-1, lift_l), (1, lift_r)):
            geta(d, ox + side * 9, gy - 6, facing, lf)
    else:
        sg = -1 if facing == 1 else 1
        # far leg first (darker), then near
        for st, lf, col in ((sr, lift_r, TROU_S), (sl, lift_l, TROU)):
            fx = ox + st
            poly(d, [(ox - 10, hip_y), (ox + 10, hip_y), (fx + 7, ank - lf), (fx - 7, ank - lf)], col, INK, 2.0)
            geta(d, fx + sg * 1, gy - 6, facing, lf)


def jacket(d, ox, sh_y, hem_y, facing, hunch):
    if facing == 0:
        poly(d, [(ox - 25, sh_y + 4), (ox - 12, sh_y - 2), (ox + 12, sh_y - 2), (ox + 25, sh_y + 4), (ox + 27, hem_y), (ox - 27, hem_y)], JKT, INK, 2.4)
        poly(d, [(ox - 25, sh_y + 4), (ox - 16, sh_y + 2), (ox - 20, hem_y), (ox - 27, hem_y)], JKT_S, None, 0)
        # crossed collar (left over right) with the undershirt V
        poly(d, [(ox - 9, sh_y - 1), (ox + 9, sh_y - 1), (ox, sh_y + 20)], UNDER, INK, 1.8)
        ln(d, [(ox - 11, sh_y - 2), (ox + 6, sh_y + 30), (ox + 8, hem_y - 8)], INK, 2.0)
        ln(d, [(ox + 11, sh_y - 2), (ox + 2, sh_y + 16)], INK, 2.0)
        ln(d, [(ox - 9, sh_y), (ox + 4, sh_y + 26)], JKT_H, 1.6)
    elif facing == 3:
        poly(d, [(ox - 26, sh_y + 6), (ox - 12, sh_y - 1 + hunch), (ox + 12, sh_y - 1 + hunch), (ox + 26, sh_y + 6), (ox + 27, hem_y), (ox - 27, hem_y)], JKT, INK, 2.4)
        ln(d, [(ox, sh_y + 2 + hunch), (ox, hem_y - 2)], JKT_S, 1.8)
        # CH2ARR v1: a pale round crest (a noodle bowl) between the shoulder blades: unmistakably the back
        ell(d, [ox - 13, sh_y + 12 + hunch, ox + 13, sh_y + 38 + hunch], TOWEL, INK, 1.8)
        poly(d, [(ox - 8, sh_y + 27 + hunch), (ox + 8, sh_y + 27 + hunch), (ox + 5, sh_y + 33 + hunch), (ox - 5, sh_y + 33 + hunch)], (60, 52, 56, 255), INK, 1.2)
        ln(d, [(ox - 3, sh_y + 17 + hunch), (ox - 2, sh_y + 26 + hunch)], INK, 1.2); ln(d, [(ox + 3, sh_y + 17 + hunch), (ox + 2, sh_y + 26 + hunch)], INK, 1.2)
        poly(d, [(ox + 18, sh_y + 6), (ox + 26, sh_y + 6), (ox + 27, hem_y), (ox + 20, hem_y)], JKT_S, None, 0)
    else:
        sg = -1 if facing == 1 else 1
        poly(d, [(ox - 15 + sg * 4, sh_y), (ox + 15 + sg * 4, sh_y), (ox + 18 + sg * 1, hem_y), (ox - 18 + sg * 1, hem_y)], JKT, INK, 2.4)
        poly(d, [(ox - sg * 15 + sg * 4, sh_y), (ox - sg * 9, sh_y), (ox - sg * 12, hem_y), (ox - sg * 18, hem_y)], JKT_S, None, 0)
        ln(d, [(ox + sg * 10, sh_y + 1), (ox + sg * 16, sh_y + 30)], INK, 1.8)
        poly(d, [(ox + sg * 8, sh_y), (ox + sg * 14, sh_y), (ox + sg * 13, sh_y + 10)], UNDER, INK, 1.4)


def apron(d, ox, w_y, facing):
    hem = 206
    if facing == 0:
        poly(d, [(ox - 22, w_y), (ox + 22, w_y), (ox + 25, hem), (ox - 25, hem)], APR, INK, 2.2)
        poly(d, [(ox + 14, w_y + 2), (ox + 22, w_y + 2), (ox + 25, hem), (ox + 17, hem)], APR_S, None, 0)
        ln(d, [(ox - 6, w_y + 16), (ox - 8, hem - 4)], APR_S, 1.4); ln(d, [(ox + 7, w_y + 18), (ox + 9, hem - 4)], APR_S, 1.4)
        rr(d, [ox - 26, w_y - 5, ox + 26, w_y + 3], 2, APR_S, INK, 1.8)
    elif facing == 3:
        rr(d, [ox - 27, w_y - 5, ox + 27, w_y + 3], 2, APR_S, INK, 1.8)
        # bow at the back
        poly(d, [(ox, w_y - 1), (ox - 12, w_y - 8), (ox - 12, w_y + 6)], APR, INK, 1.6)
        poly(d, [(ox, w_y - 1), (ox + 12, w_y - 8), (ox + 12, w_y + 6)], APR, INK, 1.6)
        ln(d, [(ox - 2, w_y + 2), (ox - 6, w_y + 26)], APR_S, 3.0); ln(d, [(ox + 2, w_y + 2), (ox + 6, w_y + 24)], APR_S, 3.0)
        ln(d, [(ox - 2, w_y + 2), (ox - 6, w_y + 26)], INK, 1.0)
    else:
        sg = -1 if facing == 1 else 1
        poly(d, [(ox + sg * 2, w_y), (ox + sg * 19, w_y), (ox + sg * 23, hem), (ox + sg * 2, hem)], APR, INK, 2.2)
        rr(d, [ox - 18, w_y - 5, ox + 19, w_y + 3], 2, APR_S, INK, 1.8)
        ln(d, [(ox - sg * 17, w_y), (ox - sg * 22, w_y + 18)], APR_S, 2.6)


def arm(d, sx, sy, mode, side, swing, facing):
    """side: -1 our-left, 1 our-right (front/back); for side views side=1 near arm. mode: hang | point."""
    if mode == 'point':
        if facing == 0:   # arm straight out to our right, angled toward the viewer, finger out
            e = (sx + 22 * side, sy + 10); h = (sx + 44 * side, sy + 12)
        else:
            sg = -1 if facing == 1 else 1; e = (sx + sg * 22, sy + 8); h = (sx + sg * 46, sy + 6)
        limb(d, (sx, sy), e, 8, 7, JKT); limb(d, e, (e[0] + (h[0] - e[0]) * 0.25, e[1] + (h[1] - e[1]) * 0.25), 8, 7.5, JKT_H)
        limb(d, (e[0] + (h[0] - e[0]) * 0.25, e[1] + (h[1] - e[1]) * 0.25), h, 5, 4.4, SKIN)
        dx = 1 if h[0] >= e[0] else -1
        ell(d, [h[0] - 6, h[1] - 5, h[0] + 6, h[1] + 6], SKIN, INK, 1.8)
        limb(d, (h[0] + dx * 3, h[1] - 1), (h[0] + dx * 14, h[1] - 2), 2.2, 1.8, SKIN)  # index finger
        ln(d, [(h[0] - dx * 2, h[1] + 2), (h[0] + dx * 4, h[1] + 3)], SKIN_S, 1.2)
        return
    e = (sx + side * 3 + swing * 0.4, sy + 30); h = (sx + side * 2 + swing, sy + 54)
    limb(d, (sx, sy), e, 8, 7.5, JKT)
    m = (e[0] + (h[0] - e[0]) * 0.2, e[1] + (h[1] - e[1]) * 0.2)
    limb(d, e, m, 8.2, 8, JKT_H)  # rolled cuff
    limb(d, m, h, 5, 4.4, SKIN)
    ell(d, [h[0] - 6, h[1] - 3, h[0] + 6, h[1] + 8], SKIN, INK, 1.8)


def head(d, hx, hy, facing, eyes='norm', bow=0):
    hy += bow
    if facing == 3:
        # CH2ARR v1: a back view that reads as BACK at 70px (Erik: 'he's facing me'): no pale blob under the band (it read as a beard),
        # a bald crown + white hair only over the ears, a long nape, a big knot with two long towel tails hanging down the neck.
        ell(d, [hx - 17, hy - 14, hx + 17, hy + 18], SKIN, INK, 2.3)
        ell(d, [hx - 9, hy - 12, hx - 1, hy - 6], SKIN_H, None, 0)
        # ears + white hair tufts above them (sides only)
        ell(d, [hx - 20, hy + 1, hx - 14, hy + 12], SKIN, INK, 1.6); ell(d, [hx + 14, hy + 1, hx + 20, hy + 12], SKIN, INK, 1.6)
        poly(d, [(hx - 17, hy + 2), (hx - 11, hy + 3), (hx - 11, hy + 12), (hx - 16, hy + 11)], HAIR, INK, 1.4)
        poly(d, [(hx + 17, hy + 2), (hx + 11, hy + 3), (hx + 11, hy + 12), (hx + 16, hy + 11)], HAIR, INK, 1.4)
        # nape shadow + two creases so the bottom of the head is clearly skin, not a face
        ell(d, [hx - 11, hy + 10, hx + 11, hy + 19], SKIN_S, None, 0)
        ln(d, [(hx - 5, hy + 13), (hx - 5, hy + 18)], INK, 1.0); ln(d, [(hx + 5, hy + 13), (hx + 5, hy + 18)], INK, 1.0)
        # hachimaki band all round + a big knot at the centre of the back with two long tails
        rr(d, [hx - 18, hy - 6, hx + 18, hy + 1], 3, TOWEL, INK, 1.8)
        ell(d, [hx - 5, hy - 8, hx + 5, hy + 3], TOWEL, INK, 1.6)
        poly(d, [(hx - 2, hy + 1), (hx - 10, hy + 22), (hx - 5, hy + 24), (hx + 1, hy + 4)], TOWEL_S, INK, 1.4)
        poly(d, [(hx + 2, hy + 1), (hx + 9, hy + 20), (hx + 14, hy + 21), (hx + 5, hy + 4)], TOWEL, INK, 1.4)
        return
    if facing == 0:
        ell(d, [hx - 20, hy + 2, hx - 12, hy + 13], SKIN, INK, 1.6); ell(d, [hx + 12, hy + 2, hx + 20, hy + 13], SKIN, INK, 1.6)
        ell(d, [hx - 16, hy - 14, hx + 16, hy + 22], SKIN, INK, 2.3)
        ell(d, [hx - 9, hy - 12, hx - 1, hy - 7], SKIN_H, None, 0)
        # side hair tufts
        poly(d, [(hx - 16, hy - 2), (hx - 11, hy - 1), (hx - 12, hy + 10), (hx - 17, hy + 8)], HAIR, INK, 1.6)
        poly(d, [(hx + 16, hy - 2), (hx + 11, hy - 1), (hx + 12, hy + 10), (hx + 17, hy + 8)], HAIR, INK, 1.6)
        # hachimaki: twisted band
        rr(d, [hx - 17, hy - 7, hx + 17, hy - 1], 3, TOWEL, INK, 1.8)
        for t in (-11, -4, 3, 10): ln(d, [(hx + t, hy - 6), (hx + t + 3, hy - 2)], TOWEL_S, 1.2)
        # brows (white, bushy, a little stern)
        poly(d, [(hx - 12, hy + 3), (hx - 3, hy + 1), (hx - 3, hy + 4), (hx - 11, hy + 5)], BROW, INK, 1.2)
        poly(d, [(hx + 12, hy + 3), (hx + 3, hy + 1), (hx + 3, hy + 4), (hx + 11, hy + 5)], BROW, INK, 1.2)
        if eyes == 'purple':
            ell(d, [hx - 11, hy + 5, hx - 2, hy + 11], EYE_PG, None, 0); ell(d, [hx + 2, hy + 5, hx + 11, hy + 11], EYE_PG, None, 0)
            ell(d, [hx - 9, hy + 6.5, hx - 4, hy + 10], EYE_P, INK, 1.0); ell(d, [hx + 4, hy + 6.5, hx + 9, hy + 10], EYE_P, INK, 1.0)
        elif eyes == 'blink':
            ln(d, [(hx - 9, hy + 8), (hx - 4, hy + 8)], INK, 1.6); ln(d, [(hx + 4, hy + 8), (hx + 9, hy + 8)], INK, 1.6)
        else:
            ln(d, [(hx - 10, hy + 7), (hx - 3, hy + 7)], INK, 1.4); ln(d, [(hx + 3, hy + 7), (hx + 10, hy + 7)], INK, 1.4)
            ell(d, [hx - 8, hy + 7, hx - 5, hy + 10], INK, None, 0); ell(d, [hx + 5, hy + 7, hx + 8, hy + 10], INK, None, 0)
        ln(d, [(hx - 12, hy + 10), (hx - 10, hy + 12)], SKIN_S, 1.0); ln(d, [(hx + 12, hy + 10), (hx + 10, hy + 12)], SKIN_S, 1.0)
        ln(d, [(hx, hy + 9), (hx - 2, hy + 14), (hx + 1, hy + 15)], SKIN_S, 1.4)
        # white moustache, small mouth
        poly(d, [(hx - 9, hy + 18), (hx - 1, hy + 15), (hx + 1, hy + 15), (hx + 9, hy + 18), (hx + 4, hy + 18.5), (hx, hy + 17), (hx - 4, hy + 18.5)], HAIR, INK, 1.2)
        ln(d, [(hx - 3, hy + 20), (hx + 3, hy + 20)], MOUTH if eyes != 'purple' else INK, 1.3)
        return
    sg = -1 if facing == 1 else 1
    ell(d, [hx - 15, hy - 14, hx + 15, hy + 21], SKIN, INK, 2.3)
    ell(d, [hx - sg * 4 - 5, hy - 12, hx - sg * 4 + 4, hy - 6], SKIN_H, None, 0)
    poly(d, [(hx + sg * 14, hy + 6), (hx + sg * 19, hy + 11), (hx + sg * 14, hy + 13)], SKIN, INK, 1.6)   # nose
    poly(d, [(hx - sg * 15, hy - 2), (hx - sg * 4, hy - 1), (hx - sg * 3, hy + 14), (hx - sg * 14, hy + 13)], HAIR, INK, 1.6)
    ell(d, [hx - sg * 6 - 4, hy + 2, hx - sg * 6 + 4, hy + 12], SKIN, INK, 1.4)
    rr(d, [hx - 16, hy - 7, hx + 15, hy - 1], 3, TOWEL, INK, 1.8)
    ell(d, [hx - sg * 18 - 4, hy - 8, hx - sg * 18 + 4, hy + 1], TOWEL, INK, 1.4)
    poly(d, [(hx - sg * 18, hy - 2), (hx - sg * 25, hy + 9), (hx - sg * 21, hy + 11), (hx - sg * 16, hy)], TOWEL_S, INK, 1.2)
    poly(d, [(hx + sg * 3, hy + 2), (hx + sg * 12, hy + 1), (hx + sg * 12, hy + 4), (hx + sg * 4, hy + 5)], BROW, INK, 1.1)
    if eyes == 'purple':
        ell(d, [hx + sg * 5 - 4, hy + 5, hx + sg * 5 + 4, hy + 11], EYE_PG, None, 0); ell(d, [hx + sg * 5 - 2.5, hy + 6.5, hx + sg * 5 + 2.5, hy + 10], EYE_P, INK, 1.0)
    else:
        ln(d, [(hx + sg * 2, hy + 7), (hx + sg * 9, hy + 7)], INK, 1.4); ell(d, [hx + sg * 5 - 1.5, hy + 7, hx + sg * 5 + 1.5, hy + 10], INK, None, 0)
    poly(d, [(hx + sg * 5, hy + 15), (hx + sg * 15, hy + 14), (hx + sg * 13, hy + 18), (hx + sg * 6, hy + 18)], HAIR, INK, 1.1)
    ln(d, [(hx + sg * 8, hy + 20), (hx + sg * 12, hy + 20)], MOUTH, 1.2)


def frame(facing, mode='stand', fr=0, eyes='norm'):
    """mode: stand | walk | point | turned. Returns 192x256 RGBA."""
    global SCALE
    im = blank(192 * SCALE, 256 * SCALE); d = ImageDraw.Draw(im)
    ox, gy = 96, 248
    bob = (0, 1, 2, 1)[fr % 4] if mode in ('stand', 'point', 'turned') else 0
    sl = sr = 0; ll = lr = 0; al = ar = 0
    if mode == 'walk':
        t = (fr % 8) / 8.0 * math.tau
        if facing in (1, 2):
            sg = -1 if facing == 1 else 1; sl = math.sin(t) * 9 * sg; sr = -sl
        ll = max(0, math.sin(t)) * 3; lr = max(0, -math.sin(t)) * 3
        bob = abs(math.sin(t)) * 1.5; al = math.sin(t + math.pi) * 5; ar = math.sin(t) * 5
    hunch = 3 if mode == 'turned' else 0
    head_y = 60 + bob * 0.5 + hunch
    sh_y = 92 + bob * 0.4
    w_y = 142 + bob * 0.2
    hip = 150
    hx = ox
    if facing in (1, 2): hx = ox + (-1 if facing == 1 else 1) * 5   # stoop: head forward
    ell(d, [ox - 26, gy - 5, ox + 26, gy + 5], (0, 0, 0, 40), None, 0)
    legs(d, ox, hip, gy, facing, sl, sr, ll, lr)
    if facing in (1, 2):
        sg = -1 if facing == 1 else 1
        arm(d, ox - sg * 3, sh_y + 5, 'hang', 1, -al, facing)          # far arm
        jacket(d, ox, sh_y, 162, facing, hunch); apron(d, ox, w_y, facing)
        arm(d, ox + sg * 2, sh_y + 5, 'point' if mode == 'point' else 'hang', 1, ar, facing)
    elif facing == 3:
        jacket(d, ox, sh_y, 162, facing, hunch); apron(d, ox, w_y, facing)
        arm(d, ox - 22, sh_y + 6 + hunch, 'hang', -1, al, facing); arm(d, ox + 22, sh_y + 6 + hunch, 'hang', 1, ar, facing)
    else:
        jacket(d, ox, sh_y, 162, facing, hunch); apron(d, ox, w_y, facing)
        arm(d, ox - 22, sh_y + 6, 'hang', -1, al, facing)
        arm(d, ox + 22, sh_y + 6, 'point' if mode == 'point' else 'hang', 1, ar, facing)
    # neck
    rr(d, [hx - 6, head_y + 16, hx + 6, sh_y + 2 + hunch], 2, SKIN_S, INK, 1.6)
    e = eyes if not (mode == 'stand' and fr == 3 and eyes == 'norm') else 'blink'
    HK = 1.22; tmp = blank(192 * SCALE, 256 * SCALE); SCALE = 4 * HK
    head(ImageDraw.Draw(tmp), hx, head_y - 2, facing, e, bow=(4 if mode == 'turned' else 0)); SCALE = 4
    cx, cy = hx, head_y + 18   # scale the head about the chin so it stays on the neck
    off = (int(round(4 * cx - 4 * HK * cx)), int(round(4 * cy - 4 * HK * cy)))
    im.alpha_composite(tmp, (0, 0)) if False else im.paste(tmp, off, tmp)
    return down(im, 192, 256)


def grid(cols, rows, mk):
    sh = blank(cols * 208, rows * 272)
    for r in range(rows):
        for c in range(cols):
            f = mk(r, c); sh.paste(f, (c * 208 + 8, r * 272 + 8), f)
    return sh
def fit(front, W, H, nw, nh, pad=4):
    bb = front.getbbox(); c = front.crop(bb); sc = min(nw / c.width, nh / c.height); c = c.resize((max(1, int(c.width * sc)), max(1, int(c.height * sc))), Image.Resampling.LANCZOS)
    o = blank(W, H); o.paste(c, ((W - c.width) // 2, H - pad - c.height), c); return o


def cart(lit):
    """yatai: wooden noodle cart, two wheels, roof, noren, paper lantern (lit or dark). 240x232."""
    W, H = 240, 232; im = blank(W * SCALE, H * SCALE); d = ImageDraw.Draw(im)
    WOOD, WOOD_S, WOOD_H = (150, 104, 64, 255), (114, 76, 44, 255), (178, 132, 86, 255)
    ell(d, [20, 212, 220, 228], (0, 0, 0, 46), None, 0)
    # posts + roof
    rr(d, [34, 40, 42, 150], 1, WOOD_S); rr(d, [198, 40, 206, 150], 1, WOOD_S)
    poly(d, [(20, 46), (220, 46), (228, 30), (12, 30)], (92, 62, 40, 255), INK, 2.4)
    poly(d, [(12, 30), (228, 30), (214, 18), (26, 18)], (120, 84, 54, 255), INK, 2.2)
    # noren (three panels, faded indigo, a white bowl mark)
    for i in range(4):
        x0 = 44 + i * 38; poly(d, [(x0, 46), (x0 + 36, 46), (x0 + 36, 84), (x0, 86)], (66, 84, 128, 255), INK, 1.8)
    ell(d, [104, 56, 136, 76], (236, 232, 222, 255), INK, 1.4); ln(d, [(108, 64), (132, 64)], INK, 1.2)
    # counter + body
    rr(d, [22, 130, 218, 146], 2, WOOD_H, INK, 2.2)
    rr(d, [30, 146, 210, 202], 2, WOOD, INK, 2.4)
    for x in (66, 102, 138, 174): ln(d, [(x, 148), (x, 200)], WOOD_S, 1.8)
    # bowls + pot on the counter
    rr(d, [150, 108, 196, 132], 4, (90, 90, 96, 255), INK, 2.0); ell(d, [150, 102, 196, 114], (120, 120, 128, 255), INK, 1.8)
    for bx in (48, 76, 104):
        poly(d, [(bx, 122), (bx + 22, 122), (bx + 18, 131), (bx + 4, 131)], (232, 228, 220, 255), INK, 1.6); ln(d, [(bx + 2, 124), (bx + 20, 124)], (196, 60, 54, 255), 1.4)
    # wheels
    for wx in (62, 178):
        ell(d, [wx - 22, 178, wx + 22, 222], WOOD_S, INK, 2.4); ell(d, [wx - 6, 194, wx + 6, 206], WOOD_H, INK, 1.6)
        for a in range(0, 360, 45): ln(d, [(wx, 200), (wx + math.cos(math.radians(a)) * 18, 200 + math.sin(math.radians(a)) * 18)], INK, 1.4)
    # shafts
    ln(d, [(210, 170), (238, 186)], INK, 4.0); ln(d, [(210, 170), (238, 186)], WOOD_H, 2.0)
    # lantern (chochin) hanging from the roof corner
    ln(d, [(24, 46), (24, 60)], INK, 1.4)
    if lit:
        ell(d, [-2, 52, 50, 112], (255, 196, 110, 70), None, 0)
    ell(d, [8, 60, 40, 104], (238, 92, 70, 255) if lit else (110, 52, 50, 255), INK, 2.0)
    for y in (70, 80, 90): ln(d, [(10, y), (38, y)], (196, 64, 52, 255) if lit else (82, 38, 38, 255), 1.0)
    rr(d, [14, 56, 34, 61], 1, (40, 34, 30, 255), INK, 1.2); rr(d, [14, 103, 34, 108], 1, (40, 34, 30, 255), INK, 1.2)
    if lit: ell(d, [16, 70, 26, 86], (255, 236, 180, 200), None, 0)
    return down(im, W, H)


def save(im, name):
    OUT.mkdir(parents=True, exist_ok=True); p = OUT / (name + '.webp'); im.save(p, 'WEBP', lossless=True, method=6); print('wrote', p, im.size, p.stat().st_size)


def main():
    PREV.mkdir(parents=True, exist_ok=True)
    idle = grid(4, 4, lambda r, c: frame(r, 'stand', c))
    walk = grid(8, 4, lambda r, c: frame(r, 'walk', c))
    pnt = grid(4, 4, lambda r, c: frame(r, 'turned', c) if r == 3 else frame(r, 'point', c, eyes='purple'))
    front = frame(0, 'stand', 0); pfront = frame(0, 'point', 0, eyes='purple')
    save(idle, 'fc_kameY_idle'); save(walk, 'fc_kameY_walk')
    save(fit(front, 88, 256, 76, 240), 'fc_kameY_map'); save(fit(front, 124, 192, 66, 186, 3), 'fc_kameY_fig')
    save(pnt, 'fc_kamePY_idle'); save(fit(frame(3, 'turned', 0), 88, 256, 76, 240), 'fc_kamePY_map')
    save(fit(pfront, 124, 192, 120, 186, 3), 'fc_kamePY_fig')
    save(cart(False), 'fc_kame_cart_off'); save(cart(True), 'fc_kame_cart_on')
    # preview strip on a mid-grey street tone (4x for inspection)
    strip = Image.new('RGBA', (192 * 6 + 260, 256), (78, 72, 88, 255))
    for i, f in enumerate([frame(0, 'stand', 0), frame(1, 'stand', 0), frame(3, 'turned', 0), frame(2, 'point', 0, 'purple'), pfront, frame(1, 'walk', 2)]):
        strip.paste(f, (i * 192, 0), f)
    c = cart(False); strip.paste(c, (192 * 6 + 10, 20), c)
    strip.resize((strip.width * 2, strip.height * 2), Image.Resampling.NEAREST).save(PREV / 'kame_strip.png'); print('preview', PREV / 'kame_strip.png')


if __name__ == '__main__':
    main()
