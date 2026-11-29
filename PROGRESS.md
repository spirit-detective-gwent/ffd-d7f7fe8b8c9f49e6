# v6568-oldwoman (Tome-baa's Talk bubble)

Worktree: `/workspace/v6568/oldwoman` on `v6568-oldwoman`, from `origin/main` `2e63b0c` (v6.5.66).
Do not push. Do not bump FFF_BUILD.

## Where / who

The screenshot is **Kitsune-no-Yu · Staff Side** (`sentoU`), not Masa's depot. Music "Ghost Story" is `base_sento.mp3` (Gōda's bathhouse while he is still a target).

The old woman is **Tome-baa** (`nq_tome`). She sat the bathhouse counter for fifty years and raised Gōda Daizō ("Dai-chan"). She stands in the staff kitchen (the Shōwa living-room half of the room). The misty office above is the same wing: the desk marked 契約 is the **loan** lore object. The man in the 湯 happi at the lockers is a Kitsune-no-Yu Hustler.

## Cause

`c2Tags` places every interior tag at `y = s.r[1] - 4` (4px above the interact-rect top). That is correct for furniture Look boxes. Tome's Talk rect was authored at her foot Y: `r: [1880, 1110, 2160, 1150]` with the sprite at `(2020, 1110)`, so the white "..." bubble sat at her waist/feet.

The same pattern would hit any other Talk NPC whose rect top is at their feet (short or old or otherwise). Student NPCs, street crews, and Sumire already use `sprite.y - ~94`. The gray-coat Talk spots in this dungeon already use `p[1] - 80`. Tome's box was the slip.

## Fix

1. Tome's rect top is now `1022` (88px above her feet), same idea as the gray-coat spots.
2. A late `c2Tags` / `tagsFrame` wrap sticks every Talk bubble that can find its sprite to `sprite.y - SPH * k - 8` (94px at scale 1, same as Sumire / informant). Look tags are unchanged. The authored walk-up point (`at`, e.g. across Tome's table) is left alone. Sumire's existing `fol: 'sumire'` hook still wins after this wrap.

No new loops. `tagsFrame` already runs; the wrap only rewrites Talk tag x/y when a sprite is live.

## Tests

- `tools/oldwoman/test_oldwoman.py`: **18/18 PASS** (static: wrap present, Tome rect top 1022, old 1110 box gone; live: sentoU, Tome spawned, Talk tag at `y = 1110 - 94 = 1016`, on-screen bubble above the sprite, not at her feet, walk-up `at` still 1290).
- `verify_wired.py /workspace/v6568/oldwoman`: **PASS** (ok: true, fail: [], missing_portrait_files: []). `nq_tome` resolves to `portraits/tome_neutral.webp`.

## Perf (4x CPU vs live 2e63b0c)

Walk the staff kitchen / office loop in `sentoU`. Rooms 55+, heat no more than +5.

| spot | live fps / heat | fix fps / heat | heat Δ |
|---|---|---|---|
| sentoU (staff side) | 55.7 / 81.5 | 58.9 / 73.8 | −7.7 |

Raw: `/workspace/v6568/review_oldwoman/perf_4x.json`. 3 interleaved reps.

## Media

`/workspace/v6568/review_oldwoman/` (do not send)

- `before_tome.png` — live: the white "..." bubble sits on her waist / the red rug.
- `after_tome.png` — the bubble sits above her bun, same camera and room.

Tip commit: `e8ceadb`. Do not push. Do not bump.

## Tip

Unpublished. Do not push. Do not bump.
