#!/bin/bash
# second heat pass after the live comparison runs: 3 more interleaved battle pairs + perf_world, quiet-box gate (load < 3).
P=/workspace/pwenv/bin/python3; W=/workspace/fff-testenv/live; LIVE=/workspace/fff-testenv/live; L=/workspace/sun1/logs/heat2; mkdir -p $L
g() { while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 3 ]; do sleep 20; done; }
run() { n=$1; shift; g; echo "== $n start $(TZ=America/New_York date +%T) load=$(cut -d' ' -f1 /proc/loadavg)" >> $L/summary.log; timeout 2400 "$@" > $L/$n.log 2>&1; echo "$n rc=$? load_end=$(cut -d' ' -f1 /proc/loadavg) :: $(grep '^PERF' $L/$n.log | tail -1 | cut -c1-160)" >> $L/summary.log; }
while ! grep -q "BATCH LIVE DONE" /workspace/sun1/logs/full_live/summary.log 2>/dev/null; do sleep 30; done
cd $W; export FFD=$W FFD_INDEX=$W/index.html
for i in 3 4 5; do for t in bug live; do if [ $t = live ]; then IX=$LIVE/index.html; else IX=$W/index.html; fi
  run perf_battle_${t}_$i env FFD_INDEX=$IX THR=4 DSF=3 PROF=1 $P /workspace/fff-testenv/ext/slowmo/sh.py perf $L/battle_${t}_$i; done; done
run perf_world $P tools/int6568/perf_int.py $LIVE $W $L/perf_world.json
echo "HEAT2 DONE $(TZ=America/New_York date +%T)" >> $L/summary.log
