#!/workspace/pwenv/bin/python3
"""Masa's loosened fight figures (code-painted body, his existing drawn head). 124x192 like mb2_depotK_fig.
Writes world/mb2_depotM_fig.webp (guard stance) and world/mb2_depotM_fig_hurt.webp (recoil). Painted at 4x, downscaled."""
import math, sys, os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.join(HERE, '..', '..')
S = 4; W, H = 124, 192
OR, ORD, ORL = (232, 103, 28), (190, 74, 18), (246, 140, 64)
INK = (28, 20, 22); REF = (236, 236, 228); GLV = (34, 38, 58); GLVL = (64, 72, 104); BOOT = (26, 24, 26); BOOTL = (70, 64, 60); SKIN = (226, 178, 138)
src = Image.open(os.path.join(WT, 'world', 'mb2_depotK_fig.webp')).convert('RGBA')
head = src.crop((40, 0, 96, 42))
# keep only the head + neck: clear the shoulder pixels that reach into the crop's lower corners
hp = head.load()
for y in range(32, 42):
    for x in range(head.width):
        if x < 12 or x > 44: hp[x, y] = (0, 0, 0, 0)

def P(pts): return [(x * S, y * S) for x, y in pts]
def cap(d, a, b, r, col, ol=1.6):
    for rr, c in ((r + ol, INK), (r, col)):
        d.line(P([a, b]), fill=c, width=int(rr * 2 * S))
        for q in (a, b): d.ellipse([(q[0] - rr) * S, (q[1] - rr) * S, (q[0] + rr) * S, (q[1] + rr) * S], fill=c)
def limb(d, a, b, c, r1, r2, col, ol=1.6):
    """two-segment limb: one outline pass, then one fill pass, so the joint reads as one piece"""
    for o_, cc in ((ol, INK), (0, col)):
        for (p, q, r) in ((a, b, r1), (b, c, r2)):
            rr = r + o_; d.line(P([p, q]), fill=cc, width=int(rr * 2 * S))
            for z in (p, q): d.ellipse([(z[0] - rr) * S, (z[1] - rr) * S, (z[0] + rr) * S, (z[1] + rr) * S], fill=cc)
def poly(d, pts, col, ol=1.6):
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    big = [(cx + (x - cx) * 1.0 + (ol if x > cx else -ol), cy + (y - cy) * 1.0 + (ol if y > cy else -ol)) for x, y in pts]
    d.polygon(P(big), fill=INK); d.polygon(P(pts), fill=col)
def band(d, a, b, r, t, col=REF):
    """a reflective band across a limb segment at fraction t"""
    x = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t; ang = math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi / 2
    dx, dy = math.cos(ang) * r * 0.92, math.sin(ang) * r * 0.92; ux, uy = (b[0] - a[0]), (b[1] - a[1]); L = math.hypot(ux, uy) or 1; ux, uy = ux / L * 1.6, uy / L * 1.6
    d.polygon(P([(x - dx - ux, y - dy - uy), (x + dx - ux, y + dy - uy), (x + dx + ux, y + dy + uy), (x - dx + ux, y - dy + uy)]), fill=col)
def fist(d, c, r):
    d.ellipse([(c[0] - r - 1.6) * S, (c[1] - r - 1.6) * S, (c[0] + r + 1.6) * S, (c[1] + r + 1.6) * S], fill=INK)
    d.ellipse([(c[0] - r) * S, (c[1] - r) * S, (c[0] + r) * S, (c[1] + r) * S], fill=GLV)
    d.ellipse([(c[0] - r * 0.6) * S, (c[1] - r * 0.75) * S, (c[0] + r * 0.2) * S, (c[1] - r * 0.1) * S], fill=GLVL)
    for i in range(3): d.line(P([(c[0] - r * 0.5 + i * r * 0.45, c[1] - r * 0.15), (c[0] - r * 0.5 + i * r * 0.45, c[1] + r * 0.45)]), fill=INK, width=S)
def boot(d, c, w, flip=1):
    x, y = c; pts = [(x - w * 0.55 * flip, y - 7), (x + w * 0.45 * flip, y - 7), (x + w * 0.62 * flip, y + 1), (x + w * 0.62 * flip, y + 4), (x - w * 0.55 * flip, y + 4)]
    poly(d, pts, BOOT); d.line(P([(x - w * 0.45 * flip, y - 4), (x + w * 0.4 * flip, y - 4)]), fill=BOOTL, width=S)

