#!/usr/bin/env python3
"""Sets 2-8: two 16:9 source sheets stacked into one square edit (halves the generation count).
compose: crop each source sheet to its figure rows, scale to the 1024-wide square, stack -> sets/_src/pairs/<pair>.jpg
         + pairs.json (per row: source, crop y0/y1, scale, x/y offset in the square).
cut <set>: split each generated square (sets/<set>/pairs/<pair>.jpg) back into rows and put every row back at its
         source geometry on a 1280x720 gray sheet -> sets/<set>/gens/<clip>_g<k>.jpg or strips/<strip>.jpg, so the
         usual fitters (equal-column split) see the same layout as a one-sheet edit."""
import sys, json
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, (_FFD + '/tools/cardsets'))
from post_yankii import cutout
R = Path('/workspace/fff-testenv/work/redraw'); S = R/'sets'; SQ = 1024; BG = (200, 202, 208)
PAIRS = {
    'ryo_jab': ['gens/ryo_jab_g0', 'gens/ryo_jab_g1'], 'ryo_haymaker': ['gens/ryo_haymaker_g0', 'gens/ryo_haymaker_g1'],
    'ryo_flamekick': ['gens/ryo_flamekick_g0', 'gens/ryo_flamekick_g1'], 'ryo_headbutt': ['gens/ryo_headbutt_g0', 'gens/ryo_headbutt_g1'],
    'ryo_heal': ['gens/ryo_heal_g0', 'gens/ryo_heal_g1'], 'ryo_barrage': ['gens/ryo_barrage_g0', 'gens/ryo_barrage_g1'],
    'ryo_summon': ['gens/ryo_summon_g0', 'gens/ryo_summon_g1'],
    'ryo_back01': ['gens/ryo_back_g0', 'gens/ryo_back_g1'], 'ryo_back2_taunt': ['gens/ryo_back_g2', 'gens/ryo_taunt_g0'],
    'ryo_strips': ['strips/ryo_s1', 'strips/ryo_s2'],
    'aoi_rising': ['gens/aoi_rising_g0', 'gens/aoi_rising_g1'], 'aoi_kata': ['gens/aoi_kata_g0', 'gens/aoi_kata_g1'],
    'aoi_counter': ['gens/aoi_counter_g0', 'gens/aoi_counter_g1'], 'aoi_flurry': ['gens/aoi_flurry_g0', 'gens/aoi_flurry_g1'],
    'aoi_aura': ['gens/aoi_aura_g0', 'gens/aoi_aura_g1'], 'aoi_read': ['gens/aoi_read_g0', 'gens/aoi_read_g1'],
    'aoi_back01': ['gens/aoi_back_g0', 'gens/aoi_back_g1'], 'aoi_back2_heal': ['gens/aoi_back_g2', 'gens/aoi_heal_g0'],
    'aoi_strips12': ['strips/aoi_s1', 'strips/aoi_s2'], 'aoi_strips3': ['strips/aoi_s3'],
}
BACK = {'ryo_back01', 'aoi_back01'}; MIXED = {'ryo_back2_taunt', 'aoi_back2_heal', 'ryo_strips'}
def src_path(s):
    d, n = s.split('/'); return (R/'gens'/f'{n}.jpg') if d == 'gens' else (S/'_src'/f'{n}.jpg')
def compose():
    lay = {}
    for name, srcs in PAIRS.items():
        can = Image.new('RGB', (SQ, SQ), BG); rows = []; ims = []
        for s in srcs:
            im = Image.open(src_path(s)).convert('RGB'); a = np.array(cutout(im))[:, :, 3] > 0
            ys = np.where(a.any(1))[0]; y0, y1 = max(0, ys.min() - 12), min(im.height, ys.max() + 12); ims.append((s, im, y0, y1))
        sc = min(SQ / ims[0][1].width, (SQ - 24) / sum(y1 - y0 for _, _, y0, y1 in ims))
        y = (SQ - sum(round((y1 - y0) * sc) for _, _, y0, y1 in ims)) // 2
        for s, im, y0, y1 in ims:
            c = im.crop((0, y0, im.width, y1)); c = c.resize((round(c.width * sc), round(c.height * sc)), Image.LANCZOS)
            x = (SQ - c.width) // 2; can.paste(c, (x, y)); rows.append(dict(src=s, y0=int(y0), y1=int(y1), sc=sc, x=x, y=y, h=c.height, W=im.width, H=im.height)); y += c.height
        can.save(S/'_src'/'pairs'/f'{name}.jpg', quality=95); lay[name] = rows; print(name, round(sc, 3), [r['h'] for r in rows])
    json.dump(lay, open(S/'_src'/'pairs'/'pairs.json', 'w'), indent=1)
def cut(set_id):
    lay = json.load(open(S/'_src'/'pairs'/'pairs.json')); d = S/set_id
    for name, rows in lay.items():
        p = d/'pairs'/f'{name}.jpg'
        if not p.exists(): continue
        g = Image.open(p).convert('RGB'); k = g.width / SQ; bg = g.getpixel((3, 3))
        # row boundaries: least-ink row near each layout boundary (figures may drift a little)
        a = np.array(cutout(g))[:, :, 3] > 0; ink = a.sum(1).astype(float); bounds = []
        for r in rows[1:]:
            yb = r['y'] * k; lo, hi = int(yb - 60 * k), int(yb + 60 * k)
            bounds.append(lo + int(np.argmin(ink[lo:hi] + np.abs(np.arange(lo, hi) - yb) * 0.05)))
        edges = [0] + bounds + [g.height]
        for i, r in enumerate(rows):
            band = g.crop((0, edges[i], g.width, edges[i + 1]))
            out = Image.new('RGB', (r['W'], r['H']), bg); s_ = 1 / (r['sc'] * k)
            band = band.resize((round(band.width * s_), round(band.height * s_)), Image.LANCZOS)
            ox = round(-r['x'] / r['sc']); oy = round(r['y0'] + (edges[i] / k - r['y']) / r['sc'])
            out.paste(band, (ox, oy))
            dd, n = r['src'].split('/'); (d/dd).mkdir(parents=True, exist_ok=True); out.save(d/dd/f'{n}.jpg', quality=95)
        print(set_id, name, 'rows', len(rows), edges)
if __name__ == '__main__':
    compose() if sys.argv[1] == 'compose' else cut(sys.argv[2])
