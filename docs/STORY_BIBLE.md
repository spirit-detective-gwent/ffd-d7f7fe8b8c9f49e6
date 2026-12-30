# The Blade and the Flame: Story Bible

Status: first draft, Dec 14, 2026 (GGD-373). Built from the game text in `index.html` (snapshot of the ch2-combined working copy, Dec 14, 2026, 8:45 AM EST), the git log, and Erik's dated decisions. Line numbers (L#####) point into that snapshot. They drift as `index.html` changes, so search for the quoted text if a number misses.

Source tags used below:
- **Game (L#####)**: text that is in the game now.
- **Erik canon (date)**: a decision Erik made in chat. It wins over older game text until that text is updated.
- **TODO**: not confirmed yet. Do not invent it. Ask Erik or read the scene first.

---

## 1. How to use this bible

1. **Read this before writing any dialogue, quest, journal text, codex entry or character.** Check name spellings (section 3), each speaker's voice and what they know (section 4), and where the story stands in that chapter (section 6).
2. **Update it whenever the story changes.** That covers a new character, a renamed place, a new reveal, a cut scene, or an Erik decision. Add the date and the source tag. When game text and Erik canon disagree, list it in section 9 until someone fixes it.
3. **Keep it general, with per-chapter sections.** Chapter 3 and later get their own subsections in sections 4, 6 and 7. Don't rewrite the earlier chapters.
4. **Characters are permanent by default.** A named character who has appeared keeps the same name, look, voice and history in later chapters unless Erik says otherwise. Dead characters stay dead (Ota, Sota).
5. **Checking order** before you commit any story text: names (section 3), voice (section 4), knowledge (what has this character seen yet?), faction and corruption state for that street or chapter (section 5), then whether it touches section 9 or 10.
6. Pair this with `docs/PEOPLE_STANDARD.md` (art, portraits, the people checker) and `docs/QUEST_MINIGAME_STANDARD.md` (quests).
   - Before adding or changing any sound, follow `docs/AUDIO_STANDARD.md` (every sound goes through `window.AUDIO`; levels, voice endings and voice behavior).
7. **This bible is locked canon. `docs/STORY_NOTES.md` is the working draft** that Erik and the bots keep editing: chapter beats as built, Ch3+ planning, questions for Erik, and the decision log. Ideas start in the notes and move here only once Erik settles them.

---

> Story direction: Erik's full story draft (guardians, the splinter organization, medallions, conduits, the fire warrior) and its creative guidelines are in `STORY_NOTES.md`. Follow those guidelines and never add major mythology without asking Erik.

## 2. Title and naming rules

- The current title is **The Blade and the Flame** (the live subtitle has been "Draw Your Fate"; Erik canon, Dec 5, 2026). The old title is retired; the internal fff_* / FFF_* ids are left over from it and stay.
- **No new fox or "Fox Fire" branding, logos or naming** in any new UI, asset or text (Erik canon, Dec 13, 2026). Use the current title and its own mark.
- **Existing in-world names stay as they are.** That includes Kitsune BOY (the handheld), Kitsune-Chūō, Kitsune Udon, Kitsune-no-Yu, Club Kitsune, Karaoke Kitsune, Ramen Kitsuneya, Kitsune Bay, Kitsune Ridge Academy, the Tide-Gate fox shrine and the dock kid's fox charm. Don't add new ones.
- Say **"medallion"**, not "seal", for the boss tokens (handoff rule). "Seal" means the Warden seal stone, and in older text also the lock or door a medallion sits on.
- **Use macrons in every player-facing string:** Gōda, Kōji, Shōnen Showdown, Kitsune-Chūō, Chūō-dōri, Shōtengai, Yokochō, Kagerō, Shūzō, Kyōko, Endō, Ōta, Ōshiro, Kitsune-no-Yu, sentō. Internal ids (`mb2_sento`, `goda`) stay ASCII.
- Name order: classmates and Ch1 students use family name first (Arai Sota, Kurosawa Mai). Ryo and Aoi call each other by family name when they're tense ("Kazan", "Hayase").

---

## 2b. Tone (Erik canon, Dec 14, 2026)

- The story is **dark, not a comedy**, with little humor. People die, and Ryo and Aoi are saving people.
- The **ceiling is PG-13**: the current darkness of Gouki killing students in the gym. Never go beyond it.
- **The one exception is Ryo's quips:** his Yusuke-style wisecracks and trash talk are the only allowed humor (Erik canon, Dec 14, 2026, t2405u; see Ryo's entry). Everyone else stays serious.

## 3. Canonical spellings and speech-to-text aliases

### 3.1 Canonical spellings

| Canonical | Full or alternate form in game | Notes |
|---|---|---|
| Ryo | Ryo Kazan (L22252) | Title card: "Ember Breaker. The delinquent the fire chose." |
| Aoi | Aoi Hayase (L22253) | "Warden Heir. Born to hold the line." Ryo calls her Hayase. |
| Sota | Arai Sota (L27080, CHAL L92168) | Arai is the family name (Erik canon, Dec 14, 2026). |
| Genji | Genji Kurogane (L22256, L31975) | Speaker id `kurogane`. Runs the Kurogane Boxing Gym. Street punks call him "Old Man Genji". |
| Shiraishi-sensei | "Nurse" in the UI (L25148) | Ch1 school nurse. |
| Gouki | Gouki Daimon | Student Council President, Ch1 boss. |
| Ban | Ban Shigure (L22263) | "Alley Enforcer". Speaker id `enforcer`. |
| Nails | "Nails" Kuroda (L32629) | Punks boss. |
| Flip | Flip (L22264) | "Nails' Lieutenant". |
| Jin | "High-Score" Jin (L32629) | Syndicate boss, Neon Game Center. |
| Gōda | Gōda Daizō (L32629) | Hustlers boss, Kitsune-no-Yu. |
| Masa | Foreman Masa (L32629) | Riders boss, Subway Freight Depot. |
| Kaneda | Kaneda (L22268) | Tower Doorman. |
| Kagerō | Kagerō, "The Man on the Roof" (L22269) | Shown as "???" until the reveal. |
| Minato | Minato-sō (building), Minato-sō Street | **A place name only, never a character** (Erik canon, Dec 14, 2026, t2407u). A Ch2 building and area on Masa's SE streets. |
| Mr. Hon | Mr. Hon the bookseller (L56565, `nq_books`) | East Canal Bridge vendor. |
| Fujii Kaito | Fujii Kaito (L28009, CHAL) | Ch1 Print Studio first-year, Kitsune BOY challenger. |
| Sada | Sada (L64690, `nq_sada`) | Masa's dispatcher. |
| Dr. Tsukikage | Dr. Tsukikage (L31975) | Runs the Tsukikage Herbal Apothecary on Lantern Alley. |
| Shōnen Showdown players | Hoshino Mayu, Ishida Gen, Nakamura Kōji, Sugimoto "Dash" Daisuke, Hayami Shūzō, Sakuraba Emi (L90053–90104) | Short names: Mayu, Gen, Kōji, Dash, Hayami, Emi. |
| Kitsune BOY | Kitsune BOY (all caps BOY in UI) | The handheld. |
| Shōnen Showdown | Shōnen Showdown / SHŌNEN SHOWDOWN | The fighting game on Kitsune BOY and the arcade cabinet. |

