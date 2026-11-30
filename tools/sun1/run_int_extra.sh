#!/bin/bash
# sun1-int: each merged branch's own tests on the merged tree, serial, load gate 6, resumable (.ok). usage: run_int_extra.sh <tree> <logdir>
P=/workspace/pwenv/bin/python3; W=$(cd "$1" && pwd); L=$2; mkdir -p $L
export FFD=$W FFD_INDEX=$W/index.html
fp() { $P -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1])"; }
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi; mkdir "$L/$n.claim" 2>/dev/null || return 0
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 30; done
  export PORT=$(fp) BOND_PORT=$(fp) NGP_PORT=$(fp)
  echo "== $n start $(TZ=America/New_York date +%T)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc p=$(grep -c '^PASS' $L/$n.log) f=$(grep -c '^FAIL' $L/$n.log) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log
  if [ $rc -eq 0 ]; then touch $L/$n.ok; else echo $n >> $L/fail.list; fi; }
srvrun() { # serve the tree on a free port for tests that take <port>
  local pt=$(fp); (cd $W && exec $P -m http.server $pt --bind 127.0.0.1 >/dev/null 2>&1) & local sp=$!; sleep 1; "$@" $pt; local rc=$?; kill $sp 2>/dev/null; return $rc; }
echo "START $W $(git -C $W rev-parse --short HEAD) $(TZ=America/New_York date)" >> $L/summary.log
cd $W
run test_kboy $P tools/kboy/test_kboy.py $W $L/shots_kboy
run test_challines $P tools/challines/test_challines.py $W $L/shots_challines
run test_faculty_added $P tools/faculty/test_faculty_added.py $W
run test_faculty_look $P tools/faculty/test_faculty_look.py $W $L/shots_faclook
run test_sr_migrate $P tools/faculty/test_sr_migrate.py $W
run test_rooms $P tools/rooms/test_rooms.py $W $(fp)
run test_challenger_looks bash -c "$(declare -f fp srvrun); P=$P W=$W; srvrun $P $W/tools/lotus/test_challenger_looks.py"
run test_winsound $P tools/slowmo/test_winsound.py $W /workspace/sun1/overkill_base
run okrating $P tools/okrating/test_overkill_rating.py $W /workspace/sun1/overkill_base
run hhicon $P tools/hhicon/test_hhicon.py $W --shots $L/shots_hhicon
run hhsp_js node tools/hhsp/test_hhsp.js $W/index.html
run hhsp_smoke $P tools/hhsp/smoke_hhsp.py $W $L/shots_hhsp
echo "DONE $(TZ=America/New_York date +%T) fail=$(wc -l < $L/fail.list 2>/dev/null || echo 0)" >> $L/summary.log
