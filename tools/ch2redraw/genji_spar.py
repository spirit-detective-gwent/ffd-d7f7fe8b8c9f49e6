#!/usr/bin/env python3
"""CH2-PLAYTEST-FIX #8: builds world/kurogane2_spar.webp (8x1, 208x272 cells, facing right; same layout as the old kurogane_spar:
0 guard, 1 jab load, 2 jab out, 3 recoil, 4 hook load, 5 hook, 6 reset, 7 double straight) from the CURRENT Genji (kurogane2_idle, right-facing row).
The near arm is cut into upper arm + forearm/fist at the shoulder cap and the elbow and re-posed as a 2-bone rig (the drawn arm pixels are reused,
so line weight, shading and colours are the redraw's own); the torso behind the arm is refilled from the same row of the tank top."""
import numpy as np, os, sys
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
WT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = Image.open(os.path.join(WT, 'world/kurogane2_idle.webp')).convert('RGBA')
CW, CH = 208, 272
STRUCT = np.ones((3, 3), bool)
SH = (104.0, 95.0)   # shoulder pivot (cell px)
EL = (109.0, 128.0)  # elbow pivot
POLY = [(93, 88), (100, 85), (112, 87), (118, 95), (118, 120), (119, 128), (123, 133), (127, 139), (132, 143), (135, 150), (132, 158), (124, 160), (117, 158), (112, 153), (107, 147), (101, 137), (96, 129), (92, 118), (91, 105)]

def cell(c):  # right-facing idle row (row 2)
    return np.array(SRC.crop((c * CW, 2 * CH, c * CW + CW, 3 * CH))).astype(np.float32)

def poly_mask(shape, poly):
    m = Image.new('L', (shape[1], shape[0]), 0); ImageDraw.Draw(m).polygon(poly, fill=255); return np.array(m) > 0

def rot_layer(layer, piv, ang, to):
    """rotate RGBA float layer by ang degrees (screen, + = clockwise) about piv, then move piv to 'to'"""
    im = Image.fromarray(layer.clip(0, 255).astype(np.uint8), 'RGBA')
    out = im.rotate(-ang, resample=Image.BICUBIC, center=piv, translate=(to[0] - piv[0], to[1] - piv[1]))
    return np.array(out).astype(np.float32)

def over(dst, src):
    a = src[..., 3:4] / 255.0; o = dst.copy(); o[..., :3] = src[..., :3] * a + dst[..., :3] * (1 - a); o[..., 3:4] = np.maximum(dst[..., 3:4], src[..., 3:4]); return o

