# v6568-hhsp: Shōnen Showdown fighter rework (specials, styles, star perks, renames, unlocks, crisp fighters)

Erik t695u / pt699u. Branch `v6568-hhsp`, no version bump. Ids stay `ryo aoi goda nails masa jin`, so saves and mappings keep working.

## Renames
Razor Rei → **Masque**, Iron Daimyo → **Ironclad**, Black Comet → **Long Fang**. These cover the cast (`s2arc_fight.js` CH), handheld names (`HH_FIG`), challenger lines, banter (`hh_banter.js`), codex/role lines and tests. The old names no longer appear in `index.html` (checked by `tools/hhsp/test_hhsp.js`).

## Unlocks
All six fighters are playable from the start. `hhS()` migrates any save without `unl.allv` to all six. The "NEW FIGHTER" result line is gone and the quest reward is just the handheld. Idea for later (not built): a **Ch3 unlock**, e.g. alt colours or a seventh fighter.

## Fighters (styles + unique SPECIAL; tap B = SPECIAL, hold B = the older second special, up = rising move)
- KAZE TENMA (ALL-ROUNDER): P Jab 4, K Roundhouse 9, SPECIAL Gale Rush 11, hold Fox Fire, up Rising Fox, SUPER Nine-Tail Barrage; chain ppk, HP 100, speed 92
- BLUE LOTUS (FAST COMBOS): P Palm 4, K High Kick 8, SPECIAL Lotus Shadow Step 9, hold Ofuda Toss, up Crescent Kick, SUPER Kagura Storm; chain pppk, HP 95, speed 100
- THE RONIN (COUNTER · REACH): P Long Jab 5, K Push Kick 10, SPECIAL Iai Counter 13, hold Kasa Toss, up Rising Knee, SUPER Shutter Drop; chain pk, HP 110, speed 78
- MASQUE (LONG POKES · LOW HP): P Needle Jab 5, K Long Kick 9, SPECIAL Crimson Lunge 11, hold Sash Whip, up Moon Rise, SUPER Delinquent’s Honor; chain ppk, HP 88, speed 96
- IRONCLAD (HEAVY · HARD TO STAGGER): P Iron Jab 6, K Piston Kick 12, SPECIAL Titan Slam 15, hold Rocket Charge, up Hydraulic Lift, SUPER Steam Press; chain pk, HP 118, speed 68
- LONG FANG (FASTEST · CHAIN TAPS): P Quick Jab 3, K Spin Kick 7, SPECIAL Dragon Flurry 10, hold Neon Palm, up Rising Dragon, SUPER High Score; chain ppppk, HP 96, speed 114

Specials are pose-only animations in the engine (new POSE entries; the blade line shows only during the Iai draw). Each one is hard to interrupt in its own way:
- **Gale Rush** (Tenma): a fast elbow charge across the screen (a .4 s, 470 px/s). Shrugs off 1 hit; two hits, the second knocks down; stops dead on block (r .46, punishable).
- **Lotus Shadow Step** (Lotus): untouchable for .26 s; a low ghost dash through the foe (no push), then a palm.
- **Iai Counter** (Ronin): a .42 s stance that catches any non-throw, non-super hit, shots included. A catch draws a long blade cut (reach 104, knockdown); no catch still draws a lighter cut.
- **Crimson Lunge** (Masque): a long lunge (520 px/s, reach 62) that walks through shots and shrugs off 1 hit.
- **Titan Slam** (Ironclad): an armored wind-up (3 hits), then a slam whose shockwave (reach 92) hits a grounded foe.
- **Dragon Flurry** (Long Fang): six alternating fists, untouchable for the first .12 s.

Normals: each style has its own punch/kick poses (`sty.pP / kP`), reach (`pR / kR`), speed (`pS / kS / nr`), tempo (`tm`) and chain (`seq`, e.g. Long Fang `ppppk` of weak taps, Ironclad `pk`). It's still one ATTACK button: mash A, jump with up, B for the special.
Ironclad is hard to stagger: `sty.po` .75 cuts the push he takes fully, and `AIG.poh` (15%) of it off his hitstun, so combos on him still work.

