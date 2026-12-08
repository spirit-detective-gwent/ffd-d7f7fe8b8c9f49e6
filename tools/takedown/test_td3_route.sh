#!/bin/bash
# Alley Cat routing guard (Erik t1774u): before the grant a tap from behind is the regular back ambush (no td3);
# after it, every arrival (left/right/up/down) on an unaware plain enemy plays the v3 takedown (td3), never an old pose.
# usage: test_td3_route.sh [tree] [outdir]
T=${1:-/workspace/ch1-redraw/wt}; O=${2:-/tmp/td3route}; mkdir -p $O; H=$(dirname "$0"); fail=0
CF=/tmp/td3route_fail.$$; echo 0 > $CF
run() { local l=$O/$(echo "$*" | tr ' ' _).log; timeout 240 python3 $H/ingame.py $T $O "$@" > $l 2>&1; r=$(grep -E '^ROUTE' $l); e=$(grep -E '^ERR' $l | awk '{print $2}')
  echo "$* -> $r err=$e"; [[ $r == *OK* ]] || echo 1 > $CF; }
run ryo bully1 ko left 0 0 & run aoi bully1 ko up 0 0 & run ryo bully1 ko right 0 1 & run aoi bully1 ko down 0 1 & wait
run ryo bully1 ko up 0 1 & run aoi bully1 fight left 1 1 & wait
fail=$(cat $CF); echo "ROUTE_SUITE $([ $fail = 0 ] && echo PASS || echo FAIL)"; exit $fail
