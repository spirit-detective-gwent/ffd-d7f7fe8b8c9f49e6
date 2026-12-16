# tools/building_check

The automated half of `docs/BUILDING_STANDARD.md`. Run it on every new or changed building, base, shop or interior before showing Erik, and on every base and shop during the final audit before publishing.

It is report-only and never edits the game.

## Usage

```bash
cd /workspace/ch2-combined/wt          # or any folder holding index.html + its asset folders
python3 tools/building_check/building_check.py --building masa_depot              # type from buildings.json
python3 tools/building_check/building_check.py --building kissa_gekko --type shop
# options
#   --site DIR       folder that holds index.html and its asset folders (default: the worktree root)
#   --out DIR        output folder (default tools/building_check/out/<id>; out/ is rebuildable, not committed)
#   --type base|shop override the registry type
#   --no-fps         skip the per-room FPS + footstep sample
#   --setup-js JS    extra save-state JS run after boot (one-off setups)
#   --state STATE    a test save from the shared building kit (FFF_BKIT, GGD-371), e.g. fresh, before_boss, after_boss+nails, ledger; the page is loaded with ?bkit=1
python3 tools/building_check/sheet.py out/<id>/report.json   # rebuild the contact sheet only
python3 tools/building_check/building_check.py --stakes-only [--building ID]   # Building stakes only (section 19): static, no browser, seconds
python3 tools/building_check/stakes.py [--building ID] [--json]               # the same check directly
python3 tools/building_check/props.py --building ID [--extra FILE]            # Prop readability only (section 20): paints the room art, no full run; crops go to review/props/
python3 tools/building_check/collision.py --building ID | --all [--no-walk]  # Furniture is solid (section 21): collision grid + real walk probe per declared footprint; --all runs every base
```

A base takes about 5 to 8 minutes and a one-room shop about 1 to 2 minutes. It starts its own HTTP server on an OS-picked port and its own headless Chromium, and closes both when done. It never kills other processes.

**To check a copy while someone else edits index.html**, make a folder holding a copy of index.html (for example `git show HEAD:index.html`) plus symlinks to the worktree's asset folders, and pass it as `--site`.

## Output (in --out)
- `report.md`: verdict, failures, warnings, passes, the "needs eyes" list and exactly what ran.
- `report.json`: every check with its data, discovered rooms and door edges, stages, the Map read and per-room data.
- `contact_sheet.png`: one tile per room (a screenshot at the landing point plus a full-room schematic showing the walk grid, prop blocks, doors, sparkles, interactables without a sparkle, enemies, NPCs, invisible-wall candidates and unreachable spots), plus the Map, plus every battle stage next to the enemy's in-building sprite with the measured feet rows.
- `shots/`: the raw screenshots.
- `../stages_seen.json`: perceptual hashes of every battle stage seen, used to flag a stage reused across buildings.

## Adding a building
Add an entry to `buildings.json`:
- `entry`: the room key (`c2Room()`) you land in.
- `town_spot`: the town door spot id.
- `seed_rooms`: only rooms that a plain door can't reach in the checked state.
- `crew`: a regex of the only enemy ids allowed inside.
- `boss`, `state_keys`: the save keys of the building, removed for the old-save check.
- optionally `town_marker_ids`: extra street-door / door-guard tag ids in the town (for example the Club Kitsune `bouncer` tag) that the `doors/no_marker_on_doors` check must find silent.
- `stakes`: the building's stakes system (see the Building stakes check below and `docs/BUILDING_STANDARD.md` section 19).
- optionally `setup_js`, and `stage_floor` (`{"enemy": y, "player": y}` at 390x844) once the stage declares its floor line.

Everything else (rooms, doors, landing points, spots, interactables, sparkles, enemies, rest spot, menus, food items) is discovered from the game's own data. It reads `INT`, `C2R`, spot lists, `W.tagL`, `W.dgF`, `FFF_MDEP.crew()`, `FFF_HPC.posts`, `FFF_GLINT` (`GL`), `SHOPS` and the EATG item table, and activates every door-like spot or tag the way the player does (stand at its point, then `tagTap` or `c2Act`).

