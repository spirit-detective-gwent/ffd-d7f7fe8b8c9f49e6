#!/bin/bash
# sun1-bugfix full suite (adapted from tools/int6568/run_full2.sh): usage run_full.sh <tree> <logdir> <lane fwd|rev|list> [job names...]
# own log dir, free ports per job (PORT/BOND_PORT/NGP_PORT), load gate 6, heat jobs (perf_*) run separately by run_heat.sh. no push, no bump.
P=/workspace/pwenv/bin/python3; W=$(cd "$1" && pwd); L=$2; LANE=${3:-fwd}; shift 3; mkdir -p $L
LIVE=/workspace/fff-testenv/live
export FFD=$W FFD_INDEX=$W/index.html HP_SHOTS=$L/hp_shots SHOT_OUT=$L/nails_shots OUT=$L/herbcine_shots HZ_SHOTS=$L/ha_shots CREWPOSE_OUT=$L/crewpose KAMPO_OUT=$L/kampo SHOTDIR=$L/corner_shots REVIEW_DIR=$L/turf
mkdir -p $HP_SHOTS $SHOT_OUT $OUT $HZ_SHOTS $CREWPOSE_OUT $KAMPO_OUT $SHOTDIR $REVIEW_DIR
fp() { $P -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1])"; }
TIP=$(git -C $W rev-parse --short HEAD)
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi; mkdir "$L/$n.claim" 2>/dev/null || return 0
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 30; done
  export PORT=$(fp) BOND_PORT=$(fp) NGP_PORT=$(fp)
  echo "== $n start $(TZ=America/New_York date +%T)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc p=$(grep -c '^PASS' $L/$n.log) f=$(grep -c '^FAIL' $L/$n.log) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log
  if [ $rc -eq 0 ]; then touch $L/$n.ok; else echo $n >> $L/fail.list; fi; }
