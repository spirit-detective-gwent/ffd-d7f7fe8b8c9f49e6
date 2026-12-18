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
W, H = 1408, 1152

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
    'bike': (116, 74),
    'lantern': (40, 86),
    'vend': (62, 108),
    'skiff': (124, 70),
    'trawler': (188, 108),
    'motorboat': (160, 92),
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
        'stand': {'x': 700, 'y': 756},
        'shimmer': {'x': 520, 'y': 920, 'w': 380, 'h': 70},
        'crossing': {'sprite': 'trawler', 'y': 960, 'x0': 530, 'x1': 700},
        'bikeLanes': [{'id': 'coastal_highway', 'kind': 'coastal', 'name': 'Coastal Highway', 'width': 184, 'points': [[96, 320], [1312, 320]]}],
        'bikeParkSpots': [{'id': 'market_rack', 'kind': 'rack', 'name': 'Wharf Bike Park', 'x': 380, 'y': 440, 'w': 88, 'h': 48}],
        'boatDocks': [{'id': 'fishing_pier', 'kind': 'dock', 'name': 'Fishing Pier', 'x': 640, 'y': 748, 'w': 140, 'h': 64}],
        'waterways': [{'id': 'bay_channel', 'kind': 'boat', 'name': 'Kitsune Bay Channel', 'width': 112, 'points': [[736, 1040], [1300, 1040]]}],
        'props': [
            P('gate_n', 'pillar', 'gate', 1096, 64),
            P('gate_s', 'pillar', 'gate', 1096, 430),
            P('lamp_road', 'lantern', 'lantern', 300, 64),
            P('lamp_pier', 'lantern', 'lantern', 540, 660),
            P('stall_a', 'stall', 'stall_fish', 488, 430),
            P('stall_b', 'stall', 'stall_fish', 860, 430),
            P('vend_a', 'vending', 'vend', 800, 440),
            P('ice_a', 'crate', 'ice_crate', 430, 470),
            P('crate_a', 'crate', 'crate', 430, 560),
            P('barrel_a', 'barrel', 'barrel', 360, 470),
            P('boll_a', 'bollard', 'bollard', 548, 690),
            P('boll_b', 'bollard', 'bollard', 900, 700),
            P('bike_a', 'bike', 'bike', 298, 564),
            P('pier', 'dock', 'pier_edge', 560, 768, walkable=True),
            P('trawler_a', 'boat', 'trawler', 980, 860),
            P('skiff_a', 'boat', 'skiff', 500, 860),
            P('pile_a', 'piling', 'piling', 612, 854),
            P('cleat_a', 'cleat', 'cleat', 790, 820),
            P('rope_a', 'rope', 'rope', 470, 680),
            P('buoy_a', 'buoy', 'buoy', 480, 1000),
        ],
        'colliders': [
            {'id': 'seawall', 'x': 0, 'y': 0, 'w': 1408, 'h': 156, 'solid': True},
            {'id': 'water_n', 'x': 400, 'y': 908, 'w': 1008, 'h': 68, 'solid': True},
            {'id': 'water_s', 'x': 400, 'y': 1108, 'w': 1008, 'h': 44, 'solid': True},
            {'id': 'water_w', 'x': 400, 'y': 984, 'w': 320, 'h': 120, 'solid': True},
        ],
        'transitions': [
            {'id': 'to_pier', 'to': 'pier4_containers', 'x': 1320, 'y': 250, 'w': 88, 'h': 140, 'spawn': {'x': 96, 'y': 320}},
            {'id': 'to_drydock', 'to': 'drydock2_shipyard', 'x': 156, 'y': 1056, 'w': 104, 'h': 96, 'spawn': {'x': 208, 'y': 128}},
            {'id': 'boat_to_shrine', 'to': 'tide_gate_shrine', 'by': 'boat', 'mode': 'boat', 'x': 656, 'y': 756, 'w': 96, 'h': 52, 'spawn': {'x': 420, 'y': 632}},
        ],
        'lights': [(560, 700, 150, (255, 186, 96), 0.34), (530, 470, 140, (255, 176, 90), 0.28), (900, 440, 120, (255, 176, 90), 0.26),
                   (620, 760, 90, (40, 58, 82), 0.22), (200, 200, 160, (36, 48, 72), 0.18)],
    }
    pier = {
        'id': 'pier4_containers',
        'name': 'Pier 4 & Container Yard',
        'biome': 'kitsune_harbor',
        'description': 'Pier 4 and the container yard. Wide cargo bike lanes, painted containers, rail tracks, and a deep-water slip.',
        'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
        'stand': {'x': 680, 'y': 800},
        'shimmer': {'x': 520, 'y': 920, 'w': 360, 'h': 70},
        'crossing': {'sprite': 'motorboat', 'y': 960, 'x0': 520, 'x1': 860},
        'bikeLanes': [{'id': 'cargo_lane', 'kind': 'paved', 'name': 'Cargo Lane', 'width': 184, 'points': [[80, 320], [1320, 320]]}],
        'bikeParkSpots': [{'id': 'yard_rack', 'kind': 'rack', 'name': 'Container Yard Bike Park', 'x': 1140, 'y': 440, 'w': 80, 'h': 48}],
        'boatDocks': [{'id': 'cargo_slip', 'kind': 'dock', 'name': 'Deep-Water Cargo Slip', 'x': 600, 'y': 748, 'w': 150, 'h': 64}],
        'waterways': [{'id': 'slip_channel', 'kind': 'boat', 'name': 'Deep-Water Slip', 'width': 112, 'points': [[96, 1040], [880, 1040]]}],
        'props': [
            P('lamp_p', 'lantern', 'lantern', 500, 660),
            P('cont_r', 'container', 'container_red', 860, 440),
            P('cont_o', 'container', 'container_ochre', 1000, 420),
            P('cont_t', 'container', 'container_teal', 880, 520),
            P('crane_p', 'crane', 'crane', 620, 440),
            P('crate_p', 'crate', 'crate', 800, 640),
            P('barrel_p', 'barrel', 'barrel', 760, 620),
            P('boll_p', 'bollard', 'bollard', 520, 700),
            P('boll_q', 'bollard', 'bollard', 860, 730),
            P('bike_p', 'bike', 'bike', 1232, 440),
            P('pier_p', 'dock', 'pier_edge', 520, 760, walkable=True),
            P('boat_p', 'boat', 'trawler', 240, 860),
            P('pile_p', 'piling', 'piling', 500, 860),
            P('buoy_p', 'buoy', 'buoy', 400, 900),
            P('rope_p', 'rope', 'rope', 430, 700),
            P('cleat_p', 'cleat', 'cleat', 800, 810),
            P('vend_p', 'vending', 'vend', 1080, 440),
        ],
        'colliders': [
            {'id': 'seawall', 'x': 0, 'y': 0, 'w': 1408, 'h': 156, 'solid': True},
            {'id': 'water_n', 'x': 0, 'y': 908, 'w': 1000, 'h': 68, 'solid': True},
            {'id': 'water_s', 'x': 0, 'y': 1108, 'w': 1000, 'h': 44, 'solid': True},
            {'id': 'water_e', 'x': 900, 'y': 984, 'w': 200, 'h': 120, 'solid': True},
        ],
        'transitions': [
            {'id': 'to_market', 'to': 'fish_market_wharf', 'x': 0, 'y': 250, 'w': 88, 'h': 140, 'spawn': {'x': 1248, 'y': 320}},
            {'id': 'boat_to_shrine', 'to': 'tide_gate_shrine', 'by': 'boat', 'mode': 'boat', 'x': 620, 'y': 756, 'w': 96, 'h': 52, 'spawn': {'x': 430, 'y': 632}},
        ],
        'lights': [(540, 700, 140, (255, 186, 96), 0.32), (900, 400, 130, (255, 170, 80), 0.22),
                   (700, 500, 120, (36, 48, 70), 0.2)],
    }
    dry = {
        'id': 'drydock2_shipyard',
        'name': 'Drydock 2 & Shipyard',
        'biome': 'kitsune_harbor',
        'description': 'Drydock 2 and the shipyard. Gantry cranes over the repair basin, and the launch where a skiff and a motorboat meet the water.',
        'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
        'stand': {'x': 730, 'y': 800},
        'shimmer': {'x': 560, 'y': 540, 'w': 300, 'h': 150},
        'crossing': {'sprite': 'skiff', 'y': 620, 'x0': 600, 'x1': 820},
        'bikeLanes': [{'id': 'yard_lane', 'kind': 'paved', 'name': 'Shipyard Lane', 'width': 184, 'points': [[140, 900], [1000, 900]]}],
        'bikeParkSpots': [{'id': 'yard_park', 'kind': 'rack', 'name': 'Shipyard Bike Park', 'x': 300, 'y': 660, 'w': 72, 'h': 44}],
        'boatDocks': [{'id': 'launch_dock', 'kind': 'dock', 'name': 'Boatyard Launch', 'x': 660, 'y': 748, 'w': 148, 'h': 60}],
        'waterways': [{'id': 'basin_channel', 'kind': 'boat', 'name': 'Launch Channel', 'width': 80, 'points': [[608, 612], [852, 612]]}],
        'props': [
            P('lamp_d', 'lantern', 'lantern', 700, 180),
            P('crane_l', 'crane', 'crane', 500, 250),
            P('crane_r', 'crane', 'crane', 860, 280, flip=True),
            P('scaffold_d', 'scaffold', 'scaffold', 400, 480),
            P('gate_d', 'pillar', 'gate', 1020, 760),
            P('motor', 'boat', 'motorboat', 640, 660),
            P('skiff_d', 'boat', 'skiff', 460, 690),
            P('pier_d', 'dock', 'pier_edge', 600, 736, walkable=True),
            P('boll_d', 'bollard', 'bollard', 560, 700),
            P('barrel_d', 'barrel', 'barrel', 360, 560),
            P('crate_d', 'crate', 'crate', 340, 500),
            P('bike_d', 'bike', 'bike', 390, 650),
            P('pile_d', 'piling', 'piling', 980, 560),
            P('rope_d', 'rope', 'rope', 500, 740),
            P('cleat_d', 'cleat', 'cleat', 430, 748),
            P('buoy_d', 'buoy', 'buoy', 1040, 600),
        ],
        'colliders': [
            {'id': 'east_wall', 'x': 420, 'y': 0, 'w': 988, 'h': 140, 'solid': True},
            {'id': 'basin_n', 'x': 540, 'y': 470, 'w': 360, 'h': 36, 'solid': True},
            {'id': 'east_bay', 'x': 980, 'y': 500, 'w': 428, 'h': 220, 'solid': True},
        ],
        'transitions': [
            {'id': 'to_market', 'to': 'fish_market_wharf', 'x': 156, 'y': 0, 'w': 104, 'h': 96, 'spawn': {'x': 208, 'y': 1008}},
            {'id': 'boat_to_shrine', 'to': 'tide_gate_shrine', 'by': 'boat', 'mode': 'boat', 'x': 680, 'y': 752, 'w': 96, 'h': 52, 'spawn': {'x': 440, 'y': 632}},
        ],
        'lights': [(720, 220, 130, (255, 186, 96), 0.3), (560, 300, 100, (255, 170, 80), 0.18),
                   (700, 620, 110, (32, 48, 70), 0.2)],
    }
    isle = {
        'id': 'tide_gate_shrine',
        'name': 'Tide-Gate Shrine & Breakwater Island',
        'biome': 'kitsune_harbor',
        'description': 'Tide-Gate Shrine on the breakwater island in Kitsune Bay. Reached only by boat. Coastal pines, a seaside torii, and a landing dock.',
        'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
        'stand': {'x': 720, 'y': 730},
        'shimmer': {'x': 520, 'y': 170, 'w': 360, 'h': 60},
        'crossing': {'sprite': 'skiff', 'y': 200, 'x0': 560, 'x1': 860},
        'bikeLanes': [{'id': 'shrine_loop', 'kind': 'coastal', 'name': 'Breakwater Loop', 'width': 160,
                       'points': [[480, 440], [900, 440], [900, 820], [480, 820], [480, 440]]}],
        'bikeParkSpots': [{'id': 'island_park', 'kind': 'rack', 'name': 'Breakwater Bike Park', 'x': 700, 'y': 910, 'w': 72, 'h': 40}],
        'boatDocks': [{'id': 'shrine_landing', 'kind': 'dock', 'name': 'Tide-Gate Landing', 'x': 348, 'y': 600, 'w': 120, 'h': 64}],
        'waterways': [{'id': 'breakwater_channel', 'kind': 'boat', 'name': 'Breakwater Channel', 'width': 88,
                       'points': [[72, 100], [1336, 100], [1336, 1052], [72, 1052], [72, 100]]}],
        'props': [
            P('torii_i', 'torii', 'torii', 640, 540),
            P('lamp_i', 'lantern', 'lantern', 740, 600),
            P('pine_nw', 'tree', 'pine', 300, 230),
            P('pine_ne', 'tree', 'pine', 990, 250),
            P('pine_sw', 'tree', 'pine', 300, 700),
            P('pine_se', 'tree', 'pine', 1000, 700),
            P('rock_a', 'boulder', 'rock', 640, 640),
            P('rock_b', 'boulder', 'rock', 300, 520),
            P('bike_i', 'bike', 'bike', 535, 845),
            P('skiff_i', 'boat', 'skiff', 250, 680),
            P('buoy_i', 'buoy', 'buoy', 220, 640),
            P('pile_i', 'piling', 'piling', 320, 400),
            P('cleat_i', 'cleat', 'cleat', 320, 780),
            P('rope_i', 'rope', 'rope', 640, 912),
            P('boll_i', 'bollard', 'bollard', 660, 620),
        ],
        'colliders': [
            {'id': 'moat_n', 'x': 128, 'y': 152, 'w': 1160, 'h': 60, 'solid': True},
            {'id': 'moat_s', 'x': 128, 'y': 960, 'w': 1160, 'h': 40, 'solid': True},
            {'id': 'moat_w', 'x': 124, 'y': 220, 'w': 170, 'h': 730, 'solid': True},
            {'id': 'moat_e', 'x': 1100, 'y': 220, 'w': 180, 'h': 730, 'solid': True},
        ],
        'transitions': [
            {'id': 'boat_to_market', 'to': 'fish_market_wharf', 'by': 'boat', 'mode': 'boat', 'x': 360, 'y': 608, 'w': 80, 'h': 48, 'spawn': {'x': 700, 'y': 770}},
            {'id': 'boat_to_pier', 'to': 'pier4_containers', 'by': 'boat', 'mode': 'boat', 'x': 400, 'y': 608, 'w': 60, 'h': 48, 'spawn': {'x': 660, 'y': 770}},
            {'id': 'boat_to_dry', 'to': 'drydock2_shipyard', 'by': 'boat', 'mode': 'boat', 'x': 360, 'y': 640, 'w': 70, 'h': 20, 'spawn': {'x': 730, 'y': 770}},
        ],
        'lights': [(820, 640, 120, (255, 186, 96), 0.36), (710, 600, 160, (255, 150, 80), 0.16),
                   (700, 760, 100, (36, 52, 74), 0.2)],
    }
    return [fish, pier, dry, isle]