### 3.2 Speech-to-text aliases (what Erik's dictation produces)

Erik dictates, so names arrive misspelled. Read them as the canonical form. Only correct him if he seems to have actually mixed up two characters.

| Erik's dictation | Means |
|---|---|
| Ryu | Ryo |
| AoE | Aoi |
| Soda | Sota |
| Massa | Masa |
| Monato | Minato (Minato-sō) |
| Knives' / Nels' / Nelda | Nails |
| Getsune | Kitsune |
| Golda | Gōda |
| Han | Mr. Hon |
| shonen shogun | Shōnen Showdown |
| Game Boy | Kitsune BOY |
| bomb paths | bond paths |
| yin | yen |
| level bar | XP bar |
| Fujikado | Fujii Kaito |

---

## 4. Characters

Each entry gives role, allegiance by chapter, voice with quoted lines, relationships, what they know, and permanence. Speaker ids are in brackets.

### 4.1 The leads

**Ryo Kazan [ryo]**: the Flame
- **Role:** lead, a delinquent ("The Worst Student", the Ch1 title). His special is Ember Breaker.
- **Allegiance:** the Wardens' side in every chapter. He never joins a gang in spirit. In Ch2 he backs one crew in Four Corners to get to the medallions.
- **HARD VOICE RULE (Erik canon, Dec 14, 2026):** Ryo is a Yusuke Urameshi-type character (Yu Yu Hakusho). Inside the dark tone he always talks and comments like Yusuke:
  - a cocky, blunt, street-tough punk;
  - wisecracks and trash talk even in danger;
  - rough on the outside, fiercely protective underneath;
  - short, casual lines, never formal or preachy.
  - **Ryo's quips are the one allowed source of humor** in an otherwise dark game. Nobody else jokes much.
  - **Jokes are how he copes (Erik canon, Dec 14, 2026, t2406u).** Like Yusuke, he stays snappy even in grim scenes, but the quip comes from the pressure: it deflects fear or grief. He never makes light of the deaths, and the scene itself stays dark.
  - Grief beats (Ota, Sota) can go quiet and slow, but he never turns formal or speechy.
  - "Then we find out who. And I hit him first." (L22738)
  - "I pay in knuckles. Exact change." (L34034)
  - On Ban, in grief: "It's for Sota. So you remember his name." (L84799)
