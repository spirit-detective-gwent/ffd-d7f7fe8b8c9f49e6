# v6568-crewpose (GGD taken-turf crew posts)

Worktree: `/workspace/v6568/crewpose` on `v6568-crewpose`, from `v6567-rc` (`b7a09ec`).
Do not push. Do not bump. Do not commit to `v6567-rc`.
Stay compatible with `v6568-turfevents` (`b626eef`): keep `s.qsfr` so posted Punks stay protected.

## Cause

After a Four Corners street is won, `FFF_QS.posts()` spawns two `c2_punk` NPCs at `z.posts` and stands them with `waddle(..., i ? Math.PI : 0)` — a stiff facing pair.

- **West Street** posts `[1735, 2225]` and `[1840, 2232]` sit on the asphalt lane (`asph [1700, 1980, 1880, 3300]`), facing each other across the road by the Coin Laundry.
- **Hotel Row** posts `[1690, 965]` and `[1985, 965]` stand mid-plaza in front of Kitsune Hotel, also facing each other.
- Wagashi, the west wall, and the Kitsune-no-Yu door use the same military facing.

Erik wanted "everything's under control": against walls and storefronts, leaning / yankii squat / chatting / phone / sitting, not mid-road.

## Plan

- Re-place every QS post against a wall or storefront, off the walk lane and clear of doors (hotel, sento, etc.) and Rei's stall `[1680, 2540]`.
- Assign a natural idle pose per post. Reuse idle + kn sheets; new lean / squat / phone / sit sheets are painted once in-engine from those sheets (no new rAF / interval).
- Light glance / shift rides the existing 1 Hz `FFF_QS` sweep on `c2Frame`.
- Keep `qsfr` for turfevents compatibility. Not tappable (no new tags).
- `tools/crewpose/test_crewpose.py`, verify_wired, ch_smoke, 4x perf vs live on two taken streets, stills in `/workspace/v6568/review_crewpose/`.
