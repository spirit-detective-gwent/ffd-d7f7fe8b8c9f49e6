# v6568-stealth (Four Corners street takeovers as stealth ambush)
Worktree /workspace/v6568/stealth, branch v6568-stealth from v6567-rc b7a09ec. Merged v6568-crewpose d03b4da (fast-forward) for the crew smoking add-on.
No bump, no push.
## Design (Erik t797u/t798u + steering)
- Solo posts (no pairs), same enemy count per street; 4 distracted poses: smoke, phone, snack, music. Glance-around timing.
- Flip (Nails' lieutenant) gives the tip line.
## Status
- [x] worktree + crewpose merge
- [x] scout/before stills (stealth_shots/before_*, after_*)
- [x] FFF_SK module injected inside the world closure (after C2BG_END): solo posts, facing cone, spot/ambush, no chain aggro, 4 poses, glance
- [x] live check: back approach -> solo back ambush (amb side back, 1 man); front run-in / in-cone -> spotted head-on solo fight (no opener)
- [x] Flip tip line (NAILS_NEXT bat/dep)
- [x] crew smoke hook on lean posts (zones west/door, i==0)
- [x] quest chain live check: west w1->w2->clash, hotel 6 posts->desk, wall->paintFin, waga w1->w2->clash, lookouts 3->corner won
- [x] test_stealth.py 101/101 PASS; verify_wired PASS; ch_smoke PASS (re-run after lookout move)
- [x] 4x perf vs live 2e63b0c: every takeover walk 50+ fps, street fight 55+ fps, heat ≤ +5. Table in tools/stealth/perf_4x.json and review_stealth/perf_4x.json (waga2 + fight are paired retakes; first waga2 walk had auto-started a fight on live).
- [x] media to /workspace/v6568/review_stealth (list in tools/stealth/MEDIA.md)
## Notes
- sk.js gotcha: every top-level wrapper var needs a unique name (st0 clash made c2v2Street call ambStrike).
- re-run tools/stealth/inject.py after every sk.js edit.
