#!/usr/bin/env python3
"""Full redraw stills: roster poses + card faces. Same pipeline as build_rd (cutout + cel_soften + fit)."""
import sys
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
sys.path.insert(0, (_FFD + '/tools/cardsets')); sys.path.insert(0, _FFD + '/tools/cardsets/redraw')
from post_yankii import cutout, cel_soften
from fitsheets import fig_box, holes
R = Path('/workspace/fff-testenv/work/redraw'); G = R/'gen'; OUT = R/'out'; CS = Path(_FFD)
def take(n):
    src = Image.open(G/f'{n}.jpg'); return cel_soften(holes(cutout(src), src), 560)
def fit(cut, off, mode='fig'):
    if mode == 'fig': ob, cb = fig_box(off), fig_box(cut)
    else: ob, cb = off.getbbox(), cut.getbbox()
    sc = min((ob[3]-ob[1])/(cb[3]-cb[1]), off.width*1.0/(cut.getbbox()[2]-cut.getbbox()[0])) if mode=='fig' else min((ob[3]-ob[1])/(cb[3]-cb[1]), (ob[2]-ob[0])/(cb[2]-cb[0]))
    if mode == 'wide': sc = (ob[2]-ob[0])/(cb[2]-cb[0])
    c = cut.resize((max(1, round(cut.width*sc)), max(1, round(cut.height*sc))), Image.LANCZOS)
    ox = round((ob[0]+ob[2])/2 - (cb[0]+cb[2])/2*sc); oy = round(ob[3] - cb[3]*sc)
    tmp = Image.new('RGBA', (off.width+2*c.width, off.height+2*c.height), (0,0,0,0)); tmp.alpha_composite(c, (ox+c.width, oy+c.height))
    return tmp.crop((c.width, c.height, c.width+off.width, c.height+off.height))
JOBS = [('ryo_concept_fig_hurt', 'rd_ryo_hurt_v1', CS/'roster/ryo_concept_fig_hurt.webp', 'fig'),
        ('ryo_concept_fig_down', 'rd_ryo_down_v1', CS/'roster/ryo_concept_fig_down.webp', 'wide'),
        ('ryo_concept_fig_kneel', 'rd_ryo_kneel_v1', CS/'roster/ryo_concept_fig_kneel.webp', 'fig'),
        ('aoi_blade_fig_down', 'rd_aoi_down_v1', CS/'roster/aoi_blade_fig_down.webp', 'wide'),
        ('aoi_blade_fig_kneel', 'rd_aoi_kneel_v1', CS/'roster/aoi_blade_fig_kneel.webp', 'fig'),
        ('ryo_stand', 'rd_ryo_stand_v1', R/'off/ryo_stand.png', 'fig'),
        ('ryo_plain', 'rd_ryo_plain_v1', R/'off/ryo_plain.png', 'fig'),
        ('aoi_wind', 'rd_aoi_wind_v1', R/'off/aoi_wind.png', 'full'),
        ('ryo_act', 'rd_ryo_act_v1', R/'off/ryo_act.png', 'full')]
for name, tk, offp, mode in JOBS:
    off = Image.open(offp).convert('RGBA'); t = fit(take(tk), off, mode); t.save(OUT/f'{name}.png'); print(name, off.size, off.getbbox(), t.getbbox())
# ryo_ds: opaque scene card -> same size, cel tone
ds = Image.open(G/'rd_ryo_ds_v1.jpg').convert('RGB'); off = Image.open(R/'off/ryo_ds.png')
ds = ds.resize(off.size, Image.LANCZOS); ds = ImageEnhance.Color(ds).enhance(0.92); ds = Image.blend(ds, ds.filter(ImageFilter.GaussianBlur(0.35)), 0.35)
ds.convert('RGBA').save(OUT/'ryo_ds.png'); print('ryo_ds', off.size)
