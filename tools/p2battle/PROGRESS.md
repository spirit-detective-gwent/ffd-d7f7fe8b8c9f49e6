# sun2-p2battle — painted2 Ryo + Aoi in battle (t1071u)

Branch `sun2-p2battle` off live 111a667, worktree /workspace/sun2/p2battle. No version bump here (bump at sun2-int).

## Done
- src/: copies of /workspace/cardanim/ots {ots_core,ots_chars,ots_shots}.js and painted2 p2_*.js (Ryo + Aoi), then
  prodpatch.py (once): strike promises always resolve (watchdog dur+2 s, hidden tab, fast-forward, draw errors), every unfired
  hit applied at the end, every hero attack card mapped to a shot (multi-hit 2 -> double, 3+ -> triple, lethal -> finA,
  Ryo r_jab/r_crack/r_gcrack/r_meas -> jab, Aoi v<=4 -> slash, other power: first per turn -> single close-up, else board power),
  combos of 4+ cards -> triple with the extra hits applied on the last beat; lives get stop(), sprite hiding scoped to body.p2-live.
- src/p2_ctl.js: starts/stops the matching live per battle + active hero (ev hook + MutationObserver on #game class, no loop);
  kill switch window.FFF_P2_OFF.
- inject.py: one bundle between @@FFF_P2 markers before `root.FFF_UI = { holdShow: holdShow,` (battle scope). Idempotent, syntax OK.

## Next
- sun2-int: merge sun2-cleanup + sun2-p2battle --no-ff, bump v6.5.70 / v6570, HANDOFF entry, re-run injectors (byte-identical).
- tests: build_testenv, smoke.sh, run_full on int + live, tools/p2battle/t_battle.py (every card kind), fps during close-ups.

## PIDs
- none
