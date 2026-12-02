# Fox Fire Fist — HANDOFF notes

Shared notes between the assistants who take turns on this game. Only one assistant works at a time.
**Start of every turn:** `git pull`, read this file top to bottom.
**End of every turn / every publish:** add a new entry at the TOP of the log below.
Each entry: date, who, version + commit, what changed (functions/tables touched), half-done work, new rules or decisions from Ernest (with date).
Tag every code edit in index.html with `/* v6.5.xx: ... */` so the other assistant can find and merge it.
Full rules, story and process: see the handoff doc Ernest shared (FoxFireFist_Handoff).

---

## How releases are run (Grok Bot workflow, added 2026-11-30 at Erik's request)

Erik asked (2026-11-30) that every assistant working on this game run releases this way.

**1. One job, one branch, one worktree.**
- Every job (a fix, a feature, an art pass) gets its own branch off the current integration tip, or off live if there's none, in its own `git worktree` folder. Name both after the release and the job, e.g. `sun1-faculty` and `/workspace/sun1/faculty`.
- Never edit live `main` directly. Never work two jobs in one tree.
- Each job keeps `tools/<job>/PROGRESS.md` (what's done, what's next, PIDs running, commits) and commits WIP often, so an interrupted job can resume from the notes without redoing work.
- No version bump inside a job branch.

**2. Batch jobs into one unreleased integration build.**
- When a group of jobs is finished, make `<release>-int` off live and merge each job branch `--no-ff` in a sensible order (fixes first, then features, then UI).
- Bump `FFF_BUILD`, the title `.vtag` and `#ver` **once**, at integration, and add a HANDOFF log entry listing every merged branch + commit and what it touched.
- After merging, re-run every injector/splice tool and confirm `index.html` is byte-identical to what the tools produce, so no branch's lines were lost in a merge.
- Late jobs that come in while integration is underway go on their own branch off the int tip and are merged in the same way, followed by their tests.

**3. Validate the integration build against live, not just against itself.**
- Run every test suite on both live and int. A failure that also happens on live is "pre-existing", not a regression. List those separately in HANDOFF so nobody chases them twice.
- A failure only on int is either a regression (fix it) or a flake. Prove a flake by re-running at low load several times. Only add a guard if it's harmless outside the case it protects, and give it its own test.
- Run suites one at a time when the machine is loaded (wait while load > 6). Use free ports, kill only your own PIDs, and run long jobs detached with check-ins every 8 minutes or less.

**4. Performance and heat, every release.**
- Measure fps and CPU "heat" for each key scene on live and on int with the same method (4x CPU slowdown, mobile size, DPR 3, interleaved runs, median of 3 or more).
- Target 60 fps and no new always-running loops. Anything more than 5 heat points worse than live, or under 60 fps where live was at 60, gets traced to the branch that caused it and fixed before release.
- Report only fps and heat numbers.

**5. Walk through anything new like a player would.**
- After any new building, room, restaurant or base is built, walk through it in the build: every door, every object, every NPC, entering and leaving.
- Look for dead spots, unclear exits, cut-off art, leftover art from other rooms, missing sounds, and missing feedback. Then make it livelier with small, cheap extras that fit the story, such as a phone that rings, a dropped coin, or a line the first time a foe spots you.
- Characters are always fully hand-drawn with real poses and a matching portrait.

**6. Full playthrough before release.**
- Script a playthrough from the start of Ch1 to the end of the furthest finished content. Capture a screenshot at each step, check for page errors, and re-run any flagged step on the final code.

**7. Screenshots and video for Erik.**
- During the day, send Erik screenshots or a short video as each job finishes. That's for review, not a hold: keep working, and he'll say if he wants changes.
- Overnight, or when he says he's away, save them up and send one batch.
- For animation or sound changes, show before/after side by side, at real speed and in slow motion.
- Before publishing, collect everything new into one gallery (`review_final/`, one folder per job, `INDEX.md`, contact sheets) and send it with the test, fps and heat results and any open questions.

**8. Publishing.**
- Pushing to `main` publishes the game, so never push or publish without Erik's explicit OK. Use `git add` with specific files only.
- Never touch `index_fffonly.html` or `page.canvas.tsx.txt`, and never print or share the game URL.

## Disk and folder layout (Grok Bot, added 2026-11-30 after the v6.5.69 cleanup)

`/workspace` is one 125G disk shared by every assistant and job. After this cleanup: 38G used, 82G free. Check `df -h /workspace` before heavy work and keep at least 30G free.

**What each kept folder is**
- `ffd/`: the main clone. Every worktree hangs off its object store (about 15G). Never delete it. Its own checkout is an old branch, so never use it as a test tree.
- `fff-testenv/`: the one stable place the test scripts point at.
  - `live/` is a detached worktree of the build that's live on `main`. Rebuild it after every publish with `tools/cleanup/build_testenv.sh <new main commit>`.
  - `ext/` holds harness code that lives outside the repo:
    - Kitsune Boy test tools: `handheld/hhtools` (with `save_c1.json`) and `BANTER.md`.
    - corner tests `rc6565/h/corners/t*.py`, Jin room tests `v6564-jin/t_*.py`, and portrait `verify_wired.py`.
    - `ambsafe/p2/amb_check.py`, `c2intro/e2e.py`, and the alleycat and ngptracker helpers.
    - `ffd-idle-notes` (gangs shot harness) and the `slowmo/sh.py` perf driver.
    - A backup is in `cleanup-notes/fff-testenv-ext.tgz`.
  - `out/` is the default output for any script that wasn't given an output dir. Wipe it any time.
  - `work/` is art-pipeline scratch, e.g. cardsets redraw inputs. It's empty until regenerated.
