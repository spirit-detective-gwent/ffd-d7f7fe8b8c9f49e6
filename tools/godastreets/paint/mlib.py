# masastreets painter helpers: code-painted street maps (PIL only, no generated imagery).
# Map coords are game px; the image is drawn supersampled (SS) and saved at PXK = 1.5 px per game px (same as the Wagashi canvas).
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import math, random, json, os
PXK = 1.5
SS = 2
S = PXK * SS
INK = (23, 20, 26)
FB = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
_fc = {}
def F(sz):
    k = sz
    if k not in _fc: _fc[k] = ImageFont.truetype(FB, int(sz * S))
    return _fc[k]
class C: pass
c = C()
def init(w, h, bg=(20, 18, 26)):
    c.w, c.h = w, h; c.img = Image.new('RGBA', (int(w * S), int(h * S)), bg + (255,)); c.d = ImageDraw.Draw(c.img)
def G(x, y): return (x * S, y * S)
def GR(x0, y0, x1, y1): return [x0 * S, y0 * S, x1 * S, y1 * S]
def layer(): return Image.new('RGBA', c.img.size, (0, 0, 0, 0))
def comp(l, mode=None):
    if mode == 'add':
        rgb = ImageChops.add(c.img.convert('RGB'), l.convert('RGB')); a = c.img.getchannel('A'); rgb.putalpha(a); c.img = rgb
    else: c.img = Image.alpha_composite(c.img, l)
    c.d = ImageDraw.Draw(c.img)
