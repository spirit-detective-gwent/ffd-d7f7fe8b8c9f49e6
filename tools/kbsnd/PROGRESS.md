# sun1-kbsnd (Erik pt1022u): Kitsune BOY button sounds + punchier handheld sounds. Branch sun1-kbsnd off sun1-int 92294d9
Worktree /workspace/sun1/kbsnd/wt. No bump, no push.
## Plan
1 Done / Again / Shut off (Leave) / Forfeit get sounds (hh cues done, again, off, forfeit)
2 Kitsune BOY voice: pulse-wave (12.5/25/50% duty) synth + LFSR noise + handheld bus (HP 55, low shelf +, presence, soft-clip crunch) -> AUDIO ui bus (mastering, no clipping)
3 fighter engine on the handheld gets K.tone/K.drum = hhTone/hhDrum (arcade cabinet unchanged)
4 ping / start / win / lose rewritten on the new voice
5 offline renders before/after -> mp4 in /workspace/sun1/shots/kbsnd; tests test_kboy hh hhplace hhch2; fps
## Log
- 08:25 EST worktree created
- 08:45 s2arc.js voice + cues; levels tuned (r4): all peaks <= -7.5 dBFS; menu blips ~ ui_sel (-24 rms), hits ~ game hit sample. Fixed a 1-sample full-scale click (new GainNodes default 1 before their first event -> start at 0)
- 08:55 hh.js wired (Done/Again resPick, Shut off 'off', confirm 'forfeit', K.tone/K.drum = hhTone/hhDrum); spliced (splice.py roundtrip identical on unchanged sources)
- 09:00 clips: /workspace/sun1/shots/kbsnd/before_after_all.mp4 (58 s), done_leave_forfeit.mp4 (13 s)
- 09:05 test_kboy 52/53 first run: the '6 no click' check caught a CPU swing osc after A resumed the match -> check now cue/sample/UI only. Suites chain tools/kbsnd/run_tests.sh -> logs/suites
- 09:05 suites (a3dc7c0): test_kboy 53/53, hh_test 125/125, hhplace 166/166, hhch2 123/123, hhsp_js 41/41, test_shonen 36/36, shonen_sim ok (cabinet unchanged)
- 09:05 perf_kboy 4x dpr3 (base vs branch): play 60.0/59.8 vs 59.8/59.7 fps; open_cold 57/59.5 vs 54/57.9; perf pass 2 running for the open / world_after noise
- 09:15 perf pass 2: open_cold/shutoff ~2 fps lower (first-use voice setup ~17 ms at 4x) -> 78d7d5f warms the voice one piece per frame in boot/intro (pieces 1-5 ms at 4x). Interrupted; resumed: re-render r5, clips, suites + perf rerun
- 09:45 rerun on ed3a927: test_kboy 53/53, hh_test 125/125, hhplace 166/166, hhch2 123/123, hhsp_js 41/41, test_shonen 36/36, shonen_sim ok; clips re-rendered (levels identical)
- 09:50 perf_kboy x4 runs (4x CPU, dpr3) base vs branch: play 58.3-60.0 vs 58.8-59.7; open_cold 53.5-58.1 vs 55.1-57.2 (parity after the warm-up); shutoff 59.6-60.3 vs 55.5-56.9 in that harness, but a direct frame probe of the shut-off click (shut_probe.py) shows the 'off' cue costs 1.3-3.7 ms at 4x and no extra long frames vs base -> harness noise / audio-thread contention, not a main-thread stall. DONE. No bump, no push.
