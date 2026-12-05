"""Kame-jii busts, reworked from the game's own painted portrait of the Bandai-shop owner (portraits/sato_neutral.webp).
Code only (PIL/numpy/scipy): mirror, thin the face/neck, remove the towel, deepen the wrinkles, bushy brows and moustache drawn as strands
sampled from the source's own hair, a hachimaki and knot cut from the source's own towel cloth, a happi collar with folds.
Neutral = recovered; P = possessed (violet eyes, hard stare, Gouki's own smoke wisps). Painted at 2x (720x960), downsampled to 360x480."""
import numpy as np, math, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
W, H = 720, 960
rng = np.random.default_rng(31)
def load(n): return Image.open(os.path.join(ROOT, 'portraits', n)).convert('RGB')
def arr(im): return np.asarray(im, np.float32)
def img(a): return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def blur(a, s): return ndi.gaussian_filter(a, s) if a.ndim == 2 else np.dstack([ndi.gaussian_filter(a[..., i], s) for i in range(a.shape[2])])
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
def warp(a, dx, dy):
    c = [ndi.map_coordinates(a[..., i], [Y + dy, X + dx], order=1, mode='nearest') for i in range(a.shape[2])]
    return np.dstack(c)
def over(base, col, m):
    m = np.clip(m, 0, 1)[..., None]; col = np.asarray(col, np.float32)
    return base * (1 - m) + col * m
def lerp(a, b, t): return a + (b - a) * t

def source():
    s = load('sato_neutral.webp').resize((W, H), Image.LANCZOS); s = ImageOps.mirror(s); return arr(s)
SRC = source()

def thin(a):
    """a thinner, older head: squeeze about the face centre, more at cheeks/jaw, relax into the shoulders"""
    cx = 360.0
    ys = np.array([0, 110, 200, 330, 470, 560, 700, 960], np.float32); fs = np.array([1, 1, .91, .83, .76, .84, 1, 1], np.float32)
    f = np.interp(Y, ys, fs); f = 1 - (1 - f) * np.clip(1 - (np.abs(X - cx) - 200) / 90, 0, 1); dx = (X - cx) / f + cx - X
    # chin a little longer
    dy = -np.interp(Y, [380, 470, 560], [0, -9, 0]) * 0 
    return warp(a, dx, np.zeros_like(dx))

def stroke(draw_fn, ss=3, blur_px=0.7):
    """draw a mask supersampled; draw_fn(ImageDraw, k)"""
    m = Image.new('L', (W * ss, H * ss), 0); d = ImageDraw.Draw(m); draw_fn(d, ss)
    m = m.resize((W, H), Image.LANCZOS); a = np.asarray(m, np.float32) / 255
    return ndi.gaussian_filter(a, blur_px) if blur_px else a
def bez(p0, p1, p2, n=24):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + 2 * 0 + t * t * p2[1] + 2 * (1 - t) * t * 0) for t in np.linspace(0, 1, n)]
def taper(d, pts, w0, w1, k, fill=255):
    """variable-weight line: width w0 -> w1 along the stroke"""
    for i in range(len(pts) - 1):
        t = i / max(1, len(pts) - 2); w = (w0 + (w1 - w0) * t) * k
        d.line([(pts[i][0] * k, pts[i][1] * k), (pts[i + 1][0] * k, pts[i + 1][1] * k)], fill=fill, width=max(1, int(round(w))))
        r = w / 2; x, y = pts[i + 1][0] * k, pts[i + 1][1] * k; d.ellipse([x - r, y - r, x + r, y + r], fill=fill)


def poly_mask(pts, ss=2):
    return stroke(lambda d, k: d.polygon([(x * k, y * k) for x, y in pts], fill=255), ss, 0.8)

