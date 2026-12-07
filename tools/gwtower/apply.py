#!/usr/bin/env python3
"""gwtower: inject tools/gwtower/gw.js (+ paint.js, the Tower room painters) as /* GW_BEGIN */.../* GW_END */ right after
/* NSHIFT_END */, plus the baked art (tools/gwtower/art/*.webp -> root.GW_ART). Idempotent: a second run is byte-identical.
Run after every other apply.py in the build order (it wraps CH2BAN, FC and the jinroute / nailsturned hooks)."""
import pathlib, base64, json
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'; here = root / 'tools/gwtower'
s = idx.read_text()
PATCHES = [  # (old, new, count) text edits outside the block, applied once
    # CH2BAN towerLoss: Ban now fights at the Tower's lift gate (room 13), not at the street door
    ("D('He hasn\\u2019t moved from the door.')", "D('He hasn\\u2019t moved from the gate.')", 1),
    # P4d: Ch1's Gouki medallion stays out of Ch2 (Ban took Gouki's back off Sota): cut the two lines, Aoi's follow-up no longer names it
    ("  ['kurogane', 'That medallion in your pocket. Gouki’s Medallion. Forged from the dark. The gray coat handed it to him.', { mood: 'neutral' }],\n  ['ryo', 'He dropped it when he finally stayed down.', { mood: 'neutral' }],\n", "", 1),
    ("['aoi', 'And that medallion pays for all of it?', { mood: 'neutral' }]", "['aoi', 'And what does it cost?', { mood: 'neutral' }]", 1),
    # P4d conflict 2: the informant never says the coat "left" them anything; Genji's report follows suit
    ("['informant', 'Left each one something small. Since then, they don\\u2019t lose.'], ['aoi', 'Something small. Like a medallion.']", "['informant', 'Checks on each one. Since then, they don\\u2019t lose.'], ['aoi', 'He gave them something. A medallion.']", 1),
    ("['kurogane', '{slow}Ban.{/slow}{p} Then those medallions came through his hands.']", "['kurogane', '{slow}Ban.{/slow}{p} Then he knows whose hands they came through.']", 1),
]
for a, b, n in PATCHES:
    if (b and b in s) or (not b and a not in s): continue
    c = s.count(a); assert c == n, (a[:60], c); s = s.replace(a, b)
B, E = '/* GW_BEGIN */\n', '/* GW_END */\n'
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
ART = {}
ad = here / 'art'
if ad.exists():
    for f in sorted(ad.glob('*.webp')): ART[f.stem] = 'data:image/webp;base64,' + base64.b64encode(f.read_bytes()).decode()
js = (here / 'gw.js').read_text().replace('  /*@PAINT@*/\n', (here / 'paint.js').read_text())
assert '/*@' not in js
js = 'root.GW_ART = ' + json.dumps(ART, separators=(',', ':')) + ';\n' + js
m = '/* NSHIFT_END */\n'; assert s.count(m) == 1; i = s.index(m) + len(m)
s = s[:i] + B + js + ('' if js.endswith('\n') else '\n') + E + s[i:]
idx.write_text(s); print('gw injected', len(js), 'art', len(ART))
