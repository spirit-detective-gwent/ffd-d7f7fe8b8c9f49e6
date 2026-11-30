#!/usr/bin/env python3
"""v6568-cafe (t722u / t729u): hand-draw carry walk sheets for crate and hurdle.

Same idea as the v6.5.32 first-aid ("bandage-box") reach/lift stills (wkitryo_* in
afd0b2e): bake the held object into character frames instead of a CSS overlay on
the normal walk cycle. 8x4 sheets, school + every of_*_walk in world/.

usage: paint_carry.py <worktree>
output: world/{ryo,aoi}_carry.webp, world/of_{ryo,aoi}_*_carry.webp
        world/{ryo,aoi}_hcarry.webp, world/of_{ryo,aoi}_*_hcarry.webp
"""
import math, sys
from pathlib import Path
from PIL import Image, ImageDraw

WT = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/cafe')
WORLD, CK = WT / 'world', WT / 'ck'
OUT = (28, 22, 34, 255)
COLS, ROWS = 8, 4

def load_prop(candidates, fallback_size, paint_fallback):
    for p in candidates:
        if p.exists():
            return Image.open(p).convert('RGBA')
    im = Image.new('RGBA', fallback_size, (0, 0, 0, 0))
    paint_fallback(ImageDraw.Draw(im))
    return im

def _fb_crate(d):
    d.rounded_rectangle([8, 16, 64, 60], 3, fill=(170, 110, 50, 255), outline=OUT, width=3)
    d.rectangle([8, 16, 64, 28], fill=(196, 140, 70, 255), outline=OUT, width=2)

def _fb_hurdle(d):
    # posts + top bar + base, hollow middle
    d.rectangle([8, 28, 16, 40], fill=(232, 196, 70, 255), outline=OUT, width=2)
    d.rectangle([48, 28, 56, 40], fill=(232, 196, 70, 255), outline=OUT, width=2)
    d.rectangle([8, 10, 56, 20], fill=(200, 70, 80, 255), outline=OUT, width=2)
    d.rectangle([6, 38, 58, 46], fill=(196, 150, 80, 255), outline=OUT, width=2)

CRATE = load_prop([Path('/tmp/cf_crate.png'), WORLD / 'cf_crate.webp'], (72, 64), _fb_crate)
HURDLE = load_prop([WORLD / 'sf_hurdle.webp', Path('/tmp/sf_hurdle.png')], (64, 48), _fb_hurdle)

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

def ellipse(d, box, fill, ow=2, outline=OUT):
    d.ellipse(box, fill=fill, outline=outline if ow else None, width=ow if ow else 0)

def limb(d, p0, p1, width, fill, outline=OUT, ow=2):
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

