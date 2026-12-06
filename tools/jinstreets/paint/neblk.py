# North-East Blocks (Camera Rounds): street map 600 x 1400, night + taken-red. Code-painted, PIL only. Geometry mirrors streets.js NEBLK.
from jlib import *
W_, H_ = 600, 1400
LAMPS = [(300, 1320), (170, 1000), (440, 840), (170, 600), (300, 260)]
CAMS = [(468, 1190, 'E'), (142, 850, 'W'), (468, 640, 'E'), (300, 152, 'N')]
def paint(red):
    init(W_, H_, (14, 16, 22)); tiles((140, 150, 470, H_), (84, 84, 90), 30, 5)
    # west: Izakaya Tanuki (red lanterns + noren), a ramen counter, a closed office
    shopfront((0, 150, 140, 380), (70, 66, 76), (90, 100, 140), None, side='W', shutter=True)
    shopfront((0, 380, 140, 720), (96, 70, 56), (190, 50, 40), '\u5c45\u9152\u5c4b \u305f\u306c\u304d', side='W', lit=True, noren=(40, 60, 120))
    for y in (410, 470, 650, 700): lantern(146, y, (230, 70, 50), 7)
    shopfront((0, 720, 140, 1100), (74, 70, 66), (200, 150, 60), '\u30e9\u30fc\u30e1\u30f3', side='W', lit=True, noren=(180, 40, 40))
    shopfront((0, 1100, 140, H_), (62, 64, 72), (80, 90, 110), None, side='W', shutter=True)
    bench((146, 860, 166, 900)); planter((146, 1226, 170, 1274))
    # east: Hotel Chuo's brass front with the glass doors, a drink machine
    shopfront((470, 150, 600, 700), (70, 70, 80), (120, 120, 150), None, side='E', lit=True)
    vending((460, 730, 470, 790), (60, 110, 190))
    inkrect((470, 820, 600, 1260), (110, 92, 70), 2.4, 3)
    for y in range(850, 1240, 40): inkrect((478, y, 492, y + 30), (150, 190, 220), 1.2, 1)
    inkrect((470, 990, 490, 1090), (200, 176, 120), 1.6, 2); glowg(470, 1040, 110, (255, 230, 180), 60)
    vtext(560, 880, 'HOTEL CHUO', 13, (232, 200, 120)); shopfront((470, 1260, 600, H_), (64, 60, 66), (90, 90, 120), None, side='E', shutter=True)
    # top: the office block with the rooftop camera
    rectg((0, 0, W_, 150), (32, 34, 42)); inkrect((50, 20, 550, 140), (62, 64, 76), 2.4, 3)
    for x in range(70, 540, 40): inkrect((x, 40, x + 28, 70), (255, 214, 150) if (x // 40) % 2 else (50, 56, 70), 1, 1)
    for (cx, cy, sd) in CAMS: camera_mount(cx, cy, sd)
    # taxi at the hotel kerb (scenery only, not in the walk area)
    for lx, ly in LAMPS: lampost(lx, ly, red)
    WAVE = []
    if red:
        banner(300, 166, 86, 52); WAVE.append([254, 156, 94, 68])
        for y in (410, 470, 650, 700): lantern(146, y, (255, 40, 50), 8); WAVE.append([130, y - 18, 32, 36])
        for lx, ly in LAMPS: WAVE.append([lx - 40, ly - 48, 80, 80])
    vignette(90)
    return WAVE
def bt():
    rectg((0, 0, 720, 330), (40, 34, 36))
    inkrect((20, 60, 340, 330), (96, 70, 56), 3, 3); [lantern(60 + j * 70, 120, (230, 70, 50), 14) for j in range(4)]; textg(180, 220, '\u305f\u306c\u304d', 40, (250, 230, 200), 'mm', 2)
    inkrect((380, 40, 700, 330), (110, 92, 70), 3, 3); textg(540, 90, 'HOTEL CHUO', 30, (232, 200, 120), 'mm', 2); [inkrect((400 + j * 50, 150, 436 + j * 50, 320), (150, 190, 220), 2, 2) for j in range(6)]
    glowg(540, 300, 200, (255, 230, 180), 50)
if __name__ == '__main__':
    out = sys.argv[1]; run('neblk', paint, out); bt_base(out + '/neblk_bt.webp', (18, 18, 26), (84, 84, 90), bt)
