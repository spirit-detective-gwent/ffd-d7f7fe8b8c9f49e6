# Chapter 2 XP and level balance (design draft v2, Ch1 mirror, for Erik's review)

## v2 (Dec 6, Erik t1569u + t1575u): Ch2 now mirrors Ch1, measured. This section SUPERSEDES sections 0, 3, 5 and 6 below where they differ.

### v2.1 Ch1, measured on the live build (v6.5.79, bbe3325)
Harness: `tools/ch2xp/ch1_measure.py` + `ch1_sim.js` on branch `ch2-xp`. It drives the build's own `xpWin`, `STORY.bondGain`, `STORY.bondPick`, `dgLvNow`, `c1eGroupLv` and the real tables (PAY, XP2, LIBG/ARTG/CAFG/FLDG/GYMG rooms, C1E groups, SQDEF, BX, SIT_XP, ART_SKETCH_XP) in route order: courtyard pick, then Library, Art, Cafeteria, Storehouse (outdoor groups, every base man once, the relay, its bond pick, the hand-in, then the side quest and scene moments), then the gym men, **arrival at Gouki**, gk_stands, the Gouki win (**end of Ch1**). 12 seeds for the 40% level roll. Battles are not played: grade A is assumed (S and B also run), and "3 outdoor groups per trip" (45 outdoor men) is the reference volume (0, 6 and 10 also run, all in `ch1_measured.json`).

| Ch1 profile (grade A, 3 groups/trip) | At Gouki (arrive) | End of Ch1 | XP at Gouki |
|---|---|---|---|
| Completionist (side quests + scenes, best answers) | **4.85** | 5.19 | 744 |
| **Main path (no side quests, no scenes, best answers)** | **4.32** | 4.74 | 574 (77%) |
| Halfway answers (main path, every bond answer "mid") | 3.67 | 4.05 | 393 (53%) |
| Grinder, first clears only (main path) | 3.82 | 4.08 | 428 (58%) |
| Grinder, first clears + side quests + scenes | 4.30 | 4.52 | 569 (76%) |

Erik's "about four" is right: a Ch1 side-quest skipper arrives at Gouki at **4.3** (4.1 with no outdoor fights, 4.5-4.8 with lots). The Normal ceiling (750 XP) sits right at the completionist's arrival, so heavy fighting can't overlevel Normal.
Ch1 completionist XP by source (end of chapter, 879): **bond picks 52%**, **fights 22%**, **side quests 13%** (guards + hand-ins), **bosses 8%**, **scenes 3%**, quest hand-ins 1%. The final boss + its bond (gk_stands 85 + Gouki 50) = 15% of the chapter.

**Rules taken from Ch1:**
1. Skipper gap = 0.132 of the chapter's span at the final boss (0.53 of Ch1's 4 levels), 0.113 after it.
2. Halfway-answer gap = 0.295 of the span; Grinder (no farming) gap = 0.257.
3. Shares: picks ~52%, fights ~20%, side quests ~13-19%, bosses 8%, scenes 3%; the last boss + its bond ~15%.
4. Same win rules: per-foe XP by foe level x grade, 1 level under the party = 50%, 2+ under = flat 1; bosses pay once on the first win; a Normal ceiling at the completionist's final-boss arrival; Grinder = story x0.5, boss first wins x0.5, repeat enemies x2.25, no ceiling.

### v2.2 Ch2 targets from the mirror (span Lv 5 to 10)
| Profile | Ch1 mirror at the roof | Ch1 mirror after Kagerō | **Model at the roof** | **Model after Kagerō** |
|---|---|---|---|---|
| Completionist | 9.60 | 10.0 | **9.61** | **10.03** |
| **Main path (skips side quests)** | **8.94** | 9.44 | **8.98** | **9.42** |
| Halfway answers | 8.12 | 8.57 | 8.17 | 8.52 |
| Grinder, first clears only | 8.31 | 8.61 | 8.41 | 8.71 |
| Grinder, full (quests + scenes, no farming) | 8.91 | 9.16 | 8.85 | 9.11 |

