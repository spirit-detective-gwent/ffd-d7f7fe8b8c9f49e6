# v6568-laundry (Coin Laundry room, Rei inside, baskets + laundry shift)

Branch `v6568-laundry` off `v6568-stallfix` (`2207320`), same worktree. Unpublished, no bump, no push.

## What's in
- **FFF_LN** module: `tools/laundry/ln_module.js`, spliced after `C2BG_END` by `tools/laundry/splice.py` (idempotent; also applies the 4 small source edits).
- **Door**: laundry front on Gym Lane, `r [1380,2500,1480,2610]`, `at [1430,2640]`; tag `Closed` before unlock (Ryo/Aoi line, you stay outside), `Enter` after. Hand-painted door overlay (blue ランドリー noren when open, 準備中 CLOSED placard before).
- **Room** `c2_nq_laundry` (1280x900, `FFF_NQ.PAINT.laundry`, handmade): checker linoleum, mint tile wall, price sign / clock / calendar, 4 front-load washers, 2 stacks of 2 round-door dryers, long folding table with folded stacks + a shirt mid-fold, floor basket, bench + magazine, red drink vending machine, soap shelves, rubber plant, mop bucket. Counter front + coin changer (両替) + 3 taped basket spots are one small y-sorted canvas so Rei stands behind it.
- **Rei** (npc_stall) at `[1046, 322]` behind the counter; Talk spot `ln_rei`. `SHOPS.yk_west.at = null` → never spawns on West Street (even with vend_x2st). yk_west stays empty + talkOnly. West Street toast now "West Street is quiet again."
- **Unlock**: `c2lReport` appends Genji's line after Ryo/Aoi's street talk ("Oh, and if you two need a little extra money while you're searching, the coin laundry next door's always looking for help."), then opens the laundry. "Next door" is literal: the laundry `[1220..1640]` shares the gym's east wall `[600..1220]` on Gym Lane. Saves already past the map talk get the line once the next time they talk to Genji in the gym.
- **Baskets** `c2S().e.ln = {open, b, s0, m, met, shifts, earned, li, pk}`: 1 at unlock; +1 per 2 FFF_QS streets won since unlock (`s0` baseline); cap 3, extra turned away. Synced lazily (room entry, Rei talk) — no loop.
- **Rei**: first talk explains orders pile up while they're out, the counter shelf holds three and she turns away more; then offers "Take a shift" (1 basket) / "Not now". 5 rotating post-shift lines + a rough-shift line. No street/corner/takeover words (tested).
- **Laundry shift** (~90 s, 5 customers, max 3 live tickets, patience bars): SORT flick ←whites / colours→ (red sock in whites = PINK LOAD), tap a free WASHER → pick soap then cycle per ticket (9 s wash), tap a done washer → DRYER (7 s, pull in the green 62–82%: early damp, late/auto shrunk), FOLD swipe 2 arrows per piece → BAG → RING. 3 washers / 2 dryers to juggle. Pay 3/order (2 if pink/shrunk/damp) + tip 1 (perfect) or 2 (perfect, >50% patience); hard cap ¥25. Payout card.
- **Pocket-change fold** (0 baskets): 3 lost-and-found pieces, 22 s, ¥1–3; once per empty shelf (re-armed when a basket arrives).
- **Audio**: one 6 s looped buffer (50/100 Hz hum + filtered noise + 3 thunks) on `AUDIO.st.ctx` → fx bus at sfx volume, only while in the room (off on exit/intExit). Synth thunk/bell/buzz one-shots on the same bus; payout uses the existing `coins` sfx.
- **Perf**: the shift overlay hides `#wv` (visibility) while open; world is paused. Own rAF only while the overlay is open.

## Tests
- `tools/laundry/test_laundry.py` 54/54 (gate, Genji full path + late path, accrual 1→1,2,2,3,3,3 + cap, Rei inside/behind counter, hit areas, shift + sloppy shift pay, pay math, pocket fold once, save blob + reload, ambience on/off, no yk stock, no street words, no page errors). `--shots DIR` writes the review stills.
- `tools/stallfix/test_stallfix.py` 28/28 (updated: no street stand, Rei in the laundry; prize-counter checks unchanged).
- verify_wired PASS, ch_smoke PASS.

## Perf (4x CPU, avg of 2 runs each, live 2e63b0c)
See `/workspace/v6568/review_laundry/perf_4x.json` (`tools/laundry/perf_laundry.py`). Live has no laundry room, so its udon interior is the baseline for the room and shift rows.

## Media
`/workspace/v6568/review_laundry/`: 00_exterior_open, 01_exterior_closed, 02_genji_parting, 03_interior_baskets, 04_rei_offer, 05_station_sort, 06_station_wash_soap, 07_station_dry, 08_station_fold, 09_pocket_fold, 10_payout.

---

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

## Tests

- `tools/stallfix/test_stallfix.py`: **31/31 PASS** (static who/at/toast/art/portraits + live spawn, walkable sidewalk, no vendor at [730, 2690], Shop tag R=96 / ay = y+44, shop UI, Rei portrait not courier, three yankii looks still in stock).
- `verify_wired.py /workspace/v6568/stallfix`: **PASS** (every checked Ch2 speaker has a painted portrait; `c2Shop uses ptPaintUrl` still true; Rei is `npc_stall:'rei'`).
- `tools/yk/ch_smoke.py /workspace/v6568/stallfix`: **PASS** (Ch1/Ch2 smoke, no old sheets).

