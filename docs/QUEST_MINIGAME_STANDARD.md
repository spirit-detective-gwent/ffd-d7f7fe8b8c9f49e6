# Quest and Minigame Standard: The Blade and the Flame

The single reference for every new or changed quest, side quest, errand and minigame (eating and drinking games, the Coin Laundry shift, Shōnen Showdown, the Game Center cabinets, and anything like them). Erik asked for it on Dec 14, 2026, with one hard line on feel: minigames must not be too easy. It is a sibling of `docs/BUILDING_STANDARD.md` and `docs/PEOPLE_STANDARD.md`.

**Run the checker before showing Erik anything.** Run `tools/quest_check` on every new or changed quest or minigame before showing Erik, and again (the full sweep) during the final audit before publishing. See `tools/quest_check/README.md`.

How to read the tags:
- **[auto]**: `tools/quest_check` verifies it and reports PASS / FAIL / WARN.
- **[manual]**: needs eyes. The checker lists it under "Needs eyes".
- **Applies to:** **Q** = quests, **M** = every minigame, **E** = eating and drinking games (EATG), **L** = the Coin Laundry, **S** = Shōnen Showdown (the handheld wagers and the arcade cabinet), **A** = Game Center cabinets, **T** = card and table games (section 7).

All numbers (XP, yen, Essence, tokens, prices, enemy levels) come from, and go back into, `docs/GAME_BALANCE.md`. That file is the source of truth.

---

## Process (Erik approved, Dec 14, 2026)

1. **A one-page plan first.** Before any build, show Erik this brief (or let him skip it by not replying, per the standing review flow):

   ```
   PLAN: <name>                         type: quest | side quest | minigame | both       date:
   Why it exists (one line): what the player gets to do or feel, and why now.
   Quest: who gives it · how the player notices (see 1.1) · each step with its Map marker and objective line ·
          fail / come-back-later path · finish line · reward (kind and amount, with the GAME_BALANCE.md section it comes from)
   Minigame: where it opens · the one-line how-to · controls on a phone (390x844) · how a run can be lost · how a PERFECT is earned ·
          what a mash, a hold and doing nothing each do (see 3) · quit path · sound · payout (and which minigame it must out-earn or stay under)
   Food / drink prep (shops): each item and its OWN prep idea (not a reskin of another item)
   Saves: the test saves it will ship with, and its jump-to-step entry (see 3 below)
   Balance: the rows it adds or changes in GAME_BALANCE.md
   ```

2. **Register it.** A new quest or minigame gets an entry in `tools/quest_check/quests.json`: its reward (kind and amount), the `GAME_BALANCE.md` section it comes from, how the player starts it, and for a minigame its payout, tutorial and quit path. `quest_check.py --quest ID` and `--minigame NAME` FAIL when a registered entry is missing a field, and FAIL when a new quest has no reward declared at all.

3. **Test saves and a jump entry.** Every quest ships with test saves for the step before it, mid-quest and after it, and a debug jump-to-step entry. Every minigame ships with a jump that opens it directly (EATG has `EATG.open`, the Laundry has `FFF_LN.start`; copy that pattern). *Required. Until the shared test-save menu exists, the checker boots a fresh Chapter 2 save and sets the state in code.*

4. **Keep the balance doc current.** When a payout, price, purse, cap, reward row or win rate changes, update `docs/GAME_BALANCE.md` and its changelog in the same change, then re-run the checker's `balance` section.

5. **Lessons log.** The "Lessons" section at the bottom grows every time Erik catches a quest or minigame problem: add a dated rule, and give the checker a check for it where possible.

---

## 1. Quests (Q)

