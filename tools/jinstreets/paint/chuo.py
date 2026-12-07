# Chuo-dōri (Rush Hour): street map 600 x 1600, night + taken-red. Code-painted, PIL only. Geometry mirrors streets.js CHUO.
from jlib import *
W_, H_ = 600, 1600
LAMPS = [(228, 1500), (228, 1140), (228, 800), (228, 420), (472, 1340), (472, 980), (472, 620), (472, 260)]
def paint(red):
    init(W_, H_, (16, 16, 22)); tarmac((240, 0, 460, H_), (46, 46, 52), 9000, 7)
    tiles((120, 140, 240, H_), (82, 80, 84), 26, 3); tiles((460, 140, 560, H_), (80, 78, 82), 26, 4)
    curb(240, 140, H_); curb(460, 140, H_)
    # lane paint: edge lines, the double yellow centre, dashed lane dividers, arrows
    for x in (250, 450): rectg((x - 1, 140, x + 1, H_), (196, 196, 190))
    rectg((347, 140, 349, H_), (230, 190, 60)); rectg((351, 140, 353, H_), (230, 190, 60))
    for y in range(160, H_, 70): rectg((299, y, 301, y + 34), (200, 200, 196)); rectg((399, y, 401, y + 34), (200, 200, 196))
    for (x, y, up) in ((298, 900, 0), (402, 1060, 1), (298, 300, 0), (402, 420, 1)):
        d = -1 if up else 1; polyg([(x - 7, y), (x + 7, y), (x + 7, y + d * 22), (x + 13, y + d * 22), (x, y + d * 36), (x - 13, y + d * 22), (x - 7, y + d * 22)], (190, 190, 186))
    zebra((240, 1250, 460, 1310), 9, True); zebra((240, 560, 460, 620), 9, True)
    for x in (244, 456):
        for (y0, y1) in ((1250, 1310), (560, 620)): rectg((x - 2, y0, x + 2, y1), (214, 212, 204))
    # the west shopfronts (facing the sidewalk) and the thin east frontage
    shopfront((0, 140, 120, 420), (70, 74, 90), (40, 160, 90), '\u30b3\u30f3\u30d3\u30cb', side='W', lit=True)
    shopfront((0, 420, 120, 690), (92, 70, 62), (180, 40, 40), '\u5c45\u9152\u5c4b', side='W', lit=True, noren=(150, 40, 40))
    shopfront((0, 690, 120, 930), (78, 80, 74), (60, 130, 160), '\u85ac', side='W', lit=True)
    shopfront((0, 1000, 120, 1380), (88, 80, 92), (200, 160, 60), '\u767e\u8ca8\u5e97', side='W', lit=True)
    shopfront((0, 1480, 120, H_), (70, 66, 70), (90, 90, 130), '\u672c', side='W', shutter=True)
    rectg((0, 930, 120, 1000), (40, 36, 44)); rectg((0, 1380, 120, 1480), (36, 34, 40))
    for (y0, y1, col) in ((140, 520, (74, 70, 84)), (520, 980, (82, 74, 70)), (980, 1420, (70, 76, 84)), (1420, H_, (78, 72, 78))):
        inkrect((560, y0, 600, y1), col, 2, 0)
        for y in range(int(y0) + 16, int(y1), 40): inkrect((566, y, 594, y + 22), (255, 214, 150) if (y // 40) % 3 else (50, 56, 70), 1.2, 1)
    # top: the cross street and the big store front
    rectg((0, 0, W_, 140), (34, 30, 38)); inkrect((60, 16, 540, 120), (96, 84, 76), 2.4, 3)
    for x in range(80, 530, 44): inkrect((x, 64, x + 34, 116), (255, 222, 170), 1.2, 1)
    inkrect((170, 24, 430, 56), (36, 30, 40), 2, 4); textg(300, 40, 'KITSUNE DEPT.  \u30ad\u30c4\u30cd\u767e\u8ca8\u5e97', 11, (255, 226, 160), 'mm', 0); glowg(300, 130, 200, (255, 200, 140), 60)
    # props: bus shelter (hide), kiosk (hide), drink machine (hide), planter (hide), trees in sidewalk pits
    inkrect((120, 1388, 142, 1478), (60, 70, 80), 1.6, 2); alphag((142, 1388, 210, 1478), (160, 200, 230), 46); lineg([(142, 1388), (210, 1388)], (170, 180, 190), 3); lineg([(142, 1478), (210, 1478)], (170, 180, 190), 2)
    inkrect((126, 1400, 138, 1466), (240, 240, 230), 1, 1); textg(132, 1433, 'BUS', 5, (40, 120, 90), 'mm', 0)
    inkrect((120, 940, 146, 996), (180, 140, 60), 1.6, 2); inkrect((123, 946, 143, 966), (230, 220, 190), 1, 1)
    vending((544, 976, 560, 1024), (60, 110, 190)); planter((544, 400, 560, 440))
    for (tx, ty) in ((228, 620), (228, 1300), (472, 440), (472, 1160)):
        ellg(tx, ty, 10, 6, (30, 26, 24), INK, 1); ellg(tx, ty - 8, 22, 18, (42, 92, 58), INK, 1.4); ellg(tx - 6, ty - 12, 10, 8, (60, 120, 74))
    for lx, ly in LAMPS: lampost(lx, ly, red)
    WAVE = []
    if red:
        banner(350, 1206, 120, 40); WAVE.append([286, 1196, 128, 54])
        for lx, ly in LAMPS: lantern(lx, ly - 22, (230, 40, 50), 6); WAVE.append([lx - 40, ly - 48, 80, 80])
    vignette(90)
    return WAVE
def bt():
    rectg((0, 0, 720, 330), (40, 36, 46))
    for x in range(0, 720, 120): inkrect((x + 6, 60, x + 114, 330), (80, 74, 84), 3, 2); [inkrect((x + 18 + j * 32, 110, x + 42 + j * 32, 150), (255, 214, 150), 1.6, 1) for j in range(3)]
    inkrect((40, 230, 420, 330), (47, 122, 90), 3, 14); [inkrect((60 + j * 60, 246, 100 + j * 60, 286), (170, 210, 230), 2, 3) for j in range(6)]
    textg(560, 100, '\u4e2d\u592e\u901a\u308a', 34, (255, 226, 160), 'mm', 2); glowg(560, 300, 200, (255, 200, 140), 60)
    for i in range(7): rectg((60 + i * 92, 820, 120 + i * 92, 880), (210, 208, 200))
if __name__ == '__main__':
    out = sys.argv[1]; run('chuo', paint, out); bt_base(out + '/chuo_bt.webp', (20, 18, 26), (58, 58, 64), bt)
