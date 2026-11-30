#!/bin/bash
# v6568-hhsp perf: live (origin/main worktree) vs this branch, interleaved, 4x CPU throttle, dpr 3; waits while the 1-min load is above 6.
# handheld match + supers-everywhere (perf_hhsp.py), hall walk + handheld (handheld/perf/perf_hall_hh.py), arcade fighter cab (shonen/perf_fight.py)
LIVE=${LIVE:-/workspace/fff-testenv/out/v6568/hhsp_live}; WT=${WT:-/workspace/fff-testenv/out/v6568/hhsp}; PY=/workspace/pwenv/bin/python3; HERE=$(cd "$(dirname "$0")" && pwd)
for i in ${RUNS:-1 2 3}; do for w in live wt; do R=$LIVE; [ $w = wt ] && R=$WT
  for job in hh hall cab; do
    while [ "$(awk '{print ($1>6)}' /proc/loadavg)" = 1 ]; do sleep 20; done
    echo "== $job $w$i load $(cut -d' ' -f1 /proc/loadavg) $(date +%T)"
    case $job in
      hh) timeout 400 $PY $HERE/perf_hhsp.py $R $w$i 2>&1 | grep -E "RESULT|Error" ;;
      hall) (cd /workspace/fff-testenv/ext/handheld/perf && timeout 400 $PY perf_hall_hh.py $R $w$i 2>&1 | grep -E "RESULT|Error") ;;
      cab) (cd /workspace/fff-testenv/out/shonen && timeout 400 $PY perf_fight.py $R/index.html $w$i 4 3 2>&1 | grep -E "RESULT|Error") ;;
    esac
  done; done; done
echo PERFDONE
