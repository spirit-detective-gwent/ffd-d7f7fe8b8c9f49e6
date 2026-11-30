# sun1-hitko (Erik t1023u/t1024u): one red per KO, time-based hit tint, KO hit-stop
Base: sun1-int 333002b. Review evidence: /workspace/hitrev/ (strips, slow-mo, REVIEW.md).
## Plan
- [x] red tint fades on game time x slow-mo rate (RED_S 0.5 s, ease curve), lessflash skips it
- [x] impactPhase: lethal hit at contact -> koHold (red held at 0.6, hurt pose locked), 1-frame white, 100 ms hit-stop + heavy shake
- [x] plain hits: 1-frame white + 60 ms hit-stop (not in close-ups / fast)
- [x] KO handlers (koPhase, downPhase, finishSlow, finishBlow, sm.js finishSlow) release koHold instead of hit=1.5
- [x] cuHurtHold keeps the hurt lock on a lethal final
- [x] .fighter.ko keyframe: no brightness(3)
- [x] downPhase: KO'd bully fades out and stays hidden until the next foe swaps in
- [x] tests: slowmo, shonen, cheats, hh, challengers, healstyle, hhsp; fps
- [ ] videos -> /workspace/sun1/shots/hitko/
## Log
- 18ae6bc WIP: tools/hitko/apply.py on 333002b + tools/slowmo/inject.py (sm.js finishSlow -> koRelease). Reproducible: apply+inject on 333002b == index.html.
- Drawn-character slow-mo NOT done: the canvas clips run on nowG() and their end / impact are driven by timers + animDone fallbacks (260 ms etc.);
  warping the clip clock alone would cut clips off or snap (unsafe). The red now follows the slow-mo rate, which is the visible part on the enemy.
- before/after capture: /workspace/hitrev/{before,after} (cap.py), media in /workspace/sun1/shots/hitko/ (ba.py)
- test_hitko 16/17 first run; the Double-hit check counted the second punch's own flash -> check is now 'no new red at DOWN'.
- run_tests.sh r1 started (logs /workspace/sun1/logs/hitko/r1)
