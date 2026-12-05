# Arai Sota expression map (Ch1)

## Findings
- Expression system: `portraits/<id>_<mood>.webp` + `PT_HAS[<id>_<mood>]`; `ptMoodOf(who, opt, txt, sceneId)` picks the mood (explicit `{mood}` tag, `{shout}`, or text snippets in `PT_ANGRY_LN`); `ptPaintUrl` falls back to neutral when a file is missing; `scene()` calls it per line. Ryo/Aoi have happy/sad/rage; NPCs have angry/calm/beaten.
- Sota had only `sota_neutral` and `sota_angry`. ~8 of his lines were already tagged `mood:'happy'` but no `sota_happy.webp` existed, so they showed neutral. The rest were tagged `neutral` (SOTA_X goes through `sotaN`, which stamps `neutral`).
- His friendly "Play?" / bet dialogs use `{versus:1}`, which maps to the ANGRY bust: he snarled while offering a soda bet. Fixed by passing a mood for Sota in `hhAsk` / `hhBetAsk` (and a smile on the Gossip menu).
- How tagging is done: `PT_LINE_MOOD.sota` (new) = text snippets -> face, checked first in `ptMoodOf` (overrides neutral/calm/happy tags; angry/rage tags still win). Snippets are matched after stripping `{tags}` and punctuation; a leading `=` means whole-line match. This means no `SOTA_X` / piano-scene line is edited (avoids merge conflicts with `sota-piano`).
- Aliases checked: speaker ids `s_boy` / `sota` only. `saved[0]` in the shrine is never Sota (list is hina, mio, kenta, yuto, s_pony, kaede, riku, aya). No Ch1 flashbacks/memories contain Sota speech. Ch2 mentions of Sota are out of scope (ch2-ban).

## Face set

- **neutral**: existing portrait (calm, unreadable)
- **smile**: soft closed-mouth smile, relaxed eyes — warm moments, relief, thanks
- **happy**: big open grin, crescent eyes, blush — soda bet, teasing, game talk
- **sheepish**: eyes dodge sideways, lopsided nervous grin, blush, sweat drop — embarrassed, caught, confessing
- **fired**: determined grin, brows low and angled, wide bright eyes — rematch talk, game hype
- **sad**: inner-up brows, glossy eyes cast down, downturned mouth — quiet/hurt
- **surprised**: brows high, wide eyes, small round mouth
- **scared**: brows high and pinched, wide small-pupil eyes, tense teeth, sweat — fright
- **worried**: inner-up brows, soft glossy eyes on you, small pressed frown — pleading, anxious
- **angry**: existing sota_angry (unused by Sota lines)

## Line -> face (in story order; first match wins)

