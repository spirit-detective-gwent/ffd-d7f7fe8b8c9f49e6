#!/bin/bash
# sun1-int heat pass 3: perf_faculty rerun on the final int code + the same on the sun1-faculty tip (is the Staff Room +6.7 / staffwalk +6 the
# faculty branch's own cost or a merge effect?). Waits for run_heat_int.sh and run_heat_int2.sh to end, load < 3 before each job.
P=/workspace/pwenv/bin/python3; W=/workspace/sun1/int; LIVE=/workspace/fff-testenv/live; L=${1:-/workspace/sun1/logs/int_heat3}; mkdir -p $L
g() { while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 3 ]; do sleep 20; done; }
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi; g; echo "== $n start $(TZ=America/New_York date +%T) load=$(cut -d' ' -f1 /proc/loadavg)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?; [ $rc -eq 0 ] && touch $L/$n.ok
  echo "$n rc=$rc load_end=$(cut -d' ' -f1 /proc/loadavg) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log; }
while pgrep -f "run_heat_int.sh" >/dev/null || pgrep -f "run_heat_int2.sh" >/dev/null; do sleep 30; done
cd $W; echo "HEAT3 START $(git rev-parse --short HEAD) $(TZ=America/New_York date)" >> $L/summary.log
run perf_faculty_int env FAC_BR=$W FAC_LIVE=$LIVE PERF_RUNS=3 PERF_DSF=3 PERF_OUT=$L/perf_faculty_int.json $P tools/faculty/perf_faculty.py
run perf_faculty_tip env FAC_BR=/workspace/fff-testenv/live FAC_LIVE=$LIVE PERF_RUNS=3 PERF_DSF=3 PERF_OUT=$L/perf_faculty_tip.json $P tools/faculty/perf_faculty.py
echo "HEAT3 END $(TZ=America/New_York date +%T)" >> $L/summary.log
