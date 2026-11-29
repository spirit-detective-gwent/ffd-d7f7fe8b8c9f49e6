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
