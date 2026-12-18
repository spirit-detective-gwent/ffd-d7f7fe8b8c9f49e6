"""Phone-resolution hand-drawn world props (Ch1 & Ch2).

Ink outline, cel shade, transparent ground. Long edge stays at or under 320 px
so a 390-wide phone does not decode a poster-sized texture. Run once; the
webp files in world/props/ are what the game blits.

bike.webp is the parked Rider motorcycle. The Bike Bay and the Riders'
street bikes both blit that file, so it is a full street / bosozoku bike
and not a city bicycle. bike_rider.webp is the same machine with the scout
on it. scooter.webp is the motor scooter the lane painters blit.
"""
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'world', 'props')
FONT = '/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf'

INK = (26, 20, 24, 255)
INK2 = (42, 28, 30, 255)
WOOD = (168, 118, 68, 255)
WOOD_D = (96, 62, 36, 255)
WOOD_L = (214, 168, 108, 255)
WOOD_H = (236, 200, 146, 255)
RED = (196, 48, 40, 255)
RED_D = (122, 28, 28, 255)
RED_L = (232, 96, 78, 255)
RED_H = (255, 176, 150, 255)
ORANGE = (226, 112, 36, 255)
ORANGE_D = (158, 64, 22, 255)
ORANGE_L = (255, 168, 96, 255)
METAL = (118, 124, 134, 255)
METAL_D = (52, 56, 64, 255)
METAL_L = (196, 202, 210, 255)
CHROME = (214, 220, 228, 255)
CHROME_D = (96, 102, 112, 255)
CHROME_L = (248, 250, 252, 255)
RUBBER = (24, 22, 26, 255)
RUBBER_L = (48, 46, 52, 255)
SEAT = (28, 24, 28, 255)
SEAT_L = (62, 54, 58, 255)
CARD = (214, 176, 122, 255)
CARD_D = (168, 124, 74, 255)
CARD_L = (236, 210, 164, 255)
CONE = (214, 96, 40, 255)
SKIN = (236, 186, 150, 255)
SKIN_D = (196, 140, 108, 255)


def _stroke(d, pts, fill, width):
    kw = {'fill': fill, 'width': width}
    if len(pts) >= 3:
        kw['joint'] = 'curve'
    d.line(pts, **kw)


class Art:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def shadow(self, cx, cy, rx, ry, alpha=86, blur=1.7):
        """No floating oval. plant() lays a 2px seam on the canvas bottom."""
        return

    def poly(self, pts, fill, ink=True, width=2, seed=1, amp=0.4):
        r = random.Random(seed)
        p = [(x + r.uniform(-amp, amp), y + r.uniform(-amp, amp)) for x, y in pts]
        self.d.polygon(p, fill=fill)
        if ink:
            _stroke(self.d, p + [p[0]], INK, width)
        return p

    def tube(self, a, b, w, fill, ink=True, ow=2):
        ax, ay = a
        bx, by = b
        dx, dy = bx - ax, by - ay
        L = math.hypot(dx, dy) or 1.0
        px, py = -dy / L * w * 0.5, dx / L * w * 0.5
        pts = [(ax + px, ay + py), (bx + px, by + py), (bx - px, by - py), (ax - px, ay - py)]
        self.d.polygon(pts, fill=fill)
        r = w * 0.5
        self.d.ellipse([ax - r, ay - r, ax + r, ay + r], fill=fill)
        self.d.ellipse([bx - r, by - r, bx + r, by + r], fill=fill)
        if ink:
            _stroke(self.d, pts + [pts[0]], INK, ow)
            self.d.ellipse([ax - r, ay - r, ax + r, ay + r], outline=INK, width=ow)
            self.d.ellipse([bx - r, by - r, bx + r, by + r], outline=INK, width=ow)

    def ell(self, box, fill, ink=True, width=2):
        if ink:
            self.d.ellipse(box, fill=fill, outline=INK, width=width)
        else:
            self.d.ellipse(box, fill=fill)

    def line(self, pts, fill, width):
        _stroke(self.d, pts, fill, width)

    def rect(self, box, fill, ink=True, width=2):
        if ink:
            self.d.rectangle(box, fill=fill, outline=INK, width=width)
        else:
            self.d.rectangle(box, fill=fill)

    def rrect(self, box, rad, fill, ink=True, width=2):
        kw = {'radius': rad, 'fill': fill}
        if ink:
            kw['outline'] = INK
            kw['width'] = width
        self.d.rounded_rectangle(box, **kw)

    def paste(self, im, xy):
        self.im.alpha_composite(im, xy)
        self.d = ImageDraw.Draw(self.im)


