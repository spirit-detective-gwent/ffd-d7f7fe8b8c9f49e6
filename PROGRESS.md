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
  test_shonen 35/36 (the 1 fail, "in-page bot plays ladder to ALL CLEAR", is NOT yet explained - see Left).
- HANDOFF.md has the Rewind/Jun section.

## Left
1. test_shonen "in-page bot ... ALL CLEAR" fail: check against live (2e63b0c) to see if pre-existing or from my G.step wrapper / HH-win patch.
2. Jun art: current sprites/portrait are a teal RECOLOR of Takeru, not hand-drawn. Needs own drawing (or flag to Erik). Portrait face fixed; walk/fig still recolor.
3. Challengers codex entry for Jun with stable keys (branch v6568-challengers builds the tab/art; do not merge it). Note merge dependency.
4. Official perf vs live (perf_check.py 2e63b0c HEAD --repo /workspace/v6568/tourney); last run aborted at spawn (load ~5.7). Report fps + heat only.
5. cheats-branch compat check (tools/cheats/cheats_test.py lives in /workspace/v6568/cheats; do not merge).
6. HANDOFF: codex keys + merge dependency; cafe paint_carry re-run note is already there.
7. Final report: tip SHA, tests, perf, media paths (held, not sent): review_tourney/{jun,leftover_art,nongang_extra}.

## Rules
Never push/publish/bump/merge; wait while load > 6; use a free port (h.Game picks one).
