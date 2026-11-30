#!/bin/bash
# v6568-int phase 3: heat tests first (quiet box), then feature suites, then the full v6567 regression list. resumable (.ok files). no push, no bump.
P=/workspace/pwenv/bin/python3; W=/workspace/fff-testenv/out/v6568/int; LIVE=/workspace/fff-testenv/live; L=/workspace/fff-testenv/out/v6568/int_logs/full; mkdir -p $L
export FFD=$W FFD_INDEX=$W/index.html BOND_PORT=56868 HP_SHOTS=$L/hp_shots SHOT_OUT=$L/nails_shots OUT=$L/herbcine_shots HZ_SHOTS=$L/ha_shots
mkdir -p $HP_SHOTS $SHOT_OUT $OUT $HZ_SHOTS
fp() { $P -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1])"; }
TIP=$(git -C $W rev-parse --short HEAD)
run() { n=$1; shift; if [ -f "$L/$n.ok" ]; then return 0; fi
  while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 30; done
  echo "== $n start $(TZ=America/New_York date +%T)" >> $L/summary.log
  timeout 2400 "$@" > $L/$n.log 2>&1; rc=$?
  echo "$n rc=$rc p=$(grep -c '^PASS' $L/$n.log) f=$(grep -c '^FAIL' $L/$n.log) :: $(grep -v '^\s*$' $L/$n.log | tail -1 | cut -c1-200)" >> $L/summary.log
  if [ $rc -eq 0 ]; then touch $L/$n.ok; else echo $n >> $L/fail.list; fi; }
echo "FULL START $TIP $(TZ=America/New_York date)" >> $L/summary.log
cd $W
# --- heat (4x, DPR 3, interleaved vs live 5a2a5ab) ---
run perf_world $P tools/int6568/perf_int.py $LIVE $W $L/perf_world.json
run perf_nurse $P tools/int6568/perf_nc_heat.py $LIVE $W $L/perf_nurse.json
for i in 1 2; do for t in live int; do
  if [ $t = live ]; then IX=$LIVE/index.html; else IX=$W/index.html; fi
  run perf_battle_${t}_$i env FFD_INDEX=$IX THR=4 DSF=3 PROF=1 $P /workspace/fff-testenv/ext/slowmo/sh.py perf $L/battle_${t}_$i
done; done
# --- new-feature suites ---
run staffroom $P tools/staffroom/test_staffroom.py $W $L/shots_staffroom
run slowmo $P tools/slowmo/test_slowmo.py $W 0 $L/shots_slowmo
run nc bash -c "cd tools/nursecart && $P test_nc.py ../.. $(fp)"
run nodroppop $P tools/nodroppop/test_nodroppop.py $W $(fp)
run nopinch $P tools/nopinch/test_nopinch.py $W $(fp)
run t_roles $P tools/enemyroles/t_roles.py $W/index.html $(fp) $L/shots_roles
run comp_test env INDEX=$W/index.html node tools/bond/comp_test.js
# --- Phase A: named / new ---
run verify_wired bash -c "cd /workspace/fff-testenv/ext/v6560-review/portraits && $P verify_wired.py $W"
run portraits $P tools/portraits/test_portrait_identity.py $W
run enemyid $P tools/enemyid/test_enemyid.py $L/shots_enemyid
run ch_smoke $P tools/yk/ch_smoke.py $W $(fp)
run hh_test $P tools/hh/hh_test.py $W $L/shots_hh_shots
run hhch2 $P tools/hhch2/test_hhch2.py $L/shots_hhch2_shots
run test_shonen $P tools/s2/test_shonen.py $W/index.html
run s2 $P tools/s2/s2_test.py index.html
run ngp env NGP_PORT=$(fp) $P tools/ngp/ngp_test.py $W/index.html
run turfevents $P tools/test_turfevents/test_turfevents.py $W/index.html
run hpcurve $P tools/hpcurve/test_hpcurve.py
run stealth $P tools/stealth/test_stealth.py
run crewpose $P tools/crewpose/test_crewpose.py
run test_cab $P tools/nursecab/test_cab.py $W $(fp)
run hotelambush $P tools/hotelambush/test_hotelambush.py

