# The Blade and the Flame: Game Balance Reference

**Purpose.** This is the single home for all game-balance analysis: XP, bond XP and pay, Spirit, Essence, bond perks, difficulty, the level-gap decay, the sims and their conclusions.

> **Check here before re-running any analysis.** When Erik asks to "check the numbers", read the relevant section first. Only re-run a sim when the code has changed since the section's date or when the question isn't answered here.
>
> **Update rule.** Whenever any balance number is retuned, or a sim is re-run, update the affected section and add a dated line to the changelog at the bottom. Mark anything unmeasured as **[unverified]**.

Line refs point to `index.html` in this worktree as of Dec 13, 2026 (HEAD `a1ee0a43` plus uncommitted edits). Lines drift, so search for the quoted anchor (function or variable name) rather than trusting the number.

---

## 1. Current systems (pre-rebalance, as of Dec 13, 2026)

### 1.1 Party level and XP
- **One shared party level:** `playerLv()` (19745) returns `STORY.bondLv(SAVE)`. XP is stored in `SAVE.bond.px`.
- **NEED:** `BOND.XP.NEED = [90,150,230,322]`, then ×1.4 per level (`GROW`, `bondNeed` ~17038). `bondTot(l)` gives the cumulative XP (17041).

  | Lv | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | Cumulative XP | 90 | 240 | 470 | 792 | 1,243 | 1,874 | 2,758 | 3,995 | 5,727 | 8,152 |
- **No hard cap.** `bondMax` and `bondCap` return Infinity.
- **Ceilings (Normal XP mode only):**
  - Ch1: `XP2.CEIL = 750` until Gouki's first win (`xpWin`, 20294).
  - Ch2: `XP3.CEIL = 5035` until Kagerō falls (`xpWin2`, 20335).
  - Above a ceiling, `CEIL_N = 5` applies: every 5th win pays 1 XP and the rest pay 0 (counters `B.cw` and `B.cw2`). The result's `kind` gets a `:ceil` suffix.
  - Boss, bond and quest XP are not gated. NG+ (`SAVE.ngp`) has no ceiling.
  - Ch1 and Ch2 behave the same way.
- **Level-gap decay:** `xpFoe` (20293) and `xpFoe3` (20328) use d = party Lv − foe Lv.
  - d ≤ 0: full BASE × grade × mult.
  - d = 1: 50%.
  - d ≥ 2: flat 1.
  - Minimum 1 per foe. Grade multipliers `XP2.GM`: S 1, A 0.75, B 0.5, C 0.25.
- **Ch1, `XP2` (20291):**
  - `BASE = [1,1,1,2,2,3,3]`, indexed by foe level (L1..L5 pay 1, 1, 2, 2, 3).
  - `SUB`: mb_lib 4, mb_art 5, mb_cafe 6, mb_field 8. `GOUKI` 50.
  - `GXP` (quest guards) 6/8/10/12 × grade. `SQH` (side-quest hand-ins) 15/20/25/30. `BOND.XP.QUEST` 2.
  - `G_HALF` 0.5, `G_REP` 2.25.
- **Ch2, `XP3` (20317):**
  - `BASE {5:4, 6:5, 7:6, 8:7, 9:8, 10:9, 11:10}`.
  - `ARC`: masa 5, goda 6, jin 7, tetsu 8, nails 9, tower 9, kagero 10.
  - `BOSS`: masa 25, goda 30, jin 35, tetsu 35, nails 40, ban 40, kagero 100.
  - `LT`: kaneda 15, kanzaki 15, ogata 15, flip 20, tsuge 25.
  - `CHAIN` 40. `G_HALF` 0.5, `G_REP` 2.25. `VARY` 0.4: grunts roll +1 level 40% of the time; lieutenants and bosses sit at arc +1.
- **Calming (Normal only):** a beaten Ch1 zone drops to Lv1 (`dgLvNow` 19742, 19744; `c1eGroupLv` 42446).
- **Tier marker:** `tierOf` (19750) shows weak / even / strong against the party.
- **Scene XP:** `SIT_XP = 4` (86655), `ART_SKETCH_XP = 3` (28539), plus the `BX` table. About 3% of the total.

### 1.2 Bond XP and pay
- **First (path-locking) pick:** `BOND.XP.PICK = 20`, paid by `bondPick` (17079).
- **Ch1 `BOND.PAY` (17033), best/mid/clash:**
  - mini_mb_lib 90/45/18
  - mini_mb_art 80/40/16
  - mini_mb_cafe 90/45/18
  - mini_mb_field 95/48/19
  - dg_gouki and gk_stands 85/43/17
  - `GKBC_PAY` (30253) overrides gk_stands at runtime (~30405).
  - Fallback `BOND.XP.GRADE` is 118/59/24.
- **Ch2 moments (effective values, CH2XP block B, ~71813–71819).** `P(b)` gives best b, mid round(b/2), clash round(b/5).
  - c2nq_door 40
  - c2_masa_after 300 (c2_cheap is an alias)
  - c2_goda 300
  - c2_jin_after 310
  - c2_ledger 320 (Tetsu)
  - c2_offer 320 (Nails)
  - c2_eve 340 (Ban)
  - c2_kagero 650
  - c2lm_arcade, game, sento, depot, market, pier and dock 20 each. Market, pier and dock are Ch3 calls set by the same loop.
- **Labels:** M1 = c2_goda, M2 = c2_masa_after, M3 = c2_offer, M4 = c2_ledger, M5 = c2_eve.
- **Superseded definitions:** older definitions at ~68977, 32565, 33788 and 71656–71659 (700–935) are overridden. Don't quote them.
- **`bondCallPay`** (23823) works out the number the bond tab shows.

### 1.3 Essence (Spirit Essence, `SAVE.ess`)
- **Enemy drops:** `essAdd` (20367) with the `LD` table (20366). The values come from `CARD_DATA.ladder.essDrop` {fight 1, fightP 0.5, mini 4, boss 8}, with code fallbacks sub 6 and kagero 10. Repeat fights pay 0.
  - Normal fight: 1 Essence, with chance by grade S 100%, A 75%, B 50%, C 25% (`essFightP`, 20368).
  - Mini-boss 4, sub-boss 6, Gouki 8, Kagerō 10.
- **Bond choices pay NO Essence today.** Checked `bondPick`, `bondAsk` pick (~25564), the Ch2 PAY block, `bondCallPay` and every `essAdd` caller.
- **Other sources:**
  - tutorial wins +4 each (24812)
  - Ch2 locker +5 (32737)
  - books (17967, 33120)
  - faction quests +5 (33553, 33597)
  - bike chase (36963)
  - gang-clash wins +2 (42330; a "back a side" street choice, not a bond answer)
  - Ban egg +30 (84025)
  - Ch2 medallion and boss quests +5 each (eight quests, §8.3)
- **Spending:**
  - Upgrade slots: Common 1, Uncommon 2, Rare 3, Epic 3, Legendary 4. Cost per slot 8/12/18/28/40.
  - Genji evolution Common→Uncommon costs 10 (`evoPrice` 17724). Rare 25, Epic 50 and Legendary 100 exist as data only.
- **Ch1 Essence income:** about 60 (≈37 from fights, 16 from mini-bosses, 8 from the boss), estimated from the XP sim's win count × the drop table. **[estimate, not a direct measurement]**
- **Ch2 Essence income:** **[unmeasured]**. Quest Essence (§8.3) adds up to +30 on the Nails run and +20 on the Jin run **[estimate]**.

