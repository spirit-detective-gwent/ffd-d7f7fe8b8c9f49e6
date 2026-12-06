# East Canal Bridge battle stage (720 x 1280, wall seam H0 = 330). Code-painted, PIL only.
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__))
import mlib
from mlib import *
def paint(out):
    mlib.PXK = 1.0; mlib.S = 2.0
    R = random.Random(77); init(720, 1280, (10, 14, 28))
    for i in range(20): rectg((0, i * 12, 720, i * 12 + 13), mix((8, 10, 24), (30, 30, 52), i / 20.0))
    # far bank: Minato-so roofs with lit windows
    for i in range(9):
        bx = i * 84 - 10 + R.uniform(0, 10); bh = 60 + R.uniform(0, 80)
        inkrect((bx, 170 - bh, bx + 80, 190), [(28, 26, 44), (34, 30, 52), (24, 24, 40)][i % 3], 2)
        for w in range(6):
            if R.random() < 0.6: rectg((bx + 8 + (w % 3) * 22, 180 - bh + 12 + (w // 3) * 22, bx + 20 + (w % 3) * 22, 180 - bh + 21 + (w // 3) * 22), (255, 210, 130) if R.random() < 0.6 else (150, 210, 255))
    # canal
    for i in range(10): rectg((0, 190 + i * 8, 720, 199 + i * 8), mix((22, 36, 60), (10, 18, 34), i / 10.0))
    for i in range(60): linea([(R.uniform(0, 720), y := R.uniform(194, 268)), (0, 0)][:1] + [(R.uniform(0, 720), y)], (255, 190, 110), 70, 1.5)
    # bridge rail + truss uprights at the seam
    inkrect((-4, 268, 724, 330), (60, 64, 78), 2)
    for x in range(0, 720, 60): inkrect((x, 236, x + 12, 330), (88, 94, 112), 1.6)
    lineg([(0, 240), (720, 240)], (130, 138, 156), 5); lineg([(0, 286), (720, 286)], (110, 116, 134), 3)
    for x in range(0, 720, 60): lineg([(x + 6, 240), (x + 66, 286)], (70, 76, 92), 3); lineg([(x + 66, 240), (x + 6, 286)], (70, 76, 92), 3)
    # deck in perspective
    for i in range(30): rectg((0, 330 + i * 32, 720, 363 + i * 32), mix((36, 38, 48), (54, 56, 68), i / 30.0))
    noise((0, 330, 720, 1280), 3000, [(60, 62, 74), (30, 32, 40)], (1, 3), 4)
    for sd in (-1, 1):
        for k in range(12):
            t0, t1 = k / 12.0, (k + 0.5) / 12.0; y0, y1 = 330 + t0 * 950, 330 + t1 * 950
            lineg([(360 + sd * 20 + sd * 4 * t0 * 100, y0), (360 + sd * 20 + sd * 4 * t1 * 100, y1)], (190, 168, 84), 4)
    # sodium lamps + pools
    for (px, d) in ((90, 1), (630, -1)):
        inkrect((px - 7, 90, px + 7, 420), (70, 72, 84), 2); lineg([(px, 96), (px + d * 54, 84)], (70, 72, 84), 8)
        glowg(px + d * 54, 92, 70, (255, 170, 70), 120); ellg(px + d * 54, 92, 14, 6, (255, 236, 180))
        ella(px + d * 120, 820, 260, 120, (255, 150, 60), 60, 30)
    # the ramen stall edge (left) + a parked scooter (right)
    inkrect((-10, 300, 150, 420), (120, 70, 50), 3, 6)
    for i in range(8): rectg((-10 + i * 20, 300, i * 20, 340), (232, 222, 206) if i % 2 == 0 else (196, 50, 50))
    textg(70, 382, '\u30e9\u30fc\u30e1\u30f3', 22, (255, 236, 200), 'mm', 2)
    for i in range(3): glowg(70 + i * 8, 280 - i * 30, 22 + i * 6, (230, 230, 240), 70 - i * 16)
    ellg(520, 520, 24, 24, (30, 30, 36), INK, 3); ellg(640, 520, 24, 24, (30, 30, 36), INK, 3)
    inkrect((530, 470, 630, 500), (196, 50, 50), 3, 8); inkrect((546, 456, 586, 468), (26, 20, 30), 2, 3); ellg(648, 456, 7, 6, (255, 244, 176))
    # puddles
    for (x, y, rx, ry) in ((220, 760, 120, 24), (520, 980, 140, 28), (320, 1160, 110, 22)):
        ella(x, y, rx, ry, (14, 20, 36), 150, 2); ella(x - 30, y - 2, rx * 0.5, ry * 0.3, (255, 180, 100), 70, 2)
    for i in range(500):
        x = R.uniform(0, 720); y = R.uniform(0, 1280); linea([(x, y), (x - 3, y + 14)], (180, 200, 230), 40, 1)
    im = c.img.convert('RGB').resize((720, 1280), Image.LANCZOS); im.save(out, 'WEBP', quality=82, method=6)
if __name__ == '__main__': paint(sys.argv[1]); print('bt ok')