LSH = [(0, 570), (90, 535), (173, 500), (250, 462), (292, 448)]
RSH = [(430, 470), (500, 513), (600, 575), (693, 667), (720, 690)]
def robe_and_towel(a):
    """cut the towel out (keep its cloth for the hachimaki), put the robe's shoulders where it was"""
    mn = a.min(2); sat = a.max(2) - a.min(2)
    m = (mn > 105) & (sat < 75) & (Y > 380)
    lab, n = ndi.label(m); keep = np.zeros_like(m)
    for i in range(1, n + 1):
        c = lab == i; ar = c.sum(); cx = X[c].mean()
        if ar > 4000 and (cx < 300 or cx > 460): keep |= c
    keep = ndi.binary_dilation(ndi.binary_closing(keep, iterations=4), iterations=7)
    keep &= ~((X > 305) & (X < 440) & (Y > 560) & (a[..., 0] > 190) & (Y < 800) & (np.abs(X - 372) < 70 - np.clip((Y - 600) * 0.3, 0, 60)))
    wide = ndi.binary_dilation(keep, iterations=16); light = (mn > 120) & (sat < 95) & (Y > 440) & wide
    light &= ~((X > 300) & (X < 450) & (Y > 560) & (Y < 800) & (a[..., 0] > 190) & (np.abs(X - 372) < 75))
    keep |= ndi.binary_dilation(light, iterations=3)
    lum = a.mean(2)
    keep |= ndi.binary_dilation((X > 422) & (X < 452) & (Y > 464) & (Y < 552) & (lum > 62) & ((a[..., 0] - a[..., 2]) < 82), iterations=2)
    keep |= ndi.binary_dilation((mn > 150) & (sat < 75) & (X > 416) & (X < 452) & (Y > 470) & (Y < 545), iterations=4)
    keep |= ndi.binary_dilation((lum > 80) & (Y > 840) & ((X < 330) | (X > 430)), iterations=4)
    keep |= ndi.binary_dilation((mn > 175) & (sat < 60) & (X > 405) & (X < 470) & (Y > 455) & (Y < 600), iterations=3)
    towel = a.copy()
    navy = (a[..., 2] > a[..., 0] + 12) & (a.max(2) < 120) & ~keep & (Y > 440)
    w = navy.astype(np.float32); rb = blur(a * w[..., None], 14) / np.maximum(blur(w, 14), 1e-3)[..., None]
    w6 = blur(w, 8); r6 = blur(a * w[..., None], 8) / np.maximum(w6, 1e-3)[..., None]
    w40 = blur(w, 45); r40 = blur(a * w[..., None], 45) / np.maximum(w40, 1e-3)[..., None]
    t = np.clip(w6 * 3, 0, 1)[..., None]; rb = r6 * t + r40 * (1 - t)
    bgm = (Y < 440) & (a.max(2) < 70) & (a[..., 0] >= a[..., 2]); wb = bgm.astype(np.float32)
    bg = blur(a * wb[..., None], 30) / np.maximum(blur(wb, 30), 1e-3)[..., None]
    # which side of the shoulder line is each towel pixel
    sh = np.interp(X, [p[0] for p in LSH] + [p[0] for p in RSH], [p[1] for p in LSH] + [p[1] for p in RSH])
    below = Y >= sh
    out = a.copy(); keep_s = np.clip(ndi.gaussian_filter(keep.astype(np.float32), 1.4) * 1.6 - .1, 0, 1)
    texn = ndi.gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), 2.0)[..., None] * 3
    fillc = np.where(below[..., None], np.clip(rb + texn, 0, 255), np.clip(bg + texn, 0, 255))
    out = out * (1 - keep_s[..., None]) + fillc * keep_s[..., None]
    return out, towel, keep


# ---------------------------------------------------------------- palette (all sampled from the source painting itself)
def skin_palette(a):
    face = (X > 260) & (X < 460) & (Y > 300) & (Y < 470); px = a[face]; lum = px.mean(1)
    o = np.argsort(lum); n = len(o)
    return {'dark': px[o[int(n * .03):int(n * .08)]].mean(0), 'shade': px[o[int(n * .2):int(n * .3)]].mean(0), 'mid': px[o[int(n * .5):int(n * .6)]].mean(0), 'hi': px[o[int(n * .92):int(n * .97)]].mean(0)}
def hair_palette(a):
    m = (np.abs(X - 360) > 125) & (Y > 120) & (Y < 280) & (a.max(2) - a.min(2) < 40) & (a.mean(2) > 105)
    px = a[m]; lum = px.mean(1); o = np.argsort(lum); n = len(o)
    return [px[o[int(n * q):int(n * q) + 40]].mean(0) for q in (.05, .3, .6, .85, .97)]

