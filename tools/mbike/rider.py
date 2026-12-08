"""tools/mbike/rider.py - Ryo and Aoi on (and beside) the motor scooters: the torso / head come from the current walk sheets
(world/ryo_walk.webp, world/aoi_walk.webp: 208x272 cells, 192x256 frames, rows 0 front / 1 left / 2 right / 3 back), drawn as
billboards inside the SDF scene; the limbs that change (arms to the grips, seated legs), the coat tail / skirt over the seat and
the open-face helmets are painted SDF parts in the sheets' own palette."""
import numpy as np, math, os
from PIL import Image
from sdf import *
from bike import MATS as BM, GEO, scooter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
MATS = dict(BM)
MATS.update({
    'coat': [(36, 34, 47), (22, 21, 30), (60, 58, 76), 0],
    'pants': [(32, 30, 40), (19, 18, 26), (54, 52, 66), 0],
    'skin': [(238, 190, 156), (206, 152, 126), (252, 214, 186), 0],
    'shoe': [(234, 234, 240), (172, 172, 188), (255, 255, 255), 0],
    'green': [(50, 76, 60), (30, 47, 38), (76, 106, 88), 0],
    'boot': [(36, 30, 42), (21, 17, 27), (70, 62, 80), 1],
    'helm_r': [(218, 70, 42), (156, 40, 36), (250, 138, 90), 1],
    'stripe': [(250, 200, 66), (206, 150, 42), (255, 236, 140), 1],
    'helm_m': [(128, 204, 178), (80, 148, 138), (196, 242, 224), 1],
})
CH = {
    'ryo': dict(sheet='world/ryo_walk.webp', body='red', helm='helm_r', hipY=190, shY=110, shW=24, up=33, fore=30, armR=(8.5, 7.5), hand=6.2,
                sleeve='coat', thigh=36, shin=33, legR=(9.5, 8.2), leg='pants', shoe='shoe', headR=30,
                arm0=dict(y=(130, 170), core=(91, 118)), arm2=None, armC=(33, 31, 43)),
    'aoi': dict(sheet='world/aoi_walk.webp', body='mint', helm='helm_m', hipY=192, shY=118, shW=21, up=31, fore=28, armR=(7.2, 6.4), hand=5.6,
                sleeve='green', thigh=36, shin=31, legR=(8.4, 7.0), leg='skin', shoe='boot', headR=28,
                arm0=dict(y=(126, 160), core=(93, 122)), arm2=dict(y=(116, 152), x=113), armC=(44, 66, 52)),
}
_SH = {}


def cell(who, row, col):
    if who not in _SH: _SH[who] = np.asarray(Image.open(os.path.join(ROOT, CH[who]['sheet'])).convert('RGBA')).copy()
    a = _SH[who][row * 272:(row + 1) * 272, col * 208:(col + 1) * 208].copy(); return a


def cx_at(img, y0, y1):
    m = img[y0:y1, :, 3] > 128; xs = np.nonzero(m)[1]; return float(xs.mean()) if len(xs) else 104.0


def head_c(img):
    m = img[30:96, :, 3] > 128; ys, xs = np.nonzero(m); return float(xs.mean()), 62.0


def strip_arms(img, who, row):
    """the walk cel's own forearms / hands go (they are repainted to the grips)"""
    C = CH[who]; a = img.copy(); A = a[..., 3] > 0
    inner = A.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): inner &= np.roll(np.roll(A, dy, 0), dx, 1)
    if row in (0, 3):
        y0, y1 = C['arm0']['y']; c0, c1 = C['arm0']['core']
        R = np.zeros(A.shape, bool); R[y0:y1, :c0] = True; R[y0:y1, c1:] = True
        a[R & inner, :3] = C['armC']
    elif row == 2 and C['arm2']:
        y0, y1 = C['arm2']['y']; R = np.zeros(A.shape, bool); R[y0:y1, C['arm2']['x']:] = True; a[R, 3] = 0
    return a


