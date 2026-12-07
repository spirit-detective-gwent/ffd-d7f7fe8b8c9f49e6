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

## NEXT
- lanes A/B to ALL DONE; 1x reruns of non-zero exits (rerun_1x.sh RERUN=...); compare unexpected vs e4b0582; record counts.
