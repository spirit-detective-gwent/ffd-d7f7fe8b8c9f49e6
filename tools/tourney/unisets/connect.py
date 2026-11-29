"""Reconnect the tacked-on lower coat/skirt to the torso at the waist.

Keeps front/back frames untouched (caller skips them). Keeps the existing
lower garment (kanji, lining, pleats, hem) and only rebuilds the join:
wipe the flat ink cap, fill any gap, and flare smoothly from the waist
so the garment reads as one piece.
"""
from __future__ import annotations
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fix_garments import (
    WORLD, EXT, EXTW, INK, GRIDS, COAT, SKIRT, HOODS,
    grid_of, arr, to_img, lum, opaque, row_span, body_bbox, palette_around, tri,
    is_skin, is_shoe_like, is_ink, base_cell, motion_of, should_fix_cell,
    restore_sword, draw_hood, HOOD_COL,
)

FALL = {
    ('ryo','nightrun'): (45,47,51),
    ('ryo','yankii'):   (28,26,36),
    ('ryo','yankiil'):  (28,26,36),
    ('ryo','yankiis'):  (28,26,36),
    ('aoi','yankii'):   (233,236,239),
    ('aoi','yankiil'):  (233,236,239),
    ('aoi','yankiis'):  (233,236,239),
    ('aoi','yuhappi'):  (33,48,93),
    ('aoi','kitsune'):  (27,25,32),
}
LINING = {
    ('ryo','nightrun'): (232,102,28),
    ('ryo','yankii'):   (232,102,28),
    ('ryo','yankiis'):  (232,102,28),
    ('ryo','yankiil'):  (214,160,70),
    ('aoi','yankii'):   (47,200,224),
    ('aoi','yankiil'):  (47,200,224),
    ('aoi','yankiis'):  (47,200,224),
}

# top-garment colors we must not paint over when tucking a skirt under a jacket/happi
TOPKEEP = {
    ('aoi','yuhappi'): [
        # happi mid/bright blues, white hem, cream sleeves, red sash
        ((50,80,150), 70), ((70,110,180), 70), ((220,220,230), 45),
        ((200,200,210), 40), ((180,30,40), 70), ((150,140,140), 45),
        ((230,230,235), 30),
    ],
    ('aoi','kitsune'): [
        ((160,30,40), 70), ((120,20,30), 60), ((200,50,55), 70),
        ((90,16,22), 40),
    ],
}


def spine_x(a, y0, y1):
    mids = []
    H = max(1, y1-y0)
    for y in range(y0+int(H*0.04), y0+int(H*0.34)):
        sp = row_span(a, y)
        if sp and sp[1]-sp[0] >= 8:
            mids.append((sp[0]+sp[1])/2)
    return int(np.median(mids)) if mids else a.shape[1]//2


def core_span(a, y, spine, max_off=24):
    xs = opaque(a, y)
    if len(xs) == 0:
        return None
    xs = xs[np.abs(xs-spine) <= max_off]
    if len(xs) == 0:
        return None
    best = None
    s = prev = int(xs[0])
    for x in list(xs[1:]) + [None]:
        if x is not None and int(x) == prev+1:
            prev = int(x)
            continue
        if best is None or prev-s > best[1]-best[0]:
            best = (s, prev)
        if x is None:
            break
        s = prev = int(x)
    return best


def is_true_ink(p, coat=None):
    if p[3] < 80:
        return False
    di = abs(int(p[0])-22) + abs(int(p[1])-18) + abs(int(p[2])-28)
    if coat is not None:
        c = coat[:3]
        dc = abs(int(p[0])-c[0]) + abs(int(p[1])-c[1]) + abs(int(p[2])-c[2])
        if dc <= di + 2:
            return False  # closer to garment fill than to outline ink
    return di <= 18


def is_ink_bar(a, y, sp, col):
    """True when the INTERIOR of the row is a horizontal ink stroke (the flat cap)."""
    if not sp or sp[1]-sp[0] < 12:
        return False
    L, R = sp
    interior = [a[y, x] for x in range(L+3, R-2) if a[y, x, 3] > 80]
    if len(interior) < 8:
        return False
    return float(np.mean([is_true_ink(p, col) for p in interior])) >= 0.55


def near(p, col, tol):
    if p[3] < 40:
        return False
    return abs(int(p[0])-col[0])+abs(int(p[1])-col[1])+abs(int(p[2])-col[2]) <= tol


