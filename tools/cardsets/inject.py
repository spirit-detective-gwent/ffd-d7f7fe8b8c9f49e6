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
idx.write_text(s, encoding='utf8')
print('injected FFF_CBSETS', len(mod), 'bytes at', p)
