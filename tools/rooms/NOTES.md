# v6568-rooms — Ch1 cafeteria + storehouse side-quest last box (Erik t728u / t731u)

Branch `v6568-rooms` off `v6567-rc` (`b7a09ec`). Worktree `/workspace/v6568/rooms`.
Not pushed. No version bump. Do not publish. CAF_GRD patrol logic is untouched
(v6568-cafe is still working those guards).

## Design
Side quests `sq_riku` (Cafeteria) and `sq_yuto` (Storehouse) unlock after the
main clear. After `dgMarkRefill`, roamers come back. Erik could fill the last
tracker box (n9Slam N/need) from the original 3 rooms without visiting the
expansion.

- Add 1 roamer to rooms that already had 2 (line, kitchen, lockers, trainer).
  Bay keeps 2 during the main quest so the arrival pair stays a pair; the 3rd
  is refill-only (`foesRf`).
- Add 2 post-clear roamers (`foesRf`) to rooms that were empty on the side
  quest: dining, cooler, dock, dish, bakery, track, booth. Crate-room `foes`
  stay `[]` so Lunch Duty still has only the quest guard. Track/booth stay
  empty while Bando is on the oval / the lever is in play.
- Cage and Showers stay at 3 (already above the "1–2, barebones" complaint).
- Safe rooms (Staff, Coach's Office) stay empty.
- Raise `SQDEF.need` from 3 / 4 to 10 for both quests, and the offer lines
  to "Clear ten." Old 3 rooms after the refill sum to 8, so the last box
  needs at least one expansion room. The full set is 16 (cafe) / 19 (field).
- Existing Ch1 types only: cafe `bully3`/`bully4`, field `bully1`/`bully2`.

`dgFoeSpots(dg, R)` (next to `dgRefilled`) is `(R.foes||[]).concat(refilled && R.foesRf)`.
`cafPop` / `fldPop` use it. Easy to rebase onto `v6568-cafe`.

## Tests
- `tools/rooms/test_rooms.py` — table, placements (`okAt`), main-quest
  guard-only crate rooms, bay pair, post-refill counts, last box from the
  old 3 rooms vs the full set, same in NG+.
- `tools/baseexp/test_baseexp.py` — R4, H1 (trainer 3), Q kills, HURDLE_ROAM
  updated. `tools/lockeramb/test_lockeramb.py` — A9 lockers 3, D1/D3 bay refill 3.

## Media
`/workspace/v6568/review_rooms/` (for the later review batch).
