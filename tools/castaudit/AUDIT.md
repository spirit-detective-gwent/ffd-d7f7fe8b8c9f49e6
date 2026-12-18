# Ch1 cast sprite audit (read-only), Dec 6 2026
Tree: /workspace/ch1-redraw/wt (branch ch1-redraw, off d70877f = live v6.5.80). Method as /workspace/ch2-enemy-audit: tools/render.py boots the game (own free-port server,
h.Game, DPR 3), draws every id with the game's own IMG / frameBg in an overlay (idle front/side, side walk 0-7, front walk, battle figure), 0 console errors.
Dialog portrait = portraits/<key>_*.webp resolved through PT_PAINT. Metrics: metrics.json (idle height in css px, width/height, max side-walk stride = foot span / height, lower-leg change).
Reference: Ryo 80 css tall, w/h 0.33, stride 0.26. New Flip stride 0.51.

Pictures: shots/char_<id>.png (one per character: idle, walk, fig, portrait), shots/GROUP_1..5_*.png, shots/CONTACT_ALL.png (all five groups side by side).
Close-ups: zoom/z1-z6 (walks), f1-f4 (battle figs), raw_maps.png, raw_misc1/2.png (scene art, sit/crack-walk/nurse sheets).
GGD-174/175/178/179/181: no notes for these ids exist in the repo NOTES/HANDOFF or memory; only lead is /workspace/audit_ch1cards (older card-fighter audit, "likely GGD-179").

