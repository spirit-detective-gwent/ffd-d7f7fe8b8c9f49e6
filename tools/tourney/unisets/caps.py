"""cap-gear variants: <outfit sheet> + the cap exactly as the base <who>_<sheet>_cap draws it (the pixels where _cap differs from the plain sheet, head band only)"""
import numpy as np, os
from PIL import Image
from jobs_uni import all_sets, CAP, OLD
W = '/workspace/fff-testenv/out/v6568/tourney/world/'
def arr(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.int16)
n = 0
for k, sr, sa, old in all_sets():
    for w in ('ryo', 'aoi'):
        for s in CAP:
            b, c = arr(f'ext/{w}_{s}.webp'), arr(f'ext/{w}_{s}_cap.webp')
            src = W + f'of_{w}_{k}_{s}.webp' if old else f'baked/of_{w}_{k}_{s}.webp'
            o = arr(src)
            d = (np.abs(b - c).max(axis=2) > 18)
            ch = 272; yy = np.arange(b.shape[0]) % ch
            d &= (yy < ch * 0.36)[:, None]
            out = o.copy(); out[d] = c[d]
            # the cap hides whatever the outfit painted on the head outside the plain silhouette (hachimaki tails, pompadour):
            # clear those pixels above the cap's lower edge, cell by cell
            add = (o[..., 3] > 40) & (b[..., 3] < 40) & (c[..., 3] < 40)
            cw = 208 if b.shape[1] % 208 == 0 else b.shape[1]
            for y0 in range(0, b.shape[0], ch):
                for x0 in range(0, b.shape[1], cw):
                    dm = d[y0:y0 + ch, x0:x0 + cw]
                    if not dm.any(): continue
                    yl = np.nonzero(dm.any(axis=1))[0].max() + 2
                    a = add[y0:y0 + yl, x0:x0 + cw]
                    out[y0:y0 + yl, x0:x0 + cw][a] = 0
            Image.fromarray(out.astype(np.uint8)).save(f'baked/of_{w}_{k}_{s}_cap.webp', quality=90, method=4); n += 1
print(n)
