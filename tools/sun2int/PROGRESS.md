# sun2-int — v6.5.70 integration (worktree /workspace/sun2/int)
- Merged sun2-cleanup 8752efc, sun2-p2battle 1f9d12b (--no-ff). Bumped v6.5.70 (dccedd1). Injectors re-run: byte-identical. markers 11/0.
- build_testenv 111a667 done.
## Tests (logs under /workspace/sun2/logs; box clock is UTC, summary.log times are ET)
- smoke hitko first run 14/17: all 3 = fixed observation windows shorter than the new strikes (P2 single close-up ~2.5 s, finisher longer).
  With +6 s windows hitko 17/17 on int (red 433 ms, group KO gone/no pop-back, last KO down pose all OK). test_hitko.py: +6 s when _P2_ENG.
- running (detached): int_tb (t_battle), int_smoke, int_full fwd, run_heat.sh (waits for suites).
- int t_battle: 73/73 PASS, no page/console errors. Close-up fps median 60.2 over 40 close-ups, 5 under 57 (min 40.6) while 3 suites ran in parallel (load ~4.7) -> re-measure quiet.
- smoke slowmo 114/115: "Double hit KO close-up still plays" looked only for the old cu:in; test now accepts p2:ots:in (e73b51a). finhold 5/5. full: staffroom 81/81, slowmo (same 1), nc 19/19 so far.
- Merged sun2-p2battle 7233a1b (strike sound cues) -> 4adefe0; injectors byte-identical; markers OK; still v6.5.70.
- winsound 27/32: fight sounds changed by design (old grunt/fire cues were missing -> fixed by the sound cues); test now compares win sounds with FFF_P2_OFF on both builds.
- t_battle on job tree with sound checks: 73/73, close-up fps median 60.0 min 55.4 (under suite load).
- full fwd+rev running on int (pre-sound code for jobs before 00:21 UTC); cheats rc=1 nav timeout (re-run).
- smoke2 (post-sound code): hitko 17/17, slowmo 115/115, finhold 5/5, hh 125/125, challengers 30/30, winsound/kboy pending.
- full so far 38 jobs: fails = slowmo (old code, fixed: smoke2 115/115), cheats (nav timeout, re-run), test_shonen + audit (harness 'h' module
  missing after cleanup, tree-independent). test_shonen with salvage h.py restored to fff-testenv/out/shonen: 36/36 on int.
  audit needs /workspace/v6567/tools/h.py (deleted, not salvaged) -> pre-existing harness gap, same on live.
- smoke2 ALL PASS (hitko 17, slowmo 115, finhold 5, hh 125, challengers 30, winsound 32, kboy 53).
- full 56/92 jobs: extra fails rcfix 27/31 (journal/Ch2 world; sun1 live had rcfix failing too), t_hotel (eval error; sun1 live failing too).
  /workspace/sun2/logs/cmp/run.sh: int scripts on the live index for rcfix + t_hotel, cheats re-run on int (running).
