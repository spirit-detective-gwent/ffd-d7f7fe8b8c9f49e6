# quest_menu_check

Checks the rendered Chapter 2 Quest menu (Menu > Journal) at 390x844 touch on every update. Report-only: it never edits the game.
Standard: `docs/QUEST_MENU_STANDARD.md` (S1-S8 static, B0-B13 rendered, golden snapshot, override ratchet).

    /workspace/pwenv/bin/python3 tools/quest_menu_check/quest_menu_check.py [flags]

Exit code 1 on any FAIL. Output: `<out>/report.md`, `report.json`, `golden.candidate.json`, `sweep.json`, `shots/` (one 390x844 still per state).

## What it runs

1. **Static** (about 2 s): registry vs code, BG3 rewrite table, wording, givers, Map lines, the override ratchet (`wrappers.json`).
2. **Forced step sweep**: every cq2 quest forced through every step on a fresh Chapter 2 game; reads the marker, the card and the Completed tab.
3. **Route states**: arc / neo / bat / dep / solo x 11 story stages, built from the game's own flag rules, plus the Chapter 2 save fixtures
   from `tools/save_check/corpus`. Each loads through the real title > Continue, waits for any new-quest sting to finish (as a player
   would), opens the Journal with real taps, then taps Show on map and Track on the cards. A tap that would land on something covering the
   button fails `B10/tap_reaches_the_button` instead of silently missing.

## Flags

| flag | meaning |
|------|---------|
| `--static` | static checks only, no browser |
| `--quick` | 6 route stages instead of 11 |
| `--only a,b` | only states whose label contains one of the substrings (e.g. `route:arc,fixture:pub__ch2_late`) |
| `--jobs N` | parallel browsers (default 3) |
| `--accept` | write the current rendered menu to `golden.json` - only after a 0-FAIL run and a look at the stills |
| `--accept-wrappers` | record the current override counts in `wrappers.json` (use when a change LOWERED them; the counts can never grow) |
| `--rev REV` | check a git revision instead of the worktree `index.html` |
| `--out DIR` | output folder (default `tools/quest_menu_check/out`, never committed) |
| `--fixtures-only`, `--routes-only`, `--no-sweep`, `--no-taps`, `--no-shots`, `--no-walk` | narrow a debugging run |

## Files

- `registry.json`: every cq2 quest (status, true giver, flag_driven, no_marker_ok), place aliases, vague phrases. Edit it when a quest or place is added.
- `wrappers.json`: the reviewed override counts (ratchet).
- `golden.json`: the reviewed rendered menu per state.
- `qmlib.py`: harness (site snapshot, save boot, overlay wait, real taps, in-page probes).

## Phase 2 note: scripted real playthrough fixtures

Route states set story flags directly. Quests that are only reachable mid-route (`cq2_n_*`, `cq2_nq_*`, `cq2_s2_*`, `cq2_j_*`, `cq2_ca_*`,
`cq2_tk_syn`, `cq2_tk_toll`, `cq2_ask`, `cq2_clash`, `cq2_hunt`, `cq2_onestop`) are covered by the forced sweep only (INFO line in the
report). Phase 2 adds scripted real playthrough saves for each of them to the save_check corpus so their cards are also checked in a real
story state; add a fixture whenever a new quest's trigger is scripted.
