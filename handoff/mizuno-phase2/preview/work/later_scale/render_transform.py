#!/usr/bin/env python3
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common_t import *

DUR = 8.5
N = int(round(DUR * FPS))

# timeline
T_SHATTER = 0.80
T_FALL0 = 1.00
T_LAND = 1.95
T_MORPH0 = 1.95
T_MORPH1 = 2.40
T_HOLD_A0 = 2.45
T_HOLD_A1 = 3.95          # 1.5 s vulnerable hold
T_PULSE0 = 3.95
T_SEAL = 4.45
T_RISE0 = 4.30
T_WRAP1 = 6.10
T_ASC0 = 5.55
T_ASC1 = 6.75
T_HOLD_B0 = 7.05
# end 8.50 -> hold ~1.45 s? trim to 1.3 by ending at 8.35
DUR = 8.35
N = int(round(DUR * FPS))

# ---------- corrupted sprite masks ----------
MIZ_NP = np.asarray(MIZ).astype(np.float32)
_lum = MIZ_NP[..., :3].mean(2)
_al = MIZ_NP[..., 3] / 255.0
# body = dark opaque pixels of the silhouette
body_m = ((_lum < 28) & (_al > 0.55)).astype(np.float32)
body_m = ndimage.binary_fill_holes(body_m > 0.5).astype(np.float32)
body_soft = ndimage.gaussian_filter(body_m, 0.7)
aura_m = np.clip(_al - body_soft, 0, 1)
bys, bxs = np.nonzero(body_m > 0.5)
BODY_TOP = MIZ_PY + bys.min(); BODY_BOT = MIZ_PY + bys.max()
print('spirit body on stage y', BODY_TOP, BODY_BOT, 'h', BODY_BOT - BODY_TOP + 1)

def aura_alpha_factor(t, strength):
    """subtle Mob-cycle shimmer of the aura"""
    yy, xx = np.mgrid[0:MIZ.height, 0:MIZ.width]
    w = 0.5 + 0.5 * np.sin(yy * 0.11 + xx * 0.05 - t * 5.0) * np.sin(xx * 0.09 - yy * 0.03 + t * 3.1)
    return 1.0 - strength * 0.35 * w

def spirit_sprite(t, aura_keep=1.0, peel=0.0, dark=0.0, bob=0.0):
    """returns sprite image; peel removes aura from the outside/top progressively"""
    arr = MIZ_NP.copy()
    shimmer = aura_alpha_factor(t, 1.0)
    a = arr[..., 3] / 255.0
    au = aura_m * shimmer * aura_keep
    if peel > 0:
        # dissolve aura: noise threshold rising, starting from outer edges
        rng = np.random.default_rng(7)
        noise = ndimage.gaussian_filter(rng.random(a.shape).astype(np.float32), 2.2)
        noise = (noise - noise.min()) / (noise.max() - noise.min())
        yy = np.linspace(0, 1, a.shape[0])[:, None]
        field = 0.65 * noise + 0.35 * yy  # bottom lingers slightly longer
        thr = peel * 1.15
        keep = np.clip((field - thr) / 0.18 + 1.0, 0, 1)
        # edge glow where dissolving
        edge = np.clip(1 - np.abs(field - thr) / 0.08, 0, 1) * (au > 0.05)
        au = au * keep
        arr[..., 0] = np.clip(arr[..., 0] + edge * 90, 0, 255)
        arr[..., 1] = np.clip(arr[..., 1] + edge * 30, 0, 255)
        arr[..., 2] = np.clip(arr[..., 2] + edge * 80, 0, 255)
    new_a = np.clip(body_soft * a / np.maximum(_al, 1e-3) * _al + au, 0, 1)
    # body alpha stays original
    new_a = np.where(body_soft > 0.5, a, np.maximum(au, a * (1 - aura_m) * 0 + au))
    arr[..., 3] = new_a * 255
    if dark > 0:
        pass
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')

