# Minato-so Alley: the street map (night + taken-red) for masastreets. Code-painted, PIL only.
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__))
from mlib import *
W_, H_ = 600, 1800
LAMPS = [(300, 1690), (300, 1180), (300, 890), (300, 560)]
GREEN = (120, 255, 170); PINK = (255, 90, 190); AMBER = (255, 196, 110)
def window(x, y, w, h, lit, R):
    if lit: rectg((x, y, x + w, y + h), R.choice([(255, 206, 128), (255, 190, 110), (250, 214, 150)]), INK, 1, 1); glowg(x + w / 2, y + h / 2, w * 1.4, AMBER, 46)
    else: rectg((x, y, x + w, y + h), (40, 40, 60), INK, 1, 1)
def building(x0, x1, y0, y1, face, R):
    # roof (top view): dark tiles in rows, a ridge, a few vents / AC units
    rectg((x0, y0, x1, y1), (52, 40, 40))
    for y in range(int(y0), int(y1), 14): lineg([(x0, y), (x1, y)], (40, 30, 32), 2)
    for y in range(int(y0), int(y1), 14):
        for x in range(int(x0) + (0 if (y // 14) % 2 else 9), int(x1), 18): lineg([(x, y), (x, y + 14)], (44, 34, 36), 1)
    rx = (x0 + x1) / 2 - 10; lineg([(rx, y0), (rx, y1)], (70, 54, 50), 4)
    for k in range(int((y1 - y0) / 260)):
        ay = y0 + 80 + k * 260 + R.uniform(-30, 30); ax = x0 + 20 + R.uniform(0, max(1, x1 - x0 - 70))
        shadow((ax, ay, ax + 40, ay + 30), (3, 4), 110, 2, 3); inkrect((ax, ay, ax + 40, ay + 30), (150, 150, 140), 1.4, 3); ellg(ax + 20, ay + 15, 10, 10, (90, 90, 90), INK, 1)
    # the facade edge facing the alley: a strip of lit windows
    fx0, fx1 = (x1 - 22, x1) if face > 0 else (x0, x0 + 22)
    rectg((fx0, y0, fx1, y1), (92, 66, 50)); lineg([(fx0 if face > 0 else fx1, y0), (fx0 if face > 0 else fx1, y1)], INK, 1.6)
    for y in range(int(y0) + 20, int(y1) - 20, 54): window(fx0 + 5, y, 12, 26, R.random() < 0.62, R)
def balcony(x0, x1, y0, y1, rail_x, R, red):
    rectg((x0, y0, x1, y1), (118, 86, 58))
    for y in range(int(y0), int(y1), 7): lineg([(x0, y), (x1, y)], (98, 70, 48), 1)
    for y in range(int(y0), int(y1), 150): lineg([(x0, y), (x1, y)], (60, 44, 34), 3)  # unit dividers
    lineg([(rail_x, y0), (rail_x, y1)], (70, 70, 80), 3)
    for y in range(int(y0), int(y1), 12): ellg(rail_x, y, 1.6, 1.6, (120, 120, 130))
    # futons, plant pots, a bike, an AC unit
    for y in range(int(y0) + 30, int(y1) - 40, 150):
        k = (y // 150) % 4; cx = (x0 + x1) / 2
        if k == 0: inkrect((cx - 10, y, cx + 10, y + 46), R.choice([(214, 200, 230), (230, 210, 170), (180, 210, 230)]), 1.2, 4); lineg([(cx - 10, y + 23), (cx + 10, y + 23)], (150, 140, 160), 1)
        elif k == 1:
            for j in range(3): ellg(cx - 6 + j * 6, y + 10 + j * 14, 6, 6, (70, 120, 60), INK, 1); ellg(cx - 6 + j * 6, y + 10 + j * 14, 3, 3, (110, 160, 80))
        elif k == 2: inkrect((cx - 11, y + 4, cx + 11, y + 26), (170, 170, 160), 1.2, 3); ellg(cx, y + 15, 7, 7, (100, 100, 100), INK, 1)
        else: inkrect((cx - 8, y + 2, cx + 8, y + 18), (110, 74, 60), 1, 2); inkrect((cx - 8, y + 24, cx + 8, y + 40), (110, 74, 60), 1, 2)
def stairwell(b, R, red):
    x0, y0, x1, y1 = b
    glowg((x0 + x1) / 2, (y0 + y1) / 2, 54, (255, 80, 80) if red else GREEN, 70)
    inkrect(b, (40, 70, 60), 2, 3)
    n = 6
    for k in range(n): t = k / n; rectg((x0 + 3, y0 + 3 + t * (y1 - y0 - 6), x1 - 3, y0 + 3 + (t + 0.12) * (y1 - y0 - 6)), (150, 210, 180) if not red else (230, 150, 150))
    rectg(((x0 + x1) / 2 - 6, y0 - 4, (x0 + x1) / 2 + 6, y0), (220, 255, 230) if not red else (255, 200, 200), INK, 1)
def paint(red):
    R = random.Random(9); init(W_, H_, (20, 16, 22))
    # alley floor: wet cobbles + a central gutter
    rectg((150, 0, 450, H_), (58, 52, 50)); rectg((194, 200, 470, 360), (58, 52, 50))
    for y in range(200, H_, 12):
        off = 0 if (y // 12) % 2 else 7
        for x in range(194 + off, 470, 15): rectg((x, y, x + 13, y + 10), R.choice([(66, 60, 58), (62, 56, 54), (72, 64, 60), (56, 52, 52)]), (44, 40, 40), 0.8, 2)
    rectg((294, 200, 306, H_), (34, 32, 36)); 
    for y in range(206, H_, 10): lineg([(296, y), (304, y)], (60, 60, 66), 1)
    for (px, py, rx, ry) in ((250, 1650, 34, 9), (360, 1400, 30, 8), (240, 1100, 34, 9), (350, 760, 28, 7), (240, 470, 30, 8), (380, 1760, 26, 7)):
        ella(px, py, rx, ry, (24, 22, 34), 170, 1); ella(px - rx * 0.3, py - 1, rx * 0.5, ry * 0.35, (255, 200, 120), 64, 1)
    for lx, ly in LAMPS:
        r0 = {1690: 90, 1180: 70, 890: 80, 560: 70}[ly]; glowg(lx, ly, r0 * 1.25, (255, 170, 80), 120); glowg(lx, ly, r0 * 0.75, (255, 214, 150), 110); ella(lx, ly, r0 * 0.7, r0 * 0.5, (255, 200, 130), 34, 8)
    # buildings and balconies
    building(0, 150, 0, H_, 1, R); building(450, 600, 360, H_, -1, R); building(470, 600, 0, 360, -1, R)
    balcony(150, 194, 200, H_, 194, R, red); balcony(406, 450, 360, H_, 406, R, red)
    # north wall + the narrow lane the scout's bike uses (chained for walkers)
    rectg((0, 0, 600, 200), (34, 28, 34)); 
    for y in range(0, 200, 16):
        for x in range(0 + (0 if (y // 16) % 2 else 12), 600, 24): rectg((x, y, x + 22, y + 14), (54, 44, 48), (30, 24, 28), 1)
    rectg((420, 0, 470, 200), (50, 46, 46)); lineg([(420, 0), (420, 200)], INK, 1.6); lineg([(470, 0), (470, 200)], INK, 1.6)
    for x in range(422, 470, 8): ellg(x, 196, 3, 2, (170, 170, 170), INK, 0.8)
    inkrect((418, 190, 424, 206), (200, 60, 60), 1); inkrect((466, 190, 472, 206), (200, 60, 60), 1)
    # stairwells (green fluorescent)
    for b in ((150, 1446, 194, 1494), (406, 1040, 450, 1088), (450, 212, 476, 262)): stairwell(b, R, red)
    # the footbridge over the courtyard (upper level)
    shadow((194, 868, 406, 892), (6, 10), 110, 5, 2); inkrect((194, 868, 406, 892), (126, 92, 62), 1.6)
    for x in range(198, 406, 9): lineg([(x, 869), (x, 891)], (100, 72, 50), 1)
    lineg([(194, 868), (406, 868)], (80, 80, 90), 2); lineg([(194, 892), (406, 892)], (80, 80, 90), 2)
    # props
    # vending machines (S, glowing)
    for k, col in enumerate(((210, 60, 60), (60, 120, 210))):
        b = (372, 1500 + k * 23, 404, 1523 + k * 23); shadow(b, (4, 5), 120, 3, 3); inkrect(b, col, 1.6, 2); rectg((376, b[1] + 4, 398, b[1] + 14), (230, 240, 250))
        for j in range(4): ellg(379 + j * 6, b[1] + 18, 1.5, 1.5, (255, 240, 120))
    glowg(388, 1523, 46, (200, 230, 255), 56)
    # bike rack
    shadow((352, 1208, 404, 1250), (3, 5), 100, 3, 3); lineg([(354, 1212), (402, 1212)], (140, 140, 150), 2); lineg([(354, 1246), (402, 1246)], (140, 140, 150), 2)
    for j, col in enumerate(((60, 140, 90), (180, 160, 60), (90, 90, 150))): bike_top(364 + j * 16, 1229, col, 1.57)
    # recycling bins
    for j, col in enumerate(((60, 120, 200), (60, 160, 90), (220, 180, 60))):
        b = (198 + j * 21, 812, 218 + j * 21, 842); shadow(b, (3, 4), 110, 2, 3); inkrect(b, col, 1.4, 3); lineg([(b[0] + 3, 818), (b[2] - 3, 818)], clr(col, -40), 1.4)
    # the little Inari shrine
    shadow((280, 606, 320, 656), (4, 5), 120, 3, 3); inkrect((280, 606, 320, 656), (120, 100, 80), 1.6, 3); inkrect((286, 610, 314, 632), (200, 60, 50), 1.2, 2)
    lineg([(278, 660), (322, 660)], (210, 50, 40), 3); lineg([(284, 656), (284, 668)], (210, 50, 40), 2.4); lineg([(316, 656), (316, 668)], (210, 50, 40), 2.4)
    ellg(292, 646, 4, 4, (240, 240, 230), INK, 0.8); ellg(308, 646, 4, 4, (240, 240, 230), INK, 0.8); glowg(300, 640, 26, (255, 170, 90), 60)
    # north bikes
    for j, col in enumerate(((150, 60, 60), (70, 70, 80), (60, 110, 150))): bike_top(340 + j * 20, 519, col, 0.2 * j)
    # dumpster
    shadow((198, 366, 250, 402), (4, 6), 130, 3, 3); inkrect((198, 366, 250, 402), (52, 92, 70), 1.8, 3); lineg([(224, 366), (224, 402)], (36, 64, 50), 1.4)
    # the doorway recess (hide) on the W side
    alphag((194, 1684, 230, 1716), (0, 0, 0), 120, 3); inkrect((196, 1688, 206, 1712), (90, 64, 44), 1, 1)
    # pink neon sign on the E wall
    for t, ch in enumerate('\u30df\u30ca\u30c8\u8358'):
        glowg(438, 1580 + t * 30, 22, (255, 40, 60) if red else PINK, 70); textg(438, 1580 + t * 30, ch, 20, (255, 210, 235), 'mm', 2, (120, 20, 80))
    # washing lines (overhead: thin lines with a few small items, not cover)
    for (ly, xa, xb) in ((1300, 194, 406), (990, 194, 406), (750, 194, 406), (420, 194, 406)):
        lineg([(xa, ly), (xb, ly + 6)], (200, 200, 200), 1)
        for j in range(5):
            x = xa + 30 + j * 36 + R.uniform(-6, 6); y = ly + (x - xa) / (xb - xa) * 6
            rectg((x - 5, y, x + 5, y + 12), R.choice([(230, 230, 236), (210, 120, 120), (120, 160, 210), (230, 210, 150)]), INK, 0.8, 1)
    # overhead lamps on wires
    for lx, ly in LAMPS:
        lineg([(150, ly - 30), (450, ly - 24)], (30, 30, 34), 1)
        lamphead(lx, ly - 27, (255, 238, 190) if not red else (255, 180, 180), (255, 190, 100) if not red else (255, 60, 60), 6)
        if red: glowg(lx, ly, 90, (255, 40, 50), 66)
    for i in range(500):
        x = R.uniform(0, W_); y = R.uniform(0, H_); linea([(x, y), (x - 2, y + 9)], (190, 200, 230), 32, 0.8)
    WAVE = []
    if red:
        # the takeover: banner from the first balcony + red lanterns along both balconies and the washing lines
        banner(300, 1512, 70, 44); WAVE.append([262, 1500, 76, 56])
        for y in range(420, 1720, 150):
            for x in (194, 406): lantern(x, y, (230, 40, 50), 7); WAVE.append([x - 22, y - 22, 44, 44])
        for ly in (1300, 990, 750, 420):
            for x in (250, 350): lantern(x, ly + 4, (240, 50, 60), 6); WAVE.append([x - 20, ly - 16, 40, 40])
        for lx, ly in LAMPS: WAVE.append([lx - 50, ly - 50, 100, 100])
    vignette(90)
    return WAVE
if __name__ == '__main__':
    out = sys.argv[1]
    paint(False); save(out + '/minato_night.webp')
    wv = paint(True); save(out + '/minato_red.webp')
    dump_meta(out + '/minato_meta.json', {'wave': wv})
    print('minato ok', len(wv))