class Layer:
    """a supersampled RGBA stroke layer over a box, composited back at 2x"""
    def __init__(s, box, ss=3): s.b = box; s.ss = ss; s.im = Image.new('RGBA', ((box[2] - box[0]) * ss, (box[3] - box[1]) * ss), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def line(s, pts, w0, w1, col, al=255):
        k = s.ss; x0, y0 = s.b[0], s.b[1]; col = tuple(int(c) for c in col) + (int(al),)
        for i in range(len(pts) - 1):
            t = i / max(1, len(pts) - 2); w = max(1, int(round((w0 + (w1 - w0) * t) * k)))
            a, b = ((pts[i][0] - x0) * k, (pts[i][1] - y0) * k), ((pts[i + 1][0] - x0) * k, (pts[i + 1][1] - y0) * k)
            s.d.line([a, b], fill=col, width=w); r = w / 2; s.d.ellipse([b[0] - r, b[1] - r, b[0] + r, b[1] + r], fill=col)
    def alpha(s, soft=0.0):
        x0, y0, x1, y1 = s.b; r = np.asarray(s.im.resize((x1 - x0, y1 - y0), Image.LANCZOS), np.float32)[..., 3] / 255
        full = np.zeros((H, W), np.float32); full[y0:y1, x0:x1] = r
        return ndi.gaussian_filter(full, soft) if soft else full
    def poly(s, pts, col, al=255): s.d.polygon([((x - s.b[0]) * s.ss, (y - s.b[1]) * s.ss) for x, y in pts], fill=tuple(int(c) for c in col) + (int(al),))
    def paste(s, a, soft=0.45):
        x0, y0, x1, y1 = s.b; r = np.asarray(s.im.resize((x1 - x0, y1 - y0), Image.LANCZOS), np.float32)
        al = r[..., 3:4] / 255; rgb = r[..., :3]
        if soft: al = ndi.gaussian_filter(al[..., 0], soft)[..., None]; rgb = np.dstack([ndi.gaussian_filter(rgb[..., i], soft) for i in range(3)])
        a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - al) + rgb * al
        return a
def curve(p0, p1, p2, n=28):
    t = np.linspace(0, 1, n)[:, None]; P = (1 - t) ** 2 * np.array(p0) + 2 * (1 - t) * t * np.array(p1) + t ** 2 * np.array(p2); return [tuple(q) for q in P]
def curve3(p0, p1, p2, p3, n=32):
    t = np.linspace(0, 1, n)[:, None]; P = (1 - t) ** 3 * np.array(p0) + 3 * (1 - t) ** 2 * t * np.array(p1) + 3 * (1 - t) * t * t * np.array(p2) + t ** 3 * np.array(p3); return [tuple(q) for q in P]
def ell(cx, cy, rx, ry, ang=0.0):
    c, s_ = math.cos(ang), math.sin(ang); dx, dy = X - cx, Y - cy; u = (dx * c + dy * s_) / rx; v = (-dx * s_ + dy * c) / ry
    return np.exp(-(u * u + v * v) * 1.2)

def face_shading(a, P):
    out = a.copy(); shade = P['shade'] / np.maximum(P['mid'], 1)
    # sunken cheeks, eye sockets, temples, under the chin (multiply by the skin's own shadow ratio)
    for m, k in ((ell(292, 405, 34, 62, -.08), 1.0), (ell(442, 408, 30, 58, .1), 1.0), (ell(311, 276, 40, 22), .55), (ell(420, 291, 40, 22), .55), (ell(262, 262, 20, 40), .5), (ell(478, 280, 18, 40), .45), (ell(352, 545, 95, 36), .5), (ell(262, 440, 14, 34), .45), (ell(455, 445, 14, 30), .4)):
        out = out * (1 - (m * k)[..., None] * (1 - shade[None, None, :] * .92))
    for m, k in ((ell(288, 338, 38, 15, -.15), .22), (ell(448, 345, 34, 14, .15), .22), (ell(360, 160, 90, 20), .12)):
        out = out + (m * k)[..., None] * (P['hi'] - out) * .6
    return out