# ---------- wisp particles peeling off ----------
rngA = random.Random(11)
WISPS = []
ays, axs = np.nonzero(aura_m > 0.35)
for i in range(70):
    k = rngA.randrange(len(axs))
    WISPS.append(dict(x=MIZ_PX + axs[k], y=MIZ_PY + ays[k], t0=rngA.uniform(0, 0.75),
                      ang=rngA.uniform(-math.pi, 0) if rngA.random() < 0.7 else rngA.uniform(0, math.pi),
                      spd=rngA.uniform(18, 55), life=rngA.uniform(0.55, 1.0), size=rngA.uniform(1.2, 3.2),
                      ph=rngA.uniform(0, 6.28), curl=rngA.uniform(-1, 1)))

rngD = random.Random(5)
DUST = []
for i in range(46):
    DUST.append(dict(ang=rngD.uniform(0, math.pi * 2), spd=rngD.uniform(30, 120), life=rngD.uniform(0.45, 0.95),
                     size=rngD.uniform(1.0, 2.8), ember=rngD.random() < 0.55, ph=rngD.uniform(0, 6.28)))

rngS = random.Random(9)
SPARKS = [dict(ox=rngS.uniform(-22, 22), oy=rngS.uniform(-KN_STAGE_H, -4), t0=rngS.uniform(0, 1.1),
               life=rngS.uniform(0.5, 0.9), size=rngS.uniform(0.9, 1.9), ph=rngS.uniform(0, 6.28)) for _ in range(22)]

# ---------- ribbons for re-wrap ----------
# each ribbon: helix around body axis. angle, radius, vertical extent
RIBBONS = []
rngR = random.Random(21)
for i in range(6):
    RIBBONS.append(dict(
        ph=i * (2 * math.pi / 6) + rngR.uniform(-0.25, 0.25),
        turns=rngR.uniform(0.85, 1.2) * (1 if i % 2 == 0 else -1),
        w=rngR.uniform(4.2, 6.4),
        delay=rngR.uniform(0.0, 0.3),
        rx=rngR.uniform(0.92, 1.1),
        wob=rngR.uniform(0, 6.28),
        flame=i % 2 == 0,
        arc=rngR.uniform(38, 78),
        hx=rngR.uniform(-14, 14),
    ))

AXIS_X = MIZ_CX

AXIS_X = MIZ_CX

def helix_points(rb, t, grow, tighten, lift, n=110):
    """Smoke/flame tendril: erupts up out of the hole, arcs over and dives to Mizuno's base,
    then spirals up around his body. returns pts, depth, (left widths, right widths)"""
    pts, dep, wl, wr = [], [], [], []
    feet_k = KN_FEET
    feet_s = BODY_BOT - HOVER + 6
    top_k = KN_TOP - 10
    top_s = BODY_TOP - 14
    bot_y = lerp(feet_k, feet_s, lift) + 3
    top_y = lerp(top_k, top_s, lift)
    P0 = (HOLE[0] - 2 + rb['hx'], HOLE[1] + 2)
    P1 = (HOLE[0] - 10 + rb['hx'] * 2, HOLE[1] - rb['arc'])
    P3 = (AXIS_X + 24 * SCALE_511 * math.cos(rb['ph']), bot_y + 9)
    P2 = (P3[0] + 70, bot_y + 16)
    travel = bez(P0, P1, P2, P3, 40)
    UF = 0.34
    for i in range(n + 1):
        u = i / n
        if u > grow: break
        if u < UF:
            k = u / UF
            x, y = travel[int(round(k * 40))]
            d = -1.0
            v = 0.0
            tang_jit = 0
        else:
            v = (u - UF) / (1 - UF)
            ang = rb['ph'] + v * rb['turns'] * 2 * math.pi + t * 1.1
            base_r = lerp(31, 22, tighten) * rb['rx'] * SCALE_511
            r = base_r * (1.0 - 0.22 * v) * (1.0 + 0.08 * math.sin(t * 3.2 + v * 7 + rb['wob']))
            x = AXIS_X + r * math.cos(ang)
            y = lerp(bot_y, top_y, v) + 4.0 * math.sin(ang) * (1 - 0.5 * v)
            d = math.sin(ang)
            # small blend from travel end
            b = clamp(v / 0.06)
            x = lerp(P3[0], x, b); y = lerp(P3[1], y, b)
        # smoke drift
        x += 1.6 * math.sin(u * 17 + t * 2.6 + rb['wob'])
        y += 1.1 * math.sin(u * 13 - t * 2.1 + rb['wob'])
        pts.append((x, y))
        dep.append(d)
        tip = clamp((grow - u) / 0.08)
        # width profile: narrow at hole, full in middle, taper to a point at the tip end
        base = math.sin(math.pi * clamp(u / max(grow, 0.05))) ** 0.55
        # flame tongues / smoke billows on each edge independently
        e1 = 1.0 + 0.45 * math.sin(u * 31 + t * 5.0 + rb['wob']) + 0.2 * math.sin(u * 53 - t * 3.0)
        e2 = 1.0 + 0.45 * math.sin(u * 27 - t * 4.2 + rb['wob'] * 1.7 + 2.0) + 0.2 * math.sin(u * 47 + t * 2.5)
        w = rb['w'] * SCALE_511 * base * (0.25 + 0.75 * tip) * lerp(1.0, 0.85, tighten)
        wl.append(max(0.3, w * e1)); wr.append(max(0.3, w * e2))
    return pts, dep, (wl, wr)

