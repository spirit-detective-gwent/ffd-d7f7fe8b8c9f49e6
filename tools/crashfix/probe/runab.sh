#!/bin/bash
# 3 WebKit iPhone-15 runs each, before (d70877f = /workspace/nm-arc-int/wt) / after (/workspace/crash-fix/wt), ch1 + gym
cd /workspace/crash-fix/probe; O=/workspace/crash-fix/probe/final; mkdir -p $O
wl(){ while [ $(awk '{print int($1)}' /proc/loadavg) -ge 6 ]; do sleep 20; done; }
for i in 1 2 3; do for tree in before after; do
  [ $tree = before ] && S=/workspace/nm-arc-int/wt || S=/workspace/crash-fix/wt
  for m in ch1 gym; do wl; SITE=$S MODE=$m NB=1 ENGINE=webkit OUT=$O/${m}_${tree}_$i timeout 900 /workspace/pwenv/bin/python3 probe.py > $O/${m}_${tree}_$i.log 2>&1; echo "$m $tree $i exit $?" >> $O/status; done
done; done
echo ALLDONE >> $O/status
