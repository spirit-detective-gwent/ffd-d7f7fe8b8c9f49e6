#!/bin/bash
# sun2-int battle heat + fps vs live 111a667 (4x CPU, DPR 3, interleaved x3, slowmo sh.py perf). Waits for the sun2 suites and load < 3.
P=/workspace/pwenv/bin/python3; W=/workspace/sun2/int; LIVE=/workspace/fff-testenv/live; L=${1:-/workspace/sun2/logs/int_heat}; mkdir -p $L
g() { while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 3 ] || pgrep -f "run_full.sh /workspace/sun2" >/dev/null || pgrep -f "smoke.sh /workspace/sun2" >/dev/null || pgrep -f "t_battle.py /workspace/sun2" >/dev/null; do sleep 20; done; }
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi; g; echo "== $n start $(TZ=America/New_York date +%T) load=$(cut -d' ' -f1 /proc/loadavg)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?; [ $rc -eq 0 ] && touch $L/$n.ok
  echo "$n rc=$rc load_end=$(cut -d' ' -f1 /proc/loadavg) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log; }
cd $W; export FFD=$W; echo "HEAT START $(git rev-parse --short HEAD) $(TZ=America/New_York date)" >> $L/summary.log
for i in 1 2 3; do if [ $((i % 2)) -eq 1 ]; then o="live int"; else o="int live"; fi; for t in $o; do if [ $t = live ]; then IX=$LIVE/index.html; else IX=$W/index.html; fi
  run perf_battle_${t}_$i env FFD_INDEX=$IX THR=4 DSF=3 PROF=1 $P /workspace/fff-testenv/ext/slowmo/sh.py perf $L/battle_${t}_$i; done; done
echo "HEAT DONE $(TZ=America/New_York date +%T)" >> $L/summary.log
