#!/usr/bin/env python3
"""goda-arc: inject tools/godabath/gb.js (Kitsune-no-Yu "Steam Hours" on Nails' route) as /* GB_BEGIN */…/* GB_END */ right after /* GS_END */,
plus one small FFF_HPC hook (steam halves a posted man's sight range). Idempotent. Run tools/godastreets/apply.py first."""
import pathlib
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'; here = root / 'tools/godabath'
s = idx.read_text()
PATCHES = [
  ("return { a: (g ? V.glance.a : v.a) * PI / 180, r: (v.r + (g ? V.glance.r : 0)) * VK, ad:",
   "return { a: (g ? V.glance.a : v.a) * PI / 180, r: (v.r + (g ? V.glance.r : 0)) * VK * (HPC.rMul ? HPC.rMul(f) : 1) /* GB: steam */, ad:", 1),
]
for a, b, n in PATCHES:
    if b in s: continue
    c = s.count(a); assert c == n, (a[:60], c); s = s.replace(a, b)
B, E = '/* GB_BEGIN */\n', '/* GB_END */\n'
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
js = (here / 'gb.js').read_text()
m = '/* GS_END */\n'; i = s.index(m) + len(m)
s = s[:i] + B + js + ('' if js.endswith('\n') else '\n') + E + s[i:]
idx.write_text(s); print('gb injected', len(js))
