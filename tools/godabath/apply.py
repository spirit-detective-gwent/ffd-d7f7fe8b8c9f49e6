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
  # the lore explains him without excusing him (draft section E; Erik: all main bosses are simply bad)
  ("One from the city: \\u201cBOILER CONDEMNED. Close to the public by March.\\u201d</p>'],",
   "One from the city: \\u201cBOILER CONDEMNED. Close to the public by March.\\u201d Under it, the same letter offers a hearing and a repair grant. The form is blank. The hearing date is circled, then crossed out.</p>'],", 1),
  ("The other signature is just a gray stamp. Storage means the crates in the basement. Collection means the Hustlers take the alley’s money.</p>'], ['aoi', 'Collection. That\\u2019s the Hustlers\\u2019 street money.'], ['ryo', 'He sold the men in the dark his basement for a boiler.']] },",
   "The other signature is just a gray stamp. Beside the collection clause, in pencil, in his hand: \\u201cFine.\\u201d</p>'], ['aoi', 'He read it.'], ['ryo', 'And wrote \\u201cfine\\u201d next to the part where his men take the alley\\u2019s money.']] },", 1),
  ("['c2_doorman', 'He’s not a bad man. He’s a tired one.']", "['c2_doorman', 'He signed every page himself. I stood there while he did it.']", 1),
  ("Shop names down the alley, sums beside them. The last column says \\u201cto G.\\u201d</p>'], ['aoi', 'It started as bath fees. Now it\\u2019s protection.']",
   "Shop names down the alley, sums beside them, and a new last column headed \\u201cnot mine anymore.\\u201d Mrs. Ueda\\u2019s sweet shop is at the top.</p>'], ['aoi', 'It started as bath fees. Now it\\u2019s people\\u2019s shops.']", 1),
  ("Somebody keeps writing \\u201cstill holding\\u201d underneath.</p>']",
   "Somebody keeps writing \\u201cstill holding\\u201d underneath. On the last page, in a different hand: \\u201cMan in a hat. Said the water would never go cold.\\u201d Under it, in his: \\u201cTook it.\\u201d</p>']", 1),
  ("['aoi', 'This boiler should be cold. He\\u2019s still running it.'], ['ryo', 'For who? The bath\\u2019s empty.']] },",
   "['aoi', 'He didn\\u2019t win that. He bought it.'], ['ryo', 'Now the door.']] },", 1),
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
