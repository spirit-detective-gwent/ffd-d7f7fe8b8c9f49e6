#!/usr/bin/env python3
"""Handmade in-engine portraits of Fujii Kaito (360x480) in the existing painted-bust
style. Starts from cafestu_neutral / cafestu_angry (same framing, lighting and
brushwork: a first-year boy with short messy hair) and:

  * warms only the hair toward the curly medium-brown of art_stu's overworld sprite
    (face, eyes and the black backdrop are left alone)
  * recolors the cream vest to a black school jacket, keeping the original folds
    and key light
  * adds gold gakuran buttons on the wearer's left placket

The white shirt stays; it matches the open jacket over a light shirt on his sprite.
Run from the repo root: python3 tools/portraits/paint_kaito.py
Writes portraits/kaito_neutral.webp and portraits/kaito_angry.webp.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

ROOT = Path(__file__).resolve().parents[2]


def paint(src_path):
    src = Image.open(src_path).convert('RGB')
    a = np.asarray(src).astype(np.float32) / 255.0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    sat = (mx - mn) / (mx + 1e-4)
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    H, W = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    bg = (lum < 0.10) & (sat < 0.18)
    # face + neck only (not the vest straps, which are also warm beige)
    facebox = (xx > 105) & (xx < 255) & (yy > 85) & (yy < 335)
    skin = facebox & (r > 0.45) & (g > 0.28) & (b > 0.18) & (r > b * 1.04) & (sat < 0.72) & ~bg
    eyes = (yy > 175) & (yy < 235) & (xx > 115) & (xx < 250)
    hair = (
        (yy < 280) & (xx > 40) & (xx < 330)
        & (r > 0.08) & (r < 0.55)
        & (g < r * 0.95) & (b < r * 0.88)
        & (sat > 0.18) & (lum > 0.06) & (lum < 0.50)
        & ~skin & ~bg & ~eyes
    )
    # v6568-smooth: near-black pixels inside the hair were skipped by the thresholds and stayed as black squares; the hair is one mass, so fill it
    from scipy import ndimage as ndi
    hair = ndi.binary_fill_holes(ndi.binary_closing(hair, structure=np.ones((3, 3)), iterations=2)) & ~skin & ~eyes & (yy < 280) & (yy > 0)
    hair = hair & ~(bg & ~ndi.binary_fill_holes(hair))
    cream = (
        (yy > 268)
        & (r > 0.35) & (g > 0.28)
        & (r > b * 1.05) & (g > b * 1.00)
        & (sat > 0.08)
        & ~bg & ~skin
    )
    shirt = (yy > 275) & (lum > 0.62) & (sat < 0.20) & (r < b * 1.20)
    vest = cream & ~shirt
    vm = Image.fromarray((vest * 255).astype(np.uint8))
    vm = vm.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    vest = (np.array(vm) > 128) & ~skin & ~shirt & (yy > 268) & ~bg
    # v6568-smooth: the shirt's shaded folds (grey, lum < .62) were being picked up as 'vest' and came out as navy speckle. The shirt is one
    # solid area, so close the bright shirt pixels into a zone and never repaint inside it; then median-clean the mask so no lone pixels remain.
    from scipy import ndimage as ndi
    zone = ndi.binary_fill_holes(ndi.binary_closing(shirt, structure=np.ones((3, 3)), iterations=14)) & (yy > 268)
    zone = ndi.binary_opening(zone, structure=np.ones((3, 3)), iterations=3)
    vest = vest & ~zone
    vest = ndi.median_filter(vest.astype(np.uint8), size=5).astype(bool) & ~skin & ~shirt & (yy > 268) & ~bg & ~zone

    out = a.copy()
    if hair.any():
        k = lum[hair]
        kn = (k - k.min()) / (k.max() - k.min() + 1e-4)
        out[hair] = np.stack([
            np.clip(0.12 + kn * 0.62, 0, 1),
            np.clip(0.07 + kn * 0.40, 0, 1),
            np.clip(0.04 + kn * 0.26, 0, 1),
        ], -1)
    if vest.any():
        k = lum[vest]
        kn = (k - k.min()) / (k.max() - k.min() + 1e-4)
        vc = np.zeros_like(out)
        vc[vest] = np.stack([
            np.clip(0.035 + kn * 0.22, 0, 1),
            np.clip(0.038 + kn * 0.24, 0, 1),
            np.clip(0.050 + kn * 0.28, 0, 1),
        ], -1)
        # the dark neck-opening under the collar: feather it into the shirt instead of a ruler-straight cut
        neck = (xx > 118) & (xx < 252) & (yy > 268) & (yy < 360)
        wsoft = ndi.gaussian_filter(vest.astype(np.float32), 3.0)
        wv = np.where(neck, np.clip(wsoft * 1.35, 0, 1), vest.astype(np.float32))
        wv = np.where(skin | bg, 0, wv)
        # keep the vest body crisp (it borders the shirt with a drawn edge), feather only inside the neck box
        vref = vc.copy(); vref[~vest] = out[~vest]
        out = out * (1 - wv[..., None]) + np.where(vest[..., None], vc, np.broadcast_to(np.array([0.040, 0.043, 0.060], np.float32), out.shape)) * wv[..., None]
    img = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    for (bx, by) in ((268, 360), (274, 400), (278, 440), (280, 470)):
        d.ellipse([bx - 5, by - 5, bx + 5, by + 5], fill=(198, 162, 72), outline=(90, 70, 30))
        d.ellipse([bx - 2, by - 3, bx + 1, by - 0], fill=(230, 210, 140))
    return img


if __name__ == '__main__':
    n = paint(ROOT / 'portraits/cafestu_neutral.webp')
    a = paint(ROOT / 'portraits/cafestu_angry.webp')
    n.save(ROOT / 'portraits/kaito_neutral.webp', quality=88, method=6)
    a.save(ROOT / 'portraits/kaito_angry.webp', quality=88, method=6)
    print('wrote portraits/kaito_neutral.webp and portraits/kaito_angry.webp', n.size)
