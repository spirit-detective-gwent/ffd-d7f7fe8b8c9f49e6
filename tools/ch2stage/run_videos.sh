#!/bin/bash
# 1x video + stills of each staged beat (CH2STG v1). Usage: run_videos.sh [beats...]
cd /workspace/ch2-arrival-582/tools/ch2stage
V=/workspace/ch2-arrival-582/shots/stage/video; mkdir -p $V
for B in ${@:-bump genji enf blk_won blk_lost wake3}; do
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 15; done
  rm -rf /workspace/ch2-arrival-582/shots/stage/$B
  BEAT=$B SITE=/workspace/ch2-arrival-582 PT_SPEED=1 VID=$V OUT=/workspace/ch2-arrival-582/shots/stage/$B timeout 600 /workspace/pwenv/bin/python3 flow_stage.py > $V/$B.log 2>&1
done
echo DONE > $V/done
