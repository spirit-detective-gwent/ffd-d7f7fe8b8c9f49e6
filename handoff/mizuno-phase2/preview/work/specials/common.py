#!/usr/bin/env python3
"""Mizuno special-attack preview reel: Silence in the Stacks, Red Mark slash, Detention Slam."""
import math, os, subprocess, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

PREVIEW_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')) + os.sep
ROOT = PREVIEW_ROOT
OUT = PREVIEW_ROOT
WD = OUT + 'work/specials/'
FPS = 30
W, H = 720, 1280
SS = 3  # supersample for VFX

# ---------------- assets & exact approved placement ----------------
stage = Image.open(OUT + 'library_stage_bg.png').convert('RGBA')
assert stage.size == (W, H)
spr = Image.open(OUT + 'mizuno_corrupted_sprite.png').convert('RGBA')
CS = 102 / 891.0
MIZ = spr.resize((round(spr.width * CS), round(spr.height * CS)), Image.LANCZOS)
MIZ_PX, MIZ_PY = 269, 148
MIZ_CX = 318
GROUND_Y = 274
HOVER = 12

ryo = Image.open(ROOT + 'roster_ryo_fig.webp').convert('RGBA')
RS = 111 / 239.0
RYO = ryo.resize((round(ryo.width * RS), round(ryo.height * RS)), Image.LANCZOS)
_a = np.asarray(RYO)[..., 3]
_ys, _xs = np.nonzero(_a > 20)
RYO_PX = int(round(360 - (_xs.min() + _xs.max()) / 2))
RYO_PY = int(round(868 - _ys.max()))
RYO_TOP = RYO_PY + int(_ys.min())
RYO_CX, RYO_FEET = 360, 868
RYO_CY = (RYO_TOP + RYO_FEET) / 2

def load_crack(name):
    c = Image.open(OUT + name).convert('RGBA')
    return c.resize((196, round(c.height * 196 / c.width)), Image.LANCZOS)
CRACK = load_crack('crack_idle.png')
CRACK_POS = (int(round(455 - CRACK.width / 2)), int(round(292 - CRACK.height / 2)))

# static shadow + ground glow (same as approved preview)
SHADOW = Image.new('RGBA', (W, H), (0, 0, 0, 0))
_d = ImageDraw.Draw(SHADOW)
_d.ellipse((MIZ_CX - 28, GROUND_Y + 4 - 7, MIZ_CX + 28, GROUND_Y + 4 + 8), fill=(8, 6, 14, 150))
SHADOW = SHADOW.filter(ImageFilter.GaussianBlur(3.2))
GGLOW = Image.new('RGBA', (W, H), (0, 0, 0, 0))
_d = ImageDraw.Draw(GGLOW)
_d.ellipse((MIZ_CX - 72, GROUND_Y - 20, MIZ_CX + 72, GROUND_Y + 22), fill=(130, 48, 225, 95))
_d.ellipse((MIZ_CX - 42, GROUND_Y - 10, MIZ_CX + 42, GROUND_Y + 12), fill=(185, 95, 255, 85))
GGLOW = GGLOW.filter(ImageFilter.GaussianBlur(8))

FONT_T = OUT + 'fonts/title.ttf'
FONT_B = OUT + 'fonts/bold.ttf'
FONT_JP = OUT + 'fonts/japanese.otf'

def font(path, size, wght=None):
    f = ImageFont.truetype(path, size)
    if wght:
        try: f.set_variation_by_axes([wght])
        except Exception: pass
    return f

# ---------------- helpers ----------------
def clamp(v, a=0.0, b=1.0): return max(a, min(b, v))
def lerp(a, b, t): return a + (b - a) * t
def ease_out(t): t = clamp(t); return 1 - (1 - t) ** 3
def ease_in(t): t = clamp(t); return t ** 3
def ease_io(t): t = clamp(t); return t * t * (3 - 2 * t)
def smooth_pulse(t, period): return 0.5 + 0.5 * math.sin(2 * math.pi * t / period)

class FX:
    """Supersampled RGBA overlay."""
    def __init__(self):
        self.im = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
    def down(self):
        return self.im.resize((W, H), Image.LANCZOS)

def S(v): return v * SS

def glow_ellipse(fx, cx, cy, rx, ry, color, width, blur, alpha=255, start=None, end=None):
    lay = Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    box = (S(cx - rx), S(cy - ry), S(cx + rx), S(cy + ry))
    col = tuple(color) + (int(alpha),)
    if start is None:
        d.ellipse(box, outline=col, width=max(1, int(S(width))))
    else:
        d.arc(box, start, end, fill=col, width=max(1, int(S(width))))
    if blur > 0:
        lay = lay.filter(ImageFilter.GaussianBlur(S(blur)))
    fx.im.alpha_composite(lay)

