#!/usr/bin/env python3
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

SEG1, SEG2, SEG3 = 4.8, 2.6, 4.0
N1, N2, N3 = int(round(SEG1 * FPS)), int(round(SEG2 * FPS)), int(round(SEG3 * FPS))

MIZ_CY = 211.0   # body centre of floating corrupted Mizuno

# =====================================================================
# SEGMENT 1 — Silence in the Stacks
# =====================================================================
NP = 11
PAGE_PAR = [dict(ph=i * 2 * math.pi / NP + 0.2, spin=0.9 + 0.25 * ((i * 7) % 5) / 4, sp0=i * 1.3,
                 sz=0.85 + 0.3 * ((i * 3) % 4) / 3, bob=((i * 5) % 7) / 6) for i in range(NP)]

def orbit_pages(t, tighten, alpha=1.0, dark=0.0):
    """returns list of (depth, page_index, quad)"""
    out = []
    rx = lerp(92, 62, tighten)
    ry = lerp(30, 21, tighten)
    for i, p in enumerate(PAGE_PAR):
        ang = p['ph'] + t * 2.35
        depth = math.sin(ang)            # >0 front
        x = MIZ_CX + rx * math.cos(ang)
        y = MIZ_CY + 6 + ry * depth + 3.0 * math.sin(t * 2.1 + p['bob'] * 6.28)
        turn = math.cos(ang * 1.0 + p['sp0'] + t * p['spin'] * 2.0)
        fs = 0.22 + 0.78 * abs(turn)
        rot = 0.55 * math.sin(ang * 0.8 + p['sp0']) + 0.25 * math.sin(t * 3 + i)
        sc = p['sz'] * (1.0 + 0.16 * depth)
        q = page_quad(x, y, 21 * sc, 29 * sc, rot, fs, tilt=0.18 * math.sin(ang))
        out.append((depth, i, q))
    return out

