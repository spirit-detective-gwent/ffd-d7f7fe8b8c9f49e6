# The West Wall (Wet Paint): street map 600 x 1500, night + taken-red. Code-painted, PIL only. Geometry mirrors streets.js WALLST.
from glib import *
W_, H_ = 600, 1500
LAMPS = [(300, 1380), (420, 1100), (300, 820), (420, 540), (300, 300)]
TAGS = [1200, 960, 720]
def tag(x, y, col, R):
    for k in range(5): ella(x + R.uniform(-18, 18), y + R.uniform(-30, 30), R.uniform(8, 18), R.uniform(4, 10), col, 150, 3)
    lineg([(x - 14, y - 20), (x + 6, y - 6), (x - 10, y + 10), (x + 12, y + 24)], clr(col, 40), 3)
def paint(red):
    R = random.Random(11); init(W_, H_, (20, 18, 22)); tarmac((0, 0, W_, H_), (52, 50, 56), 6000, 13)
    rectg((130, 220, 500, H_), (60, 58, 64)); noise((130, 220, 500, H_), 2500, [(68, 66, 72), (50, 48, 54)], (1, 2.4), 3)
    for i in range(0, H_, 40): alphag((140, i, 500, i + 18), (120, 140, 170), 14)
    # the brick wall down the west edge
    rectg((0, 220, 130, H_), (120, 62, 50))
    for y in range(220, H_, 12):
        lineg([(0, y), (130, y)], (90, 46, 38), 1)
        for x in range((y // 12 % 2) * 14, 130, 28): lineg([(x, y), (x, y + 12)], (90, 46, 38), 1)
    lineg([(130, 220), (130, H_)], INK, 2)
    for y in range(260, H_ - 40, 70): tag(R.uniform(30, 100), y, R.choice([(240, 90, 170), (90, 150, 240), (250, 120, 200)]), R)
    for ty in TAGS: tag(100, ty, (255, 80, 180), R); inkrect((140, ty + 18, 150, ty + 30), (220, 220, 230), 1, 2)
    # the east edge: shuttered station-side fronts
    rectg((500, 220, 600, H_), (66, 60, 64))
    for y in range(240, H_, 140): inkrect((506, y, 594, y + 120), (78, 72, 76), 1.6, 2)
    # the elevated rail across the north, its pillars
    rectg((0, 0, W_, 220), (28, 26, 34)); rectg((0, 90, W_, 150), (90, 92, 100)); lineg([(0, 96), (W_, 96)], (150, 150, 160), 2); lineg([(0, 144), (W_, 144)], (150, 150, 160), 2)
    for x in range(0, W_, 30): lineg([(x, 100), (x, 140)], (70, 70, 78), 2)
    for px in (236, 436): shadow((px - 16, 300, px + 16, 336), (4, 8), 140, 4, 3); inkrect((px - 16, 220, px + 16, 336), (110, 110, 118), 2, 2)
    alphag((130, 220, 500, 380), (0, 0, 0), 70)
    # cover: bench, tarp, scooter row
    bench((290, 1080, 370, 1096)); inkrect((410, 840, 470, 868), (60, 90, 140), 1.6, 4); lineg([(414, 846), (466, 862)], (40, 70, 110), 1.4)
    for i in range(4): bike_top(475, 1200 + i * 34, [(200, 60, 60), (60, 120, 200), (220, 200, 60), (80, 80, 90)][i])
    inkrect((464, 1414, 476, 1426), (180, 190, 200), 1, 2)
    for lx, ly in LAMPS: lampost(lx, ly, red)
    WAVE = []
    if red:
        banner(70, 960, 50, 120); WAVE.append([40, 940, 70, 150])
        for x in range(60, W_, 120): lantern(x, 156, (230, 40, 50), 6); WAVE.append([x - 16, 136, 32, 36])
        for lx, ly in LAMPS: WAVE.append([lx - 40, ly - 48, 80, 80])
    vignette(90)
    return WAVE
def bt():
    R = random.Random(4)
    rectg((0, 0, 720, 330), (120, 62, 50))
    for y in range(0, 330, 14):
        lineg([(0, y), (720, y)], (90, 46, 38), 2)
        for x in range((y // 14 % 2) * 20, 720, 40): lineg([(x, y), (x, y + 14)], (90, 46, 38), 2)
    for x in range(60, 720, 130): tag(x, 170, R.choice([(240, 90, 170), (90, 150, 240)]), R)
    rectg((0, 0, 720, 60), (60, 62, 70))
if __name__ == '__main__':
    out = sys.argv[1]; run('wall', paint, out); bt_base(out + '/wall_bt.webp', (20, 18, 24), (58, 56, 62), bt)
