# v6568-hhsp progress

Branch `v6568-hhsp` in `/workspace/v6568/hhsp`. Tip at this note: `0b64ad8`.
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

## In progress

- Official 2-rep 4× interleaved perf after `0b64ad8` (`tools/hhsp/out/perf_lru.log`). Started 21:06 UTC (4:06 PM America/New_York). Do not interrupt; do not inject or change `index.html` until it finishes.
- Rep 1 handheld is already in: no 0-size errors, but the gates fail.
  - Handheld live1: 60.0 fps / 51.9% busy (superfull 60.0 / 47.3).
  - Handheld wt1: 56.0 fps / 84.3% busy (Δheat +32.4, fps short of 58). Superfull 57.7 / 78.3 (Δheat +31.0).
  - Hall and cab wt, and all of rep 2, still running (hall wt1 was the current job when this note was written).
- A pre-LRU official run is in `tools/hhsp/out/perf_flushfix.log` (0-size errors; numbers not usable). Hall on that run already passed (no fight overlay).

## Left (one at a time)

1. Let the official `perf_lru` run finish. Record the full hall / handheld / cab table (2 reps). Hall is expected to pass; handheld and cab must be 58+ fps and ≤+5 heat vs live.
2. If handheld/cab still miss the heat or fps gate (wt1 handheld already does), profile or reuse the earlier timer A/B, then change the present path. Do not add a second composited 2× layer (full LCD overlay, per-fighter canvases, and bbox overlay all missed +5). Keep fighters crisp at min(dpr,2) and the same look. Suspect: filling the whole 724×1000 LCD every frame (1×→2× upscale + sprite scratch/dots). A still plate + 1× LCD in the DOM with no scene blit onto `cv` was a heat win vs live (~−5) at the same layer count.
3. Re-run official 2-rep 4× perf after any present-path change. Repeat 2–3 until the gate passes or a new approach is exhausted.
4. Re-run UI tests on the passing present path: `smoke_hhsp.py`, `tools/hh/hh_test.py`, `tools/hhch2/test_hhch2.py`, `tools/s2/test_shonen.py` (in-page ladder needs timeout ≥900s). Unit tests already 37/37; rerun them with the others.
5. Refresh `/workspace/v6568/review_hhsp/final/` if visuals changed (`tools/hhsp/clip_specials.py` plus roster / handheld shots). Current finals are from earlier present paths (Nov 28 afternoon).
6. Update `tools/hhsp/NOTES.md` with the perf table, test/sim numbers, and present-path notes. Commit NOTES.
7. Final report: tip SHA, perf table, tests, review media paths. No push, no publish, no bump.

## Gates

- Every CPU vs CPU pair 45–55 at ★1/3/5/10; each Ch1 scripted-player win rate within ±5 of live. **Met.**
- 58+ fps and at most +5 heat vs live at 4× in the hall, handheld battle, and arcade cab, 2+ interleaved reps. **Not met** (handheld wt1 after the LRU fix: 56.0 fps, +32.4 heat).
- Fighters stay crisp at min(dpr,2). Same look. Handmade in-engine art. Hit areas stay at live sizes. Don't make the system heavier.