echo "LANE $LANE START $W $TIP $(TZ=America/New_York date)" >> $L/summary.log
j0() { cd $W; run perf_world $P tools/int6568/perf_int.py $LIVE $W $L/perf_world.json; }
j1() { cd $W; run perf_nurse $P tools/int6568/perf_nc_heat.py $LIVE $W $L/perf_nurse.json; }
j2() { cd $W; run perf_battle_${t}_$i env FFD_INDEX=$IX THR=4 DSF=3 PROF=1 $P /workspace/fff-testenv/ext/slowmo/sh.py perf $L/battle_${t}_$i; }
j3() { cd $W; run staffroom $P tools/staffroom/test_staffroom.py $W $L/shots_staffroom; }
j4() { cd $W; run slowmo $P tools/slowmo/test_slowmo.py $W 0 $L/shots_slowmo; }
j5() { cd $W; run nc bash -c "cd tools/nursecart && $P test_nc.py ../.. $(fp)"; }
j6() { cd $W; run nodroppop $P tools/nodroppop/test_nodroppop.py $W $(fp); }
j7() { cd $W; run nopinch $P tools/nopinch/test_nopinch.py $W $(fp); }
j8() { cd $W; run t_roles $P tools/enemyroles/t_roles.py $W/index.html $(fp) $L/shots_roles; }
j9() { cd $W; run comp_test env INDEX=$W/index.html node tools/bond/comp_test.js; }
j10() { cd $W; run verify_wired bash -c "cd /workspace/fff-testenv/ext/v6560-review/portraits && $P verify_wired.py $W"; }
j11() { cd $W; run portraits $P tools/portraits/test_portrait_identity.py $W; }
j12() { cd $W; run enemyid $P tools/enemyid/test_enemyid.py $L/shots_enemyid; }
j13() { cd $W; run ch_smoke $P tools/yk/ch_smoke.py $W $(fp); }
j14() { cd $W; run hh_test $P tools/hh/hh_test.py $W $L/shots_hh_shots; }
j15() { cd $W; run hhch2 $P tools/hhch2/test_hhch2.py $L/shots_hhch2_shots; }
j16() { cd $W; run test_shonen $P tools/s2/test_shonen.py $W/index.html; }
j17() { cd $W; run s2 $P tools/s2/s2_test.py index.html; }
j18() { cd $W; run ngp env NGP_PORT=$(fp) $P tools/ngp/ngp_test.py $W/index.html; }
j19() { cd $W; run turfevents env SKIP_PERF=1 $P tools/test_turfevents/test_turfevents.py $W/index.html; }
j20() { cd $W; run hpcurve $P tools/hpcurve/test_hpcurve.py; }
j21() { cd $W; run stealth $P tools/stealth/test_stealth.py; }
j22() { cd $W; run crewpose $P tools/crewpose/test_crewpose.py; }
j23() { cd $W; run test_cab $P tools/nursecab/test_cab.py $W $(fp); }
j24() { cd $W; run hotelambush $P tools/hotelambush/test_hotelambush.py; }
j25() { cd $W; run markers python3 $W/tools/markers/check_markers.py $W/index.html; } # rewritten in sun2 (tools/markers)
j26() { cd $W; run runup $P tools/runup/test_runup.py $W $(fp); }
j27() { cd $W; run goukimap $P tools/goukimap/test_map.py $W $(fp); }
j28() { cd $W; run floorwalk $P tools/floorwalk/test_floorwalk.py $W $(fp); }
j29() { cd $W; run healcircle $P tools/healcircle/test_healcircle.py $W; }
j30() { cd $W; run eat_test node tools/eatgame/eat_test.js $W/index.html; }
j31() { cd $W; run shonen_sim node tools/s2/test_shonen_sim.js 30; }
j32() { cd $W; run prices $P tools/prices/test_prices.py $W $(fp); }
j33() { cd $W; run ofuda $P tools/ofuda/test_ofuda.py $W $(fp); }
j34() { cd $W; run ngpgouki $P tools/ngpgouki/ngpgouki_test.py $W/index.html; }
j35() { cd $W; run goukicine $P tools/goukicine/test_goukicine.py $W $(fp); }
j36() { cd $W; run lockeramb $P tools/lockeramb/test_lockeramb.py $W $(fp); }
j37() { cd $W; run baseexp $P tools/baseexp/test_baseexp.py $W $(fp); }
j38() { cd $W; run supply $P tools/craft/test_supply.py $W $(fp); }
j39() { cd $W; run herbcine $P tools/herbcine/test_herbcine.py $W/index.html; }
j40() { cd $W; run na_t11 $P tools/corners/t11_gymexit.py; }
j41() { cd $W; run na_t12 $P tools/corners/t12_handshake.py; }
j42() { cd $W; run na_t13 $P tools/corners/t13_clash.py; }
j43() { cd $W; run hotelpull $P tools/hotelpull/test_hotelpull.py; }
j44() { cd $W; run udon $P tools/udonborder/test_udon.py $W/index.html; }
j45() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t1 $P t1.py; }
j46() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t3_west $P t3.py west; }
j47() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t3_cold $P t3.py cold; }
j48() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t3_paint $P t3.py paint; }
j49() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t3_door $P t3.py door; }
j50() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t3_waga $P t3.py waga; }
j51() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t2 $P t2.py; }
j52() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t4 $P t4.py; }
j53() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t6 $P t6.py; }
j54() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t7 $P t7.py; }
j55() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t8 $P t8.py; }
j56() { cd /workspace/fff-testenv/ext/rc6565/h/corners; run c_t9 $P t9.py; }
j57() { cd $W; run bond $P tools/bond/bond_test.py; }
j58() { cd $W; run no_old_art $P tools/yk/test_no_old_art.py $W $(fp) q; }
j59() { cd $W; run amb_check $P /workspace/fff-testenv/ext/ambsafe/p2/amb_check.py $W $(fp); }
j60() { cd $W; run c2intro_e2e $P /workspace/fff-testenv/ext/c2intro/e2e.py $W $(fp); }
j61() { cd $W; run ground env PORT=$(fp) $P tools/ground/test_ground.py $W/index.html; }
j62() { cd $W; run healstyle $P tools/healstyle/test_healstyle.py $W; }
j63() { cd $W; run ch2ov env PORT=$(fp) $P tools/ch2ov/test_ch2ov.py $W/index.html; }
j64() { cd $W; run nurse $P tools/nurse/test_name.py $W $(fp); }
j65() { cd $W; run dbltap $P tools/dbltap/test_leave.py $W $(fp); }
j66() { cd $W; run escint $P tools/escint/test_escape_lock.py $W $(fp); }
j67() { cd $W; run mizcam $P tools/mizcam/test_cam.py $W $(fp); }
j68() { cd $W; run gangcam $P tools/gangcam/test_cam.py $W $(fp); }
j69() { cd $W; run t_gc env PORT=$(fp) bash -c "cd /workspace/fff-testenv/ext/v6564-jin && $P t_gc.py"; }
j70() { cd $W; run t_tea env PORT=$(fp) bash -c "cd /workspace/fff-testenv/ext/v6564-jin && $P t_tea.py"; }
j71() { cd $W; run t_kara env PORT=$(fp) bash -c "cd /workspace/fff-testenv/ext/v6564-jin && $P t_kara.py"; }
j72() { cd $W; run t_hotel env PORT=$(fp) bash -c "cd /workspace/fff-testenv/ext/v6564-jin && $P t_hotel.py"; }
j73() { cd $W; run t_club env PORT=$(fp) bash -c "cd /workspace/fff-testenv/ext/v6564-jin && $P t_club.py"; }
j74() { cd $W; run rcfix $P tools/rcfix/test_rcfix.py; }
j75() { cd $W; run v67 $P tools/v67fix/test_v67.py; }
j76() { cd $W; run hfaoi $P tools/hfaoi/test_hfaoi.py $W $(fp); }
j77() { cd $W; run audit bash -c "cd /workspace/live-audit && FFD=$W $P audit.py ${ATAG:-sun1bug}"; }
j78() { cd $W; run sb_first $P $W/tools/syncbreak/t_sb.py $W/index.html $(fp) first bully2 $L/shots_sb_first.png; }
j79() { cd $W; run challengers $P tools/challengers/test_challengers.py; }
j80() { cd $W; run rewind $P tools/tourney/test_rewind.py; }
j81() { cd $W; run cardsets $P tools/cardsets/test_cardsets.py; }
j82() { cd $W; run kampogoons $P tools/kampogoons/test_kampogoons.py; }
j83() { cd $W; run oldwoman $P tools/oldwoman/test_oldwoman.py; }
j84() { cd $W; run laundry $P tools/laundry/test_laundry.py; }
j85() { cd $W; run hotelroom $P tools/hotelroom/test_hotelroom.py; }
j86() { cd $W; run saeki $P tools/saeki/test_saeki.py $L/shots_saeki; }
j87() { cd $W; run outline $P tools/outline/test_outline.py $W $L/shots_outline; }
j88() { cd $W; run hhplace $P tools/hh/test_hhplace.py; }
j89() { cd $W; run cheats $P tools/cheats/cheats_test.py; }
j90() { cd $W; run herbgrow $P tools/herbgrow/test_herbgrow.py $W $(fp); }
j91() { cd $W; run ln_door $P tools/laundry/test_ln_door.py $W $L/shots_ln_door; }
j92() { cd $W; run kaneda_won $P tools/kanedako/test_kaneda_won.py $W $L/shots_kaneda; }
j93() { cd $W; run f1b_visual $P tools/int6568/walk_f1b_visual.py $W $L/shots_f1b_visual; }
j94() { cd $W; run f1b_logic $P tools/int6568/walk_f1b_logic.py $W $L/shots_f1b_logic; }
N=95
SKIP=" j0 j1 j2 "
if [ "$LANE" = list ]; then for n in "$@"; do f=$(grep -o "^j[0-9]*() { cd [^;]*; run $n " $0 | cut -d'(' -f1); [ -n "$f" ] && $f; done
elif [ "$LANE" = fwd ]; then for i in $(seq 0 $((N-1))); do case "$SKIP" in *" j$i "*) continue;; esac; j$i; done
else for i in $(seq $((N-1)) -1 0); do case "$SKIP" in *" j$i "*) continue;; esac; j$i; done; fi
echo "LANE $LANE DONE $(TZ=America/New_York date +%T) fail=$(wc -l < $L/fail.list 2>/dev/null || echo 0)" >> $L/summary.log
