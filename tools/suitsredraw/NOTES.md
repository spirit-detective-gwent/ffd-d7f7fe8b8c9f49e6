# tools/suitsredraw: the Sinister Suits redrawn (branch suits-redraw, off nm-arc-int e4b0582)

## DONE
- suits.js: both Suit looks painted from scratch by code (Flip's 2.5D cel rig, tailored body instead of a flared coat). No generated art.
- bake.html + bake.py: headless bake (free port) -> c2_suitN1_* (look A) / c2_suitN2_* (look B) in the K1/K2 sheet layouts, c2x_act_suitN1/N2, clip_hook / clip_shell (170x192 cells).
- contact.py / zoom.py: review sheets. First bake reviewed in /workspace/suits-redraw/bake1 (zoomed crops: no cut-off, legless or blocky results).

## DONE (continued)
- Steps 1-4 done: baked into world/, apply.py (FFF_SUITR block after FFF_GANGS end; gangs block now points at c2_suitN1/N2 + c2x_act_suitN1/N2), clips suit_hook1/2 + suit_shell1/2
  set on the Suit's own card copies only (ENGINE.newGroup/newBattle wrap), no_old_art_gangs allow-list accepts N sheets.
- Step 6 stills (/workspace/suits-redraw/shots/): old_vs_new.png, scale_check.png (+scale_scene.png: Ryo, Suit, Flip, Runner), battle_idle_vs_ryo.png, battle_poses.png (+ tb/ stills).
  Walk contact sheets: /workspace/suits-redraw/bake1 via contact.py (/tmp/sr*_walk_N*.png regenerate with `python3 contact.py world /workspace/suits-redraw/shots/c`).
- tools: test_battle.py (14/14: both looks, clips on Suit cards only, sheets load, shared card defs untouched, 0 console errors), ref_battle.py, scene_still.py, old_vs_new.py.

## Added scope (Erik, via parent): Black-Suit Bouncer + Club Dealer/Bartender
- Same painter, two more looks in suits.js: `bouncer` (id bouncer: Club Kitsune door, casino back-room bouncer, Lucky 7 guards) and `dealer` (ck_dealer + ck_bartender share the sheets).
- Files: world/bouncerN_* and world/ck_dealerN_* (same layouts as bouncerK_* / ck_dealerK_*); apply.py also switches wire('bouncer','bouncerK'), wire('ck_dealer','ck_dealerK'), wire('ck_bartender','ck_dealerK') to N. No act sheets / clips for them (they never had any).
- Identity kept from the old sprites + portraits (portraits/bouncer_neutral, ckdealer_neutral): Bouncer = wall-built black double-breasted suit, white open-collar shirt, black bar shades, slicked-back black hair, small gold fox lapel pin, bulk 0.75 (wider than the Suits).
  Dealer = shirtsleeves (white), black vest with gold buttons, burgundy bow tie, black armband, gold fox pin, slicked black hair, thin moustache.
  (The kitsune.py spec said crimson shirt for the Bouncer; the old art and the portrait show white, so white was kept.)
- Still: shots/old_vs_new_bouncer_dealer.png.

## KNOWN GAPS (accepted)
- A Suit that joins mid-fight (reinforcements built inside the engine, index.html ~5118 / ~5342) keeps the plain whoosh: no board clip.
- Act-sheet row 3 ("lean") is a hat-tip / hand-through-hair pose, not a wall lean.
- The KO stills in tb/ are taken through the win cutscene and do not show the painted down pose; check fig_down in old_vs_new.png instead.

## NEXT
7. (tests re-run after the bouncer/dealer were added; the first partial run was killed on purpose) Full suite run in /workspace/suits-redraw/test (run.sh, SITE=$T, 4x, load gate 6; logs + summary.txt). Rerun any failure at 1x on this tree; record counts here.
8. After merge with jin-arc / flip-redraw / casino-arc: `python3 tools/suitsredraw/apply.py` (idempotent). casino-arc uses c2_suit only, so nothing to fork.

## Identity / palette check (old K1/K2 -> N1/N2)
Old sheets (tools/yk/gangs/kitsune.py spec): look A "Suit" = crimson-accented double-breasted suit, black shirt, gold tie, fox pin, black punch perm, tinted shades;
look B "Runner" = crimson satin bomber, black collar band/hem, gold fox mask on the back, black tee, black slacks, white sneakers, wine-black hair.
Rendered old A: dark charcoal pinstripe suit, black flat cap, crimson shirt under, shades. New A keeps that (darker charcoal pinstripe, black hat with a dark grey band - no new red band, crimson shirt, gold buttons, shades), only built as a real body (bulkier Heavy-Guard build).
Runner: kept as the same costume (crimson bomber, black rib, gold fox back, black tee/slacks, white sneakers, wine hair) - not a new outfit.

## Test results (interim, Dec 6 2026; /workspace/suits-redraw/test, run.sh, 4x, SITE=$T)
- suit_battle (test_battle.py): 17/17, 0 console errors (both Suit looks, hook/shell clips on Suit cards only, Bouncer battle on the N art, Dealer/Bartender/Bouncer sheet wiring). Log: suit_battle_rerun.log (the first run in the suite hit a test bug, fixed in 3 commits).
- no_old_art: PASS (no new-art sprite resolves to an old sheet), 0 page errors.
- no_old_art_gangs: only 6 findings, all `mb2_depotM_*` 'old/unexpected IMG' (the Masa depot boss, not touched by this branch); every Suit / Bouncer / Dealer entry passes.
- ch2xp_4x, rounds, force, fin: EXIT 0.
- door_1x: Page.reload 30s load timeout while I was running the battle test in parallel (box load): rerun at 1x pending.
- Remaining suites are still running in the background (summary.txt). Failures to be rerun at 1x on this tree.

## Dec 6 2026 follow-up (Erik via parent): Bouncer bulk + Suit fedora
- Bouncer: per-look rig overrides (COL.S: hipY 104, thigh 54, shin 50, torso 74, shDn 15), shX 48 / rT 43 / dT 30 (deep chest), shDrop 12 (sloped traps), neckW 1.9 (bull neck), lw 1.5 (heavy arms and legs, bigger hands), lat 0.13 (elbows out over the lats), hipX 15.5. figK 0.88 shrinks fig/fig_hurt/fig_down/map so the bigger body is not clipped by the fixed cells. Front walk frame bbox now 126 px wide (Suit 86, Dealer 80, old Bouncer 147).
- Suit fedora: the stage-3 refactor switched branches to COL.fam but the suit/runner looks had no fam, so the stage-3 rebake dropped the Suit's pork-pie hat, shades, double-breasted front and oxfords on every sheet. fam added; rebaked; hat checked on walk, run, idle, hurt, kn, act, figs, clips and map.
- Stills: shots/old_vs_new_bouncer_dealer.png, shots/old_vs_new.png (retaken, Suit has the hat again), shots/scale_check_bouncer_dealer.png (+ 4x crop shots/scale_bouncer_dealer.png), 0 console errors.
- Harness: a duplicate run.sh instance had been launched at ~20:56 and was interleaving entries in summary.txt; killed at ~21:17 (its rounds START has no EXIT). depot failed on a missing MD_TREE env in run.sh (harness, not the game); rerun_1x.sh sets it.

## 1x reruns (test/rerun_1x.sh, summary_1x.txt ALL DONE; Dec 6 2026 ~6:35 PM ET, SITE=$T)
- Full 4x run (summary.txt ALL DONE): every suite EXIT 0 except gb_all (4x) and no_old_art_gangs; door_1x + depot rerun for harness reasons.
- suit_battle 17/17, 0 console errors. door_1x 9/9, 0 page/console errors. depot (MD_TREE=$T) played through, errs 0 / console 0. gb_all 118/118.
- no_old_art_gangs: 6 findings, all mb2_depotM_* (Masa depot boss, not touched by this branch; known); every Suit / Bouncer / Dealer entry passes.
- Verdict: no regression from the Suits redraw. Ready for the release merge (nm-arc-int: rerun tools/suitsredraw/apply.py).
