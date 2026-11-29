"""v6568-challengers: hand-drawn overlays (earphones, hair tie, pencil, bandana, visor ...) painted onto the repainted cel sheets, per frame.
Everything is positioned from the figure's own alpha box (top of head, figure height) so it follows the walk bob and the four facings.
Grids: walk 8x4 / idle 4x4 (rows: front, left, right, back), map + fig single front images."""
import numpy as np
from PIL import Image, ImageDraw
GRID = {'walk': (8, 4), 'idle': (4, 4), 'map': (1, 1), 'fig': (1, 1)}
INK = (24, 20, 34, 255)
SS = 4  # draw supersampled for smooth edges, then box down

def _geom(cell):
    a = np.array(cell)[..., 3] > 40
    ys, xs = np.nonzero(a)
    if len(ys) == 0: return None
    top, bot = ys.min(), ys.max(); fh = bot - top
    r0 = a[top:top + max(3, int(fh * 0.035))]; cx = np.nonzero(r0)[1].mean()
    def ext(f):  # horizontal extent of the figure at fraction f of its height, around the head centre
        y = int(top + fh * f); xr = np.nonzero(a[y])[0]
        xr = xr[(xr > cx - fh * 0.2) & (xr < cx + fh * 0.2)]
        return (xr.min(), xr.max()) if len(xr) else (cx - 8, cx + 8)
    return dict(top=top, fh=fh, cx=cx, ext=ext, alpha=a)

def _canvas(cell): return Image.new('RGBA', (cell.width * SS, cell.height * SS), (0, 0, 0, 0))
def _p(v): return v * SS
def _line(d, pts, w, col): d.line([(_p(x), _p(y)) for x, y in pts], fill=col, width=max(1, int(w * SS)), joint='curve')
def _dot(d, x, y, r, col): d.ellipse([_p(x - r), _p(y - r), _p(x + r), _p(y + r)], fill=col)
def _poly(d, pts, col, out=None, ow=1.2):
    P = [(_p(x), _p(y)) for x, y in pts]
    if out: d.polygon(P, fill=col, outline=out); d.line(P + [P[0]], fill=out, width=int(ow * SS), joint='curve')
    else: d.polygon(P, fill=col)
def _cord(d, pts, w=1.5, col=(244, 244, 250, 255)):
    _line(d, pts, w + 2.0, INK); _line(d, pts, w, col)
def _done(lay, cell, clip=None):
    lay = lay.resize(cell.size, Image.LANCZOS)
    if clip is not None:
        al = np.array(lay); al[..., 3] = np.where(clip, al[..., 3], 0); lay = Image.fromarray(al, 'RGBA')
    out = cell.copy(); out.alpha_composite(lay); return out

def _each(im, kind, fn):
    cols, rows = GRID[kind]; cw, ch = im.width // cols, im.height // rows; out = im.copy()
    for r in range(rows):
        for c in range(cols):
            cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)); g = _geom(cell)
            if not g: continue
            out.paste(fn(cell, g, r if kind in ('walk', 'idle') else 0), (c * cw, r * ch))
    return out
FACE = {0: 'front', 1: 'left', 2: 'right', 3: 'back'}

# ---------------- Sota: earphones (white cord + bud, round the neck) ----------------
def sota(cell, g, r):
    lay = _canvas(cell); d = ImageDraw.Draw(lay); fh, top, cx = g['fh'], g['top'], g['cx']
    ear = top + fh * 0.135; neck = top + fh * 0.215; chest = top + fh * 0.36
    if r == 0:
        l, rr = g['ext'](0.135)
        for sx, x0 in ((-1, l), (1, rr)):
            _cord(d, [(x0 - sx * 1.0, ear + 2), (cx + sx * fh * 0.075, neck + 1), (cx + sx * fh * 0.04, chest)], 1.3)
            _dot(d, x0 - sx * 0.5, ear, 2.3, INK); _dot(d, x0 - sx * 0.5, ear, 1.4, (250, 250, 255, 255))
    elif r in (1, 2):
        s = -1 if r == 1 else 1  # face looks toward s
        ex = cx - s * fh * 0.01
        _cord(d, [(ex, ear + 2), (ex + s * fh * 0.015, neck), (cx + s * fh * 0.03, chest)], 1.3)
        _dot(d, ex, ear, 2.3, INK); _dot(d, ex, ear, 1.4, (250, 250, 255, 255))
    else:
        l, rr = g['ext'](0.135)
        for sx, x0 in ((-1, l), (1, rr)):
            _cord(d, [(x0 - sx * 1.0, ear + 2), (cx + sx * fh * 0.05, neck + 3), (cx + sx * fh * 0.03, neck + 7)], 1.3)
    return _done(lay, cell)

