# sun1-lotus (Erik t992u): Sota's Blue Lotus drew bald
Branch sun1-lotus off a9f63ee, worktree /workspace/sun1/lotus. No bump, no HANDOFF, no push.
- [x] before shots (shots/lotus/*_before.png)
- [x] cause: CHAL looks named old renderer styles/hairs (gakuran/sailor/suit/hoodie, ''/pony/curly/spiky/shaggy) that the hhsp redraw dropped -> all 6 Ch1 challengers bald + generic body
- [x] fix: looks removed (data.py, chal.json, index); setupMatch applies HH.look as colour-only; MIRROR accent colours for same-fighter matches; Ch1 deck labels use current fighter names
- [x] test tools/lotus/test_challenger_looks.py 36/36 (live 18/36)
- [x] after shots (shots/lotus/*_after.png, *_before_after.png, all6_challengers_before_after.png)
- [x] Ch1 + Ch2 deck labels and two bios named retired fighters (Razor Rei / Iron Daimyo / Black Comet) -> Masque / Ironclad / Long Fang; BACKSTORIES.md regenerated from data.py
- [x] regressions: test_challenger_looks 37/37 (live 18/36 on the look checks), test_challengers 30/30, test_hhsp.js 41/41, smoke_hhsp: 6 fighters, 0 page errors
DONE. Not pushed. Server killed.
