#!/bin/bash
# sun1-kbsnd: kboy-related suites, serial, load gate 6, resumable (.ok). no push, no bump.
P=/workspace/pwenv/bin/python3; W=/workspace/fff-testenv/live; L=/workspace/fff-testenv/live/logs/suites; mkdir -p $L
export FFD=$W FFD_INDEX=$W/index.html
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 30; done
  echo "== $n start $(date +%T)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc p=$(grep -c '^PASS' $L/$n.log) f=$(grep -c '^FAIL' $L/$n.log) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log
  if [ $rc -eq 0 ]; then touch $L/$n.ok; fi; }
cd $W; echo "START $(git rev-parse --short HEAD) $(date)" >> $L/summary.log
run test_kboy $P tools/kboy/test_kboy.py $W $L/shots_kboy
run hh_test $P tools/hh/hh_test.py $W $L/shots_hh
run hhplace $P tools/hh/test_hhplace.py $W $L/shots_hhplace
run hhch2 $P tools/hhch2/test_hhch2.py $L/shots_hhch2
run hhsp_js node tools/hhsp/test_hhsp.js $W/index.html
run test_shonen $P tools/s2/test_shonen.py $W/index.html
run shonen_sim node tools/s2/test_shonen_sim.js 30
run perf_kboy $P tools/kboy/perf_kboy.py /workspace/fff-testenv/live/base $W $L/perf_kboy.json
echo "DONE $(date)" >> $L/summary.log
