# GGD: Double-tap leaves a warehouse entrance fight (and any first-wave start)

Date: 2026-11-28 (America/New_York)
Branch: v6568-dbltap2
Worktree: /workspace/v6568/dbltap2
Base: origin/main @ 2e63b0c (live v6.5.66)
Status: FIXED, not published, build not bumped

## Bug (Erik t744u)
In the Ch1 Sports Storehouse, fighting an enemy that spawned at the entrance
(the v6.5.66 bay arrival pair), a double-tap on the screen left the fight.

## Was the v6.5.64 fix on main?
Yes (5f38a01, merged as 3e2c519). That fix only armed the leave guard after a
ROUND 2 banner / wave-2 start, and ignored leftover clicks on a hidden result
screen. A first-wave start never armed it.

## Root cause
ESCAPE sits mid-screen on the phone layout (about 343, 433 in 390x844). After
swirl hands the board to startMatch, pointer events on the swirl canvas are
cleared and the fight takes taps while the fade finishes. There was no
leave-guard on startMatch, so a double-tap (or the second tap of a skip) that
landed on ESCAPE fled at the bully 60% rate. The new bay arrival walk-up is a
tap-heavy path, which is why it showed up there; the same hole existed for
every other first-wave start (story, gang wave 1, room spawns, side quests,
mini-boss, boss, Ch2, NG+).

Wave-2 Escape was still 50% (WAVE.esc2). Set to 60% to match regular fights.
Mini-boss 40% and Gouki 25% are unchanged (how-to text already documents them).

## Fix
One shared rule:
- armLeaveGuard(600) on every startMatch (and on swirl hand-off).
- midFightLeaveOk: a live match may only be left by Escape or Settings > Quit.
  backToMap is blocked otherwise (endMatch already clears inGame first).
- Escape onclick ignores a trusted click whose pointerdown was not on #btnRun
  (classic click-through after an overlay is removed).
- WAVE.esc2 = 0.6.

No new loops. No confirm dialog. Card play and pinch unchanged.

## Tests
- tools/dbltap/test_leave2.py: 34/34 PASS
  Immediate Escape+center double-tap stays in the fight for story, gang w1/w2,
  room spawn, entrance, side quest, mini-boss, boss, Ch2, and NG+. Mid-fight
  and banner tap grids stay. Result-screen taps do not flee. Intentional Escape
  after the 600 ms guard still flees. midFightLeaveOk is false on a live fight.
  Escape 60% over 400 trials (p=0.620). Mini 40% and boss 25% honored.
- tools/dbltap/test_leave.py (v6.5.64 ROUND 2): 10/10 PASS
- verify_wired.py (from /workspace/v6560-review/portraits): PASS
- ch_smoke / no_old_art: not re-run (no art or story-flow change)

## Perf (battle board vs live 2e63b0c)
Report only fps and heat, as requested.
- 1x fps: 59.7 new, 59.8 live (gate ≥55)
- 4x heat, two interleaved runs (live first): +5.6 (58.5 vs 52.9) and −2.6 (55.2 vs 57.8); mean +1.5. A first single-run with new measured first was noisy at +7.4. Same pattern as v6.5.64. Within +5.
- Memory flat (~57–60 MB).

## Review media
/workspace/v6568/review_dbltap2/ (held for the batch). Cleanest pair:
before_entrance_dbltap_escape.png (left the fight) vs
after_entrance_clean_dbltap.png (still in the fight; escape:guard).

## No publish
Branch only. Do not bump FFF_BUILD. Needs Erik's OK with the other v6568 branches.
