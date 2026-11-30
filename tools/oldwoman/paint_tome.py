#!/usr/bin/env python3
"""Handmade in-engine Tome-baa sheets (idle, walk, map, fig, sit).

Cel style matches the existing Nami / shopkeeper sheets: ink outline,
flat fills, one shadow tone, antialiased by painting at 4x and downscaling.
She is her own figure — smaller, hunched, white bun, lilac cardigan over a
muted floral blouse, white towel on her left shoulder — not a Nami recolor.

Grid (same as v4.26 gutter sheets):
  idle / sit: 4 cols x 4 rows, 832x1088, cell 208x272, content 192x256 at (8,8)
  walk:       8 cols x 4 rows, 1664x1088
  map:        88x256 front-facing full body
  fig:        124x192 front-facing full body
Rows are down, left, right, up.
Idle / sit frames breathe 0,1,2,3 as a chest bob (0 / 1 / 2 / 1 in use).
"""
from __future__ import annotations

import math
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(os.environ.get("FFD", "/workspace/fff-testenv/out/v6568/oldwoman"))
OUT = Path(os.environ.get("TOME_OUT", str(ROOT / "world")))
PREVIEW = Path("/tmp/tome_inspect")

# --- palette (portrait-led: lilac cardigan, floral blouse, white towel) ---
INK = (42, 33, 28, 255)
SKIN = (232, 196, 168, 255)
SKIN_S = (212, 168, 136, 255)
SKIN_H = (244, 214, 190, 255)
BLUSH = (232, 150, 148, 180)
HAIR = (236, 232, 226, 255)
HAIR_S = (196, 190, 182, 255)
HAIR_D = (168, 162, 154, 255)
CARD = (154, 122, 176, 255)
CARD_S = (118, 90, 140, 255)
CARD_H = (176, 148, 196, 255)
BTN = (239, 230, 210, 255)
BLOUSE = (232, 216, 200, 255)
BLOUSE_S = (208, 188, 168, 255)
FLORAL_R = (196, 118, 122, 255)
FLORAL_G = (122, 148, 110, 255)
SKIRT = (86, 70, 96, 255)
SKIRT_S = (64, 52, 74, 255)
TOWEL = (246, 243, 236, 255)
TOWEL_S = (220, 214, 204, 255)
SOCK = (236, 230, 222, 255)
SHOE = (186, 162, 120, 255)
SHOE_S = (148, 124, 88, 255)
PIN = (168, 86, 74, 255)
LIP = (196, 118, 114, 255)
BROW = (120, 110, 102, 255)

SCALE = 4  # paint at 4x, downscale


def blank(w, h):
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def mul(c, a=1.0):
    return (c[0], c[1], c[2], int(c[3] * a) if len(c) > 3 else 255)


def _box(box):
    x0, y0, x1, y1 = box
    if x1 < x0:
        x0, x1 = x1, x0
    if y1 < y0:
        y0, y1 = y1, y0
    return [x0, y0, x1, y1]


def ell(d, box, fill, ink=INK, w=3):
    box = _box(box)
    if fill:
        d.ellipse(box, fill=fill)
    if ink and w:
        d.ellipse(box, outline=ink, width=w)


def poly(d, pts, fill, ink=INK, w=3):
    # points are in 1x content pixels; scale to the paint canvas
    pts = [(int(round(x * SCALE)), int(round(y * SCALE))) for x, y in pts]
    if fill:
        d.polygon(pts, fill=fill)
    if ink and w:
        d.line(pts + [pts[0]], fill=ink, width=w, joint="curve")


def line(d, a, b, ink=INK, w=3):
    d.line([a, b], fill=ink, width=w, joint="curve")


def rrect(d, box, r, fill, ink=INK, w=3):
    box = _box(box)
    if fill:
        d.rounded_rectangle(box, radius=r, fill=fill)
    if ink and w:
        d.rounded_rectangle(box, radius=r, outline=ink, width=w)


def downscale(im, tw, th):
    return im.resize((tw, th), Image.Resampling.LANCZOS)


# ---------------------------------------------------------------------------
# Character drawing. Coordinates are in the 192x256 content box * SCALE.
# Feet rest near y=248; a slight hunch drops the head vs Nami.
# facing: 0 down, 1 left, 2 right, 3 up
# pose: 'stand' | 'walk' | 'sit'
# ---------------------------------------------------------------------------

