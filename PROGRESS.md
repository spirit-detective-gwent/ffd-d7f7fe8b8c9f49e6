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
