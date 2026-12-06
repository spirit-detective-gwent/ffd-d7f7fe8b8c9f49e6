# South Quay: the street map (night + taken-red) for masastreets. Code-painted, PIL only.
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__))
from mlib import *
W_, H_ = 600, 1800
LAMPS = [(250, 1760), (170, 1380), (360, 1480), (220, 1180), (470, 1250), (150, 860), (360, 760), (230, 520), (330, 260)]
CONT = [((410, 1120, 470, 1230), (150, 70, 50)), ((500, 1060, 566, 1230), (40, 120, 120)), ((276, 1080, 336, 1180), (190, 150, 50)), ((410, 780, 470, 940), (80, 90, 110)), ((500, 780, 566, 980), (50, 80, 150)), ((276, 800, 336, 900), (150, 70, 50))]
def container(b, col):
    shadow(b, (6, 8), 140, 5, 2); inkrect(b, col, 2, 2)
    x0, y0, x1, y1 = b
    if (y1 - y0) > (x1 - x0):
        for y in range(int(y0) + 6, int(y1) - 4, 7): lineg([(x0 + 3, y), (x1 - 3, y)], clr(col, -26), 1.4)
    rectg((x0 + 4, y0 + 4, x1 - 4, y0 + 12), clr(col, 24)); textg((x0 + x1) / 2, (y0 + y1) / 2, 'MASA', 9, clr(col, 70), 'mm', 0)