def frame(c, up, fo, far=None, lean=0):
    A = cell(c); pm = poly_mask(A.shape, POLY)
    R_, G_, B_ = A[..., 0], A[..., 1], A[..., 2]
    tank = (R_ > 185) & (np.abs(R_ - G_) < 9) & (B_ < G_ - 12)            # the cream tank top (yellowish), never part of the arm
    dark = (A[..., :3].max(-1) < 70) & (A[..., 3] > 0)                   # the arm's own outline just outside the hand-traced edge
    mx, mn = A[..., :3].max(-1), A[..., :3].min(-1)
    xx = np.arange(A.shape[1])[None, :]
    tank = tank | ((mx - mn < 14) & (A[..., :3].mean(-1) > 105) & (A[..., :3].mean(-1) < 215) & (xx >= 118))  # the tank top's grey side shading right of the arm
    arm = ((pm & ~tank) | (ndi.binary_dilation(pm, STRUCT, 3) & dark & ~ndi.binary_erosion(pm, STRUCT, 1) & (np.arange(A.shape[1])[None, :] > 100))) & (A[..., 3] > 0)
    cap = arm.copy(); cap[96:, :] = False                       # the shoulder ball stays on the body
    lab, n = ndi.label(arm & ~cap, STRUCT)
    if n > 1: sz = ndi.sum(np.ones_like(lab), lab, range(1, n + 1)); arm = cap | (lab == 1 + int(np.argmax(sz)))
    limb = arm & ~cap
    upper = limb.copy(); upper[EL[1].__int__() + 2:, :] = False
    fore = limb & ~upper
    body = A.copy(); body[limb] = 0
    # refill the torso behind the arm: tank-top colour from the same row, left of the arm; keep the torso's right outline
    for y in range(92, 163):
        row = A[y]; xs = [x for x in range(84, 95) if row[x, 3] > 200 and not limb[y, x] and row[x, :3].mean() > 150]
        if not xs: continue
        src = row[xs[-1]].copy()
        for x in range(84, 119):
            if limb[y, x]: body[y, x] = src
    # the torso's right outline where the arm used to cover it, and no stray arm crumbs left on the body layer
    lab, n = ndi.label(body[..., 3] > 20, STRUCT)
    if n > 1:
        sz = ndi.sum(np.ones_like(lab), lab, range(1, n + 1)); keep = 1 + int(np.argmax(sz)); body[(lab != keep) & (lab > 0)] = 0
    body[(body[..., 3] <= 20)] = 0
    for y in range(92, 161):
        if not limb[y].any(): continue
        xs = np.nonzero(body[y, 80:121, 3] > 200)[0]
        if len(xs): xr = 80 + xs[-1]; body[y, max(80, xr - 2):xr + 1] = np.array([22, 20, 24, 255], np.float32)
    L = lambda m: np.where(m[..., None], A, 0).astype(np.float32)
    up_l, fo_l = L(upper), L(fore)
    sx, sy = SH; ex, ey = EL
    a = np.radians(up); el2 = (sx + (ex - sx) * np.cos(a) - (ey - sy) * np.sin(a), sy + (ex - sx) * np.sin(a) + (ey - sy) * np.cos(a))
    U = rot_layer(up_l, SH, up, SH); F = rot_layer(fo_l, EL, up + fo, el2)
    def ink(X):  # every cut edge of a re-posed part gets the redraw's dark line (no raw skin edge, sprite_check C2)
        m = ndi.binary_fill_holes(X[..., 3] > 128); e = m & ~ndi.binary_erosion(m, STRUCT, 1); lite = X[..., :3].max(-1) > 70
        X[e & lite, :3] = np.array([22, 20, 24], np.float32); X[e, 3] = 255; X[~m & (X[..., 3] <= 128)] = 0; return X
    U = ink(U); F = ink(F)
    out = body
    jd = Image.fromarray(np.zeros_like(out, dtype=np.uint8), 'RGBA'); dj = ImageDraw.Draw(jd); r_ = 8
    dj.ellipse([el2[0] - r_, el2[1] - r_, el2[0] + r_, el2[1] + r_], fill=(150, 102, 84, 255), outline=(22, 20, 24, 255), width=2)  # the elbow joint under the two arm parts
    J_ = np.array(jd).astype(np.float32)
    if far is not None:  # the far arm (double straight): the same limb, a shade darker, behind the body line
        fu, ff = far; b2 = np.radians(fu); el3 = (sx - 4 + (ex - sx) * np.cos(b2) - (ey - sy) * np.sin(b2), sy - 3 + (ex - sx) * np.sin(b2) + (ey - sy) * np.cos(b2))
        U2 = rot_layer(up_l, SH, fu, (sx - 4, sy - 3)); F2 = rot_layer(fo_l, EL, fu + ff, el3)
        U2 = ink(U2); F2 = ink(F2)
        for X in (U2, F2): X[..., :3] *= 0.8
        o2 = over(over(np.zeros_like(out), U2), F2); out = over(o2, out)
    out = over(over(over(out, J_), U), F)
    if lean:
        im = Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGBA'); out = np.array(im.transform(im.size, Image.AFFINE, (1, lean, -lean * 262, 0, 1, 0), resample=Image.BICUBIC)).astype(np.float32)
    out[out[..., 3] < 8] = 0
    return out

# (idle cell, upper-arm angle, forearm angle relative to the upper arm, far arm, lean) ; negative = arm swings forward/up (facing right)
POSES = [
    (0, -38, -110, None, 0),       # 0 guard: elbow in, fist up by the chin
    (1, -55, -80, None, -0.02),    # 1 jab load
    (2, -78, -12, None, -0.05),    # 2 jab out: arm straight at the shoulder line
    (3, -50, -90, None, -0.02),    # 3 recoil
    (0, -20, -120, None, 0.02),    # 4 hook load (elbow back)
    (1, -88, -55, None, -0.05),    # 5 hook: elbow up, fist across
    (2, -40, -105, None, 0),       # 6 reset to guard
    (3, -80, -8, (-74, -10), -0.06)]  # 7 double straight: both fists out

def build(out_path):
    strip = np.zeros((CH, CW * 8, 4), np.float32)
    for i, p in enumerate(POSES): strip[:, i * CW:(i + 1) * CW] = frame(*p)
    Image.fromarray(strip.clip(0, 255).astype(np.uint8), 'RGBA').save(out_path, 'WEBP', lossless=True)
    return out_path

if __name__ == '__main__':
    print(build(sys.argv[1] if len(sys.argv) > 1 else os.path.join(WT, 'world/kurogane2_spar.webp')))