def cx_cy(facing, pose, fr, walk):
    """Return (origin_x, ground_y, lean_x, bob, step_l, step_r, arm_l, arm_r) in 1x px."""
    ox, gy = 96, 248
    bob = 0
    lean = 0
    sl = sr = 0
    al = ar = 0
    if pose == "sit":
        gy = 250
        bob = (0, 1, 2, 1)[fr % 4]
        return ox, gy, 0, bob, 0, 0, 0, 0
    # breathing
    if pose == "stand":
        bob = (0, 1, 2, 1)[fr % 4]
        al = (0, -0.4, -0.8, -0.4)[fr % 4]
        ar = al
    if walk:
        # short shuffle: 8 frames, small stride
        t = (fr % 8) / 8.0 * math.tau
        sl = math.sin(t) * 6
        sr = math.sin(t + math.pi) * 6
        bob = abs(math.sin(t)) * 1.6
        al = math.sin(t + math.pi) * 5
        ar = math.sin(t) * 5
        lean = math.sin(t) * 0.6
        if facing in (1, 2):
            # side-on walk: shift body slightly
            lean = (6 if facing == 2 else -6) * 0.15
    return ox, gy, lean, bob, sl, sr, al, ar


def draw_shadow(d, ox, gy, pose, s):
    if pose == "sit":
        ell(d, [s(ox - 28), s(gy - 6), s(ox + 28), s(gy + 4)], (0, 0, 0, 40), None, 0)
    else:
        ell(d, [s(ox - 22), s(gy - 5), s(ox + 22), s(gy + 4)], (0, 0, 0, 36), None, 0)


def hair_bun(d, hx, hy, s, facing):
    """White bun on top, a little soft volume, red pin."""
    # bun
    if facing == 3:  # up: bun fully visible, no face
        ell(d, [s(hx - 16), s(hy - 20), s(hx + 16), s(hy + 4)], HAIR_S, INK, s(2.2))
        ell(d, [s(hx - 13), s(hy - 18), s(hx + 13), s(hy - 0)], HAIR, None, 0)
        # pin
        line(d, (s(hx + 8), s(hy - 14)), (s(hx + 18), s(hy - 22)), PIN, s(2))
        ell(d, [s(hx + 16), s(hy - 24), s(hx + 20), s(hy - 20)], PIN, INK, s(1.2))
        return
    ell(d, [s(hx - 14), s(hy - 18), s(hx + 14), s(hy + 4)], HAIR_S, INK, s(2.2))
    ell(d, [s(hx - 11), s(hy - 16), s(hx + 11), s(hy - 0)], HAIR, None, 0)
    line(d, (s(hx + 6), s(hy - 12)), (s(hx + 16), s(hy - 20)), PIN, s(2))
    ell(d, [s(hx + 14), s(hy - 22), s(hx + 18), s(hy - 18)], PIN, INK, s(1.2))


def hair_head(d, hx, hy, s, facing):
    """Head hair around the skull, soft curls at the sides."""
    if facing == 3:
        # back of head
        ell(d, [s(hx - 20), s(hy - 10), s(hx + 20), s(hy + 22)], HAIR, INK, s(2.4))
        ell(d, [s(hx - 16), s(hy - 6), s(hx + 16), s(hy + 14)], HAIR_S, None, 0)
        hair_bun(d, hx, hy, s, facing)
        return
    if facing == 0:
        # sides first (behind face)
        ell(d, [s(hx - 22), s(hy - 8), s(hx - 8), s(hy + 22)], HAIR, INK, s(2.2))
        ell(d, [s(hx + 8), s(hy - 8), s(hx + 22), s(hy + 22)], HAIR, INK, s(2.2))
        # crown
        ell(d, [s(hx - 20), s(hy - 14), s(hx + 20), s(hy + 8)], HAIR, INK, s(2.4))
        hair_bun(d, hx, hy, s, facing)
        return
    # left / right: bun toward the back of the head
    sign = -1 if facing == 1 else 1  # left: face points left, bun is to the right
    # back hair
    ell(d, [s(hx - 16 + sign * 2), s(hy - 12), s(hx + 16 + sign * 2), s(hy + 20)], HAIR, INK, s(2.3))
    hair_bun(d, hx + sign * -4, hy, s, facing)