def ik(a, b, l1, l2, pole):
    a = np.asarray(a, float); b = np.asarray(b, float); d = b - a; L = np.linalg.norm(d); u = d / L
    L2 = min(L, l1 + l2 - 0.5); ca = (l1 * l1 + L2 * L2 - l2 * l2) / (2 * l1 * L2); ca = max(-1, min(1, ca)); sa = math.sqrt(1 - ca * ca)
    p = np.asarray(pole, float); p = p - (p @ u) * u; p /= np.linalg.norm(p) + 1e-9
    e = a + u * l1 * ca + p * l1 * sa; w = e + nrm((a + u * L2) - e) * l2
    return e, w


def view_row(h):
    d = (math.degrees(h) + 360) % 360
    if 45 < d <= 135: return 0
    if 135 < d <= 225: return 1
    if 225 < d <= 315: return 3
    return 2


def helmet(S, who, c, fwd, part):
    C = CH[who]; R = C['headR']; f = nrm([fwd[0], fwd[1], 0]); up = np.array([0, 0, 1.0]); c = np.asarray(c, float) - f * 3 + up * 5
    shell = sphere(c, R)
    face = lambda P: np.maximum(2.0 - (P - c) @ f, (P - c) @ up - 4.0 - 0.5 * np.maximum((P - c) @ f, 0))  # the open face: the front half below the brow; the brow edge climbs as it comes forward (K) so it stays on the brow line in the oblique view
    nape = plane([0, 0, -1], -(c[2] - R * 0.62))  # the shell ends at the jaw / nape
    hm = inter(sub(shell, face), nape)
    S.add(hm, C['helm'], part, [c - R - 2, c + R + 2])
    if who == 'ryo':  # the yellow centre stripe, front to back over the crown
        side = np.cross(up, f)
        st = inter(inter(sphere(c, R + 0.7), lambda P: np.abs((P - c) @ side) - 4.5), inter(lambda P: -((P - c) @ up) - 2, lambda P: -((P - c) @ f) - 99))
        S.add(sub(st, face), 'stripe', part + 1)
    return c, R


def clip_hair(img, anc, hc, R, below=4):
    """hair that pokes out past the helmet shell (above the brow) is cut from the billboard cel"""
    a = img.copy(); h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; hx, hy = hc
    m = (yy < hy + below) & ((xx - hx) ** 2 + (yy - hy + 5) ** 2 > (R + 1.0) ** 2); a[m, 3] = 0; return a


