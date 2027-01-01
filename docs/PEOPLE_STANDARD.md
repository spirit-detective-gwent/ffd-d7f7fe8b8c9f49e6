# People Standard: The Blade and the Flame

The single reference for every person added to or changed in the game, from Chapter 2 on: citizens, shop staff and regulars, enemies, sub-bosses, bosses, Kitsune BOY players, Shōnen Showdown rivals, story characters and companions. Erik asked for it on Dec 14, 2026, next to the Building Standard.

**Run the checker before showing Erik anything.** Run `tools/people_check` on every new or changed person before showing him, and again in the final audit before publishing. Send him the review sheets with the screenshots. See `tools/people_check/README.md`.

Tags:
- **[auto]**: `tools/people_check` verifies it and reports FAIL / WARN.
- **[manual]**: needs eyes. The report lists it under "Manual items" and the review sheets give you what you need to judge it.

This document is written in general terms so later chapters reuse it. A **faction** is whoever an enemy serves (a boss's crew, a gang, a cult, a monster type). A **controller** is whatever controls a person's area right now (a boss, a faction, a curse), or nobody once the area is freed. Chapter-specific facts live only in the Chapter sections at the end.

---

## Process

1. **Registry entry and portrait first.** Before drawing a sprite, write the person's registry entry (see Core 8) and make the portrait. The sprite is drawn from the portrait.
2. **Build on the standard**: sprite, placement, lines, corruption versions, art for their role.
3. **Run `tools/people_check`** (report-only). Fix every FAIL. Explain every WARN in the message to Erik.
4. **Review sheet.** Include the portrait | sprite | battle close-up sheet (and the boss eyes + portrait sheet) with whatever you show Erik. Look at them yourself first.
5. When Erik catches a problem, add a dated rule to the Lessons log and, where possible, a check to the checker.

---

## Core: applies to everyone

### 1. Permanent, named, placed
- **[auto]** Every person has a name, a home (a street or a building), a job or role, and a fixed spot. Permanent by default: no random or temporary spawning. *Checks P1 (no registry entry), P3 (random spawn code).*
- The only exceptions are enemies, and the enemy a resident's first talk calls in.
- **[auto]** Each named person lives in exactly one place. A street resident is never also inside a shop, and nobody is drawn twice on a map. A scripted story move must remove the first copy. *Checks P2, P4.*

### 2. Portrait first, sprite second
- **[manual]** The sprite matches the portrait in hair, outfit, build and age. Full body, correct from every facing direction.
- **[auto]** Never smaller than Sota, the smallest character (painted height, measured with the alpha method of regression check #19). Seated people are measured by sprite scale. *Check S1.*
- **[manual]** Seated people are drawn with legs on the seat. A clipped or legless body is accepted only when a real counter, table or other object is drawn in front of it (regression check #17 covers clipping).
- **[manual]** Hand-drawn or painted quality only: never crude canvas primitives (ovals, trapezoids, disconnected hands) or CSS scale/rotate squashes. No fox or "Fox Fire" branding on new art.

### 3. Placement
- **[auto]** Outdoors: against a building wall facing the street, never covering a door, alley entrance, lantern or exit spawn. *Checks O4, O5.*
- **[auto]** Every street block has **2 to 3** fixed outdoor residents. 0 or 1 fails, and more than 3 fails. *Checks O1, O2.*
- **[auto]** Outdoor residents stand at least **160 px** apart. *Check O3.*
- Indoors: at their station (behind the counter, at their table). **[manual]**

### 4. Shops have their own regulars
- **[auto]** Each shop has its own fixed regulars besides the keeper, and they are the same people on every visit. They are not borrowed from the street (see Core 1). *Checks R1, R2.*
- **[manual]** Regulars have their own lines and habits written for that shop.

### 5. Talk
- **[auto]** The talk bubble is centred just above the head (painted head top, not the sprite box). *Check B1.*
- **[manual]** A first line and a repeat line, and lines that react to story state (takeover, after the boss, freed).

### 6. Alive
- **[manual]** An idle animation and one small habit (sweeping, checking a phone).

### 7. Corruption: whatever controls the area controls the person
- If a person can be controlled, their look (glow), lines, portrait and the faction they call in all follow whoever currently controls their area. A person freed shows the plain look and the plain portrait. **[auto]** *Checks C1, C3, C5.*
- **[auto]** The lines name only the current controller, never another one. *Check C3.*
- **[auto]** A takeover never adds, removes or swaps people. *Check C4.*
- **[manual]** The possessed portrait looks controlled: blank or strained face, empty glowing eyes, a darker cast, never smiling. The neutral portrait may smile.
- **[auto, WARN]** A possessed portrait whose glowing eyes still show an iris (a small lit dot or ring inside a white eye) instead of an empty glow is flagged. The checker finds the two glowing eyes and measures each lit blob against the distance between the eyes: an empty glow fills the eye (width at least 0.19 of that distance), an iris is a smaller dot. The `_possessed_hi` file is read when it exists. A bust Erik accepts as it is goes in `chapters.json` `poss_iris_ok`. A WARN never blocks; redraw or list it. *Check C1 (iris).*
- **[auto]** Exempt people are never turned, and the game's exempt list matches this document's. *Checks C2, C6.*
- **[auto]** Every controllable person has a neutral and a possessed portrait file. *Checks A1, A2.*

### 8. One registry entry per person
Home, sprite, portraits, lines for each state (first, repeat, controlled by each controller, freed) and role, in one place. **[auto]** A person drawn in the world but missing from every registry is flagged (P1).

### 9. Held items are unique to their person
- **[auto]** A hand-held item (a basket, a cup, a tray, a coin, a tool) belongs to ONE person. The only repeat allowed is a boss's possessed look on that boss's own controlled citizens (Gōda's basket of steaming roots on every citizen he controls, Jin's coin-ticking). An item carried by a citizen the wrong boss controls fails. Items painted into a sprite are listed in `tools/people_check/chapters.json` `painted_held` and may not repeat. *Check H2.* Table props (cards at a card table, a Showdown handheld) are not held items; they are listed in `seated_props` and may repeat (GGD-309). **Job items (Erik t2485u):** an enemy type with a declared job carries a held item that shows the job: Rider Loader a freight crate, Rider Mechanic a wrench, Bath Attendant a towel only (no bucket: it would crowd the action; Erik, Dec 15, 2026), Card-Sharp a deck of cards, Toll Lookout its toll item. It is the one exception to the unique-item rule (every man of that type carries it), and it never covers the face or the action. No-job enemies (Ch1 students, plain Riders / Suits / Booth Punks), citizens, staff and bosses get none. Declared in `chapters.json` `enemy_jobs` / `job_items`. *Check J1.*

---

## Role: citizens and shop staff
Core applies as written. Shop staff are the keeper of one building and follow that building's controller indoors.

## Role: enemies
- **[auto]** Belong to one faction, use its look, and appear only where that faction belongs (its ground, its base). *Check E1.*
- **[manual]** The overworld sprite, battle close-up and portrait are the same person, with scared and hurt faces.
- **[auto]** Bumping into one loads exactly that enemy, with feet planted on the place's battle stage (loading checked; feet are manual). *Check E2.*
- **[auto]** Each has its own move, or an "Elite X" move if it has none. *Check E3.*
- **[auto/manual]** Level and rewards come from `docs/GAME_BALANCE.md`. The checker only confirms the doc names them (E4). Matching the numbers is manual.
- **[manual]** Spawn only in intentional groups, never stacked by accident. Patrols stay off doors.
- **[manual]** Defeat lines and boss lines go only to the right character and are never repeated by minions.
- **[auto]** Close-up model art exists for double and triple combo moves: the scared and hurt faces, and the battle figure. *Checks A5, A6.*
- **[auto]** Chapter 2 enemies are grown men, so their fight faces (`world/zhi/f351_<id>_hi.webp`) must not read as boys. The checker finds the face (the largest skin area in the top 30% of the figure), the two eye whites and the irises, and measures them against the figure height H. It fails a face if any of these is over the limit: eye height 0.024 H, iris height 0.013 H, eye width 0.20 of the face width (oversized eyes and a chibi-round head). It warns when the eyes can't be measured (sunglasses, a mask, hair); check those by eye. Gouki's face and the GGD-409 boss faces pass, and the old chibi f351 faces fail. Faces Erik signed off that the measure can't read (Flip's sunglasses, Card-Sharp's irises at 0.0139 H) are listed in `chapters.json` `grown_ok`; Ch1 students and the Ch1 Gym Tower set are in `a9_not_adult`. Never raise a limit to pass a face: redraw it, or ask Erik to add it to `grown_ok`. Runs before the browser starts, also in `--quick` and `--art-only`; `--a9-files <files>` measures single files. *Check A9.*

## Role: sub-bosses and lieutenants
- **[manual]** A briefing scene, their own turf or base, a signature move.
- **[auto]** An eyes close-up for the cut-in, and a high-quality portrait. *Checks A3, A4.*
- **[manual]** The portrait is sharp at 390x844: read `sheets/bosses_NN.png`.
- **[auto]** Every attack that hits the player's fighter plays the hero hurt through `bossHeroHurt()`, never a direct `P2_STAND.start('hurt', ...)` (or `P2A_STAND.start('hurt', ...)`) on the hero, including through aliases or destructuring. Chapter scripts outside the main game scope call `root.FFF_BOSS_HERO_HURT()`. Every sub-boss and boss must be covered by `tools/scene_check/ch1_subboss_fighter_visible_check.py` (register it in `STAGES`, `FIGHT_IDS`, `ATTACKS` and `MECHANICS`), which plays each attack through real player input and fails if the player's fighter disappears. *Check: `tools/scene_check/ch1_subboss_fighter_visible_check.py` (RL-23).*

## Role: bosses
Everything in the sub-boss section, plus **[manual]** an entrance scene, music, the boss door card, and a before/after world state once they are beaten.

## Role: Kitsune BOY players and Showdown rivals
- **[auto]** The challenger box is gold while they have money and gray only after they run out; they start with money. *Check H1.*
- **[manual]** A purse and bet range, win and loss lines, a Records entry, and seated poses where seated.
- They are exempt from corruption.

## Role: story characters and companions
- **[manual]** Lines that react to story beats, and consistent art across every scene.

---

## Chapter 2

**Controllers (bosses):** Nails, Masa, Gōda, Jin. Each controls a ground of streets and the buildings tied to them.

| Boss | Faction | Colour | Called-in enemy |
|---|---|---|---|
| Nails | Punks | #c42830 | c2_punk |
| Gōda | Hustlers | #e8a828 | c2_hustler |
| Jin | Syndicate | #4070dc | c2_suit |
| Masa | Riders | #1f7a72 | c2_boso |

**Exempt from corruption:** Shōnen Showdown players (Mayu, Gen, Kōji, Dash, Hayami, Emi), Genji, the Central Station attendant, Dr. Tsukikage (the herbalist), and Sada as a lieutenant.

**Block rules (Erik, Dec 14, 2026):** 2 to 3 fixed outdoor residents per street block, 160 px apart. The fixed-resident table is `FFF_ROSTER.OUT`; shop regulars come from `FFF_NT`.

**Showdown players** all start with money, so all six show the gold challenger box from a fresh Chapter 2 start. Several only appear after a story step; the checker triggers that step first (`hh_seed` in `chapters.json`).

The rules for this chapter live in `tools/people_check/chapters.json`. A later chapter adds its own section here and its own entry there; the core never changes.

## Sprite frame quality

(Erik, Dec 15, 2026, pt2525u.) Every new or changed sprite frame (board sheets, sit sheets, lie strips, props where they apply) must pass `python3 tools/sprite_check/sprite_check.py <files or dirs> [--ref <original sheet>]` before it is shown or shipped. It compares against the character's original sheet in `world/` (or `--ref`), names the file, row and frame of every FAIL, and writes `tools/sprite_check/out/fail_contact.png` (every FAIL beside its original) and `fail_review.png`. Thresholds live in `tools/sprite_check/sprite_check.json` and are never loosened for everyone; one frame may be exempted there with a reason that is printed every run.

1. **Shrunk copy (C1):** a kneel, crouch or get-up frame must be a new pose, not the standing figure scaled down.
2. **Not fully drawn (C2):** no blank or half-empty frames, no holes in the body, no part sliced off by a hard un-outlined line.
3. **Cut off (C3):** nothing touches the cell edge (props: no fading smoke or glow cropped).
4. **Broken or split (C4):** the figure is one piece, no seam or gap through it.
5. **Discoloured (C5):** colours, saturation and brightness stay within the original sheet.
6. **Fuzzy or blurry (C6):** flat colour and hard edges; no semi-transparent smears inside the figure (Genji's waist).
7. **Stretched limbs (C7):** no limb longer, and no figure taller, than in the original sheets.
8. **Floating held item (C8):** a held item touches the hand or arm (declared items, e.g. Tetsu's book).
9. **Feet jumping (C9):** the foot line of a walk or idle row stays within 3 px.
10. **Outline mismatch (C10):** the dark outline keeps the original's colour and thickness (the game's is about 3 px).
11. **Halos and stray pixels (C11):** no faint fringe and no loose specks.
12. **Copy-paste animation (C12):** frames in a row must differ; no frozen rows.
13. **Body build fit (C13):** an enemy's stand sheet carries a build in `tools/body_builds/builds.json` and fits it (see Body builds below).
14. **Outfit match across facings (C14, FAIL):** (Erik, Dec 16, 2026, t2589u.) Every facing row keeps the character's own outfit from their normal sprite: a long coat stays a long coat from the side and back, it can't shrink to a flap over bare legs. The check compares each row to the same facing of the idle/walk/run sheet: garment colours in the lower body and where the hem ends.
15. **Shape and style match (C15, WARN):** (Erik, Dec 16, 2026, t2589u.) Limbs keep the original's thickness, taper and folds, with no stray lumps or discs. The script has two tripwires. (a) A row drawn with a much heavier outline AND much flatter fills than the original prints WARN "possible tube limbs/flat fill". (b) Tube limbs (Erik, Dec 16, 2026): an upper-body arm that keeps the same width all the way, has no taper toward the wrist, no bend at the elbow and ruler-straight edges, all at once, prints WARN "tube limb: uniform thickness/no taper" with the measured numbers. A WARN never blocks, but it must be looked at by eye at 3x against the same arm on the original (item 16).
16. **By eye, every new or changed person sheet (manual, required with or without a C15 WARN):** put each row beside the same facing of the original (the review sheet does this) and check: limbs are not uniform round tubes with capped ends; limb shading has the original's folds, not a flat gradient; no stray lump on a thin neck (a topknot or foot as a ball on a stick) and no big round disc over the chest, back or face that the original doesn't have.

After changing the tool, run `python3 tools/sprite_check/selftest.py`: it damages a clean sheet once per check and proves each one FAILs (C15 WARNs: both the style tripwire and a stuck-on tube arm).

---

## Vehicle + rider directional facing (Erik t2702u / t2703u, Dec 19, 2026)

- Any scripted vehicle ride whose travel vector is predominantly vertical (|dy| > |dx|) must use a declared rear-view (north / away, dy < 0) or front-view (south / toward, dy > 0) vehicle+rider asset, never a side-view sprite; side-view (world/props/bike_rider.webp) is strictly east/west (|dx| >= |dy|). The rear-view rider is scaled to the standing rider's real size in the scene (t2703u).
- A vehicle+rider sprite is drawn for one facing: side view shows the rider in profile, rear view shows the rider's back, front view shows the rider's face. Never rotate, flip vertically or reuse a side-view sprite for a vertical ride.
- Declared views live in `VEH_VIEWS` in `index.html` (FFF_PROPS): side = `world/props/bike_rider.webp`; rear = `world/props/bike_scout_rear_0..3.webp` (mount_rear, ride_away_1/2/3; 320x300 cells, rear-tyre anchor (160, 288)); front = none yet, so a south/toward ride needs new front-view art first.
- Scale: the mounted rider's helmet, shoulders and torso match the same character standing in the scene. On Minato-sō the rear-view cell is drawn at 0.3 x 1.25 (120x112.5 box) so it matches the standing Depot Dock Hand (`c2_bosoK2_idle`).
- Check: `tools/scene_check/vehicle_facing_check.py (+ --self-test)`.

## Body builds

(Erik, Dec 15, 2026, t2537u-t2542u.) Every enemy body is one of four locked builds, so the overworld ambush and Alley Cat moves work on every enemy, including Chapters 3 to 5:

| Build | Standing height | Body width | Ambushable | Alley Cat tuning |
|---|---|---|---|---|
| Student | 76 px (64 to 82) | 30 px (19 to 33) | yes | Student |
| Adult | 84 px (79 to 91) | 33 px (27 to 40) | yes | Adult |
| Heavy | 88 px (81 to 94) | 45 px (38 to 56) | yes | Heavy |
| Giant | 103 px (97 to 109) | 68 px (61 to 75) | no | none |

Game px, as drawn (sheet px x 86 x k / 272). The exact bands, feet gap and every type's build, head, shoulder and feet points live in `tools/body_builds/builds.json` (README there).

- **People only.** Builds cover enemy bodies. There is still no furniture, prop or character scale rule; scale is judged by eye.
- **New enemies must fit a build.** Tag the type in `builds.json` (types, and game_ids for its game id), list it in `tools/people_check/chapters.json` (faction variants or `enemy_types`), and its stand sheet must pass sprite_check C13: height and body width inside the band, feet 0 to 6.5 px above the sprite anchor, side and back views within 4% of the front. people_check E5 FAILs an enemy type with no build. Nothing is ever resized by a check.
- **Adding a build needs Erik's OK.**
- **One Alley Cat, three tunings.** The Alley Cat is one two-person animation (the FFF_TD3 enemy cut-out puppet) with a Student, an Adult and a Heavy tuning, picked from the enemy's build. Giants, bosses and sub-bosses are not ambushable.

---

## Life-state rule (GG-419, Ernest, Dec 30, 2026)
- **A character who is taken or killed in the story must never render alive after that point.** No spawn, NPC, hallway student, crowd walker, cot body or cameo may show them alive once their story event has happened. Only story-approved remains (for example a sheet-covered body during the event itself) or mentions in dialogue are allowed.
- The death / taken list lives in `docs/STORY_BIBLE.md` ("Death / taken list"). Add every newly taken or killed character there with the story flag that marks the event.
- Ota: drained by Gouki in the Nurse's Office raid (`SAVE.sc.raid` / `SAVE.sc.rdDead === 'ota'`). The old Class 1-A talkable `OTA_NPC` spawned only once `otaLeftBed()` was true, so he stood alive in Class 1-A after the raid. It no longer spawns.
- Sota (Arai-kun): absent from the Chapter 1 School Hallway before and during his Music Room piano scene. His hallway sprite, Talk prompt and bubbles appear only after he walks out of the Music Room (`SAVE.sota.hallOut`, set under the black before the party returns to the Hallway). `SAVE.sota.s2` is saved when that scene starts, while Aoi says her hallway line, and only prevents a replay. Older saves from after the scene keep Sota in the Hallway, where he follows his existing story spots. [auto] `python3 tools/scene_check/sota_hall_presence_check.py`
- [auto] `python3 tools/people_check/life_state_check.py` (in the release gate) fails if `otaNpcSpawn()` can spawn, or if any other code marks a live NPC as Ota.

## Lessons

Newest first. Add a dated rule here every time Erik catches a people problem.

- **Jan 1, 2027: Win-scene bubbles, input lock and synchronized stamp (Erik).** Silent wins show no speech bubbles. Voiced wins show the spoken exchange over each speaker's own head while both heroes stand neutrally. Bubble avoidance is limited to a small local nudge. Keep input locked until the drift-out and win scene end. The grade stamp must not cover the enemy or speech bubbles. Each pose's key frame lands on the grade-stamp impact, with hit-stop, a small shake, the stamp sound and a brief camera push-in.

- **Jan 1, 2027: Keep a fixed gap between Ryo and every defeated enemy (Erik).** The defeated enemy must always lie at least 360 world units ahead of the heroes, on open connected floor. If that spot is blocked, move the enemy sideways or further up the field, never closer to Ryo. Frame the heroes, enemy, shadow and speech bubble together, and hold that camera during the win scene. [auto] python3 tools/check_u1_win_gap.py

- **Jan 1, 2027: Ryo dusts off his hands in the A win pose (Erik).** Ryo faces away from the camera and dusts off his hands with two quick claps over four frames, holding the fourth. Keep his hands and forearms visible at the sides of his torso so the action reads at game scale. This replaces the pointing animation.

- **Jan 1, 2027: Point down toward the defeated enemy.** When Ryo points at an enemy lying ahead of him, keep the forearm and hand at or below shoulder height and aim the index finger forward and down, 30–45° below horizontal. Curl the other fingers and show the thumb. A raised hand with a finger pointing straight up reads as the wrong gesture.

- **Jan 1, 2027: Ryo points forward in the A win pose (Erik).** The defeated enemy lies on the ground ahead of the heroes, up-screen. Ryo, seen from behind, points forward with a foreshortened arm and lowers his head slightly toward the enemy. The pointing hand stays visible beside his head at game scale; this pose is not mirrored.

- **Jan 1, 2027: Match each drawn arm to the real sprite, and use the intended facing.** Measure shoulder-to-elbow and elbow-to-wrist on the character's real arm before drawing a new arm. Ryo's A win pose is drawn from behind, pointing at the enemy, and is mirrored when the enemy lies on the left.

- **Jan 1, 2027: Win poses must read at game scale (Erik).** Every frame must show a distinct, readable action, and held weapons must stay continuous: show a sword entering its scabbard instead of letting it disappear. Keep poses Erik has approved unchanged. Review each frame zoomed and at game scale.

- **Dec 31, 2026: Overworld lying sprites use the plain face; painted beaten lying faces are battle-KO only (GG-439).** Overworld lying sheets (`world/bully1..4_lie.webp`, drawn by `lieEl()` after ambushes or overworld knockdowns) keep the plain/calm face with no painted bruises or nosebleed. Battle-KO down sprites (`world/bf_bully1..4_fig_down.webp`, drawn by `koPose()` / `paintedKo()` when an enemy is knocked down in card battle) carry the painted beaten face (whole-face bruises, closed purple-tinted eyelids, tapered nosebleeds). Approved boss story post-fight art (e.g. Mizuno's `world/mizuno_lie.webp` and overworld kneel) is kept as approved. Enforced by `tools/scene_check/bully_lie_split_check.py` (in the release gate).
- **Dec 30, 2026: Close-up faces: worried face during wind-up uses the bruise level before the hit; on the contact flash it swaps to the hurt face at the post-hit bruise level.** The hurt face must never appear before the contact/flash frame. `FFF_BRUISE.beginStrike()` snapshots the pre-hit bruise level before damage is applied, `SHX.render` / `P2FFF` / `P2DS` / `P2HFB` / `P2AOI` mask `imgs.hurt` until the contact frame, and `tools/zhi_check/zhi_closeup_check.py` verifies both the pre-hit bruise level and exact contact-frame swap.
- **Dec 29, 2026: Ryo vanished after Mizuno's Hand Blast.** Mizuno's Hand Blast restarted Ryo's hurt pose on the fighter record instead of the painted hero drawn on stage, and Ryo disappeared for the rest of the fight; Mai and Kurata had the same bug. Dedicated boss and sub-boss attacks now play the hero hurt through `bossHeroHurt()`, while ordinary card hits use the shared hit handler, and `tools/scene_check/ch1_subboss_fighter_visible_check.py` fails on any direct hero hurt start, on any unregistered boss, or if the player's fighter disappears. Role: sub-bosses and lieutenants (RL-23).
- **Dec 16, 2026: Ch2 adult fight faces read as boys; possessed busts kept their irises.** Ch2 grown men (Jin, Kagerō, Sabu, Door Man and others) had chibi fight faces: big eyes, round heads, no jaw. GGD-409 redraws them to the Flip/Gouki bar (head about 1/5 of the body, square jaw, real nose, thick neck, small irises). Erik approved (t2643u) A9 (FAIL) for the eye/iris/face-width measure, with the `grown_ok` allowlist for faces he signs off that it can't read, and a C1 iris WARN for possessed portraits that show an iris instead of an empty glow (it catches Gray Coat's possessed bust). Role: enemies (A9), Core 7 (C1 iris).
- **Dec 16, 2026: sprite_check now warns on tube limbs.** Erik approved adding the GGD-405 tube-limb detector to C15 as a WARN. It flags an arm that is the same width all the way, with no taper, no elbow bend and ruler-straight edges, and it gives the four measurements. Tested on all 1,035 shipped 4-row sheets, it gives no WARNs. It catches the rejected pass-2 Gōda reach and Kagerō brace arms. It can't tell the rejected 3010f0dd Gray Coat punch arms from the shipped Gray Coat's own arms, which are drawn the same way, so those stay with C14 and the style tripwire. A WARN never blocks. Clear it by eye (item 16). Sprite frame quality item 15.
- **Dec 16, 2026: Tube limbs and a shrinking coat passed every script; caught by eye.** The other bot's redrawn Gray Coat attack/smash frames had uniform tube arms and a long coat that shrank to a flap over bare legs in the side rows, and Gōda's crawl had a ball-on-a-stick lump and a big disc; sprite_check C1-C13 passed them all. Added C14 (outfit match, FAIL), C15 (heavy outline + flat fill, WARN) and the by-eye limb/lump/disc check. Sprite frame quality items 14-16.
- **Dec 14, 2026: A hand-held item is unique to its person.** Erik saw every resident near Gōda's street holding the same basket. It is Gōda's possessed look, so it stays on every citizen he controls (and nobody else); any other repeated item fails. Gōda's talk text now calls it "a basket of steaming roots". Core 9, check H2.
- **Dec 14, 2026: Shops have their own fixed regulars; a named person lives in exactly one place.** No street resident also appears inside a shop. Each shop's regulars belong to that shop. Core 1 and 4, checks P4, R1, R2.
- **Dec 14, 2026: Every street block has 2 to 3 fixed outdoor residents, 160 px apart.** The old rule was "at most 3, 90 px apart", which allowed empty blocks. Core 3, checks O1 to O3.
- **Dec 14, 2026: Possessed portraits must not smile.** Smiling possessed faces looked friendly. They now show slack or strained faces, empty glowing eyes and a darker purple cast. Core 7 (manual).
- **Dec 14, 2026: A sprite must match its portrait.** Fumi's sprite did not match her portrait; it was redrawn with the green kerchief over grey hair. Core 2 (manual: the sheet puts them side by side).
- **Dec 14, 2026: A takeover never adds, removes or swaps people.** The takeover used to add or swap townsfolk, and some streets filled spots from a random pool of turned citizens. Replaced by fixed residents whose look changes. Core 1 and 7, check C4.
- **Dec 13, 2026: Controlled people follow the controller of their own area.** A citizen showed the wrong boss's corruption. Look, lines and portrait must come from the boss controlling that street or building. Core 7, checks C1 and C3.
- **Dec 13, 2026: Nobody is smaller than Sota.** Undersized NPCs (about half Ryo's height) slipped through a visibility check. Core 2, check S1.
- **Dec 13, 2026: Seated NPCs have legs on the seat.** Legless seated NPCs were hidden by a seated-pose exemption. A clipped body passes only when a real object is drawn in front of it. Core 2 (manual, plus regression check #17).
- **Dec 12, 2026: No duplicate residents.** The same person appeared twice on a map. Regression check #16 flags duplicate ids and names; this standard's checks P2 and P4 extend it across maps. Core 1.
- **(Undated) Minions repeated Kanata's defeat line.** Defeat and boss lines belong only to the character they were written for. Enemy role (manual).
