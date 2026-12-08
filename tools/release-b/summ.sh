#!/bin/bash
# summ.sh <round>: one line per suite; a blank/missing result prints "?? NO RESULT" instead of an empty cell (PFX=g for the final rounds)
D=/workspace/release-b/logs/${PFX:-f}$1
l(){ printf "%-10s %s\n" "$1" "${2:-?? NO RESULT}"; }
x(){ [ -f "$D/$1" ] && tail -n 1 "$D/$1" | grep -q '^exit 0' && echo ok || echo "EXIT-NONZERO/MISSING"; }
l noold   "$(grep -E "^PASS|^FAILED" $D/noold_ryoaoi.log 2>/dev/null | head -1) [$(x noold_ryoaoi.log)]"
l td3     "$(grep ROUTE_SUITE $D/td3route.log 2>/dev/null) $([ -f $D/td3route_retry.log ] && echo "| retry: $(grep ROUTE_SUITE $D/td3route_retry.log)")"
l noart   "$(grep -E '^PASS|^FAIL' $D/no_old_art.log 2>/dev/null | head -1 | cut -c1-60) [$(x no_old_art.log)]"
for m in live resume reload lose c2; do l mb_$m "$(grep RESULT $D/mb_$m.log 2>/dev/null | tail -n 1) [$(x mb_$m.log)]"; done
l pt_fc   "$(grep SUMMARY $D/pt_fc.log 2>/dev/null | head -1 | cut -c10-40) cons: $(grep 'console errors' $D/pt_fc.log 2>/dev/null | head -1 | cut -c10-60)"
l ch2ov   "$(grep RESULT $D/ch2ov.log 2>/dev/null | tail -n 1) [$(x ch2ov.log)]"
l flow2   "errs: $(grep ' errs ' $D/flow2.log 2>/dev/null | tail -n 1 | cut -c10-40) [$(x flow2.log)]"
l stuck   "$(grep -E 'CHECK (PASS|FAIL)' $D/stuck.log 2>/dev/null | grep -c PASS) pass / $(grep -E 'CHECK FAIL' $D/stuck.log 2>/dev/null | wc -l) fail; $(grep 'console errors' $D/stuck.log 2>/dev/null | cut -c10-40) [$(x stuck.log)]"
l kboy    "$(grep -E '[0-9]+/[0-9]+ passed' $D/kboy.log 2>/dev/null) [$(x kboy.log)]"
l portrait "$(grep passed $D/portrait.log 2>/dev/null) [$(x portrait.log)]"
l ofswap  "$(grep -E 'RESULT|ERRS' $D/ofswap.log 2>/dev/null | tr '\n' ' ')"
for rt in 1 4; do [ -f $D/lot_perf_$rt.log ] && l lot_$rt "$(python3 -c "import json;R=json.load(open('/workspace/release-b/logs/lot_perf_final_$rt.0.json'));print(' | '.join('%s raf %.0f pic %.0f max %.0fms'%(k,v['raf_fps'],v['picture_upd_fps'],v['gap_max']) for k,v in R['win'].items()), 'cons', len(R['cons']))")"; done
