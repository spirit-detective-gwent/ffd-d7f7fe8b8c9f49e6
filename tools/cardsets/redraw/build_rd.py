#!/usr/bin/env python3
"""Redraw preview (Erik t763u): Ryo + Aoi in CURRENT clothes, new GenerateImage style.
Cut out with the cardsets pipeline (post_yankii.cutout + cel_soften) and fit into each production
key's frame: same canvas, figure height, sole row and centre (cyan sword FX excluded from the fit box)."""
import sys, io
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, (_FFD + '/tools/cardsets'))
from post_yankii import cutout, cel_soften
R = Path('/workspace/fff-testenv/work/redraw'); G = R/'gen'; OFF = R/'off'; OUT = R/'out'; OUT.mkdir(exist_ok=True)
CS = Path(_FFD); FO = Path('/workspace/fff-testenv/work/fffvid/off')
def fig_box(im):
    a = np.array(im.convert('RGBA')).astype(int)
    m = a[:, :, 3] > 40
    cyan = (a[:, :, 2] > a[:, :, 0] + 50) & (a[:, :, 1] > a[:, :, 0] + 30)
    m &= ~cyan
    ys, xs = np.where(m)
    if not len(xs): return im.getbbox()
    return (int(np.percentile(xs, 0.2)), int(np.percentile(ys, 0.1)), int(np.percentile(xs, 99.8)) + 1, int(ys.max()) + 1)
def fit(cut, off, shrink_to_canvas=True):
    ob = fig_box(off); oh = ob[3] - ob[1]
    cb = fig_box(cut)
    sc = oh / (cb[3] - cb[1])
    full = cut.getbbox()
    if shrink_to_canvas and (full[2]-full[0]) * sc > off.width and off.width < 600:
        sc = off.width / (full[2]-full[0])
    c = cut.resize((max(1, round(cut.width*sc)), max(1, round(cut.height*sc))), Image.LANCZOS)
    # anchor: figure bottom on official figure bottom, figure centre on official centre
    cx_new = (cb[0]+cb[2])/2*sc; by_new = cb[3]*sc
    ox = round((ob[0]+ob[2])/2 - cx_new); oy = round(ob[3] - by_new)
    big = Image.new('RGBA', off.size, (0,0,0,0))
    big.alpha_composite(c, (0,0), (max(0,-ox), max(0,-oy))) if False else None
    tmp = Image.new('RGBA', (off.width + 2*c.width, off.height + 2*c.height), (0,0,0,0))
    tmp.alpha_composite(c, (ox + c.width, oy + c.height))
    out = tmp.crop((c.width, c.height, c.width + off.width, c.height + off.height))
    if shrink_to_canvas and off.width < 600:  # small cels: keep inside the canvas
        bb = out.getbbox()
    return out
_cache = {}
def take(name):
    if name not in _cache:
        _cache[name] = cel_soften(cutout(Image.open(G/f'{name}.jpg')), 560)
    return _cache[name]
def tile(path, i, w): return Image.open(path).convert('RGBA').crop((i*w, 0, (i+1)*w, Image.open(path).height))
JOBS = [  # (out name, take, official image)
  ('ryo_plain_fig', 'rd_ryo_idle_v1', FO/'ryo_plain_fig.png'),
  ('ryo_concept_fig', 'rd_ryo_concept_v1', FO/'ryo_concept_fig.png'),
  ('ryo_concept', 'rd_ryo_concept_v1', FO/'ryo_concept.png'),
  ('fff_charge', 'rd_ryo_charge_v1', FO/'fff_charge.png'),
  ('fff_wind', 'rd_ryo_wind_v1', FO/'fff_wind.png'),
  ('fff_swing1', 'rd_ryo_swing1_v1', FO/'fff_swing1.png'),
  ('fff_hay', 'rd_ryo_hay_v1', FO/'fff_hay.png'),
  ('aoi_blade_fig', 'rd_aoi_idle_v1', OFF/'aoi_blade_fig.png'),
  ('aoi_blade', 'rd_aoi_idle_v1', OFF/'aoi_blade.png'),
  ('aoi_blade_fig_hurt', 'rd_aoi_hurt_v1', CS/'roster/aoi_blade_fig_hurt.webp'),
  ('aoi_lightblade', 'rd_aoi_idle_v1', CS/'board/aoi_lightblade.webp'),
]
res = {}
for name, tk, offp in JOBS:
    off = Image.open(offp).convert('RGBA')
    res[name] = fit(take(tk), off); res[name].save(OUT/f'{name}.png'); print(name, off.size, fig_box(off), fig_box(res[name]))
# ryo_back tile 4 (finish)
sheet = Image.open(FO/'ryo_back_sheet.png').convert('RGBA')
t4 = fit(take('rd_ryo_backfinish_v1'), sheet.crop((720, 0, 900, 250)))
sheet.paste((0,0,0,0), (720, 0, 900, 250)); sheet.alpha_composite(t4, (720, 0)); sheet.save(OUT/'ryo_back_sheet.png'); t4.save(OUT/'back_finish.png')
# aoi_slash 8 tiles of 1536x2048
sl = Image.open(CS/'board/aoi_slash.webp').convert('RGBA'); new = Image.new('RGBA', sl.size, (0,0,0,0))
for i in range(8):
    o = sl.crop((i*1536, 0, (i+1)*1536, 2048)); t = fit(take(f'rd_aoi_slash{i}_v1'), o, False)
    new.alpha_composite(t, (i*1536, 0)); print('slash', i, fig_box(o), fig_box(t))
new.save(OUT/'aoi_slash.png')
