# The Neon Strip (The Queue): street map 600 x 1400, night + taken-red. Code-painted, PIL only. Geometry mirrors streets.js STRIP.
from jlib import *
W_, H_ = 600, 1400
LAMPS = [(380, 1320), (440, 1000), (440, 640), (300, 250)]
def paint(red):
    init(W_, H_, (14, 12, 22)); tiles((150, 150, 470, H_), (74, 70, 82), 28, 9); wet((150, 150, 470, H_), 20, 12, ((200, 80, 255), (255, 90, 210), (120, 220, 255)))
    # the club walkway (darker tiles) along the west front
    tiles((150, 150, 212, H_), (58, 52, 66), 20, 10)
    # queue markers on the pavement (painted floor stickers every place)
    for k in range(15): y = 420 + k * 50; inkrect((228, y + 6, 244, y + 12), (200, 170, 90), 1, 2)
    # west: Club Kitsune (purple neon, the door at the top of the line)
    inkrect((0, 150, 150, H_), (40, 28, 54), 2.4, 0)
    for y in range(170, H_, 22): lineg([(4, y), (146, y)], (50, 36, 66), 1)
    inkrect((120, 370, 150, 430), (20, 14, 28), 1.6, 2); glowg(150, 400, 70, (200, 80, 255), 70); inkrect((116, 364, 150, 372), (200, 170, 90), 1, 1)
    neon_box((20, 470, 52, 900), (200, 80, 255), 'CLUB\u30ad\u30c4\u30cd', True, 12)
    for y in (1000, 1160, 1300): inkrect((60, y, 140, y + 60), (30, 24, 40), 1.4, 2); glowg(100, y + 30, 40, (200, 80, 255), 40)
    stanchion(196, 410); stanchion(196, 380)
    # east: the Neon Game Center (UFO catchers in the windows, the sign, the bin / standee / pillar)
    inkrect((470, 150, 600, H_), (44, 40, 60), 2.4, 0)
    for y in range(200, 1300, 110):
        inkrect((480, y, 530, y + 80), (120, 200, 255), 1.6, 3); ellg(505, y + 30, 12, 8, (255, 120, 200), INK, 1); lineg([(505, y + 6), (505, y + 22)], (200, 200, 210), 1.2)
        glowg(505, y + 40, 50, (120, 200, 255), 40)
    neon_box((540, 300, 580, 860), (255, 90, 210), 'GAME CENTER', True, 12)
    inkrect((456, 1230, 470, 1270), (60, 70, 66), 1.4, 2); inkrect((456, 820, 470, 860), (220, 200, 80), 1.4, 1); inkrect((456, 456, 470, 504), (90, 86, 96), 1.6, 1)
    # top: karaoke and the ramen shop across the row
    rectg((0, 0, W_, 150), (34, 26, 40)); inkrect((30, 20, 290, 140), (70, 50, 70), 2.2, 3); textg(160, 60, '\u30ab\u30e9\u30aa\u30b1 KARAOKE', 11, (255, 200, 120), 'mm', 0)
    inkrect((310, 20, 570, 140), (92, 66, 52), 2.2, 3); textg(440, 60, '\u30e9\u30fc\u30e1\u30f3', 14, (255, 220, 170), 'mm', 0)
    for x in range(50, 560, 40): inkrect((x, 96, x + 28, 136), (255, 214, 150), 1, 1)
    for lx, ly in LAMPS: lampost(lx, ly, red)
    WAVE = []
    if red:
        banner(310, 166, 90, 54); WAVE.append([262, 156, 96, 70])
        for lx, ly in LAMPS: lantern(lx, ly - 22, (230, 40, 50), 6); WAVE.append([lx - 40, ly - 48, 80, 80])
    vignette(100)
    return WAVE
def bt():
    rectg((0, 0, 720, 330), (34, 24, 44))
    inkrect((0, 40, 330, 330), (40, 28, 54), 3, 2); textg(165, 120, 'CLUB KITSUNE', 32, (220, 150, 255), 'mm', 2); glowg(165, 130, 220, (200, 80, 255), 70)
    inkrect((370, 40, 720, 330), (44, 40, 60), 3, 2); textg(545, 110, 'GAME CENTER', 32, (255, 140, 230), 'mm', 2); [inkrect((390 + j * 64, 180, 440 + j * 64, 320), (120, 200, 255), 2, 3) for j in range(5)]
    glowg(545, 300, 200, (120, 200, 255), 50)
if __name__ == '__main__':
    out = sys.argv[1]; run('strip', paint, out); bt_base(out + '/strip_bt.webp', (18, 14, 28), (70, 66, 80), bt)
