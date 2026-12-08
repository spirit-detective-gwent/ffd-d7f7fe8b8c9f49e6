#!/bin/bash
# release-b full suites (harness 4x where the suite has a speed knob), one browser job at a time, waits while load > 6. usage: suites.sh <round>
R=${1:-1}; T=/workspace/release-b/wt; D=/workspace/release-b/logs/${PFX:-f}$R; mkdir -p $D; cd $T
export SITE=$T FFD=$T FFD_INDEX=$T/index.html PYTHONPATH=$T/tools/ch2stage/harness:$T/tools/sun1int
w(){ while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 15; done; }
st(){ echo "$(date +%H:%M:%S) $1" >> $D/status; }
w; st noold; timeout 900 /workspace/pwenv/bin/python3 tools/nurse/test_no_old_ryoaoi.py $T 52$((410+R)) > $D/noold_ryoaoi.log 2>&1; echo "exit $?" >> $D/noold_ryoaoi.log
w; st td3; PYTHONPATH=$PYTHONPATH:/workspace/pwenv/lib/python3.13/site-packages timeout 900 bash tools/takedown/test_td3_route.sh $T $D/td3 > $D/td3route.log 2>&1; echo "exit $?" >> $D/td3route.log
if grep -q 'ROUTE_SUITE FAIL' $D/td3route.log; then w; st td3_retry; PYTHONPATH=$PYTHONPATH:/workspace/pwenv/lib/python3.13/site-packages timeout 900 bash tools/takedown/test_td3_route.sh $T $D/td3r > $D/td3route_retry.log 2>&1; echo "exit $?" >> $D/td3route_retry.log; fi
w; st ofswap; OUT=$D/ofswap timeout 600 /workspace/release-b/tests/t_ofswap.py $T > $D/ofswap.log 2>&1; echo "exit $?" >> $D/ofswap.log
w; st noart; timeout 900 /workspace/pwenv/bin/python3 tools/yk/test_no_old_art.py $T 53$((410+R)) quick > $D/no_old_art.log 2>&1; echo "exit $?" >> $D/no_old_art.log
for m in live resume reload lose c2; do w; st mb_$m; PT_SPEED=4 timeout 900 /workspace/release-b/tests/t_mb.py $m $D/mb_$m > $D/mb_$m.log 2>&1; echo "exit $?" >> $D/mb_$m.log; done
w; st pt_fc; OUT=$D/pt_fc PT_SPEED=4 timeout 1500 /workspace/pwenv/bin/python3 tools/fourcorners/pt_fc.py > $D/pt_fc.log 2>&1; echo "exit $?" >> $D/pt_fc.log
w; st ch2ov; PORT=89$((41+R)) timeout 900 /workspace/pwenv/bin/python3 tools/ch2ov/test_ch2ov.py $T/index.html > $D/ch2ov.log 2>&1; echo "exit $?" >> $D/ch2ov.log
w; st flow2; OUT=$D/flow2 PT_SPEED=4 timeout 1500 /workspace/pwenv/bin/python3 tools/ch2arr/flow2.py > $D/flow2.log 2>&1; echo "exit $?" >> $D/flow2.log
w; st stuck; OUT=$D/stuck PT_SPEED=4 TAG=rb$R timeout 600 /workspace/pwenv/bin/python3 tools/ch2arr/test_stuck.py > $D/stuck.log 2>&1; echo "exit $?" >> $D/stuck.log
w; st kboy; timeout 900 /workspace/pwenv/bin/python3 tools/kboy/test_kboy.py $T $D/kboy > $D/kboy.log 2>&1; echo "exit $?" >> $D/kboy.log
w; st portrait; timeout 300 python3 tools/portraits/test_portrait_identity.py $T > $D/portrait.log 2>&1; echo "exit $?" >> $D/portrait.log
if [ "$R" = 1 ]; then for sp in fierce:ryo:flow strategic:ryo:spar balanced:aoi:spar; do IFS=: read pa ac mo <<< "$sp"; w; st mat_$pa; timeout 600 /workspace/pwenv/bin/python3 tools/matspar_rec.py $T $D/mat $pa $ac $mo > $D/mat_${pa}_${ac}_${mo}.log 2>&1; echo "exit $?" >> $D/mat_${pa}_${ac}_${mo}.log; done; fi
if [ "$R" = 1 ]; then for rt in 1 4; do w; st lot_perf_$rt; TAG=final SITE=$T timeout 900 /workspace/release-b/tests/lot_perf.py $rt > $D/lot_perf_$rt.log 2>&1; echo "exit $?" >> $D/lot_perf_$rt.log; done; fi
st DONE
