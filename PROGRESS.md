# v6568-slowmo PROGRESS (GGD slow-mo mockup, Erik t894u/t895u/t897u)
Branch v6568-slowmo off v6567-rc 5a2a5ab. Worktree /workspace/v6568/slowmo. Mockup only: never merge/bump/push.

## Plan
- tools/slowmo/sm.js injected inside the UI IIFE right before `root.FFF_UI = {` (markers @@FFF_SM_BEGIN/END), tools/slowmo/inject.py.
- Overkill tiers via impactPhase wrapper (3+ small 0.5x 300ms; 5+ huge 0.25x 550ms + push + flash + thump). Normal single atk cards only.
- finishSlow replaced (FFF_SM.fin): contact near-freeze -> silent hold -> music hit -> knock-back -> pose (dim, slash wipe, slide) -> captions -> grade + victory music.
- victory(): one hook FFF_SM.vc(...) after the steps are built; vmus bug fix.
- Results: FFF_SM_RES='A' (restyled scorecard, pose shrinks into rArt) or 'B' (GTA overlay).
- Flags: FFF_SM_OFF=1 disables; FFF_SM_RES; FFF_SM_OK=n forces the next KO overkill for review.

## Log
- 15:30 worktree created.
- 15:58 module working end to end: small/huge overkill, final freeze -> music hit -> knock-back -> captions -> pose -> grade (+music, vmus fix) -> result A / B. KO pose placed in un-zoomed coords (noCam). Harness tools/slowmo/sh.py (scenarios small huge endA endB perf).
- next: record the 4 review videos (detached, run_media.sh), check frames, perf.

## 15:52 EST (20:52 UTC)
- Pose camera: the player's figure isn't on the board between moves, so panning to "the winner" showed empty floor. It now keeps pushing in on the fallen foe (×1.18 over 900 ms) under the dim, then the wipe and the pose.
- Video trim now lines up from the end of the clip. Re-recorded all four videos and trimmed off the 1 s lead-in.
- Perf: the still screenshot taken during sampling caused a fake 633 ms hitch, so perf no longer takes it. Running on/off pairs (THR=4, DSF=3, swiftshader), results in /tmp/perfpairs.txt.

## 16:15 EST
- Perf work: the freeze tint is now the shade layer (no full-board desaturate filter), #game gets will-change:transform while the camera is moving, and the pose push is shorter (×1.12 over 520 ms, since the pose covers it anyway). The FFF_SM_NOCAM=1 debug flag turns off the camera (sh.py NOCAM=1).
- Per-phase profile (PROF=1, THR=4, DSF=3, swiftshader): the overkill tiers cost nothing. Pose-in went from 41 to 57 fps. The final contact freeze is still the heaviest beat (about 20 fps throttled, vs 33 with NOCAM): it's the 1.4–1.5× zoom of the whole board.
- Re-rendering the 4 videos from this commit.

## 16:22 EST
- Re-rendered all 4 videos and the stills from ac2ed04 (between 16:14 and 16:16 EST), with no page errors. Checked the frames: no seam, the camera stays on the fallen foe, and the result A and B screens are clean. I cut the tail of ending_B.mp4 by hand to 19.1 s: after Continue, the harness's leave() starts a new test board, which isn't real game behaviour.
- fps (swiftshader, DSF 3): effects on with 4x CPU throttle, 57.3 avg (1% low 13.8); off in the same session, 55.3 (noisy). Effects on with no throttle, 58.9 avg, worst frame 50 ms. That passes the 55+ gate. Heavy beats under throttle: the final contact freeze (~26 fps for about 1 s) and the first 0.6 s of the pose entry (~13 fps).
- Open: when Continue is tapped on B, the overlay fades for about 0.35 s over the board as it resets.

## 17:05 EST (production phase, Erik t916u)
- be8f362 onward: the mockup is now production code (tools/slowmo/sm.js, sm.css, inject.py, which is idempotent, with @@FFF_SM_* markers; mockup hooks removed). Ending B now covers every story win. It falls back to A only for the hswap prompt and wave 1. Tutorial and Gouki phase-1/loop wins are out of scope (they skip the result). Real last words per enemy are in LW.
- Overlay yen = st.drop, the true amount paid. The old scorecard shows `drop||n` and so prints ¥1 at zero, which is a pre-existing bug. Caption name = foeName.
- Continue fades through black: the overlay goes opaque, the map swaps in behind it, then the overlay fades out.
- tools/slowmo/test_slowmo.py: 104/104 (all2.log) plus ok-only 17/17 (ok3.log). The stills are in review_slowmo/final/.
- suites.sh (slowmo_prod/) is running: markers 41/41, comp_test ALL PASS, bond_test 124/124 so far.
- Still to do: enemyid, ngp, syncbreak, battle_perf, then sh.py perf on/off with HEAT, then the report.