def tapered(a, p, q, w0, w1, fill, ink=True, width=2):
    """A limb or panel that thins from p to q. No round caps, so joints do not turn into balls."""
    ax, ay = p
    bx, by = q
    dx, dy = bx - ax, by - ay
    L = math.hypot(dx, dy) or 1.0
    px, py = -dy / L, dx / L
    pts = [
        (ax + px * w0 * 0.5, ay + py * w0 * 0.5),
        (bx + px * w1 * 0.5, by + py * w1 * 0.5),
        (bx - px * w1 * 0.5, by - py * w1 * 0.5),
        (ax - px * w0 * 0.5, ay - py * w0 * 0.5),
    ]
    a.poly(pts, fill, ink=ink, width=width, amp=0.15, seed=int(ax + ay + bx) & 1023)
    return pts


def arc_band(cx, cy, r0, r1, a0, a1, n=16):
    pts = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        pts.append((cx + math.cos(a) * r1, cy + math.sin(a) * r1))
    for i in range(n + 1):
        a = a1 - (a1 - a0) * i / n
        pts.append((cx + math.cos(a) * r0, cy + math.sin(a) * r0))
    return pts


def grain(d, box, seed, n=40, col=(110, 72, 40, 255)):
    """Opaque strokes. A translucent ImageDraw fill would punch a hole in the sprite."""
    r = random.Random(seed)
    x0, y0, x1, y1 = box
    if x1 <= x0 or y1 <= y0:
        return
    for _ in range(n):
        x = r.randint(x0, x1 - 1)
        y = r.randint(y0, y1 - 1)
        d.line([(x, y), (x + r.randint(6, 16), y + r.randint(-1, 1))], fill=col, width=1)


def nail(d, x, y):
    d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(70, 48, 32, 255), outline=INK, width=1)
    d.point((x - 1, y - 1), fill=(236, 214, 180, 255))


def stamp(base, text, xy, size, fill, angle=-4):
    font = ImageFont.truetype(FONT, size)
    probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))
    b = probe.textbbox((0, 0), text, font=font)
    w, h = b[2] - b[0] + 6, b[3] - b[1] + 6
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((3 - b[0], 3 - b[1]), text, font=font, fill=fill)
    im = im.rotate(angle, expand=True, resample=Image.Resampling.BICUBIC)
    base.alpha_composite(im, (int(xy[0]), int(xy[1])))


def spoked_wheel(a, cx, cy, r):
    d = a.d
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=RUBBER, outline=INK, width=2)
    d.ellipse([cx - r + 4, cy - r + 4, cx + r - 4, cy + r - 4], fill=RUBBER_L)
    # tread blocks
    for i in range(18):
        ang = i * math.tau / 18
        x0 = cx + math.cos(ang) * (r - 1)
        y0 = cy + math.sin(ang) * (r - 1)
        x1 = cx + math.cos(ang) * (r - 6)
        y1 = cy + math.sin(ang) * (r - 6)
        d.line([(x0, y0), (x1, y1)], fill=(12, 10, 14, 255), width=2)
    # rim and spoke bed
    d.ellipse([cx - r + 9, cy - r + 9, cx + r - 9, cy + r - 9], fill=CHROME, outline=INK, width=2)
    d.ellipse([cx - r + 14, cy - r + 14, cx + r - 14, cy + r - 14], fill=(18, 18, 22, 255))
    for i in range(8):
        ang = i * math.tau / 8 + 0.18
        d.line([(cx, cy), (cx + math.cos(ang) * (r - 16), cy + math.sin(ang) * (r - 16))], fill=CHROME, width=2)
    d.ellipse([cx - 7, cy - 7, cx + 7, cy + 7], fill=CHROME_L, outline=INK, width=2)
    d.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=METAL_D)
    # upper-left catchlight on the tyre and rim
    d.arc([cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1], 200, 250, fill=(90, 90, 98, 255), width=2)
    d.arc([cx - r + 10, cy - r + 10, cx + r - 10, cy + r - 10], 210, 250, fill=CHROME_L, width=2)


def mag_wheel(a, cx, cy, r):
    d = a.d
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=RUBBER, outline=INK, width=2)
    d.ellipse([cx - r + 5, cy - r + 5, cx + r - 5, cy + r - 5], fill=RUBBER_L)
    for i in range(14):
        ang = i * math.tau / 14
        d.line([
            (cx + math.cos(ang) * (r - 1), cy + math.sin(ang) * (r - 1)),
            (cx + math.cos(ang) * (r - 5), cy + math.sin(ang) * (r - 5)),
        ], fill=(12, 10, 14, 255), width=2)
    d.ellipse([cx - r + 8, cy - r + 8, cx + r - 8, cy + r - 8], fill=METAL_D, outline=INK, width=2)
    d.ellipse([cx - r + 14, cy - r + 14, cx + r - 14, cy + r - 14], fill=(16, 16, 18, 255))
    for i in range(3):
        ang = i * math.tau / 3 - 0.6
        a.poly(arc_band(cx, cy, 8, r - 16, ang - 0.28, ang + 0.28, 6), METAL_L, ink=True, width=1, amp=0)
    d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=CHROME, outline=INK, width=1)
    d.arc([cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1], 200, 255, fill=(110, 110, 118, 255), width=2)


