#!/usr/bin/env python3
"""v6568-hpcurve: build FFF_HPC into index.html (idempotent). Run from the repo root.
 - tools/hpcurve/hpc.js between /* @@FFF_HPC_BEGIN */ and /* @@FFF_HPC_END */, just before /* C2BG_END */ (inside the world scope)
 - engine: newGroup takes a per-man HP array; dueJoin takes J.hp (the round-3 join-in man)
 - NQ wingPop: the bathhouse wing guards / ambient men are left to FFF_HPC posts (HPC.wingOwn)"""
import sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]
p = R / (sys.argv[1] if len(sys.argv) > 1 else 'index.html')
src = (R / 'tools/hpcurve/hpc.js').read_text(encoding='utf-8').rstrip('\n')
h = p.read_text(encoding='utf-8')
A, B = '/* @@FFF_HPC_BEGIN */\n', '\n/* @@FFF_HPC_END */\n'
if A in h:
    i = h.index(A); j = h.index(B, i) + len(B); h = h[:i] + A + src + B + h[j:]
else:
    k = h.index('/* C2BG_END */\n'); h = h[:k] + A + src + B + h[k:]
PATCH = [
  ("b.grp.forEach(function (s) { s.guard = 0; s.spirit = 0; if (hp) { s.hp = s.max = hp; }",
   "b.grp.forEach(function (s, i) { s.guard = 0; s.spirit = 0; var h = Array.isArray(hp) ? hp[i] : hp; if (h) { s.hp = s.max = h; } /* v6568-hpcurve: per-man HP array */"),
  ("J.done = 1; var s = newSide(J.id); s.guard = 0; s.spirit = 0; s.nm = J.nm || ''; b.grp.push(s);",
   "J.done = 1; var s = newSide(J.id); s.guard = 0; s.spirit = 0; s.nm = J.nm || ''; if (J.hp) { s.hp = s.max = J.hp | 0; } /* v6568-hpcurve */ b.grp.push(s);"),
  ("if (k === 'sentoU') { var tg = !(s.f.nq_u_0 && s.f.nq_u_1); if (tg) {",
   "if (k === 'sentoU') { var tg = !(s.f.nq_u_0 && s.f.nq_u_1); if (tg && !(root.FFF_HPC && root.FFF_HPC.wingOwn('sentoU'))) { /* v6568-hpcurve: solo posts */"),
  ("if (k === 'sentoK' && !(s.f.nq_k_0 && s.f.nq_k_1)) {",
   "if (k === 'sentoK' && !(s.f.nq_k_0 && s.f.nq_k_1) && !(root.FFF_HPC && root.FFF_HPC.wingOwn('sentoK'))) { /* v6568-hpcurve: solo posts */"),
  ("wp0(k); try { if (k === 'sentoU') { [[220, 1112], [2230, 580]]",
   "wp0(k); try { if (k === 'sentoU' && !(root.FFF_HPC && root.FFF_HPC.wingOwn('sentoU'))) { [[220, 1112], [2230, 580]]"),
]
for a, b in PATCH:
    if b in h: continue
    assert h.count(a) == 1, ('anchor', a[:60], h.count(a))
    h = h.replace(a, b, 1)
assert h.count(A) == 1
p.write_text(h, encoding='utf-8'); print('injected', len(src), 'bytes')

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
