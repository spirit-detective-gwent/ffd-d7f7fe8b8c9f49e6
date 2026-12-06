# casino-arc NOTES (branch casino-arc off jin-arc a2a4f1c, worktree /workspace/casino-arc/wt)

## DONE / NEXT
- DONE: S0 audit (6a32e43). S1 scaffold (ca.js core + beats.js + paint.js, apply.py patches tk tollLive -> false when FFF_CA.on()); d3 casino line on all paths (NB.d3 = JB.D3 + CA.CASINO, d3R.fierce replaced); FFF_TK_CHEAP=1 (no first-medallion Cheap Shot); Cheap Shot explain text. Test: tools/casino/test/ca_suite.py CASES=boot 9/9, 0 errors (runner /workspace/casino-arc/test/run.sh CASES SPD TAG).
- NEXT: S2 casino debrief scene + secret lesson + Who Backs Us? choice (beats.js).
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
