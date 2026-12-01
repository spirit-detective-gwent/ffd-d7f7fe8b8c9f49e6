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

- Later direct src edits (not in prodpatch.py): p2_ctl preloads PREP at start + no-recursion guard (stopCur/ev re-entry
  overflowed the stack on a hero switch); P2_PREP never gates (flames draw once loaded, fireAt never throws on unloaded images);
  first-power key = b.n (turn count), not b.turn; Ryo light = r_jab/crack/gcrack/meas or v<=2; strike clock waits on FFF_HELD (game pause).
- t_battle.py: 47 attack cards (Ryo 29, Aoi 18) base vs P2, double/triple combos, finisher KO, idle relax/snap-back, controller
  start/stop, direct checks (power first/repeat, hidden tab mid-strike, game pause hold, tab already hidden). All PASS on the job tree.
  Note: faking document.hidden trips the game's own timer freeze (FFF_FREEZE) -> the test calls FFF_THAW afterwards.
- j25: tools/markers/check_markers.py (copy at fff-testenv/ext/markers/).

- Sound (sfxpatch.py, run once): strikes play the card's board-clip cues (grunt/fire/kick/slash, aligned to first contact) and the
  game's combo flurry; generic hit only when a card has no cues. t_battle checks the clip cues / combo sound are played. (winsound
  on int showed the old grunt/fire cues missing -> this fix.)
## Next
- sun2-int: merge sun2-cleanup + sun2-p2battle --no-ff, bump v6.5.70 / v6570, HANDOFF entry, re-run injectors (byte-identical).
- tests: build_testenv, smoke.sh, run_full on int + live, tools/p2battle/t_battle.py (every card kind), fps during close-ups.

## PIDs
- none
