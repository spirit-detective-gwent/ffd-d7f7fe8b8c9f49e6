#!/usr/bin/env python3
"""v6568-smooth: clean pass for the uniform-set card-battle art (cbsets/<set>/*.webp), frame by frame on the sheet's own grid so no frame moves:
  * drop 1-4 px stray specks (cut-out leftovers) that sit apart from the figure / FX
  * fill pin-holes (enclosed transparent gaps of a few px) from the surrounding colour
Frames/stills with nothing to clean are not rewritten. The big pc-desk sheets (cells > 700 px) are left as they are (scan-only).
Usage: fix.py [--dry] [set ...]"""
import sys, json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, str(Path(__file__).parent)); import scan
import re
FX = re.compile(r'fff_|_aura|_wind|summon|barrage|flamekick|heal|_blade\.|_slash|kata|rising')
def clean_cell(c):
    a = c.copy(); al = a[..., 3]; m = al > 24
    if not m.any(): return a, 0, 0
    scale = a.shape[0] / 112.0
    if scale > 2.5: return a, 0, 0   # big painted stills carry flame/water FX particles that read as specks: left alone
    sp = max(3, int(0.8 * scale * scale)); hp = max(6, int(10 * scale * scale))
    lab, n = ndi.label(m, structure=np.ones((3, 3))); sz = ndi.sum(m, lab, range(1, n + 1)); big = int(np.argmax(sz)) + 1
    dist = ndi.distance_transform_edt(lab != big) if n > 1 else None
    specks = 0
    for i in range(1, n + 1):
        if i == big or sz[i - 1] > sp: continue
        sel = lab == i; col = a[sel][:, :3].astype(float).mean(0) / 255; mx, mn = col.max(), col.min()
        if mx > 0.6 and (mx - mn) / max(mx, 1e-6) > 0.45: continue   # bright saturated = flame/spark FX, keep
        if dist[sel].min() > 1.5: a[sel] = 0; specks += int(sz[i - 1])
    m = a[..., 3] > 24
    holes = ndi.binary_fill_holes(m) & ~m; hl, hn = ndi.label(holes); filled = 0
    if scale > 2.5: hn = 0   # big soft-edged stills: hair-strand gaps are real, never fill
    for i in range(1, hn + 1):
        hm = hl == i
        if hm.sum() > hp: continue
        ring = ndi.binary_dilation(hm, iterations=2) & ~ndi.binary_dilation(hm, iterations=0) & m & ~hm
        if ring.sum() < 4 or (al[ring] >= 235).mean() < 0.9: continue   # only gaps surrounded by solid pixels
        col = np.median(a[ring][:, :3], axis=0)
        a[hm, :3] = col; a[hm, 3] = 255; filled += int(hm.sum())
    return a, specks, filled
def run(setname, dry=False):
    rep = {}
    for p in sorted((scan.R / 'cbsets' / setname).glob('*.webp')):
        if FX.search(p.name): continue   # FX art: embers / droplets are intentional
        g = scan.geom(p.name); im = Image.open(p)
        info = {}
        if im.mode != 'RGBA': continue
        a = np.array(im)
        frames_h = (a.shape[0] // g['rows']) if g else a.shape[0]
        if frames_h > 700: continue
        sp = fl = 0
        if g is None:
            a2, s, f = clean_cell(a); sp, fl = s, f
        else:
            cw, ch = a.shape[1] // g['cols'], a.shape[0] // g['rows']; a2 = a.copy()
            for i in range(g['n']):
                r, c = divmod(i, g['cols']); box = (slice(r * ch, (r + 1) * ch), slice(c * cw, (c + 1) * cw))
                a2[box], s, f = clean_cell(a[box]); sp += s; fl += f
        if sp or fl:
            rep[p.name] = (sp, fl)
            if not dry: Image.fromarray(a2, 'RGBA').save(p, 'WEBP', quality=95, method=6)
    return rep
if __name__ == '__main__':
    args = [x for x in sys.argv[1:] if not x.startswith('--')]; dry = '--dry' in sys.argv
    tot = {}
    for s in (args or sorted(d.name for d in (scan.R / 'cbsets').iterdir() if d.is_dir())):
        r = run(s, dry); tot[s] = r; print(s, len(r), 'files', 'specks', sum(v[0] for v in r.values()), 'px, holes filled', sum(v[1] for v in r.values()), 'px', flush=True)
    json.dump(tot, open('/workspace/fff-testenv/work/challengers_work/cardsets_fix_report.json', 'w'), indent=0)