def ribbon2(fx, pts, wl, wr, color, alpha, glow=None, glow_w=0.0):
    if len(pts) < 2 or alpha <= 1: return
    left, right = [], []
    nrm = []
    for i, (x, y) in enumerate(pts):
        j0 = max(0, i - 1); j1 = min(len(pts) - 1, i + 1)
        dx = pts[j1][0] - pts[j0][0]; dy = pts[j1][1] - pts[j0][1]
        L = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / L, dx / L
        nrm.append((nx, ny))
        left.append((x + nx * wl[i], y + ny * wl[i]))
        right.append((x - nx * wr[i], y - ny * wr[i]))
    if glow is not None and glow_w > 0:
        g = Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
        gl = [((x + n[0] * (a + glow_w)) * SS, (y + n[1] * (a + glow_w)) * SS) for (x, y), n, a in zip(pts, nrm, wl)]
        gr = [((x - n[0] * (b + glow_w)) * SS, (y - n[1] * (b + glow_w)) * SS) for (x, y), n, b in zip(pts, nrm, wr)]
        ImageDraw.Draw(g).polygon(gl + gr[::-1], fill=tuple(glow) + (int(alpha * 0.5),))
        xs_ = [p[0] for p in gl + gr]; ys_ = [p[1] for p in gl + gr]
        m = int(glow_w * SS * 3 + 4)
        bx0 = max(0, int(min(xs_)) - m); by0 = max(0, int(min(ys_)) - m)
        bx1 = min(g.width, int(max(xs_)) + m); by1 = min(g.height, int(max(ys_)) + m)
        if bx1 > bx0 and by1 > by0:
            fx.im.alpha_composite(g.crop((bx0, by0, bx1, by1)).filter(ImageFilter.GaussianBlur(glow_w * SS * 0.9)), (bx0, by0))
    poly = [((x) * SS, (y) * SS) for x, y in left + right[::-1]]
    ImageDraw.Draw(fx.im).polygon(poly, fill=tuple(color) + (int(alpha),))
    return left

def draw_ribbon_split(fx_back, fx_front, pts, dep, ws, rb, alpha):
    wl, wr = ws
    if len(pts) < 2: return
    runs = []
    cur = [0]; curfront = dep[0] >= 0
    for i in range(1, len(pts)):
        f = dep[i] >= 0
        if f != curfront:
            cur.append(i)
            runs.append((cur, curfront))
            cur = [i - 1]
            curfront = f
        else:
            cur.append(i)
    runs.append((cur, curfront))
    for idx, front in runs:
        if len(idx) < 2: continue
        P = [pts[i] for i in idx]; L_ = [wl[i] for i in idx]; R_ = [wr[i] for i in idx]
        fx = fx_front if front else fx_back
        ribbon2(fx, P, [a * 1.1 for a in L_], [b * 1.1 for b in R_], (92, 30, 170), alpha * 0.75, glow=(130, 45, 235), glow_w=3.4)
        ribbon2(fx, P, [a * 0.78 for a in L_], [b * 0.78 for b in R_], (34, 9, 62), alpha * 0.95)
        ribbon2(fx, P, [a * 0.40 for a in L_], [b * 0.40 for b in R_], (7, 2, 14), alpha)

