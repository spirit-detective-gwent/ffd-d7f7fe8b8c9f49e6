# bike-merge progress (worktree /workspace/bike-merge/wt, branch bike-merge; never push)
Done:
- art (tools/mbike -> world/mb_atlas.webp, map_r4c1 pad), chase/ package (tools/mbchase/pack.py), mb_block.js + apply.py applied to index.html (reproducible from origin/main: verified identical)
- 4x tests all pass: live 6/6, resume 6/6, reload 7/7, c2 6/6, lose 7/7 (real LOST forced via __P7 test hook, retry restarts). WIP commit f6a21436
Next:
- 1x video v1 reviewed: fixed camera jump at ride start + riders drifting off during push-in (commit 4889cfb1); v2 reviewed (sequence + station OK; fixed pull-back swing, commit above); video v3 OK -> review/full.mp4 (162 s, 390x844, no audio); perf v1: 750ms-real stall at rack start (iframe load) -> moved preload+warm to the shrine dialog / pickup (commit above); (running) perf v2, then 4x live+resume regression -> review/full.mp4 (VIDEO env in t_mb.py, trim from rack:start to station+8s); review; 4x CPU throttle check; long-task check
- final commit, notes (HANDOFF), report (index before 65,633,515)
- perf v2 (4x throttle): rack/ride/chase frames 0 over 50ms; one 5.1 s throttled long task during the shrine dialog (frame load+warm). Next: shrine only preloads, warm waits for the black at the rack cut; rerun perf; regression (running: live resume c2)
- shrine preload only (commit above); regression live 6/6, c2 6/6, resume (test-artifact fixed); running perf v3 + resume/reload/lose rerun
- perf v3 OK (4x throttle: takeout/ride/chase frames 0 over 50 ms; load task 3.4 s throttled in shrine dialog, warm 1.2 s throttled under the rack black). Running final regression live resume reload lose c2.
- final regression 4x: live 6/6 resume 6/6 reload 7/7 lose 7/7 c2 6/6. Re-recording final 1x video (vid.sh)
- final video review/full.mp4 (162 s) checked. ALL DONE except final report. Last commit = HEAD of bike-merge.

## ROUND 2 (parent: MOTORBIKES, not scooters)
Goal: redraw both vehicles as 1999 street motorbikes (straddle seat, tank, engine, full wheels), Ryo red / Aoi mint; update lot atlas, take-out frames (swing leg over), ride-out, chase/ atlas art (same hitboxes/timing); lines scooter->bike; revert Aoi katana cels to navy unless needed; re-run 5x 4x tests; re-record full.mp4; frame-by-frame check.
Plan R2: (1) tools/mbike/bike.py -> motorbike() (R=30 wheels, tank, engine, fork, exhaust; straddle seat) (2) rider.py straddle pose + mount1/mount2 (leg swing) (3) frames.py/atlas.py (timelines, cable hub 30, navy Aoi cels reverted: RECOLOR flag) (4) pad.py scenery bike (5) tools/mbchase/chase_art.py: re-render the 62 chase rider sprites (spr/ryo_*, spr/aoi_*) code-painted at chase scale, same canvases/anchors, trails kept from old boost sprites; pack.py takes overrides (6) text scooter->bike (7) tests 5x4x + video.
Note: Aoi cels were recoloured because the walk sheet Aoi is GREEN while old rk cels are NAVY (pre-existing mismatch in origin/main); reverting per request, keep flag.

## ROUND 2 CANCELLED (parent: Ernest says the chase art is fine). Only an uncommitted tools/mbike/bike.py experiment existed; discarded with `git reset --hard d00e8876`. Branch head = d00e8876. Scooters, lines and Aoi's (green-recoloured) katana cels stay exactly as in d00e8876.

## ROUND 3: purge kick/foot-scooter art+wording in Ch1; vehicle text -> 'motor scooters'/'scooters' (all chapters)
- R3 commit 9b3aba4b (WIP): 'No bikes in the arcade!' x3 -> 'No scooters in the arcade!' (apply.py 'arcade' sub dropped);
  sotaWarm preload rk_atlas -> mb_atlas; dead bikeChaseOld text + helpTip x2 -> motor-scooter wording; git rm world/rk_atlas.webp,
  world/bike_scooters.webp (kick-scooter atlases, no live refs). dz_station.webp scooter_f cell (kick scooter) left: never drawn;
  re-encode would be +400KB lossless or lossy generation loss. Other 'bike' hits = Riders/Ban/bicycles/delivery -> unchanged.
  apply.py reproduces index.html byte-identical (65,655,970 B). 4x suite running -> runall_r3.log
  4x suite at 9b3aba4b: live 6/6, resume 6/6, reload 7/7, lose 7/7, c2 6/6, 0 console/page errors.
# sun1-bugfix PROGRESS (Sunday-list batch 1 test build; no bump, no push)
Worktree /workspace/sun1/bugfix, branch sun1-bugfix off origin/main a9f63ee (v6.5.68 live). Live reference worktree /workspace/sun1/live (detached a9f63ee).
Earlier, unrelated job logs that used to be in this file are in git: `git show a9f63ee:PROGRESS.md`.

## sun1-bugfix (2026-11-29 ET)
- base origin/main a9f63ee (v6.5.68 live); merged sun1-herbgrow 29aeac1, sun1-laundry cb7a97c, sun1-kanata e3848ae, sun1-f1b9 bc72709 (only PROGRESS.md conflicted; union). index.html == re-run of nq/hpcurve/laundry/s2 injectors (no diff). herbgrow S2GARDEN present.
- suites: tools/sun1/run_full.sh <tree> <logdir> fwd|rev|list [jobs]; heat: tools/sun1/run_heat.sh <tree> <live> <logdir>. logs /workspace/sun1/logs/full, /workspace/sun1/logs/heat

# sun1-herbgrow (GGD-167)
- base v6568-int 9094d44; cherry-picked herbgrow-restore b195879 -> e9e2e0d
- build.py idempotent on this tree (cmp OK); test_herbgrow 22/22
- walk found the tend hint + wild-ginger hint never show: Ch1/Ch2 toast backstop blocks non-keep-list toasts.
  Fixed: Ryo says them in the comment bubble (s2garden.js say()); rebuilt S2GARDEN.