def clr(a, k): return tuple(max(0, min(255, int(v + k))) for v in a[:3])
def mix(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
def rectg(b, fill, outline=None, w=1, r=0):
    x0, y0, x1, y1 = b
    if x1 < x0: x0, x1 = x1, x0
    if y1 < y0: y0, y1 = y1, y0
    if r: c.d.rounded_rectangle(GR(x0, y0, x1, y1), radius=r * S, fill=fill, outline=outline, width=max(1, int(w * S)) if outline else 0)
    else: c.d.rectangle(GR(x0, y0, x1, y1), fill=fill, outline=outline, width=max(1, int(w * S)) if outline else 0)
def inkrect(b, fill, w=1.6, r=0): rectg(b, fill, INK, w, r)
def alphag(b, col, a, r=0, blur=0):
    l, g, P, commit = local(b, blur); q = [*P(b[0], b[1]), *P(b[2], b[3])]
    if r: g.rounded_rectangle(q, radius=r * S, fill=col[:3] + (a,))
    else: g.rectangle(q, fill=col[:3] + (a,))
    commit()
def shadow(b, off=(4, 6), a=110, blur=4, r=3):
    x0, y0, x1, y1 = b; alphag((x0 + off[0], y0 + off[1], x1 + off[0], y1 + off[1]), (0, 0, 0), a, r, blur)
def polyg(pts, fill, outline=None, w=1):
    c.d.polygon([G(*p) for p in pts], fill=fill)
    if outline: c.d.line([G(*p) for p in pts] + [G(*pts[0])], fill=outline, width=max(1, int(w * S)), joint='curve')
def polya(pts, col, a, blur=0):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; l, g, P, commit = local((min(xs), min(ys), max(xs), max(ys)), blur)
    g.polygon([P(*p) for p in pts], fill=col[:3] + (a,)); commit()
def lineg(pts, fill, w=2):
    c.d.line([G(*p) for p in pts], fill=fill, width=max(1, int(w * S)), joint='curve')
def linea(pts, col, a, w=2, blur=0):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; l, g, P, commit = local((min(xs) - w, min(ys) - w, max(xs) + w, max(ys) + w), blur)
    g.line([P(*p) for p in pts], fill=col[:3] + (a,), width=max(1, int(w * S)), joint='curve'); commit()
def ellg(x, y, rx, ry, fill, outline=None, w=1):
    c.d.ellipse([(x - rx) * S, (y - ry) * S, (x + rx) * S, (y + ry) * S], fill=fill, outline=outline, width=max(1, int(w * S)) if outline else 0)
def ella(x, y, rx, ry, col, a, blur=0):
    l, g, P, commit = local((x - rx, y - ry, x + rx, y + ry), blur); g.ellipse([*P(x - rx, y - ry), *P(x + rx, y + ry)], fill=col[:3] + (a,)); commit()
def glowg(x, y, r, col, a=90, blur=None, add=False):
    bl = (blur if blur is not None else r * 0.45); pad = r + bl * 3 + 2
    X0, Y0 = int((x - pad) * S), int((y - pad) * S); Wd = int(2 * pad * S) + 2
    l = Image.new('RGBA', (Wd, Wd), (0, 0, 0, 0)); g = ImageDraw.Draw(l)
    cx, cy = x * S - X0, y * S - Y0
    g.ellipse([cx - r * S, cy - r * S, cx + r * S, cy + r * S], fill=col[:3] + (a,))
    if bl > 0: l = l.filter(ImageFilter.GaussianBlur(bl * S))
    paste(l, X0, Y0)
def paste(l, X0, Y0):
    W, H = c.img.size; x0, y0 = max(0, X0), max(0, Y0); x1, y1 = min(W, X0 + l.size[0]), min(H, Y0 + l.size[1])
    if x1 <= x0 or y1 <= y0: return
    l = l.crop((x0 - X0, y0 - Y0, x1 - X0, y1 - Y0)); c.img.alpha_composite(l, (x0, y0)); c.d = ImageDraw.Draw(c.img)
def local(b, blur=0):
    """a small RGBA patch covering game rect b (+blur margin); returns (img, draw, fn(x,y)->patch px, commit)"""
    m = blur * 3 + 2; X0, Y0 = int((b[0] - m) * S), int((b[1] - m) * S); X1, Y1 = int((b[2] + m) * S) + 2, int((b[3] + m) * S) + 2
    l = Image.new('RGBA', (max(1, X1 - X0), max(1, Y1 - Y0)), (0, 0, 0, 0)); g = ImageDraw.Draw(l)
    def P(x, y): return (x * S - X0, y * S - Y0)
    def commit():
        ll = l.filter(ImageFilter.GaussianBlur(blur * S)) if blur else l; paste(ll, X0, Y0)
    return l, g, P, commit
def textg(x, y, s, sz, fill=(255, 255, 255), anchor='mm', stroke=0, sf=INK):
    c.d.text(G(x, y), s, font=F(sz), fill=fill, anchor=anchor, stroke_width=int(stroke * S), stroke_fill=sf)
def vtext(x, y, s, sz, fill, stroke=0):
    for i, ch in enumerate(s): textg(x, y + i * (sz + 1), ch, sz, fill, 'mm', stroke)
def noise(b, n, cols, sz=(1, 2), seed=1):
    R = random.Random(seed); x0, y0, x1, y1 = b
    for i in range(n):
        x = R.uniform(x0, x1); y = R.uniform(y0, y1); w = R.uniform(*sz); col = R.choice(cols)
        c.d.rectangle(GR(x, y, x + w, y + max(0.7, w * 0.6)), fill=col)
def vignette(a=120):
    l = layer(); g = ImageDraw.Draw(l); W, H = c.img.size
    for i in range(24):
        t = i / 24.0; g.rectangle([0, 0, W, H], outline=(0, 0, 0, int(a * (1 - t) ** 2)), width=int(6 * S))
    comp(l)
def save(path, w=None):
    im = c.img.convert('RGB').resize((int(c.w * PXK), int(c.h * PXK)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=84, method=6); return im
def lantern(x, y, col=(230, 60, 60), r=7, a=1.0):
    glowg(x, y, r * 3.2, col, int(70 * a)); ellg(x, y, r * 0.8, r, col, INK, 1.2); lineg([(x - r * 0.7, y - r * 0.55), (x + r * 0.7, y - r * 0.55)], clr(col, -60), 1); lineg([(x - r * 0.7, y + r * 0.55), (x + r * 0.7, y + r * 0.55)], clr(col, -60), 1)
    rectg((x - r * 0.4, y - r - 2, x + r * 0.4, y - r + 1), INK); rectg((x - r * 0.4, y + r - 1, x + r * 0.4, y + r + 2), INK)
def banner(x, y, w=64, h=40, cloth=(214, 36, 58), glyph='\u7d05'):
    shadow((x - w / 2, y, x + w / 2, y + h), (3, 5), 120, 3, 0)
    lineg([(x - w / 2 - 6, y), (x + w / 2 + 6, y)], INK, 2.4)
    polyg([(x - w / 2 + 3, y + 1), (x + w / 2 - 3, y + 1), (x + w / 2 - 6, y + h * 0.82), (x, y + h), (x - w / 2 + 6, y + h * 0.82)], cloth, INK, 1.8)
    textg(x, y + h * 0.45, glyph, int(h * 0.48), (255, 244, 240), 'mm', 0)
def sodium(x, y, r=80, col=(255, 168, 70), a=60):
    glowg(x, y, r, col, a)
def lamphead(x, y, col=(255, 238, 190), glowc=(255, 190, 100), r=6):
    glowg(x, y, r * 4, glowc, 90); ellg(x, y, r, r, col, INK, 1.4)
def bike_top(x, y, col=(196, 50, 50), ang=0):
    # top-down motorbike (vertical): tyres, tank, seat, bars
    rectg((x - 4, y - 26, x + 4, y - 14), (30, 30, 36), INK, 1, 2); rectg((x - 4, y + 14, x + 4, y + 26), (30, 30, 36), INK, 1, 2)
    rectg((x - 8, y - 16, x + 8, y + 16), col, INK, 1.4, 6); rectg((x - 5, y + 2, x + 5, y + 14), (26, 20, 30), None, 0, 3)
    lineg([(x - 13, y - 17), (x + 13, y - 17)], (190, 190, 200), 2.2); ellg(x, y - 24, 3, 2, (255, 246, 190))
def pallet_stack(b, col=(150, 108, 66)):
    x0, y0, x1, y1 = b; shadow(b, (4, 6), 120, 3, 1)
    inkrect(b, col, 1.8)
    for i in range(int(x0) + 8, int(x1) - 2, 12): lineg([(i, y0 + 2), (i, y1 - 2)], clr(col, -26), 1.3)
    for i in range(int(y0) + 8, int(y1) - 2, 12): lineg([(x0 + 2, i), (x1 - 2, i)], clr(col, -26), 1.3)
    lineg([(x0 + 2, y0 + 2), (x1 - 2, y0 + 2)], clr(col, 30), 1.2)
def dump_meta(path, d):
    json.dump(d, open(path, 'w'))
