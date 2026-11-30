#!/usr/bin/env python3
"""Post-process yankii full-figure takes: compact haymaker fire, clean Aoi glyphs,
cel soften, then overlay-check against official poses.

Writes processed RGBA cutouts to review_cardsets/repaint/cut_proc/.
"""
from __future__ import annotations

from pathlib import Path
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageFont, ImageChops

RAW = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/raw')
REF = Path('/workspace/fff-testenv/out/v6568/review_cardsets/ref')
PREF = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/ref')
CUTP = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/cut_proc')
CMP = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/cmp')
OUT = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint')

# chosen takes (pre-post)
TAKES = {
    'ryo_idle': 'ryo_idle_v7.jpg',
    'ryo_jab': 'ryo_jab_v4.jpg',
    'ryo_haymaker': 'ryo_haymaker_v5.jpg',
    'ryo_fff': 'ryo_fff_v3_cel.jpg',
    'aoi_idle': 'aoi_idle_v7.jpg',
    'aoi_slash': 'aoi_slash_v2.jpg',
    'aoi_rising': 'aoi_rising_v1.jpg',
    'aoi_hpc': 'aoi_hpc_v1.jpg',
}

OFFICIAL = {
    'ryo_idle': 'ryo_plain_fig.webp',
    'ryo_jab': 'ryo_jab_f4.png',
    'ryo_haymaker': 'ryo_haymaker_f4_x4.png',
    'ryo_fff': 'fff_charge.webp',
    'aoi_idle': 'aoi_blade_fig.webp',
    'aoi_slash': 'aoi_slash_f4_sm.png',
    'aoi_rising': 'aoi_rising_f5_sm.png',
    'aoi_hpc': 'aoi_flurry_f5_sm.png',
}


