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

## Uniform-set pipeline (sets 1-8)
- Per set: redraw/sets/<set>/{gens,gen,strips}: GenerateImage edits of the current-clothes redraw (clip sheets
  gens/<clip>_g<k> 1:1, card faces + roster kneel/down + act sheet + ds scene one by one, small cels/slash tiles in
  strips from setstrips.py) with the set's outfit anchor (its idle take) as image 2.
- setbuild.py <set>: same fitter as the default (fitsheets per-clip median scale; holes() now has a ring test so
  white/light clothes are not punched), ryo_back f4 = set back-finish, aoi_slash tiles, phone mob sheets (mobfit).
- wire_set.py <set>: cbsets/<set>/*.webp; stills as IMG URL entries, clips in tools/cardsets/cbclips.json ->
  inject.py writes them into cbsets.js; clips are cloned from the base CLIPS entry on first use. cbsets.js now
  also resolves at root.CUTIN (sheet/boardClip/hasBoard/preload) by clip prefix, so card clips, warm-up preloads
  and the signature back clips (ryo_back / aoi_back) all switch.
- setcheck.py <set> <png>: equips the set, resolves + decodes every clip and still, draws default vs set frames.

## Sets done
- yankii: 22 stills + 18 clips (all 17 card/sig clips + aoi_slash), phone sheets for Aoi's 7 big clips.
  fff_hay = the back-view take (the official cel IS a back view; the earlier "drift" note was wrong).
  ryo_act (12-pose sheet) and ryo_ds (night scene) done as edits. 8.7 MB in cbsets/yankii (lazy, only when equipped).
  Known: Ryo's back kanji differ between the 3 ryo_back sheets (tiny on the board).

- suit: 22 stills + 18 clips (ryo_down needed an image-1-only edit; with the anchor as image 2 it kept returning a standing pose).
- kitsune: 22 stills + 18 clips (setcheck bad [] errs []; 8.4 MB).
- yankiil: 22 stills + 18 clips. Sets 2-8 use setpairs.py: two 16:9 source sheets stacked into one square edit
  (20 pair edits + 9 singles = 29 generations per set instead of 48), then cut back to the source geometry so the
  same fitters run unchanged. ryo_ds: Aoi in the background stays in her default uniform (it is the source scene).
- hoodie: 22 stills + 18 clips (setcheck bad [] errs []; 8.8M).
- yuhappi: 22 stills + 18 clips (setcheck bad [] errs []; 8.9M).
- rider: 22 stills + 18 clips (setcheck bad [] errs []; 8.9M).
- nightrun: 22 stills + 18 clips (setcheck bad [] errs []; 8.7M).

## Final checks (2026-11-28 ~19:00 EST)
- test_cardsets: ALL PASS (57 checks, 8 sets, 408 required keys). verify_wired (v6560 portraits): PASS. Portrait identity: 200/216 (baseline).
- perf_rd.py 2 runs (perf2.log), live vs new, 390x844 dpr3: fps 60/60 idle + attack both chars; 4x-throttle attack ~59.
  Heat (busy %) delta new-live: ryo idle -0.2, ryo attack +0.5, ryo 4x +3.1, aoi idle +0.6, aoi attack ~+1.7, aoi 4x -1.1. Load 1.10 s vs 1.12 s. Heap ~55 MB both. No page errors.
- Ownership: SETS has all 8 ids; setOf = ofEq(ch) in SETS. yankii, yankiil, suit, hoodie, rider are wearable on this branch. kitsune, yuhappi, nightrun have no outfit/shop entry here (ids come from the tourney jobs_uni branch), so their art only shows once that branch merges.
- cbsets total 70M (~8.4-8.9M per set).

## Not done / next
- Yankii kneel (Ryo + Aoi) added (18 cb_ keys now); Aoi yankii stills re-fitted without holes() (white blouse was being
  punched as 'background pockets').
- Sets 2-8: yankiil, suit, kitsune, hoodie, yuhappi, rider, nightrun done; final checks done (below).
- Tools: tools/cardsets/redraw/ (fitsheets.py, stills.py, wire.py, yk.py, wire_yk.py, perf_rd.py, verify_rd.py).

## Smoothing pass (v6568-smooth)
- Scan (tools/cardsets/smooth/scan.py, rel.py) of every set clip/still for stray pixels, pin-holes, hard rims, feet-line and height jumps.
- fix.py removes 1-4 px non-FX specks per frame cell on the sheet's own grid (no frame moves/resizes), 48 files over 8 sets (~60 px per set). FX art (fff_*, aura, wind, summon, barrage, flamekick, heal, blade, slash, kata, rising) and big painted stills are left alone: their embers/droplets are intentional. No real pin-holes found (all candidates were soft-alpha hair-strand gaps; filling them made halos, so hole-fill only runs on solid-ringed gaps = 0 hits).
- Re-saved changed files q95 method 6 (~1 level/channel drift). Frame-height outliers are pose differences, not slips, so left as designed.
