"""Phone-resolution hand-drawn world props (Ch1 & Ch2).

Ink outline, night palette, transparent ground. Long edge stays under 320 px
so a 390-wide phone does not decode a poster-sized texture. Run once; the
webp files in world/props/ are what the game blits.
"""
import os
import random
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'world', 'props')
INK = (26, 20, 24, 255)
WOOD = (138, 98, 60, 255)
WOOD_D = (92, 62, 40, 255)
WOOD_L = (186, 146, 98, 255)
RED = (184, 58, 48, 255)
RED_D = (122, 36, 32, 255)
RED_L = (214, 120, 104, 255)
METAL = (108, 114, 124, 255)
METAL_D = (58, 62, 70, 255)
METAL_L = (176, 182, 190, 255)
CARD = (196, 164, 116, 255)
CONE = (214, 96, 40, 255)


def wobble(pts, amp, seed):
    r = random.Random(seed)
    return [(x + r.uniform(-amp, amp), y + r.uniform(-amp, amp)) for x, y in pts]


def poly(d, pts, fill, seed=1, amp=0.6, width=3):
    p = wobble(pts, amp, seed)
    d.polygon(p, fill=fill)
    d.line(p + [p[0]], fill=INK, width=width, joint='curve')


def grain(im, box, seed, n=40, col=(40, 24, 12, 50)):
    r = random.Random(seed)
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    for _ in range(n):
        x = r.randint(x0, max(x0, x1 - 1))
        y = r.randint(y0, max(y0, y1 - 1))
        d.line([(x, y), (x + r.randint(4, 14), y + r.randint(-1, 1))], fill=col, width=1)


def shadow(d, cx, cy, rx, ry):
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(0, 0, 0, 70))


def wheel(d, cx, cy, r, seed):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(28, 28, 32, 255), outline=INK, width=3)
    d.ellipse([cx - r + 4, cy - r + 4, cx + r - 4, cy + r - 4], outline=METAL_D, width=2)
    for i in range(5):
        a = i * 1.256 + seed * 0.01
        import math
        d.line([(cx, cy), (cx + math.cos(a) * (r - 5), cy + math.sin(a) * (r - 5))], fill=METAL, width=2)
    d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=METAL_L, outline=INK, width=1)


