# sun1-int (GGD-172) live log. The merge/sync notes are the "# sun1-int PROGRESS" section at the TOP of the root PROGRESS.md
# (everything below that section in the root file is the merged branches' own logs).
Running (04:12 ET): run_full fwd 2723816, rev 2723956, fwd2 2784711 -> logs/int; playthrough 2784680 -> shots/int/playthrough;
run_heat_int.sh 2785062 (waits for lanes + run_heat2.sh + load<3) -> logs/int_heat. Gallery: tools/sun1int/gallery.py /workspace/sun1/review_final (last step).
- 05:32 ET: 76/92 lane jobs ok. Rerun queue (serial, quiet box, after lanes): nopinch (load), turfevents (nav timeout), lockeramb A10, c_t3_cold + baseexp (Target crashed:
  box memory spike when I ran 5 ngpgouki copies in parallel; don't), ngpgouki (fresh: a roaming "Hothead" fight in the gym arena swallowed the finale, 2/2 on int; ngp mode passes; bugfix 23/23).
  Known: rcfix 28/31 (same 3 as bugfix), t_hotel (stale harness), markers VERSION check expects v6.5.68 (bump), hotelambush rc=124 at the 40 min cap with 127/0, hhicon 13.
  healstyle 41/41 on int (confirmed). Final playthrough 26/26 -> /workspace/sun1/shots/int/playthrough (mb_art flag = normal scene still running, false positive).
- 06:10 ET: ngpgouki int rerun at load ~2 = 23/23 (/tmp/ngpg_int2.log), but it overlapped the first minutes of run_heat_int perf_world.
  perf_world + perf_nurse ran on e522d51 code (no finHold); perf_world probably skewed by that ngpgouki run (school_walk +5.5, annex_office +8.9) -> rerun perf_world later on a quiet box.
  06:13 ET: paused run_heat_int.sh between jobs (kill -STOP 2785062, after perf_nurse) so my serial ngpgouki/staffroom/faculty_added tests don't skew heat. Resume with kill -CONT 2785062.
  06:20 ET: WIP 78b2105 = finHold() in index.html (dgFrame `can` false during gymBoss/gkCine/gkLock and in the Neon Game Center rooms). ngpgouki with it: 20/23 (ngp mode, Gym Bruiser battle on screen) -> fix alone is not it.
  Diagnosis so far: the stuck fight is NOT in __ctxs (they reset at finale start) -> it starts before finale(), during lib.to_arena (foyer roamer touch-fight while the harness
  taps/teleports), then lib.finale force-calls gymBoss() on top of the live battle. Probing that now (lib.to_arena prints 'sun1-int probe').
- 07:30 ET ngpgouki VERDICT: harness/load flake, not a merge regression. Evidence: GYMG.arena.foes = [] (the Main Court has no roamers);
  the stray battle is a gym roamer (bully1 "Hothead" / bully2 "Gym Bruiser" via heavyLabel ctx.dg==='gym'), i.e. a foyer roamer reaching Ryo while
  lib.to_arena teleports + taps, then lib.finale force-calls gymBoss() (W.gymBossBusy=0, W.cool=0) on top of it. No merged branch touches gym/foyer/
  roamer AI (diff a9f63ee..each tip for AW/CHASE/alertOn/seeK/gymPop/gymEnter/GYMG: only faculty's staff-room-only alertOn bark wrapper).
  Fails only under load / two pages at once: lane (load 6-24) fail, 1 rerun fail, faculty-tip fail at load; int at load ~2: 23/23 x6
  (ngpg_int2, fix2, loop 1-3, final loop 1-2). The stuck battle never showed in the test's __ctxs, so the exact start path is unproven.
  Kept the guards (harmless, active only while gymBossBusy/gkCine/gkLock, or in the already-safe Neon Game Center rooms):
  finHold() -> dgFrame `can` false; fight() refuses dg roamer fights during Gouki's finale (restores the hidden pack sprites, ev world:fin:hold).
  tools/sun1int/test_finhold.py 5/5 on int (live: no finHold -> errors at check 2). Final code a19f805: ngpgouki 23/23 twice.
- final code a19f805: test_staffroom 81/81, test_faculty_added 18/18, ngpgouki 23/23 x2 (/tmp/ngpL_int_{1,2}.log). Resuming run_heat_int (kill -CONT) on a19f805; perf_world + perf_nurse were on e522d51 -> perf_world rerun on final code after the runner ends.
- 08:20 ET heat pass 1 (run_heat_int.sh; perf_world+perf_nurse on e522d51, the rest on a19f805): perf_faculty staff room +6.7, staffwalk ~+6 over live -> pass 3 checks int vs the faculty tip.
  Battle pairs int_2 (7.4 s stall) / int_3 (33.7 fps) look like outliers while the /workspace cleanup job ran -> pass 2 reruns them + perf_world on a19f805.
  /workspace/v6568 deleted (cleanup): pass 2 uses /workspace/sun1/okrun/sh.py. Runners: run_heat_int2.sh -> logs/int_heat2, run_heat_int3.sh -> logs/int_heat3.
- 08:30 ET gallery built (nice 19 during perf_kb_arc): /workspace/sun1/review_final, 347 images in 8 feature folders, INDEX.md, 25 contact sheets (SHEETS.txt).
- 08:33 ET heat pass 2 done (a19f805 code): perf_world school_walk +0.7, oncall +0.2, annex_hall -11.5, annex_office (int sr_staff vs live sr_office) +7.7 at 49 fps
  (pass 1 also +8.9 / 49 fps: consistent); cafe -1.5. Battles are bimodal on BOTH builds (~56 fps/40 heat or ~32 fps/60 heat, per-run battle content):
  fast runs int 56.5-57.1 fps / 39.3-42.5 heat vs live 55.5-56.7 / 39.6-41.9; slow runs int 33.7-34.9 / 59.7-61.0 vs live 31.1 / 60.5. Pass 1 int_2 (7.4 s stall) = cleanup-job outlier.
  perf_kb_arc (pass 1, a19f805): kb_again +27.2 (int 98.5 both runs) -> pass 4 compares with the kboy tip.
- 09:12 ET heat pass 3 (a19f805 code, 3 runs): perf_faculty int vs live: staffwalk -7.9, staff -2.0, ent -0.2, print -1.6, prin +1.3 (all ~60 fps)
  -> pass-1 staff +6.7 was noise. Faculty tip vs live: staffwalk -1.2, staff +2.8, ent +1.5, print -0.4, prin +1.0.
  Pass 4 (kboy tip in the "live" column vs int): kb_again tip 98.1 vs int 98.8 heat -> the Again spike is the kboy design (console stays on,
  straight to VS: the 2.5 s window holds the VS intro, live's window holds a reboot), not a merge effect; one int run 13.7 fps at load 4.8 (outlier).
  Open: perf_world annex_office (int sr_staff walk to [573,560]) 49 fps / +7.7 in both passes -> pass 5 runs perf_world on the faculty tip (logs/int_heat5).
  Gallery: gallery.py now has 09_kbsnd / 10_hitko slots (shots/kbsnd, shots/hitko; placeholder line until merged) -> rebuild after pass 5.
- 09:30 ET pass 5: perf_world on the sun1-faculty TIP vs live: annex_office 49.3 fps / +6.1 (int: 49.2 / +7.7) -> the Staff Room walk cost is sun1-faculty's own, not a merge effect (design/perf question for Erik). Others: school +0.1, oncall +1.0, hall -16.3, cafe -1.6.
- 09:40 ET gallery rebuilt: /workspace/sun1/review_final (347 images, 8 features + empty 09_kbsnd / 10_hitko slots, 25 sheets). After those merge:
  GALLERY_ADD=kbsnd,hitko tools/sun1int/gallery.py /workspace/sun1/review_final (takes shots/kbsnd, shots/hitko, skips _tmp).
  Rerun queue (serial, logs/int_rerun, code a19f805+tools): nopinch 16/16, turfevents 17/17 (SKIP_PERF), lockeramb 29/29, c_t3_cold rc=0 (same 404 console list as bugfix), baseexp running.
  (list mode skips names after c_t3_cold: its job cd's away and $0 is relative; ran baseexp alone.)
- 09:46 ET status: heat/fps (passes 1-5) and gallery DONE and reported; rerun queue: all done except baseexp (running, logs/int_rerun). Not yet: playthrough rerun on the finHold code (optional).
- 09:55 ET baseexp 79/80 (K8 known). Merged sun1-hitko f31bfe9 -> 9d13362 (no conflicts; slowmo inject byte-identical). hitko suite running -> logs/int_hitko. Perf fixes in worktree /workspace/sun1/perf (branch sun1-perf).
- 10:20 ET perf work (sun1-perf):
  3a Staff Room: perf_world's annex_office is not a room-draw cost. In int the walk to [573,560] (a spot picked for live's old office layout) passes a
     Staff Room foe's sight line: alert -> chase -> touch-fight, so ~2/3 of the 6 s sample is a battle start (inb True at the end; live: no notice, no battle).
     Faculty added no filters/shadows/animations there (one 0.7 s flyer keyframe). perf_int now records 'battle' per scene + PERF_PEACE=1 (W.cool=999) for a fair walk.
  3b Kitsune BOY Again: the 98% window is the VS intro (live's first-open intro is also 98.6 heat, 41-44 fps; Again just reaches it 1.6 s sooner).
     Root cost: during the intro hh draw() painted the full arena frame (G.draw) and then the intro's opaque background over it every frame.
     Fix: skip the hidden G.draw in intro (tools/hh/hh.js; pixel-identical on noise, test_introskip 2/2; 120-frame draw 2862 -> 1761 ms at 4x).
     Tried + reverted: caching the intro's static text layers (max 1/255 differences on 53 channel values; no fps gain).
  kbsnd 4855a54: trial merge onto 9d13362 clean, splice.py + hh/inject byte-identical. Merges into int once the hitko suite run ends.
- 10:25 ET hitko suite on 9d13362 (int + hitko): hitko 17/17, slowmo 109/109, cheats 94/0, hh 125/125, challengers 30/30, healstyle 41/41, finhold 5/5.
  Banner fix (sun1-perf ec184d3): live shows FIGHT! under YOU WIN! on an early end too (shots/int/banner/kb_early_end_live_vs_fix.png); hh end() now calls G.hush()
  (drops a ROUND / FIGHT! call-out only; K.O. untouched). test_kbbanner 2/2.
  Merges: 28219be = sun1-kbsnd 4855a54 (clean), a1f5df2 = sun1-perf ec184d3 (clean); kbsnd splice, hh/inject, slowmo inject byte-identical.
  Running: tools/sun1/run_int_final.sh -> logs/int_final (test_kboy, hhplace, hhch2, shonen_sim, introskip, kbbanner, then the hitko list incl. hh/shonen/hhsp);
  then tools/sun1/run_int_after.sh -> playthrough_final + short fps/heat pass (logs/int_after). Gallery rebuilding with 09_kbsnd + 10_hitko (clips -> frame sheets).
- 10:37 ET int_final (a2f71ab): test_kboy 53/53, hhch2 123/123, shonen_sim ok, introskip 2/2, kbbanner 2/2, hitko 17/17, slowmo 109/109; hhplace Page.reload 30 s timeout (harness) -> rerun at the end. Gallery: 358 images + 6 clips, 33 sheets; 09_kbsnd + 10_hitko filled, 03_kitsune_boy/banner_fix added.
- 11:27 ET int_final hitko list on a2f71ab: hitko 17/17, slowmo 109/109, winsound 32/32, shonen 36/36, cheats 94/0, hh 125/125, challengers 30/30, healstyle 41/41, hhsp 41/41, kaneda 8/8, finhold 5/5. Playthrough_final running (int_after); hhplace rerun queued after the perf pass.
- 11:35 ET HANDOFF.md: workflow section inserted before '## Log (newest first)' + note in the v6.5.69 entry (own commit).
- 11:37 ET playthrough_final (a576ee3): 26/26, no page errors; the one finding is mb_art again = Aoi's 'Something's taped to her drum.' line waiting on OK (normal scene, the run continues) -> false positive, same as before. Shots /workspace/sun1/shots/int/playthrough_final. hitko: already merged at 9d13362 when the timing-tweak note came; the new hitko commit gets merged after.
- 11:53 ET perf_world_peace (a576ee3, load 1.1): all 60 fps; annex_office int sr_staff 27.1/21.2 vs live sr_office 18.4/19.0 = +5.4 (run 2: +2.2; pass 3 perf_faculty staffwalk -7.9) -> 60 fps, heat within noise; peace2 rerun queued. perf_world (no peace) + perf_kb_arc ran while another job's hitko tests/perf (hitko-timing) pushed load to 4: perf_world skewed (live also battled in annex_office: 50.6 fps), perf_kb_arc Page.reload timeout. Stopped my run_int_after.sh before the battle pairs; run_int_after2.sh waits for those jobs + load<2.5, then peace2, kb_arc, 4 battle pairs, hhplace2.
- 12:08 ET perf_world_peace2 (index.html = a576ee3): school 60.0 vs 59.9 fps / -2.0 heat, oncall -0.2, hall -3.5, annex_office (Staff Room walk) int 60.0 fps vs live 59.8 / +0.5, cafe +1.9 -> 3a: 60 fps, within +5. kb_arc + battle pairs waiting on the other job's hitko perf/tests.
- 12:27 ET perf_kb_arc (a576ee3 code, 2 pairs, load 1.5-1.8): again int 55.0 fps vs live 44.8 (heat 96.8 vs 72.0 = the VS intro inside the window, kboy design, reported), shutoff int 52.2 vs live 51.4 fps (heat +3.1 -> kbsnd's 55-57 matches live, not a regression), open 54.8 vs 44.9 (-11.7 heat), playing +1.9, closed +4.9, arc floor -0.7, cabinet -0.8, jin +5.6 (int run0 96.3 outlier; run1 87.8 vs 86.4), prize +2.2.
- 12:27 ET merged sun1-hitko 9f53ac4 (timing tweak) -> f2847c9 --no-ff, clean; slowmo inject, hh inject, kbsnd splice byte-identical. Running: hitko/slowmo/finhold/challengers/cheats -> logs/int_hk2, then run_int_after2.sh (4 battle pairs, hhplace2) on f2847c9. Erik OK'd publish (t1033u) if green.
- 12:58 ET on f2847c9 code: hitko 17/17, slowmo 115/115, finhold 5/5, challengers 30/30, cheats 94/0; battle pairs int 57.0/57.3 fps 37.1/38.1 heat vs live 56.8/56.9 40.5/39.1; hhplace2 166/166. Gallery rebuilt: 359 images + clips, 34 sheets (10_hitko/clips/timing_lastkill_vs_overkill.mp4 + _sheets/clip_timing_lastkill_vs_overkill.png). All green -> ff main + push (Erik t1033u).
