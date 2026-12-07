# v6.5.80 release candidate (nm-arc-int) — NOT published, never push (Erik's OK needed)
Base: nm-arc-int 5f04051 (e4b0582 ch2-xp + ledger). Box clock is UTC; times below ET. Mirror: tools/rel6580/NOTES.md (committed).

## DONE
- suits-redraw: 1x rerun counts recorded in tools/suitsredraw/NOTES.md, commit c4a7525 on suits-redraw.
- Merges (all --no-ff, in order): 4442918 jin-arc a2a4f1c (clean) | 86b8f0e flip-redraw 50d87e8 (clean) | fe242b7 casino-arc bf4c0d9 (clean) |
  3e34769 flip-portrait bedf94a (clean) | 86b3b54 suits-redraw c4a7525 (clean) | c918fb9 punks-redraw c3479ea (clean) |
  56e2ee0 boss-redraw 6f205d0 (1 conflict: tools/yk/test_no_old_art.py NEWBASE regex, resolved as the union n13flipR + mb2_arcadeB/chinpira1B/mb2_gameKB).
  index.html auto-merged every time (no conflict in the marked blocks).
- Every apply.py rerun on the final file in build order (jinstreets, jinbase, casino, flipredraw, suitsredraw, punksredraw, bossredraw): byte-identical result.
- Marker counts: JS_BEGIN/END, JB_BEGIN/END, CA_BEGIN/END, FFF_FLIPR, FFF_SUITR, FFF_PUNKR, FFF_PUNKR_ENGINE, FFF_BOSSR BEGIN/END = exactly 1 each.
- ch2-xp survival: all 105 non-empty lines e4b0582 added to index.html are still present (CH2XP v1 blocks A+B intact).
- Bump: tools/rel6580/bump.py (3 anchors): FFF_BUILD v6580 (wUrl world/*.webp?v=, pose/?v=, backdrops), title vtag + #ver v6.5.80; 0 'v6579' left in index.html.
  Notes: portraits/*.webp URLs carry no ?v (unchanged behaviour; GitHub Pages max-age 600 s, so the new Flip/Tetsu/Genji faces show within ~10 min).
  Boss special poses: first load ?v=v6575 then FFF_BOSSR reloads ?v=boss1 (new key, never cached on live).

- Play-through (release/pt/route.py + cases_route.py: ca_suite with one continuous Nails'-route save; CASES=route) at 4x: 44/44, 0 console errors
  (lesson -> Cheap Shot -> pitch backed -> casino -> corridor sneak -> ck2..ck5 -> Tetsu, Flip bursts in -> ledger -> stock room / Hold / box -> Flip -> stock out -> Nails door -> Genji turn-in 4 medallions + decode). Scooter not touched.
- Back-room overworld check (release/probe/ckprobe.py): every Suit in ckback is c2_suitN1/N2, Bouncer bouncerN, Dealer ck_dealerN, Tetsu chinpira1B (all ?v=v6580).
  Only the Club Hostess is ck_hostessK (not in the Suits redraw scope). Close-up: shots/ckback_overworld_suits_closeup.png. No fix needed.
- a9ef810: no_old_art_gangs allow-list accepts mb2_gameKB_* (merge gap: suits-redraw's gangs test predates boss-redraw's Jin names; 42 false findings at 4x). 1x after fix: 6 findings, all mb2_depotM_* (known).
- Stills in release/shots/ (battle_*, bt_*, route_*, dialog_{flip,tetsu,genji}_portrait.png, ckback_overworld_suits_closeup.png).
- Suites (release/test laneA/laneB, 4x, SITE=wt): see Results below.

- bc89489: merge fix: casino Hold override (beats.js) now wraps flip-redraw's CFG.n13flip with a ctx.caHold getter (Rag and Bone 6x2, Guard 2+ in the Hold only).
  Was the cause of ca_all 262/263 h:flip_red_rag. casino apply.py reproduces index.html; all 7 apply.py byte-identical. ca_hold_1x 87/87, flip_battle_1x 10/10, ns_t_a_1x 16/16.

- 4x verdicts so far: jb_all / js_ne / gb_all exit 1 = Page.goto 30 s timeouts (box load), 0 CHECK FAIL before the timeout -> 1x reruns (test/rerun3_1x.sh, pid in rerun3.pid).
  depot exit 0, errs 0, console 0. ca_all full rerun on bc89489 at 4x: test/laneC.sh (summary_C.txt).

- pt4x_tk 25/26 + 1 finding = both known (Neon Game Center seal taken; Ch1 mb_art late-dialog flake); 'no page errors through the whole run'. door_1x 9/9.
  route_1x 44/44. gs_hr 32/32, gs_ww 31/31.

- ca_all_fix (4x, bc89489) 263/263. jb_all_1x 153/153. gs_bt 50/50. rounds/force/fin/bag3 0 errors. tk_staged P4 / tk_masa 15/20 / nt 37/47 = known.
  land_ms_* 13/13 x4, land_gs_ud/wc/ww 28/28. land_ws 36/37 (exc:clean = Page.reload timeout), land_gs_hr 27/28 (orphan cone gsh_d2), land_gs_bt goto timeout -> 1x (test/rerun4_1x.sh).

- FINAL (tree bc89489 + NOTES; code identical to bc89489): gb_all_1x 118/118, js_ne_1x 38/38, land_ws_1x 37/37, land_gs_hr_1x 28/28, land_gs_bt_1x 29/29.
  ni_indoor 47/47, ni_tk 34/34, ni_place 58/58, doors_B/H 0 errors, no_old_art 0, punk/suit/flip battles 16/16, 17/17, 10/10.
  Other 4x lane B suites all passed (ws_*, ms_*, ns_t_*, gs_*, land_ms_*); ws_walk_1x 3/3 earlier.
  Known-stale only: tk_staged (P4 by design), tk_masa 15/20, nt 37/47, pt4x_tk 25/26 (Neon Game Center seal + Ch1 mb_art flake), no_old_art_gangs mb2_depotM_* only.
- Final 4x Nails'-route play-through on the final tree (test/route_final.sh): 44/44, noerr:route [] (0 console errors).
- VERDICT: GO (no regressions; the one real merge issue, caHold/n13flip, fixed in bc89489). NOT published.
