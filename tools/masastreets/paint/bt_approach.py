# Depot Approach battle stage (720 x 1280). Code-painted, PIL only.
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__))
import mlib
from mlib import *
def paint(out):
    mlib.PXK = 1.0; mlib.S = 2.0
    R = random.Random(55); init(720, 1280, (14, 14, 26))
    for i in range(14): rectg((0, i * 14, 720, i * 14 + 15), mix((10, 10, 22), (34, 32, 52), i / 14.0))
    # depot wall + roller door 6:05 + amber siren
    inkrect((-4, 60, 724, 334), (52, 50, 62), 2)
    for y in range(60, 334, 18): rectg(((0 if (y // 18) % 2 else 14), y, 720, y + 16), (60, 58, 70), (40, 38, 48), 1.4)
    inkrect((220, 130, 500, 334), (118, 122, 132), 3, 3)
    for y in range(138, 330, 12): lineg([(226, y), (494, y)], (96, 100, 110), 2)
    textg(360, 236, '6:05', 48, (236, 204, 96), 'mm', 3); glowg(360, 100, 50, (255, 160, 40), 130); ellg(360, 100, 14, 12, (255, 190, 80), INK, 2)
    # chain-link across the seam + floodlight towers
    for x in range(0, 720, 14): lineg([(x, 300), (x + 14, 330)], (170, 180, 190), 1.4); lineg([(x, 330), (x + 14, 300)], (170, 180, 190), 1.4)
    lineg([(0, 300), (720, 300)], (200, 206, 214), 3)
    for x in (40, 680): inkrect((x - 8, 10, x + 8, 330), (110, 110, 120), 2); glowg(x, 24, 80, (255, 236, 190), 140); inkrect((x - 22, 14, x + 22, 32), (220, 220, 210), 2, 2)
    # yard floor
    for i in range(30): rectg((0, 334 + i * 32, 720, 367 + i * 32), mix((56, 54, 60), (76, 74, 80), i / 30.0))
    noise((0, 334, 720, 1280), 4000, [(82, 80, 86), (48, 46, 52)], (1, 3), 4)
    for b in ((20, 360, 160, 480), (560, 380, 700, 500)): pallet_stack(b)
    ellg(620, 620, 30, 30, (40, 80, 120), INK, 3); ellg(620, 620, 20, 20, (50, 96, 140))
    ella(360, 780, 320, 140, (255, 200, 120), 50, 30)
    im = c.img.convert('RGB').resize((720, 1280), Image.LANCZOS); im.save(out, 'WEBP', quality=82, method=6)
if __name__ == '__main__': paint(sys.argv[1]); print('bt ok')
