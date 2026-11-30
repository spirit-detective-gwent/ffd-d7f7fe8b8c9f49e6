#!/usr/bin/env python3
"""Yankii first-set card-battle painter.

Removes school-uniform pixels from the official painted poses, then paints a
new tokkōfuku / sukeban as the actual clothing (longer coat / long skirt,
sarashi, lining, embroidery, hachimaki). Faces, hair, hands, shoes, blade
and FX stay the official painted pixels so likeness and lighting match
ryo_plain_fig / aoi_blade_fig. This is not an overlay on the gakuran/sailor.
"""
from __future__ import annotations

from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REF = Path('/workspace/fff-testenv/out/v6568/review_cardsets/ref')
OUT = Path('/workspace/fff-testenv/out/v6568/review_cardsets')
FRAMES = OUT / 'first_frames'
DEBUG = REF
TARGET_H = 1000

# Tourney SPEC.ryo / SPEC.aoi palettes
PAL = {
    'ryo': {
        'coat': np.array([0x1c, 0x1a, 0x22], np.float32),
        'coat_hi': np.array([0x4a, 0x48, 0x58], np.float32),
        'coat_sh': np.array([0x0c, 0x0b, 0x10], np.float32),
        'pants': np.array([0x2e, 0x2c, 0x36], np.float32),
        'pants_hi': np.array([0x52, 0x50, 0x5e], np.float32),
        'pants_sh': np.array([0x16, 0x14, 0x1a], np.float32),
        'lining': np.array([0xe0, 0x54, 0x1e], np.float32),
        'lining_sh': np.array([0x8a, 0x28, 0x10], np.float32),
        'emb': np.array([0xff, 0x8a, 0x26], np.float32),
        'sarashi': np.array([0xf0, 0xeb, 0xe0], np.float32),
        'sarashi_sh': np.array([0xc4, 0xb8, 0xa6], np.float32),
        'sarashi_hi': np.array([0xff, 0xfb, 0xf4], np.float32),
        'band': np.array([0xf1, 0xec, 0xe0], np.float32),
        'band_sh': np.array([0xc8, 0xc0, 0xb0], np.float32),
        'band_dot': np.array([0xd2, 0x2a, 0x2a], np.float32),
        'ink': np.array([0x08, 0x07, 0x0c], np.float32),
        'coat_len': 0.72,
    },
    'aoi': {
        'coat': np.array([0xe9, 0xec, 0xef], np.float32),
        'coat_hi': np.array([0xff, 0xff, 0xff], np.float32),
        'coat_sh': np.array([0xa8, 0xae, 0xb8], np.float32),
        'pants': np.array([0x1d, 0x25, 0x40], np.float32),  # skirt
        'pants_hi': np.array([0x3a, 0x48, 0x6a], np.float32),
        'pants_sh': np.array([0x10, 0x14, 0x24], np.float32),
        'lining': np.array([0x2f, 0xc8, 0xe0], np.float32),
        'lining_sh': np.array([0x16, 0x7a, 0x90], np.float32),
        'emb': np.array([0x2f, 0xc8, 0xe0], np.float32),
        'sarashi': np.array([0xf0, 0xeb, 0xe0], np.float32),
        'sarashi_sh': np.array([0xc4, 0xb8, 0xa6], np.float32),
        'sarashi_hi': np.array([0xff, 0xfb, 0xf4], np.float32),
        'band': np.array([0xf1, 0xec, 0xe0], np.float32),
        'band_sh': np.array([0xc8, 0xc0, 0xb0], np.float32),
        'band_dot': np.array([0xd2, 0x2a, 0x2a], np.float32),
        'ink': np.array([0x12, 0x14, 0x1a], np.float32),
        'coat_len': 0.55,
    },
}

GLY = {
    'ten': [[2.5, 1.6, 7.5, 1.6], [1, 4.4, 9, 4.4], [5, 1.6, 5, 4.4, 1.4, 9.2], [5, 4.4, 8.8, 9.2]],
    'jo': [[5, 0.8, 5, 8.6], [5, 4.6, 8.2, 4.6], [1, 8.8, 9, 8.8]],
    'ge': [[1, 1.4, 9, 1.4], [5, 1.4, 5, 9.2], [5.6, 4.2, 7.8, 6]],
}

POSES = [
    ('ryo', 'idle', 'ryo_plain_fig.webp'),
    ('ryo', 'jab', 'ryo_jab_f4.png'),
    ('ryo', 'haymaker', 'ryo_haymaker_f4.png'),
    ('ryo', 'fff', 'fff_charge.webp'),
    ('aoi', 'idle', 'aoi_blade_fig.webp'),
    ('aoi', 'slash', 'aoi_slash_f4.png'),
    ('aoi', 'rising', 'aoi_rising_f5.png'),
    ('aoi', 'hpc', 'aoi_flurry_f5_sm.png'),
]


def luma(r, g, b):
    return 0.3 * r + 0.59 * g + 0.11 * b


def dilate(mask, n=1):
    out = mask.copy()
    for _ in range(n):
        p = np.pad(out, 1, constant_values=False)
        out = (
            p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
            | p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:]
        )
    return out


def erode(mask, n=1):
    return ~dilate(~mask, n)


def flood(walk, seeds):
    H, W = walk.shape
    out = np.zeros_like(walk, dtype=bool)
    q = deque()
    for y, x in seeds:
        if 0 <= y < H and 0 <= x < W and walk[y, x] and not out[y, x]:
            out[y, x] = True
            q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and walk[ny, nx] and not out[ny, nx]:
                out[ny, nx] = True
                q.append((ny, nx))
    return out


def cc_label(mask):
    """Connected components, 4-connected. Returns labels int32, 0 = background."""
    H, W = mask.shape
    lab = np.zeros((H, W), np.int32)
    n = 0
    ys, xs = np.where(mask)
    for y, x in zip(ys, xs):
        if lab[y, x]:
            continue
        n += 1
        q = deque([(y, x)])
        lab[y, x] = n
        while q:
            cy, cx = q.popleft()
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and lab[ny, nx] == 0:
                    lab[ny, nx] = n
                    q.append((ny, nx))
    return lab, n


def load_working(path, target_h=TARGET_H, pad_frac=0.12):
    im = Image.open(path).convert('RGBA')
    a = np.array(im)
    a[a[:, :, 3] < 8, :3] = 0  # avoid LANCZOS white fringes on hair
    im = Image.fromarray(a)
    ys, xs = np.where(a[:, :, 3] > 12)
    if len(ys) == 0:
        return im
    y0, y1 = int(ys.min()), int(ys.max())
    x0, x1 = int(xs.min()), int(xs.max())
    # crop with a little room, then we'll add extension padding after scale
    pad = int(max(4, 0.02 * (y1 - y0)))
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(im.width - 1, x1 + pad), min(im.height - 1, y1 + pad)
    im = im.crop((x0, y0, x1 + 1, y1 + 1))
    h = im.height
    # Soft card-battle frames (haymaker is 85x113) turn to mush at 9x.
    # Cap the working height and upscale in 2x steps with a light unsharp.
    if h < 180:
        target_h = min(int(target_h), max(560, int(h * 5)))
    if h > target_h * 1.15:
        sc = target_h / h
        im = im.resize((max(1, int(im.width * sc)), target_h), Image.LANCZOS)
    elif h < target_h * 0.85:
        def stepwise_up(im, th):
            while im.height * 2 <= th * 1.05:
                im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
                sharp = im.filter(ImageFilter.UnsharpMask(radius=1.1, percent=90, threshold=3))
                im = Image.blend(im, sharp, 0.45)
            if im.height != th:
                sc = th / im.height
                im = im.resize((max(1, int(im.width * sc)), th), Image.LANCZOS)
            return im
        im = stepwise_up(im, target_h)
    # canvas padding for longer coats / skirts
    pw = int(im.width * pad_frac)
    pb = int(im.height * 0.10)
    pt = int(im.height * 0.04)
    canvas = Image.new('RGBA', (im.width + pw * 2, im.height + pt + pb), (0, 0, 0, 0))
    canvas.paste(im, (pw, pt), im)
    return canvas


