# jinstreets painter helpers on top of Gōda's glib / Masa's mlib (code-painted, PIL only, no generated imagery).
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'godastreets', 'paint'))
from glib import *
def tiles(b, base, step=24, seed=2):
    rectg(b, base); x0, y0, x1, y1 = b; noise(b, int((x1 - x0) * (y1 - y0) / 90), [clr(base, 8), clr(base, -8)], (1, 2), seed)
    y = y0
    while y < y1: lineg([(x0, y), (x1, y)], clr(base, -14), 1); y += step
    x = x0
    while x < x1: lineg([(x, y0), (x, y1)], clr(base, -10), 1); x += step
def curb(x, y0, y1, col=(118, 116, 112)): rectg((x - 3, y0, x + 3, y1), col); lineg([(x - 3, y0), (x - 3, y1)], clr(col, -40), 1)
def zebra(b, n=7, vert=False):
    x0, y0, x1, y1 = b
    if not vert:
        w = (x1 - x0) / (n * 2 - 1)
        for i in range(n): rectg((x0 + i * 2 * w, y0 + 4, x0 + i * 2 * w + w, y1 - 4), (214, 212, 204))
    else:
        h = (y1 - y0) / (n * 2 - 1)
        for i in range(n): rectg((x0 + 4, y0 + i * 2 * h, x1 - 4, y0 + i * 2 * h + h), (214, 212, 204))
def neon(x, y, txt, col, sz=11, vert=True, a=80):
    glowg(x, y + (len(txt) * (sz + 1) / 2 if vert else 0), max(30, len(txt) * sz * 0.7), col, a)
    (vtext if vert else (lambda X, Y, S_, Z, F_: textg(X, Y, S_, Z, F_)))(x, y, txt, sz, clr(col, 60))
def neon_box(b, col, txt=None, vert=True, sz=10):
    x0, y0, x1, y1 = b; inkrect(b, (24, 20, 30), 1.6, 3); glowg((x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) * 0.7, col, 70)
    if txt:
        if vert: vtext((x0 + x1) / 2, y0 + sz, txt, sz, clr(col, 70))
        else: textg((x0 + x1) / 2, (y0 + y1) / 2, txt, sz, clr(col, 70))
def facade(b, wall, rows=3, lit=0.5, seed=4, win=(255, 214, 150)):
    import random as _r; R = _r.Random(seed); x0, y0, x1, y1 = b; shadow(b, (6, 8), 140, 5, 3); inkrect(b, wall, 2, 2)
    for y in range(int(y0) + 10, int(y1) - 4, 18): lineg([(x0 + 3, y), (x1 - 3, y)], clr(wall, -12), 1)
def wet(b, n=18, seed=6, cols=((255, 80, 200), (120, 220, 255), (255, 190, 120))):
    import random as _r; R = _r.Random(seed); x0, y0, x1, y1 = b
    for i in range(n):
        x = R.uniform(x0 + 10, x1 - 10); y = R.uniform(y0 + 10, y1 - 10); ella(x, y, R.uniform(14, 34), R.uniform(5, 10), R.choice(cols), 34, 4)
def camera_mount(x, y, side):
    dx = 1 if side == 'W' else -1
    lineg([(x - dx * 12, y), (x, y)], INK, 3); inkrect((x - 5, y - 5, x + 5, y + 5), (60, 64, 72), 1.2, 1)
def planter(b, col=(110, 84, 60)):
    shadow(b, (3, 5), 110, 3, 2); inkrect(b, col, 1.6, 3); x0, y0, x1, y1 = b
    for k in range(5): ellg(x0 + (x1 - x0) * (0.2 + 0.15 * k), y0 + (y1 - y0) * (0.3 + 0.1 * (k % 3)), (x1 - x0) * 0.22, (y1 - y0) * 0.16, (52 + k * 6, 104 + k * 4, 62), INK, 1)
def stanchion(x, y):
    ellg(x, y + 2, 4, 2, (0, 0, 0)); lineg([(x, y), (x, y - 8)], (200, 170, 90), 2); ellg(x, y - 9, 2.4, 2.4, (230, 200, 120), INK, 0.8)
