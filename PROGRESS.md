# v6568-udonbar progress (branch v6568-udonbar, base v6567-rc / live 2e63b0c; no push, no version bump)

## Done
- Audit: udon shop had only the 2.6 s non-interactive `udonFx` cut-in; EATG already had kitsune/curry noodle configs but no shop used them; no food minigame had a skip.
- EATG prep phase (BOIL -> POUR -> TOP, hand-drawn canvas, SKIP pill 84x64 hit box) + new kake/tsukimi/nabe items; chef bonus up to +16% head start into the slurp. Overlay's own rAF only.
- Udon counter wired: payment -> normal heal saved -> minigame -> WIN 1.5x (nabe: +SP) / CLOSE normal / BAD half; old cut-in is the fallback.
- Bar (Izakaya Tanuki): 7 regulars (stools + corners) from existing idle sheets, tap-to-talk spots, glance at Ryo, barks via the existing P6 c2Frame wrapper; Ponta's opening line changed (the regulars are no longer "dead").
- Tests: tools/eatgame/eat_test.js 80/80, tools/udonbar/udon_test.js 53/53, test_udon_flow.py, test_izak_bar.py.

- t777u (pause before the udon shop): measured on 2e63b0c, banner -> shop usable = 12.5 s (the udon beat holds the player: walk, shutter, Oda talk, 4.3 s block sting, Flip text; roomOpen was true from the start but input was locked). Fix: only walk+shutter hold (control back at ~1.1 s), Oda stays on the step, hand-off runs after a 6 s grace in town (rides flowTick) or after he leaves the shop. Test: tools/udonbar/test_udon_gap.py 13/13; timings in tools/udonbar/gap_timings.txt. Regression: tools/udonborder/test_udon.py 44/44 with the new beat.


- review pack: /workspace/v6568/review_udonbar/ (INDEX.md, udon_kitsune_play.mp4 25.5s, stills/ 12 kitsune frames, bar/ before=2e63b0c after=this branch).

## Left
- None — pack is in /workspace/v6568/review_udonbar/.

- test_udon_flow.py 45/45 (tea row wait + drink settle). Commit b5f0a6f.
- verify_wired.py /workspace/v6568/udonbar: PASS (ok: true, fail: [], missing_portrait_files: []). Every checked Ch2 speaker has a painted portrait file.
