#!/bin/bash
# detached: records the four review videos one after another
cd /workspace/v6568/slowmo
OUT=/workspace/v6568/review_slowmo; mkdir -p $OUT /workspace/v6568/slowmo_vid
for sc in small huge endA endB; do
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 20; done
  rm -f /workspace/v6568/slowmo_vid/*.webm
  VID=/workspace/v6568/slowmo_vid timeout 300 /workspace/pwenv/bin/python3 tools/slowmo/sh.py $sc $OUT > /workspace/v6568/slowmo_vid/$sc.log 2>&1
  echo "$sc done $?" >> /workspace/v6568/slowmo_vid/status.txt
done
echo ALLDONE >> /workspace/v6568/slowmo_vid/status.txt
