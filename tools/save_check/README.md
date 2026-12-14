# save_check: old saves must load in every build

Loads saves written by **older builds** (the published live build plus older history builds) into the **current** build and fails if any of them break.
Rosters, guards, territory and SAVE fields keep changing. This catches the change that would break a player's save before it ships.

## Run it

```
/workspace/pwenv/bin/python3 tools/save_check/save_check.py                          # all fixtures, 3 browsers in parallel (~12 min for 44)
/workspace/pwenv/bin/python3 tools/save_check/save_check.py --only pub__ch2,synth__   # a subset (id contains any word)
/workspace/pwenv/bin/python3 tools/save_check/save_check.py --list                   # list the corpus
   --site DIR    test another build folder (default: this worktree; index.html is snapshotted, assets symlinked)
   --jobs N      parallel browsers (default 3)
   --no-reload   skip the reboot-from-new-save step
   --no-menu     skip the pause-menu tabs
```

Exit code 1 means a fixture failed **or** the build still contains the test-only eval hook `root.__ev=function(s){return eval(s)};` (BUILD FAIL).
Results go to `out/report.json`, plus `out/<fixture>/` screenshots (`1_title`, `1b_slots`, `2_world`, `3_menu_<tab>`, `4_after_reload`). `out/` is gitignored and rebuildable.
The checker starts its own HTTP server (on an OS-picked port) and its own Chromium, and closes both. It never writes into the worktree or touches other processes.
Scratch sites go in `../prep/ggd375/` (change with `--scratch`).

**When to run:** before every release (RELEASE_CHECKLIST 3.7) and after any change to SAVE fields, load()/fresh(), rosters/guards/territory keys, room ids or crewDown keys.

## What each fixture goes through (390×844, touch)
1. The saved localStorage keys are injected **before** the game script runs (once per tab).
2. Title screen: Continue must be enabled (or Load Game > Slot N for slot-only saves). The slot text must have no NaN/undefined/null.
3. A real tap on Continue loads the world. Any card or dialogue the save resumes into is tapped through (Skip/Next/Nice!/OK, drop cards). If the player is still not free after 30 s, the run warns and skips the walk check.
4. Checks:
   - The screen is not blank.
   - The player sprite is visible, full size and on screen, standing on walkable ground (outdoors).
   - The game loop is running (at least 15 animation frames per second).
   - No console errors or page exceptions.
   - The HUD, the on-screen text and **every pause-menu tab** are free of NaN/undefined/null.
5. Key fields must still equal the fixture: chapter, yen, essence, wins/losses, Ch1/Gouki/Ch2/NG+ flags, the active fighter, medallions, bond XP and path, the level (vs. the source build), cards owned per id, the card list, the deck size, crews down, scene flags (`sc`), Ch2 route/seal/down flags (`dg.c2.e`), Ch2 quest flags, the active quest, and the room.
   Flags may only be **gained**. A missing old value is not compared, since the game may fill it in.
6. A forced save must write readable JSON stamped with the current SAVE_V, with the same key fields.
7. The page reloads and boots again from the **newly written** save, and the same fields are checked again.

### Intended changes the checker allows
- `booksToEss()`: Skill Books were retired. Books left in a save become Spirit Essence on load (common 1, uncommon 3). The expected essence includes them.
- A blank active quest (`qa`) is re-picked by the game on load.
- Per fixture, `allow_change: [field, ...]` whitelists a change the code makes on purpose. Add `allow_change_why` citing the code.
  Field names are the scalar names, plus `own`, `card_ids`, `crew_down`, `level`, `flags.sc`, `flags.c2_e`, `flags.c2_q` and `flags.gsk`.
  Only add one when the code shows the change is intended. Example: `repo__erik_hotel_respawned`, where `HP.purgeDown()` deletes quest-crew `c2_nq_c*` crewDown entries on purpose.

## The corpus (`corpus/*.json`)
Each fixture has `id`, `label`, `source` (kind, build commit, date, how), `point` and `storage` (the localStorage keys exactly as that build wrote them). Optional fields: `level_on_source_build`, `flow` (`continue` or `load_slot1`), `expect_from`, `expect_recovery`, `allow_change`.

| prefix | made by | what |
|---|---|---|
| `pub__*` | `gen_fixtures.py --repo /workspace/ffd --rev d9460c55 --tag pub` | the published live build (main d9460c55): Ch1 fresh/mid/late/done/as Aoi/with slot 1; Ch2 early, mid on each route (neo Jin, arc Nails, bat bathhouse, dep Masa), inside the depot, late; NG+ |
| `old_v53__*`, `old_nov26__*`, `old_dec05__*` | the same script on history commits 9da5c6a (Nov 6), 9d1a5d0 (Nov 26), 4a994e1 (Dec 5) | older save shapes (SAVE_V stayed 413 throughout, so only the field set differs) |
| `repo__*` | `make_synth.py` | saves already in the repo (the hotelpull fixture, the alleycat save, the tiny NG+ helper save) |
| `synth__*` | `make_synth.py` | shapes no build makes any more: no version stamp, svV 300, 43 newer fields missing, the old room sr_office, a corrupted autosave with a backup (must recover), slot 1 only |

`gen_fixtures.py` serves `git show REV:index.html` from a temp folder, with the repo's asset folders symlinked (read-only). It plays recipes through that build's own functions (STORY.bondGain/grant, c2Begin, c2S, a forced save()), then stores what that build wrote.
The Ch2 route fixtures set route flags directly in c2S().e; they are not played through.

**Every release, add the outgoing live build to the corpus:**
```
/workspace/pwenv/bin/python3 tools/save_check/gen_fixtures.py --repo /workspace/ffd --rev <live commit> --tag rel_<date>
/workspace/pwenv/bin/python3 tools/save_check/make_synth.py    # rebuilds repo__/synth__ (they derive from pub__*)
```
