#!/usr/bin/env python3
"""v6568-hhch2: handmade in-engine dialogue busts (portraits/<key>_neutral.webp, 360x480) for the five Chapter Two handheld customers,
in the existing painted-bust style, following the v6568-portraits method (paint_kaito.py): start from a painted bust with the right
framing and lighting, then repaint hair / clothes / ground to the character's own sprite colours (keeping the brushwork's own light),
and hand-draw the props that make them themselves (knit cap, flat cap, rider cap, glasses, tie, pencil). Each writes its OWN key.
Run from the repo root (or anywhere): python3 tools/hhch2/paint_busts.py [key ...]"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ROOT = Path(__file__).resolve().parents[2]; P = ROOT / 'portraits'
W, H = 360, 480; SS = 3

def hexf(c): c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255.0
def hsv(a):
    mx = a.max(-1); mn = a.min(-1); d = mx - mn; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.zeros_like(mx); m = d > 1e-5
    rm = m & (mx == r); gm = m & (mx == g) & ~rm; bm = m & ~rm & ~gm
    h[rm] = ((g - b)[rm] / d[rm]) % 6; h[gm] = ((b - r)[gm] / d[gm]) + 2; h[bm] = ((r - g)[bm] / d[bm]) + 4
    return h * 60, np.where(mx > 1e-5, d / np.maximum(mx, 1e-5), 0), mx
def poly_mask(pts, blur=0):
    m = Image.new('L', (W * SS, H * SS), 0); ImageDraw.Draw(m).polygon([(x * SS, y * SS) for x, y in pts], fill=255)
    m = m.resize((W, H), Image.LANCZOS)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m).astype(np.float32) / 255.0
def ell_mask(box, blur=0):
    m = Image.new('L', (W * SS, H * SS), 0); ImageDraw.Draw(m).ellipse([v * SS for v in box], fill=255); m = m.resize((W, H), Image.LANCZOS)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m).astype(np.float32) / 255.0
def soft(m, r=1.2): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255.0
def hue_in(h, lo, hi): return ((h >= lo) & (h <= hi)) if lo <= hi else ((h >= lo) | (h <= hi))

class Bust:
    def __init__(s, src):
        s.a = np.asarray(Image.open(P / f'{src}_neutral.webp').convert('RGB')).astype(np.float32) / 255.0
        s.h, s.s, s.v = hsv(s.a); s.lum = 0.3 * s.a[..., 0] + 0.59 * s.a[..., 1] + 0.11 * s.a[..., 2]
        s.yy, s.xx = np.mgrid[0:H, 0:W]
    def skin(s): return hue_in(s.h, 8, 42) & (s.s > 0.18) & (s.s < 0.7) & (s.v > 0.28)
    def tint(s, m, col, gamma=1.0, smooth=0, lift=0.0):
        """repaint the masked area to col, keeping the brushwork's own light (luminance ratio against the area's median)"""
        m = np.clip(m, 0, 1)
        if m.max() <= 0: return
        L = s.lum
        if smooth:  # flatten a printed pattern (the shirt's flowers) but keep the folds
            L = np.asarray(Image.fromarray((L * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(smooth)).filter(ImageFilter.GaussianBlur(smooth / 3))).astype(np.float32) / 255
        med = float(np.median(L[m > 0.5])) if (m > 0.5).any() else 0.5
        ratio = np.clip(L / max(med, 1e-3), 0.18, 2.2) ** gamma
        new = np.clip(hexf(col)[None, None, :] * ratio[..., None] + lift, 0, 1)
        s.a = s.a * (1 - m[..., None]) + new * m[..., None]
        s.h, s.s, s.v = hsv(s.a); s.lum = 0.3 * s.a[..., 0] + 0.59 * s.a[..., 1] + 0.11 * s.a[..., 2]
    def img(s): return Image.fromarray((np.clip(s.a, 0, 1) * 255).astype(np.uint8), 'RGB')
    def over(s, layer):
        im = s.img().convert('RGBA'); im.alpha_composite(layer.resize((W, H), Image.LANCZOS)); s.a = np.asarray(im.convert('RGB')).astype(np.float32) / 255.0
        s.h, s.s, s.v = hsv(s.a); s.lum = 0.3 * s.a[..., 0] + 0.59 * s.a[..., 1] + 0.11 * s.a[..., 2]

def layer(): L = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); return L, ImageDraw.Draw(L)
def K(pts): return [(x * SS, y * SS) for x, y in pts]
def shade_fill(L, pts, top, bot, ang='v'):
    """a polygon filled with a soft vertical (or horizontal) gradient, light from the upper left like the painted busts"""
    m = Image.new('L', L.size, 0); ImageDraw.Draw(m).polygon(K(pts), fill=255)
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; g = Image.new('RGBA', L.size)
    a = np.zeros((L.size[1], L.size[0], 4), np.uint8); t0, t1 = np.array(top, np.float32), np.array(bot, np.float32)
    if ang == 'v':
        y0, y1 = min(ys) * SS, max(ys) * SS; t = np.clip((np.arange(L.size[1])[:, None] - y0) / max(1, y1 - y0), 0, 1) * np.ones((1, L.size[0]))
    else:
        x0, x1 = min(xs) * SS, max(xs) * SS; t = np.ones((L.size[1], 1)) * np.clip((np.arange(L.size[0])[None, :] - x0) / max(1, x1 - x0), 0, 1)
    a[..., :3] = (t0[None, None, :3] * (1 - t[..., None]) + t1[None, None, :3] * t[..., None]).astype(np.uint8); a[..., 3] = 255
    g = Image.fromarray(a, 'RGBA'); L.paste(g, (0, 0), m)
def brush(L, n, box, col, rng, w=2, ln=10):
    """loose painterly strokes (a knit / tweed texture), clipped later by the caller's shape"""
    d = ImageDraw.Draw(L)
    for i in range(n):
        x = rng.uniform(box[0], box[2]); y = rng.uniform(box[1], box[3]); a = rng.uniform(-0.4, 0.4)
        d.line(K([(x, y), (x + ln * np.sin(a), y + ln * np.cos(a))]), fill=col, width=w * SS)
