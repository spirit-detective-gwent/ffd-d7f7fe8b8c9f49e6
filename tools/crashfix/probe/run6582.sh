#!/bin/bash
# 3 WebKit iPhone-15 runs each of ch1, gym, jr_mem on base (d7ca008) and fix (crash-fix-6582) snapshots -> probe/m6582
cd /workspace/crash-fix/probe; O=/workspace/crash-fix/probe/m6582; mkdir -p $O
mk(){ S=/workspace/crash-fix/snap_$1; rm -rf $S; mkdir -p $S/silintro
 for e in /workspace/crash-fix/wt/*; do b=$(basename $e); [ $b = index.html ] || [ $b = silintro ] || ln -s $e $S/$b; done
 for e in /workspace/crash-fix/wt/silintro/*; do ln -s $e $S/silintro/; done; rm -f $S/silintro/intro.js
 git -C /workspace/crash-fix/wt show $2:index.html > $S/index.html; git -C /workspace/crash-fix/wt show $2:silintro/intro.js > $S/silintro/intro.js; }
mk b6581 d7ca008; mk f6582 $1
wl(){ while [ $(awk '{print int($1)}' /proc/loadavg) -ge 6 ]; do sleep 20; done; }
for i in 1 2 3; do for t in b6581 f6582; do S=/workspace/crash-fix/snap_$t
  for m in ch1 gym; do wl; SITE=$S MODE=$m NB=1 ENGINE=webkit OUT=$O/${m}_${t}_$i timeout 900 /workspace/pwenv/bin/python3 probe.py > $O/${m}_${t}_$i.log 2>&1; echo "$m $t $i exit $?" >> $O/status; done
  wl; (cd /workspace/crash-fix/wt/tools/jinroute/test && SITE=$S OUT=$O/jr/jr_${t}_$i PT_SPEED=4 timeout 1800 /workspace/pwenv/bin/python3 jr_mem.py > $O/jr_${t}_$i.log 2>&1); echo "jr $t $i exit $?" >> $O/status
done; done; echo ALLDONE >> $O/status