## Findings
- Nearly every Ch1 sprite is a full-body cel-rig figure (Ryo's rig). None are cut off, legless or half-body. The weak points are the walk (legs barely move,
  stride 0.23-0.27 vs Flip's 0.51), stiff tube arms, flat arms-down battle figs, odd white headband smears on side views of the first-year bodies
  (art_gen, cafe_stu, rc_*, rs_*), and a few older AI-looking map images.
- Worst: Bando / Kurata / Mai (mb_field / mb_cafe / mb_art, ids bando / kurata / mai): the map images are an older painted/AI-looking style, static, no walk sheet.
  Mizuno (library boss): semi-realistic walk + map, does not match the cel cast.
- Ryo and Aoi share the same shuffle walk (0.26): if the cast moves to Flip's rig the leads will look stiffer than everyone around them; Erik's call.

## Table (priority: 1 = redraw first)
| Pri | Character | sprite key(s) | Where | Build / look | Portrait |
|---|---|---|---|---|---|
| 1 | Arai Sota | s_boy, hc_sota, sota_fig (+ s_boy_smile/hurt/kn/lie/gf/cuhd, lshp_boy_sit, dl_boy_sit, sota_piano) | On-Call Room, handheld, Sota scene, Silent Study | cel rig, 78 css (Ryo 80), shuffle walk, arms-down fig | yes (sota); handheld hc_sota had none wired |
| 2 | Gouki Daimon | gouki (+ kneel, down, cw) | gym finale, crack, shrine | cel rig, boxy 0.46 wide, shuffle walk; kneel is a slab, down a smear | yes, 4 moods |
| 3 | Bando / Kurata / Mai | bando (walker), mb_field / mb_cafe / mb_art maps, kurata_fig, mai_fig | relay bosses (field, cafeteria, art) | old AI-looking map images, no walk sheet (Kurata, Mai) | yes |
| 4 | Mizuno Sho | mizuno | library boss | semi-realistic, off-style (walk fine) | yes |
| 5 | Gouki's crew | bully1-4 (+ kneel) | opening, escorts | cel rig shuffle; Bruiser a blob; kneel figs blocky | bully2-4 yes, Hothead uses shared "student" |
| 6 | Intro students | stu_tanaka / stu_mori / stu_kimura | opening fight | cel rig shuffle | files exist, wired via tut ids only |
| 7 | Saeki, Drumline Boy, Art Club Girl | hall_mon, drum, paint | Art & Music wing foes | cel rig shuffle | yes |
| 8 | Nurse Shiraishi | nurse (+ band/chk/nod/tend) | nurse's office | good walk (0.46); arms-down fig | yes |
| 9 | Genji, Coach Tatsumi | kurogane, tatsumi | gym | bulky cel, shuffle | Genji yes |
| 10 | Named students | hina kenta yuto mio rin kaedef rikuf ayaf art_stu cafe_stu hc_glitch | library, art room, handheld | cel rig shuffle | mostly yes |
| 11 | Background students, victims | art_gen owv_boy owv_girl rc_* rs_* daichi iori hc_* | races, side quest, escorts | cel rig shuffle; victim boy short | none for Daichi, Iori, victims, rc_*, rs_* |
Not Ch1 / off: Ban Shigure (Ch2 audit), Dr. Tsukikage, wardens (off).

## Rules for the redraws
Sprites code-painted on Flip's rig (tools/flipredraw/flip.js), never generated, never art/_unused_generated_DO_NOT_USE; real stride walk, arm swing, braced battle pose;
re-runnable apply.py with marked blocks; Sota a bit shorter and slighter than Ryo (done in the Sota pass: 72 css vs 80, narrower shoulders).
Order: Sota, Gouki, Bando/Kurata/Mai, Mizuno, Gouki's crew, intro students, Saeki/Drumline/Art Club, Nurse touch-up, Genji/Tatsumi, named students, background students.

## Scope (Erik, Dec 6, t1634u / t1635u): the WHOLE game is redesigned to the new Chapter 2 redraw style
Style = Flip / Suits / Punks / Tetsu redraws (flip-redraw, suits-redraw, punks-redraw, boss-redraw): their proportions, 3-tone cel shading, face detail and clothing detail,
on Flip's code-painted rig with real stride walks. Everyone gets the full style EXCEPT Ryo and Aoi:
- **Ryo and Aoi are NOT restyled.** Keep their current designs and all their painted outfits. They only get new walks, built so the walk works with every existing outfit
  (of_ryo_* / of_aoi_* sheets): Ryo = Yusuke Urameshi (Yu Yu Hakusho) slouched delinquent swagger, loose shoulders, hands in pockets, unhurried;
  Aoi = Maki Zen'in (Jujutsu Kaisen) upright, calm, confident, long steady stride, minimal wasted motion. Done after Sota, after the cast pass (or where Erik says).
- **Aoi recolour (Erik t1651u):** her battle sprite is approved as perfect. Recolour her overworld/walk sheets (default uniform and every outfit sharing those colours)
  to the battle sprite's palette: green replaces the navy. Sample exact colours from the battle sprite art; keep her design, shapes and katana unchanged.
  Do it together with her new Maki stride walk, and save a before/after still to shots/ (e.g. shots/aoi_recolour_before_after.png). Erik does not need redraw pictures sent.
- Sota stays visibly shorter and slighter than Ryo (72 vs 80 css now; recheck against Ryo's new walk).

## Whole-game redraw plan (order)
1. Sota (done in this branch, pass 2: Ch2-style detail).
2. Ch1 cast, in the order above: Gouki; Bando/Kurata/Mai; Mizuno; Gouki's crew; intro students; Saeki/Drumline/Art Club; Nurse Shiraishi; Genji/Tatsumi;
   named students; background students + victims (portraits for the ones missing them).
3. Ch2 characters still in the old style (from /workspace/ch2-enemy-audit/AUDIT.md): Goda Daizo (mb2_sento), Foreman Masa (mb2_depot), Hustler Runner (c2_hustler / n13hus),
   Depot Rider / Dock Hand (c2_boso, c2_bosoD), Kaneda (c2_doorman), Sabu (n13sb), Cage Cashier (ck_cashier); touch-ups: Sada, Kaji (nq cel rig), Man in the Dark (c2_gray),
   Club Hostess / Sayo (ck_hostess, j6_sayo), Ban Shigure (enforcer). Already new style: Flip, Sinister Suits, Leopard Punks, Nails, Tetsu, Jin, Bouncer, Club Dealer, Kagerō (c2_boss, fine).
4. Ch2/Ch3 NPC and shopkeeper cel-rig cast (nq_*, npc_*, tn_*, gs_*, j6_*, c3_*, npc3_*) in the same style after the above, where Erik wants them.
5. Ryo + Aoi walks (no restyle, all outfits) + Aoi navy->battle-green recolour.

## Ryo v7 + Aoi v4 skins on the new rig (Erik t1698u / t1700u) - status Dec 7
Rig: wt/tools/ryoaoi (ra_v7.js approved rig -> ra_patch.py -> ra.js, wardrobe.js, bake.py, stage.py, apply.py block @@FFF_RYOAOI). Builds: Ryo slim (v7), Aoi slim (v4, battle green).
Converted (both characters, sheets walk / jog / rdy / kn / sparkn / carry / hcarry / walk_cap / jog_cap / rdy_cap):
school uniform, hoodie, rider, suit, sukajan, peacoat, oilskin, mariner, yankii, yankiil, yankiis, kitsune (Ch2 Jin set), yuhappi (Ch2 Gōda set), nightrun (Ch2 Masa set).
Also converted (commit 514083a): amb / ambv, gym, cact, pat, gpick / gplant / ppick, cin (Ryo) for the uniform + all 13 outfits; sit / midsit (+caps, Aoi annex), sitwrap (Ryo), lie (both); the 54 worn-gear overlays (phones / lamp glass / spork / ofuda) moved onto the new heads / hips. Kept as they are (portrait / battle-card class): act (card art), ds, stand, kneel_still, cuhd, concept / plain / blade figures. In-game stills: shots/ra2_ingame_*.png (raw shots in shots/ra2_ingame_raw/).
Aoi green: approved v4 base #3a5443 (light #718478, shade #24342a); battle sprite samples base #37463d, light #505d50, shade #1e2d28 (v4 is a touch greener / brighter).

### Known pre-existing failure: "Neon Game Center seal taken" (live 15bc4e1)
Fails the same way on live 15bc4e1 (B582_pt4x / R582_pt1x, 0 console errors): Jin's stage stays "won" instead of "done". Cause: a test-harness bug, not a game bug.
P6.takeSeal -> takeMedal sets seal_game at once, plays Jin's talk, then asks the bond question (bondAsk 'c2_jin_after'); only that answer's callback runs
P6.finishQuest(), which moves the stage to "done". The old play-through set and cleared FFF_BOND in the same step and stopped advancing as soon as seal_game
was set, so the question was never answered. Fix (ch1-redraw only, test side): wt/tools/ptfix/pt_ch12.py keeps FFF_BOND='fierce', advances until
FFF_S2P6.stg()==='done', then clears it. Game code unchanged.

## Builds (Erik t1699u: every character on the new rig, SLIM by default, THICK only for clearly big / heavy characters; heights kept) - Dec 7
Overworld only (Erik t1702u): card-battle / handheld-challenger art (figs, bsp_*, c2x_act_*, clip_*, hc_* challenger sheets, challenger seats) is never changed.
Slim reference = Ryo v7 (shX 21, legR 10.4/9.2/7.4, armR 6.8/6.1). Thick reference = Flip (broad build).
| Character | Sheets | Build | Status |
|---|---|---|---|
| Ryo | ryo_* / of_ryo_* | slim | done (v7, uniform + 13 outfits) |
| Aoi | aoi_* / of_aoi_* | slim | done (v4 green, uniform + 13 outfits) |
| Arai Sota | s_boy_* (+ scene art) | slim, shorter than Ryo | done (overworld only; hc_sota_* / sota_fig / lshp_boy_sit / dl_boy_sit* stay live art) |
| Flip | n13flipR_* | thick (built broad on purpose) | done, unchanged |
| Suit / Runner / Dealer | c2_suitN1/N2_*, ck_dealerN_* | slim | done, unchanged |
| Bouncer | bouncerN_* | thick ("a wall") | done, unchanged |
| Leopard Punk Y1 Murasaki | c2_punkY1_* | slim ("lean and tall") | was thick: redone slim Dec 7 (overworld sheets only) |
| Leopard Punk Y2 Leopard | c2_punkY2_* | thick ("stocky") | unchanged |
| Leopard Punk Y3 Hachimaki | c2_punkY3_* | slim ("middleweight") | was thick: redone slim Dec 7 (overworld sheets only) |
| "Nails" Kuroda | mb2_arcadeB_* | thick ("heavy, broad, imposing") | unchanged |
| Street Punk Tetsu | chinpira1B_* | thick (brawler, thick neck) | unchanged |
| "High-Score" Jin | mb2_gameKB_* | slim ("lean and tall") | was thick: redone slim Dec 7 (overworld sheets only; bsp_jin_* untouched) |
| Gouki Daimon | gouki (+ kneel, down, cw) | slim by default (gang leader, not described as heavy) | DONE (overworld sheets walk/cw/run/hurt/kn/map/lie on the shared rig, tools/goukiredraw; gouki_down / gouki_kneel / battle art untouched) |
| Bando / Kurata / Mai | bando, mb_field / mb_cafe / mb_art | slim | Bando DONE (tools/castredraw, walk/cw/run/hurt/kn/map/lie); Kurata and Mai to do |
| Mizuno Sho | mizuno | slim | DONE (tools/castredraw: cw/kn/walk/map; mb_lib battle art untouched) |
| Gouki's crew | bully1-4 | slim, except Bruiser (bully, described as a blob / big) = thick | to do |
| Intro students, Saeki, Drumline Boy, Art Club Girl, named + background students | see table above | slim | to do |
| Nurse Shiraishi | nurse | slim | to do |
| Genji, Coach Tatsumi | kurogane, tatsumi | thick (bulky gym men) | to do |
| Ch2 old-style: Goda Daizo (mb2_sento) | | thick (bath-house boss, big) | to do |
| Foreman Masa (mb2_depot) | | thick (dock foreman) | to do |
| Hustler Runner, Depot Rider / Dock Hand, Kaneda, Sabu, Cage Cashier, Sada, Kaji, Man in the Dark, Hostess / Sayo, Ban Shigure | | slim | to do |

## Characters missing from the tables above (found Dec 7: every world/*_walk.webp sheet not named in this file or the Ch2 audit). All slim by default.
- Harbor fighters and bosses (c3_acol, c3_boss, c3_scout, c3_smug, c3_steve, mb3_dock, mb3_market, mb3_pier) are removed. c3_mari stays as a Chapter 2 crowd sheet, not a fighter.
- Shop / quest NPCs: gs_hirata, gs_naka, gs_saito, gs_ueda; nq_bandaiY, nq_booksY, nq_chiyo, nq_clerkY, nq_dagashiY, nq_depclk, nq_drugY, nq_gachaY, nq_haru, nq_hase,
  nq_mori, nq_nao, nq_tomeY, nq_udonY; npc_fence, npc_fence2, npc_fence3, npc_stall; npc3_fence, npc3_ferry, npc3_fish, npc3_kid, npc3_net, npc3_stall; nami.
- Town kids: tn_emiY, tn_ganY, tn_junY, tn_kyokoY, tn_maxY, tn_neneY, tn_renY, tn_shinY, tn_takeruY.
- Handheld / race / side-quest: hc_haru, hc_kaito, hc_rin (challenger sprites: card-battle art, NOT redrawn), hc2_dashY, hc2_genY, hc2_hayamiY, hc2_kojiY, hc2_mayuY,
  rc_gen, rc_kota, rc_rei, rc_shin, rc_taichi, rc_yuma, rs_hoshi, rs_jun, rs_ren, rs_sho, rs_taro, s_pony, fc_kameY.
- Night shift: ns_hire_hiro, ns_hire_jun, ns_hire_taki, ns_kenta. Ch2 extras: c2_bosoK2, c2_suitK1, c2_suitK2, ck_hostessK, n13flipY.

## Used cells (Erik t1743u: only these are repainted; every other cell keeps the old art)
- Gouki (THICK build, t1742u): gouki_cw / gouki_walk / gouki_run all 4 directions (BW_IDS walker; gkStepTo animates cw row 0), gouki_kn row 0 cols 0-3 (front kneel, knf breathing),
  gouki_hurt row 0 (hurtPlay dir 0), gouki_map, gouki_lie (gkFloorPose). Never: gouki_down, gouki_kneel, gouki_fig (card / KO art).
- Bando: bando_walk / bando_run / bando_cw all directions (BW_IDS), bando_kn row 0 (front kneel, fldKneelMid dir 0), bando_hurt, bando_map, bando_lie.
- Mizuno: mizuno_cw col 2 row 0 (front stand), mizuno_kn row 0 (front kneel), mizuno_walk row 2 only (nurse memory scene), mizuno_map.

## Shared bases (Erik t1746u-t1748u)
- **Female-student base FSTU** (tools/castredraw/girls.js, derived from Mai only; edit FBASE to re-derive): Aoi's female body re-proportioned, white sailor top + navy skirt (lowC),
  socks, Aoi's cap + bangs + girlBack hair. Overlays per girl:
  - Mai (mai_*): long black hair, pink headband, mid-calf skirt, aura. Used: mai_cw all dirs, mai_run, mai_kn row 0, mai_hurt row 0, mai_lie.
  - Art Club Girl (paint_*): orange bob, red bandana, beige smock, yellow scarf, ankle socks, aura.
  - Hina: long black hair, red clip, dark tights. Mio: brown side braid, glasses, beige cardigan. Kaede (kaedef): auburn bun, glasses, brown apron.
    Aya (ayaf): black twin tails with pink ties, lavender cardigan, dark tights. Used for these walkers: _walk / _run / _idle all directions, _map.
  - Still to map: rin, owv_girl, female rc_* / rs_* / hc_* background students.
  - EXCLUDED: Nurse Shiraishi (adult, own body).
- **Male-student base**: the slim cast build (Bando / Mizuno proportions, tools/castredraw/cast.js) for every male student except Sota (keeps his own smaller build, t1748u).
  **Thick variant**: Gouki's build (tools/goukiredraw/gouki.js) for genuinely big characters only: Gouki, Kurata Tetsu (cafeteria boss), Bruiser (bully), Coach Tatsumi / Genji if confirmed.
- Enemy builds for the takedowns: THUG_S (slim) / THUG_T (thick) in tools/takedown/enemy.js.
