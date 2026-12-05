"""Code-painted (PIL, no generated art): Sota seated at the Music Room piano, back to us, on a piano bench, hands on the keys.
Outputs world/sota_piano.webp (bench + Sota, the seated state) and world/piano_bench.webp (the same bench alone, after he stands).
Box = 120 x 96 world px at 6 px per world px (720 x 576); the south bench legs stand on the box's floor line (y = 94).
Head, hair, earbuds and palette are lifted from his own back-view kneel cel (world/s_boy_kn.webp row 3) so he matches his walk/idle sheets."""
from PIL import Image, ImageDraw
import os, sys
R = os.path.dirname(os.path.abspath(__file__)) + '/../../..'
PX, SS = 6, 4          # final px per world px, supersample
U = PX * SS            # drawing px per world px
BW, BH = 120, 96
OUT = (20, 18, 28, 255); GRAY = (138, 141, 151, 255); GRAY_D = (112, 114, 124, 255); GRAY_L = (158, 161, 170, 255)
PANT = (31, 32, 41, 255); PANT_L = (46, 47, 58, 255); SKIN = (240, 188, 140, 255); SKIN_D = (214, 156, 112, 255)
SOLE = (236, 236, 240, 255); BENCH = (36, 33, 44, 255); BENCH_T = (54, 50, 64, 255); BENCH_H = (78, 74, 90, 255); BENCH_D = (24, 22, 30, 255)
OW = 0.85  # outline width, world px

def P(x, y): return (x * U, y * U)
def rr(d, box, r, fill, ow=OW):
    x0, y0, x1, y1 = box
    d.rounded_rectangle([x0 * U, y0 * U, x1 * U, y1 * U], radius=r * U, fill=OUT)
    d.rounded_rectangle([(x0 + ow) * U, (y0 + ow) * U, (x1 - ow) * U, (y1 - ow) * U], radius=max(0, r - ow) * U, fill=fill)
def poly(d, pts, fill, ow=OW):
    d.polygon([P(*p) for p in pts], fill=fill, outline=OUT, width=int(ow * U))
def limb(d, a, b, w, fill):
    """a capsule from a to b, w wide, outlined"""
    d.line([P(*a), P(*b)], fill=OUT, width=int((w + 2 * OW) * U)); [d.ellipse([(p[0] - w / 2 - OW) * U, (p[1] - w / 2 - OW) * U, (p[0] + w / 2 + OW) * U, (p[1] + w / 2 + OW) * U], fill=OUT) for p in (a, b)]
    d.line([P(*a), P(*b)], fill=fill, width=int(w * U)); [d.ellipse([(p[0] - w / 2) * U, (p[1] - w / 2) * U, (p[0] + w / 2) * U, (p[1] + w / 2) * U], fill=fill) for p in (a, b)]

def bench(d):
    # far (north) legs: shorter, darker, set in from the near ones
    for x in (34, 82): rr(d, (x, 80, x + 4, 89), 0.8, BENCH_D)
    # seat: padded top seen from above-behind, then the front apron facing us
    rr(d, (27, 68, 93, 80), 2.2, BENCH_T)
    d.rounded_rectangle([29.5 * U, 69.6 * U, 90.5 * U, 72.2 * U], radius=1.2 * U, fill=BENCH_H)
    rr(d, (28, 78, 92, 84), 1.0, BENCH)
    d.line([P(30, 82.4), P(90, 82.4)], fill=BENCH_D, width=int(0.6 * U))
    # near (south) legs, on the floor line
    for x in (30, 85): rr(d, (x, 82, x + 5, 94), 0.9, BENCH)

def shins(d):
    # feet tucked back under the seat: calves drop from the seat to the floor, white sneaker heels on the floor
    for x in (50.5, 62.5):
        rr(d, (x, 76, x + 7, 92), 2.6, PANT)
        d.line([P(x + 2, 79), P(x + 2, 90)], fill=PANT_L, width=int(0.7 * U))
        rr(d, (x - 0.5, 89.4, x + 7.5, 94), 2.0, SOLE)
        d.line([P(x + 1, 92.2), P(x + 6, 92.2)], fill=(190, 190, 198, 255), width=int(0.5 * U))

