#!/usr/bin/env python3
"""Redraw long-skirt / long-coat lower garments from scratch (Erik t723u).

Does not patch the old trapezoids. For every cell of every listed look, the old
skirt or coat-tail is erased and a new cloth silhouette is drawn: joined at the
waist, hem swinging with the stride with follow-through, legs and shoes showing
underneath. Pixel-art ink outlines, no antialias.

Looks:
  Riders B Ryo     nightrun  (long charcoal coat)
  Hustlers B Aoi   yuhappi   (indigo skirt under happi)
  Syndicate B Aoi  kitsune   (black pleated skirt under bomber)
  Punks B Ryo      yankiil   (long dark coat)
  Punks A both     yankii    (Ryo long coat; Aoi white coat + navy skirt)
"""
from __future__ import annotations
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fix_garments import (
    WORLD, EXT, EXTW, INK, GRIDS, grid_of, arr, to_img, lum, opaque, row_span,
    body_bbox, tri, is_skin, is_shoe_like, is_ink, base_cell,
)

LOOKS = [
    ('ryo', 'nightrun'),
    ('aoi', 'yuhappi'),
    ('aoi', 'kitsune'),
    ('ryo', 'yankiil'),
    ('ryo', 'yankii'),
    ('aoi', 'yankii'),
]

# fill colour of the garment we redraw, plus lining / accent to preserve
SPEC = {
    ('aoi', 'yuhappi'):  dict(kind='skirt', fill=(34, 48, 94), lining=None,
                              top=(42, 63, 122), top_tol=90,  # happi blues + white band
                              top_extra=((239, 233, 220), 60),  # white eri/hem
                              length=0.92, flare=1.55, swing=7, lift=8),
    ('aoi', 'kitsune'):  dict(kind='skirt', fill=(27, 25, 32), lining=None,
                              top=(158, 27, 47), top_tol=90,  # crimson bomber
                              top_extra=((29, 27, 34), 40),  # black eri/hem of the bomber — handled by y-cut
                              length=0.90, flare=1.50, swing=7, lift=8),
    ('aoi', 'yankii'):   dict(kind='skirt+coat', fill=(29, 37, 64), lining=(47, 200, 224),
                              coat=(233, 236, 239),
                              length=0.92, flare=1.48, swing=7, lift=8,
                              coat_len=0.55, coat_swing=3),
    ('ryo', 'yankii'):   dict(kind='coat', fill=(28, 26, 36), lining=(232, 102, 28),
                              length=0.88, flare=1.32, swing=6, lift=6, open=1),
    ('ryo', 'yankiil'):  dict(kind='coat', fill=(28, 26, 36), lining=(214, 160, 70),
                              length=0.88, flare=1.32, swing=6, lift=6, open=1),
    ('ryo', 'nightrun'): dict(kind='coat', fill=(44, 46, 51), lining=(232, 102, 28),
                              length=0.88, flare=1.30, swing=6, lift=6, open=1),
}

SHEETS = ['walk', 'walk_cap', 'jog', 'jog_cap', 'rdy', 'rdy_cap', 'kn', 'sparkn',
          'amb', 'ambv', 'gym', 'cact', 'pat', 'gpick', 'gplant', 'ppick', 'cin']


def near(p, col, tol=52):
    if int(p[3]) < 40:
        return False
    return (abs(int(p[0]) - col[0]) + abs(int(p[1]) - col[1]) + abs(int(p[2]) - col[2])) <= tol


def near_any(p, cols, tol=52):
    return any(near(p, c, tol) for c in cols)


def is_emb(p, lining):
    """Gold / orange / cyan embroidery or lining-bright marks (kanji, stripes)."""
    if int(p[3]) < 80:
        return False
    r, g, b = int(p[0]), int(p[1]), int(p[2])
    # gold / yellow lettering
    if r > 140 and g > 100 and b < 90 and r - b > 60:
        return True
    # orange (夜走, 天上, lining-bright)
    if r > 160 and 40 < g < 160 and b < 80 and r - g > 40:
        return True
    # cyan (Aoi yankii 天上天下)
    if b > 140 and g > 140 and r < 120 and b - r > 40:
        return True
    if lining and near(p, lining, 70) and lum(p) > 80:
        return True
    return False


