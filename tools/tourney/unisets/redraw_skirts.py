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


def motion_params(sheet, col, cols, face):
    """Large, readable secondary motion. Walk is two 4-frame steps (contacts 0/4,
    passing 2/6). Kick is front-edge forward(+) / trail(-). Width is pleats open(+)
    at contact and closed(-) at passing. Sway is left-right over the full cycle.
    Bob is waist down on contact, up on passing. No lag-filter damping."""
    key = sheet.replace('_cap', '')
    n = max(1, cols)
    if key == 'walk':
        step = col % 4
        kick = {0: 1.00, 1: 1.25, 2: -0.95, 3: -0.10}[step]
        width = {0: 1.00, 1: 0.50, 2: -0.90, 3: -0.15}[step]
        sway = math.sin(2 * math.pi * col / 8.0)
        bob = {0: 2.5, 1: 1.0, 2: -2.5, 3: -1.0}[step]
        return dict(kick=kick, width=width, sway=sway, bob=bob,
                    amp_kick=16.0, amp_width=10.0, amp_sway=9.0, amp_lift=7.0)
    if key == 'jog':
        half = n / 2.0
        t = (col % half) / half
        # peak kick slightly AFTER contact (follow-through / drag a frame behind)
        kick = math.cos(2 * math.pi * t - 0.40)
        width = math.cos(2 * math.pi * t)
        sway = math.sin(2 * math.pi * col / n)
        bob = 3.0 * math.cos(2 * math.pi * t)
        return dict(kick=kick, width=width, sway=sway, bob=bob,
                    amp_kick=20.0, amp_width=14.0, amp_sway=10.0, amp_lift=10.0)
    if key == 'rdy':
        t = col / n
        kick = 0.25 * math.sin(2 * math.pi * t)
        width = 0.20 * math.cos(2 * math.pi * t)
        sway = 0.35 * math.sin(2 * math.pi * t)
        bob = 1.0 * math.sin(2 * math.pi * t)
        return dict(kick=kick, width=width, sway=sway, bob=bob,
                    amp_kick=8.0, amp_width=6.0, amp_sway=5.0, amp_lift=3.0)
    if key in ('kn', 'sparkn'):
        t = col / n
        return dict(kick=0.15 * math.sin(math.pi * t), width=0.2, sway=0.15 * math.sin(math.pi * t),
                    bob=0.0, amp_kick=4.0, amp_width=8.0, amp_sway=3.0, amp_lift=-8.0,
                    pool=True)
    if key in ('amb', 'ambv'):
        t = col / n
        kick = 0.7 * math.sin(math.pi * t)
        return dict(kick=kick, width=0.4 * math.cos(math.pi * t), sway=0.4 * math.sin(math.pi * t),
                    bob=1.0 * kick, amp_kick=14.0, amp_width=8.0, amp_sway=6.0, amp_lift=8.0)
    t = col / n
    kick = 0.4 * math.sin(2 * math.pi * t)
    return dict(kick=kick, width=0.3 * math.cos(2 * math.pi * t),
                sway=0.4 * math.sin(2 * math.pi * t), bob=1.0 * math.sin(2 * math.pi * t),
                amp_kick=8.0, amp_width=6.0, amp_sway=5.0, amp_lift=4.0)


