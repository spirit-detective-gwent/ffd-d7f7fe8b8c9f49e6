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

## NEXT
9. test_no_old_art + gangs; full suites 4x (SITE=wt) + 1x reruns; play-through; stills
