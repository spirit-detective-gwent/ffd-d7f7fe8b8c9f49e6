# sun2-cleanup PROGRESS (post-v6.5.69 disk cleanup, Erik OK t1038u)
Base: main 111a667 (v6.5.69 live). Worktree /workspace/sun2/cleanup. No push, no bump.
Disk before: /dev/vdb 125G, 61G used, 58G avail (/workspace du 53G).

## Steps
- [x] 1 survey test-script deps; build /workspace/fff-testenv (live@111a667 + ext harness copies); repoint scripts
- [x] 2 smoke (pre-deletion: hitko 17/17, slowmo 115/115, finhold 5/5, hh 125/125, challengers 30/30, winsound 32/32, test_kboy 53/53): hitko slowmo finhold hh test_kboy challengers
- [x] 3 delete retired folders (log to /workspace/cleanup-notes/deleted.log)
- [x] 4 HANDOFF 'Disk and folder layout' section

## Log
- 13:05 EST: fff-testenv built: live = detached worktree @111a667; ext = code-only copies (hhtools, BANTER.md, perf_hh, alleycat/tools, ngptracker/tools, rc6565/h, v6560 portraits verify_wired, c2intro e2e, ambsafe p2, v6564-jin, ffd-idle-notes, sh.py from sun1/okrun). Backup tgz in cleanup-notes.
- repoint.py rewrote 671 refs in 283 tool files (ac9f748); repoint_cardsets.py: cardsets/redraw game tree = $FFD or repo.
- Known gap: run_full j25 markers -> ext/markers/check_markers.py does not exist; the v6567/v6568 copies were deleted in the morning cleanup and no other copy exists (pre-existing break).
- smoke pre-deletion running detached: pid in /workspace/fff-testenv/out/smoke/pre.pid, logs out/smoke/pre/.
- 13:27 EST: round2 deletion done (cleanup-notes/deleted.log "## round2"): 37 folders + 17 merged worktrees (branches kept). df 63G used/57G free -> 38G used/82G free.
- HANDOFF 'Disk and folder layout' committed b28a45d.
- Post-deletion smoke (out/smoke/post): hitko 17/17, slowmo 115/115, finhold 5/5, hh 125/125, challengers 30/30, winsound 32/32, test_kboy 53/53. Extras (ext harness) in out/smoke/post/EXTRA.txt.
- 13:51 EST: resumed after interrupt; cardanim and sun1 belong to another job, not touched.
- 14:10 EST: extras all pass (verify_wired, c_t1, t_gc, amb_check 96, c2intro e2e, cardsets). HANDOFF log entry added. DONE.
