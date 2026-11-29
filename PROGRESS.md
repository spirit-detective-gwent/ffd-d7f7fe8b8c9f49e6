# v6568-crewpose (GGD taken-turf crew posts)

Worktree: `/workspace/v6568/crewpose` on `v6568-crewpose`, from `v6567-rc` (`b7a09ec`).
Tip: see `git log -1`. Do not push. Do not bump. Do not commit to `v6567-rc`.
Compatible with `v6568-turfevents` (`b626eef`): posted sprites still get `s.qsfr`, so they stay protected and events still will not spawn on a won street.

## Cause

After a Four Corners street is won, `FFF_QS.posts()` spawned two `c2_punk` NPCs at `z.posts` and stood them with `waddle(..., i ? Math.PI : 0)` — a stiff pair facing each other.

- **West Street** `[1735, 2225]` / `[1840, 2232]` sat on the asphalt lane (`asph [1700, 1980, 1880, 3300]`), facing each other by the Coin Laundry.
- **Hotel Row** `[1690, 965]` / `[1985, 965]` stood mid-plaza in front of Kitsune Hotel, same facing pose.
- Wagashi, the west wall, and the Kitsune-no-Yu door used the same military setup.

## Fix

Each won street (except Lookout Corner, which keeps its own walking pair) now posts a loose pair against a wall or storefront, off the walk lane and clear of doors and Rei's stall at `[1680, 2540]`.

| Street | Posts | Poses |
|---|---|---|
| West Street | `[1678, 2236]`, `[1688, 2292]` (Coin Laundry wall, west sidewalk) | lean, squat |
| Hotel Row | `[1696, 866]`, `[1756, 878]` (hotel south wall, west of the door) | lean, phone |
| Wagashi Row | `[2666, 3168]`, `[2654, 3224]` (Wagashi west wall) | lean, sit |
| West wall | `[186, 1088]`, `[208, 1264]` (plaza west edge) | lean, squat |
| Kitsune-no-Yu door | `[436, 866]`, `[468, 886]` (Fox Mart facade, east of the door) | lean, phone |

Poses reuse the existing idle and kn sheets. Lean is a foot-pivot rotate through the existing `place()` `s.sq` hook. Squat / sit use the handmade kn sheet (sit is a slightly lowered squash). Phone is the idle plus a tiny in-engine handset on the sprite. A light glance rides the existing 1 Hz `FFF_QS` sweep on `c2Frame`. No new rAF, interval, or baked sheets.

Not tappable (no new tags). `qsfr` is still set.

## Tests

- `tools/crewpose/test_crewpose.py`: **168/168 PASS** (static: off-lane, wall hug, poses assigned, no door / pblock / Rei overlap, old mid-road coords gone; live: two sprites per street, `qsfr`, pose applied, walkable).
- `verify_wired.py /workspace/v6568/crewpose`: **PASS**
- `tools/yk/ch_smoke.py`: **PASS** (Ch1/Ch2 smoke, no old sheets)

## Perf (4x CPU vs live 2e63b0c)

Walk along two taken streets. Walk fps 50+, heat no more than +5.

| spot | live fps / heat | fix fps / heat | heat Δ |
|---|---|---|---|
| Hotel Row | 56.8 / 55.4 | 60.0 / 48.7 | −6.7 |
| West Street | 57.2 / 55.2 | 59.8 / 57.2 | +2.0 |

Raw: `/workspace/v6568/review_crewpose/perf_4x.json`.

## Media

`/workspace/v6568/review_crewpose/`

- `before_hotel.png` — live: two Punks mid-plaza, facing each other across the hotel door.
- `after_hotel.png` — a loose pair against the facade, west of the door (lean + phone).
- `before_west_street.png` — live: two Punks mid-asphalt, facing each other by the Coin Laundry.
- `after_west_street.png` — both on the Coin Laundry sidewalk, off the lane (lean + squat).
- `after_wagashi.png` — lean + sit against the Wagashi storefront.
- `after_west_wall.png` — door pair east of Kitsune-no-Yu (door clear); wall pair along the west edge (lean + squat).

## Tip

Unpublished. Do not push. Do not bump.
