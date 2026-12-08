#!/bin/bash
# summ.sh <round>: one line per suite
D=/workspace/release-b/logs/${PFX:-f}$1
l(){ printf "%-10s %s\n" "$1" "$2"; }
l noold   "$(grep -E "^PASS|^FAILED" $D/noold_ryoaoi.log | head -1)"
l td3     "$(grep ROUTE_SUITE $D/td3route.log)"
l noart   "$(grep -E '^PASS|^FAIL' $D/no_old_art.log | head -1 | cut -c1-70)"
for m in live resume reload lose c2; do l mb_$m "$(grep RESULT $D/mb_$m.log)"; done
l pt_fc   "$(grep SUMMARY $D/pt_fc.log | cut -c10-35) $(grep -c 'CHECK FAIL' $D/pt_fc.log) fails; cons: $(grep 'console errors' $D/pt_fc.log | head -1 | cut -c10-60)"
l ch2ov   "$(grep RESULT $D/ch2ov.log | tail -n 1)"
l flow2   "errs: $(grep ' errs ' $D/flow2.log | tail -n 1 | cut -c10-40) $(tail -n 1 $D/flow2.log)"
l stuck   "$(grep -E 'CHECK (PASS|FAIL)' $D/stuck.log | tail -n 3 | cut -c10-70 | tr '\n' '|')"
l kboy    "$(grep -c '^PASS' $D/kboy.log) PASS / $(grep -c '^FAIL' $D/kboy.log) FAIL; $(tail -n 1 $D/kboy.log)"
l portrait "$(grep passed $D/portrait.log)"
[ -f $D/td3route_retry.log ] && l td3retry "$(grep ROUTE_SUITE $D/td3route_retry.log)"
[ -f $D/ofswap.log ] && l ofswap "$(grep -E 'RESULT|ERRS' $D/ofswap.log | tr '\n' ' ')"
for rt in 1 4; do [ -f $D/lot_perf_$rt.log ] && l lot_$rt "$(python3 -c "import json;R=json.load(open('/workspace/release-b/logs/lot_perf_final_$rt.0.json'));print(' | '.join('%s raf %.0f pic %.0f max %.0fms'%(k,v['raf_fps'],v['picture_upd_fps'],v['gap_max']) for k,v in R['win'].items()), 'cons', len(R['cons']))")"; done
