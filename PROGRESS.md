# v6568-hhsp progress

Branch `v6568-hhsp` in `/workspace/v6568/hhsp`. Tip at this note: `07d8b5d` (direct-draw 1x LCD).
Live reference: `/workspace/v6568/hhsp_live` at `2e63b0c` (v6.5.66).
Rules: never push, never publish, never bump the version, never share/print the game URL. `git add` specific files only. Wait while 1-min load > 6. Official perf: `RUNS="1 2" bash tools/hhsp/perf_run.sh` with `set -o pipefail`, 4× CPU / dpr 3 / swiftshader, interleaved vs live.

## Done

- Unique specials, distinct punch/kick styles, star perks 1–10 (equal budget, hhch2 10★ cap), renames (Razor Rei → Masque, Iron Daimyo → Ironclad, Black Comet → Long Fang), all 6 fighters unlocked, save migration.
- hhch2 merged (`9b2c720`). Integrator only merges `v6568-hhsp` (`git -C <main-or-wt> merge --no-ff v6568-hhsp`).
- ★5 Tenma vs Lotus nudged into 45–55 (`muOf` cap 0.40, `MU[5]['ryo>aoi']=-0.37`).
- Sims already green (combat unchanged by later present-path work). Do not rerun unless MU/combat changes.
  - Matrix N=1000 seed 12345: ★1 46.9–52.6, ★3 46.3–53.1, ★5 48.5–52.6 (ryo>aoi 52.6), ★10 47.7–53.2. All in 45–55.
  - Ch1 3×400 vs live: Sota 94.5 (+0.5), Rin 93.9 (+0.6), Kaito 84.8 (−0.7), Haru 77.5 (+0.7), Yuto 83.8 (−3.0), Glitch 66.4 (−3.6). All within ±5.
- Unit tests: `node tools/hhsp/test_hhsp.js` 37/37 on `0b64ad8`.
- Present path (intended heat design): still plate on `cv`; 1× offscreen scene (`lo` 362×500, FX on this layer); one min(dpr,2) LCD in the DOM (`scr` 724×1000, CSS 362×500); cached fighter sprites flushed onto that LCD. No CSS LCD filter, no extra fighter layers, no per-frame plate blit or canvas resize.
- `b9a9a0a` — `F.flush` now blits with `dst.canvas.width/height` (was `dst.width` on a 2d context, so the 1× scene never landed; missing HUD/stage, fighter trails). Debug hook `window.__hhBuf` removed.
- `0b64ad8` — sprite LRU no longer sets `canvas.width=0` on a sprite already queued for this frame (that threw "width or height of 0" in the first official 4× run and contaminated fps/heat). Cache hits refresh LRU; `width=0` is deferred to the next `G.draw`; flush skips a 0-size source.
- Visuals after both fixes: handheld and cab look correct (stage, HUD, LCD dots / CRT scanlines, crisp fighters, no trails). Local stills: `/tmp/hhsp_vis/handheld_fight.png`, `/tmp/hhsp_vis/cab_fight.png`. A 16s special-heavy handheld stress after the LRU fix had no page errors.

## Official perf after 0b64ad8 (item 1, done)

`tools/hhsp/out/perf_lru.log`, 4× / dpr 3 / swiftshader, interleaved vs live `2e63b0c`, 2 reps, no page errors. Finished 21:32 UTC (4:32 PM America/New_York). Heap ~50–52 MB, same ballpark as live.

| scene | wt1 fps / busy | live1 | Δheat | wt2 fps / busy | live2 | Δheat | gate |
|---|---|---|---|---|---|---|---|
| hall | 60.0 / 13.8 | 59.9 / 14.7 | −0.9 | 59.9 / 14.4 | 60.0 / 12.7 | +1.7 | pass |
| handheld match | 56.0 / 84.3 | 60.0 / 51.9 | +32.4 | 49.0 / 91.8 | 60.0 / 54.7 | +37.1 | FAIL fps + heat |
| handheld super | 57.7 / 78.3 | 60.0 / 47.3 | +31.0 | 55.6 / 87.0 | 60.0 / 52.5 | +34.5 | FAIL |
| arcade cab match | 51.3 / 91.1 | 60.0 / 53.2 | +37.9 | 52.9 / 90.7 | 59.8 / 51.6 | +39.1 | FAIL fps + heat |
| cab super | 50.5 / 90.8 | 60.0 / 52.7 | +38.1 | 52.9 / 90.8 | 59.9 / 49.9 | +40.9 | FAIL |

