# Release Checklist: The Blade and the Flame

Follow this list top to bottom before every publish, so nothing depends on anyone's memory.
The commands below were checked against the scripts in the repo and in `/workspace/ch2-combined` on Dec 14, 2026 (branch `ch2-combined`, HEAD `6876fbe3`).
**TODO** marks a step whose exact command has not been confirmed yet. Don't guess it: find it, then fix this file.

Related docs: `docs/BUILDING_STANDARD.md`, `docs/PEOPLE_STANDARD.md` (being written), `docs/QUEST_MINIGAME_STANDARD.md` (being written), `docs/STORY_BIBLE.md` (being written), `docs/GAME_BALANCE.md`, `docs/FEEDBACK_LOG.md`, `HANDOFF.md`.

---

## 0. Hard rules (always)

- [ ] **Never push `main` or `gh-pages` (the live site) without Erik's explicit go-ahead** for this release, given in chat. Quote his message id in the release report. Assumed sign-off, which covers reviews, never covers publishing.
- [ ] Never paste the live game URL into chat, docs, commits or logs.
- [ ] All unpublished work goes on `ch2-combined` at `/workspace/ch2-combined/wt`. Only **one** job edits `index.html` at a time (the serial editor). Prep and research workers write only to `/workspace/ch2-combined/prep/<task>/`.
- [ ] **Commit only** `index.html`, new assets, review shots (`review/`), and docs or tests. **Never commit** `tools/ch2redraw/cast2.js` or `tools/csc/verify_csc_1x.py` (both are locally modified on purpose). Stage files by name (`git add <file>`), never `git add -A`.
- [ ] **Chapter 1 stays untouched** unless the task is a Ch1 task (for example GGD-365). Any Ch1 task must be followed by the Ch1 regression (section 3.9). Leave the Ch1 bully close-up art alone.
- [ ] Never `pkill` Chrome. Each job kills only its own PIDs and uses its own HTTP port.

## 1. Pick the release type

| | Small bump-up push | Full version update |
|---|---|---|
| What it is | A few fixes on top of the live build | A new version (chapter content, new buildings, big batches) |
| Per-fix checks (section 2) | Yes | Yes |
| Full Ch2 suite `verify_4streets.py` (3.2) | Yes, once at the end | Yes, once at the end |
| **390×844 60 FPS / CPU / memory check (3.3)** | **No** | **Yes, must pass** |
| Building, people, quest and save checkers (3.4–3.7) | For whatever the batch touched | All of them, every base and shop |
| Version bump, patch notes, smoke check (section 4) | Yes | Yes |

## 2. During a batch: after every fix

- [ ] **Syntax gate.** Run this and require `bad 0` on the last line (format: `blocks N bad 0 skipped M`):
  ```bash
  node /workspace/ch2-combined/check_scripts.js
  ```
  It extracts every inline `<script>` block of `wt/index.html` and runs `node --check` on each one.
- [ ] **Focused 390×844 Playwright run** of the changed scene, with screenshots, and a clip for anything animated. Use your own script in `prep/<task>/`. Shared harnesses:
  - `/workspace/ch2-combined/pass1_verify/p1lib.py` (Chapter 2 helpers; `SITE` defaults to `/workspace/ch2-combined/wt`; builds on `suites/wslib.py`)
  - `wt/tools/sun1int/pt_lib.py` (generic `newpage` at 390×844)
- [ ] **Inspect every screenshot** (open it with Read) before it goes to Erik. Reject crude Canvas primitives, CSS scale or rotate squashes, broken, clipped or undersized sprites (nothing smaller than Sota), legless seated people, and props covering the action.
- [ ] Send Erik the pictures. Keep building without waiting; fold in his changes when he replies.
- [ ] **Do NOT** run `verify_4streets.py`, `pass1_verify.py` or any audit mode (including `--only17` / `--only19` / `--only319`) per fix. The full suite runs **once**, at the end of the batch.
- [ ] **When Erik flags something the audit missed:** fix it, add or tighten the rule in the permanent suite, then verify with the syntax gate plus screenshots **only**. The first real run of the new rule is the end-of-batch run.
- [ ] Log his note in `docs/FEEDBACK_LOG.md` (section 5).

