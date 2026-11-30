#!/usr/bin/env python3
"""Yankii uniform set (cb_<who>_yankii_<base>): same new-style takes with only the clothes changed
(GenerateImage edit of the current-clothes redraw take + yankii outfit anchor), fitted exactly like the
default keys. Output: out/yk/<cbkey>.png"""
import sys
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
from PIL import Image
sys.path.insert(0, _FFD + '/tools/cardsets/redraw')
exec(open(_FFD + '/tools/cardsets/redraw/stills.py').read().split("JOBS = [")[0])
FO = Path('/workspace/fff-testenv/work/fffvid/off'); OLD = Path('/workspace/fff-testenv/work/redraw/game_old'); YK = OUT/'yk'
J = [('ryo_plain_fig', 'yk_ryo_plain_v1', FO/'ryo_plain_fig.png', 'fig'),
     ('ryo_plain', 'yk_ryo_plain_v1', R/'off/ryo_plain.png', 'fig'),
     ('ryo_concept_fig', 'yk_ryo_concept_v1', FO/'ryo_concept_fig.png', 'fig'),
     ('ryo_concept', 'yk_ryo_concept_v1', FO/'ryo_concept.png', 'fig'),
     ('ryo_stand', 'yk_ryo_stand_v1', R/'off/ryo_stand.png', 'fig'),
     ('ryo_concept_fig_hurt', 'yk_ryo_hurt_v1', OLD/'roster/ryo_concept_fig_hurt.webp', 'fig'),
     ('ryo_concept_fig_down', 'yk_ryo_down_v1', OLD/'roster/ryo_concept_fig_down.webp', 'wide'),
     ('fff_charge', 'yk_ryo_charge_v2', FO/'fff_charge.png', 'fig'),
     ('fff_wind', 'yk_ryo_wind_v1', FO/'fff_wind.png', 'fig'),
     ('fff_swing1', 'yk_ryo_swing1_v1', FO/'fff_swing1.png', 'fig'),
     ('aoi_blade_fig', 'yk_aoi_idle_v1', R/'off/aoi_blade_fig.png', 'fig'),
     ('aoi_blade', 'yk_aoi_idle_v1', R/'off/aoi_blade.png', 'fig'),
     ('aoi_lightblade', 'yk_aoi_idle_v1', OLD/'board/aoi_lightblade.webp', 'fig'),
     ('aoi_wind', 'yk_aoi_wind_v1', R/'off/aoi_wind.png', 'full'),
     ('aoi_blade_fig_hurt', 'yk_aoi_hurt_v1', OLD/'roster/aoi_blade_fig_hurt.webp', 'fig'),
     ('aoi_blade_fig_down', 'yk_aoi_down_v1', OLD/'roster/aoi_blade_fig_down.webp', 'wide'),
     ('ryo_concept_fig_kneel', 'yk_ryo_kneel_v1', OLD/'roster/ryo_concept_fig_kneel.webp', 'fig'),
     ('aoi_blade_fig_kneel', 'yk_aoi_kneel_v1', OLD/'roster/aoi_blade_fig_kneel.webp', 'fig')]
# white/light-gray clothes read as 'background pockets' to holes(); these takes have no FX loops, so skip it
NOHOLES = {'yk_aoi_kneel_v1', 'yk_aoi_idle_v1', 'yk_aoi_hurt_v1', 'yk_aoi_down_v1', 'yk_aoi_wind_v1'}
if __name__ == '__main__':
    only = set(sys.argv[1:])
    for base, tk, offp, mode in J:
        if only and base not in only: continue
        who = 'ryo' if base.startswith(('ryo', 'fff')) else 'aoi'
        off = Image.open(offp).convert('RGBA')
        src = (lambda n: cel_soften(cutout(Image.open(G/f'{n}.jpg')), 560)) if tk in NOHOLES else take
        t = fit(src(tk), off, mode)
        k = f'cb_{who}_yankii_{base}'; t.save(YK/f'{k}.png'); print(k, off.size, off.getbbox(), t.getbbox())
