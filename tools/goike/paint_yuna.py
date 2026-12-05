"""Mizushima Yuna: the first-year who rests on the top cot in the nurse's office and is drained by Gouki (Ch1 raid).
Code-painted (PIL polygons/ellipses + per-part dark outline), no generated art. Poses: sit (awake), drained (slumped), dead (lying, top-down), sheet (covered).
Outputs webp data URIs to tools/goike/yuna_assets.json + preview PNG. Frame scale: the game's walker frame is 272 px = SPH (86 world px)."""
import json, base64, io, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
SS = 3
OL = (24, 17, 30, 255)
SKIN = (244, 208, 178, 255); SKIN_D = (226, 180, 150, 255)
HAIR = (96, 62, 44, 255); HAIR_D = (68, 42, 32, 255); HAIR_L = (140, 98, 70, 255)
TOP = (246, 242, 230, 255); COLLAR = (44, 58, 104, 255); BOW = (210, 74, 70, 255)
SKIRT = (58, 74, 92, 255); SKIRT_L = (84, 104, 124, 255)
SOCK = (246, 246, 250, 255); SHOE = (232, 232, 238, 255); CLIP = (240, 200, 70, 255)
def new(w, h): return Image.new('RGBA', (w * SS, h * SS), (0, 0, 0, 0))
def S(p): return [(x * SS, y * SS) for x, y in p]
def part(base, fn, fill, ow=2):
    """draw shape fn(draw, fill) on a layer, add a dark outline (dilated alpha) and composite on base"""
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay); fn(d, fill)
    a = lay.getchannel('A').filter(ImageFilter.GaussianBlur(1.5 * SS)).point(lambda v: 255 if v > 120 else 0); lay.putalpha(a)  # round the polygon corners
    k = 2 * ow * SS + 1
    dil = a.filter(ImageFilter.MaxFilter(k if k % 2 else k + 1))
    ol = Image.new('RGBA', base.size, OL); ol.putalpha(dil)
    base.alpha_composite(ol); base.alpha_composite(lay)
def poly(pts): return lambda d, f: d.polygon(S(pts), fill=f)
def ell(cx, cy, rx, ry): return lambda d, f: d.ellipse(S([(cx - rx, cy - ry), (cx + rx, cy + ry)]), fill=f)
def line(pts, w): return lambda d, f: (d.line(S(pts), fill=f, width=int(w * SS), joint='curve'), [d.ellipse(S([(x - w / 2, y - w / 2), (x + w / 2, y + w / 2)]), fill=f) for x, y in pts])
def fin(img, W, H): return img.resize((W, H), Image.LANCZOS)
def rot(img, ang, c):  # CCW degrees about c (source px)
    return img.rotate(ang, resample=Image.BICUBIC, center=(c[0] * SS, c[1] * SS))
W1, H1 = 200, 215
def head_layer(state):
    L = new(W1, H1)
    # back hair (bob, behind head)
    part(L, poly([(70, 20), (100, 8), (122, 26), (124, 62), (120, 84), (100, 80), (84, 60)]), HAIR_D)
    # neck
    part(L, poly([(88, 62), (106, 62), (108, 78), (90, 78)]), SKIN_D, 1)
    # face (profile facing left)
    part(L, ell(88, 44, 23, 27), SKIN)
    part(L, poly([(66, 46), (60, 52), (67, 54)]), SKIN, 1)   # nose
    # ear
    part(L, ell(100, 48, 5, 7), SKIN_D, 1)
    # hair cap + fringe
    part(L, poly([(64, 38), (66, 24), (80, 10), (102, 8), (118, 24), (116, 44), (104, 40), (96, 28), (84, 26), (74, 34)]), HAIR)
    part(L, poly([(104, 42), (118, 46), (120, 78), (108, 84), (100, 70)]), HAIR)
    d = ImageDraw.Draw(L)
    for x0, y0, x1, y1 in [(80, 14, 70, 32), (92, 12, 84, 28), (108, 30, 112, 70)]:
        d.line(S([(x0, y0), (x1, y1)]), fill=HAIR_L, width=SS)
    part(L, poly([(72, 22), (80, 20), (80, 28), (73, 28)]), CLIP, 1)
    d = ImageDraw.Draw(L)
    if state == 'sit':
        d.ellipse(S([(71, 40), (78, 49)]), fill=(34, 24, 36, 255)); d.ellipse(S([(73, 41), (75, 43.5)]), fill=(255, 255, 255, 255))
        d.line(S([(69, 37), (79, 36)]), fill=OL, width=SS)
        d.line(S([(68, 59), (74, 60)]), fill=(150, 72, 70, 255), width=SS)
        d.ellipse(S([(76, 51), (84, 57)]), fill=(240, 170, 160, 130))
    else:  # drained: eye half shut and empty, mouth slack, colour gone
        d.line(S([(70, 44), (79, 45)]), fill=OL, width=SS + 1)
        d.ellipse(S([(72, 45.5), (77, 48)]), fill=(200, 196, 220, 255))
        d.line(S([(69, 36), (79, 38)]), fill=OL, width=SS)
        d.line(S([(68, 60), (75, 62)]), fill=(120, 84, 96, 255), width=SS)
    return L