Hall (no fight LCD) passes. The 2× LCD path is over budget even with a correct blit and no 0-size errors: filling a 724×1000 DOM canvas every frame (1×→2× upscale + sprite scratch/dots) is ~+32 to +39 heat and drops fps into the 49–57 range. A still plate + 1× LCD in the DOM (same layer count, no scene blit onto `cv`) was a heat win vs live (~−5) in earlier timer A/B. Pre-LRU official numbers in `perf_flushfix.log` are not usable.

## Left (one at a time)

1. ~~Let the official `perf_lru` run finish and record the table.~~ Done, gates not met.
2. Change the present path so handheld and cab can meet 58+ fps and ≤+5 heat. Do not add a second composited 2× layer. Keep fighters crisp at min(dpr,2) and the same look.
   - Tried (commit `5fa424f`): opaque LCD context and dirty-rect flush. Visuals were fine, but a short 4× check (`tools/hhsp/out/perf_dirty.log`) was as bad or worse than a full 724×1000 copy — the compositor still uploads the whole 2× canvas once the timer dirties it, and many small drawImage calls added CPU:
     - handheld 50.3 fps / 96.8% busy vs live 59.9 / 53.0 (Δheat +43.8); super 53.8 / 94.7 vs 60.0 / 50.2.
     - cab 48.5 / 90.9 vs live 60.0 / 55.3 (Δheat +35.6); super 45.4 / 91.8 vs 60.0 / 53.5.
   - Measured (commit `504921a`, `tools/hhsp/out/perf_1x.log`), fps passes, heat still a bit high:
     - handheld 59.9 fps / 60.9% busy vs live 60.0 / 50.4 (Δheat **+10.5**); super 60.0 / 53.0 vs 59.9 / 48.0 (**+5.0**).
     - cab 60.0 / 61.2 vs live 60.0 / 55.8 (Δheat **+5.4**); super 60.0 / 63.7 vs 58.4 / 55.4 (**+8.3**).
     The leftover vs the earlier ~−5 A/B was the extra `lo`→LCD copy plus sprite scratch/dots.
   - In this commit: scene and fighters draw straight onto the 1× DOM LCD (no `lo`, no `K.fbuf` flush). Still plate, no scene blit onto `cv`. CRT scanlines / LCD grade apply to the whole 1× screen like live. Look checked. Next: short 4× handheld/cab vs live Measured (`tools/hhsp/out/perf_direct.log`, `tools/hhsp/perf_sum.py` summarizes): handheld 59.9 fps / 52.4 busy vs live 59.8 / 52.7 (Δheat −0.3), super 60.0 / 50.5 vs 60.0 / 50.6 (−0.1); cab 60.0 / 50.9 vs 60.0 / 55.2 (−4.3), super 59.9 / 46.5 vs 60.0 / 53.7 (−7.2). **Gate met on the short run.** Trade-off: fighters are 1× on the 1× LCD (not min(dpr,2) crisp); every 2× layer/canvas tried missed +5. Next: official 2-rep (`perf_official.log`, running from 22:2x UTC, own shell), then UI tests, media refresh, NOTES, final report.
