# Ch1 Kitsune BOY challengers: post-match lines (GGD, Erik t998u)

Erik (via parent, 12:10 AM ET): no review needed; exactly ONE loss line + ONE win line per challenger, one bubble each.
"Loss" = the player (Ryo) beat them. "Win" = they beat Ryo. The same line plays on first matches and rematches (one line each, per Erik).

| Challenger | Personality | Fighter | Loss line (Ryo won) | Win line (Ryo lost) |
|---|---|---|---|---|
| Arai Sota | quiet tipster, lives for the game, soda bets | Blue Lotus | Seriously? I taught you this game like an hour ago. Fine. Soda's on me. | Quick pokes, never overreach. That's lesson two. And you owe me a soda. Grape. |
| Ueda Rin | quiet, patient, keeps a ledger of favours | The Ronin | ...Quietly done. I'm writing that one in the ledger. Under "owed: one rematch." | Shh. You rushed. The Ronin waits, and you didn't. That goes in my ledger too. |
| Fujii Kaito | grateful, chatty, zines, rushes deadlines | Masque | Aw, man. Now I owe you twice. You're going on the front page of my next zine. | Told you I'd pay you back with a beating. Not kidding this time. Ink's still wet! |
| Taniguchi Haru | soft lunch-line kid who wants to feel unmovable | Ironclad | Ow. Ironclad was supposed to be the one nobody moves. I need a melon pan. | Felt that, right? Like a vending machine falling over. Nobody pushes me around today. |
| Sakai Yuto | restless runner, the Kaze Tenma mirror | Kaze Tenma | So you do play him better. Fine. I'll run laps until that stops stinging. | Same fighter, faster hands. Maybe the hero should hit the bag a little more. |
| Kōno "Glitch" | terse, shady modder, plays dirty | Long Fang | ...Huh. Nobody beats me back here. Nobody. Don't get used to it. | Told you I don't play fair. Now get out of my light. |

## What happens now (live a9f63ee), per match
- All six go through hhGo -> hhChallenge -> hhPlay; onEnd (after the handheld result screen closes) -> hhAfter(id, won, first).
- hhAfter today, Ch1: no line from the challenger at all. It plays hhAfterLines = a Ryo/Aoi banter pool (HH_BANTER[path].first / .rematch / .loss).
  - Glitch: first win = HH_CONF confrontation (Aoi/Ryo call out the cheat) + Glitch's "Fine. The code's yours..." + Aoi/Ryo Double Shot banter; first loss = one Ryo/Aoi glitch.loss pair (once only); rematch wins = nothing.
  - Fifth of Sota/Rin/Kaito/Haru/Yuto beaten: HH_HINT, two lines in their own voice pointing to Kōno.
- Rematches exist (optional yen bets, h.beat[id] set); they reuse the same hook. Ch2 town customers already have first/rem/loss lines (untouched).

## Hook (built)
- HH_C1L = { id: { loss, win } } next to HH_HINT. In hhAfter, for a Ch1 challenger (no C.ch), the challenger's line is the FIRST bubble, spoken by HH_CH[id].npc with their portrait,
  before the Ryo/Aoi talk, before Glitch's confrontation, and before the fifth-student hint. Plays on every match (first and rematch). Ch2 path untouched.
- Glitch's line uses the speaker key 'glitch' (same as his confrontation / code lines). That key had no name, so the plate read a raw lowercase "glitch" on live; NM.glitch = Kōno "Glitch" now.
- tools/cheats/cheats_test.py: the "loss to Glitch" check now allows his one win taunt (it asserted Glitch never speaks after a loss).

## Results (sun1-challines)
- tools/challines/test_challines.py 149/149 (6 challengers x Ryo won / lost x first / rematch, + Ch2 untouched, + fifth-win hint order)
- tools/hh/hh_test.py 125/125 · tools/cheats/cheats_test.py 94/94 · tools/challengers/test_challengers.py 30/30
- Shots: /workspace/sun1/shots/chal_lines/<id>_ryo_{won,lost}_{first,rematch}.png + yuto_fifth_win_hint.png
