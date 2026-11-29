# v6568-noguard (Erik t902u) — WIP
Off live v6.5.67 5a2a5ab. Shield types (Hothead, Bruiser + grunts) start with NO opening Guard, like Ch2.
Shield = plays guard cards (Cover Up) more often, that's all.
## Plan
- [ ] remove opening Guard (newGroup wrapper, dueJoin wrapper = mid-fight joiners / alley join)
- [ ] remove Shield Cover Up +1 bonus (Ch2 parity: "that's all")
- [ ] codex shield text, apply_roles.py (fresh + migration), t_roles
- [ ] check Ch2 shields (SB_TYPE G) open at Guard 0
- [ ] tests: t_roles, enemyid, syncbreak, markers