**The skipper value: 9.0 arriving at Kagerō** (the mirror of Ch1's 4.3 at Gouki), **9.4 after Kagerō's bond**. If Erik wants ~9.0 *after* Kagerō, that is a bigger gap than Ch1 has (it would need the chains to carry ~28% of Ch2's XP); flagged as an open question.
Grinder farming (repeat groups of 3 per arc, x2.25): 2/arc -> 8.75 at the roof, 4/arc -> 9.05, 8/arc (168 repeat men) -> 9.50.
Grade sensitivity: all-S completionist 9.76 / skipper 9.15; all-B 9.42 / 8.73.

### v2.3 Enemy levels by arc (Erik t1575u), mirroring Ch1's pattern
Ch1 (`LV`, `foeLv`): every base and its outdoor zone has one level (Library 1, Art 2, Cafeteria 3, Storehouse 4, gym 5); each man rolls +1 at 40%; the boss's crowd is +1; a relay boss's rematch fights at the area level; after the boss the area calms (Normal).
| Ch2 arc | Grunts (40% roll +1) | Lieutenants | Boss (rematch level) |
|---|---|---|---|
| Opening + Masa (until Masa's medallion) | **5** | – | Masa 6 |
| Gōda (until Gōda's medallion) | **6** | Kaneda 7 | Gōda 7 |
| Jin (until Jin's medallion) | **7** | Kanzaki 8, Ogata 8 | Jin 8 |
| Tetsu (casino, `ctx.c2arc='tetsu'`) | **8** | – | Tetsu 9 |
| Nails (after Jin, default) | **9** | Flip 10 | Nails 10 |
| Tower floors (after Nails' medallion) | **9** | Keeper Tsuge 10 | Ban 10 |
| Kagerō | – | – | **10** |
Lieutenants and bosses sit at the top of the arc (arc + 1, the top of the grunts' roll). **These are the XP levels only** (falloff and pay). Enemy HP, decks and damage are untouched: Ch2's HP scaling keeps its own stage table (`C2STAGE`), so nothing gets a buff (or a nerf).

### v2.4 The Ch2 tables (XP3, implemented on `ch2-xp`)
- **Per foe, grade S, by foe level:** Lv5 4, Lv6 5, Lv7 6, Lv8 7, Lv9 8, Lv10 9, Lv11 10 (Ch1: Lv1-5 = 1, 1, 2, 2, 3). x grade (S 1, A .75, B .5, C .25), at least 1; 1 level under the party 50%, 2+ under flat 1.
- **Lieutenants, first win, flat:** Kaneda 15, Kanzaki 15, Ogata 15, Flip 20, Tsuge 25.
- **Bosses, first win, flat:** Masa 25, Gōda 30, Jin 35, Tetsu 35, Nails 40, Ban 40, **Kagerō 100**.
- **Bond moments (best / mid ½ / clash ⅕):** Masa 300, Gōda 300, Jin 310, Tetsu 320, Nails 320, Ban 340, **Kagerō 650**; the small calls: Gōda's door 40, the pre-fight landmark calls (`c2lm_*`) 20.
- **Side-quest chains:** every faction step pays **40 XP** on completion (22 steps = 880), reason `sqh` (Grinder halves it). The chain's own fight step pays normal fight XP.
- **Scenes:** unchanged budget (~3%).
- **Normal ceiling:** 5,035 XP (= Lv 9.60, the completionist's roof arrival). Above it, before Kagerō falls, every 5th win pays 1.
- **Grinder:** story, chains, calls and boss/lieutenant first wins x0.5; street crews, held-street callers and garrison refills x2.25; no ceiling (same numbers as Ch1).
- Completionist shares in Ch2 (model): picks 53%, side quests 19%, fights 18%, bosses 8%, scenes 3%. Side quests run above Ch1's 13% because Ch1's side quests also raise their base's men by +1 (counted as fights); the 19% reproduces Ch1's skipper gap.

### v2.5 Implemented on `ch2-xp` (marked blocks `CH2XP v1`, index.html)
- **Block A** (after `xpWin`): `XP3`, `xpWin2`, the arc resolver `c2ArcOf` (ctx.c2arc, else the medallion flags: no Masa medallion = Masa arc, then Gōda, Jin, then Nails; `ckOffice`/`casino` = Tetsu; after Nails' medallion = Tower; the roof boss = Kagerō), `c2ManLv` (the 40% +1, fixed per man by his key), first-win bosses (`XP3.BOSS[miniId]`) and lieutenants (`ctx.c2lt` or the fight's name tag), the 5,035 ceiling, `FFF_C2XP` for tests. `settle` gets one branch: Ch2 wins go to `xpWin2`, and the victory row shows the arc level (`res.bond.flv`). HP/decks untouched (`C2STAGE` as is).
- **Repeats:** any outdoor (town/street) fight, held-street callers (`cx_` keys), refilled garrison men and any man already won (`SAVE.c2xp.k`) pay x2.25 in Grinder; in Normal they pay by level (falloff) and the ceiling.
- **Block B** (after `CH2BOND_END`): the bond values, `c2_kagero` (question, 3x3 lines, banter, call name) asked by wrapping `c2Final`; chain XP by wrapping `c2FacComplete` (40, reason `sqh`); held-street callers (`c2Crews` wrapper: once a gang stands down, a pair of `XP3.CALLER` men walks that gang's home-street loop `XP3.CALL_AT[fac]` and respawns like a street crew: 3 min, 2 min Grinder; no stealth rules); garrison refill (`c2Pop` wrapper: back in the town from a Ch2 base whose arc boss has fallen, the men won there (up to 12, recorded by `c2xpNote`) come back on the next visit).
- **Hooks for bases not built yet:** set `ctx.c2arc` on their fights; `ctx.c2lt: '<name>'` for lieutenants; add their boss's mini id to `XP3.BOSS`; tag repeat men `grf_`/`cx_` or `ctx.c2rep`; call `FFF_C2XP.refill(baseId)` on exit if the base does not use `c2S().f[key]` for its men.
- **Settings text:** "Normal: fights pay by enemy level, and XP slows near a chapter's last boss. Grinder: story, bond calls and quests give half XP; repeat fights (respawned crews, refilled bases) give more, with no slow-down".
- **Tests:** `tools/ch2xp/test_ch2xp.py` (4x and 1x).

---

# (v1 below, kept for the record)

DESIGN ONLY. No game code was changed, nothing committed or pushed. Source of truth read: `/workspace/nm-arc-int/wt/index.html` at `bfd01d2` (Jin's `c2_jin_after` pay read from `/workspace/jin-arc/wt`). Model script: `/workspace/ch2-balance/model.py` (reruns every number below). Line numbers (L####) are `index.html` lines in that worktree.
**[CANON]** = in the build today. **[NEW]** = proposed. **[MEASURED]** = computed straight from code constants. **[ESTIMATE]** = my model; check it with a play-through harness before locking (implementation step 1).
No enemy buffs anywhere in this draft: it only changes what XP is paid, never an enemy's HP, damage, deck or level. The game's naming rules are kept: the item is always the "medallion", and the old game title never appears.

---

## 0. The answer in one table (completionist, Normal)

Start of Ch2 = Lv 5.0 (792 XP, Ch1's completionist end). Level numbers read "Lv + progress to the next" (9.60 = 60% of the way from Lv 9 to Lv 10).

| Milestone (after the arc's boss and its bond moment) | XP gained in the arc | Total XP | Level |
|---|---|---|---|
| Ch2 start (Ch1 completionist end) | – | 792 | **5.00** |
| Opening: Genji, town crews, Wagashi briefing | +91 | 883 | 5.20 |
| **Masa** (Wagashi, 4 streets, Night Shift, bond) | +678 | 1,561 | 6.50 |
| **Gōda** (5 streets, Steam Hours, door call, bond) | +750 | 2,311 | 7.49 |
| **Jin** (4 streets, House Rules, bond) | +773 | 3,084 | 8.26 |
| **Tetsu** (casino back door, back rooms, bond) | +510 | 3,594 | 8.68 |
| **Nails** (back rooms, Flip, door fight, bond) | +752 | 4,347 | 9.20 |
| Tower: Gray Coat floors, Keeper, **Ban won**, before his bond | +232 | 4,579 | 9.34 |
| **Ban's bond moment** (arrive at Kagerō) | +450 | **5,029** | **9.60** |
| Kagerō won, before his bond | +100 | 5,129 | 9.67 |
| **Kagerō's bond moment** (new) | +650 | **5,779** | **10.02** |

Same route, other players:

| Player | At Kagerō's roof | After Kagerō's bond | Gap to the completionist |
|---|---|---|---|
| Completionist (all side quests, best bond answers, all men) | 9.60 | **10.02** | – |
| Main path only (no side-quest chains, no scene moments, ~75% of the men, best answers) | 9.03 | 9.46 | -0.6 level |
| All "halfway" bond answers | 8.90 | 9.17 | -0.9 |
| Off-path ("clash") bond answers every time | 8.34 | 8.52 | -1.5 |
| Grinder mode, first clears only, no farming | 8.39 | 8.70 | -1.3 |
| Grinder mode, first clears plus ~250 repeat kills by the Tower, ~310 by the end | 9.60 | 10.0 | 0 |

Ch1's own gaps today are the same size: main path only about -0.7 level, off-path answers about -1.6, so the spread feels the same.

---

## 1. What "level" means in this game [MEASURED]

- **One party level, shared by Ryo and Aoi.** `playerLv()` returns `STORY.bondLv(SAVE)` (L18785). The in-game name is **Bond level**; the HUD shows it as "Lv n" (the party card, L32953). There is no separate character level or per-character XP: `BOND` says "ONE locked path and ONE shared party level" (L16117–16124). XP lives in `SAVE.bond.px` (L16162).
- **The path is locked at the courtyard** (Fierce, Strategic or Compassionate), and the level drives that path's special's power and perks (`BOND.DMG`, `BOND.PERK`, L16127, L16137–16139; the perk table has exactly **10 rows, so Lv 10 is the last authored perk, "Awakening"**). It also sets enemy tier markers (weaker / even / stronger, `tierOf`, L18790) and gear caps (`gearCapCheck`, L16174). No level cap in code (`bondMax = Infinity`, L16143).
- **The curve** (`BOND.XP.NEED = [90, 150, 230, 322]`, each later level ×1.4, L16135, `bondNeed` L16140, `bondTot` L16142, `bondLv` L16163):

| Level | XP to next | Total XP to reach it |
|---|---|---|
| 1 | 90 | 0 |
| 2 | 150 | 90 |
| 3 | 230 | 240 |
| 4 | 322 | 470 |
| **5** | 451 | **792** |
| 6 | 631 | 1,243 |
| 7 | 884 | 1,874 |
| 8 | 1,237 | 2,758 |
| 9 | 1,732 | 3,995 |
| **10** | 2,425 | **5,727** |
| 11 | 3,394 | 8,152 |

  So Ch2's span (Lv 5 to Lv 10) is **4,935 XP, about 6.2 times all of Ch1 (792)**. I keep the curve as is (see section 5, "Curve changes": none).
- **Level only changes what XP an enemy pays, never the enemy.** `foeLv` and the fight's `flv` set an enemy's level; `bondFall` (L16169) pays 100% when the foe is at or above the party level, 50% one level below, 20% two below, nothing three or more below (`BOND.XP.FALL = [1, 0.5, 0.2, 0]`).

---

## 2. How XP works today [MEASURED]

**Where XP comes from** (`bondGain`, L16173, adds to `px`; Grinder halves anything whose reason starts `pick`, `banter`, `quest` or `sqh`, and only while `chapter <= 2`):
1. **Bond decisions** (`bondPick` L16180): first (locking) pick 20; later calls pay `BOND.PAY[id]` best / mid (half) / clash (about a fifth).
2. **Wins**: Ch1 uses `xpWin` (L19330, tables `XP2` L19327): per foe by its level (1,1,2,2,3 for Lv 1-5) × grade (S 1, A 0.75, B 0.5, C 0.25, at least 1), halved once the foe is one level below you, flat 1 when two or more below. **Chapter 2 and later fall through to the old `bondWinXP`** (L19377 → L16171): 1 XP per fight, +1 per extra foe, 2 for a sub-boss, with the same level falloff.
3. **Quests**: Ch1 guard fights 6 / 8 / 10 / 12 (× grade) and hand-ins 15 / 20 / 25 / 30 (`XP2.GXP`, `XP2.SQH`, L19328); main-story hand-ins 2.
4. **Bosses, first win only**: Mizuno 4, Mai 5, Kurata 6, Bando 8, Gouki 50 (`XP2.SUB`, `XP2.GOUKI`). Rematches are a normal fight.
5. **Scene moments**: Bond tab "banter" 1-3 XP (`BX`, L24479), Ch2 sit-down 4 (`SIT_XP`, L80363), karaoke duet 5.
6. **Ch3 side quests** 40 each (`c3SqTurnIn`, L32642).

**What this means for Ch2 right now** (the real problem):
- Ch2 street, base and boss fights pay **1 to about 3 XP each** (Siren pincers and sub-bosses 2 to 4). Over the whole planned route that is only about 250 XP.
- **Ch2 side quests pay 0 XP.** The 22 faction steps (`sq_c2_arc_*`, `neo_*`, `bat_*`, `dep_*`, L32072–32097, `facQ` pays "5 Spirit Essence") give essence and nothing else. The older four citizen quests pay a card plus yen or ramen (`c2SqTurnIn`, L30985).
- **Almost all Ch2 XP is the bond moments**, and they are huge compared with Ch1: `c2nq_door` 120, `c2_goda` 700, `c2_masa_after` 760, `c2_jin_after` 790 are wired; `c2_offer` 820, `c2_ledger` 880, `c2_eve` 935 are reserved and unwired (`BOND_CH2`, L69207–69211, Jin L66551). Wired moments alone take a best-answer player to about **Lv 8.5**; adding the three reserved ones overshoots to **about Lv 10.1 before Kagerō**, which is exactly the old "Ban tops you out" plan.
- **Grinder mode has no Ch2 track at all**: the ×2.25 repeat bonus and boss halving are in `xpWin` only (Ch1). In Ch2 a grinder halves the bond moments and gets no extra fight XP, so they would end Ch2 around Lv 8.
- Ch2 respawns exist already (`C2V2.RESPAWN`, L40722: groups 300 s, streets 180 s, Grinder 120 s; only when Ryo is 1,050 px away and it is off screen), but a defeated gang "stands down" (`c2v2Down`, `down_<fac>`), and in the Nails route every gang's town crew is gone after its boss falls, so there is very little left to farm.

---

## 3. Ch1, measured: what a completionist earns [MEASURED where marked, residual ESTIMATE]

Ch1 ends at **Lv 5.0 (792 XP)** for a completionist (the design target: "best answers alone ~Lv 4.5", L16135; v6.5.15 Ch1 XP v2, L19320–19326).

| Source (all first-time, Normal) | XP | Share | Code |
|---|---|---|---|
| Bond decisions: first pick 20, Mizuno 90, Mai 80, Kurata 90, Bando 95, Gouki's stands 85 | **460** | 58% | `PICK` L16135, `PAY` L16134 |
| Side quests: guard fights 6+8+10+12 (grade S) and hand-ins 15+20+25+30; main hand-ins ~8 | **~134** | 17% | `XP2.GXP/SQH` L19328, `QUEST` L16135 |
| Bosses, first win: Mizuno 4, Mai 5, Kurata 6, Bando 8, Gouki 50 | **73** | 9% | `XP2.SUB/GOUKI` L19327 |
| Fights: about 94 first-clear foes (bases lib 18, art 11, cafe 6, storehouse 14, gym 12 = 61; 8 street groups of 3 + 1 patrol = 27; ambushes ~6) at 1-3 XP × grade | **~100** (residual) | 13% | `xpFoe` L19329; counts from `LIBG/ARTG/CAFG/FLDG/GYMG` foes, `C1E.GROUPS` L40568 |
| Scene moments: banter 1-3, sit-downs, sketch wall | **~25** | 3% | `BX` L24479 |
| **Total** | **~792** | | |

How the level climbs along the Ch1 spine (exact parts only: pick + boss for each stop): courtyard pick 20 → **1.2**; Library 94 → **2.2**; Art & Music 85 → **2.7**; Cafeteria 96 → **3.2**; Storehouse 103 → **3.7**; Gouki 135 → **4.2**; the remaining ~259 is side quests, fights and scene moments spread along the route → **5.0**. The five bond decisions plus Gouki carry almost the whole chapter, and fights are a small garnish.

Ch1 gaps: main path only (no side quests or scene moments, about 15% fewer fights) ends about **4.3**; off-path bond answers every time end about **3.4**.

### 3b. How Ch1 supports the grinder [MEASURED]
- **Setting**: Settings → XP mode → Grinder ("story and quests give half XP, fights give more", L33378, `xpGrind` L18779).
- **Grinder rules** (comment at L19320–19326, code `xpWin`/`bondGain`): bond decisions, banter and quest hand-ins ×0.5 (`bondGain`, L16173); boss first wins and quest guards ×0.5 (`XP2.G_HALF`); **first clears ×1**; **repeat enemies ×2.25** (`XP2.G_REP`: outdoor roamers and crowds, base refills, side-quest lingering bullies, boss rematches); **no calming and no ceiling**.
- **Normal mode's anti-farm rules**: once a base's sub-boss is beaten its zone and refills drop to Lv 1 ("calm"), so repeats pay a flat 1 XP; and **a ceiling at 750 XP**: until Gouki's first win only every 5th win pays 1 XP (`XP2.CEIL/CEIL_N`, L19343). 750 sits just above the roughly 740 XP available before Gouki, so a completionist never feels it and a farmer hits a wall.
- **Respawn rules**: the 8 fixed groups return **5 min** after a win (Grinder **2 min**), the patrol returns after **32 s** in code (`C1E.RESPAWN = {PT: 32, G: 300, grind: 120}`, L40581; the comment above it says 3 min, so one of them is stale; flag for later), only when Ryo is 1,050 px away and it is off screen (`c1eSweep`, `AWAY_R`). Base interiors **refill when you leave and return** after the sub-boss falls (`dgRefilled`/`dgRf`, `foesRf` room spots, L30192).
- **Diminishing returns**: the level falloff (50% / 20% / 0%) makes old, weaker foes stop paying; Normal's calming and the 750 ceiling do the rest. Grinder drops calming but keeps the falloff.
- **Where a Ch1 grinder lands** (no farming, first clears only): story × 0.5 = 346, first-clear fights ~100 → **446 XP = Lv 3.9**. To reach Lv 5 they need about 346 more XP, which at ~2.5 XP per repeat kill is **~140 repeat kills, about 1.5 times the map's enemy count**. That "farm about one and a half maps" feel is the target for Ch2.

---

## 4. Ch2's planned content (what the XP has to cover) [counts are ESTIMATE from the drafts and code]

| Arc (route order) | Streets (men) | Base (men) | Lieutenants | Boss | Bond moment | Faction chain (steps) |
|---|---|---|---|---|---|---|
| Opening (Genji, town) | 4 crews of 4-5 + 4 patrols + 3 ambush pairs = **36** (L6, Normal respawn 3-5 min) | – | – | – | – | – |
| **Masa** | Wagashi 8, bridge 4, Minato-sō 6, quay 7, approach 8 = **33** | Night Shift, 13 rooms: **19** (+ Siren pincers) | – | Masa | `c2_masa_after` | `dep` 5 steps |
| **Gōda** | Udon 3, West Side 5, Hotel Row 5, West Wall 5, Bath Row 5 = **22** (+ Kaneda) | Steam Hours, 13 rooms: **15** | Kaneda | Gōda | `c2nq_door` + `c2_goda` | `bat` 6 steps |
| **Jin** | Chuo-dōri 3, East Side 2, NE Blocks 3, Neon Strip 3 = **11** (built, `tools/jinstreets`) | karaoke / Hotel Chuo guards 4, House Rules (Game Center) ~**16** | Kanzaki, Ogata | Jin | `c2_jin_after` | `neo` 5 steps |
| **Tetsu** (casino) | – | back door ≤3, corridor, back rooms: **~12** | – | Tetsu (+ Club Dealer joiner) | new (reserved id `c2_ledger`) | – |
| **Nails** | – | back rooms in and out: **~14** (+ Flip's Punk) | Flip (The Hold) | Nails (+ 1 Punk joiner) | new (reserved id `c2_offer`) | `arc` 6 steps |
| **Tower** | – | 13 rooms: **23** (9 Hands, 8 Channelers, 6 Porters) | Keeper Tsuge | **Ban**, **Kagerō** | Ban (`c2_eve`), **Kagerō (new)** | – |
| **Totals** | 66 street men (+ 36 town men) | ~103 base men | **5 lieutenants** | **7 bosses** | **8 moments** (7 + door call) | **22 steps** |

About **205 first-clear men** along Nails' route (Ch1 has about 94). Every group stays at most 3 (reinforcements included); counts of stealth street men include Alley Cat knock-downs, because each takedown opens a real fight (`acDown`, tools/alleycat) that pays like any win. Siren pincer reinforcements are extra men on top (they pay at their tier, and appear once per base, so no Siren-farming).
Open numbers I could not pin from the build: Night Shift (19), Steam Hours (15), House Rules (16), the casino (12) and Nails' back rooms (14) are drafted room counts, not live data. Each is within about ±3 men and moves the fight share by well under 1%.

---

## 5. Proposed Ch2 balance

### 5.0 Targets and the Ch1 feel
| Share of Ch2 XP before Kagerō | Ch1 | **Ch2 proposed** |
|---|---|---|
| Bond decisions | 58% | **55%** (2,320) |
| Side quests (chains) | 17% | **16%** (696) |
| Bosses and lieutenants | 9% | **10%** (427) |
| Fights | 13% | **16%** (669) |
| Scene moments | 3% | **3%** (125) |
| Total | 792 | **4,237 (to 5,029 = Lv 9.60 with the start's 792)** |

Fights run a little higher than Ch1 because there are more than twice as many men and Erik asked that beating the expected enemies matters. **No change to the curve** (`NEED`, ×1.4): the ×1.4 growth already makes each XP worth less at higher levels, so per-source values rise gently with the arcs instead.

### 5.1 Per-enemy XP drops, first clear, Normal [NEW]
XP per man = tier base (grade S) × grade (S 1, A 0.75, B 0.5, C 0.25, never below 1 per man). A fight's total is rounded at the end, as `xpWin` does. **First clears are flat: no level falloff** (the fight already carries its level, but a completionist never pays a penalty for fighting a man at his designed level; falloff applies to repeats, section 6). One win per man ever; `SAVE.xpd[manId]` marks it.

| Enemy | Where | Lv | S | **A** | B | C |
|---|---|---|---|---|---|---|
| Town crew man, patrol man, ambush man (Hustler, Punk, Rider, Suit) | Ch2 town, before the arcs | 6 | 3 | **2.25** | 1.5 | 1 |
| Rider / Punk / Hustler on Wagashi Row and the East Canal Bridge | Masa arc streets | 6 | 4 | **3** | 2 | 1 |
| Riders on Minato-sō, quay, approach; **possessed workers** in Night Shift (loaders, drivers, card players, radio man, veterans) | Masa arc | 7 | 4 | **3** | 2 | 1 |
| Hustlers on Gōda's five streets; **possessed attendants and clerk-hustlers** in Steam Hours (laundry, kitchen, storeroom, towel runners) | Gōda arc | 7-8 | 4 | **3** | 2 | 1 |
| Suits on Jin's four streets, karaoke and Hotel Chuo guards, House Rules floor and earpiece Suits | Jin arc | 8-9 | 5 | **3.75** | 2.5 | 1.25 |
| Club guards, door men, dealers and back-room men | Tetsu casino | 9 | 5 | **3.75** | 2.5 | 1.25 |
| Leopard Punks in Nails' back rooms, Flip's Punk, Nails' Punk joiner (veterans pay +1 S) | Nails arc | 9 | 5 | **3.75** | 2.5 | 1.25 |
| **Gray Coat Hand** (grunt, counter-fighter) | Tower | 9 | 5 | **3.75** | 2.5 | 1.25 |
| **Gray Coat Channeler** (caster, Low Guard) | Tower | 9 | 7 | **5.25** | 3.5 | 1.75 |
| **Gray Coat Porter** (heavy, guard cap 6) | Tower | 9 | 7 | **5.25** | 3.5 | 1.75 |
| Held-street civilians, frozen crews in The Hold, possessed townsfolk | – | – | 0 | 0 | 0 | 0 |

Rule of thumb in each arc: one A-grade first-clear man is worth about 0.4% to 1% of a level, so a full 3-man group pays a few percent of a level, like Ch1's group fights.

### 5.2 Lieutenants and bosses, flat on the first win (not graded) [NEW]
| Fight | First win | Grinder (×0.5) | Notes |
|---|---|---|---|
| Kaneda (Gōda's door man, lieutenant) | 18 | 9 | |
| Kanzaki (karaoke VIP) | 20 | 10 | |
| Ogata (Hotel Chuo dealer) | 20 | 10 | |
| Flip (The Hold) | 24 | 12 | the Punk joiner pays as a man |
| Keeper Tsuge ("Vault Keeper" in the brief: the Tower's lieutenant) | 30 | 15 | |
| **Masa** | 40 | 20 | |
| **Gōda** | 45 | 22 | |
| **Jin** | 50 | 25 | |
| **Tetsu** | 50 | 25 | |
| **Nails** | 55 | 27 | |
| **Ban** | 75 | 37 | |
| **Kagerō** | 100 | 50 | |
Rematches (if any are ever added) pay as ordinary men at the boss's level. Ch1's Gouki is 50, the biggest single win; Kagerō at 100 is 2× that and about 2% of the chapter's XP.

### 5.3 Bond moments [NEW values; same best / mid (½) / clash (⅕)]
| Moment | Today | **Proposed best / mid / clash** | Wired today? |
|---|---|---|---|
| Door call at Kaneda (`c2nq_door`) | 120 | **40 / 20 / 8** | yes |
| Masa (`c2_masa_after`) | 760 | **300 / 150 / 60** | yes |
| Gōda (`c2_goda`) | 700 | **330 / 165 / 66** | yes |
| Jin at the prize safe (`c2_jin_after`) | 790 | **380 / 190 / 76** | yes (Jin branch) |
| Tetsu (reserved `c2_ledger`, his ledger) | 880 | **400 / 200 / 80** | no |
| Nails (reserved `c2_offer`, his offer) | 820 | **420 / 210 / 84** | no |
| **Ban (reserved `c2_eve`)** | 935 | **450 / 225 / 90** | no |
| **Kagerō (new `c2_kagero`)** | – | **650 / 325 / 130** | new |
| Total before Kagerō | 5,005 | **2,320** (the 40 door call is inside Gōda's 370) | |

Why these shrink: with 700-935 per moment the bond moments are ~83% of Ch2, which makes every fight and quest worthless, unlike Ch1. This is the one change that touches shipped values (`c2_goda`, `c2nq_door` are live today; **see open question 1**). Mapping Tetsu → `c2_ledger`, Nails → `c2_offer`, Ban → `c2_eve` is my suggestion (the ids are only reserved; check their wording when wiring).
Grinder: `bondGain` already halves them (`pick` prefix, `chapter <= 2`), `bondCallPay` already halves the display for `c2*` ids (L22628), so no new grinder code for bond moments.

### 5.4 Side-quest chains (the 22 faction steps) [NEW pay]
Each step pays XP on hand-in, in addition to its 5 Spirit Essence; reason `sqh` so Grinder halves it. Ramp along the chain, the last step ("Open the fence") pays the most.
| Chain (boss) | Steps | Talk / errand | Fight step | Last step | Chain total |
|---|---|---|---|---|---|
| `dep` (Masa) | 5 | 24 each ×3 | 30 | 60 | **162** |
| `bat` (Gōda) | 6 | 24 each ×4 | 30 | 60 | **186** |
| `neo` (Jin) | 5 | 24 each ×3 | 30 | 60 | **162** |
| `arc` (Nails) | 6 | 24 each ×4 | 30 | 60 | **186** |
| **Total** | 22 | | | | **696** |
(Ch1's four side quests paid 134 XP total, about 17%; these pay 16%. The fight step's two men also pay as men.)

### 5.5 Scene moments [keep, budget]
Keep banter 1-3, sit-down 4, karaoke duet 5 as they are, and budget **about 125 XP across Ch2 (~30 moments)**, spread 10 / 20 / 20 / 25 / 15 / 15 / 20 by arc. Implementation should count the real number of authored spots and scale each to fit; they stay small.

### 5.6 The ceiling for Normal mode [NEW]
Mirror Ch1's rule: until Kagerō's first win, once party XP is at or above **5,100** (about Lv 9.64, just above the 5,029 a completionist has at his roof), every 5th win pays 1 XP (`B.cw` logic, L19343, extend the `!SAVE.gouki` check to "Kagerō not beaten yet" in Ch2). A farmer can't out-level the design before the last boss; Kagerō's win and bond are what carry the player to Lv 10.

---

## 6. The Ch2 grinder track [NEW; mirrors Ch1's rules, same feel]

**Rules (copy of Ch1, Ch2 values):**
- Bond moments, scene moments and side-quest steps ×0.5 (already done by `bondGain` for `chapter <= 2`).
- Boss and lieutenant first wins ×0.5 (table in 5.2).
- **First-clear men ×1.**
- **Repeat men ×1.5** (`G_REP2`; Ch1's is 2.25). I picked 1.5 because Ch2's repeat sources are fewer, and it lands at "about one and a half maps of repeat kills", the same distance Ch1 asks. XP per repeat kill = tier base S × 0.75 (A) × 1.5.
- No calming and no ceiling in Grinder. Normal mode: repeats pay as first clears until the arc's boss falls, then **calm** (flat 1 XP) and the 5,100 ceiling applies.
- The level falloff still applies to repeats (50% one level below, 20% two, 0 three): an old Lv 6 crew stops paying once you are Lv 9. That is the natural cap on grinding the early arcs.

**Repeat sources (where a grinder farms)**
| Source | Respawn | Notes |
|---|---|---|
| Town crews, patrols and ambushes of any gang still standing | 5 min groups / 3 min streets, **2 min Grinder** (existing, `C2V2.RESPAWN` L40722; Ryo 1,050 px away and off screen) | Pays at the stage level (L6 → L9, `C2STAGE` L40766). A gang's crews are gone once its boss falls (`down_<fac>`), so this source shrinks arc by arc. |
| **Held-street response Punks** (the caller's 1-2 Punks on a taken street, [NEW use of the planned caller]) | 3 min, 2 min Grinder | Nails-tier men (Lv 9). 2 men per call, max 2, re-sighting only. |
| **Garrison refill** [NEW]: leave a cleared base and come back and its first rooms refill with 1-3 Nails Punks (the Ch1 `dgRf` / `foesRf` pattern) | on re-entry | Night Shift, Steam Hours, House Rules and the Tower's floors 1-2 (rooms 1-6, 12 men). Pays at the base's tier (Tower: Gray Coats). Normal: calm after the arc's boss. |

Tower floors 1-2 stay cleared during a visit (the Tower draft's "cleared rooms stay cleared"); they refill only on exit and re-entry, as in the garrison row.

**Where a grinder stands** (first clears only, no farming), and the repeat kills at each arc's tier needed to keep pace with the completionist by the end of that arc:
| After | Total XP | Level | Short of completionist | Repeat XP per kill (A) | Kills to catch up |
|---|---|---|---|---|---|
| Opening | 878 | 5.19 | 5 | 3.4 | ~1 |
| Masa | 1,295 | 6.08 | 266 | 4.5 | ~59 |
| Gōda | 1,726 | 6.76 | 586 | 4.5 | ~130 |
| Jin | 2,170 | 7.34 | 914 | 5.6 | ~162 |
| Tetsu | 2,448 | 7.65 | 1,146 | 5.6 | ~204 |
| Nails | 2,850 | 8.07 | 1,496 | 5.6 | ~266 |
| Tower (Ban's bond) | 3,245 | **8.39** | 1,784 | 6.8 | **~264** |
| After Kagerō (halved win and bond) | 3,620 | **8.70** | 2,107 to Lv 10 | 6.8 | **~310 to reach Lv 10** |
So a Ch2 grinder who plays the route once is about Lv 8.4 at the roof (completionist 9.6) and must farm roughly **250-310 repeat kills (about 1.3-1.5 maps)** to be level with a completionist, the same ratio as Ch1 (about 140 kills, 1.5 maps). Kills "per arc" are cumulative targets, not extra on top: farm early to stay ahead, or catch up at the Tower. A grinder who keeps farming past Lv 10 is not capped (Ch1 rule); Kagerō's bond is the only gate to Lv 10 for a Normal-mode player, and Grinder reaches it either by farming or by taking the halved moment.

---

## 7. Kagerō's bond moment (new, `c2_kagero`) [DRAFT TEXT]

**When:** right after Kagerō falls on the roof, after "You've stopped a flow, child…", the hairline, and Aoi's "Not finished. Just… next.", before Genji's strongbox epilogue. **No redemption**: nobody forgives him and nothing here helps or frees him. The choice is what Ryo and Aoi do about the medallions and the Tower. **No buffs** to anything. Pay **650 best / 325 mid / 130 clash**. `BOND_MID.c2_kagero = 'strategic'`. Display name (`BCALL_NAME`): "Kagerō's roof".

**Aoi asks** (`BOND_Q.c2_kagero.q`): *"He's ash. His medallion is in two halves at your feet, the crack is a hairline, and the Tower is still full of his books. What do we do before we leave?"*

| Path | Option (label shown) |
|---|---|
| Fierce | **Burn the ledgers and the stands. Leave nothing to climb.** |
| Strategic | **Take the ledgers and both halves to Genji. Every name is a lead.** |
| Compassionate | **Find the names in the ledgers and reach them first.** |

Responses, 3 locked paths × 3 answers (same 4-line grid as the other moments; `{LEAD}` acts, `{PARTNER}` answers). Whatever the choice, Aoi pockets the rank slip from his ash first, so the Ch3 hook (Hakuen, Tide-Gate) always fires.

**Locked path Fierce**
- *Fierce answer (best):* `{LEAD}` {shout}Burn it. The books, the stands, the trade counter.{/shout} · `{PARTNER}` Every name in them is a person he used. · `{LEAD}` Then they get their names back when the paper's gone. · `{PARTNER}` Fine. I keep the slip. That one points somewhere.
- *Strategic answer (clash):* `{LEAD}` No fire. The books go to Genji, and the halves with them. · `{PARTNER}` You want to read first and burn after. · `{LEAD}` I want to know who else is climbing before I swing. · `{PARTNER}` Then you carry the ledgers. I take the slip.
- *Compassionate answer (mid):* `{LEAD}` Leave the fire. Find the people in the books. · `{PARTNER}` Names, not a bonfire. That's not like you. · `{LEAD}` I'm still angry. I just want them to hear it's over from us. · `{PARTNER}` Then I read, you knock.

**Locked path Strategic**
- *Fierce answer (clash):* `{LEAD}` Burn the lot. We have the slip. That's the page that matters. · `{PARTNER}` You'd torch a hundred leads for one. · `{LEAD}` I'd torch the stands so nobody climbs back up. · `{PARTNER}` Then I grab Tsuge's receipt book first. Quickly.
- *Strategic answer (best):* `{LEAD}` {brisk}Everything goes to Genji. Ledgers, halves, the stand log.{/brisk} · `{PARTNER}` The master book, the chart, the Meeting Room letter. · `{LEAD}` Thirty-six, forty, Hakuen. It's one line if we read it right. · `{PARTNER}` Then we carry it, and I read on the way down.
- *Compassionate answer (mid):* `{LEAD}` Names first. The ledgers go to Genji once we've warned them. · `{PARTNER}` Every name is a lead. That's both plans. · `{LEAD}` One day late for the books. Not for the people. · `{PARTNER}` I'll copy the list. You make the first call.

**Locked path Compassionate**
- *Fierce answer (clash):* `{LEAD}` I'm sorry. The books burn. · `{PARTNER}` {quiet}You don't have to apologise to paper.{/quiet} · `{LEAD}` It was never the paper. It's what they did with it. · `{PARTNER}` Then burn it, and stand by me while it goes.
- *Strategic answer (mid):* `{LEAD}` Take them to Genji. He'll know what's in them. · `{PARTNER}` And the people in them? · `{LEAD}` He'll tell us who to reach first. · `{PARTNER}` Fine. We carry it down together.
- *Compassionate answer (best):* `{LEAD}` {slow}Names first. Every one of them.{/slow} · `{PARTNER}` The people he squeezed to fill four medallions. · `{LEAD}` And the ones who never found out why they were tired. · `{PARTNER}` Then we start tonight. I'll bring the list. You bring the lantern.

**Banter block** (`BANTER.c2_kagero`, one short exchange per path, plays as the lift comes back):
- *Fierce:* Aoi: "You're allowed to be glad it's over." · Ryo: "I'm glad it's over. I'm not glad about the roof." · Aoi: "Neither am I. Come on."
- *Strategic:* Aoi: "Tower floor plan, ledger index, rank slip. That's our whole next chapter in one bag." · Ryo: "You say that like it's a present." · Aoi: "It is. A heavy one."
- *Compassionate:* Ryo: "Eleven names on the first page." · Aoi: "Eleven doors. We'll knock on every one." · Ryo: "Quietly." · Aoi: "Obviously."

**Epilogue difference (one extra line each in Genji's strongbox scene, no mechanics):**
- Fierce: Genji: "You burned my reading. Good. Show me the slip." (the books are gone; no extra Ch3 intel)
- Strategic: Genji lays the ledgers on the mat and says: "Three nights. Then I'll tell you where Hakuen sits." (a Ch3 flag `c2_kag_strat` for an intel line at the Tide-Gate)
- Compassionate: the list is handed to Tsukikage's clinic, "Eleven doors. The kettle's on." (a Ch3 flag `c2_kag_comp`, a thank-you at the clinic). Neither flag buffs anything.

---

## 8. Implementation steps (later; nothing done yet)
1. **Measure Ch1 for real** (before locking numbers): a headless harness run (`tools/ngptracker`-style) that plays a completionist Ch1, logs `world:xp2:*` and `bond:gain:*` events, and confirms 792 ± 20 and the ~100 fight-XP residual. Adjust the Ch2 start constant if Ch1 ends at 5.0 ± 0.1.
2. **Generalise `xpWin`** (L19330): remove the `xpCh1()` gate at L19377 so Ch2 uses it; add `XP3` tables (the tier bases above, by `ctx.xpTier`, boss/lt flat values, `G_REP2 = 1.5`, `CEIL2 = 5100`); first-clear flat (no falloff) tracked in `SAVE.c2.xpd[id]`, repeats go through the existing `bondFall` falloff.
3. **Tag every Ch2 fight** with `xpTier` and `xpId`: street crews (`C2V2.G`/`KIND`, L40720), stealth street men (the Alley Cat `acDown` fights), base rooms (`ctx.dgk`), lieutenants and bosses (`ctx.mini` / `startFight` keys), Tower men by role.
4. **Retune `PAY`**: edit L66551 (`c2_jin_after`) and L69206–69208 (door, goda, masa_after, offer, ledger, eve) to the 5.3 values; add `c2_kagero` (PAY, BOND_Q, BOND_TXT, BOND_MID, BANTER, BCALL_NAME, push into `FFF_CH2BOND.ids`), wired at the end of `c2RoofCine` (L31190) before the strongbox epilogue; add the epilogue variant lines.
5. **Chain XP**: in `c2SqTurnIn` (L30985) call `STORY.bondGain(SAVE, n, 'sqh')` with the 5.4 table.
6. **Ceiling**: extend `B.cw` (L19343) to Ch2 until `c2S().e.kageroDown`.
7. **Grinder repeats**: reuse `xpGrind()` + `G_REP2` for repeats; keep `c2v2Grind` respawns; add held-street caller Punks and the garrison refill (`foesRf` for the three held bases and Tower rooms 1-6, `dgRefilled` pattern L30192).
8. **Display**: Result screen Bond row and `bondCallPay` already show the XP; add the Kagerō row and update the Help text at L35899 ("first clears pay flat; repeats pay less").
9. **Tests**: a new `tools/ch2xp/test_ch2xp.py` that simulates each profile in section 0 by firing the real events (stealth takedowns, bond picks, hand-ins) with a seeded grade and asserts the milestone table within ±0.15 level; plus a grinder run for the farming kill counts; 4× speed, 1× rerun on failure, 0 console errors. Run before the Ch2 finale ships.
10. **Docs**: update `NAILS_ROUTE_FULL_DRAFT.md` (Ban "tops you out" → "lands you at 9.6", Kagerō added) and `TOWER_CH2_FINALE_DRAFT.md` (Ban's moment text).

---

## 9. Open questions for Erik (max 3)
1. **Shrink the shipped bond numbers?** Moments like Gōda (700) and Masa (760) are live or unpublished at 3-6× Ch1's scale; this draft cuts them to 300-450 so fights and quests matter as they do in Ch1. OK to retune them (a player already mid-Ch2 keeps the XP they have)? The alternative is to keep 700-935 and leave fights worth almost nothing.
2. **Ban at 9.6 and Kagerō at 10.0?** I put Ban's moment at 9.60 (a little above your 9.5) so Kagerō's win plus a best answer lands at 10.02; "halfway" answers there reach 9.9 and off-path answers 9.7. Want Kagerō's bond to be the *only* way to hit 10 (as here), or should a main-path player also reach 10 on the win alone?
3. **Grinder sources.** Because Nails' route removes every gang's crews, the grinder needs new repeat sources: held-street response Punks and refilling garrisons at the held bases and Tower floors 1-2. OK to add those (cheap: they reuse the Ch1 refill pattern and the caller already planned), or should Ch2 stay no-farm?

Notes on what I could not verify: the Ch1 fight XP (~100) is a residual and the per-arc men counts for the five not-yet-built bases are drafted room counts (step 1 and the notes in section 4 cover them). The "Vault Keeper" in the brief isn't a name in any draft; I treated it as Keeper Tsuge, the Tower lieutenant.