def moto(rider=False):
    """Chunky Japanese street / bosozoku bike, nose to the right, mild 3/4."""
    W, H = 320, 202
    a = Art(W, H)
    a.shadow(168, 188, 132, 11, 90, 2.0)
    rx, ry, rr = 74, 158, 38
    fx, fy, fr = 246, 158, 38

    # far fork leg, tucked behind the front wheel
    a.tube((196, 78), (240, 150), 6, METAL_D, ow=2)
    spoked_wheel(a, rx, ry, rr)
    spoked_wheel(a, fx, fy, fr)

    # rear fender and tail lamp
    a.poly(arc_band(rx, ry, rr - 2, rr + 11, math.radians(150), math.radians(230), 14), (36, 28, 32, 255), width=2, amp=0.2, seed=3)
    a.ell([30, 132, 46, 146], (196, 36, 32, 255), width=2)
    a.ell([34, 136, 42, 142], (255, 120, 100, 255), ink=False)

    # swingarm and shock, near side
    a.tube((rx + 6, ry - 2), (128, 150), 8, METAL_D, ow=2)
    a.tube((112, 112), (126, 146), 6, METAL, ow=2)
    a.line([(114, 118), (116, 124), (114, 130), (116, 136), (114, 142)], INK, 1)

    # front fender
    a.poly(arc_band(fx, fy, fr - 1, fr + 10, math.radians(-150), math.radians(-20), 14), RED_D, width=2, amp=0.2, seed=4)
    a.line([(fx - 6, fy - fr - 2), (fx + 16, fy - fr + 6)], RED_H, 2)

    # near fork leg over the wheel, triple clamp
    a.tube((204, 74), (fx, fy), 7, (70, 74, 82, 255), ow=2)
    a.tube((198, 78), (214, 86), 8, METAL_D, ow=2)

    # engine in the open air under the tank: fins, cases, round cover
    a.rrect([134, 128, 206, 172], 8, (58, 62, 70, 255), width=2)
    for i, yy in enumerate(range(114, 132, 4)):
        a.rect([152, yy, 192, yy + 3], CHROME if i % 2 == 0 else METAL_D, width=1)
    a.ell([144, 136, 196, 170], METAL, width=2)
    a.ell([158, 144, 182, 162], (40, 44, 50, 255), width=2)
    a.line([(166, 146), (174, 152)], CHROME_L, 2)
    for bx, by in ((150, 142), (188, 142), (150, 164), (188, 164)):
        a.ell([bx - 2, by - 2, bx + 2, by + 2], CHROME_L, width=1)
    # short red downtube, mostly tucked behind the tank nose
    a.tube((198, 96), (176, 122), 7, RED_D, ow=2)

    # chrome exhaust leaving the front of the cases and running back
    a.tube((168, 124), (150, 156), 7, CHROME, ow=2)
    a.tube((150, 156), (92, 170), 8, CHROME, ow=2)
    a.line([(164, 120), (144, 150), (98, 164)], CHROME_L, 2)
    a.rrect([68, 158, 122, 178], 6, CHROME, width=2)
    a.rect([90, 160, 98, 176], CHROME_D, width=1)
    a.ell([60, 162, 74, 174], (16, 16, 18, 255), width=2)

    # chain run along the swingarm
    for i in range(6):
        x = 112 + i * 8
        a.ell([x, 152, x + 5, 158], METAL_D, width=1)

    # sculpted tank
    tank = [(114, 114), (104, 94), (124, 70), (162, 60), (200, 66), (216, 88), (206, 112), (164, 122)]
    a.poly(tank, RED, width=3, seed=7, amp=0.35)
    a.poly([(116, 96), (126, 74), (162, 64), (196, 70), (178, 90), (136, 98)], RED_L, ink=False, seed=8, amp=0.3)
    a.poly([(150, 108), (206, 110), (198, 120), (156, 120)], RED_D, ink=False, seed=9, amp=0.2)
    a.line([(128, 78), (168, 68), (198, 76)], RED_H, 2)
    # fuel cap
    a.ell([168, 62, 182, 72], CHROME, width=1)
    a.ell([172, 65, 178, 70], METAL_D, ink=False)
    # fox sticker on the tank (the Bike Bay line)
    a.rrect([146, 84, 170, 102], 3, (248, 244, 236, 255), width=1)
    a.poly([(152, 94), (155, 88), (158, 94)], (214, 96, 40, 255), ink=False, amp=0)
    a.poly([(160, 94), (163, 88), (166, 94)], (214, 96, 40, 255), ink=False, amp=0)
    a.ell([154, 93, 164, 100], (214, 96, 40, 255), ink=False)

    # stepped seat
    a.poly([(86, 96), (100, 78), (132, 72), (154, 80), (160, 96), (148, 110), (104, 112)], SEAT, width=2, seed=11, amp=0.3)
    a.poly([(96, 84), (124, 76), (148, 82), (120, 90)], SEAT_L, ink=False, amp=0.2, seed=12)
    a.line([(104, 86), (146, 90)], (110, 96, 100, 255), 1)

    # bars, grips, mirrors, headlight cowl
    a.tube((200, 70), (186, 46), 6, INK, ow=2)
    a.tube((186, 46), (224, 40), 6, INK, ow=2)
    a.rrect([214, 34, 232, 46], 4, SEAT, width=2)
    a.tube((196, 44), (184, 26), 3, METAL_D, ow=1)
    a.ell([174, 16, 196, 32], (186, 198, 210, 255), width=2)
    a.ell([178, 20, 188, 28], (140, 176, 200, 255), ink=False)
    # headlight
    a.ell([214, 78, 250, 114], RED_D, width=2)
    a.ell([220, 84, 244, 108], CHROME, width=2)
    a.ell([224, 88, 240, 104], (255, 236, 170, 255), width=1)
    a.ell([228, 92, 236, 100], CHROME_L, ink=False)
    # small turn lamp under the cowl
    a.ell([236, 108, 248, 118], (255, 150, 48, 255), width=1)

    if rider:
        _rider(a)
    return a.im


