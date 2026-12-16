# GGD-360 autosave reliability

- Rolling autosaves: fff_world = newest, fff_auto2 / fff_auto3 = the two before it (safe write each). A checkpoint save is always kept when replaced; a plain autosave moves down when the last move is 4 min old. First run keeps the existing save as the first older autosave ("Before the update", key fff_auto_v).
- No forced save in svPendTick any more: a waiting autosave waits for calm (svBusy, svFoeLock, alley/danger).
- Checkpoints (Ch2 on): base entrance, boss door (c2LmBoss, dshut/sentoK/ckoff), takeover choice (dialog Shake on it / Commit to). Never inside an alley (GGD-350). Hooks: intGo, c2LmBoss, dialog wrappers + CKP.cp in the save module.
- Save on visibilitychange(hidden) / pagehide / freeze when calm (svFlush, existing).
- Autosave indicator: #svFlame (cel flame, bottom-right, no text, ~1 s flicker then fade). The Saving/Saved pill (#svInd) is for manual / slot saves and messages only.
- Load Game (title): OLDER tab on the Autosave row opens "Older autosaves". Not added to the in-game Saves pane.
- Tests: test_ggd360.py <worktree> [port] --shots DIR (SECT=ABCDEFG). mockups.py makes the staged mockup stills.
