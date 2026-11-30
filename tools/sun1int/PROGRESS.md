# sun1-int (GGD-172) live log. The merge/sync notes are the "# sun1-int PROGRESS" section at the TOP of the root PROGRESS.md
# (everything below that section in the root file is the merged branches' own logs).
Running (04:12 ET): run_full fwd 2723816, rev 2723956, fwd2 2784711 -> logs/int; playthrough 2784680 -> shots/int/playthrough;
run_heat_int.sh 2785062 (waits for lanes + run_heat2.sh + load<3) -> logs/int_heat. Gallery: tools/sun1int/gallery.py /workspace/sun1/review_final (last step).
- 05:32 ET: 76/92 lane jobs ok. Rerun queue (serial, quiet box, after lanes): nopinch (load), turfevents (nav timeout), lockeramb A10, c_t3_cold + baseexp (Target crashed:
  box memory spike when I ran 5 ngpgouki copies in parallel; don't), ngpgouki (fresh: a roaming "Hothead" fight in the gym arena swallowed the finale, 2/2 on int; ngp mode passes; bugfix 23/23).
  Known: rcfix 28/31 (same 3 as bugfix), t_hotel (stale harness), markers VERSION check expects v6.5.68 (bump), hotelambush rc=124 at the 40 min cap with 127/0, hhicon 13.
  healstyle 41/41 on int (confirmed). Final playthrough 26/26 -> /workspace/sun1/shots/int/playthrough (mb_art flag = normal scene still running, false positive).
