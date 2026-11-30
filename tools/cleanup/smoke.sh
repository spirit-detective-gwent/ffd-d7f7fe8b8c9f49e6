#!/bin/bash
# sun2-cleanup smoke of the main suites against the repointed paths. usage: smoke.sh <tree> <logdir>
T=$(cd "$1" && pwd); L=$2; mkdir -p $L; P=/workspace/pwenv/bin/python3
bash $T/tools/hitko/run_tests.sh $T $L hitko slowmo finhold hh challengers winsound
while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 20; done
cd $T; s=$(date +%s); timeout 2400 $P tools/kboy/test_kboy.py $T $L/kboy > $L/test_kboy.log 2>&1; rc=$?
echo "test_kboy rc=$rc $(( $(date +%s)-s ))s pass=$(grep -c '^PASS' $L/test_kboy.log) fail=$(grep -c '^FAIL' $L/test_kboy.log) $(grep -E 'RESULT|passed|failed' $L/test_kboy.log | tail -1 | cut -c1-80)" >> $L/SUMMARY.txt
echo ALLDONE >> $L/SUMMARY.txt
