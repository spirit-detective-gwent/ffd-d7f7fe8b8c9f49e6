#!/usr/bin/env python3
"""Mizuno spirit-form transformation + Phase 2 escalation renders (mockup only)."""
import math, os, random, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage

PREVIEW_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')) + os.sep
ROOT = PREVIEW_ROOT
D = PREVIEW_ROOT
TD = D + 'work/transform/'
os.makedirs(TD, exist_ok=True)
W, H = 720, 1280
FPS = 24
SS = 3

def clamp(v, a=0.0, b=1.0): return max(a, min(b, v))
def lerp(a, b, t): return a + (b - a) * t
def eout(t): t = clamp(t); return 1 - (1 - t) ** 3
def ein(t): t = clamp(t); return t ** 3
def eio(t): t = clamp(t); return t * t * (3 - 2 * t)
def seg(t, a, b): return clamp((t - a) / (b - a)) if b > a else float(t >= b)

# ---------------- assets ----------------
stage = Image.open(D + 'library_stage_bg.png').convert('RGBA')
assert stage.size == (W, H)
STAGE_NP = np.asarray(stage).astype(np.float32)

# GGD-535 5'11" resize (Erik t3366u): Mizuno 71/67 of Ryo; standing 103 -> 124 stage px, factor 124/103.
SCALE_511 = 124 / 103.0

def _spirit_body(im):
    arr = np.asarray(im).astype(np.float32)
    lum = arr[..., :3].mean(2); al = arr[..., 3] / 255.0
    bm = ndimage.binary_fill_holes((lum < 28) & (al > 0.55))
    labels, _ = ndimage.label(bm)
    sizes = np.bincount(labels.ravel()); sizes[0] = 0
    main = labels == int(np.argmax(sizes))
    bys, bxs = np.nonzero(main)
    return int(bys.min()), int(bys.max()), int(bxs.min()), int(bxs.max())

spr = Image.open(D + 'mizuno_corrupted_sprite.png').convert('RGBA')
CS = 102 / 891.0
_MIZ_OLD = spr.resize((round(spr.width * CS), round(spr.height * CS)), Image.LANCZOS)
MIZ = spr.resize((round(spr.width * CS * SCALE_511), round(spr.height * CS * SCALE_511)), Image.LANCZOS)
MIZ_CX = 318
GROUND_Y = 274
HOVER = 12
# keep the old horizontal centre and the old body-bottom stage line (262), so the hover gap is unchanged
_ob = _spirit_body(_MIZ_OLD)
_nb = _spirit_body(MIZ)
MIZ_PX = int(round(269 + _MIZ_OLD.width / 2 - MIZ.width / 2))
MIZ_PY = int(round(148 + _ob[1] - _nb[1]))
print('spirit old', _MIZ_OLD.size, 'body h', _ob[1] - _ob[0] + 1, 'new', MIZ.size, 'body h', _nb[1] - _nb[0] + 1,
      'placed', (MIZ_PX, MIZ_PY), 'body stage y', MIZ_PY + _nb[0], MIZ_PY + _nb[1])

# Ryo: real back-facing card-battle sprite, 117 px tall at stage scale (live #p2Stand, 75 px)
RYO = Image.open(D + 'ryo_back_cardbattle_stage.png').convert('RGBA')
_a = np.asarray(RYO)[..., 3]
_ys, _xs = np.nonzero(_a > 16)
RYO_PX = int(round(360 - (_xs.min() + _xs.max()) / 2))
RYO_PY = int(round(868 - _ys.max()))
print('ryo back', RYO.size, 'content h', _ys.max() - _ys.min() + 1, 'placed', (RYO_PX, RYO_PY))

def load_crack(name):
    c = Image.open(D + name).convert('RGBA')
    return c.resize((196, round(c.height * 196 / c.width)), Image.LANCZOS)
CR = {k: load_crack(k + '.png') for k in ('crack_idle', 'crack_damaged', 'crack_shattered')}
CRACK_POS = (int(round(455 - CR['crack_idle'].width / 2)), int(round(292 - CR['crack_idle'].height / 2)))
HOLE = (455.0, 292.0)

def shadow_layer(cx, cy, rx, ry, alpha, blur):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(im).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=(8, 6, 14, int(alpha)))
    return im.filter(ImageFilter.GaussianBlur(blur))

def glow_layer(cx, cy, rx, ry, col, alpha, blur):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(im).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=tuple(col) + (int(alpha),))
    return im.filter(ImageFilter.GaussianBlur(blur))

SHADOW = Image.new('RGBA', (W, H), (0, 0, 0, 0))
_d = ImageDraw.Draw(SHADOW)
_d.ellipse((MIZ_CX - 28 * SCALE_511, GROUND_Y + 4 - 7 * SCALE_511, MIZ_CX + 28 * SCALE_511, GROUND_Y + 4 + 8 * SCALE_511), fill=(8, 6, 14, 150))
SHADOW = SHADOW.filter(ImageFilter.GaussianBlur(3.2))
GGLOW = Image.new('RGBA', (W, H), (0, 0, 0, 0))
_d = ImageDraw.Draw(GGLOW)
_d.ellipse((MIZ_CX - 72 * SCALE_511, GROUND_Y - 20 * SCALE_511, MIZ_CX + 72 * SCALE_511, GROUND_Y + 22 * SCALE_511), fill=(130, 48, 225, 95))
_d.ellipse((MIZ_CX - 42 * SCALE_511, GROUND_Y - 10 * SCALE_511, MIZ_CX + 42 * SCALE_511, GROUND_Y + 12 * SCALE_511), fill=(185, 95, 255, 85))
GGLOW = GGLOW.filter(ImageFilter.GaussianBlur(8))

