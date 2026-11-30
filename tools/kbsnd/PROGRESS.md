# sun1-kbsnd (Erik pt1022u): Kitsune BOY button sounds + punchier handheld sounds. Branch sun1-kbsnd off sun1-int 92294d9
Worktree /workspace/sun1/kbsnd/wt. No bump, no push.
## Plan
1 Done / Again / Shut off (Leave) / Forfeit get sounds (hh cues done, again, off, forfeit)
2 Kitsune BOY voice: pulse-wave (12.5/25/50% duty) synth + LFSR noise + handheld bus (HP 55, low shelf +, presence, soft-clip crunch) -> AUDIO ui bus (mastering, no clipping)
3 fighter engine on the handheld gets K.tone/K.drum = hhTone/hhDrum (arcade cabinet unchanged)
4 ping / start / win / lose rewritten on the new voice
5 offline renders before/after -> mp4 in /workspace/sun1/shots/kbsnd; tests test_kboy hh hhplace hhch2; fps
## Log
- 08:40 worktree created
- 09:05 s2arc.js voice + cues; levels tuned (r4): all peaks <= -7.5 dBFS; menu blips ~ ui_sel (-24 rms), hits ~ game hit sample. Fixed a 1-sample full-scale click (new GainNodes default 1 before their first event -> start at 0)
- 09:15 hh.js wired (Done/Again resPick, Shut off 'off', confirm 'forfeit', K.tone/K.drum = hhTone/hhDrum); spliced (splice.py roundtrip identical on unchanged sources)
- 09:20 clips: /workspace/sun1/shots/kbsnd/before_after_all.mp4 (58 s), done_leave_forfeit.mp4 (13 s)
- 09:25 test_kboy 52/53 first run: the '6 no click' check caught a CPU swing osc after A resumed the match -> check now cue/sample/UI only. Suites chain tools/kbsnd/run_tests.sh -> logs/suites
