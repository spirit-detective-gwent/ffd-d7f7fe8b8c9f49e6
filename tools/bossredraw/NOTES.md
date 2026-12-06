# tools/bossredraw: Nails / Tetsu / Jin redrawn (branch boss-redraw off nm-arc-int e4b0582). NOT published.

## DONE
- Stage 0: wiring audit + boss.js rig (fork of tools/punksredraw/punks.js) + bake.html/bake.py (per-boss scale calibration vs the old sheets) + contact.py.
- Stage A (Nails): art pass (flatter perm with nape from behind, cutaway jacket hem, tapered forearms + white shirt cuffs + gold cufflinks, bigger
  hands with gold nails, peaked lapels, pocket square), baked to world/mb2_arcadeB_*.webp (walk/run/idle/hurt/kn/down 8x4|4x4, lie, map, fig, fig_hurt,
  fig_down 248x224 = the cel51 odd sizes replaced) and world/bsp_nails_{w,c}.webp (in place, reloaded with ?v=boss1). Wired by the FFF_BOSSR block
  (block.js, apply.py; inserted before the 't3113u: Genji teaching-gym entry camera' comment, away from FLIPR/PUNKR/SUITR). Keys re-pointed: mb2_arcade_*, kuroda_*.
  In game: scene_still / ref_battle show the new art, 0 console errors; battle board draws 92x74 css like every enemy.
  Stills: /workspace/boss-redraw/shots/nails_old_vs_new.png, nails_battle_vs_ryo.png, nails_overworld.png.

## NEXT
B0. Tetsu first bake reviewed (/workspace/boss-redraw/bake1, NOT in world/): body/sleeves OK after shrinking the sleeves, but the FACE is wrong: a dark blob over the
   eyes/mid-face (suspect the CU extra curls cs.push([fwd*R*0.45..., -R*0.5]) / the lo=0.12 curl ring dropping onto the brow, or stubble/goatee/scar overdraw) so eyes, brows and
   scar are not readable; sleeves are still big balloons (aloha sleeve capsule radius), shirt skirt is thin/stripy. Fix those, re-review at 3x (zoom.py in /workspace/boss-redraw/tmp), then continue with B.
B. Tetsu: boss.js TETSU look (already written, unreviewed) -> bake `./bake.py ../../world TETSU` (files chinpira1B_*, incl. swag + the new idle, bsp_punk_{w,c}); add a `tetsu` entry
   to SETS in block.js: keys ['chinpira1','j6_tetsu'], file 'chinpira1B', cols walk/run/swag 8, idle/hurt/kn 4 (extra: ['swag']); POSES add punk:'punk'; check the
   world picks <id>_idle for Tetsu (SHC idle 4 + SHR) and that no other chinpira1g/ck stuff breaks. Old-vs-new: old_vs_new.py Tetsu chinpira1_ chinpira1B_ punk <out>.
C. Jin: look written, unreviewed. IMPORTANT: world/mb2_gameK_* are loaded with ?v=v6579 on phones, so bake Jin to NEW names (add PRE JIN -> mb2_gameKB_) and re-point
   mb2_game_*, j6_jin_*, mb2_gameK_* aliases in SETS (do not repaint in place).
D. tools/yk/test_no_old_art.py allow-list (mb2_arcadeB / chinpira1B / mb2_gameKB), then full suites (/workspace/flip-redraw/test3/run.sh, SITE=this tree, depot_tree.py), 4x, 1x reruns.
Tools: old_vs_new.py <Name> <oldpre> <newpre> <bsp> <out>; scene_still.py (env NPC=<id>, arg tree out); ref_battle.py <tree> <foe> <out>. Old art extracted in /workspace/boss-redraw/old.
After a merge with other branches: `python3 tools/bossredraw/apply.py` (idempotent).

## Wiring audit (e4b0582)
- Nails mb2_arcade: walk/run 8x4 (208x272 cells), idle/hurt/kn/down 4x4, lie 672x128, map 129x256, fig 124x192 all EMBEDDED base64 in index.html
  line ~4582 (aliases kuroda_*). fig_hurt/fig_down -> roster/mb2_arcade_fig_*_cel51.webp. C2K 1.17. Strike poses world/bsp_nails_{w,c} (124x192).
- Tetsu chinpira1 (+ j6_tetsu): walk/run/swag 8x4, hurt/kn 4x4, lie, map 105x256, fig EMBEDDED (same line); fig_hurt/down roster/. No idle. C2K 1.16.
  Special cine 'punk' = Tetsu -> world/bsp_punk_{w,c}.
- Jin mb2_game (+ j6_jin): world/mb2_gameK_* files (walk/run 8x4, idle/hurt/kn 4x4, lie, map 99x256, fig, fig_hurt, fig_down 248x224). C2K 1.12. bsp_jin_{w,c}.
- Old heights (alpha>40): walk front ~235/230/233 px in 272 cell (ground 260); fig 186 (feet 190); map 238/233/236.
- Old sheets extracted for comparison: /workspace/boss-redraw/old/.
