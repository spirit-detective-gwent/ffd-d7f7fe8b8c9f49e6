# v6568-alleyjoin progress

Branch: v6568-alleyjoin off v6567-rc. Worktree: /workspace/v6568/alleyjoin. No version bump, not pushed.

## Goal (Erik t772u / t773u)

Ch2 alley join (backing Nails / the Punks at the west-side border, then joining). The lieutenant is Flip (n13flip). The crew spokesman is a Sukajan Punk (c2_punk). Rebuild the awkward handshake as two cinematics:

1. After the fight, the spokesman walks in from off-camera (no pop-in, no handshake). Join them / Walk away.
2. On YES, a cut through black; the spokesman is removed while the screen is black (t773u: no walk-out needed on yes, just gone when the camera starts up the alley). Camera starts on Flip up the street and follows him down. Ryo asks who he is; Flip's existing MGS-style intro card plays; the scene continues as before (Arcade. Follow me.).

Walk away: he walks off-camera naturally. Flags unchanged (run_fac, n13=cut/meet, lockAsk, icard).

## Done

- Feature in index.html (FFF_NALLEY + 13u cutStart). CHAR_INTRO.n13flip added (Flip / Nails' Lieutenant / "Nails speaks through him.").
- t12_handshake.py updated for "Join them" / no hand-clasp; walk-away exercised.
- Harness: tools/alleyjoin/run_flow.py, analyze.py, t_resume.py, perf_cine.py (untracked).
- Happy-path logs: yes, no, other-crew (Hustlers), mid-cut resume all release cleanly.
- Lane (America/New_York 22:50-23:07): markers PASS, t_resume PASS, na_t11 PASS, verify_wired PASS, ch_smoke PASS, s2 167/167, no_old_art PASS, c2intro_e2e PASS, escint 20/20, gangcam 40/40, rcfix 31/31. na_t13 first run timed out under load; retrying.

## Next (this resume)

1. Write this PROGRESS.md and commit it. DONE (ac9de48).
2. Wait for / retry rcfix + na_t13. rcfix 31/31. Retrying na_t13 (first run timed out under load).
3. Run perf_cine (fps + heat at 4x vs live 2e63b0c). Waiting on rcfix so we don't stack Chromium.
4. Cut review mp4s + name-card stills into /workspace/v6568/review_alleyjoin/. DONE. See INDEX.md there.
5. Add a HANDOFF.md note (no version bump). Final commit and report.

Tip: ac9de48 plus perf_cine.py incoming.
