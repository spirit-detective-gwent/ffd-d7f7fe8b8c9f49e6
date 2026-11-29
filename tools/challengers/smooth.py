"""v6568-smooth: per-frame clean-up pass for the baked challenger sheets (applied by build.py after the overlays).
 * drop stray / detached specks (alpha islands that are tiny and not part of the figure)
 * fill pin-holes (enclosed transparent gaps <= 10 px) from the surrounding colour
Operates per cell on the same grids as the sheets, so loops keep their frame-to-frame registration (no frame is moved or resized)."""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
GRID = {'walk': (8, 4), 'idle': (4, 4), 'map': (1, 1), 'fig': (1, 1)}
def clean_cell(c, hole_max=10, speck_max=30):
    a = np.array(c).astype(np.uint8); al = a[..., 3]
    m = al > 24
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    if n:
        sz = ndi.sum(m, lab, range(1, n + 1)); big = int(np.argmax(sz)) + 1
        dist = ndi.distance_transform_edt(lab != big)
        for i in range(1, n + 1):
            if i == big: continue
            near = dist[lab == i].min() <= 1.5
            if sz[i - 1] < 6 or (sz[i - 1] < speck_max and not near) or (sz[i - 1] < 12 and near):
                a[lab == i] = 0
        m = a[..., 3] > 24
    holes = ndi.binary_fill_holes(m) & ~m
    hl, hn = ndi.label(holes)
    for i in range(1, hn + 1):
        hm = hl == i
        if hm.sum() > hole_max: continue
        ring = ndi.binary_dilation(hm, iterations=2) & m
        if not ring.any(): continue
        # nearest-opaque colour per hole pixel
        idx = ndi.distance_transform_edt(~(m & ring), return_indices=True)[1]
        a[hm, :3] = a[idx[0][hm], idx[1][hm], :3]; a[hm, 3] = 255
    return aa_edges(a)
def aa_edges(a, k=0.11, gate=0.3):
    """Soften hard 0/255 alpha rims (only on cells where more than `gate` of the rim pixels are fully opaque): rim alpha drops with the number of
    transparent neighbours, never grows, so the silhouette keeps its size and no halo is added."""
    al = a[..., 3].astype(np.float32); m = al > 24
    if not m.any(): return a
    edge = m & ~ndi.binary_erosion(m)
    if not edge.any() or ((al >= 232) & edge).sum() / edge.sum() <= gate: return a
    tn = ndi.convolve((~m).astype(np.float32), np.ones((3, 3), np.float32), mode='constant', cval=1.0)
    new = np.where(edge & (al >= 232), np.clip(255 * (1 - k * tn), 90, 255), al)
    a[..., 3] = new.astype(np.uint8); return a
def clean(im, kind):
    cols, rows = GRID[kind]; im = im.convert('RGBA'); cw, ch = im.width // cols, im.height // rows
    out = np.array(im)
    for r in range(rows):
        for c in range(cols):
            out[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw] = clean_cell(out[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw])
    return Image.fromarray(out, 'RGBA')
