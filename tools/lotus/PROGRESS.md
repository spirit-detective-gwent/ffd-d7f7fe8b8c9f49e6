# sun1-lotus (Erik t992u): Sota's Blue Lotus drew bald
Branch sun1-lotus off a9f63ee, worktree /workspace/sun1/lotus. No bump, no HANDOFF, no push.
- [x] before shots (shots/lotus/*_before.png)
- [x] cause: CHAL looks named old renderer styles/hairs (gakuran/sailor/suit/hoodie, ''/pony/curly/spiky/shaggy) that the hhsp redraw dropped -> all 6 Ch1 challengers bald + generic body
- [x] fix: looks removed (data.py, chal.json, index); setupMatch applies HH.look as colour-only; MIRROR accent colours for same-fighter matches; Ch1 deck labels use current fighter names
- [x] test tools/lotus/test_challenger_looks.py 36/36 (live 18/36)
- [x] after shots (shots/lotus/*_after.png, *_before_after.png, all6_challengers_before_after.png)
- [ ] regressions: test_challengers.py, test_hhsp.js, smoke_hhsp.py
