"""gouki-r2show: code-painted drop sheets for the Main Court spectators Gouki drains in round two (Erik t1319u/t1320u: they die).
Based on tools/goukifall/paint_fall.py (the cafe first-year, world/cafe_stu_fall.webp, same file so both branches merge byte-identical); this adds the three named boys in their black gakuran: world/stu_tanaka_drop.webp, stu_mori_drop.webp, stu_kimura_drop.webp (Kimura is the big one).
usage: python3 paint_drop.py [outdir] [preview.png]   (writes cafe_stu_fall.webp + the three drops)
--- original header ---
goukifall: code-painted collapse sheet for the cafe first-year (cafe_stu): world/cafe_stu_fall.webp.
4 frames, side view, 300x280 cells, ground line y=270, figure drawn at standing height 256 (same scale as cafe_stu_map):
  0 knees give (head drops, arms hang)  1 kneeling, torso tipping back  2 toppling back (hips on the floor)  3 flat on his back, arms out.
Hand-painted look: vector shapes at 4x, dark outline, flat fills + one shade tone, cross-stitch vest. No generated art.
usage: python3 paint_fall.py [out.webp] [preview.png]"""
import math, sys
from PIL import Image, ImageDraw
SS = 4; CW, CH = 340, 280; N = 4; GY = 270
OL = (16, 12, 24, 255)
SKIN = (240, 198, 163, 255); SKIN2 = (214, 160, 126, 255)
HAIR = (52, 36, 30, 255); HAIR2 = (86, 62, 48, 255)
VEST = (236, 218, 160, 255); VEST2 = (203, 181, 117, 255)
SLV = (245, 245, 248, 255); SLV2 = (206, 209, 222, 255)
PANT = (27, 27, 36, 255); PANT2 = (52, 52, 66, 255)
SHOE = (240, 240, 244, 255); SOLE = (130, 130, 150, 255)
WK = 1.0   # body width factor (Kimura)
HK = 1.0   # head scale
GAKU = False
def style(name):
    global HAIR, HAIR2, VEST, VEST2, SLV, SLV2, WK, HK, GAKU
    if name == 'cafe': return
    GAKU = True; VEST = (34, 34, 46, 255); VEST2 = (58, 58, 76, 255); SLV = (38, 38, 50, 255); SLV2 = (62, 62, 80, 255)
    if name == 'tanaka': HAIR = (28, 34, 64, 255); HAIR2 = (52, 62, 104, 255)
    if name == 'mori': HAIR = (92, 62, 42, 255); HAIR2 = (128, 94, 66, 255)
    if name == 'kimura': HAIR = (26, 28, 40, 255); HAIR2 = (52, 56, 76, 255); WK = 1.28; HK = 1.12; SKIN2_ = None
