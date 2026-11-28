#!/usr/bin/env python3
"""v6568-tourney: handmade dialogue busts (portraits/<key>_neutral.webp, 360x480) for the new Shonen Showdown characters, in the existing
painted-bust style and by the same method as tools/hhch2/paint_busts.py (its helpers are reused): start from a painted bust with the right
age / framing / light, repaint hair, clothes and the backdrop to the character's own sprite colours (the brushwork's own light is kept), then
hand-draw the props that make them themselves. Every key is its OWN file. Usage: python3 tools/tourney/paint_busts.py [key ...]"""
import sys, importlib.util
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ROOT = Path(__file__).resolve().parents[2]
_sp = importlib.util.spec_from_file_location('hb', ROOT / 'tools/hhch2/paint_busts.py'); hb = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(hb)
Bust, poly_mask, ell_mask, soft, hue_in, layer, K, shade_fill, ink, arc_pts, ground, clip, brush = (hb.Bust, hb.poly_mask, hb.ell_mask, hb.soft, hb.hue_in, hb.layer, hb.K,
    hb.shade_fill, hb.ink, hb.arc_pts, hb.ground, hb.clip, hb.brush)
P = ROOT / 'portraits'; W, H, SS = 360, 480, 3
def sil(pts, blur=3):  # the figure silhouette (head + shoulders), for a backdrop repaint
    return poly_mask(pts, blur)
def backdrop(b, pts, col, smooth=15):  # repaint everything outside the silhouette to col (flattened, so smoke / glare goes away)
    m = 1 - sil(pts)
    b.tint(m, col, gamma=0.6, smooth=smooth)

def shin():  # Ota Shin, 12, the kid on the fighting cabinet: green bomber over a yellow tee, red cap on backwards, an arcade token in his fingers
    b = Bust('gachakid')
    shirt = poly_mask([(0, 480), (0, 330), (60, 300), (150, 278), (190, 290), (240, 278), (300, 290), (360, 320), (360, 480)], 1.2)
    shirt *= 1 - poly_mask([(48, 236), (96, 226), (150, 290), (140, 340), (96, 352), (56, 320)], 1)  # not the hand
    b.tint(soft(shirt * ~(b.skin() & (b.s < 0.5)), 1.0), '#456f3c', gamma=1.05, smooth=7)
    L, d = layer()
    tee = [(162, 288), (236, 284), (224, 318), (176, 320)]; shade_fill(L, tee, (240, 206, 70, 255), (200, 160, 40, 255)); ink(d, tee, 1.8, close=True)
    ink(d, [(200, 320), (204, 480)], 2.6, (36, 46, 32, 220))  # zip
    for pts in ([(150, 300), (170, 340), (200, 322)], [(250, 296), (236, 340), (204, 322)]): ink(d, pts, 2.6, (40, 58, 36, 230))  # collar
    ink(d, [(300, 470), (360, 470)], 5, (210, 120, 40, 230))
    cap = arc_pts(176, 88, 104, 58, 186, 354) + [(282, 96), (70, 98)]
    shade_fill(L, cap, (218, 56, 48, 255), (150, 28, 26, 255)); ink(d, cap, 2.4, close=True)
    for a in (220, 270, 320): ink(d, [(176, 32), (176 + 100 * np.cos(np.radians(a)), 88 + 54 * np.sin(np.radians(a)) + 6)], 1.4, (120, 20, 20, 170))
    d.rectangle(K([(150, 82), (200, 96)]), fill=(28, 24, 24, 255))  # the snap strap at the back (worn backwards)
    brim = [(262, 92), (318, 74), (330, 90), (276, 108)]; shade_fill(L, brim, (186, 40, 36, 255), (110, 20, 20, 255)); ink(d, brim, 2.2, close=True)
    # the gacha ball becomes a brass arcade token with a fox stamp
    d.ellipse(K([(80, 230), (152, 302)]), fill=(214, 168, 60, 255)); ink(d, arc_pts(116, 266, 36, 36, 0, 360), 2.4)
    d.ellipse(K([(92, 242), (140, 290)]), outline=(150, 108, 30, 255), width=3 * SS)
    ink(d, [(104, 278), (116, 250), (128, 278), (116, 270), (104, 278)], 2.2, (140, 96, 24, 255))
    ink(d, [(94, 252), (104, 244)], 1.6, (255, 240, 190, 220))
    b.over(L.filter(ImageFilter.GaussianBlur(0.55 * SS)))
    return b.img()

