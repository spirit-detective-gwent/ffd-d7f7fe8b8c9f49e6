#!/usr/bin/env python3
"""r2-redraw (Erik t1282u): ROUND 2 of a two-wave fight opens with the same free swap (redraw up to 2) as round 1.
Wave 2 is a fresh startMatch (new battle, fresh s.mulled), so it already gets its own allowance; v6.5.30's
FFF_WAVE.pre closed the offer on wave 2. This leaves startMatch's own value (!story.tut) in place instead.
Idempotent. usage: apply.py <tree>"""
import sys, os
p = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '.', 'index.html')
t = open(p, encoding='utf-8').read()
OLD = "      if (w && w.n === 2) { ST.swapOpen = false; if (root.FFF_ESC == null"
NEW = ("      if (w && w.n === 2) { /* r2-redraw (Erik t1282u): ROUND 2 keeps startMatch's opening free swap (its own fresh 2, same UI as round 1); "
       "root.FFF_W2_SWAP = false restores the v6.5.30 no-swap */ if (root.FFF_W2_SWAP === false) ST.swapOpen = false; else if (ST.swapOpen && root.FFF_UI && root.FFF_UI.ev) root.FFF_UI.ev('wave:swap2:open'); if (root.FFF_ESC == null")
H_OLD = "/* ---- 3b / 4. battle-side UI: ROUND 1 / ROUND 2 slams, WAVE chips, Escape 60%, no opening swap on wave 2, BACK AMBUSH +5 tag, S heal strip ---- */"
H_NEW = "/* ---- 3b / 4. battle-side UI: ROUND 1 / ROUND 2 slams, WAVE chips, Escape 60%, opening free swap on wave 2 too (r2-redraw), BACK AMBUSH +5 tag, S heal strip ---- */"
if NEW in t: print('already applied'); sys.exit(0)
assert t.count(OLD) == 1 and t.count(H_OLD) == 1, (t.count(OLD), t.count(H_OLD))
t = t.replace(OLD, NEW, 1).replace(H_OLD, H_NEW, 1)
open(p, 'w', encoding='utf-8').write(t); print('applied')
