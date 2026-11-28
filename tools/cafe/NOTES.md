# v6568-cafe — Erik t722u (Ch1 cafeteria playtest)

Branch `v6568-cafe` off `v6567-rc` (b7a09ec). Worktree `/workspace/v6568/cafe`.
Not pushed. FFF_BUILD not bumped. Do not publish.

## Patrol look-back
Guard walk is 81 px/s (1.4× the old 58). At every loop corner he telegraphs for 0.3 s
(a "?" bubble and a slight head-turn), then turns around so the cone sweeps behind
him and holds that look-back for 1.0 s, then turns onto the next leg. Doorway
landings stay safe to peek from. First front-spot still barks BACKUP! and calls 4
Ch1 foes (bully3 / bully4, their own art and portraits). The spot count is saved
in `cafS().sp[key]`; a second spot after a flee or re-entry calls the same
reinforcements again. Unseen from behind is still a solo fight. No new always-on loop
(still inside `dgFrame` only).

## Cone after defeat
`dgAfter` now calls `grdConeOff`, which removes the `.wgcone` element and clears
detection. `cafPop` also sweeps leftover cones. A resolved guard (`S.f['g'+room]`)
does not spawn, so the cone stays gone after leaving, re-entering, or save/load.

## Flour sacks
The letter "F" stamped on the cream sacks in the Loading Dock and the Bakery was a
flour mark, but it was unreadable on a phone. Each sack now has a stitched tag with
a handmade wheat ear (小麦粉). Those are the only two rooms `P_sacks` is used.
Repainted `world/cf_dock.webp` and `world/cf_bakery.webp`.

## Crate- and hurdle-carry animation
The first-aid wall box already had handmade reach/lift sheets (`wkitryo_*`,
v6.5.32 `afd0b2e`); crate and hurdle carry did not — they used a static
`.wcarry` overlay on the normal walk. See `/workspace/v6568/review_cafe/CARRY_WHY.txt`.

This branch adds 8×4 carry walk sheets (prop held at the chest, arms gripping it,
bobbing with the stride) for school plus every `of_*_walk` in this tree
(hoodie, rider, suit, sukajan, peacoat, oilskin, mariner, yankii, yankiis, yankiil;
Ryo and Aoi):

- Crate: `world/{ryo,aoi}_carry.webp`, `world/of_{ryo,aoi}_*_carry.webp`
- Hurdle: `world/{ryo,aoi}_hcarry.webp`, `world/of_{ryo,aoi}_*_hcarry.webp`

`place()` selects `_carry` or `_hcarry` from `W.carry`; `cafCarryEl` / `fldCarryEl`
drop the floating overlay when the sheet exists. `OF_SH` includes both gaits.

Missing (not in v6567-rc / `OF_KEYS`, no walk sheet here): Syndicate Runner
(`kitsune`), Yu Happi (`yuhappi`), Night Run (`nightrun`). Paint those when the
tourney uniforms merge, by re-running `tools/cafe/paint_carry.py`.

## Tests
`tools/baseexp/test_baseexp.py` section K (look-back timing, 2nd-spot count,
cone gone after win + re-enter + reload, carry/hcarry keys + gait). Default SECT now
includes K. Existing G/R/… cases are kept (first-spot BACKUP! unchanged).

## Perf (SET=2 vs live 2e63b0c, 2026-11-28 America/New_York)
Interleaved, 2 reps, 1x and 4x. Patrol rooms + crate-carry walk (Dock) + hurdle-carry walk (Showers).
Gates: rooms 55+ fps, walks 50+ fps, 4x heat ≤ +5 vs live. All passed.
Min branch fps: 59.4 rooms, 59.3 walks (crate_carry_walk at 4x). Worst mean 4x heat delta: +1.0 (bakery_guard). Crate-carry 4x heat −0.4; hurdle-carry 4x heat −3.2.
Raw: `/workspace/v6568/review_cafe/perf_set2.json`.

## Open
Carry/hcarry sheets for kitsune, yuhappi, and nightrun wait until the tourney uniforms merge, then re-run `tools/cafe/paint_carry.py`.