def takeru():  # Mizushima Takeru, the top player: charcoal track jacket with cyan piping, black tee, headphones round the neck
    b = Bust('c2hustler')
    jk = poly_mask([(0, 240), (360, 240), (360, 480), (0, 480)], 1) * hue_in(b.h, 200, 250) * (b.s > 0.35)
    b.tint(soft(jk, 1.0), '#363a44', gamma=1.1, smooth=5)
    band = poly_mask([(90, 240), (150, 250), (150, 480), (90, 480)], 1) + poly_mask([(230, 240), (290, 240), (300, 480), (232, 480)], 1)
    band = np.clip(band, 0, 1) * (b.s < 0.25) * (b.v > 0.45)
    b.tint(soft(band, 0.8), '#3fc6d8', gamma=0.8)
    chk = poly_mask([(136, 300), (236, 300), (236, 480), (136, 480)], 1) * ~b.skin()
    b.tint(soft(chk, 1.0), '#1d1e24', gamma=0.35, smooth=21)
    L, d = layer()
    ink(d, arc_pts(186, 256, 82, 40, 0, 180), 7, (36, 38, 46, 255))
    for side in (-1, 1):  # headphones resting on the collar
        cx = 186 + side * 80
        cup = arc_pts(cx, 258, 24, 30, 0, 360); shade_fill(L, cup, (66, 70, 80, 255), (24, 26, 32, 255)); ink(d, cup, 2.4, close=True)
        d.ellipse(K([(cx - 10, 246), (cx + 10, 270)]), fill=(68, 208, 224, 255))
    b.over(L.filter(ImageFilter.GaussianBlur(0.55 * SS)))
    return b.img()

def nene():  # Oshiro Nene: dark teal hair in a high pony, pink hoodie, teal star clips
    b = Bust('mina')
    hairR = np.clip(poly_mask([(40, 0), (340, 0), (340, 400), (270, 380), (262, 120), (100, 120), (90, 380), (30, 380)]) + poly_mask([(90, 0), (280, 0), (270, 130), (100, 130)]), 0, 1)
    hair = hairR * hue_in(b.h, 290, 40) * (b.s > 0.22) * (b.v > 0.22) * ~(b.skin() & (b.v > 0.55) & (b.s < 0.45))
    hair *= 1 - poly_mask([(120, 120), (250, 120), (250, 270), (120, 270)], 1)
    b.tint(soft(hair, 1.4), '#2c4650', gamma=1.0, smooth=5)
    body = poly_mask([(0, 480), (10, 320), (90, 272), (140, 262), (230, 262), (290, 280), (350, 320), (360, 480)], 1.2) * ~(b.skin() & (b.s > 0.22) & (b.v > 0.5))
    b.tint(soft(body, 1.4), '#e98ab2', gamma=0.7, smooth=21)
    L, d = layer()
    hood = [(120, 280), (156, 262), (186, 300), (216, 262), (252, 280), (240, 318), (186, 330), (132, 318)]
    shade_fill(L, hood, (246, 172, 204, 255), (214, 114, 156, 255)); ink(d, hood, 2.2, close=True)
    for x in (168, 204):
        ink(d, [(x, 326), (x - 2, 400)], 2.6, (250, 245, 250, 255)); d.ellipse(K([(x - 7, 396), (x + 4, 408)]), fill=(250, 245, 250, 255))
    ink(d, [(110, 440), (250, 440)], 2.2, (160, 70, 110, 220))
    for cx, cy in ((122, 112), (140, 92)):
        st = [(cx + 13 * np.cos(np.radians(a)) * (1 if i % 2 == 0 else 0.45), cy + 13 * np.sin(np.radians(a)) * (1 if i % 2 == 0 else 0.45)) for i, a in enumerate(range(-90, 270, 36))]
        d.polygon(K(st), fill=(72, 214, 200, 255)); ink(d, st, 1.6, close=True)
    b.over(L.filter(ImageFilter.GaussianBlur(0.55 * SS)))
    return b.img()

