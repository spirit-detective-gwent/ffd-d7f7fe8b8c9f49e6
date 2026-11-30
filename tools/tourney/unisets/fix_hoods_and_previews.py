#!/usr/bin/env python3
"""Clean jog smears, redraw readable back hoods, strip walk crumbs, rebuild skirts_v3 previews."""
from __future__ import annotations
import math
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fix_garments import (  # noqa: E402
    GRIDS, HOODS, HOOD_COL, INK, WORLD, EXT, arr, to_img, grid_of, lum,
    tri, body_bbox, row_span,
)
from connect import (  # noqa: E402
    find_nape, spine_x, is_hair, is_logo, is_skin, is_true_ink,
)

REVIEW = Path('/workspace/fff-testenv/out/v6568/review_tourney/skirts_v3')
LOOKS = [
    ('ryo', 'nightrun'),
    ('aoi', 'yuhappi'),
    ('aoi', 'kitsune'),
    ('ryo', 'yankiil'),
    ('ryo', 'yankii'),
    ('aoi', 'yankii'),
]
SLUG = {
    ('ryo', 'nightrun'): 'riders_b_ryo',
    ('aoi', 'yuhappi'): 'hustlers_b_aoi',
    ('aoi', 'kitsune'): 'syndicate_b_aoi',
    ('ryo', 'yankiil'): 'punks_b_ryo',
    ('ryo', 'yankii'): 'punks_a_ryo',
    ('aoi', 'yankii'): 'punks_a_aoi',
}
LABEL = {
    'riders_b_ryo': 'Riders B — Ryo Night Run coat',
    'hustlers_b_aoi': 'Hustlers B — Aoi Yu happi skirt',
    'syndicate_b_aoi': 'Syndicate B — Aoi kitsune skirt',
    'punks_b_ryo': 'Punks B — Ryo long yankii coat',
    'punks_a_ryo': 'Punks A — Ryo long yankii coat',
    'punks_a_aoi': 'Punks A — Aoi white coat + navy skirt',
}
HOOD_LABEL = {
    ('ryo', 'hoodie'): 'Street Hoodie — Ryo',
    ('aoi', 'hoodie'): 'Street Hoodie — Aoi',
    ('ryo', 'rider'): 'Rider Jacket — Ryo',
}
HOOD_SHEETS = [
    'walk', 'walk_cap', 'jog', 'jog_cap', 'rdy', 'rdy_cap',
    'kn', 'sparkn', 'ambv',
]
FACES = ['front', 'left', 'right', 'back']


def near_white(p, t=220):
    if int(p[3]) < 80:
        return False
    return int(p[0]) >= t and int(p[1]) >= t and int(p[2]) >= t


def clean_white_smears(cell):
    """Remove floating near-white rectangles (jog motion smears). Keep shoes and eye highlights."""
    a = cell.copy()
    h, w = a.shape[:2]
    y0, y1, x0, x1 = body_bbox(a)
    head_y = y0 + int(max(1, y1 - y0) * 0.38)
    shoe_y = h - 48
    # body = opaque pixels that are not near-white
    body = (a[:, :, 3] > 40) & ~((a[:, :, 0] >= 200) & (a[:, :, 1] >= 200) & (a[:, :, 2] >= 200))
    # dilate body 2px
    dil = body.copy()
    for _ in range(2):
        n = np.zeros_like(dil)
        n[:-1] |= dil[1:]
        n[1:] |= dil[:-1]
        n[:, :-1] |= dil[:, 1:]
        n[:, 1:] |= dil[:, :-1]
        dil = dil | n
    smears = (a[:, :, 3] > 80) & (a[:, :, 0] >= 200) & (a[:, :, 1] >= 200) & (a[:, :, 2] >= 200) & (~dil)
    # keep head (eyes) and shoe-zone whites
    smears[:head_y, :] = False
    smears[shoe_y:, :] = False
    # drop components that somehow sit on the torso interior (shouldn't)
    if not smears.any():
        return a, 0
    n = int(smears.sum())
    a[smears] = (0, 0, 0, 0)
    return a, n


