# bike-merge progress (worktree /workspace/bike-merge/wt, branch bike-merge; never push)
Done:
- art (tools/mbike -> world/mb_atlas.webp, map_r4c1 pad), chase/ package (tools/mbchase/pack.py), mb_block.js + apply.py applied to index.html (reproducible from origin/main: verified identical)
- 4x tests all pass: live 6/6, resume 6/6, reload 7/7, c2 6/6, lose 7/7 (real LOST forced via __P7 test hook, retry restarts). WIP commit f6a21436
Next:
- 1x video v1 reviewed: fixed camera jump at ride start + riders drifting off during push-in (commit 4889cfb1); v2 reviewed (sequence + station OK; fixed pull-back swing, commit above); video v3 OK -> review/full.mp4 (162 s, 390x844, no audio); perf v1: 750ms-real stall at rack start (iframe load) -> moved preload+warm to the shrine dialog / pickup (commit above); (running) perf v2, then 4x live+resume regression -> review/full.mp4 (VIDEO env in t_mb.py, trim from rack:start to station+8s); review; 4x CPU throttle check; long-task check
- final commit, notes (HANDOFF), report (index before 65,633,515)
- perf v2 (4x throttle): rack/ride/chase frames 0 over 50ms; one 5.1 s throttled long task during the shrine dialog (frame load+warm). Next: shrine only preloads, warm waits for the black at the rack cut; rerun perf; regression (running: live resume c2)
- shrine preload only (commit above); regression live 6/6, c2 6/6, resume (test-artifact fixed); running perf v3 + resume/reload/lose rerun
- perf v3 OK (4x throttle: takeout/ride/chase frames 0 over 50 ms; load task 3.4 s throttled in shrine dialog, warm 1.2 s throttled under the rack black). Running final regression live resume reload lose c2.
- final regression 4x: live 6/6 resume 6/6 reload 7/7 lose 7/7 c2 6/6. Re-recording final 1x video (vid.sh)
- final video review/full.mp4 (162 s) checked. ALL DONE except final report. Last commit = HEAD of bike-merge.