def draw_skirt_layer(h, w, waist_y, wL, wR, foot_y, mp, flare, length, fill, face,
                     opening=None, lining=None):
    """Cloth with independent front and back hems. Side views kick / trail;
    front and back sway and open/close the pleats. Pixel-art ink, no AA."""
    T = tri(fill)
    layer = np.zeros((h, w, 4), dtype=np.uint8)
    wx = (wL + wR) / 2.0
    ww = max(12, wR - wL)
    pool = bool(mp.get('pool'))
    kick = mp['kick'] * mp['amp_kick']
    width_mod = mp['width'] * mp['amp_width']
    sway = mp['sway'] * mp['amp_sway']
    lift = abs(mp['amp_lift']) * (0.35 + 0.65 * abs(mp['kick']))
    if pool:
        lift = -abs(mp['amp_lift'])
        hem_base = min(h - 2, foot_y + 2)
    else:
        hem_base = int(round(waist_y + (foot_y - waist_y) * length - max(0, lift * 0.25)))
        hem_base = min(foot_y - 4, hem_base)
        hem_base = max(waist_y + 16, hem_base)

    # --- hem targets ---
    if face in ('left', 'right'):
        # Side views SHEAR: front edge kicks forward on contact and comes back
        # (trails) on passing; the back edge lags the other way so the coat
        # keeps volume instead of collapsing into a thin column.
        flare_pad = max(5.0, ww * max(0.0, flare - 1.0) * 0.5)
        if face == 'left':
            # forward is -x
            hem_front = wL - flare_pad - kick
            hem_back = wR + flare_pad - 0.30 * kick
        else:
            hem_front = wR + flare_pad + kick
            hem_back = wL - flare_pad + 0.30 * kick
        min_w = max(28.0, ww * 0.95)
        if face == 'left' and hem_back - hem_front < min_w:
            mid = (hem_front + hem_back) / 2
            hem_front, hem_back = mid - min_w / 2, mid + min_w / 2
        if face == 'right' and hem_front - hem_back < min_w:
            mid = (hem_front + hem_back) / 2
            hem_back, hem_front = mid - min_w / 2, mid + min_w / 2
        hem_cx = (hem_front + hem_back) / 2.0
        hem_w = abs(hem_back - hem_front)
    else:
        # front / back: sway the hem and open/close its width (pleats)
        base_w = ww * flare
        hem_w = max(ww + 8, base_w + width_mod)
        hem_cx = wx + sway
        hem_front = hem_cx - hem_w / 2
        hem_back = hem_cx + hem_w / 2

    def ease(u):
        u = max(0.0, min(1.0, u))
        # smoothstep + a mid-hip pear so it is not a trapezoid
        s = u * u * (3 - 2 * u)
        return s + 0.10 * math.sin(math.pi * u)

    def edges_at(y):
        u = (y - waist_y) / max(1, hem_base - waist_y)
        e = ease(u)
        if face == 'left':
            L = wL + (hem_front - wL) * e
            R = wR + (hem_back - wR) * e
        elif face == 'right':
            L = wL + (hem_back - wL) * e
            R = wR + (hem_front - wR) * e
        else:
            cx = wx + (hem_cx - wx) * e
            # width grows with ease, plus pear
            wid = ww + (hem_w - ww) * e
            L = cx - wid / 2
            R = cx + wid / 2
        return L, R, u

    def hem_y_at(x, Lh, Rh):
        # lower at the trailing side, lifted over the leading (front) edge so the foot shows
        if Rh == Lh:
            t = 0.5
        else:
            t = (x - Lh) / (Rh - Lh)
        t = max(0.0, min(1.0, t))
        if face == 'left':
            # front is left (t=0): lift when kicking forward
            lead = -lift * max(0.0, 1.0 - t) * max(0.0, mp['kick'])
            trail = 2.0 * t * max(0.0, -mp['kick'])
        elif face == 'right':
            lead = -lift * max(0.0, t) * max(0.0, mp['kick'])
            trail = 2.0 * (1.0 - t) * max(0.0, -mp['kick'])
        else:
            # front/back: slight scallop + lift on the sway side
            lead = -0.4 * lift * abs(mp['sway']) * math.sin(t * math.pi)
            trail = 1.6 * math.cos(t * math.pi * 2)
        return int(round(hem_base + trail + lead))

    for y in range(waist_y, min(h, hem_base + 10)):
        L, R, u = edges_at(y)
        l = max(0, int(round(L)))
        r = min(w - 1, int(round(R)))
        if r < l:
            l, r = r, l
        gap_l = gap_r = None
        if opening and face == 'front':
            gw = opening + u * 1.2
            cx = (L + R) / 2
            gap_l = int(round(cx - gw))
            gap_r = int(round(cx + gw))
        for x in range(l, r + 1):
            if y > hem_y_at(x, L, R):
                continue
            if gap_l is not None and gap_l < x < gap_r:
                if lining and (x == gap_l + 1 or x == gap_r - 1) and u > 0.05:
                    layer[y, x] = tri(lining)['b'] + (255,)
                continue
            t = 0 if r == l else (x - l) / (r - l)
            if face == 'left':
                k = t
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

    # pleats: angle with the kick (side) or open/close with width (front/back)
    npleat = 5 if not opening else 3
    for i in range(1, npleat + 1):
        frac = i / (npleat + 1)
        # open pleats: spread fracs when width_mod > 0
        spread = 1.0 + 0.18 * mp['width']
        frac_i = 0.5 + (frac - 0.5) * spread
        for y in range(waist_y + 2, min(h, hem_base + 4)):
            L, R, u = edges_at(y)
            x = int(round(L + (R - L) * frac_i + (kick * 0.12 * u if face in ('left', 'right') else sway * 0.08 * u)))
            hy = hem_y_at(x, L, R)
            if y >= hy - 1:
                continue
            if 0 <= x < w and layer[y, x, 3] > 80:
                layer[y, x] = T['s'] + (255,)

    ink_silhouette(layer)
    # wipe the ink shelf at the waist so the skirt tucks under the top
    xs = np.where(layer[waist_y, :, 3] > 80)[0]
    if len(xs) >= 4:
        for x in range(int(xs[0]) + 1, int(xs[-1])):
            if tuple(layer[waist_y, x][:3]) == tuple(INK[:3]):
                layer[waist_y, x] = T['b'] + (255,)
    return layer


