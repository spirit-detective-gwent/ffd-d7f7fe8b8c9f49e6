# sun2-cleanup PROGRESS (post-v6.5.69 disk cleanup, Erik OK t1038u)
Base: main 111a667 (v6.5.69 live). Worktree /workspace/sun2/cleanup. No push, no bump.
Disk before: /dev/vdb 125G, 61G used, 58G avail (/workspace du 53G).

## Steps
- [ ] 1 survey test-script deps; build /workspace/fff-testenv (live@111a667 + ext harness copies); repoint scripts
- [ ] 2 smoke: hitko slowmo finhold hh test_kboy challengers
- [ ] 3 delete retired folders (log to /workspace/cleanup-notes/deleted.log)
- [ ] 4 HANDOFF 'Disk and folder layout' section
