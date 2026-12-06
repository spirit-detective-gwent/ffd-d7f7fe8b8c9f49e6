# godastreets painter helpers on top of mlib (code-painted, PIL only, no generated imagery): shopfronts, shutters, noren, props.
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__))
from mlib import *
def shopfront(b, wall, sign, txt=None, lit=True, side='W', shutter=False, noren=None, red=False):
    """a building front along the street edge: b = rect; side W = faces east (street on its right)"""
    x0, y0, x1, y1 = b; shadow(b, (6, 8), 140, 5, 3); inkrect(b, wall, 2, 2)
    for y in range(int(y0) + 10, int(y1) - 4, 18): lineg([(x0 + 3, y), (x1 - 3, y)], clr(wall, -14), 1)
    fx = x1 - 16 if side == 'W' else x0 + 4; fb = (fx, y0 + 10, fx + 12, y1 - 10)
    if shutter: inkrect(fb, (120, 124, 130), 1.4, 1); [lineg([(fb[0] + 1, y), (fb[2] - 1, y)], (90, 94, 100), 1) for y in range(int(fb[1]) + 3, int(fb[3]), 4)]
    else:
        inkrect(fb, (255, 214, 150) if lit else (40, 44, 56), 1.4, 1)
        if lit: glowg(fx + 6 + (14 if side == 'W' else -14), (y0 + y1) / 2, max(30, (y1 - y0) * 0.45), (255, 200, 130), 70)
    sx = x0 + 6 if side == 'W' else x1 - 18; inkrect((sx, y0 + 12, sx + 12, y1 - 12), sign, 1.4, 2)
    if txt: vtext(sx + 6, (y0 + y1) / 2, txt, 9, (250, 240, 220))
    if noren:
        nx = x1 + 1 if side == 'W' else x0 - 9
        for k in range(3):
            yy = (y0 + y1) / 2 - 24 + k * 16; inkrect((nx, yy, nx + 8, yy + 14), noren, 1.2, 1)
            if red: glowg(nx + 4, yy + 7, 9, (255, 60, 60), 60)
def lampost(x, y, red):
    ellg(x, y + 3, 6, 3, (0, 0, 0)); lineg([(x, y), (x, y - 6)], INK, 3)
    glowg(x, y - 4, 74, (255, 60, 60) if red else (255, 186, 110), 80 if red else 100); glowg(x, y - 4, 36, (255, 120, 120) if red else (255, 226, 170), 90)
    lamphead(x, y - 8, (255, 190, 190) if red else (255, 240, 200), (255, 70, 70) if red else (255, 190, 100), 5)
def vending(b, col=(200, 60, 60)):
    shadow(b, (4, 6), 130, 3, 2); inkrect(b, col, 1.8, 2); x0, y0, x1, y1 = b
    inkrect((x0 + 3, y0 + 4, x1 - 3, y0 + (y1 - y0) * 0.55), (200, 230, 245), 1, 1)
    for i in range(3):
        for j in range(2): rectg((x0 + 5 + j * (x1 - x0 - 10) / 2, y0 + 7 + i * 7, x0 + 3 + (j + 1) * (x1 - x0 - 10) / 2, y0 + 11 + i * 7), [(220, 60, 60), (60, 140, 220), (240, 190, 60)][(i + j) % 3])
    glowg((x0 + x1) / 2, y1 + 6, 30, (190, 230, 255), 60)
def bikes(x, y, n=3, vert=True):
    for i in range(n):
        bx, by = (x, y + i * 16) if vert else (x + i * 16, y)
        shadow((bx - 14, by - 3, bx + 14, by + 3), (2, 3), 90, 2, 3); lineg([(bx - 14, by), (bx + 14, by)], INK, 3.2); lineg([(bx - 14, by), (bx + 14, by)], [(60, 120, 170), (170, 60, 60), (200, 200, 210)][i % 3], 1.8)
        ellg(bx - 12, by, 3, 3, (30, 30, 34), INK, 1); ellg(bx + 12, by, 3, 3, (30, 30, 34), INK, 1)
def crates(b, col=(150, 108, 66)): pallet_stack(b, col)
def bench(b, col=(120, 84, 54)):
    shadow(b, (3, 5), 110, 3, 2); inkrect(b, col, 1.6, 2); x0, y0, x1, y1 = b
    for x in range(int(x0) + 6, int(x1) - 2, 7): lineg([(x, y0 + 2), (x, y1 - 2)], clr(col, -22), 1)
def steamcloud(x, y, r, a=90):
    for k in range(4): ella(x + (k - 1.5) * r * 0.4, y - k * r * 0.25, r * (0.7 + 0.1 * k), r * 0.5, (230, 232, 240), a - k * 12, r * 0.25)
def tarmac(b, base, n=4000, seed=3):
    rectg(b, base); noise(b, n, [clr(base, 8), clr(base, -8), clr(base, 14)], (1, 2.4), seed)
def run(name, paint, out):
    paint(False); save(out + '/%s_night.webp' % name)
    wv = paint(True); save(out + '/%s_red.webp' % name)
    dump_meta(out + '/%s_meta.json' % name, {'wave': wv}); print(name, 'ok', len(wv))
def bt_base(out, sky, floor, paintfn):
    import mlib
    mlib.PXK = 1.0; mlib.S = 2.0; init(720, 1280, sky)
    for i in range(16): rectg((0, i * 14, 720, i * 14 + 15), mix(sky, clr(sky, 30), i / 16.0))
    for i in range(30): rectg((0, 330 + i * 32, 720, 363 + i * 32), mix(floor, clr(floor, 22), i / 30.0))
    noise((0, 330, 720, 1280), 3000, [clr(floor, 20), clr(floor, -16)], (1, 3), 6)
    paintfn()
    im = c.img.convert('RGB').resize((720, 1280), Image.LANCZOS); im.save(out, 'WEBP', quality=82, method=6)
