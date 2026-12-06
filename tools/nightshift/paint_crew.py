#!/workspace/pwenv/bin/python3
"""Night Shift crew art, hand-built in code (no source art, no generators): Kenta the delivery kid and the three night-run hires
(Hiro, Taki, Jun). Each is his own figure: a jointed cel body (ink outline, flat fill, one shade tone, painted at 4x and boxed down),
with his own head, hair, clothes and colours. Poses are real joint poses, not tints: stand / breathe, walk, run, sit (on a milk crate),
kneel (kn), hurt flinch, lying flat, plus the front map / fig / fig_hurt / fig_down and a 360x480 talking portrait.
Grid matches the crew sheets: cell 208x272, content 192x256 at (8,8); walk/run 8x4, idle/sit/hurt/kn 4x4; rows down, left, right, up.
Writes world/ns_kenta_* and world/ns_hire_<who>_{walk,run,idle,sit,hurt,kn,lie,map,fig,fig_hurt,fig_down}.webp (sprites only; portraits/ns_*_neutral.webp are the approved generated busts and are NOT written here). Deterministic."""
import math, os, sys
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); WD = os.path.join(HERE, '..', '..', 'world')
PREV = os.environ.get('PREV', '/workspace/night-shift/art_prev')
S = 4
INK = (34, 27, 26, 255)
def sh(c, f=0.78): return (int(c[0] * f), int(c[1] * f), int(c[2] * f), 255)
def lt(c, f=0.22): return tuple(int(c[i] + (255 - c[i]) * f) for i in range(3)) + (255,)

LOOKS = {
  'kenta': dict(skin=(236, 198, 164), hair=(30, 26, 30), top=(40, 150, 160), top2=(250, 204, 60), leg=(52, 64, 108), shoe=(240, 240, 236), sole=(200, 60, 50),
                cap=(196, 52, 46), hairstyle='cap', bag=(70, 56, 46), kid=0.96, eyes='round', coverall=False),
  'hiro':  dict(skin=(224, 178, 140), hair=(26, 22, 22), top=(112, 128, 100), top2=(222, 226, 214), leg=(112, 128, 100), shoe=(60, 48, 40), sole=(30, 26, 24),
                hat=(244, 196, 40), hairstyle='short', kid=1.0, eyes='calm', coverall=True),
  'taki':  dict(skin=(214, 166, 126), hair=(96, 62, 40), top=(104, 120, 112), top2=(222, 226, 214), leg=(104, 120, 112), shoe=(70, 54, 44), sole=(30, 26, 24),
                band=(52, 92, 150), hairstyle='band', kid=1.02, eyes='sharp', coverall=True),
  'jun':   dict(skin=(240, 206, 176), hair=(36, 32, 34), top=(120, 124, 96), top2=(222, 226, 214), leg=(120, 124, 96), shoe=(54, 50, 48), sole=(28, 26, 24),
                hairstyle='buzz', glasses=True, kid=0.98, eyes='round', coverall=True),
}

def P(x, y): return (x * S, y * S)
def cap_(d, a, b, w, fill, ink=True):
    ax, ay = P(*a); bx, by = P(*b); W_ = w * S; o = 2.2 * S
    if ink:
        d.line([(ax, ay), (bx, by)], fill=INK, width=int(W_ + 2 * o)); r = W_ / 2 + o
        d.ellipse([ax - r, ay - r, ax + r, ay + r], fill=INK); d.ellipse([bx - r, by - r, bx + r, by + r], fill=INK)
    d.line([(ax, ay), (bx, by)], fill=fill, width=int(W_)); r = W_ / 2
    d.ellipse([ax - r, ay - r, ax + r, ay + r], fill=fill); d.ellipse([bx - r, by - r, bx + r, by + r], fill=fill)
def poly(d, pts, fill, ink=True):
    q = [P(*p) for p in pts]
    d.polygon(q, fill=fill)
    if ink: d.line(q + [q[0]], fill=INK, width=int(2.4 * S), joint='curve')
def ell(d, c, rx, ry, fill, ink=True, w=2.4):
    x, y = P(*c); box = [x - rx * S, y - ry * S, x + rx * S, y + ry * S]
    if ink: d.ellipse([box[0] - w * S, box[1] - w * S, box[2] + w * S, box[3] + w * S], fill=INK)
    d.ellipse(box, fill=fill)
def ln(d, a, b, col=INK, w=2.0): d.line([P(*a), P(*b)], fill=col, width=int(w * S))