def wrinkles(a, P, mood):
    """wrinkles as the skin's own shadow tone: multiply, never a pasted line colour (keeps the painted texture)"""
    Ld = Layer((190, 150, 540, 640)); Ls = Layer((190, 150, 540, 640)); Hh = Layer((190, 150, 540, 640))
    def wr(pts, w0, w1, deep=1.0, hl=True):
        Ls.line(pts, w0 * 2.6, w1 * 2.2, (255, 255, 255), int(110 * deep)); Ld.line(pts, w0, w1, (255, 255, 255), int(210 * deep))
        if hl: Hh.line([(x + 1.2, y + 3.2) for x, y in pts], max(1.2, w1 * 1.2), max(1, w1), (255, 255, 255), 150)
    wr(curve((284, 200), (358, 192), (436, 202)), 1.6, 1.0, .7); wr(curve((278, 213), (358, 205), (444, 215)), 1.7, 1.0, .6)
    wr(curve((346, 234), (350, 247), (347, 262)), 1.8, 1.0, .9); wr(curve((372, 237), (374, 249), (372, 262)), 1.7, .9, .7)
    for pts in (curve3((266, 268), (254, 262), (244, 262), (232, 252)), curve3((266, 276), (252, 280), (240, 282), (230, 288)), curve3((268, 284), (256, 294), (250, 302), (240, 314)),
                curve3((464, 289), (476, 282), (486, 280), (498, 272)), curve3((465, 297), (480, 300), (490, 302), (502, 308)), curve3((462, 304), (474, 314), (482, 322), (492, 334))):
        wr(pts, 1.9, .8, .85)
    wr(curve((280, 293), (312, 309), (344, 295)), 2.4, 1.2, 1.0); wr(curve((284, 305), (312, 320), (340, 308)), 1.7, .9, .6)
    wr(curve((390, 308), (422, 323), (458, 311)), 2.4, 1.2, 1.0); wr(curve((396, 320), (424, 334), (452, 323)), 1.7, .9, .6)
    wr(curve((278, 262), (310, 251), (342, 262)), 1.9, 1.0, .8); wr(curve((394, 276), (422, 266), (452, 280)), 1.9, 1.0, .8)
    wr(curve3((326, 344), (300, 374), (284, 402), (282, 440)), 3.4, 1.4, 1.0); wr(curve3((397, 350), (426, 380), (441, 410), (440, 448)), 3.4, 1.3, 1.0)
    wr(curve((300, 426), (290, 464), (298, 498)), 2.4, 1.0, .85); wr(curve((414, 432), (420, 470), (408, 500)), 2.2, 1.0, .8)
    wr(curve((330, 482), (350, 489), (374, 482)), 1.9, 1.0, .6)
    wr(curve((300, 548), (350, 562), (410, 548)), 2.0, 1.0, .7); wr(curve((304, 570), (352, 586), (412, 572)), 1.8, .9, .55)
    wr(curve((296, 506), (310, 558), (326, 622)), 2.2, 1.0, .6); wr(curve((424, 508), (418, 558), (404, 622)), 2.0, 1.0, .55)
    if mood == 'P':
        wr(curve((316, 392), (306, 410), (302, 428)), 1.8, .9, .6, False); wr(curve((412, 400), (418, 418), (412, 436)), 1.8, .9, .6, False)
    mD = np.clip(Ld.alpha(.9) + Ls.alpha(2.6) * .55, 0, 1); mH = Hh.alpha(1.3)
    ratio = np.clip(P['dark'] / np.maximum(P['mid'], 1), .2, 1) ** 1.15
    skin_zone = np.clip(1 - ell(358, 150, 150, 70) * 1.2, 0, 1)   # not on the cloth
    a = a * (1 - (mD * skin_zone * .85)[..., None] * (1 - ratio[None, None, :]))
    a = a + (mH * skin_zone * .20)[..., None] * (P['hi'] - a) * .8
    return a

def hair_mask(a, box, kind):
    x0, y0, x1, y1 = box; sub = a[y0:y1, x0:x1]; lum = sub.mean(2); ratio = (sub.max(2) - sub.min(2)) / np.maximum(sub.max(2), 1)
    if kind == 'stache': m = ratio < np.percentile(ratio, 38)
    else: m = lum < np.percentile(lum, 34)
    return np.argwhere(m) + np.array([y0, x0])