### 1.1 A clear start
- [manual] Someone gives it, or the player finds it, and the player can tell they have it. Say who gives it and how the player notices (a talk box with a gold ring, a sparkle, a Journal pop-up, Aoi's hint). Never a silent flag. *(Q)*
- [auto] The quest has a name and a first objective line the moment it starts. *(Q)*

### 1.2 Map marker and objective text
- [auto] Every quest id has a name and one non-empty objective line per step (`C2Q[id].steps`). *(Q)*
- [auto] Every quest has a Map location text (`C2QLOC[id]`) and `c2QT()` returns a marker target (room, x, y, label) for every step. A quest with no marker is a quest the player loses. *(Q)*
- [auto] When a quest is done its marker moves on; it never keeps pointing at the finished step. *(Q)*

### 1.3 Progress is saved
- [auto] Starting and stepping a quest writes `SAVE.qs[id]` and `SAVE.qa`, and both survive a JSON round trip of the save. *(Q)*
- [auto] A save that has no key for the quest at all (made before the quest existed) loads and does not throw. *(Q)*
- [manual] The Journal row reads clearly and tapping it shows the current step. *(Q)*

### 1.4 A reward that matches the balance doc
- [auto] Every quest declares its reward in one place: an existing table (`SQ_REW`, `XP2.GXP`, `XP2.SQH`, the Ch2 moment tables) or its `quests.json` entry. Existing quests without one WARN; a new quest without one FAILs. *(Q)*
- [manual] The amount is a row in `docs/GAME_BALANCE.md` (XP in §3, Essence in §1.3 and §3.3, yen against the Laundry rule in 4). A quest never invents a number the doc does not know. *(Q)*
- [manual] The reward screen or line tells the player what they got. *(Q)*

### 1.5 A fail or come-back-later path
- [manual] The player can lose the fight, walk away, run out of time or leave town, and the quest is still there, still points at the next step, and can still finish. Say in the plan what happens on a loss. *(Q)*
- [manual] A failed attempt costs time, never the quest. Retrying never double-pays a reward. *(Q)*

### 1.6 No soft-locks
- [auto] Every quest has a completion path in code (the checker looks for `c2QDone` on its id and lists the ones that finish through a helper so you can check them by hand). *(Q)*
- [manual] No step needs an item, NPC, door or enemy that can be used up, defeated for good, taken over or removed by another quest. If a step needs one, the plan names the fallback. *(Q)*

### 1.7 Fresh save, mid-chapter save, old save
- [auto] The checker runs every quest's start, step, done and old-save probes on a fresh Chapter 2 save. *(Q)*
- [manual] Run the quest from the test save for the step before it, and from a save that is already past it (it must not restart or pay twice). *(Q)*
- [manual] An old save that loaded before this change must load after it (`tools/save_check` once it exists). *(Q)*

---

## 2. Minigames, every kind (M)

- [auto] **Phone first at 390x844.** Every tap target is at least 44 px on its short side, and every line of text is at least 12 px. Canvas games publish their hit boxes in code; the checker measures DOM buttons and lists canvas hit boxes for review. *(M)*
- [auto] **A short tutorial.** A one-line how-to is on screen when the run starts (EATG shows it every run; the Laundry shows it in its header and Rei explains it once). Anything with more than one input also gets a first-play explanation. *(M)*
- [auto] **Quit safely.** The player can leave without losing yen, items or progress. A run that cannot be quit must be short and that has to be stated. A phone player needs an on-screen way out, not only Escape. (EATG has an on-screen Quit button plus Escape since GGD-378: quitting before any input is CLOSE, and mid-run is CLOSE at 60% or more eaten, otherwise BAD. Food is never lost.) *(M)*
- [auto] **Sound.** A start, a hit, a miss and a result sound, on the game's own audio graph, off when the game's SFX are off. *(M)*
- [manual] **60 FPS** at 390x844, with one rAF loop that exists only while the overlay is open and is torn down on close (the EATG and Laundry pattern). The full release still needs the real 390x844 60 FPS/CPU/memory check. *(M)*
- [manual] **Opens and closes cleanly** and returns the player free to move. Pausing the world is fine; leaving it paused is not. *(M)*
- [manual] Hand-painted or properly drawn art, never crude canvas primitives or CSS squashes. *(M)*

---

## 3. Difficulty: no easy wins (M, E, L, S, A) (Erik, Dec 14, 2026)

The drink hold-to-fill game (hold to chug, tap to burp, overflow loses) is the reference: you can genuinely miss it.

- [auto] **A win takes real skill.** The best result (WIN, PERFECT, SPOTLESS) cannot be reached by mashing, by holding, or by doing nothing. The checker drives each game with real pointer events: mashing at 12 taps a second, holding the whole run, and idling. None of them may win. *(M)*
- [auto] **Misses are possible.** A careful player can lose. Every game has a bad-run path that real input can reach, not only a timer that runs out. *(M)*
- [auto] **Mashing is penalized.** Tapping faster than the game asks must cost something (overheat, overflow, choke, a miss), never just finish sooner. A timing window must not be wide: the perfect zone is at most 15% of the bar and good-or-better at most 45%, so random taps earn at most 40% of the best pay and a flawless run by luck is under 1%. *(M, L)*
- [auto] **A perfect needs a streak.** A top result needs several clean beats in a row (three Perfect steps for a Spotless shift), not one lucky tap. *(M)*
- [auto] **A relaxed player does not 100% it.** A steady, unhurried rhythm may reach a normal result, but not a win every time. *(M)*
- [auto] **Harder for bigger rewards.** A full-heal win, a 1.5x win or a bigger payout must be harder to earn than a plain one: narrower windows, a faster fail, a longer streak. State the intended win rate for each reward tier in the plan (for example a relaxed player 25%, a good player 70%). *(E, L, S)*
- [auto] **No auto-win path ships.** Nothing in a release build may let a run play itself: `FFF_EATG_BOT` is never assigned in the build, and the hook that takes a bot must sit behind a test-only flag. *(E)*
- [manual] It still feels fair: a loss shows what went wrong, and a retry is quick. *(M)*

The eating games are the worked example (3.1). GGD-378 phase 2 (Dec 14, 2026) extended it: every food or drink a shop sells has its own prep game with its own failable twist (never a reskin, and a can must be drawn as a can), and every soda has a drifting, narrowing sweet spot; rates in GAME_BALANCE.md §2.5.

### 3.1 Worked example: the eating games (GGD-378, Erik approved Dec 14, 2026)

This is how the eating games meet each section 3 rule. Use it as the template for a new food or drink game. The design itself is recorded in `docs/STORY_BIBLE.md` §7b.

| Rule | How the eating game meets it | Measured (`docs/GAME_BALANCE.md` §2.4) |
|---|---|---|
| A win takes real skill | The sweet spot drifts and narrows toward the end; WIN needs every bite, 0 coughs and at most 1 slip | Skilled bot 42-65% WIN; mash, hold and idle never win |
| Misses are possible | A tap outside the sweet spot is a slip; each food's twist can fail (torn nori, toppled pudding, ripped wrapper) | Okay bot 1-14% WIN, mostly CLOSE |
| Mashing is penalized | A tap faster than `BC.fast` (0.24 s) adds heavy choke; 3 coughs = BAD | Mash 12/s and steady 6/s: 100% BAD (headless N=300 and browser 10/10) |
| A perfect needs a streak | WIN = all 6-9 bites clean in a row through the twist | n/a |
| A relaxed player does not 100% it | Careless 1.5/s runs out of time or chokes | 0-2% CLOSE, otherwise BAD |
| Harder for bigger rewards | Per-item `bn/bt/bsp/bw0/bw1` scale with the heal: hot lunch and omurice are hardest, candy easiest | Skilled WIN: lunch 43%, omurice 42%, candy 65% |
| No auto-win path ships | Bots run only in `EATG.sim` or with `window.FFF_EATG_TEST === true` | `difficulty/no_auto_win_bot_*`, `quick.py` gate check |
| Quit safely (section 2) | On-screen Quit (drawn 70x40, hit box 86x58) plus Escape; food is never lost | `minigame/eatg_quit_path` PASS |

Tests: `node tools/eatgame/eat_test.js` (107 checks) and `tools/quest_check`. Review clips: `review/ggd378_<food>.mp4`.

---

## 4. Payouts and the balance doc (M, L, S, A)

- [auto] **The Coin Laundry always out-earns Shōnen Showdown.** Per minute and over the whole chapter, with Showdown's prices left exactly as they are (Erik, Dec 13–14, 2026; reworked in GGD-312, Dec 16). The checker reads the Laundry pay constants (`BASE_STEP`, `PERF_BONUS`, `SPOT_BONUS`, `PAY_CAP`, `OPEN_BASKETS`, `CAP`, `SPARE_CAP`, `SPARE_COOL`, the 10-step table, one basket per street) and the Showdown purses and bet caps (`HH_PURSE`, `HH_CAP`, `HH_ORDER2`) and compares them: (1) per minute with baskets, (2) per minute with an empty shelf (the lost-and-found tray: at most ¥10 per 45 s), (3) total for the chapter, which must clear Showdown by a 1.25 x margin. The shift length is **measured** (real-clock shifts by a typical-player bot, must be 25–35 s) and the Showdown rematch length is an assumption; the report says so. Random-tap win rate must stay 40–65%. *(L, S)*
- [auto] **Arcade cabinets pay tokens, never yen** (`TN_ECON` is the one table). *(A)*
- [manual] A new payout is a row in `docs/GAME_BALANCE.md` before it is a number in the code, and the Laundry's figures are in that doc too. Mark anything unmeasured **[unverified]**. *(M)*
- [auto] Showdown prices, purses and caps are not changed by a quest or minigame change. If one has to move, ask Erik, then update §1.8. *(S)*

---

## 5. Food and drink prep minigames (E)

- [auto] **Every food or drink a shop sells has a prep minigame.** A shop item with an HP or SP effect, a `drink` flag or a `full` / `tea` / `spOnly` effect must open an EATG game (its own `eat` target, or its id in the ITEMS table). No plain cut-in. The checker scans every shop and menu catalog. *(E)*
- [auto] **Its own fitting game, not a reskin.** Two foods sold from the shops must not share the same mechanics signature (same game, tier, flags and numbers: only art and text differ). The udon prep (boil, pour, top, then the slurp) is the good example. Innovation is welcome: pouring, timing, stacking, rhythm, balancing, whatever fits the food. *(E)*
- [auto, flag for review] A game family with more than six foods is a smell. Two table entries with the same name and tag are a mistake. *(E)*
- [manual] The minigame gives the item at the end, and the result rows tell the truth about what it gave. *(E)*
- [manual] Food from a shop where a fight can happen follows the building rules in `docs/BUILDING_STANDARD.md` §13–14 as well. *(E)*

---

## 6. Per-chapter sections

### Chapter 1
- Side quests `sq_kenta`, `sq_aya`, `sq_riku`, `sq_yuto` use `SQDEF` (steps, offer, turn-in, prog and idle lines), `SQ_REW` (5 Spirit Essence) and `XP2.GXP` / `XP2.SQH`. Leave the Ch1 bully close-up art alone.
- Shōnen Showdown handheld students (Sota, Rin, Kaito, Haru, Yuto, Glitch) keep their purses and caps (§1.8).
- Nothing in Chapter 1 is changed by this standard except through GGD-365.

### Chapter 2
- Quests are the `cq2_*` ids in `C2Q` with Map text in `C2QLOC`, driven by `c2QStart` / `c2QStep` / `c2QDone` and mirrored into `SAVE.qs`. The five Hold-the-Street quests (`cq2_nq_*`) and the faction quests (`cq2_s2_*`, `cq2_tk_*`, `cq2_ca_*`, `cq2_j_*`) follow the same rules.
- **Coin Laundry (FFF_LN, Rei):** one basket is one shift of 2 loads x 5 steps (Whites, then Colors: sort, soap, wash, dry, fold; about 28 s), pay 2 per Good step, 4 per Perfect, 10 for a Spotless shift (all 10 Perfect), cap 50. Baskets: 3 at opening and 1 per street taken, shelf of 4. Empty shelf: the lost-and-found tray pays up to 10 and comes back 45 s of real time after use. On-screen Quit (tap twice) plus Escape. It must always out-earn Showdown (4).
- **Shōnen Showdown adults (Mayu, Gen, Kōji, Dash, Hayami, Emi):** rematch wagers from finite purses (§1.8); first wins pay stars, not yen.
- **Game Center cabinets (Chuo Crisis, Shōnen Showdown, Midnight Chuo, Kitsune Blaster, Ember Run):** tokens only, one cabinet shell (how to play, INSERT COIN, continue for ¥1).
- **Food and drink:** Kitsune Udon (kitsune, curry), Ramen Kitsuneya (shoyu, miso, tonkotsu), Izakaya Tanuki, Waga Row and the Depot counters, the bathhouse milks. Every item needs its own prep game (5).

### Chapter 3 and later
Add a section here when the chapter starts: its quest ids, its payout rows in `GAME_BALANCE.md`, and which minigames carry over.

## 7. Table games (T) (Erik, Dec 14–15, 2026)

Every card or table game meets the **Club Kitsune bar**. Club Kitsune's casino kit (the `#sheet` panel, `.ck2t` felt, chip row, flying cards, `ck2Sit` chairs) is the bar for how a table looks and feels. The after-Jin card room table (GGD-388 D5) is the worked example that meets every line. A table is anything that seats Ryo to play cards, dice or a wheel for stakes: casino tables, `kabu()` in any mode, and any new game registered as a table.

- [auto] **A sit-down chair starts it.** Ryo walks to a chair, sits (the `ck2Sit` cinematic, a `CK2_TS` seat), and the game opens from that seat. No menu or floor tap opens a table. *(T)*
- [auto] **Seated NPC players play their own visible hands and react (multi-seat card tables).** At a multi-seat card table, at least one seated NPC plays a hand you can see on the felt. Keep their hands small and on their own side, out of the dealer and You areas. They react when they win or bust: a speech bubble, a tag, or a `ck2React` pose. Their money is their own and never touches Ryo's yen or a cap. Solo tables by design (Fox 21), wheels (Moon Wheel) and one-on-one story duels (Jin's story Oicho-Kabu, where Jin is both dealer and opponent) are exempt: they are marked `solo: true` in `quests.json` and the check is SKIP (decided Dec 15, 2026; Erik can overrule). *(T)*
- [auto] **The casino kit's chip UI and real deal and flip animations.** Bets are kit chip buttons. Cards fly in from the shoe (`.c2.fly`), and a face-down card turns over (`.c2.flip`). A card that is just swapped or re-slid is a WARN. No card simply appears. *(T)*
- [auto] **Results, stamps and pops never cover cards or labels.** Result pops, "CUT OFF" and similar go on a ribbon on the felt's edge, or in the status row. Never use the kit's centre pop (`#winpop`, at 34% of the frame height), because it lands on the dealer's hand (measured Dec 15, 2026: it covered 5 cards and the POT label on the Kitsune Table). *(T)*
- [auto] **Yen is readable and the state saves.** The stack or yen is in the top bar in the `¥1,234` format. The bet is written when it is placed and the result when it lands, through `root.fffMoneySave`. A plain `save()` waits until the panel closes (`W.dlg`), so it doesn't count. A stack left on the table comes back on load, and a bet in play is lost. A reload can't dodge a loss or reset a cap. Kitsune Slots is a machine, not a table, but it saves the same way: at the spin and at the payout. *(T)*
- [auto] **High-stakes tables have a house edge and a nightly cap, documented and below the Coin Laundry.** The house cut and the nightly cap are constants in the code and numbers in a `docs/GAME_BALANCE.md` section. The cap is at most the best Laundry basket, and nights × cap is under the Laundry's chapter ceiling (GAME_BALANCE section 7.5). *(T)*
- [manual] Club Kitsune quality by eye at 390x844: hand-drawn felt, real sounds (`ck/mg/*.mp3`), seated sprites in the room behind the panel. *(T)*

