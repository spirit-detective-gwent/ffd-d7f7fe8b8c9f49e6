# v6568-hhsp: Shōnen Showdown fighter rework (specials, styles, star perks, renames, unlocks)

**v6568-hhsp2 (Erik t844u / t845u / t846u), on top of this branch:** Masque wears a purple cloth blindfold with knot tails instead of the half-mask (hair cap kept). Ironclad has a sleek fitted cyborg suit (draw-only width `dw` 1.1, stats and `w` 1.35 unchanged; helmet, jaw and red visor untouched). New specials: Kitsune Ascent, Moonfall Heel, Boiler Line; Blue Lotus's SPECIAL is the Lotus Flip (t862u, replacing Lotus Shadow Step); Tenma has no up move; the Ronin's Iai Counter is a visible forearm-guard stance. Flips and spins: `F.rx` (somersault angle) and `F.spx` (spin squash) are set per tick by the special and are part of the sprite cache key; the sprite path now also carries the hand / foot / head anchors back to the fighter (the Sash Whip and Iai blade FX needed `F.hand`, which the sprite path never set).

Erik t695u / pt699u. Branch `v6568-hhsp`, no version bump. Ids stay `ryo aoi goda nails masa jin`, so saves and mappings keep working.

## Renames
Razor Rei → **Masque**, Iron Daimyo → **Ironclad**, Black Comet → **Long Fang**. These cover the cast (`s2arc_fight.js` CH), handheld names (`HH_FIG`), challenger lines, banter (`hh_banter.js`), codex/role lines and tests. The old names no longer appear in `index.html` (checked by `tools/hhsp/test_hhsp.js`).

## Unlocks
All six fighters are playable from the start. `hhS()` migrates any save without `unl.allv` to all six. The "NEW FIGHTER" result line is gone and the quest reward is just the handheld. Idea for later (not built): a **Ch3 unlock**, e.g. alt colours or a seventh fighter.

## Fighters (styles + unique SPECIAL; tap B = SPECIAL, hold B = the older second special, up = rising move)
- KAZE TENMA (ALL-ROUNDER): P Jab 4, K Roundhouse 9, SPECIAL Kitsune Ascent 11, hold Fox Fire, no up move (t862u), SUPER Nine-Tail Barrage; chain ppk, HP 100, speed 92
- BLUE LOTUS (FAST COMBOS): P Palm 4, K High Kick 8, SPECIAL Lotus Flip 10, hold Ofuda Toss, up Crescent Kick, SUPER Kagura Storm; chain pppk, HP 95, speed 100
- THE RONIN (COUNTER · REACH): P Long Jab 5, K Push Kick 10, SPECIAL Iai Counter 13, hold Kasa Toss, up Rising Knee, SUPER Shutter Drop; chain pk, HP 110, speed 78
- MASQUE (LONG POKES · LOW HP): P Needle Jab 5, K Long Kick 9, SPECIAL Moonfall Heel 11, hold Sash Whip, up Moon Rise, SUPER Delinquent’s Honor; chain ppk, HP 88, speed 96
- IRONCLAD (HEAVY · HARD TO STAGGER): P Iron Jab 6, K Piston Kick 12, SPECIAL Boiler Line 15, hold Rocket Charge, up Hydraulic Lift, SUPER Steam Press; chain pk, HP 118, speed 68
- LONG FANG (FASTEST · CHAIN TAPS): P Quick Jab 3, K Spin Kick 7, SPECIAL Dragon Flurry 10, hold Neon Palm, up Rising Dragon, SUPER High Score; chain ppppk, HP 96, speed 114

