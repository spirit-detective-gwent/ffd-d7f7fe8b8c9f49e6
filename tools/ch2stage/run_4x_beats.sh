#!/bin/bash
# 4x short beat recordings (state injection) against this tree: blk_lost (Block-loss wake), wake3, enf (enforcer + wake_enf), blk_won, bump
T=/workspace/ch2-arrival-582; V=$T/shots/stage/video4x; cd $T/tools/ch2stage
for B in "$@"; do
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 15; done
  mkdir -p $V/g_$B; rm -rf $T/shots/stage/4x_$B
  BEAT=$B SITE=$T PT_SPEED=4 VID=$V/g_$B OUT=$T/shots/stage/4x_$B timeout 900 /workspace/pwenv/bin/python3 flow_stage.py > $V/$B.log 2>&1
  mv $V/g_$B/*_1x.mp4 $V/${B}_4x.mp4 2>/dev/null; rm -rf $V/g_$B
done
echo DONE > $V/done_$1
