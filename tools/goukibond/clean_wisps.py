"""gouki-bondchoice: portraits/stu_{tanaka,mori,kimura}_clean.webp = the freed (_beaten) bust with the purple background wisps painted out
(code only: purple-hued pixels left/right of the face are pulled to the surrounding dark; the bruise in the face area is kept). Eyes are already brown.
usage: python3 tools/goukibond/clean_wisps.py   (run from the repo root)"""
import colorsys, os
from PIL import Image, ImageFilter
import numpy as np
for n in ('tanaka', 'mori', 'kimura'):
    im = Image.open('portraits/stu_%s_beaten.webp' % n).convert('RGB'); a = np.asarray(im).astype(np.float32) / 255
    mx = a.max(2); mn = a.min(2); d = mx - mn; v = mx
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    purple = (b > g + 0.05) & (r > g) & (s > 0.10) & (v > 0.09) & (b >= r - 0.03)   # violet: blue >= red > green
    H, W = purple.shape; X = np.tile(np.arange(W), (H, 1)) / W
    side = (X < 0.30) | (X > 0.74)
    m = purple & side
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
    m = m * side
    keep = (1 - (m > 0.05)).astype(np.float32)[..., None]            # normalised blur of the pixels that are NOT wisp: the plain dark wall
    def blur(x): return np.stack([np.asarray(Image.fromarray((np.clip(x[..., c], 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))).astype(np.float32) / 255 for c in range(3)], -1)
    num = blur(a * keep); den = blur(np.repeat(keep, 3, 2)) + 1e-4; bg = num / den
    out = a * (1 - m[..., None]) + bg * m[..., None]
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save('portraits/stu_%s_clean.webp' % n, quality=92)
    print(n, 'wisp px', int((m > 0.3).sum()))
