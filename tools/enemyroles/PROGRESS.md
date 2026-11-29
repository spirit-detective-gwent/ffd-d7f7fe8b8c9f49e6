# v6568-enemyroles (Erik t840u) — READY
Ch1 enemy battle roles so NG+ Sync Break matters for Ryo. Branch off v6567-rc b7a09ec (syncbreak 7000d1b already in rc).
- Hothead (bully1/g, Taunt) = SHIELD; Bruiser (bully2/g, Haymaker) = SHIELD
- Sukeban (bully3/g, Gang Up) = ATTACKER; Shun (bully4/g, Double Jab) = ATTACKER
- HP and decks untouched (hpcurve owns HP; enemyid freezes decks at 19 attack per cycle).

## What changed (index.html via tools/enemyroles/apply_roles.py, idempotent)
- `SB_TYPE1`: bully1/bully1g 'A' -> 'G' (NG+ shield chip, Ryo's break opens Sync Break). bully2 G, bully3/4 A unchanged.
- New `ROLE1`/`ROLE`/`roleOf` + IIFE before `var E = {` (wraps local bindings, same pattern as the v6.5.37 _t37 block), exported on E:
  - `newGroup` wrapper: Shields open with Guard 2 (grunts 1). Attackers 0.
  - `resolve00` wrapper: a Shield's Cover Up adds +1 Guard (2 -> 3), log "Shield: +1 Guard (3)".
  - `cardScore` wrapper: Shields +1.4 to a guard card while Guard < 3, attacks -0.3 (slower); Attackers guard x0.45 unless under half HP, attacks +0.6.
- Codex blurbs for bully1-4 now open with "Shield." / "Attacker." (enemyid blurb substrings kept).
- Applies in a first run and NG+. Sync Break itself still only in NG+ Ch1 (b.sbC1).

## Status
- [x] engine + codex, inject script
- [x] tools/enemyroles/t_roles.py 30/30 (engine, AI flavor, difficulty sim, first-run + NG+ battles)
- [x] enemyid 133/133, syncbreak t_sb (Gouki GA, trio, first run), verify_wired PASS
- [x] perf vs live 2e63b0c (review_enemyroles/perf)
- [x] stills in /workspace/v6568/review_enemyroles/
