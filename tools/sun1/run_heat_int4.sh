#!/bin/bash
# sun1-int heat pass 4: Kitsune BOY "Again" window (int 98.5 vs live 71 heat). Compare int against the sun1-kboy tip (same Again design: console stays on,
# straight to VS) to tell the kboy design cost from a merge effect. 2 interleaved pairs, "live" column = kboy tip. Waits for passes 1-3.
P=/workspace/pwenv/bin/python3; W=/workspace/sun1/int; L=${1:-/workspace/sun1/logs/int_heat4}; mkdir -p $L
while pgrep -f "run_heat_int[23]?.sh" >/dev/null; do sleep 30; done
while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 3 ]; do sleep 20; done
cd $W; echo "HEAT4 START $(git rev-parse --short HEAD) $(TZ=America/New_York date)" >> $L/summary.log
timeout 2400 $P tools/sun1int/perf_kb_arc.py /workspace/fff-testenv/live $W $L/perf_kb_tip.json 2 > $L/perf_kb_tip.log 2>&1; echo "rc=$? $(TZ=America/New_York date +%T)" >> $L/summary.log
