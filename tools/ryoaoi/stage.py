#!/usr/bin/env python3
"""stage.py <bakedir> [tree]: copies the baked sheets into world/ (outfit files overwritten in place, the old models are not kept), with the approved
v7 / v4 walk + run sheets for the school uniform taken byte-for-byte from the preview bakes (/workspace/ryo-aoi-preview/v7/bake, v4/bake)."""
import sys, os, shutil, glob
B = sys.argv[1]; T = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
APP = {'ryo_walk': '/workspace/ryo-aoi-preview/v7/bake/ryoN_walk.webp', 'ryo_jog': '/workspace/ryo-aoi-preview/v7/bake/ryoN_run.webp',
       'aoi_walk': '/workspace/ryo-aoi-preview/v4/bake/aoiN_walk.webp', 'aoi_jog': '/workspace/ryo-aoi-preview/v4/bake/aoiN_run.webp'}
n = 0
for f in sorted(glob.glob(os.path.join(B, '*.webp'))):
    k = os.path.basename(f)[:-5]
    if k.endswith('_idle'): continue  # the game has no Ryo / Aoi idle sheet (the stand is walk frame 0)
    src = APP.get(k, f); shutil.copyfile(src, os.path.join(T, 'world', k + '.webp')); n += 1
print('staged', n)
