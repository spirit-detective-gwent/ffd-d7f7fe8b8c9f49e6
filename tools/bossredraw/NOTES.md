# tools/bossredraw: Nails / Tetsu / Jin redrawn (branch boss-redraw off nm-arc-int e4b0582). NOT published.

## DONE
- Stage 0 (wiring audit, see below) + boss.js rig (fork of tools/punksredraw/punks.js) with NAILS / TETSU / JIN looks, bake.html (per-boss scale
  calibration against the old sheets), bake.py, contact.py. First Nails bake reviewed (in /workspace/boss-redraw/bake1, NOT in world/).

## NEXT
1. Nails art pass: perm still reads too round/afro from behind (shrink/flatten), jacket hem boxy in front view, arms a bit tubey in front idle,
   check gold nails + shades at 1x, check fig/bsp widths fit 124. Then bake TETSU and JIN and review each (contact.py).
2. block.js + apply.py: ONE marked block @@FFF_BOSSR_BEGIN..END (put it away from FFF_FLIPR / FFF_PUNKR / FFF_SUITR anchors). It must:
   - re-point IMG by VALUE: any IMG key whose value equals the old embedded mb2_arcade_* / chinpira1_* data URL (aliases kuroda_*, j6_tetsu_*, chinpira1g?)
     -> wUrl('mb2_arcadeB_<key>') / wUrl('chinpira1B_<key>'); also mb2_arcade_fig_hurt/fig_down (roster/*_cel51, odd sizes 259x596 / 401x220 -> new
     standard 124x192 / 248x224) and chinpira1_fig_hurt/fig_down (roster/). Re-run once later (jin-arc/casino-arc may alias at their own init).
   - Tetsu has no idle: add chinpira1_idle (+ j6_tetsu_idle) with SHC 4 (check how the world picks <id>_idle; Flip also set SHR).
   - BOSSSPEC.poses.{nails,punk,jin}.{w,c}.src re-set with a new ?v= (files are loaded with hardcoded ?v=v6575).
   - Jin: world/mb2_gameK_* repainted IN PLACE (all aliases mb2_game_* / j6_jin_* use those URLs) -> no key changes.
3. Old-vs-new stills per character -> /workspace/boss-redraw/shots/<name>_old_vs_new.png; then battle stand vs Ryo + overworld still each.
4. tools/yk/test_no_old_art.py allow-list for mb2_arcadeB / chinpira1B; full suites via /workspace/flip-redraw/test3/run.sh (SITE=this tree,
   depot_tree.py), 4x, failures rerun 1x, 0 console errors.

## Wiring audit (e4b0582)
- Nails mb2_arcade: walk/run 8x4 (208x272 cells), idle/hurt/kn/down 4x4, lie 672x128, map 129x256, fig 124x192 all EMBEDDED base64 in index.html
  line ~4582 (aliases kuroda_*). fig_hurt/fig_down -> roster/mb2_arcade_fig_*_cel51.webp. C2K 1.17. Strike poses world/bsp_nails_{w,c} (124x192).
- Tetsu chinpira1 (+ j6_tetsu): walk/run/swag 8x4, hurt/kn 4x4, lie, map 105x256, fig EMBEDDED (same line); fig_hurt/down roster/. No idle. C2K 1.16.
  Special cine 'punk' = Tetsu -> world/bsp_punk_{w,c}.
- Jin mb2_game (+ j6_jin): world/mb2_gameK_* files (walk/run 8x4, idle/hurt/kn 4x4, lie, map 99x256, fig, fig_hurt, fig_down 248x224). C2K 1.12. bsp_jin_{w,c}.
- Old heights (alpha>40): walk front ~235/230/233 px in 272 cell (ground 260); fig 186 (feet 190); map 238/233/236.
- Old sheets extracted for comparison: /workspace/boss-redraw/old/.