def clean_small_orphans(cell, maxn=40):
    a = cell.copy()
    h, w = a.shape[:2]
    op = a[:, :, 3] > 40
    ycut = int(h * 0.42)
    region = op[ycut:]
    seen = np.zeros_like(region)
    dropped = 0
    for y in range(region.shape[0]):
        xs = np.where(region[y] & (~seen[y]))[0]
        for x in xs:
            if seen[y, x]:
                continue
            q = deque([(y, x)])
            seen[y, x] = True
            pix = [(y, x)]
            touch_top = False
            while q:
                cy, cx = q.popleft()
                if cy == 0:
                    touch_top = True
                for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1),
                               (-1, -1), (-1, 1), (1, -1), (1, 1)):
                    yy, xx = cy + dy, cx + dx
                    if 0 <= yy < region.shape[0] and 0 <= xx < w and region[yy, xx] and not seen[yy, xx]:
                        seen[yy, xx] = True
                        q.append((yy, xx))
                        pix.append((yy, xx))
            if (not touch_top) and len(pix) < maxn:
                for py, px in pix:
                    a[ycut + py, px] = (0, 0, 0, 0)
                dropped += len(pix)
    return a, dropped


def _clamp(v):
    return max(0, min(255, int(v)))


def redraw_back_hood(cell, who, look, cidx, motion='walk'):
    """Replace the flat nape blob with a hood that has a rim, cavity, and shading."""
    a = cell.copy()
    h, w = a.shape[:2]
    y0, y1, x0, x1 = body_bbox(a)
    H = max(1, y1 - y0)
    col = HOOD_COL[(who, look)]
    spine = spine_x(a, y0, y1)
    nape = find_nape(a, y0, y1, 'back', spine)
    xs = []
    for y in range(y0, min(nape, y0 + int(H * 0.22))):
        sp = row_span(a, y)
        if sp and sp[1] - sp[0] >= 8:
            xs.append((sp[0] + sp[1]) / 2)
    cx = int(np.median(xs)) if xs else spine

    sway = 0
    lift = 0
    if motion == 'run':
        phase = (cidx % 12) / 12.0
        sway = int(round(3 * math.sin(phase * 2 * math.pi)))
        lift = 1 + int(round(2 * abs(math.cos(phase * 2 * math.pi))))
    elif motion == 'walk':
        phase = (cidx % 8) / 8.0
        sway = int(round(1 * math.sin(phase * 2 * math.pi)))
        lift = 0
    elif motion in ('strike', 'kneel', 'ready'):
        sway, lift = 2, 1

    hang = 18 + lift
    if look == 'rider':
        hang = 16 + lift
    # stop above FOX RUN / gold lettering
    for y in range(nape, min(h, nape + hang + 10)):
        hit = False
        for x in range(max(0, cx - 28), min(w, cx + 29)):
            if is_logo(a[y, x]):
                hang = max(10, y - nape - 3)
                hit = True
                break
        if hit:
            break

    top = nape - 2
    bot = nape + hang
    hw = 14
    cxp = cx + sway

    if look == 'rider':
        fill = (48, 47, 58)
        shade = (22, 22, 28)
        cavity = (10, 10, 14)
        rim = (118, 116, 128)
        high = (168, 166, 178)
        lip = (90, 88, 100)
    elif look == 'hoodie' and who == 'aoi':
        fill = (200, 110, 145)
        shade = (150, 70, 100)
        cavity = (72, 32, 50)
        rim = (22, 18, 28)
        high = (245, 190, 210)
        lip = (210, 130, 160)
    else:  # ryo grey hoodie
        fill = (118, 120, 128)
        shade = (78, 80, 88)
        cavity = (42, 42, 48)
        rim = (22, 18, 28)
        high = (210, 212, 218)
        lip = (170, 172, 180)

    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)

    # outer pouch
    pouch = [
        (cxp - hw + 2, top + 3),
        (cxp - hw - 1, top + int(hang * 0.40)),
        (cxp - 5, bot),
        (cxp + 5, bot),
        (cxp + hw + 1, top + int(hang * 0.40)),
        (cxp + hw - 2, top + 3),
        (cxp + 7, top),
        (cxp - 7, top),
    ]
    d.polygon(pouch, fill=fill + (255,), outline=INK)

    # nape / shoulder contact shadow just under the pouch
    shadow = [
        (cxp - hw + 3, bot - 2),
        (cxp - 4, bot + 2),
        (cxp + 4, bot + 2),
        (cxp + hw - 3, bot - 2),
        (cxp + 3, bot - 4),
        (cxp - 3, bot - 4),
    ]
    d.polygon(shadow, fill=shade + (255,))

    # left-side highlight on the pouch
    hi = [
        (cxp - hw + 3, top + 5),
        (cxp - hw + 1, top + int(hang * 0.45)),
        (cxp - 8, bot - 4),
        (cxp - 6, bot - 5),
        (cxp - hw + 4, top + int(hang * 0.45)),
        (cxp - hw + 5, top + 6),
    ]
    d.polygon(hi, fill=high + (255,))

    # right-side shade
    sh = [
        (cxp + hw - 3, top + 5),
        (cxp + hw - 1, top + int(hang * 0.45)),
        (cxp + 8, bot - 4),
        (cxp + 5, bot - 5),
        (cxp + hw - 5, top + int(hang * 0.45)),
    ]
    d.polygon(sh, fill=shade + (255,))

    # opening cavity (the hood's mouth) with a lighter lip around it
    ow, oh = int(hw * 0.85), max(5, int(hang * 0.38))
    # lip ring
    d.ellipse([cxp - ow - 1, top + 1, cxp + ow + 1, top + oh + 3], fill=lip + (255,), outline=INK)
    # dark interior
    d.ellipse([cxp - ow + 2, top + 3, cxp + ow - 2, top + oh + 1], fill=cavity + (255,))
    # inner ink rim of the opening
    d.ellipse([cxp - ow + 2, top + 3, cxp + ow - 2, top + oh + 1], outline=INK)

    # outer ink pass so the silhouette is crisp
    d.line(pouch + [pouch[0]], fill=INK, width=1)

    g = arr(layer)
    final = a.copy()
    for y in range(h):
        for x in range(w):
            gp = g[y, x]
            if gp[3] < 20:
                continue
            op = a[y, x]
            if is_skin(op) or is_hair(op) or is_logo(op):
                continue
            # keep existing hair (dark anti-aliased) on top of the rim
            if op[3] > 180 and lum(op) < 58 and max(int(op[0]), int(op[1]), int(op[2])) < 80 and y < nape + 4:
                continue
            # don't paint over cap visors (red/dark bars) or bright embroidery
            if op[3] > 40 and is_true_ink(op, col) and y < nape - 1:
                # allow ink on the hood itself; skip ink that is clearly the cap (higher up)
                if y < top - 2:
                    continue
            final[y, x] = gp

    # restore logos + a 1px halo (FOX RUN, etc.)
    logo = set()
    for y in range(h):
        for x in range(w):
            if is_logo(a[y, x]):
                logo.add((x, y))
    if logo:
        halo = set(logo)
        for x, y in list(logo):
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (1, 1), (-1, 1), (1, -1)):
                halo.add((x + dx, y + dy))
        for x, y in halo:
            if 0 <= x < w and 0 <= y < h and a[y, x, 3] > 40:
                final[y, x] = a[y, x]
    # restore hair in the crown (everything above the opening lip)
    for y in range(y0, max(y0, top + 1)):
        for x in range(max(0, cxp - 30), min(w, cxp + 31)):
            if is_hair(a[y, x]) or (a[y, x, 3] > 180 and lum(a[y, x]) < 58 and max(int(a[y, x, 0]), int(a[y, x, 1]), int(a[y, x, 2])) < 80):
                final[y, x] = a[y, x]
    return final


