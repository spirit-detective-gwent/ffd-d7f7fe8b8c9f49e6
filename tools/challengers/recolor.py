# v6568-tourney: copy of tools/hhch2/recolor.py (+ the 'ns' not-skin rule key). Originally copied from the v6566 sukajan shop recolor tool (handmade palette repaint)
"""Handmade palette repaint of an existing cel sheet into a shopkeeper's own look.
Rules work per frame on the figure's own bounding box (y as a 0..1 fraction of the figure height),
pick pixels by hue / saturation / value, and repaint them to a target colour while keeping the
sheet's own 3-tone shading (value ratio against the rule's median)."""
import colorsys, numpy as np
from PIL import Image
GRID = {'walk': (8, 4), 'idle': (4, 4), 'map': (1, 1), 'fig': (1, 1)}

def hsv_arr(a):
    rgb = a[..., :3].astype(np.float32) / 255.0
    mx = rgb.max(-1); mn = rgb.min(-1); d = mx - mn
    h = np.zeros_like(mx)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    m = d > 1e-6
    rm = m & (mx == r); gm = m & (mx == g) & ~rm; bm = m & ~rm & ~gm
    h[rm] = ((g - b)[rm] / d[rm]) % 6
    h[gm] = ((b - r)[gm] / d[gm]) + 2
    h[bm] = ((r - g)[bm] / d[bm]) + 4
    h = h * 60.0
    s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0)
    return h, s, mx

def hexrgb(c):
    c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], np.float32)

def sel(h, s, v, r):
    m = np.ones_like(v, bool)
    if 'h' in r:
        lo, hi = r['h']
        m &= ((h >= lo) & (h <= hi)) if lo <= hi else ((h >= lo) | (h <= hi))
    if 's' in r: m &= (s >= r['s'][0]) & (s <= r['s'][1])
    if 'v' in r: m &= (v >= r['v'][0]) & (v <= r['v'][1])
    if r.get('ns'):  # v6568-tourney: keep skin (hands, faces) out of a clothes rule
        sk = ((h >= 8) & (h <= 40)) & (s >= 0.16) & (s <= 0.62) & (v >= 0.45)
        m &= ~sk
    return m

def apply(img, kind, rules, ref_med=None):
    a = np.array(img.convert('RGBA')).astype(np.float32)
    H, Wd = a.shape[:2]; cols, rows = GRID[kind]
    cw, ch = Wd // cols, H // rows
    h, s, v = hsv_arr(a)
    alpha = a[..., 3] > 20
    out = a.copy()
    meds = ref_med if ref_med is not None else {}
    masks = []; RIM = {}
    for ri in range(rows):
        for ci in range(cols):
            y0, x0 = ri * ch, ci * cw
            al = alpha[y0:y0 + ch, x0:x0 + cw]
            ys, xs = np.nonzero(al)
            if len(ys) == 0: continue
            top, bot = ys.min(), ys.max(); fh = max(1, bot - top)
            left, right = xs.min(), xs.max(); fw = max(1, right - left)
            yy = (np.arange(ch)[:, None] - top) / fh * np.ones((1, cw))
            xx = np.ones((ch, 1)) * ((np.arange(cw)[None, :] - left) / fw)
            for k, r in enumerate(rules):
                if r.get('rows') is not None and ri not in r['rows']: continue
                m = al & sel(h[y0:y0 + ch, x0:x0 + cw], s[y0:y0 + ch, x0:x0 + cw], v[y0:y0 + ch, x0:x0 + cw], r)
                y_lo, y_hi = r.get('y', (0, 1)); m &= (yy >= y_lo) & (yy <= y_hi)
                if 'x' in r: m &= (xx >= r['x'][0]) & (xx <= r['x'][1])
                if r.get('cc'):  # v6568-smooth: keep only the pieces connected to the top of the figure (the hair), so eyebrows / eyes / ears are never repainted
                    from scipy import ndimage as ndi
                    lab, n = ndi.label(ndi.binary_dilation(m, iterations=r['dil']) if r.get('dil') else m, structure=np.ones((3, 3)))
                    if n:
                        sz = ndi.sum(m, lab, range(1, n + 1)); big = sz.max()
                        seeds = [i + 1 for i in range(n) if sz[i] >= big * r.get('frac', 0.3)]
                        m &= np.isin(lab, seeds)
                if r.get('grow'):  # also take the anti-aliased rim pixels next to the repainted hair (lighter / less saturated mixes of hair and outline) so no brown halo is left
                    rr = dict(r); rr['v'] = r['gv']; rr['s'] = r['gs']; rr['h'] = r.get('gh', r.get('h'))
                    if rr['h'] is None: rr.pop('h')
                    from scipy import ndimage as ndi
                    rim = al & sel(h[y0:y0 + ch, x0:x0 + cw], s[y0:y0 + ch, x0:x0 + cw], v[y0:y0 + ch, x0:x0 + cw], rr) & ndi.binary_dilation(m, iterations=r['grow']) & (yy >= y_lo) & (yy <= y_hi)
                    RIM[(k, y0, x0)] = rim & ~m; m = m | rim
                    from scipy import ndimage as ndi2
                    cnt = ndi2.convolve(m.astype(np.int8), np.ones((3, 3), np.int8), mode='constant')
                    m = m & (cnt >= r.get('maj', 3))  # drop lone mis-picked pixels (speckles on the face / ear)
                masks.append((k, y0, x0, m))
    # median value per rule (from the reference sheet if given, so every sheet shades alike)
    for k, r in enumerate(rules):
        if k in meds: continue
        vals = [v[y0:y0 + ch, x0:x0 + cw][m] for kk, y0, x0, m in masks if kk == k]
        vals = np.concatenate(vals) if vals else np.array([0.5])
        meds[k] = float(np.median(vals)) if len(vals) else 0.5
    done = np.zeros(alpha.shape, bool)
    for k, y0, x0, m in masks:
        r = rules[k]
        reg = done[y0:y0 + ch, x0:x0 + cw]
        m = m & ~reg
        if not m.any(): continue
        tgt = hexrgb(r['to'])
        vv = v[y0:y0 + ch, x0:x0 + cw][m]
        ratio = np.clip(vv / max(meds[k], 1e-3), 0.25, 1.9) ** r.get('gamma', 1.0)
        if (k, y0, x0) in RIM:  # rim pixels are hair/outline mixes: keep them dark, never brighter than the hair's own median
            rm = RIM[(k, y0, x0)][m] if False else RIM[(k, y0, x0)]
            ratio = np.where(rm[m], np.minimum(ratio, 0.8), ratio)
        col = np.clip(tgt[None, :] * ratio[:, None], 0, 255)
        blk = out[y0:y0 + ch, x0:x0 + cw]
        blk[..., :3][m] = col
        reg |= m
    return Image.fromarray(out.astype(np.uint8), 'RGBA'), meds
