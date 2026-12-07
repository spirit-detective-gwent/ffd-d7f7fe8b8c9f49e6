# tools/punksredraw: Nails' crew (Leopard Punks) redrawn (branch punks-redraw off nm-arc-int e4b0582). NOT published.

## DONE
- Step 4 (Dec 6 2026, /workspace/punks-redraw/test/run.sh = flip-redraw/test3 template, SITE=$T on every suite, depot via depot_tree.py, PT_SPEED=4):
  test_no_old_art PASS; test_battle 16/16; depot played through, 0 errs / 0 console; ws_* 20 suites full marks except ws_q (Page.goto 30s load timeout)
  and ws_spot2 3/4 (spot2:spot); ms_bridge 63/63, ms_minato 100/100, ms_quay 65/65, ms_approach 64/64, ms_chain 30/30; ns_t_fix 13/13, ns_t_a 16/16,
  ns_t_b 42/42, ns_t_c 22/22, ns_d 42/42, ns_turf 9/9. 1x reruns on this tree: ws_q 4/4, ws_spot2 4/4. 0 console errors in every suite.
- Step 3: stills in /workspace/punks-redraw/shots/: old_vs_new_ingame.png (Ginko arcade, old vs new), final_old_vs_new.png (sheets), final_walk.png, final_act.png,
  final_clips.png, scale_with_flip.png / _zoom.png (new Flip + Ryo + Aoi + 3 looks; made on scratch merge tree /workspace/punks-redraw/scale = branch punks-scale-tmp, NOT for merging),
  battle/Y{1,2,3}_{idle,blade,snap,ko}.png + battle_contact.png (board stand vs Ryo and the attack clips). scene_still.py makes the map stills.
- Step 2: Murasaki (Y1) regent now a swept quiff with comb strands (side view = swept hair, front = pointed lock), smoking hand reaches the mouth (act sheet row 0); rebaked into world/.
- Step 1: clip hook moved INTO the engine scope (block @@FFF_PUNKR_ENGINE after FFF_CBSETS_BATTLE_END; picks by ST.foe/ST.me since fig.ch is the art class "bully"). test_battle.py 16/16 at 4x, 0 console errors.
- Variants found: c2_punkY1 (Murasaki), c2_punkY2 (Leopard), c2_punkY3 (Hachimaki), the FFF_YK looks every c2_punk / c2_punkg uses
  (map, fights, casino joinIns, booth/arcade). Sheets: walk/run 8x4, idle/hurt/kn 4x4, lie, map, fig, fig_hurt, fig_down + c2x_act_punkY* (4x5 street acts).
  Not touched: Flip, Nails (mb2_arcade), Suits, bsp_punk_* (that is the Ch1 'punk' boss strike pose, not Nails' crew).
- punks.js: Flip's 2.5D cel rig, per-look wardrobe/build; seamless limbs (limbChain), trouser seat block, props (cig, spray can, knife, chain).
- bake.py/bake.html repaint IN PLACE (same file names + layouts, so FFF_YK wiring, C2K 1.15 and test_no_old_art regex are unchanged; no merge conflict
  with flip-redraw). Old art stays in git (e4b0582). New board clips world/c2_punkYn_clip_{blade,punch,snap,slouch}.webp.
- block.js/apply.py: one marked block @@FFF_PUNKR_BEGIN..END inserted right BEFORE the FFF_YK module comment (Flip's block goes after it).
- sheets.py: review stills from baked sheets (old vs new, walk, act, clips).

## NEXT
- Merge into nm-arc-int with jin-arc, flip-redraw, casino-arc, suits-redraw: rerun `python3 tools/punksredraw/apply.py` after the merge (idempotent; it re-places both marked blocks).
- Not run here (not in the test3 template): tk_staged / tk_masa / nt (known stale: 50/55, 15/20, 37/47), gs_*, gb_all, pt4x_tk; run them on the combined release build.
- Scratch-only: /workspace/punks-redraw/scale (branch punks-scale-tmp = this + flip-redraw, for the scale still). Do not merge it; delete when done.
