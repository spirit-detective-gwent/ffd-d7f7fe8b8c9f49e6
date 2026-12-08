#!/bin/bash
# sequential, one browser at a time; waits while load > 6
cd /workspace/bike-merge
for m in "$@"; do
  while [ "$(awk '{print int($1)}' /proc/loadavg)" -ge 6 ]; do sleep 20; done
  PT_SPEED=${PT_SPEED:-4} timeout 900 tests/t_mb.py $m > shots_$m.log 2>&1
  grep -E "^(PASS|FAIL|RESULT)" shots_$m.log
done