### 1.4 Spirit and specials
- **Special:** needs `spiritMax` 40 (`sigReady`, 5185). Using it empties the bar (5236).
- **Gains:**
  - Cards by rarity: common 5, uncommon 10, rare 10, epic 15 (rules, 4843).
  - Hand refresh +10 (~5511).
  - Combos cost 10 or 20 (`combo.cost`); `comboMax` is 3 unless a chapter sets it (17096).
- **Carry-over:** Spirit carries between fights (`SAVE.sp` from `st.endSpirit`, 20420). In Ch2, sneak attacks add +10 (side) or +20 (back) (20124).
- **`pst.spPlus`** (5109) adds Spirit at fight start; it already exists as a bond-pick payoff. This is the lever used for the approved Lv2/Lv4 perks.
- **Sync Double** needs both fighters at 40 (`dblReady`, 5139).

### 1.5 Bond perks
Text is in `BOND.PERK` (17036). Mechanics: `bondPerks` (5247), `bondFight` (17094), Bulwark (5251), Rebound (`rebAdd` 5171, release 5309).

**Special damage:** `DMG = [12,14,15,17,18]` (17026), +1 per level after Lv5.

| Lv | Fierce | Strategic | Compassionate (`balanced`) |
|---|---|---|---|
| 1–2 | Guard break +1 | Mark +2 · counters +1 | Bulwark 1 turn · Guard 2 |
| 3–4 | Guard break +2 | Mark +3 · counters +2 | Bulwark 2 turns · Guard 3 |
| 5 | + Burn 2 a turn (3 turns) | + Keep +10 · Bench +5 | Bulwark 3 · Guard 4 · Rebound ≤6 |
| 6 | Burn 3 | Mark +4 · counters +3 · Keep +15 · Bench +10 | Bulwark 4 · Guard 5 · Rebound ≤10 |
| 7–10 | Echo 20→35%, Sync Break II, In Sync, Awakening | same pattern | same pattern |

- **Lv2 and Lv4** currently only raise special damage.
- **Specials only.** Every perk trigger sits on the special, except:
  - Strategic counters apply to Aoi's counter cards (`ctrPlus`, 5347/5354; Ryo never counters).
  - Mark and Rebound are set by the special but pay out on the next attack card.

### 1.6 Grinder XP mode (to be removed)
Stored as `ST.set.xpMode` and mirrored into SAVE (17958, 34820). Checked by `xpGrind` (19739) and `c2v2Grind` (42613).

| Effect | Where |
|---|---|
| Story picks, banter, quests and side-quest hand-ins ×0.5 (Ch1–2 only) | `bondGain` 17072 |
| Ch1–2 bond calls ×0.5 (Ch3 calls exempt) | `bondCallPay` 23823 |
| Boss, sub-boss and lieutenant first wins and quest guards ×`G_HALF` 0.5 | `xpWin` / `xpWin2` |
| Repeat fights ×`G_REP` 2.25 | same |
| No ceiling, no Calming | 19742, 19744, 42446; ceiling checks in `xpWin` / `xpWin2` |
| Respawn 120 s (Normal: Ch1 outdoor 32 s / groups 300 s; Ch2 street 180 s / group 300 s) | `C1E.RESPAWN` 42436, 42443; `C2V2.RESPAWN` 42577, 42671 |
| Settings row and handler; carried into NG+ | 34866, 34962; `NG_SETTINGS` 39106 |
| Tests and tools | `tools/ch2xp/test_ch2xp.py` (11 refs), `tools/bond/bond_test.py` (9), `tools/ngp/ngp_test.py` (1), `ch1_sim.js` and `ch2_sim.js` (1 each) |

### 1.7 Enemy strength (difficulty) and enemy levels
- **Setting:** `ST.set.foeStr` = weak / normal / strong / max, shown as Weaker / Normal / Stronger / Strongest (settings row 34865).
- **Damage:** `foeMul` (8702) is ×0.8 / ×1 / ×1 / ×1.2, applied to enemy attack values by `foeStrength` (8703).
- **Ch2 HP:** `HPC.TD` (74342) holds one explicit table per setting. Normal is `HPC.T` (74339), columns [solo, pair, trio, lt, boss]:
  - Lv5 [24,16,12,40,50]
  - Lv6 [26,18,14,44,54]
  - Lv7 [28,20,16,48,58]
  - Lv8 [30,22,18,52,62]
  - Lv9 [32,24,20,56,66]
  - Lv10 [34,26,22,60,70]
  - Kagerō 74, Ban rematch 72.
