# Building Standard: The Blade and the Flame

The single reference for every new or changed building, base, shop or interior from Chapter 2 on. Erik asked for it on Dec 14, 2026, because Gōda's bathhouse and Masa's Subway Freight Depot both needed big revamps after their first builds. The goal is that a first build comes out right.

**Run the checker before showing Erik anything.** Run `tools/building_check` in the right mode (`--type base` or `--type shop`) on every new or changed building before showing Erik, and again on every base and shop during the final audit before publishing. Send Erik the contact sheet along with the screenshots. See `tools/building_check/README.md`.

How to read the tags:
- **[auto]**: `tools/building_check` verifies it and reports PASS / FAIL / WARN.
- **[manual]**: needs eyes. The checker lists it under "needs eyes" and the contact sheet gives you what you need to judge it.
- **Applies to:** **B** = `--type base` (boss bases, dungeons, back rooms), **S** = `--type shop` (coffee house, shops, restaurants, ordinary interiors). **S\*** = a shop where any fight can start: those items switch on automatically (see "Shops with fights").

The room count is always flexible. Nothing here fixes how many rooms a building has.

---

## Process (Erik approved, Dec 14, 2026)

1. **Shared building kit (buildings as data).** A new building is described as data: rooms, doors, props, people and spawns. One reusable system handles doors, fades, the floor-plan Map, rest spots, sparkles and spawns. No one-off door or map code per building. *The kit exists as of GGD-371: `FFF_BKIT` in index.html (between the `BKIT_BEGIN` / `BKIT_END` markers, debug flag `?bkit=1` only). `BUILDING(id, def)` registers a building; today the five existing ones (goda_bathhouse, masa_depot, casino_back, gc_back, kissa_gekko) are registered with their room list, owner, crew regex, boss and test-save states, and `FFF_BKIT.describe(id)` READS each room's size, walkable floor, solid blocks, spots, landing and music from the game's own room table (INT / C2R), so no existing room changed.* The room runtime (doors, fades, Map, rest, sparkles, spawns) still reads the old tables; moving a new building fully onto the data shape below is the next step. The intended data shape:

   ```js
   BUILDING('masa_depot', {
     name: 'Subway Freight Depot', type: 'base',            // 'base' | 'shop'
     owner: 'masa', crew: ['c2_boso', 'c2_bosoD'], boss: { id: 'mb2_depot', room: 'dshut' },
     music: { ambient: 'base_depot', boss: 'boss_masa', after: 'depot_calm' },
     entry: { town: 'lk_depot', room: 'dyard' },
     rooms: {
       dyard: { name: 'Yard gate', size: [1600, 1125], art: 'world/nq_dyard.paint',
                floor: [[112, 345, 1488, 1062]],               // walkable floor rects
                props: [{ id: 'truck', r: [1075, 600, 1475, 875], solid: 1,
                          look: { line: '...', react: 'shake', sound: 'metal' } }],  // look = sparkle + line + reaction
                doors: [{ id: 'd_clock', to: 'dclock', at: [1181, 400], land: [1181, 445] }],
                people: [{ id: 'nq_depclk', at: [520, 718], lines: ['...'], idle: 'sweep' }],
                spawns: [{ crew: 'c2_boso', at: [830, 953], group: 'pair_A', lv: 7 }],
                safe: false, rest: null, plan: [0.1, 2.9, 1.3, 3.9] }, // plan = cell on the Map floor plan
       dbreak: { ..., safe: true, rest: { at: [470, 880] } },
     },
     shortcut: { from: 'dshut', to: 'dyard', unlock: 'seal_depot' },
     stage: { art: 'stage/depot_bay.webp', floor: { enemy: 228, player: 572 }, alive: ['lamp_flicker', 'steam'] },
     shop: null,                                              // shops: { counter: 'gekko', menu: [{ id: 'blend', minigame: 'coffee_pour' }] }
     stakes: { system: 'Shipments', theme: 'night freight up to the Tower',   // section 19; mirrored in buildings.json "stakes"
               triggers: ['spotted on the dock', 'lose the Night Runs chase', 'miss a manifest step'],
               fail: { kind: ['boss_hp', 'fight_setup'], hook: 'mdepShipLost' }, win: { kind: ['spirit'], hook: 'mdepShipStop' },
               cap: 2, live: 'mdepStakesHud', recap: 'mdepStakesRecap', boss: "ctx.mini === 'mb2_depot'" },
   });
   ```

2. **A one-page plan first.** Before any art or build, show Erik a one-page brief with a rough room map, using the template below. Don't start building until he has seen it (or hasn't replied, per the standing review flow).

   ```
   BUILDING PLAN: <name>                      type: base | shop          date:
   Purpose (one line): why the player comes here, what changes when they leave.
   Owner / controller: <boss or shop owner>, and whose crew holds it (corruption source).
   Rooms (flexible count), with a rough room map:
       [Entrance]--[Hall]--[Office]
                      |
                   [Safe room]--[Boss room]
     For each room: purpose · 2-4 things to check · who is there · enemies (and any intentional group)
   What it sells (shops): each food/drink item and its prep minigame idea (its own mechanic, not a reskin)
   Fights: who, where, level range from docs/GAME_BALANCE.md, and the battle stage idea for this building
   Story beats: arrival, key/gate, boss, after-boss state
   Music: ambient loop · boss track · after-boss version
   Saves: the test saves it will ship with (see 3)
   ```

