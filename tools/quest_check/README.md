# tools/quest_check

The automated half of `docs/QUEST_MINIGAME_STANDARD.md`. Run it on every new or changed quest or minigame before showing Erik, and as a full sweep during the final audit before publishing.

It is report-only and never edits the game. It starts its own HTTP server on an OS-picked port and its own headless Chromium (390x844 touch, 1x clock), and closes both when done. It never kills other processes.

## Usage

```bash
cd /workspace/ch2-combined/wt          # or any folder holding index.html + its asset folders
/workspace/pwenv/bin/python3 tools/quest_check/quest_check.py                      # full sweep (about 5 minutes)
/workspace/pwenv/bin/python3 tools/quest_check/quest_check.py --static             # static checks only (2 s, no browser; plain python3 works)
/workspace/pwenv/bin/python3 tools/quest_check/quest_check.py --quest cq2_nq_west  # strict mode for ONE new quest (must be in quests.json)
/workspace/pwenv/bin/python3 tools/quest_check/quest_check.py --minigame fizz      # strict mode for ONE EATG item / minigame
# options
#   --site DIR     folder that holds index.html and its asset folders (default: the worktree root)
#   --out DIR      output folder (default tools/quest_check/out; out/ is rebuildable, not committed)
#   --only quests|minigames|balance
#   --no-input     skip the real pointer-event difficulty probes (saves about 3 minutes)
#   --no-shots     skip screenshots
```

**To check a copy while someone else edits index.html**, make a folder holding a copy of index.html (for example `git show HEAD:index.html`) plus symlinks to the worktree's asset and docs folders, and pass it as `--site`.

## What it does
- **Static** (reads `index.html` and `docs/GAME_BALANCE.md`, reports line numbers): the EATG ITEMS table, every shop catalog item with an HP/SP/drink effect and its minigame link, reskin groups (identical mechanics signature), duplicate table entries, `FFF_EATG_BOT` hooks, the bite handler's mash penalty, tutorial / quit / sound anchors, arcade yen and token tables, and the Coin Laundry vs Showdown comparison (per minute with baskets, per minute with an empty shelf, whole chapter) from the pay constants, purses and caps.
- **Browser, quests:** every `C2Q` id: name, objective text per step, Map text, `c2QT()` marker target for every step, `c2QSync` into `SAVE.qs` and a JSON round trip, done clears the marker, a save with no key for the quest does not throw. Quest state is restored after each probe.
- **Browser, minigames:** eight representative eating and drinking games (noodles, coffee, soda, bite) opened with `EATG.open` and driven by **real pointer events**: mashing at 12 taps a second, holding the whole run, and doing nothing. None may win. A bite-food win matrix from `EATG.sim` at 3, 6 and 12 taps a second. The Laundry shift opened at 390x844 (tap targets, text size, on-screen quit, a mashed shift).
- **Table games (static, standard section 7):** finds every table (casino seats `CK2_TS`, casino games `CKG.game`, `kabu()` calls, `TABLE_GAME: <id>` markers) and FAILs one no `tables` entry claims; for each table: a sit-down chair starts it, seated NPC players with visible hands and reactions, kit chip UI, deal and flip animations (a re-slide is a WARN), no kit centre pop over the cards, yen shown and saved at the bet and the result with the stack recovered on load, and for high-stakes tables a house cut, a nightly cap, a GAME_BALANCE section with both numbers and a cap under the Coin Laundry.
- **Process:** `--quest ID` / `--minigame NAME` FAIL unless the id is in `quests.json` with its reward, source and start (quests) or payout, source, tutorial and quit (minigames).

## Config: quests.json
- `thresholds`: tap target and text minimums, the mash rate, the Laundry timing-window limits, and the two **assumed** durations used for per-minute comparisons (a Laundry shift cycle of 20 s and a Showdown rematch of 90 s; both are marked [unverified] in the report). Change them when a real measurement exists.
- `quests` / `minigames`: the registry for new work (see the file's `_doc`).
- `tables`: every card or table game, with the code regions and hooks the table checks read (see its `_doc`); `_not_tables` lists finds that are not tables (Kitsune Slots).
- `not_food`: item ids that look like food to the scanner but are not.

## Output (in --out)
- `report.md`: verdict, failures, warnings, passes, needs-eyes list and exactly what ran.
- `report.json`: every check with its data, plus the facts it read (Laundry constants, Showdown purses, EATG table, probe results).
- `shots/`: screenshots (the Laundry shift and a mashed fizz and onigiri run).

## Reading a report
- **FAIL** is a rule in the standard that the game breaks. **WARN** is a smell or a rule that cannot be fully automated. **INFO** and **MANUAL** need eyes.
- Per-minute and chapter comparisons use the stated assumptions; if the verdict flips when you change an assumption in `quests.json`, say so when you report it.
- A browser probe that cannot run (a function renamed) shows up as a FAIL in its own row, so a refactor of the game cannot silently turn a check off. Update `qcjs.py` when `C2Q`, `c2QT`, `EATG` or `FFF_LN` change shape.

## Files
- `quest_check.py` (checks and report), `qclib.py` (harness: server, boot a fresh Chapter 2 save, input helpers), `qcjs.py` (in-page snippets), `quests.json` (thresholds and registry).
