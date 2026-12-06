# tools/flipredraw: Flip redrawn (branch flip-redraw, off bbe3325 / v6.5.79)

## What it is
- `flip.js`: Flip painted from scratch by code (no source bitmaps, nothing generated). A small 2.5D rig: 3D joints turned to the facing and
  projected, so one pose gives front / left / right / back. Depth-sorted capsules and coat panels, ink outlines, flat 3-tone cel fills
  (base / +28% light / x0.62 shade, the FFF_YK rule). Design: big flared white tokkōfuku (padded shoulders, hem flare, folds, gold edges,
  medallion marks on the front panels and a big one on the back), leopard shirt + gold chain, dark wide trousers, white shoes, tinted shades,
  bold blond pompadour (~60% of head height), cast proportions (~5.5 heads, Ryo-like chunkiness). Idle = fists on hips (the old silhouette).
- `bake.html` + `bake.py`: headless Chromium bake (free port, own server) -> `world/n13flipR_*.webp`. `bake.py [outdir] [keys]`.
- Sheets, same layouts as the n13flipY sheets they replace: walk / run 8x4 (rows front, left, right, back; 208x272 cells, ground y 259),
  idle / hurt / kn 4x4, map 99x256, fig + fig_hurt 124x192 (feet row 187, centre 62), fig_down 248x224 (head left), lie 672x128 (2 cells, head right).
  Battle clips (one row each, 170x192 cells at the figure's scale): clip_punch (5), clip_flare (4), clip_rag (5).
- `block.js` + `block_battle.js` -> `apply.py` inserts ONE marked block `@@FFF_FLIPR_BEGIN ... @@FFF_FLIPR_END` right after the FFF_YK
  (Nails questline) module, and changes one token in that module's idle warm-up list (`n13flipY` -> `n13flipR`). Idempotent. On a merge
  (jin-arc etc.) just rerun `python3 tools/flipredraw/apply.py`.

## Overworld (stage 1 + pass 2)
Every scene asks for the shared `n13flip_*` keys (walk-up / meet Nails, Gekko tin, Nails' base and debriefs, takeover + nails-turned,
Waga / Masa / Gōda streets and finales; tools/{takeover,wagastealth,nq,s2,masastreets,godastreets} only use the id `n13flip`), so the block
re-pointing those keys replaces him everywhere. Size multiplier C2K.n13flip 1.26 -> 1.28 (pass 2b: broad shoulders shX 35, head R23, coat rT40/rM44/rB64, elbows-out fists on hips).

## Battle (stage 2), nothing starts a fight yet
- Character `n13flip` (built on the Punk Brawler record): 40 HP base; in Ch2 world fights the FFF_HPC lieutenant row sets HP
  (Normal 40 @Lv5 ... 52 @Lv8, 56 @Lv9; 48 measured at the harness's Lv7). Added to `FFF_HPC.LT` (deferred, FFF_HPC is defined later).
- Deck: Pomp Jab 3x2 (x3), Leopard Cross 6 (x2), Coat Flare Guard 3 (x2), Red Rag charge (x1), Cheap Shot (x1). Cards carry clips.
- BOSSSPEC `n13flip` "Red Rag": tell = Red Rag (coat flourish, rag held out; clip flip_flare), then Red Rag Strike 5x2 (clip flip_rag).
  Counter: brace, end the turn with Guard 3+ (read guardup, rn 3); break label SAW THROUGH IT. start 20, turn 26, dmg 1.4 (Saeki/Punk-lieutenant range).
- Board size: same 124x192 slot as every enemy; on the arcade stage Flip, a Punk and Kaneda all draw 92x74 css (shots/battle_vs_ref.png).
- XP: Ch2 wins still pay the old flat bondWinXP; the balance draft's 24 XP for Flip (The Hold) is NOT implemented here.

## Portrait check
portraits/flip_neutral.webp / flip_angry.webp: blond pompadour, tinted aviators, leopard open shirt, gold chain, white coat, all match
(chain added to the sprite). Differences: the portrait's coat is a shaggy white FUR coat with a fur collar (no medallion marks, no
tokkōfuku cut), and the portrait reads heavier-set. Not regenerated (not mine to do); flag for Erik: either keep (portrait = his off-duty
coat) or regenerate a portrait in the tokkōfuku with medallion marks.

## Tests
- `test_battle.py <tree> [out]` (PT_SPEED=4): battle set end to end + stills battle_idle / redrag_tell / redrag_mid / ko_*.
- `ref_battle.py <tree> <foe> <out>`: opening board vs a reference enemy. `scene_still.py <tree> <out>` (ROOM=arcade): Flip beside Ryo.
- tools/yk/test_no_old_art.py: n13flipR added to the new-art allow-list.
- Full run: /workspace/flip-redraw/test/run.sh (copy of nm-arc-int/test5/run.sh on this tree + flip_battle + no_old_art), logs + summary.txt there.

## Results: full run 1 (Dec 6 2026, /workspace/flip-redraw/test, 4x, scooter at 1x)
- All suites EXIT 0, 0 page/console errors, except:
  - gs_wc and gs_hr: Page.goto 30s load timeout (infrastructure). Rerun at 1x: 32/32 each (gs_*_1x.log).
  - tk_staged 50/55, tk_masa 15/20, nt 37/47: known superseded baselines (same as nm-arc-int/test5); pt4x_tk 26/26 + 2 baseline findings.
- flip_battle 10/10, no_old_art PASS, gb_all 118/118, every ms/ws/ns/gs/land suite full marks.
- pt4x_tk..ms_quay ran on pass-2a art; ms_approach onward on 2b (rerun of the early half on 2b: test2b/).
- Pass-2b stills: shots/old_vs_new_p3.png, walk_contact_p3.png, scale_p3.png, battle_vs_ref_p3.png, p3b/battle_idle.png, p3b/redrag_tell.png, p3b/ko_1800.png.
- Run 2 (test2b/, early half on 2b art): same results as run 1 (known baselines tk_staged 50/55, tk_masa 15/20, nt 37/47).
  ws_stub and ms_chain exited 1 on a Page.goto load timeout; reruns at 1x with SITE=flip-redraw/wt: ws_stub 3/3, ms_chain 30/30, 0 console errors.
- Caveat: the run.sh template (from nm-arc-int/test5) runs the ws_* / ms_* suites without SITE, so in the full runs they defaulted to
  /workspace/waga-stealth/site and /workspace/masa-streets/site, not this tree. Only the two reruns above used flip-redraw/wt.
- Run 3 (test3/, SITE=$T fixed; depot assets from this tree via test3/depot_tree.py), 4x, on this tree:
  ws_* 18/19 suites full marks (ws_clean: load timeout), ms_bridge 63/63, ms_minato 100/100, ms_chain 30/30 (ms_quay, ms_approach: load timeout),
  ns_t_fix 13/13, ns_t_a 16/16, ns_t_b 42/42, ns_t_c 22/22, ns_d 42/42 (ns_turf: load timeout), depot played through with 0 errs / 0 console.
  Full audit + fix: /workspace/nm-arc-int/TEST5_SITE_BUG.md; corrected script /workspace/flip-redraw/test3/run.sh.
  Run 3 load-timeout reruns at 1x on this tree (SITE=$T): ws_clean 32/32, ms_quay 65/65, ms_approach 64/64, ns_turf 9/9, 0 console errors.