# rising wisps from hole before ribbons wrap
rngT = random.Random(33)
TEND = [dict(ph=rngT.uniform(0, 6.28), sp=rngT.uniform(2.5, 4.5), d=rngT.uniform(0, 0.3), w=rngT.uniform(2.5, 4.5),
             side=rngT.choice([-1, 1]), h=rngT.uniform(50, 110)) for _ in range(9)]

def crack_state_A(t):
    if t < T_SHATTER: return 'crack_idle', None, 0
    if t < T_SHATTER + 0.10: return 'crack_damaged', None, 0
    return 'crack_shattered', None, 0

def render(t):
    c = stage.copy()
    # ---------- crack ----------
    if t < T_SHATTER:
        ck = CR['crack_idle']
    elif t < T_SHATTER + 0.09:
        ck = CR['crack_damaged']
    elif t < T_PULSE0:
        ck = CR['crack_shattered']
    elif t < T_SEAL:
        ck = CR['crack_shattered']
    elif t < T_SEAL + 0.12:
        ck = CR['crack_damaged']
    else:
        ck = CR['crack_idle']
    c.alpha_composite(ck, CRACK_POS)

    # crack glow pulses
    add = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    flash = 0.0
    if T_SHATTER <= t < T_SHATTER + 0.45:
        flash = math.exp(-(t - T_SHATTER) * 9)
    if flash > 0:
        add = screen_add(add, glow_layer(HOLE[0], HOLE[1], 120, 50, (230, 60, 200), 200 * flash, 14))
        add = screen_add(add, glow_layer(HOLE[0], HOLE[1], 60, 26, (255, 170, 240), 220 * flash, 6))
    if T_PULSE0 <= t < T_RISE0 + 1.2:
        p = seg(t, T_PULSE0, T_SEAL)
        pulse = (0.55 + 0.45 * math.sin((t - T_PULSE0) * 22)) * (0.4 + 0.6 * p)
        add = screen_add(add, glow_layer(HOLE[0], HOLE[1], 90, 38, (120, 30, 220), 170 * pulse, 12))
        add = screen_add(add, glow_layer(HOLE[0], HOLE[1], 44, 18, (190, 90, 255), 150 * pulse, 5))
    if t >= T_SEAL:
        k = seg(t, T_SEAL, T_SEAL + 0.5)
        pulse = 0.75 + 0.25 * math.sin(t * 4.0)
        add = screen_add(add, glow_layer(HOLE[0], HOLE[1], 80, 34, (110, 30, 210), 110 * k * pulse, 12))
    c = screen_add(c, add)

    # ---------- character state ----------
    spirit_vis = t < T_MORPH1
    kneel_vis = t >= T_MORPH0 and t < T_ASC1 + 0.05
    # vertical positions
    if t < T_FALL0:
        bob = 2.2 * math.sin(t * 2.6)
        sy = bob
    elif t < T_LAND:
        k = seg(t, T_FALL0, T_LAND)
        # gravity fall from hover down to floor; hover offset = -HOVER relative to ground
        sy = 0
    else:
        sy = 0

    fx_back = FX(); fx_front = FX(); fx_top = FX()

    # ground shadow / glow under spirit
    if t < T_MORPH1:
        g_amt = 1.0 if t < T_FALL0 else 1 - seg(t, T_FALL0, T_LAND) * 0.5
        c.alpha_composite(SHADOW)
        c.alpha_composite(with_alpha(GGLOW, g_amt * (1 - seg(t, T_MORPH0, T_MORPH1))))

    # back ribbons (part B)
    wrap_amt = 0.0
    if t >= T_RISE0:
        wrap_amt = 1.0

    # ================= PART B ribbons: back pass computed later; draw back first
    lift = 0.0
    if t >= T_ASC0:
        lift = eio(seg(t, T_ASC0, T_ASC1))
    ribbons_alpha = 0.0
    if t >= T_RISE0:
        ribbons_alpha = seg(t, T_RISE0, T_RISE0 + 0.25)
    fade_rib = 1 - eio(seg(t, T_ASC1 - 0.55, T_ASC1 + 0.05))
    ribbons_alpha *= fade_rib
    rib_data = []
    if ribbons_alpha > 0.01:
        tighten = eio(seg(t, T_WRAP1 - 0.6, T_ASC1))
        for rb in RIBBONS:
            g0 = T_RISE0 + rb['delay']
            grow = eout(seg(t, g0, g0 + 1.15))
            if grow <= 0.02: continue
            pts, dep, ws = helix_points(rb, t, grow, tighten, lift)
            rib_data.append((pts, dep, ws, rb))
        for pts, dep, ws, rb in rib_data:
            draw_ribbon_split(fx_back, fx_front, pts, dep, ws, rb, 245 * ribbons_alpha)
    c.alpha_composite(fx_back.down())

    # ---------- spirit form ----------
    if spirit_vis:
        peel = seg(t, T_FALL0 + 0.05, T_MORPH0 + 0.1)
        aura_keep = 1.0
        sp = spirit_sprite(t, aura_keep, peel)
        # fall: move from floating position down to floor. floating feet are HOVER above ground.
        if t < T_FALL0:
            dy = 2.2 * math.sin(t * 2.6)
            dx = 0.8 * math.sin(t * 1.7)
        else:
            k = seg(t, T_FALL0, T_LAND)
            dy = ein(k) * HOVER + 0.0
            # slight tilt-free drop; after landing small bounce
            dx = 0
        alpha = 1.0
        if t >= T_MORPH0:
            alpha = 1 - eio(seg(t, T_MORPH0, T_MORPH1))
        # during fall the body stays black; after landing morph to kneel
        sp = with_alpha(sp, alpha)
        # collapse: the falling standing silhouette sinks and folds down into a kneeling silhouette.
        # Keep the body opaque throughout; only the aura peels away during the fall.
        ck_ = eio(seg(t, T_FALL0 + 0.30, T_LAND - 0.12))
        if T_FALL0 + 0.30 < t < T_LAND:
            fold = eio(seg(t, T_FALL0 + 0.40, T_LAND))
            mix = eio(seg(t, T_LAND - 0.30, T_LAND))
            layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))

            # Fold the standing body downward, anchored at its feet; never enlarge it.
            bottom = int(BODY_BOT - MIZ_PY)
            target_h = KN_FEET - KN_TOP
            full_h = int(BODY_BOT - BODY_TOP + 1)
            fy = lerp(1.0, min(1.0, target_h / full_h), fold)
            fx_ = lerp(1.0, 0.92, fold)
            nw = max(1, int(round(sp.width * fx_)))
            nh = max(1, int(round(sp.height * fy)))
            folded = sp.resize((nw, nh), Image.LANCZOS) if fold > 0 else sp
            sx = MIZ_PX + dx + (MIZ_CX - MIZ_PX) * (1 - nw / sp.width)
            sy_ = MIZ_PY + dy + bottom * (1 - nh / sp.height)

            # Outline only the body, leaving the peeling aura fragments unchanged.
            labels, count = ndimage.label(body_m > 0.5)
            sizes = np.bincount(labels.ravel())
            sizes[0] = 0
            main_body = labels == int(np.argmax(sizes))
            bm = Image.fromarray((main_body * 255).astype(np.uint8))
            if fold > 0:
                bm = bm.resize((nw, nh), Image.LANCZOS)
            bm_a = np.asarray(bm)
            hard = (bm_a > 100).astype(np.uint8) * 255
            dil = np.asarray(Image.fromarray(hard).filter(ImageFilter.MaxFilter(3)))
            rim = np.clip(dil.astype(int) - hard.astype(int), 0, 255).astype(np.uint8)
            rim_im = Image.fromarray(np.dstack([
                np.full_like(rim, 170), np.full_like(rim, 80), np.full_like(rim, 255),
                (rim * 0.85 * fold).astype(np.uint8)]), 'RGBA')
            rim_im.alpha_composite(folded)

            layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            if t < T_LAND - 0.125:
                layer.alpha_composite(rim_im, (int(round(sx)), int(round(sy_))))
            else:
                # Finish the drop as one solid kneeling silhouette; avoid overlapping ghost poses.
                ky = int(round(KN_PY - (1 - ein(seg(t, T_FALL0, T_LAND))) * HOVER))
                layer.alpha_composite(KN_RIM, (KN_PX, ky))
                layer.alpha_composite(KN_BLACK, (KN_PX, ky))
            c.alpha_composite(layer)
        else:
            c.alpha_composite(with_alpha(sp, 1 - ck_), (int(round(MIZ_PX + dx)), int(round(MIZ_PY + dy))))
        kk_ = eio(seg(t, T_LAND - 0.10, T_LAND + 0.12))
        if kk_ > 0 and t < T_MORPH0 + 0.3:
            c.alpha_composite(with_alpha(KSHADOW, kk_ * 0.8))
            if t >= T_LAND:
                c.alpha_composite(with_alpha(KN_BLACK, kk_ * alpha), (KN_PX, KN_PY - int(round((1 - kk_) * 5))))
                c.alpha_composite(with_alpha(KN_RIM, kk_ * alpha), (KN_PX, KN_PY - int(round((1 - kk_) * 5))))

    # ---------- kneeling human ----------
    if kneel_vis:
        # appear
        app = eio(seg(t, T_LAND + 0.10, T_MORPH0 + 0.12)) if t < T_ASC0 else 1.0
        # breathing during hold
        br = 0.0
        if T_HOLD_A0 <= t <= T_PULSE0 + 0.3:
            br = math.sin((t - T_HOLD_A0) * 2 * math.pi / 1.5)
        kn = KN
        # lift during ascension: move up toward floating, squash? keep scale (never enlarge)
        ly = -lift * (HOVER + (GROUND_Y - (BODY_BOT - HOVER)) * 0 + 0)
        # floating spirit feet are at GROUND_Y - HOVER; kneeling feet at KN_FEET. Lift by difference.
        ly = -lift * (KN_FEET - (GROUND_Y - HOVER))
        # shadow
        c.alpha_composite(with_alpha(KSHADOW, app * (1 - 0.6 * lift)))
        # breathing: vertical squash of 1px via resize anchored at feet — subtle
        if br != 0.0:
            sc = 1.0 + 0.012 * br
            nh = max(1, int(round(KN.height * sc)))
            kk = KN.resize((KN.width, nh), Image.LANCZOS)
            py = KN_PY + KN.height - nh
        else:
            kk = KN; py = KN_PY
        # transition: start as black silhouette then reveal colours
        if t < T_MORPH1 + 0.05:
            col = eio(seg(t, T_MORPH0 + 0.05, T_MORPH1))
            sil = with_alpha(KN_BLACK if kk is KN else black_sil(kk), app * (1 - col))
            c.alpha_composite(sil, (KN_PX, int(round(py + ly))))
            c.alpha_composite(with_alpha(kk, app * col), (KN_PX, int(round(py + ly))))
        else:
            # ascension: darken human into black silhouette
            dk = eio(seg(t, T_ASC0 + 0.25, T_ASC1 - 0.1))
            if dk > 0:
                kk = tint(kk, (8, 4, 16), dk * 0.92)
            # fade into spirit near end
            fade = 1 - eio(seg(t, T_ASC1 - 0.35, T_ASC1 + 0.05))
            c.alpha_composite(with_alpha(kk, fade), (KN_PX, int(round(py + ly))))

    # spirit re-forms at end of ascension
    if t >= T_ASC1 - 0.35:
        a = eio(seg(t, T_ASC1 - 0.35, T_ASC1 + 0.1))
        bob = 2.2 * math.sin((t - T_ASC1) * 2.6) * seg(t, T_ASC1, T_ASC1 + 0.4)
        sp = spirit_sprite(t, 1.0, 0.0)
        c.alpha_composite(SHADOW if a > 0.5 else with_alpha(SHADOW, a))
        gg = 0.6 + 0.4 * math.sin(t * 3.3)
        c.alpha_composite(with_alpha(GGLOW, a * gg))
        c.alpha_composite(with_alpha(sp, a), (MIZ_PX, int(round(MIZ_PY + bob))))
        # reignition flash
        fl = math.exp(-max(0, t - (T_ASC1 - 0.1)) * 6) if t >= T_ASC1 - 0.1 else 0
        if fl > 0.01:
            c = screen_add(c, glow_layer(MIZ_CX, (BODY_TOP + BODY_BOT) / 2, 70 * SCALE_511, 80 * SCALE_511, (170, 70, 255), 150 * fl, 16))

    # ---------- front ribbons ----------
    c.alpha_composite(fx_front.down())

    # ---------- particles ----------
    # dust / ember burst from shatter
    if T_SHATTER <= t < T_SHATTER + 1.1:
        for p in DUST:
            lt = t - T_SHATTER
            if lt > p['life']: continue
            k = lt / p['life']
            x = HOLE[0] + math.cos(p['ang']) * p['spd'] * lt * 0.9
            y = HOLE[1] + math.sin(p['ang']) * p['spd'] * lt * 0.35 - (70 if p['ember'] else 40) * lt + 60 * lt * lt
            a = (1 - k) * 230
            if p['ember']:
                dot(fx_top, x, y, p['size'] * 1.8, (200, 70, 255), a * 0.35, blur=1.6)
                dot(fx_top, x, y, p['size'] * 0.8, (255, 150, 240), a)
            else:
                dot(fx_top, x, y, p['size'] * 1.6, (120, 100, 130), a * 0.45, blur=1.2)
    # wisps peeling from aura
    if T_FALL0 <= t < T_MORPH1 + 0.9:
        fall_k = seg(t, T_FALL0, T_LAND)
        drop = ein(fall_k) * HOVER
        for w in WISPS:
            lt = t - (T_FALL0 + w['t0'])
            if lt < 0 or lt > w['life']: continue
            k = lt / w['life']
            x = w['x'] + math.cos(w['ang']) * w['spd'] * lt + 6 * math.sin(lt * 7 + w['ph']) * w['curl']
            y = w['y'] + drop * (1 - k) * 0.6 - (25 + w['spd'] * 0.6) * lt + 8 * math.sin(lt * 5 + w['ph'])
            a = (1 - k) ** 1.3 * 220 * min(1, lt / 0.08)
            # small ribbon-like wisp: short curved stroke
            pts = []
            for j in range(6):
                s = j / 5
                pts.append((x - math.cos(w['ang']) * 9 * s + 2 * math.sin(s * 6 + w['ph']),
                            y - math.sin(w['ang']) * 4 * s + 9 * s))
            ribbon(fx_top, pts, [w['size'] * 2.2 * (1 - j / 6) + 0.4 for j in range(6)], (40, 12, 70), a * 0.9,
                   glow=(160, 70, 255), glow_w=1.6)
            ribbon(fx_top, pts, [w['size'] * 0.8 * (1 - j / 6) + 0.3 for j in range(6)], (170, 90, 255), a * 0.8)
    # landing thud dust
    if T_LAND <= t < T_LAND + 0.6:
        lt = t - T_LAND
        k = lt / 0.6
        for i in range(14):
            side = -1 if i % 2 == 0 else 1
            x = KN_CX + side * (10 + 40 * eout(k) * (0.5 + (i % 7) / 7))
            y = KN_FEET - 2 - 10 * math.sin(math.pi * k) * (0.4 + (i % 3) * 0.2)
            dot(fx_top, x, y, 2.2 + 3 * k, (110, 95, 120), (1 - k) * 110, blur=1.8)
    # residual purple sparks fading off kneeling Mizuno
    if T_MORPH0 + 0.1 <= t < T_HOLD_A1 + 0.1:
        for s in SPARKS:
            lt = (t - (T_MORPH0 + 0.1) - s['t0'])
            cyc = 1.4
            lt = lt % cyc if lt > 0 else -1
            if lt < 0 or lt > s['life']: continue
            fade_all = 1 - seg(t, T_HOLD_A0 + 0.6, T_HOLD_A1)
            k = lt / s['life']
            x = KN_CX + s['ox'] + 2 * math.sin(lt * 6 + s['ph'])
            y = KN_FEET + s['oy'] - 16 * lt
            a = math.sin(math.pi * k) * 220 * fade_all
            dot(fx_top, x, y, s['size'] * 2.2, (170, 70, 255), a * 0.4, blur=1.4)
            dot(fx_top, x, y, s['size'], (225, 170, 255), a)
    # tendrils rising from hole at start of part B
    if T_PULSE0 + 0.15 <= t < T_RISE0 + 1.0:
        for td in TEND:
            lt = t - (T_PULSE0 + 0.15 + td['d'])
            if lt < 0: continue
            g = eout(lt / 0.7)
            fade = 1 - seg(t, T_RISE0 + 0.5, T_RISE0 + 1.0)
            pts = []
            n = 16
            for j in range(n + 1):
                u = j / n
                if u > g: break
                yy = HOLE[1] + 4 - td['h'] * u
                xx = HOLE[0] + td['side'] * 10 * u + 7 * math.sin(u * 7 + td['ph'] + t * td['sp'])
                pts.append((xx, yy))
            if len(pts) > 1:
                ribbon(fx_top, pts, [td['w'] * (1 - j / len(pts)) + 0.5 for j in range(len(pts))], (30, 8, 55), 220 * fade,
                       glow=(150, 60, 255), glow_w=2.0)
    # flames licking during ascension
    if T_ASC0 <= t < T_ASC1 + 0.5:
        amt = math.sin(math.pi * seg(t, T_ASC0, T_ASC1 + 0.5))
        rr = random.Random(int(t * FPS) * 17)
        for i in range(16):
            u = rr.random()
            ang = rr.uniform(0, 6.28) + t * 2
            yb = lerp(KN_FEET, BODY_BOT - HOVER, lift) - u * lerp(KN_STAGE_H, 100 * SCALE_511, lift)
            xb = AXIS_X + math.cos(ang) * lerp(26, 34, u) * SCALE_511 * rr.uniform(0.7, 1.1)
            hgt = rr.uniform(8, 18)
            pts = [(xb, yb), (xb + 3 * math.sin(t * 9 + i), yb - hgt * 0.5), (xb - 2 * math.sin(t * 7 + i), yb - hgt)]
            ribbon(fx_top, pts, [5.0, 3.2, 0.6], (25, 6, 45), 200 * amt, glow=(160, 60, 255), glow_w=2.2)
            ribbon(fx_top, pts, [2.0, 1.2, 0.3], (120, 40, 210), 160 * amt)

    c.alpha_composite(fx_top.down())

    # Ryo foreground
    c.alpha_composite(RYO, (RYO_PX, RYO_PY))

    # shake: shatter + landing
    ox, oy = shake_offset(t, T_SHATTER, 0.35, 3.0, 1)
    ox2, oy2 = shake_offset(t, T_LAND, 0.30, 3.6, 4)
    ox3, oy3 = shake_offset(t, T_SEAL, 0.3, 1.8, 2)
    c = apply_shake(c, ox + ox2 + ox3, oy + oy2 + oy3)
    return c.convert('RGB')

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'keys'
    if mode == 'keys':
        ts = [float(x) for x in sys.argv[2:]]
        for t in ts:
            render(t).save(os.path.dirname(os.path.abspath(__file__)) + '/' + f'key_{t:05.2f}.png')
            print('key', t)
    else:
        od = TD + 'frames_tf'
        od = os.path.dirname(os.path.abspath(__file__)) + '/frames_tf'
        os.makedirs(od, exist_ok=True)
        for i in range(N):
            render(i / FPS).save(f'{od}/f_{i:04d}.png')
        print('frames', N)