def glow_line(fx, pts, color, width, blur, alpha=255):
    lay = Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.line([(S(x), S(y)) for x, y in pts], fill=tuple(color) + (int(alpha),), width=max(1, int(S(width))), joint='curve')
    if blur > 0:
        lay = lay.filter(ImageFilter.GaussianBlur(S(blur)))
    fx.im.alpha_composite(lay)

def glow_poly(fx, pts, color, blur, alpha=255, outline=None, ow=1):
    lay = Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.polygon([(S(x), S(y)) for x, y in pts], fill=tuple(color) + (int(alpha),))
    if blur > 0:
        lay = lay.filter(ImageFilter.GaussianBlur(S(blur)))
    fx.im.alpha_composite(lay)

def radial_blob(canvas_arr_add, cx, cy, r, color, strength):
    """additive soft radial glow directly on float RGB array"""
    pass

def add_layer(base, layer, gain=1.0):
    """alpha-composite layer (normal) onto base RGBA"""
    base.alpha_composite(layer)

def tint_sprite(spr_im, color, amount):
    a = np.asarray(spr_im).astype(np.float32)
    for i in range(3):
        a[..., i] = a[..., i] * (1 - amount) + color[i] * amount
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')

def brighten_sprite(spr_im, amount, color=(200, 120, 255)):
    a = np.asarray(spr_im).astype(np.float32)
    lum = a[..., :3].mean(2)
    m = np.clip((a[..., 3] / 255.0), 0, 1)
    for i in range(3):
        a[..., i] = a[..., i] + amount * (40 + 0.9 * lum) * (color[i] / 255.0) * 1.6
    # keep silhouette core dark-ish but aura brighter
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')

# ---------------- torn book pages ----------------
def make_page(seed, pw=22, ph=30, scale=6):
    rng = random.Random(seed)
    w, h = pw * scale, ph * scale
    im = Image.new('RGBA', (w + 8 * scale, h + 8 * scale), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    ox, oy = 4 * scale, 4 * scale
    # torn outline
    pts = []
    n = 7
    for i in range(n):
        pts.append((ox + w * i / (n - 1), oy + rng.uniform(-1.2, 1.6) * scale))
    for i in range(1, n):
        pts.append((ox + w + rng.uniform(-1.4, 1.0) * scale, oy + h * i / (n - 1)))
    for i in range(1, n):
        pts.append((ox + w - w * i / (n - 1), oy + h + rng.uniform(-1.6, 1.2) * scale))
    for i in range(1, n - 1):
        pts.append((ox + rng.uniform(-1.0, 1.4) * scale, oy + h - h * i / (n - 1)))
    # dark violet ink edge
    d.polygon(pts, fill=(58, 22, 92, 255))
    # inner parchment
    inset = 1.3 * scale
    cx0, cy0 = ox + w / 2, oy + h / 2
    ipts = []
    for (x, y) in pts:
        vx, vy = x - cx0, y - cy0
        L = math.hypot(vx, vy) or 1
        ipts.append((x - vx / L * inset, y - vy / L * inset))
    base = rng.choice([(232, 222, 196), (226, 214, 184), (236, 228, 206)])
    d.polygon(ipts, fill=base + (255,))
    # subtle shading (page curl)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.polygon([(ox + w * 0.55, oy), (ox + w, oy), (ox + w, oy + h), (ox + w * 0.75, oy + h)], fill=(120, 90, 140, 55))
    im.alpha_composite(sh)
    # text lines
    tl = ImageDraw.Draw(im)
    y = oy + 4.0 * scale
    while y < oy + h - 3.2 * scale:
        x0 = ox + rng.uniform(2.6, 3.6) * scale
        x1 = ox + w - rng.uniform(2.6, 4.2) * scale
        if rng.random() < 0.18:
            x1 = x0 + (x1 - x0) * rng.uniform(0.4, 0.7)
        tl.line((x0, y, x1, y), fill=(70, 48, 92, 210), width=max(1, int(0.55 * scale)))
        y += 2.5 * scale
    return im

PAGES = [make_page(i * 17 + 3) for i in range(12)]

def find_coeffs(dst, src):
    # maps output dst quad -> input src quad
    A = []
    B = []
    for (x, y), (u, v) in zip(dst, src):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    res = np.linalg.solve(np.asarray(A, float), np.asarray(B, float))
    return res.tolist()

def warp_page(page, quad, out_scale=1.0):
    """quad: 4 dst points (tl, tr, br, bl) in stage coords. returns (img, paste_xy) at stage res."""
    xs = [p[0] for p in quad]; ys = [p[1] for p in quad]
    x0, y0 = math.floor(min(xs)) - 2, math.floor(min(ys)) - 2
    x1, y1 = math.ceil(max(xs)) + 2, math.ceil(max(ys)) + 2
    ow, oh = max(1, x1 - x0), max(1, y1 - y0)
    k = SS
    dst = [((x - x0) * k, (y - y0) * k) for x, y in quad]
    src = [(0, 0), (page.width, 0), (page.width, page.height), (0, page.height)]
    co = find_coeffs(dst, src)
    im = page.transform((ow * k, oh * k), Image.PERSPECTIVE, co, Image.BICUBIC)
    im = im.resize((ow, oh), Image.LANCZOS)
    return im, (x0, y0)

def page_quad(cx, cy, w, h, rot, foreshorten, tilt=0.0):
    """rotated rectangle with horizontal foreshortening (3D turn) -> quad"""
    hw, hh = w / 2 * foreshorten, h / 2
    corners = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)]
    # perspective tilt: top edge narrower or wider
    corners[0] = (corners[0][0] * (1 - tilt), corners[0][1])
    corners[1] = (corners[1][0] * (1 - tilt), corners[1][1])
    corners[2] = (corners[2][0] * (1 + tilt), corners[2][1])
    corners[3] = (corners[3][0] * (1 + tilt), corners[3][1])
    c, s = math.cos(rot), math.sin(rot)
    return [(cx + x * c - y * s, cy + x * s + y * c) for x, y in corners]

