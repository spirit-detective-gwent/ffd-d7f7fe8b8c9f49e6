# Performance Standard (docs/PERF_STANDARD.md)

Ernest approved, Dec 30, 2026. **v6.7.52** is the locked Chapter 1 smoothness baseline.
Ernest described v6.7.52 on his iPhone as "absolutely perfect": the Nurse's Office scene and walking through the Library are super fluid, and the outdoor Chapter 1 overworld is maybe ~1 FPS lower than indoors but looks and feels great. Future changes must not drop frame rate or smoothness below this v6.7.52 baseline.

---

## 1. v6.7.52 Baseline Measurements

Measured on live **v6.7.52** (`909cbb19`) in headless Chromium (SwiftShader) at mobile viewport **390×844, `deviceScaleFactor = 3`** (median of 3 isolated runs per scene, stored in `tools/perf_check/v6752_baseline.json`).

> Note: Headless Linux SwiftShader numbers are a **relative regression baseline**, not iPhone Safari's exact hardware FPS. The relative profile matches Ernest's iPhone observation closely: indoors (Library and Nurse's Office) runs at ~59.8–60.0 FPS with ~0–1 frames over 33 ms, while the smog-active outdoor overworld runs ~1.5 FPS lower (~58.5 FPS).

| Scene | Duration | Median Avg FPS | Avg Frame Time | p95 Frame | p99 Frame | Frames > 33 ms | Avg JS Work / Frame | Worst JS Spike | Smog Canvas |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **Outdoor Ch1 Overworld** (`ch1_overworld`, continuous walk, smog + weather active) | 20 s | **58.48** | **17.08 ms** | **16.8 ms** | **33.3 ms** | **10** (0.85%) | **0.99 ms** | 71.2 ms | Visible |
| **Library Reading Hall** (`library`, `dl_hall` continuous walk) | 20 s | **59.97** | **16.67 ms** | **16.7 ms** | **16.8 ms** | **0** (0.00%) | **0.29 ms** | 5.1 ms | Hidden |
| **Nurse's Office Scene** (`nurses_office`, `room` Ota carry-in + staging) | 16 s | **59.80** | **16.70 ms** | **16.7 ms** | **16.8 ms** | **1** (0.10%) | **0.26 ms** | 3.1 ms | Hidden |

---

## 2. What Actually Caused the FPS Improvement

### Disproven guess
- **Outdoor safe zones were NOT removed.** `nearSafe(x, y)`, `SP.safeR`, `W.safe`, and hiding spots (`HIDE` / `hideFrame`) are all still active in v6.7.52. The only recent outdoor placement change (`815be64c`, v6.7.52) shifted 5 drag-group coordinates out of walls/trees and did not alter per-frame work.

### Proven causes (verified in git diffs and A/B headless benchmarks)
1. **v6.7.49 (`82da1b1a`) — 1× overworld sprite sheets, `place()` DOM-write caching, Nurse's Office image pinning, and vending drop-shadow cleanup:**
   - Reverted 91 Chapter 1 overworld sprite sheets from 2× (introduced in v6.7.43 `20071680`) back to 1× (`assets/img/*.webp` cut ~55–60% in file size and **4× fewer decoded RGBA pixels** in texture memory).
   - Cached `_lz`, `_lw`, `_lh` in `place(s, bob, extra)` so `style.zIndex`, `style.width`, and `style.height` are not mutated on every sprite every frame.
   - Added `W._imgPin` in `intGo()` and `roomNurse()` so Nurse's Office sheets stay decoded in memory instead of being evicted and re-decoded mid-scene on iOS Safari.
   - Removed double CSS `filter: drop-shadow(...)` passes on `.wvend`.
   - **A/B benchmark proof (identical 390×844 DPR 3 runs):**
     - **v6.7.47** (`f3e9419e`): outdoor `58.09 FPS`, avg JS `1.07 ms`, **worst JS/decode spike `181.4 ms`**; Nurse's Office worst JS `4.9 ms`.
     - **v6.7.48** (`d11df4d0`): outdoor `57.94 FPS`, avg JS `1.10 ms`, **worst JS/decode spike `177.9 ms`**; Nurse's Office worst JS `2.9 ms`.
     - **v6.7.49** (`2bf41b8e`): outdoor **`58.69 FPS`**, avg JS **`0.91 ms`**, **worst JS/decode spike `68.4 ms` (−62%)**; Nurse's Office worst JS `3.0 ms`.
     - **v6.7.51** (`bc0e0aaa`): outdoor `58.50 FPS`, avg JS `0.99 ms`, worst JS `68.2 ms`.
     - **v6.7.52** (`909cbb19`): outdoor `58.48 FPS`, avg JS `0.99 ms`, worst JS `71.2 ms`.
2. **v6.7.48 (`d11df4d0`) — Indoor smog canvas removal:**
   - Added `#world.inside #smogCv{display:none!important}` and `smogHide()` on interior entry so the full-screen smog canvas never composites indoors.
   - On v6.7.52, active outdoor smog accounts for the ~0.7 ms/frame JS delta and ~1.5 FPS gap between outdoors (`58.48 FPS`) and indoors (`59.80–59.97 FPS`).
3. **v6.7.40 (`12743ae6`) — Standing mobile 60 FPS foundation:**
   - Idling the world `frame(ts)` loop while `#game.on` (battle) or Kitsune BOY is open, capping weather canvas DPR at `<= 1.5`, throttling `smogRender()` to ~30 Hz (`>= 32 ms`), and keeping heavy `drop-shadow` filters off animated overworld sprites.

### Plausible iOS-specific contributors (confirmed in code; feel/iOS-runtime effects beyond headless rAF)
- **v6.7.51 (`bc0e0aaa`, Aoi follower speed cap, reversal flush & facing sync):** Eliminated perceived walk stutter (1-second A–B–A facing flip-flops, settle creep, standing-frame slides) in the Library and overworld.
- **v6.7.52 (`316827ba`, GG-415 iOS audio rebuild):** Deferred creating Kitsune BOY's two private `AudioContext`s until the minigame is actually opened, reducing idle WebAudio thread overhead on iOS Safari.
- **v6.7.52 (`5bdb4871`, GG-419 Nurse's Office scene-door rule):** Places Aoi before the black fade lifts with zero walk-in delay, eliminating the visible entry pop in the Nurse's Office.

---

## 3. Rules & Per-Frame Budgets to Protect v6.7.52 Smoothness

### Patterns that must NOT come back
1. **No 2× overworld sprite sheets.** Keep overworld walk/idle/lie sheets at 1× (enforced by `overworld_sheet_size_check.py`). Do not inflate sheet dimensions or WebP decode footprints.
2. **No indoor smog or weather rendering.** `#smogCv` and `WFX` must stay hidden (`display: none`) and skipped whenever `W.inside` is truthy.
3. **No uncached per-frame DOM style writes in `place()` or `frame(ts)`.** Always guard `style.zIndex`, `style.width`, `style.height`, and class toggles against cached values; avoid forcing synchronous layout reads (`getBoundingClientRect`, `offsetWidth`, `getComputedStyle`) inside `frame(ts)`.
4. **No CSS `filter: drop-shadow(...)` or `backdrop-filter` on moving overworld sprites or stacked props.** Use painted/baked contact shadows or lightweight ground ellipses.
5. **No eager `AudioContext` creation for minigames at page boot.** Only `window.AUDIO` initializes on boot; minigame contexts (Kitsune BOY) must initialize lazily on open.
6. **Keep canvas DPR capped and smog throttled.** Weather canvas (`WFX`) stays `dpr <= 1.5`, `smogRender()` stays throttled (`>= 32 ms`), and the overworld `frame(ts)` loop stays idled during battle (`#game.on`) and Kitsune BOY.
7. **Keep `W._imgPin` for Nurse's Office and interior walk sheets** so iOS Safari does not re-decode sheets mid-scene.

### Per-frame budgets (390×844 DPR 3 headless baseline)
| Metric | Outdoor Ch1 Overworld | Library (`dl_hall`) | Nurse's Office (`room`) |
|---|---|---|---|
| **Target avg frame time** | `<= 17.5 ms` (fail > `21.35 ms`, +25%) | `<= 17.0 ms` (fail > `20.84 ms`, +25%) | `<= 17.0 ms` (fail > `20.88 ms`, +25%) |
| **Target p95 frame time** | `<= 20.0 ms` (fail > `28.8 ms`) | `<= 18.0 ms` (fail > `28.7 ms`) | `<= 18.0 ms` (fail > `28.7 ms`) |
| **Long frames (> 33.3 ms)** | `<= 15` / 20 s (fail > `25`) | `<= 5` / 20 s (fail > `15`) | `<= 5` / 16 s (fail > `15`) |
| **Avg JS work / frame** | `<= 2.0 ms` (baseline 0.99 ms) | `<= 1.0 ms` (baseline 0.29 ms) | `<= 1.0 ms` (baseline 0.26 ms) |

---

## 4. Release-Gate Check

`tools/perf_check/perf_baseline_check.py` is wired into `tools/pagesite/release_gate.py`.
It re-measures all 3 scenes at 390×844 DPR 3 with a hard 90-second timeout per scene, verifies Ryo actually walked, verifies no battle interrupted the scene, verifies outdoor smog is on outdoors and hidden indoors, and **FAILs** if any scene regresses beyond the tolerant thresholds against `tools/perf_check/v6752_baseline.json`.