def composite(under, layer, keep_top):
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
            if is_skin(p) and (x < wL - 2 or x > wR + 2 or abs(x - cx) > (wR - wL) * 0.62):
                m[y, x] = True
    return m


def clean_orphans(out, keep):
    """Remove stray fragments left from the erase (disconnected ink/fill crumbs)."""
    h, w = out.shape[:2]
    op = out[:, :, 3] > 40
    seen = np.zeros((h, w), dtype=bool)
    from collections import deque
    comps = []
    for y in range(h):
        xs = np.where(op[y] & (~seen[y]))[0]
        for x in xs:
            if seen[y, x]:
                continue
            q = deque([(y, x)])
            seen[y, x] = True
            pix = [(y, x)]
            while q:
                cy, cx = q.popleft()
                for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)):
                    yy, xx = cy + dy, cx + dx
                    if 0 <= yy < h and 0 <= xx < w and op[yy, xx] and not seen[yy, xx]:
                        seen[yy, xx] = True
                        q.append((yy, xx))
                        pix.append((yy, xx))
            comps.append(pix)
    if not comps:
        return out
    comps.sort(key=len, reverse=True)
    main = comps[0]
    keep_set = set(main)
    # also keep any component that overlaps the keep mask (bag, hair) or is large
    kxy = set(zip(*np.where(keep))) if keep is not None and keep.any() else set()
    for pix in comps[1:]:
        if len(pix) >= 80:
            keep_set.update(pix)
            continue
        if any((y, x) in kxy for y, x in pix):
            keep_set.update(pix)
            continue
        # drop
        for y, x in pix:
            out[y, x] = (0, 0, 0, 0)
    return out


def paint_side_stripe(out, layer, lining, face, waist_y):
    """2px accent stripe inset from the forward edge of a side-view coat."""
    h, w = out.shape[:2]
    op = layer[:, :, 3] > 80
    ink = (22, 18, 28, 255)
    fill_c = tuple(int(x) for x in lining[:3]) + (255,)
    # slightly darker edge of the stripe
    shade = (max(0, fill_c[0] - 30), max(0, fill_c[1] - 30), max(0, fill_c[2] - 20), 255)
    for y in range(waist_y + 2, h):
        xs = np.where(op[y])[0]
        if len(xs) < 8:
            continue
        if face == 'left':
            x0 = int(xs[0]) + 2
            span = (x0, x0 + 1)
        else:
            x0 = int(xs[-1]) - 2
            span = (x0 - 1, x0)
        for i, x in enumerate(span):
            if 0 <= x < w and op[y, x]:
                # don't overwrite ink outline
                if tuple(layer[y, x][:3]) == tuple(ink[:3]):
                    continue
                out[y, x] = fill_c if i == 0 or face == 'left' else shade



