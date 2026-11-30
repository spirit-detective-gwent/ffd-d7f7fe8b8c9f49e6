# FFF_SM (v6.5.68): overkill slow-mo, the last-kill ending, the result overlay

Erik t894u–t916u. Production code lives in `sm.js` / `sm.css`. `inject.py` puts it into an `index.html` and can be re-run safely.

    python3 tools/slowmo/inject.py [path/to/index.html]     # default ./index.html

The script places these blocks and hooks, each once:
- JS between `/* @@FFF_SM_BEGIN */ … /* @@FFF_SM_END */`, just before `root.FFF_UI = { holdShow: holdShow,` (inside the battle UI scope).
- CSS between `/* @@FFF_SM_CSS_BEGIN */ … /* @@FFF_SM_CSS_END */`, just before `</style>\n</head>`.
- `@@FFF_SM_VC`: one line in `victory()`, after its steps are built (`FFF_SM.vc(...)`).
- `@@FFF_SM_VMUS`: the victory music now starts at the grade slam. It used to wait for the result screen, so the grade's call did nothing.
- `@@FFF_SM_KEY`: keyboard / gamepad focus goes to the overlay's Continue button.

The script refuses to finish if it finds a mockup flag (`FFF_SM_FORCE`, `FFF_SM_NOCAM`, `FFF_SM_RES`, `fff_sm_res`).
Run it on a clean v6567-rc `index.html` and you get exactly this branch's `index.html`.

## What it does
- **Overkill KO:** a plain single-hit attack card from the player knocks an enemy out with 3+ damage past its HP (small: 0.5× for 1.0 s, 0.26 s ease back) or 5+ (huge: 0.25× for 1.8 s, 0.42 s ease back, push-in, flash, thump).
  - It never fires on combos, Double / Triple hit cards, specials, the battle's last KO, House Rules focus, fast mode, or tutorial fights.
  - Cooldowns, counted from the end of the slow-mo: small 8 s, huge 4 s. A huge one also restarts the small cooldown (8 s).
  - A tap cuts it short. No text appears on screen.
- **Last kill:** applies to story wins, except tutorial fights and Gouki's phase-one / endurance-loop wins (those go straight back to the map).
  - Near-freeze on contact, letterbox, the music goes silent, the K.O. sting.
  - Knock-back and down pose, then the enemy's last words as a caption. Lines come from `LW` per enemy; mini-bosses with their own KO line use it.
  - Push in on the fallen enemy, slash wipe, the pose with the winner's line, then the grade slam and the victory music.
- **Result overlay (Ending B):** a GTA-style panel over the frozen final shot. It shows the title (STREET CLEARED / SUB-BOSS DOWN / BOSS DOWN / SPAR WON), the fight summary line, and every scorecard row.
  - Rows: yen (what the fight actually paid), grade, bonuses, the Bond XP bar (level-up included), new cards, signature, found items, essence, heal.
  - Continue fades through black. The map swaps in behind the opaque overlay, then the overlay fades off.
  - The scorecard (Ending A, restyled) stays only where the overlay can't replace it:
    1. The health-item swap prompt is on the result (`#rSub .hswap`; it needs the scorecard's buttons).
    2. Wave 1 of a two-wave fight (`ctx.wave.n === 1`; its scorecard auto-chains into ROUND 2). Wave 2 gets the overlay.
- `FFF_SM_OFF = 1` turns all of it off and the old ending plays.

## Tests
    /workspace/pwenv/bin/python3 tools/slowmo/test_slowmo.py <worktree> [port|0] [shots_dir] [only=ok|end|ch1_street,...]
A test-only eval hook is added when the page is served; `index.html` itself has no test hooks.
`sh.py` and `run_media.sh` are the review-video / perf harness from the mockup. They are not part of the game.
