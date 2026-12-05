#!/usr/bin/env python3
"""Kame-jii dialogue portraits v2 (Erik t1324u): semi-realistic painted anime busts, 360x480, matching the painted style of
portraits/gouki_*.webp / c2punk_*.webp (dark background, form shading, hair detail). Code-painted with numpy + PIL:
a height field per form (skull, brow, cheekbones, nose, folds) lit by a warm key / cool fill / rim light, painted strokes for
hair, brows and moustache, canvas grain and a light paint filter. Never GenerateImage / art/_unused_generated_DO_NOT_USE.
  portraits/fc_kameP_neutral.webp  possessed: purple glowing eyes, hard empty glare, finger raised, purple smoke
  portraits/fc_kame_neutral.webp   recovered: tired gentle eyes, faint smile, warm lamp light
Look matches his sprite: bald, white twisted hachimaki, grey-white moustache + side hair, dark blue happi/samue, white undershirt."""
import os, math, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT = Path(os.environ.get('KAME_PORT_OUT', str(Path(__file__).resolve().parents[2] / 'portraits')))
W, H, K = 360, 480, 2
w, h = W * K, H * K
Y, X = np.mgrid[0:h, 0:w].astype(np.float32) / K   # coordinates in 1x px


def gauss(cx, cy, sx, sy, rot=0.0):
    c, s = math.cos(rot), math.sin(rot); dx, dy = X - cx, Y - cy; u = c * dx + s * dy; v = -s * dx + c * dy
    return np.exp(-(u * u) / (2 * sx * sx) - (v * v) / (2 * sy * sy))
def pmask(fn, blur=0.0):
    m = Image.new('L', (w, h), 0); fn(ImageDraw.Draw(m), K)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur * K))
    return np.asarray(m, np.float32) / 255.0
def P(pts): return [(x * K, y * K) for x, y in pts]
def stroke_mask(lines, width, blur=0.6):
    def f(d, k):
        for pts in lines: d.line(P(pts), fill=255, width=max(1, int(width * k)), joint='curve')
    return pmask(f, blur)