def motion_of(sheet):
    key = sheet.replace('_cap', '')
    if key == 'jog':
        return 'run'
    if key == 'walk':
        return 'walk'
    if key in ('kn', 'sparkn'):
        return 'kneel'
    if key in ('rdy',):
        return 'ready'
    return 'walk'


def process_hood_sheet(who, look, sheet):
    src = WORLD / f'of_{who}_{look}_{sheet}.webp'
    if not src.exists():
        return None
    im = Image.open(src).convert('RGBA')
    cols, rows, cw, ch, faces = grid_of(who, sheet, im)
    out = im.copy()
    smears = hoods = 0
    for r in range(rows):
        face = faces[r] if r < len(faces) else 'front'
        for c in range(cols):
            cell = arr(im.crop((c * cw, r * ch, c * cw + cw, r * ch + ch)))
            cell, n = clean_white_smears(cell)
            smears += n
            if face == 'back':
                cell = redraw_back_hood(cell, who, look, c, motion_of(sheet))
                hoods += 1
            out.paste(to_img(cell), (c * cw, r * ch))
    out.save(src, 'WEBP', lossless=True, exact=True, quality=100, method=6)
    return smears, hoods, src


def clean_walk_crumbs():
    total = 0
    for who, look in LOOKS:
        src = WORLD / f'of_{who}_{look}_walk.webp'
        im = Image.open(src).convert('RGBA')
        cols, rows, cw, ch, faces = grid_of(who, 'walk', im)
        out = im.copy()
        nsheet = 0
        for r in range(rows):
            for c in range(cols):
                cell = arr(im.crop((c * cw, r * ch, c * cw + cw, r * ch + ch)))
                cell, n = clean_small_orphans(cell, 40)
                if n:
                    nsheet += n
                    out.paste(to_img(cell), (c * cw, r * ch))
        if nsheet:
            out.save(src, 'WEBP', lossless=True, exact=True, quality=100, method=6)
        total += nsheet
        print(f'  crumbs {who} {look}: {nsheet}', flush=True)
    return total


