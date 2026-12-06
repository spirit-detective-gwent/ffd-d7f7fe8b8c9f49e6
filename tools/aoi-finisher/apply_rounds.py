#!/usr/bin/env python3
"""v6.5.79 strike-rounds (Erik t1457u): a spotted head-on fight only counts as 'Round 1' (no strike) when it is WON in Ryo's first turn. Idempotent."""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
s = open(P, encoding='utf8').read()
if '/* v6.5.79 strike-rounds' in s: print('already applied'); sys.exit(0)
# 1. battle exit: hand the turn count to the world
old = "ST.story.endAs = ST.b.s[0].ch; }"
new = "ST.story.endAs = ST.b.s[0].ch; ST.story.rounds = ST.b.grp && ST.b.grp.length > 1 ? (ST.b.s[0].turns | 0) : Math.ceil((ST.b.n | 0) / 2); /* v6.5.79 strike-rounds (Erik t1457u): the fight's turn count (the 'Turn N' label) for the spotted-strike rule */ }"
assert s.count(old) == 1; s = s.replace(old, new)
# 2. sprFrontEnd judges Round 1 by turns
old = "function sprFrontEnd(c, ok, noise) { if (!c || !c.sprF) return; c.sprF = 0; if (ok) { ev('world:spr:front:won'); return; }"
new = "function sprFrontEnd(c, ok, noise, st) { if (!c || !c.sprF) return; c.sprF = 0; /* v6.5.79 strike-rounds (Erik t1457u): a plain fight was judged as ONE round (the whole fight), so any win, however long, was free. Round 1 now means Ryo's first turn: a win in turn 1 is free, a win that needs turn 2 or more still costs the strike. root.FFF_SPR_TURNS = false restores the old rule. */ var rd = st && st.rounds | 0; if (ok && rd > 1 && root.FFF_SPR_TURNS !== false) { ev('world:spr:front:slow:' + rd); ok = false; } if (ok) { ev('world:spr:front:won'); return; }"
assert s.count(old) == 1; s = s.replace(old, new)
for fn in ('libNoise', 'artNoise', 'cafNoise', 'raceNoise', 'gkNoise'):
    o = 'sprFrontEnd(c, ok, %s);' % fn
    assert s.count(o) == 1, fn
    s = s.replace(o, 'sprFrontEnd(c, ok, %s, st);' % fn)
open(P, 'w', encoding='utf8').write(s); print('applied')