## How the main checks work
- **Doors:** every candidate door in every room is activated. A room change counts as a door, and must show a fade signal (the `intFade` hook, the `world:int:fade` event or `#wifade.on`) and a door-type sound. The landing must be clear for both Ryo and Aoi (no prop block, at least 30 px off any door rect, `okAt`, Aoi beside Ryo). For each door A→B, a door in B must lead back to A and land at the door you used. Landing at a different door of A that also leads to B is a WARN.
- **Ground:** `okAt` is sampled every 30 px. Walkable inside a prop block is a FAIL, walkable outside the declared floor is a FAIL, and blocked cells on the floor far from props are a WARN (invisible-wall candidates). A flood fill from the landing point finds unreachable spots.
- **Enemies:** the visible crew must match `crew`. Enemies within 70 px of a door point fail, as do pairs under 28 px apart. The first fight is lost on purpose to test the loss path. One fight per enemy type is started by walking Ryo into the enemy, and the battle's foe id must match the bumped sprite's id. After a win, the room must be the same and free, and the enemy must stay down (re-checked after reload).
- **Doors never get a marker (GGD-385, Erik Dec 14, 2026):** `doors/no_marker_on_doors` runs in every room and at the street entrance. For every door (entrances, inner doors, stairwell doors, door-like tags) it fails on any `FFF_GLINT` sparkle on the door (key or within 24 px of its rect) and on any non-silent tag on it: a chip, a talk bubble, a quest mark or a visible tag element.
- **Sparkles:** interactables are the object tags in `W.tagL` minus doors. Each must have an `FFF_GLINT` entry within 110 px. Tag opacity, borders, box-shadow and visible label text are flagged. Each one is tapped: its line is read from the `scene`/`comment` hooks, and a new animation, a new element or a sound counts as a reaction signal.
- **People:** painted sprite height vs Sota (`IMG.s_boy_map` at the game's sprite size) and talk-bubble gap/centre vs the painted head top.
- **Map:** `pause('map')` is opened in the first and last room, and the floor-plan svg must have one rect per room, plus `.cur`/`.you`, `.safe` and `.boss`.
- **Rest:** with `SAVE.hp=1`, tapping the Rest spot must refill HP.
- **Battle stage:** a screenshot per enemy type, an aHash of the stage's top band compared with other buildings' stages, and a fighter-layer pixel diff to measure the enemy and player feet rows.
- **Shop mode:** menu spots open `#wshop` and close by a real tap on the close button. Every food/drink item must be in the EATG minigame table, launch with `EATG.open` and complete via `EATG.sim`. Its game type is compared with every other shop's items (a shared type is a WARN). If any enemy spawns in the shop, the enemy and battle-stage checks switch on automatically (`shop/fight_detection`).
- **Saves:** with the building's state keys deleted, the building must still load with no errors. Then save in the last room, reload the page and Continue: the landing must be safe and beaten enemies must still be down.
- **Building stakes (section 19, Erik Dec 14, 2026):** static, in `stakes.py`. Each building's `stakes` object in buildings.json must exist (plain shops with no fight and no boss are n/a), have a fail side and an earn side (`win.kind` one of spirit / ally / shortcut / reward_up / fight_edge; keeping what you'd lose is not an earn), a cap, live and recap hooks, at least two triggers plus a boss payoff (the Library bar: Library level or better, Erik t2440u), and every hook string must be found in index.html (inside its `block` markers). More than two Ch2 buildings with boss HP as their only cost is a WARN. Ch1's hush buildings are declared under `_ch1_hush` against the existing hush code and are detected, never edited. Off-screen, still-winnable-at-cap and depth/fun are listed for eyes.
- **Added props are not oversized (section 23, GGD-403, Erik t2601u):** `added_props.py` (+ `added_props.json`). It judges only props that are **new against the baseline** (`BC_BASELINE` / `--baseline REF`, default `origin/main`; use `HEAD` to see only uncommitted additions): elements drawn from an image file added since the baseline, permanent `.ofp` room props, declared props new in buildings.json, and every prop a bond-moment layer builds at runtime (`.bmL .bmE .bmK .bmH`, e.g. M6 `bag_rack` and `gym_door_broken`). Furniture already in the game is never judged (t2519u; it is only the yardstick). Each prop is measured on screen at 390x844 in its live room and compared with **Ryo's standing figure height in that room** (sprite box x 0.904) and with the **median of the same kind of existing furniture in that room** (kind by name: lamp, bin, crate, chair, desk, rack, door). **FAIL** = over the per-kind cap x Ryo (lamp 0.45, bin 0.65, crate 0.75, chair 0.75, desk h 1.1 / w 2.8, rack 1.6, door 2.3, valve 0.55), unless the room has same-kind furniture and the prop is within 1.3x of its median, in which case it is a **WARN**; also **FAIL** at over 1.3x the room's same-kind median. Unknown kinds over 0.55x Ryo are a **WARN** with the ratio. A per-prop **exemption** (`exemptions` in added_props.json) needs a written `reason`, and prints as EXEMPT every run. CSS effects (blend modes, radial glows, night washes, SVG strokes) are not props and are not judged. building_check runs it per room (all rooms of the building); moments are staged only by the script: `python3 added_props.py --moments all|c2_ledger,c2_eve,...`, `--room ckoff,gym`, `--selftest` (old bin 46x77 and lamp 40x56 must FAIL, the permanent office pair and an existing izak stool must pass). Exit 1 on FAIL.
- **FPS:** a 4 s rAF count while walking in each room. Headless SwiftShader is not a phone, so a release still needs the real 390x844 check.

## Limits
- It runs in one save state per run: a fresh Chapter 2 start plus `setup_js` and/or `--state` (kit test saves from `FFF_BKIT`: fresh, before_boss, after_boss, each crew route, the casino stages). Run it once per state you need to cover. The kit and its jump-to-room entry are described in `docs/BUILDING_STANDARD.md` (Process 1 and 3).
- Rooms are reached by `c2Go` when a door is locked in the checked state; the report says when that happened. Story-gated doors that need a quest step show up as "door candidates that did not open".
- Corruption-vs-controller, liveliness, art quality, stage "aliveness", props overlapping fighters, shortcuts, signposting, level ramp and boss/after-boss music are listed for eyes, not judged.
- The feet check needs a declared floor line per stage (`stage_floor`). Until stages declare one, it reports the measured rows for review.
- Bubble and size checks only see NPCs on screen at the landing camera.
