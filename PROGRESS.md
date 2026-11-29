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
