# v6568-enemyroles (GGD, Erik t840u)
Ch1 enemy battle roles so NG+ Sync Break matters for Ryo.
- Hothead (bully1/g, Taunt) = SHIELD; Bruiser (bully2/g, Haymaker) = SHIELD
- Sukeban (bully3/g, Gang Up) = ATTACKER; Shun (bully4/g, Double Jab) = ATTACKER
- HP and decks untouched (hpcurve owns HP; enemyid test freezes decks at 19 atk/cycle).
## Status
- [ ] worktree off v6567-rc b7a09ec (syncbreak 7000d1b already in rc)
- [ ] engine: ROLE1 table, shield guard/start guard, AI flavor; SB_TYPE1 bully1 -> G
- [ ] codex Role lines
- [ ] test tools/enemyroles/t_roles.py (normal + NG+)
- [ ] regressions: enemyid, syncbreak, verify_wired
- [ ] perf vs live 2e63b0c at 4x
- [ ] stills -> /workspace/v6568/review_enemyroles/
