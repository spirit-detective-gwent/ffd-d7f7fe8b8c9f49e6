#!/bin/bash
# sun1-int after run_int_final.sh: full playthrough on the final code (incl. the mb_art step), then the short fps/heat pass
# (perf_world with PERF_PEACE + battle-in-window flag, perf_kb_arc 2 pairs for Again / Shut off, 2 interleaved battle pairs). Quiet box: load < 3 per job.
P=/workspace/pwenv/bin/python3; W=/workspace/sun1/int; LIVE=/workspace/fff-testenv/live; L=${1:-/workspace/sun1/logs/int_after}; mkdir -p $L; SH=/workspace/fff-testenv/ext/slowmo/sh.py
g() { while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 3 ]; do sleep 20; done; }
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi; g; echo "== $n start $(TZ=America/New_York date +%T) load=$(cut -d' ' -f1 /proc/loadavg)" >> $L/summary.log
  timeout 3000 "$@" > $L/$n.log 2>&1; rc=$?; [ $rc -eq 0 ] && touch $L/$n.ok
  echo "$n rc=$rc load_end=$(cut -d' ' -f1 /proc/loadavg) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log; }
while pgrep -f run_int_final.sh >/dev/null; do sleep 30; done
cd $W; export FFD=$W FFD_INDEX=$W/index.html; echo "AFTER START $(git rev-parse --short HEAD) $(TZ=America/New_York date)" >> $L/summary.log
run playthrough $P tools/sun1int/playthrough.py $W /workspace/sun1/shots/int/playthrough_final
run perf_world_peace env PERF_PEACE=1 $P tools/int6568/perf_int.py $LIVE $W $L/perf_world_peace.json
run perf_world $P tools/int6568/perf_int.py $LIVE $W $L/perf_world.json
run perf_kb_arc $P tools/sun1int/perf_kb_arc.py $LIVE $W $L/perf_kb_arc.json 2
for i in 1 2; do if [ $i -eq 1 ]; then o="int live"; else o="live int"; fi; for t in $o; do if [ $t = live ]; then IX=$LIVE/index.html; else IX=$W/index.html; fi
  run perf_battle_${t}_$i env FFD_INDEX=$IX THR=4 DSF=3 PROF=1 $P $SH perf $L/battle_${t}_$i; done; done
echo "AFTER END $(TZ=America/New_York date +%T)" >> $L/summary.log
