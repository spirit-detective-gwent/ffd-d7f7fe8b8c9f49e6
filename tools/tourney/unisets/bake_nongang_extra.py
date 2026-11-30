#!/usr/bin/env python3
"""Paint the 10 missing sheets (walk_cap, jog_cap, rdy_cap, sparkn, cact, pat,
gpick, gplant, ppick, cin — Aoi has no cin) for the non-gang looks sukajan,
peacoat, oilskin and mariner. These looks share the school-uniform silhouette,
so colours transfer from the approved walk sheet, then cap pixels are stamped
from the school _cap sheet the same way caps.py does, and cin flame is restored
from the school cin (cinfix). Back-view marks (sukajan fox, etc.) are stamped
from the look's own walk back."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path('/workspace/fff-testenv/out/v6568/tourney')
WORLD = ROOT / 'world'
EXT = Path('/workspace/fff-testenv/work/tourney_work/uni/ext')
LOOKS = ('sukajan', 'peacoat', 'oilskin', 'mariner')
NEW = ['cact', 'pat', 'sparkn', 'gpick', 'gplant', 'ppick', 'cin']
CAP = ['walk', 'jog', 'rdy']
GRID = {
    'walk': (8, 4, 208, 272), 'walk_cap': (8, 4, 208, 272),
    'jog': None, 'jog_cap': None,
    'rdy': (4, 4, 208, 272), 'rdy_cap': (4, 4, 208, 272),
    'sparkn': (4, 4, 208, 272), 'cact': (6, 5, 208, 272),
    'pat': (10, 1, 208, 272), 'gpick': (6, 1, 208, 272),
    'gplant': (6, 1, 208, 272), 'ppick': (6, 1, 208, 272),
    'cin': (6, 1, 208, 272),
}
FACES = {
    'walk': ['front', 'left', 'right', 'back'],
    'walk_cap': ['front', 'left', 'right', 'back'],
    'jog': ['front', 'left', 'right', 'back'],
    'jog_cap': ['front', 'left', 'right', 'back'],
    'rdy': ['front', 'left', 'right', 'back'],
    'rdy_cap': ['front', 'left', 'right', 'back'],
    'sparkn': ['front', 'left', 'right', 'back'],
    'cact': ['front'], 'pat': ['right'], 'gpick': ['front'],
    'gplant': ['front'], 'ppick': ['front'], 'cin': ['right'],
}


def grid(who, sheet):
    if sheet in ('jog', 'jog_cap'):
        return (12 if who == 'ryo' else 8, 4, 208, 272)
    return GRID[sheet]


def src_path(who, sheet):
    for root in (EXT, WORLD):
        p = root / f'{who}_{sheet}.webp'
        if p.exists():
            return p
    raise FileNotFoundError(f'missing school sheet {who}_{sheet}')


def load(p):
    return np.asarray(Image.open(p).convert('RGBA'))


def save(arr, p):
    Image.fromarray(arr).save(p, lossless=True, exact=True, quality=100, method=6)


def is_skin(rgb):
    r, g, b = [rgb[..., i].astype(np.float32) / 255 for i in range(3)]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    d = mx - mn
    h = np.zeros_like(mx)
    rm = (mx == r) & (d > 1e-6)
    gm = (mx == g) & (d > 1e-6) & ~rm
    h[rm] = ((g - b)[rm] / d[rm]) % 6
    h[gm] = ((b - r)[gm] / d[gm]) + 2
    bm = (d > 1e-6) & ~rm & ~gm
    h[bm] = ((r - g)[bm] / d[bm]) + 4
    h = h * 60
    s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0)
    return (h >= 8) & (h <= 40) & (s >= 0.16) & (s <= 0.62) & (mx >= 0.45)


def build_map(school, outfit):
    """Median outfit RGB for each exact school RGB, clothing pixels only."""
    a, b = school, outfit
    if a.shape != b.shape:
        raise ValueError('walk sheets differ in size')
    op = (a[:, :, 3] > 40) & (b[:, :, 3] > 40)
    skin = is_skin(a[:, :, :3])
    m = op & ~skin
    keys = a[:, :, :3][m]
    vals = b[:, :, :3][m].astype(np.int16)
    # pack rgb
    pack = (keys[:, 0].astype(np.int32) << 16) | (keys[:, 1].astype(np.int32) << 8) | keys[:, 2].astype(np.int32)
    table = {}
    # group by packed colour
    order = np.argsort(pack)
    pack_s, vals_s = pack[order], vals[order]
    i = 0
    n = len(pack_s)
    while i < n:
        k = pack_s[i]
        j = i + 1
        while j < n and pack_s[j] == k:
            j += 1
        table[int(k)] = tuple(np.median(vals_s[i:j], axis=0).astype(np.uint8))
        i = j
    return table


def apply_map(src, table):
    out = src.copy()
    op = src[:, :, 3] > 40
    skin = is_skin(src[:, :, :3])
    m = op & ~skin
    ys, xs = np.nonzero(m)
    rgb = src[ys, xs, :3]
    pack = (rgb[:, 0].astype(np.int32) << 16) | (rgb[:, 1].astype(np.int32) << 8) | rgb[:, 2].astype(np.int32)
    # nearest fallback: build arrays
    keys = np.array(list(table.keys()), dtype=np.int32)
    kr, kg, kb = (keys >> 16) & 255, (keys >> 8) & 255, keys & 255
    krgb = np.stack([kr, kg, kb], axis=1).astype(np.int32)
    # exact hits first
    exact = {}
    for k, v in table.items():
        exact[k] = v
    changed = 0
    # for speed, unique packs
    uniq, inv = np.unique(pack, return_inverse=True)
    mapped = np.zeros((len(uniq), 3), np.uint8)
    for i, k in enumerate(uniq):
        col = np.array([(int(k) >> 16) & 255, (int(k) >> 8) & 255, int(k) & 255], np.int32)
        if int(k) in exact:
            mapped[i] = exact[int(k)]
        else:
            d = np.sum((krgb - col) ** 2, axis=1)
            j = int(np.argmin(d))
            # only recolour clothing-like neighbours; leave hair, cups, shoes, AA alone
            if d[j] <= 24 * 24:
                mapped[i] = np.array(table[int(keys[j])], np.uint8)
            else:
                mapped[i] = col.astype(np.uint8)
    out[ys, xs, :3] = mapped[inv]
    changed = int(m.sum())
    return out, changed


def apply_caps(who, look, sheet, painted):
    """Stamp cap-gear pixels from school _cap, as caps.py does."""
    base = load(src_path(who, sheet))
    cap = load(src_path(who, sheet + '_cap'))
    d = (np.abs(base.astype(np.int16) - cap.astype(np.int16)).max(axis=2) > 18)
    ch = 272
    yy = np.arange(base.shape[0]) % ch
    d &= (yy < ch * 0.36)[:, None]
    out = painted.copy()
    out[d] = cap[d]
    add = (painted[..., 3] > 40) & (base[..., 3] < 40) & (cap[..., 3] < 40)
    cw = 208 if base.shape[1] % 208 == 0 else 208
    for y0 in range(0, base.shape[0], ch):
        for x0 in range(0, base.shape[1], cw):
            dm = d[y0:y0 + ch, x0:x0 + cw]
            if not dm.any():
                continue
            yl = int(np.nonzero(dm.any(axis=1))[0].max()) + 2
            a = add[y0:y0 + yl, x0:x0 + cw]
            out[y0:y0 + yl, x0:x0 + cw][a] = 0
    return out


def cin_flame_mask():
    src = load(src_path('ryo', 'cin')).astype(np.float32)
    r, g, b, a = [src[..., i] / 255 for i in range(4)]
    mx, mn = np.max(src[..., :3], axis=2) / 255, np.min(src[..., :3], axis=2) / 255
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    hue = np.zeros_like(mx)
    d = np.maximum(mx - mn, 1e-6)
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    x = np.arange(src.shape[1]) % 208
    fl = (hue > 12) & (hue < 62) & (sat > 0.35) & (mx > 0.55) & (a > 0.02) & (x > 208 * 0.5)[None, :]
    fl = np.asarray(Image.fromarray((fl * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
    fl &= (a > 0.02) & (x > 208 * 0.5)[None, :]
    return fl, src.astype(np.uint8)


def back_mark_mask(walk, who):
    """Pixels on the walk back row that differ from a typical jacket fill — embroidery, logos."""
    cols, rows, cw, ch = grid(who, 'walk')
    # back = row 3
    # use first back cell vs its median jacket colour to find marks, then... 
    # better: xor walk back vs color-transferred school back after map? applied later.
    return None  # stamped separately


def stamp_back_from_walk(painted, who, sheet, walk_outfit, school_walk, table):
    """Where the outfit walk back differs from a remapped school walk back, copy those marks onto back cells."""
    cols, rows, cw, ch = grid(who, 'walk')
    faces = FACES[sheet]
    pcols, prows, pcw, pch = grid(who, sheet)
    if 'back' not in faces:
        return painted, 0
    # remap school walk, then residual = outfit - remapped on back row
    remapped, _ = apply_map(school_walk, table)
    n = 0
    out = painted
    back_row = 3
    # residual on each walk back cell: outfit opaque pixels that differ
    for c in range(cols):
        o = walk_outfit[back_row * ch:(back_row + 1) * ch, c * cw:(c + 1) * cw]
        r = remapped[back_row * ch:(back_row + 1) * ch, c * cw:(c + 1) * cw]
        diff = (o[:, :, 3] > 40) & (np.abs(o[:, :, :3].astype(int) - r[:, :, :3].astype(int)).max(axis=2) > 40)
        if diff.sum() < 12 or diff.sum() > 800:
            continue
        if c == 0:
            ys, xs = np.nonzero(diff)
            ref = dict(patch=o.copy(), mask=diff, box=(int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
            # body of walk back cell
            a = o[:, :, 3] > 40
            ys2, xs2 = np.nonzero(a)
            ref['body'] = (int(xs2.min()), int(ys2.min()), int(xs2.max()), int(ys2.max()))
    if 'ref' not in locals() or ref is None:
        return painted, 0
    br = faces.index('back') if 'back' in faces else None
    if br is None:
        return painted, 0
    # stamp onto every back cell, centred like walk
    pw = ref['box'][2] - ref['box'][0]
    ph = ref['box'][3] - ref['box'][1]
    patch = ref['patch'][ref['box'][1]:ref['box'][3], ref['box'][0]:ref['box'][2]]
    mask = ref['mask'][ref['box'][1]:ref['box'][3], ref['box'][0]:ref['box'][2]]
    # offset from body origin
    ox = ref['box'][0] - ref['body'][0]
    oy = ref['box'][1] - ref['body'][1]
    sw = max(1, ref['body'][2] - ref['body'][0])
    sh = max(1, ref['body'][3] - ref['body'][1])
    for r in range(prows):
        face = faces[r] if r < len(faces) else faces[-1]
        if face != 'back':
            continue
        for c in range(pcols):
            cell = out[r * pch:(r + 1) * pch, c * pcw:(c + 1) * pcw]
            a = cell[:, :, 3] > 40
            if not a.any():
                continue
            ys, xs = np.nonzero(a)
            body = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
            dw = max(1, body[2] - body[0])
            dh = max(1, body[3] - body[1])
            scale = float(np.clip(min(dw / sw, dh / sh), 0.6, 1.2))
            nw, nh = max(1, int(round(patch.shape[1] * scale))), max(1, int(round(patch.shape[0] * scale)))
            pimg = np.asarray(Image.fromarray(patch).resize((nw, nh), Image.Resampling.NEAREST))
            mimg = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).resize((nw, nh), Image.Resampling.NEAREST)) > 80
            x = int(round(body[0] + ox * (dw / sw)))
            y = int(round(body[1] + oy * (dh / sh)))
            H, W = cell.shape[:2]
            for i in range(pimg.shape[0]):
                for j in range(pimg.shape[1]):
                    if not mimg[i, j]:
                        continue
                    yy, xx = y + i, x + j
                    if 0 <= yy < H and 0 <= xx < W and cell[yy, xx, 3] > 40:
                        cell[yy, xx] = pimg[i, j]
                        n += 1
    return out, n


def main():
    flame, flame_src = cin_flame_mask()
    nfiles = 0
    for look in LOOKS:
        for who in ('ryo', 'aoi'):
            school_walk = load(src_path(who, 'walk'))
            walk_p = WORLD / f'of_{who}_{look}_walk.webp'
            outfit_walk = load(walk_p)
            table = build_map(school_walk, outfit_walk)
            print(f'{who} {look}: map {len(table)} colours')
            for sheet in NEW:
                if sheet == 'cin' and who == 'aoi':
                    continue
                src = load(src_path(who, sheet))
                out, chg = apply_map(src, table)
                if sheet == 'cin':
                    out[flame] = flame_src[flame]
                out, marks = stamp_back_from_walk(out, who, sheet, outfit_walk, school_walk, table)
                dest = WORLD / f'of_{who}_{look}_{sheet}.webp'
                save(out, dest)
                nfiles += 1
                print(f'  {dest.name} recoded {chg} back-marks {marks}')
            if '--skip-cap' in __import__('sys').argv:
                continue
            for sheet in CAP:
                src = load(src_path(who, sheet))
                # prefer the already-approved outfit sheet as the body, then cap stamp
                existing = WORLD / f'of_{who}_{look}_{sheet}.webp'
                body = load(existing) if existing.exists() else apply_map(src, table)[0]
                out = apply_caps(who, look, sheet, body)
                dest = WORLD / f'of_{who}_{look}_{sheet}_cap.webp'
                save(out, dest)
                nfiles += 1
                print(f'  {dest.name} cap-stamped')
    print('DONE', nfiles)


if __name__ == '__main__':
    main()
