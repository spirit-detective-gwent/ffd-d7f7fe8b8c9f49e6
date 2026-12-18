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
SLATE_A = (58, 62, 84, 255)
SLATE_B = (78, 82, 108, 255)
GROUT = (34, 36, 50, 255)
ROAD_A = (46, 48, 62, 255)
ROAD_B = (60, 62, 78, 255)
LINE_Y = (168, 140, 72, 255)
LINE_W = (214, 210, 198, 255)
WOOD_T = (168, 132, 88, 255)
WOOD_F = (124, 90, 58, 255)
WOOD_S = (78, 54, 36, 255)
WOOD_D = (58, 40, 28, 255)
CONC_T = (186, 180, 166, 255)
CONC_F = (142, 136, 124, 255)
CONC_S = (104, 100, 92, 255)
CONC_D = (72, 70, 66, 255)
WALL_A = (92, 90, 104, 255)
WALL_B = (74, 72, 86, 255)
GLASS = (126, 148, 168, 255)
GLASS_D = (78, 98, 118, 255)
WATER_A = (24, 44, 64, 255)
WATER_B = (40, 68, 90, 255)
WATER_H = (132, 168, 178, 255)
FOAM = (196, 206, 208, 255)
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
    # stall: awning, counter, posts to the ground
    w, h = SIZES['stall_fish']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 8, 6)
    b = h - 4
    # posts
    for x in (10, w - 22):
        d.rectangle([x, 36, x + 8, b], fill=WOOD_S)
        d.rectangle([x, 36, x + 8, b], outline=INK3)
    # counter
    d.polygon([(16, 58), (w - 28, 58), (w - 28, b - 8), (16, b - 8)], fill=WOOD_F)
    d.polygon([(w - 28, 58), (w - 8, 50), (w - 8, b - 16), (w - 28, b - 8)], fill=WOOD_S)
    d.polygon([(16, 58), (36, 48), (w - 8, 50), (w - 28, 58)], fill=WOOD_T)
    wood_lines(d, 18, 62, w - 32, b - 12, 6)
    outline(d, [(16, 58), (w - 28, 58), (w - 28, b - 8), (16, b - 8)])
    # striped awning
    d.polygon([(6, 40), (28, 16), (w - 10, 16), (w - 32, 40)], fill=(168, 86, 72, 255))
    for i, x in enumerate(range(20, w - 16, 14)):
        col = (120, 52, 48, 255) if i % 2 else (196, 160, 120, 255)
        d.polygon([(x, 38), (x + 10, 38), (x + 18, 18), (x + 8, 18)], fill=col)
    outline(d, [(6, 40), (28, 16), (w - 10, 16), (w - 32, 40)])
    # hanging catch
    d.ellipse([48, 44, 62, 56], fill=(176, 96, 78, 255), outline=INK3)
    d.ellipse([70, 46, 86, 58], fill=(90, 110, 120, 255), outline=INK3)
    save_sprite('stall_fish', im)

    # crate
    w, h = SIZES['crate']
    im, d, th, sw, b = box3q(w, h, WOOD_T, WOOD_F, WOOD_S)
    wood_lines(d, 4, th + 2, w - sw - 2, b - 2, 5)
    d.rectangle([8, th + 8, w - sw - 8, b - 8], outline=(58, 40, 28, 255))
    d.line([(6, th + 2), (6, b - 2)], fill=WOOD_D, width=3)
    d.line([(w - sw - 6, th + 2), (w - sw - 6, b - 2)], fill=WOOD_D, width=3)
    save_sprite('crate', im)

    # ice crate: pale ice top, wood body
    w, h = SIZES['ice_crate']
    im, d, th, sw, b = box3q(w, h, (214, 224, 226, 255), WOOD_F, WOOD_S)
    wood_lines(d, 4, th + 2, w - sw - 2, b - 2, 5)
    d.line([(10, 8), (w - 16, 8)], fill=(170, 190, 196, 255), width=2)
    d.rectangle([12, th + 6, w - sw - 10, th + 14], fill=(186, 206, 210, 255), outline=INK3)
    save_sprite('ice_crate', im)

    # barrel
    w, h = SIZES['barrel']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 4, 5)
    b = h - 3
    d.ellipse([6, 4, w - 6, 20], fill=WOOD_T, outline=INK3)
    d.rectangle([6, 12, w - 6, b], fill=WOOD_F)
    d.ellipse([6, b - 12, w - 6, b + 2], fill=WOOD_S, outline=INK3)
    d.arc([6, 4, w - 6, 20], 200, 340, fill=INK3, width=2)
    for y in (24, 36, 48):
        d.arc([5, y, w - 5, y + 10], 20, 160, fill=METAL_D, width=3)
    d.line([(w // 2, 14), (w // 2, b - 4)], fill=WOOD_D, width=1)
    save_sprite('barrel', im)

    # bollard
    w, h = SIZES['bollard']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 2, 4)
    b = h - 2
    d.polygon([(6, 16), (w - 8, 16), (w - 6, b), (4, b)], fill=METAL)
    d.polygon([(w - 8, 16), (w - 3, 12), (w - 2, b - 4), (w - 6, b)], fill=METAL_D)
    d.ellipse([5, 8, w - 6, 20], fill=(168, 172, 178, 255), outline=INK3)
    d.rectangle([7, 28, w - 9, 33], fill=(90, 94, 102, 255))
    outline(d, [(6, 16), (w - 8, 16), (w - 6, b), (4, b)])
    save_sprite('bollard', im)

    # bike, wheels on the bottom edge
    w, h = SIZES['bike']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 6, 5)

    def wheel(cx, cy, r=16):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=INK3, width=3)
        d.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=METAL, outline=INK3)
        for ang in (0, 45, 90, 135):
            import math
            a = math.radians(ang)
            d.line([(cx - int(r * 0.8 * math.cos(a)), cy - int(r * 0.8 * math.sin(a))),
                    (cx + int(r * 0.8 * math.cos(a)), cy + int(r * 0.8 * math.sin(a)))], fill=INK3, width=1)

    wheel(22, h - 20)
    wheel(w - 26, h - 20)
    d.line([(22, h - 20), (58, h - 42), (w - 26, h - 20)], fill=INK3, width=3)
    d.polygon([(48, h - 48), (78, h - 52), (86, h - 40), (52, h - 36)], fill=RED)
    outline(d, [(48, h - 48), (78, h - 52), (86, h - 40), (52, h - 36)])
    d.line([(78, h - 50), (96, h - 62), (108, h - 58)], fill=INK3, width=3)
    d.ellipse([100, h - 66, 112, h - 54], fill=LAMP, outline=INK3)
    save_sprite('bike', im)

    # lantern post, lamp head, foot on the ground
    w, h = SIZES['lantern']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 6, 4)
    b = h - 2
    d.rectangle([w // 2 - 3, 28, w // 2 + 3, b], fill=METAL_D, outline=INK3)
    d.polygon([(6, 22), (w - 6, 22), (w - 8, 40), (8, 40)], fill=(72, 64, 58, 255), outline=INK3)
    d.rectangle([10, 26, w - 10, 36], fill=LAMP, outline=INK3)
    d.rectangle([14, 28, w - 14, 34], fill=WARM)
    d.polygon([(8, b - 4), (w - 8, b - 4), (w - 4, b), (4, b)], fill=METAL, outline=INK3)
    save_sprite('lantern', im)

    # vending machine, feet on the ground
    w, h = SIZES['vend']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 4, 5)
    b = h - 3
    d.rounded_rectangle([4, 6, w - 4, b], radius=4, fill=(52, 78, 112, 255), outline=INK3, width=2)
    d.rectangle([8, 8, w - 8, 16], fill=(186, 150, 64, 255))
    colors = [(176, 64, 58, 255), (64, 110, 168, 255), (72, 140, 88, 255), (196, 176, 72, 255)]
    for r in range(4):
        for c in range(3):
            d.rectangle([10 + c * 14, 22 + r * 12, 20 + c * 14, 31 + r * 12], fill=colors[(r + c) % 4], outline=INK3)
    d.rectangle([10, b - 36, w - 10, b - 18], fill=(20, 22, 28, 255), outline=INK3)
    d.ellipse([w // 2 - 5, b - 14, w // 2 + 5, b - 4], fill=METAL, outline=INK3)
    save_sprite('vend', im)

    def hull(w, h, deck, side, cabin=None):
        im = new(w, h)
        d = ImageDraw.Draw(im)
        # waterline is the last rows, hull sits in it
        d.rectangle([8, h - 4, w - 8, h - 1], fill=(16, 28, 40, 180))
        deck_y = 18
        d.polygon([(10, h - 8), (w - 16, h - 8), (w - 28, deck_y), (28, deck_y)], fill=side)
        d.polygon([(28, deck_y), (w - 28, deck_y), (w - 40, 8), (40, 8)], fill=deck)
        outline(d, [(10, h - 8), (w - 16, h - 8), (w - 28, deck_y), (28, deck_y)])
        outline(d, [(28, deck_y), (w - 28, deck_y), (w - 40, 8), (40, 8)])
        d.line([(18, h - 6), (w - 22, h - 6)], fill=RED, width=2)
        return im, d, deck_y

    w, h = SIZES['skiff']
    im, d, deck_y = hull(w, h, WOOD_T, WOOD_F)
    d.line([(36, deck_y + 6), (w - 40, deck_y + 6)], fill=WOOD_D, width=2)
    d.line([(20, h - 16), (w - 24, 14)], fill=WOOD_S, width=2)  # oar
    save_sprite('skiff', im)

    w, h = SIZES['trawler']
    im, d, deck_y = hull(w, h, (92, 98, 108, 255), (62, 78, 96, 255))
    # cabin
    d.polygon([(48, deck_y), (108, deck_y), (108, deck_y - 22), (58, deck_y - 22)], fill=(210, 206, 196, 255))
    d.polygon([(108, deck_y), (122, deck_y - 6), (122, deck_y - 26), (108, deck_y - 22)], fill=(168, 164, 154, 255))
    outline(d, [(48, deck_y), (108, deck_y), (108, deck_y - 22), (58, deck_y - 22)])
    d.rectangle([62, deck_y - 18, 78, deck_y - 8], fill=GLASS, outline=INK3)
    d.rectangle([84, deck_y - 18, 100, deck_y - 8], fill=GLASS, outline=INK3)
    # mast and boom
    d.line([(70, deck_y - 22), (70, 6)], fill=METAL_D, width=2)
    d.line([(70, 10), (130, 18)], fill=METAL_D, width=2)
    d.line([(130, 18), (130, deck_y)], fill=ROPE, width=1)
    # net
    d.arc([120, deck_y - 4, 168, h - 12], 200, 20, fill=ROPE_D, width=1)
    d.ellipse([150, h - 22, 164, h - 10], fill=RED, outline=INK3)
    save_sprite('trawler', im)

    w, h = SIZES['motorboat']
    im, d, deck_y = hull(w, h, (186, 180, 168, 255), (48, 78, 108, 255))
    d.polygon([(40, deck_y), (96, deck_y), (96, deck_y - 20), (50, deck_y - 20)], fill=(230, 226, 214, 255), outline=INK3)
    d.rectangle([52, deck_y - 16, 88, deck_y - 6], fill=GLASS, outline=INK3)
    # outboard
    d.polygon([(w - 36, deck_y + 4), (w - 22, deck_y + 4), (w - 22, h - 10), (w - 36, h - 10)], fill=METAL_D, outline=INK3)
    d.ellipse([w - 34, h - 16, w - 24, h - 8], fill=METAL, outline=INK3)
    save_sprite('motorboat', im)

    def container(name, body, body_d):
        w, h = SIZES[name]
        im, d, th, sw, b = box3q(w, h, tuple(min(255, c + 28) if i < 3 else c for i, c in enumerate(body)), body, body_d, sink=6)
        # corrugation on the front
        x = 8
        while x < w - sw - 6:
            d.line([(x, th + 3), (x, b - 3)], fill=body_d, width=1)
            x += 6
        # corner castings
        for cx, cy in ((4, th + 2), (w - sw - 10, th + 2), (4, b - 8), (w - sw - 10, b - 8)):
            d.rectangle([cx, cy, cx + 6, cy + 5], fill=METAL_D, outline=INK3)
        # rust drip, a deliberate streak
        d.polygon([(w // 2, th + 4), (w // 2 + 4, th + 4), (w // 2 + 2, b - 6)], fill=(120, 72, 40, 180))
        save_sprite(name, im)

    container('container_red', RED, RED_D)
    container('container_ochre', OCHRE, OCHRE_D)
    container('container_teal', TEAL, TEAL_D)

    # gantry crane, both feet on the ground
    w, h = SIZES['crane']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, 36, h, 2, 4)
    d.ellipse([w - 40, h - 8, w - 4, h - 1], fill=SHADOW)
    b = h - 2
    # legs
    d.polygon([(14, 36), (32, 36), (36, b), (10, b)], fill=OCHRE, outline=INK3)
    d.polygon([(w - 36, 36), (w - 16, 36), (w - 12, b), (w - 40, b)], fill=OCHRE_D, outline=INK3)
    # beam
    d.polygon([(8, 28), (w - 8, 28), (w - 8, 42), (8, 42)], fill=RED, outline=INK3)
    d.polygon([(8, 28), (18, 16), (w - 4, 16), (w - 8, 28)], fill=(186, 78, 70, 255), outline=INK3)
    # braces
    d.line([(24, 48), (w // 2, b - 20)], fill=INK3, width=2)
    d.line([(w - 28, 48), (w // 2, b - 20)], fill=INK3, width=2)
    # cab
    d.rectangle([w // 2 - 16, 42, w // 2 + 18, 70], fill=(210, 206, 196, 255), outline=INK3)
    d.rectangle([w // 2 - 10, 48, w // 2 + 10, 62], fill=GLASS, outline=INK3)
    # cable and hook, attached, above the ground line
    d.line([(w // 2, 42), (w // 2, b - 36)], fill=METAL_D, width=1)
    d.arc([w // 2 - 6, b - 40, w // 2 + 6, b - 28], 0, 180, fill=METAL, width=2)
    # base plates
    d.rectangle([6, b - 6, 40, b], fill=METAL_D, outline=INK3)
    d.rectangle([w - 44, b - 6, w - 8, b], fill=METAL_D, outline=INK3)
    # rivets along the beam
    for x in range(16, w - 10, 12):
        d.ellipse([x, 32, x + 3, 35], fill=INK3)
    save_sprite('crane', im)

    # open gate leaf
    w, h = SIZES['gate']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 4, 5)
    b = h - 2
    d.polygon([(8, 10), (w - 10, 18), (w - 14, b), (6, b - 6)], fill=(78, 82, 92, 255), outline=INK3)
    d.line([(12, 16), (w - 18, b - 8)], fill=METAL_D, width=3)
    d.line([(12, b - 12), (w - 18, 24)], fill=METAL_D, width=3)
    d.rectangle([4, b - 8, 16, b], fill=METAL, outline=INK3)
    d.ellipse([10, 40, 16, 46], fill=OCHRE, outline=INK3)
    save_sprite('gate', im)

    # buoy, waterline at the bottom
    w, h = SIZES['buoy']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    d.rectangle([8, h - 4, w - 8, h - 1], fill=(16, 28, 40, 170))
    d.ellipse([6, 8, w - 6, h - 6], fill=RED, outline=INK3)
    d.rectangle([6, h // 2 - 4, w - 6, h // 2 + 2], fill=LINE_W)
    d.polygon([(w // 2 - 3, 8), (w // 2 + 3, 8), (w // 2, 1)], fill=METAL_D, outline=INK3)
    save_sprite('buoy', im)

    # pier lip, walkable deck
    w, h = SIZES['pier_edge']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    d.rectangle([4, h - 5, w - 4, h - 1], fill=(20, 16, 24, 130))
    d.polygon([(2, 16), (w - 2, 16), (w - 2, h - 8), (2, h - 8)], fill=WOOD_F)
    d.polygon([(2, 16), (18, 4), (w - 8, 4), (w - 2, 16)], fill=WOOD_T)
    x = 4
    plank = 0
    while x < w - 4:
        if plank % 2 == 0:
            d.line([(x, 18), (x, h - 10)], fill=WOOD_D, width=1)
        x += 14
        plank += 1
    outline(d, [(2, 16), (w - 2, 16), (w - 2, h - 8), (2, h - 8)])
    outline(d, [(2, 16), (18, 4), (w - 8, 4), (w - 2, 16)])
    # piling heads along the lip
    for px in range(18, w - 10, 36):
        d.rectangle([px, h - 16, px + 7, h - 6], fill=WOOD_S, outline=INK3)
    save_sprite('pier_edge', im)

    # torii, both pillars on the ground
    w, h = SIZES['torii']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, 28, h, 1, 4)
    d.ellipse([w - 30, h - 7, w - 2, h - 1], fill=SHADOW)
    b = h - 2
    red = (176, 64, 56, 255)
    d.polygon([(16, 28), (32, 28), (36, b), (12, b)], fill=red, outline=INK3)
    d.polygon([(w - 36, 28), (w - 18, 28), (w - 14, b), (w - 40, b)], fill=(140, 48, 44, 255), outline=INK3)
    d.polygon([(4, 18), (w - 4, 18), (w - 8, 32), (8, 32)], fill=red, outline=INK3)
    d.polygon([(4, 18), (14, 6), (w - 2, 6), (w - 4, 18)], fill=(196, 86, 74, 255), outline=INK3)
    d.rectangle([20, 36, w - 20, 46], fill=red, outline=INK3)
    save_sprite('torii', im)

    # coastal pine, trunk to the ground, outlined foliage masses
    w, h = SIZES['pine']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 18, 5)
    b = h - 2
    d.polygon([(w // 2 - 6, 70), (w // 2 + 6, 78), (w // 2 + 4, b), (w // 2 - 8, b)], fill=(92, 64, 44, 255), outline=INK3)
    masses = [(18, 78, 70, 118), (30, 40, 88, 86), (8, 24, 58, 70), (40, 8, 92, 52)]
    for box in masses:
        d.ellipse(box, fill=GREEN, outline=INK3)
        d.ellipse([box[0] + 8, box[1] + 6, box[2] - 10, box[3] - 8], fill=LEAF)
    save_sprite('pine', im)

    # rock
    w, h = SIZES['rock']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 4, 5)
    d.polygon([(8, h - 8), (22, 10), (48, 6), (w - 4, 16), (w - 6, h - 6), (20, h - 4)], fill=(120, 124, 132, 255), outline=INK3)
    d.polygon([(22, 14), (40, 12), (36, 28), (18, 26)], fill=(168, 170, 176, 255))
    d.line([(16, h - 12), (w - 12, h - 10)], fill=(70, 78, 88, 255), width=2)  # wet foot
    save_sprite('rock', im)

    # piling
    w, h = SIZES['piling']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 2, 4)
    b = h - 2
    d.polygon([(6, 6), (w - 6, 8), (w - 4, b), (4, b)], fill=WOOD_F, outline=INK3)
    d.rectangle([4, b - 22, w - 4, b], fill=(48, 64, 58, 255))  # damp foot
    d.ellipse([4, 2, w - 4, 14], fill=WOOD_T, outline=INK3)
    d.arc([2, 30, w - 2, 42], 200, 340, fill=ROPE, width=2)
    save_sprite('piling', im)

    # cleat
    w, h = SIZES['cleat']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 2, 4)
    b = h - 1
    d.polygon([(4, 12), (w - 4, 12), (w - 2, b), (2, b)], fill=METAL_D, outline=INK3)
    d.polygon([(2, 8), (16, 4), (w - 8, 6), (w - 2, 14), (8, 14)], fill=METAL, outline=INK3)
    d.line([(10, 8), (w - 12, 10)], fill=(200, 204, 208, 255), width=1)
    save_sprite('cleat', im)

    # rope coil
    w, h = SIZES['rope']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 3, 4)
    d.ellipse([6, 6, w - 6, h - 4], outline=ROPE_D, width=4)
    d.ellipse([12, 10, w - 12, h - 8], outline=ROPE, width=3)
    d.ellipse([18, 13, w - 18, h - 11], outline=ROPE_D, width=2)
    d.ellipse([w // 2 - 3, h // 2 - 2, w // 2 + 4, h // 2 + 4], fill=ROPE, outline=INK3)
    save_sprite('rope', im)

    # scaffold, posts on the ground
    w, h = SIZES['scaffold']
    im = new(w, h)
    d = ImageDraw.Draw(im)
    shadow(d, w, h, 6, 5)
    b = h - 2
    for x in (8, w // 2 - 4, w - 16):
        d.rectangle([x, 20, x + 7, b], fill=WOOD_S, outline=INK3)
    d.polygon([(4, 24), (w - 4, 24), (w - 4, 34), (4, 34)], fill=WOOD_T, outline=INK3)
    d.polygon([(4, 70), (w - 4, 70), (w - 4, 80), (4, 80)], fill=WOOD_F, outline=INK3)
    d.line([(12, 34), (w // 2, 70)], fill=ROPE_D, width=1)
    d.line([(w - 14, 34), (w // 2, 70)], fill=ROPE_D, width=1)
    save_sprite('scaffold', im)


# ---------------------------------------------------------------- ground
def pave(d, x0, y0, x1, y1, color, step=20):
    """One stone color and a thin grout grid, like the Kitsune-Chuo pavement."""
    d.rectangle([x0, y0, x1, y1], fill=color)
    x = x0
    while x <= x1:
        d.line([(x, y0), (x, y1)], fill=GROUT, width=2)
        x += step
    y = y0
    while y <= y1:
        d.line([(x0, y), (x1, y)], fill=GROUT, width=2)
        y += step


def planks(d, x0, y0, x1, y1):
    y = y0
    i = 0
    while y < y1:
        d.rectangle([x0, y, x1, min(y1, y + 10)], fill=WOOD_T if i % 2 == 0 else WOOD_F)
        d.line([(x0, y), (x1, y)], fill=WOOD_D, width=1)
        # nail heads
        d.point((x0 + 8, y + 5), fill=METAL_D)
        d.point((x1 - 8, y + 5), fill=METAL_D)
        y += 11
        i += 1


def facade(d, x0, y0, x1, y1, sign):
    pave(d, x0, y0, x1, y1, WALL_A, 22)
    # cap
    d.rectangle([x0, y0, x1, y0 + 8], fill=CONC_T, outline=INK3)
    # windows
    x = x0 + 18
    while x + 28 < x1:
        d.rectangle([x, y0 + 18, x + 22, y0 + 48], fill=GLASS_D, outline=INK3)
        d.line([(x + 11, y0 + 18), (x + 11, y0 + 48)], fill=INK3, width=1)
        d.rectangle([x + 2, y0 + 20, x + 9, y0 + 30], fill=GLASS)
        x += 46
    if sign:
        tw = len(sign) * 6 + 16
        sx = x0 + (x1 - x0 - tw) // 2
        d.rectangle([sx, y0 + 54, sx + tw, y0 + 70], fill=(28, 30, 40, 255), outline=INK3)
        d.text((sx + 6, y0 + 56), sign, fill=(220, 210, 190, 255))


def road(d, x0, x1, y, width):
    """Kitsune-Chuo lane: flat asphalt, 12 px curbs, 3 px edge lines, flush gutter grates."""
    y0, y1 = int(y - width // 2), int(y + width // 2)
    yy = y0
    band = 0
    while yy < y1:
        col = (73, 75, 85, 255) if band % 2 == 0 else (59, 61, 70, 255)
        d.rectangle([x0, yy, x1, min(y1, yy + 16)], fill=col)
        yy += 16
        band += 1
    d.rectangle([x0, y0, x1, y0 + 12], fill=(125, 122, 114, 255))
    d.rectangle([x0, y1 - 12, x1, y1], fill=(125, 122, 114, 255))
    x = x0
    while x < x1:
        d.rectangle([x, y0, min(x1, x + 2), y0 + 12], fill=(29, 27, 36, 90))
        d.rectangle([x, y1 - 12, min(x1, x + 2), y1], fill=(29, 27, 36, 90))
        x += 40
    d.rectangle([x0, y0 + 16, x1, y0 + 19], fill=(232, 228, 214, 190))
    d.rectangle([x0, y1 - 19, x1, y1 - 16], fill=(232, 228, 214, 190))
    x = x0 + 28
    while x < x1 - 30:
        d.rectangle([x, y - 2, x + 22, y + 1], fill=(232, 196, 74, 220))
        x += 46
    # grates sit inside the curb, never past the road edge
    gx = x0 + 70
    while gx < x1 - 40:
        d.rectangle([gx, y0 + 2, gx + 20, y0 + 10], fill=(46, 48, 56, 255))
        for i in range(2, 18, 4):
            d.line([(gx + i, y0 + 3), (gx + i, y0 + 9)], fill=(110, 112, 118, 255), width=1)
        gx += 180


def avenue_ns(d, x, y0, y1, width):
    """North-south wharf avenue, same curb and gutter as the east-west lanes."""
    x0, x1 = int(x - width // 2), int(x + width // 2)
    xx = x0
    band = 0
    while xx < x1:
        col = (73, 75, 85, 255) if band % 2 == 0 else (59, 61, 70, 255)
        d.rectangle([xx, y0, min(x1, xx + 16), y1], fill=col)
        xx += 16
        band += 1
    d.rectangle([x0, y0, x0 + 12, y1], fill=(125, 122, 114, 255))
    d.rectangle([x1 - 12, y0, x1, y1], fill=(125, 122, 114, 255))
    y = y0
    while y < y1:
        d.rectangle([x0, y, x0 + 12, min(y1, y + 2)], fill=(29, 27, 36, 90))
        d.rectangle([x1 - 12, y, x1, min(y1, y + 2)], fill=(29, 27, 36, 90))
        y += 40
    d.rectangle([x0 + 16, y0, x0 + 19, y1], fill=(232, 228, 214, 190))
    d.rectangle([x1 - 19, y0, x1 - 16, y1], fill=(232, 228, 214, 190))
    y = y0 + 36
    while y < y1 - 28:
        d.rectangle([x - 2, y, x + 1, y + 22], fill=(232, 196, 74, 220))
        y += 46
        d.rectangle([x0 + 2, y, x0 + 10, y + 18], fill=(46, 48, 56, 255))
        y += 120


def grate(d, x, y, w=36, h=24):
    d.rectangle([x, y, x + w, y + h], fill=(46, 48, 56, 255))
    for i in range(3, w - 2, 4):
        d.line([(x + i, y + 2), (x + i, y + h - 2)], fill=(110, 112, 118, 255), width=1)


def stripes(d, x, y, w=70, h=16):
    d.rectangle([x, y, x + w, y + h], outline=INK3)
    for i in range(0, w, 10):
        col = (186, 156, 48, 255) if (i // 10) % 2 == 0 else (28, 26, 30, 255)
        d.polygon([(x + i, y), (x + i + 10, y), (x + i + 6, y + h), (x + i - 4, y + h)], fill=col)


def seawall(d, x0, y0, x1, y1):
    d.rectangle([x0, y0, x1, y0 + 10], fill=CONC_T, outline=INK3)
    pave(d, x0, y0 + 10, x1, y1, CONC_F, 18)
    # courses
    y = y0 + 10
    while y < y1:
        d.line([(x0, y), (x1, y)], fill=CONC_D, width=1)
        y += 14
    # salt band and damp tide line
    d.rectangle([x0, y1 - 16, x1, y1 - 10], fill=(206, 204, 196, 255))
    d.rectangle([x0, y1 - 6, x1, y1], fill=(48, 58, 64, 255))
    # a few drip lines
    for x in range(x0 + 20, x1, 48):
        d.line([(x, y0 + 12), (x + 2, y1 - 8)], fill=(214, 210, 200, 180), width=1)
    d.line([(x0, y0), (x1, y0)], fill=CONC_D, width=1)
    d.line([(x0, y1 - 1), (x1, y1 - 1)], fill=(32, 36, 40, 255), width=1)


def shore_foam(d, points):
    for x, y in points:
        d.ellipse([x, y, x + 10, y + 5], fill=FOAM, outline=(150, 164, 168, 255))


def water_fill(mask):
    """Crisp ripple bands, not a flat blue field."""
    img = np.zeros((H, W, 4), np.uint8)
    ys = np.arange(H)[:, None]
    band = ((ys // 8) % 2 == 0)
    a = np.array(WATER_A, np.uint8)
    b = np.array(WATER_B, np.uint8)
    img[mask & band] = a
    img[mask & ~band] = b
    return Image.fromarray(img, 'RGBA')


def paint_water_lines(im, mask_box):
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = mask_box
    y = y0 + 4
    while y < y1:
        # short highlight dashes, a drawn ripple, not a blob
        x = x0 + (y % 17)
        while x < x1:
            d.line([(x, y), (x + 14, y)], fill=WATER_H, width=1)
            x += 32
        y += 16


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
        'stand': {'x': 700, 'y': 800},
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
            P('bike_a', 'bike', 'bike', 488, 440),
            P('pier', 'dock', 'pier_edge', 560, 768, walkable=True),
            P('trawler_a', 'boat', 'trawler', 980, 860),
            P('skiff_a', 'boat', 'skiff', 500, 860),
            P('pile_a', 'piling', 'piling', 540, 840),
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
            P('bike_i', 'bike', 'bike', 790, 912),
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
    d = ImageDraw.Draw(im)
    pave(d, 0, 0, W, H, SLATE_A, 20)
    facade(d, 0, 0, W, 156, 'WHARF')
    seawall(d, 0, 120, W, 168)
    avenue_ns(d, 200, 420, H - 8, 176)
    road(d, 40, W - 20, 320, 184)
    pave(d, 300, 430, 1100, 700, (148, 144, 132, 255), 22)
    stripes(d, 640, 700)
    planks(d, 480, 720, 1100, 900)
    return im


def paint_pier(s):
    im = new(W, H, SLATE_A)
    d = ImageDraw.Draw(im)
    pave(d, 0, 0, W, H, SLATE_A, 20)
    facade(d, 0, 0, W, 156, 'PIER 4')
    seawall(d, 0, 120, W, 168)
    road(d, 40, W - 20, 320, 184)
    pave(d, 200, 330, 1300, 740, (136, 132, 120, 255), 22)
    # rail tracks
    for yy in (640, 656):
        d.line([(180, yy), (1200, yy)], fill=METAL_D, width=3)
        x = 180
        while x < 1200:
            d.line([(x, 632), (x + 10, 664)], fill=WOOD_S, width=3)
            x += 22
    stripes(d, 560, 700)
    grate(d, 740, 480)
    planks(d, 460, 730, 980, 900)
    return im


def paint_dry(s):
    im = new(W, H, SLATE_A)
    d = ImageDraw.Draw(im)
    pave(d, 0, 0, W, H, (150, 146, 134, 255), 22)
    # south yard is in shadow, so the phone bands read as depth
    d.rectangle([0, 820, W, H], fill=(96, 100, 112, 255))
    pave(d, 0, 820, W, H, (78, 82, 96, 255), 20)
    facade(d, 420, 0, W, 140, 'DRYDOCK')
    seawall(d, 420, 100, W, 150)
    # open quay on the west (the foot entrance)
    pave(d, 0, 0, 420, 200, SLATE_A, 20)
    road(d, 80, 1100, 900, 184)
    # stepped basin rim
    d.rectangle([520, 460, 920, 500], fill=CONC_T, outline=INK3)
    d.rectangle([530, 500, 910, 530], fill=CONC_F, outline=INK3)
    d.rectangle([540, 740, 900, 780], fill=CONC_F, outline=INK3)
    d.line([(520, 470), (920, 470)], fill=CONC_D, width=1)
    stripes(d, 600, 800, 80, 14)
    grate(d, 480, 400)
    return im


def island_mask():
    yy, xx = np.mgrid[0:H, 0:W]
    nx = (xx - 700) / 460.0
    ny = (yy - 600) / 370.0
    return (nx * nx + ny * ny) < 1.0


def paint_isle(s):
    mask = island_mask()
    # water everywhere, then island pavers
    water = np.zeros((H, W, 4), np.uint8)
    ys = np.arange(H)[:, None]
    band = (ys // 8) % 2 == 0
    sea = np.broadcast_to(band, (H, W))
    water[sea] = WATER_A
    water[~sea] = WATER_B
    im = Image.fromarray(water, 'RGBA')
    d = ImageDraw.Draw(im)
    paint_water_lines(im, (0, 0, W, H))
    # island ground
    ov = new(W, H)
    od = ImageDraw.Draw(ov)
    pave(od, 250, 220, 1160, 980, (132, 128, 112, 255), 20)
    pave(od, 610, 550, 850, 750, CONC_F, 16)
    od.rectangle([610, 550, 850, 750], outline=INK3)
    od.line([(480, 440), (900, 440), (900, 820), (480, 820), (480, 440)], fill=(90, 84, 74, 255), width=2)
    arr = np.array(ov)
    base = np.array(im)
    a = (arr[..., 3:4] / 255.0) * mask[..., None]
    # only keep island pixels
    keep = mask & (arr[..., 3] > 0)
    base[keep] = arr[keep]
    im = Image.fromarray(base, 'RGBA')
    d = ImageDraw.Draw(im)
    shore_foam(d, [(360, 250), (500, 230), (700, 220), (900, 240), (1040, 300),
                   (1080, 500), (1060, 700), (980, 860), (760, 940), (520, 930), (360, 800), (300, 560)])
    return im


def paint_water_fish():
    yy, xx = np.mgrid[0:H, 0:W]
    shore = 900 + 10 * np.sin(xx / 80.0)
    mask = (yy > shore) & (xx > 360)
    im = water_fill(mask)
    paint_water_lines(im, (360, 900, W, H))
    d = ImageDraw.Draw(im)
    shore_foam(d, [(400 + i * 28, int(900 + 10 * np.sin((400 + i * 28) / 80.0)) - 4) for i in range(32)])
    return im


def paint_water_pier():
    yy, xx = np.mgrid[0:H, 0:W]
    shore = 900 + 8 * np.sin(xx / 70.0)
    mask = (yy > shore) & (xx < 1100)
    im = water_fill(mask)
    paint_water_lines(im, (0, 900, 1100, H))
    return im


def paint_water_dry():
    yy, xx = np.mgrid[0:H, 0:W]
    basin = (xx > 548) & (xx < 900) & (yy > 520) & (yy < 750)
    im = water_fill(basin)
    paint_water_lines(im, (548, 520, 900, 750))
    return im


def paint_water_isle():
    land = island_mask()
    # a landing notch so the dock reads as meeting the water
    yy, xx = np.mgrid[0:H, 0:W]
    dock = (xx > 330) & (xx < 490) & (yy > 590) & (yy < 670)
    mask = ~land & ~dock
    im = water_fill(mask)
    paint_water_lines(im, (0, 80, W, 240))
    paint_water_lines(im, (0, 960, W, H))
    return im


def paint_elevation_fish():
    im = new(W, H)
    # seawall is already in the ground; elevation adds the cap's front lip only where it reads as a step
    d = ImageDraw.Draw(im)
    d.rectangle([0, 156, W, 172], fill=(90, 86, 78, 255))
    d.line([(0, 156), (W, 156)], fill=INK3, width=2)
    d.line([(0, 171), (W, 171)], fill=(40, 48, 52, 255), width=2)
    return im


def paint_elevation_pier():
    return paint_elevation_fish()


def paint_elevation_dry():
    im = new(W, H)
    d = ImageDraw.Draw(im)
    # three stepped faces into the basin
    for i, (y, col) in enumerate(((500, CONC_T), (516, CONC_F), (532, CONC_S))):
        d.rectangle([548, y, 900, y + 14], fill=col, outline=INK3)
    for i, (y, col) in enumerate(((736, CONC_S), (752, CONC_F), (768, CONC_T))):
        d.rectangle([548, y, 900, y + 12], fill=col, outline=INK3)
    d.rectangle([420, 140, W, 156], fill=(90, 86, 78, 255))
    d.line([(420, 140), (W, 140)], fill=INK3, width=2)
    return im


def paint_elevation_isle():
    im = new(W, H)
    d = ImageDraw.Draw(im)
    # stone ring, a breakwater terrace
    d.arc([250, 230, 1150, 980], 200, 340, fill=CONC_D, width=16)
    d.arc([250, 230, 1150, 980], 20, 160, fill=CONC_F, width=14)
    return im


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
