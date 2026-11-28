#!/usr/bin/env python3
"""Handmade in-engine portraits of Kurosawa 'Rewind' Jun, the semifinal cheater (Ch2 arcade tournament), 360x480, painted over the
c2runner bust (same framing / lighting / brushwork) so he is his OWN face, not Takeru's recolour:
  * dark-red bowl cut -> bleached blond with a darker root
  * red bomber -> VHS violet with a magenta lining, black tee kept
  * the runner's scar is covered by a band-aid; the fox pin becomes a tiny double-triangle REWIND pin
Writes portraits/tn_jun_neutral.webp + tn_jun_angry.webp (the tourney branch's stable keys: PT_PAINT tn_jun -> tn_jun, PT_HAS tn_jun_neutral).
Run from the repo root: python3 tools/challengers/paint_jun.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
ROOT = Path(__file__).resolve().parents[2]

def paint(src_path, cut=138):
    src = Image.open(src_path).convert('RGB'); a = np.asarray(src).astype(np.float32) / 255.0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a.max(-1), a.min(-1); sat = (mx - mn) / (mx + 1e-4); lum = 0.3 * r + 0.59 * g + 0.11 * b
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
    bg = (lum < 0.07) & (sat < 0.3)
    face = (xx > 104) & (xx < 262) & (yy > cut)
    hair = (yy < 215) & (xx > 70) & (xx < 300) & (r > g * 1.3) & (r > b * 1.2) & (lum < 0.42) & (sat > 0.3) & ~bg & ~((xx > 104) & (xx < 262) & (yy > cut + 8))
    jacket = (yy > 232) & (r > g * 1.7) & (r > b * 1.5) & (sat > 0.4) & ~bg & ~((xx > 112) & (xx < 252) & (yy < 300))
    out = a.copy()
    k = lum[hair]; lo, hi = np.percentile(k, 3), np.percentile(k, 97); kn = np.clip((k - lo) / (hi - lo + 1e-4), 0, 1)
    root = np.clip((yy[hair] - 40) / 70.0, 0, 1)   # darker at the crown, brighter toward the fringe
    base = np.stack([0.62 + kn * 0.36, 0.52 + kn * 0.34, 0.22 + kn * 0.30], -1)
    wgt = np.where((xx > 104) & (xx < 262), np.clip((cut + 8 - yy) / 16.0, 0, 1), 1.0)[hair][:, None]
    out[hair] = out[hair] * (1 - wgt) + base * (0.80 + 0.2 * root)[:, None] * wgt
    k = lum[jacket]; kn = np.clip((k - 0.04) / 0.36, 0, 1)
    out[jacket] = np.stack([0.12 + kn * 0.46, 0.08 + kn * 0.22, 0.24 + kn * 0.62], -1)
    img = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).convert('RGBA')
    S = 3; lay = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    # band-aid over the scar (right cheek, viewer's right)
    def tri(cx, cy, w, h, direction, col):
        pts = [(cx + direction * w, cy - h), (cx + direction * w, cy + h), (cx, cy)]; d.polygon([(x * S, y * S) for x, y in pts], fill=col)
    ba = [(212, 172), (246, 160), (252, 176), (218, 188)]
    d.polygon([(x * S, y * S) for x, y in ba], fill=(236, 200, 160, 255), outline=(70, 46, 36, 255)); d.line([(x * S, y * S) for x, y in ba + [ba[0]]], fill=(70, 46, 36, 255), width=2 * S)
    d.polygon([(229 * S, 170 * S), (238 * S, 167 * S), (240 * S, 174 * S), (231 * S, 177 * S)], fill=(210, 164, 128, 255))
    # rewind pin on the collar (replaces the fox pin)
    d.ellipse([222 * S, 276 * S, 256 * S, 310 * S], fill=(20, 16, 28, 255), outline=(200, 200, 215, 255), width=2 * S)
    for ox in (0, 11):
        d.polygon([((246 - ox) * S, 285 * S), ((246 - ox) * S, 301 * S), ((233 - ox) * S, 293 * S)], fill=(120, 255, 200, 255))
    lay = lay.resize((W, H), Image.LANCZOS); img.alpha_composite(lay)
    return img.convert('RGB')

if __name__ == '__main__':
    for mood in ('neutral', 'angry'):
        paint(ROOT / f'portraits/c2runner_{mood}.webp', 124 if mood == 'neutral' else 148).save(ROOT / f'portraits/tn_jun_{mood}.webp', quality=88, method=6)
    print('wrote portraits/tn_jun_neutral.webp, tn_jun_angry.webp')