Specials are pose-only animations in the engine (new POSE entries; the blade line shows only during the Iai draw). Each one is hard to interrupt in its own way:
- **Kitsune Ascent** (Tenma, v6568-hhsp2): untouchable for the first .16 s, a spinning rise wrapped in fox fire (vy 600); one hit (11) that knocks down and also hits jumpers (anti-air). Landing recovery .42 s on a whiff, .36 on a block, .12 on a hit.
- **Lotus Flip** (Blue Lotus's SPECIAL, Erik t862u; replaced Lotus Shadow Step): a low forward somersault (vy 380, 250 px/s, ~120 px) with a blue arc, landing with a straight kick at hip height; 10, knockdown, untouchable .26 s (+.08 with Lotus Veil); hops over shots; only hits grounded foes. Landing .28 s on a whiff, .24 on a block. Tap B like every SPECIAL. Kaze Tenma's old CPU-only up move (Fox Flip Kick) is gone; he has no up move.
- **Iai Counter** (Ronin): a .42 s guard stance (v6568-hhsp2: front forearm raised as a shield, back hand on the hilt, legs braced low) that catches any non-throw, non-super hit, shots included. A catch: he strikes straight out of the stance, a long draw-cut (reach 104, knockdown); no catch still draws a lighter cut.
- **Moonfall Heel** (Masque, v6568-hhsp2): a forward spring (vy 560, 175 px/s), one somersault on the way up, leg raised overhead at the top, then the heel drops straight onto the foe with a purple streak. Overhead (`lvl: 'over'`), shrugs off 1 hit, hops over shots. Landing .44 s on a whiff, .32 on a block.
- **Boiler Line** (Ironclad, v6568-hhsp2): arm cocked back, then a running clothesline (330 px/s for .42 s) with the arm straight out; shrugs off 3 hits until it connects, knocks down. Blocked: stops dead, .56 s recovery (punishable). Whiff: skids to a stop.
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
| 3 | Ascent Guard: Special untouchable 80 ms longer | Lotus Veil: Special untouchable 80 ms longer | Patient Blade: Counter window 120 ms longer | Crimson Veil: Special shrugs off 1 more hit | Boiler Core: Special shrugs off 1 more hit | Flurry Guard: Special untouchable 80 ms longer |
| 4 | Kaze Combo: Punches & kicks +8% damage | Lotus Bloom: Punches & kicks +8% damage | Iai Edge: Specials +12% damage | Duelist: Punches & kicks +8% damage | Piston: Punches & kicks +8% damage | Iron Fist: Punches & kicks +8% damage |
| 5 | Nine Tails: Super +12% damage | Kagura: Super +12% damage | Shutter: Super +12% damage | Honor: Super +12% damage | Steam Press+: Super +12% damage | High Score+: Super +12% damage |
| 6 | Tailwind: Walk 3% faster | Quick Feet: Walk 3% faster | Wanderer: Max HP +3% | Footwork: Walk 3% faster | Servo: Walk 3% faster | Light Step: Walk 3% faster |
| 7 | Fox Fire+: Specials +6% damage | Ofuda+: Specials +6% damage | Calm: Super bar fills 6% faster | Heel+: Specials +6% damage | Quake: Specials +6% damage | Flurry+: Specials +6% damage |
| 8 | Steady: Max HP +3% | Focus: Super bar fills 6% faster | Long Reach: Punches & kicks reach +3 | Grit: Max HP +3% | Hull: Max HP +3% | Breath: Super bar fills 6% faster |
| 9 | Spirit Flow: Super bar fills 6% faster | Steady: Max HP +3% | Edge+: Specials +6% damage | Flow: Super bar fills 6% faster | Reactor: Super bar fills 6% faster | Steady: Max HP +3% |
| 10 | Hero’s Edge: Punches & kicks +4% damage | Blossom: Punches & kicks +4% damage | Ronin’s Path: Punches & kicks +4% damage | Final Point: Punches & kicks +4% damage | Overdrive: Punches & kicks +4% damage | Dragon’s Edge: Punches & kicks +4% damage |

UI: each fighter card shows the current perk and "Next ★n" (capped at `HH_STAR_MAX` once hhch2 is in, otherwise 5); a star-up result adds "NEW PERK: NAME"; the VS intro shows "★n · perk"; the HUD shows ★n under the names.
Hookup: the handheld passes `cfg.pst` (your stars) and `cfg.est` (the foe's) to the engine. `perks(F, st)` runs in setupMatch when HH, and the arcade cabinet has no perks.

## Balance
- **Matchup trim** `MU[star]['a>b'] = x`: in that pairing only, a deals ×e^x and b deals ×e^-x (|x| ≤ .40; the tuner stops at .35), with anchors ★1/3/5/10, linear in between; the handheld uses the mean of both stars. The perks are an equal budget, but six styles still form rock-paper-scissors pairs (armor vs pokes, speed vs armor); the trim evens those out. It is tuned by `node tools/hhsp/tune.js iters n stars` (env MU0, GAIN, PAR, FINAL).
- **CPU tuning** `AIG`: the CPU's SPECIAL use ramps from AI lv 1 to 4 (reactive use, i.e. into a swing or through a shot, from lv 2). `lo[id]` is the AI level offset when the CPU faces YOU (not CPU vs CPU), tuned by `node tools/hhsp/tune_ch1.js` so each Chapter 1 challenger plays like live.
- Sim: `MODE=matrix STARS=1,3,5,10 node tools/hhsp/sim_specials.js tools/s2/s2arc_fight.js N seed` (CPU vs CPU, both at the same stars, sides alternated) and `node tools/hhsp/sim_specials.js tools/s2/s2arc_fight.js 400 12345` (Chapter 1: pl / mash / cc per challenger; live numbers in `tools/hhsp/out/sim_live.json`). Experiment hooks (env): MU, AIG, STY, SUDM, SRC=@file.json ([[find, replace]] on the engine source), NOCC.

## Present path (1× fighters; heat gate wins)
The handheld and the fighter cabinet use a still plate on `cv` and a 362×500 LCD/CRT canvas in the DOM. The stage, fighters, FX, and the LCD grade (`hhGreen`) or CRT scanlines paint straight onto that canvas. There is no per-frame plate blit, no offscreen `lo` copy, and no `K.fbuf` overlay.

A min(dpr, 2) fighter layer was tried (full 2× LCD, bbox overlay, per-fighter 2× canvases, dirty-rect flush, opaque context, sprite cache). Every 2× canvas in the DOM missed the +5 heat cap at 4× / dpr 3 / swiftshader by a wide margin (about +16 to +43), because the compositor uploads the whole layer once the HUD timer dirties it. A full min(dpr, 2) display blit also pegs the CPU (~39–46 fps). Fighters stay at 1× so the heat and fps gates pass. Same look as live otherwise: handmade in-engine art, LCD dots / CRT scanlines, live hit areas, no new loops.

## Tools
`test_hhsp.js` (unit), `smoke_hhsp.py ROOT OUT` (each fighter plays a real match: no errors, overlay size, specials fire), `clip_specials.py ROOT OUT` (still + clip per special), `perf_hhsp.py ROOT LABEL`, `sweep.sh`, `inject_cab.py` (re-injects only the S2ARCCAB block).

## Merging with v6568-hhch2
Already done on this branch (commit 24d5ba6, hhch2 at 9b2c720): 10★ cap and its boost curve, five Chapter 2 customers, rumor chain. `python3 tools/hhsp/merge_hhch2.py` resolved `hh.js` / `hh.css`; `index.html` was taken from hhch2 then re-injected. The zoner (Mayu) fires the hold-B `spf` shot. Customer lines use Ironclad / Long Fang. Perks 6–10 sit on top of hhch2's half-step boost. `hh_test.py` keeps the three Glitch-rumor checks (no journal lead). The integrator only needs to merge `v6568-hhsp`.

    git -C <main-or-wt> merge --no-ff v6568-hhsp

`AIG.lo` applies to any CPU facing you, so Chapter 2 customers playing these fighters get it too (small next to their AI level).

## v6568-hhsp2 results (no version bump, not pushed)
- Final kit (Erik t862u): Blue Lotus SPECIAL = Lotus Flip (Lotus Shadow Step removed; her up move is still Crescent Kick); Kaze Tenma keeps Kitsune Ascent and has no up move.
- CPU: Kitsune Ascent is Kaze Tenma's reversal (a foe swing starting inside 66 px) and anti-air (inside 80 px); fox fire keeps Ironclad (Boiler Line armor) out. Blue Lotus throws the Lotus Flip from 100-165 px, through a swing at 95-150 px and over shots, never point-blank. Boiler Line is not an approach tool.
- MU refit (`tune.js` 8 iters N=200 on the final kit, AVG pasted). Matrix N=1000 seed 12345, fighter averages: ★1 47.8-52.3, ★3 49.1-51.3, ★5 47.8-51.3, ★10 48.7-51.3; every pair 45-55 except `ryo>goda` ★5 56.9 / ★10 55.7 at the 0.40 cap, brought back to 0.35 (pair rerun 48.7 / 45.5), and `ryo>goda` ★1 36.4: that trim (0.17) also sets Haru's Chapter 1 difficulty, and Chapter 1 parity wins.
- Chapter 1 (3×400 vs live): Sota −0.9, Rin +2.2, Kaito +2.1, Haru +2.6, Yuto +0.1, Glitch +2.7. `AIG.lo` nails 1.55, jin 0.15. Ironclad's `lo` stays below 0.8 (CPU lv 2 turns on chain plans: Haru jumps from about +10 to −12).
- Perf on the final kit (t862u), one rep, 4× throttle, dpr 3, against live: in the first pass (`tools/hhsp/out/perf_hhsp2_t862u.log`) the box was busy and the wt handheld run reached only 44-49 fps. An interleaved rerun once the box was quiet gave: handheld match 59.4 fps (heat −0.5), handheld super 59.4 fps (+4.6), cab match 59.5 fps (−2.5), cab super 60.0 fps (−5.8), hall 59.0 fps (+2.2), hall handheld 59.3 fps (−3.1). No page errors.
- Perf (`perf_run.sh`, 4× throttle, dpr 3, interleaved vs live `2e63b0c`, 2 reps, log `tools/hhsp/out/perf_hhsp2.log`). Each cell is fps and heat vs live, rep 1 / rep 2:

| scene | rep 1 | rep 2 |
|---|---|---|
| handheld match | 60.0 fps, +4.6 | 60.0 fps, +2.2 |
| handheld super | 60.0 fps, +1.9 | 60.0 fps, +4.0 |
| hall handheld | 59.0 fps, −0.2 | 60.0 fps, +0.6 |
| hall | 58.5 fps, +0.9 | 59.9 fps, 0.0 |
| cab match | 58.6 fps, −2.2 | 59.5 fps, −1.1 |
| cab super | 59.3 fps, −3.1 | 60.0 fps, −3.2 |

No page errors.


## Results (present path from `07d8b5d`, no version bump, not pushed)

### Tests (on the direct-draw 1× path)
- `node tools/hhsp/test_hhsp.js`: 37 / 37
- `tools/hhch2/test_hhch2.py`: 122 / 122
- `tools/hh/hh_test.py`: 119 / 119
- `tools/s2/test_shonen.py`: 36 / 36 (smart ladder 18/18/18/18/13 clears, idle loses match 1)
- `tools/hhsp/smoke_hhsp.py`: all six play, specials fire (ascent, shadow, iai, heel, cline, flurry; v6568-hhsp2 names), all unlocked (`unl.allv`), no page errors

### Sim (CPU vs CPU, N=1000, seed 12345, sides alternated; combat unchanged by the present-path work)
- ★1 range 46.9–52.6, all 15 pairs inside 45–55
- ★3 range 46.3–53.1, all inside
- ★5 range 48.5–52.6, all inside (`ryo>aoi` 52.6 after `muOf` cap 0.40 and `MU[5]['ryo>aoi']=-0.37`; was 56.1 at the old ±0.35 cap)
- ★10 range 47.7–53.2, all inside

Chapter 1 scripted-player win rate (mean of 3×400) vs live (`tools/hhsp/out/sim_live.json`), all within ±5: Sota 94.5 (live 94, +0.5), Rin 93.9 (93.3, +0.6), Kaito 84.8 (85.5, −0.7), Haru 77.5 (76.8, +0.7), Yuto 83.8 (86.8, −3.0), Glitch 66.4 (70, −3.6).

### Perf (4× CPU throttle, dpr 3, interleaved vs live at origin/main `2e63b0c`, 2 reps; still plate + 1× DOM LCD, direct draw)
Official log: `tools/hhsp/out/perf_official.log`. No page errors. Heap ~50–52 MB, same ballpark as live.

| scene | wt1 fps / busy | live1 | Δheat | wt2 fps / busy | live2 | Δheat |
|---|---|---|---|---|---|---|
| hall | 60.0 / 13.5 | 60.0 / 15.2 | −1.7 | 60.0 / 14.5 | 59.9 / 15.7 | −1.2 |
| handheld match | 60.0 / 48.1 | 60.0 / 50.9 | −2.8 | 59.9 / 54.4 | 59.5 / 58.1 | −3.7 |
| handheld super | 59.2 / 49.7 | 60.0 / 54.4 | −4.7 | 59.3 / 55.9 | 59.5 / 56.3 | −0.4 |
| arcade cab match | 60.0 / 53.2 | 59.9 / 50.6 | +2.6 | 60.0 / 54.3 | 59.7 / 53.2 | +1.1 |
| cab super | 59.8 / 50.2 | 60.0 / 53.8 | −3.6 | 60.0 / 56.1 | 59.9 / 55.2 | +0.9 |

Gates met: 58+ fps and at most +5 heat vs live in the hall, handheld battle, and arcade cab. Worst heat +2.6 (cab rep 1); worst fps 59.2 (handheld super rep 1).

Review stills and a short clip of each special: `/workspace/v6568/review_hhsp/final/` (older 2×-overlay look moved to `final/old/`).