def clip(L, pts):
    m = Image.new('L', L.size, 0); ImageDraw.Draw(m).polygon(K(pts), fill=255); a = np.asarray(L).copy(); a[..., 3] = np.minimum(a[..., 3], np.asarray(m)); return Image.fromarray(a, 'RGBA')
def ink(d, pts, w=2.2, col=(24, 18, 22, 235), close=False):
    if close: pts = pts + [pts[0]]
    d.line(K(pts), fill=col, width=int(w * SS), joint='curve')
def arc_pts(cx, cy, rx, ry, a0, a1, n=24): return [(cx + rx * np.cos(np.radians(a0 + (a1 - a0) * i / n)), cy + ry * np.sin(np.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def ground(b, top, bot, keep):
    """repaint the dark backdrop (outside keep) as a soft gradient of the room's own light"""
    t = (b.yy / H)[..., None]; g = hexf(top)[None, None, :] * (1 - t) + hexf(bot)[None, None, :] * t
    bg = (1 - keep); lumr = np.clip(b.lum / max(float(np.median(b.lum[bg > 0.5])), 1e-3), 0.6, 1.5)[..., None]
    b.a = b.a * (1 - bg[..., None]) + np.clip(g * lumr, 0, 1) * bg[..., None]
    b.h, b.s, b.v = hsv(b.a); b.lum = 0.3 * b.a[..., 0] + 0.59 * b.a[..., 1] + 0.11 * b.a[..., 2]

# ---------------------------------------------------------------- the five
def mayu():  # Hoshino Mayu, freelance illustrator (Kissa Gekko): dark auburn hair, mustard cardigan over a cream blouse, pencil in her hair
    b = Bust('nurse')
    fig = poly_mask([(60, 20), (300, 20), (300, 250), (350, 330), (360, 480), (0, 480), (10, 320), (60, 250)], 2)
    hairR = poly_mask([(50, 10), (310, 10), (310, 280), (230, 290), (230, 230), (130, 230), (120, 290), (50, 260)])
    hair = hairR * (hue_in(b.h, 0, 40) & (b.s > 0.3) & ~((b.s < 0.55) & (b.v > 0.62)) & (b.v < 0.8) & (b.v > 0.08))
    hair = soft(hair * (1 - ell_mask((110, 120, 250, 250))) + hair * ell_mask((110, 120, 250, 250)) * (b.v < 0.5), 0.8)
    b.tint(hair, '#4e2b25', gamma=1.15)
    coat = poly_mask([(8, 480), (16, 330), (60, 298), (118, 250), (252, 250), (300, 296), (344, 420), (360, 480)], 1.0) * (1 - poly_mask([(150, 292), (250, 292), (264, 480), (138, 480)])) * ~(b.skin() & (b.s > 0.22)) * (b.v > 0.3)
    b.tint(soft(coat, 1.0), '#b8862c', gamma=1.0, smooth=9)
    blouse = poly_mask([(150, 292), (250, 292), (264, 480), (138, 480)], 1.2) * ~(b.skin() & (b.s > 0.22))
    b.tint(soft(blouse, 1.0), '#ece0c6', gamma=0.7, smooth=7)
    bg = ((b.s < 0.14) & (b.v < 0.58)).astype(np.float32) * (1 - ell_mask((96, 70, 270, 262)))
    ground(b, '#4a3328', '#241812', np.clip(1 - soft(bg, 1.5), 0, 1))
    L, d = layer(); R = np.random.default_rng(3)
    # the badge becomes a pocket with two pens
    shade_fill(L, [(262, 372), (318, 372), (316, 452), (264, 452)], (176, 128, 40, 255), (138, 96, 28, 255)); ink(d, [(262, 372), (318, 372), (316, 452), (264, 452)], 2, close=True)
    for x, c in ((276, (40, 60, 120, 255)), (296, (180, 40, 50, 255))):
        d.rectangle(K([(x - 4, 346), (x + 4, 380)]), fill=c); ink(d, [(x - 4, 346), (x + 4, 346), (x + 4, 380), (x - 4, 380)], 1.6, close=True); d.rectangle(K([(x - 1, 352), (x + 1, 374)]), fill=(230, 220, 200, 255))
    # pencil through the bun
    pen = [(46, 172), (150, 104), (156, 112), (52, 180)]; shade_fill(L, pen, (240, 196, 60, 255), (200, 150, 30, 255), 'h'); ink(d, pen, 1.8, close=True)
    d.polygon(K([(150, 104), (166, 98), (156, 112)]), fill=(232, 200, 160, 255)); d.polygon(K([(161, 100), (166, 98), (163, 104)]), fill=(40, 34, 30, 255))
    d.polygon(K([(46, 172), (38, 178), (44, 186), (52, 180)]), fill=(232, 130, 150, 255)); ink(d, [(50, 170), (56, 178)], 1.6)
    b.over(L.filter(ImageFilter.GaussianBlur(0.6 * SS)))
    return b.img()

def gen():  # Ishida Gen, site foreman (Chiyo Wagashi): orange knit cap, gray work jacket, silver reflective tape, a towel at the neck
    b = Bust('hase')
    jacket = poly_mask([(0, 180), (360, 180), (360, 480), (0, 480)]) * hue_in(b.h, 195, 250) * (b.s > 0.2)
    b.tint(soft(jacket, 1.0), '#6c7177', gamma=1.2)
    tape = poly_mask([(40, 390), (360, 390), (360, 470), (40, 470)]) * hue_in(b.h, 8, 40) * (b.s > 0.45)
    b.tint(soft(tape, 0.8), '#d4d8dc', gamma=0.7)
    L, d = layer(); R = np.random.default_rng(5)
    cap = arc_pts(190, 104, 100, 92, 180, 360) + [(292, 114), (88, 114)]
    shade_fill(L, cap, (238, 128, 52, 255), (178, 76, 26, 255))
    tex = Image.new('RGBA', L.size, (0, 0, 0, 0)); td = ImageDraw.Draw(tex)
    for x in range(98, 290, 9): td.line(K([(x, 26 + abs(x - 190) * 0.6), (x + (x - 190) * 0.06, 110)]), fill=(150, 60, 20, 120), width=2 * SS)
    L.alpha_composite(clip(tex, cap)); ink(d, cap, 2.4, close=True)
    band = [(84, 92), (296, 92), (298, 124), (82, 124)]; shade_fill(L, band, (226, 112, 40, 255), (160, 66, 22, 255))
    tex2 = Image.new('RGBA', L.size, (0, 0, 0, 0)); td2 = ImageDraw.Draw(tex2)
    for x in range(86, 298, 7): td2.line(K([(x, 94), (x, 122)]), fill=(130, 50, 16, 140), width=2 * SS)
    L.alpha_composite(clip(tex2, band)); ink(d, band, 2.4, close=True)
    d.ellipse(K([(176, 4), (204, 28)]), fill=(214, 100, 36, 255)); ink(d, arc_pts(190, 16, 14, 12, 0, 360), 2)  # pom
    b.over(L.filter(ImageFilter.GaussianBlur(0.55 * SS)))
    return b.img()

def koji():  # Nakamura Koji, salaryman on a late break (Kitsune Udon): charcoal suit, white shirt, red tie, square glasses
    b = Bust('graycoat')
    body = poly_mask([(0, 336), (50, 300), (104, 262), (130, 246), (236, 246), (262, 262), (312, 300), (360, 336), (360, 480), (0, 480)], 1.2)
    coat = body * (b.v < 0.4) * ~(hue_in(b.h, 8, 45) & (b.s > 0.12)) * (1 - poly_mask([(126, 290), (244, 290), (230, 480), (140, 480)]))
    b.tint(soft(coat, 1.0), '#2f3444', gamma=0.85)
    L, d = layer()
    tie = [(170, 300), (198, 300), (204, 318), (214, 480), (156, 480), (164, 318)]
    shade_fill(L, tie, (196, 44, 52, 255), (120, 22, 30, 255)); ink(d, tie, 2.2, close=True)
    knot = [(168, 292), (200, 292), (196, 318), (172, 318)]; shade_fill(L, knot, (214, 58, 64, 255), (150, 30, 38, 255)); ink(d, knot, 2.2, close=True)
    for y in range(340, 480, 26): ink(d, [(162, y), (208, y + 14)], 1.6, (236, 200, 120, 200))
    for cx in (140, 214):
        g = [(cx - 28, 140), (cx + 28, 140), (cx + 27, 166), (cx - 27, 166)]
        d.polygon(K(g), fill=(220, 230, 255, 38)); ink(d, g, 2.6, (22, 20, 28, 245), close=True)
        ink(d, [(cx - 18, 146), (cx - 6, 144)], 1.3, (255, 255, 255, 150))
    ink(d, [(168, 150), (186, 150)], 2.4, (22, 20, 28, 245)); ink(d, [(112, 146), (98, 142)], 2.2, (22, 20, 28, 245)); ink(d, [(242, 146), (258, 142)], 2.2, (22, 20, 28, 245))
    b.over(L.filter(ImageFilter.GaussianBlur(0.45 * SS)))
    return b.img()

def dash():  # Sugimoto "Dash" Daisuke, night delivery rider (Ramen Kitsuneya): red cap backwards-low, orange courier jacket, white tee
    b = Bust('chinpira')
    neck = poly_mask([(140, 236), (272, 236), (256, 330), (222, 480), (166, 480), (150, 330)])
    shirt = poly_mask([(0, 270), (360, 270), (360, 480), (0, 480)]) * (1 - neck) * (b.s > 0.3) * (hue_in(b.h, 330, 60))
    b.tint(soft(shirt, 1.2), '#d65a2c', gamma=0.8, smooth=15)
    L, d = layer()
    cap = arc_pts(186, 112, 112, 92, 180, 360) + [(298, 118), (74, 118)]
    shade_fill(L, cap, (214, 58, 48, 255), (140, 26, 26, 255)); ink(d, cap, 2.4, close=True)
    for a in (230, 270, 310): ink(d, [(186, 22), (186 + 108 * np.cos(np.radians(a)), 112 + 90 * np.sin(np.radians(a)) + 6)], 1.4, (110, 20, 20, 180))
    d.ellipse(K([(178, 14), (194, 28)]), fill=(150, 30, 30, 255))
    brim = arc_pts(186, 114, 120, 22, 0, 180) + [(66, 114)]
    shade_fill(L, brim, (176, 36, 34, 255), (100, 18, 20, 255)); ink(d, brim, 2.4, close=True)
    logo = [(168, 60), (210, 60), (204, 84), (162, 84)]; d.polygon(K(logo), fill=(246, 236, 220, 255)); ink(d, logo, 1.6, close=True)
    d.line(K([(172, 72), (200, 72)]), fill=(214, 58, 48, 255), width=4 * SS)
    # jacket: a zip, a collar band and a reflective strip
    ink(d, [(150, 330), (138, 480)], 3, (40, 30, 30, 230)); ink(d, [(256, 330), (264, 480)], 3, (40, 30, 30, 230))
    for x0, x1 in ((10, 120), (280, 360)):
        st = [(x0, 420), (x1, 412), (x1, 426), (x0, 434)]; shade_fill(L, st, (230, 232, 236, 255), (170, 174, 180, 255)); ink(d, st, 1.6, close=True)
    b.over(L.filter(ImageFilter.GaussianBlur(0.55 * SS)))
    return b.img()

def hayami():  # Hayami Shuzo, old-timer and ex Neon Game Center champ (Izakaya Tanuki): gray hair, tweed flat cap, teal jacket, cream tee
    b = Bust('sada')
    hairR = np.clip(poly_mask([(112, 104), (138, 104), (140, 180), (120, 168)]) + poly_mask([(252, 98), (272, 98), (268, 146), (256, 146)]), 0, 1)
    hair = hairR * (b.v < 0.42) * (b.v > 0.06) * ~(b.skin() & (b.v > 0.4))
    b.tint(soft(hair, 1.0), '#8e8c90', gamma=0.6)
    brows = poly_mask([(150, 118), (200, 118), (200, 134), (150, 134)]) + poly_mask([(214, 118), (266, 118), (266, 134), (214, 134)])
    b.tint(soft(np.clip(brows, 0, 1) * (b.v < 0.35), 0.8), '#8e8a8c', gamma=0.6)
    jacket = poly_mask([(0, 190), (360, 190), (360, 480), (0, 480)]) * hue_in(b.h, 60, 200) * (b.s > 0.1) * (b.v < 0.55)
    b.tint(soft(jacket, 1.0), '#2c5866', gamma=1.1)
    tee = poly_mask([(150, 280), (250, 280), (240, 480), (160, 480)]) * hue_in(b.h, 30, 60) * (b.s > 0.35)
    b.tint(soft(tee, 1.0), '#d9d2c0', gamma=0.8)
    L, d = layer(); R = np.random.default_rng(9)
    capb = arc_pts(196, 76, 112, 70, 186, 354) + [(312, 88), (286, 96), (110, 96), (82, 90)]
    shade_fill(L, capb, (142, 122, 92, 255), (92, 76, 56, 255))
    tw = Image.new('RGBA', L.size, (0, 0, 0, 0)); brush(tw, 300, (82, 4, 312, 98), (70, 56, 40, 120), R, 1, 6); brush(tw, 180, (82, 4, 312, 98), (176, 156, 124, 110), R, 1, 5)
    L.alpha_composite(clip(tw, capb)); ink(d, capb, 2.4, close=True)
    brim = [(116, 90), (282, 90), (298, 98), (266, 110), (130, 110), (100, 100)]
    shade_fill(L, brim, (120, 100, 74, 255), (70, 56, 40, 255)); ink(d, brim, 2.4, close=True)
    ink(d, [(120, 92), (196, 62), (276, 90)], 1.6, (60, 46, 32, 200))
    # a faded Neon Game Center pin on the lapel
    d.ellipse(K([(70, 330), (104, 364)]), fill=(250, 90, 170, 255)); ink(d, arc_pts(87, 347, 17, 17, 0, 360), 2)
    d.ellipse(K([(78, 338), (96, 356)]), fill=(40, 30, 60, 255)); d.line(K([(82, 347), (92, 347)]), fill=(120, 240, 255, 255), width=3 * SS)
    b.over(L.filter(ImageFilter.GaussianBlur(0.55 * SS)))
    return b.img()

BUSTS = {'hc2_mayu': mayu, 'hc2_gen': gen, 'hc2_koji': koji, 'hc2_dash': dash, 'hc2_hayami': hayami}
if __name__ == '__main__':
    for k, f in BUSTS.items():
        if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
        f().save(P / f'{k}_neutral.webp', quality=90, method=6); print('wrote', P / f'{k}_neutral.webp')
