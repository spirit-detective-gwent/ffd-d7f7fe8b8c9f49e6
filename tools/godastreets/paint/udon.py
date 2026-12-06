# Udon Corner (Lookout Corner): street map 600 x 1200, night + taken-red. Code-painted, PIL only.
from glib import *
W_, H_ = 600, 1200
LAMPS = [(300, 1120), (176, 820), (424, 520), (300, 230)]
def paint(red):
    R = random.Random(7); init(W_, H_, (24, 18, 16))
    tarmac((0, 0, W_, H_), (58, 48, 42), 5000, 3)
    # boardwalk planks down the lane
    for y in range(120, H_, 14): lineg([(160, y), (440, y)], (70, 58, 50), 1)
    rectg((160, 120, 168, H_), (90, 74, 60)); rectg((432, 120, 440, H_), (90, 74, 60))
    # west fronts (shutters, a closed kissa, the bike shop)
    shopfront((0, 130, 160, 400), (86, 70, 60), (60, 90, 140), '\u81ea\u8ee2\u8eca', side='W', shutter=True)
    shopfront((0, 410, 160, 760), (96, 76, 62), (150, 60, 50), '\u7a7a\u304d', side='W', lit=False)
    shopfront((0, 770, 160, 1200), (80, 66, 58), (70, 110, 80), '\u30bf\u30d0\u30b3', side='W', shutter=True)
    # east: KITSUNE UDON with blue noren, fryer vent, then a closed print shop
    shopfront((440, 130, 600, 420), (88, 72, 64), (90, 90, 110), '\u5370\u5237', side='E', shutter=True)
    shopfront((440, 430, 600, 800), (118, 86, 58), (40, 60, 120), '\u304d\u3064\u306d\u3046\u3069\u3093', side='E', noren=(40, 70, 150), red=red)
    shopfront((440, 810, 600, 1200), (84, 70, 62), (120, 100, 60), '\u9152', side='E', lit=False)
    inkrect((452, 596, 476, 624), (120, 124, 132), 1.4, 3); ellg(464, 610, 9, 9, (70, 74, 80), INK, 1.2)
    for a in range(4): lineg([(464, 610), (464 + 8 * math.cos(a * 1.57), 610 + 8 * math.sin(a * 1.57))], (160, 164, 170), 2)
    steamcloud(470, 590, 18, 70)
    # corner at the top: the boardwalk opens on the canal road, the corner sign ledge
    rectg((0, 0, W_, 120), (30, 26, 30)); rectg((0, 104, W_, 120), (110, 96, 80)); lineg([(0, 104), (W_, 104)], INK, 1.4)
    for x in range(0, W_, 60): lineg([(x, 0), (x + 30, 104)], (40, 36, 40), 1)
    inkrect((250, 128, 350, 150), (200, 60, 50), 2, 3); textg(300, 139, 'KITSUNE UDON', 9, (255, 240, 220), 'mm', 0)
    # props: bike rack (hide), vending machine (hide), crates (hide), the bus-stop bench, a bottle by it
    bikes(186, 966, 3); vending((412, 930, 440, 975)); crates((168, 520, 214, 556))
    bench((232, 872, 292, 886)); inkrect((276, 1000, 300, 1010), (230, 220, 160), 1, 2); textg(288, 1005, 'BUS', 5, INK, 'mm', 0)
    inkrect((360, 1110, 380, 1124), (40, 40, 44), 1.2, 2)
    for lx, ly in LAMPS: lampost(lx, ly, red)
    WAVE = []
    if red:
        banner(300, 170, 70, 44); WAVE.append([262, 158, 76, 56])
        for k in range(3):
            y = 615 - 24 + k * 16; lantern(456, y + 7, (230, 40, 50), 6); WAVE.append([440, y - 10, 32, 34])
        for lx, ly in LAMPS: WAVE.append([lx - 40, ly - 48, 80, 80])
    vignette(90)
    return WAVE
def bt():
    for x in (0, 470):
        inkrect((x, 40, x + 250, 330), (110, 80, 56), 3, 3)
        for y in range(60, 320, 30): lineg([(x + 6, y), (x + 244, y)], (90, 64, 46), 2)
    for k in range(4): inkrect((480 + k * 56, 210, 520 + k * 56, 300), (40, 70, 150), 2, 2)
    textg(595, 120, '\u304d\u3064\u306d\u3046\u3069\u3093', 34, (250, 240, 220), 'mm', 2)
    glowg(595, 260, 160, (255, 200, 130), 70); steamcloud(560, 190, 60, 80)
    bikes(120, 470, 3, False); glowg(360, 760, 300, (255, 180, 100), 40)
if __name__ == '__main__':
    out = sys.argv[1]; run('udon', paint, out); bt_base(out + '/udon_bt.webp', (24, 18, 22), (70, 58, 50), bt)
