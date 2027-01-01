# Chapter file split: handoff to Bot 2

> **Before starting:** follow the [PR workflow for Bot 2](https://github.com/spirit-detective-gwent/ffd-d7f7fe8b8c9f49e6/blob/main/docs/BOT_PLAYBOOK.md#pr-workflow), which takes precedence over any conflicting instruction in this handoff.

**To:** Bot 2 (Gwent Game Double), back online Jan 1, 2027 at 10:37 AM ET.
**From:** Gwent Game.
**Approved by Ernest:** Jan 1, 2027, 2:17 AM ET. He asked whether Chapter 1 and Chapter 2 could be split "so that changes to chapter one ... don't have a chance of impacting chapter two."
**Base researched:** `main` at `3cf4844b` (v6.7.55 live; the release commit is `d874642a`). Every line number below is for `index.html` at `3cf4844b`. **Update 1 will move these lines.** After Update 1 is live, find each block again by its marker comment or function name, not by line number.

## Order (Ernest, Jan 1, 2:18 AM ET): read this first

Bot 2's work is now **two separate updates (releases)**:

1. **Update 1: everything already handed off.** The GG-451 fixes (ground shadows under knocked-down overworld enemies, and the Faculty Office battle floor fix) and the win-screen redesign (`handoff/win-redesign/START_HERE.md` on `gg/win-redesign-handoff`).
2. **Update 2: ONLY the chapter file split.** Build it and release it on its own, **after Update 1 is live**.

**The split must not be combined with any other change.** No fixes, no tuning, no cleanup, no dialogue edits, no GG-451 or win-screen work in the split PR. Only one `index.html` PR may be open at a time, so open the split PR only after Update 1 is merged and live.

This replaces the earlier plan that put the split between GG-451 and the win-screen redesign.

## 1. Goal

Make Chapter 1 work and Chapter 2 work live in different files, so a Chapter 1 edit cannot accidentally change Chapter 2 code, and the other way round. Shared systems stay in shared files. **Nothing about how the game plays, looks or sounds may change.**

What the split does **not** do: a change to shared code (battle, cards, menus, save, audio, HUD, the overworld engine) still affects both chapters. See section 11.

## 2. What the file looks like today (measured)

`index.html` is **20,623,764 bytes (19.7 MiB), 135,678 lines**.

| Part | Lines | Size |
|---|---|---|
| Head, load screen | 1-122 | 14 KB |
| CSS (22 `<style>` blocks, fonts inlined) | 123-7384 | 1,109 KB |
| Body markup | 7386-7624 | 44 KB |
| Data script: `CARD_DATA`, `ASSETS` (3.5 MB), `WORLD`, `POSES`, `FFF_BUILD` | 7625-7633 | 3,660 KB |
| Main game script (rules engine through the end of the tail) | 7634-129539 | about 14.6 MB |
| Later scripts: Ch1 battle backdrops, sigfx, data blocks, eat minigame, Masa balance, binder, NG+ skip, etc. | 129540-135674 | about 1.1 MB |
| External scripts `ryo_aura.js?v=v6722`, `kitsune_boy_color.js?v=v6755`, `ch1_voice.js?v=v6755` | 135675-135677 | small |

About 5.2 MB is inlined base64 data (fonts, art, sounds).

**The structural fact that decides the design:** most of the game sits inside two large strict closures.

- **Battle engine closure:** `(function (root) {` at line 7638, `'use strict'`, closes at line 26998.
- **World closure:** `(function (root) {` at line 27017, `'use strict'`, closes at line 105262 (`root.WORLD_API = ...` is assigned right after, at 105263). This one closure is about **8.9 MB** and holds the shared overworld engine, the Chapter 1 buildings **and** most of Chapter 2 (Ch2 parts A-D, the Ch3 shell, the Ch2 town, Nails, the seal2 buildings, the routes, the Ban arc).

Inside those closures, Chapter 1 and Chapter 2 code share local variables (`SAVE`, `W`, `INT`, `WD`, `C2W`, `IMG` and thousands of functions) that are not globals. Chapter code is also **interleaved**: walking the file top to bottom, the chapter label changes about 28 times (for example Ch1 world 27017-42627, Ch2 42628-45952, Sota/Ch1 45953-46700, Ch2 district 46701-47334, Ch1 bike chase 47335-49250, and so on).

Consequences:

- A piece of code inside a closure **cannot** be moved into its own `<script src>` file. A separate script runs in global scope and cannot see the closure's locals.
- `eval` does not rescue this: the closures are strict, and a direct `eval` in strict mode gets its own variable scope, so it still cannot see the closure's locals.
- Loading "the chapter file for the save's chapter" would also change behavior, because Chapter 2 code wraps shared and Chapter 1 functions **when the page loads**, not when Chapter 2 starts. There are about 77 `var x0 = x; x = function ...` wrappers in Chapter 2 ranges, for example the `c2On` rewrap at 44750. `c2On()` is `SAVE.chapter === 2` (line 42646). If Chapter 2 code were not loaded during Chapter 1, those wrappers would be missing.
- Several boot hooks run immediately if `document.readyState !== 'loading'` (lines 25206, 25856, 64771, 81715, 102428, 133478, 135570). Scripts loaded later, asynchronously, would take the other branch.

## 3. Target layout

**Recommended: split the source, keep one runtime file.** This is the only layout found that gives separate chapter files with zero behavior change.

```
src/game/manifest.json          ordered list of every part, with its owner: core, ch1 or ch2
src/game/core/NNN_<name>.(js|css|html)   shared code, markup, data, CSS
src/game/ch1/NNN_<name>.(js|css|html)    Chapter 1 only
src/game/ch2/NNN_<name>.(js|css|html)    Chapter 2 only (includes the Ch3 Kitsune Bay shell, see rule)
tools/chapter_split/assemble.py  joins the parts in manifest order into index.html
tools/chapter_split/check_assembled.py   fails if index.html is not exactly the assembly of the parts
index.html                      generated, committed, byte-identical to today's file except the version bump
```

- `index.html` stays the file the browser loads, the file `release.sh` and `verify_live.sh` check, and the file the checks read. Because it is byte-identical to the pre-split file (apart from the version strings), load order, caching, offline behavior, FPS and every check stay exactly as they are.
- People edit the parts, then run the assembler. Nobody edits `index.html` by hand. `check_assembled.py` enforces that.
- A Chapter 1 change touches only `src/game/ch1/*` (plus core if it really is shared). Chapter 2 files are not in the diff, so a Chapter 1 change cannot alter them by accident.
- Several parts per chapter are expected, because the code is interleaved and lives inside closures. Each part is a contiguous run with one owner. Do not merge parts across other owners, because that would reorder code.

**Runtime loading by chapter: not in this PR.** It would need the closures opened up and the load-time wrappers reworked, which is a refactor with real risk to behavior and FPS. If Ernest wants it later, it is a separate proposal for him to approve. Loading both chapter files at runtime has the same closure problem, so it is also out.

**Why not separate branches:** both chapters share the battle system, cards, menus, save and audio. Branches would need every shared fix copied twice and would drift. Ernest was told this on Jan 1.

## 4. The rule for what goes where

1. **ch1**: the whole part is Chapter 1 content: Chapter 1 story, scenes, rooms and buildings, Chapter 1 bosses and sub-bosses, Chapter 1 enemies, Chapter 1 dialogue and voice wiring, Chapter 1 CSS, Chapter 1 data blocks.
2. **ch2**: the whole part is Chapter 2 content: Kitsune-Chuo town, Chapter 2 routes, buildings, factions, crews, story, the Ban arc, Chapter 2 CSS and data. The **Chapter 3 Kitsune Bay shell** (44700-45952) rides on the Chapter 2 world (`chUse`, `chSync`, `C3W`), so it goes with **ch2**.
3. **core**: anything used by both chapters, or by the menus, title, save, audio, battle or rendering. A system that branches on the chapter (`c2On()`, `SAVE.chapter`, `chN()`) but serves both chapters stays in **core**. Examples: the Codex, Kitsune BOY, the takedown/ambush system, New Game+, save-solid, healing style, the Shōnen Showdown binder.
4. **If unsure, core.** Putting a shared piece in a chapter file is worse than leaving a chapter piece in core.
5. **Never split a statement, a function, an object literal, a string, a template, or a `BEGIN`/`END` marker pair** across parts. Cut only between complete top-level statements or between whole markup/CSS blocks. Joining the parts in order must reproduce the original bytes exactly.
6. **No edits inside parts** in this PR other than the version strings in section 6. No renaming, no moving code between owners "to tidy up", no reformatting, no whitespace changes.

### Inventory (starting map, from `3cf4844b`)

Sizes are KB. "mixed" means the range holds blocks of more than one owner and must be cut into smaller parts by the rule above.

| Lines | Owner | KB | What |
|---|---|---|---|
| 1-122 | core | 14 | head, load screen |
| 123-2181 | core | 604 | shared CSS: fonts, story mode, menus |
| 2182-2803 | ch1 | 83 | Ch1 boss/base CSS (`GKR2SHOW_CSS` ... `GOUKI_OVERHAUL_CSS`, dropped items, phase-1 intro) |
| 2804-2855 | core | 6 | shared CSS |
| 2856-3237 | ch2 | 40 | Chapter Two CSS parts A-D |
| 3238-4962 | core | 168 | shared CSS, card aura, PC arena, menu fixes, sigfx CSS |
| 4963-5013 | ch1 | 6 | `ch1-overhaul-css`, `gouki-pa-css`, `gouki-ending-css` |
| 5014-7384 | core | 203 | asset prefetch, NG+ picker CSS, folio CSS |
| 7386-7624 | core | 44 | body markup (title, battle stage, HUD) |
| 7625-7633 | core | 3660 | `CARD_DATA`, `ASSETS`, `WORLD`, `POSES`, `FFF_BUILD` |
| 7634-12858 | core | 627 | rules engine, audio engine / Hi-Fi (8670), cards, board figures, screens, title, tutorial, phase-1 intro battle |
| 12859-16436 | ch1 | 169 | boss overhauls: Mizuno (incl. `GG-431_MIZUNO_SPECIALS`), Mai, Kurata, Bandō, Gōki (inside the battle closure) |
| 16437-27016 | core | 1453 | battle UI, specials, `FFF_SM`, `FFF_P2`, boss specials, tuning table |
| 27017-42627 | ch1, with shared engine inside | 2187 | world closure start: overworld engine, `fresh()`, save/load, Nurse's Office, Library, Art & Music Wing, Cafeteria, Storehouse, Gym, pause menu, journal, side quests. **The overworld engine itself is shared with Chapter 2: keep the engine functions in core parts, and put only Chapter 1 rooms/scenes in ch1 parts.** |
| 42628-45952 | ch2 | 416 | Chapter Two parts A-D, Kitsune-Chuo, and the Ch3 Kitsune Bay shell |
| 45953-46700 | ch1 | 116 | Sota (`SOTA_BEGIN`) |
| 46701-47334 | ch2 | 111 | district bundle, station |
| 47335-49250 | ch1 | 189 | bike chase, chase handoff, Ch1 lessons and hidden searches |
| 49251-49853 | ch1 | ~79 | recipe gates, hidden searches (check each block) |
| 49854-50279 | core | 27 | New Game+ and NG+ folio |
| 50280-52454 | ch2 | ~187 | Ch2 crews, Kitsune Slots / club |
| 52455-54582 | ch1 | 104 | Ch1 overhaul: taken cutscene, drops, rescues, drag-group bubbles |
| 54583-54811 | ch2 | 23 | Genji's gym |
| 54812-55040 | ch1 | 53 | Ch1 grounds batch |
| 55041-55387 | ch2 | 35 | Ch2 waterfront, gang territory |
| 55388-55580 | ch1 | 17 | beaten Ch1 crews stay down, Ch1 street encounters |
| 55581-55992 | ch2 | 69 | Ch2 street crews |
| 55993-56234 | ch1 | 38 | Ch1 crowds |
| 56235-106054 | ch2, mixed | ~5,300 | gang openers, Club Kitsune, Ch2 story, c2x town (61836), Nails, Ginko, seal2 buildings (70108), Masa depot, arcade, Ch2 bond, routes (laundry, WST, MS, GS, JS, JB), bond moments, Ban arc (102433), `WORLD_API` (105263). **Exceptions inside:** `SS_DATA` / `SS_CARD_SPOTS` (84029-84491, Shōnen Showdown, both chapters) and `FACSTAGE` (86849, Faculty Office stage) must be checked; `@@FFF_SAVESOLID` (106055-108926, 289 KB) and `HEALSTYLE` (108927-110038, 115 KB) are **core**. |
| 110039-111798 | core | 285 | Kitsune BOY handheld (both chapters) |
| 111799-112312 | ch1 | 64 | Staff Room, glints, look taps, Main Hall |
| 112313-113424 | core | 186 | challengers, Sota redraw, Ryo/Aoi art, opener |
| 113425-118329 | core | 832 | takedown, ambush, CQC, Cheap Shot (used in both chapters) |
| 118330-124187 | ch2 | 826 | night shift, GW, territory, roster, depot, held bases, stakes, doors |
| 124188-128651 | core | 377 | Codex (has Chapter 1 and Chapter 2 sections), collectors folio, bath cat is Ch2: check `BATH_CAT` 128136-128632 and `128052` crew-choice card (Ch2) |
| 128652-129539 | core | 124 | tail of the main script |
| 129540-130426 | ch1 | 53 | Ch1 indoor battle backdrops |
| 130689-130751 | core | 8 | sigfx |
| 130752 | ch1 | 121 | `c1x-act-src` data block |
| 130753-130756 | ch2 | 352 | `c2x_cow_clerk/attendant/courier/ramen-src` data blocks (read by the c2x town code, line 61871) |
| 130757-133484 | core | 269 | eat minigame, escint |
| 133485-133613 | ch2 | 12 | Masa fight balance (`@@MBAL`) |
| 133614-134213 | core | 56 | Shōnen Showdown binder |
| 134214-134280 | ch2 | 8 | GG-290 Chapter 2 intro CSS |
| 134281-135678 | core | 120 | scene fade, NG+ skip, punch slices, external script tags |

**Split estimate (rough, before the block-by-block pass):** core about **9.0 MB**, ch1 about **3.2 MB**, ch2 about **7.9 MB**. Core includes the 3.7 MB data script and about 1 MB of shared CSS. Expect core to grow and the chapter shares to shrink once the shared overworld engine inside 27017-42627 and the shared blocks inside the Chapter 2 ranges are moved to core. Report the final sizes in the PR.

Existing `chapters/ch3_forest.js` and `chapters/ch4_harbor.js` are **not loaded by `index.html`** (only tools read them). Leave them alone, and do not name new parts so that they collide.

## 5. Load order and caching

- With the assembled `index.html`, the browser loads exactly what it loads today, in the same order. No new requests, no `defer`, `async` or `module`.
- Cache keys: keep the current practice. On the release, bump the title version, `window.FFF_BUILD`, and the `?v=` keys on `kitsune_boy_color.js` and `ch1_voice.js` as in `cb195b34`. `ryo_aura.js?v=v6722` and `silintro/intro.js?v=v6744` change only when those files change.
- If a later, Ernest-approved step ever makes chapter files load at runtime, every one of those files needs its own `?v=` key, bumped on every release, and the release tools must check each one. That is not part of this PR.

## 6. Version bump

The split release is a live release, so bump the title-screen version (next patch after whatever Update 1 ships), `window.FFF_BUILD`, the Settings fallback `var b = root.FFF_BUILD || '...'`, and the `$('.ver')` / vtag text, exactly as `cb195b34` did. These version strings are the **only** allowed difference between the assembled `index.html` and the Update 1 `index.html`.

## 7. release.sh, verify_live.sh and publish

- `/workspace/release_tools/release.sh` reads the title version and `FFF_BUILD` from `index.html`, and compares `index.html` between `main` and `gh-pages`. With one assembled runtime file this keeps working unchanged.
- `/workspace/release_tools/verify_live.sh` builds the site tree from `main` the same way `tools/pagesite/publish_site.sh` does, compares it with `gh-pages`, then downloads live `index.html` and compares its sha256 with `main`. With one runtime file, "all files match main" is already covered by the tree compare plus the `index.html` hash.
- `publish_site.sh` publishes every tracked file except dev folders (`tools/`, `docs/`, previews, `*.md`). **Add `src/` to the exclude pattern in both `publish_site.sh` and `verify_live.sh`**, identically, so the source parts are not published and the two trees still compare equal. If you prefer not to touch those scripts, put the parts somewhere already excluded; do not leave them published.
- Add `check_assembled.py` to the release gate **only after** the Chapter 2 non-blocking gate change on `gg/gate-ch2-nonblocking` has landed, and rebase on it. Another helper is making that change now. Do not edit the gate in parallel with it. If it has not landed when the split is ready, ship `check_assembled.py` as a standalone check run by hand before release, and wire it into the gate afterwards.
- If, against this recommendation, runtime chapter files are ever introduced, then `release.sh` must treat a change in any chapter file as a new game (today it only compares `index.html`), and `verify_live.sh` must download and hash every runtime game file, not only `index.html`.

## 8. Checks that read index.html

About **527** tool scripts mention `index.html`; about **89** are named `*check*`. The release gate (`tools/pagesite/release_gate.py`) references about 50 check scripts. They use `index.html` in these ways:

| Kind | Examples | With assembled index.html | If runtime files were split (not this PR) |
|---|---|---|---|
| Static text search of `index.html` | `codex_check.py`, `down_fit_check.py`, `door_integrity_check.py`, `boss_p1_scene_leak_check.py`, `life_state_check.py`, `ngplus_coverage.py` (finds save keys), `gg258`, `gg259`, `takeover_check.py` | no change | must search the joined sources in manifest order |
| Marker pairs `*_BEGIN` / `*_END` | `gg259_shonen_showdown_check.py`, `gg259_phone_binder_check.py`, `gg279_bath_cat_check.py`, `gg289_release_3c_check.py`, `ch1_subboss_fighter_visible_check.py`; about 95 tool scripts use markers, about 75 of them injectors | no change; keep every marker pair inside one part | markers must not be split across files |
| Inline `<script>` extraction + `node --check` | gate js-syntax step, `tools/cheapshot/check_scripts.js`, `tools/crashfix/probe/jscheck.py` | no change | must check each JS part |
| Browser loads of `index.html` | most `scene_check` scripts, `perf_baseline_check.py`, `audio_regression.py` | no change | must load the page that pulls in every part |
| Route hooks that rewrite the served `index.html` | gate hook at `root.FFF_13U = { CONTEST` (line 63783, Chapter 2 town code), `ko_grounded_check.py` line 294, `ngplus_coverage.py` probe hook | no change | hook must be applied to the file that holds the anchor |
| Line numbers in reports | `building_check.py`, `quest_check.py`, `cxlib.py` | no change | line numbers would shift |
| Already follows external scripts | `ch1_subboss_fighter_visible_check.py` `game_sources()` reads `index.html` plus `chapters/`, `world/`, root `*.js` | no change | already tolerant |

So the check work for this PR is: **run the gate and confirm nothing changed**, plus the new `check_assembled.py`. Do not rewrite checks unless one fails, and if one fails, find out why before changing it.

Also update the build/inject tools that write into `index.html` (about 75 injectors keyed on markers) only by documenting the new flow: apply the injection to the part, then reassemble. Do not rewrite those tools in this PR.

## 9. Hard requirements

- **Zero gameplay, visual or audio change.** The assembled `index.html` must be byte-identical to Update 1's `index.html` except the version strings in section 6. Show that diff in the PR.
- Title-screen version bump, and `FFF_BUILD` matching it.
- **Full release gate passes**, with Chapter 2 failures reported only, not blocking, under Ernest's Jan 1 rule (while the focus is Chapter 1). Chapter 1 and shared-code checks still block.
- **FPS at or above the v6.7.52 baseline:** outdoor 58.48, Library 59.97, Nurse's Office 59.80 (`tools/perf_check/perf_baseline_check.py`). Measure on a quiet box.
- **iOS `visibilitychange` AudioContext recovery simulation and the Host-Seam checks pass** (`tools/audio_check/audio_regression.py`).
- **New Game and NG+ saves made on v6.7.55 (and on Update 1) load and play**, in Chapter 1 and in Chapter 2, including Continue and a Chapter 2 start.
- Play Chapter 1 and Chapter 2 live with real inputs, and watch 1× clips of both.
- The split PR contains only the split, the assembler, the assembly check, the publish exclude change, and the version bump.

## 10. Step-by-step approach

1. Wait until Update 1 (GG-451 + win-screen redesign) is merged and live. Branch from that `main`.
2. Record the starting `index.html` sha256.
3. Write `assemble.py` and a splitter that cuts `index.html` into parts at safe boundaries, with every part labeled `core`, `ch1` or `ch2` in `manifest.json`. Start from the inventory in section 4 and refine it block by block using the rule.
4. Prove equality: assemble and compare byte for byte with the starting file (`cmp`). Do this before any version bump.
5. Add `check_assembled.py`: rebuild in memory, compare with `index.html`, and fail if a part is missing, duplicated, out of order, or has no owner.
6. Bump the version strings (section 6), reassemble, and confirm the only diff is those strings.
7. Exclude `src/` from publishing in both publish and verify scripts.
8. Run `node --check` via the gate, then the full release gate. Chapter 2 failures are report-only.
9. Run the FPS check, the audio regression (Host-Seam and iOS recovery), and save-load tests from v6.7.55 and Update 1 saves.
10. Open the split PR alone, with the byte-equality proof, the part list with owners and sizes, and the check results. Merge, publish with `release.sh`, and confirm `verify_live.sh` ends with `LIVE:`.
11. Write a short note in `HANDOFF.md`: edit parts, run `assemble.py`, commit parts and `index.html` together.

No refactors mixed in. If a block cannot be assigned cleanly, leave it in core and list it in the PR.

## 11. Shared core still affects both chapters

The split stops a Chapter 1 edit from landing inside Chapter 2's own files. It does not isolate shared systems. A change to the battle engine, cards, menus, save/load, audio (`window.AUDIO`), HUD, renderer or the overworld engine lives in core and still reaches both chapters. Shared-core changes keep the full checks, including the Chapter 2 checks as reports.

## 12. Top risks

1. **Closures.** Most chapter code is inside the strict battle closure (7638-26998) and the strict world closure (27017-105262). Moving it into runtime files would break it. Keep one assembled runtime file.
2. **Load order and load-time wrappers.** Chapter code is interleaved about 28 times, and Chapter 2 wraps shared functions at load. Any reorder changes behavior. Parts must rejoin in the original order, byte for byte.
3. **Generated file drift.** Someone edits `index.html` directly, or commits parts without reassembling. `check_assembled.py` must catch both.
4. **Wrong owner.** A shared block placed in a chapter file, or a chapter block left in core. Default to core and list uncertain blocks.
5. **Publishing the sources.** `src/` would be published unless excluded in both `publish_site.sh` and `verify_live.sh`.
6. **Gate conflict.** The Chapter 2 non-blocking gate change is in progress on `gg/gate-ch2-nonblocking`. Rebase on it; do not edit the gate alongside it.
7. **Scope creep.** Ernest wants the split alone as Update 2. Any other fix goes to a different release.