# --- Phase B: rest of rc lane (skip already run) ---
run markers python3 $L/shots_check_markers.py
run runup $P tools/runup/test_runup.py $W $(fp)
run goukimap $P tools/goukimap/test_map.py $W $(fp)
run floorwalk $P tools/floorwalk/test_floorwalk.py $W $(fp)
run healcircle $P tools/healcircle/test_healcircle.py $W
run eat_test node tools/eatgame/eat_test.js $W/index.html
run shonen_sim node tools/s2/test_shonen_sim.js 30
run prices $P tools/prices/test_prices.py $W $(fp)
run ofuda $P tools/ofuda/test_ofuda.py $W $(fp)
run ngpgouki $P tools/ngpgouki/ngpgouki_test.py $W/index.html
run goukicine $P tools/goukicine/test_goukicine.py $W $(fp)
run lockeramb $P tools/lockeramb/test_lockeramb.py $W $(fp)
run baseexp $P tools/baseexp/test_baseexp.py $W $(fp)
run supply $P tools/craft/test_supply.py $W $(fp)
run herbcine $P tools/herbcine/test_herbcine.py $W/index.html
run na_t11 $P tools/corners/t11_gymexit.py
run na_t12 $P tools/corners/t12_handshake.py
run na_t13 $P tools/corners/t13_clash.py
run hotelpull $P tools/hotelpull/test_hotelpull.py
run udon $P tools/udonborder/test_udon.py $W/index.html
cd /workspace/fff-testenv/ext/rc6565/h/corners
run c_t1 $P t1.py
for s in west cold paint door waga; do run c_t3_$s $P t3.py $s; done
for f in t2 t4 t6 t7 t8 t9; do run c_$f $P $f.py; done
cd $W
run bond $P tools/bond/bond_test.py
run no_old_art $P tools/yk/test_no_old_art.py $W $(fp) q
run amb_check $P /workspace/fff-testenv/ext/ambsafe/p2/amb_check.py $W $(fp)
run c2intro_e2e $P /workspace/fff-testenv/ext/c2intro/e2e.py $W $(fp)
run ground env PORT=$(fp) $P tools/ground/test_ground.py $W/index.html
run healstyle $P tools/healstyle/test_healstyle.py $W
run ch2ov env PORT=$(fp) $P tools/ch2ov/test_ch2ov.py $W/index.html
run nurse $P tools/nurse/test_name.py $W $(fp)
run dbltap $P tools/dbltap/test_leave.py $W $(fp)
run escint $P tools/escint/test_escape_lock.py $W $(fp)
run mizcam $P tools/mizcam/test_cam.py $W $(fp)
run gangcam $P tools/gangcam/test_cam.py $W $(fp)
run t_gc env PORT=$(fp) bash -c "cd /workspace/fff-testenv/ext/v6564-jin && $P t_gc.py"
run t_tea env PORT=$(fp) bash -c "cd /workspace/fff-testenv/ext/v6564-jin && $P t_tea.py"
run t_kara env PORT=$(fp) bash -c "cd /workspace/fff-testenv/ext/v6564-jin && $P t_kara.py"
run t_hotel env PORT=$(fp) bash -c "cd /workspace/fff-testenv/ext/v6564-jin && $P t_hotel.py"
run t_club env PORT=$(fp) bash -c "cd /workspace/fff-testenv/ext/v6564-jin && $P t_club.py"
run rcfix $P tools/rcfix/test_rcfix.py
run v67 $P tools/v67fix/test_v67.py
run hfaoi $P tools/hfaoi/test_hfaoi.py $W $(fp)
run audit bash -c "cd /workspace/live-audit && FFD=$W $P audit.py int6568"
run sb_first $P $W/tools/syncbreak/t_sb.py $W/index.html $(fp) first bully2 $L/shots_sb_first.png

# --- Phase C: other merged-feature tests ---
cd $W
run challengers $P tools/challengers/test_challengers.py
run rewind $P tools/tourney/test_rewind.py
run cardsets $P tools/cardsets/test_cardsets.py
run kampogoons $P tools/kampogoons/test_kampogoons.py
run oldwoman $P tools/oldwoman/test_oldwoman.py
run laundry $P tools/laundry/test_laundry.py
run hotelroom $P tools/hotelroom/test_hotelroom.py
run saeki $P tools/saeki/test_saeki.py $L/shots_saeki
run outline $P tools/outline/test_outline.py $W $L/shots_outline

# --- Phase D: follow-ups discovered mid-run ---
cd $W
run hhplace $P tools/hh/test_hhplace.py
run cheats $P tools/cheats/cheats_test.py

echo "FULL SUITE DONE $(TZ=America/New_York date +%T) fail=$(wc -l < $L/fail.list 2>/dev/null || echo 0)" >> $L/summary.log
