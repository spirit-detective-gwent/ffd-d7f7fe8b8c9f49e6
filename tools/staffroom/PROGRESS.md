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
- [x] 6 regression lane (/workspace/v6568/staffroom_tests/run_reg.sh, logs in staffroom_tests/logs*):
      test_staffroom 76/76, hh_test 125/125, test_hhplace 166/166, challengers 30/30, rooms 22/22, ngp 104/104, enemyid 133/133, check_markers 41/41.
      hh_test / test_hhplace / test_challengers updated to the new rooms (Sota On-Call Room, Rin 1-A, Haru 1-B, Kaito Music, Yuto Training),
      to chat-first-then-Play, and to the t919u rule (rings after the lesson).
- [ ] 7 perf_staffroom.py 4x fps/heat vs live 5a2a5ab
- [~] 7 perf pass 1 (4x CPU, 6 s samples, review_staffroom/perf_4x.json): staffwalk live 60.0/40.4 heat vs branch 59.8/46.5 (+6.1, outdoor: no new per-frame code, re-check);
      On-Call live 60.0/12.0 vs 60.0/13.7 (+1.7, Sota seated celLoop); Class 1-A 60.0/14.3 vs 60.0/17.2 (+2.9, Rin);
      roamer room: live Cafeteria line had 0 foes (cleared) vs annex office 2 roamers 54.3 fps / 22.6 heat -> not a fair pair; pass 2 = refilled cafe + paired staffwalk.
- [x] 7 perf pass 2 (4x CPU, mean of 2 interleaved live/branch runs, review_staffroom/perf_4x_pass2.json):
      staffwalk live 59.8 fps / 38.3 heat vs branch 59.8 / 40.0 (+1.7, noise: pass 1's +6.1 did not repeat);
      refilled Cafeteria line (3 roamers, same room both) live 45.1 / 53.2 vs branch 48.7 / 42.3;
      annex office (2 roamers) 60.0 fps / 53.0 heat, annex hall (2 roamers) 60.0 / 52.0 — at or under the existing Ch1 roamer room. No new loop.
- [x] 8 review shots in /workspace/v6568/review_staffroom/: 01 locked msg, 01b annex west door, 01c key opens (QUEST UPDATED), 02 Rin chat-only,
      03 Sota "!", 04 Sota choice, 05 game line, 06 Got key + NEW QUEST, 07/08 Journal list/detail, 09 map pin, 10_room_{hall,office,vp,copy,meet,lock},
      11 fight start, 12 office box handheld, 13 Sota "?", 14 first match vs Sota, 15/16 Rin ring + Play after, 17 challenger rooms,
      18_rings_{before,after}_{hstaff,c1a,c1b,cmus,train}; perf_4x.json + perf_4x_pass2.json.
- Merge check: git merge-tree vs nursecart / nopinch / noguard / slowmo / studentpics / nodroppop = all clean (no conflicts). After merging,
  re-run tools/staffroom/inject.py (it runs tools/hh/inject.py, which nodroppop extends with a check) and confirm index.html unchanged.
