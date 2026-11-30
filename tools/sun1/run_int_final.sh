#!/bin/bash
# sun1-int after hitko + kbsnd + sun1-perf merges: kboy/kbsnd suites + perf-fix tests, then the hitko battle suites. serial, load gate 6.
P=/workspace/pwenv/bin/python3; W=/workspace/sun1/int; L=${1:-/workspace/sun1/logs/int_final}; mkdir -p $L
export FFD=$W FFD_INDEX=$W/index.html
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 30; done
  echo "== $n start $(TZ=America/New_York date +%T)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc p=$(grep -c '^PASS' $L/$n.log) f=$(grep -c '^FAIL' $L/$n.log) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log
  if [ $rc -eq 0 ]; then touch $L/$n.ok; fi; }
cd $W; echo "START $(git rev-parse --short HEAD) $(TZ=America/New_York date)" >> $L/summary.log
run test_kboy $P tools/kboy/test_kboy.py $W $L/shots_kboy
run hhplace $P tools/hh/test_hhplace.py $W $L/shots_hhplace
run hhch2 $P tools/hhch2/test_hhch2.py $L/shots_hhch2
run shonen_sim node tools/s2/test_shonen_sim.js 30
run introskip $P tools/sun1perf/test_introskip.py $W
run kbbanner $P tools/sun1perf/test_kbbanner.py $W /workspace/sun1/shots/int/banner
tools/hitko/run_tests.sh $W $L/hitko
echo "DONE $(TZ=America/New_York date +%T)" >> $L/summary.log