- **Three-path voice** (the player's path choice): Fierce (rash, "I'm going back."), Strategic (analytic, "Eleven moves. I read the first nine."), Balanced or Compassionate (gentle, "I'm sorry, Aoi. You had to carry me."). Lines near L84590.
- **Relationships:** bickering partner and friend of Aoi (never romance; Erik canon, Nov 25–26, 2026). Promised Sota a rematch and a soda. Genji trains him. Ban is his rival and the man who killed Sota.
- **Knows:** the Blade and the Flame lore; that someone is breaking seals on purpose; that Ban killed Sota; Kagerō's name (end of Ch2); the Elders (end of Ch3).
- Ryo calls himself the "Worst Student." In Ch2 his arc is humbling and comeback: he loses to Ban three times, then trains (Erik canon, Dec 4, 2026).

**Aoi Hayase [aoi]**: the Blade
- **Role:** co-lead, the Warden heir, a katana user. Her family holds the broken seal.
- **Voice:** clipped, in command, dry. She sets the pace, explains the lore, reads enemy tells. Softer with victims.
  - "Then keep it under control, Kazan. That's an order." (L22746)
  - "I set the pace. For once, don't turn that into a fight." (L22760)
  - "You did most of that alone. I was ten steps away." / "I'd rather be five." (L84590 area)
- **Relationships:** partner to Ryo. Granddaughter of a Warden ("Hayase's granddaughter", Tatsumi, L34027). Her grandfather knew Genji and Tatsumi.
- **Knows:** the Warden lore from her family; she can see the smoke (the dark) like Ryo (L22727).
- **Rule:** Aoi and Genji never choose or lean toward a crew in Four Corners (Erik canon, Dec 5, 2026).

### 4.2 Chapter 1: Kitsune Ridge Academy

- **Shiraishi-sensei, the school nurse [nurse].** The Ch1 healer. "Sharp, careful, and braver than she thinks." Voice: calm triage. "Everyone you brought me is breathing. I keep counting anyway." (L35800). **Rule:** nobody reports to her or confesses to her. She only heals (Erik canon, Dec 4, 2026).
- **Gouki Daimon [gouki]: Ch1 boss.** Student Council President and student-council enforcer. He was **never possessed**: he made a deal, broke the shrine seal for a medallion and the promise to be "unbeatable", and drains students in the bleachers to keep getting back up (CXD, L24183). Voice: slow and cold.
  - "Relax, Sensei. I'm just collecting." (L20713)
  - "Nobody asked me to. I wanted to see it eat." (L30936)
  - He kills Ota in the infirmary (L20718).
  - Canon: Ban gave him the medallion and took it back (Erik canon, Dec 6, 2026).
- **Relay mini-bosses** (each held by Gouki through a crack he cut):
  - Mizuno [mb_lib]: the librarian. "Quiet, or he reads your name."
  - Kurosawa Mai [mb_art]: drumline captain. "Get on the beat, or get out."
  - Kurata Tetsu [mb_cafe]: head server, Gouki's oldest friend and the first one he fed to it. "Nobody leaves hungry."
  - Bando Rikiya [mb_field]: track captain. "Lane fee is due."
  - Epithets: Mizuno the Librarian, Mai the Drum Captain, Kurata the Cafe King, Bando the Track Captain (Erik canon, Nov 25, 2026).
- **Hall Monitor Saeki [hall_mon].** Mini-boss, red armband. "Running in the halls? That's a write-up."
- **Big Daigo.** A named student who wears the Bruiser build and keeps the library periodicals.
- **Arai Sota [s_boy].** Arai is his family name (Erik canon, Dec 14, 2026). A first-year, Kitsune BOY player, "the tipster". The smallest character in the game (the sprite size floor). He spends Ch1 tipping Ryo off and asking for a rematch. He is **killed at the shrine** when Ban takes Gouki's medallion from his fingers (L35833–35850). Voice: small, wry.
  - "It's a thank-you. Bribes cost extra." (L35428)
  - "Rematch tomorrow, Ryo." (L35816)
  - His cracked Kitsune BOY drives Ryo's Ch2 arc: "Not just for Sota. For all of them."
- **Ota [ota].** An art student. Gouki drains and kills him in the infirmary (L20718–20735).
- **Tutorial students:** Tanaka Kenji, Mori Kenta, Kimura Goro (L24414). Gouki pulls them down in round two of his fight, and depending on the player's path they live or die. Survivors appear at the shrine and in Ch2; the dead are named in the ending (Erik canon, Dec 5, 2026).
- **Named students:**
  - Library: Ishida Kenta, Sakai Yuto, Nishino Hina, Takeda Mio, Ueda Rin.
  - Art wing: Hoshino Kaede, Ono Riku, Kimura Aya, Fujii Kaito, Watanabe Iori, Hayashi Daichi.
  - Cafeteria: Taniguchi Haru, Ishii Nao, Kondo Yuma, Ogawa Rui, Kubo Itsuki.
  - Track: Maeda Kota, Ishii Yuma, Nakano Rei, Fukuda Shin, Ogawa Taichi.
  - Gym: Shimizu Ren, Endo Taku, Murata Saki, Okada Jun, Sugiyama Kei, Hirano Mao, Morita Shun, Ishikawa Nana, Kaneko Riko.
  - Lines L27080–30580. TODO: per-student voices.
- **Wardens Sora, Kenji, Yuki [warden1–3].** Shrine keepers (L22668, L22753). See contradiction 7.
- **Ch1 Kitsune BOY challengers** (CHAL, L92168): Arai Sota (Blue Lotus), Ueda Rin (The Ronin), Fujii Kaito (Masque), Taniguchi Haru (Ironclad), Sakai Yuto (Kaze Tenma), and Kōno "Glitch", a shady modder (Long Fang). Glitch hands over Debug Mode after a loss: "It's a debug build. Always on. Nobody ever switched it off." (L90321).

### 4.3 Chapter 2: Kitsune-Chūō, the Central District

**Allies and neutrals (never corrupted)**

- **Genji Kurogane [kurogane].** Owner of the Kurogane Boxing Gym on Gym Lane; Aoi's family contact; the Ch2 base and coach (L37588). He teaches Sneak Attack, Sync Break and Cover Up, plus Evolve moves and "Switch up your style" (GGD-346). Voice: terse boxing-coach economy.
  - "Sit. Then get up." (L39608)
  - "Sync Break. Your partner is not furniture." (L84662)
  - "A cracked Warden seal. Haven't seen one since your grandfather's day." (L32596)
  - He knows Ban trained in his gym once: "Then the coat paid better than I did." (L45116). He decodes Tetsu's ledger, which points to the Tower roof as "CT-R" (L45262).
  - Exempt from corruption.
- **Dr. Tsukikage [tsukikage].** Herbalist at the Tsukikage Herbal Apothecary, west end of Lantern Alley. Brews the Kampo Potion and teaches Kampo brewing. Voice: dry and brusque. "Genji sent you? He sends me everyone he can't fix." (L32402) and "Bitter means it's working." (L84286). Exempt.
- **Central Station train attendant [npc_attendant, "Station Attendant"].** Runs the train back to Kitsune Ridge. Exempt.
- **Taro [informant].** Tsukikage's man; sells what he hears on the Lantern Alley canal boardwalk. "Tsukikage's kids. Make it quick." / "I didn't say a name. Don't you say it either." (L45132–45135).
- **Kame-jii.** The old noodle man by the Kissa Gekko wall. He shows the town's sickness and is the memory Ryo refers back to with Genji (noodle-cart flashback, GGD-310). He stays under Nails' power on every branch and is freed with everyone when the helped boss falls (Erik canon, Dec 5 and Dec 11–12, 2026). TODO: his exact lines.
- **Shōnen Showdown players** (adults, exempt from corruption, all start with yen). One line each from HH_CH:
  - Hoshino Mayu, Kissa Gekko, Zoner: "I sketch everyone who sits in here."
  - Ishida Gen, Chiyo Wagashi, Grappler: "Thirty years pouring concrete. Grabbing is honest work."
  - Nakamura Kōji, Kitsune Udon, Turtle: "Expense it. I mean… a small bet. Very small."
  - Sugimoto "Dash" Daisuke, Ramen Kitsuneya, Rushdown: "Two minutes till my next drop."
  - Hayami Shūzō, Izakaya Tanuki, Counter-puncher: "Patience, kid. The old men always wait."
  - Sakuraba Emi, Karaoke Kitsune, Showboat: "Booth 2 is mine after this drink."
- **Game Center challengers** (CHAL, Ch2): Ōta Shin (the kid on the cabinet), Mizushima Takeru (top of the board), Ōshiro Nene, Tsukada Gan, Kirishima Ren, Hanamura Kyōko, Kurosawa "Rewind" Jun (semifinal), and Arisaka Jō "MAX" (the cheater and tournament final). "The Regular" runs the tournament (L90940).

**Antagonists**

- **Ban Shigure [enforcer].** The Alley Enforcer and Ryo's arch rival through Ch2. He is the "man in the gray coat" in dialogue (Erik canon, Dec 4–5, 2026): a tall man in a long gray coat. Kagerō's lieutenant. He gave Gouki his medallion, took it back, and killed Sota. Voice: flat, counting, contemptuous.
  - "Come back when you're stronger." (L45105)
  - "Gouki was a test run. This town is the real thing." (L84380)
  - "I don't keep names. I keep counts." (L97742)
  - Last word: "…I'm doing it right now." (L97744)
  - Not corrupted (dark-wisp exempt with Kagerō and the gray coats; Erik canon, Dec 5, 2026).
- **Kagerō [c2_boss].** The Man on the Roof, Ch2 final boss on the Central Tower roof shrine. Centuries old.
  - "I knew the first Warden, Hayase. And the swordsman he trusted." (L33809)
  - "Hah… the Blade and the Flame, reborn in new blood." (L33105)
  - Runs the Ch2 cell of the Gray Wardens (Erik canon, Dec 6, 2026).
- **Punk Tetsu [chinpira1, "Stranger"].** He works under Jin (Erik canon, Dec 14, 2026). The loud guy in an aloha shirt from Club Kitsune who handed out the medallions and keeps the ledger. "Grown-up time, schoolkid." Tetsu's lie was that a full medallion could be traded up at the Tower (Erik canon, Dec 6, 2026). TODO: his current role per route.
- **Gray Coat enforcers.** Tower enemies, not a gang. Also **Tsuge [gw_tsuge]**, a Tower figure: "Four of them were meant to walk in here tonight with their medallions full. Two children walked in instead." (L97720).

**The four bosses** (each holds one medallion; dark wisps leave them when beaten)

- **"Nails" Kuroda [mb2_arcade]: Punks, SW, Ginko Shōtengai Arcade.** Toll-collector style: cream jacket, leopard shirt, punch perm (L33118).
  - "Students. Toll's a hundred yen a step." (L33092)
  - "Masa's schedule. Gōda's water. Jin's house. All Punk red." (L75664)
  - Teaches Alley Cat; Cheap Shot is learned in secret (Erik canon, Dec 5, 2026).
- **Flip [n13flip]: Nails' lieutenant.** "Nails speaks through him." Slimy middle manager: two-faced, sweet-talks Ryo and Aoi, steals credit, possessed and loyal to Nails, never sides with Ryo (Erik canon, Dec 5 and Dec 12, 2026).
  - "Relax, sweetheart—that's just the block getting used to new management." (L75376)
  - "…when Nails asks who opened it up for you, I'm flexible on the details." (L75909)
- **"High-Score" Jin [mb2_game / j6_jin]: Syndicate, NE, Neon Game Center.** "Don't touch another player's session." The redesign is hard and straightforwardly evil: "Nobody forces anybody. That's the beauty of a machine. They feed it themselves." (L80987). His runner is **Chip [jr_chip]**: "I run. I don't fight." Chip stays alive and free (Erik canon, Dec 7, 2026). Jin's crew also includes Ogata and Kanzaki. **Tetsu worked under Jin, never the other way round** (Erik canon, Dec 14, 2026). The old floor-runner lines are wrong and get rewritten (contradiction 4).
- **Gōda Daizō [mb2_sento]: Hustlers, NW, Kitsune-no-Yu bathhouse.** "Forty years I heated that water." He's an old bathkeeper: "Kicking a sentō door. Your grandfather would weep." (L33116) and "…The medallion keeps the fire lit, boy." (L55764). His doorman is **Kaneda [c2_doorman]**: "Members, family, and people Gōda owes money. You're none of those." (L55698). Kaneda later returns as the Tower doorman (Erik canon, Dec 6, 2026).
- **Foreman Masa [mb2_depot]: Riders, SE, Subway Freight Depot.** "Off my dock, kid!" / "Night freight. Gray crates, no questions. You're a question." (L33095). Freed: "Why'm I swinging at kids? I drive a forklift." (L96593). His dispatcher is **Sada [nq_sada]**, never turned (GGD-320a): "Freight only. You don't have a slot on this board." Other depot people: **Endō [nq_depclk]**, the depot clerk ("They never look at me.", L96865); **Hiro**, the depot mechanic (GGD-356); and **Kenta**, the boy in the cold store (L96867).
- Masa the Foreman, Shigure the Enforcer and Kaneda the Doorman are approved epithets (Erik canon, Nov 25, 2026).

**Fixed Ch2 residents and shop people** (look and lines follow the controlling boss; L56562–64690, CAST L82748)
- Oda-san (Kitsune Udon, inside only), Grandma Fumi, Pharmacist Ono, Mr. Hon, Gacha Kid, Machi, Ms. Kanda, Old Sato, Tome-baa, Chiyo (Chiyo Wagashi; "I just bake. I don't want a war on the step."), Hase (Hase Repair), Mori-san, Nao and Haru (Minato-sō), Kaji (Funayado), Taro (boardwalk), Bunta (Depot Approach), Rei (Kirara Coin Laundry), Mina (npc_clerk), Stallkeep Hana, Old Man Tetsuo (Neon Strip ramen), and fences Hachi, Moku and Sora.
- GGD-320 final roster (Dec 14, 2026): each named person lives in exactly one place; 2 outdoor residents per street block, against building walls, >=160px apart.
  - New permanent residents: Mr. Ikeda (retired tobacconist, Shotengai), Midori (flower seller, East Canal Bridge), Isamu (fishmonger, Minato-so Street), Mr. Tamura (night watchman, Depot Approach), Tsuneo (net fisherman) and Fuyuko (ferry ticket clerk, South Quay), Mr. Noguchi (retired postman) and Mrs. Fujita (seamstress, Kitsune Udon Corner), Yumi (hairdresser, West Side Street), Old Kenzo (retired bath stoker, Bath Row), Kazuki (bike courier) and Mrs. Kobayashi (laundromat owner, Chuo-dori), Akio (street musician) and Sayaka (office worker, East Side Street), Arisa (konbini night clerk, North-East Blocks), Toshi (arcade repairman) and Rina (bar flyer girl, The Neon Strip).
  - Hase and Machi live only inside their shops. Each shop has one unnamed fixed regular (narrator-only lines).
  - Also new: Mr. Kubo (retired teacher, Wagashi Row), Chie (hotel housekeeper) and Mr. Masuda (taxi driver, Hotel Row), Old Shige (retired carpenter) and Tomoko (night nurse, The West Wall).
  - Homes: Ms. Kanda = hotel desk; Nao and Mori-san = Minato-so lobby; Kaji = Funayado; Rei = Kirara Coin Laundry; Hase = Hase Repair; Machi = Machi Motors.
  - Old Man Tetsuo lives outdoors only (North-East Blocks; the Stolen Ledger). Ramen Kitsuneya's cook is Mr. Hamada (the ramen scenes' lines are his). Ponta (Izakaya Tanuki) has his own look.
  - SUGGESTION (Erik to confirm): the ramen extortion scene lines now belong to Hamada.