def gan():  # Tsukada Gan: maroon tracksuit with white stripes, a white sweatband
    b = Bust('bully2')
    backdrop(b, [(70, 480), (60, 200), (90, 40), (180, 0), (280, 40), (300, 200), (300, 480)], '#20141a', smooth=21)
    jk = poly_mask([(0, 170), (130, 220), (140, 480), (0, 480)], 1.5) + poly_mask([(240, 220), (360, 170), (360, 480), (232, 480)], 1.5)
    jk = np.clip(jk, 0, 1) * (b.v < 0.35) * ~b.skin()
    b.tint(soft(jk, 1.2), '#7a2232', gamma=0.7, lift=0.03)
    L, d = layer()
    for x0, x1 in ((60, 80), (300, 280)):
        for k in (0, 1):
            dx = (k * 12) * (1 if x0 < 180 else -1)
            ink(d, [(x0 + dx, 200), (x1 + dx - (40 if x0 < 180 else -40), 480)], 4, (236, 232, 228, 235))
    band = [(118, 70), (246, 70), (250, 94), (114, 94)]; shade_fill(L, band, (246, 244, 240, 255), (200, 196, 190, 255)); ink(d, band, 2, close=True)
    ink(d, [(170, 74), (176, 90)], 2, (200, 40, 50, 255)); ink(d, [(182, 74), (188, 90)], 2, (200, 40, 50, 255))
    b.over(L.filter(ImageFilter.GaussianBlur(0.55 * SS)))
    return b.img()

def ren():  # Kirishima Ren: silver-gray knit beanie, black jacket, violet scarf, a little mask pin
    b = Bust('c2runner')
    hairR = poly_mask([(60, 0), (300, 0), (300, 150), (250, 132), (120, 132), (60, 160)]) * (1 - poly_mask([(110, 134), (260, 134), (260, 300), (110, 300)]))
    hair = hairR * hue_in(b.h, 300, 40) * (b.s > 0.15) * ~(b.skin() & (b.v > 0.5) & (b.s < 0.5))
    b.tint(soft(hair, 1.6), '#b8b8c8', gamma=0.9, smooth=5)
    jk = poly_mask([(0, 280), (360, 280), (360, 480), (0, 480)], 1) * hue_in(b.h, 330, 30) * (b.s > 0.3) * (1 - poly_mask([(120, 140), (250, 140), (250, 300), (120, 300)]))
    b.tint(soft(jk, 1.0), '#2a2a34', gamma=0.9, smooth=5)
    L, d = layer()
    scarf = [(104, 292), (150, 306), (186, 312), (222, 306), (262, 292), (272, 330), (232, 356), (186, 362), (140, 356), (96, 330)]
    shade_fill(L, scarf, (146, 92, 206, 255), (88, 46, 142, 255)); ink(d, scarf, 2.2, close=True)
    tail = [(216, 344), (250, 340), (262, 470), (230, 474)]; shade_fill(L, tail, (128, 78, 188, 255), (70, 36, 120, 255)); ink(d, tail, 2.2, close=True)
    for y in (446, 458): ink(d, [(230, y), (262, y - 2)], 1.4, (200, 170, 240, 200))
    m = [(276, 392), (306, 386), (316, 396), (306, 406), (292, 402), (276, 406), (268, 396)]
    d.polygon(K(m), fill=(30, 26, 36, 255)); ink(d, m, 1.6, (170, 120, 230, 255), close=True)
    b.over(L.filter(ImageFilter.GaussianBlur(0.55 * SS)))
    return b.img()

def kyoko():  # Hanamura Kyoko "Queen": dark hair with a burgundy cast, white shirt, crimson scarf, gold crown pin
    b = Bust('machi')
    hairR = np.clip(poly_mask([(70, 0), (320, 0), (330, 480), (262, 480), (262, 160), (110, 170), (110, 340), (60, 360)]), 0, 1)
    hair = hairR * (b.v < 0.34) * (b.v > 0.02) * ~(b.skin() & (b.v > 0.35)) * (1 - poly_mask([(130, 150), (250, 150), (250, 300), (130, 300)], 1))
    b.tint(soft(hair * (b.v > 0.12), 1.2), '#3a1820', gamma=1.0)  # only a burgundy cast on the dark hair
    rag = poly_mask([(196, 326), (284, 326), (284, 474), (196, 474)], 8) * hue_in(b.h, 330, 25) * (b.s > 0.35)
    b.tint(soft(rag, 1.2), '#c0262e', gamma=0.9)  # the crimson scarf
    L, d = layer()
    cr = [(220, 46), (230, 30), (238, 44), (248, 28), (256, 44), (266, 30), (274, 48), (270, 60), (224, 60)]
    shade_fill(L, cr, (248, 214, 90, 255), (190, 140, 30, 255)); ink(d, cr, 1.8, close=True)
    for x in (234, 248, 262): d.ellipse(K([(x - 3, 50), (x + 3, 56)]), fill=(200, 30, 50, 255))
    b.over(L.filter(ImageFilter.GaussianBlur(0.55 * SS)))
    return b.img()