def brows_and_stache(a, P, HP, mood):
    r = np.random.default_rng(7); src = a.copy(); L = Layer((190, 170, 540, 520), 3)
    sp = hair_mask(src, (288, 372, 432, 416), 'stache'); light_s = np.minimum(src[sp[:, 0], sp[:, 1]].mean(0) * 1.14, 245) if len(sp) else np.array([215, 200, 185.])
    bp = hair_mask(src, (262, 214, 352, 246), 'brow'); light = np.array([178, 174, 170.])
    def strand(pts, w0, w1, boost, al=200, lt=None):
        lt = light if lt is None else lt
        x, y = pts[0]; c = src[int(y), int(x)] * r.uniform(.9, 1.1) if boost == 0 else np.minimum(src[int(y), int(x)] * .45 + lt * r.uniform(.55, 1.0), 245)
        L.line(pts, w0, w1, np.clip(c, 0, 250), al)
    drop = 9 if mood == 'P' else 0
    for box, sign in (((262, 214 + 0, 352, 246 + drop), -1), (((396, 232, 476, 270 + drop)), 1)):
        pts = hair_mask(src, box, 'brow'); idx = r.choice(len(pts), 150)
        for k in idx:
            y, x = pts[k]; t = (x - box[0]) / (box[2] - box[0]); t = t if sign == 1 else 1 - t       # t: 0 inner .. 1 outer
            ang = -math.pi / 2 + sign * (0.3 + 0.9 * t) + r.normal(0, .15); ln = r.uniform(10, 20) + 22 * t ** 1.5
            ex, ey = x + math.cos(ang) * ln, y + math.sin(ang) * ln * .8
            strand(curve((x, y), ((x + ex) / 2 + r.normal(0, 1.2), (y + ey) / 2), (ex, ey), 8), 1.6, .5, int(r.random() < .7), 200)
    pts = hair_mask(src, (288, 372, 432, 408), 'stache'); idx = r.choice(len(pts), 380)
    for k in idx:
        y, x = pts[k]; t = (x - 360) / 70.0; t = max(-1.3, min(1.3, t))
        ang = math.pi / 2 + t * 1.0 + r.normal(0, .14); ln = r.uniform(7, 15) + 22 * abs(t) ** 1.7 + (4 if y > 396 else 0)
        ex, ey = x + math.cos(ang) * ln, y + math.sin(ang) * ln * .85
        strand(curve((x, y), (x + (ex - x) * .5 + r.normal(0, 1.5) + t * 3, y + (ey - y) * .5), (ex, ey), 8), 1.8, .5, int(r.random() < .45), 185, light_s * .93)
    for i in range(70):   # small chin tuft
        sx = 352 + r.normal(0, 5); sy = 478 + r.uniform(0, 6); ex = sx + r.normal(0, 2.5); ey = sy + r.uniform(8, 18)
        c = light_s * r.uniform(.6, 1.0); L.line(curve((sx, sy), ((sx + ex) / 2 + r.normal(0, 1.5), (sy + ey) / 2), (ex, ey), 8), 1.0, .35, np.minimum(c * .9, 235), 150)
    # soft dark under the droop of the moustache for volume
    sh = ell(358, 428, 74, 14) * .0
    out = L.paste(a, .45)
    return out

def eyes(a, P, mood):
    out = a
    if mood == 'N':     # tired: heavy lids
        for cx, cy in ((311, 270), (420, 285)):
            m = ell(cx, cy - 7, 34, 7.5); out = out * (1 - (m * .55)[..., None] * (1 - np.array([.5, .42, .38])[None, None, :]))
        return out
    glow = np.zeros((H, W), np.float32); core = np.zeros((H, W), np.float32); iris = np.zeros((H, W), np.float32)
    for cx, cy in ((311, 271), (420, 286)):
        lum = out.mean(2); zone = ell(cx, cy, 22, 9) > .30
        d = (lum < 95) & zone; d = ndi.binary_dilation(ndi.binary_closing(d, iterations=2), iterations=2) & zone
        m = ndi.gaussian_filter(d.astype(np.float32), 1.0); iris = np.maximum(iris, m)
        yy, xx = np.nonzero(d)
        if len(yy): core = np.maximum(core, ell(xx.mean(), yy.mean(), 11, 6))
    col = np.dstack([lerp(120, 240, core), lerp(40, 190, core), lerp(220, 255, core)])
    out = out * (1 - iris[..., None] * .97) + col * iris[..., None] * .97
    # eye whites pick up the violet; the lids come down hard (flat dark lid line + shadow above), lower lid tight
    for cx, cy in ((311, 271), (420, 286)):
        z = ell(cx, cy, 26, 10); out = out + (z * .30)[..., None] * (np.array([170, 90, 255.]) - out) * .6
        out = out * (1 - (ell(cx, cy - 11, 30, 6) * .7)[..., None] * (1 - np.array([.45, .36, .40])[None, None, :]))
    Ls = Layer((250, 230, 500, 330), 3)
    Ls.line(curve((282, 270), (310, 258), (342, 272)), 3.2, 2.4, (26, 14, 22), 210); Ls.line(curve((394, 285), (422, 273), (456, 287)), 3.2, 2.4, (26, 14, 22), 210)
    Ls.line(curve((286, 276), (310, 281), (338, 276)), 1.6, 1.4, (60, 30, 44), 130); Ls.line(curve((398, 291), (422, 296), (452, 291)), 1.6, 1.4, (60, 30, 44), 130)
    out = Ls.paste(out, .6)
    g = blur(iris, 5) * .9 + blur(iris, 14) * .7 + blur(iris, 34) * .35
    return out + g[..., None] * np.array([130, 55, 235], np.float32) * .6