def paint_fish(s):
    im = new(W, H, SLATE_A)
    pave(im, 0, 0, W, H, SLATE_A, step=96, seed=11)
    facade(im, 0, 0, W, 156, 'WHARF')
    seawall(im, 0, 120, W, 168)
    avenue_ns(im, 200, 420, H - 8, 176)
    road(im, 40, W - 20, 320, 184)
    pave(im, 300, 430, 1100, 700, CONC_F, step=96, seed=12)
    d = ImageDraw.Draw(im)
    d.rectangle([300, 430, 1100, 700], outline=(38, 38, 46, 180), width=1)
    planks(im, 480, 700, 1100, 904)
    d = ImageDraw.Draw(im)
    # Flush stone-to-timber threshold ramp connecting concrete plaza (y=700) to wharf deck
    d.rectangle([480, 696, 1100, 704], fill=(98, 94, 88, 255), outline=(40, 36, 34, 210))
    # Timber side bull-rails framing the pier edges (open at north entry)
    d.rectangle([480, 704, 488, 904], fill=(74, 56, 42, 255), outline=(36, 26, 20, 220))
    d.rectangle([1092, 704, 1100, 904], fill=(74, 56, 42, 255), outline=(36, 26, 20, 220))
    # Crisp dark timber water-edge coping beam along south edge
    d.rectangle([480, 896, 1100, 904], fill=(64, 48, 36, 255), outline=(30, 22, 18, 230))
    stripes(d, 640, 705)
    return im


