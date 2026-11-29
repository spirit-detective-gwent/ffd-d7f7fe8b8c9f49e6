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