def gouki_smoke():
    outS = np.zeros((H, W, 3), np.float32); outA = np.zeros((H, W), np.float32)
    for n, flip in (('gouki_calm.webp', False), ('gouki_angry.webp', True)):
        im = load(n).resize((W, H), Image.LANCZOS); im = ImageOps.mirror(im) if flip else im
        g = np.asarray(im, np.float32); al = np.clip(((g[..., 2] - g[..., 1]) - 14) / 60, 0, 1); al = ndi.gaussian_filter(al, 1.2)
        outS = np.maximum(outS, g * al[..., None] * (1.3 if not flip else .7)); outA = np.maximum(outA, al)
    return outS, outA

def possessed_grade(a, P):
    S, al = gouki_smoke()
    a = a * np.array([.88, .84, 1.0], np.float32)[None, None, :] * .93
    # violet light from the right and below, a cold dark vignette
    rimR = np.clip((X - 440) / 160, 0, 1) * np.clip(1 - (Y - 120) / 520, 0, 1)
    a = a + (rimR * .20)[..., None] * (np.array([150, 70, 240.]) - a) * (a.mean(2, keepdims=True) / 255 > .22)
    low = np.clip((Y - 420) / 300, 0, 1) * np.clip(1 - np.abs(X - 360) / 330, 0, 1)
    a = a + (low * .10)[..., None] * (np.array([120, 50, 200.]) - a)
    a = 255 - (255 - a) * (255 - np.clip(S, 0, 255) * 1.1) / 255
    return a

def cloth_patch(tw, keep):
    return tw[640:900, 185:285].copy()

def ribbon(center, w0, w1, wave=0.0, seed=0, notch=0):
    """polygon around a centre line, width w0->w1, slightly wavy edges, optional swallow-tail notch at the end"""
    C = np.array(center); n = len(C); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-6; N = np.stack([-T[:, 1], T[:, 0]], 1)
    t = np.linspace(0, 1, n); w = (w0 + (w1 - w0) * t) / 2; rr = np.random.default_rng(seed)
    wv = np.sin(t * 9 + seed) * wave + rr.normal(0, wave * .2, n)
    Lp = C + N * (w + wv)[:, None]; Rp = C - N * (w - wv)[:, None]
    end = [tuple(C[-1] - T[-1] * 0 + N[-1] * 0)]
    if notch: end = [tuple(Rp[-1] - T[-1] * 3), tuple(C[-1] + T[-1] * (-notch)), tuple(Lp[-1] - T[-1] * 3)]
    return [tuple(q) for q in Lp] + (end if notch else []) + [tuple(q) for q in Rp[::-1]]

def cloth_fill(a, poly_pts, tex_fn, light=(-1, -.5), strength=.2, ink=True, ink_w=1.6, seed=0):
    m = stroke(lambda d, k: d.polygon([(x * k, y * k) for x, y in poly_pts], fill=255), 3, .5)
    inner = m > .5; dt = ndi.distance_transform_edt(inner)
    xs0 = np.array([p[0] for p in poly_pts]); ys0 = np.array([p[1] for p in poly_pts]); cx, cy = xs0.mean(), ys0.mean(); sz = max(np.ptp(xs0), np.ptp(ys0)) / 2 + 1
    d = ((X - cx) * light[0] + (Y - cy) * light[1]) / sz
    tone = (0.80 + 0.20 * np.clip(dt / 5.5, 0, 1)) * (1 - strength * np.clip(d, -1, 1))
    cel = (1 - .12 * np.clip((d - .25) * 3, 0, 1)) * (1 + .05 * np.clip((-d - .25) * 3, 0, 1))      # soft 3-step
    col = np.minimum(tex_fn() * (tone * cel)[..., None] * 1.1, 252)
    out = a * (1 - m[..., None]) + col * m[..., None]
    if ink:
        L = Layer((int(xs0.min()) - 8, int(ys0.min()) - 8, int(xs0.max()) + 9, int(ys0.max()) + 9), 3); L.line(poly_pts + [poly_pts[0]], ink_w, ink_w, (112, 82, 66), 150); out = L.paste(out, .7)
    return out, m