def paint_pier(s):
    im = new(W, H, SLATE_A)
    pave(im, 0, 0, W, H, SLATE_A, step=96, seed=21)
    facade(im, 0, 0, W, 156, 'PIER 4')
    seawall(im, 0, 120, W, 168)
    road(im, 40, W - 20, 320, 184)
    pave(im, 200, 330, 1300, 740, (86, 86, 86, 255), step=96, seed=22)
    d = ImageDraw.Draw(im)
    d.rectangle([200, 330, 1300, 740], outline=(38, 38, 46, 180), width=1)
    # Recessed shipyard rail tracks
    for x in range(180, 1200, 22):
        d.line([(x, 634), (x + 6, 662)], fill=(54, 42, 34, 195), width=3)
    for yy in (640, 656):
        d.line([(180, yy), (1200, yy)], fill=(44, 46, 52, 240), width=3)
        d.line([(180, yy - 1), (1200, yy - 1)], fill=(116, 118, 124, 170), width=1)
    grate(d, 740, 480)
    planks(im, 460, 732, 980, 904)
    d = ImageDraw.Draw(im)
    # Flush concrete-to-wharf threshold ramp
    d.rectangle([460, 728, 980, 736], fill=(98, 94, 88, 255), outline=(40, 36, 34, 210))
    # Timber side bull-rails & south coping beam
    d.rectangle([460, 736, 468, 904], fill=(74, 56, 42, 255), outline=(36, 26, 20, 220))
    d.rectangle([972, 736, 980, 904], fill=(74, 56, 42, 255), outline=(36, 26, 20, 220))
    d.rectangle([460, 896, 980, 904], fill=(64, 48, 36, 255), outline=(30, 22, 18, 230))
    stripes(d, 560, 706)
    return im


