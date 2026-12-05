#!/usr/bin/env python3
"""gouki-ending: code-paints world/gouki_kn_palm.webp = Gouki's kneel sheet (same 4x4 cel grid as gouki_kn) with the front-facing
row's right arm bent up and the hand held OPEN, palm toward the camera, a black medallion in it. Everything is drawn here with PIL
shapes on top of his existing code-painted kneel frames (no generated art). Eyes are never touched (brown, never purple).
usage: paint_palm.py SRC_gouki_kn.webp OUT.webp   (SRC is extracted from window.ASSETS by apply.py)"""
import sys, math
from PIL import Image, ImageDraw
SRC, OUT = sys.argv[1], sys.argv[2]
sheet = Image.open(SRC).convert('RGBA')
SS = 5
INK = (14, 12, 20, 255); SLEEVE = (36, 37, 46, 255); SLEEVE_HI = (52, 54, 66, 255)
SKIN = (237, 191, 154, 255); SKIN_SH = (214, 160, 125, 255)

def find_fist(fr):
    """centroid of the skin-coloured fist at the end of the right sleeve (frame-local coords), per breathing frame"""
    px = fr.load(); xs = ys = n = 0
    for y in range(165, 200):
        for x in range(130, 165):
            r, g, b, a = px[x, y]
            if a > 200 and abs(r - 237) < 14 and abs(g - 191) < 16 and abs(b - 154) < 18: xs += x; ys += y; n += 1
    return (xs / n, ys / n) if n else (148.0, 183.0)

def paint(frame, fx, fy):
    W, H = frame.size
    L = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    S = lambda p: (p[0] * SS, p[1] * SS)
    def disc(c, r, fill, ink=None, iw=0):
        if ink: d.ellipse([ (c[0]-r-iw)*SS, (c[1]-r-iw)*SS, (c[0]+r+iw)*SS, (c[1]+r+iw)*SS ], fill=ink)
        d.ellipse([ (c[0]-r)*SS, (c[1]-r)*SS, (c[0]+r)*SS, (c[1]+r)*SS ], fill=fill)
    def limb(a, b, w, fill, ink=INK, iw=2.4):
        d.line([S(a), S(b)], fill=ink, width=int((w + 2 * iw) * SS)); disc(a, w / 2 + iw, ink); disc(b, w / 2 + iw, ink)
        d.line([S(a), S(b)], fill=fill, width=int(w * SS)); disc(a, w / 2, fill); disc(b, w / 2, fill)
    # cover the old fist with sleeve cloth (elbow cap), then the forearm goes up and out
    elbow = (fx + 0.5, fy - 1.5)
    disc(elbow, 8.0, INK); disc(elbow, 5.8, SLEEVE)
    wrist = (fx + 15, fy - 41)
    limb(elbow, wrist, 12.5, SLEEVE)
    d.line([S((elbow[0] + 2.6, elbow[1] - 3)), S((wrist[0] + 2.2, wrist[1] + 3))], fill=SLEEVE_HI, width=int(2.2 * SS))
    # cuff
    cuff = (wrist[0] - 2.5, wrist[1] + 5)
    d.line([S((cuff[0] - 7, cuff[1] + 1.5)), S((cuff[0] + 7.5, cuff[1] - 2.5))], fill=INK, width=int(2.4 * SS))
    # the open hand: palm toward the camera, four fingers spread up, thumb out toward the body
    pc = (wrist[0] + 2.4, wrist[1] - 10.5)
    for ang, ln in ((-40, 15), (-14, 18.5), (11, 18), (35, 14)):
        a = math.radians(ang - 8); tip = (pc[0] + math.sin(a) * ln, pc[1] - math.cos(a) * ln)
        limb((pc[0] + math.sin(a) * 5, pc[1] - math.cos(a) * 4), tip, 5.0, SKIN, iw=1.8)
    th = (pc[0] - 13, pc[1] + 0.5); limb((pc[0] - 5, pc[1] + 5), th, 5.4, SKIN, iw=1.7)
    disc(pc, 10.5, SKIN, INK, 2.0)
    d.arc([(pc[0]-7)*SS, (pc[1]-4)*SS, (pc[0]+7)*SS, (pc[1]+9)*SS], 20, 160, fill=SKIN_SH, width=int(1.2 * SS))
    # the black medallion resting in the palm (dark disc, ring of tiny marks, one ember pinpoint)
    mc = (pc[0] + 0.3, pc[1] - 0.2)
    disc(mc, 7.0, (22, 18, 28, 255), (214, 150, 60, 255), 0.0)
    disc(mc, 6.5, (20, 16, 26, 255)); d.ellipse([ (mc[0]-4.4)*SS, (mc[1]-4.4)*SS, (mc[0]+4.4)*SS, (mc[1]+4.4)*SS ], outline=(120, 96, 150, 255), width=int(0.7 * SS))
    for k in range(8):
        a = math.radians(k * 45 + 10); disc((mc[0] + math.cos(a) * 5.4, mc[1] + math.sin(a) * 5.4), 0.6, (190, 150, 220, 255))
    disc(mc, 1.4, (240, 150, 70, 255))
    L = L.resize((W, H), Image.LANCZOS)
    return Image.alpha_composite(frame, L)

for col in range(4):
    box = (col * 208 + 8, 8, col * 208 + 8 + 192, 8 + 256)
    fr = sheet.crop(box); fx, fy = find_fist(fr)
    out = paint(fr, fx, fy)
    cell = Image.new('RGBA', (192, 256), (0, 0, 0, 0)); cell.alpha_composite(fr)  # keep exact original pixels, then replace the area
    sheet.paste(Image.new('RGBA', (192, 256), (0, 0, 0, 0)), box[:2])
    sheet.alpha_composite(out, box[:2])
sheet.save(OUT, 'WEBP', quality=92, method=6)
print('palm sheet ->', OUT)
