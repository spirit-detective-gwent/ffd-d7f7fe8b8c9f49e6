# menu_tabs_check

Checks the pause-menu tabs **Player, Equipment, Bag, Bond and Settings** (plus Menu home and Menu > Saves) at **390x844 touch** against the current Chapter 1 / Chapter 2 build. Made for the other bot (BOT2) to run before and after his fixes to those tabs (GGD-418, from the GGD-417 audit in `prep/menu_tabs_audit/REPORT.md`).

It is **report-only**: it serves a private copy of index.html from a temp folder with its own Chromium + HTTP server (shared harness `tools/save_check/sclib.py`), loads real corpus saves from `tools/save_check/corpus/`, injects state, and taps the real menu with touch events. It never edits index.html and never touches git. It writes only into `out/` (rebuildable, do not commit), `golden/` (only with `--accept`) and scenario files (only with `--accept-fixed` / `--add-scenario`).

## Run it

From the worktree root (e.g. `/workspace/ch2-combined/wt`):

```
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py                      # everything, against ./index.html
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py --index /path/to/index.html   # test another copy
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py --rev origin/ch2-combined     # test a git revision (git show, read-only)
```

Useful options:

| Option | What it does |
|---|---|
| `--only 'bag.*'` | one scenario id or fnmatch glob (repeatable, comma list ok), e.g. `--only bond.moments_listed,static.bondpane_*` |
| `--tag ch2` / `--tag baseline` / `--tag known` | only scenarios carrying that tag |
| `--severity must` | only known issues of that severity (must / should / polish / decision) |
| `--static` | source checks only, no browser (seconds) |
| `--list` | list every scenario id, KNOWN-ISSUE vs baseline, severity, title |
| `--strict` | tracked known issues count as FAIL (release gate once the fix pass is done) |
| `--accept-fixed` | every known issue that now passes (FIXED) is flipped to a required check in its scenario file |
| `--accept` | rewrite golden text snapshots for selected scenarios with `"golden": true` |
| `--shots` | screenshot every scenario into `out/` (failures always get one: `out/<id>.png`, errors `out/<id>.error.png`) |
| `--jobs N` | parallel browsers (default 3); use 1-2 on a busy box |
| `--out DIR` | report/screenshot folder (default `tools/menu_tabs_check/out`) |

A full run (50 scenarios) takes a few minutes. `out/report.json` has every result.

### Statuses and exit code

| Status | Meaning |
|---|---|
| PASS | baseline check passed |
| KNOWN | a tracked GGD-417 issue (`"known_issue": true`) still reproduces. Reported with its `issue:` and `fix:` hints, does **not** fail the run |
| FIXED | a tracked issue now passes: lock it in with `--accept-fixed` (below) |
| FAIL | a baseline / required check broke (a regression), or any KNOWN under `--strict` |
| ERROR | the scenario could not run (bad fixture/preset, tap target missing, timeout). Screenshot in `out/<id>.error.png` |

Exit code is **0 when there is no FAIL and no ERROR**, else 1.

Expected result on ch2-combined before any fixes (Dec 16 2026, v6.6.0 build): **`50 scenarios: 31 KNOWN, 19 PASS`**, exit 0. (`ch3.template` is disabled and not counted.)

## Workflow for the fix pass