def face(d, hx, hy, s, facing, blink=False):
    if facing == 3:
        return
    if facing == 0:
        ell(d, [s(hx - 16), s(hy - 8), s(hx + 16), s(hy + 24)], SKIN, INK, s(2.2))
        # ears
        ell(d, [s(hx - 20), s(hy + 4), s(hx - 13), s(hy + 14)], SKIN, INK, s(1.6))
        ell(d, [s(hx + 13), s(hy + 4), s(hx + 20), s(hy + 14)], SKIN, INK, s(1.6))
        # wrinkles, brow, eyes, nose, mouth, blush
        line(d, (s(hx - 10), s(hy + 2)), (s(hx - 4), s(hy + 3)), BROW, s(1.4))
        line(d, (s(hx + 4), s(hy + 3)), (s(hx + 10), s(hy + 2)), BROW, s(1.4))
        # crow's feet / forehead
        line(d, (s(hx - 8), s(hy - 2)), (s(hx - 2), s(hy - 1)), SKIN_S, s(1.1))
        line(d, (s(hx + 2), s(hy - 1)), (s(hx + 8), s(hy - 2)), SKIN_S, s(1.1))
        if blink:
            line(d, (s(hx - 9), s(hy + 8)), (s(hx - 3), s(hy + 8)), INK, s(1.6))
            line(d, (s(hx + 3), s(hy + 8)), (s(hx + 9), s(hy + 8)), INK, s(1.6))
        else:
            # kind downturned lids, dark irises
            ell(d, [s(hx - 10), s(hy + 6), s(hx - 3), s(hy + 12)], (250, 246, 240, 255), INK, s(1.2))
            ell(d, [s(hx + 3), s(hy + 6), s(hx + 10), s(hy + 12)], (250, 246, 240, 255), INK, s(1.2))
            ell(d, [s(hx - 8), s(hy + 8), s(hx - 5), s(hy + 11)], INK, None, 0)
            ell(d, [s(hx + 5), s(hy + 8), s(hx + 8), s(hy + 11)], INK, None, 0)
        # nose
        line(d, (s(hx), s(hy + 10)), (s(hx), s(hy + 15)), SKIN_S, s(1.4))
        line(d, (s(hx), s(hy + 15)), (s(hx + 3), s(hy + 16)), SKIN_S, s(1.3))
        # smile
        d.arc([s(hx - 6), s(hy + 15), s(hx + 6), s(hy + 23)], 20, 160, fill=LIP, width=s(1.5))
        # nasolabial
        line(d, (s(hx - 7), s(hy + 14)), (s(hx - 5), s(hy + 18)), SKIN_S, s(1.1))
        line(d, (s(hx + 7), s(hy + 14)), (s(hx + 5), s(hy + 18)), SKIN_S, s(1.1))
        ell(d, [s(hx - 13), s(hy + 12), s(hx - 7), s(hy + 17)], BLUSH, None, 0)
        ell(d, [s(hx + 7), s(hy + 12), s(hx + 13), s(hy + 17)], BLUSH, None, 0)
        return
    # profile-ish 3/4 for left/right
    sign = -1 if facing == 1 else 1
    ell(d, [s(hx - 13 + sign * 2), s(hy - 8), s(hx + 13 + sign * 2), s(hy + 22)], SKIN, INK, s(2.2))
    # nose bump
    ell(d, [s(hx + sign * 12), s(hy + 8), s(hx + sign * 17), s(hy + 16)], SKIN, INK, s(1.6))
    if blink:
        line(d, (s(hx + sign * 2), s(hy + 8)), (s(hx + sign * 8), s(hy + 8)), INK, s(1.6))
    else:
        ell(d, [s(hx + sign * 1), s(hy + 6), s(hx + sign * 8), s(hy + 12)], (250, 246, 240, 255), INK, s(1.2))
        ell(d, [s(hx + sign * 4), s(hy + 8), s(hx + sign * 6.5), s(hy + 11)], INK, None, 0)
    d.arc(_box([s(hx + sign * 2), s(hy + 14), s(hx + sign * 10), s(hy + 22)]), 20, 150, fill=LIP, width=s(1.4))
    ell(d, [s(hx + sign * 0), s(hy + 12), s(hx + sign * 6), s(hy + 17)], BLUSH, None, 0)


