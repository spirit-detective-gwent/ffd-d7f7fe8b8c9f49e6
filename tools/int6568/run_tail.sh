#!/bin/bash
# v6568-int tail: re-runs after harness fixes + low-load heat reruns. serial, load gate.
P=/workspace/pwenv/bin/python3; W=/workspace/fff-testenv/out/v6568/int; LIVE=/workspace/fff-testenv/live; L=/workspace/fff-testenv/out/v6568/int_logs/tail; mkdir -p $L
export FFD=$W FFD_INDEX=$W/index.html
fp() { $P -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1])"; }
g() { while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge ${1:-6} ]; do sleep 20; done; }
run() { n=$1; lim=$2; shift 2; g $lim; echo "== $n start $(TZ=America/New_York date +%T)" >> $L/summary.log; timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc p=$(grep -c '^PASS' $L/$n.log) f=$(grep -c '^FAIL' $L/$n.log) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log; }
cd $W
run escint 6 $P tools/escint/test_escape_lock.py $W $(fp)
run amb_check 6 $P /workspace/fff-testenv/ext/ambsafe/p2/amb_check.py $W $(fp)
run ngpgouki 6 $P tools/ngpgouki/ngpgouki_test.py $W/index.html
# heat reruns: wait for a quiet box (other lanes done)
while pgrep -f 'run_full2.sh' >/dev/null; do sleep 20; done
run turfevents 3 env LIVE_INDEX=$LIVE/index.html PERF_RUNS=3 REVIEW_DIR=$L/turf $P tools/test_turfevents/test_turfevents.py $W/index.html
for i in 3 4; do for t in live int; do if [ $t = live ]; then IX=$LIVE/index.html; else IX=$W/index.html; fi
  run perf_battle_${t}_$i 3 env FFD_INDEX=$IX THR=4 DSF=3 PROF=1 $P /workspace/fff-testenv/ext/slowmo/sh.py perf $L/battle_${t}_$i; done; done
echo "TAIL DONE $(TZ=America/New_York date +%T)" >> $L/summary.log