def seg1(t):
    # timing
    rise = ease_io(t / 0.7) * 10.0
    if t > 2.4:
        rise = 10.0 - 4.0 * ease_io((t - 2.4) / 0.5)   # settles slightly as he snaps
    bob = 2.2 * math.sin(t * 2.6)
    dy = -(rise + bob)
    tighten = ease_io((t - 0.2) / 2.1)
    # dim
    dim = 0.0
    if 2.4 <= t < 2.65:
        dim = 0.62 * ease_out((t - 2.4) / 0.12)
    elif 2.65 <= t < 3.3:
        dim = 0.62 - 0.30 * ease_io((t - 2.65) / 0.65)
    elif 3.3 <= t < 4.3:
        dim = 0.32 * (1 - ease_io((t - 3.3) / 1.0))
    c = base_stage(ground_glow=1.0 + 0.5 * tighten)
    c = dim_canvas(c, dim)

    # flash on Mizuno
    bright = 0.10 + 0.18 * tighten * smooth_pulse(t, 0.55)
    if 2.4 <= t < 2.95:
        bright = 1.0 * (1 - ease_io((t - 2.55) / 0.4)) if t > 2.55 else 1.0
    flash_tint = None

    back = FX(); front = FX()
    # psychic ripples around him
    if t < 3.0:
        for k in range(3):
            ph = ((t * 0.9) + k / 3) % 1.0
            rr = 40 + ph * 70
            al = int(120 * (1 - ph) * clamp(t / 0.4) * (1 - clamp((t - 2.6) / 0.4)))
            if al > 3:
                glow_ellipse(back, MIZ_CX, MIZ_CY + 8 + dy, rr, rr * 0.62, (150, 70, 240), 1.6, 2.2, al)
    # outer energy rings tightening inward
    if t < 2.95:
        fade_r = 1 - clamp((t - 2.62) / 0.33)
        for k in range(3):
            base_r = 78 - 10 * k
            rr = base_r * lerp(1.0, 0.70, tighten) + 3 * math.sin(t * 5 + k)
            al = int((110 + 110 * tighten) * fade_r * (0.75 + 0.25 * math.sin(t * 7 + k * 2)))
            rot0 = t * (140 + 50 * k) * (1 if k % 2 == 0 else -1)
            glow_ellipse(back, MIZ_CX, MIZ_CY + 4 + dy, rr, rr * 0.80, (120, 40, 220), 5.0, 5.0, int(al * 0.7))
            glow_ellipse(back, MIZ_CX, MIZ_CY + 4 + dy, rr, rr * 0.80, (205, 140, 255), 1.8, 0.6, al, start=rot0, end=rot0 + 230)
            glow_ellipse(front, MIZ_CX, MIZ_CY + 4 + dy, rr, rr * 0.80, (225, 170, 255), 1.6, 0.6, int(al * 0.8), start=rot0 + 180, end=rot0 + 300)

    pages = orbit_pages(t, tighten)
    page_alpha = 1.0
    if t > 2.62:
        page_alpha = 1 - clamp((t - 2.62) / 0.25)
    if t >= 0.0 and page_alpha > 0:
        appear = clamp(t / 0.35)
        for depth, i, q in pages:
            if depth < 0:
                paste_page(c, PAGES[i], q, alpha=page_alpha * appear, dark=0.25 + 0.15 * dim)
        c.alpha_composite(back.down())
    else:
        c.alpha_composite(back.down())

    draw_mizuno(c, dy=dy, bright=bright)

    if page_alpha > 0:
        appear = clamp(t / 0.35)
        for depth, i, q in pages:
            if depth >= 0:
                paste_page(c, PAGES[i], q, alpha=page_alpha * appear, dark=0.10 + 0.15 * dim)
    c.alpha_composite(front.down())

    # ---------- slam projectile ----------
    fx = FX()
    T_LAUNCH, T_HIT = 2.66, 3.14
    if T_LAUNCH <= t < T_HIT + 0.02:
        k = clamp((t - T_LAUNCH) / (T_HIT - T_LAUNCH))
        ke = k ** 1.25
        sx, sy = MIZ_CX + 10, GROUND_Y + 26
        ex, ey = RYO_CX, RYO_FEET - 30
        px = lerp(sx, ex, ke)
        py = lerp(sy, ey, ke)
        rad = lerp(34, 92, ke)
        # dark psychic pressure wake streaking down the planks behind the wave front
        wake = Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
        wd = ImageDraw.Draw(wake)
        for j in range(9):
            kk = clamp(ke - 0.045 * (j + 1))
            if kk <= 0: continue
            wx = lerp(sx, ex, kk); wy = lerp(sy, ey, kk)
            wr = lerp(34, 92, kk)
            al = int(120 * (1 - j / 9))
            wd.ellipse((S(wx - wr * 0.8), S(wy - wr * 0.30), S(wx + wr * 0.8), S(wy + wr * 0.30)), fill=(70, 16, 130, al))
        wake = wake.filter(ImageFilter.GaussianBlur(S(6)))
        fx.im.alpha_composite(wake)
        # jagged ink streaks trailing
        rng = random.Random(3)
        for j in range(10):
            kk0 = clamp(ke - rng.uniform(0.05, 0.5))
            kk1 = clamp(kk0 + rng.uniform(0.05, 0.14))
            if kk1 <= 0: continue
            off = rng.uniform(-0.8, 0.8)
            x0 = lerp(sx, ex, kk0) + off * lerp(34, 92, kk0); y0 = lerp(sy, ey, kk0)
            x1 = lerp(sx, ex, kk1) + off * lerp(34, 92, kk1) * 0.9; y1 = lerp(sy, ey, kk1)
            fx.d.line((S(x0), S(y0), S(x1), S(y1)), fill=(30, 4, 50, 200), width=int(S(rng.uniform(2, 4))))
            fx.d.line((S(x0), S(y0), S(x1), S(y1)), fill=(190, 110, 255, 150), width=int(S(1.0)))
        # gravity ring wave-front (purple-black, heavy)
        glow_ellipse(fx, px, py, rad, rad * 0.36, (14, 2, 28), 16, 6, 240)
        glow_ellipse(fx, px, py, rad, rad * 0.36, (150, 50, 245), 9, 8, 240)
        glow_ellipse(fx, px, py, rad, rad * 0.36, (232, 185, 255), 2.6, 0.8, 255)
        glow_ellipse(fx, px, py, rad * 0.70, rad * 0.25, (26, 4, 46), 8, 3, 210)
        glow_ellipse(fx, px, py, rad * 0.70, rad * 0.25, (185, 95, 255), 2.2, 2.0, 210)
        c.alpha_composite(fx.down())
        # torrent of spiralling dark-ink pages riding the wave (behind then front of ring)
        tor = []
        for j in range(18):
            rng = random.Random(j * 31 + 5)
            lag = rng.uniform(0.0, 0.7)
            kk = clamp(ke - lag * 0.45)
            if kk <= 0.0 and ke < 0.05: continue
            cx0 = lerp(sx, ex, kk); cy0 = lerp(sy, ey, kk)
            rr = lerp(34, 92, kk) * rng.uniform(0.55, 1.2)
            a = t * 15 + j * 2.1
            x = cx0 + rr * math.cos(a)
            y = cy0 + rr * 0.36 * math.sin(a) - rng.uniform(4, 46) * (1 - 0.5 * kk) - 10
            fs = 0.25 + 0.75 * abs(math.cos(a * 0.7 + j))
            sc = lerp(0.85, 1.35, kk)
            q = page_quad(x, y, 20 * sc, 27 * sc, a * 0.6 + j, fs, tilt=0.2 * math.sin(a))
            tor.append((math.sin(a), j, q))
        for sn, j, q in sorted(tor):
            paste_page(c, PAGES[j % NP], q, alpha=0.97, dark=0.42)
    # ---------- impact ----------
    T_IMP = 3.14
    ryo_dx = ryo_dy = 0.0
    ryo_flash = 0.0
    if t >= T_IMP:
        dt = t - T_IMP
        # clamp ring closes over Ryo then collapses
        if dt < 0.30:
            kk = dt / 0.30
            rr = lerp(80, 46, ease_out(kk * 1.6))
            al = int(255 * (1 - ease_in(kk)))
            glow_ellipse(fx, RYO_CX, RYO_CY + 20 - 30 * (1 - kk), rr * 1.05, rr * 0.42, (18, 2, 34), 12, 5, al)
            glow_ellipse(fx, RYO_CX, RYO_CY + 20 - 30 * (1 - kk), rr * 1.05, rr * 0.42, (160, 60, 245), 6, 6, al)
            glow_ellipse(fx, RYO_CX, RYO_CY + 20 - 30 * (1 - kk), rr * 1.05, rr * 0.42, (235, 190, 255), 2, 0.8, al)
        # collapsing concentric shockwave rings on the ground (expand then fade)
        for j in range(4):
            t0 = T_IMP + j * 0.07
            if t >= t0 and t < t0 + 0.75:
                kk = (t - t0) / 0.75
                rr = 18 + ease_out(kk) * (120 - j * 14)
                al = int(240 * (1 - kk) ** 1.3)
                glow_ellipse(fx, RYO_CX, RYO_FEET - 6, rr, rr * 0.36, (24, 4, 40), 10, 4, al)
                glow_ellipse(fx, RYO_CX, RYO_FEET - 6, rr, rr * 0.36, (160, 60, 250), 5, 5, al)
                glow_ellipse(fx, RYO_CX, RYO_FEET - 6, rr, rr * 0.36, (230, 180, 255), 1.8, 0.7, al)
        # vertical pressure column flash
        if dt < 0.22:
            al = int(230 * (1 - dt / 0.22))
            glow_poly(fx, [(RYO_CX - 26, RYO_TOP - 150), (RYO_CX + 26, RYO_TOP - 150), (RYO_CX + 44, RYO_FEET), (RYO_CX - 44, RYO_FEET)], (150, 60, 240), 16, int(al * 0.40))
        sparks(fx, RYO_CX, RYO_CY, t, T_IMP, 46, 11, 260, 0.7, [(210, 140, 255), (150, 60, 240), (240, 210, 255), (90, 20, 160)], gravity=220, size=2.4, up_bias=120, flat=0.8)
        c.alpha_composite(fx.down())
        # fluttering pages bursting outward around Ryo
        if dt < 1.25:
            for j in range(18):
                rng = random.Random(j * 13 + 2)
                ang = rng.uniform(0, 2 * math.pi)
                sp = rng.uniform(90, 210)
                lf = rng.uniform(0.7, 1.2)
                if dt > lf: continue
                kk = dt / lf
                x = RYO_CX + math.cos(ang) * sp * dt
                y = RYO_CY + math.sin(ang) * sp * dt * 0.55 - 150 * dt + 260 * dt * dt
                rot = rng.uniform(0, 6) + dt * rng.uniform(-9, 9)
                fs = 0.25 + 0.75 * abs(math.cos(dt * rng.uniform(6, 12) + j))
                al = 1.0 if kk < 0.65 else 1 - (kk - 0.65) / 0.35
                q = page_quad(x, y, 20, 27, rot, fs, tilt=0.2 * math.sin(dt * 8 + j))
                paste_page(c, PAGES[j % NP], q, alpha=al, dark=0.35)
        # hit flash + recoil
        if dt < 0.16:
            ryo_flash = 0.85 * (1 - dt / 0.16)
        kb = 0.0
        if dt < 0.12: kb = ease_out(dt / 0.12)
        elif dt < 0.7: kb = 1 - ease_io((dt - 0.12) / 0.58)
        ryo_dy = 9 * kb
        ryo_dx = 3 * kb * math.sin(dt * 40) * (1 - dt)
    draw_ryo(c, dx=ryo_dx, dy=ryo_dy, flash=ryo_flash, flash_col=(235, 215, 255))
    if t >= T_IMP:
        # impact core flash on top of Ryo
        dt = t - T_IMP
        if dt < 0.10:
            fl = FX()
            glow_ellipse(fl, RYO_CX, RYO_CY, 40, 60, (240, 220, 255), 30, 16, int(200 * (1 - dt / 0.10)))
            c.alpha_composite(fl.down())
    damage_pop(c, '-8', RYO_CX + 52, RYO_TOP - 22, t, T_IMP + 0.05)

    ox, oy = shake_offset(t, T_IMP, 0.55, 11, seed=1)
    c = apply_shake(c, ox, oy)
    title_bar(c, 'SILENCE IN THE STACKS', '')
    return c

