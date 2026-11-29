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
