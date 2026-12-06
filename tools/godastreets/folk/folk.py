#!/usr/bin/env python3
"""goda-arc townsfolk: hand-made, code-painted cel sheets (idle, walk, sit-on-stool, map, fig) for the shop owners on Gōda's streets.
Same cel grammar as tools/oldwoman/paint_tome.py (ink outline, flat fill + one shadow tone, painted at 4x, LANCZOS down):
  idle / sit 4x4 (832x1088, cell 208x272, content 192x256 at 8,8), walk 8x4 (1664x1088), map 88x256, fig 124x192. Rows: down, left, right, up.
Each figure is a full body with its own build, hair, clothes; the sit pose sits on a painted shop stool (feet on the ground, hands on knees).
No generated imagery. Usage: folk.py OUT_DIR [id ...]"""
import math, sys
from pathlib import Path
from PIL import Image, ImageDraw
SC = 4
INK = (40, 32, 28, 255)
def C(*a): return tuple(a) + (255,)
def dk(c, k=0.78): return (int(c[0] * k), int(c[1] * k), int(c[2] * k), 255)
FOLK = {
  # Mrs. Ueda: the dagashi shop. Small, sixties, a soft grey-brown perm, green apron over a cream blouse, dark slacks, sandals.
  'gs_ueda': dict(h=0.94, wide=1.0, skin=C(232, 194, 164), hair=C(150, 132, 118), hairs='perm', shirt=C(236, 224, 200), apron=C(74, 128, 92), pants=C(70, 64, 78), shoe=C(150, 110, 80), brow=C(110, 96, 86), lip=C(196, 116, 110), blush=1, glasses=0, band=None),
  # The Saito twins: the fish-and-tofu shop. Forties, broad, buzz cut, white twisted headband, navy work jacket, rubber apron, white boots.
  'gs_saito': dict(h=1.0, wide=1.12, skin=C(214, 168, 128), hair=C(40, 36, 36), hairs='buzz', shirt=C(44, 60, 98), apron=C(208, 196, 168), pants=C(54, 56, 64), shoe=C(232, 232, 228), brow=C(40, 34, 30), lip=C(170, 104, 90), blush=0, glasses=0, band=C(246, 244, 238)),
  # Mr. Nakamura: the watch-and-key shop. Seventies, thin, bald crown with grey sides, round glasses, brown cardigan, grey trousers.
  'gs_naka': dict(h=0.97, wide=0.92, skin=C(226, 188, 156), hair=C(200, 198, 194), hairs='bald', shirt=C(132, 96, 66), apron=None, pants=C(118, 118, 124), shoe=C(60, 44, 36), brow=C(170, 166, 160), lip=C(180, 112, 100), blush=0, glasses=1, band=None),
  # Mr. Hirata: the key-cutting shop (a bath regular, kept in the storeroom). Seventies, a little stooped, short white hair, olive work jacket, leather apron, dark trousers.
  'gs_hirata': dict(h=0.93, wide=0.96, skin=C(222, 184, 150), hair=C(232, 230, 226), hairs='buzz', shirt=C(96, 104, 70), apron=C(122, 82, 54), pants=C(58, 54, 60), shoe=C(48, 36, 30), brow=C(220, 218, 212), lip=C(176, 110, 98), blush=0, glasses=0, band=None),
}
class P:
    def __init__(s, F): s.F = F; s.im = Image.new('RGBA', (192 * SC, 256 * SC), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def k(s, v): return int(round(v * SC))
    def ell(s, b, f, w=2.0, ink=INK):
        x0, y0, x1, y1 = b; b = [s.k(min(x0, x1)), s.k(min(y0, y1)), s.k(max(x0, x1)), s.k(max(y0, y1))]
        if f: s.d.ellipse(b, fill=f)
        if w: s.d.ellipse(b, outline=ink, width=s.k(w))
    def poly(s, pts, f, w=2.2):
        q = [(s.k(x), s.k(y)) for x, y in pts]
        if f: s.d.polygon(q, fill=f)
        if w: s.d.line(q + [q[0]], fill=INK, width=s.k(w), joint='curve')
    def line(s, a, b, c=INK, w=2.0): s.d.line([(s.k(a[0]), s.k(a[1])), (s.k(b[0]), s.k(b[1]))], fill=c, width=s.k(w), joint='curve')
    def limb(s, a, b, c, w): s.line(a, b, INK, w + 2.6); s.line(a, b, c, w); s.ell([a[0] - w / 2 + .3, a[1] - w / 2 + .3, a[0] + w / 2 - .3, a[1] + w / 2 - .3], c, 0); s.ell([b[0] - w / 2 + .3, b[1] - w / 2 + .3, b[0] + w / 2 - .3, b[1] + w / 2 - .3], c, 0)
    def rr(s, b, r, f, w=1.8):
        x0, y0, x1, y1 = b; b = [s.k(min(x0, x1)), s.k(min(y0, y1)), s.k(max(x0, x1)), s.k(max(y0, y1))]
        s.d.rounded_rectangle(b, radius=s.k(r), fill=f, outline=INK, width=s.k(w))
def stool(p, ox, sy, face):
    wood, top = C(132, 92, 60), C(176, 60, 52)
    for dx in ((-16, 16) if face in (0, 3) else (-12, 12)): p.limb((ox + dx * 0.7, sy + 6), (ox + dx, 247), wood, 3.2)
    if face in (0, 3): p.limb((ox, sy + 8), (ox, 244), dk(wood), 3)
    p.line((ox - 14, 222), (ox + 14, 222), dk(wood), 2.2)
    p.ell([ox - 21, sy - 4, ox + 21, sy + 8], dk(top)); p.ell([ox - 20, sy - 6, ox + 20, sy + 5], top, 1.6)
def head(p, F, hx, hy, face, blink):
    sk, hr = F['skin'], F['hair']; sg = -1 if face == 1 else 1
    if face == 3:
        p.ell([hx - 17, hy - 18, hx + 17, hy + 18], sk if F['hairs'] == 'bald' else hr, 2.2)
        if F['hairs'] == 'bald': p.ell([hx - 18, hy - 2, hx + 18, hy + 16], hr, 0); p.ell([hx - 17, hy - 18, hx + 17, hy + 18], None, 2.2); p.ell([hx - 6, hy - 14, hx + 2, hy - 8], C(246, 222, 200), 0)
        if F['hairs'] == 'perm':
            for a in range(9): t = math.pi * (0.9 + a * 0.15); p.ell([hx + 15 * math.cos(t) - 7, hy + 14 * math.sin(t) - 6, hx + 15 * math.cos(t) + 7, hy + 14 * math.sin(t) + 6], hr, 1.4)
            p.ell([hx - 15, hy - 12, hx + 15, hy + 16], hr, 0)
        if F['band']: p.rr([hx - 18, hy - 6, hx + 18, hy + 1], 3, F['band'], 1.6); p.ell([hx - 5, hy - 8, hx + 5, hy + 3], F['band'], 1.4)
        return
    if face == 0:
        p.ell([hx - 21, hy + 1, hx - 13, hy + 11], sk, 1.5); p.ell([hx + 13, hy + 1, hx + 21, hy + 11], sk, 1.5)
        p.ell([hx - 16, hy - 17, hx + 16, hy + 20], sk, 2.2)
        if F['hairs'] == 'perm':
            for a in range(11): t = math.pi * (1.0 + a * 0.1); p.ell([hx + 16 * math.cos(t) - 7, hy - 4 + 15 * math.sin(t) - 6, hx + 16 * math.cos(t) + 7, hy - 4 + 15 * math.sin(t) + 6], hr, 1.4)
            p.ell([hx - 15, hy - 18, hx + 15, hy - 4], hr, 0)
        elif F['hairs'] == 'buzz':
            p.d.chord([p.k(hx - 16), p.k(hy - 18), p.k(hx + 16), p.k(hy + 8)], 180, 360, fill=hr, outline=INK, width=p.k(2))
        else:
            p.ell([hx - 18, hy - 6, hx - 11, hy + 8], hr, 1.3); p.ell([hx + 11, hy - 6, hx + 18, hy + 8], hr, 1.3); p.ell([hx - 6, hy - 15, hx + 3, hy - 9], C(246, 222, 200), 0)
        if F['band']: p.rr([hx - 17, hy - 9, hx + 17, hy - 3], 3, F['band'], 1.6); p.ell([hx + 8, hy - 11, hx + 16, hy - 2], F['band'], 1.3)
        p.line((hx - 11, hy - 1), (hx - 4, hy - 1), F['brow'], 2); p.line((hx + 4, hy - 1), (hx + 11, hy - 1), F['brow'], 2)
        if blink: p.line((hx - 10, hy + 5), (hx - 4, hy + 5), INK, 1.6); p.line((hx + 4, hy + 5), (hx + 10, hy + 5), INK, 1.6)
        else: p.ell([hx - 9, hy + 2, hx - 4, hy + 8], INK, 0); p.ell([hx + 4, hy + 2, hx + 9, hy + 8], INK, 0)
        if F['glasses']: p.ell([hx - 12, hy, hx - 1, hy + 10], None, 1.4); p.ell([hx + 1, hy, hx + 12, hy + 10], None, 1.4); p.line((hx - 1, hy + 4), (hx + 1, hy + 4), INK, 1.2)
        p.line((hx, hy + 7), (hx + 1, hy + 12), dk(sk), 1.5); p.d.arc([p.k(hx - 5), p.k(hy + 11), p.k(hx + 5), p.k(hy + 17)], 20, 160, fill=F['lip'], width=p.k(1.5))
        if F['blush']: p.ell([hx - 14, hy + 9, hx - 8, hy + 13], C(232, 150, 140), 0); p.ell([hx + 8, hy + 9, hx + 14, hy + 13], C(232, 150, 140), 0)
        return
    p.ell([hx - 15, hy - 17, hx + 15, hy + 20], sk, 2.2); p.ell([hx + sg * 12, hy + 3, hx + sg * 17, hy + 10], sk, 1.5)
    p.ell([hx - sg * 6 - 4, hy + 1, hx - sg * 6 + 4, hy + 11], sk, 1.5)
    if F['hairs'] == 'perm':
        for a in range(8): t = math.pi * (1.0 + a * 0.13) if sg > 0 else math.pi * (2.0 - a * 0.13); p.ell([hx - sg * 3 + 15 * math.cos(t) - 7, hy - 4 + 14 * math.sin(t) - 6, hx - sg * 3 + 15 * math.cos(t) + 7, hy - 4 + 14 * math.sin(t) + 6], hr, 1.4)
        p.ell([hx - sg * 14 - 7, hy - 2, hx - sg * 14 + 7, hy + 12], hr, 1.4)
    elif F['hairs'] == 'buzz': p.d.chord([p.k(hx - 15), p.k(hy - 18), p.k(hx + 15), p.k(hy + 8)], 180, 360, fill=hr, outline=INK, width=p.k(2))
    else: p.ell([hx - sg * 13 - 5, hy - 6, hx - sg * 13 + 5, hy + 8], hr, 1.3); p.ell([hx - 2, hy - 15, hx + 6, hy - 9], C(246, 222, 200), 0)
    if F['band']: p.rr([hx - 16, hy - 9, hx + 16, hy - 3], 3, F['band'], 1.6); p.ell([hx - sg * 18, hy - 11, hx - sg * 10, hy - 2], F['band'], 1.3)
    p.line((hx + sg * 4, hy - 1), (hx + sg * 11, hy - 1), F['brow'], 2)
    if blink: p.line((hx + sg * 5, hy + 5), (hx + sg * 10, hy + 5), INK, 1.6)
    else: p.ell([hx + sg * 5 - 2.5, hy + 2, hx + sg * 5 + 2.5, hy + 8], INK, 0)
    if F['glasses']: p.ell([hx + sg * 1, hy, hx + sg * 12, hy + 10], None, 1.4); p.line((hx + sg * 1, hy + 4), (hx - sg * 8, hy + 3), INK, 1.2)
    p.d.arc([p.k(min(hx + sg * 3, hx + sg * 11)), p.k(hy + 11), p.k(max(hx + sg * 3, hx + sg * 11)), p.k(hy + 17)], 20, 150, fill=F['lip'], width=p.k(1.4))
def frame(fid, face, pose, fr):
    F = FOLK[fid]; p = P(F); H, Wd = F['h'], F['wide']; sit = pose == 'sit'; walk = pose == 'walk'
    ox = 96.0; bob = (0, 1, 2, 1)[fr % 4] * (1.0 if sit else 0.6) if not walk else abs(math.sin(fr / 8 * math.tau)) * 1.6
    t = fr / 8 * math.tau; sl = math.sin(t) * 9 if walk else 0; sr = -sl
    top = 248 - 200 * H  # crown
    hy = top + 27 + bob * 0.5; sh = top + 54 + bob * 0.4; waist = top + 112; hip = top + 118
    if sit: hy += 40; sh += 40; waist += 40; hip = 178; seat = 182
    sg = -1 if face == 1 else 1
    p.ell([ox - 26, 242, ox + 26, 252], (0, 0, 0, 48), 0)
    sk, sh_c, pa, ap = F['skin'], F['shirt'], F['pants'], F['apron']
    def legs():
        if sit:
            if face == 0:
                for dx in (-11, 11): p.limb((ox + dx * Wd, hip), (ox + dx * 1.2 * Wd, hip + 16), pa, 15 * Wd)
                for dx in (-12, 12): p.limb((ox + dx * 1.2 * Wd, hip + 18), (ox + dx * 1.25 * Wd, 238), pa, 12 * Wd); p.ell([ox + dx * 1.25 * Wd - 8, 236, ox + dx * 1.25 * Wd + 8, 248], F['shoe'], 1.7)
            elif face == 3:
                for dx in (-12, 12): p.limb((ox + dx * 1.2 * Wd, hip + 14), (ox + dx * 1.25 * Wd, 238), pa, 12 * Wd); p.ell([ox + dx * 1.25 * Wd - 8, 236, ox + dx * 1.25 * Wd + 8, 246], F['shoe'], 1.7)
            else:
                for i, dd in enumerate((4, -4)):
                    kx = ox + sg * (24 + dd); p.limb((ox + dd * 0.5, hip + 2), (kx, hip + 2), dk(pa, 0.88 if i == 0 else 1), 14 * Wd); p.limb((kx, hip + 4), (kx + sg * (9 - i * 5), 238), dk(pa, 0.88 if i == 0 else 1), 12 * Wd)
                    p.ell([kx + sg * (9 - i * 5) - 7 + sg * 4, 236, kx + sg * (9 - i * 5) + 7 + sg * 4, 247], F['shoe'], 1.7)
            return
        if face in (0, 3):
            for dx, st in ((-10, sl), (10, sr)):
                lift = max(0, st) * 0.5 if walk else 0; x = ox + dx * Wd
                p.limb((x, hip), (x, 236 - lift), pa, 14 * Wd); p.ell([x - 9, 232 - lift, x + 9, 247 - lift], F['shoe'], 1.8)
        else:
            for i, st in enumerate((sr, sl)):
                x = ox + st * 1.1; c = dk(pa, 0.86) if i == 0 else pa
                p.limb((ox, hip), (x, 236), c, 14 * Wd); p.ell([x - 8 + sg * 4, 233, x + 9 + sg * 4, 247], F['shoe'], 1.8)
    def torso():
        side = face in (1, 2); w0, w1 = (14 * Wd, 13 * Wd) if side else (22 * Wd, 19 * Wd)
        p.poly([(ox - w0, sh + 4), (ox + w0, sh + 4), (ox + w1, waist + 8), (ox - w1, waist + 8)], sh_c)
        if side: p.poly([(ox - sg * w0, sh + 6), (ox - sg * w0 * 0.2, sh + 6), (ox - sg * w1 * 0.2, waist + 6), (ox - sg * w1, waist + 6)], dk(sh_c, 0.84), 0)
        else: p.poly([(ox + w0 * 0.4, sh + 6), (ox + w0, sh + 6), (ox + w1, waist + 6), (ox + w1 * 0.4, waist + 6)], dk(sh_c, 0.84), 0)
        if side: p.ell([ox - 9, sh - 2, ox + 9, sh + 16], sh_c, 2)
        else: p.ell([ox - w0 - 4, sh - 2, ox - w0 + 12, sh + 16], sh_c, 2); p.ell([ox + w0 - 12, sh - 2, ox + w0 + 4, sh + 16], sh_c, 2)
        if face == 0:
            if fid == 'gs_naka':
                p.poly([(ox - 6, sh + 2), (ox + 6, sh + 2), (ox + 2, waist), (ox - 2, waist)], C(220, 214, 196), 1.4)
                for i in range(4): p.ell([ox - 7, sh + 14 + i * 13, ox - 3, sh + 18 + i * 13], C(230, 214, 170), 1)
            if ap:
                bot = waist + (34 if not sit else 6)
                p.poly([(ox - 12 * Wd, sh + 14), (ox + 12 * Wd, sh + 14), (ox + 18 * Wd, waist), (ox + 20 * Wd, bot), (ox - 20 * Wd, bot), (ox - 18 * Wd, waist)], ap)
                p.line((ox - 12 * Wd, sh + 14), (ox - 8, sh + 2), INK, 2.4); p.line((ox + 12 * Wd, sh + 14), (ox + 8, sh + 2), INK, 2.4)
                p.rr([ox - 8, waist - 2, ox + 8, waist + 12], 2, dk(ap, 0.84), 1.4)
        elif face in (1, 2) and ap:
            p.poly([(ox + sg * 4, sh + 14), (ox + sg * (w1 + 2), waist), (ox + sg * (w1 + 4), waist + (34 if not sit else 6)), (ox + sg * 6, waist + (34 if not sit else 6))], ap, 1.8)
        elif face == 3:
            p.line((ox, sh + 8), (ox, waist + 4), dk(sh_c, 0.8), 1.4)
            if ap: p.line((ox - w1, waist - 4), (ox + w1, waist - 4), dk(ap), 2.6)
        p.rr([ox - 5, sh - 8, ox + 5, sh + 6], 2, sk, 1.5)
    def arm(side, far=False):
        sw = (math.sin(t + (math.pi if side > 0 else 0)) * 10) if walk else 0; c = dk(sh_c, 0.86) if far else sh_c
        if face in (0, 3):
            ax = ox + side * 22 * Wd
            if sit: hx, hyy = ox + side * 14 * Wd, hip + 12
            else: hx, hyy = ax + side * 3, sh + 58 - (2 if fr % 4 == 2 else 0)
            ex, ey = (ax + side * 4, sh + 32) if not sit else (ax + side * 6, sh + 30)
            p.limb((ax, sh + 8), (ex, ey), c, 10 * Wd); p.limb((ex, ey), (hx, hyy), c, 9 * Wd); p.ell([hx - 5.5, hyy - 4, hx + 5.5, hyy + 7], sk, 1.6)
        else:
            ax = ox + (-sg * 4 if far else sg * 2)
            if sit: ex, ey, hx, hyy = ax + sg * 6, sh + 30, ox + sg * (24 if not far else 18), hip - 6
            else: ex, ey = ax + sw * 0.5, sh + 32; hx, hyy = ax + sw, sh + 58
            p.limb((ax, sh + 8), (ex, ey), c, 10 * Wd); p.limb((ex, ey), (hx, hyy), c, 9 * Wd); p.ell([hx - 5.5, hyy - 4, hx + 5.5, hyy + 7], sk, 1.6)
    if sit: stool(p, ox - (sg * 4 if face in (1, 2) else 0), seat, face)
    if face == 3: legs(); arm(-1); arm(1); torso(); head(p, F, ox, hy, 3, False)
    elif face == 0: legs(); torso(); arm(-1); arm(1); head(p, F, ox, hy, 0, fr == 3 and not walk)
    elif sit:
        o0 = ox; ox = o0 - sg * 3; arm(-sg, True); torso(); ox = o0; legs(); ox = o0 - sg * 3; arm(sg); head(p, F, ox + sg * 1, hy + 1, face, fr == 3); ox = o0
    else: arm(-sg, True); legs(); torso(); arm(sg); head(p, F, ox + sg * 2, hy, face, fr == 3 and not walk)
    return p.im.resize((192, 256), Image.LANCZOS)
def grid(cols, fn):
    sh = Image.new('RGBA', (cols * 208, 4 * 272), (0, 0, 0, 0))
    for r in range(4):
        for c in range(cols): im = fn(r, c); sh.paste(im, (c * 208 + 8, r * 272 + 8), im)
    return sh
def fit(front, w, h, nw, nh):
    bb = front.getbbox(); cr = front.crop(bb); k = min(nw / cr.width, nh / cr.height); cr = cr.resize((max(1, int(cr.width * k)), int(cr.height * k)), Image.LANCZOS)
    o = Image.new('RGBA', (w, h), (0, 0, 0, 0)); o.paste(cr, ((w - cr.width) // 2, h - 3 - cr.height), cr); return o
def build(fid, out):
    out = Path(out); out.mkdir(parents=True, exist_ok=True); sv = lambda im, n: im.save(out / ('%s_%s.webp' % (fid, n)), 'WEBP', lossless=True, method=6)
    sv(grid(4, lambda r, c: frame(fid, r, 'stand', c)), 'idle'); sv(grid(8, lambda r, c: frame(fid, r, 'walk', c)), 'walk'); sv(grid(4, lambda r, c: frame(fid, r, 'sit', c)), 'sit')
    f0 = frame(fid, 0, 'stand', 0); sv(fit(f0, 88, 256, 80, 244), 'map'); sv(fit(f0, 124, 192, 64, 186), 'fig'); print('folk', fid)
if __name__ == '__main__':
    o = sys.argv[1]; ids = sys.argv[2:] or list(FOLK)
    for i in ids: build(i, o)
