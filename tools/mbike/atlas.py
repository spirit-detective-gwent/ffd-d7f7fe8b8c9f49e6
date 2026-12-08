"""tools/mbike/atlas.py - packs tools/mbike/out/*.png (cell scale) into world/mb_atlas.webp at the rack atlas scale (2x world =
0.672 x cell) and prints the RKT table (same shape as the old kick-scooter table: f = [x, y, w, h, ax, ay] in atlas px, anchor = the
bike's ground centre; aoi / ryo = the take-out timelines [frame, dx, dy] in world px from the bay centre). The padlock and the spark
cels are copied from the old rack atlas; Aoi's three katana cels are copied too, recoloured from the old navy blazer to the current
green one; the cable + its cut ends are painted here."""
import json, os, math, io, subprocess
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); OUT = os.path.join(HERE, 'out')
U = 86 / 256; A = 2 * U  # cell px -> atlas px
L = [1179, 1237]; AY = 3502
OLD = {"cable": None, "lock": [792, 379, 10, 12, 5.1, 11.5], "spark": [804, 379, 37, 37, 18.2, 18.2], "aoi_ready": [843, 379, 54, 207, 31.3, 206.1],
       "aoi_strike": [899, 379, 126, 158, 104.3, 157.1], "aoi_follow": [1027, 379, 93, 158, 71.3, 157.1]}
NAMES = ['park', 'hel0', 'hel1', 'grip', 'bp1', 'bp2', 'turn1', 'turn2', 'mount', 'sit', 'rideE1', 'rideSE', 'rideS0', 'rideS1']


def recolor_green(im):
    a = np.asarray(im.convert('RGBA')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    navy = (b > r + 12) & (b > g + 4) & (a[..., 3] > 0)  # the old navy blazer / skirt
    lum = (0.3 * r + 0.59 * g + 0.11 * b)
    # map the navy ramp onto the current green ramp (dark 24,36,30 .. light 76,106,88)
    t = np.clip((lum - 20) / 70, 0, 1)
    for k, (d, l) in enumerate([(22, 80), (34, 112), (28, 92)]): a[..., k] = np.where(navy, d + (l - d) * t, a[..., k])
    return Image.fromarray(a.astype(np.uint8))


def cable_cels():
    """the cable runs between the two rear wheels (hub height), sagging, a padlock hangs in the middle (drawn by the lock cel)"""
    s = 2.0; x0 = (L[0] - 2) * 2; x1 = (L[1] + 2) * 2; yw = (AY + 62 * U) * 2  # atlas px (2x world), rear wheel ground line
    hub = 21 * U * 2; w = int(x1 - x0 + 8); h = 30
    def draw(cut):
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); pts = []
        for i in range(41):
            u = i / 40; x = 4 + u * (x1 - x0); y = 6 + hub * 0 + math.sin(math.pi * u) * 9; pts.append((x, y))
        if not cut:
            d.line(pts, fill=(29, 27, 36, 255), width=5); d.line(pts, fill=(150, 156, 168, 255), width=3); d.line([(p[0], p[1] - 0.8) for p in pts], fill=(214, 220, 228, 255), width=1)
        else:  # two cut ends: each half drops to the ground beside its wheel
            for half in (pts[:17], pts[24:]):
                lo = half[-1] if half is pts[:17] else half[0]
                hp = [(p[0], p[1] + (abs(p[0] - lo[0]) < 999) * (1 - abs(p[0] - lo[0]) / (abs(half[-1][0] - half[0][0]) + 1)) * 14) for p in half]
                d.line(hp, fill=(29, 27, 36, 255), width=5); d.line(hp, fill=(150, 156, 168, 255), width=3)
        return im
    # anchor: the cel's origin sits at world (L[0], AY); ax/ay = the atlas-px position of that world point inside the cel
    ax = (L[0] * 2) - x0 + 4; ay = (AY * 2) - (yw - hub - 6)
    return draw(False), draw(True), ax, ay


def main():
    meta = json.load(open(os.path.join(OUT, 'meta.json')))
    oldraw = subprocess.run(['git', 'show', '98031ec1:world/rk_atlas.webp'], cwd=ROOT, capture_output=True, check=True).stdout
    old = Image.open(io.BytesIO(oldraw)).convert('RGBA')
    cels = {}
    for who in ('ryo', 'aoi'):
        for n in NAMES:
            k = who + '_' + n; im = Image.open(os.path.join(OUT, k + '.png')); w, h = im.size
            W2, H2 = max(1, round(w * A)), max(1, round(h * A)); sm = im.resize((W2, H2), Image.LANCZOS)
            ax, ay = meta[k]; bb = sm.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox(); sm = sm.crop(bb)
            cels[k] = (sm, ax * W2 / w - bb[0], ay * H2 / h - bb[1])
    for k in ('lock', 'spark', 'aoi_ready', 'aoi_strike', 'aoi_follow'):
        x, y, w, h, ax, ay = OLD[k]; c = old.crop((x, y, x + w, y + h))
        if k.startswith('aoi_'): c = recolor_green(c)
        cels[k] = (c, ax, ay)
    cb, cu, cax, cay = cable_cels(); cels['cable'] = (cb, cax, cay); cels['cuts'] = (cu, cax, cay)
    # shelf pack
    order = sorted(cels, key=lambda k: -cels[k][0].height); AW = 1536; x = y = rowh = 0; pos = {}
    for k in order:
        im = cels[k][0]
        if x + im.width > AW: x = 0; y += rowh + 2; rowh = 0
        pos[k] = (x, y); x += im.width + 2; rowh = max(rowh, im.height)
    AH = y + rowh; at = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
    F = {}
    for k in cels:
        im, ax, ay = cels[k]; px, py = pos[k]; at.alpha_composite(im, (px, py)); F[k] = [px, py, im.width, im.height, round(ax, 1), round(ay, 1)]
    at.save(os.path.join(ROOT, 'world', 'mb_atlas.webp'), 'WEBP', quality=92, alpha_quality=100, method=6)
    # timelines (110 ms a step; dx / dy in world px from the bay centre)
    def tl(who):
        t = [(who + '_hel0', 0, 0)] * 3 + [(who + '_hel1', 0, 0)] * 4 + [(who + '_grip', 0, 0)] * 3
        cyc = ['grip', 'bp1', 'grip', 'bp2']
        for i in range(12): t.append((who + '_' + cyc[i % 4], 0, round(41 * (i + 1) / 12, 1)))
        t += [(who + '_turn1', 2, 41)] * 2 + [(who + '_turn2', 4, 41)] * 2 + [(who + '_mount', 5, 41)] * 2 + [(who + '_sit', 5, 41)] * 4
        return [list(q) for q in t]
    cab = [round((L[0] + L[1]) / 2, 1), round(AY + 62 * U - 21 * U + 1, 1)]
    T = {'atlas': [AW, AH], 'f': F, 'L': L, 'AY': AY, 'U': round(U, 5), 'SX': round(-50 * U, 1), 'RY': [L[0] - 30, AY + 20], 'AO': [round(cab[0] + 36.9, 1), round(cab[1] + 37.4, 1)],
         'WY0': 3562, 'cable': cab, 'lock0': [cab[0], cab[1] + 3], 'lockRest': [cab[0] + 1, round(AY + 62 * U + 3, 1)], 'aoi': tl('aoi'), 'ryo': tl('ryo')}
    open(os.path.join(HERE, 'rkt.json'), 'w').write(json.dumps(T, separators=(',', ':')))
    print('atlas', AW, AH, len(F), 'frames; rkt.json', len(json.dumps(T)))


if __name__ == '__main__': main()