**Registering a table.** Every table is an entry in `tools/quest_check/quests.json` under `tables` (see its `_doc`). quest_check finds tables by casino seats (`CK2_TS` keys), casino games (the `CKG.game` dispatch), `kabu()` calls, and `TABLE_GAME: <id>` markers. A table it finds that no entry claims is a FAIL (`table/every_table_is_registered`). A new table game adds its entry, and a `TABLE_GAME:` marker if it uses neither the casino kit nor `kabu()`, before it ships.

**Status on Dec 15, 2026, after 3e** (quest_check --static). Every registered table passes: the card-room table, Kitsune Table, Fox 21, Moon Wheel and Jin's story Oicho-Kabu. In 3e Jin's story game moved into the same table panel (felt, chips, flying deal, turn-over flip, ribbon pops). Jin deals, the 60 yen cup is his stake and never Ryo's yen, there are 5 hands, hand 3 is the planted seven, and the lines and events are unchanged. It is marked `solo: true` because nobody else is seated in that scene. The Kitsune Slots yen now saves at the spin and the payout.

---

## What the checker runs

| Section | Mode | What it does |
|---|---|---|
| 1 Quests | browser | every `C2Q` id: name, steps, Map text, `c2QT()` per step, save round trip, done, old save |
| 2 Minigames | static + browser | tutorial text, quit path, sound, Laundry touch targets and text size at 390x844 |
| 3 Difficulty | browser + static | real pointer-event probes (mash, hold, idle), bite-food win matrix, Laundry timing odds, FFF_EATG_BOT hooks |
| 4 Payouts | static | Laundry vs Showdown (per minute, empty shelf, chapter), arcade tokens, balance-doc coverage |
| 5 Food and drink | static | every sold item linked to a game; reskin groups; duplicates |
| 6 Process | static | new quest / minigame registered in `quests.json` with reward, source, tutorial, quit |
| 7 Table games | static | every table found (casino seats and games, `kabu()` calls, `TABLE_GAME:` markers) is registered; per table: chair, NPC hands + reactions, chip UI, deal and flip, no centre pop, yen + saves, high-stakes edge/cap/doc/under the Laundry |

