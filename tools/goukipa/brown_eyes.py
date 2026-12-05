#!/usr/bin/env python3
"""Gouki never has purple eyes (Erik t1318u/t1325u). Finds violet iris pixels in every Gouki battle / overworld sprite and recolours
them to his brown, darkening only (each new pixel's luminance <= the old one; no channel brightened past its old max).
Iris = dark violet pixel with an eye-white pixel AND a skin pixel nearby (so the purple aura wisps are never touched).
Sources: world/celfoe_gouki*.webp, roster/gouki_*.webp, and the embedded "gouki*" data-URI sprites in index.html.
usage: brown_eyes.py REPO_ROOT [--dry] [--crops DIR]   safe to re-run: it only ever touches pixels that are still violet (a re-run may tidy a few lossy-codec edge pixels)."""
import sys, os, re, io, base64
import numpy as np
from PIL import Image
from scipy import ndimage
R = sys.argv[1]; DRY = '--dry' in sys.argv; CROPS = sys.argv[sys.argv.index('--crops') + 1] if '--crops' in sys.argv else None
NOWHITE = {'emb_gouki'}
BROWN = np.array([1.0, 0.70, 0.52])  # his iris hue (gouki_calm), as channel ratios
def fix(im, tag):
    a = np.array(im.convert('RGBA')).astype(np.float32); rgb = a[..., :3]; al = a[..., 3]
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; lum = 0.299 * r + 0.587 * g + 0.114 * b
    # violet = blue and red both well above green (his irises: 674a74, 34144c, 582f63, a983a9); the navy uniform / black hair fail r-g
    vio = (al > 200) & (b > g + 22) & (r > g + 12) & (b >= r - 6) & (b < r + 30) & (lum < 160) & (lum > 10)
    vio |= (al > 200) & (b > r + 10) & (b < r + 30) & (b > g + 6) & (lum < 120) & (lum > 18)  # the desaturated grey-violet of the battle sprites
    white = (al > 200) & (lum > 185) & (np.abs(r - b) < 60) & (np.abs(r - g) < 50)
    skin = (al > 200) & (r > 140) & (r > g + 15) & (g > b + 5) & (b < 170)
    k = max(2, int(round(im.size[0] / 1040 * 14))) if im.size[0] >= 600 and im.size[1] >= 1200 else 3  # single big frame vs sheets
    nearW = ndimage.binary_dilation(white, iterations=k); nearS = ndimage.binary_dilation(skin, iterations=k)
    rr = 2 * k + 1; sf = ndimage.uniform_filter(skin.astype(np.float32), size=2 * rr + 1)  # eyes sit inside the face: mostly skin around them
    nearW2 = nearW if tag not in NOWHITE else np.ones_like(nearW)  # the old painted 'gouki' bust: glowing eyes, no eye white
    m = vio & nearS & (sf >= 0.30) & nearW2
    if m.any():  # then the rest of each iris (lighter lavender glow / greyer rim) right around those seeds
        loose = (al > 200) & (b > g + 10) & (r >= g) & (b < r + 30) & (lum < 160) & (lum > 10)
        m = m | (loose & nearS & nearW2 & ndimage.binary_dilation(m, iterations=max(2, k)))
    if os.environ.get('BE_MASK') == tag: Image.fromarray((m * 255).astype(np.uint8)).save('/workspace/gouki-pa/eyes/mask_' + tag + '.png')
    cnt = int(m.sum())
    if cnt < 4: m[:] = False; cnt = 0  # a stray pixel or two (aura edge / closed-eye lash) is not an iris
    if cnt:
        L = lum[m] * 0.96  # a touch darker, never brighter
        base = BROWN / (0.299 * BROWN[0] + 0.587 * BROWN[1] + 0.114 * BROWN[2])
        new = np.clip(L[:, None] * base[None, :], 0, 255)
        old = rgb[m]; new = np.minimum(new, np.maximum(old.max(axis=1, keepdims=True), 1))
        rgb[m] = new; a[..., :3] = rgb
    if CROPS and cnt:  # contact sheet: every changed blob, before | after, zoomed
        lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=2)); obs = ndimage.find_objects(lab); src = np.array(im.convert('RGBA')); tiles = []
        for sl in obs[:60]:
            cy, cx = (sl[0].start + sl[0].stop) // 2, (sl[1].start + sl[1].stop) // 2; h = max(10, k * 5)
            y0, x0 = max(0, cy - h), max(0, cx - h); bb = (slice(y0, cy + h), slice(x0, cx + h))
            t1 = Image.fromarray(src[bb]); t2 = Image.fromarray(a.astype(np.uint8)[bb]); z = max(1, 64 // t1.size[0])
            T = Image.new('RGBA', (t1.size[0] * 2 * z + 4, t1.size[1] * z), (255, 0, 0, 255)); T.alpha_composite(t1.resize((t1.size[0] * z, t1.size[1] * z), Image.NEAREST), (0, 0)); T.alpha_composite(t2.resize((t2.size[0] * z, t2.size[1] * z), Image.NEAREST), (t1.size[0] * z + 4, 0)); tiles.append(T)
        if tiles:
            cw_ = max(t.size[0] for t in tiles) + 6; ch_ = max(t.size[1] for t in tiles) + 6; cols = 6; S = Image.new('RGBA', (cw_ * cols, ch_ * ((len(tiles) + cols - 1) // cols)), (60, 60, 60, 255))
            for j, t in enumerate(tiles): S.alpha_composite(t, ((j % cols) * cw_, (j // cols) * ch_))
            S.save(os.path.join(CROPS, 'cs_' + tag + '.png'))

        ys, xs = np.where(m); y0, y1, x0, x1 = max(0, ys.min() - 30), ys.max() + 30, max(0, xs.min() - 40), xs.max() + 40
        before = im.convert('RGBA').crop((x0, y0, x1, y1)); after = Image.fromarray(a.astype(np.uint8)).crop((x0, y0, x1, y1))
        s = max(1, int(300 / max(1, before.size[0]))); W = Image.new('RGBA', (before.size[0] * 2 * s + 10, before.size[1] * s), (128, 128, 128, 255))
        W.alpha_composite(before.resize((before.size[0] * s, before.size[1] * s), Image.NEAREST), (0, 0)); W.alpha_composite(after.resize((after.size[0] * s, after.size[1] * s), Image.NEAREST), (before.size[0] * s + 10, 0))
        W.save(os.path.join(CROPS, tag + '.png'))
    return cnt, Image.fromarray(a.astype(np.uint8), 'RGBA')
def enc(im, fmt_q=90):
    bio = io.BytesIO(); im.save(bio, 'WEBP', quality=92, method=6); return bio.getvalue()  # lossy like the originals (lossless would add ~1.2 MB to index.html)
tot = {}
for d, pat in (('world', r'^celfoe_gouki.*\.webp$'), ('roster', r'^gouki_.*\.webp$')):
    for f in sorted(os.listdir(os.path.join(R, d))):
        if not re.match(pat, f): continue
        p = os.path.join(R, d, f); im = Image.open(p); n, out = fix(im, f[:-5])
        tot[d + '/' + f] = n
        if n and not DRY: open(p, 'wb').write(enc(out))
IDX = os.path.join(R, 'index.html'); s = open(IDX, encoding='utf-8').read(); s0 = s
def sub(mo):
    key, data = mo.group(1), mo.group(2)
    im = Image.open(io.BytesIO(base64.b64decode(data))); n, out = fix(im, 'emb_' + key); tot['index.html:' + key] = n
    if not n or DRY: return mo.group(0)
    return '"' + key + '":"data:image/webp;base64,' + base64.b64encode(enc(out)).decode() + '"'
s = re.sub(r'"(gouki[a-z0-9_]*)":"data:image/webp;base64,([A-Za-z0-9+/=]+)"', sub, s)
if s != s0 and not DRY: open(IDX, 'w', encoding='utf-8').write(s)
for k, v in tot.items(): print('%6d  %s' % (v, k))