def is_topkeep(p, who, look, fill=None):
    """True for the short jacket/happi — never for the skirt/coat fill itself."""
    if is_skin(p):
        return True
    if fill is not None and near(p, fill, 40):
        return False
    # happi white hem is a top garment even though it's far from the blues
    for col, tol in TOPKEEP.get((who, look), []):
        if near(p, col, tol):
            return True
    return False


def sample_color(a, y0, y1, spine, fallback):
    h, w = a.shape[:2]
    H = max(1, y1-y0)
    pts = []
    for y in range(y0+int(H*0.58), min(y1-10, y0+int(H*0.78))):
        for x in range(max(0, spine-14), min(w, spine+14)):
            p = a[y, x]
            if p[3] < 80 or is_skin(p):
                continue
            if is_true_ink(p, fallback):
                continue
            sat = int(max(p[0], p[1], p[2]) - min(p[0], p[1], p[2]))
            if sat > 70:
                continue
            pts.append(p[:3])
    if len(pts) < 8:
        return fallback
    med = tuple(int(x) for x in np.median(np.array(pts), axis=0))
    # if the sample is way off the known palette, trust the palette
    if fallback and abs(lum(med+(0,))-lum(fallback+(0,))) > 50:
        return fallback
    return med


def panel_span_at(a, y, spine, col, tw):
    """Span of garment-colored (or dark-ink-outline) pixels near the spine."""
    h, w = a.shape[:2]
    if y < 0 or y >= h:
        return None
    xs = []
    for x in range(w):
        p = a[y, x]
        if p[3] < 40:
            continue
        if is_accent(p, col):
            continue
        if near(p, col, 48) or is_true_ink(p, col):
            xs.append(x)
    if len(xs) < 4:
        # fall back to full opaque span if it's reasonably torso-adjacent
        sp = row_span(a, y)
        return sp
    # longest run, preferring one that overlaps the torso
    runs = []
    s = xs[0]
    for i in range(1, len(xs)):
        if xs[i] != xs[i-1]+1:
            runs.append((s, xs[i-1]))
            s = xs[i]
    runs.append((s, xs[-1]))
    def score(r):
        mid = (r[0]+r[1])/2
        return -abs(mid-spine) + 0.15*(r[1]-r[0])
    runs.sort(key=score, reverse=True)
    return runs[0]


