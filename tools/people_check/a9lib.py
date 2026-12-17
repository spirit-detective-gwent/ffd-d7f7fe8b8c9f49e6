"""A9 grown-man read + C1 possessed-iris helpers for people_check (GGD-409, Erik t2643u, Dec 16 2026).

A9: measures a Ch2 enemy's scared close-up (world/zhi/f351_<id>_hi.webp) the way the eye reads "boy vs grown man":
  eyeH   = eye opening height / figure height      (chibi faces draw huge eyes)
  irisH  = iris diameter / figure height           (chibi faces draw big irises)
  eyeFW  = eye opening height / face width at the eye line (round chibi head with tall eyes)
Figure = the largest opaque body blob with the purple wisps removed. Face = largest skin blob in the top 30 %.
Eyes = the pair of white sclera blobs inside the face (one eye when hair covers the other, only if it has an iris).
Eyes hidden (sunglasses, mask, hair) -> 'unmeasured' (judge by eye, or list the id in chapters.json grown_ok).

C1 iris: on a possessed bust, a glowing eye should be an empty glow that fills the eye opening (a wide almond of light),
not a small round glowing iris with the eye white around it. iris_like = small round lit core; empty_like = wide lit almond.
"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

A9_LIMITS = {'eyeH': 0.0240, 'irisH': 0.0130, 'eyeFW': 0.200}   # tuned Dec 16 2026 on Gouki celfoe + Batch 1 bosses (pass) vs the shipped chibi f351 sets (fail)

def _body(a):
    r, g, b, al = [a[..., i] for i in range(4)]
    purple = (b > g + 30) & (r > g) & (b >= r - 10)
    body = (al > 200) & ~purple
    lab, n = ndi.label(body)
    if n == 0: return None
    sz = ndi.sum(body, lab, range(1, n + 1)); return lab == (1 + int(np.argmax(sz)))

def a9_measure(path):
    a = np.array(Image.open(path).convert('RGBA')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    body = _body(a)
    if body is None: return {'state': 'unmeasured', 'why': 'empty image'}
    ys, xs = np.nonzero(body); y0, y1 = ys.min(), ys.max(); H = y1 - y0
    mx = a[..., :3].max(2); mn = a[..., :3].min(2); sat = (mx - mn) / np.maximum(mx, 1)
    skin = body & (r >= g) & (g >= b - 5) & (r - b > 25) & (mx > 80) & (sat > 0.12) & (sat < 0.72)
    zone = np.zeros_like(skin); zone[y0:y0 + int(H * 0.30)] = True; sk = skin & zone
    lab, n = ndi.label(ndi.binary_closing(sk, iterations=2))
    if n == 0: return {'state': 'unmeasured', 'why': 'no face skin found'}
    sz = ndi.sum(sk, lab, range(1, n + 1)); face = lab == (1 + int(np.argmax(sz)))
    ff = ndi.binary_fill_holes(ndi.binary_closing(face, iterations=6))
    fy, fx = np.nonzero(ff); fy0, fh = fy.min(), fy.max() - fy.min()
    wh = ff & ~face & (mx > 190) & ((mx - mn) < 50)
    lab2, n2 = ndi.label(wh); c = []
    for i in range(1, n2 + 1):
        m = lab2 == i; s = m.sum()
        if s < ff.sum() * 0.002: continue
        yy, xx = np.nonzero(m); bw = xx.max() - xx.min() + 1; bh = yy.max() - yy.min() + 1
        if yy.mean() > fy0 + fh * 0.7 or bw > bh * 5: continue
        c.append(dict(s=s, cy=yy.mean(), cx=xx.mean(), bw=bw, bh=bh, y0=yy.min(), y1=yy.max(), x0=xx.min(), x1=xx.max()))
    best = None
    for i in range(len(c)):
        for j in range(i + 1, len(c)):
            A, B = c[i], c[j]
            if abs(A['cy'] - B['cy']) < fh * 0.08 and abs(A['cx'] - B['cx']) > fh * 0.12 and max(A['s'], B['s']) < 3 * min(A['s'], B['s']):
                if best is None or A['s'] + B['s'] > best[0]: best = (A['s'] + B['s'], [A, B])
    single = False
    if not best and c:
        C = max(c, key=lambda q: q['s'])
        if C['bh'] > fh * 0.04 and C['cy'] < fy0 + fh * 0.6: best = (C['s'], [C]); single = True
    if not best: return {'state': 'unmeasured', 'why': 'eyes hidden (glasses, mask or hair)'}
    eyes = best[1]
    def iris(C):
        pad = int(max(4, C['bh'] * 0.6))
        sl = (slice(max(0, C['y0'] - pad), C['y1'] + pad + 1), slice(max(0, C['x0'] - pad), C['x1'] + pad + 1))
        w = wh[sl]; R, G, Bc, M, S = r[sl], g[sl], b[sl], mx[sl], sat[sl]
        col = ~w & ~skin[sl] & (M > 40) & (((Bc > G + 20) & (S > 0.3)) | ((M < 160) & (S > 0.25)))
        l3, n3 = ndi.label(col)
        if not n3: return 0
        ss = ndi.sum(col, l3, range(1, n3 + 1)); best_d = 0
        for k in np.argsort(ss)[::-1][:3]:
            yy, xx = np.nonzero(l3 == k + 1); h_, w_ = yy.max() - yy.min() + 1, xx.max() - xx.min() + 1
            if 0.5 < h_ / max(1, w_) < 2.0: best_d = max(best_d, max(h_, w_))   # roughly round = an iris, not a lash line or brow
        return best_d
    irs = [iris(C) for C in eyes]
    if single and max(irs) < H * 0.004: return {'state': 'unmeasured', 'why': 'one white blob with no iris (glasses shine?)'}
    ey = int(np.mean([C['cy'] for C in eyes])); row = np.nonzero(ff[ey])[0]; fw = max(1, row.max() - row.min())
    eh = float(np.mean([C['bh'] for C in eyes])); ir = float(np.median([v for v in irs if v] or [0]))
    m = {'eyeH': round(float(eh / H), 4), 'irisH': round(float(ir / H), 4), 'eyeFW': round(float(eh / fw), 3), 'single_eye': bool(single)}
    bad = [k for k in ('eyeH', 'irisH', 'eyeFW') if m[k] > A9_LIMITS[k]]
    m['state'] = 'boy' if bad else 'grown'; m['over'] = bad
    return m

def _glow_eyes(a, W):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a.max(2); L = (r * 299 + g * 587 + b * 114) / 1000
    Hh = a.shape[0]; zone = np.zeros(L.shape, bool); zone[int(Hh * .18):int(Hh * .58), int(W * .15):int(W * .85)] = True
    glow = zone & (b > 140) & (b > g + 45) & (r > g + 5) & (mx > 165)
    lab, n = ndi.label(glow)
    if n == 0: return None, L
    sz = ndi.sum(glow, lab, range(1, n + 1)); cs = []
    for i in np.argsort(sz)[::-1][:6]:
        if sz[i] < 20: break
        m = lab == (i + 1); k = np.argmax(np.where(m, L, -1)); cy, cx = np.unravel_index(k, L.shape); cs.append((cy, cx))
    for i in range(len(cs)):
        for j in range(i + 1, len(cs)):
            A, B = cs[i], cs[j]
            if abs(A[0] - B[0]) < Hh * 0.04 and W * 0.06 < abs(A[1] - B[1]) < W * 0.45: return (A, B), L
    return None, L

def c1_iris(path):
    """-> {'state': 'iris' | 'empty' | 'unmeasured', 'eyes': [(w/D, h/D, kind), ..]}"""
    im = Image.open(path).convert('RGB'); s = 480 / im.height; im = im.resize((int(im.width * s), 480), Image.LANCZOS)
    a = np.array(im).astype(int); W = a.shape[1]; pair, L = _glow_eyes(a, W)
    if not pair: return {'state': 'unmeasured', 'eyes': []}
    D = abs(pair[0][1] - pair[1][1]); g, b = a[..., 1], a[..., 2]; out = []
    for cy, cx in pair:
        win = (slice(max(0, cy - D // 3), cy + D // 3), slice(max(0, cx - D // 2), cx + D // 2))
        sub = L[win]; bg = np.percentile(sub, 20); pk = L[cy, cx]
        lit = (sub > bg + (pk - bg) * 0.45) & ((b[win] > g[win] + 25) | (sub > 200))
        lab, n = ndi.label(lit); k = lab[cy - win[0].start, cx - win[1].start]
        if k == 0: out.append((0, 0, 'none')); continue
        yy, xx = np.nonzero(lab == k); w_, h_ = (xx.max() - xx.min() + 1) / D, (yy.max() - yy.min() + 1) / D
        kind = 'bleed' if h_ >= 0.2 else ('empty' if w_ >= 0.19 else 'iris')
        out.append((round(float(w_), 2), round(float(h_), 2), kind))
    kinds = [o[2] for o in out]
    st = 'iris' if 'iris' in kinds and 'empty' not in kinds else ('empty' if 'empty' in kinds else 'unmeasured')
    return {'state': st, 'eyes': out}
