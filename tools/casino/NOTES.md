# casino-arc NOTES (branch casino-arc off jin-arc a2a4f1c, worktree /workspace/casino-arc/wt)

## DONE / NEXT
- DONE: S0 audit (6a32e43). S1 scaffold (ca.js core + beats.js + paint.js, apply.py patches tk tollLive -> false when FFF_CA.on()); d3 casino line on all paths (NB.d3 = JB.D3 + CA.CASINO, d3R.fierce replaced); FFF_TK_CHEAP=1 (no first-medallion Cheap Shot); Cheap Shot explain text. Test: tools/casino/test/ca_suite.py CASES=boot 9/9, 0 errors (runner /workspace/casino-arc/test/run.sh CASES SPD TAG).
- DONE S2: beats.js quests (cq2_ca_lesson 'The Rest of the Trick', cq2_ca_casino 'Tetsu's Ledger', cq2_ca_heist 'The Toll Comes Due'), markers via c2QT/c2LocksT (CA.TGT), journal rows; e.ca.s: night -> talk -> pitch -> open. Lesson in nback at night: 2 Leopard Punk HPC posts (ca_ln_0/1, cones, ROT), Nails NPC at the box, Watch spot ca_peek; 3 drills, between peeks Ryo must step 140 px back + 6 s; caught = HPC front fight, Nails "Who's out there?", notch kept. Cheap Shot granted on the 3rd (banner 'Learned from Nails. He doesn't know.'). Who Backs Us? via dialog() choice (CA.choose, bondopt look); pitch at the booth (c2LmBoss arcade wrapper): 3 picks, 2 good = back 'yes', else 'no' (final). Nails' old own-medallion hand-over blocked on this route. Test hook root.FFF_CA_PICK. ca_suite boot,lesson,lesson_pitch,pitch_yes,pitch_no 4x = 60/60 checks, 0 errors (one stale check removed).
- DONE S3: new P6 room 'cadoor' (Club Kitsune · service corridor, 900x1100, code-painted in paint.js: BACK ROOMS door, rota board, panel, crates, kegs, lockers) in front of ckback. club staff door (ckStaff wrapped -> staffDoor) offers: 'Nails sent me' (backed only), Talk (2 picks, both good; a loss closes Talk for good), Sneak (-> cadoor). Corridor: 2 Suit posts ca_g_0/ca_g_1 (solo, cones) + 2 wall cameras (DOM .cacam, ticked in CA.FRAME only inside cadoor; 0.6 s in cone -> HPC.spot). Spotted = HPC front fight, 1 Suit + 1 joinIn round 2 (2 total, cap 3) and e.ca.alert=1 (S4 uses it). Door spot ca_bk_door -> ckback (ck1 pre-cleared). Corridor fights use the c2_club backdrop (FFF_C2BT.room wrap). ckoff: P6.OPEN.ckoff -> false on Nails' route + CA.ACT.j6_e_ckoff 'bolted from inside' line. Tests cases_s3.py; S1-S3 together 77/77 at 4x, 0 errors (sneak/spot/cam fixed by waiting for 'cas:corridor:radio_done'). Stills: shots/001_s3_club_floor, 002_s3_corridor, 00x_s3_corridor_spotted_fight, 00x_s3_camera_spotted_fight.
- DONE S4: ckback on Nails' route (beats.js S4). Alert (e.ca.alert) adds 1 Suit to ck2..ck5 (ck2/3/4 -> 3, ck5 -> 2; cap 3). Tetsu (ckPunkIn/ckAfterPunk wrapped only while casLive): quiet = Club Dealer joins round 3; alert = round 2; backed (back 'yes' && !betray) = Flip + 2 Leopard Punks (code sprites n13flip/c2_punk, existing Flip portrait) burst in at the side door, dealer "taking a nap", Tetsu fights alone. Betrayed first = not backed. Tetsu is named (e.ckNamed + c2MaskTetsu), hard and unrepentant, never names Ban ("The coat only holds the door for him"); no medallion. Reward: e.ckSlip/ckNamed/punk1, e.ca.ledger, KEY ITEM 'Tetsu's Ledger', bond c2_ledger (BOND_Q/BOND_TXT/BOND_MID added), QC closed, pager gear. Tests cases_s4.py (tet_quiet/alert/backed/betrayed, back_alert/quiet) 6 cases, 57 checks pass at 4x, 0 errors. Stills: shots/s4_tetsu_office, s4_tetsu_flip_bursts_in, s4_flip_wants_the_book, s4_tetsu_the_coat_holds_the_door. Still names are now stage_label.png, overwritten each run (ca_suite shot()); dialog stills via shot_line(needle).
- Known leftover (S6): the old post-ck6 'back:punk' Talk tag line ("Jin owns the club") is pre-existing; reword on this route in S6.
- S4 full set rerun together (Dec 6 3:13 PM ET): tet_quiet/alert/backed/betrayed + back_alert/back_quiet = 53/53 at 4x, 0 errors.
- NEXT: S5 heist (plan, approved):
  1. FIRST: live() must not end when seal_arcade is set by the door fight; the casino stays open after a betrayal-first order (live = nailsRun && d3 && (!seal_arcade || e.ca.betray)).
  2. Way in: while QH is open, the arcade's door to Nails' back room ('ns_back_door') leads to new P6 room 'castock' (prize stock room, 2 Punk HPC posts) -> new P6 room 'cahold' (the Hold: frozen crews as scenery facing the walls, Flip's chair empty, 1 Punk post) -> nback (box).
  3. Box: take the 3 (nsShrine emptied), Aoi: "He keeps his own on him." Lucky-cat bell = alarm. Times seen on the way in grade the way out: 0 = ghost (1 Punk), 1 = clean (2), 2+ = loud (3, and Flip's Punk joins round 2).
  4. Way out: cahold = Flip LT fight (HPC.LT.n13flip -> 52 Lv8 / 56 Lv9) + 1 Punk round 3, BOSSSPEC CFG.n13flip Red Rag (only ctx.caHold): feint then two hits, read guardup 2. castock = alerted Punks front fight.
  5. Door: Nails at the booth in the arcade; own ctx (caDoor, dgk ca_nails_door, mini mb2_arcade -> boss HP 62 Lv8) + 1 Punk round 3; CFG.mb2_arcade getter swaps to Cheap Shot (tell 'Not Looking', 9x2, read 'still', broke 'CAUGHT LOOKING') only in caDoor. Win via c2Back wrapper: seal_arcade = 1 (his own medallion), e.ca.betray = 1, bond c2_offer, QH closed.

## Flip in the Hold (approved by parent, Dec 6 2026 3:01 PM ET)
- HP = Normal lieutenant HP from the HPC table: 52 at Lv8, 56 at Lv9 (scales with the table on other difficulties).
- 1 Leopard Punk joins on round 3 (2 total, cap 3).
- Special 'Red Rag': a feint turn (tell), then two hits; broken by guard 2 or more.
- Build order: run tools/jinstreets/apply.py, tools/jinbase/apply.py, then tools/casino/apply.py (idempotent; CA_BEGIN/CA_END block).

## Decisions (parent, Dec 6 2026 2:28 PM ET)
1. Canonical back office = the old painted `ckback` (ck1..ck6, Tetsu = ck6, ledger flag e.ckSlip), with a NEW back-door guard corridor in front of it. s2p6's `ckoff` (town door j6_e_ckoff, P6.OPEN.ckoff) is made unreachable on Nails' route.
2. Heist = lighter version: 2 new rooms + nback, Flip in the Hold. The draft's 5 rooms (Stock Alley, Prize Storage, Counting Room, Hold, Lantern Hall) = possible later expansion.
3. OUT of scope: townsfolk/crews waking, Map fade to gray -> for the Tower (GGD-256).
4. Flip's Hold numbers: picked by me, recorded below once built.

## Audit (Stage 0)
Design source: /workspace/goda-plan/NAILS_ROUTE_FULL_DRAFT.md sections 4-8f + revisions at the end.

| Beat | What exists (jin-arc a2a4f1c) | Gap |
|---|---|---|
| Debrief 3 (Jin's medallion to Nails) | tools/jinbase/jin.js §11: D3 / D3R / D3E / A3; slot 3 filled on world:tk:briefed:d3; NS.NEXT_TARGET='arcade' | "Tetsu's club... not my problem" only in D3R.fierce -> make common |
| Old Nails' Toll | tools/takeover/tk.js P4 (tollLive/tollOpen, Chiyo complaint VT.complain, booth pairs TOLL a/b, Nails booth fight, seal arcade, P4c lesson) | must be switched off on this route; lines reused |
| Cheap Shot grant | first rival medallion grants C2S_SET.arc[1]='cheap' (c2sUp); tk.js defers it when root.FFF_TK_CHEAP | set FFF_TK_CHEAP=1; grant at the secret lesson, card "Learned from Nails. He doesn't know." |
| Secret lesson | none (tk.js lesson is a plain mock) | NEW: night, nback doorway peeks (3), patrol between peeks |
| Who Backs Us? / pitch | none | NEW: dialog() choice buttons; 2 of 3 good = agrees; refusal final |
| Casino floor | Club Kitsune 'club' (ck_floor.webp), existing floor suit/suspicion | keep as is |
| Back-door guard + corridor | none (ckStaff -> ckBackEnter -> ckback, ck1 Suit inside door) | NEW corridor room, talk / sneak / spotted (<=3) + alert |
| Back rooms | ckback ck1..ck5 fights (ckFight), ck6 Tetsu (ckPunkIn/ckAfterPunk), ckSlip ledger; s2p6 'ckoff' duplicate office | alert tier, Flip join, Tetsu rewrite (hard, evil, no redemption), bond c2_ledger |
| Heist / betrayal | nback (ns.js, 4-slot box SLOTS depot/sento/game/arcade, exit to arcade) | NEW 2 rooms + Hold Flip fight + alarm |
| Nails door fight | BOSSSPEC.CFG.mb2_arcade Gold Rush Rake | Cheap Shot special only in door fight; bond c2_offer |
| Genji turn-in | c2sGenjiTurn / c2sFifth (CT-R roof, Ban keeps the door); tk.js P4b toll lines; old Tetsu "Ban." line | rewrite decode; 4th slot filled; Four Corners complete |

Reusable: P6.roomDef + FFF_S2P.p6 painters (jinbase/paint.js pattern), FFF_HPC posts (cones, Alley Cat, Cheap Shot drop), jb.js camera/alarm patterns, fight joinIn (cap 3), bondAsk/BOND_Q/BOND_TXT/BANTER, dialog() choices.
XP model (ch2-balance/model.py): tetsu = base 12 fights + c2_ledger; nails = base 14 + Flip lt + c2lm_arcade + c2_offer.