### 4.4 Chapter 3: Kitsune Bay, the harbor (text exists; Erik hasn't planned the transition)

- **Coach Tatsumi [tatsumi].** Ex-marine, runs the Anchor-Hold Grappling Shed. Aoi's grandfather's old sparring partner. "Hayase's granddaughter. And the Kazan boy who put Gouki down." (L34027). He explains the Gray Wardens (L34048–34050).
- **Obaa Nami [nami].** Shio Galley healer. "Sit. Eat. Kelp broth fixes most things. Time fixes the rest." (L34032)
- **Preceptor Hakuen [c3_boss].** Gray monk preacher of the "miracle cure". "I am the least of the Elders. They will come for you themselves." (L34068)
- **Sub-bosses:** Bosun Gonzo, Ice-Hook Kanemura, Crane-Boss Oshiro, Bilge-Rat Sabu.
- **Crews:** Dockyard Stevedore, Oilskin Smuggler, Harbor Mariner, Ash-Gray Acolyte.
- **Locals:** Fishmonger Ume, Net-Mender Koji, Ferry Pilot Aki, Dock Kid Ren, Mio, and Fence · Kujira.

---

## 5. Factions and corruption

### 5.1 The two sides
- **Wardens.** They built shrines worldwide to hold the dark back. The school shrine's seal was one stone in two halves, the Blade and the Flame (L22721–22731). The Hayase family are the keepers; the Blade stands for Aoi's family and the Flame for Ryo (Erik canon, Dec 11, 2026).
- **Gray Wardens.** Fallen Wardens led by the Elders. They deliberately let the dark in and run the binding rite backwards, folding a spirit into gray paper at a crack to make medallions that grant the holder's desire. The wanting widens the cracks; rank is the number of full medallions turned in (Erik canon, Dec 6, 2026).
  - In game, Tatsumi calls them "Hayase blood, split off centuries ago" (L34048).
  - Ranks: Kagerō 36, the Elders' table 40, Hakuen 41 (Erik canon, Dec 6, 2026).
  - The school seal stays broken.

