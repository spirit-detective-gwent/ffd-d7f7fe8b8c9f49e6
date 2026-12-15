# tools/body_builds: the locked enemy body builds

Erik approved four enemy body builds on Dec 15, 2026 (t2537u to t2542u): **Student, Adult, Heavy, Giant**. The point is that the overworld ambush and Alley Cat moves work the same on every enemy, including the ones still to come in Chapters 3 to 5. The Alley Cat is **one** two-person animation (the FFF_TD3 enemy cut-out puppet) with **three tunings: Student, Adult and Heavy**. Giants, bosses and sub-bosses are not ambushable. This covers people only, never furniture or props. A new build needs Erik's OK. The rule itself is in docs/PEOPLE_STANDARD.md, under "Body builds".

Files:
- builds.json: the builds, every type's tag and its measured points.
- measure.py: the one measurement. sprite_check C13 uses it, and move scripts should use it too.
- This README.

## Units
All lengths are **game px**, as the game draws the person: sheet px x 86 x k / 272. Here 86 is SPH, k is the type's draw scale (draw_k, which comes from C2K in index.html, or 1 in Ch1), and 272 is the sheet cell height. Points are measured from the **sprite anchor**, the bottom-centre of the cell, where the game puts the sprite's x, y. x points right and y points **up**. Flip x for a mirrored sprite.

## builds.json
- builds.<B>, where B is STUDENT, ADULT, HEAVY or XL (shown as Giant):
  - name, ambushable (false only for Giant) and alley_cat_tuning (Student, Adult, Heavy or null).
  - height_px: target and band. torso_width_px: target and band. This is the body width.
  - width_over_height.
  - Head, shoulder and waist as shares of the height. feet_gap_px.
  - members and reference_members.
- types.<art id>, one per art look (world/<art>_*.webp):
  - name, chapter, build.
  - role: enemy, sub-boss, boss or reference. Reference means the players or Club Kitsune staff, shown for scale only.
  - ambushable: true only for an enemy whose build is not Giant. alley_cat_tuning.
  - draw_k and stand_sheet.
  - height_px, body_width_px, bbox_width_px, feet_gap_px, height_by_facing_px.
  - points: head_top, head_centre, shoulder, shoulder_half_width, waist and feet.
- game_ids: maps a game id (CARD_DATA, roster or chapters.json, e.g. c2_punk or c2_bosoD) to the art ids it is drawn with (c2_punkY1/Y2/Y3, c2_bosoK2).
- check_rule: feet gap band 0 to 6.5 px, side and back views within 4% of the front.
- outliers and findings: from the measuring pass, which is in prep/body_builds/NOTES.md.

## How a move script should read it
1. **Resolve the enemy.** Look up the game id or art id: types[id], or else types[game_ids[id][0]]. A group fight shows the look of the man engaged (Punk Y1, Y2 or Y3), so use that look's art id. Then:
   - If ambushable is false, don't run the move. That means a boss, a sub-boss, a Giant or a reference.
   - Otherwise pick the Alley Cat tuning from alley_cat_tuning (the type's build).
2. **Place hits from the points, scaled by the live sprite.** The points are at the type's normal draw_k. If the sprite is drawn at another scale (s.k differs from draw_k), multiply by s.k / draw_k. Aim at points.head_centre or points.shoulder, never at a fraction of the cell.
3. **Use body width, not the bounding box.** Held job items (crate, wrench, deck, towel) and wide arms inflate the bbox. For example, the Rider Mechanic's bbox is 41 px but his body is 32.6 px. Use body_width_px or points.shoulder_half_width for grab and contact distances.
4. **The feet gap is not 0.** Feet sit 0.9 to 5.7 px above the anchor, depending on the type (feet_gap_px, points.feet). Ground a throw, a landing or a lift on anchor y minus feet_gap, or the enemy floats or sinks.
5. **Check the stand picture against the sheet before you trust either.** A standing enemy is often drawn from its tight-cropped <id>_map stand picture, which fills the whole sprite box. Moves play the 208x272 sheet frames (walk, hurt, kn, lie). The two are not the same size:
   - In Ch1 the stand picture is about 10% taller than the sheet figure (median).
   - In Ch2 it is about 7% shorter, and up to 16% shorter (Door Man 0.84, Punk Y1 0.85).
   This was found from pixels and the draw rules, not played live. Before the move starts, compare the live element's drawn height with height_px. If the move swaps from the stand picture to sheet frames, expect the jump and hide it, for example by swapping on the first hit frame. Do not tune the move to the stand picture.
6. **Side and back views** are within 4% of the front for every current type. Three are exempted as LEGACY in tools/sprite_check/sprite_check.json: c2_suitK1, c2_suitK2 and bouncerK. A move seen from the side can use the same points.

## Commands
python3 tools/body_builds/measure.py              # every type: numbers + fit, exit 1 on a misfit (LEGACY exemptions are shown, not counted)
python3 tools/body_builds/measure.py c2_punk      # by game id or art id
python3 tools/body_builds/measure.py --write      # refresh the measured numbers and points in builds.json after an art change (tags and bands are never rewritten)
python3 tools/sprite_check/sprite_check.py world/<id>_idle.webp --only C13   # the build-fit check alone

## Adding a new enemy (Chapters 3 to 5)
1. Draw it to fit an existing build. Don't resize old art to fit; the checks never resize anything.
2. Add types.<art id> with its build, role and draw_k, add game_ids.<game id> if the ids differ, and run measure.py --write.
3. List the game id in tools/people_check/chapters.json, either as a faction variant or in enemy_types. people_check E5 FAILs an enemy type that has no build.
4. Run sprite_check on its sheets. C13 FAILs an untagged enemy stand sheet, or one outside its build's bands.
5. If it fits no build, stop and ask Erik. A fifth build is his call.
