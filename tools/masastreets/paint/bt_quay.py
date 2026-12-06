# South Quay battle stage (720 x 1280). Code-painted, PIL only.
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__))
import mlib
from mlib import *
def paint(out):
    mlib.PXK = 1.0; mlib.S = 2.0
    R = random.Random(41); init(720, 1280, (10, 22, 30))
    for i in range(16): rectg((0, i * 14, 720, i * 14 + 15), mix((8, 18, 26), (40, 60, 66), i / 16.0))
    # crane silhouette + containers stacked along the back
    inkrect((60, 20, 84, 330), (210, 160, 40), 2); inkrect((620, 20, 644, 330), (210, 160, 40), 2); inkrect((40, 30, 680, 58), (220, 170, 50), 2)
    for x in range(44, 680, 24): lineg([(x, 32), (x + 24, 56)], (170, 130, 40), 2)
    glowg(360, 44, 30, (255, 60, 50), 110); ellg(360, 44, 7, 7, (255, 90, 80), INK, 1.5)
    cols = [(150, 70, 50), (40, 120, 120), (190, 150, 50), (80, 90, 110), (50, 80, 150)]
    for row, y in enumerate((150, 236)):
        for i in range(6):
            x = 10 + i * 118 + (row * 40); col = cols[(i + row) % 5]
            inkrect((x, y, x + 112, y + 86), col, 2, 2)
            for k in range(x + 8, x + 108, 10): lineg([(k, y + 6), (k, y + 80)], clr(col, -26), 2)
    # quay deck + edge
    for i in range(30): rectg((0, 330 + i * 32, 720, 363 + i * 32), mix((60, 66, 68), (80, 86, 86), i / 30.0))
    noise((0, 330, 720, 1280), 3000, [(84, 90, 92), (52, 58, 60)], (1, 3), 6)
    for y in range(400, 1280, 120): lineg([(0, y), (720, y)], (58, 64, 66), 2)
    # bollard + coiled rope, fish crates
    ellg(110, 760, 28, 28, (40, 40, 44), INK, 3); ellg(110, 760, 14, 14, (60, 60, 66))
    for k in range(5): ellg(170, 980, 50 - k * 8, 22 - k * 3, None, (200, 190, 160), 3)
    for b in ((520, 420, 640, 480), (540, 480, 660, 540)): inkrect(b, (90, 120, 150), 3, 4)
    # sodium pool + fog banks
    glowg(360, 760, 300, (255, 170, 80), 50)
    for (x, y, rx, ry) in ((200, 420, 360, 70), (520, 700, 400, 80), (260, 1000, 420, 90), (560, 1200, 380, 80)): ella(x, y, rx, ry, (190, 214, 214), 60, 40)
    im = c.img.convert('RGB').resize((720, 1280), Image.LANCZOS); im.save(out, 'WEBP', quality=82, method=6)
if __name__ == '__main__': paint(sys.argv[1]); print('bt ok')