- test_herbgrow 23/23 (rc=0) (added: tend hint visible on screen); walk after: plant 3 -> Ryo bubble hint -> FFF_NQ.qClose('cold') -> 3 bloomed -> pick -> 2 streets refill ginger -> reload keeps pots/ginger. before (live base): pots stay planted, no refill.
- walk script: tools/herbgrow/walk_herbgrow.py <tree> <outdir>; shots /workspace/sun1/shots/herbgrow/{before,after}
# sun1-laundry (GGD-164)
- base v6568-int 9094d44
- cause: lnDoor canvas lived in #wimap at z 2700, above the whole #wisp sprite layer (own stacking context z 2), so Ryo/Aoi on the sidewalk under it vanished behind the door
- fix (tools/laundry/ln_module.js, spliced with splice.py, idempotent): door goes in #wisp with the façade foot line z (100+2600); collision already stops feet at y 2610
- test: tools/laundry/test_ln_door.py <tree> [shots] -> branch 22/22, live base 13/22
- shots: /workspace/sun1/shots/laundry/{before,after}, composites door_*_before_after.png
# sun1-kanata (GGD-155)
- "Kanata" = Kaneda (Goda door man). Bug: in the bathhouse trophy corridor (sentoK) Kaneda and his Hustler are separate FFF_HPC posts; Kaneda's defeat line (VO.guardKWon) fired when the 2nd key fell, so beating the Hustler last put Kaneda's line on his minion, and in some orders it played twice.
- fix: nq.js wingWon(nq_k) plays it once and only when nq_k_1 (Kaneda) is down (e.nqW.kWon); hpc.js asks for it right after Kaneda's own fight. Re-injected with tools/nq/inject.py + tools/hpcurve/inject.py (idempotent)
- test: tools/kanedako/test_kaneda_won.py <tree> [shots] (A Kaneda-first, B Hustler-first, C back-ambush Kaneda): branch 8/8, live base 4/8 (live replays the line after every corridor win, even with Kaneda still standing)
- wingWon waits (whenFree) so it never collides with banter already on screen; test marks the one-time first-win banter (SAVE.sc.why) seen, as any player at the corridor has
## sun1-f1b9 GGD-173 part 2 (logic restores + extra dropped hunks), 2026-11-29
- s2p3: BOAT_DOOR rect reaches the walkable lip (y 3664+), at/out on it; s2_e_boat act does c2Enter('boat') (base: no way in)
- s2p5: introThenFight go() = whenFree(startShutterFight) (base: fight swallowed after the bossEnt cine)
- s2menus: haseItems() empty after the Kampo lesson -> healstyle 40/40 (base 38/40)
- s2p6: c2QT 'Clinic' fallback -> phase target (Night Runs/lookout/garage); 22e57cc's P5/P6 hooks kept
- extras restored: sawshop pin (Compassionate step 1 -> Flip), SE street run pin [4100,3376], mshop/mina tap-only (no TRANS walk-in), afterMeal at full HP (no _ate), b4Fire in Kaede's welcome callback
- extras left: WAGA_N_OUT + placeSouth in frame/pop (dead since v6.5.67 removed the south door), btnFree line (current is newer: _runAt ghost-tap timing), paintRoom-always (GGD-166), moveYk + hotel KH (current newer)
- test+walk: tools/int6568/walk_f1b_logic.py <tree> <shots> [only]