- **Ch2 HP level:** `HPC.lv` (74352) = min(9, 5 + seals), or 10 for Kagerō and the roof. `C2STAGE` is effectively [5,5,6,7,8].
- **Crew count:** 1 / 1 / 2 / 3 by setting (73729). Ban's plan reads both the setting and bond level, g = max(0, 10 − Lv) (`R.banPlan`, 83710).
- **What a level changes:**
  - **Ch1 outdoor gangs:** deck by level (`OUT_DECK` 18711: L1 poke/shove/block; L2 +punch; L3 +snack; L4 +kick; L5 +taunt and Gang Up). AI skill `OUT_SKILL` {.55,.7,.8,.88,.95} (18718, applied 8721). HP `G38B.HP` 8/8/9/9/10 (41793), trios 2 less.
  - **Ch1 indoor bases:** fixed character decks. Level changes only XP, the marker and the ambush.
  - **Ch2:** HP only. Decks are the same at every level (grunt attack cards average about 6.2, max 8; Kagerō averages 7.6). AI skill stays at the 0.8 default.
  - **Ch2 depot Rider sub-types (GGD-388 D1, Dec 14, 2026):** Rider Loader (c2_rider_loader, Crate Shove: attack 7 + Guard 1) and Rider Mechanic (c2_rider_mechanic, Torque: attack 6, breaks 1 Guard). Grunts: HP from HPC.T like every Ch2 crew (Lv5 solo 24 / pair 16 / trio 12), level 6 in the depot, AI skill 0.8, XP base 12.
  - **Ch2 arcade Toll Lookout (GGD-388 F, Dec 15, 2026):** Toll Lookout (c2_toll_lookout, Punk crew, Nails' toll booth zone before the boss only; Whistle: attack 3, cost 1, a plain hit - the data.json ally +2 / solo stagger stays unwired). Grunt: HP from HPC.T (Lv9 solo 32 / pair 24 / trio 20), AI skill 0.8, XP base 24.
  - **`c2dmg`** (8722) is a per-wave attack-card tweak. It is the hook for the Hard tiers.

### 1.8 Shōnen Showdown and Spirit Conditioning
- **Conditioning** (`FFF_COND`, 89446) is a combo-cost discount only, with `unlock [3,6,9]` pooled stars (89447).
- **Stars:** pooled stars = 1 + floor(first-win quarters ÷ 4), capped at 10. Only first wins count (`hhReward`, 90343).
- **Reachable now:** 12 challengers (`HH_ORDER` 89455 and `HH_ORDER2` 89511), so 4 stars max and only Conditioning I.
- **Erik:** 3 stars in Ch2 is intended; more players come in Ch3–5.
- **Tier III** only changes the 4-card combo cost, and 4-card combos aren't allowed yet (`comboMax` 3).
- **Rematch wagers (GGD-318, Dec 14, 2026).** After a first win, a rematch can carry an optional bet. The stake comes out of that player's purse (`HH_PURSE`, no refill inside a chapter) and is capped at `min(HH_CAP, your yen, their money)` (`hhBetMax`).
  - Ch1 students are unchanged: sota/rin/kaito/haru/yuto cap 3 (purses 12/18/20/22/22), glitch cap 5 (purse 30).
  - Ch2 adults (was cap 3 for everyone, purses mayu 25, gen 30, koji 32, dash 26, hayami 35, emi 30):

    | Player | Cap | Purse |
    |---|---|---|
    | mayu, dash | 5 | 40 |
    | gen, koji, emi | 7 | 55 |
    | hayami | 10 | 70 |

  - Bet buttons (`hhBetPicks`): when the max bet n is 5 or less, it's the old row ¥1…¥n. Above 5 it's four stepped picks that always end on n: n 6–8 gives ¥2/¥4/¥5/n (n=7: ¥2/¥4/¥5/¥7), n 9+ gives ¥2/¥5/¥7/n (n=10: ¥2/¥5/¥7/¥10). "No bet" always comes first.
  - All six adults start Ch2 with a full purse, so suite rule #20 (gold challenger box from a fresh Ch2 start) still holds. Saves that already stored a lower purse keep it (`hhMoney` clamps to the new max but doesn't top up).
  - Phone Records tab: beaten town rivals show their range under the tile (¥1–5 / ¥1–7 / ¥1–10, or "broke").
  - **[unverified]** No sim of yen income versus these purses yet.

---

## 2. Analysis and sim results already done

### 2.1 XP pacing sim (Dec 13, 2026)
**Method:**
- Headless chromium runs a copy of `index.html` and calls the game's own XP functions along scripted Ch1 and Ch2 routes.
- Ch2 starts from the px at the end of Ch1.
- Grade A, 4–8 seeds.
- Scripts: `docs/balance_sims/xp/` (see §6).
- The baseline matches `tools/ch2xp/CH2_BALANCE_DRAFT.md`, and a re-run on Dec 13 reproduced it exactly.

**Profiles:**

| Profile | What it does |
|---|---|
| normal | outdoor fights = 3 |
| complete | side quests + scenes + linger 4 + outdoor 3 |
| light | no outdoor fights, half the men |
| mid_ans | mid answers |
| heavy | side quests + scenes + outdoor 10 + farming |

**Baseline (current build).** Level is shown as Lv + progress, so 4.32 means Lv4 and 32% of the way to Lv5.

| Mode / profile | Gouki arrival (Lv / px) | Ch1 end | Kagerō roof | After Kagerō (px) |
|---|---|---|---|---|
| Normal / normal | 4.32 / 574 | 4.74 | 8.92 | 9.38 (4,644) |
| Normal / complete | 4.85 / 744 | 5.20 | 9.66 | 10.07 (5,888) |
| Normal / light | 3.93 / 455 | 4.37 | 8.46 | 9.05 |
| Normal / mid_ans | 3.67 / 392 | 4.05 | 7.91 | 8.28 |
| Normal / heavy | 5.0 / 790 | 5.29 | 9.83 | 10.19 |
| Grinder / normal | 3.81 / 428 | 4.08 | 8.19 | 8.50 |
| Grinder / complete | 4.31 / 569 | 4.52 | 8.77 | 9.05 |
| Grinder / light | 3.06 / 253 | 3.35 | 7.31 | 7.73 |
| Grinder / heavy | 5.2 / 883 | 5.35 | 9.40 | 9.62 |

**Baseline source shares (completionist):**
- Ch1: picks 52–55%, fights 22%, side quests 13–14%, bosses 8%.
- Ch2: picks about 52–56%, fights about 18%, bosses about 8%, side quests about 18%.

**With the approved rebalance (§3, config "D125"):**

| Mode / profile | Gouki arrival | Ch1 end | Roof | After Kagerō |
|---|---|---|---|---|
| Normal / normal | 4.50 / 633 | 4.79 | 9.23 | 9.46 |
| Normal / complete | 4.89 / 756 | 5.12 | 9.66 | 9.89 (5,532) |
| Normal / light | 3.32 / 314 | 3.71 | 8.05 | 8.37 |
| Normal / mid_ans | 4.29 / 562 | 4.52 | 9.01 | 9.17 |
| Normal / heavy | 5.09 / 833 | n/a | 9.79 | 10.02 |

- **Source shares after the rebalance (completionist):**
  - Ch1 (846 XP): enemies 62%, bonds 22%, quests 15%.
  - Ch2 (4,687 XP): enemies 63%, bonds 23%, quests 14%.
  - A main-path player with no side quests gets about 76% enemies, 23% bonds and about 1% quests in Ch1.
- **Grade sensitivity (Normal / normal, Gouki / roof):** S 4.89 / 9.63, A 4.50 / 9.23, B 4.02 / 8.53. That is wider than the baseline's 0.4 spread.
- **Caveats:**
  - Light players fall about 1.2 levels behind at Gouki (baseline gap 0.4) and miss the Lv5 perks.
  - `banPlan` makes Ban harder for underlevelled players.
- **Grinder-mode rows** were simmed but are moot now that Grinder is being removed. At `G_REP` 1.25: normal 4.33 / 9.02, light 2.90 / 7.48, heavy 5.99 / 9.99.
- **Raw output:** `docs/balance_sims/results/xp/out*.json`.

### 2.2 Specials per fight and perk value sim (Dec 13, 2026)
**Method:**
- Capture the real battle setup from a `fight(['c2_hustler'])` call (player deck, special with bond perks, bench) at each path and level.
- Replay 500 fights per cell using the engine's own `aiMove` for both sides (player skill 0.85, foe 0.8).
- Spirit carries between fights. HP resets each fight.
- Compare perks on against the same special with perks stripped (brk, burn, mark, keepSp, benchSp, bulw, ctrPlus, rebCap removed).
- Foes: Ch1 bully (18 HP, 46 max), Ch1 mb_lib (31), Ch2 hustler solo (24, 55 max), Ch2 pair (16+16), Ch2 Goda (50).
- Script: `docs/balance_sims/perk/`.
- Noise is about ±0.5 HP and ±3 win-rate points.

**Specials per fight:**

| Fight | Player turns | Specials per fight |
|---|---|---|
| Ch1 bully | ≈7.5 | 0.20–0.24 |
| Ch1 mini-boss | ≈10 | ≈0.40 |
| Ch2 solo, Lv5 | ≈8.5 | 0.25–0.30 |
| Ch2 Goda | ≈13.8 | 0.65–0.75 |

That is about one special every 4 regular fights.

**Current perk value** (perks on vs stripped; HP saved per fight / win-rate points):

| Path | Lv1–4 | Lv5, Goda | Lv6, Goda |
|---|---|---|---|
| Fierce | 0 to +1 HP (noise) | +1.0 HP, +10 pts | +2.0 HP, +16 pts |
| Strategic | 0 to +1.6 HP, mini-boss only | +1.9 HP, +13 pts | +2.7 HP, +20 pts |
| Compassionate | 0 to +1.1 HP (noise) | +0.6 HP, +5 pts (pair: +1.8 HP, +10) | +0.9 HP, +7 pts |

**Conclusions:**
- Lv1–4 perks are practically invisible because specials are rare.
- Compassionate Lv5 is **not** over-tuned; it is the weakest path against bosses. An earlier paper estimate said otherwise and is withdrawn.

**Start-of-fight Spirit (`spPlus`)** is the same for every path:
- **+5:** specials go from 0.25 to 0.37 per fight in Ch2 solo; mini-boss +1.4–1.9 HP, +8–9 pts; pair +5–7 pts.
- **+10:** 0.41–0.45 specials per fight; mini-boss +3.4–3.6 HP, +15–19 pts; pair +15–21 pts. This is bigger than the Lv5 perk step.

**Path add-ons on top of Spirit:**
- Lv2: Fierce Burn 1 and Strategic Bench +5 each add about +4 pts on the mini-boss. Bulwark 2 turns at Guard 2 is about equal to Spirit alone.
- Lv4: Fierce Burn 1 + break 2 adds about +6 pts on Goda; Strategic Bench 5 + Keep 5 adds about +5 pts; Rebound cap 3 is about equal to Spirit alone.
- All within noise of each other, so balanced.

**Limits:**
- The Sync Double never fired in the harness.
- The player deck is the harness save's.
- Ch2 sneak Spirit isn't modelled.
- **Resolved (Erik, Dec 13, 2026):** Lv4 is cumulative (+5 at Lv2, another +5 at Lv4 = +10 total). This is the case simmed above. Note: at Lv4 this out-values the Lv5 perk step; Erik approved it anyway (more chances to use the special), and Lv5+ stays unchanged.

**Raw output:** `docs/balance_sims/results/perk/` (A = levels 1–6, B/C = earlier Lv2/Lv4 candidates, D2/D4 = Spirit and add-on candidates).

### 2.3 Other findings
- **Ch2 enemy levels feel the same except for HP** (§1.7). Readable fix: the `c2dmg` +1/+2 tiers, which are now Hard and Hardest.
- **Ch1 and Ch2 slowdown** work identically. Erik's "1–2 XP once maxed" is really 1 XP every 5th win, about 0.2 per win.
- **Difficulty mapping:** the existing four-tier Enemy strength setting maps straight onto Story / Normal / Hard / Hardest.
- **Tales of Arise comparison:** Tales of Arise scales enemy XP down by level gap (the model for our level-gap decay) and has no "area mastered" sign; our "Area mastered · XP slowing" ribbon is our own addition, approved by Erik if the UI is polished. Source: [GameFAQs combat guide](https://gamefaqs.gamespot.com/ps4/265989-tales-of-arise/faqs/80006/combat). Erik likes Arise's balancing as a reference..

---

### 2.4 Eating minigame win rates (GGD-378 phase 1, Dec 14, 2026)

Erik (Dec 14, 2026): the eating games were too easy to 100%. Before GGD-378, every bite food was won 100% of the time by mashing at 12 taps/s or by a steady 6/s. Bite v2 adds a choke meter (3 coughs = BAD), a moving sweet spot that tightens near the end, a mashing penalty, difficulty that scales with heal size, and one failable twist per food. WIN = every bite, 0 coughs and at most 1 slip. Timeout = CLOSE at 60% or more eaten, otherwise BAD. Rewards are unchanged: WIN 1.5x, CLOSE normal, BAD half.

Figures are win/close/bad %. Headless runs use `node ggd378/sim.js '' 300` on `tools/eatgame/load.js`, N=300 per cell, seeded. Numeric bots tap blind at the button. 'okay' plans taps on the sweet spot with 0.09 s timing noise, 'skill' with 0.05 s. The browser column used real pointer events at 390x844 (`ggd378/pw_rates.py`, 10 runs each). In the browser, mash 12/s and steady 6/s were also 10/10 BAD (choke) for all eight foods.

| Food | Twist | Mash 12/s | Steady 6/s | Careless 1.5/s | Okay | Skilled | Browser skilled (n=10) |
|---|---|---|---|---|---|---|---|
| Onigiri | wrap the nori | 0/0/100 | 0/0/100 | 0/1/99 | 2/76/22 | 54/44/2 | 4/6/0 |
| Melon bread | crack the crust | 0/0/100 | 0/0/100 | 0/0/100 | 6/77/17 | 50/50/0 | 4/6/0 |
| Yakisoba bread | slurp (hold, release on cue) | 0/0/100 | 0/0/100 | 0/0/100 | 8/84/8 | 52/48/0 | 3/7/0 |
| Pudding | wobble (topples past the red) | 0/0/100 | 0/0/100 | 0/1/99 | 7/74/19 | 55/45/0 | 8/2/0 |
| Hot lunch | eat in order (rice/karaage/pickles) | 0/0/100 | 0/0/100 | 0/0/100 | 1/85/14 | 43/57/0 | 7/3/0 |
| An-toast | spread the anko (hold) | 0/0/100 | 0/0/100 | 0/0/100 | 5/65/30 | 51/48/1 | 1/9/0 |
| Omurice | cut on the ketchup line | 0/0/100 | 0/0/100 | 0/2/98 | 1/73/26 | 42/57/1 | 3/7/0 |
| Candy bar | unwrap gently | 0/0/100 | 0/0/100 | 0/0/100 | 14/71/15 | 65/34/1 | 8/2/0 |
| Other bite foods (BITE2_STD: yakitori, karaage, sweet roll, dango, edamame) | none | 0/0/100 | 0/0/100 | 0/0/100 | 4-5/85-86/9-11 | 49-52/48-51/0 | not run |

- **Target:** mashing or steady tapping never wins; an average player mostly gets CLOSE; a skilled player wins about 40-65%. Hot lunch and omurice (the biggest heals) are the hardest; candy (the smallest) is the easiest.
- **Per-item knobs** (index.html `BITE2` config): bites `bn`, time `bt`, cursor speed `bsp`, zone width start/end `bw0/bw1`, slips allowed `bmiss`, twist `tw`. Shared constants live in `BC`.
- **Browser vs headless:** with n=10 the browser figures are noisy (pudding and candy 8/10, an-toast 1/10). They agree with the headless direction: no blind-tap style wins, and skill wins sometimes but not always. Pudding was measured before the Dec 14 wobble-gauge art pass, which is draw-only, and the headless pudding rates were unchanged afterwards (55/45/0).
- **Ch1 smoke** (`ggd378/ch1_eat.py`): Ch1 onigiri, lunch and pudding mash all end BAD, and Quit before input ends CLOSE. The heal amounts are unchanged.

### 2.5 Eating phase 2 win rates (GGD-378 phase 2, Dec 14, 2026)

Phase 2 split the last reskins (yakitori / karaage / dango / edamame / fruit milk), gave every soda a drifting, narrowing gold burp band plus one failable twist, and added the seven missing prep games. Figures are win/close/bad %, headless, N=200 per cell, seeded (`ggd378/sim2.js` on `tools/eatgame/load.js`). Mash 12/s, steady 6/s, careless 1.5/s and hold-the-whole-run never win anywhere (0% in every cell; the run table is in the Reported log). 'okay' = an average player (about 0.09 s timing error, a slower reaction to the twist cue), 'skill' = a good human (about 0.05 s).

| Food | Family | One failable twist | Okay | Skilled |
|---|---|---|---|---|
| Fizz cider | soda | brain freeze (gulp too long) | 11/90/0 | 41/59/0 |
| Cola | soda | surge (let go on the flash) | 11/90/0 | 66/35/0 |
| Orange soda | soda | the gold band hops between two spots | 16/84/1 | 45/56/0 |
| Ramune | soda | marble clogs the neck (tap to clear) | 6/52/43 | 59/42/0 |
| Energy drink | soda | surge, faster fizz | 6/94/1 | 37/63/0 |
| Coffee milk | soda (bottle) | brain freeze | 4/97/0 | 39/62/0 |
| Fruit milk | soda (bottle) | pulp clogs the straw (tap to blow it out) | 4/71/26 | 57/43/0 |
| Canned coffee | soda (can) | the pull-tab: hold to lift it, let go inside the gold arc (early = slips, late = sprays) | 12/88/0 | 57/43/0 |
| Kake udon | noodles | slosh (tapping too fast spills the broth) | 15/85/0 | 40/61/0 |
| Tsukimi udon | noodles | the yolk settles: hold still when it wobbles | 11/90/0 | 39/62/0 |
| Nabeyaki udon | noodles | the pot builds pressure, hold to vent the lid | 21/80/0 | 42/59/0 |
| Hojicha | tea | the leaves settle: do not sip while they swirl | 9/91/0 | 45/56/0 |
| Barley tea | tea | glug meter (too long a gulp chokes) | 13/11/77 | 60/9/32 |
| Oolong | tea | the aroma ring: tap as it closes | 21/79/0 | 64/37/0 |
| Yakitori | bite | flip the skewer on the gold ring | 5/85/11 | 52/49/0 |
| Yakisoba bread | bite | slurp, release on the cue | 9/82/10 | 55/46/0 |
| Karaage | bite | hold to blow it cool, let go before you run out of breath | 3/75/23 | 42/58/1 |
| Dango | bite | tap three beats in a row, off-beat is a slip | 2/64/35 | 60/39/1 |
| Edamame | bite | tap the pod as the ring closes; skip the rotten pods | 6/77/18 | 48/53/0 |

- **Canned coffee is a can** (soda family: the can in hand, a pull-tab, a "HEAT" gauge whose gold band you blow cool in). Its twist is the tab. No two of hojicha / barley tea / oolong / canned coffee share a twist (eat_test checks it).
- **Tap-spam lock:** two taps within 0.26 s shake the drink (no drinking for 0.85 s), on every soda, tea and coffee.
- Soda difficulty knobs per item: `sw0` / `sw1` band width (as a fraction of fizz rate), `fr` freeze rate, `cw`, `ci0`, `ci1` clog window and interval, `si0`, `si1` surge interval, `sm` slips allowed. Tab: `tbT` lift time, `tlo` / `thi` gold arc. Prep and tea twists use `xtw` with `xg`, `xa`, `xw0`, `xw1`, `xr`, `xrT`, `xrW`.
- Remaining easy: Blend, Iced and Café au lait (older coffee games) are still trivially easy for a bot. They were not part of phase 2 and need a pass of their own.

## 3. APPROVED rebalance spec: GGD-362 (approved Dec 13, 2026, built Dec 13, 2026 on ch2-combined, unpublished)

### 3.1 Ch1

| Item | Old | New |
|---|---|---|
| `XP2.BASE` L1..L5 (array [idx0..6]) | 1,1,2,2,3 ([1,1,1,2,2,3,3]) | 3,3,5,7,9 ([1,3,3,5,7,9,9]) |
| `XP2.SUB` lib/art/cafe/field | 4/5/6/8 | 6/8/10/12 |
| `XP2.GOUKI` | 50 | 60 |
| `XP2.G_REP` | 2.25 | 1.25 (moot once Grinder is removed) |
| `BOND.XP.PICK` | 20 | 8 |
| PAY best: lib/art/cafe/field/gym (dg_gouki, gk_stands and `GKBC_PAY`) | 90/80/90/95/85 | 32/28/32/34/30 |
| PAY mid / clash | ≈ half / ≈ fifth | mid = round(best/2), clash = round(best/5) |

### 3.2 Ch2

| Item | Old | New |
|---|---|---|
| `XP3.BASE` Lv5..11 | 4,5,6,7,8,9,10 | 12,15,18,21,24,27,30 |
| `XP3.BOSS` masa/goda/jin/tetsu/nails/ban/kagero | 25/30/35/35/40/40/100 | 35/40/45/45/50/50/150 |
| `XP3.LT` kaneda/kanzaki/ogata/flip/tsuge | 15/15/15/20/25 | 20/20/20/25/30 |
| `XP3.CHAIN` | 40 | 24 |
| Moments: masa_after (and c2_cheap) / goda / jin_after / ledger / offer / eve / kagero | 300/300/310/320/320/340/650 | 100/100/105/110/110/115/250 |
| `c2nq_door` | 40 | 14 |
| `c2lm_` arcade/game/sento/depot | 20 | 6 |
| Ch3 calls `c2lm_market`, `pier`, `dock` | 20 (same loop) | split out of the loop and kept at their own value |

**Unchanged:** NEED, the ceilings 750 and 5,035, quest guard XP (`GXP`, `SQH`, `QUEST`), `CEIL_N`, `G_HALF`, and enemy Essence drops.

### 3.3 Bond Essence (new)
- **Ch1:** 4/2/0 per decision (best/mid/clash). Five decisions give at most +20.
- **Ch2 big moments:** 8/4/0. Seven moments give at most +56.
- Pay through `SAVE.ess`, using the `essAdd` pattern.

### 3.4 Perks (Lv5+ unchanged)
**All paths:** +5 start-of-fight Spirit (`spPlus`) at Lv2, and +5 more at Lv4. (Cumulative: +10 total at Lv4, confirmed by Erik Dec 13, 2026.)

| Path | Lv2 | Lv4 |
|---|---|---|
| Fierce | Burn 1 a turn for 3 turns | Burn 1 + guard break +2 |
| Strategic | Bench +5 | Bench +5 + Keep +5 |
| Compassionate | Bulwark 2 turns at Guard 2 | Rebound cap 3 |

### 3.5 Grinder removed
- Saves in Grinder migrate to Normal XP rules. Banked XP is kept, since NEED doesn't change.
- No Grinder multipliers carry over. Calming is kept.
- Remove: `xpMode` from the settings apply list (34820), the settings row (34866) and handler (34962), and `NG_SETTINGS` (39106); the `.grind` respawn timers; and update the tests listed in §1.6.

### 3.6 Difficulty
Same XP and Essence on every tier. Bosses stay at their fixed level and never scale down.

| Tier | Old setting | Changes |
|---|---|---|
| Story | Weaker | as Weaker today |
| Normal | Normal | unchanged |
| Hard | Stronger | `c2dmg` +1 at enemy Lv7–8 and +2 at Lv9–10; Ch1 bases L4–5 +1 |
| Hardest | Strongest | Hard's steps, plus one elite signature card per lieutenant and boss |

**Hardest elite card:** once per fight, below 50% HP, telegraphed a turn ahead, reusing the current signature animation.

### 3.7 Essence UI
- A results-screen row, plus on-map powder pickups that fly into a ✦ pill next to the yen.
- Three tiers: 1–3, 4–9 and 10+.
- Genji's "Learn · ✦ 5" stays.

---

## 4. Rejected options (and why)
- **Card copies from enemies:** Erik wants extra copies to stay at the trainer and wasn't convinced they make the game A-level.
- **Bosses scaling down to the party:** bosses stay at a fixed level, so being underlevelled has a cost and grinding has a purpose.
- **Player stats (STR, DEF and similar):** they would duplicate the existing card upgrades, evolution and bond levels.
- **Spirit boosting every card:** Erik said Spirit Conditioning should stay a combo-cost discount; making it affect every card isn't needed.
- **Changing Spirit Conditioning thresholds:** 3 stars in Ch2 is intended, and more challengers arrive in Ch3–5.
- **Grinder mode:** folded into regular play, with difficulty tiers instead.
- **The elite card on Normal:** kept to Hardest so Normal pacing stays as measured.
- **Orb pickups (Essence UI):** rejected in favour of powder pickups into the ✦ pill. Erik (Dec 13, 2026) wanted powder, not balls: powder reads as spirit dust and comes straight off the foe's purple corruption as it burns off and turns gold.

---

## 5. Post-build measurements and open items (GGD-362 build, Dec 13, 2026)

### 5.1 XP pacing measured on the built index.html
Run: `xp/run.py cfgBuilt.json ../results/xp/outBuilt.json` (no overrides, so it measures the build as shipped). Normal mode only (Grinder is gone). Values are party level at Gouki arrival (with px), at the Ch1 end, at the Kagerō roof and after Kagerō.

| Grade / profile | Gouki arrival | Ch1 end | Roof | After Kagerō |
|---|---|---|---|---|
| A / normal | 4.50 / 633 | 4.79 | 9.23 | 9.46 |
| A / complete | 4.89 / 756 | 5.12 | 9.66 | 9.89 (5,534) |
| A / light | 3.32 / 314 | 3.71 | 8.05 | 8.37 |
| A / mid_ans | 4.29 / 562 | 4.52 | 9.01 | 9.17 |
| A / heavy | 5.09 / 833 | 5.29 | 9.79 | 10.02 |
| S / normal | 4.90 / 758 | 5.12 | 9.63 | 9.86 |
| B / normal | 4.01 / 475 | 4.29 | 8.53 | 8.86 |

- The build matches the D125 sim (§2.1) to within 0.02 levels. The S/B spread at the roof is 9.63 / 8.53.
- `XP2.BASE` is `[1,3,3,5,7,9,9]`, as §3.1 lists. Index 6 (the slot past L5) is 9, not the old 3. That matches the approved array and the D125 sim; it was a deliberate choice, not an accident.
- `tools/ch2xp/test_ch2xp.py` (built): completionist 9.64 / 9.87, main path 9.25 / 9.48, halfway 9.06 / 9.22. Completionists no longer reach Lv 10 in Ch2 (9.89), as approved.

### 5.2 Perks at Lv 1 / 2 / 4 (built)
Run: `perk/sim.py fierce,strategic,balanced 1,2,4 200 '{}' ../results/perk/built_lv124.json`. N = 200, so ±5 points is noise. Win % with perks (vs. no perks), Ch1 mini-boss / Ch2 pair / Ch2 boss:
- Fierce: Lv2 69 (63) / 28 (23) / 9 (6); Lv4 75 (78) / 36 (38) / 14 (9).
- Strategic: Lv2 67 (56) / 26 (24) / 8 (2); Lv4 85 (73) / 40 (37) / 22 (12).
- Compassionate: Lv2 66 (59) / 22 (24) / 10 (5); Lv4 74 (76) / 47 (37) / 14 (8). Guard is 2 through Lv 4 (an old Lv 3 bump to Guard 3 was dropped). Rebound cap 3 from Lv 4.
- Caveat: the perk sim's loadout does not pass `spPlus`, so the +5 / +10 start Spirit is not in these numbers. Real fights get a little more than shown.

### 5.3 Essence income
- Bond Essence (new): Ch1 bond calls pay 4 / 2 / 0 (best / mid / clash), across 6 calls. Ch2 bond moments pay 8 / 4 / 0, across 7 moments a run meets. That is up to 24 Essence in Ch1 and 56 in Ch2 on all-best answers, or about 12 and 28 on mixed answers.
- Ch2 enemy drops (unchanged `essDrop`: fight 1 at 50%, sub-boss 6, Kagerō 10, repeats 0). Taking about 130 first-clear fights from the sim's fight XP (2,623 / ≈20 per fight) gives about 65 from fights plus 34 from bosses. **[estimate]**
- **Ch2 Essence income ≈ 100 without bond Essence, ≈ 128–156 with it** (mixed to all-best answers). **[estimate from the sim's win counts and the drop tables, not a playthrough count]**
- In-browser check: a Ch2 street win shows "ESSENCE +1" on the results screen. With ≥10 Essence carried, the row also shows "Genji evolve ready ✓".

### 5.4 Still open
- [ ] Sim the Hard and Hardest damage tiers (win rate and HP cost per fight). Hard: Ch2 foes at Lv 7–8 hit +1, at Lv 9–10 +2, Ch1 bases at Lv 4–5 +1. Hardest: one telegraphed elite move per boss or lieutenant fight below 50% HP. A real Hardest fight with Foreman Masa (mb2_depot) logged elite ready → tell → fire.
- [ ] Count Ch2 Essence over a real playthrough to replace the §5.3 estimate.
- [ ] Add `spPlus` to `perk/sim.js` and re-run §5.2.

---

## 6. Sim scripts (`docs/balance_sims/`)
All scripts run headless chromium through `/workspace/pwenv/bin/python3`. The game page doesn't need assets.

**Which index.html to sim:** `GAME_INDEX` defaults to `../../../index.html` (the worktree). Point it at a snapshot copy while another worker is editing.

- **`xp/run.py <cfg.json> <out.json>`** is the XP pacing runner (§2.1).
  - It patches `XP2`, `XP3`, `PAY`, `PICK` and `QUEST` from the config, restoring the originals each time.
  - It runs Ch1 then Ch2 for each profile, in Normal and Grinder mode.
  - Configs: `cfg0.json` is the baseline; `cfgD.json` holds D125 (the approved spec) and the D100 and D150 variants. The `mk*.py` scripts build the configs.
  - Uses `ch1_sim2.js`, `ch2_sim2.js` and `h.py`. About 10–60 s per config.
  - Re-tested Dec 13: `cfg0` reproduces the baseline (4.32 / 574 at Gouki, 8.92 at the roof).
- **`perk/sim.py <paths> <levels> <N> '<variants json>' <out.json>`** is the specials and perk sim (§2.2).
  - Example: `perk/sim.py fierce,strategic,balanced 1,2,3,4,5,6 500 '{}' out.json`.
  - A variant can set `sig` fields, `spPlus`, `ctrPlus` or `rebCap`, e.g. `{"fierce":{"c":{"spPlus":5,"sig":{"burn":1}}}}`.
  - Uses `tools/rcfix/h.py` and `perk/sim.js`. About 20 s per path and level at N = 200.
  - Smoke-tested Dec 13.
- **Related existing tools:** `tools/ch2xp/` (`CH2_BALANCE_DRAFT.md`, `test_ch2xp.py`) and `tools/hpcurve/winsim.py` (Ch2 HP-curve winnability).

## 7. Jin's card room (GGD-388 D5 part 3, approved Dec 15, 2026)

After Jin falls, the Game Center card room (gccard) stays open as a high-stakes Oicho-Kabu table dealt by the crew that holds the Game Center. It reuses `kabu()`. It closes once no crew holds the Game Center (after Kagerō). This section is the money. The loop (3b) must use exactly these numbers.

### 7.1 The numbers (Erik approved)
| Rule | Value |
|---|---|
| Buy-in | ¥40 out of Ryo's own yen. Can't sit with less. |
| Bets | ¥10, ¥20, ¥40 (never more than your stack) |
| Let it ride | Next bet = last bet + what you just won (never more than your stack) |
| Payouts | Unchanged from `kabu()`: win 1x, triple 3x, triple 3s 5x, ties push, naturals 9+1 and 4+1 win |
| House cut | The house keeps 10% of every win, rounded up to a whole yen (¥10 win pays ¥9, ¥20 pays ¥18, ¥40 pays ¥36) |
| Winnings cap | ¥20 net up per night. A win past it pays only up to the cap, then the table closes for the night. Losses are not capped: you can lose the whole stack. |
| A night | One reset per 2 streets taken (the opening night plus one per 2 streets). 6 streets gives 4 nights a chapter. Nights are no longer tied to Laundry baskets: since GGD-312 the Laundry shelf gets a basket every street, and the night count still reads streets / 2. |
| Cash out | Any time, keep the stack. Go broke and you're out. |
| Showdown prices | Unchanged. |

### 7.2 Why a house cut is needed
Plain `kabu()` favours the player. Exact enumeration of the real rules (cards 1-10, total mod 10, Ryo may draw a third at 6 or less, Jin draws at 5 or less, ties push, naturals, triples), per ¥1 staked:
- Best play (draw only when it helps): **+3.0%** for Ryo. Win 45.1%, lose 42.8%, push 12.1%.
- Always draw at 6 or less: -0.5%. Always stand: -20.7%.
- With the 10% cut: best play **-1.6%**, always-draw about -2.6%. A slight house edge, as asked.

### 7.3 Simulated sessions
Method: 200,000 sessions per row, ¥40 buy-in, flat bet, stop at +¥20 (the cap) or broke, house cut applied, real `kabu()` rules, best-play draw choice. Simulated against the rules, not played in the game: **[unverified]** until 3b is playable.

| Flat bet | Expected result per session | Goes broke | Hits the cap | Hands per session |
|---|---|---|---|---|
| ¥10 | -¥5.1 | 42% | 58% | 12.9 |
| ¥20 | -¥9.0 | 48% | 52% | 4.5 |
| ¥40 | -¥9.2 | 49% | 51% | 1.1 |

Always-draw play is worse: -¥8.9 / -¥11.3 / -¥10.5. Every session loses on average, and about half end broke.

### 7.4 Why it stays under the Coin Laundry
Laundry figures (live Spin Cycle in `index.html`, `FFF_LN`: BASE_STEP 2, PERF_BONUS 2, SPOT_BONUS 10, PAY_CAP 50, SPARE_CAP 10, SPARE_COOL 45 s, OPEN_BASKETS 3, shelf CAP 4; read by `tools/quest_check`; full table in 7.6): best shift ¥50, 9 baskets a chapter (3 at opening + 1 per street, 6 streets), ceiling 9 x 50 = **¥450**. Per-minute figures use the **measured** shift time (27.9 s run + 12 s walk-up and talk = 39.9 s): best ¥75, random taps ¥16, empty shelf (spare tray) ¥13.

| Measure | Laundry | Card room |
|---|---|---|
| Best single night / basket | ¥50 | ¥20 (the cap) |
| Chapter ceiling | ¥450 | 4 nights x ¥20 = **¥80** |
| Best per minute | ¥75 | about ¥24 (the ¥20 cap in about 50 s, at about 25 s a hand, **[unverified]**) |
| Typical per minute | ¥16 (random taps; ¥51 for the typical-player bot at ¥34 a shift) | negative: -1.6% of each bet, about -¥1.5 a minute at ¥40 bets |

The table's best case is under the Laundry's best case, and its typical case is a loss. Its ceiling needs luck on every night; the Laundry's ¥450 needs Spotless shifts.

### 7.5 Re-check when the Laundry changes
**The cap must be checked again whenever Laundry pay changes** (pay constants, PAY_CAP, basket count, or the street count). The rule: night cap <= best Laundry basket, and 4 x cap < Laundry chapter ceiling (¥20 <= ¥50 and ¥80 < ¥450 after GGD-312). If the Laundry pays less, lower the cap. `quest_check` checks it.

### 7.6 Coin Laundry figures (GGD-312, Dec 16, 2026)
A shift is **2 loads x 5 steps** on one steady needle (half period 1.0 s, Perfect zone +-0.065 of the bar, Good zone 0.14 either side), the same speed for both loads. Whites: Sort Whites, Add Soap, Spin Wash, Hot Dry, Fold & Stack. Colors: Sort Colors, Add Soap, Spin Wash, Warm Dry, Fold & Stack.

| Constant (`FFF_LN`) | Value |
|---|---|
| Good step | ¥2 (BASE_STEP) |
| Perfect step | ¥4 (BASE_STEP 2 + PERF_BONUS 2) |
| Spotless Shift | +¥10 (SPOT_BONUS), all 10 steps Perfect |
| Best shift / PAY_CAP | 10 x 4 + 10 = **¥50**, cap ¥50 |
| Baskets | 3 at opening, +1 per street taken, shelf holds 4 (CAP) |
| Spare tray (empty shelf) | one load of lost-and-found, pays at most ¥10 (SPARE_CAP), back 45 s of real time after it was used (SPARE_COOL; the wall clock, saved as ln.sp); the tray on the counter shows the countdown |
| Pace | INTRO_T 0.6 s, LOAD_T 1.6 s (load banner), FX_T 1.0 s per step |
| Grade | S = Spotless, A >= 75% of the best points (Perfect 2, Good 1), B >= 55%, C >= 30%, else D |

Measured (`quest_check --only balance`, real clock, a typical-player bot that taps a centre crossing, first or second pass, +-45 ms): **about 27 s** a shift (mean 27.9 s over 3 shifts in one run, 26.7 s in another; single shifts 27.2 / 29.0 / 27.4), mean pay ¥34, 7 of 10 steps Perfect. A bot that always takes the first needle pass finishes in about 22 s. Random taps: 41% of steps are Good or better (the 40-65% rule), 13% Perfect, expected ¥10.8 a shift (22% of the best), Spotless chance about 1e-9.

| Comparison | Laundry | Showdown |
|---|---|---|
| Per minute, baskets on the shelf (cycle 27.9 s + 12 s = 39.9 s) | best ¥75-78, random taps ¥16-17 | best ¥6.7 (cap 10 per 90 s [unverified]) |
| Per minute, empty shelf (spare tray, 45 s cycle) | ¥13.3 | ¥6.7 |
| Chapter | ceiling 9 x ¥50 = **¥450** (1.43 x) | ¥315 (all purses) |

A typical-player run is 9 x ¥34 = about ¥306 from baskets alone, and the spare tray adds up to ¥10 every 45 s on top; the rule compares ceilings (Showdown's ¥315 needs winning every rematch at the bet cap, the Laundry's ¥450 needs a Spotless shift every basket). Showdown prices are untouched.


---

## 8. Money (yen) and Chapter 2 quest rewards (GGD-381, Dec 15, 2026)

**Status:** installed in index.html and tools/quest_check/quests.json (Dec 16, 2026). Anything marked **[estimate]** is from code reading and the sims' win counts, not a playthrough. Showdown purses, caps and prices are unchanged by this section (§1.8 stays the source for them).

### 8.1 Where yen comes from (Ch2)
| Source | Amount | Notes |
|---|---|---|
| Start of a fresh Ch2 save | ¥30 | test start; `SAVE.items` is the yen |
| Street fights (`ch2FightYen`) | 50% of ¥2 per foe, ¥3 per suit or bouncer | sparring pays 0 |
| Bosses, sub-bosses (`mb2_*`) | 50% of ¥5 | |
| Faction chain last step | ¥10 / 15 / 20 / 20 (bat / arc / dep / neo) + 10 Essence | |
| Side quests (`C2SQ`) | ¥5 clerk, ¥8 attendant, ¥6 ramen or a ramen bowl | plus the flat ¥15 hand-in fallback |
| Ch2 quests (new, 8.3) | ¥5–30 each | before this change: flat ¥15 |
| Showdown rematch wins | up to each player's bet cap (§1.8), purses ¥315 in all | their money moves to Ryo |
| Coin Laundry | up to ¥50 per shift (2 loads x 5 steps), ¥450 ceiling for the whole chapter, plus the spare tray (¥10 per 45 s) | §7.6; beats Showdown per minute (with baskets and on an empty shelf) and over the chapter (ceiling vs ceiling), GGD-312 |
| Fights over a whole chapter | about ¥300 **[estimate]** (about 130 first-clear fights at an average of about ¥2.3 per fight) | |

### 8.2 Where yen goes (Ch2)
| Sink | Amount |
|---|---|
| Crew outfits (fences) | ¥18, ¥32, ¥36, ¥44 (¥130 in all, one each) |
| Machi Motors, Dagashi Fumi, Ono Drugstore, Hase Repair, Chiyo Wagashi | about ¥12–18 per shop, small items |
| Hon's Used Books | ¥10 and ¥24 books (¥44) |
| Gacha Corner | ¥8 x3 and ¥20 (¥44) |
| All of the above shop stock the checker could read | about ¥291 (**[estimate]**, with outfits inside it) |
| Hotel rest ¥40, stay ¥120; Nails' toll ¥100 a step; Short Cup ¥60 | optional or story costs |
| Showdown bets | from ¥1 up to each cap (§1.8) |
| Knockout loss | 5% rounded up, capped at ¥50, none until the three lessons are done |

### 8.3 Chapter 2 quest rewards (declared in `C2Q_REW` in index.html, mirrored in tools/quest_check/quests.json)
Rule: small step ¥5–15, medium (street takes, fights) ¥10–25, boss or medallion quest ¥25 + 5 Essence, chapter finale ¥30 + 5 Essence. +2 bond XP on every quest that does not already get it from `qReward` (the eight quests that finish through `qDoneNow` keep their 2 bandages + 2 XP). A quest not in the table (a side quest) pays the old ¥15.

| Arc | Quests | Old yen | New yen | New Essence |
|---|---|---|---|---|
| Core (arrive, hq, scout, turf, locks, dig, call, word, fifth, ask, clash, onestop, hunt) | 13 | 150 | 165 | 10 |
| Nails start (n_meet, n_tin, n_look) | 3 | 45 | 30 | 0 |
| Gōda side (nq_*) | 5 | 75 | 75 | 5 |
| Masa side (s2_*) | 6 | 90 | 90 | 10 |
| Takeover (tk_*) | 3 | 45 | 45 | 5 |
| Casino arc (ca_*) | 3 | 45 | 45 | 5 |
| Jin run (j_*) | 6 | 90 | 70 | 5 |
| **All 39** | 39 | 540 | **520** | **40** |

Rows per quest are in prep/ggd381_rewards/rewards.md (copy them here when installing). Medallion and boss quests with Essence: locks, fifth, nq_seal, s2_depot, s2_jin, tk_toll, ca_casino, j_bath.

### 8.4 Totals and the money curve
- Hard cap: all 39 quests together stay at or under ¥585 (39 x ¥15, the old flat rate). New total ¥520.
- Per run **[estimate: the run each quest belongs to is inferred from `run_fac`]**: Nails run ¥405 (was ¥405), Jin run ¥280 (was ¥285), solo core only ¥165 (was ¥150). Essence: Nails +30, Jin +20, solo +10. XP from the table: Nails 42, Jin 26, solo 8 (about 1% of the Ch2 XP estimate of 4,687).
- Essence: Ch2 income was about 100 without bond Essence and 128–156 with it (§5.3 **[estimate]**). The quests add up to +30 on the Nails run, which is about +20–30%. Cut the per-quest +5 if that is too much.
- Quest yen is about equal to fight yen for a run (about ¥300 **[estimate]**), so quests are a side income, not the main one. Sinks in 8.2 for one run are about ¥300–400, so money stays tight.
- Showdown: no purse, cap or price changes. Laundry rows are unchanged; the two failing Laundry-vs-Showdown checks are an older open item.

### 8.5 Save and payout rules
- Each quest pays once (`c2S().qYen`; Chapter Reset clears it).
- A save made before this change: any quest already finished counts as paid the first time the ledger is used; nothing is paid back.
- The banner or a toast tells the player what was paid (for example "¥25 · +5 Essence · +2 XP").
- Known gap: `cq2_call` is declared (¥5) but never finishes in normal play.

## Changelog
- **2026-12-13:** File created (GGD-362 prep). Records the pre-rebalance systems, the XP pacing sims (baseline and D125), the specials and perk sims, the Grinder audit, the difficulty mapping, the approved GGD-362 spec and the rejected options. Sim scripts copied to `docs/balance_sims/`. Nothing committed yet.
- **2026-12-13:** GGD-362 built on ch2-combined (not published). §3 is now marked built, and §5 holds the post-build measurements: XP pacing matches D125, the Lv 1/2/4 perk sim, and the Essence income estimate. Decisions: `XP2.BASE` stays `[1,3,3,5,7,9,9]` per §3.1 and the sim, so the slot past L5 is 9, not the old 3. Compassionate Guard is 2 through Lv 4. Bosses and lieutenants with no signature use their strongest card as the Hardest elite move. Tests updated: test_ch2xp.py, bond_test.py.
- **2026-12-14:** GGD-318 Ch2 adult Shōnen Showdown rematch wagers retuned (§1.8): caps mayu/dash 5, gen/koji/emi 7, hayami 10; purses 40/55/70. Stepped bet picks above n=5; the phone Records tab shows each town rival's bet range. Ch1 students unchanged.
- **2026-12-14:** GGD-378 phase 1: eating minigames reworked (bite v2: choke, moving sweet spot, mashing penalty, one twist per food, on-screen Quit, test-gated bot). New §2.4 has the win-rate table (headless N=300 plus a browser n=10 pass). Heal rewards are unchanged.
- **2026-12-14:** GGD-378 phase 2: every soda got a drifting, narrowing gold band and one failable twist; yakitori / karaage / dango / edamame / fruit milk split; seven prep games added (kake, tsukimi, nabeyaki udon, barley tea, hojicha, oolong, canned coffee; the canned coffee is a can with a pull-tab twist). New §2.5 has the N=200 rates; skilled players win about 37-66% and mash, steady, careless and hold never win.
- **2026-12-15:** GGD-388 D5 part 3a: new section 7, Jin's card room (buy-in 40, bets 10/20/40, 10% house cut, 20 a night cap, night = one reset per 2 streets). Stays under the Coin Laundry; re-check when Laundry pay changes.
- **2026-12-15:** GGD-381 (installed): new §8 (money sources and sinks, Chapter 2 quest rewards). All 39 Ch2 quests get a declared reward in `C2Q_REW` and `quests.json` (new total ¥520 against ¥540 before, cap ¥585; 40 Essence on eight medallion or boss quests; +2 XP on 30 quests). Ask Around and Where the Crews Clash start paying. Showdown prices unchanged.
- **2026-12-16:** GGD-312 Coin Laundry rework (§7.6): a shift is 2 loads x 5 steps (Whites, Colors), one steady pace, about 28 s measured; Good ¥2, Perfect ¥4, Spotless +¥10, PAY_CAP 50 (was 3 steps, ¥21 max, cap 25). Baskets: 3 at opening + 1 per street, shelf of 4 (was 1 + 1 per 2 streets, shelf of 3). Pocket and overtime modes are replaced by one lost-and-found spare tray: up to ¥10, back 45 s of real time after use, countdown on the counter. Chapter ceiling ¥96 -> ¥450 (Showdown ¥315, unchanged); per minute ¥75 best / ¥16 random / ¥13 empty shelf vs Showdown ¥6.7. Card room: still 20 a night, nights still streets / 2 (§7.5 rule re-checked: ¥20 <= ¥50, ¥80 < ¥450). Also: the counter's solid block now matches its drawn front (x 804-1076) and people beside its ends sort above it.

## 7. Ch2 ambush KO rule and fight level floor (CH2-PLAYTEST-FIX #6, Ernest t4477u, Dec 17 2026; branch ch2-playtest-fixes)

| Rule | Value | Where |
|---|---|---|
| Ch2 Cheap Shot / Alley Cat from behind | KO only when the party out-levels the man by >= 2 (`SNK.koGap`); otherwise a strong opener (`SNK.back.weak`, ev `world:opn:cheap:nok`) | `ambFx` override in index.html |
| Fight HP level | `min(10, max(party seal level, the man's map level foeLv))` | `FFF_HPC.plan` / `HPC.manLv` |
| Example | Depot Dock Hand L6 vs party Lv5: not KO'd by the opener; solo HP 26 | `tools/balance_check/balance_check.py` (B1-B3) |