def find_landmarks(a, who, kind, look):
    y0, y1, x0, x1 = body_bbox(a)
    H = max(1, y1-y0)
    spine = spine_x(a, y0, y1)
    col = sample_color(a, y0, y1, spine, FALL.get((who, look), (40,42,48)))
    # chest width from mid-torso, ignoring arms
    chest = []
    for y in range(y0+int(H*0.26), y0+int(H*0.44)):
        sp = core_span(a, y, spine, 22)
        if sp and 16 <= sp[1]-sp[0]+1 <= 48:
            chest.append((y, sp, sp[1]-sp[0]+1))
    tw = int(np.median([t[2] for t in chest])) if chest else 34
    tL = spine - tw//2
    tR = spine + tw//2
    if chest:
        # use a late chest row as the starting waist guess
        y, sp, ww = chest[-1]
        tL, tR = sp
    # scan downward from the chest for the flat ink cap, a gap, or a sudden
    # back-side flare of the GARMENT (not the arms). Hem zone is ignored.
    # Start just below the measured chest so crouched/run poses still work.
    chest_bot = chest[-1][0] if chest else y0+int(H*0.42)
    y_lo = chest_bot + 2
    y_hi = y0 + int(H*0.70)  # never into the hem zone
    shelf = None
    gap_y = None
    prev_gww = tw
    jumps = []
    ink_bars = []
    for y in range(y_lo, y_hi):
        sp = row_span(a, y)
        if not sp:
            continue
        if is_ink_bar(a, y, sp, col):
            # skip hem-like bars (very close to y_hi / the real hem stroke)
            if y < y0 + int(H*0.70):
                ink_bars.append(y)
    if ink_bars:
        # the waist cap is the first (highest) thick cap; a 2-row cap is ideal
        shelf = ink_bars[0]
    for y in range(y_lo, y_hi):
        sp = row_span(a, y)
        if not sp:
            if gap_y is None:
                gap_y = y
            continue
        if shelf is not None:
            # already have an ink-bar shelf; just record gaps
            continue
        if is_ink_bar(a, y, sp, col):
            nxt = panel_span_at(a, y+3, spine, col, tw) if y+3 < y_hi else None
            if nxt and nxt[1]-nxt[0]+1 >= tw+6:
                shelf = y
                break
            sp2 = row_span(a, y+1)
            if sp2 and is_ink_bar(a, y+1, sp2, col):
                shelf = y
                break
        gsp = panel_span_at(a, y, spine, col, tw)
        if not gsp:
            continue
        gww = gsp[1]-gsp[0]+1
        back_over = max(0, tL-gsp[0], gsp[1]-tR)
        if back_over >= 7 and gww >= tw+7:
            ok = 0
            for k in range(1, 4):
                g2 = panel_span_at(a, y+k, spine, col, tw) if y+k < y_hi else None
                if g2 and g2[1]-g2[0]+1 >= tw+6:
                    ok += 1
            if ok >= 2:
                shelf = y
                break
        jumps.append((gww-prev_gww, y, gww, gsp))
        prev_gww = gww
    if shelf is None and gap_y is not None:
        shelf = gap_y
    if shelf is None:
        # biggest persistent garment-width jump in the mid zone, not the hem
        mid = [j for j in jumps if y_lo <= j[1] <= y0+int(H*0.72) and j[0] >= 6]
        if mid:
            mid.sort(reverse=True)
            shelf = mid[0][1]
        else:
            shelf = y0 + int(H*0.58)

    # waist = last torso-like row above the shelf
    waist = max(y_lo-4, shelf-8)
    for y in range(min(shelf-1, y0+int(H*0.70)), y0+int(H*0.28), -1):
        sp = core_span(a, y, spine, max(18, tw//2+8))
        if not sp:
            continue
        if sp[1]-sp[0]+1 <= tw+6:
            waist, tL, tR = y, sp[0], sp[1]
            break

    # Raise the attach point so the flare is actually visible (a 4px join still
    # looks like a shelf). Prefer the belt / lower jacket, at least ~28px above
    # the shelf when the torso exists there.
    belt_y = None
    belt_sp = None
    # narrowest core row in the lower-torso band (the belt)
    band = []
    for y in range(y0+int(H*0.36), min(shelf-4, y0+int(H*0.62))):
        sp = core_span(a, y, spine, max(18, tw//2+8))
        if not sp:
            continue
        ww = sp[1]-sp[0]+1
        if ww <= tw+8:
            band.append((ww, y, sp))
    if band:
        # pick a late (low) narrow row so we attach at the hip, not the chest
        band.sort(key=lambda t: (t[0], -t[1]))
        # among the narrowest few, take the lowest
        cut = [b for b in band if b[0] <= band[0][0]+3]
        cut.sort(key=lambda t: t[1], reverse=True)
        belt_y, belt_sp = cut[0][1], cut[0][2]
    if kind == 'skirt':
        # Tuck the skirt under the jacket/happi from the belt, not from 2px
        # above the tacked-on cap. Use the lowest narrow torso row that is
        # still clearly above the shelf (at least 24px).
        target = min(shelf-24, y0+int(H*0.55))
        target = max(target, y0+int(H*0.36))
        pick = None
        for ww, y, sp in band:
            if y <= target:
                if pick is None or y > pick[1]:
                    pick = (ww, y, sp)
        if pick is None:
            # no band row high enough; search explicitly
            for y in range(target, y0+int(H*0.30), -1):
                sp = core_span(a, y, spine, 24)
                if sp and sp[1]-sp[0]+1 <= tw+8:
                    pick = (sp[1]-sp[0]+1, y, sp)
                    break
        if pick is not None:
            belt_y, belt_sp = pick[1], pick[2]
    if belt_y is not None and (kind == 'skirt' or shelf - belt_y >= 8):
        waist, tL, tR = belt_y, belt_sp[0], belt_sp[1]
    else:
        target = max(y0+int(H*0.38), shelf-28)
        for y in range(shelf-4, target-1, -1):
            sp = core_span(a, y, spine, max(18, tw//2+8))
            if sp and sp[1]-sp[0]+1 <= tw+8:
                waist, tL, tR = y, sp[0], sp[1]
                break

    # solid panel row: deep enough into the panel that we overwrite the sharp
    # corner of the box, using the FULL garment width (not a short interior run)
    solid = None
    y_solid_lo = shelf + 4
    y_solid_hi = min(y1-10, shelf+28)
    best = None
    for y in range(y_solid_lo, y_solid_hi):
        # prefer the opaque span of garment-colored pixels, falling back to full row
        # but ignore a thin sword / trailing hair by picking the run near the spine
        # that is close in color OR just the dominant body span.
        sp = row_span(a, y)
        gsp = panel_span_at(a, y, spine, col, tw)
        use = None
        if gsp and gsp[1]-gsp[0]+1 >= tw+4:
            use = gsp
        elif sp and sp[1]-sp[0]+1 >= tw+4:
            use = sp
        if not use:
            continue
        if is_ink_bar(a, y, use, col):
            continue
        if use[1]-use[0]+1 > (best[1][1]-best[1][0] if best else 0):
            best = (y, use)
        # lock in once we're >=16px below the shelf and have a wide panel
        if y >= shelf+16 and use[1]-use[0]+1 >= tw+6:
            solid = (y, use)
            break
    if solid is None:
        solid = best or (min(y1-12, shelf+16), (tL-12, tR+4))

    # hem: last wide garment row above the shoes, used only as a bound
    hem = y1-2
    for y in range(y1-2, solid[0], -1):
        sp = row_span(a, y)
        if sp and sp[1]-sp[0]+1 >= tw+4:
            hem = y
            break

    sL, sR = int(solid[1][0]), int(solid[1][1])
    # Clamp: the front shouldn't wing out past the body; the back may flare,
    # but not into a cape.
    # We don't yet know facing, so clamp both sides fairly: each side may
    # extend at most back_max past the torso, and the total width at most
    # tw + back_max + front_max.
    back_max, front_max = 22, 8
    sL = max(sL, tL - back_max)
    sR = min(sR, tR + back_max)
    # also cap total
    if sR - sL + 1 > tw + back_max + front_max:
        # shrink both sides toward the torso equally, keeping at least front_max
        extra = (sR - sL + 1) - (tw + back_max + front_max)
        sL += extra // 2
        sR -= extra - extra//2
    return dict(waist=int(waist), tL=int(tL), tR=int(tR), shelf=int(shelf),
                solid_y=int(solid[0]), sL=int(sL), sR=int(sR),
                spine=int(spine), tw=int(tw), y0=y0, y1=y1, color=col,
                hem=int(hem), H=H, gap_y=gap_y)


def is_mostly_top(a, y, who, look, fill=None):
    xs = opaque(a, y)
    if len(xs) < 6:
        return False
    keep = 0
    n = 0
    for x in xs:
        p = a[y, x]
        n += 1
        if is_topkeep(p, who, look, fill) or (is_true_ink(p, fill) and not near(p, fill, 40) if fill is not None else is_true_ink(p)):
            keep += 1
    return n and keep/n >= 0.45


def is_accent(p, col):
    """Kanji, lining, bags, sashes, sword fittings — never paint over these."""
    if p[3] < 80:
        return False
    if is_skin(p):
        return True
    sat = int(max(p[0], p[1], p[2]) - min(p[0], p[1], p[2]))
    if sat > 58:
        return True
    if col is not None and not near(p, col, 50) and not is_true_ink(p, col):
        if abs(lum(tuple(p[:3])+(0,)) - lum(col+(0,))) > 45:
            return True
    # pale school bag (aoi yankii)
    r, g, b = int(p[0]), int(p[1]), int(p[2])
    if b > r+8 and g > 140 and b > 170 and r > 120:
        return True
    return False


def lerp(a, b, t):
    return a + (b-a)*t


def connect_garment(cell, kind, face, motion, who, look, cidx):
    a = cell.copy()
    h, w = a.shape[:2]
    F = find_landmarks(a, who, kind, look)
    waist, tL, tR = F['waist'], F['tL'], F['tR']
    shelf, sy, sL, sR = F['shelf'], F['solid_y'], F['sL'], F['sR']
    spine, col, y0, y1 = F['spine'], F['color'], F['y0'], F['y1']
    T = tri(col)
    lining = LINING.get((who, look))
    facing_left = face != 'right'
    # On a run, let the coat trail backward a little so it isn't a slab.
    if motion == 'run':
        trail = 8
        if facing_left:
            sL = max(0, sL - trail, tL - 26)
        else:
            sR = min(w-1, sR + trail, tR + 26)
    out = a.copy()

    # 1) clear the shelf ink cap and any gap between waist and solid, but
    #    keep skin, sword, and the top garment (jacket/happi).
    for y in range(max(0, min(waist, shelf)-2), sy+1):
        for x in range(w):
            p = a[y, x]
            if p[3] < 40:
                continue
            if is_skin(p) or is_accent(p, col):
                continue
            if kind == 'skirt' and is_topkeep(p, who, look, col) and y <= waist+1:
                continue
            # clear ink caps and the 'wings' of the box in the join band
            if is_true_ink(p, col) or y >= shelf-1 or p[3] < 40:
                out[y, x] = (0, 0, 0, 0)
            # also clear box-fill in the join band so we can redraw the flare
            elif y >= waist and near(p, col, 52):
                out[y, x] = (0, 0, 0, 0)

    # restore torso / jacket above the waist fully
    for y in range(0, waist+1):
        for x in range(w):
            p = a[y, x]
            if p[3] > 40 and not (y >= waist-1 and is_true_ink(p, col) and kind == 'coat'):
                # keep almost everything in the torso zone
                if is_true_ink(p, col) and y >= waist-1:
                    continue
                out[y, x] = p

    # 2) tapered join from torso at waist to the existing panel at sy
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    steps = max(8, sy - waist + 2)
    left, right = [], []
    for i in range(steps+1):
        t = i/steps
        # ease-in: stay close to the torso for a moment, then flare to the panel
        e = t**1.55
        y = int(round(lerp(waist-1, sy, t)))
        left.append((lerp(tL-1, sL, e), y))
        right.append((lerp(tR+1, sR, e), y))
    pts = [(int(round(x)), int(round(y))) for x, y in left + list(reversed(right))]
    d.polygon(pts, fill=T['b']+(255,))

    # lining along the BACK edge of a coat, only if the existing panel
    # already shows a vent lining at solid_y (don't invent a slash).
    has_lining = False
    if lining and kind == 'coat':
        bx = sL + 3 if facing_left else sR - 3
        for yy in range(sy, min(h, sy+12)):
            for xx in range(max(0, bx-4), min(w, bx+5)):
                if near(a[yy, xx], lining, 55):
                    has_lining = True
                    break
            if has_lining:
                break
    if lining and kind == 'coat' and has_lining:
        back_pts = left if facing_left else right
        inset = 3 if facing_left else -3
        band = [(int(round(x)), int(round(y))) for x, y in back_pts]
        inner = [(int(round(x+inset)), int(round(y))) for x, y in reversed(back_pts)]
        if len(band)+len(inner) >= 4:
            ImageDraw.Draw(layer).polygon(band+inner, fill=lining+(255,))
            ImageDraw.Draw(layer).line(
                [(int(round(x)), int(round(y))) for x, y in back_pts],
                fill=INK, width=1,
            )
    else:
        # subtle side ink, never a top stroke
        for edge in (left, right):
            ImageDraw.Draw(layer).line(
                [(int(round(x)), int(round(y))) for x, y in edge],
                fill=INK, width=1,
            )

    g = arr(layer)
    final = out.copy()
    for y in range(max(0, waist-2), min(h, sy+2)):
        for x in range(w):
            gp = g[y, x]
            if gp[3] < 20:
                continue
            op = final[y, x]
            if op[3] > 40 and (is_skin(op) or is_accent(a[y, x], col)):
                continue
            if is_accent(a[y, x], col):
                final[y, x] = a[y, x]
                continue
            # jacket / happi stays on top of a tucked skirt
            if kind == 'skirt' and is_topkeep(a[y, x], who, look, col):
                final[y, x] = a[y, x]
                continue
            # torso above the waist stays on top
            if y <= waist and a[y, x, 3] > 40 and not is_true_ink(a[y, x], col):
                final[y, x] = a[y, x]
                continue
            final[y, x] = gp

    # 3) original lower panel from sy downward (kanji, pleats, hem, lining)
    for y in range(sy, h):
        for x in range(w):
            if a[y, x, 3] > 40:
                final[y, x] = a[y, x]

    # 4) skin and sword always win
    for y in range(h):
        for x in range(w):
            if is_skin(a[y, x]):
                final[y, x] = a[y, x]
    if who == 'aoi':
        restore_sword(a, final, max(0, waist-8))
    return final


def find_nape(a, y0, y1, face, spine=None):
    """Row where the HEAD meets the neck. Ignores ponytails and dark jackets."""
    H = max(1, y1-y0)
    if spine is None:
        spine = spine_x(a, y0, y1)
    # Only search the head zone (top ~32%) and only pixels near the spine
    # so a ponytail streaming backward or a dark coat don't count.
    head_end = y0
    for y in range(y0, y0+int(H*0.32)):
        xs = opaque(a, y)
        near = [int(x) for x in xs if abs(int(x)-spine) <= 20]
        if len(near) >= 8:
            head_end = y
    return int(min(y1-8, head_end + 3))


def is_hair(p):
    if p[3] < 160:
        return False
    return lum(p) < 48 and max(p[0],p[1],p[2]) < 60


def is_logo(p):
    """Gold / khaki embroidery (e.g. FOX RUN) must stay visible. Not skin."""
    if p[3] < 80:
        return False
    r, g, b = int(p[0]), int(p[1]), int(p[2])
    # pale khaki / yellow: R and G close, both clearly above B
    if r > 140 and g > 130 and r >= g-15 and g > b+15 and r > b+20:
        if r > g+25:  # too red — probably skin
            return False
        return True
    # richer gold
    if r > 160 and g > 90 and r > g+20 and g > b+20 and b < 120:
        return True
    return False


def hood_already_present(a, nape, cx, col, face):
    """Skip only when a hood OPENING (darker interior) already hangs at the nape."""
    h,w = a.shape[:2]
    # look for a darker cavity near the nape, framed by hood-colored pixels
    cavities = 0
    frame = 0
    for y in range(nape, min(h, nape+18)):
        for x in range(max(0, cx-16), min(w, cx+17)):
            p = a[y,x]
            if p[3] < 80:
                continue
            if near(p, col, 36):
                frame += 1
            elif lum(p) < lum(col+(0,))-25 and abs(x-cx) < 12:
                cavities += 1
    return frame >= 40 and cavities >= 25


def draw_hood(cell, face, motion, who, look, cidx):
    """Small hanging hood at the nape. Hair, skin and logos stay on top."""
    a = cell.copy()
    h, w = a.shape[:2]
    y0, y1, x0, x1 = body_bbox(a)
    H = max(1, y1-y0)
    col = HOOD_COL[(who, look)]
    T = tri(col)
    spine = spine_x(a, y0, y1)
    nape = find_nape(a, y0, y1, face, spine)
    # head center
    xs = []
    for y in range(y0, min(nape, y0+int(H*0.22))):
        sp = row_span(a, y)
        if sp and sp[1]-sp[0] >= 8:
            xs.append((sp[0]+sp[1])/2)
    cx = int(np.median(xs)) if xs else spine

    if face == 'back' and hood_already_present(a, nape, cx, col, face):
        return a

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
    elif motion in ('strike','kneel'):
        sway, lift = 2, 1

    layer = Image.new('RGBA', (w,h), (0,0,0,0))
    d = ImageDraw.Draw(layer)
    # modest size — a resting hood, not a cape
    hang = 16 + lift
    if look == 'rider':
        hang = 14 + lift
    # never run the hood down over gold lettering (FOX RUN etc.)
    for y in range(nape, min(h, nape+hang+8)):
        hit = False
        for x in range(max(0, cx-24), min(w, cx+25)):
            if is_logo(a[y, x]):
                hang = max(8, y - nape - 2)
                hit = True
                break
        if hit:
            break
    if face == 'back':
        top = nape - 1
        bot = nape + hang
        hw = 13  # half-width
        pouch = [
            (cx-hw+2+sway, top+2),
            (cx-hw-1+sway, top+int(hang*0.45)),
            (cx-3+sway, bot),
            (cx+3+sway, bot),
            (cx+hw+1+sway, top+int(hang*0.45)),
            (cx+hw-2+sway, top+2),
            (cx+6+sway, top),
            (cx-6+sway, top),
        ]
        d.polygon(pouch, fill=T['b']+(255,), outline=INK)
        opening = [
            (cx-int(hw*0.7)+sway, top+2),
            (cx-int(hw*0.45)+sway, top+int(hang*0.28)),
            (cx+int(hw*0.45)+sway, top+int(hang*0.28)),
            (cx+int(hw*0.7)+sway, top+2),
        ]
        d.polygon(opening, fill=T['s']+(255,))
        d.line(opening+[opening[0]], fill=INK, width=1)
    elif face in ('left','right'):
        back = 1 if face=='left' else -1
        # back edge of the NECK/shoulders (not the ponytail, which is thinner and higher)
        neck_sp = row_span(a, nape) or (cx-12, cx+12)
        # prefer the torso core at the nape so a ponytail doesn't shift the back edge
        cs = core_span(a, nape, spine if spine else cx, 20) or neck_sp
        back_x = cs[0] if face=='left' else cs[1]
        # hanging close to the body, a teardrop
        out = 6 + (4 if motion=='run' else 1)
        top = nape - 2
        bot = nape + hang
        mid_x = back_x + back * (out + sway * back * 0 + sway)
        tip_x = back_x + back * (out - 1 + (2 if motion=='run' else 0) + sway)
        pts = [
            (back_x, top+1),
            (back_x + back*3, top-1),
            (mid_x, nape + 6),
            (tip_x, bot),
            (back_x + back*1, bot - 3),
            (back_x, nape + 4),
        ]
        d.polygon(pts, fill=T['b']+(255,), outline=INK)
        # inner shadow near the neck
        d.line([(back_x+back*2, top+2), (back_x+back*2, nape+8)], fill=T['s']+(255,), width=2)
    else:
        # front: tiny volume behind the shoulders, very subtle
        sp = row_span(a, nape) or (cx-16, cx+16)
        for sd in (-1, 1):
            ox = (sp[0] if sd<0 else sp[1])
            lobe = [
                (ox, nape-1),
                (ox + sd*5, nape+3),
                (ox + sd*3, nape+12),
                (ox - sd*1, nape+10),
            ]
            d.polygon(lobe, fill=T['b']+(220,), outline=INK)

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
            # keep existing hair even if lum is slightly higher (anti-aliased)
            if op[3] > 180 and lum(op) < 58 and max(op[0],op[1],op[2]) < 80 and y < nape+6:
                continue
            # only paint over the jacket / empty space, never stripes, logos, bags
            if op[3] > 40 and not near(op, col, 48) and not is_true_ink(op, col):
                continue
            final[y, x] = gp
    # restore logos and a 1-pixel halo so lettering stays crisp
    logo = set()
    for y in range(h):
        for x in range(w):
            if is_logo(a[y, x]):
                logo.add((x, y))
    if logo:
        halo = set(logo)
        for x, y in list(logo):
            for dx, dy in ((-1,0),(1,0),(0,-1),(0,1),(-1,-1),(1,1),(-1,1),(1,-1)):
                halo.add((x+dx, y+dy))
        for x, y in halo:
            if 0 <= x < w and 0 <= y < h and a[y, x, 3] > 40:
                final[y, x] = a[y, x]
    return final


def process_sheet(who, look, sheet, src=None, dst=None):
    src = Path(src or WORLD/f'of_{who}_{look}_{sheet}.webp')
    if not src.exists():
        return None
    im = Image.open(src).convert('RGBA')
    cols, rows, cw, ch, faces = grid_of(who, sheet, im)
    out = im.copy()
    nfix = 0
    do_g = (who, look) in COAT or (who, look) in SKIRT
    do_h = (who, look) in HOODS
    if (who, look) in COAT:
        kind = 'coat'
    elif (who, look) in SKIRT:
        kind = 'skirt'
    else:
        kind = None
    for r in range(rows):
        face = faces[r] if r < len(faces) else 'front'
        for c in range(cols):
            cell = arr(im.crop((c*cw, r*ch, c*cw+cw, r*ch+ch)))
            motion = motion_of(sheet, face, r, c)
            changed = False
            if do_g and should_fix_cell(sheet, face, r) and kind:
                cell = connect_garment(cell, kind, face, motion, who, look, c)
                changed = True
            if do_h:
                cell = draw_hood(cell, face, motion, who, look, c)
                changed = True
            if changed:
                out.paste(to_img(cell), (c*cw, r*ch))
                nfix += 1
    if dst:
        Path(dst).parent.mkdir(parents=True, exist_ok=True)
        out.save(dst, 'WEBP', lossless=True, exact=True, quality=100, method=6)
    return out, nfix