# ---------------- Rin: red hair tie + a ponytail ----------------
RED = (214, 52, 60, 255); HAIR = (122, 74, 44, 255); HAIR2 = (92, 54, 32, 255)
def rin(cell, g, r):
    lay = _canvas(cell); d = ImageDraw.Draw(lay); fh, top, cx = g['fh'], g['top'], g['cx']
    ty = top + fh * 0.075
    if r in (1, 2):
        s = 1 if r == 1 else -1  # back of the head is on side s
        l, rr = g['ext'](0.08); bx = (rr if s > 0 else l) - s * 1.5
        _poly(d, [(bx, ty - 3), (bx + s * fh * 0.045, ty - 5), (bx + s * fh * 0.085, ty + fh * 0.07), (bx + s * fh * 0.06, ty + fh * 0.19), (bx + s * fh * 0.03, ty + fh * 0.12), (bx + s * 3, ty + 4)], HAIR, INK)
        _line(d, [(bx + s * fh * 0.04, ty), (bx + s * fh * 0.065, ty + fh * 0.1)], 0.7, HAIR2)
        _poly(d, [(bx - s * 1, ty - 4), (bx + s * 4.5, ty - 4.5), (bx + s * 4.5, ty + 3), (bx - s * 1, ty + 3.5)], RED, INK, 1.0)
    elif r == 3:
        _poly(d, [(cx - 6, ty - 4), (cx + 6, ty - 4), (cx + 6, ty + 3.5), (cx - 6, ty + 3.5)], RED, INK, 1.0)
        _poly(d, [(cx - 5, ty + 3), (cx + 5, ty + 3), (cx + 9, ty + fh * 0.16), (cx, ty + fh * 0.24), (cx - 9, ty + fh * 0.16)], HAIR, INK)
        for k in (-3, 0, 3): _line(d, [(cx + k, ty + 6), (cx + k * 1.8, ty + fh * 0.2)], 0.6, HAIR2)
    else:
        l, rr = g['ext'](0.085)
        _poly(d, [(rr - 1, ty - 3), (rr + 4.5, ty - 2.5), (rr + 4.5, ty + 4), (rr - 1, ty + 3.5)], RED, INK, 1.0)
    return _done(lay, cell)

# ---------------- Kaito: pencil behind the ear + ink on the cuffs/shirt ----------------
def kaito(cell, g, r):
    lay = _canvas(cell); d = ImageDraw.Draw(lay); fh, top, cx = g['fh'], g['top'], g['cx']
    ear = top + fh * 0.12
    PEN = (240, 196, 60, 255); TIP = (230, 150, 150, 255); INKB = (40, 52, 120, 255)
    if r == 0:
        l, rr = g['ext'](0.11); x0 = rr - 1
        _line(d, [(x0 + 1, ear + 7), (x0 + 5, ear - 4)], 3.2, INK); _line(d, [(x0 + 1, ear + 7), (x0 + 5, ear - 4)], 1.8, PEN); _dot(d, x0 + 5.2, ear - 4.4, 1.2, TIP)
        for (fx, fy, rad) in ((0.012, 0.36, 2.6), (0.04, 0.4, 1.8), (-0.03, 0.43, 1.4)): _dot(d, cx + fx * fh, top + fy * fh, rad, INKB)
    elif r in (1, 2):
        s = -1 if r == 1 else 1; ex = cx - s * fh * 0.0
        _line(d, [(ex - s * 1, ear + 6), (ex - s * 5, ear - 4)], 3.2, INK); _line(d, [(ex - s * 1, ear + 6), (ex - s * 5, ear - 4)], 1.8, PEN)
        _dot(d, cx + s * fh * 0.0, top + fh * 0.42, 2.2, INKB)
    else:
        l, rr = g['ext'](0.11)
        _line(d, [(l + 1, ear + 7), (l - 3, ear - 4)], 3.2, INK); _line(d, [(l + 1, ear + 7), (l - 3, ear - 4)], 1.8, PEN)
    return _done(lay, cell)

# ---------------- Haru: white bandana (knot at the back), black hair ----------------
BAN = (240, 238, 226, 255); BAN2 = (46, 140, 132, 255)
def haru(cell, g, r):
    lay = _canvas(cell); d = ImageDraw.Draw(lay); fh, top, cx = g['fh'], g['top'], g['cx']
    y0, y1 = top + fh * 0.082, top + fh * 0.122
    l, rr = g['ext'](0.1)
    if r == 0:
        _poly(d, [(l - 0.5, y0 + 1), (rr + 0.5, y0 + 1), (rr + 1, y1), (l - 1, y1)], BAN, INK, 1.0)
        _line(d, [(l + 1, y1 - 2), (rr - 1, y1 - 2)], 0.9, BAN2)
    elif r in (1, 2):
        s = 1 if r == 1 else -1; bx = (rr if s > 0 else l)
        fx = (l if s > 0 else rr)
        _poly(d, [(fx - s * 0.5, y0 + 2), (bx + s * 0.5, y0), (bx + s * 0.5, y1), (fx - s * 0.5, y1 + 1)], BAN, INK, 1.0)
        _line(d, [(fx + s * 1, y1 - 2), (bx - s * 1, y1 - 2)], 0.9, BAN2)
        _poly(d, [(bx - s * 1, y0 + 1), (bx + s * 11, y0 - 2), (bx + s * 8, y0 + 5)], BAN, INK, 0.9)
        _poly(d, [(bx - s * 1, y1 - 1), (bx + s * 10, y1 + 8), (bx + s * 5, y1 + 11), (bx + s * 3, y1 + 2)], BAN, INK, 0.9)
    else:
        _poly(d, [(l - 0.5, y0), (rr + 0.5, y0), (rr + 1, y1), (l - 1, y1)], BAN, INK, 1.0)
        _line(d, [(l + 1, y1 - 2), (rr - 1, y1 - 2)], 0.9, BAN2)
        _poly(d, [(cx - 1, y1), (cx - 9, y1 + 12), (cx - 3, y1 + 13), (cx + 1, y1 + 4)], BAN, INK, 0.9)
        _poly(d, [(cx + 1, y1), (cx + 9, y1 + 11), (cx + 3, y1 + 13), (cx - 1, y1 + 4)], BAN, INK, 0.9)
    return _done(lay, cell)

