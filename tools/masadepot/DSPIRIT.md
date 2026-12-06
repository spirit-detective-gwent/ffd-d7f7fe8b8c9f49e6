# Dark-spirit pass (FFF_DSP) — next update

Source: `tools/masadepot/dspirit.js`, injected by `apply.py` after `/* CHAL_END */` (inside the world closure), plus a
4-line `DSP_UI` shim right after `root.FFF_UI = {...}` in the battle closure.

- Reuses the v4.24 `spiritWisp` and the Ch2 `sealSmoke` / `c2Smoke`; no new effect, no new loop (frame work rides `c2Frame`).
- Source gets no leaving-spirit effect: `enforcer` (Ban), `hb_enf`, `hb_guard`, `hb_guard2`, `c2_boss` (Kagerō), or any
  fight with `c2ban` / `enfDoom` / `hbF` ctx. Ban's CH2BAN aura is untouched.
- Boss bases: map wisp over the beaten boss + a regular-guy line + a hat-and-coat memory of "a man who offered me a deal"
  (never named): Gōda (shared flow, before "Not the medallion" so the bond question stays last), Masa (FFF_S2P5.VO.wonFight),
  Jin (FFF_S2P6.VO.gcWon and the shared flow), Nails (shared flow). Flags: `c2S().e.dsp.out_<k>`, `mem_<k>`.
- Calm crew after each seal (existing full-body map sprites, max 2 per room, Talk lines): sento / sentoU / sentoK,
  gc / gcback, the shared-flow rooms (arcade, game, sento, depot) from their first two guard posts. Depot rooms keep
  FFF_MDEP's own calm crew (two lines rewritten).
- Genji: unchanged.