def normals(Hf):
    gy, gx = np.gradient(Hf * K)
    n = np.dstack([-gx, -gy, np.ones_like(Hf)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return n
def lit(n, key, keyc, fill, fillc, amb, rim=None, rimc=None, spec=0.0):
    L = np.array(key, np.float32); L /= np.linalg.norm(L); F = np.array(fill, np.float32); F /= np.linalg.norm(F)
    d = np.clip((n * L).sum(2), 0, 1)[..., None]; f = np.clip((n * F).sum(2), 0, 1)[..., None]
    out = amb + d * np.array(keyc) + f * np.array(fillc)
    if rim is not None:
        R = np.array(rim, np.float32); R /= np.linalg.norm(R); r = np.clip((n * R).sum(2), 0, 1) ** 3
        out = out + r[..., None] * np.array(rimc)
    if spec:
        Hh = L + np.array([0, 0, 1.0]); Hh /= np.linalg.norm(Hh); sp = np.clip((n * Hh).sum(2), 0, 1) ** 28 * spec
        out = out + sp[..., None]
    return out
def over(img, col, a):
    a = np.clip(a, 0, 1)[..., None]; col = np.asarray(col, np.float32)
    if col.ndim == 1: col = col[None, None, :]
    return img * (1 - a) + col * a
def noise(seed, scale, octaves=3):
    rng = np.random.default_rng(seed); acc = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(octaves):
        s = max(2, int(w / (scale / (2 ** o)) )); g = rng.standard_normal((int(h / w * s) + 2, s + 2)).astype(np.float32)
        im = Image.fromarray(((g - g.min()) / (np.ptp(g) + 1e-6) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        acc += amp * (np.asarray(im, np.float32) / 255 - 0.5); tot += amp; amp *= 0.5
    return acc / tot


def paint(turned):
    rng = random.Random(11 if turned else 5)
    # ---------------- background ----------------
    bg = np.zeros((h, w, 3), np.float32); bg[:] = (14, 12, 16)
    bg = over(bg, (34, 28, 36) if turned else (40, 32, 26), gauss(150, 120, 170, 200) * 0.9)
    bg += noise(1, 60)[..., None] * 10
    if turned:   # purple smoke wisps
        sm = np.zeros((h, w), np.float32)
        for i in range(5):
            x0 = [34, 318, 66, 296, 14][i]; ph = rng.uniform(0, 6); pts = []
            for t in range(60):
                y = 480 - t * 8; amp = 6 + t * 0.35
                pts.append((x0 + amp * math.sin(t * 0.21 + ph) + 5 * math.sin(t * 0.67 + ph * 2), y))
            sm = np.maximum(sm, stroke_mask([pts], 2.0 + (i % 2) * 1.5, 3.5) * (0.35 + 0.08 * i))
        sm = np.maximum(sm, np.clip(noise(41, 80) * 2.2, 0, 1) * (gauss(30, 300, 60, 220) + gauss(330, 300, 60, 220)) * 0.5)
        bg = over(bg, (150, 70, 210), sm * 0.75)
        bg = over(bg, (90, 30, 140), gauss(180, 250, 200, 220) * 0.25)
    img = bg.copy()
    KEY, FILL, RIM = (-0.55, -0.6, 0.6), (0.7, 0.1, 0.5), (0.9, -0.2, 0.1)
    keyc = np.array((235, 190, 150)) if not turned else np.array((200, 170, 170))
    rimc = np.array((120, 60, 190)) * (1.2 if turned else 0.0) + (np.array((255, 190, 110)) * 0.55 if not turned else 0)

    # ---------------- body: dark blue happi + white undershirt ----------------
    body = pmask(lambda d, k: d.polygon(P([(0, 480), (6, 410), (40, 364), (110, 334), (250, 334), (320, 364), (354, 410), (360, 480)]), fill=255), 0.8)
    folds = np.zeros((h, w), np.float32)
    for pts in ([(80, 360), (96, 420), (90, 480)], [(276, 360), (262, 420), (270, 480)], [(40, 400), (60, 480)], [(320, 400), (300, 480)], [(130, 350), (150, 400)]):
        folds -= stroke_mask([pts], 10, 6) * 6
    hb = (1 - ((X - 180) / 190) ** 2).clip(0) * 18 + folds + noise(3, 40) * 2
    nb = normals(hb)
    navy = np.array((34, 46, 82), np.float32) / 255
    cl = navy * lit(nb, KEY, keyc * 0.9, FILL, (40, 50, 80), 40, RIM, rimc * 0.6 if turned else (60, 50, 40)) / 255 * 255
    img = over(img, cl, body)
    # collar band (eri), crossing left over right, with stitching
    eri = pmask(lambda d, k: (d.polygon(P([(130, 340), (152, 338), (206, 480), (180, 480)]), fill=255), d.polygon(P([(230, 338), (210, 338), (186, 430), (200, 440)]), fill=255)), 0.6)
    img = over(img, (52, 68, 112), eri * 0.9)
    under = pmask(lambda d, k: d.polygon(P([(152, 338), (210, 338), (186, 428)]), fill=255), 0.6)
    sh = gauss(170, 360, 20, 40) * 0.45
    img = over(img, (214, 208, 196), under); img = over(img, (150, 140, 128), under * sh)
    img = over(img, (20, 24, 40), stroke_mask([[(130, 340), (180, 480)], [(230, 338), (186, 430)]], 1.6, 0.4) * 0.9)

    # ---------------- neck ----------------
    neck = pmask(lambda d, k: d.polygon(P([(140, 262), (220, 262), (232, 330), (262, 342), (98, 342), (128, 330)]), fill=255), 1.4)
    hn = (1 - ((X - 180) / 60) ** 2).clip(0) * 14
    sk_al = np.array((206, 156, 120), np.float32) / 255
    cn = sk_al * lit(normals(hn), KEY, keyc * 0.8, FILL, (70, 60, 60), 66, RIM, rimc * 0.5 if turned else (40, 30, 20))
    img = over(img, cn, neck); img = over(img, (70, 44, 34), neck * gauss(180, 262, 60, 22) * 0.75)   # jaw shadow
    img = over(img, (90, 60, 48), stroke_mask([[(166, 290), (172, 330)], [(194, 290), (188, 330)]], 3, 2) * neck * 0.5)  # tendons

    # ---------------- head height field ----------------
    hx, hy, ax, ay = 180, 188, 86, 112
    ex = ((X - hx) / ax) ** 2 + ((Y - hy) / ay) ** 2
    head = pmask(lambda d, k: d.ellipse([(hx - ax) * k, (hy - ay) * k, (hx + ax) * k, (hy + ay) * k], fill=255), 0.8)
    # jaw: narrow the lower face
    jaw = pmask(lambda d, k: d.polygon(P([(94, 200), (266, 200), (246, 268), (204, 296), (156, 296), (114, 268)]), fill=255), 2)
    head = np.maximum(head * (Y < 210) + head * jaw * (Y >= 210), 0)
    Hf = np.sqrt(np.clip(1 - ex, 0, 1)) * 60
    Hf += gauss(180, 168, 70, 8) * 5                       # brow ridge
    Hf -= gauss(146, 186, 16, 9) * 7 + gauss(214, 186, 16, 9) * 7   # eye sockets
    Hf += gauss(130, 212, 16, 12) * 6 + gauss(230, 212, 16, 12) * 6  # cheekbones
    Hf += gauss(181, 210, 9, 26) * 12 + gauss(181, 234, 13, 8) * 8   # nose bridge + tip
    Hf += gauss(181, 262, 30, 12) * 4                       # muzzle
    Hf -= stroke_mask([[(154, 226), (146, 252), (150, 272)], [(208, 226), (216, 252), (212, 272)]], 4, 3) * 3   # nasolabial folds
    for y0 in (118, 130, 142):                                # forehead lines (grooves)
        Hf -= stroke_mask([[(140, y0 + 3), (160, y0), (200, y0), (220, y0 + 3)]], 2.0, 1.2) * 2.2
    Hf += noise(7, 40) * 0.4
    nh = normals(Hf)
    skin = np.dstack([np.full((h, w), 0.93), np.full((h, w), 0.76), np.full((h, w), 0.62)]).astype(np.float32)
    redd = gauss(130, 228, 22, 14) + gauss(232, 228, 22, 14) + gauss(181, 236, 10, 8) * 0.8
    skin[..., 0] += redd * 0.05; skin[..., 1] -= redd * 0.05; skin[..., 2] -= redd * 0.04
    skin *= (1 + noise(9, 30)[..., None] * 0.03)
    if turned: skin = skin * np.array((0.9, 0.86, 0.95))
    cs = skin * lit(nh, KEY, keyc * 0.85, FILL, (80, 70, 100) if turned else (80, 70, 70), 70, RIM, rimc, spec=40 if not turned else 24)
    img = over(img, cs, head)
    img = over(img, (60, 36, 30), head * np.clip(ex - 0.82, 0, 1) * 2.4 * (X > hx))   # turning-edge shade
    # ears
    for exx, sg in ((96, -1), (264, 1)):
        em = pmask(lambda d, k, exx=exx: d.ellipse([(exx - 13) * k, 178 * k, (exx + 13) * k, 232 * k], fill=255), 0.8)
        img = over(img, (190, 130, 100) if sg < 0 else (150, 100, 80), em)
        img = over(img, (110, 66, 54), em * stroke_mask([[(exx - sg * 2, 186), (exx + sg * 4, 205), (exx - sg * 1, 224)]], 3, 1.2))

    # ---------------- side + back hair (white/grey strokes) ----------------
    hair = np.zeros((h, w), np.float32); hl = np.zeros((h, w), np.float32)
    for side in (-1, 1):
        base_x = 180 + side * 80
        for i in range(70):
            y0 = rng.uniform(150, 206); x0 = base_x + side * rng.uniform(-10, 6) - side * (y0 - 150) * 0.08
            L1 = rng.uniform(14, 34); bend = rng.uniform(-4, 4)
            pts = [(x0, y0), (x0 + side * 3 + bend, y0 + L1 * 0.5), (x0 + side * 2 + bend * 1.5, y0 + L1)]
            m = stroke_mask([pts], rng.uniform(1.0, 2.2), 0.4)
            (hl if i % 3 == 0 else hair)[:] = np.maximum(hl if i % 3 == 0 else hair, m)
    img = over(img, (120, 118, 116), hair * 0.95); img = over(img, (232, 230, 226), hl * 0.95)
    img = over(img, (60, 56, 56), hair * gauss(180, 215, 120, 12) * 0.4)

    # ---------------- brows ----------------
    brow = np.zeros((h, w), np.float32)
    for side in (-1, 1):
        cx = 180 + side * 36
        for i in range(26):
            t = i / 25; x0 = cx - side * 26 + side * t * 50
            if turned: y0 = 172 + (1 - t) * (-2) + t * 6 + rng.uniform(-1.5, 1.5)   # pulled down to the nose: hard glare
            else: y0 = 172 - math.sin(t * math.pi) * 5 + t * 4 + rng.uniform(-1.5, 1.5)
            pts = [(x0, y0 + 3), (x0 + side * rng.uniform(4, 9), y0 - rng.uniform(1, 4))]
            brow = np.maximum(brow, stroke_mask([pts], rng.uniform(1.4, 2.6), 0.3))
    img = over(img, (70, 64, 60), brow * 0.6); img = over(img, (224, 222, 216), brow * 0.85 * (noise(13, 6) > -0.05))

    # ---------------- eyes ----------------
    for side in (-1, 1):
        cx, cy = 180 + side * 37, 192
        img = over(img, (60, 34, 30), gauss(cx, cy - 2, 20, 9) * 0.45)        # socket shade
        if turned:
            lid = pmask(lambda d, k, cx=cx, cy=cy: d.polygon(P([(cx - 17, cy + 1), (cx - 6, cy - 4), (cx + 10, cy - 4), (cx + 17, cy), (cx + 8, cy + 5), (cx - 8, cy + 5)]), fill=255), 0.5)
            img = over(img, (236, 224, 244), lid)
            img = over(img, (180, 90, 255), gauss(cx, cy, 14, 9) * 0.55)          # bloom
            iris = pmask(lambda d, k, cx=cx, cy=cy: d.ellipse([(cx - 6) * k, (cy - 5) * k, (cx + 6) * k, (cy + 6) * k], fill=255), 0.3) * lid
            img = over(img, (196, 110, 255), iris); img = over(img, (255, 236, 255), gauss(cx, cy, 2.0, 2.0) * 0.95)   # empty white-hot centre, no pupil
            img = over(img, (26, 16, 26), stroke_mask([[(cx - 18, cy + 1), (cx - 6, cy - 5), (cx + 10, cy - 5), (cx + 18, cy)]], 2.4, 0.4))   # hard upper lid line
            img = over(img, (170, 90, 240), gauss(cx, cy, 30, 16) * 0.22)
        else:
            lid = pmask(lambda d, k, cx=cx, cy=cy: d.polygon(P([(cx - 16, cy + 2), (cx - 6, cy - 1), (cx + 8, cy - 1), (cx + 16, cy + 2), (cx + 8, cy + 5), (cx - 8, cy + 5)]), fill=255), 0.5)
            img = over(img, (226, 214, 200), lid)
            iris = pmask(lambda d, k, cx=cx, cy=cy: d.ellipse([(cx - 5) * k, (cy - 3) * k, (cx + 5) * k, (cy + 7) * k], fill=255), 0.3) * lid
            img = over(img, (88, 58, 40), iris); img = over(img, (30, 20, 16), gauss(cx, cy + 2, 2, 2) * lid)
            img = over(img, (255, 250, 240), gauss(cx + 2, cy + 1, 1.2, 1.2) * 0.9)
            img = over(img, (42, 28, 24), stroke_mask([[(cx - 17, cy + 2), (cx - 6, cy - 2), (cx + 8, cy - 2), (cx + 17, cy + 2)]], 2.6, 0.4))  # heavy tired lid
            img = over(img, (120, 76, 60), stroke_mask([[(cx - 14, cy + 9), (cx, cy + 11), (cx + 14, cy + 9)]], 1.4, 0.8) * 0.8)   # bags
            for j in range(3): img = over(img, (130, 84, 66), stroke_mask([[(cx + side * 19, cy + j * 4 - 2), (cx + side * 27, cy + j * 6 - 5)]], 1.2, 0.6) * 0.6)  # crow's feet (smile)
    # ---------------- nose / mouth / moustache ----------------
    img = over(img, (96, 56, 44), stroke_mask([[(172, 238), (176, 242), (186, 242), (190, 238)]], 2.0, 0.8) * 0.75)    # nostrils
    must = np.zeros((h, w), np.float32); mshade = np.zeros((h, w), np.float32)
    for side in (-1, 1):
        for i in range(60):
            t = rng.random(); x0 = 181 + side * (2 + t * 26); y0 = 246 + t * 6 + rng.uniform(-2, 2)
            pts = [(x0, y0), (x0 + side * rng.uniform(3, 8), y0 + rng.uniform(8, 16))]
            (must if i % 4 else mshade)[:] = np.maximum(must if i % 4 else mshade, stroke_mask([pts], rng.uniform(1.2, 2.2), 0.3))
    img = over(img, (80, 74, 70), mshade * 0.9); img = over(img, (196, 194, 190), must * 0.95); img = over(img, (236, 234, 230), must * gauss(166, 250, 14, 6) * 0.6)
    if turned:
        img = over(img, (60, 24, 30), stroke_mask([[(166, 270), (181, 268), (196, 270)]], 2.6, 0.5))     # flat, hard mouth
        img = over(img, (120, 70, 60), stroke_mask([[(170, 276), (192, 276)]], 2, 1.2) * 0.4)
    else:
        img = over(img, (110, 56, 50), stroke_mask([[(164, 268), (172, 271), (181, 272), (190, 271), (198, 267)]], 2.4, 0.5))  # faint smile
        img = over(img, (170, 100, 86), stroke_mask([[(172, 276), (190, 276)]], 3, 1.5) * 0.4)
    img = over(img, (200, 198, 194), stroke_mask([[(176, 284), (178, 296)], [(184, 284), (183, 296)], [(180, 284), (180, 298)]], 1.6, 0.4) * 0.85)  # chin tuft

    # ---------------- hachimaki: twisted white towel, knot on his left ----------------
    band = pmask(lambda d, k: d.polygon(P([(94, 146), (180, 138), (266, 146), (268, 166), (180, 158), (92, 166)]), fill=255), 0.6)
    tw = (np.sin((X * 0.16 - Y * 0.42)) * 0.5 + 0.5)
    hb2 = (1 - ((X - 180) / 96) ** 2).clip(0) * 20 + tw * 3
    cb = np.array((0.96, 0.95, 0.92)) * lit(normals(hb2), KEY, keyc * 1.05, FILL, (80, 80, 90), 70, RIM, rimc * 0.5 if turned else (50, 40, 30))
    img = over(img, cb, band); img = over(img, (160, 158, 160), band * np.clip(0.3 - tw, 0, 0.3) * 1.6)
    img = over(img, (60, 40, 34), gauss(180, 170, 80, 4) * head * 0.35)   # contact shadow under the band
    knot = pmask(lambda d, k: d.ellipse([254 * k, 136 * k, 284 * k, 168 * k], fill=255), 0.6)
    img = over(img, (220, 218, 212), knot); img = over(img, (150, 146, 144), knot * gauss(276, 160, 8, 8) * 0.7)
    tails = pmask(lambda d, k: (d.polygon(P([(272, 160), (300, 206), (288, 212), (264, 166)]), fill=255), d.polygon(P([(266, 164), (282, 214), (272, 216), (258, 168)]), fill=255)), 0.6)
    img = over(img, (200, 198, 194), tails); img = over(img, (120, 118, 118), tails * (X > 284) * 0.5)

    # ---------------- raised finger (possessed) ----------------
    if turned:
        arm = pmask(lambda d, k: d.polygon(P([(236, 480), (252, 410), (300, 384), (338, 396), (350, 480)]), fill=255), 0.8)
        ha = (1 - ((X - 296) / 60) ** 2).clip(0) * 14 + noise(21, 30) * 2
        img = over(img, navy * lit(normals(ha), KEY, keyc * 0.8, FILL, (40, 40, 70), 34, RIM, rimc * 0.6) , arm)
        img = over(img, (60, 80, 128), pmask(lambda d, k: d.polygon(P([(254, 408), (300, 384), (312, 394), (266, 420)]), fill=255), 0.6) * 0.9)  # rolled cuff
        palm = pmask(lambda d, k: d.polygon(P([(258, 350), (316, 340), (326, 372), (318, 404), (268, 408), (256, 380)]), fill=255), 0.8)
        curl = pmask(lambda d, k: [d.ellipse([(x - 12) * k, (y - 8) * k, (x + 12) * k, (y + 8) * k], fill=255) for x, y in ((300, 352), (304, 368), (302, 384))], 0.6)
        thumb = pmask(lambda d, k: d.polygon(P([(262, 372), (282, 360), (294, 368), (276, 386)]), fill=255), 0.6)
        fing = pmask(lambda d, k: d.polygon(P([(272, 352), (276, 270), (282, 260), (290, 262), (294, 272), (292, 352)]), fill=255), 0.7)
        hf = gauss(292, 378, 30, 30) * 14 + np.exp(-((X - 284) / 7) ** 2) * 9 * fing + curl * 4
        hand = np.clip(palm + curl + thumb + fing, 0, 1)
        img = over(img, skin * lit(normals(hf), KEY, keyc * 0.85, FILL, (80, 70, 100), 66, RIM, rimc * 1.2, spec=16), hand)
        img = over(img, (120, 72, 62), stroke_mask([[(290, 360), (312, 360)], [(292, 376), (314, 376)], [(272, 380), (288, 370)]], 1.4, 0.6) * hand * 0.8)
        img = over(img, (130, 80, 68), stroke_mask([[(277, 300), (291, 300)], [(277, 326), (292, 326)]], 1.2, 0.5) * fing * 0.7)
        img = over(img, (250, 220, 210), gauss(285, 266, 3, 3) * 0.45)
        img = over(img, (34, 22, 22), np.clip((np.abs(np.gradient(hand)[0]) + np.abs(np.gradient(hand)[1])) * 6, 0, 1) * 0.55)
        img = over(img, (170, 90, 240), gauss(284, 300, 30, 70) * 0.25)  # purple pouring off the hand
    else:
        img = over(img, (255, 200, 130), gauss(80, 60, 120, 140) * 0.12)   # warm lantern glow

    # ---------------- finish: soft ink edges, grain, vignette, slight paint blur ----------------
    edge = np.abs(np.gradient(head)[0]) + np.abs(np.gradient(head)[1])
    img = over(img, (26, 18, 18), np.clip(edge * 6, 0, 1) * 0.6)
    img += noise(31, 4, 2)[..., None] * 6
    vg = gauss(180, 220, 210, 260); img = img * (0.45 + 0.55 * vg[..., None])
    out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)).resize((W, H), Image.LANCZOS)
    return out.filter(ImageFilter.UnsharpMask(1.2, 60, 2))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for turned, n in ((False, 'fc_kame_neutral'), (True, 'fc_kameP_neutral')):
        p = OUT / (n + '.webp'); paint(turned).save(p, 'WEBP', quality=92, method=6); print('wrote', p)
if __name__ == '__main__': main()
