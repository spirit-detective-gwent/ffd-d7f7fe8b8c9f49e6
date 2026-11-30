#!/usr/bin/env python3
"""inject FFF_P2 (v6.5.70 painted2 Ryo + Aoi battle: standing back-view heroes, board strikes, OTS close-ups) into index.html.
Re-runnable: the bundle (tools/p2battle/src, in ORDER) lives between @@FFF_P2 markers in the battle scope, before FFF_UI is built
(same anchor as FFF_SM). Production sources = the cardanim/ots painted2 prototype copies after tools/p2battle/prodpatch.py."""
import sys, os
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
S = 'tools/p2battle/src/'
ORDER = ['ots_core.js', 'ots_chars.js', 'ots_shots.js', 'p2_fx.js', 'p2_ryo.js', 'p2_boardfig.js', 'p2_engine.js', 'p2_stand.js', 'p2_live.js',
         'p2_aoifig.js', 'p2_aoi_poses.js', 'p2_aoi.js', 'p2_aoi_engine.js', 'p2_aoi_stand.js', 'p2_aoi_live.js', 'p2_ctl.js']
parts = []
for f in ORDER:
    t = open(S + f, encoding='utf-8').read().rstrip('\n')
    parts.append('/* --- p2battle/' + f + ' --- */\n;' + t)
js = '\n'.join(parts)
for bad in ('root.__fig', 'root.__side', 'root.__bev', 'root.__ev', '/* @@FFF_P2_END */'):
    assert bad not in js, ('dev hook left in', bad)
h = open(p, encoding='utf-8').read()
def put(h, A, B, body, anchor, before=True):
    if A in h:
        i = h.index(A); j = h.index(B, i) + len(B); return h[:i] + A + body + B + h[j:]
    assert h.count(anchor) == 1, ('anchor', anchor[:60], h.count(anchor))
    k = h.index(anchor) if before else h.index(anchor) + len(anchor)
    return h[:k] + A + body + B + h[k:]
h = put(h, '/* @@FFF_P2_BEGIN */\n', '\n/* @@FFF_P2_END */\n', js, 'root.FFF_UI = { holdShow: holdShow,')
open(p, 'w', encoding='utf-8').write(h); print('ok', len(js))