3. **Test saves and a jump-to-room menu.** Every building ships with test saves for each state (before the boss, after the boss, each crew route that can hold it) and a debug jump-to-room entry. *Required. Built in GGD-371.* Open the game with `?bkit=1` and tap the small **BK** button (bottom left) to pick building, room, state and crew route, or call `FFF_BKIT.jump(id, room, state)`. A state is `stage`, `stage+route` or `+route`, e.g. `after_boss+nails`, `before_boss+masa`, `ledger`. Routes: nails, masa, goda, jin (`c2sLock`). Stages: every base has `fresh`; bathhouse, depot and Game Center add `before_boss` and `after_boss`; the casino has `ca_talk, ca_pitch, ca_open, ca_night, cor_in, cor_past, betray, ledger` (the `e.ca.s / cor / betray / ledger` stages). The first jump backs the real save up (localStorage `tbf_bkit_backup`, kept until restored); **Restore my real save** (or `FFF_BKIT.restore()`) puts it back and returns you to your real room. The checker takes `--state` (see `tools/building_check/README.md`). **A new building adds its `BUILDING(...)` entry and its states before it ships.** The `setup_js` field in `buildings.json` still works for one-off setups.

4. **Scale guides.** Use the Sota-to-Ryo height guide (Sota is the smallest character, and nobody may be drawn smaller) and the floor line in the sprite templates and the battle-stage template. Every battle stage declares its floor line (enemy and player feet rows at 390x844) so the checker can verify planted feet.

5. **Lessons log.** The "Lessons" section at the bottom grows every time Erik catches a building problem: add a dated rule, and give the checker a check for it where possible.

---

## 1. Layout and doors (B, S)
- [auto] Every door goes both ways, and you come back out through the door you went in. *(B; S for multi-room shops)*
- [auto] Ryo and Aoi land side by side, clear of the doorway (at least 30 px outside the door rect), clear of prop blocks and on walkable ground. *(B, S)*
- [auto] Every door uses the black fade plus a door sound, the Ch1 Library's `intFade` pattern. Never a hard cut. *(B, S)*
- [auto] Every room, door and interactable can be reached on foot from where you land. *(B, S)*
- [manual] No pointless dead ends. Every room has a reason to be there. *(B)*
- [manual, checker WARN] Reused inner doors: two doors into the same neighbouring room, where coming back lands you at the other one, is flagged WARN, not FAIL. Decide by eye whether it is intended (a loop) or a mistake. *(B)*

## 2. Walkable ground (B, S)
- [auto] You can't walk through visible props, and you can't walk off the floor. The checker samples `okAt` every 30 px against the prop blocks and floor rects. *(B, S)*
- [auto] No invisible walls. Blocked cells on the floor that are far from any prop get flagged (magenta on the contact sheet) for a look. *(B, S)*

