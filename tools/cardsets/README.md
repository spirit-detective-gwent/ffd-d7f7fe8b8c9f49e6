# tools/cardsets — card-battle transmog (v6568-cardsets)

Board fighters wear the equipped gang uniform set. Art is painted from scratch with the
uniform as the actual clothing, at the quality of `ryo_plain_fig` / `aoi_blade_fig`.

**Do not** paint uniforms over the school clothes. Do not use `tools/yk` `SPEC.ryoFig` /
`CL.ryoP` (that is the rejected overlay). See ANIM_LIST.txt section 0.

- `catalog.py` — required keys per set × character
- `cbsets.js` — runtime swap (`FFF_CBSETS`), keyed off `ofEq`
- `inject.py` — idempotent inject into index.html (does not bump FFF_BUILD)
- `test_cardsets.py` — catalog, inject, default pixel-identical fallback

Variant key: `cb_<who>_<set>_<base>`. First quality-gate set: `yankii`.
