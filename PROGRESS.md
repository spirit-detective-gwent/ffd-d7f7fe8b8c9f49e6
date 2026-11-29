# v6568-hotelambush (GGD-133 / GGD-135) progress
Branch from v6567-rc (b7a09ec). Not pushed, not bumped. Re-inject order: `python3 tools/hotelpull/inject.py index.html` then `python3 tools/hotelambush/inject.py index.html`.

- [x] worktree, before stills (/workspace/v6568/hotelambush_shots/before_*)
- [x] 1 enemy count by Difficulty (FFF_HA.n: weak/normal 1, strong 2, max 3), every scripted Ch2 multi-enemy fight through fight() wrapper + FFF_HP pull (hp.js mates())
- [x] 2 ambush: facing cone (existing ambSide / turn), back opener = free first turn, no chain aggro, one Aoi hint (replaces "walk up to take it")
- [x] 3 hotel stations spaced 200 px (HOTEL 1690/1890/2090), back lane along the sidewalk
- [x] 4 last freed woman sends Ryo into the hotel; marker at the door; thanks now once per woman (NS().thx) so the repair pass can no longer swallow them; guest stays until she has spoken (nqKeep)
- [x] door trio (Kitsune-no-Yu): lone guard hidden during stealth, Kaneda + both guards walk out together; Kaneda HP 6 -> 40 (GGD-140 L5 lieutenant anchor), sidekicks 12 on Normal; weak/normal/strong/max = 32/40/44/48 and 10/12/13/14; GROUP3_HP=6 was the cause
- [x] Aoi "boiler room / where the seal is" lines removed after Kaneda; replies fixed; test asserts it is gone
- [x] tests: tools/hotelambush/test_hotelambush.py (doorlines door rule space hotel wall amb hint groups pull); tools/hotelpull/test_hotelpull.py now runs on Stronger (HP_FOE)
- [x] verify_wired PASS, ch_smoke PASS, test_hotelpull (HP_FOE=strong) all pass after the repair-test fix
- [x] perf 4x vs live 2e63b0c (tools/hotelambush/logs/perf.json): walk 60 / battle 60 fps, heat below live
- [x] door HP bars redraw (U.render after the HA hpFoes write) + HUD assertion
- [x] final test_hotelambush.py run `doorlines door groups pull`: ALL PASS (84); rule/space/hotel/wall/amb/hint passed in earlier runs on the same code
- [x] media in /workspace/v6568/review_hotelambush/
- READY for merge review (not pushed, not bumped)
