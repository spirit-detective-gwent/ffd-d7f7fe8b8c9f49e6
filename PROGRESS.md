# v6568-tourney PROGRESS (tip at write time: ed8dd4d)

## Done (committed, WIP)
- Undamped cloth redraw: walk (fe2ab71), run/ready/kneel/strikes/item-use (02e46c1). Erik approved walk (t737u).
- FFF_TN wired: quest flow, token payouts, seating, Emi (6th karaoke player), UNI_COST=14, team-set rule (2ba5e33).
- Leftover logos/stripes + 76 non-gang extra sheets (04f5e7a).
- Jun semifinal + REWIND (18fc299, 8cf5467): bracket slot, auto-rewind on Jun's first loss with flicker tell,
  cordial confrontation, CHEAT ACQUIRED card (Load / Save), Aoi get+use lines by path,
  KO prompt (REWIND + Accept loss, ~4s, 500ms guard, >=44px), VHS + SIGNAL LOST rematch at full HP.
  Limit: once per tournament run (SAVE.arcTok.tn.rwUsed); outside once per session (FFF_CHEATS._sessUsed).
- Tests: tools/tourney/test_rewind.py 42/42; test_unisets 24/24; test_rcfix 31/31; test_hhch2 122/122;
  test_shonen 36/36 (live 36/36; ladder test now sets tn.done because the tournament owns the cabinet).
- HANDOFF.md has the Rewind/Jun section.

## Left (updated after fa1fd74)
1. DONE: test_shonen 36/36 (fixed test setup, not code).
2. DONE (note only): Jun art here is a placeholder recolor; v6568-challengers has final art on identical keys (HANDOFF).
3. DONE: stable keys match challengers' codex entry (id jun / tn_jun / tn_junY); merge dependency in HANDOFF.
4. Perf run 1 DONE (report copy: /workspace/v6568/review_tourney/perf/report_full.md): OVERALL PASS, all fps gates pass (battle 59.9, native spots 59.7-60, x4 battle 58.45, long walks ~60, soak slope 0.068). x4 HEAT delta on 2 world spots is over +5 (chuo_border +8.1, lantern_alley +6.0; gym +2.4, centre +1.1, grounds +0.15, battle -0.4) with identical ft_med -> suspected noise on a busy box. World-only recheck (--only world --runs 3) running as PID 551847, log /tmp/perf_world.log, writes /workspace/release/perf/results_world.json when done; native x3 done, x4 phase pending. Compare thr:world cpu_busy_pct old vs new per spot (gate +5).
5. DONE: REWIND on the cheats registry/card/tell API (fa1fd74); tests 45/45.
6. HANDOFF: codex keys + merge dependency; cafe paint_carry re-run note is already there.
7. Final report: tip SHA, tests, perf, media paths (held, not sent): review_tourney/{jun,leftover_art,nongang_extra}.

## Rules
Never push/publish/bump/merge; wait while load > 6; use a free port (h.Game picks one).

## Notes
- Jun sprite/bust files (world/tn_junY_*, portraits/tn_jun_neutral) are owned by v6568-challengers; its versions win at merge. Do NOT redraw (Erik/parent, 5:59 PM).
- Work in short chunks: <=3 steps per run, then report.
