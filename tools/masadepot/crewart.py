#!/workspace/pwenv/bin/python3
"""Depot crew pose sheets (code-painted full-body bodies, each look's own drawn head from the existing idle sheet).
Writes world/mdc_D.webp (orange Dock Hand); the old purple bowler-hat Rider sheet was deleted (Issue #54): 4 cols x 7 rows of 208x272 cells.
rows: 0 sweep, 1 carry crate (loading), 2 eat bento (seated on a crate), 3 lean + hot cup (steam), 4 forklift driver (seated),
5 cards pair (D + D on crates), 6 sit on crate and drink can. Painted at 4x, downscaled."""
import math, os, sys, random
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.join(HERE, '..', '..')
S = 4; CW, CH = 208, 272
INK = (28, 20, 22); REF = (236, 236, 228); BOOT = (26, 24, 26); BOOTL = (70, 64, 60); SKIN = (226, 178, 138)
LOOK = {
 'D': dict(main=(232, 103, 28), dark=(190, 74, 18), lite=(246, 140, 64), pants=(232, 103, 28), pdark=(190, 74, 18), glove=(34, 38, 58), glovel=(64, 72, 104), bands=True,
           tee=(40, 40, 46), head='c2_bosoK2_idle', hbox=(76, 24, 132, 70)),
 'R': dict(main=(98, 60, 160), dark=(66, 38, 114), lite=(132, 92, 190), pants=(52, 34, 90), pdark=(38, 24, 66), glove=SKIN, glovel=(240, 196, 156), bands=False,
           tee=(236, 232, 224), head='c2_bosoK1_idle', hbox=(76, 12, 132, 70)),
}
def P(pts): return [(x * S, y * S) for x, y in pts]
def ell(d, cx, cy, rx, ry, fill): d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=fill)
def limb(d, a, b, c, r1, r2, col, ol=1.7):
    for o_, cc in ((ol, INK), (0, col)):
        for (p, q, r) in ((a, b, r1), (b, c, r2)):
            rr = r + o_; d.line(P([p, q]), fill=cc, width=int(rr * 2 * S))
            for z in (p, q): ell(d, z[0], z[1], rr, rr, cc)
def poly(d, pts, col, ol=1.7):
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    big = [(x + (ol if x > cx else -ol), y + (ol if y > cy else -ol)) for x, y in pts]
    d.polygon(P(big), fill=INK); d.polygon(P(pts), fill=col)
def rect(d, x, y, w, h, col, ol=1.6):
    d.rectangle([(x - ol) * S, (y - ol) * S, (x + w + ol) * S, (y + h + ol) * S], fill=INK); d.rectangle([x * S, y * S, (x + w) * S, (y + h) * S], fill=col)
def band(d, a, b, r, t, col=REF):
    x = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t; ang = math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi / 2
    dx, dy = math.cos(ang) * r * 0.92, math.sin(ang) * r * 0.92; L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; ux, uy = (b[0] - a[0]) / L * 1.6, (b[1] - a[1]) / L * 1.6
    d.polygon(P([(x - dx - ux, y - dy - uy), (x + dx - ux, y + dy - uy), (x + dx + ux, y + dy + uy), (x - dx + ux, y - dy + uy)]), fill=col)
def hand(d, c, L, r=6.2):
    ell(d, c[0], c[1], r + 1.6, r + 1.6, INK); ell(d, c[0], c[1], r, r, L['glove']); ell(d, c[0] - r * 0.25, c[1] - r * 0.3, r * 0.45, r * 0.4, L['glovel'])
def boot(d, c, w, flip=1):
    x, y = c; poly(d, [(x - w * 0.55 * flip, y - 8), (x + w * 0.45 * flip, y - 8), (x + w * 0.65 * flip, y), (x + w * 0.65 * flip, y + 4), (x - w * 0.55 * flip, y + 4)], BOOT)
    d.line(P([(x - w * 0.45 * flip, y - 4), (x + w * 0.4 * flip, y - 4)]), fill=BOOTL, width=S)