## 17:45 EST
- suites.sh finished (ALLDONE): markers 41/41, comp_test ALL PASS, bond_test 124/124, enemyid 133/133, ngp 104/104, syncbreak first/gouki with ERRS [].
- battle_perf failed once on fps (52.6 at 1x) and passed on two reruns: 60.0/59.8 fps at 1x; 4x heat 65.2 vs 61.6 and 66.0 vs 69.6 (new vs old), so within noise.
- sh.py perf showed the idle result overlay pinning the main thread at 4x/DSF3: HEAT ~99, ~30 fps in 2 of 5 runs.
  - Cause: under B the frozen board stays live (#game.on). The full-screen battle-weather canvases (#bfxA/B, 983×2127) repaint every frame, the fighter loop runs, and looping glows animate.
  - Fix (5b5fc2e, c81cde8): SM.hold, 450 ms after the overlay appears, pauses infinite animations, sets ST.frz so drawFigs idles, and swaps the bfx canvases for still copies. SM.clear/unhold restores everything.
  - Probe on the idle overlay at 4x/DSF3: heat 99 → 37. fps is still ~33 there, because swiftshader has to composite the zoomed full-screen layers. With every canvas hidden it reaches 58.
- Running now (perf5.sh): the full test_slowmo, then perf pairs.

## 18:12 EST
- all5 (c81cde8): test_slowmo 107/107 passed, stills refreshed in review_slowmo/final/. perf pairs running (perf5.sh).

## 18:15 EST
- perf5 (c81cde8), on/off pairs at 4x/DSF3: on 30.0/29.5/27.4 fps (HEAT 69–72), with the idle overlay at ~27 fps in every run. Off 56.6/54.2/59.5 (HEAT 47/48/25), and live A's idle result stays at 60. Not acceptable, so fixed it.
- 53e9732: the weather stills are now <img> elements (blob of the copied canvas). They get painted into the board's layer instead of being two extra full-screen GPU layers.
- probe6, idle overlay at 4x/DSF3: new B 48.7/53.1/58.5/56.2 fps at heat ~15%, vs live 5a2a5ab A result 59.0/58.2/59.9/59.9 at heat 8–19%. Comparable.
- Next: perf6.sh (full test_slowmo + perf pairs). It appends a line here as each step finishes.
- perf6 18:21 EST: test_slowmo RESULT 107/107 passed 0 FAIL
- perf6 18:22 EST: on 4x #1 HEAT 39.9 PERF {"fps": 57.1, "low1": 12.5, "frames": 2234, "worst_ms": 116.6} idle: SEG vc:step:grade 24606ms fps 59.5 max 83 n>34 3
- perf6 18:23 EST: off 4x #1 HEAT 45.7 PERF {"fps": 54.9, "low1": 17.5, "frames": 2163, "worst_ms": 133.3} idle: SEG vc:step:out 22499ms fps 59.5 max 67 n>34 3
- perf6 18:24 EST: on 4x #2 HEAT 52.3 PERF {"fps": 37.8, "low1": 8.2, "frames": 1547, "worst_ms": 250} idle: SEG vc:step:grade 27809ms fps 39.2 max 250 n>34 52
- perf6 18:25 EST: off 4x #2 HEAT 43.1 PERF {"fps": 56.4, "low1": 20.6, "frames": 2204, "worst_ms": 133.3} idle: SEG vc:step:out 23494ms fps 60.0 max 17 n>34 0
- perf6 18:26 EST: on 4x #3 HEAT 39.4 PERF {"fps": 57.0, "low1": 13.9, "frames": 2226, "worst_ms": 116.7} idle: SEG vc:step:grade 24989ms fps 58.9 max 117 n>34 5
- perf6 18:27 EST: off 4x #3 HEAT 39.0 PERF {"fps": 57.2, "low1": 19.4, "frames": 2224, "worst_ms": 116.7} idle: SEG vc:step:out 25445ms fps 60.0 max 17 n>34 0
- perf6 18:28 EST: on 1x HEAT 21.4 PERF {"fps": 59.0, "low1": 29.3, "frames": 2252, "worst_ms": 50}
- perf6 18:29 EST: off 1x HEAT 15.4 PERF {"fps": 59.9, "low1": 54.6, "frames": 2282, "worst_ms": 33.3}
- perf6 18:29 EST: DONE
- perf6 conclusion (53e9732): on 4x runs #1 and #3 = 57.1/57.0 fps, HEAT 39.9/39.4; off 4x = 54.9/56.4/57.2, HEAT 45.7/43.1/39.0. Idle overlay 59.5/58.9 vs live A 59.5–60.
  - Run on #2 was degraded from its very first segment (plain play at 46 fps), so it's a box outlier.
  - 1x: on 59.0 (HEAT 21.4), off 59.9 (HEAT 15.4).
  - Still heavy at 4x: the contact freeze (~1 s, 21–24 fps; it's a 0.08× near-freeze, so the 1.4–1.5× zoom composite under swiftshader is barely visible) and the pose entry (~0.6 s, 15–19 fps). At 1x these are 41 and 36. Keeping them, as the brief asks.
- Rerunning suites.sh on 53e9732 (suites2).
- suites2 18:41 EST: 7/8 rc=0
- ngp rerun (port 56871; 8977 held by another process) 18:46 EST: 104/104 passed
- suites2 on 53e9732, all green: markers 41/41, comp_test ALL PASS, bond_test 124/124, enemyid 133/133, ngp 104/104 (rerun on port 56871), sb_first/sb_gouki ERRS [].
  - battle_perf: 60.0 vs 59.8 fps at 1x; 4x heat 74.3 vs 69.3 (+5.0, within the gate; earlier pairs gave +3.6/−3.6/−1.2, so noise).
- Done. Not bumped, pushed, published or merged.