def lerp(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
def limb2(root, l1, a1, l2, a2):
    """angles from straight down (radians, + = toward +x)"""
    m = (root[0] + math.sin(a1) * l1, root[1] + math.cos(a1) * l1)
    e = (m[0] + math.sin(a2) * l2, m[1] + math.cos(a2) * l2)
    return m, e

# ------------------------------------------------------------------ the skeleton for one frame
def pose(face, kind, fr, L):
    k = L['kid']; side = face in (1, 2); sx = -1 if face == 1 else 1
    J = dict(face=face, side=side, sx=sx, kind=kind)
    gy = 250; hipY = 150; shY = 84; bob = 0; lean = 0
    TH, SN, UA, FA = 50 * k, 50 * k, 37 * k, 35 * k
    if kind == 'idle': bob = (0, 1, 2, 1)[fr % 4]
    t = (fr % 8) / 8 * math.tau
    if kind in ('walk', 'run'):
        amp = 0.42 if kind == 'walk' else 0.75; bob = abs(math.sin(t)) * (-2.4 if kind == 'walk' else -4.5); lean = 0 if kind == 'walk' else 5
    hipY = gy - (TH + SN) + 1; shY = hipY - 66 * k
    J.update(gy=gy)
    if kind == 'sit':
        hipY = 184; shY = hipY - 66 * k; bob = (0, 1, 1, 0)[fr % 4] * 0.6
    if kind == 'kn':
        hipY = 198; shY = hipY - 62 * k; lean = 7 + (0, 1, 2, 1)[fr % 4]
    if kind == 'hurt':
        lean = -(6 + (0, 4, 7, 3)[fr % 4])
    J['bob'] = bob
    cx = 96
    # torso
    hip = (cx, hipY + bob); shc = (cx + (lean if side else 0) * sx, shY + bob + (abs(lean) * 0.3 if not side else 0))
    if not side and kind == 'hurt': shc = (cx, shY + bob + 3)
    if not side and kind == 'kn': shc = (cx, shY + bob + 4)
    J['hip'] = hip; J['sh'] = shc
    hr = 22 * (0.98 if k < 1 else 1)
    J['head'] = (shc[0] + (lean * 0.5 * sx if side else 0), shc[1] - 12 * k - hr + 2); J['hr'] = hr
    # legs + arms
    legs = []; arms = []
    if side:
        if kind in ('walk', 'run', 'idle', 'hurt'):
            for ph in (0, math.pi):
                if kind in ('walk', 'run'):
                    s_ = math.sin(t + ph); a1 = s_ * amp; c_ = math.cos(t + ph)
                    bend = max(0, -c_) * (0.9 if kind == 'walk' else 1.5) if s_ > -0.2 else 0.15
                    bend = (max(0.0, math.sin(t + ph + 1.6)) * (0.7 if kind == 'walk' else 1.4))
                    a2 = a1 - bend
                else: a1 = 0.04 if ph == 0 else -0.05; a2 = a1 - 0.02
                if kind == 'hurt': a1 += 0.12; a2 = a1 - 0.05
                m, e = limb2(hip, TH, a1 * sx, SN, a2 * sx); legs.append((hip, m, e, ph == 0))
            for ph in (math.pi, 0):
                if kind in ('walk', 'run'):
                    a1 = math.sin(t + ph) * amp * 0.9; a2 = a1 + (0.35 if kind == 'walk' else 1.3)
                elif kind == 'hurt': a1 = -1.9 + (fr % 4) * 0.08; a2 = a1 + 1.9
                else: a1 = 0.06 + (0, 0.02, 0.04, 0.02)[fr % 4]; a2 = a1 + 0.15
                root = (shc[0] - 2 * sx, shc[1] + 6)
                m, e = limb2(root, UA, a1 * sx, FA, a2 * sx); arms.append((root, m, e, ph == 0))
        elif kind == 'sit':
            for near in (False, True):
                h_ = (hip[0] - 2 * sx, hip[1]); kn_ = (hip[0] + 44 * k * sx, hip[1] + 2 - (2 if near else 0)); ft = (kn_[0] + 4 * sx + (0 if near else -6 * sx), gy)
                legs.append((h_, kn_, ft, near))
            for near in (False, True):
                root = (shc[0] - 2 * sx, shc[1] + 6); m, e = limb2(root, UA, 0.35 * sx, FA, 1.25 * sx); arms.append((root, m, e, near))
        elif kind == 'kn':
            legs.append(((hip[0], hip[1]), (hip[0] - 4 * sx, gy - 6), (hip[0] - 46 * k * sx, gy - 3), False))
            legs.append(((hip[0], hip[1]), (hip[0] + 40 * k * sx, hip[1] + 4), (hip[0] + 42 * k * sx, gy), True))
            root = (shc[0], shc[1] + 6)
            arms.append((root,) + limb2(root, UA, 0.2 * sx, FA, 0.9 * sx) + (False,))
            arms.append((root,) + limb2(root, UA, 0.55 * sx, FA, 0.45 * sx) + (True,))
    else:
        hw = 11 * k; sw = 26 * k
        for i, xo in enumerate((-hw, hw)):
            h_ = (hip[0] + xo, hip[1])
            if kind in ('walk', 'run'):
                s_ = math.sin(t + i * math.pi); lift = max(0, s_) * (10 if kind == 'walk' else 18)
                kn_ = (h_[0] + xo * 0.05, h_[1] + TH - lift * 0.4); ft = (h_[0] + xo * 0.15, gy - lift + (-s_ * 2))
            elif kind == 'sit':
                kn_ = (h_[0] + xo * 0.5, h_[1] + 14); ft = (h_[0] + xo * 0.45, gy)
            elif kind == 'kn':
                if i == 0: kn_ = (h_[0] - 8, gy - 8); ft = (h_[0] - 6, gy - 4)
                else: kn_ = (h_[0] + 10, h_[1] + 18); ft = (h_[0] + 9, gy)
            elif kind == 'hurt':
                kn_ = (h_[0] + xo * 0.45, h_[1] + TH - 2); ft = (h_[0] + xo * 0.9, gy)
            else:
                kn_ = (h_[0] + xo * 0.08, h_[1] + TH); ft = (h_[0] + xo * 0.12, gy)
            legs.append((h_, kn_, ft, True))
        for i, xo in enumerate((-sw, sw)):
            root = (shc[0] + xo, shc[1] + 7); dirx = -1 if i == 0 else 1
            if kind in ('walk', 'run'):
                s_ = math.sin(t + i * math.pi + math.pi); hand = (root[0] + dirx * 5, root[1] + UA + FA - 8 - max(0, s_) * (8 if kind == 'walk' else 18) + max(0, -s_) * 2)
                m = (root[0] + dirx * 6, root[1] + UA * 0.95)
            elif kind == 'sit':
                m = (root[0] + dirx * 4, root[1] + UA * 0.9); hand = (legs[i][1][0] - dirx * 2, legs[i][1][1] - 4)
            elif kind == 'kn':
                m = (root[0] + dirx * 6, root[1] + UA * 0.9); hand = (legs[i][1][0] + dirx * 2, legs[i][1][1] - 8) if i == 1 else (root[0] + dirx * 9, root[1] + UA + FA - 4)
            elif kind == 'hurt':
                m = (root[0] + dirx * 12, root[1] + 20); hand = (shc[0] + dirx * 6, shc[1] - 18 + (fr % 4))
            else:
                br = (0, 0.5, 1, 0.5)[fr % 4]; m = (root[0] + dirx * 5, root[1] + UA * 0.97 - br * 0.3); hand = (root[0] + dirx * 6, root[1] + UA + FA - 2 - br * 0.5)
            arms.append((root, m, hand, True))
    J['legs'] = legs; J['arms'] = arms
    return J

# ------------------------------------------------------------------ painting
def shoe(d, ft, J, L, near=True):
    c = L['shoe'] if near else sh(L['shoe'], 0.85)
    if J['side']:
        sx = J['sx']; poly(d, [(ft[0] - 7 * sx, ft[1] - 7), (ft[0] + 12 * sx, ft[1] - 4), (ft[0] + 13 * sx, ft[1] + 1), (ft[0] - 8 * sx, ft[1] + 1)], c)
        ln(d, (ft[0] - 8 * sx, ft[1] + 0.5), (ft[0] + 13 * sx, ft[1] + 0.5), L['sole'], 2.2)
    else:
        ell(d, (ft[0], ft[1] - 3), 8.5, 5.5, c); ln(d, (ft[0] - 7, ft[1] + 1), (ft[0] + 7, ft[1] + 1), L['sole'], 2)

def draw_leg(d, Lg, J, L):
    h, kn, ft, near = Lg; c = L['leg'] if near else sh(L['leg'], 0.82)
    cap_(d, h, kn, 17 * L['kid'], c); cap_(d, kn, (ft[0], ft[1] - 6), 15 * L['kid'], c)
    if L['coverall']:  # reflective band on the shin
        p = lerp(kn, ft, 0.42); q = lerp(kn, ft, 0.52)
        cap_(d, p, q, 14 * L['kid'], L['top2'] if near else sh(L['top2'], 0.85), ink=False)
    else:  # cargo pocket on the thigh
        p = lerp(h, kn, 0.5); ell(d, p, 4.5, 5.5, sh(c, 0.85), ink=False)
    shoe(d, ft, J, L, near)

def draw_arm(d, A, J, L):
    r, m, e, near = A; c = L['top'] if near else sh(L['top'], 0.82)
    cap_(d, r, m, 13.5 * L['kid'], c); cap_(d, m, e, 12 * L['kid'], c)
    cuff = lerp(m, e, 0.8); cap_(d, cuff, lerp(m, e, 0.9), 12.5, sh(c, 0.8), ink=False)
    ell(d, (e[0], e[1] + 2), 5.6, 5.6, L['skin'] + (255,) if near else sh(L['skin'] + (255,), 0.9))

def draw_torso(d, J, L):
    h = J['hip']; s = J['sh']; k = L['kid']; side = J['side']; sx = J['sx']; c = L['top'] + (255,) if len(L['top']) == 3 else L['top']
    c = tuple(L['top']) + (255,)
    if side:
        pts = [(s[0] - 13 * sx, s[1] - 2), (s[0] + 13 * sx, s[1] - 1), (h[0] + 13 * sx, h[1] + 2), (h[0] - 13 * sx, h[1] + 2)]
    else:
        w1, w2 = 27 * k, 19 * k
        pts = [(s[0] - w1, s[1] + 2), (s[0] - w1 + 4, s[1] - 4), (s[0] + w1 - 4, s[1] - 4), (s[0] + w1, s[1] + 2), (h[0] + w2, h[1] + 3), (h[0] - w2, h[1] + 3)]
    poly(d, pts, c)
    # belt line / waist
    wy = h[1] - 2; wxL = min(p[0] for p in pts[-2:]); wxR = max(p[0] for p in pts[-2:])
    if L['coverall']:
        # chest band + a dark zip
        y = s[1] + (s[1] * 0 + 22)
        if side: poly(d, [(s[0] - 12 * sx, y), (s[0] + 12.5 * sx, y + 1), (s[0] + 12.5 * sx, y + 6), (s[0] - 12 * sx, y + 5)], tuple(L['top2']) + (255,), ink=False)
        elif J['face'] == 0:
            poly(d, [(s[0] - 24 * k, y), (s[0] + 24 * k, y), (s[0] + 23 * k, y + 6), (s[0] - 23 * k, y + 6)], tuple(L['top2']) + (255,), ink=False)
            ln(d, (s[0], s[1] - 3), (h[0], h[1] - 4), sh(c, 0.6), 1.6)
            ell(d, (s[0] - 13, s[1] + 34), 5, 4, sh(c, 0.85), ink=False)  # chest pocket
        else:
            poly(d, [(s[0] - 24 * k, y + 6), (s[0] + 24 * k, y + 6), (s[0] + 23 * k, y + 12), (s[0] - 23 * k, y + 12)], tuple(L['top2']) + (255,), ink=False)
        ln(d, (wxL + 2, wy), (wxR - 2, wy), sh(c, 0.62), 2.2)
    else:
        # courier windbreaker: yellow chevron stripe, zip, hem band; the bag strap crosses the chest
        y = s[1] + 24
        if side: poly(d, [(s[0] - 12 * sx, y), (s[0] + 12.5 * sx, y - 4), (s[0] + 12.5 * sx, y + 2), (s[0] - 12 * sx, y + 6)], tuple(L['top2']) + (255,), ink=False)
        elif J['face'] == 0:
            poly(d, [(s[0] - 25 * k, y - 4), (s[0], y + 6), (s[0] + 25 * k, y - 4), (s[0] + 24 * k, y + 2), (s[0], y + 12), (s[0] - 24 * k, y + 2)], tuple(L['top2']) + (255,), ink=False)
            ln(d, (s[0] + 1, s[1] - 3), (h[0] + 1, h[1] - 2), sh(c, 0.55), 1.6)
        else:
            poly(d, [(s[0] - 25 * k, y + 4), (s[0] + 25 * k, y + 4), (s[0] + 24 * k, y + 10), (s[0] - 24 * k, y + 10)], tuple(L['top2']) + (255,), ink=False)
        ln(d, (wxL + 2, wy - 2), (wxR - 2, wy - 2), sh(c, 0.62), 3)
        bag = tuple(L['bag']) + (255,)
        if J['face'] == 0: ln(d, (s[0] + 20 * k, s[1] - 2), (h[0] - 16 * k, h[1] - 6), bag, 4.2)
        elif J['face'] == 3: ln(d, (s[0] - 20 * k, s[1] - 2), (h[0] + 16 * k, h[1] - 6), bag, 4.2)
        else: ln(d, (s[0] + 2 * sx, s[1] - 2), (s[0] + 2 * sx, h[1] - 10), bag, 3.6)

def draw_bag(d, J, L):
    if L['coverall']: return
    h = J['hip']; bag = tuple(L['bag']) + (255,); sx = J['sx']
    if J['face'] == 0: rr = (h[0] - 30, h[1] - 14, h[0] - 10, h[1] + 6)
    elif J['face'] == 3: rr = (h[0] + 10, h[1] - 14, h[0] + 30, h[1] + 6)
    else: rr = (h[0] - 22 * sx, h[1] - 16, h[0] - 6 * sx, h[1] + 6)
    x0, y0, x1, y1 = min(rr[0], rr[2]), rr[1], max(rr[0], rr[2]), rr[3]
    d.rounded_rectangle([x0 * S - 2.2 * S, y0 * S - 2.2 * S, x1 * S + 2.2 * S, y1 * S + 2.2 * S], radius=4 * S, fill=INK)
    d.rounded_rectangle([x0 * S, y0 * S, x1 * S, y1 * S], radius=3 * S, fill=bag)
    d.line([(x0 * S, (y0 + 6) * S), (x1 * S, (y0 + 6) * S)], fill=sh(bag, 0.7), width=2 * S)

def draw_head(d, J, L):
    c = J['head']; r = J['hr']; f = J['face']; sk = tuple(L['skin']) + (255,); hc = tuple(L['hair']) + (255,); sx = J['sx']
    ell(d, (J['sh'][0] + (2 * sx if J['side'] else 0), J['sh'][1] - 4), 7, 8, sh(sk, 0.85))  # neck
    hs = L['hairstyle']
    # back hair mass (behind the face)
    if f == 3 or hs in ('short', 'cap', 'band'):
        pass
    ell(d, c, r * 0.92, r, sk)
    x, y = c
    if f == 0:
        ell(d, (x - r * 0.92, y + 3), 3.6, 5, sk); ell(d, (x + r * 0.92, y + 3), 3.6, 5, sk)
        ell(d, c, r * 0.92, r, sk, ink=False)
        ey = y + 3
        for dx in (-8, 8):
            if L['eyes'] == 'sharp':
                poly(d, [(x + dx - 4.5, ey - 1), (x + dx + 4.5, ey - 2.4), (x + dx + 4, ey + 2), (x + dx - 4, ey + 2)], INK, ink=False)
            else:
                ell(d, (x + dx, ey), 3.2, 3.8 if L['eyes'] == 'round' else 3.0, INK, ink=False); ell(d, (x + dx + 1, ey - 1.2), 1.1, 1.1, (255, 255, 255, 255), ink=False)
            ln(d, (x + dx - 5, ey - 7 + (1 if L['eyes'] == 'calm' else 0)), (x + dx + 4, ey - 7.5 - (1 if L['eyes'] == 'sharp' and dx > 0 else 0)), hc, 2.2)
        ln(d, (x, ey + 3), (x - 1, ey + 8), sh(sk, 0.7), 1.6)
        ln(d, (x - 4, ey + 13), (x + 4, ey + 13), (120, 60, 56, 255), 1.8)
        if L.get('glasses'):
            for dx in (-8, 8): d.ellipse([P(x + dx - 6, ey - 5)[0], P(x + dx - 6, ey - 5)[1], P(x + dx + 6, ey + 5)[0], P(x + dx + 6, ey + 5)[1]], outline=INK, width=int(1.6 * S))
            ln(d, (x - 2, ey - 1), (x + 2, ey - 1), INK, 1.6)
    elif f in (1, 2):
        ell(d, (x - 4 * sx, y + 3), 3.6, 5, sk)
        poly(d, [(x + r * 0.86 * sx, y - 2), (x + (r * 0.92 + 4) * sx, y + 5), (x + r * 0.86 * sx, y + 8)], sk, ink=False)
        ln(d, (x + r * 0.86 * sx, y - 2), (x + (r * 0.92 + 4) * sx, y + 5), INK, 2); ln(d, (x + (r * 0.92 + 4) * sx, y + 5), (x + r * 0.86 * sx, y + 8), INK, 2)
        ey = y + 3; ex = x + 11 * sx
        if L['eyes'] == 'sharp': poly(d, [(ex - 3, ey - 1.5), (ex + 3, ey - 2.2), (ex + 2.5, ey + 1.8), (ex - 2.5, ey + 1.8)], INK, ink=False)
        else: ell(d, (ex, ey), 2.4, 3.4, INK, ink=False)
        ln(d, (ex - 4, ey - 7), (ex + 3, ey - 7.5), hc, 2.2); ln(d, (x + 12 * sx, y + 13), (x + 17 * sx, y + 13), (120, 60, 56, 255), 1.8)
        if L.get('glasses'):
            d.ellipse([P(ex - 5, ey - 5)[0], P(ex - 5, ey - 5)[1], P(ex + 5, ey + 5)[0], P(ex + 5, ey + 5)[1]], outline=INK, width=int(1.6 * S)); ln(d, (ex - 5, ey - 1), (x - 3 * sx, y - 1), INK, 1.6)
    else:
        ell(d, (x - r * 0.92, y + 3), 3.6, 5, sk); ell(d, (x + r * 0.92, y + 3), 3.6, 5, sk)
        ell(d, c, r * 0.92, r, sk, ink=False)
    # hair / hats
    top = y - r
    if hs == 'cap':  # backwards red cap, black fringe poking out at the front
        capc = tuple(L['cap']) + (255,)
        if f == 0:
            poly(d, [(x - r * 0.95, y - 4), (x - r * 0.7, top + 3), (x, top - 2), (x + r * 0.7, top + 3), (x + r * 0.95, y - 4), (x + 8, y - 7), (x - 8, y - 7)], capc)
            for i in range(-3, 4): poly(d, [(x + i * 5 - 3, y - 7), (x + i * 5 + 3, y - 7), (x + i * 5 + 1, y - 2 + (i % 2) * 2)], hc, ink=False)
            ln(d, (x - r * 0.9, y - 6), (x + r * 0.9, y - 6), sh(capc, 0.6), 2)
        elif f in (1, 2):
            poly(d, [(x + r * 0.95 * sx, y - 5), (x + r * 0.6 * sx, top + 2), (x - r * 0.4 * sx, top), (x - r * 0.95 * sx, y - 6), (x - (r + 12) * sx, y - 4), (x - (r + 12) * sx, y - 1), (x - r * 0.6 * sx, y - 1)], capc)
            for i in range(3): poly(d, [(x + (6 + i * 5) * sx, y - 6), (x + (10 + i * 5) * sx, y - 6), (x + (8 + i * 5) * sx, y - 1)], hc, ink=False)
        else:
            poly(d, [(x - r * 0.95, y - 2), (x - r * 0.7, top + 3), (x, top - 2), (x + r * 0.7, top + 3), (x + r * 0.95, y - 2)], capc)
            poly(d, [(x - 12, y - 4), (x + 12, y - 4), (x + 14, y + 6), (x - 14, y + 6)], sh(capc, 0.8))
            ell(d, (x, y - 8), 5, 3, (240, 240, 236, 255), ink=False)
            poly(d, [(x - r * 0.8, y + 4), (x + r * 0.8, y + 4), (x + r * 0.55, y + 11), (x - r * 0.55, y + 11)], hc, ink=False)
    elif hs in ('short', 'buzz'):
        thick = 9 if hs == 'short' else 5
        if f == 0:
            poly(d, [(x - r * 0.95, y - 2), (x - r * 0.85, top + 4), (x, top - 3), (x + r * 0.85, top + 4), (x + r * 0.95, y - 2), (x + r * 0.6, y - thick + 2), (x + 4, y - thick + 4), (x - 6, y - thick), (x - r * 0.6, y - thick + 3)], hc)
        elif f in (1, 2):
            poly(d, [(x + r * 0.8 * sx, y - thick + 2), (x + r * 0.6 * sx, top + 2), (x - r * 0.3 * sx, top - 2), (x - r * 0.98 * sx, y - 2), (x - r * 0.8 * sx, y + 10), (x - 6 * sx, y - 2), (x + 4 * sx, y - thick + 1)], hc)
        else:
            ell(d, (x, y - 2), r * 0.94, r * 0.95, hc)
        if 'hat' in L:  # hard hat
            hc2 = tuple(L['hat']) + (255,)
            if f in (1, 2): poly(d, [(x - (r + 3) * sx, y - 7), (x - r * 0.6 * sx, top - 2), (x + r * 0.5 * sx, top - 3), (x + (r + 6) * sx, y - 8), (x + (r + 10) * sx, y - 6), (x - (r + 4) * sx, y - 4)], hc2)
            else: poly(d, [(x - r - 3, y - 6), (x - r * 0.7, top - 1), (x, top - 6), (x + r * 0.7, top - 1), (x + r + 3, y - 6), (x + r + 5, y - 3), (x - r - 5, y - 3)], hc2)
            ln(d, (x - 2, top - 4), (x - 2, y - 6), sh(hc2, 0.75), 2) if f in (0, 3) else None
    elif hs == 'band':  # longer brown hair, blue bandana tied at the back
        bc = tuple(L['band']) + (255,)
        if f == 0:
            poly(d, [(x - r * 1.02, y + 8), (x - r * 0.9, top + 3), (x, top - 4), (x + r * 0.9, top + 3), (x + r * 1.02, y + 8), (x + r * 0.7, y - 4), (x - r * 0.7, y - 4)], hc)
            poly(d, [(x - r * 0.98, y - 6), (x - r * 0.8, top + 6), (x + r * 0.8, top + 6), (x + r * 0.98, y - 6), (x + r * 0.7, y - 9), (x - r * 0.7, y - 9)], bc)
            for i in (-2, 0, 2): poly(d, [(x + i * 6 - 3, y - 9), (x + i * 6 + 4, y - 9), (x + i * 6 + 1, y - 3)], hc, ink=False)
        elif f in (1, 2):
            poly(d, [(x + r * 0.8 * sx, y - 6), (x + r * 0.5 * sx, top), (x - r * 0.5 * sx, top - 1), (x - r * 1.05 * sx, y + 2), (x - r * 0.9 * sx, y + 14), (x - 4 * sx, y + 2)], hc)
            poly(d, [(x + r * 0.85 * sx, y - 7), (x + r * 0.55 * sx, top + 3), (x - r * 0.8 * sx, top + 4), (x - r * 0.98 * sx, y - 5)], bc)
            poly(d, [(x - r * 0.95 * sx, y - 7), (x - (r + 10) * sx, y - 2), (x - (r + 7) * sx, y + 4)], bc)
        else:
            ell(d, (x, y), r * 0.98, r, hc); poly(d, [(x - r * 0.95, y - 6), (x - r * 0.8, top + 5), (x + r * 0.8, top + 5), (x + r * 0.95, y - 6)], bc)
            poly(d, [(x - 2, y - 6), (x - 9, y + 6), (x - 2, y + 4)], bc); poly(d, [(x + 2, y - 6), (x + 9, y + 6), (x + 2, y + 4)], bc)

def crate(d):
    poly(d, [(58, 186), (134, 186), (134, 250), (58, 250)], (56, 86, 150, 255))
    for yy in (200, 216, 232): ln(d, (60, yy), (132, yy), (36, 58, 104, 255), 2.2)
    ln(d, (96, 188), (96, 248), (36, 58, 104, 255), 2.2)

def frame(face, kind, fr, L):
    im = Image.new('RGBA', (192 * S, 256 * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    J = pose(face, kind, fr, L); side = J['side']
    # shadow
    sw = 30 if kind != 'kn' else 40
    d.ellipse([P(96 - sw, 245)[0], P(96 - sw, 245)[1], P(96 + sw, 253)[0], P(96 + sw, 253)[1]], fill=(0, 0, 0, 46))
    if kind == 'sit': crate(d)
    far_l = [l for l in J['legs'] if not l[3]]; near_l = [l for l in J['legs'] if l[3]]
    far_a = [a for a in J['arms'] if not a[3]]; near_a = [a for a in J['arms'] if a[3]]
    back = (face == 3)
    if side:
        for a in far_a: draw_arm(d, a, J, L)
        for l in far_l: draw_leg(d, l, J, L)
        if J['sx'] < 0 or True: draw_bag(d, J, L) if not L['coverall'] else None
        for l in near_l: draw_leg(d, l, J, L)
        draw_torso(d, J, L); draw_head(d, J, L)
        for a in near_a: draw_arm(d, a, J, L)
    else:
        if back:
            for l in J['legs']: draw_leg(d, l, J, L)
            draw_torso(d, J, L)
            for a in J['arms']: draw_arm(d, a, J, L)
            draw_bag(d, J, L); draw_head(d, J, L)
        else:
            for l in J['legs']: draw_leg(d, l, J, L)
            draw_bag(d, J, L)
            if kind in ('hurt',):
                draw_torso(d, J, L); draw_head(d, J, L)
                for a in J['arms']: draw_arm(d, a, J, L)
            else:
                for a in J['arms']: draw_arm(d, a, J, L)
                draw_torso(d, J, L)
                # arms over the torso when the hands come in front (sit / kneel)
                if kind in ('sit', 'kn'):
                    for a in J['arms']: draw_arm(d, a, J, L)
                draw_head(d, J, L)
    return im.resize((192, 256), Image.Resampling.LANCZOS)

def grid(cols, kind, L):
    out = Image.new('RGBA', (208 * cols, 272 * 4), (0, 0, 0, 0))
    for row in range(4):
        for col in range(cols): out.paste(frame(row, kind, col, L), (col * 208 + 8, row * 272 + 8))
    return out
def fit(im, W_, H_, pad=3):
    bb = im.getbbox(); c = im.crop(bb); k = min((W_ - 2 * pad) / c.width, (H_ - 2 * pad) / c.height); c = c.resize((max(1, int(c.width * k)), max(1, int(c.height * k))), Image.Resampling.LANCZOS)
    o = Image.new('RGBA', (W_, H_), (0, 0, 0, 0)); o.paste(c, ((W_ - c.width) // 2, H_ - pad - c.height), c); return o
def lie(L):
    out = Image.new('RGBA', (672, 128), (0, 0, 0, 0))
    for i in range(2):
        f = frame(2, 'idle', i * 2, L); bb = f.getbbox(); f = f.crop(bb).rotate(90, expand=True)  # on his back, head to the right
        k = min(320 / f.width, 112 / f.height); f = f.resize((int(f.width * k), int(f.height * k)), Image.Resampling.LANCZOS)
        out.paste(f, (i * 336 + 8 + (320 - f.width) // 2, 128 - f.height - 2), f)
    return out

def portrait(L, who):
    W_, H_ = 360, 480; s = 2
    im = Image.new('RGBA', (W_ * s, H_ * s), (0, 0, 0, 255)); d = ImageDraw.Draw(im)
    for y in range(H_ * s):  # dark depot backdrop, a warm sodium glow behind the head
        t = y / (H_ * s); d.line([(0, y), (W_ * s, y)], fill=(int(40 - 18 * t), int(36 - 16 * t), int(40 - 14 * t), 255))
    glow = Image.new('RGBA', im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(glow); g.ellipse([120 * s, 40 * s, 300 * s, 260 * s], fill=(200, 140, 70, 70)); im = Image.alpha_composite(im, glow.filter(ImageFilter.GaussianBlur(40 * s))); d = ImageDraw.Draw(im)
    # paint the down-facing head + shoulders big: reuse the frame painter at a larger scale
    global S
    S0 = S; S = 8
    big = Image.new('RGBA', (192 * S, 256 * S), (0, 0, 0, 0)); bd = ImageDraw.Draw(big); J = pose(0, 'idle', 0, L)
    for a in J['arms']: draw_arm(bd, a, J, L)
    draw_torso(bd, J, L); draw_bag(bd, J, L); draw_head(bd, J, L)
    S = S0
    hx, hy = J['head']; cxp, cyp = hx * 8, hy * 8
    crop = big.crop((int(cxp - 330), int(cyp - 300), int(cxp + 330), int(cyp + 580)))
    crop = crop.resize((W_ * s, int(W_ * s * crop.height / crop.width)), Image.Resampling.LANCZOS)
    im.alpha_composite(crop, (0, int(40 * s)))
    return im.resize((W_, H_), Image.Resampling.LANCZOS).convert('RGB')

def save(im, name):
    p = os.path.join(WD, name + '.webp'); im.save(p, 'WEBP', lossless=True, method=6); return p

def fid(who): return 'ns_kenta' if who == 'kenta' else 'ns_hire_' + who
def run(whos=None):
    os.makedirs(PREV, exist_ok=True)
    for who, L in LOOKS.items():
        if whos and who not in whos: continue
        L = dict(L); L['skin'] = tuple(L['skin'])
        sheets = {'walk': grid(8, 'walk', L), 'run': grid(8, 'run', L), 'idle': grid(4, 'idle', L), 'sit': grid(4, 'sit', L), 'hurt': grid(4, 'hurt', L), 'kn': grid(4, 'kn', L)}
        front = frame(0, 'idle', 0, L); sheets['map'] = fit(front, 99, 256); sheets['fig'] = fit(front, 124, 192); sheets['fig_hurt'] = fit(frame(0, 'hurt', 2, L), 124, 192)
        sheets['lie'] = lie(L); dn = sheets['lie'].crop((0, 0, 336, 128)); sheets['fig_down'] = fit(dn, 124, 192)
        sheets['port'] = portrait(L, who)
        port = sheets.pop('port')  # preview only: the shipped busts are the approved generated portraits in portraits/ (Erik); sprites stay code-painted
        for k, im in sheets.items(): save(im, '%s_%s' % (fid(who), k))
        sheets['port'] = port
        # preview sheet
        pv = Image.new('RGBA', (1664 + 840, 1088 + 520), (70, 70, 74, 255))
        pv.alpha_composite(sheets['walk'], (0, 0)); pv.alpha_composite(sheets['sit'].resize((416, 544)), (1680, 0)); pv.alpha_composite(sheets['kn'].resize((416, 544)), (2090, 0))
        pv.alpha_composite(sheets['idle'].resize((416, 544)), (1680, 550)); pv.alpha_composite(sheets['hurt'].resize((416, 544)), (2090, 550))
        pv.paste(sheets['port'], (0, 1100)); pv.alpha_composite(sheets['lie'], (380, 1100)); pv.alpha_composite(sheets['fig'], (380, 1240)); pv.alpha_composite(sheets['fig_hurt'], (520, 1240)); pv.alpha_composite(sheets['fig_down'], (660, 1240)); pv.alpha_composite(sheets['map'], (800, 1240))
        pv.alpha_composite(sheets['run'].resize((832, 544)), (1060, 1100 - 40 + 40))
        pv.convert('RGB').save(os.path.join(PREV, who + '.png')); print('wrote', who)
if __name__ == '__main__': run(sys.argv[1:] or None)
