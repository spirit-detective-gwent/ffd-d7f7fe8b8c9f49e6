#!/usr/bin/env python3
"""FFF_NT (nails-turned): inject tools/nailsturned/nt.js into index.html just before the FFF_LN block (inside the world closure),
and gate FFF_QS's idle Punk posts off on the Nails run (Erik t1296u). Idempotent; works on ch1-int and on the takeover-quest tree.
Usage: python3 tools/nailsturned/apply.py [index.html]"""
import sys, pathlib
here = pathlib.Path(__file__).resolve().parent
idx = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else here.parents[1] / 'index.html'
js = (here / 'nt.js').read_text()
B, E = '/* NT_BEGIN */\n', '/* NT_END */\n'
s = idx.read_text()
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
OLD = "exSync(); purgeHeld(); posts(); autoHoldPosts(); postIdle();"
NEW = "exSync(); purgeHeld(); if (root.FFF_NT && FFF_NT.owns && FFF_NT.owns()) FFF_NT.qsSweep(QS); else { posts(); autoHoldPosts(); postIdle(); } /* NT: no idle Punk posts on the Nails run */"
if NEW not in s:
    c = s.count(OLD); assert c == 1, ('QS sweep anchor', c); s = s.replace(OLD, NEW)
OLD2 = "if (o && !boss && inTown() && !c.c2boss && !c.c2lesson && !c.c2spar && !c.matspar && !c.c2lm && !c.mini"
NEW2 = OLD2 + " && !c.ntPunks /* NT: a turned townsperson's shout calls Nails' Punks to a real fight (Erik t1470u) */"
if NEW2 not in s:
    c = s.count(OLD2); assert c == 1, ('13t own-refuse anchor', c); s = s.replace(OLD2, NEW2)
m = '\n/* FFF_LN: the Coin Laundry on Gym Lane'
assert s.count(m) == 1, 'FFF_LN anchor'
i = s.index(m) + 1
s = s[:i] + B + js + ('\n' if not js.endswith('\n') else '') + E + s[i:]
idx.write_text(s)
print('nails-turned injected', len(js), 'at', i, 'into', idx)
