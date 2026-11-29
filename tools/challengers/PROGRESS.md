# v6568-challengers progress (GGD-127)

Done (tip at last update: see git log)
- Art per challenger (own cel sheets walk/idle/map/fig + painted bust): Sota, Rin, Kaito, Haru (own bust `taniguchi`), Glitch (own standing sprite, no shared seat), Yuto (own sheets, already unique), Jun (Ch2, stable keys tn_jun / tn_junY).
- Backstories (internal, also in the codex): tools/challengers/BACKSTORIES.md (generated from data.py).
- Codex "Challengers" tab (locked silhouettes until met, deck style, cheat, record), VS splash (bust + room), own fighter looks.
- Tests: test_challengers.py 30/30, test_portrait_identity.py 212/212, hh_test 118/118, verify_wired PASS.
- test_hhplace: only Haru-in-Silent-Study checks fail; those need the unmerged v6568-hhplace branch (same failures on the v6567-rc base).
Perf vs live done (see final report). hh_test 118/118 on final tip.
Merge notes: Jun binaries conflict with v6568-tourney (take this branch); s2arc_fight.js + HH_CH overlap hhplace/tourney; re-run tools/hh/inject.py then tools/challengers/inject.py after merging.

## Smoothing round (2ca1679)
- build.py now runs smooth.clean on every baked sheet (stray px, pin-holes, hard alpha rims; frame grid untouched). smooth_check.py: 0 issues on all 12 sheets.
- Jun hair rebuilt as a continuous-weight mask (sprite + bust), Kaito/Haru bust shirt-zone and hair specks cleared.
- Tests: hh_test 118/118, test_portrait_identity 212/212, verify_wired PASS.
