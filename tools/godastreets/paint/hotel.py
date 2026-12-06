# Hotel Row (the Kitsune Hotel front): street map 600 x 1300, night + taken-red. Code-painted, PIL only. Geometry mirrors streets.js HOTEL.
from glib import *
W_, H_ = 600, 1300
LAMPS = [(150, 560), (450, 560), (150, 1180), (450, 1180), (300, 1000)]
def paint(red):
    init(W_, H_, (16, 20, 26)); tarmac((0, 0, W_, H_), (40, 44, 50), 5000, 9)
    # plaza tiles
    rectg((110, 250, 490, H_), (96, 96, 100))
    for y in range(256, H_, 32): lineg([(110, y), (490, y)], (80, 80, 86), 1)
    for x in range(110, 490, 32): lineg([(x, 250), (x, H_)], (84, 84, 90), 1)
    # hedges along the borders (and the east hedge with its gap)
    for b in ((86, 250, 110, H_), (490, 250, 514, H_)): inkrect(b, (40, 82, 52), 1.6, 6); noise(b, 300, [(52, 100, 64), (32, 66, 42)], (1.5, 3), 4)
    for b in ((468, 520, 490, 740), (468, 780, 490, 1000)): inkrect(b, (46, 92, 58), 1.6, 6); noise(b, 200, [(58, 108, 70), (36, 70, 46)], (1.5, 3), 5)
    # the hotel: brass and glass
    rectg((0, 0, W_, 250), (60, 54, 52)); inkrect((60, 20, 540, 236), (120, 100, 76), 2.4, 4)
    for x in range(110, 490, 38):
        inkrect((x + 2, 150, x + 36, 248), (150, 190, 220), 1.4, 1); polya([(x + 6, 154), (x + 18, 154), (x + 8, 244), (x + 4, 244)], (255, 255, 255), 50)
    glowg(300, 200, 200, (255, 236, 200), 60); inkrect((180, 60, 420, 110), (40, 36, 44), 2, 4); textg(300, 85, 'KITSUNE HOTEL', 14, (232, 200, 120), 'mm', 0)
    ellg(300, 256, 32, 32, (60, 70, 86), INK, 2); glowg(300, 256, 50, (255, 230, 180), 50)
    # porte-cochere canopy shade + pillars
    alphag((150, 290, 450, 470), (0, 0, 0), 60); lineg([(150, 290), (450, 290)], (190, 160, 100), 3)
    for px in (180, 420): shadow((px - 10, 440, px + 10, 460), (3, 5), 120, 3, 2); inkrect((px - 10, 440, px + 10, 460), (200, 176, 120), 1.6, 3)
    # luggage trolley, planter, taxis
    inkrect((150, 320, 182, 352), (200, 170, 90), 1.4, 2); inkrect((154, 312, 178, 336), (120, 60, 50), 1.2, 2)
    shadow((272, 630, 328, 670), (4, 6), 120, 3, 2); inkrect((272, 630, 328, 670), (130, 110, 90), 1.8, 6); ellg(300, 646, 22, 12, (60, 120, 70), INK, 1.2)
    for b in ((130, 880, 180, 980), (130, 1020, 180, 1120)):
        shadow(b, (4, 7), 140, 4, 3); inkrect(b, (230, 190, 60), 2, 8); inkrect((b[0] + 6, b[1] + 18, b[2] - 6, b[1] + 44), (60, 80, 100), 1.2, 3); inkrect((b[0] + 14, b[1] - 2, b[2] - 14, b[1] + 6), (250, 250, 240), 1, 2)
    inkrect((414, 1170, 424, 1180), (180, 190, 200), 1, 2)
    for lx, ly in LAMPS: lampost(lx, ly, red)
    WAVE = []
    if red:
        banner(300, 128, 80, 90); WAVE.append([256, 116, 88, 104])
        for lx, ly in LAMPS: WAVE.append([lx - 40, ly - 48, 80, 80])
    vignette(90)
    return WAVE
def bt():
    rectg((0, 0, 720, 330), (60, 54, 52))
    for x in range(20, 720, 70): inkrect((x, 120, x + 62, 330), (150, 190, 220), 2, 2); polya([(x + 8, 124), (x + 24, 124), (x + 10, 326), (x + 4, 326)], (255, 255, 255), 50)
    textg(360, 70, 'KITSUNE HOTEL', 34, (232, 200, 120), 'mm', 2); glowg(360, 260, 240, (255, 236, 200), 60)
    for px in (120, 600): inkrect((px - 16, 300, px + 16, 520), (200, 176, 120), 3, 3)
if __name__ == '__main__':
    out = sys.argv[1]; run('hotel', paint, out); bt_base(out + '/hotel_bt.webp', (16, 20, 28), (92, 92, 98), bt)
