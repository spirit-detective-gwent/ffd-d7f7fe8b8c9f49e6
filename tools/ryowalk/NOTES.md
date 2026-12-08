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

## v3 (Erik t3913u, same night): front / back walk = the PREVIOUS model's cycle
- Source: the previous Ryo sheet = `index.html` ryo_walk (embedded) at commit **8a761a3a** (the commit before ad259ab3 "Ryo v7 on the new rig"). Extracted to /workspace/ryo-walk/old/.
  Measured frame by frame: legs straight and apart, each foot lifts in a short step at the passing frames (left on sheet frames 2-3 ~8/6 px, right on 6-7), head bob ~3 px (low on 0 / 4), torso 1 px / head 2 px sway.
- `ryoWalkFront3` (ra.js) replaces ryoWalkFront2 (RWF3 front table, RWF3B back table: from behind the lift comes from the thigh, not the knee); bake FGYO=1, front/back pitch 0.14. Old v1 front walk: `RA_OLDFRONT=1`.
- **Hair:** `ryoHair` (ra.js, flag `RA_RYOHAIR`, Ryo's bake only): front / back (|sx| < 0.3) = one fluffy ragged mass like the previous model; side views keep the current `shag`. `RA_OLDHAIR=1` turns it off.
- **Feet:** `FOOT_TRIM_DEFAULT` in tools/ryoaoi/bake.html (0.2 = side-view shoes 20% smaller: length about the heel, height x(1-0.3t) about the sole line). Switch: `FOOT_TRIM=0.125 tools/ryowalk/apply.sh` (1/8), `0.25` (1/4), `0` (original), or `bake.py ... foottrim=0.2`.
- Review: `rec_walk3.py` (down, up, down, left, right; 2 s each, no hard cuts; START=1980,1550), `zoom2.py`.

## v3b (Erik t3927u): front / back feet closer, like the previous model
- Measured on the walk stand frames (feet planted): previous model shoe-centre spacing 20.7 px at 234 px body height (0.088 of height), lower-leg width 43;
  v3 had 38.5 px at 245 (0.157), lower legs 57. Now 21.9 px at 245 (0.089), lower legs 43-45, inner shoe gap 8 px (two legs still read).
- `STANCE_DEFAULT={hipK:0.85,s:0.02}` in tools/ryoaoi/bake.html: on Ryo's front / back rows only (walk, jog, carry, hcarry, rdy + caps, all outfits) the hip spacing is
  scaled by hipK (`P.hipK` in ra.js joints) and the leg splay set to s. Side rows untouched. `RA_OLDSTANCE=1` turns it off.
- Review: `BRIGHT=1 START=1980,1550 rec_walk3.py` hides the rain / sky-tint overlays in the harness only (game files untouched).

## v3c (Erik t3930u): side sway like the previous model
- Measured: 8a761a3a keeps the shoes fixed (+-0.2 px) and shifts hips / chest / head sideways over them (2.2 / 2.5 / 3.0 px, peak on the planted-foot side at the passing frame);
  v3b shifted the WHOLE figure incl. feet (shoes slid +-2.2 px, knees 4.4 px), with a sharp 1-frame 2 px dip. Numbers: /workspace/ryo-walk/PROGRESS.md.
- `RSW` table (ra.js, old sheet's hip / chest / head x per frame) -> P.px + P.ux (upper body) + P.hux (head); each leg's splay gets `sw` so its ankle stays put (the legs lean).
  RWF3C / RWF3BC: the planted knee softens on frames 1/3/5/7 too -> gradual 2 px bob (old: 3 px gradual). Walk front / back rows only (jog / carry / rdy unchanged).
- `SWAY_DEFAULT={amp:1}` in bake.html; off: `SWAY=0 tools/ryowalk/apply.sh` (bake.py sway=0 -> window.SWAY_OFF).

## v3d (Erik t3932u): serious face, side walk and side run copied from the previous model (8a761a3a)
Three settings, each with an off switch (bake.py arg / apply.sh env), all Ryo-only and applied to every walk / jog / carry / hcarry / rdy sheet (+ _cap, uniform + 13 outfits):
- **SERIOUS** (`bake.html SERIOUS_DEFAULT={w:2.7,low:1}`, off: `SERIOUS=0 tools/ryowalk/apply.sh`): `ra.js serBrows` (thick dark brows angled down and in, drawn OVER the fringe, front faces), eyeRA slanted lids / heavier lid shadow / 0.8 eye height, flat mouth with the corners a hair down, profile scowl mouth pulled down. Hair untouched.
- **SIDEWALK** (`SIDE_DEFAULT={stride:1}`, off: `SIDEWALK=0`): `ra.js ryoWalkSide` = ankle swing +-10 sheet px about hip (+6 px back offset for the bigger shoe), swing-foot lift 3.5/5/8/6 px, hip bob 5 px (low at contacts, high at passing), hands in pockets, no lateral sway; each leg solved by 2-bone IK (ik2) with the longer legs. `SIDE.stride` scales the swing (1 = old).
- **Side run**: `ra.js RFIT2` (used when RA_SIDE is on) = per-frame fit of the rig to the old jog sheet (tools/ryowalk/fit/sidefit.*: silhouette IoU + old shoe-blob landmarks + head-level term, 6-frame half cycle, 2nd half mirrored L/R), jog `dx` +14 (was -14) so the figure sits where the old one did.
- Review: `rec_walk4.py` (route + Shift-held runs left / right), `zoom3.py` (labelled follow-cam), `fit/mkside_v.py` (old vs new side video), `fit/facecmp.py`.
- NOTE: the old side walk skated (stance foot sweeps ~31 sheet px per step while the game moves ~130 sheet px per step: STRIDE 22 world px / 2 frames); the copy has the same sweep, so it skates the same. `SIDE={stride:2}`-style scaling (not default) gives bigger steps.
