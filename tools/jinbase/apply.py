#!/usr/bin/env python3
"""jin-arc: inject tools/jinbase (jb.js + paint.js + jin.js: Jin's "House Rules" base, his character, fight tiers, amber medallion, bond moment,
Nails debrief 3) as /* JB_BEGIN */.../* JB_END */ right after /* JS_END */, plus Jin's medallion tint in ns.js (amber). Idempotent.
Run tools/jinstreets/apply.py first."""
import pathlib
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'; here = root / 'tools/jinbase'
s = idx.read_text()
PATCHES = [
    ("Jin\\u2019s back room, past the staff door. Take his seal.", "Jin\\u2019s back room, past the staff door. Take his medallion.", 1),
    ("won: 'Take Jin\\u2019s seal.',", "won: 'Take Jin\\u2019s medallion.',", 1),
    ("Jin\\u2019s seal is off the prize-room lock. The strip breathes.", "Jin\\u2019s medallion is off the prize safe. The strip breathes.", 1),
    ("toastS('Journal: take Jin\\u2019s seal off the prize safe.')", "toastS('Journal: take Jin\\u2019s medallion off the prize safe.')", 1),
    ("game: [['mb2_game', 'Three for three. The house pays out.'], ['mb2_game', 'Just this once. Don\\u2019t tell anyone.']]", "game: [['mb2_game', 'Three medallions. The house always collects.'], ['mb2_game', 'Take it. Next time it costs you.']]", 1),
    ("neonLine(g, [[90, 220], [W2 - 90, 220]], '#ffd860', 4);", "box(g, 90, 214, W2 - 180, 16, '#24160c', 0); g.fillStyle = 'rgba(216,176,96,.28)'; g.fillRect(90, 214, W2 - 180, 1); /* jin-arc: dark skirting, not a neon bar under the safe */", 1),
    ("neonLine(x, [[0, H0 - 34], [WD, H0 - 34]], '#ffd860', 5);", "x.fillStyle = '#1c1008'; x.fillRect(0, H0 - 40, WD, 10); x.fillStyle = 'rgba(216,176,96,.22)'; x.fillRect(0, H0 - 40, WD, 1); /* jin-arc: dark skirting behind the fighters, no bright line through Jin */", 2),
    ("lab: 'Seal', loc: 'High Score \\u00b7 Jin\\u2019s seal' }", "lab: 'Medallion', loc: 'High Score \\u00b7 Jin\\u2019s medallion' }", 1),
    ("game: [235, 100, 190], arcade:", "game: [255, 176, 64] /* jin-arc: amber */, arcade:", 1)]
for a, b, n in PATCHES:
    if b in s: continue
    c = s.count(a); assert c == n, (a[:60], c); s = s.replace(a, b)
B, E = '/* JB_BEGIN */\n', '/* JB_END */\n'
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
js = (here / 'jb.js').read_text().replace('  /*@PAINT@*/\n', (here / 'paint.js').read_text()).replace('  /*@JIN@*/\n', (here / 'jin.js').read_text())
assert '/*@' not in js
m = '/* JS_END */\n'; i = s.index(m) + len(m)
s = s[:i] + B + js + ('' if js.endswith('\n') else '\n') + E + s[i:]
idx.write_text(s); print('jb injected', len(js))