def body_layers(state):
    legs = new(W1, H1); torso = new(W1, H1); arm = new(W1, H1)
    # thigh/skirt over the cot edge, lower leg hanging, shoe
    part(legs, line([(52, 154), (50, 196)], 15), SKIN)
    part(legs, line([(52, 172), (50, 198)], 15), SOCK)
    part(legs, ell(44, 205, 17, 8), SHOE)
    part(legs, poly([(122, 128), (124, 158), (50, 166), (42, 140), (70, 128)]), SKIRT)
    d = ImageDraw.Draw(legs)
    for x in range(58, 122, 9): d.line(S([(x, 132), (x - 4, 163)]), fill=SKIRT_L, width=SS)
    # torso: seifuku top, navy collar, ribbon
    part(torso, poly([(90, 70), (118, 70), (124, 96), (122, 132), (94, 134), (88, 100)]), TOP)
    part(torso, poly([(88, 72), (100, 72), (96, 100), (86, 92)]), COLLAR, 1)
    part(torso, poly([(90, 88), (82, 96), (92, 100)]), BOW, 1)
    d = ImageDraw.Draw(torso); d.line(S([(94, 118), (122, 120)]), fill=(214, 208, 190, 255), width=SS)
    # arm
    if state == 'sit':
        part(arm, line([(106, 80), (102, 112), (80, 128)], 11), TOP); part(arm, ell(76, 131, 6, 6), SKIN, 1)
    else:
        part(arm, line([(106, 80), (112, 118), (118, 150)], 11), TOP); part(arm, ell(118, 156, 6, 6), SKIN, 1)
    return legs, torso, arm
def render_sit(state):
    legs, torso, arm = body_layers(state); head = head_layer(state)
    if state == 'drain':
        head = rot(head, 26, (98, 72))
    out = new(W1, H1)
    out.alpha_composite(legs)
    grp = new(W1, H1); grp.alpha_composite(torso); grp.alpha_composite(head); grp.alpha_composite(arm)
    if state == 'drain': grp = rot(grp, 14, (110, 132))
    out.alpha_composite(grp)
    img = fin(out, W1, H1)
    if state == 'drain':  # the colour leaves her
        px = img.load()
        for y in range(H1):
            for x in range(W1):
                r, g, b, a = px[x, y]
                if a: l = int(0.3 * r + 0.59 * g + 0.11 * b); px[x, y] = (int(r * .45 + l * .55), int(g * .45 + l * .55), int(b * .5 + l * .55 + 10), a)
    return img