def cloth_tex_fn(tw, keep, scale=.75, ox=0, oy=0):
    patch = np.minimum(tw[640:900, 185:285] * np.array([1.0, .985, .95]), 250); ph, pw = patch.shape[:2]
    def fn():
        return np.dstack([ndi.map_coordinates(patch[..., i], [((Y + oy) * scale) % (ph - 1), ((X + ox) * scale) % (pw - 1)], order=1, mode='mirror') for i in range(3)])
    return fn

def hachimaki(a, tw, keep, P):
    tex = cloth_tex_fn(tw, keep)
    cxh = 358.0
    xs = np.arange(204.0, 512.0, 4.0); u = (xs - cxh) / 156
    yc = 190 - 6 * (1 - np.clip(u, -1.2, 1.2) ** 2) + 5 * u; th = 40 * (1 - .20 * np.clip(np.abs(u), 0, 1.3) ** 3)
    top = [(x, y - t / 2) for x, y, t in zip(xs, yc, th)]; bot = [(x, y + t / 2) for x, y, t in zip(xs, yc, th)]
    poly = top + bot[::-1]
    # shadow cast on the forehead below the band
    mm = stroke(lambda d, k: d.polygon([(x * k, y * k + 7 * k) for x, y in poly], fill=255), 2, 4)
    out = a * (1 - (mm * .30)[..., None] * np.array([.55, .65, .85])[None, None, :])
    out, m = cloth_fill(out, poly, tex, light=(-.3, -1), strength=.16, ink=True, ink_w=2.0)
    # twisted cloth: slanted soft bands along the strip, a faint weave, kept inside the band
    ycm = 190 - 6 * (1 - np.clip((X - cxh) / 156, -1.2, 1.2) ** 2) + 5 * (X - cxh) / 156
    twist = np.sin((X * .9 + (Y - ycm) * 2.2) / 7.0)
    weave = ndi.gaussian_filter(np.random.default_rng(5).normal(0, 1, (H, W)).astype(np.float32), (0.6, 1.8)) * 0.045
    mod = (1 + .075 * twist + weave)[..., None]
    out = out * (1 - m[..., None]) + (out * mod) * m[..., None]
    Lc = Layer((190, 140, 540, 240), 3)
    for xx in range(236, 490, 52):
        j = (xx * 7) % 6; y0 = 190 - 6 * (1 - ((xx - cxh) / 156) ** 2) + 5 * (xx - cxh) / 156
        pts = curve((xx - 7, y0 + 15 - j), (xx + 1, y0), (xx + 9, y0 - 15 + j)); Lc.line(pts, 3.0, 1.6, (150, 120, 102), 90)
    am = Lc.alpha(1.0) * m; out = out * (1 - am[..., None] * .55) + am[..., None] * .55 * out * np.array([.78, .74, .72])[None, None, :]
    return out, m

def blob_cloth(a, ellipses, tex, light=(-1, -.6), strength=.3, ink=True):
    m = np.zeros((H, W), np.float32)
    for cx, cy, rx, ry, ang in ellipses:
        c, s_ = math.cos(ang), math.sin(ang); u = ((X - cx) * c + (Y - cy) * s_) / rx; v = (-(X - cx) * s_ + (Y - cy) * c) / ry
        m = np.maximum(m, np.clip((1 - np.sqrt(u * u + v * v)) * min(rx, ry) / 1.1, 0, 1))
    inner = m > .6; dt = ndi.distance_transform_edt(inner); cx = np.mean([e[0] for e in ellipses]); cy = np.mean([e[1] for e in ellipses]); sz = max(max(e[2], e[3]) for e in ellipses) + 1
    d = ((X - cx) * light[0] + (Y - cy) * light[1]) / sz
    tone = (0.78 + 0.22 * np.clip(dt / 6, 0, 1)) * (1 - strength * np.clip(d, -1, 1)); col = np.minimum(tex() * tone[..., None] * 1.1, 252)
    out = a * (1 - m[..., None]) + col * m[..., None]
    if ink:
        edge = np.clip(1 - np.abs(m - .5) * 4, 0, 1) * (m > .02); out = out * (1 - edge[..., None] * .45) + edge[..., None] * .45 * np.array([112, 82, 66.])[None, None, :]
    return out, m

