/* v6566-handheld (GGD-93, Erik pt623u): the Kitsune BOY handheld. Chapter One side quest + six walk-up challengers + a menu tab.
 * Arai Sota (On-Call Room, Nurse's Hallway; v6568-staffroom) gives the quest after the Library; the handheld sits in the annex Print Room paper cabinet (sun1-faculty; the Staff Room confiscation box holds the note pointing there) (was: a desk in the new
 * Staff Room, now the On-Call Room). Walk up to a gold-ringed Talk bubble (handheld badge) to play one
 * Shonen Showdown match on the handheld's green LCD. A first win vs a new player gives your fighter 1/4 star (4 quarters = a star,
 * all stats up); all six fighters are playable from the start (v6568-hhsp; idea for later: a Ch3 unlock); rematch bets (v6567) move yen between Ryo and the challenger's finite purse. Beat the five, the fifth names Glitch
 * Kono (Storehouse Showers, v6.5.67); beating him (after the confrontation scene, v6568-cheats) gives the DOUBLE SHOT cheat (one early SUPER a match) and a passing rumor (v6568-hhch2: no journal lead in Chapter One). Menu > More > Handheld: VS CPU
 * practice anytime, rivals, the cheat pocket (one cheat, loads on start). Banter: BANTER.md as approved (tools/hh/hh_banter.js).
 * The handheld overlay runs its own rAF only while open and freezes the world layers like the Game Center cabinets. */
