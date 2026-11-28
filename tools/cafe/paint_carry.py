#!/usr/bin/env python3
"""v6568-cafe (Erik t722u): hand-draw crate-carry walk/idle sheets for Ryo and Aoi.

The live game only ever composited IMG.cf_crate as a CSS .wcarry overlay on the normal
walk cycle (hands still in pockets), which is why the crate floated. This paints new
8x4 walk sheets (same grid as ryo_walk) with the crate held at the chest and new arms
gripping it, for the school uniform and every of_* walk sheet present in world/.

usage: paint_carry.py <worktree>
output: world/ryo_carry.webp, world/aoi_carry.webp, world/of_{ryo,aoi}_<id>_carry.webp
"""
import sys, math, os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops

WT = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/v6568/cafe')
WORLD, CK = WT / 'world', WT / 'ck'
OUT = (28, 22, 34, 255)
COLS, ROWS = 8, 4

def load_crate():
    p = Path('/tmp/cf_crate.png')
    if p.exists():
        return Image.open(p).convert('RGBA')
    # fallback: tiny wood crate
    im = Image.new('RGBA', (72, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([8, 16, 64, 60], 3, fill=(170, 110, 50, 255), outline=OUT, width=3)
    d.rectangle([8, 16, 64, 28], fill=(196, 140, 70, 255), outline=OUT, width=2)
    return im

CRATE = load_crate()

def school_walk(who):
    if who == 'ryo' and (CK / 'ryo_walk.webp').exists():
        return Image.open(CK / 'ryo_walk.webp').convert('RGBA')
    alt = Path(f'/tmp/{who}_walk.webp')
    if alt.exists():
        return Image.open(alt).convert('RGBA')
    raise SystemExit('missing school walk for ' + who)

def frame_of(sheet, col, row):
    w, h = sheet.size
    cw, ch = w // COLS, h // ROWS
    return sheet.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch)).copy(), cw, ch

def is_skin(px):
    r, g, b, a = px
    if a < 200: return False
    return 175 <= r <= 255 and 120 <= g <= 230 and 90 <= b <= 190 and r > g + 8 and g >= b - 5

def is_outline(px):
    r, g, b, a = px
    return a > 200 and r < 50 and g < 45 and b < 55

def is_red_shirt(px):
    r, g, b, a = px
    return a > 200 and r > 120 and r > g + 60 and r > b + 40 and g < 90

