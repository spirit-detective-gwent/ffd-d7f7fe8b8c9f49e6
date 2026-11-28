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

## Crate-carry animation
Erik was shown a review of Ryo "carrying," but it was never a hand-drawn hold
sheet: see `/workspace/v6568/review_cafe/CARRY_WHY.txt`. This branch adds real
8×4 carry walk/idle sheets (crate held at the chest, new arms gripping it):

- School: `world/ryo_carry.webp`, `world/aoi_carry.webp`
- Outfits with walk sheets in this tree: hoodie, rider, suit, sukajan, peacoat,
  oilskin, mariner, yankii, yankiis, yankiil (Ryo and Aoi each).

`place()` uses the `_carry` gait while a crate (not a hurdle) is held; `cafCarryEl`
drops the floating `.wcarry` overlay when the sheet exists. Hurdle carry is
unchanged (still the CSS overlay). `OF_SH` includes `carry`, so `ofApply` swaps
the school sheet for the equipped outfit's sheet.

Missing (not in v6567-rc / `OF_KEYS`, no walk sheet here): Syndicate Runner
(`kitsune`), Yu Happi (`yuhappi`), Night Run (`nightrun`). Paint those when the
tourney uniforms merge, by re-running `tools/cafe/paint_carry.py`.

## Tests
`tools/baseexp/test_baseexp.py` section K (look-back timing, 2nd-spot count,
cone gone after win + re-enter + reload, carry keys + gait). Default SECT now
includes K. Existing G/R/… cases are kept (first-spot BACKUP! unchanged).
