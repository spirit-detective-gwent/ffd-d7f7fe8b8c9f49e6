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
- Videos + strips rendered (code at 18ae6bc): /workspace/sun1/shots/hitko/{normal_hit,group_ko,last_ko,overkill}_before_after.mp4 + *_strip.png
- r1 (resumed after interrupt, runner PID 3059984 left running): hitko 17/17, slowmo 109/109, winsound 32/32, shonen 36/36, cheats 94/94, hh 125/125, challengers 30/30, healstyle 41/41, hhsp 41/41; kaneda + finhold pending; then perf_hitko (int vs hitko)
- r1 DONE: + kaneda 8/8, finhold 5/5 -> all 11 suites green (538 checks, 0 fails)
- perf_hitko (4x CPU, median of 3), before sun1-int -> after: idle 57.4 -> 60.1 fps (heat 76.8 -> 76.5%); plain hit 45.4 -> 47.3 fps (96.5 -> 93.9%); group KO 54.7 -> 56.7 fps (94.9 -> 91.8%). No regression.
- Cleaned test shot dirs and raw capture frames (disk).
## Timing tweak (Erik t1029u)
- f640ac3: sm.js + inject -> index.html: last-kill hold 1100/700 -> 1600/1000 ms, ease back timeTo(1, 350K) -> 500K, music restore 350 -> 500 ms; OKT.huge.out 420 -> 600 (hold 1800 kept; small unchanged).
  battleWatch(18000/10000) still covers it (big worst case ~1.6+0.5+4.0+0.6 s). apply.py + inject.py on 333002b reproduces index.html byte-for-byte.
- test_slowmo: huge window 2100-2700 -> 2280-2880 (1800+600); new measured last-kill hold check (fin:in -> fin:hit, 1600 big / 1000 short).
- capture: old vs new measured fin:in->fin:hit 1100 -> 1600 ms (sub-boss), huge 2253 -> 2416 ms.
- video: /workspace/sun1/shots/hitko/timing_lastkill_vs_overkill.mp4 (tools: /workspace/sun1/hitko-timing/{cap,vid}.py)
- r2 tests (hitko slowmo finhold challengers cheats) -> /workspace/sun1/logs/hitko/r2; perf_lastkill.py old vs new -> /workspace/sun1/hitko-timing/perf.log
- r2 DONE: hitko 17/17, slowmo 115/115 (incl. 6 new last-kill hold checks: 1000/1604/1600/1003/1603/1600 ms; huge 2404 ms), finhold 5/5, challengers 30/30,
  cheats 94/94 (first try hit a Page.reload 30 s timeout at check 45, infra; rerun r2b clean).
- perf_lastkill (4x CPU, 6 interleaved rounds, median) old f31bfe9 -> new: street last kill 30.0 -> 27.4 fps (heat 97.3 -> 98.3%; per-round 25-35 fps, rounds 4-6 equal);
  sub-boss last kill 33.7 -> 34.3 fps (heat 98.3 -> 100.6%). Within noise, heat < +5. Raw: /workspace/sun1/hitko-timing/perf.log
- Disk: capture frames + old index copy removed.