## 3. Map and safety (B)
- [auto] The building has its own room-by-room floor plan on the Map (like the Ch1 Library and Masa's depot), with the player marker, the safe room and the boss door. *(B)*
- [auto] One rest spot, and it heals. The checker sets HP to 1, taps the spot and checks that HP refills. *(B)*
- [manual] A shortcut back that unlocks. The checker lists candidate doors only. *(B)*

## 4. Enemies (B, S\*)
- [auto] Only the owning boss's crew spawns inside (the `crew` pattern in buildings.json). *(B, S\*)*
- [auto] The fight loads the exact enemy you bumped into (same id/type, name and board sprite). *(B, S\*)*
- [auto] No enemy stands on or next to a door (within 70 px of a door point). *(B, S\*)*
- [auto] No accidental stacking: two enemies less than 28 px apart fail. Intentional groups (a pack, a guard pair) are fine but must be spaced. *(B, S\*)*
- [manual] Patrols never block doors over time or trap the player. *(B)*
- [manual] Levels ramp from the entrance up to the boss. *(B)*

## 5. Progress and saves (B; S for save/reload)
- [manual] Keys and gates can be completed, can't be skipped by accident, and survive save and reload. *(B)*
- [auto] Beaten enemies stay down when you leave and come back, and after a save and reload. *(B, S\*)*
- [auto] Quitting and reloading in any room puts you somewhere safe: not in a prop, not in a doorway. *(B, S)*
- [auto] An old save made before the building existed (its state keys removed) still loads the building with no errors. *(B, S)*

## 6. Signposting (B)
- [manual] The next step is always clear, through a lit door, an Aoi hint or the Map's next marker.

## 7. Losing and leaving (B, S\*)
- [manual, checker WARN] A loss inside a building puts you back at the safe room or the entrance, in control. Today a loss shows GAME OVER (Retry / Load / Return to Title). The checker takes Load, records a screenshot and reports WARN, not FAIL, unless the game is left stuck. Decide by eye whether that meets the rule. *(B, S\*)*
- [auto] A front door leads out to the town. *(B, S)* [manual] You can always walk out the front door, except mid-boss.
- [auto] A win returns you to the same room, free to move. *(B, S\*)*

## 8. Before and after the boss (B)
- [manual] Once the boss is beaten, enemies clear, the music softens and the residents inside recover. Run the checker with an after-boss test save as well.

### 8b. Held bases (Erik, Dec 14, 2026, t2487u/t2493u)
- [manual] A beaten base stays open and follows who holds it (the boss whose crew took the seal on this run; the happy version only after Kagero, SAVE.mb.c2_boss). Run the checker with each holder state: after_boss+nails, +jin, +masa (and +goda).
- [manual] Street front: the holder's colours and sign (Nails crimson, Masa #1f7a72, Goda #e8a828, Jin #4070dc), one door guard and the fight damage kept. Purple citizens on the street are expected until Kagero.
- [manual] Inside: only the entrance room opens, with uneasy regulars, the existing front worker turning to the holder's controlled look at the end of the takeover, and one existing service. Deeper rooms say "crew only" with a sign in the holder's colour. No extra posted crew where a worker already exists, no new side quests.
- Built so far: Masa's depot (DHELD) and the Kitsune-no-Yu bathhouse (GHELD). Others follow the same pattern.

## 9. Sound (B, S)
- [auto] Every room has an ambient loop (the current `wTrack()` is set). *(B, S)*
- [auto] Door sounds on every transition and footstep sounds while walking. *(B, S)*
- [manual] A separate boss track. The checker logs the music during the fights it starts. *(B)*

## 10. People inside (B, S)
- [auto] Talk bubbles sit centred just above the painted head (gap 1 to 16 px, centre within 16 px), the same band as suite check #10. *(B, S)*
- [auto] Nobody is drawn smaller than Sota (painted height, as in suite check #19). *(B, S)*
- [manual] Seated people are drawn with legs on the seat. A clipped body passes only with a real counter or table drawn in front of it. *(B, S)*
- [manual, listed] Corruption matches whoever controls the building. The checker lists turned and untouched people per room. Exempt: the Shōnen Showdown players, Genji, the Central Station attendant, Dr. Tsukikage and Sada. *(B, S)*

- **NPC visible (Erik, Dec 15, 2026, GGD-388 E):** every NPC placed in a room in the checked state must actually draw at its spot: not hidden (visibility or display), not see-through (opacity product over 0.2), on screen when the camera is on it, its sprite image loaded with opaque pixels in its cell, and not buried under a higher canvas/img/sprite covering 80% of it. A cover is allowed only when the building lists the NPC id in 'npc_cover' in buildings.json. Checked by building_check people/npc_visible (FAIL). It caught the arcade's held-state stall hand, which was placed but hidden.
- **No new townsfolk (GGD-388 E):** Ch2 citizens are fixed residents. A held or happy state reuses the room's existing residents (moved to their held spots, controlled look until Kagerō); it never spawns or swaps in new people.

## 11. The Gōda standard (Erik, Dec 4, 2026) (B, S)
- [auto] 2 to 4 checkable interactables per room. One-room shops need at least 1 per room, and each shop at least 2 in total. *(B, S)*
- [auto] Each interactable sparkles (FFF_GLINT). No yellow text labels and no highlight borders. *(B, S)*
- [auto] Each interactable has its own line (no duplicate lines in a room) and a visible reaction when checked (the checker looks for a new animation, a new element or a sound, then you confirm by eye). *(B, S)*
- [manual] Lively staff who move and talk. *(B, S)*
- [manual] Hand-painted full-pose art, never crude canvas primitives or CSS squashes. *(B, S)*
- [manual] A play-through and polish pass at the end. *(B, S)*

## 12. Battle stage (B, S\*)
- [auto] A battle stage is captured for every enemy type, next to that enemy's in-building sprite, on the contact sheet. *(B, S\*)*
- [auto] The stage is not reused from another building: a perceptual hash is compared with every stage the checker has seen (`out/stages_seen.json`). *(B, S\*)*
- [auto once declared / manual until then] Ryo, Aoi and every enemy stand with their feet planted on the stage's declared floor line at the correct scale. The checker measures the feet rows by hiding the fighter layers and diffing the pixels. *(B, S\*)*
- [manual] The stage is painted for this building and alive (light, steam, flicker, signage). Fighters overlap no props and stand where they'd plausibly be in that room. *(B, S\*)*

## 13. Shops (S, and any B that sells something)
- [auto] Every shop or menu opens and closes cleanly, with a real tap on its close control, leaving the player free to move. *(S)*
- [auto] **Food and drink need a prep minigame.** If the building sells food or drink, every food or drink item on its menus must be linked to a minigame (like Kitsune Udon, where you prepare the noodles first). The checker verifies that each item is linked, that the minigame launches (`EATG.open`) and that it can be completed (a simulated run). *(S)*
- [manual] The minigame **gives the item** at the end. *(S)*
- **Requirement:** each item has a working minigame that **fits the item**, and it is **not a reskin of another shop's minigame**. The standard does not prescribe a template. Each shop's minigame is its own design, built around what it sells. *(S)*
- [manual] Look for new mechanics that fit the place, such as pouring, timing, stacking, rhythm or balancing, instead of reusing an existing game type. *(S)*
- [auto, flag for review] The checker WARNs when two shops use the identical minigame type (from the EATG item table), so a shared type gets looked at. *(S)*

## 14. Shops with fights (S\*)
If any fight can start in a shop (an enemy inside, an ambush or a story fight), the shop automatically gets the full enemy and battle-stage checks too:
- its own painted battle stage made for that shop;
- fighters with their feet planted at the correct scale, overlapping no props and plausibly placed;
- the fight loads the exact enemy;
- losing or winning returns you cleanly.

[auto] The checker detects this from the building's own data (any enemy spawned in any room) and switches sections 4, 7 and 12 on in shop mode, so they can't be skipped. The report shows `shop / fight_detection` with the result.

## 15. Balance (B, S)
- [manual] Enemy levels, rewards and prices come from `docs/GAME_BALANCE.md`. Check it before setting any numbers, and update it (with its changelog) when numbers change.

## 16. Performance (B, S)
- [auto] 60 FPS at 390x844 in every room. The checker samples 4 s while walking: under 58 is WARN, under 45 is FAIL. The checker runs headless SwiftShader, so a full release still needs the real 390x844 60 FPS/CPU/memory check.

## 17. Branding (B, S)
- [auto] No fox or "Fox Fire" branding on new UI or assets. The checker scans room names, labels, lines and Map text. The existing Kitsune BOY and Kitsune place names are fine. *(B, S)*

## 17b. Holder names in lines (Erik, Dec 15, 2026) (B, S)
- [auto] A holder or crew name that ends in s takes a bare apostrophe in every room, crew and citizen line: "Nails' men", "the Riders' bikes", never "Nails's". The names come from the `GNAME` maps in index.html. The check reads every line the run taps, every string in index.html, and any `GNAME[...] + "'s"` built without an s-test. *(building_check `lines/holder_possessive_spelling`)*

## 18. Boot health (B, S)
- [auto] No console or page errors during the whole run.

## 19. Building stakes (Erik, Dec 14, 2026) (B, S\*)
Every building or base has a **stakes system**: how you play inside it changes what happens at the end, in both directions. The model is Ch1's Library hush system (`LIB_HUSH`, `HUSH_BOSS = { hpPerLost: 5, freeAt: 2 }`, `hushBuildingLost`, `hushBossFeed` in index.html ~L27400-27510): every student lost adds +5 HP to Mizuno and 2+ lost gives him a free opening move; every student saved gives Ryo +2 Spirit in the fight.

**Quality bar (Erik, t2440u): Library level or better.** The Library hush system is the *minimum* bar for depth and fun. Each building's stakes activity needs real choices (more than one in-the-moment play that moves it, each one Ryo can win or lose), live consequences (you see it change the moment it changes) and a payoff in the boss fight. A single on/off flag, a counter nobody can influence, or a number that only shows up in the results screen is below the bar.

1. [auto] **Two-way.** Failing inside the building costs something real: a stronger boss, a person lost for good, a worse fight setup (more enemies, earlier reinforcements, no rest spot) or a smaller reward. Doing well **earns** something: Spirit, an ally in the fight, a shortcut, a better reward or a fight edge. Only keeping what you would otherwise lose does not count as the earn side. *(B, S\*)*
2. [auto] **Visible.** A live counter or an Aoi line the moment it changes, and a recap before the boss fight (the boss or Aoi names it, or a banner). Never only in the results screen. *(B, S\*)*
3. [auto] **Capped and recoverable.** A bad run makes the fight harder, never unwinnable (the Library caps the boss feed at 2: +10 HP and the free opening). *(B, S\*)*
4. [manual] **Never off-screen.** It only moves through in-the-moment play Ryo can answer (being spotted, a chase, an escort, a timed step). Nothing is taken away by a timer the player never saw or by a cutscene. *(B, S\*)*
5. [auto, WARN] **Themed to that boss, not always boss HP.** Use the boss's own story: Masa's crates going up to the Tower, Gōda's regulars signing their shops over, chips or debt in the casino. When more than two Ch2 buildings use boss HP as their only cost, the checker WARNs. *(B, S\*)*
6. [auto] **Library bar.** At least two in-the-moment triggers, plus a declared payoff in the boss fight. Depth and fun are judged by playing it (manual). *(B, S\*)*
7. [auto] **Every bond path (Erik, t2445u).** Stakes work the same on every bond path. No trigger, counter or cooler may read a bond path, a bond-quest step or a bond-only opener (the Alley Cat, `acTapUp`, `opnTD`, `opnHas`, `gskLive`). If a bond adds a faster way, the path-free way must still exist. No Alley Cat-only cooling. *(B, S\*)*
8. [auto] **Clean win, not stealth (Erik, t2447u).** Routes are not all stealth: play goes by enemy type (Jin's route plays a House of Cards card style, Masa's Riders are brawlers). So every EARN or COOL trigger must be meetable by a path-neutral **clean win**: win without a knockdown OR win within N rounds. A back strike is one way to count, never the only way. A stakes entry whose earn or cool triggers only stealth can meet fails. *(B, S\*)*
9. [auto] **One themed path-free cool-off per base (Erik, t2445u).** Each base also has one cool-off themed to its boss that any player can use (an ordinary tap in a room, on walkable ground, never on a door): Masa's yard breaker, Gōda's boiler valve, the casino's cover, Nails' toll box. *(B, S\*)*
   - *Worked example, Gōda's bath (GGD-384, Dec 14, 2026):* `c2CleanWin()` is the one shared clean-win helper (The Lift uses it too); any clean win in the bath is Heat -1 on every route, the boiler valve is the themed cool-off (Heat -1, 10 s of steam that halves every cone, once per Siren), each regular kept is +2 Spirit (cap +6) with a late-reinforcement and redraw edge in Gōda's fight, each regular signed is +5 Gōda HP (cap 2), a gold #e8a828 SIGNED / KEPT chip is live in every bath room (hidden in dialogue), and Aoi recaps The Tab before the boss. Nobody is spawned: the regulars are the existing people. The Tab starts calmly on the first walk into the counter room (no Heat or failure first), a Siren or 3 heal receipts can push one, and Aoi's recap carries her portrait and name. **Every route (Erik, Dec 14, 2026, hard rule):** each base declares `routes` (arc / neo / dep / bat / solo, each `live` or `n/a: <reason>`) and a `route_gate` in buildings.json; stakes.py `every_route` fails a base that gates its stakes on one route. The bath runs on Nails, Jin, Masa and solo; only the Hustlers' own route (bat) never raids it.

**How 7 to 9 are declared.** Every trigger carries `role` (`fail` / `earn` / `cool`), `path_free: true` and `meet` (the ways to meet it: `clean_win`, `back_strike`, `tap` ...). The themed cooler also carries `themed: true`. The stakes object carries `clean_win: { no_knockdown, within_rounds, back_strike_counts, hooks }`. The checker items are `stakes/every_bond_path` (fails on an undeclared or false `path_free`, a bond token in a hook, or an Alley Cat-only meet), `stakes/clean_win_not_stealth` (every earn/cool trigger except the themed cooler must list `clean_win`; stealth-only meets fail) and `stakes/themed_path_free_cooler`. They run on Chapter 2 buildings; Ch1's hush buildings are the reference and are not edited.

A plain shop with no fight and no boss (Kissa Gekko) is n/a; a shop where a fight or a boss can happen (S\*) needs stakes too.

**How it is declared and checked.** Each building declares its system as data in `tools/building_check/buildings.json` (a `stakes` object: `system`, `theme`, `status`, optional `block` markers, `triggers`, `fail`, `win`, `cap`, `visible` with `live_hooks` and `recap_hooks`, `boss_payoff`). Every hook is a literal piece of code that must exist in index.html (inside the building's `*_BEGIN` / `*_END` block when `block` is set). `tools/building_check/stakes.py` checks it statically, without a browser: `python3 tools/building_check/building_check.py --stakes-only` lists every building, and a full `--building` run adds the same `stakes/*` items to its report. Ch1's hush buildings (Library, Art Wing, Cafeteria, Field, Gym) are declared under `_ch1_hush` against the existing hush code, so they are detected, never edited.

**Worked example: Club Kitsune back rooms, "The House" (built Dec 14, 2026, GGD-384; every route; code between `HOUSE_BEGIN` / `HOUSE_END` in index.html).** Scope is the back rooms only (lounge, office and two new kit rooms, the cash cage and the camera room); the floor gambling is unchanged and stays paid. Two counters, ALARM (fail) and EDGE (earn), both 0-3, stored in `c2S().e.house`. *Fail:* a back-room fight lost, a front fight seen by a posted Suit, or a messy win (knockdown and slow) = ALARM +1. *Earn:* a clean win (`c2CleanWin`; a back strike counts, never the only way) = EDGE +1 once per key and ALARM -1. *Themed path-free cool-off:* the camera room's tape loop (once per rise). *Boss effects (capped):* Tetsu +5 HP per ALARM (cap 2), the Dealer joins on round 2 at ALARM 2, a free opening move at 3; each EDGE gives Ryo +2 Spirit (cap +6) and 3 EDGE keeps the Dealer out. *Visible:* a colour chip (ALARM red pips, EDGE magenta) that hides during dialogue, scenes and the pause Map (a CSS rule plus the 10 Hz tick, because the tick does not run while paused), and an Aoi recap before Tetsu that plays once on every path into his fight (ck6 and the office desk; the `rc` flag) and names him ("Street Punk Tetsu", never "Stranger"). *Rooms:* kit rooms via `P6.roomDef`, painted to the lounge's level of detail (furniture with tops, edges, contact shadows and glow; no neon line across bars), plain wood doors set in the lounge's south wall with an invisible `quiet` tag (a tap on the painted door walks up and opens it; the checker sees no marker), a fade and door sound on every exit, one back-rooms floor plan on the Map. Routes: all five live (the rooms are generic; nothing reads the Nails-only corridor). **Lessons:** a stylesheet id can collide silently (`hscss` was taken, so the chip had no CSS; use a unique id); a tag with the `ck` class shows a teal near-outline, which is a door marker (use `quiet`); an interactable behind its own prop block needs a wide enough `R` and no facing requirement or the checker cannot trigger it.

**Worked example: Masa's depot, "The Lift" (built Dec 14, 2026, GGD-384; every route; code between `LIFT_BEGIN` / `LIFT_END` in index.html).**
- *Fail triggers (a shipment goes up the lift to the Tower):* a Rider patrol in a dock room (yard, loading bay, crate stacks, bike bay) spots Ryo and gives chase (once per room); Ryo loses or runs from a depot fight; on the Nails route, a Night Run is let pass or lost.
- *Earn (clean win):* a depot fight won without a knockdown (Ryo's side never at 25% HP or lower) or within 4 rounds, or opened with a back strike, stops a shipment: Ryo +2 Spirit in Masa's fight (`pst.spPlus`, cap +6); 3 stopped = one free redraw (`pst.freeDisc`).
- *Themed path-free cooler:* the yard lamp breaker on the bike bay's back wall. One pull kills the yard lamps for a few seconds and stalls the lift: one shipment comes back down (or, at 0, the next one is held). On the Nails route it also takes 1 Heat off.
- *Fail payoff:* each shipment up = Masa +5 HP (`mb2_depot`), cap 2 (+10 HP); at 2, Masa takes a free opening move (`ctx.foeOpen`).
- *Visible:* a LIFT (teal crates, 0-2) / STOPPED (gold, 0-3) chip in every depot room, bumping on each change, with an Aoi or Ryo line; Aoi recaps the count (with the HP, free move and Spirit numbers) right before Masa's fight.
- *Saves:* `c2S().e.lift` (`up`, `stop`, `spot`, `brk`, `hold`), every field read with a default of 0, so old saves load.

## 20. Prop readability (Erik, Dec 14, 2026) (B, S*)

A prop must read as the real object. Not a coloured box: look at reference photos when you draw it (the yen bundles came from photos of banded 10,000-yen stacks), and show what makes it that object. Checked by `tools/building_check/props.py` (also runs inside `building_check.py`; standalone: `python3 tools/building_check/props.py --building <id>`). Props are declared in `buildings.json` under `<building>.props` (`id`, `room`, `bbox` or `items` + `size`, `is`, `reads_as`, and flags `key`, `cash`, `group`, `sits_on`, `abuts`, `floor`). The checks paint the room's own painter to an offscreen canvas and read the prop's box.

1. **Prop ID.** Every prop has `is` (what it is) and `reads_as` (2 to 3 features that make it recognisable, e.g. "paper band", "note edges", "yen mark"). Missing = FAIL for key props (story, interactable or stakes props), WARN for the rest.
2. **Hero close-up.** For each key prop the checker saves a 3x crop to `review/props/<building>_<prop>.png`. **Review checklist line, "name-it":** open the crops with no label and name each one; if you cannot, it is not drawn well enough.
3. **Flat-box detector.** Measured inside the box (a 3px border is cut, and props declared as resting on it are masked out, so the bricks on a table cannot hide a bare table top). A prop FAILS if one colour covers over 78% of it, it has 3 or fewer distinct colours, its luminance spread is under 8, or 55% or more of its 10px cells are individually flat (luminance range under 9). The per-cell test is what catches a big plain-wood table top with a few detailed things on it. Review lesson (Dec 14, Erik): the first detector passed a flat brown count table because the cash on it counted as detail.
4. **Neat stacking.** Items in a group share size and rotation, sit on one row or column grid with even spacing, and rest squared on what they sit on. A prop whose box overlaps another fails unless it declares `sits_on` (it rests on it, e.g. cash on a cart) or `abuts` (side by side, e.g. a safe against a counter). Nothing perches on a prop it was not built to sit on. Rugs and mats are `floor`.
5. **Hero crops include what sits on the prop.** A key prop's 3x close-up is the union of its box and every prop that declares `sits_on` it, so you review the table with its cash, not a bare top. Declare the box to match what is actually painted.
6. **Locale.** Currency, signs and labels are Japanese or yen. FAIL on a `$`, "USD" or "dollar" in painter text or labels, and on cash props whose mean colour is dollar-green (yen notes read cream and tan).

**Proof (Dec 14, 2026, rerun after the 3/4 yen bundles):** run against the old casino art (commit 1671af86, a temporary worktree plus an override file declaring its perched brick and uneven bricks) the checks FAIL 15 times: every green brick, the perched brick overlapping the table bricks, the uneven table rows, the flat brown count table (92% flat cells), the flat teller counter, and flat tape cases, steel cart, waste bin and little counter. Run against the fixed art they pass (0 FAIL, 58 PASS, hero close-ups reviewed unlabeled).

- [auto] **Standing NPCs never stand on furniture (Erik t2511u).** collision.py, item npc_feet_not_on_prop: the feet of a standing NPC must not fall inside a desk, counter, table or stool box (top surface included). Seated NPCs with a sitSheet are exempt.

## 21. Furniture is solid (Erik, Dec 14, 2026) (B, S*)

Furniture and props with a floor footprint are never walkable. Ryo once stood inside the casino count table. Every such prop gets a collision block (the room's `block` list) at its base or feet line, and the front edge stays reachable so he can walk up to it and use it. Declared in `buildings.json` props: `foot` (the base box, default the prop box), `walkable: true` (rugs, mats: the only exemption), `wall: true` (mounted above the floor), `sits_on` (rests on a solid prop). Checked by `tools/building_check/collision.py` (also inside `building_check.py`; standalone `--building ID` or `--all`):

1. **footprint_solid.** A 3x3 grid of points inside each footprint is asked of the game's own collision grid (the one walking uses). Any point the player could stand on FAILS.
2. **walk_blocked.** A real walk probe: Ryo is put in front of the footprint, a real touch tap lands inside it, and he must not end up inside. A prop with no reachable edge is a WARN.
3. **no_spawn_inside.** Interaction stand points, landings, enemies and posted guards must not sit in a solid cell or inside a footprint.

A painted prop with no block is the usual miss (the first run caught the lockers' lower half, the cash cart's wheels and the camera-room chair). A block bigger than the art is the other miss: blocks cover the base, not wall art above it.

---

## 22. Enemy density (Erik, Dec 14, 2026, t2452u) (B)
- [auto] A base's enemy count scales with its **walkable** floor area (where Ryo can actually stand, safe rooms included, walls and solid furniture excluded). The baseline is the Ch1 Library: 18 foes over about 8.5M walkable square px = **about 2.1 foes per 1M walkable px**. Target = walkable area (in millions) x 2.1, rounded. Under 80% of the baseline (below about 1.69 per 1M) FAILs. The checker counts the live crew from the game data (patrols, posts, crew), not what is on camera. *(density.py; building_check `enemies/density_vs_walkable_area`)*
- [manual] More enemies means mixed crews (new sub-types of the owner's faction are welcome, #20b), hand-placed spots clear of doors and landings, grounded feet, nobody inside furniture, the safe room left empty.
- Masa's depot: 10.75M walkable px, so 23 (Riders, Rider Loaders, Rider Mechanics; Break room safe).

## 23. Added props are not oversized (Erik, Dec 16, 2026, t2601u) (B, S*)
- [auto] A prop we **add** to an existing scene (a new image file, a permanent `.ofp` room prop, a new declared prop, or anything a bond-moment layer builds at runtime) must be scaled to the room: on screen at 390x844 no more than the per-kind cap x Ryo's standing height in that room (lamp 0.45, bin 0.65, crate 0.75, chair 0.75, desk h 1.1 / w 2.8, tall storage 1.6 (Erik, t2608u: the 104x118 M6 bag rack at 2.17x read too big), door 2.3, valve 0.55 (wall valves and gauges; the M2 boiler valve measures 0.44-0.46x)) and no more than 1.3x the median of the same kind of furniture already in that room. Over 1.3x the median, or over the cap with nothing to compare with, FAILs; unknown kinds over 0.55x Ryo WARN with the ratio. Furniture already in the game is exempt (t2519u) and is only the yardstick. Checked by `added_props.py` (thresholds and the exemption list, each with a written reason, in added_props.json); moments via `added_props.py --moments all`.

## What the two modes run

| Section | base | shop | shop with a fight |
|---|---|---|---|
| 1 Layout and doors | all | enter/exit, landing, fade, sound, reachability | same as shop |
| 2 Walkable ground | yes | yes | yes |
| 3 Map / rest / shortcut | yes | skipped | skipped |
| 4 Enemies | yes | skipped | **on** |
| 5 Progress and saves | all | save/reload, old save | + beaten enemies persist |
| 6 Signposting, 8 After boss | yes (manual) | skipped | skipped |
| 7 Losing and leaving | yes | front door | **+ win/loss return** |
| 9 Sound | yes | ambient, door, footsteps | same as shop |
| 10 People, 11 Gōda standard | yes | yes (lower minimum for one-room shops) | yes |
| 12 Battle stage | yes | skipped | **on** |
| 13 Shops and minigames | if it sells | yes | yes |
| 19 Building stakes | yes | n/a (no fight, no boss) | **on** |
| 21 Furniture is solid | yes | yes | yes |
| 22 Enemy density | yes | skipped | skipped |
| 23 Added props not oversized | yes | yes | yes |
| 20 Prop readability | yes (props declared in buildings.json) | yes if props are declared | yes if props are declared |
| 15-18 | yes | yes | yes |

---

## Lessons (dated rules from Erik's catches; add one every time)
- Dec 15, 2026 (GGD-388 E): a held-state NPC was placed but drew nothing (visibility hidden), and three new townsfolk had been added to a room with no residents. Now npc_visible FAILs an NPC that does not draw, and held states reuse residents only.

Format: date · building · what Erik caught · the rule · checker coverage.

- **Dec 4, 2026 · Gōda's bathhouse revamp.** Erik caught an empty-feeling first build: text-label "Look" pills, objects that did nothing, static staff. **Rule:** 2 to 4 interactables per room, each with a sparkle (no labels or borders), its own line and a visible reaction. Lively staff. Hand-painted full-pose art. Polish pass. **Checker:** `goda/*` checks (count, sparkle, labels/borders, line, reaction signal). Staff liveliness and art stay manual.
- **Dec 13, 2026 · Masa's depot revamp.** Erik caught Ryo landing on the door he'd just used, Aoi spawning in doorways, hard cuts with no fade or door sound, walking through walls, no in-base Map, no rest spot, the wrong crew in rooms, and fights loading a different enemy from the one bumped. **Rule:** sections 1 to 4 of this standard. **Checker:** `layout/*`, `ground/*`, `map/*`, `enemies/only_owner_crew`, `enemies/fight_loads_bumped_enemy`.
- **Dec 13, 2026 · Ch2 citizens (applies inside buildings too).** Erik caught undersized NPCs, legless seated sprites and citizens showing the wrong boss's corruption. **Rule:** nobody smaller than Sota; seated people have legs on the seat unless a real counter is drawn in front; corruption follows the controller. **Checker:** `people/nobody_smaller_than_sota`; corruption is listed for review.
- **Dec 14, 2026 · Building standard.** Erik asked for battle stages made for each building with planted feet, food/drink prep minigames that aren't reskins, and full fight checks for any shop where a fight can happen. **Rule:** sections 12 to 14. **Checker:** `stage/*`, `shop/*`, `shop/fight_detection`.
- **Dec 14, 2026 · Ch2 citizens (street rules).** Erik set the citizen layout: 2 to 3 fixed outdoor residents per street block, standing against building walls, at least 160 px apart, never covering doors, alley entrances, lanterns or exit spawns. Each named person lives in exactly one place (a street resident never also appears inside a shop). Each shop has its own fixed regulars. **Rule:** the same applies to the people you place inside a building: no duplicates, fixed regulars, not on doors. **Checker:** suite checks #12 and #16 cover the street; `building_check` covers doors and spacing inside buildings. Duplicate-person-across-places stays a suite check.
- **Dec 14, 2026 · Doors and sparkles (Erik).** Erik asked that an interactable sparkle be very light and subtle, that a quest-interaction target get a stronger medium-heavy sparkle, and that **doors never get a sparkle, marker or talk bubble** (he found stairwell-door sparkles in Masa's rooftop rooms and a stray "•••" bubble over the Club Kitsune street door). Door guards stay inside the door: the guard reacts when you try to go in, not when you walk up. **Rule:** no sparkle, chip, quest mark or talk bubble on any door (street entrances, inner doors, stairwells); ordinary sparkles use the light kind, only an active quest objective's target uses the `quest` kind (`FFF_GLINT.quest(key, true)`, a quest-marked tag, or the tracked objective's own spot in that room). **Checker:** `doors/no_marker_on_doors` (every room plus the street entrance; `town_marker_ids` in buildings.json for door-guard tags such as the Club Kitsune bouncer).
- **Dec 14, 2026 · Club Kitsune street door (Erik, 1:32 PM).** Erik caught a badly built street door: a glowing "CLUB KITSUNE / ENTER" panel with a light beam floating over the facade, and a sidewalk tree standing dead centre in front of it. **Rule:** a building door is a regular door set into the building's facade (a sign on the facade above it is fine); no glowing ENTER panel, light beam, label, chip or near-outline on the door; nothing stands in front of a door: no tree, lamp or prop in its approach (door width +12 px each side, from the door top to 120 px in front of the wall). Move the prop, never the door. Inside buildings, door tap targets carry no text label either (they stay tappable through the hit box). A companion never lands past a wall after a save/reload (Aoi by the club exit). **Checker:** building_check `doors/no_marker_on_doors` (now also covers the street door tag; a person's Talk tag next to a door is not a door marker) + new `doors/no_prop_blocking_door` (FAIL for the building's own street door, set `town_door_rect` in buildings.json; other blocked town doors listed as WARN `other_town_doors_blocked_by_props`); suite check #13b `geo:*:no_prop_in_front_of_door` in reorg_verify/verify_4streets.py (same geometry, every town door).
- **Dec 14, 2026 · Building stakes (Erik).** Erik caught that buildings had no consequence for failing inside: in Masa's depot, getting caught or fumbling the Night Runs chase only started a fight or a retry, and nothing carried into the boss fight. Only Ch1's buildings (the Library hush system and its copies) did that. **Rule:** section 19: every building or base has a two-way stakes system (failing costs something real, doing well earns something), visible live and recapped before the boss, capped and recoverable, never applied off-screen, and themed to that boss rather than always boss HP. **Quality bar (Erik, t2440u): Library level or better.** The Library hush system is the minimum for depth and fun: real choices, live consequences and a payoff in the boss fight. Masa's depot gets the crate version ("Shipments", worked example in section 19). **Checker:** `stakes/*` (`tools/building_check/stakes.py`; `building_check.py --stakes-only` for every building, and part of every full run): declared, two_way, capped, visible_live_and_recap, library_bar, hooks_exist_in_game, theme_not_always_boss_hp; off-screen, still-winnable-at-cap and depth/fun stay manual.
- **Dec 14, 2026 · Stakes on every path, clean win not stealth (Erik, t2445u + t2447u).** Erik caught that the stakes designs leaned on "taken from behind" and on the Alley Cat (a bond-only opener), so a player on a non-stealth route (Jin's House of Cards card style) could never earn or cool anything. **Rule:** section 19 items 7 to 9: no trigger depends on a bond path; every earn or cool trigger can be met by a path-neutral clean win (no knockdown, or within N rounds; a back strike is one way to count, never the only one); each base has one themed path-free cool-off. Masa's depot "The Lift" is the first built to it. **Checker:** `stakes/every_bond_path`, `stakes/clean_win_not_stealth`, `stakes/themed_path_free_cooler` (`building_check.py --stakes-only`).
- **Dec 14, 2026 · Props must read as the real object (Erik).** Erik caught the casino's cash bricks: flat green boxes that read as US dollars in a Japanese game, uneven rows on the counting table, and a brick perched on the counting machine. Rule: props read as the real object (draw from reference photos where needed: yen bundles have a paper band, note edges and a cream top note with a yen mark); stacked props sit squared and even; no prop perches on another unless it is built to sit there (`sits_on`). Checked by section 20 (props.py).
- **Dec 14, 2026 · Furniture is solid (Erik).** Erik caught Ryo standing inside the casino count table. Rule: every prop with a floor footprint is solid at its base (collision block, front edge reachable), unless it is declared walkable (rugs, mats). Checked by section 21 (collision.py): footprints probed with the game's collision grid and a real walk, plus no NPC, enemy or spawn inside a footprint. Fix is made per base in the standard-fixes step; the casino back rooms were fixed first.
- **Dec 14, 2026 · Enemy density (Erik, t2452u).** Erik caught that bases felt empty next to the Library: Masa's depot had about 8 live Riders over 10.75M walkable px. **Rule:** enemy counts scale with walkable floor area, Library baseline about 2.1 foes per 1M walkable px (18 / 8.5M); under 80% fails. The depot now has 23 in mixed Rider / Loader / Mechanic crews. **Checker:** section 22, `tools/building_check/density.py` (also run inside building_check for every base).
- **Dec 14, 2026 · Ryo inside the Dispatch loft desk (review catch on ggd384_depot_3, section 21).** A review still showed Ryo standing inside the loft's dispatch desk. The desk footprint was declared and solid; the still harness had put him there. **Rule:** where Ryo and Aoi actually stand after entering a room counts as a spawn: no_spawn_inside checks them against solid cells and every declared footprint (self-test: Ryo put inside the desk fails). Review stills place Ryo only on open floor (okAt) and show furniture with a walk-into still. Walk probes and prop crops run only in the room they report on (room guard), with patrols held still, and prop crops show the world layer only (no HUD, toast or Ryo), so a crop or walk result is always about the real prop. **Checker:** collision.py (no_spawn_inside player points, room_guard), props.py (world-layer crop).
- **Dec 15, 2026 · Card room (GGD-388 D5).** Erik caught a holder possessive in review ("Nails's"). **Rule:** section 17b, a name ending in s takes a bare apostrophe. **Checker:** `lines/holder_possessive_spelling` (found and fixed two citizen tips, "Nails’s Punks" to "Nails’ Punks").
- **Dec 16, 2026 · Added props are scaled to the room (Erik, t2601u).** The M4 burn bin and desk lamp were built as bond-moment props at 46x77 and 40x56 px, 1.4x and 1.0x Ryo's height. **Rule:** a prop we add to an existing scene is judged against Ryo and the room's own same-kind furniture; existing furniture stays exempt. **Checker:** section 23, `added_props.py`.


## Mandatory Building Rules (Ernest Dec 17, 2026 — t4557u-t4566u, enforced by tools/building_check/building_check.py)
1. **Locked doors must never softlock (locked_door_no_softlock):** Every locked door (Ch1 and Ch2) MUST set W.doorHold = sp.id before opening its locked-door dialogue so tapping OK never re-triggers the door on the next frame.
2. **Bright, readable, persistent interactable stars (visible_interactable_stars):** Every usable interactable and objective prop inside a building must display a clearly visible star/sparkle (never invisible 3.5 px specks, and never permanently hidden via glintSeen() before its objective is completed).
3. **Ch2+ Safe rooms must match the full Safe Room standard (safe_room_standard):** Every Ch2+ safe room must show a green SAFE ROOM plaque (.lplaq, inside and over incoming doors), the warm .wsafe floor glow, switch music to safe_room.mp3 while pausing any raid timer or alarm audio, provide seating/rest to heal, BOTH a food/snack vending machine AND a soda vending machine, a Ryo & Aoi Bond Moment / Bond XP spot, and NO first-aid cabinet (first-aid cabinets are Ch1 only).

4. **Chapter 1 first-aid boxes stay (Ernest, Dec 30, 2026):** Chapter 1 first-aid boxes and kits, including wall boxes painted into wkitbg backgrounds and the safe-room cabinets, are an exception to the building rule against interactable boxes and must stay in the game. Door or room repaints must preserve them. Checked by tools/firstaid_check/firstaid_boxes_check.py in the release gate.
