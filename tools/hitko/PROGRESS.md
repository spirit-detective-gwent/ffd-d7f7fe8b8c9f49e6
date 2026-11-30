# sun1-hitko (Erik t1023u/t1024u): one red per KO, time-based hit tint, KO hit-stop
Base: sun1-int 333002b. Review evidence: /workspace/hitrev/ (strips, slow-mo, REVIEW.md).
## Plan
- [ ] red tint fades on game time x slow-mo rate (RED_S 0.5 s, ease curve), lessflash skips it
- [ ] impactPhase: lethal hit at contact -> koHold (red held at 0.6, hurt pose locked), 1-frame white, 100 ms hit-stop + heavy shake
- [ ] plain hits: 1-frame white + 60 ms hit-stop (not in close-ups / fast)
- [ ] KO handlers (koPhase, downPhase, finishSlow, finishBlow, sm.js finishSlow) release koHold instead of hit=1.5
- [ ] cuHurtHold keeps the hurt lock on a lethal final
- [ ] .fighter.ko keyframe: no brightness(3)
- [ ] downPhase: KO'd bully fades out and stays hidden until the next foe swaps in
- [ ] tests: slowmo, shonen, cheats, hh, challengers, healstyle, hhsp; fps
- [ ] videos -> /workspace/sun1/shots/hitko/
## Log
