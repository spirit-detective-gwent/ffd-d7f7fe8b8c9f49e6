# ryo-walk (Erik t3898u + jacket stripes, Dec 7 2026)
- **Proportions:** Ryo's legs +10 rig units (thigh 47->53, shin 44->48, hipY 90->100) at the SAME scale K (calibrated on the old idle), so head /
  torso keep their pixel size and he is ~11-12 sheet px taller (~4 world px). Only in the Ryo bake (`tools/ryoaoi/bake.html` LEGX / LONGJOBS);
  `VARS.RYO` in ra.js is unchanged because the cast bakes clone it.
- **Sheets rebaked** (uniform + 13 outfits, all 4 rows): walk, walk_cap, jog, jog_cap, carry, hcarry, rdy, rdy_cap (112 files). The stand is walk frame 2 / 6.
  Not rebaked (old proportions): kn, sparkn, cact, gym, pat, cin, gpick, gplant, ppick, sit / midsit / lie / sitwrap, and the Alley Cat sheets (snk, amb, ambv, opn: off limits).
- **Front / back walk:** `ryoWalkFront2` in ra.js, keyframed 8 frames (`RWF`): heel strike, stance, toe-off, foot kicked up behind, knee driven forward.
  `P.legPitch` (0.22) draws the stride depth as screen height from the planted foot. Side rows keep the old `ryoWalk` motion. Old front walk: `window.RA_OLDFRONT=1`.
- **Plain jacket:** `RA_PLAIN_BACK` (bake only, Ryo's rebaked sheets) drops the coat fold-line strokes on every panel except the front panels (cos th >= 0.55).
- **Gear overlays:** `govshift.py` moves gov_{phones,lampglass,ofuda,spork}_ryo_{walk,jog,rdy} and LAMP_EAR per cell with the new head / hips.
- **Cache key:** uniform sheets + gov overlays `?v=ra2` -> `?v=rw1` (outfits / carry use `?v=BUILD`).
- Rebuild everything from origin/main art: `tools/ryowalk/apply.sh`. Review clip: `rec_walk2.py <tree> <out.mp4>` (harness clock x0.25 for dense 2x screenshots,
  retimed to real speed; Aoi held still beside the route), `zoom2.py`.
