# GGD-116 card-battle redraw — progress (v6568-cardsets)

## Done
- fecbce3: full current-clothes redraw of Ryo + Aoi wired as DEFAULT art via base keys
  (14 inline IMG keys, 11 CLIPS DATA sheets, 9 board/ + 6 roster/ + 2 pcfig/ webps, same pixel sizes, ?v=rd6568).
  Covers all 17 clips (175 frames; ryo_back f4 = approved preview), FFF cels charge/wind/swing1/hay,
  board stills, roster hurt/down/kneel, card faces (ryo_concept/stand/plain/ds/act, aoi_blade/wind, aoi_wind_combat).
- Tests: test_cardsets ALL PASS; verify_wired PASS; portrait identity 200/216 = identical to pre-change baseline
  (16 fails are the Kaito/art_stu portrait issue, not in this branch's base).
- Perf vs live-art baseline (redraw/game_old): battle fps 59.4–60, heat at 4x +0.5 (Ryo) / -1.0 (Aoi).
- Media: /workspace/v6568/review_cardsets/full/ (contact sheets per char, full_ingame_side_by_side.mp4).
- Yankii set (uniform 1/8): 16 cb_*_yankii_* stills (board idle/fire, hurt, down, card faces, FFF charge/wind/swing1,
  Aoi lightblade/wind) in cbsets/, IMG URL entries; cbsets.js keeps the idle fist swap before resolving set keys.
- Battle-scope bridge (fix for "equipped set not shown in battle"): makeFig/artStyle/poseSheet/figAnim/clashAnim/
  paintLightblade live in the battle UI scope, fffCelIm in its own scope; cbsets.js sits in the world scope so its
  reassignments never reached them. inject.py now also inserts tools/cardsets/cbsets_battle.js after makeFig and
  tools/cardsets/cbsets_cel.js after fffCelIm (resolve via root.FFF_CBSETS at call time; default = passthrough).
  artStyle falls back to whoFromKey(art key) because pcArtApply passes {art} with no ch. Verified: yankii equipped ->
  board figs + hand card faces use cbsets/cb_*_yankii_* (review_cardsets/full/battle_default_vs_yankii.png).
- FIX (default redraw): Aoi's 7 big board clips have a separate inline phone sheet (CLIPS[id].mob, used whenever
  the page is not pc-desk, i.e. on phones) that fecbce3 had left on the live art. mobfit.py measures the live
  full->mob transform per clip and applies it to the redrawn frames; wire_mob.py swaps the 7 inline sheets
  (same sizes, index.html +196 KB).

## Not done / next
- Yankii kneel (Ryo + Aoi) added (18 cb_ keys now); Aoi yankii stills re-fitted without holes() (white blouse was being
  punched as 'background pockets').
- Yankii still to do: fff_hay (gen kept drifting to back view), the 17 clip sheets, ryo_ds (night cinematic) / ryo_act (sprite sheet).
- Sets 2-8 (yankiil, suit, kitsune, hoodie, yuhappi, rider, nightrun): nothing yet.
- Tools: tools/cardsets/redraw/ (fitsheets.py, stills.py, wire.py, yk.py, wire_yk.py, perf_rd.py, verify_rd.py).
