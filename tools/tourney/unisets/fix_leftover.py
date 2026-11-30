#!/usr/bin/env python3
"""v6568-tourney leftover art: hoodie back logo on action/back frames,
rider red side-stripe on action frames, rider FOX RUN on backs that lost it.
Yankii cin flame / orange piping is already intact (cinfix + coat stripe); left alone.
"""
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path('/workspace/fff-testenv/out/v6568/tourney')
WDIR = ROOT / 'world'
CW, CH = 208, 272
STRIPE = np.array([172, 65, 64, 255], np.uint8)
SHEETS = {
    'walk': (8, 4, 208, 272, ['front', 'left', 'right', 'back']),
    'walk_cap': (8, 4, 208, 272, ['front', 'left', 'right', 'back']),
    'jog': None,  # filled per who
    'jog_cap': None,
    'rdy': (4, 4, 208, 272, ['front', 'left', 'right', 'back']),
    'rdy_cap': (4, 4, 208, 272, ['front', 'left', 'right', 'back']),
    'kn': (4, 4, 208, 272, ['front', 'left', 'right', 'back']),
    'sparkn': (4, 4, 208, 272, ['front', 'left', 'right', 'back']),
    'cact': (6, 5, 208, 272, ['front'] * 5),
    'pat': (10, 1, 208, 272, ['right']),
    'gpick': (6, 1, 208, 272, ['front']),
    'gplant': (6, 1, 208, 272, ['front']),
    'ppick': (6, 1, 208, 272, ['front']),
    'cin': (6, 1, 208, 272, ['right']),
    'gym': (8, 3, 208, 272, ['right'] * 3),
    'amb': (5, 2, 384, 320, ['right'] * 2),
    'ambv': (5, 4, 384, 448, ['front', 'front', 'back', 'back']),
}

def grid(who, sheet):
    if sheet in ('jog', 'jog_cap'):
        cols = 12 if who == 'ryo' else 8
        return (cols, 4, 208, 272, ['front', 'left', 'right', 'back'])
    return SHEETS[sheet]


def load(p):
    return np.asarray(Image.open(p).convert('RGBA')).copy()


def body_box(cell, a_min=40):
    a = cell[:, :, 3] > a_min
    if not a.any():
        return None
    ys, xs = np.nonzero(a)
    return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())


def label_ccs(mask):
    h, w = mask.shape
    lab = np.zeros(mask.shape, np.int32)
    n = 0
    from collections import deque
    nbr = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    ys, xs = np.nonzero(mask)
    for y, x in zip(ys, xs):
        if lab[y, x]:
            continue
        n += 1
        q = deque([(int(y), int(x))])
        lab[y, x] = n
        while q:
            cy, cx = q.pop()
            for dy, dx in nbr:
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and lab[ny, nx] == 0:
                    lab[ny, nx] = n
                    q.append((ny, nx))
    return lab, n


def keep_main_cc(mask, prefer='largest', min_area=12):
    if mask is None or not mask.any():
        return None
    lab, n = label_ccs(mask)
    best, best_score = 0, -1e18
    for i in range(1, n + 1):
        m = lab == i
        area = int(m.sum())
        if area < min_area:
            continue
        ys, xs = np.nonzero(m)
        if prefer == 'largest':
            score = area
        else:  # rider text: largest among the lower-ish clusters, not the hood ring
            score = area - 2.0 * (float(ys.mean()) * -0.15)  # prefer slightly lower + large
            score = area + 0.4 * float(ys.mean())
        if score > best_score:
            best, best_score = i, score
    if not best:
        return None
    return mask & (lab == best)



def is_skin(rgb):
    r, g, b = [rgb[..., i].astype(np.float32) / 255 for i in range(3)]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    d = mx - mn
    h = np.zeros_like(mx)
    rm, gm = (mx == r) & (d > 1e-6), (mx == g) & (d > 1e-6) & ~(mx == r)
    h[rm] = ((g - b)[rm] / d[rm]) % 6
    h[gm] = ((b - r)[gm] / d[gm]) + 2
    h[~(rm | gm) & (d > 1e-6)] = ((r - g)[~(rm | gm) & (d > 1e-6)] / d[~(rm | gm) & (d > 1e-6)]) + 4
    h = h * 60
    s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0)
    return (h >= 8) & (h <= 40) & (s >= 0.16) & (s <= 0.62) & (mx >= 0.45)


def is_stripe_col(cl):
    r, g, b, a = cl[:, :, 0], cl[:, :, 1], cl[:, :, 2], cl[:, :, 3]
    return (a > 80) & (r > 150) & (g < 120) & (b < 110) & (r > g + 40) & (r > b + 50)