def body(d):
    # hips and seat of the trousers, sitting on the padded top (wider than the waist, the thighs run forward under the keys)
    rr(d, (46.5, 63, 73.5, 76), 5.0, PANT)
    d.line([P(60, 66), P(60, 75)], fill=OUT, width=int(0.6 * U))
    # blazer back: shoulders to the hem, hem sits over the trousers
    poly(d, [(50, 46), (70, 46), (72.5, 49.5), (72, 69.5), (60, 70.8), (48, 69.5), (47.5, 49.5)], GRAY)
    d.line([P(60, 49), P(60, 70.5)], fill=GRAY_D, width=int(0.7 * U))           # centre back seam
    d.line([P(48.8, 66.6), P(71.2, 66.6)], fill=GRAY_D, width=int(0.6 * U))     # hem line
    d.polygon([P(48.6, 49.6), P(52, 47), P(52, 50.6)], fill=GRAY_L)                 # light on the left shoulder
    # earbud wires down the back of the blazer, as on his walk sheets
    for x0, x1 in ((54.5, 56.5), (65.5, 63.5)): d.line([P(x0, 46), P(x1, 55)], fill=(232, 232, 238, 255), width=int(0.45 * U))

def arms(d):
    # seen from behind: elbows bent out at his sides, the forearms run forward (away from us) to the keys, so only the hands
    # show past his shoulders, resting on the keyboard. Forearm + hand first, the upper arm over them.
    for sd in (-1, 1):
        sh = (60 + sd * 9.6, 50.5); el = (60 + sd * 14.6, 60.8); wr = (60 + sd * 14.2, 50.2)
        limb(d, el, wr, 4.8, GRAY_D)
        cx, cy = wr[0] + sd * 0.4, wr[1] - 2.3
        for i in range(4):
            fx = cx - 1.95 + i * 1.3
            d.ellipse([(fx - 0.75 - OW * 0.8) * U, (cy - 2.9 - OW * 0.8) * U, (fx + 0.75 + OW * 0.8) * U, (cy - 1.1 + OW * 0.8) * U], fill=OUT)
        d.rounded_rectangle([(cx - 2.6 - OW) * U, (cy - 1.7 - OW) * U, (cx + 2.6 + OW) * U, (cy + 1.7 + OW) * U], radius=1.7 * U, fill=OUT)
        for i in range(4):
            fx = cx - 1.95 + i * 1.3
            d.ellipse([(fx - 0.75) * U, (cy - 2.9) * U, (fx + 0.75) * U, (cy - 1.1) * U], fill=SKIN)
        d.rounded_rectangle([(cx - 2.6) * U, (cy - 1.7) * U, (cx + 2.6) * U, (cy + 1.7) * U], radius=1.4 * U, fill=SKIN)
        d.line([P(cx - 1.9, cy + 0.9), P(cx + 1.9, cy + 0.9)], fill=SKIN_D, width=int(0.45 * U))
        limb(d, sh, el, 5.6, GRAY)
        d.line([P(sh[0] + sd * 0.8, sh[1] + 2.2), P(el[0] - sd * 0.2, el[1] - 1.4)], fill=GRAY_D, width=int(0.55 * U))

def head():
    """his own back-view head (hair, ears, earbuds, neck) from world/s_boy_kn.webp row 3, frame 0 (5.95 px per world px)"""
    kn = Image.open(R + '/world/s_boy_kn.webp').convert('RGBA').crop((0, 3 * 544, 416, 4 * 544))
    hd = kn.crop((140, 166, 266, 268)).copy(); px = hd.load()
    for y in range(hd.size[1]):
        for x in range(hd.size[0]):
            r, g, b, a = px[x, y]
            if a and abs(r - 138) < 22 and abs(g - 141) < 22 and abs(b - 151) < 22 and y > 70: px[x, y] = (0, 0, 0, 0)  # drop the blazer collar under the neck
    s = PX / 5.95
    return hd.resize((round(hd.size[0] * s), round(hd.size[1] * s)), Image.LANCZOS)

def make(with_boy):
    big = Image.new('RGBA', (BW * U, BH * U), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
    if with_boy: shins(d)
    bench(d)
    if with_boy: body(d)
    im = big.resize((BW * PX, BH * PX), Image.LANCZOS)
    if with_boy:
        hd = head(); im.alpha_composite(hd, (round(60 * PX - hd.size[0] / 2), round(31.5 * PX)))
        big2 = Image.new('RGBA', (BW * U, BH * U), (0, 0, 0, 0)); arms(ImageDraw.Draw(big2)); im.alpha_composite(big2.resize(im.size, Image.LANCZOS))
    return im

if __name__ == '__main__':
    a = make(True); b = make(False)
    a.save(R + '/world/sota_piano.webp', 'WEBP', lossless=True, method=6); b.save(R + '/world/piano_bench.webp', 'WEBP', lossless=True, method=6)
    if len(sys.argv) > 1:
        bg = Image.new('RGBA', a.size, (196, 150, 104, 255)); bg.alpha_composite(a); bg.convert('RGB').save(sys.argv[1])
    print('ok', a.size, os.path.getsize(R + '/world/sota_piano.webp'), os.path.getsize(R + '/world/piano_bench.webp'))
