#!/usr/bin/env python3
"""FFF_NT (nails-turned): inject tools/nailsturned/nt.js into index.html just before the FFF_LN block (inside the world closure),
and gate FFF_QS's idle Punk posts off on the Nails run (Erik t1296u). Idempotent; works on ch1-int and on the takeover-quest tree.
Usage: python3 tools/nailsturned/apply.py [index.html]"""
import sys, pathlib
here = pathlib.Path(__file__).resolve().parent
idx = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else here.parents[1] / 'index.html'
js = (here / 'nt.js').read_text()
# nails-indoor: the shop interiors section rides inside the same NT closure, just before its ready event
ind = here / 'nt_in.js'
if ind.exists():
    R = "  ev('world:nt:ready');"
    assert js.count(R) == 1, 'NT ready anchor'
    js = js.replace(R, ind.read_text() + R)
B, E = '/* NT_BEGIN */\n', '/* NT_END */\n'
s = idx.read_text()
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
OLD = "exSync(); purgeHeld(); posts(); autoHoldPosts(); postIdle();"
NEW = "exSync(); purgeHeld(); if (root.FFF_NT && FFF_NT.owns && FFF_NT.owns()) FFF_NT.qsSweep(QS); else { posts(); autoHoldPosts(); postIdle(); } /* NT: no idle Punk posts on the Nails run */"
if NEW not in s:
    c = s.count(OLD); assert c == 1, ('QS sweep anchor', c); s = s.replace(OLD, NEW)
# nails-indoor: three small hooks into the existing shop UIs (each guarded, idempotent): the crew tag / the Nails flag
EDITS = [
    # FFF_S2MENUS render: the tag line under the yen (Chiyo, Hase, Ramen, Izakaya, Depot)
    ("(nails ? '<em class=\"s2m-np\">Nails\u2019 price \u00b7 20% off</em>' : '')".replace('\\u2019', '\u2019').replace('\\u00b7', '\u00b7'),
     "(nails ? ((root.FFF_NT && FFF_NT.crewTag && FFF_NT.crewTag(id)) || '<em class=\"s2m-np\">Nails\u2019 price \u00b7 20% off</em>') : '')"),
    # FFF_NQ counterMenu: the label under the line
    ("(o.nails ? '<p class=\"nqnpl\">' + NP + ' \\u00b7 20% off on Nails\\u2019 turf</p>' : '')",
     "(o.nails ? ((root.FFF_NT && FFF_NT.crewLabel && FFF_NT.crewLabel(o)) || ('<p class=\"nqnpl\">' + NP + ' \\u00b7 20% off on Nails\\u2019 turf</p>')) : '')"),
    # SAVE.ntCrew (the per-shop crew pass): load() only copies keys fresh() lists, so list it or a reload drops the passes
    ("shops: {}, ch2: 0 /* v5.2", "shops: {}, ntCrew: {} /* NTI */, ch2: 0 /* v5.2"),
    # Kitsune Udon counter: Nails' price is the crew pass on a turned street
    ("items: UDON_MENU, nails: true, buy:", "items: UDON_MENU, nails: (root.FFF_NT && FFF_NT.nailsFor ? FFF_NT.nailsFor('udon', true) : true), buy:"),
]
for old, new in EDITS:
    if new in s: continue
    c = s.count(old); assert c == 1, ('indoor anchor', old[:50], c); s = s.replace(old, new)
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