## Perf (4x CPU vs live 2e63b0c)

Compared to live, not to bare `v6567-rc` (this branch only moves the stall). fps holds. First west-street heat sample was +10.4 (live 54.1 / fix 64.5 at 60 fps); a 2-rep recheck put it inside the +5 cap.

| spot | pass | live fps / heat | fix fps / heat | heat Δ |
|---|---|---|---|---|
| Gym Lane (730, 2690) first | 4x | 59.5 / 69.1 | 60.0 / 66.8 | −2.3 |
| West Street (1740, 2540) first | 4x | 60.0 / 54.1 | 60.0 / 64.5 | +10.4 (noise) |
| Gym Lane recheck r1, r2 | 4x | 60.0 / 63.0, 58.0 / 63.0 | 60.0 / 62.0, 60.0 / 52.1 | −1.0, −10.9 |
| West Street recheck r1, r2 | 4x | 60.0 / 57.1, 60.0 / 56.0 | 58.8 / 57.3, 60.0 / 59.7 | +0.2, +3.7 |

Raw: `/workspace/v6568/review_stallfix/perf_4x.json`, `perf_4x_recheck.json`.

## Media

`/workspace/v6568/review_stallfix/`

- `before_gym_lane.png` — Kampo Courier mid-asphalt on GYM LANE by KUROGANE BOXING / the KAMPO sign, orange Shop tag (matches Erik).
- `after_gym_lane.png` — same stand, vendor gone.
- `before_west_street.png` / `after_west_street.png` — south mouth of West Street by the Coin Laundry sidewalk stall: empty cart, then Rei (teal hat, fox shirt) with a Shop tag, off the painted lane.
- `before_shop.png` / `after_shop.png` — same stock and “Need ¥850”; portrait switches from the Kampo Courier to Rei.
- `before_shop_prize_handoff.png` / `after_shop_prize_handoff.png` — once the Game Center strip is open, items still lock to the prize counter (`moveYk` unchanged).

## Tip

Unpublished. Do not push. Do not bump.

## Follow-up (Erik t782u): yankii looks leave Rei's stall

The three looks (tokkōfuku, tinted shades, leopard hachimaki) are no longer sold on West Street. They are sold only at the Neon Game Center prize counter, for tokens (still 8 / 6 / 8). Before that floor opens they cannot be bought anywhere. A save that already owns any of them keeps them (`g.of` / `ofOwned` untouched).

Rei stays at `[1680, 2540]` after Hold the West Street. Her interaction is Talk (hit R=96, ay = y+44), not Shop: the existing line “Long coats, Nails' colours. Stitched by hand, back in the day.” No new stock. Toast: “West Street: Rei is at her stall.”

**Where the prize counter is, and when it opens.** It is not a casino and not Club Kitsune. It is the **Prize Clerk** on the main floor of the **Neon Game Center** (ゲームセンター) — the GAME CENTER building on the north strip, door `gamectr` / `lm_game`, between Club Kitsune and Izakaya Tanuki (door around `[3680, 1630]`). Room `gc`. The clerk stands at the “PRIZES · 景品 / TOKEN ONLY” counter. Tokens come from the cabinets on that floor. (The staff-door **prize room** `gcback` is Jin's back room / the seal, not the shop.)

The floor opens on a Nails (Punk) run once `stripOpen()` is true: Chapter 2, `run_fac === 'arc'`, bathhouse seal (`seal_sento`, Gōda), and Masa's depot seal done (`p5Done` / `seal_depot`). That is the start of **High Score** (`cq2_s2_jin`), which begins after Masa's Seal: Ramen Kitsuneya → Karaoke Kitsune → Hotel Chuo → Club Kitsune back office → Izakaya Tanuki → Neon Game Center.

### Tests
- `test_stallfix.py`: **32/32 PASS** (no stall stock, Talk + coat line, prize UNI 8/6/8, buyUni grants / will not clear an already-owned look).
- `verify_wired.py`: **PASS**
- `ch_smoke.py`: **PASS**

### Perf (West Street 4× vs live 2e63b0c)
| rep | live fps / heat | fix fps / heat | heat Δ |
|---|---|---|---|
| r1 | 60.0 / 53.1 | 59.8 / 51.9 | −1.2 |
| r2 | 59.8 / 55.7 | 60.0 / 50.3 | −5.4 |

fps holds; heat is a little lower than live. `/workspace/v6568/review_stallfix/perf_4x_west.json`.

### Media
`/workspace/v6568/review_stallfix/`
- `after_west_street.png` — Rei at the Coin Laundry sidewalk cart, speech/Talk cue, no Shop tag.
- `after_rei_talk.png` — Rei's portrait and her coat line; no shop UI.
- `prize_counter_floor.png` — Neon Game Center floor, PRIZES counter, clerk.
- `prize_counter.png` — Prize Counter, all three looks at 8/6/8 tokens.