---

## Known gaps at creation (Dec 14, 2026 dry run, line numbers drift)

Found by the first run of `tools/quest_check` on ch2-combined. They are not fixed by this standard; they are the backlog it exposes.
- **Sold food and drink with no prep minigame:** Kake udon, Tsukimi udon, Nabeyaki udon and Barley tea (the udon counter), Hojicha (Chiyo), Canned coffee (Depot), Oolong tea (Ramen Kitsuneya).
- **Reskins among sold items:** onigiri, yakitori, melon bread, yakisoba bread and an-toast share one mechanic; omurice, karaage and the hot lunch share one; candy, dango, edamame and pudding share one. *"Melon" and "Melon bread" were the same table entry twice; GGD-378 removed the duplicate ('melon' is now an alias of melonbread).* The eight bite foods each now have their own twist (GGD-378); the dango and edamame reskins remain.
- **Eating games are too easy:** *fixed on ch2-combined by GGD-378 phase 1 (Dec 14, 2026; see GAME_BALANCE.md §2.4).* Mashing and steady tapping now always choke, and a skilled player wins about 40-65%. Was: every bite food 100% won by mashing at 12 taps a second or a steady 6 a second. The noodle, coffee and drink games already beat mashing, holding and idling.
- **Coin Laundry vs Showdown:** fixed by GGD-312 (Dec 16, 2026): the Laundry now wins per minute with baskets (best ¥75 against ¥6.7), with an empty shelf (¥13.3 from the spare tray), and over the chapter (ceiling ¥450 against Showdown's ¥315). `GAME_BALANCE.md` §7.6 has the figures. The shift time is measured, the Showdown rematch time is still assumed (see the report).
- Chapter 2 quests declare their rewards in `C2Q_REW` and `quests.json` (GGD-381); a quest that is not in the table (a side quest) pays the old flat ¥15.
- **No auto-win gate:** *fixed by GGD-378.* Bots now run only in `EATG.sim` or when `window.FFF_EATG_TEST === true`. Was: `FFF_EATG_BOT` never assigned, but the bot hook was reachable in production.
- **Laundry on-screen quit:** fixed by GGD-312 (a Quit button under the big button, tap twice; Escape also quits and the steps already done are paid). *The eating game half was fixed by GGD-378 (on-screen Quit + Escape).* The eating-game worked example is section 3.1.

---

## Lessons (dated rules from Erik's catches; add one every time)

Format: date · quest or minigame · what Erik caught · the rule · checker coverage.

- **Dec 14, 2026 · Eating and drinking games.** Erik caught that the eating games could be 100%'d too easily; the drink hold-to-fill game (hold to chug, tap to burp, overflow loses) is the model because you can genuinely miss it. **Rule:** section 3, no easy wins; a perfect or WIN takes real skill, misses are possible, mashing is penalized, bigger rewards are harder. **Checker:** `difficulty/no_trivial_win_*`, `difficulty/bite_*`, `difficulty/laundry_*`, `difficulty/no_auto_win_bot_*`. The per-food redesign is now the section 3.1 worked example.
- **Dec 14, 2026 · Food and drink shops.** Erik asked that every food or drink a shop sells have its own fitting prep minigame, never a reskin. **Rule:** section 5. **Checker:** `minigame/every_sold_food_drink_has_a_prep_minigame`, `minigame/no_reskins_among_sold_items`.
- **Dec 13–14, 2026 · Coin Laundry and Showdown.** Erik set the standing rule that the Coin Laundry always out-earns Shōnen Showdown (per minute and over the chapter) and that Showdown's prices stay. **Rule:** section 4. **Checker:** `balance/laundry_beats_showdown_*`.
- **Dec 14, 2026 · Eating games (approved).** Erik approved the reworked eating games (3:08 PM ET: "The food games look beautiful, I love it."). **Rule:** they are the model for food and drink minigames; section 3.1 is the worked example and `STORY_BIBLE.md` §7b records the design. **Checker:** `difficulty/bite_*`, `minigame/eatg_quit_path`, `tools/eatgame/eat_test.js`.
- **Dec 14–15, 2026 · Card and table games.** Erik asked that card and table games match the Club Kitsune casino (sit-down chairs, seated players, chip UI, real deal animations). In the card room he caught that the regulars only sat there, that the CUT OFF stamp covered the dealer's cards and the BET label, and that doors must carry no marker. **Rule:** section 7. **Checker:** `table/*` in quest_check, and building_check `lines/holder_possessive_spelling` for "Nails'", never "Nails's".
