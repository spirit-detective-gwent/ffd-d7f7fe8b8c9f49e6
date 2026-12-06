# West Side Street: street map 600 x 1500, night + taken-red. Code-painted, PIL only. Geometry mirrors streets.js WEST.
from glib import *
W_, H_ = 600, 1500
LAMPS = [(300, 1420), (200, 1080), (400, 800), (200, 520), (400, 250)]
BANKS = [((0, 1120, 170, 1330), 'W'), ((430, 860, 600, 1110), 'E'), ((0, 600, 170, 860), 'W'), ((430, 330, 600, 590), 'E')]
BELL = [(180, 1144), (420, 884), (180, 624), (420, 354)]
def paint(red):
    init(W_, H_, (22, 18, 20)); tarmac((0, 0, W_, H_), (54, 50, 52), 6000, 5)
    rectg((170, 110, 430, H_), (62, 58, 60)); noise((170, 110, 430, H_), 2500, [(70, 66, 68), (52, 48, 50)], (1, 2.2), 8)
    rectg((170, 110, 178, H_), (92, 88, 84)); rectg((422, 110, 430, H_), (92, 88, 84))
    for i in range(7): rectg((186 + i * 36, 1350, 208 + i * 36, 1410), (210, 206, 196))
    # the shopfronts (banks = lit open fronts under the roller shutters, which are live overlays in the game)
    for b, sd in BANKS: shopfront(b, (90, 74, 64) if sd == 'W' else (84, 72, 70), (60, 80, 130), None, lit=True, side=sd)
    shopfront((0, 900, 170, 1110), (104, 82, 64), (60, 120, 80), '\u99c4\u83d3\u5b50', side='W', shutter=True)
    shopfront((0, 330, 170, 590), (88, 76, 70), (110, 90, 60), '\u9375\u30fb\u6642\u8a08', side='W', shutter=True)
    shopfront((0, 120, 170, 320), (70, 60, 76), (200, 60, 160), '\u30d1\u30c1\u30f3\u30b3', side='W', lit=True)
    glowg(120, 220, 120, (255, 80, 200), 60); glowg(150, 220, 60, (120, 200, 255), 50)
    shopfront((430, 1120, 600, 1330), (90, 80, 76), (60, 100, 150), '\u9b5a\u30fb\u8c46\u8150', side='E', shutter=True)
    shopfront((430, 600, 600, 850), (80, 76, 78), (60, 140, 120), '\u85ac', side='E', shutter=True)
    shopfront((430, 120, 600, 320), (86, 70, 62), (130, 60, 50), '\u5c45\u9152\u5c4b', side='E', lit=False)
    # Kissa Gekko across the top
    rectg((0, 0, W_, 110), (40, 30, 30)); inkrect((150, 30, 450, 100), (96, 64, 48), 2, 3)
    for x in range(170, 440, 40): inkrect((x, 56, x + 26, 92), (255, 210, 140), 1.2, 2)
    inkrect((220, 36, 380, 52), (60, 30, 30), 1.4, 2); textg(300, 44, 'KISSA GEKKO', 9, (255, 230, 190), 'mm', 0); glowg(300, 104, 120, (255, 190, 120), 60)
    # props: handcart (hide), crates (hide), drink machine (hide), the bicycle row, the doorway recess
    inkrect((372, 1316, 412, 1344), (130, 96, 60), 1.6, 2); ellg(378, 1346, 5, 5, (40, 40, 44), INK, 1.2); ellg(406, 1346, 5, 5, (40, 40, 44), INK, 1.2); lineg([(412, 1320), (424, 1308)], INK, 2.4)
    crates((180, 850, 214, 884)); vending((410, 440, 430, 486), (60, 110, 190)); bikes(194, 1250, 3)
    inkrect((424, 740, 432, 790), (30, 26, 30), 1, 1)
    inkrect((240, 1430, 252, 1440), (180, 190, 200), 1, 2)
    for lx, ly in LAMPS: lampost(lx, ly, red)
    for (bx, by) in BELL: ellg(bx, by, 4, 4, (90, 80, 60), INK, 1)
    WAVE = []
    if red:
        banner(300, 128, 76, 46); WAVE.append([258, 116, 84, 60])
        for (bx, by) in BELL: lantern(bx, by - 2, (230, 40, 50), 6); WAVE.append([bx - 16, by - 20, 32, 34])
        for lx, ly in LAMPS: WAVE.append([lx - 40, ly - 48, 80, 80])
    vignette(90)
    return WAVE
def bt():
    for x in (0, 470):
        inkrect((x, 40, x + 250, 330), (96, 80, 74), 3, 3)
        for y in range(60, 320, 8): lineg([(x + 10, y), (x + 240, y)], (120, 124, 130) if (y // 8) % 2 else (90, 94, 100), 3)
    inkrect((300, 90, 420, 330), (255, 214, 150), 3, 2); glowg(360, 240, 160, (255, 200, 130), 70)
    textg(360, 70, '\u99c4\u83d3\u5b50', 30, (250, 240, 220), 'mm', 2); glowg(120, 120, 120, (255, 80, 200), 50)
    for i in range(6): rectg((80 + i * 100, 900, 140 + i * 100, 960), (200, 196, 186))
if __name__ == '__main__':
    out = sys.argv[1]; run('west', paint, out); bt_base(out + '/west_bt.webp', (22, 18, 24), (60, 56, 58), bt)