def cutout(im: Image.Image, tol: int = 28) -> Image.Image:
    rgb = im.convert('RGB')
    a = np.array(rgb)
    H, W = a.shape[:2]
    corners = [tuple(a[2, 2]), tuple(a[2, W - 3]), tuple(a[H - 3, 2]), tuple(a[H - 3, W - 3])]
    bg = np.median(np.array(corners, np.float32), axis=0)
    dist = np.linalg.norm(a.astype(np.float32) - bg, axis=2)
    near = dist <= tol
    near |= (dist <= tol + 12) & (a[:, :, 0] > 160) & (a[:, :, 1] > 160) & (a[:, :, 2] > 160)
    walk = near.copy()
    seen = np.zeros((H, W), dtype=bool)
    q = deque()
    for y, x in ((0, 0), (0, W - 1), (H - 1, 0), (H - 1, W - 1), (0, W // 2), (H - 1, W // 2)):
        if walk[y, x] and not seen[y, x]:
            seen[y, x] = True
            q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and walk[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                q.append((ny, nx))
    out = np.zeros((H, W, 4), np.uint8)
    out[:, :, :3] = a
    out[:, :, 3] = np.where(seen, 0, 255)
    p = np.pad(seen, 1, constant_values=False)
    border = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    fringe = border & (~seen)
    if fringe.any():
        fade = np.clip((dist - (tol - 8)) / 20.0, 0, 1)
        out[fringe, 3] = (fade[fringe] * 255).astype(np.uint8)
        out[seen, 3] = 0
    return Image.fromarray(out)


def fire_mask(rgb, alpha=None):
    r, g, b = rgb[:, :, 0].astype(np.int16), rgb[:, :, 1].astype(np.int16), rgb[:, :, 2].astype(np.int16)
    m = (r > 170) & (g > 50) & (r > b + 25) & (r > g - 20)
    if alpha is not None:
        m &= alpha > 20
    return m


def compact_haymaker_fire(cut: Image.Image) -> Image.Image:
    """Trim only the tallest flame tips near the punching fist. Do not touch the coat lining."""
    a = np.array(cut.convert('RGBA'))
    H, W = a.shape[:2]
    rgb, al = a[:, :, :3], a[:, :, 3]
    ys, xs = np.where(al > 20)
    if not len(xs):
        return cut
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    fh, fw = y1 - y0, x1 - x0
    # punching fist lives in the upper-left of the figure (official and v4)
    zone = np.zeros((H, W), bool)
    zone[y0:y0 + int(0.48 * fh), x0:x0 + int(0.55 * fw)] = True
    r, g, b = rgb[:, :, 0].astype(int), rgb[:, :, 1].astype(int), rgb[:, :, 2].astype(int)
    # bright fire only (lining is darker orange)
    fire = zone & (al > 20) & (r > 200) & (g > 90) & (r > b + 40) & ((r.astype(int) + g) > 320)
    if fire.sum() < 80:
        print('  haymaker: no bright fist-fire in zone, leaving as-is', int(fire.sum()))
        return cut
    fys, fxs = np.where(fire)
    # fist: skin in the same zone, overlapping the lower part of the fire
    skin = zone & (al > 20) & (r > 140) & (g > 80) & (g < 200) & (b < 160) & (r > b + 20) & (r > g + 5) & (~fire)
    if skin.sum() >= 20:
        sy, sx = np.where(skin)
        cx, cy = int(sx.mean()), int(sy.mean())
    else:
        cx, cy = int(fxs.mean()), int(fys.max() - (fys.max() - fys.min()) * 0.25)
    print('  haymaker: fist', cx, cy, 'nfire', int(fire.sum()), 'span', int(fys.max()-fys.min()))
    # fade fire that sticks more than 0.10*fh above the fist
    limit = cy - int(0.10 * fh)
    rows = np.arange(H)[:, None]
    tips = fire & (rows < limit)
    if tips.any():
        denom = max(8, int(0.06 * fh))
        fade_amt = np.clip((limit - np.arange(H)) / denom, 0, 1)
        fa = a[:, :, 3].astype(np.float32)
        ty, tx = np.where(tips)
        fa[ty, tx] = fa[ty, tx] * (1.0 - 0.85 * fade_amt[ty])
        a[:, :, 3] = fa.astype(np.uint8)
        print('  haymaker: faded tips', int(tips.sum()))
    return Image.fromarray(a)



def inpaint_mask(a: np.ndarray, mask: np.ndarray, radius: int = 6) -> np.ndarray:
    """Replace masked pixels with a local median of nearby unmasked opaque pixels."""
    H, W = mask.shape
    ys, xs = np.where(mask)
    out = a.copy()
    for y, x in zip(ys, xs):
        y0, y1 = max(0, y - radius), min(H, y + radius + 1)
        x0, x1 = max(0, x - radius), min(W, x + radius + 1)
        patch = a[y0:y1, x0:x1]
        m = mask[y0:y1, x0:x1]
        ok = (~m) & (patch[:, :, 3] > 180)
        if ok.sum() < 6:
            # widen
            continue
        med = np.median(patch[ok], axis=0)
        out[y, x] = med
    # second pass for leftovers
    left = mask & (np.any(out != a, axis=2) == False)  # noqa: E712
    # simpler: if still original and masked, average neighbors already filled
    ys, xs = np.where(mask)
    for y, x in zip(ys, xs):
        y0, y1 = max(0, y - radius), min(H, y + radius + 1)
        x0, x1 = max(0, x - radius), min(W, x + radius + 1)
        patch = out[y0:y1, x0:x1]
        m = mask[y0:y1, x0:x1]
        ok = (~m) & (patch[:, :, 3] > 180)
        if ok.sum() >= 4:
            out[y, x] = np.median(patch[ok], axis=0)
    return out


def cyan_glyph_mask(a: np.ndarray, region=None, on_white=True) -> np.ndarray:
    """Find dark-cyan painted glyphs on a light coat."""
    H, W = a.shape[:2]
    r, g, b, al = a[:, :, 0].astype(int), a[:, :, 1].astype(int), a[:, :, 2].astype(int), a[:, :, 3]
    # cyan/teal ink: B and G high relative to R, not too bright (not lining highlight)
    cyan = (al > 20) & (b > r + 15) & (g > r + 5) & (b > 80) & (b < 200) & (r < 160)
    # restrict to light neighborhood (glyphs sit on white cloth)
    if on_white:
        # local white? use the pixel being somewhat isolated — we'll also require
        # nearby white coat
        white = (al > 20) & (r > 180) & (g > 180) & (b > 180) & (np.abs(r - g) < 30)
        # dilate white a bit
        from numpy.lib.stride_tricks import sliding_window_view
        # simpler dilate
        pad = np.pad(white, 3, constant_values=False)
        near_w = np.zeros_like(white)
        for dy in range(7):
            for dx in range(7):
                near_w |= pad[dy:dy + H, dx:dx + W]
        cyan &= near_w
    if region is not None:
        y0, y1, x0, x1 = region
        m = np.zeros_like(cyan)
        m[y0:y1, x0:x1] = cyan[y0:y1, x0:x1]
        return m
    return cyan


def font_jp(size: int, bold=True):
    if bold:
        return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', size, index=0)
    return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', size, index=0)


def paint_glyphs_vertical(im: Image.Image, text: str, cx: int, cy: int, angle: float,
                          color=(50, 130, 150, 255), size: int = 42) -> Image.Image:
    """Paint a vertical stack of kanji centered at (cx,cy), rotated by angle degrees."""
    f = font_jp(size, True)
    # render each character stacked
    chs = list(text)
    # measure
    tmp = Image.new('RGBA', (size * 3, size * (len(chs) + 1) + 8), (0, 0, 0, 0))
    d = ImageDraw.Draw(tmp)
    y = 4
    widths = []
    for ch in chs:
        bb = d.textbbox((0, 0), ch, font=f)
        w, h = bb[2] - bb[0], bb[3] - bb[1]
        widths.append(w)
        x = (tmp.width - w) // 2
        d.text((x, y), ch, font=f, fill=color)
        y += size + 2
    tmp = tmp.crop(tmp.getbbox()) if tmp.getbbox() else tmp
    rot = tmp.rotate(angle, expand=True, resample=Image.Resampling.BICUBIC)
    x = cx - rot.width // 2
    y = cy - rot.height // 2
    out = im.convert('RGBA')
    out.alpha_composite(rot, (x, y))
    return out


def fix_aoi_lettering(cut: Image.Image, key: str) -> Image.Image:
    """Wipe garbled / extra chest glyphs and paint clean 天上 / 天下 on the flaps."""
    a = np.array(cut.convert('RGBA'))
    H, W = a.shape[:2]
    al = a[:, :, 3]
    ys, xs = np.where(al > 20)
    if not len(xs):
        return cut
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    fh, fw = y1 - y0, x1 - x0

    # chest band: roughly 28–52% down the figure, middle 50% of width — wipe cyan glyphs there
    chest = (int(y0 + 0.22 * fh), int(y0 + 0.52 * fh), int(x0 + 0.22 * fw), int(x0 + 0.78 * fw))
    # also a slightly higher lapel zone
    mask_chest = cyan_glyph_mask(a, chest, on_white=True)
    # flap zones we'll REPAINT, so wipe existing cyan ink there too then write clean glyphs
    # left flap: lower-left of figure; right flap: lower-right
    left_flap = (int(y0 + 0.52 * fh), int(y0 + 0.88 * fh), int(x0 + 0.00 * fw), int(x0 + 0.38 * fw))
    right_flap = (int(y0 + 0.48 * fh), int(y0 + 0.88 * fh), int(x0 + 0.62 * fw), int(x1 + 4))
    mask_left = cyan_glyph_mask(a, left_flap, on_white=True)
    mask_right = cyan_glyph_mask(a, right_flap, on_white=True)
    # HPC may not have a visible right-flap glyph
    wipe = mask_chest | mask_left | mask_right
    # grow wipe a little so leftover strokes go
    print(f'  {key}: chest glyphs {int(mask_chest.sum())} left-flap {int(mask_left.sum())} right-flap {int(mask_right.sum())}')
    if wipe.any():
        # dilate 2px
        p = np.pad(wipe, 2, constant_values=False)
        dil = np.zeros_like(wipe)
        for dy in range(5):
            for dx in range(5):
                dil |= p[dy:dy + H, dx:dx + W]
        a = inpaint_mask(a, dil, radius=7)
    im = Image.fromarray(a)

    # flap glyph anchors — slightly inward of each flap's white panel
    # estimate by finding white coat pixels in each flap region after wipe
    def flap_center(region, fallback):
        y0r, y1r, x0r, x1r = region
        sub = np.array(im)[y0r:y1r, x0r:x1r]
        if sub.size == 0:
            return fallback
        r, g, b, al = sub[:, :, 0], sub[:, :, 1], sub[:, :, 2], sub[:, :, 3]
        white = (al > 200) & (r > 190) & (g > 190) & (b > 190)
        if white.sum() < 40:
            return fallback
        yy, xx = np.where(white)
        return (x0r + int(np.median(xx)), y0r + int(np.median(yy)))

    # angles: flaps flare outward — left flap tilts clockwise (negative? ),
    # looking at slash: left flap tilts ~20-30 deg (top toward center), right similar opposite
    # idle/hpc: flaps nearly vertical, slight outward flare (~8-15 deg)
    if key == 'aoi_slash':
        lang, rang = 28, -22
        lsz = rsz = 40
    elif key == 'aoi_rising':
        lang, rang = 24, -18
        lsz = rsz = 42
    elif key == 'aoi_idle':
        lang, rang = 8, -6
        lsz = rsz = 44
    else:  # hpc
        lang, rang = 10, -8
        lsz = rsz = 40

    lc = flap_center(left_flap, (x0 + int(0.18 * fw), y0 + int(0.72 * fh)))
    rc = flap_center(right_flap, (x0 + int(0.84 * fw), y0 + int(0.70 * fh)))
    # nudge a bit toward the panel middle vertically already from median
    cyan = (48, 122, 145, 235)
    im = paint_glyphs_vertical(im, '天上', lc[0], lc[1], lang, cyan, lsz)
    # right flap may be hidden on hpc — only paint if there is a decent white panel
    a2 = np.array(im)
    y0r, y1r, x0r, x1r = right_flap
    sub = a2[y0r:y1r, x0r:x1r]
    r, g, b, al = sub[:, :, 0], sub[:, :, 1], sub[:, :, 2], sub[:, :, 3]
    white = (al > 200) & (r > 190) & (g > 190) & (b > 190)
    if white.sum() > 800 or key != 'aoi_hpc':
        im = paint_glyphs_vertical(im, '天下', rc[0], rc[1], rang, cyan, rsz)
    else:
        print('  hpc: skip right-flap glyph, little white panel')
    print(f'  {key}: glyphs at L{lc} ang{lang} R{rc} ang{rang}')
    return im


def cel_soften(cut: Image.Image, working_h: int = 560) -> Image.Image:
    """Light downscale so the take reads with official 300px card art.

    Do not median-filter or heavy-blur: that smears eyes and the hachimaki.
    """
    bb = cut.getbbox() or (0, 0, cut.width, cut.height)
    crop = cut.crop(bb)
    sc = working_h / crop.height
    nw, nh = max(1, int(crop.width * sc)), working_h
    small = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    rgb = small.convert('RGB')
    rgb = ImageEnhance.Color(rgb).enhance(0.92)
    # very slight soften of high-frequency line noise only
    blur = rgb.filter(ImageFilter.GaussianBlur(radius=0.35))
    rgb = Image.blend(rgb, blur, 0.35)
    out = Image.new('RGBA', small.size)
    out.paste(rgb, (0, 0))
    out.putalpha(small.split()[-1])
    master = out.resize((nw * 2, nh * 2), Image.Resampling.LANCZOS)
    return master


def landmarks(cut: Image.Image):
    """Return head, left-foot, right-foot, and a fist-ish point in bbox-normalized coords,
    plus pixel positions on the cropped figure."""
    a = np.array(cut.convert('RGBA'))
    al = a[:, :, 3]
    ys, xs = np.where(al > 20)
    if not len(xs):
        return None
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    fh, fw = max(1, y1 - y0), max(1, x1 - x0)
    # head: opaque centroid of the top 22% of the figure
    head_band = (ys >= y0) & (ys <= y0 + int(0.22 * fh))
    hx, hy = int(xs[head_band].mean()), int(ys[head_band].mean())
    # feet: bottom 8% — leftmost and rightmost opaque
    foot_band = ys >= y1 - int(0.08 * fh)
    fxs, fys = xs[foot_band], ys[foot_band]
    # left foot = leftmost cluster, right = rightmost
    lx, ly = int(fxs.min() + 8), int(fys[fxs.argmin()])
    rx, ry = int(fxs.max() - 8), int(fys[fxs.argmax()])
    # fist heuristic: skin-colored blob not in the head band
    r, g, b = a[:, :, 0].astype(int), a[:, :, 1].astype(int), a[:, :, 2].astype(int)
    skin = (al > 20) & (r > 140) & (g > 80) & (g < 200) & (b < 160) & (r > b + 20) & (r > g + 5)
    skin[y0:y0 + int(0.28 * fh), :] = False  # drop face
    # also drop if too low (legs)
    skin[y0 + int(0.72 * fh):, :] = False
    fist = None
    if skin.any():
        # pick the skin centroid of the most extreme (left or right or forward) blob
        sy, sx = np.where(skin)
        # use the blob farthest from body center
        cx, cy = x0 + fw / 2, y0 + fh * 0.4
        d = (sx - cx) ** 2 + (sy - cy) ** 2
        i = int(np.argmax(d))
        fist = (int(sx[i]), int(sy[i]))
    def norm(x, y):
        return ((x - x0) / fw, (y - y0) / fh)
    return {
        'bbox': (x0, y0, x1, y1),
        'fh': fh, 'fw': fw,
        'head': (hx, hy), 'head_n': norm(hx, hy),
        'lfoot': (lx, ly), 'lfoot_n': norm(lx, ly),
        'rfoot': (rx, ry), 'rfoot_n': norm(rx, ry),
        'fist': fist, 'fist_n': norm(*fist) if fist else None,
    }


def overlay_check(off_path: Path, cut: Image.Image, dest: Path, h: int = 900, key: str = ''):
    off = Image.open(off_path).convert('RGBA')
    bb = off.getbbox() or (0, 0, off.width, off.height)
    off = off.crop(bb)
    lo = landmarks(off)
    lc = landmarks(cut)
    # scale both to height h
    def scale(im, h):
        sc = h / im.height
        return im.resize((max(1, int(im.width * sc)), h), Image.Resampling.LANCZOS)

    # crop each to bbox first
    def cropbb(im):
        b = im.getbbox() or (0, 0, im.width, im.height)
        return im.crop(b)

    o = scale(cropbb(off), h)
    c = scale(cropbb(cut), h)
    # side by side + alpha overlay (official red, yankii cyan) aligned by height and horizontal center
    pad = 16
    W = o.width + c.width + 40 + max(o.width, c.width) + pad * 2
    canvas = Image.new('RGB', (W, h + 80), (24, 22, 30))
    g = Image.new('RGBA', o.size, (200, 202, 208, 255))
    g = Image.alpha_composite(g, o)
    canvas.paste(g.convert('RGB'), (pad, 40))
    g2 = Image.new('RGBA', c.size, (200, 202, 208, 255))
    g2 = Image.alpha_composite(g2, c)
    canvas.paste(g2.convert('RGB'), (pad + o.width + 20, 40))
    # overlay: center both on a gray plate
    ow = max(o.width, c.width) + 16
    plate = Image.new('RGBA', (ow, h), (200, 202, 208, 255))
    # official in red-tinted, yankii in cyan-tinted, 50%
    def tint(im, rgb, a=110):
        t = Image.new('RGBA', im.size, rgb + (0,))
        arr = np.array(im)
        overlay = np.zeros_like(arr)
        overlay[:, :, 0] = rgb[0]
        overlay[:, :, 1] = rgb[1]
        overlay[:, :, 2] = rgb[2]
        overlay[:, :, 3] = (arr[:, :, 3] > 20).astype(np.uint8) * a
        base = Image.new('RGBA', im.size, (0, 0, 0, 0))
        base = Image.alpha_composite(base, im)
        return Image.alpha_composite(base, Image.fromarray(overlay))
    ox = (ow - o.width) // 2
    cx = (ow - c.width) // 2
    plate = Image.alpha_composite(plate, Image.new('RGBA', plate.size, (200, 202, 208, 255)))
    tmp = Image.new('RGBA', plate.size, (0, 0, 0, 0))
    tmp.paste(tint(o, (220, 40, 40), 100), (ox, 0), tint(o, (220, 40, 40), 100))
    plate = Image.alpha_composite(plate, tmp)
    tmp = Image.new('RGBA', plate.size, (0, 0, 0, 0))
    tmp.paste(tint(c, (40, 180, 220), 100), (cx, 0), tint(c, (40, 180, 220), 100))
    plate = Image.alpha_composite(plate, tmp)
    canvas.paste(plate.convert('RGB'), (pad + o.width + 20 + c.width + 20, 40))

    d = ImageDraw.Draw(canvas)
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
        fontb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
    except Exception:
        font = fontb = ImageFont.load_default()
    d.text((pad, 8), f'{key}  official', fill=(255, 216, 96), font=fontb)
    d.text((pad + o.width + 20, 8), 'yankii', fill=(255, 216, 96), font=fontb)
    d.text((pad + o.width + 20 + c.width + 20, 8), 'overlay (red=official, cyan=yankii)', fill=(200, 200, 210), font=font)

    report = []
    if lo and lc:
        def pct(a, b):
            # difference in normalized figure-height units (y) and width (x) — use height as the 8% basis
            dx = (a[0] - b[0]) * (lc['fw'] / lc['fh'])  # x in units of height
            dy = a[1] - b[1]
            return (dx ** 2 + dy ** 2) ** 0.5 * 100  # percent of figure height

        for name in ('head_n', 'lfoot_n', 'rfoot_n', 'fist_n'):
            if lo[name] is None or lc[name] is None:
                report.append(f'{name}: n/a')
                continue
            p = pct(lo[name], lc[name])
            flag = 'OK' if p <= 8.0 else 'FAIL'
            report.append(f'{name} {p:.1f}% {flag}')
        txt = '  |  '.join(report)
        d.text((pad, h + 48), txt, fill=(240, 236, 230), font=font)
        print(f'CHECK {key}: {txt}')
    canvas.save(dest)
    return report


def main():
    CUTP.mkdir(parents=True, exist_ok=True)
    CMP.mkdir(parents=True, exist_ok=True)
    baked = {}
    for key, fn in TAKES.items():
        src = RAW / fn
        print('==', key, fn)
        im = Image.open(src)
        cut = cutout(im)
        if key == 'ryo_haymaker':
            cut = compact_haymaker_fire(cut)
        if key.startswith('aoi_'):
            cut = fix_aoi_lettering(cut, key)
        cut = cel_soften(cut)
        dest = CUTP / f'{key}.png'
        cut.save(dest)
        baked[key] = cut
        print('  wrote', dest, cut.size)
        overlay_check(REF / OFFICIAL[key], cut, CMP / f'{key}_pair.png', key=key)

    # compose draft
    import sys
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from bake_first import compose
    gate = Path('/workspace/fff-testenv/out/v6568/review_cardsets/first_set_preview.png')
    backup = gate.read_bytes() if gate.exists() else None
    dest = compose(baked)
    draft = OUT / 'draft_preview.png'
    draft.write_bytes(Path(dest).read_bytes())
    if backup is not None:
        gate.write_bytes(backup)
        print('restored quality-gate preview; draft at', draft)
    else:
        print('wrote', dest)


if __name__ == '__main__':
    main()
