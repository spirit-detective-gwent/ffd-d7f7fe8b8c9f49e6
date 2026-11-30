#!/bin/bash
# sun1-int heat + fps vs live a9f63ee: 4x CPU, DPR 3, interleaved. waits for: no run_heat2.sh, no sun1-int suite lanes, load < 3 (before every job).
P=/workspace/pwenv/bin/python3; W=/workspace/sun1/int; LIVE=/workspace/fff-testenv/live; L=${1:-/workspace/sun1/logs/int_heat}; mkdir -p $L
g() { while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 3 ] || pgrep -f run_heat2.sh >/dev/null; do sleep 20; done; }
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi; g; echo "== $n start $(TZ=America/New_York date +%T) load=$(cut -d' ' -f1 /proc/loadavg)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?; [ $rc -eq 0 ] && touch $L/$n.ok
  echo "$n rc=$rc load_end=$(cut -d' ' -f1 /proc/loadavg) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log; }
while pgrep -f "run_full.sh /workspace/sun1/int" >/dev/null || pgrep -f "run_int_extra.sh" >/dev/null || pgrep -f run_heat2.sh >/dev/null; do sleep 30; done
cd $W; export FFD=$W FFD_INDEX=$W/index.html
echo "HEAT START $(git rev-parse --short HEAD) $(TZ=America/New_York date)" >> $L/summary.log
run perf_world $P tools/int6568/perf_int.py $LIVE $W $L/perf_world.json
run perf_nurse $P tools/int6568/perf_nc_heat.py $LIVE $W $L/perf_nurse.json
run turfevents env LIVE_INDEX=$LIVE/index.html PERF_RUNS=3 PERF_DSF=3 REVIEW_DIR=$L/turf $P tools/test_turfevents/test_turfevents.py $W/index.html
for i in 1 2 3; do if [ $((i % 2)) -eq 1 ]; then o="live int"; else o="int live"; fi; for t in $o; do if [ $t = live ]; then IX=$LIVE/index.html; else IX=$W/index.html; fi
  run perf_battle_${t}_$i env FFD_INDEX=$IX THR=4 DSF=3 PROF=1 $P /workspace/fff-testenv/ext/slowmo/sh.py perf $L/battle_${t}_$i; done; done
run perf_faculty env FAC_BR=$W FAC_LIVE=$LIVE PERF_RUNS=2 PERF_DSF=3 PERF_OUT=$L/perf_faculty.json $P tools/faculty/perf_faculty.py
run perf_kb_arc $P tools/sun1int/perf_kb_arc.py $LIVE $W $L/perf_kb_arc.json 2
echo "HEAT DONE $(TZ=America/New_York date +%T)" >> $L/summary.log