# =====================================================================
# SEGMENT 2 — Detention Ledger: Red Mark slash
# =====================================================================
CRIM = (235, 40, 110)
VIOL = (170, 60, 255)

def draw_ledger(canvas, t):
    # small spectral ledger/clipboard silhouette beside Mizuno, flashes 0.05..0.6
    if t < 0.05 or t > 0.75: return
    a_in = ease_out((t - 0.05) / 0.12)
    a_out = 1 - ease_io((t - 0.5) / 0.25)
    al = clamp(min(a_in, a_out))
    if al <= 0: return
    cx, cy = MIZ_CX + 78, MIZ_CY - 6 + 3 * math.sin(t * 6)
    fx = FX()
    w, h = 30, 40
    rot = -0.12
    def R(x, y):
        return (cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot))
    board = [R(-w/2, -h/2), R(w/2, -h/2), R(w/2, h/2), R(-w/2, h/2)]
    glow_poly(fx, board, (200, 60, 200), 7, int(150 * al))
    lay = Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.polygon([(S(x), S(y)) for x, y in board], fill=(22, 6, 34, int(225 * al)), outline=(255, 120, 210, int(255 * al)), width=int(S(1.6)))
    # clip
    clip = [R(-7, -h/2 - 3), R(7, -h/2 - 3), R(7, -h/2 + 3), R(-7, -h/2 + 3)]
    d.polygon([(S(x), S(y)) for x, y in clip], fill=(255, 150, 220, int(240 * al)))
    # ledger lines + red check marks
    for i in range(4):
        yy = -h/2 + 10 + i * 7
        p0 = R(-w/2 + 5, yy); p1 = R(w/2 - 9, yy)
        d.line((S(p0[0]), S(p0[1]), S(p1[0]), S(p1[1])), fill=(210, 170, 240, int(200 * al)), width=int(S(1.0)))
        if i < 2:
            q0 = R(w/2 - 8, yy); q1 = R(w/2 - 6, yy + 2.5); q2 = R(w/2 - 2.5, yy - 3)
            d.line([(S(q0[0]), S(q0[1])), (S(q1[0]), S(q1[1])), (S(q2[0]), S(q2[1]))], fill=(255, 60, 120, int(255 * al)), width=int(S(1.4)))
    fx.im.alpha_composite(lay)
    canvas.alpha_composite(fx.down())