def is_white_sneaker(p):
    return int(p[3]) > 80 and lum(p) > 175 and abs(int(p[0]) - int(p[1])) < 25


def is_bag_pixel(p, who, look):
    r, g, b, a = [int(x) for x in p]
    if a < 80:
        return False
    if who == 'aoi' and look == 'yankii':
        # pale mint/white bag with cyan mark
        return (r > 180 and g > 200 and b > 200) or (r < 120 and g > 160 and b > 180)
    return False


def motion_amp(sheet, face):
    key = sheet.replace('_cap', '')
    if key in ('jog',):
        return 1.35, 1.4   # swing scale, lift scale
    if key in ('walk',):
        return 1.0, 1.0
    if key in ('rdy',):
        return 0.25, 0.2
    if key in ('kn', 'sparkn'):
        return 0.15, -0.4  # negative lift = pool down
    if key in ('amb', 'ambv'):
        return 0.8, 1.1
    if key == 'gym':
        return 0.6, 0.5
    return 0.35, 0.3


def cycle_n(sheet, cols):
    key = sheet.replace('_cap', '')
    if key in ('walk', 'jog', 'rdy', 'kn', 'sparkn'):
        return cols
    return cols


def stride_phase(sheet, col, cols):
    """Return (swing, lift) in [-1,1] and [0,1] before per-sheet scaling.

    Walk 8: contacts at 0 and 4, passing (idle) at 2 and 6.
    Jog 12: contacts at 0 and 6.
    The hem LAGS the hips by ~50 deg so it follows through after the plant.
    """
    key = sheet.replace('_cap', '')
    n = max(1, cols)
    t = (col + 0.0) / n
    if key in ('walk', 'jog'):
        # +swing = hem shifts toward the figure's LEFT (smaller x on front)
        hip = math.sin(2 * math.pi * t)
        hem = math.sin(2 * math.pi * t - 0.70)  # follow-through
        lift = 0.35 + 0.65 * abs(math.sin(2 * math.pi * t))
        return hem, lift
    if key in ('rdy',):
        return 0.25 * math.sin(2 * math.pi * t), 0.15
    if key in ('kn', 'sparkn'):
        return 0.15 * math.sin(math.pi * t), 0.0
    # front-only action: mild sway along the row
    return 0.3 * math.sin(2 * math.pi * t), 0.25 + 0.2 * abs(math.sin(math.pi * t))


def find_top_hem(a, spec, who, look):
    """Lowest y of the short top (happi / bomber / coat torso) — skirt starts just below."""
    h, w = a.shape[:2]
    y0, y1, x0, x1 = body_bbox(a)
    H = max(1, y1 - y0)
    # search 0.38..0.62 of body for a consistent torso-width row of top colour
    top = spec.get('top')
    if not top and spec.get('coat') and spec['kind'] == 'skirt+coat':
        top = spec['coat']
    if not top:
        # long coat: natural waist = narrowest torso row in 0.36..0.52
        best, by = 1e9, y0 + int(H * 0.44)
        for y in range(y0 + int(H * 0.36), y0 + int(H * 0.54)):
            xs = opaque(a, y)
            if len(xs) < 8:
                continue
            ww = xs[-1] - xs[0]
            if ww < best:
                best, by = ww, y
        return by, xs_span_at(a, by)
    # happi / bomber: last row that still has a solid band of top colour near the spine
    extra = spec.get('top_extra')
    lo, hi = y0 + int(H * 0.38), y0 + int(H * 0.66)
    last = lo
    last_sp = None
    for y in range(lo, hi):
        xs = []
        for x in range(w):
            p = a[y, x]
            if near(p, top, spec.get('top_tol', 80)) or (extra and near(p, extra[0], extra[1])):
                xs.append(x)
        if len(xs) >= 10:
            # a horizontal band (not just sleeves): span should be torso-like
            sp = xs[-1] - xs[0]
            if 16 <= sp <= 90:
                last, last_sp = y, (xs[0], xs[-1])
    if last_sp is None:
        last = y0 + int(H * 0.48)
        last_sp = xs_span_at(a, last)
    return last, last_sp


