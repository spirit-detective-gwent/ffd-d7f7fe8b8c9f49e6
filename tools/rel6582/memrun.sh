#!/bin/bash
# rel-6582 memory: 2 WebKit iPhone-15 runs each: Tower (tw_mem), ch1, gym; before = gw-tower f50a3e2 (no crash fix), after = rel-6582 HEAD
cd /workspace/crash-fix/probe; O=/workspace/rel6582/mem; mkdir -p $O
mk(){ S=/workspace/rel6582/snap_$1; rm -rf $S; mkdir -p $S/silintro
 for e in /workspace/rel6582/wt/*; do b=$(basename $e); [ $b = index.html ] || [ $b = silintro ] || ln -s $e $S/$b; done
 for e in /workspace/rel6582/wt/silintro/*; do ln -s $e $S/silintro/; done; rm -f $S/silintro/intro.js
 git -C /workspace/rel6582/wt show $2:index.html > $S/index.html; git -C /workspace/rel6582/wt show $2:silintro/intro.js > $S/silintro/intro.js; }
mk gw f50a3e2; mk rel $1
wl(){ while [ $(awk '{print int($1)}' /proc/loadavg) -ge 6 ]; do sleep 20; done; }
for i in 1 2; do for t in gw rel; do S=/workspace/rel6582/snap_$t
  wl; (cd /workspace/rel6582/wt/tools/gwtower/test && SITE=$S OUT=$O/tw/tw_${t}_$i PT_SPEED=4 timeout 2400 /workspace/pwenv/bin/python3 tw_mem.py > $O/tw_${t}_$i.log 2>&1); echo "tw $t $i exit $?" >> $O/status
  for m in ch1 gym; do wl; SITE=$S MODE=$m NB=1 ENGINE=webkit OUT=$O/${m}_${t}_$i timeout 900 /workspace/pwenv/bin/python3 probe.py > $O/${m}_${t}_$i.log 2>&1; echo "$m $t $i exit $?" >> $O/status; done
done; done; echo ALLDONE >> $O/status