(function () {
  try {
  /*@@BANTER@@*/
  var HHA = function () { return root.FFF_S2ARC || null; };
  var HH_FIG = { ryo: 'Kaze Tenma', aoi: 'Blue Lotus', masa: 'The Ronin', nails: 'Masque', goda: 'Ironclad', jin: 'Long Fang' }; /* v6568-hhsp renamed nails / goda / jin (see tools/hhsp/NOTES.md); ids unchanged so saves keep working */
  var HH_FORDER = ['ryo', 'aoi', 'masa', 'nails', 'goda', 'jin'];
  var HH_ORDER = ['sota', 'rin', 'kaito', 'haru', 'yuto', 'glitch'];
  /* v6567-hh rematch wagers (Erik t673u): each challenger carries a finite purse ("<Name>'s money"). Winning a bet takes the stake out of it, losing puts it back
   * (never above the max), no bet pays nothing. No refill inside a chapter; HH_PURSE_NEXT is the next-chapter reset, TODO and deliberately NOT active. NG+ = a fresh SAVE.hh = full purses. */
  var HH_PURSE = { sota: 12, rin: 18, kaito: 20, haru: 22, yuto: 22, glitch: 30 };
  var HH_CAP = { sota: 3, rin: 3, kaito: 3, haru: 3, yuto: 3, glitch: 5 };
  var HH_PURSE_NEXT = null; /* TODO(next chapter): { sota: .., ... } applied once when the next chapter starts; null = not active */
  var HH_SHORT = { sota: 'Sota', rin: 'Rin', kaito: 'Kaito', haru: 'Haru', yuto: 'Yuto', glitch: 'Glitch' };
  var HH_BETQ = { sota: 'Okay. Lunch money on it. Small.', rin: 'Whisper a number. Loser pays.', kaito: 'Stakes? Winner takes the tip jar.',
    haru: 'Vending-machine money, then. How many coins?', yuto: 'Yen on the line? Loser buys lunch.', glitch: 'Cash makes it honest. Name your number.' };
  /* where / who. at, talk: dungeon room px (lw for the library); fa: facing; seat: [sheet, row] for the seated pair */
  var HH_CH = {
    /* v6568-staffroom (GGD-107): Sota sits on the On-Call Room sofa (nurse-side room); Rin / Haru / Kaito / Yuto each have their own room off the Nurse's Hallway */
    sota: { n: 'Arai Sota', npc: 's_boy', mb: 'mb_lib', room: 'oncall', id: 'hstaff', where: 'Nurse\u2019s Hallway \u00b7 On-Call Room', f: 'aoi', st: 1, seat: ['lshp_boy_sit', 2], art: 'dl_boy_sit', at: [255, 532],
      q: 'You found one too? Okay, quick match. Loser buys my soda.' },
    rin: { n: 'Ueda Rin', npc: 's_pony', mb: 'mb_lib', room: 'c1a', id: 'c1a', where: 'Nurse\u2019s Hallway \u00b7 Class 1-A', f: 'masa', st: 1.25, seat: ['lshp_pony_sit', 2], art: 'dl_pony_sit', at: [626, 356], tk: [530, 372],
      q: 'Sound off, volume down. Librarian rules. Now hand me a fighter.' },
    kaito: { n: 'Fujii Kaito', npc: 'art_stu', mb: 'mb_art', room: 'cmus', id: 'cmus', where: 'Nurse\u2019s Hallway \u00b7 Music Room', f: 'nails', st: 1.5, at: [236, 410], fa: Math.PI / 2,
      q: 'You got us out. I\u2019ll pay you back with a beating. Kidding.' },
    haru: { n: 'Taniguchi Haru', npc: 'cafe_stu', mb: 'mb_lib', room: 'c1b', id: 'c1b', where: 'Nurse\u2019s Hallway \u00b7 Class 1-B', f: 'goda', st: 1.75, at: [480, 470], fa: Math.PI / 2,
      q: 'Ironclad hits like a vending machine. Want to feel it?' },
    yuto: { n: 'Sakai Yuto', npc: 'yuto', mb: 'mb_field', room: 'train', id: 'train', where: 'Nurse\u2019s Hallway \u00b7 Training Room', f: 'ryo', st: 2, at: [130, 560], fa: 0,
      q: 'Kaze Tenma versus Kaze Tenma. Let\u2019s see who plays him better.' },
    glitch: { n: 'Glitch K\u014dno', npc: 'glitch', dg: 'field', mb: 'mb_field', room: 'showers', id: 'sf_showers', where: 'Storehouse \u00b7 Showers', f: 'jin', st: 2, at: [880, 250], /* v6.5.67 (Erik t641u): behind the stall wall in the Showers, so his banter fits */ seat: ['lshp_boy_sit', 2], art: 'dl_boy_sit', cheat: 1,
      q: 'So you finished the list. Long Fang. And I don\u2019t play fair.' }
  };
  /* v6568-staffroom (Erik t914u / t919u): every Ch1 challenger talks normally first. Until Sota's quest is done (h.taught) that is ALL they do:
   * no gold ring, no Play. After it: the same chat line, then the Play dialog (C.q is the pre-match game talk). */
  var HH_CHAT = {
    rin: [['s_pony', 'Classroom\u2019s quieter than the library now. Nobody reads aloud in here.'], ['s_pony', 'I keep sitting where I sat before. Habit, I guess.']],
    kaito: [['art_stu', 'Music room has better light than the Print Studio. Don\u2019t tell the art teacher.'], ['art_stu', 'That piano key still hums. I\u2019m trying to draw the sound.']],
    haru: [['cafe_stu', 'Vending machine by the nurse ate two of my coins. Bad day for coins.'], ['cafe_stu', 'Class 1-B. Nobody\u2019s taking attendance, so I\u2019m always on time.']],
    yuto: [['yuto', 'Bag work. If I keep my hands busy, I don\u2019t hear the hum.'], ['yuto', 'The mat\u2019s free if you want to train. I\u2019m just warming up.']],
    glitch: [['glitch', '...'], ['glitch', 'You\u2019re standing in my light.']],
    sota: [['s_boy', 'Thanks again. Seriously. My thumbs missed this.']] };
  function hhTaught() { var h = SAVE.hh; return !!(h && h.taught); }
  /* ======================= v6568-hhch2: town customers, second chapter (Erik pt688u) =======================
   * Five regulars in the town shops of the second chapter, real talkable NPCs exactly like the Chapter One challengers: walk-up, name plate, their own portrait, the money
   * strip, Play / Not now (+ Talk for banter), rematch bets, first win = +1/4 star. Each has an own sprite (tools/hhch2/specs.py), an own bust
   * (tools/hhch2/paint_busts.py) and an own way of playing one of the six fighters (C.ai -> s2arc_fight aiStyle; the CPU level is the usual formula).
   * Each first win drops one piece of the arcade-tournament rumor; after three, the Regular at the Neon Game Center starts "The Arcade Tournament". */
  var HH_ORDER2 = ['mayu', 'gen', 'koji', 'dash', 'hayami', 'emi'];
  function hhC2st() { try { return c2S(); } catch (e) { return { e: {}, q: {} }; } }
  function hhP6() { return root.FFF_S2P6 || null; }
  Object.assign(HH_PURSE, { mayu: 25, gen: 30, koji: 32, dash: 26, hayami: 35, emi: 30 });
  Object.assign(HH_CAP, { mayu: 3, gen: 3, koji: 3, dash: 3, hayami: 3, emi: 3 });
  Object.assign(HH_SHORT, { mayu: 'Mayu', gen: 'Gen', koji: 'K\u014dji', dash: 'Dash', hayami: 'Hayami', emi: 'Emi' });
  Object.assign(HH_BETQ, { mayu: 'Coffee money. Small stakes, clean lines.', gen: 'Dango money on it. Loser buys the box.', koji: 'Expense it. I mean\u2026 a small bet. Very small.',
    dash: 'Tip money, fast. Name it.', hayami: 'A drink\u2019s worth. Ponta keeps the tab honest.', emi: 'Booth money. Loser buys the next song.' });
  /* at = feet (room px), talk = where Ryo stands, th = tag height, sit = seated (legs clipped like the Kissa customers), k = sprite scale */
  HH_CH.mayu = { ch: 2, n: 'Hoshino Mayu', npc: 'hc2_mayu', pre: 'hc2_mayuY', base: 'npc_clerk', k: 1.04, id: 'c2_gekko', where: 'Kissa Gekko \u00b7 corner table', f: 'aoi', st: 2.25, ai: 'zoner', style: 'Zoner: keeps away, fires from range',
    at: [350, 676], fa: Math.PI / 2, sit: 1, talk: [350, 752], th: 92,
    cond: function () { var S = hhC2st(), n = (S.e || {}).n13; return ['paid', 'exch', 'look', 'done'].indexOf(n) >= 0 || (S.q || {}).cq2_n_tin === 9; },
    q: 'You keep looking at my handheld. Blue Lotus, keep-away. Want to get drawn into a corner?',
    walk: [['hc2_mayu', 'I sketch everyone who sits in here. You two make a good silhouette. Ready?'], ['aoi', 'She plays keep-away. Close the gap, don\u2019t chase.']],
    chat: [[['hc2_mayu', 'Gekko lets me sit here all night on one blend. I draw the regulars. You\u2019re in the book now.'], ['ryo', 'Give me a stronger jaw.']],
      [['hc2_mayu', 'Blue Lotus is all about space. Make them walk into it. It\u2019s just composition.'], ['aoi', 'She\u2019s not wrong.']],
      [['hc2_mayu', 'The deadline\u2019s at six a.m. So, obviously, I\u2019m playing handheld.']]],
    first: [['hc2_mayu', 'Ugh. You cut straight through my whole layout.']], rem: [['hc2_mayu', 'Fine. I\u2019m drawing you with a worse haircut.']], loss: [['hc2_mayu', 'Space wins. Come back when you can close a gap.']] };
  HH_CH.gen = { ch: 2, n: 'Ishida Gen', npc: 'hc2_gen', pre: 'hc2_genY', base: 'npc_fence2', k: 1.1, id: 'c2_nq_waga', where: 'Chiyo Wagashi \u00b7 by the steamer', f: 'goda', st: 2.5, ai: 'grapple', style: 'Grappler: walks you down and throws',
    at: [1010, 690], fa: Math.PI / 2, talk: [1010, 770], th: 112,
    cond: function () { var S2 = root.FFF_S2; return !!((S2 && S2.qDone && S2.qDone()) || (hhC2st().q || {}).cq2_s2_waga === 9); },
    q: 'Lunch is dango and one round. Ironclad. I grab, I throw, I eat. You in?',
    walk: [['hc2_gen', 'Chiyo\u2019s anko is the only reason I survive the site. Let\u2019s go, kid.'], ['ryo', 'He grabs. Don\u2019t stand next to him doing nothing.']],
    chat: [[['hc2_gen', 'Since you two ran the punks out, I can buy sweets without paying a toll. I owe you a dango.']],
      [['hc2_gen', 'Thirty years pouring concrete. Grabbing is honest work.']],
      [['hc2_gen', 'Don\u2019t tell my wife about the second box. Or the handheld.'], ['aoi', 'Our lips are sealed.']]],
    first: [['hc2_gen', 'Ha! You threw ME around. Good hands, kid.']], rem: [['hc2_gen', 'Again! Ha. My knees are done.']], loss: [['hc2_gen', 'Got you! That\u2019s a site lift. Bend the knees next time.']] };
  HH_CH.koji = { ch: 2, n: 'Nakamura K\u014dji', npc: 'hc2_koji', pre: 'hc2_kojiY', base: 'kenta', k: 1.08, id: 'c2_nq_udon', where: 'Kitsune Udon \u00b7 the booth', f: 'masa', st: 2.5, ai: 'turtle', style: 'Turtle: blocks, waits, punishes',
    at: [954, 610], fa: 0, sit: 1, talk: [880, 640], th: 92,
    cond: function () { return true; },
    q: 'My lunch break got moved to nine p.m. One match. The Ronin waits. You\u2019ll get bored first.',
    walk: [['hc2_koji', 'Spreadsheets all day, then this. Blocking is the only thing I\u2019m good at.'], ['aoi', 'He turtles. Let him swing, then punish.']],
    chat: [[['hc2_koji', 'Oda-san keeps this booth for me. Same kitsune udon since the day I was hired.']],
      [['hc2_koji', 'My boss plays too. I let him win. Not you, though.']],
      [['hc2_koji', 'Patience is free. Mistakes cost. That\u2019s the job, and it\u2019s the game.']]],
    first: [['hc2_koji', 'You waited me out. Nobody waits me out.']], rem: [['hc2_koji', 'I\u2019ll file that under lessons learned.']], loss: [['hc2_koji', 'You swung first. Everybody swings first.']] };
  HH_CH.dash = { ch: 2, n: 'Sugimoto \u201cDash\u201d Daisuke', npc: 'hc2_dash', pre: 'hc2_dashY', base: 'informant', k: 1.08, id: 'c2_j6_ramen', where: 'Ramen Kitsuneya \u00b7 at the counter', f: 'jin', st: 2.75, ai: 'rush', style: 'Rushdown: never stops coming',
    at: [300, 452], fa: Math.PI / 2, talk: [300, 530], th: 112,
    cond: function () { var P6 = hhP6(); if (!P6) return false; try { return P6.ORDER.indexOf(P6.stg()) >= 1 || !!P6.qDone(); } catch (e) { return false; } },
    q: 'Two minutes till my next drop. Long Fang, full throttle. Keep up?',
    walk: [['hc2_dash', 'Night shift, no brakes. Quick, my noodles are getting soggy.'], ['ryo', 'He rushes. Block, then hit back.']],
    chat: [[['hc2_dash', 'After you knocked those suits out, Tetsuo started feeding the riders for free. Best stop on my route.']],
      [['hc2_dash', 'I deliver to every arcade on the strip. I hear everything.']],
      [['hc2_dash', 'Long Fang\u2019s like the bike. Lean in and don\u2019t look back.']]],
    first: [['hc2_dash', 'Whoa. You actually blocked that? Nobody blocks that.']], rem: [['hc2_dash', 'Okay, okay. I\u2019m late anyway.']], loss: [['hc2_dash', 'Too slow! Gotta go, gotta go.']] };
  HH_CH.hayami = { ch: 2, n: 'Hayami Sh\u016bz\u014d', npc: 'hc2_hayami', pre: 'hc2_hayamiY', base: 'npc3_net', k: 1.08, id: 'c2_j6_izak', where: 'Izakaya Tanuki \u00b7 his table', f: 'ryo', st: 3, ai: 'counter', style: 'Counter-puncher: blocks, then answers',
    at: [1075, 640], fa: Math.PI / 2, sit: 1, talk: [1075, 742], th: 92,
    cond: function () { return true; },
    pre1: [['j6_ponta', 'Hayami-san. I keep telling you, my regulars are dead.'], ['hc2_hayami', 'Not dead. Pacing myself.'], ['j6_ponta', 'Twenty years of pacing. He used to own the Neon Game Center boards. Go on, kids, he bites.']],
    q: 'Kaze Tenma. I played him when the cabinet was new. Sit. Show me what kids do now.',
    walk: [['hc2_hayami', 'Neon Game Center, nineteen eighty-something. My initials were on every board.'], ['aoi', 'He waits for your mistake. Don\u2019t give him one.']],
    chat: [[['hc2_hayami', 'Ponta pours, I sit. That\u2019s been the arrangement for twenty years.']],
      [['hc2_hayami', 'The Game Center used to be loud. Real crowds. Now it\u2019s the Regular and the kid in the jacket.']],
      [['hc2_hayami', 'Don\u2019t press buttons. Answer them.']]],
    first: [['hc2_hayami', 'Heh. You answered. Been a long time since anyone answered.']], rem: [['hc2_hayami', 'You again. Good. Keeps me awake.']], loss: [['hc2_hayami', 'Patience, kid. The old men always wait.']] };

  HH_CH.emi = { ch: 2, n: 'Sakuraba Emi', npc: 'tn_emi', pre: 'tn_emiY', base: 'npc_clerk', k: 1.04, id: 'c2_j6_kara', where: 'Karaoke Kitsune \u00b7 between sets', f: 'aoi', st: 2.75, ai: 'rush', style: 'Showboat: struts, taunts, then lunges in',
    at: [960, 680], fa: Math.PI / 2, sit: 1, talk: [960, 762], th: 92,
    cond: function () { return true; },
    q: 'Booth 2 is mine after this drink. Blue Lotus, showboat rules. You singing or playing?',
    walk: [['tn_emi', 'Idol practice is a long break between songs. One match. I lunge, you panic.'], ['aoi', 'She telegraphs. Don\u2019t buy the taunt, punish the lunge.']],
    chat: [[['tn_emi', 'Kaede-san lets me sit out here if I don\u2019t belt in the lobby.'], ['ryo', 'Deal. We\u2019ll keep it to the handheld.']],
      [['tn_emi', 'I want my initials on the Sh\u014dnen board. You two have been collecting rumors.'], ['aoi', 'So have you, I take it.']],
      [['tn_emi', 'Next set is a duet I haven\u2019t learned. Hence the handheld.']]],
    first: [['tn_emi', 'Ah! I lunged too early. Again.']], rem: [['tn_emi', 'Encore. I owe the booth a better showing.']], loss: [['tn_emi', 'See? You bought the taunt. I\u2019ll be in Booth 2.']] };
  /* the tournament rumor, one piece per customer beaten (in the order you beat them): who runs it, where, the place, the rule, the prize */
  var HH_RUMOR = [
    'Since you beat me, here\u2019s a rumor: somebody\u2019s putting together a real Sh\u014dnen Showdown tournament. The Regular, they say. The guy who never leaves the cabinets.',
    'Tournament? It\u2019s across town, on the strip. Past the ramen place, under the pink sign.',
    'The Neon Game Center. That\u2019s where the tournament is. Old cabinets, sticky floors. Ask the Regular.',
    'Entry rule\u2019s simple: bring your own handheld, and the regulars have to say you beat them. Real players only.',
    'Prize is a cheat code nobody in town has seen. That\u2019s everything I know.'];
  var HH_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="3" y="0.8" width="6" height="10.4" rx="1.2" fill="#2a1c00"/><rect x="4" y="2" width="4" height="3.4" fill="#9bbc0f"/><rect x="4.1" y="7.6" width="1.8" height=".7" fill="#f2b632"/><rect x="4.65" y="7.05" width=".7" height="1.8" fill="#f2b632"/><circle cx="7.4" cy="8" r=".6" fill="#f2b632"/></svg>';
  function hhEv(k) { try { ev('world:hh:' + k); } catch (e) {} }
  /* ---------- save (SAVE.hh, a key in fresh() so load keeps it) ---------- */
  function hhS() { var h = SAVE.hh; if (!h || typeof h !== 'object') h = SAVE.hh = {};
    if (!h.unl || !h.unl.allv) h.unl = { ryo: 1, aoi: 1, masa: 1, nails: 1, goda: 1, jin: 1, allv: 1 }; /* v6568-hhsp: every fighter from the start; older saves (ryo + beaten owners) migrate here */ if (!h.qs) h.qs = {}; if (!h.beat) h.beat = {}; if (!h.bn) h.bn = []; if (!h.cheats) h.cheats = {}; if (!h.bp) h.bp = {}; if (!h.named) h.named = {}; if (!h.gl) h.gl = {};
    if (!h.sel || !h.unl[h.sel]) h.sel = 'ryo';
    /* v6568-hhch2 save migration: Glitch used to open the journal lead "The Arcade Tournament" (h.lead) in Chapter One. Now he only drops a rumor (h.rumor);
     * the quest (h.tq) starts with the Regular at the Neon Game Center in the second chapter. qs (star quarters) are kept as they are. */
    /* v6568-staffroom old saves: a Sota win = the quest is done; owning the handheld (old Staff Room pickup) or an old tip = quest started with the key */
    if (h.beat && h.beat.sota && !h.taught) { h.taught = 1; h.tip = 1; h.key = 1; h.ann = 1; }
    if ((h.own || h.tip) && !h.key) { h.tip = 1; h.key = 1; if (h.own) h.ann = 1; }
    if (h.lead) { h.rumor = 1; delete h.lead; } if (!h.rum || typeof h.rum !== 'object') h.rum = {}; if (!h.c2) h.c2 = {};
    return h; }
  function hhOwn() { return !!(SAVE.hh && SAVE.hh.own); }
  function hhMax(id) { return HH_PURSE[id] | 0; }
  function hhMoney(id) { var h = hhS(); if (!h.pu || typeof h.pu !== 'object') h.pu = {}; var m = h.pu[id]; if (typeof m !== 'number' || m !== m) m = hhMax(id); return (h.pu[id] = Math.max(0, Math.min(hhMax(id), Math.floor(m)))); }
  function hhBetMax(id, yen) { return Math.max(0, Math.min(HH_CAP[id] | 0, (yen == null ? SAVE.items : yen) | 0, hhMoney(id))); }
  /* settle a stake: win = the stake moves from their money to yours; loss = from yours to theirs, capped at their max. Returns the signed yen change for Ryo. */
  function hhSettle(id, won, wg) { var h = hhS(); wg = wg | 0; if (wg < 1) return 0; var d;
    if (won) { d = Math.min(wg, hhMoney(id)); h.pu[id] = hhMoney(id) - d; SAVE.items = (SAVE.items | 0) + d; }
    else { d = -Math.min(wg, SAVE.items | 0); h.pu[id] = Math.min(hhMax(id), hhMoney(id) - d); SAVE.items = (SAVE.items | 0) + d; }
    save(); try { hud(); } catch (e) {} hhEv('bet:' + id + ':' + (won ? 'w' : 'l') + ':' + d); return d; }
  /* v6568-hhch2 (Erik pt688u): stars cap at 10 (was 5), still +1/4 per first win. Stars 1-5 boost exactly as before (+6% dmg, +6% hp, +4% speed each);
   * each star from 6 to 10 adds half that (+3 / +3 / +2). Chapter One can never pass 5 (six first wins = 1.5 stars), so it is untouched. */
  var HH_STAR_MAX = 10;
  function hhStars(f) { var q = (hhS().qs[f] | 0); return Math.min(HH_STAR_MAX, 1 + Math.floor(q / 4)); }
  function hhQ(f) { var q = (hhS().qs[f] | 0); return hhStars(f) >= HH_STAR_MAX ? 4 : q % 4; }
  function hhStarV(f) { var st = hhStars(f); return st >= HH_STAR_MAX ? HH_STAR_MAX : st + hhQ(f) / 4; } /* stars with quarters, for the display */
  function hhBoost(st) { var k = Math.max(0, st - 1), a = Math.min(k, 4), b = Math.max(0, k - 4); return { k: 1 + 0.06 * a + 0.03 * b, h: 1 + 0.06 * a + 0.03 * b, s: 1 + 0.04 * a + 0.02 * b }; }
  function hhStarTxt(st) { var w = Math.floor(st), r = st - w; return '\u2605' + w + (r >= 0.74 ? '\u00be' : r >= 0.49 ? '\u00bd' : r >= 0.24 ? '\u00bc' : ''); }
  /* v6568-hhsp: star perks live in the fighter engine (FFF_S2ARC.PERKS[id][star - 2] = [name, text, mods]) */
  function hhPerk(f, st) { var A = HHA(), L = A && A.PERKS && A.PERKS[f]; return L && st >= 2 ? L[st - 2] || null : null; }
  function hhPerkHtml(f) { var st = hhStars(f), mx = typeof HH_STAR_MAX === 'number' ? HH_STAR_MAX : 5, cur = hhPerk(f, st), nx = st < mx ? hhPerk(f, st + 1) : null; /* HH_STAR_MAX: the v6568-hhch2 10-star cap */
    return '<em class="pk">' + (cur ? '\u2605' + st + ' ' + cur[0] + '<i>' + cur[1] + '</i>' : '') + (nx ? '<u>Next \u2605' + (st + 1) + ': ' + nx[0] + '</u>' : '') + '</em>'; }
  function hhFive() { var h = hhS(); return ['sota', 'rin', 'kaito', 'haru', 'yuto'].filter(function (k) { return h.beat[k]; }).length; }
  function hhPath() { try { var B = STORY && STORY.bond ? STORY.bond(SAVE) : null, p = B && B.path; return p === 'fierce' || p === 'strategic' ? p : 'balanced'; } catch (e) { return 'balanced'; } }
  /* ---------- banter (no repeats until a pool cycles) ---------- */
  function hhPick(key, list) { if (!list || !list.length) return null; var h = hhS(), used = h.bp[key] || [], free = []; for (var i = 0; i < list.length; i++) if (used.indexOf(i) < 0) free.push(i);
    if (!free.length) { used = []; free = list.map(function (q, i) { return i; }); } var k = free[Math.floor(Math.random() * free.length)]; used.push(k); h.bp[key] = used; return list[k]; }
  function hhLines(ex) { return (ex || []).map(function (l) { return [l[0], l[1], { mood: 'neutral' }]; }); }
  function hhWalkUp(id) { var p = hhPath(), B = HH_BANTER[p]; if (!B) return null; var h = hhS();
    if (id === 'glitch') { if (h.gl.ap) return null; h.gl.ap = 1; return hhPick(p + ':gap', B.glitch.ap); }
    var nk = p + ':' + id; if (B.named[id] && !h.named[nk]) { h.named[nk] = 1; return B.named[id]; }
    if (HH_CH[id] && HH_CH[id].walk && !h.named['c2:' + id]) { h.named['c2:' + id] = 1; return HH_CH[id].walk; }
    return hhPick(p + ':walk', B.walk); }
  function hhAfterLines(id, won, first) { var p = hhPath(), B = HH_BANTER[p], h = hhS(); if (!B || !id) return null;
    if (id === 'glitch') { if (won) { if (!first) return null; return hhPick(p + ':gwin', B.glitch.win); } if (h.gl.loss) return null; h.gl.loss = 1; return hhPick(p + ':gloss', B.glitch.loss); }
    if (!won) return hhPick(p + ':loss', B.loss); return first ? hhPick(p + ':first', B.first) : hhPick(p + ':rematch', B.rematch); }
  function hhMidLines(kind) { var p = hhPath(), B = HH_BANTER[p]; if (!B) return null; return hhPick(p + ':' + kind, B[kind]); }
  function hhStrip(t) { return String(t || '').replace(/\{\/?[a-z]+(=\d+)?\}/g, ''); }
  /* ---------- v6568-cheats (GGD-124, Erik t745u): the cheat story ----------
   * Ryo and Aoi do not know Glitch cheats, and no student says so, EXCEPT the fifth one beaten (whoever that is): they cannot beat Kono, think he is using a cheat or
   * something, and send you because you seem good (hhHint, one voice per student). After you beat Kono the two of you call him out on it, he gives in (hhConfront, then the
   * existing "Fine. The code's yours" line). The Double Shot code is granted by hhReward and the confrontation plays once (h.gl.conf). Banter that described the old Double Shot
   * or assumed Ryo and Aoi already knew is replaced below (HH_BANTER_PATCH) so this block does not touch the big generated HH_BANTER line. */
  /* ---------- v6568-cheats (Erik t751u): "CHEAT ACQUIRED" card, the same popup as an accessory find (#gfind, gf-* styles) ----------
   * Two buttons: Load into Handheld (the one equipped slot, h.cOn) or Save to Cartridge Case (h.cheats = everything owned). The Handheld menu > Cheats tab
   * is where you load / take out later. A cheat is added to the case when it is won; nothing is auto-loaded.
   * Registry lives on root.HH_CHEATS so later branches (v6568-tourney REWIND) can add an entry without editing this block.
   * Shape: { n, fx, how, cd (menu glyph), body (owned tile, optional), won, lock, mark (cartridge stamp) }. */
  var HH_CHEATS = root.HH_CHEATS = root.HH_CHEATS || {};
  var DBL = { n: 'DOUBLE SHOT', fx: 'Fire your special once before it\u2019s fully charged.', how: 'Once per match \u00b7 bar 30%+ \u00b7 press B (SPECIAL)', cd: '\u2191\u2191\u2193\u2193 B A', body: 'Once per match, fire your SUPER before the bar is full (bar 30%+, press B / SPECIAL). The bar drops to 0.', won: 'Won from Glitch K\u014dno.', lock: 'A shady player carries this one.', mark: 'B A' };
  if (!HH_CHEATS.dbl) HH_CHEATS.dbl = DBL;
  else { HH_CHEATS.dbl.how = DBL.how; HH_CHEATS.dbl.body = DBL.body; } /* rewrite if an earlier module (rewind) registered the old A+B how-text */
  function hhCart(mark) { mark = mark || 'B A'; return '<svg class="hh-cart" viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="6" width="40" height="52" rx="5" fill="#4a4658" stroke="#14101c" stroke-width="3"/><path d="M12 14h40" stroke="#14101c" stroke-width="3"/><rect x="18" y="20" width="28" height="22" rx="3" fill="#f2b632" stroke="#14101c" stroke-width="2.5"/><rect x="21" y="23" width="22" height="9" fill="#9bbc0f" stroke="#14101c" stroke-width="1.5"/><text x="32" y="38.5" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="6.5" fill="#2a1c00">' + mark + '</text><rect x="20" y="49" width="24" height="9" fill="#d8b24a" stroke="#14101c" stroke-width="2"/><path d="M24 49v9M28 49v9M32 49v9M36 49v9M40 49v9" stroke="#14101c" stroke-width="1.2"/><circle cx="46" cy="10" r="1.6" fill="#7aff9a"/></svg>'; }
  var HH_CART = hhCart('B A');
  function hhCheatIds() { var ids = [], k; if (HH_CHEATS.dbl) ids.push('dbl'); for (k in HH_CHEATS) if (Object.prototype.hasOwnProperty.call(HH_CHEATS, k) && ids.indexOf(k) < 0) ids.push(k); return ids; }
  function hhCheatName(id) { return id && HH_CHEATS[id] ? HH_CHEATS[id].n : ''; }
  var HH_CASE_PADS = ['An arcade tournament prize, later', 'Another shady player, somewhere in town', 'The tournament finals'];
  function hhCheatTile(h, id) { var C = HH_CHEATS[id]; if (!C) return ''; var on = h.cOn === id, own = !!(h.cheats && h.cheats[id]);
    if (!own) return '<div class="hh-c lk"><span class="cd">? ? ? ?</span><b>Locked</b><small>' + (C.lock || 'Not found yet.') + '</small></div>';
    return '<button type="button" class="hh-c' + (on ? ' on' : '') + '" data-hh="cheat" data-v="' + id + '"><span class="cd">' + (C.cd || 'CODE') + '</span><b>' + C.n + '</b><small>' + (C.body || C.fx) + (C.won ? ' ' + C.won : '') + ' <u>' + (on ? 'LOADED \u00b7 tap to take out' : 'In the case \u00b7 tap: Load into Handheld') + '</u></small></button>'; }
  function hhCaseTiles(h) { var ids = hhCheatIds(), used = {}, i, nPad = 0, x = '';
    for (i = 0; i < ids.length; i++) { var C = HH_CHEATS[ids[i]]; x += hhCheatTile(h, ids[i]); if (C && C.lock) used[String(C.lock).replace(/[. ]+$/, '')] = 1; }
    for (i = 0; i < HH_CASE_PADS.length && ids.length + nPad < 4; i++) { if (used[String(HH_CASE_PADS[i]).replace(/[. ]+$/, '')]) continue; x += '<div class="hh-c lk"><span class="cd">? ? ? ?</span><b>Locked</b><small>' + HH_CASE_PADS[i] + '</small></div>'; nPad++; }
    return x; }
  function hhCaseLine(h) { var n = hhCheatName(h.cOn); if (n) return n + ' is loaded in the handheld.';
    var own = hhCheatIds().filter(function (k) { return h.cheats && h.cheats[k]; });
    if (own.length === 1) return HH_CHEATS[own[0]].n + ' is in the Cartridge Case.';
    if (own.length) return 'In the case. One cheat slot in the handheld.';
    return 'Empty. Shady players carry codes.'; }
  function hhCheatCard(id, then) { var C = HH_CHEATS[id], h = hhS(); if (!C) { if (then) then(); return false; }
    h.cheats[id] = 1; if (!h.gl) h.gl = {}; h.gl.card = id; save(); W.dlg = true; W.path = []; try { stickEnd(); } catch (e0) {}
    var o = gfindEl(); W.gfind = { cheat: id }; W.gfindThen = then || null;
    o.setAttribute('aria-label', 'Cheat acquired'); var cur = h.cOn && h.cOn !== id && HH_CHEATS[h.cOn] ? HH_CHEATS[h.cOn].n : '';
    o.innerHTML = '<div class="gf-dim"></div><div class="gf-pool"></div><div class="gf-icon" id="gfIcon">' + hhCart(C.mark || 'B A') + '</div><div class="gf-stack"><div class="gf-copy"><span class="gf-tag">CHEAT ACQUIRED</span><b class="gf-name">' + C.n + '</b><span class="gf-fx">' + C.fx + '</span></div>' +
      '<div class="gf-acts"><button type="button" class="gf-hot" data-a="load">Load into Handheld</button><button type="button" class="gf-sub" data-a="save">Save to Cartridge Case</button><span class="gf-hint">' + C.how + (cur ? ' \u00b7 replaces ' + cur : '') + '</span></div></div><div class="gf-bagline" id="hhBagline"></div>';
    o.className = 'on'; hhEv('card:' + id);
    /* close() of the calling line drops W.dlg 50ms later if #wdlg is off, even while #gfind is on. Re-assert the walk lock. */
    function hold() { if (W.gfind && W.gfind.cheat) { W.dlg = true; W.path = []; try { stickEnd(); } catch (eH) {} } }
    [0, 50, 60, 80, 150, 200].forEach(function (ms) { (root.FFF_NATIVE_TO || setTimeout)(hold, ms); });
    o.querySelectorAll('button').forEach(function (b) { b.onclick = function (e) { if (e && e.stopPropagation) e.stopPropagation(); if (W.gfind && W.gfind.lock) return; W.gfind.lock = 1; var load = b.getAttribute('data-a') === 'load', hs = hhS();
        if (load) { hs.cOn = id; hhEv('card:load:' + id); try { AU.play('equip_swish', { gain: 0.9 }); } catch (e1) {} } else { hhEv('card:save:' + id); try { AU.play('place', { gain: 0.7 }); } catch (e2) {} }
        hs.gl.card = 0; save(); var bl = document.getElementById('hhBagline'); if (bl) bl.textContent = load ? 'Loaded into Handheld' : 'Saved to Cartridge Case'; o.classList.add('bag'); o.classList.add('hhdone');
        (root.FFF_NATIVE_TO || setTimeout)(function () { gfindClose(); }, 750); }; });
    /* A tap on the dim / card (not Load or Save) stashes the cheat and closes — so a player cannot walk off with the overlay up if the lock slips. */
    o.addEventListener('click', function (e) {
      if (e && e.target && e.target.closest && e.target.closest('button')) return;
      if (e && e.stopPropagation) e.stopPropagation();
      hhGfindStash('dim');
    });
    return true; }
  function hhGfindStash(why) {
    if (!(W.gfind && W.gfind.cheat) || W.gfind.lock) return false;
    W.gfind.lock = 1;
    var id = W.gfind.cheat, hs = hhS();
    hs.gl.card = 0; save();
    hhEv('card:save:' + id + (why ? ':' + why : ''));
    try { AU.play('place', { gain: 0.7 }); } catch (e2) {}
    try { gfindClose(); } catch (e3) {}
    return true; }
  /* Keep W.dlg while the card is up: close() would otherwise clear it 50ms after the rumor line ends. */
  if (typeof close === 'function' && !close._hhGfind) {
    var hhClose0 = close;
    close = function () {
      hhClose0.apply(this, arguments);
      if (W.gfind && W.gfind.cheat) {
        W.dlg = true;
        (root.FFF_NATIVE_TO || setTimeout)(function () { if (W.gfind && W.gfind.cheat) W.dlg = true; }, 60);
      }
    };
    close._hhGfind = 1;
  }
  try {
    var hhDlg = document.getElementById('wdlg');
    if (hhDlg && typeof MutationObserver !== 'undefined') {
      new MutationObserver(function () {
        if (hhDlg && /\bon\b/.test(hhDlg.className)) hhGfindStash('dlg');
      }).observe(hhDlg, { attributes: true, attributeFilter: ['class'] });
    }
  } catch (eMO) {}
  function hhGPlace() { var r = HH_CH.glitch.room; return r === 'showers' ? 'the Storehouse Showers' : r === 'coach' ? 'the Coach\u2019s Office' : HH_CH.glitch.where; }
  var HH_HINT = {
    sota: ['One more. K\u014dno, in {P}. I can\u2019t beat him. Not once.', 'Honestly? I think he\u2019s using a cheat or something. But you two are good. Go challenge him.'],
    rin: ['One more. K\u014dno. He\u2019s in {P}. I can\u2019t touch him.', 'Something\u2019s off about how he plays. A cheat, probably. You seem good. Go beat him.'],
    kaito: ['Okay, one more, and I\u2019m not kidding this time. K\u014dno, in {P}. I lose every single time.', 'I think he\u2019s got a cheat or something. You seem good, though. Go challenge him.'],
    haru: ['There\u2019s one more. K\u014dno, in {P}. I can\u2019t beat him.', 'He\u2019s probably running a cheat or something. You two seem good. Go see.'],
    yuto: ['One more. K\u014dno, in {P}. I can\u2019t beat him, and I don\u2019t say that often.', 'He has to be using a cheat or something. You\u2019re good. Go challenge him.']
  };
  /* sun1-challines (Erik t998u): every Ch1 challenger says ONE line of their own right after the match, before the Ryo / Aoi talk.
   * loss = Ryo beat them, win = they beat Ryo. Same line on first matches and rematches (tools/challines/DRAFT.md). */
  var HH_C1L = {
    sota: { loss: 'Seriously? I taught you this game like an hour ago. Fine. Soda\u2019s on me.', win: 'Quick pokes, never overreach. That\u2019s lesson two. And you owe me a soda. Grape.' },
    rin: { loss: '\u2026Quietly done. I\u2019m writing that one in the ledger. Under \u201cowed: one rematch.\u201d', win: 'Shh. You rushed. The Ronin waits, and you didn\u2019t. That goes in my ledger too.' },
    kaito: { loss: 'Aw, man. Now I owe you twice. You\u2019re going on the front page of my next zine.', win: 'Told you I\u2019d pay you back with a beating. Not kidding this time. Ink\u2019s still wet!' },
    haru: { loss: 'Ow. Ironclad was supposed to be the one nobody moves. I need a melon pan.', win: 'Felt that, right? Like a vending machine falling over. Nobody pushes me around today.' },
    yuto: { loss: 'So you do play him better. Fine. I\u2019ll run laps until that stops stinging.', win: 'Same fighter, faster hands. Maybe the hero should hit the bag a little more.' },
    glitch: { loss: '\u2026Huh. Nobody beats me back here. Nobody. Don\u2019t get used to it.', win: 'Told you I don\u2019t play fair. Now get out of my light.' } };
  try { if (typeof NM === 'object' && !NM.glitch) NM.glitch = 'K\u014dno \u201cGlitch\u201d'; } catch (eNM) {} /* sun1-challines: the 'glitch' speaker key (his confrontation / code lines) showed a raw "glitch" name plate */
  function hhC1Line(id, won) { var C = HH_CH[id], T = HH_C1L[id]; if (!C || C.ch || !T) return null; var t = won ? T.loss : T.win; return t ? [id === 'glitch' ? 'glitch' : C.npc, t, { mood: 'neutral' }] : null; } /* Glitch: the same speaker key as his confrontation / code lines (same bust) */
  function hhHint(C) { var id = Object.keys(HH_CH).filter(function (k) { return HH_CH[k] === C; })[0];
    var T = HH_HINT[id] || HH_HINT.yuto, pl = hhGPlace();
    return T.map(function (x) { return [C.npc, x.replace('{P}', pl), { mood: 'neutral' }]; }); }
  var HH_CONF = {
    fierce: [['ryo', 'Half a bar, and you still threw a super. The screen glitched first.'], ['aoi', 'That isn\u2019t a feature, K\u014dno. That\u2019s a cheat code.'], ['glitch', '\u2026It\u2019s a pocket code. Everybody has something.'], ['ryo', 'Hand it over. Then we\u2019re even.']],
    balanced: [['aoi', 'K\u014dno. Your super fired before your bar was full. The screen glitched right before it.'], ['ryo', 'That\u2019s a cheat code, isn\u2019t it? You used it on us.'], ['glitch', '\u2026Maybe. Doesn\u2019t mean I have to hand it over.'], ['aoi', 'We won fair. Please. Give it to us so nobody else gets caught out.']],
    strategic: [['aoi', '{brisk}Your super fired off a half bar. The screen glitched just before.{/brisk} That isn\u2019t in the manual.'], ['ryo', 'A cheat code. The rule nobody wrote down.'], ['glitch', '\u2026You noticed. Of course you noticed.'], ['aoi', 'Hand it over, K\u014dno. We won clean.']]
  };
  function hhConfront() { var h = hhS(); if (h.gl.conf) return []; h.gl.conf = 1; return hhLines(HH_CONF[hhPath()] || HH_CONF.balanced); }
  var HH_BANTER_PATCH = { fierce: {
      ap: [[['ryo', 'So this is the one they can\u2019t beat.'], ['aoi', 'And the one they think is cheating. Don\u2019t rush just to prove them wrong.'], ['ryo', 'I\u2019m not proving anything. I\u2019m playing him.']], [['ryo', 'Nobody can beat him, and they say he cheats or something. I was always going to play him.'], ['aoi', 'Keep your head. Prove it on the screen, not with your mouth.'], ['ryo', 'On a handheld. Fine.']]],
      win: [[['aoi', '{slow}Double Shot.{/slow} One super off a half bar, once a match. Then the bar\u2019s empty.'], ['ryo', 'And a tournament at the arcade, later. I\u2019ll be there.'], ['aoi', 'Of course you will. Try arriving with a plan.']], [['aoi', '{slow}Double Shot.{/slow} A super before the bar\u2019s full, one a match. That was his secret.'], ['ryo', 'And a tournament later, real cabinets. I\u2019m in.'], ['aoi', 'Of course you are. Try not to charge the registration table.']]],
      loss: [[['ryo', 'He threw a super off half a bar. That\u2019s not in the how-to.'], ['aoi', 'You saw the screen flicker and kept swinging anyway. Next time, {slow}watch{/slow} first.']], [['ryo', 'The screen glitched and then I was on the floor. That\u2019s cheating.'], ['aoi', 'Maybe. Prove it by winning. And listen when I say wait.']]] },
    balanced: {
      ap: [[['ryo', 'So this is the last one. The one they couldn\u2019t beat.'], ['aoi', 'And the one they think cheats. Be careful, not cruel.'], ['ryo', 'I\u2019ll play him straight. Even if he doesn\u2019t.']], [['aoi', 'Last one. They said nobody can beat him, and that he might be cheating.'], ['ryo', 'I\u2019ll play him straight. You stay close.'], ['aoi', 'I\u2019m already close.']]],
      win: [[['aoi', '{slow}Double Shot.{/slow} One early super a match, and the bar starts over.'], ['ryo', 'Still feels like cheating.'], ['aoi', 'It\u2019s a pocket code, not a stolen wallet. You can leave it unused.'], ['ryo', 'He also mentioned a tournament. Arcade cabinets. Later.'], ['aoi', 'We\u2019ll go. Together. You don\u2019t have to walk in alone.']], [['ryo', 'Double Shot. One early super a match. Feels crooked.'], ['aoi', 'Then we don\u2019t have to use it. The tournament news is enough.'], ['ryo', 'Arcade cabinets, later. We\u2019ll go. Together.']]],
      loss: [[['ryo', 'His super came out before his bar was full. How?'], ['aoi', 'That\u2019s his trick. You still played him fair.'], ['ryo', 'Next time we watch for the flicker. Stay with me on it.']], [['ryo', 'The screen flickered and I got hit by a super I didn\u2019t see coming.'], ['aoi', 'I know. You still didn\u2019t get ugly about it.'], ['ryo', 'Next time, slow and honest.']]] },
    strategic: {
      ap: [[['aoi', 'Last name on the list. Nobody\u2019s beaten him, and they think he cheats.'], ['ryo', 'So he wanted the match after we\u2019d learned the rest.'], ['aoi', '{brisk}Watch for anything that isn\u2019t on the how-to.{/brisk}']], [['ryo', 'Last name, and everyone says he cheats or something.'], ['aoi', 'Then we watch the bar, not the fighter. You call it when it\u2019s wrong.'], ['ryo', 'Same read. I\u2019ll try to look surprised.']]],
      win: [[['aoi', 'There it is. {slow}Double Shot.{/slow} One early super a match, bar back to zero.'], ['ryo', 'That\u2019s the rule that wasn\u2019t written down.'], ['aoi', 'Pocket it. One code a match. Time it, don\u2019t throw it in blind.'], ['ryo', 'He says the arcade\u2019s running a tournament. Real cabinets.'], ['aoi', 'Then we scout the board before we enter. Same as here.']], [['aoi', '{slow}Double Shot.{/slow} An early super, once, then you start from zero. Write that down.'], ['ryo', 'Already written. And a tournament on real cabinets, later.'], ['aoi', 'Then we scout the board first. I\u2019ll let you say \u201csame as here.\u201d']]],
      loss: [[['ryo', 'His super fired off a half bar. The screen flickered first.'], ['aoi', 'Then that\u2019s the tell. One early super a match, I\u2019d guess. Spend yours first, or bait it out.'], ['ryo', 'Same read. Spend mine on the first, check the second.']], [['ryo', 'I saw the flicker and still ate the super.'], ['aoi', 'Knowing isn\u2019t the same as waiting. I\u2019m teasing, but I\u2019m also right.'], ['ryo', 'Next time I wait. Same read, just later.']]] } };
  Object.keys(HH_BANTER_PATCH).forEach(function (p) { if (HH_BANTER[p] && HH_BANTER[p].glitch) for (var k in HH_BANTER_PATCH[p]) HH_BANTER[p].glitch[k] = HH_BANTER_PATCH[p][k]; });
    /* ---------- CSS ---------- */
  var HH_CSS = '/*@@CSS@@*/';
  function hhCss() { if (document.getElementById('hh-css')) return; var s = document.createElement('style'); s.id = 'hh-css'; s.textContent = HH_CSS; (document.head || document.documentElement).appendChild(s); }
  hhCss();
  /* ---------- fighter art (drawn by the fighter engine itself, cached) ---------- */
  var HH_IMG = {};
  function hhFigUrl(f, w, h, sc, lcd) { var key = f + ':' + w + ':' + h + ':' + (lcd ? 1 : 0); if (HH_IMG[key]) return HH_IMG[key]; var A = HHA(); if (!A || !A.GAMES || !A.GAMES.fighter || !A.K) return '';
    try { var G = A.GAMES.fighter(A.K, A.CABS.fighter), c = document.createElement('canvas'); c.width = w; c.height = h; var q = c.getContext('2d');
      if (!lcd) { var gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a4e'); gr.addColorStop(1, '#1a1228'); q.fillStyle = gr; q.fillRect(0, 0, w, h); }
      G.figure(q, f, w / 2, h - 4, sc, 'win'); if (lcd) hhGreen(q, w, h, true); HH_IMG[key] = c.toDataURL('image/png'); try { if (G.dispose) G.dispose(); } catch (e2) {} c.width = c.height = 0; } catch (e) { HH_IMG[key] = ''; }
    return HH_IMG[key]; }
  /* the green LCD: keep the picture's light, swap its colour for the four greens, then the dot grid */
  var HH_DOTS = null;
  function hhDots(w, h) { if (HH_DOTS && HH_DOTS.width === w && HH_DOTS.height === h) return HH_DOTS; var c = document.createElement('canvas'); c.width = w; c.height = h; var q = c.getContext('2d'); q.fillStyle = 'rgba(15,56,15,.10)';
    for (var y = 0; y < h; y += 3) q.fillRect(0, y, w, 1); for (var x = 0; x < w; x += 3) q.fillRect(x, 0, 1, h); HH_DOTS = c; return c; }
  /* v6568-hhsp: LCD tint is baked into the cached fighter sprites; dots are a single source-atop blit on the dirty box (no CSS filter). */
  function hhGreenFB(q, r, F) { var k = F.k; q.globalCompositeOperation = 'source-atop'; q.imageSmoothingEnabled = false; q.drawImage(hhDots(SW, SH), r[0] / k + F.origin[0], r[1] / k + F.origin[1], r[2] / k, r[3] / k, r[0], r[1], r[2], r[3]); }
  function hhGreen(q, w, h, noDots) { q.save(); q.globalCompositeOperation = 'color'; q.fillStyle = '#8bac0f'; q.fillRect(0, 0, w, h);
    q.globalCompositeOperation = 'multiply'; q.fillStyle = '#c8d89a'; q.fillRect(0, 0, w, h);
    q.globalCompositeOperation = 'screen'; q.fillStyle = '#0f2a0f'; q.fillRect(0, 0, w, h); q.restore(); if (!noDots) q.drawImage(hhDots(w, h), 0, 0); }

  /* ======================= the handheld (overlay) ======================= */
  var HHP = null; /* the open handheld */
  /* keys: one capture listener installed at load, ahead of the controller layer (which stops arrows while the world is paused) */
  root.addEventListener('keydown', function (e) { if (HHP && HHP.key) HHP.key(e, true); }, true); root.addEventListener('keyup', function (e) { if (HHP && HHP.key) HHP.key(e, false); }, true);
  var SX = 14, SY = 78, SW = 362, SH = 500;
  /* v6567-hh controls (design units, 390 x 844): the stick zone is everything from the top of the LCD down, minus A / B and a margin.
   * btn = A / B hit radius, ex = the dead margin around them, dead = walk dead zone, jump = swipe-up distance (the arcade's 32 px rule), trail = how far the base lets the thumb stray */
  var HHC = { top: SY, btn: 44, ex: 58, dead: 12, jump: 32, trail: 40, A: [334, 696], B: [258, 740], DP: [88, 724], padR: 80 };
  function hhZone(x, y) { var da = Math.hypot(x - HHC.A[0], y - HHC.A[1]), db = Math.hypot(x - HHC.B[0], y - HHC.B[1]);
    if (da < HHC.btn) return 'a'; if (db < HHC.btn) return 'sp'; if (Math.abs(x - HHK.ST[0]) < HHK.stR[0] && Math.abs(y - HHK.ST[1]) < HHK.stR[1]) return 'start'; if (Math.abs(x - HHK.SE[0]) < HHK.stR[0] && Math.abs(y - HHK.SE[1]) < HHK.stR[1]) return 'select'; /* sun1-kboy */
    if (da < HHC.ex || db < HHC.ex) return 'margin'; if (y < HHC.top) return 'none';
    if (Math.abs(x - HHC.DP[0]) < HHC.padR && Math.abs(y - HHC.DP[1]) < HHC.padR) return 'pad'; return 'stk'; }
  function hhPaint(p) { var K = HHA().K, rr = K.rr, txt = K.txt;
    /* sun1-kboy: no backdrop fill here (#j6hh's own background is the same #10141c), so the console can lower over the world on Shut off */
    var bg = p.createLinearGradient(0, 0, 0, 844); bg.addColorStop(0, '#ece6d6'); bg.addColorStop(1, '#d6cdb6'); rr(p, 3, 4, 384, 836, [18, 18, 70, 18], bg, 3, '#1b2a3c');
    p.fillStyle = 'rgba(0,0,0,.07)'; p.fillRect(8, 30, 374, 2); p.fillRect(8, 36, 374, 1);
    /* sun1-kboy: the OFF / ON slide switch slot on the top edge (the knob is drawn live in present) */
    rr(p, 20, 10, 66, 18, 8, '#bdb39c', 1.5, 'rgba(27,42,60,.55)'); p.fillStyle = 'rgba(0,0,0,.18)'; p.fillRect(26, 12, 54, 2);
    rr(p, 6, 44, 378, 548, [10, 10, 40, 10], '#4a5262', 2, '#1b2a3c');
    p.fillStyle = '#7a3a5a'; p.fillRect(22, 54, 120, 2); p.fillStyle = '#2a3a6a'; p.fillRect(22, 58, 120, 2); p.fillStyle = '#7a3a5a'; p.fillRect(248, 54, 120, 2); p.fillStyle = '#2a3a6a'; p.fillRect(248, 58, 120, 2);
    txt(p, 'DOT MATRIX WITH STEREO SOUND', 195, 58, 8, '#b8c0d0', 'center', 800);
    rr(p, SX - 3, SY - 3, SW + 6, SH + 6, 4, '#306230', 0);
    p.beginPath(); p.arc(22, 586, 4, 0, 7); p.fillStyle = '#5a2630'; p.fill(); /* sun1-kboy: LED off until the switch (lit in present) */ txt(p, 'BATTERY', 32, 586, 7, '#b8c0d0', 'left', 800);
    p.font = 'italic 900 22px Georgia,serif'; p.textAlign = 'left'; p.textBaseline = 'middle'; p.fillStyle = '#1b2a3c'; p.fillText('Kitsune', 22, 622); p.font = '900 22px system-ui,sans-serif'; p.fillStyle = '#1f7a72'; p.fillText('BOY', 110, 622); txt(p, '\u2122', 158, 614, 9, '#1b2a3c');
    /* D-pad */
    var dx = 88, dy = 724; p.fillStyle = 'rgba(0,0,0,.12)'; p.beginPath(); p.arc(dx, dy, 62, 0, 7); p.fill();
    rr(p, dx - 19, dy - 56, 38, 112, 6, '#1b2a3c', 0); rr(p, dx - 56, dy - 19, 112, 38, 6, '#1b2a3c', 0);
    p.fillStyle = '#2a3a50'; p.beginPath(); p.arc(dx, dy, 11, 0, 7); p.fill();
    [[0, -40, 0], [0, 40, 1], [-40, 0, 2], [40, 0, 3]].forEach(function (a) { p.fillStyle = '#5a6a80'; p.beginPath(); var x = dx + a[0], y = dy + a[1], r = 7;
      if (a[2] === 0) { p.moveTo(x, y - r); p.lineTo(x - r, y + r * 0.6); p.lineTo(x + r, y + r * 0.6); } else if (a[2] === 1) { p.moveTo(x, y + r); p.lineTo(x - r, y - r * 0.6); p.lineTo(x + r, y - r * 0.6); }
      else if (a[2] === 2) { p.moveTo(x - r, y); p.lineTo(x + r * 0.6, y - r); p.lineTo(x + r * 0.6, y + r); } else { p.moveTo(x + r, y); p.lineTo(x - r * 0.6, y - r); p.lineTo(x - r * 0.6, y + r); } p.closePath(); p.fill(); });
    txt(p, 'JUMP', dx, dy - 72, 8, '#5c6b7c', 'center', 800);
    /* A / B on a tilted pad */
    p.save(); p.translate(296, 716); p.rotate(-0.42); rr(p, -78, -36, 156, 72, 36, 'rgba(0,0,0,.1)', 0); p.restore();
    [[258, 740, 'B', 'SPECIAL'], [334, 696, 'A', 'ATTACK']].forEach(function (b) { p.fillStyle = 'rgba(0,0,0,.25)'; p.beginPath(); p.arc(b[0], b[1] + 3, 31, 0, 7); p.fill(); p.fillStyle = '#a3324a'; p.beginPath(); p.arc(b[0], b[1], 31, 0, 7); p.fill(); p.lineWidth = 2; p.strokeStyle = '#1b2a3c'; p.stroke(); txt(p, b[2], b[0], b[1] + 1, 18, '#f6e9ec'); txt(p, b[3], b[0], b[1] + 46, 9, '#1b2a3c', 'center', 800); });
    /* select / start */
    [[160, 'SELECT'], [230, 'START']].forEach(function (b) { p.save(); p.translate(b[0], 806); p.rotate(-0.42); rr(p, -20, -6, 40, 12, 6, '#8a8f9a', 1.5, '#1b2a3c'); p.restore(); txt(p, b[1], b[0] + 4, 826, 8, '#1b2a3c', 'center', 800); });
    /* speaker */
    p.save(); p.translate(330, 790); p.rotate(-0.42); for (var i = 0; i < 6; i++) rr(p, -30 + i * 11, -22, 5, 44, 2.5, 'rgba(27,42,60,.55)', 0); p.restore();
  }
  function hhFreeze(on) { var skip = document.getElementById('j6hh');
    if (on) { var hid = []; function hide(e) { if (!e || e === skip || (skip && skip.contains(e))) return; hid.push([e, e.style.visibility]); e.style.visibility = 'hidden'; }
      ['world', 'wv', 'wimap', 'wmap', 'wsky', 'wrain', 'wisp'].forEach(function (id) { hide(document.getElementById(id)); }); [].forEach.call(document.querySelectorAll('canvas'), hide); return hid; }
    return null; }
  function hhUnfreeze(hid) { (hid || []).forEach(function (p) { try { p[0].style.visibility = p[1]; } catch (e) {} }); }
  /* hhPlay(o): o = { foe, foeSt, me, title, ch (challenger id or ''), dbl, onEnd(won, quit) } */
  /* sun1-kboy (Erik t997u, all nine approved): using the Kitsune BOY like a real handheld.
   * Shut off = the painted OFF/ON slide switch on the top edge (hit area >= 44 px). No sound: the music cuts, the LCD fades to unlit, the LED goes dark, then the
   * console lowers (sun1-kbsnd: now with a switch click + power-down blip; the forfeit confirm has its own). A confirm only when a bet would be forfeited; Esc takes the same path. START pauses (Resume / Shut off) and is no longer part of the stick;
   * SELECT shows the controls. Result: A = Again, B = Done. Again keeps the console on (no reboot, straight to VS). Boot: the switch lights the LED, the LCD
   * fades in from unlit, the logo (the shell's lettering) drops and the ping plays when it lands (~1.6 s, a tap skips). Buttons press in, no click.
   * A small-speaker filter sits on the music only while the console is open. Desktop shows keyboard hints. Everything runs inside the overlay's own rAF. */
  var HHK = { sw: 0.1, lit: 0.35, land: 1.1, boot: 1.6, skip: 0.12, off: 0.4, lower: 0.35, knob: 0.12, unlit: '#868f69', ST: [230, 806], SE: [160, 806], stR: [30, 24] };
  var HH_WARM = null; /* Again: the console stays on and is handed to the next match */
  function hhDesk() { try { return !!(root.matchMedia && root.matchMedia('(hover: hover) and (pointer: fine)').matches); } catch (e) { return false; } }
  /* small speaker: highpass + presence peak + lowpass between the music bus and its usual output, only while the console is open */
  var HH_SPK = null;
  function hhSpkOut(st) { return st.hi && st.hf && st.hf.mus ? st.hf.mus[0] : st.master; }
  function hhSpeaker(on) { try { var AU0 = root.AUDIO, st = AU0 && AU0.st, c = st && st.ctx; if (!c || !st.mus) return false;
      if (on) { if (HH_SPK && HH_SPK.c === c) return true; var hp = c.createBiquadFilter(), pk = c.createBiquadFilter(), lp = c.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 520; hp.Q.value = 0.8; pk.type = 'peaking'; pk.frequency.value = 1700; pk.gain.value = 5; pk.Q.value = 1.1; lp.type = 'lowpass'; lp.frequency.value = 3400; lp.Q.value = 0.9;
        hp.connect(pk); pk.connect(lp); lp.connect(hhSpkOut(st)); st.mus.disconnect(); st.mus.connect(hp); HH_SPK = { c: c, n: [hp, pk, lp] }; hhEv('spk:on'); return true; }
      if (!HH_SPK) return false; try { st.mus.disconnect(); } catch (e1) {} HH_SPK.n.forEach(function (n) { try { n.disconnect(); } catch (e2) {} }); HH_SPK = null; st.mus.connect(hhSpkOut(st)); hhEv('spk:off'); return true; } catch (e) { return false; } }
  /* the boot logo in the shell's own lettering: italic serif "Kitsune" + bold "BOY", measured so the two words never touch */
  function hhLogo(q, cx, y) { q.save(); q.textBaseline = 'middle'; q.textAlign = 'left'; var f1 = 'italic 900 36px Georgia,serif', f2 = '900 34px system-ui,sans-serif';
    q.font = f1; var w1 = q.measureText('Kitsune').width; q.font = f2; var w2 = q.measureText('BOY').width, gap = 12, x = cx - (w1 + gap + w2) / 2;
    q.font = f1; q.fillStyle = '#0f380f'; q.fillText('Kitsune', x, y); q.font = f2; q.fillStyle = '#306230'; q.fillText('BOY', x + w1 + gap, y);
    q.font = '900 12px system-ui,sans-serif'; q.fillStyle = '#0f380f'; q.fillText('\u2122', x + w1 + gap + w2 + 2, y - 13); q.restore(); return { x: x, w1: w1, gap: gap, w2: w2 }; }
  function hhPlay(o) { var A = HHA(); if (!A || !A.GAMES || !A.GAMES.fighter) { toast('The handheld will not turn on.'); return false; }
    var warm = HH_WARM && performance.now() - HH_WARM.t < 2000 ? HH_WARM : null; HH_WARM = null;
    if (HHP) HHP.kill(true);
    var desk = hhDesk(), prev = warm ? warm.prev : { paused: W.paused, dlg: W.dlg }, h = hhS(), me = o.me || h.sel, mb = hhBoost(hhStars(me)), eb = hhBoost(o.foeSt || 1);
    var mid = 0, t = 0, st = warm ? 'intro' : 'boot', stT = 0, done = false, res = null, last = performance.now(), raf = 0;
    var hw = warm ? 5 : 0, fought = false, led = !!warm, knob = warm ? 1 : 0, pinged = !!warm, offT = -1, offRes = false, lastFr = null, panel = null, pkind = '', pback = 'play', pv = {}, logo = null;
    var CHK = o.ch && HH_CH[o.ch], cfg = { look: o.ch && root.FFF_CHAL ? root.FFF_CHAL.look(o.ch) : null, foeName: CHK ? CHK.n : '', foeWhere: CHK && root.FFF_CHAL && root.FFF_CHAL.where ? root.FFF_CHAL.where(o.ch) : '', foePt: CHK && typeof dlgPtUrl === 'function' ? dlgPtUrl(CHK.npc) : '', me: me, foe: o.foe, pst: hhStars(me), est: o.foeSt || 1, lv: Math.max(0, ((o.foeSt || 1) - 1) * 1.6), pk: mb.k, ph: mb.h, ps: mb.s, ek: eb.k, eh: eb.h, es: eb.s, dbl: o.dbl || '', rw: o.rw || '', ai: o.ai || '', title: o.title || 'VS CPU',
      on: function (k) { if (k === 'super' && o.ch && !mid) midSay('super'); } };
    var C = Object.create(A.CABS.fighter); C.hh = cfg;
    /* sun1-kbsnd (Erik pt1022u): the match plays through the Kitsune BOY voice (punchier pulse-wave hits); the arcade cabinet keeps its own */
    var KH = A.K; if (A.hhTone && A.hhDrum) { KH = Object.create(A.K); KH.tone = A.hhTone; KH.drum = A.hhDrum; }
    var G = A.GAMES.fighter(KH, C); G.in = G.in || {};
    var el = document.createElement('div'); el.id = 'j6hh'; if (desk) el.className = 'desk'; (document.body || document.documentElement).appendChild(el);
    var hid = warm ? warm.hid : hhFreeze(true); W.paused = true; W.dlg = true; W.path = []; if (W.ryo) W.ryo.v = 0;
    if (!warm) { try { if (root.AUDIO && root.AUDIO.music) root.AUDIO.music(null); } catch (e1) {} }
    try { var ac = A.actx && A.actx(); if (ac && ac.state !== 'running' && ac.resume) ac.resume(); } catch (e2) {}
    hhSpeaker(true); hhEv(warm ? 'warm' : 'switch:on');
    var cv = document.createElement('canvas'), W0 = el.clientWidth || innerWidth, H0 = el.clientHeight || innerHeight; cv.width = Math.round(W0); cv.height = Math.round(H0); el.appendChild(cv);
    var g = cv.getContext('2d'); g.imageSmoothingEnabled = false; var s = Math.min(W0 / 390, H0 / 844), ox = (W0 - 390 * s) / 2, oy = (H0 - 844 * s) / 2;
    var plate = warm && warm.plate && warm.plate.width === cv.width && warm.plate.height === cv.height ? warm.plate : null;
    if (!plate) { plate = document.createElement('canvas'); plate.width = cv.width; plate.height = cv.height; var pq = plate.getContext('2d'); pq.setTransform(s, 0, 0, s, ox, oy); hhPaint(pq); }
    /* v6568-hhsp: still plate + 1x LCD in the DOM; scene and fighters draw straight onto it (no lo copy, no 2x canvas). */
    var scr = document.createElement('canvas'); scr.width = SW; scr.height = SH;
    var sg = scr.getContext('2d', { alpha: false }); sg.imageSmoothingEnabled = false;
    scr.style.cssText = 'position:absolute;left:' + (ox + SX * s) + 'px;top:' + (oy + SY * s) + 'px;width:' + (SW * s) + 'px;height:' + (SH * s) + 'px;pointer-events:none;image-rendering:pixelated';
    el.appendChild(scr);
    g.drawImage(plate, 0, 0);
    /* the Shut off switch: painted slot + knob on the top edge; this transparent button over it (and its printed label) is the hit area */
    var wgr = o.wager | 0, lv = document.createElement('button'); lv.type = 'button'; lv.className = 'hhx'; lv.setAttribute('aria-label', 'Shut off');
    lv.innerHTML = '<span>Shut off</span>' + (desk ? '<kbd>Esc</kbd>' : '');
    lv.style.cssText = 'left:' + (ox + 8 * s) + 'px;top:' + oy + 'px;width:' + Math.max(120, 196 * s) + 'px;height:' + Math.max(44, 46 * s) + 'px;padding-left:' + (90 * s) + 'px';
    el.appendChild(lv);
    lv.addEventListener('click', function (e) { e.stopPropagation(); shutOff('switch'); });
    var bx = document.createElement('div'); bx.className = 'hhmid'; bx.style.cssText = 'left:' + (ox + (SX + 8) * s) + 'px;top:' + (oy + (SY + 64) * s) + 'px;width:' + ((SW - 16) * s) + 'px'; el.appendChild(bx);
    var rb = null;
    function midSay(kind) { if (mid || !o.ch) return; mid = 1; var ex = hhMidLines(kind); if (!ex || !ex.length) return; hhEv('mid:' + kind); var i = 0;
      (function next() { if (done || i >= ex.length) { bx.classList.remove('on'); return; } var l = ex[i++], who = l[0];
        bx.innerHTML = '<i class="pt" style="background-image:url(' + (typeof dlgPtUrl === 'function' ? dlgPtUrl(who) : '') + ')"></i><span><b>' + (who === 'aoi' ? 'Aoi' : 'Ryo') + '</b>' + hhStrip(l[1]) + '</span>'; bx.classList.add('on');
        setTimeout(next, Math.max(1700, 900 + hhStrip(l[1]).length * 45)); })(); }
    function des(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / s, (e.clientY - r.top - oy) / s]; }
    var ptr = {}, BT = { a: [334, 696], sp: [258, 740] }, DP = [88, 724], jumpT = -9;
    function jump(dx) { if (G.swipeUp) G.swipeUp(dx); jumpT = t; }
    function padSet(P, x, y) { var dx = (x - DP[0]) / 56, dy = (y - DP[1]) / 56, I = G.in; I.l = dx < -0.3; I.r = dx > 0.3; if (dy < -0.45 && !P.up && st === 'play') { P.up = 1; jump(I.l ? -30 : I.r ? 30 : 0); } if (dy > -0.2) P.up = 0; }
    function padOff() { G.in.l = G.in.r = false; }
    /* v6567-hh (Erik pt666u): overworld-style virtual stick. A finger that lands on the LCD or the lower shell (not on A / B or their margin)
     * steers: drag left / right = walk, the base trails the thumb so a reversal is instant; a swipe up (32 px, the arcade rule) = jump. Nothing is drawn. */
    function stkSet(P, x, y) { var I = G.in, dx = x - P.ax; if (dx > HHC.trail) { P.ax = x - HHC.trail; dx = HHC.trail; } else if (dx < -HHC.trail) { P.ax = x + HHC.trail; dx = -HHC.trail; }
      if (y > P.ay) P.ay = y; var dy = y - P.ay; I.l = dx < -(I.l ? HHC.dead * 0.6 : HHC.dead); I.r = dx > (I.r ? HHC.dead * 0.6 : HHC.dead);
      if (P.up && y > P.fy + 6) P.up = 0;
      if (st === 'play' && !P.up && -dy > HHC.jump && -dy > Math.abs(dx) * 0.8) { P.up = 1; P.fy = y; P.ay = y; jump(I.l ? -30 : I.r ? 30 : 0); } }
    function dirPtr() { for (var k in ptr) if (ptr[k].k === 'pad' || ptr[k].k === 'stk') return k; return null; }
    /* held fighter buttons let go when the game stops listening (pause, controls, confirm, result) */
    function dropHeld() { padOff(); ['a', 'sp'].forEach(function (b) { if (G.in[b]) { G.in[b] = false; try { if (G.release) G.release(b); } catch (e) {} } }); for (var k in ptr) if (ptr[k].k === 'btn') ptr[k].vis = 1; else if (ptr[k].k !== 'sys') delete ptr[k]; }
    function startMatch() { if (st !== 'boot') return; led = true; knob = 1; G.start(); go('intro'); try { if (A.fgMus) A.fgMus(me); } catch (eM) {} }
    function skipBoot() { if (st !== 'boot' || stT < HHK.skip) return; hhEv('boot:skip'); startMatch(); }
    /* sun1-kbsnd (Erik pt1022u): Done, Again, Shut off and the forfeit confirm each get a Kitsune BOY blip (A / B in the match stay silent) */
    function hhSnd(k) { try { if (A.cue) A.cue('hh', k); } catch (eS) {} hhEv('sfx:' + k); }
    function resPick(again) { if (st !== 'result' || done) return; var ag = !!(again && o.again); hhSnd(ag ? 'again' : 'done'); if (ag) finish(true); else finish(); }
    function resA() { resPick(true); }
    function sysPress(z) { hhEv('btn:' + z);
      if (st === 'boot') { skipBoot(); return; }
      if (z === 'start') { if (st === 'play' || st === 'intro') openPanel('pause'); else if (st === 'pause' || st === 'help') closePanel(); else if (st === 'result') resA(); return; }
      if (z === 'select') { if (st === 'play' || st === 'intro' || st === 'pause') openPanel('help'); else if (st === 'help') closePanel(); } }
    function fightBtn(k, dn) { /* A / B in every state; in play they drive the fighter */
      if (!dn) return;
      if (st === 'boot') { skipBoot(); return; }
      if (st === 'intro') { if (stT > 0.8) go('play'); return; }
      if (st === 'result') { if (k === 'a') resA(); else resPick(false); return; }
      if (st === 'pause' || st === 'help' || st === 'confirm') { closePanel(); return; } }
    function down(e) { if (done) return; e.preventDefault(); var q = des(e), x = q[0], y = q[1];
      if (st === 'off') return;
      var z = hhZone(x, y);
      if (z === 'start' || z === 'select') { ptr[e.pointerId] = { k: 'sys', b: z }; pv[z] = 1; sysPress(z); return; }
      if (z === 'a' || z === 'sp') { var k = z === 'a' ? 'a' : 'sp'; pv[k] = 1;
        if (st === 'play') { ptr[e.pointerId] = { k: 'btn', b: k }; G.in[k] = true; if (G.press) G.press(k); return; }
        ptr[e.pointerId] = { k: 'btn', b: k, vis: 1 }; fightBtn(k, true); return; }
      if (st === 'help') { closePanel(); return; }
      if (st === 'boot') { skipBoot(); return; }
      if (st === 'intro') { if (stT > 0.8) go('play'); return; } if (st !== 'play') return;
      if (z === 'pad' || z === 'stk') { var old = dirPtr(); if (old != null && !e.isPrimary) return; if (old != null) { delete ptr[old]; padOff(); }
        var P = ptr[e.pointerId] = z === 'pad' ? { k: 'pad', x0: x, y0: y } : { k: 'stk', ax: x, ay: y, fy: y }; try { cv.setPointerCapture(e.pointerId); } catch (eC) {} if (z === 'pad') padSet(P, x, y); } }
    function move(e) { var P = ptr[e.pointerId]; if (!P || done || st !== 'play') return; var q = des(e); if (P.k === 'pad') { padSet(P, q[0], q[1]); if (!P.up && P.y0 - q[1] > HHC.jump && P.y0 - q[1] > Math.abs(q[0] - P.x0) * 0.8) { P.up = 1; jump(G.in.l ? -30 : G.in.r ? 30 : 0); } } else if (P.k === 'stk') stkSet(P, q[0], q[1]); }
    function up(e) { var P = ptr[e.pointerId]; if (!P) return; delete ptr[e.pointerId]; if (P.k === 'pad' || P.k === 'stk') padOff(); else if (P.k === 'sys') pv[P.b] = 0; else if (P.k === 'btn') { pv[P.b] = 0; if (!P.vis) { G.in[P.b] = false; if (G.release) G.release(P.b); } } }
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    var KD = { ArrowLeft: 'l', ArrowRight: 'r', a: 'l', d: 'r' }, KU = { ArrowUp: 1, w: 1, ' ': 1 }, KA = { z: 'a', j: 'a', x: 'sp', k: 'sp' }, KS = { Enter: 'start', Shift: 'select' }, held = {};
    function key(e, dn) { if (done) return; var k = e.key; if (!(k in KD || k in KU || k in KA || k in KS || k === 'Escape')) return; e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (k === 'Escape') { if (dn && !held[k]) shutOff('esc'); held[k] = dn; return; }
      if (st === 'off') return;
      if (KS[k]) { var z = KS[k]; pv[z] = dn ? 1 : 0; if (dn && !held[k]) sysPress(z); held[k] = dn; return; }
      if (KA[k] && st !== 'play') { var b0 = KA[k]; pv[b0] = dn ? 1 : 0; if (dn && !held[k]) fightBtn(b0, true); held[k] = dn; return; }
      if (st === 'boot') { if (dn) skipBoot(); return; }
      if (st === 'intro') { if (dn && stT > 0.8) go('play'); return; }
      if (st === 'help') { if (dn) closePanel(); return; }
      if (st !== 'play') return;
      if (KD[k]) { G.in[KD[k]] = dn; return; } if (KU[k]) { if (dn && !held[k]) jump(G.in.l ? -30 : G.in.r ? 30 : 0); held[k] = dn; return; }
      if (KA[k]) { var b = KA[k]; pv[b] = dn ? 1 : 0; if (dn && !held[k]) { G.in[b] = true; if (G.press) G.press(b); } else if (!dn && held[k]) { G.in[b] = false; if (G.release) G.release(b); } held[k] = dn; } }
    function go(k) { st = k; stT = 0; if (k === 'play') fought = true; hhEv('st:' + k); }
    /* ---- pause / controls / confirm: one green panel on the LCD; the game stops stepping and the frame holds ---- */
    var HELP = desk ? [['\u2190 \u2192', 'Walk'], ['\u2191 / W / Space', 'Jump'], ['Z / J', 'A \u00b7 Attack (tap for a 3-hit combo)'], ['X / K', 'B \u00b7 Special (hold to charge, SUPER when it glows)'], ['Enter', 'START \u00b7 Pause'], ['Shift', 'SELECT \u00b7 Controls'], ['Esc', 'Shut off']]
      : [['\u25c0 \u25b6', 'Drag left / right to walk'], ['\u25b2', 'Swipe up to jump'], ['A', 'Attack (tap for a 3-hit combo)'], ['B', 'Special (hold to charge, SUPER when it glows)'], ['START', 'Pause'], ['SELECT', 'Controls'], ['OFF\u00b7ON', 'Shut off']];
    function panelBtn(txt, hot, fn) { var b = document.createElement('button'); b.type = 'button'; if (hot) b.className = 'pri'; b.innerHTML = txt; b.addEventListener('click', function (e) { e.stopPropagation(); fn(); }); return b; }
    function openPanel(kind) { if (done || st === 'off') return; if (panel) { panel.remove(); panel = null; } else pback = st; dropHeld(); st = kind; pkind = kind; stT = 0; hhEv('st:' + kind);
      panel = document.createElement('div'); panel.className = 'hhpan ' + kind; panel.style.cssText = 'left:' + (ox + (SX + 16) * s) + 'px;width:' + ((SW - 32) * s) + 'px;top:' + (oy + (SY + (kind === 'help' ? 40 : 120)) * s) + 'px';
      if (kind === 'help') { panel.innerHTML = '<b>CONTROLS</b><ul>' + HELP.map(function (r) { return '<li><kbd>' + r[0] + '</kbd><span>' + r[1] + '</span></li>'; }).join('') + '</ul><small>' + (desk ? 'Shift or any key to go back' : 'Tap anywhere to go back') + '</small>'; panel.addEventListener('click', function (e) { e.stopPropagation(); closePanel(); }); }
      else { var row = document.createElement('div'); row.className = 'row';
        panel.innerHTML = kind === 'pause' ? '<b>PAUSED</b>' : '<b>SHUT OFF?</b><p>The match is on. You forfeit \u00a5' + wgr + '.</p>';
        if (kind === 'pause') { row.appendChild(panelBtn('<i>A</i>Resume', 1, function () { closePanel(); })); row.appendChild(panelBtn('Shut off', 0, function () { shutOff('pause'); })); }
        else { row.appendChild(panelBtn('<i>A</i>Keep playing', 1, function () { closePanel(); })); row.appendChild(panelBtn('Shut off \u00b7 \u2212\u00a5' + wgr, 0, function () { powerDown(); })); }
        panel.appendChild(row); }
      el.appendChild(panel); sg.setTransform(1, 0, 0, 1, 0, 0); sg.fillStyle = 'rgba(15,56,15,.55)'; sg.fillRect(0, 0, SW, SH); present(); }
    function closePanel(silent) { if (!panel) return; panel.remove(); panel = null; pkind = ''; if (silent) return; var b = pback === 'intro' ? 'intro' : pback === 'result' ? 'result' : 'play'; st = b; stT = b === 'intro' ? 0.9 : 0; hhEv('st:' + b); last = performance.now(); }
    /* ---- Shut off ---- */
    function shutOff(src) { if (done || st === 'off') return; hhEv('shut:' + (src || 'switch'));
      if (wgr && fought && !res && st !== 'confirm') { openPanel('confirm'); return; }
      powerDown(); }
    function powerDown() { if (done || st === 'off') return; var pst = st === 'pause' || st === 'help' || st === 'confirm' ? pback : st, ff = st === 'confirm'; closePanel(true); dropHeld();
      offRes = pst === 'result'; st = 'off'; stT = 0; offT = 0; led = false; hhEv('st:off'); hhEv('switch:off');
      try { if (A.fgMusOff) A.fgMusOff(); if (root.AUDIO && root.AUDIO.music) root.AUDIO.music(null); } catch (eO) {}
      hhSnd(ff ? 'forfeit' : 'off');
      bx.classList.remove('on'); if (rb) rb.style.display = 'none'; lv.disabled = true;
      lastFr = document.createElement('canvas'); lastFr.width = SW; lastFr.height = SH; lastFr.getContext('2d').drawImage(scr, 0, 0); }
    function tick(ts) { if (done) return; var dt = Math.min(0.05, Math.max(0, (ts - last) / 1000)); last = ts; t += dt; stT += dt;
      if (st === 'off') { offT += dt; knob = Math.max(0, 1 - offT / HHK.knob);
        if (offT >= HHK.off && !el.classList.contains('lower')) { el.classList.add('lower'); hhUnfreeze(hid); hid = null; hhEv('lower'); }
        if (offT >= HHK.off + HHK.lower) { if (offRes) finish(); else kill(true); return; }
        draw(); raf = requestAnimationFrame(tick); return; }
      if (hw < 5 && A.hhWarm && ((st === 'boot' && stT > 0.4) || st === 'intro')) { A.hhWarm(hw); hw++; } /* sun1-kbsnd: one voice piece per frame */
      if (st === 'boot') { knob = Math.min(1, stT / HHK.sw); if (stT >= HHK.sw) led = true;
        if (!pinged && stT >= HHK.land) { pinged = true; try { if (A.cue) A.cue('hh', 'ping'); } catch (eS) {} hhEv('sfx:ping'); }
        if (stT >= HHK.boot) startMatch(); }
      if (st === 'intro' && stT > 2.6) go('play');
      if (st === 'play') { var r = G.step(dt); if (o.ch && !mid) { try { var pe = G._pe(), P = pe && pe[0]; if (P && P.hp > 0 && P.hp / P.max < 0.3 && G.phase() === 'fight') midSay('low'); } catch (eP) {} }
        if (r === 'clear' || r === 'win') end(true); else if (r === 'dead') end(false); }
      if (st === 'pause' || st === 'help' || st === 'confirm') { present(); raf = requestAnimationFrame(tick); return; } /* the frame holds; only the buttons redraw */
      draw(); raf = requestAnimationFrame(tick); }
    function draw() { var K = A.K; sg.setTransform(1, 0, 0, 1, 0, 0);
      if (st === 'off') { if (lastFr && offT <= HHK.off + 0.06) { var f = Math.min(1, offT / HHK.off); sg.drawImage(lastFr, 0, 0); sg.globalAlpha = f; sg.fillStyle = HHK.unlit; sg.fillRect(0, 0, SW, SH); sg.globalAlpha = 1; } }
      else if (st === 'boot') { var lit = Math.max(0, Math.min(1, (stT - HHK.sw) / (HHK.lit - HHK.sw))); sg.fillStyle = HHK.unlit; sg.fillRect(0, 0, SW, SH);
        if (lit > 0) { sg.globalAlpha = lit; sg.fillStyle = '#9bbc0f'; sg.fillRect(0, 0, SW, SH); var k = Math.max(0, Math.min(1, (stT - HHK.lit) / (HHK.land - HHK.lit))); logo = hhLogo(sg, SW / 2, -40 + k * 240); sg.globalAlpha = 1;
          if (stT >= HHK.land) K.txt(sg, '\u00ae KITSUNE SOFT', SW / 2, 240, 12, '#306230', 'center', 800); } }
      else { if (st === 'intro' && G.introDraw) { if (root.FFF_HH_INTRO_FULL) G.draw(sg, t); G.introDraw(sg, stT); } else G.draw(sg, t); /* sun1-perf: the VS intro paints the whole LCD opaque (gradient fillRect 0,0,SW,SH), so the arena frame under it was drawn and thrown away every intro frame; skipped (FFF_HH_INTRO_FULL = 1 restores it for the pixel check) */
        if (st === 'intro') { if (desk) { K.txt(sg, '\u2190 \u2192 WALK \u00b7 \u2191 JUMP \u00b7 Z ATTACK \u00b7 X SPECIAL', SW / 2, SH - 44, 11, '#fff', 'center', 800); K.txt(sg, 'ENTER PAUSE \u00b7 SHIFT CONTROLS \u00b7 ESC SHUT OFF', SW / 2, SH - 26, 11, '#fff', 'center', 800); }
          else { K.txt(sg, 'DRAG LEFT / RIGHT TO WALK', SW / 2, SH - 44, 11, '#fff', 'center', 800); K.txt(sg, 'SWIPE UP TO JUMP \u00b7 A ATTACK \u00b7 B SPECIAL', SW / 2, SH - 26, 11, '#fff', 'center', 800); } }
        if (st === 'result' && res) { sg.fillStyle = 'rgba(0,0,0,.5)'; sg.fillRect(0, 0, SW, SH); K.otxt(sg, res.won ? 'YOU WIN!' : 'YOU LOSE', SW / 2, 150, 38, res.won ? '#ffd860' : '#ff5a6a');
          (res.lines || []).forEach(function (l, i) { K.txt(sg, l, SW / 2, 214 + i * 30, 15, '#fff', 'center', 800); }); }
        hhGreen(sg, SW, SH); }
      present(); }
    function present() {
      /* plate is painted once; restore the live rects (buttons, D-pad, START / SELECT, LED, switch), then the lights and pressed buttons. The 1x LCD is a DOM canvas. */
      g.setTransform(1, 0, 0, 1, 0, 0);
      function rest(x, y, w, h) { var X = ox + x * s, Y = oy + y * s, Wd = w * s, Hd = h * s; g.clearRect(X, Y, Wd, Hd); g.drawImage(plate, X, Y, Wd, Hd, X, Y, Wd, Hd); }
      rest(288, 650, 92, 92); rest(206, 688, 104, 104); rest(14, 650, 148, 148); rest(126, 788, 138, 34); rest(14, 578, 16, 16); rest(18, 8, 74, 22);
      var pr = G.in || {}, play = st === 'play';
      press(BT.a, pv.a || (play && pr.a), 'A'); press(BT.sp, pv.sp || (play && pr.sp), 'B');
      pill(HHK.SE, pv.select); pill(HHK.ST, pv.start);
      if (play) { litPad(); var gl = G.panel && G.panel.btns && G.panel.btns[1] && G.panel.btns[1].glow && G.panel.btns[1].glow(); if (gl) { g.save(); g.globalAlpha = 0.45 + 0.35 * Math.sin(t * 8); g.strokeStyle = '#9bfa6a'; g.lineWidth = 4 * s; g.beginPath(); g.arc(ox + BT.sp[0] * s, oy + (BT.sp[1] + (pv.sp || pr.sp ? 2 : 0)) * s, 37 * s, 0, 7); g.stroke(); g.restore(); } }
      g.save(); g.translate(ox, oy); g.scale(s, s);
      if (led) { g.fillStyle = 'rgba(255,58,74,.35)'; g.beginPath(); g.arc(22, 586, 7, 0, 7); g.fill(); g.fillStyle = '#ff3a4a'; g.beginPath(); g.arc(22, 586, 4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(20.8, 584.8, 1.2, 0, 7); g.fill(); }
      A.K.rr(g, 24 + knob * 38, 13, 24, 12, 5, '#8a8f9a', 1.5, '#1b2a3c'); g.fillStyle = 'rgba(27,42,60,.45)'; for (var i = 0; i < 3; i++) g.fillRect(31 + knob * 38 + i * 4, 15.5, 1.5, 7);
      g.restore(); }
    /* pressed buttons sink 2 px into the shell (no click sound): cover the resting cap, then the cap lower and darker over a shorter shadow */
    function press(b, on, L) { if (!on) return; g.save(); g.translate(ox, oy); g.scale(s, s); g.fillStyle = '#c9c1ad'; g.beginPath(); g.arc(b[0], b[1] + 1, 32.5, 0, 7); g.fill();
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(b[0], b[1] + 3, 31, 0, 7); g.fill(); g.fillStyle = '#8c2a40'; g.beginPath(); g.arc(b[0], b[1] + 2, 31, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#1b2a3c'; g.stroke();
      A.K.txt(g, L, b[0], b[1] + 3, 18, '#e6d6da'); g.restore(); }
    function pill(b, on) { if (!on) return; g.save(); g.translate(ox + b[0] * s, oy + (b[1] + 1.5) * s); g.scale(s, s); g.rotate(-0.42); A.K.rr(g, -22, -8, 44, 16, 8, '#d6cdb6', 0); A.K.rr(g, -20, -6, 40, 12, 6, '#6c717c', 1.5, '#1b2a3c'); g.restore(); }
    /* v6567-hh: the painted D-pad lights the arm that is active (walk left / right, jump flashes the up arm); drawn only inside the existing frame, no new loop */
    function litPad() { var I = G.in, ju = t - jumpT < 0.22; if (!I.l && !I.r && !ju) return; var K = A.K, X = DP[0], Y = DP[1]; g.save(); g.translate(ox, oy); g.scale(s, s);
      function arm(on, x, y, w, h, tx, ty, d) { if (!on) return; K.rr(g, x, y, w, h, 6, '#1f7a72', 0); g.fillStyle = '#e0f8d0'; g.beginPath(); var r = 7;
        if (d === 0) { g.moveTo(tx, ty - r); g.lineTo(tx - r, ty + r * 0.6); g.lineTo(tx + r, ty + r * 0.6); } else if (d === 2) { g.moveTo(tx - r, ty); g.lineTo(tx + r * 0.6, ty - r); g.lineTo(tx + r * 0.6, ty + r); } else { g.moveTo(tx + r, ty); g.lineTo(tx - r * 0.6, ty - r); g.lineTo(tx - r * 0.6, ty + r); } g.closePath(); g.fill(); }
      arm(I.l, X - 56, Y - 19, 37, 38, X - 40, Y, 2); arm(I.r, X + 19, Y - 19, 37, 38, X + 40, Y, 3); arm(ju, X - 19, Y - 56, 38, 37, X, Y - 40, 0); g.restore(); }
    function end(won) { if (res || st === 'off') return; res = { won: won, lines: [] }; if (panel) closePanel(true); dropHeld(); try { if (A.fgMusOff) A.fgMusOff(); if (A.cue) A.cue('hh', won ? 'win' : 'lose'); } catch (eS) {} hhEv('sfx:' + (won ? 'win' : 'lose')); try { if (o.onResult) res.lines = o.onResult(won) || []; } catch (eR) { hhEv('err:res:' + (eR && eR.message)); } try { if (G.hush) G.hush(); } catch (eH) {} /* sun1-perf: no ROUND / FIGHT! call-out under the result */ go('result'); bx.classList.remove('on');
      rb = document.createElement('div'); rb.className = 'hhres'; rb.style.cssText = 'left:' + (ox + 40 * s) + 'px;width:' + (310 * s) + 'px;top:' + (oy + (SY + SH - 86) * s) + 'px';
      /* B left, A right, like the buttons below */
      var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'hhb'; b1.innerHTML = (o.again ? '' : '<i>A</i>') + '<i>B</i>Done'; b1.addEventListener('click', function (e) { e.stopPropagation(); resPick(false); }); rb.appendChild(b1);
      if (o.again) { var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'pri hha'; /* not .hot: a global .hot{…!important} paints it orange */ b2.innerHTML = '<i>A</i>Again'; b2.addEventListener('click', function (e) { e.stopPropagation(); resPick(true); }); rb.appendChild(b2); }
      el.appendChild(rb); hhEv('end:' + (o.ch || 'cpu') + ':' + (won ? 'win' : 'loss')); }
    function finish(again) { var r = res; if (again && o.again && !done) { HH_WARM = { t: performance.now(), hid: hid, prev: prev, plate: plate }; kill(false, true);
        setTimeout(function () { if (HH_WARM && HH_WARM.hid === hid) hhWarmDrop(); }, 0); } else kill(false);
      if (o.onEnd) o.onEnd(r ? r.won : false, false, again); }
    function kill(quit, warmOut) { if (done) return; var played = fought && !res; done = true; cancelAnimationFrame(raf); if (panel) { panel.remove(); panel = null; }
      try { if (G.dispose) G.dispose(); } catch (eD) {} if (!warmOut) plate.width = plate.height = 0; scr.width = scr.height = 0; cv.width = cv.height = 0; if (lastFr) lastFr.width = lastFr.height = 0; if (el.parentNode) el.parentNode.removeChild(el); HHP = null;
      if (warmOut) { hhEv('close:warm'); return; }
      hhUnfreeze(hid); hid = null; hhSpeaker(false);
      W.paused = prev.paused; W.dlg = prev.dlg; if (W.ryo) W.ryo.v = 0; W.path = []; try { if (A.fgMusOff) A.fgMusOff(); } catch (eF) {} try { wMus(); } catch (eM) {} try { yenSync(); } catch (eY) {} hhEv('close:' + (quit ? 'quit' : 'done'));
      if (quit && o.onEnd) o.onEnd(false, true, false, played); }
    HHP = { key: key, kill: kill, st: function () { return st; }, G: G, cfg: cfg, go: go, end: end, res: function () { return res; },
      shut: shutOff, sys: sysPress, btn: fightBtn, panel: function () { return pkind; }, warm: !!warm, desk: desk,
      power: function () { return { led: led, knob: knob, offT: offT, pinged: pinged, lower: el.classList.contains('lower'), logo: logo, spk: !!HH_SPK }; } };
    hhEv('open:' + (o.ch || 'cpu') + ':' + me + ':' + o.foe); if (warm) { G.start(); go('intro'); try { if (A.fgMus) A.fgMus(me); } catch (eW) {} } raf = requestAnimationFrame(tick); return true; }
  /* an Again hand-off nobody picked up: give the world back */
  function hhWarmDrop() { var w = HH_WARM; HH_WARM = null; if (!w) return; hhUnfreeze(w.hid); hhSpeaker(false); try { w.plate.width = w.plate.height = 0; } catch (e) {} W.paused = w.prev.paused; W.dlg = w.prev.dlg; try { var A = HHA(); if (A && A.fgMusOff) A.fgMusOff(); } catch (e2) {} try { wMus(); } catch (e3) {} hhEv('warm:drop'); }

  /* ======================= challengers in the world ======================= */
  function hhSpawnable(id) { var C = HH_CH[id], h = hhS(); if (C.ch === 2) { if (!h.own) return false; try { return !!C.cond(); } catch (e) { return false; } }
    if (!beaten(C.mb)) return false;
    return true; /* v6568-staffroom: they live in their rooms once their base is clear and just talk until Sota's quest is done */ }
  /* v6568-hhicon (Erik t739u / t740u / t742u): one shared rule for every NPC who gives the quest to obtain the handheld. */
  var HH_GIVE = [
    { id: 'sota', qid: 'hh_q', name: 'Arai Sota', quest: 'A Game in the Staff Room',
      open: function (h) { try { return !!(typeof beaten === 'function' && beaten('mb_lib') && !h.taught && (!h.tip || h.own)); } catch (e) { return false; } } /* v6568-staffroom: gold ! before the quest, gold ? once the handheld comes back */ }
  ];
  function hhGive(id) { for (var i = 0; i < HH_GIVE.length; i++) if (HH_GIVE[i].id === id) return HH_GIVE[i]; return null; }
  function hhGiveOpen(id) { var G = hhGive(id); if (!G) return false; try { return !!G.open(hhS()); } catch (e) { return false; } }
  function hhPaintMarks() { (W.hhS || []).forEach(function (q) { if (!q || !q.s || !q.s.el) return; var open = hhGiveOpen(q.id), m = q.s.el.querySelector('.qmark.hhq');
    if (!open) { if (m) m.remove(); return; }
    if (!m) { m = document.createElement('i'); m.className = 'qmark hhq'; m.setAttribute('aria-hidden', 'true'); q.s.el.appendChild(m); }
    m.textContent = hhS().own ? '?' : '!'; }); }
  function hhMarked(id) { var h = hhS(); if (!h.own || !h.taught) return false; /* v6568-staffroom t919u: no gold rings until Sota teaches the game */ /* v6568-hhicon (and v6567-hh pt666u): gold ring stays after the first win and when broke */ if (hhGiveOpen(id)) return false; if (id === 'glitch') return hhFive() >= 5; return true; }
  function hhClearOther(I) {
    /* drop challenger sprites/records that do not belong in this room so a leftover Talk tag or figure cannot follow you */
    W.hhS = (W.hhS || []).filter(function (q) {
      var here = I && HH_CH[q.id] && HH_CH[q.id].id === I.id && q.s && q.s.el && q.s.el.parentNode;
      if (!here && q.s) { q.s.gone = 1; try { if (q.s.el && q.s.el.parentNode) q.s.el.remove(); } catch (e) {} }
      return !!here;
    });
    try {
      var host = (typeof layer !== 'undefined' && layer) || document.getElementById('wisp');
      if (host) [].forEach.call(host.querySelectorAll('.hhstu'), function (e) {
        var id = e.dataset.hh, C = id && HH_CH[id];
        if (!I || !C || C.id !== I.id) e.remove();
      });
    } catch (e) {}
    try {
      var prefix = I && I.id ? I.id + ':hh:' : null;
      W.tagL = (W.tagL || []).filter(function (t) {
        return !t || !t.key || t.key.indexOf(':hh:') < 0 || (prefix && t.key.indexOf(prefix) === 0);
      });
    } catch (e) {}
  }
  var HH_ROOMS = { hstaff: 1, c1a: 1, c1b: 1, cmus: 1, train: 1 }; /* v6568-staffroom: non-dungeon rooms that hold challengers */
  function hhSpawn() { var I = W.inside; hhClearOther(I); if (!I) return; var D = INT[I.id]; if (!D || !(D.dg || HH_ROOMS[I.id])) return;
    if (W.cut || W.intBul) return;
    HH_ORDER.concat(HH_ORDER2).forEach(function (id) { var C = HH_CH[id]; if (C.id !== I.id || !hhSpawnable(id)) return; if (W.hhS.some(function (q) { return q.id === id; })) return;
      var at, talk, R = null, s;
      if (C.ch === 2) { s = hhC2Sprite(id); if (!s) return; W.hhS.push({ id: id, s: s, talk: C.talk.slice(), th: C.th }); hhEv('spawn:' + id); return; }
      if (C.lib) { R = LIBG[C.room]; var q = LSHP[C.lib]; at = lw(R, q.at); talk = lw(R, q.talk); } else { at = C.at.slice(); talk = C.tk ? C.tk.slice() : [C.at[0], C.at[1] + 44]; }
      if (C.seat) { s = intSprite(C.art, SPH, 'ldaze'); s.el.classList.add('hhstu'); s.x = at[0]; s.y = at[1]; place(s, 0); celLoop(s, C.seat[0], C.seat[1], { ms: 420 }); }
      else { s = stuSprite0(C.npc, 1); if (!s) return; s.el.classList.add('hhstu'); s.x = at[0]; s.y = at[1]; place(s, 0); waddle(s, 0, C.fa || 0); }
      s.el.dataset.hh = id; if (id === 'glitch') { s.el.classList.add('hhglitch'); talk = [at[0] + 56, at[1] + 20]; }
      W.hhS.push({ id: id, s: s, talk: talk, th: C.seat ? 84 : 96 }); hhEv('spawn:' + id); }); try { hhPaintMarks(); } catch (eP) {} }
  function hhTags() { var I = W.inside; if (!I || !W.hhS || !W.hhS.length) return []; return W.hhS.filter(function (q) { return q.s.el && q.s.el.parentNode && HH_CH[q.id].id === I.id; }).map(function (q) { var open = hhGiveOpen(q.id), mk = !open && hhMarked(q.id);
      return { key: I.id + ':hh:' + q.id, lab: 'Talk', x: q.s.x, y: q.s.y - q.th, below: false, ax: q.talk[0], ay: q.talk[1], R: HH_CH[q.id].ch === 2 ? 84 : 78 /* v6568-hhch2: live town-NPC size */, vm: false, cls: mk ? ' vs' : (open ? ' hhq' : ''), hhIcon: mk, hhQuest: open, fn: function () { hhTalk(q.id, q); } }; }); }
  function hhSig() { var h = SAVE.hh, n = (W.hhS || []).length; return ':hh' + (h && h.own ? 1 : 0) + (h && h.tip ? 1 : 0) + (h && h.taught ? 't' : '') + Object.keys((h && h.beat) || {}).join('') + n + (W.cut || W.intBul ? 'c' : ''); }
  function hhFace(q) { if (!q || !q.s || HH_CH[q.id].seat || HH_CH[q.id].sit) return; try { waddle(q.s, 0, Math.atan2(W.ryo.y - q.s.y, W.ryo.x - q.s.x)); } catch (e) {} }
  function hhTalk(id, q) { try { hhGfindStash('talk'); } catch (eT) {} var h = hhS(), C = HH_CH[id]; hhEv('talk:' + id); hhFace(q); if (!h.met) h.met = {}; if (!h.met[id]) { h.met[id] = 1; save(); } /* v6568-challengers: met = talked to (Codex Challengers tab unlocks the entry) */
    if (id === 'sota' && !h.taught) { hhSota(q); return; }
    if (!C.ch && !h.taught) { hhChatOnly(id); return; } /* t919u: talk normally only until the quest is done */
    if (C.ch === 2 && C.pre1 && !h.c2['p1:' + id]) { h.c2['p1:' + id] = 1; save(); W.dlg = true; scene(null, C.pre1.map(function (l) { return [l[0], l[1], { mood: 'neutral' }]; }), function () { W.dlg = false; hhAsk(id); }); return; }
    if (!C.ch && HH_CHAT[id] && !(id === 'glitch' && hhFive() < 5)) { var cl = hhPick('chat1:' + id, HH_CHAT[id]); W.dlg = true; scene(null, [[cl[0], cl[1], { mood: 'neutral' }]], function () { W.dlg = false; hhAsk(id); }); return; }
    if (id === 'glitch' && hhFive() < 5) { W.dlg = true; scene(null, [['glitch', 'Five names first. Then we\u2019ll talk.', { mood: 'neutral' }]], function () { W.dlg = false; }); return; }
    hhAsk(id); }
  function hhChatOnly(id) { var L = HH_CHAT[id] || [[HH_CH[id].npc, 'Hey.']], cl = hhPick('chat0:' + id, L); W.dlg = true; scene(null, [[cl[0], cl[1], { mood: 'neutral' }]], function () { W.dlg = false; }); hhEv('chat0:' + id); }
  /* ---------- v6568-staffroom (GGD-107): Arai Sota, the On-Call Room (FF8-style talk menu) ---------- */
  var SOTA_L = {
    open: [['s_boy', 'Psst. You hear the gym floors hum if you stand still? Everybody\u2019s talking about it.', { mood: 'neutral' }],
      ['s_boy', 'Sorry. I get like that. You play Sh\u014dnen Showdown? I do. Constantly.', { mood: 'happy' }]],
    again: [['s_boy', 'Back already? Gossip, or the game?', { mood: 'neutral' }]],
    gossip: [[['s_boy', 'Okay, so\u2014the nurse circled her own name on the duty roster. Twice. Nobody else showed. And the teachers all took off after last bell. Tea\u2019s still warm, though. Weird, right?', { mood: 'neutral' }]],
      [['s_boy', 'Mio counts the hums. Seven a minute. I timed it too. She\u2019s right, which is worse.', { mood: 'neutral' }]],
      [['s_boy', 'The janitor leaves his key ring on the cart by the nurse\u2019s door. Every day. Same hook. Just saying.', { mood: 'neutral' }]]],
    game: [['s_boy', 'I\u2019m hiding in here. Teachers grabbed my console last week. Confiscated. In a box. That one\u2019s locked in the duty desk, and the key went home with the teacher on call.', { mood: 'neutral' }],
      ['s_boy', 'There\u2019s another one in the Staff Room building, on Staff Walk. The teachers keep a whole confiscation box in the Staff Room. Don\u2019t just waltz in. That place is crawling with possessed guys. Be careful, okay?', { mood: 'neutral' }],
      ['s_boy', 'Here. I swiped this off the janitor\u2019s key ring. Staff Room. Bring it back before he notices.', { mood: 'happy' }],
      ['ryo', 'You stole a key for a video game.', { mood: 'neutral' }], ['s_boy', 'Borrowed. For a fighting game. Big difference.', { mood: 'happy' }]],
    remind: [['s_boy', 'Staff Room building, on Staff Walk. You\u2019ve got the key. Staff Room, the box that says \u6ca1\u53ce. If it\u2019s not there, they moved it somewhere.', { mood: 'neutral' }]],
    back: [['s_boy', 'No way. You actually got one. A Kitsune BOY. With the cartridge in!', { mood: 'happy' }],
      ['s_boy', 'Okay. Lesson one. Shake it awake, B A on the title. Pick a fighter. Left side moves, A hits, B guards.', { mood: 'neutral' }],
      ['s_boy', 'Guard eats the hit. Then you punish. Fill the meter, and your SUPER goes off. That\u2019s it. That\u2019s the whole game. Everything else is reading people.', { mood: 'neutral' }],
      ['s_boy', 'Everyone who plays has a gold ring on their chat bubble now. Find them. But first\u2014me. Quick match. Loser buys my soda.', { mood: 'happy' }]] };
  function hhSota(q) { var h = hhS(); W.dlg = true;
    if (h.own) { scene(null, SOTA_L.back, function () { h.taught = 1; save(); hhEv('taught'); try { if (typeof qBanner === 'function') qBanner('QUEST COMPLETE', 'A Game in the Staff Room', 'Gold-ringed chat bubbles are challengers now'); } catch (eB) {} tagsRebuild(); hhGo('sota'); }); return; }
    scene(null, h.tip ? SOTA_L.again : SOTA_L.open, function () { hhSotaMenu(); }); }
  function hhSotaMenu() { var h = hhS(); W.dlg = true; hhEv('sota:menu');
    dialog('<b>Arai Sota</b><p class="q">' + (h.tip ? 'Gossip, or how to get in?' : 'Want the latest gossip, or should I tell you about the game?') + '</p>', [
      ['Latest gossip', function () { var L = hhPick('sota:gossip', SOTA_L.gossip); W.dlg = true; scene(null, L, function () { hhSotaMenu(); }); }],
      [h.tip ? 'About the Staff Room' : 'Tell me about the game', function () { W.dlg = true; if (h.tip) { scene(null, SOTA_L.remind, function () { hhSotaMenu(); }); return; } scene(null, SOTA_L.game, function () { hhQuestStart(); }); }, 'hot'],
      ['Later', function () { W.dlg = false; hhEv('sota:bye'); }]], 's_boy', { choice: 1, name: 'Arai Sota' }); }
  function hhQuestStart() { var h = hhS(); h.tip = 1; h.key = 1; save(); hhEv('tip'); hhEv('key'); AU.play('pickup', { gain: 0.8 });
    try { if (typeof qBanner === 'function') qBanner('NEW QUEST', 'A Game in the Staff Room', 'Go to the Staff Room building on Staff Walk'); } catch (eB) {}
    toast('Got: \ud83d\udd11 Staff Room Key'); W.dlg = false; tagsRebuild(); }
  function hhMoneyStrip(id) { var m = hhMoney(id), x = hhMax(id), d = document.createElement('div'); d.className = 'hhm' + (m ? '' : ' broke'); d.setAttribute('data-hhm', m + '/' + x);
    d.innerHTML = '<span class="n">' + HH_SHORT[id] + '\u2019s money</span><b>\u00a5' + m + '/\u00a5' + x + '</b><u style="width:' + Math.round(100 * m / Math.max(1, x)) + '%"></u>'; return d; }
  function hhDlgPlace(el, nm) { var d = document.getElementById('wdlg'); if (!d) return; var n = d.querySelector('.d3-nm, .d2-nm'); if (n && n.parentNode) n.parentNode.insertBefore(el, n.nextSibling); else { var l = d.querySelector('.d2-list'); if (l && l.parentNode) l.parentNode.insertBefore(el, l); } }
  function hhAsk(id) { var h = hhS(), C = HH_CH[id], first = !h.beat[id], broke = !first && hhMoney(id) < 1, yen = SAVE.items | 0, cap = HH_CAP[id];
    var info = 'Sh\u014dnen Showdown \u00b7 plays ' + HH_FIG[C.f] + ' (CPU ' + hhStarTxt(C.st) + ')' + (C.cheat ? ' + a hidden rule' : '') + ' \u00b7 ' + (first ? 'first win: +\u00bc\u2605 for ' + HH_FIG[h.sel] + '' : broke ? 'rematch \u00b7 no bet, ' + HH_SHORT[id] + ' is out of money' : yen < 1 ? 'rematch \u00b7 no bet, you have no yen' : 'rematch \u00b7 optional bet \u00a51\u2013\u00a5' + cap + ' \u00b7 winnings come out of ' + HH_SHORT[id] + '\u2019s money');
    var q = first ? C.q : broke ? 'I\u2019m broke. Play for fun?' : 'Back for another round?';
    var bt = [['Not now', function () { hhEv('ask:no:' + id); }], [broke ? 'Play for fun' : 'Play', function () { hhGo(id); }, 'hot']];
    if (C.ch === 2) bt.splice(1, 0, ['Talk', function () { hhChat(id); }]); /* v6568-hhch2: banter first, then back to the same question */
    dialog('<b>' + C.n + '</b><p class="q">\u201c' + q + '\u201d</p><p class="dim">' + info + '</p>', bt, C.npc, { versus: 1 });
    if (!first) try { hhDlgPlace(hhMoneyStrip(id)); } catch (eM) {}
    hhEv('ask:' + id + (broke ? ':broke' : '')); }
  /* the bet itself is a spoken exchange between Ryo and the student: it uses the overworld dialogue UI (name plate, portrait, line, buttons), not the handheld LCD */
  function hhBetAsk(id, cb) { var C = HH_CH[id], n = hhBetMax(id); if (n < 1) { cb(0); return; }
    var btns = [['No bet', function () { hhEv('bet:no:' + id); cb(0); }, 'hot']];
    for (var i = 1; i <= n; i++) btns.push(['\u00a5' + i, (function (v) { return function () { hhEv('bet:pick:' + id + ':' + v); cb(v); }; })(i)]);
    dialog('<b>' + C.n + '</b><p class="q">\u201c' + HH_BETQ[id] + '\u201d</p><p class="dim">You have \u00a5' + (SAVE.items | 0) + ' \u00b7 the winner takes the stake</p>', btns, C.npc, { versus: 1 });
    try { var d = document.getElementById('wdlg'); d.classList.add('hhbet'); d.style.setProperty('--hhn', n); hhDlgPlace(hhMoneyStrip(id)); } catch (eB) {}
    hhEv('bet:ask:' + id + ':' + n); }
  function hhGo(id) { var h = hhS(), rem = !!h.beat[id], ex = hhWalkUp(id); save(); W.dlg = true;
    function start(wg) { hhChallenge(id, wg | 0); }
    function walk(wg) { if (ex && ex.length) scene(null, hhLines(ex), function () { start(wg); }); else start(wg); }
    if (rem && hhBetMax(id) > 0) hhBetAsk(id, walk); else walk(0); }
  function hhChallenge(id, wg) { var h = hhS(), C = HH_CH[id], first = !h.beat[id], me = h.sel, dbl = (h.cOn === 'dbl' && h.cheats.dbl ? 'p' : '') + (C.cheat ? 'e' : ''), rw = (h.cOn === 'rw' && h.cheats.rw ? 'p' : '') + (C.rewind ? 'e' : ''); wg = first ? 0 : Math.min(wg | 0, hhBetMax(id));
    hhPlay({ foe: C.f, foeSt: C.st, me: me, ch: id, dbl: dbl, rw: rw, wager: wg, ai: C.ai || '', title: 'VS ' + C.n.toUpperCase(),
      onResult: function (won) { return hhReward(id, won, first, me, wg); },
      onEnd: function (won, quit, again, played) { W.dlg = true; if (quit) { if (wg && played) { var d = hhSettle(id, false, wg); toast('Forfeit: \u2212\u00a5' + Math.abs(d)); } W.dlg = false; return; } hhAfter(id, won, first); } }); }
  function hhReward(id, won, first, me, wg) { var h = hhS(), C = HH_CH[id], out = []; if (won) h.w = (h.w | 0) + 1; else h.l = (h.l | 0) + 1;
    if (!h.rec) h.rec = {}; var rq = h.rec[id] || (h.rec[id] = { w: 0, l: 0 }); if (won) rq.w++; else rq.l++; /* v6568-challengers: a per-challenger record for the Codex Challengers tab */
    if (won && first) { var s0 = hhStars(me); h.beat[id] = 1; if (h.bn.indexOf(id) < 0) h.bn.push(id); h.qs[me] = (h.qs[me] | 0) + 1; out.push('+\u00bc\u2605 ' + HH_FIG[me].toUpperCase());
      if (hhStars(me) > s0) { out.push(HH_FIG[me].toUpperCase() + ' ' + hhStarTxt(hhStars(me)) + ' \u00b7 ALL STATS UP'); h.starUp = me; }
      if (h.starUp === me) { var npk = hhPerk(me, hhStars(me)); if (npk) out.push('NEW PERK: ' + npk[0].toUpperCase()); } /* v6568-hhsp: each star brings a perk */
      if (!h.unl[C.f]) { h.unl[C.f] = 1; out.push('NEW FIGHTER: ' + HH_FIG[C.f].toUpperCase()); h.newF = C.f; }
      if (id === 'glitch') { h.cheats.dbl = 1; h.rumor = 1; } /* v6568-cheats: Cartridge Case + card decide load; v6568-hhch2: rumor, not a Ch1 journal lead */
      if (HH_CH[id].ch === 2) hhRumor(id, out); }
    else if (!first) { wg = wg | 0; /* rematch: no free payout any more, only the stake changes hands */
      if (wg) { var d = hhSettle(id, won, wg), m = hhMoney(id); out.push(d >= 0 ? 'BET WON +\u00a5' + d : 'BET LOST \u2212\u00a5' + Math.abs(d)); out.push(HH_SHORT[id].toUpperCase() + '\u2019S MONEY \u00a5' + m + '/\u00a5' + hhMax(id)); if (won && !m) out.push('CLEANED OUT'); }
      else out.push(won ? 'NO BET \u00b7 JUST FOR FUN' : 'Rematch anytime.'); }
    else out.push('No star this time. Talk to them again.');
    save(); hhEv('reward:' + id + ':' + (won ? 'w' : 'l') + ':' + (first ? 1 : 0)); return out; }
  function hhAfter(id, won, first) { var h = hhS(), C = HH_CH[id], L = [], ex = hhAfterLines(id, won, won && first);
    var c1 = hhC1Line(id, won); if (c1) L.push(c1); /* sun1-challines: the challenger speaks first */
    if (won && first && id === 'glitch') L = L.concat(hhConfront()); /* v6568-cheats */
    if (won && first && id === 'glitch') L.push(['glitch', 'Fine. The code\u2019s yours. Heard there\u2019s a tournament at an arcade across town. Real players only.', { mood: 'neutral' }]);
    if (C.ch === 2) L = L.concat(hhC2After(id, won, first)); else if (ex) L = L.concat(hhLines(ex));
    if (won && first && id !== 'glitch' && !C.ch && hhFive() === 5 && !h.hint) { h.hint = id; L = L.concat(hhHint(C)); } /* v6568-cheats: fifth student in their own voice */
    save(); var fin = function () { W.dlg = false; tagsRebuild(); if (won && first) { if (id === 'glitch') { hhCheatCard('dbl', function () { toast('Cheat pocket: DOUBLE SHOT'); }); } else if (C.ch === 2 && h.rumT) toast(h.rumT + (h.newF ? ' \u00b7 New fighter: ' + HH_FIG[h.newF] : '')); else if (h.newF) toast('New fighter: ' + HH_FIG[h.newF]); }
      h.rumT = null;
      h.newF = null; h.starUp = null; save(); hhEv('after:' + id); };
    if (L.length) scene(null, L, fin); else fin(); }
  /* ---------- v6568-hhch2: town customers ---------- */
  function hhC2Look(id) { var C = HH_CH[id], k = C.npc; if (C.lk) return; C.lk = 1; /* own sheets (world/<pre>_*.webp), own name, own scale, own painted bust */
    try { nqOwnLook(k, C.pre, C.base); } catch (e) { ['walk', 'idle', 'map', 'fig'].forEach(function (sh) { IMG[k + '_' + sh] = 'world/' + C.pre + '_' + sh + '.webp'; }); }
    try { NM[k] = C.n; C2K[k] = C.k; } catch (e2) {} }
  function hhC2Sprite(id) { var C = HH_CH[id]; hhC2Look(id); var s;
    try { s = c2Npc(C.npc, C.at[0], C.at[1], C.fa || 0); } catch (e) { hhEv('err:c2spr:' + id + ':' + (e && e.message)); return null; }
    if (!s || !s.el) return null; s.el.classList.add('hhstu', 'hhc2'); s.el.dataset.hh = id;
    if (C.sit) { s.el.style.marginTop = '30px'; s.el.style.clipPath = 'inset(0 0 52% 0)'; } /* seated, like the Kissa Gekko customers */
    return s; }
  function hhC2Rum() { var h = hhS(); return HH_ORDER2.filter(function (k) { return h.beat[k]; }).length; }
  function hhRumor(id, out) { var h = hhS(); if (h.rum[id]) return; var n = hhC2Rum(); h.rum[id] = n; out.push('RUMOR ' + n + ' / 5');
    h.rumT = n >= 3 && !h.tq ? 'Rumor ' + n + '/5 \u00b7 ask the Regular at the Neon Game Center' : 'Tournament rumor ' + n + '/5'; hhEv('rumor:' + id + ':' + n); }
  function hhC2After(id, won, first) { var C = HH_CH[id], h = hhS(), L = [], nl = function (a) { return (a || []).map(function (l) { return [l[0], l[1], { mood: 'neutral' }]; }); };
    if (won && first) { L = nl(C.first); var n = h.rum[id] | 0; if (n >= 1 && HH_RUMOR[n - 1]) L.push([C.npc, HH_RUMOR[n - 1], { mood: 'neutral' }]);
      if (n === 3 && !h.tq) L.push(['aoi', 'Three of them say the same thing. The Regular at the Neon Game Center.', { mood: 'neutral' }]); }
    else if (won) L = nl(C.rem); else L = nl(C.loss);
    var ex = hhAfterLines(id, won, won && first); if (ex && !(won && first)) L = L.concat(hhLines(ex)); return L; }
  function hhChat(id) { var C = HH_CH[id], ex = hhPick('c2chat:' + id, C.chat); hhEv('chat:' + id); W.dlg = true;
    scene(null, (ex || []).map(function (l) { return [l[0], l[1], { mood: 'neutral' }]; }), function () { W.dlg = false; hhAsk(id); }); }
  /* the Regular (j6_gamer, Neon Game Center): after three rumors he gets a "The tournament" option that starts the journal quest; the bracket is coming soon */
  function hhRegHook() { var P6 = hhP6(); if (!P6 || !P6.TALK || !P6.TALK.j6_gamer || P6.TALK.j6_gamer.hh) return; var t0 = P6.TALK.j6_gamer;
    var f = function () { var h = SAVE.hh ? hhS() : null; if (!h || !h.own || (hhC2Rum() < 3 && !h.tq)) return t0.apply(this, arguments); if (W.dlg || W.cut) return true;
      var q = h.tq ? 'Bracket\u2019s not ready. Soon. Keep your thumbs warm.' : 'You two again. Something on your mind?';
      dialog('<b>Regular</b><p class="q">\u201c' + q + '\u201d</p><p class="dim">' + (h.tq ? 'The Arcade Tournament \u00b7 coming soon' : 'Three regulars told you about a tournament') + '</p>',
        [['Arcade stuff', function () { t0(); }], [h.tq ? 'The tournament?' : 'The tournament', function () { hhTourney(); }, 'hot']], 'j6_gamer');
      hhEv('reg:ask:' + (h.tq ? 1 : 0)); return true; };
    f.hh = 1; P6.TALK.j6_gamer = f; }
  function hhTourney() { var h = hhS(); W.dlg = true;
    if (h.tq) { scene(null, [['j6_gamer', 'Still putting the bracket together. Handhelds only. I\u2019ll call your names. Coming soon.', { mood: 'neutral' }]], function () { W.dlg = false; }); return; }
    scene(null, [['ryo', 'We heard you\u2019re running a tournament.', { mood: 'neutral' }],
      ['j6_gamer', 'Who talked? \u2026 The regulars. Of course. Fine. Sh\u014dnen Showdown, handhelds only, real players.', { mood: 'neutral' }],
      ['j6_gamer', 'You beat three of them, so you\u2019re in. I\u2019m still getting the bracket together. Come back soon.', { mood: 'neutral' }],
      ['aoi', 'Write our names down. Neatly.', { mood: 'neutral' }]], function () { h.tq = 1; save(); W.dlg = false; hhEv('tq:start'); toast('Journal: The Arcade Tournament'); tagsRebuild(); }); }
  function tagsRebuild() { try { W.tagSig = ''; tagsBuild(); } catch (e) {} }
  function hhPractice() { var h = hhS(), pool = HH_FORDER.filter(function (f) { return f !== h.sel; }), foe = pool[Math.floor(Math.random() * pool.length)];
    hhPlay({ foe: foe, foeSt: 1.5, me: h.sel, ch: '', dbl: h.cOn === 'dbl' && h.cheats.dbl ? 'p' : '', rw: h.cOn === 'rw' && h.cheats.rw ? 'p' : '', title: 'VS CPU \u00b7 PRACTICE', again: 1,
      onResult: function (won) { var hs = hhS(); if (won) hs.w = (hs.w | 0) + 1; else hs.l = (hs.l | 0) + 1; save(); return ['Practice \u00b7 no stars, no yen']; },
      onEnd: function (won, quit, again) { if (again) { hhPractice(); return; } if (W.ptab === 'hh') pause('hh'); } }); }

  /* ======================= the Staff Room ======================= */
  INT.hall.spots.forEach(function (s) { if (s.id === 'lockers' && s.r[0] === 1604) { s.r = [1700, 72, 1766, 224]; s.at = [1733, 246]; } });
  INT.hall.spots.push({ id: 'sdoor', r: [1600, 70, 1690, 214], at: [1645, 246], face: 3 });
  TRANS.sdoor = 1; CLS_DOOR.sdoor = 'hstaff';
  CLS_OBJ.hstaff = [{ id: 'cbox', r: [640, 336, 712, 380], at: [676, 458], face: 3 }, { id: 'cab', r: [96, 176, 202, 250], at: [150, 268], face: 3 }, { id: 'tea', r: [736, 172, 882, 252], at: [808, 270], face: 3 }];
  INT.hstaff = clsInt('hstaff', 'On-Call Room', 'sdoor', [[96, 170, 204, 254], [736, 160, 884, 254], [204, 262, 420, 442], [514, 262, 730, 442], [96, 466, 300, 542], [128, 542, 264, 570], [750, 450, 854, 552], [846, 494, 902, 570]]);
  INT.hstaff.src = 'world/int_staff.webp'; INT.hstaff.stu = 1;
  TAGS_IN.hstaff = { chalk: 1, cbox: 1, cab: 1, tea: 1 }; OBJ.cbox = 1; OBJ.tea = 1;
  CLS_TXT.hstaff = 'The duty roster. Every name is crossed out except the nurse\u2019s, circled twice.';
  CLS_LOOK.hstaff = { cab: 'Report cards, filed by class. One drawer is labelled \u201cHums?\u201d in red.', tea: 'A kettle and five mugs. One is still warm.', cbox: 'A box marked \u6ca1\u53ce, locked. Sota\u2019s handheld is in there. The key went home with the teacher on call.' }; /* v6568-staffroom */
  var HH_PATCH = { src: 'world/int_hall_sdoor.webp', box: [1594, 48, 176, 188] };
  function hhDoorSync() { var m = document.getElementById('wimap'); if (!m) return; var e = m.querySelector('.hhsdoor'), on = W.inside && W.inside.id === 'hall' && /int_hall\.webp/.test(INT.hall.src || '') && !INT.hall.tiles;
    if (!on) { if (e) e.style.display = 'none'; return; }
    if (!e) { e = document.createElement('i'); e.className = 'hhsdoor'; var b = HH_PATCH.box; e.style.cssText = 'position:absolute;left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;background:url(' + HH_PATCH.src + '?v=' + BUILD + ') 0 0/100% 100% no-repeat;pointer-events:none;z-index:0'; m.insertBefore(e, m.firstChild); }
    e.style.display = 'block'; }
  function hhBoxProp() { return; /* v6568-staffroom: the prize lies on the annex Print Room paper cabinet (sr.js srPop) */ if (!W.inside || W.inside.id !== 'hstaff' || hhOwn()) return; var e = document.createElement('i'); e.className = 'wprop hhboy'; e.style.cssText = 'left:663px;top:330px;width:28px;height:20px;background-image:url(world/hh_boy.webp?v=' + BUILD + ');z-index:' + (100 + 352); (layer || document.getElementById('wisp')).appendChild(e); W.ints.push({ el: e, x: 677, y: 352 }); }
  function hhPickup() { var h = hhS(); h.own = 1; h.tip = 1; h.key = 1; h.ann = 1; save(); var p = document.querySelector('.hhboy'); if (p) p.remove(); AU.play('pickup', { gain: 0.8 }); hhEv('pickup');
    W.dlg = true; scene(null, [['', '<p class="dim">Under the reams of A4, in a shoebox marked \u6ca1\u53ce: a cream handheld, KITSUNE BOY on the front. A Sh\u014dnen Showdown cartridge is still in it.</p>'],
      ['ryo', 'Sota\u2019s going to lose his mind.', { mood: 'neutral' }], ['aoi', 'Take it to him in the On-Call Room. Then we get out of here.', { mood: 'neutral' }]], function () { W.dlg = false; tagsRebuild(); toast('Got: Kitsune BOY handheld'); }); } /* sun1-faculty: the Print Room paper cabinet (sr.js); the menu + challengers open when Sota teaches you */

  /* ======================= hooks ======================= */
  var hhIntGo0 = intGo; intGo = function (id, o) { var r = hhIntGo0.apply(this, arguments); try { hhDoorSync(); hhBoxProp(); hhSpawn(); hhRegHook(); tagsBuild(); } catch (e) { hhEv('err:go:' + (e && e.message)); } return r; };
  var hhIntAct0 = intAct; intAct = function (a) { var I = W.inside;
    if (I && I.id === 'hall' && a === 'sdoor' && !beaten('mb_lib')) { hhEv('sdoor:locked'); W.dlg = true; scene(null, [['', '<p class="dim">' + HALL_TXT.d5 + '</p>']], function () { W.dlg = false; }); return; }
    return hhIntAct0.apply(this, arguments); };
  var hhDg0 = dgTags; dgTags = function (id, D) { var o = hhDg0.apply(this, arguments) || []; try { if (!W.cut) { if (D && D.c2) hhSpawn(); /* v6568-hhch2: a town room may finish its entry scene after intGo */ o = o.concat(hhTags()); } } catch (e) {} return o; };
  var hhTD0 = tagDefs; tagDefs = function () { var o = hhTD0.apply(this, arguments) || []; try { var I = W.inside; if (I && INT[I.id] && !INT[I.id].dg && HH_ROOMS[I.id] && !W.cut && !W.intBul) o = o.concat(hhTags()); } catch (e) {} return o; }; /* v6568-staffroom */
  var hhSig0 = tagSig; tagSig = function () { return hhSig0.apply(this, arguments) + hhSig(); };
  var hhBuild0 = tagsBuild; tagsBuild = function () {
    try { if (!W.cut && !W.intBul) hhSpawn(); } catch (e) { hhEv('err:tags:' + (e && e.message)); }
    var r = hhBuild0.apply(this, arguments); try { hhPaintMarks(); (W.tagL || []).forEach(function (t) { if (!t.el) return;
      if (t.hhQuest) { t.el.classList.add('hhq'); t.el.classList.remove('vs'); t.el.setAttribute('aria-label', 'Quest available'); var tb0 = t.el.querySelector('.tb'); if (tb0) tb0.remove(); return; }
      if (!t.hhIcon) return; t.el.classList.add('talk', 'vs'); var tb = t.el.querySelector('.tb'); if (tb && !tb.querySelector('.vsi')) { var i = document.createElement('i'); i.className = 'vsi'; i.innerHTML = HH_SVG; tb.appendChild(i); } }); } catch (e) {} return r; };
  /* menu: Menu > More > Handheld */
  PH_IC.hh = phSvg('<rect x="15" y="7" width="18" height="34" rx="3"/><rect x="18.5" y="11" width="11" height="10" rx="1"/><path d="M20 29h4M22 27v4"/><circle cx="28.5" cy="28" r="1.4"/><circle cx="26" cy="32" r="1.4"/>');
  var hhHome0 = phHome; phHome = function () { var hs = hhHome0.apply(this, arguments); if (!hhOwn() || !hhTaught()) return hs; /* v6568-staffroom: after Sota teaches you */ var b = '<button type="button" class="ph-m" data-a="go" data-s="hh">' + PH_IC.hh + 'Handheld</button>', k = hs.indexOf('</div><p class="ph-foot">'); return k < 0 ? hs : hs.slice(0, k) + b + hs.slice(k); };
  var hhTitle0 = phTitle; phTitle = function (tab) { return tab === 'hh' ? 'Handheld' : hhTitle0.apply(this, arguments); };
  var hhBody0 = phBody; phBody = function (tab) { return tab === 'hh' ? hhPane() : hhBody0.apply(this, arguments); };
  var hhClicks0 = phClicks; phClicks = function (o, tab) { hhClicks0.apply(this, arguments); if (tab !== 'hh') return;
    o.querySelectorAll('[data-hh][role=button]').forEach(function (b) { b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }; }); /* sun1-kboy: the mini screen */
    o.querySelectorAll('[data-hh]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var a = b.dataset.hh; AU.play('ui_sel'); hhEv('menu:' + a + ':' + (b.dataset.v || ''));
      if (a === 'tab') { W.hhTab = b.dataset.v; pause('hh'); return; }
      if (a === 'cpu') { hhPractice(); return; }
      if (a === 'sel') { var h = hhS(); if (h.unl[b.dataset.v]) { h.sel = b.dataset.v; save(); toast('Bringing ' + HH_FIG[h.sel] + '.'); } else toast('Beat its owner to unlock it.'); pause('hh'); return; }
      if (a === 'cheat') { var h2 = hhS(); if (!h2.cheats[b.dataset.v]) { toast('Locked.'); return; } h2.cOn = h2.cOn === b.dataset.v ? '' : b.dataset.v; save(); toast(h2.cOn ? 'DOUBLE SHOT loads on your next match.' : 'Cheat off.'); pause('hh'); return; } }; }); };
  /* v6568-hhch2: "\u2605N\u00bd / 10" and a thin bar (was a row of five star icons + quarter pips) */
  function hhStarBar(f) { var v = hhStarV(f); return '<span class="sr sx"><b>' + hhStarTxt(v) + '</b> / ' + HH_STAR_MAX + '</span><span class="sb"><u style="width:' + Math.round(100 * v / HH_STAR_MAX) + '%"></u></span>'; }
  function hhChap() { var n = 1; try { n = SAVE.chapter | 0; } catch (e) {} return n >= 2 ? 2 : 1; }
  function hhRivN(ch) { var h = hhS(), L = ch === 2 ? HH_ORDER2 : HH_ORDER; return L.filter(function (k) { return h.beat[k]; }).length + '/' + L.length; }
  function hhPane() { var h = hhS(), tab = W.hhTab === 'riv' || W.hhTab === 'cht' ? W.hhTab : 'play', nb = hhRivN(hhChap()), nc = Object.keys(h.cheats).filter(function (k) { return h.cheats[k]; }).length;
    var x = '<div class="ph-tabs" role="tablist">' + [['play', 'Play', ''], ['riv', 'Rivals', nb], ['cht', 'Cheats', nc ? String(nc) : '']].map(function (t) { return '<button type="button" data-hh="tab" data-v="' + t[0] + '"' + (t[0] === tab ? ' class="on"' : '') + '>' + t[1] + (t[2] ? '<em>' + t[2] + '</em>' : '') + '</button>'; }).join('') + '</div>';
    if (tab === 'play') {
      x += '<div class="hh-dev"><div class="hh-bez"><i class="led"></i><span class="bl">DOT MATRIX \u00b7 STEREO SOUND</span><div class="hh-lcd go" data-hh="cpu" role="button" tabindex="0" aria-label="Play VS CPU"><img class="hhfig" alt="" src="' + hhFigUrl(h.sel, 72, 118, 0.62, true) + '"><div class="hhside"><span class="logo">SH\u014cNEN<br>SHOWDOWN</span><span class="jp">\u5c11\u5e74\u5bfe\u6c7a</span><div class="mn"><div><i>\u25b6</i><span class="on">VS CPU</span></div><div><i></i>RIVALS ' + nb + '</div><div><i></i>CHEATS' + (h.cOn ? ' \u00b7 ON' : '') + '</div></div><span class="st">' + HH_FIG[h.sel].toUpperCase() + ' ' + hhStarTxt(hhStarV(h.sel)) + '</span></div></div></div><div class="hh-brand">Kitsune<i>BOY</i></div><div class="hh-ctl"><i class="hh-dpad"></i><div class="hh-ab"><i>B</i><i>A</i></div></div></div>';
      x += '<button type="button" class="hh-go" data-hh="cpu"><span class="pl">\u25b6</span><span><b>VS CPU</b><small>Practice anytime \u00b7 no stars, no yen</small></span></button>';
      x += '<h3 class="hh3">Your fighters <small>pick one to bring</small></h3><div class="hh-fg">' + HH_FORDER.map(function (f) { var u = !!h.unl[f], src = HH_ORDER.filter(function (k) { return HH_CH[k].f === f && k !== 'yuto'; })[0], sub;
        if (u) sub = hhStars(f) >= HH_STAR_MAX ? 'max' : hhQ(f) + ' / 4 to \u2605' + (hhStars(f) + 1); else sub = 'Beat ' + (src === 'glitch' && hhFive() < 5 ? '???' : HH_CH[src] ? HH_CH[src].n.split(' ')[1] : '???');
        return '<button type="button" class="hh-f' + (h.sel === f ? ' sel' : '') + (u ? '' : ' lock') + '" data-hh="sel" data-v="' + f + '"><div class="im" style="background-image:url(' + hhFigUrl(f, 120, 112, 0.5, false) + ')"></div><b>' + (u ? HH_FIG[f] : '???') + '</b>' + (u ? hhStarBar(f) : '') + '<small>' + sub + '</small>' + (u ? hhPerkHtml(f) : '') + '</button>'; }).join('') + '</div>';
      x += '<button type="button" class="hh-cp" data-hh="tab" data-v="cht"><span class="ic">' + (h.cOn ? 'ON' : '?') + '</span><span><b>Cartridge Case</b><small>' + hhCaseLine(h) + '<br>One cheat slot in the handheld.</small></span><u>Open</u></button>';
    } else if (tab === 'riv') {
      var riv = function (k) { var C = HH_CH[k], b = !!h.beat[k], hide = k === 'glitch' && !h.hint && !b, pt = hide ? '' : (typeof dlgPtUrl === 'function' ? dlgPtUrl(C.npc) : '');
        var cc = b ? 'ok' : hide ? 'lk' : 'new', c = b ? '\u2713 Beaten' : hide ? '\ud83d\udd12' : 'NEW', cs = b ? (hhMoney(k) ? 'bet \u00a51\u2013\u00a5' + HH_CAP[k] + '<br>money \u00a5' + hhMoney(k) : 'broke<br>play for fun') : hide ? 'beat the<br>other five' : 'win: \u00bc\u2605';
        x += '<div class="hh-r' + (b ? ' beat' : '') + (k === 'glitch' ? ' shady' : '') + '"><i class="pt" style="' + (pt ? 'background-image:url(' + pt + ')' : '') + '">' + (pt ? '' : '?') + '</i><span class="tx"><b>' + (hide ? '???' : C.n) + '</b><small>' + (hide ? 'Nobody talks about him yet' : C.where) + '</small><em>' + (hide ? 'Plays dirty' : HH_FIG[C.f]) + ' \u00b7 CPU ' + hhStarTxt(C.st) + (C.cheat ? ' + cheat' : '') + (C.style ? ' \u00b7 ' + C.style.split(':')[0] : '') + '</em></span><span class="ch ' + cc + '">' + c + '<small>' + cs + '</small></span></div>'; };
      if (hhChap() >= 2) { var nr = hhC2Rum(); x += '<h3 class="hh3 hhch">Around Kitsune-Ch\u016b\u014d <small>' + hhRivN(2) + '</small></h3>'; HH_ORDER2.forEach(riv);
        x += '<p class="hh-note">\u2605 Regulars around town play the same six fighters, each their own way. ' + (h.tq ? '\ud83c\udfc6 The Arcade Tournament: coming soon (Journal).' : 'Tournament rumor ' + nr + '/5' + (nr >= 3 ? ' \u00b7 ask the Regular at the Neon Game Center.' : ' \u00b7 beat them to hear more.')) + '</p>';
        x += '<h3 class="hh3 hhch">Back at school <small>' + hhRivN(1) + '</small></h3>'; }
      HH_ORDER.forEach(riv);
      x += '<p class="hh-note">\u2605 Gold-ringed Talk bubbles are new challengers. ' + (h.hint ? 'K\u014dno waits in ' + hhGPlace() + '.' : 'The fifth student you beat tells you where the sixth one hides.') + '</p>';
    } else {
      x += '<h3 class="hh3" style="display:block">Cartridge Case<small style="display:block;margin-top:3px">Handheld slot: ' + (h.cOn && HH_CHEATS[h.cOn] ? HH_CHEATS[h.cOn].n + ' (loaded)' : 'empty') + ' \u00b7 one cheat at a time</small></h3><div class="hh-cg">';
      x += hhCaseTiles(h) + '</div>';
      x += '<div class="hh-cp"><span class="ic">VS</span><span><b>Next match: ' + HH_FIG[h.sel] + ' ' + hhStarTxt(typeof hhStarV === 'function' ? hhStarV(h.sel) : hhStars(h.sel)) + '</b><small>Cheat: ' + (h.cOn && h.cheats[h.cOn] && HH_CHEATS[h.cOn] ? HH_CHEATS[h.cOn].n : 'none') + '</small></span></div>';
      if (h.rumor) x += '<p class="hh-note">\ud83c\udfc6 K\u014dno: heard there\u2019s a tournament at an arcade across town. Real players only.' + (h.tq ? ' (Journal: The Arcade Tournament)' : '') + '</p>';
    }
    return x; }
  /* journal: the side quest + the lead */
  function hhQSteps() { var h = hhS(); return [['Talk to Arai Sota in the On-Call Room (Nurse\u2019s Hallway)' + (h.key ? ' \u00b7 got the Staff Room Key' : ''), !!h.tip], ['Unlock the Staff Room building on Staff Walk with Sota\u2019s key', !!(h.own || h.ann)], ['Check the confiscation box in the Staff Room', !!(h.clue || h.own)], ['Find the handheld in the Print Room paper cabinet', !!h.own], ['Bring the handheld back to Sota', !!h.taught]]; }
  function hhQOn() { var h = SAVE.hh || {}; return !!(h.tip && !h.taught); }
  var hhRows0 = sideRows; sideRows = function (mode) { var rows = hhRows0.apply(this, arguments) || []; try { var h = SAVE.hh || {};
      if (mode === 'active') { if (hhQOn()) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room', st: 'on' }); if (h.tq) rows.push({ id: 'hh_tour', kind: 'side', n: 'The Arcade Tournament', st: 'on' }); /* v6568-hhch2: started by the Regular, never by Glitch */ }
      else if (mode === 'done') { if (h.taught) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room', st: 'done' }); } } catch (e) {} return rows; };
  /* v6568-staffroom (GGD-107): the quest only exists once Sota gives it (h.tip). Steps / map pin follow the approved Journal mockup (review_journal). */
  var hhQD0 = questDetail; questDetail = function (id) { if (id === 'hh_q') { var st = hhQSteps(), h = hhS(), done = !!h.taught, cur = 0; while (cur < st.length && st[cur][1]) cur++;
      var loc = !st[0][1] || st[3][1] ? 'Nurse\u2019s Hallway \u00b7 On-Call Room' : h.clue ? 'Staff Walk \u00b7 Staff Room \u00b7 Print Room' : 'Staff Walk \u00b7 Staff Room';
      return { id: id, kind: 'side', n: 'A Game in the Staff Room', giver: 'Arai Sota', reward: 'The Kitsune BOY handheld', steps: st, prog: done ? 'Completed \u2014 the handheld is yours.' : ((h.key && !h.own ? 'Key item: \ud83d\udd11 Staff Room Key \u00b7 ' : '') + 'Step ' + (cur + 1) + ' / ' + st.length + ' \u2014 ' + st[Math.min(cur, st.length - 1)][0] + '.'), loc: loc,
        story: 'Sota\u2019s handheld got confiscated. He swiped the janitor\u2019s Staff Room key so you can get the other one out of the Staff Room confiscation box. The annex is full of possessed guys.', canTrack: !!(h.tip && !h.taught), off: (typeof qIsOff === 'function' && qIsOff('hh_q')), status: done ? 'done' : 'on' }; }
    if (id === 'hh_tour') { var h = hhS(); return { id: id, kind: 'side', n: 'The Arcade Tournament', giver: 'The Regular (Neon Game Center)', reward: 'A cheat code nobody has seen (rumor)', steps: [['Hear the tournament rumor from town regulars (' + hhC2Rum() + '/5)', hhC2Rum() >= 3], ['Ask the Regular at the Neon Game Center', !!h.tq], ['The tournament bracket \u2014 coming soon', false]], prog: 'Coming soon: the Regular is still putting the bracket together.', loc: 'Neon Game Center', story: 'Handhelds only, real players. Three regulars vouched for you.' }; }
    if (id === 'hh_lead') return { id: id, kind: 'side', n: 'Lead: The Arcade Tournament', giver: 'Glitch K\u014dno', reward: '', steps: [['Beat Glitch K\u014dno', true], ['Find the arcade tournament, later, on real cabinets', false]], prog: '', loc: 'Somewhere in town \u00b7 later', story: 'K\u014dno says real players settle it at an arcade tournament.' };
    return hhQD0.apply(this, arguments); };
  if (typeof v640Live === 'function') { var hhLive0 = v640Live; v640Live = function (id) { if (id === 'hh_q') return hhQOn(); return hhLive0.apply(this, arguments); }; }
  if (typeof v640Rows === 'function') { var hhV640 = v640Rows; v640Rows = function (done) { var rows = []; try { rows = hhV640.apply(this, arguments) || []; } catch (e) { rows = []; }
    try { var h = SAVE.hh || {}; if (!rows.some(function (r) { return r && r.id === 'hh_q'; })) { if (done) { if (h.taught) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room' }); } else if (hhQOn()) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room' }); } } catch (e2) {} return rows; }; }
  if (typeof questTargets === 'function') { var hhQT0 = questTargets; questTargets = function (all) { var out = []; try { out = hhQT0.apply(this, arguments) || []; } catch (e) { out = []; }
    try { var h = SAVE.hh || {}; if (hhQOn() && !(typeof c2On === 'function' && c2On()) && (all || !(typeof qIsOff === 'function' && qIsOff('hh_q'))) && !out.some(function (t) { return t.qid === 'hh_q'; })) {
      if (!h.own) { var pl = (typeof qtPlace === 'function' && qtPlace('staff')) || { x: 2130, y: 2220 }; out.push({ qid: 'hh_q', kind: 'side', lab: h.clue ? 'Print Room' : 'Staff Room', x: pl.x + 60, y: (pl.y || 2220) - 40, loc: h.clue ? 'Staff Walk \u00b7 Staff Room \u00b7 Print Room' : 'Staff Walk \u00b7 Staff Room', rooms: [] }); } /* sun1-faculty: after the note the pin names the Print Room */
      else { var np = (typeof qtPlace === 'function' && qtPlace('infirmary')) || { x: 2730, y: 3540 }; out.push({ qid: 'hh_q', kind: 'side', lab: 'Sota', x: np.x, y: np.y - 70, loc: 'Nurse\u2019s Hallway \u00b7 On-Call Room', rooms: ['hall', 'hstaff'] }); } } } catch (e2) {} return out; }; }

  /* ======================= v6567-hh: yen pop-up (Erik pt666u) =======================
   * A floating gold +\u00a5N (red \u2212\u00a5N when it drops) beside the \u00a5 counter, the same component as the HP +N (.wvitflo). Event-driven: it rides the
   * existing hud() call (hud runs after every yen change), compares SAVE.items with the last value seen and pops the difference. No loop, no timer
   * except the one-shot removal. A new SAVE object (load / New Game) re-seeds silently; the handheld (world hidden) and an open shop / menu hold the
   * change back or skip it, so the number is never shown to nobody. */
  var YEN = { sv: null, n: 0, act: [] };
  function yenFloat(d) { var host = document.getElementById('world') || document.body, it = document.getElementById('witems'); if (!it) return null;
    var cs = getComputedStyle(it), r = it.getBoundingClientRect(); if (!r.width || cs.visibility === 'hidden' || cs.display === 'none') return null; var wr = host.getBoundingClientRect();
    var el = document.createElement('div'); el.className = 'wvitflo yen' + (d < 0 ? ' neg' : ''); el.textContent = (d > 0 ? '+' : '\u2212') + '\u00a5' + Math.abs(d);
    el.style.left = Math.round(r.left - wr.left + 2 + YEN.act.length * 52) + 'px'; el.style.top = Math.round(r.bottom - wr.top + 1) + 'px'; /* tucked under the counter, clear of the HP numerals; extra pops line up to the right */ host.appendChild(el); YEN.act.push(el);
    var gone = function () { var i = YEN.act.indexOf(el); if (i >= 0) YEN.act.splice(i, 1); if (el.parentNode) el.parentNode.removeChild(el); }; el.addEventListener('animationend', gone); setTimeout(gone, 1900); return el; }
  /* the HUD \u00a5 number ticks to its new value one yen at a time (Erik t673u). One rAF chain that ends itself (plus a timer so a hidden tab can never leave a stale number). */
  function yenShow() { var tw = YEN.tw; if (!tw) return; var b = document.querySelector('#witems b'); if (b) b.textContent = tw.cur; }
  function yenTickEnd() { var tw = YEN.tw; if (!tw) return; YEN.tw = null; clearTimeout(tw.tm); var it = document.getElementById('witems'), b = it && it.querySelector('b'); if (b) b.textContent = SAVE.items | 0; if (it) it.classList.remove('hhup', 'hhdn'); }
  function yenTick(from, to) { var it = document.getElementById('witems'), b = it && it.querySelector('b'); if (!b || from === to) return; if (YEN.tw) clearTimeout(YEN.tw.tm);
    var n = Math.abs(to - from), sg = to > from ? 1 : -1, dur = Math.min(1100, 360 + n * 150), tw = YEN.tw = { from: from, end: to, cur: from, t0: performance.now(), dur: dur, tm: 0 }; b.textContent = from;
    it.classList.remove('hhup', 'hhdn'); it.classList.add(sg > 0 ? 'hhup' : 'hhdn'); tw.tm = setTimeout(function () { if (YEN.tw === tw) yenTickEnd(); }, dur + 400);
    function step(now) { if (YEN.tw !== tw) return; var k = (now - tw.t0) / tw.dur; if (k >= 1) { yenTickEnd(); return; } tw.cur = from + sg * Math.min(n, Math.floor(k * (n + 1))); b.textContent = tw.cur; requestAnimationFrame(step); }
    requestAnimationFrame(step); }
  function yenSync() { if (YEN.sv !== SAVE) { YEN.sv = SAVE; YEN.n = SAVE.items | 0; YEN.tw = null; return; }
    var n = SAVE.items | 0, d = n - YEN.n; if (!d) return; if (document.getElementById('j6hh')) return; /* handheld open: the change waits until it closes */
    var wp = document.getElementById('wpause'); YEN.n = n; if (!W.on || (wp && /\bon\b/.test(wp.className))) return; var shown = YEN.tw ? YEN.tw.cur : n - d; yenFloat(d); yenTick(shown, n); }
  var hhHud0 = hud; hud = function () { var r = hhHud0.apply(this, arguments); try { yenSync(); yenShow(); } catch (e) {} return r; };
  root.FFF_HH = { yen: { sync: yenSync, float: yenFloat, tick: yenTick, st: YEN }, zone: hhZone, HHC: HHC, S: hhS, purse: { max: hhMax, money: hhMoney, betMax: hhBetMax, settle: hhSettle, PURSE: HH_PURSE, CAP: HH_CAP, NEXT: function () { return HH_PURSE_NEXT; }, lines: HH_BETQ }, bet: hhBetAsk, play: hhPlay, practice: hhPractice, cur: function () { return HHP; }, CH: HH_CH, ORDER: HH_ORDER, ORDER2: HH_ORDER2, RUMOR: HH_RUMOR, rum: hhC2Rum, boost: hhBoost, starV: hhStarV, STAR_MAX: HH_STAR_MAX, regHook: hhRegHook, tourney: hhTourney, chat: hhChat, reward: hhReward, afterScene: hhAfter, spawnable: hhSpawnable, taught: hhTaught, sota: { L: SOTA_L, talk: function () { hhSota(); }, menu: hhSotaMenu, start: hhQuestStart }, CHAT: HH_CHAT, rivN: hhRivN, spawn: hhSpawn, clear: hhClearOther, tags: hhTags, talk: function (id) { var q = (W.hhS || []).filter(function (r) { return r.id === id; })[0]; hhTalk(id, q); }, ask: hhAsk, go: hhGo, pickup: hhPickup, stars: hhStars, banter: function () { return HH_BANTER; }, path: hhPath, walkUp: hhWalkUp, after: hhAfterLines, afterWin: hhAfter, c1Line: hhC1Line, C1L: HH_C1L, mid: hhMidLines, five: hhFive, pane: hhPane, fig: hhFigUrl, rebuild: function () { tagsBuild(); }, give: { list: HH_GIVE, of: hhGive, open: hhGiveOpen, paint: hhPaintMarks, marked: hhMarked }, CHEATS: HH_CHEATS, cheatCard: hhCheatCard, cart: hhCart, tell: function (g, F, t, opt) { var T = root.FFF_CHEATS && root.FFF_CHEATS.tell; return T ? T(g, F, t, opt) : null; } };
  root.FFF_CHEATS = root.FFF_CHEATS || {};
  root.FFF_CHEATS.CHEATS = HH_CHEATS;
  root.FFF_CHEATS.hhCheatCard = hhCheatCard;
  root.FFF_CHEATS.cart = hhCart;
  root.FFF_HH.KB = { K: HHK, desk: hhDesk, logo: hhLogo, spk: function () { return !!HH_SPK; }, warm: function () { return HH_WARM; } }; /* sun1-kboy (tests) */

  } catch (eHH) { try { console.warn('HH init', eHH); ev('world:hh:err:init:' + (eHH && eHH.message)); } catch (e2) {} }
})();
