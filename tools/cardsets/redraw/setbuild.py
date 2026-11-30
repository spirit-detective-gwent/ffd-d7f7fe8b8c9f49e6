#!/usr/bin/env python3
"""Build one uniform set's card-battle art from its generated takes, exactly like the default redraw:
  stills  : sets/<set>/gen/<take>.jpg -> cutout + holes(ring) + cel_soften -> fit to the official frame
  clips   : sets/<set>/gens/<clip>_g<k>.jpg -> fitsheets (per-clip median scale, bottom/centre anchor)
  ryo_back: frame 4 = the set's back-finish take; aoi_slash: 8 slash takes into the 1536x2048 tiles
  phone   : Aoi's big board clips also get their small mob sheet (mobfit, live full->mob transform)
Output: sets/<set>/out/cb/cb_<who>_<set>_<base>.png (stills, sheets) and .../cb/mob/<cbid>.png
usage: setbuild.py <set> [stills|clips|all] [clip ...]"""
import sys, json
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
sys.path.insert(0, (_FFD + '/tools/cardsets')); sys.path.insert(0, (_FFD + '/tools/cardsets/redraw'))
from post_yankii import cutout, cel_soften
import fitsheets as F
import mobfit
R = Path('/workspace/fff-testenv/work/redraw'); FO = Path('/workspace/fff-testenv/work/fffvid/off'); OFF = R/'off'; OLD = R/'game_old'
RING = 65
STILLS = [  # (base key, take, official frame, fit mode)
    ('ryo_plain_fig', 'ryo_idle', FO/'ryo_plain_fig.png', 'fig'), ('ryo_plain', 'ryo_idle', OFF/'ryo_plain.png', 'fig'),
    ('ryo_concept_fig', 'ryo_concept', FO/'ryo_concept_fig.png', 'fig'), ('ryo_concept', 'ryo_concept', FO/'ryo_concept.png', 'fig'),
    ('ryo_stand', 'ryo_stand', OFF/'ryo_stand.png', 'fig'),
    ('ryo_concept_fig_hurt', 'ryo_hurt', OLD/'roster/ryo_concept_fig_hurt.webp', 'fig'),
    ('ryo_concept_fig_down', 'ryo_down', OLD/'roster/ryo_concept_fig_down.webp', 'wide'),
    ('ryo_concept_fig_kneel', 'ryo_kneel', OLD/'roster/ryo_concept_fig_kneel.webp', 'fig'),
    ('fff_charge', 'ryo_charge', FO/'fff_charge.png', 'fig'), ('fff_wind', 'ryo_wind', FO/'fff_wind.png', 'fig'),
    ('fff_swing1', 'ryo_swing1', FO/'fff_swing1.png', 'fig'), ('fff_hay', 'ryo_hay', FO/'fff_hay.png', 'fig'),
    ('ryo_act', 'ryo_act', OFF/'ryo_act.png', 'full'),
    ('aoi_blade_fig', 'aoi_idle', OFF/'aoi_blade_fig.png', 'fig'), ('aoi_blade', 'aoi_idle', OFF/'aoi_blade.png', 'fig'),
    ('aoi_lightblade', 'aoi_idle', OLD/'board/aoi_lightblade.webp', 'fig'),
    ('aoi_wind', 'aoi_wind', OFF/'aoi_wind.png', 'full'), ('aoi_wind_combat', 'aoi_wind', OLD/'board/aoi_wind.webp', 'fig'),
    ('aoi_blade_fig_hurt', 'aoi_hurt', OLD/'roster/aoi_blade_fig_hurt.webp', 'fig'),
    ('aoi_blade_fig_down', 'aoi_down', OLD/'roster/aoi_blade_fig_down.webp', 'wide'),
    ('aoi_blade_fig_kneel', 'aoi_kneel', OLD/'roster/aoi_blade_fig_kneel.webp', 'fig'),
]
MOB = ['aoi_rising', 'aoi_kata', 'aoi_counter', 'aoi_flurry', 'aoi_heal', 'aoi_back', 'aoi_slash']
def fit(cut, off, mode='fig'):
    if mode == 'fig': ob, cb = F.fig_box(off), F.fig_box(cut)
    else: ob, cb = off.getbbox(), cut.getbbox()
    full = cut.getbbox()
    if mode == 'fig': sc = min((ob[3]-ob[1])/(cb[3]-cb[1]), off.width*1.0/(full[2]-full[0]))
    elif mode == 'wide': sc = (ob[2]-ob[0])/(cb[2]-cb[0])
    else: sc = min((ob[3]-ob[1])/(cb[3]-cb[1]), (ob[2]-ob[0])/(cb[2]-cb[0]))
    c = cut.resize((max(1, round(cut.width*sc)), max(1, round(cut.height*sc))), Image.LANCZOS)
    ox = round((ob[0]+ob[2])/2 - (cb[0]+cb[2])/2*sc); oy = round(ob[3] - cb[3]*sc)
    tmp = Image.new('RGBA', (off.width+2*c.width, off.height+2*c.height), (0, 0, 0, 0)); tmp.alpha_composite(c, (ox+c.width, oy+c.height))
    return tmp.crop((c.width, c.height, c.width+off.width, c.height+off.height))
