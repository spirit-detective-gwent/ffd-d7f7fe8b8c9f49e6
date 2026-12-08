"""tools/mbike/sdf.py - a tiny vectorised SDF ray-marcher for code-painted overworld sprites (numpy only).
World: x east, y south (toward the camera), z up, in walk-sheet cell px (1 cell px = 0.33594 world px).
Screen: sx = x, sy = y*K - z (the overworld's oblique view: heights 1:1, ground depth foreshortened by K).
Cel shading (base / shade / light), outer + depth outlines in the game's outline colour, 2x supersampled."""
import numpy as np, math

K = 0.5
N1 = math.sqrt(1 + K * K)
SS = 2
OL = np.array([16, 15, 22], float)
LDIR = np.array([-0.55, 0.45, 0.75]); LDIR = LDIR / np.linalg.norm(LDIR)
VDIR = -np.array([0.0, 1.0, K]) / N1  # ray direction (away from the camera)


def nrm(v): return np.asarray(v, float) / np.linalg.norm(v)


def rotz(a):
    c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.0]])


def roty(a):  # about the local L axis (pitch: +a tips the top backward)
    c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def rotx(a):
    c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])

# ---- primitives: each returns f(P) -> distances, P (N,3) in the frame the primitive was defined in ----


def sphere(c, r):
    c = np.asarray(c, float); return lambda P: np.linalg.norm(P - c, axis=1) - r


def capsule(a, b, r, r2=None):
    a = np.asarray(a, float); b = np.asarray(b, float); ba = b - a; bb = ba @ ba; r2 = r if r2 is None else r2

    def f(P):
        pa = P - a; h = np.clip((pa @ ba) / bb, 0, 1); return np.linalg.norm(pa - h[:, None] * ba, axis=1) - (r + (r2 - r) * h)
    return f


def rbox(c, half, r=0.0, R=None):
    c = np.asarray(c, float); hl = np.asarray(half, float) - r

    def f(P):
        q = P - c
        if R is not None: q = q @ R  # R: local->frame rotation (columns = local axes)
        q = np.abs(q) - hl
        return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - r
    return f


def ellip(c, rad, R=None):
    c = np.asarray(c, float); rad = np.asarray(rad, float)

    def f(P):
        q = P - c
        if R is not None: q = q @ R
        k0 = np.linalg.norm(q / rad, axis=1); k1 = np.linalg.norm(q / (rad * rad), axis=1) + 1e-9
        return k0 * (k0 - 1) / k1
    return f


def cyl(c, axis, r, h, rr=0.0):
    c = np.asarray(c, float); ax = nrm(axis)

    def f(P):
        q = P - c; y = q @ ax; x = np.linalg.norm(q - y[:, None] * ax, axis=1)
        dx = x - (r - rr); dy = np.abs(y) - (h - rr)
        return np.minimum(np.maximum(dx, dy), 0) + np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - rr
    return f


def smin(fs, k):
    def f(P):
        d = fs[0](P)
        for g in fs[1:]:
            d2 = g(P); h = np.clip(0.5 + 0.5 * (d2 - d) / k, 0, 1); d = d2 + (d - d2) * h - k * h * (1 - h)
        return d
    return f


def inter(a, b): return lambda P: np.maximum(a(P), b(P))


def sub(a, b): return lambda P: np.maximum(a(P), -b(P))


def plane(n, off):  # n.p - off <= 0 is inside
    n = nrm(n); return lambda P: P @ n - off


class Frame:
    """a rigid frame: local (F forward, L right, Z up) at ground point O with heading h (rad, 0 = east, pi/2 = south)."""
    def __init__(self, O, h):
        self.O = np.asarray(O, float); self.h = h; c, s = math.cos(h), math.sin(h)
        self.f = np.array([c, s, 0.0]); self.r = np.array([-s, c, 0.0]); self.u = np.array([0, 0, 1.0])
        self.M = np.stack([self.f, self.r, self.u], 1)  # world = O + M @ local

    def w(self, p): return self.O + self.M @ np.asarray(p, float)

    def loc(self, P): return (P - self.O) @ self.M

    def wrap(self, fn): return lambda P: fn(self.loc(P))


def scr(p):  # world -> screen
    return np.array([p[0], p[1] * K - p[2]])


def depth(p): return (p[1] + K * p[2]) / N1