def classify(arr, who):
    """Return a dict of boolean masks on an RGBA uint8 array."""
    a = arr
    H, W = a.shape[:2]
    r = a[:, :, 0].astype(np.int16)
    g = a[:, :, 1].astype(np.int16)
    b = a[:, :, 2].astype(np.int16)
    al = a[:, :, 3]
    L = luma(r.astype(np.float32), g.astype(np.float32), b.astype(np.float32))
    opaque = al > 20
    yy = np.arange(H)[:, None]
    xx = np.arange(W)[None, :]

    ys, xs = np.where(opaque)
    y0, y1 = int(ys.min()), int(ys.max())
    x0, x1 = int(xs.min()), int(xs.max())
    bh, bw = y1 - y0 + 1, x1 - x0 + 1

    # skin first (do not let face highlights be called fire)
    skin = opaque & (r > 135) & (r > g + 12) & (g > b - 12) & (r - b > 28) & (g > 65) & (L < 230)

    # fire: bright yellow/orange that is NOT skin and NOT the crimson shirt
    shirtish = (r > 90) & (r > g + 40) & (r > b + 30) & (g < 85)
    fire_core = opaque & (~skin) & (~shirtish) & (r > 200) & (g > 140) & (r - b > 60) & (g > b + 20)
    fire = np.zeros_like(opaque)
    if fire_core.any():
        fire = opaque & (~skin) & (~shirtish) & (r > 170) & (g > 90) & (r >= g - 20) & (r - b > 50) & (g > b) & (L > 90)
        fire = fire | fire_core
        warm = opaque & (~skin) & (~shirtish) & (r > 130) & (r > b + 30) & (g > 60) & (r >= g - 25) & (L > 55)
        fire = flood(warm | fire, list(zip(*np.where(fire))))
    skin = skin & (~fire)

    # blade + cyan FX
    blade = opaque & (b > r + 15) & (b > 80) & (b >= g - 15) & ((b > g + 4) | (b > 150))

    # crimson shirt (ryo) — not fire
    shirt = opaque & (r > 90) & (r > g + 40) & (r > b + 30) & (g < 85) & (~fire)

    # Aoi green sailor / skirt
    green = opaque & (g > r + 6) & (g >= b - 8) & (L < 140) & (L > 18) & (~skin) & (~blade)

    dark = opaque & (L < 78) & (~skin) & (~fire) & (~blade)

    # face = highest skin component (fists are larger but lower)
    upper_skin = skin & (yy < y0 + int(bh * 0.48))
    lab, n = cc_label(upper_skin)
    face = np.zeros_like(skin)
    chin_y = y0 + int(bh * 0.32)
    face_box = (x0, y0, x1, chin_y)
    if n:
        min_sz = max(250, int(bh * bh * 0.0008))
        cands = []
        for fid in range(1, n + 1):
            m = lab == fid
            sz = int(m.sum())
            if sz < min_sz:
                continue
            fys, fxs = np.where(m)
            fy_min = int(fys.min())
            if fy_min > y0 + int(bh * 0.38):
                continue
            cands.append((fy_min, -sz, fid))
        best = None
        if cands:
            cands.sort()
            top = cands[0][0]
            # among components nearly as high as the highest, take the largest
            close = [c for c in cands if c[0] <= top + int(bh * 0.10)]
            close.sort(key=lambda c: c[1])  # most negative sz first
            best = (close[0], close[0][2])
        if best is not None:
            face = lab == best[1]
            fys, fxs = np.where(face)
            fx0_, fy0_ = int(fxs.min()), int(fys.min())
            fx1_ = int(fxs.max())
            # width from the upper face only, not the neck
            upper_f = face & (yy <= fy0_ + max(8, int((int(fys.max()) - fy0_) * 0.40)))
            if upper_f.any():
                uxs = np.where(upper_f)[1]
                fw = max(8, int(uxs.max() - uxs.min() + 1))
            else:
                fw = max(8, fx1_ - fx0_ + 1)
            # forehead-to-chin is about one face-width
            chin_y = fy0_ + int(fw * 1.10)
            face = face & (yy <= chin_y)
            if face.any():
                fys, fxs = np.where(face)
                chin_y = int(fys.max())
                face_box = (int(fxs.min()), int(fys.min()), int(fxs.max()), chin_y)

    # shoes / boots — tight box at the bottom of each leg, not up the calves
    foot_y = y1 - int(bh * (0.22 if who == 'aoi' else 0.13))
    boot_walk = opaque & (yy >= foot_y) & (~skin) & (~fire) & (~blade)
    if who == 'aoi':
        boot_walk = boot_walk & (~green)
        bseeds = list(zip(*np.where(boot_walk & (L < 150))))
    else:
        # sneakers: white/grey seeds, plus the lowest pixels of each half (dark sole)
        bseeds = list(zip(*np.where(boot_walk & (L > 120))))
        mx = (x0 + x1) / 2
        for side in (xx < mx, xx >= mx):
            m = boot_walk & side
            if m.any():
                sy, sx = np.where(m)
                lo = int(sy.max())
                bseeds += list(zip(*np.where(m & (yy >= lo - max(4, int(bh * 0.04))))))
    if not bseeds:
        bseeds = list(zip(*np.where(boot_walk)))
    shoes = flood(boot_walk, bseeds) if bseeds else boot_walk

    # hair: dark in a tight head cap around the face, plus Aoi's ponytail
    hairish = dark & (~shirt) & (~green) & (~shoes)
    fx0, fy0, fx1, fy1 = face_box
    head_w = max(8, fx1 - fx0 + 1)
    head_bot = chin_y + int(bh * 0.035)
    # hair is wider than the face but must not reach the shoulders/jacket
    # also include the crown width (top of the silhouette)
    crown = opaque & (yy <= y0 + int(bh * 0.16))
    if crown.any():
        cxs = np.where(crown)[1]
        cr0, cr1 = int(cxs.min()), int(cxs.max())
    else:
        cr0, cr1 = fx0 - head_w, fx1 + head_w
    hx0 = min(cr0, fx0 - int(head_w * 0.45))
    hx1 = max(cr1, fx1 + int(head_w * 0.45))
    # taper: crown width at the top, face width at the jaw (no shoulder jacket)
    # stay wide through the crown, taper only in the lower head
    raw = np.clip((yy - y0) / max(1, (head_bot - y0)), 0, 1)
    tcap = np.clip((raw - 0.40) / 0.60, 0, 1)
    cap_l = hx0 * (1 - tcap) + (fx0 - int(head_w * 0.22)) * tcap
    cap_r = hx1 * (1 - tcap) + (fx1 + int(head_w * 0.22)) * tcap
    hair_cap = hairish & (yy <= head_bot) & (xx >= cap_l) & (xx <= cap_r)
    top_cut = y0 + int(bh * 0.12)
    seeds = list(zip(*np.where(hairish & (yy <= top_cut))))
    if face.any():
        ring = dilate(face, 4) & hairish
        seeds += list(zip(*np.where(ring)))
    hair = flood(hair_cap, seeds) if seeds else hair_cap

    # torso core (to block ponytail flood from eating the coat, and vice versa)
    mid_y0 = chin_y + int(bh * 0.06)
    mid_y1 = y0 + int(bh * 0.70)
    mid_band = opaque & (yy >= mid_y0) & (yy <= mid_y1) & (~hair) & (~blade)
    if mid_band.any():
        mxs = np.where(mid_band)[1]
        cx0, cx1 = int(np.percentile(mxs, 18)), int(np.percentile(mxs, 82))
    else:
        cx0, cx1 = x0 + bw // 4, x1 - bw // 4
    torso_core = (yy >= mid_y0) & (yy <= y0 + int(bh * 0.78)) & (xx >= cx0) & (xx <= cx1)

    # hard barrier: no hair below the jaw except a ponytail added later
    if hair.any():
        hair = hair & (yy <= chin_y + int(bh * 0.02))
    if who == 'aoi':
        # ponytail: continue hair downward OUTSIDE the shoulder zone
        tail_walk = (hairish | (dark & (~green) & (~shirt) & (~shoes))) & (yy > head_bot - 4) & (~torso_core)
        # ponytail may hang to mid-back, never down onto the skirt / thighs
        tail_walk = tail_walk & (yy <= y0 + int(bh * 0.58)) & (~green)
        if hair.any():
            hair = hair | flood(tail_walk | hair, list(zip(*np.where(hair))))
        # close 1px gaps in hair (strands) — still never sailor green, never torso core
        hair = dilate(hair, 1) & opaque & (L < 90) & (~green) & (~shirt) & (~blade) & (~shoes)
        hair = hair & ~((yy > chin_y + int(bh * 0.02)) & torso_core)
        extra = opaque & (L < 45) & (yy < y0 + int(bh * 0.50)) & (~green) & (~skin) & (~blade) & (~shirt) & (~shoes)
        extra = extra & ~((yy > chin_y + int(bh * 0.02)) & torso_core)
        hair = hair | extra

    # remaining body skin (hands, neck, Aoi legs)
    body_skin = skin & (~face)
    # hands: skin not in the lower leg zone, or small components
    # waist: for Aoi, just below the belt / top of the short skirt
    if who == 'aoi' and green.any():
        gys, gxs = np.where(green)
        # the skirt is the lower mass of green; belt sits near its top
        # use a high percentile of mid-body green as a starting point, then
        # take the y where green is widest in the lower half of the torso.
        mid_g = green & (yy >= y0 + int(bh * 0.38)) & (yy <= y0 + int(bh * 0.70))
        if mid_g.any():
            # first y (from top) in this band where green width is significant
            widths = mid_g.sum(axis=1)
            ys_idx = np.where(widths > max(8, int(0.15 * bw)))[0]
            waist = int(ys_idx.min()) if len(ys_idx) else y0 + int(bh * 0.50)
        else:
            waist = y0 + int(bh * 0.50)
    else:
        waist = y0 + int(bh * 0.48)
    # Aoi waist: belt line ~ mid body, not the first sailor pixel
    if who == 'aoi':
        waist = y0 + int(bh * 0.48)
    hip = waist if who == 'aoi' else y0 + int(bh * 0.52)
    if who == 'ryo':
        hands = body_skin  # fists sit at mid; no bare legs
        leg_skin = np.zeros_like(skin)
    else:
        leg_skin = body_skin & (yy >= waist)
        hands = body_skin & (yy < waist)

    # Aoi scabbard / belt-adjacent brown
    accessory = np.zeros_like(opaque)
    if who == 'aoi':
        accessory = (
            opaque & dark & (~green) & (~hair) & (~shoes) & (~skin) & (~blade)
            & (yy > chin_y) & (yy < y0 + int(bh * 0.82))
        )
        # drop bulky central blobs (those would be misclassified navy shadow);
        # keep thinner / side pixels. Erode a lot and subtract to drop thick areas? 
        # Keep pixels with a thin neighborhood, OR outside a tighter torso.
        tight = (xx >= cx0 + int(0.08 * bw)) & (xx <= cx1 - int(0.08 * bw)) & (yy < y0 + int(bh * 0.62))
        accessory = accessory & (~tight)
        # not boot shafts or shins
        accessory = accessory & (yy < y0 + int(bh * 0.76)) & (yy > y0 + int(bh * 0.38))

    # Aoi: any remaining sailor green is clothing, never hair
    if who == 'aoi' and green.any():
        hair = hair & (~green)
        accessory = accessory & (~green)
    clothes = opaque & (~skin) & (~hair) & (~shoes) & (~fire) & (~blade) & (~accessory)
    if who == 'aoi' and green.any():
        clothes = clothes | (green & (~skin) & (~shoes) & (~blade) & (~fire))
    # dark sailor collar / olive that didn't match "green"
    if who == 'aoi':
        chroma = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
        olive = (
            opaque & (~skin) & (~blade) & (~fire) & (~shoes)
            & (yy > chin_y - int(bh * 0.06)) & (yy < y0 + int(bh * 0.72))
            & (g >= r - 14) & (g >= b - 18) & (L > 18) & (L < 165)
            & (chroma > 10) & ((g > r + 3) | ((g > 28) & (r < 120)))
        )
        # only on the body, not a flying ponytail off to the side
        olive = olive & (torso_core | ((xx >= cx0 - int(0.06 * bw)) & (xx <= cx1 + int(0.06 * bw))))
        hair = hair & (~olive)
        # hair may not occupy the collar, midriff, or skirt
        hair = hair & ~((yy > chin_y + int(bh * 0.015)) & torso_core)
        hair = hair & ~((yy >= hip) & (xx >= cx0) & (xx <= cx1))
        clothes = clothes | (olive & (~shoes) & (~accessory))
        clothes = clothes | (green & (~skin) & (~shoes) & (~blade) & (~fire) & (~hair))
    # split torso vs legs (hip already set)
    clothes_top = clothes & (yy < hip)
    clothes_leg = clothes & (yy >= hip) & (~shoes)

    # shirt sits in the opening — already computed; make sure it's in clothes_top
    shirt = shirt & (~hair) & (~fire) & (yy > chin_y) & (yy < hip + int(bh * 0.08))

    # Head fortress: official head pixels must never become clothes (haymaker
    # was painting the coat across a smeared face). Keep EVERY opaque pixel in
    # the head box that is connected to the crown / known face+hair, including
    # shirt-colored smears. Exclude fire and the blade only.
    head_keep = np.zeros_like(opaque)
    if face.any() and (face_box[2] - face_box[0]) < int(bw * 0.55):
        fx0, fy0, fx1, fy1 = face_box
        hw = max(8, fx1 - fx0 + 1)
        hx0 = fx0 - int(hw * 0.90)
        hx1 = fx1 + int(hw * 0.90)
        # crown of the silhouette in this column band (not the fire fist)
        band = opaque & (~fire) & (~blade) & (xx >= hx0) & (xx <= hx1) & (yy <= fy0 + max(8, int(hw * 0.6)))
        crown_y = fy0
        if band.any():
            crown_y = int(np.where(band)[0].min())
        hy0 = min(fy0, crown_y) - 2
        # Ryo: include a little jaw. Aoi: stop at the chin so the sailor
        # collar cannot be flooded back into hair (then shown as official green).
        hy1 = chin_y + int(bh * (0.02 if who == 'aoi' else 0.06))
        cap = opaque & (yy >= hy0) & (yy <= hy1) & (xx >= hx0) & (xx <= hx1) & (~fire) & (~blade)
        if who == 'aoi' and 'olive' in dir():
            pass
        if who == 'aoi':
            cap = cap & (~green)
            # olive may have been defined just above
            try:
                cap = cap & (~olive)
            except NameError:
                pass
        seeds = list(zip(*np.where((face | hair) & cap)))
        if not seeds:
            seeds = list(zip(*np.where(cap & (yy <= fy0 + 6))))
        head_keep = flood(cap, seeds) if seeds else cap
        hair = hair | (head_keep & (~skin) & (~fire))
        face = face | (head_keep & skin)
        clothes = clothes & (~head_keep)
        clothes_top = clothes_top & (~head_keep)
        clothes_leg = clothes_leg & (~head_keep)
        shirt = shirt & (~head_keep)
        hands = hands & (~head_keep)

    return {
        'opaque': opaque, 'skin': skin, 'face': face, 'hair': hair, 'hands': hands,
        'leg_skin': leg_skin, 'shoes': shoes, 'fire': fire, 'blade': blade,
        'accessory': accessory, 'shirt': shirt, 'green': green,
        'clothes': clothes, 'clothes_top': clothes_top, 'clothes_leg': clothes_leg,
        'torso_core': torso_core, 'head_keep': head_keep,
        'bbox': (x0, y0, x1, y1), 'chin_y': chin_y, 'waist': waist, 'hip': hip,
        'face_box': face_box, 'L': L, 'r': r, 'g': g, 'b': b, 'al': al,
    }


