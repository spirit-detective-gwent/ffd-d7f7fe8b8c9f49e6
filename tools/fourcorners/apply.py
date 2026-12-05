#!/usr/bin/env python3
"""FFF_FC (four-corners): inject tools/fourcorners/fc.js right after /*CH2BAN_END*/ (outermost over CH2BAN, so its c2sFifth / c2Frame wraps
sit on top), plus small anchored line patches. Idempotent and marker-bounded (/* FC_BEGIN */ ... /* FC_END */; patched lines carry /* FC */).
Touches none of the lines tools/takeover/apply.py (TKQ) or tools/nailsturned/apply.py (NT) patch; both inject before FFF_LN, this one after CH2BAN.
Usage: python3 tools/fourcorners/apply.py [index.html]"""
import sys, pathlib
here = pathlib.Path(__file__).resolve().parent
idx = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else here.parents[1] / 'index.html'
js = (here / 'fc.js').read_text()
B, E = '/* FC_BEGIN */\n', '/* FC_END */\n'
s = idx.read_text()
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
U = '\u2019'
PATCHES = [
  # 1) Genji's older Four Corners line (C2SC.locks, ch1-int line 31551): a hint, not an order (script v4/v5 section 4)
  ("['kurogane', 'Ask around the gangs, or go hunt. Your call.', { mood: 'neutral' }]];",
   "['kurogane', '{slow}If I wanted to know what" + U + "s wrong with a street, I" + U + "d start with whoever runs it.{/slow}', { mood: 'neutral' }], ['kurogane', 'The rest is your call.', { mood: 'neutral' }]]; /* FC */", 1),
  # 2) the three-day wake-up hands its lines to FFF_FC.wake (inserts, the flashback card, the reframe)
  ("scene(null, L, function () { lieOff(); W.dlg = false; lesson('assist'); }); }); }\n  R.threeDays = threeDays;",
   "var fin3 = function () { lieOff(); W.dlg = false; lesson('assist'); }; if (root.FFF_FC && FFF_FC.wake) FFF_FC.wake(L, fin3); else scene(null, L, fin3); }); } /* FC */\n  R.threeDays = threeDays;", 1),
  # 3) sendoff "come back stronger" (script section 3d)
  ("['ryo', '{fast}And I\\u2019m going back for him.{/fast}']", "['ryo', '{fast}And I\\u2019m going back out there. For this town.{/fast}'] /* FC */", 1),
  ("['ryo', '{brisk}I\\u2019ll read him again. This time I\\u2019ll hit back.{/brisk}']", "['ryo', '{brisk}I\\u2019ll read the town first. Then him.{/brisk}'] /* FC */", 1),
  ("balanced: [['ryo', '{slow}Thank you, Genji. For not giving up on me.{/slow}']] }),",
   "balanced: [['ryo', '{slow}Thank you, Genji. For not giving up on me.{/slow}'], ['ryo', '{quiet}And I\\u2019m not walking past anyone again.{/quiet}'] /* FC */] }),", 1),
]
for a, b, n in PATCHES:
    c = s.count(a)
    if c == 0 and b in s: continue
    assert c == n, ('anchor', a[:70], c)
    s = s.replace(a, b)
m = '/*CH2BAN_END*/\n'
assert s.count(m) == 1, 'CH2BAN_END anchor'
i = s.index(m) + len(m)
s = s[:i] + B + js + ('\n' if not js.endswith('\n') else '') + E + s[i:]
idx.write_text(s)
print('four-corners injected', len(js), 'at', i, 'into', idx)
