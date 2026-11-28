# Yankii card-frame full repaint (after e866087)

e866087's garment-composite approach was rejected: compositing new cloth
into official painted pixels is the overlay method Erik rejected in t716u
(holes, cut edges, flat fills, cropped heads, leftover school uniform).

## Pipeline (same as v6564-sukajan / v6564-angry portraits)

Gōda, Nurse Shiraishi, Punks, shopkeepers, etc. were painted as complete
new illustrations, not cut-and-paste:

- GenerateImage, 3:4 (raw 864×1152), official art as style/pose ref,
  sprite sheet as costume design ref.
- Iterate until likeness, pose, and costume are right.
- Finalize: crop, LANCZOS to target, webp q78–82 method 6
  (portraits went to 360×480). Scratch lived in /workspace/sukajan/work
  and /workspace/angry (ref/, raw/, out/).

For card-battle frames we use the same method on the *whole figure*:
one new painting per yankii pose. The official frame is pose, camera,
lighting, line, and face/hair likeness only. Costume comes from the
yankii sprite design (review_tourney/uniform_sets.png and
of_*_yankii_*.png). No school-uniform pixels may survive.

Raws and intermediates: /workspace/v6568/review_cardsets/repaint/
Preview layout unchanged (1488×1596, bake_first.compose, FH=300).

## Reject tests (2× zoom of the preview)

Reject a frame if it shows holes, hard rectangular cut edges, a
flat-fill garment, a cropped head, or leftover school-uniform pixels.
It must hold up next to the default row as finished official card art.

## Not done

Do not merge, bump FFF_BUILD, or publish. Yankii first set only.

## Current takes (draft only)

Raws in review_cardsets/repaint/raw/. Draft compose: review_cardsets/repaint/draft_preview.png
(does not replace first_set_preview.png until it passes).

- ryo_idle: ryo_idle_v4.jpg (v3 also usable)
- ryo_jab: ryo_jab_v1.jpg (pose still drifts from the official lateral jab)
- ryo_haymaker: ryo_haymaker_v1.jpg (fire is a generic flame, not the official compact fireball)
- ryo_fff: ryo_fff_v1.jpg (closest pose match)
- aoi_idle: aoi_idle_v4.jpg
- aoi_slash: aoi_slash_v2.jpg (v1 was rejected for pixelation)
- aoi_rising: aoi_rising_v1.jpg
- aoi_hpc: aoi_hpc_v1.jpg

Still to iterate before a sendable preview: official painted-cel texture (less smooth
anime), tighter face/hair likeness, exact pose silhouettes, readable 天上天下,
haymaker fire orb, jab arm line.