def redraw_cell(cell, base, who, look, sheet, face, col, cols, params=None):
    spec = SPEC[(who, look)]
    a = cell
    h, w = a.shape[:2]
    wy, wsp = find_top_hem(a, spec, who, look)
    wL, wR = torso_span_at_waist(a, wy, spec)
    waist_y = min(h - 20, wy + 1)
    lx, rx, fy, _ = feet_from(a, base, who, waist_y)
    keep = keep_mask(a, base, who, look, spec, waist_y)
    fill, lining = spec['fill'], spec.get('lining')
    coat = spec.get('coat')
    for y in range(waist_y, h):
        for x in range(w):
            p = a[y, x]
            if is_fill_or_ink_of(p, fill, lining) and not is_emb(p, lining) and not is_bag_pixel(p, who, look):
                if who == 'aoi' and is_shoe_like(p, 'aoi') and y >= fy - 12:
                    continue
                keep[y, x] = False
    # erase the whole lower column (old highlight slabs included)
    erased = erase_old(a, keep, waist_y, fill, lining, coat if spec['kind'] == 'coat' else None, wL, wR)
    # widen erase: anything below the waist, not kept, not a shoe, goes
    # (catches debris outside the first margin)
    for y in range(waist_y, h):
        for x in range(w):
            if keep[y, x] or erased[y, x, 3] < 40:
                continue
            p = erased[y, x]
            if who == 'ryo' and is_white_sneaker(p):
                continue
            if who == 'aoi' and is_shoe_like(p, 'aoi') and y >= fy - 12:
                continue
            if is_emb(p, lining) or is_bag_pixel(p, who, look) or is_skin(p):
                continue
            erased[y, x] = (0, 0, 0, 0)
    erased = paste_base_legs(erased, base, who, waist_y, fill, lining)

    mp = params if params is not None else motion_params(sheet, col, cols, face)
    # body bob shows in the waist
    wy_draw = int(round(waist_y + mp['bob']))
    wy_draw = max(waist_y - 4, min(waist_y + 4, wy_draw))
    # when the waist drops, start the skirt a little lower but keep a 3px tuck into the top
    tuck = min(wy_draw, waist_y)

    opening = None
    if spec['kind'] == 'coat' and face == 'front' and spec.get('open'):
        opening = max(2, int((wR - wL) * 0.09))
    layer = draw_skirt_layer(
        h, w, wy_draw, wL, wR, fy, mp, spec['flare'], spec['length'],
        fill, face, opening=opening, lining=lining,
    )
    # if bob moved the waist down, copy the top of the layer up so it still tucks
    if wy_draw > tuck:
        for y in range(tuck, wy_draw):
            layer[y] = layer[wy_draw]
            # but only the columns that are skirt at wy_draw, already copied

    topmask = arms_and_bags_mask(a, waist_y, wL, wR, who, look)
    topmask[:tuck, :] = True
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
    out[shoe] = erased[shoe]
    for y in range(h):
        for x in range(w):
            if not is_emb(a[y, x], lining):
                continue
            # keep hat-band / upper logos; keep lower embroidery only where
            # the new garment (or a kept bag/shoe) still sits, so stripes
            # don't float off the redrawn coat edge
            if y < waist_y or out[y, x, 3] > 80 or keep[y, x] or shoe[y, x]:
                out[y, x] = a[y, x]
    # racing stripe on long coats: paint on the new side-view silhouette so
    # it follows the kick instead of sitting in the old column
    if spec['kind'] == 'coat' and face in ('left', 'right') and lining is not None:
        paint_side_stripe(out, layer, lining, face, waist_y)
    out[:tuck] = a[:tuck]
    top_col = spec.get('top') or spec.get('coat')
    for y in range(tuck, min(h, tuck + 4)):
        for x in range(max(0, wL - 8), min(w, wR + 9)):
            p = a[y, x]
            if top_col and near(p, top_col, spec.get('top_tol', 80)):
                out[y, x] = p
            elif spec.get('top_extra') and near(p, spec['top_extra'][0], spec['top_extra'][1]):
                out[y, x] = p
    out = clean_orphans(out, keep)
    return out, dict(mp=mp, waist_y=wy_draw, wL=wL, wR=wR, fy=fy)


def process_sheet(who, look, sheet, dst=None, dry=False):
    src = WORLD / f'of_{who}_{look}_{sheet}.webp'
    if not src.exists():
        return None
    im = Image.open(src).convert('RGBA')
    cols, rows, cw, ch, faces = grid_of(who, sheet, im)
    out = im.copy()
    for r in range(rows):
        face = faces[r] if r < len(faces) else 'front'
        for c in range(cols):
            cell = arr(im.crop((c * cw, r * ch, c * cw + cw, r * ch + ch)))
            base = base_cell(who, sheet, c, r, cw, ch)
            mp = motion_params(sheet, c, cols, face)
            new, info = redraw_cell(cell, base, who, look, sheet, face, c, cols, params=mp)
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