# check-mark path across Ryo
CK_A = (318, 792)   # start upper-left
CK_B = (346, 836)   # bottom of the short stroke
CK_C = (414, 762)   # end upper-right

def check_points(prog):
    l1 = math.dist(CK_A, CK_B); l2 = math.dist(CK_B, CK_C)
    total = l1 + l2
    d = prog * total
    pts = [CK_A]
    if d <= l1:
        k = d / l1
        pts.append((lerp(CK_A[0], CK_B[0], k), lerp(CK_A[1], CK_B[1], k)))
    else:
        pts.append(CK_B)
        k = clamp((d - l1) / l2)
        pts.append((lerp(CK_B[0], CK_C[0], k), lerp(CK_B[1], CK_C[1], k)))
    return pts

def draw_check(canvas, prog, alpha, glow_boost=1.0, width_scale=1.0):
    if prog <= 0 or alpha <= 0: return
    pts = check_points(prog)
    fx = FX()
    A = int(255 * alpha)
    glow_line(fx, pts, (150, 20, 120), 16 * width_scale, 9, int(A * 0.55 * glow_boost))
    glow_line(fx, pts, (220, 40, 140), 10 * width_scale, 4.5, int(A * 0.8))
    glow_line(fx, pts, (190, 70, 255), 7 * width_scale, 2.0, int(A * 0.7))
    # core: crimson body with hot pale centre
    lay = Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.line([(S(x), S(y)) for x, y in pts], fill=(255, 70, 140, A), width=int(S(4.2 * width_scale)), joint='curve')
    d.line([(S(x), S(y)) for x, y in pts], fill=(255, 225, 240, A), width=max(1, int(S(1.6 * width_scale))), joint='curve')
    fx.im.alpha_composite(lay)
    # leading tip flare
    tip = pts[-1]
    if prog < 1.0:
        glow_ellipse(fx, tip[0], tip[1], 7, 7, (255, 200, 240), 6, 5, A)
    canvas.alpha_composite(fx.down())

