#!/bin/bash
# usage: runlev.sh TAG COMMIT  -> snapshot tree of COMMIT (symlinked assets), 3 WebKit iPhone-15 runs each of ch1 + gym into probe/lev/
TAG=$1; C=$2; cd /workspace/crash-fix/probe; O=/workspace/crash-fix/probe/lev; mkdir -p $O
S=/workspace/crash-fix/snap_$TAG; rm -rf $S; mkdir -p $S
for e in /workspace/crash-fix/wt/*; do b=$(basename $e); [ $b = index.html ] || [ $b = silintro ] || ln -s $e $S/$b; done
mkdir -p $S/silintro; for e in /workspace/crash-fix/wt/silintro/*; do ln -s $e $S/silintro/; done; rm -f $S/silintro/intro.js
git -C /workspace/crash-fix/wt show $C:index.html > $S/index.html; git -C /workspace/crash-fix/wt show $C:silintro/intro.js > $S/silintro/intro.js
wl(){ while [ $(awk '{print int($1)}' /proc/loadavg) -ge 6 ]; do sleep 20; done; }
for i in 1 2 3; do for m in ch1 gym; do wl; SITE=$S MODE=$m NB=1 ENGINE=webkit OUT=$O/${m}_${TAG}_$i timeout 900 /workspace/pwenv/bin/python3 probe.py > $O/${m}_${TAG}_$i.log 2>&1; echo "$m $TAG $i exit $?" >> $O/status; done; done
echo "DONE $TAG" >> $O/status
