# Depot Approach: the street map (night + taken-red) for masastreets. Code-painted, PIL only.
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__))
from mlib import *
W_, H_ = 600, 1800
CR = [(100, 1360, 160, 1420), (420, 1580, 480, 1650), (260, 1660, 320, 1720), (96, 1600, 150, 1660), (470, 1700, 540, 1760), (100, 1140, 170, 1200), (470, 1080, 540, 1150), (100, 810, 170, 880), (410, 830, 480, 890), (200, 1130, 250, 1180), (100, 500, 160, 560), (300, 470, 350, 520), (200, 650, 260, 700), (410, 600, 470, 660)]
WIRES = [(1230, [(180, 262)]), (760, [(400, 470)]), (400, [(260, 330)])]
POOLS = [(300, 1010, 70), (300, 330, 90), (300, 1640, 100), (120, 1170, 110)]
def chain(x0, x1, y):
    alphag((x0, y - 3, x1, y + 3), (200, 210, 220), 50)
    for x in range(int(x0), int(x1), 6): lineg([(x, y - 3), (x + 6, y + 3)], (170, 180, 190), 0.8); lineg([(x, y + 3), (x + 6, y - 3)], (170, 180, 190), 0.8)
    lineg([(x0, y - 4), (x1, y - 4)], (200, 206, 214), 1.2)
    for x in range(int(x0), int(x1) + 1, 60): ellg(x, y, 2.6, 2.6, (120, 126, 134), INK, 0.8)
def paint(red):
    R = random.Random(21); init(W_, H_, (16, 16, 28))
    # gravel + asphalt road
    rectg((70, 150, 500, H_), (62, 60, 66)); noise((70, 150, 500, H_), 6000, [(72, 70, 76), (54, 52, 58), (80, 78, 82)], (1, 2.2), 8)
    rectg((140, 150, 340, H_), (50, 50, 58)); noise((140, 150, 340, H_), 2000, [(58, 58, 66), (44, 44, 52)], (1, 2), 9)
    for y in range(170, H_, 40): lineg([(240, y), (240, y + 20)], (180, 170, 120), 1.6)
    for px, py, r in POOLS: glowg(px, py, r * 1.3, (255, 176, 80), 120); glowg(px, py, r * 0.7, (255, 214, 150), 100)
    # west wall + razor wire
    rectg((0, 0, 70, H_), (40, 40, 54))
    for y in range(0, H_, 16): rectg((0 + (0 if (y // 16) % 2 else 10), y, 70, y + 14), (50, 50, 66), (32, 32, 44), 1)
    for y in range(0, H_, 10): ellg(66, y, 4, 4, None, (170, 176, 186), 0.9)
    # rail spur + flatcars
    rectg((500, 150, 600, H_), (44, 40, 40)); 
    for y in range(150, H_, 14): rectg((508, y, 592, y + 5), (82, 62, 46))
    lineg([(526, 150), (526, H_)], (150, 150, 160), 2.4); lineg([(574, 150), (574, H_)], (150, 150, 160), 2.4)
    for b in ((500, 160, 600, 290), (500, 470, 600, 600), (500, 618, 600, 740)):
        shadow(b, (5, 7), 140, 4, 3); inkrect(b, (70, 76, 90), 1.8, 3)
        for y in range(int(b[1]) + 8, int(b[3]) - 4, 10): lineg([(b[0] + 6, y), (b[2] - 6, y)], (58, 62, 74), 1.4)
    # depot wall + roller door "6:05" + the siren lamp
    rectg((0, 0, 600, 150), (44, 42, 52))
    for y in range(0, 150, 15): rectg(((0 if (y // 15) % 2 else 12), y, 600, y + 13), (54, 52, 62), (36, 34, 42), 1)
    inkrect((220, 70, 380, 150), (110, 114, 124), 2, 2)
    for y in range(76, 148, 7): lineg([(224, y), (376, y)], (90, 94, 104), 1.4)
    textg(300, 112, '6:05', 22, (230, 200, 90), 'mm', 2); inkrect((290, 128, 310, 148), (90, 70, 30), 1.2, 4); ellg(300, 138, 6, 6, (200, 140, 40), INK, 1)
    # chain-link fences (block feet, not eyes) with gates
    for y, gaps in WIRES:
        x = 70
        for g in gaps:
            chain(x, g[0], y); inkrect((g[0] - 4, y - 7, g[0] + 2, y + 7), (130, 136, 146), 1); inkrect((g[1] - 2, y - 7, g[1] + 4, y + 7), (130, 136, 146), 1); x = g[1]
        chain(x, 500, y)
    # barrier arm + booth at the first gate
    inkrect((356, 1330, 416, 1400), (170, 160, 130), 2, 3); inkrect((364, 1338, 408, 1364), (30, 40, 54), 1.2, 2)
    lineg([(180, 1244), (262, 1244)], (230, 60, 50), 4); 
    for x in range(184, 262, 16): lineg([(x, 1244), (x + 8, 1244)], (240, 240, 240), 4)
    # crates + pallets
    for b in CR:
        shadow(b, (6, 8), 150, 5, 2); pallet_stack(b, R.choice([(150, 108, 66), (130, 96, 60), (160, 120, 74)]))
    # oil drums
    for (x, y) in ((86, 1260), (480, 1300), (86, 980), (480, 450), (90, 440)):
        ellg(x, y, 11, 11, (40, 80, 120), INK, 1.4); ellg(x, y, 7, 7, (50, 96, 140))
    # 4 bikes across the road (low, not cover)
    for i, col in enumerate(((196, 50, 50), (60, 60, 70), (150, 60, 60), (70, 90, 120))):
        x = 160 + i * 48; shadow((x - 26, 1470, x + 26, 1486), (3, 4), 110, 2, 4)
        rectg((x - 26, 1474, x - 14, 1482), (30, 30, 36), INK, 1, 2); rectg((x + 14, 1474, x + 26, 1482), (30, 30, 36), INK, 1, 2); rectg((x - 16, 1470, x + 16, 1486), col, INK, 1.4, 6)
    # forklift lane markings
    for x in range(150, 451, 30): lineg([(x, 984), (x + 14, 984)], (230, 190, 60), 2); lineg([(x, 1036), (x + 14, 1036)], (230, 190, 60), 2)
    # floodlight towers (heads; their pools are live DOM per Alert notch)
    for (x, y) in ((120, 1170), (560, 830), (300, 560)):
        inkrect((x - 6, y - 6, x + 6, y + 6), (120, 120, 130), 1.4, 2); lineg([(x - 10, y - 10), (x + 10, y - 10)], (200, 200, 210), 2)
    WAVE = []
    if red:
        banner(386, 1300, 60, 40); WAVE.append([352, 1288, 68, 52])
        for y, gaps in WIRES:
            for g in gaps: banner((g[0] + g[1]) / 2, y - 26, 54, 34); WAVE.append([(g[0] + g[1]) / 2 - 30, y - 38, 60, 46])
            for x in range(100, 500, 80): lantern(x, y - 10, (230, 40, 50), 6); WAVE.append([x - 20, y - 30, 40, 40])
        for px, py, r in POOLS: glowg(px, py, r, (255, 40, 50), 70); WAVE.append([px - 50, py - 50, 100, 100])
    vignette(90)
    return WAVE
if __name__ == '__main__':
    out = sys.argv[1]
    paint(False); save(out + '/approach_night.webp')
    wv = paint(True); save(out + '/approach_red.webp')
    dump_meta(out + '/approach_meta.json', {'wave': wv})
    print('approach ok', len(wv))
