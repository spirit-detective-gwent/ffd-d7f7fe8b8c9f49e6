#!/bin/bash
# sun1-int heat pass 2 on the FINAL code (finHold): perf_world rerun + 3 interleaved battle pairs (the first battle pairs had a 7.4 s stall /
# 33.7 fps outlier on int 2/3 while the /workspace cleanup job ran). Waits for run_heat_int.sh to end and load < 3 before each job.
P=/workspace/pwenv/bin/python3; W=/workspace/sun1/int; LIVE=/workspace/fff-testenv/live; L=${1:-/workspace/sun1/logs/int_heat2}; mkdir -p $L
SH=/workspace/fff-testenv/ext/slowmo/sh.py  # /workspace/fff-testenv/ext/slowmo/sh.py was deleted by the cleanup job
g() { while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 3 ]; do sleep 20; done; }
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi; g; echo "== $n start $(TZ=America/New_York date +%T) load=$(cut -d' ' -f1 /proc/loadavg)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?; [ $rc -eq 0 ] && touch $L/$n.ok
  echo "$n rc=$rc load_end=$(cut -d' ' -f1 /proc/loadavg) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log; }
while pgrep -f "run_heat_int.sh" >/dev/null; do sleep 30; done
cd $W; export FFD=$W FFD_INDEX=$W/index.html
echo "HEAT2 START $(git rev-parse --short HEAD) $(TZ=America/New_York date)" >> $L/summary.log
run perf_world $P tools/int6568/perf_int.py $LIVE $W $L/perf_world.json
for i in 1 2 3; do if [ $((i % 2)) -eq 1 ]; then o="int live"; else o="live int"; fi; for t in $o; do if [ $t = live ]; then IX=$LIVE/index.html; else IX=$W/index.html; fi
  run perf_battle_${t}_$i env FFD_INDEX=$IX THR=4 DSF=3 PROF=1 $P $SH perf $L/battle_${t}_$i; done; done
echo "HEAT2 END $(TZ=America/New_York date +%T)" >> $L/summary.log
