# v6568-hpcurve (GGD-140) results

## HP tables (FFF_HPC.TD; columns solo / pair (each) / trio (each) / lieutenant / boss)
Normal = Erik t807u exactly. Weaker ~0.65-0.7x, Stronger ~1.2x, Strongest ~1.4x, all even.
Kagero / Ban rematch: Weaker 50/48, Normal 74/72, Stronger 88/86, Strongest 104/100.
(see report for the full per-level tables)

## Perf, 4x CPU throttle, live 2e63b0c vs branch, interleaved (logs/perf.json 2 reps all spots; logs/perf_wings.json 4 more reps for the wings)
| spot | live min fps / min p95 / heat | branch min fps / min p95 / heat | heat delta |
|---|---|---|---|
| bath side (sento, 7 posts) | 57.5 / 59.5 / 78.3 | 58.8 / 59.5 / 76.2 | -2.1 |
| staff wing (sentoU, 6 posts) | 58.8 / 59.5 / 63.7 | 55.2 / 30.0 / 67.7 | +4.0 |
| upstairs (sentoK, 4 posts) | 56.3 / 30.1 / 54.9 | 58.2 / 59.5 / 60.7 | +5.8 |
| base fight (depot, 3-man) | 59.8 / 59.9 / 38.8 | 59.7 / 59.5 / 41.8 | +3.0 |
| street walk (town) | 58.7 / 59.5 / 63.8 | 59.7 / 59.5 / 59.2 | -4.6 |
Heat is swiftshader main-thread busy %; per-rep spread is about 10-20 points on a shared box (load 5-6).
Live wings have 0 enemies in this save, so their whole post cost shows as delta.

## Winnability (winsim.py; harness Ryo Lv4, 46 HP max, 15-card deck, AI skill 0.85, N=100-200)
Per-fight cost from 55 HP at L5: Weaker solo head-on 30 left, from behind 35; Kaneda 27 left; Goda win 69%, 15 left.
Weaker, zero heals, required route (kitchen 2, Kaneda + his man, Goda): 0% clears (best: all sneak 0%, 3.4/5 fights won).
Normal with 2 or 4 heals: 0% clears on the required route.
Lever study on Weaker (zero heals, 50 HP): HP alone even at 0.4x gives at most 7%; a 25% HP recovery after each Ch2 win
gives 35% (0.68x, sneak) to 95% (0.4x, sneak). See report.