## sun1-f1b9 GGD-173 part 1 (visual restores), 2026-11-29
- paint.js: carved kanban 和菓子+CHIYO, one plum noren 千代 + white hem (from 7dcbf59)
- s2p3/s2p4: s2LtFoe restores Kaji (nq_kaji) / Sada (nq_sada) as named fight chars -> quay/lookout + approach/garage fights open (base: Ryo stuck after Aoi's line, no fight)
- s2p6: Izakaya Tanuki 7 regulars (spots, talk, barks via izTick in c2Frame)
- test+walk: tools/int6568/walk_f1b_visual.py <tree> <shots> -> branch 11/11, base 3/11
- tools/int6568/restore_hunks.py helper; tools/int6568/kolib.py (copy of kanedako helpers)
- next: part 2 logic (lookout boat, Masa shutter whenFree, Hase stock, clinic pin)
# sun1-overkill PROGRESS (Erik t971u: overkill +3 / +5 counts a little toward the match rating)
Branch sun1-overkill off origin/main a9f63ee, worktree /workspace/sun1/overkill. No version bump, no HANDOFF, no push.
- 22:25 EST: 501db95.
  - Engine: gTrack -> gOk records each KO by a plain single-hit attack card that lands 3+ past the foe's remaining HP (GRADE.ok).
  - grade(): +2 points per +3/+4 KO and +4 per +5 or more, at most 6 a fight. A fight whose base grade is C gets nothing. The grade can rise one step at most. S still needs 70% of starting HP.
  - grade() also returns ok / okL / k0. gradeOkLine builds the line "Overkill +5 · rating +4 · A → S".
  - UI: the line is a gline in #rSub (the scorecard and the spar result). sm.js rowsOf turns it into an "Overkill" row on the B overlay. Re-injected with tools/slowmo/inject.py.
  - Test: tools/okrating/test_overkill_rating.py <wt> <live base dir> [shots]. The live base is /workspace/sun1/overkill_base (symlinks plus a9f63ee index.html).

# v6568-studentpics PROGRESS
Branch v6568-studentpics off 5a2a5ab, worktree /workspace/v6568/studentpics. Never bump/push/publish.
Goal: replace flat chibi busts portraits/stu_{tanaka,mori,kimura}_{neutral,angry,beaten}.webp with painted busts in the
standard pipeline (GenerateImage 3:4, existing portraits as style refs + sprite as design ref, LANCZOS 360x480, webp q78 m6).
Wiring (PT_HAS / PT_PAINT tut1-3 -> stu_*) already exists from 7124070; no code change expected.
Scratch: /workspace/v6568/review_studentpics/work (ref/, raw/).

## Suite results (logs /workspace/sun1/logs/full, heat /workspace/sun1/logs/heat)
- 00:32 ET: 66 jobs done so far; failing: kampogoons (FFF_BUILD unbumped, expected), audit (killed by me: it writes into /workspace/v6567/audit/int6568, re-run under its own tag), rcfix 28/31 (int 20/29), t_hotel (harness calls removed j6_rest_kh, same on int)
- 01:25 ET triage:
  - rcfix 28/31 (int/live run 20/29): GGD-173 fixed 6 (balanced Flip pin, lookout entry, Kaji/Sada swirl crash, Masa shutter fight, ramen at full HP). Remaining 3 are pre-existing and identical on int: 2x "Night Runs journal target is Flip" get 'Ramen' because the v6564-jin harness boots with the depot done and Jin open, then re-opens Night Runs (not a real save state); 22e57cc's P6 c2QT hook returns Jin's pin first. 1x phase room canvases follow you (paintRoom-always, held for GGD-166). Not regressions.
  - t_hotel: /workspace/v6564-jin/t_hotel.py calls FFF_S2P6.ACT.j6_rest_kh, removed on purpose in v6.5.68 hotelroom (Erik t781u: rent at Ms. Kanda's desk). Same failure on int. Harness is another job's dir; left as is.
  - kampogoons 92/93: FFF_BUILD unbumped (expected, no bump in this build; int failed the same way).
  - hotelambush try1 rc=124 f=6: door/max only, a stray tap opened the Menu during Kaneda's line under load 6+ (weak/normal/strong pass). Re-run on a quiet box queued for bugfix + live.
  - audit: killed my first run (tag int6568 wrote 3 shots into /workspace/v6567/audit/int6568: shopsW.png, apts.png, udon_1090_tap.png). Re-run as tag sun1bug / sun1live.
- 01:35 ET lanes done: 92 jobs; 86 pass clean. Non-clean: kampogoons 92/93 (unbumped, expected), rcfix 28/31 (pre-existing 3, int 20/29), t_hotel (stale harness, same on int), baseexp 79/80 (K8 outfit carry sheets, identical FAIL on int; rc=0), hotelambush try1 timeout (re-run queued), audit (re-run queued). Batch: herbgrow 23/23, ln_door 22/22, kaneda_won 8/8, f1b_visual 11/11, f1b_logic 22/22, healstyle 41/41, s2 167/167.
- 01:58 ET heat pass 1 (logs/heat, 4x CPU throttle, DPR 3, interleaved): perf_world 5 Ch1 scenes ~equal (one-run dips both trees: live annex_hall 50 fps x2, bugfix cafe_line 48 fps once); nurse idle 59.9/59.9 fps heat 10.7->10.1, cart 59.3/59.4 heat 17.5->16.4; turfevents street walk fps 57.8 live / 57.5 bugfix, heat 78.8 / 79.3 (+0.5, limit +5) 19/19. Battle fps live 40.9, 57.8 / bugfix 57.2, 44.4: one noisy run each (box load from other jobs), pass 2 queued (tools/sun1/run_heat2.sh, 3 more pairs + perf_world, load<3).
- 02:45 ET audit sun1bug rc=0 (71 taps, 29 spots). vs the int6568 audit: one spot better (s2_e_boat at-point now walkable, endGap 96 -> 0 = the BOAT_DOOR fix); one tap differs (nw 330,800 sento: dialog shown on int, not on bugfix; checking against sun1live). Compare script /workspace/sun1/notes/audit_cmp.py.
- hotelambush re-run (quiet box): door/max now passes all 9 (Kaneda 56/16/16, total 88, door opens), so try1's 6 FAILs were the stray Menu tap under load. Run still going.
- 03:02 ET hotelambush re-run: rc=124 (hits the 40 min cap, same as int, which stopped at 110/0) with 128 PASS / 0 FAIL. Live comparison runs started 03:01.
# v6568-nursecart PROGRESS (Erik t903u/t904u: Ch1 nurse lesson, walk to the cart before the first wrap)
Branch v6568-nursecart off 5a2a5ab (live v6.5.67). Worktree /workspace/v6568/nursecart. Never bump/push.

## Log
- 15:45 worktree created. Flow found: cabinet tag -> wkitBegin reach anim -> wkitFinish -> wkitGrantNurse -> n9Cabinet -> v630DressFetch
  (HS override ~L63862: +1 gauze/tape, nurse band anim + Ryo 'bandage' act + 2-line scene -> hsStation('dress',{lesson:true})). Ryo never moves to the cart (HS_CART spot at 335,322 face 3).
- 15:50 ncCartWalk in the HS v630DressFetch override (@@FFF_NC_BEGIN/END, tools/nursecart/inject.py): grab (+1/+1, state 'cine') -> W.cut+W.dlg lock,
  letterbox, findPath walk at 150 px/s to beside the cart's left end (HS_CART.at + [-40,4]), facing right, small camera drift (W.pan, max 22 px)
  -> set-down poses (wkitryo_right open/reach/stand) + 'place' sfx + handmade gauze/tape prop on the cart top -> unlock -> the unchanged
  nurse band anim + Ryo bandage act + 2 scene lines -> hsStation lesson. 6 s watchdog; bail at once on scene reset / room change (lock + dlg released,
  state 'cine' -> cart Craft tag resumes). FFF_NC_OFF=1 = old start. No new loops (W.cutRun / W.pan in the world frame).
- 15:55 tools/nursecart/test_nc.py 19/19 PASS. Guards: check_markers (v6567/tests) TOTAL PASS 0 fails, check_premark ok, check_turn ok, check_v67 ok.
- 15:58 video: tools/nursecart/record.py -> /workspace/v6568/review_nursecart/nurse_cart.mp4 (390x844, 30fps, 22 s) + still1..4; frames checked.
- 16:00 fps (perf_nc.py): 1x idle 59.6-60, walk/set-down/scene 58.9-60.1; 4x CPU 58.2-60. Suite runner tools/nursecart/run_suite.sh (logs review_nursecart/logs).
  test_cab 24/25 on branch (pill banner timing, ran under recording load) vs base 25/25 -> rerun; healstyle 38/40 (Ch2 Hase stock) -> base check running.
- 16:10 suite (run_suite.sh, logs review_nursecart/logs): test_nc 19/19, test_supply 41/41, dressing_mg PASS, nurse test_name PASS, healcircle PASS,
  test_rooms 22/22, ngp 104/104. healstyle 38/40 = same 2 Ch2 Hase-stock fails on base 5a2a5ab (pre-existing, unrelated).
  test_cab: 24/25 at first - its synthetic lesson step cleared the scene mid-walk, so an earlier new-quest banner showed late and covered the pill check.
  Fixed the test (waits for the cart walk to land, like a player) -> 25/25. Base 25/25. Guards all ok.

# v6568-nodroppop PROGRESS
- 15:55 worktree made off 5a2a5ab. Found: center '+1 Gauze/Tape' pill = matPopShow (#wmatpop), fed by koQuietMats(why) from healDrops ('foe','mini') and cabTake ('cabinet'). Top-right HUD = matFlo/#wmats chips via phMatAdd wrapper (keep). Pill code is hand-written in index.html (no tools/* inject source found).
- 16:10 fix 6a69c91 (koQuietMats skips pill for why foe/mini via KO_DROP_NOPOP), guard 1fb7d28 (tools/nodroppop/check_nodroppop.py hooked after check_premark in all injects + nq). test_nodroppop 14/14 (before tree 6/14). premark/turn/v67/nodroppop guards OK, markers 41 PASS 0 FAIL. Browser suite detached: /workspace/v6568/nodroppop_logs/run.sh (pid in run.pid): test_supply, test_cab, test_healstyle, test_nodroppop.
- 16:35 Browser suite on 1fb7d28: test_nodroppop 14/14, test_supply 40/40 (popup section rewritten for no-pill), test_cab 24/25, test_healstyle 38/40. The 1 cab + 2 healstyle FAILs are identical on untouched 5a2a5ab (pre-existing, not this change): cab "pills held while QUEST COMPLETE banner is up" (2,2); healstyle Hase still lists medical stock after the lesson. Guards OK, markers 41/0. Stills in /workspace/v6568/review_nodroppop/. No bump/push.

# wt_elev — Kitsune Hotel elevator: walk in, doors close on them, rest meter in the dark, walk out (Erik t877u)
Branch v6567-elev from v6567-rc 0bbca87. Port: free (h.py picks one). Never push. No bump.

## 2026-11-29 11:52 EST — start
- Old flow (review mp4): they walk into the car but stay drawn OVER the closed doors (sprite z = 100+y = 326 > door z 232); rest meter runs after the ride over the visible hallway.
- Plan (tools/hotelroom/hr.js only): door overlay z 350 (above feet y<250 inside the car, below anyone outside); upper floor starts with doors closed and them inside; FFF_S2P6.doRest('kh') runs under the black with #wrest lifted above #hrfade; then arrival chime, fade in, doors open, step out, doors close, post line. Skip = go dark, rest, then outside.

## 2026-11-29 12:10 EST — steering: NEXT build only (no merge into wt / v6567-rc, no queue touch). Load gate 4.
- 93a6ed8 + WIP: door layer z = 100+LIFT_Y+LIFT_H+20 (350) so the shut doors hide them in the car; upper floor fades up with doors shut, doors open, they step out, doors close, post line; FFF_S2P6.doRest('kh') runs under the black (#hrfade now lives in #world — #app is position:fixed, its own stacking context — and #wrest is lifted to z91 for the rest). Skip = black, rest, outside the doors.
- Found a real game bug also present in v6567-rc: liftDesk re-anchored the desk Talk tag to the clerk sprite behind the counter (ax/ay 640,268, R 84, obj null), so a trusted tap on her bubble from the Talk spot (640,400) said "Move closer" and never opened the offer. That is why hotelroom "offer" failed on rc. Fix here: use point stays at the spot's 'at' (640,400) + walkUp. Only A/E worked before.
- Test updated for the new flow (doors hide them, meter while black, rest before arrival chime, upper doors open with them inside, cut never drops, floor taps start no walk, skip rests in dark, far bubble tap walks up). Rerun in flight.

## 2026-11-29 12:29 EST — test 44/45 (rested case was a test setup hole, fixed); perf done
- hotelroom test on wt_elev: all ride / dark-rest / skip / release / lines checks PASS; only "Rent disabled when rested" failed because the test never created SAVE.chars[partner] (fixed, rerun in flight). Also: dialog taps retry through the arm window; tap_desk waits 500 ms.
- perf (4x CPU, dpr 3, 3 interleaved runs vs live v6566 /workspace/v6567/live, load ~3-4 from the v6567 queue): lobby 58.5 fps (live 57.5), heat -4.7; ride 56.8 fps (live 58.8), heat +4.8; upper hall 60.0 fps. Results: /workspace/v6567/wt_elev_shots/perf.json.
- Then media.py -> /workspace/v6567/review_elev (mp4 + stills).

## 2026-11-29 12:52 EST — DONE on wt_elev (next build; not merged, per steering)
- 2 more real bugs found (both also in v6567-rc): desk bubble tap said "Move closer" (fixed: use point at counter + walkUp); S2P6 no longer exported restFull so "you're rested" never greyed Rent (fixed in tools/s2/s2p6.js + index).
- hotelroom test 45/45 PASS. Perf (4x, dpr3, 3 runs, load 3-4): lobby 58.5 fps heat -4.7 vs live; ride 56.8 fps heat +4.8 vs live; upper hall 60.0.
- Media: /workspace/v6567/review_elev/hotelroom_elevator_v2.mp4 + elev_1_doors_closed_lobby.png, elev_2_rest_in_dark.png, elev_3_stepping_out.png (+ elev_0_lobby/offer). No bump, never pushed.

# v6568-slowmo PROGRESS (GGD slow-mo mockup, Erik t894u/t895u/t897u)
Branch v6568-slowmo off v6567-rc 5a2a5ab. Worktree /workspace/v6568/slowmo. Mockup only: never merge/bump/push.

## Plan
- tools/slowmo/sm.js injected inside the UI IIFE right before `root.FFF_UI = {` (markers @@FFF_SM_BEGIN/END), tools/slowmo/inject.py.
- Overkill tiers via impactPhase wrapper (3+ small 0.5x 300ms; 5+ huge 0.25x 550ms + push + flash + thump). Normal single atk cards only.
- finishSlow replaced (FFF_SM.fin): contact near-freeze -> silent hold -> music hit -> knock-back -> pose (dim, slash wipe, slide) -> captions -> grade + victory music.
- victory(): one hook FFF_SM.vc(...) after the steps are built; vmus bug fix.
- Results: FFF_SM_RES='A' (restyled scorecard, pose shrinks into rArt) or 'B' (GTA overlay).
- Flags: FFF_SM_OFF=1 disables; FFF_SM_RES; FFF_SM_OK=n forces the next KO overkill for review.

## Log
- 15:30 worktree created.
- 15:58 module working end to end: small/huge overkill, final freeze -> music hit -> knock-back -> captions -> pose -> grade (+music, vmus fix) -> result A / B. KO pose placed in un-zoomed coords (noCam). Harness tools/slowmo/sh.py (scenarios small huge endA endB perf).
- next: record the 4 review videos (detached, run_media.sh), check frames, perf.

## 15:52 EST (20:52 UTC)
- Pose camera: the player's figure isn't on the board between moves, so panning to "the winner" showed empty floor. It now keeps pushing in on the fallen foe (×1.18 over 900 ms) under the dim, then the wipe and the pose.
- Video trim now lines up from the end of the clip. Re-recorded all four videos and trimmed off the 1 s lead-in.
- Perf: the still screenshot taken during sampling caused a fake 633 ms hitch, so perf no longer takes it. Running on/off pairs (THR=4, DSF=3, swiftshader), results in /tmp/perfpairs.txt.

## 16:15 EST
- Perf work: the freeze tint is now the shade layer (no full-board desaturate filter), #game gets will-change:transform while the camera is moving, and the pose push is shorter (×1.12 over 520 ms, since the pose covers it anyway). The FFF_SM_NOCAM=1 debug flag turns off the camera (sh.py NOCAM=1).
- Per-phase profile (PROF=1, THR=4, DSF=3, swiftshader): the overkill tiers cost nothing. Pose-in went from 41 to 57 fps. The final contact freeze is still the heaviest beat (about 20 fps throttled, vs 33 with NOCAM): it's the 1.4–1.5× zoom of the whole board.
- Re-rendering the 4 videos from this commit.

## 16:22 EST
- Re-rendered all 4 videos and the stills from ac2ed04 (between 16:14 and 16:16 EST), with no page errors. Checked the frames: no seam, the camera stays on the fallen foe, and the result A and B screens are clean. I cut the tail of ending_B.mp4 by hand to 19.1 s: after Continue, the harness's leave() starts a new test board, which isn't real game behaviour.
- fps (swiftshader, DSF 3): effects on with 4x CPU throttle, 57.3 avg (1% low 13.8); off in the same session, 55.3 (noisy). Effects on with no throttle, 58.9 avg, worst frame 50 ms. That passes the 55+ gate. Heavy beats under throttle: the final contact freeze (~26 fps for about 1 s) and the first 0.6 s of the pose entry (~13 fps).
- Open: when Continue is tapped on B, the overlay fades for about 0.35 s over the board as it resets.

## 17:05 EST (production phase, Erik t916u)
- be8f362 onward: the mockup is now production code (tools/slowmo/sm.js, sm.css, inject.py, which is idempotent, with @@FFF_SM_* markers; mockup hooks removed). Ending B now covers every story win. It falls back to A only for the hswap prompt and wave 1. Tutorial and Gouki phase-1/loop wins are out of scope (they skip the result). Real last words per enemy are in LW.
- Overlay yen = st.drop, the true amount paid. The old scorecard shows `drop||n` and so prints ¥1 at zero, which is a pre-existing bug. Caption name = foeName.
- Continue fades through black: the overlay goes opaque, the map swaps in behind it, then the overlay fades out.
- tools/slowmo/test_slowmo.py: 104/104 (all2.log) plus ok-only 17/17 (ok3.log). The stills are in review_slowmo/final/.
- suites.sh (slowmo_prod/) is running: markers 41/41, comp_test ALL PASS, bond_test 124/124 so far.
- Still to do: enemyid, ngp, syncbreak, battle_perf, then sh.py perf on/off with HEAT, then the report.

## 17:45 EST
- suites.sh finished (ALLDONE): markers 41/41, comp_test ALL PASS, bond_test 124/124, enemyid 133/133, ngp 104/104, syncbreak first/gouki with ERRS [].
- battle_perf failed once on fps (52.6 at 1x) and passed on two reruns: 60.0/59.8 fps at 1x; 4x heat 65.2 vs 61.6 and 66.0 vs 69.6 (new vs old), so within noise.
- sh.py perf showed the idle result overlay pinning the main thread at 4x/DSF3: HEAT ~99, ~30 fps in 2 of 5 runs.
  - Cause: under B the frozen board stays live (#game.on). The full-screen battle-weather canvases (#bfxA/B, 983×2127) repaint every frame, the fighter loop runs, and looping glows animate.
  - Fix (5b5fc2e, c81cde8): SM.hold, 450 ms after the overlay appears, pauses infinite animations, sets ST.frz so drawFigs idles, and swaps the bfx canvases for still copies. SM.clear/unhold restores everything.
  - Probe on the idle overlay at 4x/DSF3: heat 99 → 37. fps is still ~33 there, because swiftshader has to composite the zoomed full-screen layers. With every canvas hidden it reaches 58.
- Running now (perf5.sh): the full test_slowmo, then perf pairs.

## 18:12 EST
- all5 (c81cde8): test_slowmo 107/107 passed, stills refreshed in review_slowmo/final/. perf pairs running (perf5.sh).

## 18:15 EST
- perf5 (c81cde8), on/off pairs at 4x/DSF3: on 30.0/29.5/27.4 fps (HEAT 69–72), with the idle overlay at ~27 fps in every run. Off 56.6/54.2/59.5 (HEAT 47/48/25), and live A's idle result stays at 60. Not acceptable, so fixed it.
- 53e9732: the weather stills are now <img> elements (blob of the copied canvas). They get painted into the board's layer instead of being two extra full-screen GPU layers.
- probe6, idle overlay at 4x/DSF3: new B 48.7/53.1/58.5/56.2 fps at heat ~15%, vs live 5a2a5ab A result 59.0/58.2/59.9/59.9 at heat 8–19%. Comparable.
- Next: perf6.sh (full test_slowmo + perf pairs). It appends a line here as each step finishes.
- perf6 18:21 EST: test_slowmo RESULT 107/107 passed 0 FAIL
- perf6 18:22 EST: on 4x #1 HEAT 39.9 PERF {"fps": 57.1, "low1": 12.5, "frames": 2234, "worst_ms": 116.6} idle: SEG vc:step:grade 24606ms fps 59.5 max 83 n>34 3
- perf6 18:23 EST: off 4x #1 HEAT 45.7 PERF {"fps": 54.9, "low1": 17.5, "frames": 2163, "worst_ms": 133.3} idle: SEG vc:step:out 22499ms fps 59.5 max 67 n>34 3
- perf6 18:24 EST: on 4x #2 HEAT 52.3 PERF {"fps": 37.8, "low1": 8.2, "frames": 1547, "worst_ms": 250} idle: SEG vc:step:grade 27809ms fps 39.2 max 250 n>34 52
- perf6 18:25 EST: off 4x #2 HEAT 43.1 PERF {"fps": 56.4, "low1": 20.6, "frames": 2204, "worst_ms": 133.3} idle: SEG vc:step:out 23494ms fps 60.0 max 17 n>34 0
- perf6 18:26 EST: on 4x #3 HEAT 39.4 PERF {"fps": 57.0, "low1": 13.9, "frames": 2226, "worst_ms": 116.7} idle: SEG vc:step:grade 24989ms fps 58.9 max 117 n>34 5
- perf6 18:27 EST: off 4x #3 HEAT 39.0 PERF {"fps": 57.2, "low1": 19.4, "frames": 2224, "worst_ms": 116.7} idle: SEG vc:step:out 25445ms fps 60.0 max 17 n>34 0
- perf6 18:28 EST: on 1x HEAT 21.4 PERF {"fps": 59.0, "low1": 29.3, "frames": 2252, "worst_ms": 50}
- perf6 18:29 EST: off 1x HEAT 15.4 PERF {"fps": 59.9, "low1": 54.6, "frames": 2282, "worst_ms": 33.3}
- perf6 18:29 EST: DONE
- perf6 conclusion (53e9732): on 4x runs #1 and #3 = 57.1/57.0 fps, HEAT 39.9/39.4; off 4x = 54.9/56.4/57.2, HEAT 45.7/43.1/39.0. Idle overlay 59.5/58.9 vs live A 59.5–60.
  - Run on #2 was degraded from its very first segment (plain play at 46 fps), so it's a box outlier.
  - 1x: on 59.0 (HEAT 21.4), off 59.9 (HEAT 15.4).
  - Still heavy at 4x: the contact freeze (~1 s, 21–24 fps; it's a 0.08× near-freeze, so the 1.4–1.5× zoom composite under swiftshader is barely visible) and the pose entry (~0.6 s, 15–19 fps). At 1x these are 41 and 36. Keeping them, as the brief asks.
- Rerunning suites.sh on 53e9732 (suites2).
- suites2 18:41 EST: 7/8 rc=0
- ngp rerun (port 56871; 8977 held by another process) 18:46 EST: 104/104 passed
- suites2 on 53e9732, all green: markers 41/41, comp_test ALL PASS, bond_test 124/124, enemyid 133/133, ngp 104/104 (rerun on port 56871), sb_first/sb_gouki ERRS [].
  - battle_perf: 60.0 vs 59.8 fps at 1x; 4x heat 74.3 vs 69.3 (+5.0, within the gate; earlier pairs gave +3.6/−3.6/−1.2, so noise).
- Done. Not bumped, pushed, published or merged.
- run 22:43 EST: test_slowmo RESULT 107/107 passed | FAILS: 
- run 22:46 EST: test_overkill_rating (repeat) RESULT 22/22 passed
- run 22:47 EST: perf on 4x HEAT 33.7 PERF {"fps": 57.7, "low1": 16.3, "frames": 2250, "worst_ms": 100.1} idle SEG vc:step:grade 25004ms fps 59.5 max 100 n>34 3
- run 22:48 EST: perf on2 4x HEAT 51.5 PERF {"fps": 45.0, "low1": 8.2, "frames": 1836, "worst_ms": 266.7} idle SEG vc:step:grade 27780ms fps 47.0 max 267 n>34 32
- run 22:48 EST: perf off 4x HEAT 23.6 PERF {"fps": 59.3, "low1": 26.4, "frames": 2296, "worst_ms": 100} idle SEG vc:step:out 23969ms fps 59.7 max 83 n>34 2
- run 22:49 EST: perf on 1x HEAT 22.9 PERF {"fps": 59.2, "low1": 30.0, "frames": 2261, "worst_ms": 33.4}
- run 22:51 EST: battle_perf COMPARE {"new_fps_1x": 59.5, "live_fps_1x": 60.0, "new_heat_4x": 60.6, "live_heat_4x": 55.8, "heat_delta": 4.8, "new_heap": 60.3, "new_heap2": 61.0, "fps_ok": true, "heat_ok": true, "mem_flat": true, "inGame_new": true}
- run 22:51 EST: DONE
- 22:55 EST: extra perf on 4x: 57.4 fps, HEAT 34.3, idle overlay 59.2. The run marked "on2" (45.0) was slow from its very first segment (46 fps before any effect), so it's box noise. Done: no bump, no push.
- run2 23:28 EST: test_slowmo ok-suite RESULT 16/17 passed | PASS small lasts 1.0 s at 0.5x + 0.26 s ease back (measured)  {'ms': 1261};PASS tap cuts the huge slow-mo short (natural 1800+420 ms; tapped at ~120 ms)  {'dt': 589};PASS huge lasts 1.8 s at 0.25x + 0.42 s ease back (measured)  {'ms': 2222};PASS cooldowns count from the end: huge 4 s, small restarted to 8 s  {'h': 3968, 's': 7968} | FAILS: FAIL overkill suite ran  AssertionError('not at play')
- run2 23:29 EST: perf 4x on1 HEAT 43.4 PERF {"fps": 54.2, "low1": 9.3, "frames": 2164, "worst_ms": 183.3} | SEG sm:ok:go:small 1301ms fps 53.1 max 117 n>34 2;SEG sm:ok:end:small 4802ms fps 54.6 max 100 n>34 8;SEG sm:fin:in:huge:6 967ms fps 21.7 max 67 n>34 14
- run2 23:30 EST: perf 4x on2 HEAT 59.2 PERF {"fps": 40.5, "low1": 7.4, "frames": 1655, "worst_ms": 233.3} | SEG sm:ok:go:small 1327ms fps 39.8 max 83 n>34 2;SEG sm:ok:end:small 2318ms fps 47.9 max 50 n>34 1;SEG hit:0:4 2542ms fps 47.0 max 83 n>34 1;SEG sm:fin:in:huge:6 1243ms fps 12.0 max 133 n>34 12
- run2 23:33 EST: test_slowmo ending cases RESULT 90/90 passed FAILS: 
- run2 23:37 EST: test_winsound RESULT 32/32 passed
- run2 23:39 EST: test_overkill_rating RESULT 22/22 passed
- run2 23:39 EST: DONE
- run3 23:41 EST: test_slowmo ok-suite (to_play 35 s) RESULT 19/19 passed | FAILS: 
- 23:47 EST: 80633cf (one win sound) + 47be2ec (longer overkill slow-mo).
  - Tests: test_slowmo ok 19/19 + ending 90/90; test_winsound 32/32; test_overkill_rating 22/22.
  - Measured: small 1262 ms, huge 2223 ms, tap-skipped huge 597 ms. Cooldowns are set when the slow-mo ends: huge 3967 ms left, small 7967 ms left.
  - perf 4x (box load 2.5–4.6, noisy): whole-scenario fps 54.2 / 40.5 / 48.0 with effects on, vs off 57.2. Small slow-mo segment 53.1 / 39.8 / 55.3 fps. The final-KO freeze (unchanged) is 12–22 fps.

# sun1-faculty PROGRESS (Erik t989u/t990u: raw HTML in Staff Room look lines; building too big)
Branch sun1-faculty off origin/main a9f63ee (v6.5.68), worktree /workspace/sun1/faculty. No bump/push/HANDOFF.
Shots /workspace/sun1/shots/faculty/. Tools tools/faculty/.
## Log
- 04:40 worktree made. Root cause found: sr.js srAct passes scene-style '<p class="dim">..</p>' to comment(), whose showLine sets
  lineEl.textContent (text-only) -> tags show literally. Only call site in the game that passes literal HTML to comment().
- 04:50 38f59bb fix: sr.js look lines -> comment([['ryo', t]]) (plain text); showLine strips any markup (guard for the text-only bubble).
  inject.py re-run, idempotent (cmp OK). Static guards: premark/v67/turn/nodroppop ok.
- tools/faculty/test_faculty_look.py: base a9f63ee 18/39 (all 10 look lines show <p class="dim">), branch 38/39 (guard check ordering, fixed -> rerun).
  Before/after: /workspace/sun1/shots/faculty/handouts_before_after.png
- walk2.py (audit) running -> /workspace/sun1/shots/faculty/walk
- 05:00 test_faculty_look branch 39/39, base 18/39. test_staffroom 76/76 on branch. hh_test + test_rooms running.
- walk2 audit -> shots/faculty/walk; numbered issue shots 01..11 + plan/faculty_map_now_vs_proposed.png. Notes /workspace/sun1/notes/sun1_faculty.md
- 05:12 regressions on branch: test_faculty_look 39/39 (base 18/39), test_staffroom 76/76, hh_test 125/125, test_rooms 22/22, static guards ok.
  No per-frame code added (one regex per comment line shown). Done: fix + audit + condense/liveliness proposal (not built). No bump/push.

## Build (Erik approved the 4-room plan + steering: a reason to visit every room)
- Rooms: staff (1536x864, clue box + VP head desk + 2 desk patrols, N back door), prin (864x640, story crumb, chair kid "Detention. For you."),
  ent (1152x576, shoe lockers + staff lockers + kit, rummager facing the lockers, one phone ring), print (768x576, the handheld in the paper cabinet, copier guy facing away).
- Staff Room box = a note pointing to the Print Room (h.clue). Handheld pickup = Print Room paper cabinet (always findable, no softlock).
- Foe behaviours reuse dgFrame: 'sr_face' (fixed facing, no branch in the if-chain -> stands, turns toward you as he notices) and route-based patrols.
- Ring = one scheduled WebAudio burst pair (no loop). KEEP list: Sota's key turns / Got: Kitsune BOY handheld / Not with them on you.
  Kit: NOT toasted on purpose (v6.5.36 kits are float-only via phMatAdd/matFlo, like every other kit) -> audit item 'silent kit' is by design.
- 05:20-05:55 built: rooms.json + paint_annex (4 rooms painted; prin desk/chair moved so the chair kid is on screen from the door), sr.js rewrite
  (variable size + generic door geometry, foes/moments, ring, bark, clue/stash, migration SR_OLD + m4 flag, aliases), hh.js 5 journal steps + texts,
  KEEP list, inject idempotent. Short HUD names: Staff Room / Principal / Entrance / Print Room (measured: 'Principal's Office' 123px, 'Staff Entrance' 105px > 83px).
  S door tap point moved onto the floor (h-92). Commits 0a4a865, d103c23.
  Tests: test_faculty_look 50/50, test_sr_migrate 24/24 (new), test_staffroom 80/81 (the 1 fail = S door 'at' in the wall band, fixed after) -> rerunning.
  Shots: shots/faculty/build/ (room_*, moment_*, quest_*, map_before_after.png).
- 06:05 resumed after interrupt at a657870. test_staffroom 81/81. Detached reg.sh (hh_test -> test_rooms -> look -> migrate -> guards) running; load ~10 (other agents).
- 06:16 test_faculty_look 50/50, test_sr_migrate 24/24, guards 4/4 ok. hh_test hit a reload timeout under load 10 -> rerun; test_rooms needed ROOT arg -> rerun (reg2.sh).
- 06:28 hh_test 125/125, test_rooms 22/22. Perf (4x, branch vs live a9f63ee, 2 interleaved runs) started.
- 06:39 perf 4x: fps 59.6-60 everywhere (live 58.9-59.9). Heat run0 pair: rooms live 12.9-17.2 vs branch 13.7-16.1; staffwalk live 72.4 vs 64.3. live run1 rooms read ~85 (outlier, load spike), so means skewed; see perf_4x.json. Walkthrough walk3.py started.
- 06:55 walkthrough (walk2/) found: Aoi's ring line never showed (under key toast + banner) -> first ring at +5.6s, line +1.5s (probe: visible at 7.2s); chair kid lost LOS behind the desk and never came -> after the bark he walks round the desk east end + front (probe: alert->chase->fight). Regression rerun (reg3).
- 07:00 reg3 test_staffroom running (untouched). Added foe notice barks (one line per foe per visit via an alertOn hook): patrols 'Hall pass. Now.'/'No students in here!', rummager 'Finders keepers.', copier guy 'You need a form for that.' Probing.
- 07:06 reg3 done: test_staffroom 81/81 (pre-bark build), test_faculty_look 50/50, test_sr_migrate 24/24 (both on the bark build). Barks committed; final test_staffroom + guards + bark probe running.
- 07:12 walk2/LIVELINESS.md written (3 implemented, 9 listed). Back-turned foes rarely bark (touch-fight first) - listed as idea 9.
- 07:16 final on d3d4762 build: test_staffroom 81/81, guards 4/4 ok. Done; no bump/push.
- 07:25 built the 7 approved additions (8f0db6b). test_faculty_added.py (new) running.
- 07:33 test_faculty_added 18/18 (ptable spot enlarged to 66px tall so every tag is >=44px on screen). Flyer/coin CSS drawings rendered wrong -> painted world/sr_flyer.webp + sr_coin.webp (paint_props.py). Re-running.
- 07:44 c9ed3c4: flyer/coin now painted webp props (coin moved clear of Ryo's stand point); added test 18/18 re-shot. Final regression reg5.sh launched (tsr, look, migrate, hh, rooms, guards, 1x 4x-perf pair).
- 08:24 reg5 on final code (index.html 17ca18cb): test_staffroom 81/81, look 50/50, migrate 24/24 (reg5's run hit a Page.reload timeout after 19 passes; a standalone re-run passed), hh_test 125/125, test_rooms 22/22, guards 4/4 rc=0, test_faculty_added 18/18. One 4x perf pair (perf_4x_final.json): fps 59.5-60 on both; heat live/branch: staffwalk 71.4/63.5, staff 17.8/16.2, ent 18.9/18.6, print 19.9/15.8, prin 15.6/17.0. 13 added_*.png in walk2/.

## aoi-front (branch aoi-front, nothing pushed) - regular ambush animations v2 (Dec 8 2026)
- Moves (tools/takedown/amb2.js, wired into index.html as @@FFF_AMB2 by wire_amb2.py): Aoi FRONT = Sekiro counter (enemy lunges + swings first, she steps off-line and spins, two sheathed-hilt thrusts: gut then chest). Aoi BACK = hilt flash, enemy arches and locks up as one piece, 3-5 frame beat, push-kick, face-down fall in one piece. Ryo FRONT = very deep wide lunge held frozen, enemy hairpins round the fist, thrown above Ryo's head and over, drops behind, then Ryo stands cocky. All three have SIDE / UP / DOWN versions from one 3D pose set (view system in amb2.js), chosen by ambVdir.
- Alley Cat unlock flag SAVE.gsk.alley still replaces the BACK ambush only (acTapUp -> opnTD); the front never changes. AMBS.alley / FFF_TD3 untouched.
- Fight handover: the real sprites come back under the canvas at idle-like final poses, the canvas fades over 120 ms (no hunched->upright pop).
- Ryo BACK = DOUBLE AXE HANDLE from behind (axe-ref/BEATS.md, Undertaker on Bret + Vegeta on Recoome), ~760 ms: step in (0-120), clasped hands rise and cock behind the head with a lean back (120-220), hold (220-300), fast downswing with a white smear (300-380), contact on the upper back/neck at f11 with a 120 ms freeze, he folds and drops face-down in one piece (500-640), Ryo squares up (640-760). Grounded, no Flame. Side/up/down. (The earlier lariat stand-in is replaced.)
- Hit-stops: 280 ms (Aoi front, Ryo front, Aoi back hilt hit), 120 ms (Ryo back), 70/60 ms small ones; sting 'amb2f' 120 ms / 650 ms. All under Alley Cat's 330.
- Limb angles are inferred from the beat notes, not traced. Front ambushes only ever give the fight outcome in game (ambFx KOs only from behind); the KO fall versions of Aoi/Ryo front exist in the animation but are not reachable by the current level-gap rule.
- Review videos: review/v2/ (zoomed camera, 1x + 0.5x side). Route cases run one at a time, all 6 OK.

### aoi-front v3 (2026-12-08)
- Review videos: /workspace/aoi-front/review/v3/ (12 x _1x + 4 side _0.5x, 390x844), contact sheets at 15 fps in review/v3/chk/ (+ 30 fps move sheets for Ryo back).
- Recorder (tools/takedown/ingame_amb2.py): in-game zoom (ZOOM=3.0, chars ~30% of height), fixed camera on the pair (W.camFocus + c2lesBusy), PANU env eases the camera toward the fall after the strike, magenta strike marker for trimming. Clips trimmed in post (drop notice-bubble pre-roll, end before the fight-transition wipe).
- amb2.js: Ryo shading lift (limbs/outline readable), Ryo front V-fold + airborne arc above Ryo's head, Aoi front two-tone spin smear, Ryo back = double axe handle (arms straight up, fists joined over the head, ~8-frame hold, upright chop), back-KO falls drift off the striker's line in up/down views, RYOB lateral offset -36 in up/down.
- Route cases: 5/6 OK first pass; "aoi fight left 1 1" flaked (regular) then passed on retry (alley_td3) - same pre-existing flake.

- v3b (02:10): Ryo back hold reworked for in-game scale (arms locked up a touch forward, shrug sy 40, yaw 0.32, bright painted fists 7 frames), KO end fades the last painted pose over ~6 frames (amb2_block.js), side PANU 30.

### aoi-front v4 (2026-12-08)
- Fight-start = impact: amb2_block.js snapStart() at M.snap (Aoi front: 2nd-hit jolt-back, no floor; Ryo front: fist contact in the air; Aoi/Ryo back: floor hit + getUp() of the battle sprite). 80 ms hit-stop, WAAPI push-in (ZS 1.3, ~150 ms, anchored at the victim; whole-body middle when he lies on the floor), time 0.2x easing back, enemy afterimages (ghostSpawn/ghostDraw), shockwave rings every PUL=0.24 s, battle transition fires on the last pulse (~1.0 s after contact). No B/W kill effect.
- Grunt: ambGrunt(buf) = Web Audio delay 0.24 s, feedback 0.45, lowpass 2600 Hz, ~4 repeats, honours AU sfxOn/sfxVol. Sounds embedded (base64) and decoded ahead (gruntLoad polls until the audio context exists): normal male = grunts/2_ugh-punched, heavy male = grunts/6_heavy-hit-grunt, female = grunts_f/4_strained-grunt. Build from the enemy rig (gruntKind: vicOf -> VARS.S.shX; FEM id list -> female; THICK ids / shX>=24 -> heavy).
  Ch1: bully1 = normal, bully2 = heavy (shX 27), bully3 = female (BULLY3 build, shX 15), bully4 = normal.
- Ryo front: enemy curls forward around/under the fist, legs tucked, tilted face-first (RVK keys, fEnd 17, snap 9).
- Feet in up/down views of Ryo back: RA.FBSHOE makes shoeRA draw front/back blocks (down = front-facing, up = back-facing) for both figures. Aoi back up/down: SL() puts her on the enemy's line so the kick lands on him.
- v4 final (06:50): Ryo front fight snap moved to f11.5 (curl keys 11/12.5/15.5/19, air 20/44/48/30) so the battle starts with him airborne in the curl under the fist; contact keeps a 100 ms hit-stop at f9. Re-wired index.html (wire_amb2.py) - NOTE: amb2*.js edits only reach the game after wire_amb2.py.
- Grunt probe in game: all 3 buffers decoded at boot (normal 0.43 s, heavy 0.55 s, female 0.31 s), bully1/4 normal, bully2 heavy, bully3 female.
- review/v4/: 12 x _1x (fight-start versions) + grunt_echo_preview.m4a (normal, heavy, female); 30 fps move sheets review/v4/chk/*_move30_{a,b}.png. All recordings ERR 0.
- Route suite: 5/6 OK first pass, "aoi fight left 1 1" flaked, passed on retry (alley_td3 OK, err 0).
- v4b (07:05): Ryo front: enemy much higher at the snap (air keys 10/38/64/68/42, snap f12) + a soft floor shadow under him (airShadow); up/down views: the curl angles off 84 units to one side and draws on top of Ryo (S.vicTop) so he is visible beside him. KO clip review/v4/ryo_back_side_KO_1x.mp4 (enemy fades lying on the floor, no standing ghost). Getup sheets review/v4/chk/*_getup30.png: all clips are ~6.2 s, the getup starts ~3.1 s in and a 2.5 s hold follows, so no extension was needed.
- v4c: Ryo front punch: enemy knocked ~50 units clear of Ryo (rx -22/-40/-48/-54, lean 1.05-1.25) so he is curled over the fist above/behind Ryo; pale rim (offset silhouette under him) keeps his outline off Ryo; afterimages x0.4 (M.ghostA); up/down views: he tumbles to face the drift direction (yaw -1.3) so the curl/tuck reads in profile. Combo: review/v4/combo/ryo_front_3views.mp4.

## opener-v2 (branch opener-v2 off hanabi-ryo, nothing pushed) - overworld Special opener preview (Dec 17 2026)
- Review pack: /workspace/hanabi-review/opener-v2 (Ryo 4 men real/half speed, Ryo 7 men, Aoi 4 men real/half speed, frame sheets, stills 01-20,
  camera_push_tremble_proof.png, perf_*.json hi + raw lo, perf_lo_6s_model/ split.py logs, refs/).
- sprite_check: ryo_op2 + 10 outfits, aoi_sks + 10 outfits, hbr_* (30 sheets) 0 FAIL, 0 exempt.
- Hi tier (390x844 DPR3): Ryo 59.5 fps, Aoi 59.0 fps, worst frame 33.4 ms (3-4 frames over 25 ms per move).
- Low tier, iPhone 6s model (tools/p6s split.py from gate-v6multi): Ryo 25.2, Aoi 24.4, Ryo 7 men 24.3 fps vs 25.3-26.4 for the idle town
  in the same runs; the worst frames are at the hard cut into the world (135-280 ms modelled). Below the 30 fps floor, still open.
- Open: Aoi's Senko sheet standing frames measure 47.7 px vs 50.7 px overworld (a straight rescale trips C7 on the raised-sword frames);
  the 7th man is left out of the fight (the wave system takes 3 + 3); two of Aoi's men land partly overlapping.