def frame(who, kind, h, col=0, helm=True, bob=0.0, carry=None, lift=None):
    """kind: 'park' (no rider), 'stand' (beside the bike's left side, hands on the bars), 'stand0' (beside, arms down),
    'lift' (beside, the helmet held up), 'sit', 'mount'. h = heading (rad). Returns (Scene)."""
    C = CH[who]; S = Scene(MATS); fr = Frame([0, 0, 0], h); scooter(S, fr, C['body'], parked=kind in ('park', 'stand0', 'lift', 'stand'))
    G = GEO; fwd = fr.f; row = view_row(h)
    if kind == 'park' or (kind in ('stand0', 'lift') and not helm):
        pass
    if kind in ('park', 'stand0'):  # the helmet rests on the seat
        RH = C['headR'] * 0.78; hb = fr.w([GEO['gripF'] - 3, -GEO['gripL'] - 1, GEO['gripZ'] - RH - 4])  # hung by its strap from the left grip
        dome = sphere(hb, RH)
        S.add(dome, C['helm'], 300, [hb - 34, hb + 34]); S.add(capsule(fr.w([GEO['gripF'] - 1, -GEO['gripL'] + 2, GEO['gripZ']]), hb + np.array([0, 0, RH - 2]), 0.9), 'dark', 302)
        if who == 'ryo':
            side = fr.r; st = inter(inter(sphere(hb, RH + 0.7), lambda P: np.abs((P - hb) @ side) - 4.0), lambda P: hb[2] - 2 - P[:, 2])
            S.add(st, 'stripe', 301)
    if kind == 'park': return S
    if kind in ('stand0', 'lift', 'stand'):
        img = cell(who, row, col); pos = fr.w([2, -50, 0])
        if kind != 'stand0': img = strip_arms(img, who, row)
        ax = cx_at(img, 240, 262); anc = (ax, 262.0)
        body_c = pos  # the plane through the rider's middle
        shZ = 262 - C['shY']
        # shoulders: across the facing direction (the rider faces the bike's heading)
        side = fr.r
        if kind in ('stand', 'lift'):
            hx, hy = head_c(img)
            hw = pos + np.array([0, 0, 262 - hy]) + side * 0  # head centre (plane point)
            if kind == 'lift':
                hel_c = hw + np.array([0, 0, 40])
                helmet(S, who, hel_c, fwd, 310)
                for sg in (-1, 1):
                    shp = pos + side * sg * C['shW'] + np.array([0, 0, shZ]); tgt = hel_c + side * sg * (C['headR'] - 2) + np.array([0, 0, -12])
                    e, w = ik(shp, tgt, C['up'], C['fore'], side * sg * 1.0 + np.array([0, 0, -0.3]))
                    S.add(capsule(shp, e, C['armR'][0]), C['sleeve'], 320 + (sg > 0) * 3, [shp, e, w]); S.add(capsule(e, w, C['armR'][0], C['armR'][1]), C['sleeve'], 321 + (sg > 0) * 3)
                    S.add(sphere(w + nrm(w - e) * 3, C['hand']), 'skin', 322 + (sg > 0) * 3)
            else:
                if helm:
                    hc3, R = helmet(S, who, hw, fwd, 310); img = clip_hair(img, anc, (hx, hy), R)
                tg = {-1: fr.w([G['gripF'], -G['gripL'] + 2, G['gripZ']]), 1: fr.w([G['gripF'] - 2, -8, G['gripZ'] - 1])}
                for sg in (-1, 1):
                    shp = pos + side * sg * C['shW'] + np.array([0, 0, shZ])
                    e, w = ik(shp, tg[sg], C['up'], C['fore'], side * sg * 0.6 + np.array([0, 0, -1.0]) - fwd * 0.2)
                    S.add(capsule(shp, e, C['armR'][0]), C['sleeve'], 320 + (sg > 0) * 3, [shp, e, w]); S.add(capsule(e, w, C['armR'][0], C['armR'][1]), C['sleeve'], 321 + (sg > 0) * 3)
                    S.add(sphere(w + nrm(w - e) * 2.5, C['hand']), 'skin', 322 + (sg > 0) * 3)
        S.bill(img, anc, pos, pos[1], part=-5 if True else 0)
        S.bills[-1]['part'] = 0
        return S
    # seated
    hipL = fr.w([G['hipF'], 0, 0]); hipZ = 74.5 + C['legR'][0] - 1.5 + bob; hp = hipL + np.array([0, 0, hipZ])
    img = cell(who, row, 0 if not (who == 'aoi' and row == 2) else 2); img = strip_arms(img, who, row)
    ax = cx_at(img, C['hipY'] - 24, C['hipY'] - 2); img[C['hipY'] + 2:, :, 3] = 0
    hx, hy = head_c(img); anc = (ax, float(C['hipY']))
    hw = hp + np.array([0, 0, C['hipY'] - hy]) + fr.r * 0  # head centre on the torso plane
    hw[0] += (hx - ax)  # screen-x offset of the head from the hips (side view lean)
    if helm:
        hc3, R = helmet(S, who, hw, fwd, 310); img = clip_hair(img, anc, (hx, hy), R)
    S.bill(img, anc, hp, hp[1]); S.bills[-1]['part'] = 0
    side = fr.r; shZ = C['hipY'] - C['shY']
    for sg in (-1, 1):  # arms to the grips
        shp = hp + side * sg * C['shW'] + np.array([0, 0, shZ]) + fwd * 2
        tgt = fr.w([G['gripF'] - 1, sg * (G['gripL'] - 3), G['gripZ'] + 1])
        e, w = ik(shp, tgt, C['up'], C['fore'], side * sg * 0.7 + np.array([0, 0, -1.0]))
        S.add(capsule(shp, e, C['armR'][0]), C['sleeve'], 320 + (sg > 0) * 3, [shp, e, w]); S.add(capsule(e, w, C['armR'][0], C['armR'][1]), C['sleeve'], 321 + (sg > 0) * 3)
        S.add(sphere(w + nrm(w - e) * 2.0, C['hand']), 'skin', 322 + (sg > 0) * 3)
    for sg in (-1, 1):  # legs
        hj = hp + side * sg * 9
        if kind == 'mount': ank = fr.w([G['hipF'] + 30, sg * 13, 46])
        else: ank = fr.w([G['hipF'] + 36, sg * 12, 28 + 7.5])
        e, w = ik(hj, ank, C['thigh'], C['shin'], fwd * 1.0 + np.array([0, 0, 0.4]))
        lm = C['leg']
        S.add(capsule(hj, e, C['legR'][0], C['legR'][0] - 0.6), lm, 340 + (sg > 0) * 4, [hj, e, w])
        if who == 'aoi':
            mid = e + (w - e) * 0.32
            S.add(capsule(e, mid, C['legR'][1]), 'skin', 341 + (sg > 0) * 4); S.add(capsule(mid, w, C['legR'][1] + 1.2, C['legR'][1] + 0.6), 'boot', 342 + (sg > 0) * 4)
        else:
            S.add(capsule(e, w, C['legR'][1], C['legR'][1] - 0.5), lm, 341 + (sg > 0) * 4)
        foot = w + fwd * 6.5 + np.array([0, 0, -3.8])
        Rf = np.stack([fwd, side, [0, 0, 1.0]], 1)
        S.add(rbox(foot, [10.5, 5.2, 4.2], 3.6, Rf), C['shoe'], 343 + (sg > 0) * 4)
    # the coat tail / the skirt over the seat
    Rf = np.stack([fwd, side, [0, 0, 1.0]], 1)
    if who == 'ryo':
        S.add(rbox(hp + fwd * -2 + np.array([0, 0, 1]), [17, 19.5, 11], 8, Rf), 'coat', 360, [hp - 30, hp + 30])
        S.add(rbox(hp + fwd * -16 + np.array([0, 0, -10]), [7, 19, 16], 6, Rf), 'coat', 361)
    else:
        S.add(rbox(hp + fwd * 5 + np.array([0, 0, 0]), [17, 19, 10], 8, Rf), 'green', 360, [hp - 30, hp + 30])
    return S


def render(who, kind, deg, **kw):
    S = frame(who, kind, math.radians(deg), **kw); img, org = S.render(); return img, (-org[0], -org[1])


if __name__ == '__main__':
    import sys
    tiles = []
    for who in ('ryo', 'aoi'):
        for kind, deg, kw in [('park', 270, {}), ('stand0', 270, {}), ('lift', 270, {}), ('stand', 270, {}), ('stand', 315, {}), ('stand', 0, dict(col=0)), ('sit', 0, {}), ('sit', 45, {}), ('sit', 90, {})]:
            img, anc = render(who, kind, deg, **kw); tiles.append(Image.fromarray(img))
    W = sum(t.width for t in tiles) + 6 * len(tiles); H = max(t.height for t in tiles)
    out = Image.new('RGBA', (W, H), (150, 165, 150, 255)); x = 0
    for t in tiles: out.alpha_composite(t, (x, H - t.height)); x += t.width + 6
    out.save('/tmp/rider_test.png'); print(out.size)
