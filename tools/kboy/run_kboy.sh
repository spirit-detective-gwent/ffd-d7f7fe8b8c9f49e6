#!/bin/bash
# sun1-kboy: new test + handheld / challenger suites + a regression lane, serial, load gate 6, resumable (.ok). no push, no bump.
P=/workspace/pwenv/bin/python3; W=/workspace/fff-testenv/live; L=/workspace/fff-testenv/out/kboyrev/suites; mkdir -p $L
export FFD=$W FFD_INDEX=$W/index.html
fp() { $P -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1])"; }
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 30; done
  echo "== $n start $(date +%T)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc p=$(grep -c '^PASS' $L/$n.log) f=$(grep -c '^FAIL' $L/$n.log) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log
  if [ $rc -eq 0 ]; then touch $L/$n.ok; fi; }
cd $W; echo "START $(git rev-parse --short HEAD) $(date)" >> $L/summary.log
run test_kboy $P tools/kboy/test_kboy.py $W /workspace/sun1/shots/kboy/build/test
run hh_test $P tools/hh/hh_test.py $W $L/shots_hh
run hhplace $P tools/hh/test_hhplace.py $W $L/shots_hhplace
run challengers $P tools/challengers/test_challengers.py $W $L/shots_chal
run hhicon $P tools/hhicon/test_hhicon.py $W --shots $L/shots_hhicon
run hhch2 $P tools/hhch2/test_hhch2.py $L/shots_hhch2
run hhsp_js node tools/hhsp/test_hhsp.js $W/index.html
run hhsp_smoke $P tools/hhsp/smoke_hhsp.py $W $L/shots_hhsp
run cheats $P tools/cheats/cheats_test.py
run staffroom $P tools/staffroom/test_staffroom.py $W $L/shots_staffroom
run test_shonen $P tools/s2/test_shonen.py $W/index.html
run shonen_sim node tools/s2/test_shonen_sim.js 30
run s2 $P tools/s2/s2_test.py index.html
run ngp env NGP_PORT=$(fp) $P tools/ngp/ngp_test.py $W/index.html
run verify_wired bash -c "cd /workspace/fff-testenv/ext/v6560-review/portraits && $P verify_wired.py $W"
run portraits $P tools/portraits/test_portrait_identity.py $W
run ch_smoke $P tools/yk/ch_smoke.py $W $(fp)
run turfevents $P tools/test_turfevents/test_turfevents.py $W/index.html
run healcircle $P tools/healcircle/test_healcircle.py $W
run eat_test node tools/eatgame/eat_test.js $W/index.html
echo "DONE $(date)" >> $L/summary.log
