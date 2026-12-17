# codex_check

Checks the Codex (Menu → Codex) against `docs/CODEX_STANDARD.md`. Report-only: it never edits the game and never writes `index.html`.

## Run

```
cd <repo>
python3 tools/codex_check/codex_check.py --static            # Tier 0 + 1 only (one headless boot, ~15 s)
python3 tools/codex_check/codex_check.py --quick             # + Tier 2 on one save, Ch 2 filter only
python3 tools/codex_check/codex_check.py --jobs 4            # full run: 4 saves × 5 tabs × Ch 2 / Ch 1 / All (~1 min)
python3 tools/codex_check/codex_check.py --accept            # record the golden snapshot (only once Erik approves the build)
```

Options:
- `--out DIR`: report and screenshots (default `tools/codex_check/out/`; never commit `out/`).
- `--index FILE`: check a copy of index.html (use this when someone else is editing the file).
- `--codex2 FILE` / `--ui FILE`: inject a prep CODEX2 table / Codex UI module before checking (prep mode).
- `--source-only`: Tier 0 source scan only, no browser.
- `--meta FILE`: CODEX2 metadata used in legacy mode (default `prep/codex_design/CODEX2_DATA.js`).

Needs Python 3, Playwright with Chromium, Pillow and node (use `/workspace/pwenv/bin/python3` on the box). It starts its own HTTP server on a free port and its own Chromium, at 390×844 with touch. Exit code 1 on any FAIL.

Modes (picked automatically): **live** (the game already has CODEX2), **prep** (`--codex2` given), **legacy** (old Codex; rows measured against CXD / V630_* as a baseline).

## Files
- `codex_check.py`: CLI. `cxlib.py`: all checks. `registry.js`: runs inside the booted game and rebuilds every Codex-worthy entity from the live tables (CD.chars, NM, FFF_ROSTER, FFF_CHAL, FFF_HH, INT, C2R, FFF_C2QUAD, FOODS and every priced shop table, GEAR, HERB, PH_MAT, SODAS, HOWTO, HELP, C2TECH, OPN). `rules.json`: chapter regexes, menu labels, naming rules.
- Output: `report.md`, `report.json`, `registry.json`, `tier2.json`, `<save>_<tab>_<ch>.png`, `<save>_<tab>_detail.png`, `golden.json` (with `--accept`).

## Checks
| ID | Tier | What |
|---|---|---|
| T0 | 0 | Source scan: unlock calls, helpTip ids, menu paths in text, "Sota Arai" in dialogue (WARN) |
| K0 | 1 | CODEX2 table and the 5-tab Codex are present |
| K1 | 1 | Every Ch1/Ch2 fighter (CD.chars, g twins and _j folded) has an Enemies row |
| K2 | 1 | Every cxAdd / v630Visit / cxNote target resolves; no dead, stale or unlisted ids; aliases and skips valid |
| K3 | 1 | Every room (INT) and street has a Places row or a declared parent |
| K4 | 1 | Every place row can actually unlock (rooms, street, flag or a literal call) |
| K5 | 1 | Every named NPC (NM, roster, challengers, Showdown, students) has a People row or a skip reason |
| K6 | 1 | People/Enemies portraits resolve to a real, non-blank, non-possessed file |
| K7 | 1 | Names match the game; naming rules (no emblem, Minato only a place, Arai Sota, title, macrons, plain language) |
| K8 | 1 | Every menu path in game text matches the real menu |
| K9 | 1 | Every How to Play page, HELP tip, helpTip id, technique and gang move has a Guide row |
| K10 | 1 | Every row has ch; Ch3 stays out |
| K11 | 1 | Every old SAVE.cx key maps to a row; cxSeen() and cxBackfill() exist |
| K13 | 1 | blurb / role / hint / group present; plain text; no numbers in blurbs; ≤280 chars |
| K14 | 1 | Unlock hints never name the person or place |
| K15 | 1 | Every snack, shop dish, drink, heal, material, outfit, gear and key item has an Items row |
| K12 | 2 | Header n / m equals the rows listed; tab badges add up |
| K16 | 2 | Layout at 390×844 for every tab × chapter × pill: no overflow, taps ≥44 px, text ≥11 px, images load, no cut-off names, no undefined/NaN |
| K17 | 2 | Detail view: heading, hero portrait, Show on map lands on a pin; locked rows show ??? + hint; old saves backfill |
| G1 | 3 | Nothing removed since the last accepted golden |
| G2 | 3 | New ids since the golden ("new this release", WARN) |

**Never loosen a check to make something pass.** A new entity in the game fails K1/K3/K5/K9/K15 until someone writes its CODEX2 row.