### 5.2 Chapter 2 crews

| Crew | Color | Boss | Lieutenant(s) | Quadrant and base | Game id |
|---|---|---|---|---|---|
| Punks | #c42830 (red) | "Nails" Kuroda | Flip | SW: Kitsune Udon Corner, Lantern Alley, Kissa Gekko Block, Ginko Shōtengai Approach; base Ginko Shōtengai Arcade | `c2_punk` |
| Hustlers | #e8a828 (gold) | Gōda Daizō | Kaneda (door) | NW: Hotel Row, West Side Street, The West Wall, Bath Row; base Kitsune-no-Yu | `c2_hustler` |
| Syndicate | #4070dc (blue) | "High-Score" Jin | Chip (runner), Ogata, Kanzaki | NE: Chūō-dōri East, East Side Street, North-East Blocks, The Neon Strip; base Neon Game Center | `c2_suit` |
| Riders (Bōsōzoku) | #1f7a72 (teal) | Foreman Masa | Sada (dispatcher) | SE: East Canal Bridge, Minato-sō Street, South Quay, Depot Approach; base Subway Freight Depot | `c2_boso` |

Quadrants come from git 47efab4e (FFF_C2QUAD). The middle band (Genji's gym, the laundry, the shopping street) is permanently neutral (Erik canon, Nov 24, 2026). Regular Punks wear purple tokkōfuku; red is the faction color (Erik canon, Nov 28, 2026). Riders' faction color is teal #1f7a72 (final, Erik, Dec 14, 2026); see contradiction 11 for the open uniform question.

### 5.3 Corruption rules (Chapter 2)
- Every Ch2 citizen shows the corruption (look, lines and portrait) of **the specific boss who controls their street or building**: purple glow and tint, empty glowing purple eyes, no smiles in possessed portraits, faint purple threads.
- **Exempt:** the Shōnen Showdown players, Genji, the Central Station train attendant, and Dr. Tsukikage. **Sada** is Masa's dispatcher, a named lieutenant, and is never on a turned roster.
- Each street has a fixed set of residents. A takeover never adds, removes or swaps anyone; residents turn live, on their own sprites. The only spawn is the enemy called in on the first talk (Erik canon, Dec 14, 2026).
- Dark wisps leave every beaten Ch2 enemy except Ban, Kagerō and the gray-coat enforcers. A beaten boss briefly sounds like an ordinary man, and each remembers "a man who offered me a deal" differently (Erik canon, Dec 5, 2026).
- Kame-jii stays under Nails on every branch until the helped boss falls.

---

## 6. Timeline

### 6.1 Chapter One: The Worst Student (Kitsune Ridge Academy)
1. The school is going wrong: possessed bullies with purple eyes. Ryo and Aoi can see the smoke (the dark). Aoi explains the seal, the Blade and the Flame (L22719–22738).
2. The nurse, Shiraishi-sensei, is the base. The tutorial students are Tanaka, Mori and Kimura.
3. Relays: the Library (Mizuno, rule seventeen), the Art & Music Wing (Mai and the drum; Saeki), the Cafeteria (Kurata), and the Sports Storehouse (Bando). Each holds a crack for Gouki.
4. Gouki walks into the infirmary and drains Ota to death (L20712–20735).
5. Sota's Kitsune BOY quest: he lies about someone trapped, there's a confiscation box, and a second warm "spare" handheld turns up (L90716–90759). There's also a Shōnen Showdown flyer (L91824).
6. Gouki's gym, Trophy Hall and Main Court. Gouki confesses he chose it ("I said yes. I meant yes."). The boss fight includes the Tanaka/Mori/Kimura rescue roll.
7. Gouki falls. At the shrine Sota holds the medallion; Ban takes it ("I'll be taking that back. The 5:00 to Chūō."). Sota is killed (L35829–35850).
8. Motor-scooter chase to the station (bike-merge). Then the family send-off at the Kitsune Shrine, and Chapter Two opens (L31588).

### 6.2 Chapter Two: The Central District (Kitsune-Chūō, a night town)
1. **Arrival.** Crane pan, the station, the Tetsu bump, Lucky 7 (Erik canon, Dec 7, 2026).
2. **Hunting Ban.** Tsukikage, then Kame-jii, then the Lucky 7 corner. A forced loss to Ban, three times in all. Ryo wakes at Genji's gym (L45096–45117).
3. **Ryo accepts training.** The cracked Kitsune BOY moment: "Not just for Sota. For all of them." (Erik canon, Dec 12, 2026; GGD-310).
4. **Taro's lead.** "Four bosses. Four corners." A tall man in a gray coat visits each boss (L45133).
5. **Four Corners.** Crews brawl at the borders and the player backs one crew, with a commit confirmation (Erik canon, Dec 12, 2026). Each boss runs four street takeovers, a lieutenant briefing, then the base.
   - On Nails' route the order is Masa, then Gōda, then Jin, each in his own quadrant (Erik canon, Dec 12, 2026).
   - TODO: Jin's, Gōda's and Masa's routes in full; the casino/Tetsu section; how the Nails betrayal resolves on each route.
6. **Turn-in.** The four medallions plus Tetsu's ledger go to Genji. The ledger's fifth line is CT-R, the Tower roof (L45255–45265).
7. **The Tower.** Gray Wardens base. Ban at the elevator gate counts to four, then says "Look up. Kagerō." (L84823–84836, L97732–97744). Kagerō is fought on the roof.
8. **Ending.** Stop the flow, not the crack: cracks starve to hairlines and Genji locks the medallions away (Erik canon, Dec 6, 2026). This is a placeholder close that doesn't connect to Ch3 yet (Erik canon, Dec 6, 2026). TODO: final ending text.

### 6.3 Chapter Three: Kitsune Bay (text exists)
A gray-robed "miracle cure" is spreading among dockers. Tatsumi's shed is the base. Three doors (the Fish Market, Pier 4 and Drydock 2) lead to the Tide-Gate Shrine and Hakuen. The chapter ends with "Chapter Four: the Elders are coming." (L31139). TODO: whether this text is still canon (see section 10).

---

## 7. Places, items and currencies

- **Ch1:** Kitsune Ridge Academy: the Nurse's Office, Training Room, Library, Art & Music Wing, Cafeteria, Sports Storehouse, the Gym, the Old Wing and Broken Shrine, the Science Building, Pool and Staff Room building. Codex at L24182.
- **Ch2:** Kitsune-Chūō:
  - Gym Lane (Kurogane Gym, the Coin Laundry, Sato Liquor).
  - Lantern Alley (apothecary, bathhouse, oden stall).
  - Ginko Shōtengai and the Yokochō.
  - The Canal Boardwalk and the Neon Strip.
  - Central Station and Central Tower with its rooftop hokora.
  - Interiors: Kissa Gekko, Kitsune Udon, Chiyo Wagashi, Minato-sō, Hase Repair, Ramen Kitsuneya, Karaoke Kitsune, Izakaya Tanuki, Club Kitsune, Lucky 7 Arcade, Kirara Coin Laundry.
  - Places list at L38325.
- **Ch3:** Anchor Gym (the Anchor-Hold shed), Shio Galley, Fish Market, Pier 4, Drydock 2, Tide-Gate Shrine, North Quay, Dock Road, Cargo Hold, Net Shed, Cold Storage.
- **Currencies and resources:**
  - **Yen (¥)** buys food, drink and shop items, and never upgrades cards (L24176). It is shown in gold.
  - **Spirit** restores from soda and food on the map.
  - **Spirit Essence (✦ Essence)** drops from defeated enemies and trains and evolves cards. Its look is white powder with a soft purple glow (Erik canon, Dec 13, 2026).
  - The Coin Laundry must always out-earn Shōnen Showdown (Erik canon, Dec 14, 2026; see `docs/GAME_BALANCE.md`).
- **Key items:**
  - Gouki's Medallion: a black medallion, warm as a coal, with a ring of marks around the edge, one cut the wrong way (L23209).
  - The Ch2 boss medallions: coin-sized black discs. Nails keeps them in a palm-sized black box (Erik canon, Dec 6, 2026).
  - Tetsu's ledger.
  - Sota's cracked Kitsune BOY and the warm spare.
  - Kampo Potion; herbs (mugwort, ginger, gauze, tape).

## 7b. Minigame model: the eating games (Erik approved, Dec 14, 2026)

Erik, Dec 14, 2026 (3:08 PM ET): "The food games look beautiful, I love it. You can add that to the Bible." The reworked eating games (GGD-378, `index.html` EATG bite v2) are the model for every food and drink minigame. A new prep game should match this core and add its own fitting twist, never a reskin.

- **Shared core.** A cursor sweeps a bar and the sweet spot drifts, narrowing toward the last bites. A tap inside the sweet spot is a bite. A tap outside it is a slip and adds choke.
- **Choke meter.** Every tap adds a little choke, and it drains slowly while you wait. Tapping faster than the game asks (mashing) adds a lot. A full meter is a cough: a short stun, and the meter resets partway.
- **Cough rule.** Three coughs ends the run: BAD (choke). Mashing at 12 taps a second or a steady 6 a second always chokes.
- **Results.** WIN = every bite, 0 coughs and at most 1 slip (1.5x heal). CLOSE = finished with slips or coughs, or time ran out with 60% or more eaten (normal heal). BAD = choked, toppled, or under 60% at time-out (half heal). Bigger heals are harder (hot lunch and omurice hardest, candy easiest). A skilled player wins about 40-65% (`docs/GAME_BALANCE.md` §2.4).
- **One failable twist per food:**

| Food | Twist (one failable step) | How it fails |
|---|---|---|
| Onigiri | Wrap the nori: two timed taps while the swinging nori sheet is over the rice | A miss tears the nori (slip) |
| Melon bread | Crack the crust: tap while the crack lines are showing | Tapping off-cue is a slip |
| Yakisoba bread | Slurp: hold to reel the noodles up, release on the cue | Releasing early or late snaps the noodles (slip) |
| Pudding | Wobble: every bite kicks the pudding; let it settle (tilt gauge) before the next | Past the red it topples: BAD (spill) |
| Hot lunch | Eat in order: tap the lit dish (rice, karaage or pickles) in the green | Wrong dish or off the green is a slip |
| An-toast | Spread the anko: hold into the green band | Past the green it drips (slip) |
| Omurice | Cut along the ketchup line with the swinging spoon | Off the line tears the egg (slip) |
| Candy bar | Unwrap gently: wait for the foil to curl, then tap | Rushing rips it (slip) |

- **Quit.** An on-screen Quit button (plus Escape). Quitting before any input is CLOSE, and mid-run it is CLOSE at 60% or more eaten, otherwise BAD. The food is never lost.
- **Look.** Drawn food that matches what is sold (nori sheet, the lit lunch dish, a visible pudding wobble, a plain "CHOCO" wrapper; no fox branding), and Japanese sound words on every bite.

---

## 7c. Voice acting rule: the Final Fantasy X standard (Erik canon, Dec 29, 2026)

Erik, Dec 29, 2026 (t6278u, t6279u, t6280u): the game follows Final Fantasy X's voicing style. Voice is for scripted scenes that move the story forward. Everyday interaction stays as silent text. This rule applies to every chapter and to every bot that adds or voices lines.

**Voiced (story):**
- Scripted story cutscenes and story dialogue, including the intro, the narrator's story telling, chapter openings and endings.
- Boss and sub-boss scenes and their in-fight lines, battle barks (grunts, callouts, taunts, victory lines) and enemy barks.
- Taken-student cutscenes (the 5-card `#takenCut` scenes) and rescue scenes.
- Gōki's intercom (PA) lines and other scripted villain broadcasts.
- Nurse's Office scenes and chapter debriefs.

**Silent text (FFX leaves these unvoiced):**
- Optional object, clue and note looks: notices, boards, journals, ledgers, rosters, files, letters, menus, signs. This includes Ryo's and Aoi's reactions to an optional look.
- Repeat talks with an NPC or student after their scene is done (for example a rescued student you walk back up to). Don't create voice clips for these at all.
- Optional NPC or student chats you start by walking up and talking.
- Optional shortcuts and flavor comments.
- System text, choice prompts, item pickups, idle or ambient chat bubbles, and hint or tip text that isn't a scripted scene.

**Borderline cases that get a pass (keep voiced):**
- Ryo's and Aoi's reactions at a REQUIRED key-item or puzzle step that moves the story forward. Ch1 examples: pulling the back-room key from the tape shelf ("So your Big Daigo hid it with the tapes."), turning the gallery crank ("That was the gallery…"), and the required Cafeteria crate, Storehouse hurdle and lever, and Gym trophy steps.
- Automatic first-entry narration and hints when you first walk into an area (gallery arrival, "There'll be a crank somewhere.", safe-room arrivals).
- Scripted scene bubbles that are part of a staged scene, not idle chatter (the Art hall-monitor Saeki scene).
- Staged side-quest cutscenes (the Kitsune Boy side-quest scene).
- Forced reward scenes (the Ch1 training-room reward scene).
- A clip shared between a story scene and an optional look keeps its voice in the story scene. Only the optional use is silent (Ch1: Sota's "Deal.", Aoi's "Kazan.", and Aoi's aoi_line_334, which plays in the automatic Storehouse heat-sheet intro but stays silent on the optional board look).

**Tutorial exception:**
- A tutorial battle where someone teaches Ryo to fight, or where Ryo is learning to fight, is voiced. Ch1 example: Fight B, where Aoi coaches Ryo (all coaching lines and wrong-move nudges). If a later chapter adds another scene like that, voice it too. As of Dec 29, 2026, Fight B is the only one in the game.
- Plain tutorial tips and hint text outside such a scene stay silent.

**When in doubt:** if the player can skip the interaction and still finish the story, keep it silent. If the scene is scripted and required, or it's on the list above, voice it. Ask Erik before voicing anything new that isn't covered here.

Ch1 application (Dec 29, 2026): an audit of v6.7.49 found 895 playable voice clips. 52 optional extras had their voice clips deleted from the game files (Erik, t6281u; their text stays as silent text), the 6 Fight B coaching clips and 26 borderline clips stay voiced, and the rest are story lines. The full table is in `/workspace/ffx_voice_audit/audit.md` on the shared box.

**Automatic one-time story beat (voiced):** Aoi's dull-side sword scene (AOI_DULL). After the first ordinary Chapter 1 story win where Aoi actually swings her sword, the next safe room or hallway starts a short staged scene: Ryo and Aoi stop, face each other, and discuss why she uses the dull side on these students. It plays only in Chapter 1, once per playthrough, and never during or next to another queued conversation. Ryo's two questions and Aoi's two answers are voiced.

## 8. Open threads and foreshadowing
- What the dark released from the broken school seal is doing in later chapters (Erik's open question, Dec 6, 2026).
- The warm spare Kitsune BOY from "LAST SPRING" sent a pulse up Ryo's arm (L90750–90752). It isn't paid off yet.
- The Elders, the "deeper doors" and "My elders hold the deeper ones" (L33106).
- Kagerō knew the first Warden and "the swordsman he trusted" (L33809): the original Blade and Flame pair.
- **Kagerō's origin is an open planning thread**, still being mapped out with Erik (Dec 14, 2026). Don't write backstory for him until it's settled. See STORY_NOTES.md.
- Bike modifications at Hase Repair are a later project (Erik canon, Dec 12, 2026).
- An extra Showdown fighter to unlock in Ch3 (idea, Nov 28, 2026).
- The game is planned at about 10 chapters, building toward Ch5 (Erik canon, Dec 6, 2026). TODO: outline.

---

## 9. Contradictions to resolve (found Dec 14, 2026; line numbers from the snapshot)
1. **Sota and "Arai". RESOLVED (Erik canon, Dec 14, 2026):** his name is Arai Sota, and Arai is the family name. Reword L35418 "Sota. My brother's Arai." to "Sota. Just Sota." (an index.html edit for the serial editor).
2. **Chuō / Shōtengai spelling. FIXED (GGD-380, Dec 14, 2026):** every visible string now reads Kitsune-Chūō, Chūō-dōri, Hotel Chūō and Shōtengai; internal ids (`jschuo`, `hchuo`, `chuo`) and code comments stay ASCII. Was: "Chuō Shotengai" in visible hints (L62928, L62956) has no macron on Shōtengai, and "Shotengai punks…" appears at L32379. Everything else uses "Shōtengai". The zone labels say "Chuo-dori" (L42283–42309), while visible text says "Chūō-dōri" (L75170, L75214).
3. **FIXED (GGD-380): "Goda" without the macron** in a player string: L46657 ("You're Goda's now."), plus L33637 (the Genji dig report). L79898 and L81933 are code comments.
4. **Two Jins. RESOLVED (Erik canon, Dec 14, 2026):** Jin never worked for Tetsu; Tetsu was under Jin. Rewrite the floor-runner lines L69172 ("Tetsu counts. I only ran the floor.") and L81120 ("Should've never let Tetsu talk me into it.") so they fit the hard, evil Jin. Done in GGD-380: "Thursday. Back office. Tetsu counts it and carries it up to me. Every yen on the strip is mine." and "My errand boy at the club brought me this medallion. Swore it would hold the whole strip. It held me."
5. **Stale garage text. FIXED (GGD-380)** for the two lines below plus Kaji's two sibling lines (they now point at Masa's depot). Other "quay garage" strings remain in the scrapped Off Schedule pack (P4) and are not reached in the current flow. Was: "Masa still has the garage, down the quay." (L64219, Kaji) and "You want the yard, you take the garage." (L64654, Sada) still point to Sada's south-quay garage. Erik canon (Dec 12, 2026) and git 198139ca removed it.
6. **Old Ch2 lead text. FIXED (GGD-380):** the Punk Tetsu / Club Kitsune lead WAS still live (pack 13l overrode Taro's Four Corners lines). Taro now gives the Four Corners lead and the follow-up lines name Ban; the unreachable base copies were removed. Was: Punk Tetsu and the Club Kitsune back office are still the opening lead at L32217–32227 and L33637. The current canon opens with Ban, then Taro's "Four bosses. Four corners." (L45133).
7. **Wardens at the shrine. Checked (GGD-380), not reachable:** the Ch1 ending runs `sotaShrine` (Ban at the shrine) instead of the Warden lines, and the Warden sprites only show when the old-look flag `FFF_WARDENS` is set (never in play). The lines survive only in the `demo('ending')` dev hook and the dead `SCENES.ending` fallback. Was: Sora, Kenji and Yuki speak at L22753–22755 ("Come back when that gray coat falls."). Erik canon (Dec 4, 2026) says the Wardens no longer appear at the shrine. Check whether this is still reachable.
8. **Kagerō's faction.** L33103 ("The Wardens are slipping") and L33809 present Kagerō as an outside enemy of the Wardens. Erik canon (Dec 6, 2026) makes him the Ch2 cell leader of the Gray Wardens, who are fallen Wardens. In game, Tatsumi's "Hayase blood, split off centuries ago" (L34048) is the only line that ties them together.
9. **Repeated names:**
   - Tetsu: Kurata Tetsu, Punk Tetsu, Old Man Tetsuo.
   - Kenta: Ishida Kenta, Mori Kenta, and the depot boy Kenta (L96867).
   - Sabu: Nails' crew (L50366) and Bilge-Rat Sabu.
   - Endo: Endo Taku (Ch1) and Endō (the depot clerk, L65128).
   - Also reused: Haru, Nao, Mori, Ren, Jun, Rei, Mio, Sora, Kenji, Koji/Kōji.
10. **Genji's tone about the dark. FIXED (GGD-380):** the dark is recent. "Haven't seen one since your grandfather's day" is now "Those held for generations. This one cracked this month."; "The Wardens chained it shut long before your grandfather." is now "The Wardens chained it shut a long time ago. Nothing stirred up there until now." Was: Erik said (Dec 11, 2026) that Genji talks as if the town has carried the dark for years when it is recent. Lines to review: L32596 ("Haven't seen one since your grandfather's day") and L45263 ("The Wardens chained it shut long before your grandfather.").
11. **Riders' color. RESOLVED (Erik canon, Dec 14, 2026):** teal #1f7a72 is final for the Riders (Erik, Dec 14, 2026). It is used for Masa's takeover thread, glow and wash and on the Map. Teal is the faction color everywhere (Map, takeover sparkles, glow, wash). STILL OPEN for Erik: whether the Riders' orange outfit (git a9e818b9 and 0354834e, FFF_LOOK) stays as their uniform or moves to teal; the orange outfit stays in game until he decides.

---

## 10. Open questions for Erik
The live question list (with answer lines) is in `docs/STORY_NOTES.md` under "Questions for Erik". This section only records what's been answered.

Answered on Dec 14, 2026 (t2404u): tone (see section 2b), Jin (Tetsu was under Jin), Sota (Arai Sota; Arai is the family name).

1. **Ch3–Ch5 outline.** Still being worked out with Erik. Until then, treat the existing Kitsune Bay / Hakuen / "Chapter Four: the Elders are coming" text as unconfirmed.
2. **Hidden secrets and twists.** None yet (Erik, Dec 14, 2026). Possible threads to raise later: the Elders, the warm spare Kitsune BOY, what the released dark is doing, and why the Flame chose Ryo (L22733).
3. **Hard rules per character.** None yet beyond the existing decisions: Ryo never joins a gang in spirit; Aoi and Genji never lean toward a crew; Flip never sides with Ryo; nobody reports to the nurse.
4. **Kagerō's origin:** an open planning thread, still being mapped out with Erik (Dec 14, 2026, t2407u). Tracked in `docs/STORY_NOTES.md`.

---

## Plain language (Erik, Dec 14, 2026, t2466u / t2467u)

All dialogue and player-facing UI text uses clear, everyday words. **Old-fashioned, archaic or obscure terms are banned** (for example *chit*, *vig*, *tithe*, *penance*, ledger-speak). **Modern terms and slang are fine** (for example "Edge" in the casino stays as it is). If a word would make a regular player stop and wonder what it means, use the plain one ("clean win", not "chit"; "toll", not "step owed").

- **Genji is exempt by default.** Any other special character gets an exception only if Erik grants it (record the date and the name here and in EXEMPT_SPEAKERS of the checker).
- **Check:** `python3 tools/story_check/jargon_check.py` reads every prose string in index.html, skips Genji's lines, and FAILS on a banned word (the list is WORDS in the script; add a word when Erik flags one). WATCH is empty: 'ledger' is a modern word and allowed (Erik, Dec 14, 2026).
- Run it with the other release checks (docs/RELEASE_CHECKLIST.md) and before showing Erik any new text. Stakes systems (Lift, Tab, House, Toll, Game Center) follow the same rule for chips, recaps and Aoi/Ryo lines.

---

## 11. TODO (fill in from the game text, never invent)
- Ch2 route scenes in full for Nails, Jin, Gōda and Masa, the casino/Tetsu section, the Tower floors and the Ch2 ending text.
- Kame-jii's lines; final per-street resident voices after GGD-320.
- Per-student voices for Ch1; Saeki, Kurata and Bando sample lines.
- Kaneda's and Tsuge's Tower roles in detail.
- ~~Confirm "Minato" as a character~~ Closed: Minato is a place name only (Erik canon, Dec 14, 2026).

## Death / taken list (GG-419, Ernest, Dec 30, 2026)
Characters who are taken or die in the story. After the listed event they must never appear alive anywhere (People Standard, life-state rule). Checked by `tools/people_check/life_state_check.py`.

| Character | Event | Story flag after the event | Must not appear alive after |
|---|---|---|---|
| Ota | Gouki's raid on the Nurse's Office: Gouki drains him in the lower cot | `SAVE.sc.raid` set; `SAVE.sc.rdDead === 'ota'` | The raid. He stays in the lower cot until then; afterwards the cot is empty and the Class 1-A `OTA_NPC` no longer spawns. |

## Changelog
- 2026-12-14: first draft (GGD-373).
- 2026-12-14: added Erik's t2404u answers: the tone rule, Jin over Tetsu, Arai Sota. Contradictions 1 and 4 are resolved; open questions trimmed.
- 2026-12-14: Ryo's hard Yusuke voice rule (t2405u); his quips are the only humor.
- 2026-12-14: Minato is a place name only; Kagerō's origin is an open planning thread; added STORY_NOTES.md as the working draft (t2407u).
- 2026-12-14: Ryo's quips are a coping mechanism under pressure, never mockery of the deaths (t2406u).
- 2026-12-14: GGD-380 text pass: contradictions 2, 3, 4, 5, 6 and 10 fixed in the game text; 7 checked (not reachable); 11 (Riders teal #1f7a72) resolved.
- 2026-12-14: §7b: Erik approved the eating games (3:08 PM ET); they are recorded as the model for food and drink minigames (GGD-378).
- 2026-12-14: Plain language rule (t2466u, t2467u): old or obscure words banned, modern terms and slang allowed, Genji exempt; tools/story_check/jargon_check.py added; Nails "chit" became "clean win".
- 2026-12-29: §7c: Final Fantasy X voice acting rule (t6278u–t6280u): story scenes voiced, optional looks, repeat talks and chatter silent; borderline passes and the tutorial exception (Fight B) listed.
- 2026-12-30: Death / taken list added (GG-419): Ota, drained in Gouki's Nurse's Office raid, never appears alive afterwards.