def badge(canvas, text, cx, cy, alpha, pulse=1.0, scale=1.0):
    if alpha <= 0: return
    f = font(FONT_T, int(20 * scale), 700)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    tmp = ImageDraw.Draw(lay)
    bb = tmp.textbbox((0, 0), text, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pw, ph = tw + 26, th + 16
    A = int(255 * alpha)
    gl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(gl)
    gd.rounded_rectangle((cx - pw/2, cy - ph/2, cx + pw/2, cy + ph/2), radius=8, outline=(230, 50, 140, int(A * 0.9 * pulse)), width=5)
    gl = gl.filter(ImageFilter.GaussianBlur(6))
    lay.alpha_composite(gl)
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle((cx - pw/2, cy - ph/2, cx + pw/2, cy + ph/2), radius=8, fill=(26, 4, 30, int(A * 0.82)), outline=(255, 90, 160, A), width=2)
    d.text((cx, cy + 1), text, font=f, fill=(255, 214, 232, A), anchor='mm')
    canvas.alpha_composite(lay)

def seg2(t):
    c = base_stage()
    bob = 2.2 * math.sin(t * 2.6)
    # crimson-violet pulse on Mizuno
    pulse = 0.0
    if t < 1.3:
        pulse = 0.35 * smooth_pulse(t, 0.4) + (0.45 if 0.55 <= t < 0.75 else 0)
    fxb = FX()
    if t < 1.4:
        k = clamp(t / 0.3) * (1 - clamp((t - 1.0) / 0.4))
        for j in range(2):
            rr = 70 + 6 * math.sin(t * 6 + j * 3) + j * 12
            glow_ellipse(fxb, MIZ_CX, MIZ_CY - bob, rr, rr * 0.85, (220, 40, 130), 4, 6, int(120 * k))
    c.alpha_composite(fxb.down())
    flick = 0.0
    if 0.58 <= t < 0.72: flick = -3 * math.sin((t - 0.58) / 0.14 * math.pi)  # small hand-flick bob
    draw_mizuno(c, dy=-bob + flick, tint=((255, 70, 150), 0.0), bright=pulse * 0.6)
    if pulse > 0:
        # crimson overlay glow around him
        g = FX()
        glow_ellipse(g, MIZ_CX, MIZ_CY - bob, 62, 78, (230, 40, 130), 18, 16, int(70 * clamp(pulse)))
        c.alpha_composite(g.down())
    draw_ledger(c, t)

    # slash
    T_SL = 0.6
    prog = clamp((t - T_SL) / 0.42)
    prog = ease_io(prog) if prog < 1 else 1.0
    mark_alpha = 0.0
    if t >= T_SL:
        if t < 1.3: mark_alpha = 1.0
        elif t < 2.15: mark_alpha = 1.0 - 0.35 * (t - 1.3) / 0.85
        else: mark_alpha = 0.65 * (1 - clamp((t - 2.15) / 0.45))
    shimmer = 0.85 + 0.15 * math.sin(t * 14)
    # recoil
    ryo_dx = ryo_flash = 0.0
    T_HIT = T_SL + 0.42
    if t >= T_HIT:
        dt = t - T_HIT
        kb = math.exp(-dt * 7) * math.sin(dt * 28) if dt < 0.6 else 0
        ryo_dx = 6 * kb
        if dt < 0.14: ryo_flash = 0.7 * (1 - dt / 0.14)
    draw_ryo(c, dx=ryo_dx, flash=ryo_flash, flash_col=(255, 190, 220))
    if t >= T_SL:
        draw_check(c, prog, mark_alpha * shimmer, glow_boost=1.0 + 0.4 * math.exp(-max(0, t - T_HIT) * 4))
    fxs = FX()
    if t >= T_SL + 0.1:
        # ink sparks trailing the slash
        sparks(fxs, CK_B[0] + 10, CK_B[1] - 10, t, T_SL + 0.12, 34, 23, 150, 0.6, [(255, 80, 150), (200, 80, 255), (255, 190, 220), (150, 30, 120)], gravity=160, size=2.0, up_bias=40, flat=0.9)
    if t >= T_HIT:
        sparks(fxs, RYO_CX, RYO_CY, t, T_HIT, 18, 29, 170, 0.45, [(255, 120, 180), (220, 120, 255)], gravity=200, size=2.0, up_bias=60, flat=0.9)
    c.alpha_composite(fxs.down())
    # badge
    if t >= T_HIT + 0.05:
        dt = t - T_HIT - 0.05
        a_in = ease_out(dt / 0.15)
        a_out = 1 - clamp((t - 2.1) / 0.45)
        pop = 1 + 0.25 * math.exp(-dt * 10)
        badge(c, 'MARK 1/3', RYO_CX + 2, RYO_TOP - 40 - 6 * ease_out(dt / 0.3), clamp(min(a_in, a_out)), pulse=0.8 + 0.2 * math.sin(t * 9), scale=pop)
    ox, oy = shake_offset(t, T_HIT, 0.25, 4, seed=3)
    c = apply_shake(c, ox, oy)
    title_bar(c, 'DETENTION LEDGER  —  RED MARK', '')
    return c

# =====================================================================
# SEGMENT 3 — Detention Slam
# =====================================================================
def draw_marks_around(canvas, t, flare, alpha=1.0):
    if alpha <= 0: return
    spots = [(-34, -30, -0.5), (36, -8, 0.45), (-30, 26, -0.35)]
    for i, (dx, dy, rot) in enumerate(spots):
        cx, cy = RYO_CX + dx, RYO_CY + dy
        prog = 1.0
        a = alpha * (0.75 + 0.25 * math.sin(t * 10 + i))
        pts = [(cx - 9, cy - 1), (cx - 3, cy + 7), (cx + 11, cy - 9)]
        c_, s_ = math.cos(rot), math.sin(rot)
        pts = [(cx + (x - cx) * c_ - (y - cy) * s_, cy + (x - cx) * s_ + (y - cy) * c_) for x, y in pts]
        fx = FX()
        A = int(255 * clamp(a))
        glow_line(fx, pts, (230, 40, 130), 9 + 6 * flare, 6, int(A * (0.6 + 0.4 * flare)))
        lay = Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        d.line([(S(x), S(y)) for x, y in pts], fill=(255, 80, 150, A), width=int(S(3.2)), joint='curve')
        d.line([(S(x), S(y)) for x, y in pts], fill=(255, 225, 240, A), width=int(S(1.3)), joint='curve')
        fx.im.alpha_composite(lay)
        canvas.alpha_composite(fx.down())

STAMP_W, STAMP_H = 118, 150

def make_stamp():
    k = 4
    w, h = STAMP_W * k, STAMP_H * k
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    m = 6 * k
    # dark translucent ink core
    d.rounded_rectangle((m, m, w - m, h - m), radius=6 * k, fill=(40, 4, 36, 92))
    # double border
    d.rounded_rectangle((m, m, w - m, h - m), radius=6 * k, outline=(255, 70, 140, 255), width=int(2.6 * k))
    m2 = m + 6 * k
    d.rounded_rectangle((m2, m2, w - m2, h - m2), radius=4 * k, outline=(215, 90, 255, 240), width=int(1.4 * k))
    # inner ink texture: subtle brush streaks
    rng = random.Random(4)
    for i in range(40):
        x0 = rng.uniform(m2, w - m2); y0 = rng.uniform(m2, h - m2)
        d.line((x0, y0, x0 + rng.uniform(-10, 10) * k / 2, y0 + rng.uniform(6, 30) * k / 2), fill=(90, 10, 60, 60), width=int(rng.uniform(1, 3) * k / 2))
    # Japanese seal characters 留置 (detention) stacked, brush-like bold
    fj = ImageFont.truetype(FONT_JP, int(40 * k), index=0)
    chars = ['留', '置']
    for i, ch in enumerate(chars):
        cy = h * (0.36 + 0.30 * i)
        d.text((w / 2 + 1.2 * k, cy + 1.2 * k), ch, font=fj, fill=(60, 0, 30, 200), anchor='mm')
        d.text((w / 2, cy), ch, font=fj, fill=(255, 120, 170, 255), anchor='mm', stroke_width=int(0.6 * k), stroke_fill=(255, 190, 220, 255))
    # small "DETENTION" latin caption at bottom
    fe = font(FONT_T, int(8.5 * k), 700)
    d.text((w / 2, h - m2 - 7 * k), 'DETENTION', font=fe, fill=(240, 150, 230, 240), anchor='mm')
    return im

STAMP = make_stamp()

def paste_stamp(canvas, cx, cy, scale=1.0, alpha=1.0, crack=0.0, glow=1.0, squash=1.0):
    w = max(1, int(STAMP_W * scale)); h = max(1, int(STAMP_H * scale * squash))
    im = STAMP.resize((w, h), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    if crack > 0:
        # fracture lines
        lay = Image.fromarray(a.astype(np.uint8), 'RGBA')
        d = ImageDraw.Draw(lay)
        rng = random.Random(9)
        for i in range(int(3 + 6 * crack)):
            x0 = rng.uniform(0.2, 0.8) * w; y0 = rng.uniform(0.15, 0.85) * h
            pts = [(x0, y0)]
            for s in range(4):
                pts.append((pts[-1][0] + rng.uniform(-0.12, 0.12) * w, pts[-1][1] + rng.uniform(0.05, 0.14) * h * (1 if i % 2 else -1)))
            d.line(pts, fill=(255, 200, 230, int(230 * crack)), width=max(1, int(1.6 * scale)))
        im = lay
        a = np.asarray(im).astype(np.float32)
    a[..., 3] *= alpha
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    pos = (int(round(cx - w / 2)), int(round(cy - h / 2)))
    if glow > 0:
        ga = np.asarray(im).astype(np.float32)
        g = ga.copy(); g[..., 0] = 240; g[..., 1] = 50; g[..., 2] = 150
        gi = Image.fromarray(g.astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(10 * scale))
        garr = np.asarray(gi).astype(np.float32); garr[..., 3] *= glow
        canvas.alpha_composite(Image.fromarray(garr.astype(np.uint8), 'RGBA'), pos)
    canvas.alpha_composite(im, pos)

def seg3(t):
    c = base_stage()
    bob = 2.2 * math.sin(t * 2.6)
    # trigger: Mizuno rises slightly and sweeps downward
    rise = 8 * ease_io(t / 0.5)
    sweep = 0.0
    if 0.55 <= t < 0.95:
        sweep = 7 * math.sin((t - 0.55) / 0.4 * math.pi)
    dy = -(rise + bob) + sweep
    fxb = FX()
    surge = clamp(t / 0.4) * (1 - clamp((t - 1.8) / 0.6))
    if surge > 0:
        for j in range(2):
            rr = 72 + j * 12 + 5 * math.sin(t * 7 + j)
            glow_ellipse(fxb, MIZ_CX, MIZ_CY + dy, rr, rr * 0.85, (225, 40, 140), 5, 7, int(120 * surge))
            glow_ellipse(fxb, MIZ_CX, MIZ_CY + dy, rr, rr * 0.85, (170, 60, 255), 2, 2, int(120 * surge))
    c.alpha_composite(fxb.down())
    draw_mizuno(c, dy=dy, bright=0.35 * surge)

    T_DROP0, T_IMP = 0.9, 1.8
    marks_alpha = 1.0
    flare = 0.0
    if t < 0.9:
        flare = 0.5 + 0.5 * math.sin(t * 12)
    if t >= T_IMP:
        marks_alpha = 1 - clamp((t - T_IMP) / 0.3)
    draw_ryo_done = False

    fx = FX()
    # stamp
    stamp_visible = False
    if T_DROP0 <= t < T_IMP:
        k = (t - T_DROP0) / (T_IMP - T_DROP0)
        appear = clamp(k / 0.22)
        cy_start = RYO_TOP - 330
        cy_end = RYO_CY + 8
        cy = lerp(cy_start, cy_end, k ** 2.4)
        scale = lerp(0.85, 1.0, appear)
        # speed streaks
        if k > 0.25:
            spd = k ** 1.5
            rng = random.Random(5)
            for j in range(12):
                x = RYO_CX + rng.uniform(-70, 70)
                ln = rng.uniform(60, 190) * spd
                y1 = cy - STAMP_H * 0.5 * scale - rng.uniform(0, 30)
                col = (255, 110, 180) if j % 2 else (200, 100, 255)
                fx.d.line((S(x), S(y1 - ln), S(x), S(y1)), fill=col + (int(170 * spd),), width=max(1, int(S(rng.uniform(1.2, 2.6)))))
        c.alpha_composite(fx.down())
        stamp_state = (RYO_CX, cy, scale, appear, 1.0)
        stamp_visible = True
    elif t >= T_IMP:
        dt = t - T_IMP
        stamp_visible = True

    # draw marks (behind/around Ryo) then Ryo
    draw_marks_around(c, t, flare if t < 0.9 else 1.0, marks_alpha if t < T_IMP else marks_alpha)
    ryo_dx = ryo_dy = 0.0; ryo_flash = 0.0
    if t >= T_IMP:
        dt = t - T_IMP
        if dt < 0.18: ryo_flash = 0.9 * (1 - dt / 0.18)
        kb = 0
        if dt < 0.1: kb = dt / 0.1
        elif dt < 0.8: kb = 1 - ease_io((dt - 0.1) / 0.7)
        ryo_dy = 7 * kb
    draw_ryo(c, dx=ryo_dx, dy=ryo_dy, flash=ryo_flash, flash_col=(255, 210, 230))

    if T_DROP0 <= t < T_IMP:
        cx, cy, scale, appear, sq = stamp_state
        paste_stamp(c, cx, cy, scale=scale, alpha=appear, glow=0.9 * appear)
    elif t >= T_IMP:
        dt = t - T_IMP
        # impact & dissolve
        squash = 1.0 - 0.12 * math.exp(-dt * 12) * math.cos(dt * 30)
        if t < 3.4:
            crack = clamp(dt / 0.5) * 0.8
            al = 1.0
            paste_stamp(c, RYO_CX, RYO_CY + 8, scale=1.0, alpha=al, crack=crack, glow=0.9, squash=squash)
        else:
            k = clamp((t - 3.4) / 0.6)
            paste_stamp(c, RYO_CX, RYO_CY + 8 - 14 * k, scale=1.0 + 0.05 * k, alpha=1 - k, crack=0.8, glow=0.6 * (1 - k))
        fxi = FX()
        # ground shockwave expanding across planks
        for j in range(3):
            t0 = T_IMP + j * 0.08
            if t0 <= t < t0 + 0.95:
                kk = (t - t0) / 0.95
                rr = 30 + ease_out(kk) * (230 - j * 30)
                al = int(245 * (1 - kk) ** 1.2)
                glow_ellipse(fxi, RYO_CX, RYO_FEET - 4, rr, rr * 0.34, (120, 10, 70), 12, 5, int(al * 0.8))
                glow_ellipse(fxi, RYO_CX, RYO_FEET - 4, rr, rr * 0.34, (240, 50, 140), 6, 6, al)
                glow_ellipse(fxi, RYO_CX, RYO_FEET - 4, rr, rr * 0.34, (225, 140, 255), 2.0, 0.8, al)
        # ink splatter
        if dt < 1.2:
            rng = random.Random(77)
            for j in range(26):
                ang = rng.uniform(0, 2 * math.pi)
                sp = rng.uniform(120, 330)
                lf = rng.uniform(0.45, 1.1)
                if dt > lf: continue
                kk = dt / lf
                x = RYO_CX + math.cos(ang) * sp * dt
                y = RYO_FEET - 10 + math.sin(ang) * sp * dt * 0.35 - 170 * dt + 380 * dt * dt
                r = rng.uniform(2.5, 7.5) * (1 - 0.5 * kk)
                col = (40, 4, 36) if j % 3 else (150, 20, 90)
                fxi.d.ellipse((S(x - r), S(y - r * 0.8), S(x + r), S(y + r * 0.8)), fill=col + (int(235 * (1 - kk)),))
                if j % 3 == 0:
                    fxi.d.ellipse((S(x - r * 0.5), S(y - r * 0.4), S(x + r * 0.5), S(y + r * 0.4)), fill=(255, 90, 170, int(200 * (1 - kk)),))
        # glowing embers
        sparks(fxi, RYO_CX, RYO_FEET - 20, t, T_IMP, 50, 41, 240, 1.2, [(255, 120, 190), (220, 110, 255), (255, 210, 235), (255, 60, 140)], gravity=120, size=2.4, up_bias=170, flat=0.7)
        # impact flash
        if dt < 0.12:
            glow_ellipse(fxi, RYO_CX, RYO_CY, 70, 90, (255, 220, 240), 40, 22, int(210 * (1 - dt / 0.12)))
        c.alpha_composite(fxi.down())
        # smoke wisps rising as stamp dissolves
        if t >= 3.3:
            fxs = FX()
            dt2 = t - 3.3
            rng = random.Random(13)
            for j in range(14):
                x0 = RYO_CX + rng.uniform(-50, 50)
                y0 = RYO_CY + rng.uniform(-60, 70)
                sp = rng.uniform(50, 110)
                y = y0 - sp * dt2
                x = x0 + 10 * math.sin(dt2 * 4 + j)
                r = rng.uniform(8, 18) * (0.6 + dt2)
                al = int(120 * clamp(dt2 / 0.15) * (1 - clamp((dt2 - 0.4) / 0.3)))
                if al <= 0: continue
                fxs.d.ellipse((S(x - r), S(y - r * 1.3), S(x + r), S(y + r * 1.3)), fill=(120, 50, 190, al))
            fxs.im = fxs.im.filter(ImageFilter.GaussianBlur(S(5)))
            c.alpha_composite(fxs.down())
        damage_pop(c, '-8', RYO_CX + 78, RYO_TOP - 30, t, T_IMP + 0.06)
    ox, oy = shake_offset(t, T_IMP, 0.6, 13, seed=5)
    c = apply_shake(c, ox, oy)
    title_bar(c, 'DETENTION SLAM', '')
    return c

def render_frame(n):
    if n < N1:
        return seg1(n / FPS), 1
    if n < N1 + N2:
        return seg2((n - N1) / FPS), 2
    return seg3((n - N1 - N2) / FPS), 3

if __name__ == '__main__':
    import os
    os.makedirs(WD + 'keys', exist_ok=True)
    times = [(1, x) for x in [0.3, 1.2, 2.0, 2.5, 2.9, 3.05, 3.2, 3.45, 4.0]] + [(2, x) for x in [0.3, 0.75, 0.9, 1.05, 1.4, 2.0]] + [(3, x) for x in [0.4, 1.1, 1.5, 1.7, 1.85, 2.1, 2.8, 3.6]]
    ims = []
    for s, t in times:
        im = {1: seg1, 2: seg2, 3: seg3}[s](t).convert('RGB')
        im.save(WD + f'keys/s{s}_{t:.2f}.png')
        ims.append((f'{s}:{t:.2f}', im))
    cols = 6
    tw, th = 240, 427
    rows = math.ceil(len(ims) / cols)
    sheet = Image.new('RGB', (cols * tw, rows * (th + 18)), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for i, (lab, im) in enumerate(ims):
        x = (i % cols) * tw; y = (i // cols) * (th + 18)
        sheet.paste(im.resize((tw, th), Image.LANCZOS), (x, y + 18))
        d.text((x + 4, y + 2), lab, fill=(255, 255, 255))
    sheet.save(WD + 'contact.png')
    print('frames', N1, N2, N3, N1 + N2 + N3)
