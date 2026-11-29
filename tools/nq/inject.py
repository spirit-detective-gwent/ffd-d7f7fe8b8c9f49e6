#!/usr/bin/env python3
"""inject tools/nq/nq.js into index.html between NQ_BEGIN / NQ_END (re-runnable).

This is the tools source for FFF_NQ, including crewSync. A later inject of NQ,
S2, HA, or anything else must not restore the Normal pre-mark of the second
hotel/wall guard. This script checks that after writing.
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
R = HERE.parents[1]
p = Path(sys.argv[1] if len(sys.argv) > 1 else R / 'index.html')
if not p.is_absolute():
    p = (Path.cwd() / p).resolve()
src = (HERE / 'nq.js').read_text(encoding='utf-8')
if not src.endswith('\n'):
    src += '\n'
h = p.read_text(encoding='utf-8')
A, B = '/* NQ_BEGIN v6560-nails */\n', '/* NQ_END */'
assert h.count(A) == 1 and h.count(B) == 1, 'NQ_BEGIN / NQ_END missing or doubled'
i = h.index(A) + len(A)
j = h.index(B)
h = h[:i] + src + h[j:]
p.write_text(h, encoding='utf-8')
print('ok', 'nq.js', len(src))

sys.path.insert(0, str(HERE))
import check_premark
check_premark.check(p)
import os as _NdpOs
sys.path.insert(0, _NdpOs.path.join(_NdpOs.path.dirname(_NdpOs.path.dirname(_NdpOs.path.abspath(__file__))), 'nodroppop'))
import check_nodroppop as _ndp
_ndp.check(p)
print('ok: enemy drops show no centre +1 pill (v6568-nodroppop)')
print('ok: NQ second-guard pre-mark is absent')
