#!/usr/bin/env python3
"""Handmade in-engine portraits of Taniguchi Haru (360x480), painted over the Staff Room first-year's bust (cafestu: same framing, lighting and
brushwork) so he stops sharing the generic cafeteria face:
  * hair pushed to blue-black
  * cream vest -> cafeteria teal (folds + key light kept), gold-thread rib kept as a darker teal
  * a painted white sweatband (teal edge, soft fold shading) across the hairline with the knot tails hanging behind the right ear
  * a faint smudge of tonkatsu sauce on the collar (he works the lunch line)
Run from the repo root: python3 tools/challengers/paint_haru.py   ->  portraits/taniguchi_neutral.webp, taniguchi_angry.webp"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
ROOT = Path(__file__).resolve().parents[2]

def paint(src_path):
    src = Image.open(src_path).convert('RGB')
    a = np.asarray(src).astype(np.float32) / 255.0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1); hue = np.where(mx == r, ((g - b) / (mx - mn + 1e-4)) * 60, 99); sat = (mx - mn) / (mx + 1e-4); lum = 0.3 * r + 0.59 * g + 0.11 * b
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
    bg = (lum < 0.10) & (sat < 0.18)
    facebox = (xx > 105) & (xx < 255) & (yy > 100) & (yy < 335)
    skin = facebox & (r > 0.45) & (g > 0.28) & (b > 0.18) & (r > b * 1.04) & (sat < 0.72) & ~bg
    eyes = (yy > 150) & (yy < 215) & (xx > 110) & (xx < 255)
    hair = (yy < 260) & (xx > 40) & (xx < 330) & (r < 0.5) & (lum < 0.32) & ~skin & ~bg & ~eyes & (yy < 190) | ((yy < 150) & (lum < 0.46) & ~skin & ~bg)
    cream = (yy > 268) & (r > 0.35) & (g > 0.28) & (r > b * 1.16) & (g > b * 1.08) & (sat > 0.15) & (hue > 29) & (hue < 60) & ~bg
    shirt = (yy > 275) & (lum > 0.62) & (sat < 0.20) & (r < b * 1.20)
    vest = cream & ~shirt
    vm = Image.fromarray((vest * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    vest = (np.array(vm) > 128) & ~shirt & (yy > 268) & ~bg & ~((xx > 118) & (xx < 252) & (yy < 372))
    # v6568-smooth: the vest is one solid garment. Never repaint inside the shirt zone, and clean the mask of lone pixels / tiny islands / pin-holes
    from scipy import ndimage as ndi
    zone = ndi.binary_opening(ndi.binary_fill_holes(ndi.binary_closing(shirt, structure=np.ones((3, 3)), iterations=14)) & (yy > 268), structure=np.ones((3, 3)), iterations=3)
    vest = vest & ~zone
    lab, n = ndi.label(vest, structure=np.ones((3, 3)))
    if n:
        sz = ndi.sum(vest, lab, range(1, n + 1)); vest = np.isin(lab, [i + 1 for i in range(n) if sz[i] >= 400])
    vest = ndi.median_filter(vest.astype(np.uint8), size=5).astype(bool) & ~shirt & ~zone & (yy > 268) & ~bg
    hl, hn = ndi.label(ndi.binary_fill_holes(vest) & ~vest)
    for i in range(1, hn + 1):
        if (hl == i).sum() < 80: vest |= hl == i
    out = a.copy()
    if hair.any():
        k = lum[hair]; kn = (k - k.min()) / (k.max() - k.min() + 1e-4)
        out[hair] = np.stack([np.clip(0.04 + kn * 0.19, 0, 1), np.clip(0.04 + kn * 0.18, 0, 1), np.clip(0.05 + kn * 0.20, 0, 1)], -1)
    if vest.any():
        k = lum[vest]; kn = (k - k.min()) / (k.max() - k.min() + 1e-4)
        out[vest] = np.stack([np.clip(0.05 + kn * 0.20, 0, 1), np.clip(0.22 + kn * 0.46, 0, 1), np.clip(0.20 + kn * 0.40, 0, 1)], -1)
    img = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
    # --- painted sweatband (supersampled), following the hairline arc ---
    S = 3; lay = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    def arc(y_off):
        pts = []
        for i in range(0, 41):
            t = i / 40.0; x = 84 + t * 196
            y = 150 - 34 * np.sin(np.pi * t) ** 0.8 + y_off + (6 if t < 0.04 or t > 0.96 else 0)
            pts.append((x * S, y * S))
        return pts
    top, bot = arc(-6), arc(14)
    poly = top + bot[::-1]
    d.polygon(poly, fill=(236, 232, 218, 255))
    # shading: lower half of the band a touch darker, a teal stripe near the lower edge, fold lines
    stripe = arc(10) + arc(13)[::-1]; d.polygon(stripe, fill=(46, 140, 132, 255))
    mid = arc(4) + arc(9)[::-1]; d.polygon(mid, fill=(214, 208, 192, 255))
    d.line(top, fill=(60, 44, 36, 255), width=2 * S); d.line(bot, fill=(60, 44, 36, 255), width=2 * S)
    for fx in (0.28, 0.5, 0.74):
        x = (84 + fx * 196) * S; y0 = (150 - 34 * np.sin(np.pi * fx) ** 0.8 - 6) * S
        d.line([(x, y0 + 2 * S), (x + 3 * S, y0 + 18 * S)], fill=(190, 184, 168, 255), width=S)
    # knot tails behind the right ear
    d.polygon([(278 * S, 140 * S), (310 * S, 150 * S), (322 * S, 196 * S), (304 * S, 190 * S), (298 * S, 160 * S)], fill=(232, 228, 214, 255), outline=(60, 44, 36, 255))
    d.polygon([(282 * S, 146 * S), (300 * S, 176 * S), (292 * S, 214 * S), (276 * S, 192 * S)], fill=(212, 206, 190, 255), outline=(60, 44, 36, 255))
    d.ellipse([268 * S, 134 * S, 292 * S, 158 * S], fill=(46, 140, 132, 255), outline=(60, 44, 36, 255), width=2 * S)
    lay = lay.resize((W, H), Image.LANCZOS)
    img = img.convert('RGBA'); img.alpha_composite(lay); img = img.convert('RGB')
    # sauce smudge on the collar
    sm = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(sm)
    sd.ellipse([236, 296, 252, 306], fill=(120, 54, 24, 150)); sd.ellipse([244, 300, 254, 310], fill=(100, 44, 20, 120))
    sm = sm.filter(ImageFilter.GaussianBlur(1.2)); img = img.convert('RGBA'); img.alpha_composite(sm)
    return img.convert('RGB')

if __name__ == '__main__':
    for mood in ('neutral', 'angry'):
        im = paint(ROOT / f'portraits/cafestu_{mood}.webp'); im.save(ROOT / f'portraits/taniguchi_{mood}.webp', quality=88, method=6)
    print('wrote portraits/taniguchi_neutral.webp, taniguchi_angry.webp')
