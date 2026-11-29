# v6568-stallfix (GGD stall vendor on Gym Lane)

Worktree: `/workspace/v6568/stallfix` on `v6568-stallfix`, branched from `v6567-rc` (`b7a09ec`).
Do not push. Do not bump. Do not commit to `v6567-rc`.

## Cause (live v6.5.66 and the rc, same bug)

`SHOPS.yk_west` ("West Street Stall") opened after Hold the West Street (`c2S().e.vend_x2st`).

- **Wrong person:** `who: 'npc_courier'` — that is the Kampo Courier (Lantern / side-quest giver at `[3300, 3360]` in Lantern Alley, and the Lantern Alley Fence). Erik saw her portrait and the line “Long coats, Nails' colours…”. She is not a coat vendor.
- **Wrong place:** `at: [730, 2690]`. Kurogane Boxing is `[600, 1980, 1220, 2600]`; Gym Lane asphalt is `[140, 2600, 1640, 2760]`. `[730, 2690]` sits mid-asphalt just south of the gym, which matches the phone shots (mid-street by the KAMPO sign).
- **Intended place:** West side street zone `{ id:'west', r:[1640, 1980, 1940, 2600] }`. Sidewalk `side [1640, 1980, 1940, 3300]`, asphalt lane `asph [1700, 1980, 1880, 3300]`. A stall belongs on the sidewalk, off that lane.

The intended keeper is already in the game: **Rei** (`npc_stall`), with her own walk/idle/map/fig sheets (`world/npc_stall_*.webp`) and portraits (`portraits/rei_*.webp`). Name, scale, and `PT_PAINT` (`npc_stall:'rei'`) were wired in the v5.2 NPC set (`C2V52N`). The shop never used her.

## Transmog / “moved to another vendor?”

- HANDOFF transmog/token-economy entry is **design only**, not implemented on `v6567-rc`.
- Yankii overworld outfits stay at the West Street stall for ¥850/800/900 until the Game Center strip opens. Live already has `moveYk()`: once `FFF_S2P6.stripOpen()` is true, the stall locks those items (“At the Game Center prize counter now”) and the prize clerk sells the set for tokens. That is not a second street vendor, and it does not move or remove the NPC. Erik could still buy them for yen, so the strip was not open in his playthrough.
- Ginko’s painted TAILOR shutter is visual only (“No shops yet.”). Completing West Street opens the dagashi stall (`ginko('Q2','dagashi')`), not a coat shop.
- So she is not a leftover duplicate to delete. She is the West Street stall, mis-assigned and mis-placed. Stock stays with her (and with the prize counter later, unchanged).

## Fix

- `SHOPS.yk_west.who` → `npc_stall` (Rei). Own art and portrait.
- `at` → `[1680, 2540]`: west sidewalk at the south mouth (40 px off the laundry wall at 1640, 20 px west of the asphalt at 1700, 60 px north of Gym Lane at 2600). Still uses the existing Shop tag (`ay: s.y+44`, `R: 96`), hit area ≥ 44. No new loops.
- Toast after the quest: “West Street: Rei’s coat stall is open.” (was “Lantern Alley: …”).
- `moveYk()` / prize-counter handoff left as in live.

## Media

`/workspace/v6568/review_stallfix/`
