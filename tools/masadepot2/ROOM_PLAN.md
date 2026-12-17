# Subway Freight Depot rebuild (Masa's base, Ch2): room plan

Branch masa-base off origin/main 3496a8fe (v6.7.0). Spec, the single source for the plan image and the room tables, is in tools/masadepot2/spec.py. Plan image: layout.png.
Scope: the building only. Masa's story, quest, lines and flags stay exactly as they are. No Chapter 3. No new fox-themed content and no old-title text. (Built note: the yard truck keeps its existing art and its existing look line unchanged, because its line names the company; changing only the paint would contradict the line. Flagged as existing content, nothing fox-themed was added.)

## 1. Size: before, after, and the library

| | Rooms | Room canvas | Walkable floor | Regular enemies |
|---|---|---|---|---|
| Current depot | 13, all 1600x1125 (the x1.25 upscale) | 23.4M px | ~10.75M px (handoff) | 23 |
| Ch1 Library (gold standard) | 13, from 777x1036 to 1536x864 | 12.7M px | (rooms average ~1.0M px) | 1-3 a room |
| **New depot** | **8** | **9.0M px (38% of now)** | **~4.7M px (44% of now)** | **8 (4 pairs)** |

So the depot is about half its current walkable size. Each room is library-sized (0.69M-1.35M px). The boss room keeps its 1600x1125 canvas so Masa's fight, the fates, the pry walk and the lift crates stay where the story code puts them. Its walkable floor narrows to 1200x717.

## 2. Rooms (Map plan: the yard at the bottom, like the Library foyer)

