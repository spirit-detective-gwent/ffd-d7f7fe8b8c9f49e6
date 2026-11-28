#!/bin/bash
# v6568-hhsp: run sim_specials.js configs in parallel (3 at a time, waits while load > 6). usage: sweep.sh N ONLY 'ENVSTR' ['ENVSTR' ...]
# each ENVSTR is shell env assignments, e.g. "AIG='{\"poh\":0}' STY='{\"goda\":{\"po\":0.8}}'"
N=$1; ONLY=$2; shift 2; cd "$(dirname "$0")/../.."; i=0
for e in "$@"; do
  while [ "$(awk '{print int($1)}' /proc/loadavg)" -ge 6 ]; do sleep 10; done
  ( out=$(eval "ONLY=$ONLY $e node tools/hhsp/sim_specials.js tools/s2/s2arc_fight.js $N 12345" 2>&1); echo "### $e"; echo "$out" ) &
  i=$((i+1)); if [ $((i % 3)) -eq 0 ]; then wait; fi
done; wait