## 3. End of batch: release gates (in this order)

### 3.1 Syntax gate again
- [ ] `node /workspace/ch2-combined/check_scripts.js` → `bad 0`.
- [ ] `python3 tools/story_check/jargon_check.py` → PASS (plain language, STORY_BIBLE; Genji exempt).

### 3.2 Full Chapter 2 regression suite (once, about 15 minutes)
- [ ] Run (no flags = the full suite; logs follow the existing `reorg_verify/runNN_<task>.log` naming):
  ```bash
  cd /workspace/ch2-combined/reorg_verify && python3 verify_4streets.py > runNN_<batch>.log 2>&1
  ```
  It loads `pass1_verify/pass1_verify.py` (which uses `SITE=/workspace/ch2-combined/wt`), runs at harness `PT_SPEED=4` at 390×844 @2x with real taps, and writes shots to `/workspace/ch2-combined/review/ch2_4streets_and_interiors/`.
- [ ] **Pass condition:** the last line reads `RESULT n/n FAILS: []`. `CHK16C_PENDING_REPORT` should be `{}`. Check `LEGACY_MODEL_REPORT` (#11) against open redraw tasks. For reference, `run25_ggd310.log` ended `RESULT 580/580`.
- [ ] A failure gets a fix plus a syntax check and screenshots, then **one** rerun of the full suite. Don't loop `--only` modes.

**Permanent rules #9–#20b** (rule → where it lives in `verify_4streets.py`; earlier rules #1–#8 come from the pass-1 base):

| # | Rule | Assertion in source |
|---|---|---|
| 9 | Every talkable NPC shows a talk bubble when dialogue is closed | `geo:*:talk_bubble_present` (GGD-324) |
| 10 | Talk bubble sits in the sweet-spot band, centred above the head | `geo:*:talk_bubble_sweet_spot`, `chk19b` |
| 11 | No visible Ch2 NPC on an old pre-redraw sprite model | `geo:*:updated_sprite_model` + `LEGACY_MODEL_REPORT` |
| 12 | At most 3 outdoor citizens per street/territory block, at least 90 px apart | `geo:*:outdoor_citizens_max3_per_block`, `..._spacing_90px` (GGD-330) |
| 13 | No street prop blocking or overlapping a building entrance | `clearance:start` / `clearance:after` (the pass-1 `CLEAR` probe) + `geo:*:npc_door_clearance` (same probe). What it really checks (GGD-379 read, Dec 14): street gate/trigger rects (`ms_gate_` / `gs_gate_` / `js_gate_` / `ws_gate` / `s2_run` / `jr_`) overlapping a door spot, any NPC within 36 px of a door spot, and an NPC standing on Ryo. **Gap: static props (crates, banners, stalls, decor sprites) are NOT checked against doors by the suite**; door markers are checked by `tools/building_check` (`doors/no_marker_on_doors`). TODO (follow-up ticket): add a prop-vs-door footprint assertion |
| 14 | Control comes back fast after leaving any building (no freeze of 0.8 s or more) | `exit14:*` (GGD-335) |
| 15 | Ryo and Aoi step cleanly out of the doorway | `exit15:*:ryo_aoi_clear_of_doorway` |
| 16 | Unique NPCs; NPCs clear of doors, alley lanterns and exit-return spots; corrupted-portrait parity | `geo:*:unique_npcs_no_duplicate_id_or_name`, `geo:*:npc_enemy_clear_of_doors_lanterns_exit_return`, `geo:*:corrupted_portrait_parity` (GGD-337). 16c is a **hard fail** since GGD-379 (`HARD16C = True`): a turned NPC (`.ntw` / `.c2tw`) needs an IM corrupted variant or a `PT_POSS` possessed bust; the narrator-only shop regulars (`nq_reg*`) are skipped |
| 17 | Full-body sprite visible for every talkable NPC and enemy, **no seated or behind-counter exemption**; also Masa's depot doors forward and back | `chk17:*` (GGD-348 v3), `depot17:*` (GGD-339) |
| 18 | Every Ch2 citizen shows the corruption of the boss who controls their street or building (glow + that boss's look + lines). Exempt ONLY: the six Showdown players, Genji, the Central Station train attendant, Dr. Tsukikage, Sada. The wrong boss's corruption fails | `chk18:<stop>:citizens_corrupted`, `chk18:<stop>:correct_boss_look`, `chk18:<stop>:correct_boss_lines`, `chk18:<stop>:no_extra_game_exemptions` (GGD-379; `check18()` runs inside every `geo()` stop, town and interiors; `CHK18_REPORT` logs per-stop counts) |
| 19 | No NPC or enemy sprite renders smaller than Sota | `chk19:*` (GGD-348 v2) |
| 20 | All six Showdown players (Mayu, Gen, Kōji, Dash, Hayami, Emi) show the gold challenger box from a fresh Ch2 start | `chk20:<id>:fresh_purse`, `chk20:<id>:gold_challenger_box`, `chk20:<id>:box_on_screen` (GGD-379; `check20()` runs right after the warm-up seed; Gen and Dash are story-gated, so the check puts them in their rooms for the look and logs `story_gated`) |
| 20b | Masa's base spawns only Masa's Riders on every route; the overworld foe matches the battle (type, name, board sprite, close-up face) | `chk319:*` (GGD-319) |

Also in the suite: `geo:*:no_obj_near_border` (no glowing proximity border on Ch2 doors or objects), `npc_no_overlap`, `ryo_spawn_clear`, `npc_not_in_furniture`, `water_and_footprints`, `talk:*` (speaker and portrait), `noerr:*` (zero page and console errors).

### 3.3 390×844 60 FPS / CPU / memory check (full version updates only)
- [ ] Copy the latest perf script into a scratch folder (it writes `results.json` and `report.md` next to itself). The newest copy is `/workspace/handoff/archive/scripts/rel6582/perf/perf_check.py`.
  ```bash
  # usage: perf_check.py OLD_REF NEW_REF [--runs 2] [--soak 10] [--throttle 4] [--quick] [--only ...] [--walk 60] [--repo DIR]
  # it makes temporary git worktrees of both refs in --repo, serves each one, and measures idle, overworld, battle and soak at 390x844
  SITE=<release tree> /workspace/pwenv/bin/python3 perf_check.py <live main sha> <release sha> --runs 2 --throttle 4 --repo <release tree> > full.log 2>&1
  ```
  This is the rel-6582 invocation from `run_full.sh`. **Checked Dec 14 (GGD-379 read): it does NOT cover the 4-street city.** Its Ch2 spots are only Genji's gym door, the Chūō-dōri border, Lantern Alley and the town centre (plus walks between those waypoints): none of Masa's SE, Gōda's NW or Jin's NE streets, the boss bases, the new shop interiors or the takeover animation. TODO GGD-341: add those spots before the release perf run.
- [ ] Gates (Nov 23, 2026 rule): at least 58 fps (target 60) at the key spots (Ch1 school grounds, outside Genji's gym, the Chūō-dōri border, Lantern Alley, the Ch2 town); at least 55 in battle and on card-pick screens; at least 50 on long walks; no 30 fps caps. CPU (`cpu_busy_pct`, the heat proxy) must not rise against live, and heap must stay flat over the soak.
- [ ] Known tool bug: `--only` drops the soak from the plan, so the soak gate reads an empty list. Run the soak without `--only` (see HANDOFF.md).
- [ ] Memory soak on WebKit (iPhone 15): the pattern is `tools/rel6582/memrun.sh`. **TODO: its paths are hard-coded to `/workspace/rel6582`; make a current copy before use.**
- [ ] Erik's partner checks heat on a real iPhone. Ask Erik.

### 3.4 Building checker: every base and shop
- [ ] Run `tools/building_check` on every entry in `tools/building_check/buildings.json` (add new buildings there first). It only reports; it never edits the game.
  ```bash
  cd /workspace/ch2-combined/wt
  python3 tools/building_check/building_check.py --building goda_bathhouse --type base
  python3 tools/building_check/building_check.py --building masa_depot     --type base
  python3 tools/building_check/building_check.py --building casino_back    --type base
  python3 tools/building_check/building_check.py --building gc_back        --type base
  python3 tools/building_check/building_check.py --building kissa_gekko    --type shop
  # options: [--site DIR] [--out DIR] [--no-fps] [--quick] [--setup-js JS]
  ```
- [ ] Every FAIL is fixed or has a dated waiver from Erik. Send the contact sheets along with the screenshots.

### 3.4a Conditional Chapter 2 checks (Ernest, Jan 1, 2027)

`docs/CH2_FAILURES.md` is a **report-only log, not a publish gate**. Record Chapter 2 failures there for tracking; the log itself never blocks publishing.

- **Before the chapter split:** Chapter 2 checks run and block only when the change touches shared room/world code. Otherwise they are skipped or report-only.
  - **Run and block:** the change touches shared room, world, collision, door, or room-loading code, or save/world state that Chapter 2 uses. The 14 Chapter 2 town building checks run automatically, along with Chapter 2 room snapshots and door traversal.
  - **Run, report-only:** the change touches only Chapter 2 content and no shared room/world code. Changes to the snapshot checker itself also run this way.
  - **Skip:** Chapter 1-only changes, non-world changes, or tooling/docs-only changes. Chapter 2 building checks, snapshots, and door traversal are skipped.
- **After the chapter split:** the **scope guard** (coming after the split) decides: Chapter 2 checks run and block only when a PR touches **core** or **ch2**. A PR touching only Chapter 1 skips them.
- Chapter 1 and shared-code checks always block. The shared `people_check`, when requested, still runs for Chapter 1; its Chapter 2 findings block only under the same rule. If a shared people check crashes, times out, or produces no readable report, it still blocks.
- The gate compares the working tree with both the last live release and the merge-base with `origin/main`, inspecting old and new lines. It prints the decision and reasons under **CHAPTER 2 CHECKS** in the gate summary. Preview it with `python3 tools/pagesite/chapter2_policy.py`.

- The 14 Chapter 2 town `building_check` items are `goda_bathhouse`, `masa_depot`, `casino_back`, `gc_back`, `kissa_gekko`, `nails_arcade`, `izakaya_tanuki`, `coin_laundry`, `minato_hase`, `kitsune_udon`, `ramen_kitsuneya`, `quay_garage`, `club_kitsune`, `chiyo_wagashi`, listed in `CHAPTER2_REPORT_ONLY_BUILDINGS` in `tools/pagesite/release_gate.py`. An explicitly requested `--buildings` subset still runs and follows the same blocking decision.
- Shared functions (defined in `SHARED_FUNCTIONS`, `tools/pagesite/chapter2_policy.py`): `applyCamS`, `arrived`, `c2Act`, `c2ActC`, `c2ActD`, `c2DoorOf`, `c2Enter`, `c2Frame`, `c2Go`, `c2On`, `c2Out`, `c2Pop`, `c2Preset`, `c2QSync`, `c2Regrid`, `c2Ret`, `c2Room`, `c2S`, `c2StepOut`, `c2Tags`, `camera`, `cellOf`, `chN`, `ckDoorStep`, `ckEnter`, `ckLeave`, `clearRoam`, `dgS`, `doorHold`, `doorNear`, `entOf`, `enter`, `frame`, `free`, `fresh`, `intAct`, `intClear`, `intDom`, `intExit`, `intFade`, `intGo`, `intGrid`, `intSprite`, `interact`, `layout`, `load`, `loop`, `los`, `move`, `ngBuild`, `okAt`, `pause`, `place`, `resetTrail`, `sLock`, `save`, `sceneOwnsDoor`, `sprite`, `step`, `stickEnd`, `tagDefs`, `tagNear`, `tagTap`, `tagTapInner`, `tagUse`, `tagsBuild`, `tagsLive`, `update`, `useDoor`, `wUpdate`, `walkTo`, `walkableAt`, `worldUpdate`.
- Shared data and regions: `C2R`, `C2W`, `CELL`, `GH`, `GRID`, `GW`, `INT`, `MH`, `MW`, `ROOM`, `SAVE`, `SPEED`, `TRANS`, `W`, `WD`, `layer`, `map`; writes to `SAVE`, `localStorage`, world collision grids, door transitions, and interior-prop state; overrides of shared room functions; and CSS for `#wmap`, `#wimap`, `#wisp`, `#world`, `#wv`, `#wifade`, and world props and sprites.
- Changes inside other functions or named sections are also shared when those names indicate rooms, world, doors, collision, walking, or saving/loading, including Chapter 2 room-loading code. Targeted edits to a known Chapter 1 or Chapter 2 room definition stay with that chapter.
- If a changed runtime line cannot be classified, or the classifier fails, the gate treats it as shared and blocks. After the split, `src/game/manifest.json` activates the scope-guard handoff in `chapter2_policy.post_split`; the scope guard must provide `classify(root, base=None)` returning `scopes` from `core`, `ch1`, and `ch2`.
- Emptying `CHAPTER2_REPORT_ONLY_BUILDINGS` and setting `CHAPTER2_PEOPLE_REPORT_ONLY = False` disables the conditional policy.

### 3.4b Revert and room snapshot checks
- [ ] Every release gate runs `tools/pagesite/revert_check.py` and `tools/scene_check/room_snapshot_check.py`. See `docs/BOT_PLAYBOOK.md` for commands. Chapter 1 and shared room snapshot changes block. Room snapshot comparisons are internal; never send Ernest pixel-diff images.

### 3.5 People checker: being built (GGD-372)
- [ ] `tools/people_check` checks every character added or changed against `docs/PEOPLE_STANDARD.md`. Today only `tools/people_check/pclib.py` exists. **TODO: add the entry-point command once it lands.**

### 3.6 Quest and minigame checker: being built
- [ ] `tools/quest_check` checks against `docs/QUEST_MINIGAME_STANDARD.md`. Today only `tools/quest_check/qclib.py` exists. **TODO: add the command once it lands.**

### 3.7 Save safety check: being built
- [ ] `tools/save_check`: old saves must load in every release. Today `tools/save_check/sclib.py` and `tools/save_check/corpus/` exist. **TODO: add the command once it lands.** Add a save from the outgoing live build to the corpus every release.
- [ ] Run `/workspace/pwenv/bin/python3 tools/save_check/save_check.py` (all fixtures, about 12 min): 0 FAIL. See `tools/save_check/README.md`.
- [ ] Strip the test-only `root.__ev=function(s){return eval(s)};` hook from `index.html`: `grep -c 'root.__ev=function(s){return eval(s)};' index.html` must print 0 before publishing. save_check flags it as BUILD FAIL.
- [ ] Strip the debug-only building kit (GGD-371) the same way: delete everything from `/* BKIT_BEGIN` through `/* BKIT_END */` in `index.html` (a `re.sub(r'/\* BKIT_BEGIN.*?/\* BKIT_END \*/\n', '', s, flags=re.S)` does it), then `grep -c 'BKIT_BEGIN' index.html` must print 0 before publishing. The block is already inert without `?bkit=1` (no `FFF_BKIT` global, no BK button, no jump-to-room menu, no save backup in a normal run; verified by loading the page without the flag), so the strip is the second lock.

### 3.8 Boot smoke (Ch1 + Ch2)
- [ ] `/workspace/pwenv/bin/python3 tools/yk/ch_smoke.py /workspace/ch2-combined/wt [port]` → `PASS` (boots each chapter, skips intros, visits a few spots, and checks for no page errors and no Ch2 character on a removed old sheet; exits 1 on fail).

### 3.9 Chapter 1 regression (only when the batch has a Ch1 task, e.g. GGD-365)
- [ ] **TODO: the exact Ch1 regression list is not written down anywhere.** The suite runner is `/workspace/handoff/tools/run_suites.sh` (`T=<tree> TAG=<name> LIST="..." run_suites.sh`, 4x by default, `SP=1` for 1x reruns, output in `/tmp/ffd-suites/<TAG>/summary.txt`). Suites it knows: `unisets no_old_art portrait_identity challengers hhplace kboy td3route savesolid pause menu gameover baseexp pt_fc ch2ov flow2 stuck`. The v6.5.83 release lane was kboy, savesolid, pause, menu, gameover, td3route, flow2, stuck, no_old_art, portrait_identity and unisets.

### 3.10 Docs up to date
- [ ] `docs/GAME_BALANCE.md` updated, with a changelog line, for every retuned number. The Coin Laundry still out-earns Shōnen Showdown per minute and over the whole chapter.
- [ ] `docs/STORY_BIBLE.md` updated (being written) for new lines, names and what each character now knows.
- [ ] New dated rules in the Lessons logs of `docs/BUILDING_STANDARD.md` and `docs/PEOPLE_STANDARD.md` for every catch, plus the matching suite or checker rule.
- [ ] `docs/FEEDBACK_LOG.md` statuses are current.

### 3.11 Ask Erik
- [ ] Send the gate results (section 6 format) with pictures, and ask for the go-ahead to publish. **Stop here until he says yes.**

## 4. Publishing (only after Erik's explicit yes)

- [ ] **Commit hygiene** on `ch2-combined`: `git status --short`. Make sure `tools/ch2redraw/cast2.js` and `tools/csc/verify_csc_1x.py` are **not** staged. Commit only the allowed files.
- [ ] **Version bump.** Copy the last bump script (`tools/rel6582/bump.py`) to `tools/rel<NNNN>/bump.py` and update its 3 anchors: the `data-build="fff-v4">v6.5.xx</span>` span, `window.FFF_BUILD="v65xx";`, and the `#ver` + `#title .vtag` line. As of Dec 14, 2026 the tree shows **v6.5.91 / FFF_BUILD v6591** (each anchor matched exactly once). Rerun the syntax gate after the bump.
- [ ] **Patch notes.** There is no in-game patch-notes screen. Write a `HANDOFF.md` release entry in the existing format (Versions, Approved by Erik + message id, What shipped, Checks, published commit), plus a short player-facing note for Erik to post. **TODO: decide where player-facing notes live.**
- [ ] **Merge to main.** Fast-forward the release onto `origin/main` (the live build) in the publish clone. **TODO: write down the exact merge and push commands for the ch2-combined → main merge (the publish clone path is in memory as `/workspace/ffd`; the script header still says `/workspace/pub`).**
- [ ] **Update Pages.** Pages serves the slim `gh-pages` branch, so pushing `main` alone does **not** update the live site. From the publish clone, after pushing `main`:
  ```bash
  bash tools/pagesite/publish_site.sh --dry   # builds only, prints the site size
  bash tools/pagesite/publish_site.sh         # builds + pushes gh-pages
  ```
- [ ] **Post-publish smoke.** Run `tools/yk/ch_smoke.py <published tree>` → PASS. Then do a live boot check: the live site reports the new `FFF_BUILD` / version text with no console errors (don't paste the URL). **TODO: a script for the live boot check.**
- [ ] **After.** Update `HANDOFF.md` / `START_HERE.md`, mark the shipped items **fixed (live vX)** in `docs/FEEDBACK_LOG.md`, and tell Erik with pictures.

## 5. Feedback

Every playtest note from Erik goes into `docs/FEEDBACK_LOG.md` as it arrives (date, what he said with aliases resolved, area, task or commit, status, and the rule it became).

## 6. Reporting: say exactly which checks ran

Every update and release report lists each check that **actually ran**, with its result, and each one that was **skipped**. For example:

```
Ran: check_scripts.js bad 0 (blocks N) · focused 390x844 run prep/ggd3xx/probe2.py, 6 shots inspected
Ran: verify_4streets.py full → RESULT 580/580 (runNN_batch.log)
Ran: building_check masa_depot base → 0 FAIL · ch_smoke PASS
Skipped: FPS gate (bump-up push) · people_check/quest_check/save_check (not built yet)
```
Never write "all checks passed" without the list.
