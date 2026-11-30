#!/bin/bash
# v6568-nursecart: related suites, one after another (waits while load > 6). Logs to /workspace/fff-testenv/out/v6568/review_nursecart/logs
WT=/workspace/fff-testenv/out/v6568/nursecart; L=/workspace/fff-testenv/out/v6568/review_nursecart/logs; mkdir -p $L; PY=/workspace/pwenv/bin/python3
cd $WT
w() { while [ "$(awk '{print int($1)}' /proc/loadavg)" -gt 6 ]; do sleep 20; done; }
run() { n=$1; shift; w; echo "== $n start $(date +%T)" >> $L/summary.txt; timeout 900 "$@" > $L/$n.log 2>&1; echo "== $n rc=$? $(date +%T) :: $(grep -E 'PASS|FAIL' $L/$n.log | tail -1)" >> $L/summary.txt; }
: > $L/summary.txt
run nc bash -c "cd tools/nursecart && $PY test_nc.py ../.. 52790"
run cab $PY tools/nursecab/test_cab.py . 52791
run supply $PY tools/craft/test_supply.py . 52792
run healstyle $PY tools/healstyle/test_healstyle.py .
run dressing_mg $PY tools/healstyle/test_dressing_mg.py . /workspace/fff-testenv/out/v6568/review_nursecart/dressing_mg
run nurse_name $PY tools/nurse/test_name.py . 52793
run healcircle $PY tools/healcircle/test_healcircle.py .
run rooms $PY tools/rooms/test_rooms.py . 52794
run ngp $PY tools/ngp/ngp_test.py index.html
echo ALLDONE >> $L/summary.txt
