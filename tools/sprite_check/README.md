# tools/sprite_check

The automated half of the "Sprite frame quality" and "Body builds" sections of `docs/PEOPLE_STANDARD.md` (Erik, Dec 15, 2026, pt2525u). It checks any new or changed sprite frame: board sheets (4x4, 8x4, 12x4 grids of 208x272 cells), sit sheets, lie strips (672x128, 2 frames), single frames and props. Report-only; it never edits art.

## Usage
```bash
cd /workspace/ch2-combined/wt
python3 tools/sprite_check/sprite_check.py <files or dirs> [--ref <original sheet>]
#   --ref F        original sheet(s) of the same character (repeatable). Default: found in world/ by name
#                  (the stem is cut at '_' until <id>_idle|walk|rdy|hurt|kn.webp exists)
#   --world DIR    where originals live (default: world/)
#   --config F     thresholds (default: sprite_check.json)
#   --contact PNG  contact sheet of every FAIL frame beside its original (default: out/fail_contact.png)
#   --review PNG   compact review sheet, worst 2-4 frames per failing file (default: out/fail_review.png)
#   --json OUT     every result, exempt ones included
#   --only C1,C3   run some checks only
#   --kind figure|prop   force the treatment (default: figure if an original is found or the sheet has 4 rows)
#   -v             PASS lines too
python3 tools/sprite_check/selftest.py   # proves every check fires (about a minute)
```
Output lines: `FAIL C# <name> <file> row N (facing) frame M [rXcY]: message`, `EXEMPT ... [reason: ...]` and `INFO`. Exit code 1 on any FAIL. Needs python3 with numpy, scipy and Pillow (the system python3, not /workspace/pwenv).