def xs_span_at(a, y, t=40):
    xs = opaque(a, y, t)
    if len(xs) == 0:
        return (a.shape[1] // 2 - 10, a.shape[1] // 2 + 10)
    return int(xs[0]), int(xs[-1])


def torso_span_at_waist(a, wy, spec):
    """Width of the garment at the waist, ignoring hanging arms/bags outboard."""
    h, w = a.shape[:2]
    # median of a few rows above the waist so we sit under the top
    spans = []
    for y in range(max(0, wy - 6), wy + 1):
        xs = opaque(a, y)
        if len(xs) < 6:
            continue
        # take the densest cluster around the body median
        cx = int(np.median(xs))
        # walk inward from the outer edges past arm gaps
        # use only pixels close to body colours (top or fill) near the spine
        body_xs = [x for x in xs if abs(x - cx) < 36]
        if len(body_xs) >= 6:
            spans.append((min(body_xs), max(body_xs)))
    if not spans:
        return xs_span_at(a, wy)
    L = int(np.median([s[0] for s in spans]))
    R = int(np.median([s[1] for s in spans]))
    # clamp to a sensible torso
    if R - L < 14:
        cx = (L + R) // 2
        L, R = cx - 10, cx + 10
    if R - L > 70:
        cx = (L + R) // 2
        L, R = cx - 28, cx + 28
    return L, R


def feet_from(cell, base, who, y_lo):
    """Return (left_foot_x, right_foot_x, foot_y, forward_which) from shoes in cell or base."""
    sources = [cell]
    if base is not None:
        sources.append(base)
    h, w = cell.shape[:2]
    pts = []
    for src in sources:
        ys, xs = np.where(src[:, :, 3] > 80)
        if len(ys) == 0:
            continue
        y1 = int(ys.max())
        band = range(max(y_lo, y1 - 18), min(h, y1 + 1))
        for y in band:
            for x in range(w):
                p = src[y, x]
                if who == 'ryo' and is_white_sneaker(p):
                    pts.append((x, y))
                elif who == 'aoi' and is_shoe_like(p, 'aoi') and y > y_lo + 8:
                    pts.append((x, y))
        if pts:
            break
    if not pts:
        # fallback: lowest opaque clusters
        ys, xs = np.where(cell[:, :, 3] > 80)
        if len(ys) == 0:
            return w * 0.45, w * 0.55, h - 8, 0
        y1 = int(ys.max())
        xs2 = [x for (x, y) in zip(xs, ys) if y >= y1 - 8]
        if not xs2:
            return w * 0.45, w * 0.55, y1, 0
        return float(min(xs2)), float(max(xs2)), y1, 0
    arrp = np.array(pts)
    fy = int(arrp[:, 1].max())
    xs = arrp[arrp[:, 1] >= fy - 10, 0]
    # split into two clusters if possible
    xs = np.sort(xs)
    if len(xs) >= 6 and (xs[-1] - xs[0]) > 10:
        # gap or median split
        mid = (xs[0] + xs[-1]) / 2
        L = xs[xs <= mid]
        R = xs[xs > mid]
        lx = float(np.median(L)) if len(L) else float(xs[0])
        rx = float(np.median(R)) if len(R) else float(xs[-1])
    else:
        lx = float(xs.min())
        rx = float(xs.max())
    # which foot is more "forward" is facing-dependent; just return xs
    return lx, rx, fy, 0


def smooth_cycle(values, passes=3, lag=0.40):
    """Causal lag filter wrapped around the loop so frame 0 follows the last frame."""
    if not values:
        return values
    out = list(values)
    n = len(out)
    for _ in range(passes):
        prev = out[-1]
        nxt = []
        for v in out:
            prev = (1 - lag) * v + lag * prev
            nxt.append(prev)
        out = nxt
    return out


def clamp_deltas(values, maxd):
    if not values:
        return values
    out = [values[0]]
    for v in values[1:]:
        d = v - out[-1]
        if d > maxd:
            d = maxd
        if d < -maxd:
            d = -maxd
        out.append(out[-1] + d)
    # close the loop gently
    if abs(out[-1] - out[0]) > maxd * 2:
        # distribute the residual
        res = out[0] - out[-1]
        for i in range(1, len(out)):
            out[i] += res * i / (len(out) - 1)
    return out


def hair_mask(cell, waist_y):
    """Dark hair connected to the head (including a ponytail that hangs past the waist)."""
    h, w = cell.shape[:2]
    dark = np.zeros((h, w), dtype=bool)
    for y in range(h):
        for x in range(w):
            p = cell[y, x]
            if p[3] < 80 or is_skin(p):
                continue
            if lum(p) <= 38 and int(p[0]) < 55 and int(p[2]) < 55:
                dark[y, x] = True
    # flood from dark pixels above the waist (the head / hair mass)
    from collections import deque
    seen = np.zeros((h, w), dtype=bool)
    q = deque()
    for y in range(0, max(1, waist_y)):
        xs = np.where(dark[y])[0]
        for x in xs:
            q.append((y, x)); seen[y, x] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < h and 0 <= xx < w and dark[yy, xx] and not seen[yy, xx]:
                seen[yy, xx] = True
                q.append((yy, xx))
    return seen


def keep_mask(cell, base, who, look, spec, waist_y):
    """Pixels that must survive: torso above waist, hair, skin, shoes, bags, embroidery."""
    h, w = cell.shape[:2]
    keep = np.zeros((h, w), dtype=bool)
    lining = spec.get('lining')
    hair = hair_mask(cell, waist_y)
    keep |= hair
    fy_guess = body_bbox(cell)[1]
    for y in range(h):
        for x in range(w):
            p = cell[y, x]
            if p[3] < 40:
                continue
            if y < waist_y:
                keep[y, x] = True
                continue
            if is_emb(p, lining) or is_bag_pixel(p, who, look) or is_skin(p):
                keep[y, x] = True
                continue
            if who == 'ryo' and is_white_sneaker(p):
                keep[y, x] = True
                continue
            # Aoi boots: only the very bottom (do not keep a dark skirt)
            if who == 'aoi' and y >= fy_guess - 12 and is_shoe_like(p, 'aoi'):
                keep[y, x] = True
    return keep


def is_fill_or_ink_of(p, fill, lining=None):
    if int(p[3]) < 40:
        return False
    if near(p, fill, 70):
        return True
    if lining and near(p, lining, 70):
        return True
    if is_ink(p, 48) and lum(p) < 50:
        return True
    return False


def erase_old(cell, keep, waist_y, fill, lining, coat=None, wL=0, wR=0):
    """Clear the whole lower-garment column below the waist (old trapezoid AND
    its highlight / ink), unless the pixel is in the keep mask. A colour-only
    erase left the old skirt's highlight slab behind."""
    out = cell.copy()
    h, w = out.shape[:2]
    cx = (wL + wR) / 2 if wR > wL else w / 2
    margin = 48
    x0 = max(0, int(cx - margin))
    x1 = min(w, int(cx + margin))
    for y in range(waist_y, h):
        for x in range(x0, x1):
            if keep[y, x]:
                continue
            if out[y, x, 3] > 40:
                out[y, x] = (0, 0, 0, 0)
    return out


def paste_base_legs(out, base, who, waist_y, fill, lining):
    """Underpaint skin / shoes / (Ryo trousers if not garment-coloured) from the school-uniform base."""
    if base is None:
        return out
    h, w = out.shape[:2]
    for y in range(waist_y + 2, h):
        for x in range(w):
            if out[y, x, 3] > 40:
                continue
            q = base[y, x]
            if q[3] < 80:
                continue
            if is_skin(q) or (who == 'ryo' and is_white_sneaker(q)) or (who == 'aoi' and is_shoe_like(q, 'aoi')):
                out[y, x] = q
            elif who == 'ryo' and q[3] > 80 and not is_ink(q):
                # school trousers are dark — ok to show under a long coat
                r, g, b = int(q[0]), int(q[1]), int(q[2])
                if lum(q) < 90 and abs(r - g) < 25:
                    out[y, x] = q
    return out


def scanline_fill(layer, L, R, y0, y1, color, shade_fn=None):
    h, w = layer.shape[:2]
    for y in range(max(0, y0), min(h, y1 + 1)):
        u = 0 if y1 == y0 else (y - y0) / max(1, y1 - y0)
        l = int(round(L(y)))
        r = int(round(R(y)))
        if r < l:
            l, r = r, l
        l = max(0, l)
        r = min(w - 1, r)
        for x in range(l, r + 1):
            col = color if shade_fn is None else shade_fn(x, y, l, r, u)
            layer[y, x] = col + (255,)


def ink_silhouette(layer, ink=INK):
    """1px ink on the outer edge of opaque pixels."""
    h, w = layer.shape[:2]
    a = layer[:, :, 3] > 80
    edge = np.zeros_like(a)
    # neighbors
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        n = np.zeros_like(a)
        if dy == -1:
            n[1:, :] = a[:-1, :]
        elif dy == 1:
            n[:-1, :] = a[1:, :]
        elif dx == -1:
            n[:, 1:] = a[:, :-1]
        else:
            n[:, :-1] = a[:, 1:]
        edge |= a & (~n)
    layer[edge] = ink
    return layer


def draw_skirt_layer(h, w, waist_y, wL, wR, foot_y, swing, lift, flare, length, fill, face,
                     kn_pool=False, opening=None, lining=None):
    """Return an RGBA layer with the new skirt / coat tail.

    swing: pixels, + = toward smaller x (left on screen) for the hem center.
    lift: pixels to raise the hem (and more over the leading side).
    opening: (gap_half_width) for a front-opening coat, or None.
    """
    T = tri(fill)
    layer = np.zeros((h, w, 4), dtype=np.uint8)
    wx = (wL + wR) / 2.0
    ww = max(12, wR - wL)
    # length: foot_y is the shoe top-ish; leave shoes visible
    if kn_pool:
        hem_base = min(h - 2, foot_y + 2)
    else:
        raw = waist_y + (foot_y - waist_y) * length
        hem_base = int(round(raw - lift))
        hem_base = min(foot_y - 3, hem_base)
        hem_base = max(waist_y + 16, hem_base)
    hem_w = ww * flare
    # side views get a trailing bias and a slimmer profile
    trail = 0.0
    if face in ('left', 'right'):
        # walking left (face left): forward is -x, trail is +x
        # swing already encodes follow-through along the stride (same axis on side:
        # we interpret +swing as trailing toward the BACK of the figure)
        if face == 'left':
            trail = 4 + 0.55 * swing   # back is +x when facing left? 
            # face left: character looks -x, back of body is +x (right side of sprite)
            # trailing hem should go toward +x (behind)
        else:
            trail = -4 - 0.55 * swing
        hem_w = ww * (flare * 0.92)
    hem_cx = wx + (swing if face in ('front', 'back') else trail)
    # edge functions: smooth ease, slight pear (wider just below the hip, not a triangle)
    def width_at(y):
        u = (y - waist_y) / max(1, hem_base - waist_y)
        u = max(0.0, min(1.0, u))
        # smoothstep flare + a pear bulge mid-way (avoids a stiff trapezoid)
        s = u * u * (3 - 2 * u)
        pear = math.sin(math.pi * u) * 0.12
        return ww + (hem_w - ww) * (s + pear)

    def center_at(y):
        u = (y - waist_y) / max(1, hem_base - waist_y)
        u = max(0.0, min(1.0, u))
        s = u ** 1.15
        return wx + (hem_cx - wx) * s

    def hem_y_at(x):
        # slight weighted scallop + extra lift on the leading half
        t = (x - (hem_cx - hem_w / 2)) / max(1, hem_w)
        sc = 2.0 * math.sin(t * math.pi)  # heavier in the middle hangs a touch more? actually opposite:
        # cloth hangs at the sides a little and lifts at the stepping side
        lead = 0
        if face in ('front', 'back'):
            # lift the side the hem is swinging toward (cloth pulled up by the forward thigh)
            side = -1 if swing > 0 else 1  # +swing means left (smaller x) is the swung side
            lead = -lift * 0.45 * max(0, (hem_cx - x) * side / max(8, hem_w / 2))
        elif face == 'left':
            # front of the figure is smaller x; lift the front
            lead = -lift * 0.5 * max(0, (hem_cx - x) / max(8, hem_w / 2))
        else:
            lead = -lift * 0.5 * max(0, (x - hem_cx) / max(8, hem_w / 2))
        return int(round(hem_base + 1.4 * math.cos(t * math.pi * 2) + lead))

    # fill scanlines, clipping each column at its hem_y
    for y in range(waist_y, min(h, hem_base + 8)):
        u = (y - waist_y) / max(1, hem_base - waist_y)
        wid = width_at(y)
        cx = center_at(y)
        l = int(round(cx - wid / 2))
        r = int(round(cx + wid / 2))
        l = max(0, l)
        r = min(w - 1, r)
        # front opening: a gap down the middle that widens slightly toward the hem
        gap_l = gap_r = None
        if opening and face == 'front':
            gw = opening + u * 1.2
            gap_l = int(round(cx - gw))
            gap_r = int(round(cx + gw))
        for x in range(l, r + 1):
            if y > hem_y_at(x):
                continue
            if gap_l is not None and gap_l < x < gap_r:
                # 1px lining on the inner edge only; the gap shows the shirt/sarashi underneath
                if lining and (x == gap_l + 1 or x == gap_r - 1) and u > 0.05:
                    LT = tri(lining)
                    layer[y, x] = LT['b'] + (255,)
                continue
            # shade: shadow on the right (or back side on a profile)
            t = 0 if r == l else (x - l) / (r - l)
            if face == 'left':
                k = t  # shadow toward the back (+x)
            elif face == 'right':
                k = 1 - t
            else:
                k = t
            if k < 0.12:
                col = T['h']
            elif k > 0.88:
                col = T['s']
            else:
                col = T['b']
            layer[y, x] = col + (255,)

    # pleats: slightly curved shadow lines that follow the cloth, 5 of them
    npleat = 5 if not opening else 3
    for i in range(1, npleat + 1):
        frac = i / (npleat + 1)
        for y in range(waist_y + 2, min(h, hem_base + 4)):
            u = (y - waist_y) / max(1, hem_base - waist_y)
            wid = width_at(y)
            cx = center_at(y)
            x = int(round(cx - wid / 2 + frac * wid + swing * 0.15 * u))
            hy = hem_y_at(x)
            if y >= hy - 1:
                continue
            if 0 <= x < w and layer[y, x, 3] > 80:
                layer[y, x] = T['s'] + (255,)
    ink_silhouette(layer)
    # re-join the waist: do NOT ink the top row — leave it open so it tucks under the top
    for x in range(w):
        if layer[waist_y, x, 3] > 80:
            # match fill, no ink cap
            if tuple(layer[waist_y, x][:3]) == tuple(INK[:3]):
                layer[waist_y, x] = T['b'] + (255,)
        if waist_y + 1 < h and layer[waist_y + 1, x, 3] > 80 and tuple(layer[waist_y + 1, x][:3]) == tuple(INK[:3]):
            # keep a very short ink only at the left/right corners, not a shelf
            pass
    # clear a 1px ink shelf across the waist if present
    # (ink_silhouette will have inked the top edge; wipe the interior of that row)
    xs = np.where(layer[waist_y, :, 3] > 80)[0]
    if len(xs) >= 4:
        for x in range(xs[0] + 1, xs[-1]):
            if tuple(layer[waist_y, x][:3]) == tuple(INK[:3]):
                layer[waist_y, x] = T['b'] + (255,)
    return layer, hem_base, hem_cx, hem_w


def composite(under, layer, keep_top):
    """Paint layer over under, but keep_top pixels (arms, bags, embroidery) stay from under."""
    out = under.copy()
    op = layer[:, :, 3] > 80
    put = op & (~keep_top)
    out[put] = layer[put]
    return out


def arms_and_bags_mask(orig, waist_y, wL, wR, who, look):
    h, w = orig.shape[:2]
    m = np.zeros((h, w), dtype=bool)
    cx = (wL + wR) / 2
    for y in range(max(0, waist_y - 20), h):
        for x in range(w):
            p = orig[y, x]
            if p[3] < 40:
                continue
            if is_bag_pixel(p, who, look) or is_emb(p, None):
                m[y, x] = True
                continue
            # hanging hand / forearm: skin outboard of the waist, or clearly to the side
            if is_skin(p) and (x < wL - 2 or x > wR + 2 or abs(x - cx) > (wR - wL) * 0.62):
                m[y, x] = True
    return m


def redraw_cell(cell, base, who, look, sheet, face, col, cols, params=None):
    spec = SPEC[(who, look)]
    a = cell
    h, w = a.shape[:2]
    wy, wsp = find_top_hem(a, spec, who, look)
    wL, wR = torso_span_at_waist(a, wy, spec)
    # start the skirt 1px below the top hem so it tucks
    waist_y = min(h - 20, wy + 1)
    lx, rx, fy, _ = feet_from(a, base, who, waist_y)
    keep = keep_mask(a, base, who, look, spec, waist_y)
    # don't keep old skirt fill
    fill, lining = spec['fill'], spec.get('lining')
    coat = spec.get('coat')
    for y in range(waist_y, h):
        for x in range(w):
            p = a[y, x]
            if is_fill_or_ink_of(p, fill, lining) and not is_emb(p, lining) and not is_bag_pixel(p, who, look):
                # shoes: aoi dark boots vs dark skirt — keep only near fy
                if who == 'aoi' and is_shoe_like(p, 'aoi') and y >= fy - 12:
                    continue
                keep[y, x] = False
            if coat and near(p, coat, 70) and y > waist_y + 8 and not is_emb(p, lining):
                # lower white coat tails may be redrawn for yankii aoi; keep upper coat
                if spec['kind'] == 'skirt+coat' and y < waist_y + 10:
                    continue
                if spec['kind'] == 'skirt+coat':
                    pass  # leave the coat; we only replace the navy skirt
    erased = erase_old(a, keep, waist_y, fill, lining, coat if spec['kind'] == 'coat' else None, wL, wR)
    erased = paste_base_legs(erased, base, who, waist_y, fill, lining)

    if params is None:
        sw0, lf0 = stride_phase(sheet, col, cols)
        ms, ml = motion_amp(sheet, face)
        swing = sw0 * spec['swing'] * ms
        lift = lf0 * spec['lift'] * ml
        if sheet.replace('_cap', '') in ('kn', 'sparkn'):
            lift = -abs(spec['lift']) * 0.6  # pool downward
    else:
        swing, lift = params

    kn_pool = sheet.replace('_cap', '') in ('kn', 'sparkn')
    opening = None
    if spec['kind'] == 'coat' and face == 'front' and spec.get('open'):
        opening = max(2, int((wR - wL) * 0.09))
    layer, hem_base, hem_cx, hem_w = draw_skirt_layer(
        h, w, waist_y, wL, wR, fy, swing, max(0, lift) if not kn_pool else 0,
        spec['flare'], spec['length'] + (0.08 if kn_pool else 0),
        fill, face, kn_pool=kn_pool, opening=opening, lining=lining,
    )
    topmask = arms_and_bags_mask(a, waist_y, wL, wR, who, look)
    # also keep embroidery / original torso above waist
    topmask[:waist_y, :] = True
    # keep shoes and bags from erased (already has them) on top of the hem
    shoe = np.zeros((h, w), dtype=bool)
    for y in range(max(0, fy - 14), h):
        for x in range(w):
            p = erased[y, x]
            if who == 'ryo' and is_white_sneaker(p):
                shoe[y, x] = True
            if who == 'aoi' and is_shoe_like(p, 'aoi'):
                shoe[y, x] = True
            if is_bag_pixel(p, who, look) or is_emb(p, lining):
                shoe[y, x] = True
    out = composite(erased, layer, topmask)
    # shoes / bags / kanji over the hem
    out[shoe] = erased[shoe]
    # restore embroidery from the ORIGINAL cell (kanji may have been on the old coat)
    for y in range(h):
        for x in range(w):
            if is_emb(a[y, x], lining):
                out[y, x] = a[y, x]
                # 1px halo of original if it was opaque (keeps lettering crisp)
                for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < h and 0 <= xx < w and is_emb(a[yy, xx], lining) is False:
                        if a[yy, xx, 3] > 40 and near(a[yy, xx], fill, 80):
                            # only restore halo if we still have coat under it
                            if out[yy, xx, 3] > 80:
                                out[yy, xx] = a[yy, xx]
    # restore original ABOVE the waist fully
    out[:waist_y] = a[:waist_y]
    # tuck: a 2px blend just below the waist, prefer original top-garment pixels
    top_col = spec.get('top') or spec.get('coat')
    for y in range(waist_y, min(h, waist_y + 3)):
        for x in range(max(0, wL - 8), min(w, wR + 9)):
            p = a[y, x]
            if top_col and near(p, top_col, spec.get('top_tol', 80)):
                out[y, x] = p
            elif spec.get('top_extra') and near(p, spec['top_extra'][0], spec['top_extra'][1]):
                out[y, x] = p
    return out, dict(swing=swing, lift=lift, waist_y=waist_y, wL=wL, wR=wR, fy=fy)


def process_sheet(who, look, sheet, dst=None, dry=False):
    src = WORLD / f'of_{who}_{look}_{sheet}.webp'
    if not src.exists():
        return None
    im = Image.open(src).convert('RGBA')
    cols, rows, cw, ch, faces = grid_of(who, sheet, im)
    out = im.copy()
    # First pass: measure stride params per row, then smooth, then draw
    for r in range(rows):
        face = faces[r] if r < len(faces) else 'front'
        measures = []
        cells = []
        bases = []
        for c in range(cols):
            cell = arr(im.crop((c * cw, r * ch, c * cw + cw, r * ch + ch)))
            base = base_cell(who, sheet, c, r, cw, ch)
            cells.append(cell)
            bases.append(base)
            sw0, lf0 = stride_phase(sheet, c, cols)
            ms, ml = motion_amp(sheet, face)
            spec = SPEC[(who, look)]
            swing = sw0 * spec['swing'] * ms
            lift = lf0 * spec['lift'] * ml
            if sheet.replace('_cap', '') in ('kn', 'sparkn'):
                lift = -abs(spec['lift']) * 0.6
            measures.append((swing, lift))
        # follow-through smoothing around the loop for walk/jog/rdy
        if sheet.replace('_cap', '') in ('walk', 'jog', 'rdy', 'walk_cap', 'jog_cap', 'rdy_cap'):
            sw = smooth_cycle([m[0] for m in measures], passes=3, lag=0.38)
            sw = clamp_deltas(sw, 3.2)
            lf = smooth_cycle([m[1] for m in measures], passes=2, lag=0.30)
            lf = clamp_deltas(lf, 2.5)
            measures = list(zip(sw, lf))
        for c in range(cols):
            new, info = redraw_cell(cells[c], bases[c], who, look, sheet, face, c, cols, params=measures[c])
            out.paste(to_img(new), (c * cw, r * ch))
    if dry:
        return out, cols, rows, cw, ch, faces
    dest = Path(dst) if dst else src
    dest.parent.mkdir(parents=True, exist_ok=True)
    out.save(dest, 'WEBP', lossless=True, exact=True, quality=100, method=6)
    return out, cols, rows, cw, ch, faces


def main():
    only = [a for a in sys.argv[1:] if not a.startswith('-')]
    sheets = SHEETS
    if '--walk' in sys.argv:
        sheets = ['walk']
    looks = LOOKS
    if only:
        looks = [lk for lk in LOOKS if f'{lk[0]}_{lk[1]}' in only or lk[1] in only]
    n = 0
    for who, look in looks:
        for sheet in sheets:
            src = WORLD / f'of_{who}_{look}_{sheet}.webp'
            if not src.exists():
                continue
            print(f'{who} {look} {sheet} ...', flush=True)
            process_sheet(who, look, sheet)
            n += 1
    print('done', n, 'sheets')


if __name__ == '__main__':
    main()