WL, HL = 150, 340
def render_dead():
    out = new(WL, HL)
    # legs + shoes (feet down), skirt, torso, arms, head up top (lying on her back, seen from above)
    # pillow under the head, then the torso; the blanket is drawn after the arms so the legs are covered
    part(out, poly([(14, 8), (136, 8), (140, 100), (10, 100)]), (250, 250, 252, 255))
    part(out, ell(75, 330, 0.1, 0.1), (0, 0, 0, 0), 0) if False else None
    part(out, poly([(34, 112), (116, 112), (112, 200), (38, 200)]), TOP)
    part(out, poly([(56, 112), (94, 112), (75, 150)]), COLLAR, 1); part(out, poly([(68, 140), (82, 140), (75, 156), (68, 152)]), BOW, 1)
    part(out, poly([(26, 176), (124, 176), (132, 330), (18, 330)]), (186, 214, 236, 255))
    d0 = ImageDraw.Draw(out); d0.line(S([(26, 186), (124, 186)]), fill=(240, 246, 252, 255), width=3 * SS)
    for x0, x1 in [(50, 46), (75, 75), (100, 104)]: d0.line(S([(x0, 200), (x1, 322)]), fill=(150, 186, 212, 255), width=SS)
    part(out, line([(34, 122), (30, 168), (58, 184)], 12), TOP); part(out, line([(116, 122), (120, 168), (92, 184)], 12), TOP)
    part(out, ell(62, 186, 7, 6), SKIN, 1); part(out, ell(88, 186, 7, 6), SKIN, 1)
    part(out, poly([(64, 96), (86, 96), (88, 116), (62, 116)]), SKIN_D, 1)
    part(out, poly([(40, 40), (110, 40), (118, 70), (100, 104), (50, 104), (32, 70)]), HAIR_D)
    part(out, ell(75, 62, 29, 33), SKIN)
    part(out, poly([(44, 60), (46, 36), (75, 24), (104, 36), (106, 60), (96, 48), (75, 40), (54, 48)]), HAIR)
    part(out, poly([(46, 58), (56, 50), (56, 92), (42, 96)]), HAIR); part(out, poly([(104, 58), (94, 50), (94, 92), (108, 96)]), HAIR)
    d = ImageDraw.Draw(out)
    d.line(S([(58, 64), (68, 66)]), fill=OL, width=SS + 1); d.line(S([(82, 66), (92, 64)]), fill=OL, width=SS + 1)   # eyes closed
    d.line(S([(68, 82), (82, 82)]), fill=(150, 90, 96, 255), width=SS)
    part(out, poly([(54, 42), (62, 40), (62, 48), (55, 48)]), CLIP, 1)
    img = fin(out, WL, HL); px = img.load()
    for y in range(HL):
        for x in range(WL):
            r, g, b, a = px[x, y]
            if a: l = int(0.3 * r + 0.59 * g + 0.11 * b); px[x, y] = (int(r * .35 + l * .65), int(g * .35 + l * .65), int(b * .4 + l * .65 + 12), a)
    return img
def render_sheet():
    out = new(WL, HL); SH = (236, 242, 248, 255); SHD = (190, 204, 220, 255)
    part(out, poly([(30, 40), (75, 22), (120, 40), (126, 110), (122, 200), (116, 270), (104, 340 - 10), (48, 340 - 10), (34, 270), (28, 200), (24, 110)]), SH, 2)
    d = ImageDraw.Draw(out)
    for pts in [[(75, 30), (70, 120), (74, 210)], [(48, 100), (44, 190), (50, 280)], [(104, 100), (108, 190), (102, 280)], [(30, 120), (60, 128)], [(120, 120), (92, 128)]]:
        d.line(S(pts), fill=SHD, width=SS + 1)
    d.ellipse(S([(52, 40), (98, 90)]), outline=SHD, width=SS)
    return fin(out, WL, HL)
def uri(img):
    b = io.BytesIO(); img.save(b, 'WEBP', lossless=True, quality=100, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
if __name__ == '__main__':
    sit = render_sit('sit'); dr = render_sit('drain'); dead = render_dead(); sheet = render_sheet()
    prev = Image.new('RGBA', (200 * 2 + 150 * 2 + 40, 345), (160, 176, 168, 255))
    for i, im in enumerate([sit, dr, dead, sheet]):
        x = [0, 200, 400, 550][i]; prev.alpha_composite(im, (x, 0))
    prev.save('/workspace/goike-nurse/shots/yuna_sheet.png')
    A = {'yuna_sit': uri(sit), 'yuna_drain': uri(dr), 'yuna_dead': uri(dead), 'yuna_sheet': uri(sheet), 'sizes': {'sit': sit.size, 'dead': dead.size}}
    json.dump(A, open('/workspace/goike-nurse/wt/tools/goike/yuna_assets.json', 'w')); print({k: len(v) for k, v in A.items() if isinstance(v, str)})
