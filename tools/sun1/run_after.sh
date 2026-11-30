#!/bin/bash
# after the lanes + heat: audit under its own tag, then the same jobs on live a9f63ee for comparison (failures + key suites). serial via run_full.sh list mode.
B=/workspace/fff-testenv/live; LV=/workspace/fff-testenv/live; S=$B/tools/sun1/run_full.sh
while ! grep -q "HEAT DONE" /workspace/sun1/logs/heat/summary.log 2>/dev/null; do sleep 30; done
rm -rf /workspace/sun1/logs/full/audit.claim; sed -i '/^audit$/d' /workspace/sun1/logs/full/fail.list; rm -rf /workspace/sun1/logs/full/hotelambush.claim; mv /workspace/sun1/logs/full/hotelambush.log /workspace/sun1/logs/full/hotelambush_try1.log
ATAG=sun1bug bash $S $B /workspace/sun1/logs/full list audit hotelambush
ATAG=sun1live bash $S $LV /workspace/sun1/logs/full_live list kampogoons rcfix t_hotel audit hotelambush healstyle s2
echo "AFTER DONE $(TZ=America/New_York date +%T)" >> /workspace/sun1/logs/full_live/summary.log
# batch tests live only in the sun1 tools: run bugfix's copies against the live tree
P=/workspace/pwenv/bin/python3; L=/workspace/sun1/logs/full_live; cd $B
fp() { $P -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1])"; }
for n in herbgrow ln_door kaneda_won f1b_visual f1b_logic; do while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 30; done
  case $n in herbgrow) c="tools/herbgrow/test_herbgrow.py $LV $(fp)";; ln_door) c="tools/laundry/test_ln_door.py $LV $L/shots_ln_door";; kaneda_won) c="tools/kanedako/test_kaneda_won.py $LV $L/shots_kaneda";;
    f1b_visual) c="tools/int6568/walk_f1b_visual.py $LV $L/shots_f1b_visual";; f1b_logic) c="tools/int6568/walk_f1b_logic.py $LV $L/shots_f1b_logic";; esac
  timeout 2400 $P $c > $L/$n.log 2>&1; echo "$n rc=$? p=$(grep -c '^PASS' $L/$n.log) f=$(grep -c '^FAIL' $L/$n.log) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-160)" >> $L/summary.log; done
echo "BATCH LIVE DONE $(TZ=America/New_York date +%T)" >> $L/summary.log