def _rider(a):
    """Scout in an orange jumpsuit: hip on the seat, boot on the peg, hands on the bars."""
    # peg under the engine, where the boot lands
    a.tube((158, 150), (184, 154), 5, METAL_D, ow=1)
    # far leg, mostly hidden behind the near one
    tapered(a, (112, 98), (142, 114), 10, 8, ORANGE_D)
    tapered(a, (142, 114), (160, 146), 8, 7, ORANGE_D)
    a.poly([(154, 142), (176, 144), (174, 154), (152, 152)], (18, 16, 18, 255), width=2, amp=0.1, seed=20)
    # torso, leaning over the back of the tank so the tank side stays visible
    a.poly([(104, 108), (122, 104), (162, 66), (148, 52), (128, 58), (98, 86)], ORANGE, width=2, seed=21, amp=0.3)
    a.poly([(110, 98), (140, 74), (154, 62), (130, 68), (106, 88)], ORANGE_L, ink=False, seed=22, amp=0.2)
    a.line([(108, 102), (126, 98)], INK, 2)
    # near leg: thigh forward, shin down to the peg. Overlaps hide the joint.
    tapered(a, (112, 104), (146, 118), 14, 12, ORANGE)
    tapered(a, (146, 118), (168, 150), 12, 10, ORANGE)
    a.ell([136, 110, 156, 128], ORANGE, ink=False)
    a.line([(118, 108), (140, 116)], ORANGE_L, 2)
    # boot on the peg, sole down, toe forward
    a.poly([(158, 144), (186, 146), (188, 156), (156, 158), (150, 150)], (22, 18, 20, 255), width=2, amp=0.15, seed=23)
    a.line([(158, 152), (184, 152)], (80, 72, 66, 255), 2)
    # arms. Far arm first, then the near arm as one taper so there is no ball elbow.
    tapered(a, (150, 60), (208, 44), 8, 6, ORANGE_D)
    tapered(a, (154, 66), (214, 46), 12, 8, ORANGE)
    a.line([(160, 62), (200, 48)], ORANGE_L, 2)
    a.ell([206, 38, 226, 52], (24, 20, 22, 255), width=2)
    # neck, head, cap with the brim toward the bars
    tapered(a, (148, 58), (148, 44), 9, 7, SKIN, width=1)
    a.ell([132, 18, 166, 50], SKIN, width=2)
    a.ell([136, 26, 152, 44], SKIN_D, ink=False)
    a.d.pieslice([130, 12, 168, 42], 200, 30, fill=(18, 16, 18, 255), outline=INK, width=2)
    a.poly([(158, 24), (184, 28), (180, 36), (156, 34)], (18, 16, 18, 255), width=2, amp=0.1, seed=24)
    a.ell([152, 32, 160, 38], (36, 26, 28, 255), ink=False)
    a.ell([154, 33, 157, 36], CHROME_L, ink=False)