def paste_page(canvas, page, quad, alpha=1.0, dark=0.0, glow=0.0):
    im, pos = warp_page(page, quad)
    a = np.asarray(im).astype(np.float32)
    if dark > 0:
        a[..., :3] *= (1 - dark)
        # push toward dark violet
        a[..., 0] += dark * 30; a[..., 2] += dark * 60
    if glow > 0:
        g = Image.new('RGBA', im.size, (0, 0, 0, 0))
        ga = a.copy(); ga[..., 0] = 190; ga[..., 1] = 90; ga[..., 2] = 255; ga[..., 3] *= glow
        g = Image.fromarray(np.clip(ga, 0, 255).astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(3))
        canvas.alpha_composite(g, pos)
    a[..., 3] *= alpha
    canvas.alpha_composite(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'), pos)

# ---------------- stage composition ----------------
def draw_mizuno(canvas, dy=0.0, dx=0.0, bright=0.0, tint=None, alpha=1.0, sprite=None, pos=None):
    sp = sprite if sprite is not None else MIZ
    if bright > 0:
        sp = brighten_sprite(sp, bright)
    if tint is not None:
        sp = tint_sprite(sp, tint[0], tint[1])
    if alpha < 1.0:
        a = np.asarray(sp).astype(np.float32); a[..., 3] *= alpha
        sp = Image.fromarray(a.astype(np.uint8), 'RGBA')
    px, py = pos if pos is not None else (MIZ_PX, MIZ_PY)
    canvas.alpha_composite(sp, (int(round(px + dx)), int(round(py + dy))))

def draw_ryo(canvas, dx=0.0, dy=0.0, flash=0.0, flash_col=(255, 240, 255)):
    sp = RYO
    if flash > 0:
        sp = tint_sprite(sp, flash_col, flash)
    canvas.alpha_composite(sp, (int(round(RYO_PX + dx)), int(round(RYO_PY + dy))))

def base_stage(crack=None, ground_glow=1.0):
    c = stage.copy()
    ck = crack if crack is not None else CRACK
    c.alpha_composite(ck, CRACK_POS)
    c.alpha_composite(SHADOW)
    if ground_glow > 0:
        g = GGLOW
        if ground_glow != 1.0:
            a = np.asarray(g).astype(np.float32); a[..., 3] *= ground_glow
            g = Image.fromarray(a.astype(np.uint8), 'RGBA')
        c.alpha_composite(g)
    return c

def dim_canvas(canvas, amount, col=(10, 4, 22)):
    if amount <= 0: return canvas
    a = np.asarray(canvas).astype(np.float32)
    for i in range(3):
        a[..., i] = a[..., i] * (1 - amount) + col[i] * amount
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def shake_offset(t, t0, dur, amp, seed=0):
    if t < t0 or t > t0 + dur: return 0, 0
    k = 1 - (t - t0) / dur
    k = k * k
    f = (t - t0) * FPS
    ox = math.sin(f * 2.3 + seed) * amp * k + math.sin(f * 5.1 + seed * 2) * amp * 0.4 * k
    oy = math.cos(f * 2.9 + seed) * amp * 0.8 * k + math.sin(f * 6.3) * amp * 0.3 * k
    return ox, oy

def apply_shake(canvas, ox, oy):
    if abs(ox) < 0.01 and abs(oy) < 0.01: return canvas
    return canvas.transform((W, H), Image.AFFINE, (1, 0, -ox, 0, 1, -oy), Image.BICUBIC)

def damage_pop(canvas, text, x, y, t, t0, dur=0.9, color=(255, 236, 255), size=46):
    if t < t0 or t > t0 + dur: return
    k = (t - t0) / dur
    rise = ease_out(k) * 46
    sc = 1.0 + 0.35 * math.exp(-k * 9) * math.sin(k * 30) if k < 0.3 else 1.0
    alpha = 1.0 if k < 0.7 else 1 - (k - 0.7) / 0.3
    f = font(FONT_B, int(size * sc))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    yy = y - rise
    # glow
    gl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(gl)
    gd.text((x, yy), text, font=f, fill=(190, 80, 255, int(220 * alpha)), anchor='mm', stroke_width=6, stroke_fill=(150, 40, 230, int(200 * alpha)))
    gl = gl.filter(ImageFilter.GaussianBlur(6))
    lay.alpha_composite(gl)
    d.text((x, yy), text, font=f, fill=color + (int(255 * alpha),), anchor='mm', stroke_width=3, stroke_fill=(40, 8, 70, int(255 * alpha)))
    canvas.alpha_composite(lay)

def title_bar(canvas, label, sub, fade=1.0):
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    # subtle gradient strip
    strip = np.zeros((64, W, 4), np.float32)
    for y in range(64):
        strip[y, :, 3] = 150 * (1 - y / 64) ** 0.8
    strip[..., :3] = (8, 4, 16)
    lay.alpha_composite(Image.fromarray(strip.astype(np.uint8), 'RGBA'), (0, 0))
    f = font(FONT_T, 25, 700)
    fs = font(FONT_T, 15, 500)
    d = ImageDraw.Draw(lay)
    if sub:
        d.text((W / 2, 22), label, font=f, fill=(236, 222, 255, 240), anchor='mm')
        d.text((W / 2, 47), sub, font=fs, fill=(196, 160, 240, 220), anchor='mm')
    else:
        gl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(gl)
        gd.text((W / 2, 30), label, font=f, fill=(170, 90, 255, 200), anchor='mm')
        lay.alpha_composite(gl.filter(ImageFilter.GaussianBlur(5)))
        d = ImageDraw.Draw(lay)
        d.text((W / 2, 30), label, font=f, fill=(240, 228, 255, 245), anchor='mm')
        tw = d.textlength(label, font=f)
        d.line((W / 2 - tw / 2 - 40, 30, W / 2 - tw / 2 - 14, 30), fill=(200, 140, 255, 170), width=1)
        d.line((W / 2 + tw / 2 + 14, 30, W / 2 + tw / 2 + 40, 30), fill=(200, 140, 255, 170), width=1)
    if fade < 1:
        a = np.asarray(lay).astype(np.float32); a[..., 3] *= fade
        lay = Image.fromarray(a.astype(np.uint8), 'RGBA')
    canvas.alpha_composite(lay)

# ---------------- particles ----------------
def sparks(fx, cx, cy, t, t0, n, seed, speed, life, colors, gravity=60, size=2.2, spread=1.0, up_bias=0.0, flat=0.45):
    if t < t0: return
    rng = random.Random(seed)
    dt = t - t0
    for i in range(n):
        ang = rng.uniform(0, 2 * math.pi)
        sp = speed * rng.uniform(0.35, 1.0)
        lf = life * rng.uniform(0.6, 1.0)
        if dt > lf: continue
        k = dt / lf
        x = cx + math.cos(ang) * sp * dt * spread
        y = cy + math.sin(ang) * sp * dt * flat - up_bias * dt + 0.5 * gravity * dt * dt
        a = int(255 * (1 - k) ** 1.2)
        col = colors[i % len(colors)]
        r = size * (1 - 0.5 * k)
        # streak
        px = cx + math.cos(ang) * sp * max(0, dt - 0.035) * spread
        py = cy + math.sin(ang) * sp * max(0, dt - 0.035) * flat - up_bias * max(0, dt - 0.035) + 0.5 * gravity * max(0, dt - 0.035) ** 2
        fx.d.line((S(px), S(py), S(x), S(y)), fill=tuple(col) + (a,), width=max(1, int(S(r))))

print('setup ok', MIZ.size, (MIZ_PX, MIZ_PY), RYO.size, (RYO_PX, RYO_PY), 'ryo top', RYO_TOP)
