# v6568-staffroom (GGD-107) — PROGRESS

Branch v6568-staffroom off 5a2a5ab. No version bump, no push.

## Plan
- hh.js (tools/hh, re-injected by tools/hh/inject.py): Sota moves to the On-Call Room (INT.hstaff), sofa seat [255,532] (mock approved in review_sota_quest).
  FF8 talk: gossip + game line -> Latest gossip / Tell me about the game / Later. Game option starts hh_q (h.tip), map pin, annex unlock.
  Console now in the annex faculty office confiscation box. Bring it back -> Sota teaches (h.taught) -> first match.
  Rin c1a, Haru c1b, Kaito cmus, Yuto train. Glitch stays in Showers.
  Erik t919u: until h.taught, no challenger shows gold ring or Play; they talk normally. After: rings + Play for all.
- tools/staffroom/sr.js between /* SR_BEGIN v6568-staffroom */ ... /* SR_END */ (after HH_END): annex = 6 rooms, dg 'staff', generic dg roamers.
- tools/staffroom/paint_annex.py: room art + On-Call re-letter.

## Old saves (t919u)
- h.beat.sota already -> taught = 1 (quest done, everything unlocked).
- h.own but no Sota win -> tip/ann treated done; quest sits at "Bring it back to Sota"; gold rings/Play wait until he teaches. Earlier wins/stars kept.

## Log
- Old Sota tip only (h.tip, no handheld) -> key granted (doors open), quest at step 2.

## Erik t921u (key)
- Annex doors (staff_w / staff_n) locked with a message until Sota gives the quest. His "game" lines: he swiped the janitor's key
  ring key; toast "Got: 🔑 Staff Room Key"; Journal step 1 + prog line show the key item. h.key opens the doors (srKey()).

## Log
- [x] 1 art: world/sr_{hall,office,vp,copy,meet,lock}.webp (paint_annex.py), int_staff + int_hall_sdoor re-lettered "On-Call Room" (80d1d33)
- [x] 2 hh.js: rooms, HH_CHAT normal talk, t919u gating (hhMarked needs taught, phHome Handheld after taught), Sota FF8 menu + key,
      pickup lines, journal 4 steps / v640 / questTargets pins, old-save migration in hhS, tags in non-dg rooms (80d1d33)
- [x] 3 sr.js + inject.py (idempotent: byte-identical second run), restore-inside, hall Yuto steps aside after Track Lanes (a319114)
- [x] 4 test_staffroom.py (playthrough, placement, gating, old saves, locked/open, restore) — 73/76 first full run, 3 test-side fixes
- [x] 5 test_hhplace.py updated to the new room table
- [ ] 6 regression lane (staffroom_tests/run_reg.sh): markers 41/41 ...
- [ ] 7 perf_staffroom.py 4x fps/heat vs live 5a2a5ab
