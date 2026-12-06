#!/workspace/pwenv/bin/python3
"""Night Shift: Kenta (delivery kid) and the night-run hire sheets, code-painted from the Dock Hand body (c2_bosoK2: full-body walk / idle / map / fig).
The orange coverall is re-dyed by code (torso = courier jacket, legs = work denim, luminance kept so the folds and outline survive); the hires get a grey-green coverall.
Writes world/ns_kenta_{walk,idle,map,fig}.webp and world/ns_hire_{...}.webp. Idempotent (same output every run)."""
import os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', '..', 'world')
BASE = np.array([224., 96., 8.]); BL = BASE.mean()
LOOKS = {'kenta': dict(top=(46, 150, 158), leg=(54, 74, 122)), 'hire': dict(top=(120, 132, 104), leg=(92, 100, 84))}
def dye(arr, cell_h, look):
    a = arr.astype(np.float32); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    m = (al > 40) & (r > 120) & (r > g + 28) & (g > b * 1.2) & (b < 140)
    H = a.shape[0]; ys = np.arange(H)[:, None] * np.ones((1, a.shape[1]))
    yc = (ys % cell_h) if cell_h else ys
    bb = np.where(al > 40); top = bb[0].min() % cell_h if cell_h else bb[0].min(); bot = (bb[0].max() % cell_h if cell_h else bb[0].max())
    split = top + (bot - top) * 0.52
    lum = np.clip((r + g + b) / 3 / BL, 0.35, 1.5)
    for sel, col in ((yc < split, look['top']), (yc >= split, look['leg'])):
        mm = m & sel
        for c in range(3): a[..., c] = np.where(mm, np.clip(col[c] * lum, 0, 255), a[..., c])
    return a.astype(np.uint8)
SHEETS = ('walk', 'run', 'idle', 'hurt', 'kn', 'map', 'fig', 'fig_hurt', 'fig_down', 'lie')
def run():
    for nm, look in LOOKS.items():
        for sh in SHEETS:
            im = Image.open(os.path.join(W, 'c2_bosoK2_%s.webp' % sh)).convert('RGBA'); arr = np.array(im)
            if sh == 'lie': l2 = dict(look); l2['leg'] = look['top']; out = dye(arr, 0, l2)
            elif arr.shape[0] == 1088 and arr.shape[1] % 208 == 0: # sheets: rows of 272 px; the top/legs split is per row strip
                out = np.array(arr)
                for y0 in range(0, 1088, 272): out[y0:y0 + 272] = dye(arr[y0:y0 + 272], 0, look)
            else: out = dye(arr, 0, look)
            Image.fromarray(out).save(os.path.join(W, 'ns_%s_%s.webp' % (nm, sh)), 'WEBP', quality=92, method=6)
            print('wrote', 'ns_%s_%s.webp' % (nm, sh))
if __name__ == '__main__': run()
