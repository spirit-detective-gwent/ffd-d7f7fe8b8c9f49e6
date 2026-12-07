# Lane C + route_final (4x, SITE=/workspace/crash-fix/wt)
ary_C.txt:### ca_all_fix EXIT 0 10:47:11 10:47:10 RESULT 263/263 FAILS: []
ary_F.txt:### route_final EXIT 0 10:49:07 10:49:07 RESULT 44/44 FAILS: []

land_gs_ud recheck: 4x d7ca008 base RESULT 28/28 FAILS: []; 4x crash-fix RESULT 28/28 FAILS: []; 1x crash-fix 28/28 -> the lane-B 26/28 was a one-off 4x flake, not ours.