def knot_and_tails(a, tw, keep):
    tex = cloth_tex_fn(tw, keep, .8, 40, 0); out = a
    t1 = curve3((505, 200), (534, 230), (540, 274), (532, 332), 30); t2 = curve3((508, 196), (546, 226), (576, 264), (586, 318), 30)
    for i, tl in enumerate((t2, t1)):
        cast = Layer((470, 150, 640, 360), 3); cast.poly(ribbon(tl, 24, 19, 1.1, 3 + i, notch=12), (255, 255, 255), 255); cm = cast.alpha(4)
        out = out * (1 - np.roll(cm, (5, 4), (0, 1))[..., None] * .22)
        out, _ = cloth_fill(out, ribbon(tl, 24, 19, 1.1, 3 + i, notch=12), tex, light=(-1, -.3), strength=.22, ink_w=1.4)
        L = Layer((470, 150, 640, 360), 3); H_ = Layer((470, 150, 640, 360), 3)
        L.line(tl[3:26], 2.2, 1.0, (140, 112, 96), 80); H_.line([(x - 5, y) for x, y in tl[3:26]], 1.8, 1.0, (255, 246, 232), 70)
        out = H_.paste(out, .9); out = L.paste(out, .9)
    out, _ = blob_cloth(out, [(502, 176, 22, 19, .3), (512, 184, 16, 16, 0.0)], tex, light=(-1, -.7), strength=.34)
    L = Layer((470, 140, 550, 215), 3); H_ = Layer((470, 140, 550, 215), 3)
    for pts in (curve((492, 166), (508, 180), (500, 198)), curve((510, 164), (522, 180), (514, 198)), curve((488, 182), (506, 188), (524, 182))):
        L.line(pts, 2.6, 1.2, (130, 104, 90), 120); H_.line([(x - 3, y - 2) for x, y in pts], 1.8, .9, (255, 248, 236), 80)
    out = H_.paste(out, .9); out = L.paste(out, .9)
    return out

def collar_and_folds(a):
    out = a.copy(); dk = (8, 12, 28); hi = (84, 110, 176)
    F = Layer((0, 520, 720, 960), 3); Fh = Layer((0, 520, 720, 960), 3)
    for pts in (curve((130, 560), (100, 650), (86, 760)), curve((214, 610), (192, 720), (180, 860)), curve((300, 770), (292, 850), (304, 940)), curve((560, 580), (588, 680), (600, 790)), curve((500, 660), (520, 770), (514, 890)), curve((650, 650), (666, 740), (672, 830))):
        F.line(pts, 3.2, 1.2, dk, 110); Fh.line([(x - 6, y) for x, y in pts], 2.4, 1.0, hi, 45)
    out = Fh.paste(out, 2.2); out = F.paste(out, 1.8)
    return out

def finish(a, mood, P):
    r = np.random.default_rng(3); g = ndi.gaussian_filter(r.normal(0, 1, (H, W)).astype(np.float32), 1.1) * 3.2
    a = a + g[..., None]
    return a

def build(mood):
    a = thin(SRC)
    if mood == 'P':
        dyf = np.zeros((H, W), np.float32)
        for cx, cy, v in ((340, 228, -10), (408, 246, -10), (303, 415, -9), (410, 421, -9), (358, 416, 3)):
            dyf += v * np.exp(-((X - cx) ** 2 + (Y - cy) ** 2) / (2 * 20 ** 2))
        a = warp(a, np.zeros_like(dyf), dyf)
    a, tw, keep = robe_and_towel(a)
    P = skin_palette(a); HP = hair_palette(a)
    a = face_shading(a, P)
    a = wrinkles(a, P, mood)
    a = brows_and_stache(a, P, HP, mood)
    a = eyes(a, P, mood)
    a, band = hachimaki(a, tw, keep, P)
    a = knot_and_tails(a, tw, keep)
    a = collar_and_folds(a)
    if mood == 'P': a = possessed_grade(a, P)
    return finish(a, mood, P)

def save(mood):
    out = build(mood); big = img(out); big.save('/workspace/four-corners/art_preview/kame3/full_%s.png' % mood)
    small = big.resize((360, 480), Image.LANCZOS).filter(ImageFilter.UnsharpMask(0.8, 40, 2))
    name = 'fc_kame_neutral.webp' if mood == 'N' else 'fc_kameP_neutral.webp'
    small.save(os.path.join(ROOT, 'portraits', name), quality=93, method=6); return small

if __name__ == '__main__':
    for m in (sys.argv[1] if len(sys.argv) > 1 else 'NP'): save(m)
