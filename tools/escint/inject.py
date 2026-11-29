#!/usr/bin/env python3
"""inject tools/escint/esc.js into index.html as a trailing script (re-runnable).

Also patches the bindMenus ESCAPE guard, when the pre-_runAt one-liner is still
present, so pointerdown records ST._runAt and a trusted click within 400ms of
that is armed even if pointercancel cleared ST._runPtr.
"""
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
src = open('tools/escint/esc.js', encoding='utf-8').read().rstrip('\n')
h = open(p, encoding='utf-8').read()
OA, OB = '<script id="escint-src">/* @@FFF_ESCINT_BEGIN */\n', '\n/* @@FFF_ESCINT_END */</script>\n'
if OA in h:
    i = h.index(OA); j = h.index(OB, i) + len(OB); h = h[:i] + h[j:]
A, B = '/* @@FFF_ESCINT_BEGIN */\n', '\n/* @@FFF_ESCINT_END */\n'
if A in h:
    i = h.index(A); j = h.index(B, i) + len(B); h = h[:i] + A + src + B + h[j:]
else:
    assert h.count('</body>') == 1, '</body>'
    k = h.index('</body>')
    h = h[:k] + OA + src + OB + h[k:]

OLD = ("$('#btnRun').addEventListener('pointerdown', function (e) { ST._runPtr = e.pointerId; }, true); "
       "$('#btnRun').addEventListener('pointercancel', function () { ST._runPtr = null; }, true); "
       "$('#btnRun').onclick = function (e) { if (e && e.isTrusted && ST._runPtr == null) { ev('escape:ghost'); return; } ST._runPtr = null; tapRun(); };")
NEW = ("$('#btnRun').addEventListener('pointerdown', function (e) { ST._runPtr = e.pointerId; ST._runAt = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); }, true); "
       "$('#btnRun').addEventListener('pointercancel', function () { ST._runPtr = null; }, true); "
       "$('#btnRun').onclick = function (e) { if (e && e.isTrusted && ST._runPtr == null) { var _t = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); if (ST._runAt != null && _t - ST._runAt <= 400) ST._runPtr = 1; else { ev('escape:ghost'); return; } } ST._runPtr = null; tapRun(); };")
if NEW not in h:
    assert h.count(OLD) == 1, 'bindMenus escape guard'
    h = h.replace(OLD, NEW)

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