def d(a): a = math.radians(a); return (math.sin(a), -math.cos(a))   # angle from straight-up, clockwise
def add(p, q, k=1.0): return (p[0] + q[0] * k, p[1] + q[1] * k)
class Cell:
    def __init__(s, ox): s.im = Image.new('RGBA', (CW * SS, CH * SS), (0, 0, 0, 0)); s.g = ImageDraw.Draw(s.im); s.ox = ox
    def P(s, p): return ((p[0]) * SS, (p[1]) * SS)
    def limb(s, a, b, w, fill, shade=None, ol=3.2):
        A, B = s.P(a), s.P(b)
        for ww, c in ((w + ol * 2, OL), (w, fill)):
            r = ww * SS / 2; s.g.line([A, B], fill=c, width=int(ww * SS)); s.g.ellipse([A[0] - r, A[1] - r, A[0] + r, A[1] + r], fill=c); s.g.ellipse([B[0] - r, B[1] - r, B[0] + r, B[1] + r], fill=c)
        if shade:  # one flat shade stripe along the lower side
            dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
            if ny < 0: nx, ny = -nx, -ny
            o = w * 0.26; a2 = (a[0] + nx * o, a[1] + ny * o); b2 = (b[0] + nx * o, b[1] + ny * o)
            s.g.line([s.P(a2), s.P(b2)], fill=shade, width=int(w * 0.36 * SS))
    def poly(s, pts, fill, ol=3.2):
        P = [s.P(p) for p in pts]; s.g.polygon(P, fill=fill)
        s.g.line(P + [P[0]], fill=OL, width=int(ol * SS), joint='curve')
        for q in P: r = ol * SS / 2; s.g.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=OL)
    def ell(s, c, rx, ry, fill, ol=3.2, rot=0):
        pts = [(c[0] + rx * math.cos(t) * math.cos(math.radians(rot)) - ry * math.sin(t) * math.sin(math.radians(rot)), c[1] + rx * math.cos(t) * math.sin(math.radians(rot)) + ry * math.sin(t) * math.cos(math.radians(rot))) for t in [i * math.pi / 24 for i in range(48)]]
        s.poly(pts, fill, ol)
    def shoe(s, ank, ang, flip=1, fill=SHOE):
        # shoe pointing along angle ang (deg from up; 90 = +x), length ~26, height ~13
        f = d(ang); n = (-f[1], f[0]);
        base = add(ank, f, -6); pts = [add(add(base, n, -7), f, 0), add(add(base, n, 7), f, 0), add(add(base, f, 26), n, 5), add(add(base, f, 30), n, -1), add(add(base, f, 24), n, -7)]
        pts = [add(ank, f, -7), add(add(ank, f, -7), n, 9), add(add(ank, f, 20), n, 9), add(add(ank, f, 29), n, 3), add(add(ank, f, 24), n, -6), add(add(ank, f, -3), n, -6)]
        s.poly(pts, fill, 3)
        # sole line
        a0 = add(add(ank, f, -6), n, 8.5); b0 = add(add(ank, f, 26), n, 5); s.g.line([s.P(a0), s.P(b0)], fill=SOLE, width=int(2.4 * SS))
    def head(s, c, ht):
        """profile head facing right when ht=0; ht = degrees clockwise the head is rotated (+ = chin down, - = face turned up). c = head centre"""
        up = d(ht); fw = d(90 + ht)
        def at(u, v): return (c[0] + up[0] * u * HK + fw[0] * v * HK, c[1] + up[1] * u * HK + fw[1] * v * HK)
        # skull + face (u = up, v = forward): nape -> back -> crown -> forehead -> brow -> nose -> mouth -> chin -> jaw
        face = [at(-24, -14), at(-8, -25), at(14, -23), at(26, -8), at(27, 12), at(21, 21), at(11, 23), at(5, 30), at(1, 23), at(-6, 21), at(-15, 17), at(-22, 7), at(-25, -5)]
        s.poly(face, SKIN)
        s.g.line([s.P(at(-12, 14)), s.P(at(-20, 6))], fill=SKIN2, width=int(2.4 * SS))   # jaw shade
        s.ell(at(-2, -8), 5, 7, SKIN2, 2.4)                                            # ear
        hair = [at(15, 21), at(24, 13), at(29, 2), at(37, -3), at(31, -9), at(40, -14), at(31, -19), at(33, -29), at(21, -24), at(17, -35), at(8, -27), at(-1, -34), at(-8, -24), at(-17, -29), at(-21, -18), at(-28, -16), at(-26, -3), at(-22, 2), at(-10, -2), at(2, 6), at(10, 11)]
        s.poly(hair, HAIR)
        s.g.line([s.P(at(30, 0)), s.P(at(22, -10)), s.P(at(10, -16))], fill=HAIR2, width=int(3 * SS))
        # closed eye, brow, mouth (slack)
        s.g.line([s.P(at(6, 13)), s.P(at(3, 17)), s.P(at(6, 21))], fill=OL, width=int(2.4 * SS))
        s.g.line([s.P(at(13, 12)), s.P(at(12, 22))], fill=HAIR, width=int(2.6 * SS))
        s.g.line([s.P(at(-7, 14)), s.P(at(-8, 20))], fill=OL, width=int(2 * SS))
    def torso(s, hip, sh, w=40, tilt=1):
        """vest torso from hip to shoulder: a rounded quad; cross-stitch X's down the front"""
        dx, dy = sh[0] - hip[0], sh[1] - hip[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; nx, ny = -uy, ux
        wb, wt = w * 0.92, w * 1.04
        pts = [add(hip, (nx, ny), -wb / 2), add(sh, (nx, ny), -wt / 2), add(add(sh, (ux, uy), 6), (nx, ny), -wt / 3), add(add(sh, (ux, uy), 6), (nx, ny), wt / 3), add(sh, (nx, ny), wt / 2), add(hip, (nx, ny), wb / 2)]
        s.poly(pts, VEST)
        # shade along the back side, and a dark shirt collar
        p1 = add(hip, (nx, ny), -wb / 2); p2 = add(sh, (nx, ny), -wt / 2); s.g.line([s.P(add(p1, (nx, ny), 5)), s.P(add(p2, (nx, ny), 5))], fill=VEST2, width=int(6 * SS))
        for t in (0.25, 0.45, 0.65):
            c = (hip[0] + dx * t + nx * 8, hip[1] + dy * t + ny * 8)
            if GAKU:
                q = s.P(c); r = 2.6 * SS; s.g.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=(226, 190, 96, 255), outline=OL, width=int(1 * SS)); continue
            for sgn in (1, -1):
                a = add(add(c, (nx, ny), -3), (ux, uy), 3 * sgn); b = add(add(c, (nx, ny), 3), (ux, uy), -3 * sgn)
                s.g.line([s.P(a), s.P(b)], fill=VEST2, width=int(1.8 * SS))
        # white shirt hem at the waist
        if not GAKU: s.g.line([s.P(add(hip, (nx, ny), -wb / 2 + 2)), s.P(add(hip, (nx, ny), wb / 2 - 2))], fill=SLV, width=int(4 * SS))
    def arm(s, sh, a1, a2, hand=True):
        el = add(sh, d(a1), 38); wr = add(el, d(a2), 34)
        s.limb(sh, el, 15 * WK, SLV, SLV2); s.limb(el, wr, 13 * WK, SLV, SLV2)
        s.ell(add(wr, d(a2), 6), 6.5, 6.5, SKIN, 2.8)
        return el, wr
    def leg(s, hip, a1, a2, shoe_ang, front=True):
        kn = add(hip, d(a1), 56); an = add(kn, d(a2), 55)
        s.limb(hip, kn, 21 * WK, PANT, PANT2); s.limb(kn, an, 18 * WK, PANT, PANT2); s.shoe(an, shoe_ang)
        return kn, an
    def out(s): return s.im.resize((CW, CH), Image.LANCZOS)
