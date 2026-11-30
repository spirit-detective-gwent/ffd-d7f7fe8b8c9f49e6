#!/bin/bash
# v6568-nopinch regression lane. serial; waits while 1-min load >= 6.
P=/workspace/pwenv/bin/python3
W=/workspace/fff-testenv/out/v6568/nopinch
L=/workspace/fff-testenv/out/v6568/logs
cd $W
run() { n=$1; shift
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 30; done
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" | tee -a $L/summary.log; }
echo "START $(git rev-parse --short HEAD) $(date)" >> $L/summary.log
run markers python3 /workspace/fff-testenv/ext/markers/check_markers.py $W/index.html
run rooms $P tools/rooms/test_rooms.py $W 56883
run ngp $P tools/ngp/ngp_test.py $W/index.html
run mizcam $P tools/mizcam/test_cam.py $W 56884
run goukicine $P tools/goukicine/test_goukicine.py $W 56885
run runup $P tools/runup/test_runup.py $W 56886
run nopinch_live_control $P tools/nopinch/test_nopinch.py /workspace/fff-testenv/live 56887
echo "DONE $(date)" >> $L/summary.log
