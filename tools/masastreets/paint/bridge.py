# East Canal Bridge: the street map (night + taken-red) for masastreets. Code-painted, PIL only.
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__))
from mlib import *
W_, H_ = 600, 1500
LAMPS = [(124, 1350), (476, 1080), (124, 780), (476, 500), (124, 240)]
def paint(red):
    R = random.Random(5); init(W_, H_, (10, 20, 38))
    # canal water: gradient bands + ripples + lamp reflections
    for x0, x1 in ((0, 108), (492, 600)):
        for i in range(30):
            t = i / 30.0; rectg((x0 + (x1 - x0) * t, 0, x0 + (x1 - x0) * (t + 1 / 30.0) + 1, H_), mix((8, 16, 32), (16, 32, 58), 1 - abs(t - (0.8 if x0 == 0 else 0.2)) ))
        for i in range(260):
            x = R.uniform(x0 + 2, x1 - 16); y = R.uniform(0, H_); lineg([(x, y), (x + R.uniform(8, 22), y)], R.choice([(40, 72, 112), (30, 56, 92), (60, 96, 140)]), 1)
    for lx, ly in LAMPS:
        wx = 60 if lx < 300 else 540
        for k in range(14): linea([(wx - 18 + R.uniform(0, 30), ly + 20 + k * 9), (wx - 4 + R.uniform(0, 30), ly + 20 + k * 9)], (255, 170, 80), 120 - k * 7, 2)
    # moored barge + drifting lantern
    shadow((14, 1180, 78, 1400), (4, 6), 120, 4, 10); inkrect((14, 1180, 78, 1400), (34, 30, 38), 2, 12); inkrect((24, 1250, 68, 1320), (70, 52, 46), 1.4, 4)
    for y in range(1196, 1390, 16): lineg([(18, y), (74, y)], (44, 40, 48), 1)
    glowg(46, 1285, 20, (255, 190, 90), 80); ellg(46, 1285, 5, 6, (255, 210, 140), INK, 1)
    glowg(540, 700, 22, (255, 120, 80), 80); ellg(540, 700, 6, 7, (255, 130, 90), INK, 1)
    # piers
    for y in (300, 760, 1220):
        for x0 in (94, 488): inkrect((x0, y - 16, x0 + 18, y + 16), (36, 38, 46), 1.4, 2)
    # deck: wet asphalt
    rectg((108, 0, 492, H_), (44, 46, 56))
    for i in range(10):
        t = i / 10.0; alphag((110 + t * 380, 0, 110 + (t + .1) * 380, H_), (255, 255, 255) if 0.3 < t < 0.7 else (0, 0, 0), 6 if 0.3 < t < 0.7 else 14)
    noise((110, 0, 490, H_), 5200, [(54, 56, 66), (38, 40, 48), (60, 62, 72), (34, 36, 44)], (1, 2.4), 11)
    for y in range(0, H_, 18): lineg([(112, y), (488, y)], (49, 51, 62), 0.7)
    # puddles + sodium sheen
    for (px, py, rx, ry) in ((200, 1410, 40, 10), (380, 1180, 34, 9), (230, 860, 38, 10), (400, 560, 30, 8), (190, 300, 34, 9), (360, 1460, 28, 7)):
        ella(px, py, rx, ry, (20, 30, 52), 170, 1); ella(px - rx * 0.3, py - 1, rx * 0.5, ry * 0.35, (255, 190, 110), 70, 1)
    for lx, ly in LAMPS:
        px = 150 if lx < 300 else 450
        glowg(px, ly + 6, 96, (255, 158, 60), 78); glowg(px, ly + 6, 52, (255, 196, 110), 70)
    # lane paint
    for y in range(10, H_ - 10, 13): lineg([(300, y), (300, y + 7)], (196, 196, 186), 1.4)
    lineg([(291, 0), (291, H_)], (190, 168, 84), 1.3); lineg([(309, 0), (309, H_)], (190, 168, 84), 1.3)
    for y in range(40, H_, 120):
        for x in (210, 390): rectg((x - 2, y, x + 2, y + 38), (172, 172, 166))
    # arrows on the lanes (W southbound, E northbound)
    for y in (1320, 700):
        polyg([(210, y), (200, y - 18), (206, y - 18), (206, y - 40), (214, y - 40), (214, y - 18), (220, y - 18)], (160, 160, 152))
        polyg([(390, y - 40), (380, y - 22), (386, y - 22), (386, y), (394, y), (394, y - 22), (400, y - 22)], (160, 160, 152))
    # rails with posts
    for x0, x1 in ((104, 120), (480, 496)):
        shadow((x0, 0, x1, H_), (3, 0), 90, 2, 0); inkrect((x0, -4, x1, H_ + 4), (96, 102, 118), 1.2)
        lineg([(x0 + 3, 0), (x0 + 3, H_)], (150, 158, 172), 1.2)
        for y in range(10, H_, 50): inkrect((x0 - 3, y - 3, x1 + 3, y + 3), (134, 142, 158), 1)
    # overhead truss beams (bands of shadow + steel)
    for y in (1240, 900, 560, 220):
        alphag((110, y + 4, 490, y + 26), (6, 8, 16), 120, 0, 3)
        inkrect((104, y - 7, 496, y + 7), (66, 72, 88), 1.4)
        for x in range(110, 490, 38): lineg([(x, y - 5), (x + 19, y + 5)], (40, 44, 56), 1.4); lineg([(x + 19, y + 5), (x + 38, y - 5)], (40, 44, 56), 1.4)
        lineg([(106, y - 5), (494, y - 5)], (120, 128, 146), 1)
        for x0 in (100, 484): inkrect((x0, y - 14, x0 + 16, y + 14), (80, 86, 104), 1.4, 2)
        for x in range(130, 480, 60): ellg(x, y, 1.6, 1.6, (150, 156, 170))
    # jersey barriers
    for y0, y1 in ((1170, 1290), (740, 860), (410, 500)):
        shadow((286, y0, 314, y1), (3, 5), 120, 2, 4); inkrect((286, y0, 314, y1), (156, 154, 150), 1.8, 4)
        rectg((290, y0 + 4, 310, y1 - 4), (176, 174, 170), None, 0, 3)
        for yy in range(int(y0) + 10, int(y1), 22): lineg([(287, yy), (313, yy)], (120, 118, 116), 1)
        for yy in range(int(y0) + 6, int(y1) - 6, 30): rectg((294, yy, 306, yy + 6), (214, 70, 40))
    # north end: Minato-so roofs + sawhorses
    for x0, x1, col in ((0, 108, (64, 50, 58)), (492, 600, (60, 52, 66))):
        inkrect((x0, -4, x1, 128), col, 2)
        for y in range(8, 120, 13): lineg([(x0 + 4, y), (x1 - 4, y)], clr(col, -12), 1.4)
        glowg((x0 + x1) / 2, 132, 30, (255, 180, 90), 50)
    alphag((108, 0, 492, 150), (12, 10, 18), 90, 0, 6)
    for x in (150, 210, 270, 330, 390, 450):
        shadow((x - 22, 150, x + 22, 162), (2, 4), 120, 2, 0); inkrect((x - 22, 150, x + 22, 162), (236, 234, 228), 1.4)
        for k in range(4): polyg([(x - 22 + k * 11, 151), (x - 22 + k * 11 + 6, 151), (x - 22 + k * 11 + 1, 161), (x - 22 + k * 11 - 5, 161)], (214, 70, 40))
        for lx in (x - 18, x + 18): lineg([(lx, 162), (lx - 4, 172)], INK, 2)
    glowg(300, 156, 34, (255, 90, 60), 50)
    # south entry apron
    rectg((108, H_ - 34, 492, H_), (36, 36, 46)); lineg([(108, H_ - 34), (492, H_ - 34)], (80, 80, 92), 1.4)
    # the ramen stall (old man's) at the south end, east side
    shadow((398, 1372, 476, 1446), (5, 7), 140, 4, 5); inkrect((398, 1372, 476, 1446), (120, 70, 50), 2, 5)
    rectg((404, 1400, 470, 1440), (74, 42, 30), None, 0, 3)
    for i in range(7): rectg((398 + i * 11.4, 1372, 398 + i * 11.4 + 6, 1398), (232, 222, 206) if i % 2 == 0 else (196, 50, 50))
    lineg([(398, 1398), (476, 1398)], INK, 1.6)
    textg(437, 1420, '\u30e9\u30fc\u30e1\u30f3', 10, (255, 236, 200), 'mm', 1.2)
    lantern(404, 1368, (255, 120, 60) if not red else (230, 40, 50), 5)
    for i, (dx, dy, r_) in enumerate(((-8, -14, 10), (4, -30, 13), (14, -50, 16))): glowg(437 + dx, 1372 + dy, r_, (230, 230, 240), 90 - i * 22, r_ * 0.5)
    for sx in (410, 440): ellg(sx, 1458, 7, 7, (100, 70, 50), INK, 1.2)
    # vending machine
    shadow((124, 1345, 152, 1397), (3, 5), 120, 3, 3); inkrect((124, 1345, 152, 1397), (196, 60, 70), 1.6, 3); rectg((128, 1350, 148, 1368), (235, 240, 255))
    for r_ in range(2):
        for c_ in range(3): rectg((129 + c_ * 6.4, 1371 + r_ * 8, 133 + c_ * 6.4, 1377 + r_ * 8), (240, 210, 150) if (r_ + c_) % 2 else (140, 210, 255))
    glowg(138, 1360, 26, (200, 220, 255), 60)
    # box truck (W lane)
    shadow((134, 960, 236, 1082), (6, 8), 150, 5, 8); inkrect((134, 960, 236, 1082), (156, 156, 172), 2, 8)
    inkrect((138, 1028, 232, 1080), (64, 84, 118), 1.4, 5); rectg((146, 1036, 224, 1052), (130, 170, 210)); rectg((138, 960, 232, 1022), (176, 176, 190), None, 0, 6)
    for x in range(146, 228, 10): lineg([(x, 966), (x, 1018)], (160, 160, 174), 1)
    textg(185, 990, 'MASA', 11, (130, 30, 30), 'mm', 0); textg(185, 1006, 'FREIGHT', 8, (130, 30, 30), 'mm', 0)
    for (wx, wy) in ((134, 980), (236, 980), (134, 1060), (236, 1060)): rectg((wx - 3, wy - 8, wx + 3, wy + 8), (20, 20, 24))
    # van (E lane)
    shadow((352, 650, 446, 772), (6, 8), 150, 5, 8); inkrect((352, 650, 446, 772), (112, 122, 152), 2, 9)
    inkrect((358, 658, 440, 690), (54, 74, 104), 1.2, 4); rectg((362, 700, 436, 764), (128, 138, 168), None, 0, 6); lineg([(399, 700), (399, 764)], (90, 98, 124), 1.2)
    # stalled pickup with tarp
    shadow((140, 322, 228, 424), (6, 8), 150, 5, 7); inkrect((140, 322, 228, 424), (98, 112, 92), 2, 7); inkrect((146, 360, 222, 418), (66, 86, 128), 1.2, 3)
    for k in range(4): lineg([(146, 366 + k * 14), (222, 370 + k * 14)], (50, 70, 110), 1.2)
    inkrect((150, 328, 218, 352), (60, 76, 98), 1.2, 3)
    # parked scooters (R4 is fixing one)
    for (sx, sy, col) in ((412, 262, (90, 120, 160)), (440, 262, (196, 50, 50))):
        shadow((sx - 8, sy - 22, sx + 8, sy + 22), (3, 4), 120, 2, 5); bike_top(sx, sy, col)
    rectg((396, 284, 414, 292), (90, 90, 96), INK, 1, 2)
    # lamp poles + heads
    for lx, ly in LAMPS:
        dx = 14 if lx < 300 else -14
        lineg([(lx - dx * 0.4, ly + 4), (lx + dx, ly - 6)], (70, 72, 82), 3)
        lamphead(lx + dx, ly - 6, (255, 238, 190) if not red else (255, 180, 180), (255, 190, 100) if not red else (255, 60, 60), 5)
        if red: glowg(150 if lx < 300 else 450, ly + 6, 90, (255, 40, 50), 70)
    # rain: fine streaks
    for i in range(700):
        x = R.uniform(0, W_); y = R.uniform(0, H_); linea([(x, y), (x - 2, y + 9)], (180, 200, 230), 38, 0.8)
    WAVE = []
    if red:
        # the takeover: Nails' red cloth on every truss beam + lanterns along both rails
        for y in (1240, 900, 560, 220):
            for x in (200, 400): banner(x, y + 8, 60, 40); WAVE.append([x - 34, y, 68, 52])
        for y in range(300, 1460, 160):
            for x in (112, 488): lantern(x, y, (230, 40, 50), 7); WAVE.append([x - 22, y - 22, 44, 44])
        for lx, ly in LAMPS: WAVE.append([lx - 50, ly - 40, 100, 100])
    vignette(90)
    return WAVE
if __name__ == '__main__':
    out = sys.argv[1]
    paint(False); save(out + '/bridge_night.webp')
    wv = paint(True); save(out + '/bridge_red.webp')
    dump_meta(out + '/bridge_meta.json', {'wave': wv})
    print('bridge ok', len(wv))