| # | Scene | Line | Face |
|---|---|---|---|
| 1 | Library: unplugged | I signed the petition. They said I talked too loud in the halls. I don't remember sitting down. …How long was I here? | **worried** |
| 2 | Music Room (piano) | Don't— Oh. It's you. From the library. | **scared** |
| 3 | Music Room (piano) | People keep getting taken. Every time, the gym hums louder. | **worried** |
| 4 | Music Room (piano) | I keep playing these four notes. It's the only thing that still sounds normal. | **sad** |
| 5 | Music Room (piano) | Can you beat it? Whatever's doing this? | **worried** |
| 6 | Music Room (piano) | Okay. …Thanks for sitting with me. | **smile** |
| 7 | Quest: Tell me about the game | That's the start-up tune. Kitsune BOY. The teachers took mine. It's in the confiscation box in the Staff Room building. | **sheepish** |
| 8 | Quest: Tell me about the game | Could you get it back? Please? | **worried** |
| 9 | Quest: Tell me about the game | Wait. It's not just the game. I heard someone calling through the wall in there. | **worried** |
| 10 | Quest: Tell me about the game | I was too scared to go in. | **scared** |
| 11 | Quest: Tell me about the game | Thank you. Here, the janitor's key. I borrowed it. Bring it back before he notices. | **sheepish** |
| 12 | Quest reminder | Staff Walk, the Staff Room building. You've got the key. | **smile** |
| 13 | Quest reminder | If you hear anybody in there, get them out. Please. | **worried** |
| 14 | Quest early turn-in | You got it? Did you check every room? Anyone in there? | **worried** |
| 15 | Quest early turn-in | …Okay. Okay. Go ahead. | **worried** |
| 16 | Turn-in | You're back! Did you get it? Was anybody… | **worried** |
| 17 | Turn-in | …Oh. | **sad** |
| 18 | Turn-in | There was nobody in there. I lied. I'm sorry. | **sad** |
| 19 | Turn-in | I couldn't go in by myself. I tried. Twice. | **sad** |
| 20 | Turn-in | …You'd have said no. | **sad** |
| 21 | Turn-in | It was my brother's. He taught me every night, till he got sick. | **sad** |
| 22 | Turn-in | He's in the hospital. Sundays I visit. The rest of the week, I've got this. | **sad** |
| 23 | Turn-in | I didn't want to tell him they took it. | **sad** |
| 24 | Turn-in | A Kitsune BOY. With the cartridge in. | **smile** |
| 25 | Turn-in | Hey. I know you're angry. Play one with me? / …You've been wound tight… / …Please. It's the least I can do. | **sheepish** |
| 26 | Turn-in: lesson | Just a minute. Take your mind off things. | **smile** |
| 27 | Turn-in: lesson | Okay. Shake it awake, B and A on the title. Pick a fighter. | **happy** |
| 28 | Turn-in: lesson | Left side moves, A hits, B guards. | **happy** |
| 29 | Turn-in: lesson | Guard eats the hit, then you punish. Fill the meter and your SUPER goes off. | **fired** |
| 30 | Turn-in: lesson | That's the whole game. The rest is reading people. | **smile** |
| 31 | Turn-in: lesson | Everyone who plays has a gold ring on their chat bubble now. Find them. | **happy** |
| 32 | Turn-in: lesson | But first—me. Quick match. Loser buys my soda. | **happy** |
| 33 | Turn-in: lesson | One match. Just one. | **sheepish** |
| 34 | Fighter select | Go on, pick who you're bringing. I'll wait. | **smile** |
| 35 | Fighter select (back) | Hey, you promised me a quick match. Pick someone, and I'll show you the rest. | **sheepish** |
| 36 | Staff Room menu (SOTA_L) | You came back. The nurse said stay where she can see me. | **smile** |
| 37 | Staff Room menu (SOTA_L) | Gossip, or a match? | **happy** |
| 38 | Staff Room menu (SOTA_L) | Back already? Gossip, or the game? | **smile** |
| 39 | Staff Room gossip | The nurse circled her own name on the duty roster. Twice. Nobody else showed. | **worried** |
| 40 | Staff Room gossip | The teachers all left after last bell. The tea's still warm, though. Weird, right? | **worried** |
| 41 | Staff Room gossip | Mio counts the hums. Seven a minute. I timed it too. | **sheepish** |
| 42 | Staff Room gossip | She's right. Which is worse. | **sad** |
| 43 | Staff Room gossip | The nurse keeps counting the cots. I count with her. It helps. | **sad** |
| 44 | Staff Room (game / remind) | The teachers took my Kitsune BOY. It's in the confiscation box in the Staff Room building. | **sad** |
| 45 | Staff Room (game / remind) | Staff Room building, on Staff Walk. You've got the key. | **smile** |
| 46 | Rematch offers (SOTA_L.back) | Rematch? Loser buys the soda. | **happy** |
| 47 | Pre-match offer | You found one too? Okay, quick match. Loser buys my soda. | **happy** |
| 48 | Pre-match offer | Back for another round? | **happy** |
| 49 | Pre-match offer | I'm broke. Play for fun? | **sheepish** |
| 50 | Bet offer | Okay. Lunch money on it. Small. | **happy** |
| 51 | Chat before the quest | Hey. | **smile** |
| 52 | After first match (you lost) | Close one. You've got good hands, though. | **smile** |
| 53 | After a match (Ryo wins) | Seriously? I taught you this game like an hour ago. Fine. Soda's on me. | **sheepish** |
| 54 | After a match (Sota wins) | Quick pokes, never overreach. That's lesson two. And you owe me a soda. Grape. | **happy** |
| 55 | Fifth-challenger hint | One more. Kōno, in {P}. I can't beat him. Not once. | **worried** |
| 56 | Fifth-challenger hint | Honestly? I think he's using a cheat or something. But you two are good. Go challenge him. | **fired** |
| 57 | Chat (after quest) | Sorry again about the trapped thing. Thanks for the game. | **sheepish** |
| 58 | Hallway spot a0/a | Too quiet on my own. Out here I can hear people. | **smile** |
| 59 | Hallway spot a0 | Deal. | **smile** |
| 60 | Hallway spot a | =Deal Rematch | **fired** |
| 61 | Hallway spot a (again) | Still practicing. Rematch whenever. | **fired** |
| 62 | Hallway spot b | The drum stopped. I could hear it through the floor all night. | **worried** |
| 63 | Hallway spot b | I kept tapping the four notes so I wouldn't walk. I think it worked. | **sheepish** |
| 64 | Hallway spot b (again) | It's quiet by the Music Room now. Rematch? | **smile** |
| 65 | Hallway spot c | I heard the PA. He said thirteen. Is that bad? | **scared** |
| 66 | Hallway spot c | Kurata gave me extra bread once. I thought he was nice. | **sad** |
| 67 | Hallway spot c | …I ate it. | **sad** |
| 68 | Hallway spot c (again) | Vending machine onigiri. Not the same. Rematch? | **sheepish** |
| 69 | Hallway spot d | Everybody says the gym's next. Gouki's gym. | **worried** |
| 70 | Hallway spot d | Then come back after. You still owe me a rematch. | **fired** |
| 71 | Hallway spot d (again) | Come back after the gym, okay? Rematch. | **fired** |
| 72 | Bread beat | I gave her my bread. She stopped shaking. | **smile** |
| 73 | Ramune | Wait. Before you go back out. | **smile** |
| 74 | Ramune | I was saving it for after I beat you. You'll need this more than me. | **smile** |
| 75 | Ramune | No. Drink it when it gets bad in there. | **worried** |
| 76 | Ramune | Sota. My brother's Arai. | **smile** |
| 77 | Ramune | Don't lose. | **happy** |
| 78 | Shrine | Kazan. Can I see it? Gouki's medallion? | **smile** |
| 79 | Shrine | You kept it safe. Thanks. Really. | **smile** |
| 80 | Shrine | I got my handheld back. I went in myself, in the end. | **sheepish** |
| 81 | Shrine | Heavy. Looks like a Kitsune BOY cartridge if you squint. | **happy** |
| 82 | Shrine | If I plug it in, do I get Gouki's moveset? | **happy** |
| 83 | Shrine | Rematch tomorrow, Ryo. | **fired** |
| 84 | Shrine | Deal. | **happy** |
| 85 | Shrine | When I tell my brother about you two, he won't believe it. | **smile** |
| 86 | Shrine (the hit) | Huh? Who are y— | **surprised** |
| 87 | Library (empty pocket) | It's gone. | **sad** |
| 88 | Library (empty pocket) | …And it's not even mine. | **sad** |
| 89 | Library (empty pocket) | …Doesn't matter. | **sad** |

## Emotional read-through
Library: dazed/worried -> piano room: scared on the flinch, worried pleading, one sad beat about the four notes, a small smile when Ryo sits with him -> quest ask: sheepish/worried (the key line is sheepish on purpose: he *borrowed* it, and he lied about the trapped person; the lie shows as worry) -> turn-in: caught (sad), confession is all sad with a fond-but-hurt line about his brother, then a soft smile when he sees the handheld, then the game lesson lights him up (happy / fired on the meter line) -> soda bets are happy, losing is sheepish -> hallway spots drift from lonely smile through worried and sad (the bread) back to fired rematch talk -> Ramune is smile with one worried "drink it when it gets bad" -> shrine: smile, happy, fired for "Rematch tomorrow", happy "Deal.", then the soft smile for the brother line (the one that should hurt), then surprised on "Huh? Who are y—". Contrast is deliberate: his last full face is the warmest one.