def recolor_luma(rgb, mask, mid, shadow, highlight, ink, lift=0.0, contrast=1.0, ink_cut=22):
    """Map luminance in mask to a new mid/shadow/highlight palette. Preserve ink."""
    out = rgb.copy()
    if not mask.any():
        return out
    L = luma(rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2])
    vals = L[mask]
    p8, p92 = np.percentile(vals, 8), np.percentile(vals, 92)
    t = np.clip((L - p8) / (p92 - p8 + 1e-6), 0, 1)
    t = np.clip(lift + contrast * t, 0, 1)
    mid_t = 0.48
    w = (t / mid_t)[..., None]
    lo = shadow * (1 - w) + mid * w
    w2 = ((t - mid_t) / (1 - mid_t))[..., None]
    hi = mid * (1 - w2) + highlight * w2
    col = np.where(t[..., None] <= mid_t, lo, hi)
    ink_m = mask & (L < ink_cut)
    if ink_m.any():
        # keep ink nearly black, slightly tinted
        col[ink_m] = ink * 0.75 + col[ink_m] * 0.15
    out[mask] = np.clip(col[mask], 0, 255)
    return out


def paint_wraps(rgb, mask, pal, period):
    """Subtle horizontal sarashi wrap bands."""
    if not mask.any():
        return rgb
    H = rgb.shape[0]
    yy = np.arange(H)[:, None]
    band = (np.sin(yy * (2 * np.pi / max(6, period))) * 0.5 + 0.5)
    shade = (band < 0.22) & mask
    out = rgb.copy()
    if shade.any():
        out[shade] = (out[shade].astype(np.float32) * 0.82 + pal['sarashi_sh'] * 0.18).astype(np.uint8)
    return out


def draw_glyph(draw, name, box, color, width):
    x0, y0, x1, y1 = box
    sx = (x1 - x0) / 10.0
    sy = (y1 - y0) / 10.0
    for stroke in GLY[name]:
        pts = [(x0 + stroke[i] * sx, y0 + stroke[i + 1] * sy) for i in range(0, len(stroke), 2)]
        if len(pts) >= 2:
            draw.line(pts, fill=tuple(int(c) for c in color) + (255,), width=max(1, width), joint='curve')


def paint_hachimaki(rgba, cls, pal):
    """White forehead band with a red sun, hair puff kept on top."""
    face, hair = cls['face'], cls['hair']
    if not face.any():
        return rgba
    fys, fxs = np.where(face)
    hys, hxs = np.where(hair | face)
    fx0, fx1 = int(fxs.min()), int(fxs.max())
    fy0, fy1 = int(fys.min()), int(fys.max())
    head_w = fx1 - fx0 + 1
    # forehead is the top of visible face; band sits across it
    face_h = fy1 - fy0 + 1
    # visible face skin often starts at the brows; the band sits on the forehead, in the hairline
    band_cy = fy0 - max(2, int(0.08 * face_h))
    band_h = max(5, int(0.12 * face_h))
    # widen to the hair sides at that y
    y0b, y1b = band_cy - band_h // 2, band_cy + band_h // 2
    row = (hair | face)[max(0, y0b):y1b + 1]
    if row.any():
        cols = np.where(row.any(axis=0))[0]
        # only columns near the head, not a flying spike far away
        mid = (fx0 + fx1) / 2
        cols = cols[np.abs(cols - mid) < head_w * 0.95]
        if len(cols):
            bx0, bx1 = int(cols.min()), int(cols.max())
        else:
            bx0, bx1 = fx0 - 2, fx1 + 2
    else:
        bx0, bx1 = fx0 - 2, fx1 + 2

    out = rgba.copy()
    yy = np.arange(rgba.shape[0])[:, None]
    xx = np.arange(rgba.shape[1])[None, :]
    # slight downward arc
    cx = (bx0 + bx1) / 2
    half = max(1, (bx1 - bx0) / 2)
    arc = ((xx - cx) / half) ** 2 * (band_h * 0.18)
    cy = band_cy + arc
    inside_x = (xx >= bx0) & (xx <= bx1)
    on_head = hair | face
    band = on_head & inside_x & (yy >= cy - band_h / 2) & (yy <= cy + band_h / 2)
    # shading: lighter mid, darker edges
    t = np.abs(yy - cy) / (band_h / 2 + 1e-6)
    t = np.clip(t, 0, 1)
    col = pal['band_hi'] if False else pal['band'] * (1 - 0.35 * t[..., None]) + pal['band_sh'] * (0.35 * t[..., None])
    # edge ink
    # paint only where we want the cloth (under the upper hair puff)
    # hair above the band midline stays on top
    puff = hair & (yy < cy - band_h * 0.15)
    paint = band & (~puff)
    if paint.any():
        dst = out[:, :, :3].astype(np.float32)
        dst[paint] = col[paint]
        # thin top/bottom edge
        edge = paint & ((np.abs(yy - (cy - band_h / 2)) < 1.2) | (np.abs(yy - (cy + band_h / 2)) < 1.2))
        dst[edge] = pal['ink'] * 0.55 + dst[edge] * 0.45
        out[:, :, :3] = np.clip(dst, 0, 255).astype(np.uint8)
    # red sun in the center of the band
    sun_r = max(2, int(band_h * 0.38))
    sun = paint & (((xx - cx) ** 2 + (yy - band_cy) ** 2) <= sun_r ** 2)
    if sun.any():
        out[:, :, :3][sun] = pal['band_dot'].astype(np.uint8)
    return out


def hem_profile(mask):
    """Lowest True y per column; -1 if none."""
    H, W = mask.shape
    prof = np.full(W, -1, np.int32)
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return prof
    # last occurrence per column
    for x, y in zip(xs, ys):
        if y >= prof[x]:
            prof[x] = y
    return prof


def top_profile(mask):
    H, W = mask.shape
    prof = np.full(W, H + 1, np.int32)
    ys, xs = np.where(mask)
    for x, y in zip(xs, ys):
        if y < prof[x]:
            prof[x] = y
    prof[prof == H + 1] = -1
    return prof



def _profile_edges(mask):
    """Left/right x for each row; -1 if empty. Small gaps interpolated."""
    H, W = mask.shape
    left = np.full(H, -1, np.int32)
    right = np.full(H, -1, np.int32)
    for y in range(H):
        xs = np.where(mask[y])[0]
        if len(xs):
            left[y] = int(xs[0])
            right[y] = int(xs[-1])
    # interpolate holes up to 10 rows
    for arr in (left, right):
        valid = np.where(arr >= 0)[0]
        if len(valid) < 2:
            continue
        y = 0
        while y < H:
            if arr[y] >= 0:
                y += 1
                continue
            # find surrounding valids
            prev = valid[valid < y]
            nxt = valid[valid > y]
            if len(prev) and len(nxt) and (nxt[0] - prev[-1]) <= 12:
                y0, y1 = int(prev[-1]), int(nxt[0])
                for yy in range(y0 + 1, y1):
                    t = (yy - y0) / (y1 - y0)
                    arr[yy] = int(round(arr[y0] * (1 - t) + arr[y1] * t))
                y = y1
            else:
                y += 1
    return left, right


def _smooth_valid(arr, win=9):
    out = arr.copy().astype(np.float32)
    valid = arr >= 0
    if valid.sum() < 3:
        return out
    k = win // 2
    idxs = np.where(valid)[0]
    for y in idxs:
        lo, hi = y - k, y + k + 1
        sl = valid[max(0, lo):min(len(arr), hi)]
        vs = arr[max(0, lo):min(len(arr), hi)]
        vs = vs[sl]
        if len(vs):
            out[y] = float(np.median(vs))
    return out


def split_legs(cls, use_clothes=True):
    """Left/right leg masks via flood from each shoe, plus the in-between gap."""
    lower = (cls['leg_skin'] | cls['shoes'])
    if use_clothes:
        lower = lower | cls['clothes_leg']
    lower = lower & (~cls['fire']) & (~cls['blade'])
    H, W = lower.shape
    left = np.zeros_like(lower)
    right = np.zeros_like(lower)
    if not cls['shoes'].any() and not lower.any():
        return left, right
    x0, y0, x1, y1 = cls['bbox']
    mid = (x0 + x1) / 2.0
    # seeds: lowest pixels of each shoe half, or lowest of lower mask
    seeds_l, seeds_r = [], []
    if cls['shoes'].any():
        sy, sx = np.where(cls['shoes'])
        for x, y in zip(sx, sy):
            (seeds_l if x < mid else seeds_r).append((int(y), int(x)))
    if not seeds_l or not seeds_r:
        ly, lx = np.where(lower)
        if len(lx):
            # two lowest clusters
            left_pts = [(int(y), int(x)) for y, x in zip(ly, lx) if x < mid]
            right_pts = [(int(y), int(x)) for y, x in zip(ly, lx) if x >= mid]
            if left_pts and not seeds_l:
                ymx = max(p[0] for p in left_pts)
                seeds_l = [p for p in left_pts if p[0] >= ymx - 8]
            if right_pts and not seeds_r:
                ymx = max(p[0] for p in right_pts)
                seeds_r = [p for p in right_pts if p[0] >= ymx - 8]
    walk = lower | dilate(cls['shoes'], 2)
    if seeds_l:
        left = flood(walk, seeds_l)
    if seeds_r:
        right = flood(walk, seeds_r)
    # pixels reached by both: assign by x mid of their bounding boxes
    both = left & right
    if both.any():
        # closer to its foot seed x
        lx = mid if not seeds_l else float(np.mean([p[1] for p in seeds_l]))
        rx = mid if not seeds_r else float(np.mean([p[1] for p in seeds_r]))
        xx = np.arange(W)[None, :]
        nearer_l = np.abs(xx - lx) <= np.abs(xx - rx)
        left = (left & ~both) | (both & nearer_l)
        right = (right & ~both) | (both & ~nearer_l)
    return left, right


