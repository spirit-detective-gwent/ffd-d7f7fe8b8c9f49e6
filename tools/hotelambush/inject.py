#!/usr/bin/env python3
"""inject tools/hotelambush/ha.js into index.html right after the FFF_HP module (between markers; re-runnable)."""
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
src = open('tools/hotelambush/ha.js', encoding='utf-8').read().rstrip('\n')
h = open(p, encoding='utf-8').read()
A, B = '/* @@FFF_HA_BEGIN */\n', '\n/* @@FFF_HA_END */\n'
if A in h:
    i = h.index(A); j = h.index(B, i) + len(B); h = h[:i] + A + src + B + h[j:]
else:
    k = h.index('/* @@FFF_HP_END */\n') + len('/* @@FFF_HP_END */\n'); h = h[:k] + A + src + B + h[k:]
open(p, 'w', encoding='utf-8').write(h); print('ok', len(src))

from pathlib import Path as _NqP
import sys as _NqSys
_NqSys.path.insert(0, str(_NqP(__file__).resolve().parents[1] / 'nq'))
import check_premark as _nqpm
_nqpm.check(p)
print('ok: NQ second-guard pre-mark is absent')
import sys as _NdpSys, os as _NdpOs
_NdpSys.path.insert(0, _NdpOs.path.join(_NdpOs.path.dirname(_NdpOs.path.dirname(_NdpOs.path.abspath(__file__))), 'nodroppop'))
import check_nodroppop as _ndp
_ndp.check(p)
print('ok: enemy drops show no centre +1 pill (v6568-nodroppop)')