1. **Before** touching a tab: run the whole thing once and save the output (`... > /tmp/mtc_before.txt`). It must be `31 KNOWN, 19 PASS`.
2. Fix one item, then run just that tab: `--only 'bag.*' --only 'baseline.bag.*' --only 'static.phitemrows_*'`.
3. When the item shows **FIXED**, lock it in: `... --only bag.legacy_patch_no_nan --accept-fixed`. That sets `"known_issue": false`, adds `"fixed_on"` and swaps the `known` tag for `fixed` in the scenario file that defines it (the last file wins if an id is defined twice), so it is a required check from then on. You can also do it by hand: delete `"known_issue": true` from that scenario in `scenarios.json`.
4. If a fix intentionally changes the screen text of a golden baseline (`baseline.*.rich`, `baseline.*.all_tabs`), the run reports `golden: text changed` with a diff. Read it; if it is what you meant, run `--accept --only <that id>` and commit the updated `golden/<id>.json`.
5. **After** the pass: full run must be exit 0 with no FAIL/ERROR; every fixed item shows PASS (after `--accept-fixed`) and only deliberately deferred items stay KNOWN. When nothing is meant to stay open, `--strict` must also exit 0.
6. If you decide an item is **not** a bug (e.g. `equip.ch2_gear_exists`, severity `decision`, if Erik says 5 Ch1 pieces + outfits is intended), set `"disabled": true` on it with a `"note"` saying who decided, instead of deleting it.
7. Delete `out/` before committing (it is screenshots and report.json only).

## Adding your own scenarios: `scenarios.d/`

Every `*.json` in `scenarios.d/` is loaded after `scenarios.json` (sorted by file name). Same schema: `{"presets": {...}, "scenarios": [...], "static": [...]}`. A scenario with the same `id` as an earlier one **replaces** it, so you can override a stock check without editing `scenarios.json`. Presets from earlier files can be used by later ones. Use one file per area, e.g. `scenarios.d/bond_moments.json`, `scenarios.d/bag_groups.json`. (`--scenarios FILE` replaces the whole default set instead; use it only for one-off experiments.)

Quick skeleton (writes to `scenarios.d/custom.json`, or `--file`):

```
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py --add-scenario bag.seeds_have_counts    --tab bag --fixture pub__ch2_late --preset seeds_ch2 --has "Mugwort seed" --not NaN --title "Bag (Ch2): seeds listed with counts"
```

Full example file `scenarios.d/bond_moments.json`:

```json
{
 "presets": {
  "two_moments": {"doc": "only Masa + Goda moments recorded", "js": "(function(){var e=c2S().e;e.bm={};/* ...set records... */return 1})()"}
 },
 "scenarios": [
  {
   "id": "bond.moment_rows_show_outcome",
   "title": "Bond tab: each Bond Moment row shows the answer and the outcome",
   "fixture": "pub__ch2_late",
   "presets": ["gear_all", "bond_moments_ch2"],
   "tab": "bond",
   "tags": ["ch2", "bond"],
   "asserts": [
    {"type": "text_has", "value": "Masa"},
    {"type": "visible", "selector": "#wpause .bm-row"},
    {"type": "text_not", "value": "undefined"}
   ]
  },
  {
   "id": "bond.tap_moment_opens_detail",
   "title": "Bond tab: tapping a moment row opens its detail",
   "fixture": "pub__ch2_late", "presets": ["bond_moments_ch2"], "tab": "bond",
   "steps": [
    {"tap": "#wpause .bm-row", "text": "Masa", "until": "!!document.querySelector('#wpause .bm-detail')",
     "expect": [{"type": "text_has", "value": "shutter"}]}
   ]
  }
 ],
 "static": [
  {"id": "static.bondpane_has_moment_rows", "title": "bondPane() renders .bm-row", "kind": "regex", "fn": "bondPane", "which": "last", "re": "bm-row", "must": "match"}
 ]
}
```

### Scenario fields

