# tools/suitsredraw: the Sinister Suits redrawn (branch suits-redraw, off nm-arc-int e4b0582)

## DONE
- suits.js: both Suit looks painted from scratch by code (Flip's 2.5D cel rig, tailored body instead of a flared coat). No generated art.
- bake.html + bake.py: headless bake (free port) -> c2_suitN1_* (look A) / c2_suitN2_* (look B) in the K1/K2 sheet layouts, c2x_act_suitN1/N2, clip_hook / clip_shell (170x192 cells).
- contact.py / zoom.py: review sheets. First bake reviewed in /workspace/suits-redraw/bake1 (zoomed crops: no cut-off, legless or blocky results).

## NEXT (plan, in order; commit after every step)
1. Bake into world/ (./bake.py).
2. apply.py: in the FFF_GANGS block switch GPRE c2_suitK1/K2 -> c2_suitN1/N2 and the two wUrl('c2x_act_suitK1/K2') + warm list; insert ONE marked block
   @@FFF_SUITR_BEGIN..END after `/* FFF_GANGS end */`: register clips suit_hook / suit_shell per look. Idempotent, rerun after merges.
3. Hook clips to Suits only: c_shell/c_bguard/c_bhook/c_kidney are shared with other decks, so wrap ENGINE.newGroup/newBattle and set card.clip on c2_suit / c2_suitg
   sides (look picked from IMG.c2_suit_fig). KNOWN GAP (accepted): reinforcements joining mid-fight are built inside the engine (index.html ~5118, ~5342) and fall back to the plain whoosh.
4. Update tools/yk/gangs/test_no_old_art_gangs.py (NEWBASE, AUDIT, act-file regex) and tools/yk/test_no_old_art.py to accept c2_suitN[12].
5. NOTES + staged commits (specific git add).
6. Stills in /workspace/suits-redraw/shots/: old-vs-new (make EARLY), walk contact sheet, battle idle vs Ryo (adapt flipredraw/ref_battle.py, foe c2_suit), scale check (adapt scene_still.py), Club Kitsune corridor if reachable.
7. Suites from a copy of /workspace/flip-redraw/test3/run.sh with SITE exported to this tree + depot_tree.py; 4x, failures rerun at 1x, 0 console errors.

## Identity / palette check (old K1/K2 -> N1/N2)
Old sheets (tools/yk/gangs/kitsune.py spec): look A "Suit" = crimson-accented double-breasted suit, black shirt, gold tie, fox pin, black punch perm, tinted shades;
look B "Runner" = crimson satin bomber, black collar band/hem, gold fox mask on the back, black tee, black slacks, white sneakers, wine-black hair.
Rendered old A: dark charcoal pinstripe suit, black flat cap, crimson shirt under, shades. New A keeps that (darker charcoal pinstripe, black hat with a dark grey band - no new red band, crimson shirt, gold buttons, shades), only built as a real body (bulkier Heavy-Guard build).
Runner: kept as the same costume (crimson bomber, black rib, gold fox back, black tee/slacks, white sneakers, wine hair) - not a new outfit.
