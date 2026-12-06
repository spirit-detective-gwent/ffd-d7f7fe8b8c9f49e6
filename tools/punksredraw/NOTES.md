# tools/punksredraw: Nails' crew (Leopard Punks) redrawn (branch punks-redraw off nm-arc-int e4b0582). NOT published.

## DONE
- Variants found: c2_punkY1 (Murasaki), c2_punkY2 (Leopard), c2_punkY3 (Hachimaki), the FFF_YK looks every c2_punk / c2_punkg uses
  (map, fights, casino joinIns, booth/arcade). Sheets: walk/run 8x4, idle/hurt/kn 4x4, lie, map, fig, fig_hurt, fig_down + c2x_act_punkY* (4x5 street acts).
  Not touched: Flip, Nails (mb2_arcade), Suits, bsp_punk_* (that is the Ch1 'punk' boss strike pose, not Nails' crew).
- punks.js: Flip's 2.5D cel rig, per-look wardrobe/build; seamless limbs (limbChain), trouser seat block, props (cig, spray can, knife, chain).
- bake.py/bake.html repaint IN PLACE (same file names + layouts, so FFF_YK wiring, C2K 1.15 and test_no_old_art regex are unchanged; no merge conflict
  with flip-redraw). Old art stays in git (e4b0582). New board clips world/c2_punkYn_clip_{blade,punch,snap,slouch}.webp.
- block.js/apply.py: one marked block @@FFF_PUNKR_BEGIN..END inserted right BEFORE the FFF_YK module comment (Flip's block goes after it).
- sheets.py: review stills from baked sheets (old vs new, walk, act, clips).

## NEXT
- BUG: the block wraps root.figAnim / root.clashAnim, but figAnim is not a global (engine IIFE, line ~7160-8099 area): test_battle.py died with
  "figAnim is not defined" in world eval scope. So the pk_* clips are registered but never played; hooked flags likely [false,false].
  Fix: hook inside the engine scope (like the cbsets hook at ~line 7425, or through root.CUTIN.boardClip/sheet with root._CBWHO set by the cbsets
  figAnim wrapper + a card-type hint), then rerun test_battle.py.
- Stills to /workspace/punks-redraw/shots/ (in-game: battle idle vs Ryo, scale next to new Flip, booth/arcade overworld) - not taken yet.
  Draft stills from sheets: /workspace/punks-redraw/scratch/r2_*.png, z1.png.
- Art polish: Y1 black regent reads a bit like a cap; smoke hand doesn't quite reach the mouth.
- Full suites (template /workspace/flip-redraw/test3/run.sh, SITE=this tree, depot_tree.py), 4x + 1x reruns, tools/yk/test_no_old_art.py.