def with_alpha(im, a):
    if a >= 0.999: return im
    arr = np.asarray(im).astype(np.float32); arr[..., 3] *= clamp(a)
    return Image.fromarray(arr.astype(np.uint8), 'RGBA')

def tint(im, col, amt):
    arr = np.asarray(im).astype(np.float32)
    for i in range(3):
        arr[..., i] = arr[..., i] * (1 - amt) + col[i] * amt
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')

def mul_alpha(im, mask):
    arr = np.asarray(im).astype(np.float32); arr[..., 3] *= mask
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')

# ---------------- kneeling sprite (GGD-535 proportional fix) ----------------
# Rebuilt from the live front one-knee pose, with the standing battle sprite's head
# (bf_mizuno_fig) joined at the neck and the jacket torso shortened so the kneeling
# figure keeps Mizuno's standing head/shoulder size while reading as a true kneel.
# fixed_kneel_hi.png is authored at 6x the live Library-stage scale.
KN_HI = Image.open(D + 'work/transform/kneel_fixed_hi.png').convert('RGBA')
KN_HI_SCALE = 6.0
_ka = np.asarray(KN_HI)[..., 3]
_ys, _xs = np.nonzero(_ka > 20)
KN_BB = (int(_xs.min()), int(_ys.min()), int(_xs.max()), int(_ys.max()))
KN_CONTENT_H = KN_BB[3] - KN_BB[1] + 1
KS = SCALE_511 / KN_HI_SCALE
KN_STAGE_H = KN_CONTENT_H * KS
kneel_export = KN_HI
# (resize copy: do not rewrite the exported kneeling asset)

KN = KN_HI.resize((round(KN_HI.width * KS), round(KN_HI.height * KS)), Image.LANCZOS)
_a = np.asarray(KN)[..., 3]
_ys, _xs = np.nonzero(_a > 20)
KN_CX = MIZ_CX
KN_FEET = GROUND_Y + 2
KN_PX = int(round(KN_CX - (_xs.min() + _xs.max()) / 2))
KN_PY = int(round(KN_FEET - _ys.max()))
KN_TOP = KN_PY + int(_ys.min())
KN_LEFT = KN_PX + int(_xs.min()); KN_RIGHT = KN_PX + int(_xs.max())
print('kneel export', kneel_export.size, 'stage scale', round(KS, 4), 'kneel stage h', round(KN_STAGE_H, 1),
      'placed', (KN_PX, KN_PY), 'top', KN_TOP, 'x', KN_LEFT, KN_RIGHT)

KSHADOW = shadow_layer(KN_CX + 1, KN_FEET + 1, 24 * SCALE_511, 6 * SCALE_511, 160, 2.6 * SCALE_511)

# silhouette of kneeling (pitch black) for transitions
def black_sil(im):
    arr = np.asarray(im).copy()
    arr[..., 0] = 6; arr[..., 1] = 3; arr[..., 2] = 12
    return Image.fromarray(arr, 'RGBA')
KN_BLACK = black_sil(KN)
_km = (np.asarray(KN)[..., 3] > 60).astype(np.uint8) * 255
_dil = np.asarray(Image.fromarray(_km).filter(ImageFilter.MaxFilter(3)))
_rim = np.clip(_dil.astype(int) - _km.astype(int), 0, 255).astype(np.uint8)
KN_RIM = Image.fromarray(np.dstack([np.full_like(_rim, 170), np.full_like(_rim, 80), np.full_like(_rim, 255), (_rim * 0.85).astype(np.uint8)]), 'RGBA')

# ---------------- supersampled FX canvas ----------------
class FX:
    def __init__(self):
        self.im = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0))
    def down(self):
        return self.im.resize((W, H), Image.LANCZOS)

def bez(p0, p1, p2, p3, n=40):
    out = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        out.append((u**3 * p0[0] + 3 * u*u*t * p1[0] + 3 * u*t*t * p2[0] + t**3 * p3[0],
                    u**3 * p0[1] + 3 * u*u*t * p1[1] + 3 * u*t*t * p2[1] + t**3 * p3[1]))
    return out