## The 13 checks
| | Check | FAILs when |
|---|---|---|
| C1 | Shrunk copy | the frame's silhouette (bbox-normalised 40x56, flips too) matches another frame of the sheet or the original with IoU >= 0.88 at scale <= 0.92 |
| C2 | Not fully drawn | blank frame; area < 45% of the row median; small holes inside the figure whose rim has no outline (>= 30 px); a straight cut edge with no outline >= 10 px |
| C3 | Cut off | >= 3 opaque px on the cell edge. Props: only a soft (fading smoke/glow) edge of >= 20 px. Allowed edges per file pattern in `C3.allow` (lie strips' bottom, tight-cropped _fig/_map) |
| C4 | Broken / split | figure in >= 2 big pieces (>= 40 px and >= 4% each). Props: a thin empty seam across a solid object into two aligned halves |
| C5 | Discoloured | > 12% of body colour not in the original's histogram, or mean S/V outside the original frames' range +-0.06 |
| C6 | Fuzzy / blurry | >= 60 semi-transparent (alpha < 235), non-dark px inside the figure (dark soft shadows allowed). Figures only |
| C7 | Stretched limb | a limb (or held item) reaches out from the body core further than allowed, measured as a fraction of the character's standing height: allowed = max(0.30, 1.2 x the longest reach in the original sheets + 0.02). The core is the figure opened with a disk of 5.5% of its height (4-12 px), so compact sprites get a real baseline. Also FAILs a figure taller than 1.06x the tallest original + 3 px. Skipped for lie/crawl/ko strips (no lying original) |
| C8 | Floating held item | a declared item (`items`: colour, skin colour) touches fewer than 4 hand px within 3 px |
| C9 | Feet jumping | bbox-bottom spread in one row > 3 px (walk 5 px; run/ko/lie/fall sheets skipped) |
| C10 | Outline mismatch | boundary colour > 40 from the original's outline colour, or thickness outside 0.6-1.6x the original (or +-1.2 px) and outside the game's 2.4-4.5 px |
| C11 | Halos / stray px | >= 40 faint px away from the figure, or >= 2 isolated specks (props: halo x8, no specks) |
| C12 | Copy-paste animation | adjacent frames in a row identical (<= 0.8% changed px) for half the row's steps or more |
| C13 | Body build fit | an enemy STAND sheet (`<id>_idle`, else `_walk`, else `_run`) whose id matches `C13.enemy_re` has no build in `tools/body_builds/builds.json` (types or game_ids); or, measured with `tools/body_builds/measure.py` at the type's draw scale, its standing height or body width (not the bbox) is outside its build band, its feet gap is outside 0 to 6.5 game px, or a left/right/back frame 0 is more than 4% taller or shorter than the front. Other sheets of a person (hurt, kn, walk when an idle exists) are not measured. References (players, staff) are skipped |
| C14 | Outfit match across facings | 4-row sheets, upright frames (>= 0.85 of standing height) only. Each facing row is compared to the same facing of the character's idle/walk/run sheets (up to 3). Garment colours = interior colours that hold >= 10% of the original's hip-to-knee band (26-60% of standing height above the feet, colour bins dilated by one). A frame is flagged when the garment colours cover >= 6 points less of the lower-body band (5-30% above the feet) than the original's median for that facing AND the lowest garment row ends >= 5% of standing height higher than the original's. The row FAILs when >= half of its upright frames (at least 2) are flagged. A sheet whose character has no idle/walk/run sheet (and no --ref) skips C14 with an INFO line |
| C15 | Shape and style match (**WARN only**) | per facing row (lie strips: against all facings): outline weight = median thickness of the thin dark lines (dark px not part of a big dark area), and fill flatness = share of the 5 commonest exact colours inside the figure. WARN when the outline is >= 1.35x the original's AND the flatness >= 1.6x; rows whose dark share is >= 0.6 (all-black outfits) are not judged. Message: "possible tube limbs/flat fill: check limb thickness, stray lumps and discs by eye against the original". **Tube-limb signal** (Erik, Dec 16, 2026; 4-row sheets, no original sheet needed): each frame's arms = the figure minus its body core (opening with a disk of 0.055 x standing height, clamped 4-12 px, twice). Each arm is measured along its own long axis in 10 slices (slices 3-9, skipping the fist and the root): width variation (cv), taper from shoulder to wrist, elbow bend of the centre line and edge wobble. Only upper-body arms count: parts that reach the feet line, sit low (centre below 0.58 of a standing figure; kneel and sit sheets are measured against the character standing), are longer than 0.6x, narrower than 0.07x the standing height, shorter than 1.7x their width, or are a head/hat on the body's centre line are skipped. WARN when all four look like a tube at once: cv < 0.045, |taper| < 0.08, bend < 0.006, edge < 0.015. Message: "tube limb: uniform thickness/no taper" with the arm's place, size and the four numbers. Thresholds in `C15.tube` of sprite_check.json. Never fails the run |

## Sheet-type rules (config, printed as INFO every run)
These narrow a check only where it does not apply; the thresholds themselves are not loosened.
- **Run sheets** (`run`): C9 is skipped, a run bounces on purpose (`C9.skip_states`, with ko, lie, lie_burn and fall).
- **Walk sheets** (`walk`): C9 tolerance 5 px instead of 3, a walk bobs a step (`C9.state_tol`).
- **Sit sheets** (`*_sit*`): the bottom edge may be touched, the figure sits on the seat line (`C3.allow`); C1 skips the front and back rows (rows 1 and 4), where a seated figure is naturally a shorter copy of the standing silhouette; the side rows are still checked (`C1.skip_rows`).
- **C7 baseline (calibrated Dec 15, 2026):** the limb test runs on every figure. Reach is measured from the body core to the limb tip and divided by the character's standing height from the originals (not the frame's own height, which would fail every kneeling reach). The 0.30 floor and the 1.2x / +0.02 margin were set so all 91 sheets of the good set and the 60-sheet sample pass (the widest real poses are the Syndicate suits' hurt frames, about 0.37, allowed by their own originals), while the selftest's pulled-out arm (0.32 against an allowed 0.30) FAILs.
- Lie and burnt lie strips may touch the bottom edge; tight-cropped `fig` / `fig_down` / `map` images may touch any edge; files with no original that are not 4-row sheets are treated as props.

## Config and exemptions
All thresholds live in `sprite_check.json`. Never loosen one globally: exempt the single frame instead, with a reason that is printed every run:
```json
{"file": "aoi_rdy.webp", "frame": ["r1c0", "r1c1"], "check": "C3", "reason": "LEGACY ..."}
```
`frame` is `rXcY` (0-based), `rowN` (1-based), `*` or a list; `check` is a code or `*`. Current exemptions: minimap _map figures (C1, scaled by design), the burnt sento lie strip (C5/C10, intended), and LEGACY shipped art with real defects to fix on their next redraw: aoi_rdy and aoi_rdy_cap (sword tip clipped), c2_punkY1_kn (hair tip clipped), aoi_sit_annex_cap (hair clipped at the right edge), c2_suitK1_kn r2c3 (shoulder top missing its outline).

**C13 LEGACY exemptions (Dec 15, 2026), all for side-view height only:** `c2_suitK1_idle` r1c0/r2c0 (old file, superseded by N1, sides 6.6 to 7.6% taller), `c2_suitK2_idle` r1c0 (old file, superseded by N2, 4.3%), `bouncerK_idle` r1c0/r2c0 (4.2 to 4.7%). Every other current enemy stand sheet (59 tagged, 463 stand sheets scanned) passes C13 as it is. `--only C13` skips the reference statistics and scans all of world/ in about 20 s.

**C14 / C15 calibration (Dec 16, 2026):** run over every shipped person sheet in world/ (the exact 91-sheet good set and 60-sheet sample lists aren't recorded, so the whole shipped set, a superset, was used). C14: 0 FAILs, and still 0 with the limits lowered to 4 points / 4%; it FAILs the 3010f0dd Gray Coat attack and smash side rows (coverage down 5 to 31 points, hem up 6 to 14%). C15 is a tripwire, not a judge: it WARNs the Gray Coat attack/smash (outline 1.41x, flatness 2.4 to 3.4x) and the Gōda crawl front row (1.41x, 1.73x), and is quiet on the accepted kurogane2_pinned, kurogane2_getup and chinpira1B_hold. Shipped rows come close (tatsumi_idle row 2 1.41x/1.54x, of_aoi_kitsune_rdy_cap row 1 1.41x/1.45x, both measurement noise by eye), which is why it is a WARN. Stray-lump and disc detectors were tried and could not separate bad art from the good set without false positives: those stay a by-eye check (PEOPLE_STANDARD Sprite frame quality item 16). A limb-thickness detector was later made to work as the C15 tube-limb signal (below). `--only C14,C15` skips the colour/outline statistics.

**C15 tube-limb calibration (Dec 16, 2026):** run with `--only C15` over all 1,035 shipped 4-row sheets in world/ (every 832x1088, 1664x1088 and 2496x1088 sheet): **0 tube WARNs**. Getting there: the GGD-405 prototype (prep/ggd405_redraw/work/tube_check.py) was quiet on its 49-sheet sample but flagged 61 of the 1,035 sheets. Looked at by eye, those were heads and tall hats (drummer shako, Aoi carry), thin held items (Aoi's sword, the toll lookout's light baton) and short forearms in kneel/sit frames, so the head, thin-item, length/width and standing-height rules above were added. One real arm is left and is exempted by name: `bully2_rise` r0c3 (Ch1, the padded suit sleeve is drawn the same way on his own walk sheet). It WARNs the known tube redraws: pass-2 Gōda reach (6 frames, front and back raised arms, e.g. cv 0.027, taper +0.05, bend 0.0003, edge 0.004) and pass-2 Kagerō brace (front frames 2 and 4, cv 0.018 to 0.026, edge 0.012 to 0.015), and is quiet on their accepted pass-3 redraws. It does **not** WARN the 3010f0dd Gray Coat attack/smash punch arms: the shipped Gray Coat attack/smash sheets have the same straight, capped arm (same width and measurements), so no shape rule can pass one and flag the other. Those frames stay caught by C14 (FAIL) and the C15 style tripwire (WARN). Limits: arms thinner than 0.07x height (Aoi-thin) and arms merged into a narrow side-view body are not measured; a deliberately straight arm (a full punch) can trip it. It is a tripwire, not a judge: clear every tube WARN by eye at 3x against the same arm on the original.

WARN lines (C15: style tripwire and tube limbs) are printed after the FAILs, go in `--json` with `"level": "WARN"`, and never change the exit code.

## Known limits
Heuristics tuned on prep/bond_art/sprites and the in-game Ch2 sheets. C5/C7/C10 need an original sheet. C8 only knows declared items. Props skip C6/C9/C10 and use softer C3/C4/C11 rules. Always look at the contact sheet as well.