_T = {}
def take(d, n):
    if n not in _T:
        src = Image.open(d/'gen'/f'{n}.jpg'); _T[n] = cel_soften(F.holes(cutout(src), src, ring=RING), 560)
    return _T[n]
def stills(S):
    d = R/'sets'/S; o = d/'out'/'cb'; o.mkdir(parents=True, exist_ok=True); done = []
    for base, tk, offp, mode in STILLS:
        if not (d/'gen'/f'{tk}.jpg').exists(): print('  missing take', tk); continue
        who = 'ryo' if base.startswith(('ryo', 'fff')) else 'aoi'
        off = Image.open(offp).convert('RGBA'); t = fit(take(d, tk), off, mode)
        t.save(o/f'cb_{who}_{S}_{base}.png'); done.append(base)
    if (d/'gen'/'ryo_ds.jpg').exists():  # opaque scene card: same size, cel tone
        ds = Image.open(d/'gen'/'ryo_ds.jpg').convert('RGB'); off = Image.open(OFF/'ryo_ds.png')
        sw = off.width / off.height  # centre-crop to the card aspect first
        if ds.width / ds.height > sw: w = round(ds.height * sw); ds = ds.crop(((ds.width - w)//2, 0, (ds.width - w)//2 + w, ds.height))
        ds = ds.resize(off.size, Image.LANCZOS); ds = ImageEnhance.Color(ds).enhance(0.92); ds = Image.blend(ds, ds.filter(ImageFilter.GaussianBlur(0.35)), 0.35)
        ds.convert('RGBA').save(o/f'cb_ryo_{S}_ryo_ds.png'); done.append('ryo_ds')
    if (d/'gen'/'ryo_backfinish.jpg').exists():
        sheet = Image.open(FO/'ryo_back_sheet.png').convert('RGBA')
        t4 = fit(take(d, 'ryo_backfinish'), sheet.crop((720, 0, 900, 250))); t4.save(d/'out'/'back_finish.png'); done.append('back_finish')
    if all((d/'gen'/f'aoi_slash{i}.jpg').exists() for i in range(8)):
        sl = Image.open(OLD/'board/aoi_slash.webp').convert('RGBA'); new = Image.new('RGBA', sl.size, (0, 0, 0, 0))
        for i in range(8):
            t = fit(take(d, f'aoi_slash{i}'), sl.crop((i*1536, 0, (i+1)*1536, 2048))); new.alpha_composite(t, (i*1536, 0))
        new.save(o/f'cb_aoi_{S}_aoi_slash.png'); done.append('aoi_slash')
        (o/'mob').mkdir(exist_ok=True); mobfit.build(new, 'aoi_slash', o/'mob'/f'cb_aoi_{S}_aoi_slash.png')
    print(S, 'stills', len(done), done)
def clips(S, only=None):
    d = R/'sets'/S; o = d/'out'; (o/'cframes').mkdir(parents=True, exist_ok=True); (o/'clips').mkdir(exist_ok=True)
    src = open(F.__file__).read()  # same fitter, pointed at this set's gens/ and out/
    g = dict(F.__dict__); g['__name__'] = 'setfit'
    src = src.replace("R/'gens'", "GENS").replace("if __name__ == '__main__':", "if False:")
    src = src.replace("cut = tone(holes(cutout(src), src))", "cut = tone(holes(cutout(src), src, ring=RING))")
    exec(compile(src, 'setfit', 'exec'), g); g['GENS'] = d/'gens'; g['OUT'] = o; g['RING'] = RING
    if not (o/'back_finish.png').exists(): print('  no back_finish yet (ryo_back f4 keeps official)')
    rep = g['run'](only)
    cb = o/'cb'; cb.mkdir(exist_ok=True); (cb/'mob').mkdir(exist_ok=True)
    for clip in rep:
        who = clip.split('_')[0]; p = o/'clips'/f'{clip}.png'; k = f'cb_{who}_{S}_{clip}'
        im = Image.open(p).convert('RGBA'); im.save(cb/f'{k}.png')
        if clip in MOB: mobfit.build(im, clip, cb/'mob'/f'{k}.png')
    json.dump(rep, open(o/'fit_report.json', 'w'), indent=1)
if __name__ == '__main__':
    S = sys.argv[1]; what = sys.argv[2] if len(sys.argv) > 2 else 'all'; only = sys.argv[3:] or None
    if what in ('stills', 'all'): stills(S)
    if what in ('clips', 'all'): clips(S, only)
