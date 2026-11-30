"""v6568-tourney (Erik t718u / t719u): reconnect long coats/skirts at the waist on side views
and non-front/back poses, and add hanging hoods. Front and back standing frames are left untouched.
"""
from __future__ import annotations
import math, os, shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[3]
WORLD = ROOT / 'world'
EXT = Path('/workspace/fff-testenv/work/tourney_work/uni/ext')
EXTW = Path('/workspace/fff-testenv/work/tourney_work/uni/world')  # ambv, gym, gplant, ppick bases
INK = (22, 18, 28, 255)

GRIDS = {
    'walk': (8, 4, 208, 272, ['front','left','right','back']),
    'jog':  (12, 4, 208, 272, ['front','left','right','back']),  # aoi jog is 8 cols, detected from size
    'rdy':  (4, 4, 208, 272, ['front','left','right','back']),
    'kn':   (4, 4, 208, 272, ['front','left','right','back']),
    'sparkn': (4, 4, 208, 272, ['front','left','right','back']),
    'amb':  (5, 2, 384, 320, ['right','right']),
    'ambv': (5, 4, 384, 448, ['front','front','back','back']),
    'gym':  (8, 3, 208, 272, ['right','right','right']),
    'cact': (6, 5, 208, 272, ['front']*5),
    'pat':  (10, 1, 208, 272, ['right']),
    'cin':  (6, 1, 208, 272, ['right']),
    'gpick': (6, 1, 208, 272, ['front']),
    'gplant': (6, 1, 208, 272, ['front']),
    'ppick': (6, 1, 208, 272, ['front']),
    'walk_cap': (8, 4, 208, 272, ['front','left','right','back']),
    'jog_cap':  (12, 4, 208, 272, ['front','left','right','back']),
    'rdy_cap':  (4, 4, 208, 272, ['front','left','right','back']),
}

# looks that need the waist/garment fix (long coat or long skirt)
COAT = {  # one-piece long coat: lower panel must continue the jacket
    ('ryo', 'yankii'), ('ryo', 'yankiil'), ('ryo', 'yankiis'),
    ('ryo', 'nightrun'),
    ('aoi', 'yankii'), ('aoi', 'yankiil'), ('aoi', 'yankiis'),  # white long coat + navy skirt; coat is the long piece
}
SKIRT = {  # short top + long skirt: skirt must start at the waist, under the top
    ('aoi', 'yuhappi'), ('aoi', 'kitsune'),
    ('aoi', 'yankii'), ('aoi', 'yankiil'), ('aoi', 'yankiis'),
}
# Aoi yankii is both: long white coat AND navy skirt at the hem. Treat as coat (one long garment)
# with a navy lower section. We'll handle that as 'coat' with a skirt hem color.

HOODS = {('ryo', 'hoodie'), ('aoi', 'hoodie'), ('ryo', 'rider')}

def grid_of(w, sheet, im):
    key = sheet.replace('_cap','') if sheet.endswith('_cap') else sheet
    cols, rows, cw, ch, faces = GRIDS[sheet]
    W, H = im.size
    # aoi jog is 8 cols; ryo jog is 12
    if key in ('jog',) and w == 'aoi':
        cols = 8
    # trust file size if it disagrees on cols
    if W % cw == 0:
        cols = W // cw
    if H % ch == 0:
        rows = H // ch
    faces = (faces * rows)[:rows]
    return cols, rows, cw, ch, faces

def arr(im):
    return np.asarray(im.convert('RGBA')).copy()

def to_img(a):
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def lum(p):
    return 0.3*int(p[0]) + 0.59*int(p[1]) + 0.11*int(p[2])

def opaque(a, y, t=40):
    return np.where(a[y, :, 3] > t)[0]

def row_span(a, y, t=40):
    xs = opaque(a, y, t)
    if len(xs) == 0: return None
    return int(xs[0]), int(xs[-1])

def body_bbox(a, t=40):
    ys, xs = np.where(a[:, :, 3] > t)
    if len(xs) == 0: return 0, a.shape[0]-1, 0, a.shape[1]-1
    return int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())

