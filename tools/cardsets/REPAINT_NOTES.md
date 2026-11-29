# Yankii card-frame full repaint (after e866087)

e866087's garment-composite approach was rejected: compositing new cloth
into official painted pixels is the overlay method Erik rejected in t716u
(holes, cut edges, flat fills, cropped heads, leftover school uniform).

## Pipeline (same as v6564-sukajan / v6564-angry portraits)

GenerateImage full-figure paintings, official pose as the primary reference,
costume sheet as a secondary ref, then cut out, light cel soften, and
compose with bake_first.compose (1488×1596, FH=300).

Raws and intermediates: /workspace/v6568/review_cardsets/repaint/
Draft compose: review_cardsets/repaint/draft_preview.png
Does not replace first_set_preview.png or FIRST_SET_READY until a 2×
check would hold up next to the default row as finished official card art.

## Current takes (draft, 2026-11-28 evening)

- ryo_idle: ryo_idle_v7.jpg
- ryo_jab: ryo_jab_v4.jpg (lateral punch to viewer's left, rear fist at chin)
- ryo_haymaker: ryo_haymaker_v5.jpg (closed fist + fire; fire still taller than the official compact orb)
- ryo_fff: ryo_fff_v3_cel.jpg (crouched wind-up, one hand on the far shoulder, other arm hanging)
- aoi_idle: aoi_idle_v7.jpg, chest 天下 wiped, flap 天上/天下 kept
- aoi_slash: aoi_slash_v2.jpg, garbled flap lettering faded/hidden (faint remnants remain; no clean glyphs yet)
- aoi_rising: aoi_rising_v1.jpg, chest glyphs wiped, flap 天下/天上 kept
- aoi_hpc: aoi_hpc_v1.jpg, chest 天下 wiped, left-flap 天上 kept

Head and feet overlay-checks are generally within ~8% of figure height
(FFF is the tightest pose match). Automated fist landmarks are unreliable;
judge fists visually.

## Still short of "finished official cards"

- Painted-cel look is still cleaner / more modern-anime than the default row
  (2–3 tone flatten and likeness are not there yet).
- Ryo faces are close at card size but not the same eye shape / jaw as the
  official crop.
- Haymaker fire is a torch-like flame around a closed fist, not the official
  compact grapefruit-sized orb in the same spot.
- Aoi idle is still more upright than the default lean.
- Slash FX is a wider circular trail than the default tight cyan crescent.
- Slash lettering is hidden/faded, not clean 天上天下.
- Ryo's 下 on the right flap often reads as ト.

Hard self-rejects (holes, cut edges, flat fills, cropped heads, leftover
school-uniform pixels) are clear on this draft. Do not treat that as
finished official quality.

## t736u (2026-11-28 evening) — style lock is the acceptance test

The new art must look like the SAME official art style: identical face, hair,
proportions, outline weight, cel shading and saturation. Only the clothes
change. Starting from the official frame (img2img / clothing-region inpaint)
is allowed if hard self-rejects still pass.

GenerateImage "clothing swap" from official pose refs still redraws a
different, cleaner modern-anime artist. Archived as
review_cardsets/repaint/raw/lock_*_v1.jpg. Do not ship.

paint_costume.py / inpaint_v1 (official-base procedural paint) still fails
hard self-rejects: leftover red shirt, chest holes, white-bar hachimaki,
rectangular unconnected coat flaps, flat striped Aoi skirt. Same class of
failure as e866087. Do not ship inpaint_v1 or first_frames from that run.

inpaint_yankii.py is the current official-pixel clothing inpaint (v2).
Ryo idle so far: official face, hair, hands, shoes, pants and pose are
locked (this is the right direction for t736u). Hachimaki sits in the
bangs and no longer cuts the eyes. Fists are clean official pixels.
Still failing on the clothes, so not first-set ready:
- leftover maroon school shirt beside a ragged sarashi worm, plus a hole
- thick orange lining vest around the V
- coat flaps still read as separate chaps with a hard horizontal top;
  they do not continue the official jacket hem
Work is only on ryo_idle so far; the other 7 first-set frames have not
been brought through this painter yet.

Quality-gate first_set_preview.png is untouched (md5 a7814a4e8c73).
Do not merge, bump FFF_BUILD, or publish. Do not write FIRST_SET_READY
until a 2× check would hold up next to the default row.
