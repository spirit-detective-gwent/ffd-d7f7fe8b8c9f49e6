#!/bin/bash
# v6568-int phase 1: each merged branch's own tests, serial, on the integration tip. load gate 6. logs -> /workspace/fff-testenv/out/v6568/int_logs/p1
P=/workspace/pwenv/bin/python3; W=/workspace/fff-testenv/out/v6568/int; L=/workspace/fff-testenv/out/v6568/int_logs/p1; mkdir -p $L
export FFD=$W FFD_INDEX=$W/index.html OUT=$L/hotelroom_shots
cd $W; TIP=$(git rev-parse --short HEAD)
fp() { $P -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1])"; }
run() { n=$1; shift; if grep -q "^$n rc=0" $L/summary.log 2>/dev/null; then return; fi
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 30; done
  echo "== $n start $(date +%T)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc p=$(grep -c '^PASS' $L/$n.log) f=$(grep -c '^FAIL' $L/$n.log) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log; }
echo "START $TIP $(date)" >> $L/summary.log
# noguard
run t_roles $P tools/enemyroles/t_roles.py $W/index.html $(fp) $L/roles_shots
run enemyid $P tools/enemyid/test_enemyid.py $L/enemyid_shots
run sb_ngp_hot $P tools/syncbreak/t_sb.py $W/index.html $(fp) ngp bully1 $L/sb1.png
run sb_ngp_trio $P tools/syncbreak/t_sb.py $W/index.html $(fp) ngp bully2,bully1g,bully3g $L/sb2.png
run sb_first $P tools/syncbreak/t_sb.py $W/index.html $(fp) first bully2 $L/sb3.png
# studentpics
run portrait_identity $P tools/portraits/test_portrait_identity.py $W
run verify_wired bash -c "cd /workspace/fff-testenv/ext/v6560-review/portraits && $P verify_wired.py $W"
# nursecart
run nc bash -c "cd tools/nursecart && $P test_nc.py ../.. $(fp)"
run cab $P tools/nursecab/test_cab.py . $(fp)
run supply $P tools/craft/test_supply.py . $(fp)
run healstyle $P tools/healstyle/test_healstyle.py .
run dressing_mg $P tools/healstyle/test_dressing_mg.py . $L/dressing_mg
run nurse_name $P tools/nurse/test_name.py . $(fp)
run healcircle $P tools/healcircle/test_healcircle.py .
run rooms $P tools/rooms/test_rooms.py . $(fp)
run ngp $P tools/ngp/ngp_test.py index.html
# nodroppop
run nodroppop $P tools/nodroppop/test_nodroppop.py . $(fp)
# nopinch
run nopinch $P tools/nopinch/test_nopinch.py $W $(fp)
run gangcam $P tools/gangcam/test_cam.py $W $(fp)
run mizcam $P tools/mizcam/test_cam.py $W $(fp)
run goukicine $P tools/goukicine/test_goukicine.py $W $(fp)
run runup $P tools/runup/test_runup.py $W $(fp)
# elevator
run hotelroom $P tools/hotelroom/test_hotelroom.py $W/index.html
echo "DONE $TIP $(date)" >> $L/summary.log
