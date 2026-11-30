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
- herbgrow restore (steering 19:02, then CANCELLED by Erik 19:07 -> Sunday list): ported 02f8832's S2GARDEN block into tools/s2/s2garden.js + build.py re-inject
  (only S2GARDEN changed; all other injectors stable; hookJobCycle x4; test_herbgrow 22/22 in a side worktree). Kept on local branch herbgrow-restore @ b195879.
  On v6568-int: b195879 then reverted by 1aa1cb3 (tree == 2d780ff; no int suite ran on b195879, nothing to re-run).
- f1b9eae audit (tools/int6568/f1b9eae_dropped.tsv: block, pre-line, best-similarity, text): beyond herbgrow it also dropped, still missing in int and in no tools/ source:
  S2P Wagashi carved kanban + CHIYO + plum noren (v6.5.67 t641u); S2P3 s2LtFoe (Kaji/Sada battle chars, swirl-freeze fix) + lookout c2Enter('boat');
  S2P5 go()->whenFree(startShutterFight) (Masa intro loop fix); S2MENUS Hase medical stock off after Kampo lesson (= the 'known' healstyle 2 fails);
  S2P6 c2QT S2-phase pin fallback (cq2_s2_* 'Clinic' pin fix), Izakaya Tanuki 7 regulars (izp_*, t774u); FFF_SK syncPostN (intended per f1b9eae msg).
- 19:52-20:40 EST triage: test-side fixes for staffroom rooms/chat-first (cheats 94/94, portraits 217/217, outline 131/0) and Ending B Continue
  (.smres .smr-go) in harnesses: escint, amb_check (/workspace/ambsafe/p2 + copy tools/int6568/amb_check_v6568.py), hotelpull/real.py (stealth, hotelpull), ofuda, escint/auto.
- Known pre-existing (same code in live 5a2a5ab): rcfix 20/29 + healstyle 38/40 = f1b9eae drops (audit tsv, not restored tonight); t_hotel (j6_rest_kh removed by
  design, desk is FFF_HR.desk); kampogoons 'FFF_BUILD unbumped' (stale branch guard).
- turfevents heat gate compared against /workspace/v6567/live (2e63b0c, v6.5.66) by default -> rerun with LIVE_INDEX=5a2a5ab at low load.
## Finish (02:40-)
- hotelpull 'turn: look back to the door': alone at low load int 2/2 PASS, live 5a2a5ab 2/2 PASS -> load-timing flake in the parallel full run, no fix needed.
- Bump to v6.5.68 (FFF_BUILD v6568, .vtag, #ver/vtag JS) + HANDOFF entry.
- Post-bump: ch_smoke PASS (rc=0, int_logs/ch_smoke_post.log); markers 41/0 via int_logs/full/shots_check_markers.py (v6.5.68 copy of v6567/tests/check_markers.py; the full-run 'markers rc=2' was this missing file); premark/turn/nodroppop ok.
