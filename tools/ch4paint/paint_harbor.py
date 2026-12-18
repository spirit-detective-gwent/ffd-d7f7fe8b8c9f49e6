#!/usr/bin/env python3
"""Paint Chapter 4 Kitsune Bay in the Chapter 1 / 2 overworld style.

Crisp ink-outlined 3/4 props (the same top-face / front-face craft as
world/props/), muted dusk slate pavement, and soft baked lantern light.
The preview animates water, mist, and the light. This script only bakes
the stills and writes chapters/ch4_harbor.js.
"""
from __future__ import annotations

import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ASSET = os.path.join(ROOT, 'assets', 'ch4')
W, H = 2816, 2304

# Hairline seam, the same weight as the Kitsune-Chuo plaza joints. Not a cartoon contour.
INK = (48, 44, 42, 210)
INK3 = (48, 44, 42)
SHADOW = (22, 16, 26, 150)

# Muted dusk, sampled toward the Kitsune-Chuo map tiles and the prop sheet.
SLATE_A = (52, 52, 66, 255)
SLATE_B = (66, 66, 82, 255)
GROUT = (32, 32, 42, 110)
ROAD_A = (54, 52, 66, 255)
ROAD_B = (64, 62, 78, 255)
LINE_Y = (196, 164, 78, 225)
LINE_W = (214, 210, 202, 185)
WOOD_T = (104, 84, 64, 255)
WOOD_F = (90, 72, 54, 255)
WOOD_S = (66, 50, 38, 255)
WOOD_D = (42, 32, 24, 255)
CONC_T = (112, 110, 106, 255)
CONC_F = (92, 91, 89, 255)
CONC_S = (76, 75, 74, 255)
CONC_D = (52, 52, 54, 255)
WALL_A = (74, 74, 84, 255)
WALL_B = (60, 60, 70, 255)
GLASS = (108, 128, 148, 255)
GLASS_D = (52, 66, 84, 255)
WATER_A = (18, 30, 46, 255)
WATER_B = (26, 42, 62, 255)
WATER_H = (96, 128, 148, 95)
FOAM = (146, 164, 174, 90)
RED = (148, 58, 54, 255)
RED_D = (96, 38, 36, 255)
OCHRE = (168, 124, 58, 255)
OCHRE_D = (112, 78, 36, 255)
TEAL = (46, 92, 102, 255)
TEAL_D = (28, 60, 70, 255)
GREEN = (62, 96, 68, 255)
GREEN_D = (36, 64, 44, 255)
LEAF = (86, 122, 78, 255)
ROPE = (154, 124, 78, 255)
ROPE_D = (96, 72, 42, 255)
METAL = (132, 136, 144, 255)
METAL_D = (72, 76, 86, 255)
WARM = (232, 188, 110, 255)
LAMP = (244, 214, 150, 255)

SIZES = {
    'stall_fish': (140, 124),
    'crate': (68, 56),
    'ice_crate': (72, 58),
    'barrel': (46, 60),
    'bollard': (28, 52),
    'bike': (60, 38),
    'lantern': (40, 86),
    'vend': (62, 108),
    'skiff': (124, 70),
    'trawler': (414, 238),
    'motorboat': (240, 138),
    'container_red': (136, 112),
    'container_ochre': (128, 104),
    'container_teal': (120, 108),
    'crane': (168, 240),
    'gate': (70, 108),
    'buoy': (40, 58),
    'pier_edge': (280, 64),
    'torii': (124, 156),
    'pine': (96, 188),
    'rock': (72, 50),
    'piling': (30, 90),
    'cleat': (48, 30),
    'rope': (56, 36),
    'scaffold': (104, 140),
}


def new(w, h, color=(0, 0, 0, 0)):
    return Image.new('RGBA', (w, h), color)


def shadow(d, w, h, inset=3, shy=7):
    """Contact shadow fused to the bottom edge. No gap under the object."""
    d.ellipse([inset, h - shy - 1, w - inset, h - 1], fill=SHADOW)


def outline(d, pts, width=1):
    d.line(pts + [pts[0]], fill=INK, width=1)


def box3q(w, h, top, front, side, sink=6):
    """3/4 crate: top face, front face, right side. Feet sit in the shadow."""
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 2, sink)
    b = h - sink + 2
    th = max(9, int((b) * 0.30))
    sw = max(10, int(w * 0.24))
    # front
    d.polygon([(2, th), (w - sw, th), (w - sw, b), (2, b)], fill=front)
    # side
    d.polygon([(w - sw, th), (w - 2, th - 4), (w - 2, b - 4), (w - sw, b)], fill=side)
    # top
    d.polygon([(2, th), (sw - 2, 3), (w - 2, 3), (w - sw, th)], fill=top)
    outline(d, [(2, th), (w - sw, th), (w - sw, b), (2, b)])
    outline(d, [(w - sw, th), (w - 2, th - 4), (w - 2, b - 4), (w - sw, b)])
    outline(d, [(2, th), (sw - 2, 3), (w - 2, 3), (w - sw, th)])
    return im, d, th, sw, b


def wood_lines(d, x0, y0, x1, y1, step=5):
    c = (96, 68, 44, 255)
    y = y0 + 3
    while y < y1 - 2:
        d.line([(x0 + 3, y), (x1 - 3, y)], fill=c, width=1)
        y += step


def save_sprite(name, im):
    w, h = SIZES[name]
    if im.size != (w, h):
        raise SystemExit('%s is %s, expected %s' % (name, im.size, (w, h)))
    im.save(os.path.join(ASSET, name + '.webp'), 'WEBP', quality=90, method=4)


def paint_sprites():
    """Preserve high-craft painted sprites in assets/ch4/ and bake crisp dock hardware sprites."""
    # 1. pier_edge: flush flat-on-deck weathered boarding timber apron (NO tall 3D box walls!)
    w, h = SIZES['pier_edge']
    im = new(w, h)
    arr = np.zeros((h, w, 4), np.uint8)
    rng = np.random.default_rng(401)
    # Flush boarding planks occupying y=18..h-4 with subtle weathered wood grain
    y0, y1 = 18, h - 4
    for x in range(4, w - 4):
        plank_idx = (x - 4) // 16
        tone = 0 if plank_idx % 2 == 0 else -7
        base_r = 92 + tone
        base_g = 74 + tone
        base_b = 56 + tone
        noise = rng.integers(-5, 6, size=(y1 - y0))
        arr[y0:y1, x, 0] = np.clip(base_r + noise, 0, 255)
        arr[y0:y1, x, 1] = np.clip(base_g + noise, 0, 255)
        arr[y0:y1, x, 2] = np.clip(base_b + noise, 0, 255)
        arr[y0:y1, x, 3] = 235
    im = Image.fromarray(arr, 'RGBA')
    d = ImageDraw.Draw(im)
    # Subtle plank seams and iron bolts
    for x in range(4, w - 4, 16):
        d.line([(x, y0), (x, y1 - 1)], fill=(42, 32, 24, 190), width=1)
        if x + 8 < w - 6:
            d.point((x + 8, y0 + 5), fill=(46, 48, 54, 210))
            d.point((x + 8, y1 - 6), fill=(46, 48, 54, 210))
    # Subtle low-profile iron trim frame & bottom caution strip (flush on deck)
    d.rectangle([4, y0, w - 5, y1 - 1], outline=(44, 38, 34, 210), width=1)
    d.rectangle([4, y1 - 5, w - 5, y1 - 1], fill=(58, 56, 52, 230))
    for sx in range(8, w - 12, 16):
        d.rectangle([sx, y1 - 4, sx + 7, y1 - 2], fill=(168, 138, 56, 210))
    # Tight 2px contact shadow right under bottom edge
    d.rectangle([5, y1, w - 6, y1 + 2], fill=(18, 14, 20, 140))
    save_sprite('pier_edge', im)

    # 2. piling: weathered dark-timber harbor piling with damp moss waterline & iron band
    w, h = SIZES['piling']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    d.ellipse([4, h - 8, w - 4, h - 1], fill=(14, 22, 34, 150))
    for x in range(7, w - 7):
        t = (x - 7) / max(1, (w - 15))
        shade = int(22 * np.sin(t * np.pi))
        col = (68 + shade, 52 + shade, 40 + shade, 255)
        d.line([(x, 12), (x, h - 6)], fill=col, width=1)
    # Damp algae/waterline at base
    d.rectangle([7, h - 24, w - 8, h - 6], fill=(40, 56, 48, 220))
    # Iron hoop near top
    d.rectangle([6, 18, w - 7, 23], fill=(58, 62, 70, 255), outline=(32, 34, 40, 220))
    d.ellipse([6, 8, w - 7, 16], fill=(92, 74, 56, 255), outline=(38, 30, 24, 220))
    d.line([(7, 12), (7, h - 6)], fill=(34, 28, 24, 210), width=1)
    d.line([(w - 8, 12), (w - 8, h - 6)], fill=(34, 28, 24, 210), width=1)
    save_sprite('piling', im)

    # 3. cleat: cast-iron harbor mooring cleat bolted flush to deck
    w, h = SIZES['cleat']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    d.ellipse([6, h - 7, w - 6, h - 2], fill=(16, 14, 20, 155))
    d.rounded_rectangle([12, h - 13, w - 12, h - 4], radius=3, fill=(64, 68, 76, 255), outline=(30, 32, 38, 220))
    d.rounded_rectangle([6, 8, w - 6, 15], radius=3, fill=(88, 92, 102, 255), outline=(30, 32, 38, 220))
    d.line([(9, 10), (w - 10, 10)], fill=(124, 128, 138, 200), width=1)
    save_sprite('cleat', im)

    # 4. rope: shaded coiled hemp mooring rope sitting flush on deck
    w, h = SIZES['rope']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    d.ellipse([5, h - 11, w - 5, h - 2], fill=(18, 14, 20, 155))
    for i, inset in enumerate((4, 9, 14, 19)):
        col = (128 - i * 8, 104 - i * 7, 68 - i * 5, 255)
        d.ellipse([inset, 6 + i * 2, w - inset, h - 5 - i * 2], outline=col, width=4)
        d.ellipse([inset, 6 + i * 2, w - inset, h - 5 - i * 2], outline=(54, 42, 28, 180), width=1)
    save_sprite('rope', im)


