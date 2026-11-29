# v6568-hhsp2 progress (GGD round-2 fighter changes, Erik t844u/t845u/t846u)

Branch `v6568-hhsp2` off `v6568-hhsp` b0adeb0, worktree `/workspace/v6568/hhsp2`. No push, no bump, no publish.
Engine: `tools/s2/s2arc_fight.js` (re-inject with `python3 tools/hh/inject.py`).

## Plan
1. Masque: blindfold (purple cloth, knot tails), keep hair cap. New SPECIAL: Moonfall Heel (forward somersault -> overhead heel drop, purple streak).
2. Kaze Tenma: SPECIAL Kitsune Ascent (inv startup, spinning fox-fire rising uppercut, anti-air, kd, punishable landing). Up move -> Fox Flip Kick (low forward flip).
3. Ronin: Iai Counter as a visible forearm-guard stance, counter strike from the stance (new poses).
4. Ironclad: SPECIAL Boiler Line (armored running clothesline, kd). New sleek cyborg suit look (helmet/visor unchanged).
5. Tests, sims, 4x perf vs live, review media in /workspace/v6568/review_hhsp/specials_r2/.

## Log
- started
- 4d58eb8 moves+looks, unit 41/41; media WIP in /workspace/v6568/hhsp2_work/media (looks ok, frames checked)
- tests running: /workspace/v6568/hhsp2_work/run_tests.sh (pid 992295), logs hhsp2_work/t/. Sims Ch1 3x400 mean all within ±5 of live (Sota +1.5, Rin +0.3, Kaito +2.8, Haru -3.5, Yuto +1.4, Glitch -2.6). Matrix running.
- Matrix sim on the new kit (N=1000): ★1 fine, but ★3+ Kaze Tenma ~1-6% and Ironclad ~80% (the CPU leaned on Gale Rush for damage; Boiler Line's 3-hit armor trades well). AI fixed (Ascent = reversal / anti-air in reach, flip kick in the old Gale slot, Boiler Line not an approach tool, flip kick inv .26). Re-fitting MU with `tools/hhsp/tune.js 10 200` (log hhsp2_work/tune.log, FINAL hhsp2_work/tune_final.json). UI tests were stopped (stale build); rerun after MU.
- smoke on 4d58eb8-era build: all six play, specials fire (ascent, shadow, iai, heel, cline, flurry), no page errors.
- MU refit done (b902512): N=1000 matrix all fighters 48-53 avg; pairs 45-55 except ryo>goda ★5 43.6/★10 40.7 before raising that pair to the 0.40 cap (recheck: 52.7 / 47.3). Ch1 drifted (Haru +11.8, Glitch +11.4): re-fitting AIG.lo with tune_ch1.js.
- Ch1 3x400 vs live after refit: Sota +2.1, Rin +1.4, Kaito +1.3, Haru +2.7, Yuto -1.0, Glitch +2.1. Trade-off: ryo>goda ★1 CPU-vs-CPU sits ~38-44 (the ★1 trim also sets Haru's Ch1 difficulty).

## Status per fighter (checkpoint after second interrupt)
- **Masque (nails): DONE.** The purple cloth blindfold with knot tails replaces the face mask; the hair cap is kept. The Moonfall Heel (somersault into an overhead heel-drop, purple streak, about 11 damage, punishable on a whiff) is in, with unit tests and media (look_nails.png, special_nails(.mp4/_arcade), sheet_nails.png). Left: nothing.
- **Kaze Tenma (ryo): DONE.** Kitsune Ascent (invulnerable start, fox-fire spinning uppercut, anti-air, knockdown, slow whiff landing, 11 damage) and the Fox Flip Kick up move (low, travels forward) are in. The CPU now uses both sensibly, and his MU was refit. Tests and media done (special_ryo, sheet_ryo, flipkick_ryo, plus _arcade). Left: nothing.
- **The Ronin (masa): DONE.** The Iai Counter guard stance (forearm raised, legs braced low, strikes out of it on a catch) is in, with tests and media (special_masa(.mp4/_arcade), sheet_masa with the fixed caption). Left: nothing.
- **Ironclad (goda): DONE.** The cyborg suit look is in (helmet, mask and visor kept), and Boiler Line (running clothesline, 3-hit armor, knockdown, 0.56 s recovery on block) is in. Tests and media done (look_goda, special_goda(.mp4/_arcade), sheet_goda). Left: nothing.
- **Shared: DONE.** Unit 41/41, smoke OK, hh 119/119, hhch2 122/122, shonen 36/36, verify_wired PASS. The matrix and Ch1 sims are refit (see NOTES). All media is in specials_r2.
- **Perf: DONE.** Handheld match 60.0 fps both reps, heat +4.6 / +2.2; all scenes 58.5+ fps and heat no more than +4.6. Left: nothing (report only).

## Erik t860u: flip kick moves to Blue Lotus
Plan: (1) Blue Lotus up move Crescent Kick -> Lotus Flip (the low forward flip kick, her blue aura); (2) Kaze keeps Kitsune Ascent, new up move Fox Wheel Kick (hop + horizontal jumping roundhouse, not a flip or uppercut); (3) CPU use, unit/smoke/hh/hhch2/shonen/verify_wired, matrix + Ch1 check, one 4x perf rep; (4) media flipkick_aoi(+_arcade), wheelkick_ryo(+_arcade). Masque blindfold / Ironclad face untouched (pending Erik).
- t860u chunk 1 done: Lotus Flip on aoi, Fox Wheel Kick on ryo, AI, unit 43/43.
- t862u chunk done: Lotus Flip = aoi SPECIAL (shadow removed, perk renamed Lotus Veil), ryo spu removed, wheel kick reverted; unit 41/41. Next: sims, tests, perf, media.
- media: special_aoi(.mp4/_arcade) + sheet_aoi.png in specials_r2 (checked: tuck, blue arc, knockdown, grounded). Kaze flipkick_ryo clips moved out of specials_r2 to hhsp2_work/media_superseded (move no longer exists). MU retune running (tune3.log).
- t862u tests: unit 41/41, smoke OK (aoi flip fires on tap B), hh 119/119, hhch2 122/122, shonen 36/36, verify_wired PASS. Perf 1 rep running.
- Checkpoint (t862u final scope): all code, sims, tests and aoi media done and committed (tip before this: 0b3a1c8). Masque/Ironclad looks untouched. Only the 1-rep perf run is left (in progress, hhsp2_work/perf3.log), then the report.
- t862u perf: rerun when the box was quiet: handheld match 59.4 fps (heat −0.5), super 59.4 fps (+4.6); cab 59.5 / 60.0 fps (−2.5 / −5.8). DONE: report.
