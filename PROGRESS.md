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

## Follow-on (t820u / t821u / t822u)

### Placement (prefer the room, not the text)

The dialogue already says she is locked in the kitchen, "out of the way," and "behind the noren," with "those two at the door." She used to stand on the open living-room floor at `(2020, 1110)`, between the two guards, in front of the 厨 curtain.

- Tome now sits at `(2020, 1016)` on a zabuton behind the 厨 noren, facing the room. Walk-up is `[2020, 1120]` (in front of the curtain, north of the low table, on open floor).
- The two kitchen guards moved from mid-room flanks to the west door: `(1380, 1140)` and `(1540, 1180)`. Talk is still gated: "Not now, dears. Not with those two at the door."
- A z-sorted 厨 noren prop (`facTomeNoren`, z=1092) stands in front of her seat and behind the walk-up, so her bun and face peek over the rod. The baked-in floor noren was removed so it wouldn't double. A darker floor tint marks the back nook. No new Look or Talk tags.

### Sprite (t821u)

`nq_tomeY_{idle,walk,map,fig,sit}.webp` are a handmade in-engine cel of her own (not a Nami recolor): smaller (C2K `0.88`), hunched, white bun with a pin, lilac cardigan over a muted floral blouse, white towel on her left shoulder, slow idle via the existing `celLoop` tick at 520ms (no new rAF loop). All four facings. Sitting sheet is used only in sentoU (`nqSit`); the post-seal doorway carry scene still uses the standing walk/idle.

Portraits `tome_neutral.webp` / `tome_angry.webp` were kept: they already match this look (lilac cardigan, floral blouse, white towel, white hair) and the painted Ch2 portrait style. `verify_wired` still points `nq_tome` at `portraits/tome_neutral.webp`.

Painter: `tools/oldwoman/paint_tome.py`.

### Clarifying lines (t820u, existing interactions only)

No new Look or Talk markers. New lines only in Tome's existing talk and the existing contract-desk / towels lore objects:

- Tome, after "not this winter, Tome": "He took a paper from a gray guest. He says it keeps the fire. I just see him shovel all night."
- Loan shared dim: "Storage means the crates in the basement. Collection means the Hustlers take the alley’s money."
- Towels shared dim: "He still folds them every week, as if the door will open."

### Tests

- `tools/oldwoman/test_oldwoman.py`: **33/33 PASS** (rect/spawn/guards/sit/scale/noren/gate/text; live: sentoU, sitting at 2020,1016, sheet `nq_tome_sit`, Talk bubble on the seated head anchor, walk-up reachable, noren present, no page errors).
- `verify_wired.py /workspace/v6568/oldwoman`: **PASS**. `nq_tome` → `portraits/tome_neutral.webp`.

### Perf (4x CPU vs live 2e63b0c)

Walk the staff kitchen / office loop in `sentoU`. Rooms 55+, heat no more than +5.

| spot | live fps / heat | fix fps / heat | heat Δ |
|---|---|---|---|
| sentoU (staff side) | 59.8 / 61.8 | 59.4 / 64.3 | +2.5 |

Raw: `/workspace/v6568/review_oldwoman/perf_4x.json`. 3 interleaved reps. FFF_BUILD still `v6566`.

### Media

`/workspace/v6568/review_oldwoman/` (do not send)

- `before_tome.png` / `after_tome.png` — earlier bubble-fix pair (she still stood mid-room).
- `after_tome_place.png` — she sits behind the 厨 noren; the Talk bubble is above her bun; walk-up is in front of the curtain.
- `after_tome_wide.png` — from mid-kitchen: work counters to the west, Tome behind the noren to the east.
- `after_tome_guards.png` — the two hustlers at the west kitchen door.

Do not push. Do not bump.
