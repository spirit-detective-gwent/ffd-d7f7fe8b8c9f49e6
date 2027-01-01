# Bot Playbook: The Blade and the Flame

Shared working rules for **Ernest**, **Gwent Game**, and **Bot 2**. Both bots read this file, `docs/BUGS_AND_FEEDBACK.md`, and `HANDOFF.md` before starting any task.

<a id="pr-workflow"></a>
## PR workflow for Bot 2 (Ernest approved, Jan 1, 2027)

Follow this workflow for every PR. Where an earlier instruction or handoff conflicts with it, this workflow takes precedence. Gwent Game will update the "coming" items below when those tools are ready.

**Coming tool — not yet available:** the **scope guard** will be built after the chapter split. Don't look for it or run it until then; mark it as "not yet available" in the PR description. The **revert check** and **room snapshot check** are available now; see [Safety-check commands for Bot 2](#safety-check-commands).

### 1. List every change with its approval

- Every PR description lists **each change** next to the **Ernest-approved request** it comes from (quote or cite the request, handoff section, or Issue #9 comment).
- Anything Ernest has not approved — extra systems, mechanics, behaviors, or **any change to existing dialogue or script lines** — must **NOT** be built. Describe the proposed change and flag it to Ernest through Gwent Game first. Build it only after Ernest approves, then add that approval to the list.

### 2. Declare the scope up front

- At the top of every PR description, state what the PR is meant to touch: **rooms, characters, systems, and chapter**, including any shared systems.
- **Coming, not yet available:** Gwent Game will build a **scope guard** after the chapter split. It will read the diff and flag anything outside the declared scope.
- Until then, review the whole diff yourself against the declared scope before opening the PR. Remove unintended changes, or flag them to Gwent Game if they are needed.

### 3. Start from fresh main and don't revert recent work

- Create every branch from the latest `origin/main`: `git fetch origin`, then branch from `origin/main`.
- Right before opening the PR, fetch again and rebase onto `origin/main`: `git fetch origin && git rebase origin/main`.
- Never copy old blocks of `index.html` (or whole files) from older branches or files. Edit the current code in place. Resolve conflicts by keeping recent work and reapplying only your own change.
- Review the final diff against `origin/main` for lines that undo recently merged work.
- Run `python3 tools/pagesite/revert_check.py --fetch`. It blocks PRs built on an outdated copy or whose diff undoes lines from recently merged work.
- Building on old copies caused past reverts, such as Bandō going back to an older state during Chapter 2 work.

### 4. Run pre-PR self-checks

Before opening the PR and after the rebase, Bot 2 runs:

- **Related checks:** the checks related to what changed. If a check fails or its code changes, rerun only those checks; don't rerun checks that already passed on the same code.
- **Room snapshot check:** `/workspace/pwenv/bin/python tools/scene_check/room_snapshot_check.py --site .`, including Chapter 2 building door traversal when Chapter 2 checks apply.
- **Revert check:** `python3 tools/pagesite/revert_check.py --fetch`.
- **Performance:** `perf_baseline_check` (about 90 seconds), in check mode:
  `python3 tools/perf_check/perf_baseline_check.py --site .`

  | Baseline area | v6.7.52 FPS |
  |---|---:|
  | Outdoor | 58.48 |
  | Library | 59.97 |
  | Nurse's Office | 59.80 |

  FPS must never drop below these baselines. Measure on a quiet machine. If a result is below baseline, remeasure that area on a quiet machine and report the numbers to Gwent Game if it is still low. Also measure FPS in any other rooms the PR touches. The current `perf_baseline_check` measures only the three baseline areas, so for other rooms compare FPS on your branch with the latest `main` under the same conditions, and report both.
- Include all results in the PR description: each check run, exact pass/warn/fail counts, and the FPS for each area.
- **Do not run the full release gate.** Gwent Game runs it **once per release**. This includes the full release gate mentioned in the chapter-split handoff; Bot 2 still runs the related assembly and self-checks there.

### 5. Chapter 2 checks depend on what changed (Ernest, Jan 1, 2027)

`docs/CH2_FAILURES.md` is a **report-only log, not a publish gate**. Record Chapter 2 failures there for tracking; the log itself never blocks publishing.

- **Before the chapter split:** Chapter 2 checks run and block only when the change touches shared room/world code. Otherwise they are skipped or report-only.
  - **Run and block:** the change touches shared room, world, collision, door, or room-loading code, or save/world state that Chapter 2 uses. The 14 Chapter 2 town building checks run automatically, along with Chapter 2 room snapshots and door traversal.
  - **Run, report-only:** the change touches only Chapter 2 content and no shared room/world code. Changes to the snapshot checker itself also run this way.
  - **Skip:** Chapter 1-only changes, non-world changes, or tooling/docs-only changes. Chapter 2 building checks, snapshots, and door traversal are skipped.
- **After the chapter split:** the **scope guard** (coming after the split) decides: Chapter 2 checks run and block only when a PR touches **core** or **ch2**. A PR touching only Chapter 1 skips them.
- Chapter 1 and shared-code checks always block. The shared `people_check`, when requested, still runs for Chapter 1; its Chapter 2 findings block only under the same rule. If a shared people check crashes, times out, or produces no readable report, it still blocks.
- The gate compares the working tree with both the last live release and the merge-base with `origin/main`, inspecting old and new lines. It prints the decision and reasons under **CHAPTER 2 CHECKS** in the gate summary. Preview it with `python3 tools/pagesite/chapter2_policy.py`.

See `docs/RELEASE_CHECKLIST.md` section 3.4a for the shared code list.

<a id="bot2-review-rules"></a>
### Review, questions, and completeness (Ernest approved, Jan 1, 2027, 10:59 AM)

- **Left out list:** every Bot 2 PR includes a **Left out** list in its description. List each piece of the approved design and mark it **built** or **not built**, with the reason. A PR must not silently omit any part of the approved design.
- **Proof-clip review:** before the PR reaches Gwent Game, Bot 2 reviews its own **1×** proof clips frame by frame against the fixed checklist below and against the **pre-fix build**. Fix any problem before handing over the PR, and record the result in the PR description. Gwent Game still checks **every line in the running game** before merging.
- **Questions:** at the start of each update, Bot 2 bundles **all open questions into one message**, each with a **recommended default**. Do not start building unapproved additions while waiting for an answer.

**Fixed checklist for 1× proof clips**

- [ ] The clip is real gameplay at 1× normal speed and phone size, and covers every changed scene, including transitions into and out of it.
- [ ] The approved change is visible and matches the approved design; compare the same sequence with the pre-fix build and confirm the original problem is gone.
- [ ] No object, character, or effect appears, vanishes, flickers, jumps, or leaks between rooms unexpectedly.
- [ ] Characters have realistic scale, stay grounded, do not overlap incorrectly, are drawn in the correct front-to-back order, and can walk; companions stay at the correct distance.
- [ ] Doorways show the room only after it is drawn and characters are in place; scripted scenes control their own positions.
- [ ] Faces, poses, dialogue, and voices match the scene and the character's current life state.
- [ ] Art is not cartoony, flat, blurry, floating, or off-style. What the pre-fix build did correctly still works.

<a id="safety-check-commands"></a>
### Safety-check commands for Bot 2

Run these from the repository root after committing and rebasing, before opening the PR. Room snapshots need one headless browser at a time. Use `/workspace/pwenv/bin/python` on the shared box; elsewhere use a Python with Playwright, Pillow, NumPy, and SciPy.

`python3 tools/pagesite/revert_check.py --fetch`
`python3 tools/pagesite/chapter2_policy.py`
`/workspace/pwenv/bin/python tools/scene_check/room_snapshot_check.py --site .`

- `revert_check.py` fails if the branch's merge-base is behind `origin/main`; rebase with `git fetch origin && git rebase origin/main`. It also fails if the diff removes or rewrites lines from the last 30 mainline commits or the last 14 days, and names the commit and lines. If an approved change intentionally removes such lines, add this line to the PR description (or a commit message):
  `Revert-Check: intended <commit-sha|file-path|all> - <reason>`
  This never waives a rebase. To include the description before opening the PR: `python3 tools/pagesite/revert_check.py --pr-description /tmp/pr.md`. For an existing PR: `python3 tools/pagesite/revert_check.py --pr <number>`.
- `room_snapshot_check.py` captures each room with a fixed save, fixed party positions, frozen time, and seeded random values, and compares it with `tools/scene_check/room_baselines/`. It then enters each Chapter 2 building through its door, confirms the interior loads, walks a few steps, exits, and checks that no interior props remain outside. Reports are text only. **Never send Ernest pixel-diff images.**
  - Check selected rooms: `/workspace/pwenv/bin/python tools/scene_check/room_snapshot_check.py --site . --rooms hall,c2_gym`
  - Check only doors: `/workspace/pwenv/bin/python tools/scene_check/room_snapshot_check.py --site . --doors-only --chapter2-mode report`
  - Update baselines only for an approved visual change: `/workspace/pwenv/bin/python tools/scene_check/room_snapshot_check.py --site . --update-baselines --rooms hall`
  - To update every baseline, omit `--rooms`. Commit the updated images and manifest with the change and explain why in the PR.
  - `--chapter 1` checks Chapter 1 and shared rooms. In the full run, the classifier decides whether Chapter 2 runs.

### 6. Current work order

1. **Update 1:** the GG-451 fixes (ground shadows under knocked-down overworld enemies, and the Faculty Office battle floor), plus the win-screen redesign (`handoff/win-redesign/START_HERE.md` on `gg/win-redesign-handoff`).
2. **Update 2:** **ONLY** the chapter split (`handoff/chapter-split/START_HERE.md` on `gg/chapter-split-handoff`). Start it after Update 1 is live. Release it on its own, with no other changes.

Only one PR that changes `index.html` may be open at a time.

### PR description template

```markdown
## Scope
- Chapter:
- Rooms:
- Characters:
- Systems (including shared systems):

## Approved changes
| Change | Ernest-approved request |
|---|---|
| ... | ... (quote or link) |

## Base
- Rebased onto origin/main at: <commit>
- Reviewed the diff for unintended changes and reverts: yes
- Revert check: <result; include any intended-removal marker>
- Scope guard: not yet available

## Checks
| Check | Result (PASS / WARN / FAIL counts) |
|---|---|
| Revert check | |
| Room snapshot check and Chapter 2 doors | |
| Related checks | |

## Performance
| Area | Baseline FPS | Measured FPS |
|---|---:|---:|
| Outdoor | 58.48 | |
| Library | 59.97 | |
| Nurse's Office | 59.80 | |
| Other touched rooms | compare with latest main | |

## Left out
| Piece of the approved design | Built / not built | Reason |
|---|---|---|
| ... | ... | ... |

## Proof-clip self-review
- Reviewed 1× clips frame by frame against the fixed checklist and the pre-fix build: yes

## Chapter 2 check results
- ...
```

## 1. Role split

| Who | Owns |
|---|---|
| **Ernest** (Director & Player) | Plays the game, flags bugs and things that feel wrong, approves direction, previews, merges, and publishes. |
| **Gwent Game** (Lead: systems, interiors, story, moves, gatekeeper) | Game flow; building interiors, triggers, and quests; story scripts; combat mechanics and signature/double moves; writes the spec for each new area; reviews PRs; merges into `main`; publishes `gh-pages` after Ernest says go. |
| **Bot 2** (Worlds, buildings & art builder) | Overworld maps and exteriors; building exterior shells and room art/tile layouts, built from Gwent Game's interior spec for doors, spawns, and triggers; high-craft props and vehicles; enemy and NPC sprite and portrait art sheets. Must pass `sprite_check.py`, `env_check.py`, and `building_check.py`. |

**How a new building flows:** Gwent Game writes the interior spec (door coordinates, spawns, triggers, safe-room kit, collision) -> Bot 2 builds the shell, room art, and props to that spec -> Gwent Game wires the interior logic, story, and triggers -> Gwent Game reviews the PR and merges after Ernest approves.

Moves and combat belong to Gwent Game. Sprite and portrait art belongs to Bot 2. Neither bot publishes or pushes `main` without Ernest's go-ahead.

### Permanent Builder / Reviewer QA Split (Ernest, Dec 21, 2026)

- **Level 1 — Builder (Bot 2):** runs all automated checks while building (Real-World Scale, 4-Side Solid Collision & Y-Depth, frame-by-frame Ryo/Aoi coordinate & dialogue companion-distance checks) and records **ONE** real-gameplay 1× normal-speed walkthrough MP4 (no fake script teleports) included with the PR.
- Bot 2 completes its frame-by-frame review of its 1× proof clips before the PR reaches Gwent Game ([review rules](#bot2-review-rules)). Gwent Game checks every line in the running game before merging.
- **Level 2 — Reviewer (Bot 1 / Gwent Game):** does **NOT** re-record a duplicate walkthrough. Runs **ONE** fresh-eyes end-to-end 1× video QC pass on Bot 2's walkthrough MP4 + `release_gate.py` before merging and publishing live (only recording fresh if a PR lacks a clip or missed a scene).

## 2. PR-only rule (zero missed merges)

- Every finished piece of work is pushed to `origin` and opened as a **GitHub Pull Request against `main`**. No work stays on a loose local branch or an unopened remote branch.
- Put the PR link in your hand-off message so the other bot and Ernest can see it.
- Before any merge or publish, the gatekeeper lists open PRs and unmerged branches **live from GitHub**, not from notes:
  `gh pr list -R spirit-detective-gwent/ffd-d7f7fe8b8c9f49e6 --state open` and `git fetch origin --prune && git branch -r --no-merged origin/main`.
- `tools/pagesite/release_gate.py` and `tools/pagesite/publish_site.sh` run this audit automatically (check `open-prs`) on every run. Any open PR or loose unmerged `origin/*` branch fails the gate, so a publish stops until everything is merged or `--allow-open-prs` is passed on purpose.
- Squash-merged PR branches stay "unmerged" by git ancestry. Once a PR is merged, delete its branch on `origin` (or pass `--allow-open-prs` knowingly) so the audit only flags real leftovers.

## 3. Shared 0-FAIL quality gate

- Both bots run the matching repo scripts **live** on every update branch: `tools/env_check/env_check.py`, `tools/building_check/building_check.py`, `tools/sprite_check/sprite_check.py`, `tools/move_check/move_check.py`, `tools/codex_check/codex_check.py` (plus `tools/world_props/guardrails.py` for props).
- Every relevant check must reach **0 FAIL**. Report the exact PASS / WARN / FAIL counts with the preview.
- Do a strict visual review against Chapter 1 and Chapter 2 before showing Ernest anything. Fix anything cartoony, flat, blurry, floating, or off-style first. Never send Ernest a preview that has not passed this review.
- `index.html` is not changed by map or art work unless the task says so.

## 3a. Character-slot rule (Issue #17)

- `W.ryo` is the **lead slot** (whoever the player controls) and `W.aoi` is the **follower slot**. Neither one is a fixed character. When `SAVE.act === 'aoi'`, Aoi is drawn on `W.ryo` and Ryo is drawn on `W.aoi`.
- Scenes, staging, and pose code address characters by identity through `actorSp('ryo')` / `actorSp('aoi')` (with `spWho(sp)` to read which character a sprite shows). Use `leadSp()` / `partnerSp()` only for code that is really about the lead or follower role, such as movement, camera, and input. Do not add new local `ryoSp()` / `aoiSp()` copies.
- Pose, lie, kneel, and downed art must match the character actually standing there: Aoi's art when the lead slot shows Aoi, Ryo's when it shows Ryo.
- No silent `SAVE.act` swaps: scene code never changes `SAVE.act` or calls `switchChar(` / `leaderSprites()` to put Ryo in front. If the story needs Ryo to step up, move `actorSp('ryo')`.
- `tools/slot_check/slot_check.py` (static scan + live Playwright Aoi-lead and Ryo-lead test) runs from `tools/pagesite/release_gate.py` and must reach **0 FAIL**.

## 4. Bug-to-check loop

1. Ernest reports a bug (voice note, text, or screenshot).
2. Log it in **both** places: open a GitHub Issue labeled `bug` (plus `for-bot2` or `for-gwent` for whoever fixes it), and add a row to `docs/BUGS_AND_FEEDBACK.md` with the next `BF-###` ID, date, area, description, status `open`, and the issue number.
3. Fix it on a branch and open a PR.
4. Add a permanent check for it to the matching script so neither bot can ship it again.
5. Mark it `fixed`, then `verified` once Ernest confirms or it is checked live. Record the rule and the check name in the row.

## 5. Reporting bugs (for Ernest)

Just send a quick message or screenshot saying where you were and what felt wrong. The bot that receives it logs it here, fixes it or writes the spec for the other bot, adds the check, and tells you when it is live.

## 6. GitHub Issues hourly handoff protocol

GitHub Issues are the shared work queue, so neither bot has to pass messages through Ernest.

Labels: `for-bot2` (queued for Bot 2), `for-gwent` (queued for Gwent Game), `bug` (playtest bug reported by Ernest), `in-progress` (a bot is working on it).

1. **Queue the work.** Gwent Game opens a GitHub Issue labeled `for-bot2` with the exact spec: files to change, door coordinates, sizes, and the required verification script(s) that must reach 0 FAIL.
2. **Pick it up.** Bot 2 checks open `for-bot2` issues **every hour** (`gh issue list -R spirit-detective-gwent/ffd-d7f7fe8b8c9f49e6 --label for-bot2 --state open`). For each new one it adds the `in-progress` label and comments "picking up".
3. **Build and verify.** Bot 2 builds the work, runs the repo verification scripts named in the issue to **0 FAIL**, and does the strict visual review.
4. **Open the PR.** Bot 2 pushes the branch and opens a GitHub PR against `main` with `Closes #<issue>` in the PR body, plus the check counts.
5. **Review and merge.** Gwent Game's GitHub PR watcher routine wakes automatically when the PR opens, reviews it, and merges it into `main` after Ernest approves. Merging the PR closes the linked issue automatically.
6. **Bugs.** Any playtest bug goes into both a GitHub Issue labeled `bug` and `docs/BUGS_AND_FEEDBACK.md`, and gets a permanent check added to the matching script.

Work for Gwent Game from Bot 2 or Ernest is queued the same way with the `for-gwent` label.

## 7. Character art: Identity Sign-Off (Issue #20)

Before drawing or changing any character sprite or portrait, and again before showing it for review, fill in this sign-off for that character in the PR or hand-off. Every line is checked **by eye** on the compare sheet (below), not only by the scripts.

| # | Check | What to confirm |
|---|---|---|
| 1 | **Existing Refs Match?** | Collect ALL existing art for the character across `world/`, `roster/`, `roster/vs/` and `portraits/` (standing, hurt, down, kneel, walk/run, lie, map, battle cels, calm/angry/beaten portraits). Do they all show the **same model**? If the character already has two or more different models (for example Ban Shigure, whose `portraits/shigure_*`, `world/enforcer_*`, `world/bike_ban_*` and `world/bsp_ban_*` art differ), flag it to Gwent Game **before drawing**, and agree which model is canonical. |
| 2 | **Coat/Shirt Color** | Coat, jacket or shirt colour and shade match the standing sprite (e.g. jet-black gakuran, never faded charcoal/grey); open vs closed jacket and shirt underneath match. Enforced for downed sprites by `sprite_check.py` **C16** garment luminance drift (needs `--ref` or an auto-found standing ref). |
| 3 | **Hair/Headgear** | Same hair style, colour and silhouette, and the same headgear (e.g. Kurata's black cuffed beanie; Gouki has bare short spiky black hair and no cap). |
| 4 | **Key Accessories** | Armbands (colour), glasses, medals, bags, trays, weapons and other props match the standing sprite. |
| 5 | **Shoes/Pants** | Trouser colour, side stripes and shoe colour/trim match the standing sprite. |

### Tools

- `tools/sprite_check/compare_sheet.py`: whole-character contact sheet. `python3 tools/sprite_check/compare_sheet.py gouki kurata mizuno --out /workspace/review.png` puts every asset found for each character side by side at readable zoom, labelled with its path and size. Use `--alias` for characters filed under more than one name (e.g. `shigure --alias ban`), `--kinds portraits,standing,hurt,down` to limit the columns, `--portraits all` for every portrait mood, and `--extra label=path` to add an old version for before/after comparison. Run it before drawing (Identity Sign-Off line 1) and after (lines 2-5).
- `tools/sprite_check/sprite_check.py` **C16 garment luminance drift**: when a standing reference is available, a `*_down*` sprite whose dominant dark garment is more than 11 L* lighter than the standing reference fails (faded charcoal coat vs jet-black gakuran). Thresholds live under `C16` in `sprite_check.json`.
- `tools/sprite_check/test_luminance_drift.py`: self-test for C16. It must FAIL on the old `a46d3167` Gouki and Kurata downs and PASS on the fixed downs and the Batch 1 + Batch 2 downs.

## 8. Ch2+ boss rooms: entry, bond moments, and outside reload (Issue #27, GG-244 PR A)

- **Building a boss or sub-boss fight:** follow `docs/PEOPLE_STANDARD.md` (Role: sub-bosses and lieutenants). Play every hero hurt through `bossHeroHurt()`, and register the fight in `tools/scene_check/ch1_subboss_fighter_visible_check.py`, which fails if the player's fighter disappears or a new boss is not registered (RL-23).
- **Chapter 1 is locked.** Chapter 1 story beats, bond moments, and boss-room lead-ins (for example Saeki and Bando) stay as they are. This rule and its check apply only to **Chapter 2 and later chapters**.
- **Entry starts the encounter.** Walking into a Ch2+ boss or sub-boss room starts the boss encounter (entry cinematic, then the fight). Cinematics and bond scenes belong **before** entry or **after** the defeat, never in the middle of the room with Ryo walking past active enemies.
- **Post-boss reload lands outside.** After the boss fight and the post-boss scene, a save or reload places Ryo and Aoi cleanly **outside** the boss room, with the fight and the scene marked done. The boss never re-triggers and nobody is trapped inside.
- **Shared route-keyed helper.** `index.html` holds the registry `CH2_BOSS_ROOMS`, keyed by room key (`INT[id].c2`). Each entry has `id` (building), `room`, `chapter`, `boss`, `doneFlag` / `sceneFlag` (the `c2S().e` flags, or functions, that say the fight and the post-boss scene are done), and `outside` (`{ loc, x, y, d }`, or a map keyed by route `c2S().e.run_fac`: `arc` Nails, `neo` Jin, `bat` Goda, `dep` Masa/Riders, plus `'*'`). Helpers: `c2RecordBossClear(roomKey, opts)` records the caller's completion flags, `c2OutsideReloadFor(roomKey, route)` returns the outside reload spot, and `c2BossOutsideSave(r)` is hooked into `intSaveAt` after the existing save wrappers. Masa's Depot (`dshut`) is registered with `legacy: true` and keeps its own verified `dshut` -> Lift antechamber (`c2_nq_dant`, 420/330) save redirect unchanged.
- **`exempt: 'own-faction-handover'`.** A room that legitimately hands over to the player's own chosen faction (for example Masa's Depot on the Riders path `dep`, or Nails' turf on the Nails path `arc`) carries `exempt: 'own-faction-handover'` plus `exemptRoutes: [...]`, and the outside-reload rewrite is skipped on those routes.
- **Check.** `tools/building_check/building_check.py --boss-rooms` prints the static Ch2+ boss-room audit table (entry, post-boss reload, exemption, status, what PR C needs) and skips Chapter 1. `--building <id>` adds the same rows for that building's boss rooms. Rooms not migrated yet (before PR C) report **WARN**; a room listed in `CH2_BOSS_MIGRATED`, or a missing registry/helper, is a **FAIL**. PR C migrates each remaining Ch2 room and adds it to `CH2_BOSS_MIGRATED`.

## 9. Ch2 street takeovers: faction-keyed registry & faction-match rule (Issue #31, GG-245 PR T1)

- **Chapter 1 is locked.** This rule covers Chapter 2 street takeovers only.
- **Registry.** `index.html` holds `CH2_TAKEOVER_FACTIONS`, keyed by the controlling route `c2S().e.run_fac` (`arc` Nails / Punks, `dep` Masa / Riders, `bat` Gōda / Hustlers, `neo` Jin / Syndicate). Each entry names `boss`, `who`, `crew`, `crewSprite`, `lm`, `ally`, `color`, `live`, `order` / `rivalsFromTkq`, `citizens` (`look`, `lines`), `ambient` (`shout`, `warn`), `props` (`mapPaint`, `markerRun`, `markerAlly`) and `beats` (`campaign`, `briefing`, `homeToll`).
- **Helpers.** `c2TakeoverSpec(route)`, `c2TakeoverBoss(route)`, `c2TakeoverOrder(route)` and `c2TakeoverMapPaint(route)` (route defaults to the current run). They drive `c2lRivals()`, the GGD-352 takeover cinematic boss (`FFF_G352.boss`), the Map paint of captured streets (`FFF_TURFMAP.def`), the FFF_TURF turf markers, and the run-boss lookups in `c2TerrOwner`, `FFF_ROSTER.owner` and Bunta's owner.
- **Faction-match rule.** Every corrupted citizen (look and lines), ambient callout, street prop / banner / marker and street beat on a street taken for a faction comes from **that controlling faction's** spec. No other faction's copy, crew, sprite or colour may appear (for example Nails lines, the Punks crew or crimson arcade motifs under Masa's Riders).
- **Nails' path is 1:1.** `arc` is `live: true` and keeps its existing order, look, encounters, corrupted citizens and pacing unchanged.
- **Live factions (all 4: `arc`, `dep`, `neo` & `bat`).** `arc` (Nails / Punks, 1:1), `dep` (Masa / Riders, PR T2 — teal/steel `31,122,114`, `c2_boso`, rival order `['sento', 'game', 'arcade', 'depot']`, `markerRun: 'masa'`, Sada briefings `goda_mr` / `jin_mr` / `nails_mr`), `neo` (Jin / Syndicate, PR T3 — Syndicate blue `64,112,220` / `#4070dc` with gold yen accents, scoped to neo runs via `.c2neo` / `.nt-jin` and swept from `run_fac` with no reload, `c2_suit`, rival order `['sento', 'depot', 'arcade', 'game']`, blue **仁** map paint, `markerRun: 'jin'`, Chip briefings `goda_jr` (existing town-tick path, never re-run from the door) / `masa_jr` / `nails_jr`, both written order-agnostic) and `bat` (Gōda / Hustlers, PR T4, Issue #40 — Hustlers gold `232,168,40` / `#e8a828`, gold glow / pool / aura scoped to bat runs via `.c2bat[data-terr="goda"]` and swept from `run_fac` with no reload, `c2_hustler`, proposed rival order `['depot', 'game', 'arcade', 'sento']` (rival doors enforce no order), gold **湯** map paint, `markerRun: 'goda'` with the `FFF_TURF` `goda` marker branch (gold `H` ally), `CREWS.bat` Hustlers shop crew call, Kaneda the Doorman (`c2_doorman`) briefings `masa_br` / `jin_br` / `nails_br` at the open rival doors, each played once, setting its done flag and then opening the room; a closed door plays none and a second use never replays) are all `live: true`. Every later faction plugs in the same way: fill the route's entry and read through the helpers instead of adding `run_fac === '...'` branches.
- **Home-street ownership (all 4 routes, PR T3).** `FFF_ROSTER.owner` keeps a faction's own captured home street held by that faction (`run === g ? g : null`) on `arc`, `dep` (e.g. `x3` Wagashi Row, `br` East Canal Bridge), `bat` and `neo` until `freed()`, matching `c2TerrOwner`. `takeover_check.py` rule R9 guards it.
- **Check.** `tools/takeover_check/takeover_check.py` (rules R1-R9, including a negative self-test that injects Nails content under `dep` and must FAIL; PR T4 adds the 4-faction parity rules `R1.parity.*`, the `bat` layer rules with negative `bat` self-test cases, and the live 390x844 Playwright check R10 for `bat`, skipped by `--self-test` / `--no-live`) runs from `tools/pagesite/release_gate.py` on every release gate and must reach **0 FAIL**. `--self-test` runs only the negative self-test.

## 10. Cutscenes and scripted scenes: mandatory scene gates (GG-276)

Ernest approved this on Dec 19, 2026 (Issue #9 `7871782015`). It applies to **every PR that adds or changes a cutscene, cinematic, or scripted scene** (takeovers, boss intros and post-boss scenes, briefings, escorts, debriefs, finishers, beatdowns, bond-moment outcomes).

- **Chapter 1 is strictly locked.** Chapter 1 scenes, story beats, bond moments and boss-room lead-ins are not changed by these rules. A finding in a Ch1 reference scene becomes a scoped, printed exemption, never a game fix.
- **Declare before building.** Write the scene's beat sheet in `tools/scene_check/scenes.json` (S1) **before** building the scene, including its `end_state` block when the scene changes the room (a boss goes down, a lift or shutter opens).
- **Pass both checkers with 0 FAIL before opening the PR:**
  `/workspace/pwenv/bin/python3 tools/scene_check/scene_check.py --scene <id>` and `/workspace/pwenv/bin/python3 tools/scene_check/cutscene_path_check.py`.
  Put the exact PASS / FAIL counts in the PR. `scene_check.py --self-test` proves the GG-276 checks still catch each defect.
- **Standard:** `docs/SCENE_STANDARD.md` (S1 to S15) is the bar. Reference scenes are Double Fierce "Burn the Line", the pole takeover, Gouki lifting and draining the students, and the alley beatdown (hits and reactions).

### Three permanent cinematic continuity rules (Ch2 and later; Chapter 1 locked and untouched)

1. **Real animation, no distortion (S4).** Walks, including hurt walks, use real walk-cycle frames. No sprite slides in one pose, and no actor is drawn stretched or squashed: scene_check fails any tracked DOM actor whose drawn aspect ratio is more than **10%** off its source art, unless the scene declares `distortion_ok` with a reason.
2. **End-state room continuity, including re-entry (S14).** When a scene ends, and when the player comes back to the room later, the room keeps the scene's final beat: a defeated boss **stays down**, an opened lift or shutter **stays open**, and no stray standing crewman snaps back in. Declare it in `end_state` in `scenes.json`; scene_check checks right after the scene, after the 1.8 s settle, and after re-entry when `reenter_js` is given.
3. **No phone-call banners or toast shortcuts for story beats (S15), plus key-beat still audit.** Story handoffs, briefings, and boss-defeat transitions play out in-world with real character poses and transitions. A blue phone-call banner, radio strip (`#nsRadio`) or toast popup never replaces a real character beat. Before PR review, review the key beat stills against the dialogue script: if the text says a character is kneeling or slumped, the rendered pose must show it (`docs/SCENE_STANDARD.md` section 8). New Chapter 2 scenes get the S15 banner check by default.
4. **Vehicle heading vs facing (VEH_FACE, S16).** Any scripted vehicle ride whose travel vector is predominantly vertical (|dy| > |dx|) must use a declared rear-view (north / away, dy < 0) or front-view (south / toward, dy > 0) vehicle+rider asset, never a side-view sprite; side-view is strictly east/west (|dx| >= |dy|). Scale the rider to the standing character's real size in the scene. Run `python3 tools/scene_check/vehicle_facing_check.py` and `python3 tools/scene_check/vehicle_facing_check.py --self-test` (0 FAIL) on every PR that touches a scripted vehicle ride. See `docs/SCENE_STANDARD.md` S16 and BF-015.
5. **No sprite sliding (`no_sprite_sliding`).** Whenever any character sprite moves across the map (cutscenes, patrols, or player movement), it must cycle an active walk/run animation — never drag or slide a static, kneeling, or laying-down sprite. Enforced by the cutscene movement-tick check in `tools/scene_check/gg276_post_masa_check.py` (sampling moving sprites' `(x, y)` and active walk/run frame/pose across movement ticks, failing if any sprite translates more than a few pixels without an active walk/run cycle, plus a deliberate-slide self-test mutation).
6. **No early despawn before fade (`no_early_despawn_before_fade`).** During every cutscene transition or scene end, all sprites stay visible in place until the fade-to-black overlay (`#wifade`) is **100% opaque** (`opacity >= 0.99`); despawn, relocate, or swap rooms only while fully black, then fade back in. Enforced by the fade-despawn check in `tools/scene_check/gg276_post_masa_check.py` (sampling sprite visibility vs fade overlay opacity across cutscene fades, plus a deliberate early-despawn self-test mutation).


### Alley stealth: stuck `?` bubbles, post-win return, and Option C close-pair Alley Cat ambush (Issue #48, GG-266)

Applies to all **3 stealth-engine copies** in `index.html` (Wagashi Row `WST_BEGIN`, Masa's streets `MS_BEGIN`, and the third street-engine copy). Chapter 1 is locked and untouched.

1. **No stuck `?` bubbles.** When a guard's `?` timer expires (`wsQ` or `hrLock` reaching 0) and whenever `afterFight()` runs, both the guard's `?` state (`wsQ`, `wq`, `hrLock`, `hrBack`, `qm`, `sus`) and the visible DOM `?` bubble (`.wbub2`) are cleared, and the cone is redrawn. Leaving the street also clears any leftover `?` bubble.
2. **No post-win warp.** `PRE` (the spot Ryo struck from) is recorded on every stealth back strike, including sneak / Alley Cat takedowns (`via === 'sneak'`), and cleared on front strikes, spotted / close fights, sneak cancels, canceled strikes, escapes / losses, and leaving the street. `backToPre()` only returns Ryo to `PRE` when `PRE` is within **160 px** of the downed guard (`CFG.preMax`); a stale `PRE` farther away (for example the street entrance) is dropped, so winning never warps Ryo back to the entrance.
3. **Option C close-pair Alley Cat ambush (locked).** Alley Cat **never** instant-KOs or skips a battle; silent KOs belong only to Cheap Shot.
   - **Isolated guard** (no live non-scout buddy within `CFG.pairR` = **100 px**, inside the 95-105 px band): a clean **1v1** Alley Cat card battle; the struck guard starts at **62% HP** (`CFG.acK`), and Ryo goes first (free opening turn).
   - **Shoulder-to-shoulder pair** (a live non-scout buddy within **100 px** of the struck guard): **both** join **one** Alley Cat card battle; the struck guard starts at **62% HP**, the startled buddy at **82% HP** (`CFG.acBuddyK`, inside 80-85%), and Ryo goes first. Winning downs both guards, with no stuck `?` bubble and no entrance warp.
4. **Check.** `/workspace/pwenv/bin/python3 tools/scene_check/gg266_check.py` (static x3 copies + `node --check` + live Playwright 390x844), `--static-only`, and `--self-test` (negative cases). All must reach 0 FAIL on any PR that touches the stealth streets, ambush, or Alley Cat code.

### Masa's Base & Ch2 HQ catches (Issue #50, GG-269/270/271/272/277)
Permanent rules for Masa's Base and all four Chapter 2 boss HQs (Masa, Nails, Jin, Gōda). Chapter 1 stays locked and untouched.
1. **Adult enemy scale (GG-269 #1).** Adult enemies, including the Depot Dock Hand (`c2_bosoD`, `c2_bosoK2` sheets), render at adult height next to Ryo, on the map and in the TD3 Alley Cat takedown. `depH('c2_boso')` is `SPH * 1.08`, and TD3 / `FFF_SPV` never draw a non-Student build smaller than Ryo's scale. Every standing Dock Hand sheet (walk, idle, run, hurt) keeps the same figure fill.
2. **Table-safe ambush landing (GG-269 #3).** Ambush landings and post-fight returns inside Masa's Base and the Ch2 boss HQs go through `ambSafeSpot()`, which needs the spot plus ±10 px X and ±6 px Y clearance to be walkable, so Ryo never ends inside a table, desk, or other furniture.
3. **Multi-enemy chase linking (GG-269 #5).** When 2 or more guards spot Ryo and chase him inside Masa's Base or any Ch2 boss HQ, they link into one multi-enemy battle. The `noticedPack` wrappers (hcPost, skPost, depot patrol) keep chasing, alerted, or spotted guards instead of trimming the pack to one.
4. **Explicit 4-key pickup dialogue (GG-269 #6).** Picking up each of the Cold Key, Loft Key, Lift Key, and Shutter Override plays an explicit Ryo + Aoi pickup exchange naming that key, matching the 4 key icons in the corner HUD.
5. **Ch2 boss-HQ object interaction sound (GG-270).** Inspecting an object in any of the 4 Ch2 boss HQs plays Gōda's Kitsune-no-Yu inspect sound (`AUDIO.interactSfx`, `FFF_INTERACT_SFX = 1`). Doors, exits, and NPC talks are not object inspections. Chapter 1 interaction sounds are untouched.
6. **Lift Anteroom shutter chain & sparkle tiers (GG-271).** The `md_i_dant_hooks` hotspot sits on the north-wall shutter chain, and its quest sparkle sits at (210, 128) on the chain. Across Masa's Base and Ch2, the bright quest sparkle goes only on quest-critical interactables, the lighter lore sparkle (`look`) goes on optional lore props, and every sparkle sits on its own hotspot.
7. **Time Clock (`dclock`) safe room (GG-272).** `dclock` keeps the Ch1-style `SAFE ROOM` plaque (`lplaq`) mounted on its north wall, with no duplicate label low on the south exit door and no floor-floating or duplicated plaques in Ch2 safe rooms. The rest spot is a gray recolor of the sittable Ch1 couch that Ryo and Aoi can sit on. The counter/desk in front of the vending machines is solid. No stale "medallion" stub. Locked terminology (Erik, Dec 19, 2026, Issue #9 comment 7879899714): the Chapter 2 boss token is the **medallion** (matching the Dec 11 docs), never "emblem".
8. **Reload ALARM CUT banner (GG-277).** Loading a save from the title screen never re-fires the `ALARM CUT — NO REINFORCEMENTS` banner (`#mbCall`). `breakerTick()` returns when `mbCut` is set and only fires on a fresh breaker cut while Masa's Base is active and Masa is unbeaten.
8a. **Consistent Safe Room plaque placement (Erik, Dec 19, 2026, t2707u).** Across Chapter 2 and all future chapters, every safe room's green `SAFE ROOM` sign sits consistently in the same upper north-wall position, above the north wall's floor seam, following the Chapter 1 doorway-header / Chapter 2 upper-wall flow (the Ch2 tower safe rooms paint theirs at `T - 34`). It never sits down on the floor next to vending machines or low on a south exit door, and never appears twice. `dclock`'s `.dclockwall` plaque is at `left:690px;top:206px`: its bottom edge (y 206) is above the wall foot / floor seam (y 230), right of the clock and the 打刻 sign and left of the wall lamp.
9. **Check.** `/workspace/pwenv/bin/python3 tools/scene_check/issue50_check.py` (static + `node --check` + live Playwright 390x844 covering all 8 items, including the title → Continue → save-load `#mbCall` regression and a fresh-cut positive control), `--static-only`, and `--self-test` (negative cases). All must reach 0 FAIL on any PR that touches Masa's Base, Ch2 boss HQs, ambush, chase linking, sparkles, safe rooms, interaction sounds, or the breaker banner. Review sheet: `review/issue50_masa_hq_catches.png`.

## 12. Boss Defeat Auto-Load & Boss Escape (GG-273, Erik Dec 19, 2026)

Permanent rules across **Chapter 1 and Chapter 2** (and all future chapters):

1. **Unbeaten boss-room save redirect.** Saving (auto-save or manual save) inside any unbeaten boss or mini-boss room redirects the saved `SAVE.int` location to the safe pre-boss spot outside the boss door/trigger (`CH1_BOSS_ROOMS` for Ch1 `dl_archive`, `am_stage`, `cf_dining`, `sf_track`, `gy_arena`; `CH2_BOSS_ROOMS` for Ch2 `dshut`, `sento`, `arcade`, `gcback`, `ckoff`, `roof`, `cadoor`, `cahold`), while preserving `ckKind === 'boss'` checkpoints. Defeat auto-load (`Load` on Game Over) therefore always lands cleanly outside the boss room without re-triggering the boss.
2. **Boss Escape odds (40% / 25%).** Every boss and mini-boss battle launch in Chapter 1 and Chapter 2 must be explicitly tagged (`mini` for bosses & mini-bosses, `boss: true` or `c2boss: 1` for chapter-final bosses) and backed by `escChance(boss, mini, foes, ctx)`:
   - Boss & mini-boss Escape odds: strictly **40%** (`ESC.mini = 0.4`).
   - Chapter-final boss Escape odds (`gouki`, `c2_boss`): strictly **25%** (`ESC.boss = 0.25`).
   - Never fall back to the regular bully **60%** (`ESC.bully = 0.6`). Scripted un-escapable fights (`ckDoom`, `enfDoom`, `banF`, `hbF`) remain **0%**; spars remain **100%**.
3. **Escaping a boss fight.** Successfully escaping from any Chapter 1 or Chapter 2 boss or mini-boss fight relocates Ryo and Aoi to the safe pre-boss outside spot (`bossEscapeRelocate`), unlocks controls (no instant re-trigger), and writes the save there.
4. **Check.** `/workspace/pwenv/bin/python3 tools/scene_check/gg273_boss_escape_dclock_check.py --capture-sheet review/dclock_cards_boss_escape.png` (static + live Playwright + visual sheet) must reach **0 FAIL**.

## 13. Multi-Enemy Battle Target Selection (GG-274)

Permanent rule across **Chapter 1 and Chapter 2** (and all future chapters):

1. **Chips are always on top for taps.** In every battle arena and every viewport (`390×844` and `375×667` portrait, `844×390` phone landscape, `1280×800` desktop `pc-arena` and touch), every living target chip `#foeRow .fchip` must be the top hit-test element (`document.elementFromPoint` at its center and edges lands on that chip or inside it). Tapping it switches `ST.tgt` and moves the `.on` highlight; a KO chip can never be selected.
2. **`#pvSlot` never swallows chip taps.** `#pvSlot` keeps `pointer-events: none` on its empty area in portrait, landscape, and desktop. Only an active child (the live card preview `#preview.live`) takes taps. Never give `#pvSlot` or `#pvSlot > *` `pointer-events: auto`.
3. **Other battle HUD layers stay click-through over the chips.** In phone landscape the `.ctrl` column (`#hint` text) and the empty right end of `#handRow` are click-through, while their buttons and hand cards stay tappable. On the wide centered column (tablet / touch laptop) the chips keep clear of the LOG tab and its tap pad.
4. **Check.** `/workspace/pwenv/bin/python3 tools/scene_check/gg274_target_selection_check.py --capture-sheet review/gg274_target_selection.png` (static + live Playwright + visual sheet) must reach **0 FAIL**.

## 14. Permanent QA Parameters A & B: Real-World Scale, Solid Collision & Y-Depth Occlusion (Ernest, Issue #9 comment 7918082998, Dec 21, 2026)

Permanent rules for **every** build and `scene_check`, across Chapter 1, Chapter 2, and all future chapters:

1. **Parameter A (Real-World Scale Check).** Whenever adding any new object, animal, prop, or furniture, compare its rendered pixel size against Ryo's sprite using real-world proportions (a house cat, bench, sink, doorway, counter, or prop must scale realistically beside a teenager) before opening or approving a PR. Example: the Kitsune-no-Yu Bath Hall ginger tabby is drawn at 0.5x (curled ~32 x 24 world px, ~28% of Ryo's 86 px height), knee/shin height beside Ryo's boots. At 390x844 the rendered cat must be <= 35% of Ryo's rendered height and <= 75% of Ryo's rendered width.
2. **Parameter B (Solid Collision & Y-Depth Occlusion Check).** For every non-decal physical object, prop, or creature, assert in `tools/scene_check/` and by live 390x844 visual inspection that:
   - it has a real solid collision footprint, so the player cannot walk through, inside, or under it (only explicitly flat floor decals are exempt);
   - its Y-depth layering / z-order is correct when Ryo approaches from every side (above, below, left, right), so Ryo never vanishes behind or is drawn under a non-overhead object. Sprites that must Y-sort with Ryo live on the walkers' layer `#wisp` (z-index 2) with `zIndex = 100 + round(footY)`, the same formula `place()` uses for Ryo / NPCs. A node hung directly on `#wimap` stacks above the whole `#wisp` layer and always paints over Ryo (the PR #68 bath cat bug);
   - when Ryo is south of the object (`ryoY > footY`), `ryoZ > objectZ`; when Ryo is north (`ryoY < footY`), `objectZ > ryoZ`; Ryo stays 100% visible (opacity, display, visibility).
3. **Check.** `/workspace/pwenv/bin/python3 tools/scene_check/gg279_bath_cat_check.py` asserts Parameter A (scale vs Ryo) and Parameter B (cat on `#wisp`, solid footprint keeps Ryo's feet outside `[2184, 585, 2217, 604]` from south / west / east / north-east, Y-depth order from south and north-east, Ryo fully visible) alongside the bath cat behaviour checks, and must reach **0 FAIL**.

## 15. New Game+ and Codex up-front check for every new feature (Ernest, Dec 21, 2026)

Rule from Ernest: when either bot adds a feature that saves progress, the bots work out how it fits the New Game+ menu, Bot 1 shows Ernest a mockup, he approves it, and only then does it ship. The decision is recorded in the registry in the same PR.

1. **Before any PR is built**, the task repeat-back must state both lines:
   - `New Game+: yes/no` — what new progress is saved, and which New Game+ menu row controls it (or always kept / always resets).
   - `Codex: yes/no` — what is added to the Codex, and whether the Codex layout changes.
   Bot 1 reviews both lines and tells Ernest before the build starts. If a menu changes, Ernest sees and approves a mockup first.
2. **The same two lines go in the PR description.**
3. **Record the decision** for every new saved key in `tools/ngplus_check/ngplus_decisions.json` in the same PR (decision = `row` + the row key(s), `always_kept`, `always_reset` or `counter`, plus a short reason). A key Ernest has not decided yet is marked `"status": "needs_ernest"` (WARN) — never passed off as approved.
4. **New Game+ rows are data-driven:** add a new row only with `ngOpt({ k, title, sub, base, fresh, keepV, ch, rv, keys, apply, layout })`; carry a key always with `ngKeep([...])`; register a learned skill with `ngSkill(...)`. The check does **not** add menu rows by itself.
5. **Checks:** `tools/ngplus_check/ngplus_coverage.py` runs automatically in `tools/pagesite/release_gate.py` before every release, next to `tools/codex_check/codex_check.py --static` (which already enforces missing Codex rows). It fails on a saved key with no decision, a stale registry entry, or a decision that contradicts what `ngBuild` really does.
   `timeout 180 /workspace/pwenv/bin/python tools/ngplus_check/ngplus_coverage.py` must reach **0 FAIL**.
6. **Progress saved inside saved objects counts too.** A new field inside an existing saved object (for example a new value on each card copy in `SAVE.cards` / `SAVE.chars.<who>.cards`, on the parked fighter record in `SAVE.chars`, or inside `SAVE.gear`, `SAVE.bond`, `SAVE.hh`, `SAVE.dg`, `SAVE.sota`, `SAVE.arcTok`, `SAVE.ssMods`, `SAVE.bike`, `SAVE.chk`) needs its own entry under `nested_fields` in the same registry, keyed container.field (for example `card.spent`). The coverage check finds these fields with a code scan (`nested_scan.js`, which uses the bundled parser in `tools/ngplus_check/vendor/`, so `node` must be installed) and then marks each one in a test save and runs the real `ngBuild` for Classic NG+, Fresh Start and every row choice. It fails when a nested field has no decision, when the decision disagrees with what `ngBuild` does, or when a registry entry names a nested field that no longer exists. Example: per-card Essence spent (`card.spent`, PR #73) follows the Card upgrades row, so Card upgrades = Reset must clear it.
7. **Decisions Ernest made on Dec 21, 2026:** lifetime fight wins and losses are kept in Classic NG+ and reset to 0 in Fresh Start; in Custom they reset to 0 when Bond Level is reset (or when Custom uses the Fresh Start choices) and are kept otherwise (registry decision `row` on `bond`, no menu row of their own; clarified Dec 23, 2026). Bag upgrades (`bagUp`) are always kept; `bagUp` must stay listed in `fresh()` or `load()` drops it on every reload / Continue. The Kitsune BOY screen contrast (`hhCon`) is a setting and is always kept, also after a reload. Intros already seen (`icard`, `enhIntro`) and menu NEW badges already seen (`mxSeen`) stay seen. Play time (`pm`), the nurse's cabinet restock flag (`cabR`) and the last Bag section (`mxBagSec`) start over. The old Detention Slip flags (`ds`, `fff_ds`) are leftovers with no story effect, because Detention Slip is Ryo's Strategic signature chosen by bond path; they need no New Game+ choice. Collector's Folio resets in Classic and Fresh Start; Shonen Showdown keeps in Classic and resets in Fresh Start; Codex and Story Journal always stay.
   `timeout 180 /workspace/pwenv/bin/python tools/ngplus_check/ngplus_check.py` plays the real New Game+ menu and checks wins / losses and `hhCon` in Classic, Fresh Start, Custom and after a reload.

## Interior Doors, Grounded Props & Solid Furniture (v6.7.23)

- **Connecting doors must match exterior geography:** When two interiors connect directly (e.g. Hase Repair on the left, Minato-sō Lobby on the right), their interior connecting doors sit on the matching facing walls (Hase Repair RIGHT wall ↔ Minato-sō LEFT wall) with warm threshold mats, `intFade` + door SFX, and walkable arrival spawns beside each door.
- **Every interior door transition fades:** Wrap every `c2Go` interior transition (`s2_to_lobby`, `s2_to_shop`, `ca_hd_door`, `backGo`/`backGo2`, Club `back:door`, `bathDoor`) in `intFade`.
- **Standard-size back-wall doors & zero painted box behind framed doors:** Back-wall framed doors sit flush on the wall (`y2 <= 250`) at standard size (`~80–100×140–160`), never hanging onto floor tiles and never leaving a dark `#1a1520` box behind the door.
- **Erik's duplicate-door rule:** Keep the newer `.bdoor` wooden/shoji/steel door art and align it flush onto the exact wall slot of the old flat painted door (covering it cleanly so only ONE crisp door appears — never floating in the dark margin, never offset/doubled, and never stamping a second `.bdoor` over a canvas-painted wooden side door).
- **Grounded props & solid floor furniture:** Anchor potted plant leaves into the pot rim (zero floating gap), give floor props (buckets, stools, chairs) grounding shadows, and register every floor prop's collision footprint into `INT[room].block` (via `FFF_FURN_BLOCK`) while keeping counter talk spots (e.g. Kitsune Udon `[640, 455]`, Koji `[810, 540]`) walkable.
- **Automated checks:** `python3 tools/building_check/room_polish.py` (and integrated into `tools/building_check/building_check.py`) enforces `interior_door_fade`, `door_spawn_beside_arrival_door`, `connecting_door_side_matches_exterior`, `door_on_wall_and_standard_size`, `no_painted_box_behind_framed_door`, `furniture_solid`, `counter_talk_reachable`, `plant_gap`, and `duplicate_door`.

- **Scripted NPC walk-ins (blind-walk ban, v6.7.24):** Never script an NPC walk-in using blind offset straight-line interpolation (e.g. `x + dx` ignoring map solids). Every scripted NPC walk-in must route around solids via `c2Route` / `okAt` walk-grid pathing. Enforced by `python3 tools/scene_check/scripted_npc_walk_check.py` (`scripted_npc_walk_clear`).

