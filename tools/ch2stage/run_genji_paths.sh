#!/bin/bash
# 1x video + stills of Genji's refusal on all three paths, against a snapshot SITE so edits to the tree don't disturb the run.
SNAP=${1:-/tmp/snap_genji}; V=/workspace/ch2-arrival-582/shots/stage/video; cd /workspace/ch2-arrival-582/tools/ch2stage
for P in balanced fierce strategic; do
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 15; done
  rm -rf /workspace/ch2-arrival-582/shots/stage/genji_$P; mkdir -p $V/g_$P
  BEAT=genji PATH_K=$P SITE=$SNAP PT_SPEED=1 VID=$V/g_$P OUT=/workspace/ch2-arrival-582/shots/stage/genji_$P timeout 900 /workspace/pwenv/bin/python3 flow_stage.py > $V/genji_$P.log 2>&1
  mv $V/g_$P/genji*_1x.mp4 $V/genji_${P}_full_1x.mp4 2>/dev/null && rm -rf $V/g_$P
done
echo DONE > $V/genji_paths_done
