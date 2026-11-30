#!/usr/bin/env python3
"""Official-frame clothing inpaint for yankii card-battle figures.

Starts from the official painted pose and changes only the clothes. Face, hair,
hands, shoes, blade and FX stay official pixels. New coat / skirt pixels are
cloned from official (recolored) fabric so outline, grain and cel shading match.
Does not compose first_set_preview.png.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
import paint_costume as pc
from paint_costume import (
    dilate, erode, flood, luma, recolor_luma, hem_profile, top_profile,
    _profile_edges, _smooth_valid, split_legs, load_working, PAL, GLY, REF,
)

OUT = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/inpaint_v2')
DEBUG = OUT / 'dbg'

POSES = [
    ('ryo', 'idle', 'ryo_plain_fig.webp'),
    ('ryo', 'jab', 'ryo_jab_f4.png'),
    ('ryo', 'haymaker', 'ryo_haymaker_f4_x4.png'),
    ('ryo', 'fff', 'fff_charge.webp'),
    ('aoi', 'idle', 'aoi_blade_fig.webp'),
    ('aoi', 'slash', 'aoi_slash_f4.png'),
    ('aoi', 'rising', 'aoi_rising_f5.png'),
    ('aoi', 'hpc', 'aoi_flurry_f5_sm.png'),
]


def fill_small_holes(mask, max_keep_border=True):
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


def repair_masks(arr, who, cls):
    """Undo the rectangular head_keep leak and rebuild shirt / green masks."""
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
    x0, y0, x1, y1 = cls['bbox']
    bh, bw = y1 - y0 + 1, x1 - x0 + 1
    chin = cls['chin_y']
    hip = cls['hip']
    waist = cls['waist']

    # Hands: keep only real hand components (specks in the chest dilate into
    # square holes in the sarashi and leave school-shirt windows)
    hands = cls['hands']
    if hands.any():
        lab, n = pc.cc_label(hands)
        sizes = np.bincount(lab.ravel())
        sizes[0] = 0
        big = sizes >= max(60, int(0.08 * sizes.max()))
        hands = big[lab]
    cls = dict(cls)
    cls['hands'] = hands

    # Recompute hair: dark pixels connected to the crown, plus off-torso tails.
    # Do not use head_keep (it floods a rectangle into the jacket / shirt).
    skin = cls['skin']
    fire = cls['fire']
    blade = cls['blade']
    shoes = cls['shoes']
    face = cls['face']
    # tight face: drop skin that was added by the head_keep rectangle below the jaw
    if face.any():
        fys, fxs = np.where(cls['face'] & (yy <= chin + 2))
        if len(fys):
            face = np.zeros_like(face)
            # flood original-ish skin in the head from the upper face
            seeds = list(zip(fys[fys <= np.percentile(fys, 40)], fxs[fys <= np.percentile(fys, 40)]))
            walk = skin & (yy <= chin + int(bh * 0.04)) & (~fire) & (~blade)
            if seeds:
                face = flood(walk, seeds)
            else:
                face = cls['face'] & (yy <= chin + 2)

    dark_hair = (
        opaque & (L < 92) & (~skin) & (~fire) & (~blade) & (~shoes)
        & (np.abs(r.astype(int) - g.astype(int)) < 35)
        & (r < 90)
    )
    if who == 'aoi':
        greenish = (g > r + 6) & (g >= b - 8) & (L < 150)
        dark_hair = dark_hair & (~greenish)

    # Walk only inside a head-width column. The jacket is the same dark as
    # the hair and will swallow a wider flood (the old rectangular leak).
    if face.any():
        fys = np.where(face)[0]
        fxs = np.where(face)[1]
        fx0, fx1 = int(fxs.min()), int(fxs.max())
        fy0 = int(fys.min())
        fw = max(8, fx1 - fx0 + 1)
        hx0 = fx0 - int(fw * 0.40)
        hx1 = fx1 + int(fw * 0.40)
        cx0 = fx0 - int(fw * 0.95)  # crown can be wider than the face
        cx1 = fx1 + int(fw * 0.95)
    else:
        mid = (x0 + x1) / 2.0
        hx0, hx1 = int(mid - bw * 0.10), int(mid + bw * 0.10)
        cx0, cx1 = hx0, hx1
        fy0 = y0
    # Crown / spikes: any dark hair-like pixel near the top of the head.
    # Sides of the face: only a tight column, and never walk into the jacket
    # (same dark color as the hair, which previously made a rectangular slab).
    jacketish_dark = opaque & (L < 100) & (np.abs(r - g) < 24) & (np.abs(g - b) < 24) & (r < 90) & (yy > fy0 + 8)
    hair_walk = dark_hair & (~jacketish_dark) & (
        ((yy <= fy0 + 6) & (xx >= cx0) & (xx <= cx1)) |
        ((yy <= chin + 2) & (xx >= hx0) & (xx <= hx1))
    )
    crown = dark_hair & (yy <= fy0 + 6) & (xx >= cx0) & (xx <= cx1)
    seeds = list(zip(*np.where(crown)))
    if not seeds and hair_walk.any():
        top = int(np.where(hair_walk)[0].min())
        seeds = list(zip(*np.where(hair_walk & (yy <= top + 8))))
    hair = flood(hair_walk | crown, seeds) if seeds else (dark_hair & (yy <= fy0 + 6))
    # Aoi ponytail and loose spikes: dark pixels off the torso, reached from hair
    mid = (x0 + x1) / 2.0
    torso_band = (xx >= mid - bw * 0.22) & (xx <= mid + bw * 0.22) & (yy > chin) & (yy < hip)
    off_torso = dark_hair & ~torso_band & (yy <= hip + int(bh * 0.05))
    if hair.any() and who == 'aoi':
        hair = hair | flood(off_torso | hair, list(zip(*np.where(hair))))
    elif hair.any():
        # Ryo: only short spikes around the crown, never the shoulders
        spikes = dark_hair & (yy <= chin) & (xx >= hx0) & (xx <= hx1)
        hair = hair | flood(spikes | hair, list(zip(*np.where(hair))))
    hair = hair & (~face) & (~fire) & (~blade)

    # Ryo shirt: complete crimson V-neck in the torso opening
    shirt = np.zeros_like(opaque)
    if who == 'ryo':
        torso = opaque & (yy > chin - 6) & (yy < hip + int(bh * 0.10))
        torso = torso & (~face) & (~hair) & (~cls['hands']) & (~shoes) & (~fire)
        mid = (x0 + x1) / 2.0
        chest_x = (xx >= mid - bw * 0.24) & (xx <= mid + bw * 0.24)
        hands_off = ~dilate(cls['hands'], 10) & ~dilate(face, 3)
        seed = (torso & chest_x & hands_off & (r > 90) & (r > g + 35) & (r > b + 25)
                & (g < 105) & (yy < waist + 8))
        jacketish = torso & (L < 100) & (np.abs(r - g) < 24) & (np.abs(g - b) < 24) & (r < g + 20)
        grow = (torso & chest_x & hands_off & (r > 34) & (r > g + 12) & (r > b + 8)
                & (r >= g) & (yy < waist + 12))
        strong = (r > 90) & (r > g + 38) & (r > b + 28) & (g < 90)
        grow = grow & (~(skin & ~strong))
        if seed.any():
            shirt = flood(grow | seed, list(zip(*np.where(seed))))
            # residual crimson in the chest opening (the sides of the V)
            residual = (torso & chest_x & hands_off
                        & (r > 34) & (r > g + 12) & (r > b + 8) & (g < 120)
                        & (yy < waist + 8))
            shirt = shirt | residual
            shirt = dilate(shirt, 3)
            shirt = erode(shirt, 2)
            shirt = fill_small_holes(shirt)
            shirt = shirt & (~face) & (~hair) & (~cls['hands']) & hands_off
            # residual crimson still in the chest opening
            shirt = shirt | (residual & ~cls['hands'] & ~face)
            shirt = fill_small_holes(shirt)
            shirt = shirt & (~face) & (~cls['hands']) & hands_off

    # Aoi sailor + skirt greens, including olive shadows
    green = np.zeros_like(opaque)
    if who == 'aoi':
        chroma = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
        body = opaque & (~face) & (~hair) & (~cls['hands']) & (~shoes) & (~blade) & (~fire)
        seed = body & (g > r + 5) & (g >= b - 10) & (L > 16) & (L < 155)
        olive = (
            body & (g >= r - 12) & (g >= b - 16) & (L > 16) & (L < 170)
            & (chroma > 8) & ((g > r + 2) | ((g > 30) & (r < 130) & (b < 130)))
            & (yy > chin - int(bh * 0.08)) & (yy < y1 - int(bh * 0.12))
        )
        grow = seed | olive
        # stay off the scabbard (brown) and off hair
        brown = body & (r > g + 8) & (r > b + 8) & (r < 140) & (L < 120) & (g < 90)
        grow = grow & (~brown) & (~hair)
        if grow.any():
            seeds_g = list(zip(*np.where(seed if seed.any() else grow)))
            green = flood(grow, seeds_g)
            green = fill_small_holes(green)
            green = green & (~hair) & (~face) & (~blade) & (~shoes)

    # clothes: opaque body minus keep
    accessory = cls['accessory'] if who == 'aoi' else np.zeros_like(cls['accessory'])
    hands = cls['hands']
    keep = face | hair | hands | shoes | fire | blade | accessory
    clothes = opaque & (~keep)
    if who == 'aoi':
        clothes = clothes | (green & (~keep))
    clothes_top = clothes & (yy < hip)
    clothes_leg = clothes & (yy >= hip) & (~shoes)
    if who == 'ryo':
        # jacket = clothes_top minus shirt
        pass
    else:
        # split green into top vs skirt by hip / skirt start
        clothes_top = (clothes_top | (green & (yy < hip))) & (~keep)
        clothes_leg = (clothes_leg | (green & (yy >= hip))) & (~keep) & (~shoes)

    cls = dict(cls)
    cls.update({
        'face': face, 'hair': hair, 'shirt': shirt, 'green': green,
        'clothes': clothes, 'clothes_top': clothes_top, 'clothes_leg': clothes_leg,
        'keep': keep, 'L': L, 'r': r, 'g': g, 'b': b, 'al': al, 'opaque': opaque,
        'head_keep': np.zeros_like(opaque), 'accessory': accessory,
    })
    return cls


def vis_masks(arr, cls, dest):
    vis = np.zeros((*arr.shape[:2], 3), np.uint8)
    vis[:] = (18, 16, 24)
    def put(m, c):
        vis[m] = c
    put(cls['clothes_leg'], (200, 40, 140))
    put(cls['clothes_top'], (200, 40, 40))
    put(cls['shirt'], (255, 140, 40))
    put(cls['green'], (40, 200, 80))
    put(cls['shoes'], (240, 230, 80))
    put(cls['hair'], (70, 90, 220))
    put(cls['face'], (255, 210, 170))
    put(cls['hands'], (255, 170, 130))
    put(cls['leg_skin'], (255, 150, 150))
    put(cls['blade'], (80, 240, 255))
    put(cls['fire'], (255, 160, 20))
    put(cls['accessory'], (160, 120, 60))
    Image.fromarray(vis).save(dest)


def add_inner_lining(rgb, cls, who, pal, width=None):
    """Orange / cyan lining along the jacket opening next to the shirt or torso gap."""
    H, W = rgb.shape[:2]
    jacket = cls['clothes_top'] & (~cls['shirt'])
    if who == 'aoi':
        jacket = cls['clothes_top']
    if not jacket.any():
        return rgb
    bh = cls['bbox'][3] - cls['bbox'][1] + 1
    w = width or max(2, int(bh * 0.007))
    x0, y0, x1, y1 = cls['bbox']
    mid = (x0 + x1) / 2.0
    xx = np.arange(W)[None, :]
    yy = np.arange(H)[:, None]
    chin, hip = cls['chin_y'], cls['hip']
    torso_open = (yy > chin - 2) & (yy < hip + 4) & (np.abs(xx - mid) < (x1 - x0) * 0.28)
    if who == 'ryo' and cls['shirt'].any():
        w = max(2, int(bh * 0.004))
        contact = dilate(cls['shirt'], w) & jacket & torso_open & (~dilate(cls['hands'], 12))
    else:
        # opening: jacket pixels near a vertical gap or near torso skin / inner edge
        # use jacket pixels whose inward (toward midline) neighbor is not jacket
        x0, y0, x1, y1 = cls['bbox']
        mid = (x0 + x1) / 2.0
        xx = np.arange(W)[None, :]
        yy = np.arange(H)[:, None]
        chin, hip = cls['chin_y'], cls['hip']
        band = jacket & (yy > chin) & (yy < hip + 4)
        # neighbor toward center is not jacket and is shirt, skin, or clothes_leg / green/skirt / gap
        shift_l = np.zeros_like(jacket)
        shift_r = np.zeros_like(jacket)
        shift_l[:, :-1] = jacket[:, 1:]
        shift_r[:, 1:] = jacket[:, :-1]
        inner = band & np.where(xx < mid, ~shift_l, ~shift_r)
        opening_nb = cls['shirt'] | cls['skin'] | cls['green'] | cls['clothes_leg'] | (~cls['opaque'])
        # also pixels adjacent to a center gap
        contact = dilate(inner, w) & jacket & (yy > chin) & (yy < hip + 6)
        contact = contact | (dilate(opening_nb, 2) & jacket & (yy > chin) & (yy < hip) & (np.abs(xx - mid) < (x1 - x0) * 0.22))
    if not contact.any():
        return rgb
    # luma-preserving shift toward lining color
    L = luma(rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2])
    mid_c, sh, hi = pal['lining'], pal['lining_sh'], np.minimum(pal['lining'] * 1.15, 255)
    vals = L[contact]
    p8, p92 = np.percentile(vals, 8), np.percentile(vals, 92)
    t = np.clip((L - p8) / (p92 - p8 + 1e-6), 0, 1)
    col = np.where(
        t[..., None] <= 0.5,
        sh + (mid_c - sh) * (t / 0.5)[..., None],
        mid_c + (hi - mid_c) * ((t - 0.5) / 0.5)[..., None],
    )
    # blend only the inner contact, stronger at the actual edge
    edge = contact & ~erode(jacket, 1)
    blend = np.zeros((H, W), np.float32)
    blend[contact] = 0.45
    blend[edge] = 0.70
    # soften so the rim reads like official painted linework, not a vector stroke
    bl = Image.fromarray((blend * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    blend = np.array(bl).astype(np.float32) / 255.0
    contact = blend > 0.03
    rgb = rgb.copy()
    m = contact
    rgb[m] = rgb[m] * (1 - blend[m, None]) + col[m] * blend[m, None]
    return rgb


def fabric_column_samples(rgb, alpha, src_mask, hem, ink_cut=28, band=18):
    """For each column, a representative non-ink fabric color from just above the hem."""
    H, W = alpha.shape
    samples = np.zeros((W, 3), np.float32)
    have = np.zeros(W, dtype=bool)
    for x in range(W):
        hy = int(hem[x])
        if hy < 0:
            continue
        cols = []
        for y in range(hy, max(-1, hy - band - 1), -1):
            if src_mask[y, x] and alpha[y, x] > 16:
                pix = rgb[y, x]
                if 0.3 * pix[0] + 0.59 * pix[1] + 0.11 * pix[2] >= ink_cut:
                    cols.append(pix)
                if len(cols) >= 6:
                    break
        if cols:
            samples[x] = np.median(np.stack(cols, 0), 0)
            have[x] = True
    # fill missing from nearest
    if have.any():
        idx = np.where(have)[0]
        for x in range(W):
            if not have[x]:
                j = idx[np.argmin(np.abs(idx - x))]
                samples[x] = samples[j]
                have[x] = True
    return samples, have


def clone_flaps(canvas, official, cls, who, pal):
    """Two front coat panels hanging from the official jacket hem, fabric-cloned."""
    H, W = canvas.shape[:2]
    x0, y0, x1, y1 = cls['bbox']
    bh = y1 - y0 + 1
    jacket = cls['clothes_top'] & (~cls['shirt']) if who == 'ryo' else cls['clothes_top']
    blocked = cls['face'] | cls['hair'] | cls['hands'] | cls['shoes'] | cls['fire'] | cls['blade'] | cls['accessory']
    # do not paint over official jacket torso — only extend downward (tiny overlap for the join)
    hem = hem_profile(jacket)
    if not jacket.any() or not (hem >= 0).any():
        return canvas, np.zeros((H, W), dtype=bool)

    # body hem span: ignore sleeves (use torso_core hint)
    hem_y, c_left, c_right = pc.jacket_hem_span(jacket, cls.get('torso_core'), cls['bbox'])
    coat_w = max(8, c_right - c_left)
    shoes = cls['shoes']
    boot_top = int(np.where(shoes)[0].min()) if shoes.any() else y1 - int(bh * 0.12)
    # mid-shin, not the ankle
    coat_len = 0.62 if who == 'ryo' else 0.58
    new_hem = int(hem_y + (boot_top - hem_y) * coat_len)
    new_hem = max(hem_y + 8, min(new_hem, boot_top - 1))

    left_leg, right_leg = split_legs(cls, use_clothes=(who != 'aoi'))
    ll, lr = _smooth_valid(_profile_edges(left_leg)[0]), _smooth_valid(_profile_edges(left_leg)[1])
    rl, rr = _smooth_valid(_profile_edges(right_leg)[0]), _smooth_valid(_profile_edges(right_leg)[1])

    cx = (c_left + c_right) / 2.0
    # force an opening so panels stay at the sides
    gap = max(10, int(coat_w * (0.28 if who == 'aoi' else 0.16)))
    l_t0, l_t1 = c_left, int(cx - gap / 2.0)
    r_t0, r_t1 = int(cx + gap / 2.0), c_right

    def samp(prof, y):
        y = int(np.clip(y, 0, H - 1))
        if prof[y] >= 0:
            return float(prof[y])
        for d in range(1, 50):
            if y - d >= 0 and prof[y - d] >= 0:
                return float(prof[y - d])
            if y + d < H and prof[y + d] >= 0:
                return float(prof[y + d])
        return -1.0

    def flap_xs(side, y):
        t = np.clip((y - hem_y) / max(1, (new_hem - hem_y)), 0, 1)
        te = t * t * (3 - 2 * t)
        if side == 'left':
            t0, t1 = l_t0, l_t1
            lo, ro = samp(ll, y), samp(lr, y)
        else:
            t0, t1 = r_t0, r_t1
            lo, ro = samp(rl, y), samp(rr, y)
        tail_cx = (t0 + t1) / 2.0
        tail_w = max(6, t1 - t0)
        if t0 > t1:
            return None
        if lo < 0 or ro < 0 or ro <= lo:
            half = tail_w * (0.5 - 0.05 * te)
            a, b = tail_cx - half, tail_cx + half
        else:
            lw = ro - lo
            pull = 0.10 + 0.40 * te
            if side == 'left':
                outer = (1 - pull) * t0 + pull * (lo - 3)
                inner = (1 - pull) * t1 + pull * (lo + lw * 0.46)
                inner = min(inner, ro - 2)
                a, b = outer, inner
            else:
                outer = (1 - pull) * t1 + pull * (ro + 3)
                inner = (1 - pull) * t0 + pull * (ro - lw * 0.46)
                inner = max(inner, lo + 2)
                a, b = inner, outer
        # modest corner taper at the hem
        if t > 0.84:
            mid = (a + b) / 2.0
            half = (b - a) / 2.0 * (1.0 - 0.16 * (t - 0.84) / 0.16)
            a, b = mid - half, mid + half
        if b <= a:
            return None
        return a, b, t

    rgb = official[:, :, :3].astype(np.float32)
    alpha = official[:, :, 3]
    samples, have = fabric_column_samples(rgb, alpha, jacket, hem, ink_cut=26, band=max(10, int(bh * 0.04)))
    ink = pal['ink']
    lining, lining_sh = pal['lining'], pal['lining_sh']

    # Official jacket palette + grain (high-frequency residual of a clean patch)
    jpix = rgb[jacket & (alpha > 16)]
    jL = luma(jpix[:, 0], jpix[:, 1], jpix[:, 2]) if len(jpix) else np.array([40.0])
    coat_sh = pal['coat_sh'] if who == 'ryo' else pal['coat_sh']
    coat_mid = pal['coat'] if who == 'aoi' else pal['coat']
    coat_hi = pal['coat_hi']
    if len(jpix) > 20:
        coat_sh = np.median(jpix[jL <= np.percentile(jL, 20)], 0)
        coat_mid = np.median(jpix[(jL >= np.percentile(jL, 40)) & (jL <= np.percentile(jL, 60))], 0)
        coat_hi = np.median(jpix[jL >= np.percentile(jL, 80)], 0)
    # grain from a mid-torso jacket band (not the hem ink)
    grain = np.zeros((H, W, 3), np.float32)
    jy, jx = np.where(jacket & (alpha > 16) & (np.arange(H)[:, None] < hem_y - 4) & (np.arange(H)[:, None] > hem_y - int(bh * 0.22)))
    if len(jy) > 30:
        blur = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=2.2))
        residual = rgb - np.array(blur).astype(np.float32)
        grain = residual * 0.55

    out = canvas.copy()
    flap_l = np.zeros((H, W), dtype=bool)
    flap_r = np.zeros((H, W), dtype=bool)
    overlap = max(24, int(bh * 0.06))

    for side, dest in (('left', flap_l), ('right', flap_r)):
        for y in range(max(0, hem_y - overlap), min(H, new_hem + 1)):
            got = flap_xs(side, y)
            if not got:
                continue
            a, b, t = got
            xa, xb = int(np.floor(a)), int(np.ceil(b))
            xa, xb = max(0, xa), min(W - 1, xb)
            for x in range(xa, xb + 1):
                ch = int(hem[x]) if 0 <= x < W and hem[x] >= 0 else hem_y
                if y < ch - overlap:
                    continue
                if blocked[y, x] and (cls['face'][y, x] or cls['hair'][y, x] or cls['hands'][y, x]
                                       or cls['fire'][y, x] or cls['blade'][y, x] or cls['shoes'][y, x]):
                    continue
                dest[y, x] = True
        dest[blocked & (cls['face'] | cls['hair'] | cls['hands'] | cls['fire'] | cls['blade'] | cls['shoes'])] = False

    flap_mask = flap_l | flap_r
    # fill holes inside each flap so the cloth is solid
    flap_l = fill_small_holes(flap_l)
    flap_r = fill_small_holes(flap_r)
    flap_mask = flap_l | flap_r

    yy = np.arange(H)[:, None].astype(np.float32)
    xx = np.arange(W)[None, :].astype(np.float32)
    t = np.clip((yy - hem_y) / max(1, (new_hem - hem_y)), 0, 1)
    # 3-tone lighting: slightly brighter upper-left, darker toward the hem
    light = 0.50 + 0.18 * (1.0 - t) - 0.04 * np.clip((xx - (c_left + c_right) / 2.0) / max(1, coat_w), -1, 1)
    # inner-edge shadow
    for dest, inner_is_right in ((flap_l, True), (flap_r, False)):
        pass
    mid_t = 0.50
    col = np.where(
        light[..., None] > mid_t,
        coat_mid + (coat_hi - coat_mid) * ((light - mid_t) / (1 - mid_t))[..., None],
        coat_sh + (coat_mid - coat_sh) * (light / mid_t)[..., None],
    )
    col = col * (1.0 - 0.10 * t)[..., None]
    col = col + grain
    # inner lining (thin)
    lin_w = max(2, int(bh * 0.007))
    for dest, is_left in ((flap_l, True), (flap_r, False)):
        if not dest.any():
            continue
        # distance to the inner vertical edge of this flap
        inner_edge = np.zeros((H, W), dtype=bool)
        for y in range(H):
            xs = np.where(dest[y])[0]
            if len(xs) == 0:
                continue
            if is_left:
                inner_edge[y, xs[-1]-lin_w+1:xs[-1]+1] = True
            else:
                inner_edge[y, xs[0]:xs[0]+lin_w] = True
        inner_edge &= dest
        if inner_edge.any():
            lin = lining_sh + (lining - lining_sh) * 0.65
            # fade: stronger at the actual inner rim
            k = np.zeros((H, W), np.float32)
            k[inner_edge] = 0.70
            rim = dest & ~erode(dest, 1)
            if is_left:
                # right rim of left flap
                for y in range(H):
                    xs = np.where(dest[y])[0]
                    if len(xs):
                        k[y, xs[-1]] = 0.90
            else:
                for y in range(H):
                    xs = np.where(dest[y])[0]
                    if len(xs):
                        k[y, xs[0]] = 0.90
            m = inner_edge
            col[m] = col[m] * (1 - k[m, None]) + lin * k[m, None]
    # outline on outer edge and hem
    edge = flap_mask & ~erode(flap_mask, 1)
    hem_row = flap_mask & (yy >= new_hem - 1)
    if edge.any():
        col[edge] = ink * 0.50 + col[edge] * 0.50
    if hem_row.any():
        col[hem_row] = ink * 0.40 + col[hem_row] * 0.60

    # join: fade official jacket downward so there is no hard hem cut
    for x in range(W):
        if hem[x] < 0:
            continue
        ch = int(hem[x])
        src_y = None
        for sy in range(ch, max(-1, ch - overlap - 6), -1):
            if jacket[sy, x] and alpha[sy, x] > 16:
                pix = rgb[sy, x]
                if 0.3 * pix[0] + 0.59 * pix[1] + 0.11 * pix[2] >= 22:
                    src_y = sy
                    break
        if src_y is None:
            continue
        base = rgb[src_y, x]
        for y in range(max(0, ch - 2), min(H, ch + overlap + 1)):
            if not flap_mask[y, x]:
                continue
            tt = np.clip((y - ch) / max(1, overlap), 0, 1)
            tt = tt * tt * (3 - 2 * tt)
            col[y, x] = base * (1 - tt) + col[y, x] * tt

    m = flap_mask
    out[m, :3] = np.clip(col[m], 0, 255)
    out[m, 3] = 255

    # 1px AA fringe on new pixels only (not over official opaque keep)
    fringe = dilate(flap_mask, 1) & ~flap_mask & ~blocked
    if fringe.any():
        ys, xs = np.where(fringe)
        for y, x in zip(ys, xs):
            if official[y, x, 3] > 200:
                continue
            acc = np.zeros(3, np.float32)
            n = 0
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W and flap_mask[ny, nx]:
                    acc += out[ny, nx, :3]
                    n += 1
            if n:
                out[y, x, :3] = acc / n
                out[y, x, 3] = max(out[y, x, 3], 110)

    print(f'    flaps hem_y={hem_y} span={c_left}-{c_right} new_hem={new_hem} '
          f'boot_top={boot_top} px={int(flap_mask.sum())}', flush=True)
    return out, flap_mask


def continue_flaps(canvas, official, cls, who, pal):
    """Open coat front panels that CONTINUE the official jacket.

    Each row grows from the row above (max +-2px), starting at the official
    jacket hem, so there is no horizontal top edge. Pixels are mirrored from
    the official jacket above the hem (per column), so folds, grain, outline
    softness and cel tones are the official painter's.
    """
    H, W = canvas.shape[:2]
    x0, y0, x1, y1 = cls['bbox']
    bh = y1 - y0 + 1
    jacket = (cls['clothes_top'] & (~cls['shirt'])) if who == 'ryo' else cls['clothes_top']
    hard = cls['face'] | cls['hair'] | cls['hands'] | cls['fire'] | cls['blade'] | cls['shoes']
    src = canvas[:, :, :3].astype(np.float32)   # recolored canvas (Aoi white coat)
    alpha = canvas[:, :, 3]
    hem = hem_profile(jacket)
    if not jacket.any():
        return canvas, np.zeros((H, W), bool), np.zeros((H, W), bool)
    hem_y, c_left, c_right = pc.jacket_hem_span(jacket, cls.get('torso_core'), cls['bbox'])
    coat_w = max(8, c_right - c_left)
    shoes = cls['shoes']
    boot_top = int(np.where(shoes)[0].min()) if shoes.any() else y1 - int(bh * 0.12)
    coat_len = 0.62 if who == 'ryo' else 0.58
    new_hem = int(hem_y + (boot_top - hem_y) * coat_len)
    new_hem = max(hem_y + 8, min(new_hem, boot_top - 1))
    cx = (c_left + c_right) / 2.0
    gap = max(10, int(coat_w * (0.30 if who == 'aoi' else 0.18)))

    left_leg, right_leg = split_legs(cls, use_clothes=(who != 'aoi'))
    lle, lri = [_smooth_valid(v) for v in _profile_edges(left_leg)]
    rle, rri = [_smooth_valid(v) for v in _profile_edges(right_leg)]

    def near(prof, y):
        y = int(np.clip(y, 0, H - 1))
        for d in range(0, 60):
            for yy_ in (y - d, y + d):
                if 0 <= yy_ < H and prof[yy_] >= 0:
                    return float(prof[yy_])
        return -1.0

    # target span per side per row
    def target(side, y):
        t = np.clip((y - hem_y) / max(1, new_hem - hem_y), 0, 1)
        te = t * t * (3 - 2 * t)
        if side == 'L':
            t0, t1 = c_left, cx - gap / 2.0
            lo, ro = near(lle, y), near(lri, y)
            if lo >= 0 and ro > lo:
                outer = (1 - 0.45 * te) * t0 + 0.45 * te * (lo - 4)
                inner = min((1 - 0.45 * te) * t1 + 0.45 * te * (lo + (ro - lo) * 0.5), ro - 2)
            else:
                outer, inner = t0, t1
            a, b = outer, inner
        else:
            t0, t1 = cx + gap / 2.0, c_right
            lo, ro = near(rle, y), near(rri, y)
            if lo >= 0 and ro > lo:
                outer = (1 - 0.45 * te) * t1 + 0.45 * te * (ro + 4)
                inner = max((1 - 0.45 * te) * t0 + 0.45 * te * (ro - (ro - lo) * 0.5), lo + 2)
            else:
                outer, inner = t1, t0
            a, b = inner, outer
        # rounded hem corners
        if t > 0.86:
            m = (a + b) / 2.0
            h = (b - a) / 2.0 * (1.0 - 0.35 * ((t - 0.86) / 0.14) ** 2)
            a, b = m - h, m + h
        return int(round(a)), int(round(b))

    masks = {}
    for side in ('L', 'R'):
        m = np.zeros((H, W), bool)
        # seed row: official jacket pixels in this side's half at the hem
        half = (np.arange(W) < cx) if side == 'L' else (np.arange(W) >= cx)
        prev = np.zeros(W, bool)
        for y in range(hem_y - 6, hem_y + 1):
            prev |= jacket[y] & half
        if not prev.any():
            masks[side] = m
            continue
        for y in range(hem_y + 1, new_hem + 1):
            a, b = target(side, y)
            row_t = np.zeros(W, bool)
            row_t[max(0, a):min(W, b + 1)] = True
            # grow at most 2px per row from the previous row
            xs = np.where(prev)[0]
            lo_, hi_ = xs.min() - 2, xs.max() + 2
            grow = np.zeros(W, bool)
            grow[max(0, lo_):min(W, hi_ + 1)] = True
            row = row_t & grow
            # never shrink faster than 3px per row either (no stair cut)
            if not row.any():
                break
            m[y] = row
            prev = row
        # close the gap up to each column's own jacket bottom
        for x in np.where(m.any(axis=0))[0]:
            ytop = int(np.where(m[:, x])[0].min())
            yj = np.where(jacket[:ytop, x])[0]
            if len(yj) and ytop - yj.max() < int(bh * 0.12):
                m[yj.max() + 1:ytop, x] = True
        m &= ~jacket
        m &= ~hard
        masks[side] = m
    flap = masks['L'] | masks['R']
    flap = fill_small_holes(flap) & ~hard

    out = canvas.copy()
    col = np.zeros((H, W, 3), np.float32)
    ys, xs = np.where(flap)
    # per-column mirror source
    sr, sg, sb = src[:, :, 0], src[:, :, 1], src[:, :, 2]
    reddish = (sr > sg + 12) & (sr > sb + 8)
    good = jacket & (alpha > 16) & (luma(sr, sg, sb) >= (20 if who == 'ryo' else 120)) & ~reddish & ~dilate(cls['shirt'], 4)
    col_hem = np.full(W, -1)
    for x in range(W):
        cy = np.where(good[:, x] & (np.arange(H) <= hem_y + 4) & (np.arange(H) > hem_y - int(bh * 0.25)))[0]
        if len(cy) >= 4:
            col_hem[x] = cy.max()
    valid = np.where(col_hem >= 0)[0]
    if len(valid) == 0:
        return canvas, np.zeros((H, W), bool), np.zeros((H, W), bool)
    band = max(12, int(bh * 0.10))
    for y, x in zip(ys, xs):
        sx = x if col_hem[x] >= 0 else valid[np.argmin(np.abs(valid - x))]
        ch = col_hem[sx]
        d = y - ch
        k = d % (2 * band)
        k = k if k < band else 2 * band - k   # reflect back and forth
        sy = ch - 1 - k
        while sy >= 0 and not good[sy, sx]:
            sy -= 1
        if sy < 0:
            sy = ch
        col[y, x] = src[sy, sx]
    # gentle smoothing to hide mirror seams, then darken toward the hem
    blur = np.array(Image.fromarray(np.clip(col, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))).astype(np.float32)
    col = np.where(flap[..., None], col * 0.55 + blur * 0.45, col)
    yy = np.arange(H)[:, None].astype(np.float32)
    t = np.clip((yy - hem_y) / max(1, new_hem - hem_y), 0, 1)
    col = col * (1.0 - 0.10 * t)[..., None]

    # inner lining (thin, soft) on each panel's inner edge
    lin_w = max(2, int(bh * 0.005))
    lin = pal['lining_sh'] + (pal['lining'] - pal['lining_sh']) * 0.7
    k = np.zeros((H, W), np.float32)
    for side in ('L', 'R'):
        m = masks[side] & flap
        for y in np.unique(np.where(m)[0]):
            xr = np.where(m[y])[0]
            if side == 'L':
                k[y, max(xr[0], xr[-1] - lin_w + 1):xr[-1] + 1] = 0.75
            else:
                k[y, xr[0]:min(xr[-1], xr[0] + lin_w - 1) + 1] = 0.75
    k = np.array(Image.fromarray((k * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))).astype(np.float32) / 255.0
    k *= flap
    col = col * (1 - k[..., None]) + lin * k[..., None]

    # outline on the new outer edge + hem only (not where it meets the jacket)
    edge = flap & ~erode(flap, 1) & ~dilate(jacket, 2)
    ink = pal['ink']
    e = np.array(Image.fromarray((edge * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32) / 255.0
    e = np.clip(e * 1.4, 0, 0.75) * flap
    col = col * (1 - e[..., None]) + ink * e[..., None]

    out[flap, :3] = np.clip(col[flap], 0, 255).astype(np.uint8)
    out[flap, 3] = 255
    # AA fringe outside
    fr = dilate(flap, 1) & ~flap & ~hard & (out[:, :, 3] < 200)
    if fr.any():
        sm = np.array(Image.fromarray(out[:, :, :3]).filter(ImageFilter.BoxBlur(1)))
        out[fr, :3] = sm[fr]
        out[fr, 3] = np.maximum(out[fr, 3], 120)
    print(f'    flaps(continue) hem_y={hem_y} span={c_left}-{c_right} new_hem={new_hem} px={int(flap.sum())}', flush=True)
    return out, masks['L'], masks['R']


def clone_skirt(canvas, official, cls, pal):
    """Extend the (already recolored) official skirt straight down, fabric-cloned."""
    H, W = canvas.shape[:2]
    x0, y0, x1, y1 = cls['bbox']
    bh = y1 - y0 + 1
    skirt = cls['clothes_leg']
    blocked_hard = cls['face'] | cls['hair'] | cls['hands'] | cls['shoes'] | cls['fire'] | cls['blade']
    # scabbard stays on top later via restore; allow skirt to cover mid-leg
    if not skirt.any():
        return canvas, np.zeros((H, W), dtype=bool)
    hem = hem_profile(skirt)
    top = top_profile(skirt)
    shoes = cls['shoes']
    boot_top = int(np.where(shoes)[0].min()) if shoes.any() else y1 - int(bh * 0.12)
    # hem just above the boots, slightly scooped at the sides
    new_hem_mid = boot_top - max(2, int(bh * 0.012))

    left_leg, right_leg = split_legs(cls, use_clothes=False)
    ll, lr = _smooth_valid(_profile_edges(left_leg)[0]), _smooth_valid(_profile_edges(left_leg)[1])
    rl, rr = _smooth_valid(_profile_edges(right_leg)[0]), _smooth_valid(_profile_edges(right_leg)[1])

    rgb = canvas[:, :, :3].astype(np.float32)  # already recolored
    alpha = canvas[:, :, 3]
    samples, have = fabric_column_samples(rgb, alpha, skirt, hem, ink_cut=20, band=max(8, int(bh * 0.05)))
    ink = pal['ink']

    # official skirt x-range at its hem (do not flare into a trapezoid)
    valid = hem >= 0
    if not valid.any():
        return canvas, np.zeros((H, W), dtype=bool)
    sk_left = int(np.where(valid)[0].min())
    sk_right = int(np.where(valid)[0].max())
    hem_y = int(np.median(hem[valid]))

    out = canvas.copy()
    mask = np.zeros((H, W), dtype=bool)
    overlap = max(4, int(bh * 0.012))

    def samp(prof, y):
        y = int(np.clip(y, 0, H - 1))
        if prof[y] >= 0:
            return float(prof[y])
        for d in range(1, 40):
            if y - d >= 0 and prof[y - d] >= 0:
                return float(prof[y - d])
            if y + d < H and prof[y + d] >= 0:
                return float(prof[y + d])
        return -1.0

    for y in range(max(0, hem_y - overlap), min(H, new_hem_mid + 6)):
        t = np.clip((y - hem_y) / max(1, (new_hem_mid - hem_y)), 0, 1)
        # slight ease, almost straight hang (official width)
        # follow thighs only if they would poke out of the official skirt width
        lo = samp(ll, y)
        ro_l = samp(lr, y)
        lo_r = samp(rl, y)
        ro = samp(rr, y)
        left = sk_left
        right = sk_right
        if lo >= 0:
            left = min(left, int(lo) - 2)
        if ro >= 0:
            right = max(right, int(ro) + 2)
        # curved hem: sides slightly shorter
        mid = 0.5 * (left + right)
        half = 0.5 * (right - left)
        # do not grow more than a little past official width
        max_half = 0.5 * (sk_right - sk_left) + max(6, int(bh * 0.03))
        if half > max_half:
            left = int(mid - max_half)
            right = int(mid + max_half)
        for x in range(max(0, left), min(W, right + 1)):
            # side hem rise
            nx = abs((x - mid) / max(1, half))
            yb = new_hem_mid - int((1 - np.clip(1 - nx * nx, 0, 1)) * 0)  # flat-ish
            # slight drop in the center, 2-3px shorter at extreme sides
            yb = new_hem_mid - int(3 * max(0, nx - 0.7) / 0.3) if nx > 0.7 else new_hem_mid
            if y > yb:
                continue
            ch = int(hem[x]) if hem[x] >= 0 else hem_y
            if y < ch - overlap:
                continue
            if blocked_hard[y, x] and (cls['shoes'][y, x] or cls['blade'][y, x] or cls['fire'][y, x]
                                       or cls['face'][y, x] or cls['hair'][y, x] or cls['hands'][y, x]):
                continue
            if have[x]:
                col = samples[x].copy()
            else:
                # map into official skirt range
                sx = int(np.clip(sk_left + (x - left) / max(1, (right - left)) * (sk_right - sk_left), 0, W - 1))
                col = samples[sx].copy() if have[sx] else pal['pants']
            col = col * (1.0 - 0.10 * t)
            if x <= left + 1 or x >= right - 1 or y >= yb - 1:
                col = ink * 0.50 + col * 0.50
            if y <= ch + overlap and hem[x] >= 0:
                sy = int(hem[x])
                if 0 <= sy < H and alpha[sy, x] > 16 and skirt[sy, x]:
                    pix = rgb[sy, x]
                    if 0.3 * pix[0] + 0.59 * pix[1] + 0.11 * pix[2] >= 18:
                        tt = np.clip((y - sy) / max(1, overlap), 0, 1)
                        tt = tt * tt * (3 - 2 * tt)
                        col = pix * (1 - tt) + col * tt
            out[y, x, :3] = np.clip(col, 0, 255)
            out[y, x, 3] = 255
            mask[y, x] = True

    fringe = dilate(mask, 1) & ~mask & ~blocked_hard & (out[:, :, 3] < 200)
    if fringe.any():
        ys, xs = np.where(fringe)
        for y, x in zip(ys, xs):
            acc = np.zeros(3, np.float32)
            n = 0
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W and mask[ny, nx]:
                    acc += out[ny, nx, :3]
                    n += 1
            if n:
                out[y, x, :3] = acc / n
                out[y, x, 3] = max(out[y, x, 3], 110)

    print(f'    skirt hem_y={hem_y} span={sk_left}-{sk_right} new_hem={new_hem_mid} px={int(mask.sum())}', flush=True)
    return out, mask


def paint_hachimaki(canvas, official, cls, pal):
    """Soft white forehead band with a red sun. Hair spikes remain over the top edge."""
    H, W = canvas.shape[:2]
    face, hair = cls['face'], cls['hair']
    if not face.any() or not hair.any():
        return canvas, np.zeros((H, W), dtype=bool)
    fys, fxs = np.where(face)
    fy0, fy1 = int(fys.min()), int(fys.max())
    fx0, fx1 = int(fxs.min()), int(fxs.max())
    fh, fw = max(8, fy1 - fy0 + 1), max(8, fx1 - fx0 + 1)
    cx = 0.5 * (fx0 + fx1)
    # band sits at the hairline, across the forehead
    # sit in the bangs, above the visible face / eyes
    y_mid = fy0 - int(fh * 0.10)
    band_h = max(5, int(fh * 0.18))
    x_lo = int(cx - fw * 0.68)
    x_hi = int(cx + fw * 0.68)
    yy = np.arange(H)[:, None].astype(np.float32)
    xx = np.arange(W)[None, :].astype(np.float32)
    # slight downward curve at the sides
    curve = y_mid + ((xx - cx) / max(1, fw * 0.72)) ** 2 * (band_h * 0.18)
    dist = np.abs(yy - curve)
    core = (dist <= band_h * 0.42) & (xx >= x_lo) & (xx <= x_hi)
    soft = (dist <= band_h * 0.58) & (xx >= x_lo - 2) & (xx <= x_hi + 2)
    # only on official hair / a sliver of upper face forehead (not eyes)
    # never paint the face (eyes / eyebrows). Hair only, at or above the hairline.
    paintable = hair & (yy <= fy0 + 4) & ~cls['hands'] & ~cls['fire'] & ~face
    core = core & paintable
    soft = soft & paintable
    if not soft.any():
        return canvas, np.zeros((H, W), dtype=bool)

    out = canvas.copy()
    L = luma(official[:, :, 0].astype(np.float32), official[:, :, 1].astype(np.float32), official[:, :, 2].astype(np.float32))
    mid, sh, hi = pal['band'], pal['band_sh'], np.array([255, 251, 244], np.float32)
    # preserve a hint of the underlying shading
    t = np.clip((L - 20) / 80.0, 0, 1)
    col = np.where(
        t[..., None] <= 0.5,
        sh + (mid - sh) * (t / 0.5)[..., None],
        mid + (hi - mid) * ((t - 0.5) / 0.5)[..., None],
    )
    # fade at the ends and edges
    end = np.clip(np.minimum(xx - x_lo, x_hi - xx) / max(3, fw * 0.08), 0, 1)
    edge = np.clip(1.0 - (dist / (band_h * 0.58)), 0, 1)
    alpha_b = (end * edge) ** 1.1
    alpha_b = np.where(core, np.maximum(alpha_b, 0.85), alpha_b * 0.85)
    m = soft
    a = alpha_b[m, None]
    out[m, :3] = np.clip(out[m, :3].astype(np.float32) * (1 - a) + col[m] * a, 0, 255)
    # red sun at the center of the band
    rdot = pal['band_dot']
    rr = max(2, int(band_h * 0.38))
    sun = ((xx - cx) ** 2 + (yy - y_mid) ** 2) <= rr * rr
    sun = sun & soft
    if sun.any():
        out[sun, :3] = np.clip(rdot * 0.85 + out[sun, :3].astype(np.float32) * 0.15, 0, 255)
    # restore official hair spikes that hang over the top of the band
    top_edge = soft & (yy < curve - band_h * 0.15) & hair
    # also keep very dark isolated spike pixels along the upper rim
    if top_edge.any():
        # only a light restore so the band still reads
        blend = 0.65
        out[top_edge, :3] = out[top_edge, :3].astype(np.float32) * (1 - blend) + official[top_edge, :3].astype(np.float32) * blend
    print(f'    hachimaki y={y_mid} h={band_h} x={x_lo}-{x_hi} px={int(soft.sum())}', flush=True)
    return out, soft


def draw_glyphs_on_flaps(canvas, flap_mask, who, pal, cls):
    """Paint 天/下 (Ryo) or 天上/天下 (Aoi) on the lower third of each front flap."""
    if not flap_mask.any():
        return canvas
    H, W = canvas.shape[:2]
    ys, xs = np.where(flap_mask)
    if len(xs) == 0:
        return canvas
    mid = 0.5 * (cls['bbox'][0] + cls['bbox'][2])
    left = flap_mask & (np.arange(W)[None, :] < mid)
    right = flap_mask & (np.arange(W)[None, :] >= mid)
    out = canvas.copy()
    emb = pal['emb']
    ink = pal['ink']

    def strokes_for(names, box):
        x0, y0, x1, y1 = box
        bw, bh = max(4, x1 - x0), max(4, y1 - y0)
        n = len(names)
        cell_h = bh / n
        im = Image.new('L', (W, H), 0)
        dr = ImageDraw.Draw(im)
        for i, name in enumerate(names):
            segs = GLY[name]
            cy0 = y0 + i * cell_h
            for seg in segs:
                pts = []
                for k in range(0, len(seg), 2):
                    px = x0 + seg[k] / 10.0 * bw
                    py = cy0 + seg[k + 1] / 10.0 * cell_h
                    pts.append((px, py))
                width = max(3, int(min(bw, cell_h) * 0.15))
                if len(pts) >= 2:
                    dr.line(pts, fill=255, width=width, joint='curve')
                    for p in pts:
                        r = max(1, width // 2)
                        dr.ellipse((p[0] - r, p[1] - r, p[0] + r, p[1] + r), fill=255)
        return np.array(im) > 40

    def box_of(mask):
        if not mask.any():
            return None
        # lower third of this flap
        yys, xxs = np.where(mask)
        y_lo, y_hi = int(np.percentile(yys, 58)), int(np.percentile(yys, 92))
        band = mask & (np.arange(H)[:, None] >= y_lo) & (np.arange(H)[:, None] <= y_hi)
        if not band.any():
            return None
        bys, bxs = np.where(band)
        # inset so the glyph sits on the cloth, not the lining edge
        bx0, bx1 = int(np.percentile(bxs, 18)), int(np.percentile(bxs, 82))
        by0, by1 = int(np.percentile(bys, 10)), int(np.percentile(bys, 90))
        if bx1 - bx0 < 6 or by1 - by0 < 8:
            return None
        return (bx0, by0, bx1, by1)

    if who == 'ryo':
        pairs = [(left, ['ten']), (right, ['ge'])]
    else:
        pairs = [(left, ['ten', 'jo']), (right, ['ten', 'ge'])]
    glyph = np.zeros((H, W), dtype=bool)
    for mask, names in pairs:
        box = box_of(mask)
        if not box:
            continue
        glyph |= strokes_for(names, box)
        print(f'    glyph {names} box={box}', flush=True)
    glyph = glyph & erode(flap_mask, 2)
    if glyph.any():
        # soft embroidered thread, same edge softness as the official painting
        g = np.array(Image.fromarray((glyph * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))).astype(np.float32) / 255.0
        g = np.clip(g * 1.25, 0, 0.92) * flap_mask
        base = out[:, :, :3].astype(np.float32)
        out[:, :, :3] = np.clip(base * (1 - g[..., None]) + emb * 0.92 * g[..., None], 0, 255).astype(np.uint8)
    return out


def leftover_school(arr, who, cls):
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    al = arr[:, :, 3]
    L = luma(r.astype(np.float32), g.astype(np.float32), b.astype(np.float32))
    opaque = al > 20
    keep = cls['face'] | cls['hair'] | cls['hands'] | cls['shoes'] | cls['fire'] | cls['blade'] | cls['accessory']
    if who == 'ryo':
        bad = opaque & (~keep) & (~cls['fire']) & (r > 90) & (r > g + 40) & (r > b + 30) & (g < 85)
    else:
        bad = opaque & (~keep) & (~cls['blade']) & (g > r + 6) & (g >= b - 8) & (L < 140) & (L > 18)
    return bad


def inpaint_one(src, who, pose, debug=False):
    im = load_working(REF / src)
    official = np.array(im)
    raw_cls = pc.classify(official, who)
    cls = repair_masks(official, who, raw_cls)
    pal = PAL[who]
    print(f'  face {cls["face"].sum()} hair {cls["hair"].sum()} shirt {cls["shirt"].sum()} '
          f'green {cls["green"].sum()} top {cls["clothes_top"].sum()} leg {cls["clothes_leg"].sum()} '
          f'hands {cls["hands"].sum()}', flush=True)
    if debug:
        DEBUG.mkdir(parents=True, exist_ok=True)
        vis_masks(official, cls, DEBUG / f'dbg_{who}_{pose}.png')

    out = official.copy()
    rgb = out[:, :, :3].astype(np.float32)

    if who == 'ryo':
        if cls['shirt'].any():
            rgb = recolor_luma(
                rgb, cls['shirt'],
                pal['sarashi'], pal['sarashi_sh'], pal['sarashi_hi'], pal['sarashi_sh'],
                lift=0.16, contrast=0.70, ink_cut=0,
            )
            # subtle wrap lines: modulate luma in horizontal bands, official-soft
            H, W = rgb.shape[:2]
            yy = np.arange(H)[:, None]
            period = max(5, int((cls['bbox'][3] - cls['bbox'][1]) * 0.018))
            wave = 0.5 + 0.5 * np.cos(yy / period * 2 * np.pi)
            shade = (0.93 + 0.07 * wave)  # (H,1)
            m = cls['shirt']
            rgb = np.where(m[..., None], np.clip(rgb * shade[..., None], 0, 255), rgb)
        # leave official jacket / pants pixels (already charcoal). only lining.
        rgb = add_inner_lining(rgb, cls, who, pal)
    else:
        top = cls['clothes_top']
        if top.any():
            rgb = recolor_luma(
                rgb, top, pal['coat'], pal['coat_sh'], pal['coat_hi'], pal['ink'],
                lift=0.18, contrast=0.72, ink_cut=28,
            )
        if cls['clothes_leg'].any():
            rgb = recolor_luma(
                rgb, cls['clothes_leg'], pal['pants'], pal['pants_sh'], pal['pants_hi'], pal['ink'],
                lift=0.0, contrast=1.0, ink_cut=22,
            )
        rgb = add_inner_lining(rgb, cls, who, pal)

    out[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)

    # restore keep (face/hair/hands/shoes/fx) after recolor in case masks leaked
    keep = cls['face'] | cls['hair'] | cls['hands'] | cls['shoes'] | cls['fire'] | cls['blade'] | cls['accessory']
    out[keep] = official[keep]

    out, flap_l, flap_r = continue_flaps(out, official, cls, who, pal)
    flap_mask = flap_l | flap_r
    # Ryo flaps clone official jacket; Aoi flaps should clone the recolored white coat
    if who == 'aoi':
        # re-clone from already-recolored canvas: already done by passing `out` above
        out, skirt_mask = clone_skirt(out, official, cls, pal)
    else:
        skirt_mask = np.zeros(out.shape[:2], dtype=bool)

    # flaps / skirt may have covered keep pixels — restore
    out[keep] = official[keep]

    # save masks + glyph-free plate for the masked img2img pass (sd_inpaint.py)
    (OUT / 'masks').mkdir(parents=True, exist_ok=True)
    Image.fromarray(out).save(OUT / 'masks' / f'{who}_{pose}_plate.png')
    np.savez_compressed(
        OUT / 'masks' / f'{who}_{pose}.npz',
        flap_l=flap_l, flap_r=flap_r, skirt=skirt_mask, shirt=cls['shirt'],
        jacket=cls['clothes_top'], legs=cls['clothes_leg'], keep=keep,
        face=cls['face'], hair=cls['hair'], hands=cls['hands'], shoes=cls['shoes'],
        fire=cls['fire'], blade=cls['blade'], official=official,
        bbox=np.array(cls['bbox']), chin=cls['chin_y'], hip=cls['hip'],
    )
    out = draw_glyphs_on_flaps(out, flap_mask, who, pal, cls)
    if who == 'ryo':
        out, _ = paint_hachimaki(out, official, cls, pal)
        # restore face and FX again (hachimaki should not cover eyes / fire)
        out[cls['face'] & ~(cls['hair'])] = official[cls['face'] & ~(cls['hair'])]
        out[cls['hands'] | cls['shoes'] | cls['fire'] | cls['blade']] = official[cls['hands'] | cls['shoes'] | cls['fire'] | cls['blade']]

    bad = leftover_school(out, who, cls)
    print(f'  leftover_school {int(bad.sum())}', flush=True)
    # holes inside official body
    holes = (official[:, :, 3] > 20) & (out[:, :, 3] <= 16)
    print(f'  holes {int(holes.sum())}', flush=True)
    return Image.fromarray(out), cls


def compose_draft(baked, dest):
    """Compose the 8-cell preview to dest without touching the quality gate file."""
    from bake_first import compose
    gate = Path('/workspace/fff-testenv/out/v6568/review_cardsets/first_set_preview.png')
    stash = Path('/tmp/GATE_first_set_preview.png')
    stash.write_bytes(gate.read_bytes())
    try:
        path = compose(baked)
        data = Path(path).read_bytes()
        dest.write_bytes(data)
    finally:
        gate.write_bytes(stash.read_bytes())
    h = __import__('hashlib').md5(gate.read_bytes()).hexdigest()
    assert h.startswith('a7814a4e8c73'), h
    return dest


def main():
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    ap.add_argument('--debug', action='store_true')
    ap.add_argument('--compose', action='store_true')
    args = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    baked = {}
    for who, pose, src in POSES:
        key = f'{who}_{pose}'
        if args.only and args.only not in key and args.only not in src:
            continue
        print('inpainting', key, 'from', src, flush=True)
        im, cls = inpaint_one(src, who, pose, debug=True)
        dest = OUT / f'{key}.png'
        im.save(dest)
        baked[key] = im
        print('  wrote', dest, im.size, flush=True)
    if args.compose and len(baked) == 8:
        compose_draft(baked, Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/draft_inpaint_v2.png'))
        print('draft preview written (gate untouched)')


if __name__ == '__main__':
    main()