| Field | Meaning |
|---|---|
| `id` | unique; convention `<tab>.<what>` (`player.`, `equip.`, `bag.`, `bond.`, `settings.`), `baseline.` for must-always-pass checks |
| `title` | one line, says what must be true |
| `fixture` | a save from `tools/save_check/corpus/` without `.json`: `pub__ch1_fresh`, `pub__ch1_aoi`, `pub__ch1_done`, `pub__ch2_early`, `pub__ch2_mid_neo`, `pub__ch2_late`, ... |
| `storage` | extra localStorage keys (value `"@otherKey"` copies another key of the fixture) |
| `presets` | named state injections run after the map is up, in order. Stock: `gear_all, outfits_owned, ryo_hoodie, aoi_hoodie, heal_ch1, heal_ch2_many, legacy_patch, mats_ch1, seeds_ch2, key_items_ch2, soda, skills_ch2, hurt, hh_taught, bond_moments_ch2, jin_penalty, older_autosaves` (each has a `doc` in scenarios.json) |
| `js` | one-off injection JS after the presets (return `'ERR ...'` to abort) |
| `tab` / `tabs` | open this pause tab first (`home, player, equip, bag, bond, set, saves`) via `pause(tab)`; `tabs` opens several in turn and snapshots each |
| `steps` | list of `{"open": tab}`, `{"tap": css, "text": "...", "re": "...", "i": 0, "wait": 600, "until": "js expr", "tries": 3}`, `{"eval": "js"}`, `{"wait": ms}`; any step may carry `"expect": [asserts]` |
| `asserts` | checked at the end (see types below). Auto checks also run on every opened tab: console errors, horizontal overflow, NaN/undefined text, broken images (limit with `"auto": [...]`) |
| `setup_asserts` | checked right after boot; failing = ERROR "scenario state is stale" (use them so a fixture change cannot make a check pass by accident) |
| `golden` | true = compare the normalised screen text with `golden/<id>.json` |
| `known_issue`, `severity`, `issue`, `fix` | tracked-issue bookkeeping (an assert can also carry its own `known_issue`) |
| `tags`, `disabled`, `note` | filtering / parking a check |

**Taps** are real touches at the centre of the i-th *visible* match (optionally filtered by `text` substring or `re`). The harness waits for the menu to stop changing, waits for the target to appear and stop moving, taps, then settles again. Give a tap an `"until"` JS expression whenever the tap should change something you can test (a panel opens, a button turns `.on`): if it is not truthy within ~2.5 s the target is found again and re-tapped (`tries`, default 3). This is what keeps runs stable when the game swallows a touch during a slide-in on a busy box. Built-in `until` checks already cover the Menu > Settings entry (`[data-a="go"][data-s="set"]` waits for Settings' Back button) and the Player Ryo/Aoi switcher (waits for that name to be `.on`). The Bond Level Up card ("Nice!") is dismissed automatically.

### Assert types

`text_has` / `text_not` (`value` or `re`, optional `scope` CSS; default scope is the open menu or Settings), `no_bad_text`, `no_overflow_x`, `no_broken_img`, `visible` / `absent` (`selector`, `text`), `count` (`selector`, `min`/`max`), `attr` (`selector`, `attr`, `re`), `min_size` (`selector`, `min` px default 40, `axis` both/width/height, `mode` all/any), `in_viewport`, `contrast` (`selector`, `min` default 4.5), `doll_art` (`expect` = IMG key), `js` (`expr`, truthy or `equals`), `tab_visible` (`tab`). Each takes an optional `label`/`name`. Read `eval_assert()` in the script for the exact behaviour.

### Static (source) checks

`{"id", "title", "kind": "regex", "re": "...", "must": "match"|"absent", "fn": "functionName", "which": "last"|"first"|"all", "ignore_case": false}`. With `fn` the regex runs only inside that function's body (the **last** definition by default, because index.html overrides many menu functions later in the file). `"kind": "version_sync"` checks FFF_BUILD, #ver and the title .vtag agree.

### Chapter 3 and later

Copy `ch3.template` into a `scenarios.d/` file, give it a new id, set `"disabled": false`, and point it at a Ch3 fixture/preset when one exists.

## Files

| Path | Commit? |
|---|---|
| `menu_tabs_check.py` | yes |
| `scenarios.json` (31 GGD-417 known issues + 19 baselines + template) | yes |
| `scenarios.d/*.json` (your additions) | yes |
| `golden/*.json` (text snapshots of the 6 baseline saves) | yes |
| `README.md` | yes |
| `out/` | **no** (rebuildable) |

Handoff with the full GGD-417 findings list: `docs/handoff/MENU_TABS_FOR_BOT2.md`.
