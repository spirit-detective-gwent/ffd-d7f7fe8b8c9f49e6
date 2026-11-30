#!/bin/bash
# sun1-bugfix heat vs live (a9f63ee): serial, waits for a quiet box (load < 3) and for the suite lanes to finish. usage: run_heat.sh <tree> <live> <logdir>
P=/workspace/pwenv/bin/python3; W=$(cd "$1" && pwd); LIVE=$(cd "$2" && pwd); L=$3; mkdir -p $L
fp() { $P -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1])"; }
g() { while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge ${1:-3} ]; do sleep 20; done; }
run() { n=$1; shift; g 3; export PORT=$(fp); echo "== $n start $(TZ=America/New_York date +%T) load=$(cut -d' ' -f1 /proc/loadavg)" >> $L/summary.log; timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-220)" >> $L/summary.log; }
while pgrep -f "tools/sun1/run_full.sh" >/dev/null; do sleep 20; done
cd $W
export FFD=$W FFD_INDEX=$W/index.html
run perf_world $P tools/int6568/perf_int.py $LIVE $W $L/perf_world.json
run perf_nurse $P tools/int6568/perf_nc_heat.py $LIVE $W $L/perf_nurse.json
run turfevents env LIVE_INDEX=$LIVE/index.html PERF_RUNS=3 REVIEW_DIR=$L/turf $P tools/test_turfevents/test_turfevents.py $W/index.html
for i in 1 2; do for t in live bug; do if [ $t = live ]; then IX=$LIVE/index.html; else IX=$W/index.html; fi
  run perf_battle_${t}_$i env FFD_INDEX=$IX THR=4 DSF=3 PROF=1 $P /workspace/v6568/slowmo/tools/slowmo/sh.py perf $L/battle_${t}_$i; done; done
echo "HEAT DONE $(TZ=America/New_York date +%T)" >> $L/summary.log