def scooter():
    """Japanese street scooter: leg shield, floorboard, small thick tyres."""
    W, H = 300, 176
    a = Art(W, H)
    a.shadow(150, 164, 120, 10, 88, 1.8)
    rx, ry, rr = 70, 132, 28
    fx, fy, fr = 232, 132, 28
    # muffler sits behind the rear tyre; the wheel is drawn over its inner end
    a.rrect([18, 124, 78, 144], 7, CHROME, width=2)
    a.line([(28, 128), (70, 128)], CHROME_L, 2)
    a.ell([12, 126, 28, 142], (16, 16, 18, 255), width=2)
    mag_wheel(a, rx, ry, rr)
    mag_wheel(a, fx, fy, fr)
    # flat floorboard between the wheels
    a.poly([(96, 112), (196, 106), (204, 128), (100, 134)], (64, 66, 72, 255), width=2, seed=3, amp=0.25)
    a.poly([(104, 116), (190, 112), (194, 120), (108, 124)], (108, 110, 114, 255), ink=False, amp=0.15, seed=4)
    # rear cowl wrapped over the rear tyre, meeting the floor
    a.poly([(52, 118), (78, 96), (150, 90), (168, 108), (150, 126), (96, 128), (64, 124)], RED, width=2, seed=5, amp=0.3)
    a.poly([(70, 108), (120, 96), (146, 100), (110, 112)], RED_L, ink=False, amp=0.15, seed=6)
    a.poly(arc_band(rx, ry, rr - 4, rr + 6, math.radians(175), math.radians(250), 10), RED_D, width=2, amp=0, seed=2)
    a.ell([40, 108, 54, 122], (170, 36, 40, 255), width=1)
    # cushion sitting on the cowl, not floating above it
    a.poly([(78, 106), (96, 84), (148, 78), (162, 94), (150, 112), (96, 116)], SEAT, width=2, seed=7, amp=0.25)
    a.poly([(100, 92), (140, 84), (150, 96), (112, 102)], SEAT_L, ink=False, amp=0.1, seed=8)
    a.line([(104, 96), (144, 92)], (140, 120, 120, 255), 1)
    # rack bolted to the tail
    a.poly([(48, 86), (92, 80), (96, 92), (52, 98)], METAL_D, width=2, seed=9, amp=0.2)
    a.line([(60, 84), (60, 94)], METAL_L, 2)
    a.line([(76, 82), (76, 92)], METAL_L, 2)
    # front fender, then the leg shield over the top of the front wheel
    a.poly(arc_band(fx, fy, fr - 2, fr + 8, math.radians(-155), math.radians(-25), 10), METAL_D, width=2, amp=0, seed=10)
    shield = [(168, 124), (176, 86), (198, 52), (236, 46), (260, 68), (256, 116), (228, 132), (190, 126)]
    a.poly(shield, (236, 226, 206, 255), width=3, seed=11, amp=0.35)
    a.poly([(186, 100), (204, 60), (232, 54), (220, 90), (196, 104)], (255, 248, 236, 255), ink=False, seed=12, amp=0.2)
    a.poly([(200, 112), (246, 104), (242, 124), (196, 124)], (206, 186, 160, 255), ink=False, seed=13, amp=0.15)
    a.poly([(210, 66), (238, 60), (240, 76), (208, 82)], RED, width=2, amp=0.15, seed=14)
    # round headlight in the shield
    a.ell([210, 80, 244, 114], CHROME, width=2)
    a.ell([216, 86, 238, 108], (255, 240, 186, 255), width=1)
    a.ell([222, 92, 232, 102], CHROME_L, ink=False)
    # bars and one mirror
    a.tube((224, 54), (208, 34), 5, INK, ow=2)
    a.tube((208, 34), (248, 28), 5, INK, ow=2)
    a.rrect([240, 22, 256, 34], 4, SEAT, width=1)
    a.tube((214, 32), (200, 16), 3, METAL_D, ow=1)
    a.ell([188, 6, 210, 24], (186, 200, 212, 255), width=2)
    a.line([(194, 12), (202, 18)], (140, 170, 196, 255), 2)
    return a.im


def jack():
    """Hydraulic pallet jack, forks to the left, loop tiller to the right."""
    W, H = 320, 190
    a = Art(W, H)
    a.shadow(160, 174, 136, 10, 90, 1.8)
    # far fork (higher, shorter) then its load roller
    a.poly([(40, 96), (176, 88), (180, 104), (46, 112)], RED_D, width=2, seed=2, amp=0.35)
    a.line([(52, 98), (168, 92)], RED_L, 2)
    a.ell([28, 100, 46, 118], RUBBER, width=2)
    a.ell([33, 105, 41, 113], METAL, width=1)
    # near fork, tapered, with a worn top edge
    a.poly([(18, 124), (196, 114), (200, 134), (28, 146)], RED, width=3, seed=3, amp=0.4)
    a.poly([(24, 128), (188, 118), (190, 124), (30, 134)], RED_L, ink=False, seed=4, amp=0.25)
    a.line([(36, 130), (180, 122)], RED_H, 2)
    # scuffs
    rng = random.Random(5)
    for _ in range(7):
        x = rng.randint(50, 170)
        y = rng.randint(122, 132)
        a.line([(x, y), (x + rng.randint(8, 18), y + rng.randint(-1, 2))], (120, 36, 28, 255), 1)
    # linkage rod under the near fork
    a.tube((48, 140), (188, 132), 4, METAL_D, ow=1)
    # tip shoe and load roller
    a.poly([(16, 128), (40, 122), (48, 150), (22, 156)], METAL_D, width=2, seed=6, amp=0.25)
    a.ell([18, 142, 40, 164], RUBBER, width=2)
    a.ell([24, 148, 34, 158], CHROME, width=1)
    # pump body
    a.poly([(176, 70), (252, 60), (268, 148), (188, 158)], (184, 52, 36, 255), width=3, seed=7, amp=0.35)
    a.poly([(186, 78), (244, 68), (248, 96), (190, 104)], RED_L, ink=False, seed=8, amp=0.25)
    # hydraulic cylinder
    a.rrect([206, 78, 228, 132], 6, CHROME, width=2)
    a.rect([212, 82, 218, 128], CHROME_L, ink=False)
    a.ell([208, 72, 226, 86], METAL_D, width=2)
    # gauge
    a.ell([232, 96, 252, 116], CHROME, width=2)
    a.ell([237, 101, 247, 111], (255, 236, 180, 255), width=1)
    a.line([(242, 106), (246, 102)], INK, 1)
    # caution chip
    a.rrect([196, 118, 220, 132], 2, (232, 186, 48, 255), width=1)
    a.line([(200, 122), (216, 122)], INK, 1)
    a.line([(200, 126), (216, 126)], INK, 1)
    # steer wheel, polyurethane
    a.ell([228, 142, 264, 178], (214, 170, 110, 255), width=2)
    a.ell([238, 152, 254, 168], METAL_D, width=2)
    a.ell([243, 157, 249, 163], CHROME, ink=False)
    # tiller and the loop handle
    a.tube((236, 78), (286, 36), 7, METAL_D, ow=2)
    a.line([(232, 74), (282, 34)], METAL_L, 2)
    a.d.rounded_rectangle([274, 12, 312, 52], 14, outline=INK, width=6)
    a.d.rounded_rectangle([280, 18, 306, 46], 10, outline=(70, 66, 64, 255), width=2)
    # release lever inside the loop
    a.line([(286, 28), (300, 24)], INK, 2)
    return a.im


