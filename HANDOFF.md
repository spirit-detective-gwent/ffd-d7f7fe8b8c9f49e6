# Fox Fire Fist — HANDOFF notes

> **START HERE: `/workspace/handoff/START_HERE.md` (same file at the repo root `START_HERE.md`).** It lists what's done, where to pick up (worktree `/workspace/ch1-redraw/wt`, branch `ch1-redraw`) and every notes file with its absolute path.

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
- **NEW PERF RULE (Ernest t3709u, Dec 3 2026; replaces the old '4x must be >= 40 fps to publish' rule):** during development the 4x / old-phone check no longer blocks playtest publishes. Publish when it runs well on Ernest's iPhone 15 (~60 fps at normal speed). Each update still gets a quick 4x check of only the new or changed areas; dips are fixed as we go and do not delay the release. The full strict 4x >= 40 fps check happens only before the real launch. Carried to the next update: the 4x fixes for the East Campus lock route, the town (school-map chase, lot/road, viaduct) and the station.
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

## Ch2+ stealth & ambush rules (Erik, Dec 5 2026; t1419u-t1424u). STANDING RULES for Chapter 2 onward (Ch1 stays light as it is now)
- **Hearing bubble.** RUNNING inside a Rider's hearing bubble = heard INSTANTLY: he turns at once, no grace delay, and no Alley Cat / back ambush is possible. WALKING inside it keeps the Ch1-style delay (turn, then '?', then notice), so a back ambush is still possible.
- **Close turn-around is not "caught" yet.** If he turns (hears you) and the fight starts right away at close range, it only counts as caught if he survives round 1. Knock him out in round 1 = no alarm, no reinforcements, run stays clean. If he survives round 1 he calls out: that is caught (backup comes, clean flag lost).
- **A '!' sighting on the map = caught immediately** (cone core or lamp light): the overpowered crew, plus backup and the scout ride-off where the street has them.
- **The '?' cone-edge beat is a recoverable warning** (about 0.5 s; he turns toward Ryo). Get back into cover / out of the cone in that window and he goes back to his routine. Kept switchable to "caught" in code (one flag) pending Erik.
- **Shopfront-style pairs call reinforcements** when they catch you: the next zone's men come running as an extra wave (no single wave over 3; those men are then gone from their post).
- **Clean run** (the scout never alarms) = NO item bonus, but the later streets start with one fewer man posted, and Nails' debrief gets a special line ("Nobody saw a thing. Good.").
- **Rewards follow Ch1:** unseen = normal crew, spotted = overpowered crew. No bonus.
- **Pull size follows Difficulty** (Normal 1, Stronger 2, Strongest 3) from the crew; no group or wave over 3.
- **Alley Cat is unchanged** (the man starts on the floor, Ryo gets a free first turn). No new takedown mechanics or animations.
- **Street takeover maps:** each street gets its own zoomed-in map (about 1.5 phone screens), entered from its town gate only during a takeover quest. Same tap-to-walk with Aoi following, hiding spots, throwables, and the route's ally (Flip for Nails) with one whistle per street. The ally never bails Ryo out; he walks in with the end crew to take the street after the last man falls. (t1424u, t1430u)
- **No text labels on interactables (t1426u, Ch2 onward; Ch1 keeps its prompts).** No 'Hide' / 'Pick up' / 'Alley Cat' pills. Things Ryo can use get a soft sparkle (the shared FFF_GLINT twinkle: teal on hide spots, gold on throwables); tapping the object (or Use on keyboard / pad) walks up and uses it. Alley Cat triggers by walking up to an unaware man's back (no label). The ally's whistle stays a HUD button.
- **Throwables replace the crate knock and lamp switch (t1428u).** One sparkling pickup per guard GROUP placed near cover (Wagashi Row: a bottle by the cart, a can by the crate pocket, a roof tile by the van). Ryo walks to it and picks it up (one at a time; a small icon beside the street banner). While carrying, a tap within ~200 px throws it (short arc, clatter); the nearest man to the landing spot walks over, looks around for ~4 s (split from his group, Alley Cat open on his back), then walks back. Out of range = Ryo walks closer first. Taps on Ryo, a hide spot or a man still work normally while carrying.
- **Whistle (t1430u):** the ally pops up on a roof ledge above the street, whistles, every head in zones 2 + 3 turns up to him for ~4 s, then he ducks away. Once per street.
- **One scale (t1428u/t1429u):** every character on a street map (men, shopkeepers, the ally, Punks, Ryo, Aoi) renders at the town-map size (Ryo's town height). The men are the defending crew's real sprites (Masa's streets: c2_boso, as the S2 / tk.js crews).
- **Masa's Alert (t1426u/t1427u):** a slim vertical bar on the RIGHT edge, base-bar style, on the TOWN map only while the takeover campaign runs (inside a street only the small UNSEEN / SPOTTED banner shows). A street where Ryo got caught fills one notch, counted when he is back on the town map (once per street). Saved in `e.wsAlert {n, st}`. Hooks: `FFF_WST.alert()` (notches), `FFF_WST.extraMen()` (+1 man posted on the next street per notch, the street's own notch excluded; extras go to its `x*` stations), `FFF_WST.depotHeat0()` (the depot's starting Heat; the depot branch is on hold and NOT modified). A clean run leaves it empty; `quayFewer()` still applies.
- **Transitions (t1430u/t1431u):** ENTRY: the town camera eases in on the gate, match-dissolves into the close-up street (gate at the same screen spot), music ducks out under rain + a distant scooter, 24 px letterbox bars slide in and STAY while sneaking (the sneaking cue), title card (street name / defenders' ground), then the ally's 2-3 line intro and he slips off into the alleys (no idle ally at the entrance). TAKEOVER (automatic, no tap): last man down = a 0.3 s freeze + silence, the ally and the end crew walk in, the banner unfurls (cloth snap), cloth and lanterns flip to the taking side one by one rolling toward the camera with a wash spreading from the banner, shopkeepers peek out, letterbox away, the camera pulls up and out and dissolves into the town view of the same street already taken, stamp (street / taking side's ground), control returns. All finite CSS / WAAPI; no always-on loops.
- **Battle stage:** every fight started on a street map uses its live painted stage (FFF_C2BT room 'wagast': rainy back street at night, flickering lamps, canal glints, a scooter headlight sweep), running only on the battle rAF.

### Street maps are route-agnostic: the route config schema (t1432u)
One street (geometry, art, stations, hides, battle stage) is built once in `tools/wagastealth` (`FFF_WST.STREET`); everything route-specific reads `FFF_WST.routes[id]`. No Nails / Masa / Flip names live in the street code. Live: `nails`. `stub` is a placeholder (never reachable) that proves the swap.
```
FFF_WST.routes.<id> = {
  id, live, save: '<e key for this route's street state>', pre: '<man key prefix>',
  quest:    { active() -> bool (the gate opens), campaign() -> bool (Alert bar stays on town), take() (quest flags / turf / map flip) },
  defenders:{ crew, name, sprite (default for groups), ground ('Masa's ground' = title card subtitle),
              groups: [ { z, name, stations: [STREET station ids, in posting order; x* = Alert extras], count: {1:n,2:n,3:n} (by Difficulty),
                          scout?: station id, sprite?, throwable: { at:[x,y], kind:'bottle'|'can'|'tile' } } ] },
  attacker: { side, introChar, whistleChar, endCrew: [ids], ground ('Nails' ground' = exit stamp), color: 'r,g,b' (wash + stamp),
              banner: { cloth, glyph, slip, lan, lanFill } (banner + red-street art), shopkeeperRecolor,
              intro(info{total, groups}) -> lines, fin, finClean, finSeen, debrief: { unseen: [who, line] } }
}
```
Stations (patrol posts + routines) live on the street: `FFF_WST.STREET.stations[id] = { x, y, fa, rng, ang, pose ('shove'|'smoke'|'look'|'kneel'|'pace'|'chat'|'chat2'|'bike'|'idle'), pace?, scout?, bike?, extra? }`. The posted list is decided once per street visit from the route's counts + Alert extras and saved (`e.<save>.posted`).

## Log (newest first)

- **2026-12-07 11:40 PM EST, mat-spar (branch `mat-spar` off origin/main v6.5.83, unpublished, no version bump)**: Ernest t3900u: Ryo and Aoi never used a spar animation on the training mat. The mat beats (`matIntro`, `matDrill`, `matEnding` in index.html, right after `TRAIN_INTRO`; search `v6.5.84 mat-spar`) now use real spar cels, one script per bond path (Fierce, Strategic, Compassionate = `balanced`; no path = a mild Strategic version).
  - **Cels (all outfit-aware sheets, so nobody changes art mid-scene):** `<who>_gym` (row 0 = fists-up bounce stance + jab/cross, row 1 = alt jab/hook, row 2 = kicks; the same strip as the heavy bag and Genji's ring spar; Aoi keeps her sheathed blade), `<who>_kn` (the knee), `<who>_walk` idle (arms down). The old `*_pat` / `*_cin` / `*_rdy` mat cels are gone from the mat. Hits, slips, blocks, recoil (x / lean / hop), the helping lean, nod and bow (a hinge: the upper half of the same cel folds at the hips, `mFoldSet`) are code motion on those cels. Camera push-in with `teachPush` (about 1.8x), never a cut-in picture.
  - **Beats:** intro (before the training menu), drill (after a card is trained: the player's fighter works a combo on the partner), **new** `matSparIn` (the squaring-up beat before the "Spar with" practice fight, `trainSpar`), ending (menu closed, or the practice fight over). The ending reads `W.matOut`: `'win'` = the player's fighter won the spar, `'lose'` = the partner did (set where the matspar fight returns, next to `matEnd`), `''` = training only (a draw). Fierce: winner's cross, the loser skids and drops to a knee, gets up, fist bump (a draw = both trade crosses, then the bump). Strategic: the loser overcommits, the winner slips and lands a stopped, light counter, both nod, arms down (draw = both stop short). Compassionate: a gentle hit, the loser takes a knee, the winner walks over, leans in to help, the loser rises, both bow (draw = soft bump, then the bow). Intro/spar-in: Fierce = exchange then a fist bump; Strategic = nods and probing jabs; Compassionate = a bow first, then a soft exchange.
  - **Rules kept:** tap skips and restores positions/zoom/art; every timer is finite and guarded by `W.matTok`; no always-on loop; no Flame, no blood; `opnPose`, `ryo_amb`, `ryo_opn`, Alley Cat and the ambush code untouched; the walk sheets untouched (the leg-lengthening job can rebase freely: this job only reads frames of `*_gym`, `*_kn`, `*_walk` idle).
  - **Tools:** `tools/matspar_rec.py <tree> <outdir> <fierce|strategic|balanced|none> <ryo|aoi> <flow|sparwin|sparlose|spardraw>` records the scene in-game at 1x (flow = intro, menu, Enhance, drill, close, ending; sparwin / sparlose use a stubbed `fight()` so the result beat can be seen without playing a battle).
  - **Open:** there is no sprite frame for an offered hand (the strike cels carry a baked spark), so "helping up" is the winner walking over and folding in beside the kneeling one.
- mat-spar follow-up (Dec 7, late): cherry-picked ryo-walk 34641a45 (longer legs, plain jacket) so the scene is reviewed on the new walk sheets; Ryo's gym strip + kneel sheets (uniform + 13 outfits) rebaked with the same LEGX legs + plain jacket (bake.html LONGJOBS gains gym, kn; tools/matspar/bake_gymkn.sh), ryo_kn ?v=ms1 (gym uses BUILD). Bow hinge pivot 0.49 for both (Ryo's waist rose ~14 px). MG.hook = cross cel [6,0] (the strip hook cel [5,1] shows the back of the head). ryo_sparkn (ring KO) not rebaked. Merging with ryo-walk: the cherry-picked binaries equal 34641a45; bake.html LONGJOBS line will conflict, keep the gym:1,kn:1 version.

- **2026-12-07 4:50 PM EST, handoff entry point**: added START_HERE.md (root + /workspace/handoff) and /workspace/handoff/CAST_REDRAW_HOWTO.md for the remaining cast redraw (drum, art_gen, s_pony, nurse, Genji/Tatsumi). AUDIT.md line 7 marked stale.

- **2026-12-07 3:50 PM EST, Alley Cat v3 wired (ch1-redraw, unpublished)**: the approved crouch-run and Ryo/Aoi v3 takedowns are the Alley Cat move now (`@@FFF_TD3`, `tools/takedown/wire.py`). Lone = KO, crew = battle from the hit freeze. Front/back regular ambush handoff: see `tools/takedown/ANIMATION_HOWTO.md` section 7 "Regular ambush (front/back), keeping Alley Cat separate" (copy at `/workspace/handoff/TAKEDOWN_ANIMATION_HOWTO.md`). Guard test: `tools/takedown/test_td3_route.sh`.

### 2026-12-07 2:45 PM ET — executor (Grok Bot) — ch1-redraw: takedown animation method guide for the ambush handoff — STATUS: notes only, not published
- How we build the paired takedown / ambush animations (rotoscope from Erik's reference videos only, MediaPipe + hand-marked joints, planted-foot lock, stride calibration, two-body grip IK, harness + side-by-side review): **tools/takedown/ANIMATION_HOWTO.md** (copy at /workspace/handoff/TAKEDOWN_ANIMATION_HOWTO.md).
- Front/back ambush paired animations go to the second assistant (Erik, Dec 7). Ryo/Aoi rear takedowns v2 are in progress and awaiting Erik; nothing is wired into the game.

### 2026-12-05 4:57 PM ET — executor (Grok Bot) — v6.5.78 (rel-6578): Ch1 story/scene + gameplay/polish set, Ch2 roombg-fix + four-corners, no-foxfire — STATUS: PUBLISHED / LIVE Dec 5, 2026 4:57 PM ET as origin/main e11ad41

**PUBLISH (Erik's OK t1424s7645 "Yes, publish v6.5.78"; set approved t1406u):** `git push origin e11ad41:main`, fast-forward from `1d68163` (v6.5.77), no force. Pushed SHA `e11ad41dbbbfa1227c225931b60ca9c875571407` (build commit e5c5785 + rebuild tools). index.html md5 `fa2862d07bc63f59a83f4a6fcf8f469e`, FFF_BUILD "v6578", title/#ver v6.5.78. Pages build `built` for e11ad41; cache-busted live index.html md5 identical; headless 390x844 live load through New Game + the opening to the first tutorial battle: 0 page / 0 console errors.

Merged (`--no-ff`, branch rel-6578 off ch1-int 1d68163, in order): bando-run cff08d8, aoi-sfx-v2 d27a563, r2-redraw e728ad5, gouki-collapse 21b3271, strike-rules 671a3ac, gym-sidebar 235adc8, gouki-pa d3ba592, hud-switch 6e7102f, sota-eyeflash 89f4f86, gouki-r2show 1d9a9f0, ember-gouki 29049fa, gouki-ending 3d28cb9, chase-handoff c4fc644, gouki-bondchoice 99b28b3, ryo-bounce 48df464, exit-sfx bcddd7b, roombg-fix aec704a, four-corners 36a2a03 (own merge faa69cf, revertable), no-foxfire 982bce3 (last). Conflicts (index.html only) in gouki-pa / gouki-ending / gouki-bondchoice, resolved with each branch's apply.py (+ gouki brown-eye sprite assets synced). Held back: takeover-quest (+ Nails briefings), nails-indoor, nails-turned, masa-depot, room-leftover (duplicate).
Rebuild: `tools/rel6578/rebuild_rel6578.sh` (ch1-int recipe + 19 injectors + bump) byte-identical. Tests (4x harness clock, chase 1x, 0 page/console errors everywhere): Ch1+Ch2 play-through 26/26; every branch suite green (details + counts in /workspace/merge-ledger/MERGES.md, logs /workspace/rel-6578/test/). Review stills /workspace/rel-6578/shots/review/.
Post-release slow-phone check (ch1-fps prof.py, Chromium 4x CPU, 390x844, 1x game speed, local tree byte-identical to live): p50 16.7 ms / p95 16.7–16.8 ms at idle, CY1, SF1, all bases and the route loop, 0 errors; open-ground walk p95 49.9 ms (v6.5.77: 66.7) because a world dialog interrupts the walk, as on v6.5.77. Results /workspace/rel-6578/perf/.
Note: this HANDOFF entry is committed on rel-6578 after the push and is not on main yet; it rides the next release.


### 2026-12-04 10:47 AM ET — executor (Grok Bot) — v6.5.75: boss signature specials + strike poses, Gouki's new faces, Kimura close-up, seal story, Ryo lines — STATUS: PUBLISHED / LIVE Dec 4, 2026 10:47 AM ET as pub main 4050b423 (Ernest t3773u one-time OK) — CLEAN HANDOFF to the next bot (Ernest t3787u)

**Live now:** v6.5.75 (FFF_BUILD "v6575"). Built from branch sun3-v6575, commit 626cd78c (worktree /workspace/sun3/v6575). index.html md5 `d97323677e808b2cb9d633a15b7326e3` (built twice, identical; live copy checked: served index.html md5 d97323677e808b2cb9d633a15b7326e3 matches, Pages build "built" 10:53 AM ET, world/bsp_*.webp served). pub commit 4050b423 (4050b42328cffe3ec1b16b3dfc4aab9943eec8bc).
**Base:** sun3-ch2-ban 62d8446a (= v6.5.74). Merged: sun3-bossspec (2ecfe506, b71d9ecf, 6ddadba3, dac65992, 36b596f7) + sun3-kimura (d5f2702e, e98d7e37, 2b196033) in merge 1b5629cf, then 626cd78c (Gouki faces + cache tag). Merge manifest with every item ticked: /workspace/sun3/release/CH1_NEXT_MERGE_MANIFEST.md.

**What is in v6.5.75 (plain words)**
1. Kimura Goro close-up: in the opening fight, Ryo's Fox Fire Fist on Kimura now cuts to Kimura's own worried close-up (and a wince when hit), drawn in the same cel style as the other Ch1 foes. Files world/celfoe_stu_kimura.webp, _face.webp, _pain.webp; all faces of a fight are preloaded at fight start.
2. Seal story: new dialogue about the broken seal across m1, m3, m4 and just before the Gouki fight (the gym trail leads to Gouki; his last words after his free-will line); the confession's gray-coat line split in all 3 Bond paths; the "central district" destination removed everywhere (confession, his bio, Chapter One journal, old ending lines) because Ban now leads them on; Genji's first Ch2 gym talk reacts to Gouki breaking the seal.
3. Aoi's card tag is now "Born to hold the line." (was "The blade that keeps him honest."; sub stays "Warden Heir").
4. Ryo's voice: 18 spots restored to his snappy, cocky Yusuke-style comebacks (serious, not goofy): nurse fight starts, Periodicals, the captain talk and Gouki, the shrine, the fierce Bond reaction, field banter, Gouki's third revival, the gym doors, Mizuno's drum tape (2 places), "saves me knocking", the cancelled toll, the bath, last stop, a cinematic line, "I'm fine" (2), "happy out of it", "errand boys", and the Bond hall (tools/ch1final/ryovoice_edits.py, 24 edits).
5. Boss signature specials for 14 bosses. Each boss fills a thin meter under his HP bar. When it is full he spends one turn on a TELL (a glow, one line in his voice and a hint that names the counter). If you do the counter that turn, you get a pop (e.g. STANCE BROKEN) and he is stunned; if not, his special fires as a short cinematic: his name banner at the top in his colours, a zoom on his wind-up, zooms on Ryo taking each blow (Ryo's serious hurt poses), hit-pause, a flash in the boss's colour (never black-and-white: that is only for the fight-ending blow), shake, heavy sound, then the camera pulls back. The hand cards and buttons fade out during it. Regular enemies have no special.
6. Strike poses: a wind-up and a contact pose for Jin, Punk Tetsu, Nails, Daigo, Saeki, Bando, Kurata, Mai, Ban and the Man on the Roof, drawn from each boss's own stand sprite (same size and feet line). They show ONLY during their special (charge = wind-up, each blow = contact); everywhere else the stand art is unchanged. Gouki, Masa and Mizuno keep their stand by request; Gōda has none yet (see half-done).
7. Gouki's close-up faces redrawn as a serious grown man: cold, narrow-eyed face before contact, gritted-teeth wince on the hit (world/celfoe_gouki.webp, _face.webp, _pain.webp). The close-up image URLs now carry ?v=6575 so home-screen apps fetch the new faces.

**Per-boss specials** (damage = per hit x hits, before Guard)
| Boss (as shown) | Special | Tell line / hint | Counter on the tell turn | Counter result / special damage | Off where |
|---|---|---|---|---|---|
| Big Daigo | Lunch Money Shakedown | "Lunch money. All of it." / deal 3+ | deal 3 or more | INTERRUPTED, stunned / 3x3 = 9 | only in his Periodicals event (peri_ev) |
| Hall Monitor Saeki | Final Write-Up | "Running in the halls? That's a write-up." / don't attack | don't attack (Guard / charge only) | NO VIOLATION, stunned / 2x4 = 8 | — |
| Bando | Anchor Leg | "Lane fee's due. On your mark…" / deal 4+ | deal 4+ | INTERRUPTED / 4x3 = 12 | — |
| Kurata | All-You-Can-Eat | "Seconds for me. Nothing for you." / deal 4+ | deal 4+ (he eats +4 HP on the tell either way) | INTERRUPTED / 4x3 = 12 | — |
| Kurosawa Mai | Grand Finale | "Off tempo. One more bar…" / Guard 3+ | end the turn with Guard 3+ | OFF THE BEAT / 2x6 = 12 | — |
| Mizuno | Silent Stacks | "Shhh. Quiet hours." / Guard 3+ | Guard 3+ | BRACED / 12x1 = 12 | — |
| Gouki | Expulsion Order | "Last warning, Kazan." / break his Guard | break his Guard 6 (Pierce) | STANCE BROKEN / 5x3 = 15 | ON in the revival loop, OFF in the Bond finale (gkFin) |
| "Nails" Kuroda | Gold Rush Rake | "This street's toll just went up." / deal 5+ | deal 5+ | INTERRUPTED / 4x5 = 20 | — |
| "High-Score" Jin | Perfect Combo | "Final round. Perfect combo incoming." / break his Guard | break his Guard 6 | STANCE BROKEN / 4x5 = 20 | — |
| Gōda Daizō | Boiler Burst | "Boiler's hot. Time for your soak." / break his Guard | break his Guard 7 | STEAM BROKEN / 9x2 = 18 | — |
| Foreman Masa | Last Freight | "Last freight of the night. Stand clear." / break his Guard | break his Guard 7 | STALLED OUT / 9x2 = 18 | — |
| Punk Tetsu (HUD name, e.g. STRANGER) | Alley Rampage | "Grown-up time, schoolkid." / deal 4+ | deal 4+ | INTERRUPTED / 2x6 = 12 | OFF in the scripted ckDoom fight |
| Ban Shigure | Cold Rain | "I've counted enough." / Guard 3+ | Guard 3+ | NO OPENING / 6x4 = 24 | only in his real fights (banF); OFF in the scripted alley losses (enfDoom) |
| ??? / The Man on the Roof | Thousand Ash Palm | "A long night, Wardens. Let me end it." / deal 6+ | deal 6+ | OUT OF THE SMOKE / 7x3 = 21 | never says "Kagerō" (??? until the reveal) |

**Files, injectors, build order**
- Boss specials: tools/bossspec/bossspec.js (BOSSSPEC: CFG table above, cfgOf, whoOf, meter/tell/read/fire around E.applyMove / E.aiMove) + tools/bossspec/bossspec_cine.js (BS.play runner, camera Cam, Mover, K.hit / K.fin / K.pose, poseSet, the 14 scripts in BS.cine) -> spliced by tools/ch1final/bossspec_edits.py before "root.FFF_UI = { holdShow".
- Strike poses: world/bsp_<boss>_w.webp / _c.webp (20 files), cut by tools/bossspec/mkposes.py from review/strikeposes/gen/<boss>.jpg; contact sheets review/strikeposes/<boss>.png.
- Kimura: tools/ch1final/kimura_edits.py, seal_edits.py, ryovoice_edits.py (+ bondlines_edits.py update), tools/p2battle/src/p2_engine.js / p2_fx.js (CELFOE entry + preload), tools/students/head.py, tools/kimura/build_face.py.
- Gouki faces: world/celfoe_gouki*.webp (art source /workspace/sun3/gouki_face, README there); ?v=6575 in p2_engine.js (P2_CELFOE src and faceLoad im.src).
- Version: tools/ch1final/release_edits.py NEWV = '6.5.75'.
- Build: `bash tools/ch1final/build.sh` from the tree root, run twice, md5 must match. Order at the end: ... memsafe_edits, ch2ban_edits, bossspec_edits, kimura_edits, seal_edits, ryovoice_edits, ui_edits (ALWAYS LAST).
- Published files: index.html, the 20 bsp_*.webp, world/celfoe_stu_kimura{,_face,_pain}.webp, world/celfoe_gouki{,_face,_pain}.webp, HANDOFF.md (script /workspace/sun3/release/publish_v6575.sh).

**Tests (run from the tree root with /workspace/pwenv/bin/python)**
- Results on the final build d9732367: t_bossspec2 Ch1 50/50, Ch2 60/60; t_bossspec 16/16; test_ofuda P (Gouki phase 1 -> revival loop -> Bond -> Double) 52/52; t_story PASS (seal lines, Gouki confessions, Genji, Aoi tag); t_open all fight/event checks PASS, no page errors (known missing still n0_ota_door); t_battle 90/90 run alone (fps median 60, min 45; a run in parallel with 3 other tests had 2 Aoi KO timing fails, gone when run alone).
- Quick 4x (perf_bossspec.py, Gouki fight, 4x CPU throttle): idle 59.3 fps, card barrage 48.9, Expulsion Order cinematic 42.4 (box load 1.6). 1x stays at 60.
- Gouki faces checked in game: Ryo's Ember Breaker on Gouki shows the new cold face shot, then the gritted wince on the hit (tools/bossspec/probe_gface.py).
- Commands: tools/bossspec/t_bossspec2.py . 1 and . 2; tools/bossspec/t_bossspec.py .; tools/ofuda/test_ofuda.py . <port> P (Gouki finale); tools/kimura/t_story.py . <outdir>; tools/sun3ch1/t_open.py . <outdir>; tools/p2battle/t_battle.py . <outdir>; 4x: tools/bossspec/perf_bossspec.py . 4 (run alone).
- Known harmless: t_open reports "FAIL screens taken" for missing stills n0_ota_door (and sometimes q_hall_team); same on live, all fight/event checks pass.
- Videos: /workspace/sun3/bossspec/videos/<boss>.mp4 (special lands) and <boss>_counter.mp4, reel videos/boss_specials_reel.mp4 (106.6 s).

**Half-done / gaps**
- Gōda has no strike poses: his stand sprite is wider than the figure box, and the generated poses did not match its size cleanly in time. He uses his stand art.
- Card-name mismatches (offered to Ernest, no answer yet): Jin's "Ten-Hit Combo" is 5 hits; Kagerō's Talisman says 4 cuts but is 2 hits.
- On the PC arena layout, a boss that has a PC hi-res figure keeps that figure during his special (the poses are drawn on the phone board).
- Existing stakes side effects: Bando's tell can trigger the "lane fee" chip; Kurata's heal tell triggers "second helpings".
- Punk's label in the ck6 fight is the HUD name ("STRANGER").
- Masa looks bigger than Ryo in his special (his own big sprite while Ryo crouches; one camera for both).
- Ban's special video was recorded with Ryo at HP 99 only so the clip reaches the special.

**Current rules**
- Ask Ernest before publishing (this release had his one-time OK, t3773u). Never share the game link.
- 60 fps target. Perf rule (t3709u): a quick 4x check of the changed areas each update; strict 4x >= 40 fps only before launch.
- Rated T, set in 1999. No blood.
- Ryo is serious, but his voice is snappy, cocky Yusuke-style comebacks (not goofy).
- Cinematics use existing sprites only (no cut-in art). Nothing at the bottom of the screen during them; hand cards and buttons hidden. True black-and-white only for the fight-ending blow.
- Keep the look glints; keep figures at their normal scale; self-review everything; send full videos only.
- Every release: a merge manifest with every branch/commit ticked and verified in the build, and a HANDOFF.md entry.
- git add specific files only; restore deleted pub files with git checkout; never touch index_fffonly.html or page.canvas.tsx.txt.

**Next up:** Ernest and the other Gwent bot build Masa's depot and Jin's Neon Game Center.

### 2026-12-04 5:36 AM — executor (Grok Bot) — v6.5.74 integration on sun3-ch2-ban (Ch2 Ban arc + sun3-memsafe v6.5.73) — STATUS: PUBLISHED / LIVE Dec 4, 2026 5:36 AM ET as pub main 5a82bc3c
**Build:** index.html md5 `c56e2c46a225485b5d17c176853ec24e` (build.sh twice, identical; node --check 4/4; commit 474da1a2). Branch sun3-ch2-ban, merge a2c0c039 of sun3-memsafe (74a19a33/dfb4925c: crash fix fcbc11d7 + HUD fix e2689de1) into the Ch2 Ban arc. build.sh order: ... memsafe_edits, ch2ban_edits, ui_edits (last). NEWV 6.5.74.
**Ch2 Ban arc:** tools/ch2ban/parts/p1-7.js -> ban.js (tools/ch2ban/mk.sh), injector tools/ch1final/ch2ban_edits.py (27 anchored edits + the CH2BAN block). Plain-words changelog: /workspace/sun3/ch2script/OVERNIGHT_CHANGES.md. Progress: PROGRESS_GG108.md.
**Harness notes:** after a Ch1 Gouki run, FFF_SCAM.st.boss could stay set and bossHoldStill() froze the Ch2 map loop -> cleared on Ch2 town entry (CH2BAN staleCam). Ch2 fast driver: tools/ch2ban/path_ch2.py <tree> <path> [--skip-ch1] [--dump f]. Perf: tools/ch2ban/perf_ch2.py NEW BASE.
**Tests (v6.5.74):** t_open + WebKit 55 PASS, known missing stills only (n0_ota_door, q_hall_team; same on live). path_ch1 ALL PASS on rerun (first run: flaky bike-chase bot). Ch2 fast path Ch1 start -> arcade boss -> Punk Tetsu: fierce, strategic, balanced ALL PASS, no page errors. Quick 4x of new hunt spots: 1x 60 fps; 4x 38.4–40.7 (plaza 39.2 matches base 39.1; east-lane guards 38.4 vs empty-lane base 44.4). Changelog: /workspace/sun3/ch2script/OVERNIGHT_CHANGES.md (copy in tools/ch2ban/OVERNIGHT_CHANGES.md).
**PUBLISH (Dec 4, 5:36 AM ET, Ernest t3738s14746: "Yes, publish v6.5.74."):** shipped build sun3-ch2-ban 62d8446a, index.html md5 `c56e2c46a225485b5d17c176853ec24e` (built twice, identical). pub commit `5a82bc3cb854b842260d074d426dcdb10ae4d14f`; `git ls-remote origin refs/heads/main` equals HEAD; live index.html md5 matches. Files: index.html + HANDOFF.md only (no new art; 6 leftover unreferenced world/silintro files in the worktree were not added). index_fffonly.html / page.canvas.tsx.txt untouched. GitHub warned that index.html is 56.74 MB (over the 50 MB recommendation); the Pages build for this commit is `built` (the prior v6.5.72 / 8c4fbf9e Pages API builds had reported `errored` with duration 0, though v6.5.72 was already being served).


### 2026-12-04 early — executor (Grok Bot) — v6.5.73 crash-fix release on sun3-memsafe — STATUS: folded into v6.5.74 (not shipped alone)
**Build:** index.html md5 `f8c076b9c169c0d1dc83242e3eb28016` (tools/ch1final/build.sh twice, identical; node --check clean). Commit 74a19a33 on sun3-memsafe (fix fcbc11d7, base sun3-ch1-candidate d08dde29). Live before: v6.5.72 = pub 8c4fbf9e.
**Why:** Ernest t3719u: on an iPhone 15 home-screen app a new game reset after Ryo's first intro move, before Fight A. Not reproducible in Playwright WebKit/Chromium; best explanation is iOS killing the page for memory (a reload mid-opening restarts the opening, SAVE.intro is 0).
**Changes:** (1) tools/ch1final/memsafe_edits.py (build.sh, before ui_edits): the title siren loop (TB.buf.sirens, ~88 MB PCM) is dropped when the title is left; the silhouette intro's music + sfx beds (IntroAudio._warm, ~77 MB PCM) are released when it ends. ~165 MB less at Fight A, no audio/visual change. (2) Ryo HUD face fix e2689de1 (painted-face crop). (3) Version bumped to 6.5.73 in release_edits.py (NEWV).
**Tests:** full suite review/tests/memsafe/summary.log: all pass except the known t_open missing stills (n0_ota_door, q_hall_team; same on live) and two flakes that pass on rerun (t_battle ryo idle-relax; t_guard2 18/18 x3). 4x fps vs live: lock 59.7/55.6, fogwalk 59.6/60.1, shrine ~59.5, town 52-60 (lane 52.3 vs live 50.4 uncontested), station 55.7-58.8, main hall 60. Nothing under 40. Tools: tools/memsafe/ (repro, RELEASE_PREP.md with publish + rollback commands).
**In progress:** Ch2 Ban arc on branch sun3-ch2-ban (another worker); not in this build. Not audited/merged (Ernest t3737u): sun3-dread-art, sun3-dread-gouki, sun3-dswalk, sun3-mainhall, sun3-uni.
**Rules still in force:** perf rule t3709u (playtest publishes are not blocked by the 4x check; quick 4x of changed areas each update; strict 4x>=40 before launch); ask before publishing; never share the game URL; git add specific files only; never touch index_fffonly.html / page.canvas.tsx.txt; no new running animations; 60 fps target.

### 2026-12-03 evening — executor (Grok Bot) — v6.5.72 FINAL INTEGRATION on sun3-ch1-candidate — STATUS: PUBLISHED / LIVE Dec 3, 2026 9:47 PM ET as pub main f434d6ee (on top of 323c1ab7), build d2de6ebb md5 f3848225; 4x perf gate WAIVED for this release only (Ernest t3666u t3670u t3672u t3677u t3680u t3707u)
**Build (SHIPPED, see PUBLISH below):** d2de6ebb, index.html md5 `f384822511de21caaf6477e649353209`. Earlier build in this entry: md5 `35959a7ac05f3a574c078397c67c640b` (tools/ch1final/build.sh twice, rc=0, identical; node --check of every inline script clean). Code tip 7a5b0830, test commits after it. Version v6.5.72.
**Merged on top of the 2 PM pass:** sun3-district 825b6e2d (contains sun3-sota 48482df5 + bike ride-start patch + t3666u flow) -> 6258c66b; sun3-overworld-dread 7e5cb6fe -> b5385861. build.sh order: ... sota_edits, bike_edits, overworld_edits, mainhall inject, ui_edits.py LAST.
**Ernest's size fixes (5d4e3a23):** t3670u Ryo + Aoi at 0.94 of the town adults in the chase and station: measured standing heights (tools/district/scale/probe_scale.py): 15 adult NPCs mean 64.3 px, riders 65.9/66.1 px at the same scale -> BK_RK = 0.916 in tools/bike/bike.js (rider box, scooter atlas, Aoi's follow offset in px unchanged but her sprite is smaller; side hit boxes x0.916); station.js riders 0.95*0.916. t3672u Ban in the train window: full figure at the passengers' standing height (69 px) clipped by the window instead of the 59x40 head crop stretched over it. Stills: review/scale/before_*.png, after_*.png, compare_*.png (town, ban_window, concourse, platform; compare_*_zoom.png). t3677u: sotaHandheldLines left exactly as it was.
**Bug found by the full suite and fixed (7a5b0830):** tools/sota/sota.js declared `var RK = {rack table}` inside the main IIFE, overwriting the room-scale `var RK = 0.62` (bedOn / rk()), so every KO wake in a building computed NaN and nearestFree looped forever (t_race hung). Renamed to RKT (embed_table.py too). Also fixed: tools/sota/t_sota.py teardown (loop variable shadowed the browser `b`), tools/candidate/path_ch1.py now rides the t3666u chase with FFF_BIKE_BOT (the Ch1 card only comes after boarding). Also in the merge: ch1final/build.sh conflicts, HANDOFF conflicts.
**Tests (one at a time, final2/ logs, on 35959a7a):** t_scooter 11, t_bike 23, t_clip_tiers 23/23, t_overworld_dread ALL PASS, t_mainhall, path_ch1 ALL PASS, t_glint, t_lookgl, t_dread_lib, t_dread_stakes, t_cafe, t_race, t_sota 0 FAIL, t_basic_deck, t_hearing 82/82, t_art, t_ui, t_chgfx 133/133, t_guard2 18/18, test_bw 18/18, test_kbscript 238/0, t_tipfix, t_nosfx all PASS. t_gouki: 3 timing misses under load, rerun alone ALL PASS. t_battle: 2 aoi finisher misses under load in the full run, rerun alone 90/90 fail=0 (min fps 40.1, median 60.7).
**Perf at 4x throttle, fresh page, nothing else running (review/tests/final2/perf/):** shrine ending 60.1 idle / 59.9 / 59.4 / 56.9 (was 34-40 in the non-fresh run; the 59-60 fresh figure holds); East Campus fog walk 59.1; main hall walk 60.0, yard 60.0; **BELOW 40: East Campus lock route 30.4 / 32.2 / 35.7 (the overworld-dread branch's own tree measures 35.5 the same hour; its notes recorded 48-52, not reproduced); town/station: School Hallway shrine idle 50.1, school-map chase 34.6, lane 55.9, arcade 43.4, lot/road 34.5, viaduct 37.0, plaza 42.9, station 36.5 (worst frames 580-630 ms in chase_school and station)**.
**PUBLISH (Dec 3, ~9:50 PM ET, Ernest t3680u + t3707u):** shipped build d2de6ebb, index.html md5 `f384822511de21caaf6477e649353209` (built twice identical, node --check clean). **The 4x perf gate was WAIVED for this release only (t3707u: Ernest plays on an iPhone 15, normal speed ~60 fps everywhere).** Do NOT treat this as a new rule: the 4x >= 40 fps gate still applies to the next release. **Still pending (4x work):** the East Campus lock route, the town (school-map chase, lot/road, viaduct) and the station were measured under 40 at 4x under box load (30-37 fps, worst frames 580-630 ms); at low load (4cc9ca76, perf_base/) they read 51.7-60 with worst frames 533 ms (chase) / 266 ms (station). Fix in d2de6ebb (perf40): the district atlases are decoded off the main thread at chase start (DZ.preload: fetch -> blob -> createImageBitmap; train/Ban/jog sheets pre-decoded), DZ.init runs during the school ride once they are ready, and the strips the town opens on are prebaked one per frame (DZ.prebake), so the town-on frame went from a 461 ms draw + 683 ms stall to an 18 ms draw, worst frame 183 ms (tools/perf40/probe_townon.py, s0=0). Same art and bake, so same pixels; ride progress identical old vs new (tools/perf40/probe_ride.py). A targeted 4x re-measure of lock/town/station on d2de6ebb was NOT run (skipped by t3707u). Next: run review/tests/final2/run_perf_t3704.sh (PERFDIR=...) at low load and, if the lock route is still low under load, profile with tools/perf40/prof_ow.py. Tests on d2de6ebb, one at a time (review/tests/perf40/): t_overworld_dread ALL PASS, t_bike 23/0, t_clip_tiers 23/23, path_ch1 ALL PASS, t_sota 0 FAIL, t_scooter rerun 11/0 (the first run hit the 75 s wall limit on a slow page: 1 hooks check), t_battle: the same 2 aoi-finisher timing misses seen before under load (battle code untouched by perf40; rerun alone earlier was 90/90). **Ch2 note: Ernest chose Ban balance Option B (V4) for Ch2. It is NOT built yet.** **Perf rule changed after this release (t3709u):** see 'NEW PERF RULE' under release workflow step 4; the lock route / town / station 4x fixes carry to the next update.

### 2026-12-03 ~2 PM — executor (Grok Bot) — CANDIDATE sun3-ch1-candidate: all approved-but-unmerged items merged (t3654u / t3662u; NOT published, not pushed, /workspace/pub untouched)
**Tip + md5:** see `git log -1` on sun3-ch1-candidate (last code commit a4138ce2); index.html md5 `f29fbf4c8fd16f59dd66293d7fd25b13` (tools/ch1final/build.sh run twice, rc=0 both, identical; `node --check` of every inline script clean; ui_edits.py last, mainhall inject after sota). Version v6.5.72.
**Merged this pass (in order):** sun3-chgfx 5aa48451 (items 12/13/15/16) -> 9c7c870e; sun3-closeup 788f2342 (17) -> 20096eaf; sun3-guard2 3fb035a6 (18) -> c05ff833; sun3-ch1ctx ecde006c (item 20 nurse-map / context lines) -> 5cb556a8; **sun3-ch1-next 724a79c4 (manifest items 1-11: Spring Tide + Burn the Line, 100 HITS / small-hero fixes, Harbor Flame Fist, Bond/tip Aoi portrait, no Ota chip, no opening swirl, v6.5.72) -> b213b285** (the audit found the candidate had NOT got these: it was cut from ch1-final, not ch1-next); sun3-mainhall-wire 8d394f07 (14) -> 0a77be6f; fix a4138ce2.
**Ernest t3662u (main building):** the front door is OPEN FROM THE START of Chapter One. `mhOpen()` no longer checks `beaten('mb_lib')`; the pre-Mizuno "It's not locked. Something's holding it." flavor is gone (flavor.main restored to the original locked line, which now only shows in Ch2/Ch3/after Ch1 when mhOpen is false); tapping the building always picks the front door in Ch1. Inside the hall the stop-line scene and the once-per-6-s "Not that way, Ryo. They're in the gym." nudge are unchanged (that is inside the hall, not the door). `tools/mainhall/t_mainhall.py` updated (45 PASS / 0 fail). NOTE for Ernest: the stop-line scene now plays before Mizuno is beaten ("Their spirits were pulled out here. He walked them to the gym..."): check it reads right that early.
**Build fixes needed to make the merges build (all idempotent):** build.sh order now ... story_edits, kolines, bondlines, ch1ctx, glint, look_glint, hearing, release_edits (v6.5.72), bondpic, open_nosfx, tipfix, chgfx/patch_merge, guard2, dread_lib ... sota, mainhall/inject, ui_edits LAST. `ch1ctx_edits.py` skips rows a later dread pass rewrote (and the cafe-owned nurse-map rows 3.5-3.8, `@caftally`). `dread_lib_stakes_edits.py` accepts the ch1ctx nurse line. `tipfix_edits.py` matches render() with `renderCrack()`. `bondpic_edits.py` pbig parenthesis fixed (the ch1-next merge had produced a JS SyntaxError; check any future build with `node --check` on each inline script, a build can exit 0 with md5 stable and still be broken: ALWAYS check rc of build.sh, it stops at the first failing step).
**Tests (one at a time, /workspace/pwenv/bin/python, all on the final tree; logs review/tests/final/):** t_mainhall 45, path_ch1 8 ALL PASS, t_glint 32/32, t_lookgl 9, t_dread_lib 24, t_dread_stakes 68, t_cafe 54, t_gouki 39 (first run under heavy box load missed 2 walk-into timing checks; rerun alone 39/39), t_race 41, t_sota 60, t_basic_deck 21, t_hearing 82/82, t_art 62 (same: 1 timing miss under load, rerun alone 62/62), t_ui 40, t_chgfx 133/133, t_battle 90/90 (incl. closeup rules, fps median 61), t_guard2 18/18, test_bw 18/18, test_kbscript 235/0, t_tipfix 18 PASS, t_nosfx 9 PASS. Earlier per-merge runs: m1 t_chgfx 133 + path_ch1; m2 t_battle 90 + path_ch1; m3 t_guard2 18 + path_ch1 (review/tests/merge/).
**Perf (390x844 DPR 3, each run started only after no other headless chromium was running; raw output review/tests/final/perf/):** fps at 1x / 4x throttle: battle board+aura 60.1 / 60.3 (board only 60.3 / 59.7); cafe dining 60.1 / 60.1; arena 59.9 / 58.8; track 60.1 / 60.0; main hall walk 60.0 / 60.0 (busy 3.5-4.0% / 10.8-12.9%); School Hallway at Sota 60.3 / 60.3; **shrine (sota death scene) 60.1 at 1x but 39.5 plain / 40.2 set idle / 35.5 to-strike / 35.9 strike / 34.4 after at 4x = BELOW the 40 target; main thread 99% busy**. Same-box control the same hour: the unmerged sun3-sota branch (48482df5) measures shrine 4x 36.2 / 37.6 / 35.4 / 38.9 / 45.7 and the candidate rerun 36.3 / 36.5 / 28.9 / 29.3 / 36.9 (other Chrome jobs appeared during that rerun), so it is the shrine scene's own cost (the Dec 2 note recorded 49-53 on a faster box), not a regression from these merges. Other Playwright jobs from other workers kept appearing on the box, so runs are the quiet-start ones; 4x < 40 only in the shrine. Needs a decision/fix before sota is released (sun3-sota is not in this release).
**Stills (self-reviewed):** review/stills_cand/: zoom_knuckle_crack_05.png, zoom_high_guard_08.png, compare_crack_vs_guard.png, sheet_charge_x2.png, sheet_charge_x3.png, sheet_aoi_charge_x3.png, guards_map.png. Notes: both Ryo card-play poses are seen from behind at the battle scale (hands read as raised fists, the high guard adds a brace/dip); the x3 flame is clearly taller/brighter than x2; the two guards stand at the Silent Study window at map-character scale beside Ren.
**Publish list:** /workspace/sun3/release/publish_files_v6572_candidate.txt (index.html + the 57 new world/portraits files vs live, incl. the six world/mh_*.webp) and world_files.txt (now 118 lines, mh_* included). publish.sh / publish_files.txt are the OLD ch1-next-only plan: do not use them for the combined release. world/gkdrag_*.webp (untracked) are NOT referenced by the build and were left alone. Pre-existing: world/kurogane_fig.webp referenced but absent (also on live).
**Not merged (held / not approved):** sun3-sota 05adffa5 (death v2-v4, Sota lines, scooter racks + handoff; GG-101), sun3-bike, sun3-district (GG-105), sun3-overworld-dread (GG-93, item 16 stays open). Manifest: /workspace/sun3/release/CH1_NEXT_MERGE_MANIFEST.md (ticks + "CANDIDATE AUDIT" section).

### 2026-12-03 ~12:15 PM — executor (Grok Bot) — sun3-mainhall-wire: Ch1 main building entrance hall WIRED (t3654u; branch off sun3-ch1-candidate 730e2f83; not merged, not published, /workspace/pub untouched)
- Branch sun3-mainhall-wire, worktree /workspace/sun3/mainhall-wire (made from the sun3-ch1-candidate tip 730e2f83; nothing committed to the candidate). Manifest item 14 -> ready (branch + commit in CH1_NEXT_MERGE_MANIFEST.md).
- New tools/mainhall/inject.py (anchored, idempotent, `--check`) + mh_wire.js (runtime body) + hall.json (geometry, inlined). build.sh: `tools/mainhall/inject.py` sits after sota_edits.py and BEFORE ui_edits.py (ui_edits stays LAST). Edits: block after `/* LOOKGL_END */` (INT.mainhall, glint providers, look lines, stop-line beat, soft block, overworld decals, wraps of intAct / entNear / tiles); entUse (main_s opens after Mizuno; main_n sealed lines); SAY.flavor.main; one comparison in frame() beside intDoorsFrame().
- Decisions applied: front door opens after beaten('mb_lib') (Ch1 only; closed again once SAVE.ch1); cracks stay bright; soft-block 'Not that way, Ryo. They're in the gym.' at most once per 6 s; back door sealed forever (Aoi "Sealed shut. The tracks start here." / Ryo "...And they end at the gym."), drag tracks to the gym; charm is flavor only (SAVE.sc.mhCharm); Faculty-style interactables, NO enemies; the west door is unchanged (same held line as the front before Mizuno).
- NO Look word tags: 8 objects (cubbies, lockers (charm once), shoes, backpack, gym duffel, notice board, extinguisher cabinet, door 1-A) are chip-less tags with look glints (FFF_GLINT.quiet/reg). Glints spread: nearest pair >= 80 world px (mh_shoes moved to the shoe pair right of the mat). Shoes line now "...They stepped out of these and haven't come back." (story: the spirits are in the gym and come back when Gouki falls).
- Fixes vs the prototype: the 100 ms setInterval is gone (frame hook); tapping the dark half before the beat plays the beat; sLock keeps the stick locked through the whole beat (a held stick cancelled the second crouch); nudge cooldown starts open; entNear sends a tap on the building to the front door once it is open; decals are added once from the tile loader (Ch1 only).
- Build md5 899bcf812a063ec1db57515f69b1c924 (built twice, identical; the only diff vs 730e2f83's index.html is the 5 mainhall edits). Tests one at a time: t_mainhall 44 PASS / 0 FAIL (door gating, back door, west door, Ch1 close, entNear, decals, 8 glints spread, no Look chip/label, every look line, charm once, stop beat from a real walk, beat once, soft-block cooldown, dark-tap, hard stop line, no student names, inject --check); path_ch1 ALL PASS (8); t_glint 32/32 (tools/candidate/t_glint_wire.py: same test, tree swapped, prototype not injected); t_lookgl ALL PASS (mainhall added to its ROOM list).
- Perf (4x CPU throttle, 390x844, box otherwise idle of other playwright jobs, load ~4): hall walk 60.0 / 60.0 fps (busy 13-14%), front yard with decals 59.9 / 58.3 vs 60.0 without. Threshold 40.
- Stills: stills/wire_1_front_door, wire_1b_back_door, wire_1c_tracks_mid, wire_2_hall_enter_glints, wire_3_hall_mid_glints, wire_4_hall_north_glints, wire_5_beat_lift, wire_5b_beat_line (tools/mainhall/shoot_wire.py). Self-review: sprites match the hall scale; glints do not stack; no word tags; held bag at Ryo's hand, floor bag gone, neat bag after.
- PUBLISH NOTE: world/mh_hall.webp, mh_ow_door.webp, mh_ow_trk.webp, mh_bag.webp, mh_bag_held.webp, mh_bag_neat.webp are loaded at run time and are NOT in release/publish_files_v6571.txt or world_files.txt; add them to the next publish list.
- Open: (1) the west door shares the front door's "Something's holding it" line (Ernest never ruled on sealing it); (2) after Chapter One the hall is closed and the flavor line stays (decals stay as "permanent"); (3) Aoi is hidden in the shared test harness until the opening run-in (shoot_wire.py reveals her).

### 2026-12-03 ~8:30 AM — executor (Grok Bot) — CANDIDATE: merge sun3-ui (HUD Option A + top-tab menu, t3572u/t3589u/t3590u) onto 4481b876 (not published, not pushed, /workspace/pub untouched)
- Merged sun3-ui (tip 42a58462) into sun3-ch1-candidate: merge commit 5c1dacc3, no text conflicts (HANDOFF.md was only touched on the candidate side, so both sides kept). tools/ch1final/build.sh: ui_edits.py is LAST (after sota_edits.py); look_glint_edits.py and glint_edits.py untouched (LOOKGL x5, no Look word tags came back).
- UI: 78px ring badge (HP green, one blue Spirit ring, 42px active-character face, LV hex + XP capsule, 48x25 yen chip), five 46px top buttons (healing slot, soda, Ryo/Aoi, Map, Menu), menu hub with the tab bar at the TOP of the sheet and a gear for System. Healing slot is chapter-driven (HEAL_ITEM_BY_CHAPTER in tools/ui/ui.js; blank until the recipe is learned; Ch1 dress, Ch2 potion; carries over to the latest learned). No UI at the bottom of the screen.
- Post-merge fixes: (1) #wstat is kept as an invisible fixed 78x107 box at the badge instead of display:none. The game measures its bottom for the indoor room camera offset (camAtS) and top-docked dialogue (dlgDockTop); hiding it put glints and dialogue under the new HUD. (2) At <390px wide the top row shrinks (gap 4, 56px aid/soda) so first aid clears the badge at 375. Keep that media query the LAST CSS string in ui.js. (3) tools/candidate/ui_overlap.py now measures the ring (#uiBadge .uirings), the LV hex polygon and the yen chip as separate rects.
- Build: b43303939ddce6a09230b8a1ec82e684 (built 3x, identical). Tests one at a time with /workspace/pwenv/bin/python, all PASS: t_ui, t_lookgl, t_glint 32/32 (a first run hit 'Address already in use' from another process; rerun alone passed), t_race, t_gouki, t_dread_stakes, path_ch1, ui_overlap (390x844 + 375x667). 4x perf: gym arena 58.2 fps, concourse 52.5, track 60.0, cafeteria 60.1.
- Stills: review/ui_merge/ (hud_ch1_overworld_glint, menu_open, heal_before_recipe, heal_after_recipe + _toprow crops) via tools/ui/shoot_merge.py. Untracked world/gkdrag_*.webp and pycache are not committed.

### 2026-12-03 ~7 AM — executor (Grok Bot) — CANDIDATE: boss swap + drag marks + lift + UI overlap + Look->glint final checks (t3524u-t3595u; not published, not pushed, /workspace/pub untouched)
- Merged: sun3-dread-gouki (t3524u/t3525u Gouki = most evil, free will; t3540u drag-mark trails on the gym floor, Foyer -> Lockers -> Concourse -> Side Court, static floor layer; t3541u phone pop slot under the pill + HP card) and sun3-dread-race (Bando = fear-driven sub-boss, normal fight, loss = nurse retry, no dark rooms; race_18: raceSpread sets Aoi 70 px beside Ryo facing the kneeling Bando). Drag marks kept exactly as painted (t3595u: "they look perfect").
- t3592u: NO generic 'Look' word tags in Ch1. The glint pass only cued tags tied to a room spot; scripted Look/Search/Read tags (Rail runners, Gouki's honors sheet, Side Court circle, Saki, cafeteria conduit, library students) kept the text pill. New LOOKGL block right after GLINT_END (tools/glint/look_glint.js via tools/ch1final/look_glint_edits.py, wired into build.sh after glint_edits.py): those become the same look glint as the main hall (no chip, twinkle where the pill was, gone once used; the tap still runs the same action). Test tools/candidate/t_lookgl.py (sweeps 51 Ch1 interiors + the three scripted spots live, taps the honors sheet).
- Lift confirmed (path_ch1): after Bando, outside, minisLeft()===0, map_post track, #wwarm lit.
- UI overlap (tools/candidate/ui_overlap.py, 390x844 + 375x667, cafe/gym/track, counters 0-3): real collisions were the quest-ready banner over the pill/HP card and the toast over the HP card -> fixed by the CSS slot move (same as the library). A glint drawn under the opaque dialogue box counts as hidden (elementFromPoint).
- The untracked world/gkdrag_*.webp files are byte-identical duplicates of tools/dread/art/gkdrag_*.webp and are NOT referenced (gouki_drag.css inlines the images as data URIs); not committed, left in place.
- Build twice: ab4d6bf4d44018ac5ae5fa9604356c3f (e21b981b). Tests one at a time, all PASS: t_lookgl 9, t_glint 32/32, t_race 41, t_gouki 39 (a first run under another agent's load missed 3 walk-into timing checks; rerun alone 39/39), t_dread_stakes 68, path_ch1 8, ui_overlap 38. Earlier on this merge line: t_cafe 54, t_sota 60, t_basic_deck 21, t_hearing 82, t_art 62, t_dread_lib 24, t_gouki_fight 7.
- Perf 4x CPU throttle: gym arena 58.6 fps, concourse 57.0, track 60.0, cafeteria dining 59.9.
- Stills: /workspace/sun3/dread/review/race/ (race_01..18), /workspace/sun3/dread/review/gouki/ (gouki_01..10d), /workspace/sun3/dread/review/lookgl/ (glints where 'Look' was), /workspace/sun3/dread/review/ui_overlap/. Logs: /workspace/sun3/candidate-notes/t3592/.

### 2026-12-03 — executor (Grok Bot) — CANDIDATE sun3-ch1-candidate (combined overnight build; not published, not pushed, /workspace/pub untouched)
- Worktree `/workspace/sun3/candidate`, branch `sun3-ch1-candidate`, off sun3-ch1-final 1bd610e8. Merged in this order: sun3-dread-gouki 2bf344af (fast-forward: carries lib 6adf497f-era feed, art-build, cafe), sun3-dread-cafe 924e2d6a, sun3-dread-race 3a486b5a, sun3-basic-deck 1a6af22c, sun3-dread-lib 6adf497f, hearing 16354112 and glint 70745927 (both already ancestors), sun3-sota 26d6b162 was the interim tip; the final tip 7bc78e2e is now merged (see the entry below). sun3-sota itself was not edited. sun3-bike is HELD and not merged. sun3-mainhall 2074bbe7: its 20 files are copied in (tools/mainhall, world/mh_*, stills), NOT wired (no inject.py yet), the entrance hall is NOT in this build.
- `tools/ch1final/build.sh` runs each injector once, in the order: p2battle, slowmo, kolines, staffroom, kbsnd, hotelroom, nursecart, enemyroles, kcond x2, story_edits, kolines, bondlines, glint (was missing), hearing, release, lib, lib_stakes, art, cafe, gouki, race, basic_deck, kboy_script_edits, sota LAST. (kboy_script_edits comes in from the sota branch at its top.)
- Conflicts resolved: build.sh (union), HANDOFF.md (union), pyc caches (ours), index.html in 4 places: the race hooks for rest / the Bando pst / dgAfter are re-ordered so cafe, gouki and race hooks sit after the art ones (the race injector anchors on the cafe hook text), the cafe+lib stakes.js keeps the cafe and gym branches of hushBuildingLost/hushLostAll, and Sota's `sotaHall()` call replaces a hallStu tail line it did not own. The Gouki injector's dgAfter hook now anchors on the cafe hook (build order-stable).
- Build twice: md5 `5bc521271154936cc4f7b1c93812c5ab` (identical). Tests one at a time, all PASS: t_dread_lib 24, t_dread_stakes 68, t_cafe 54, t_gouki 31, t_race 48, t_sota 60 (+0 FAIL), t_basic_deck 21, t_glint 32/32 (`tools/candidate/t_glint_cand.py`: same test, harness pointed at this tree), t_hearing 82/82, t_art 62. No merge-caused test fix was needed.
- Ch1 path check `tools/candidate/path_ch1.py`: the four sub-bosses (library, art, cafeteria, track) each fought in the real battle UI and won, back to the map, then the gym opens, Gouki phase 1 won, a loop round lost, the Bond choice answered, the Bond Double won, Chapter One card reached; no stuck dialog or cutscene, no page errors (4 battles at the gym). Run the way the suites do: engine endMatch, building-boss Go/Boss functions, Gouki seals/press as state.
- Perf (mobile 390x844, DPR 3, CDP throttle), 1x / 4x fps: cafe dining hall 60.1 / 60.0; Main Building hall 60.1 / 60.0; gym arena 59.9 / 58.6 (one 217 ms hitch at 4x); outdoor track with Lane Fee walk live 60.1 / 60.1. Scripts: tools/candidate/perf_cand.py (AREA=cafe|hall), tools/dread/perf_gouki.py, perf_race.py.
- Stills: /workspace/sun3/release/review/ (library hall, cafeteria line, gym side court, track; each shows its own dread HUD or patrol rings). Scripts and logs: tools/candidate/, /workspace/sun3/candidate-notes/.
- Manifest ticks are marker-verified in the built index; Sota items and the entrance hall are left unticked with notes.


### 2026-12-03 — executor (Grok Bot) — CANDIDATE: merge final sun3-sota 7bc78e2e
- Merged `7bc78e2e` into `sun3-ch1-candidate` (clean; 26d6b162 was already an ancestor). The only source change since the interim tip is already in this tree: `sotaHit()` holds the map still under the close-up (no `sotaCamTo` creep; comment "The map holds still behind a dark wash"). The sota branch commits after 26d6b162 were a rebuild of that branch's own index (md5 9b747b81 on sun3-sota alone), refreshed stills, and `sota_death.mp4` / review mp4/webm. sun3-bike stays HELD and was not merged. sun3-sota itself was not touched.
- Build twice, identical md5 `5bc521271154936cc4f7b1c93812c5ab` (same as the pre-merge candidate index: `sota_edits.py` had already injected the final `sota.js` when 26d6b162 was built in). `sota_edits.py --check`: 0 would apply, 26 in place.
- Tests, one at a time, all PASS: `t_sota` 60 / 0 FAIL, `t_dread_stakes` 68, `path_ch1.py` ALL PASS (four sub-bosses, Gouki losing-fight loop, shrine ending, Chapter One card, no softlock, no page errors). A first `t_sota` run hit a TargetClosedError (orphaned browser from a previous session); a clean re-run passed. No merge-caused test fix.
- Perf at 4x throttle (`tools/sota/perf_sota.py`, 390x844, DPR 3): School Hallway with Sota at his spot 60.1 fps; shrine plain 59.8; shrine set idle 53.0; shrine-to-strike 49.0; punch close-up (strike) 51.7; after 49.7. All ≥40. (Better than the 43.6 fps strike window recorded on the sota branch alone, from holding the map still under the overlay.)
- Manifest: Sota items (19 / kboyscript, the four scenes, the shrine ending, the lost quest, Ch2 Genji evolve) ticked with markers verified in the built index. Candidate tip after this commit is recorded below.

### 2026-12-03 ~4 AM — executor (Grok Bot) — sun3-dread-gouki: t3524u/t3525u (Gouki = Ch1 final boss, most evil, free will; not published, not pushed)
- Ernest t3524u: Gouki acts of his own free will, no spirit in him, planted the conduits; Bando is a sub-boss who obeys out of fear. t3525u: "darkest" = most evil; NO night/darkness lighting in the gym (rooms keep their normal look; seams + purple glow as before).
- Backstory, map sprites only: Trophy Hall honors board gets a pinned sheet (prop .gkhon + Look tag): FIRST-YEARS · THE COURT, three springs of names struck through in his purple hand, signed G.D. ("Nobody was making him do this."). Side Court: a Look on the old tape circle plays gkFlash (once, gymS().e.gkfb, ~15 s, 22 s backstop, light #gkfb veil, dimmed sprites): a younger Gouki (gkBig at 0.86) walks a first-year into the circle, "Kneel.", the crack feeds, "Nobody asked me to. I wanted to see it eat."; Aoi "Years ago. No orders, no spirit in him. He chose it."
- Lines: his opener (gkMotive) now ends "Nobody put this in me. I picked every one of them."; E4 flipped to "Bando? I wanted more. He was too scared to say no." (Gouki demands, Bando obeys out of fear). Names on the wall avoid tonight's roll, the named Ch1 cast and Sota.
- Music: ck_backroom ("tension and distress", already in the game, credited) while Gouki is live (new row 'wTrack gym ck_backroom'); the gym track after he is down.
- Fight checked with REAL fights (new tools/dread/t_gouki_fight.py, ALL PASS): phase 1 (+5 HP per lost, free move at 2+) lost = nurse's office retry (no revive/loop); won = get-back-up scene -> unbeatable revival loop (a won loop round revives him again) -> loss -> Bond choice -> Bond Double finisher (buff capped +10) -> Gouki down. The structure already existed; unchanged.
- t_gouki ALL PASS (38). Build twice md5 a5020fff07229f930e633eaa8969468c. Review: /workspace/sun3/dread/review/gouki/ (17 PNGs, gouki_e1..e5 + gouki_past.mp4, gouki_key_moments.mp4 80 s).

### 2026-12-03 — executor (Grok Bot) — sun3-dread-gouki (Gouki's Gym dread + side door, Ernest t3517u + t3520u; not merged, not published)
- Branch `sun3-dread-gouki`, worktree `/workspace/sun3/dread-gouki`, off the cafe tip (56a191af; then merged cafe f1536a78). Plan: `/workspace/sun3/dread/GOUKI_PLAN.md`. No version bump.
- Gouki's rule "Everybody is on the list": STRIKES (library Cards numbers), a CALL-UP at 3 strikes (PA reads a name, two enforcers walk in; walk into them = fight), BUZZERS (Annex machines once per visit; 3rd = early call-up off screen), THE ROLL card, nine generic first-years (Shimizu, Endo, Murata, Okada, Sugiyama, Hirano, Morita, Ishikawa, Kaneko; names unique in index.html). Never on the roll: Sota, Tanaka/Mori/Kimura. Tally in `SAVE.gymTally`, so `hushBuildingLost('gym')` and Gouki's sum are live.
- Events (live, in-engine, camera frames the actors): E1 Foyer Intake (Ren walked to the court; step in = fight), E2 Lockers Roll Call (Endo walks; "Kazan, you're on the list too" = 2-fight either way; Murata stands at her locker with a Look), E3 Side Court Circle (three drained at the crack, walked through the sealed gate; step in = fight, those already through stay lost), E4 Concourse He Walks Past (2+ marks; Gouki plus a boy who is not on the roll), E5 Trophy Hall Honors (three on display; the call-up takes them first). Painted seams (`.gkseam`, opacity-only flare) converge on the court.
- Bando (t3520u): Gouki's own line is now "Bando wanted more. Always more. So I took more." (replaces "Bando, never tired. I gave them all of it", which clashed with Bando being the top villain by choice). Gouki's opener counts what tonight cost.
- Gouki's feed: `hushBossFeed()` with no key sums lib + art + cafe + gym: +5 HP per lost in phase 1 and every revive round, free opening move at 2+ in phase 1; the Bond finale (gkFin) is capped at +10 so the Double still finishes him. The fight stays a losing fight (revive loop and Bond Double untouched).
- SIDE DOOR (east wall of the Side Court): bolted from outside until Ryo slides the bar from the Side Court (a tag); then the yard door lands in the Side Court with no front-door trio, but the bar bangs: +1 strike each time it is used from the yard.
- NOT built from the plan (time): the §10 sacrifice Bond move (`gk_sacrifice`), the Break tags on the seams, the 12 static readers, and the GK_FIN narration retunes. The door Bond (`dg_gouki`) is untouched.
- Files: `tools/dread/gouki_stakes.js` + `.css` (GKHUSH / GKCSS), `tools/ch1final/dread_gouki_edits.py` (build.sh after dread_cafe_edits.py; the dgAfter hook anchors on the cafe hook so the build is order-stable). Tests: `t_gouki.py` ALL PASS (31), t_dread_stakes / t_dread_lib PASS. Perf `perf_gouki.py` (GYM_ROOM=side|arena|concourse). Review: `/workspace/sun3/dread/review/gouki/`.
- Both buildings: the cafe Stamp-it-out choice now uses Ryo's painted serious bust (it was the grinning board figure); review captions hide the music credit.

### 2026-12-03 — executor (Grok Bot) — sun3-dread-cafe (Cafeteria dread, Ernest t3517u + t3520u; not merged, not published)
- Branch `sun3-dread-cafe`, worktree `/workspace/sun3/dread-cafe`, off `sun3-dread-art-build` 5d44c297. Plan: `/workspace/sun3/dread/CAFE_PLAN.md` (approved t3402u). No version bump.
- Kurata's rule "Nobody leaves without seconds": TICKETS (the library Cards, same LIB_HUSH numbers), a SECONDS CALL at 3 tickets (tannoy reads a name; two servers walk in; walk into them = fight), BELLS (Staff Room sofa / machine once per visit; 3rd bell = the van leaves early), THE MANIFEST card, the tally (`SAVE.cafTally`), `hushBuildingLost('cafe')` in `hushLostAll` so Gouki's sum counts the Cafeteria.
- Events (live, in-engine, camera frames the people involved via `cafCam`): E1 Lunch Line (a server feeds Haru seconds; step in = fight, else Haru is FED: Haru is a challenger and never Lost); E2 Loading Dock (three gray first-years walk to the van; each who boards is lost; step in saves the rest); E3 Bakery (the conduit line dims, the baker wakes for a breath; Stamp it out = +1 ticket, baker saved, Kurata loses his conduit; lifting the crate also frees him); static gray diners in the Dining Hall wake after the win.
- NEW mechanic (t3520u): SECONDS, Kurata's lunch bell (`CAF_SEC`): every student fed or vanned tonight rings his heal bell one turn sooner (9 -> 5) and the diner he calls up is +2 HP; plus +5 HP per lost and the free opening move at 2+ (`hushBossFeed('cafe')`). Bando's influence is hinted, unnamed: "He's hungry too. Somebody feeds him, and it's never enough."
- Files: `tools/dread/cafe_stakes.js` + `.css` (CAFHUSH / CAFCSS), `tools/ch1final/dread_cafe_edits.py` (50 in place; build.sh line after dread_art_edits.py), `tools/dread/stakes.js` (cafe branch). Tests: `t_cafe.py` ALL PASS, `walk_cafe.py` (scripted walkthrough: every room, door both ways, tag, crate run, exits) 43 PASS, t_dread_stakes / t_dread_lib / t_art PASS. Build twice 682db84807ff8e23b08f948bf3b169ba.
- Review: `/workspace/sun3/dread/review/cafe/` (6 stills + `cafe_key_moments.mp4` 58 s, played at 1.5x; `extra/` per-event clips at real speed; `walk/` one still per room). Perf: see the end-of-night perf note (run after all builds).
- Known/left: the Staff Room first-aid kit opens a supply panel the AUTO hook can't see (same on the art base). Kurata's post line "sinks to his knees" plays on standing art (no kneel art; unchanged text).
### 2026-12-03 ~4 AM — executor (Grok Bot) — sun3-dread-race: CORRECTION t3524u/t3525u (Bando is a SUB-BOSS under Gouki's fear; not published, not pushed)
- Ernest t3524u: the "Bando" in last night's voice notes meant GOUKI. Gouki is Ch1's final boss and the free-will villain; Bando acts under Gouki's influence out of FEAR, like Kurata. t3525u: "darkest" = most evil, NOT dark rooms.
- REVERSED here: the night pass is gone (no multiply/saturation layers, no vignette, no coach tubes; the purple crack glow stays); Storehouse music back to "Wicked Dreams" (field) and the Coach's Office back to the safe-room track; the lane-one wall and the coach-office flashback are removed (they moved to Gouki, sun3-dread-gouki); Bando's comeback, the scripted loss (raceDoom/enfDoom) and the wake-on-track are removed (none of it existed before tonight; sun3-ch1-final has the plain sub-boss). Bando's fight = a normal sub-boss: beatable, a loss = the nurse retry, a win = the post + Heat Sheet tally. +5 HP per lost / free opening move at 2+ kept.
- Lines rewritten as fear: kneel "He said if I stop, he takes me instead."; count "Better them than me." / "He'll take it out of me."; Coach's sheet: Gouki's purple order "ONE LAP, ONE BREATH. PAY THE TOLL OR PAY IT YOURSELF. — G.D." + Bando's shaky "YES SIR. ON TIME. — R.B.", Aoi "Gouki writes the orders. Bando signs them, shaking."; Codex "Gouki's runner, held by fear ... Bando pays it with other kids so it is never him". The story_edits.py fear lines ("If I stop, he comes for me next") now fit and are kept.
- The Lane Fee stays and is framed as Gouki's toll paid out of fear (fee1 "Lane fee. Gouki's toll. It's not coming out of me."; fee2 "He wants his toll. Somebody pays!"; Rail "Every lap, Gouki takes a toll. Bando pays it with them."; tip text). Fouls / Scratch / Whistles / E1-E3 unchanged.
- Injector: dread_race_edits.py gains RETIRED rows r_(id, old, new): if a retired NEW text is in index.html (older build or a merge) the OLD text is put back, so merges heal. Rows whose new text changed keep the previous new text as an alt. Fresh apply from 5d44c297 == current index (md5 9f451b88d48200866bd750f52f95cd2f, build twice identical).
- Tests: t_race PASS (fear lines, no free-will lines, Gouki's toll, no night layers / music back / no flashback or comeback, REAL loss -> nurse, REAL win -> one fight -> post + tally). Review: /workspace/sun3/dread/review/race/ (18 PNGs + race_review.mp4, 85 s).

### 2026-12-03 — executor (Grok Bot) — sun3-dread-race (Sports Storehouse / Bando dread; Ernest t3517u–t3520u; NOT held, goes into tonight's merge; not published)
- DARKNESS PASS (Ernest: stills looked cheerful): while the building is live (raceLive or post phase; reverts after the clear) every Storehouse room gets two static child layers in #wimap (multiply night tint + floodlight/event pools + vignette; #808080 saturation layer at .8) and one fixed screen vignette #racevig. No per-frame filters; bg-image manipulation was abandoned because wkitApplyBakedBg resets it. Track: floodlight pools; the crack has a faint purple glow (raceCrackPulse from .35). Coach office: dim, CSS-opacity flickering tubes (rcflk). Music: ck_backroom ("tension and distress", already in game, credited) across all Storehouse rooms incl. the coach office (inSafe bypass for the field while live); Stay the Course is gone from the building until cleared.
- BACKSTORY (map sprites only): bay trophy wall 'Look' tag (RACE_HS.trophy): past years' lane-1 names crossed out in Bando's slanted hand (a prop, rctw); coach-office flashback raceFlash (RACE_HS.fb_*, once, ~20 s, 24 s backstop): dimmed past first-year walked to lane 1 by a younger smiling Bando who says 'Run'. Story: wall predates Gouki's crack; Gouki only gave him a track that never ends; Bando chose it ('And he said yes.', 'I picked every one of them.'); Sota never named. All lines <=16 words (t_race asserts).
- race_18 fix: raceComeback places Ryo [500,470] and Aoi [690,490] (track pic px), rebuilds W.trail from Aoi's spot, un-hides Aoi, sets the camera, so both sit apart above the dialogue box. Test asserts distance > 60.
- Darkness-pass verification: t_race PASS (fail=0), t_dread_stakes PASS, build twice md5 e82aabdad64b1aa64de28e7d209419c2 (byte-identical). Perf (perf_race.py): 1x 60.1 fps; 4x throttle 60.0 fps p95 16.8 ms (RACE_OFF A/B at 4x: 60.1 fps). Media refreshed: /workspace/sun3/dread/review/race/ (34 PNGs + race_review.mp4, 133 s silent cut). Known cosmetic: the help-index 'Safe room' tip can overlay the coach still (existing game behavior).
- Branch `sun3-dread-race` (worktree `/workspace/sun3/dread-race`, off sun3-dread-art-build 5d44c297). Plan: `/workspace/sun3/dread/RACE_PLAN.md`.
- Code: `tools/dread/race_stakes.js` (/*RACEHUSH*/, spliced before `function fldPortMark() {`) + `race_stakes.css` (/*RACECSS*/, before the art CSS block), by `tools/ch1final/dread_race_edits.py` (38 anchored hooks + 2 blocks + copies `tools/dread/race/*.webp` to world/). Added to build.sh after dread_art_edits.py. It inserts beside other injectors' text and never edits it (the fight hook sits on its own line before `var sodaFx`, so the lib-stakes line stays intact).
- Students: rc_kota / rc_yuma / rc_rei / rc_shin / rc_taichi + a nameless rc_gen, all generic first-years built with the mk_students rig (`tools/dread/racewing/mk_race_students.py`). Only Sota is never taken (he isn't here). No quest giver or bond pick is affected.
- Systems (LIB_HUSH numbers): FOULS (a fight in the open, defying an order, stepping in, or a hurdle Bando kicks +1; a quiet win from behind −1); SCRATCH at 3 (PA "<Name>. Scratched. Lane one.", two pacers, walk into them to stop it; away = off-screen loss); WHISTLES (Coach's Office rest; the 3rd calls the Final Heat); HEAT SHEET (Roll + tally `SAVE.raceTally`); Starter's Buzzer (every 45 s patrols freeze 1.4 s). NEW **Lane Fee**: hurdles 1 and 2 make the conduit take a fee, so a pacer walks the next Rail kid to lane 1 and the crack takes their breath. You can interrupt it by walking into the pacer (+1 Foul, a fight; win = saved). This gives Bando's existing "Lane fee is due." line its dark meaning. E1 Roll Call (Bay), E2 Locker Knock (obey = Kota goes first in the fee line), E3 Drain Walker (Yuma).
- Bando, of his own free will (no spirit, no possession): kneel "Every lap I run, he keeps one of them." / "Nobody did anything to me. I asked for this track."; Coach's sheet "MORE. I CAN TAKE MORE. — R.B."; Codex "Gouki's runner, by choice"; comeback "Nobody put this in me. I picked every one of them." Crack = "the conduit Gouki planted … a line from the other side".
- Fight (t3519u): the first fight is beatable, with +5 HP per lost and a free opening move at 2+. Lose = normal nurse retry. Win once = it counts (`beaten`), then the comeback scene (`raceComeback`, `S.e.cb`) and the scripted fight `{raceDoom, enfDoom}`. back() keeps Ryo on the track (no intExit, no nurse, no item strip) → `raceDoomWake` → Bando's borrowed breath runs out → the normal post (+ the Heat Sheet tally) → cap/nurse as before.
- Tests: `tools/dread/t_race.py` PASS (events, fees, scratch, whistles, E2/E3, HP/Spirit feed, REAL first-fight loss → nurse, REAL win → comeback → doom → wake on track → post + tally); t_dread_stakes PASS. Build twice md5 e82aabdad64b1aa64de28e7d209419c2 (byte-identical). Perf `tools/dread/perf_race.py` (Track, Rail + glow + Lane Fee walking, mobile DPR 3): 1x 58.6 fps; 4x throttle 60.0 fps, busy 22–24% (RACE_OFF 20.8%), p95 16.8 ms. Review: `/workspace/sun3/dread/review/race/` (23 stills race_01–22 + `race_review.mp4`, 104 s: Rail → Lane Fee → first win → comeback → scripted loss → wake → tally), recorder `tools/dread/rec_race.py`.
- Open: story_edits.py owns the MKO / MINIS `mb_field` lines ("If I stop, he comes for me") and they still read as fear. They're left alone to keep story_edits idempotent, so a later story pass should swap them for free-will wording. The ch1ctx pass rewrites the FLD_SC.post tail; racePostLines finds its insert points by text, so it works with either version.
### 2026-12-02 — executor (Grok Bot) — sun3-basic-deck (t3509u/t3510u: basic intro deck)
- Branch `sun3-basic-deck` (worktree `/workspace/sun3/basic-deck`), cut from sun3-dread-art-build `5d44c297`. Not merged, not published. No version bump.
- Ernest t3510u: keep every card the intro tells the player to use (Street Jab, the jab pair, Knuckle Crack / the 2, Ember Breaker). Change only the other intro-hand / starter cards. Scripted prompt steps are unchanged.
- Intro hands (Fight A and Fight B) were showing rare **Guard Breaker** (`r_guard`) and uncommon **Rooftop Bento** (`r_bento`), which are not even in the starting deck. Both hands are now Street Jab ×2, Tape Up (guard 3, common), Knuckle Crack (attack 2, common), Kazan Ouendan (energy +5, common). Tips still ask for the Street Jab, the pair, then Ember Breaker.
- Starting deck (`CARD_DATA.chars.ryo.deck` and `story.chars.ryo.start`, 15 cards): dropped the two uncommon **Guard Cracks** (`r_gcrack`, a Ch2 Genji evo from Knuckle Crack) and added one Street Jab and one Tape Up. New counts: Street Jab 4, Knuckle Crack 3, Wind-Up Hook 2, Kazan Ouendan 3, Tape Up 3 — all common. Copy caps respected (common max 4). Existing saves are not rewritten; only a fresh start uses the new list. Codex evo `r_crack → r_gcrack` (ch2, genji) and later `r_gcrack → r_guard` are untouched. Bond / NG+ grants were not edited.
- Wiring: `tools/ch1final/basic_deck_edits.py` (last step of `build.sh`), `tools/sun3ch1/src/opening.js`. Test: `tools/sun3ch1/t_basic_deck.py` (21 checks). `t_open.py` passed every fight / lesson check (jab, double, sig in order); two post-fight cinematic still names (`n0_ota_door`, `q_hall_team`) were missing, unrelated to the deck. Build twice md5 `d396a50defe48a41c50b1cc535560ab6`. Still: `/workspace/sun3/dread/review/deck/deck_01.png`.

### 2026-12-02 — executor (Grok Bot) — sun3-dread-art-build (t3492u/t3493u: lost-student boss feed)
- Same rebalance as the library branch: +5 HP per lost student (no cap); at 2+ lost, that boss opens with one free extra move (banner + OPENING float). Applies to Mizuno (`hushBossFeed('lib')`) and Mai (`hushBossFeed('art')`). E2 invitations still count as one.
- Shared helper lives in `tools/dread/stakes.js` for Gouki later (`hushBossFeed()` with no key sums lib + art + gym; GG-92 will wire it).
- Tests: t_dread_stakes PASS, t_art fail=0, t_art_mai PASS, t_hush_open mai PASS. Build twice md5 bfcf092d050b3c82c597f2db93d8210a. Stills: `/workspace/sun3/dread/review/buff/buff_01_mizuno_opening.png`, `buff_01_mai_opening.png`.

### 2026-12-02 — executor (Grok Bot) — sun3-dread-art-build (t3490u: Ch1 characters out of Ch2)
- Karaoke Kitsune front desk is no longer Ch1 Hoshino Kaede. New clerk: **Sayo (front desk)**, id `j6_sayo`, existing `ck_hostess` sheets (adult club-hostess sprite, not the school uniform). Same desk, same lines (speaker id only), same Booth 4 queue. Commit 2a7470c5; test assert 7643683f. Build md5 5b4e8e05 (twice).
- Audit of Ch2 NPCs (tools/s2, tools/nq, tools/ch2ov, tools/hhch2): `j6_kaede` was the only Ch1 student appearing as a Ch2 NPC. No Sota, Rin, Yuto, Kaito, Aya, Riku, Iori, Daichi, Hina, Mio, or Kenta world NPCs.
- Left as-is, not the same people: Minato-sō tenant **Haru** (`nq_haru`, "Haru, from upstairs") is a different character from Ch1 Taniguchi Haru (`cafe_stu`); she has her own sheets and lines about her mum and the bikes. **Hoshino Mayu** (Ch2 illustrator) only shares a surname with Kaede. Hina / Kenta rigs are used as generic look templates, not those students. A Yuto mention in s2arc_fight.js is a comment about a Kitsune BOY mirror match, not a world NPC.
- Ryo and Aoi stay: they are the player and partner throughout Ch2 (including the karaoke scene). The school nurse does not appear as a Ch2 NPC.

### 2026-12-02 — executor (Grok Bot) — sun3-dread-art-build (Art & Music Wing dread, Ernest t3445u / t3478u; not merged, not published)
- Branch `sun3-dread-art-build`, worktree `/workspace/sun3/dreadart-build` (`/workspace/sun3/dreadart` is the plan branch sun3-dread-art e7b14450). Built on the library work (sun3-dread-lib aebb0e28). No version bump.
- Mai's rule "Keep tempo, or be sent to the gym": Marks / Walk-Out / Kiln Bells / Tempo Board / tally / crack (`CRACK_CFG.mb_art`), the library systems with the same numbers. E1 live interruptible Walk-Out (Iori), E2 print press (Kaito), E3 purple X (Daichi), E4 reserved seat + crack. The drumbeat every 4.8 s (thump, shake, speaker/crack glow, patrols freeze 1 s via `f.bzT`). West fire door sealed from outside until opened from Ceramics.
- Files: `tools/dread/art_stakes.js` + `.css` (ARTHUSH / ARTCSS), `tools/ch1final/dread_art_edits.py` (71 edits, last line of build.sh, insert-only around other injectors' text), `tools/dread/stakes.js` (libLostId -> artLostId fallback, libHushFight -> artHushFight first, libFiveLost counts art_stu), `crack_ui.js` mb_art row, art webps.
- Lost rule (t3446u/t3448u): only Sota is never Lost. Kaito/Aya/Riku/Kaede only in a moment Ryo can answer; Iori/Daichi anywhere. Saeki bond scene's first-year is now nameless `art_gen` (no named student at bond risk). Kaito added to Glitch's gate, the Codex (the Print Studio) and the "name missing" line.
- Tests (one at a time): t_art 61/61, t_art_mai, t_dread_stakes, t_dread_gone, t_glint 32/32 (copy pointed at this tree), t_hearing 82/82, t_sq 0 fails, audit_bond_paths. Perf `tools/dread/perf_art.py`. Review clips/stills `tools/dread/rec_art.py` -> `/workspace/sun3/dread/review/art/`.
- Open (Kaede-in-Ch2 closed t3490u: desk is now Sayo). Still open: the Wall Count-off is skipped by design; roamer counts unchanged. Docs: `/workspace/sun3/dread/SYSTEMS_REFERENCE.md` §10, `ART_PLAN.md` "As built".

### 2026-12-02 — executor (Grok Bot) — sun3-hearing t3419u / t3420u (not merged, not published)
**STATUS: NOT MERGED, NOT PUBLISHED.** Branch `sun3-hearing`. No version bump.

Ernest t3419u / t3420u: while a guard is `hrLock`ed (he heard you), a strike from behind is **not refused**. He turns to face Ryo and the strike flows straight into the existing front ambush (front animation, `ctx.amb.side = 'front'`), the same as being noticed during a back ambush. No refusal, no pause, no toast, no extra stop. In the library this will go through `libNoise` as a front fight (+1 Card) once the stakes branch is merged. After the 2 s cooldown on his beat, a back ambush works as before.

The earlier t3411u refuse path (toast "He heard you.", `ambOkFoe` / `ambStrike` early return) is gone. `hearHookAmb()` now only wraps `ambSees` / `ambSide` / `ambStrike`: on a locked strike it snaps him to face Ryo (`hearFaceRyo`) and calls the original `ambStrike(q, via, 'front')` immediately.

**Tests / clip:** `t_hearing` 82/82 (section A: locked behind-strike starts a front ambush, no toast; after 2 s cooldown back ambush works). `t_battle` 79 checks (one aoi-finisher flake on the first run, isolated aoi rerun 33/33). Build twice identical. perf_heat 1x board 60.3 / board_hit 59.4. Clip: `review/hearing_frontamb.mp4` (untracked, 5.9 s) + still. See also the 2026-12-02 sun3-hearing entry below for the hearing circle itself.

### 2026-12-02 — executor (Grok Bot) — sun3-hearing (not merged, not published)
**STATUS: NOT MERGED, NOT PUBLISHED.** Branch `sun3-hearing` off `sun3-bondlines` `c51e92f9` (worktree `/workspace/sun3/hearing`). No version bump.

Ernest t3402u / t3411u: footstep hearing for the guards inside the five Chapter 1 buildings (Library, Art & Music Wing, Cafeteria, Sports Storehouse, Gouki's gym), not the overworld. Each hearing guard has a soft pale-lavender translucent circle (z 58, under the sprites and under the yellow vision cone). Walking is silent. A sprint inside 150 px makes the guard show "?", turn toward the sound, and (roamers) walk a short way to look, never starting a fight. Hearing sets no suspicion; only the vision cones start fights.

t3411u (lavender circle approved): a heard guard is locked (`hrLock`) through the turn, the investigation, and **2 seconds** after he is back on his beat. (The t3411u refuse-a-back-ambush toast was replaced in t3419u / t3420u — see the entry above: a locked behind-strike now snaps him around and starts the existing front ambush, with no refusal, pause, or toast.)

**Touched:** `tools/hearing/{hearing.js,inject.py,t_hearing.py,perf_hearing.py,review_clip.py,noambush_clip.py,NOTES.md,PROGRESS.md}`, `tools/ch1final/build.sh` (runs the injector). `index.html` is generated; do not edit it by hand. The `FFF_HEAR` block sits just before `dgAfter`, with five small hooks in `dgFrame`. `hearHookAmb()` wraps `ambSees` / `ambSide` / `ambOkFoe` / `ambStrike` at load (idempotent via `HEAR.hooked`).

**Tests / perf / clip:** see the commit message of the tip of `sun3-hearing`. Review: `review/hearing.mp4` (circle, walk silent, run heard) and `review/hearing_noambush.mp4` (turn + back ambush refused), plus stills. The `review/` files are untracked.

**Next:** show Ernest the clip; do not merge or publish until he says so. The dread area plans and the rest of t3402u (Gouki sacrifice scene, etc.) are separate jobs.
### 2026-12-02 — executor (Grok Bot) — sun3-dread-lib (t3492u/t3493u: lost-student boss feed)
- Per lost student, Mizuno now gets +5 HP (was +2, cap +8). No cap. At 2+ lost for that boss, he opens with one free extra move: existing #banner ("They take the opening.") plus the sbecho OPENING float. No extra screen.
- Shared helper in `tools/dread/stakes.js`: `HUSH_BOSS`, `hushBuildingLost(key)`, `hushLostAll()`, `hushBossFeed(key)`. Call `hushBossFeed()` with no key to add up lib + art + gym. `hushBuildingLost('gym')` is a stub for Gouki (GG-92); do not wire Gouki here.
- Tests: t_dread_stakes PASS (fail=0), t_hush_open lib PASS. Build twice md5 9b33627dfc03e1ee225de19d93aff548. Still: `/workspace/sun3/dread/review/buff/buff_01_mizuno_opening.png`.
### 2026-12-03 — executor (Grok Bot) — sun3-sota — Gate Plaza racks + scooter handoff (Ernest t3641u/t3642u)
**STATUS: READY FOR REVIEW, NOT PUBLISHED.** Same branch/worktree. See tools/sota/PROGRESS.md Phase 8 for the list; md5 d5dfb15ed2832129d956e6c2ea171e99. Contract for the chase: `sotaRackEnd()` (drop the rack overlay riders), `W.sotaOffQ` (functions run under black in sotaShrineOff), `sotaShrine(done)` calls done() at ride start with Ryo/Aoi placed at the glide end. bike.js change proposed in tools/sota/bike_ride_start.patch (not applied: bike.js is district's).

### 2026-12-03 — executor (Grok Bot) — sun3-sota — v8: no teleport; Ban already on the gap's x
**STATUS: READY FOR REVIEW, NOT PUBLISHED.** The v7 hard cut did not read as a cut (same background framing), so Ban jumped about a tile. v8 removes the cut. Sota's downed spot / Ban's crouch are staged on the gap's line (`sotaStandAt`); Ban walks straight south, front-facing, through the opening. t_sota asserts the leave x/y delta never exceeds walk speed. md5 012891872f0c52086208cc4ca280de52. See tools/sota/PROGRESS.md Phase 11. Rack / fade / shock-wait contracts unchanged.

### 2026-12-03 — executor (Grok Bot) — sun3-sota — v7: Ban never turns sideways
**STATUS: READY FOR REVIEW, NOT PUBLISHED.** Ernest's standing rule: Ban is only ever back- or front-facing. v6 had him walk east in the side-view row; v7 routes the leave south only (front walk cycle the whole way). After a short south step and the handheld kick, a hard cut (`sotaCamGo` with `from` = the destination view) places him on the gap's line — the lateral shift is off the cut, never a sideways walk. See tools/sota/PROGRESS.md Phase 10. All other v6 contracts unchanged (fadeBlack wrapper, rack atlas rk2, shock waits for `b.gapped`, bike_ride_start patch). md5 b82640b1f157c77468d418a576f78fe8.

### 2026-12-03 (later) — executor (Grok Bot) — sun3-sota — v6 fixes after Ernest's v5 self-review
**STATUS: READY FOR REVIEW, NOT PUBLISHED.** See tools/sota/PROGRESS.md Phase 9. Contracts that changed: (1) `fadeBlack` is wrapped after `sotaShrine`: only `fadeBlack(sotaShrineOff, chapterCard)` takes the quick 0.28 s path, everything else calls the original (the 'ending scene' edit text is unchanged). (2) Rack atlas world/rk_atlas.webp re-exported (RKV 'rk2', table embedded in sota.js, source tools/sota/art3/export_rack.py). (3) Ban's exit uses sotaWalkF legs with matching facing; the Ryo shock '@fn' waits for `b.gapped`. tools/sota/bike_ride_start.patch is unchanged (ride-start hand-off still ends at the same glide pose).

### 2026-12-02 — executor (Grok Bot) — sun3-sota (no version bump) — Sota arc + Kitsune BOY merge + painted shrine death
**STATUS: READY FOR REVIEW, NOT PUBLISHED, NOT PUSHED.** Branch `sun3-sota` (worktree /workspace/sun3/sota, off sun3-dread-lib aebb0e28). Ernest t3479u, t3494u, t3496u–t3504u.
- Merged sun3-kboyscript (manifest item 19) at 5d6e83f4. The confiscated game is his older brother's scuffed, taped Kitsune BOY (brother alive, moved away, taught him every night). Turn-in (tools/kboy/kb_script.js): Ryo confronts → Sota tells about his brother (per Bond path) → Aoi → Ryo hands it back → one match → Aoi's training → Ryo's "Between fights". Old first-match brother beat and "Then teach me" cut; first-match hook (sotaMatchLines in hhAfter) gated `!h.ci`.
- tools/sota/sota.js: Music Room piano tune (sotaTuneLoop, no handheld), Library empty pocket ("They took it. And it's not even mine." since Dec 3 t3617u), shrine death in-engine (Ernest t3512u–t3516u: painted cut-ins REMOVED, no grayscale). Staging: Ban stops side-on to Sota (sx-16, same feet line), Sota turns to face him. sotaPush (slow camera push + bed fade on "Who are y—") → sotaHit (battle-style close-up overlay #sotahit over the dimmed map: Ban's cel battle art enforcer_fight (fist out) lunges side-on into Sota's struck cel art world/sota_struck.webp (Ernest's art, cut from review/sota/ref/sota_struck_src.jpg by tools/sota/art_cut.py: doubled over, blazer flaring out the back; a first-year's height, about .78 of Ban's, head near Ban's brow, same ground line; Ban lunges low and his arm goes into Sota's chest, Sota drawn in front so the fist is buried); slow heavy 1 s zoom (1→1.3, then 1.4 hold), white flash, 240 ms hit-stop, sotaMute = total silence from the punch, Sota folds and is shoved back, a few dark cloth scraps off the flare, no blood; ~2.45 s) → sotaFaces (portraits/sota_shock.webp = Ernest's shocked portrait cropped to the neutral framing: flash + hard push-in + shudder = shock; the same image darkens slowly to 28% and fades = dim; no runtime eye edits) → sotaFall (camera follows the handheld in world space; crack + broken chime) → pull back wide, crumple, Ryo/Aoi turn → Ban → clean chime once over the Ch1 card. The camera is a Web Animation on the `map` layer (sotaCamGo/sotaT, compositor-driven, W.pan stays the noop sota pan), not W.S changes. Happy line before it: "When I tell my brother about you two, he won't believe it." Painted art, vector drafts, art_src and the canvas eye edits deleted. New art: world/sota_struck.webp (42 KB), portraits/sota_shock.webp (17 KB).
- Lost quest (t3494u): sotaQuestLost sets SAVE.hh.lost; tools/ch1final/sota_edits.py gates hhQOn, kbOn, SR box/stash and the Search glints on !h.lost. On-Call opener/gossip replaced via a sota_edits row (tools/hh/hh.js untouched).
- Arc audit in play order across Bond paths: 14 conflicts fixed, every line ≤16 words.
- Build twice md5 9b747b81fd3176de1a71469ed7e84ede (t3517u close-up fix). Tests: t_sota 61 PASS/0 FAIL (close-up checks: cel art present, no drawn arm, no canvas eyes); test_kbscript all 11 groups; t_dread_gone/stakes/walk/lib; t_bond_pay. test_kboy (sun1) can't run: its harness /workspace/fff-testenv/ext/handheld is gone from this box. Running kboy_script_edits.py by hand on a finished build reports "srTags old text x0" (expected: sota_edits rewrites that line after it; the build order is fine).
- Perf (review/sota/perf): unthrottled 59–60 fps in every window; at 4x CPU throttle the punch close-up window is 46.1 fps (40.2 on a re-run with the box under load 4.6): the close-up is compositor-driven (Web Animations).
- **v2 death (Ernest t3546u–t3553u, supersedes the cut-in version above): overworld sprites only.** No cut-ins, portraits, painted overlays or grayscale; world/sota_struck.webp, portraits/sota_shock.webp and art_cut.py deleted. Ban walks up from the bottom of the screen toward Sota's back during/after the happy line (sotaBanWalk, footsteps sotaSndStep, sotaPush), Sota turns (s_boy_smile), camera in on the sprites; sotaKill = Ban's punch frame (world/enforcer_punch.webp) dashes in, sotaMute, white→red filter flash on Sota's sprite in his hurt frame (world/s_boy_hurt.webp), CSS star impact (.sotaimp), shake, punch-in, hit-stop, cloth scraps (.sotaburst) → hard camera cut to 13.5x on his head (world/s_boy_cu.webp, 4x: shock, then dim eyes) → Ban lowers his arm, s_boy_kn kneel, s_boy_lie (lieEl) → sotaFall crack → linger → crouch → Ban's two lines → he walks off and kicks the handheld (sotaSndScrape, SAVE.sota.gb updated) → rush → quiet push-in, dusk k3 → engine → card. Sota frames from his own v426 rig (tools/sota/art2/extra_sota.js + render.py), Sota kid-sized (k .88) next to Ban (k 1.08). Review: review/sota/sota_death_v2.mp4 (with audio, tools/sota/rec_v2.py through a private PulseAudio null sink), review/sota/v2_*.png.
- **v3 death (v3 review + Ernest t3588u: rated T, no blood/gore/wound).** Still sprites only. Handheld hidden until it falls and cracks (sotaGbHide). Ban's new punch sheet world/enforcer_punch2.webp (tools/sota/art2/mk_punch3.py: sleeve, bent elbow, knuckled fist). Sota is drawn over Ban at contact (.sotafront) so the forearm vanishes into his middle; hitstop with white silhouette + white screen flash (sotaScreen), red-orange spark at the entry side (sotaImpact), shake, red/dark mood tint (sotaMood; not grayscale), small cloth/dust puff out his back (sotaBurst). Sota's new frame world/s_boy_gf.webp (rig: extra_sota.js gasp/fade + facePost mouth; render3.py): doubled over, eyes wide, mouth open, lifted onto his toes → hard cut to a true head-and-shoulders close-up (world/s_boy_cuhd.webp 18x overlay, .sotahd, 44x zoom) → shock beat → half lids, slack mouth, head tilt → fall/crack/linger as v2. Review: review/sota/sota_death_v3.mp4, v3_*.png (tools/sota/rec_v3.py, probe_v3.py). Removed: world/s_boy_{cu,shock,dim}.webp, enforcer_punch.webp. Perf: review/sota/perf_v3_{1x,4x}.json (4x lowest 41.9; a run with the box under load is kept as perf_v3_4x_loaded.json, 38.0 on the walk-up window).
- **v4 death (Ernest t3604u/t3613u/t3614u/t3615u: only the punch beat changes).** Ban is only ever back- or front-facing (sotaWalkF; back-view punch sheet world/enforcer_punchb.webp from tools/sota/art2/mk_punch_back.py). Music cut ~1 s early (sotaMute + sotaHush), hold on Ban's back, chamber → punch with Ban drawn over Sota, fist on his stomach; hitstop + white flash, spark on Sota's front, shake, mood tint, doubled-over frame → HARD CUT to the one approved insert world/sota_insert.webp (0.7 s, shake + ~7% punch-in, one heartbeat thud sotaSndThud) → v3 face close-up in total silence → v3 unchanged, except Ban lowers his fist (back-facing) and walks off front-facing, and Ryo gets a frozen shock close-up (world/ryo_cuhd.webp, tools/sota/art2/render_ryo4.py; sotaRyoShock) right before his existing run. Build md5 962488b120fee0fee428059b23de37e0; t_sota 0 FAIL; perf review/sota/perf_v4_{1x,4x}.json (4x lowest 41.2). Review: review/sota/sota_death_v4.mp4, sota_death_v4_punch.mp4, v4_*.png (rec_v4.py, probe_v4.py). Not merged.
- **Sota line fixes (Dec 3, Ernest t3617u).** The brother is ALIVE (moved away, taught him every night). Turn-in 'It’s all I’ve got left of him.' (read as dead) → 'He calls Sundays. The rest of the week, I’ve got this. I thought you’d keep saying no.' (sets up the shrine's 'When I tell my brother…'). Library 'They took it. They took his.' → 'They took it. And it’s not even mine.' (no death hint; the turn-in pays it off). The soda joke gets its setup back from the original game line: 'But first—me. Quick match. Loser buys my soda.' (tools/kboy/kb_script.js, tools/sota/sota.js). Shrine lines unchanged. Build md5 bbc4a9f157827048e51b770ba36f61b1; t_sota 0 FAIL; test_kbscript 235/0.
- Docs: dread/SYSTEMS_REFERENCE.md §9, release/CH1_NEXT_MERGE_MANIFEST.md (Sota section, item 19 merged), tools/sota/PROGRESS.md. Review: review/sota (stills, sota_review.mp4, sota_death.mp4 = happy line through Ban's lines).
- Open: Ban's Ch2 first-intro lines for the Ban revamp.
### 2026-12-02 — executor (Grok Bot) — v6.5.72 — doubles + Ch1 fixes (sun3-ch1-next)
**STATUS: READY, NOT PUBLISHED. Built from branch `sun3-ch1-next` (worktree /workspace/sun3/ch1next); the commit is `EXPECT` in /workspace/sun3/release/publish.sh. Based on live v6.5.71 (`sun3-ch1-final` 1bd610e = pub main de34122; pub main is now 323c1ab = de34122 + a HANDOFF-only commit, and this file is that HANDOFF + this entry). Ships `index.html` + this HANDOFF.md only (no new asset files: the cel foe art and portraits/aoi_neutral.webp are already live). Publish only after Ernest says go.**

**Live right now:** v6.5.71 (Chapter One final) = pub main de34122 (+ 323c1ab HANDOFF note). Approved by Ernest t3350u.

**Branch and merges** (`sun3-ch1-next` off `sun3-ch1-final` 1bd610e, `--no-ff`, sources + `tools/ch1final/build.sh`, never index.html by hand; build.sh run twice after every merge = byte-identical). Checklist with ticks: /workspace/sun3/release/CH1_NEXT_MERGE_MANIFEST.md.
- `sun3-doubles2` 8e96fbd (fdcbd09): Spring Tide 39d88d5, Burn the Line cf56976, rough-edge fix 8e96fbd. Clean merge.
- 6d105a6: Ch3 card `r_harbor` "Harbor Fox Fist" -> "Harbor Flame Fist" (id unchanged).
- `sun3-bondpic` 675dc15d (b38e13e) then a62237e8: Aoi's current painted portrait (ptPaintUrl('aoi','neutral'), fallback portraits/aoi_neutral.webp) on the Bond path choice, the training tip bubble, player / party / codex / save-slot small faces; the equipment tab keeps the full-body art. New build step `tools/ch1final/bondpic_edits.py`.
- `sun3-nosfx` 7d25c25f (e75abe3): no extra `AU.play('swirl')` at the two Ch1 opening "eyes go gray" beats (opnEyes); the real battle-entry swirl stays. New build step `tools/ch1final/open_nosfx.py` (patches index.html: opening.js has no full injector). build.sh conflict: both new lines kept.
- `sun3-tipfix` 2af4c17d (7b271dd): no on-screen "Ota ... Going gray" chip (`otaChip()` removes it, CSS display:none; the timer in tutTurn still runs); new `tipPlace()` keeps Aoi's tip bubble off the Ember Breaker / action buttons, the hand and the big card (called from `tip()` and at the end of `render()`). New build step `tools/ch1final/tipfix_edits.py`, run last. Conflict: tipfix and bondpic both edit `tip()`; `tipfix_edits.py` now matches `tip()` with or without bondpic's portrait fragment, so the built `tip()` has tipfix's placement AND bondpic's portrait.
- Version v6.5.72 (`window.FFF_BUILD="v6572"`, title `.vtag`, `#ver`), set by `tools/ch1final/release_edits.py` (NEWV, regex on the three spots).

**What changed (functions / files touched):**
- Doubles registry: `root.P2DBLS` (fb = p2_dbl_fb.js, st / bl = new `tools/p2battle/src/p2_dbl2.js`); `doDouble()` picks `P2DBLS[fx.dbl]` (index.html, tagged sun3-doubles2). Strategic = Final Bell (Ryo DS + Aoi FSC), Balanced = Spring Tide (Ryo HFB + Aoi HPC), Fierce = Burn the Line (Aoi RFG + Ryo Ember Breaker).
- `p2_dbl2.js` `make(def)`: composite of two hero engines on one clock (`HR[h].map` segments, `rOf()`, `engDraw()` with FFF_NONAME / FFF_NOTITLEFX / FFF_NOHITS), `splitDraw()` 3 split screens, two-colour word-by-word `titleCard()` on the bang, hop home + eased camera, killing blow through the shared finish path (`o.hit` -> `land()` -> dbl:land events -> B&W). Split close-up camera: `panel(h, Xo, c, odp, W, H, r, zs)` + `zoomOn()/zoomOff()`; lay option `zl` / `zr` = [zoom, fx, fy] pre-multiplies the engine's transforms (no extra pixels). Spring Tide `hitsTill: 3870` hides the 100 HITS counter from split 3 and on Ryo's hop home (`hitCounter()` in p2_hfb.js returns on `root.FFF_NOHITS`).
- p2_hfb.js / p2_fff.js: additive exports `prep`, `main`, `X`, `CUES`, `GU_X`, `KO_X` (singles unchanged). p2_dbl_fb.js registers in P2DBLS. p2_ds.js: Final Bell uses the cold face (no smirk).
- Faces in the doubles (Ernest t3362u): all three draw foes through the engines, so they use the cel sets: `world/celfoe_<id>.webp` (body / standing, worried), `celfoe_<id>_face.webp` (worried face close-ups, p2_ryo `celPick()`), `celfoe_<id>_pain.webp` + 1x copy (wince on contact, red on hit; `painNow()` in p2_ds.js, p2_fff.js, p2_aoi_sig.js for FSC / HPC / RFG). Final Bell: FSC part celfoe + _pain, DS part celfoe + _face + _pain. Spring Tide: HFB celfoe + _face / _pain via celPick, HPC _pain. Burn the Line: RFG _pain, Ember Breaker _face + _pain. Checked on bully1, gouki, mb_cafe, hall_mon. The old painted busts only remain for foes with no cel art (Ch2 foes: enforcer, chinpira1, bouncer, c2_*).
- Tests / tools: `tools/celfoe/test_bw.py` cases dbl_st, dbl_bl, dbl_nonfinal; `tools/ch1final/perf_heat.py` scenes spring_tide, burn_the_line; `tools/specials/cap_dbl.py` DBL_MOVE=fb|st|bl, DBL_PANEL; `tools/sun3ch1/t_tipfix.py` also checks the tip bubble shows the current portrait.

**Tests (on the final build, one at a time):** test_bw 18/18 (new dbl_st / dbl_bl: B&W at the fight-ending landing, saturation 0.0, 0-1 ms after contact; dbl_nonfinal: bw:skip, no B&W); t_battle 77/79 with the 2 Aoi finisher checks timing out under load, Aoi-only rerun 33/33 (close-up fps median 61); test_slowmo 115/115; smoke hitko 17/17, finhold 5/5; t_tipfix all pass (incl. portrait check); t_nosfx OK; t_open 55 pass + 1 known fail ("screens taken: n0_ota_door", same on v6.5.71's final run). No page errors. Logs: /workspace/sun3/release/tests/next.

**Perf (perf_heat.py, headless Chromium 390x844 DPR 3, median of 3, fps / main-thread busy %; live = sun3-ch1-final 1bd610e):**

| scene | live 1x | build 1x | live 4x | build 4x |
|---|---|---|---|---|
| final_bell | 58.1 / 48% | 58.0 / 54% | 31.5 / 96% | 31.5 / 95% |
| spring_tide | — | 56.9 / 54% | — | 32.2 / 97% |
| burn_the_line | — | 58.2 / 43% | — | 35.0 / 95% |

Spring Tide and Burn the Line are within Final Bell's budget (1x busy no worse than ~56%). drawEnemyHi perf fix a90df7f kept (p2_ryo.js identical). No 4xx in any run.

**Review clips (phone size 780x1688, 60 fps, audio, from the build):** /workspace/sun3/ch1next/review/v6572/springtide_kill.mp4, burntheline_kill.mp4, finalbell_kill.mp4 (+ _sheet.png contact sheets; untracked).

**Half-done / waiting (NOT in this build):**
- Manifest items still open: 12-13 charge auras + summed double gains (`sun3-chgfx`), 14 serious Bond path lines (`sun3-bondlines`, draft for approval). Merge them onto `sun3-ch1-next` the same way (sources + build.sh), then re-run the tests and move `EXPECT`.
- Ch2 foes have no cel face art, so their close-ups (singles and doubles) still use the old painted busts.
- Still open for Ernest: Ember Breaker's flare art "fox ears"; Ryo-heavy close-ups cost ~2x live CPU at 1x (painted2 Ryo); a real-phone heat check is pending.
- t_open's n0_ota_door screen check fails on live too (harness timing), not a regression.

**Release steps (rule: every release includes an explicit HANDOFF.md step):** /workspace/sun3/release/publish.sh (EXPECT = this build's commit). It checks pub main is de34122 or later with only HANDOFF.md changed (323c1ab is allowed), that pub's HANDOFF.md is still 323c1ab's, copies `index.html` + this HANDOFF.md from EXPECT, stamps this STATUS line and pushes. Dry-run only in a scratch worktree (`PUB=<scratch> DRY=1`), never in /workspace/pub.

**Ernest's rules (current, keep):**
- Serious Ryo only (cold / grit) in specials and doubles; never the goofy / smirk face.
- True B&W only on the blow that ends the whole fight, at lethal contact (for a double, the first landing that leaves the foe at 0); never on a kill while another enemy stands, a wave-1 kill or a non-lethal hit.
- Overkill slowdowns 0.3 s (+3) / 0.55 s (+5); finisher freezes unchanged.
- Board sprites stay; cel foe faces in the close-ups. Split screens are for the doubles.
- No fox spirit in the story or player-facing names (internal ids may keep "fox").
- Merge manifest + checklist before every combined release; tick items only when verified in the built index.html.
- Tests one at a time (parallel runs crash the browser). Ask before publishing; never share the game link.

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

## 2026-12-02 — sun3-dread-lib: Library dread pass (Mizuno's Library)

Plan: `/workspace/sun3/dread/LIBRARY_PLAN.md` (approved). Branch `sun3-dread-lib` off sun3-bondlines `c51e92f9`. No merge, no publish.

- Source: `tools/ch1final/dread_lib_edits.py` (anchored, idempotent, 68 edits; `--check` exits 1 if anything would apply), wired into `tools/ch1final/build.sh` last. No `tools/` source exists for the Ch1 library text; this injector is the source. Build twice = byte-identical.
- Overlap with sun3-ch1ctx (rows 1.7-1.12, 6.7, C5, C6, C18, C19): each shared row accepts the ORIGINAL or the ch1ctx text; the final text is the ch1ctx text or a superset, so `ch1ctx_edits.py` before or after gives the same bytes (checked both orders).
- Four events: Quiet Card (Hina, peri), Lines for the Archive (Yuto, carrels), Intake sheet + voiceless wake-ups (ante), the Collection (ante: Gouki's men come in when the 2nd student is unplugged; a scripted fight, 2 enemies). Roamers 24 -> 18 pre-clear + 5 scripted fights (`LIB_FOES += 5`); the post-clear refill keeps the old 24 via `foesRf`, so `foesX` / sq counts / perf density are unchanged.
- Twelve gone, three tonight (ledger "Twelve rows", screen SENT 12, tape 9, journal nine by Oct 12 + three nightly, post-fight "Twelve."). The twelve are shown later in Gouki's gym stands (other branch). Students are SENT, never returned.
- `LIB_BOND.post` (Compassionate/Strategic add one Ryo reply after "Twelve students."; Fierce adds nothing). Post-clear NPC lines `mio2` / `mioB` / `kentaB` / `mizuno3` rewritten so they no longer contradict an evil Mizuno.
- Not here: footstep hearing (sun3-hearing), foyer guard stand-still, hall patrol crossing (routes are random-walk; only home positions are data).
- Test: `tools/dread/t_dread_lib.py <tree> [out]`; `tools/ch1sq/t_sq.py` Kitsune pin now vs `c51e92f9` (+1 `s_boy` from `libCollectVic`).
- Merge order: bondlines -> ch1ctx -> dread-lib (dread-lib also works before ch1ctx).
- Added (Ernest, BOND_CHOICES_PLAN 3.1): Mizuno choice relabel "Calm him first" + five tone-fix rows (Ryo "It\u2019s over. Talk to me.", lamp line with no thanks/calm, "Let go. That\u2019s enough.", "That\u2019s something.", "Sit down, Mizuno."). Shared per-pick fight payoff hook beside `gearPst`: `BOND_PAY` / `BOND_FIGHT` (empty; Mizuno absent, his payoff is lead routing) / `bondStamp(id, pk)` (called from `bondAsk.pick`) / `bondPst(pst, id)` (one-shot `SAVE.bst`), engine side `pst.freeDisc` / `pst.spPlus` in `applyPst` (`pst.buff` already additive). Fierce +2 first attack, Strategic one free redraw (never doubled by Orange), Compassionate +5 Spirit (capped). Later areas opt in with `BOND_FIGHT[id] = 1` and call `bondPst(pst, id)` when building that fight's pst. Test: `tools/dread/t_bond_pay.py`. Stills: `tools/dread/shot_lib.py`.

## 2026-12-02 — sun3-dread-lib: Library STAKES (Cards, Hauls, Bells; Daigo's three orders)

Plan: `/workspace/sun3/dread/LIBRARY_STAKES_PLAN.md` (approved t3409s13227). Ernest asked for stakes: "If I don't do what Big Daigo says there should be a bad outcome." Builds on `a8262064`. No merge, no publish.

- Source: `tools/dread/stakes.js` (the `/*LIBHUSH_BEGIN*/ ... /*LIBHUSH_END*/` block, spliced before `function libBond(k) {`) + `tools/ch1final/dread_lib_stakes_edits.py` (37 anchored hooks, idempotent, `--check`), wired into `build.sh` after `dread_lib_edits.py`. `dread_lib_edits.py` has an `ALSO` table so its rows count as in place when the stakes form is there (both `--check` clean on the final file). Build twice = byte-identical.
- **Cards** (`libS().hush.noise`, pill top-right: CARDS / BELLS, tap = the Roll): +1 for a roamer fight in the open, +1 for defying an order or stopping a haul, +1 for "Take her card". A win from behind (or a back KO) wipes one. Card 1: patrol notice x0.8 (`f.N`); Card 2: call-in radius x1.4 (`f.grpK` in `groupPull`) and the rooms' `foesRf` spots fill (not the Silent Study). `libNoise(kind, w)` is the one entry point: sun3-hearing can call it.
- **Haul** at 3 Cards: the speaker reads the next held name ("Nishino Hina. Card three. East."), Cards reset to 1, patrols +3 HP each from then on (`heavy`). The student in Ryo's room goes first: two prefects walk in from a door (walk cycle), wait, then fade out with the student (no sliding: students have no walk sheets). Walk into an escort = haul fight (win: saved; lose/flee: lost). Elsewhere: lost at once, an empty-place scene when you get there. A 9 s backstop means a haul never hangs.
- **Daigo's orders** (each a dialog with the cost spelled out): Hina (Walk on = she is lost, Periodicals patrol stands down / Take her card = saved, +1 Card / Stop him = +1 Card, fight; won = saved + Daigo's grudge, +3 HP at the Collection; lost/fled = lost). Yuto (Let it be = pages to Mizuno, carrels patrol stands down, Yuto stays held / Stop the prefect = +1 Card, fight). Collection at the FIRST unplug while wired seats remain, led by Big Daigo (`pb3` art = `bully2_map`; bully2 + bully3, + bully1 at 2+ Cards): Stand aside = the wired seats are lost, gallery patrol stands down / Stop them = +1 Card, fight; lost/fled = wired seats lost.
- **Bells**: entering a safe room with a Card offers "Lie low" (−1 Card, +1 Bell). 3 Bells = the Collection comes early, off-screen (names read).
- No softlocks: `libUnp()` counts lost seats (Archive door still opens); lost students / resolved tormentors are hidden in `libShow`; `libPend` is now a queue.
- **Mizuno**: HP 31 + 2 per Lost (Yuto's pages count as one) capped +10, via `ctx.toughHp` (verified in a real fight: 33/33 with 1 Lost; no Guard fallback needed). Ryo: +2 Spirit per Saved capped +10, a free redraw at 3+ (`libMzPst` after `gearPst`). Motive + post lines count tonight ("Twelve. And two more tonight."). The post scene ends on THE ROLL card (Safe / Freed when the lamp broke / Sent east, with names; Before tonight 12, Gone to the gym 12 + n). `SAVE.libTally {saved, lost, freed}` is exported at the end of `libPost` (Gouki's gym can show the extra n).
- **Names only inside the library**: the nurse hand-in has `['@libtally']` -> Aoi gives a count only; lost students do not walk into the nurse's office (`stuWalkIn` filter). Nurse NPC Hina line no longer says Daigo apologised.
- Rename: Hina's surname Mori -> **Nishino** (Mori is one of the three opening students): `LIB_NM`, `NM`, peri2, roster, comment.
- Old saves: a missing `hush` is built from what was already won / unplugged (saved), the rest held, 0 Cards, 0 Bells.
- **Update (t3413u-t3418u):** REST replaces "Lie low": in the Staff Lounge / Committee Room the couch (`sitFinishAnim`) or a soda / food buy is a rest (−1 Card, +1 Bell), once per room visit, re-armed on re-entry, only with a Card to wipe (`libRestUse`). **Sota (`s_boy`) is never Lost** (he runs "A Game in the Staff Room"): skipped by Hauls, Ryo frees him first when the Collection trips (`libFreeSota`), counted as saved; only Hina, Yuto, Rin, Mio are at risk. Mizuno +2 HP per Lost now capped **+8**. **THE CRACK**: `tools/dread/crack_engine.js` (CRACK_ENG block before `finish`) + `tools/dread/crack_ui.js` (CRACK_UI before `renderRun`): `crackConduit(b, cfg)` with `CRACK_CFG[boss] = {every, heal, dmg, count}` (mb_lib 3/4/1/1); every 3rd enemy turn Mizuno heals 4 and gets +1 on his next attack, with a CSS purple beam; the top-bar BREAK button (one use per crack) costs Ryo's turn and seals it. Gouki: `CRACK_CFG.gouki = {..., count: 3}`. The CARDS / BELLS pill is two rows (top: safe-area + 68 px, right 12 px), clear of the HP panel. **Student walkers** (Ernest t3418u): `s_boy` / `s_pony` map/walk/idle sheets in `world/` (copied from `tools/dread/art/` by the injector), `s_mio` aliased to Mio's sheets, all in `BW_IDS`; freed Silent Study students stand and walk out the south door (`libStandUp`, `tools/dread/students.js`, STUWALK block); Sota stands and paces in the Staff Room (`CHAL.sota` has no `seat`, `pace: 70`). Plain-words reference: `/workspace/sun3/dread/SYSTEMS_REFERENCE.md`.
- **Update (t3437u):** Rin (`s_pony`) and Yuto are never Lost, like Sota (Kitsune BOY `hhFive`). `LIB_KEEP`, `libLose` no-ops, Haul / Collection only take **Hina** and **Mio**. D2 "Let it be" still gives Mizuno +2 HP (pages); Yuto stays. Collection / Bells free Sota and Rin first. Lost Hina / Mio are gone for good: no nurse walk-in, no hall NPC, one-line empty-spot beat (`libHallGone`). Test: `tools/dread/t_dread_gone.py`. SYSTEMS_REFERENCE updated.
- Review (2026-12-02 14:41 America/New_York): `/workspace/sun3/dread/review/lib/stakes.mp4` (49.5 s) + stills in the same folder. Plain-words reference stays at `/workspace/sun3/dread/SYSTEMS_REFERENCE.md`.
- Tests: `tools/dread/t_dread_stakes.py <tree>` (48 checks), `t_dread_lib.py` (E1/E2/E4 content; the Collection now comes at the first unplug), `t_bond_pay.py`, `tools/ch1sq/t_sq.py` (Kitsune pin ignores the LIBHUSH block). Review: `tools/dread/rec_stakes.py <tree> <outdir>` -> `stakes.mp4` + stills.
- Update (t3446u/t3448u/t3449u): only Sota is never Lost (`LIB_KEEP`); Rin and Yuto are Lost-able but only where Ryo can step in (`LIB_MOMENT`: no away Haul, no Bell Collection); D2 'Let it be' takes Yuto (+2 Mizuno); a Lost challenger is gone from Kitsune BOY (`hhSpawnable` hook), Glitch says a name is missing (`libFiveLost`), `sq_yuto` is missed in the journal (`libQGone`). Tests: t_dread_gone covers all four Rin/Yuto combinations, `tools/dread/audit_bond_paths.py` proves the Bond path changes nothing. Audit and Art plan needs: /workspace/sun3/dread/BOND_STAKES_AUDIT.md.

## Story rule (Ernest, Dec 3 2026 t3568u): the game is set in 1999
The official year is 1999 (late 90s Japan). Keep props, tech and dialogue era-correct: no smartphones, texting or internet; Game Boy-style handhelds, coin arcades, payphones and bikes are fine. Kick scooters are unlikely, since the Japan kickboard boom was 2000-2001.

## 2026-12-03 — sun3-overworld-dread: Ch1 overworld dread (GG-93)

Plan: `/workspace/sun3/dread/OVERWORLD_PLAN.md` (approved t3402u, build asked t3654u). Branch `sun3-overworld-dread`, worktree `/workspace/sun3/overworld-dread`, on top of `sun3-ch1-candidate`. Not merged, not published.

- Wiring: `tools/dread/overworld_edits.py` (idempotent, `--check`; 3 blocks + 11 anchored hooks) sits in `tools/ch1final/build.sh` just before `ui_edits.py` (which stays last). Blocks: `tools/dread/overworld.js` (inside the c1x IIFE, before `c1eGroupsTick = director;`), `overworld_hush.js` (before `function hushBossFeed`), `overworld.css`.
- **No hearing mechanic** on the overworld. The 3-man patrol (PT) is untouched (loop, count, sight). The bike/scooter chase code is untouched.
- **The 22 old event types** are folded into 8 where the students serve Gouki (`FFF_OWD.OLD2NEW`): DRAG_TO_GYM, HOLD_FOR_GYM, ROAD_CLOSED, CHECKPOINT, BEAT_INTO_LINE, TEND_CONDUIT, CLEAR_THE_ROAD, TO_THE_GYM. Geometry is reused per spot (`sp.oldOf`). Old free-will banter and the wall tags are gone. Every line <=10 words, 1999-safe, Ryo never shouts.
- **Stakes**: each scene has a clock (paused by dialogue / off screen). A tell bubble comes ~3.5 s before the walk. Then the student is walked to the nearest gym door (`gymDoorPts()`, ~60 px/s, nobody runs). If nobody stops it, the student is TAKEN: `SAVE.gndTaken`++, the gym pulses, Aoi/Ryo comment. Beating the escort (fight) rescues the student: +¥8, `SAVE.gndSaved`, a line naming the gym. Walking off before the walk starts takes nobody. An alert escort breaks the walk (the student cowers; the clock restarts).
- **Gouki feed**: `hushLostAll()` += `min(2, gndTaken)` (`owTakenN`): each Taken = +1 lost = +5 HP; at 2, `freeMove` (the opening). Capped at +10 HP. `hushBuildingLost('grounds')` is new.
- **Tiers**: `MAX_GROUPS` 2 scenes before three bosses, 1 at three down, 0 after Bando (live scenes finish; PT unchanged).
- **Fog**: `#wdread` is one static CSS gradient (opacity only; no canvas/filter), eased with `X.cl`; 6 fog banks (4 at three down), rain 110 -> 55 streaks, no petals; fog colour cooler. Three bosses down: layer x0.74. Bando falls (`mapTrack` -> `map_post` "Undaunted"): ONE `wMus()`, `#wdread` fades with the same ease as `#wwarm`, banks/rain thin to 0, petals start.
- Test: `tools/dread/t_overworld_dread.py` (31 checks). Stills `tools/dread/shot_overworld.py <tree> <out>`; clip `tools/dread/rec_overworld.py <tree> <out>`; outputs in `review/overworld/`.
- **Energy locks: darkness first, haze last (Ernest t3663u).** `tools/dread/overworld_dark.js` (`/*OWDARK_BEGIN*/`, before `function energyGasp(st) {`) wraps `energyApply`: `#wedark` is ONE pre-rendered radial gradient (1400 px square, CSS in overworld.css), only scaled (`transform`) and faded (`opacity`): the hole shrinks from off-screen to a ~65 px-scale ring around Ryo as he nears the lock (progress p = smoothstep over warn..knockout distance; `root.FFF_OWDARK`). The old purple haze (`#wenergy`) is held at 0 until p = .6, then ramps to .73: darkness and haze both peak at the faint (stage 4, unchanged blackout -> nurse wake). Wake / rooms snap everything off. The post-Bando thin gym zone gets a gentle dusk only. EGASP reaction lines untouched. Clip: `review/overworld/lock_dark_approach.mp4` (`tools/dread/rec_lock_dark.py <tree> <out>`), stills `lock_dark_01..05*.png`.
- Final checks (Dec 3 2026): build md5 `05d84af27172d31b95463282dc01a893` (twice identical). Tests one at a time: t_overworld_dread 38 PASS / 0 FAIL, path_ch1 ALL PASS, t_dread_stakes 69 PASS (fail=0), t_glint (candidate harness pointed at this tree) 32/32, t_sota 0 FAIL. Perf (`tools/dread/perf_overworld.py <tree> 4 walk|lock`, DPR 3, 4x throttle, box shared with other agents so noisy): grounds walk with fog 42.5-50.4 fps vs candidate 42.5-48.7; lock-approach route 32.8-34.4 fps vs candidate 27.2-34.1 (same slow East Campus route on the untouched candidate, not caused by the dark layer; `.egyshim` ruled out). 1x: 60 fps both.
- **Review fixes (Dec 3, after t3663u):**
  1. **No "A GANG STEPS OUT!" banner on a scene.** `c1eStart` is wrapped at the end of `overworld.js`: for any of the 8 scene types the banner is cleared and the stepped-out escort says one short line instead (`OW_T[type].eng`: "Stay out. He is waiting." / "Not your business." / "Road is closed." / "Not past here." / "He said everyone goes." / "Leave the line alone." / "Keep out of it." / "Gym business. Move on."). No caption/banner text is left on any of the 8 types (the only other texts are the tell/walk/freed bubbles, audited by t_overworld_dread). Test: "a stepped-out scene shows NO gang banner (all 8 types)".
  2. **Perf cause (East Campus lock route 33 fps at 4x; the candidate is the same).** Trace + A/B in one page (`tools/dread/perf_probe.py`, `perf_alt.py`): the main thread was ~65% inside `Commit`, and hiding the ground weather canvas `#wfxg` alone was +5.4 fps (both weather canvases +8). `#wfxg` is a ~1 Mpx canvas that was cleared and redrawn (6 big fog-bank `drawImage` calls + ripples) every frame, and its pixels are re-composited every frame. Not the cause: the facade/map tiles, rain canvas (`#wfxs`, +0), lamp/infirmary glow, the purple shimmers (+/-0), the lock layers (standing inside the lock = same fps as outside), sprite filters (+0). Fix (`tools/dread/overworld_fog.js`, 2 hooks in `wfxTick`): the fog banks are now plain DOM layers (`#wfxf > i`, the same soft bank bitmap, moved with `transform` + `opacity`, written at 20 Hz while the motion is still stepped every frame); the canvas only holds the puddle ripples and is hidden when there are none. Same sizes, speeds, alphas and recycling. `#wedark` is `display:none` while idle.

## Session 4 (from a4b23e8)
- [done] 2de6557 W2E: chunk_w2e_{sign,trophy,pianostand}.py + mk_trophy_sign.py (assets/gy_trophy_gd.webp -> world/gy_trophy.webp), index rebuilt (md5 3862b319... == wt_e).
- Next: platform hang after the chase with real taps (run/hang/probe.py <tree> <path> caught|missed <tag>; live copy at /tmp/ggd_live) -> fix chunk -> full real-tap playthrough -> jump-ins -> step 7.
- PLATFORM HANG root cause (pre-existing, live 406af7a has it too, caught AND missed/road): after the chase #bkui (body child, fixed, z 940) stays up as the backdrop while bkEnd's scene() plays; #wdlg is inside #app (fixed => own stacking context), so the dialog is under #bkui: invisible, real taps hit #bkui. paths2.py passed only because it uses .click().
  First try (z-index lift on #wdlg, commit c41c64a) did NOT work (stacking context). Fix = chunk_w2f_bkdlg.py v2: bkEnd moves #wdlg/#wtoast to <body> after #bkui (z 960/961), bkClose restores them.
  Tests: run/hang/quick.py <tree> road|platform (fast: bikeChase -> bkEnd at once, real taps), run/hang/probe.py <tree> <path> caught|missed <tag> (full chapterEnd -> chase on autopilot -> real taps to the card).
- Harness speed (Erik t1185u): run/speed.py, PT_SPEED=4 env -> init script scales performance.now/Date.now/rAF/setTimeout/setInterval, Page.wait_for_timeout /4 (min 40ms); chase at 1x from world:bike:start to world:bike:station:platform (or end:road/close). Wired into pt/pt_lib.py (+ playthrough logs WALL) and hang/probe.py.
- W2F_trophy_sign.png: run/w2f_sign.py (Ryo moved 170px left so the whole 'PRIVATE · G.D.' plaque is in frame).

## Session 5 (from eefa34f) — v6.5.76 integration, NOT pushed
- Jump-ins on eefa34f (full play-through already 21/21): paths2.py fierce + strategic (Gouki lines, punch, Rematch/Told you/Deal, Huh? Who are y—, gray-coat line, WARDEN_LINES [], chase music cut at platform, KB key item, chapter1:complete) ERR []; rev3.py ERR []; w2e.py (PRIVATE · G.D., trophies, piano seated/kneel/stand + ryo:stand) ERR 0; w2f_sign.py ERR []. Logs: /workspace/ch1build/run/s5/.
- origin/main confirmed 406af7a. ch1-int = origin/main + `git merge --no-ff ch1-script` -> 5a69e0e (worktree /workspace/ch1build/wt_int). Merged index.html byte-identical to ch1-script (md5 439a1bf0df9414b6d2094bb3866f7451); tree identical to ch1-script.
- jscheck: 0 syntax errors. Boot 390x844 (run/boot5.py): title loads, .vtag v6.5.76, FFF_BUILD v6576, 0 console errors. Shot /workspace/ch1script/shots/FINAL_title.png.
- MERGES.md row added (origin/main + live columns pending). wt_e worktree removed (its changes were already in 2de6557).
- Next: push from /workspace/ch1build/wt_int: `git push origin ch1-int:main`, then verify live FFF_BUILD v6576, fill ledger columns, and run slow-phone perf checks after release (Erik t1177u).

## Session 6 - Wagashi Row stealth street finish (waga-stealth, from 25d4f0c)
- ws.js changes after 25d4f0c (Masa's four streets branch off 25d4f0c, so these are the deltas to rebase onto): paintRoom() (removes stale #wsRoom canvases: the street stayed night-blue on revisit), #wsHud CSS + hud() (top-right chip in the Masa .ms look: eye, name, n/N; N = posted().length from the route config), EYE_SLASH/EYE_OPEN, #wsWh whistle restyled and moved under the chip (same as Masa .ms), STREET.stations.r5.rng 230->190, enter()/exitOut() timings (zoom 1000ms + dip, dissolve 900ms, room transform 1150ms, bars .7s, pull-up scale .68 over 1000ms), new edge()/dip()/hitFreeze() helpers, finale() calls hitFreeze() (white flash + 7% camera punch held CFG.freeze), shared stamp block FFF_STAMP (copied verbatim from masa-streets 9a810f8 ms.js, guarded `if (root.FFF_STAMP) return` so whichever module loads first defines it), exitOut() uses FFF_STAMP.show({name, ground, color, glyph}) and fades it with opacity 0 + remove.
- Chip eye: slashed green = unseen, open red + quick pulse = spotted (Erik t1440u). Masa's ms.js eye() is the inverse (open green unseen / slashed red spotted); one function to swap so every street matches.
- No interactables in any stealth street (Erik t1449u): audited, scenery NPCs are pointer-events:none, no talk/shop prompts or glints on props; only hides, throwables, knock, lamp, Alley Cat. Hide props: vend, noren, van.
- The "stuck W.scr lock" was the first-win 'why' scene (WHY2) legitimately locking input; the harness ignored W.scr. Fixed in tests (SAVE.sc.why=1, W.scr in FREE/settle, WS.ready includes !W.scr). No game fix needed.
- Transitions: the v1 video's "hard cuts" were a capture artefact (swiftshader at DPR 2 rendered ~10fps; the 650-750ms CSS/WAAPI moves were 5-7 frames). Recorded at DPR 1 (60 rAF/s) and upscaled; transitions also lengthened. The "Chuo Shotengai" text under the old stamp was the town arch sign. Match-dissolve edges are covered with a dark parent background (was green).
- Video: /workspace/waga-stealth/video/transitions_v2.mp4 (silent: headless Chromium cannot capture game audio), made by test/video.py + test/vloop.sh (retries until Alley Cat KOs instead of starting a fight).
- Tests: test/suite.py (revised), test/percase.sh <speed> (one fresh browser per case; the shared-page order leaks state/perf), PT_SPEED shim.
- Route schema: FFF_WST.routes.<id> = {save, pre, quest, defenders{crew,name,sprite,ground,alertLabel,groups[...]}, attacker{introChar,whistleChar,endCrew,ground,color,banner,shopkeeperRecolor,intro,fin,finClean,finSeen,debrief}}; ROUTES.nails live, ROUTES.stub inert.

## Session 7 - Wagashi Row v3 (Erik t1452u-t1460u)
- Stealth back strike = the REAL Alley Cat: ws.js ambStrike wrap routes every back strike with via !== 'sneak' through core `opnTD(q)` (turnaround, plant-and-punch to the gut, Persona sting + two zooms). opnTD re-enters the wrap with via 'sneak' for the hit itself (that call goes to the core ambStrike). Front (heard) strikes stay the regular ambush.
- No silent KO on stealth streets: `ambFx` wrap floors the level gap at -1 while `W.wsNoKO` is set (around both strike paths), so the fight always opens (man on the floor, Ryo's free first turn) and the counter ticks on the win. Test: suite case `acpath` (playerLv forced to 99).
- Finale: afterFight -> layDown() lays the last man (LASTQ) down with core `lieEl` (his own look) -> hitFreeze() punches in on him (DOWNPT) -> takeover.
- Orange Riders only: mkMan sets `root.FFF_LOOK = {c2_boso: 'c2_bosoD'}` while the man is built; apply.py patches the GINKO crew picker `pick(g)` to honour FFF_LOOK (same patch as masa-streets 6733136).
- Letterbox 40px solid black, .6s. Banner: wsBanU keyframes .45s from the top. Lanterns: WSTEP 110 ms, wsLanPop glow pop. Cast walks in from off-screen left (c2a, speed = distance / 1.2 s). Exit: S2 take() no longer calls FFF_TKQ.flipWash (the full-screen flood); vignette() (max 25% at the edges) instead, removed at the swap (vigOff).
- FFF_TURFMAP (tools/turfmap/turfmap.js, injected by tools/wagastealth/apply.py ahead of ws.js): shared, data-driven captured-streets paint. API: register(id, {name, r:[x0,y0,x1,y1] town px, from:'w'|'e'|'n'|'s', color:'r,g,b', glyph, seal:[x,y], sealSize}), paint(id, {ms, done}) (capture + wet-ink brush ~1 s eased + FFF_STAMP.seal; queued if not on the town map), capture(id), captured(), isCaptured(id), def(id), sync(), mapHtml(h). Saved in c2S().e.turfmap {cap, order, pend}. Drawn on town arrival (c2Pop wrap) and in c2Map (Map screen), no loops. Defaults: x3 (Wagashi, rect = FFF_NQ.BLK.x3), br, mi, qy, ap (rects from tk.js ZN). Route field `turf: 'x3'` drives the exit paint.
- FFF_STAMP gains sealCanvas(o) and seal(parent, x, y, {color, glyph, size, paper, still, z}) (added when missing, so a Masa-defined FFF_STAMP gets them too).
- Video: /workspace/waga-stealth/video/transitions_v3.mp4 (silent).
- Post-fight return (fixes the flaky `clean` case): the Alley Cat turnaround leaves Ryo in front of the man, and a mate's cone could catch him in the 60 ms before afterFight. Now the c2Back wrap starts GRACE at once, and afterFight's backToPre() puts Ryo (and Aoi) back on the spot he struck from (PRE, saved in the back-strike wrap; only when LASTQ went down). Event ws:ret:pre. acLab() always returns 'Alley Cat' (every back strike plays it).

## Session 8 - capture moment on the Map screen, turned townsfolk (Erik t1464u-t1468u)
- Overworld: NOTHING red for a captured street (t1467u): no tint, lanterns, banners, flat box, overworld brush or overworld seal.
- Capture moment (t1468u): after the takeover pull-up, FFF_TURFMAP.paint(id) opens the existing Map screen (pause('map')). The street's .tmcap brushes in end to end (clip-path wipe ~1 s, eased, with a wet head). The FFF_STAMP seal lands on it with a ~0.6 s beat. A tap, or an auto-close ~1.2 s later, returns to the overworld (phClose). No stamp card after it. It plays once per capture (turfmap.shown[id]); later Map opens just draw the red street. Off the town map it is queued (pend) and plays on the next town arrival. Events: tm:mapopen/paint/seal/mapclose:<id>:<tap|auto>, tm:already.
- Turned townsfolk (t1467u): a street taken for Nails fills with possessed townsfolk. This reuses FFF_NT from branch nails-turned (1cc335f, copied to tools/nailsturned and since changed, see the lines below; tools/wagastealth/apply.py runs its apply.py). FFF_NT removes FFF_QS's idle Punk posts on the Nails run: those were the two purple-coat Punks under the arch in 040/043, see /workspace/waga-stealth/PURPLE.md.
- TURFMAP def fields: nt (the FFF_NT street id: 'waga', or 'tk_br'/'tk_mi'/'tk_qy'/'tk_ap') and empty ([{x,y,wall,who}], the street's two spots used only when nobody stands there). turfmap hands FFF_NT the block rect (NT.ZR) and those spots (NT.ZS).
- Turned townsfolk = residents in place (Erik t1496u/t1497u/t1498u): on a street Ryo takes for Nails, the townsfolk ALREADY standing outdoors on the block (W.c2cit residents + takeover-quest shop vendors, block rect +30 px) turn in place: purple glow, face the wall, same spot. No extras, even for one resident. Only a block with zero outdoor residents gets two added standing townsfolk (existing full-body sheets): Wagashi Row is such a block (nq_dagashi 2462,2964 W and nq_sada 2688,3040 E). Interiors are never touched. Freed (FFF_NT.freeAll / FC clear) or released: residents go back to their own facing and spot (NT.restore, s.ntO). Nails' own home strip (NT.HOME [140,3100,2380,3460], Machi Motors to Ginko Arcade) never turns: hold_* sectors there are skipped, and the Udon corner keeps only the story noodle man (nq_udon) as-is. Residents = W.c2cit townsfolk + takeover-quest shop vendors with townsfolk sheets (npc_*), never story cast or crew. Side quests (Erik Dec 6 12:18 AM): on the Nails run (Chapter Two, the only chapter FFF_NT owns) the town residents carry no side quests at all (Ernest t3003u removed the town-NPC job system; C2SQ_IDS is empty, no !/? marks), so a turned resident cannot hide one. As a guard, FFF_NT never turns a resident with a live side quest (NT.sqOpen = c2SqFor(who)); they still count as the block's residents (no extras) and a turned one un-turns if a quest opens. Test: test/nt_inplace.py (12 checks; stills 049/050 Masa bridge vendor before/after, 051 Wagashi empty block with the two added; 048 = the called Punk in the lit door, grabbed from the v4 raw recording).
- Shout calls Punks (Erik t1470u), on by default: the turned townsperson's shout calls c2_punk sprites out of the nearest door (as many as the headcount rule FFF_HA.n() lets fight, max 2), who walk to Ryo and open fight(['c2_punk',...], false, {dg:'c2', ntPunks}). c2Back removes them if beaten or walks them back in; a 2.5 s watchdog sends them back if no battle opens. Why it failed before: the 13t own-crew rule refuses town fights against the player's faction (Punks are 'arc' on the Nails run); tools/nailsturned/apply.py adds a narrow `!c.ntPunks` exception to that rule only. Kill switch: root.FFF_NT_PUNKS = 0. Test: clean:shout_punk_fight / clean:shout_punks_gone.
- Overworld stamp card (Erik, Dec 5 11:56 PM): when the Map-screen paint played (TURFMAP done({map:true})), ws.js skips the "紅 Wagashi Row / Nails' Ground" card (event ws:stamp:skip:map). The card still shows only when the Map paint did not play (queued / already shown / no turf def). Tests: clean:stamp_skip_after_map, clean:no_overworld_stamp_card.
- Reload persistence: clean:reload_persists (reload, continue, town): the street stays red on the Map screen with no replay, the 2 turned townsfolk, 0 Punk posts, nothing red in the overworld.

## masa-streets on waga-stealth 3f4ae0d (merge notes)
- The four Masa streets (bridge / minato / quay / approach) are ws.js instances (tools/masastreets). Each route sets `turf: 'br'|'mi'|'qy'|'ap'`, so the exit runs waga's FFF_TURFMAP Map paint + medallion, and the overworld stamp card is skipped after it, the same as Wagashi Row.
- The done flags Night Shift reads: `c2S().e.ms_<bridge|minato|quay|approach>.st === 'done'` and `FFF_TURFMAP.isCaptured('<br|mi|qy|ap>')`. The old chain flag `e.tk.w_<id>` is set by the town flush (TK.quietTake/advance) once Ryo is back on the town map.
- hook_ws.py must NOT re-add the orange-look or no-KO edits: waga has both. A second `ambFx` wrap overflows the stack.
- Turned townsfolk (FFF_NT) on these blocks spawn by proximity: after a reload they show up once Ryo is near the block, not from across town.
- Build: `python3 tools/wagastealth/apply.py && python3 tools/masastreets/apply.py` (wagastealth/apply.py also injects nails-turned). index.html is generated, so on a conflict take one side and rebuild.
- Verified on 15bf07d's build: 4x full suites minato 100/100, bridge 63/63, quay 65/65, approach 64/64 (incl. mid-route reload, the night-shift streetDone gate taken verbatim from ns.js, NT turned-in-place + shout-Punk fight). Chain 30/30 at 1x; one 4x chain run failed walking into Minato after the bridge Map paint (earlier 4x chain runs passed 30/30 twice); 0 console errors.

### 2026-12-06 ~3 AM ET - executor - nm-arc-int step 2 (NOT published)
Merged waga-stealth 3f4ae0d (5f03d3a), masa-streets 4e4fd47 (c2272a6), night-shift d11b91d (421c74f) on top of 1dc1841. Rebuild order: tools/takeover/apply.py, nailsturned/apply.py, masadepot/apply.py index.html, wagastealth/apply.py (runs nailsturned), masastreets/apply.py, nightshift/apply.py; re-run = byte-identical. Tests and superseded old checks: see /workspace/merge-ledger/MERGES.md "INTEGRATION nm-arc-int STEP 2". Harness: synSkip/depSkip fast-forwards; record videos with --disable-gpu-compositing --disable-accelerated-2d-canvas or battles come out white.

### 2026-12-06 ~6 AM ET - executor - nm-arc-int step 3 (goda-arc merge, NOT published)
Merged goda-arc 5710a2f (f820357); rebuild order now ends with godastreets/apply.py then godabath/apply.py after nightshift. Debrief 2 fills shrine slot 2 (nsShrine.sento) and points NS.NEXT_TARGET at 'game' (Jin). Shutters: GB.SHUT [left, top, w, h] on Ueda / Saito / Nakamura (coin-laundry right bay). Full 4x suites green (see /workspace/merge-ledger/MERGES.md STEP 3); 4x-only flakes depot ban2 and waga spot2 pass at 1x. gb_suite.py must run from /workspace/goda-arc/test (exec-imports gs_suite.py).

### 2026-12-06 ~9:20 AM ET - executor - nm-arc-int step 4 (stealth finale standing/framing, NOT published)
Head bdc17cf. ws.js now owns where people may stand in every stealth street (Waga, Masa x4, Gōda x5): walkable/landPt (no water), coneSweep (no orphan cones), standable/standPt (open road only: 56 px off railings/edges, clear of blocks/props/banners/lamps/Waga poles) and the finale Ryo step-up so the cast is framed above the letterbox. New checks: tools/masastreets/test/t_land_cones.py, tools/wagastealth/test/t_land_any.py (ENGINE=ws|gs, STREET=ud|wc|hr|ww|bt; run from the waga/goda test dirs). Full 4x run green on bdc17cf except night-shift t_c (1x rerun 22/22); details /workspace/merge-ledger/MERGES.md STEP 4, logs /workspace/nm-arc-int/test5/. If a test shows orphan cones, check the harness forced-finish shortcut first (it deletes sprites but not cones).

### 2026-12-06 ~9:40 AM ET - executor - RELEASE CANDIDATE v6.5.79 (FFF_BUILD v6579) on nm-arc-int - prepared, NOT pushed
**Version:** v6.5.79 / FFF_BUILD "v6579" (tools/rel6579/bump.py: the same 3 anchors as rel-6578 - data-build span, FFF_BUILD, #ver + #title .vtag). Live before: v6.5.78 = origin/main e11ad41 (ancestor of this commit -> fast-forward push).
**Commits since e11ad41 (first-parent):** c0255fc (v6.5.78 live log), 199679b fix-aoi-finisher, 1f8b930 masa-depot, ee0b28a takeover-quest, ee1dee2 nails-turned, 486ac82 nails-indoor, 1dc1841 younger Sota portraits, 5f03d3a waga-stealth, c2272a6 masa-streets, 421c74f night-shift, 1c32355, f820357 goda-arc, c6852f4 shutters, 18890d5 + 608c840 gb_suite, ec30db2, 54e3fcd waterfix, 03e1746 night-shift held depot, bfd01d2 + bdc17cf finale standing/framing, f1622a3, then this release commit.
**What changed for players:** Aoi finisher + backpack; Masa depot rooms/life; takeover quest (Punks route streets, Nails' toll, Masa-first order); turned townsfolk / shopkeepers / customers; younger Sota portraits; stealth streets: Wagashi Row, 4 Masa streets, 5 Gōda streets, all on the shared ws.js engine (nobody in water, no cone without its guard, finale cast on open road and framed); Night Shift depot base (Nails' held depot in Nails' purple, break-room seats on open floor); Kitsune-no-Yu Steam Hours bath; Gōda fight tiers, teal medallion, debrief 2 -> Jin hook.
**Reproducible:** tools/rel6579/rebuild_rel6579.sh (f1622a3 index + nm-arc-int apply order + bump.py, cmp vs the release index). rel-6578's 19 release injectors re-run on f1622a3's index = no change (md5 identical), and ASSETS match origin/main for every main key (asset_sync not needed). Every ASSETS path and every new static ref exists in the tree; page load 0 console errors, 0 HTTP >=400.
**Checks on the release index:** Ch1+Ch2 play-through 26/26 at 4x (bike chase auto-1x), 0 page/console errors; full suite run on bdc17cf (same code, version strings only differ) - see /workspace/merge-ledger/MERGES.md STEP 4.
**Open issues:** night-shift t_c flaky at 4x (18/22; 1x 22/22); superseded harness checks takeover staged 50/55, MASA 15/20, nailsturned nt.py 37/47; Gōda finales show only Flip + Ryo (no endCrew configured); slow-phone perf check due AFTER release (iPhone 15).
**New rules:** in every stealth street people stand only where ws.js standable() allows (>=56 px from railings/edges, clear of blocks/props/banners/lamps/poles); run t_land_cones (Masa) + t_land_any (Waga/Gōda) after any street change; harness forced-finish shortcuts leave cones behind - check them before blaming the game.

### 2026-12-06 9:28 AM ET - executor - v6.5.79 PUBLISHED / LIVE as origin/main bbe3325
LIVE: YES. Pushed by the parent (e11ad41..bbe3325, fast-forward). Pages build `built` for bbe3325 at ~9:28 AM ET; cache-busted live index.html md5 7216c968c7c7af5bf047761d1d1ebbc2 = bbe3325's index.html. Live headless 390x844 boot: FFF_BUILD v6579, #ver v6.5.79, #title .vtag v6.5.79 (data-build span v6.5.79 in the served file), New Game + opening taps, 0 page errors, 0 console errors, 0 failed requests. Post-release slow-phone perf: see below / /workspace/nm-arc-int/rel6579/perf/.

### 2026-12-06 2:45 PM ET - executor - nm-arc-int step 5: ch2-xp merged (e4b0582), NOT published
Ch2 XP now mirrors Ch1 (tools/ch2xp/CH2_BALANCE_DRAFT.md v2): xpWin2 + XP3 (arc levels Masa 5, Gōda 6, Jin 7, Tetsu 8, Nails 9, Tower 9, Kagerō 10; XP/shown level only, HP keeps C2STAGE), boss/lieutenant first wins, 5,035 ceiling, bond retune 300-340 + Kagerō 650 (asked before c2Final), chain steps 40 XP, held-street caller Punks (c2Crews), garrison refill (c2Pop). Marked blocks `CH2XP v1` A+B in index.html.
**Checks:** full suite at 4x on e4b0582 clean apart from the known superseded checks; 4x load timeouts pass at 1x; 0 console errors. See /workspace/merge-ledger/MERGES.md STEP 5 and /workspace/ch2-balance/RESULT.md.
**New rules:** run tools/ch2xp/test_ch2xp.py after any Ch2 XP/bond/base change; new Ch2 bases set ctx.c2arc / ctx.c2lt, add the boss to XP3.BOSS, and call FFF_C2XP.refill(baseId) on exit if they don't use c2S().f for their men.
