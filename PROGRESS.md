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
