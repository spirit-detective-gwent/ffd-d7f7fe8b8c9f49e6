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

REF = Path('/workspace/v6568/review_cardsets/ref')
OUT = Path('/workspace/v6568/review_cardsets')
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
    if h > target_h * 1.15:
        sc = target_h / h
        im = im.resize((max(1, int(im.width * sc)), target_h), Image.LANCZOS)
    elif h < target_h * 0.85:
        sc = target_h / h
        im = im.resize((max(1, int(im.width * sc)), target_h), Image.LANCZOS)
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

    skin = opaque & (r > 135) & (r > g + 12) & (g > b - 12) & (r - b > 28) & (g > 65) & (L < 230)

    # fire (ryo haymaker) — yellow/orange glow, not crimson shirt
    fire = opaque & (r > 150) & (g > 55) & (r >= g - 25) & (r - b > 40) & (g > b - 10) & (L > 70)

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
        if hair.any():
            hair = hair | flood(tail_walk | hair, list(zip(*np.where(hair))))
        # close 1px gaps in hair (strands)
        hair = dilate(hair, 1) & opaque & (L < 90) & (~green) & (~shirt) & (~blade) & (~shoes)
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

    clothes = opaque & (~skin) & (~hair) & (~shoes) & (~fire) & (~blade) & (~accessory)
    # split torso vs legs (hip already set)
    clothes_top = clothes & (yy < hip)
    clothes_leg = clothes & (yy >= hip) & (~shoes)

    # shirt sits in the opening — already computed; make sure it's in clothes_top
    shirt = shirt & (~hair) & (~fire) & (yy > chin_y) & (yy < hip + int(bh * 0.08))

    return {
        'opaque': opaque, 'skin': skin, 'face': face, 'hair': hair, 'hands': hands,
        'leg_skin': leg_skin, 'shoes': shoes, 'fire': fire, 'blade': blade,
        'accessory': accessory, 'shirt': shirt, 'green': green,
        'clothes': clothes, 'clothes_top': clothes_top, 'clothes_leg': clothes_leg,
        'torso_core': torso_core,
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



def jacket_hem_span(clothes_top, torso_hint, bbox):
    """Return (hem_y, left, right) of the jacket BODY hem, ignoring sleeves."""
    x0, y0, x1, y1 = bbox
    H, W = clothes_top.shape
    if not clothes_top.any():
        mid = (y0 + y1) // 2
        return mid, x0 + (x1 - x0) // 4, x1 - (x1 - x0) // 4
    # prefer columns inside the torso hint (mid body, not outstretched arms)
    cols = clothes_top
    if torso_hint is not None and torso_hint.any():
        # widen the torso hint a little so we keep the jacket sides
        hint = dilate(torso_hint, 8)
        core = clothes_top & hint
        if core.sum() > 80:
            cols = core
    ys, xs = np.where(cols)
    # hem y: 92nd percentile of y in the core (bottom of the jacket body)
    hem_y = int(np.percentile(ys, 92))
    # width at the hem: clothes_top in a band around hem_y, only near the torso
    band = clothes_top[max(0, hem_y - 6):hem_y + 2]
    if band.any():
        present = band.any(axis=0)
        # drop isolated sleeve-end columns far from the main run
        idx = np.where(present)[0]
        # largest contiguous run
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


def extend_texture(src_rgba, src_mask, dest_mask, hem_y, darken=0.0):
    """Copy painted pixels just above hem_y downward into dest_mask, with a
    slight darkening toward the new hem so the extension reads as hanging cloth.
    """
    H, W = dest_mask.shape
    out = np.zeros((H, W, 4), np.uint8)
    if not dest_mask.any():
        return out
    # source rows: a band above the hem
    band = 14
    y0s = max(0, int(hem_y) - band)
    y1s = max(y0s + 1, int(hem_y) + 1)
    src = src_rgba
    ys, xs = np.where(dest_mask)
    # precompute per-column a source row to sample (last opaque in the band)
    col_row = np.full(W, -1, np.int32)
    for x in range(W):
        col = src_mask[y0s:y1s, x]
        if col.any():
            # last True in the band
            col_row[x] = y0s + int(np.where(col)[0][-1])
    # also fall back to nearest column with a sample
    have = np.where(col_row >= 0)[0]
    rgb = src[:, :, :3].astype(np.float32)
    dest_ys, dest_xs = ys, xs
    # vectorized-ish loop over unique x
    max_y = int(ys.max()) if len(ys) else int(hem_y)
    min_y = int(ys.min()) if len(ys) else int(hem_y)
    span = max(1, max_y - int(hem_y))
    for x in np.unique(dest_xs):
        sy = col_row[x]
        if sy < 0 and len(have):
            # nearest source column
            sy = col_row[have[np.argmin(np.abs(have - x))]]
        if sy < 0:
            continue
        rows = dest_ys[dest_xs == x]
        # sample a short vertical neighbourhood so folds vary slightly
        for y in rows:
            off = (y - int(hem_y))
            samp_y = int(sy - (off % max(3, band // 2)))
            samp_y = min(max(0, samp_y), H - 1)
            px = rgb[samp_y, x if src_mask[samp_y, x] else (x if 0 <= x < W else 0)]
            # if this exact pixel is empty, use the hem pixel
            if src[samp_y, x, 3] < 16:
                px = rgb[sy, x]
            fade = darken * min(1.0, max(0.0, off / span))
            col = px * (1.0 - fade)
            out[y, x, :3] = np.clip(col, 0, 255).astype(np.uint8)
            out[y, x, 3] = 255
    return out



def paint_extensions(canvas, cls, who, pal, src_rgba=None):
    """Paint hanging coat flaps / back panel and Aoi's long skirt.

    Returns (canvas, geo) where canvas has ALL extension layers merged for
    debug, and geo contains separate 'back', 'front', 'skirt' masks plus hem.
    """
    H, W = canvas.shape[:2]
    x0, y0, x1, y1 = cls['bbox']
    bh = y1 - y0 + 1
    clothes_top = cls['clothes_top']
    clothes_leg = cls['clothes_leg']
    shoes = cls['shoes']
    hair = cls['hair']
    face = cls['face']
    blade = cls['blade']
    fire = cls['fire']
    hands = cls['hands']

    if shoes.any():
        sys_, sxs = np.where(shoes)
        boot_top = int(sys_.min())
        boot_bot = int(sys_.max())
    else:
        boot_top = y1 - int(bh * 0.12)
        boot_bot = y1

    hem_y, c_left, c_right = jacket_hem_span(clothes_top, cls.get('torso_core'), cls['bbox'])
    coat_w = max(8, c_right - c_left)
    coat_len = pal['coat_len']
    new_hem = int(hem_y + (boot_top - hem_y) * coat_len)
    new_hem = max(hem_y + 8, min(new_hem, boot_top - 1))

    yy = np.arange(H)[:, None].astype(np.float32)
    xx = np.arange(W)[None, :].astype(np.float32)
    t = np.clip((yy - hem_y) / max(1, (new_hem - hem_y)), 0, 1)
    # slight flare and a gently curved hem (longer at the sides, or even)
    flare = coat_w * 0.10
    left_edge = c_left - flare * t
    right_edge = c_right + flare * t
    # curved hem: slightly lower in the middle-back, a hair shorter at the slit
    cx = (c_left + c_right) / 2.0
    half = max(1.0, coat_w / 2.0)
    hem_curve = new_hem + (1.0 - ((xx - cx) / (half + flare)) ** 2) * (new_hem - hem_y) * 0.04
    blocked = shoes | hair | face | blade | fire | hands
    below = (yy > hem_y + 1) & (yy <= hem_curve)
    in_span = (xx >= left_edge) & (xx <= right_edge)
    region = below & in_span & (~blocked)

    slit_w = max(8, int(coat_w * 0.42))
    # slit widens a little toward the hem
    slit_left = cx - slit_w / 2 - t * slit_w * 0.12
    slit_right = cx + slit_w / 2 + t * slit_w * 0.12
    front_l = region & (xx < slit_left)
    front_r = region & (xx > slit_right)
    front = front_l | front_r
    back_vis = region  # painted first, flaps over it

    # --- Aoi long skirt ---
    skirt_mask = np.zeros((H, W), dtype=bool)
    print('    coat hem_y', hem_y, 'span', c_left, c_right, 'w', coat_w, 'new_hem', new_hem, 'boot_top', boot_top, flush=True)
    if who == 'aoi':
        if clothes_leg.any():
            lab_c, nc = cc_label(clothes_leg)
            if nc:
                counts = np.bincount(lab_c.ravel())
                counts[0] = 0
                main = lab_c == int(counts.argmax())
            else:
                main = clothes_leg
            lys, lxs = np.where(main)
            st = int(np.percentile(lys, 6))
            # width at the top of the skirt (hip), not stray blade pixels
            top_band = main & (yy >= st) & (yy <= st + max(6, int((lys.max()-st)*0.12)))
            if top_band.any():
                txs = np.where(top_band)[1]
                hip_l, hip_r = int(np.percentile(txs, 2)), int(np.percentile(txs, 98))
            else:
                hip_l, hip_r = int(np.percentile(lxs, 8)), int(np.percentile(lxs, 92))
        else:
            st = cls['hip']
            hip_l = c_left + int(coat_w * 0.08)
            hip_r = c_right - int(coat_w * 0.08)
        print('    skirt st', st, 'hip', hip_l, hip_r, 'span', hip_r-hip_l, 'canvas W', W, 'clothes_leg', int(clothes_leg.sum()), flush=True)
        sk_span = max(8, hip_r - hip_l)
        # hem width: outer legs just above the boots (wide stance)
        hem_l, hem_r = hip_l - int(sk_span * 0.08), hip_r + int(sk_span * 0.08)
        if cls['leg_skin'].any():
            band = cls['leg_skin'] & (yy >= boot_top - int(bh * 0.18)) & (yy <= boot_top)
            if not band.any():
                band = cls['leg_skin']
            bxs = np.where(band)[1]
            hem_l = int(bxs.min()) - 6
            hem_r = int(bxs.max()) + 6
        sk_t = np.clip((yy - st) / max(1, (boot_top - st)), 0, 1)
        sk_left = hip_l - 3 + (hem_l - (hip_l - 3)) * sk_t
        sk_right = hip_r + 3 + (hem_r - (hip_r + 3)) * sk_t
        sk_hem = boot_top - 1
        skirt_mask = (yy >= st) & (yy < sk_hem) & (xx >= sk_left) & (xx <= sk_right)
        skirt_mask &= ~(shoes | hair | face | blade | fire | hands | cls['accessory'])
        skirt_mask |= clothes_leg & (~shoes)
        # cover every thigh pixel
        if cls['leg_skin'].any():
            skirt_mask |= (cls['leg_skin'] & (yy < boot_top) & (~shoes))
        print('    skirt hem', hem_l, hem_r, 'hip', hip_l, hip_r, flush=True)

    def fill_region(dst, mask, mid, shadow, highlight, pleat=False):
        if not np.any(mask):
            return
        ys, xs = np.where(mask)
        ymin, ymax = int(ys.min()), int(ys.max())
        xmin, xmax = int(xs.min()), int(xs.max())
        vt = np.clip((yy - ymin) / max(1, ymax - ymin), 0, 1)
        ht = np.clip((xx - xmin) / max(1, xmax - xmin), 0, 1)
        light = np.clip(0.52 + 0.28 * (1 - vt) + 0.20 * (0.5 - ht), 0, 1)
        if pleat:
            rel = (xx - xmin) / max(1, xmax - xmin)
            ple = np.abs(np.sin(rel * 8 * np.pi))
            light = np.clip(light * 0.72 + 0.28 * (0.22 + 0.78 * ple), 0, 1)
        mid_t = 0.5
        col = np.where(
            light[..., None] > mid_t,
            mid + (highlight - mid) * ((light - mid_t) / (1 - mid_t))[..., None],
            shadow + (mid - shadow) * (light / mid_t)[..., None],
        )
        dst[mask] = np.clip(col[mask], 0, 255)

    def ink_edges(dst, mask, pal, skip_top=None):
        if not np.any(mask):
            return
        edge = mask & (~erode(mask, 2))
        if skip_top is not None:
            edge = edge & (~skip_top)
        if edge.any():
            dst[edge] = pal['ink'] * 0.7 + dst[edge] * 0.3

    back_rgb = np.zeros((H, W, 3), np.float32)
    back_a = np.zeros((H, W), np.uint8)
    front_rgb = np.zeros((H, W, 3), np.float32)
    front_a = np.zeros((H, W), np.uint8)
    skirt_rgb = np.zeros((H, W, 3), np.float32)
    skirt_a = np.zeros((H, W), np.uint8)

    fill_region(back_rgb, back_vis, pal['coat'] * 0.82, pal['coat_sh'], pal['coat'] * 1.02)
    back_a[back_vis] = 255
    ink_edges(back_rgb, back_vis, pal, skip_top=(np.abs(yy - hem_y) <= 3))

    if who == 'aoi' and skirt_mask.any():
        fill_region(skirt_rgb, skirt_mask, pal['pants'], pal['pants_sh'], pal['pants_hi'], pleat=True)
        skirt_a[skirt_mask] = 255
        ink_edges(skirt_rgb, skirt_mask, pal, skip_top=(np.abs(yy - (cls['hip'])) <= 3))

    fill_region(front_rgb, front, pal['coat'], pal['coat_sh'], pal['coat_hi'])
    front_a[front] = 255
    # lining along the slit
    lining_w = max(2, int(coat_w * 0.022))
    lin = front & (
        ((xx >= slit_left - lining_w) & (xx <= slit_left + 1))
        | ((xx <= slit_right + lining_w) & (xx >= slit_right - 1))
    )
    if lin.any():
        fill_region(front_rgb, lin, pal['lining'], pal['lining_sh'], pal['lining'] * 1.12)
        front_a[lin] = 255
    ink_edges(front_rgb, front, pal, skip_top=(np.abs(yy - hem_y) <= 3))
    hem_edge = front & (np.abs(yy - hem_curve) <= 1.4)
    if hem_edge.any():
        front_rgb[hem_edge] = pal['ink'] * 0.75 + front_rgb[hem_edge] * 0.25


    # seam: blend the top of each extension into the official (recolored) hem
    def seam_blend(rgb, a, mask, src, src_mask, hem, band=12):
        if src is None or not mask.any():
            return
        H, W = mask.shape
        for x in range(W):
            col = mask[:, x]
            if not col.any():
                continue
            # source color at hem in this or nearest column
            sy = None
            for y in range(int(hem), max(0, int(hem) - band) - 1, -1):
                if 0 <= y < H and src_mask[y, x] and src[y, x, 3] > 16:
                    sy = y
                    break
            if sy is None:
                continue
            base = src[sy, x, :3].astype(np.float32)
            ys = np.where(col)[0]
            top = ys[ys <= int(hem) + band]
            for y in top:
                t = (y - hem) / max(1, band)
                t = np.clip(t, 0, 1)
                if a[y, x] == 0:
                    continue
                rgb[y, x] = base * (1 - t) + rgb[y, x] * t
    if src_rgba is not None:
        src_m = src_rgba[:, :, 3] > 16
        seam_blend(back_rgb, back_a, back_vis, src_rgba, src_m, hem_y)
        seam_blend(front_rgb, front_a, front, src_rgba, src_m, hem_y)
        if who == 'aoi' and skirt_mask.any():
            seam_blend(skirt_rgb, skirt_a, skirt_mask, src_rgba, src_m, int(st) if 'st' in locals() else cls['hip'])

    # embroidery on each flap, modest size
    def stamp_kanji(rgb, a, mask, glyph):
        if not mask.any():
            return rgb, a
        layer = np.zeros((H, W, 4), np.uint8)
        layer[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
        layer[:, :, 3] = a
        overlay = Image.fromarray(layer)
        draw = ImageDraw.Draw(overlay)
        ys, xs = np.where(mask)
        ymin, ymax = int(ys.min()), int(ys.max())
        xmin, xmax = int(xs.min()), int(xs.max())
        fh, fw = ymax - ymin + 1, xmax - xmin + 1
        gh = max(7, int(fh * 0.12))
        gw = max(6, int(min(fw * 0.50, gh * 0.80)))
        gx = xmin + (fw - gw) // 2
        gy = ymin + int(fh * 0.40)
        width = max(1, int(round(gw * 0.11)))
        ch = {'ten': '天', 'jo': '上', 'ge': '下'}.get(glyph)
        font = None
        if ch:
            for fp, idx in (
                ('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', 0),
                ('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', 0),
                ('/usr/share/fonts/truetype/sand-box/google/BIZ UDPMincho/BIZUDPMincho-Bold.ttf', 0),
            ):
                if Path(fp).exists():
                    try:
                        font = ImageFont.truetype(fp, max(8, gh), index=idx)
                        break
                    except Exception:
                        try:
                            font = ImageFont.truetype(fp, max(8, gh))
                            break
                        except Exception:
                            font = None
        if font is not None and ch:
            # center the glyph in the box
            color = tuple(int(c) for c in pal['emb']) + (255,)
            draw.text((gx, gy), ch, font=font, fill=color)
        else:
            draw_glyph(draw, glyph, (gx, gy, gx + gw, gy + gh), pal['emb'], width)
        arr = np.array(overlay)
        return arr[:, :, :3].astype(np.float32), arr[:, :, 3]

    front_rgb, front_a = stamp_kanji(front_rgb, front_a, front_l, 'ten')
    front_rgb, front_a = stamp_kanji(front_rgb, front_a, front_r, 'ge')

    # merged canvas (debug / fallback)
    def layer(rgb, a):
        im = np.zeros((H, W, 4), np.uint8)
        im[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
        im[:, :, 3] = a
        return im

    canvas[:] = 0
    # just stash back+skirt+front for anyone using the merged canvas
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
    merged = layer(back_rgb, back_a)
    merged = over_np(merged, layer(skirt_rgb, skirt_a))
    merged = over_np(merged, layer(front_rgb, front_a))
    canvas[:] = merged
    geo = dict(
        new_hem=new_hem, hem_y=hem_y, c_left=c_left, c_right=c_right,
        front=front, back=back_vis, skirt=skirt_mask,
        back_im=layer(back_rgb, back_a),
        skirt_im=layer(skirt_rgb, skirt_a),
        front_im=layer(front_rgb, front_a),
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
    )
    if who == 'ryo':
        feat_m = feat_m | cls['skin']  # neck, etc.

    def layer_from(mask, rgb_src, alpha_src):
        im = np.zeros_like(arr)
        im[mask, :3] = np.clip(rgb_src[mask], 0, 255).astype(np.uint8)
        im[mask, 3] = alpha_src[mask]
        return im

    body_coat = layer_from(top_mask | shirt_mask, rgb, alpha)
    body_pants = layer_from(cls['clothes_leg'], rgb, alpha)

    # recolored official canvas used as texture source for hanging cloth
    src_rgba = np.zeros_like(arr)
    src_rgba[clothes_kept, :3] = np.clip(rgb[clothes_kept], 0, 255).astype(np.uint8)
    src_rgba[clothes_kept, 3] = alpha[clothes_kept]
    ext = np.zeros_like(arr)
    ext, geo = paint_extensions(ext, cls, who, pal, src_rgba=src_rgba)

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
    print("    leftover", int(leftover.sum()), flush=True)
    if leftover.any():
        # prefer recolored rgb when we have it, else official
        fill = np.clip(rgb, 0, 255).astype(np.uint8)
        # if the leftover is hair-like, use official (don't recolor hair)
        use_off = cls['hair'] | cls['face'] | cls['hands'] | cls['shoes'] | cls['blade'] | cls['fire'] | cls['accessory']
        comp[leftover & use_off, :3] = arr[leftover & use_off, :3]
        comp[leftover & ~use_off, :3] = fill[leftover & ~use_off]
        comp[leftover, 3] = alpha[leftover]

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