def paint_prop(dst, prop, cx, cy, scale, flip=False, shadow=True):
    w, h = int(prop.size[0] * scale), int(prop.size[1] * scale)
    im = prop.resize((max(8, w), max(8, h)), Image.Resampling.LANCZOS)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    x, y = int(cx - im.size[0] / 2), int(cy - im.size[1] / 2)
    if shadow:
        sh = Image.new('RGBA', dst.size, (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh)
        sd.ellipse([x + 6, y + im.size[1] - 4, x + im.size[0] - 4, y + im.size[1] + 3], fill=(20, 16, 24, 40))
        dst.alpha_composite(sh)
    dst.alpha_composite(im, (x, y))
    return (x, y, x + im.size[0], y + im.size[1])

def cover_back_pockets(fr, jacket):
    """Hide the 'hands in pockets' bumps on the back of the jacket."""
    bx = find_bbox(fr)
    cx = (bx[0] + bx[2]) / 2
    h = fr.size[1]
    d = ImageDraw.Draw(fr)
    for side in (-1, 1):
        hx = cx + side * 18
        d.rounded_rectangle([hx - 10, h * 0.54, hx + 10, h * 0.66], 5, fill=jacket)

def paint_front(fr, prop, kind, sleeve, skin, bob):
    bx = find_bbox(fr)
    cx = (bx[0] + bx[2]) / 2
    top, bot = bx[1], bx[3]
    d = ImageDraw.Draw(fr)
    sy = top + (bot - top) * 0.28
    sl, sr = bx[0] + 10, bx[2] - 10
    scale = 1.28 if kind == 'hurdle' else 0.54
    crate_cy = top + (bot - top) * (0.44 if kind == 'hurdle' else 0.41) + bob
    limb(d, (sl, sy), (cx - 22, crate_cy - 4), 9.5, sleeve)
    limb(d, (sr, sy), (cx + 22, crate_cy - 4), 9.5, sleeve)
    box = paint_prop(fr, prop, cx, crate_cy + 1, scale)
    d = ImageDraw.Draw(fr)
    x0, y0, x1, y1 = box
    midy = (y0 + y1) / 2 + (6 if kind == 'hurdle' else 3)
    # hands on the side posts (hurdle) or crate sides
    hx0, hx1 = x0 + (10 if kind == 'hurdle' else 5), x1 - (10 if kind == 'hurdle' else 5)
    limb(d, (cx - 24, crate_cy - 6), (hx0, midy), 6.5, skin)
    limb(d, (cx + 24, crate_cy - 6), (hx1, midy), 6.5, skin)
    hand(d, hx0, midy, skin, 4.5)
    hand(d, hx1, midy, skin, 4.5)
    return fr

def paint_side(fr, dir_, prop, kind, sleeve, skin, bob):
    bx = find_bbox(fr)
    cx = (bx[0] + bx[2]) / 2
    top, bot = bx[1], bx[3]
    fwd = -1 if dir_ == 1 else 1
    d = ImageDraw.Draw(fr)
    sx, sy = cx + fwd * 2, top + (bot - top) * 0.29
    scale = 1.05 if kind == 'hurdle' else 0.52
    crate_cx = cx + fwd * (18 if kind == 'hurdle' else 16)
    crate_cy = top + (bot - top) * 0.42 + bob
    limb(d, (sx, sy), (crate_cx + fwd * 8, crate_cy - 8), 7.5, sleeve)
    limb(d, (crate_cx + fwd * 8, crate_cy - 8), (crate_cx + fwd * 12, crate_cy + 4), 6.5, skin)
    paint_prop(fr, prop, crate_cx, crate_cy, scale, flip=(dir_ == 1))
    d = ImageDraw.Draw(fr)
    limb(d, (sx, sy + 3), (crate_cx - fwd * 2, crate_cy - 2), 8, sleeve)
    limb(d, (crate_cx - fwd * 2, crate_cy - 2), (crate_cx + fwd * 4, crate_cy + 11), 6.5, skin)
    hand(d, crate_cx + fwd * 12, crate_cy + 4, skin, 4)
    hand(d, crate_cx + fwd * 4, crate_cy + 11, skin, 4.5)
    return fr

def paint_back(fr, prop, kind, sleeve, skin, jacket, bob):
    bx = find_bbox(fr)
    cx = (bx[0] + bx[2]) / 2
    top, bot = bx[1], bx[3]
    w, h = fr.size
    body = fr.copy()
    scale = 1.55 if kind == 'hurdle' else 0.85
    crate_cy = top + (bot - top) * 0.42 + bob
    paint_prop(fr, prop, cx, crate_cy, scale, shadow=False)
    # body on top: full head, a narrow chest so the prop's sides peek,
    # a medium torso down to the hips (hides hanging pocket-hands), then full legs
    mid = Image.new('RGBA', fr.size, (0, 0, 0, 0))
    head_cut = int(top + (bot - top) * 0.34)
    mid.paste(body.crop((0, 0, w, head_cut)), (0, 0))
    y_prop = int(crate_cy + (16 if kind == 'crate' else 18))
    y_hip = int(top + (bot - top) * 0.68)
    x0, x1 = int(cx - 16), int(cx + 16)
    mid.paste(body.crop((x0, head_cut, x1, y_prop)), (x0, head_cut))
    x2, x3 = int(cx - 22), int(cx + 22)
    mid.paste(body.crop((x2, y_prop, x3, y_hip)), (x2, y_prop))
    mid.paste(body.crop((0, y_hip, w, h)), (0, y_hip))
    fr.alpha_composite(mid)
    d = ImageDraw.Draw(fr)
    sy = top + (bot - top) * 0.29
    # hands grip just outside the torso, not the far ends of a wide hurdle
    hx = 30 if kind == 'hurdle' else 28
    limb(d, (cx - 22, sy), (cx - hx, crate_cy + 4), 8, sleeve)
    limb(d, (cx + 22, sy), (cx + hx, crate_cy + 4), 8, sleeve)
    limb(d, (cx - hx, crate_cy + 4), (cx - hx + 2, crate_cy + 14), 6.5, skin)
    limb(d, (cx + hx, crate_cy + 4), (cx + hx - 2, crate_cy + 14), 6.5, skin)
    hand(d, cx - hx + 2, crate_cy + 14, skin, 4.2)
    hand(d, cx + hx - 2, crate_cy + 14, skin, 4.2)
    return fr

def palettes(fr):
    bx = find_bbox(fr)
    cx, top, bot = (bx[0] + bx[2]) / 2, bx[1], bx[3]
    skin = sample_color(fr, (cx - 18, top + 8, cx + 18, top + 55), is_skin) or (244, 203, 164, 255)
    sl = sample_color(fr, (bx[0] + 2, top + 62, cx - 16, top + 105), reject=is_red_shirt)
    sr = sample_color(fr, (cx + 16, top + 62, bx[2] - 2, top + 105), reject=is_red_shirt)
    if sl and sr:
        sleeve = tuple((a + b) // 2 for a, b in zip(sl, sr))
    else:
        sleeve = sl or sr or (38, 38, 50, 255)
    jacket = sample_color(fr, (cx - 12, top + 90, cx + 12, top + 130), reject=is_red_shirt) or sleeve
    return sleeve, skin, jacket

def paint_sheet(src, prop, kind):
    w, h = src.size
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    cw, ch = w // COLS, h // ROWS
    for row in range(ROWS):
        for col in range(COLS):
            fr, _, _ = frame_of(src, col, row)
            sleeve, skin, jacket = palettes(fr)
            # walk bob so the held prop moves with the stride
            bob = (2.4 if col % 2 else -1.6) + (0.8 if col % 4 == 2 else 0)
            if row == 0:
                fr = paint_front(fr, prop, kind, sleeve, skin, bob)
            elif row in (1, 2):
                fr = paint_side(fr, row, prop, kind, sleeve, skin, bob)
            else:
                fr = paint_back(fr, prop, kind, sleeve, skin, jacket, bob)
            out.paste(fr, (col * cw, row * ch))
    return out

def save_webp(im, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, 'WEBP', quality=92, method=6, lossless=False)
    print('wrote', path.name, im.size)

def walk_jobs(who):
    jobs = [(school_walk(who), who, None)]
    for p in sorted(WORLD.glob('of_%s_*_walk.webp' % who)):
        oid = p.name[len('of_%s_' % who):-len('_walk.webp')]
        jobs.append((Image.open(p).convert('RGBA'), who, oid))
    return jobs

def dest_for(who, oid, suffix):
    if oid is None:
        return WORLD / ('%s_%s.webp' % (who, suffix))
    return WORLD / ('of_%s_%s_%s.webp' % (who, oid, suffix))

def make_gifs(review):
    review.mkdir(parents=True, exist_ok=True)
    specs = [
        ('ryo_carry', 'carry_ryo_school.gif'),
        ('aoi_carry', 'carry_aoi_school.gif'),
        ('of_ryo_yankii_carry', 'carry_ryo_yankii.gif'),
        ('ryo_hcarry', 'hurdle_ryo_school.gif'),
        ('aoi_hcarry', 'hurdle_aoi_school.gif'),
    ]
    for stem, name in specs:
        p = WORLD / (stem + '.webp')
        if not p.exists():
            print('skip gif, missing', p.name)
            continue
        sheet = Image.open(p).convert('RGBA')
        cw, ch = sheet.size[0] // COLS, sheet.size[1] // ROWS
        # 4 directions in a row, 8-frame walk loop, 2x nearest, dark ground
        frames = []
        for col in range(COLS):
            row_im = Image.new('RGBA', (cw * 4 + 9, ch + 6), (24, 22, 30, 255))
            for d in range(4):
                fr = sheet.crop((col * cw, d * ch, (col + 1) * cw, (d + 1) * ch))
                row_im.paste(fr, (d * (cw + 3) + 3, 3), fr)
            frames.append(row_im.resize((row_im.size[0] * 2, row_im.size[1] * 2), Image.Resampling.NEAREST).convert('P', palette=Image.ADAPTIVE, colors=128))
        out = review / name
        frames[0].save(out, save_all=True, append_images=frames[1:], loop=0, duration=90, optimize=False, disposal=2)
        print('gif', out, 'frames', len(frames))

def main():
    kinds = [('crate', 'carry', CRATE), ('hurdle', 'hcarry', HURDLE)]
    done, notes = [], []
    for who in ('ryo', 'aoi'):
        for src, who_, oid in walk_jobs(who):
            if src.size[0] % COLS or src.size[1] % ROWS:
                notes.append('%s %s unexpected size %s' % (who_, oid, src.size))
                continue
            for kind, suffix, prop in kinds:
                im = paint_sheet(src, prop, kind)
                dest = dest_for(who_, oid, suffix)
                save_webp(im, dest)
                done.append(dest.name)
    print('painted', len(done), 'sheets; notes:', notes or 'none')
    make_gifs(Path('/workspace/fff-testenv/out/v6568/review_cafe'))

if __name__ == '__main__':
    main()
