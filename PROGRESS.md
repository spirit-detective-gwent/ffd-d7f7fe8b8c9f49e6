# v6568-kampogoons

Worktree: `/workspace/v6568/kampogoons` on `v6568-kampogoons`, from live `2e63b0c`.
Do not push. Do not bump. Do not touch `index_fffonly.html` or `page.canvas.tsx.txt`.

## Who the two at Kampo are

They are not Masa's Riders and not player crew. They are a leftover Hustler (Gōda) street scene:

- `H4W1` — wall / smoke, `g: 'H'`, n=2, at `(205, 2628)`, named **Kitsune-no-Yu wall (west)**.
- Same Bath Row strip also had `H4K1` / `H4K2` (noren shakedowns, already inside the `herb_door` exclusion) and `H4W2` dice at `(422, 2742)` (**Machi Motors fence**), still on this block's frontage.

The names are leftover from when this storefront was Kitsune-no-Yu. v6.5.60 moved Dr. Tsukikage's Kampo into the old yakitori / Yu building (`[140,1980,600,2600]`, door `380,2640`). The bathhouse itself lives at the station plaza now (`door 330,884`).

Blue jackets in the second plaza shot (dice + "Snake eyes!", pair + "last week!") are the same ambient system: Chuo-dori west `H1` wall/harass scenes (`H1W1` dice at `(230, 1955)`, `H1K1` at `(300, 1626)`). Art can read as Nails's people; in code they are Hustler scenes until that district stands down.

## Ownership (from the code)

- Masa is the Riders (`g: 'R'`, depot). His quarter is the SE + east bridge. **He does not control the Kampo block, and never did in the live turf table.**
- The Kampo lot `[140,1980,600,2600]` and Bath Row `[140,2600,880,2760]` were still in **Hustler / Gōda** `FFF_C2TURF.Q.H` and `C2L_DIST.goda`.
- The city-map comment already says "gym + herbalist lane punched out" (`clinic 380,2640`), but `C2L_HOLE` only punched the gym (`[800,…]`) and the east safe lane from the gym door. The herbalist block was left in Gōda's paint.
- The "neutral cross" (gym, central shopping, Fox Mart / old Kampo slot, east lane) has no gang scenes. After the shop move, this west shop block should have been treated the same way.
- Takeovers that *do* change ownership:
  - Four Corners streets (`FFF_QS.ZONES`, `z.won()`): West Street, Hotel Row, west wall, Kitsune-no-Yu door, Wagashi Row, Lookout Corner.
  - A rival base standing down (`c2lDown` / `down_*` / `seal_*` when that crew is not `run_fac`): the whole district is no longer theirs (map pin greys).
- **Gap:** `FFF_C2TURF` was static. `C2EV` kept spawning the original gang on streets the player already holds. `FFF_QS` only purged roamers while `act()` (Nails run + Four Corners given), and it never dropped live `C2EV` scenes.

## Fix

1. Kampo shop + frontage are always neutral: punch the hole, drop them from `Q.H`, shrink `AREAS.H4`, add `herb_front` exclusion, remove the four leftover H4 scenes. No replacement posts at the shop (Erik: we don't need them there).
2. Gate `C2EV` on `playerHolds` (a won Four Corners street, or a stood-down rival's letter). Despawn live scenes that fail that test.
3. Port the `v6568-crewpose` (`d03b4da`) wall-post poses onto this 2e63b0c branch (no v6567-rc merge). On a held street, those posts fill the spot; on a stood-down district, auto-posts take the official *wall* event coords (not Kampo / exclusions / QS streets).
4. `FFF_QS.sweep` still posts when `!act()`, and won streets stay in `EX_RECT`.

## Conflicts to flag at integration

- `v6568-crewpose` (`d03b4da`) edits the same `FFF_QS` posts / poses. This branch already includes that pose work plus the new gates. Prefer this QS section over a second merge of crewpose.
- `v6568-turfevents`, `v6568-stealth`, `v6568-hotelambush`, `v6568-hpcurve` also touch street posts / events. Keep this patch scoped to `FFF_C2TURF`, `C2EV` H4/exclusions/tick, `C2L_HOLE`, and `FFF_QS`.

## Tests

- `tools/kampogoons/test_kampogoons.py`: **69/69 PASS** (static ownership / events / posts; live early-Ch2 Kampo is neutral and H1 still spawnable; after Gōda stands down, H1 `spotOk` is false, live scenes drop, West Street and H1 get crew posts, Kampo frontage stays empty).
- `verify_wired.py /workspace/v6568/kampogoons`: **PASS**
- `tools/kampogoons/perf_kampogoons.py`: 4x walk vs live `2e63b0c`.

## Perf (4x CPU vs live 2e63b0c)

Walk fps 50+, heat no more than +5.

| spot | live fps / heat | fix fps / heat | heat Δ |
|---|---|---|---|
| Kampo frontage | 48.7 / 77.4 | 58.0 / 70.7 | −6.7 |
| Chuo-west plaza | 54.8 / 67.9 | 59.8 / 65.7 | −2.2 |

Raw: `/workspace/v6568/review_kampogoons/perf_4x.json`.

## Media

`/workspace/v6568/review_kampogoons/` (not sent)

- `before_kampo.png` — live: the two Hustler smokers at the left Kampo lantern (`H4W1`).
- `after_kampo.png` — the pair is gone; the shop front is empty.
- `before_plaza.png` — live: dice trio ("Snake eyes!") on the south curb and a pair on the upper sidewalk (`H1W1` / `H1K1`), after Gōda's seal is already taken.
- `after_plaza.png` — those ambients are gone; two player-crew posts (lean / squat) fill the former wall spots.

## Tip

Unpublished. Do not push. Do not bump.
