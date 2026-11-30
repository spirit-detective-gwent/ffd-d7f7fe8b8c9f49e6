# sun1-kboy (GGD Kitsune BOY usage, Erik approved all 9) — branch sun1-kboy off a9f63ee
Worktree /workspace/sun1/kboy. No bump, no push.
## Plan
1 Shut off slide switch (painted, >=44px), no sound: music cut, LCD fade to unlit, LED off, console lowers; confirm only when a bet is forfeited; Esc same path
2 START = pause (Resume / Shut off), not part of the stick; SELECT = controls
3 Result: A = Again, B = Done, green palette
4 Again skips reboot (warm hand-off, straight to VS)
5 Boot: logo fixed + console lettering, LED on with switch, fade in from unlit, ping on landing (~1.6s), tap skips
6 Buttons press in (A/B/START/SELECT), no click sound
7 Tinny speaker filter on music while open
8 Desktop keyboard hints
9 Menu mini screen tappable
## Log
- 00:20 worktree created
- 00:35 all 9 built in tools/hh/hh.js + hh.css (spliced with tools/kboy/splice_hh.py, HH block only) + tools/s2/s2arc.js cue 'hh','ping' (same edit in index S2ARC block)
- 00:45 test_kboy.py 47/48 first run (press-in sample row fixed), hh_test updated (Shut off / confirm / ping)
- 00:50 global `.hot{…!important}` painted Again orange -> my class is .pri
- 00:55 perf run 1 (4x, dpr3): open hitch live 83 ms -> 67; Again live 167 ms -> 50 (warm); Leave 133 ms -> Shut off 50; play 58.3 -> 59.9 fps
- merge-tree vs sun1-lotus and sun1-challines: clean (challines edits the FFF_HH export line; my exports are a separate line 4 below)
- 01:00 chain: perf run 2 -> shots_kboy.py -> run_kboy.sh (logs /workspace/kboyrev/suites)
- 01:10 resumed after interruption. suites so far: test_kboy 48/48; hh_test 124/125 (DOUBLE SHOT check used a fixed 5.2 s wait, now polls the fight phase); hhplace crashed at load 44 (Target crashed), will rerun
- 01:25 challengers 30/30, hhch2 123/123, hhsp_js 41/41, hhsp_smoke ok. hhicon 8/21 on kboy = same 13 fails on live a9f63ee (pre-existing, identical set) -> not a kboy regression
- 01:50 cheats 94/94, staffroom 76/76, test_shonen 36/36, shonen_sim ok, s2 167/167; ngp running
- 02:13 pass 1 done: ngp 104/104, verify_wired ok, portraits 217/217, ch_smoke ok, healcircle 28/28, eat_test 80/80, turfevents 18/20 (street walk fps 4x 40.7 under load, handheld closed). pass 2 on dce89fb: hh_test 125/125, hhplace 166/166; turfevents rerunning
- 02:30 turfevents vs v6567 (its default LIVE) 18/20 heat +6.7; rerun with LIVE_INDEX=a9f63ee 19/19 (heat -9.3, noise). shots re-taken to shots/kboy/build (18 files). perf3 done (kboy r2 world_after had one 5.3 s stall, other 3 kboy runs clean) -> perf4 to confirm
- 02:40 perf4: kboy 4x dpr3 open_cold max 50/150, again max 33/67 (live 150/200), shutoff max 50/67 (live Leave 167/267), play 59-60 fps, pause max 16.8. live r2 also had a 1.08 s world_after stall -> the stalls are box noise, not kboy. DONE: all suites green except hhicon (13 fails identical on live a9f63ee). no bump, no push.
