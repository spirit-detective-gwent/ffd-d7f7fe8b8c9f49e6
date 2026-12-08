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

## ROUND 2 (parent: MOTORBIKES, not scooters)
Goal: redraw both vehicles as 1999 street motorbikes (straddle seat, tank, engine, full wheels), Ryo red / Aoi mint; update lot atlas, take-out frames (swing leg over), ride-out, chase/ atlas art (same hitboxes/timing); lines scooter->bike; revert Aoi katana cels to navy unless needed; re-run 5x 4x tests; re-record full.mp4; frame-by-frame check.
Plan R2: (1) tools/mbike/bike.py -> motorbike() (R=30 wheels, tank, engine, fork, exhaust; straddle seat) (2) rider.py straddle pose + mount1/mount2 (leg swing) (3) frames.py/atlas.py (timelines, cable hub 30, navy Aoi cels reverted: RECOLOR flag) (4) pad.py scenery bike (5) tools/mbchase/chase_art.py: re-render the 62 chase rider sprites (spr/ryo_*, spr/aoi_*) code-painted at chase scale, same canvases/anchors, trails kept from old boost sprites; pack.py takes overrides (6) text scooter->bike (7) tests 5x4x + video.
Note: Aoi cels were recoloured because the walk sheet Aoi is GREEN while old rk cels are NAVY (pre-existing mismatch in origin/main); reverting per request, keep flag.

## ROUND 2 CANCELLED (parent: Ernest says the chase art is fine). Only an uncommitted tools/mbike/bike.py experiment existed; discarded with `git reset --hard d00e8876`. Branch head = d00e8876. Scooters, lines and Aoi's (green-recoloured) katana cels stay exactly as in d00e8876.

## ROUND 3: purge kick/foot-scooter art+wording in Ch1; vehicle text -> 'motor scooters'/'scooters' (all chapters)
- R3 commit 9b3aba4b (WIP): 'No bikes in the arcade!' x3 -> 'No scooters in the arcade!' (apply.py 'arcade' sub dropped);
  sotaWarm preload rk_atlas -> mb_atlas; dead bikeChaseOld text + helpTip x2 -> motor-scooter wording; git rm world/rk_atlas.webp,
  world/bike_scooters.webp (kick-scooter atlases, no live refs). dz_station.webp scooter_f cell (kick scooter) left: never drawn;
  re-encode would be +400KB lossless or lossy generation loss. Other 'bike' hits = Riders/Ban/bicycles/delivery -> unchanged.
  apply.py reproduces index.html byte-identical (65,655,970 B). 4x suite running -> runall_r3.log
  4x suite at 9b3aba4b: live 6/6, resume 6/6, reload 7/7, lose 7/7, c2 6/6, 0 console/page errors.