def maxx():  # Arisaka Jo "MAX": gold-and-black varsity jacket over a white collar, green-lensed visor shades
    b = Bust('bouncer')
    jk = np.clip(poly_mask([(0, 480), (0, 330), (110, 290), (150, 480)], 1.5) + poly_mask([(260, 290), (360, 330), (360, 480), (240, 480)], 1.5), 0, 1) * (b.v < 0.32)
    b.tint(soft(jk, 1.0), '#c99a26', gamma=0.65, lift=0.04)
    # the white dress shirt stays (gold varsity over a white collar)
    lens = poly_mask([(100, 140), (280, 140), (280, 195), (100, 195)]) * (b.v < 0.2)
    b.tint(soft(lens, 0.6), '#2fd56a', gamma=0.4, lift=0.06)
    L, d = layer()
    for x0, x1 in ((0, 120), (250, 360)):
        ink(d, [(x0, 452), (x1, 448)], 7, (24, 22, 26, 255)); ink(d, [(x0, 466), (x1, 462)], 3, (236, 226, 200, 255))
    m = [(40, 370), (82, 370), (82, 420), (40, 420)]
    d.polygon(K(m), fill=(24, 22, 26, 255)); ink(d, m, 2, (236, 226, 200, 255), close=True)
    ink(d, [(48, 412), (48, 380), (61, 400), (74, 380), (74, 412)], 3, (236, 210, 90, 255))
    for x in (120, 200): ink(d, [(x, 152), (x + 22, 152)], 1.6, (200, 255, 220, 210))
    b.over(L.filter(ImageFilter.GaussianBlur(0.5 * SS)))
    return b.img()

def emi():  # Sakuraba Emi: magenta stage top, headset mic, a silver star clip, teal stage light behind her
    b = Bust('ckhostess')
    backdrop(b, [(40, 480), (50, 330), (100, 296), (110, 170), (130, 60), (190, 10), (270, 20), (300, 90), (300, 200), (290, 290), (350, 330), (360, 480)], '#173c44', smooth=21)
    dress = poly_mask([(70, 480), (80, 330), (130, 300), (250, 300), (310, 330), (320, 480)], 1) * (b.v < 0.32) * ~(b.skin() & (b.v > 0.3))
    b.tint(soft(dress, 1.0), '#c8357e', gamma=0.6, lift=0.05)
    L, d = layer()
    clipst = [(262 + 16 * np.cos(np.radians(a)) * (1 if i % 2 == 0 else 0.45), 52 + 16 * np.sin(np.radians(a)) * (1 if i % 2 == 0 else 0.45)) for i, a in enumerate(range(-90, 270, 36))]
    d.polygon(K(clipst), fill=(226, 232, 240, 255)); ink(d, clipst, 1.6, close=True)
    ink(d, [(122, 170), (128, 214), (156, 238)], 2.6, (40, 40, 48, 255))  # headset boom to the mouth
    d.ellipse(K([(152, 232), (166, 246)]), fill=(40, 40, 48, 255))
    for x in (130, 170, 220, 260): d.ellipse(K([(x, 430), (x + 5, 435)]), fill=(255, 220, 240, 230))
    b.over(L.filter(ImageFilter.GaussianBlur(0.5 * SS)))
    return b.img()

BUSTS = {'tn_shin': shin, 'tn_takeru': takeru, 'tn_nene': nene, 'tn_gan': gan, 'tn_ren': ren, 'tn_kyoko': kyoko, 'tn_max': maxx, 'tn_emi': emi}
if __name__ == '__main__':
    for k, f in BUSTS.items():
        if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
        f().save(P / f'{k}_neutral.webp', quality=90, method=6); print('wrote', P / f'{k}_neutral.webp')
