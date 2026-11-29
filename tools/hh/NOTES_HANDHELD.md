# GGD-93 Kitsune BOY handheld (branch v6566-handheld)

Build: `python3 tools/hh/inject.py index.html` (idempotent; re-injects hh.js/hh.css/hh_banter.js between
`/* HH_BEGIN v6566-handheld */ … /* HH_END */` and S2ARCFIGHT from tools/s2/s2arc_fight.js).
Art: `tools/hh/paint_staff.py` (Staff Room, hall door patch, hh_boy, Glitch portrait). Banter: `tools/hh/banter_js.py` (BANTER.md verbatim).

## Flow
- Sota tips Ryo off -> Staff Room door in the hall (opens after mb_lib) -> desk box pickup -> Menu > More > Handheld.
- Challengers (gold border + VS badge): Sota, Rin and Haru (Library · Silent Study; Haru was the cafeteria Staff / break room, Erik t742u),
  Kaito (Print Studio, v6.5.68: was mistakenly in the Practice Hall / Music Hall doorway),
  Yuto (Coach's Office) + Glitch/Kono (Storehouse Showers since v6.5.67). Glitch talks only after the other five; the 5th win (whoever it is) still gives the hint (Erik t743u).
- First win vs a challenger: +1/4 star to the fighter used, unlocks the opponent's fighter. Rematch: Y2-3.
- Glitch first win: DOUBLE SHOT cheat in the pocket + journal lead "The Arcade Tournament" (no "Chapter 2" in-world).
- Stars = 1 + floor(quarters/4), max 5; +6% dmg, +6% hp, +4% speed per star over 1.
- Save: SAVE.hh (fresh in NG+, declared in tools/ngp/ngp_test.py FRESH_OK).

## Tests
`tools/hh/hh_test.py <root> [shots]` (76 checks, shots to /workspace/handheld/shots); ngp, s2, test_shonen, verify_wired.

## Open
- BANTER.md Glitch Approach A/B mention "showers"/"stall wall"; Glitch sat in the Coach's Office until v6.5.67; he now sits in the Showers behind the stall wall so the lines fit. Wired verbatim.
- Walk-in doors (incl. pre-existing d2) enter by tap, not keyboard Up.

## v6567-hh (Erik pt666u / t673u)
- Controls: drag anywhere on the LCD + lower shell (outside the A/B circles r44 + a dead ring to r58) = walk; swipe up >32px = jump; the painted D-pad still works and lights its arm. `FFF_HH.zone(x,y)` gives 'a'|'sp'|'margin'|'none'|'pad'|'stk' in 390x844 design space.
- Rematch wagers: after the first win, talking to a challenger shows "<Name>'s money ¥n/¥max" in the talk menu; Play opens a spoken bet (overworld dialogue UI, not the LCD): No bet, ¥1..min(cap, your yen, their money). Caps 3 (Glitch 5). Purses: Sota 12, Rin 18, Kaito 20, Haru 22, Yuto 22, Glitch 30 (`SAVE.hh.pu`, lazily full). Win = stake moves from their money to you; loss = back to them (never above max); no bet pays nothing (the old ¥2-3 rematch payout is gone). Broke = "I'm broke. Play for fun?" + "Play for fun", no bet. Quitting after the fight started forfeits the stake (Leave becomes "Forfeit ¥N"). No refill in a chapter; `HH_PURSE_NEXT` is the (inactive) next-chapter reset TODO. A new game / NG+ has a fresh SAVE.hh = full purses.
- Yen feedback: gold +¥N / red −¥N pop-up under the ¥ counter AND the counter ticks number by number (`yenTick`, one rAF chain that ends itself). Both ride the existing `hud()` call; the handheld defers them until it closes; shops/menus absorb silently.

## v6568-hhplace (Erik t735u)
Ch1 challenger rooms (unchanged, now enforced after cuts and room changes):

| Who | Room | When |
| --- | --- | --- |
| Arai Sota | Library · Silent Study (`dl_ante`), seated at the boy desk | After the Library is cleared (tipster even before the handheld) |
| Ueda Rin | Library · Silent Study (`dl_ante`), seated at the pony desk across the room | After the Library is cleared and you own the handheld |
| Fujii Kaito | Art & Music · Print Studio (`am_print`) [200, 580] | After Art & Music is cleared and you own the handheld |
| Taniguchi Haru | Library · Silent Study (`dl_ante`) standing [440, 690], with Sota and Rin | After the Library is cleared (same flag as Sota; not the cafeteria Staff / break room) |
| Sakai Yuto | Storehouse · Coach’s Office (`sf_coach`) [760, 330] | After the Storehouse is cleared and you own the handheld |
| Glitch Kōno | Storehouse · Showers (`sf_showers`) [880, 250], behind the stall wall | After the Storehouse is cleared and you own the handheld; gold marker once the other five are beaten |

Sota does not move to the nurse Staff Room; that room only holds the confiscation box. After the Library, the other library students rest in the Nurse’s hallway; Sota, Rin and Haru stay in Silent Study as challengers. NG+ uses the same rooms and the same beaten/own flags (a new `SAVE.hh`).

Fix: `hhSpawn` used to return while `W.cut` or `W.intBul` and only ran from `intGo`, so a cinematic on entry could leave the Silent Study (or any challenger room) empty until you left and came back. `tagsBuild` now retries `hhSpawn` once the cut is over (no new loop). Leaving a room drops any leftover `.hhstu` sprite and Talk tag so a marker cannot follow you into the Trainer’s Room, lockers, or hallway. `intGo` also runs `tagsBuild` right after spawn (no extra loop), and leftover `:hh:` keys are stripped from `W.tagL`, so a Talk tag cannot stick when the frame loop is slow.

The fifth of the five you beat (whoever it is) still names Glitch in the Showers; that line is unchanged.