def palette_around(a, mask):
    """median RGB of masked opaque pixels"""
    if mask is None or not mask.any():
        return (40, 40, 48)
    pts = a[mask]
    pts = pts[pts[:, 3] > 40]
    if len(pts) < 8:
        return (40, 40, 48)
    return tuple(int(x) for x in np.median(pts[:, :3], axis=0))

def tri(c):
    b = np.array(c[:3], dtype=float)
    h = np.minimum(255, np.round(b + (255 - b) * 0.28))
    s = np.round(b * 0.62)
    return {'b': tuple(int(x) for x in b),
            'h': tuple(int(x) for x in h),
            's': tuple(int(x) for x in s)}

def is_ink(p, t=40):
    return p[3] > 80 and lum(p) < t

def find_waist_and_box(a, kind='coat'):
    """Return (waist_y, torso_L, torso_R, box_top, box_bot, box_L, box_R).
    waist_y is the last torso-like row before the tacked-on panel.
    """
    h, w = a.shape[:2]
    y0, y1, x0, x1 = body_bbox(a)
    H = max(1, y1 - y0)
    widths = []
    for y in range(y0, y1+1):
        sp = row_span(a, y)
        widths.append((y, (sp[1]-sp[0]+1) if sp else 0, sp))
    # torso band: 0.28..0.52 of body
    t0, t1 = y0 + int(H*0.28), y0 + int(H*0.52)
    torso_ws = [t[1] for t in widths if t0 <= t[0] <= t1 and t[1] > 8]
    torso_w = int(np.median(torso_ws)) if torso_ws else 34
    # find where width jumps and/or a dark horizontal seam appears
    seam = None
    for y in range(y0 + int(H*0.38), min(y1, y0 + int(H*0.72))):
        sp = row_span(a, y)
        if not sp: continue
        # ink ratio on this row (dark pixels near the silhouette interior)
        row = a[y, sp[0]:sp[1]+1]
        ink_frac = np.mean([(p[3] > 80 and lum(p) < 38) for p in row]) if len(row) else 0
        prev = row_span(a, y-2) if y-2 >= 0 else sp
        pw = (prev[1]-prev[0]+1) if prev else torso_w
        ww = sp[1]-sp[0]+1
        jumped = ww >= pw + 8 and ww >= torso_w + 8
        if (ink_frac > 0.18 and ww >= torso_w + 4) or jumped:
            seam = y
            break
    if seam is None:
        # fallback: first row after mid-body that's clearly wider than the torso
        for y in range(y0 + int(H*0.45), min(y1, y0 + int(H*0.75))):
            sp = row_span(a, y)
            if sp and (sp[1]-sp[0]+1) >= torso_w + 10:
                seam = y
                break
    if seam is None:
        seam = y0 + int(H*0.55)
    # waist is a few px above the seam, using torso width
    waist = seam
    for y in range(seam, max(y0 + int(H*0.30), seam-24), -1):
        sp = row_span(a, y)
        if not sp: continue
        if (sp[1]-sp[0]+1) <= torso_w + 4:
            waist = y
            break
    tsp = row_span(a, waist) or row_span(a, waist-2)
    tL, tR = (tsp[0], tsp[1]) if tsp else (w//2-16, w//2+16)
    # box bottom: just above the shoes (bright or sudden shrink near the feet)
    box_bot = y1
    for y in range(y1, seam, -1):
        sp = row_span(a, y)
        if not sp: continue
        row = a[y, sp[0]:sp[1]+1]
        # shoes: high luminance or very small width
        if (sp[1]-sp[0]+1) < torso_w * 0.7:
            box_bot = y - 1
            continue
        med = np.median(row[:, :3], axis=0)
        if lum(med) > 160 and (sp[1]-sp[0]+1) < 40:  # white shoes
            box_bot = y - 1
            continue
        box_bot = y
        break
    # box sides: max span of the lower panel
    bL, bR = tL, tR
    for y in range(seam, box_bot+1):
        sp = row_span(a, y)
        if sp:
            bL, bR = min(bL, sp[0]), max(bR, sp[1])
    return waist, tL, tR, seam, box_bot, bL, bR, y0, y1

def base_cell(who, sheet, c, r, cw, ch):
    key = sheet.replace('_cap', '')
    p = EXT / f'{who}_{key}.webp'
    if not p.exists():
        p = EXTW / f'{who}_{key}.webp'
    if not p.exists():
        # walk as a fallback for caps already handled; gym etc in EXTW or WORLD
        p = WORLD / f'{who}_{key}.webp'
    if not p.exists():
        return None
    im = Image.open(p).convert('RGBA')
    if (c+1)*cw > im.size[0] or (r+1)*ch > im.size[1]:
        return None
    return arr(im.crop((c*cw, r*ch, c*cw+cw, r*ch+ch)))

def is_skin(p):
    r,g,b,a = [int(x) for x in p]
    if a < 40: return False
    return r > 140 and r > g + 10 and g > b - 8 and b > 60 and r-b > 28

def is_shoe_like(p, who='ryo'):
    r,g,b,a = [int(x) for x in p]
    if a < 40: return False
    L = lum(p)
    if who == 'ryo':
        return L > 170  # white sneakers
    # aoi boots: dark
    return L < 80 and a > 80

def fill_poly(draw, pts, fill):
    draw.polygon(pts, fill=fill)

def outline_open(draw, pts, fill=INK, width=2):
    """Stroke a polyline (not a closed top)."""
    if len(pts) < 2: return
    draw.line(pts, fill=fill, width=width, joint='curve')

def shade_point(p, mid, hi, sh):
    """pick tone by a 0..1 shade factor p (0 highlight, 1 shadow)"""
    if p < 0.35:
        return hi
    if p > 0.72:
        return sh
    return mid

def draw_garment(cell, kind, face, motion, who, look, base, cidx):
    """Redraw the lower garment so it flows from the waist. Returns new RGBA array."""
    a = cell.copy()
    h, w = a.shape[:2]
    waist, tL, tR, seam, box_bot, bL, bR, y0, y1 = find_waist_and_box(a, kind)
    # palettes from existing pixels
    mid_mask = np.zeros(a.shape[:2], bool)
    for y in range(max(0, seam+4), min(h, box_bot-4)):
        mid_mask[y, max(0,bL+4):min(w, bR-4)] = True
    mid_mask &= (a[:,:,3] > 80)
    # ignore ink and lining (high sat orange / cyan / white bands)
    sat = (a[:,:,:3].max(axis=2).astype(int) - a[:,:,:3].min(axis=2).astype(int))
    mid_mask &= sat < 40
    mid_mask &= np.array([[lum(a[y,x]) < 140 for x in range(w)] for y in range(h)])
    coat_c = palette_around(a, mid_mask)
    # if detection failed, fall back per look
    FALL = {
        ('ryo','nightrun'): (45, 47, 51),
        ('ryo','yankii'): (28, 26, 36),
        ('ryo','yankiil'): (28, 26, 36),
        ('ryo','yankiis'): (28, 26, 36),
        ('aoi','yankii'): (233, 236, 239),
        ('aoi','yankiil'): (233, 236, 239),
        ('aoi','yankiis'): (233, 236, 239),
        ('aoi','yuhappi'): (33, 48, 93),
        ('aoi','kitsune'): (27, 25, 32),
    }
    if lum(coat_c+(0,)) < 8 or (kind=='skirt' and lum(coat_c+(0,)) > 180):
        coat_c = FALL.get((who, look), coat_c)
    if (who, look) in FALL and abs(lum(coat_c+(0,)) - lum(FALL[(who,look)]+(0,))) > 50:
        coat_c = FALL[(who, look)]
    T = tri(coat_c)
    # lining / stripe
    lining = None
    if who == 'ryo' and look in ('yankii','yankiil','yankiis','nightrun'):
        lining = (224, 84, 30) if look != 'yankiil' else (214, 160, 70)
        if look == 'nightrun':
            lining = (232, 102, 28)
    if who == 'aoi' and look in ('yankii','yankiil','yankiis'):
        lining = (47, 200, 224)
    # navy skirt hem for aoi yankii (coat is white, skirt shows at the bottom)
    skirt_hem = None
    if who == 'aoi' and look in ('yankii','yankiil','yankiis'):
        skirt_hem = (29, 37, 64)

    # shoes / feet: keep pixels from the original near the bottom
    shoe_y = box_bot + 1
    # erase the tacked-on box but keep shoes, hands/skin, and weapons
    out = a.copy()
    for y in range(waist + 1, h):
        for x in range(w):
            p = a[y, x]
            if p[3] < 40: continue
            if y >= shoe_y and (is_shoe_like(p, who) or y > y1 - 18):
                continue
            if is_skin(p):
                continue
            # sword / sheath on Aoi's back (brown-black long object) — keep if it's the blade
            # (handled later by not erasing far-back thin objects); for now keep high-sat brown at the back
            out[y, x] = (0, 0, 0, 0)

    # restore legs/boots from the base sheet where we punched a hole
    if base is not None and base.shape[:2] == a.shape[:2]:
        for y in range(waist, h):
            for x in range(w):
                if out[y, x, 3] > 40: continue
                bp = base[y, x]
                if bp[3] < 40: continue
                if is_skin(bp) or is_shoe_like(bp, who) or (who=='aoi' and lum(bp) < 90 and y > waist + 30):
                    out[y, x] = bp
                elif y > waist + 20:
                    # pants: recast to a dark that matches the look
                    pants = (46, 44, 52) if who=='ryo' else (34, 32, 40)
                    if is_skin(bp):
                        out[y, x] = bp
                    else:
                        # keep value structure
                        L = lum(bp)
                        k = max(0.45, min(1.15, L / 80.0))
                        out[y, x] = (int(pants[0]*k), int(pants[1]*k), int(pants[2]*k), int(bp[3]))

    # geometry of the new garment
    tw = tR - tL + 1
    # motion: trail the hem backward, lift the front a little on run / a stepping walk frame
    facing_left = face == 'left'
    back = 1 if facing_left else -1  # +1 means back is toward +x when facing left? 
    # face left: character looks left, back is on the right (+x)
    # face right: back is on the left (-x)
    trail = 0
    front_lift = 0
    hem_skew = 0  # added to back hem x
    if motion == 'run':
        trail = 10 + (cidx % 3) * 2
        front_lift = 8
        hem_skew = 8
    elif motion == 'walk':
        phase = (cidx % 8) / 8.0
        swing = int(round(5 * math.sin(phase * 2 * math.pi)))
        trail = 3
        hem_skew = swing * back
        front_lift = 2 + abs(swing)//2
    elif motion == 'strike':
        trail = 8
        front_lift = 6
        hem_skew = 6
    elif motion == 'kneel':
        trail = 2
        front_lift = 0
        # coat pools near the knees
    elif motion == 'stance':
        trail = 2

    flare = 7 if kind == 'coat' else 8
    if motion == 'run':
        flare += 4
    # top of garment: overlap the torso so there's no seam
    top = max(y0 + 8, waist - 10)
    # for skirts under a short top, start at the belt/waist (not above the jacket much)
    if kind == 'skirt':
        top = max(y0 + int((y1-y0)*0.42), waist - 4)

    hem_y = min(h - 4, box_bot + (2 if kind=='coat' else 0))
    if motion == 'kneel':
        hem_y = min(h - 4, max(box_bot, waist + int((y1-waist)*0.55)))

    # hem x
    if face in ('left', 'right'):
        if facing_left:
            hemL = tL - 3 - front_lift//2
            hemR = tR + flare + trail + max(0, hem_skew)
        else:
            hemL = tL - flare - trail + min(0, hem_skew)
            hemR = tR + 3 + front_lift//2
    else:
        hemL = tL - flare
        hemR = tR + flare
    hemL = max(2, hemL)
    hemR = min(w-3, hemR)
    # slight curved hem (back longer)
    back_drop = 3 if kind=='coat' else 2
    if motion == 'run':
        back_drop += 5

    # draw onto a transparent layer, then composite under the original torso
    layer = Image.new('RGBA', (w, h), (0,0,0,0))
    d = ImageDraw.Draw(layer)

    # waist x (taper from torso)
    # sample torso edges at `top` and `waist`
    def edge_at(y):
        sp = row_span(a, int(np.clip(y, 0, h-1)))
        return sp if sp else (tL, tR)
    eTop = edge_at(min(waist, top+6))
    # use a slightly tighter top than the full silhouette (arms can be wider) — clamp to torso
    topL = max(eTop[0], tL - 2)
    topR = min(eTop[1], tR + 2)

    # build a smooth trapezoid with a slightly curved hem
    steps = 8
    # left side from top to hem, right side, then hem curve
    def lerp(a,b,t): return a + (b-a)*t
    left = []
    right = []
    for i in range(steps+1):
        t = i/steps
        # ease: stay close to torso for the first 25%, then flare
        ease = t*t if kind=='coat' else t**1.3
        ly = lerp(top, hem_y, t)
        # front side lifts on run
        if face in ('left','right'):
            front_is_left = facing_left
            dropL = 0 if not (front_is_left and t>0.7) else -front_lift * ((t-0.7)/0.3)
            dropR = 0 if not ((not front_is_left) and t>0.7) else -front_lift * ((t-0.7)/0.3)
            if not front_is_left:
                dropL = dropL  # back left when facing right: add back_drop
            # back hem drops
            if facing_left:
                dropR += back_drop * ease
            else:
                dropL += back_drop * ease
        else:
            dropL = dropR = 0
        lx = lerp(topL, hemL, ease)
        rx = lerp(topR, hemR, ease)
        left.append((lx, min(h-2, ly+dropL)))
        right.append((rx, min(h-2, ly+dropR)))
    # hem curve through left[-1] to right[-1]
    pts = left + list(reversed(right))
    pts = [(int(round(x)), int(round(y))) for x,y in pts]
    fill_poly(d, pts, T['b']+(255,))
    # simple shadow along the back side and lower third
    shadow = Image.new('RGBA', (w, h), (0,0,0,0))
    sd = ImageDraw.Draw(shadow)
    if face in ('left','right'):
        back_pts = right if facing_left else left
        # a sliver along the back edge
        sliver = []
        for x,y in back_pts:
            inset = 5 if facing_left else -5
            if not facing_left:
                inset = 5
            else:
                inset = -5
            # wait: facing left, back is right edge, inset toward center is -x
            inset = -6 if facing_left else 6
            sliver.append((x+inset, y))
        band = back_pts + list(reversed(sliver))
        band = [(int(x),int(y)) for x,y in band]
        if len(band) >= 4:
            fill_poly(sd, band, T['s']+(180,))
    # lower shade
    hem_band = left[-4:] + list(reversed(right[-4:]))
    hem_band = [(int(x),int(y)) for x,y in hem_band]
    if len(hem_band) >= 4:
        fill_poly(sd, hem_band, T['s']+(110,))
    layer = Image.alpha_composite(layer, shadow)

    # lining along the front opening (coats only, side view)
    if lining and kind=='coat' and face in ('left','right'):
        lin = Image.new('RGBA', (w,h), (0,0,0,0))
        ld = ImageDraw.Draw(lin)
        front_edge = left if facing_left else right
        Lt = tri(lining)
        for i in range(1, len(front_edge)):
            x0,y0 = front_edge[i-1]; x1,y1 = front_edge[i]
            inward = 3 if facing_left else -3
            ld.line([(x0+inward,y0),(x1+inward,y1)], fill=Lt['b']+(255,), width=2)
        layer = Image.alpha_composite(layer, lin)

    # navy skirt section on Aoi's yankii (lower 28% of the coat)
    if skirt_hem and kind=='coat':
        sk = Image.new('RGBA', (w,h), (0,0,0,0))
        skd = ImageDraw.Draw(sk)
        split = int(lerp(top, hem_y, 0.68))
        low = [(x,y) for x,y in pts if y >= split-2]
        # close along the split
        if len(low) >= 4:
            ST = tri(skirt_hem)
            fill_poly(skd, low, ST['b']+(255,))
        layer = Image.alpha_composite(layer, sk)

    # pleat lines for skirts
    if kind=='skirt':
        pd = ImageDraw.Draw(layer)
        npleat = 5
        for k in range(1, npleat):
            t = k/npleat
            x0 = lerp(topL, topR, t)
            x1 = lerp(hemL, hemR, t)
            pd.line([(x0, top+3), (x1, hem_y-2)], fill=T['s']+(200,), width=1)

    # ink outline: sides + hem only (NOT the waist)
    od = ImageDraw.Draw(layer)
    side_l = [(int(x),int(y)) for x,y in left]
    side_r = [(int(x),int(y)) for x,y in right]
    od.line(side_l, fill=INK, width=2, joint='curve')
    od.line(side_r, fill=INK, width=2, joint='curve')
    hem_line = [side_l[-1], side_r[-1]]
    # a slightly bowed hem
    mx = (side_l[-1][0]+side_r[-1][0])//2
    my = max(side_l[-1][1], side_r[-1][1]) + (1 if kind=='coat' else 0)
    od.line([side_l[-1], (mx, my), side_r[-1]], fill=INK, width=2, joint='curve')

    # composite: garment under the original torso (pixels above the seam that belonged to the body)
    g = arr(layer)
    final = out.copy()
    # paste garment where we erased, and also under the waist overlap
    for y in range(top, h):
        for x in range(w):
            gp = g[y, x]
            if gp[3] < 20: continue
            # keep shoes / skin / sword on top
            op = final[y, x]
            if op[3] > 40 and (is_skin(op) or (y >= shoe_y and is_shoe_like(op, who))):
                continue
            if y <= waist + 2:
                # overlap zone: only fill where we erased (transparent) so the jacket stays on top
                if final[y, x, 3] < 40:
                    final[y, x] = gp
            else:
                if final[y, x, 3] < 40 or y > waist + 2:
                    # don't cover shoes
                    if y >= shoe_y and final[y, x, 3] > 40:
                        continue
                    final[y, x] = gp
    # restore original torso pixels above the waist fully
    for y in range(0, waist + 1):
        for x in range(w):
            if a[y, x, 3] > 40:
                final[y, x] = a[y, x]
    # restore hands/skin everywhere
    for y in range(h):
        for x in range(w):
            if is_skin(a[y, x]):
                final[y, x] = a[y, x]
    # restore Aoi's sword (thin dark/brown object, usually behind her on the right or left)
    if who == 'aoi':
        restore_sword(a, final, waist)
    return final

def restore_sword(src, dst, waist):
    """Keep the sheath/sword pixels from the original (thin brown/black vertical-ish blob)."""
    h, w = src.shape[:2]
    for y in range(h):
        for x in range(w):
            p = src[y, x]
            if p[3] < 40: continue
            r,g,b = int(p[0]),int(p[1]),int(p[2])
            L = lum(p)
            # wood sheath / dark blade: brown or near-black, not the coat/skirt blue or white
            brown = r > g - 5 and g > b + 5 and r > 40 and r < 160 and L < 120 and (r-b) > 15
            black_stick = L < 35 and p[3] > 200
            if not (brown or black_stick): continue
            # prefer pixels near the back of the figure (isolated from the skirt mass)
            dst[y, x] = p

def motion_of(sheet, face, r, c):
    key = sheet.replace('_cap','')
    if key in ('jog','jog_cap') or (key=='gym' and r==0):
        return 'run' if key in ('jog','jog_cap') else 'stance'
    if key == 'jog' or key == 'jog_cap':
        return 'run'
    if key in ('walk','walk_cap'):
        return 'walk'
    if key in ('rdy','rdy_cap'):
        return 'stance'
    if key in ('kn','sparkn'):
        return 'kneel'
    if key in ('amb','ambv'):
        return 'strike'
    if key == 'gym':
        return 'run' if r == 0 else 'stance'
    if key in ('pat','cin'):
        return 'stance'
    return 'walk'

def should_fix_cell(sheet, face, r):
    """Front/back standing frames of 4-facing sheets are approved and kept."""
    key = sheet.replace('_cap','')
    if key in ('walk','jog','rdy','walk_cap','jog_cap','rdy_cap'):
        return face in ('left','right')
    if key in ('kn','sparkn'):
        # fix all kneel facings that are side; also front/back if they have the box
        return face in ('left','right')
    if key in ('cact','gpick','gplant','ppick'):
        return False  # front-facing, approved
    if key == 'ambv':
        return False  # front/back vertical strikes, keep
    # amb, gym, pat, cin: side or three-quarter — fix
    return True

# ---------------- hoods ----------------
HOOD_COL = {
    ('ryo','hoodie'): (155, 157, 165),
    ('aoi','hoodie'): (229, 138, 168),
    ('ryo','rider'):  (31, 30, 36),
}

def draw_hood(cell, face, motion, who, look, cidx):
    a = cell.copy()
    h, w = a.shape[:2]
    y0, y1, x0, x1 = body_bbox(a)
    H = max(1, y1-y0)
    col = HOOD_COL[(who, look)]
    T = tri(col)
    # neck / shoulder landmarks
    # hair ends, then shoulders: around y0+H*0.18 .. 0.28
    neck_y = y0 + int(H * 0.16)
    # find head center x from the top third
    xs = []
    for y in range(y0, y0+int(H*0.18)):
        sp = row_span(a, y)
        if sp: xs.append((sp[0]+sp[1])/2)
    cx = int(np.median(xs)) if xs else (x0+x1)//2
    # bounce / sway
    sway = 0
    lift = 0
    if motion == 'run':
        phase = (cidx % 12) / 12.0 if motion=='run' else 0
        sway = int(round(4 * math.sin(phase * 2 * math.pi)))
        lift = 2 + int(round(2 * abs(math.cos(phase * 2 * math.pi))))
    elif motion == 'walk':
        phase = (cidx % 8) / 8.0
        sway = int(round(2 * math.sin(phase * 2 * math.pi)))
        lift = 1
    elif motion == 'strike':
        sway, lift = 3, 2

    layer = Image.new('RGBA', (w,h), (0,0,0,0))
    d = ImageDraw.Draw(layer)
    if face == 'back':
        # hanging pouch on the back, from the neck, U-shape, opening at the top
        top = neck_y - 2 - lift
        bot = neck_y + int(H * 0.22) + lift
        hw = int((x1-x0) * 0.28) + 2
        # outer hood
        pouch = [
            (cx-hw+1+sway, top+4),
            (cx-hw-2+sway, top+int((bot-top)*0.45)),
            (cx-3+sway, bot),
            (cx+3+sway, bot),
            (cx+hw+2+sway, top+int((bot-top)*0.45)),
            (cx+hw-1+sway, top+4),
            (cx+int(hw*0.45)+sway, top+1),
            (cx-int(hw*0.45)+sway, top+1),
        ]
        d.polygon(pouch, fill=T['b']+(255,), outline=INK)
        # inner opening (darker)
        opening = [
            (cx-int(hw*0.55)+sway, top+3),
            (cx-int(hw*0.4)+sway, top+int((bot-top)*0.28)),
            (cx+int(hw*0.4)+sway, top+int((bot-top)*0.28)),
            (cx+int(hw*0.55)+sway, top+3),
        ]
        d.polygon(opening, fill=T['s']+(255,))
        d.line(opening+[opening[0]], fill=INK, width=1)
        # a soft highlight on the left
        d.arc([cx-hw+sway, top, cx+hw+sway, bot+4], 200, 260, fill=T['h']+(255,), width=2)
    elif face in ('left','right'):
        # profile: a curved hood hanging down the back of the neck
        back = 1 if face=='left' else -1  # +x is back when facing left
        # find back edge of the torso/head around the neck
        sp = row_span(a, neck_y) or (cx-12, cx+12)
        back_x = sp[1] if face=='left' else sp[0]
        top = neck_y - 6 - lift
        # start near the crown-back
        head_sp = row_span(a, y0 + int(H*0.08)) or sp
        hx = head_sp[1] if face=='left' else head_sp[0]
        bot = neck_y + int(H*0.20) + lift
        # pouch hanging on the back
        mid_x = back_x + back * (8 + (3 if motion=='run' else 1)) + sway * back
        tip_x = back_x + back * (6 + (4 if motion=='run' else 0)) + sway * back
        pts = [
            (hx + back*1, top+2),
            (hx + back*5, top-1),
            (mid_x, neck_y + 4),
            (tip_x, bot),
            (back_x + back*1, bot - 4),
            (back_x, neck_y + 2),
        ]
        d.polygon(pts, fill=T['b']+(255,), outline=INK)
        # inner rim near the neck
        d.line([(hx+back*2, top+3), (back_x, neck_y+3)], fill=T['s']+(255,), width=2)
    else:
        # front: a little volume at the sides of the neck / a hint behind the head
        top = neck_y - 4
        bot = neck_y + int(H*0.10)
        sp = row_span(a, neck_y) or (cx-16, cx+16)
        # two small lobes peeking at the shoulders
        for sd in (-1, 1):
            ox = (sp[0] if sd<0 else sp[1]) + sd*2
            lobe = [
                (ox, top+6),
                (ox + sd*7, top+10),
                (ox + sd*5, bot),
                (ox - sd*1, bot-2),
            ]
            d.polygon(lobe, fill=T['b']+(255,), outline=INK)

    g = arr(layer)
    final = a.copy()
    # hood sits on top of the jacket but under the hair/face
    for y in range(h):
        for x in range(w):
            gp = g[y, x]
            if gp[3] < 20: continue
            op = a[y, x]
            if is_skin(op):
                continue
            # don't cover the face: skip if this is in the head skin/hair front
            if face == 'front' and y < neck_y + 8 and abs(x-cx) < 16:
                continue
            # hair is dark and in the head region — keep hair on top for front/side
            if face != 'back' and y < neck_y + 2 and lum(op) < 45 and op[3] > 200:
                continue
            final[y, x] = gp
    # for back view, hair at the very top stays on top of the hood rim
    if face == 'back':
        for y in range(y0, neck_y-1):
            for x in range(w):
                if a[y,x,3] > 40:
                    final[y,x] = a[y,x]
    return final

def process_sheet(who, look, sheet, src=None, dst=None, only=None):
    src = Path(src or WORLD / f'of_{who}_{look}_{sheet}.webp')
    if not src.exists():
        return None
    im = Image.open(src).convert('RGBA')
    cols, rows, cw, ch, faces = grid_of(who, sheet, im)
    out = im.copy()
    nfix = 0
    do_garment = (who, look) in COAT or (who, look) in SKIRT
    do_hood = (who, look) in HOODS
    kind = 'skirt' if (who, look) in SKIRT and (who, look) not in COAT else ('coat' if (who, look) in COAT else None)
    for r in range(rows):
        face = faces[r] if r < len(faces) else 'front'
        for c in range(cols):
            if only and (r, c) not in only and (r,) not in only:
                continue
            cell = arr(im.crop((c*cw, r*ch, c*cw+cw, r*ch+ch)))
            motion = motion_of(sheet, face, r, c)
            changed = False
            if do_garment and should_fix_cell(sheet, face, r) and kind:
                base = base_cell(who, sheet, c, r, cw, ch)
                cell = draw_garment(cell, kind, face, motion, who, look, base, c)
                changed = True
            if do_hood:
                cell = draw_hood(cell, face, motion, who, look, c)
                changed = True
            if changed:
                out.paste(to_img(cell), (c*cw, r*ch))
                nfix += 1
    if dst:
        Path(dst).parent.mkdir(parents=True, exist_ok=True)
        out.save(dst, 'WEBP', quality=90, method=4)
    return out, nfix

if __name__ == '__main__':
    import sys
    # quick one-frame preview if args given, else nothing (caller drives)
    print('fix_garments ready')
