
## Male students (cast pass, token cr4)
Shared slim base (tools/castredraw/males.js MSLIM = Bando/Mizuno build): bully1, bully4, kenta, yuto, art_stu, cafe_stu, hall_mon (Saeki).
Thick base (MTHICK = Gouki build): bully2 (Bruiser), kurata (Kurata Tetsu, cafeteria boss). Sota keeps his own smaller build (untouched).
bully3 (sukeban) is on the female base (girls.js BULLY3).
Used cells redrawn: bullies/hall_mon walk/run/lie/map + ALL kn/hurt rows (grep: bully cutscenes use celLoop(sh, rowOf(a.fa)) for kneel/hurt in any facing; hurtPlay(dir) and the act kneel (row 3) are generic); kenta/yuto/art_stu/cafe_stu walk/run/idle/map (sit/cower sheets keep old art); kurata cw/run/lie/map + all kn/hurt rows. Girls' kneel now uses Aoi's composed one-knee kneel (V.knAoi).
Not yet done: drum (marching band uniform). [STALE LINE FIXED Dec 7: stu_tanaka/mori/kimura, daichi, iori, owv_boy, rc_/rs_ background boys were done in 81f00f0.] Also open: art_gen, s_pony, nurse, Genji/Tatsumi. See /workspace/handoff/START_HERE.md and /workspace/handoff/CAST_REDRAW_HOWTO.md.


## Alley Cat takedown builds (Dec 7, @@FFF_TD3 `vicOf`)
| Enemy ids | Victim build in the takedown |
|---|---|
| Any id with its own rig (bully1-4, paint, stu_mori/tanaka/kimura, kenta, daichi, iori, hall_mon, rc_*, rs_*, hc_*, owv_*, etc.) | its own rig and paint |
| c2_boso*, bouncerK/N, c2_doormanY, ck_dealerK/N | THUG_T (thick), generic paint for now |
| c3_mari, ck_hostessK, hc2_mayuY, tn_emiY, tn_kyokoY, tn_neneY, nami, s_pony | BULLY3 build (female base), borrows Bully3's paint for now |
| everything else that is a plain foe (drum, c2_punk*, c2_hustlerY, c2_suit*, c2_gray, chinpira1B, c3_acol/scout/smug/steve, tn_a_*, hc2_* boys, etc.) | THUG_S (slim), generic paint for now |
| bosses / mini-bosses (gouki, mb*, c2_boss, c3_boss, ...) | never (opnCheapFoe excludes them) |
To give an enemy its own look, add a `RA.VARS[ID]` entry in tools/castredraw and rerun `tools/takedown/wire.py`.
