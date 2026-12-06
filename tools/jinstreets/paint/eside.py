# East Side Street (Neon Flicker): street map 600 x 1300, night + taken-red. Code-painted, PIL only. Geometry mirrors streets.js ESIDE.
from jlib import *
W_, H_ = 600, 1300
LAMPS = [(300, 1220), (180, 900), (420, 640), (300, 260)]
def paint(red):
    init(W_, H_, (14, 12, 20)); tarmac((150, 160, 450, H_), (40, 38, 46), 6000, 11)
    wet((150, 160, 450, H_), 26, 8)
    lineg([(300, 180), (300, H_)], (30, 28, 36), 6)
    for y in range(200, H_, 120): inkrect((290, y, 310, y + 14), (60, 60, 66), 1, 2)
    # west fronts: the pachinko side door, a snack bar, the drink machines
    shopfront((0, 160, 150, 460), (60, 46, 70), (200, 60, 160), None, side='W', lit=True)
    shopfront((0, 460, 150, 600), (70, 60, 66), (120, 90, 60), '\u30b9\u30ca\u30c3\u30af', side='W', lit=False)
    shopfront((0, 680, 150, 1040), (64, 58, 72), (255, 160, 60), None, side='W', lit=True)
    shopfront((0, 1120, 150, H_), (58, 54, 62), (90, 90, 120), '\u8cea', side='W', shutter=True)
    vending((150, 1046, 166, 1114), (200, 50, 60)); vending((150, 606, 166, 674), (60, 110, 200))
    # east fronts: a mahjong parlour, the crates, the dark doorway, a love-hotel sign
    shopfront((450, 160, 600, 480), (66, 56, 60), (60, 160, 120), '\u9ebb\u96c0', side='E', lit=True)
    inkrect((450, 480, 600, 560), (30, 26, 34), 2, 0); inkrect((452, 496, 470, 548), (14, 12, 18), 1.2, 1)
    shopfront((450, 560, 600, 940), (60, 60, 72), (120, 220, 255), None, side='E', lit=True)
    crates((434, 950, 450, 1010)); shopfront((450, 1010, 600, H_), (66, 58, 56), (180, 80, 60), '\u713c\u9ce5', side='E', lit=True, noren=(160, 50, 40))
    for (x, y, r, col) in ((150, 320, 70, (255, 80, 200)), (450, 780, 70, (120, 220, 255)), (150, 880, 60, (255, 180, 80))): glowg(x + (20 if x < 300 else -20), y, r, col, 60)
    for (y0, y1) in ((240, 260), (700, 720)):
        for x in range(160, 450, 24): lineg([(x, y0), (x + 12, y1)], (40, 36, 44), 1.4)
    # the pachinko parlour across the top
    rectg((0, 0, W_, 160), (36, 24, 44)); inkrect((40, 20, 560, 150), (70, 40, 90), 2.4, 4)
    for x in range(70, 540, 46): inkrect((x, 96, x + 36, 146), (255, 200, 240), 1.2, 1)
    glowg(300, 150, 230, (255, 90, 210), 70)
    for lx, ly in LAMPS: lampost(lx, ly, red)
    WAVE = []
    if red:
        banner(300, 176, 84, 50); WAVE.append([254, 166, 92, 66])
        for lx, ly in LAMPS: lantern(lx, ly - 22, (230, 40, 50), 6); WAVE.append([lx - 40, ly - 48, 80, 80])
    vignette(110)
    return WAVE
def bt():
    rectg((0, 0, 720, 330), (36, 24, 44))
    inkrect((60, 40, 660, 330), (70, 40, 90), 3, 4); [inkrect((90 + j * 70, 210, 140 + j * 70, 320), (255, 200, 240), 2, 2) for j in range(8)]
    textg(360, 110, 'PACHINKO  \u30d1\u30c1\u30f3\u30b3', 40, (255, 140, 230), 'mm', 2); glowg(360, 120, 300, (255, 90, 210), 70)
    glowg(60, 400, 160, (120, 220, 255), 50); glowg(660, 420, 160, (255, 180, 80), 50)
if __name__ == '__main__':
    out = sys.argv[1]; run('eside', paint, out); bt_base(out + '/eside_bt.webp', (18, 14, 26), (44, 40, 52), bt)