## Star perks (one visible perk per star, `FFF_S2ARC.PERKS[id][star-2] = [name, text, mods]`)
Equal budget per tier: stars 2–5 are one full step each, stars 6–10 half a step (this matches v6568-hhch2's 10★ cap: +6/6/4% stats per star to 5, half that to 10).
Unit steps: dmg +8% normals, +12% specials or super, meter +12%, +1 armor hit, +80 ms invuln, +120 ms counter window, +6 reach, +1 chain tap, poise 12%, walk +6%, HP +6%.
`test_hhsp.js` checks that every perk is exactly one step (or half) and that every fighter's cumulative budget is equal at each star.

| ★ | KAZE TENMA | BLUE LOTUS | THE RONIN | MASQUE | IRONCLAD | LONG FANG |
|---|---|---|---|---|---|---|
| 2 | Fox Spirit: Super bar fills 12% faster | Petal Chain: Combo +1 tap | Long Draw: Punches & kicks reach +6 | Needle Point: Punches & kicks reach +6 | Plating: Flinches 12% less | Dragon Chain: Combo +1 tap |
| 3 | Gale Guard: Special shrugs off 1 more hit | Shadow Veil: Special untouchable 80 ms longer | Patient Blade: Counter window 120 ms longer | Crimson Veil: Special shrugs off 1 more hit | Titan Core: Special shrugs off 1 more hit | Flurry Guard: Special untouchable 80 ms longer |
| 4 | Kaze Combo: Punches & kicks +8% damage | Lotus Bloom: Punches & kicks +8% damage | Iai Edge: Specials +12% damage | Duelist: Punches & kicks +8% damage | Piston: Punches & kicks +8% damage | Iron Fist: Punches & kicks +8% damage |
| 5 | Nine Tails: Super +12% damage | Kagura: Super +12% damage | Shutter: Super +12% damage | Honor: Super +12% damage | Steam Press+: Super +12% damage | High Score+: Super +12% damage |
| 6 | Tailwind: Walk 3% faster | Quick Feet: Walk 3% faster | Wanderer: Max HP +3% | Footwork: Walk 3% faster | Servo: Walk 3% faster | Light Step: Walk 3% faster |
| 7 | Fox Fire+: Specials +6% damage | Ofuda+: Specials +6% damage | Calm: Super bar fills 6% faster | Lunge+: Specials +6% damage | Quake: Specials +6% damage | Flurry+: Specials +6% damage |
| 8 | Steady: Max HP +3% | Focus: Super bar fills 6% faster | Long Reach: Punches & kicks reach +3 | Grit: Max HP +3% | Hull: Max HP +3% | Breath: Super bar fills 6% faster |
| 9 | Spirit Flow: Super bar fills 6% faster | Steady: Max HP +3% | Edge+: Specials +6% damage | Flow: Super bar fills 6% faster | Reactor: Super bar fills 6% faster | Steady: Max HP +3% |
| 10 | Hero’s Edge: Punches & kicks +4% damage | Blossom: Punches & kicks +4% damage | Ronin’s Path: Punches & kicks +4% damage | Final Point: Punches & kicks +4% damage | Overdrive: Punches & kicks +4% damage | Dragon’s Edge: Punches & kicks +4% damage |

UI: each fighter card shows the current perk and "Next ★n" (capped at `HH_STAR_MAX` once hhch2 is in, otherwise 5); a star-up result adds "NEW PERK: NAME"; the VS intro shows "★n · perk"; the HUD shows ★n under the names.
Hookup: the handheld passes `cfg.pst` (your stars) and `cfg.est` (the foe's) to the engine. `perks(F, st)` runs in setupMatch when HH, and the arcade cabinet has no perks.

## Balance
- **Matchup trim** `MU[star]['a>b'] = x`: in that pairing only, a deals ×e^x and b deals ×e^-x (|x| ≤ .35), with anchors ★1/3/5/10, linear in between; the handheld uses the mean of both stars. The perks are an equal budget, but six styles still form rock-paper-scissors pairs (armor vs pokes, speed vs armor); the trim evens those out. It is tuned by `node tools/hhsp/tune.js iters n stars` (env MU0, GAIN, PAR, FINAL).
- **CPU tuning** `AIG`: the CPU's SPECIAL use ramps from AI lv 1 to 4 (reactive use, i.e. into a swing or through a shot, from lv 2). `lo[id]` is the AI level offset when the CPU faces YOU (not CPU vs CPU), tuned by `node tools/hhsp/tune_ch1.js` so each Chapter 1 challenger plays like live.
- Sim: `MODE=matrix STARS=1,3,5,10 node tools/hhsp/sim_specials.js tools/s2/s2arc_fight.js N seed` (CPU vs CPU, both at the same stars, sides alternated) and `node tools/hhsp/sim_specials.js tools/s2/s2arc_fight.js 400 12345` (Chapter 1: pl / mash / cc per challenger; live numbers in `tools/hhsp/out/sim_live.json`). Experiment hooks (env): MU, AIG, STY, SUDM, SRC=@file.json ([[find, replace]] on the engine source), NOCC.

## Crisp fighters
Fighters (and the effects drawn after them) go to a transparent overlay at min(devicePixelRatio, 2) (`K.fbuf`). `begin(bb)` sizes and places that canvas on a 32-design-unit snap of the two fighters' box — not a full 724×1000 layer. The 1× game screen underneath is unchanged. The handheld applies the LCD grade with a CSS/SVG filter (the same color / multiply / screen as `hhGreen`, alpha kept) plus a source-atop dot-grid blit; the arcade puts its CRT scanlines on the box with source-atop. No new loops: it draws inside the existing frame and is removed with the game.

A full min(dpr, 2) *display* (plate blit every frame, or even the bezel painted once) missed the 55 fps gate at 4× / dpr 3 (~39–46 fps, CPU pegged). The overlay at 1× (no extra resolution) still costs about +10 heat just for the extra composited layer. So the bbox overlay is what holds 60 fps and keeps fighters sharp; the heat gate (+5) is not met on the 4× swiftshader harness (see Results).

## Tools
`test_hhsp.js` (unit), `smoke_hhsp.py ROOT OUT` (each fighter plays a real match: no errors, overlay size, specials fire), `clip_specials.py ROOT OUT` (still + clip per special), `perf_hhsp.py ROOT LABEL`, `sweep.sh`, `inject_cab.py` (re-injects only the S2ARCCAB block).

## Merging with v6568-hhch2
Already done on this branch (commit 24d5ba6, hhch2 at 9b2c720): 10★ cap and its boost curve, five Chapter 2 customers, rumor chain. `python3 tools/hhsp/merge_hhch2.py` resolved `hh.js` / `hh.css`; `index.html` was taken from hhch2 then re-injected. The zoner (Mayu) fires the hold-B `spf` shot. Customer lines use Ironclad / Long Fang. Perks 6–10 sit on top of hhch2's half-step boost. `hh_test.py` keeps the three Glitch-rumor checks (no journal lead). The integrator only needs to merge `v6568-hhsp`.

    git -C <main-or-wt> merge --no-ff v6568-hhsp

`AIG.lo` applies to any CPU facing you, so Chapter 2 customers playing these fighters get it too (small next to their AI level).

## Results (commit 0c77b88, no version bump, not pushed)

### Tests
- `node tools/hhsp/test_hhsp.js`: 37 / 37
- `tools/hhch2/test_hhch2.py`: 122 / 122
- `tools/hh/hh_test.py`: 119 / 119
- `tools/s2/test_shonen.py`: 36 / 36
- `tools/hhsp/smoke_hhsp.py`: all six play, specials fire, all unlocked (`unl.allv`), no page errors

### Sim (CPU vs CPU, N=1000, sides alternated)
- ★1 range 45.9–52.1, all 15 pairs inside 45–55
- ★3 range 47.2–53.4, all inside
- ★5 range 46.9–56.1, one pair just over: ryo>aoi 56.1 (trim already at the ±0.35 cap)
- ★10 range 47.0–51.6 after a +0.03 nudge on ryo>jin, all inside

Chapter 1 scripted-player win rate (mean of 3×400) vs live (`tools/hhsp/out/sim_live.json`), all within ±5: Sota 94.9 (live 94, +0.9), Rin 94.1 (93.3, +0.8), Kaito 86.7 (85.5, +1.2), Haru 76.0 (76.8, −0.8), Yuto 85.0 (86.8, −1.8), Glitch 67.0 (70, −3.0).

### Perf (4× CPU throttle, dpr 3, interleaved vs live at origin/main; bbox overlay + CSS LCD filter)
Handheld match: live 60.0 fps / 54.9% heat, branch 59.9 / 79.0 (Δheat +24.1). Super-full: live 60.0 / 53.4, branch 59.9 / 83.7.
Hall walk (key spot): live 60.0 / 14.5, branch 60.0 / 14.9 (Δheat +0.4). No new always-running loops.
Arcade cab match: live 60.0 / 54.8, branch 55.9 / 89.7 (fps still ≥55, Δheat +34.9).
Heap: ~50.3–50.6 MB live vs ~50.4–50.8 branch (same).
Fps gates (58+ key spots, 55+ battle) pass. The +5 heat cap does not: an extra composited layer is ~+10 even at 1×; 2× fighter paths add the rest; a min(dpr,2) display blit pegs the CPU (39–46 fps).

Review stills and a short clip of each special: `/workspace/v6568/review_hhsp/final/`.