def jack():
    im = Image.new('RGBA', (300, 168), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    shadow(d, 150, 148, 120, 12)
    # forks: tapered, not two flat bars
    poly(d, [(28, 118), (196, 112), (198, 128), (30, 136)], RED, 3, 0.7, 3)
    poly(d, [(28, 86), (196, 80), (198, 96), (30, 104)], RED_D, 4, 0.7, 3)
    d.line([(40, 92), (180, 86)], fill=RED_L, width=2)
    d.line([(40, 124), (180, 118)], fill=RED_L, width=2)
    for x in (70, 120, 168):
        d.ellipse([x - 3, 88, x + 3, 94], fill=METAL_D)
        d.ellipse([x - 3, 120, x + 3, 126], fill=METAL_D)
    # pump body
    poly(d, [(176, 62), (248, 56), (256, 132), (184, 140)], (168, 64, 52, 255), 5, 0.5, 3)
    d.rectangle([196, 78, 232, 108], outline=INK, width=2)
    d.ellipse([206, 84, 222, 100], fill=METAL_L, outline=INK, width=2)
    d.ellipse([211, 89, 217, 95], fill=METAL_D)
    # wheels
    wheel(d, 64, 138, 14, 1)
    wheel(d, 150, 136, 14, 2)
    # tiller
    d.line([(230, 70), (262, 28), (286, 18)], fill=INK, width=6)
    d.line([(230, 68), (260, 28), (284, 18)], fill=METAL, width=3)
    d.rounded_rectangle([274, 8, 298, 26], 6, fill=(40, 36, 34, 255), outline=INK, width=2)
    grain(im, (30, 80, 190, 136), 9, 30, (80, 20, 16, 40))
    return im


def crate():
    im = Image.new('RGBA', (200, 170), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    shadow(d, 100, 156, 78, 10)
    # 3/4 crate
    poly(d, [(28, 48), (150, 28), (178, 48), (56, 70)], WOOD_L, 2, 0.8, 3)  # top
    poly(d, [(28, 48), (56, 70), (56, 148), (28, 126)], WOOD_D, 3, 0.6, 3)  # left
    poly(d, [(56, 70), (178, 48), (178, 126), (56, 148)], WOOD, 4, 0.7, 3)  # front
    for i, y in enumerate((86, 104, 122)):
        d.line([(60, y), (170, y - 16)], fill=WOOD_D, width=2)
    d.line([(36, 70), (36, 130)], fill=(60, 36, 20, 180), width=2)
    # battens
    d.rectangle([48, 78, 58, 140], fill=WOOD_D, outline=INK, width=2)
    d.rectangle([158, 58, 170, 122], fill=WOOD_D, outline=INK, width=2)
    # stencil
    d.rectangle([78, 96, 140, 118], outline=(70, 40, 24, 200), width=2)
    grain(im, (56, 74, 174, 144), 11, 50)
    return im


def cartons():
    im = Image.new('RGBA', (220, 150), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    shadow(d, 110, 138, 90, 9)
    boxes = [
        (18, 70, 120, 132, CARD),
        (108, 62, 200, 128, (176, 140, 96, 255)),
        (48, 28, 150, 78, (210, 180, 130, 255)),
    ]
    for i, (x0, y0, x1, y1, col) in enumerate(boxes):
        d.rounded_rectangle([x0, y0, x1, y1], 3, fill=col, outline=INK, width=3)
        d.line([(x0 + 8, (y0 + y1) // 2), (x1 - 8, (y0 + y1) // 2)], fill=(120, 90, 50, 180), width=3)
        d.rectangle([x0 + 16, y0 + 8, x1 - 16, y0 + 16], fill=(90, 60, 30, 90))
    grain(im, (20, 30, 198, 130), 6, 36, (90, 60, 30, 40))
    return im


def pallet():
    im = Image.new('RGBA', (260, 100), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    shadow(d, 130, 86, 110, 8)
    d.rounded_rectangle([16, 62, 244, 78], 2, fill=WOOD_D, outline=INK, width=2)
    d.rounded_rectangle([16, 28, 244, 42], 2, fill=WOOD_D, outline=INK, width=2)
    for i in range(6):
        x = 22 + i * 38
        d.polygon([(x, 22), (x + 26, 18), (x + 26, 84), (x, 88)], fill=WOOD if i % 2 == 0 else WOOD_L, outline=INK)
        d.line([(x + 6, 30), (x + 6, 78)], fill=WOOD_D, width=1)
    return im


def cone():
    im = Image.new('RGBA', (96, 150), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    shadow(d, 48, 136, 28, 8)
    poly(d, [(48, 16), (74, 124), (22, 124)], CONE, 8, 0.8, 3)
    d.polygon([(44, 28), (58, 70), (40, 70)], fill=(240, 160, 110, 180))
    d.polygon([(30, 78), (66, 78), (70, 92), (26, 92)], fill=(242, 236, 220, 255))
    d.line([(30, 78), (66, 78), (70, 92), (26, 92), (30, 78)], fill=INK, width=2)
    d.rounded_rectangle([18, 118, 78, 132], 3, fill=(40, 40, 44, 255), outline=INK, width=2)
    d.line([(36, 40), (40, 70)], fill=(255, 220, 180, 90), width=2)
    return im


def bike(rider=False):
    im = Image.new('RGBA', (300, 180), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    shadow(d, 150, 162, 120, 10)
    wheel(d, 62, 132, 28, 3)
    wheel(d, 230, 132, 28, 4)
    # frame
    d.line([(62, 132), (110, 78), (168, 86), (230, 132), (150, 132), (110, 78)], fill=INK, width=7)
    d.line([(64, 130), (112, 80), (166, 88), (226, 130)], fill=(150, 48, 42, 255), width=3)
    # tank
    poly(d, [(118, 70), (176, 58), (188, 86), (128, 96)], RED, 9, 0.6, 3)
    d.line([(130, 74), (168, 66)], fill=RED_L, width=2)
    # seat
    d.rounded_rectangle([96, 62, 142, 78], 6, fill=(28, 24, 28, 255), outline=INK, width=2)
    # bars + light
    d.line([(176, 64), (214, 36), (248, 32)], fill=INK, width=5)
    d.ellipse([240, 22, 262, 42], fill=(255, 236, 170, 255), outline=INK, width=2)
    # exhaust
    d.line([(120, 118), (200, 124)], fill=METAL, width=4)
    d.line([(120, 118), (200, 124)], fill=INK, width=1)
    if rider:
        # orange jumpsuit, black cap, leaning over the tank
        d.line([(128, 88), (156, 108), (168, 128)], fill=INK, width=10)
        d.line([(128, 86), (154, 106), (166, 126)], fill=(224, 122, 44, 255), width=6)
        d.polygon([(118, 70), (150, 40), (168, 52), (140, 78)], fill=(224, 122, 44, 255), outline=INK)
        d.line([(150, 48), (200, 40), (230, 36)], fill=INK, width=6)
        d.line([(150, 46), (198, 40), (226, 36)], fill=(224, 122, 44, 255), width=3)
        d.ellipse([138, 22, 158, 42], fill=(232, 180, 140, 255), outline=INK, width=2)
        d.pieslice([136, 16, 160, 36], 200, 20, fill=(22, 18, 20, 255))
    return im


def scooter():
    im = Image.new('RGBA', (260, 160), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    shadow(d, 130, 146, 100, 9)
    wheel(d, 52, 118, 22, 2)
    wheel(d, 200, 118, 22, 5)
    d.rounded_rectangle([70, 78, 168, 112], 10, fill=(70, 108, 150, 255), outline=INK, width=3)
    d.polygon([(48, 100), (78, 86), (86, 112), (52, 118)], fill=METAL_D, outline=INK)
    d.line([(168, 86), (206, 48)], fill=INK, width=5)
    d.line([(190, 40), (220, 36)], fill=INK, width=4)
    d.ellipse([78, 86, 150, 108], fill=(40, 70, 100, 255))
    d.ellipse([196, 28, 214, 46], fill=(255, 236, 170, 255), outline=INK, width=2)
    return im


def vend():
    im = Image.new('RGBA', (150, 260), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    shadow(d, 78, 246, 58, 8)
    d.rounded_rectangle([18, 16, 132, 244], 6, fill=(48, 78, 110, 255), outline=INK, width=3)
    d.rounded_rectangle([28, 28, 122, 150], 4, fill=(232, 226, 210, 255), outline=INK, width=2)
    cans = [(196, 64, 48), (60, 120, 180), (220, 180, 60), (70, 150, 90)]
    for r in range(4):
        for c in range(3):
            col = cans[(r + c) % 4] + (255,)
            x, y = 38 + c * 28, 40 + r * 26
            d.rounded_rectangle([x, y, x + 18, y + 20], 3, fill=col, outline=INK, width=1)
    d.rounded_rectangle([36, 168, 114, 196], 3, fill=(24, 22, 28, 255), outline=INK, width=2)
    d.ellipse([64, 206, 86, 228], fill=METAL_L, outline=INK, width=2)
    d.rectangle([28, 18, 122, 26], fill=(255, 196, 90, 255))
    return im


def save(im, name):
    # a light cool multiply so the prop sits in the night rather than popping
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 8:
                continue
            px[x, y] = (int(r * 0.92), int(g * 0.94 + 4), int(b * 0.98 + 6), a)
    path = os.path.join(OUT, name + '.webp')
    im.save(path, 'WEBP', quality=78, method=6)
    print(name, im.size, os.path.getsize(path))


def main():
    os.makedirs(OUT, exist_ok=True)
    save(jack(), 'jack')
    save(crate(), 'crate')
    save(cartons(), 'cartons')
    save(pallet(), 'pallet')
    save(cone(), 'cone')
    save(bike(False), 'bike')
    save(bike(True), 'bike_rider')
    save(scooter(), 'scooter')
    save(vend(), 'vend')


if __name__ == '__main__':
    main()