def crate():
    im_w, im_h = 210, 176
    a = Art(im_w, im_h)
    a.shadow(108, 162, 84, 9, 80, 1.6)
    # left, top, front. The near lip is one horizontal line on the floor.
    a.poly([(32, 50), (56, 68), (56, 166), (32, 142)], WOOD_D, width=2, seed=2, amp=0.35)
    a.poly([(32, 50), (156, 26), (180, 46), (56, 68)], WOOD_L, width=2, seed=3, amp=0.35)
    a.poly([(56, 68), (180, 46), (180, 166), (56, 166)], WOOD, width=3, seed=4, amp=0.3)
    # top planks, kept inside the lid
    a.line([(48, 46), (150, 30)], WOOD_D, 2)
    a.line([(52, 56), (160, 38)], WOOD_D, 2)
    # front slats
    for y in (84, 102, 120):
        a.line([(62, y), (172, y - 18)], WOOD_D, 2)
    grain(a.d, (60, 72, 174, 140), 11, 36, (120, 78, 44, 255))
    grain(a.d, (36, 56, 54, 130), 12, 12, (72, 46, 28, 255))
    # battens and nails
    a.rect([46, 78, 60, 166], WOOD_D, width=2)
    a.rect([158, 56, 172, 166], WOOD_D, width=2)
    for y in (86, 108, 130):
        nail(a.d, 53, y)
    for y in (66, 88, 110):
        nail(a.d, 165, y)
    # corner irons
    for box in ((32, 46, 46, 60), (166, 22, 182, 38), (166, 150, 182, 166), (30, 150, 46, 166)):
        a.rect(box, METAL, width=1)
    # stencil burned into the front boards
    a.d.rectangle([76, 94, 146, 124], outline=(70, 42, 24, 255), width=2)
    stamp(a.im, '貨物', (82, 96), 20, (62, 32, 18, 255), angle=-2)
    a.d = ImageDraw.Draw(a.im)
    return a.im


def cartons():
    """One shipping carton. The bay stamps this once per box in its stack."""
    a = Art(180, 168)
    a.shadow(92, 156, 74, 8, 78, 1.5)
    # side, top, front. Near lip is horizontal so the carton sits, it does not hover.
    a.poly([(28, 52), (48, 66), (48, 158), (28, 138)], CARD_D, width=2, seed=2, amp=0.35)
    a.poly([(28, 52), (128, 28), (148, 42), (48, 66)], CARD_L, width=2, seed=3, amp=0.35)
    a.line([(86, 40), (96, 60)], (140, 96, 54, 255), 2)  # flap seam, on the lid
    # packing tape: a band across the lid and down the front, opaque so it does not cut a hole
    a.poly([(74, 44), (90, 38), (102, 64), (84, 70)], (176, 132, 64, 255), width=1, amp=0.1, seed=8)
    a.poly([(80, 46), (88, 42), (96, 62), (88, 66)], (230, 196, 120, 255), ink=False, amp=0)
    # front
    a.poly([(48, 66), (148, 42), (148, 158), (48, 158)], CARD, width=3, seed=4, amp=0.3)
    a.rect([82, 66, 98, 158], (176, 132, 64, 255), width=1)
    a.rect([86, 66, 94, 158], (230, 196, 120, 255), ink=False)
    grain(a.d, (52, 70, 144, 134), 6, 22, (150, 110, 70, 255))
    # lower flap crease
    a.line([(54, 112), (142, 92)], (140, 96, 58, 255), 2)
    # shipping label
    a.rrect([70, 78, 126, 108], 2, (248, 244, 232, 255), width=1)
    stamp(a.im, '貨物', (76, 80), 16, (48, 32, 18, 255), angle=-2)
    a.d = ImageDraw.Draw(a.im)
    # up-arrows (this side up)
    a.poly([(132, 86), (140, 74), (148, 86), (144, 86), (144, 98), (136, 98), (136, 86)], (40, 40, 48, 255), width=1, amp=0)
    a.line([(48, 130), (62, 122)], (120, 82, 48, 255), 2)
    return a.im


