# Bath Row (Kitsune-no-Yu frontage): street map 600 x 1400, night + taken-red. Code-painted, PIL only. Geometry mirrors streets.js BATH.
from glib import *
W_, H_ = 600, 1400
LAMPS = [(300, 1320), (180, 1000), (420, 760)]
GRATES = [(240, 920), (360, 720), (240, 540)]
def paint(red):
    init(W_, H_, (18, 18, 24)); tarmac((0, 0, W_, H_), (56, 56, 62), 5000, 17)
    rectg((130, 250, 470, H_), (98, 96, 100))
    for y in range(256, H_, 44):
        for x in range(130 + ((y // 44) % 2) * 30, 470, 60): inkrect((x, y, x + 58, y + 42), (106, 104, 108), 1, 3)
    for b in ((0, 250, 130, H_), (470, 250, 600, H_)): rectg(b, (60, 56, 60))
    for y in range(270, H_, 160): inkrect((10, y, 120, y + 140), (72, 66, 70), 1.4, 2); inkrect((480, y, 590, y + 140), (72, 66, 70), 1.4, 2)
    # the bathhouse front: stone, dark wood, indigo noren door, lantern strings
    rectg((0, 0, W_, 250), (70, 62, 58)); inkrect((40, 40, 560, 248), (96, 72, 54), 2.4, 3)
    for x in range(60, 560, 26): lineg([(x, 50), (x, 240)], (80, 60, 44), 1.4)
    inkrect((250, 140, 350, 250), (30, 34, 60), 2, 2)
    for k in range(4): inkrect((254 + k * 24, 140, 274 + k * 24, 200), (50, 60, 120), 1.2, 1)
    textg(300, 172, '\u3086', 26, (240, 236, 220), 'mm', 0); inkrect((170, 70, 430, 116), (40, 30, 26), 2, 4); textg(300, 93, 'KITSUNE-NO-YU', 12, (240, 210, 150), 'mm', 0)
    glowg(300, 240, 160, (255, 200, 130), 70)
    for k in range(9): lineg([(130 + k * 40, 128 + (k % 2) * 6), (170 + k * 40, 128 + ((k + 1) % 2) * 6)], INK, 1.2); lantern(130 + k * 40, 134, (230, 40, 50) if red else (250, 180, 90), 5)
    # props: bucket stack, stone lanterns, benches, handcart, the noren recess
    for i in range(3): ellg(158, 445 - i * 9, 16, 7, (150, 110, 70), INK, 1.4)
    for sx in (200, 400): shadow((sx - 16, 530, sx + 16, 560), (3, 6), 120, 3, 2); inkrect((sx - 16, 530, sx + 16, 560), (150, 150, 146), 1.6, 3); glowg(sx, 540, 22, (255, 200, 120), 50)
    bench((140, 1100, 200, 1116)); bench((400, 940, 460, 956)); inkrect((404, 1220, 450, 1256), (130, 96, 60), 1.6, 2)
    inkrect((440, 260, 468, 320), (40, 46, 80), 1.2, 2)
    ellg(440, 1300, 8, 6, (150, 110, 70), INK, 1.2)
    for gx, gy in GRATES:
        inkrect((gx - 26, gy - 14, gx + 26, gy + 14), (40, 40, 44), 1.6, 2)
        for x in range(gx - 22, gx + 23, 6): lineg([(x, gy - 11), (x, gy + 11)], (90, 90, 96), 1.6)
        if not red: steamcloud(gx, gy - 6, 14, 40)
    for lx, ly in LAMPS: lampost(lx, ly, red)
    WAVE = []
    if red:
        banner(300, 190, 110, 80); WAVE.append([240, 176, 120, 96])
        for k in range(9): WAVE.append([130 + k * 40 - 14, 118, 28, 34])
        for lx, ly in LAMPS: WAVE.append([lx - 40, ly - 48, 80, 80])
    vignette(90)
    return WAVE
def bt():
    rectg((0, 0, 720, 330), (96, 72, 54))
    for x in range(0, 720, 30): lineg([(x, 0), (x, 330)], (80, 60, 44), 3)
    inkrect((260, 120, 460, 330), (30, 34, 60), 3, 2)
    for k in range(4): inkrect((268 + k * 48, 120, 308 + k * 48, 240), (50, 60, 120), 2, 2)
    textg(360, 180, '\u3086', 60, (240, 236, 220), 'mm', 2)
    for k in range(10): lantern(40 + k * 72, 60, (250, 180, 90), 12)
    steamcloud(150, 600, 60, 60); steamcloud(560, 700, 70, 60)
if __name__ == '__main__':
    out = sys.argv[1]; run('bath', paint, out); bt_base(out + '/bath_bt.webp', (18, 18, 26), (96, 94, 98), bt)
