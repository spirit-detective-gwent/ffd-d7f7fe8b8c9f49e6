#!/usr/bin/env python3
"""Gouki PA faces, code-painted from his existing busts (same face, same art):
  gouki_smirk.webp = gouki_calm with the right mouth corner lifted (a cold half-smile) + a faint crease
  gouki_glare.webp = gouki_angry, meaner: brow shadow over the eyes, darker irises in his own brown, pin catchlight (no purple)
usage: paint_faces.py REPO_ROOT [preview_dir]"""
import sys, os, math
from PIL import Image, ImageDraw, ImageFilter, ImageChops
R = sys.argv[1]; PV = sys.argv[2] if len(sys.argv) > 2 else None
P = os.path.join(R, 'portraits')
def smirk():
    im = Image.open(os.path.join(P, 'gouki_calm.webp')).convert('RGBA'); src = im.copy(); px = im.load(); sp = src.load()
    # mouth line ~ x 150..182, y ~190. Lift the right end with a smooth ramp (bilinear sample), keep the left end still.
    x0, x1, y0, y1 = 163, 186, 180, 200
    for x in range(x0, x1 + 1):
        t = (x - x0) / (x1 - x0); d = 4.2 * t * t  # px up at the corner
        for y in range(y0, y1 + 1):
            fy = y + d; iy = int(math.floor(fy)); f = fy - iy
            a = sp[x, min(iy, im.height - 1)]; b = sp[x, min(iy + 1, im.height - 1)]
            w = 1.0 if y < y0 + 3 or y > y1 - 3 else 1.0
            px[x, y] = tuple(int(a[k] * (1 - f) + b[k] * f) for k in range(4))
    # a faint crease at the lifted corner (cel shadow, same tone as the mouth line)
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(ov)
    dr.line([(181.5, 185.5), (184, 183.6), (185.4, 180.8)], fill=(92, 52, 36, 110), width=1)
    ov = ov.filter(ImageFilter.GaussianBlur(0.35)); im = Image.alpha_composite(im, ov)
    return im
def glare():
    """the same angry face, meaner: a hard brow shadow over the eyes, irises pressed darker (his own brown), a pin catchlight.
    No colour is added anywhere: every change is a darken/scale of his own pixels (Erik t1318u: Gouki never has purple eyes)."""
    im = Image.open(os.path.join(P, 'gouki_angry.webp')).convert('RGBA'); px = im.load()
    eyes = [(130, 146, 7.0), (191, 135, 7.0)]
    for (cx, cy, r) in eyes:  # irises: darker, more contrast, same hue
        for y in range(int(cy - r - 2), int(cy + r + 3)):
            for x in range(int(cx - r - 2), int(cx + r + 3)):
                dd = math.hypot(x - cx, (y - cy) * 1.1)
                if dd > r: continue
                p = px[x, y]; lum = (p[0] + p[1] + p[2]) / 3
                if lum > 150 or lum < 8: continue
                k = 0.72 - 0.12 * (1 - dd / r)
                px[x, y] = (int(p[0] * k), int(p[1] * k), int(p[2] * k), p[3])
    # brow shadow: a soft multiply band over the upper lids (dark brown, his skin shadow tone)
    sh = Image.new('L', im.size, 0); dr = ImageDraw.Draw(sh)
    for (cx, cy, r) in eyes: dr.ellipse([cx - r * 2.6, cy - r * 1.9, cx + r * 2.6, cy - r * 0.05], fill=175)
    sh = sh.filter(ImageFilter.GaussianBlur(3.5))
    base = im.convert('RGB'); dark = Image.new('RGB', im.size, (40, 22, 14))
    mul = ImageChops.multiply(base, Image.blend(Image.new('RGB', im.size, (255, 255, 255)), dark, 0.62))
    out = Image.composite(mul, base, sh).convert('RGBA')
    dr2 = ImageDraw.Draw(out)
    for (cx, cy, r) in eyes: dr2.ellipse([cx - 1.2, cy - 2.2, cx + 0.0, cy - 1.0], fill=(236, 228, 218, 140))
    return out
for nm, fn in (('smirk', smirk), ('glare', glare)):
    im = fn(); dst = os.path.join(P, 'gouki_%s.webp' % nm); im.convert('RGB').save(dst, 'WEBP', quality=88, method=6); print('wrote', dst, os.path.getsize(dst))
    if PV: im.crop((90, 100, 250, 240)).resize((640, 560), Image.LANCZOS).save(os.path.join(PV, 'face_%s.png' % nm))
