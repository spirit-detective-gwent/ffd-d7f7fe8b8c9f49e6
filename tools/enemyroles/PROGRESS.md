# v6568-noguard (Erik t902u) — READY
Off live v6.5.67 5a2a5ab. Shield types (Hothead, Bruiser + grunts) start with NO opening Guard, like Ch2.
Shield = plays guard cards (Cover Up) more often, that's all.
## Done
- [x] removed the newGroup wrapper (opening Guard 2 / grunts 1) and the dueJoin wrapper (mid-fight joiners, alley/lane joins)
- [x] removed the Shield Cover Up +1 (resolve00 wrapper): Cover Up is a plain Guard 2 for everyone, like Ch2
- [x] kept: ROLE1 table, AI flavor (cardScore: Shields favor guard cards while Guard < 3, Attackers swing first), SB_TYPE1 G/G/A/A in NG+
- [x] codex shield text: "Shield. No opening Guard, but he plays Cover Up more often: crack it with Pierce."
- [x] apply_roles.py: fresh install writes the new block; on a v6.5.67 index it swaps the old block + codex (idempotent)
- [x] Ch2 shields checked: every SB_TYPE 'G' foe (c2_suit/g, c2_boso/g, bouncer, mb2_sento, mb2_depot, mb2_game, c2_boss) opens at 0; no code grants them one
- [x] t_roles 32/32, markers 41/0
- [x] enemyid 133/133; syncbreak t_sb: NG+ Hothead + Bruiser windows open, Gouki GA, trio G/G/A, first run none — READY (not bumped, not pushed)