def paint_dry(s):
    im = new(W, H, CONC_F)
    pave(im, 0, 0, W, H, CONC_F, step=96, seed=31)
    # South yard in deeper dusk shadow
    pave(im, 0, 820, W, H, (56, 56, 68, 255), step=96, seed=32)
    facade(im, 420, 0, W, 140, 'DRYDOCK 2')
    seawall(im, 420, 100, W, 150)
    pave(im, 0, 0, 420, 200, SLATE_A, step=96, seed=33)
    road(im, 80, 1100, 900, 184)
    # Stepped concrete drydock basin rim
    d = ImageDraw.Draw(im)
    d.rectangle([520, 460, 920, 500], fill=CONC_T, outline=(40, 40, 46, 200))
    d.rectangle([530, 500, 910, 530], fill=CONC_S, outline=(36, 36, 42, 200))
    d.rectangle([540, 740, 900, 780], fill=CONC_S, outline=(36, 36, 42, 200))
    d.line([(520, 472), (920, 472)], fill=(50, 50, 54, 160), width=1)
    stripes(d, 600, 800, 80, 14)
    grate(d, 480, 400)
    return im


def island_mask():
    """Natural organic coastal rocky breakwater islet (not a compass circle)."""
    yy, xx = np.mgrid[0:H, 0:W]
    dx = (xx - 700.0) / 460.0
    dy = (yy - 600.0) / 370.0
    ang = np.arctan2(dy, dx)
    r_mod = 1.0 + 0.035 * np.sin(5 * ang + 0.4) + 0.024 * np.cos(8 * ang + 1.3) + 0.014 * np.sin(13 * ang)
    return (dx * dx + dy * dy) < (r_mod * r_mod)