As built (map grid: column, row; the yard at the bottom):

                                   [Lift shutter (boss)] ═fire door (barred until opened from inside)═╗
                                            ║ N steel double door (Clock Out 4/4)                     ║
         [Cold store] ─padlock─┐  [Dispatch office] ─E lift-key door─ [Lift anteroom]                ║
                               │        ║ N chain door                    (freight lift No.2 ↕ bay)   ║
    [Time clock] ─E door─ [Loading bay] ─E door─ [Bike bay]                                           ║
       (SAFE)      ║ N door     ║ N shutter wicket                                                    ║
                  [Yard gate] ══════════════════════════════════════════════════════════ E fire door ╝
                        ║ S yard gate (chain-link, padlock until Riders' Ground)
                    town street (lk_depot)

Grid (FFF_DEP356.PL): dshut 3,0 · dcold 1,1 · dloft 2,1 · dant 3,1 · dclock 0,2 · dbay 1,2 · dbike 2,2 · dyard 1,3.

| Room (key) | Size | Purpose | Props (all solid, scaled to Ryo) | Interactables (sparkle, no labels) | Beat it hosts |
|---|---|---|---|---|---|
| Yard gate 門 (dyard) | 1344x1008 | Arrival yard, open sky, rain | freight truck (existing art), Masa's yard desk, burn barrel, plank bench, cones, drums | truck, Masa's desk, burn barrel (3) + bench rest after the seal | Masa's first meeting (s2_talk_masa, VO.yard). Kenta handed to Flip's Punks (kenOut). After the seal: bench rest. Lift dock room |
| Time clock 打刻 (dclock) | 1088x816 | **Safe room** (no patrols): rest on the futon, barley tea, the clerk's window | Waist-high window counter (Endō behind it), drinks cooler, vending machine (100 high), kettle table, futon | window (Endō, Clock Out 1, lore 3, Depot Counter after the seal), cooler, vending, kettle (4) + Rest on the futon | Clock Out step 1 (Endō). After the seal: Endō's Depot Counter shop (clerkTalk). DHELD entrance room |
| Loading bay 荷役 (dbay) | 1344x1008 | The main floor: crate stacks, forklift, freight lift No.2 | Crate stack (tally), pallet, cartons, forklift, pallet jack, freight lift No.2 on the north wall | crates tally, forklift, jack, freight-lift gate (dp_lift) (4) | The bay crew carries the cold-store and loft keys. Lift dock room |
| Cold store 冷凍 (dcold) | 960x720 | Walk-in freezer behind a padlocked door | Frost shelving rack, tuna on ice, hanging tuna rail | rack, ice, Kenta (talk) | Clock Out 2 (free Kenta) |
| Bike bay 駐輪 (dbike) | 1216x912 | Masa's Riders' bikes and the parts cage | Two bikes, tyre stack, workbench, parts cage | bike (lore 1), parts cage (lore 2: the hard hat), workbench, yard-lamp breaker on the back wall (LIFT cool) (4) | Hiro zip-tied to the cage (GGD-356 rescue gives the lift key). LIFT breaker. Lift dock room |
| Dispatch office 配車 (dloft) | 1216x912 | Loft, manifest office and tunnel spur in one office | Radio desk, ledger desk, filing cabinet, tunnel hatch on rails, power cabinet (配電盤) on the west wall, rail window | radio (Clock Out 3), ledger (lore 4, lift key), filing, tunnel hatch rails, power cabinet (dp_power) (5) | Clock Out 3 (cancel the 6:05) |
| Lift anteroom 昇降機前 (dant) | 960x720 | The last room before Masa | Lift chain on wall hooks, hooks pallet, a grey steel crate, freight lift No.2 gate | hooks (Clock Out 4: Flip's rag), gray crate, freight-lift gate (3) | Clock Out 4. Aoi's Lift recap before the fight. The shutter door opens at Clock Out 4/4 |
| Lift shutter シャッター (dshut) | 1600x1125 (floor 1200x717) | Boss room | Freight lift + solid corrugated shutter, freight lever, 3 gray crates (bond props, permanent), side machinery | lever, crates, shutter (3) | Shutter boss fight, mid-fight bond moment, fates, medallion pry, all unchanged. Barred fire door back to the yard (shortcut) |

## 3. Doors (every one a visible, walk-through door with a fade + door sound)

Lessons from the Ch1 doors (FEEDBACK_LOG, BUILDING_STANDARD section 1 and GGD-385, the Library code) and how each depot door meets them:
1. **No outlined or bordered entrance zones. The door itself is the object.** Every door is painted in the room art (frame, leaf, kick plate, handle), and the leaf is a DOM prop that swings open (the Gouki side-door kit). No glowing rect, no border, no doormat zone, and no FFF_GLINT on any door (doors/no_marker_on_doors).
2. **No "Enter" sign or label pill.** Door spots carry no 'lab' text and no tag chip. The old painted kanji door plates are gone.
3. **Proximity.** Same as the Ch1 Library: a door works only when Ryo stands on its threshold. The generic intDoorsFrame/doorLip walk-in fires only when Ryo is inside the door's rect; the A/E button reaches 78 px (interact(): rectDist < 78). The threshold rects are tight (about 100x44 px at the foot of the door), never a strip across the wall.
4. Fade + door sound on every transition (intFade, AU 'door'), landing side by side clear of the door (S2P5 landAt / settleParty), and you come back out through the door you went in (every door lists its partner).

| Door | From → to | Look (open) | Locked look + what you see/hear when tried | Opens when |
|---|---|---|---|---|
| Yard gate (town front door) | street → dyard | Chain-link double gate under a 貨物デポ beam; leaves swing open | Chain + padlock across the leaves; tried: the padlock **pops out** and swings, clank, then the existing locked line | Unchanged gating, now visible: Nails run = FFF_S2P5.p5Enter() (Nails arc + Off Schedule cq2_s2_gar + Riders' Ground: quest cq2_tk_dep done or its step 5 "The yard door is Masa's" via FFF_C2QUAD.depotOpen); other routes = c2LmOpen('depot'). This is when "Masa's Medallion" (cq2_s2_depot) opens |
| Time clock door | dyard N ↔ dclock S | Personnel door with wired window | - | always |
| Shutter wicket | dyard N ↔ dbay S | Walk door in the big roll shutter (shutter itself solid) | - | always |
| Clock ↔ bay | dclock E ↔ dbay W | Side door (Gouki kit leaf) | - | always |
| Cold store door | dbay N ↔ dcold S | Insulated freezer door, frost on the frame | Padlock on the hasp pops forward + clank; existing NSHIFT line (s2_d_cold) | Cold-store key (bay crew), as now |
| Bay ↔ bike bay | dbay E ↔ dbike W | Side door | - | always |
| Loft door | dbike N ↔ dloft S | Personnel door | Chain through the handle rattles; existing line (s2_d_loft) | Loft key (bay crew), as now |
| Lift gate door | dloft E ↔ dant W | Heavy steel double door | Key box blinks red; existing line (s2_d_ant) | Lift key (Hiro or the logbook), as now |
| Shutter door | dant N ↔ dshut S | Heavy steel double door + drop-bar | Drop-bar bangs in its brackets; existing line (s2_d_shut) | Clock Out 4/4 (rag tied), as now |
| Fire door (shortcut) | dshut E ↔ dyard E | Fire door with 非常口 sign, bar across (gkside kit) | From the yard: bar bangs, Ryo: "Barred from the other side." | Ryo slides the bar from the shutter room (gkBarSlide: bar slides, falls, leaf swings). Stays open |
| Freight lift No.2 | dbay N ↔ dant N | Lift cage gate | No power: "Nothing." (existing) | dp_power breaker in the Dispatch office (existing GGD-356 event) |

## 4. Enemies (Masa's crew only; every one ambushable, Alley Cat included)

8 regular enemies in 4 pairs (was 23). Each pair is one group, so a back ambush or Alley Cat weakens the pair instead of one-shotting a lone man. That's the GGD-388 fix "a level-5 Alley Cat must not one-shot depot grunts". Level 6 (GAME_BALANCE row "level 6 in the depot"), HP from FFF_HPC.T pair rows (Lv5 pair 16 at the base, scaled by level), skill 0.8. Each man uses the generic dgF patrol AI: vision cone, "?" then "!", chase, search, group pull, ambush from cover. They show in Masa's orange look on the map and in the close-up (FFF_LOOK / FFF_GANG_FORCE).

| Room | Men | Types | Notes |
|---|---|---|---|
| Yard | 2 | Rider (Dock Hand look), Rider Loader | Patrol the open middle, clear of the gate door and Masa's spot |
| Loading bay | 2 | Rider Loader, Rider Mechanic | Carry the cold-store and loft keys (crate-stack and bay men) |
| Bike bay | 2 | Rider Mechanic, Rider | Guard Hiro at the cage |
| Dispatch office | 2 | Rider, Rider Loader | Between the desks |
| Time clock, Cold store, Lift anteroom | 0 | - | Safe room, Kenta's room, the boss anteroom |
| Lift shutter | boss | mb2_depot + 2 c2_boso | Exactly the existing ctx (s2_sh keys, bondMid c2_masa_after) |

**Why ambush failed before:** ambCtxOk() (ambush, back strike and Alley Cat via acTapUp → opnSnkCtx) refuses inside any room where inSafe() is true. inSafe() returns true for every Chapter 2 room that isn't the town or a landmark (c2lm), and the depot rooms are c2 rooms. The GGD-356 patrol block tried to cover this by setting c2lm only while dgFrame ran, or when ambCtxOk was called with a forced foe. The ambush button, tap ambush and Alley Cat call ambCtxOk() with no foe, between frames, so they always saw a "safe" room. Bases built later (WST, MS, GS) override inSafe() for their own rooms. The depot never got that override. Fix (built, masa2 block): the depot overrides inSafe() the same way. Every depot room counts as a crew room except the Time clock safe room (DEP356 SAFE). The old c2lm toggle is left in place (harmless now). Verified live: in the loading bay inSafe() false, ambCtxOk() true, a back ambush on the Rider Loader fires; in the Time clock room inSafe() true and no patrols.

**Loader build:** builds.json says Adult (measured body width 37.6 px, against Masa's 51.7 px Heavy and 32.6-35.3 px for the other Adults). The FFF_BODY takedown table says Heavy. Proposal: **Adult** everywhere (FFF_BODY entry becomes a bare fill 0.863), so the Alley Cat and Cheap Shot tuning matches the locked build tag.

## 5. Story beats → rooms (all lines and flags unchanged)

- Gate: p5Enter / c2Enter('depot') / lk_depot → enterYard (now through the visible yard gate door).
- Beat 1, yard meeting: dyard, s2_talk_masa, VO.yard, then VO.emptyYard.
- Clock Out (NSHIFT, the Nails-route steps that open the shutter): 1 Endō in dclock; 2 Kenta in dcold (cold-store key) walked to the yard; 3 the 6:05 on the radio in dloft (loft key); 4 Flip's rag on the lift chain in dant (lift key). The journal rows and the pin re-point to the new rooms. Lore 1-5: dbike bike, dbike cage (hard hat), dclock window, dloft logbook, dloft rail window. The lore ids stay, so the same lines play.
- GGD-356 events: Hiro's rescue in dbike (lift key). The power cabinet in dloft runs freight lift No.2 between dbay and dant. Rest on the futon in dclock (was the Break room).
- Beat 2-5, shutter intro, boss fight, bond moment, fates, medallion pry: dshut. Same coordinates, same ctx, same flags.
- Beat 6, after the seal: Endō at the dclock window (Depot Counter). DHELD: only the yard and time clock stay open, and deeper doors are crew only. The holder look and the east-block flip are unchanged.
- LIFT stakes: dock rooms become dyard, dbay and dbike. The yard-lamp breaker moves to the bike bay back wall. Aoi's recap plays in dant before the shutter fight.
- DSP dark-spirit memory, calm crew lines and Bunta outside: unchanged.

## 6. Code reused (no one-off door code)

- **Doors:** the Ch1 interior door runtime is reused as is: TRANS door spots, intDoorsFrame walk-in (doorLip), interact() at 78 px, intFade + AU 'door', S2P5 landAt / settleParty. The door art is one shared module, FFF_BDOOR (new, in game code, any building can use it). It generalises Gouki's gkside prop (frame + leaf that swings + the bar or lock that slides out) into N, S, E and W doors with lock kinds (padlock, chain, keybox, bar). A locked try plays the lock pop (shake + clank). An unlock plays gkBarSlide's slide → clank → swing. The yard and shutter-room fire door uses the gkside look and bar exactly.
- **FFF_BKIT:** the release strip (7f074db7) removed FFF_BKIT from main, so it is test tooling only. The masa_depot entry (8 rooms, fresh / before_boss / after_boss, routes) lives in tools/masadepot2/bkit_test.js, and the test harness injects it with ?bkit=1. It never ships. The building itself is data (spec.py → generated room tables), which is the BKIT BUILDING shape.
- **Art:** the MDEP code-painted kit (FFF_MDEP_ART: concrete, corrugated, crates, forklift, bikes, desks) is extended for per-room sizes and new door frames. It is painted once per room entry, with no loop.
- **Patrols, keys, Clock Out, LIFT, DHELD, DSP:** the existing blocks, re-pointed at the 8 room keys.

## 7. Open questions for Ernest

1. Is 8 rooms OK? The cold store and lift anteroom are kept as small rooms because Clock Out (Kenta and the rag) lives in them.
2. Loader build: Adult (proposed) or Heavy?
3. The shortcut fire door from Masa's room back to the yard: keep it?

## 8. As built (masa-base)

- Room sizes (w x h, wall foot): dyard 1344x1008, dclock 1088x816, dbay 1344x1008, dcold 960x720, dbike 1216x912, dloft 1216x912, dant 960x720, dshut 1600x1125 (kept). 18 interior door links + the street gate.
- Door threshold rects: N doors [x±half, wall-150 .. wall+30], S doors [x±half, h-64 .. h], E/W doors a 26 px sill strip; widths 100 (door), 92 (wicket), 112 (cold), 150 (steel double, gate), 100 (fire). Walk-in fires only inside the rect (Library doorLip); the A/E button reaches 78 px.
- Locks: cold store = padlock (key_cold), loft = chain (key_loft), lift anteroom = key box (key_lift), shutter = drop bar (Clock Out 4/4), yard fire door = bar until opened from the shutter room (new flag dp.fire). A lock shows until the door's first opening (new flag dp.dopen).
- Lines that named rooms that no longer exist now point at the rebuilt rooms (place words only, per review): Hiro's breaker "in the Tunnel spur" → "in the Dispatch office"; the Clock Out hints "a crate-stack man" → "a man by the bay crates", "the manifest office" → "the Dispatch office", "the first corridor off the yard" → "the first room off the yard"; Aoi/Ryo/Endō cold-store key lines "crate stacks / crate-stack men" → "by the bay crates"; the key toast "off the man by the bay crates"; the after-seal "break room" kettle lines and the Codex safe-room tip and rice-ball blurb → the time clock room.
- Patrol homes (DEP356 LAYOUT, each man roams 150 px): dyard R 560,600 · L 1020,520; dbay L 620,380 · M 880,560; dbike M 600,540 · R 440,800; dloft R 900,480 · L 300,720. tools/masadepot2/patrolprobe.py walks through every door into a patrol room and stands still 8.5 s: nobody alerts, fights or comes within 150 px (closest 154 px, from the Time clock door into the yard).
- Side-wall doors: painted framed door on the room canvas (steel frame, panel with inset, window or push bar, handle, kick plate, sill) under the live FFF_BDOOR leaf, which is skewed into the wall plane with a steel frame ring; the key box and drop bar sit on the room side.
- Lines/crew dropped: off-duty flavour men and their barks in the removed rooms (tunnel spur, parts cage, break room, manifest office). One new line: Ryo, "Barred from the other side."