# ---------------------------------------------------------------- ground
def _grain_fill(im, x0, y0, x1, y1, color, grain=5, mottle=4, seed=42):
    """Fine-grained Ch1/Ch2 weathered concrete/slate fill (NO flat blocks, NO loud grids)."""
    x0, y0 = max(0, int(x0)), max(0, int(y0))
    x1, y1 = min(im.width, int(x1)), min(im.height, int(y1))
    if x1 <= x0 or y1 <= y0:
        return
    arr = np.array(im)
    hh, ww = y1 - y0, x1 - x0
    rng = np.random.default_rng(seed + x0 * 7 + y0 * 13)
    # Fine Ch2-style concrete/asphalt aggregate grain (std ~6.5, zero grid lines)
    g_amp = max(grain, 10)
    fine = rng.integers(-g_amp, g_amp + 1, size=(hh, ww, 1), dtype=np.int16)
    # Subtle aggregate speckle & organic weathering mottle
    yy, xx = np.mgrid[0:hh, 0:ww]
    wave = (
        np.sin((xx + x0) / 37.0) * np.cos((yy + y0) / 31.0)
        + 0.6 * np.sin((xx + y0) / 19.0)
    ) * max(mottle, 6)
    delta = fine + wave[..., None].astype(np.int16)
    base = np.array(color[:3], dtype=np.int16)
    patch = np.clip(base + delta, 0, 255).astype(np.uint8)
    arr[y0:y1, x0:x1, :3] = patch
    arr[y0:y1, x0:x1, 3] = 255
    im.paste(Image.fromarray(arr[y0:y1, x0:x1], 'RGBA'), (x0, y0))


