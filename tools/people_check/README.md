# people_check

Checks every person in a chapter against `docs/PEOPLE_STANDARD.md`. Report-only: it never edits the game.

## Run

```
cd <repo>
python3 tools/people_check/people_check.py --chapter 2 [--html COPY_OF_index.html] [--out DIR] [--quick] [--rooms gekko,udon]
```

- Needs Python 3, Playwright with Chromium, and Pillow.
- Plays at 390x844 with touch. It starts its own HTTP server on a free port and opens its own Chromium. It kills nothing else.
- Run it on a **copy** of `index.html` (`--html`) when someone else is editing the file. `--site` is the repo root that holds `portraits/`, `world/`, `assets/` (default: this repo).
- Full run: about 15 to 30 minutes (every room twice, a town walk per takeover case, fight tests). `--quick` skips interiors, the takeover re-walks and the fight tests (about 2 minutes) and so skips R1/R2, E2 and part of E1.
- It does not run the regression or audit suites. Run it next to them, not instead of them.

## How people are found
From the game's own data, never a hard-coded list: `FFF_ROSTER` (outdoor residents, shop table, factions), `FFF_TERR`, side-quest citizens, `FFF_HH` (Showdown players), `CARD_DATA.chars` (enemies, bosses), `BENT_BEAT` / `SPL` (boss eyes strips), `PT_HI`, `PT_POSS`, `ZHI` and `P2_CELFOE` (combo close-ups), `C2CREW`, plus a live census of every Chapter 2 room (painted height, class, position).

`chapters.json` holds only chapter-level rules: controllers, faction colours and enemy ids, the exempt list, block min/max (2/3), spacing (160 px), bubble limits, `hh_seed` story steps, and the manual list. A new chapter adds a key there.

## Output (in `--out`, default `tools/people_check/out/chN`)
- `people_report.md` and `people_report.json`: FAIL, WARN, INFO, pass counts, manual items.
- `sheets/people_NN.png`: per person, neutral portrait | possessed portrait | live sprite | battle close-up. Look for a sprite that doesn't match its portrait, a smiling possessed face, MISSING cells.
- `sheets/bosses_NN.png`: each boss and sub-boss's eyes close-up and hi-res portrait at phone width.
- `sprites/`, `census.json`, `discovered_meta.json`, `roles_art.json`: raw data behind the report.

## Checks
| ID | What | Tag |
|---|---|---|
| P1 | person drawn but in no registry | auto |
| P2 | person drawn twice on one map | auto |
| P3 | random-spawn code for people (`c2Npc` + `Math.random`) | auto |
| P4 | named person on more than one map | auto |
| S1 | smaller than Sota | auto |
| O1 | street block has 2 to 3 residents | auto |
| O2 | at most 3 per block | auto |
| O3 | residents 160 px apart | auto |
| O4 | not on a door, lantern, gate or exit landing | auto |
| O5 | against a building wall (warns when the wall isn't a `C2W.bld` building: stalls, rails) | auto, confirm on sheet |
| R1 | shop has its own regulars besides the keeper | auto |
| R2 | regulars are the same on a second visit | auto |
| B1 | talk bubble centred just above the painted head | auto |
| C1 | look, lines and portrait follow the controller (each boss, then freed) | auto |
| C2 | exempt people never turned | auto |
| C3 | lines name only the current controller | auto |
| C4 | a takeover never adds or removes people | auto |
| C5 | called-in faction and faction colours match the standard | auto |
| C6 | exempt list in the game matches the standard | auto |
| A1 / A2 | neutral / possessed portrait file exists | auto |
| A3 / A4 | boss and sub-boss eyes close-up / hi-res portrait exist | auto |
| A5 / A6 | combo close-up faces / battle figure exist | auto |
| E1 | enemy faction matches the street or base it stands in | auto |
| E2 | bumping an enemy loads that enemy | auto, sampled |
| E3 | enemy has its own move or an Elite move | auto |
| E4 | enemy or boss is named in `GAME_BALANCE.md` | auto, names only |
| E5 | every enemy type in `chapters.json` (factions enemy + variants + `enemy_types`) has a body build in `tools/body_builds/builds.json` (types or game_ids); runs before the browser starts, also in `--quick` | auto |
| A9 | Ch2 enemy fight face (`world/zhi/f351_<id>_hi.webp`) reads as a grown man: eye height <= 0.024 H, iris height <= 0.013 H, eye width <= 0.20 of face width; FAIL over, WARN if unmeasurable; `grown_ok` / `a9_not_adult` in chapters.json; runs before the browser, also `--quick` / `--art-only`; `--a9-files` measures given files | auto |
| C1 iris | possessed portrait shows an iris instead of an empty glow (lit blob narrower than 0.19 of the eye distance); WARN; `poss_iris_ok` in chapters.json | auto |
| H1 | Showdown challenger box gold while they have money | auto |
| H2 | a hand-held item is unique to one person; the only repeat allowed is a boss's possessed look on that boss's own citizens (Gōda's basket, Jin's coins). Painted-in items are listed in chapters.json painted_held | auto |

Everything else in the standard (portrait-to-sprite match, art quality, facings, idle habits, line content, scenes, music, balance numbers) is **manual**: see the report's "Manual items" and the sheets.

## Limits
- The town census samples a grid of waypoints from a fresh start; people who only appear after story steps are seen only where `hh_seed` triggers them.
- O5 knows only the `C2W.bld` outlines.
- E2 samples a few enemies and may miss ones that must chase you first.
- The report is a to-do list for a human, not a pass/fail gate by itself: read the sheets.
