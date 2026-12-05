#!/usr/bin/env python3
"""Kame-jii dialogue portraits (painted busts, 360x480 like portraits/*_neutral.webp), code-painted with PIL:
  portraits/fc_kame_neutral.webp   recovered (warm lamp light, kind tired eyes)
  portraits/fc_kameP_neutral.webp  turned (purple eyes, purple rim light + haze, finger pointed out of the frame)
Never GenerateImage / art/_unused_generated_DO_NOT_USE. Soft shading = blurred tone layers over flat cel shapes, ink lines on top."""
import os, math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops
OUT = Path(os.environ.get('KAME_PORT_OUT', str(Path(__file__).resolve().parents[2] / 'portraits')))
W, H, K = 360, 480, 3
def S(v): return int(round(v * K))
def P(pts): return [(S(x), S(y)) for x, y in pts]
INK = (34, 26, 24, 255)
def layer(): return Image.new('RGBA', (W * K, H * K), (0, 0, 0, 0))
def blur(im, r): return im.filter(ImageFilter.GaussianBlur(r * K))
def comp(base, top): base.alpha_composite(top); return base
def mask_of(fn):
    m = Image.new('L', (W * K, H * K), 0); fn(ImageDraw.Draw(m)); return m
def tone(base, m, col, r=6, a=1.0, clip=None):
    """a blurred tone patch (col) inside mask m (optionally clipped to clip mask)."""
    t = Image.new('RGBA', base.size, col); mm = blur(m, r) if r else m
    if clip is not None: mm = ImageChops.multiply(mm, clip)
    if a < 1: mm = mm.point(lambda v: int(v * a))
    t.putalpha(mm); base.alpha_composite(t)