- live (int scripts, live index): rcfix 28/31 (same 3 world fails; int's extra = cq2_s2_depot Masa fight start -> re-running on int, cmp/run2.sh),
  t_hotel fails on live too -> pre-existing. amb_check int 94/2 (cafe credit line) -> amb on live queued. full 62/92.
- HANDOFF v6.5.70 entry 4afc6ea; design guide docs/P2_FIGURE_DESIGN.md + HANDOFF link 2795bcc (t1077u).
- cheats re-run on int: 94 checks 0 FAIL -> PASS. full ~71/92: fails so far all classified (slowmo old code, cheats re-run pass, audit/shonen harness, rcfix/t_hotel live too); rcfix_int2 depot + amb_live pending.
- rcfix_int2 28/31 with exactly the same 3 fails as live (depot passed on re-run -> flaky) -> pre-existing. amb_live running.
- amb_check: live 96/0, int re-run 96/0 -> flaky, pass. hotelambush (full) rc=124 timeout, door/strong+max no battle detected -> re-running door section int vs live (cmp/run3.sh).
- hotelambush door: int 40/0, live 40/0 -> the full-run fail was load/timeout. groups+pull re-run on int (cmp/run4.sh). full 86 rc lines, no new fails.
- full run done: 83 rc=0; fails = amb (flaky, re-run pass), audit/shonen (harness), cheats (re-run pass), hotelambush (timeout; door re-run pass int+live), rcfix (same as live), slowmo (old code; smoke 115/115), t_hotel (live too), lockeramb A10 (int 28/29 x2, live 29/29 -> NEW, probing).
- lockeramb A10: extra fight = a Locker Corridor roamer catching Ryo during the A9/A10 waits (fight() stubbed, bay clear). Probe: live also FAILS A10 (flockers2), int with FFF_P2_OFF passes -> timing flake, pre-existing. hotelambush groups+pull int 39/0.
- HEAT (4x CPU, DPR3 sh.py perf): live_1 fps 30.6 HEAT 62; int_1 fps 7.8 HEAT 99 (victory pose sm:pose:in 31.6 s @2.6fps vs live 6.9 s @21.6); int_2 hung 15 min after force2 -> killed. NEW to int -> PUBLISH ON HOLD. Suspect p2_stand frame: 11 solves/frame for hair + full-stage shadowBlur drawImage, still running through the victory screen. cmp/run7.sh: perf with FFF_P2_OFF tree vs int after tb_quiet.
- CAUSE (probe /workspace/sun2/probe): rAF census during victory = exactly one P2 loop (stand frame), no leak. The stand repaints a full-stage dpr-2 canvas + shadowBlur every frame while the victory screen's filtered layers (smdesat/vfinal/smfrz) are up -> whole filtered stage re-composited per frame. Stand stopped at vfinal (shp_stop.py): vc:step:pose 12.9, sm:pose:in 56.9, vc:step:grade 59.1 fps (int was ~3), PERF fps 52 (live 56), HEAT 47. int_3 heat hung again -> killed.
- PUBLISH ON HOLD: proposed fix = stand freezes (draw final victory frame, stop rAF) once the victory screen is up / match over (p2_stand + p2_aoi_stand / live onFrame), + check battle-start segment (int 6-7 fps vs live 36 in run 1). Needs re-test (t_battle, smoke2, heat). Awaiting decision.
- PERF FIX (t: go-ahead 22:05 ET) on sun2-p2battle 3d1bcc3: stand canvas = figure box + glow on box, hair head samples cached (20 ms grid), stand freezes in vfinal; board glow on figure box; no board work + #game hidden under the opaque close-up; adaptive strike res on slow devices only (OTS 2->1->0.75->0.5, board 1x, detected by stand at battle start / strike frames); idle-time preload + backdrop snapshot; idle board canvas hidden.
  4x-throttle sh.py perf (normal-mode runs, live in parens): overall 55-56 (56-57), hit:0:4 53-56 (56-58), sm:fin:in 19-21 (22), ko 24-29 (30), vc:step:pose 16-17 (15), sm:pose:in 57-59 (57-58), grade 59 (59), start 31-34 (51: segment holds the 2.2 s P2 finisher close-up vs a 1.1 s old anim). Box has a bimodal slow mode that hits live too (live census run 2: pose 24 / grade 40).
  Verification: probe/t_battle_vh.py (hook.js: stand edge clip, figBox containment, OTS opacity while #game hidden) running on perf_tree DSF 2.
- merged p2battle 3d1bcc3 -> 4f4af02; inject + sfxpatch idempotent (index md5 unchanged, = perf_tree), markers 11/3 fail 0, still v6.5.70. Stand stills old vs new (probe/vis_*, DSF2, deterministic time): identical except 1-px edge antialias + animated bg petals. smoke3 running (hitko 17/17), tb_vh 49+ PASS 0 FAIL so far.
## Next
- re-run smoke hitko after commit; collect int_full fails, re-run them on live; heat; then publish (Erik OK pt1072u).