def paint(red):
    R = random.Random(13); init(W_, H_, (8, 22, 30))
    # harbour water
    for i in range(24): rectg((i * 5, 0, i * 5 + 6, H_), mix((6, 20, 28), (14, 40, 48), i / 24.0))
    for i in range(300):
        x = R.uniform(2, 104); y = R.uniform(0, H_); lineg([(x, y), (x + R.uniform(6, 16), y)], R.choice([(30, 70, 80), (24, 56, 66), (50, 96, 104)]), 1)
    # flower boat (pink lanterns)
    shadow((22, 1290, 104, 1590), (4, 6), 120, 4, 30); inkrect((22, 1290, 104, 1590), (92, 50, 46), 2, 34); inkrect((36, 1340, 90, 1540), (150, 96, 70), 1.4, 6)
    for y in range(1350, 1540, 18): lineg([(36, y), (90, y)], (120, 76, 56), 1)
    for y in range(1320, 1580, 34):
        for x in (28, 98): glowg(x, y, 16, (255, 40, 50) if red else (255, 120, 190), 80); ellg(x, y, 5, 6, (255, 70, 80) if red else (255, 160, 210), INK, 1)
    # quay edge + deck
    rectg((116, 0, 600, H_), (66, 72, 74)); rectg((116, 0, 128, H_), (110, 106, 96)); lineg([(128, 0), (128, H_)], INK, 1.4)
    noise((128, 0, 600, H_), 5000, [(72, 78, 80), (58, 64, 66), (80, 86, 86)], (1, 2.4), 3)
    for y in range(0, H_, 60): lineg([(128, y), (600, y)], (58, 64, 66), 0.8)
    for y in range(160, H_, 220): ellg(122, y, 6, 6, (40, 40, 44), INK, 1.2)
    for lx, ly in LAMPS: glowg(lx, ly, 78, (255, 170, 80), 110); glowg(lx, ly, 44, (255, 210, 150), 96)
    # north gate to the approach + wall
    rectg((0, 0, 600, 150), (36, 40, 46)); 
    for y in range(0, 150, 15):
        for x in range((0 if (y // 15) % 2 else 11), 600, 22): rectg((x, y, x + 20, y + 13), (52, 56, 62), (32, 36, 40), 1)
    inkrect((260, 112, 340, 150), (90, 96, 100), 2); 
    for x in range(264, 340, 8): lineg([(x, 114), (x, 148)], (150, 156, 160), 1.2)
    # Funayado (dark, empty)
    shadow((128, 1286, 248, 1476), (6, 8), 140, 5, 4); inkrect((128, 1286, 248, 1476), (60, 44, 40), 2, 4)
    for y in range(1292, 1470, 12): lineg([(132, y), (244, y)], (50, 36, 34), 2)
    lineg([(188, 1286), (188, 1476)], (80, 60, 52), 4); inkrect((150, 1310, 176, 1336), (24, 24, 32), 1.2, 1); textg(188, 1460, '\u8239\u5bbf', 12, (120, 100, 90), 'mm', 0)
    # fish stalls + ice box + crates
    for b in ((318, 1545, 362, 1575), (378, 1545, 422, 1575), (318, 1645, 362, 1675)):
        shadow(b, (3, 5), 120, 3, 3); inkrect(b, (90, 120, 150), 1.6, 3)
        for k in range(4): rectg((b[0] + 4, b[1] + 4 + k * 6, b[2] - 4, b[1] + 8 + k * 6), (200, 210, 220) if k % 2 else (170, 190, 205))
    inkrect((282, 1588, 312, 1612), (220, 230, 236), 1.4, 3); lineg([(282, 1598), (312, 1598)], (170, 180, 190), 1)
    for b in ((198, 1704, 228, 1734), (228, 1704, 258, 1734), (198, 1734, 228, 1764), (228, 1734, 258, 1764)): pallet_stack(b)
    # containers + crane gantry (overhead, legs only are solid)
    for b, col in CONT: container(b, col)
    for b in ((120, 990, 144, 1032), (566, 990, 590, 1032)): inkrect(b, (210, 160, 40), 1.6, 2)
    alphag((144, 996, 566, 1026), (0, 0, 0), 60); inkrect((120, 1000, 590, 1022), (220, 170, 50), 1.6, 1)
    for x in range(126, 590, 14): lineg([(x, 1001), (x + 14, 1021)], (170, 130, 40), 1.4)
    glowg(330, 1010, 16, (255, 60, 50), 90); ellg(330, 1010, 4, 4, (255, 90, 80), INK, 1)
    # Sada's garage: shutter up, light spilling south
    shadow((250, 470, 560, 720), (6, 8), 150, 5, 3); inkrect((250, 470, 560, 720), (70, 70, 80), 2, 3)
    for y in range(478, 714, 14): lineg([(256, y), (554, y)], (60, 60, 70), 2)
    inkrect((330, 700, 480, 720), (230, 220, 190), 1.4); glowg(405, 740, 90, (255, 230, 170), 90)
    textg(405, 600, '\u4f50\u7530\u30e2\u30fc\u30bf\u30fc\u30b9', 13, (180, 180, 190), 'mm', 0)
    # courier booth (dark)
    inkrect((126, 600, 172, 650), (110, 90, 70), 1.6, 2); inkrect((132, 606, 166, 624), (30, 34, 44), 1, 1)
    # the two Rider bikes across the garage lane (roadblock)
    for x, col in ((290, (196, 50, 50)), (360, (60, 60, 70))):
        shadow((x - 26, 432, x + 26, 448), (3, 4), 110, 2, 4)
        rectg((x - 26, 436, x - 14, 444), (30, 30, 36), INK, 1, 2); rectg((x + 14, 436, x + 26, 444), (30, 30, 36), INK, 1, 2); rectg((x - 16, 432, x + 16, 448), col, INK, 1.4, 6)
    # bollards + ropes
    for y in (1240, 1620, 380, 820):
        ellg(136, y, 7, 7, (40, 40, 44), INK, 1.2); linea([(136, y), (108, y + 30)], (200, 190, 160), 200, 1.6)
    # lamp poles
    for lx, ly in LAMPS:
        lamphead(lx, ly - 8, (255, 238, 190) if not red else (255, 180, 180), (255, 190, 100) if not red else (255, 60, 60), 5)
        if red: glowg(lx, ly, 70, (255, 40, 50), 70)
    WAVE = []
    if red:
        banner(330, 1036, 70, 44); WAVE.append([292, 1024, 76, 56])
        for y in range(1320, 1580, 34):
            for x in (28, 98): WAVE.append([x - 18, y - 18, 36, 36])
        for y in range(300, 1720, 200): lantern(588, y, (230, 40, 50), 7); WAVE.append([566, y - 22, 44, 44])
        for lx, ly in LAMPS: WAVE.append([lx - 40, ly - 40, 80, 80])
    vignette(90)
    return WAVE
if __name__ == '__main__':
    out = sys.argv[1]
    paint(False); save(out + '/quay_night.webp')
    wv = paint(True); save(out + '/quay_red.webp')
    dump_meta(out + '/quay_meta.json', {'wave': wv})
    print('quay ok', len(wv))