def paint_isle(s):
    mask = island_mask()
    # Deep dark-navy harbor water everywhere first
    im = water_fill(np.ones((H, W), dtype=bool))
    paint_water_lines(im, (0, 0, W, H))
    # Weathered coastal stone shrine island surface (NO graph-paper grid!)
    ov = new(W, H, (86, 84, 80, 255))
    pave(ov, 200, 180, 1200, 1020, (86, 84, 80, 255), step=88, seed=41)
    # Inner shrine stone terrace around torii
    pave(ov, 600, 540, 860, 760, (100, 96, 90, 255), step=64, seed=42)
    od = ImageDraw.Draw(ov)
    od.rectangle([600, 540, 860, 760], outline=(48, 46, 44, 180), width=1)
    # Subtle stone courtyard walkway border
    od.rectangle([480, 440, 900, 820], outline=(58, 56, 52, 130), width=2)

    # Mossy dark coastal stone rim along the island perimeter
    arr = np.array(ov)
    base = np.array(im)
    # Compute inner border ring (16px from edge) for dark mossy stone seawall
    erode = mask.copy()
    for _ in range(14):
        p = np.pad(erode, 1, mode='constant', constant_values=False)
        erode = p[0:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, 0:-2] & p[1:-1, 2:] & erode
    rim = mask & (~erode)
    arr[rim, 0] = np.clip(arr[rim, 0].astype(np.int16) - 22, 24, 255).astype(np.uint8)
    arr[rim, 1] = np.clip(arr[rim, 1].astype(np.int16) - 14, 28, 255).astype(np.uint8)
    arr[rim, 2] = np.clip(arr[rim, 2].astype(np.int16) - 20, 26, 255).astype(np.uint8)
    # Dark outer shoreline shadow in water around island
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
    # Flush east-west wooden boat-landing jetty on the west shore (oriented in direction of travel, with steps & side rails)
    planks(im, 210, 594, 440, 668)
    idraw = ImageDraw.Draw(im)
    # North & south solid timber side rails along jetty
    idraw.rectangle([210, 592, 440, 600], fill=(76, 58, 42, 255), outline=(34, 26, 20, 225))
    idraw.rectangle([210, 662, 440, 670], fill=(76, 58, 42, 255), outline=(34, 26, 20, 225))
    # Stone transition steps connecting jetty flush onto the island courtyard at x=432..456
    for si, sx in enumerate((432, 442, 452)):
        col = (104 - si * 4, 100 - si * 4, 94 - si * 4, 255)
        idraw.rectangle([sx, 596, sx + 10, 666], fill=col, outline=(44, 42, 40, 210))
    return im