def pallet():
    """Weathered timber pallet, deck on top, fork pockets in the front face."""
    a = Art(280, 156)
    a.shadow(140, 142, 120, 8, 76, 1.6)
    # stringers (three blocks) with fork gaps between them
    blocks = [(22, 96, 78, 136), (112, 100, 168, 136), (202, 96, 258, 136)]
    for i, (x0, y0, x1, y1) in enumerate(blocks):
        col = WOOD_D if i != 1 else (110, 74, 44, 255)
        a.rect([x0, y0, x1, y1], col, width=2)
        grain(a.d, (x0 + 4, y0 + 4, x1 - 4, y1 - 4), 20 + i, 10, (78, 50, 30, 255))
        # chamfer
        a.line([(x0 + 4, y0 + 3), (x1 - 4, y0 + 3)], WOOD_L, 2)
    # dark pocket mouths
    a.rect([78, 108, 112, 134], (28, 22, 20, 255), width=1)
    a.rect([168, 108, 202, 134], (28, 22, 20, 255), width=1)
    # deck boards, slats with gaps the floor can show through
    boards = [34, 52, 70, 88]
    for i, y in enumerate(boards):
        col = WOOD if i % 2 == 0 else WOOD_L
        a.poly([(18, y + 16), (262, y), (262, y + 12), (18, y + 28)], col, width=2, seed=30 + i, amp=0.25)
        a.line([(24, y + 18), (250, y + 4)], WOOD_H, 1)
        grain(a.d, (24, y + 2, 250, y + 24), 40 + i, 12, (130, 88, 48, 255))
    # nails where boards cross stringers
    for y in boards:
        for x in (40, 60, 130, 150, 220, 240):
            nail(a.d, x, y + 12)
    # a weathered grey patch and a split
    a.line([(70, 60), (96, 78)], (110, 100, 86, 255), 2)
    return a.im


