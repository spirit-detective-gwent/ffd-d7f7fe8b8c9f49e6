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

## Results (2026-11-28, America/New_York)

- `tools/rooms/test_rooms.py` 22/22 (counts, okAt, last box from the old 3 rooms vs the full set, same in NG+)
- `tools/baseexp/test_baseexp.py` 67/67 (R4 / H1 / Q updated)
- `tools/lockeramb/test_lockeramb.py` 29/29 (A9 lockers 3, D1/D3 bay refill 3, arrival still a pair, NG+)
- `verify_wired` from `/workspace/v6560-review/portraits` PASS (ckCage/cashier note unchanged)
- Perf vs live `2e63b0c` (`/workspace/v6566/live`), 2 interleaved reps, post-refill side-quest state: `tools/rooms/perf_rooms.py`. Live cannot `cafGo`/`fldGo` into the GGD-89 expansion rooms (throws `reading 'base'`), so those rooms are branch-only; same-room compare is line/kitchen/dining/bay/lockers/track and the two walks.
  - Native 1x: branch 59.6–60.0 fps. Heat vs live −0.7 to +0.8.
  - 4x: rooms and walks 59.0–60.0 fps (gates 55+ / 50+). Mean heat vs live −3.8 to +3.4 (lockers_room +3.1, track +3.4). One track pair was +5.1 (live heat 7.3 that rep); the mean stays under +5.
- Media: `/workspace/v6568/review_rooms/` (strips + raw). Perf log: `/workspace/v6568/review_rooms/perf.json`.
