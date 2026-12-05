#!/bin/bash
# 12 forced cases at 4x: path x saved count; failures are rerun at 1x
MT=${1:-/workspace/gouki-bondchoice/mt_A}; OUT=/workspace/gouki-bondchoice/run/matrix; mkdir -p $OUT
for P in fierce balanced strategic; do for N in 0 1 2 3; do
  /workspace/gouki-bondchoice/test/waitload.sh
  D=$OUT/${P}_$N; timeout 420 /workspace/pwenv/bin/python3 /workspace/gouki-bondchoice/test/bc.py $MT $D $P $N 4 $([ $N = 2 ] && echo 1) > $OUT/${P}_$N.log 2>&1
  echo "$P $N: $(rg -o 'RESULT.*' $OUT/${P}_$N.log | head -1) $(rg -o "\"saved\": \[[^]]*\]" $OUT/${P}_$N.log | head -1)" >> $OUT/summary.txt
done; done
echo DONE >> $OUT/summary.txt