def is_dark_garment(cl):
    r, g, b, a = cl[:, :, 0].astype(int), cl[:, :, 1].astype(int), cl[:, :, 2].astype(int), cl[:, :, 3]
    lum = (r + g + b) / 3
    return (a > 80) & (lum < 90) & ~is_skin(cl[:, :, :3])


def shade_stripe(base, local):
    # stay close to the approved walk piping; only a slight shade
    lum = int(local[:3].mean()) if local[3] > 80 else 70
    k = np.clip(lum / 70.0, 0.85, 1.12)
    return np.clip(base[:3].astype(np.float32) * k, 0, 255).astype(np.uint8)


def paint_front_stripe(cell, color=STRIPE):
    h, w = cell.shape[:2]
    dark = is_dark_garment(cell)
    box = body_box(cell)
    if not box:
        return 0
    x0, y0, x1, y1 = box
    # jacket: from just below hair (~22% of body) to ~58% (hem)
    y_lo = y0 + int((y1 - y0) * 0.20)
    y_hi = y0 + int((y1 - y0) * 0.54)
    n = 0
    for y in range(y_lo, y_hi + 1):
        xs = np.nonzero(dark[y])[0]
        if len(xs) < 8:
            continue
        # skip a thin isolated arm; use main run
        for edge in (int(xs.min()), int(xs.max())):
            for dx in (0, 1, 2) if edge == int(xs.min()) else (0, -1, -2):
                x = edge + (1 if edge == int(xs.min()) else -1) + (dx - (0 if edge == int(xs.min()) else 0))
        # 2px inward from each silhouette edge
        for sign, edge in ((1, int(xs.min())), (-1, int(xs.max()))):
            for i in (1, 2):
                x = edge + sign * i
                if 0 <= x < w and cell[y, x, 3] > 80 and dark[y, x]:
                    cell[y, x, :3] = shade_stripe(color, cell[y, x])
                    cell[y, x, 3] = 255
                    n += 1
    return n


def paint_side_stripe(cell, facing, color=STRIPE):
    """Vertical red piping along the jacket's visible side (front-of-torso seam)."""
    h, w = cell.shape[:2]
    dark = is_dark_garment(cell)
    box = body_box(cell)
    if not box:
        return 0
    x0, y0, x1, y1 = box
    y_lo = y0 + int((y1 - y0) * 0.16)
    y_hi = y0 + int((y1 - y0) * 0.54)
    n = 0
    for y in range(y_lo, y_hi + 1):
        xs = np.nonzero(dark[y])[0]
        if len(xs) < 6:
            continue
        left, right = int(xs.min()), int(xs.max())
        width = max(1, right - left)
        # walk left: stripe sits ~35-45% from the front edge of the jacket
        if facing == 'left':
            cx = left + int(width * 0.38)
        else:
            cx = right - int(width * 0.38)
        for dx in (-1, 0, 1):
            x = cx + dx
            if 0 <= x < w and cell[y, x, 3] > 80 and (dark[y, x] or cell[y, x, 3] > 80):
                if is_skin(cell[y:y+1, x:x+1, :3])[0, 0]:
                    continue
                cell[y, x, :3] = shade_stripe(color, cell[y, x])
                cell[y, x, 3] = 255
                n += 1
    return n


def extract_region(cell, mask):
    if not mask.any():
        return None
    ys, xs = np.nonzero(mask)
    y0, y1, x0, x1 = int(ys.min()), int(ys.max()) + 1, int(xs.min()), int(xs.max()) + 1
    patch = cell[y0:y1, x0:x1].copy()
    pm = mask[y0:y1, x0:x1]
    box = body_box(cell)
    return dict(patch=patch, mask=pm, box=(x0, y0, x1, y1), body=box)


def hoodie_logo_mask(cell):
    """Dark fox-face graphic on the light/mid hoodie back, mid-upper torso, inside the body."""
    box = body_box(cell)
    if not box:
        return None
    x0, y0, x1, y1 = box
    h, w = y1 - y0, x1 - x0
    r, g, b, a = cell[:, :, 0].astype(int), cell[:, :, 1].astype(int), cell[:, :, 2].astype(int), cell[:, :, 3]
    lum = (r + g + b) / 3
    yy = np.arange(cell.shape[0])[:, None]
    xx = np.arange(cell.shape[1])[None, :]
    # mid-upper back below the hood, above the waist crease / pocket
    band = (a > 80) & (yy >= y0 + int(h * 0.28)) & (yy <= y0 + int(h * 0.48)) & (xx >= x0 + int(w * 0.28)) & (xx <= x1 - int(w * 0.28))
    # logo is distinctly darker than the hoodie fill
    garment = band & ~is_skin(cell[:, :, :3])
    if not garment.any():
        return None
    med = float(np.median(lum[garment]))
    logo = garment & (lum < med - 28) & (lum < 90)
    # drop outline-ish pixels at the far edges of the band
    if logo.sum() < 20:
        return None
    return keep_main_cc(logo, prefer='largest', min_area=20)


