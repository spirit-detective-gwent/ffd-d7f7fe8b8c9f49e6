#!/usr/bin/env python3
"""casino-arc: inject tools/casino (ca.js + beats.js + paint.js) as /* CA_BEGIN */.../* CA_END */ right after /* JB_END */,
plus narrow string patches (old Nails' Toll off on this route). Idempotent. Run tools/jinstreets/apply.py and tools/jinbase/apply.py first."""
import pathlib
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'; here = root / 'tools/casino'
s = idx.read_text()
PATCHES = [
    ("  function tollLive() { return nailsRun() && rivals3() && !seal('arcade') && briefed(3); }",
     "  function tollLive() { if (root.FFF_CA && root.FFF_CA.on && root.FFF_CA.on()) return false; /* casino-arc: the Toll is replaced by the betrayal */ return nailsRun() && rivals3() && !seal('arcade') && briefed(3); }", 1),
]
for a, b, n in PATCHES:
    if b in s: continue
    c = s.count(a); assert c == n, (a[:70], c); s = s.replace(a, b)
B, E = '/* CA_BEGIN */\n', '/* CA_END */\n'
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
js = (here / 'ca.js').read_text().replace('  /*@BEATS@*/\n', (here / 'paint.js').read_text() + (here / 'beats.js').read_text())
assert '/*@' not in js
m = '/* JB_END */\n'; i = s.index(m) + len(m)
s = s[:i] + B + js + ('' if js.endswith('\n') else '\n') + E + s[i:]
idx.write_text(s); print('ca injected', len(js))