def ribbon(fx, pts, widths, color, alpha, glow=None, glow_w=0.0, core=None, core_alpha=0):
    """tapered ribbon polygon through pts with per-point widths"""
    if len(pts) < 2 or alpha <= 1: return
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        j0 = max(0, i - 1); j1 = min(len(pts) - 1, i + 1)
        dx = pts[j1][0] - pts[j0][0]; dy = pts[j1][1] - pts[j0][1]
        L = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / L, dx / L
        w = widths[i] / 2
        left.append(((x + nx * w) * SS, (y + ny * w) * SS))
        right.append(((x - nx * w) * SS, (y - ny * w) * SS))
    poly = left + right[::-1]
    if glow is not None and glow_w > 0:
        g = Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
        gd = ImageDraw.Draw(g)
        gl, gr = [], []
        for i, (x, y) in enumerate(pts):
            j0 = max(0, i - 1); j1 = min(len(pts) - 1, i + 1)
            dx = pts[j1][0] - pts[j0][0]; dy = pts[j1][1] - pts[j0][1]
            L = math.hypot(dx, dy) or 1.0
            nx, ny = -dy / L, dx / L
            w = widths[i] / 2 + glow_w
            gl.append(((x + nx * w) * SS, (y + ny * w) * SS)); gr.append(((x - nx * w) * SS, (y - ny * w) * SS))
        gd.polygon(gl + gr[::-1], fill=tuple(glow) + (int(alpha * 0.55),))
        xs_ = [p[0] for p in gl + gr]; ys_ = [p[1] for p in gl + gr]
        m = int(glow_w * SS * 3 + 4)
        bx0 = max(0, int(min(xs_)) - m); by0 = max(0, int(min(ys_)) - m)
        bx1 = min(fx.im.width, int(max(xs_)) + m); by1 = min(fx.im.height, int(max(ys_)) + m)
        if bx1 > bx0 and by1 > by0:
            gc = g.crop((bx0, by0, bx1, by1)).filter(ImageFilter.GaussianBlur(glow_w * SS * 0.9))
            fx.im.alpha_composite(gc, (bx0, by0))
    d = ImageDraw.Draw(fx.im)
    d.polygon(poly, fill=tuple(color) + (int(alpha),))
    if core is not None and core_alpha > 0:
        d.line([(x * SS, y * SS) for x, y in pts], fill=tuple(core) + (int(core_alpha),), width=max(1, int(SS * 0.9)))

def dot(fx, x, y, r, color, alpha, blur=0.0):
    lay = fx.im if blur <= 0 else Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
    ImageDraw.Draw(lay).ellipse(((x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS), fill=tuple(color) + (int(alpha),))
    if blur > 0:
        lay = lay.filter(ImageFilter.GaussianBlur(blur * SS))
        fx.im.alpha_composite(lay)

def jag(p0, p1, seed, amp, n=9):
    rng = random.Random(seed)
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L, dx / L
    pts = [p0]
    for i in range(1, n):
        t = i / n
        o = rng.uniform(-amp, amp) * math.sin(math.pi * t) ** 0.5
        pts.append((p0[0] + dx * t + nx * o, p0[1] + dy * t + ny * o))
    pts.append(p1)
    return pts

def polyline_glow(fx, pts, color, width, alpha, glow_col=None, glow_w=3.0):
    if alpha <= 1 or len(pts) < 2: return
    P = [(x * SS, y * SS) for x, y in pts]
    if glow_col is not None:
        g = Image.new('RGBA', fx.im.size, (0, 0, 0, 0))
        ImageDraw.Draw(g).line(P, fill=tuple(glow_col) + (int(alpha * 0.8),), width=int((width + glow_w) * SS), joint='curve')
        g = g.filter(ImageFilter.GaussianBlur(glow_w * SS * 0.6))
        fx.im.alpha_composite(g)
    ImageDraw.Draw(fx.im).line(P, fill=tuple(color) + (int(alpha),), width=max(1, int(width * SS)), joint='curve')

def screen_add(canvas, layer, gain=1.0):
    """additive blend of an RGBA layer's colour*alpha onto canvas"""
    c = np.asarray(canvas).astype(np.float32)
    l = np.asarray(layer).astype(np.float32)
    add = l[..., :3] * (l[..., 3:4] / 255.0) * gain
    c[..., :3] = np.clip(c[..., :3] + add, 0, 255)
    return Image.fromarray(c.astype(np.uint8), 'RGBA')

def shake_offset(t, t0, dur, amp, seed=0):
    if t < t0 or t > t0 + dur: return 0, 0
    k = 1 - (t - t0) / dur; k = k * k
    f = (t - t0) * FPS
    ox = math.sin(f * 2.3 + seed) * amp * k + math.sin(f * 5.1 + seed * 2) * amp * 0.4 * k
    oy = math.cos(f * 2.9 + seed) * amp * 0.8 * k + math.sin(f * 6.3) * amp * 0.3 * k
    return ox, oy

def apply_shake(canvas, ox, oy):
    if abs(ox) < 0.01 and abs(oy) < 0.01: return canvas
    # reflect edges so shaking never exposes blank borders; no zoom
    arr = np.asarray(canvas)
    pad = 12
    p = np.pad(arr, ((pad, pad), (pad, pad), (0, 0)), mode='reflect')
    im = Image.fromarray(p, 'RGBA')
    im = im.transform(im.size, Image.AFFINE, (1, 0, -ox, 0, 1, -oy), Image.BICUBIC)
    return im.crop((pad, pad, pad + W, pad + H))