def rider_logo_mask(cell):
    """FOX RUN gold lettering on the black rider-jacket back."""
    box = body_box(cell)
    if not box:
        return None
    x0, y0, x1, y1 = box
    h, w = y1 - y0, x1 - x0
    r, g, b, a = cell[:, :, 0].astype(int), cell[:, :, 1].astype(int), cell[:, :, 2].astype(int), cell[:, :, 3]
    yy = np.arange(cell.shape[0])[:, None]
    xx = np.arange(cell.shape[1])[None, :]
    band = (a > 80) & (yy >= y0 + int(h * 0.20)) & (yy <= y0 + int(h * 0.38)) & (xx >= x0 + int(w * 0.25)) & (xx <= x1 - int(w * 0.25))
    gold = band & (r > 140) & (g > 90) & (b < 140) & (r > b + 30) & (g > b + 10)
    if gold.sum() < 8:
        return None
    from PIL import ImageFilter
    halo = np.asarray(Image.fromarray((gold * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
    halo &= (a > 80) & band
    # letters connect after dilation; drop a separate hood-ring cluster
    kept = keep_main_cc(halo, prefer='lower', min_area=12)
    return kept


def hood_bottom(cell, kind='hoodie'):
    box = body_box(cell)
    if not box:
        return None, None
    x0, y0, x1, y1 = box
    h = max(1, y1 - y0)
    r, g, b, a = cell[:, :, 0].astype(int), cell[:, :, 1].astype(int), cell[:, :, 2].astype(int), cell[:, :, 3]
    y = y0 + int(h * 0.36)
    skin = is_skin(cell[y:y + 1, :, :3])[0]
    xs = np.nonzero((a[y] > 80) & ~skin)[0]
    cx = int(np.median(xs)) if len(xs) else (x0 + x1) // 2
    yy = np.arange(cell.shape[0])[:, None]
    xx = np.arange(cell.shape[1])[None, :]
    band = (a > 80) & (yy >= y0) & (yy <= y0 + int(h * 0.42)) & (xx >= cx - 24) & (xx <= cx + 24)
    if kind == 'rider':
        orange = band & (r > 140) & (g > 70) & (b < 120) & (r > b + 30)
        if orange.any():
            return cx, int(np.nonzero(orange)[0].max()) + 2
        return cx, y0 + int(h * 0.32)
    dark = band & ((r + g + b) < 90)
    if dark.any():
        return cx, int(np.quantile(np.nonzero(dark)[0], 0.9)) + 1
    return cx, y0 + int(h * 0.30)



def stamp(dest, extracted, kind='hoodie'):
    if extracted is None:
        return 0
    box = body_box(dest)
    if not box or not extracted['body']:
        return 0
    sx0, sy0, sx1, sy1 = extracted['body']
    dx0, dy0, dx1, dy1 = box
    sw, sh = max(1, sx1 - sx0), max(1, sy1 - sy0)
    dw, dh = max(1, dx1 - dx0), max(1, dy1 - dy0)
    scale = float(np.clip(min(dw / sw, dh / sh), 0.6, 1.15))
    patch = extracted['patch']
    mask = extracted['mask']
    ph, pw = patch.shape[:2]
    nw, nh = max(1, int(round(pw * scale))), max(1, int(round(ph * scale)))
    if (nw, nh) != (pw, ph):
        pimg = Image.fromarray(patch).resize((nw, nh), Image.Resampling.NEAREST)
        mimg = Image.fromarray((mask * 255).astype(np.uint8)).resize((nw, nh), Image.Resampling.NEAREST)
        patch = np.asarray(pimg)
        mask = np.asarray(mimg) > 80
    cx, hy = hood_bottom(dest, kind)
    if cx is None:
        cx, hy = (dx0 + dx1) // 2, dy0 + int((dy1 - dy0) * 0.30)
    x = int(round(cx - patch.shape[1] / 2))
    y = int(round(hy + 1))
    H, W = dest.shape[:2]
    n = 0
    for i in range(patch.shape[0]):
        for j in range(patch.shape[1]):
            if not mask[i, j]:
                continue
            yy, xx = y + i, x + j
            if not (0 <= yy < H and 0 <= xx < W):
                continue
            if dest[yy, xx, 3] < 40:
                continue
            if is_skin(dest[yy:yy + 1, xx:xx + 1, :3])[0, 0]:
                continue
            dest[yy, xx] = patch[i, j]
            n += 1
    return n


def has_logo(cell, kind):
    m = hoodie_logo_mask(cell) if kind == 'hoodie' else rider_logo_mask(cell)
    return int(m.sum()) if m is not None else 0


def iter_cells(arr, cols, rows, cw, ch):
    for r in range(rows):
        for c in range(cols):
            yield r, c, arr[r*ch:(r+1)*ch, c*cw:(c+1)*cw]


def process_hoodie(who, preview_dir=None):
    walk = load(WDIR / f'of_{who}_hoodie_walk.webp')
    ref = walk[3*CH:(3+1)*CH, 0:CW]
    mask = hoodie_logo_mask(ref)
    ext = extract_region(ref, mask) if mask is not None else None
    print(f'  {who} hoodie walk-back logo px', 0 if mask is None else int(mask.sum()))
    changed = []
    for sheet in ('sparkn', 'ambv'):
        path = WDIR / f'of_{who}_hoodie_{sheet}.webp'
        if not path.exists():
            continue
        cols, rows, cw, ch, faces = grid(who, sheet)
        arr = load(path)
        ntot = 0
        for r, c, cell in iter_cells(arr, cols, rows, cw, ch):
            face = faces[r] if r < len(faces) else faces[-1]
            if face != 'back':
                continue
            n = stamp(cell, ext, 'hoodie')
            ntot += n
        if ntot:
            Image.fromarray(arr).save(path, lossless=True, exact=True, quality=100, method=6)
            changed.append((sheet, ntot))
            if preview_dir:
                # first back cell
                r = faces.index('back') if 'back' in faces else 0
                Image.fromarray(arr[r*ch:(r+1)*ch, 0:cw]).save(preview_dir / f'{who}_hoodie_{sheet}_back.png')
    return changed


def process_rider(who, preview_dir=None):
    walk = load(WDIR / f'of_{who}_rider_walk.webp')
    ref = walk[3*CH:(3+1)*CH, 0:CW]
    mask = rider_logo_mask(ref)
    ext = extract_region(ref, mask) if mask is not None else None
    print(f'  {who} rider walk-back FOX RUN px', 0 if mask is None else int(mask.sum()))
    changed = []
    for sheet in ('cact', 'pat', 'sparkn', 'gpick', 'gplant', 'ppick', 'cin'):
        path = WDIR / f'of_{who}_rider_{sheet}.webp'
        if not path.exists():
            continue
        cols, rows, cw, ch, faces = grid(who, sheet)
        arr = load(path)
        n_logo = n_stripe = 0
        for r, c, cell in iter_cells(arr, cols, rows, cw, ch):
            face = faces[r] if r < len(faces) else faces[-1]
            before = int(is_stripe_col(cell).sum())
            # don't overpaint frames that already have a readable stripe
            do_stripe = before < (40 if sheet == 'gym' else 18)
            if do_stripe:
                if face in ('front', 'back'):
                    n_stripe += paint_front_stripe(cell)
                elif face in ('left', 'right'):
                    n_stripe += paint_side_stripe(cell, face)
            if face == 'back' and has_logo(cell, 'rider') < 8:
                n_logo += stamp(cell, ext, 'rider')
        if n_logo or n_stripe:
            Image.fromarray(arr).save(path, lossless=True, exact=True, quality=100, method=6)
            changed.append((sheet, n_stripe, n_logo))
            if preview_dir:
                r0, c0 = 0, 0
                if 'back' in faces:
                    r0 = faces.index('back')
                elif 'left' in faces:
                    r0 = faces.index('left')
                Image.fromarray(arr[r0*ch:(r0+1)*ch, 0:cw]).save(preview_dir / f'{who}_rider_{sheet}_fix.png')
    return changed


def main():
    preview = Path('/workspace/fff-testenv/out/v6568/review_tourney/leftover_art')
    preview.mkdir(parents=True, exist_ok=True)
    for who in ('ryo', 'aoi'):
        print('hoodie', who, process_hoodie(who, preview))
        print('rider', who, process_rider(who, preview))


if __name__ == '__main__':
    main()