class Scene:
    def __init__(self, mats):
        self.mats = mats; self.ro = 1.9; self.ri = 1.1; self.prims = []; self.bills = []; self.shadows = []; self.pts = []

    def add(self, fn, mat, part=None, bound=None, ol=True):
        self.prims.append(dict(f=fn, mat=mat, part=part if part is not None else len(self.prims) + 1, ol=ol))
        if bound is not None: self.pts.extend(bound)
        return self

    def bill(self, img, anchor, wp, plane_y, part=-5):
        """img: RGBA uint8 (h,w,4) at cell scale; anchor: (ax, ay) px in img that sits at world point wp; drawn on the vertical plane y = plane_y."""
        self.bills.append(dict(img=img, a=anchor, wp=np.asarray(wp, float), py=plane_y, part=part))
        h, w = img.shape[:2]; s = scr(wp)
        self.pts.extend([[s[0] - anchor[0], s[1] - anchor[1], 'S'], [s[0] - anchor[0] + w, s[1] - anchor[1] + h, 'S']])

    def shadow(self, poly, alpha=0.28):  # ground polygon (world xy), soft-edged
        self.shadows.append((np.asarray(poly, float), alpha))
        for p in poly: self.pts.append([p[0], p[1], 0.0])

    def dist(self, P):
        D = np.full(len(P), 1e9); I = np.full(len(P), -1)
        for i, pr in enumerate(self.prims):
            d = pr['f'](P); m = d < D; D[m] = d[m]; I[m] = i
        return D, I

    def render(self, box=None, steps=110):
        # screen box
        S = []
        for p in self.pts:
            if len(p) == 3 and p[2] == 'S': S.append([p[0], p[1]])
            else: S.append(scr(p))
        S = np.array(S); x0, y0 = np.floor(S.min(0)) - 6; x1, y1 = np.ceil(S.max(0)) + 6
        if box is not None: x0, y0, x1, y1 = box
        W = int(x1 - x0) * SS; H = int(y1 - y0) * SS
        jj, ii = np.meshgrid(np.arange(W), np.arange(H)); sx = x0 + (jj.ravel() + 0.5) / SS; sy = y0 + (ii.ravel() + 0.5) / SS
        # rays: start on the plane y = Ymax (camera side of everything)
        wp = [p for p in self.pts if not (len(p) == 3 and p[2] == 'S')]
        ys = np.array([p[1] for p in wp]) if wp else np.array([0.0]); Ymax = ys.max() + 120; Ymin = ys.min() - 120
        o = np.stack([sx, np.full_like(sx, Ymax), K * Ymax - sy], 1); tmax = (Ymax - Ymin) * N1
        t = np.zeros(len(sx)); hit = np.zeros(len(sx), bool); act = np.ones(len(sx), bool); hid = np.full(len(sx), -1)
        for it in range(steps):
            idx = np.nonzero(act)[0]
            if not len(idx): break
            P = o[idx] + t[idx, None] * VDIR; D, I = self.dist(P)
            h = D < 0.08; hit[idx[h]] = True; hid[idx[h]] = I[h]; act[idx[h]] = False
            t[idx] += np.maximum(D, 0.05) * 0.9
            far = t[idx] > tmax; act[idx[far]] = False
        col = np.zeros((len(sx), 3)); dep = np.full(len(sx), -1e9); lab = np.full(len(sx), -1); olk = np.zeros(len(sx), bool)
        hi = np.nonzero(hit)[0]
        if len(hi):
            P = o[hi] + t[hi, None] * VDIR; e = 0.35
            n = np.zeros_like(P)
            for k2, sg in [((1, -1, -1), 1), ((-1, -1, 1), 1), ((-1, 1, -1), 1), ((1, 1, 1), 1)]:
                kk = np.array(k2, float); n += kk * self.dist(P + kk * e)[0][:, None]
            n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9
            lam = n @ LDIR; dep[hi] = (P[:, 1] + K * P[:, 2]) / N1
            for i, pr in enumerate(self.prims):
                m = hid[hi] == i
                if not m.any(): continue
                M = self.mats[pr['mat']]; base, shade, light = [np.array(c, float) for c in M[:3]]; gloss = M[3] if len(M) > 3 else 0
                L = lam[m]; c = np.where((L > 0.14)[:, None], base, shade)
                if gloss: c = np.where((L > 0.80)[:, None], light, c)
                else: c = np.where((L > 0.93)[:, None], (base + light) / 2, c)
                col[hi[m]] = c; lab[hi[m]] = pr['part']; olk[hi[m]] = pr['ol']
        col = col.reshape(H, W, 3); dep = dep.reshape(H, W); lab = lab.reshape(H, W); olk = olk.reshape(H, W)
        alpha = (lab >= 0).astype(float)
        # billboards (per-pixel depth on their vertical plane)
        for b in self.bills:
            img = b['img']; s = scr(b['wp']); ox = (s[0] - b['a'][0] - x0) * SS; oy = (s[1] - b['a'][1] - y0) * SS
            big = np.repeat(np.repeat(img, SS, 0), SS, 1).astype(float); bh, bw = big.shape[:2]
            X0 = int(round(ox)); Y0 = int(round(oy))
            ys0, ys1 = max(0, Y0), min(H, Y0 + bh); xs0, xs1 = max(0, X0), min(W, X0 + bw)
            if ys1 <= ys0 or xs1 <= xs0: continue
            sub_ = big[ys0 - Y0:ys1 - Y0, xs0 - X0:xs1 - X0]
            syy = y0 + (np.arange(ys0, ys1) + 0.5) / SS; z = b['py'] * K - syy; d = ((b['py'] + K * z) / N1)[:, None] * np.ones((1, xs1 - xs0))
            a = sub_[..., 3] / 255.0; reg = (slice(ys0, ys1), slice(xs0, xs1))
            win = (a > 0.5) & (d > dep[reg])
            cc = col[reg]; cc[win] = sub_[..., :3][win]; col[reg] = cc
            dd = dep[reg]; dd[win] = d[win]; dep[reg] = dd
            ll = lab[reg]; ll[win] = b['part']; lab[reg] = ll
            al = alpha[reg]; al[win] = 1.0; alpha[reg] = al
            ok = olk[reg]; ok[win] = False; olk[reg] = ok
        # outlines
        out = col.copy(); sdfp = lab > 0
        def nb(arr, dy, dx, fill):  # r[i, j] = arr[i + dy, j + dx]
            r = np.full_like(arr, fill); h2, w2 = arr.shape; i0, i1, j0, j1 = max(0, -dy), min(h2, h2 - dy), max(0, -dx), min(w2, w2 - dx)
            r[i0:i1, j0:j1] = arr[i0 + dy:i1 + dy, j0 + dx:j1 + dx]; return r
        RO = self.ro * SS; RI = self.ri * SS; n_o = int(math.ceil(RO)); n_i = int(math.ceil(RI))
        offs_o = [(dy, dx) for dy in range(-n_o, n_o + 1) for dx in range(-n_o, n_o + 1) if 0 < dy * dy + dx * dx <= RO * RO]
        offs_i = [(dy, dx) for dy in range(-n_i, n_i + 1) for dx in range(-n_i, n_i + 1) if 0 < dy * dy + dx * dx <= RI * RI]
        edge = np.zeros(lab.shape, bool)
        for dy, dx in offs_o:
            L2 = nb(lab, dy, dx, -1); edge |= sdfp & (L2 < 0)
        for dy, dx in offs_i:
            L2 = nb(lab, dy, dx, -1); D2 = nb(dep, dy, dx, -1e9)
            edge |= sdfp & (L2 >= 0) & (L2 != lab) & ((D2 < dep - 3.0) | ((np.abs(D2 - dep) <= 3.0) & (lab > L2) & (L2 > 0)))
        edge &= olk
        out[edge] = OL
        # ground shadows (under everything)
        sh = np.zeros(lab.shape)
        for poly, a in self.shadows:
            P2 = np.array([scr([p[0], p[1], 0]) for p in poly]); P2 = (P2 - [x0, y0]) * SS
            from PIL import Image, ImageDraw, ImageFilter
            im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).polygon([tuple(p) for p in P2], fill=255)
            im = im.filter(ImageFilter.GaussianBlur(1.5 * SS)); sh = np.maximum(sh, np.asarray(im, float) / 255 * a)
        empty = alpha < 0.5
        rgba = np.zeros((H, W, 4)); rgba[..., :3] = out; rgba[..., 3] = alpha
        rgba[empty, :3] = OL * 0.6; rgba[empty, 3] = sh[empty]
        # downsample (premultiplied box)
        pm = rgba.copy(); pm[..., :3] *= pm[..., 3:4]
        pm = pm.reshape(H // SS, SS, W // SS, SS, 4).mean((1, 3)); a2 = pm[..., 3:4]
        rgb = np.where(a2 > 1e-4, pm[..., :3] / np.maximum(a2, 1e-4), 0)
        img = np.concatenate([rgb, a2], 2); img = np.clip(np.round(img * [1, 1, 1, 255]), 0, 255).astype(np.uint8)
        return img, (x0, y0)
