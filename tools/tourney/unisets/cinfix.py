"""fox-fire charge: the painter must not repaint the flame / its glow (orange-yellow, bright); restore those pixels from the base sheet"""
import glob, numpy as np
from PIL import Image
src = np.asarray(Image.open('ext/ryo_cin.webp').convert('RGBA')).astype(np.float32)
r, g, b, a = [src[..., i] / 255 for i in range(4)]
mx, mn = np.max(src[..., :3], axis=2) / 255, np.min(src[..., :3], axis=2) / 255
sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
hue = np.zeros_like(mx); d = np.maximum(mx - mn, 1e-6)
hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
x = np.arange(src.shape[1]) % 208
fl = (hue > 12) & (hue < 62) & (sat > 0.35) & (mx > 0.55) & (a > 0.02) & (x > 208 * 0.5)[None, :]
fl = np.asarray(Image.fromarray((fl * 255).astype(np.uint8)).filter(__import__('PIL.ImageFilter', fromlist=['x']).MaxFilter(3))) > 0
fl &= (a > 0.02) & (x > 208 * 0.5)[None, :]
for p in glob.glob('baked/of_ryo_*_cin.webp'):
    o = np.asarray(Image.open(p).convert('RGBA')).copy()
    o[fl] = src[fl].astype(np.uint8)
    Image.fromarray(o).save(p, quality=90, method=4); print(p, int(fl.sum()))
