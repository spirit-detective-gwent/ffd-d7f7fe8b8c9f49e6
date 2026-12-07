# CAST REDRAW HOW-TO (for Erik's other bot), Dec 7 2026
Read `/workspace/handoff/START_HERE.md` first. Work in `/workspace/ch1-redraw/wt` (branch `ch1-redraw`).

## 1. Remaining characters
| Character | Sheets (where the game reads them) | Notes |
|---|---|---|
| drum (marching band) | embedded in index.html: `drum_map`, `drum_walk`, `drum_hurt`, `drum_kn`, `drum_lie`, `drum_run`; cel-foe files `world/celfoe_drum*.webp` | Put new sheets in `world/` and point IMG to them from a marker block (like CASTR). `celfoe_*` are the Ch1 cel-foe sheets, check if Erik wants them redrawn |
| art_gen | `world/art_gen_{walk,idle,map,cower}.webp` | cower keeps old art unless used |
| s_pony | `world/s_pony_{walk,idle,map}.webp` | female -> female-student base + overlay |
| nurse (Shiraishi) | `world/nurse_{walk,idle,kn,map}.webp`, embedded nurse_tend | own adult body, NOT the female-student base |
| Genji / Tatsumi | `world/tatsumi_{walk,idle,map}.webp`; Genji lesson uses `opnPose` / `ryo_amb` / `ryo_opn` | tatsumi_fig = battle art, don't touch; the Genji lesson sheets are shared with Alley Cat |

Done already (do not redo): Bando, Mizuno, Gouki (thick), Mai, Paint, Hina, Mio, Kaede, Aya, bully1-4, Kenta, Yuto, art_stu, cafe_stu, hall_mon, Kurata, daichi, iori, owv_boy, owv_girl, hc_haru/kaito/rin, rc_gen/kota/rei/shin/taichi/yuma, rs_hoshi/jun/ren/sho/taro, stu_mori/tanaka/kimura.

## 2. How a cast sheet gets redrawn (the method we used)
1. **Find used cells first.** Grep `index.html` for the character's sheet keys and how cells are picked (`frameBg(el, 'x_walk', col, row)`, `celKneel`, `celLoop(sh, rowOf(...))`, scene-specific poses). Only used cells get the new art; record them in `AUDIT.md`. Original sheets for comparison are in `/workspace/ch1-redraw/cast/orig`, `origF`, `origM`.
2. **Pick the base** in `tools/castredraw/`:
   - `girls.js`: one shared female-student base from Mai (`FSTU()` / `girl(o)`); each girl = base + overlays (hair via `girlBack`, skirt, tights, glasses, face params in `FACES`).
   - `males.js`: slim base `F.MSLIM` (Bando/Mizuno build), thick `F.MTHICK` (Gouki build) for big guys only. Helpers `vest`, `blazer`.
   - `cast.js`: named characters with their own proportions (Bando, Gouki, Kurata ...).
   - Sota keeps his own rig (tools/sotaredraw). The nurse is her own adult body.
3. **Add a `F.VARS[ID]` entry** (uppercase id) = base + overlays: colours in `COL`, body numbers in `S`, hair, outfit. Keep normal head size, full body with legs and feet, real poses.
4. **Register the jobs** in `tools/castredraw/bake.py` `LAY` (job -> world file name; `map128`/`map256` are the standing map sprite) and in `tools/castredraw/block.js` `GS` (which sheets the game reads from `world/`).
5. **Bake** (code-painted in headless Chromium):
   `cd /workspace/ch1-redraw/wt/tools/castredraw && /workspace/pwenv/bin/python3 bake.py /tmp/castout ID`
   (bakes every job in `LAY[ID]` into `/tmp/castout`; add a comma list of jobs as a 3rd arg to limit).
6. **Keep unused cells old:** `python3 keepold.py <newdir>` (add the sheet to its `USED` table with the used cells).
7. **Copy to the game:** `cp /tmp/castout/*.webp /workspace/ch1-redraw/wt/world/`, bump the cache token `var TOK = 'cr8'` in `block.js` (e.g. cr9), then `python3 tools/castredraw/apply.py .` (idempotent; refreshes the `@@FFF_CASTR` block after `@@FFF_GOUKIR_END`).
8. **Check in game:**
   - contact sheet, old on top / new below, used cells only: `tools/castredraw/sheets.py` -> `/workspace/ch1-redraw/shots/`.
   - in-game lineup: `/workspace/pwenv/bin/python3 /workspace/ch1-redraw/cast/lineup_game.py /workspace/ch1-redraw/wt /workspace/ch1-redraw/shots/cast_lineup_<group>_ingame.png id1:0:0,id2:0:0` (id:col:row). **Hide Ryo** in the lineup (he stands at the left).
   - walk the character's scene in game (screenshots) and check full body, feet on the ground, no cut-off, not AI-looking.
   - Send pictures to Erik as each group lands; don't wait for his reply, merge into the unpublished build.
9. **Portrait:** for a new named character, add a generated painterly dialog portrait (Endo / Masa style) in `portraits/`. Never for sprites.
10. **Test:** `/workspace/ch1-redraw/test/run18.sh` (4x, SITE = tree). Baseline failures: unisets 1, challengers 1, hhplace 9, ptfix4x 0-1 (the 1x rerun of ptfix4x was 26/26). Rerun any new failure at 1x. 0 console errors.
11. **Commit** specific files (`git add world/<id>_*.webp tools/castredraw/* index.html AUDIT.md`), no push.

## 3. Pitfalls
- Don't polish cells the game never shows (e.g. Mizuno cw (2,0), kn dir 0, walk row 2; Bando kneel dir 0).
- Don't reuse old motion or generated art. The rig is code-painted; keep proportions on the shared base.
- Female skirts mid-calf/knee, proper tights without a boot shape, distinct faces per girl.
- Male students: slim base; thick only for big guys (bully2, Kurata, Gouki).
- Takedown victims use the rig too: `FFF_TD3.vicOf` in `tools/takedown/td3_block.js` picks `RA.VARS[ID]` when it exists, so adding a rig build also gives that enemy its own look in the Alley Cat takedown. After editing rig/build files rerun `python3 tools/takedown/wire.py .`.
- The disk is tight: delete your own temp frame dumps, avoid large intermediates.
- Never write "fox fire".