def paint_water_fish():
    yy, xx = np.mgrid[0:H, 0:W]
    shore = 900 + 6 * np.sin(xx / 95.0)
    mask = (yy > shore) & (xx > 360)
    im = water_fill(mask)
    paint_water_lines(im, (360, 900, W, H))
    # Subtle warm dock-lantern reflection on water
    im = light_pools(im, [(560, 930, 90, (220, 168, 92), 0.14, False), (980, 955, 85, (210, 164, 96), 0.12, False)])
    # Clip back to water mask
    arr = np.array(im)
    arr[~mask, 3] = 0
    return Image.fromarray(arr, 'RGBA')


def paint_water_pier():
    yy, xx = np.mgrid[0:H, 0:W]
    shore = 900 + 6 * np.sin(xx / 85.0)
    mask = (yy > shore) & (xx < 1100)
    im = water_fill(mask)
    paint_water_lines(im, (0, 900, 1100, H))
    im = light_pools(im, [(520, 935, 95, (220, 168, 92), 0.13, False)])
    arr = np.array(im)
    arr[~mask, 3] = 0
    return Image.fromarray(arr, 'RGBA')


def paint_water_dry():
    yy, xx = np.mgrid[0:H, 0:W]
    basin = (xx > 548) & (xx < 900) & (yy > 520) & (yy < 750)
    im = water_fill(basin)
    paint_water_lines(im, (548, 520, 900, 750))
    return im


def paint_water_isle():
    land = island_mask()
    yy, xx = np.mgrid[0:H, 0:W]
    dock = (xx >= 210) & (xx <= 460) & (yy >= 592) & (yy <= 670)
    mask = ~land & ~dock
    im = water_fill(mask)
    paint_water_lines(im, (0, 40, W, H - 20))
    return im


def paint_elevation_fish():
    im = new(W, H)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 156, W, 168], fill=(64, 62, 64, 210))
    d.line([(0, 156), (W, 156)], fill=(34, 34, 40, 210), width=1)
    d.line([(0, 167), (W, 167)], fill=(22, 24, 30, 210), width=1)
    return im


def paint_elevation_pier():
    return paint_elevation_fish()


def paint_elevation_dry():
    im = new(W, H)
    d = ImageDraw.Draw(im)
    for (y, col) in ((500, CONC_T), (514, CONC_F), (528, CONC_S)):
        d.rectangle([548, y, 900, y + 12], fill=col, outline=(38, 38, 44, 190))
    for (y, col) in ((736, CONC_S), (750, CONC_F), (764, CONC_T)):
        d.rectangle([548, y, 900, y + 12], fill=col, outline=(38, 38, 44, 190))
    d.rectangle([420, 140, W, 152], fill=(64, 62, 64, 210))
    d.line([(420, 140), (W, 140)], fill=(34, 34, 40, 210), width=1)
    return im


def paint_elevation_isle():
    """Textured dark breakwater stone lip hugging the organic island contour (clear of jetty)."""
    mask = island_mask()
    erode = mask.copy()
    for _ in range(7):
        p = np.pad(erode, 1, mode='constant', constant_values=False)
        erode = p[0:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, 0:-2] & p[1:-1, 2:] & erode
    yy, xx = np.mgrid[0:H, 0:W]
    dock = (xx >= 205) & (xx <= 462) & (yy >= 588) & (yy <= 674)
    lip = mask & (~erode) & (~dock)
    arr = np.zeros((H, W, 4), dtype=np.uint8)
    rng = np.random.default_rng(515)
    n = rng.integers(-16, 17, size=(H, W), dtype=np.int16)
    # North rim in cool shadow (40), south rim catching dusk sky (88) -> natural 3D depth & rich texture std
    grad = np.clip((yy - 230.0) / 720.0, 0.0, 1.0)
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