def figure(J, tilt=0.0, shift=(0, 0)):
    im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # back arm (behind torso)
    ba = J['back']; limb(d, ba[0], ba[1], ba[2], 9.0, 8.0, ORD); band(d, ba[1], ba[2], 8.0, 0.62)
    # legs
    for L in (J['lleg'], J['rleg']):
        limb(d, L[0], L[1], L[2], 11.0, 9.6, OR)
        d.line(P([(L[1][0] + 2.5, L[1][1] - 6), (L[2][0] + 2.5, L[2][1] - 8)]), fill=ORD, width=int(2.2 * S))  # shade
        band(d, L[1], L[2], 9.6, 0.6)
    boot(d, J['lleg'][2], 20, -1); boot(d, J['rleg'][2], 20, 1)
    # hips / pants seat
    hl, hr = J['hips']; poly(d, [(hl[0] - 7, hl[1] - 6), (hr[0] + 7, hr[1] - 6), (hr[0] + 6, hr[1] + 6), ((hl[0] + hr[0]) / 2, hl[1] + 10), (hl[0] - 6, hl[1] + 6)], OR)
    # torso (jacket)
    sl, sr = J['sh']; poly(d, [(sl[0] - 3, sl[1] - 3), (sr[0] + 3, sr[1] - 3), (sr[0] + 1, sr[1] + 22), (hr[0] + 6, hr[1] - 2), (hl[0] - 6, hl[1] - 2), (sl[0] - 1, sl[1] + 22)], OR)
    d.polygon(P([((sl[0] + sr[0]) / 2 + 6, sl[1]), (sr[0] + 1, sr[1] + 2), (hr[0] + 4, hr[1] - 4), ((hl[0] + hr[0]) / 2 + 8, hl[1] - 4)]), fill=ORD)  # side shade
    d.polygon(P([(sl[0] + 2, sl[1] + 1), (sl[0] + 9, sl[1] - 1), (sl[0] + 7, sl[1] + 14), (sl[0] + 1, sl[1] + 16)]), fill=ORL)  # lit shoulder
    mx = (sl[0] + sr[0]) / 2; my = sl[1]
    d.polygon(P([(mx - 6, my - 4), (mx + 6, my - 4), (mx + 1, my + 9), (mx - 1, my + 9)]), fill=INK)  # collar V / undershirt
    d.line(P([(mx, my + 9), ((hl[0] + hr[0]) / 2, hl[1] - 3)]), fill=ORD, width=int(1.6 * S))  # zip
    for t in (0.0,):
        pass
    # vertical straps + horizontal waist band
    for sx_ in (-10, 10):
        d.line(P([(mx + sx_, my - 1), (mx + sx_ * 1.05 + (hl[0] + hr[0]) / 2 - mx, hl[1] - 4)]), fill=REF, width=int(3 * S))
    yb = my + (hl[1] - my) * 0.62; xl = sl[0] + (hl[0] - 6 - sl[0]) * 0.62; xr = sr[0] + (hr[0] + 6 - sr[0]) * 0.62
    d.line(P([(xl + 1, yb), (xr - 1, yb)]), fill=REF, width=int(3.4 * S))
    d.line(P([(hl[0] - 5, hl[1] - 3), (hr[0] + 5, hr[1] - 3)]), fill=ORD, width=int(2.2 * S))  # hem
    # head (drawn art)
    hd = head.resize((head.width * S, head.height * S), Image.LANCZOS)
    if J.get('htilt'): hd = hd.rotate(J['htilt'], resample=Image.BICUBIC, expand=True)
    hx, hy = J['head']; im.alpha_composite(hd, (int((hx - head.width / 2) * S - (hd.width - head.width * S) / 2), int(hy * S - (hd.height - head.height * S) / 2)))
    # front arm
    fa = J['front']; limb(d, fa[0], fa[1], fa[2], 9.4, 8.4, OR); band(d, fa[1], fa[2], 8.4, 0.6)
    d.line(P([(fa[0][0] + 2, fa[0][1] + 3), (fa[1][0] + 2, fa[1][1])]), fill=ORL, width=int(1.8 * S))
    fist(d, ba[2], J.get('bfr', 6.6)); fist(d, fa[2], J.get('ffr', 7.6))
    if J.get('back_front'):
        cap(d, ba[1], ba[2], 8.0, ORD); band(d, ba[1], ba[2], 8.0, 0.62); fist(d, ba[2], J.get('bfr', 6.6))
    if tilt: im = im.rotate(tilt, resample=Image.BICUBIC, center=(W * S / 2, H * S * 0.95))
    out = im.resize((W, H), Image.LANCZOS)
    if shift != (0, 0): o2 = Image.new('RGBA', (W, H)); o2.alpha_composite(out, shift); out = o2
    return out

GUARD = dict(head=(64, 3), sh=((38, 50), (90, 50)), hips=((48, 108), (80, 108)),
    back=((38, 56), (24, 86), (46, 62)), front=((90, 56), (104, 82), (82, 58)),
    lleg=((52, 112), (36, 144), (28, 177)), rleg=((76, 112), (92, 143), (98, 177)), ffr=9.6, bfr=8.4)
HURT = dict(head=(70, 7), htilt=-12, sh=((42, 54), (94, 52)), hips=((52, 110), (82, 110)),
    back=((42, 60), (36, 90), (62, 98)), front=((94, 58), (104, 72), (106, 50)),
    lleg=((56, 114), (44, 144), (32, 173)), rleg=((78, 114), (86, 144), (96, 173)), back_front=1, ffr=8.4, bfr=8.6)
def mv(J, dx):
    o = {}
    for k, v in J.items():
        if isinstance(v, tuple) and v and isinstance(v[0], tuple): o[k] = tuple((q[0] + dx, q[1]) for q in v)
        elif isinstance(v, tuple) and len(v) == 2 and k == 'head': o[k] = (v[0] + dx, v[1])
        else: o[k] = v
    return o
HURT = mv(HURT, -8)
if __name__ == '__main__':
    g = figure(GUARD); h = figure(HURT, tilt=-4)
    for im, n in ((g, 'mb2_depotM_fig'), (h, 'mb2_depotM_fig_hurt')):
        a = im.getchannel('A'); bb = a.getbbox(); print(n, bb)
        assert bb[0] >= 1 and bb[2] <= W - 1 and bb[1] >= 0 and bb[3] <= H - 1, 'cut off: ' + str(bb)
        im.save(os.path.join(WT, 'world', n + '.webp'), 'WEBP', lossless=True)