def sample_color(fr, box, pred=None, min_a=200, reject=None):
    x0, y0, x1, y1 = [int(v) for v in box]
    w, h = fr.size
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(w, x1), min(h, y1)
    acc = [0, 0, 0]; n = 0
    px = fr.load()
    for y in range(y0, y1):
        for x in range(x0, x1):
            p = px[x, y]
            if p[3] < min_a: continue
            if is_outline(p): continue
            if reject and reject(p): continue
            if pred and not pred(p): continue
            acc[0] += p[0]; acc[1] += p[1]; acc[2] += p[2]; n += 1
    if n < 6: return None
    return (acc[0] // n, acc[1] // n, acc[2] // n, 255)

def find_bbox(fr):
    b = fr.split()[-1].getbbox()
    return b or (0, 0, fr.size[0], fr.size[1])

def rr(d, box, fill, rad=4, ow=2, outline=OUT):
    d.rounded_rectangle(box, radius=rad, fill=fill, outline=outline if ow else None, width=ow if ow else 0)

def ellipse(d, box, fill, ow=2, outline=OUT):
    d.ellipse(box, fill=fill, outline=outline if ow else None, width=ow if ow else 0)

def limb(d, p0, p1, width, fill, outline=OUT, ow=2):
    import math
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L * width / 2, dx / L * width / 2
    pts = [(p0[0] + nx, p0[1] + ny), (p1[0] + nx, p1[1] + ny),
           (p1[0] - nx, p1[1] - ny), (p0[0] - nx, p0[1] - ny)]
    d.polygon(pts, fill=fill)
    if ow:
        d.line(pts + [pts[0]], fill=outline, width=ow, joint='curve')
    r = max(2, width / 2)
    ellipse(d, [p0[0] - r, p0[1] - r, p0[0] + r, p0[1] + r], fill, ow, outline)
    ellipse(d, [p1[0] - r, p1[1] - r, p1[0] + r, p1[1] + r], fill, ow, outline)

def hand(d, x, y, skin, r=4.5):
    ellipse(d, [x - r, y - r, x + r, y + r], skin, 2)

def paint_crate(dst, cx, cy, scale, flip=False):
    w, h = int(CRATE.size[0] * scale), int(CRATE.size[1] * scale)
    im = CRATE.resize((max(8, w), max(8, h)), Image.Resampling.LANCZOS)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    x, y = int(cx - im.size[0] / 2), int(cy - im.size[1] / 2)
    sh = Image.new('RGBA', dst.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.ellipse([x + 4, y + im.size[1] - 6, x + im.size[0] - 2, y + im.size[1] + 5], fill=(20, 16, 24, 60))
    dst.alpha_composite(sh)
    dst.alpha_composite(im, (x, y))
    return (x, y, x + im.size[0], y + im.size[1])

def cover_pockets(fr, dir_, jacket):
    """Small dabs only — hide in-pocket hands without painting over the legs."""
    w, h = fr.size
    bx = find_bbox(fr)
    cx = (bx[0] + bx[2]) / 2
    d = ImageDraw.Draw(fr)
    if dir_ == 0:
        for side in (-1, 1):
            hx = cx + side * 26
            rr(d, [hx - 7, h * 0.56, hx + 7, h * 0.64], jacket, 3, 0)
    elif dir_ in (1, 2):
        hx = cx + (8 if dir_ == 2 else -8)
        rr(d, [hx - 6, h * 0.55, hx + 6, h * 0.63], jacket, 3, 0)

def paint_front(fr, col, sleeve, skin, pants, bob):
    bx = find_bbox(fr)
    cx = (bx[0] + bx[2]) / 2
    top, bot = bx[1], bx[3]
    cover_pockets(fr, 0, sleeve)
    d = ImageDraw.Draw(fr)
    sy = top + (bot - top) * 0.28
    sl, sr = bx[0] + 10, bx[2] - 10
    crate_cy = top + (bot - top) * 0.41 + bob
    # upper arms (navy/sleeve) behind the crate
    limb(d, (sl, sy), (cx - 22, crate_cy - 4), 9.5, sleeve)
    limb(d, (sr, sy), (cx + 22, crate_cy - 4), 9.5, sleeve)
    box = paint_crate(fr, cx, crate_cy + 1, 0.54)
    d = ImageDraw.Draw(fr)
    x0, y0, x1, y1 = box
    midy = (y0 + y1) / 2 + 3
    # forearms to the crate sides
    limb(d, (cx - 24, crate_cy - 6), (x0 + 5, midy), 6.5, skin)
    limb(d, (cx + 24, crate_cy - 6), (x1 - 5, midy), 6.5, skin)
    hand(d, x0 + 6, midy, skin, 4.5)
    hand(d, x1 - 6, midy, skin, 4.5)
    return fr

def paint_side(fr, dir_, col, sleeve, skin, pants, bob):
    bx = find_bbox(fr)
    cx = (bx[0] + bx[2]) / 2
    top, bot = bx[1], bx[3]
    fwd = -1 if dir_ == 1 else 1
    cover_pockets(fr, dir_, sleeve)
    d = ImageDraw.Draw(fr)
    sx, sy = cx + fwd * 2, top + (bot - top) * 0.29
    crate_cx = cx + fwd * 14
    crate_cy = top + (bot - top) * 0.47 + bob
    # far arm behind the crate
    limb(d, (sx, sy), (crate_cx + fwd * 8, crate_cy - 8), 7, sleeve)
    limb(d, (crate_cx + fwd * 8, crate_cy - 8), (crate_cx + fwd * 12, crate_cy + 4), 6, skin)
    paint_crate(fr, crate_cx, crate_cy, 0.50, flip=(dir_ == 1))
    d = ImageDraw.Draw(fr)
    # near arm hugging the crate
    limb(d, (sx, sy + 3), (crate_cx - fwd * 2, crate_cy - 2), 7.5, sleeve)
    limb(d, (crate_cx - fwd * 2, crate_cy - 2), (crate_cx + fwd * 4, crate_cy + 11), 6, skin)
    hand(d, crate_cx + fwd * 12, crate_cy + 4, skin, 4)
    hand(d, crate_cx + fwd * 4, crate_cy + 11, skin, 4.5)
    return fr

def paint_back(fr, col, sleeve, skin, pants, bob):
    bx = find_bbox(fr)
    cx = (bx[0] + bx[2]) / 2
    top, bot = bx[1], bx[3]
    w, h = fr.size
    body = fr.copy()
    crate_cy = top + (bot - top) * 0.40 + bob
    paint_crate(fr, cx, crate_cy, 0.52)
    # restore head + a spine band so the crate sits in front of him (only sides/top peek)
    mid = Image.new('RGBA', fr.size, (0, 0, 0, 0))
    head_cut = int(top + (bot - top) * 0.36)
    mid.paste(body.crop((0, 0, w, head_cut)), (0, 0))
    x0, x1 = int(cx - 14), int(cx + 14)
    y1 = int(crate_cy + 10)
    mid.paste(body.crop((x0, head_cut, x1, y1)), (x0, head_cut))
    # also restore the lower back / legs entirely (crate is at chest)
    mid.paste(body.crop((0, int(crate_cy + 14), w, h)), (0, int(crate_cy + 14)))
    fr.alpha_composite(mid)
    d = ImageDraw.Draw(fr)
    sy = top + (bot - top) * 0.29
    limb(d, (cx - 24, sy), (cx - 28, crate_cy + 6), 7, sleeve)
    limb(d, (cx + 24, sy), (cx + 28, crate_cy + 6), 7, sleeve)
    limb(d, (cx - 28, crate_cy + 6), (cx - 20, crate_cy + 16), 6, skin)
    limb(d, (cx + 28, crate_cy + 6), (cx + 20, crate_cy + 16), 6, skin)
    hand(d, cx - 20, crate_cy + 16, skin, 4)
    hand(d, cx + 20, crate_cy + 16, skin, 4)
    return fr

def palettes(fr, dir_):
    bx = find_bbox(fr)
    cx, top, bot = (bx[0] + bx[2]) / 2, bx[1], bx[3]
    skin = sample_color(fr, (cx - 18, top + 8, cx + 18, top + 55), is_skin) or (244, 203, 164, 255)
    # sleeves: OUTER shoulders, skip the chest (red shirt / logos)
    sl = sample_color(fr, (bx[0] + 2, top + 62, cx - 16, top + 105), reject=is_red_shirt)
    sr = sample_color(fr, (cx + 16, top + 62, bx[2] - 2, top + 105), reject=is_red_shirt)
    if sl and sr:
        sleeve = tuple((a + b) // 2 for a, b in zip(sl, sr))
    else:
        sleeve = sl or sr or (38, 38, 50, 255)
    pants = sample_color(fr, (cx - 16, bot - 70, cx + 16, bot - 28), reject=is_red_shirt) or (31, 32, 41, 255)
    return sleeve, skin, pants

def paint_sheet(src, who, oid):
    w, h = src.size
    cw, ch = w // COLS, h // ROWS
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for row in range(ROWS):
        for col in range(COLS):
            fr, _, _ = frame_of(src, col, row)
            sleeve, skin, pants = palettes(fr, row)
            bob = 1.5 if col % 2 else -1.0  # walk bob
            if row == 0:
                fr = paint_front(fr, col, sleeve, skin, pants, bob)
            elif row in (1, 2):
                fr = paint_side(fr, row, col, sleeve, skin, pants, bob)
            else:
                fr = paint_back(fr, col, sleeve, skin, pants, bob)
            out.paste(fr, (col * cw, row * ch))
    return out

def save_webp(im, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, 'WEBP', quality=92, method=6, lossless=False)
    print('wrote', path.name, im.size)

def main():
    jobs = []
    for who in ('ryo', 'aoi'):
        jobs.append((school_walk(who), who, None, WORLD / (who + '_carry.webp')))
        for p in sorted(WORLD.glob('of_%s_*_walk.webp' % who)):
            oid = p.name[len('of_%s_' % who):-len('_walk.webp')]
            jobs.append((Image.open(p).convert('RGBA'), who, oid, WORLD / ('of_%s_%s_carry.webp' % (who, oid))))
    missing, done = [], []
    for src, who, oid, dest in jobs:
        if src.size[0] % COLS or src.size[1] % ROWS:
            missing.append('%s %s unexpected size %s' % (who, oid, src.size))
            continue
        im = paint_sheet(src, who, oid)
        save_webp(im, dest)
        done.append(dest.name)
    print('painted', len(done), 'sheets; notes:', missing or 'none')
    # contact strip of school Ryo for review
    ryo = Image.open(WORLD / 'ryo_carry.webp')
    cw, ch = ryo.size[0] // COLS, ryo.size[1] // ROWS
    strip = Image.new('RGBA', (cw * 4, ch * 2), (16, 14, 20, 255))
    # row0: idle (col 0) of each dir; row1: walk (col 2)
    for d in range(4):
        for i, c in enumerate((0, 2)):
            strip.paste(ryo.crop((c * cw, d * ch, (c + 1) * cw, (d + 1) * ch)), (d * cw, i * ch))
    (WT / 'tools/cafe').mkdir(exist_ok=True)
    strip.save('/tmp/ryo_carry_sample.png')
    print('sample /tmp/ryo_carry_sample.png')

if __name__ == '__main__':
    main()