def dist_inside(mask, maxd=8):
    d = np.zeros(mask.shape, np.float32)
    cur = mask.copy()
    for i in range(1, maxd + 1):
        nxt = erode(cur, 1)
        ring = cur & ~nxt
        d[ring] = i
        cur = nxt
        if not nxt.any():
            break
    d[cur] = maxd
    d[~mask] = 0
    return d


def dist_outside(mask, maxd=4):
    d = np.full(mask.shape, maxd, np.float32)
    d[mask] = 0
    cur = mask.copy()
    for i in range(1, maxd + 1):
        nxt = dilate(cur, 1)
        ring = nxt & ~cur
        d[ring] = i
        cur = nxt
    return d


def paint_cel_cloth(mask, pal_mid, pal_sh, pal_hi, pal_ink,
                    fold_phase=None, rim=(-0.55, -0.85),
                    join_src=None, join_y=None, join_band=16,
                    skip_ink_top=None, lining=None, lining_col=None, lining_sh=None):
    """Cel-shaded cloth: 3-tone folds, upper-left rim light, ink outline, AA edges."""
    H, W = mask.shape
    out = np.zeros((H, W, 4), np.uint8)
    if not mask.any():
        return out
    yy = np.arange(H)[:, None].astype(np.float32)
    xx = np.arange(W)[None, :].astype(np.float32)
    ys, xs = np.where(mask)
    ymin, ymax = int(ys.min()), int(ys.max())
    xmin, xmax = int(xs.min()), int(xs.max())
    vt = np.clip((yy - ymin) / max(1, ymax - ymin), 0, 1)
    # implicit lighting from upper-left + drape (darker toward hem)
    lx, ly = rim
    # distance-from-edge rim (thicker highlight on left/top)
    di = dist_inside(mask, 8)
    # directional rim: lighten if the edge toward the light is near
    # shift mask against the light to find lit rims
    sh = int(np.sign(ly) or -1), int(np.sign(lx) or -1)  # toward light is up-left => shifts (-1,-1) wait
    # light from upper-left: the rim facing up-left is mask & ~shift(mask, +up-left)
    def shift(m, dy, dx):
        p = np.pad(m, 4, constant_values=False)
        return p[4 - dy:4 - dy + H, 4 - dx:4 - dx + W]
    lit_rim = mask & ~shift(mask, -2, -2)  # pixels whose up-left neighbor is empty
    lit_band = dilate(lit_rim, 2) & mask
    # base light
    light = 0.46 + 0.22 * (1.0 - vt) + 0.16 * np.clip(di / 8.0, 0, 1) * 0.35
    # left-side preference
    ht = np.clip((xx - xmin) / max(1, xmax - xmin), 0, 1)
    light = light + 0.12 * (0.55 - ht)
    light = light + 0.18 * lit_band.astype(np.float32)
    if fold_phase is not None:
        # troughs dark, ridges bright — soft, low-frequency (no moire stripes)
        ph = fold_phase
        trough = 0.5 + 0.5 * np.cos(ph * 2 * np.pi)
        fold = np.clip(trough, 0, 1)
        amp = 0.16 if float(np.mean(pal_mid)) > 140 else 0.22  # subtler on white cloth
        if join_y is not None and join_band:
            fade = np.clip((yy - float(join_y)) / max(1.0, float(join_band) * 1.15), 0, 1)
            fade = fade * fade * (3 - 2 * fade)
            amp = amp * fade
        light = light * (1.0 - amp) + (0.35 + 0.65 * fold) * amp
        crease = (np.abs(((ph % 1.0) + 1) % 1.0 - 0.5) < 0.07) & mask
        if join_y is not None:
            crease = crease & (yy > float(join_y) + max(4, int(join_band or 8) * 0.6))
        light = np.where(crease, light * (0.88 if float(np.mean(pal_mid)) > 140 else 0.80), light)
    light = np.clip(light, 0.0, 1.0)
    mid_t = 0.50
    col = np.where(
        light[..., None] > mid_t,
        pal_mid + (pal_hi - pal_mid) * ((light - mid_t) / (1 - mid_t))[..., None],
        pal_sh + (pal_mid - pal_sh) * (light / mid_t)[..., None],
    )
    # lining on inner opening
    if lining is not None and lining.any() and lining_col is not None:
        lin_light = np.clip(0.45 + 0.25 * (1 - vt) + 0.15 * (0.5 - ht), 0, 1)
        lsh = lining_sh if lining_sh is not None else lining_col * 0.55
        lhi = np.minimum(lining_col * 1.15, 255)
        lcol = np.where(
            lin_light[..., None] > mid_t,
            lining_col + (lhi - lining_col) * ((lin_light - mid_t) / (1 - mid_t))[..., None],
            lsh + (lining_col - lsh) * (lin_light / mid_t)[..., None],
        )
        col = np.where(lining[..., None], lcol, col)
    # join blend with official recolored hem
    if join_src is not None and join_y is not None:
        band = int(join_band)
        src_a = join_src[:, :, 3] > 16
        src_rgb = join_src[:, :, :3].astype(np.float32)
        # per-column official color at the join
        for x in np.unique(xs):
            # search up from join_y for a source pixel
            sy = None
            for y in range(int(join_y), max(-1, int(join_y) - band - 6), -1):
                if 0 <= y < H and src_a[y, x]:
                    # skip the official hem INK (very dark) — smearing it
                    # downward is what made the dark waist seam
                    pix = src_rgb[y, x]
                    if 0.3 * pix[0] + 0.59 * pix[1] + 0.11 * pix[2] < 30:
                        continue
                    sy = y
                    break
            if sy is None:
                continue
            base = src_rgb[sy, x]
            for y in range(max(0, int(join_y) - 2), min(H, int(join_y) + band + 1)):
                if not mask[y, x]:
                    continue
                tt = np.clip((y - join_y) / max(1, band), 0, 1)
                # ease
                tt = tt * tt * (3 - 2 * tt)
                col[y, x] = base * (1 - tt) + col[y, x] * tt
    # ink outline (not on the join)
    if skip_ink_top is not None and skip_ink_top.shape != mask.shape:
        skip_ink_top = np.broadcast_to(skip_ink_top, mask.shape)
    edge = mask & (~erode(mask, 2))
    if skip_ink_top is not None:
        edge = edge & (~skip_ink_top)
    if edge.any():
        col[edge] = pal_ink * 0.68 + col[edge] * 0.32
    # slightly darker hem
    # (caller can also mark hem; we darken the bottom-most 2px of each column)
    for x in np.unique(xs):
        ysx = ys[xs == x]
        if len(ysx) == 0:
            continue
        yb = int(ysx.max())
        for y in range(max(0, yb - 1), yb + 1):
            if mask[y, x] and (skip_ink_top is None or not skip_ink_top[y, x]):
                col[y, x] = pal_ink * 0.45 + col[y, x] * 0.55
    out[mask, :3] = np.clip(col[mask], 0, 255).astype(np.uint8)
    # antialiased alpha
    out[mask, 3] = 255
    fringe = dilate(mask, 2) & ~mask
    if fringe.any():
        dout = dist_outside(mask, 3)
        aa = np.clip(1.0 - (dout / 2.2), 0, 1)
        # color from nearest inside (dilate color)
        near = erode(dilate(mask, 2), 1)  # not needed
        # just sample by taking any neighboring inside pixel via dilate of rgb
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)):
            ys_f, xs_f = np.where(fringe & (out[:, :, 3] == 0))
            if len(ys_f) == 0:
                break
            ny, nx = ys_f + dy, xs_f + dx
            ok = (ny >= 0) & (ny < H) & (nx >= 0) & (nx < W)
            ny, nx, y0s, x0s = ny[ok], nx[ok], ys_f[ok], xs_f[ok]
            take = mask[ny, nx] & (out[y0s, x0s, 3] == 0)
            if take.any():
                out[y0s[take], x0s[take], :3] = out[ny[take], nx[take], :3]
                a = (aa[y0s[take], x0s[take]] * 255).astype(np.uint8)
                out[y0s[take], x0s[take], 3] = a
    return out


def jacket_hem_span(clothes_top, torso_hint, bbox):
    """Return (hem_y, left, right) of the jacket BODY hem, ignoring sleeves."""
    x0, y0, x1, y1 = bbox
    H, W = clothes_top.shape
    if not clothes_top.any():
        mid = (y0 + y1) // 2
        return mid, x0 + (x1 - x0) // 4, x1 - (x1 - x0) // 4
    cols = clothes_top
    if torso_hint is not None and torso_hint.any():
        hint = dilate(torso_hint, 8)
        core = clothes_top & hint
        if core.sum() > 80:
            cols = core
    ys, xs = np.where(cols)
    hem_y = int(np.percentile(ys, 92))
    band = clothes_top[max(0, hem_y - 6):hem_y + 2]
    if band.any():
        present = band.any(axis=0)
        idx = np.where(present)[0]
        best = (idx[0], idx[0])
        a = idx[0]
        prev = idx[0]
        for v in idx[1:]:
            if v <= prev + 3:
                prev = v
            else:
                if prev - a > best[1] - best[0]:
                    best = (a, prev)
                a = prev = v
        if prev - a > best[1] - best[0]:
            best = (a, prev)
        left, right = int(best[0]), int(best[1])
    else:
        left, right = int(xs.min()), int(xs.max())
    return hem_y, left, right