def pave(im, x0, y0, x1, y1, color, step=96, seed=42):
    """Weathered Ch2-style concrete/slate slabs: fine grain + faint large 1px hairline joints."""
    _grain_fill(im, x0, y0, x1, y1, color, grain=5, mottle=4, seed=seed)
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    joint_dark = (22, 22, 28, 72)
    joint_hi = (min(255, color[0] + 14), min(255, color[1] + 14), min(255, color[2] + 14), 38)
    # Large subtle expansion joints (like Masa's Depot concrete floor, NEVER a 20px checkerboard!)
    x = x0 + step
    while x < x1:
        d.line([(x, y0), (x, y1)], fill=joint_dark, width=1)
        d.line([(x + 1, y0), (x + 1, y1)], fill=joint_hi, width=1)
        x += step
    y = y0 + step
    while y < y1:
        d.line([(x0, y), (x1, y)], fill=joint_dark, width=1)
        d.line([(x0, y + 1), (x1, y + 1)], fill=joint_hi, width=1)
        y += step
    # Subtle hairline weathering cracks here and there
    rng = np.random.default_rng(seed + 99)
    for _ in range(max(2, ((x1 - x0) * (y1 - y0)) // 95000)):
        cx = int(rng.integers(x0 + 20, max(x0 + 21, x1 - 20)))
        cy = int(rng.integers(y0 + 20, max(y0 + 21, y1 - 20)))
        pts = [(cx, cy)]
        for _s in range(4):
            cx += int(rng.integers(-18, 19))
            cy += int(rng.integers(-10, 11))
            pts.append((cx, cy))
        d.line(pts, fill=(24, 24, 30, 75), width=1)
    im.alpha_composite(ov)


def planks(im, x0, y0, x1, y1):
    """Weathered dusk cedar harbor wharf planking with fine grain and damp water-edge darkening."""
    x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    arr = np.array(im)
    hh, ww = y1 - y0, x1 - x0
    rng = np.random.default_rng(707)
    patch = np.zeros((hh, ww, 4), dtype=np.uint8)
    plank_h = 12
    for row in range(0, hh, plank_h):
        r1 = min(hh, row + plank_h)
        tone = int(rng.integers(-8, 9))
        base = np.array([96 + tone, 77 + tone, 58 + tone], dtype=np.int16)
        # Damp darkening near south water edge
        damp = max(0.0, (row / max(1, hh) - 0.65) / 0.35) * 20.0
        base = base - int(damp)
        # Fine horizontal wood grain streaks
        grain_x = rng.integers(-4, 5, size=(1, ww, 1), dtype=np.int16)
        grain_xy = rng.integers(-3, 4, size=(r1 - row, ww, 1), dtype=np.int16)
        blk = np.clip(base + grain_x + grain_xy, 0, 255).astype(np.uint8)
        patch[row:r1, :, :3] = blk
        patch[row:r1, :, 3] = 255
        # Crisp 1px dark plank seam
        patch[row, :, :3] = (38, 29, 22)
    arr[y0:y1, x0:x1] = patch
    im.paste(Image.fromarray(arr[y0:y1, x0:x1], 'RGBA'), (x0, y0))
    d = ImageDraw.Draw(im)
    # Staggered vertical board butt-joints & subtle iron bolt dots
    for idx, y in enumerate(range(y0, y1, plank_h)):
        bx = x0 + 60 + ((idx * 137) % max(80, (x1 - x0 - 120)))
        d.line([(bx, y), (bx, min(y1, y + plank_h - 1))], fill=(40, 30, 22, 220), width=1)
        d.point((x0 + 8, min(y1 - 1, y + 6)), fill=(44, 42, 46, 220))
        d.point((x1 - 9, min(y1 - 1, y + 6)), fill=(44, 42, 46, 220))
    # Subtle outer border edge of wharf timber
    d.rectangle([x0, y0, x1 - 1, y1 - 1], outline=(36, 28, 22, 220), width=1)


def facade(im, x0, y0, x1, y1, sign):
    """Masa's Depot-style corrugated dark industrial harbor warehouse wall."""
    x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    _grain_fill(im, x0, y0, x1, y1, WALL_A, grain=4, mottle=3, seed=111)
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    # Subtle vertical corrugated metal siding ribs (like Masa's Depot!)
    for x in range(x0, x1, 8):
        d.line([(x, y0 + 8), (x, y1)], fill=(38, 38, 46, 115), width=2)
        d.line([(x + 3, y0 + 8), (x + 3, y1)], fill=(112, 112, 124, 55), width=1)
    # Roof coping cap
    d.rectangle([x0, y0, x1, y0 + 9], fill=(96, 94, 92, 255))
    d.line([(x0, y0 + 9), (x1, y0 + 9)], fill=(34, 34, 40, 220), width=1)
    # Crisp industrial dusk windows
    x = x0 + 22
    while x + 28 < x1:
        d.rectangle([x, y0 + 20, x + 22, y0 + 48], fill=GLASS_D, outline=(34, 36, 44, 220))
        d.line([(x + 11, y0 + 20), (x + 11, y0 + 48)], fill=(34, 36, 44, 200), width=1)
        d.rectangle([x + 2, y0 + 22, x + 9, y0 + 32], fill=(94, 112, 130, 175))
        x += 52
    if sign:
        tw = len(sign) * 7 + 22
        sx = x0 + (x1 - x0 - tw) // 2
        d.rectangle([sx, y0 + 54, sx + tw, y0 + 72], fill=(32, 32, 42, 240), outline=(92, 88, 82, 210))
        d.text((sx + 10, y0 + 57), sign, fill=(216, 202, 170, 255))
    im.alpha_composite(ov)


def road(im, x0, x1, y, width):
    """Wagashi Row / Kitsune-Chuo 184px two-lane asphalt: fine grain, crisp 12px curbs, flush grates."""
    y0, y1 = int(y - width // 2), int(y + width // 2)
    _grain_fill(im, x0, y0 + 12, x1, y1 - 12, (58, 56, 70, 255), grain=5, mottle=4, seed=202)
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    # Subtle longitudinal tire-track wear & curb shadow
    d.rectangle([x0, y0 + 12, x1, y0 + 20], fill=(28, 26, 36, 75))
    d.rectangle([x0, y1 - 20, x1, y1 - 12], fill=(28, 26, 36, 75))
    d.rectangle([x0, y - 34, x1, y - 18], fill=(42, 40, 52, 55))
    d.rectangle([x0, y + 18, x1, y + 34], fill=(42, 40, 52, 55))
    # Crisp weathered concrete curbs
    d.rectangle([x0, y0, x1, y0 + 12], fill=(104, 102, 100, 255))
    d.rectangle([x0, y1 - 12, x1, y1], fill=(104, 102, 100, 255))
    d.line([(x0, y0 + 12), (x1, y0 + 12)], fill=(36, 34, 42, 210), width=1)
    d.line([(x0, y1 - 12), (x1, y1 - 12)], fill=(36, 34, 42, 210), width=1)
    for x in range(x0, x1, 44):
        d.line([(x, y0), (x, y0 + 11)], fill=(40, 38, 46, 120), width=1)
        d.line([(x, y1 - 11), (x, y1)], fill=(40, 38, 46, 120), width=1)
    # Crisp edge lines & muted warm-amber center dashes
    d.rectangle([x0, y0 + 16, x1, y0 + 18], fill=(208, 204, 196, 155))
    d.rectangle([x0, y1 - 18, x1, y1 - 16], fill=(208, 204, 196, 155))
    for x in range(x0 + 28, x1 - 30, 48):
        d.rectangle([x, y - 2, x + 22, y + 1], fill=(206, 174, 78, 195))
    # Flush gutter grates inside curb
    for gx in range(x0 + 70, x1 - 40, 180):
        d.rectangle([gx, y0 + 2, gx + 20, y0 + 10], fill=(42, 44, 52, 255))
        for i in range(2, 18, 4):
            d.line([(gx + i, y0 + 3), (gx + i, y0 + 9)], fill=(96, 98, 106, 220), width=1)
    im.alpha_composite(ov)


def avenue_ns(im, x, y0, y1, width):
    """North-south wharf avenue with Wagashi Row fine asphalt grain and crisp curbs."""
    x0, x1 = int(x - width // 2), int(x + width // 2)
    _grain_fill(im, x0 + 12, y0, x1 - 12, y1, (58, 56, 70, 255), grain=5, mottle=4, seed=303)
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    d.rectangle([x0 + 12, y0, x0 + 20, y1], fill=(28, 26, 36, 75))
    d.rectangle([x1 - 20, y0, x1 - 12, y1], fill=(28, 26, 36, 75))
    d.rectangle([x0, y0, x0 + 12, y1], fill=(104, 102, 100, 255))
    d.rectangle([x1 - 12, y0, x1, y1], fill=(104, 102, 100, 255))
    d.line([(x0 + 12, y0), (x0 + 12, y1)], fill=(36, 34, 42, 210), width=1)
    d.line([(x1 - 12, y0), (x1 - 12, y1)], fill=(36, 34, 42, 210), width=1)
    for y in range(y0, y1, 44):
        d.line([(x0, y), (x0 + 11, y)], fill=(40, 38, 46, 120), width=1)
        d.line([(x1 - 11, y), (x1, y)], fill=(40, 38, 46, 120), width=1)
    d.rectangle([x0 + 16, y0, x0 + 18, y1], fill=(208, 204, 196, 155))
    d.rectangle([x1 - 18, y0, x1 - 16, y1], fill=(208, 204, 196, 155))
    for y in range(y0 + 36, y1 - 28, 48):
        d.rectangle([x - 2, y, x + 1, y + 22], fill=(206, 174, 78, 195))
    for gy in range(y0 + 80, y1 - 40, 170):
        d.rectangle([x0 + 2, gy, x0 + 10, gy + 18], fill=(42, 44, 52, 255))
        for i in range(2, 16, 4):
            d.line([(x0 + 3, gy + i), (x0 + 9, gy + i)], fill=(96, 98, 106, 220), width=1)
    im.alpha_composite(ov)


def grate(d, x, y, w=36, h=24):
    d.rectangle([x, y, x + w, y + h], fill=(42, 44, 52, 255), outline=(28, 28, 34, 210))
    for i in range(3, w - 2, 4):
        d.line([(x + i, y + 2), (x + i, y + h - 2)], fill=(92, 94, 102, 220), width=1)


def stripes(d, x, y, w=70, h=14):
    d.rectangle([x, y, x + w, y + h], fill=(32, 30, 34, 230))
    for i in range(0, w, 12):
        col = (168, 140, 52, 215) if (i // 12) % 2 == 0 else (34, 32, 36, 230)
        d.polygon([(x + i, y), (min(x + w, x + i + 10), y), (min(x + w, x + i + 6), y + h), (max(x, x + i - 4), y + h)], fill=col)
    d.rectangle([x, y, x + w, y + h], outline=(28, 26, 32, 200))


def seawall(im, x0, y0, x1, y1):
    """Weathered dark stone/concrete harbor retaining wall with subtle damp tide band."""
    _grain_fill(im, x0, y0 + 8, x1, y1, (82, 80, 84, 255), grain=4, mottle=3, seed=404)
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    d.rectangle([x0, y0, x1, y0 + 9], fill=(108, 105, 100, 255))
    d.line([(x0, y0), (x1, y0)], fill=(44, 42, 46, 200), width=1)
    d.line([(x0, y0 + 9), (x1, y0 + 9)], fill=(34, 34, 40, 210), width=1)
    for y in range(y0 + 18, y1 - 8, 14):
        d.line([(x0, y), (x1, y)], fill=(42, 42, 48, 110), width=1)
    # Subtle damp base shadow
    d.rectangle([x0, y1 - 10, x1, y1], fill=(34, 38, 46, 175))
    d.line([(x0, y1 - 1), (x1, y1 - 1)], fill=(22, 24, 30, 220), width=1)
    im.alpha_composite(ov)


def shore_foam(d, points):
    """Subtle delicate shoreline water shimmer — NO cartoon white-dot foam circles."""
    if len(points) < 2:
        return
    for x, y in points:
        d.line([(x - 8, y), (x + 10, y)], fill=(128, 152, 166, 75), width=1)


def water_fill(mask):
    """Kitsune-Chuo-style deep dark-navy harbor water with organic depth & shoreline AO."""
    img = np.zeros((H, W, 4), np.uint8)
    yy, xx = np.mgrid[0:H, 0:W]
    # Smooth organic dark-navy swells + fine harbor surface micro-ripples (NO zebra stripes!)
    swell = (
        np.sin(yy / 22.0 + np.sin(xx / 85.0) * 1.5) * 6.5
        + np.cos(xx / 64.0 - yy / 34.0) * 4.5
        + np.sin(yy / 7.5 + xx / 44.0) * 3.5
    )
    rng = np.random.default_rng(808)
    fine = rng.integers(-7, 8, size=(H, W), dtype=np.int16)
    # Shoreline ambient occlusion: darken water within 14px of land edge
    edge_dist = np.zeros((H, W), dtype=np.float32)
    cur = ~mask
    for step in range(1, 15):
        p = np.pad(cur, 1, mode='edge')
        nxt = p[0:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, 0:-2] | p[1:-1, 2:] | cur
        ring = nxt & (~cur) & mask
        edge_dist[ring] = (15 - step) / 14.0
        cur = nxt
    ao = (edge_dist * 14.0)

    r = np.clip(20.0 + swell * 0.65 + fine - ao * 0.7, 8, 255).astype(np.uint8)
    g = np.clip(34.0 + swell * 0.90 + fine - ao * 0.8, 12, 255).astype(np.uint8)
    b = np.clip(52.0 + swell * 1.15 + fine - ao * 0.9, 18, 255).astype(np.uint8)
    img[mask, 0] = r[mask]
    img[mask, 1] = g[mask]
    img[mask, 2] = b[mask]
    img[mask, 3] = 255
    return Image.fromarray(img, 'RGBA')


def paint_water_lines(im, mask_box):
    """Delicate irregular low-contrast moonlight & harbor-light horizontal shimmer ripples."""
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    x0, y0, x1, y1 = mask_box
    rng = np.random.default_rng(909 + x0 + y0)
    y = y0 + 10
    while y < y1 - 4:
        x = x0 + int(rng.integers(6, 38))
        while x < x1 - 20:
            seg = int(rng.integers(12, 34))
            alpha = int(rng.integers(32, 78))
            d.line([(x, y), (min(x1, x + seg), y)], fill=(116, 148, 168, alpha), width=1)
            x += seg + int(rng.integers(26, 72))
        y += int(rng.integers(14, 24))
    # Mask shimmer strictly to existing opaque water pixels
    ov_arr = np.array(ov)
    im_arr = np.array(im)
    ov_arr[im_arr[..., 3] < 200, 3] = 0
    im.alpha_composite(Image.fromarray(ov_arr, 'RGBA'))


def light_pools(im, pools):
    arr = np.array(im)
    for cx, cy, r, rgb, amax, cool in pools:
        x0 = max(0, int(cx - r))
        y0 = max(0, int(cy - r))
        x1 = min(W, int(cx + r))
        y1 = min(H, int(cy + r))
        if x1 <= x0 or y1 <= y0:
            continue
        yy, xx = np.mgrid[y0:y1, x0:x1]
        fall = np.clip(1.0 - np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r, 0, 1) ** 2
        sa = (fall * amax)[..., None].astype(np.float32)
        sub = arr[y0:y1, x0:x1].astype(np.float32)
        oa = sub[..., 3:4] / 255.0
        src = np.array(rgb, np.float32)
        out_a = sa + oa * (1.0 - sa)
        out_rgb = np.where(out_a > 0, (src * sa + sub[..., :3] * oa * (1.0 - sa)) / np.maximum(out_a, 1e-4), 0)
        sub[..., :3] = out_rgb
        sub[..., 3:4] = out_a * 255.0
        arr[y0:y1, x0:x1] = np.clip(sub, 0, 255)
    return Image.fromarray(arr.astype(np.uint8), 'RGBA')


def save_layer(sector, kind, im):
    im.save(os.path.join(ASSET, '%s_%s.webp' % (sector, kind)), 'WEBP', quality=82, method=4)


# ---------------------------------------------------------------- sectors
def P(pid, kind, sprite, x, y, walkable=False, flip=False):
    w, h = SIZES[sprite]
    item = {
        'id': pid, 'kind': kind, 'sprite': 'assets/ch4/%s.webp' % sprite,
        'x': int(x), 'y': int(y), 'w': w, 'h': h, 'contactShadow': True,
    }
    if walkable:
        item['walkable'] = True
    else:
        item['solid'] = True
    if flip:
        item['flip'] = True
    return item


def build_sectors():
    fish = {
        'id': 'fish_market_wharf',
        'name': 'Fish Market & Wharf',
        'biome': 'kitsune_harbor',
        'description': 'Fish market and wharf on Kitsune Bay. A paved coastal highway, timber stalls, ice crates, and a fishing pier.',
        'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
        'stand': {'x': 1280, 'y': 1600},
        'shimmer': {'x': 900, 'y': 1780, 'w': 900, 'h': 90},
        'crossing': {'sprite': 'trawler', 'y': 2140, 'x0': 2360, 'x1': 2460},
        'bikeLanes': [
            {'id': 'coastal_highway', 'kind': 'coastal', 'name': 'Coastal Highway', 'width': 184, 'points': [[40, 320], [2770, 320]]},
            {'id': 'market_cross_w', 'kind': 'coastal', 'name': 'Market Cross Street', 'width': 176, 'points': [[240, 430], [240, 1500]]},
            {'id': 'market_cross_e', 'kind': 'coastal', 'name': 'Harbor Cross Street', 'width': 176, 'points': [[2140, 430], [2140, 1400]]},
        ],
        'bikeParkSpots': [{'id': 'market_rack', 'kind': 'rack', 'name': 'Wharf Bike Park', 'x': 430, 'y': 500, 'w': 88, 'h': 48}],
        'boatDocks': [{'id': 'fishing_pier', 'kind': 'dock', 'name': 'Fishing Pier', 'x': 1180, 'y': 1560, 'w': 160, 'h': 70}],
        'waterways': [{'id': 'bay_channel', 'kind': 'boat', 'name': 'Kitsune Bay Channel', 'width': 112, 'points': [[700, 2140], [2500, 2140]]}],
        'props': [
            P('gate_n', 'pillar', 'gate', 2460, 64),
            P('gate_s', 'pillar', 'gate', 2460, 450),
            P('lamp_road', 'lantern', 'lantern', 360, 180),
            P('lamp_road_e', 'lantern', 'lantern', 1900, 180),
            P('lamp_pier', 'lantern', 'lantern', 1080, 1460),
            P('lamp_pier_e', 'lantern', 'lantern', 1960, 1460),
            P('stall_a', 'stall', 'stall_fish', 560, 520),
            P('stall_b', 'stall', 'stall_fish', 780, 520),
            P('stall_c', 'stall', 'stall_fish', 1000, 520),
            P('stall_d', 'stall', 'stall_fish', 1460, 520),
            P('stall_e', 'stall', 'stall_fish', 1680, 520),
            P('stall_f', 'stall', 'stall_fish', 560, 760),
            P('stall_g', 'stall', 'stall_fish', 780, 760),
            P('stall_h', 'stall', 'stall_fish', 1460, 760),
            P('stall_i', 'stall', 'stall_fish', 1680, 760),
            P('stall_j', 'stall', 'stall_fish', 1000, 1000),
            P('stall_k', 'stall', 'stall_fish', 1460, 1000),
            P('vend_a', 'vending', 'vend', 1240, 530),
            P('vend_b', 'vending', 'vend', 2440, 950),
            P('ice_a', 'crate', 'ice_crate', 500, 660),
            P('ice_b', 'crate', 'ice_crate', 1400, 660),
            P('ice_c', 'crate', 'ice_crate', 940, 900),
            P('crate_a', 'crate', 'crate', 500, 900),
            P('crate_b', 'crate', 'crate', 1860, 980),
            P('crate_c', 'crate', 'crate', 2280, 1100),
            P('barrel_a', 'barrel', 'barrel', 430, 660),
            P('barrel_b', 'barrel', 'barrel', 2320, 700),
            P('boll_a', 'bollard', 'bollard', 700, 1480),
            P('boll_b', 'bollard', 'bollard', 1700, 1480),
            P('bike_a', 'bike', 'bike', 470, 1180),
            P('pier', 'dock', 'pier_edge', 860, 1500, walkable=True),
            P('trawler_a', 'boat', 'trawler', 620, 1760),
            P('trawler_b', 'boat', 'trawler', 1240, 1760),
            P('trawler_c', 'boat', 'trawler', 1860, 1760),
            P('skiff_a', 'boat', 'skiff', 470, 1800),
            P('skiff_b', 'boat', 'skiff', 2360, 1800),
            P('pile_a', 'piling', 'piling', 560, 1724),
            P('pile_b', 'piling', 'piling', 1140, 1724),
            P('pile_c', 'piling', 'piling', 1760, 1724),
            P('cleat_a', 'cleat', 'cleat', 1500, 1640),
            P('rope_a', 'rope', 'rope', 640, 1460),
            P('buoy_a', 'buoy', 'buoy', 560, 2010),
            P('buoy_b', 'buoy', 'buoy', 1700, 2010),
            P('stall_l', 'stall', 'stall_fish', 1900, 520),
            P('stall_m', 'stall', 'stall_fish', 1900, 760),
            P('stall_n', 'stall', 'stall_fish', 780, 1000),
            P('stall_o', 'stall', 'stall_fish', 1680, 1000),
            P('stall_p', 'stall', 'stall_fish', 560, 1180),
            P('stall_q', 'stall', 'stall_fish', 1900, 1000),
            P('crate_d', 'crate', 'crate', 700, 900),
            P('crate_e', 'crate', 'crate', 1600, 900),
            P('ice_d', 'crate', 'ice_crate', 1200, 900),
            P('barrel_c', 'barrel', 'barrel', 1880, 1180),
            P('lamp_mkt', 'lantern', 'lantern', 1200, 700),
            P('lamp_mkt2', 'lantern', 'lantern', 1800, 1100),
            P('vend_c', 'vending', 'vend', 1980, 1180),
        ],
        'colliders': [
            {'id': 'seawall', 'x': 0, 'y': 0, 'w': W, 'h': 156, 'solid': True},
            {'id': 'water_n', 'x': 340, 'y': 1720, 'w': W - 340, 'h': 340, 'solid': True},
            {'id': 'water_s', 'x': 340, 'y': 2210, 'w': W - 340, 'h': H - 2210, 'solid': True},
        ],
        'transitions': [
            {'id': 'to_pier', 'to': 'pier4_containers', 'x': 2720, 'y': 250, 'w': 88, 'h': 140, 'spawn': {'x': 96, 'y': 320}},
            {'id': 'to_drydock', 'to': 'drydock2_shipyard', 'x': 188, 'y': 2140, 'w': 104, 'h': 96, 'spawn': {'x': 220, 'y': 180}},
            {'id': 'boat_to_shrine', 'to': 'tide_gate_shrine', 'by': 'boat', 'mode': 'boat', 'x': 1190, 'y': 1570, 'w': 96, 'h': 52, 'spawn': {'x': 620, 'y': 1180}},
        ],
        'lights': [
            (560, 560, 150, (255, 186, 96), 0.34), (1100, 560, 140, (255, 176, 90), 0.28),
            (1700, 560, 140, (255, 176, 90), 0.26), (1280, 1500, 160, (255, 186, 96), 0.30),
            (2000, 1500, 120, (40, 58, 82), 0.2), (240, 320, 160, (36, 48, 72), 0.18),
        ],
    }
    pier = {
        'id': 'pier4_containers',
        'name': 'Pier 4 & Container Yard',
        'biome': 'kitsune_harbor',
        'description': 'Pier 4 and the container yard. Wide cargo bike lanes, painted containers, rail tracks, and a deep-water slip.',
        'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
        'stand': {'x': 1100, 'y': 1580},
        'shimmer': {'x': 700, 'y': 1780, 'w': 800, 'h': 90},
        'crossing': {'sprite': 'motorboat', 'y': 2140, 'x0': 200, 'x1': 360},
        'bikeLanes': [
            {'id': 'cargo_lane', 'kind': 'paved', 'name': 'Cargo Lane', 'width': 184, 'points': [[40, 320], [2770, 320]]},
            {'id': 'container_alley', 'kind': 'paved', 'name': 'Container Alley', 'width': 176, 'points': [[2300, 430], [2300, 1400]]},
        ],
        'bikeParkSpots': [{'id': 'yard_rack', 'kind': 'rack', 'name': 'Container Yard Bike Park', 'x': 2480, 'y': 520, 'w': 80, 'h': 48}],
        'boatDocks': [{'id': 'cargo_slip', 'kind': 'dock', 'name': 'Deep-Water Cargo Slip', 'x': 1040, 'y': 1560, 'w': 160, 'h': 70}],
        'waterways': [{'id': 'slip_channel', 'kind': 'boat', 'name': 'Deep-Water Slip', 'width': 112, 'points': [[80, 2140], [2100, 2140]]}],
        'props': [
            P('lamp_p', 'lantern', 'lantern', 900, 1460),
            P('lamp_p2', 'lantern', 'lantern', 1680, 1460),
            P('cont_r', 'container', 'container_red', 700, 520),
            P('cont_o', 'container', 'container_ochre', 860, 520),
            P('cont_t', 'container', 'container_teal', 700, 660),
            P('cont_r2', 'container', 'container_red', 860, 660),
            P('cont_o2', 'container', 'container_ochre', 1180, 520),
            P('cont_t2', 'container', 'container_teal', 1340, 520),
            P('cont_r3', 'container', 'container_red', 1180, 660),
            P('cont_o3', 'container', 'container_ochre', 1340, 680),
            P('cont_t3', 'container', 'container_teal', 1600, 520),
            P('cont_r4', 'container', 'container_red', 1760, 540),
            P('cont_o4', 'container', 'container_ochre', 1600, 680),
            P('cont_t4', 'container', 'container_teal', 1760, 680),
            P('cont_r5', 'container', 'container_red', 1180, 800),
            P('cont_o5', 'container', 'container_ochre', 1340, 800),
            P('cont_t5', 'container', 'container_teal', 1600, 800),
            P('crane_p', 'crane', 'crane', 420, 500),
            P('crane_p2', 'crane', 'crane', 1960, 500),
            P('crate_p', 'crate', 'crate', 980, 1300),
            P('barrel_p', 'barrel', 'barrel', 900, 1300),
            P('boll_p', 'bollard', 'bollard', 700, 1480),
            P('boll_q', 'bollard', 'bollard', 1500, 1480),
            P('bike_p', 'bike', 'bike', 2460, 700),
            P('pier_p', 'dock', 'pier_edge', 760, 1500, walkable=True),
            P('boat_p', 'boat', 'trawler', 80, 1760),
            P('boat_p2', 'boat', 'trawler', 1500, 1760),
            P('pile_p', 'piling', 'piling', 540, 1724),
            P('buoy_p', 'buoy', 'buoy', 620, 2010),
            P('buoy_p2', 'buoy', 'buoy', 1900, 2010),
            P('rope_p', 'rope', 'rope', 640, 1470),
            P('cleat_p', 'cleat', 'cleat', 1400, 1640),
            P('vend_p', 'vending', 'vend', 2060, 1290),
            P('vend_p2', 'vending', 'vend', 2140, 1290),
            P('cont_r6', 'container', 'container_red', 700, 800),
            P('cont_o6', 'container', 'container_ochre', 860, 800),
            P('cont_t6', 'container', 'container_teal', 1760, 800),
            P('cont_r7', 'container', 'container_red', 700, 930),
            P('cont_t7', 'container', 'container_teal', 860, 930),
            P('cont_o7', 'container', 'container_ochre', 1760, 930),
            P('cont_r8', 'container', 'container_red', 2062, 800),
            P('cont_o8', 'container', 'container_ochre', 1900, 930),
            P('crate_p2', 'crate', 'crate', 1500, 1300),
            P('barrel_p2', 'barrel', 'barrel', 1070, 1302),
        ],
        'colliders': [
            {'id': 'seawall', 'x': 0, 'y': 0, 'w': W, 'h': 156, 'solid': True},
            {'id': 'water_n', 'x': 0, 'y': 1720, 'w': 2480, 'h': 340, 'solid': True},
            {'id': 'water_s', 'x': 0, 'y': 2210, 'w': 2480, 'h': H - 2210, 'solid': True},
        ],
        'transitions': [
            {'id': 'to_market', 'to': 'fish_market_wharf', 'x': 0, 'y': 250, 'w': 88, 'h': 140, 'spawn': {'x': 2620, 'y': 320}},
            {'id': 'boat_to_shrine', 'to': 'tide_gate_shrine', 'by': 'boat', 'mode': 'boat', 'x': 1060, 'y': 1570, 'w': 96, 'h': 52, 'spawn': {'x': 680, 'y': 1180}},
        ],
        'lights': [(900, 1500, 140, (255, 186, 96), 0.32), (1200, 560, 130, (255, 170, 80), 0.22),
                   (1700, 700, 120, (36, 48, 70), 0.2)],
    }
    dry = {
        'id': 'drydock2_shipyard',
        'name': 'Drydock 2 & Shipyard',
        'biome': 'kitsune_harbor',
        'description': 'Drydock 2 and the shipyard. Gantry cranes over the repair basin, and the launch where a skiff and a motorboat meet the water.',
        'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
        'stand': {'x': 1400, 'y': 1680},
        'shimmer': {'x': 1000, 'y': 1080, 'w': 700, 'h': 180},
        'crossing': {'sprite': 'skiff', 'y': 1280, 'x0': 1100, 'x1': 1500},
        'bikeLanes': [{'id': 'yard_lane', 'kind': 'paved', 'name': 'Shipyard Lane', 'width': 184, 'points': [[80, 1960], [2700, 1960]]}],
        'bikeParkSpots': [{'id': 'yard_park', 'kind': 'rack', 'name': 'Shipyard Bike Park', 'x': 360, 'y': 1500, 'w': 72, 'h': 44}],
        'boatDocks': [{'id': 'launch_dock', 'kind': 'dock', 'name': 'Boatyard Launch', 'x': 1280, 'y': 1560, 'w': 180, 'h': 64}],
        'waterways': [{'id': 'basin_channel', 'kind': 'boat', 'name': 'Launch Channel', 'width': 80, 'points': [[1040, 1080], [1760, 1080]]}],
        'props': [
            P('lamp_d', 'lantern', 'lantern', 1400, 180),
            P('lamp_d2', 'lantern', 'lantern', 2200, 180),
            P('crane_l', 'crane', 'crane', 980, 620),
            P('crane_r', 'crane', 'crane', 1680, 620, flip=True),
            P('crane_l2', 'crane', 'crane', 620, 700),
            P('crane_r2', 'crane', 'crane', 2060, 700, flip=True),
            P('scaffold_d', 'scaffold', 'scaffold', 520, 1100),
            P('scaffold_e', 'scaffold', 'scaffold', 2160, 1100),
            P('gate_d', 'pillar', 'gate', 2480, 1760),
            P('gate_e', 'pillar', 'gate', 180, 1760),
            P('motor', 'boat', 'motorboat', 1260, 1240),
            P('skiff_d', 'boat', 'skiff', 1040, 1360),
            P('pier_d', 'dock', 'pier_edge', 1240, 1540, walkable=True),
            P('boll_d', 'bollard', 'bollard', 1100, 1540),
            P('barrel_d', 'barrel', 'barrel', 500, 980),
            P('barrel_e', 'barrel', 'barrel', 2260, 980),
            P('crate_d', 'crate', 'crate', 480, 860),
            P('crate_e', 'crate', 'crate', 2280, 860),
            P('bike_d', 'bike', 'bike', 420, 1380),
            P('pile_d', 'piling', 'piling', 1960, 1200),
            P('rope_d', 'rope', 'rope', 1080, 1620),
            P('cleat_d', 'cleat', 'cleat', 1180, 1620),
            P('buoy_d', 'buoy', 'buoy', 1680, 1320),
            P('vend_d', 'vending', 'vend', 2360, 1500),
            P('crate_f', 'crate', 'crate', 560, 1280),
            P('crate_g', 'crate', 'crate', 2200, 1300),
            P('barrel_f', 'barrel', 'barrel', 640, 1400),
            P('barrel_g', 'barrel', 'barrel', 2120, 1420),
            P('scaffold_f', 'scaffold', 'scaffold', 700, 520),
            P('scaffold_g', 'scaffold', 'scaffold', 1960, 520),
            # shipyard work clusters filling the north / east / west aprons
            P('cont_n1', 'container', 'container_red', 260, 190),
            P('cont_n2', 'container', 'container_teal', 420, 190),
            P('cont_n3', 'container', 'container_ochre', 2300, 190),
            P('cont_n4', 'container', 'container_teal', 2450, 190),
            P('lamp_n1', 'lantern', 'lantern', 640, 180),
            P('lamp_n2', 'lantern', 'lantern', 2600, 180),
            P('lamp_n3', 'lantern', 'lantern', 1900, 180),
            P('crate_n1', 'crate', 'crate', 760, 230),
            P('crate_n2', 'crate', 'crate', 836, 236),
            P('crate_n3', 'crate', 'crate', 798, 290),
            P('barrel_n1', 'barrel', 'barrel', 930, 250),
            P('barrel_n2', 'barrel', 'barrel', 984, 256),
            P('barrel_n3', 'barrel', 'barrel', 956, 316),
            P('scaffold_n1', 'scaffold', 'scaffold', 1080, 200),
            P('scaffold_n2', 'scaffold', 'scaffold', 1640, 200),
            P('crate_n4', 'crate', 'crate', 1240, 260),
            P('crate_n5', 'crate', 'crate', 1316, 266),
            P('barrel_n4', 'barrel', 'barrel', 1500, 270),
            P('barrel_n5', 'barrel', 'barrel', 1554, 276),
            P('boll_n1', 'bollard', 'bollard', 300, 400),
            P('boll_n2', 'bollard', 'bollard', 2520, 400),
            P('crate_w1', 'crate', 'crate', 200, 620),
            P('crate_w2', 'crate', 'crate', 276, 626),
            P('crate_w3', 'crate', 'crate', 238, 680),
            P('barrel_w1', 'barrel', 'barrel', 380, 640),
            P('barrel_w2', 'barrel', 'barrel', 434, 646),
            P('scaffold_w1', 'scaffold', 'scaffold', 200, 1000),
            P('crate_w4', 'crate', 'crate', 340, 1060),
            P('barrel_w3', 'barrel', 'barrel', 420, 1066),
            P('boll_w1', 'bollard', 'bollard', 180, 1300),
            P('boll_w2', 'bollard', 'bollard', 180, 1420),
            P('crate_w5', 'crate', 'crate', 300, 1560),
            P('crate_w6', 'crate', 'crate', 376, 1566),
            P('barrel_w4', 'barrel', 'barrel', 240, 1620),
            P('crate_e1', 'crate', 'crate', 2440, 620),
            P('crate_e2', 'crate', 'crate', 2516, 626),
            P('crate_e3', 'crate', 'crate', 2478, 680),
            P('barrel_e1', 'barrel', 'barrel', 2620, 640),
            P('barrel_e2', 'barrel', 'barrel', 2674, 646),
            P('scaffold_e1', 'scaffold', 'scaffold', 2500, 1000),
            P('crate_e4', 'crate', 'crate', 2380, 1060),
            P('barrel_e3', 'barrel', 'barrel', 2640, 1100),
            P('boll_e1', 'bollard', 'bollard', 2640, 1300),
            P('boll_e2', 'bollard', 'bollard', 2640, 1420),
            P('crate_e5', 'crate', 'crate', 2400, 1660),
            P('barrel_e4', 'barrel', 'barrel', 2500, 1566),
            P('barrel_e5', 'barrel', 'barrel', 2554, 1572),
            P('lamp_w1', 'lantern', 'lantern', 200, 760),
            P('lamp_e1', 'lantern', 'lantern', 2600, 760),
        ],
        'colliders': [
            {'id': 'east_wall', 'x': 420, 'y': 0, 'w': W - 420, 'h': 140, 'solid': True},
            {'id': 'basin_n', 'x': 980, 'y': 980, 'w': 860, 'h': 50, 'solid': True},
            {'id': 'basin_s', 'x': 980, 'y': 1140, 'w': 860, 'h': 380, 'solid': True},
        ],
        'transitions': [
            {'id': 'to_market', 'to': 'fish_market_wharf', 'x': 168, 'y': 0, 'w': 104, 'h': 96, 'spawn': {'x': 220, 'y': 2040}},
            {'id': 'boat_to_shrine', 'to': 'tide_gate_shrine', 'by': 'boat', 'mode': 'boat', 'x': 1320, 'y': 1564, 'w': 96, 'h': 52, 'spawn': {'x': 700, 'y': 1180}},
        ],
        'lights': [(1400, 220, 130, (255, 186, 96), 0.3), (1100, 700, 100, (255, 170, 80), 0.18),
                   (1400, 1200, 160, (32, 48, 70), 0.2)],
    }
    isle = {
        'id': 'tide_gate_shrine',
        'name': 'Tide-Gate Shrine & Breakwater Island',
        'biome': 'kitsune_harbor',
        'description': 'Tide-Gate Shrine on the breakwater island in Kitsune Bay. Reached only by boat. Coastal pines, a seaside torii, and a landing dock.',
        'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
        'stand': {'x': 1420, 'y': 1320},
        'shimmer': {'x': 200, 'y': 180, 'w': 500, 'h': 70},
        'crossing': {'sprite': 'skiff', 'y': 220, 'x0': 900, 'x1': 1300},
        'bikeLanes': [{'id': 'shrine_loop', 'kind': 'coastal', 'name': 'Breakwater Loop', 'width': 160,
                       'points': [[900, 820], [1900, 820], [1900, 1500], [900, 1500], [900, 820]]}],
        'bikeParkSpots': [{'id': 'island_park', 'kind': 'rack', 'name': 'Breakwater Bike Park', 'x': 1380, 'y': 1680, 'w': 72, 'h': 40}],
        'boatDocks': [{'id': 'shrine_landing', 'kind': 'dock', 'name': 'Tide-Gate Landing', 'x': 430, 'y': 1120, 'w': 140, 'h': 70}],
        'waterways': [{'id': 'breakwater_channel', 'kind': 'boat', 'name': 'Breakwater Channel', 'width': 88,
                       'points': [[64, 56], [2750, 56], [2750, 2250], [64, 2250], [64, 56]]}],
        'props': [
            P('torii_i', 'torii', 'torii', 1340, 1080),
            P('torii_i2', 'torii', 'torii', 1340, 860),
            P('lamp_i', 'lantern', 'lantern', 1500, 1160),
            P('lamp_i2', 'lantern', 'lantern', 1240, 1160),
            P('lamp_i3', 'lantern', 'lantern', 1500, 900),
            P('pine_nw', 'tree', 'pine', 700, 560),
            P('pine_n', 'tree', 'pine', 1500, 560),
            P('pine_s', 'tree', 'pine', 1120, 1580),
            P('rock_a', 'boulder', 'rock', 1560, 1360),
            P('rock_b', 'boulder', 'rock', 980, 1040),
            P('rock_c', 'boulder', 'rock', 1800, 1100),
            P('skiff_i', 'boat', 'skiff', 300, 1260),
            P('buoy_i', 'buoy', 'buoy', 260, 1180),
            P('pile_i', 'piling', 'piling', 360, 980),
            P('cleat_i', 'cleat', 'cleat', 400, 1280),
            P('rope_i', 'rope', 'rope', 1200, 1760),
            P('boll_i', 'bollard', 'bollard', 1280, 1240),
            P('pine_s0', 'tree', 'pine', 680, 1372),
            P('pine_s5', 'tree', 'pine', 1280, 1652),
            P('pine_s9', 'tree', 'pine', 1520, 1652),
            P('pine_x1', 'tree', 'pine', 860, 470),
            P('pine_x3', 'tree', 'pine', 1050, 430),
            P('pine_x4', 'tree', 'pine', 1200, 485),
            P('pine_x6', 'tree', 'pine', 1400, 420),
            P('pine_x7', 'tree', 'pine', 1650, 485),
            P('pine_x9', 'tree', 'pine', 1950, 430),
            P('pine_x22', 'tree', 'pine', 620, 640),
            P('pine_x24', 'tree', 'pine', 620, 920),
            P('pine_x26', 'tree', 'pine', 620, 1200),
            P('pine_x29', 'tree', 'pine', 2020, 640),
            P('pine_x30', 'tree', 'pine', 2120, 780),
            P('pine_x31', 'tree', 'pine', 2020, 920),
            P('pine_x32', 'tree', 'pine', 2120, 1060),
            P('pine_x33', 'tree', 'pine', 2020, 1200),
            P('pine_x34', 'tree', 'pine', 2120, 1340),
            P('rock_d', 'boulder', 'rock', 800, 760),
            P('rock_e', 'boulder', 'rock', 1980, 1400),
            P('rock_f', 'boulder', 'rock', 1700, 1700),
            # inner shrine-island planting: pines, mossy boulders, stone lanterns
            P('pine_i1', 'tree', 'pine', 760, 800),
            P('pine_i2', 'tree', 'pine', 1040, 930),
            P('pine_i3', 'tree', 'pine', 1700, 930),
            P('pine_i4', 'tree', 'pine', 1700, 1200),
            P('pine_i5', 'tree', 'pine', 2010, 1400),
            P('pine_i6', 'tree', 'pine', 1600, 1600),
            P('pine_i8', 'tree', 'pine', 940, 1560),
            P('pine_i9', 'tree', 'pine', 1420, 1720),
            P('rock_i1', 'boulder', 'rock', 1080, 880),
            P('rock_i2', 'boulder', 'rock', 760, 1000),
            P('rock_i3', 'boulder', 'rock', 780, 1360),
            P('rock_i4', 'boulder', 'rock', 1940, 1040),
            P('rock_i5', 'boulder', 'rock', 1640, 1220),
            P('rock_i6', 'boulder', 'rock', 1040, 1360),
            P('lamp_a1', 'lantern', 'lantern', 720, 1060),
            P('lamp_a2', 'lantern', 'lantern', 720, 1262),
            P('lamp_a3', 'lantern', 'lantern', 1140, 1060),
            P('lamp_a4', 'lantern', 'lantern', 1000, 1262),
            P('lamp_c1', 'lantern', 'lantern', 1200, 900),
            P('lamp_c2', 'lantern', 'lantern', 1580, 900),
            P('lamp_c3', 'lantern', 'lantern', 1200, 1340),
            P('lamp_c4', 'lantern', 'lantern', 1660, 1340),
        ],
        'colliders': [
            {'id': 'moat_n', 'x': 380, 'y': 150, 'w': 1980, 'h': 180, 'solid': True},
            {'id': 'moat_s', 'x': 380, 'y': 1900, 'w': 1980, 'h': 260, 'solid': True},
            {'id': 'moat_w', 'x': 170, 'y': 360, 'w': 220, 'h': 1540, 'solid': True},
            {'id': 'moat_e', 'x': 2360, 'y': 360, 'w': 340, 'h': 1540, 'solid': True},
        ],
        'transitions': [
            {'id': 'boat_to_market', 'to': 'fish_market_wharf', 'by': 'boat', 'mode': 'boat', 'x': 450, 'y': 1130, 'w': 80, 'h': 48, 'spawn': {'x': 1280, 'y': 1600}},
            {'id': 'boat_to_pier', 'to': 'pier4_containers', 'by': 'boat', 'mode': 'boat', 'x': 500, 'y': 1130, 'w': 60, 'h': 48, 'spawn': {'x': 1100, 'y': 1580}},
            {'id': 'boat_to_dry', 'to': 'drydock2_shipyard', 'by': 'boat', 'mode': 'boat', 'x': 450, 'y': 1184, 'w': 70, 'h': 28, 'spawn': {'x': 1400, 'y': 1680}},
        ],
        'lights': [(1500, 1160, 120, (255, 186, 96), 0.36), (1400, 1000, 160, (255, 150, 80), 0.16),
                   (1400, 1400, 100, (36, 52, 74), 0.2)],
    }
    return [fish, pier, dry, isle]


def paint_fish(s):
    im = new(W, H, SLATE_A)
    pave(im, 0, 0, W, H, SLATE_A, step=96, seed=11)
    facade(im, 0, 0, W, 156, 'WHARF')
    seawall(im, 0, 120, W, 168)
    avenue_ns(im, 240, 420, H - 8, 176)
    avenue_ns(im, 2140, 420, 1420, 176)
    road(im, 40, W - 20, 320, 184)
    pave(im, 340, 430, 2580, 1420, CONC_F, step=96, seed=12)
    d = ImageDraw.Draw(im)
    d.rectangle([340, 430, 2580, 1420], outline=(38, 38, 46, 180), width=1)
    # warehouse loading apron
    pave(im, 2320, 460, 2560, 900, (78, 76, 80, 255), step=72, seed=14)
    planks(im, 420, 1420, 2520, 1712)
    d = ImageDraw.Draw(im)
    d.rectangle([420, 1416, 2520, 1424], fill=(98, 94, 88, 255), outline=(40, 36, 34, 210))
    d.rectangle([420, 1424, 428, 1712], fill=(74, 56, 42, 255), outline=(36, 26, 20, 220))
    d.rectangle([2512, 1424, 2520, 1712], fill=(74, 56, 42, 255), outline=(36, 26, 20, 220))
    d.rectangle([420, 1704, 2520, 1712], fill=(64, 48, 36, 255), outline=(30, 22, 18, 230))
    stripes(d, 1180, 1426)
    return im


def paint_pier(s):
    im = new(W, H, SLATE_A)
    pave(im, 0, 0, W, H, SLATE_A, step=96, seed=21)
    facade(im, 0, 0, W, 156, 'PIER 4')
    seawall(im, 0, 120, W, 168)
    road(im, 40, W - 20, 320, 184)
    avenue_ns(im, 2300, 420, 1680, 176)
    pave(im, 200, 430, 2620, 1420, (86, 86, 86, 255), step=96, seed=22)
    d = ImageDraw.Draw(im)
    d.rectangle([200, 430, 2620, 1420], outline=(38, 38, 46, 180), width=1)
    for yy in (1080, 1096, 1240, 1256):
        for x in range(220, 2200, 22):
            d.line([(x, yy - 6), (x + 6, yy + 16)], fill=(54, 42, 34, 195), width=3)
        d.line([(220, yy), (2200, yy)], fill=(44, 46, 52, 240), width=3)
        d.line([(220, yy - 1), (2200, yy - 1)], fill=(116, 118, 124, 170), width=1)
    grate(d, 1500, 800)
    planks(im, 500, 1420, 2200, 1712)
    d = ImageDraw.Draw(im)
    d.rectangle([500, 1416, 2200, 1424], fill=(98, 94, 88, 255), outline=(40, 36, 34, 210))
    d.rectangle([500, 1424, 508, 1712], fill=(74, 56, 42, 255), outline=(36, 26, 20, 220))
    d.rectangle([2192, 1424, 2200, 1712], fill=(74, 56, 42, 255), outline=(36, 26, 20, 220))
    d.rectangle([500, 1704, 2200, 1712], fill=(64, 48, 36, 255), outline=(30, 22, 18, 230))
    stripes(d, 1040, 1426)
    return im


def paint_dry(s):
    im = new(W, H, CONC_F)
    pave(im, 0, 0, W, H, CONC_F, step=96, seed=31)
    pave(im, 0, 1760, W, H, (56, 56, 68, 255), step=96, seed=32)
    facade(im, 0, 0, W, 140, 'DRYDOCK 2')
    seawall(im, 0, 100, W, 150)
    road(im, 40, W - 20, 1960, 184)
    # stepped basin rim around larger flooded drydock
    d = ImageDraw.Draw(im)
    d.rectangle([940, 900, 1880, 980], fill=CONC_T, outline=(40, 40, 46, 200))
    d.rectangle([960, 940, 1860, 990], fill=CONC_S, outline=(36, 36, 42, 200))
    d.rectangle([960, 1510, 1860, 1580], fill=CONC_S, outline=(36, 36, 42, 200))
    d.rectangle([940, 980, 980, 1540], fill=CONC_S, outline=(36, 36, 42, 200))
    d.rectangle([1840, 980, 1880, 1540], fill=CONC_S, outline=(36, 36, 42, 200))
    stripes(d, 1300, 1600, 80, 14)
    grate(d, 700, 800)
    grate(d, 2000, 800)
    return im


def island_mask():
    """Natural organic coastal rocky breakwater islet (not a compass circle)."""
    yy, xx = np.mgrid[0:H, 0:W]
    dx = (xx - 1410.0) / 900.0
    dy = (yy - 1160.0) / 720.0
    ang = np.arctan2(dy, dx)
    r_mod = 1.0 + 0.035 * np.sin(5 * ang + 0.4) + 0.024 * np.cos(8 * ang + 1.3) + 0.014 * np.sin(13 * ang)
    return (dx * dx + dy * dy) < (r_mod * r_mod)


def paint_isle(s):
    mask = island_mask()
    im = water_fill(np.ones((H, W), dtype=bool))
    paint_water_lines(im, (0, 0, W, H))
    ov = new(W, H, (86, 84, 80, 255))
    pave(ov, 420, 380, 2400, 1960, (86, 84, 80, 255), step=88, seed=41)
    pave(ov, 1180, 820, 1640, 1320, (100, 96, 90, 255), step=64, seed=42)
    od = ImageDraw.Draw(ov)
    od.rectangle([1180, 820, 1640, 1320], outline=(48, 46, 44, 180), width=1)
    od.rectangle([980, 700, 1840, 1520], outline=(58, 56, 52, 130), width=2)
    # mossy / grassy coastal earth patches around the outer pine groves
    rng_m = np.random.default_rng(77)
    moss = Image.new('L', (W, H), 0)
    md = ImageDraw.Draw(moss)
    for (cx, cy, rx, ry) in ((760, 700, 230, 150), (1120, 600, 220, 120), (1480, 610, 230, 120),
                            (1860, 640, 200, 130), (2120, 900, 120, 260), (2100, 1260, 120, 230),
                            (660, 980, 110, 220), (660, 1340, 120, 180), (1180, 1700, 260, 130),
                            (1560, 1720, 220, 120), (1900, 1560, 160, 130), (1000, 1560, 150, 110)):
        md.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)
    ma = np.array(moss).astype(np.float32) / 255.0
    nz = rng_m.normal(0, 1, size=(H // 8 + 1, W // 8 + 1))
    nz = np.array(Image.fromarray(((nz - nz.min()) / (np.ptp(nz) + 1e-6) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255.0
    ma = np.clip(ma * (0.55 + 0.9 * nz) - 0.18, 0, 1)
    fine = rng_m.normal(0, 7, size=(H, W))
    oarr = np.array(ov).astype(np.float32)
    grass_col = np.stack([np.full((H, W), 70.0) + fine, np.full((H, W), 84.0) + fine, np.full((H, W), 56.0) + fine * 0.6], -1)
    oarr[..., :3] = oarr[..., :3] * (1 - ma[..., None] * 0.8) + grass_col * (ma[..., None] * 0.8)
    # stone-paved shrine approach path: west jetty steps -> central torii courtyard
    path = Image.new('L', (W, H), 0)
    pd = ImageDraw.Draw(path)
    pd.polygon([(620, 1096), (1190, 1096), (1190, 1214), (620, 1214)], fill=255)
    pa = np.array(path) > 0
    stone = np.stack([np.full((H, W), 122.0), np.full((H, W), 116.0), np.full((H, W), 104.0)], -1)
    yy2, xx2 = np.mgrid[0:H, 0:W]
    # flagstone joints
    row = ((yy2 - 1096) // 30)
    joint = ((yy2 - 1096) % 30 < 2) | (((xx2 - 620 + (row % 2) * 22) % 44) < 2)
    sn = rng_m.normal(0, 6, size=(H, W)) + rng_m.normal(0, 5, size=(H // 6 + 1, W // 6 + 1)).repeat(6, 0).repeat(6, 1)[:H, :W]
    stone = stone + sn[..., None]
    stone[joint] -= 26
    edge = pa & ~(((yy2 >= 1100) & (yy2 <= 1209)))
    stone[edge] -= 14
    oarr[..., :3] = np.where(pa[..., None], stone, oarr[..., :3])
    ov = Image.fromarray(np.clip(oarr, 0, 255).astype(np.uint8), 'RGBA')
    arr = np.array(ov)
    base = np.array(im)
    erode = mask.copy()
    for _ in range(14):
        p = np.pad(erode, 1, mode='constant', constant_values=False)
        erode = p[0:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, 0:-2] & p[1:-1, 2:] & erode
    rim = mask & (~erode)
    arr[rim, 0] = np.clip(arr[rim, 0].astype(np.int16) - 22, 24, 255).astype(np.uint8)
    arr[rim, 1] = np.clip(arr[rim, 1].astype(np.int16) - 14, 28, 255).astype(np.uint8)
    arr[rim, 2] = np.clip(arr[rim, 2].astype(np.int16) - 20, 26, 255).astype(np.uint8)
    dil = mask.copy()
    for _ in range(10):
        p = np.pad(dil, 1, mode='constant', constant_values=False)
        dil = p[0:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, 0:-2] | p[1:-1, 2:] | dil
    water_ao = dil & (~mask)
    base[water_ao, 0] = (base[water_ao, 0] * 0.68).astype(np.uint8)
    base[water_ao, 1] = (base[water_ao, 1] * 0.68).astype(np.uint8)
    base[water_ao, 2] = (base[water_ao, 2] * 0.72).astype(np.uint8)
    base[mask] = arr[mask]
    im = Image.fromarray(base, 'RGBA')
    planks(im, 250, 1110, 620, 1200)
    idraw = ImageDraw.Draw(im)
    idraw.rectangle([250, 1108, 620, 1116], fill=(76, 58, 42, 255), outline=(34, 26, 20, 225))
    idraw.rectangle([250, 1194, 620, 1202], fill=(76, 58, 42, 255), outline=(34, 26, 20, 225))
    for si, sx in enumerate((590, 600, 610)):
        col = (104 - si * 4, 100 - si * 4, 94 - si * 4, 255)
        idraw.rectangle([sx, 1114, sx + 10, 1196], fill=col, outline=(44, 42, 40, 210))
    return im


def paint_water_fish():
    yy, xx = np.mgrid[0:H, 0:W]
    shore = 1710 + 6 * np.sin(xx / 95.0)
    mask = (yy > shore) & (xx > 340)
    im = water_fill(mask)
    paint_water_lines(im, (340, 1710, W, H))
    im = light_pools(im, [(900, 1800, 120, (220, 168, 92), 0.14, False), (1700, 1820, 120, (210, 164, 96), 0.12, False)])
    arr = np.array(im)
    arr[~mask, 3] = 0
    return Image.fromarray(arr, 'RGBA')


def paint_water_pier():
    yy, xx = np.mgrid[0:H, 0:W]
    shore = 1710 + 6 * np.sin(xx / 85.0)
    mask = (yy > shore) & (xx < 2480)
    im = water_fill(mask)
    paint_water_lines(im, (0, 1710, 2480, H))
    im = light_pools(im, [(800, 1800, 120, (220, 168, 92), 0.13, False)])
    arr = np.array(im)
    arr[~mask, 3] = 0
    return Image.fromarray(arr, 'RGBA')


def paint_water_dry():
    yy, xx = np.mgrid[0:H, 0:W]
    basin = (xx > 980) & (xx < 1840) & (yy > 980) & (yy < 1520)
    im = water_fill(basin)
    paint_water_lines(im, (980, 980, 1840, 1520))
    return im


def paint_water_isle():
    land = island_mask()
    yy, xx = np.mgrid[0:H, 0:W]
    dock = (xx >= 250) & (xx <= 630) & (yy >= 1108) & (yy <= 1202)
    mask = ~land & ~dock
    im = water_fill(mask)
    paint_water_lines(im, (0, 40, W, H - 20))
    return im


def paint_elevation_fish():
    im = new(W, H)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 156, W, 168], fill=(64, 62, 64, 210))
    arr = np.array(im)
    rng = np.random.default_rng(88)
    noise = rng.integers(-18, 19, size=(12, W), dtype=np.int16)
    band = arr[156:168, :, :3].astype(np.int16) + noise[..., None]
    arr[156:168, :, :3] = np.clip(band, 0, 255).astype(np.uint8)
    im = Image.fromarray(arr, 'RGBA')
    d = ImageDraw.Draw(im)
    d.line([(0, 156), (W, 156)], fill=(34, 34, 40, 210), width=1)
    d.line([(0, 167), (W, 167)], fill=(22, 24, 30, 210), width=1)
    # 4x map: thin strip vanishes in the 160px downsample used by the untextured check,
    # so add real textured elevation detail (kerb shadows along wharf & plaza edges).
    arr = np.array(im)
    rng = np.random.default_rng(89)
    for (y0, y1, x0, x1, base) in ((1396, 1422, 400, 2540, (70, 62, 54)),
                                   (1700, 1726, 400, 2540, (40, 42, 50)),
                                   (418, 442, 340, 2600, (60, 60, 64))):
        h_, w_ = y1 - y0, x1 - x0
        n = rng.normal(0, 9, size=(h_, w_, 1))
        grad = np.linspace(14, -14, h_)[:, None, None]
        arr[y0:y1, x0:x1, :3] = np.clip(np.array(base) + n + grad, 0, 255).astype(np.uint8)
        arr[y0:y1, x0:x1, 3] = 190
    im = Image.fromarray(arr, 'RGBA')
    return im


def paint_elevation_pier():
    return paint_elevation_fish()


def paint_elevation_dry():
    im = new(W, H)
    d = ImageDraw.Draw(im)
    for (y, col) in ((960, CONC_T), (974, CONC_F), (988, CONC_S)):
        d.rectangle([980, y, 1840, y + 12], fill=col, outline=(38, 38, 44, 190))
    for (y, col) in ((1508, CONC_S), (1522, CONC_F), (1536, CONC_T)):
        d.rectangle([980, y, 1840, y + 12], fill=col, outline=(38, 38, 44, 190))
    d.rectangle([0, 140, W, 152], fill=(64, 62, 64, 210))
    d.line([(0, 140), (W, 140)], fill=(34, 34, 40, 210), width=1)
    return im


def paint_elevation_isle():
    """Textured dark breakwater stone lip hugging the organic island contour (clear of jetty)."""
    mask = island_mask()
    erode = mask.copy()
    for _ in range(7):
        p = np.pad(erode, 1, mode='constant', constant_values=False)
        erode = p[0:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, 0:-2] & p[1:-1, 2:] & erode
    yy, xx = np.mgrid[0:H, 0:W]
    dock = (xx >= 245) & (xx <= 635) & (yy >= 1104) & (yy <= 1206)
    lip = mask & (~erode) & (~dock)
    arr = np.zeros((H, W, 4), dtype=np.uint8)
    rng = np.random.default_rng(515)
    n = rng.integers(-16, 17, size=(H, W), dtype=np.int16)
    grad = np.clip((yy - 440.0) / 1440.0, 0.0, 1.0)
    base_v = (38.0 + grad * 52.0).astype(np.int16)
    arr[lip, 0] = np.clip(base_v[lip] + n[lip], 18, 128).astype(np.uint8)
    arr[lip, 1] = np.clip(base_v[lip] + 2 + n[lip], 20, 130).astype(np.uint8)
    arr[lip, 2] = np.clip(base_v[lip] + 1 + n[lip], 20, 130).astype(np.uint8)
    arr[lip, 3] = 200
    return Image.fromarray(arr, 'RGBA')


def paint_atmo(lights):
    im = new(W, H)
    # warm pools then cool shadow pools, soft like the Ch1 lamp radial
    warm = [(x, y, r, rgb, a) for (x, y, r, rgb, a) in lights if rgb[0] > 180]
    cool = [(x, y, r, rgb, a) for (x, y, r, rgb, a) in lights if rgb[0] <= 180]
    # store as (cx, cy, r, rgb, amax, coolflag)
    pools = [(x, y, r, rgb[:3], a, False) for x, y, r, rgb, a in warm]
    pools += [(x, y, r, rgb[:3], a, True) for x, y, r, rgb, a in cool]
    return light_pools(im, pools)


PAINTERS = {
    'fish_market_wharf': (paint_fish, paint_water_fish, paint_elevation_fish),
    'pier4_containers': (paint_pier, paint_water_pier, paint_elevation_pier),
    'drydock2_shipyard': (paint_dry, paint_water_dry, paint_elevation_dry),
    'tide_gate_shrine': (paint_isle, paint_water_isle, paint_elevation_isle),
}


def manifest(sectors):
    def layer(s, kind):
        return {'art': 'assets/ch4/%s_%s.webp' % (s['id'], kind)}

    out_sectors = []
    for s in sectors:
        item = {
            'id': s['id'], 'name': s['name'], 'biome': s['biome'], 'description': s['description'],
            'bounds': s['bounds'],
            'stand': s['stand'],
            'shimmer': s['shimmer'],
            'crossing': s['crossing'],
            'layers': {
                'ground': layer(s, 'ground'),
                'elevation': layer(s, 'elevation'),
                'water': layer(s, 'water'),
                'atmosphere': layer(s, 'atmosphere'),
                'props': s['props'],
                'colliders': s['colliders'],
                'transitions': s['transitions'],
            },
            'bikeLanes': s['bikeLanes'],
            'bikeParkSpots': s['bikeParkSpots'],
            'boatDocks': s['boatDocks'],
            'waterways': s['waterways'],
            'atmoLife': atmo_life(s),
        }
        out_sectors.append(item)
    return {
        'id': 'ch4_harbor',
        'chapter': 4,
        'title': 'Expanded Shipyard and Kitsune Bay Harbor',
        'tile': 32,
        'ryoHeight': 74,
        'spawn': {'sector': 'fish_market_wharf', 'x': 480, 'y': 320},
        'sectors': out_sectors,
    }


def atmo_life(s):
    """At most 18 marks. The preview draws only the active quadrant."""
    sh = s['shimmer']
    life = []
    for i in range(8):
        life.append({'kind': 'glint', 'x': sh['x'] + 20 + (i * 47) % max(40, sh['w'] - 30),
                     'y': sh['y'] + 12 + (i * 19) % max(20, sh['h'] - 16)})
    for i, (dx, dy) in enumerate(((12, 8), (sh['w'] // 2, 4), (sh['w'] - 70, 18))):
        life.append({'kind': 'mist', 'x': sh['x'] + dx, 'y': max(160, sh['y'] - 30 + dy)})
    life.append({'kind': 'bird', 'x': sh['x'] + 40, 'y': max(170, sh['y'] - 80)})
    return life[:18]


def preflight(data):
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'env_check'))
    import env_check
    report = env_check.Report()
    tile = 32
    seen, graphs = env_check.navigate(data, tile)
    for g in graphs.values():
        g['tile'] = tile
    env_check._check_spawn_cell(data, graphs, tile, report)
    env_check._check_reach(data, seen, graphs, tile, report, 4)
    env_check._check_lanes(data, tile, report)
    env_check._check_blocked_features(data, report)
    bad = [it for it in report.items if it['status'] == 'FAIL']
    for it in bad:
        print('GEOM FAIL', it['check'], it.get('target'), it['info'].get('note', it['info']))
    return bad


def emit(data):
    path = os.path.join(ROOT, 'chapters', 'ch4_harbor.js')
    body = json.dumps(data, indent=2)
    text = (
        '// Chapter 4 overworld only: Kitsune Bay harbor quadrants.\n'
        '// Still art matches the Chapter 1 and 2 ink-outlined maps.\n'
        '// Living water, mist, and lantern pulse are in ch4_harbor.preview.html.\n'
        'window.CH4_HARBOR = %s;\n' % body
    )
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(text)
    return path


def composite_check(sectors):
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'env_check'))
    import env_check
    from PIL import Image as _I
    for s in sectors:
        sid = s['id']
        base = Image.open(os.path.join(ASSET, sid + '_ground.webp')).convert('RGBA')
        for kind in ('water', 'elevation', 'atmosphere'):
            over = Image.open(os.path.join(ASSET, sid + '_' + kind + '.webp')).convert('RGBA')
            base.alpha_composite(over)
        for p in s['props']:
            spr = Image.open(os.path.join(ROOT, p['sprite'])).convert('RGBA')
            if p.get('flip'):
                spr = spr.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            base.alpha_composite(spr, (p['x'], p['y']))
        rgb = base.convert('RGB')
        result = env_check.analyze_image(rgb, [])
        print(sid, 'dead', len(result['dead_zones']), 'depth', result['depth_range'], 'sat', result['saturation'], 'size', result['size'])
        if result['dead_zones']:
            print(' ', result['dead_zones'][:3])


def main():
    os.makedirs(ASSET, exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'chapters'), exist_ok=True)
    sectors = build_sectors()
    data = manifest(sectors)
    bad = preflight(data)
    if bad:
        print('%d geometry failures' % len(bad))
        sys.exit(1)
    print('geometry ok')
    paint_sprites()
    for s in sectors:
        ground_fn, water_fn, elev_fn = PAINTERS[s['id']]
        save_layer(s['id'], 'ground', ground_fn(s))
        save_layer(s['id'], 'water', water_fn())
        save_layer(s['id'], 'elevation', elev_fn())
        save_layer(s['id'], 'atmosphere', paint_atmo(s['lights']))
        print('painted', s['id'])
    path = emit(data)
    print('wrote', path)
    composite_check(sectors)


if __name__ == '__main__':
    main()