- `pwenv/`: the Python venv (playwright etc.) behind every harness `#!` line. Don't move it, because venv paths are absolute.
- `sd/`: the SD inpaint venv and model for `tools/cardsets/sd_*.py`.
- `live-audit/`: `audit.py` (run_full j77) plus each release's building audit shots.
- `sun1/`: the v6.5.69 release round. It holds `int` (sun1-int, the same as live 111a667), `live` (v6.5.68, the previous version), `logs`, `shots`, `review_final` (Erik's gallery), `notes`, `okrun`, `overkill_base` and `hitko-timing`. The job worktrees were removed and their branches kept.
- `sun2/`: the current round. `sun2/cleanup` holds the sun2-cleanup branch.
- `cleanup-notes/`: cleanup plans (`PLAN.md`), `deleted.log` (every deleted folder and its size), `salvage/` (notes and untracked code copied out of deleted folders) and the delete scripts.
- **Unmerged work (keep until merged or Erik drops it):**
  - `c2music` (wt 957b108)
  - `ground` (mt 415ddcc)
  - `v6566hf` (c77f2cd NOTES)
  - `gangs-mergetest` (27 uncommitted changes)
- **Waiting on Erik's review:** `arcade`, `ch2ov`, `healstyle`, `postfog`, `audit_ch1cards`, `minigame-mock` (GGD-66 mockups).
- **Not fully on main, so kept:**
  - `clipbuild` (45 art files not in git)
  - `closeup-proto` (close-up prototype, not on main)
  - `cliptools` (`repl.py` not in git)
  - `sukajan` (portrait audit, may matter for GGD-179; worktrees removed)
  - `slam-audition` (audition mp3s; worktree removed, the chosen stings are on main)
- Small note/art/review folders under about 250M (`ngp-notes`, `nails-art`, `v6559-review`, `gangs-art`, `ginko`, `hitrev` ...) are cheap, so leave them unless Erik says otherwise.
- Any folder you don't recognise may be another assistant's live job (e.g. `cardanim`). Ask before touching it.

**Where the tests point**
- Interpreter: `/workspace/pwenv/bin/python3`.
- Tree under test: pass your worktree as the first argument (or `FFD` / `FFD_INDEX`). Defaults are the repo that holds the script, or `fff-testenv/live`. Never default to an old version folder.
- Live reference: `/workspace/fff-testenv/live` (`LIVE` in `tools/sun1/run_full.sh`, winsound in `tools/hitko/run_tests.sh`, kbsnd perf).
- Outside-repo harness code: `/workspace/fff-testenv/ext/...`. The cardsets/redraw scripts use `$FFD` or their own repo as the game tree and `fff-testenv/work/` for scratch.
- Outputs: always pass a log or shot dir under your own round folder. Without one, scripts write to `fff-testenv/out/`.
- Smoke check after any path change: `tools/cleanup/smoke.sh <tree> <logdir>` runs hitko, slowmo, finhold, hh, challengers, winsound and test_kboy, about 25 minutes.
- If an old script still names a deleted folder, run `tools/cleanup/repoint.py tools` to map it to fff-testenv.
- run_full j25 (`markers`): `tools/markers/check_markers.py` (rewritten in sun2, 2026-11-30): every @@FFF block BEGIN/END once and in order, no overlap, hooks once, version anchors agree.

**Safe to delete after each release (once it's live and Erik has seen the gallery)**
1. First rebuild `fff-testenv/live` at the new live commit.
2. Job worktrees whose HEAD is in main (`git merge-base --is-ancestor <head> origin/main`) and that hold nothing but `__pycache__` or `tools/ngp/shots`: `git worktree remove` them and keep the branches.
3. The round folder from two releases back. For example, once sun2 ships, sun1 goes, except `review_final` if Erik hasn't looked at it. Keep only `live-audit` plus the previous version.
4. Capture frames, raw recordings and scratch, as soon as the mp4 or contact sheet is made.
5. `fff-testenv/out/*`.
- Never delete: `ffd`, `fff-testenv`, `pwenv`, `sd`, `live-audit`, `cleanup-notes`, the current round folder, anything with unmerged commits or uncommitted changes, anything on the review list, or another assistant's running job.
- How: check merge state, dirty files and running processes first. Copy notes and untracked code to `cleanup-notes/salvage/<folder>`, then delete and append `deleted <folder> <size>` to `cleanup-notes/deleted.log`. `cleanup-notes/round2_delete.sh` does all of this.

**Disk rules**
- Keep outputs small: contact-sheet PNGs and short MP4s, never raw frame dumps. Delete capture frames once encoded.
- One worktree per job. Remove it once merged and released, and never copy the game into new "version folders".
- Keep `live-audit` plus the previous version only.
- Run heavy jobs one at a time (load gate 6) and look at `df` before starting them.

## Log (newest first)

### 2026-12-02 7:00 AM ET — main assistant — update after v6.5.71 (no game change)
- Live: v6.5.71 = pub de34122 (from `sun3-ch1-final` 1bd610e). Approved by Ernest t3350u ("Beautiful, let's publish it").
- Ernest APPROVED Spring Tide + Burn the Line (t3351u) for the next build, **v6.5.72**. In progress on a new branch `sun3-ch1-next`, cut from `sun3-ch1-final` 1bd610e, with `sun3-doubles2` (cf56976 + fixes) merged in via the sources + `tools/ch1final/build.sh`. Fixes going in: no leftover "100 HITS" counter during Ryo's hop home in Spring Tide, tighter close-up camera in the split panels, test_bw lethal/non-final cases for both doubles, perf vs live. Also rename the Ch3 card "Harbor Fox Fist" (r_harbor) to a non-fox name. Not published; it needs Ernest's OK.
- Still open for Ernest: Ember Breaker's flare art still has "fox ears"; Ryo-heavy close-ups (Ember Breaker, Detention Slip, Final Bell) are about 2x live CPU at 1x (painted2 Ryo cost; real-phone heat check pending).
- Box disk cleanup (Ernest t3352u): old test output, old review renders, caches and fully merged worktrees on the main assistant's box are being removed. Branches and commits are kept; `/workspace/pub`, `sun3-ch1-final`, `sun3-ch1-next`, `sun3-doubles2` and `/workspace/sun3/release` are kept. If you need an old render, regenerate it from its branch.
- Rules (Ernest, Dec 1-2 2026), all still binding: serious Ryo only, never the goofy/smirk face. True B&W only on the blow that ends the whole fight, at lethal contact; never on a kill while another enemy stands, or on wave 1 of a two-wave fight. Overkill slowdowns 0.3 s (+3) / 0.55 s (+5), finisher freezes unchanged. Merge manifest + checklist before every combined release. Ask before publishing; never share the game link.
- Queued after v6.5.72: Ch2 boss retune plan, post-KO Ryo position/overkill, Ch2 uniforms in the new battle animations, and new items Ernest is about to send.

### 2026-12-02 — executor (Grok Bot) — v6.5.71 — Chapter One final (sun3-ch1-final)
**STATUS: PUBLISHED Dec 2, 2026 6:40 AM ET as pub main de34122, from branch `sun3-ch1-final` 1bd610e (code + this entry), based on live main 6219363 (v6.5.70).**

Integration build `sun3-ch1-final` (worktree /workspace/sun3/ch1final) off `sun3-ch1-p7rev` 03a68b5 (= live 6219363 + the Ch1 story work). Bump to v6.5.71 (`window.FFF_BUILD="v6571"`, title `.vtag`, `#ver`) once, in e7f3e54. `tools/ch1final/build.sh` is the one regenerate step (every injector in order: p2battle, slowmo, kolines, staffroom+hh, kbsnd splice, hotelroom, nursecart, enemyroles, kcond patch_cond + fox_edit, ch1final story_edits + release_edits, kolines again); a second run is byte-identical; check_markers 11/3, 0 fail. Never hand-edit index.html: edit the sources and re-run build.sh.

**Merged (`--no-ff`, in order):**
- base `sun3-ch1-p7rev` 03a68b5: Ch1 story rewrite + patch7j nurse split fix (`sun3-ch1` 35ca12e), training exchange lines (3 Bond paths), `sun3-kofix` cfa2e78 (KO/position fix).
- `sun3-celfoe` 5143395 (4337bfd): HFB v4c, Aoi finishers (Five-Step Cut, Hundred Petal Cut, Wildfire Rush), cel foe art for bullies + bosses with worried / wince faces (close-ups only; board sprites unchanged, profile pics kept), red-on-hit fixes, fight-end-only true B&W, overkill slowdown restore 0.3 s / 0.55 s.
- `sun3-specials` 9255888 (f2ee6b5): Final Bell double (Strategic, Ryo + Aoi), serious Ryo.
- `sun3-story` fef2692 (e1bc0c3): story audit D1-D11, fox-spirit lines out.
- `sun3-kolines` 5888e36 (6d7b84e): kind-tagged last words, grade-linked Ryo replies.
- `sun3-sq` 1283cbb (ee9cf09): side-quest redesign, 1.5x roamers, giver warnings, old props removed.
- `sun3-silintro` 2ecd3a8 (bf65309): silhouette intro v4, The Illusionist + SFX, credits.
- `sun3-kboy` 8630f87 (4073977): Spirit Conditioning (FFF_COND), Kitsune BOY rework, Sota first-match fighter select.
- Own commits: 8173596 (MKO / story edits), e98876b (intro default + cleanup), 8b361bd (fox lines), 32dc44f + eef31f8 (B&W wave fix + tests), e7f3e54 (bump + source ports), c55dd47 (perf_heat.py).

**What changed in this build (own work; functions / places touched):**
- B&W fight end (`tools/slowmo/sm.js`, FFF_SM block): new `waveLeft()`; `bwFight()` now also requires `!waveLeft()`, so the killing blow of wave 1 in a two-wave fight gets no B&W (logs `bw:skip`); only the blow that ends the whole fight goes B&W. For a double (Final Bell) B&W fires on the first landing that leaves the foe at 0.
- KO lines (`tools/kolines/lines.py` via `tools/ch1final/story_edits.py`; index.html `var MKO`, `KOMKO`, `LW`, `MINIS[].out`): mini-boss cold, Gouki-loyal last words (story audit D10) with Ryo's replies rewritten to answer them (mb_field, mb_cafe, mb_art, mb_lib); `LW.chinpira1` line 3 seal -> medallion; mb2_arcade medallion; `MKO.c2_boss.ryo` "The Flame…".
- Fox cleanup: CARD_DATA Ch3 boss quote "Children of the fire and the blade.", r_harbor flavour "Flame over black water."; p2battle src comments fox-fire -> flame; S2ARC (`tools/s2/s2arc.js`) "medallion 3", "Ember, never fade away". No player-facing fox-spirit line or "Fox Fire Fist" text remains (internal ids / one code comment only).
- Silhouette intro on by default (`silOn()`: `FFF_SIL_INTRO !== 0` and no `?silintro=0`; `?silintro=0` gives the old crawl); intro_v2ref.js and test.html `?js=` removed; `<meta name="apple-mobile-web-app-title" content="The Blade and the Flame">` (home-screen name).
- Perf fix (a90df7f, `tools/p2battle/src/p2_ryo.js` `drawEnemyHi`, new local `place()`): the posed foe copy (offscreen EOC) is built only for the part that lands on the canvas, at its on-screen size (x1.25, capped at the art's own px; size quantised, the offscreen only grows). It used to be the whole figure at full art size every frame (976x2016 celfoe / hi art = 1464x2319 = 3.4 Mpx clear + draws + tint fills per frame, even in face close-ups that show only the head). Same pose, tint, fold and placement; before/after stills differ on <=0.08% of pixels (edge resampling). EB face shots 7.4-9.9 -> 4.5-6.5 ms/frame (bench_fff).
- Injector fixes: `tools/kolines/inject.py` DUO hook idempotent (capWho line was added on every run); `tools/kboy/splice_hh.py` substitutes `/*@@COND@@*/` like hh/inject.py; `tools/ch1final/{build.sh,story_edits.py,release_edits.py,perf_heat.py}` new.
- Conflict resolutions worth knowing: CARD_DATA 3-way JSON merge (celfoe); `render()` keeps both `otaChip()` and `dsArmSync`; Ryo kb sub "Ember Breaker" + "fire chose"; p2_ds.js celfoe worried/pain face line + Final Bell faceExp comment; Kitsune BOY fox lines -> `FLAME_MOOD` / `flameMood` (story text).

**Tests (on the build):** t_battle 79/79 (all 73 cards + match end / controller / fps checks); test_bw 15/15 (new: wave1, wave2, dbl Final Bell lethal); test_slowmo 115/115; test_cond 43/43; t_kolines 12/12; t_dscounter 0 fail; t_open all PASS except the known n0_ota_door flake; t_sq 195/196 (the fail is its "Kitsune BOY untouched" guard: s_boy 34 vs 32 = the 2 new Sota select lines, expected); smoke hitko 17/17, slowmo 115/115, finhold 5/5, winsound 28/32 (same 4 fail on base sun3-ch1-p7rev: no `intro_hero` sting after a won fight since the Ch1 rewrite). hh_test / test_challengers / test_kboy not run: harness /workspace/fff-testenv/ext was lost when the box was replaced. Zero page errors; no 404s.

**Perf (headless Chromium, 390x844, DPR 3; tools/ch1final/perf_heat.py; logs /workspace/sun3/release/tests/perf):** median per scene (fps / main-thread busy %), 1x and 4x CPU throttle; before = e7f3e54, after = with the drawEnemyHi fix; live = 6219363.

| scene | live 1x fps/busy | before 1x fps/busy | after 1x fps/busy | live 4x fps/busy | before 4x fps/busy | after 4x fps/busy |
|---|---|---|---|---|---|---|
| board | 60.2 / 18% | 60.3 / 18% | 60.2 / 18% | 59.7 / 73% | 59.2 / 70% | 58.1 / 78% (n=2) |
| board_hit | 59.7 / 39% | 59.7 / 38% | 59.5 / 34% | 51.0 / 75% | 50.9 / 74% | 48.2 / 78% (n=2) |
| ember_breaker | 60.2 / 28% | 59.6 / 58% | 59.4 / 56% | 54.2 / 87% | 41.6 / 98% | 41.4 / 95% |
| detention_slip | 60.0 / 24% | 59.2 / 50% | 59.0 / 53% | 55.5 / 86% | 43.3 / 90% (n=2) | 43.9 / 91% |
| hundred_fist | 60.0 / 35% | 56.8 / 56% | 57.9 / 52% | 41.0 / 99% (n=2) | 41.2 / 88% | 42.3 / 90% |
| five_step | 60.2 / 29% | 59.7 / 47% | 59.6 / 31% | 52.8 / 92% | 46.0 / 93% | 50.7 / 91% |
| hundred_petal | 60.2 / 42% | 58.6 / 59% | 59.7 / 40% | 40.5 / 96% (n=2) | 47.9 / 95% | 50.1 / 92% |
| wildfire_rush | 60.2 / 28% | 59.4 / 54% | 57.9 / 37% | 50.2 / 91% | 47.4 / 94% | 48.8 / 95% |
| final_bell | 60.0 / 30% | 57.0 / 64% | 57.6 / 56% | 47.9 / 94% | 33.7 / 96% | 38.8 / 93% |

The new specials still cost about 1.5-2x live's old close-ups (busy) and drop their own render resolution under load (od 2 -> 0.5-1), where live's stay at od 2. What's left is the painted2 Ryo at close-up size (bench: about 40% of every Ryo shot, spread over fill / stroke / gradients / texture, no single waste); cutting it means changing the painting or its resolution, so it was left for Ernest to decide. Needs a real-phone check. Heat roam (4x, 6 rooms): build 14-26% busy at 59.2-60 fps vs live 11-21% at 59.2-60 fps. No page errors, no 4xx in any perf run.

**Half-done work (NOT in this build):**
- Spring Tide (Balanced double, Ryo HFB -> Aoi HPC) and Burn the Line (Fierce double, Aoi RFG -> Ryo Ember Breaker) v1 are on branch `sun3-doubles2` cf56976 (worktree /workspace/sun3/doubles2), `tools/p2battle/src/p2_dbl2.js` + P2DBLS registry, deferred by Ernest (t3345u) to the next build; review clips in /workspace/sun3/doubles2/review/dbl_v2 (untracked).
- Rough edges: the branch is cut from sun3-specials 9255888, before celfoe / story / kboy / kolines and this build's B&W wave fix, so it must be merged onto sun3-ch1-final (sources + build.sh, never index.html by hand); no t_battle / test_bw / perf run with the two doubles yet; the cel foe faces are "P2_CELFOE-ready" but unchecked in their close-ups; Ernest has not approved the clips; add test_bw dbl cases for both (lethal contact = first landing at 0).
- Flags for Ernest: Ch3 card name "Harbor Fox Fist" kept; Ember Breaker still shows "fox ears on the flare" in its fire art; the KOMKO mini-boss replies are new writing; if wave 2 of a two-wave fight is skipped, the wave-1 kill gets no B&W.

**Ernest's rules (keep):**
- Ryo uses his serious (cold / grit) art only in specials and doubles; no smirking / goofy Ryo.
- True B&W only on the blow that ends the whole fight (never a wave-1 kill, never a non-lethal hit).
- Overkill slowdowns are 0.3 s and 0.55 s.
- Board sprites stay as they are; cel foe faces only in close-ups.

### 2026-11-30 — executor (Grok Bot) — v6.5.70 — unpublished (sun2-int)
**STATUS: PUBLISHED Nov 30, 2026 ~11:50 PM ET (main = sun2-int merge 4f4af02 + this note). Includes the painted2 perf fix (stand canvas sized to the figure, frozen victory pose, glow on figure box only, no board work under the opaque close-up, adaptive strike resolution on slow devices only, idle-time preload); 4x-CPU heat runs int 51/36/42 fps vs live 42/39/39, no hangs. Tests: t_battle 73/73, smoke 6 suites all pass, kboy 53/53; full run fails all pre-existing/flaky (see tools/sun2int/PROGRESS.md).**

Integration build `sun2-int` off live 111a667. Bump to v6.5.70 (`window.FFF_BUILD="v6570"`, title `.vtag`, `#ver`) once, here (dccedd1).
Merged (`--no-ff`, in order): `sun2-cleanup` 8752efc (test paths -> fff-testenv, `tools/cleanup/{build_testenv.sh,smoke.sh,repoint.py}`, HANDOFF disk section; tools + HANDOFF only), `sun2-p2battle` 1f9d12b, then `sun2-p2battle` 7233a1b (strike sound cues). After each merge the staffroom(+hh), hotelroom, nursecart, enemyroles, slowmo and p2battle injectors were re-run: index.html byte-identical.

**What painted2 Ryo / Aoi are (Erik t1064u–t1071u).** The player's Ryo and Aoi in battle are drawn by code (Canvas2D, ink outline, flat 3-tone cel fills), seen from behind / over the shoulder, replacing the old player battle sprite in battle only.
- Standing hero (p2_stand.js / p2_aoi_stand.js, driven by p2_live.js / p2_aoi_live.js): guard stance by default (ready bounce), relaxes to idle (Ryo folded arms, Aoi relaxed kamae) after 5 s with no card touch / play on the player's turn, snaps back to guard in 150 ms on any touch, play, enemy action or turn change; hurt on a hit, victory when the foe is down. Its rAF runs only while it is shown.
- Scales: Ryo `P2_RYO_SCALE` 0.81, Aoi `P2_AOI_SCALE` 0.77 (feet grounded). Close-ups draw the foe taller instead (Ryo `P2.FOE_K` ~1.12, Aoi 0.92).
- Board strikes: run-up, lunge, hit, return. OTS close-ups: push-in, shot, white flash, back to the board. The hero and its FX are composited after the foe, so the foe's aura stays behind the heroes.
- Controller p2_ctl.js: starts the matching hero when the battle screen is up with Ryo or Aoi as the player (ev hook + one MutationObserver on #game's class), stops it when the battle screen goes; `body.p2-live` hides `#pFig` / `#fP canvas.fig` and the player's `.spreadfig` / `.standreg` overlays only while live. Overworld and portraits untouched. Battles with only one hero (or the other hero benched) work; enemy-side Ryo/Aoi keep the old sprite.
- Kill switch: `window.FFF_P2_OFF = 1` (old sprite + old clash everywhere). Per hero: `P2_ON` / `P2A_ON`.

**Card -> shot mapping** (clashAnim / comboAnim wrappers, player side only):
- lethal hit -> finisher A close-up (held crouch, slow cut / fist), then the game's KO flash + last-kill freeze.
- a card with 3+ hits or a 3+-card combo -> triple close-up; 2 hits or a 2-card combo -> double close-up (extra hits beyond 3 land on the last beat).
- light: Ryo `r_jab`/`r_crack`/`r_gcrack`/`r_meas` or v<=2 -> board jab; Aoi v<=4 -> board slash (no close-up).
- other power cards: the first one each turn (key = `b.n`) -> single close-up; repeats that turn -> board power strike.
- signature cards (Aoi a_kote/a_counter parry, a_iai, a_still; Ryo specials) use the closest shared shot for now (card shot maps in /workspace/cardanim/ots/painted2/*_card_shot_map.md).
- non-attack cards (guard, charge, heal) keep the game's own logic; the standing hero shows them in guard.
- sound: each strike plays the card's own board-clip cues (grunt / fire / kick / slash, aligned so the clip impact lands on first contact) and the recorded combo flurry for combos; generic hit only for cards without cues.

**Safety guarantees.** Every strike promise resolves and every hit is applied exactly once: watchdog `setTimeout(dur + 2000)`, `visibilitychange` to hidden finishes at once, a draw exception finishes, a perform() setup error falls back to applying the hit; unfired impacts are applied at the end. The strike clock waits while the game's pause hold (`FFF_HELD`) is on. A tab already hidden uses the original animation. The kill-hold poll is bounded (9 s). Nothing blocks input.

**Source.** `tools/p2battle/src/` = production copies of /workspace/cardanim/ots {ots_core, ots_chars, ots_shots}.js and painted2 p2_*.js, plus p2_ctl.js. `prodpatch.py` (one-time: safety, mapping, live stop/scoping) and `sfxpatch.py` (one-time: sound cues) were applied once; later edits are made directly in src. `inject.py` bundles src (fixed ORDER) into one `/* @@FFF_P2_BEGIN */ ... /* @@FFF_P2_END */` block in the battle scope right before `root.FFF_UI = { holdShow: holdShow,` (same anchor as FFF_SM); idempotent. The prototype/dev harness and clips stay in /workspace/cardanim (PROGRESS.md there).

**Design guide:** [docs/P2_FIGURE_DESIGN.md](docs/P2_FIGURE_DESIGN.md) (figure build, posing, cameras / FX, card mapping, adding signature shots, review workflow, all of Erik's art rules and corrections, tools) — for designing Ryo's and Aoi's signature moves with Erik (t1077u).
**Next work for the main bot (Erik t1087u / t1088u):** design guide section 9 covers giving the 8 Chapter 2 gang uniform sets (yankii, yankiil, suit, kitsune, hoodie, yuhappi, rider, nightrun) the painted2 battle animations. Note: since v6.5.70, painted2 ignores the equipped uniform, so uniform wearers see the school gear in battle (code reading). 9.1 has the interim fallback. Section 10 has tips for specials and signature moves.

**Erik's art rules for these characters.** No GenerateImage / generated art (never use art/_unused_generated_DO_NOT_USE); everything drawn by code. Ryo's look is approved: do not change it. Aoi keeps the first prototype's choreography in the OTS / back view. Keep the 0.81 / 0.77 heights, the guard stance + 5 s idle, the foe aura behind the heroes, 60 fps, no new always-running loops. Old after-fight art (#vPose) is not part of these clips.

**Test changes.**
- New `tools/p2battle/t_battle.py <tree> <outdir>`: all 47 Ryo/Aoi attack cards (HP drop = sum of hit events, base vs P2), clip sounds, double/triple combos (+ flurry sound), finisher KO + match end, controller start/stop, idle relax/snap-back, power first-vs-repeat, hidden tab mid-strike, game pause hold, tab already hidden, close-up fps. Faking `document.hidden` trips the game's timer freeze, so it calls `FFF_THAW` after.
- `tools/hitko/test_hitko.py`: +6 s observation window when `_P2_ENG` (strikes run longer; all checks stay relative to the impact).
- `tools/slowmo/test_slowmo.py`: "Double hit KO close-up still plays" also accepts `p2:ots:in` / `p2a:ots:in`.
- `tools/slowmo/test_winsound.py`: compares win sounds with `FFF_P2_OFF=1` on both builds (fight sounds changed by design; strike sounds are checked by t_battle).
- j25 `markers`: rewritten as `tools/markers/check_markers.py` (BEGIN/END once and in order, no overlap, hooks once, version anchors agree); run_full j25 points at it.

**Pre-existing / harness gaps (not regressions).** `audit` (j77) imports h from /workspace/v6567/tools (deleted in the cleanup, not salvaged) -> fails on any tree. `test_shonen` needs h.py in /workspace/fff-testenv/out/shonen (restored from cleanup-notes/salvage/shonen; out/ is wipeable, so it may need restoring again): 36/36 on int. `t_hotel` and rcfix's Night Runs journal / Izakaya room-canvas checks fail on live too.

Results so far (details in tools/sun2int/PROGRESS.md): smoke on the final code all pass (hitko 17/17, slowmo 115/115, finhold 5/5, hh 125/125, challengers 30/30, winsound 32/32, kboy 53/53); t_battle 73/73, no page or console errors, close-up fps median 60.0; run_full in progress.

### 2026-11-30 — executor (Grok Bot) — sun2-cleanup (no game change, unpublished) — disk cleanup after v6.5.69
- Test scripts no longer read old version/job folders. They point at `/workspace/fff-testenv` (`live/` worktree @111a667, `ext/` copies of outside-repo harness code, `out/`, `work/`), done by `tools/cleanup/repoint.py` (671 refs in 283 files). The cardsets/redraw scripts use `$FFD` or their own repo instead of the deleted v6568.
- Deleted 37 retired folders and 17 merged worktrees (branches kept). /workspace went from 63G to 38G used. The list is in `cleanup-notes/deleted.log`, and notes are saved in `cleanup-notes/salvage/`.
- Smoke before and after deletion, all passing: hitko 17/17, slowmo 115/115, finhold 5/5, hh 125/125, challengers 30/30, winsound 32/32, test_kboy 53/53. The outside-repo extras also passed: verify_wired, corners t1, Jin t_gc, amb_check (96), c2intro e2e and cardsets.
- Open: run_full j25 `markers` has no script (see Disk section).

### 2026-11-30 — executor (Grok Bot) — v6.5.69 — published (sun1-int, Erik t1033u)

Versions: `window.FFF_BUILD="v6569"`, title `.vtag` "v6.5.69", `#ver` text "v6.5.69". Branch `sun1-int` off live `a9f63ee` (v6.5.68). main fast-forwarded to sun1-int and pushed (Erik OK t1033u, 12:17 ET).

New standing section above the log: "How releases are run (Grok Bot workflow)" (Erik t1025u), the release workflow every assistant follows.

Merged (all `--no-ff`, in order):
- sun1-bugfix 6528876 (GGD-173 f1b9eae restores: Wagashi kanban/noren, Kaji/Sada fight chars, Izakaya regulars, lookout entry + BOAT_DOOR lip, Masa shutter whenFree, Hase stock after Kampo, clinic pin fallback + extras; GGD-167 herbgrow restore + garden hints in the comment bubble; GGD-164 Coin Laundry door draw order; GGD-155 Kaneda's corridor defeat line once, after his own fight; tools/sun1 suite runners).
- sun1-overkill 12fe2bd (overkill +3/+5 KOs add 2/4 rating points, cap 6, one grade step; Overkill line on the scorecard; one win gong (result overlay's second gong dropped); slow-mo small 1.0 s @0.5x + 0.26 s ease, huge 1.8 s @0.25x + 0.42 s ease, cooldowns from the end; `tools/slowmo/sm.js`).
- sun1-lotus 2fb1dfb (challengers fight as the selectable fighter; HH.look may only recolour; mirror matches swap the CPU trim (`MIRROR` in S2ARCFIGHT); challenger decks/bios name Masque/Ironclad/Long Fang).
- sun1-challines f295241 (each Ch1 challenger says one line after a handheld match: `HH_C1L`, `hhC1Line`, pushed first in `hhAfter`; `NM.glitch` = Kōno "Glitch").
- sun1-kboy 86461fb (Kitsune Boy: Shut off switch, START pause / SELECT controls, A/B result, warm Again, boot, press-in, speaker filter, desk hints, mini screen; tools/hh/hh.js + hh.css, s2arc.js).
- sun1-faculty d7e2950 (Staff Room look lines plain text, comment() strips markup; 4-room annex with variable-size painted rooms (Principal / Entrance / Staff Room / Print Room labels), note -> Print Room stash, enemy first-notice lines, phone ring waits out the key toast, chair kid walks round the desk; 7 additions: VP desk phone + second-visit line, Print Room pin, paper trail, Aoi line in the Principal's office, copier tournament flyer, rummager yen drop, fight-start lines; tools/staffroom/sr.js).
- sun1-hitko f31bfe9 (single-red KO flow, time-based hit fade, group-KO pop-back fix; Erik approved) and 9f53ac4 (timing tweak, Erik t1029u: last-kill hold 1600/1000 ms, ease back 500*K, music at 500, OKT.huge.out 600; sm.js + test_slowmo.py).
- sun1-kbsnd 4855a54 (Kitsune BOY sounds; tools/kbsnd/splice.py regenerates its index.html blocks).
- sun1-perf ec184d3 (Kitsune BOY VS intro skips the hidden arena frame under its opaque background, pixel-identical, ~38% cheaper draw, `FFF_HH_INTRO_FULL=1` restores it; early-end banner fix: hh end() calls G.hush() so no ROUND/FIGHT! call-out sits under YOU WIN!, live had it too).
- sun1-int own: finHold() + fight() guard: no roamer notices/chases/joins during Gouki's finale or in the Neon Game Center (tools/sun1int/test_finhold.py). ngpgouki root cause was harness/load (foyer roamer engaging during to_arena teleports), not a merge regression; guard kept as harmless.

Merge notes: only root PROGRESS.md conflicts (kept both). challines + lotus edits were index.html-only; ported into tools/hh/hh.js and tools/s2/s2arc_fight.js so hh/staffroom injectors are byte-identical on this tree.
Tests, heat/fps and the Ch1 -> Neon Game Center playthrough: see tools/sun1int/PROGRESS.md. Final (f2847c9 code): hitko 17/17, slowmo 115/115, finhold 5/5, challengers 30/30, cheats 94/0, hhplace 166/166, earlier on a2f71ab: test_kboy 53/53, hh 125/125, hhch2 123/123, shonen 36/36, hhsp 41/41, healstyle 41/41, winsound 32/32; playthrough 26/26 (mb_art finding = dialog waiting on OK, false positive).
Perf vs live (quiet box): world walks all ~60 fps (Staff Room walk 60.0 vs 59.8, +0.5 heat; perf_world's old 49 fps was a roamer fight in the sample, PERF_PEACE=1 now); battles int 57.0/57.3 fps, 37.1/38.1 heat vs live 56.8/56.9, 40.5/39.1; Kitsune BOY Again 55.0 vs 44.8 fps (heat 96.8 vs 72.0: the window now holds the VS intro, kboy design), Shut off 52.2 vs 51.4 fps.
Review gallery: /workspace/sun1/review_final (INDEX.md, 34 contact sheets).

### 2026-11-29 — executor (Grok Bot) — v6.5.68 — unpublished (v6568-int)

Versions: `window.FFF_BUILD="v6568"`, title `.vtag` "v6.5.68", `#ver` text "v6.5.68". Branch `v6568-int` off live `5a2a5ab` (v6.5.67). Not pushed. Not published.

Merged (all `--no-ff`): v6568-noguard 3cfaeb8 (Cover Up is a plain Guard 2 for everyone; shields start at Guard 0), v6568-studentpics bf99922 (painted student busts), v6568-nursecart 7281c5a (Ryo walks to the nurse cart before the first wrap, `@@FFF_NC_*`, `tools/nursecart/inject.py`), v6568-nodroppop 7ab688f (enemy drops skip the centre +1 pill; `tools/nodroppop/check_nodroppop.py` runs from every injector), v6568-nopinch 30dd57a (manual pinch zoom removed; `FFF_ZOOM` is a fixed-1 stub), v6567-elev 734a667 (GGD-148 hotel elevator: doors close on them, rest in the dark, step out), v6568-staffroom dc0bba1 (GGD-107 On-Call Room, Sota's key quest, 6-room annex `/* SR_BEGIN */`, challengers locked until the lesson, Rin/Kaito/Haru/Yuto in their own rooms), v6568-slowmo f6a1ec1 (GGD-149 overkill small/huge slow-mo + last-kill cine + Ending B overlay for story wins, `tools/slowmo/inject.py`, `FFF_SM_OFF=1` kill switch).

Merge notes: only root PROGRESS.md add/add conflicts (kept both) and the elevator branch vs live's cherry-pick of the desk-bubble fix (hr.js comment -> elev, test_hotelroom -> live's dlgArm-aware version, HR block re-injected). Every injector (staffroom/hh, hotelroom, nursecart, apply_roles, slowmo) re-run on the final tree: byte-identical. sh.py / run_media.sh from slowmo left untracked.

Test-side updates (game untouched): cheats/portraits/outline follow the staffroom rooms and chat-first Play; escint, amb_check, hotelpull/real.py (stealth+hotelpull), ofuda, escint/auto press the Ending B Continue (`.smres .smr-go`); real_win budget 40 s; ngp_test takes `NGP_PORT`.

Known, pre-existing (same code in live 5a2a5ab), not fixed tonight: rcfix 20/29 and healstyle 38/40 are features dropped by f1b9eae (audit: `tools/int6568/f1b9eae_dropped.tsv` — Wagashi kanban/noren art, s2LtFoe Kaji/Sada battle chars, lookout entry, Masa shutter whenFree, Hase medical stock after Kampo, c2QT S2-phase pin fallback, Izakaya regulars, herbgrow). Herbgrow port parked on local branch `herbgrow-restore` b195879 (Sunday list). t_hotel calls the removed `j6_rest_kh`; kampogoons has a stale "FFF_BUILD unbumped" guard; baseexp K8 outfit carry sheets 79/80 (also on live).

Tests: p1/full/tail logs in /workspace/v6568/int_logs. turfevents heat vs live 5a2a5ab: fps 57.9 vs 58.1, heat 71.7 vs 71.6 (pass). hotelpull 'turn: they look back to the door when Ryo leaves' failed once in the parallel full run (load); re-run alone: int 2/2 PASS, live 2/2 PASS (load-timing flake, not a regression). Post-bump smoke: ch_smoke + check_markers.


### 2026-11-29 — executor (Grok Bot) — v6.5.67 — unpublished (v6567-rc)

Versions: `window.FFF_BUILD="v6567"`, title `.vtag` "v6.5.67", `#ver` text "v6.5.67". Branch `v6567-rc`. Not pushed. Not published. Live remains `origin/main` `2e63b0c` (v6.5.66). No Chapter 2 playthrough — Erik is doing that himself.

- **Double Shot** fires on B / SPECIAL alone when the cheat is loaded, unused this match, and the bar is at 30%+ but not full. A full bar is the normal special; A is always a normal attack. Cheat-card / help text say "press B (SPECIAL)". Glitch AI and the tell are unchanged.
- **Hotel desk:** tapping Ms. Kanda's bubble opens Rent (the use point stays at the counter; a far tap walks up). "Rent a room" greys out when both are already at full HP/SP (`P6.restFull` is exported again). Those two fixes were cherry-picked from v6567-elev (`bf9314b`, `166600c`) without merging the elevator-rework branch. The lobby elevator ride already on this branch was left as-is.
- **Six street fixes** that a later module re-inject had dropped were ported back into the s2 sources and guarded by `tools/s2/check_v67.py`: the udon / Wagashi / Minato-sō comments and the lane-tree move, the south Wagashi door gated (`S2.SOUTH_DOOR`, no second door), the Hase Repair sign and short Minato-so banner, the quay garage as a tap-only rect, Masa's pin inside the depot yard (map and journal), and the Booth 4 tap queue. Shopfront taps now enter Hase Repair, the Minato-sō lobby, and the garage.
- **Kitsune-no-Yu door:** the two domino players are left out until their kneel is redrawn (next release). The two standing door guards stay.
- **Heat and memory were both waived by Erik for this release only.**

Checks on the bumped index's predecessor (`1623294`): markers 41/0, cheats 94/0, hh_test 123/123, hhch2 123/123, stealth 125/125 (2 door guards), hotelroom 37/0, v67fix 18/18, udonborder 44/44, hotelpull 132/134 with two guard-overlay flakes that passed 8/8 on a section rerun. Key-spot fps (native, two reps) 59–60 on every key / room / walk spot (gates 58 / 55 / 50).

### 2026-11-28 — executor (Grok Bot) — v6568-cardsets (not merged, not published)

#### Yankii first-set: abandoned cut-and-paste; full-figure GenerateImage pipeline (not yet sendable)

e866087 is still not sendable to Erik. Compositing garment pieces into official pixels is the t716u overlay method. Stopped that approach.

How earlier painted portraits were made (v6564-sukajan / v6564-angry, Gōda, Nurse Shiraishi, Punks, etc.): GenerateImage at 3:4 (raw 864×1152), official art as pose/style ref, sprite as costume design ref, then LANCZOS to target and webp q78–82. Notes: tools/sukajan/NOTES.md, tools/angry/NOTES.md. Original Ryo/Aoi card art lands in c426b3e (v4.32) as finished cels; we are matching that look, not that old pipeline.

New yankii frames follow the sukajan/angry pipeline on the *whole figure*. Scratch: `/workspace/v6568/review_cardsets/repaint/` (ref/, raw/, cut/, cmp/, draft_preview.png). Script: `tools/cardsets/process_repaint.py`. Notes: `tools/cardsets/REPAINT_NOTES.md`.

Draft (same 1488×1596 layout) is at `/workspace/v6568/review_cardsets/repaint/draft_preview.png`. It is **not** ready for Erik: no holes/cut-edges/cropped heads/leftover sailor, coats and skirts read as complete garments, but the style is still cleaner modern anime than the official painted cels, faces are close rather than exact, some poses drift, and Aoi's 天上天下 is garbled on slash/rising. Do not replace `first_set_preview.png` or mark FIRST_SET_READY until a 2× self-check would hold up next to the default row. FFF_BUILD not bumped. Not published.

### 2026-11-28 — executor (Grok Bot) — v6568-cardsets (not merged, not published)

#### Yankii first-set preview revision (open coat / pose-following skirt)

Parent rejected e1de8f2: Ryo's coat read as a flat apron between the legs, Aoi's skirt was a stiff trapezoid, and the long garments did not join the torso (same bug as Erik t718u/t719u on the map sprites). Preview regenerated at the same layout after a painter rewrite. Still yankii only — do not draw the other sets until Erik approves.

- Preview: `/workspace/v6568/review_cardsets/first_set_preview.png` (also `tools/cardsets/first_set_preview.png`). Ready note updated in `tools/cardsets/FIRST_SET_READY.txt`.
- Ryo: open tokkōfuku, two side front panels to the knees/shins, darker back tail only in the leg gap, lining + 天/下, official torso folds kept, join blends without smearing the old hem ink. Haymaker: 5× cap + stepwise unsharp, official head kept (coat no longer painted over the face). Still the softest frame.
- Aoi: sailor collar no longer left as official green; white coat continuous through the waist; navy skirt hangs from the jacket hem with fanning pleats; coat tails forced open so the skirt shows in the middle. At 2× preview zoom the white hanging panels and skirt hem are improved but not yet official-cel tight (paper-like flaps, hard hem, some scabbard fragments).
- Faces, hair, hands, blade, fire and FX unchanged (official pixels). Painter: `tools/cardsets/paint_costume.py`. Tests: `python3 tools/cardsets/test_cardsets.py` ALL PASS. `FFF_BUILD` not bumped. No fps/heat (no battle art in index.html). Not published.

### 2026-11-28 — executor (Grok Bot) — v6568-cardsets (not merged, not published)

#### Yankii first-set card-battle preview (Erik t715u, t716u)

Quality-gate preview is ready. Do not draw the other seven sets until Erik approves.

- Preview: `/workspace/v6568/review_cardsets/first_set_preview.png` (also `tools/cardsets/first_set_preview.png`). Ready note: `FIRST_SET_READY.txt` beside it.
- Yankii only: Ryo tokkōfuku + Aoi sukeban. Each: idle, 2 board attacks, 1 special, next to the default card art.
  Ryo: `ryo_plain_fig`, Street Jab (`ryo_jab` f4), Haymaker (`ryo_haymaker` f4), Fox Fire Fist (`fff_charge`).
  Aoi: `aoi_blade_fig`, slash f4, rising f5, Hundred Petal Cut stand-in (`aoi_flurry` f5).
- Painted with `tools/cardsets/paint_costume.py`: school clothes removed from the official poses; new yankii garments painted in as the clothing (long coat / long skirt, sarashi, lining, 天上天下, hachimaki). Faces, hair, hands, shoes, blade, fire and FX stay the official painted pixels. Palettes from tourney `SPEC.ryo` / `SPEC.aoi`. Designs from `/workspace/v6568/review_tourney/uniform_sets.png`. Does not call `SPEC.ryoFig` / `CL.ryoP`.
- Quality: likeness matches the default card figures. Long coat-tail / skirt-hem extensions are a first-pass silhouette (geometric flaps) and are not yet at official cel fold quality. Ryo haymaker is the roughest frame. Note this to Erik with the preview.
- `FFF_BUILD` not bumped. No battle art baked into `index.html` yet (no fps/heat run). Not published.

### 2026-11-28 — executor (Grok Bot) — v6568-cardsets (not merged, not published)

#### Card-battle transmog (Erik t715u, t716u)

The player's equipped gang uniform set must also show in the CARD BATTLE, as new hand-drawn bodies for Ryo and Aoi — every board clip, pose, and signature — at the quality of the existing card-battle art. **No overlay.** The existing uniform-over-clothes painter is `SPEC.ryoFig` / `SPEC.aoiFig` and `CL.ryoP` / `CL.aoiP` in `tools/yk/yk.js` (~49–66 and ~607). Do not reuse it. Inventory: `tools/cardsets/ANIM_LIST.txt` (copy at `/workspace/v6568/review_cardsets/ANIM_LIST.txt`).

Runtime swap: `FFF_CBSETS` (`tools/cardsets/cbsets.js`, injected after `ofApply`). Keyed off `ofEq(ch)`. Variant key `cb_<who>_<set>_<base>`. Default keys are never overwritten (school-uniform fights stay pixel-identical). Sets: yankii, yankiil, suit, kitsune, hoodie, yuhappi, rider, nightrun (same ids as the map prize-counter sets).

Quality gate: first set (yankii) idle + a couple of attacks and specials, next to the default card art, goes to `/workspace/v6568/review_cardsets/first_set_preview.png` + `FIRST_SET_READY.txt`, then wait for Erik before drawing the rest. Inventory + FFF_CBSETS swap landed in 9f37caa, before the yankii preview (see the newer log entry). Tests: `python3 tools/cardsets/test_cardsets.py`. Do not bump FFF_BUILD.

---

### 2026-11-28 — executor (Grok Bot) — v6568-tourney (not merged, not published)

#### Rewind cheat + Jun semifinal (Erik t758u / t760u / t761u)

- **Kurosawa “Rewind” Jun** sits in the **semifinal** slot (`TN_ECON.bracket` … kyoko, jun, max). His prize is the REWIND cheat, **not** a token, so `firstRunMax()` / `UNI_COST` stay **14**. Own art: `world/tn_junY_{walk,idle,map,fig}.webp`, `portraits/tn_jun_neutral.webp`. Previews held at `/workspace/v6568/review_tourney/jun/` for the batch.
- **REWIND resets a loss** (it does not undo an exchange). When Ryo’s HP hits 0 and Rewind is equipped and unused, the match freezes on a glitchy static frame. A large flickering **REWIND** button is centred, with a smaller **Accept loss** under it (hit areas ≥ 44px). A visible ~4s countdown then auto-accepts the loss. Both buttons ignore taps for the first **500ms** (same idea as `armGuard` / `ST._leaveGuard`) so a panic tap at KO cannot fire them. Accept: short VHS scrub, “SIGNAL LOST — REMATCH!”, both sides full HP, wins 0–0. Decline or timeout: the loss stands.
- **Limit:** once per tournament run (`SAVE.arcTok.tn.rwUsed`). Outside the tournament, once per session (`FFF_CHEATS._sessUsed`). The prompt only appears if Rewind is equipped (`h.cOn === 'rw'`) and that limit is still unused.
- **Jun** uses Rewind on *his* first loss automatically (Glitch-style flicker tell, then the same rematch), so the player learns what it does. After Ryo beats him: cordial confrontation (“We saw the flicker. Relax, we won’t tell, but you owe us.” / “Takes one to know one.”), then the **CHEAT ACQUIRED** card (`Load into Handheld` / `Save to Cartridge Case`). `G._rawStep` stays the raw fighter `step` (never the Rewind wrapper) so `resetCtrl` and the shonen hitstop tests can drive or restore it without recursing. Hooks are compatible with v6568-cheats (factory wrap, `#gfind` card, `HH_CHEATS`, no edits inside `aiThink` / `stepF` / `G.draw`; do not merge that branch).
- **Challengers codex / Jun art (merge dependency on v6568-challengers @ 02a4e0f, not merged here):** Jun's stable keys are `CAST.jun` id `jun`, npc `tn_jun`, sprite prefix `tn_junY` (`world/tn_junY_{walk,idle,map,fig}.webp`), portrait `tn_jun_neutral` (challengers also adds `tn_jun_angry`). v6568-challengers already has a codex entry (`id:'jun', ch:2, npc:'tn_jun', sp:'tn_junY'`) and its own Jun art on the same filenames. **This branch's Jun sheets are placeholders (a teal recolor of the Takeru sheets, portrait recolored from Takeru).** On merge take challengers' versions of those 5 binary files (add/add conflict: `git checkout --theirs world/tn_junY_*.webp portraits/tn_jun_neutral.webp`). No codex code lives on this branch; keep `CAST.jun.npc/pre` and the bracket id `jun` unchanged so the codex keys stay valid.
- **Cheats-branch API (v6568-cheats @ 2ea043b, do not merge here):** REWIND is `HH_CHEATS.rw = {n, fx, how, cd:'KO · RW', body, won, lock, mark:'RW'}` (registered by `rewind.js` `ensureTable()`, fills missing fields only). The CHEAT ACQUIRED card goes through `FFF_HH.cheatCard(id)` when present (holds the dlg lock), else the local `hhCheatCard`. Jun's tell calls `FFF_CHEATS.tell(g, E, t, {k:1, label:'CHEAT CODE?!', flicker:true})`; a local adapter fills `tell`/`hhCheatCard`/`CHEATS` only when absent, so the cheats branch's versions win at HH boot. Cartridge Case tiles iterate the registry (no hardcoded Double Shot / REWIND tiles). On merge, take cheats' `hhCaseTiles` for that block.
- **Aoi** never tells anyone. After the confrontation her stance is only to Ryo: Strategic “It’s a tool. Use it smart, not often.”; Fierce “I’d rather lose clean than win like him.” (stays loyal); Compassionate “Just don’t let it change you, Ryo.” When the *player* uses Rewind: Fierce “Don’t make a habit of that.”; Strategic “Smart. That’s what it’s for.”; Compassionate “Just this once, Ryo. Please.”

#### Team-set, tokens, and merge notes (Erik t709u / t714u / t737u)

- **Team-set rule:** a prize-counter purchase unlocks a matched Ryo+Aoi pair. Ownership is global (`g.of[k]` / `ofOwned`); one buy, both can equip. `FFF_TN.hookP6` / `buyUni` already follows this — do not split ownership per character.
- **UNI_COST = 14** in `index.html` (and the `var UNI_COST` line in `tools/s2/s2p6.js` so the unisets test stays aligned). First-run max Chapter 2 tokens = 7 wins × 1 + 1 flawless + 2 cheater + 4 cabinet bonuses = 14, i.e. exactly one uniform set. Tokens are `SAVE.arcTok`, listed in `fresh()` so `load()` keeps them, and in the main `ngKeep` list so they carry into NG+.
- **For whoever merges:** once these uniforms are in, re-run `v6568-cafe` `tools/cafe/paint_carry.py` for the kitsune, yuhappi and nightrun carry sheets. Do not merge this branch, do not publish, do not bump.
- **Wired in index.html (WIP):** `FFF_TN` is inlined after `FFF_UNISETS` (quest flow Shin → Takeru + crowd → Nene, Gan, Ren, Kyōko → cheater MAX at the fighter cabinet; `hookTokOf` zeroes the old yen `tokOf` / `TOK_REPEAT_MAX`; seating and companion step-aside; `cabPlay` only gains `opts.hh` via `Object.create` — sting / kill / fgMus / cue paths are untouched for v6568-sounds). Handheld one-match returns `(HH || G.stage >= 4) ? 'win' : 'clear'` in `index.html` and `tools/s2/s2arc_fight.js`. Sakuraba Emi is the sixth Ch2 handheld player at Karaoke Kitsune (`HH_CH.emi`, `HH_ORDER2`, purse ¥30, cap 3, sit [960, 680], talk [960, 762], room id `c2_j6_kara`, Blue Lotus / rush / showboat).
- `review_tourney/CHARACTERS_READY.txt` and `characters.png` are the authoritative CAST (do not revert to the earlier research roster).

#### Design: transmog, tokens and tournaments (Erik t706u-t711u)

Decided by Erik, 2026-11-28. This is the plan the prize counter, tokens and tournaments build toward; prices live in ONE table (`TN_ECON` in tools/tourney/tn.js) so they can be retuned in one place.

- **Transmog looks:** 5 chapters with about 3 transmog looks each (~15 total), plus the gang uniforms and a few secret looks. Each chapter has 1 look that is exclusive to New Game+.
- **Tokens carry into NG+.** A first run affords about 3-4 transmog pieces across all 5 chapters. The first transmog piece becomes affordable around Chapter 3. Chapter 2 cannot afford any transmog piece (every transmog price is above Chapter 2's maximum token total).
- **Tournaments:** each chapter gets 1 tournament at a different venue, ending with a cheater or a champion. NG+ adds a harder Champion's Cup in each chapter, with that chapter's NG+-exclusive look as its prize.
- **Chapter 2 prize counter:** each gang has exactly 2 unique uniforms. A first run's Chapter 2 tokens buy only ONE of the two; the other waits for NG+ (tokens carry over). Gang uniforms stay locked to the gang chosen for the run. **No accessories** at the prize counter.
- **Arcade tokens (Chapter 2):** tokens come from the fighting-cabinet tournament at the Neon Game Center: the top-player challenge, then 4 rivals plus the cheater, approaching Ryo at the cabinet one at a time (Gwent style: each walks up, a short challenge line, the fight, then the next steps up). Payouts are tokens only: a payout per win, a flawless-win bonus and the big payout for beating the cheater. Never yen, never betting. The other cabinets give only a small one-time replay bonus.

### 2026-11-28 — executor (Grok Bot) — v6568-alleyjoin (unpublished, no bump, not pushed)

Erik t772u / t773u: the Ch2 alley join (backing Nails / the Punks, then joining). The lieutenant is Flip (`n13flip`). The spokesman is a Sukajan Punk (`c2_punk`). Branch tip at this write-up is current HEAD on `v6568-alleyjoin`.

**What changed (no version bump):**
- Cinematic 1 (`FFF_NALLEY`): after the clash the spokesman is claimed out of crew AI and walks in from off-camera (no pop-in). No handshake / no hand-clasp canvas. Question is "Join them" / "Walk away". Walk away: he strolls off-camera, lock releases, flags unchanged (`run_fac` stays unset).
- Cinematic 2 (13u `cutStart`, YES / Punks only): fade through black; the spokesman is removed while the screen is black (t773u: no walk-out on yes). Camera starts up the alley on Flip and follows him down. Ryo: "Hold on. Who are you?" Then the existing MGS-style `charIntro('n13flip')` card (FLIP / Nails' Lieutenant / "Nails speaks through him."). Flip: "Flip. Nails' right hand out here." then the existing Arcade lines. `CUT_HOLD` keeps `W.cutRun` so the 8s stuck-lock guard does not drop the lock mid-walk. Camera, input lock, letterbox bars and the Skip button all release when the quest ("Meet Nails") starts. Saved `e.n13 === 'cut'` still resumes cinematic 2.
- Other crews (YES, no Flip follow-up): same walk-in and question; he walks off after lock-in. Flags (`run_fac`, `lockAsk`, `n13`, `icard`) keep their meaning.
- `CHAR_INTRO.n13flip` + `INTRO_CUE.n13flip = intro_mini`. Flip already had his own portrait (`flip_neutral`).

**Tests (America/New_York):** t12 ALL PASS (Join them / no clasp / walk-away / resume). t_resume ALL PASS. Flow logs: yes / no / Hustlers-join all release cleanly (cut/dlg/bars/skip/fade/man gone; yes sets `run_fac=arc`, `n13=meet`, `icard.n13flip=1`). Lane: markers, na_t11, verify_wired, ch_smoke, s2 167/167, no_old_art, c2intro_e2e, escint 20/20, gangcam 40/40, rcfix 31/31. na_t13 first run timed out under load; retry 83/83.

**Perf (4x CPU, dpr 3, 3 interleaved vs live 2e63b0c):** cinematic 1 median fps 60.0 live / 59.5 branch, heat 76.0 / 74.3 (delta −1.7). Cinematic 2 median fps 59.7 / 58.8, heat 70.8 / 70.3 (delta −0.5). Both under the +5 heat gate; fps at/above the 58+ key-spot gate.

**Review media:** `/workspace/v6568/review_alleyjoin/` (INDEX.md, alleyjoin_yes.mp4, alleyjoin_no.mp4, flip_card.png, join_question.png, stills). Not published.

---
### 2026-11-28 — executor (Grok Bot) — v6568-turfevents (not bumped, not pushed)

Branch `v6568-turfevents` off `v6567-rc`. No version bump. Do not push.

**Erik t770u / t771u (GGD-74 related, no takeover regress):** In Ch2, before/around Four Corners, a random street event showed two rival gangs together (orange + purple) harassing a pink-haired lady. The faint line was the civ cower, `I don't have it…` — it *is* a `c2ev` harass, not a scripted border clash. A second shot at the Chuo Shotengai arch had a purple player-crew Punk (`Nails says this curb is ours.`, `!` marker) standing with an orange rival as if they were the same side.

**Fix (`FFF_TURFEV` IIFE, after `FFF_QS`, before `FFF_NALLEY`):**
- Yankii / `*g` ids (`c2_punkY1..3`, `c2_punkg`, …) are aliased into `G38T.FAC` / `LET` / `CALL` / `C2CALL` / `NM` / `PT` so they are never a missing-faction fallback (and never default to Punk for another gang).
- `g38tFacOf` uses the same alias.
- Wrapped `FFF_C2EV_IN.spawnEvent` (and `FFF_C2EV.force` / `.talk`, which closed over the pre-wrap function): one gang per event; scrub leftover rival (and the player's own crew in a rival scene) within 200 px; refuse the spawn if a protected Four Corners post / clash / quest crew is in that shot (those men are never dropped).
- After a Four Corners street is taken (`zone.won()`), events in that rect are excluded (`turfev_*` on `EX_RECT`) and live ones are dropped. The existing QS `exSync` / `purge` (all quest streets once the Punk run is given) is left alone.
- Tick rides `c2Frame` at 1 Hz. No new loop.
- Speaker / portrait for the choice card uses the event gang's name and fig, never a Punk portrait on a Hustler/Suit/Rider line.

**Tests:** `tools/test_turfevents/test_turfevents.py`. Review shots: `/workspace/v6568/review_turfevents/`.
### 2026-11-28 — executor (Grok Bot) — v6568-rooms (not bumped, not pushed)

Branch `v6568-rooms` off `v6567-rc` (`b7a09ec`). Worktree `/workspace/v6568/rooms`. Version still `v6.5.66`. Not pushed. Not published. CAF_GRD patrol logic not touched.

**Ch1 cafeteria + storehouse side-quest last box (Erik t728u / t731u):** `sq_riku` / `sq_yuto` `need` 3 and 4 → 10; offer lines "Clear ten." New roamers so the last n9Slam box cannot be filled from the original 3 rooms (cafe: line+kitchen+dining = 8; field: bay+lockers+track = 8) but can from the full post-refill set (cafe 16, field 19). `dgFoeSpots` + `R.foesRf` for post-clear-only roamers in dining / cooler / dock / dish / bakery / track / booth / bay(+1). Regular `foes` +1 in line, kitchen, lockers, trainer. Crate rooms stay guard-only during Lunch Duty; bay arrival stays a pair. Tests: `tools/rooms/test_rooms.py` 22/22, `test_baseexp` 67/67, `test_lockeramb` 29/29, `verify_wired` PASS. Perf vs live `2e63b0c` (1x heat −0.7 to +0.8; 4x fps 59–60, mean heat −3.8 to +3.4). Media: `/workspace/v6568/review_rooms/`. Notes: `tools/rooms/NOTES.md`.

---
### 2026-11-28 — executor (Grok Bot) — v6568-cafe (t722u / t729u, not bumped, not pushed)

Branch `v6568-cafe` at `/workspace/v6568/cafe`, off `v6567-rc` (`b7a09ec`). Tip after this notes commit. FFF_BUILD not bumped. Not pushed. Not published. Live compare: `/workspace/v6567/live` @ `2e63b0c`. Not touched: `index_fffonly.html`, `page.canvas.tsx.txt`, the v6567-rc integration tree.

**Playtest (Erik t722u / t729u):** crate-room patrol walks at 81 px/s with a 0.3 s "?" telegraph and a 1.0 s look-back at every corner; first front-spot still barks BACKUP! (4 Ch1 foes); a second spot (saved in `cafS().sp`) does too. `grdConeOff` on defeat, so the cone stays gone after leave/re-enter/save-load. Unreadable flour "F" on dock and bakery sacks replaced with a handmade wheat-ear tag (小麦粉).

**Carry sheets:** the first-aid wall box already had handmade reach/lift frames (`wkitryo_*`, v6.5.32 `afd0b2e`). Cafeteria `cf_crate` and storehouse `sf_hurdle` still used a static `.wcarry` overlay on the normal walk. This branch adds 8×4 `carry` / `hcarry` sheets (school plus hoodie, rider, suit, sukajan, peacoat, oilskin, mariner, yankii, yankiis, yankiil for Ryo and Aoi); `place()` uses those gaits and `cafCarryEl` / `fldCarryEl` skip the overlay.

**Open — after the tourney uniform merge:** do not paint Syndicate Runner (`kitsune`), Yu Happi (`yuhappi`), or Night Run (`nightrun`) carry/hcarry sheets on this branch (those walk sheets / `OF_KEYS` are not in v6567-rc). Re-run `tools/cafe/paint_carry.py` once those uniforms merge.

**Tests (America/New_York):** `verify_wired.py` PASS. After the hurdle-sheet commit: `SECT=DRHQLSCO` 50/50 PASS, `SECT=GK` 28/28 PASS (K8 44 carry+hcarry keys, K9 crate lift uses `carry` with no `.wcarry`, K10 hurdle lift uses `hcarry` with no `.wcarry`).

**Perf SET=2** vs live `2e63b0c`, interleaved, 2 reps at 1x and 4x (logs `/workspace/v6568/review_cafe/perf_set2.json`). Scenes: patrol rooms (cooler/dock/bakery), track, long walk, plus crate-carry walk on the Dock and hurdle-carry walk in the Showers (live still uses the CSS overlay; branch uses the baked sheets). Gates all pass: rooms 55+ fps (min branch 59.4), walks 50+ fps (min branch 59.3 on crate-carry at 4x), 4x heat no more than +5 vs live (worst mean delta +1.0 bakery_guard; worst single-rep +3.6, still under). Crate-carry 4x heat −0.4 vs live; hurdle-carry 4x heat −3.2. Heap ~56–61 MB both sides.
### 2026-11-28 — executor (Grok Bot) — v6568-dlgpos (not bumped, not pushed)

Branch `v6568-dlgpos` off `v6567-rc`. Version still `v6.5.66`. Not pushed. Not published.

**Ch1 Nurse's Office desk map (Erik t726u):** during the cafeteria hand-in (`QTALK.q_mb_cafe`) the school map card (`#qmap`, red Xs + gold SE circle) is `position:fixed`. Auto-dock (`dlgPickSide`) was sending some speakers' `#wdlg` to the top, covering the map (and the hanging name/bust). The line Erik snapped — "A hunch with an empty corner to test. Stop trying to skip the test." — is Aoi's; her later lines docked top, Ryo's and the nurse's stayed at the bottom. The name was hidden under the map, which is why it looked like Ryo.

`dlgCardUp()` already pinned the box to the bottom for `#hscmp` / `.dlgcard`, but it used `offsetParent !== null`, which is null for `position:fixed`, so `#qmap` was invisible to the check. It now treats a visible `#qmap`, `#hscmp`, or `.dlgcard` (not class `out`) as a card, including fixed elements via `getClientRects`. `@map` is only used in this Ch1 scene; no other Ch1 `@pic`/`@photo`/`@card` picture cards. Deliberate non-card top-docks are unchanged.

Test: `tools/dlgpos/test_dlgpos.py`. Review shots: `/workspace/v6568/review_dlgpos/` (not sent to Erik).

### 2026-11-28 — executor (Grok Bot) — v6.5.67 unpublished rc (draft, not bumped, not pushed)

Branch `v6567-rc`. Code tip of the merges: `2e5d11c`. This notes commit sits on `ee09265` (transmog design). Version still `window.FFF_BUILD="v6566"`; title `.vtag` / `#ver` still "v6.5.66". Not pushed. Not published. Do not bump until final integration (later: `v6568-hhsp` which includes hhch2, `v6568-tourney`, `v6568-cardsets` — not merged, not waited for). Base is live `2e63b0c` (v6.5.66). Not touched: `index_fffonly.html`, `page.canvas.tsx.txt`.

**First-pass 12 fixes (472f546, plus 047717c propHide and b897f3f tests / Booth 4 whenFree; depot setup fde4cd6):** Lucky 7 own front + closed line; no south Wagashi door; Kampo herbal signs (`propHide` every copy at a spot, including leftover `noren_4` / `vsign_7`); Hase sign + short Minato-so banner; h_east dumpster on the lantern lane with a walkable hide; Glitch in Showers; garage tap-only (walk-in door rect moved off the strip); ramen / izakaya unchanged; no Shonen effects trim; depot pin on Masa; Booth 4 queue (B4Q, whenFree fallback, 20s stale drop); cabinet pills wait for the QUEST COMPLETE banner.

**Cherry-picks and merges (in order):**
- hf-aoi `35f2b25` / `24ed99e` cherry-picks (`623001f` / `edd399f`); `inject.py` no-op.
- `v6568-students` @ `7e0763c` (Erik approved; already contains `v6567-enemy` @ `a7a0a00`) — `55a52ec`. No separate enemy merge.
- `v6567-outline` @ `d2aaabb` (hit rects back to live except Kampo pots) — `a2d2c68`.
- `v6568-saeki` @ `c2a7315` (Hall Monitor Saeki stays 20 HP; Write-Up card + codex) — `e092724`. Six `index.html` conflicts: kept HEAD enemy names + students tut art in `CARD_DATA`, applied Saeki `hall_mon` deck `{b_shove:2, b_punch:3, b_block:2, b_snack:1, h_write:1}` plus `h_write`, `typeLabel` uses the card name for taunt, combined tauntSrc with HEAD gang-allies log, prepended the hall_mon codex blurb, `cxCards` uses Saeki's general "any char with a deck".
- `v6568-portraits` @ `11b1e35` `--no-ff` (Kaito own boy portrait; Print Studio `am_print` [200,580]; `PT_PAINT` art_stu→kaito) — `039a506`. Kept HEAD tut1/2/3 sheets; added `art_stu:'kaito'`, `kaito:'kaito'`. Follow-up `79cf04c`: `kaito_neutral:1` on `PT_HAS` (missed in the merge).
- `07bef69`: `test_enemyid` card-count allows `{b_haymaker, b_dbljab, h_write}` (Saeki added Write-Up; was 176 vs 173).
- `v6567-hh` @ `0d4d2cb` `--no-ff` (wagers only, from `fde4cd6`) — `2e5d11c`. Clean merge; `python3 tools/hh/inject.py index.html` was a no-op.
- `ee09265`: HANDOFF design entry "Transmog & token economy (design decisions, 2026-11-28)" (design only; not implemented on this branch). See the entry below.

**Tests (times America/New_York):**
- Pre-merge lane on `fde4cd6`, done 11:47:25: almost all green (markers, runup 48, goukimap 11/11, floorwalk 21/21, healcircle 28/28, shonen 36/36, prices 54/54, ofuda 75/75, goukicine 56/56, baseexp 67/67, herbcine 25/25, nails t11–t13, hotelpull ALL PASS, udon 44/44, s2 167/167, ngp 104/104, bond 124/124, ch_smoke PASS, no_old_art PASS, amb_check PASS, c2intro_e2e PASS, healstyle PASS, test_cab 25/25 (was 24/25 on v6566), ch2ov 26/26, nurse PASS, mizcam 42, gangcam 40/40, rcfix 31/31, v67 18/18, hfaoi 10/10, verify_wired PASS with ckCage/cashier note). Fails: lockeramb 28/29 (same pre-existing A10 as v6566, "bay re-entry after the win"); ngpgouki 20/23 (NG+ Gouki fight path under load; isolated rerun after merge 23/23).
- Post-merge on `039a506`, done 12:17:16, then two test fixes: saeki 32/32, outline 131/131, v67 18/18, rcfix 31/31 (Masa shutter PASS), ch_smoke PASS, ngp 104/104, verify_wired PASS, ngpgouki 23/23. Portraits first 214/215, fixed in `79cf04c`, retest 215/215. enemyid first 132/133, fixed in `07bef69`, retest 133/133.
- Post-hh on `2e5d11c`, done 12:29:09: portraits 215/215, enemyid 133/133, hh_test 118/118, v67 18/18.

**Perf vs live `2e63b0c` (fps and heat only; 2 interleaved reps; tip `2e5d11c`):**
- Native (1x): all spots 60.0 fps (one kampo rc rep 59.3). Heat deltas −2.2 to +0.3 (rc often slightly cooler). Heap ~57–66 MB both, flat.
- 4x spots: first rc rep was a stall flake (garage 22.8 fps / heat 95.7, then town 54.1 / 81.8, kara 48.0 / 80.9). Clean second rc rep: fps 58.5–59.9 (hase 58.5 low; rooms 59.1–59.6). Heat vs first live 4x: lucky7 +9.1, kara +6.3, others −8.9 to +2.7. Vs second live 4x, live heat itself jumped (kampo 73.1) or dropped (dyard / izak ~43); not a consistent rc regression. Heap flat. `showers_room` reports `room:null` on both live and rc (harness / fldGo); fps still measured.
- Shonen 4x dpr3 (cpu_busy_pct): live match 60.0/58.7 fps at 54.9/56.1; rc match 59.9/60.0 at 51.7/54.3 (rc cooler). Superfull live 60.0/59.9 at 55.6/55.4; rc 60.0/59.4 at 54.5/59.0 (rep 2 +3.6, under +5). Heap ~51–54 MB flat. No effects trim.

**Review media for Erik (one batch):** `/workspace/v6567/review/` (pairs 01–13: Lucky 7, Kampo, Hase, dumpster, hide, depot pin, Glitch Showers, garage walk vs tap), `/workspace/v6567/review_enemy/`, `/workspace/v6567/review_outline/after/`, `/workspace/v6568/review_saeki/`, `/workspace/v6568/review_portraits/`, `/workspace/v6568/review_students/`, `/workspace/v6567/review_hh/`.

**Open:** wait to merge `v6568-hhsp` (includes hhch2), `v6568-tourney`, and `v6568-cardsets` when they are handed over. Version bump + publish wait for Erik. lockeramb A10 is pre-existing on live.

### 2026-11-28 — executor (Grok Bot) — Transmog & token economy (design decisions, 2026-11-28)

Decided by Erik, 2026-11-28. Design only; not implemented on this branch. `v6568-tourney`, `v6568-hhsp` (includes hhch2), and `v6568-cardsets` come later and are not merged. Version on `v6567-rc` is still `window.FFF_BUILD="v6566"`; this notes commit is unpublished and not pushed.

- **Looks:** 5 chapters with about 3 transmog looks each (~15 total). 1 NG+-exclusive look per chapter.
- **Affordability:** a first run affords about 3–4 pieces. Tokens carry into NG+.
- **Path pieces:** of the current two path pieces, a first run affords one.
- **Tournaments:** 1 tournament per chapter, plus a harder NG+ Champion's Cup.
- **Chapter 2 uniforms:** each gang has 2 uniform SETS. Each set is a matched pair (one piece tailored to Ryo, one to Aoi), with 1 purchase per set. A first run affords one set.
- **Prize counter:** no accessories.
- **Arcade tokens:** tokens come only from the fighting-cabinet tournament (top player, then 4 rivals plus a cheater approaching one at a time), plus a small replay bonus on the other cabinets. Never yen.
- **Card battle:** uniforms also show in card battle, as fresh hand-drawn Ryo/Aoi art per set for every card animation and special, never drawn over the base clothes.

### 2026-11-28 — executor (Grok Bot) — v6.5.66 — LIVE after Erik's OK (t640u)
Versions: `window.FFF_BUILD="v6566"`, title `.vtag` "v6.5.66", `#ver` text "v6.5.66" (bumped in b5fdfcb). Approved by Erik (t640u: "release the build and publish it, then update the handoff notes"). Fast-forward e4139c5..(this docs commit on top of 5841d5b); the pushed commit is the tip of main (`git log -1 origin/main`). Code tip before this docs commit: `5841d5b`. 150 commits since v6.5.65.

**What shipped (merged into `v6566-rc`, each its own merge):** runup (GGD-82), goukimap (83), floorwalk (88), healcircle (92), eatgame (90), shonen (94), prices (95), ofuda (84), ngpgouki (86), goukicine (85), baseexp + lockeramb (89/87), nailsalley 1879221 (98), herbcine aa55bcc (97), handheld cabd0f0 (93), punkpurple 94308b7 (102), hotelpull c7531d9 (100), udonborder 121351e (99). Conflict resolutions: ofuda x ngpgouki took ngpgouki's gkEndingOpen..gkFight with `ofudaHoldMark('resume')` before chapterEnd()/chapterCard() on the resume paths; baseexp CAF_CRATES merged with CAF_LUNCH, lockers room keeps baseexp's doors + floorwalk's floor; handheld kept the v6.5.65 supLay and added `hh: null`; hotelpull vs nailsalley: FFF_NALLEY goes before the FFF_HP block; udonborder merged clean.

**Playthrough fixes (Ch2 one-path run, Compassionate / Back the Punks / Shake; arrive -> High Score done, incl. Club Kitsune back office; all on live too unless noted):**
- f566550 udonResume treats won.udon as handed off.
- acba946 Wagashi Row pin on Compassionate -> Flip / Sweet shop. 6ff6faa S2 phase quests pin to their own target (not "Clinic").
- 2f073a9 Funayado lookout + quay garage doors can be entered (door rects, walkable lips, handlers).
- 1dc6b31 Kaji/Sada battle characters (`s2LtFoe`; the swirl crash froze the world), Masa shutter fight race (`whenFree`), Ramen/Izakaya beats fire on menu close (full-HP players were stuck), NQ painter guard.
- 50150d3 phase room canvases removed on leaving (garage art covered the Izakaya / Hotel Chuo / club). 5841d5b Game Center guard steps aside once High Score's strip is open (Jin was unreachable).

**Final test results on 5841d5b (tests/final5841, /workspace/v6566/tests):** rcfix 31/31, hotelpull ALL PASS (the sweep's 'stick ran' was a load race), udon 46/46, s2 167/167, ngp 104/104, bond 124/124, ch_smoke PASS, verify_wired PASS. Earlier sweep: markers PASS, hh 76/76, herbcine 25/25, na_t13 83/83, goukicine 55/56 and lockeramb 28/29 (flakes under load; goukicine/lockeramb pass standalone earlier).
**Perf (live e4139c5 vs rc):** full perf_check on b5fdfcb all gates PASS except one 'long walk ch2' 48.3 vs 56.9 (a single 8.8 s stall); 3x interleaved rerun on 5841d5b: 59.7/59.3/59.0 vs 59.0/59.1/59.0 fps, heat 13-14 both, heap ~52 MB both. Spot checks (Wagashi, hotel door, Funayado, garage, Izakaya, Game Center room + door, town centre; native + 4x): fps 57-60 both, heat parity (native 12-22%, 4x 40-70%), heap 56-64 MB both, no errors. Known: shonen battle scene heat at 4x is +6-8% over live (56-60 vs 50-52) at the same 60 fps. The last ub_perf (udon border windows, 4x, 3 runs) was killed on its final pair; the completed pairs are in perf/ub_5841.log, no regression seen.
**Open items for Erik (full text in /workspace/v6566/NOTES_FOR_ERIK.md):** Glitch's banter mentions showers/stall wall; non-Punk alliances dead-end at the Ginko arcade guard (pre-existing); test_cab pills check fails on live too; garage walk-in lip is on the flower bed; meal beats now fire on menu close (should healthy players be able to buy?); depot pin stays on the "Yard gate" inside the yard; Karaoke Booth 4 tap swallowed during Kaede's line; shonen 4x heat; the harness took the first choice at the Masa ("Leave him") and Jin ("Wipe his name off the board") prompts, so the help branches weren't played. **Storefront audit** (review/106_ch2_storefront_audit_flags.png, audit/AUDIT.md): all doors enter and are reachable; flags: LUCKY 7 sign over the Chiyo Wagashi door, duplicate south Wagashi (SWEETS) door, dead taps at Coin Laundry / Sato Liquor / Fox Mart / Oden, Kampo clinic wears two YU (bath) signs, Hase Repair under the Minato-so banner, a dumpster half on the Sato Liquor roof, Ginko Shotengai guard.
**Next steps:** (1) Erik decides the items above (storefront flags first: build or "closed" lines for the dead taps). (2) Continue the Ch2 playthrough from cq2_locks (Subway Freight Depot pin) through the Tower / chapter end (play/play.py, notes in /workspace/v6566/HANDOFF.md). (3) Play the Masa / Jin "help" branches. Review media: /workspace/v6566/review/INDEX.md. Not touched: index_fffonly.html, page.canvas.tsx.txt.
Notes, logs and harness copies: /workspace/v6566/NOTES.md, tests/, perf/, review/, audit/.

### 2026-11-27 — executor (Grok Bot) — v6.5.65 (commit eb3079c) — LIVE after Erik's OK
Versions: `window.FFF_BUILD="v6565"`, title `.vtag` "v6.5.65", `#ver` text "v6.5.65" (bumped in 269a7c9). Approved by Erik (t606, publish card). Fast-forward c1a3b8c..eb3079c; published commit `eb3079c`. Built on origin/main c1a3b8c (live v6.5.64, published 2ee7cbf).

Merged into `rc-v6565` in this order (each merge is its own commit). Alley Cat was merged last (Erik t531/t532: it finished before the v6.5.65 checks, so it ships in this release).

- **Herbalist re-offer (v6565-herbalist 78eaf23, Erik t493):** the GGD-50 garden wrapper (`wrapMugShop`) replaced `c2SumireMenu` and only showed seeds once you had met Dr. Tsukikage, so the potion lesson was only reachable from the first-meet scene. Now in Ch2 with the recipe not learned it goes to `v630PotOffer()` (later / none / gather / ready). Gather talk: "Teach me" when both herbs are held, a disabled "Teach me · need X" plus the line about what's needed otherwise; "Seeds" is always there.
- **Music stays dimmed after an evolve (v6565-evolvemusic b2ca119, Erik t495):** Genji's lesson scene (`matGenjiDrill`) hushed music at T.focus and only un-hushed it on the T.back timer; tap-skip cleared the timers and left the low-pass + 8% gain in the WebAudio graph for good. `teachMusUp()` / `W.tcMus` owns the hush and lifts it on T.back, in `finish()` and at the start of a superseding lesson.
- **Sync Break in NG+ Ch1 (v6565-syncbreak 7000d1b, Erik t494):** `SB_TYPE1` / `SB_BOSS1` give the Ch1 cast their Sync Break types, read only when `b.sbC1` (world sets `story.sbC1` = assist && ngp && chapter<=1 && !c2On()). First playthrough unchanged. Scoped `.sbboth` chip CSS for a two-icon foe; codex line. Tests: tools/syncbreak/t_sb.py.
- **NG+ quest-complete banner + sound (v6565-ngptracker 3439987, Erik t504):** the v6.5.52 `qBanner` once-guard (`playedDone`, page lifetime, keyed by title) swallowed QUEST COMPLETE and its sound for a whole NG+ run started in the same session. Key is now `ngp<N>|title` in NG+ (plain title on a first playthrough), and `v640NgStart` calls `FFF_QDONE_RESET('ngp')` after `ngBuild`. Harness: tools/ngptracker/.
- **Street takeovers / corners (v6565-corners 2528545, Erik t487/t488/t492/t501):** new `FFF_QS` module (IIFE right after C2BT; `/workspace/corners/qs/qs.js` is an older copy, index.html is the truth). After Four Corners every quest street (udon block, Wagashi east X3, west side street X2, Hotel Row top, west wall, Kitsune-no-Yu door) purges roamers, c2ev scenes (EX_RECT), clash/standoff extras and their `p_*` respawns; scripted quest crews are held (gangPeace) with red pins. **UI (t501):** no yellow "Take the corner" tag and no red chip — the standard walk-up touch starts the whole-crew fight, and each win pops the Ch1 side-quest tracker (`n9Slam` 1/3, 2/3 …) from the 1 Hz sweep, then the quest's own QUEST COMPLETE banner; the journal count line stays. 3.5 s touch immunity after a win; two friendly Punks posted per won street. 13u: both rivals' lookouts on the udon block, c2_udon backdrop, `udonBeat` follows the fought corner; `chainRepair()` / `QS.repair()` fix the ambKO hole and mid-quest saves. Non-quest streets keep the Ch2-entry greeting and no ambush. Not built (Erik's call): udon cart, gang-skill ambush on non-quest streets (hook: `qsTags` / `QS.held`). Verified on the rc with the ngptracker guard (t11): count slams + QUEST COMPLETE fire on a first run and in NG+; the guard still drops a same-run repeat.
- **Nurse cabinet (v6565-nursecab 45bb7f8, Erik t506–t511):** the Ch1 white cabinet restocks once after each Ch1 MAIN quest (relays + Gouki; not side quests): 1 Clean Gauze + 1 Medical Tape = one Dressing Cart. No timer, no stacking (`SAVE.cabR` 0/1, NG+ fresh), text shows the amount; `cabQuestDone(id)` from `qDoneNow` and the Gouki path. When empty, `CAB_EMPTY_IMG` (#wcabempty) covers the painted packs; they show again while a restock waits and during the dressing lesson fetch (`cabArtSync`). Lesson 1+1 and +12 HP / 90 s unchanged; old `cabT` saves load clean. Test: tools/nursecab/test_cab.py.
- **Supplies by room count (v6565-supplyrooms 8409178, Erik t512/t513/t521):** Ch1 cabinet supplies follow each facility's room count, pinned (`SUP_PIN`, 7 pairs): Library (13 rooms) 3 pairs, Gym 1, Art & Music 1, Cafeteria 1, Sports Storehouse 1. The Gym is pinned to 1 because it is the last boss and the player walks back to the nurse to craft. Each facility's gauze and tape come in matching pairs (always enough for whole dressings); every safe-room kit holds 1 piece, the rest go to random wall cabinets of that facility; the layout is rolled once per save into `SAVE.supLay` (NG+ rolls a fresh one). Old saves count pieces already taken under v6.5.64. Street/mini drops still give the type you hold fewer of (`koDropKind`). Thorough Ch1 is about 24 mats / 11.7 dressings before nurse restocks. Test: tools/craft/test_supply.py; notes tools/craft/NOTES_SUPPLYROOMS.md.
- **Alley Cat (v6565-alleycat de737c8, code 54f2764; Erik t497/t502/t503/t518/t522/t523/t527):** Ryo's map takedown is the standing punch — he steps in and plants the arm straight (`plantStraight()`; side = OPN_SH row 1 frame 3, front = ambv row 0 col 1 step-in, back = ambv row 2), from the side, front or back (`FFF_AMBV` vertical takedowns, kill switch `FFF_ACV=false`). Aoi keeps her original Alley Cat (low knee sweep -> he kneels -> spin -> hilt; `aoiGo` / `aoiGoV`, `OPN_VFOOT` aoi entry only). `OPN_HB` / `opnHbSheet` is Hanabi's sheet only (the takedown no longer borrows it; `OPN.HB.lunge`/fist back to live 54/[284,178]). The fight opens with the man lying down (`ctx.acDown` -> `acDownOpen`, sneak back takedown, non-KO, non-boss, wave 1; `snapMap` draws the `.wlie` cels so the swirl shows him down); he gets up on his own right after the swirl clears (`acDownAuto` one-shot 60 ms check, gives up at 8 s, then `acDownRise('start')` 0.38 s; kill switch `FFF_AC_UPSTART=false`). One button (t503): once Alley Cat is unlocked, a plain tap from behind on a man who hasn't seen you IS the Alley Cat (no hold; hold does the same); front tap = plain front ambush, running = plain run strike, crews of 4+/bosses = normal back strike. Codex and New Move card now say "tap from behind". Harness/notes: tools/alleycat/ (NOTES.md, td.py, tap.py, bo.py v3 battle-open probe).

Merge conflicts: tools/ngp/ngp_test.py `FRESH_OK` (nursecab `cabR` vs supplyrooms `supLay` on the same line) — kept both keys and both comments. index.html auto-merged everywhere.
Verification (rc tip 3281ca7 vs live 2ee7cbf; logs /workspace/rc6565/NOTES.md, /workspace/rc6565/tests/, /workspace/rc6565/perf/):
- Post-Alley-Cat tests: s2 167/167, amb_check 95, ngp 104/104, ch_smoke PASS, verify_wired PASS, bo.py v3 battle-open (ch1/ch2 × ryo/aoi) all PASS (flat at swirl, up:start +159–207 ms, standing by 1 s).
- Full perf_check (2 runs, some overlap with another job): 27/27 official gates PASS. Native key spots 58.75–60.0 (live 57.8–60.0), battle 59.65 vs 59.5, long walks 59.8 / 59.0 (live 59.85 / 59.35), x4 battle 56.7 vs 56.4, gym p95 16.8 = 16.8, Ch1 heap 49.8 vs 49.7, soak 0.059 vs 0.063 MB/battle.
- A later 3-run world/battle `--only` reported soak `slope []` FAIL: that is a tool bug (perf_check drops soak from the plan when `--only` is set, then the gate reads an empty list). Real soak is the full-run pass above.
- 4× heat, official 2-run medians, looked high on ch1_grounds (+13.9) and genji_gym (+7.3). A 3-run world recheck still read grounds 70.6→79.6 (+9.0) and gym +4.4. A clean 4-run 4× recheck of just those two spots, interleaved vs live, no other perf, load ~2: grounds heat 80.75 live vs 80.25 rc (−0.5), fps 58.45 vs 57.95; gym heat 98.05 vs 97.8 (−0.2), fps 50.9 vs 53.45 (both trees CPU-saturated, p95 33.3). Verdict: the earlier +9 was run-to-run / box noise, not a real rc regression. No merge bisect.
- Rooms: Library 4× 58.9–60 fps, heat within ~+3 of live. Gym Weight Room has the known two-state load on BOTH trees (live also ~48–49 fps / high heat in the heavy state) — judge vs live, not the 55 gate. Nurse's office 59–60 fps, 4× heat at or under live.
Published commit: _(fill in after publish)_
Notes, logs and harness copies: /workspace/rc6565/NOTES.md, /workspace/rc6565/tests/, /workspace/rc6565/perf/.
**Not published. Waiting on Erik's explicit OK before anything is pushed to main.**

### 2026-11-27 — executor (Grok Bot) — v6.5.64 (commit 2ee7cbf) — LIVE after Erik's OK
Versions: `window.FFF_BUILD="v6564"`, title `.vtag` "v6.5.64", `#ver` text "v6.5.64" (bumped in aab258d).
Approved by Erik (t475u). Fast-forward onto e1ba0d4 (v6.5.63). Published commit `2ee7cbf`; origin/main is `2ee7cbf` and the build strings read v6564 / v6.5.64.

What shipped (merged into `v6564-rc` in this order; each merge is its own commit):

- **Gym ring, Flip lean, Nails lesson (ch2-fixes, GGD-25/26/27):** the Kurogane sparring battle backdrop is a boxing ring (ropes sway on hits, three hanging lamps, dust only in the lamp shafts; reduced motion = painted ropes); fighters stand inside the ropes and the HUD plates are not lifted. Flip waits leaning with his back on the café tree trunk (`GK_CURB` [2226,2712], in front of the canopy). The Nails Alley Cat lesson no longer freezes (the demo aimed at a ghost target with no element): Ryo practises the takedown on a glowing shadow form, Nails faces straight the whole scene (`n13still`), 20 s watchdog + 15 s stall guard, idempotent grant, reload resumes.
- **Paper-card ink (v6564-notefix):** clean dark ink on paper / washi cards (the stacked outline that smeared the type is gone).
- **Nurse Shiraishi (v6564-nurse):** her name card holds until she says her name; her painted bust shows in choice dialogs.
- **Double-tap at ROUND 2 (v6564-dbltap, Erik t391u):** a double-tap can no longer leave the fight.
- **ESCAPE input lock (v6564-escint):** ESCAPE no longer leaves a stale `W.forced` that locked overworld input; `roam()` safety net restored.
- **Mini-boss reveal camera (v6564-mizunocam):** Ch1 mini-boss reveals (Mizuno and the shared mini path) are centred and eased (`BENT_EASE`), the framing holds through the run-up (`runUpClash`), no snaps.
- **Street/ambush camera (v6564-gangcam):** the overworld camera eases back after street / ambush / pack fights and cancelled run-ups (`encCamRestore`, `encCamHandoffIntoFight`); stale restore finishes are ignored; pinch zoom cancels a leftover restore. Boss / Archive cams untouched.
- **Genji post-lesson camera (v6564-genjicam, Erik t438):** after a lesson spar the gym camera starts centred on Ryo, Aoi and Genji (was at the left).
- **Music (v6564-ambsafe, includes c2music + postfog; GGD-60/61):** Ch2 building themes while a target, per-boss fight themes (incl. Shigure; group boss fights keep the theme via `C2_FOE_BOSS`), seal revert never asks for `c2night`; Ch1 weather clears after the four relay bosses (rain, fog, puddles, warm light) with the `map_post` "Undaunted" track; back-ambush tracks (Ryo "Ready Aim Fire", Aoi "Eighties Action"); Ch1 safe room "Stay the Course"; Nails fight credited as "Bet You Can ver 2". Every CC BY track is in `MUS_CRED` and the credits list.
- **Ch2 opening (v6564-c2intro, GGD-62):** anime-ending shot (they run up the road from behind, camera falls back and tilts up to the town); skyline/neon cached once per play, no full-screen overdraw.
- **Intro SFX and screens (v6564-introsfx, GGD-53):** hero slow-mo punch, mini cinematic shot, boss canyon echo; eyes + VS cues for mini and boss tiers; missing Nails, Gōda, Saeki and Shigure intro screens added (`BENT_REVEAL` / `BENT_BEAT` / `BENT_VS`).
- **K.O. screen (v6564-defeat):** one data-driven K.O. screen for every loss (winner's painted bust and taunt, where you wake, the real cost from `koPlan`, and after a boss / mini-boss the partner's hint from the foe's deck plus where he waits). Spars are free (no yen, no mats). The post-KO nurse gauze + tape handout is gone.
- **Ch1 supply cut (v6564-craft, GGD-65):** street drop 8% with a queued `+1 Gauze` / `+1 Tape` popup; item scarcity removed (old saves load as normal); no Ch1 quest mats; nurse cabinet restock and post-KO 1+1 removed (lesson 1+1 and the free +12 HP / 90 s kept); Ch1 mini first-win is 1 mat (Ch2 minis stay 2); kits are 6 safe rooms × 1 plus 2 wall kits (`WKIT_STOCK`); dressing carry cap 5.
- **Healing redesign (v6564-healstyle, GGD-66):** one remedy slot under your health (tap; the ring closes on the wrap, tap on the meet for +5% max HP; Fine first unless a regular covers the gap); Ch1 Dressing Cart in the nurse's office and Ch2 Brewing Bowl stations with the Fine gauge (needle driven by transform); Kampo lesson + cinematic; garden ginger pots; leftover conversion; clinic cot removed. Hase's post-lesson greeting keeps the Fierce/Strategic Nails line (add-only).
- **Codex remedy pages (v6564-healstyle):** Items & Food → Heals lists Candy bar, Healing Dressing and Kampo Potion; Healing Dressing / Kampo Potion open a detail page with two tabs (Dressing, Kampo) and Heals / Use / Carry / Make / Ingredients sections, built from the live `HS_PCT`, `HS_CAP` and `HS_BONUS` values, with icons.
- **Ch2 town (v6564-ch2ov, GGD-67):** Ban stands on the ground (no float); the Wagashi shop is the ground-floor tenant under the Lucky 7 Arcade frontage (Erik t455); Chiyo's latch/loop fixed; the kissaten doorway is the doorway only, flush with the lane wall (`GK_DOOR` r [2108,2520,2190,2600]); Four Corners ask-around lines.
- **Battle ground lines (v6564-ground, GGD-73):** per-backdrop ground lines (`GROUND` table + `GROUND_DEF` 60 feed `feetPx`; a room's inline `feet:` still wins) so foes stand on the floor in the painted Ch2 stages (13 stages fixed).
- **Portraits match sprites (v6564-sukajan, GGD-68):** painted faces on choice boxes (120% crop), new crew / six / Nami / Tatsumi / Sukajan Punk / Punks recruiter portraits, shopkeepers get their own cel looks (Oda, Kanda, Sato, Hon, Fumi, Tome, Ono, Gacha Kid). Gōda's crop kept as is (Erik t468).
- **Angry portraits (v6564-angry, GGD-72):** angry busts for the NPCs; only explicitly shouted / rage lines get the screen slam, the rest just switch face; opener busts decode off-frame and are idle-warmed (`ptWarmFoes` in `runUp`) so a new face never stalls a frame. Reviewed and signed off by the executor (Erik t471).
- **Jin's turf (v6564-jin, GGD-51/52):** the south Chuo strip — Ramen Kitsuneya, Karaoke Kitsune, Hotel Chuo, Club 707 / Ogata's deal room, Izakaya Tanuki, and the Neon Game Center (plus the back room). Bond scene at the prize safe. Full Heal Tea is removed (no tea for sale at Tsukikage's; greetings and the codex no longer advertise a paid full-heal tea). `j6_kanzaki` and `j6_dealer` use the mini-boss intro cue. Jin's own final gates (4980c6a): soak 0.061 MB/battle, bond shot fully typed.
- **Arcade cabinets (v6564-arcade, GGD-71):** five new Neon Game Center cabinets (Chuo Crisis light-gun, Fox Fire Fist II, Midnight Chuo, Kitsune Blaster, Ember Run) with attract / coin / continue / initials / top-10, token payout, and v1→v2 save migration (rings→gun). Cabinets render at design 1× (fixed 362×500 offscreen buffer; the world stack is hidden while a cabinet is open). Arcade's own final gates are in `/workspace/arcade/NOTES.md`.
- **Integration fixes on v6564-rc:** Masa's depot shutter fight no longer crashes (`fight()` used `mb2_depotg`, which never existed; a foe with no group twin now fights as himself; this was broken on live too). The gym ring foe keeps the approved GGD-25 spot under the new C2BT ground offset (`#fE .fbody{top:-54px}` for `c2_gym`; `test_ground` band for the ring = 140).

Merge conflicts resolved (both sides kept unless noted): ch2-fixes CSS vs C2BT foot offset; gangcam vs mizunocam run-up/fight-start; introsfx `BENT_*` vs mizunocam `BENT_EASE`; defeat vs gangcam wake line; healstyle/craft vs defeat (defeat's K.O. screen and `koPlan` kept, both drop the nurse grant; craft's closed cabinet with the nurse branch's bust); ch2ov `GK_DOOR` + ch2-fixes `GK_CURB`; angry `ptWarmFoes` + mizunocam `runUpClash`. Job NOTES.md files moved to `tools/<job>/NOTES.md`. Jin merge (5a667ba) also conflicted in `index.html` and `tools/s2/s2.js` (codex / clinic / intro tables); follow-up 682249d added `j6_kanzaki` and `j6_dealer` to `intro_mini` and took the remaining Full Heal Tea wording out of Tsukikage's greetings (`C2_TEA_SAY`), the clinic loc line, and the Kampo / Tsukikage codex pages. Arcade merge (481da70) conflicted in `index.html`, `tools/s2/NOTES_JIN.md`, and `tools/s2/s2p6.js` (RC already held the other v6564 jobs in `index.html`; arcade was built on Jin). 6d56523 merged Jin's final NOTES_JIN tip (conflict on `NOTES_JIN.md` only).

Tests on the combined RC tree (tip 6d56523, after Jin + arcade + tea/intro_mini follow-up; /workspace/release/tests/logs2/, lane done 05:11 ET / 10:11 UTC): s2 167/167, ngp 104/104, bond 124/124 (Jin cases included), ch_smoke PASS, no_old_art PASS, verify_wired PASS, amb_check 95/95, c2intro e2e PASS, ground 172/172, healstyle PASS, supply 30/30, ch2ov 26/26, nurse PASS, dbltap 10/10, escint 20/20, mizcam 42/42, gangcam 40/40, t_gc / t_tea / t_kara / t_hotel / t_club all clean, angry func PASS (82 angry files). Arcade regs (s2, ngp, bond, ch_smoke, no_old_art, verify_wired) are that same suite, all rc=0 on this tree. Known harness artifacts, not merge regressions: genjicam 7/8 (empty PERF {} sample, same on that branch); defeat t_spar c1_matspar dict compare fails only because healstyle adds zero keys (leaf/ginger/seed/gseed=0), gauze/tape unchanged; slam_check 5/10 on this RC and on the angry branch itself (stale script from before 957ba4b).
Perf vs live (e1ba0d4) on the combined tip 6d56523 (Jin + arcade included), 4x, after remasure of noisy/contaminated spots: all gates PASS. Native fps: title 59.8 / 59.85, pick 59.7 / 59.9, battle 59.65 / 59.65, ch1_grounds 59.9 / 59.9, ch2_genji_gym 59.65 / 59.95, ch2_chuo_border 60.0 / 58.5 (remeasured 3-run on a quiet box; the full-check live run2 was 14.1 fps / 9216ms hitch), ch2_lantern_alley 60.0 / 60.0, ch2_town_centre 59.15 / 59.35, long walk ch1 59.8 / 59.7, long walk ch2 59.8 / 59.65. Card-pick, battle, rooms and cabinets >=55; walks >=50. 4x heat (cpu_busy_pct, new-old): ch1_grounds -1.0, ch2_genji_gym -6.3, ch2_chuo_border -4.2 (remeasured; a first remasure right after the chain was noisy at +6.0), ch2_lantern_alley -11.15, ch2_town_centre -13.3, battle +1.00, Ban fight +2.9, Wagashi +2.8, town walk +0.4 (remeasured; full-check +5.1 was a 2-run median after Ban + Wagashi on the same page). Worst kept 4x heat is Ban +2.9, all <= +5. Memory flat (Ch1 heap after GC 49.75 vs 49.4 MB; soak slope 0.066 vs 0.061 MB/battle). Intro (incl. Saeki eyes and Shigure reveal) PASS after remasure of Nails reveal 58.9 and Shigure VS 59.2 (full-check 57.6 figures were 2-run noise); x4 battle-start heat +1.1. Angry opener 1x 59.8 vs 60.0, 4x heat +1.4. Jin rooms at 4x 58.8–60.0 (ckoff remasured 60.0; a single 53.2 was contamination). Arcade cabinets at 4x dpr3: 59.0–60.0. Game Center room vs live 59.8 / 60.0 fps, heat 33.3 vs 35.6 (delta -2.3). Full table in /workspace/release/perf/RC_PERF.md.
Review shots: `/workspace/release/review/` including `jin/` and `arcade/` (see `review/INDEX.md`).
Open for Erik: Ch2 three-foe group fights give every foe `GROUP3_HP` (6), the boss too (Kaneda with two hustlers on live, now also Masa at the shutter). Balance call, not changed here.


### 2026-11-26 — executor (Grok Bot) — v6.5.63 (commit c7efb9f) — LIVE after Erik's OK
Versions: `window.FFF_BUILD="v6563"`, title `.vtag` "v6.5.63", `#ver` text "v6.5.63" (bumped in cdcc7f8).
Approved by Erik ("Yes, publish v6.5.63."). Fast-forward onto b15775f (v6.5.62). Published commit `c7efb9f`; live serves v6.5.63 with no console errors. Ch1/Ch2 smoke against the published tree passed; a live boot check also saw v6563 / v6.5.63 and no console errors.

What shipped (v6563-mai at b649f38, plus the version bump):

- **Boss entrance hold (GGD-22, `7be2184`):** the world stays still through a boss entrance, so the hold no longer lets the map keep ticking under the intro.
- **GGD-49 shop and healing rules (`3ded809`):** no bag-heal from Hase's old patch kit / spare tube or yard gauze (defs kept, disabled). Hase sells only tape and gauze at ¥3 (Nails 20% off applies); mugwort stays ¥1; world-found mats stay the cheap path. Depot is onigiri and canned coffee only; Machi Motors: tape, gauze, soda; Ono: tape and gauze. Ch2 supply shops and herb cycles (`c2RefreshCycle`) restock after a quest or side-quest turn-in, never on a KO / gym wake. Restaurants are eat-in only. Chiyo stands at the counter (no walk). The clinic Brass Kettle craft UI is retired; bag crafting is the only bench. Ch1 First Aid no longer sells ready-made bandages. Nurse cabinet 60s cooldown kept by design.
- **S2 frame gating (GGD-37, `25d54f3`):** unused S2 frame work is gated so 4x heat stays fair vs live.
- **Herbalist garden and seeds (GGD-50):** 9 pots in the clinic nook; Dr. Tsukikage sells seed packets (3 seeds for ¥1, up to 3 packets per quest). Plant, tend (she waters between quests), bloom after a quest refresh, then pick. New plant / pick animations for Ryo and Aoi. The yellow window-light pool on the clinic floor is kept (Erik, 2026-11-26).
- **Rare finds:** chance rolls on pick (~6% twice, ~1% three times) can yield yen or a length of tape / gauze, with a toast.
- **Yard map:** the depot Yard map marks the current herb cycle only.
- **Meal edge:** a Clean-plate (or sip) restaurant win grants a next-fight edge; it is a counter, never bag candy. `mealEdge` is kept on load (`5229623`); no migrate-save on the title screen.
- **Pot-tap fix (`77add26`):** tapping a pot walks to that stand and plants it, instead of resolving to the generic Garden spot ("Nothing useful.").
- **Garden toasts (`7cb2f61`):** '¥5 in the dirt.', 'A length of tape in the mud.' / gauze, and 'Need mugwort seeds.' are on the Ch1/Ch2 toast allowlist so they actually show.
- **Seed and mugwort shop icon (`7cb2f61`):** d2 dialog icons (Seeds and Mugwort Bundles, including live's bundle shops) are restored to 40px.
- **Garden tag box removal (`b649f38`):** the pale rounded `.wtag.obj` box around the 3x3 pots is hidden; the Garden spot stays tappable. Sun wash unchanged.

Also in this publish (already merged into v6563-mai, previously unpublished): Seal 2 (Wagashi / Night Runs / Above the Boat / Off Schedule / Masa depot), hand-drawn shop boards, Ch2 bond M1 (`c2_goda`) and M2 at Masa's shutter, Sync Break skipping the rest of the enemy line, Genji "Evolve moves" / "Learn a basic", eating-games bag-use close, NG+ carry whitelist, Ch2 portraits / gang looks / idle sheets, Gray Coats at the shrine, silent Four Corners beacon, and the mid-street ellipsis drop.

Open issues / next:
- Seal 3 (Jin's turf) waits until after this release so Erik can weigh in on the building designs first.
- Ch2 bond M3–M5 are reserved (ids / Journal / PAY) but the scenes are not written yet.
- In tight garden frames Aoi can stand just in front of pot gp8 (draw order, not a gameplay bug).

New rules (Erik, 2026-11-26): shops and herbs restock only after a quest or side quest, never after a knockout; no new bag-heal items (healing is restaurants + crafting); material shops price tape/gauze like food of equal healing value; mugwort stays ¥1; keep the clinic's yellow sunlight pool; remove only the garden tag box.

### 2026-11-26 — executor (Grok Bot) — v6.5.63 GGD-49 shop and healing rules (not published)
Erik’s shop / healing rules. FFF_BUILD was not bumped.

- Bag: no use-to-heal from Hase’s old patch kit / spare tube. Those item defs and menu-icon art stay in the code (`HITEM.patch` / `HITEM.bpart`, `ITEMS.*`, `ICONS.patch` / `ICONS.bpart`) but are disabled (`combat: 1`) — not sold, not usable from the bag. Reserved for combat-only heals later. Yard gauze as a bag heal is gone. Crafted 20% dressings, candy/bandage/potion drops, and restaurant eat-in stay.
- Hase sells only electrical tape and gauze, ¥3 base each (food-equivalent: a dressing is +10 HP ≈ restaurant yen-per-HP × 10 ≈ ¥6 for 1+1). Nails 20% off applies. Mugwort stays ¥1. World-found mats stay the cheap path.
- Depot keeps only onigiri and canned coffee. Machi Motors: tape, gauze, canned soda (no bandage). Ono: tape and gauze only (no bandage/potion).
- Ch2 supply shops (Machi, Ono, Hase, depot) and herb cycles (`c2RefreshCycle`) restock after a quest or side-quest turn-in, never on a KO / gym wake.
- All restaurant menus are eat-in only: Chiyo and udon to-go rows are gone.
- Ms. Chiyo stands at the front of her counter at all times. No walk on Order (the walk dropped fps). Area behind the counter stays blocked.
- Gōda’s Genji-map pin uses the grey X / “stood down” style after he is beaten (`down_bat` on fight win; `c2lDown` also honors a taken rival seal), same as Masa.
- `c2RefreshCycle('wake')` call sites removed (`c2GymWake`, `v640GymTravel`, two g38 gym-wake wraps). Herbs and Ch2 supply shops refill only on main-quest and side-quest turn-ins. Shop buy-counts (`SAVE.shops[id].b`) for Machi, Ono, Hase and the depot are cleared there; other shops never reset.
- Unused depot packing-tape pouch (`ptape`) is gone from the shop catalog. Icon painter left in place, unused.
- Ch1 nurse cabinet (`n9Cabinet` / `SAVE.cabT`) keeps its 60-second real-time cooldown (by design).
- The Ch1 First Aid machine no longer sells bag bandages (`buyBandage` is a no-op). The machine stays in the nurse\'s office and tells you to craft dressings from the Bag. The Ch3 pier fence no longer sells ready-made bandages. Candy, enemy drops, and quest-reward bandages were left alone pending Erik.
- Clinic Brass Kettle craft UI is retired (`c2Kettle` points at Bag crafting; `kBrew` does not brew). Phone Bag crafting is the only bench. The Kampo lesson flavor still uses the kettle. Help and codex copy no longer send you to the kettle to brew.

- Stale copy fixed: mugwort/ginger no longer say they restock “after a knockout”; gauze/tape blurbs no longer claim they lie near the clinic and alley crates or that tape has no shop price.


### 2026-11-26 — executor (Grok Bot) — v6.5.63 ch2-bond (not published, not merged)
Erik previewed c2_goda and asked for: a staged Sato/Tome-baa carry-off (keep the quick cut to the seal), the bondAsk nameplate to say Aoi, a proper kneeling Gōda sprite (the Y sheet’s side head was split), and the post-seal pointer to go east to Masa / Wagashi row (Club Kitsune is optional, Jin’s ground). Seal 2 is Masa. FFF_BUILD was not bumped.

What changed (tip will be this branch HEAD):
- **Carry-off (Fierce):** `stageCarryIn` / `stageCarryOut` in the CH2BOND module. Old Sato (`nq_bandai`) and Tome-baa (`nq_tome`) enter from the boiler corridor (~780, 500), lift the lying sprite (it tracks between them), and walk him back out of the held camera frame. No zoom-out (`FFF_SCAM.st.keep`). Then the slip / rumor / Masa lines, then the existing `c2LmSeal` pry (the transition Erik liked).
- **bondAsk:** `ask()` now treats a question headed “Aoi …” as Aoi. Nameplate and portrait use `asker` and pass `{ speaker:1, name, face }` into `dialog()` so the d2 choice box shows Aoi, not Ryo.
- **Kneel sheet:** redrew `world/mb2_sentoY_kn.webp` (front/left/right heads composited from `mb2_sentoY_idle`, broken gold side-head wiped). Preview: `/workspace/v6560-review/bond/goda_kneel_sheet.png`. Old sheet backed up as `mb2_sentoY_kn_old.webp` in that folder. Back row unchanged.
- **Story pointer (Gōda scene + post-seal only):** all three answers: Gōda names Tetsu as a rumor (“Tetsu sits in Jin’s club, but you can’t touch Jin’s ground yet”) and his last pointer is east to Masa and the Riders at Wagashi row. Path voice stays distinct (VQ + Gōda’s line). `c2LmSeal` when `n===1 && k==='sento'`: Aoi says “Wagashi row. Masa and the Riders.” / `c2sSay` “Wagashi row is next. The club will keep.” Club still opens after the first seal (`c2Bouncer` unchanged). `ckNamed` and the deal’s `ckTip` (Thursday crates, if they optionally visit) stay.
- **M2:** slot moved to Masa’s depot shutter. Id `c2_masa_after`, Journal name “Masa at the shutter”, pay still 760/380/152. `PAY.c2_cheap` is an alias. Scene still comes with seal-2 phase 5.

**Exact strings / functions touched (for a clean merge with the phase-1 journal-to-Masa branch):**
- `bondAsk` → `ask()` (nameplate / `dialog()` args only)
- `BCALL_NAME`, `PAY`, `BOND_CH2` (M2 id/name/pay)
- CH2BOND: `VQ`, `seqFor`, new `stageCarryIn` / `stageCarryOut` / `carryPlace` / `carryTick`
- Nails `c2LmSeal`: only the `n===1` Aoi line and the `c2sSay` call, gated on `k==='sento'`
- `world/mb2_sentoY_kn.webp`

**Left alone (phase 1 / other routes):** `C2LMK` order, Four Corners “next corner” text (may still list Jin’s Game Center until that branch lands), `c2sReveal(1)` (“Loud shirt. Punk Tetsu. Back office…” — not played on Punk Gōda because we replace `c2BossOut`), `c2Bouncer`.

Preview recorded (not in git):
- `/workspace/v6560-review/bond/c2_goda_preview_v2.mp4` (SHA256 90477764d59661d9d9f91b815b1d9b3fcb97fdffac26ade56863be077c2ec471, 255.6s, captioned FIERCE / STRATEGIC / COMPASSIONATE)
- per-answer clips `c2_goda_{fierce,strategic,balanced}_v2.mp4`
- key shots `c2_goda_*_v2.png` (carry-off, carry walk, Aoi nameplate + fixed kneel on `04_bond_choices`, rumor/Masa pointers, seal pry). Missing only the stale `20_strategic_sit_offer` needle (that line is gone).
- kneel preview: `goda_kneel_sheet.png`

**nails-art:** free-soak (`godaSoak` / first Hot soak on the house after the Compassionate answer) plus the existing `FFF_EATG_MILK` hook are now in `/workspace/nails-art/nq/h_shop.js` `sentoMenu`, so a Nails pack rebuild will not drop them. nails-art is not a git repo.

Tests on this branch (re-run after the polish): bond_test 104/104. ngp pending in this entry until it finishes.

### 2026-11-25 — executor (Grok Bot) — v6.5.63 ch2-bond (branch `ch2-bond`, not published, not merged into v6563-mai)
Erik asked for the five Ch2 bond moments (spec `/workspace/v6560-review/ch2_bond_moments.md`). This branch is for him to preview **M1** (`c2_goda`) first. FFF_BUILD was not bumped.

What landed (commits a2a5994 … 9cae616, tip will be this HANDOFF commit):
- **M1 `c2_goda`**: after the Punk/Nails bathhouse fight (`c2BossOut('sento')` when `run_fac==='arc'`), a staged scene on the clay. Aoi asks what to do with a beaten Gōda. Answers: Fierce KO (`godaFate=ko`), Strategic deal (`godaFate=deal`, `ckTip=1`), Compassionate help (`godaFate=help`, Gōda later stands at the bath counter, first Hot soak is free that visit). All three name Tetsu. The pre-fight `c2lm_sento` call is skipped on this route (`bondAsk` wrapper). Lying sprite is held by `c2LieHold` until the scene ends.
- **PAY** for M1–M5 is wired (`c2_goda` 700/350/140, `c2_cheap` 760/380/152, `c2_offer` 820/410/164, `c2_ledger` 880/440/176, `c2_eve` 935/468/187). Grinder still halves chapter ≤2 picks. `c2nq_door` now pays 120/60/24 (same as the other Ch2 landmark calls, not the 118/59/24 default).
- **M2–M5** ids and Journal names are reserved only. Scenes are not written yet.
  - M2 `c2_cheap`: second seal / Cheap Shot unlock (`c2LmSeal` / `C2S_SET.arc[1]`).
  - M3 `c2_offer`: third seal, Genji turn-in or the walk back (`c2sGenjiTurn`).
  - M4 `c2_ledger`: fourth seal, Tetsu’s book in Club Kitsune’s back office (`ckSlip`).
  - M5 `c2_eve`: night before the roof, after the fifth line (`c2sFifth`) and Ban at the door.
- **Journal fix** (live list is `statusBondBlock`, not the dead `bondPane`): `bondCallName` / `bondCallPay` so Ch2 calls show a title and the real PAY, not a raw id or 118/59/24. Also named `dg_gouki` and the Ch3 landmark calls (`c2lm_market` / `pier` / `dock`).
- Tagged `/* v6.5.63 ch2-bond */`. New module between `CH2BOND_BEGIN v6563-bond` and `CH2BOND_END`, inserted just before `C2BG_BEGIN`.

**Merge-back:** the free-soak patch lives in `index.html` (`FFF_NQ.sentoMenu`). It also needs to go into `/workspace/nails-art/nq/` so a Nails pack rebuild does not drop it. The `c2BossOut` / `bondAsk` / `c2LmSeal` / `c2Pop` wrappers are in the CH2BOND module on purpose, so a pack rebuild does not wipe the scene.

Known skips / flags (not done):
- Carry-off on the Fierce answer is narration only (Old Sato and Tome-baa are not staged; the KO sprite fades after the line). The old-folks wave / bigSting was skipped.
- No dedicated “talk to Gōda” spot beyond the counter sprite after Help.
- Do not merge into `v6563-mai` and do not publish until Erik has previewed `c2_goda`.

Preview: `/workspace/v6560-review/bond/c2_goda_preview.mp4` and key-beat pngs in the same folder. Tests: `tools/bond/bond_test.py`.

### 2026-11-25 — executor (Grok Bot) — v6.5.62 (commit b16ca27) — LIVE after Ernest's OK
Ernest asked for the entire ambush mechanic to be removed from the game, every chapter, including Chapter 2 lane jumps (`laneAmb` / `c2v2AmbTick`). Story-scripted and quest fights stay, plus walk-up fights the player starts, and the Ban Shigure losses.
What changed (commits after the D-style dialogue work; versions still v6.5.62):
- `f374478`: `ambCheck` is a no-op after the last (g38) wrap, so Chapter 1 bushes / trees / doorways no longer jump a fight on their own. The world tick still calls it; it just returns.
- `ffc33db`: `c2v2AmbTick` is a no-op, so the three Ch2 lane spots (`p_amb_hus` / `p_amb_pnk` / `p_amb_syn`) never spawn a mid-walk gang. The unused `c2v2Ambush` function is left in place. Visible door crews, street patrols, and the Ch2 events-director walk-ups stay.
- `aba7e33`: the Gameplay "Street ambushes" Fewer/Normal/More row and its click handler are gone. `gpAmbK()` always returns 1, so a leftover `ambRate` in an old save cannot change fight, suspicion, or roam rates.
Quest check: no quest depended on a surprise or lane ambush. The three `p_amb_*` flags are only cleaned after those jump fights. Four Corners border clashes are visible stand-ups, not ambushes, and were left alone. Bath Tax / "the Hustler ambush" (`t_alley`) was already taken out of `C2CREW` in an earlier batch and replaced by the visible Kitsune-no-Yu door crew (`p_g_bath`); this work did not convert that quest. (The Ch2 events director already empties `C2V2.AMBS` when it loads, so the lane tick was already a leftover — it is now hard off anyway.)
Player sneak stays: the Ambush button, behind-foe sneak (`ambTap` / `ambushPick`), Genji's sneak lesson, the Alley Cat Stealth Takedown perk, and the front / back / Alley Cat stings those still use. Shared story-camera code (`#wv` WAAPI, `cuMusic`, `FFF_SCAM`) was not stripped. Only automatic jump-out triggers were removed.
Checks: Chapter 1, all 64 cover spots with force-on, no jump fight and no errors; settings show Enemy strength / Item scarcity / XP mode and no Street ambushes row; leftover `ambRate` few/more still yields `gpAmbK()===1`. Chapter 2, the three lane spots restored and force-on, the no-op tick ran and no gang jumped out; visible event crews still spawn. All 3 Nails door paths (Fierce / Strategic / Compassionate) still open the Kaneda fight on `c2_street` with no page errors. Official `perf_check origin/main` vs `b16ca27` OVERALL PASS (native spots ~60 fps, battle 59.85 vs 59.9, card-pick 59.95, long walks 59.95 / 59.9, x4 battle 55.85 vs 56.25, soak heap slope 0.064 MB/battle).
Approved by Erik. Fast-forward onto def995f (v6.5.61). Published commit `b16ca27`; live serves v6.5.62 with no console errors.

### 2026-11-25 — executor (Grok Bot) — v6.5.62 (commit b16ca27) — LIVE after Ernest's OK
Versions: `window.FFF_BUILD="v6562"`, title `.vtag` "v6.5.62", `#ver` text "v6.5.62" (bumped in e95863b).
Ernest asked for the dark-blue talk box to be translucent so the scene shows through, without white words disappearing on bright tiles, and he disliked B's black scrim behind the words. He picked option D (A's approach, B's lightness).
What shipped (same publish as the ambush removal):
- D-style `#wdlg`: 50% dark-blue wash, no scrim. White quotes are 16.5px / 700 with a 1px 8-way text outline, `paint-order: stroke fill`, and a soft glow. Names and narrator lines get the same outline. Auto gets a solid fill so it stays readable. Full-screen choice overlays (`#wdlg.d2` / `.d3`, shops, versus prompts) keep their own type and veil.
- Auto-dock (`dlgPlace`, `DLG_DOCK_COVER = 0.18`): when a line opens, if a speaker's on-screen bbox overlaps the default bottom slot by more than 18%, or their feet would sit under it, the box docks to the top, under the safe area and clear of the HP/SP HUD (`#wstat`). The slot is chosen once per line and never flips mid-line. Runs after `FFF_SCAM.line()` has started, and again after Auto is added. d2/d3 overlays are skipped.
Commits: `50f826c` CSS, `51e2c66` auto-dock, `e95863b` version bump, this handoff entry.
Checks: Ch1 and Ch2 scenes, Lucky 7 (Ban) battle-adjacent talk, bath-hall typography, herbalist shop, a 2-button choice, and a vending machine — no console errors; choices stayed d2 and were not auto-docked. Preview shots in `/workspace/v6560-review/dlg_final_*.png`. Official `perf_check origin/main` vs the dialogue tip (`43e4fe9`) and vs `b16ca27` both OVERALL PASS.
Not in git (dev only): `index_fffonly.html`, `page.canvas.tsx.txt`.

### 2026-11-24 — executor (Grok Bot) — v6.5.61 (commit 44a0391) — LIVE after Ernest's OK
Versions: `window.FFF_BUILD="v6561"`, title `.vtag` "v6.5.61", `#ver` text "v6.5.61" (bumped in 2d95937).
Approved by Ernest after the previews ("add everything from the previews and then it's finished"; "once you verify everything, you can release it to the live build and update our folder"). Fast-forward onto 62b3c59 (v6.5.60). Published commit `44a0391`; live serves v6.5.61 with no console errors.
What shipped:
- Story camera (`FFF_SCAM`): light frame on scene lines; push / pull / hold / shake / bars on `#wv` (one WAAPI animation, gated by the camera setting). Heavy beats hold the push, then ease out slowly (1.5–2.5s, no snap) when the scene leaves that moment — including Aoi "breaking them on purpose", Gouki's deal, Ryo's "knowing" shake, the school-gate and Four Corners pull-outs, Gōda's seal and defeat, and Ban Shigure's push-in after each loss. A push also turns the world camera onto its target.
- Ambush stings hold the punch-in into the fight and settle behind the board; they no longer zoom out before the battle. A KO eases out slowly.
- Nails path voice (Fierce / Strategic / Compassionate) plus Kaneda's door decision (`BOND_Q.c2nq_door`); pacing marks on the heavy NQ scenes; Gōda's "Thirty years" beat plays before the Tetsu reveal.
- Ban Shigure losses: Ryo and Aoi stay down through Ban's lines and the camera push / hold / ease-out; the fade to Genji's gym waits until the ease finishes, and leftover zoom is cleared in the black. All three Lucky 7 losses still wake at the gym (loss 3 still starts Genji's first lesson).
- Ch2 battle backdrops (`FFF_C2BT`): every Ch2 fight location except the roof gets a procedural cel room (cached still in `#bfxB`, lantern / steam / rain / neon on the existing bfx rAF). Kissa Gekko keeps its own cafe art. Reduced motion is still-only.
- Luminescent Ch2 overworld (`FFF_C2AMB`): grade and bloom cached per room; motes, steam, rain, lanterns, and neon ride the existing `c2Frame` loop (one overlay canvas, no new loop). Roof is skipped; reduced motion is still-only.
Checks before publish: backdrops and overworld ambience confirmed in-game at the key spots; Kaneda door on all 3 bond paths; Gōda boiler, street ambushes, club bouncer, gym spar, and a Ban Shigure loss (alley backdrop, fade, gym wake); `perf_check origin/main` vs HEAD OVERALL PASS (all key spots 60 fps, battle 60.0 vs 59.9, card-pick 59.9, long walks 59.9 / 59.8, x4 battle 57.7 vs 57.2, Ch2 draw items +1, soak heap slope 0.053 MB/battle).
Not in git (dev only): `index_fffonly.html`, `page.canvas.tsx.txt`.

### 2026-11-24 — executor (Grok Bot) — v6.5.60 (commit 4374579) — LIVE after Ernest's OK
Versions: `window.FFF_BUILD="v6560"`, title `.vtag` "v6.5.60", `#ver` text "v6.5.60" (bumped in 14a796c).
Everything below is approved by Ernest and published in one push on top of d3c83e4 (v6.5.59 base). Fast-forward, nothing on main to merge.
What shipped:
- Nails questline (Punk route, NQ module, source in `/workspace/nails-art/nq/*.js`, built by `nq/build.py` into index.html, `root.FFF_NQ`): udon corner → Hold the West Street → Cold Water (Kitsune Hotel door) → Wet Paint (west wall tag crews) → The Door Man (Kaneda) → Gōda's Seal in the boiler room → Gōda names Tetsu, club path opens. Journal steps/pins (`d_quest.js`), self-repairing beats (`chainRepair`, `whenFree` never drops a beat, crew counts derived from beaten flags).
- New interiors: Kitsune Udon, Machi Motors, Kitsune Hotel desk (c2_nq_udon/motors/hotel) with Nails' price (20% off) counters, Ginko stall openings n1–n4 (dagashi, drugstore, used books, gacha + capsule-opening beat).
- Kitsune-no-Yu bathhouse: 13 rooms (bath side A genkan, B changing, C bath hall, D steam corridor, E boiler; staff side U1 laundry, U2 staff kitchen, U3 storeroom, U4 stairwell; upstairs K1 Gōda's room, K2 trophy corridor, K3 altar, K4 drying deck), lore beats per room (ōzeki Kitsuneyama, the knee, father's letter vs the city's CONDEMNED letter, THE LOAN with the gray coats), key/stair/chute gates, fog veils, all dressed in-engine once per entry (`k_dress.js`, `PAINT.sento/sentoU/sentoK`), every tub/large prop solid (collision walk-tested in all rooms + udon/motors/hotel).
- Gōda's crew looks (cel, painted by `FFF_YK` / tools in nails-art `yk.js` + `jobs.py` + `bake.py`): Gōda sumo-sized with top-knot and planted standing pose, Kaneda, bath-house Hustlers (happi, irezumi, haramaki, geta), gray coats (+ own dialogue portrait `world/c2_gray_fig.webp`), 3 Punk variants, bulky Flip.
- Ryo/Aoi yankii overworld outfits (overworld only) sold at the West Street stall (850/800/900 yen).
- Layout: informant + his two gray coats and Ban's lantern post moved to Lantern Alley (informant stays all chapter, by decision), herbalist into the old yakitori building (KAMPO noren/neon), bathhouse in the Fox Mart slot by the station, Fox Mart sign + awning.
- Block-win sting v2 (zoom, ink flood with hot edge, hanko slam, crest flare, brushed block name, turf tally); Kissa Gekko + station quarter turn red only at Gōda's seal.
- Ambush surprise stings (front / back / Alley Cat tiers; Alley Cat reworked as quiet flashiness with slow-mo + freeze); fight waits for the sting.
- Hundred Fist Barrage: rush camera centered on the foe, fists land on chest/chin.
- Ginko Shotengai rebuilt as the big covered shopping street (stall slots reserved, `FFF_GINKO`).
- Fixes: distant brawl punches (v6.5.55 brawl ambience `heardList`) played all chapter after leaving Genji's (bug was on live too) — now only in the Four Corners hearing window, outdoors, no dialog; herbalist no-gang zone follows her new building, quest location text says west end; gray coats no longer show a Hustler portrait.
Checks before publish: real-battle six-quest chain to the seal (no errors/stuck steps), Ch1/Ch2 smoke, room-by-room audio audit (no stray SFX/loops), perf_check origin/main vs HEAD OVERALL PASS (all spots 60 fps; long walk ch2 1% low 57.2 vs 51.0; x4 battle 56.95 vs 57.65).
Not in git (dev only): `index_fffonly.html`, `page.canvas.tsx.txt`.

### 2026-11-23 — executor (Grok Bot) — v6.5.59 (commit b0627a2) — LIVE after Ernest's OK
Versions: `window.FFF_BUILD="v6559"`, title `.vtag` "v6.5.59", `#ver` text "v6.5.59" (bumped in b34c591, checked consistent before publish).
Everything below is approved by Ernest and published in one push on top of 70dbe47 (v6.5.58 base).
What shipped:
- BASE close-up camera on every Ryo/Aoi/enemy double and triple: 2x push-in, fighters redrawn hi-res at 2x, HUD blur/dim/vignette, backdrop parallax push-in, per-hit burst, hurt flinch/knock-back, 95 ms freeze, unblurred x1/x2/x3 counter. Code: `cuIn/cuOut/cuBeat/cuDmg` before `comboAnim`; hooks in `comboAnim`, `clashAnim`, `chainAnim`; `drawFigs`.
- `ST.set.cam` ('on'/'off', default on, off for reduced motion, skipped on fast-forward `ST.ff`); switch in Settings > Display and the battle-menu button `#setCam`; per-save, kept across new games. Phone portrait only.
- Aoi per-hit swings (ready/cut/follow-through cells, `SWING_AOI`, `aoiSwing`, `clip.cells`/`clip.snap`) with cyan blade trail, 0.20 s gaps.
- Ryo 4- and 6-hit cards (Kazan Rush, Hundred-Fist Barrage): one beat, burst and flinch per hit.
- Energy and Guard stacks: flare/meter step per Energy card, shield-ring stamp per Guard card (no zoom).
- Signature banners: names word by word (stamp, brush stroke), final blow in slow motion (last 0.30 s at half speed, ~1.2 s zoom, freeze, music dip).
- JoJo-style rushes via the rush director: Hundred Fist Barrage, Hundred Petal Cut, Spring Tide (Ryo rush, stagger beat, Aoi follow-up, slow-mo finish; split-screen dropped for Spring Tide only).
- Five-Step Cut: camera beat per cut (x1-x5 counter), then slow-mo final blow.
- Detention Slip: spirit-gun camera (fingertip close-ups, charge glow, bounce to the slip, pull-out to the blast).
- Partner doubles: two-color word-by-word names (Ryo fire orange, Aoi cyan) and the showpiece (tag-in camera, split-screen beat, slow-mo final blow, fire+cyan burst) for Burn the Line and Final Bell.
- Final-hit red hurt pose: target holds its existing hurt pose with a red flash through the slow-mo zoom and freeze, then recovers/KOs normally.
- Enemy close-up gate (`cuFor`): story.boss, mb_*, mb2_*, plus enforcer, chinpira1, c2_boss, hall_mon, c3_boss. Regular enemies and mb3_* excluded; own side always.
- Fix: enemy doubles/triples drew Aoi's swing frames and cyan trail (Aoi-only swing was keyed on "not Ryo"); enemies now attack with their own sprite (cb730b0). Chapter 1 library/arts/cafeteria bosses (Mizuno, Mai Kurosawa, Kurata) ship as-is with the lunge.
Commits (oldest first):
- `446be6b` add a Combo close-up camera On/Off setting beside Screen shake (default On, Off when the device asks for reduced motion)
- `7e319a4` add the close-up camera (push-in, per-hit burst, white flash, hurt frame, knock-back, 95 ms freeze) to same-card doubles and triples
- `50be5db` give multi-hit single cards, partner chains and enemy 2-3 hit strings the same close-up
- `b34c591` bump the version (FFF_BUILD and the 3 visible version strings)
- `9305678` add the Combo close-up camera switch to Settings > Display (saved and kept across new games)
- `fe090d1` handoff log entry (local, not published)
- `0f60f3b` Aoi swings once per hit on doubles and triples (a re-sequenced cut pose per hit, her burst behind her sword)
- `2cd38ef` handoff entry covers the Aoi swing fix
- `a11fb19` stacked Energy cards flare and step the Spirit meter per card; stacked Guard cards stamp a shield ring per card (no zoom)
- `b9d4032` signature specials: names come in word by word (stamp, brush stroke, thud per word, about 0.4 s) and the final blow gets a 2.4x close-up with a 200 ms freeze, flash and a music dip (in-engine field finishers only)
- `076bb3c` Aoi per-hit strikes, 0.20s gaps, sword trail, retimed combo audio
- `f95c717` enemy close-up is boss-only (cuFor: story.boss; your own side always); regular enemies keep the normal animation
- `75271de` 4-6 hit cards (Kazan Rush 4, Hundred-Fist Barrage 6) get one beat, burst and flinch per hit inside the same clip window
- `36289c7` fix signature name word gap (spacer class collided with the overworld .wsp sprite class)
- `6a76de4` signature final blow: slow-motion approach (last 0.30 s of the lead-in at half speed) so the 2.4x push-in runs about 1.2 s with the freeze at its peak; music dip covers it; audio cues after the window move out with it
- `2d5789e` Chapter 1 and 2 mini-bosses (mb_*, mb2_*) get the enemy close-up like bosses; regular enemies and Chapter 3 harbor minis stay excluded
- `94e0716` partner double names come in word by word, split between Ryo (fire orange) and Aoi (cyan)
- `9c4b05f` partner doubles showpiece: tag-in camera (push on one, whip to the other), split-screen beat, slow-motion final blow with a 280 ms freeze and music dip, fire + cyan burst (respects cam setting / reduced motion / fast-forward)
- `395d82b` close-up gate also covers the named story fighters that are not flagged mini: Hall Monitor Saeki, Ban Shigure, Punk Tetsu, Kagero, Preceptor Hakuen
- `b0a8ed2` rush director (speed ramp, per-punch hitstop, tight camera, warped sound clock) + Ryo's Hundred Fist Barrage: every punch felt, then the slow-mo final blow
- `cc49496` Aoi's Hundred Petal Cut: tight blade rush, every cut felt, then the slow-mo final blow
- `b68dff0` Aoi's Five-Step Cut: a camera beat per cut (push/shift, trail, flinch, short freeze, x1-x5 counter), then the slow-mo final blow
- `f9785ff` Ryo's Detention Slip: Spirit Gun camera (fingertip close-ups, charge glow, bounce to the slip, pull-out to the blast, slow-mo and a long freeze)
- `9680a11` fix the partner-double hit counter (it used the finisher module's screen scale, which the doubles module does not have)
- `180e131` Spring Tide: Ryo's JoJo-style rush (speed ramp, per-punch hitstop/flinch/echo), a stagger beat, then Aoi's 150 felt cuts and the slow-mo final blow; split-screen dropped for this double only
- `b6d4809` final hit of every signature/double: the target holds its existing hurt pose and red hit-flash through the slow-mo zoom and the freeze (softer warm flash while held), then recovers/KOs normally
- `cb730b0` fix enemy doubles/triples drawing Aoi's swing frames and cyan blade trail (the Aoi-only swing was keyed on 'not Ryo'); enemies now attack with their own sprite
Open issues:
- Enemies have no attack-pose art (battle sheets only have idle/walk/run/hurt/kneel/down). Ernest chose to skip drawing them (2026-11-23); they use the lunge.
- No boss or mini-boss has a signature special in the game (Gouki's big move is Disciplinary Barrage, already close-up).
- Harmless `kfocus` marker left in the rush/spirit-gun camera code.
- A hover tooltip on the double-move button seen in recordings is the browser's, already in the game, not on touch.
New rules (Ernest, 2026-11-23): no push until all moves are done and pass; then one push plus a HANDOFF entry; publish only after Ernest's OK.

### 2026-11-23 — main assistant — v6.5.58 (commit 35573d5) — LIVE
State of the game at handoff start.
- Recent changes (v6.5.55–v6.5.58):
  - Quest-complete jingle only on real side-quest hand-ins; distant fight sound bed toward NW (Chuo) and east (Wagashi) borders.
  - New gym exit lines (Ryo/Aoi hear fighting NW and east; Aoi: "What if it's one of the gangs? It might be a way in.").
  - Nails "Kuroda" uses the approved chibi cel art (tan suit, sunglasses, gold shirt) in every Nails key; toll booth idle moved so his feet are on the floor in front of the desk.
  - Gym cinematic entries snap the camera to the stage (leftover W.pan fix).
  - Ban Shigure: after neck roll (thr 0.55/0.35/0.2) he keeps unlimited turns and plays only double/triple strings until Ryo is KO'd. No one-shot, no 1-HP floor.
  - Flip (lieutenant): own cel sheets on suit-guy body at scale 1.18, teal jacket, blond hair, sunglasses; leans on coat rack painted into Kissa Gekko art and on the cafe door post outside; one trash-talk line per return after a loss.
  - Nails TOLL demo restaged: mark stays down and fades; Ryo/Aoi hide behind the red takoyaki cart; Ryo practices Alley Cat on thin air; camera frames them above the dialogue box.
  - NG+: learned gang skills (SAVE.gsk) carry into Ch1 without the outfit, skipping scripted/tutorial fights.
- Half-done / next up:
  - Ch2 boss retune plan (Ban rematch must be unwinnable without Cover Up, winnable with it). Design stage only.
  - Kagero ending cleanup (keep the "quieter" ending; its first narration line looks doubled) and a Ch2 beat that gives the freight manifest.
  - Ch3 redo with crew reputation system; rename Bilge-Rat Sabu.
  - Lucky 7 Arcade on hold.
- Merge note: the main assistant builds from local source packs, not by editing this index.html. Keep edits small and tagged so they can be merged back.

## GGD-37 / GGD-22 — 4x heat vs live (v6563-mai, after GGD-49)

**Cause (not a new always-on loop):** Official `perf_check` skipall only taps buttons whose text starts with `Skip`, then Close. On live (`b15775f`), the Chapter Two crane-pan Skip does **not** set `W._c2SkipCine`, so the arrival cinematic starts after the trans. Those scenes have no `Skip` button, so official live stays in `#wdlg.on.scene` / `W.dlg` / `W.cut` with no roamers (`dgF=0`) — the overworld is held still, which understates live 4x heat (gym 58, town 48). On mai, trans Skip sets `_c2SkipCine` and `c2Cine` aborts the arrival talk (`c2AbortTalk`), so official mai is already true town idle (roamers running). That skip-behavior difference is the entire official "mai is heavier" gap.

At a fair true idle (skip flags + `c2AbortTalk` on both), mai is **lighter** than live at every official Ch2 spot (~10–16 cpu_busy points), with fewer world DOM nodes (439 vs 498 at the gym) and lower script/recalc. Disabling S2 c2Frame extras on mai did not close the official gap (it was never the 10-point cause). Ch1 4x heat was already even.

**Fixes (look preserved, no new loops, FFF_BUILD not bumped):**
- Seal-2 `c2Frame` hooks no longer call `hookBattle` every frame (still at init + `c2Pop`). Wagashi `flowTick` / crew sync runs only when that quest is on or done (or after the sento seal). Indoor-rain hide runs only when the room changes. Phase 5 chain/paint/turf runs only when `p5Enter()`, and `applySeTurf` applies once.
- C2AMB: cache the overlay size for 500ms (avoids a forced `clientWidth` reflow every frame), only set `display` when hidden, and hide while EATG is busy.
- EATG: pause the hidden world (`W.paused`) for the duration of the eat overlay so eat-anim 4x is not world+minigame stacked.

**Official perf_check:** run with a leftover-talk hush after skipall so live also reaches true overworld idle (same cleanup extra_perf already uses). Do not freeze mai to match stuck live cine.

## Merge ggd50-garden into v6563-mai (274dccc)

Merged `55ddcad` (clinic garden, chance picks, yard map, meal edge) into `25d54f3` (GGD-37 S2 frame gates). Auto-merge was clean. `tools/s2/build.py` re-injected both; FFF_BUILD stays v6562.

Garden adds no `c2Frame` / rAF / interval hook. Clinic pots pop on clinic enter; yard-map pins update on town pop and quest refresh only. GGD-37 gates (no per-frame hookBattle, quest-gated flowTick, rain hide on room change, p5 turf once, C2AMB size cache, EATG world pause) are intact.

## 2026-11-28 evening — yankii draft iteration (pose lock)

Kept the GenerateImage full-figure pipeline. New draft:

  /workspace/v6568/review_cardsets/repaint/draft_preview.png

Ryo poses are now distinct (idle guard, left-side jab, haymaker with fire,
FFF crouched wind-up). FFF is the closest silhouette match. Did not write
first_set_preview.png or update FIRST_SET_READY — still short of finished
official-cel quality (style, fire orb, Aoi lean, slash lettering/FX, faces).
Quality-gate preview left in place. No merge, no publish, no build bump.

Takes and notes: tools/cardsets/REPAINT_NOTES.md, tools/cardsets/post_yankii.py
