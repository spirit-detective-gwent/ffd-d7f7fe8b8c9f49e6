#!/usr/bin/env python3
"""Mizuno Phase 2 escalation: library blackout + reverse gravity, branching crack veins, aura lightning."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common_t import *

DUR = 5.0
N = int(round(DUR * FPS))

# ---------- sprite masks ----------
MNP = np.asarray(MIZ).astype(np.float32)
_lum = MNP[..., :3].mean(2)
_al = MNP[..., 3] / 255.0
body_m = ndimage.binary_fill_holes((_lum < 28) & (_al > 0.55)).astype(np.float32)
body_soft = ndimage.gaussian_filter(body_m, 0.7)
aura_m = np.clip(_al - body_soft, 0, 1)
# eyes: bright lavender pixels in face box (source coords)
yy, xx = np.mgrid[0:MIZ.height, 0:MIZ.width]
face = (xx >= 396*CS) & (xx <= 446*CS) & (yy >= 174*CS) & (yy <= 192*CS)
eye_m = face & (_lum > 45) & (_al > 0.5)
eye_soft = np.clip(ndimage.gaussian_filter(eye_m.astype(np.float32), 0.8) * 1.5, 0, 1)
print('eye px', int(eye_m.sum()))
EYE_CX = MIZ_PX + 421*CS; EYE_CY = MIZ_PY + 183*CS

def phase2_sprite(t, esc, flick_eye=1.0):
    arr = MNP.copy()
    # aura shimmer (Mob cycles) intensifies
    w = 0.5 + 0.5 * np.sin(yy * 0.11 + xx * 0.05 - t * (5.0 + 4.0 * esc)) * np.sin(xx * 0.09 - yy * 0.03 + t * 3.1)
    boost = 1.0 + esc * (0.25 + 0.35 * w)
    for i in range(3):
        arr[..., i] = np.where(aura_m > 0.05, np.clip(arr[..., i] * boost, 0, 255), arr[..., i])
    # eyes flare crimson-violet
    if esc > 0:
        e = esc * flick_eye
        tgt = np.array([255.0, 60.0, 150.0])
        for i in range(3):
            arr[..., i] = arr[..., i] * (1 - eye_soft * e * 0.85) + tgt[i] * eye_soft * e * 0.85
            arr[..., i] = np.clip(arr[..., i] + eye_soft * e * 60, 0, 255)
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')

# ---------- blackout ----------
yyF, xxF = np.mgrid[0:H, 0:W]
# shelves/wall region stronger, floor less
vert = np.clip(1.0 - (yyF - 120) / 520.0, 0.0, 1.0)
DARK_W = 0.42 + 0.36 * vert
VIOLET = np.array([22.0, 6.0, 46.0])
LAMP = (682, 80)

def lamp_level(t):
    """1 = lit, 0 = out. two flickers then cut."""
    if t < 0.45: return 1.0
    if t < 0.55: return 0.15
    if t < 0.66: return 0.9
    if t < 0.74: return 0.25
    if t < 0.86: return 1.0
    if t < 0.95: return 0.1
    if t < 1.04: return 0.75
    if t < 1.12: return 0.05
    if t < 1.20: return 0.5
    return 0.0

def darkness(t):
    lv = lamp_level(t)
    # ambient follows lamp but partial dips during flicker
    if t < 1.04:
        return (1 - lv) * 0.55
    if t < 1.45:
        return lerp(0.5, 1.0, eio(seg(t, 1.04, 1.45)))
    return 1.0

def apply_blackout(c, t):
    dk = darkness(t)
    lv = lamp_level(t)
    arr = np.asarray(c).astype(np.float32)
    if dk > 0:
        k = (DARK_W * dk)[..., None]
        arr[..., :3] = arr[..., :3] * (1 - k) + VIOLET[None, None, :] * k
    # lamp glow: warm pool around lamp; remove when out, boost slightly when flickering on
    dl = np.sqrt((xxF - LAMP[0]) ** 2 + ((yyF - LAMP[1]) * 1.2) ** 2)
    pool = np.clip(1 - dl / 150.0, 0, 1) ** 1.5
    if lv < 1.0:
        warm = np.clip((arr[..., 0] - arr[..., 2]) / 90.0, 0, 1)
        rem = (1 - lv) * np.clip(pool + warm * 0.6, 0, 1)
        arr[..., 0] *= (1 - 0.75 * rem)
        arr[..., 1] *= (1 - 0.55 * rem)
        arr[..., 2] *= (1 - 0.25 * rem)
    c = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
    return c

# ---------- books & pages ----------
rngB = random.Random(77)
def make_book(seed):
    r = random.Random(seed)
    w = r.randint(9, 14); h = r.randint(13, 19)
    im = Image.new('RGBA', (w + 2, h + 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    col = r.choice([(120, 40, 44), (44, 62, 110), (96, 70, 36), (40, 80, 64), (80, 44, 96), (130, 110, 70)])
    d.rectangle((1, 1, w, h), fill=col + (255,), outline=(20, 12, 24, 255))
    d.rectangle((2, 2, 3, h - 1), fill=tuple(min(255, c + 40) for c in col) + (255,))
    d.line((w - 1, 2, w - 1, h - 1), fill=(222, 210, 180, 255))
    d.line((4, h // 3, w - 2, h // 3), fill=(210, 180, 90, 220))
    return im
BOOKS = [make_book(i) for i in range(14)]

def make_page(seed):
    r = random.Random(seed)
    S = 4
    w, h = 8 * S, 11 * S
    im = Image.new('RGBA', (w + 4, h + 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pts = [(2, 2), (w, 3), (w + 1, h), (4, h + 1), (1, h // 2)]
    d.polygon(pts, fill=(226, 216, 190, 255), outline=(60, 30, 90, 255))
    for k in range(3):
        y = 8 + k * 8
        d.line((5, y, w - 3, y), fill=(80, 56, 100, 200))
    return im
PAGES = [make_page(i) for i in range(10)]

SHELF_SPOTS = [(60, 118), (118, 112), (170, 120), (222, 116), (262, 124), (420, 118), (470, 112), (520, 120), (150, 70), (236, 64), (440, 66), (505, 72)]
FLOATERS = []
for i, (sx, sy) in enumerate(SHELF_SPOTS):
    FLOATERS.append(dict(kind='book', img=BOOKS[i % len(BOOKS)], x=sx, y=sy, t0=1.25 + rngB.uniform(0, 0.9),
                         rise=rngB.uniform(16, 30), drift=rngB.uniform(-10, 10), ph=rngB.uniform(0, 6.28),
                         rot=rngB.uniform(-25, 25), spin=rngB.uniform(-30, 30), sc=rngB.uniform(0.9, 1.25)))
for i in range(16):
    sx = rngB.choice([rngB.uniform(30, 290), rngB.uniform(400, 560)])
    sy = rngB.uniform(60, 130)
    FLOATERS.append(dict(kind='page', img=PAGES[i % len(PAGES)], x=sx, y=sy, t0=1.3 + rngB.uniform(0, 1.2),
                         rise=rngB.uniform(14, 26), drift=rngB.uniform(-16, 16), ph=rngB.uniform(0, 6.28),
                         rot=rngB.uniform(-40, 40), spin=rngB.uniform(-70, 70), sc=rngB.uniform(0.26, 0.38)))

def draw_floaters(c, t, dk):
    for f in FLOATERS:
        lt = t - f['t0']
        if lt <= 0: continue
        k = eout(lt / 1.6)
        bob = 3.0 * math.sin(lt * 1.8 + f['ph'])
        x = f['x'] + f['drift'] * k + 4 * math.sin(lt * 1.3 + f['ph'])
        y = f['y'] - f['rise'] * lt * 0.55 - 6 * k + bob * min(1, lt)
        if y < -30: continue
        im = f['img']
        ang = f['rot'] + f['spin'] * lt * 0.35 + 8 * math.sin(lt * 2 + f['ph'])
        im = im.rotate(ang, resample=Image.BICUBIC, expand=True)
        # flutter foreshortening for pages
        if f['kind'] == 'page':
            fs = 0.45 + 0.55 * abs(math.cos(lt * 2.6 + f['ph']))
            im = im.resize((max(1, int(im.width * fs * f['sc'])), max(1, int(im.height * f['sc']))), Image.LANCZOS)
        else:
            im = im.resize((max(1, int(im.width * f['sc'])), max(1, int(im.height * f['sc']))), Image.LANCZOS)
        a = min(1.0, lt / 0.3)
        arr = np.asarray(im).astype(np.float32)
        # tint into violet shadow as blackout deepens
        dkv = 0.45 * dk
        arr[..., 0] = arr[..., 0] * (1 - dkv) + 60 * dkv
        arr[..., 1] = arr[..., 1] * (1 - dkv) + 25 * dkv
        arr[..., 2] = arr[..., 2] * (1 - dkv) + 110 * dkv
        arr[..., 3] *= a
        im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
        # faint violet rim glow
        c.alpha_composite(im, (int(round(x - im.width / 2)), int(round(y - im.height / 2))))

# ---------- branching veins ----------
def grow_branch(x, y, ang, length, depth, rng, out, t0):
    pts = [(x, y)]
    n = max(3, int(length / 6))
    for i in range(n):
        ang += rng.uniform(-0.35, 0.35)
        x += math.cos(ang) * length / n
        y += math.sin(ang) * length / n * 0.62  # floor perspective squash
        pts.append((x, y))
    out.append(dict(pts=pts, depth=depth, t0=t0, w=max(0.8, 2.6 - depth * 0.7)))
    if depth < 3 and length > 22:
        for k in range(rng.choice([1, 2, 2])):
            j = rng.randint(len(pts) // 3, len(pts) - 1)
            bx, by = pts[j]
            na = ang + rng.choice([-1, 1]) * rng.uniform(0.45, 0.95)
            grow_branch(bx, by, na, length * rng.uniform(0.45, 0.7), depth + 1, rng, out, t0 + 0.25 + 0.1 * depth)

VEINS = []
rngV = random.Random(404)
# main directions: toward Ryo (downstage, ~ +y and slightly left), plus side branches
for ang_deg, L, t0 in [(105, 150, 1.55), (80, 170, 1.6), (128, 120, 1.75), (60, 110, 1.8), (150, 90, 1.95), (30, 80, 2.0), (180, 70, 2.1), (0, 60, 2.1)]:
    grow_branch(HOLE[0], HOLE[1] + 6, math.radians(ang_deg), L, 0, rngV, VEINS, t0)
print('veins', len(VEINS))

def draw_veins(t):
    fx = FX()
    pulse = 0.75 + 0.25 * math.sin(t * 7.0)
    for v in VEINS:
        g = eout(seg(t, v['t0'], v['t0'] + 0.9))
        if g <= 0: continue
        n = len(v['pts'])
        m = max(2, int(round(1 + (n - 1) * g)))
        pts = v['pts'][:m]
        a = 235 * pulse
        polyline_glow(fx, pts, (255, 70, 150), v['w'], a, glow_col=(200, 30, 190), glow_w=4.0 * v['w'] / 2)
        polyline_glow(fx, pts, (255, 170, 215), v['w'] * 0.4, a * 0.9)
    return fx.down()

# ---------- lightning inside aura ----------
def lightning_layer(t, esc):
    if esc <= 0: return None
    fx = FX()
    frame = int(round(t * FPS))
    rng = random.Random(frame * 31 + 5)
    Hm, Wm = aura_m.shape
    # candidate anchor points: aura pixels, and silhouette rim pixels
    rim = ndimage.binary_dilation(body_soft > 0.5, iterations=3) & ~(body_soft > 0.5) & (aura_m > 0.15)
    rys, rxs = np.nonzero(rim)
    nbolts = 6
    for b in range(nbolts):
        if rng.random() > 0.45 + 0.5 * esc: continue
        k0 = rng.randrange(len(rxs))
        x0, y0 = float(rxs[k0]), float(rys[k0])
        # direction roughly tangential around body centre
        cx, cy = Wm / 2, Hm * 0.52
        tang = math.atan2(y0 - cy, x0 - cx) + math.pi / 2 * rng.choice([-1, 1])
        L = rng.uniform(16, 30)
        x1 = x0 + math.cos(tang) * L + rng.uniform(-4, 4)
        y1 = y0 + math.sin(tang) * L + rng.uniform(-4, 4)
        pts = jag((MIZ_PX + x0, MIZ_PY + y0), (MIZ_PX + x1, MIZ_PY + y1), frame * 7 + b, 4.5, 8)
        col = rng.choice([(255, 60, 150), (235, 70, 255), (255, 90, 190)])
        polyline_glow(fx, pts, (255, 240, 252), 1.5, 255 * esc, glow_col=col, glow_w=4.0)
        if len(pts) > 4 and rng.random() < 0.7:
            mp = pts[len(pts) // 2]
            bp = (mp[0] + rng.uniform(-10, 10), mp[1] + rng.uniform(-10, 10))
            polyline_glow(fx, jag(mp, bp, frame + b, 2.5, 4), (255, 220, 245), 1.0, 230 * esc, glow_col=col, glow_w=2.6)
    full = fx.down()
    crop = full.crop((MIZ_PX, MIZ_PY, MIZ_PX + MIZ.width, MIZ_PY + MIZ.height))
    aur = aura_m > 0.12
    zone = ndimage.binary_dilation(aur | (body_soft > 0.5), iterations=1)
    # allow bolts on the silhouette rim and aura, not deep in the black body core except edges
    core = ndimage.binary_erosion(body_soft > 0.5, iterations=2)
    mask = zone.astype(np.float32) * (1 - 0.8 * core)
    mask = np.clip(ndimage.gaussian_filter(mask, 0.6) * 1.2, 0, 1)
    return mul_alpha(crop, mask)

def render(t):
    c = stage.copy()
    dk = darkness(t)
    c = apply_blackout(c, t)
    # crack
    c.alpha_composite(CR['crack_idle'], CRACK_POS)
    # veins on floor (under characters)
    if t > 1.5:
        c = screen_add(c, draw_veins(t), 1.0)
    # floaters behind characters
    draw_floaters(c, t, dk)
    # ground shadow & glow
    bob = 2.2 * math.sin(t * 2.6)
    c.alpha_composite(SHADOW)
    esc = eio(seg(t, 2.3, 3.4))
    gg = with_alpha(GGLOW, 0.85 + 0.15 * math.sin(t * 3.3))
    if esc > 0:
        gg = tint(gg, (230, 40, 120), esc * 0.45)
    c.alpha_composite(gg)
    if esc > 0:
        pulse = 0.7 + 0.3 * math.sin(t * 9)
        c = screen_add(c, glow_layer(MIZ_CX, GROUND_Y + 2, 80, 24, (220, 40, 140), 90 * esc * pulse, 10))
    sp = phase2_sprite(t, esc)
    sp = sp.copy()
        # restore alpha of sprite (screen_add keeps alpha of base)
    if esc > 0:
        # eye flare glow
        g = glow_layer(EYE_CX, EYE_CY + bob, 12, 6, (255, 50, 140), 170 * esc * (0.8 + 0.2 * math.sin(t * 11)), 4)
        c.alpha_composite(with_alpha(sp, 1.0), (MIZ_PX, int(round(MIZ_PY + bob))))
        c = screen_add(c, g, 0.8)
    else:
        c.alpha_composite(sp, (MIZ_PX, int(round(MIZ_PY + bob))))
    ll = lightning_layer(t, esc)
    if ll is not None:
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        lay.alpha_composite(ll, (MIZ_PX, int(round(MIZ_PY + bob))))
        c = screen_add(c, lay, 1.0)
        c.alpha_composite(with_alpha(lay, 0.85))
    c.alpha_composite(RYO, (RYO_PX, RYO_PY))
    # flicker shake? no. small rumble when lights cut
    ox, oy = shake_offset(t, 1.12, 0.4, 1.6, 3)
    c = apply_shake(c, ox, oy)
    return c.convert('RGB')

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'keys'
    if mode == 'keys':
        for x in sys.argv[2:]:
            t = float(x)
            render(t).save(TD + f'p2_{t:05.2f}.png')
            print('key', t)
    else:
        od = TD + 'frames_p2'
        os.makedirs(od, exist_ok=True)
        for i in range(N):
            render(i / FPS).save(f'{od}/f_{i:04d}.png')
        print('frames', N)
