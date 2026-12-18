# tools/move_check (Gwent Game, Dec 15 2026) - Ch1 Alley Cat + Cheap Shot move check

Scope: `move_check.py` is Ch1. **Chapter 2 (Dec 17 2026, CH2-PLAYTEST-FIX #13):** `ch2_ambush_check.py` covers every regular Ch2 enemy (not Giant / boss / sub-boss): A1 an approved build in `FFF_BODY.T` that matches `tools/body_builds/builds.json`, A2 `opnCheapFoe` / `opnFoeOk` true in a normal state in town and in a room, A3 a live back approach in a Ch2 street and in a room really starts the ambush. Run: `/workspace/pwenv/bin/python3 tools/move_check/ch2_ambush_check.py [--site DIR] [--par N] [--json OUT]`.

## What it checks
`python3 tools/move_check/move_check.py [--keys a,b] [--moves AOI,RYO,CSAB,CSAF,CSRB,CSRF] [--out DIR]`

It runs every Alley Cat move (AOI, RYO) and Cheap Shot move (CSAB Aoi back, CSAF Aoi front, CSRB Ryo German suplex, CSRF Ryo front) on every Ch1 enemy, in the real page through cslab.

Each enemy is measured from his own art: the FFF_SPV puppet draws him and the tool builds an alpha mask in his own sheet pixels. From that mask it takes:
- his head top and his feet
- his body width: the waist run, not the sprite box, so a held wrench never counts

Per move it checks five things:
- **hit**: every scripted contact lands on his drawn body (6 sheet px or less from an opaque pixel). Alley Cats use each hit cue before the KO and the nearest hand, foot or knee.
- **scale**: each grab and strike point sits at the same fraction of HIS measured head-to-feet height for every enemy:
  - pelvis .38-.64
  - chest .56-.86
  - knee .12-.40
- **size**: the first move frame is as tall as his standing world sprite, within 0.93-1.07, so there is no size jump when the move starts.
- **plant**:
  - While a rig foot is on the floor, his lowest pixel stays within -3..+9 px of the floor (feet sit 1-6 px above the ground point). Lifts and throws are meant to be airborne, so they are skipped.
  - At the end, the downed body is flat (0.45 of his height or less) and on the floor.
  - The hero ends standing.
- **sheet**: OUT/sheet_<MOVE>.png holds one impact picture per enemy (hero, enemy, red contact dot).

It writes OUT/move_check.json and OUT/move_check.md, and exits 1 on any FAIL.

Skipped (never ambush or Cheap Shot targets):
- Giants, bosses and sub-bosses
- hc_* card rivals
- the Gray Coats (gw_*), which have no hurt or knockdown frames yet

## Frames for sprite_check
`python3 tools/move_check/export_frames.py LOOK OUTDIR [MOVES] [STEP]` writes every sampled frame as two separate PNGs, each at its own sheet scale:
- the hero (rig, 235 px figure in a 272 cell): `<aoi|ryo>_mc_<MOVE>_f<f>.png`
- the enemy (his own art): `<look>_mc_<MOVE>_f<f>.png`

Then run `python3 tools/sprite_check/sprite_check.py OUTDIR --json .. --contact .. --review ..` unchanged. sprite_check finds each original sheet by name stem.

## Overworld playthrough
`tools/cheapshot/csrec.py OUT WHO SIDE LOOK` plays the real chain in a Ch1 room on the virtual clock: Alley Cat, slow window, tap, dash, Cheap Shot, then KO or battle. Its log shows the window opening, the tap and the end. The v2 previews in /workspace/cheapshot-review/v2/ are those runs.

## Body builds
FFF_BODY now uses the four-build scheme (Student / Adult / Heavy / Giant):
- The ONE Alley Cat and Cheap Shot animation is tuned per build through P[build]: rig, fill, lift, girth.
- Giant has `amb: false`, so Cheap Shot target selection skips it.

`tools/move_check/body_import.py` copies `tools/body_builds/builds.json` (the other bot's file) into FFF_BODY.J:
- fields: build, ambush, head/shoulder/feet points, body_w, cell_h
- BODY.of() prefers a J row over the measured T table
- head->feet gives the fill; the ground point is not used

The file was **not** on origin/ch2-combined when this was written (Dec 15, about 12:05 PM ET). Run body_import.py after his push.

## v3 additions (Dec 15)
- Contact points: 'fist' band .45-.80 (CSAF f12 / CSRF f11: the catch of his punching fist); 'slam' (CSRB f19.6: his slammed art lands -3..9 px from the floor); 'foreR' + band 'lariat' .62-.92 (CSRF f33.8 clothesline forearm).
- Skipped, not targets: sub-bosses (kurata, mai, bando, mizuno), NPCs (s_boy, cafe_stu), hc_ rivals, Gray Coats, Giants / bosses.
- export_frames.js / move_check.js call FFF_SPV.setMove(F, P) after begin, as the game's TD3 play does, so the contact assist (@@MCHIT) runs in the checks too.
- strip.py KEY MOVE WHO OUT.png f1,f2,... [zoom] [cols]: a pose strip painted with the game's own paintCS. c2where.py: where sprite_check's C2 run is.