def paint_extensions(canvas, cls, who, pal, src_rgba=None, pose=''):
    """Open tokkōfuku / sukeban: two front panels at the sides of the legs,
    a darker back tail only in the gap between the legs, and (Aoi) a long
    pleated skirt that follows the stance. Continuous with the torso.
    """
    H, W = canvas.shape[:2]
    x0, y0, x1, y1 = cls['bbox']
    bh = y1 - y0 + 1
    clothes_top = cls['clothes_top']
    clothes_leg = cls['clothes_leg']
    shoes = cls['shoes']
    blocked = cls['hair'] | cls['face'] | cls['blade'] | cls['fire'] | cls['hands'] | shoes

    if shoes.any():
        sys_, sxs = np.where(shoes)
        boot_top = int(sys_.min())
        boot_bot = int(sys_.max())
    else:
        boot_top = y1 - int(bh * 0.12)
        boot_bot = y1

    hem_y, c_left, c_right = jacket_hem_span(clothes_top, cls.get('torso_core'), cls['bbox'])
    coat_w = max(8, c_right - c_left)
    # knees / shins, not nearly to the ankle (tacked-on apron length)
    coat_len = 0.58 if who == 'ryo' else pal['coat_len']
    new_hem = int(hem_y + (boot_top - hem_y) * coat_len)
    new_hem = max(hem_y + 10, min(new_hem, boot_top - 2))

    yy = np.arange(H)[:, None].astype(np.float32)
    xx = np.arange(W)[None, :].astype(np.float32)

    # Aoi: follow visible thighs/boots, not the official short A-line skirt
    left_leg, right_leg = split_legs(cls, use_clothes=(who != 'aoi'))
    ll, lr = _profile_edges(left_leg)
    rl, rr = _profile_edges(right_leg)
    ll, lr = _smooth_valid(ll), _smooth_valid(lr)
    rl, rr = _smooth_valid(rl), _smooth_valid(rr)

    # jacket tail spans (left / right halves of the body hem)
    cx = (c_left + c_right) / 2.0
    # per-column jacket hem
    hem_col = hem_profile(clothes_top)
    # left tail columns: those in [c_left, cx] that actually have a hem
    def tail_span(x_lo, x_hi):
        xs = [x for x in range(int(x_lo), int(x_hi) + 1) if 0 <= x < W and hem_col[x] >= hem_y - 18]
        if not xs:
            return int(x_lo), int(x_hi), hem_y
        # use the lower (hanging) part of this tail
        ys = [hem_col[x] for x in xs]
        return int(min(xs)), int(max(xs)), int(np.median(ys))

    l_t0, l_t1, l_hy = tail_span(c_left, cx - 2)
    r_t0, r_t1, r_hy = tail_span(cx + 2, c_right)
    # Aoi's official sailor is closed at the waist, so the two "tails" meet
    # and the coat became a white apron over the skirt. Force an opening so
    # the front panels hang at the sides and the navy skirt shows in between.
    if who == 'aoi':
        gap = max(16, int(coat_w * 0.30))
        l_t1 = min(l_t1, int(cx - gap / 2.0))
        r_t0 = max(r_t0, int(cx + gap / 2.0))
    print('    coat hem_y', hem_y, 'span', c_left, c_right, 'w', coat_w,
          'new_hem', new_hem, 'boot_top', boot_top,
          'Ltail', l_t0, l_t1, 'Rtail', r_t0, r_t1, flush=True)

    def samp_edge(prof, y):
        y = int(np.clip(y, 0, H - 1))
        if prof[y] >= 0:
            return float(prof[y])
        # nearest valid
        for d in range(1, 40):
            if y - d >= 0 and prof[y - d] >= 0:
                return float(prof[y - d])
            if y + d < H and prof[y + d] >= 0:
                return float(prof[y + d])
        return -1.0

    def make_flap(side, t0, t1, thy):
        """Front panel hanging from one jacket tail, draping the outer half of that leg."""
        mask = np.zeros((H, W), dtype=bool)
        if t1 < t0:
            return mask
        tail_cx = (t0 + t1) / 2.0
        tail_w = max(6, t1 - t0)
        # modest overlap into the jacket so the flap blends through the old hem
        # (a large overlap painted a rectangular midriff slab over official folds)
        overlap = max(18, int(bh * 0.035))
        y_top = max(0, int(min(thy, hem_y) - overlap))
        y_bot = int(new_hem)
        for y in range(y_top, y_bot + 1):
            t = np.clip((y - hem_y) / max(1, (new_hem - hem_y)), 0, 1)
            t = t * t * (3 - 2 * t)
            if side == 'left':
                lo, ro = samp_edge(ll, y), samp_edge(lr, y)
            else:
                lo, ro = samp_edge(rl, y), samp_edge(rr, y)
            if lo < 0 or ro < 0 or ro <= lo:
                # no leg at this y: hang vertically from the tail, taper a little
                half = tail_w * (0.5 - 0.06 * t)
                a, b = tail_cx - half, tail_cx + half
            else:
                lw = ro - lo
                if side == 'left':
                    outer_tgt = lo - 4
                    inner_tgt = lo + lw * 0.42
                else:
                    outer_tgt = ro + 4
                    inner_tgt = ro - lw * 0.42
                # mostly vertical hang, pulled toward the thigh as we go down
                pull = 0.12 + 0.38 * t
                if side == 'left':
                    outer = (1 - pull) * t0 + pull * outer_tgt
                    inner = (1 - pull) * t1 + pull * inner_tgt
                    # keep the panel on this leg, not in the crotch gap
                    inner = min(inner, ro - 1)
                    a, b = outer, inner
                else:
                    outer = (1 - pull) * t1 + pull * outer_tgt
                    inner = (1 - pull) * t0 + pull * inner_tgt
                    inner = max(inner, lo + 1)
                    a, b = inner, outer
            # slight taper at the hem (coat corner, not a brick)
            if t > 0.82:
                mid = (a + b) / 2.0
                half = (b - a) / 2.0 * (1.0 - 0.18 * (t - 0.82) / 0.18)
                a, b = mid - half, mid + half
            xa, xb = int(np.floor(min(a, b))), int(np.ceil(max(a, b)))
            xa = max(0, xa)
            xb = min(W - 1, xb)
            if xb < xa:
                continue
            for x in range(xa, xb + 1):
                ch = int(hem_col[x]) if hem_col[x] >= 0 else int(hem_y)
                # sit well under this column's jacket hem so the flap IS the lower coat
                if y < ch - overlap:
                    continue
                mask[y, x] = True
        mask &= ~blocked
        return mask

    front_l = make_flap('left', l_t0, l_t1, l_hy)
    front_r = make_flap('right', r_t0, r_t1, r_hy)
    front = front_l | front_r

    # back tail: darker cloth ONLY in the gap between the legs
    back = np.zeros((H, W), dtype=bool)
    # crotch: first row below hip with a clear gap
    hip_y = int(cls.get('hip', hem_y))
    back_hem = int(hem_y + (new_hem - hem_y) * 0.92)
    for y in range(hip_y, back_hem + 1):
        left_in = samp_edge(lr, y)
        right_in = samp_edge(rl, y)
        if left_in < 0 or right_in < 0:
            continue
        gap = right_in - left_in
        if gap < 8:
            continue
        tt = np.clip((y - hip_y) / max(1, (back_hem - hip_y)), 0, 1)
        # fill only the middle of the gap (darker cloth peeking between the legs)
        mid = 0.5 * (left_in + right_in)
        half = gap * (0.38 - 0.10 * tt)  # taper toward the hem
        # rounded hem: shrink faster in the last 18%
        if tt > 0.82:
            half *= 1.0 - 0.65 * (tt - 0.82) / 0.18
        a = int(np.floor(mid - half))
        b = int(np.ceil(mid + half))
        a = max(0, a)
        b = min(W - 1, b)
        if b >= a:
            back[y, a:b + 1] = True
    back &= ~(erode(left_leg, 1) | erode(right_leg, 1))
    back &= ~blocked
    back &= ~front

    # --- Aoi long skirt: hangs from the waist, follows both legs, radiating pleats ---
    skirt_mask = np.zeros((H, W), dtype=bool)
    st = hip_l = hip_r = None
    if who == 'aoi':
        if clothes_leg.any():
            lab_c, nc = cc_label(clothes_leg)
            main = clothes_leg
            if nc:
                counts = np.bincount(lab_c.ravel())
                counts[0] = 0
                main = lab_c == int(counts.argmax())
            lys, lxs = np.where(main)
            st = int(np.percentile(lys, 6))
            top_band = main & (yy[:, 0][:, None] >= st) if False else (main & (np.arange(H)[:, None] >= st) & (np.arange(H)[:, None] <= st + max(6, int((lys.max() - st) * 0.12))))
            if top_band.any():
                txs = np.where(top_band)[1]
                hip_l, hip_r = int(np.percentile(txs, 2)), int(np.percentile(txs, 98))
            else:
                hip_l, hip_r = int(np.percentile(lxs, 8)), int(np.percentile(lxs, 92))
        else:
            st = int(cls['hip'])
            hip_l = c_left + int(coat_w * 0.08)
            hip_r = c_right - int(coat_w * 0.08)
        # per-side hem just above each boot, with a slight mid hang
        def side_boot_top(leg):
            m = shoes & dilate(leg, 6)
            if m.any():
                return int(np.where(m)[0].min())
            if (leg & shoes).any():
                return int(np.where(leg & shoes)[0].min())
            return boot_top
        l_bt = side_boot_top(left_leg)
        r_bt = side_boot_top(right_leg)
        # mid hem: slightly higher when the stance is wide (stretch), else a little lower (hang)
        gap_w = 0
        mid_y = (st + boot_top) // 2
        li, ri = samp_edge(lr, mid_y), samp_edge(rl, mid_y)
        if li >= 0 and ri >= 0:
            gap_w = max(0, ri - li)
        mid_hem = int(round(0.5 * (l_bt + r_bt) - 2))
        if gap_w > coat_w * 0.35:
            mid_hem -= int(bh * 0.015)  # stretched up a touch
        # hem x at sides: outer legs near the boot, plus a little billow
        def side_hem_x(leg_outer_prof, boot_y, outward):
            x = samp_edge(leg_outer_prof, boot_y - 4)
            if x < 0:
                x = samp_edge(leg_outer_prof, mid_y)
            return x + outward
        hem_lx = side_hem_x(ll, l_bt, -6)
        hem_rx = side_hem_x(rr, r_bt, 6)
        if hem_lx < 0:
            hem_lx = hip_l - 8
        if hem_rx < 0:
            hem_rx = hip_r + 8
        # hang from the jacket hem (overlap a little) so there is no waist gap
        st = int(min(st, hem_y, hip_y) - 8)
        # waist width is the jacket body, not the official short A-line
        hip_l = int(c_left + coat_w * 0.02)
        hip_r = int(c_right - coat_w * 0.02)
        print('    skirt st', st, 'hip', hip_l, hip_r, 'hemx', int(hem_lx), int(hem_rx),
              'l_bt', l_bt, 'r_bt', r_bt, 'mid_hem', mid_hem, flush=True)

        def hem_at(x):
            # quadratic through (hem_lx, l_bt-1), (mid, mid_hem), (hem_rx, r_bt-1)
            # use lerp + mid bump
            if hem_rx == hem_lx:
                return mid_hem
            u = np.clip((x - hem_lx) / (hem_rx - hem_lx), 0, 1)
            side = (1 - u) * (l_bt - 1) + u * (r_bt - 1)
            bump = 4 * u * (1 - u)  # 1 at center
            return side * (1 - 0.35 * bump) + mid_hem * (0.35 * bump)

        # Motion: slash / rising / flurry flare more, especially on the trailing side
        motion = 1.0
        if pose in ('slash', 'rising', 'hpc'):
            motion = 1.55
        # Which leg is trailing (further from mid at the boot)?
        mid_x = 0.5 * (hip_l + hip_r)
        trail_left = True
        if hem_lx >= 0 and hem_rx >= 0:
            trail_left = (mid_x - hem_lx) >= (hem_rx - mid_x)

        # Hang from the waist, HUGGING the thighs (not a hip-to-hem trapezoid).
        # Ease is tight near the hips and flares only in the lower third.
        last_lo, last_ro = hip_l, hip_r
        for y in range(int(st), max(l_bt, r_bt) + 1):
            t = np.clip((y - st) / max(1, (max(l_bt, r_bt) - st)), 0, 1)
            def edge_here(prof, y, fallback):
                y = int(np.clip(y, 0, H - 1))
                if prof[y] >= 0:
                    return float(prof[y])
                # only look a few rows up (already-seen thigh), never down at the boot
                for d in range(1, 8):
                    if y - d >= 0 and prof[y - d] >= 0:
                        return float(prof[y - d])
                return fallback
            lo = edge_here(ll, y, last_lo)
            ro = edge_here(rr, y, last_ro)
            last_lo, last_ro = lo, ro
            # tight ease at the waist/thigh, flare (with motion) near the hem
            ease = 3.0 + (10.0 + 14.0 * (motion - 1.0)) * (t ** 1.7)
            billow = np.sin(np.clip(t, 0, 1) * np.pi) * (3.0 + 4.0 * (motion - 1.0))
            ease_l = ease + billow + (6.0 * (motion - 1.0) if trail_left else 0.0) * t
            ease_r = ease + billow + (6.0 * (motion - 1.0) if not trail_left else 0.0) * t
            # near the waist, stay close to hip width so the skirt meets the top
            if t < 0.18:
                u = t / 0.18
                a = (1 - u) * (hip_l - 2) + u * (lo - ease_l)
                b = (1 - u) * (hip_r + 2) + u * (ro + ease_r)
            else:
                a = lo - ease_l
                b = ro + ease_r
            xa, xb = int(np.floor(a)), int(np.ceil(b))
            xa = max(0, xa)
            xb = min(W - 1, xb)
            for x in range(xa, xb + 1):
                if y <= hem_at(x):
                    skirt_mask[y, x] = True
        skirt_mask &= ~(shoes | cls['hair'] | cls['face'] | cls['blade'] | cls['fire'] | cls['hands'] | cls['accessory'])
        # only keep the official skirt's WAIST band (not its A-line hem, which
        # would force a trapezoid onto the long skirt)
        if clothes_leg.any() and st is not None:
            official_waist = clothes_leg & (~shoes) & (np.arange(H)[:, None] <= int(st) + max(10, int(bh * 0.06)))
            skirt_mask |= official_waist
        # solid waist band so the jacket and skirt actually meet
        if st is not None and hip_l is not None:
            band_h = max(14, int(bh * 0.045))
            ya, yb = max(0, int(st) - 2), min(H, int(st) + band_h)
            xa, xb = max(0, int(hip_l) - 4), min(W, int(hip_r) + 5)
            skirt_mask[ya:yb, xa:xb] = True
            blocked_sk = shoes | cls['blade'] | cls['fire'] | cls['hands'] | cls['face'] | cls['hair']
            skirt_mask &= ~blocked_sk
        if cls['leg_skin'].any():
            # cover thighs only above the hem curve
            lys, lxs = np.where(cls['leg_skin'] & (~shoes))
            for y, x in zip(lys, lxs):
                if y < boot_top and y <= hem_at(x):
                    skirt_mask[y, x] = True

    def smooth_mask(m, radius=1.4):
        if not m.any():
            return m
        im = Image.fromarray((m.astype(np.uint8)) * 255)
        im = im.filter(ImageFilter.GaussianBlur(radius=radius))
        return np.array(im) > 120

    front_l = smooth_mask(front_l)
    front_r = smooth_mask(front_r)
    front = front_l | front_r
    back = smooth_mask(back, 1.2) & ~front
    if who == 'aoi' and skirt_mask.any():
        skirt_mask = smooth_mask(skirt_mask, 1.6)
        skirt_mask &= ~(shoes | cls['hair'] | cls['face'] | cls['blade'] | cls['fire'] | cls['hands'])

    # fold phase fields
    def center_phase(mask, spacing):
        ph = np.zeros((H, W), np.float32)
        if not mask.any():
            return ph
        xs_all = np.arange(W, dtype=np.float32)
        last_mid = None
        for y in range(H):
            xs = np.where(mask[y])[0]
            if len(xs) < 3:
                continue
            mid = 0.5 * (xs[0] + xs[-1])
            if last_mid is not None:
                mid = 0.7 * mid + 0.3 * last_mid  # stable centerline
            last_mid = mid
            # write ONLY on this mask's columns (don't leak into the other flap)
            ph[y, xs[0]:xs[-1] + 1] = (xs_all[xs[0]:xs[-1] + 1] - mid) / spacing
        return ph

    def flap_phase(mask, side, t0, t1):
        return center_phase(mask, 28.0)

    def skirt_phase(mask, st, hip_l, hip_r, hem_lx, hem_rx):
        ph = np.zeros((H, W), np.float32)
        if not mask.any():
            return ph
        xs_all = np.arange(W, dtype=np.float32)
        waist_mid = 0.5 * (hip_l + hip_r)
        ys, xs = np.where(mask)
        ymax = int(ys.max())
        last_mid = waist_mid
        for y in range(int(st), ymax + 1):
            cols = np.where(mask[y])[0]
            if len(cols) < 3:
                continue
            mid = 0.5 * (cols[0] + cols[-1])
            mid = 0.55 * mid + 0.45 * last_mid
            last_mid = mid
            t = (y - st) / max(1, (ymax - st))
            spacing = 15.0 + 10.0 * t  # pleats fan slightly toward the hem
            ph[y, cols[0]:cols[-1] + 1] = (xs_all[cols[0]:cols[-1] + 1] - mid) / spacing
        return ph

    # lining: inner edge of each front flap (the opening)
    lining = np.zeros((H, W), dtype=bool)
    lin_w = max(3, int(coat_w * 0.035))
    if front_l.any():
        # rightmost pixels of the left flap (inner edge)
        for y in range(H):
            xs = np.where(front_l[y])[0]
            if len(xs):
                inner = int(xs.max())
                lining[y, max(0, inner - lin_w + 1):inner + 1] = True
    if front_r.any():
        for y in range(H):
            xs = np.where(front_r[y])[0]
            if len(xs):
                inner = int(xs.min())
                lining[y, inner:min(W, inner + lin_w)] = True
    lining &= front

    skip_top = (yy <= hem_y + max(28, int(bh * 0.08)))  # no hard ink at the torso join

    back_im = paint_cel_cloth(
        back, pal['coat'] * 0.78, pal['coat_sh'] * 0.85, pal['coat'] * 0.95, pal['ink'],
        fold_phase=flap_phase(back, 'back', c_left, c_right) * 0.55 if back.any() else None,
        join_src=src_rgba, join_y=hem_y, join_band=40,
        skip_ink_top=skip_top,
        # longer join
    )
    front_im = paint_cel_cloth(
        front, pal['coat'], pal['coat_sh'], pal['coat_hi'], pal['ink'],
        fold_phase=(flap_phase(front_l, 'left', l_t0, l_t1) + flap_phase(front_r, 'right', r_t0, r_t1)),
        join_src=src_rgba, join_y=hem_y, join_band=42,
        skip_ink_top=skip_top,
        lining=lining, lining_col=pal['lining'], lining_sh=pal['lining_sh'],
    )

    skirt_im = np.zeros((H, W, 4), np.uint8)
    if who == 'aoi' and skirt_mask.any():
        skirt_im = paint_cel_cloth(
            skirt_mask, pal['pants'], pal['pants_sh'], pal['pants_hi'], pal['ink'],
            fold_phase=skirt_phase(skirt_mask, st, hip_l, hip_r, hem_lx, hem_rx),
            join_src=src_rgba, join_y=st, join_band=18,
            skip_ink_top=(np.abs(yy - st) <= 10),
        )

    def smear_join(im, mask, src, hem_col, depth=12):
        if src is None or not mask.any():
            return im
        out = im.copy()
        src_a = src[:, :, 3] > 16
        src_rgb = src[:, :, :3].astype(np.float32)
        xs = np.where(mask.any(axis=0))[0]
        for x in xs:
            ys = np.where(mask[:, x])[0]
            if len(ys) == 0:
                continue
            ch = int(hem_col[x]) if hem_col[x] >= 0 else int(ys.min())
            sy = None
            for y in range(ch, max(-1, ch - 28), -1):
                if 0 <= y < H and src_a[y, x]:
                    pix = src_rgb[y, x]
                    if 0.3 * pix[0] + 0.59 * pix[1] + 0.11 * pix[2] < 30:
                        continue
                    sy = y
                    break
            if sy is None:
                continue
            base = src_rgb[sy, x]
            for y in ys:
                if y < ch - 4:
                    continue
                if y > ch + depth:
                    break
                tt = np.clip((y - (ch - 2)) / max(1, depth + 2), 0, 1)
                tt = tt * tt * (3 - 2 * tt)
                if out[y, x, 3] == 0:
                    continue
                out[y, x, :3] = np.clip(base * (1 - tt) + out[y, x, :3].astype(np.float32) * tt, 0, 255).astype(np.uint8)
                out[y, x, 3] = 255
        return out

    front_im = smear_join(front_im, front, src_rgba, hem_col, depth=max(22, int(bh * 0.06)))
    back_im = smear_join(back_im, back, src_rgba, hem_col, depth=max(16, int(bh * 0.045)))

    # modest embroidery on the lower half of each front flap
    def stamp_kanji(im, mask, glyph):
        if not mask.any():
            return im
        ys, xs = np.where(mask)
        ymin, ymax = int(ys.min()), int(ys.max())
        xmin, xmax = int(xs.min()), int(xs.max())
        fh, fw = ymax - ymin + 1, xmax - xmin + 1
        if fh < 28 or fw < 14:
            return im
        gh = max(7, int(fh * 0.14))
        gw = max(6, int(min(fw * 0.45, gh * 0.85)))
        gx = xmin + (fw - gw) // 2
        gy = ymin + int(fh * 0.48)
        overlay = Image.fromarray(im)
        draw = ImageDraw.Draw(overlay)
        ch = {'ten': '天', 'jo': '上', 'ge': '下'}.get(glyph)
        font = None
        if ch:
            for fp in (
                '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',
                '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
            ):
                if Path(fp).exists():
                    try:
                        font = ImageFont.truetype(fp, max(8, gh), index=0)
                        break
                    except Exception:
                        try:
                            font = ImageFont.truetype(fp, max(8, gh))
                            break
                        except Exception:
                            font = None
        color = tuple(int(c) for c in pal['emb']) + (230,)
        if font is not None and ch:
            draw.text((gx, gy), ch, font=font, fill=color)
        else:
            draw_glyph(draw, glyph, (gx, gy, gx + gw, gy + gh), pal['emb'], max(1, gw // 10))
        arr = np.array(overlay)
        # only keep glyph pixels that sit on the flap
        gpix = (arr[:, :, 3] > im[:, :, 3]) | (np.any(arr[:, :, :3] != im[:, :, :3], axis=2))
        # simpler: write back only inside mask
        out = im.copy()
        out[mask] = arr[mask]
        return out

    front_im = stamp_kanji(front_im, front_l, 'ten')
    front_im = stamp_kanji(front_im, front_r, 'ge')

    def over_np(base, ov):
        ba = base[:, :, 3:4].astype(np.float32) / 255.0
        oa = ov[:, :, 3:4].astype(np.float32) / 255.0
        out_a = oa + ba * (1 - oa)
        out_rgb = ov[:, :, :3].astype(np.float32) * oa + base[:, :, :3].astype(np.float32) * ba * (1 - oa)
        res = np.zeros_like(base)
        m = out_a[:, :, 0] > 0
        res[m, :3] = np.clip(out_rgb[m] / np.maximum(out_a[m], 1e-6), 0, 255).astype(np.uint8)
        res[:, :, 3] = np.clip(out_a[:, :, 0] * 255, 0, 255).astype(np.uint8)
        return res

    canvas[:] = 0
    merged = over_np(back_im, skirt_im)
    merged = over_np(merged, front_im)
    canvas[:] = merged
    geo = dict(
        new_hem=new_hem, hem_y=hem_y, c_left=c_left, c_right=c_right,
        front=front, back=back, skirt=skirt_mask,
        back_im=back_im, skirt_im=skirt_im, front_im=front_im,
    )
    return canvas, geo


def costume_paint(src_path, who, pose, debug=False):
    im = load_working(REF / src_path)
    arr = np.array(im)
    cls = classify(arr, who)
    pal = PAL[who]
    fb = cls['face_box']
    print('    face', fb, 'chin', cls['chin_y'], 'waist', cls['waist'], 'hip', cls['hip'],
          'hair', int(cls['hair'].sum()), 'shirt', int(cls['shirt'].sum()),
          'hands', int(cls['hands'].sum()), 'leg_skin', int(cls['leg_skin'].sum()), flush=True)
    rgb = arr[:, :, :3].astype(np.float32)
    alpha = arr[:, :, 3].copy()

    if debug:
        vis = np.zeros((*arr.shape[:2], 3), np.uint8)
        vis[:] = (18, 16, 24)
        def put(m, c):
            vis[m] = c
        put(cls['clothes_leg'], (200, 40, 140))
        put(cls['clothes_top'], (200, 40, 40))
        put(cls['shirt'], (255, 120, 40))
        put(cls['shoes'], (240, 230, 80))
        put(cls['hair'], (70, 90, 220))
        put(cls['face'], (255, 210, 170))
        put(cls['hands'], (255, 170, 130))
        put(cls['leg_skin'], (255, 150, 150))
        put(cls['blade'], (80, 240, 255))
        put(cls['fire'], (255, 160, 20))
        put(cls['accessory'], (160, 120, 60))
        Image.fromarray(vis).save(DEBUG / f'dbg_{who}_{pose}.png')

    # --- recolor existing garments ---
    # coat / top
    top_mask = cls['clothes_top'] & (~cls['shirt'])
    if who == 'aoi':
        # close small holes in the jacket torso (sailor midriff / collar gaps)
        def fill_holes(mask):
            if not mask.any():
                return mask
            inv = ~mask
            border = np.zeros_like(mask)
            border[0, :] = True
            border[-1, :] = True
            border[:, 0] = True
            border[:, -1] = True
            exterior = flood(inv, list(zip(*np.where(inv & border))))
            return mask | (inv & ~exterior)
        closed = dilate(top_mask, 3)
        closed = erode(closed, 2)
        closed = fill_holes(closed)
        # stay on the torso, never on the official head / blade / hands / fire
        keep_off = cls['hair'] | cls['face'] | cls['blade'] | cls['hands'] | cls['fire'] | cls['shoes'] | cls.get('head_keep', np.zeros_like(top_mask))
        x0, y0, x1, y1 = cls['bbox']
        bh = y1 - y0 + 1
        yy = np.arange(arr.shape[0])[:, None]
        closed &= (yy > cls['chin_y'] - 2) & (yy < cls['hip'] + 6)
        closed &= ~keep_off
        top_mask = top_mask | closed
        # green top becomes white coat; lift luminance so it stays a light garment
        rgb = recolor_luma(rgb, top_mask, pal['coat'], pal['coat_sh'], pal['coat_hi'], pal['ink'],
                           lift=0.15, contrast=0.75, ink_cut=28)
    else:
        rgb = recolor_luma(rgb, top_mask, pal['coat'], pal['coat_sh'], pal['coat_hi'], pal['ink'],
                           lift=0.0, contrast=1.0, ink_cut=20)

    # pants / short skirt
    if who == 'ryo':
        rgb = recolor_luma(rgb, cls['clothes_leg'], pal['pants'], pal['pants_sh'], pal['pants_hi'], pal['ink'],
                           lift=0.0, contrast=1.0, ink_cut=20)
    else:
        # short skirt becomes navy (then we extend it)
        rgb = recolor_luma(rgb, cls['clothes_leg'], pal['pants'], pal['pants_sh'], pal['pants_hi'], pal['ink'],
                           lift=0.0, contrast=1.05, ink_cut=22)

    # shirt -> sarashi
    shirt_mask = cls['shirt']
    if who == 'aoi':
        # if any chest opening remains after recolor (non-green mid torso not coat), also sarashi
        # opening: original pixels that were not green / not dark coat, in the chest — often none
        pass
    rgb = recolor_luma(rgb, shirt_mask, pal['sarashi'], pal['sarashi_sh'], pal['sarashi_hi'], pal['ink'],
                       lift=0.08, contrast=0.85, ink_cut=30)
    period = max(8, int((cls['bbox'][3] - cls['bbox'][1]) * 0.035))
    rgb = paint_wraps(rgb, shirt_mask, pal, period)

    # For Aoi, paint a hint of sarashi at the coat opening: any mid-chest
    # pixels that aren't clearly coat after? Skip if no shirt mask.
    # Some sailor chests are just green; opening will be painted as lining later.

    # lining along the original jacket opening (boundary shirt/inside vs coat)
    if shirt_mask.any() and top_mask.any():
        opening = dilate(shirt_mask, 2) & top_mask
        if opening.any():
            rgb = recolor_luma(rgb, opening, pal['lining'], pal['lining_sh'], pal['lining'] * 1.15, pal['ink'],
                               lift=0.05, contrast=0.8, ink_cut=18)

    # Aoi: cover the sailor-collar chevron with coat lapels (recolor already
    # turned it white; add cyan lining on the inner collar if we can find a
    # light/white collar stripe). Optional second pass: pixels in the upper
    # chest that were high-L non-skin (sailor stripes) are already in clothes_top.

    # Recolored school-clothes pixels ARE the new garment (luma-transferred).
    # Thigh skin is dropped so the long skirt can cover it.
    clothes_kept = top_mask | cls['clothes_leg'] | shirt_mask
    feat_m = (
        cls['face'] | cls['hair'] | cls['hands'] | cls['shoes']
        | cls['fire'] | cls['blade'] | cls['accessory']
        | cls.get('head_keep', np.zeros(arr.shape[:2], dtype=bool))
    )
    if who == 'ryo':
        feat_m = feat_m | cls['skin']  # neck, etc.

    def layer_from(mask, rgb_src, alpha_src):
        im = np.zeros_like(arr)
        im[mask, :3] = np.clip(rgb_src[mask], 0, 255).astype(np.uint8)
        im[mask, 3] = alpha_src[mask]
        return im

    body_coat = layer_from(top_mask | shirt_mask, rgb, alpha)
    # Strip the official short-jacket hem outline so the painted flaps are a
    # continuous lower coat, not a second garment hung under a visible seam.
    hem_col = hem_profile(top_mask)
    hem_y_body, _, _ = jacket_hem_span(top_mask, cls.get('torso_core'), cls['bbox'])
    x0, y0, x1, y1 = cls['bbox']
    bh = y1 - y0 + 1
    trim = max(6, int(bh * 0.016))
    Htmp, Wtmp = top_mask.shape
    if who == 'ryo':
        for x in range(Wtmp):
            ch = int(hem_col[x]) if hem_col[x] >= 0 else -1
            if ch < 0:
                continue
            if abs(ch - hem_y_body) > int(bh * 0.08):
                continue  # sleeve cuff, not the body hem
            y0t = max(0, ch - trim)
            y1t = min(Htmp, ch + 3)
            body_coat[y0t:y1t, x, 3] = 0
    body_pants = layer_from(cls['clothes_leg'], rgb, alpha)

    # recolored official canvas used as texture source for hanging cloth
    src_rgba = np.zeros_like(arr)
    src_rgba[clothes_kept, :3] = np.clip(rgb[clothes_kept], 0, 255).astype(np.uint8)
    src_rgba[clothes_kept, 3] = alpha[clothes_kept]
    ext = np.zeros_like(arr)
    ext, geo = paint_extensions(ext, cls, who, pal, src_rgba=src_rgba, pose=pose)

    def over(base, over_):
        ba = base[:, :, 3:4].astype(np.float32) / 255.0
        oa = over_[:, :, 3:4].astype(np.float32) / 255.0
        out_a = oa + ba * (1 - oa)
        out_rgb = over_[:, :, :3].astype(np.float32) * oa + base[:, :, :3].astype(np.float32) * ba * (1 - oa)
        res = np.zeros_like(base)
        m = out_a[:, :, 0] > 0
        res[m, :3] = np.clip(out_rgb[m] / np.maximum(out_a[m], 1e-6), 0, 255).astype(np.uint8)
        res[:, :, 3] = np.clip(out_a[:, :, 0] * 255, 0, 255).astype(np.uint8)
        return res

    # back panel, pants, long skirt, recolored coat body, front flaps, painted features
    comp = geo['back_im']
    if who == 'ryo':
        comp = over(comp, body_pants)
    else:
        # skirt extension already includes / covers old skirt + thighs; still
        # lay official recolored short-skirt on top of the extension's upper
        # part so the original pleats win where they exist, then the long
        # skirt layer (which also has those pixels) — use skirt_im as the
        # long garment, and let original skirt pixels in body_pants sit
        # under it (skirt_im already includes clothes_leg). 
        comp = over(comp, geo['skirt_im'])
    comp = over(comp, body_coat)
    comp = over(comp, geo['front_im'])
    # never let thigh skin sit on top of the long skirt
    if who == 'aoi':
        feat_m = feat_m & (~cls['leg_skin'])
        if geo['skirt'].any():
            feat_m = feat_m & (~geo['skirt'])
    feat = layer_from(feat_m, arr[:, :, :3], alpha)  # official painted pixels
    comp = over(comp, feat)

    # hachimaki (Ryo only) after the head is in place, hair puff stays on top
    if who == 'ryo':
        comp = paint_hachimaki(comp, cls, pal)

    # fill holes: official opaque pixels that landed in no layer
    leftover = cls['opaque'] & (comp[:, :, 3] < 16)
    if who == 'aoi':
        leftover = leftover & (~cls['leg_skin'])  # thighs belong under the skirt
    # do not put the official short-jacket hem back (that is the waist seam)
    hem_band = np.zeros(comp.shape[:2], dtype=bool)
    for x in range(Wtmp):
        ch = int(hem_col[x]) if hem_col[x] >= 0 else -1
        if ch < 0:
            continue
        if abs(ch - hem_y_body) > int(bh * 0.08):
            continue
        hem_band[max(0, ch - trim):min(Htmp, ch + 3), x] = True
    if who == 'ryo':
        leftover = leftover & (~hem_band)
    # Aoi: do NOT exclude the skirt mask — waist holes lived inside it
    print("    leftover", int(leftover.sum()), flush=True)
    if leftover.any():
        # prefer recolored rgb when we have it, else official
        fill = np.clip(rgb, 0, 255).astype(np.uint8)
        # if the leftover is hair-like, use official (don't recolor hair)
        use_off = cls['hair'] | cls['face'] | cls['hands'] | cls['shoes'] | cls['blade'] | cls['fire'] | cls['accessory']
        comp[leftover & use_off, :3] = arr[leftover & use_off, :3]
        comp[leftover & ~use_off, :3] = fill[leftover & ~use_off]
        comp[leftover, 3] = alpha[leftover]

    # Aoi safety net: any leftover official sailor green on the body (not the
    # head) must become the white coat. Classification sometimes leaves the
    # collar in the hair mask, which would otherwise show through as green.
    if who == 'aoi':
        cr = comp[:, :, 0].astype(np.int16)
        cg = comp[:, :, 1].astype(np.int16)
        cb = comp[:, :, 2].astype(np.int16)
        ca = comp[:, :, 3]
        cL = luma(cr.astype(np.float32), cg.astype(np.float32), cb.astype(np.float32))
        H, W = ca.shape
        yy = np.arange(H)[:, None]
        x0, y0, x1, y1 = cls['bbox']
        bh = y1 - y0 + 1
        sailor = (
            (ca > 20)
            & (yy > cls['chin_y'])  # strictly below the chin — the collar lives here
            & (yy < cls['hip'] + int(bh * 0.08))
            & (cg > cr + 4) & (cg >= cb - 12) & (cL < 160) & (cL > 16)
            & (~cls['blade']) & (~cls['face']) & (~cls['fire'])
        )
        # flying ponytail: very dark, low chroma, already hair, off the torso
        chroma = np.maximum(np.maximum(cr, cg), cb) - np.minimum(np.minimum(cr, cg), cb)
        sailor = sailor & ~((cls['hair'] != 0) & (cL < 42) & (chroma < 20))
        print('    sailor leftover', int(sailor.sum()), flush=True)
        if sailor.any():
            rgb2 = recolor_luma(
                comp[:, :, :3].astype(np.float32), sailor,
                pal['coat'], pal['coat_sh'], pal['coat_hi'], pal['ink'],
                lift=0.18, contrast=0.7, ink_cut=28,
            )
            comp[sailor, :3] = np.clip(rgb2[sailor], 0, 255).astype(np.uint8)

        # fill any remaining midriff / waist holes with the white coat so the
        # jacket and skirt actually meet
        ca = comp[:, :, 3]
        H, W = ca.shape
        yy = np.arange(H)[:, None]
        xx = np.arange(W)[None, :]
        x0, y0, x1, y1 = cls['bbox']
        bh = y1 - y0 + 1
        # torso x-range from the jacket
        if top_mask.any():
            # mid-torso band
            band = top_mask & (yy > cls['chin_y']) & (yy < cls['hip'] + int(bh * 0.12))
            if band.any():
                txs = np.where(band)[1]
                tx0, tx1 = int(np.percentile(txs, 5)), int(np.percentile(txs, 95))
            else:
                tx0, tx1 = x0 + (x1 - x0) // 4, x1 - (x1 - x0) // 4
            # ONLY official-body pixels in the torso core / waist — never the
            # armpit or the empty space under a raised arm.
            skirt_top = cls['hip'] + 12
            if geo['skirt'].any():
                skirt_top = int(np.where(geo['skirt'])[0].min()) + 8
            hole_rgn = (
                (yy > cls['chin_y'] + int(bh * 0.04))
                & (yy < skirt_top)
                & cls['torso_core']
                & cls['opaque']
                & (~cls['blade']) & (~cls['face']) & (~cls['hair']) & (~cls['hands']) & (~cls['fire'])
            )
            holes = hole_rgn & (ca < 16)
            print('    midriff holes', int(holes.sum()), flush=True)
            if holes.any():
                rgb2 = recolor_luma(
                    np.where(comp[:, :, 3:4] > 0, comp[:, :, :3], np.clip(np.array(arr[:, :, :3]), 0, 255)).astype(np.float32),
                    holes | top_mask,
                    pal['coat'], pal['coat_sh'], pal['coat_hi'], pal['ink'],
                    lift=0.18, contrast=0.7, ink_cut=28,
                )
                comp[holes, :3] = np.clip(rgb2[holes] if False else pal['coat'], 0, 255).astype(np.uint8)
                # use a nearby coat pixel rather than a flat fill
                coat_px = (comp[:, :, 3] > 200) & top_mask
                if coat_px.any():
                    cys, cxs = np.where(coat_px)
                    # pick a mid-luma coat color
                    midc = comp[cys[len(cys)//2], cxs[len(cxs)//2], :3]
                else:
                    midc = pal['coat'].astype(np.uint8)
                comp[holes, :3] = midc
                comp[holes, 3] = 255

        # Close gaps at the waist between jacket and skirt (these holes are
        # often NOT official-opaque, so leftover fill never sees them).
        ca = comp[:, :, 3]
        H, W = ca.shape
        yy = np.arange(H)[:, None]
        xx = np.arange(W)[None, :]
        waist_y = (yy >= hem_y_body - 40) & (yy <= hem_y_body + 56)
        _, jl, jr = jacket_hem_span(top_mask, cls.get('torso_core'), cls['bbox'])
        body = (ca > 16) & waist_y & (xx >= jl - 6) & (xx <= jr + 6)
        if body.any():
            closed = erode(dilate(body, 12), 9)
            fillm = (
                closed & (ca < 16) & waist_y
                & (~cls['blade']) & (~cls['hands']) & (~cls['face'])
                & (~cls['hair']) & (~cls['fire']) & (~cls['shoes'])
            )
            print('    waist close', int(fillm.sum()), flush=True)
            if fillm.any():
                # prefer a nearby white-coat pixel
                coat_px = (ca > 200) & top_mask
                if coat_px.any():
                    cys, cxs = np.where(coat_px)
                    midc = comp[cys[len(cys)//2], cxs[len(cxs)//2], :3]
                else:
                    midc = pal['coat'].astype(np.uint8)
                # below the hem, use skirt navy if the skirt layer is around
                if geo['skirt'].any():
                    st_y = int(np.where(geo['skirt'])[0].min())
                    skirt_px = (ca > 200) & geo['skirt']
                    if skirt_px.any():
                        sys_, sxs = np.where(skirt_px)
                        skc = comp[sys_[len(sys_)//2], sxs[len(sxs)//2], :3]
                    else:
                        skc = pal['pants'].astype(np.uint8)
                    below = fillm & (yy >= st_y)
                    above = fillm & ~below
                    comp[above, :3] = midc
                    comp[below, :3] = skc
                    comp[fillm, 3] = 255
                else:
                    comp[fillm, :3] = midc
                    comp[fillm, 3] = 255

        # Official belt / sailor-shadow pixels in the midriff are opaque black
        # and read as a hole in the white coat. Repaint them as coat (or skirt
        # once we're at the waist).
        cr = comp[:, :, 0].astype(np.int16)
        cg = comp[:, :, 1].astype(np.int16)
        cb = comp[:, :, 2].astype(np.int16)
        ca = comp[:, :, 3]
        cL = luma(cr.astype(np.float32), cg.astype(np.float32), cb.astype(np.float32))
        H, W = ca.shape
        yy = np.arange(H)[:, None]
        x0, y0, x1, y1 = cls['bbox']
        bh = y1 - y0 + 1
        dark_blob = (
            (ca > 16) & (cL < 50)
            & (yy > cls['chin_y'] + int(bh * 0.08))
            & (yy < hem_y_body + 28)
            & (~cls['blade']) & (~cls['hair']) & (~cls['face'])
            & (~cls['fire']) & (~cls['shoes']) & (~cls['hands'])
            & (~cls['accessory'])
        )
        print('    dark midriff', int(dark_blob.sum()), flush=True)
        if dark_blob.any():
            coat_px = (ca > 200) & top_mask & (cL > 120)
            if coat_px.any():
                cys, cxs = np.where(coat_px)
                midc = comp[cys[len(cys)//2], cxs[len(cxs)//2], :3]
            else:
                midc = pal['coat'].astype(np.uint8)
            if geo['skirt'].any():
                st_y = int(np.where(geo['skirt'])[0].min())
                below = dark_blob & (yy >= st_y + 8)
                above = dark_blob & ~below
                if geo['skirt'].any() and below.any():
                    skc = pal['pants'].astype(np.uint8)
                    comp[below, :3] = skc
                comp[above, :3] = midc
            else:
                comp[dark_blob, :3] = midc

    return Image.fromarray(comp), cls


def compose_preview(baked):
    from bake_first import compose
    return compose(baked)


def main():
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('--debug', action='store_true')
    ap.add_argument('--only', default='')
    args = ap.parse_args()
    FRAMES.mkdir(parents=True, exist_ok=True)
    baked = {}
    for who, pose, src in POSES:
        key = f'{who}_{pose}'
        if args.only and args.only not in key and args.only not in src:
            continue
        print('painting', key, 'from', src, flush=True)
        im, cls = costume_paint(src, who, pose, debug=args.debug)
        dest = FRAMES / f'{key}.png'
        im.save(dest)
        baked[key] = im
        print('  wrote', dest, im.size, 'opaque', int((np.array(im)[:, :, 3] > 20).sum()), flush=True)
    if args.only:
        return
    # compose needs all 8
    compose_preview(baked)


if __name__ == '__main__':
    main()