def nn(im, scale):
    return im.resize((im.width * scale, im.height * scale), Image.Resampling.NEAREST)


def try_font(size=12):
    for p in (
        '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
        '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def paste_rgba_on_black(dst, src, xy):
    if src.mode != 'RGBA':
        src = src.convert('RGBA')
    bg = Image.new('RGBA', src.size, (0, 0, 0, 255))
    bg = Image.alpha_composite(bg, src)
    dst.paste(bg.convert('RGB'), xy)


def build_walk_sheet(who, look, slug):
    src = WORLD / f'of_{who}_{look}_walk.webp'
    im = Image.open(src).convert('RGBA')
    cols, rows, cw, ch, faces = grid_of(who, 'walk', im)
    gap = 12
    label_h = 22
    row_lab = 16
    scale = 1
    tw, th = cw * scale, ch * scale
    W = row_lab + 8 + cols * tw + (cols + 1) * gap
    H = label_h + rows * th + (rows + 1) * gap
    canv = Image.new('RGB', (W, H), (0, 0, 0))
    d = ImageDraw.Draw(canv)
    font = try_font(13)
    d.text((8, 4), f'{LABEL[slug]}  —  walk cycle (front, left, right, back)', font=font, fill=(230, 226, 220))
    for r, face in enumerate(faces):
        y = label_h + gap + r * (th + gap)
        d.text((4, y + th // 2 - 6), face[0].upper(), font=font, fill=(180, 180, 186))
        for c in range(cols):
            cell = im.crop((c * cw, r * ch, c * cw + cw, r * ch + ch))
            x = row_lab + gap + c * (tw + gap)
            paste_rgba_on_black(canv, nn(cell, scale) if scale != 1 else cell, (x, y))
    path = REVIEW / f'{slug}_walk.png'
    canv.save(path)
    return path


def frames_of(im, row, cols, cw, ch, scale=2):
    out = []
    for c in range(cols):
        cell = im.crop((c * cw, row * ch, c * cw + cw, row * ch + ch))
        bg = Image.new('RGBA', cell.size, (0, 0, 0, 255))
        cell = Image.alpha_composite(bg, cell.convert('RGBA'))
        out.append(nn(cell, scale).convert('RGB'))
    return out


def save_gif(frames, path, ms=110):
    if not frames:
        return
    frames[0].save(
        path, save_all=True, append_images=frames[1:],
        duration=ms, loop=0, disposal=2, optimize=False,
    )


def build_walk_gifs(who, look, slug):
    src = WORLD / f'of_{who}_{look}_walk.webp'
    im = Image.open(src).convert('RGBA')
    cols, rows, cw, ch, faces = grid_of(who, 'walk', im)
    paths = []
    default = Image.open(EXT / f'{who}_walk.webp').convert('RGBA')
    for r, face in enumerate(faces):
        fr = frames_of(im, r, cols, cw, ch, 2)
        p = REVIEW / f'{slug}_walk_{face}.gif'
        save_gif(fr, p, 110)
        paths.append(p)
        # side-by-side vs default
        dfr = frames_of(default, r, cols, cw, ch, 2)
        gap = 10
        w = dfr[0].width + gap + fr[0].width
        h = dfr[0].height
        header = 16
        paired = []
        font = try_font(11)
        for a, b in zip(dfr, fr):
            canv = Image.new('RGB', (w, h + header), (0, 0, 0))
            d = ImageDraw.Draw(canv)
            d.text((4, 2), 'default', font=font, fill=(170, 170, 176))
            d.text((a.width + gap + 4, 2), 'outfit', font=font, fill=(170, 170, 176))
            canv.paste(a, (0, header))
            canv.paste(b, (a.width + gap, header))
            paired.append(canv)
        vp = REVIEW / f'{slug}_vs_default_{face}.gif'
        save_gif(paired, vp, 110)
        paths.append(vp)
    return paths


def build_hood_sheet(who, look):
    """Back-view hood in every pose that has a back row; side-view reference at left."""
    font = try_font(13)
    font_s = try_font(11)
    rows_data = []
    # collect
    max_back = 1
    for sheet in HOOD_SHEETS:
        src = WORLD / f'of_{who}_{look}_{sheet}.webp'
        if not src.exists():
            continue
        im = Image.open(src).convert('RGBA')
        cols, rows, cw, ch, faces = grid_of(who, sheet, im)
        # side reference: left row if present else first
        side_r = faces.index('left') if 'left' in faces else 0
        back_rows = [i for i, f in enumerate(faces) if f == 'back']
        if not back_rows:
            continue
        for bi, br in enumerate(back_rows):
            label = sheet if len(back_rows) == 1 else f'{sheet} r{br}'
            side = im.crop((0, side_r * ch, cw, side_r * ch + ch))
            backs = [im.crop((c * cw, br * ch, c * cw + cw, br * ch + ch)) for c in range(cols)]
            rows_data.append((label, side, backs, cw, ch))
            max_back = max(max_back, cols)

    gap = 10
    scale = 1
    # use 0.5? 1x is large but clear. hoods_back previous was smaller thumbs.
    # Use 104x136 (0.5) with big gaps so visors cannot form a hairline.
    # Actually parent complained about lines when scaled. Use 1x nearest, 12px gap.
    tw, th = int(cw * scale) if False else 104, 136  # noqa  — wait, cw from last loop

    # fix: use first row's cw/ch
    if not rows_data:
        return None
    cw, ch = rows_data[0][3], rows_data[0][4]
    tw, th = 104, 136
    label_w = 90
    title_h = 28
    n = len(rows_data)
    W = label_w + (1 + max_back) * (tw + gap) + gap
    H = title_h + n * (th + gap) + gap
    canv = Image.new('RGB', (W, H), (0, 0, 0))
    d = ImageDraw.Draw(canv)
    title = f'{HOOD_LABEL[(who, look)]} — BACK hood in every pose. Side-view reference at left.'
    d.text((8, 6), title, font=font, fill=(230, 226, 220))
    for i, (label, side, backs, _, _) in enumerate(rows_data):
        y = title_h + gap + i * (th + gap)
        d.text((6, y + th // 2 - 6), label, font=font_s, fill=(180, 180, 186))
        paste_rgba_on_black(canv, side.resize((tw, th), Image.Resampling.NEAREST), (label_w, y))
        for c, cell in enumerate(backs):
            x = label_w + (1 + c) * (tw + gap)
            paste_rgba_on_black(canv, cell.resize((tw, th), Image.Resampling.NEAREST), (x, y))
    path = REVIEW / f'hoods_back_{who}_{look}.png'
    canv.save(path)
    return path


def write_readme(smear_stats):
    lines = [
        'skirts_v3 — third pass (held back from Erik until motion reads as animation)',
        '',
        'MOTION: walk cycles were redrawn again with undamped secondary motion.',
        'Side views: the hem kicks forward on contact and trails on passing; fabric',
        'follows the leading leg and drags a frame behind. Front/back: the hem sways',
        'side to side and pleats open (contact) and close (passing). Waist bobs with',
        'the stride. Compared against Aoi’s default school-skirt walk; long garments',
        'put that motion into the cloth (legs are hidden). Side-by-side GIFs are in',
        'each set as <slug>_vs_default_{front,left,right,back}.gif.',
        '',
        'ARTIFACTS: leftover outline crumbs on long-coat side views were cleaned.',
        'Every walk frame was scanned for disconnected fragments.',
        '',
        'HOODS:',
        '  Floating white rectangles on Ryo hoodie/rider jog and jog_cap were IN the',
        '  game sheets (run-cycle motion smears), not only the preview. They were',
        '  erased from the source webps. Thin horizontal lines on walk_cap / rdy_cap',
        '  were a preview-tool artifact (RGB paste onto a purple canvas + scaling).',
        '  Previews are now composited on black, nearest-neighbour, with a 10–12px',
        '  gap, and are never LANCZOS-scaled.',
        '  Back hoods were redrawn with a visible rim, a dark opening at the nape,',
        '  side highlight and a contact shadow. Hair and FOX RUN stay on top.',
        '',
        'Files:',
    ]
    for (who, look), slug in SLUG.items():
        lines.append(f'  {slug}_walk.png')
        for face in FACES:
            lines.append(f'  {slug}_walk_{face}.gif')
            lines.append(f'  {slug}_vs_default_{face}.gif')
    lines.append('  hoods_back_ryo_hoodie.png')
    lines.append('  hoods_back_aoi_hoodie.png')
    lines.append('  hoods_back_ryo_rider.png')
    if smear_stats:
        lines.append('')
        lines.append('White-smear pixels removed:')
        for s in smear_stats:
            lines.append('  ' + s)
    REVIEW.joinpath('README.txt').write_text('\n'.join(lines) + '\n')


def main():
    REVIEW.mkdir(parents=True, exist_ok=True)
    print('== walk crumb cleanup ==', flush=True)
    n = clean_walk_crumbs()
    print(f'  dropped {n} crumb pixels', flush=True)

    print('== hood smears + back hood redraw ==', flush=True)
    smear_stats = []
    for who, look in sorted(HOODS):
        for sheet in HOOD_SHEETS + ['amb', 'cact', 'pat', 'gym', 'gpick', 'gplant', 'ppick', 'cin']:
            src = WORLD / f'of_{who}_{look}_{sheet}.webp'
            if not src.exists():
                continue
            # only smear-clean non-back-row sheets; process_hood_sheet does both when in HOOD_SHEETS
            if sheet in HOOD_SHEETS:
                res = process_hood_sheet(who, look, sheet)
                if res:
                    smears, hoods, _ = res
                    msg = f'{who} {look} {sheet}: smears={smears} back-hoods={hoods}'
                    print('  ' + msg, flush=True)
                    smear_stats.append(msg)
            else:
                im = Image.open(src).convert('RGBA')
                cols, rows, cw, ch, faces = grid_of(who, sheet, im)
                out = im.copy()
                tot = 0
                for r in range(rows):
                    for c in range(cols):
                        cell = arr(im.crop((c * cw, r * ch, c * cw + cw, r * ch + ch)))
                        cell, ns = clean_white_smears(cell)
                        tot += ns
                        if ns:
                            out.paste(to_img(cell), (c * cw, r * ch))
                if tot:
                    out.save(src, 'WEBP', lossless=True, exact=True, quality=100, method=6)
                msg = f'{who} {look} {sheet}: smears={tot} back-hoods=0'
                print('  ' + msg, flush=True)
                smear_stats.append(msg)

    print('== rebuild skirts_v3 previews ==', flush=True)
    for who, look in LOOKS:
        slug = SLUG[(who, look)]
        p = build_walk_sheet(who, look, slug)
        print('  sheet', p, flush=True)
        for g in build_walk_gifs(who, look, slug):
            print('  gif', g, flush=True)
    for who, look in sorted(HOODS):
        p = build_hood_sheet(who, look)
        print('  hood', p, flush=True)
    write_readme(smear_stats)
    print('DONE', flush=True)


if __name__ == '__main__':
    main()