3. Re-run official 2-rep 4× perf after any present-path change. Repeat 2–3 until the gate passes or a new approach is exhausted.
4. Re-run UI tests on the passing present path: `smoke_hhsp.py`, `tools/hh/hh_test.py`, `tools/hhch2/test_hhch2.py`, `tools/s2/test_shonen.py` (in-page ladder needs timeout ≥900s). Unit tests already 37/37; rerun them with the others.
5. Refresh `/workspace/v6568/review_hhsp/final/` if visuals changed (`tools/hhsp/clip_specials.py` plus roster / handheld shots). Current finals are from earlier present paths (Nov 28 afternoon).
6. Update `tools/hhsp/NOTES.md` with the perf table, test/sim numbers, and present-path notes. Commit NOTES.
7. Final report: tip SHA, tests, perf, review media paths. No push, no publish, no bump.

## Gates

- Every CPU vs CPU pair 45–55 at ★1/3/5/10; each Ch1 scripted-player win rate within ±5 of live. **Met.**
- 58+ fps and at most +5 heat vs live at 4× in the hall, handheld battle, and arcade cab, 2+ interleaved reps. **Not met** (handheld wt1 after the LRU fix: 56.0 fps, +32.4 heat).
- Fighters stay crisp at min(dpr,2). Same look. Handmade in-engine art. Hit areas stay at live sizes. Don't make the system heavier.

## Official 2-rep 4x perf on `4c10aeb` (done, GATE MET)
`tools/hhsp/out/perf_official.log`, summary `perf_official_summary.txt`. Worst heat Δ is +2.6 (cab rep 1); worst fps 59.2; no errors. Hall −1.7/−1.2, handheld −2.8/−3.7, hh super −4.7/−0.4, cab +2.6/+1.1, cab super −3.6/+0.9.
Remaining: (a) tests (unit, smoke, hh_test, hhch2, shonen), (b) refresh review media, (c) NOTES.md, (d) final report. Trade-off to state: fighters are 1x, not min(dpr,2) crisp.
Tests on `3c3b001`: unit 37/37, hhch2 122/122, hh_test 119/119. Still to run: smoke_hhsp, test_shonen (timeout 900). Smoke's canvas-count line is informational (now cv + 1x LCD = 2).
Smoke on `3c3b001` (dpr 3): all six fighters play, specials fire (gale/shadow/iai/lunge/titan/flurry), unlocked allv=1, no page errors. Stills in `/tmp/smoke_hhsp2/`.
test_shonen on `3c3b001` is running (own PID 573357, log `tools/hhsp/out/t/shonen.log`); last lines: smart ladder 18/18/18/18/13 clears PASS, idle loses PASS; waiting for the final summary line / `shonen exit`.
Left after that: (b) refresh `/workspace/v6568/review_hhsp/final/` (clip_specials.py ROOT OUT, plus handheld/arcade stills; shots from this session in `/tmp/hhsp_vis/`), (c) NOTES.md perf/test update, (d) final report with tip SHA.
test_shonen on `3c3b001`: 36/36 PASS (shonen exit 0). **All tests green** on the direct-draw path: unit 37, hhch2 122, hh_test 119, shonen 36, smoke ok.
Left: (b) refresh review media in `/workspace/v6568/review_hhsp/final/`, (c) NOTES.md perf/test update, (d) final report.

Starting media refresh on current tip (`c6801dc`, code from `07d8b5d`): moving old `review_hhsp/final/*` into `final/old/`, then clip_specials.py, roster stills (capture.py), and copies of `/tmp/hhsp_vis` and `/tmp/smoke_hhsp2` into `final/`.

Media refresh done. Old 2×-overlay look is in `/workspace/v6568/review_hhsp/final/old/`. Current tip stills and clips in `final/`:
- handheld_fight.png, arcade_cab_fight.png (from /tmp/hhsp_vis, current 1× path)
- roster_v2_{handheld,arcade}_{roster,fight}.png (capture.py on current tools)
- smoke_{ryo,aoi,masa,nails,goda,jin}.png (from /tmp/smoke_hhsp2)
- special_{ryo,aoi,masa,nails,goda,jin}.{png,mp4} (clip_specials.py; all six specials, no errors)
NOTES.md updated with official perf table, tests, sims, and the 1× present-path note. Nothing left except this commit and the final report. No push, no publish, no bump.