def paint(turned):
    rnd = random.Random(7)
    im = Image.new('RGBA', (W * K, H * K), (24, 20, 28, 255)); d = ImageDraw.Draw(im)
    # background: dark night street, soft lamp glow (warm) or purple haze (turned)
    bgc = (150, 70, 210) if turned else (210, 150, 80)
    g = mask_of(lambda q: q.ellipse([S(40), S(-40), S(330), S(260)], fill=120)); tone(im, g, bgc + (255,), 60, 0.55)
    for i in range(900):  # canvas grain
        x, y = rnd.randrange(W * K), rnd.randrange(H * K); v = rnd.randrange(18, 40); d.point((x, y), fill=(v, v - 4, v + 6, 255))
    # ---- body: indigo samue jacket, white undershirt V
    JK, JKS, JKH = (46, 62, 104, 255), (28, 38, 70, 255), (74, 96, 146, 255)
    body = [(18, 480), (30, 392), (70, 352), (128, 330), (232, 330), (290, 352), (330, 392), (342, 480)]
    bm = mask_of(lambda q: q.polygon(P(body), fill=255))
    d.polygon(P(body), fill=JK)
    tone(im, mask_of(lambda q: q.polygon(P([(18, 480), (30, 392), (70, 352), (128, 330), (150, 480)]), fill=255)), JKS, 14, 0.9, bm)
    tone(im, mask_of(lambda q: q.polygon(P([(250, 340), (300, 360), (320, 420), (290, 480), (240, 480)]), fill=255)), JKH, 18, 0.55, bm)
    d.polygon(P([(146, 330), (214, 330), (180, 430)]), fill=(232, 224, 206, 255))
    tone(im, mask_of(lambda q: q.polygon(P([(146, 330), (180, 430), (170, 332)]), fill=255)), (196, 186, 166, 255), 6, 0.8)
    d.line(P([(136, 328), (196, 470)]), fill=INK, width=S(3)); d.line(P([(224, 328), (186, 420)]), fill=INK, width=S(3))
    d.line(P(body), fill=INK, width=S(3.5))
    # apron strap over the shoulder
    d.polygon(P([(96, 344), (116, 338), (150, 480), (126, 480)]), fill=(186, 160, 118, 255)); d.line(P([(96, 344), (126, 480)]), fill=INK, width=S(2.5)); d.line(P([(116, 338), (150, 480)]), fill=INK, width=S(2.5))
    # ---- neck
    d.polygon(P([(150, 270), (210, 270), (218, 334), (142, 334)]), fill=(196, 150, 116, 255)); d.line(P([(150, 270), (142, 334)]), fill=INK, width=S(3)); d.line(P([(210, 270), (218, 334)]), fill=INK, width=S(3))
    tone(im, mask_of(lambda q: q.polygon(P([(150, 270), (210, 270), (212, 300), (148, 300)]), fill=255)), (150, 104, 80, 255), 8, 0.8)
    # ---- head: bald, wide, lined
    SK, SKS, SKD, SKH = (224, 182, 146, 255), (192, 146, 112, 255), (160, 112, 86, 255), (246, 214, 184, 255)
    hb = [S(92), S(70), S(268), S(300)]
    hm = mask_of(lambda q: q.ellipse(hb, fill=255))
    d.ellipse(hb, fill=SK)
    tone(im, mask_of(lambda q: q.ellipse([S(60), S(110), S(170), S(320)], fill=255)), SKS, 20, 0.9, hm)          # shadow side
    tone(im, mask_of(lambda q: q.ellipse([S(140), S(240), S(250), S(330)], fill=255)), SKS, 18, 0.7, hm)         # jaw
    tone(im, mask_of(lambda q: q.ellipse([S(170), S(80), S(240), S(130)], fill=255)), SKH, 12, 0.9, hm)          # crown shine
    if turned: tone(im, mask_of(lambda q: q.ellipse([S(60), S(60), S(150), S(310)], fill=255)), (170, 90, 240, 255), 16, 0.55, hm)  # purple rim
    else: tone(im, mask_of(lambda q: q.ellipse([S(230), S(90), S(300), S(300)], fill=255)), (255, 196, 120, 255), 16, 0.35, hm)  # lamp rim
    d.ellipse(hb, outline=INK, width=S(3.5))
    # ears
    for ex, sg in ((92, -1), (268, 1)):
        e = [S(ex - 16), S(178), S(ex + 14), S(232)] if sg < 0 else [S(ex - 14), S(178), S(ex + 16), S(232)]
        d.ellipse(e, fill=SK, outline=INK, width=S(3)); d.arc([e[0] + S(6), e[1] + S(10), e[2] - S(6), e[3] - S(10)], 90 if sg > 0 else 270, 270 if sg > 0 else 90, fill=SKD, width=S(2.5))
    # white side hair tufts
    HR, HRS = (238, 236, 230, 255), (190, 186, 180, 255)
    for pts in ([(94, 150), (118, 146), (122, 200), (108, 214), (88, 196)], [(266, 150), (242, 146), (238, 200), (252, 214), (272, 196)]):
        d.polygon(P(pts), fill=HR); d.line(P(pts + [pts[0]]), fill=INK, width=S(2.5))
        for i in range(5): x0 = pts[0][0] + (pts[1][0] - pts[0][0]) * i / 5; d.line(P([(x0 + 3, 156), (x0 + 1, 200)]), fill=HRS, width=S(1.4))
    # forehead lines
    for y, w in ((122, 46), (134, 52), (146, 40)): d.arc([S(180 - w), S(y - 8), S(180 + w), S(y + 8)], 200, 340, fill=SKD, width=S(2))
    # hachimaki: twisted white towel round the brow, knot on his left
    TW, TWS = (248, 246, 240, 255), (196, 192, 184, 255)
    band = [(90, 150), (270, 150), (272, 172), (88, 172)]
    d.polygon(P(band), fill=TW)
    for i in range(9): x = 98 + i * 20; d.line(P([(x, 151), (x + 12, 171)]), fill=TWS, width=S(2.2))
    d.line(P(band + [band[0]]), fill=INK, width=S(3))
    d.ellipse([S(254), S(140), S(290), S(178)], fill=TW, outline=INK, width=S(3))
    d.polygon(P([(280, 168), (312, 214), (298, 222), (270, 176)]), fill=TWS, outline=INK); d.line(P([(280, 168), (312, 214), (298, 222), (270, 176), (280, 168)]), fill=INK, width=S(2.5))
    # brows: white, bushy, drawn down
    for sx in (-1, 1):
        cx = 180 + sx * 40
        br = [(cx - sx * 30, 196), (cx - sx * 4, 186), (cx + sx * 26, 190), (cx + sx * 28, 200), (cx - sx * 2, 198), (cx - sx * 30, 204)]
        d.polygon(P(br), fill=HR); d.line(P(br + [br[0]]), fill=INK, width=S(2))
        for i in range(4): x0 = cx - sx * 22 + sx * i * 12; d.line(P([(x0, 192), (x0 + sx * 8, 199)]), fill=HRS, width=S(1.2))
    # eyes
    for sx in (-1, 1):
        cx = 180 + sx * 40
        if turned:
            gl = mask_of(lambda q: q.ellipse([S(cx - 26), S(198), S(cx + 26), S(232)], fill=255)); tone(im, gl, (190, 100, 255, 255), 8, 0.9)
            d.ellipse([S(cx - 17), S(206), S(cx + 17), S(224)], fill=(250, 238, 255, 255), outline=INK, width=S(2.5))
            d.ellipse([S(cx - 9), S(207), S(cx + 9), S(223)], fill=(196, 104, 255, 255)); d.ellipse([S(cx - 4), S(211), S(cx + 4), S(219)], fill=(120, 40, 190, 255))
            d.ellipse([S(cx + 1), S(208), S(cx + 5), S(212)], fill=(255, 255, 255, 255))
        else:
            d.chord([S(cx - 17), S(204), S(cx + 17), S(228)], 180, 360, fill=(246, 240, 230, 255)); d.arc([S(cx - 17), S(204), S(cx + 17), S(228)], 180, 360, fill=INK, width=S(3))
            d.chord([S(cx - 7), S(206), S(cx + 7), S(222)], 180, 360, fill=(52, 36, 30, 255)); d.ellipse([S(cx + 1), S(209), S(cx + 4), S(212)], fill=(255, 255, 255, 255))
            d.line(P([(cx - 18, 217), (cx + 18, 217)]), fill=INK, width=S(2.5))
        d.arc([S(cx - 20), S(222), S(cx + 20), S(240)], 20, 160, fill=SKD, width=S(1.8))   # bags
        for i in range(3): d.line(P([(cx + sx * 22, 208 + i * 6), (cx + sx * 30, 204 + i * 8)]), fill=SKD, width=S(1.6))  # crow's feet
    # nose
    d.line(P([(184, 212), (190, 246), (178, 254)]), fill=SKD, width=S(2.6)); tone(im, mask_of(lambda q: q.ellipse([S(162), S(236), S(196), S(258)], fill=255)), SKS, 5, 0.7)
    d.arc([S(164), S(244), S(178), S(256)], 120, 260, fill=INK, width=S(2)); d.arc([S(184), S(244), S(198), S(256)], 280, 60, fill=INK, width=S(2))
    # nasolabial folds
    d.arc([S(132), S(232), S(178), S(296)], 120, 200, fill=SKD, width=S(2.2)); d.arc([S(182), S(232), S(228), S(296)], 340, 60, fill=SKD, width=S(2.2))
    # moustache + mouth + a little chin beard
    mo = [(142, 270), (166, 258), (180, 262), (194, 258), (218, 270), (210, 276), (190, 270), (180, 272), (170, 270), (150, 276)]
    d.polygon(P(mo), fill=HR); d.line(P(mo + [mo[0]]), fill=INK, width=S(2))
    for i in range(6): x0 = 150 + i * 12; d.line(P([(x0, 266), (x0 + 3, 273)]), fill=HRS, width=S(1.2))
    if turned: d.arc([S(162), S(274), S(198), S(292)], 200, 340, fill=INK, width=S(2.6)); d.chord([S(166), S(278), S(194), S(292)], 0, 180, fill=(70, 30, 40, 255))
    else: d.arc([S(164), S(272), S(196), S(288)], 20, 160, fill=(120, 66, 58, 255), width=S(2.6))
    d.polygon(P([(170, 294), (190, 294), (184, 306), (176, 306)]), fill=HR, outline=INK)
    # pointing hand (turned): coming up from the lower right, finger out of the frame toward the viewer
    if turned:
        arm = [(250, 480), (268, 420), (300, 392), (334, 400), (344, 480)]
        d.polygon(P(arm), fill=JK); d.line(P(arm), fill=INK, width=S(3.2))
        tone(im, mask_of(lambda q: q.polygon(P(arm), fill=255)), JKS, 10, 0.6)
        d.polygon(P([(272, 418), (300, 394), (318, 398), (292, 426)]), fill=JKH)   # rolled cuff
        fist = [S(262), S(352), S(318), S(404)]
        d.rounded_rectangle(fist, radius=S(16), fill=SK, outline=INK, width=S(3))
        for y in (366, 380, 392): d.line(P([(268, y), (290, y - 2)]), fill=SKD, width=S(2))
        fin = [(272, 356), (214, 330), (210, 342), (268, 372)]
        d.polygon(P(fin), fill=SK); d.line(P(fin + [fin[0]]), fill=INK, width=S(3)); d.arc([S(204), S(328), S(218), S(344)], 90, 270, fill=INK, width=S(2.4))
        d.line(P([(230, 340), (234, 349)]), fill=SKD, width=S(1.6))
        d.polygon(P([(298, 356), (318, 342), (324, 352), (306, 364)]), fill=SK, outline=INK)   # thumb
        tone(im, mask_of(lambda q: (q.rounded_rectangle(fist, radius=S(16), fill=255), q.polygon(P(fin), fill=255))), (170, 90, 240, 255), 10, 0.45)
        # dark pouring off him
        haze = mask_of(lambda q: [q.ellipse([S(x - 30), S(y - 50), S(x + 30), S(y + 50)], fill=90) for x, y in ((70, 300), (300, 260), (50, 420), (330, 440), (180, 40))])
        tone(im, haze, (120, 40, 190, 255), 26, 0.7)
    # vignette
    v = Image.new('L', im.size, 0); vd = ImageDraw.Draw(v); vd.ellipse([S(-60), S(-40), S(420), S(560)], fill=255); v = blur(v, 50)
    dark = Image.new('RGBA', im.size, (8, 6, 10, 255)); dark.putalpha(ImageChops.invert(v).point(lambda a: int(a * 0.75))); im.alpha_composite(dark)
    return im.resize((W, H), Image.Resampling.LANCZOS).convert('RGB')
def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for turned, n in ((False, 'fc_kame_neutral'), (True, 'fc_kameP_neutral')):
        p = OUT / (n + '.webp'); paint(turned).save(p, 'WEBP', quality=90, method=6); print('wrote', p)
if __name__ == '__main__': main()
