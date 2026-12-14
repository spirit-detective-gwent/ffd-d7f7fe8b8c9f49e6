# AGENTS.md: The Blade and the Flame

## Buildings, bases, shops and interiors
Before planning, building or revamping any building, base, shop or interior:
1. Read `docs/BUILDING_STANDARD.md` in full, including its **Process** section (top) and its **Lessons** log (bottom).
2. Show Erik the one-page plan with a rough room map (the template is in the Process section) before any art or build.
3. Run `tools/building_check` in the right mode (`--type base` for bases, dungeons and back rooms, `--type shop` for shops, cafés, restaurants and ordinary interiors) before showing any work. Send the contact sheet along with the screenshots. See `tools/building_check/README.md`.
4. When Erik catches a building problem, add a dated rule to the Lessons log and, where possible, a check to the checker.

## Numbers
All balance numbers (XP, Spirit, Essence, enemy levels, rewards, prices, bond perks, difficulty) live in `docs/GAME_BALANCE.md`. Check it before setting or changing any number, and update it (with its changelog) whenever numbers are retuned.

## Releases and Erik's feedback
- Before publishing anything, follow `docs/RELEASE_CHECKLIST.md` top to bottom (never push `main` or `gh-pages` without Erik's explicit go-ahead).
- Log every playtest note from Erik in `docs/FEEDBACK_LOG.md` (aliases resolved, linked task or commit, status, and the rule it became).

## Story and dialogue
Before writing any dialogue, quest text, journal or codex entry, or story beat, read `docs/STORY_BIBLE.md`. It covers name spellings (with Erik's speech-to-text aliases), each character's voice and hard rules, what each character knows, faction and corruption state, and the tone ceiling. Update it (and its changelog) whenever the story changes, and add any game text that contradicts it to its "Contradictions to resolve" list.

## People (citizens, shop staff and regulars, enemies, bosses, players, companions)
Before adding or changing any person (NPC, enemy, boss, sub-boss, Kitsune BOY or Showdown player, companion):
1. Read `docs/PEOPLE_STANDARD.md` in full, including its **Process** section and its **Lessons** log.
2. Write the person's registry entry and portrait first; the sprite is drawn from the portrait.
3. Run `tools/people_check` (use `--html` on a copy of `index.html` if someone else is editing) before showing any work, and send Erik the review sheets (portrait | sprite | battle close-up, and boss eyes + portrait). See `tools/people_check/README.md`.
4. When Erik catches a people problem, add a dated rule to the Lessons log and, where possible, a check to the checker.

## Quests and minigames
Before adding or changing any quest, side quest, errand or minigame (eating and drinking games, the Coin Laundry, Shōnen Showdown, the Game Center cabinets):
1. Read `docs/QUEST_MINIGAME_STANDARD.md` in full, including its **Process** section and its **Lessons** log. Minigames must not be too easy: a win takes real skill, mashing is penalized, bigger rewards are harder (the drink hold-to-fill game is the model).
2. Show Erik the one-page plan first, register the new quest or minigame in `tools/quest_check/quests.json` (reward, balance source, tutorial, quit path), and ship test saves plus a jump entry.
3. Run `tools/quest_check` (add `--quest ID` or `--minigame NAME` for new work) before shipping or showing anything, and again as a full sweep in the final audit. See `tools/quest_check/README.md`.
4. Payouts live in `docs/GAME_BALANCE.md`: update it (and its changelog) whenever one changes. The Coin Laundry must always out-earn Shōnen Showdown, and Showdown's prices stay.

## Saves
Run `tools/save_check` (`/workspace/pwenv/bin/python3 tools/save_check/save_check.py`) before any release and after changing SAVE fields (fresh()/load(), rosters, guards, territory, room ids, crewDown keys). Old saves must load in every build. Add the outgoing live build to its corpus each release. See `tools/save_check/README.md`.
