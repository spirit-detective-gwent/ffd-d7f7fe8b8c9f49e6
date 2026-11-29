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
