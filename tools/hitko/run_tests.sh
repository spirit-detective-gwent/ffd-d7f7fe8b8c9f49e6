#!/bin/bash
# sun1-hitko battle suites, sequential, waits while load >= 6. usage: run_tests.sh <tree> <logdir> [names...]
T=$(cd "$1" && pwd); L=$2; shift 2; mkdir -p $L; P=/workspace/pwenv/bin/python3; cd $T
ALL="hitko slowmo winsound shonen cheats hh challengers healstyle hhsp kaneda finhold"; SEL=${*:-$ALL}
for n in $SEL; do
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 20; done
  case $n in
    hitko) C="$P tools/hitko/test_hitko.py $T";;
    slowmo) C="$P tools/slowmo/test_slowmo.py $T 0 $L/smshots";;
    winsound) C="$P tools/slowmo/test_winsound.py $T /workspace/fff-testenv/live";;
    shonen) C="$P tools/s2/test_shonen.py $T/index.html";;
    cheats) C="$P tools/cheats/cheats_test.py $T $L/cheats";;
    hh) C="$P tools/hh/hh_test.py $T $L/hh";;
    challengers) C="$P tools/challengers/test_challengers.py $T $L/chal";;
    healstyle) C="$P tools/healstyle/test_healstyle.py $T";;
    hhsp) C="node tools/hhsp/test_hhsp.js $T/index.html";;
    kaneda) C="$P tools/kanedako/test_kaneda_won.py $T";;
    finhold) C="$P tools/sun1int/test_finhold.py $T/index.html";;
  esac
  s=$(date +%s); timeout 2400 $C > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc $(( $(date +%s)-s ))s pass=$(grep -c '^PASS' $L/$n.log) fail=$(grep -c '^FAIL' $L/$n.log) $(grep -E 'RESULT|passed|failed' $L/$n.log | tail -1 | cut -c1-80)" >> $L/SUMMARY.txt
done
echo DONE >> $L/SUMMARY.txt