def floral(d, x, y, s, n=5):
    """Tiny flowers on the blouse."""
    for i in range(n):
        fx = x + (i % 3) * 5 - 5
        fy = y + (i // 3) * 6
        col = FLORAL_R if i % 2 == 0 else FLORAL_G
        ell(d, [s(fx - 1.6), s(fy - 1.6), s(fx + 1.6), s(fy + 1.6)], col, None, 0)


def towel(d, ox, sy, s, facing, pose):
    """White bath towel over her left shoulder (screen-right when facing down)."""
    if facing == 3:
        rrect(d, [s(ox + 6), s(sy - 2), s(ox + 18), s(sy + 28)], s(3), TOWEL, INK, s(1.8))
        line(d, (s(ox + 10), s(sy + 2)), (s(ox + 10), s(sy + 24)), TOWEL_S, s(1.2))
        return
    if facing == 0:
        # a folded towel over her left shoulder (screen right), hanging down the front
        rrect(d, [s(ox + 11), s(sy - 6), s(ox + 23), s(sy + 28)], s(3.5), TOWEL, INK, s(1.9))
        line(d, (s(ox + 15), s(sy - 1)), (s(ox + 15), s(sy + 24)), TOWEL_S, s(1.2))
        return
    if facing == 2:  # facing right: towel on the far shoulder, a sliver
        rrect(d, [s(ox - 4), s(sy - 4), s(ox + 8), s(sy + 24)], s(3), TOWEL, INK, s(1.8))
        return
    # facing left: towel toward the camera
    rrect(d, [s(ox + 4), s(sy - 6), s(ox + 16), s(sy + 26)], s(3.5), TOWEL, INK, s(1.9))
    line(d, (s(ox + 8), s(sy - 1)), (s(ox + 8), s(sy + 22)), TOWEL_S, s(1.2))


def shoes_socks(d, ox, gy, s, facing, sl, sr, pose):
    if pose == "sit":
        return
    if facing == 3:
        # heels
        ell(d, [s(ox - 16 + sl), s(gy - 10), s(ox - 4 + sl), s(gy + 1)], SHOE, INK, s(1.8))
        ell(d, [s(ox + 4 + sr), s(gy - 10), s(ox + 16 + sr), s(gy + 1)], SHOE, INK, s(1.8))
        return
    if facing in (1, 2):
        sign = -1 if facing == 1 else 1
        # near foot slightly forward, far foot back; socks fill hem-to-shoe
        for i, st in enumerate((sr, sl)):
            fx = ox + sign * (2 + i * 5) + st * 0.35
            rrect(d, [s(fx - 4), s(gy - 22), s(fx + 5), s(gy - 4)], s(2), SOCK, INK, s(1.6))
            rrect(d, [s(fx - 7), s(gy - 7), s(fx + 10), s(gy + 1)], s(3), SHOE, INK, s(1.7))
        return
    # down
    for off, st in ((-11, sl), (11, sr)):
        rrect(d, [s(ox + off - 6), s(gy - 22), s(ox + off + 6), s(gy - 4)], s(3), SOCK, INK, s(1.7))
        ell(d, [s(ox + off - 7), s(gy - 8), s(ox + off + 7), s(gy + 1)], SHOE, INK, s(1.8))
        ell(d, [s(ox + off - 4), s(gy - 6), s(ox + off + 3), s(gy - 2)], SHOE_S, None, 0)


def skirt(d, ox, hip_y, hem_y, s, facing, pose):
    if pose == "sit":
        # pooled fabric around the hips
        if facing == 0:
            poly(d, [(ox - 28, hip_y), (ox + 28, hip_y), (ox + 32, hem_y), (ox - 32, hem_y)], SKIRT, INK, s(2.2))
            poly(d, [(ox - 16, hip_y + 4), (ox + 6, hip_y + 4), (ox + 8, hem_y - 2), (ox - 10, hem_y - 2)], SKIRT_S, None, 0)
        elif facing == 3:
            poly(d, [(ox - 26, hip_y), (ox + 26, hip_y), (ox + 30, hem_y), (ox - 30, hem_y)], SKIRT, INK, s(2.2))
        else:
            sign = -1 if facing == 1 else 1
            poly(d, [(ox - 18, hip_y), (ox + 18, hip_y), (ox + 24, hem_y), (ox - 22, hem_y)], SKIRT, INK, s(2.2))
        return
    if facing in (1, 2):
        sign = -1 if facing == 1 else 1
        poly(d, [
            (ox - 14, hip_y), (ox + 14, hip_y),
            (ox + 16, hem_y), (ox - 16, hem_y)
        ], SKIRT, INK, s(2.2))
        line(d, (s(ox + sign * 2), s(hip_y + 4)), (s(ox + sign * 2), s(hem_y - 4)), SKIRT_S, s(1.3))
        return
    # down / up: A-line, slightly shorter (hunched hem still near ankles)
    widen = 20 if facing == 0 else 18
    poly(d, [
        (ox - 16, hip_y), (ox + 16, hip_y),
        (ox + widen + 2, hem_y), (ox - widen - 2, hem_y)
    ], SKIRT, INK, s(2.3))
    # folds
    line(d, (s(ox - 6), s(hip_y + 6)), (s(ox - 10), s(hem_y - 3)), SKIRT_S, s(1.3))
    line(d, (s(ox + 6), s(hip_y + 6)), (s(ox + 10), s(hem_y - 3)), SKIRT_S, s(1.3))


def cardigan_and_blouse(d, ox, neck_y, waist_y, s, facing, pose, bob):
    """Hunched cardigan, open over a floral blouse."""
    # shoulders sit high and forward (hunch)
    sy = neck_y + 6 - bob * 0.3
    if facing == 0:
        # torso pear, rounded back implied by dropped shoulders
        poly(d, [
            (ox - 18, sy + 4), (ox + 18, sy + 4),
            (ox + 24, waist_y), (ox - 24, waist_y)
        ], CARD, INK, s(2.4))
        # shadow down the right
        poly(d, [(ox + 8, sy + 4), (ox + 20, sy + 2), (ox + 22, waist_y), (ox + 8, waist_y - 2)], CARD_S, None, 0)
        # blouse opening
        poly(d, [(ox - 7, sy + 4), (ox + 7, sy + 4), (ox + 8, waist_y - 2), (ox - 8, waist_y - 2)], BLOUSE, INK, s(1.6))
        floral(d, ox, sy + 14, s, 6)
        # buttons
        for i in range(3):
            by = sy + 12 + i * 10
            ell(d, [s(ox - 2), s(by - 2), s(ox + 2), s(by + 2)], BTN, INK, s(1.1))
        # sleeves drawn by arms later; shoulder caps
        ell(d, [s(ox - 26), s(sy - 4), s(ox - 10), s(sy + 16)], CARD, INK, s(2.1))
        ell(d, [s(ox + 10), s(sy - 4), s(ox + 26), s(sy + 16)], CARD, INK, s(2.1))
        return
    if facing == 3:
        poly(d, [
            (ox - 20, sy), (ox + 20, sy),
            (ox + 22, waist_y), (ox - 22, waist_y)
        ], CARD, INK, s(2.4))
        ell(d, [s(ox - 26), s(sy - 4), s(ox - 10), s(sy + 16)], CARD, INK, s(2.1))
        ell(d, [s(ox + 10), s(sy - 4), s(ox + 26), s(sy + 16)], CARD, INK, s(2.1))
        # back seam
        line(d, (s(ox), s(sy + 2)), (s(ox), s(waist_y - 2)), CARD_S, s(1.4))
        return
    sign = -1 if facing == 1 else 1
    poly(d, [
        (ox - 16, sy), (ox + 16, sy),
        (ox + 18, waist_y), (ox - 18, waist_y)
    ], CARD, INK, s(2.3))
    # blouse peek at the front edge
    fx = ox + sign * 10
    poly(d, [(fx, sy + 6), (fx + sign * 8, sy + 8), (fx + sign * 8, waist_y - 4), (fx, waist_y - 4)], BLOUSE, INK, s(1.5))
    floral(d, fx + sign * 3, sy + 16, s, 3)
    ell(d, [s(ox - 10), s(sy - 2), s(ox + 10), s(sy + 14)], CARD, INK, s(2))


def arm(d, ox, sy, s, facing, side, swing, pose):
    """side: -1 left (her left / screen right when down), +1 right."""
    if pose == "sit":
        # hands in lap, short arms
        if facing == 0:
            hx, hy = ox + side * 10, sy + 44
            # upper
            line(d, (s(ox + side * 18), s(sy + 8)), (s(hx), s(hy)), INK, s(8))
            line(d, (s(ox + side * 18), s(sy + 8)), (s(hx), s(hy)), CARD, s(5.5))
            ell(d, [s(hx - 5), s(hy - 4), s(hx + 5), s(hy + 5)], SKIN, INK, s(1.6))
        elif facing == 3:
            pass  # hidden in lap, skip
        else:
            sign = -1 if facing == 1 else 1
            hx, hy = ox + sign * 6, sy + 42
            line(d, (s(ox + sign * 8), s(sy + 10)), (s(hx), s(hy)), INK, s(7))
            line(d, (s(ox + sign * 8), s(sy + 10)), (s(hx), s(hy)), CARD, s(5))
            ell(d, [s(hx - 4), s(hy - 3), s(hx + 5), s(hy + 5)], SKIN, INK, s(1.5))
        return
    # standing / walk: arms hang with a slight bend, limited swing
    if facing == 0:
        # her left (side -1, screen right) hangs; her right (side +1, screen left) bends in a little
        ax = ox + side * 26
        ay = sy + 6
        if side > 0:
            wx = ax + side * 3 + swing * 0.3
            wy = ay + 18
            hx, hy = wx - 4, wy + 12
        else:
            wx = ax + side * 2 + swing * 0.3
            wy = ay + 24
            hx, hy = wx, wy + 13
        line(d, (s(ax), s(ay)), (s(wx), s(wy)), INK, s(10))
        line(d, (s(ax), s(ay)), (s(wx), s(wy)), CARD, s(7))
        ell(d, [s(hx - 5.5), s(hy - 5), s(hx + 5.5), s(hy + 5.5)], SKIN, INK, s(1.7))
        return
    if facing == 3:
        ax = ox + side * 20
        ay = sy + 8
        wy = ay + 24 + swing * 0.3
        line(d, (s(ax), s(ay)), (s(ax + side * 1), s(wy)), INK, s(8))
        line(d, (s(ax), s(ay)), (s(ax + side * 1), s(wy)), CARD, s(5.5))
        ell(d, [s(ax - 5), s(wy - 3), s(ax + 5), s(wy + 6)], SKIN, INK, s(1.6))
        return
    # side view: far arm first should be drawn by caller; this draws one arm
    sign = -1 if facing == 1 else 1
    ax = ox + sign * 6
    ay = sy + 8
    wx = ax + sign * (6 + swing * 0.45)
    wy = ay + 22
    hx, hy = wx + sign * 2, wy + 13
    line(d, (s(ax), s(ay)), (s(wx), s(wy)), INK, s(9))
    line(d, (s(ax), s(ay)), (s(wx), s(wy)), CARD, s(6.2))
    ell(d, [s(hx - 5), s(hy - 5), s(hx + 5), s(hy + 5)], SKIN, INK, s(1.6))


def neck(d, ox, neck_y, s, facing):
    if facing == 3:
        return
    if facing == 0:
        rrect(d, [s(ox - 5), s(neck_y - 2), s(ox + 5), s(neck_y + 10)], s(2), SKIN, INK, s(1.6))
    else:
        sign = -1 if facing == 1 else 1
        rrect(d, [s(ox - 3 + sign * 2), s(neck_y - 2), s(ox + 3 + sign * 2), s(neck_y + 9)], s(2), SKIN, INK, s(1.6))


def draw_tome(facing, pose, fr, walk=False):
    """Return a 192x256 RGBA content frame."""
    W, H = 192 * SCALE, 256 * SCALE
    im = blank(W, H)
    d = ImageDraw.Draw(im)

    def s(v):
        return int(round(v * SCALE))

    ox, gy, lean, bob, sl, sr, al, ar = cx_cy(facing, pose, fr, walk)
    ox = ox + lean
    # hunch: head is lower than a straight adult (Nami head ~ y 40; Tome ~ 58)
    if pose == "sit":
        head_y = 86 - bob * 0.4
        neck_y = 108 - bob * 0.3
        waist_y = 148
        hip_y = 152
        hem_y = 200
        shoulder_y = 114 - bob * 0.3
    else:
        head_y = 66 - bob * 0.5
        neck_y = 90 - bob * 0.4
        waist_y = 142 - bob * 0.2
        hip_y = 144
        hem_y = 230
        shoulder_y = 96 - bob * 0.3

    draw_shadow(d, ox, gy if pose != "sit" else 248, pose, s)

    # painter's algorithm: far to near
    if pose == "sit":
        # zabuton is painted in the room; just the body
        shoes_socks(d, ox, gy, s, facing, 0, 0, pose)  # no-op
        # legs tucked: knees
        if facing == 0:
            ell(d, [s(ox - 26), s(168), s(ox - 6), s(198)], SKIRT, INK, s(2))
            ell(d, [s(ox + 6), s(168), s(ox + 26), s(198)], SKIRT, INK, s(2))
            # feet peeking to the side
            ell(d, [s(ox + 16), s(190), s(ox + 30), s(202)], SOCK, INK, s(1.5))
            ell(d, [s(ox + 22), s(196), s(ox + 36), s(206)], SHOE, INK, s(1.6))
        elif facing == 3:
            ell(d, [s(ox - 24), s(170), s(ox - 4), s(198)], SKIRT, INK, s(2))
            ell(d, [s(ox + 4), s(170), s(ox + 24), s(198)], SKIRT, INK, s(2))
        else:
            sign = -1 if facing == 1 else 1
            ell(d, [s(ox - 8 + sign * 10), s(168), s(ox + 22 + sign * 10), s(200)], SKIRT, INK, s(2))
            ell(d, [s(ox + sign * 16), s(194), s(ox + sign * 32), s(206)], SHOE, INK, s(1.6))
        skirt(d, ox, hip_y, hem_y, s, facing, pose)
        # far arm, body, near arm
        if facing in (1, 2):
            arm(d, ox, shoulder_y, s, facing, -1, 0, pose)
        cardigan_and_blouse(d, ox, neck_y, waist_y, s, facing, pose, bob)
        if facing == 0:
            arm(d, ox, shoulder_y, s, facing, -1, 0, pose)
            arm(d, ox, shoulder_y, s, facing, 1, 0, pose)
        elif facing == 3:
            arm(d, ox, shoulder_y, s, facing, -1, 0, pose)
            arm(d, ox, shoulder_y, s, facing, 1, 0, pose)
        else:
            arm(d, ox, shoulder_y, s, facing, 1, 0, pose)
        towel(d, ox, shoulder_y, s, facing, pose)
        neck(d, ox, neck_y, s, facing)
        hair_head(d, ox, head_y, s, facing)
        face(d, ox, head_y, s, facing, blink=(fr == 3))
        if facing != 3:
            # a little more hair in front (bangs / side curls) over the forehead
            if facing == 0:
                ell(d, [s(ox - 14), s(head_y - 12), s(ox + 14), s(head_y + 2)], HAIR, None, 0)
                # wisps
                line(d, (s(ox - 16), s(head_y - 4)), (s(ox - 12), s(head_y + 6)), HAIR_D, s(1.5))
                line(d, (s(ox + 16), s(head_y - 4)), (s(ox + 12), s(head_y + 6)), HAIR_D, s(1.5))
        return downscale(im, 192, 256)

    # standing / walk
    shoes_socks(d, ox, gy, s, facing, sl, sr, pose)
    # legs under skirt (walk only, a hint of motion)
    if walk and facing == 0:
        # slight leg lines already handled by shoe offset
        pass
    skirt(d, ox, hip_y, hem_y, s, facing, pose)
    # far arm first on side views
    if facing in (1, 2):
        arm(d, ox, shoulder_y, s, facing, -1, al, pose)
    elif facing == 3:
        arm(d, ox, shoulder_y, s, facing, -1, al, pose)
        arm(d, ox, shoulder_y, s, facing, 1, ar, pose)
    cardigan_and_blouse(d, ox, neck_y, waist_y, s, facing, pose, bob)
    if facing == 0:
        arm(d, ox, shoulder_y, s, facing, -1, al, pose)  # her left / our right
        arm(d, ox, shoulder_y, s, facing, 1, ar, pose)
    elif facing in (1, 2):
        arm(d, ox, shoulder_y, s, facing, 1, ar, pose)
    towel(d, ox, shoulder_y, s, facing, pose)
    neck(d, ox, neck_y, s, facing)
    hair_head(d, ox, head_y, s, facing)
    face(d, ox, head_y, s, facing, blink=(not walk and fr == 3))
    if facing == 0:
        ell(d, [s(ox - 14), s(head_y - 12), s(ox + 14), s(head_y + 2)], HAIR, None, 0)
        line(d, (s(ox - 16), s(head_y - 4)), (s(ox - 12), s(head_y + 6)), HAIR_D, s(1.5))
        line(d, (s(ox + 16), s(head_y - 4)), (s(ox + 12), s(head_y + 6)), HAIR_D, s(1.5))
    return downscale(im, 192, 256)


def paste_cell(sheet, fr, row, content):
    """Paste 192x256 content into a 208x272 cell with 8px gutter."""
    x, y = fr * 208 + 8, row * 272 + 8
    sheet.paste(content, (x, y), content)


def build_grid(cols, rows, maker):
    sheet = blank(cols * 208, rows * 272)
    for row in range(rows):
        for col in range(cols):
            paste_cell(sheet, col, row, maker(row, col))
    return sheet


def to_map(front):
    """Scale the 192x256 front stand into an 88x256 column, feet at the bottom."""
    # keep aspect: width 88, height auto, then pad vertically so feet sit at 252
    target_w = 88
    # use most of the height (Nami used ~242px of 256)
    body = front
    bb = body.getbbox()
    if not bb:
        return blank(88, 256)
    cropped = body.crop(bb)
    # fit to width 74 (Nami opaque width 75) with margin, height ~240
    nw, nh = 74, 240
    scaled = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    out = blank(88, 256)
    out.paste(scaled, ((88 - nw) // 2, 256 - 4 - nh), scaled)
    return out


def to_fig(front):
    """124x192 front full-body, letterboxed like the Nami fig (opaque ~58x186)."""
    bb = front.getbbox()
    if not bb:
        return blank(124, 192)
    cropped = front.crop(bb)
    nw, nh = 58, 186
    scaled = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    out = blank(124, 192)
    out.paste(scaled, ((124 - nw) // 2, 192 - 3 - nh), scaled)
    return out


def save_webp(im, path):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", lossless=True, method=6)
    print(f"wrote {path} {im.size} {path.stat().st_size} bytes")


def main():
    PREVIEW.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)

    idle = build_grid(4, 4, lambda row, col: draw_tome(row, "stand", col, walk=False))
    walk = build_grid(8, 4, lambda row, col: draw_tome(row, "walk", col, walk=True))
    sit = build_grid(4, 4, lambda row, col: draw_tome(row, "sit", col, walk=False))
    front = draw_tome(0, "stand", 0, walk=False)
    mp = to_map(front)
    fig = to_fig(front)

    save_webp(idle, OUT / "nq_tomeY_idle.webp")
    save_webp(walk, OUT / "nq_tomeY_walk.webp")
    save_webp(sit, OUT / "nq_tomeY_sit.webp")
    save_webp(mp, OUT / "nq_tomeY_map.webp")
    save_webp(fig, OUT / "nq_tomeY_fig.webp")

    # previews
    for name, im in [("idle", idle), ("walk", walk), ("sit", sit), ("map", mp), ("fig", fig)]:
        im.save(PREVIEW / f"new_{name}.png")
    # first frames
    for row, fname in enumerate(["down", "left", "right", "up"]):
        idle.crop((8, 8 + row * 272, 200, 8 + row * 272 + 256)).save(PREVIEW / f"new_idle_{fname}.png")
        sit.crop((8, 8 + row * 272, 200, 8 + row * 272 + 256)).save(PREVIEW / f"new_sit_{fname}.png")
        walk.crop((8, 8 + row * 272, 200, 8 + row * 272 + 256)).save(PREVIEW / f"new_walk_{fname}.png")
    print("previews in", PREVIEW)


if __name__ == "__main__":
    main()
