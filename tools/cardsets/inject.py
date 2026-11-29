#!/usr/bin/env python3
"""v6568-cardsets: inject FFF_CBSETS into index.html (idempotent). Run from the repo root.

  python3 tools/cardsets/inject.py

Inserts tools/cardsets/cbsets.js after ofApply, inside the main game scope, between
FFF_CBSETS_BEGIN / FFF_CBSETS_END markers. Does not bump FFF_BUILD.
"""
from pathlib import Path

R = Path(__file__).resolve().parents[2]
idx = R / 'index.html'
mod = (R / 'tools/cardsets/cbsets.js').read_text(encoding='utf8')
# baked set clips (tools/cardsets/cbclips.json, written by redraw/wire_set.py) into the CBCLIPS literal
import json as _json, re as _re
_cj = R / 'tools/cardsets/cbclips.json'
_cb = _json.loads(_cj.read_text()) if _cj.exists() else {}
mod = _re.sub(r'/\*CBCLIPS\*/.*?/\*CBCLIPS_END\*/', lambda m: '/*CBCLIPS*/' + _json.dumps(_cb, separators=(',', ':'), sort_keys=True) + '/*CBCLIPS_END*/', mod, flags=_re.S)
s = idx.read_text(encoding='utf8')
B, E = '/* FFF_CBSETS_BEGIN v6568-cardsets */\n', '\n/* FFF_CBSETS_END */\n'
if B in s:
    i = s.index(B)
    j = s.index(E, i) + len(E)
    s = s[:i] + s[j:]
# after the ofApply function (the loadout outfit swap). Keep it in the same scope.
anchor = "function ofApply(ch) { (ch ? [ch] : ['ryo', 'aoi']).forEach(function (w) { var k = ofEq(w);"
if anchor not in s:
    raise SystemExit('ofApply anchor not found')
i = s.index(anchor)
# skip to the end of this function: first "\nfunction " after the body, or the next line after the closing ofApply
# ofApply is one line? Let's find the newline that ends the function start and then the matching function end.
# In this file ofApply is a short function followed by ofThumb / ofBox. Place the block immediately after the ofApply function.
nl = s.index('\n', i)
# If ofApply is a single line, the next line starts the following function.
# Walk until we see a line starting with "function " at the same level after ofApply's closing brace.
j = nl + 1
# include the rest of ofApply if it spans lines
depth = s[i:nl].count('{') - s[i:nl].count('}')
p = nl + 1
while depth > 0 and p < len(s):
    line_end = s.index('\n', p) if '\n' in s[p:] else len(s)
    chunk = s[p:line_end]
    depth += chunk.count('{') - chunk.count('}')
    p = line_end + 1
s = s[:p] + B + mod.rstrip('\n') + E + s[p:]
assert s.count(B) == 1 and s.count(E) == 1

# battle-scope bridge: right after makeFig (same scope as artStyle/poseSheet/figAnim/fffCelIm)
bat = (R / 'tools/cardsets/cbsets_battle.js').read_text(encoding='utf8')
B2, E2 = '/* FFF_CBSETS_BATTLE_BEGIN v6568-cardsets */\n', '\n/* FFF_CBSETS_BATTLE_END */\n'
if B2 in s:
    i = s.index(B2); j = s.index(E2, i) + len(E2); s = s[:i] + s[j:]
i = s.index('function makeFig(canvas, key, dir, ch, flip) {'); j = s.index('\n}\n', i) + 3
s = s[:j] + B2 + bat.rstrip('\n') + E2 + s[j:]
assert s.count(B2) == 1
cel = (R / 'tools/cardsets/cbsets_cel.js').read_text(encoding='utf8')
B3, E3 = '/* FFF_CBSETS_CEL_BEGIN v6568-cardsets */\n', '\n/* FFF_CBSETS_CEL_END */\n'
if B3 in s:
    i = s.index(B3); j = s.index(E3, i) + len(E3); s = s[:i] + s[j:]
i = s.index('function fffCelIm(n) {'); j = s.index('\n}\n', i) + 3
s = s[:j] + B3 + cel.rstrip('\n') + E3 + s[j:]
assert s.count(B3) == 1
idx.write_text(s, encoding='utf8')
print('injected FFF_CBSETS', len(mod), 'bytes at', p)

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