HEADS = {}
def head_img(look):
    if look in HEADS: return HEADS[look]
    L = LOOK[look]; im = Image.open(os.path.join(WT, 'world', L['head'] + '.webp')).convert('RGBA').crop((0, 0, 208, 272)).crop(L['hbox'])
    HEADS[look] = im; return im
def figure(L, look, J):
    im = Image.new('RGBA', (CW * S, CH * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if J.get('pre'): J['pre'](d)
    ba = J['back']; limb(d, ba[0], ba[1], ba[2], 8.6, 7.6, L['dark']); hand(d, ba[2], L)
    for lg, fl in ((J['lleg'], -1), (J['rleg'], 1)):
        limb(d, lg[0], lg[1], (lg[2][0], lg[2][1] - 9), J.get('thick', 11.5), 9.8, L['pants'])
        d.line(P([(lg[1][0] + 2.5, lg[1][1] - 4), (lg[2][0] + 2.5, lg[2][1] - 9)]), fill=L['pdark'], width=int(2.2 * S))
        if L['bands']: band(d, lg[1], lg[2], 9.8, 0.55)
        boot(d, lg[2], 22, fl)
    hl, hr = J['hips']; sl, sr = J['sh']
    poly(d, [(hl[0] - 8, hl[1] - 8), (hr[0] + 8, hr[1] - 8), (hr[0] + 7, hr[1] + 6), (hl[0] - 7, hl[1] + 6)], L['pants'])
    flare = 10 if look == 'R' else 6
    poly(d, [(sl[0] - 4, sl[1] - 3), (sr[0] + 4, sr[1] - 3), (sr[0] + 2, sr[1] + 22), (hr[0] + flare, hr[1] + (8 if look == 'R' else -1)), (hl[0] - flare, hl[1] + (8 if look == 'R' else -1)), (sl[0] - 2, sl[1] + 22)], L['main'])
    d.polygon(P([((sl[0] + sr[0]) / 2 + 8, sl[1]), (sr[0] + 2, sr[1] + 2), (hr[0] + 5, hr[1] - 4), ((hl[0] + hr[0]) / 2 + 10, hl[1] - 4)]), fill=L['dark'])
    d.polygon(P([(sl[0] + 1, sl[1] + 1), (sl[0] + 9, sl[1] - 1), (sl[0] + 7, sl[1] + 15), (sl[0], sl[1] + 17)]), fill=L['lite'])
    mx = (sl[0] + sr[0]) / 2; my = sl[1]; hm = (hl[0] + hr[0]) / 2
    d.polygon(P([(mx - 9, my - 4), (mx + 9, my - 4), (mx + 2, my + 20), (mx - 2, my + 20)]), fill=L['tee'])
    if look == 'R':
        for i in range(4): d.line(P([(mx - 7 + i * 0.3, my + 1 + i * 4.5), (mx + 7 - i * 0.3, my + 1 + i * 4.5)]), fill=(150, 150, 160), width=S)
        for q in (0.35, 0.62): 
            for sx_ in (-17, 17): ell(d, mx + sx_, my + (hl[1] - my) * q, 1.7, 1.7, (226, 180, 70))
    else:
        for sx_ in (-11, 11): d.line(P([(mx + sx_, my - 1), (mx + sx_ * 1.05 + hm - mx, hl[1] - 4)]), fill=REF, width=int(3 * S))
        yb = my + (hl[1] - my) * 0.6; d.line(P([(sl[0] + 1, yb), (sr[0] - 1, yb)]), fill=REF, width=int(3.4 * S))
    d.line(P([(hl[0] - 6, hl[1] - 3), (hr[0] + 6, hr[1] - 3)]), fill=L['dark'], width=int(2.2 * S))
    hd = head_img(look); hd = hd.resize((hd.width * S, hd.height * S), Image.LANCZOS)
    if J.get('htilt'): hd = hd.rotate(J['htilt'], resample=Image.BICUBIC, expand=True)
    hx, hy = J['head']  # chin point
    im.alpha_composite(hd, (int(hx * S - hd.width / 2), int(hy * S - hd.height + 3 * S)))
    if J.get('mid'): J['mid'](d)
    fa = J['front']; limb(d, fa[0], fa[1], fa[2], 9.0, 8.0, L['main']); d.line(P([(fa[0][0] + 2, fa[0][1] + 3), (fa[1][0] + 2, fa[1][1])]), fill=L['lite'], width=int(1.8 * S))
    if L['bands']: band(d, fa[1], fa[2], 8.0, 0.55)
    hand(d, fa[2], L)
    if J.get('post'): J['post'](d)
    return im
def shift(J, dx=0, dy=0, parts=('sh', 'hips', 'head', 'back', 'front', 'lleg', 'rleg')):
    out = dict(J)
    for k in parts:
        v = J[k]
        out[k] = (v[0] + dx, v[1] + dy) if (isinstance(v, tuple) and len(v) == 2 and not isinstance(v[0], tuple)) else tuple((p[0] + dx, p[1] + dy) for p in v)
    return out
def STAND(dx=0, dy=0):
    return dict(sh=((76 + dx, 82 + dy), (132 + dx, 82 + dy)), hips=((88, 152), (120, 152)), head=(104 + dx, 76 + dy), thick=11.5,
                lleg=((90, 158), (88, 206), (86, 252)), rleg=((118, 158), (120, 206), (122, 252)),
                back=((78 + dx, 88 + dy), (70 + dx, 118 + dy), (72 + dx, 146 + dy)), front=((130 + dx, 88 + dy), (138 + dx, 118 + dy), (136 + dx, 146 + dy)))
def SEATED(dx=0, dy=0, cx=104):
    o = cx - 104
    return dict(sh=((76 + o + dx, 132 + dy), (132 + o + dx, 132 + dy)), hips=((88 + o, 202), (120 + o, 202)), head=(104 + o + dx, 126 + dy), thick=12.5,
                lleg=((88 + o, 204), (78 + o, 222), (76 + o, 252)), rleg=((120 + o, 204), (130 + o, 222), (132 + o, 252)),
                back=((78 + o + dx, 138 + dy), (70 + o + dx, 168 + dy), (80 + o + dx, 190 + dy)), front=((130 + o + dx, 138 + dy), (138 + o + dx, 168 + dy), (128 + o + dx, 190 + dy)))
def crate_seat(d, cx=104, w=96):
    x = cx - w / 2; rect(d, x, 206, w, 52, (176, 134, 84)); d.rectangle([x * S, 206 * S, (x + w) * S, 214 * S], fill=(206, 164, 108))
    for i in range(1, 3): d.line(P([(x + 2, 206 + i * 17), (x + w - 2, 206 + i * 17)]), fill=(120, 86, 50), width=int(1.4 * S))
    d.line(P([(x + w * 0.5, 214), (x + w * 0.5, 258)]), fill=(120, 86, 50), width=int(1.4 * S))
def steam(d, x, y, f, n=3):
    for i in range(n):
        ph = (f * 0.5 + i * 0.7); xs = x + math.sin(ph * 2.2 + i) * 3 + (i - 1) * 4; yy = y - 6 - i * 7 - (f % 2) * 2
        d.line(P([(xs, yy + 6), (xs + math.sin(ph) * 2.5, yy), (xs - math.sin(ph) * 2.5, yy - 6)]), fill=(236, 240, 246, 200), width=int(1.8 * S))
def card(d, x, y, back=None, rot=0, w=10, h=14):
    c = back or (240, 238, 228); d.rectangle([(x - 1.2) * S, (y - 1.2) * S, (x + w + 1.2) * S, (y + h + 1.2) * S], fill=INK); d.rectangle([x * S, y * S, (x + w) * S, (y + h) * S], fill=c)
    if back: d.rectangle([(x + 2) * S, (y + 2) * S, (x + w - 2) * S, (y + h - 2) * S], outline=(240, 220, 160), width=S // 2)

# ------------------------------------------------------------------ poses (4 frames each)
def p_sweep(f, look):
    L = LOOK[look]; bx = (46, 62, 80, 62)[f]; sx = (-3, 0, 3, 0)[f]; J = STAND(sx, 0); J['htilt'] = (3, 0, -3, 0)[f]; J['head'] = (104 + sx, 79)
    top = (136 + sx, 104); lo = (112 + sx * 0.6, 134)
    def hp(t): return (top[0] + (bx - top[0]) * t, top[1] + (252 - top[1]) * t)
    J['front'] = ((130 + sx, 88), (142 + sx, 112), hp(0.08)); J['back'] = ((78 + sx, 88), (88 + sx, 118), hp(0.42))
    def pre(d): pass
    def mid(d):
        # the broom handle sits in front of the torso, bristles on the floor
        d.line(P([(top[0] + (bx - top[0]) * -0.1, top[1] - 12), (bx, 250)]), fill=INK, width=int(5.2 * S)); d.line(P([(top[0] + (bx - top[0]) * -0.1, top[1] - 12), (bx, 250)]), fill=(168, 124, 72), width=int(3 * S))
        poly(d, [(bx - 15, 244), (bx + 15, 244), (bx + 21, 259), (bx - 21, 259)], (206, 170, 84))
        for i in range(-3, 4): d.line(P([(bx + i * 5, 246), (bx + i * 6.6, 258)]), fill=(140, 108, 50), width=S // 2)
        if f in (1, 2, 3):
            for i in range(3): ell(d, bx + (f - 1.5) * 9 + i * 9 - 8, 255 - (i % 2) * 5, 5 - i, 3.5, (196, 190, 180, 150))
    J['mid'] = mid; return J
def p_carry(f, look):
    L = LOOK[look]; J = STAND(0, 0); bend = (0, 6, 12, 6)[f]
    J['sh'] = ((76, 82 + bend * 1.2), (132, 82 + bend * 1.2)); J['head'] = (104 + (0, 2, 4, 2)[f], 76 + bend * 1.3); J['htilt'] = (0, 4, 8, 4)[f]
    ky = 138 + bend * 1.2
    J['lleg'] = ((90, 158), (84 - bend * 0.5, 204), (86, 252)); J['rleg'] = ((118, 158), (124 + bend * 0.5, 204), (122, 252)); J['hips'] = ((88, 152 + bend * 0.2), (120, 152 + bend * 0.2))
    J['back'] = ((78, 90 + bend * 1.2), (62, ky - 4), (70, ky + 10)); J['front'] = ((130, 90 + bend * 1.2), (146, ky - 4), (138, ky + 10))
    def mid(d):
        x, y, w, h = 70, ky - 14, 68, 48
        rect(d, x, y, w, h, (196, 150, 92)); d.rectangle([x * S, y * S, (x + w) * S, (y + 8) * S], fill=(218, 174, 114)); d.rectangle([(x + w / 2 - 5) * S, y * S, (x + w / 2 + 5) * S, (y + h) * S], fill=(230, 214, 160))
        d.rectangle([(x + 8) * S, (y + 22) * S, (x + 28) * S, (y + 38) * S], fill=(244, 244, 236)); d.line(P([(x + 11, y + 28), (x + 25, y + 28)]), fill=(90, 90, 100), width=S); d.line(P([(x + 11, y + 33), (x + 22, y + 33)]), fill=(90, 90, 100), width=S)
        d.polygon(P([(x + w - 22, y + 22), (x + w - 8, y + 22), (x + w - 15, y + 36)]), fill=(210, 60, 50))  # fragile arrow
    J['mid'] = mid; return J
def p_bento(f, look):
    L = LOOK[look]; J = SEATED(0, 0); mouth = (0, 0.45, 1, 0.45)[f]
    J['head'] = (104, 126 - 2 * mouth); J['htilt'] = (4, 0, -5, 0)[f]
    hx = 128 - 14 * mouth; hy = 176 - 58 * mouth
    J['front'] = ((130, 138), (140, 164 - 8 * mouth), (hx, hy)); J['back'] = ((78, 138), (66, 166), (84, 176))
    def pre(d): crate_seat(d)
    def mid(d):
        bx, by = 62, 160
        rect(d, bx, by, 46, 28, (226, 70, 56)); rect(d, bx + 2, by + 2, 42, 11, (246, 244, 236)); d.rectangle([(bx + 4) * S, (by + 4) * S, (bx + 22) * S, (by + 11) * S], fill=(250, 250, 244))
        ell(d, bx + 13, by + 7, 3, 2.4, (196, 52, 52)); d.rectangle([(bx + 24) * S, (by + 4) * S, (bx + 40) * S, (by + 11) * S], fill=(120, 168, 70)); d.rectangle([(bx + 4) * S, (by + 15) * S, (bx + 40) * S, (by + 20) * S], fill=(210, 150, 70))
    def post(d):
        x, y = J['front'][2]; ex = x - 20; ey = y + 14 - 14 * (1 - mouth)
        d.line(P([(x, y), (ex, ey)]), fill=INK, width=int(3.4 * S)); d.line(P([(x, y), (ex, ey)]), fill=(214, 176, 116), width=int(1.8 * S))
    J.update(pre=pre, mid=mid, post=post); return J
def p_lean(f, look):
    L = LOOK[look]; J = STAND(0, 0); sip = (0, 0, 1, 0)[f]
    J['lleg'] = ((90, 158), (92, 206), (96, 252)); J['rleg'] = ((118, 158), (110, 208), (86, 250)); J['htilt'] = (-3, -3, 2, -3)[f]; J['head'] = (104 + (0, 0, 2, 0)[f], 76)
    J['back'] = ((78, 90), (74, 122), (88, 146))
    hx = 138 - 22 * sip; hy = 142 - 60 * sip
    J['front'] = ((130, 90), (146, 116 - 8 * sip), (hx, hy))
    def post(d):
        x, y = J['front'][2]; rect(d, x - 5, y - 15, 11, 14, (240, 240, 236)); d.rectangle([(x - 5) * S, (y - 15) * S, (x + 6) * S, (y - 12) * S], fill=(120, 70, 50))
        if not sip: steam(d, x, y - 17, f)
    J['post'] = post
    return J
def p_lean_rot(f, look):
    L = LOOK[look]; J = p_lean(f, look); return J
def p_driver(f, look):
    L = LOOK[look]; J = SEATED(0, 0); J['htilt'] = (0, -3, 0, 3)[f]; J['head'] = (104 + (0, -2, 0, 2)[f], 126)
    # hands out front on the wheel / lever; knees wide
    J['back'] = ((78, 138), (66, 166), (76, 150 + (0, 0, 4, 0)[f])); J['front'] = ((130, 138), (142, 160), (132 - (0, 6, 0, 3)[f], 150 - (0, 4, 0, 2)[f]))
    def pre(d):
        rect(d, 62, 178, 84, 30, (60, 60, 68)); d.rectangle([66 * S, 182 * S, 142 * S, 190 * S], fill=(88, 88, 98))  # seat back + cushion block behind the figure
    def mid(d):
        # steering wheel in front of the chest + column
        d.line(P([(104, 212), (104, 168)]), fill=INK, width=int(7 * S)); d.line(P([(104, 212), (104, 168)]), fill=(70, 70, 76), width=int(4 * S))
        ell(d, 104, 166, 26, 7, INK); ell(d, 104, 166, 24, 5, (46, 46, 52)); ell(d, 104, 166, 17, 2.4, (90, 90, 98))
    J['pre'] = pre; J['mid'] = mid; return J
def p_can(f, look):
    L = LOOK[look]; J = SEATED(0, 0); sip = (0, 0, 1, 1)[f]
    J['head'] = (104, 126); J['htilt'] = (0, 0, -6, -6)[f]
    J['front'] = ((130, 138), (142, 162 - 10 * sip), (124 - 6 * sip, 176 - 56 * sip)); J['back'] = ((78, 138), (68, 168), (80, 192))
    def pre(d): crate_seat(d)
    def post(d):
        x, y = J['front'][2]; rect(d, x - 5, y - 15, 10, 15, (196, 52, 60)); d.rectangle([(x - 5) * S, (y - 10) * S, (x + 5) * S, (y - 7) * S], fill=(240, 240, 236))
    J.update(pre=pre, post=post); return J
def p_cards(f, look):
    """both players in one cell: left = D (orange), right = R (purple); head tilts toward the table; one plays a card per frame"""
    return None
def cards_cell(f, looks=('D', 'R')):
    im = Image.new('RGBA', (CW * S, CH * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # shared upturned table crate in the middle
    rect(d, 84, 206, 40, 52, (160, 120, 74)); d.rectangle([80 * S, 200 * S, 128 * S, 208 * S], fill=(206, 164, 108)); d.rectangle([76 * S, 200 * S, 132 * S, 201 * S], fill=INK)
    d.line(P([(84, 226), (124, 226)]), fill=(112, 80, 46), width=int(1.4 * S))
    for (lk, cx, tilt, side) in ((looks[0], 54, -7, 1), (looks[1], 154, 7, -1)):
        L = LOOK[lk]; J = SEATED(0, 0, cx); J['htilt'] = tilt; J['head'] = (cx + side * 3, 128)
        play = (f == 0 and lk == 'D') or (f == 2 and lk == 'R')
        # the playing hand reaches the table, the other holds a fan of cards at the chest
        hold = (cx + side * 18, 160); reach = (cx + side * 44, 194)
        if side == 1: J['front'] = ((cx + 26, 138), (cx + 44, 164), reach if play else (cx + 34, 190)); J['back'] = ((cx - 26, 138), (cx - 34, 164), (cx - 8, 160))
        else: J['back'] = ((cx - 26, 138), (cx - 44, 164), reach if play else (cx - 34, 190)); J['front'] = ((cx + 26, 138), (cx + 34, 164), (cx + 8, 160))
        J['pre'] = (lambda cx=cx: (lambda dd: crate_seat(dd, cx, 60)))(); 
        def post(dd, cx=cx, side=side, lk=lk):
            fx = cx + (-8 if side == 1 else 8); 
            for i in range(3): card(dd, fx - 9 + i * 6, 146 - abs(i - 1) * 2, (120, 70, 150) if lk == 'R' else (196, 70, 56), 0)
        J['post'] = post
        figd = figure(L, lk, J); im.alpha_composite(figd)
        d = ImageDraw.Draw(im)
    d = ImageDraw.Draw(im)
    card(d, 92, 196, (240, 238, 228)); card(d, 106, 199, (196, 70, 56)); card(d, 100, 192, (240, 238, 228)) if f % 2 else None
    if f in (0, 2): card(d, 100 if f == 0 else 108, 188, (240, 238, 228))
    return im
ROWS = [p_sweep, p_carry, p_bento, p_lean, p_driver, None, p_can]
def build(look):
    sheet = Image.new('RGBA', (CW * 4, CH * len(ROWS)), (0, 0, 0, 0))
    for r, fn in enumerate(ROWS):
        for f in range(4):
            if fn is None: cell = cards_cell(f, ('D', 'D'))  # Issue #54: both card players are Masa's orange Dock Hands (the old purple bowler-hat R look is deleted)
            else:
                J = fn(f, look); cell = figure(LOOK[look], look, J)
                if fn is p_lean: cell = cell.rotate(-6, resample=Image.BICUBIC, center=(104 * S, 258 * S))
            cell = cell.resize((CW, CH), Image.LANCZOS); sheet.alpha_composite(cell, (f * CW, r * CH))
    return sheet
if __name__ == '__main__':
    for look in ('D',):  # Issue #54: the old purple bowler-hat Rider sheet is deleted
        sh = build(look); sh.save(os.path.join(WT, 'world', 'mdc_%s.webp' % look), quality=92, method=6); print('wrote', look, sh.size)
