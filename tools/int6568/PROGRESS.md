# v6568-int PROGRESS (integration for v6.5.68; NEVER push; bump only at the very end)
Worktree /workspace/v6568/int, branch v6568-int off live 5a2a5ab. Logs /workspace/v6568/int_logs.
## Phase 1 merges (all --no-ff)
- 5547d06 noguard (3cfaeb8) clean
- f8cdb53 studentpics (bf99922) clean
- f7df412 nursecart (7281c5a) root PROGRESS.md add/add -> both kept (concatenated)
- 4a3be30 nodroppop (7ab688f) root PROGRESS.md add/add -> both kept
- 6b730ba nopinch (30dd57a) clean
- 73c7035 elevator v6567-elev (734a667, from old rc 0bbca87): live already had the desk-bubble + restFull cherry-pick (6a1778e).
  hr.js comment conflict -> elev side; test_hotelroom.py 2 hunks -> live side (dlgArm-aware click_dlg, c2Cyc); index.html HR block -> re-ran tools/hotelroom/inject.py.
- Kaneda "You again": no branch/commit found. Kneeling domino redraw: no branch found (v6567-nodomino already in live = sitters left out).
- Static after all: check_markers 41 PASS 0 FAIL, premark/turn/v67/nodroppop ok, 3 scripts parse; nursecart + apply_roles injectors idempotent (no diff).
## Phase 1 tests
- runner tools/int6568/run_branch_tests.sh (resumable: skips rc=0 suites) -> /workspace/v6568/int_logs/p1/summary.log
- p1 so far: t_roles 32/32, enemyid 133/133, syncbreak ngp hot/trio/first ERRS [], portrait_identity 217/217, verify_wired PASS, test_nc 19/19 ...
## Phase 2
- staffroom merged in /workspace/v6568/int_p2 (detached, ff into v6568-int once p1 tests finish): e89a6cb (dc0bba1) clean;
  tools/staffroom/inject.py re-run -> index.html byte-identical; markers 41/0, premark/turn/v67/nodroppop ok; hotelroom + nursecart injectors idempotent.
- slowmo: waiting on perf5 (v6568-slowmo).
- p1 DONE on 4a6ac5d (all 6 merges): t_roles 32/32, enemyid 133/133, syncbreak x3 ERRS [], portraits 217/217, verify_wired PASS, nc 19/19, cab 25/25,
  supply 40/40, healstyle 38/40 (known Hase stock), dressing_mg 16/16, nurse_name 42/42, healcircle 28/28, rooms 22/22, ngp 104/104, nodroppop 14/14,
  nopinch 16/16, gangcam 34/34, mizcam 42/42, goukicine 56/56, runup 48/48, hotelroom 45/45.
- slowmo merged: 588fbdb (f6a1ec1) root PROGRESS.md add/add -> both kept; sh.py + run_media.sh dropped from the index (left untracked, per steering).
  slowmo inject re-run -> byte-identical; then staffroom/hotelroom/nursecart/apply_roles/slowmo injectors all re-run -> byte-identical. 7 @@FFF_SM_ markers.
- feb58c2 ngp_test.py: NGP_PORT env (8977 held by a foreign process at times).
## Phase 3
- runner tools/int6568/run_full.sh (resumable via .ok) -> /workspace/v6568/int_logs/full/summary.log. Heat first, then feature suites, then the v6567 full list.
