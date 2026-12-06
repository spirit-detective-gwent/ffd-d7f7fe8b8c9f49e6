# Minato-so Alley battle stage (720 x 1280, wall seam ~330). Code-painted, PIL only.
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__))
import mlib
from mlib import *
def paint(out):
    mlib.PXK = 1.0; mlib.S = 2.0
    R = random.Random(31); init(720, 1280, (16, 12, 20))
    for i in range(14): rectg((0, i * 12, 720, i * 12 + 13), mix((10, 8, 18), (28, 22, 40), i / 14.0))
    # the apartment block facade: two floors of windows, a balcony rail, a green stairwell, laundry, the pink neon sign
    inkrect((-4, 40, 724, 334), (96, 70, 52), 2)
    for y in range(48, 330, 10): lineg([(0, y), (720, y)], (86, 62, 46), 1)
    for fl, wy in enumerate((70, 200)):
        for i in range(7):
            wx = 30 + i * 100
            if 470 < wx < 590: continue
            lit = R.random() < 0.65
            inkrect((wx, wy, wx + 54, wy + 62), (255, 204, 128) if lit else (44, 42, 62), 2, 2)
            lineg([(wx + 27, wy), (wx + 27, wy + 62)], INK, 1.4)
            if lit: glowg(wx + 27, wy + 31, 60, (255, 190, 110), 50)
    lineg([(0, 176), (720, 176)], (60, 60, 70), 6); 
    for x in range(0, 720, 16): lineg([(x, 150), (x, 176)], (70, 70, 80), 2)
    lineg([(0, 150), (720, 150)], (80, 80, 90), 3)
    # green stairwell
    glowg(530, 190, 120, (120, 255, 170), 90); inkrect((480, 60, 580, 334), (40, 74, 62), 3, 4)
    for k in range(9): rectg((488, 70 + k * 29, 572, 84 + k * 29), (150, 214, 184))
    rectg((514, 48, 546, 60), (220, 255, 230), INK, 1.5, 2)
    # laundry line across the top
    lineg([(0, 26), (720, 40)], (210, 210, 210), 2)
    for i in range(12):
        x = 20 + i * 60 + R.uniform(-8, 8); y = 26 + x / 720 * 14
        inkrect((x - 14, y, x + 14, y + R.uniform(28, 44)), R.choice([(232, 232, 236), (214, 120, 120), (120, 160, 214), (232, 212, 150), (200, 170, 220)]), 1.6, 2)
    # pink neon
    for t, ch in enumerate('\u30df\u30ca\u30c8\u8358'):
        glowg(660, 90 + t * 52, 40, (255, 90, 190), 90); textg(660, 90 + t * 52, ch, 34, (255, 214, 238), 'mm', 3, (120, 20, 80))
    # cobbles in perspective + the gutter
    for i in range(30): rectg((0, 334 + i * 32, 720, 367 + i * 32), mix((52, 46, 46), (70, 62, 58), i / 30.0))
    for row in range(26):
        y = 340 + row * 36 + row * row * 0.4; h = 14 + row * 0.9; off = 0 if row % 2 else 24
        for x in range(-24 + off, 720, 48): rectg((x, y, x + 44, y + h), R.choice([(74, 66, 62), (66, 60, 58), (80, 72, 66), (60, 56, 56)]), (44, 40, 40), 1, 3)
    rectg((344, 334, 376, 1280), (36, 34, 38)); 
    for y in range(340, 1280, 18): lineg([(348, y), (372, y)], (64, 64, 70), 2)
    # vending machines (left) + bicycles (right)
    for k, col in enumerate(((210, 60, 60), (60, 120, 210))):
        x = 20 + k * 74; inkrect((x, 250, x + 66, 430), col, 3, 4); rectg((x + 8, 262, x + 58, 330), (220, 236, 250)); glowg(x + 33, 300, 70, (200, 230, 255), 60)
        for j in range(4): ellg(x + 14 + j * 12, 350, 4, 4, (255, 240, 120), INK, 1)
    for k in range(2):
        bx = 560 + k * 70; ellg(bx, 470, 26, 26, None, (30, 30, 34), 4); ellg(bx + 10, 540, 26, 26, None, (30, 30, 34), 4); lineg([(bx, 470), (bx + 10, 540)], (60, 140, 90) if k else (180, 160, 60), 5)
    # overhead lamp pool + puddles
    lineg([(0, 10), (720, 0)], (30, 30, 34), 2); glowg(360, 14, 40, (255, 200, 120), 120); ella(360, 760, 300, 140, (255, 180, 100), 50, 30)
    for (x, y, rx, ry) in ((200, 720, 110, 22), (520, 960, 130, 26), (300, 1150, 100, 20)):
        ella(x, y, rx, ry, (20, 18, 30), 150, 2); ella(x - 30, y - 2, rx * 0.5, ry * 0.3, (255, 200, 130), 70, 2)
    for i in range(300):
        x = R.uniform(0, 720); y = R.uniform(0, 1280); linea([(x, y), (x - 3, y + 14)], (190, 200, 230), 34, 1)
    im = c.img.convert('RGB').resize((720, 1280), Image.LANCZOS); im.save(out, 'WEBP', quality=82, method=6)
if __name__ == '__main__': paint(sys.argv[1]); print('bt ok')
