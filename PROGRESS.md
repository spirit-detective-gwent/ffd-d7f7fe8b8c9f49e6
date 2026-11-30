# v6568-studentpics PROGRESS
Branch v6568-studentpics off 5a2a5ab, worktree /workspace/v6568/studentpics. Never bump/push/publish.
Goal: replace flat chibi busts portraits/stu_{tanaka,mori,kimura}_{neutral,angry,beaten}.webp with painted busts in the
standard pipeline (GenerateImage 3:4, existing portraits as style refs + sprite as design ref, LANCZOS 360x480, webp q78 m6).
Wiring (PT_HAS / PT_PAINT tut1-3 -> stu_*) already exists from 7124070; no code change expected.
Scratch: /workspace/v6568/review_studentpics/work (ref/, raw/).
## Log
- 15:40 worktree created; pipeline identified.
- 15:45 9 painted busts generated (GenerateImage 3:4; refs saeki_calm, bully2_neutral/angry, saeki_beaten, masa_beaten + stu_*_fig sprites),
  baked by tools/studentpics/bake.py (raws in /workspace/v6568/review_studentpics/work/raw, kept out of repo). Mori beaten wisps faded in bake.
- 15:50 index.html: PT_FREED + ptSceneMood(): every tut1/2/3 scene line is after the spirit is knocked out ("The purple is gone from
  their eyes"), so scene() shows the _beaten (freed) bust; versus/KO/codex keep the possessed neutral/angry busts. ptPreloadScene warms it.
- 15:52 shoot.py: all 7 student lines (after x3, bond fierce/strategic/balanced) -> stu_*_beaten, names right, 0 page errors. Before = old chibi neutral.
- 15:55 tests: check_premark ok, check_v67 ok, check_turn ok, test_portrait_identity 217/217, verify_wired PASS.
- fps Front Gate (6 s windows): branch idle 59.8/60.1, dialog 60.2/60.1 (rerun 60.1/60.1, 60.1/59.9); live idle 60.1/59.9, dialog 60.1/60.1.
- Previews: /workspace/v6568/review_studentpics/sheet_studentpics.png, dialogue/*.png
- 16:00 test_enemyid (opening students' models/names/codex) 133/133 PASS. Done; not bumped, not pushed.

# v6568-nursecart PROGRESS (Erik t903u/t904u: Ch1 nurse lesson, walk to the cart before the first wrap)
Branch v6568-nursecart off 5a2a5ab (live v6.5.67). Worktree /workspace/v6568/nursecart. Never bump/push.

## Log
- 15:45 worktree created. Flow found: cabinet tag -> wkitBegin reach anim -> wkitFinish -> wkitGrantNurse -> n9Cabinet -> v630DressFetch
  (HS override ~L63862: +1 gauze/tape, nurse band anim + Ryo 'bandage' act + 2-line scene -> hsStation('dress',{lesson:true})). Ryo never moves to the cart (HS_CART spot at 335,322 face 3).
- 15:50 ncCartWalk in the HS v630DressFetch override (@@FFF_NC_BEGIN/END, tools/nursecart/inject.py): grab (+1/+1, state 'cine') -> W.cut+W.dlg lock,
  letterbox, findPath walk at 150 px/s to beside the cart's left end (HS_CART.at + [-40,4]), facing right, small camera drift (W.pan, max 22 px)
  -> set-down poses (wkitryo_right open/reach/stand) + 'place' sfx + handmade gauze/tape prop on the cart top -> unlock -> the unchanged
  nurse band anim + Ryo bandage act + 2 scene lines -> hsStation lesson. 6 s watchdog; bail at once on scene reset / room change (lock + dlg released,
  state 'cine' -> cart Craft tag resumes). FFF_NC_OFF=1 = old start. No new loops (W.cutRun / W.pan in the world frame).
- 15:55 tools/nursecart/test_nc.py 19/19 PASS. Guards: check_markers (v6567/tests) TOTAL PASS 0 fails, check_premark ok, check_turn ok, check_v67 ok.
- 15:58 video: tools/nursecart/record.py -> /workspace/v6568/review_nursecart/nurse_cart.mp4 (390x844, 30fps, 22 s) + still1..4; frames checked.
- 16:00 fps (perf_nc.py): 1x idle 59.6-60, walk/set-down/scene 58.9-60.1; 4x CPU 58.2-60. Suite runner tools/nursecart/run_suite.sh (logs review_nursecart/logs).
  test_cab 24/25 on branch (pill banner timing, ran under recording load) vs base 25/25 -> rerun; healstyle 38/40 (Ch2 Hase stock) -> base check running.
- 16:10 suite (run_suite.sh, logs review_nursecart/logs): test_nc 19/19, test_supply 41/41, dressing_mg PASS, nurse test_name PASS, healcircle PASS,
  test_rooms 22/22, ngp 104/104. healstyle 38/40 = same 2 Ch2 Hase-stock fails on base 5a2a5ab (pre-existing, unrelated).
  test_cab: 24/25 at first - its synthetic lesson step cleared the scene mid-walk, so an earlier new-quest banner showed late and covered the pill check.
  Fixed the test (waits for the cart walk to land, like a player) -> 25/25. Base 25/25. Guards all ok.

# v6568-nodroppop PROGRESS
- 15:55 worktree made off 5a2a5ab. Found: center '+1 Gauze/Tape' pill = matPopShow (#wmatpop), fed by koQuietMats(why) from healDrops ('foe','mini') and cabTake ('cabinet'). Top-right HUD = matFlo/#wmats chips via phMatAdd wrapper (keep). Pill code is hand-written in index.html (no tools/* inject source found).
- 16:10 fix 6a69c91 (koQuietMats skips pill for why foe/mini via KO_DROP_NOPOP), guard 1fb7d28 (tools/nodroppop/check_nodroppop.py hooked after check_premark in all injects + nq). test_nodroppop 14/14 (before tree 6/14). premark/turn/v67/nodroppop guards OK, markers 41 PASS 0 FAIL. Browser suite detached: /workspace/v6568/nodroppop_logs/run.sh (pid in run.pid): test_supply, test_cab, test_healstyle, test_nodroppop.
- 16:35 Browser suite on 1fb7d28: test_nodroppop 14/14, test_supply 40/40 (popup section rewritten for no-pill), test_cab 24/25, test_healstyle 38/40. The 1 cab + 2 healstyle FAILs are identical on untouched 5a2a5ab (pre-existing, not this change): cab "pills held while QUEST COMPLETE banner is up" (2,2); healstyle Hase still lists medical stock after the lesson. Guards OK, markers 41/0. Stills in /workspace/v6568/review_nodroppop/. No bump/push.

# wt_elev — Kitsune Hotel elevator: walk in, doors close on them, rest meter in the dark, walk out (Erik t877u)
Branch v6567-elev from v6567-rc 0bbca87. Port: free (h.py picks one). Never push. No bump.

## 2026-11-29 11:52 EST — start
- Old flow (review mp4): they walk into the car but stay drawn OVER the closed doors (sprite z = 100+y = 326 > door z 232); rest meter runs after the ride over the visible hallway.
- Plan (tools/hotelroom/hr.js only): door overlay z 350 (above feet y<250 inside the car, below anyone outside); upper floor starts with doors closed and them inside; FFF_S2P6.doRest('kh') runs under the black with #wrest lifted above #hrfade; then arrival chime, fade in, doors open, step out, doors close, post line. Skip = go dark, rest, then outside.

## 2026-11-29 12:10 EST — steering: NEXT build only (no merge into wt / v6567-rc, no queue touch). Load gate 4.
- 93a6ed8 + WIP: door layer z = 100+LIFT_Y+LIFT_H+20 (350) so the shut doors hide them in the car; upper floor fades up with doors shut, doors open, they step out, doors close, post line; FFF_S2P6.doRest('kh') runs under the black (#hrfade now lives in #world — #app is position:fixed, its own stacking context — and #wrest is lifted to z91 for the rest). Skip = black, rest, outside the doors.
- Found a real game bug also present in v6567-rc: liftDesk re-anchored the desk Talk tag to the clerk sprite behind the counter (ax/ay 640,268, R 84, obj null), so a trusted tap on her bubble from the Talk spot (640,400) said "Move closer" and never opened the offer. That is why hotelroom "offer" failed on rc. Fix here: use point stays at the spot's 'at' (640,400) + walkUp. Only A/E worked before.
- Test updated for the new flow (doors hide them, meter while black, rest before arrival chime, upper doors open with them inside, cut never drops, floor taps start no walk, skip rests in dark, far bubble tap walks up). Rerun in flight.

## 2026-11-29 12:29 EST — test 44/45 (rested case was a test setup hole, fixed); perf done
- hotelroom test on wt_elev: all ride / dark-rest / skip / release / lines checks PASS; only "Rent disabled when rested" failed because the test never created SAVE.chars[partner] (fixed, rerun in flight). Also: dialog taps retry through the arm window; tap_desk waits 500 ms.
- perf (4x CPU, dpr 3, 3 interleaved runs vs live v6566 /workspace/v6567/live, load ~3-4 from the v6567 queue): lobby 58.5 fps (live 57.5), heat -4.7; ride 56.8 fps (live 58.8), heat +4.8; upper hall 60.0 fps. Results: /workspace/v6567/wt_elev_shots/perf.json.
- Then media.py -> /workspace/v6567/review_elev (mp4 + stills).

## 2026-11-29 12:52 EST — DONE on wt_elev (next build; not merged, per steering)
- 2 more real bugs found (both also in v6567-rc): desk bubble tap said "Move closer" (fixed: use point at counter + walkUp); S2P6 no longer exported restFull so "you're rested" never greyed Rent (fixed in tools/s2/s2p6.js + index).
- hotelroom test 45/45 PASS. Perf (4x, dpr3, 3 runs, load 3-4): lobby 58.5 fps heat -4.7 vs live; ride 56.8 fps heat +4.8 vs live; upper hall 60.0.
- Media: /workspace/v6567/review_elev/hotelroom_elevator_v2.mp4 + elev_1_doors_closed_lobby.png, elev_2_rest_in_dark.png, elev_3_stepping_out.png (+ elev_0_lobby/offer). No bump, never pushed.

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

# sun1-faculty PROGRESS (Erik t989u/t990u: raw HTML in Staff Room look lines; building too big)
Branch sun1-faculty off origin/main a9f63ee (v6.5.68), worktree /workspace/sun1/faculty. No bump/push/HANDOFF.
Shots /workspace/sun1/shots/faculty/. Tools tools/faculty/.
## Log
- 04:40 worktree made. Root cause found: sr.js srAct passes scene-style '<p class="dim">..</p>' to comment(), whose showLine sets
  lineEl.textContent (text-only) -> tags show literally. Only call site in the game that passes literal HTML to comment().
- 04:50 38f59bb fix: sr.js look lines -> comment([['ryo', t]]) (plain text); showLine strips any markup (guard for the text-only bubble).
  inject.py re-run, idempotent (cmp OK). Static guards: premark/v67/turn/nodroppop ok.
- tools/faculty/test_faculty_look.py: base a9f63ee 18/39 (all 10 look lines show <p class="dim">), branch 38/39 (guard check ordering, fixed -> rerun).
  Before/after: /workspace/sun1/shots/faculty/handouts_before_after.png
- walk2.py (audit) running -> /workspace/sun1/shots/faculty/walk
- 05:00 test_faculty_look branch 39/39, base 18/39. test_staffroom 76/76 on branch. hh_test + test_rooms running.
- walk2 audit -> shots/faculty/walk; numbered issue shots 01..11 + plan/faculty_map_now_vs_proposed.png. Notes /workspace/sun1/notes/sun1_faculty.md
- 05:12 regressions on branch: test_faculty_look 39/39 (base 18/39), test_staffroom 76/76, hh_test 125/125, test_rooms 22/22, static guards ok.
  No per-frame code added (one regex per comment line shown). Done: fix + audit + condense/liveliness proposal (not built). No bump/push.

## Build (Erik approved the 4-room plan + steering: a reason to visit every room)
- Rooms: staff (1536x864, clue box + VP head desk + 2 desk patrols, N back door), prin (864x640, story crumb, chair kid "Detention. For you."),
  ent (1152x576, shoe lockers + staff lockers + kit, rummager facing the lockers, one phone ring), print (768x576, the handheld in the paper cabinet, copier guy facing away).
- Staff Room box = a note pointing to the Print Room (h.clue). Handheld pickup = Print Room paper cabinet (always findable, no softlock).
- Foe behaviours reuse dgFrame: 'sr_face' (fixed facing, no branch in the if-chain -> stands, turns toward you as he notices) and route-based patrols.
- Ring = one scheduled WebAudio burst pair (no loop). KEEP list: Sota's key turns / Got: Kitsune BOY handheld / Not with them on you.
  Kit: NOT toasted on purpose (v6.5.36 kits are float-only via phMatAdd/matFlo, like every other kit) -> audit item 'silent kit' is by design.
- 05:20-05:55 built: rooms.json + paint_annex (4 rooms painted; prin desk/chair moved so the chair kid is on screen from the door), sr.js rewrite
  (variable size + generic door geometry, foes/moments, ring, bark, clue/stash, migration SR_OLD + m4 flag, aliases), hh.js 5 journal steps + texts,
  KEEP list, inject idempotent. Short HUD names: Staff Room / Principal / Entrance / Print Room (measured: 'Principal's Office' 123px, 'Staff Entrance' 105px > 83px).
  S door tap point moved onto the floor (h-92). Commits 0a4a865, d103c23.
  Tests: test_faculty_look 50/50, test_sr_migrate 24/24 (new), test_staffroom 80/81 (the 1 fail = S door 'at' in the wall band, fixed after) -> rerunning.
  Shots: shots/faculty/build/ (room_*, moment_*, quest_*, map_before_after.png).
- 06:05 resumed after interrupt at a657870. test_staffroom 81/81. Detached reg.sh (hh_test -> test_rooms -> look -> migrate -> guards) running; load ~10 (other agents).
- 06:16 test_faculty_look 50/50, test_sr_migrate 24/24, guards 4/4 ok. hh_test hit a reload timeout under load 10 -> rerun; test_rooms needed ROOT arg -> rerun (reg2.sh).
- 06:28 hh_test 125/125, test_rooms 22/22. Perf (4x, branch vs live a9f63ee, 2 interleaved runs) started.
- 06:39 perf 4x: fps 59.6-60 everywhere (live 58.9-59.9). Heat run0 pair: rooms live 12.9-17.2 vs branch 13.7-16.1; staffwalk live 72.4 vs 64.3. live run1 rooms read ~85 (outlier, load spike), so means skewed; see perf_4x.json. Walkthrough walk3.py started.
- 06:55 walkthrough (walk2/) found: Aoi's ring line never showed (under key toast + banner) -> first ring at +5.6s, line +1.5s (probe: visible at 7.2s); chair kid lost LOS behind the desk and never came -> after the bark he walks round the desk east end + front (probe: alert->chase->fight). Regression rerun (reg3).
- 07:00 reg3 test_staffroom running (untouched). Added foe notice barks (one line per foe per visit via an alertOn hook): patrols 'Hall pass. Now.'/'No students in here!', rummager 'Finders keepers.', copier guy 'You need a form for that.' Probing.
- 07:06 reg3 done: test_staffroom 81/81 (pre-bark build), test_faculty_look 50/50, test_sr_migrate 24/24 (both on the bark build). Barks committed; final test_staffroom + guards + bark probe running.
- 07:12 walk2/LIVELINESS.md written (3 implemented, 9 listed). Back-turned foes rarely bark (touch-fight first) - listed as idea 9.
- 07:16 final on d3d4762 build: test_staffroom 81/81, guards 4/4 ok. Done; no bump/push.
- 07:25 built the 7 approved additions (8f0db6b). test_faculty_added.py (new) running.
- 07:33 test_faculty_added 18/18 (ptable spot enlarged to 66px tall so every tag is >=44px on screen). Flyer/coin CSS drawings rendered wrong -> painted world/sr_flyer.webp + sr_coin.webp (paint_props.py). Re-running.
- 07:44 c9ed3c4: flyer/coin now painted webp props (coin moved clear of Ryo's stand point); added test 18/18 re-shot. Final regression reg5.sh launched (tsr, look, migrate, hh, rooms, guards, 1x 4x-perf pair).
- 08:24 reg5 on final code (index.html 17ca18cb): test_staffroom 81/81, look 50/50, migrate 24/24 (reg5's run hit a Page.reload timeout after 19 passes; a standalone re-run passed), hh_test 125/125, test_rooms 22/22, guards 4/4 rc=0, test_faculty_added 18/18. One 4x perf pair (perf_4x_final.json): fps 59.5-60 on both; heat live/branch: staffwalk 71.4/63.5, staff 17.8/16.2, ent 18.9/18.6, print 19.9/15.8, prin 15.6/17.0. 13 added_*.png in walk2/.