def figure(c, hip, tors_ang, neck_ang, ht, legs, arms, tw=40):
    tw = tw * WK
    """legs: [(a1,a2,shoe)far, (a1,a2,shoe)near]; arms: [(a1,a2) far, (a1,a2) near]"""
    sh = add(hip, d(tors_ang), 66)
    c.leg(hip, *legs[0]); c.arm(add(sh, d(tors_ang), -4), *arms[0])
    c.torso(hip, sh, tw)
    c.leg(hip, *legs[1]); c.head(add(sh, d(neck_ang), 30), ht)
    c.arm(add(sh, d(tors_ang), -4), *arms[1])
def ground_shadow(c, x, w, y=GY + 2, a=80):
    sh = Image.new('RGBA', c.im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([(x - w) * SS, (y - 6) * SS, (x + w) * SS, (y + 6) * SS], fill=(10, 6, 20, a)); c.im.alpha_composite(sh) if False else None
    return sh
def build():
    sheet = Image.new('RGBA', (CW * N, CH), (0, 0, 0, 0))
    cells = []
    c = Cell(0); figure(c, (170, 160), 12, 24, 34, [(160, 195, 90), (150, 190, 88)], [(188, 178), (192, 175)]); cells.append((c, None, 170, 52))
    c = Cell(1); figure(c, (170, 212), -22, -30, -34, [(172, 270, 100), (166, 268, 98)], [(205, 215), (200, 210)]); cells.append((c, None, 150, 62))
    c = Cell(2); figure(c, (185, 252), -66, -84, -72, [(80, 175, 90), (62, 160, 90)], [(240, 215), (226, 200)]); cells.append((c, None, 140, 80))
    c = Cell(3); figure(c, (190, 256), -90, -90, -88, [(92, 94, 90), (82, 112, 90)], [(58, 128), (122, 100)]); cells.append((c, None, 170, 125))
    for i, (c, sh, x, w) in enumerate(cells):
        base = Image.new('RGBA', c.im.size, (0, 0, 0, 0))
        ImageDraw.Draw(base).ellipse([(x - w) * SS, (GY - 4) * SS, (x + w) * SS, (GY + 8) * SS], fill=(8, 4, 16, 90))
        base.alpha_composite(c.im); sheet.alpha_composite(base.resize((CW, CH), Image.LANCZOS), (i * CW, 0))
    return sheet
if __name__ == '__main__':
    outdir = sys.argv[1] if len(sys.argv) > 1 else '.'; prev = sys.argv[2] if len(sys.argv) > 2 else None
    import os; sheets = []
    for nm, fn in (('cafe', 'cafe_stu_fall.webp'), ('tanaka', 'stu_tanaka_drop.webp'), ('mori', 'stu_mori_drop.webp'), ('kimura', 'stu_kimura_drop.webp')):
        import importlib; g = globals(); g['HAIR'] = (52, 36, 30, 255); g['HAIR2'] = (86, 62, 48, 255); g['VEST'] = (236, 218, 160, 255); g['VEST2'] = (203, 181, 117, 255); g['SLV'] = (245, 245, 248, 255); g['SLV2'] = (206, 209, 222, 255); g['WK'] = 1.0; g['HK'] = 1.0; g['GAKU'] = False
        style(nm); S = build(); S.save(os.path.join(outdir, fn), 'WEBP', lossless=True, quality=100, method=6); sheets.append(S)
    if prev:
        W = max(s.width for s in sheets); H = sum(s.height for s in sheets); bg = Image.new('RGBA', (W, H), (150, 160, 170, 255)); y = 0
        for s in sheets: bg.alpha_composite(s, (0, y)); y += s.height
        bg.convert('RGB').save(prev)
