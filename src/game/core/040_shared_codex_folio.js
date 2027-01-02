/* ===== GGD-414: revamped Codex (CODEX2_DATA.js + CODEX2_UI.js) ===== */
/* CODEX2_DATA.js  (GGD-414 Phase 1 prep; drop-in for wt/index.html, see CODEX2_SPEC.md)
 *
 * The ONLY hand-written Codex table. Everything else (names, portraits, HP, level, cards, prices, status,
 * who lives where) is read live from the game's own tables by the Codex module, so a balance change or a
 * rename can never leave the Codex wrong.
 *
 * One line per Codex row:
 *   id: { tab, ch, group, role, blurb, hint, [name], [pt], [rooms], [people], [unlock], [icon] }
 *   tab    'people' | 'enemies' | 'places' | 'items' | 'guide'
 *   ch     1 | 2   (Ch3 rows are not written yet; they stay hidden until Ch3 starts)
 *   group  the group header inside the tab (and its sub-filter pill)
 *   role   one plain line under the name
 *   blurb  2 to 3 short sentences, plain language, no numbers that live data already shows (HP, %, yen)
 *   hint   the gold "Unlock:" line a locked row shows; it never names the person or place
 *   name   only when the live name is a placeholder ("???", "Nurse") or there is no live name at all
 *   rooms  places only: every room or street room this row covers (entering any of them unlocks it)
 *   people places only: named crowd people with no portrait, shown as name chips ("People here")
 *   unlock how the generic hooks unlock it: 'fight' | 'talk' | 'room' | 'street' | 'item' | 'tip' | 'learn' | 'chapter'
 *
 * Rules (docs/CODEX_STANDARD.md, enforced by tools/codex_check): no "emblem"; Minato only as a place name;
 * Arai Sota (family name first); the game is The Blade and the Flame; "medallion" for the boss tokens;
 * macrons in player-facing names; the Bond screen is Menu → Player → Bond.
 */
var CODEX2 = {
  /* =============================== PEOPLE · Chapter 1 =============================== */
  ryo: { tab: 'people', ch: 1, group: 'Party', unlock: 'chapter', name: 'Ryo Kazan', role: 'The Flame · the Worst Student', blurb: 'A transfer delinquent who hits first and asks later. He can see the dark smoke that most people cannot, and the fire in his fists answers it.', hint: 'Always with you.' },
  aoi: { tab: 'people', ch: 1, group: 'Party', unlock: 'chapter', name: 'Aoi Hayase', role: 'The Blade · Warden heir', blurb: 'Her family keeps the school shrine and its broken seal stone. She sets the pace, reads enemy tells, and fights with a katana.', hint: 'Always with you.' },
  nurse: { tab: 'people', ch: 1, group: 'Allies', unlock: 'talk', name: 'Shiraishi-sensei', role: 'School nurse', blurb: 'Sharp, careful, and braver than she thinks. Her office is your base in Chapter 1, and she patches up everyone you bring her.', hint: 'Find the Nurse’s Office.' },
  warden1: { tab: 'people', ch: 1, group: 'Wardens', unlock: 'talk', role: 'Holds the shrine', blurb: 'One of the three Wardens who stay behind at the school shrine. He keeps the grounds safe so Ryo and Aoi can go.', hint: 'Meet the Wardens at the shrine.' },
  warden2: { tab: 'people', ch: 1, group: 'Wardens', unlock: 'talk', role: 'Watches the stone', blurb: 'A Warden who guards the broken seal stone. Calm, steady, and not easily rattled.', hint: 'Meet the Wardens at the shrine.' },
  warden3: { tab: 'people', ch: 1, group: 'Wardens', unlock: 'talk', role: 'Keeps watch', blurb: 'The Warden who sends you to Genji Kurogane’s boxing gym in the city. Her last word: tell him the gray coat walks.', hint: 'Meet the Wardens at the shrine.' },
  ota: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Art student', blurb: 'The first student Ryo and Aoi carry to the nurse. He keeps saying he is getting better.', hint: 'Help the student in the hallway.' },
  s_boy: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'First-year · the tipster', blurb: 'Arai Sota, a quiet first-year who lives in his headphones and his Kitsune BOY. He tips Ryo off and wants a rematch.', hint: 'Someone in the Nurse’s Hallway has a handheld.' },
  s_pony: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Silent Study regular', blurb: 'Sota’s seatmate. She keeps a quiet ledger of favours owed and plays the handheld the patient way.', hint: 'Free the Library.' },
  kenta: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Library student', blurb: 'Ishida Kenta, held in the Library stacks. He has a side job for you once he is free.', hint: 'Search the Library stacks.' },
  yuto: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Track team runner', blurb: 'Sakai Yuto keeps walking because standing still lets the hum back in. He plays Kaze Tenma to see who plays the hero better.', hint: 'Free the Library.' },
  hina: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Library student', blurb: 'Nishino Hina, one of the students the Library held. She remembers the quiet rules too well.', hint: 'Free the Library.' },
  mio: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Library student', get blurb() { return mzUi('Takeda Mio, a regular of the Library reading rooms, freed when Mizuno falls.', 'Takeda Mio, a regular of the Library reading rooms, freed along with the other Library students.'); }, hint: 'Free the Library.' },
  kaede: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Art & Music Wing potter', blurb: 'Hoshino Kaede works the Ceramics Studio. The drum held her until Ryo and Aoi broke the beat.', hint: 'Free the Art & Music Wing.' },
  riku: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Art & Music Wing student', blurb: 'Ono Riku, one of the studio students held by the Wall of Sound. He has a side job once he is free.', hint: 'Free the Art & Music Wing.' },
  aya: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Art & Music Wing student', blurb: 'Kimura Aya, a studio student from the Art & Music Wing. She asks for help once the murals are back on tempo.', hint: 'Free the Art & Music Wing.' },
  art_stu: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Print Studio first-year', blurb: 'Fujii Kaito runs zines off the old press, ink to his elbows. He never stops telling people how much he owes Ryo and Aoi.', hint: 'Free the Print Studio.' },
  cafe_stu: { tab: 'people', ch: 1, group: 'Students', unlock: 'talk', role: 'Lunch-line first-year', blurb: 'Taniguchi Haru works the cafeteria line for free lunches. He plays Ironclad: slow, heavy, and impossible to push around.', hint: 'Free the Cafeteria.' },
  glitch: { tab: 'people', ch: 1, group: 'Kitsune BOY challengers', unlock: 'talk', role: 'Shady handheld modder', blurb: 'Kōno “Glitch” mods handhelds behind the stall wall in the Storehouse Showers. Beat him and he hands over his debug build.', hint: 'Beat every other handheld player first.' },
  ovs: { tab: 'people', ch: 1, group: 'Gouki’s side', unlock: 'talk', role: 'Print Studio overseer', blurb: 'Runs the Print Studio for the drumline captain and wants every stack perfect for Daimon.', hint: 'Explore the Art & Music Wing.' },
  pacer: { tab: 'people', ch: 1, group: 'Gouki’s side', unlock: 'talk', role: 'Track team pacer', blurb: 'Keeps the heat sheet for Bando in the Sports Storehouse. If your name is not on it, he scratches you.', hint: 'Explore the Sports Storehouse.' },
  gkenf: { tab: 'people', ch: 1, group: 'Gouki’s side', unlock: 'talk', role: 'Council enforcer', blurb: 'One of Gouki’s student-council enforcers in the gym. He tells Ryo he is on the list too.', hint: 'Walk into Gouki’s gym.' },

  /* =============================== PEOPLE · Chapter 2 =============================== */
  kurogane: { tab: 'people', ch: 2, group: 'Allies', unlock: 'talk', role: 'Boxing coach · your Chapter 2 base', blurb: 'Genji runs the Kurogane Boxing Gym and knew Aoi’s family. Terse and hard to impress, he trains Ryo after Ban beats him and teaches the gang’s techniques.', hint: 'Find the boxing gym the Wardens told you about.' },
  tsukikage: { tab: 'people', ch: 2, group: 'Allies', unlock: 'talk', role: 'Herbalist', blurb: 'Dry and brusque, she runs the Tsukikage Herbal Apothecary. She sells seeds, grows herbs in her pots, and teaches you to brew the Kampo Potion.', hint: 'Find the apothecary in Kitsune-Chūō.' },
  npc_attendant: { tab: 'people', ch: 2, group: 'Allies', unlock: 'talk', role: 'Central Station attendant', blurb: 'Runs the train back to Kitsune Ridge and never leaves his post. He also keeps a fence’s rack for the Syndicate side.', hint: 'Talk to the station staff.' },
  informant: { tab: 'people', ch: 2, group: 'Allies', unlock: 'talk', role: 'Minato-sō Street regular', blurb: 'Taro hangs around the canal boardwalk and hears everything. He was the one who said it first: four bosses, four corners.', hint: 'Talk to the man on Minato-sō Street.' },
  fc_kame: { tab: 'people', ch: 2, group: 'Allies', unlock: 'talk', name: 'Kame-jii', role: 'The old noodle man', blurb: 'Kame-jii keeps his noodle cart by the Kissa Gekko wall. He shows how sick the town is, and Ryo keeps thinking back to him.', hint: 'Look for the noodle cart on Nails’ ground.' },
  npc_stall: { tab: 'people', ch: 2, group: 'Allies', unlock: 'talk', role: 'Coin Laundry counter', blurb: 'Rei runs the Coin Laundry counter and stitches long coats by hand. Baskets pile up while you are out, and folding them pays.', hint: 'Visit the Coin Laundry.' },
  npc_courier: { tab: 'people', ch: 2, group: 'Allies', unlock: 'talk', role: 'Stallkeeper on Bath Row', blurb: 'Stallkeep Hana carries Dr. Tsukikage’s kampo roots. When a crew kicks her bundle off the cart, the tea runs out.', hint: 'Talk to the stallkeeper on Bath Row.' },
  npc_clerk: { tab: 'people', ch: 2, group: 'Allies', unlock: 'talk', role: 'Shōtengai fence', blurb: 'Mina works one post in Nails’ ground on the Shōtengai. She sells the jacket the Punks look past.', hint: 'Talk to the clerk on the Shōtengai.' },
  npc_ramen: { tab: 'people', ch: 2, group: 'Allies', unlock: 'talk', role: 'Old ramen man', blurb: 'Old Man Tetsuo lives out on the North-East Blocks. His Stolen Ledger job starts with him.', hint: 'Talk to the old man on the North-East Blocks.' },
  npc_fence: { tab: 'people', ch: 2, group: 'Fences', unlock: 'talk', role: 'Fence on the Neon Strip', blurb: 'Hachi sells what fell off a truck and gives free fight advice about whoever runs the block.', hint: 'Find the fences on the Neon Strip.' },
  npc_fence2: { tab: 'people', ch: 2, group: 'Fences', unlock: 'talk', role: 'Fence on the Neon Strip', blurb: 'Moku knows how every boss throws a string and tells you how to cut it short.', hint: 'Find the fences on the Neon Strip.' },
  npc_fence3: { tab: 'people', ch: 2, group: 'Fences', unlock: 'talk', role: 'Fence on the Neon Strip', blurb: 'Sora, the third fence on the Strip. Not the Warden: a different Sora with a different trade.', hint: 'Find the fences on the Neon Strip.' },
  jr_chip: { tab: 'people', ch: 2, group: 'Crew people', unlock: 'talk', role: 'Jin’s runner', blurb: 'Chip runs messages for Jin and keeps count of everything. He runs, he does not fight.', hint: 'Get close to Jin’s crew.' },
  j6_dealer: { tab: 'people', ch: 2, group: 'Crew people', unlock: 'talk', role: 'Jin’s door man', blurb: 'Ogata keeps the door for Jin and explains the house rates very politely. The strip owners sign anyway.', hint: 'Get close to Jin’s crew.' },
  j6_kanzaki: { tab: 'people', ch: 2, group: 'Crew people', unlock: 'talk', role: 'Syndicate man at Karaoke Kitsune', blurb: 'Kanzaki books a karaoke booth by the month and does business between songs. He does not like his door opened.', hint: 'Find out who books the VIP booth.' },
  nq_sada: { tab: 'people', ch: 2, group: 'Crew people', unlock: 'talk', role: 'Masa’s dispatcher', blurb: 'Sada runs the Quay garage board for the Riders. Freight only: if you are not on the board, you are not getting in.', hint: 'Visit the Quay garage.' },
  n13sb: { tab: 'people', ch: 2, group: 'Crew people', unlock: 'talk', role: 'Shopkeeper under Nails', blurb: 'Sabu pays Nails’ toll and keeps telling him the shops are slow.', hint: 'Watch Nails collect.' },
  nq_depclk: { tab: 'people', ch: 2, group: 'Depot', unlock: 'talk', role: 'Depot clerk', blurb: 'Endō keeps the time clock at the Subway Freight Depot. Nobody ever looks at him, so he sees everything.', hint: 'Get inside the freight depot.' },
  ns_hire_hiro: { tab: 'people', ch: 2, group: 'Depot', unlock: 'talk', role: 'Depot mechanic', blurb: 'Hiro fixes the forklifts and the lift. Masa’s crew tied him up for talking, and he knows how to get the freight lift running.', hint: 'Search the depot’s back rooms.' },
  ns_kenta: { tab: 'people', ch: 2, group: 'Depot', unlock: 'talk', role: 'The boy in the cold store', blurb: 'Kenta is kept in the depot cold store between runs. Endō is the only one who talks to him.', hint: 'Search the depot’s cold store.' },
  ns_hire_taki: { tab: 'people', ch: 2, group: 'Depot', unlock: 'talk', role: 'Depot hand', blurb: 'Taki works the night shift at the Subway Freight Depot and got caught in Masa’s crackdown.', hint: 'Search the depot’s back rooms.' },
  ns_hire_jun: { tab: 'people', ch: 2, group: 'Depot', unlock: 'talk', role: 'Depot hand', blurb: 'Jun works the night shift at the Subway Freight Depot and got caught in Masa’s crackdown.', hint: 'Search the depot’s back rooms.' },
  nq_udon: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Kitsune Udon', blurb: 'Oda-san runs Kitsune Udon and never steps outside it. Sit at the counter and order.', hint: 'Eat at the udon shop.' },
  nq_mech: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Machi Motors', blurb: 'Machi runs the motor shop: cold cans in the fridge, bike parts not for kids.', hint: 'Visit the motor shop.' },
  nq_clerk: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Kitsune Hotel front desk', blurb: 'Ms. Kanda works the hotel desk on Hotel Row. She knows every guest who came in late.', hint: 'Visit the hotel on Hotel Row.' },
  nq_bandai: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Bathhouse front counter', blurb: 'Old Sato sits the bathhouse counter. He cannot heat the tubs while a crew holds the house.', hint: 'Visit the bathhouse.' },
  nq_tome: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Bathhouse staff side', blurb: 'Tome-baa sat the bathhouse counter for decades and wiped Gōda’s nose when he was small. She remembers the man he used to be.', hint: 'Find the bathhouse staff side.' },
  nq_dagashi: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Dagashi shop, Wagashi Row', blurb: 'Grandma Fumi runs the sweet shop on Wagashi Row and has seen every crew come and go.', hint: 'Talk to the sweet shop lady on Wagashi Row.' },
  nq_drug: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Ono Drugstore, West Side Street', blurb: 'Pharmacist Ono sells tape and gauze when the shelves are stocked.', hint: 'Talk to the pharmacist on West Side Street.' },
  nq_books: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Used books, East Canal Bridge', blurb: 'Mr. Hon sells old fight manuals from his stall on the bridge. Some of them even work.', hint: 'Talk to the bookseller on East Canal Bridge.' },
  nq_gacha: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Gacha Corner', blurb: 'The Gacha Kid minds the capsule machines. Every capsule is a card.', hint: 'Find the capsule machines.' },
  nq_chiyo: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Chiyo Wagashi', blurb: 'Chiyo just bakes. She does not want a war on her step, but the crews bring one anyway.', hint: 'Visit the wagashi shop.' },
  nq_hase: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Hase Repair', blurb: 'Hase fixes bikes and lives inside his shop. He sells tape and gauze for dressings.', hint: 'Visit the repair shop on Minato-sō Street.' },
  nq_mori: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Minato-sō manager', blurb: 'Mori-san keeps the Minato-sō lobby and the kettle. The bikes rolling through at night are wearing her down.', hint: 'Visit the Minato-sō lobby.' },
  nq_kaji: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Funayado boathouse', blurb: 'Kaji keeps the Funayado on the water. Masa’s watch starts at his stairs.', hint: 'Visit the boathouse on the quay.' },
  nq_bunta: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Depot Approach yard road', blurb: 'Bunta works the yard road on Depot Approach and shouts when the Riders come up the quay.', hint: 'Talk to the man on Depot Approach.' },
  j6_tetsuo: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Ramen Kitsuneya cook', blurb: 'Mr. Hamada keeps the broth on from noon. Sit, eat, and do not start anything in his shop.', hint: 'Eat at the ramen shop.' },
  j6_ponta: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Izakaya Tanuki owner', blurb: 'Ponta runs the izakaya counter. Small plates, small prices, hot grill.', hint: 'Eat at the izakaya.' },
  n13gk: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Kissa Gekko owner', blurb: 'Mr. Gekko runs the coffee shop and has no time for you. Whichever boss holds his block, he pays.', hint: 'Visit the coffee shop.' },
  j6_sayo: { tab: 'people', ch: 2, group: 'Shopkeepers', unlock: 'talk', role: 'Karaoke Kitsune front desk', blurb: 'Sayo books the booths. One regular books the VIP room by the month, and she would rather you did not knock.', hint: 'Visit the karaoke bar.' },
  nq_nao: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Minato-sō tenant', blurb: 'Nao works nights and just wants to sleep before the next shift.', hint: 'Visit the Minato-sō lobby.' },
  nq_haru: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Minato-sō kid', blurb: 'Haru lives at Minato-sō and stays off the stairs when the bikes come.', hint: 'Visit the Minato-sō lobby.' },
  dk_toku: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Minato-sō Street', blurb: 'Tokuzō-san is an old regular of Minato-sō Street.', hint: 'Talk to the old man on Minato-sō Street.' },
  gs_ueda: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Shop owner, West Side Street', blurb: 'Mrs. Ueda kept her shop when the deeds started changing hands, and she wants you to hear it.', hint: 'Talk to the shop owners on West Side Street.' },
  gs_saito: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Shop owner, West Side Street', blurb: 'Saito and his partner are both still on the sign. He is grateful.', hint: 'Talk to the shop owners on West Side Street.' },
  gs_naka: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Watchmaker, West Side Street', blurb: 'Mr. Nakamura has fixed watches for decades and nearly signed them away for a bath.', hint: 'Talk to the shop owners on West Side Street.' },
  gs_hirata: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Shop owner, Bath Row', blurb: 'Mr. Hirata signed his shop over to pay the bathhouse water bill. Now he wants his deed back.', hint: 'Find the man waiting at the bathhouse.' },
  c2r_ikeda: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Retired tobacconist, Chūō Shōtengai', blurb: 'Mr. Ikeda sold tobacco on the Shōtengai for most of his life and still keeps his spot by the wall.', hint: 'Talk to the residents of the Shōtengai.' },
  c2r_kubo: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Retired teacher, Wagashi Row', blurb: 'Mr. Kubo taught for years and still talks like he is grading you.', hint: 'Talk to the residents of Wagashi Row.' },
  c2r_midori: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Flower seller, East Canal Bridge', blurb: 'Midori sells flowers on the bridge, whoever runs it this week.', hint: 'Talk to the residents of East Canal Bridge.' },
  c2r_isamu: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Fishmonger, Minato-sō Street', blurb: 'Isamu sells fish on Minato-sō Street and keeps an eye on the bikes.', hint: 'Talk to the residents of Minato-sō Street.' },
  c2r_tsuneo: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Net fisherman, South Quay', blurb: 'Tsuneo mends nets on the South Quay and knows the water.', hint: 'Talk to the residents of the South Quay.' },
  c2r_fuyuko: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Ferry ticket clerk, South Quay', blurb: 'Fuyuko sells ferry tickets on the South Quay and notices who never buys one.', hint: 'Talk to the residents of the South Quay.' },
  c2r_tamura: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Night watchman, Depot Approach', blurb: 'Mr. Tamura watches the depot road at night and sees the freight that should not be there.', hint: 'Talk to the residents of Depot Approach.' },
  c2r_noguchi: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Retired postman, Kitsune Udon Corner', blurb: 'Mr. Noguchi delivered every letter on these streets once. He still knows every door.', hint: 'Talk to the residents of Kitsune Udon Corner.' },
  c2r_fujita: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Seamstress, Kitsune Udon Corner', blurb: 'Mrs. Fujita takes in sewing on the udon corner.', hint: 'Talk to the residents of Kitsune Udon Corner.' },
  c2r_yumi: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Hairdresser, West Side Street', blurb: 'Yumi cuts hair on West Side Street and hears all the gossip first.', hint: 'Talk to the residents of West Side Street.' },
  c2r_chie: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Hotel housekeeper, Hotel Row', blurb: 'Chie cleans rooms on Hotel Row and knows which ones stay locked.', hint: 'Talk to the residents of Hotel Row.' },
  c2r_masuda: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Taxi driver, Hotel Row', blurb: 'Mr. Masuda waits for fares on Hotel Row. Fewer people ride after dark now.', hint: 'Talk to the residents of Hotel Row.' },
  c2r_shige: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Retired carpenter, The West Wall', blurb: 'Old Shige built half the shopfronts on this side of town.', hint: 'Talk to the residents of The West Wall.' },
  c2r_tomoko: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Night nurse, The West Wall', blurb: 'Tomoko walks home from the night shift along The West Wall.', hint: 'Talk to the residents of The West Wall.' },
  c2r_kenzo: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Retired bath stoker, Bath Row', blurb: 'Old Kenzo kept the bathhouse fires lit for years. He knows what the boiler should sound like.', hint: 'Talk to the residents of Bath Row.' },
  c2r_kazuki: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Bike courier, Chūō-dōri', blurb: 'Kazuki rides parcels up and down Chūō-dōri, fast and late.', hint: 'Talk to the residents of Chūō-dōri.' },
  c2r_kobayashi: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Laundromat owner, Chūō-dōri', blurb: 'Mrs. Kobayashi owns a laundromat on Chūō-dōri and counts her coins twice.', hint: 'Talk to the residents of Chūō-dōri.' },
  c2r_akio: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Street musician, East Side Street', blurb: 'Akio plays for coins on East Side Street.', hint: 'Talk to the residents of East Side Street.' },
  c2r_sayaka: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Office worker, East Side Street', blurb: 'Sayaka walks home late from the office on East Side Street.', hint: 'Talk to the residents of East Side Street.' },
  c2r_arisa: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Konbini night clerk, North-East Blocks', blurb: 'Arisa works the night counter at the corner store and sees every crew that comes in for cigarettes.', hint: 'Talk to the residents of the North-East Blocks.' },
  c2r_toshi: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Arcade repairman, The Neon Strip', blurb: 'Toshi fixes cabinets on the Neon Strip and knows which machines are rigged.', hint: 'Talk to the residents of the Neon Strip.' },
  c2r_rina: { tab: 'people', ch: 2, group: 'Residents', unlock: 'talk', role: 'Bar flyer girl, The Neon Strip', blurb: 'Rina hands out bar flyers on the Neon Strip every night.', hint: 'Talk to the residents of the Neon Strip.' },
  hc2_mayu: { tab: 'people', ch: 2, group: 'Shōnen Showdown players', unlock: 'talk', role: 'Zoner · Kissa Gekko', blurb: 'Hoshino Mayu sketches everyone who sits in the coffee shop. She plays Blue Lotus and keeps you at a distance.', hint: 'Someone in the coffee shop has a handheld.' },
  hc2_gen: { tab: 'people', ch: 2, group: 'Shōnen Showdown players', unlock: 'talk', role: 'Grappler · Chiyo Wagashi', blurb: 'Ishida Gen poured concrete for decades. Grabbing, he says, is honest work.', hint: 'Someone in the wagashi shop has a handheld.' },
  hc2_koji: { tab: 'people', ch: 2, group: 'Shōnen Showdown players', unlock: 'talk', role: 'Turtle · Kitsune Udon', blurb: 'Nakamura Kōji does spreadsheets all day and blocks all night. Oda-san keeps his stool for him.', hint: 'Someone at the udon counter has a handheld.' },
  hc2_dash: { tab: 'people', ch: 2, group: 'Shōnen Showdown players', unlock: 'talk', role: 'Rushdown · Ramen Kitsuneya', blurb: 'Sugimoto “Dash” Daisuke is a delivery rider with two minutes until his next drop. He plays the same way.', hint: 'Someone at the ramen counter has a handheld.' },
  hc2_hayami: { tab: 'people', ch: 2, group: 'Shōnen Showdown players', unlock: 'talk', role: 'Counter-puncher · Izakaya Tanuki', blurb: 'Hayami Shūzō waits at the izakaya bar. Patience, kid: the old men always wait.', hint: 'Someone at the izakaya bar has a handheld.' },
  tn_emi: { tab: 'people', ch: 2, group: 'Shōnen Showdown players', unlock: 'talk', role: 'Showboat · Karaoke Kitsune', blurb: 'Sakuraba Emi plays between sets. Booth 2 is hers after this drink.', hint: 'Someone at the karaoke bar has a handheld.' },
  j6_gamer: { tab: 'people', ch: 2, group: 'Game Center challengers', unlock: 'talk', name: 'The Regular', role: 'Runs the cabinet tournament', blurb: 'The Regular runs the Shōnen Showdown bracket at the Neon Game Center. Win it and the tokens are at the prize counter.', hint: 'Visit the Neon Game Center.' },
  tn_shin: { tab: 'people', ch: 2, group: 'Game Center challengers', unlock: 'talk', role: 'The kid on the cabinet', blurb: 'Ōta Shin is twelve and sure the fighter cabinet is his. He mashes every button at once because it has worked so far.', hint: 'Play the fighter cabinet.' },
  tn_takeru: { tab: 'people', ch: 2, group: 'Game Center challengers', unlock: 'talk', role: 'Top of the board', blurb: 'Mizushima Takeru holds the top score at the Neon Game Center and plays like he means to keep it.', hint: 'Climb the cabinet bracket.' },
  tn_nene: { tab: 'people', ch: 2, group: 'Game Center challengers', unlock: 'talk', role: 'Bracket player', blurb: 'Ōshiro Nene, one of the regulars in the cabinet tournament.', hint: 'Climb the cabinet bracket.' },
  tn_gan: { tab: 'people', ch: 2, group: 'Game Center challengers', unlock: 'talk', role: 'Bracket player', blurb: 'Tsukada Gan, a heavy-handed regular in the cabinet tournament.', hint: 'Climb the cabinet bracket.' },
  tn_ren: { tab: 'people', ch: 2, group: 'Game Center challengers', unlock: 'talk', role: 'Bracket player', blurb: 'Kirishima Ren, a regular in the cabinet tournament.', hint: 'Climb the cabinet bracket.' },
  tn_kyoko: { tab: 'people', ch: 2, group: 'Game Center challengers', unlock: 'talk', role: 'Bracket player', blurb: 'Hanamura Kyōko, a regular in the cabinet tournament.', hint: 'Climb the cabinet bracket.' },
  tn_jun: { tab: 'people', ch: 2, group: 'Game Center challengers', unlock: 'talk', role: 'Semifinal', blurb: 'Kurosawa “Rewind” Jun waits in the semifinal and reads your habits back at you.', hint: 'Reach the semifinal.' },
  tn_max: { tab: 'people', ch: 2, group: 'Game Center challengers', unlock: 'talk', role: 'Tournament final · the cheater', blurb: 'Arisaka Jō “MAX” plays the final and does not play fair.', hint: 'Reach the final.' },

  /* =============================== ENEMIES · Chapter 1 =============================== */
  gouki: { tab: 'enemies', ch: 1, group: 'Chapter boss', unlock: 'fight', role: 'Student Council President', blurb: 'Gouki Daimon was never possessed. He made a deal, broke the shrine seal stone for a medallion, and drains the students in the bleachers to keep getting back up.', hint: 'Face the council president in his gym.' },
  mb_lib: { tab: 'enemies', ch: 1, group: 'Relay sub-bosses', unlock: 'fight', get role() { return mzUi('Mizuno the Librarian · the Library', 'The Librarian · the Library'); }, blurb: 'The library committee head, held by a crack Gouki cut under the archive. Quiet, or he reads your name.', hint: 'Reach the heart of the Library.' },
  mb_art: { tab: 'enemies', ch: 1, group: 'Relay sub-bosses', unlock: 'fight', role: 'Mai the Drum Captain · Art & Music Wing', blurb: 'Kurosawa Mai leads the drumline. Get on the beat, or get out.', hint: 'Break the Wall of Sound.' },
  mb_cafe: { tab: 'enemies', ch: 1, group: 'Relay sub-bosses', unlock: 'fight', role: 'Kurata the Cafe King · the Cafeteria', blurb: 'Kurata Tetsu, head server and Gouki’s oldest friend, the first one he fed to it. Nobody leaves hungry.', hint: 'Get into the Dining Hall.' },
  mb_field: { tab: 'enemies', ch: 1, group: 'Relay sub-bosses', unlock: 'fight', role: 'Bando the Track Captain · Sports Storehouse', blurb: 'Bando Rikiya sets the lap toll and pays it with other kids. Lane fee is due.', hint: 'Win the heats in the Sports Storehouse.' },
  hall_mon: { tab: 'enemies', ch: 1, group: 'Mini-bosses', unlock: 'fight', role: 'Possessed prefect · Art & Music Wing', blurb: 'Hall Monitor Saeki wears the red armband and writes everyone up. Running in the halls is a fight.', hint: 'Run in the wrong hallway.' },
  bully1: { tab: 'enemies', ch: 1, group: 'School delinquents', unlock: 'fight', role: 'Possessed delinquent', blurb: 'A Hothead with purple eyes who swings first. The most common fight on campus.', hint: 'Fight the delinquents on campus.' },
  bully2: { tab: 'enemies', ch: 1, group: 'School delinquents', unlock: 'fight', role: 'Possessed delinquent', blurb: 'A Bruiser who stacks Guard and waits for you to tire. Guard breakers crack him open.', hint: 'Fight the delinquents on campus.' },
  bully3: { tab: 'enemies', ch: 1, group: 'School delinquents', unlock: 'fight', role: 'Possessed delinquent', blurb: 'A Sukeban who runs her corner of the school like a gang. Quick and mean.', hint: 'Fight the delinquents on campus.' },
  bully4: { tab: 'enemies', ch: 1, group: 'School delinquents', unlock: 'fight', role: 'Possessed delinquent', blurb: 'Shun, a delinquent the dark has fully taken over.', hint: 'Fight the delinquents on campus.' },
  tut1: { tab: 'enemies', ch: 1, group: 'Possessed students', unlock: 'fight', role: 'Possessed student', blurb: 'Tanaka Kenji, one of the first three students the dark took. Whether he walks away depends on how the gym fight goes.', hint: 'Start Chapter 1.' },
  tut2: { tab: 'enemies', ch: 1, group: 'Possessed students', unlock: 'fight', role: 'Possessed student', blurb: 'Mori Kenta, one of the first three students the dark took. Gouki pulls him down in his fight.', hint: 'Start Chapter 1.' },
  tut3: { tab: 'enemies', ch: 1, group: 'Possessed students', unlock: 'fight', role: 'Possessed student', blurb: 'Kimura Goro, one of the first three students the dark took. Ryo’s fist of flame lands on him first.', hint: 'Start Chapter 1.' },
  drum: { tab: 'enemies', ch: 1, group: 'Possessed students', unlock: 'fight', role: 'Possessed drummer · Art & Music Wing', blurb: 'A drumline boy who keeps the beat for the captain, held by the Wall of Sound.', hint: 'Explore the Art & Music Wing.' },
  paint: { tab: 'enemies', ch: 1, group: 'Possessed students', unlock: 'fight', role: 'Possessed painter · Art & Music Wing', blurb: 'An art club girl painting the same mural over and over, held by the drum.', hint: 'Explore the Art & Music Wing.' },
  hollow: { tab: 'enemies', ch: 1, group: 'Possessed students', unlock: 'fight', role: 'Drained student', blurb: 'Gray face, empty eyes. Something has been feeding on this one.', hint: 'Look for what Gouki left behind.' },

  /* =============================== ENEMIES · Chapter 2 =============================== */
  c2_boss: { tab: 'enemies', ch: 2, group: 'Final boss', unlock: 'fight', name: 'Kagerō', role: 'The Man on the Roof', blurb: 'Centuries old and patient. He runs the Chapter 2 cell of the Gray Wardens from the Central Tower roof shrine, and he knew the first Warden.', hint: 'Climb to the top of the Central Tower.' },
  mb2_arcade: { tab: 'enemies', ch: 2, group: 'Four Corners bosses', unlock: 'fight', role: 'Punks · Ginko Shōtengai Arcade', blurb: 'Nails Kuroda runs the south-west like a toll road: cream jacket, leopard shirt, punch perm. He teaches Alley Cat if you back his crew.', hint: 'Reach Nails’ arcade.' },
  mb2_game: { tab: 'enemies', ch: 2, group: 'Four Corners bosses', unlock: 'fight', role: 'Syndicate · Neon Game Center', blurb: 'High-Score Jin rigs every machine on his floor and owns the debts of everyone who plays. Nobody forces anybody; they feed it themselves.', hint: 'Reach the Neon Game Center’s back room.' },
  mb2_sento: { tab: 'enemies', ch: 2, group: 'Four Corners bosses', unlock: 'fight', role: 'Hustlers · Kitsune-no-Yu', blurb: 'Gōda Daizō heated the bathhouse water for forty years. Now the medallion keeps the fire lit, and the steam runs purple.', hint: 'Get past the bathhouse door.' },
  mb2_depot: { tab: 'enemies', ch: 2, group: 'Four Corners bosses', unlock: 'fight', role: 'Riders · Subway Freight Depot', blurb: 'Foreman Masa runs night freight under the canal: gray crates, no questions. Freed, he wonders why he was swinging at kids.', hint: 'Reach the bottom of the freight depot.' },
  enforcer: { tab: 'enemies', ch: 2, group: 'Rival', unlock: 'fight', role: 'The man in the gray coat', blurb: 'Ban Shigure trained at Genji’s gym once, then the coat paid better. He gave Gouki his medallion, took it back, and killed Sota. He keeps counts, not names.', hint: 'Go looking for the man in the gray coat.' },
  chinpira1: { tab: 'enemies', ch: 2, group: 'Lieutenants', unlock: 'fight', name: 'Punk Tetsu', role: 'Jin’s man · the ledger', blurb: 'The loud one in the aloha shirt from Club Kitsune. He handed out the medallions and kept the ledger. He works for Jin.', hint: 'Find the loud man from the station.' },
  n13flip: { tab: 'enemies', ch: 2, group: 'Lieutenants', unlock: 'fight', role: 'Nails’ lieutenant · the Hold', blurb: 'Flip sweet-talks you, steals the credit, and stays loyal to Nails. When he shows the red rag, brace: the strike is coming.', hint: 'Find Nails’ back rooms.' },
  c2_doorman: { tab: 'enemies', ch: 2, group: 'Lieutenants', unlock: 'fight', role: 'Gōda’s door man · Kitsune-no-Yu', blurb: 'Kaneda lets in members, family, and people Gōda owes money. He shells up behind Guard, so pierce the shell.', hint: 'Knock on the bathhouse door.' },
  c2_punk: { tab: 'enemies', ch: 2, group: 'Street crews', unlock: 'fight', role: 'Punks · Flurry Rusher', blurb: 'Nails’ crew in purple long coats. Fast strings, thin guard: counter the first hit and the rest never land.', hint: 'Fight the crew in purple long coats.' },
  c2_suit: { tab: 'enemies', ch: 2, group: 'Street crews', unlock: 'fight', role: 'Syndicate · Heavy-Guard Bruiser', blurb: 'Jin’s men in dark suits. They stack Guard and wait you out; guard breakers smash through.', hint: 'Fight the men in dark suits.' },
  c2_boso: { tab: 'enemies', ch: 2, group: 'Street crews', unlock: 'fight', role: 'Riders · Heavy-Guard Bruiser', blurb: 'Masa’s bōsōzoku riders. They hold the bridge and the quay and hit like the bikes they ride.', hint: 'Fight a Rider crew.' },
  c2_hustler: { tab: 'enemies', ch: 2, group: 'Street crews', unlock: 'fight', role: 'Hustlers · Flurry Rusher', blurb: 'Gōda’s runners. Quick hands and quicker feet, always one more hit in the string.', hint: 'Fight Gōda’s runners.' },
  c2_rider_loader: { tab: 'enemies', ch: 2, group: 'Crew specialists', unlock: 'fight', role: 'Crate hauler · Freight Depot', blurb: 'A Rider who carries the crates and swings like he is still carrying one.', hint: 'Fight inside the freight depot.' },
  c2_rider_mechanic: { tab: 'enemies', ch: 2, group: 'Crew specialists', unlock: 'fight', role: 'Wrench rider · Freight Depot', blurb: 'A Rider mechanic who never puts the wrench down.', hint: 'Fight inside the freight depot.' },
  c2_card_sharp: { tab: 'enemies', ch: 2, group: 'Crew specialists', unlock: 'fight', role: 'Back-room dealer · Club Kitsune', blurb: 'Deals the back-room tables at Club Kitsune and always has one more card than you.', hint: 'Fight in Club Kitsune’s back rooms.' },
  c2_bath_attendant: { tab: 'enemies', ch: 2, group: 'Crew specialists', unlock: 'fight', role: 'Towel man · Gōda’s bathhouse', blurb: 'Works the bathhouse floor for Gōda with a towel over his shoulder.', hint: 'Fight inside the bathhouse.' },
  c2_toll_lookout: { tab: 'enemies', ch: 2, group: 'Crew specialists', unlock: 'fight', role: 'Arcade spotter · Nails’ arcade', blurb: 'Watches the arcade approach for Nails and shouts the toll.', hint: 'Fight in Nails’ arcade.' },
  bouncer: { tab: 'enemies', ch: 2, group: 'Crew specialists', unlock: 'fight', role: 'Club Kitsune door', blurb: 'The Black-Suit Bouncer at Club Kitsune. You fail the dress code.', hint: 'Try the club door.' },
  hb_enf: { tab: 'enemies', ch: 2, group: 'Lucky 7 corner', unlock: 'fight', role: 'Heavy-Guard Bruiser · Lucky 7 corner', blurb: 'Holds the corner past Lucky 7. The dark sits on him like a second coat.', hint: 'Walk past Lucky 7 after dark.' },
  hb_guard: { tab: 'enemies', ch: 2, group: 'Lucky 7 corner', unlock: 'fight', role: 'Heavy-Guard Bruiser · Lucky 7 block', blurb: 'The lane guards who dropped Ryo on this corner the first time. They stack Guard; guard breakers smash through.', hint: 'Walk past Lucky 7 after dark.' },
  gw_hand: { tab: 'enemies', ch: 2, group: 'Central Tower', unlock: 'fight', role: 'Gray Coat · counter-fighter', blurb: 'A Gray Coat who waits for your strike and answers it. Not a gang: the Tower’s own.', hint: 'Climb the Central Tower.' },
  gw_chan: { tab: 'enemies', ch: 2, group: 'Central Tower', unlock: 'fight', role: 'Gray Coat · caster', blurb: 'A Gray Coat who works the crack instead of his fists.', hint: 'Climb the Central Tower.' },
  gw_port: { tab: 'enemies', ch: 2, group: 'Central Tower', unlock: 'fight', role: 'Gray Coat · heavy guard', blurb: 'A Gray Coat who carries the Tower’s crates and stacks Guard like a wall.', hint: 'Climb the Central Tower.' },
  gw_tsuge: { tab: 'enemies', ch: 2, group: 'Central Tower', unlock: 'fight', role: 'Keeper of the Crack Chamber', blurb: 'Round glasses, a scar through the brow, the express-lift key. Four bosses were meant to walk in with full medallions; two children walked in instead.', hint: 'Reach the Crack Chamber.' },

  /* =============================== PLACES · Chapter 1 =============================== */
  infirmary: { tab: 'places', ch: 1, group: 'Campus', unlock: 'room', rooms: ['room'], role: 'Your Chapter 1 base', blurb: 'Shiraishi-sensei’s office. Come back here after your fights to heal and to hear what she has learned.', hint: 'Start Chapter 1.' },
  c1_hallway: { tab: 'places', ch: 1, group: 'Campus', unlock: 'room', rooms: ['hall', 'c1a', 'c1b', 'cmus', 'hstaff'], name: 'Nurse’s Hallway', role: 'Classrooms and the Music Room', blurb: 'The hallway outside the Nurse’s Office, with Class 1-A, Class 1-B, the Music Room and the On-Call Room. Freed students rest here.', hint: 'Step out of the Nurse’s Office.' },
  train: { tab: 'places', ch: 1, group: 'Campus', unlock: 'room', rooms: ['train'], role: 'Train, enhance, change the deck', blurb: 'Behind the Training door in the nurse’s hallway. Tap the mat to train with Aoi, enhance cards, or change the deck.', hint: 'Find the Training door.' },
  mainhall: { tab: 'places', ch: 1, group: 'Campus', unlock: 'room', rooms: ['mainhall'], role: 'Main Building', blurb: 'The entrance hall of the main school building.', hint: 'Enter the Main Building.' },
  staffroom: { tab: 'places', ch: 1, group: 'Campus', unlock: 'room', rooms: ['sr_staff', 'sr_prin', 'sr_ent', 'sr_print'], name: 'Staff Room building', role: 'Teachers’ rooms', blurb: 'The Staff Room, the Principal’s office and the Print Room. Teachers’ ground.', hint: 'Find the staff entrance.' },
  shrine: { tab: 'places', ch: 1, group: 'Campus', unlock: 'flag', flag: "told('fox')", role: 'The seal stone', blurb: 'The school shrine beside the old wing. Two halves of one seal stone, the Blade and the Flame, held the dark back for centuries. Now it is broken.', hint: 'Hear about the shrine.' },
  oldwing: { tab: 'places', ch: 1, group: 'Locked', unlock: 'chapter', role: 'Locked', blurb: 'Locked tight. Something cold seeps out from under the door. The shrine sits beside it.', hint: 'Walk the campus grounds.' },
  science: { tab: 'places', ch: 1, group: 'Locked', unlock: 'chapter', role: 'Locked', blurb: 'Locked. The greenhouse lights are on, and the plants all lean toward the old wing.', hint: 'Walk the campus grounds.' },
  pool: { tab: 'places', ch: 1, group: 'Locked', unlock: 'chapter', role: 'Locked', blurb: 'Locked behind the fence. The water ripples with no wind.', hint: 'Walk the campus grounds.' },
  library: { tab: 'places', ch: 1, group: 'Relay buildings', unlock: 'room', rooms: ['dl_foyer', 'dl_hall', 'dl_peri', 'dl_av', 'dl_stacks', 'dl_carrels', 'dl_office', 'dl_copy', 'dl_gallery', 'dl_ante', 'dl_archive', 'dl_safeA', 'dl_safeB'], get role() { return mzUi('Mizuno’s relay', 'West relay'); }, blurb: 'A maze of reading rooms and stacks. Doors lock behind keys and switches, and two staff rooms are safe to rest in.', hint: 'Follow the nurse’s lead to the Library.' },
  artwing: { tab: 'places', ch: 1, group: 'Relay buildings', unlock: 'room', rooms: ['dh_art', 'dr_art', 'am_lobby', 'am_clay', 'am_kiln', 'am_hall', 'am_band', 'am_print', 'am_stage'], people: ['iori', 'daichi'], name: 'Art & Music Wing', role: 'Mai’s relay', blurb: 'Studios, a band room and the Music Hall stage behind a Wall of Sound. Free the studio students by playing their beat back.', hint: 'Free the Library first.' },
  cafeteria: { tab: 'places', ch: 1, group: 'Relay buildings', unlock: 'room', rooms: ['dh_cafe', 'dr_cafe', 'cf_line', 'cf_kitchen', 'cf_staff', 'cf_dining', 'cf_cooler', 'cf_dock', 'cf_dish', 'cf_bakery'], people: ['nao', 'yuma', 'rui', 'itsuki'], role: 'Kurata’s relay', blurb: 'The lunch shutter is down. Carry the possessed bread crates to the disposal chute to reach the Dining Hall.', hint: 'Follow the trail to the Cafeteria.' },
  storehouse: { tab: 'places', ch: 1, group: 'Relay buildings', unlock: 'room', rooms: ['dh_field', 'dr_field', 'sf_bay', 'sf_lockers', 'sf_coach', 'sf_track', 'sf_cage', 'sf_showers', 'sf_trainer', 'sf_booth'], people: ['rc_kota', 'rc_yuma', 'rc_rei', 'rc_shin', 'rc_taichi'], name: 'Sports Storehouse', role: 'Bando’s relay', blurb: 'Lockers, the equipment cage and the outdoor track. Bando runs heats here, and losing first-years pay the toll.', hint: 'Follow the trail to the Storehouse.' },
  gym: { tab: 'places', ch: 1, group: 'Relay buildings', unlock: 'room', rooms: ['dr_gym', 'gy_foyer', 'gy_concourse', 'gy_lockers', 'gy_weight', 'gy_annex', 'gy_side', 'gy_trophy', 'gy_arena'], people: ['gk_ren', 'gk_endo', 'gk_saki', 'gk_okada', 'gk_kei', 'gk_mao', 'gk_shun', 'gk_nana', 'gk_riko'], name: 'Gouki’s Gym', role: 'The council’s fortress', blurb: 'Trophy Hall, the weight room and the Main Court. Gouki holds the bleachers full of students he drains to keep standing.', hint: 'Clear the four relays.' },

  /* =============================== PLACES · Chapter 2 =============================== */
  c2_town: { tab: 'places', ch: 2, group: 'Kitsune-Chūō', unlock: 'room', rooms: ['c2_town'], role: 'The Central District', blurb: 'A night town split into Four Corners, one boss to each, with a neutral middle band around Genji’s gym.', hint: 'Start Chapter 2.' },
  c2_station: { tab: 'places', ch: 2, group: 'Kitsune-Chūō', unlock: 'room', role: 'The station plaza', blurb: 'Where the train from school comes in. The attendant runs the train back to Kitsune Ridge from here.', hint: 'Start Chapter 2.' },
  c2_gym: { tab: 'places', ch: 2, group: 'Kitsune-Chūō', unlock: 'room', rooms: ['c2_gym'], role: 'Genji’s gym · your Chapter 2 base', blurb: 'Genji’s quests, a patch that heals over time, the ring for sparring with Aoi, and the bags for practice. No full heal here.', hint: 'Find the boxing gym.' },
  c2_clinic: { tab: 'places', ch: 2, group: 'Kitsune-Chūō', unlock: 'room', rooms: ['c2_clinic'], role: 'Dr. Tsukikage’s shop', blurb: 'Real healing in Chapter 2: tea, seeds and herb pots, and the big bowl where you brew Kampo.', hint: 'Find the apothecary.' },
  c2_laundry: { tab: 'places', ch: 2, group: 'Kitsune-Chūō', unlock: 'room', rooms: ['c2_nq_laundry'], name: 'Coin Laundry', role: 'Rei’s counter', blurb: 'Rei runs the counter. Folding the baskets that pile up while you are out is honest money.', hint: 'Find the laundry in the middle band.' },
  st_sh: { tab: 'places', ch: 2, group: 'Nails’ streets (south-west)', unlock: 'street', role: 'The shopping street', blurb: 'The covered shopping street that leads to Nails’ arcade.', hint: 'Walk the shopping street.' },
  st_x3: { tab: 'places', ch: 2, group: 'Masa’s streets (south-east)', unlock: 'street', rooms: ['c2_waga_st'], role: 'Sweet shops', blurb: 'Grandma Fumi’s sweet shop and Chiyo Wagashi share this row.', hint: 'Walk Wagashi Row.' },
  st_ud: { tab: 'places', ch: 2, group: 'Nails’ streets (south-west)', unlock: 'street', rooms: ['c2_gs_udon', 'c2_jr_ud'], role: 'Kitsune Udon’s corner', blurb: 'The corner around Kitsune Udon. Contested ground between the crews.', hint: 'Walk to the udon corner.' },
  st_la: { tab: 'places', ch: 2, group: 'Nails’ streets (south-west)', unlock: 'street', role: 'Stone street', blurb: 'The old stone street with lanterns. Dr. Tsukikage’s apothecary sits at its west end.', hint: 'Walk Lantern Alley.' },
  st_kg: { tab: 'places', ch: 2, group: 'Nails’ streets (south-west)', unlock: 'street', role: 'Coffee shop block', blurb: 'The block around Kissa Gekko, where Kame-jii parks his noodle cart.', hint: 'Walk the Kissa Gekko block.' },
  st_ga: { tab: 'places', ch: 2, group: 'Nails’ streets (south-west)', unlock: 'street', role: 'Arcade approach', blurb: 'The last street before Nails’ arcade.', hint: 'Walk toward the arcade.' },
  st_br: { tab: 'places', ch: 2, group: 'Masa’s streets (south-east)', unlock: 'street', rooms: ['c2_ms_bridge'], role: 'Canal bridge', blurb: 'The bridge over the canal. Mr. Hon’s book stall and Midori’s flowers.', hint: 'Cross the canal bridge.' },
  st_mi: { tab: 'places', ch: 2, group: 'Masa’s streets (south-east)', unlock: 'street', rooms: ['c2_ms_minato'], role: 'Apartment street', blurb: 'The street around the Minato-sō apartments and Hase Repair. The bikes roll through at night.', hint: 'Walk Minato-sō Street.' },
  st_qy: { tab: 'places', ch: 2, group: 'Masa’s streets (south-east)', unlock: 'street', rooms: ['c2_ms_quay'], role: 'The waterfront', blurb: 'Nets, the ferry ticket booth and the boathouse stairs.', hint: 'Walk the South Quay.' },
  st_ap: { tab: 'places', ch: 2, group: 'Masa’s streets (south-east)', unlock: 'street', rooms: ['c2_ms_approach'], role: 'Road to the depot', blurb: 'The yard road to the Subway Freight Depot. The last line before Masa’s door.', hint: 'Walk the depot road.' },
  st_hr: { tab: 'places', ch: 2, group: 'Gōda’s streets (north-west)', unlock: 'street', rooms: ['c2_gs_hotel', 'c2_jr_hr'], role: 'Hotels and taxis', blurb: 'Kitsune Hotel and the taxi rank.', hint: 'Walk Hotel Row.' },
  st_wc: { tab: 'places', ch: 2, group: 'Gōda’s streets (north-west)', unlock: 'street', rooms: ['c2_gs_west', 'c2_jr_wc'], role: 'Shop street', blurb: 'Small shops, the drugstore and the hairdresser. Deeds have been changing hands.', hint: 'Walk West Side Street.' },
  st_ww: { tab: 'places', ch: 2, group: 'Gōda’s streets (north-west)', unlock: 'street', rooms: ['c2_gs_wall', 'c2_jr_ww'], role: 'Town edge', blurb: 'The long wall on the west side of town.', hint: 'Walk The West Wall.' },
  st_bt: { tab: 'places', ch: 2, group: 'Gōda’s streets (north-west)', unlock: 'street', rooms: ['c2_gs_bath', 'c2_jr_bt'], role: 'The bathhouse street', blurb: 'Kitsune-no-Yu and the stalls around it. Gōda’s home ground.', hint: 'Walk Bath Row.' },
  st_ch: { tab: 'places', ch: 2, group: 'Jin’s streets (north-east)', unlock: 'street', rooms: ['c2_js_chuo'], role: 'Main road', blurb: 'The main road through the north-east, couriers and laundromats.', hint: 'Walk Chūō-dōri.' },
  st_es: { tab: 'places', ch: 2, group: 'Jin’s streets (north-east)', unlock: 'street', rooms: ['c2_js_eside'], role: 'Offices and buskers', blurb: 'Office workers going home late and a busker on the corner.', hint: 'Walk East Side Street.' },
  st_ne: { tab: 'places', ch: 2, group: 'Jin’s streets (north-east)', unlock: 'street', rooms: ['c2_js_neblk'], role: 'Blocks and the izakaya', blurb: 'The corner store, the izakaya and Old Man Tetsuo’s spot.', hint: 'Walk the North-East Blocks.' },
  st_st: { tab: 'places', ch: 2, group: 'Jin’s streets (north-east)', unlock: 'street', rooms: ['c2_js_strip'], role: 'The neon street', blurb: 'Arcades, bars, karaoke and the fences. Jin’s Neon Game Center glows over it.', hint: 'Walk the Neon Strip.' },
  c2_arcade: { tab: 'places', ch: 2, group: 'Boss bases', unlock: 'room', rooms: ['c2_arcade', 'c2_j6_castock', 'c2_j6_cahold', 'c2_ns_nback'], role: 'Nails’ base', blurb: 'The covered arcade at the end of the Shōtengai, with a prize stock room and Nails’ back rooms behind it.', hint: 'Reach the end of the Shōtengai.' },
  c2_game: { tab: 'places', ch: 2, group: 'Boss bases', unlock: 'room', rooms: ['c2_game', 'c2_j6_gc', 'c2_j6_gcback', 'c2_j6_gccard', 'c2_j6_gccam'], role: 'Jin’s base', blurb: 'Cabinets, a prize counter and the Shōnen Showdown tournament up front. A card room, a camera room and a prize room behind.', hint: 'Find the brightest sign on the Neon Strip.' },
  c2_sento: { tab: 'places', ch: 2, group: 'Boss bases', unlock: 'room', rooms: ['c2_sento', 'c2_nq_sentoU', 'c2_nq_sentoK'], role: 'Gōda’s base', blurb: 'The old bathhouse on Bath Row. The steam has run purple since Gōda took his medallion.', hint: 'Get through the bathhouse door.' },
  c2_depot: { tab: 'places', ch: 2, group: 'Boss bases', unlock: 'room', rooms: ['c2_depot', 'c2_nq_dyard', 'c2_nq_dclock', 'c2_nq_dbay', 'c2_nq_dcold', 'c2_nq_dbike', 'c2_nq_dloft', 'c2_nq_dant', 'c2_nq_dshut'], role: 'Masa’s base', blurb: 'Night freight under the canal: a yard, a loading bay, a cold store, a time-clock room that is safe to rest in, and the freight lift.', hint: 'Get past the yard gate.' },
  c2_club: { tab: 'places', ch: 2, group: 'Syndicate ground', unlock: 'room', rooms: ['c2_club', 'c2_ckback', 'c2_j6_ckoff', 'c2_j6_cadoor', 'c2_j6_cacage', 'c2_j6_cacam'], role: 'Nightclub', blurb: 'The club where Punk Tetsu handed out the medallions. Back rooms, a cash cage, a camera room and a back office.', hint: 'Get past the club door.' },
  c2_tower: { tab: 'places', ch: 2, group: 'Central Tower', unlock: 'room', rooms: ['c2_gw_lob', 'c2_gw_sec', 'c2_gw_mail', 'c2_gw_dock', 'c2_gw_ledg', 'c2_gw_assay', 'c2_gw_brk', 'c2_gw_teth', 'c2_gw_gal', 'c2_gw_trade', 'c2_gw_chamb', 'c2_gw_meet', 'c2_gw_elev'], name: 'Central Tower', role: 'The Gray Wardens’ base', blurb: 'Lobby, ledger hall, assay room, the crack gallery and the Crack Chamber. The medallions were meant to come here.', hint: 'Follow the ledger’s last line.' },
  c2_roof: { tab: 'places', ch: 2, group: 'Central Tower', unlock: 'room', rooms: ['c2_roof'], role: 'The tower roof', blurb: 'The small shrine on top of the Central Tower, where the man on the roof waits.', hint: 'Reach the top of the tower.' },
  c2_gekko: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_gekko'], role: 'Coffee shop', blurb: 'Mr. Gekko’s coffee shop: toast, omurice, coffee, and a corner table where Mayu sketches.', hint: 'Find the coffee shop.' },
  c2_udon: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_nq_udon'], name: 'Kitsune Udon', role: 'Udon shop', blurb: 'Oda-san’s counter. Kōji has his own stool.', hint: 'Find the udon shop.' },
  c2_waga: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_nq_waga'], name: 'Chiyo Wagashi', role: 'Wagashi shop', blurb: 'Chiyo’s sweets and tea, and Gen on the stool by the steamer.', hint: 'Find the wagashi shop.' },
  c2_motors: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_nq_motors'], name: 'Machi Motors', role: 'Motor shop', blurb: 'Machi’s shop: cold cans, tape and gauze, and bike parts.', hint: 'Find the motor shop.' },
  c2_hase: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_nq_mshop'], name: 'Hase Repair', role: 'Bike repair', blurb: 'Hase fixes bikes and sells what you need for a dressing.', hint: 'Find the repair shop.' },
  c2_mina: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_nq_mina'], name: 'Minato-sō', role: 'Apartment lobby', blurb: 'Mori-san’s lobby, Nao and Haru, and a kettle that is always on.', hint: 'Find the apartment lobby.' },
  c2_boat: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_nq_boat'], name: 'Funayado', role: 'Boathouse lookout', blurb: 'Kaji’s boathouse. Masa’s watch starts at the stairs.', hint: 'Find the boathouse.' },
  c2_gar: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_nq_gar'], name: 'Quay garage', role: 'Rider dispatch', blurb: 'Sada’s dispatch board for the Riders’ freight runs.', hint: 'Find the garage on the quay.' },
  c2_hotel: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_nq_hotel', 'c2_nq_hup'], name: 'Kitsune Hotel', role: 'Hotel on Hotel Row', blurb: 'Ms. Kanda’s front desk and an upper floor of guest rooms.', hint: 'Find the hotel on Hotel Row.' },
  c2_hchuo: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_j6_hchuo', 'c2_j6_hhall'], name: 'Hotel Chūō', role: 'Hotel on Jin’s side', blurb: 'A bigger hotel on Jin’s side of town, with a seventh-floor hallway.', hint: 'Find the hotel on Jin’s side.' },
  c2_ramen: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_j6_ramen'], name: 'Ramen Kitsuneya', role: 'Ramen shop', blurb: 'Mr. Hamada’s broth has been on since noon. Dash eats at the counter between drops.', hint: 'Find the ramen shop.' },
  c2_kara: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_j6_kara', 'c2_j6_karaB', 'c2_j6_karaV'], name: 'Karaoke Kitsune', role: 'Karaoke bar', blurb: 'Sayo’s front desk, Booth 2 and the VIP booth someone books by the month.', hint: 'Find the karaoke bar.' },
  c2_izak: { tab: 'places', ch: 2, group: 'Shops and stops', unlock: 'room', rooms: ['c2_j6_izak'], name: 'Izakaya Tanuki', role: 'Izakaya', blurb: 'Ponta’s counter, small plates, and Hayami waiting at the bar.', hint: 'Find the izakaya.' },

  /* =============================== ITEMS =============================== */
  heal_candy: { tab: 'items', ch: 1, group: 'Heals', unlock: 'item', role: 'Carried heal', blurb: 'A candy bar you can carry into a fight. Small, but it is there when you need it.', hint: 'Buy or find one.' },
  heal_dress: { tab: 'items', ch: 1, group: 'Heals', unlock: 'item', role: 'Crafted heal', blurb: 'Gauze plus tape, once Shiraishi-sensei shows you how. A carried heal for the fights ahead.', hint: 'Learn it from the nurse.' },
  heal_potion: { tab: 'items', ch: 2, group: 'Heals', unlock: 'item', role: 'Brewed heal', blurb: 'Mugwort plus ginger, brewed at the big bowl in Dr. Tsukikage’s shop. A fine brew heals more.', hint: 'Learn to brew it at the apothecary.' },
  soda: { tab: 'items', ch: 1, group: 'Food and drink', unlock: 'item', role: 'Spirit on the map', blurb: 'Vending machine soda. Drink it on the map for a little Spirit. Every flavour works the same.', hint: 'Buy one from a vending machine.' },
  food_melon: { tab: 'items', ch: 1, group: 'Food and drink', unlock: 'item', role: 'Vending snack', blurb: 'A sweet bun from the campus machines, eaten on the spot.', hint: 'Buy it from a campus machine.' },
  food_onigiri: { tab: 'items', ch: 1, group: 'Food and drink', unlock: 'item', role: 'Rice ball', blurb: 'A rice ball. Campus machines sell them, and so do the depot time clock room and the izakaya.', hint: 'Buy one.' },
  food_yakisoba: { tab: 'items', ch: 1, group: 'Food and drink', unlock: 'item', role: 'Vending snack', blurb: 'Fried noodles in a bun, eaten on the spot.', hint: 'Buy it from a campus machine.' },
  food_pudding: { tab: 'items', ch: 1, group: 'Food and drink', unlock: 'item', role: 'Vending snack', blurb: 'A cup of custard pudding, eaten on the spot.', hint: 'Buy it from a campus machine.' },
  food_antoast: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kissa Gekko', blurb: 'Thick toast with sweet bean paste.', hint: 'Order at the coffee shop.' },
  food_omurice: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kissa Gekko', blurb: 'Rice wrapped in a soft omelette. One of the hardest meals to finish clean, and one of the best heals.', hint: 'Order at the coffee shop.' },
  food_blend: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kissa Gekko', blurb: 'The house blend coffee.', hint: 'Order at the coffee shop.' },
  food_iced: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kissa Gekko', blurb: 'Iced coffee.', hint: 'Order at the coffee shop.' },
  food_lait: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kissa Gekko', blurb: 'Coffee with hot milk.', hint: 'Order at the coffee shop.' },
  food_wiener: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kissa Gekko', blurb: 'Coffee topped with whipped cream.', hint: 'Order at the coffee shop.' },
  food_kake: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kitsune Udon', blurb: 'Plain udon in hot broth.', hint: 'Order at the udon shop.' },
  food_kitsune: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kitsune Udon', blurb: 'Udon with sweet fried tofu. The house bowl.', hint: 'Order at the udon shop.' },
  food_tsukimi: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kitsune Udon', blurb: 'Udon with a raw egg dropped in.', hint: 'Order at the udon shop.' },
  food_curry: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kitsune Udon', blurb: 'Udon in curry broth.', hint: 'Order at the udon shop.' },
  food_nabe: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kitsune Udon', blurb: 'Udon simmered in its own pot.', hint: 'Order at the udon shop.' },
  food_mugi: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Kitsune Udon', blurb: 'Cold barley tea.', hint: 'Order at the udon shop.' },
  food_roll: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Chiyo Wagashi', blurb: 'Sweet bean paste folded in a warm roll.', hint: 'Buy it at the wagashi shop.' },
  food_dango: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Chiyo Wagashi', blurb: 'Three colours on a stick. Soft, and gone too fast.', hint: 'Buy it at the wagashi shop.' },
  food_hojicha: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Chiyo Wagashi', blurb: 'Toasted tea, no sugar.', hint: 'Buy it at the wagashi shop.' },
  food_cancoffee: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Depot counter \u00b7 retired', blurb: 'Night-shift canned coffee, no longer stocked at the depot counter.', hint: 'Visit the depot counter.' },
  sscard_ss_depot_card1: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Depot counter', blurb: 'A foil Sh\u014dnen Showdown Collector Card, Volume I. A binder collectible, never used in battle.', hint: 'Buy it at the depot counter after the depot is cleared.' },
  sscard_ss_gk4_card13: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Gacha Corner', blurb: 'Shōnen Showdown Collector Card #13, Tatsuya Ren, from Volume I. A binder collectible, never used in battle.', hint: 'Buy it at Gacha Corner in the Ginko Shōtengai arcade.' },
  sscard_ss_gk4_card14: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Gacha Corner', blurb: 'Shōnen Showdown Collector Card #14, Master Daizen, from Volume I. A binder collectible, never used in battle.', hint: 'Buy it at Gacha Corner in the Ginko Shōtengai arcade.' },
  sscard_ss_gk4_card15: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Gacha Corner', blurb: 'Shōnen Showdown Collector Card #15, Hana, from Volume I. A binder collectible, never used in battle.', hint: 'Buy it at Gacha Corner in the Ginko Shōtengai arcade.' },
  sscard_ss_gk3_card16: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Hon’s Used Books', blurb: 'Shōnen Showdown Collector Card #16, Lord Masanori, from Volume I. A binder collectible, never used in battle.', hint: 'Buy it at Hon’s Used Books in the Ginko Shōtengai arcade.' },
  sscard_ss_gk3_card17: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Hon’s Used Books', blurb: 'Shōnen Showdown Collector Card #17, Akari, from Volume I. A binder collectible, never used in battle.', hint: 'Buy it at Hon’s Used Books in the Ginko Shōtengai arcade.' },
  sscard_ss_gk3_card02: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Hon’s Used Books', blurb: 'Shōnen Showdown Collector Card #02, Son Genzō, a named hero card from Volume I. A binder collectible, never used in battle.', hint: 'Buy it at Hon’s Used Books in the Ginko Shōtengai arcade.' },
  sscard_ss_depot_card2: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Depot counter', blurb: 'A Six Realms lore card from the Sh\u014dnen Showdown Collector Card series. A binder collectible, never used in battle.', hint: 'Buy it at the depot counter after the depot is cleared.' },
  ssmod_raven_umbral_sight: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Sh\u014dnen Showdown mod', blurb: 'Shadow Sight, a Head mod for Raven Cross. Active Block Counter A chains refund extra meter and land heavy critical hits.', hint: 'Buy it at the depot counter or from Hon\u2019s Arcade Mods.' },
  ssmod_reika_crimson_edge: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Sh\u014dnen Showdown mod', blurb: 'Crimson Edge, a Hands mod for Lady Reika. Accelerates both ground and air A chain startup at a small per-hit damage trade-off.', hint: 'Buy it at the depot counter or from Hon\u2019s Arcade Mods.' },
  ssmod_magnus_aegis_anchors: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Sh\u014dnen Showdown mod', blurb: 'Aegis Anchors, a Legs mod for Magnus Steelborne. Grants an extra Super Armor hit on heavy A3, A4, and B attacks at a small attack-speed cost.', hint: 'Buy it at the depot counter or from Hon\u2019s Arcade Mods.' },
  ssmod_lucien_clockwork_cylinder: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Sh\u014dnen Showdown mod', blurb: 'Clockwork Cylinder, a Hands mod for Lucien de Valmont. Speeds up his ranged pistol A volleys with lighter rounds and zero block chip.', hint: 'Buy it at the depot counter or from Hon\u2019s Arcade Mods.' },
  ssmod_genzo_ronins_calm: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Sh\u014dnen Showdown mod', blurb: 'Ronin\u2019s Calm, a Head mod for Son Genz\u014d. Empowers his first strike after a B Blink-Behind and trims Counter A meter cost.', hint: 'Buy it at the depot counter or from Hon\u2019s Arcade Mods.' },
  ssmod_shonryu_imperial_stride: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Sh\u014dnen Showdown mod', blurb: 'Imperial Stride, a Legs mod for Sh\u014dn\u2019Ryu. Boosts Air Chase and Meteor Smash damage plus A attack speed, at a small defense penalty while attacking.', hint: 'Buy it at the depot counter or from Hon\u2019s Arcade Mods.' },
  food_shoyu: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Ramen Kitsuneya', blurb: 'Soy sauce ramen.', hint: 'Order at the ramen shop.' },
  food_miso: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Ramen Kitsuneya', blurb: 'Miso ramen.', hint: 'Order at the ramen shop.' },
  food_tonkotsu: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Ramen Kitsuneya', blurb: 'Rich pork bone ramen. The biggest bowl on the menu.', hint: 'Order at the ramen shop.' },
  food_oolong: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Ramen Kitsuneya', blurb: 'Oolong tea.', hint: 'Order at the ramen shop.' },
  food_yakitori: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Izakaya Tanuki', blurb: 'Grilled chicken skewers.', hint: 'Order at the izakaya.' },
  food_karaage: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Izakaya Tanuki', blurb: 'Fried chicken.', hint: 'Order at the izakaya.' },
  food_edamame: { tab: 'items', ch: 2, group: 'Food and drink', unlock: 'item', role: 'Izakaya Tanuki', blurb: 'Salted soybeans in the pod.', hint: 'Order at the izakaya.' },
  book_bkc: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Hon’s Used Books · retired', blurb: 'A worn old manual, no longer stocked. Hon’s Used Books is restocking soon.', hint: 'Visit Hon’s Used Books.' },
  book_bku: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Hon’s Used Books · retired', blurb: 'A rare old manual, no longer stocked. Hon’s Used Books is restocking soon.', hint: 'Visit Hon’s Used Books.' },
  card_gc: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Gacha Corner · retired', blurb: 'An old capsule from the machines, no longer stocked. Gacha Corner is restocking soon.', hint: 'Visit Gacha Corner.' },
  card_gu: { tab: 'items', ch: 2, group: 'Shop goods', unlock: 'item', role: 'Gacha Corner · retired', blurb: 'An old gold capsule from the machines, no longer stocked. Gacha Corner is restocking soon.', hint: 'Visit Gacha Corner.' },
  outfit_sukajan: { tab: 'items', ch: 2, group: 'Outfits', unlock: 'item', role: 'Punk colours', blurb: 'Wear it in Chapter 2 and the Punks will not start a fight. Pick one yourself and your first turn is free. After Chapter 2 it is just clothes.', hint: 'Buy it from the Shōtengai fence.' },
  outfit_suit: { tab: 'items', ch: 2, group: 'Outfits', unlock: 'item', role: 'Syndicate colours', blurb: 'Wear it in Chapter 2 and the Syndicate will not start a fight. Pick one yourself and your first turn is free.', hint: 'Buy it from the station’s fence rack.' },
  outfit_hoodie: { tab: 'items', ch: 2, group: 'Outfits', unlock: 'item', role: 'Hustler colours', blurb: 'Wear it in Chapter 2 and the Hustlers will not start a fight. Pick one yourself and your first turn is free.', hint: 'Buy it from the Bath Row stall.' },
  outfit_rider: { tab: 'items', ch: 2, group: 'Outfits', unlock: 'item', role: 'Rider colours', blurb: 'Wear it in Chapter 2 and the Riders will not start a fight. Pick one yourself and your first turn is free.', hint: 'Buy it from the old man on the North-East Blocks.' },
  gear_lampglass: { tab: 'items', ch: 1, group: 'Gear', unlock: 'item', role: 'Accessory · the Library', blurb: 'A drop of the quiet lamp’s violet glass. Each fight it reads one enemy card and rewards you when they play it.', get hint() { return mzUi('Search the Library after Mizuno.', 'Search the Library after saving its students.'); } },
  gear_phones: { tab: 'items', ch: 1, group: 'Gear', unlock: 'item', role: 'Headwear · Art & Music Wing', blurb: 'The drumline’s headphones. Your first attack in every fight hits harder.', hint: 'Keep the murals on tempo.' },
  gear_hachimaki: { tab: 'items', ch: 1, group: 'Gear', unlock: 'item', role: 'Headwear · Sports Storehouse', blurb: 'Bando’s cap, still warm, with a lap tally stitched inside. Dodge, then hit harder.', hint: 'Search the Storehouse after Bando.' },
  gear_spork: { tab: 'items', ch: 1, group: 'Gear', unlock: 'item', role: 'Accessory · Cafeteria', blurb: 'Kurata’s server pin. Your first hit after a special lands harder and heals a little.', hint: 'Search the Cafeteria.' },
  gear_ofuda: { tab: 'items', ch: 1, group: 'Gear', unlock: 'item', role: 'Accessory · dropped by Gouki', blurb: 'A spirit charm that fell from Gouki.', hint: 'Beat Gouki.' },
  gear_pager: { tab: 'items', ch: 2, group: 'Gear', unlock: 'item', role: 'Accessory · Club Kitsune', blurb: 'A cheap clip pager. Every number in it is a serial. After a win, sometimes a little extra yen.', hint: 'Take it off Punk Tetsu.' },
  mat_gauze: { tab: 'items', ch: 1, group: 'Crafting materials', unlock: 'item', role: 'Dressing ingredient', blurb: 'Clean gauze. Add tape for a dressing once the nurse has taught it.', hint: 'Check first-aid kits.' },
  mat_tape: { tab: 'items', ch: 1, group: 'Crafting materials', unlock: 'item', role: 'Dressing ingredient', blurb: 'Medical tape. Add gauze for a dressing.', hint: 'Check first-aid kits.' },
  mat_leaf: { tab: 'items', ch: 2, group: 'Crafting materials', unlock: 'item', role: 'Kampo ingredient', blurb: 'Mugwort leaf from the clinic garden. Leaf plus ginger makes a Kampo Potion.', hint: 'Grow it in Dr. Tsukikage’s pots.' },
  mat_ginger: { tab: 'items', ch: 2, group: 'Crafting materials', unlock: 'item', role: 'Kampo ingredient', blurb: 'Ginger root from the clinic’s bottom-row pots. Street drops pay some too.', hint: 'Grow it in Dr. Tsukikage’s pots.' },
  mat_seed: { tab: 'items', ch: 2, group: 'Crafting materials', unlock: 'item', role: 'Plant in the clinic pots', blurb: 'Mugwort seeds. Plant one per pot; they bloom after your next quest.', hint: 'Buy seeds from Dr. Tsukikage.' },
  mat_gseed: { tab: 'items', ch: 2, group: 'Crafting materials', unlock: 'item', role: 'Plant in the clinic pots', blurb: 'Ginger seeds for the bottom-row pots. They sprout after your next quest.', hint: 'Buy seeds from Dr. Tsukikage.' },
  key_gouki_medallion: { tab: 'items', ch: 1, group: 'Key items', unlock: 'item', name: 'Gouki’s Medallion', role: 'Key item', blurb: 'A black medallion, warm as a coal, with a ring of marks around the edge and one cut the wrong way.', hint: 'Beat Gouki.' },
  key_kitsune_boy: { tab: 'items', ch: 2, group: 'Key items', unlock: 'item', name: 'Sota’s Kitsune BOY', role: 'Key item', blurb: 'Sota’s cracked handheld. Ryo carries it: not just for Sota, for all of them.', hint: 'Keep going.' },
  key_medallions: { tab: 'items', ch: 2, group: 'Key items', unlock: 'item', name: 'The four medallions', role: 'Key items', blurb: 'Coin-sized black discs, one held by each of the four bosses. Each one makes a crack wider.', hint: 'Beat a Four Corners boss.' },
  c2_slip: { tab: 'items', ch: 2, group: 'Key items', unlock: 'item', name: 'Tetsu’s Ledger', role: 'Key item', blurb: 'Punk Tetsu’s delivery slips: serials, dates, amounts, location codes, no names. Four lines match the medallions; the fifth points at the Central Tower roof.', hint: 'Take it off Punk Tetsu.' },

  /* =============================== GUIDE =============================== */
  how_moving: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', name: 'Moving & objects', role: 'Basics', blurb: 'Tap to walk, double-tap to run, and tap doors or objects.', hint: '' },
  how_a_turn: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', role: 'Basics', blurb: 'How a fight turn plays out.', hint: '' },
  how_steady: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', role: 'Basics', blurb: 'Holding steady in a fight.', hint: '' },
  how_spirit_special: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', role: 'Basics', blurb: 'Build Spirit, then spend it on a Special.', hint: '' },
  how_double_triple: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', role: 'Basics', blurb: 'Chaining cards into doubles and triples.', hint: '' },
  how_yen: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', role: 'Basics', blurb: 'What yen buys, and what it never buys.', hint: '' },
  how_fight_grade: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', role: 'Basics', blurb: 'How a fight is graded.', hint: '' },
  how_enhancement: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', role: 'Basics', blurb: 'Making cards stronger with Spirit Essence.', hint: '' },
  how_health: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', role: 'Basics', blurb: 'Health in and out of fights.', hint: '' },
  how_sodas: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', role: 'Basics', blurb: 'Sodas and Spirit on the map.', hint: '' },
  how_switch_menu: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'chapter', name: 'Portrait & Menu', role: 'Basics', blurb: 'Swap the lead from the overworld character portrait, and open the Menu.', hint: '' },
  bond: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'tip', role: 'Ryo and Aoi’s shared level', blurb: 'Ryo and Aoi share one Bond. Your courtyard answer locks the path for the whole game. Your level and XP bar: Menu → Player → Bond.', hint: 'Answer Aoi in the courtyard.' },
  shonen_showdown: { tab: 'tutorials', ch: 1, group: 'Mechanics', unlock: 'tip', name: 'Shōnen Showdown Bonus', role: 'Kitsune BOY reward', blurb: 'Pool stars across fighters on Kitsune BOY to unlock Spirit Conditioning tiers. Higher tiers cut Double, Triple and Quad combo costs and light Ryo’s aura.', hint: 'Play Shōnen Showdown on Kitsune BOY.' },
  tip_gear: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', name: 'Gear', role: 'Tip', blurb: 'Every piece of gear you find is listed in Codex → Items → Gear. Wear and swap Headwear and Accessories in Menu → Player → Equipment.', hint: 'Find your first piece of gear.' },
  tip_vend: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', name: 'Vending machines', role: 'Tip', blurb: 'Campus machines sell soda and snacks. Most stock a few of each; the training room machine never runs out.', hint: 'Use a vending machine.' },
  tip_howto: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', role: 'Tip', blurb: 'Tap to walk, double-tap to run. Everything else is in the menu: Codex → Tutorials.', hint: 'Start the game.' },
  tip_safe: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', role: 'Tip', blurb: 'Nobody follows you in here. Sit on the couch to rest: time passes, you recover to full health, and the regular guards return to their posts.', hint: 'Find a safe room.' },
  tip_libdg: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', role: 'Tip', blurb: 'The Library is a maze of rooms. Walk into a doorway to go through; some doors need keys or switches.', hint: 'Enter the Library.' },
  tip_librest: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', name: 'Bells (Library)', role: 'Tip', blurb: 'Resting in the Library rings a Bell. Too many Bells and the patrol comes early to take students.', hint: 'Rest in the Library.' },
  tip_artdg: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', role: 'Tip', blurb: 'A Wall of Sound seals the Music Hall. Free the three studio students by tapping their mural and playing the beat back.', hint: 'Enter the Art & Music Wing.' },
  tip_artrest: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', name: 'Bells (Art & Music)', role: 'Tip', blurb: 'Resting in the wing rings a Bell. Too many Bells and the Count-off comes early.', hint: 'Rest in the Art & Music Wing.' },
  tip_cafedg: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', name: 'The Cafeteria', role: 'Tip', blurb: 'The lunch shutter is down. Carry the three crates of possessed bread to the disposal chute, without running and without getting caught.', hint: 'Enter the Cafeteria.' },
  tip_fielddg: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', role: 'Tip', blurb: 'Bando runs the Sports Storehouse. Win the heats to reach him.', hint: 'Enter the Sports Storehouse.' },
  tip_racerest: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', name: 'Whistles', role: 'Tip', blurb: 'Resting in the Storehouse blows a Whistle. Too many and the final heat comes early.', hint: 'Rest in the Sports Storehouse.' },
  tip_gymdg: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', role: 'Tip', blurb: 'Gouki’s gym. Get through the Trophy Hall to the Main Court.', hint: 'Enter Gouki’s gym.' },
  tip_freeroam: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', role: 'Tip', blurb: 'The campus is open. Go where you like before the next step.', hint: 'Clear a relay.' },
  tip_money: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', role: 'Tip', blurb: 'Fights pay yen and Spirit Essence. Yen buys food and goods; Essence trains and evolves cards.', hint: 'Win a fight.' },
  tip_heal: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', role: 'Tip', blurb: 'How to heal between fights: food, carried heals and your base.', hint: 'Get hurt in a fight.' },
  tip_bike: { tab: 'tutorials', ch: 1, group: 'Tips', unlock: 'tip', name: 'Scooter controls', role: 'Tip', blurb: 'Push ahead to open the throttle, tilt to steer, let go to coast, pull back to brake. Tap ahead for a burst, swipe up to hop.', hint: 'Get on the scooter.' },
  tip_c2map: { tab: 'tutorials', ch: 2, group: 'Tips', unlock: 'tip', name: 'Kitsune-Chūō', role: 'Tip', blurb: 'A gold ping marks the main quest and cyan marks a side quest. Check Menu → Map.', hint: 'Arrive in Kitsune-Chūō.' },
  tip_c2hq: { tab: 'tutorials', ch: 2, group: 'Tips', unlock: 'tip', name: 'Kurogane Boxing Gym', role: 'Tip', blurb: 'Genji’s gym has his quests, a slow healing patch, the ring for training with Aoi, and the bags. Real healing is at Dr. Tsukikage’s apothecary.', hint: 'Wake up at the gym.' },
  tip_c2hide: { tab: 'tutorials', ch: 2, group: 'Tips', unlock: 'tip', name: 'Hidden', role: 'Tip', blurb: 'Step into dark cover like crates, dumpsters and shadowed corners and you are Hidden: crews only spot you up close. Strike from cover for an ambush from behind.', hint: 'Step into dark cover.' },
  tip_c2counter: { tab: 'tutorials', ch: 2, group: 'Tips', unlock: 'tip', role: 'Tip', blurb: 'A counter blocks the first hit of a string and cuts the rest. Aoi shows you the parry.', hint: 'Meet a fast string.' },
  tip_dpsafe: { tab: 'tutorials', ch: 2, group: 'Tips', unlock: 'tip', name: 'Depot time clock room', role: 'Tip', blurb: 'The depot Time clock room is a safe room. Sit on the couch for a quiet breather; the food and soda machines still work.', hint: 'Find the depot Time clock room.' },
  tip_c2call: { tab: 'tutorials', ch: 2, group: 'Tips', unlock: 'tip', name: 'Main story ready', role: 'Tip', blurb: 'When Genji calls, the journal marks the main trail. Track it and the map points the way.', hint: 'Finish some side jobs.' },
  tech_sneak: { tab: 'skills', ch: 2, group: 'Core Techniques', unlock: 'learn', role: 'Taught by Genji', blurb: 'Hit them before they square up and the fight starts with more Spirit. From behind is better. Bosses give nothing extra.', hint: 'Train with Genji.' },
  tech_assist: { tab: 'skills', ch: 2, group: 'Core Techniques', unlock: 'learn', role: 'Taught by Genji', blurb: 'Break their stance and your partner is already moving. Your partner is not furniture.', hint: 'Train with Genji.' },
  tech_cover: { tab: 'skills', ch: 2, group: 'Core Techniques', unlock: 'learn', role: 'Taught by Genji', blurb: 'A string loses its follow-through. The first hit is the real one.', hint: 'Train with Genji.' },
  tech_evolve: { tab: 'skills', ch: 2, group: 'Core Techniques', unlock: 'learn', name: 'Evolve moves', role: 'Taught by Genji', blurb: 'Talk to Genji at the gym to evolve your basic moves when they are ready.', hint: 'Train with Genji.' },
  gsk_alley: { tab: 'skills', ch: 2, group: 'Street Skills', unlock: 'learn', role: 'From Nails · core', blurb: 'Crews see less of you and notice you slower. Tap a man from behind who never saw you and the fight opens with a free turn.', hint: 'Back Nails’ crew.' },
  gsk_cheap: { tab: 'skills', ch: 2, group: 'Street Skills', unlock: 'learn', role: 'From Nails · upgrade', blurb: 'Drop a man you are behind with your own back strike. Alone, he is out quietly; in a crew, the fight is one man short.', hint: 'Learn it in secret.' },
  gsk_hanabi: { tab: 'skills', ch: 2, group: 'Street Skills', unlock: 'learn', role: 'From Gōda · core', blurb: 'Gōda’s opener. Aoi has her own version, Senkō Arc. Whoever leads uses theirs.', hint: 'Back Gōda’s crew.' },
  gsk_finale: { tab: 'skills', ch: 2, group: 'Street Skills', unlock: 'learn', role: 'From Gōda · upgrade', blurb: 'The upgrade to Hanabi Shot.', hint: 'Back Gōda’s crew.' },
  gsk_kamikaze: { tab: 'skills', ch: 2, group: 'Street Skills', unlock: 'learn', role: 'From Masa · core', blurb: 'The Riders’ line: running into a man who is chasing you knocks him down. Aoi’s version is Shippū Line.', hint: 'Back Masa’s crew.' },
  gsk_redline: { tab: 'skills', ch: 2, group: 'Street Skills', unlock: 'learn', role: 'Rider upgrade', blurb: 'The upgrade to Kamikaze Line.', hint: 'Back Masa’s crew.' },
  gsk_house: { tab: 'skills', ch: 2, group: 'Street Skills', unlock: 'learn', role: 'From Jin · core', blurb: 'Jin’s opener: the house sets the rules of the fight.', hint: 'Back Jin’s crew.' },
  gsk_ace: { tab: 'skills', ch: 2, group: 'Street Skills', unlock: 'learn', role: 'From Jin · upgrade', blurb: 'The upgrade to House Rules.', hint: 'Back Jin’s crew.' },
  lore_quietlamp: { tab: 'tutorials', ch: 1, group: 'Lore', unlock: 'tip', name: 'The Quiet Lamp', get role() { return mzUi('Mizuno’s committee journal', 'Committee journal'); }, blurb: 'A petition with hundreds of signatures came back from the council unopened. Then a crack opened in the archive floor overnight.', hint: 'Search the librarian’s office.' }
};

/* Registry ids that are not their own row: they fold into the row named here (duplicates, variants, sprite twins). */
var CODEX2_ALIAS = {
  genji: 'kurogane', ayaf: 'aya', rikuf: 'riku', kaedef: 'kaede', s_mio: 'mio',
  hc_sota: 's_boy', hc_rin: 's_pony', hc_kaito: 'art_stu', hc_haru: 'cafe_stu', hc_glitch: 'glitch',
  kurata: 'mb_cafe', mai: 'mb_art', bando: 'mb_field', fc_kameP: 'fc_kame', jr_ogata: 'j6_dealer',
  c2r_hamada: 'j6_tetsuo', c2r_ponta: 'j6_ponta', j6_jin: 'mb2_game', j6_tetsu: 'chinpira1', c2_gray: 'enforcer',
  c2_punkY1: 'c2_punk', c2_punkY2: 'c2_punk', c2_punkY3: 'c2_punk', c2_punkg: 'c2_punk', c2_suitR: 'c2_suit', c2_suitg: 'c2_suit',
  j6_suit: 'c2_suit', j6_suit2: 'c2_suit', j6_ksuit: 'c2_suit', j6_hsuit: 'c2_suit', c2_bosoD: 'c2_boso', c2_bosog: 'c2_boso',
  n13hus: 'c2_hustler', c2_hustlerg: 'c2_hustler', hb_guard2: 'hb_guard',
  /* street ids that the old Four Corners table and the roster spell differently */
  soda_can: 'soda',
  /* guide duplicates: the HELP card and the technique / article are one row */
  tip_bond: 'bond', tip_c2sneak: 'tech_sneak', tip_c2assist: 'tech_assist', tip_c2cover: 'tech_cover', tip_dgsafe: 'tip_safe', tip_safe_rest: 'tip_safe', how_portrait_menu: 'how_switch_menu', tip_soda: 'how_sodas', tip_sodabtn: 'how_sodas'
};

/* Registry ids that never get a row, each with the reason (generic crowd labels, unnamed staff, art-less crowd students). */
var CODEX2_SKIP = {
  art_gen: 'generic "First-year" label', rc_gen: 'generic "First-year" label', cafsrv: 'generic "Server" label', diner: 'generic "Student" label', eat1: 'generic "Student" label', eat2: 'generic "Student" label',
  iori: 'Ch1 crowd student, no portrait: name chip on Art & Music Wing', daichi: 'Ch1 crowd student, no portrait: name chip on Art & Music Wing',
  nao: 'Ch1 crowd student, no portrait: name chip on Cafeteria', yuma: 'Ch1 crowd student, no portrait: name chip on Cafeteria', rui: 'Ch1 crowd student, no portrait: name chip on Cafeteria', itsuki: 'Ch1 crowd student, no portrait: name chip on Cafeteria',
  rc_kota: 'Ch1 crowd student, no portrait: name chip on Sports Storehouse', rc_yuma: 'Ch1 crowd student, no portrait: name chip on Sports Storehouse', rc_rei: 'Ch1 crowd student, no portrait: name chip on Sports Storehouse', rc_shin: 'Ch1 crowd student, no portrait: name chip on Sports Storehouse', rc_taichi: 'Ch1 crowd student, no portrait: name chip on Sports Storehouse',
  gk_ren: 'Ch1 crowd student, no portrait: name chip on Gouki’s Gym', gk_endo: 'Ch1 crowd student, no portrait: name chip on Gouki’s Gym', gk_saki: 'Ch1 crowd student, no portrait: name chip on Gouki’s Gym', gk_okada: 'Ch1 crowd student, no portrait: name chip on Gouki’s Gym', gk_kei: 'Ch1 crowd student, no portrait: name chip on Gouki’s Gym', gk_mao: 'Ch1 crowd student, no portrait: name chip on Gouki’s Gym', gk_shun: 'Ch1 crowd student, no portrait: name chip on Gouki’s Gym', gk_nana: 'Ch1 crowd student, no portrait: name chip on Gouki’s Gym', gk_riko: 'Ch1 crowd student, no portrait: name chip on Gouki’s Gym',
  rs_ren: 'name only, no lines and no portrait anywhere in the game', rs_taro: 'name only, no lines and no portrait anywhere in the game', rs_jun: 'name only, no lines and no portrait anywhere in the game', rs_sho: 'name only, no lines and no portrait anywhere in the game', rs_hoshi: 'name only, no lines and no portrait anywhere in the game',
  nq_guest0: 'generic "Hotel Guest"', nq_guest1: 'generic "Hotel Guest"', nq_guest2: 'generic "Hotel Guest"',
  nq_regU: 'unnamed shop regular (narrator-only lines)', nq_regM: 'unnamed shop regular (narrator-only lines)', nq_regW: 'unnamed shop regular (narrator-only lines)', nq_regH: 'unnamed shop regular (narrator-only lines)', nq_regR: 'unnamed shop regular (narrator-only lines)', nq_regI: 'unnamed shop regular (narrator-only lines)',
  ck_hostess: 'unnamed club staff', ck_dealer: 'unnamed club staff', ck_bartender: 'unnamed club staff', ck_cashier: 'unnamed club staff', ck_brute: 'unnamed club staff', j6_cdealer: 'unnamed club staff', j6_prize: 'unnamed prize clerk',
  hb_vend: 'unnamed street vendor', hb_look: 'unnamed lookout', hb_sal: 'unnamed salaryman, no portrait', arv_cit: 'unnamed shopkeeper', n13lk: 'unnamed lookout',
  izp_old: 'unnamed izakaya patron', izp_dock: 'unnamed izakaya patron', izp_sal: 'unnamed izakaya patron', izp_gray: 'unnamed izakaya patron', izp_fish: 'unnamed izakaya patron', izp_net: 'unnamed izakaya patron', izp_hat: 'unnamed izakaya patron'
};

/* Old SAVE.cx keys → new row ids, read once by cxBackfill() so nothing a player already unlocked disappears. */
var CODEX2_LEGACY = {
  hall: 'train', c2_alley: 'st_la', c2_market: 'st_sh', c2_canal: 'st_br', c2_lane: 'c2_gym', genji: 'kurogane', vend: 'tip_vend',
  gear: 'tip_gear', c2hide: 'tip_c2hide', c2counter: 'tip_c2counter', c2call: 'tip_c2call', c2sneak: 'tech_sneak', c2assist: 'tech_assist', c2cover: 'tech_cover', quietlamp: 'lore_quietlamp',
  tip_howto: 'tip_howto', tip_safe: 'tip_safe', tip_libdg: 'tip_libdg', tip_artdg: 'tip_artdg', tip_fielddg: 'tip_fielddg', tip_gymdg: 'tip_gymdg', tip_freeroam: 'tip_freeroam', tip_money: 'tip_money', tip_heal: 'tip_heal', dungeon: 'tip_libdg', tags: 'how_moving', tip_soda: 'how_sodas', tip_sodabtn: 'how_sodas'
};

/* Rows with no live table behind them yet (codex_check accepts these ids without a registry source). Keep this list short:
   when the game gains a real table (e.g. a key-item table), delete the line and let the registry carry it. */
var CODEX2_VIRTUAL = {
  key_gouki_medallion: 'no key-item table: SAVE.seal (Gouki’s Medallions held)',
  key_medallions: 'no key-item table: the four Ch2 boss medallions (c2S().e.seal_*)',
  key_kitsune_boy: 'no key-item table: Sota’s handheld (SAVE.hh)',
  shonen_showdown: 'no tutorial table: Kitsune BOY pooled-star combo discount (FFF_COND / SAVE.hh)',
  tech_evolve: 'no technique table: Genji’s evolve lesson (SAVE.evoLesson)'
};

/* Clean inline SVG icons (48×48 viewBox, stroke = currentColor), drawn in the game's phSvg style. No emoji anywhere. */
var CODEX2_ICONS = {
  people: '<circle cx="24" cy="16" r="7"/><path d="M10 40c1.5-8 7-12 14-12s12.5 4 14 12"/>',
  enemies: '<path d="M14 34l20-20M30 10l8 0 0 8M18 38l-8 0 0-8"/><path d="M34 34L14 14M18 10h-8v8M30 38h8v-8"/>',
  places: '<path d="M24 42s-12-12-12-22a12 12 0 0 1 24 0c0 10-12 22-12 22z"/><circle cx="24" cy="20" r="4.5"/>',
  items: '<path d="M10 18h28v20H10z"/><path d="M18 18v-4a6 6 0 0 1 12 0v4"/><path d="M10 26h28"/>',
  guide: '<path d="M10 10h12a4 4 0 0 1 4 4v26a4 4 0 0 0-4-4H10z"/><path d="M38 10H26a4 4 0 0 0-4 4v26a4 4 0 0 1 4-4h12z"/>',
  food: '<path d="M10 24h28a14 14 0 0 1-28 0z"/><path d="M18 18c0-3 2-3 2-6M24 18c0-3 2-3 2-6M30 18c0-3 2-3 2-6"/>',
  drink: '<path d="M15 12h18l-3 28H18z"/><path d="M16 20h16"/>',
  heal: '<rect x="10" y="10" width="28" height="28" rx="6"/><path d="M24 17v14M17 24h14"/>',
  gear: '<circle cx="24" cy="30" r="8"/><path d="M24 22V10M18 12h12"/>',
  outfit: '<path d="M17 10l-7 6 4 6 3-2v18h14V20l3 2 4-6-7-6c-1 3-3 5-7 5s-6-2-7-5z"/>',
  material: '<path d="M24 40c-8-4-12-11-12-20 7 0 12 4 12 10 0-6 5-10 12-10 0 9-4 16-12 20z"/>',
  key: '<circle cx="17" cy="24" r="7"/><path d="M24 24h16M34 24v6M39 24v4"/>',
  book: '<path d="M12 10h20a4 4 0 0 1 4 4v24H16a4 4 0 0 1-4-4z"/><path d="M12 34a4 4 0 0 1 4-4h20"/>',
  card: '<rect x="13" y="8" width="22" height="32" rx="3"/><path d="M19 16h10M19 22h10"/>',
  tip: '<path d="M18 32a10 10 0 1 1 12 0v4H18z"/><path d="M20 40h8"/>',
  technique: '<path d="M14 30c0-6 4-10 10-10h4v-6l8 9-8 9v-6h-4a6 6 0 0 0-6 6v6"/>',
  street: '<path d="M18 40l3-32M30 40l-3-32"/><path d="M24 12v4M24 22v4M24 32v4"/>',
  room: '<path d="M14 40V10h20v30"/><path d="M10 40h28"/><circle cx="29" cy="26" r="1.5"/>',
  lock: '<rect x="13" y="22" width="22" height="18" rx="3"/><path d="M18 22v-5a6 6 0 0 1 12 0v5"/>',
  map: '<path d="M8 12l10-4 12 4 10-4v28l-10 4-12-4-10 4z"/><path d="M18 8v28M30 12v28"/>'
};

/* GG289_TITLE_SAVE_GUARD
 * Root cause of the reload save wipe: CODEX2 cxBackfill() runs at install (and again 2.5 s later) while the Title
 * Screen is still up, before Continue / New Game has loaded fff_world into SAVE. cxSeen() then calls save(), which
 * wrote the default in-memory Chapter 1 SAVE (ch1=0, gouki=0, no ssCards) over the stored fff_world. That disabled
 * New Game Plus and locked every binder card after a reload. While the world has not been built since the page
 * loaded (built === false, i.e. the Title Screen before Continue / New Game / Load), SAVE is not the stored game,
 * so save() must not write. Once enter() builds the world and loads the save, saves work exactly as before. */
(function () {
  if (typeof save !== 'function' || save._gg289TitleGuard) return;
  var _gg289Save0 = save;
  var guarded = function () {
    try {
      if (typeof built !== 'undefined' && !built) {
        try { ev('world:save:skip:title_not_loaded'); } catch (e0) {}
        return false;
      }
    } catch (e) {}
    return _gg289Save0.apply(this, arguments);
  };
  guarded._gg289TitleGuard = 1;
  save = guarded;
})();

/* ===== CODEX_FOLIO_BEGIN ===== */
/* CODEX2_UI.js — Collector's Folio 6-tab Codex (People / Enemies / Places / Items / Skills / Tutorials)
 * + Paginated Tutorial Card Modal & Story Pop-Up Handover (GG-295).
 * Self-contained, clearly delimited drop-in; uses Warm Parchment #E6D3AD + dark ink #181512 on
 * dark charcoal-slate with antique bronze #8C7350 borders throughout. */
(function () {
  'use strict';
  if (typeof CODEX2 === 'undefined') { try { console.warn('CODEX2_UI: CODEX2 table missing'); } catch (e) {} return; }
  if (window.CX2 && window.CX2.v >= 2) return; /* idempotent */

  var ROW = CODEX2,
      ALIAS = (typeof CODEX2_ALIAS !== 'undefined' && CODEX2_ALIAS) || {},
      SKIP = (typeof CODEX2_SKIP !== 'undefined' && CODEX2_SKIP) || {},
      LEG = (typeof CODEX2_LEGACY !== 'undefined' && CODEX2_LEGACY) || {},
      ICONS = (typeof CODEX2_ICONS !== 'undefined' && CODEX2_ICONS) || {};

  var TABS = [
    ['people', 'People'],
    ['enemies', 'Enemies'],
    ['places', 'Places'],
    ['items', 'Items'],
    ['skills', 'Skills'],
    ['tutorials', 'Tutorials']
  ];
  /* Spec 3.7: Chapter sorting ONLY on Enemies, Places, Items; never on People, Skills, Tutorials */
  var CH_TABS = { enemies: 1, places: 1, items: 1 };
  var IDS = Object.keys(ROW);

  var PILLS = {
    people: [['Allies', /^(Party|Allies|Wardens)$/], ['Students', /^(Students|Residents|Gouki.s side)$/], ['Shops', /^(Shopkeepers|Fences)$/], ['Crews', /^(Crew people|Depot)$/], ['Games', /(challengers|players)$/]],
    enemies: [['Bosses', /(boss|Rival|Lieutenants|sub-bosses)/i], ['Crews', /(crews|specialists|delinquents|Possessed)/i], ['Tower', /(Lucky 7|Central Tower)/]],
    places: [['Campus', /^(Campus|Locked|Relay buildings)$/], ['Streets', /(streets|Kitsune-Ch)/i], ['Bases', /^(Boss bases|Syndicate ground|Central Tower)$/], ['Shops', /^Shops and stops$/]],
    items: [['Heals', /^Heals$/], ['Food', /^Food and drink$/], ['Gear', /^(Gear|Outfits)$/], ['Other', /^(Shop goods|Crafting materials|Key items)$/]]
  };
  function pillOf(tab, group) { var P = PILLS[tab] || []; for (var i = 0; i < P.length; i++) if (P[i][1].test(group)) return P[i][0]; return ''; }

  var S = { tab: 'people', ch: '', pill: '', sel: '', scroll: {}, from: '' };
  var NMX = function () { try { return NM; } catch (e) { return {}; } };

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function strip(s) { return String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim(); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
  function human(id) { return String(id).replace(/^(c2_|mb2_|mb_|st_|how_|tip_|tech_|gsk_|heal_|food_|mat_|gear_|outfit_|book_|card_|lore_|guide_)/, '').replace(/_/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); }); }
  function svg(name, cls) { var p = ICONS[name] || ICONS.tip || ICONS.map || ''; return '<svg class="cx2-ic ' + (cls || '') + '" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  function chNow() { try { return Math.min(2, (typeof chN === 'function' ? chN() : 1) | 0 || 1); } catch (e) { return 1; } }
  function sv() { SAVE.cx2 = SAVE.cx2 || {}; SAVE.cx2New = SAVE.cx2New || {}; if (!Array.isArray(SAVE.cx2SkillOrder)) SAVE.cx2SkillOrder = []; if (!Array.isArray(SAVE.cx2TutOrder)) SAVE.cx2TutOrder = []; return SAVE.cx2; }
  function normTab(tab) {
    if (tab === 'guide') return 'tutorials';
    for (var i = 0; i < TABS.length; i++) if (TABS[i][0] === tab) return tab;
    return 'people';
  }
  function pushOrder(arrKey, id) {
    try {
      if (!SAVE || !id) return;
      var a = SAVE[arrKey];
      if (!Array.isArray(a)) a = SAVE[arrKey] = [];
      if (a.indexOf(id) < 0) a.push(id);
    } catch (e) {}
  }

  /* ---------- id resolution ---------- */
  var ROOMIDX = {};
  IDS.forEach(function (k) { (ROW[k].rooms || []).forEach(function (r) { if (!ROOMIDX[r]) ROOMIDX[r] = k; }); });
  function resolve(id) {
    id = String(id == null ? '' : id); if (!id || SKIP[id]) return '';
    if (ROW[id]) return id;
    var a = ALIAS[id]; if (a && ROW[a]) return a;
    var l = LEG[id]; if (l) { if (ROW[l]) return l; if (ALIAS[l] && ROW[ALIAS[l]]) return ALIAS[l]; }
    var b = id.replace(/g$/, '').replace(/_j$/, ''); if (b !== id && b) return resolve(b);
    if (ROOMIDX[id]) return ROOMIDX[id];
    return '';
  }

  /* ---------- unlock state (auto-derived from live SAVE for skills, Ch2, Ch3+) ---------- */
  function flagOk(r) { try { return !!eval(r.flag); } catch (e) { return false; } }
  function skillLiveUnlocked(id) {
    try {
      if (id === 'tech_sneak') return !!(SAVE.c2les && SAVE.c2les.sneak);
      if (id === 'tech_assist') return !!(SAVE.c2les && SAVE.c2les.assist);
      if (id === 'tech_cover') return !!(SAVE.c2les && SAVE.c2les.cover);
      if (id === 'tech_evolve') return !!(SAVE.c2les && (SAVE.c2les.evolve || (SAVE.c2les.sneak && SAVE.c2les.assist)));
      if (/^gsk_/.test(id)) return !!(SAVE.gsk && SAVE.gsk[id.slice(4)]);
    } catch (e) {}
    return false;
  }
  function unlocked(id) {
    var r = ROW[id]; if (!r) return false;
    if (r.unlock === 'chapter') return chNow() >= (r.ch || 1);
    if (r.unlock === 'flag' && r.flag && flagOk(r)) return true;
    if (r.tab === 'skills' && skillLiveUnlocked(id)) return true;
    return !!(SAVE.cx2 && SAVE.cx2[id]);
  }
  function cxSeen(id, quiet) {
    var k = resolve(id); if (!k) return '';
    var s = sv();
    if (s[k]) return k;
    s[k] = 1;
    if (ROW[k] && ROW[k].tab === 'skills') { pushOrder('cx2SkillOrder', k); pushOrder('cx2TutOrder', k); }
    else if (ROW[k] && ROW[k].tab === 'tutorials') { pushOrder('cx2TutOrder', k); }
    if (!quiet) { SAVE.cx2New[k] = 1; }
    try { if (typeof svHas === 'function' ? svHas() : true) save(); } catch (e) {}
    try { ev('world:codex2:seen:' + k); } catch (e) {}
    return k;
  }
  function cxBackfill() {
    var s = sv(), n = 0;
    var mark = function (id) { return put(id); };
    function put(id) {
      var k = resolve(id);
      if (k && !s[k]) { s[k] = 1; n++; }
      if (k && ROW[k]) {
        if (ROW[k].tab === 'skills') { pushOrder('cx2SkillOrder', k); pushOrder('cx2TutOrder', k); }
        else if (ROW[k].tab === 'tutorials') { pushOrder('cx2TutOrder', k); }
      }
    }
    try {
      put('ryo'); put('aoi');
      var cx = SAVE.cx || {}; Object.keys(cx).forEach(function (k) { if (cx[k]) put(k); });
      var tp = SAVE.tips || {}; Object.keys(tp).forEach(function (k) { if (tp[k]) put('tip_' + k); });
      var gr = SAVE.gear || {}; Object.keys(gr).forEach(function (k) { if (gr[k]) put('gear_' + k); });
      var fd = SAVE.food || {}; Object.keys(fd).forEach(function (k) { if (fd[k]) put('food_' + k); });
      var mt = SAVE.mat || {}; Object.keys(mt).forEach(function (k) { if (mt[k]) put('mat_' + k); });
      var of = SAVE.outfits || {}; Object.keys(of).forEach(function (k) { if (of[k]) put('outfit_' + k); });
      var hl = SAVE.heal || {}; Object.keys(hl).forEach(function (k) { if (hl[k]) put('heal_' + k); });
      Object.keys(SAVE.soda || {}).forEach(function (k) { if (SAVE.soda[k] > 0) put('soda'); }); /* SAVE.soda is { flavour: count } */
      var ls = SAVE.c2les || {}; ['sneak', 'assist', 'cover', 'evolve'].forEach(function (k) { if (ls[k]) put('tech_' + k); });
      Object.keys(SAVE.gsk || {}).forEach(function (k) { if (SAVE.gsk[k]) mark('gsk_' + k); });
      var rm = (SAVE.dg && SAVE.dg.seen) || {}; Object.keys(rm).forEach(function (k) { if (rm[k]) put(k); });
      var c2 = (SAVE.dg && SAVE.dg.c2 && SAVE.dg.c2.seen) || {}; Object.keys(c2).forEach(function (k) { if (c2[k]) put(k); });
      if (SAVE.gouki) { put('gouki'); put('key_gouki_medallion'); }
      if (SAVE.c2 && SAVE.c2.slip) put('c2_slip');
      if (typeof STORY !== 'undefined' && STORY && STORY.bond && STORY.bond(SAVE).path) put('bond');
      if ((typeof hhOwn === 'function' && hhOwn()) || (SAVE.hh && (SAVE.hh.own || SAVE.hh.w))) put('shonen_showdown');
      /* Old-save backfill kept from the pre-Folio Codex (base 6c875823): the Folio rewrite dropped these sources. */
      Object.keys(SAVE.mb || {}).forEach(function (k) { if (SAVE.mb[k]) put(k); });
      Object.keys(SAVE.craft || {}).forEach(function (k) { if (SAVE.craft[k]) put('heal_' + k); });
      if (Array.isArray(SAVE.heal)) SAVE.heal.forEach(function (k) { put('heal_' + k); });
      Object.keys(SAVE.cxFood || {}).forEach(function (k) { if (SAVE.cxFood[k]) put('food_' + k); });
      Object.keys(SAVE.cxItem || {}).forEach(function (k) { if (SAVE.cxItem[k]) put(k); });
      if (typeof gearS === 'function') Object.keys(gearS().own || {}).forEach(function (k) { put('gear_' + k); });
      if (SAVE.gouki || SAVE.ch1) { put('gouki'); put('gym'); }
      var c2e = (SAVE.dg && SAVE.dg.c2 && SAVE.dg.c2.e) || {};
      if (chNow() >= 2 || (SAVE.dg && SAVE.dg.c2)) put('tip_c2map');
      if (c2e.gymIn || c2e.genji) put('tip_c2hq');
      if (c2e.hideTip) mark('tip_c2hide');
      if (c2e.called) mark('tip_c2call');
      if (c2e.dclockSeen || (SAVE.cx2 && (SAVE.cx2.c2_depot || SAVE.cx2.c2_nq_dclock))) mark('tip_dpsafe');
      if ((SAVE.c2les && (SAVE.c2les.cover || SAVE.c2les.assist || SAVE.c2les.sneak)) || (SAVE.cx && SAVE.cx.c2counter)) mark('tip_c2counter');
      if (c2e.genji && ((SAVE.c2les && (SAVE.c2les.assist || SAVE.c2les.sneak || SAVE.c2les.cover)) || (SAVE.evo && Object.keys(SAVE.evo).length))) put('tech_evolve');
      if (typeof FFF_C2QUAD === 'object' && FFF_C2QUAD && FFF_C2QUAD.BOSS && typeof FFF_C2QUAD.progress === 'function') Object.keys(FFF_C2QUAD.BOSS).forEach(function (b) { try { ((FFF_C2QUAD.progress(b) || {}).won || []).forEach(function (s) { put('st_' + s); }); } catch (e) {} });
      var inChapter = (typeof c2On === 'function') && c2On();
      if (inChapter && typeof c2Room === 'function') { try { var curRm = c2Room(); put(curRm); if (curRm === 'dclock') { c2e.dclockSeen = 1; mark('tip_dpsafe'); } } catch (e) {} }
      if (n && (typeof svHas === 'function' ? svHas() : true)) { try { save(); } catch (e) {} }
    } catch (e) { try { ev('world:codex2:backfill:err:' + (e && e.message)); } catch (e2) {} }
    return n;
  }

  /* ---------- live names, portraits, stats ---------- */
  function cdOf(id) { try { return (CD.chars || {})[id] || null; } catch (e) { return null; } }
  function silOf(id, row) {
    var pid = (row && row.pt) || id, u = '';
    try {
      if (IMG[pid + '_fig']) u = IMG[pid + '_fig'];
      if (!u && cdOf(pid) && cdOf(pid).fig && IMG[cdOf(pid).fig]) u = IMG[cdOf(pid).fig];
    } catch (e) {}
    return u || '';
  }
  function portrait(id, row) {
    var pid = (row && row.pt) || id, u = '';
    try { if (typeof ptPaintUrl === 'function') u = ptPaintUrl(pid, 'neutral') || ''; } catch (e) {}
    try {
      if (!u && PT[pid] && IMG[PT[pid]]) u = IMG[PT[pid]];
      if (!u && IMG[pid + '_fig']) u = IMG[pid + '_fig'];
      if (!u && cdOf(pid) && cdOf(pid).fig && IMG[cdOf(pid).fig]) u = IMG[cdOf(pid).fig];
    } catch (e) {}
    return u;
  }
  var HOWIDX = null;
  function howById(id) { if (!HOWIDX) { HOWIDX = {}; try { HOWTO.forEach(function (t) { HOWIDX['how_' + slug(t[0])] = t; }); } catch (e) {} } return HOWIDX[id]; }
  function helpKey(k) { try { if (HELP[k]) return k; var A = typeof TIP_ALIAS === 'object' ? TIP_ALIAS : {}; return Object.keys(A).filter(function (x) { return A[x] === k && HELP[x]; })[0] || ''; } catch (e) { return ''; } }
  var HEALN = { candy: 'Candy bar', dress: 'Healing Dressing', potion: 'Kampo Potion' };
  function streetName(k) {
    var v = ''; try { v = (FFF_ROSTER.NAME || {})[k] || ''; if (!v) { var B = FFF_C2QUAD.BOSS; Object.keys(B).forEach(function (b) { (B[b].streets || []).forEach(function (q) { if (q.id === k && !v) v = q.name; }); }); } } catch (e) {}
    return v;
  }
  function nameOf(id) {
    var r = ROW[id] || {}, k, v;
    if (r.name) return r.name;
    try {
      if (r.tab === 'people' || r.tab === 'enemies') { v = NMX()[id] || (cdOf(id) || {}).name; if (v && !/^\?+$/.test(v)) return v; }
      if (/^st_/.test(id)) { v = streetName(id.slice(3)); if (v) return v; }
      if (r.tab === 'places' && r.rooms && r.rooms[0] && INT[r.rooms[0]] && INT[r.rooms[0]].n) return INT[r.rooms[0]].n;
      if (r.tab === 'places' && INT[id] && INT[id].n) return INT[id].n;
      if (/^food_/.test(id)) { v = (FOODS[id.slice(5)] || {}).n; if (v) return v; }
      if (/^gear_/.test(id)) { v = (GEAR[id.slice(5)] || {}).n; if (v) return v; }
      if (/^mat_/.test(id)) { k = id.slice(4); v = (HERB[k] || {}).n || PH_MAT[k]; if (v) return v; }
      if (/^heal_/.test(id) && HEALN[id.slice(5)]) return HEALN[id.slice(5)];
      if (id === 'soda') return 'Soda';
      if (/^how_/.test(id) && howById(id)) return strip(howById(id)[0]);
      if (/^tip_/.test(id)) { k = helpKey(id.slice(4)); if (k) return strip(HELP[k][0]); }
      if (/^tech_/.test(id) && typeof C2TECH === 'object' && C2TECH[id.slice(5)]) return C2TECH[id.slice(5)].n;
      if (/^gsk_/.test(id) && typeof OPN_CX === 'object') { k = id.slice(4); v = OPN_CX[k] && OPN_CX[k].n && OPN_CX[k].n[0]; if (v) return v; }
      if (id === 'bond') return 'The Bond';
    } catch (e) {}
    return human(id);
  }
  function iconOf(id) {
    var r = ROW[id] || {};
    if (r.tab === 'places') return /^st_/.test(id) ? 'street' : (r.group === 'Shops and stops' ? 'shop' : 'place');
    if (r.tab === 'items') return /^food_|^soda$/.test(id) ? 'food' : (/^gear_|^outfit_/.test(id) ? 'gear' : (/^key_/.test(id) || id === 'c2_slip' ? 'key' : (/^mat_/.test(id) ? 'mat' : 'heal')));
    if (r.tab === 'skills') return 'tech';
    if (r.tab === 'tutorials') return /^tip_/.test(id) ? 'tip' : 'how';
    return r.tab || 'tip';
  }
  var STRIPE = { people: '#8C7350', enemies: '#b8706c', places: '#7fae95', items: '#b9a36a', skills: '#a9a6c9', tutorials: '#7f9cc4' };
  function stripeOf(r) { return STRIPE[r.tab] || '#8C7350'; }

  /* ---------- rows for (tab, chapter) ---------- */
  function rowsOf(tab, ch) {
    tab = normTab(tab);
    var cur = chNow(), out = [];
    var useCh = CH_TABS[tab] ? String(ch || cur) : 'all';
    IDS.forEach(function (id, i) {
      var r = ROW[id]; if (r.tab !== tab) return;
      if (r.ch > cur && useCh !== 'all') return;
      if (useCh !== 'all' && String(r.ch) !== String(useCh)) return;
      var ok = unlocked(id);
      out.push({ id: id, i: i, row: r, ch: r.ch, group: r.group, ok: ok, name: ok ? nameOf(id) : '???', isNew: !!(ok && SAVE.cx2New && SAVE.cx2New[id]) });
    });
    /* Same order as the previous Codex: on All, the current chapter first, then groups in table order */
    var gi = {}; out.forEach(function (x) { if (!(x.group in gi)) gi[x.group] = Object.keys(gi).length; });
    out.sort(function (a, b) { return (a.ch !== b.ch && useCh === 'all' && CH_TABS[tab] ? b.ch - a.ch : 0) || (gi[a.group] - gi[b.group]) || (a.i - b.i); });
    return out;
  }

  /* ---------- where is it, and Show on map ---------- */
  var C2KEY = {}; try { Object.keys(C2R).forEach(function (k) { C2KEY[C2R[k]] = k; }); } catch (e) {}
  var STREETPIN = { br: 'station', mi: 'station', qy: 'depot', ap: 'depot' };
  var BASEPIN = { arcade: 'arcade', game: 'game', sento: 'bath', depot: 'depot', roof: 'tower' };
  var PIN_OF_KEY = { sento: 'bath', roof: 'tower', clinic: 'clinic', gym: 'gym', arcade: 'arcade', game: 'game', depot: 'depot', town: 'station' };
  var CAMPUS = { dl_: 'library', am_: 'artwing', cf_: 'cafeteria', sf_: 'storehouse', gy_: 'gym', train: 'gym', room: 'infirmary', hall: 'main' };
  function campusPlace(room) {
    try {
      if (PLACES.some(function (p) { return p.id === room; })) return room;
      for (var p in CAMPUS) if (room.indexOf(p) === 0 || room === p) return CAMPUS[p];
    } catch (e) {} return '';
  }
  function bossOfStreet(key) { try { var B = FFF_C2QUAD.BOSS, r = ''; Object.keys(B).forEach(function (b) { (B[b].streets || []).forEach(function (s) { if (s.id === key) r = B[b].base; }); }); return r; } catch (e) { return ''; } }
  /* -> { ch: 1|2, pin: <c2 pin key>|campus place id, label } or null */
  function where(id) {
    var r = ROW[id] || {}, rooms = (r.rooms || []).slice(), pin = '', camp = '', label = '', k, base;
    try {
      if (/^st_/.test(id)) { k = id.slice(3); label = streetName(k) || nameOf(id); base = bossOfStreet(k); pin = base ? BASEPIN[base] : (STREETPIN[k] || 'station'); }
      else if (r.tab === 'people' || r.tab === 'enemies') {
        var home = (FFF_ROSTER.HOME || {})[id], st = typeof FFF_ROSTER.streetOf === 'function' ? FFF_ROSTER.streetOf(id) : '';
        if (home) rooms.unshift(INT[home] ? home : (C2R[home] || home));
        else if (st) { label = streetName(st); base = bossOfStreet(st); pin = base ? BASEPIN[base] : (STREETPIN[st] || 'station'); }
        else if (/^mb2_/.test(id)) { var bb = { mb2_arcade: 'arcade', mb2_game: 'game', mb2_sento: 'sento', mb2_depot: 'depot' }[id]; if (bb) pin = BASEPIN[bb]; }
        else if (id === 'c2_boss') pin = 'tower';
      }
    } catch (e) {}
    for (var i = 0; i < rooms.length && !pin && !camp; i++) {
      var rm = rooms[i]; k = C2KEY[rm] || (C2R[rm] ? rm : '');
      if (k) { pin = PIN_OF_KEY[k] || (/^(clinic|gym|arcade|game|depot)$/.test(k) ? k : ''); if (!pin) { pin = 'station'; } label = label || (INT[rm] || {}).n || ''; }
      else { camp = campusPlace(rm); if (camp) label = label || (INT[rm] || {}).n || ''; }
    }
    if (!pin && !camp && r.tab === 'places') { if ((r.ch || 1) === 2) pin = 'station'; else camp = campusPlace(id); }
    if (!pin && !camp) return null;
    if (!label && r.role && r.role.indexOf('\u00b7') >= 0) label = r.role.split('\u00b7').pop().trim();
    return { ch: pin ? 2 : 1, pin: pin, camp: camp, label: label || nameOf(id) };
  }
  var lastMap = { ok: false };
  function showOnMap(id) {
    var t = where(id); lastMap = { ok: false, id: id }; CX2.lastMap = lastMap;
    if (!t) { try { toast('No spot on the map for this one.'); } catch (e) {} return; }
    var c2 = (typeof c2On === 'function') && c2On();
    /* Other-chapter places: say so inside the Codex (the world toast is blocked in Ch1/Ch2 and sits under the pause menu) */
    if (t.ch === 2 && !c2) { S.mapNote = { id: id, txt: 'That is in Kitsune-Chūō (Chapter 2), not on this map.' }; render(true); return; }
    if (t.ch === 1 && c2) { S.mapNote = { id: id, txt: 'That is back on the school campus (Chapter 1), not on this map.' }; render(true); return; }
    S.from = id; W.cx2Back = 1; pause('map');
    var o = document.getElementById('wpause'), el = null;
    if (o) el = t.pin ? o.querySelector('.c2pin[data-k="' + t.pin + '"]') : o.querySelector('.mk[data-id="' + t.camp + '"]');
    if (!el) { lastMap = { ok: false, id: id, why: 'no pin on this map' }; CX2.lastMap = lastMap; return; }
    el.classList.add('cx2ping');
    try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    var pane = o.querySelector('.ppane');
    if (pane) { var n = document.createElement('div'); n.className = 'cx2-mapnote'; n.innerHTML = '<span>Showing: <b>' + esc(t.label) + '</b></span><button type="button" data-cx2-back-map>Back to Codex</button>'; pane.insertBefore(n, pane.firstChild); }
    lastMap = { ok: true, id: id, pin: t.pin || t.camp, label: t.label }; CX2.lastMap = lastMap;
    try { ev('world:codex2:map:' + id); } catch (e) {}
  }

  /* =====================================================================
   * REAL GAME DATA FOR SKILLS TAB (Mockup 09)
   * Every effect line comes strictly from live C2TECH / OPN_CX data.
   * ===================================================================== */
  function skillMeta(id) {
    var m = {
      tech_assist: {
        group: 'core', name: 'Sync Break', src: 'GENJI', img: 'portraits/genji_neutral.webp',
        cat: 'combat', sub: 'Combat · Genji',
        eff: 'Break an enemy\u2019s stance: Ryo\u2019s Guard Break on a shield, or Aoi\u2019s Counter on a fist. Your partner tags in <em>free</em> and acts first. <em>Once per round</em>; a boss breaks <em>once per fight</em>.'
      },
      tech_cover: {
        group: 'core', name: 'Cover Up', src: 'GENJI', img: 'portraits/genji_neutral.webp',
        cat: 'combat', sub: 'Combat · Genji',
        eff: 'When an enemy card hits more than once, the first hit lands normally and each later hit deals <em>1 less damage</em> (never below 0). Single-hit attacks are unchanged.'
      },
      tech_sneak: {
        group: 'core', name: 'Sneak Attack', src: 'GENJI', img: 'portraits/genji_neutral.webp',
        cat: 'stealth', sub: 'Stealth · Genji',
        eff: '<em>+10 Spirit</em> from front ambush · <em>+20 Spirit</em> from back ambush. No bonus on bosses.'
      },
      tech_evolve: {
        group: 'core', name: 'Evolve Moves', src: 'GENJI', img: 'portraits/genji_neutral.webp',
        cat: 'combat', sub: 'Combat · Genji',
        eff: 'Talk to Genji at Kurogane Gym to evolve your basic moves into stronger branches when ready.'
      },
      gsk_alley: {
        group: 'street', name: 'Alley Cat', src: 'NAILS', img: 'portraits/nails_calm.webp',
        cat: 'street', sub: 'Street Skills · Nails',
        eff: 'Walk, don\u2019t run: enemies see you <em>40% less far</em> and notice you at <em>half speed</em>. An unseen back ambush on a crew of <em>3 or fewer</em> gives a <em>free first turn</em> (back strike leaves him at <em>62% HP</em>).'
      },
      gsk_cheap: {
        group: 'street', name: 'Cheap Shot', src: 'NAILS', img: 'portraits/nails_calm.webp',
        cat: 'street', sub: 'Street Skills · Nails',
        eff: 'Back strike an unseen foe: lone foe is <em>KO’d quietly</em>; in a crew, he drops and the fight starts <em>1 man short</em>.'
      },
      gsk_hanabi: {
        group: 'street', name: 'Hanabi Shot', src: 'GŌDA', img: 'portraits/goda_calm.webp',
        cat: 'street', sub: 'Street Skills · Gōda',
        eff: 'Tap the bottom-right <em>SPECIAL</em> button when lit, with an enemy within <em>240 px</em>, to blast for <em>10 Spirit</em>: the first wave starts at <em>80% HP</em> with no Guard this round. Aoi uses Senkō Arc.'
      },
      gsk_finale: {
        group: 'street', name: 'Grand Finale', src: 'GŌDA', img: 'portraits/goda_calm.webp',
        cat: 'street', sub: 'Street Skills · Gōda',
        eff: 'Upgrades Hanabi Shot: reaches <em>300 px</em> for the same 10 Spirit. Everyone hit takes <em>2 spark damage each turn</em> for 3 turns, and the lead foe is <em>stunned 1 turn</em>.'
      },
      gsk_kamikaze: {
        group: 'street', name: 'Kamikaze Line', src: 'MASA', img: 'portraits/masa_calm.webp',
        cat: 'street', sub: 'Street Skills · Masa',
        eff: 'Press and hold a foe who has seen you, 120–260 px away, for a free rush: the first wave starts at <em>70% HP</em> with <em>0 Guard</em>. Running into a chaser knocks him down.'
      },
      gsk_redline: {
        group: 'street', name: 'Redline', src: 'TAKA', img: 'portraits/masa_calm.webp',
        cat: 'street', sub: 'Street Skills · Taka',
        eff: 'In every fight: <em>+5 Spirit</em> on each of your first 3 turns, and your first hit breaks Guard (<em>+3 damage</em>). After a rush, the lead foe loses his first turn.'
      },
      gsk_house: {
        group: 'street', name: 'House Rules', src: 'JIN', img: 'portraits/jin_calm.webp',
        cat: 'street', sub: 'Street Skills · Jin',
        eff: 'Every fight (bosses included): pick <em>1 card</em> from your deck for your opening hand before random draw.'
      },
      gsk_ace: {
        group: 'street', name: 'Ace Up the Sleeve', src: 'JIN', img: 'portraits/jin_calm.webp',
        cat: 'street', sub: 'Street Skills · Jin',
        eff: 'Pick <em>2 cards</em> for your opening hand. Your first pick is marked: when it lands it deals <em>+3 damage</em> and you <em>draw 1</em> (once per turn).'
      }
    };
    return m[id] || null;
  }

  function orderedIds(ids, orderKey) {
    var ord = (SAVE && Array.isArray(SAVE[orderKey])) ? SAVE[orderKey] : [];
    return ids.slice().sort(function (a, b) {
      var ia = ord.indexOf(a), ib = ord.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return 0;
    });
  }

  /* =====================================================================
   * CATEGORY ICONS FOR TUTORIALS TAB (Mockup 10)
   * ===================================================================== */
  var CAT_META = {
    combat:  { label: 'COMBAT',  cls: 'c-combat',  svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4l16 16M20 4L4 20"/><path d="M3 6l3-3M18 21l3-3"/></svg>' },
    stealth: { label: 'STEALTH', cls: 'c-stealth', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/></svg>' },
    street:  { label: 'STREET',  cls: 'c-street',  svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg>' },
    bond:    { label: 'BOND',    cls: 'c-bond',    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>' },
    explore: { label: 'EXPLORE', cls: 'c-explore', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M12 8v5"/></svg>' }
  };

  function tutCategoryOf(id) {
    var sm = skillMeta(id);
    if (sm) return sm.cat;
    if (id === 'bond' || id === 'perk_combo_fuel') return 'bond';
    if (/^tip_(c2hide|safe|dpsafe|c2hq|c2map|libdg|artdg|cafedg|fielddg|gymdg|vend|bike|c2call|librest|artrest|racerest)|^lore_|^how_(moving|yen|sodas|switch_menu|health)$/.test(id)) return 'explore';
    return 'combat';
  }

  function tutSubOf(id) {
    var sm = skillMeta(id);
    if (sm) return sm.sub;
    if (id === 'perk_combo_fuel') return 'Bond Perk · Bond Level 4';
    if (id === 'bond') return 'Bond · Basics';
    var cat = tutCategoryOf(id);
    var catN = cat === 'explore' ? 'Exploration' : (cat === 'stealth' ? 'Stealth' : (cat === 'street' ? 'Street Skills' : (cat === 'bond' ? 'Bond' : 'Combat')));
    return catN + ' · ' + (/^how_/.test(id) ? 'Basics' : (/^lore_/.test(id) ? 'Archive' : 'Field Guide'));
  }

  /* =====================================================================
   * PAGINATED TUTORIAL CARDS DATA (Mockups 11 & 12)
   * Every card uses real game numbers from C2TECH / OPN_CX / STORY / HOWTO / HELP.
   * ===================================================================== */
  function diagramAlleyP1() {
    return '<svg class="bg" viewBox="0 0 264 224" preserveAspectRatio="none">' +
      '<defs><linearGradient id="cf-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2d675" stop-opacity=".62"/><stop offset="1" stop-color="#f2d675" stop-opacity=".06"/></linearGradient></defs>' +
      '<path d="M24 0v224M240 0v224" stroke="#3d3830" stroke-width="1"/>' +
      '<path d="M132 76 L72 0 L192 0 Z" fill="url(#cf-cone)"/>' +
      '<path d="M132 146 L132 104" stroke="#E6D3AD" stroke-width="2.5" stroke-dasharray="5 5"/>' +
      '<path d="M126 110 L132 100 L138 110" fill="#E6D3AD"/></svg>' +
      '<div class="lab" style="left:8px;top:8px">ENEMY SIGHT</div>' +
      '<div class="tok" style="width:54px;height:54px;left:50%;margin-left:-27px;top:40px"><img src="portraits/chinpira_neutral.webp" alt=""></div>' +
      '<div class="lab" style="right:6px;top:56px;padding-right:9px">FACES AWAY ↑</div>' +
      '<div class="lab" style="left:8px;top:114px;text-align:center">APPROACH<br>FROM BEHIND</div>' +
      '<div class="tok" style="width:54px;height:54px;left:50%;margin-left:-27px;top:144px"><img src="portraits/ryo_neutral.webp" alt=""></div>' +
      '<div class="lab" style="left:calc(50% + 34px);top:162px">RYO</div>' +
      '<div class="by">LEARNED FROM NAILS</div>';
  }
  function diagramAlleyP2() {
    return '<div class="cf-d2">' +
      '<div class="row-foe"><div class="tok2"><img src="portraits/chinpira_neutral.webp" alt=""></div>' +
      '<div class="finfo"><div class="ftop"><span class="fname">STREET CREW</span><span class="fbadge">FREE TURN</span></div>' +
      '<div class="bar"><div class="bar-fill" style="width:62%"></div><div class="bar-cut" style="width:38%"></div></div>' +
      '<div class="fsub"><span>62% HP back strike</span><em>Crews of 3 or fewer</em></div></div></div>' +
      '<div class="pills">' +
      '<div class="pill gold"><small>With Sneak Attack</small><b>+20 Spirit</b><span>Back ambush bonus</span></div>' +
      '<div class="pill crimson"><small>Chains Into</small><b>Cheap Shot</b><span>Drops 1 unseen foe</span></div>' +
      '</div>' +
      '<div class="note-line">RUNNING BREAKS STEALTH · NO FREE TURN ON BOSSES</div></div>';
  }
  function diagramMetricCards(imgUrl, whoLabel, badgeTxt, rows, footNote) {
    return '<div class="cf-d2">' +
      '<div class="row-foe"><div class="tok2"><img src="' + esc(imgUrl) + '" alt=""></div>' +
      '<div class="finfo"><div class="ftop"><span class="fname">' + esc(whoLabel) + '</span><span class="fbadge">' + esc(badgeTxt) + '</span></div>' +
      '<div class="cf-dlist">' + rows.map(function (r) {
        return '<div class="cf-dl"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>';
      }).join('') + '</div></div></div>' +
      (footNote ? '<div class="note-line">' + esc(footNote) + '</div>' : '') + '</div>';
  }
  function diagramTwoPills(imgUrl, headline, badge, p1, p2, footNote) {
    return '<div class="cf-d2">' +
      '<div class="row-foe"><div class="tok2"><img src="' + esc(imgUrl) + '" alt=""></div>' +
      '<div class="finfo"><div class="ftop"><span class="fname">' + esc(headline) + '</span><span class="fbadge">' + esc(badge) + '</span></div></div></div>' +
      '<div class="pills">' +
      '<div class="pill gold"><small>' + esc(p1[0]) + '</small><b>' + esc(p1[1]) + '</b><span>' + esc(p1[2]) + '</span></div>' +
      '<div class="pill crimson"><small>' + esc(p2[0]) + '</small><b>' + esc(p2[1]) + '</b><span>' + esc(p2[2]) + '</span></div>' +
      '</div>' +
      (footNote ? '<div class="note-line">' + esc(footNote) + '</div>' : '') + '</div>';
  }


  function stickFig(x, y, color, scale) {
    var k = scale || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linecap="round">' +
      '<circle cx="0" cy="-10" r="4.2" fill="' + color + '" stroke="none"/>' +
      '<path d="M0 -5.5 V6 M0 -2 L-6 2 M0 -2 L6 2 M0 6 L-4.5 13 M0 6 L4.5 13"/></g>';
  }
  function diagramRoomGuards() {
    return '<svg class="bg" viewBox="0 0 320 224" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="6" y="6" width="308" height="212" rx="4" fill="#151311" stroke="#8C7350"/>' +
      '<text x="160" y="22" text-anchor="middle" fill="#E6D3AD" font-size="8.5" font-family="Cinzel,Georgia,serif">CARRYING AN ITEM CHANGES THE GUARD</text>' +
      '<rect x="14" y="30" width="142" height="118" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="85" y="44" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">EMPTY HANDS</text>' +
      stickFig(48, 78, '#f2d675', 0.95) +
      '<text x="48" y="112" text-anchor="middle" fill="#f2d675" font-size="7" font-family="Cinzel,Georgia,serif">GUARD</text>' +
      '<path d="M56 74 L118 58 L118 96 Z" fill="#f2d675" fill-opacity=".28" stroke="#f2d675" stroke-opacity=".85"/>' +
      stickFig(124, 86, '#E6D3AD', 0.78) +
      '<text x="124" y="118" text-anchor="middle" fill="#E6D3AD" font-size="7" font-family="Cinzel,Georgia,serif">RYO</text>' +
      '<text x="85" y="138" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Normal view</text>' +
      '<rect x="164" y="30" width="142" height="118" rx="3" fill="#1c1916" stroke="#9e4a48"/>' +
      '<text x="235" y="44" text-anchor="middle" fill="#f0a8a4" font-size="8" font-family="Cinzel,Georgia,serif">CARRYING CRATE</text>' +
      stickFig(190, 76, '#f2d675', 0.95) +
      '<text x="190" y="112" text-anchor="middle" fill="#f2d675" font-size="7" font-family="Cinzel,Georgia,serif">GUARD</text>' +
      '<path d="M198 72 L286 48 L292 112 L200 96 Z" fill="#d46a64" fill-opacity=".30" stroke="#d46a64"/>' +
      stickFig(248, 92, '#E6D3AD', 0.78) +
      '<rect x="255" y="89" width="15" height="11" rx="1" fill="#b9a36a" stroke="#E6D3AD" stroke-width=".8"/>' +
      '<path d="M259 89 v11 M262.5 89 v11 M266 89 v11" stroke="#6d5a32" stroke-width=".7"/>' +
      '<text x="252" y="122" text-anchor="middle" fill="#E6D3AD" font-size="7" font-family="Cinzel,Georgia,serif">RYO + CRATE</text>' +
      '<text x="235" y="138" text-anchor="middle" fill="#f0a8a4" font-size="7.5" font-family="Archivo,sans-serif">Wider view · notices faster</text>' +
      '<rect x="14" y="156" width="142" height="52" rx="3" fill="#1a1714" stroke="#8C7350"/>' +
      '<text x="85" y="176" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">NO RUNNING</text>' +
      '<text x="85" y="192" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Crate in arms stops the run</text>' +
      '<rect x="164" y="156" width="142" height="52" rx="3" fill="#1a1714" stroke="#9e4a48"/>' +
      '<text x="235" y="176" text-anchor="middle" fill="#f0a8a4" font-size="8" font-family="Cinzel,Georgia,serif">FIGHT DROPS IT</text>' +
      '<text x="235" y="192" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Back where it was found</text>' +
      '</svg>';
  }
  function diagramSafeRoom() {
    return '<svg class="bg" viewBox="0 0 320 224" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="6" y="6" width="308" height="212" rx="4" fill="#151311" stroke="#8C7350"/>' +
      '<rect x="58" y="28" width="210" height="168" fill="#1c1916" stroke="#8C7350"/>' +
      '<rect x="48" y="86" width="14" height="50" fill="#100f0d" stroke="#E6D3AD" stroke-width="1.5"/>' +
      stickFig(28, 118, '#8a8074', 0.78) +
      '<path d="M36 104 H50" stroke="#d46a64" stroke-width="1.6"/>' +
      '<path d="M46 100 L52 104 L46 108" fill="none" stroke="#d46a64" stroke-width="1.5"/>' +
      '<path d="M40 98 L48 112" stroke="#d46a64" stroke-width="1.6"/>' +
      '<path d="M40 68 L54 88" stroke="#E6D3AD" stroke-width="1"/>' +
      '<text x="14" y="72" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">DOORWAY</text>' +
      '<text x="10" y="150" fill="#f0a8a4" font-size="7.5" font-family="Cinzel,Georgia,serif">ENEMIES</text>' +
      '<text x="10" y="160" fill="#f0a8a4" font-size="7.5" font-family="Cinzel,Georgia,serif">STOP HERE</text>' +
      '<rect x="108" y="112" width="86" height="26" rx="6" fill="#2a241c" stroke="#E6D3AD"/>' +
      '<rect x="114" y="100" width="74" height="16" rx="5" fill="#3a3228" stroke="#8C7350"/>' +
      stickFig(151, 112, '#E6D3AD', 0.7) +
      '<path d="M151 148 V160" stroke="#E6D3AD" stroke-width="1"/>' +
      '<path d="M151 140 V158" stroke="#E6D3AD" stroke-width="1.2"/>' +
      '<circle cx="151" cy="140" r="1.6" fill="#E6D3AD"/>' +
      '<text x="151" y="172" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">COUCH</text>' +
      '<text x="151" y="184" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Bond moment</text>' +
      '<rect x="214" y="42" width="26" height="58" rx="2" fill="#241d15" stroke="#E6D3AD"/>' +
      '<rect x="219" y="48" width="16" height="16" fill="#8C7350"/>' +
      '<circle cx="227" cy="78" r="3" fill="#E6D3AD"/>' +
      '<rect x="244" y="42" width="16" height="58" rx="2" fill="#241d15" stroke="#E6D3AD"/>' +
      '<path d="M247 52 h10 M247 60 h10 M247 68 h10" stroke="#b9a36a" stroke-width="1.5"/>' +
      '<path d="M237 102 V108" stroke="#E6D3AD" stroke-width="1.2"/>' +
      '<text x="237" y="114" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">VENDING</text>' +
      '<text x="237" y="125" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Food &amp; drinks</text>' +
      '<text x="237" y="135" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">3 buys each</text>' +
      '<rect x="214" y="146" width="46" height="22" rx="2" fill="#2a1c1c" stroke="#d46a64"/>' +
      '<path d="M237 150 v14 M230 157 h14" stroke="#f0a8a4" stroke-width="2"/>' +
      '<text x="237" y="182" text-anchor="middle" fill="#f0a8a4" font-size="7" font-family="Cinzel,Georgia,serif">FIRST-AID</text>' +
      '<text x="237" y="192" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">1 refill</text>' +
      '</svg>';
  }
  function diagramCounters() {
    return '<svg class="bg" viewBox="0 0 320 224" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="6" y="6" width="308" height="212" rx="4" fill="#151311" stroke="#8C7350"/>' +
      '<text x="160" y="22" text-anchor="middle" fill="#7ec8e8" font-size="9" font-family="Cinzel,Georgia,serif">AOI ONLY · NOT RYO</text>' +
      '<rect x="16" y="30" width="140" height="28" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="86" y="48" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">CLUB RIPOSTE</text>' +
      '<rect x="164" y="30" width="140" height="28" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="234" y="48" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">KOTE RETURN</text>' +
      '<text x="58" y="76" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">1 · BLOCKS HIT 1</text>' +
      stickFig(32, 118, '#f0a8a4', 0.95) +
      '<text x="32" y="148" text-anchor="middle" fill="#f0a8a4" font-size="7" font-family="Cinzel,Georgia,serif">FOE</text>' +
      '<path d="M46 108 H78" stroke="#f0a8a4" stroke-width="2"/>' +
      '<path d="M72 104 L82 108 L72 112" fill="#f0a8a4"/>' +
      '<text x="64" y="100" text-anchor="middle" fill="#f0a8a4" font-size="7" font-family="Cinzel,Georgia,serif">HIT 1</text>' +
      stickFig(98, 118, '#7ec8e8', 0.95) +
      '<path d="M88 104 Q98 92 108 104" fill="none" stroke="#E6D3AD" stroke-width="2"/>' +
      '<text x="98" y="148" text-anchor="middle" fill="#7ec8e8" font-size="7" font-family="Cinzel,Georgia,serif">AOI</text>' +
      '<text x="98" y="160" text-anchor="middle" fill="#c7bdb0" font-size="6.5" font-family="Archivo,sans-serif">Guard + Counter</text>' +
      '<path d="M118 118 H136" stroke="#8C7350" stroke-width="1.5"/>' +
      '<path d="M132 114 L140 118 L132 122" fill="#8C7350"/>' +
      '<text x="176" y="76" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">2 · STRIKES BACK</text>' +
      stickFig(158, 118, '#7ec8e8', 0.95) +
      '<path d="M170 108 L200 108" stroke="#E6D3AD" stroke-width="2.2"/>' +
      '<path d="M194 103 L204 108 L194 113" fill="#E6D3AD"/>' +
      stickFig(214, 116, '#f0a8a4', 0.9) +
      '<text x="186" y="148" text-anchor="middle" fill="#E6D3AD" font-size="7" font-family="Cinzel,Georgia,serif">COUNTER HIT</text>' +
      '<text x="268" y="76" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">3 · CUT</text>' +
      '<text x="268" y="112" text-anchor="middle" fill="#c7bdb0" font-size="9" font-family="Cinzel,Georgia,serif">HIT 2</text>' +
      '<path d="M250 108 L286 116" stroke="#d46a64" stroke-width="1.8"/>' +
      '<text x="268" y="136" text-anchor="middle" fill="#c7bdb0" font-size="9" font-family="Cinzel,Georgia,serif">HIT 3</text>' +
      '<path d="M250 132 L286 140" stroke="#d46a64" stroke-width="1.8"/>' +
      '<text x="268" y="160" text-anchor="middle" fill="#f0a8a4" font-size="7.5" font-family="Cinzel,Georgia,serif">CANCELLED</text>' +
      '<text x="160" y="196" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">The rest of a multi-hit string is cancelled</text>' +
      '</svg>';
  }
  function diagramGear() {
    return '<svg class="bg" viewBox="0 0 320 224" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="6" y="6" width="308" height="212" rx="4" fill="#151311" stroke="#8C7350"/>' +
      '<text x="160" y="24" text-anchor="middle" fill="#E6D3AD" font-size="9" font-family="Cinzel,Georgia,serif">GEAR · TWO SLOTS</text>' +
      '<rect x="28" y="36" width="124" height="78" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<path d="M70 68 Q90 46 110 68 L104 86 H76 Z" fill="none" stroke="#E6D3AD" stroke-width="1.8"/>' +
      '<text x="90" y="104" text-anchor="middle" fill="#E6D3AD" font-size="9" font-family="Cinzel,Georgia,serif">HEADWEAR</text>' +
      '<rect x="168" y="36" width="124" height="78" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<circle cx="230" cy="68" r="12" fill="none" stroke="#E6D3AD" stroke-width="1.8"/>' +
      '<path d="M230 56 V46" stroke="#E6D3AD" stroke-width="1.8"/>' +
      '<text x="230" y="104" text-anchor="middle" fill="#E6D3AD" font-size="9" font-family="Cinzel,Georgia,serif">ACCESSORY</text>' +
      '<rect x="18" y="128" width="88" height="78" rx="3" fill="#1a1714" stroke="#8C7350"/>' +
      '<text x="62" y="148" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">1 PICK UP</text>' +
      '<circle cx="62" cy="176" r="11" fill="none" stroke="#E6D3AD"/>' +
      '<path d="M62 166 V186 M52 176 H72" stroke="#E6D3AD" stroke-width="1.6"/>' +
      '<path d="M110 166 H124" stroke="#E6D3AD" stroke-width="1.6"/>' +
      '<path d="M120 162 L126 166 L120 170" fill="#E6D3AD"/>' +
      '<rect x="128" y="128" width="174" height="78" rx="3" fill="#1a1714" stroke="#8C7350"/>' +
      '<text x="215" y="148" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">2 EQUIP</text>' +
      '<text x="215" y="170" text-anchor="middle" fill="#c7bdb0" font-size="9" font-family="Archivo,sans-serif">Menu → Player → Equipment</text>' +
      '<text x="215" y="188" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Once-a-fight bonus for the wearer</text>' +
      '</svg>';
  }
  function diagramOutfits() {
    return '<svg class="bg" viewBox="0 0 320 224" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="6" y="6" width="308" height="212" rx="4" fill="#151311" stroke="#8C7350"/>' +
      '<text x="160" y="22" text-anchor="middle" fill="#E6D3AD" font-size="9" font-family="Cinzel,Georgia,serif">OUTFITS · SEPARATE FROM GEAR</text>' +
      '<rect x="18" y="32" width="130" height="100" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<path d="M62 52 H104 L98 96 H68 Z" fill="none" stroke="#E6D3AD" stroke-width="1.7"/>' +
      '<path d="M74 52 Q83 62 92 52" fill="none" stroke="#E6D3AD" stroke-width="1.5"/>' +
      '<text x="83" y="114" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">SCHOOL UNIFORM</text>' +
      '<text x="83" y="126" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Default look</text>' +
      '<path d="M152 82 H168" stroke="#E6D3AD" stroke-width="1.6"/>' +
      '<path d="M164 78 L172 82 L164 86" fill="#E6D3AD"/>' +
      '<rect x="176" y="32" width="126" height="100" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<path d="M214 50 H264 L256 98 H222 Z" fill="none" stroke="#b9a36a" stroke-width="1.8"/>' +
      '<path d="M228 50 Q239 64 250 50" fill="none" stroke="#b9a36a" stroke-width="1.5"/>' +
      '<text x="239" y="114" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">OUTFIT</text>' +
      '<text x="239" y="126" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Looks only · no bonus</text>' +
      '<rect x="18" y="142" width="284" height="64" rx="3" fill="#1a1714" stroke="#8C7350"/>' +
      '<text x="160" y="160" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">MENU → PLAYER → EQUIPMENT → OUTFIT</text>' +
      '<text x="160" y="176" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Gang colours: that crew will not start a fight</text>' +
      '<text x="160" y="190" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">while the lead wears them</text>' +
      '</svg>';
  }


  function diagramMoving() {
    return '<svg class="bg" viewBox="0 0 320 224" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="6" y="6" width="308" height="212" rx="4" fill="#151311" stroke="#8C7350"/>' +
      '<rect x="14" y="16" width="92" height="92" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="60" y="32" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">TAP</text>' +
      stickFig(42, 68, '#E6D3AD', 0.85) +
      '<path d="M56 62 H78" stroke="#E6D3AD" stroke-width="1.6"/>' +
      '<path d="M74 58 L82 62 L74 66" fill="#E6D3AD"/>' +
      '<circle cx="88" cy="74" r="4" fill="none" stroke="#b9a36a" stroke-width="1.4"/>' +
      '<text x="60" y="98" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Walk there</text>' +
      '<rect x="114" y="16" width="92" height="92" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="160" y="32" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">DOUBLE-TAP</text>' +
      stickFig(142, 68, '#f2d675', 0.85) +
      '<path d="M154 56 H176 M154 64 H182" stroke="#f2d675" stroke-width="1.5"/>' +
      '<path d="M172 52 L180 56 L172 60" fill="#f2d675"/>' +
      '<circle cx="168" cy="78" r="3.2" fill="none" stroke="#b9a36a"/>' +
      '<circle cx="178" cy="78" r="3.2" fill="none" stroke="#b9a36a"/>' +
      '<text x="160" y="98" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Run there</text>' +
      '<rect x="214" y="16" width="92" height="92" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="260" y="32" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">DOOR</text>' +
      '<rect x="246" y="42" width="28" height="40" fill="#100f0d" stroke="#E6D3AD" stroke-width="1.4"/>' +
      '<circle cx="268" cy="64" r="2" fill="#E6D3AD"/>' +
      '<rect x="236" y="86" width="48" height="14" rx="2" fill="#2a241c" stroke="#b9a36a"/>' +
      '<text x="260" y="96" text-anchor="middle" fill="#f2d675" font-size="7.5" font-family="Cinzel,Georgia,serif">ENTER</text>' +
      '<rect x="14" y="118" width="292" height="90" rx="3" fill="#1a1714" stroke="#8C7350"/>' +
      '<text x="160" y="138" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">GLOWING TAGS AND OBJECTS</text>' +
      '<rect x="32" y="150" width="22" height="36" fill="#100f0d" stroke="#E6D3AD"/>' +
      '<text x="43" y="198" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Doorway</text>' +
      '<rect x="118" y="152" width="28" height="34" rx="2" fill="#241d15" stroke="#E6D3AD"/>' +
      '<rect x="124" y="158" width="16" height="10" fill="#8C7350"/>' +
      '<text x="132" y="198" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Tap object</text>' +
      '<text x="230" y="168" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Outside: tap Enter</text>' +
      '<text x="230" y="184" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Inside: walk through</text>' +
      '</svg>';
  }
  function diagramTurn() {
    return '<svg class="bg" viewBox="0 0 320 224" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="6" y="6" width="308" height="212" rx="4" fill="#151311" stroke="#8C7350"/>' +
      '<text x="160" y="22" text-anchor="middle" fill="#E6D3AD" font-size="8.5" font-family="Cinzel,Georgia,serif">5-CARD HAND</text>' +
      '<rect x="28" y="30" width="36" height="50" rx="3" fill="#2a241c" stroke="#E6D3AD"/>' +
      '<rect x="72" y="30" width="36" height="50" rx="3" fill="#3a3228" stroke="#f2d675" stroke-width="1.8"/>' +
      '<rect x="116" y="30" width="36" height="50" rx="3" fill="#2a241c" stroke="#E6D3AD"/>' +
      '<rect x="160" y="30" width="36" height="50" rx="3" fill="#2a241c" stroke="#E6D3AD"/>' +
      '<rect x="204" y="30" width="36" height="50" rx="3" fill="#2a241c" stroke="#E6D3AD"/>' +
      '<text x="90" y="60" text-anchor="middle" fill="#f2d675" font-size="7" font-family="Cinzel,Georgia,serif">TAP</text>' +
      '<path d="M248 54 H268" stroke="#E6D3AD" stroke-width="1.5"/>' +
      '<path d="M264 50 L272 54 L264 58" fill="#E6D3AD"/>' +
      '<rect x="276" y="28" width="28" height="54" rx="3" fill="#3a3228" stroke="#f2d675"/>' +
      '<text x="290" y="58" text-anchor="middle" fill="#E6D3AD" font-size="6.5" font-family="Cinzel,Georgia,serif">BIG</text>' +
      '<text x="160" y="96" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Tap to see it big · tap the big card to play</text>' +
      '<rect x="16" y="106" width="68" height="46" rx="3" fill="#1c1916" stroke="#9e4a48"/>' +
      '<text x="50" y="126" text-anchor="middle" fill="#f0a8a4" font-size="8" font-family="Cinzel,Georgia,serif">ATTACK</text>' +
      '<text x="50" y="140" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Hits</text>' +
      '<rect x="90" y="106" width="68" height="46" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="124" y="126" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">GUARD</text>' +
      '<text x="124" y="140" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Blocks</text>' +
      '<rect x="164" y="106" width="68" height="46" rx="3" fill="#1c1916" stroke="#b9a36a"/>' +
      '<text x="198" y="126" text-anchor="middle" fill="#f2d675" font-size="8" font-family="Cinzel,Georgia,serif">CHARGE</text>' +
      '<text x="198" y="140" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Spirit</text>' +
      '<rect x="238" y="106" width="66" height="46" rx="3" fill="#1c1916" stroke="#7fae95"/>' +
      '<text x="271" y="126" text-anchor="middle" fill="#b7d8c6" font-size="8" font-family="Cinzel,Georgia,serif">HEAL</text>' +
      '<text x="271" y="140" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Restores HP</text>' +
      '<rect x="16" y="162" width="288" height="46" rx="3" fill="#1a1714" stroke="#8C7350"/>' +
      '<text x="160" y="182" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">EMPTY HAND</text>' +
      '<text x="160" y="198" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Draw 5 fresh cards · +10 Spirit</text>' +
      '</svg>';
  }
  function diagramCombo() {
    return '<svg class="bg" viewBox="0 0 320 224" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="6" y="6" width="308" height="212" rx="4" fill="#151311" stroke="#8C7350"/>' +
      '<text x="160" y="22" text-anchor="middle" fill="#E6D3AD" font-size="8.5" font-family="Cinzel,Georgia,serif">MATCHING COPIES LIGHT UP</text>' +
      '<rect x="16" y="32" width="140" height="112" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="86" y="50" text-anchor="middle" fill="#E6D3AD" font-size="9" font-family="Cinzel,Georgia,serif">DOUBLE</text>' +
      '<rect x="36" y="58" width="40" height="54" rx="3" fill="#3a3228" stroke="#f2d675" stroke-width="2"/>' +
      '<rect x="86" y="58" width="40" height="54" rx="3" fill="#3a3228" stroke="#f2d675" stroke-width="2"/>' +
      '<text x="56" y="88" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">COPY</text>' +
      '<text x="106" y="88" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">COPY</text>' +
      '<text x="86" y="128" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">2 cards · cost 10 Spirit</text>' +
      '<text x="86" y="140" text-anchor="middle" fill="#f2d675" font-size="7.5" font-family="Archivo,sans-serif">Attacks +1</text>' +
      '<rect x="164" y="32" width="140" height="112" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="234" y="50" text-anchor="middle" fill="#E6D3AD" font-size="9" font-family="Cinzel,Georgia,serif">TRIPLE</text>' +
      '<rect x="176" y="58" width="34" height="54" rx="3" fill="#3a3228" stroke="#f2d675" stroke-width="2"/>' +
      '<rect x="216" y="58" width="34" height="54" rx="3" fill="#3a3228" stroke="#f2d675" stroke-width="2"/>' +
      '<rect x="256" y="58" width="34" height="54" rx="3" fill="#3a3228" stroke="#f2d675" stroke-width="2"/>' +
      '<text x="234" y="128" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">3 cards · cost 20 Spirit</text>' +
      '<text x="234" y="140" text-anchor="middle" fill="#f2d675" font-size="7.5" font-family="Archivo,sans-serif">Attacks +2</text>' +
      '<rect x="16" y="154" width="288" height="54" rx="3" fill="#1a1714" stroke="#8C7350"/>' +
      '<text x="160" y="176" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">SAME MOVE, DIFFERENT ENHANCEMENTS</text>' +
      '<text x="160" y="194" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Copies still combo together</text>' +
      '</svg>';
  }
  function diagramGrade() {
    return '<svg class="bg" viewBox="0 0 320 224" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="6" y="6" width="308" height="212" rx="4" fill="#151311" stroke="#8C7350"/>' +
      '<text x="160" y="22" text-anchor="middle" fill="#E6D3AD" font-size="8.5" font-family="Cinzel,Georgia,serif">STORY WIN GRADE</text>' +
      '<rect x="16" y="30" width="68" height="78" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="50" y="58" text-anchor="middle" fill="#E6D3AD" font-size="18" font-family="Cinzel,Georgia,serif">C</text>' +
      '<text x="50" y="78" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Essence</text>' +
      '<text x="50" y="94" text-anchor="middle" fill="#f2d675" font-size="11" font-family="Cinzel,Georgia,serif">25%</text>' +
      '<rect x="90" y="30" width="68" height="78" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="124" y="58" text-anchor="middle" fill="#E6D3AD" font-size="18" font-family="Cinzel,Georgia,serif">B</text>' +
      '<text x="124" y="78" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Essence</text>' +
      '<text x="124" y="94" text-anchor="middle" fill="#f2d675" font-size="11" font-family="Cinzel,Georgia,serif">50%</text>' +
      '<rect x="164" y="30" width="68" height="78" rx="3" fill="#1c1916" stroke="#8C7350"/>' +
      '<text x="198" y="58" text-anchor="middle" fill="#E6D3AD" font-size="18" font-family="Cinzel,Georgia,serif">A</text>' +
      '<text x="198" y="78" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Essence</text>' +
      '<text x="198" y="94" text-anchor="middle" fill="#f2d675" font-size="11" font-family="Cinzel,Georgia,serif">75%</text>' +
      '<rect x="238" y="30" width="66" height="78" rx="3" fill="#1c1916" stroke="#b9a36a"/>' +
      '<text x="271" y="58" text-anchor="middle" fill="#f2d675" font-size="18" font-family="Cinzel,Georgia,serif">S</text>' +
      '<text x="271" y="78" text-anchor="middle" fill="#c7bdb0" font-size="8" font-family="Archivo,sans-serif">Essence</text>' +
      '<text x="271" y="94" text-anchor="middle" fill="#f2d675" font-size="11" font-family="Cinzel,Georgia,serif">100%</text>' +
      '<rect x="16" y="118" width="142" height="88" rx="3" fill="#1a1714" stroke="#8C7350"/>' +
      '<text x="87" y="140" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Cinzel,Georgia,serif">SPEED PAR</text>' +
      '<text x="87" y="160" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Deck’s average damage</text>' +
      '<text x="87" y="176" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">never below 4</text>' +
      '<text x="87" y="194" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Fewer turns scores better</text>' +
      '<rect x="166" y="118" width="138" height="88" rx="3" fill="#1a1714" stroke="#b9a36a"/>' +
      '<text x="235" y="140" text-anchor="middle" fill="#f2d675" font-size="8" font-family="Cinzel,Georgia,serif">S RANK</text>' +
      '<text x="235" y="160" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Finish with at least</text>' +
      '<text x="235" y="176" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">70% of starting HP</text>' +
      '<text x="235" y="194" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Archivo,sans-serif">S win restores 6 HP</text>' +
      '</svg>';
  }

  function svgFrame(body) {
    return '<svg viewBox="0 0 320 224" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="320" height="224" fill="#151311"/>' +
      '<rect x="8" y="8" width="304" height="208" rx="4" fill="#1c1916" stroke="#473c2e"/>' +
      body + '</svg>';
  }
  function svgHead(title, sub) {
    return '<text x="160" y="28" text-anchor="middle" fill="#E6D3AD" font-size="10.5" font-weight="700" font-family="Cinzel,Georgia,serif" letter-spacing="1.2">' + title + '</text>' +
      (sub ? '<text x="160" y="42" text-anchor="middle" fill="#b9aa96" font-size="7.5" font-family="Archivo,sans-serif">' + sub + '</text>' : '');
  }
  function svgBox(x, y, w, h, stroke, fill) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + (fill || '#171411') + '" stroke="' + (stroke || '#8C7350') + '" stroke-width="1.2"/>';
  }
  function svgPill(x, y, w, text, bg, fg, stroke) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="18" rx="9" fill="' + (bg || '#28221b') + '" stroke="' + (stroke || '#8C7350') + '"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + 12) + '" text-anchor="middle" fill="' + (fg || '#E6D3AD') + '" font-size="7.5" font-weight="700" font-family="Archivo,sans-serif">' + text + '</text>';
  }
  function svgArrow(x1, y1, x2, y2, col) {
    var c = col || '#b9a36a';
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="1.6"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + (x2 - 6) + ',' + (y2 - 3.5) + ' ' + (x2 - 6) + ',' + (y2 + 3.5) + '" fill="' + c + '"/>';
  }
  function svgFoot(text, col) {
    return '<rect x="18" y="186" width="284" height="22" rx="3" fill="#151311" stroke="#3c3328"/>' +
      '<text x="160" y="200" text-anchor="middle" fill="' + (col || '#E6D3AD') + '" font-size="7.5" font-family="Archivo,sans-serif">' + text + '</text>';
  }

  function diagramSteady() {
    return svgFrame(
      svgHead('STEADY COUNTER', 'AOI SURVIVES ONE PIERCE') +
      svgBox(18, 54, 128, 122, '#b9a36a', '#191612') +
      '<text x="82" y="72" text-anchor="middle" fill="#f2d675" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">PIERCE #1</text>' +
      '<path d="M68,84 L82,78 L96,84 L94,102 L82,110 L70,102 Z" fill="#2c241b" stroke="#8C7350" stroke-width="1.4"/>' +
      '<line x1="72" y1="84" x2="92" y2="106" stroke="#e86c60" stroke-width="1.8"/>' +
      '<text x="82" y="126" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Guard breaks</text>' +
      svgPill(34, 134, 96, 'STEADY STRIKES BACK', '#2a2216', '#f2d675', '#b9a36a') +
      '<text x="82" y="166" text-anchor="middle" fill="#8fd694" font-size="7.5" font-family="Archivo,sans-serif">Counter still fires</text>' +
      svgArrow(149, 114, 171, 114, '#b9a36a') +
      svgBox(174, 54, 128, 122, '#6b3a34', '#191413') +
      '<text x="238" y="72" text-anchor="middle" fill="#e86c60" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">PIERCE #2</text>' +
      '<circle cx="238" cy="96" r="14" fill="none" stroke="#e86c60" stroke-width="1.6" stroke-dasharray="3 2"/>' +
      '<line x1="228" y1="86" x2="248" y2="106" stroke="#e86c60" stroke-width="2"/>' +
      '<line x1="248" y1="86" x2="228" y2="106" stroke="#e86c60" stroke-width="2"/>' +
      '<text x="238" y="128" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Second Pierce hits</text>' +
      svgPill(192, 136, 92, 'COUNTER REMOVED', '#2a1918', '#e86c60', '#8c443c') +
      '<text x="238" y="166" text-anchor="middle" fill="#b9aa96" font-size="7.5" font-family="Archivo,sans-serif">Re-arm on next turn</text>' +
      svgFoot('First Pierce breaks Guard only — second Pierce clears Steady')
    );
  }

  function diagramSpiritSpecial() {
    return svgFrame(
      svgHead('SPIRIT + SPECIAL', 'SET BY YOUR BOND PATH') +
      svgBox(22, 52, 276, 40, '#8C7350', '#161310') +
      '<text x="34" y="68" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">SPIRIT GAUGE</text>' +
      '<text x="286" y="68" text-anchor="end" fill="#f2d675" font-size="7.5" font-weight="700" font-family="Archivo,sans-serif">FULL = SPECIAL READY</text>' +
      '<rect x="34" y="74" width="252" height="10" rx="5" fill="#26211c" stroke="#5c4b37"/>' +
      '<rect x="36" y="76" width="248" height="6" rx="3" fill="#f2d675"/>' +
      svgBox(22, 102, 132, 76, '#b9a36a', '#191612') +
      '<text x="88" y="120" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">ATTACK SPECIALS</text>' +
      '<text x="88" y="136" text-anchor="middle" fill="#f2d675" font-size="7.5" font-family="Archivo,sans-serif">Breaks Guard · Heavy Hit</text>' +
      '<text x="88" y="152" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Ember Breaker · Hundred Fist</text>' +
      '<text x="88" y="165" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Wildfire · Five-Step · Petal</text>' +
      svgBox(166, 102, 132, 76, '#8C7350', '#191612') +
      '<text x="232" y="120" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">DETENTION SLIP</text>' +
      '<text x="232" y="136" text-anchor="middle" fill="#8fd694" font-size="7.5" font-family="Archivo,sans-serif">Arms a Burning Counter</text>' +
      '<text x="232" y="152" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Cancels foe’s next attack</text>' +
      '<text x="232" y="165" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">Guard/buff turns don’t spring it</text>' +
      svgFoot('Play cards &amp; empty your hand to build Spirit faster')
    );
  }

  function diagramYen() {
    return svgFrame(
      svgHead('YEN (¥)', 'FIGHT PAYOUTS &amp; SPENDING') +
      svgBox(18, 54, 114, 122, '#b9a36a', '#191612') +
      '<circle cx="75" cy="88" r="20" fill="#2c2315" stroke="#f2d675" stroke-width="1.8"/>' +
      '<text x="75" y="95" text-anchor="middle" fill="#f2d675" font-size="18" font-weight="700" font-family="Cinzel,Georgia,serif">¥</text>' +
      '<text x="75" y="126" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Archivo,sans-serif">REGULAR WINS</text>' +
      '<text x="75" y="142" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">A rank: +¥1 bonus</text>' +
      '<text x="75" y="156" text-anchor="middle" fill="#f2d675" font-size="7.5" font-family="Archivo,sans-serif">S rank: +¥2 bonus</text>' +
      svgArrow(135, 114, 155, 114, '#b9a36a') +
      svgBox(158, 54, 144, 58, '#4c7a52', '#161b16') +
      '<text x="230" y="72" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">YEN BUYS</text>' +
      '<text x="230" y="88" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Food, sodas &amp; drinks</text>' +
      '<text x="230" y="101" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Shop supplies &amp; healing</text>' +
      svgBox(158, 120, 144, 56, '#7a3f3a', '#1b1514') +
      '<text x="230" y="138" text-anchor="middle" fill="#e86c60" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">NEVER BUYS</text>' +
      '<text x="230" y="154" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Card upgrades or evolution</text>' +
      '<text x="230" y="167" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">(Those use Spirit Essence)</text>' +
      svgFoot('Bosses and sub-bosses keep their own fixed yen payouts')
    );
  }

  function diagramEnhancement() {
    return svgFrame(
      svgHead('ENHANCEMENT', 'TRAIN WITH AOI ON THE MAT') +
      svgPill(20, 56, 82, 'SPIRIT ESSENCE', '#272017', '#f2d675', '#b9a36a') +
      svgArrow(105, 65, 124, 65, '#b9a36a') +
      svgPill(126, 56, 84, 'TRAINING MAT', '#221d17', '#E6D3AD', '#8C7350') +
      svgArrow(213, 65, 232, 65, '#b9a36a') +
      svgPill(234, 56, 66, 'ENHANCE', '#20261d', '#8fd694', '#5c8a60') +
      svgBox(22, 86, 132, 90, '#8C7350', '#181512') +
      '<text x="88" y="106" text-anchor="middle" fill="#E6D3AD" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">COMMON CARD</text>' +
      '<rect x="74" y="116" width="28" height="28" rx="4" fill="#2a2217" stroke="#f2d675" stroke-width="1.4"/>' +
      '<text x="88" y="134" text-anchor="middle" fill="#f2d675" font-size="11" font-weight="700">+</text>' +
      '<text x="88" y="162" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">1 enhancement slot</text>' +
      svgBox(166, 86, 132, 90, '#b9a36a', '#191612') +
      '<text x="232" y="106" text-anchor="middle" fill="#f2d675" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">HIGHER TIERS</text>' +
      '<rect x="200" y="116" width="28" height="28" rx="4" fill="#2a2217" stroke="#f2d675" stroke-width="1.4"/>' +
      '<text x="214" y="134" text-anchor="middle" fill="#f2d675" font-size="11" font-weight="700">+</text>' +
      '<rect x="236" y="116" width="28" height="28" rx="4" fill="#2a2217" stroke="#f2d675" stroke-width="1.4"/>' +
      '<text x="250" y="134" text-anchor="middle" fill="#f2d675" font-size="11" font-weight="700">+</text>' +
      '<text x="232" y="162" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">2 enhancement slots</text>' +
      svgFoot('Each choice is taken once · Slots carry through evolution')
    );
  }

  function diagramHealth() {
    return svgFrame(
      svgHead('HEALTH &amp; RECOVERY', 'HP CARRIES OVER BETWEEN FIGHTS') +
      svgBox(20, 52, 280, 34, '#8C7350', '#161310') +
      '<text x="32" y="72" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Archivo,sans-serif">HP</text>' +
      '<rect x="52" y="63" width="166" height="12" rx="6" fill="#29211d" stroke="#5b4936"/>' +
      '<rect x="54" y="65" width="112" height="8" rx="4" fill="#8fd694"/>' +
      '<text x="290" y="72" text-anchor="end" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">PERSISTS</text>' +
      svgBox(20, 96, 134, 82, '#4c7a52', '#161a16') +
      '<text x="87" y="114" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">HOW TO HEAL</text>' +
      '<text x="87" y="132" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Dressing slot on top bar</text>' +
      '<text x="87" y="148" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Nurse bandage: +25% HP</text>' +
      '<text x="87" y="164" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">Food, kits &amp; safe rooms</text>' +
      svgBox(166, 96, 134, 82, '#7a3f3a', '#1b1514') +
      '<text x="233" y="114" text-anchor="middle" fill="#e86c60" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">IF YOU LOSE</text>' +
      '<text x="233" y="132" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Wake at your base</text>' +
      '<text x="233" y="148" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Up to 5% ¥ (max ¥50)</text>' +
      '<text x="233" y="164" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">&amp; raw gauze/tape lost</text>' +
      svgFoot('Cards, upgrades, and crafted kits are never lost on defeat')
    );
  }

  function diagramSodas(compact) {
    return svgFrame(
      svgHead(compact ? 'SODAS ON THE MAP' : 'SODAS', '¥3 FOR +5 SPIRIT RIGHT AWAY') +
      svgBox(22, 54, 114, 122, '#8C7350', '#181512') +
      '<rect x="58" y="70" width="42" height="62" rx="6" fill="#2a2219" stroke="#b9a36a" stroke-width="1.6"/>' +
      '<rect x="64" y="84" width="30" height="22" rx="2" fill="#4aa3c8" opacity="0.85"/>' +
      '<text x="79" y="99" text-anchor="middle" fill="#151311" font-size="8" font-weight="700" font-family="Archivo,sans-serif">SODA</text>' +
      '<text x="79" y="152" text-anchor="middle" fill="#f2d675" font-size="11" font-weight="700" font-family="Cinzel,Georgia,serif">¥3</text>' +
      '<text x="79" y="166" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">Every flavour</text>' +
      svgArrow(139, 114, 159, 114, '#b9a36a') +
      svgBox(162, 54, 136, 56, '#b9a36a', '#191612') +
      '<text x="230" y="74" text-anchor="middle" fill="#f2d675" font-size="11" font-weight="700" font-family="Cinzel,Georgia,serif">+5 SPIRIT</text>' +
      '<text x="230" y="92" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Restores on the spot</text>' +
      '<text x="230" y="103" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">No next-fight buff</text>' +
      svgBox(162, 118, 136, 58, '#8C7350', '#171411') +
      '<text x="230" y="136" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">' + (compact ? 'HOW TO DRINK' : 'MACHINE STOCK') + '</text>' +
      '<text x="230" y="152" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">' + (compact ? 'Tap 🥤 on the map bar' : 'Most machines: 2 cans') + '</text>' +
      '<text x="230" y="166" text-anchor="middle" fill="#8fd694" font-size="7" font-family="Archivo,sans-serif">' + (compact ? "Or open Menu → Player → Items" : 'Training room: unlimited') + '</text>' +
      svgFoot(compact ? 'Instant Spirit boost — nothing carried over to next fight' : "Drink from the top-bar 🥤 button or Menu → Player → Items")
    );
  }

  function diagramSwitchMenu() {
    return svgFrame(
      svgHead('OVERWORLD HUD', 'PORTRAIT SWAPS THE LEAD · ☰ OPENS THE MENU') +
      svgBox(20, 54, 132, 122, '#b9a36a', '#191612') +
      '<text x="86" y="72" text-anchor="middle" fill="#f2d675" font-size="7.6" font-weight="700" font-family="Cinzel,Georgia,serif">CHARACTER PORTRAIT</text>' +
      '<circle cx="86" cy="104" r="22" fill="#28211a" stroke="#8fd694" stroke-width="2.2"/>' +
      '<text x="86" y="108" text-anchor="middle" fill="#E6D3AD" font-size="9" font-weight="700" font-family="Archivo,sans-serif">RYO</text>' +
      '<circle cx="104" cy="121" r="9" fill="#181512" stroke="#f2d675" stroke-width="1.4"/>' +
      '<text x="104" y="125" text-anchor="middle" fill="#f2d675" font-size="9" font-weight="700">⇄</text>' +
      '<text x="86" y="143" text-anchor="middle" fill="#E6D3AD" font-size="6.8" font-family="Archivo,sans-serif">Tap portrait in the overworld</text>' +
      '<text x="86" y="154" text-anchor="middle" fill="#c7bdb0" font-size="6.8" font-family="Archivo,sans-serif">to swap Ryo &amp; Aoi</text>' +
      '<text x="86" y="166" text-anchor="middle" fill="#8fd694" font-size="6.8" font-family="Archivo,sans-serif">no menu needed</text>' +
      svgBox(168, 54, 132, 122, '#8C7350', '#181512') +
      '<text x="234" y="72" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">MENU (☰)</text>' +
      svgPill(180, 80, 50, 'Player', '#231e18', '#E6D3AD', '#6a5840') +
      svgPill(238, 80, 50, 'Deck', '#231e18', '#E6D3AD', '#6a5840') +
      svgPill(180, 102, 50, 'Equip', '#231e18', '#E6D3AD', '#6a5840') +
      svgPill(238, 102, 50, 'Bag', '#231e18', '#E6D3AD', '#6a5840') +
      svgPill(180, 124, 50, 'Map', '#231e18', '#c7bdb0', '#544635') +
      svgPill(238, 124, 50, 'Codex', '#231e18', '#c7bdb0', '#544635') +
      svgPill(180, 146, 50, 'Saves', '#231e18', '#c7bdb0', '#544635') +
      svgPill(238, 146, 50, 'Settings', '#231e18', '#c7bdb0', '#544635') +
      '<text x="234" y="172" text-anchor="middle" fill="#b9aa96" font-size="6.8" font-family="Archivo,sans-serif">Plus Journal</text>' +
      svgFoot('Portrait: swap Ryo &amp; Aoi on the map · ☰: open the Menu')
    );
  }

  function diagramRelays() {
    return svgFrame(
      svgHead('RELAY BUILDINGS', 'KEYS, SHORTCUTS &amp; SAFE ROOMS') +
      svgBox(20, 62, 66, 46, '#8C7350', '#1a1713') +
      '<text x="53" y="83" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-weight="700" font-family="Archivo,sans-serif">ENTRANCE</text>' +
      '<text x="53" y="96" text-anchor="middle" fill="#b9aa96" font-size="6.8" font-family="Archivo,sans-serif">Start here</text>' +
      svgArrow(88, 85, 112, 85, '#b9a36a') +
      svgBox(114, 62, 84, 46, '#b9a36a', '#1b1712') +
      '<text x="156" y="83" text-anchor="middle" fill="#f2d675" font-size="7.5" font-weight="700" font-family="Archivo,sans-serif">LOCKED DOOR</text>' +
      '<text x="156" y="96" text-anchor="middle" fill="#c7bdb0" font-size="6.8" font-family="Archivo,sans-serif">Key or switch</text>' +
      svgArrow(200, 85, 224, 85, '#b9a36a') +
      svgBox(226, 62, 74, 46, '#e86c60', '#1d1514') +
      '<text x="263" y="83" text-anchor="middle" fill="#e86c60" font-size="7.5" font-weight="700" font-family="Archivo,sans-serif">RELAY</text>' +
      '<text x="263" y="96" text-anchor="middle" fill="#c7bdb0" font-size="6.8" font-family="Archivo,sans-serif">Deep inside</text>' +
      svgBox(114, 128, 84, 46, '#4c7a52', '#161b16') +
      '<text x="156" y="149" text-anchor="middle" fill="#8fd694" font-size="7.5" font-weight="700" font-family="Archivo,sans-serif">SAFE ROOM</text>' +
      '<text x="156" y="162" text-anchor="middle" fill="#c7bdb0" font-size="6.8" font-family="Archivo,sans-serif">Rest &amp; resupply</text>' +
      '<path d="M263,110 L263,152 L202,152" fill="none" stroke="#8C7350" stroke-width="1.4" stroke-dasharray="4 3"/>' +
      '<path d="M112,152 L53,152 L53,112" fill="none" stroke="#8fd694" stroke-width="1.4" stroke-dasharray="4 3"/>' +
      '<text x="82" y="145" text-anchor="middle" fill="#8fd694" font-size="7" font-family="Archivo,sans-serif">LOOP BACK</text>' +
      svgFoot('Unlock loops back to the entrance and use safe rooms to recover')
    );
  }

  function diagramTags() {
    return svgFrame(
      svgHead('GLOWING TAGS', 'WALK CLOSE &amp; TAP TO ACT') +
      svgBox(22, 54, 122, 122, '#8C7350', '#181512') +
      '<rect x="64" y="72" width="38" height="62" rx="2" fill="#2a2219" stroke="#b9a36a" stroke-width="1.5"/>' +
      '<circle cx="94" cy="104" r="2.5" fill="#f2d675"/>' +
      svgPill(52, 60, 62, 'ENTER', '#2e2415', '#f2d675', '#f2d675') +
      '<circle cx="83" cy="69" r="16" fill="none" stroke="#f2d675" stroke-width="1" stroke-dasharray="3 2" opacity="0.7"/>' +
      '<text x="83" y="156" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Walk close, then tap</text>' +
      svgBox(158, 54, 140, 122, '#8C7350', '#181512') +
      '<text x="228" y="74" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">TAG TYPES</text>' +
      svgPill(174, 84, 108, 'ENTER · Doors &amp; rooms', '#251f18', '#f2d675', '#8C7350') +
      svgPill(174, 108, 108, 'TALK · People &amp; signs', '#202428', '#9fd3f0', '#58788a') +
      svgPill(174, 132, 108, 'CHALLENGE · Sparring', '#282018', '#E6D3AD', '#b9a36a') +
      svgPill(174, 154, 108, 'FIGHT · Hostile foes', '#2b1918', '#e86c60', '#8c443c') +
      svgFoot('Tags glow when you are close enough to tap them')
    );
  }

  function diagramVending() {
    return svgFrame(
      svgHead('VENDING MACHINES', 'SODAS &amp; SNACKS FOR YEN') +
      svgBox(24, 54, 124, 122, '#8C7350', '#181512') +
      '<rect x="64" y="68" width="44" height="58" rx="3" fill="#25201a" stroke="#8C7350" stroke-width="1.5"/>' +
      '<rect x="70" y="74" width="32" height="26" rx="2" fill="#181512" stroke="#5c4b37"/>' +
      '<rect x="70" y="106" width="32" height="10" rx="1" fill="#151311"/>' +
      '<text x="86" y="144" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">CAMPUS</text>' +
      '<text x="86" y="160" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Limited stock per machine</text>' +
      svgBox(172, 54, 124, 122, '#b9a36a', '#1a1712') +
      '<rect x="212" y="68" width="44" height="58" rx="3" fill="#2a2216" stroke="#f2d675" stroke-width="1.6"/>' +
      '<rect x="218" y="74" width="32" height="26" rx="2" fill="#1c1812" stroke="#b9a36a"/>' +
      '<text x="234" y="91" text-anchor="middle" fill="#f2d675" font-size="11" font-weight="700">∞</text>' +
      '<rect x="218" y="106" width="32" height="10" rx="1" fill="#151311"/>' +
      '<text x="234" y="144" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">TRAINING ROOM</text>' +
      '<text x="234" y="160" text-anchor="middle" fill="#8fd694" font-size="7.5" font-family="Archivo,sans-serif">Never runs out</text>' +
      svgFoot('Walk up and tap a glowing machine to buy snacks or sodas')
    );
  }

  function diagramLibrary() {
    return svgFrame(
      svgHead('THE LIBRARY', 'MAZE OF LINKED ROOMS') +
      svgBox(26, 56, 76, 50, '#8C7350', '#1a1713') +
      '<text x="64" y="85" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Archivo,sans-serif">FOYER</text>' +
      '<rect x="100" y="75" width="18" height="12" fill="#1c1916" stroke="#8fd694" stroke-width="1.2"/>' +
      svgBox(116, 56, 76, 50, '#8C7350', '#1a1713') +
      '<text x="154" y="85" text-anchor="middle" fill="#E6D3AD" font-size="8" font-family="Archivo,sans-serif">STACKS</text>' +
      '<rect x="190" y="75" width="18" height="12" fill="#2a1918" stroke="#e86c60" stroke-width="1.2"/>' +
      svgBox(206, 56, 88, 50, '#b9a36a', '#1b1712') +
      '<text x="250" y="80" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Archivo,sans-serif">LOCKED</text>' +
      '<text x="250" y="94" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Key / Switch</text>' +
      svgBox(26, 122, 268, 54, '#8C7350', '#161411') +
      '<text x="160" y="142" text-anchor="middle" fill="#E6D3AD" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">MAP TAB TRACKS EVERY ROOM</text>' +
      '<text x="160" y="160" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Walk into open doorways to pass through · Check Menu → Map</text>' +
      svgFoot('Search side rooms for keys and switches to unlock sealed doors')
    );
  }

  function diagramRestMeter(title, removes, unit, penalty, isWhistle) {
    var icons = '';
    for (var i = 0; i < 3; i++) {
      var cx = 96 + i * 64;
      var col = i === 2 ? '#e86c60' : '#f2d675';
      if (isWhistle) {
        icons += '<rect x="' + (cx - 14) + '" y="106" width="20" height="14" rx="5" fill="#262019" stroke="' + col + '" stroke-width="1.6"/>' +
          '<rect x="' + (cx + 4) + '" y="108" width="12" height="6" rx="2" fill="#262019" stroke="' + col + '" stroke-width="1.4"/>';
      } else {
        icons += '<path d="M' + cx + ',98 C' + (cx - 12) + ',98 ' + (cx - 14) + ',116 ' + (cx - 16) + ',122 L' + (cx + 16) + ',122 C' + (cx + 14) + ',116 ' + (cx + 12) + ',98 ' + cx + ',98 Z" fill="#262019" stroke="' + col + '" stroke-width="1.6"/>' +
          '<circle cx="' + cx + '" cy="125" r="3" fill="' + col + '"/>';
      }
      icons += '<text x="' + cx + '" y="143" text-anchor="middle" fill="' + col + '" font-size="8" font-weight="700" font-family="Archivo,sans-serif">' + (i + 1) + '</text>';
    }
    return svgFrame(
      svgHead(title, 'RESTING HAS A COST') +
      svgPill(62, 54, 196, 'REST: REMOVES 1 ' + removes + ' · ADDS 1 ' + unit, '#241e17', '#E6D3AD', '#8C7350') +
      svgBox(26, 84, 268, 92, '#7a3f3a', '#191513') +
      icons +
      '<text x="160" y="164" text-anchor="middle" fill="#e86c60" font-size="8" font-weight="700" font-family="Archivo,sans-serif">AT 3 ' + unit + 'S: ' + penalty + '</text>' +
      svgFoot('Watch your count before resting again')
    );
  }

  function diagramArtWing() {
    return svgFrame(
      svgHead('ART &amp; MUSIC WING', 'BREAK THE WALL OF SOUND') +
      svgBox(20, 58, 56, 62, '#b9a36a', '#1a1712') +
      '<text x="48" y="84" text-anchor="middle" fill="#f2d675" font-size="14">♪</text>' +
      '<text x="48" y="106" text-anchor="middle" fill="#E6D3AD" font-size="7" font-family="Archivo,sans-serif">MURAL 1</text>' +
      svgBox(84, 58, 56, 62, '#b9a36a', '#1a1712') +
      '<text x="112" y="84" text-anchor="middle" fill="#f2d675" font-size="14">♫</text>' +
      '<text x="112" y="106" text-anchor="middle" fill="#E6D3AD" font-size="7" font-family="Archivo,sans-serif">MURAL 2</text>' +
      svgBox(148, 58, 56, 62, '#b9a36a', '#1a1712') +
      '<text x="176" y="84" text-anchor="middle" fill="#f2d675" font-size="14">♪</text>' +
      '<text x="176" y="106" text-anchor="middle" fill="#E6D3AD" font-size="7" font-family="Archivo,sans-serif">MURAL 3</text>' +
      svgArrow(208, 89, 228, 89, '#b9a36a') +
      svgBox(232, 58, 68, 62, '#4c7a52', '#161b16') +
      '<text x="266" y="86" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">MUSIC</text>' +
      '<text x="266" y="100" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">HALL</text>' +
      svgBox(20, 132, 280, 44, '#8C7350', '#161411') +
      '<text x="160" y="151" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Archivo,sans-serif">TAP EACH MURAL → PLAY THE BEAT BACK</text>' +
      '<text x="160" y="166" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Free all 3 studio students to lower the Wall of Sound</text>' +
      svgFoot('Listen to the rhythm, then tap it back in time')
    );
  }

  function diagramCafeteria() {
    return svgFrame(
      svgHead('THE CAFETERIA', 'CLEAR THREE BREAD CRATES') +
      svgPill(20, 56, 86, 'WALK-IN COOLER', '#231e18', '#E6D3AD', '#8C7350') +
      svgPill(117, 56, 86, 'LOADING DOCK', '#231e18', '#E6D3AD', '#8C7350') +
      svgPill(214, 56, 86, 'BAKERY', '#231e18', '#E6D3AD', '#8C7350') +
      svgBox(20, 88, 126, 86, '#b9a36a', '#191612') +
      '<text x="83" y="110" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">LIFT &amp; CARRY</text>' +
      '<text x="83" y="130" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Walk only (no running)</text>' +
      '<text x="83" y="146" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Stay out of guard cones</text>' +
      '<text x="83" y="162" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">Fights reset the crate</text>' +
      svgArrow(149, 131, 171, 131, '#b9a36a') +
      svgBox(174, 88, 126, 86, '#4c7a52', '#161b16') +
      '<text x="237" y="110" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">KITCHEN CHUTE</text>' +
      '<text x="237" y="132" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Dispose all 3 crates</text>' +
      '<text x="237" y="150" text-anchor="middle" fill="#f2d675" font-size="7.5" font-weight="700" font-family="Archivo,sans-serif">→ Lunch shutter opens</text>' +
      svgFoot('Clear all three crates to open the Dining Hall shutter')
    );
  }

  function diagramStorehouse() {
    return svgFrame(
      svgHead('SPORTS STOREHOUSE', 'STOP BANDO ON THE TRACK') +
      svgBox(20, 56, 280, 74, '#8C7350', '#181512') +
      '<line x1="34" y1="78" x2="286" y2="78" stroke="#5c4b37" stroke-width="1" stroke-dasharray="5 3"/>' +
      '<line x1="34" y1="96" x2="286" y2="96" stroke="#5c4b37" stroke-width="1" stroke-dasharray="5 3"/>' +
      '<line x1="34" y1="114" x2="286" y2="114" stroke="#5c4b37" stroke-width="1" stroke-dasharray="5 3"/>' +
      '<rect x="66" y="70" width="24" height="14" rx="2" fill="#2c2315" stroke="#f2d675" stroke-width="1.5"/>' +
      '<rect x="148" y="88" width="24" height="14" rx="2" fill="#2c2315" stroke="#f2d675" stroke-width="1.5"/>' +
      '<rect x="230" y="106" width="24" height="14" rx="2" fill="#2c2315" stroke="#f2d675" stroke-width="1.5"/>' +
      '<text x="78" y="80" text-anchor="middle" fill="#f2d675" font-size="7.5" font-weight="700">1</text>' +
      '<text x="160" y="98" text-anchor="middle" fill="#f2d675" font-size="7.5" font-weight="700">2</text>' +
      '<text x="242" y="116" text-anchor="middle" fill="#f2d675" font-size="7.5" font-weight="700">3</text>' +
      svgPill(36, 144, 114, 'LIFT 3 HURDLES', '#241e16', '#f2d675', '#b9a36a') +
      svgPill(166, 144, 118, 'DO NOT CHASE HIM', '#2a1918', '#e86c60', '#8c443c') +
      svgFoot('Place all three hurdles on the outdoor lane marks')
    );
  }

  function diagramGym() {
    return svgFrame(
      svgHead('GOUKI’S GYM', 'EIGHT ROOMS · THREE TROPHIES') +
      svgBox(20, 58, 134, 116, '#b9a36a', '#191612') +
      '<text x="87" y="78" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">3 TROPHIES</text>' +
      '<text x="52" y="114" text-anchor="middle" fill="#f2d675" font-size="18">🏆</text>' +
      '<text x="87" y="114" text-anchor="middle" fill="#f2d675" font-size="18">🏆</text>' +
      '<text x="122" y="114" text-anchor="middle" fill="#f2d675" font-size="18">🏆</text>' +
      '<text x="87" y="142" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Find them in the gym</text>' +
      '<text x="87" y="156" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Place them in the Annex</text>' +
      svgArrow(157, 116, 177, 116, '#b9a36a') +
      svgBox(180, 58, 120, 116, '#e86c60', '#1c1514') +
      '<text x="240" y="80" text-anchor="middle" fill="#e86c60" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">ARENA OPENS</text>' +
      '<rect x="202" y="94" width="76" height="44" rx="3" fill="#241b17" stroke="#8C7350"/>' +
      '<text x="240" y="114" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Archivo,sans-serif">MAIN COURT</text>' +
      '<text x="240" y="128" text-anchor="middle" fill="#f2d675" font-size="7.5" font-family="Archivo,sans-serif">Gouki waits</text>' +
      '<text x="240" y="158" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Heal up before entering</text>' +
      svgFoot('Place all three trophies in the Annex to unlock the Main Court')
    );
  }

  function diagramFreeRoam() {
    return svgFrame(
      svgHead('FREE ROAM', 'CAMPUS STAYS OPEN') +
      svgBox(20, 58, 86, 114, '#8C7350', '#181512') +
      '<text x="63" y="88" text-anchor="middle" fill="#f2d675" font-size="14">🥤</text>' +
      '<text x="63" y="114" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">MACHINES</text>' +
      '<text x="63" y="132" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Sodas &amp; snacks</text>' +
      '<text x="63" y="145" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">still open</text>' +
      svgBox(117, 58, 86, 114, '#4c7a52', '#161b16') +
      '<text x="160" y="88" text-anchor="middle" fill="#8fd694" font-size="15" font-weight="700">+</text>' +
      '<text x="160" y="114" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">NURSE</text>' +
      '<text x="160" y="132" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Bandages still</text>' +
      '<text x="160" y="145" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">available</text>' +
      svgBox(214, 58, 86, 114, '#b9a36a', '#1a1712') +
      '<text x="257" y="88" text-anchor="middle" fill="#f2d675" font-size="14">★</text>' +
      '<text x="257" y="114" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">NG+</text>' +
      '<text x="257" y="132" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">New Game Plus</text>' +
      '<text x="257" y="145" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">in the Menu</text>' +
      svgFoot('Explore freely, finish side quests, or launch New Game Plus')
    );
  }

  function diagramQuickDrink() {
    return svgFrame(
      svgHead('QUICK DRINK', 'ONE TAP ON THE TOP BAR') +
      svgBox(24, 62, 272, 46, '#8C7350', '#181512') +
      '<circle cx="52" cy="85" r="14" fill="#28211a" stroke="#8fd694" stroke-width="1.5"/>' +
      '<text x="52" y="88" text-anchor="middle" fill="#E6D3AD" font-size="7">HP</text>' +
      '<rect x="78" y="75" width="94" height="20" rx="4" fill="#211d18" stroke="#473c2e"/>' +
      '<text x="125" y="88" text-anchor="middle" fill="#b9aa96" font-size="7.5" font-family="Archivo,sans-serif">MAP TOP BAR</text>' +
      '<circle cx="206" cy="85" r="16" fill="#2c2315" stroke="#f2d675" stroke-width="2"/>' +
      '<text x="206" y="90" text-anchor="middle" fill="#f2d675" font-size="13">🥤</text>' +
      '<circle cx="206" cy="85" r="22" fill="none" stroke="#f2d675" stroke-width="1" stroke-dasharray="3 2"/>' +
      '<rect x="248" y="73" width="32" height="24" rx="4" fill="#211d18" stroke="#6a5840"/>' +
      '<text x="264" y="89" text-anchor="middle" fill="#E6D3AD" font-size="11">☰</text>' +
      svgPill(72, 132, 176, '1 TAP = DRINK SODA (+5 SPIRIT)', '#272016', '#f2d675', '#b9a36a') +
      '<text x="160" y="168" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Appears automatically while carrying a soda</text>' +
      svgFoot('No need to open the Menu when you want quick Spirit')
    );
  }

  function diagramMoneyEssence() {
    return svgFrame(
      svgHead('YEN &amp; SPIRIT ESSENCE', 'TWO CURRENCIES, TWO JOBS') +
      svgBox(20, 56, 132, 118, '#b9a36a', '#191612') +
      '<circle cx="86" cy="86" r="16" fill="#2c2315" stroke="#f2d675" stroke-width="1.6"/>' +
      '<text x="86" y="92" text-anchor="middle" fill="#f2d675" font-size="14" font-weight="700">¥</text>' +
      '<text x="86" y="118" text-anchor="middle" fill="#f2d675" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">YEN</text>' +
      '<text x="86" y="136" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Food, drinks &amp; potions</text>' +
      '<text x="86" y="152" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">Machines &amp; shops</text>' +
      svgBox(168, 56, 132, 118, '#6fa8d6', '#15191d') +
      '<polygon points="234,68 248,86 234,104 220,86" fill="#1d2c3a" stroke="#8fd3ff" stroke-width="1.6"/>' +
      '<text x="234" y="118" text-anchor="middle" fill="#8fd3ff" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">ESSENCE</text>' +
      '<text x="234" y="136" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Enhance cards with Aoi</text>' +
      '<text x="234" y="152" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">&amp; evolve moves at gym</text>' +
      svgFoot('Cards stay in your collection unless broken down at Genji’s gym')
    );
  }

  function diagramNurseHeal() {
    return svgFrame(
      svgHead('HEALING', 'NURSE SHIRAISHI  ·  OVERWORLD TOP BAR') +
      svgBox(16, 50, 136, 128, '#4c7a52', '#161b16') +
      '<text x="84" y="64" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">NURSE’S OFFICE</text>' +
      '<circle cx="61" cy="86" r="8" fill="#e9dcc4" stroke="#8C7350" stroke-width="1.2"/><path d="M48 111c0-10 5-15 13-15s13 5 13 15z" fill="#f4f1ea" stroke="#8C7350" stroke-width="1.2"/><path d="M55 79l1-7h10l1 7z" fill="#ffffff" stroke="#8C7350" stroke-width="1"/><path d="M61 73.5v4M59 75.5h4" fill="none" stroke="#c8453f" stroke-width="1.5"/><path d="M59 102h4v3h3v4h-3v2h-4v-2h-3v-4h3z" fill="#8fd694"/>' +
      '<path d="M99 73h12v12h12v12h-12v12H99V97H87V85h12z" fill="#8fd694" stroke="#8fd694" stroke-width="1" stroke-linejoin="round"/>' +
      '<g transform="translate(35,120) scale(1.15)"><rect x="0" y="0" width="28" height="20" rx="6" fill="#f4f1ea" stroke="#3a3026" stroke-width="1.2"/><path d="M5 2v16M23 2v16" fill="none" stroke="#cfc5b2" stroke-width="1"/><rect x="10" y="2" width="8" height="16" rx="1.5" fill="#7ecfc6" stroke="#2f5f5a" stroke-width="1"/></g>' +
      '<text x="105" y="136" text-anchor="middle" fill="#8fd694" font-size="12" font-weight="700" font-family="Cinzel,Georgia,serif">+25% HP</text>' +
      '<path d="M26 145h116" fill="none" stroke="#344b35" stroke-width="0.8"/>' +
      '<text x="84" y="157" text-anchor="middle" fill="#E6D3AD" font-size="8.5" font-weight="400" font-family="Archivo,sans-serif">Free bandage when hurt</text>' +
      '<text x="84" y="171" text-anchor="middle" fill="#c7bdb0" font-size="8" font-weight="400" font-family="Archivo,sans-serif">Once every 90 seconds</text>' +
      svgBox(158, 50, 146, 128, '#8C7350', '#181512') +
      '<text x="231" y="64" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">OVERWORLD TOP BAR</text>' +
      '<rect x="163" y="72" width="136" height="51" rx="5" fill="#12100e" stroke="#5b4936" stroke-width="1"/>' +
      '<rect x="167" y="76" width="80" height="30" rx="5" fill="#1c3348" stroke="#f2d675" stroke-width="1.6"/>' +
      '<g transform="translate(172,83) scale(0.8)"><rect x="0" y="0" width="28" height="20" rx="6" fill="#f4f1ea" stroke="#3a3026" stroke-width="1.2"/><path d="M5 2v16M23 2v16" fill="none" stroke="#cfc5b2" stroke-width="1"/><rect x="10" y="2" width="8" height="16" rx="1.5" fill="#7ecfc6" stroke="#2f5f5a" stroke-width="1"/></g>' +
      '<text x="220" y="95" text-anchor="middle" fill="#f4f7fb" font-size="12" font-weight="700" font-family="Archivo,sans-serif">2<tspan font-size="9" fill="#c9d3dc">/5</tspan></text>' +
      '<rect x="252" y="76" width="43" height="30" rx="5" fill="#1b1a2b" stroke="#5b7180" stroke-width="1"/><path d="M264 83l2-5h5" fill="none" stroke="#f4f1ea" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M258 85h15l-2 17h-11z" fill="#8fd3e8" stroke="#d8f4fa" stroke-width="1" stroke-linejoin="round"/><path d="M257 84h17" fill="none" stroke="#f4f1ea" stroke-width="2" stroke-linecap="round"/><path d="M259.5 91h12" fill="none" stroke="#3d8299" stroke-width="2"/>' +
      '<text x="285" y="95" text-anchor="middle" fill="#f4f7fb" font-size="12" font-weight="700" font-family="Archivo,sans-serif">2</text>' +
      '<text x="207" y="118" text-anchor="middle" fill="#f2d675" font-size="7.5" font-weight="700" font-family="Archivo,sans-serif">Dressing</text>' +
      '<text x="273.5" y="118" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-weight="400" font-family="Archivo,sans-serif">Drink</text>' +
      '<text x="231" y="137" text-anchor="middle" fill="#f2d675" font-size="9" font-weight="700" font-family="Archivo,sans-serif">Tap dressing slot</text>' +
      '<text x="231" y="154" text-anchor="middle" fill="#8fd694" font-size="9.5" font-weight="700" font-family="Archivo,sans-serif">+20% HP · Fine +30%</text>' +
      '<text x="231" y="171" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="400" font-family="Archivo,sans-serif">Timing ring: +5% max HP</text>' +
      svgFoot('Tap the Dressing slot on the overworld bar to heal between fights')
    );
  }

  function diagramScooter() {
    return svgFrame(
      svgHead('SCOOTER CONTROLS', 'TOUCH GESTURES ON THE ROAD') +
      svgBox(20, 54, 134, 56, '#b9a36a', '#191612') +
      '<text x="87" y="75" text-anchor="middle" fill="#f2d675" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">PUSH AHEAD</text>' +
      '<text x="87" y="94" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Open the throttle</text>' +
      svgBox(166, 54, 134, 56, '#8C7350', '#181512') +
      '<text x="233" y="75" text-anchor="middle" fill="#E6D3AD" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">TILT / LET GO</text>' +
      '<text x="233" y="94" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Steer · Release to coast</text>' +
      svgBox(20, 120, 134, 56, '#8C7350', '#181512') +
      '<text x="87" y="141" text-anchor="middle" fill="#e86c60" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">PULL BACK</text>' +
      '<text x="87" y="160" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Brake &amp; slow down</text>' +
      svgBox(166, 120, 134, 56, '#4c7a52', '#161b16') +
      '<text x="233" y="141" text-anchor="middle" fill="#8fd694" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">TAP / SWIPE UP</text>' +
      '<text x="233" y="160" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Tap: Burst · Swipe up: Hop</text>' +
      svgFoot('Combine tilt steering with quick bursts and hops to dodge traffic')
    );
  }

  function diagramC2Map() {
    return svgFrame(
      svgHead('KITSUNE-CHŪŌ MAP', 'QUEST PINGS &amp; LANDMARKS') +
      svgBox(20, 56, 84, 62, '#b9a36a', '#191612') +
      '<text x="62" y="78" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">WEST</text>' +
      '<text x="62" y="94" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Genji’s Gym</text>' +
      '<text x="62" y="107" text-anchor="middle" fill="#b9aa96" font-size="6.8" font-family="Archivo,sans-serif">Gym Lane</text>' +
      '<line x1="106" y1="87" x2="214" y2="87" stroke="#8C7350" stroke-width="1.6" stroke-dasharray="4 3"/>' +
      svgPill(120, 78, 80, 'MENU → MAP', '#251f18', '#E6D3AD', '#b9a36a') +
      svgBox(216, 56, 84, 62, '#4c7a52', '#161b16') +
      '<text x="258" y="78" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">EAST</text>' +
      '<text x="258" y="94" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Apothecary</text>' +
      '<text x="258" y="107" text-anchor="middle" fill="#b9aa96" font-size="6.8" font-family="Archivo,sans-serif">Lantern Alley</text>' +
      svgBox(20, 130, 280, 44, '#8C7350', '#161411') +
      '<circle cx="62" cy="152" r="6" fill="#f2d675"/>' +
      '<text x="76" y="155" fill="#E6D3AD" font-size="8" font-family="Archivo,sans-serif">Gold ping = Main quest</text>' +
      '<circle cx="192" cy="152" r="6" fill="#63d2e6"/>' +
      '<text x="206" y="155" fill="#E6D3AD" font-size="8" font-family="Archivo,sans-serif">Cyan = Side quest</text>' +
      svgFoot('Track quests in Journal to light up their ping on the map')
    );
  }

  function diagramC2HQ() {
    return svgFrame(
      svgHead('KUROGANE BOXING GYM', 'YOUR HOME BASE') +
      svgBox(20, 54, 134, 56, '#b9a36a', '#191612') +
      '<text x="87" y="74" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">GENJI</text>' +
      '<text x="87" y="92" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Quests &amp; Evolve moves</text>' +
      svgBox(166, 54, 134, 56, '#4c7a52', '#161b16') +
      '<text x="233" y="74" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">PATCH UP</text>' +
      '<text x="233" y="92" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">+25% HP every 90s</text>' +
      svgBox(20, 120, 134, 56, '#8C7350', '#181512') +
      '<text x="87" y="140" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">THE RING</text>' +
      '<text x="87" y="158" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Spar &amp; train with Aoi</text>' +
      svgBox(166, 120, 134, 56, '#8C7350', '#181512') +
      '<text x="233" y="140" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">HEAVY BAGS</text>' +
      '<text x="233" y="158" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Practice combos anytime</text>' +
      svgFoot('Full healing: Dr. Tsukikage’s apothecary on Lantern Alley')
    );
  }

  function diagramHidden() {
    return svgFrame(
      svgHead('HIDDEN IN COVER', 'STAY OUT OF SIGHT, THEN AMBUSH') +
      svgBox(20, 56, 122, 118, '#6a7a8c', '#13161a') +
      '<rect x="34" y="70" width="94" height="58" rx="4" fill="#0d0f12" stroke="#475566" stroke-dasharray="4 3"/>' +
      svgPill(52, 88, 58, 'HIDDEN', '#1b2633', '#9fd3f0', '#6a8ca8') +
      '<text x="81" y="146" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Crates, dumpsters &amp;</text>' +
      '<text x="81" y="160" text-anchor="middle" fill="#b9aa96" font-size="7.5" font-family="Archivo,sans-serif">shadowed nooks</text>' +
      svgArrow(146, 114, 170, 114, '#b9a36a') +
      svgBox(174, 56, 126, 118, '#b9a36a', '#191612') +
      '<text x="237" y="80" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">BACK AMBUSH</text>' +
      '<polygon points="200,96 274,88 274,116" fill="#e86c60" opacity="0.22"/>' +
      '<text x="237" y="106" text-anchor="middle" fill="#e86c60" font-size="7" font-family="Archivo,sans-serif">Crews only spot up close</text>' +
      '<text x="237" y="136" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Archivo,sans-serif">Strike from cover</text>' +
      '<text x="237" y="154" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Opens an ambush</text>' +
      svgFoot('Wait in dark cover until a patrol passes, then strike')
    );
  }

  function diagramDepotSafe() {
    return svgFrame(
      svgHead('TIME CLOCK ROOM', 'DEPOT SAFE ROOM') +
      svgBox(20, 58, 86, 114, '#4c7a52', '#161b16') +
      '<text x="63" y="92" text-anchor="middle" fill="#8fd694" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">SAFE</text>' +
      '<text x="63" y="114" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">No patrols</text>' +
      '<text x="63" y="128" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">enter here</text>' +
      svgBox(117, 58, 86, 114, '#8C7350', '#181512') +
      '<text x="160" y="92" text-anchor="middle" fill="#E6D3AD" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">COUCH</text>' +
      '<text x="160" y="114" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Sit for a</text>' +
      '<text x="160" y="128" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">quiet breather</text>' +
      svgBox(214, 58, 86, 114, '#b9a36a', '#1a1712') +
      '<text x="257" y="92" text-anchor="middle" fill="#f2d675" font-size="8.5" font-weight="700" font-family="Cinzel,Georgia,serif">MACHINES</text>' +
      '<text x="257" y="114" text-anchor="middle" fill="#E6D3AD" font-size="7.5" font-family="Archivo,sans-serif">Food &amp; soda</text>' +
      '<text x="257" y="128" text-anchor="middle" fill="#8fd694" font-size="7.5" font-family="Archivo,sans-serif">still working</text>' +
      svgFoot('Duck into the Time clock room whenever you need to regroup')
    );
  }

  function diagramC2Call() {
    return svgFrame(
      svgHead('MAIN STORY READY', 'GENJI’S CALL') +
      svgBox(20, 62, 78, 108, '#b9a36a', '#191612') +
      '<text x="59" y="94" text-anchor="middle" fill="#f2d675" font-size="16">☎</text>' +
      '<text x="59" y="120" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">GENJI</text>' +
      '<text x="59" y="136" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Calls after</text>' +
      '<text x="59" y="148" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">3 crew jobs</text>' +
      svgArrow(101, 116, 118, 116, '#b9a36a') +
      svgBox(121, 62, 78, 108, '#8C7350', '#181512') +
      '<text x="160" y="94" text-anchor="middle" fill="#E6D3AD" font-size="15">▤</text>' +
      '<text x="160" y="120" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">JOURNAL</text>' +
      '<text x="160" y="136" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Marks the</text>' +
      '<text x="160" y="148" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">main trail</text>' +
      svgArrow(202, 116, 219, 116, '#b9a36a') +
      svgBox(222, 62, 78, 108, '#4c7a52', '#161b16') +
      '<circle cx="261" cy="88" r="8" fill="#f2d675"/>' +
      '<text x="261" y="120" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">MAP PING</text>' +
      '<text x="261" y="136" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Points to</text>' +
      '<text x="261" y="148" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">landmarks</text>' +
      svgFoot('Track the main quest in Journal to follow the gold ping')
    );
  }

  function diagramQuietLamp() {
    return svgFrame(
      svgHead('THE QUIET LAMP', 'MIZUNO’S COMMITTEE JOURNAL') +
      svgBox(26, 56, 124, 116, '#8C7350', '#1b1712') +
      '<rect x="52" y="76" width="72" height="44" rx="2" fill="#2a2218" stroke="#b9a36a"/>' +
      '<polyline points="52,76 88,100 124,76" fill="none" stroke="#b9a36a" stroke-width="1.4"/>' +
      '<circle cx="88" cy="100" r="6" fill="#8c362e" stroke="#e86c60"/>' +
      '<text x="88" y="140" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">PETITION</text>' +
      '<text x="88" y="155" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Returned unopened</text>' +
      svgArrow(154, 114, 170, 114, '#b9a36a') +
      svgBox(174, 56, 120, 116, '#b9a36a', '#191512') +
      '<path d="M234,74 L224,96 L240,108 L228,130" fill="none" stroke="#f2d675" stroke-width="2.2"/>' +
      '<text x="234" y="146" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">ARCHIVE FLOOR</text>' +
      '<text x="234" y="160" text-anchor="middle" fill="#c7bdb0" font-size="7.5" font-family="Archivo,sans-serif">Cracked overnight</text>' +
      svgFoot('A record kept quietly in the committee archive')
    );
  }

  function diagramEvolve() {
    return svgFrame(
      svgHead('EVOLVE MOVES', 'TRAIN WITH GENJI AT THE GYM') +
      svgBox(20, 58, 86, 108, '#8C7350', '#181512') +
      '<text x="63" y="88" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">BASIC</text>' +
      '<text x="63" y="102" text-anchor="middle" fill="#E6D3AD" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">MOVE</text>' +
      '<text x="63" y="130" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Ready copy</text>' +
      '<text x="63" y="144" text-anchor="middle" fill="#b9aa96" font-size="7" font-family="Archivo,sans-serif">Keep slots</text>' +
      svgArrow(109, 112, 126, 112, '#b9a36a') +
      svgBox(129, 58, 66, 108, '#b9a36a', '#1b1712') +
      '<text x="162" y="96" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">GENJI</text>' +
      '<text x="162" y="116" text-anchor="middle" fill="#8fd694" font-size="7" font-family="Archivo,sans-serif">1st lesson</text>' +
      '<text x="162" y="128" text-anchor="middle" fill="#8fd694" font-size="7" font-family="Archivo,sans-serif">free</text>' +
      '<text x="162" y="146" text-anchor="middle" fill="#c7bdb0" font-size="6.8" font-family="Archivo,sans-serif">Then Essence</text>' +
      svgArrow(198, 112, 215, 112, '#b9a36a') +
      svgBox(218, 58, 82, 108, '#4c7a52', '#161b16') +
      '<text x="259" y="88" text-anchor="middle" fill="#8fd694" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">EVOLVED</text>' +
      '<text x="259" y="102" text-anchor="middle" fill="#f2d675" font-size="8" font-weight="700" font-family="Cinzel,Georgia,serif">MOVE</text>' +
      '<text x="259" y="130" text-anchor="middle" fill="#E6D3AD" font-size="7" font-family="Archivo,sans-serif">Stronger card</text>' +
      '<text x="259" y="144" text-anchor="middle" fill="#c7bdb0" font-size="7" font-family="Archivo,sans-serif">Slots intact</text>' +
      svgFoot('Signature moves are never evolved · Slots carry through')
    );
  }

  function buildTutorialCard(id, override) {
    var ov = override || {};
    var cat = tutCategoryOf(id);
    var catLabel = (CAT_META[cat] && CAT_META[cat].label) || 'TUTORIAL';

    /* Bespoke multi-page cards with real game data */

    if (id === 'how_moving') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Moving & objects',
        pages: [{ diag: diagramMoving(), h3: 'Tap to move & interact',
          p: 'Tap the ground to walk, and double-tap to run. Outside, tap a building to walk to its door, then tap the glowing <b>Enter</b> tag. Indoors, walk through doorways, and tap a glowing object to use it.' }]
      };
    }
    if (id === 'how_a_turn') {
      return {
        id: id, cat: 'combat', catLabel: 'COMBAT', title: 'A turn',
        pages: [{ diag: diagramTurn(), h3: 'Play from a hand of 5',
          p: 'You hold 5 cards. Tap one to see it big, then tap the big card to play it. <b>Attacks</b> hit, <b>Guards</b> block, <b>Charges</b> build Spirit, and <b>Heals</b> restore HP. Play your whole hand and you draw 5 fresh cards and gain 10 Spirit.' }]
      };
    }
    if (id === 'how_double_triple') {
      return {
        id: id, cat: 'combat', catLabel: 'COMBAT', title: 'Double + Triple',
        pages: [{ diag: diagramCombo(), h3: 'Match copies',
          p: 'Tap a card and its matching copies light up. Add 1 more for a <b>Double</b> or 2 more for a <b>Triple</b>: the attacks hit harder, and the combo costs Spirit. Copies of the same move still combo when their enhancements differ.' }]
      };
    }
    if (id === 'how_fight_grade') {
      return {
        id: id, cat: 'combat', catLabel: 'COMBAT', title: 'Fight grade',
        pages: [{ diag: diagramGrade(), h3: 'C, B, A or S',
          p: 'A story win is graded <b>C</b>, <b>B</b>, <b>A</b> or <b>S</b>. The speed par is your deck’s own average damage, never below 4, and S also needs at least 70% of the HP you started with. Each regular enemy may drop 1 Spirit Essence — C 25%, B 50%, A 75%, S always — and an S win also restores 6 HP.' }]
      };
    }



    if (id === 'how_steady') {
      return {
        id: id, cat: 'combat', catLabel: 'COMBAT', title: 'Steady',
        pages: [{ diag: diagramSteady(), h3: 'Survives one Pierce',
          p: 'Aoi’s <b>Steady</b> counter survives one Pierce. The first Pierce still breaks her Guard, and she strikes back on that hit. A second Pierce removes the counter.' }]
      };
    }
    if (id === 'how_spirit_special') {
      return {
        id: id, cat: 'combat', catLabel: 'COMBAT', title: 'Spirit + Special',
        pages: [{ diag: diagramSpiritSpecial(), h3: 'Fill Spirit, unleash Special',
          p: 'Spirit fills as you fight; at full Spirit your Bond-path <b>Special</b> is ready for a huge hit that breaks Guard. <b>Detention Slip</b> arms a burning counter that cancels the foe’s next attack—guard or buff turns do not spring it.' }]
      };
    }
    if (id === 'how_yen') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Yen',
        pages: [{ diag: diagramYen(), h3: 'Food, drinks & shops',
          p: 'Fight wins often pay <b>yen (¥)</b>, with regular A wins adding ¥1 and S wins adding ¥2, while bosses keep their own payouts. Spend yen on food, drinks, and shop supplies—it never upgrades cards.' }]
      };
    }
    if (id === 'how_enhancement') {
      return {
        id: id, cat: 'combat', catLabel: 'COMBAT', title: 'Enhancement',
        pages: [{ diag: diagramEnhancement(), h3: 'Train with Spirit Essence',
          p: 'Defeated enemies drop <b>Spirit Essence</b> to train cards on the mat with Aoi. Common copies have 1 slot and higher tiers have 2, with each choice taken once. Slots carry through evolution, and cards stay in your collection unless you break them down at Genji’s gym.' }]
      };
    }
    if (id === 'how_health') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Health',
        pages: [{ diag: diagramHealth(), h3: 'HP carries between fights',
          p: 'HP carries over between fights; tap the <b>Dressing slot</b> on the overworld top bar to use a dressing, or get bandaged by the nurse when hurt. Losing a fight wakes you at your base and costs the fight’s rewards, up to 5% of your yen (max ¥50), and raw gauze or tape—cards, upgrades, and crafted kits are never lost.' }]
      };
    }
    if (id === 'how_sodas') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Sodas',
        pages: [{ diag: diagramSodas(false), h3: 'Instant Spirit on the map',
          p: 'Every soda costs <b>¥3</b> and restores <b>+5 Spirit</b> on the map the moment you drink it, with no next-fight buff. Most machines stock 2, while the training-room machine never runs out. Drink one from <b>Menu → Player → Items</b> or the 🥤 button on the top bar.' }]
      };
    }
    if (id === 'how_switch_menu') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Portrait & Menu',
        pages: [{ diag: diagramSwitchMenu(), h3: 'Swap lead on portrait · open Menu',
          p: 'Tap your character portrait in the overworld (the one with the health ring and <b>⇄</b> badge) to swap Ryo and Aoi in one tap. No menu is needed for that. Tap <b>☰</b> to open the Menu for Player, Deck, Equipment, Bag, Map, Journal, Codex, Saves, and Settings.' }]
      };
    }
    if (id === 'tip_vend') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Vending machines',
        pages: [{ diag: diagramVending(), h3: 'Sodas & snacks on campus',
          p: 'Campus machines sell sodas and snacks for yen. Most stock a few of each item, while the training-room machine never runs out.' }]
      };
    }
    if (id === 'tip_libdg') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'The Library',
        pages: [{ diag: diagramLibrary(), h3: 'Maze of rooms',
          get p() { return mzUi('Mizuno’s library is a maze of rooms—walk straight into a doorway to go through. Some doors are locked behind keys or switches, and the <b>Map</b> tab draws every room you have seen.', 'The library is a maze of rooms—walk straight into a doorway to go through. Some doors are locked behind keys or switches, and the <b>Map</b> tab draws every room you have seen.'); } }]
      };
    }
    if (id === 'tip_librest') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Bells (Library)',
        pages: [{ diag: diagramRestMeter('BELLS (LIBRARY)', 'CARD', 'BELL', 'Collection comes early', false), h3: 'Resting rings a Bell',
          p: 'Resting in the Library rings a <b>Bell</b>, and removes a Card if you have one. At <b>3 Bells</b>, the Collection comes early and patrols move in to take students.' }]
      };
    }
    if (id === 'tip_artdg') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'The Art & Music Wing',
        pages: [{ diag: diagramArtWing(), h3: 'Break the Wall of Sound',
          p: 'A <b>Wall of Sound</b> seals the Music Hall. Free the three studio students by tapping each <b>mural</b> and playing the beat back.' }]
      };
    }
    if (id === 'tip_artrest') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Bells (Art & Music)',
        pages: [{ diag: diagramRestMeter('BELLS (ART &amp; MUSIC)', 'MARK', 'BELL', 'Count-off comes early', false), h3: 'Resting rings a Bell',
          p: 'Resting in the Art & Music Wing rings a <b>Bell</b>, and removes a Mark if you have one. At <b>3 Bells</b>, the Count-off comes early and a name is called.' }]
      };
    }
    if (id === 'tip_cafedg') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'The Cafeteria',
        pages: [{ diag: diagramCafeteria(), h3: 'Clear three bread crates',
          p: 'The lunch shutter to the Dining Hall is down. Lift the three crates of possessed bread from the <b>Walk-in Cooler</b>, <b>Loading Dock</b>, and <b>Bakery</b> and carry each to the Kitchen chute without running or getting caught.' }]
      };
    }
    if (id === 'tip_fielddg') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Sports Storehouse',
        pages: [{ diag: diagramStorehouse(), h3: 'Set three hurdles',
          p: '<b>Bando</b> laps a crack on the Outdoor Track. Lift three <b>hurdles</b> and set them on the lane marks instead of chasing him.' }]
      };
    }
    if (id === 'tip_racerest') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Whistles',
        pages: [{ diag: diagramRestMeter('WHISTLES', 'FOUL', 'WHISTLE', 'Final heat comes early', true), h3: 'Resting blows a Whistle',
          p: 'Resting in the Sports Storehouse blows a <b>Whistle</b>, and removes a Foul if you have one. At <b>3 Whistles</b>, the final heat comes early and a name is scratched.' }]
      };
    }
    if (id === 'tip_gymdg') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Gouki’s Gym',
        pages: [{ diag: diagramGym(), h3: 'Find three trophies',
          p: 'Gouki’s Gym spans eight rooms. Find his three <b>trophies</b> and place them in the Annex to open the Arena, where Gouki waits on the Main Court.' }]
      };
    }
    if (id === 'tip_freeroam') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Free roam',
        pages: [{ diag: diagramFreeRoam(), h3: 'Explore or start NG+',
          p: 'The vending machines and the nurse’s office stay open while you roam. Whenever you are ready to begin a new run, <b>New Game Plus</b> is in the Menu.' }]
      };
    }
    if (id === 'tip_money') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Yen and Essence',
        pages: [{ diag: diagramMoneyEssence(), h3: 'Two currencies, two jobs',
          p: '<b>Yen</b> buys food, drinks, and potions, while <b>Spirit Essence</b> from fights and side quests trains your cards with Aoi on the mat. Cards stay in your collection unless you choose to break them down at Genji’s gym.' }]
      };
    }
    if (id === 'tip_heal') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Healing',
        pages: [{ diag: diagramNurseHeal(), h3: 'Free bandage every 90s',
          p: 'Talk to Nurse Shiraishi when you are hurt for a free bandage (<b>+25% HP</b>), once every <b>90 seconds</b>. Between fights, tap the <b>Dressing slot (2/5)</b> on the overworld top bar to use a dressing for <b>+20% HP</b> (a Fine Dressing heals <b>+30%</b>). Tap when the timing ring meets the wrap for an extra <b>+5% max HP</b>.' }]
      };
    }
    if (id === 'tip_bike') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Scooter controls',
        pages: [{ diag: diagramScooter(), h3: 'Throttle, steer & hop',
          p: '<b>Push ahead</b> to open the throttle, <b>tilt</b> to steer, <b>let go</b> to coast, and <b>pull back</b> to brake. <b>Tap ahead</b> for a burst of speed and <b>swipe up</b> to hop.' }]
      };
    }
    if (id === 'tip_c2map') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Kitsune-Chūō',
        pages: [{ diag: diagramC2Map(), h3: 'Quest pings & key spots',
          p: 'On <b>Menu → Map</b>, a <b>gold ping</b> marks the main quest and a <b>cyan ping</b> marks a side quest. Genji’s gym is west on Gym Lane, and the apothecary is east in Lantern Alley.' }]
      };
    }
    if (id === 'tip_c2hq') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Kurogane Boxing Gym',
        pages: [{ diag: diagramC2HQ(), h3: 'Your gym base',
          p: 'Genji’s gym is your home base: take his quests, get a free bandage every 90 seconds, talk to Genji to evolve basic moves, spar with Aoi in the ring, or practice on the bags. For full healing, visit Dr. Tsukikage’s apothecary at the west end of Lantern Alley.' }]
      };
    }
    if (id === 'tip_c2hide') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Hidden',
        pages: [{ diag: diagramHidden(), h3: 'Strike from dark cover',
          p: 'Step into <b>dark cover</b>—crates, dumpsters, or shadowed indoor nooks—to become <b>Hidden</b> so crews only spot you up close. Striking from cover opens an <b>ambush from behind</b>.' }]
      };
    }
    if (id === 'tip_dpsafe') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Depot time clock room',
        pages: [{ diag: diagramDepotSafe(), h3: 'Safe room in the depot',
          p: 'The depot Time clock room is a <b>safe room</b> where no patrols follow you in. Sit on the couch for a quiet breather, and stock up at the working food and soda machines.' }]
      };
    }
    if (id === 'tip_c2call') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Main story ready',
        pages: [{ diag: diagramC2Call(), h3: 'Track the main trail',
          p: 'After three faction jobs, Genji calls and the <b>Journal</b> marks the main trail. Track it there and the map points to him and the landmarks ahead.' }]
      };
    }
    if (id === 'lore_quietlamp') {
      return {
        id: id, cat: 'explore', catLabel: 'LORE', title: 'The Quiet Lamp',
        pages: [{ diag: diagramQuietLamp(), h3: 'Mizuno’s committee journal',
          p: 'A petition with hundreds of signatures came back from the student council unopened. That same night, a crack opened across the archive floor.' }]
      };
    }
    if (id === 'tech_evolve') {
      return {
        id: id, cat: 'combat', catLabel: 'COMBAT', title: 'Evolve moves',
        pages: [{ diag: diagramEvolve(), h3: 'Train with Genji',
          p: 'Talk to <b>Genji</b> at Kurogane Boxing Gym to evolve ready basic moves—your first lesson is free, and further practice costs Spirit Essence. Enhancement slots carry through evolution, while signature moves are never evolved.' }]
      };
    }

    if (id === 'tip_cafguard') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Carrying items',
        pages: [{ diag: diagramRoomGuards(), h3: 'What carrying does',
          p: 'When <b>Ryo</b> picks up a bread crate, nearby guards’ vision cones grow wider and they notice faster. He cannot run while carrying it. If a fight starts, the crate drops back where it was found.' }]
      };
    }
    if (id === 'tip_safe') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Safe Room',
        pages: [{ diag: diagramSafeRoom(), h3: 'Safe inside',
          p: 'Nobody follows you in here.<br><br>Sit on the couch to <b>rest</b>. Time passes, you recover to <b>full health</b>, and the regular <b>guards return</b> to their posts.<br><br>While the base’s boss is still around, resting also sets off an alarm, and removes one of their alert marks if you have any.' }]
      };
    }
    if (id === 'tip_c2counter') {
      return {
        id: id, cat: 'combat', catLabel: 'COMBAT', title: 'Counters',
        pages: [{ diag: diagramCounters(), h3: 'Aoi’s counter',
          p: 'Counters are <b>Aoi only</b>, not Ryo. Her starter Counter cards are <b>Club Riposte</b> and <b>Kote Return</b>. Playing Guard + Counter blocks hit 1, strikes back, and cancels the rest of a multi-hit string.' }]
      };
    }
    if (id === 'tip_outfits') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Outfits',
        pages: [{ diag: diagramOutfits(), h3: 'Looks only',
          p: 'Outfits are separate from Gear. Wear one in Menu → Player → Equipment → Outfit. They change how Ryo or Aoi looks and give no bonus. If the lead wears a crew’s colours, that crew will not start a fight.' }]
      };
    }
    if (id === 'tip_gear') {
      return {
        id: id, cat: 'explore', catLabel: 'EXPLORE', title: 'Gear',
        pages: [{ diag: diagramGear(), h3: 'Headwear and Accessory',
          p: 'Gear uses two slots: <b>Headwear</b> and <b>Accessory</b>. Found pieces are logged in Codex → Items → Gear. Equip them in Menu → Player → Equipment. Each piece gives a small once-a-fight bonus to whoever wears it.' }]
      };
    }


    if (id === 'gsk_alley') {
      return {
        id: id, cat: 'street', catLabel: 'STREET SKILLS', title: 'Alley Cat',
        pages: [
          { diag: diagramAlleyP1(), h3: 'Strike from behind, unseen', p: 'Walk, don’t run (enemies see you <b>40% less far</b> and notice you at <b>half speed</b>), and circle behind a crew that hasn’t spotted you. When you’re close behind them, <b>tap the enemy from behind</b> to start the ambush.' },
          { diag: diagramAlleyP2(), h3: 'Ambush payoff & chaining', p: 'Against crews of <b>3 or fewer</b>, an unseen back ambush opens with a <b>free first turn</b> (on top of the <b>62% HP</b> back strike). Once you learn <b>Cheap Shot</b>, you can drop an unseen man before the fight even begins.' }
        ]
      };
    }
    if (id === 'tech_assist') {
      return {
        id: id, cat: 'combat', catLabel: 'COMBAT', title: 'Sync Break',
        pages: [
          { diag: diagramTwoPills('portraits/genji_neutral.webp', 'BREAK ENEMY STANCE', 'GENJI',
              ['Ryo on Shield', 'Guard Break', 'While enemy guards'],
              ['Aoi on Fist', 'Counter', 'Lands on Attack foe'],
              'ENEMIES SHOW A SHIELD OR FIST OVERHEAD'),
            h3: 'Crack their stance', p: 'Enemies telegraph <b>Shield (Guard)</b> or <b>Fist (Attack)</b> over their heads. Land <b>Ryo’s Guard Break</b> on a guarding shield, or <b>Aoi’s Counter</b> on a fist, to trigger a Break.' },
          { diag: diagramMetricCards('portraits/aoi_neutral.webp', 'FREE PARTNER TAG', 'NO COST',
              [['Swap button', 'Turns gold · FREE'], ['Turn order', 'Partner acts first'], ['After hit', 'Pick who stays in'], ['Limit', 'Once per round · once per boss fight']],
              'NO SWAP OR SPIRIT SPENT · NOT IN SPARS'),
            h3: 'Free tag & follow-up', p: 'Your swap button turns gold and reads <b>FREE</b>: your partner tags in at no cost and acts <b>before the enemies</b>. After that free action, choose who stays in.' }
        ]
      };
    }
    if (id === 'tech_cover') {
      return {
        id: id, cat: 'combat', catLabel: 'COMBAT', title: 'Cover Up',
        pages: [
          { diag: diagramTwoPills('portraits/genji_neutral.webp', 'MULTI-HIT STRINGS', 'PASSIVE',
              ['First Hit', 'Full Damage', 'Lands normally'],
              ['Extra Hits', '−1 Damage', 'Each later hit, never below 0'],
              'GENJI: “THE FIRST ONE LANDS. EVERY ONE AFTER IS ONE SHORT.”'),
            h3: 'Blunt multi-hit follow-ups', p: 'When an enemy card hits more than once, the <b>first hit</b> lands normally, and every later hit of that same card deals <b>1 less damage</b> (never below 0). <b>Automatic:</b> no button and no Spirit cost.' }
        ]
      };
    }
    if (id === 'tech_sneak') {
      return {
        id: id, cat: 'stealth', catLabel: 'STEALTH', title: 'Sneak Attack',
        pages: [
          { diag: diagramTwoPills('portraits/genji_neutral.webp', 'AMBUSH SPIRIT', 'GENJI',
              ['Front Ambush', '+10 Spirit', 'Strike before square-up'],
              ['Back Ambush', '+20 Spirit', 'Strike from behind'],
              'NO BONUS AGAINST BOSSES OR SUB-BOSSES'),
            h3: 'Start fights charged', p: 'Hit a street enemy before they square up to begin battle with bonus Spirit: <b>+10 Spirit</b> from a front ambush, or <b>+20 Spirit</b> from a back ambush.' },
          { diag: diagramMetricCards('portraits/ryo_neutral.webp', 'CARRIED SPIRIT', 'PASSIVE',
              [['Between fights', 'Leftover Spirit stays'], ['Bosses', 'No ambush bonus'], ['Pairs with', 'Alley Cat & Hanabi']],
              'GENJI: “FRONT, TEN. BEHIND, TWENTY. BOSSES, NOTHING EXTRA.”'),
            h3: 'Carry momentum forward', p: 'Unused Spirit still carries between fights. Pair Sneak Attack with <b>Alley Cat</b> back ambushes to open with specials ready.' }
        ]
      };
    }
    if (id === 'gsk_cheap') {
      return {
        id: id, cat: 'street', catLabel: 'STREET SKILLS', title: 'Cheap Shot',
        pages: [
          { diag: diagramTwoPills('portraits/nails_calm.webp', 'UNSEEN BACK STRIKE', 'NAILS',
              ['Lone Enemy', 'Quiet KO', 'No battle starts'],
              ['In a Crew', '−1 Enemy', 'Fight starts 1 man short'],
              'ONCE PER CREW · NEVER ON BOSSES OR LIEUTENANTS'),
            h3: 'Drop one before the bell', p: 'Walk up behind a foe who hasn’t seen you and tap <b>Cheap Shot</b>. A lone man goes down quietly; in a crew, he’s out and the fight opens <b>one man short</b>.' },
          { diag: diagramMetricCards('portraits/ryo_neutral.webp', 'CREW REACTION', 'UPGRADE',
              [['Nearby crew', 'Turn (“?”), blind 2 s'], ['If he turns first', 'Normal back strike'], ['Limit', 'Once per crew']],
              'NAILS: “FAIR’S FOR PEOPLE WITH BACKUP.”'),
            h3: 'Slip away or press in', p: 'Crewmates turn with a half-filled “?” and stay blind for <b>2 seconds</b>. Never triggers on bosses, sub-bosses, or lieutenants.' }
        ]
      };
    }
    if (id === 'gsk_hanabi') {
      return {
        id: id, cat: 'street', catLabel: 'STREET SKILLS', title: 'Hanabi Shot',
        pages: [
          { diag: diagramMetricCards('portraits/goda_calm.webp', 'SPIRIT OPENER', 'GŌDA',
              [['How to use', 'Tap SPECIAL when lit'], ['Reach', '240 px, clear line'], ['Cost', '10 carried Spirit'], ['First wave', '80% HP, no Guard R1']],
              'AOI USES SENKŌ ARC · SAME NUMBERS'),
            h3: 'Throw what’s behind the fist', p: 'Tap the bottom-right <b>SPECIAL</b> button when lit, with an enemy (seen or unseen) within <b>240 px</b>, to spend <b>10 carried Spirit</b>. The entire first wave starts at <b>80% HP</b> with <b>no Guard</b> in round 1.' },
          { diag: diagramMetricCards('portraits/aoi_neutral.webp', 'LIMITS & COOLDOWN', '8s REST',
              [['Cooldown', '8 s after a fight'], ['Bosses', 'Never hit'], ['Reinforcements', 'Wave 1 only']],
              'UPGRADES INTO GRAND FINALE AFTER YOUR FIRST TITLE BOUT'),
            h3: 'Whoever leads uses theirs', p: 'Ryo throws <b>Hanabi Shot</b>; Aoi swings <b>Senkō Arc</b>. Rests <b>8 seconds</b> after battle. Does not affect bosses, sub-bosses, or later waves.' }
        ]
      };
    }
    if (id === 'gsk_finale') {
      return {
        id: id, cat: 'street', catLabel: 'STREET SKILLS', title: 'Grand Finale',
        pages: [
          { diag: diagramMetricCards('portraits/goda_calm.webp', 'HANABI UPGRADE', 'GŌDA',
              [['Reach', '300 px, clear line'], ['Sparks', '2 damage each turn · 3 turns'], ['Lead foe', 'Stunned 1 turn'], ['Cost', 'Still 10 Spirit']],
              'BOSSES, SUB-BOSSES & LIEUTENANTS ARE NEVER HIT OR STUNNED'),
            h3: 'Bigger spray, lasting sparks', p: 'Reaches <b>300 px</b> for the same <b>10 Spirit</b>: every man hit takes <b>2 spark damage per turn for 3 turns</b>, and the lead man is <b>stunned 1 turn</b>.' }
        ]
      };
    }
    if (id === 'gsk_kamikaze') {
      return {
        id: id, cat: 'street', catLabel: 'STREET SKILLS', title: 'Kamikaze Line',
        pages: [
          { diag: diagramMetricCards('portraits/masa_calm.webp', 'GAP-CLOSING RUSH', 'MASA',
              [['How to use', 'Hold an aware foe'], ['Run-up', '120–260 px open line'], ['Cost', 'Free (0 Spirit)'], ['First wave', '70% HP, 0 Guard R1']],
              'AOI USES SHIPPŪ LINE · NEVER ON BOSSES'),
            h3: 'Punish crews that spot you', p: 'Press and hold an enemy who has seen you (<b>120–260 px</b> run-up) for a free rush: the first wave starts at <b>70% HP</b> with <b>0 Guard</b> and no Guard in round 1.' },
          { diag: diagramMetricCards('portraits/ryo_neutral.webp', 'CHASE BREAK', 'STREET',
              [['While chased', 'Run straight at chaser'], ['Result', 'Knocks him down'], ['Battle', 'No fight triggered']],
              'MASA: “MAKE SURE IT’S THE LAST THING THEY SEE.”'),
            h3: 'Break a chase on foot', p: 'Running straight into a man who is chasing you knocks him down and ends the chase with <b>no fight</b>.' }
        ]
      };
    }
    if (id === 'gsk_redline') {
      return {
        id: id, cat: 'street', catLabel: 'STREET SKILLS', title: 'Redline',
        pages: [
          { diag: diagramMetricCards('portraits/masa_calm.webp', 'RIDER UPGRADE', 'TAKA',
              [['First 3 turns', '+5 Spirit each'], ['First hit', 'Breaks Guard (+3 dmg)'], ['After rush', 'Lead loses turn 1'], ['On bosses', 'Guard break only']],
              'WORKS IN EVERY FIGHT · BOSSES ARE NEVER STUNNED'),
            h3: 'Run hot from the first bell', p: 'Works in every fight: gain <b>+5 Spirit</b> for the first 3 turns, your first hit breaks Guard for <b>+3 damage</b>, and after a rush the lead man loses his first turn.' }
        ]
      };
    }
    if (id === 'gsk_house') {
      return {
        id: id, cat: 'street', catLabel: 'STREET SKILLS', title: 'House Rules',
        pages: [
          { diag: diagramMetricCards('portraits/jin_calm.webp', 'OPENING HAND', 'JIN',
              [['Applies to', 'Every fight + bosses'], ['Pick', '1 card from deck'], ['Rest of hand', '4 random + 2 swaps'], ['Waves', 'First wave only']],
              'JIN: “THE HOUSE DOESN’T GAMBLE.”'),
            h3: 'Stack your opening hand', p: 'Before every fight (<b>bosses included</b>), pick <b>1 card</b> from your deck for your opening hand. Four more draw at random, then your 2 normal swaps.' }
        ]
      };
    }
    if (id === 'gsk_ace') {
      return {
        id: id, cat: 'street', catLabel: 'STREET SKILLS', title: 'Ace Up the Sleeve',
        pages: [
          { diag: diagramMetricCards('portraits/jin_calm.webp', 'MARKED CARD', 'JIN',
              [['Opening pick', '2 cards + 3 random'], ['1st pick', 'Gold corner nick'], ['When it lands', '+3 dmg & draw 1'], ['Limit', '1 extra draw/turn']],
              'NOTHING ON MISS, DODGE OR FULL BLOCK'),
            h3: 'Play the marked card', p: 'Pick <b>2 cards</b> for your opening hand. Your first pick is marked all fight: when it lands, it deals <b>+3 damage</b> and draws <b>1 card</b> (once per turn).' }
        ]
      };
    }
    if (id === 'shonen_showdown') {
      var st = 0, lv = 0;
      try { var _hc = window.FFF_HH && window.FFF_HH.cond; if (_hc && typeof _hc.poolStars === 'function') st = _hc.poolStars() | 0; else if (typeof hhPoolStars === 'function') st = hhPoolStars() | 0; } catch (e) {}
      try { var _hc2 = window.FFF_HH && window.FFF_HH.cond; if (_hc2 && typeof _hc2.level === 'function') lv = _hc2.level() | 0; else if (typeof hhCondLevel === 'function') lv = hhCondLevel() | 0; } catch (e) {}
      var tierTxt = lv ? ('TIER ' + ['', 'I', 'II', 'III'][Math.min(3, lv)] + ' ACTIVE') : 'LOCKED · NEED 3 STARS';
      return {
        id: id, cat: 'bond', catLabel: 'KITSUNE BOY BONUS', title: 'Shōnen Showdown Bonus',
        pages: [
          { diag: diagramTwoPills('portraits/ryo_neutral.webp', st + ' POOLED STARS', tierTxt,
              ['Spirit Discount', '3 / 6 / 9 Stars', 'Cuts combo costs'],
              ['Ryo’s Aura', 'Tiers I – III', 'Lights his sprite'],
              'POOLED ACROSS ALL FIGHTERS ON KITSUNE BOY'),
            h3: 'Pool stars to cut combo costs',
            p: 'Every fighter star earned on <b>Kitsune BOY</b> feeds your shared star pool. Reaching <b>3, 6, and 9 pooled stars</b> unlocks Spirit Conditioning Tiers I–III, cutting Double, Triple, and Quad combo Spirit costs in battle and lighting Ryo’s personal aura.' }
        ]
      };
    }
    if (id === 'perk_combo_fuel') {
      var lv = (typeof STORY !== 'undefined' && STORY && STORY.bondLv) ? STORY.bondLv(SAVE) : 4;
      var ks = lv >= 6 ? 15 : (lv >= 5 ? 10 : 5), bs = lv >= 6 ? 10 : 5;
      return {
        id: id, cat: 'bond', catLabel: 'BOND PERK', title: 'Combo Fuel',
        pages: [
          { diag: diagramTwoPills('portraits/ryo_neutral.webp', 'BOND LEVEL ' + lv, 'ACTIVE PERK',
              ['Active Fighter', 'Keep +' + ks + ' Sp', 'After special hits'],
              ['Bench Partner', 'Gain +' + bs + ' Sp', 'Partner syncs Spirit'],
              'STILL APPLIES IF YOUR SPECIAL KOs THE FOE'),
            h3: 'Keep Spirit flowing', p: 'After your Special hits, the active fighter keeps <b>+' + ks + ' Spirit</b> and your benched partner gains <b>+' + bs + ' Spirit</b> (scales at Bond Lv 5 and Lv 6).' }
        ]
      };
    }

    /* Dynamic real-data cards for HOWTO, HELP/tip_*, bond, lore_* */
    var rawTitle = ov.title || nameOf(id);
    var rawBody = ov.body || '';
    if (!rawBody) {
      try {
        if (id === 'bond' && typeof HELP === 'object' && HELP.bond) rawBody = HELP.bond[1];
        else if (/^how_/.test(id) && howById(id)) rawBody = String(howById(id)[1] || '');
        else if (/^tip_/.test(id)) { var hk = helpKey(id.slice(4)); if (hk && HELP[hk]) rawBody = String(HELP[hk][1] || ''); }
      } catch (e) {}
    }
    if (!rawBody && ROW[id] && ROW[id].blurb) rawBody = '<p>' + esc(ROW[id].blurb) + '</p>';
    /* Split long multi-paragraph body into 1–2 crisp pages */
    var paras = String(rawBody).match(/<p[^>]*>[\s\S]*?<\/p>/gi) || [rawBody];
    paras = paras.map(function (x) { return strip(x); }).filter(Boolean);
    /* v6.7.30 preview: keep generic tutorial cards on one page so a short leftover paragraph cannot become a filler page */
    var pageTexts = [paras.join(' ') || (ROW[id] && ROW[id].blurb) || ''];
    var roleLbl = (ROW[id] && ROW[id].role) ? String(ROW[id].role).toUpperCase() : catLabel;
    var heroImg = cat === 'bond' ? 'portraits/aoi_neutral.webp' : 'portraits/ryo_neutral.webp';
    return {
      id: id, cat: cat, catLabel: catLabel, title: rawTitle,
      pages: pageTexts.map(function (pt, idx) {
        return {
          diag: '',
          h3: idx === 0 ? (ROW[id] && ROW[id].role ? ROW[id].role : rawTitle) : 'More details',
          p: esc(pt)
        };
      })
    };
  }

  /* =====================================================================
   * PAGINATED TUTORIAL CARD MODAL & STORY POP-UP ENGINE (#cf-tut-modal)
   * ===================================================================== */
  var TUT = { openId: '', card: null, page: 0, done: null, prevDlg: false, popup: false, opts: null };

  function closeTutModal() {
    var m = document.getElementById('cf-tut-modal');
    if (m) m.remove();
    var cb = TUT.done;
    var wasDlg = TUT.prevDlg;
    TUT.openId = ''; TUT.card = null; TUT.page = 0; TUT.done = null; TUT.prevDlg = false; TUT.popup = false; TUT.opts = null;
    try { if (typeof W !== 'undefined' && !wasDlg) W.dlg = false; } catch (e) {}
    if (typeof cb === 'function') { try { cb(); } catch (e) {} }
    if (TUTQ.length) tutQPoll();
  }

  function renderTutModal() {
    var c = TUT.card; if (!c) return;
    var m = document.getElementById('cf-tut-modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'cf-tut-modal';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      document.body.appendChild(m);
    }
    m.setAttribute('data-tut-id', c.id || '');
    var n = c.pages.length, p = Math.max(0, Math.min(n - 1, TUT.page));
    TUT.page = p;
    var pg = c.pages[p];
    var cm = CAT_META[c.cat] || CAT_META.combat;
    var dots = '';
    for (var i = 0; i < n; i++) dots += '<i data-cftut="page" data-page="' + i + '"' + (i === p ? ' class="on"' : '') + ' style="cursor:pointer"></i>';
    var leftBtn = p === 0
      ? (n > 1 ? '<button type="button" class="cf-tbtn sec" data-cftut="close">CLOSE</button>' : '')
      : '<button type="button" class="cf-tbtn sec" data-cftut="prev">‹ BACK</button>';
    var rightBtn = p < n - 1
      ? '<button type="button" class="cf-tbtn pri" data-cftut="next">NEXT ›</button>'
      : '<button type="button" class="cf-tbtn pri" data-cftut="done">' + esc(TUT.btnLabel || 'GOT IT') + '</button>';

    m.innerHTML =
      '<div class="cf-tveil" data-cftut="close"></div>' +
      '<div class="cf-tcard"><div class="cf-tinner">' +
        '<div class="cf-thd"><small><span class="cf-tdot ' + cm.cls + '"></span>TUTORIAL · ' + esc(c.catLabel) + '</small><span class="cf-tpg">' + (p + 1) + ' / ' + n + '</span></div>' +
        (pg.diag ? ('<div class="cf-tstage">' +
          '<button type="button" class="cf-tnav' + (p === 0 ? ' off' : '') + '" data-cftut="prev" aria-label="Previous page">‹</button>' +
          '<div class="cf-tdiag">' + pg.diag + '</div>' +
          '<button type="button" class="cf-tnav' + (p >= n - 1 ? ' off' : '') + '" data-cftut="next" aria-label="Next page">›</button>' +
        '</div>') : '') +
        '<h2>' + esc(c.title) + '</h2>' +
        '<div class="cf-tfil"><hr><i></i><hr></div>' +
        '<div class="cf-ttxt"><h3>' + esc(pg.h3) + '</h3><p>' + pg.p + '</p></div>' +
        (n > 1 ? '<div class="cf-tdots">' + dots + '</div>' : '') +
        '<div class="cf-tfoot"><span>✓ Saved to <b>Codex → Tutorials</b></span></div>' +
        '<div class="cf-tbtns">' + leftBtn + rightBtn + '</div>' +
      '</div></div>';

    /* Touch swipe left/right */
    var sx = 0, cardEl = m.querySelector('.cf-tcard');
    if (cardEl && !cardEl._cfSw) {
      cardEl._cfSw = 1;
      cardEl.addEventListener('touchstart', function (ev) { if (ev.touches && ev.touches[0]) sx = ev.touches[0].clientX; }, { passive: true });
      cardEl.addEventListener('touchend', function (ev) {
        if (!sx || !ev.changedTouches || !ev.changedTouches[0]) return;
        var dx = ev.changedTouches[0].clientX - sx; sx = 0;
        if (dx < -40 && TUT.page < TUT.card.pages.length - 1) { TUT.page++; renderTutModal(); }
        else if (dx > 40 && TUT.page > 0) { TUT.page--; renderTutModal(); }
      }, { passive: true });
    }
  }

  /* v6.7.32 (Erik): tutorial / help pop-ups wait for on-screen dialogue, narration and comments.
   * A pop-up (opts.popup) is held while #wdlg / #wcomment / #dlg is showing, a story overlay is up, W.libPend is set,
   * W.cut is set, or W.dlg is true with no tutorial card open; then a 300 ms quiet period. A held card never sets W.dlg
   * and opens by itself once clear. If text opens over a showing pop-up, the card steps aside (no done callback) and
   * goes back to the front of the queue, reopening on the same page. Codex-opened cards (no popup) open at once. */
  var TUTQ = [], TUTQS = { poll: 0, quietAt: 0, held: false };
  var TUTQ_QUIET = 300;
  function tutQOn(sel) { try { var e = document.querySelector(sel); return !!e; } catch (e) { return false; } }
  function tutQText() { return tutQOn('#wdlg.on') || tutQOn('#wcomment.on') || tutQOn('#dlg.on'); }
  function tutQStory() {
    if (tutQOn('#wcrawl.on,#wchT,#c2slide,#wifade.on')) return true;
    try { var c = document.getElementById('c2trans'); if (c && !c.classList.contains('out')) return true; } catch (e) {}
    return false;
  }
  function tutQBusy() {
    if (tutQText() || tutQStory()) return true;
    try {
      if (typeof W !== 'undefined' && W) {
        if (W.libPend || W.cut) return true;
        if (W.dlg && !document.getElementById('cf-tut-modal')) return true;
      }
    } catch (e) {}
    return false;
  }
  function tutQPoll() { if (!TUTQS.poll) TUTQS.poll = setInterval(tutQTick, 60); }
  function tutQStop() { if (TUTQS.poll) { clearInterval(TUTQS.poll); TUTQS.poll = 0; } }
  function tutQYield() {
    var m = document.getElementById('cf-tut-modal');
    if (!m || !TUT.popup || !TUT.card) return;
    var id = TUT.openId, opts = Object.assign({}, TUT.opts || {}, { popup: true, _page: TUT.page });
    m.remove(); /* step aside without firing done */
    TUT.openId = ''; TUT.card = null; TUT.page = 0; TUT.done = null; TUT.prevDlg = false; TUT.popup = false; TUT.opts = null;
    TUTQ.unshift({ id: id, opts: opts });
    TUTQS.held = true; TUTQS.quietAt = 0;
    try { ev('world:tut:yield:' + id); } catch (e) {}
    tutQPoll();
  }
  function tutQTick() {
    try {
      var m = document.getElementById('cf-tut-modal');
      if (m && TUT.popup && (tutQText() || tutQStory())) tutQYield();
      m = document.getElementById('cf-tut-modal');
      if (!TUTQ.length) { if (!(m && TUT.popup)) tutQStop(); return; }
      if (m) return;
      if (tutQBusy()) { TUTQS.held = true; TUTQS.quietAt = 0; return; }
      var now = performance.now();
      if (TUTQS.held) {
        if (!TUTQS.quietAt) { TUTQS.quietAt = now; return; }
        if (now - TUTQS.quietAt < TUTQ_QUIET) return;
      }
      TUTQS.held = false; TUTQS.quietAt = 0;
      var it = TUTQ.shift();
      openTutCard(it.id, it.opts, true);
    } catch (eT) { try { ev('world:tut:queue:err:' + (eT && eT.message)); } catch (e2) {} }
  }

  function openTutCard(id, opts, fromQueue) {
    opts = opts || {};
    /* Erik (Dec 25): Relay buildings + Glowing tags cards are deleted; old soda tip cards fold into the single Sodas card */
    if (id === 'tip_soda' || id === 'tip_sodabtn' || id === 'soda' || id === 'sodabtn') id = 'how_sodas';
    if (id === 'guide_relays' || id === 'tip_tags' || id === 'dungeon' || id === 'tags') { if (typeof opts.done === 'function') { try { opts.done(); } catch (eG) {} } return false; }
    var resolved = resolve(id) || id;
    if (opts.popup && !fromQueue && (TUTQ.length || tutQBusy() || (TUTQS.held && TUTQS.quietAt && performance.now() - TUTQS.quietAt < TUTQ_QUIET))) {
      TUTQ.push({ id: resolved, opts: opts });
      if (tutQBusy()) { TUTQS.held = true; TUTQS.quietAt = 0; }
      tutQPoll();
      try { ev('world:tut:hold:' + resolved); } catch (eH) {}
      return true;
    }
    /* Auto-save to Codex -> Tutorials whenever opened or popped up */
    if (ROW[resolved]) cxSeen(resolved, true);
    else pushOrder('cx2TutOrder', resolved);
    if (opts.popup && !fromQueue && TUT.openId && document.getElementById('cf-tut-modal')) {
      /* another card is showing: line up behind it instead of replacing it */
      TUTQ.push({ id: resolved, opts: opts }); tutQPoll(); return true;
    }
    if (TUT.openId) closeTutModal();
    TUT.openId = resolved;
    TUT.card = buildTutorialCard(resolved, { title: opts.title, body: opts.body });
    TUT.page = 0;
    TUT.done = opts.done || null;
    TUT.btnLabel = opts.btn || 'GOT IT';
    TUT.prevDlg = (typeof W !== 'undefined' && !!W.dlg);
    TUT.popup = !!opts.popup;
    TUT.opts = opts;
    if (opts.popup && typeof W !== 'undefined') W.dlg = true;
    if (opts._page) TUT.page = opts._page | 0;
    renderTutModal();
    if (opts.popup) tutQPoll();
    try { ev('world:tut:open:' + resolved); } catch (e) {}
    return true;
  }

  document.addEventListener('click', function (e) {
    var m = document.getElementById('cf-tut-modal');
    if (!m) return;
    var b = e.target && e.target.closest ? e.target.closest('[data-cftut]') : null;
    if (!b || !m.contains(b)) return;
    e.preventDefault(); e.stopPropagation();
    var act = b.dataset.cftut;
    var _tap = function () { try { if (window.AUDIO && window.AUDIO.play) window.AUDIO.play('ui_sel'); } catch (eS) {} };
    var _back = function () { try { if (window.AUDIO && window.AUDIO.play) window.AUDIO.play('ui_back'); } catch (eS) {} };
    if (act === 'prev' && TUT.card && TUT.page > 0) { _tap(); TUT.page--; renderTutModal(); }
    else if (act === 'next' && TUT.card && TUT.page < TUT.card.pages.length - 1) { _tap(); TUT.page++; renderTutModal(); }
    else if (act === 'page' && TUT.card) { var pi = parseInt(b.dataset.page, 10); if (!isNaN(pi) && pi >= 0 && pi < TUT.card.pages.length && pi !== TUT.page) { _tap(); TUT.page = pi; renderTutModal(); } }
    else if (act === 'close' || act === 'done') { _back(); closeTutModal(); }
  }, true);

  /* v6.7.18 HOLD: window capture runs before the game's input layer (window capture, stopImmediatePropagation) */
  window.addEventListener('keydown', function (e) {
    if (!TUT.card || !document.getElementById('cf-tut-modal')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowLeft' || k === 'Escape' || k === 'Esc') {
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      if (k === 'ArrowRight') { if (TUT.page < TUT.card.pages.length - 1) { TUT.page++; renderTutModal(); } }
      else if (k === 'ArrowLeft') { if (TUT.page > 0) { TUT.page--; renderTutModal(); } }
      else closeTutModal();
    }
  }, true);

  window.FFF_TUT = {
    open: function (id, opts) { return openTutCard(id, opts); },
    showPopup: function (id, opts) { return openTutCard(id, Object.assign({}, opts || {}, { popup: true })); },
    close: closeTutModal,
    isOpen: function () { return !!document.getElementById('cf-tut-modal'); },
    card: buildTutorialCard
  };

  /* =====================================================================
   * VIEWS: HEADER, TABS, SKILLS (09), TUTORIALS (10), OTHER TABS
   * ===================================================================== */
  function rowHtml(x) {
    var r = x.row;
    if (!x.ok) {
      var sil = (r.tab === 'people' || r.tab === 'enemies') ? silOf(x.id, r) : '';
      return '<button type="button" class="cx2-row locked" data-cx2-id="' + esc(x.id) + '"><i class="bar" style="background:#5a4a33"></i><span class="th' + (sil ? ' sil' : '') + '">' + (sil ? '<img alt="" src="' + esc(sil) + '">' : svg('lock')) + '</span><span class="t"><b>???</b><span class="hint">' + svg('lock', 'sm') + esc(r.hint ? 'Unlock: ' + r.hint : 'Keep exploring.') + '</span></span></button>';
    }
    var img = (r.tab === 'people' || r.tab === 'enemies') ? portrait(x.id, r) : '';
    var dot = x.isNew ? '<i class="cx2-dot cx2-dot-row" aria-label="New"></i>' : '';
    return '<button type="button" class="cx2-row" data-cx2-id="' + esc(x.id) + '">' + dot + '<i class="bar" style="background:' + stripeOf(r) + '"></i><span class="th">' + (img ? '<img alt="" src="' + esc(img) + '">' : svg(iconOf(x.id))) + '</span>' +
      '<span class="t"><b>' + esc(x.name) + '</b><small>' + esc(r.role || '') + '</small></span></button>';
  }

  function skillsHtml() {
    var all = rowsOf('skills', 'all').filter(function (x) { return x.ok; });
    var ids = orderedIds(all.map(function (x) { return x.id; }), 'cx2SkillOrder');
    ids = ids.filter(function (id) { return isUnreadId(id); }).concat(ids.filter(function (id) { return !isUnreadId(id); }));
    var core = [], street = [];
    ids.forEach(function (id) {
      var m = skillMeta(id);
      if (!m) return;
      if (m.group === 'core') core.push({ id: id, m: m });
      else street.push({ id: id, m: m });
    });
    var h = '<div class="cx2-intro">Every technique and street skill you learn is kept here, in the order you learned it. Each row shows what the skill does. Tap it to open its Tutorial card for how to use it.</div>';
    if (!core.length && !street.length) {
      h += '<div class="cx2-empty-box">No techniques or street skills learned yet. Train with Genji or back a Kitsune-Chūō crew in Chapter 2 to unlock them.</div>';
      h += '<div class="cx2-note">New skills you learn later are added to this list automatically.</div>';
      return h;
    }
    {
      var unreadSkills = core.concat(street).filter(function (it) { return isUnreadId(it.id); });
      core = core.filter(function (it) { return !isUnreadId(it.id); });
      street = street.filter(function (it) { return !isUnreadId(it.id); });
    }

    function renderGroup(title, sub, list) {
      if (!list.length) return '';
      var out = '<div class="cx2-sgrp"><div class="cx2-sgh"><b>' + esc(title) + '</b><hr><span>' + esc(sub) + '</span></div>';
      list.forEach(function (it) {
        var sdot = (SAVE.cx2New && SAVE.cx2New[it.id]) ? '<i class="cx2-dot cx2-dot-row" aria-label="New"></i>' : '';
        out += '<button type="button" class="cx2-srow" data-cx2-tut="' + esc(it.id) + '">' + sdot +
          '<img alt="' + esc(it.m.name) + '" src="' + esc(it.m.img) + '">' +
          '<div class="st"><div class="snm"><b>' + esc(it.m.name) + '</b><span class="ssrc">' + esc(it.m.src) + '</span></div>' +
          '<p>' + it.m.eff + '</p></div>' +
          '<span class="sgo">Tutorial<span>›</span></span></button>';
      });
      return out + '</div>';
    }
    if (unreadSkills.length) h += renderGroup('Unread', '', unreadSkills);
    h += renderGroup('Core Techniques', 'Genji\u2019s gym', core);
    h += renderGroup('Street Skills', 'Learned from the streets', street);
    h += '<div class="cx2-note">New skills you learn later are added to this list automatically.</div>';
    return h;
  }

  function unlockedTutorialIds() {
    var set = {}, list = [];
    function add(id) { if (!set[id]) { set[id] = 1; list.push(id); } }
    /* 1. Learned skills always have replayable tutorial cards */
    rowsOf('skills', 'all').forEach(function (x) { if (x.ok) add(x.id); });
    /* 2. Combo Fuel Bond Perk when Bond Lv >= 4 */
    try {
      if (typeof STORY !== 'undefined' && STORY && STORY.bondLv && STORY.bondLv(SAVE) >= 4) add('perk_combo_fuel');
    } catch (e) {}
    /* 3. All unlocked tutorial/guide rows (how_*, tip_*, bond, lore_*) */
    rowsOf('tutorials', 'all').forEach(function (x) { if (x.ok) add(x.id); });
    var ordered = orderedIds(list, 'cx2TutOrder');
    ordered = ordered.filter(function (id) { return isUnreadId(id); }).concat(ordered.filter(function (id) { return !isUnreadId(id); }));
    return ordered;
  }

  function tutorialsHtml() {
    var ids = unlockedTutorialIds();
    var h = '<div class="cx2-intro">Every tutorial card you have seen is saved here. Tap one to reopen it anytime.</div>';
    h += '<div class="cx2-legend">' +
      ['combat', 'stealth', 'street', 'bond', 'explore'].map(function (k) {
        var cm = CAT_META[k];
        return '<div><span class="cx2-ci ' + cm.cls + '">' + cm.svg + '</span>' + cm.label + '</div>';
      }).join('') + '</div>';
    h += '<div class="cx2-tlist"><div class="cx2-tlh"><b>Tutorials</b><span>In the order unlocked</span></div>';
    if (!ids.length) {
      h += '<div class="cx2-empty">No tutorial cards unlocked yet.</div>';
    } else {
      var tutUnreadHead = false, tutReadHead = false;
      ids.forEach(function (id) {
        if (isUnreadId(id) && !tutUnreadHead) { tutUnreadHead = true; h += '<p class="cx2-grp">Unread</p>'; }
        if (!isUnreadId(id) && tutUnreadHead && !tutReadHead) { tutReadHead = true; h += '<p class="cx2-grp">Read</p>'; }
        var card = buildTutorialCard(id);
        var cm = CAT_META[card.cat] || CAT_META.combat;
        var pgTxt = '1 / ' + card.pages.length;
        var tdot = (SAVE.cx2New && SAVE.cx2New[id]) ? '<i class="cx2-dot cx2-dot-row" aria-label="New"></i>' : '';
        h += '<button type="button" class="cx2-trow" data-cx2-tut="' + esc(id) + '">' + tdot +
          '<span class="cx2-ci ' + cm.cls + '">' + cm.svg + '</span>' +
          '<span class="tt"><b>' + esc(card.title) + '</b><small>' + esc(tutSubOf(id)) + '</small></span>' +
          '<span class="tpgc">' + pgTxt + '</span><span class="tarr">›</span></button>';
      });
    }
    h += '</div><div class="cx2-note">New tutorial cards are added here as you learn.</div>';
    return h;
  }

  function listHtml() {
    if (S.tab === 'skills') return skillsHtml();
    if (S.tab === 'tutorials') return tutorialsHtml();
    var all = rowsOf(S.tab, S.ch), shown = S.pill ? all.filter(function (x) { return pillOf(S.tab, x.group) === S.pill; }) : all;
    if (tabTracksUnread(S.tab)) {
      var unreadRows = shown.filter(function (x) { return x.isNew; });
      var restRows = shown.filter(function (x) { return !x.isNew; });
      shown = unreadRows.concat(restRows);
    }
    var have = {}; all.forEach(function (x) { var p = pillOf(S.tab, x.group); if (p) have[p] = 1; });
    var pills = (PILLS[S.tab] || []).filter(function (p) { return have[p[0]]; });
    var h = '';
    if (pills.length > 1) {
      h += '<div class="cx2-pills" role="group" aria-label="Filter"><button type="button" data-cx2-pill=""' + (!S.pill ? ' class="on"' : '') + '>All</button>' +
        pills.map(function (p) { var pNew = all.some(function (x) { return x.isNew && pillOf(S.tab, x.group) === p[0]; }); return '<button type="button" data-cx2-pill="' + esc(p[0]) + '"' + (S.pill === p[0] ? ' class="on"' : '') + '>' + esc(p[0]) + (pNew ? '<i class="cx2-dot cx2-dot-pill" aria-label="New"></i>' : '') + '</button>'; }).join('') + '</div>';
    }
    var g = '', gs = {};
    var showCh = CH_TABS[S.tab] && S.ch === 'all';
    shown.forEach(function (x) { var k = x.group + '|' + (showCh ? x.ch : ''); gs[k] = gs[k] || { n: 0, m: 0 }; gs[k].m++; if (x.ok) gs[k].n++; });
    var unreadHead = false, seenUnread = false;
    shown.forEach(function (x) {
      if (tabTracksUnread(S.tab) && x.isNew) {
        if (!unreadHead) { unreadHead = true; h += '<p class="cx2-grp">Unread</p>'; }
        seenUnread = true;
        h += rowHtml(x);
        return;
      }
      if (seenUnread && !x.isNew && g === '') { /* fall through to normal groups */ }
      var k = x.group + '|' + (showCh ? x.ch : '');
      if (k !== g) { g = k; h += '<p class="cx2-grp">' + esc(x.group) + (showCh ? ' <u>Ch ' + x.ch + '</u>' : '') + '<i>' + gs[k].n + ' / ' + gs[k].m + '</i></p>'; }
      h += rowHtml(x);
    });
    if (!shown.length) h += '<p class="cx2-empty">Nothing here yet.</p>';
    return h;
  }

  function statChip(l, v) { return v === '' || v == null ? '' : '<div class="st"><small>' + esc(l) + '</small><b>' + esc(v) + '</b></div>'; }
  function articleHtml(id) {
    var h = '', k, t;
    try {
      if (id === 'bond' && typeof n9BondArticle === 'function') return '<div class="cx2-art">' + n9BondArticle() + '</div>';
      if (/^how_/.test(id) && (t = howById(id))) return '<div class="cx2-art">' + String(t[1] || '') + '</div>';
      if (/^tip_/.test(id) && (k = helpKey(id.slice(4)))) return '<div class="cx2-art">' + String(HELP[k][1] || '') + '</div>';
    } catch (e) {}
    return h;
  }
  function detailHtml(id) {
    var r = ROW[id], x = { id: id, name: nameOf(id) }, img = (r.tab === 'people' || r.tab === 'enemies') ? portrait(id, r) : '', c = cdOf(id) || {}, h;
    h = '<div class="cx2-detail"><button type="button" class="cx2-back"><span aria-hidden="true">‹</span> Back</button>';
    h += img ? '<img class="cx2-hero" alt="' + esc(x.name) + '" src="' + esc(img) + '">' : '<div class="cx2-hero ic" style="color:' + stripeOf(r) + '">' + svg(iconOf(id)) + '</div>';
    h += '<h2>' + esc(x.name) + '</h2><p class="role">' + esc(r.role || '') + '</p>';
    h += '<div class="tags"><span>' + esc(r.group || '') + '</span><span>Chapter ' + (r.ch || 1) + '</span></div>';
    if (r.tab === 'enemies' && c.hp) h += '<div class="stats">' + statChip('HP', c.hp) + '</div>';
    h += '<p class="blurb">' + esc(r.blurb || '') + '</p>';
    h += articleHtml(id);
    if (r.tab === 'enemies') { try { if (c.deck && typeof cxCards === 'function') h += '<p class="cx2-cards"><b>Cards:</b> ' + esc(cxCards(id)) + '</p>'; } catch (e) {} }
    var T = null; if (r.tab === 'places' || r.tab === 'people' || r.tab === 'enemies') T = where(id);
    if (r.tab === 'places' || T) h += '<div class="cx2-where"><div><small>Where</small><b>' + esc(T ? T.label : nameOf(id)) + '</b></div><button type="button" data-cx2-map="' + esc(id) + '">' + svg('map', 'sm') + ' Show on map</button></div>' + (S.mapNote && S.mapNote.id === id ? '<p class="cx2-mapmsg" role="status">' + esc(S.mapNote.txt) + '</p>' : '');
    if (r.tab === 'places') {
      var here = [];
      try { var key = /^st_/.test(id) ? id.slice(3) : '', OUT = FFF_ROSTER.OUT || {};
        if (key && OUT[key]) OUT[key].forEach(function (p) { var q = resolve(p.who); if (q && q !== id && here.indexOf(q) < 0) here.push(q); });
        var HM = FFF_ROSTER.HOME || {}; Object.keys(HM).forEach(function (w) { var q = resolve(w); if (q && (r.rooms || []).indexOf(HM[w]) >= 0 && here.indexOf(q) < 0) here.push(q); }); } catch (e) {}
      var chips = here.filter(function (q) { return unlocked(q); }).slice(0, 8).map(function (q) { var im = portrait(q, ROW[q]); return '<button type="button" class="chip" data-cx2-go="' + esc(q) + '">' + (im ? '<img alt="" src="' + esc(im) + '">' : '') + '<span>' + esc(nameOf(q)) + '</span></button>'; });
      (r.people || []).forEach(function (n) { chips.push('<span class="chip plain"><span>' + esc(n) + '</span></span>'); });
      if (chips.length) h += '<p class="cx2-sub">People here</p><div class="cx2-chips">' + chips.join('') + '</div>';
    }
    if (r.hint) h += '<div class="cx2-hintbox">' + svg('tip', 'sm') + '<span>Unlock: ' + esc(r.hint) + '</span></div>';
    return h + '</div>';
  }


  /* Preview only: unread-to-top is a view order. It never rewrites Codex ids, SAVE order arrays, or deep-link keys. */
  var UNREAD_TABS = { people: 1, enemies: 1, places: 1, items: 1, skills: 1, tutorials: 1 };
  function tabTracksUnread(tab) { return !!UNREAD_TABS[tab]; }
  function isUnreadId(id) { return !!(SAVE.cx2New && SAVE.cx2New[id]); }
  function unreadControlsHtml() {
    if (!tabTracksUnread(S.tab) || S.sel) return '';
    var on = !!S.unreadTop;
    return '<div class="cx2-unreadbar">' +
      '<button type="button" class="cx2-unreadchip' + (on ? ' on' : '') + '" data-cx2-unread="sort" aria-pressed="' + (on ? 'true' : 'false') + '">Unread first</button>' +
      '<button type="button" class="cx2-markread" data-cx2-unread="mark">Mark read</button>' +
      '</div>';
  }
  function markCurrentTabRead() {
    SAVE.cx2New = SAVE.cx2New || {};
    var ids = [];
    if (S.tab === 'tutorials') ids = unlockedTutorialIds();
    else rowsOf(S.tab, 'all').forEach(function (x) { if (x.ok) ids.push(x.id); });
    ids.forEach(function (id) { if (SAVE.cx2New[id]) delete SAVE.cx2New[id]; });
    try { save(); } catch (e) {}
  }

  function topHtml() {
    var cur = chNow(), chs = cur >= 2 ? [['2', 'Ch 2'], ['1', 'Ch 1'], ['all', 'All']] : [['1', 'Ch 1'], ['all', 'All']];
    var emb = '<svg class="cx2-emb" viewBox="0 0 44 44" fill="none" stroke="#c9b794" stroke-width="1.2" aria-hidden="true"><path d="M22 3l5 8 9-2-2 9 8 5-8 5 2 9-9-2-5 8-5-8-9 2 2-9-8-5 8-5-2-9 9 2z"/><circle cx="22" cy="22" r="6"/><path d="M22 18v8M18 22h8"/></svg>';
    var h = '<div class="cx2-top">' +
      '<div class="cx2-folio-hd">' + emb + '<h1>CODEX</h1><div class="cx2-fsub">THE BLADE AND THE FLAME</div><div class="cx2-fil"><hr><i></i><hr></div></div>' +
      '<div class="cx2-tabs" role="tablist">' + TABS.map(function (t) {
        var tNew = rowsOf(t[0], 'all').some(function (x) { return x.isNew; });
        return '<button type="button" role="tab" data-cx2-tab="' + t[0] + '"' + (S.tab === t[0] ? ' class="on" aria-selected="true"' : ' aria-selected="false"') + '><span>' + t[1] + '</span>' + (tNew ? '<i class="cx2-dot cx2-dot-tab" aria-label="New"></i>' : '') + '</button>';
      }).join('') + '</div>';
    if (CH_TABS[S.tab]) {
      h += '<div class="cx2-chs" role="group" aria-label="Chapter">' + chs.map(function (c) {
        var cNew = c[0] !== 'all' && rowsOf(S.tab, c[0]).some(function (x) { return x.isNew; });
        return '<button type="button" data-cx2-ch="' + c[0] + '"' + (S.ch === c[0] ? ' class="on"' : '') + '>' + c[1] + (cNew ? '<i class="cx2-dot cx2-dot-pill" aria-label="New"></i>' : '') + '</button>';
      }).join('') + '</div>';
    }
    return h + '</div>';
  }

  function html() {
    try { cxBackfill(); } catch (e) {}
    S.tab = normTab(S.tab);
    var cur = chNow(); if (!S.ch || (S.ch === '2' && cur < 2)) S.ch = String(cur);
    var body = S.sel && ROW[S.sel] && unlocked(S.sel) ? detailHtml(S.sel) : (S.sel = '', listHtml());
    return '<div class="cx2">' + topHtml() + '<div class="cx2-body">' + body + '</div></div>';
  }

  function render(keepScroll) {
    var pane = document.querySelector('#wpause .ppane'), y = pane ? pane.scrollTop : 0;
    pause('codex');
    ['#wpause', '#wpause .pbox'].forEach(function (q) { var a = document.querySelector(q); if (a) { a.scrollLeft = 0; a.scrollTop = 0; } });
    var p2 = document.querySelector('#wpause .ppane');
    if (p2) p2.scrollTop = keepScroll ? y : (S.sel ? 0 : (S.scroll[S.tab + S.ch + S.pill] || 0));
  }

  /* ---------- delegated clicks ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var b;
    var _cxTap = function () { try { if (window.AUDIO && window.AUDIO.play) window.AUDIO.play('ui_sel'); } catch (eS) {} };
    var _cxBack = function () { try { if (window.AUDIO && window.AUDIO.play) window.AUDIO.play('ui_back'); } catch (eS) {} };
    if ((b = t.closest('#wpause [data-cx2-back-map]'))) { e.preventDefault(); e.stopPropagation(); _cxBack(); W.cx2Back = 0; render(true); return; }
    var root = t.closest('#wpause .cx2'); if (!root) return;
    if ((b = t.closest('[data-cx2-unread]'))) {
      e.stopPropagation(); e.preventDefault(); _cxTap();
      if (b.dataset.cx2Unread === 'sort') S.unreadTop = !S.unreadTop;
      else if (b.dataset.cx2Unread === 'mark') markCurrentTabRead();
      render(false);
      return;
    }
    if ((b = t.closest('[data-cx2-tab]'))) { e.stopPropagation(); _cxTap(); S.tab = normTab(b.dataset.cx2Tab); S.pill = ''; S.sel = ''; render(false); return; }
    if ((b = t.closest('[data-cx2-ch]'))) { e.stopPropagation(); _cxTap(); S.ch = b.dataset.cx2Ch; S.pill = ''; S.sel = ''; render(false); return; }
    if ((b = t.closest('[data-cx2-pill]'))) { e.stopPropagation(); _cxTap(); S.pill = b.dataset.cx2Pill || ''; render(false); return; }
    if ((b = t.closest('.cx2-back'))) { e.stopPropagation(); _cxBack(); S.sel = ''; render(false); return; }
    if ((b = t.closest('[data-cx2-map]'))) { e.stopPropagation(); _cxTap(); showOnMap(b.dataset.cx2Map); return; }
    if ((b = t.closest('[data-cx2-go]'))) { e.stopPropagation(); _cxTap(); open2(b.dataset.cx2Go); return; }
    if ((b = t.closest('[data-cx2-tut]'))) {
      e.stopPropagation(); _cxTap(); var tid = b.dataset.cx2Tut, tr = resolve(tid) || tid;
      if (SAVE.cx2New && (SAVE.cx2New[tid] || SAVE.cx2New[tr])) { delete SAVE.cx2New[tid]; delete SAVE.cx2New[tr]; try { save(); } catch (eSv) {} render(true); }
      openTutCard(tid);
      return;
    }
    if ((b = t.closest('[data-cx2-id]'))) {
      e.stopPropagation(); _cxTap(); var id = b.dataset.cx2Id;
      if (!unlocked(id)) { try { toast('Unlock: ' + (ROW[id].hint || 'keep exploring')); } catch (e2) {} return; }
      var pane = document.querySelector('#wpause .ppane'); S.scroll[S.tab + S.ch + S.pill] = pane ? pane.scrollTop : 0;
      if (SAVE.cx2New && SAVE.cx2New[id]) { delete SAVE.cx2New[id]; try { save(); } catch (eSv) {} }
      S.sel = id; render(false);
    }
  }, true);

  function open2(id) {
    var r = ROW[id]; if (!r) return;
    if (r.tab === 'skills' || r.tab === 'tutorials') { if (SAVE.cx2New && SAVE.cx2New[id]) { delete SAVE.cx2New[id]; try { save(); } catch (eSv) {} } S.tab = r.tab; S.sel = ''; render(false); openTutCard(id); return; }
    S.tab = r.tab; S.ch = String(Math.min(r.ch || 1, chNow())); S.pill = ''; S.sel = id;
    if (SAVE.cx2New) delete SAVE.cx2New[id];
    render(false);
  }

  /* ---------- public API ---------- */
  var CX2 = window.CX2 = {
    v: 2,
    html: html,
    open: function (tab, ch) {
      S.tab = tab ? normTab(tab) : S.tab;
      if (ch !== undefined && ch !== null) S.ch = String(ch);
      S.pill = ''; S.sel = '';
      render(false);
      return 1;
    },
    openRow: open2,
    openTutorial: function (id, opts) { return openTutCard(id, opts); },
    rows: function (tab, ch) {
      return rowsOf(tab, String(ch == null ? 'all' : ch)).map(function (x) {
        return { id: x.id, ok: x.ok, name: x.name, group: x.group, ch: x.ch, isNew: x.isNew };
      });
    },
    unlockAll: function () { var s = sv(); IDS.forEach(function (k) { s[k] = 1; }); try { save(); } catch (e) {} return IDS.length; },
    where: where, showOnMap: showOnMap, resolve: resolve, state: S, lastMap: lastMap
  };
  window.cxSeen = cxSeen; window.cxBackfill = cxBackfill;
  try { if (typeof ngKeep === 'function') ngKeep(['cx2', 'cx2New', 'cx2SkillOrder', 'cx2TutOrder']); } catch (e) {} /* v6.7.18: keep Folio Codex + order across NG+ */

  /* ---------- route old Codex entry points safely ---------- */
  codexPane = function () { return html(); };
  var cxName0 = cxName;
  cxName = function (id) { var k = resolve(id); return k ? nameOf(k) : (cxName0 ? cxName0(id) : human(id)); };

  /* ---------- story pop-up handover (NO double pop-ups!) ---------- */
  /* 1. Genji lessons (c2TechShow) -> paginated Folio tutorial card */
  if (typeof c2TechShow === 'function') {
    c2TechShow = function (which, done) {
      var tid = 'tech_' + which;
      try { var prev = document.getElementById('techcard'); if (prev) prev.remove(); var pf = document.getElementById('techflash'); if (pf) pf.remove(); } catch (e) {}
      cxSeen(tid, true);
      try { if (typeof cxAdd === 'function') cxAdd(tid, 1); } catch (eA) {}
      /* v6.7.18 HOLD: Tutorial Pop-Ups OFF -> save to Codex > Tutorials, no Folio card, still call done() (matches helpTip) */
      if (typeof tipsOn === 'function' && !tipsOn()) {
        try { if (typeof done === 'function') done(); } catch (eD) {}
        return;
      }
      openTutCard(tid, { popup: true, done: done });
    };
  }

  /* 2. Gang Street Skills (opnGrant) -> record order & save to Codex */
  if (typeof opnGrant === 'function') {
    var _opnGrant0 = opnGrant;
    opnGrant = function (k, force) {
      var ok = _opnGrant0.apply(this, arguments);
      if (ok) {
        try {
          var tid = 'gsk_' + k;
          cxSeen(tid, true);
          pushOrder('cx2SkillOrder', tid);
          pushOrder('cx2TutOrder', tid);
        } catch (e) {}
      }
      return ok;
    };
  }

  /* 3. helpTip handover: modal tips -> paginated Folio card (zero double pop-ups); non-modal -> save to Tutorials + Folio skin */
  if (typeof helpTip === 'function') {
    var _helpTipOrig = helpTip;
    helpTip = function (id, o) {
      o = o || {};
      var tid = resolve('tip_' + id) || ('tip_' + id);
      if (ROW[tid]) cxSeen(tid, true);
      if (o.modal) {
        if (!o.force && typeof tipSeen === 'function' && tipSeen(id)) {
          if (typeof o.done === 'function') o.done();
          return false;
        }
        try { if (typeof tipMark === 'function') tipMark(id); } catch (e) {}
        if (typeof tipsOn === 'function' && !tipsOn() && !o.force) {
          if (typeof o.done === 'function') o.done();
          return false;
        }
        /* Hand over directly to the paginated Folio Tutorial Card — never open #whelp or #wdlg.help */
        return openTutCard(tid, { popup: true, title: o.t, body: o.h, btn: o.btn || 'GOT IT', done: o.done });
      }
      return _helpTipOrig.apply(this, arguments);
    };
  }

  /* ---------- discovery hooks (kept intact) ---------- */
  var _talkSeen = function (id) { if (!id) return; cxSeen(id); };
  if (typeof cxAdd === 'function') { var cxAdd0 = cxAdd; cxAdd = function (id, lv) { var n = false; try { n = cxAdd0(id, lv); } catch (e) {} try { cxSeen(id); } catch (e) {} return n; }; } /* v6.7.18: immediate mid-session cxAdd -> cxSeen mirror */
  var scene0 = scene;
  scene = function (id, pre) { try { _talkSeen(id); (Array.isArray(pre) ? pre : []).forEach(function (l) { if (Array.isArray(l) && l[0] === '@tip') cxSeen('tip_' + l[1]); else if (Array.isArray(l)) _talkSeen(l[0]); }); } catch (e) {} return scene0.apply(this, arguments); };
  var dialog0 = dialog;
  dialog = function (html, btns, fig) { try { _talkSeen(typeof fig === 'string' ? fig : (fig && fig.id)); } catch (e) {} return dialog0.apply(this, arguments); };
  var intGo0 = intGo;
  intGo = function (id) { var r = intGo0.apply(this, arguments); try { cxSeen(id); } catch (e) {} return r; };
  var c2Go0 = c2Go;
  c2Go = function (k) { var r = c2Go0.apply(this, arguments); try { cxSeen(C2R[k] || k); } catch (e) {} return r; };
  if (typeof c2Begin === 'function') { var c2Begin0 = c2Begin; c2Begin = function () { var r = c2Begin0.apply(this, arguments); try { cxBackfill(); } catch (e) {} return r; }; }

  /* ---------- Collector's Folio CSS (Warm Parchment #E6D3AD + Charcoal-Slate + Antique Bronze #8C7350) ---------- */
  var oldCss = document.getElementById('cx2css'); if (oldCss) oldCss.remove();
  var css = document.createElement('style'); css.id = 'cx2css';
  css.textContent = [
    /* Outer pause box & header when Codex is open: no collision, pure charcoal-slate + bronze */
    '#wpause.ph-legacy:has(.cx2) .pbox,#wpause.ph-legacy .pbox:has(.cx2){background:linear-gradient(180deg,#181614,#0e0d0b)!important;border:1px solid #8C7350!important;box-shadow:0 10px 30px rgba(0,0,0,.8)!important;border-radius:0!important;padding:0!important}',
    '#wpause.ph-legacy:has(.cx2) .ph{position:sticky!important;top:0!important;z-index:8!important;flex:none!important;background:linear-gradient(180deg,#1d1a16,#151311)!important;border-bottom:1px solid rgba(140,115,80,.45)!important;padding:8px 12px!important;min-height:48px!important;display:flex!important;align-items:center!important;gap:10px!important}',
    '#wpause.ph-legacy:has(.cx2) .ph b{display:none!important}',
    '#wpause.ph-legacy:has(.cx2) .ph .ph-back{background:linear-gradient(180deg,#25211c,#161411)!important;border:1px solid #8C7350!important;border-radius:0!important;color:#E6D3AD!important;min-height:44px!important;height:44px!important;padding:0 14px!important;font:600 13.5px Archivo,system-ui,sans-serif!important}',
    '#wpause:has(.cx2) .ph .ph-back,#wpause:has(.cx2) .ph-back,#wpause .cx2 .cx2-back,#wpause .cx2-mapnote button{border:1px solid #8C7350!important;box-shadow:none!important;outline-color:#8C7350}',
    /* Focus: taps/clicks never draw the yellow kfocus outline; keyboard/pad get a subtle parchment ring */
    '#wpause:has(.cx2) button:focus,#cf-tut-modal button:focus{outline:none!important}',
    'body.in-mouse #wpause:has(.cx2) .kfocus,body.in-mouse #cf-tut-modal .kfocus,#wpause:has(.cx2) button.kfocus:not(:focus-visible),#cf-tut-modal button.kfocus:not(:focus-visible){outline:none!important;animation:none!important}',
    'body:not(.in-mouse) #wpause:has(.cx2) button:focus-visible,body:not(.in-mouse) #cf-tut-modal button:focus-visible,body.in-kb #wpause:has(.cx2) .kfocus,body.in-pad #wpause:has(.cx2) .kfocus,body.in-kb #cf-tut-modal .kfocus,body.in-pad #cf-tut-modal .kfocus{outline:2px solid rgba(230,211,173,.8)!important;outline-offset:2px!important;animation:none!important}',
    '#wpause.ph-legacy:has(.cx2) .ppane{padding:0 12px 18px!important;overflow-x:hidden!important}',

    /* Codex core */
    '#wpause .cx2{font:500 13px/1.35 Archivo,system-ui,sans-serif;color:#dcd6ca;padding:0 0 14px;box-sizing:border-box;max-width:100%}',
    '#wpause .cx2 *{box-sizing:border-box}',
    '#wpause .cx2 button{font:inherit;color:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent;text-align:left;outline:none}',
    '#wpause .cx2-top{position:sticky;top:0;z-index:3;background:linear-gradient(180deg,#161412 88%,rgba(22,20,18,.95))!important;padding:8px 0 8px;margin:0 0 8px;border-bottom:1px solid rgba(140,115,80,.45)!important}',

    /* Centered Folio Codex Header (Mockups 09 & 10) */
    '#wpause .cx2-folio-hd{text-align:center;padding:0 8px 2px}',
    '#wpause .cx2-emb{width:28px;height:28px;margin:0 auto 2px;display:block}',
    '#wpause .cx2-folio-hd h1{margin:0;font:700 22px/1 Cinzel,Georgia,serif;letter-spacing:5px;color:#E6D3AD;text-transform:uppercase}',
    '#wpause .cx2-fsub{font:600 11px Cinzel,Georgia,serif;letter-spacing:2.4px;color:#9d927f;margin-top:3px}',
    '#wpause .cx2-fil{display:flex;align-items:center;gap:8px;margin:5px 36px 0}',
    '#wpause .cx2-fil hr{flex:1;border:0;height:1px;background:linear-gradient(90deg,transparent,#8C7350,transparent)}',
    '#wpause .cx2-fil i{display:inline-block;width:5px;height:5px;background:#8C7350;transform:rotate(45deg)}',

    /* 3x2 Tab Grid — Warm Parchment #E6D3AD active, NO red badges */
    '#wpause .cx2-tabs{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:6px!important;margin:8px 0 0!important;padding:0!important;background:transparent!important;border:0!important}',
    '#wpause .cx2-tabs button{min-height:44px!important;height:44px!important;padding:0 4px!important;display:flex!important;align-items:center!important;justify-content:center!important;font:600 11px Cinzel,Georgia,serif!important;letter-spacing:1.1px!important;text-transform:uppercase!important;color:#b8ae9e!important;background:linear-gradient(180deg,#23201c,#151311)!important;border:1px solid rgba(140,115,80,.42)!important;border-radius:0!important;text-align:center!important}',
    '#wpause .cx2-tabs button.on,#wpause .cx2-tabs button[aria-selected="true"]{background:#E6D3AD!important;background-image:none!important;color:#181512!important;border:1px solid #8C7350!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.55)!important}',
    '#wpause .cx2-tabs button.on span{color:#181512!important;font-weight:700!important}',

    /* Chapter filter (Enemies / Places / Items only) & sub-filter pills */
    '#wpause .cx2-chs{display:flex;gap:4px;margin:7px 0 0;padding:3px;background:#110f0d!important;border:1px solid #8C7350!important;border-radius:0!important}',
    '#wpause .cx2-chs button{flex:1;min-height:44px;display:flex;align-items:center;justify-content:center;font:600 11.5px Cinzel,Georgia,serif;letter-spacing:1px;color:#b8ae9e!important;background:#151311!important;border:1px solid transparent!important;border-radius:0!important;text-transform:uppercase}',
    '#wpause .cx2-chs button.on{background:#E6D3AD!important;color:#181512!important;border-color:#8C7350!important;font-weight:700!important}',
    '#wpause .cx2-unreadbar{display:flex;gap:8px;align-items:center;margin:8px 0 2px;padding:0 2px}',
    '#wpause .cx2-unreadchip,#wpause .cx2-markread{min-height:40px;padding:0 12px;font:700 11px Cinzel,Georgia,serif!important;letter-spacing:1px;border:1px solid #8C7350!important;background:#151311!important;background-image:none!important;color:#E6D3AD!important;border-radius:0!important}',
    '#wpause .cx2-unreadchip.on{background:#E6D3AD!important;background-image:none!important;color:#181512!important;border-color:#8C7350!important}',
    '#wpause .cx2-pills{display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 8px}',
    '#wpause .cx2-pills button{min-height:44px;min-width:44px;padding:0 12px;font:600 11.5px Archivo,system-ui,sans-serif;color:#d6cbb9!important;background:#1d1a16!important;border:1px solid rgba(140,115,80,.45)!important;border-radius:0!important}',
    '#wpause .cx2-pills button.on{background:#E6D3AD!important;color:#181512!important;border-color:#8C7350!important;font-weight:700!important}',

    /* Intro callout & footer note */
    '#wpause .cx2-intro{margin:4px 0 10px;padding:8px 11px;border-left:2px solid #8C7350;font:500 12px/1.35 Archivo,system-ui,sans-serif;color:#c7bdb0;background:linear-gradient(90deg,rgba(230,211,173,.07),transparent)}',
    '#wpause .cx2-note{margin:10px 0 2px;text-align:center;font:italic 500 11.5px Archivo,system-ui,sans-serif;color:#8e8474}',
    '#wpause .cx2-empty-box{margin:8px 0;padding:14px 12px;border:1px solid rgba(140,115,80,.45);background:linear-gradient(180deg,#1d1a16,#141210);color:#c7bdb0;text-align:center;font:500 12.5px/1.4 Archivo,system-ui,sans-serif}',

    /* Skills Tab (Mockup 09) */
    '#wpause .cx2-sgrp{margin:8px 0 0}',
    '#wpause .cx2-sgh{display:flex;align-items:center;gap:8px;padding:0 2px 6px}',
    '#wpause .cx2-sgh b{font:700 11.5px Cinzel,Georgia,serif;letter-spacing:2px;color:#E6D3AD;text-transform:uppercase;white-space:nowrap}',
    '#wpause .cx2-sgh hr{flex:1;border:0;height:1px;background:linear-gradient(90deg,#8C7350,transparent)}',
    '#wpause .cx2-sgh span{font:500 11px Archivo,system-ui,sans-serif;color:#9d927f;white-space:nowrap}',
    '#wpause .cx2-srow{width:100%;display:flex;gap:10px;align-items:center;padding:8px 9px;margin:0 0 6px;background:linear-gradient(180deg,#1d1a16,#141210)!important;border:1px solid rgba(140,115,80,.5)!important;box-shadow:inset 0 0 0 2px #0f0d0b,inset 0 0 0 3px rgba(230,211,173,.07);border-radius:0!important}',
    '#wpause .cx2-srow img{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:50% 8%;border:1px solid #8C7350;flex:none;box-shadow:0 0 0 2px #0a0908}',
    '#wpause .cx2-srow .st{flex:1;min-width:0}',
    '#wpause .cx2-srow .snm{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
    '#wpause .cx2-srow .snm b{font:700 14px Archivo,system-ui,sans-serif;color:#f4efe6}',
    '#wpause .cx2-srow .ssrc{font:600 11px Cinzel,Georgia,serif;letter-spacing:1px;color:#E6D3AD;border:1px solid rgba(140,115,80,.6);padding:1px 5px;background:#141210}',
    '#wpause .cx2-srow p{margin:3px 0 0;font:500 11.5px/1.3 Archivo,system-ui,sans-serif;color:#c7bdb0}',
    '#wpause .cx2-srow p em{font-style:normal;color:#f4efe6;font-weight:700}',
    '#wpause .cx2-srow .sgo{flex:none;display:flex;align-items:center;gap:3px;height:30px;padding:0 9px;border:1px solid #8C7350;border-radius:15px;background:#141210;font:600 11px Cinzel,Georgia,serif;letter-spacing:.7px;color:#E6D3AD;text-transform:uppercase}',
    '#wpause .cx2-srow .sgo span{font:500 13px Archivo,system-ui,sans-serif;color:#E6D3AD}',

    /* Tutorials Tab (Mockup 10) */
    '#wpause .cx2-legend{display:flex;gap:4px;justify-content:space-between;flex-wrap:nowrap;margin:6px 0 8px}',
    '#wpause .cx2-legend div{display:flex;align-items:center;gap:3px;font:600 11px Archivo,system-ui,sans-serif;letter-spacing:.1px;color:#b8ae9e;text-transform:uppercase;white-space:nowrap}',
    '#wpause .cx2-legend .cx2-ci{width:15px;height:15px}',
    '#wpause .cx2-legend .cx2-ci svg{width:9px;height:9px}',
    '#wpause .cx2-ci,.cf-tdot{flex:none;width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;border:1px solid;box-shadow:inset 0 0 0 2px #0b0a09,0 1px 3px rgba(0,0,0,.6)}',
    '#wpause .cx2-ci svg{width:15px;height:15px}',
    '.c-combat{border-color:#7f9cc4;background:radial-gradient(circle at 40% 35%,#3a5278,#1a2436);color:#cfe0f5}',
    '.c-stealth{border-color:#b9a36a;background:radial-gradient(circle at 40% 35%,#6a5a2e,#2a2414);color:#f1e2b0}',
    '.c-street{border-color:#b8706c;background:radial-gradient(circle at 40% 35%,#6e2f2c,#2c1413);color:#f3cfcb}',
    '.c-explore{border-color:#7fae95;background:radial-gradient(circle at 40% 35%,#2f5a45,#13261c);color:#cfeadb}',
    '.c-bond{border-color:#a9a6c9;background:radial-gradient(circle at 40% 35%,#46446e,#1c1b2e);color:#dcd9f3}',
    '#wpause .cx2-tlist{margin:6px 0 0;border:1px solid #8C7350;background:linear-gradient(180deg,#1c1915,#13110f);box-shadow:inset 0 0 0 1px #0a0908,inset 0 0 0 4px #171512,inset 0 0 0 5px rgba(230,211,173,.12)}',
    '#wpause .cx2-tlh{display:flex;justify-content:space-between;align-items:center;padding:9px 12px 6px;border-bottom:1px solid rgba(140,115,80,.3)}',
    '#wpause .cx2-tlh b{font:700 11.5px Cinzel,Georgia,serif;letter-spacing:2px;color:#E6D3AD;text-transform:uppercase}',
    '#wpause .cx2-tlh span{font:500 11px Archivo,system-ui,sans-serif;color:#9d927f}',
    '#wpause .cx2-trow{width:100%;display:flex;align-items:center;gap:10px;padding:7px 11px;min-height:50px;background:transparent!important;border-bottom:1px solid rgba(140,115,80,.22)!important;border-radius:0!important}',
    '#wpause .cx2-trow:last-child{border-bottom:0!important}',
    '#wpause .cx2-trow .tt{flex:1;min-width:0}',
    '#wpause .cx2-trow b{display:block;font:600 14px Archivo,system-ui,sans-serif;color:#f4efe6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#wpause .cx2-trow small{display:block;font:500 11px Archivo,system-ui,sans-serif;color:#9d927f}',
    '#wpause .cx2-trow .tpgc{flex:none;font:600 11px Cinzel,Georgia,serif;letter-spacing:.8px;color:#E6D3AD;border:1px solid rgba(140,115,80,.55);padding:2px 6px;background:#110f0d}',
    '#wpause .cx2-trow .tarr{flex:none;color:#E6D3AD;font:500 18px Archivo,system-ui,sans-serif}',

    /* Standard rows & detail view (People / Enemies / Places / Items) */
    '#wpause .cx2-grp{display:flex;justify-content:space-between;align-items:center;margin:10px 2px 5px;font:700 11px Cinzel,Georgia,serif;letter-spacing:1.6px;text-transform:uppercase;color:#E6D3AD}',
    '#wpause .cx2-grp u{text-decoration:none;color:#b8ae9e;margin-left:6px;font-weight:600}',
    '#wpause .cx2-grp i{font-style:normal;color:#9d927f;font:500 11px Archivo,system-ui,sans-serif}',
    '#wpause .cx2-row{width:100%;display:flex;align-items:center;gap:10px;padding:7px 10px 7px 0;margin:0 0 6px;min-height:58px;background:linear-gradient(180deg,#1d1a16,#141210)!important;border:1px solid rgba(140,115,80,.48)!important;border-radius:0!important;color:#f0e8da!important}',
    '#wpause .cx2-row.locked{opacity:.72}',
    '#wpause .cx2-row .bar{flex:none;width:4px;align-self:stretch}',
    '#wpause .cx2-row .th{flex:none;width:44px;height:44px;border-radius:50%;overflow:hidden;background:#110f0d;border:1px solid rgba(140,115,80,.55);display:flex;align-items:center;justify-content:center;color:#E6D3AD}',
    '#wpause .cx2-row .th img{width:100%;height:100%;object-fit:cover;object-position:50% 10%}',
    '#wpause .cx2-row .th.sil{background:#110f0d!important;border-color:rgba(140,115,80,.35)}',
    '#wpause .cx2-row .th.sil img{object-fit:contain;filter:brightness(0);opacity:.78}',
    '#wpause .cx2-row .t{flex:1;min-width:0}',
    '#wpause .cx2-row .t b{display:block;font:700 14px/1.2 Archivo,system-ui,sans-serif;color:#f4efe6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#wpause .cx2-row .t small,#wpause .cx2-row .t .hint{display:flex;align-items:center;gap:4px;font:500 11.5px/1.25 Archivo,system-ui,sans-serif;color:#a89e8e;margin-top:2px}',
    '#wpause .cx2-ic{width:22px;height:22px}#wpause .cx2-ic.sm{width:14px;height:14px}',
    '#wpause .cx2-empty{padding:18px 8px;text-align:center;color:#9d927f;font:500 13px Archivo,system-ui,sans-serif}',
    '#wpause .cx2-detail{padding:12px;background:linear-gradient(180deg,#1d1a16,#141210)!important;border:1px solid #8C7350!important;border-radius:0!important}',
    '#wpause .cx2-back{min-height:44px;min-width:44px;padding:0 14px;margin:0 0 10px;background:#221e19!important;border:1px solid #8C7350!important;color:#E6D3AD!important;font:600 13px Archivo,system-ui,sans-serif}',
    '#wpause .cx2-hero{display:block;width:112px;height:112px;margin:0 auto 8px;border-radius:50%;object-fit:cover;object-position:50% 10%;border:2px solid #8C7350;background:#110f0d}',
    '#wpause .cx2-hero.ic{display:flex;align-items:center;justify-content:center}#wpause .cx2-hero.ic svg{width:46px;height:46px}',
    '#wpause .cx2-detail h2{margin:4px 0 2px;text-align:center;font:700 20px Cinzel,Georgia,serif;color:#E6D3AD}',
    '#wpause .cx2-detail .role{margin:0 0 8px;text-align:center;color:#b8ae9e;font:500 12.5px Archivo,system-ui,sans-serif}',
    '#wpause .cx2-detail .tags{display:flex;justify-content:center;gap:6px;margin:0 0 10px}',
    '#wpause .cx2-detail .tags span{padding:2px 8px;border:1px solid rgba(140,115,80,.55);background:#12100e;color:#E6D3AD;font:600 11px Cinzel,Georgia,serif;letter-spacing:1px;text-transform:uppercase}',
    '#wpause .cx2-detail .stats{display:flex;justify-content:center;gap:8px;margin:0 0 10px}',
    '#wpause .cx2-detail .st{padding:5px 12px;border:1px solid rgba(140,115,80,.5);background:#12100e;text-align:center}',
    '#wpause .cx2-detail .st small{display:block;font:600 11px Cinzel,Georgia,serif;color:#9d927f;letter-spacing:1px}',
    '#wpause .cx2-detail .st b{font:700 15px Archivo,system-ui,sans-serif;color:#E6D3AD}',
    '#wpause .cx2-detail .blurb,#wpause .cx2-art{font:500 13px/1.45 Archivo,system-ui,sans-serif;color:#e0d8ca;margin:6px 0}',
    '#wpause .cx2-cards{font:500 12.5px/1.4 Archivo,system-ui,sans-serif;color:#c7bdb0;margin:8px 0}',
    '#wpause .cx2-where{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0;padding:8px 10px;border:1px solid rgba(140,115,80,.45);background:#13110f}',
    '#wpause .cx2-where small{display:block;font:600 11px Cinzel,Georgia,serif;color:#9d927f;letter-spacing:1px;text-transform:uppercase}',
    '#wpause .cx2-where b{font:700 13px Archivo,system-ui,sans-serif;color:#f4efe6}',
    '#wpause .cx2-mapmsg{margin:-4px 0 10px;padding:8px 10px;border:1px solid #8C7350;border-left:3px solid #E6D3AD;background:#13110f;color:#E6D3AD;font:600 12.5px/1.35 Archivo,system-ui,sans-serif}',
    '#wpause .cx2-where button{display:inline-flex;align-items:center;gap:5px;min-height:44px;min-width:44px;padding:0 12px;background:#E6D3AD!important;color:#181512!important;border:1px solid #8C7350!important;font:700 11.5px Cinzel,Georgia,serif;letter-spacing:.8px}',
    '#wpause .cx2-sub{margin:10px 2px 6px;font:700 11px Cinzel,Georgia,serif;letter-spacing:1.4px;text-transform:uppercase;color:#E6D3AD}',
    '#wpause .cx2-chips{display:flex;flex-wrap:wrap;gap:6px}',
    '#wpause .cx2-chips .chip{display:flex;align-items:center;gap:6px;min-height:38px;padding:0 10px 0 4px;border:1px solid rgba(140,115,80,.45);background:#1a1713;color:#f0e8da;font:600 12px Archivo,system-ui,sans-serif}',
    '#wpause .cx2-chips .chip.plain{padding:0 10px}#wpause .cx2-chips .chip img{width:30px;height:30px;border-radius:50%;object-fit:cover;object-position:50% 10%}',
    '#wpause .cx2-hintbox{display:flex;gap:8px;align-items:flex-start;margin:10px 0 0;padding:8px 10px;background:rgba(230,211,173,.07);border:1px dashed rgba(140,115,80,.55);font:500 12px/1.35 Archivo,system-ui,sans-serif;color:#E6D3AD}',
    '#wpause .cx2-mapnote{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;padding:6px 8px 6px 12px;background:#1d1a16;border:1px solid #8C7350;color:#f4efe6;font:600 13px Archivo,system-ui,sans-serif}',
    '#wpause .cx2-mapnote button{min-height:38px;padding:0 12px;background:#E6D3AD;color:#181512;border:1px solid #8C7350;font:700 12px Cinzel,Georgia,serif}',
    '#wpause .c2pin.cx2ping,#wpause .mk.cx2ping{outline:3px solid #E6D3AD;outline-offset:3px;border-radius:50%;animation:cx2p 1s ease-in-out infinite;z-index:9}',
    '@keyframes cx2p{50%{outline-color:#fff;outline-offset:8px}}',

    /* Non-modal #whelp banner reskinned to Collector's Folio charcoal-slate + bronze + Warm Parchment */
    '#whelp{background:linear-gradient(180deg,#1d1a16,#13110f)!important;border:1px solid #8C7350!important;border-radius:0!important;color:#f0e8da!important;box-shadow:0 8px 24px rgba(0,0,0,.75)!important}',
    '#whelp .hxb p{color:#f0e8da!important}',
    '#whelp b,#whelp strong{color:#E6D3AD!important}',

    /* Paginated Tutorial Card Modal (#cf-tut-modal, Mockups 11 & 12) */
    '#cf-tut-modal{position:fixed;inset:0;z-index:320;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;font-family:Archivo,system-ui,sans-serif}',
    '#cf-tut-modal *{box-sizing:border-box}',
    '#cf-tut-modal .cf-tveil{position:absolute;inset:0;background:rgba(5,4,6,.82)}',
    '#cf-tut-modal .cf-tcard{position:relative;z-index:2;width:100%;max-width:358px;padding:4px;background:linear-gradient(135deg,#8C7350,#2e261c 30%,#7a6445 58%,#221d16 82%,#8C7350);box-shadow:0 12px 34px rgba(0,0,0,.88),inset 0 0 0 1px #0a0908}',
    '#cf-tut-modal .cf-tinner{position:relative;background:linear-gradient(180deg,#1c1a17,#100f0d);border:1px solid #0a0908;padding:12px 8px 12px}',
    '#cf-tut-modal .cf-tinner:before{content:"";position:absolute;inset:5px;border:1px solid rgba(230,211,173,.16);pointer-events:none}',
    '#cf-tut-modal .cf-thd{display:flex;justify-content:space-between;align-items:center;padding:0 8px}',
    '#cf-tut-modal .cf-thd small{font:700 10px Cinzel,Georgia,serif;letter-spacing:2.2px;color:#b8ae9e;display:flex;align-items:center;gap:6px}',
    '#cf-tut-modal .cf-tdot{width:13px;height:13px}',
    '#cf-tut-modal .cf-tpg{font:600 10.5px Cinzel,Georgia,serif;letter-spacing:1.4px;color:#E6D3AD;border:1px solid rgba(140,115,80,.6);padding:2px 7px;background:#12100e}',
    '#cf-tut-modal .cf-tstage{display:flex;align-items:center;gap:4px;margin-top:8px}',
    '#cf-tut-modal .cf-tnav{flex:none;width:28px;height:60px;display:flex;align-items:center;justify-content:center;font:500 26px Archivo,system-ui,sans-serif;color:#E6D3AD;border:1px solid rgba(140,115,80,.55);background:linear-gradient(180deg,#23201c,#141210);cursor:pointer}',
    '#cf-tut-modal .cf-tnav.off{display:none}',
    '#cf-tut-modal .cf-tdiag{flex:1;position:relative;height:224px;border:1px solid #8C7350;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#24211c,#100f0d 78%)}',
    '#cf-tut-modal .cf-tdiag svg.bg{position:absolute;inset:0;width:100%;height:100%}',
    '#cf-tut-modal .cf-tdiag .tok{position:absolute;border-radius:50%;overflow:hidden;border:2px solid #E6D3AD;box-shadow:0 0 0 2px #0a0908,0 3px 8px rgba(0,0,0,.7);background:#151311}',
    '#cf-tut-modal .cf-tdiag .tok img{width:100%;height:100%;object-fit:cover;object-position:50% 8%}',
    '#cf-tut-modal .cf-tdiag .lab{position:absolute;z-index:2;font:700 8.5px Cinzel,Georgia,serif;letter-spacing:1.1px;color:#f4efe6;background:rgba(12,11,9,.86);border:1px solid rgba(140,115,80,.6);padding:2px 5px;white-space:nowrap}',
    '#cf-tut-modal .cf-tdiag .by{position:absolute;left:6px;bottom:6px;font:600 8.5px Cinzel,Georgia,serif;letter-spacing:1.2px;color:#E6D3AD;background:rgba(12,11,9,.86);border:1px solid rgba(140,115,80,.6);padding:2px 6px}',
    '#cf-tut-modal .cf-d2{display:flex;flex-direction:column;justify-content:space-between;height:100%;padding:9px;gap:7px}',
    '#cf-tut-modal .row-foe{display:flex;align-items:center;gap:9px;padding:7px 8px;background:rgba(14,12,10,.78);border:1px solid rgba(140,115,80,.45)}',
    '#cf-tut-modal .tok2{flex:none;width:44px;height:44px;border-radius:50%;overflow:hidden;border:1.5px solid #E6D3AD;box-shadow:0 0 0 2px #0a0908}',
    '#cf-tut-modal .tok2 img{width:100%;height:100%;object-fit:cover;object-position:50% 8%}',
    '#cf-tut-modal .finfo{flex:1;min-width:0}',
    '#cf-tut-modal .ftop{display:flex;justify-content:space-between;align-items:center;gap:4px}',
    '#cf-tut-modal .fname{font:700 10px Cinzel,Georgia,serif;letter-spacing:1px;color:#f4efe6}',
    '#cf-tut-modal .fbadge{font:700 8.5px Cinzel,Georgia,serif;letter-spacing:.8px;color:#E6D3AD;border:1px solid #8C7350;padding:1px 5px;background:#241d15;white-space:nowrap}',
    '#cf-tut-modal .bar{display:flex;height:7px;margin:5px 0 4px;background:#1a1714;border:1px solid rgba(140,115,80,.45)}',
    '#cf-tut-modal .bar-fill{background:linear-gradient(90deg,#a83c36,#d46a64)}',
    '#cf-tut-modal .bar-cut{background:repeating-linear-gradient(-45deg,rgba(230,211,173,.18) 0 3px,transparent 3px 6px)}',
    '#cf-tut-modal .fsub{display:flex;justify-content:space-between;font:600 9.5px Archivo,system-ui,sans-serif;color:#d6cbb9}',
    '#cf-tut-modal .fsub em{font-style:normal;color:#E6D3AD}',
    '#cf-tut-modal .cf-dlist{margin-top:5px;display:flex;flex-direction:column;gap:3px}',
    '#cf-tut-modal .cf-dl{display:flex;justify-content:space-between;gap:6px;font:500 10px/1.25 Archivo,system-ui,sans-serif;color:#b8ae9e}',
    '#cf-tut-modal .cf-dl b{color:#E6D3AD;font-weight:700;text-align:right}',
    '#cf-tut-modal .pills{display:grid;grid-template-columns:1fr 1fr;gap:6px;flex:1}',
    '#cf-tut-modal .pill{padding:6px 7px;background:rgba(14,12,10,.78);border:1px solid rgba(140,115,80,.5);display:flex;flex-direction:column;justify-content:center}',
    '#cf-tut-modal .pill.gold{border-color:#b9a36a}',
    '#cf-tut-modal .pill.crimson{border-color:#9e4a48}',
    '#cf-tut-modal .pill small{font:700 8px Cinzel,Georgia,serif;letter-spacing:.9px;color:#b8ae9e;text-transform:uppercase}',
    '#cf-tut-modal .pill b{font:700 12.5px Archivo,system-ui,sans-serif;color:#E6D3AD;margin:2px 0 1px}',
    '#cf-tut-modal .pill.crimson b{color:#f0a8a4}',
    '#cf-tut-modal .pill span{font:500 9.5px Archivo,system-ui,sans-serif;color:#c7bdb0}',
    '#cf-tut-modal .note-line{text-align:center;font:700 8.5px Cinzel,Georgia,serif;letter-spacing:1.1px;color:#E6D3AD;padding:4px 6px;border:1px solid rgba(140,115,80,.4);background:rgba(14,12,10,.78)}',
    '#cf-tut-modal h2{text-align:center;font:700 22px/1.1 Cinzel,Georgia,serif;letter-spacing:3.2px;margin:10px 0 3px;color:#E6D3AD;text-transform:uppercase}',
    '#cf-tut-modal .cf-tfil{display:flex;align-items:center;gap:8px;margin:0 36px 8px}',
    '#cf-tut-modal .cf-tfil hr{flex:1;border:0;height:1px;background:linear-gradient(90deg,transparent,#8C7350,transparent)}',
    '#cf-tut-modal .cf-tfil i{display:inline-block;width:5px;height:5px;background:#8C7350;transform:rotate(45deg)}',
    '#cf-tut-modal .cf-ttxt{padding:0 12px}',
    '#cf-tut-modal .cf-ttxt h3{margin:0 0 4px;font:700 14px Archivo,system-ui,sans-serif;color:#f4efe6}',
    '#cf-tut-modal .cf-ttxt p{margin:0;font:500 12.5px/1.4 Archivo,system-ui,sans-serif;color:#d6cbb9}',
    '#cf-tut-modal .cf-ttxt p b{color:#f4efe6}',
    '#cf-tut-modal .cf-tdots{display:flex;justify-content:center;gap:7px;margin-top:10px}',
    '#cf-tut-modal .cf-tdots i{width:7px;height:7px;border-radius:50%;border:1px solid #8C7350;display:inline-block}',
    '#cf-tut-modal .cf-tdots i.on{background:#E6D3AD;border-color:#E6D3AD}',
    '#cf-tut-modal .cf-tfoot{text-align:center;margin:9px 0 10px}',
    '#cf-tut-modal .cf-tfoot span{display:inline-block;padding:3px 11px;border-radius:14px;border:1px solid rgba(140,115,80,.5);background:#12100e;font:500 11px Archivo,system-ui,sans-serif;color:#c7bdb0}',
    '#cf-tut-modal .cf-tfoot b{color:#E6D3AD}',
    '#cf-tut-modal .cf-tbtns{display:flex;gap:8px;padding:0 8px}',
    '#cf-tut-modal .cf-tbtn{flex:1;height:40px;display:flex;align-items:center;justify-content:center;font:700 12px Cinzel,Georgia,serif;letter-spacing:1.8px;text-transform:uppercase;border-radius:0;cursor:pointer}',
    '#cf-tut-modal .cf-tbtn.sec{background:linear-gradient(180deg,#23201c,#141210);border:1px solid #8C7350;color:#E6D3AD}',
    '#cf-tut-modal .cf-tbtn.pri{background:#E6D3AD;border:1px solid #8C7350;color:#181512;box-shadow:inset 0 1px 0 rgba(255,255,255,.55)}'
  ].join('\n');
  document.head.appendChild(css);

  try { cxBackfill(); } catch (e) {}
  setTimeout(function () { try { cxBackfill(); } catch (e) {} }, 2500);
  return 1;
})();
try { var spCss = document.createElement('style'); spCss.id = 'cx2SpHide'; spCss.textContent = 'body:has(#wpause.on) #op2b,body:has(#wpause.on) .op2ring,body:has(#cf-tut-modal) #op2b,body:has(#cf-tut-modal) .op2ring,body:has(#settings.on) #op2b,body:has(#settings.on) .op2ring{display:none!important}#wpause .cx2-tabs button,#wpause .cx2-chs button,#wpause .cx2-pills button,#wpause .cx2-row,#wpause .cx2-srow,#wpause .cx2-trow{position:relative}#wpause .cx2-dot{position:absolute;width:7px;height:7px;border-radius:50%;background:#ff5a5a;box-shadow:0 0 0 1.5px #151311,0 0 6px rgba(255,90,90,.65);pointer-events:none;z-index:2}#wpause .cx2-dot-tab{top:4px;right:4px}#wpause .cx2-dot-pill{top:3px;right:3px;width:6px;height:6px}#wpause .cx2-dot-row{top:7px;right:7px;width:8px;height:8px}'; document.head.appendChild(spCss); } catch (eSp) {} /* v6.7.18 HOLD: the overworld SPECIAL button lives on <body> above #app, and its frame loop stops while the menu is open, so hide it with CSS while the menu / Codex / tutorial card / Settings is open */
/* ===== CODEX_FOLIO_END ===== */
/* ===== end revamped Codex ===== */
/* GG286_BEGIN: Nails-route High Score Stop 4 soft-lock hotfix.
 * On Nails' route the duplicate outside STAFF office (ckoff) is bolted, so Stop 4 (stage 'hotel') is only ever cleared by beating
 * Punk Tetsu in the club's own back office (ckback). Neither ckAfterPunk path advances s2p6 past 'hotel'. Once Tetsu is dealt with,
 * finish Stop 4 exactly like clubLink() does (tetsu, ckLink, stage 'club', qStep 4) - after the post-fight scene and on every
 * room pop / save load, so an existing save advances on refresh without refighting him.
 * Also: while Stop 4 was stuck at 'hotel', CHELD's clubLive() stayed true, so hideTetsu() was false and the beaten Tetsu was put back
 * at his desk (ckPut) on every re-entry to ckback. A beaten Tetsu is never placed in ckback again. */
(function (root) {
  'use strict';
  try {
    var G = root.FFF_GG286 = { v: 1, fired: 0 };
    function P6() { return root.FFF_S2P6; }
    function S2() { try { return (SAVE.dg && SAVE.dg.c2) || null; } catch (e) { return null; } }
    function nails() { try { var P = P6(); if (P && typeof P.nailsRun === 'function') return !!P.nailsRun(); var S = S2(); return !!(S && S.e && S.e.run_fac === 'arc'); } catch (e) { return false; } }
    function dealt() {
      try { var S = S2(); if (!S) return false;
        if (S.ck && S.ck.f && S.ck.f.ck6) return true;
        if (S.f && S.f.punk1) return true;
        if (S.e && (S.e.ckSlip || S.e.down_ck)) return true;
        var P = P6(); if (P && P.J && P.J().tetsu) return true;
      } catch (e) { G.dealtErr = String(e && e.message || e); }
      return false;
    }
    G.dealt = dealt;
    function busyNow() { try { var d = document.getElementById('wdlg'); if (d && /\bon\b/.test(d.className || '')) return true; return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.c2busy || ST.inGame); } catch (e) { return false; } }
    function sv2() { try { if (typeof save === 'function') { save(); return; } } catch (e) {} try { root.WORLD_API.save(); } catch (e2) {} }
    function check(why, force) {
      try {
        var P = P6(); if (!P || !P.J || !P.stg || !P.qOn) return false;
        if (!nails() || !P.qOn()) return false;
        var j = P.J();
        if (P.stg() !== 'hotel' || j.ckLink) return false;
        if (!dealt()) return false;
        if (!force && busyNow()) return false;
        var S = S2(); if (S) { S.ck = S.ck || {}; S.ck.f = S.ck.f || {}; if (!S.ck.f.ck6) S.ck.f.ck6 = 1; } /* beaten Tetsu is never a back-room foe again */
        j.tetsu = 1; j.ckLink = 1; P.setStg('club');
        try { var s = S2(); if (s && s.q[P.QID] != null && s.q[P.QID] !== 9) { s.q[P.QID] = Math.max(s.q[P.QID] | 0, 4); SAVE.qs = SAVE.qs || {}; SAVE.qs[P.QID] = s.q[P.QID]; } } catch (eq) {}
        if (typeof c2RecordBossClear === 'function') { try { c2RecordBossClear('ckoff', { save: false }); } catch (er) {} }
        try { if (typeof c2QSync === 'function') c2QSync(); } catch (es) {}
        sv2(); G.fired++;
        try { ev('world:gg286:stop4:' + (why || '')); } catch (ev0) {}
        try { if (typeof P.resetPaint === 'function') P.resetPaint('ckoff'); if (typeof P.paintRoom === 'function') P.paintRoom(); } catch (ep) {}
        try { if (typeof c2Room === 'function' && c2Room() === 'ckback') { [].slice.call(document.querySelectorAll('[data-who="chinpira1"],[data-ckf="ck6"]')).forEach(function (el) { if (!tetsuGone()) return; var s = null; (W.ints || []).forEach(function (q) { if (q && q.el === el) s = q; }); if (s) s.gone = 1; if (el.parentNode) el.parentNode.removeChild(el); }); if (typeof ckDraw === 'function') ckDraw(); } } catch (ed) {}
        try { toast('Journal: Izakaya Tanuki, on the strip.'); } catch (et) {}
        return true;
      } catch (e) { G.err = String(e && e.message || e); return false; }
    }
    G.check = check;
    function repairCk6() { try { if (!dealt()) return; var S = S2(); if (S && S.ck && S.ck.f && !S.ck.f.ck6) { S.ck.f.ck6 = 1; sv2(); } } catch (e) {} }
    /* beaten Tetsu is gone from ckback, except in the visit where he was just beaten (his own post-fight lines play first) */
    function tetsuGone() { try { if (!dealt()) return false; var CH = root.FFF_CHELD; if (CH && CH.just && typeof c2Room === 'function' && c2Room() === CH.just) return false; return true; } catch (e) { return false; } }
    G.tetsuGone = tetsuGone;
    if (typeof ckBackPeople === 'function') {
      var bp0 = ckBackPeople;
      ckBackPeople = function () {
        repairCk6();
        if (!tetsuGone() || !(root.FFF_CHELD && typeof root.FFF_CHELD.hideTetsu === 'function')) return bp0.apply(this, arguments);
        var CH = root.FFF_CHELD, h0 = CH.hideTetsu; CH.hideTetsu = function () { return true; };
        try { return bp0.apply(this, arguments); } finally { CH.hideTetsu = h0; }
      };
      G.wrappedBack = 1;
    }
    if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { repairCk6(); check('pop'); } catch (e) {} return r; }; G.wrappedPop = 1; }
    setInterval(function () { try { check('tick'); } catch (e) {} }, 700);
  } catch (eAll) { try { console.warn('GG286 init', eAll); } catch (e2) {} }
})(window);
/* GG286_END */
/* GG289_COLLECTORS_FOLIO_BEGIN */
/* Release 3C (GG-289): Collector's Folio Menu Overhaul + BG3 Checkpoint-Only Autosave Engine
 * - Permanent Global Menu/Tab Color Rule: ONE active-tab highlight (#E6D3AD / #181512)
 * - New Game Plus: Title Screen ONLY (removed from Pause Menu / Journal / Settings)
 * - Inspectable Key Items: "Tap to look ›" pill on Sota's Kitsune BOY (broken) & Tetsu's Ledger
 * - BG3 Checkpoint-Only Autosave: 3 rotating checkpoint slots, no destructive pagehide/visibilitychange overwrites,
 *   AUTO-SAVE [LIVE] + freshness label, never touches Manual Slots 1-3
 * - Dynamic Version line synced to window.FFF_BUILD (never hardcoded) */
(function () {
  try {
    /* ---------- A. BG3 Checkpoint-Only Autosave Engine ---------- */
    var CF_CK = { enabled: true, lastWhy: 'Live session', lastAt: Date.now() };
    function cfAgo(ts) {
      if (!ts) return 'Just now';
      var sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
      if (sec < 45) return 'Just now';
      var min = Math.floor(sec / 60);
      if (min < 60) return min + 'm ago';
      var hr = Math.floor(min / 60);
      if (hr < 24) return hr + 'h ago';
      return Math.floor(hr / 24) + 'd ago';
    }
    function cfRoomLabel(o) {
      try {
        var r = o && o.room;
        if (r && typeof INT !== 'undefined' && INT[r] && INT[r].name) return INT[r].name;
        if (o && (o.chapter | 0) >= 2) return 'Kitsune-Ch\u016b\u014d';
        return 'Kitsune Ridge';
      } catch (e) { return 'Kitsune-Ch\u016b\u014d'; }
    }
    function cfFreshness() {
      var o = null;
      try { o = slotRead(0); } catch (e) {}
      var ts = (o && (o.svW || o.svT)) || CF_CK.lastAt || Date.now();
      return cfAgo(ts) + ' \u00b7 ' + cfRoomLabel(o || SAVE);
    }
    function cfCheckpointSave(reason) {
      var why = String(reason || 'Checkpoint');
      try {
        var prevRaw = localStorage.getItem('fff_world');
        if (prevRaw && typeof svValid === 'function' && svValid(prevRaw)) {
          var prev = JSON.parse(prevRaw);
          if (prev) {
            prev.svR = Date.now();
            prev.svWhy = prev.svWhy || CF_CK.lastWhy || 'Earlier checkpoint';
            var a2Raw = localStorage.getItem(SVK.a2);
            if (a2Raw && svValid(a2Raw)) {
              svPutPlain(SVK.a3, a2Raw);
            }
            svPutPlain(SVK.a2, JSON.stringify(prev));
          }
        }
      } catch (eRoll) {}
      try {
        SAVE.svWhy = why;
        SAVE.svW = Date.now();
        SAVE.svT = SAVE.svW;
        CF_CK.lastWhy = why;
        CF_CK.lastAt = SAVE.svW;
        save();
        ev('world:checkpoint:' + why.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
        return true;
      } catch (eSv) { return false; }
    }
    function cfCheckpointList() {
      var out = [];
      try {
        var live = slotRead(0);
        if (live) out.push({ kind: 'live', label: 'AUTO-SAVE', badge: 'LIVE', why: live.svWhy || CF_CK.lastWhy || 'Checkpoint', ts: live.svW || live.svT || Date.now(), room: cfRoomLabel(live), raw: live });
        [2, 3].forEach(function (n) {
          var raw = localStorage.getItem(n === 2 ? SVK.a2 : SVK.a3);
          var o = raw ? (typeof svValid === 'function' ? svValid(raw) : JSON.parse(raw)) : null;
          if (o) out.push({ kind: 'older', slot: n, label: 'AUTOSAVE ' + n, badge: 'OLDER', why: o.svWhy || (n === 2 ? 'Before a boss door' : 'Alley entrance'), ts: o.svR || o.svW || o.svT || 0, room: cfRoomLabel(o), raw: o });
        });
      } catch (e) {}
      return out;
    }
    /* Prevent destructive pagehide/visibilitychange/freeze overwrites of checkpoint autosaves */
    if (typeof svFlush === 'function') {
      var _svFlushOrig = svFlush;
      svFlush = function (why) {
        if (why === 'hide' || why === 'pagehide' || why === 'freeze') {
          try { if (typeof svOpenMark === 'function') svOpenMark(); } catch (eM) {}
          return; /* BG3 checkpoint-only autosave: never clobber checkpoint on tab hide/pagehide */
        }
        return _svFlushOrig.apply(this, arguments);
      };
      if (root.FFF_SV) root.FFF_SV.flush = svFlush;
    }
    /* Hook clean room-entry checkpoints */
    if (typeof intGo === 'function') {
      var _cfIntGo0 = intGo;
      intGo = function (id) {
        var r = _cfIntGo0.apply(this, arguments);
        try {
          if (id && !W.cut) {
            var nm = (typeof INT !== 'undefined' && INT[id] && INT[id].name) ? INT[id].name : id;
            SAVE.svWhy = 'Entered ' + nm;
            CF_CK.lastWhy = SAVE.svWhy;
            CF_CK.lastAt = Date.now();
          }
        } catch (e) {}
        return r;
      };
    }
    root.FFF_CHECKPOINT = {
      enabled: true,
      save: cfCheckpointSave,
      list: cfCheckpointList,
      freshness: cfFreshness,
      load: function (n) { return typeof svPickAuto === 'function' ? svPickAuto(n) : false; }
    };

    /* ---------- B. Remove New Game Plus from Pause Menu / Journal / Settings (Title Screen ONLY) ---------- */
    phJumps = function () {
      var h = '';
      if (typeof goukiDown === 'function' && goukiDown() && typeof c2On === 'function' && !c2On()) {
        h += '<button type="button" class="ph-go" data-a="ch2go">Continue to Chapter Two</button>';
      }
      if (SAVE.ch2 && typeof WD !== 'undefined' && WD.c3 && typeof chN === 'function' && chN() !== 3) {
        h += '<button type="button" class="ph-go" data-a="ch3go">Continue to Chapter Three</button>';
      }
      return h;
    };
    if (typeof phJournal === 'function') {
      var _cfJournal0 = phJournal;
      phJournal = function () {
        var h = _cfJournal0.apply(this, arguments);
        /* Strip any legacy New Game Plus button injected by earlier chapter patches */
        h = h.replace(/<button[^>]*data-a="ngplus"[^>]*>[\s\S]*?<\/button>/gi, '');
        return h;
      };
    }

    /* ---------- C. Collector's Folio Menu Home (01) ---------- */
    function cfFolioCounts() {
      try {
        if (root.FFF_SS_BINDER && typeof root.FFF_SS_BINDER.counts === 'function') {
          var c = root.FFF_SS_BINDER.counts();
          /* GG-289 fix: counts() returns { all: { got, tot }, <realm>: ... }, so read c.all (c.got was always undefined -> "0 / 60 Cards") */
          var a = (c && c.all) ? c.all : c;
          if (a && typeof a.got === 'number') return (a.got | 0) + ' / ' + ((a.tot | 0) || 60) + ' Cards';
        }
      } catch (e) {}
      var n = 0;
      try { var s = SAVE && SAVE.ssCards; if (s) n = Object.keys(s).filter(function (k) { return !!s[k]; }).length; } catch (e2) {}
      return n + ' / 60 Cards';
    }
    function cfStoryHeadline() {
      try {
        var tid = typeof phTrackId === 'function' ? phTrackId() : '';
        if (tid && typeof questDetail === 'function') {
          var o = questDetail(tid);
          if (o && o.n) return o.n;
        }
      } catch (e) {}
      return (SAVE && (SAVE.chapter | 0) >= 2) ? 'Confront the Nails\u2019 Syndicate' : 'Survive Kitsune Ridge';
    }
    function cfChapterSub() {
      return (SAVE && (SAVE.chapter | 0) >= 2) ? 'CH. 2 \u2014 KITSUNE-CH\u016a\u014c' : 'CH. 1 \u2014 KITSUNE RIDGE';
    }
    var CF_IC = {
      player: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
      equip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M12 8l1.2 2.4 2.6.4-1.9 1.8.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.8 2.6-.4z"/></svg>',
      items: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 3h6M10 3v5l-4.5 8.5A2 2 0 0 0 7.2 19.5h9.6a2 2 0 0 0 1.7-3L14 8V3"/></svg>',
      codex: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5h6a3 3 0 0 1 2 1 3 3 0 0 1 2-1h6v14h-6a3 3 0 0 0-2 1 3 3 0 0 0-2-1H4V5z"/><path d="M12 6v14"/></svg>',
      folio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="4" width="11" height="15" rx="1.5"/><path d="M15 6h3a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 18 20H8"/><path d="M9.5 9.5l.8 1.7 1.8.3-1.3 1.3.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.3 1.8-.3z"/></svg>',
      saves: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 4h11l3 3v13H5V4z"/><path d="M8 4v5h7V4M8 14h8v6H8z"/></svg>',
      set: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
      title: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M10 4H5v16h5M14 8l5 4-5 4M19 12H9"/></svg>'
    };
    phHome = function () {
      var lv = (typeof STORY !== 'undefined' && STORY && STORY.bondBar) ? (STORY.bondBar(SAVE).lv || playerLv()) : playerLv();
      /* v6.7.22 Pass-1: SAVE.yen does not exist (showed ¥0). The world balance is the number SAVE.items; the global yen() reads the deck screen's V.S, which can be unset here, so prefer SAVE.items and only fall back to yen(). */
      var curYen = (SAVE && typeof SAVE.items === 'number') ? (SAVE.items | 0) : ((SAVE && SAVE.items && typeof SAVE.items === 'object' && SAVE.items.yen) ? (SAVE.items.yen | 0) : ((typeof yen === 'function' ? yen() : 0) | 0));
      var ping = (typeof hasNewGear === 'function' && hasNewGear());
      var faceStyle = typeof faceCss === 'function' ? faceCss('ryo', 64) : '';
      var h = '<div class="cf-panel cf-hero-bar">' +
        '<i class="cf-ava" style="' + faceStyle + '"></i>' +
        '<div class="cf-meta"><div class="cf-name">RYO</div>' +
        '<div class="cf-sub"><span>Bond Level <b>' + lv + '</b></span><span class="cf-yen">\u00a5' + curYen.toLocaleString() + '</span></div>' +
        '<div class="cf-ch">' + cfChapterSub() + '</div></div></div>';
      h += '<div class="cf-story-strip"><div><span class="cf-st-lbl">CURRENT STORY</span><span class="cf-st-txt">' + phEsc(cfStoryHeadline()) + '</span></div>' +
        '<button type="button" class="cf-pill-cta" data-a="go" data-s="journal">\u203a JOURNAL</button></div>';
      h += '<div class="cf-sec-rule">MENU</div>';
      function tile(s, ic, title, sub, hasPing) {
        return '<button type="button" class="ph-card" data-a="go" data-s="' + s + '"><span class="cf-ic">' + CF_IC[ic] + '</span><b>' + title + '</b><small>' + sub + '</small>' + (hasPing ? '<i class="gping" aria-label="New"></i>' : '') + '</button>';
      }
      h += '<div class="cf-home-grid">' +
        tile('player', 'player', 'PLAYER', 'Stats, Skills &amp; Deck', false) +
        tile('equip', 'equip', 'EQUIPMENT', 'Head \u00b7 Acc \u00b7 Outfit', ping) +
        tile('bag', 'items', 'ITEMS', 'Healing &amp; Key Items', false) +
        tile('codex', 'codex', 'CODEX', 'Lore, Skills &amp; Tutorials', false) +
        tile('binder', 'folio', "COLLECTOR'S FOLIO", cfFolioCounts(), false) +
        tile('saves', 'saves', 'SAVE / LOAD', 'Checkpoints &amp; Slots', false) +
        '</div>';
      var hhShow = !!(typeof SAVE !== 'undefined' && SAVE && SAVE.hh && SAVE.hh.own && SAVE.hh.taught);
      if (hhShow) {
        h += '<button type="button" class="cf-hh-bar" data-a="go" data-s="hh">' +
          '<span class="cf-hh-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">' +
          '<rect x="6.5" y="2" width="11" height="20" rx="2.2"/>' +
          '<rect x="8.6" y="4.2" width="6.8" height="6.2" rx="0.6"/>' +
          '<path d="M9 14.6h3.2M10.6 13v3.2"/>' +
          '<circle cx="14.6" cy="13.9" r=".75" fill="currentColor" stroke="none"/>' +
          '<circle cx="13.3" cy="15.6" r=".75" fill="currentColor" stroke="none"/>' +
          '<path d="M10.2 19.2h3.6" stroke-width="1.2"/>' +
          '</svg></span>' +
          '<span class="cf-hh-txt"><b>KITSUNE BOY</b><small>Handheld \u00b7 VS CPU &amp; Cartridge Case</small></span>' +
          '<span class="cf-hh-pill">OPEN \u203a</span>' +
          '</button>';
      }
      h += '<div class="cf-util-row">' +
        '<button type="button" class="ph-card" data-a="go" data-s="set"><span class="cf-ic" style="width:32px;height:32px">' + CF_IC.set + '</span><span><b>SETTINGS</b><small>Tutorial Pop-Ups</small></span></button>' +
        '<button type="button" class="ph-card" data-a="totitle"><span class="cf-ic" style="width:32px;height:32px">' + CF_IC.title + '</span><span><b>TITLE SCREEN</b><small>Back to title</small></span></button>' +
        '</div>';
      h += '<p class="cf-brand-foot">THE BLADE AND THE FLAME</p>';
      return h;
    };

    /* ---------- D. Collector's Folio Player Screen (02) ---------- */
    phPlayer = function () {
      var ch = phWho();
      var X = (STORY && STORY.bondBar) ? STORY.bondBar(SAVE) : { lv: playerLv(), at: 0, need: 100, frac: 0 };
      var deckCount = (SAVE && SAVE.deck && SAVE.deck.length) || 20;
      var upgCount = 0;
      try { if (SAVE && SAVE.enh) upgCount = Object.keys(SAVE.enh).filter(function (k) { return SAVE.enh[k] > 0; }).length; } catch (eU) {}
      var h = '<div class="ph-switch" role="tablist">' +
        '<button type="button" data-a="pch" data-ch="ryo"' + (ch === 'ryo' ? ' class="on"' : '') + '>RYO</button>' +
        '<button type="button" data-a="pch" data-ch="aoi"' + (ch === 'aoi' ? ' class="on"' : '') + '>AOI</button></div>';
      h += '<div class="cf-story-strip"><div><span class="cf-st-lbl">CURRENT STORY</span><span class="cf-st-txt">' + phEsc(cfStoryHeadline()) + '</span></div>' +
        '<button type="button" class="cf-pill-cta" data-a="go" data-s="journal">Journal \u203a</button></div>';
      h += '<div class="cf-panel cf-bond-card"><div class="cf-bond-top"><div class="cf-player-pose"><img alt="' + phEsc(CNAME[ch] || ch) + '" src="' + dollArt(ch) + '"></div>' +
        '<div style="flex:1;min-width:0"><small style="font:700 9.5px Cinzel,serif;letter-spacing:1.4px;color:#b0a594">SHARED BY RYO &amp; AOI</small>' +
        '<div class="cf-blv">BOND LEVEL ' + (X.lv || playerLv()) + '</div>' +
        '<div class="cf-bond-bar"><i style="width:' + Math.round((X.frac || 0) * 100) + '%"></i></div>' +
        '<small style="font:500 11px system-ui;color:#b0a594">XP ' + (X.at | 0).toLocaleString() + ' / ' + (X.need | 0).toLocaleString() + ' to Bond Level ' + ((X.lv || playerLv()) + 1) + '</small></div></div>' +
        '<div class="cf-vit-2"><div><small>HP</small><b>' + (SAVE.hp | 0) + ' / ' + MAXHP + '</b></div><div><small>SPIRIT</small><b>' + phSp(ch) + ' / ' + SPMAX + '</b></div></div></div>';
      h += '<div class="cf-panel cf-deck-bar"><div><b>VIEW DECK</b><small>' + deckCount + ' Cards \u00b7 ' + upgCount + ' Upgraded \u00b7 2 Signatures</small></div>' +
        '<button type="button" class="cf-pill-cta" data-a="go" data-s="deck">OPEN \u203a</button></div>';
      var ssBonus = 'Combos cost \u22122 Spirit';
      try { if (typeof hhCondLevel === 'function' && !hhCondLevel()) ssBonus = 'Pool Sh\u014dnen Showdown stars for Spirit discount'; } catch (eB) {}
      h += '<div class="cf-panel cf-perk-box"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b style="font:700 11px Cinzel,serif;letter-spacing:1.6px;color:#E6D3AD">ACTIVE BOND LEVEL PERKS</b><small style="color:#b0a594;font-size:10.5px">tap for details</small></div>' +
        '<div class="cf-perk-row"><div><b>Combo Fuel</b><small>+5 Spirit on every Double / Combo</small></div><button type="button" class="cf-mini-link" data-a="cfCodex" data-cx="bond">\u203a CODEX</button></div>' +
        '<div class="cf-perk-row"><div><b>Sneak Attack</b><small>+10 Spirit front strike \u00b7 +20 Spirit back ambush</small></div><button type="button" class="cf-mini-link" data-a="cfCodex" data-cx="tech_sneak">\u203a CODEX</button></div>' +
        '<div class="cf-perk-row"><div><b>SH\u014cNEN SHOWDOWN BONUS</b><small>' + phEsc(ssBonus) + '</small></div><button type="button" class="cf-mini-link" data-a="cfCodex" data-cx="shonen_showdown">\u203a CODEX</button></div></div>';
      var skills = [
        ['Sync Break', 'GENJI', 'Switch partner immediately after breaking an enemy guard.', 'tech_assist'],
        ['Cover Up', 'GENJI', 'Multi-hit enemy card: each hit after the first deals 1 less damage (never below 0).', 'tech_cover'],
        ['Sneak Attack', 'GENJI', '+10 Spirit from front strike \u00b7 +20 Spirit from back ambush.', 'tech_sneak'],
        ['Alley Cat', 'NAILS', 'Ambush from behind: enemy starts battle at 62% HP.', 'gsk_alley'],
        ['Cheap Shot', 'NAILS', 'Follow-up after Alley Cat: strike an extra enemy at battle start.', 'gsk_cheap'],
        ['Hanabi Shot', 'G\u014cDA', 'Spirit blast for 10 Spirit: first wave starts at 80% HP, no Guard.', 'gsk_hanabi']
      ].filter(function (sk) { /* v6.7.22 Pass-1: only skills actually learned */
        var id = sk[3];
        try {
          if (id === 'tech_sneak') return !!(SAVE && SAVE.c2les && SAVE.c2les.sneak);
          if (id === 'tech_assist') return !!(SAVE && SAVE.c2les && SAVE.c2les.assist);
          if (id === 'tech_cover') return !!(SAVE && SAVE.c2les && SAVE.c2les.cover);
          if (/^gsk_/.test(id)) return !!(SAVE && SAVE.gsk && SAVE.gsk[id.slice(4)]);
        } catch (eSk) {}
        return false;
      });
      h += '<div class="cf-panel cf-perk-box"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font:700 11px Cinzel,serif;letter-spacing:1.6px;color:#E6D3AD">SKILLS</b><small style="color:#b0a594;font-size:10.5px">Tap for Tutorial</small></div><div class="cf-skill-list">';
      skills.forEach(function (sk) {
        h += '<button type="button" class="cf-skill-row" data-a="cfCodex" data-cx="' + sk[3] + '"><div><b>' + sk[0] + '</b><small>' + sk[2] + '</small></div><span class="cf-src-tag">' + sk[1] + '</span></button>';
      });
      if (!skills.length) h += '<div class="cf-skill-row"><div><small>No skills learned yet.</small></div></div>';
      h += '</div></div>';
      return h;
    };

    /* ---------- E. Collector's Folio Items Screen (04, 05, 06) + "Tap to look ›" Key Items ---------- */
    function cfKeyInspectHtml(kind) {
      if (kind === 'kboy') {
        var svg = '<svg viewBox="0 0 92 132" width="84" height="120" aria-label="Cracked Kitsune BOY">' +
          '<rect x="2" y="2" width="88" height="128" rx="9" fill="#d4cfc2" stroke="#8C7350" stroke-width="2"/>' +
          '<rect x="10" y="10" width="72" height="58" rx="4" fill="#3a3d3b"/>' +
          '<rect x="16" y="16" width="60" height="44" fill="#7c9658"/>' +
          '<text x="46" y="34" text-anchor="middle" font-family="monospace" font-size="7" font-weight="700" fill="#1b2612">ARAI SOTA</text>' +
          '<text x="46" y="45" text-anchor="middle" font-family="monospace" font-size="6.5" font-weight="700" fill="#1b2612">- REMATCH?</text>' +
          '<path d="M18 20 L40 36 L68 18 M40 36 L52 58 M40 36 L22 52" stroke="#f4f7ec" stroke-width="2" fill="none"/>' +
          '<rect x="18" y="88" width="22" height="7" rx="1.5" fill="#2c2d30"/><rect x="25.5" y="80.5" width="7" height="22" rx="1.5" fill="#2c2d30"/>' +
          '<circle cx="62" cy="96" r="6" fill="#b83044"/><circle cx="75" cy="88" r="6" fill="#b83044"/>' +
          '</svg>';
        return '<div class="cf-inspect-card" data-inspect="kboy">' +
          '<div class="cf-inspect-hd"><span>INSPECT \u00b7 KITSUNE BOY</span><button type="button" class="cf-btn-dark" style="padding:4px 10px;font-size:11px" data-a="cfCloseInspect">Close</button></div>' +
          '<div class="cf-inspect-body">' + svg + '<div><b style="display:block;font:700 15px system-ui;color:#f4efe6">Sota\u2019s Kitsune BOY</b>' +
          '<p style="margin:6px 0 0;font:500 12.5px/1.35 system-ui;color:#d6cbb9">The crack runs right across his old save.</p>' +
          '<p style="margin:6px 0 0;font:italic 500 11.5px system-ui;color:#b0a594">After the crack \u00b7 Kitsune Ridge</p></div></div></div>';
      }
      if (kind === 'ledger') {
        return '<div class="cf-inspect-card" data-inspect="ledger">' +
          '<div class="cf-inspect-hd"><span>INSPECT \u00b7 TETSU\u2019S LEDGER</span><button type="button" class="cf-btn-dark" style="padding:4px 10px;font-size:11px" data-a="cfCloseInspect">Close</button></div>' +
          '<p style="margin:0 0 6px;font:700 11px Cinzel,serif;letter-spacing:1.2px;color:#E6D3AD">KEY ITEM \u00b7 CHAPTER 2</p>' +
          '<p style="margin:0 0 6px;font:500 12.5px/1.4 system-ui;color:#e5dfd4">Punk Tetsu\u2019s ledger. Serials, dates, times, amounts, location codes. No names.</p>' +
          '<p style="margin:0;font:500 12.5px/1.4 system-ui;color:#d6cbb9">Four lines match the four medallions. The fifth line is a late meeting: CT-R, the Central Tower roof.</p></div>';
      }
      return '';
    }
    phBag = function () {
      var tab = (W.cfItemTab === 'ing' || W.cfItemTab === 'key') ? W.cfItemTab : 'heal';
      var h = '<div class="ph-tabs" role="tablist">' +
        '<button type="button" data-a="cfItab" data-s="heal"' + (tab === 'heal' ? ' class="on"' : '') + '>Healing</button>' +
        '<button type="button" data-a="cfItab" data-s="ing"' + (tab === 'ing' ? ' class="on"' : '') + '>Crafting Ingredients</button>' +
        '<button type="button" data-a="cfItab" data-s="key"' + (tab === 'key' ? ' class="on"' : '') + '>Key Items</button></div>';
      if (tab === 'heal') {
        var st = typeof phStacks === 'function' ? phStacks() : {};
        var keys = Object.keys(st).filter(function (k) { return st[k] > 0 && HITEM[k]; });
        h += '<div class="cf-item-list">';
        if (!keys.length) {
          h += '<div class="cf-item-row"><div class="cf-item-info"><b>No healing items in bag</b><small>Pick up snacks, bandages, or salves in town or battle.</small></div></div>';
        } else {
          keys.forEach(function (k) {
            var it = HITEM[k];
            h += '<div class="cf-item-row"><div class="cf-item-ico">' + (it.ic || '\u271a') + '</div>' +
              '<div class="cf-item-info"><b>' + phEsc(it.n) + '</b><small>Restores ' + Math.round((it.pct || 0.2) * 100) + '% HP in battle</small></div>' +
              '<span class="cf-qty">\u00d7' + st[k] + '</span></div>';
          });
        }
        h += '</div><div class="cf-ro-foot">Read-only bag \u2014 healing items are used during battle.</div>';
        return h;
      }
      if (tab === 'ing') {
        var herbs = (typeof herbS === 'function' ? herbS() : (SAVE.herbs || {}));
        /* GG-289 QC: real ingredient keys (SAVE.herbs: leaf / ginger / gauze / tape) with the game's own names */
        var ingMeta = ['leaf', 'ginger', 'gauze', 'tape'].map(function (k) {
          var H = (typeof HERB !== 'undefined' && HERB[k]) ? HERB[k] : null;
          var nm = (typeof PH_MAT !== 'undefined' && PH_MAT[k]) || (H && H.n) || k;
          return [k, nm, H && H.d ? H.d : ''];
        });
        var newIng = (SAVE.cfNewIng && typeof SAVE.cfNewIng === 'object') ? SAVE.cfNewIng : null;
        h += '<div class="cf-item-list">';
        var shown = 0;
        var seenAny = false;
        ingMeta.forEach(function (m) {
          var qty = herbs[m[0]] | 0;
          if (qty <= 0) return;
          shown++;
          var isNew = newIng ? !!newIng[m[0]] : true;
          h += '<div class="cf-item-row"><div class="cf-item-ico">\u2726</div>' +
            '<div class="cf-item-info"><b>' + phEsc(m[1]) + (isNew ? ' <i class="cf-new-dot" aria-label="New"></i>' : '') + '</b><small>' + phEsc(m[2]) + '</small></div>' +
            '<span class="cf-qty">\u00d7' + qty + '</span></div>';
          seenAny = true;
        });
        if (seenAny || !SAVE.cfNewIng) {
          SAVE.cfNewIng = (SAVE.cfNewIng && typeof SAVE.cfNewIng === 'object') ? SAVE.cfNewIng : {};
          ingMeta.forEach(function (m) { if ((herbs[m[0]] | 0) > 0) SAVE.cfNewIng[m[0]] = 0; });
          try { if (typeof save === 'function') save(); } catch (eIngS) {}
        }
        if (!shown) {
          h += '<div class="cf-item-row"><div class="cf-item-info"><b>No crafting ingredients yet</b><small>Forage along Kitsune Ridge or shop on the Sh\u014dtengai.</small></div></div>';
        }
        h += '</div><div class="cf-ro-foot">Read-only bag \u2014 craft healing items at rest spots and the dojo.</div>';
        return h;
      }
      /* Key Items (06) with "Tap to look ›" pill */
      h += '<div class="cf-item-list">';
      h += '<div class="cf-item-row" data-key="kboy"><div class="cf-item-ico">\u25a3</div>' +
        '<div class="cf-item-info"><b>Sota\u2019s Kitsune BOY (broken) <i class="cf-new-dot" aria-hidden="true"></i></b><small>Cracked across the screen now.</small></div>' +
        '<button type="button" class="cf-look-pill" data-a="cfInspect" data-k="kboy">Tap to look \u203a</button></div>';
      h += '<div class="cf-item-row" data-key="ledger"><div class="cf-item-ico">\u2630</div>' +
        '<div class="cf-item-info"><b>Tetsu\u2019s Ledger</b><small>Punk Tetsu\u2019s ledger. Serials, dates, times, amounts, location codes. No names.</small></div>' +
        '<button type="button" class="cf-look-pill" data-a="cfInspect" data-k="ledger">Tap to look \u203a</button></div>';
      h += '</div>';
      if (W.cfInspect) h += cfKeyInspectHtml(W.cfInspect);
      h += '<div class="cf-ro-foot">Read-only bag \u2014 key items are used by the story.</div>';
      return h;
    };
    phItems = phBag;

    /* ---------- F. Collector's Folio Saves Screen (17) ---------- */
    phSavesScreen = function () {
      var live = null;
      try { live = slotRead(0); } catch (e) {}
      var liveSum = live ? slotSum(live) : null;
      var chLbl = (live && (live.chapter | 0) >= 2) ? 'Chapter Two' : 'Chapter One';
      var whoLbl = (live && live.act === 'aoi') ? 'Aoi' : 'Ryo';
      var wins = (live && (live.wins | 0)) || (SAVE && (SAVE.wins | 0)) || 0;
      var liveFace = typeof faceCss === 'function' ? faceCss((live && live.act === 'aoi') ? 'aoi' : 'ryo', 64) : '';
      var h = '<div class="cf-saves-hd-row"><span style="font:700 11px Cinzel,serif;letter-spacing:1.6px;color:#E6D3AD">CHECKPOINTS &amp; SLOTS</span>' +
        '<button type="button" class="cf-btn-dark" style="padding:7px 12px;font:700 11px Cinzel,serif;letter-spacing:1.2px" data-a="sbackup">BACKUP</button></div>';
      /* AUTO-SAVE [LIVE] card */
      h += '<div class="cf-save-card live">' +
        '<div class="cf-save-port" style="' + liveFace + '"></div>' +
        '<div class="cf-save-mid">' +
          '<div class="cf-save-ttl"><b>AUTO-SAVE</b><span class="cf-badge-live">LIVE</span></div>' +
          '<span class="cf-fresh">' + phEsc(cfFreshness()) + '</span>' +
          '<span class="cf-save-loc">' + phEsc(chLbl + ' \u00b7 ' + cfRoomLabel(live || SAVE)) + '</span>' +
          '<div class="cf-save-chips"><span>' + whoLbl + '</span><span>' + wins + ' wins</span></div>' +
          '<span class="cf-save-time">The game you are playing. Saves at checkpoints.</span>' +
        '</div>' +
        '<div class="cf-save-acts"><button type="button" data-a="sload" data-slot="0"' + (liveSum && !liveSum.bad ? '' : ' disabled') + '>Reload</button></div></div>';
      /* Manual Slots 1-3 [FILE] */
      for (var i = 1; i <= SLOTS; i++) {
        var o = null, s = null;
        try { o = slotRead(i); s = slotSum(o); } catch (eS) {}
        if (s && !s.bad && o) {
          var sFace = typeof faceCss === 'function' ? faceCss(o.act === 'aoi' ? 'aoi' : 'ryo', 64) : '';
          var sTime = o.svT ? new Date(o.svT).toLocaleString() : '';
          h += '<div class="cf-save-card">' +
            '<div class="cf-save-port" style="' + sFace + '"></div>' +
            '<div class="cf-save-mid">' +
              '<div class="cf-save-ttl"><b>SLOT ' + i + '</b><span class="cf-badge-file">FILE</span></div>' +
              '<span class="cf-save-loc">' + phEsc(((o.chapter | 0) >= 2 ? 'Chapter Two' : 'Chapter One') + ' \u00b7 ' + cfRoomLabel(o)) + '</span>' +
              '<div class="cf-save-chips"><span>' + (o.act === 'aoi' ? 'Aoi' : 'Ryo') + '</span><span>' + (o.wins | 0) + ' wins</span></div>' +
              (sTime ? '<span class="cf-save-time">' + phEsc(sTime) + '</span>' : '') +
            '</div>' +
            '<div class="cf-save-acts"><button type="button" class="pri" data-a="sload" data-slot="' + i + '">Load</button>' +
              '<button type="button" data-a="ssave" data-slot="' + i + '">Save</button>' +
              '<button type="button" class="del" data-a="sdel" data-slot="' + i + '" aria-label="Delete slot ' + i + '">Delete</button></div></div>';
        } else {
          h += '<div class="cf-save-card">' +
            '<div class="cf-save-port">+</div>' +
            '<div class="cf-save-mid"><div class="cf-save-ttl"><b>SLOT ' + i + '</b></div><span class="cf-save-time">Empty slot</span></div>' +
            '<div class="cf-save-acts"><button type="button" class="pri" data-a="ssave" data-slot="' + i + '">New save</button></div></div>';
        }
      }
      /* OLDER AUTOSAVES (2 rolling checkpoint backups, Load only) */
      var ckList = cfCheckpointList().filter(function (c) { return c.kind === 'older'; });
      h += '<div class="cf-sec-rule">OLDER AUTOSAVES</div>';
      if (!ckList.length) {
        h += '<div class="cf-save-card older"><div class="cf-save-mid"><span class="cf-save-time">Older checkpoint autosaves appear here automatically as you reach new rooms and bosses (Load only).</span></div></div>';
      } else {
        ckList.forEach(function (ck) {
          var oFace = typeof faceCss === 'function' ? faceCss((ck.raw && ck.raw.act === 'aoi') ? 'aoi' : 'ryo', 64) : '';
          var oTime = ck.ts ? new Date(ck.ts).toLocaleString() : '';
          h += '<div class="cf-save-card older">' +
            '<div class="cf-save-port" style="' + oFace + '"></div>' +
            '<div class="cf-save-mid">' +
              '<div class="cf-save-ttl"><b>' + phEsc(ck.label) + '</b><span class="cf-badge-older">OLDER</span></div>' +
              '<span class="cf-why">' + phEsc(ck.why) + '</span>' +
              '<span class="cf-save-loc">' + phEsc(((ck.raw && (ck.raw.chapter | 0) >= 2) ? 'Chapter Two' : 'Chapter One') + ' \u00b7 ' + ck.room) + '</span>' +
              (oTime ? '<span class="cf-save-time">' + phEsc(oTime) + '</span>' : '') +
            '</div>' +
            '<div class="cf-save-acts"><button type="button" class="pri" data-a="cfLoadOlder" data-older="' + ck.slot + '">Load</button></div></div>';
        });
      }
      h += '<div class="cf-ro-foot">Loading a slot replaces the auto-save. Deleting a slot never touches the game you are playing. Older autosaves are backups: Load only.</div>';
      return h;
    };


    /* v6.7.26 Item 4: Saves screen inline confirmation modal (Ernest-approved mockup, Issue #9 8063625752) */
    function svModalCss() {
      if (document.getElementById('svModalCss')) return;
      var st = document.createElement('style'); st.id = 'svModalCss';
      st.textContent = '#svModal{position:fixed;inset:0;z-index:1200;display:flex;align-items:center;justify-content:center;background:rgba(8,7,6,0.70);padding:18px}' +
        '#svModal .svm-card{position:relative;width:min(330px,92vw);background:#14120f;border:2px solid #8c764e;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(140,118,78,.35),0 14px 36px rgba(0,0,0,.7);padding:20px 18px 16px;text-align:center;color:#e8dcc0}' +
        '#svModal .svm-title{margin:0 0 10px;font:700 17px Cinzel,Georgia,serif;letter-spacing:2px;text-transform:uppercase;color:#e6d3ad}' +
        '#svModal .svm-rule{display:flex;align-items:center;gap:8px;margin:0 6px 12px}#svModal .svm-rule i{flex:1;height:1px;background:linear-gradient(90deg,transparent,#8c764e,transparent)}#svModal .svm-rule b{width:6px;height:6px;background:#8c764e;transform:rotate(45deg)}' +
        '#svModal .svm-body{margin:0 0 16px;font:500 13.5px Georgia,serif;line-height:1.45;color:#d8ccb0}' +
        '#svModal .svm-acts{display:flex;gap:10px}#svModal .svm-acts button{flex:1;min-height:44px;border-radius:8px;font:700 13px Cinzel,Georgia,serif;letter-spacing:1.2px;text-transform:uppercase;cursor:pointer}' +
        '#svModal .svm-cancel{background:#1d1a16;border:1.5px solid #6f5f42;color:#d8ccb0}' +
        '#svModal .svm-go{background:#eadebe;border:1.5px solid #eadebe;color:#1a140c}' +
        '#svModal .svm-go.danger{background:#701a24;border-color:#b23e4a;color:#fae8e8}';
      document.head.appendChild(st);
    }
    function svModalClose() { var m = document.getElementById('svModal'); if (m && m.parentNode) m.parentNode.removeChild(m); }
    function svModal(title, body, yesLabel, danger, onYes) {
      svModalClose(); svModalCss();
      var m = document.createElement('div'); m.id = 'svModal';
      m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      m.innerHTML = '<div class="svm-card"><h2 class="svm-title"></h2><div class="svm-rule"><i></i><b></b><i></i></div><p class="svm-body"></p>' +
        '<div class="svm-acts"><button type="button" class="svm-cancel">Cancel</button><button type="button" class="svm-go' + (danger ? ' danger' : '') + '"></button></div></div>';
      m.querySelector('.svm-title').textContent = title;
      m.querySelector('.svm-body').textContent = body;
      m.querySelector('.svm-go').textContent = yesLabel;
      function back(ev) { if (ev) ev.stopPropagation(); try { AU.play('ui_back'); } catch (eB) {} svModalClose(); }
      m.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
      m.addEventListener('click', function (ev) { ev.stopPropagation(); if (ev.target === m) back(ev); });
      m.querySelector('.svm-cancel').onclick = back;
      m.querySelector('.svm-go').onclick = function (ev) { ev.stopPropagation(); try { AU.play('ui_sel'); } catch (eS) {} svModalClose(); onYes(); };
      (document.getElementById('wpause') && document.getElementById('wpause').classList.contains('on') ? document.getElementById('wpause') : document.body).appendChild(m);
      try { ev('world:saves:modal:' + title); } catch (eE) {}
    }
    function svSlotName(sl, o) {
      var loc = '';
      try { loc = ((o && (o.chapter | 0) >= 2) ? 'Chapter Two' : 'Chapter One') + ' \u00b7 ' + cfRoomLabel(o || SAVE); } catch (e) {}
      return (sl === 0 ? 'Auto-save' : 'Slot ' + sl) + (loc ? ' (' + loc + ')' : '');
    }

    /* ---------- G. Collector's Folio Settings (13-16) with 4 Tabs + Dynamic Version ---------- */
    if (typeof phRenderSet === 'function') {
      var _cfRenderSet0 = phRenderSet;
      phRenderSet = function () {
        var box = document.getElementById('setBody') || document.querySelector('#wpause .pbody');
        _cfRenderSet0.apply(this, arguments);
        try {
          var host = document.querySelector('#wpause.set') || document.getElementById('settings');
          if (!host) return;
          /* Ensure dynamic Version line always reads window.FFF_BUILD (never hardcoded) */
          var verBtn = host.querySelector('.set-ver');
          if (verBtn && typeof phVerText === 'function') {
            verBtn.textContent = 'Version ' + phVerText() + ' \u00b7 build ' + String(window.FFF_BUILD || '') + ' \u00b7 Tap to copy';
          }
          /* Ensure Tutorial Pop-Ups helper copy matches locked spec */
          host.querySelectorAll('.set-row').forEach(function (row) {
            var b = row.querySelector('b'), sm = row.querySelector('small');
            if (b && /tip|tutorial/i.test(b.textContent || '')) {
              b.textContent = 'Tutorial Pop-Ups';
              if (sm) sm.textContent = 'Show tutorial cards as you learn new mechanics';
            }
            if (b && /auto.?run/i.test(b.textContent || '')) {
              row.classList.add('cf-hide-phone');
            }
          });
          /* Remove any NG+ button from Settings */
          host.querySelectorAll('[data-a="ngplus"]').forEach(function (el) { el.remove(); });
        } catch (eSet) {}
      };
    }

    /* ---------- H. Collector's Folio Codex (09-12) 6-Tab Uniform Header ---------- */
    if (typeof v630CxTabs === 'function') {
      var _cfCxTabs0 = v630CxTabs;
      v630CxTabs = function (on) {
        var tabs = [
          ['cast', 'People'],
          ['foes', 'Enemies'],
          ['places', 'Places'],
          ['food', 'Items'],
          ['tech', 'Skills'],
          ['how', 'Tutorials']
        ];
        return '<div class="cf-tabs cf-tabs-6 cxtabs" role="tablist">' + tabs.map(function (t) {
          var act = (on === t[0]) || (t[0] === 'cast' && on === 'stu') || (t[0] === 'food' && on === 'gear');
          return '<button type="button" role="tab" data-a="cxcat" data-s="' + t[0] + '"' + (act ? ' class="on" aria-selected="true"' : '') + '>' + t[1] + '</button>';
        }).join('') + '</div>';
      };
    }

    /* ---------- I. Wire New Clicks & Pause Tabs Cleanly ---------- */
    var _cfTitle0 = phTitle;
    phTitle = function (tab) {
      if (tab === 'bag') return 'Items';
      if (tab === 'saves') return 'Saves';
      if (tab === 'set') return 'Settings';
      if (tab === 'codex') return 'Codex';
      return _cfTitle0.apply(this, arguments);
    };
    var _cfBody0 = phBody;
    phBody = function (tab) {
      if (tab === 'saves') return phSavesScreen();
      return _cfBody0.apply(this, arguments);
    };
    /* v6.7.14: Title Screen confirmation modal (Ernest-approved concept) + ~300 ms fade to black, audio fade-out, fresh reload (localStorage untouched) */
    function cfTitleAskClose() {
      var m = document.getElementById('cfTitleModal'); if (m && m.parentNode) m.parentNode.removeChild(m);
      document.removeEventListener('keydown', cfTitleAskKey, true);
    }
    function cfTitleAskKey(e) { if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); cfTitleAskClose(); } }
    function cfTitleAsk() {
      if (document.getElementById('cfTitleModal') || document.getElementById('cfTitleFade')) return;
      var m = document.createElement('div'); m.id = 'cfTitleModal';
      m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'cfTitleModalT');
      m.innerHTML = '<div class="ctm-card">' +
        '<h2 class="ctm-title" id="cfTitleModalT">Return to Title Screen?</h2>' +
        '<div class="ctm-rule"><i></i><b></b><i></i></div>' +
        '<p class="ctm-body">Unsaved progress will be lost.</p>' +
        '<div class="ctm-acts"><button type="button" class="ctm-cancel">Cancel</button><button type="button" class="ctm-go">Return to Title</button></div></div>';
      m.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
      m.addEventListener('click', function (ev) { ev.stopPropagation(); if (ev.target === m) cfTitleAskClose(); });
      m.querySelector('.ctm-cancel').onclick = function (ev) { ev.stopPropagation(); try { if (root.AUDIO && root.AUDIO.play) root.AUDIO.play('ui_back'); } catch (eS) {} cfTitleAskClose(); };
      m.querySelector('.ctm-go').onclick = function (ev) { ev.stopPropagation(); try { if (root.AUDIO && root.AUDIO.play) root.AUDIO.play('ui_sel'); } catch (eS) {} cfTitleGo(); };
      document.body.appendChild(m);
      document.addEventListener('keydown', cfTitleAskKey, true);
      try { m.querySelector('.ctm-cancel').focus({ preventScroll: true }); } catch (eF) {}
    }
    function cfTitleAudioOut(ms) {
      var A = root.AUDIO && root.AUDIO.st;
      try { if (A && A.ctx && A.mus) { var t = A.ctx.currentTime, g = A.mus.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + ms / 1000); } } catch (eA) {}
      try { document.querySelectorAll('audio,video').forEach(function (el) { try { var v0 = el.volume, t0 = performance.now(); (function step() { var k = Math.min(1, (performance.now() - t0) / ms); try { el.volume = v0 * (1 - k); } catch (eV) {} if (k < 1) requestAnimationFrame(step); })(); } catch (eE) {} }); } catch (eQ) {}
      setTimeout(function () {
        try { if (root.AUDIO && root.AUDIO.music) root.AUDIO.music(null); } catch (eM) {}
        try { if (root.AUDIO && root.AUDIO.stopAll) root.AUDIO.stopAll(); } catch (eS) {}
        try { document.querySelectorAll('audio,video').forEach(function (el) { try { el.pause(); } catch (eP) {} }); } catch (eQ2) {}
      }, Math.max(0, ms - 20));
    }
    function cfTitleGo() {
      if (document.getElementById('cfTitleFade')) return;
      /* v6.7.14: keep the confirmation card under the fade so the Menu never flashes before the ~300 ms fade to black */
      var f = document.createElement('div'); f.id = 'cfTitleFade'; document.body.appendChild(f);
      void f.offsetWidth; f.classList.add('on');
      cfTitleAudioOut(300);
      setTimeout(function () { try { window.location.reload(); } catch (eR) { window.location.href = window.location.href; } }, 340);
    }

    var _cfClicks0 = phClicks;
    phClicks = function (o, tab) {
      _cfClicks0.apply(this, arguments);
      if (!o) return;
      var _cfTap = function () { try { if (root.AUDIO && root.AUDIO.play) root.AUDIO.play('ui_sel'); } catch (eS) {} };
      var _cfBack = function () { try { if (root.AUDIO && root.AUDIO.play) root.AUDIO.play('ui_back'); } catch (eS) {} };
      o.querySelectorAll('[data-a="go"][data-s="binder"]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); e.preventDefault(); _cfTap();
          if (root.FFF_SS_BINDER && root.FFF_SS_BINDER.open) root.FFF_SS_BINDER.open({ from: 'menu' });
        };
      });
      o.querySelectorAll('[data-a="cfCodex"]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); e.preventDefault(); _cfTap();
          var cid = b.dataset.cx || '';
          W.phBack = 'player';
          pause('codex');
          if (cid && window.CX2 && typeof window.CX2.openRow === 'function') {
            window.CX2.openRow(cid);
          }
        };
      });
      o.querySelectorAll('[data-a="totitle"]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); _cfTap();
          cfTitleAsk(); /* v6.7.14: confirm first, then fade to black and reload fresh */
        };
      });
      o.querySelectorAll('[data-a="cfItab"]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); _cfTap();
          W.cfItemTab = b.dataset.s || 'heal';
          W.cfInspect = '';
          pause('bag');
        };
      });
      o.querySelectorAll('[data-a="cfInspect"]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); _cfTap();
          W.cfInspect = b.dataset.k || '';
          pause('bag');
        };
      });
      o.querySelectorAll('[data-a="cfCloseInspect"]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); _cfBack();
          W.cfInspect = '';
          pause('bag');
        };
      });
      o.querySelectorAll('[data-a="ssave"]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); _cfTap();
          var sl = parseInt(b.dataset.slot, 10);
          if (!(sl >= 1 && sl <= SLOTS && typeof slotWrite === 'function')) return;
          var occ = null; try { occ = slotRead(sl); } catch (eO) {}
          var doSave = function () { slotWrite(sl); pause('saves'); };
          if (occ && !occ.bad) svModal('Overwrite Slot ' + sl + '?', svSlotName(sl, occ) + ' will be replaced by the game you are playing.', 'Overwrite', false, doSave);
          else doSave(); /* empty slot: New save goes straight in */
        };
      });
      o.querySelectorAll('[data-a="sload"]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); _cfTap();
          var sl = parseInt(b.dataset.slot, 10);
          if (typeof slotLoad !== 'function') return;
          var o0 = null; try { o0 = slotRead(sl); } catch (eO) {}
          if (!o0 || o0.bad) return;
          svModal(sl === 0 ? 'Reload Auto-Save?' : 'Load Slot ' + sl + '?', svSlotName(sl, o0) + '. Unsaved progress since your last checkpoint will be lost.', sl === 0 ? 'Reload' : 'Load', false, function () { slotLoad(sl); });
        };
      });
      o.querySelectorAll('[data-a="sdel"]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); _cfTap();
          var sl = parseInt(b.dataset.slot, 10);
          if (!(sl >= 1 && sl <= SLOTS)) return;
          var od = null; try { od = slotRead(sl); } catch (eO) {}
          svModal('Delete Slot ' + sl + '?', svSlotName(sl, od) + ' will be permanently erased. This cannot be undone.', 'Delete', true, function () {
            try { localStorage.removeItem(slotKey(sl)); toast('Deleted slot ' + sl + '.'); } catch (eD) {}
            pause('saves');
          });
        };
      });
      o.querySelectorAll('[data-a="cfLoadOlder"]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); _cfTap();
          var n = parseInt(b.dataset.older, 10);
          svModal('Load Older Auto-Save?', 'Older autosave ' + n + '. Unsaved progress since your last checkpoint will be lost.', 'Load', false, function () {
            if (typeof svPickAuto === 'function' && svPickAuto(n)) {
              toast('Loaded older autosave ' + n + '.');
              pause('saves');
            }
          });
        };
      });
      if (tab === 'saves' && typeof svCodeBind === 'function') {
        try { svCodeBind(); } catch (eCb) {}
      }
    };
    /* Route pause('saves') through phShell('saves') and ensure #settings never lingers over #wpause */
    var _cfPause0 = pause;
    pause = function (tab) {
      if (tab !== 'set') {
        var stEl = document.getElementById('settings');
        if (stEl && stEl.classList.contains('on')) {
          stEl.classList.remove('on');
          var wEl = document.getElementById('world');
          if (wEl) wEl.classList.add('on');
        }
      }
      if (tab === 'saves') { phShell('saves'); return; }
      return _cfPause0.apply(this, arguments);
    };

    /* Expose small inspection helper for tests */
    root.FFF_FOLIO = {
      version: '3c',
      activeTabBg: '#E6D3AD',
      activeTabInk: '#181512',
      open: function (tab) { pause(tab || 'home'); },
      openKeyInspect: function (k) { W.cfItemTab = 'key'; W.cfInspect = k || 'kboy'; pause('bag'); },
      openNGPlusFromTitle: function () { if (typeof v640NgOpen === 'function') v640NgOpen(false); }
    };
  } catch (eCF) {
    if (root.console) console.warn('GG289_COLLECTORS_FOLIO init:', eCF);
  }
})();
/* GG289_COLLECTORS_FOLIO_END */

