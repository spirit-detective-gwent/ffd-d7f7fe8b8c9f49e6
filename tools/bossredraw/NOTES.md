# tools/bossredraw: Nails / Tetsu / Jin redrawn (branch boss-redraw off nm-arc-int e4b0582). NOT published.

## DONE
- Stage 0: wiring audit + boss.js rig (fork of tools/punksredraw/punks.js) + bake.html/bake.py (per-boss scale calibration vs the old sheets) + contact.py.
- Stage A (Nails): art pass (flatter perm with nape from behind, cutaway jacket hem, tapered forearms + white shirt cuffs + gold cufflinks, bigger
  hands with gold nails, peaked lapels, pocket square), baked to world/mb2_arcadeB_*.webp (walk/run/idle/hurt/kn/down 8x4|4x4, lie, map, fig, fig_hurt,
  fig_down 248x224 = the cel51 odd sizes replaced) and world/bsp_nails_{w,c}.webp (in place, reloaded with ?v=boss1). Wired by the FFF_BOSSR block
  (block.js, apply.py; inserted before the 't3113u: Genji teaching-gym entry camera' comment, away from FLIPR/PUNKR/SUITR). Keys re-pointed: mb2_arcade_*, kuroda_*.
  In game: scene_still / ref_battle show the new art, 0 console errors; battle board draws 92x74 css like every enemy.
  Stills: /workspace/boss-redraw/shots/nails_old_vs_new.png, nails_battle_vs_ryo.png, nails_overworld.png.

## DONE (continued)
- Stage B (Tetsu): face fixed (the 'back' curl landed mid-face: curls now sit above the brow, hairline higher), short flared aloha sleeves, untucked floral shirt that hangs open over the white tee,
  gold chain, swagger walk with hand in pocket, NEW idle (chinpira1_idle, hands on hips). Baked to world/chinpira1B_*.webp (+ bsp_punk_{w,c} in place, reloaded ?v=boss1).
  FFF_BOSSR SETS.tetsu re-points chinpira1_* and j6_tetsu_* (incl. swag, idle SHC 4). Stills: shots/tetsu_old_vs_new.png, tetsu_battle_vs_ryo.png, tetsu_overworld.png. 0 console errors.
  Known: the brow scar / stubble are faint at 1x (readable in the 124px fig as light lines); portrait is a painting, sprite is pixel-cel.

- Stage C (Jin): lime hooded jacket with black rib, black tee + slim trousers, lime-soled sneakers, shaggy black hair with lime tips and a fringe kept above the brow (face reads), hood on the back.
  NEW file names world/mb2_gameKB_* (phones cache mb2_gameK_* under ?v=v6579; the old files stay, unused), bsp_jin_{w,c} in place (?v=boss1). SETS.jin re-points mb2_game_* and j6_jin_*.
  Stills: shots/jin_old_vs_new.png, jin_battle_vs_ryo.png, jin_overworld.png. 0 console errors. Known: headphones barely show in the front view (collar hides them).

- Tetsu hair pass (Erik t1621u, 'afro a little too big'): curls shrunk to a close cap (ring 0.9x, curl radius 0.235R, top rows lowered), all views; rebaked chinpira1B_* + bsp_punk_*; stills retaken.

- Stage D (full suites, /workspace/boss-redraw/test/run.sh = flip-redraw/test3 template, SITE=this tree on every suite, depot via depot_tree.py MD_TREE=this tree, 4x;
  failures rerun at 1x by rerun_1x.sh, sequential, load gate 6). Logs + summary.txt in /workspace/boss-redraw/test (earlier interrupted run kept in test/prev1).
  depot played through, 0 console errors; no_old_art PASS (incl. the new mb2_arcadeB / chinpira1B / mb2_gameKB sheets).
  ws_*: 19/19 suites full marks (acauto 3, acpath 8, alert 10, close_ko 5, close_survive 6, hide 6, pull 3, q 4, run 3, scale 2, shots 1, spot1 9, spot2 4, spot3 4, stub 3,
  throw 10, walk 3, whistle 6; clean: Page.goto load timeout at 4x -> 32/32 at 1x).
  ms_bridge 63/63, ms_minato 100/100, ms_quay 65/65, ms_approach 64/64, ms_chain (load timeout at 4x) 30/30 at 1x.
  ns_t_fix 13/13, ns_t_a 16/16, ns_t_c 22/22, ns_d 42/42, ns_turf 9/9; ns_t_b load timeout at 4x -> 40/42 at 1x (auto:radio_call_on_first_entry, auto:leaving_lets_them_pass):
  the SAME 40/42 on e4b0582 itself at 1x (test/base/ns_t_b_e4b0582_1x.log), so a pre-existing baseline, not this branch. 0 console errors in every suite.

## NEXT
- Nothing left on this branch. Merge into nm-arc-int alongside jin-arc / casino-arc / flip-redraw / punks-redraw / suits-redraw / flip-portrait, then rerun
  `python3 tools/bossredraw/apply.py` (idempotent) and the combined suites. Later (post-release): the other 9 Ch2 types from the audit.

## Wiring audit (e4b0582)
- Nails mb2_arcade: walk/run 8x4 (208x272 cells), idle/hurt/kn/down 4x4, lie 672x128, map 129x256, fig 124x192 all EMBEDDED base64 in index.html
  line ~4582 (aliases kuroda_*). fig_hurt/fig_down -> roster/mb2_arcade_fig_*_cel51.webp. C2K 1.17. Strike poses world/bsp_nails_{w,c} (124x192).
- Tetsu chinpira1 (+ j6_tetsu): walk/run/swag 8x4, hurt/kn 4x4, lie, map 105x256, fig EMBEDDED (same line); fig_hurt/down roster/. No idle. C2K 1.16.
  Special cine 'punk' = Tetsu -> world/bsp_punk_{w,c}.
- Jin mb2_game (+ j6_jin): world/mb2_gameK_* files (walk/run 8x4, idle/hurt/kn 4x4, lie, map 99x256, fig, fig_hurt, fig_down 248x224). C2K 1.12. bsp_jin_{w,c}.
- Old heights (alpha>40): walk front ~235/230/233 px in 272 cell (ground 260); fig 186 (feet 190); map 238/233/236.
- Old sheets extracted for comparison: /workspace/boss-redraw/old/.