# ---------------- Glitch: black hood, neon-green visor + trim ----------------
NEON = (118, 255, 120, 255); NEOND = (36, 150, 70, 255)
def glitch(cell, g, r):
    lay = _canvas(cell); d = ImageDraw.Draw(lay); fh, top, cx = g['fh'], g['top'], g['cx']
    y0, y1 = top + fh * 0.095, top + fh * 0.145; l, rr = g['ext'](0.12)
    hood_y = top + fh * 0.07
    if r == 0:
        _poly(d, [(l + 2, y0), (rr - 2, y0), (rr - 3, y1), (l + 3, y1)], (20, 40, 28, 255), INK, 1.0)
        _poly(d, [(l + 4, y0 + 1.2), (rr - 4, y0 + 1.2), (rr - 5, y1 - 1.6), (l + 5, y1 - 1.6)], NEON)
        _line(d, [(l + 6, y0 + 3), (cx - 3, y0 + 3)], 0.8, (220, 255, 220, 255))
        _line(d, [(cx, top + fh * 0.04), (cx, hood_y - 1)], 1.3, NEON)
        _line(d, [(cx, top + fh * 0.235), (cx, top + fh * 0.52)], 1.3, NEOND); _line(d, [(cx, top + fh * 0.235), (cx, top + fh * 0.52)], 0.7, NEON)
    elif r in (1, 2):
        s = -1 if r == 1 else 1; fx = (l if r == 1 else rr)
        _poly(d, [(fx - s * 0.5, y0 + 1), (cx + s * 2, y0), (cx + s * 2, y1), (fx - s * 0.5, y1 - 1)], (20, 40, 28, 255), INK, 1.0)
        _poly(d, [(fx - s * 0.5, y0 + 2), (cx + s * 1, y0 + 1.2), (cx + s * 1, y1 - 1.6), (fx - s * 0.5, y1 - 2)], NEON)
        _line(d, [(cx + s * 4, top + fh * 0.04), (cx + s * 5, hood_y)], 1.2, NEON)
    else:
        _line(d, [(cx, top + fh * 0.03), (cx, top + fh * 0.2)], 1.4, NEONd := NEOND); _line(d, [(cx, top + fh * 0.03), (cx, top + fh * 0.2)], 0.8, NEON)
        _line(d, [(cx, top + fh * 0.24), (cx, top + fh * 0.5)], 1.4, NEOND); _line(d, [(cx, top + fh * 0.24), (cx, top + fh * 0.5)], 0.8, NEON)
    return _done(lay, cell)

# ---------------- Jun: a double-triangle REWIND patch on the chest (front) and between the shoulders (back) ----------------
def jun(cell, g, r):
    lay = _canvas(cell); d = ImageDraw.Draw(lay); fh, top, cx = g['fh'], g['top'], g['cx']
    G = (120, 255, 200, 255)
    def tri(x, y, s, flip=1):
        _poly(d, [(x + flip * s, y - s), (x + flip * s, y + s), (x - flip * s * 0.2, y)], G, INK, 0.9)
    if r == 0:
        px, py = cx + fh * 0.075, top + fh * 0.33
        _dot(d, px, py, fh * 0.05, (20, 16, 28, 255)); tri(px + 1.2, py, 3.1); tri(px - 4.6, py, 3.1)
    elif r == 3:
        px, py = cx, top + fh * 0.33
        _dot(d, px, py, fh * 0.07, (20, 16, 28, 255)); tri(px + 1.6, py, 4.4); tri(px - 6.4, py, 4.4)
    else:
        s = -1 if r == 1 else 1
        _dot(d, cx + s * 1, top + fh * 0.31, fh * 0.03, (20, 16, 28, 255)); tri(cx + s * 3, top + fh * 0.31, 2.4, -s)
    return _done(lay, cell)

FN = {'jun': jun, 'sota': sota, 'rin': rin, 'kaito': kaito, 'haru': haru, 'glitch': glitch}
def paint(cid, kind, im):
    fn = FN.get(cid)
    return _each(im, kind, fn) if fn else im
