# Feedback Log: Erik's playtest notes

Every note Erik gives while playtesting goes here as it arrives, so nothing he flags is lost when the chat forgets.
Add new rows at the **top** of the table. Statuses: **open**, **fixed** (on `ch2-combined`; not live until the next publish, after which it becomes "fixed (live vX)"), **won't fix** (with his reason).
Each catch should also become a rule. Write which one in the last column: a dated Lessons rule in `docs/BUILDING_STANDARD.md` or `docs/PEOPLE_STANDARD.md`, a permanent suite rule (#N in `reorg_verify/verify_4streets.py`), or a checker check.

## Speech-to-text aliases (resolve these before logging)

Erik often dictates, so names come through misspelled. Log the real name.

| Heard as | Means |
|---|---|
| Ryu | Ryo |
| Soda | Sota |
| Massa | Masa |
| Golda | Gōda |
| Knives' / Knives | Nails |
| Ben | Ban |
| Gwiki | Gouki |

Add a row whenever a new alias turns up. The correct spellings live in `docs/STORY_BIBLE.md`.

## Log

Seeded Dec 14, 2026 from commit messages (Dec 12–14; dates in ET, from UTC commit times), `docs/BUILDING_STANDARD.md`, `docs/GAME_BALANCE.md` and `review/` files. Only notes traceable to a file or a commit are listed. Notes recalled only from chat (the Jin-run Map seal red → amber 仁, door guards moved inside with the Flip exception, the early Game Center boss card) still need adding with their task links.

| Date (ET) | What Erik said (paraphrased, aliases resolved) | Area | Task / commit | Status | Rule it became |
|---|---|---|---|---|---|
| 2026-12-14 | Use these as the quality bar for every cutscene and world event: Gouki lifting and draining the students, the pole takeover, the signature moves (the top one: Ryo and Aoi's double Fierce, Burn the Line), and the alley beatdown where the guards punch Ryo and he falls, for its hits and reactions only (Ryo's poses there could be better). He should never have to ask for better quality or more animation again. | All cutscenes / world events | GGD-390 (t2479u; docs + `tools/scene_check`, uncommitted) | fixed (awaiting commit) | `docs/SCENE_STANDARD.md` S1-S13 + `tools/scene_check`; reference results in SCENE_STANDARD section 9 |
| 2026-12-14 | The pole takeover needed Erik to spell out the animation level he wanted before it got there; it is now one of the four reference scenes. | Ch2 street takeovers (lantern pole) | GGD-352 / GGD-385; GGD-390 (t2479u) | fixed | SCENE_STANDARD S1-S3 (declared beat sheet, motion in every beat, no still over 700 ms); scene_check reference `pole_takeover_nails` (patch note P1: the sparkle stream's first 0.6 s is nearly still) |
| 2026-12-14 | The Ban scene's first four-guard beatdown had floating fists, bad kneeling and a fake sword on Aoi. | Ch2 Hunting Ban (Ban scene beatdown) | GGD-390 (t2479u); the fix commit is not traced here | fixed (commit not traced) | SCENE_STANDARD S4 (real poses, no slides) + S5 (hits connect, the target reacts, a weapon is a real prop); scene_check scenes `alley_beatdown`, `enforcer_loss`, `block_win` |
| 2026-12-14 | (3:08 PM ET) "The food games look beautiful, I love it. You can add that to the Bible." He approved the reworked eating games as the model. | Eating minigames (Ch1 + Ch2) | GGD-378 `b75d2d5e` `92807fe4` | approved | STORY_BIBLE.md §7b (eating-game model); QUEST_MINIGAME_STANDARD §3.1 worked example + Lessons entry |
| 2026-12-14 | The eating games are too easy to 100%. Use the hold-to-fill drink game as the model: you can genuinely miss it, and a perfect result must take real skill. | Eating minigames (Ch1 + Ch2) | GGD-378 phase 1 `b75d2d5e` + art follow-up | fixed | GAME_BALANCE.md §2.4 rate targets; `tools/eatgame/eat_test.js` (mash/steady must lose, skill 35-72%); QUEST_MINIGAME_STANDARD backlog updated |
| 2026-12-14 | Outdoor residents should stand against building walls facing the street, spaced apart (never side by side), never covering doors, alley entrances, lanterns or exit spawns, at most 3 per block. | Ch2 overworld / citizens | GGD-320 remainder (in progress; no commit yet) | open | Suite #12 (max 3 per block, at least 90 px apart) + #16 (clear of doors, lanterns, exit spawns); people rule for residents (PEOPLE_STANDARD.md, GGD-372) |
| 2026-12-14 | Possessed portraits were smiling; they must look **controlled**: no smiles, slack or strained faces, empty glowing purple eyes, a darker cast, faint purple threads. Neutral portraits may smile. | Ch2 portraits | GGD-320; v2 busts in the working tree (`portraits/*_possessed_hi.webp`, `review/ggd320_possessed_contact_v2.png`), not committed yet; Erik approved the v2 sheet | open (awaiting commit) | People rule: possessed portraits look controlled (PEOPLE_STANDARD.md, GGD-372) |
| 2026-12-14 | Every building needs its own painted battle stage with feet planted; food and drink shops need a fitting prep minigame per item (no reskins); any shop where a fight can happen gets the full fight checks. | Buildings (all) | GGD-370 / GGD-371 (docs + `tools/building_check`, uncommitted) | fixed | BUILDING_STANDARD.md Lessons, Dec 14, 2026 (sections 12–14); checker `stage/*`, `shop/*` |
| 2026-12-13 | Masa's depot: Ryo lands on the door he just used, Aoi spawns in doorways, hard cuts with no fade or door sound, walking through walls, no in-base Map, no rest spot, the wrong crew in rooms, fights loading a different enemy from the one bumped. | Masa's base (Subway Freight Depot) | GGD-339 `4e21848f`, GGD-319 `0354834e`, GGD-356 `743e8be1` `daf449f7` `a9e818b9` `4f6e1e71` | fixed | BUILDING_STANDARD.md Lessons, Dec 13, 2026 (Masa's depot); suite #17 depot doors, #20b only Masa's Riders + battle parity |
| 2026-12-13 | Ch2 citizens: undersized NPCs (Mayu, Emi, Kōji, Hayami, Haru, Tome-baa), legless or half-clipped seated sprites, hidden NPCs. | Ch2 citizens / interiors | GGD-348 v2 `ad43f6ef`, v3 `d80f2846` (Kōji's real seated sprite) | fixed | Suite #19 (nobody smaller than Sota), #17 with no seated exemption; BUILDING_STANDARD.md Lessons, Dec 13, 2026 (Ch2 citizens) |
| 2026-12-13 | Route battle music: Jin's route + House Rules → "Exit the Premises" for front fights; Nails' route + Alley Cat → "Long Time Coming" for back ambushes and Alley Cat strikes. | Ch2 audio | GGD-358 `ba25ebb8` (t2276u/t2277u) | fixed | — |
| 2026-12-13 | Kitsune BOY close-up should be Game Boy-proportioned (portrait handheld). | Ch2 Genji wake-up close-up | GGD-310 v5 `86e194b6` (t2257u/t2259u) | fixed | — |
| 2026-12-13 | Kame-jii's flashback bowl should be brimmed level with the lip and overflowing, with real liquid, not an empty bowl. | Ch2 Genji wake-up flashback | GGD-310 v4 `f97ef913` (t2252u), v6 `5097b1d8` (painted overflow) | fixed | Painted art only, no crude Canvas primitives (standing rule, Dec 13) |
| 2026-12-13 | Ryo's Kitsune BOY pickup needs a real bend-over animation; the close-up in the Ch1 handheld colours with no fox emblem. | Ch2 Genji gym | GGD-310 v3 `3de94d1c` (t2242u) | fixed | No fox or "Fox Fire" branding in new UI or art (Dec 13) |
| 2026-12-13 | Aoi should sheathe her katana and stand once Genji walks up; the four guards should leave along open pavement, never through Lucky 7. | Ch2 Clear the Block | GGD-308 v3 `f49c605c` (t2236u) | fixed | — |
| 2026-12-13 | In the stealth alleys, the Alley Cat must never be flipped into a front ambush when approaching a regular foe from behind. | Ch2 stealth alleys | GGD-338 `a1ee0a43` (t2163u–t2165u) | fixed | — |
| 2026-12-13 | Cheap Shot follow-ups should be rebuilt on the Alley Cat engine with real moves (collar grab + reap, flying kick to the head, ...). | Ch2 combat / combos | GGD-334 `8e4918ab` (t2168u) | fixed | — |
| 2026-12-13 | Essence feedback should be powder (spirit dust off the foe's purple corruption), not orb or ball pickups. | Ch2 UI / Essence | GGD-362 `4441e262`; GAME_BALANCE.md | fixed | GAME_BALANCE.md (Essence UI decision) |
| 2026-12-13 | The Lv4 start-of-fight Spirit bonus stacks (+5 at Lv2, +5 more at Lv4 = +10), even though it out-values the Lv5 step. | Balance | GGD-362 `4441e262`; GAME_BALANCE.md | won't fix (kept: Erik approved it as is) | GAME_BALANCE.md (resolved, Dec 13, 2026) |
| 2026-12-12 | No glowing proximity border on any Chapter 2 door or object (Chapter 1 untouched). | Ch2 UI | `56a28dda` (t2094u–t2096u) | fixed | Suite `geo:*:no_obj_near_border` |
| 2026-12-12 | Scrap the filler architecture (boathouse lookout, garage and drop-box quests) for the clean 4-street flow; Minato-so staff behind the counter and off the sofa and mailboxes. | Ch2 overworld / interiors | GGD-326 `198139ca` (t2086u–t2090u) | fixed | Suite `geo:*:npc_not_in_furniture`; data-driven streets |
| 2026-12-12 | Ch2 is a clean 4 streets per boss by quadrant (Gōda NW, Masa SE, Jin NE, Nails), with the side quests removed from the route. | Ch2 structure | GGD-326/322/323 `47efab4e` (t2069u–t2071u) | fixed | `FFF_C2QUAD` quadrant table (data-driven streets) |
| 2026-12-12 | Night Runs stops should be tap-to-start freight drops (no proximity street fights, clear of doors); stop rooms bleeding into each other on room switches. | Ch2 overworld | Pass 1 GGD-321/322/323 `18479936` (t2045u–t2052u) | fixed | Shared room-switch reset; suite `bleed:*` checks |
| 2026-12-12 | Kame-jii and his noodle cart go back on the Kissa Gekko wall for good; add Tokuzō-san, the old Minato-so pier night watchman. | Ch2 citizens | GGD-316b `ab2b8747` (t2034u–t2036u) | fixed | Fixed resident set per street (people rule) |
| 2026-12-12 | Flip's approach uses Erik's slimier script on every path; Flip walks out with Ryo and Aoi after Nails' first briefing instead of vanishing. | Ch2 story / Flip | GGD-314 `59f82cf3` | fixed | Flip's voice in STORY_BIBLE.md |
