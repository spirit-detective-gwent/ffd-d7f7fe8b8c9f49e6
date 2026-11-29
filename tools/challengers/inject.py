#!/usr/bin/env python3
"""v6568-challengers: build the CHAL block into index.html (idempotent, after the HH_END marker). Run from the repo root after tools/hh/inject.py.
Also: PT_PAINT cafe_stu -> taniguchi (Haru's own bust), tools/s2/s2arc_fight.js is re-injected by tools/hh/inject.py."""
import json, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]; T = R / 'tools/challengers'
subprocess.check_call([sys.executable, str(T / 'data.py')])
idx = R / 'index.html'; s = idx.read_text(encoding='utf8')
mod = (T / 'chal.js').read_text(encoding='utf8').replace('/*@@DATA@@*/[]', (T / 'chal.json').read_text(encoding='utf8').strip())
B, E = '/* CHAL_BEGIN v6568-challengers */\n', '\n/* CHAL_END */\n'
if B in s:
    i = s.index(B); j = s.index(E, i) + len(E); s = s[:i] + s[j:]
anchor = '\n/* HH_END */\n'; i = s.index(anchor) + len(anchor)
s = s[:i] + B + mod.rstrip('\n') + E + s[i:]
if "cafe_stu:'cafestu'" in s: s = s.replace("cafe_stu:'cafestu'", "cafe_stu:'taniguchi'", 1)
if 'taniguchi_neutral:1' not in s: s = s.replace('PT_HAS = {', 'PT_HAS = {taniguchi_neutral:1,taniguchi_angry:1,tn_jun_neutral:1,tn_jun_angry:1,', 1)
assert s.count(B) == 1
idx.write_text(s, encoding='utf8'); print('injected', len(mod), 'bytes')

from pathlib import Path as _NqP
import sys as _NqSys
_NqSys.path.insert(0, str(_NqP(__file__).resolve().parents[1] / 'nq'))
import check_premark as _nqpm
_nqpm.check(idx)
print('ok: NQ second-guard pre-mark is absent')
import sys as _NdpSys, os as _NdpOs
_NdpSys.path.insert(0, _NdpOs.path.join(_NdpOs.path.dirname(_NdpOs.path.dirname(_NdpOs.path.abspath(__file__))), 'nodroppop'))
import check_nodroppop as _ndp
_ndp.check(idx)
print('ok: enemy drops show no centre +1 pill (v6568-nodroppop)')