def vend():
    """Night vending machine: backlit drink glass, coin slot, dispense flap."""
    a = Art(156, 280)
    a.shadow(78, 268, 58, 8, 80, 1.5)
    # side panel (3/4) then the face
    a.poly([(128, 22), (146, 34), (146, 250), (128, 242)], (28, 52, 78, 255), width=2, seed=2, amp=0.3)
    a.rrect([16, 14, 132, 252], 8, (36, 78, 118, 255), width=3)
    # lit marquee
    a.rect([24, 22, 124, 40], (232, 64, 48, 255), width=2)
    a.rect([24, 22, 124, 28], (255, 196, 90, 255), ink=False)
    a.ell([96, 24, 108, 36], (255, 244, 210, 255), width=1)
    # glass window, warm backlight
    a.rrect([26, 48, 122, 168], 4, (255, 228, 170, 255), width=2)
    a.rect([30, 52, 118, 164], (255, 214, 140, 255), ink=False)
    # shelves
    for y in (78, 106, 134):
        a.line([(32, y), (116, y)], (196, 150, 90, 255), 2)
    drinks = [
        ((196, 48, 48, 255), (255, 160, 140, 255)),
        ((48, 120, 70, 255), (170, 230, 180, 255)),
        ((210, 160, 48, 255), (255, 230, 160, 255)),
        ((48, 96, 180, 255), (170, 200, 255, 255)),
        ((120, 64, 48, 255), (210, 160, 130, 255)),
    ]
    for row in range(4):
        for col in range(3):
            body, hi = drinks[(row + col) % len(drinks)]
            x, y = 36 + col * 28, 56 + row * 28
            # bottle
            a.rrect([x, y, x + 16, y + 22], 4, body, width=1)
            a.rect([x + 4, y - 3, x + 12, y + 3], (230, 230, 234, 255), width=1)  # cap
            a.rect([x + 2, y + 4, x + 6, y + 16], hi, ink=False)
    # a narrow glass streak down the left of the window
    a.line([(40, 58), (46, 110), (40, 160)], (255, 248, 230, 255), 3)
    # selection column
    a.rrect([100, 56, 118, 120], 3, (20, 22, 28, 255), width=1)
    for i in range(6):
        yy = 62 + (i % 3) * 16
        xx = 104 + (i // 3) * 8
        a.ell([xx, yy, xx + 6, yy + 6], (220, 60, 54, 255) if i % 2 == 0 else (60, 160, 90, 255), width=1)
    # coin slot and return
    a.rrect([104, 126, 114, 150], 3, (12, 12, 16, 255), width=1)
    a.line([(108, 130), (108, 146)], CHROME_L, 1)
    a.ell([104, 152, 116, 164], CHROME, width=1)
    # dispense flap
    a.rrect([32, 182, 116, 214], 4, (18, 18, 22, 255), width=2)
    a.poly([(40, 188), (108, 188), (100, 206), (48, 206)], (48, 50, 56, 255), width=1, amp=0.2, seed=9)
    a.line([(46, 192), (100, 192)], (150, 150, 140, 255), 2)
    # feet
    a.rect([28, 244, 48, 254], METAL_D, width=1)
    a.rect([100, 244, 120, 254], METAL_D, width=1)
    # a cool rim light down the right stile
    a.line([(120, 48), (120, 240)], (186, 214, 232, 255), 2)
    return a.im


def cone():
    """The shaded yard cone. Same read as the one Ernest liked: band, base, highlight."""
    a = Art(96, 150)
    d = a.d
    d.ellipse([20, 128, 76, 144], fill=(0, 0, 0, 70))
    a.poly([(48, 16), (74, 124), (22, 124)], CONE, seed=8, amp=0.8, width=3)
    d.polygon([(44, 28), (58, 70), (40, 70)], fill=(240, 160, 110, 180))
    d.polygon([(30, 78), (66, 78), (70, 92), (26, 92)], fill=(242, 236, 220, 255))
    d.line([(30, 78), (66, 78), (70, 92), (26, 92), (30, 78)], fill=INK, width=2)
    d.rounded_rectangle([18, 118, 78, 132], 3, fill=(40, 40, 44, 255), outline=INK, width=2)
    d.line([(36, 40), (40, 70)], fill=(255, 220, 180, 90), width=2)
    return a.im


def plant(im):
    """Sit the solid body on the canvas floor.

    The game stretches each sprite to a floor-aligned rect and paints its own
    contact shadow under that rect. A soft oval inside the sprite, with empty
    rows under the box, reads as a floating object. Drop that oval, shift the
    body so its lowest solid pixel is 2 px above the canvas bottom, and paint
    a 2 px ambient-occlusion seam in those rows, touching the base.
    """
    im = im.convert('RGBA')
    w, h = im.size
    src = im.load()
    solid = [[src[x, y][3] >= 180 for x in range(w)] for y in range(h)]
    rows = [y for y in range(h) if any(solid[y])]
    if not rows:
        return im
    bs = rows[-1]
    keep = [[False] * w for _ in range(h)]
    for y in range(bs + 1):
        for x in range(w):
            if src[x, y][3] < 12:
                continue
            if solid[y][x]:
                keep[y][x] = True
                continue
            for dy in range(-2, 3):
                yy = y + dy
                if yy < 0 or yy > bs:
                    continue
                for dx in range(-2, 3):
                    xx = x + dx
                    if 0 <= xx < w and solid[yy][xx]:
                        keep[y][x] = True
                        break
                if keep[y][x]:
                    break
    shift = (h - 3) - bs
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    op = out.load()
    for y in range(h):
        for x in range(w):
            if not keep[y][x]:
                continue
            ny = y + shift
            if 0 <= ny < h - 2:
                op[x, ny] = src[x, y]
    # 2px seam only under pixels that already touch the floor. A mirror or a
    # lid must not grow its own shadow in the air.
    floor = -1
    for y in range(h - 1, -1, -1):
        if any(op[x, y][3] >= 180 for x in range(w)):
            floor = y
            break
    if floor < 0:
        return out
    for x in range(w):
        yb = -1
        for y in range(floor, max(-1, floor - 4), -1):
            if op[x, y][3] >= 180:
                yb = y
                break
        if yb < 0:
            continue
        if yb + 1 < h and op[x, yb + 1][3] < 160:
            op[x, yb + 1] = (18, 14, 16, 230)
        if yb + 2 < h and op[x, yb + 2][3] < 160:
            op[x, yb + 2] = (12, 10, 12, 210)
    return out


def save(im, name):
    im = plant(im)
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 8:
                continue
            px[x, y] = (int(r * 0.92), int(g * 0.94 + 4), int(b * 0.98 + 6), a)
    if max(w, h) > 320 or min(w, h) < 48:
        raise SystemExit('%s is %dx%d; long edge must be <= 320 and short edge >= 48' % (name, w, h))
    path = os.path.join(OUT, name + '.webp')
    im.save(path, 'WEBP', quality=90, method=6)
    print(name, im.size, os.path.getsize(path))


def main():
    os.makedirs(OUT, exist_ok=True)
    save(jack(), 'jack')
    save(crate(), 'crate')
    save(cartons(), 'cartons')
    save(pallet(), 'pallet')
    save(cone(), 'cone')
    save(moto(False), 'bike')
    save(moto(True), 'bike_rider')
    save(scooter(), 'scooter')
    save(vend(), 'vend')


if __name__ == '__main__':
    main()
