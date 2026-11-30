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
