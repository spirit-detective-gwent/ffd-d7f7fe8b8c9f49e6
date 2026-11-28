/* v6566-handheld (GGD-93, Erik pt623u): the Kitsune BOY handheld. Chapter One side quest + six walk-up challengers + a menu tab.
 * Arai Sota (Library, Silent Study) tips Ryo off after the Library; the handheld sits in the confiscation box on a desk in the new
 * Staff Room (Nurse's Hallway, where the first lockers stood). Walk up to a gold-ringed Talk bubble (handheld badge) to play one
 * Shonen Showdown match on the handheld's green LCD. A first win vs a new player gives your fighter 1/4 star (4 quarters = a star,
 * all stats up); all six fighters are playable from the start (v6568-hhsp; idea for later: a Ch3 unlock); rematch bets (v6567) move yen between Ryo and the challenger's finite purse. Beat the five, the fifth names Glitch
 * Kono (Storehouse Showers, v6.5.67); beating him gives the DOUBLE SHOT cheat and a passing rumor (v6568-hhch2: no journal lead in Chapter One). Menu > More > Handheld: VS CPU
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
    sota: { n: 'Arai Sota', npc: 's_boy', dg: 'lib', mb: 'mb_lib', room: 'ante', id: 'dl_ante', where: 'Library \u00b7 Silent Study', f: 'aoi', st: 1, seat: ['lshp_boy_sit', 2], art: 'dl_boy_sit', lib: 's_boy',
      q: 'You found one too? Okay, quick match. Loser buys my soda.' },
    rin: { n: 'Ueda Rin', npc: 's_pony', dg: 'lib', mb: 'mb_lib', room: 'ante', id: 'dl_ante', where: 'Library \u00b7 Silent Study', f: 'masa', st: 1.25, seat: ['lshp_pony_sit', 2], art: 'dl_pony_sit', lib: 's_pony',
      q: 'Sound off, volume down. Librarian rules. Now hand me a fighter.' },
    kaito: { n: 'Fujii Kaito', npc: 'art_stu', dg: 'art', mb: 'mb_art', room: 'hall', id: 'am_hall', where: 'Art & Music \u00b7 Music Hall', f: 'nails', st: 1.5, at: [1010, 404], fa: Math.PI,
      q: 'You got us out. I\u2019ll pay you back with a beating. Kidding.' },
    haru: { n: 'Taniguchi Haru', npc: 'cafe_stu', dg: 'cafe', mb: 'mb_cafe', room: 'staff', id: 'cf_staff', where: 'Cafeteria \u00b7 Staff Room', f: 'goda', st: 1.75, at: [760, 330], fa: Math.PI / 2,
      q: 'Ironclad hits like a vending machine. Want to feel it?' },
    yuto: { n: 'Sakai Yuto', npc: 'yuto', dg: 'field', mb: 'mb_field', room: 'coach', id: 'sf_coach', where: 'Storehouse \u00b7 Coach\u2019s Office', f: 'ryo', st: 2, at: [760, 330], fa: Math.PI / 2,
      q: 'Kaze Tenma versus Kaze Tenma. Let\u2019s see who plays him better.' },
    glitch: { n: 'Glitch K\u014dno', npc: 'glitch', dg: 'field', mb: 'mb_field', room: 'showers', id: 'sf_showers', where: 'Storehouse \u00b7 Showers', f: 'jin', st: 2, at: [880, 250], /* v6.5.67 (Erik t641u): behind the stall wall in the Showers, so his banter fits */ seat: ['lshp_boy_sit', 2], art: 'dl_boy_sit', cheat: 1,
      q: 'So you finished the list. Long Fang. And I don\u2019t play fair.' }
  };
  /* ======================= v6568-hhch2: town customers, second chapter (Erik pt688u) =======================
   * Five regulars in the town shops of the second chapter, real talkable NPCs exactly like the Chapter One challengers: walk-up, name plate, their own portrait, the money
   * strip, Play / Not now (+ Talk for banter), rematch bets, first win = +1/4 star. Each has an own sprite (tools/hhch2/specs.py), an own bust
   * (tools/hhch2/paint_busts.py) and an own way of playing one of the six fighters (C.ai -> s2arc_fight aiStyle; the CPU level is the usual formula).
   * Each first win drops one piece of the arcade-tournament rumor; after three, the Regular at the Neon Game Center starts "The Arcade Tournament". */
  var HH_ORDER2 = ['mayu', 'gen', 'koji', 'dash', 'hayami'];
  function hhC2st() { try { return c2S(); } catch (e) { return { e: {}, q: {} }; } }
  function hhP6() { return root.FFF_S2P6 || null; }
  Object.assign(HH_PURSE, { mayu: 25, gen: 30, koji: 32, dash: 26, hayami: 35 });
  Object.assign(HH_CAP, { mayu: 3, gen: 3, koji: 3, dash: 3, hayami: 3 });
  Object.assign(HH_SHORT, { mayu: 'Mayu', gen: 'Gen', koji: 'K\u014dji', dash: 'Dash', hayami: 'Hayami' });
  Object.assign(HH_BETQ, { mayu: 'Coffee money. Small stakes, clean lines.', gen: 'Dango money on it. Loser buys the box.', koji: 'Expense it. I mean\u2026 a small bet. Very small.',
    dash: 'Tip money, fast. Name it.', hayami: 'A drink\u2019s worth. Ponta keeps the tab honest.' });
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
    if (da < HHC.btn) return 'a'; if (db < HHC.btn) return 'sp'; if (da < HHC.ex || db < HHC.ex) return 'margin'; if (y < HHC.top) return 'none';
    if (Math.abs(x - HHC.DP[0]) < HHC.padR && Math.abs(y - HHC.DP[1]) < HHC.padR) return 'pad'; return 'stk'; }
  function hhPaint(p) { var K = HHA().K, rr = K.rr, txt = K.txt;
    p.fillStyle = '#10141c'; p.fillRect(-80, -20, 560, 900);
    var bg = p.createLinearGradient(0, 0, 0, 844); bg.addColorStop(0, '#ece6d6'); bg.addColorStop(1, '#d6cdb6'); rr(p, 3, 4, 384, 836, [18, 18, 70, 18], bg, 3, '#1b2a3c');
    p.fillStyle = 'rgba(0,0,0,.07)'; p.fillRect(8, 30, 374, 2); p.fillRect(8, 36, 374, 1);
    rr(p, 6, 44, 378, 548, [10, 10, 40, 10], '#4a5262', 2, '#1b2a3c');
    p.fillStyle = '#7a3a5a'; p.fillRect(22, 54, 120, 2); p.fillStyle = '#2a3a6a'; p.fillRect(22, 58, 120, 2); p.fillStyle = '#7a3a5a'; p.fillRect(248, 54, 120, 2); p.fillStyle = '#2a3a6a'; p.fillRect(248, 58, 120, 2);
    txt(p, 'DOT MATRIX WITH STEREO SOUND', 195, 58, 8, '#b8c0d0', 'center', 800);
    rr(p, SX - 3, SY - 3, SW + 6, SH + 6, 4, '#306230', 0);
    p.beginPath(); p.arc(22, 586, 4, 0, 7); p.fillStyle = '#ff3a4a'; p.fill(); txt(p, 'BATTERY', 32, 586, 7, '#b8c0d0', 'left', 800);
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
  function hhPlay(o) { var A = HHA(); if (!A || !A.GAMES || !A.GAMES.fighter) { toast('The handheld will not turn on.'); return false; }
    if (HHP) HHP.kill(true);
    var prev = { paused: W.paused, dlg: W.dlg }, h = hhS(), me = o.me || h.sel, mb = hhBoost(hhStars(me)), eb = hhBoost(o.foeSt || 1);
    var mid = 0, t = 0, st = 'boot', stT = 0, done = false, res = null, last = performance.now(), raf = 0;
    var cfg = { me: me, foe: o.foe, pst: hhStars(me), est: o.foeSt || 1, lv: Math.max(0, ((o.foeSt || 1) - 1) * 1.6), pk: mb.k, ph: mb.h, ps: mb.s, ek: eb.k, eh: eb.h, es: eb.s, dbl: o.dbl || '', ai: o.ai || '', title: o.title || 'VS CPU',
      on: function (k) { if (k === 'super' && o.ch && !mid) midSay('super'); } };
    var C = Object.create(A.CABS.fighter); C.hh = cfg;
    var G = A.GAMES.fighter(A.K, C); G.in = G.in || {};
    var el = document.createElement('div'); el.id = 'j6hh'; (document.body || document.documentElement).appendChild(el);
    var hid = hhFreeze(true); W.paused = true; W.dlg = true; W.path = []; if (W.ryo) W.ryo.v = 0;
    try { if (root.AUDIO && root.AUDIO.music) root.AUDIO.music(null); } catch (e1) {} try { var ac = A.actx && A.actx(); if (ac && ac.state !== 'running' && ac.resume) ac.resume(); } catch (e2) {}
    var cv = document.createElement('canvas'), W0 = el.clientWidth || innerWidth, H0 = el.clientHeight || innerHeight; cv.width = Math.round(W0); cv.height = Math.round(H0); el.appendChild(cv);
    var g = cv.getContext('2d'); g.imageSmoothingEnabled = false; var s = Math.min(W0 / 390, H0 / 844), ox = (W0 - 390 * s) / 2, oy = (H0 - 844 * s) / 2;
    var plate = document.createElement('canvas'); plate.width = cv.width; plate.height = cv.height; var pq = plate.getContext('2d'); pq.setTransform(s, 0, 0, s, ox, oy); hhPaint(pq);
    var lo = document.createElement('canvas'); lo.width = SW; lo.height = SH; var lg = lo.getContext('2d');
    var DR = Math.min((typeof devicePixelRatio === 'number' && devicePixelRatio) || 1, 2);
    var scr = document.createElement('canvas'); scr.width = Math.max(1, Math.round(SW * DR)); scr.height = Math.max(1, Math.round(SH * DR)); var sg = scr.getContext('2d');
    scr.style.cssText = 'position:absolute;left:' + (ox + SX * s) + 'px;top:' + (oy + SY * s) + 'px;width:' + (SW * s) + 'px;height:' + (SH * s) + 'px;pointer-events:none;image-rendering:pixelated';
    el.appendChild(scr);
    var FB = A.K.fbuf ? A.K.fbuf(el, ox + SX * s, oy + SY * s, SW * s, SH * s, SW) : null; /* v6568-hhsp: one 2x LCD, cached fighters flushed onto it, no extra layer */
    if (FB) { FB.bake = 'lcd'; if (FB.R) { scr.width = Math.max(1, Math.round(SW * FB.R)); scr.height = Math.max(1, Math.round(SH * FB.R)); } }
    g.drawImage(plate, 0, 0);
    var lv = document.createElement('button'); lv.type = 'button'; lv.className = 'hhx'; lv.textContent = 'Leave'; el.appendChild(lv); var wgr = o.wager | 0;
    lv.addEventListener('click', function (e) { e.stopPropagation(); if (st === 'result') { finish(); return; } kill(true); });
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
    function down(e) { if (done) return; e.preventDefault(); var q = des(e), x = q[0], y = q[1];
      if (st === 'intro') { if (stT > 0.8) go('play'); return; } if (st === 'boot') return; if (st === 'result') return;
      var z = hhZone(x, y);
      if (z === 'a' || z === 'sp') { var k = z === 'a' ? 'a' : 'sp'; ptr[e.pointerId] = { k: 'btn', b: k }; G.in[k] = true; if (G.press) G.press(k); return; }
      if (z === 'pad' || z === 'stk') { var old = dirPtr(); if (old != null && !e.isPrimary) return; if (old != null) { delete ptr[old]; padOff(); }
        var P = ptr[e.pointerId] = z === 'pad' ? { k: 'pad', x0: x, y0: y } : { k: 'stk', ax: x, ay: y, fy: y }; try { cv.setPointerCapture(e.pointerId); } catch (eC) {} if (z === 'pad') padSet(P, x, y); } }
    function move(e) { var P = ptr[e.pointerId]; if (!P || done) return; var q = des(e); if (P.k === 'pad') { padSet(P, q[0], q[1]); if (st === 'play' && !P.up && P.y0 - q[1] > HHC.jump && P.y0 - q[1] > Math.abs(q[0] - P.x0) * 0.8) { P.up = 1; jump(G.in.l ? -30 : G.in.r ? 30 : 0); } } else if (P.k === 'stk') stkSet(P, q[0], q[1]); }
    function up(e) { var P = ptr[e.pointerId]; if (!P) return; delete ptr[e.pointerId]; if (P.k === 'pad' || P.k === 'stk') padOff(); else if (P.k === 'btn') { G.in[P.b] = false; if (G.release) G.release(P.b); } }
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    var KD = { ArrowLeft: 'l', ArrowRight: 'r', a: 'l', d: 'r' }, KU = { ArrowUp: 1, w: 1, ' ': 1 }, KA = { z: 'a', j: 'a', x: 'sp', k: 'sp' }, held = {};
    function key(e, dn) { if (done) return; var k = e.key; if (!(k in KD || k in KU || k in KA || k === 'Escape' || k === 'Enter')) return; e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (k === 'Escape') { if (dn) { if (st === 'result') finish(); else kill(true); } return; }
      if (st === 'intro') { if (dn && stT > 0.8) go('play'); return; } if (st === 'result') { if (dn && k === 'Enter') finish(); return; } if (st !== 'play') return;
      if (KD[k]) { G.in[KD[k]] = dn; return; } if (KU[k]) { if (dn && !held[k]) jump(G.in.l ? -30 : G.in.r ? 30 : 0); held[k] = dn; return; }
      if (KA[k]) { var b = KA[k]; if (dn && !held[k]) { G.in[b] = true; if (G.press) G.press(b); } else if (!dn && held[k]) { G.in[b] = false; if (G.release) G.release(b); } held[k] = dn; } }
    function kd(e) { key(e, true); } function ku(e) { key(e, false); }
    function go(k) { st = k; stT = 0; hhEv('st:' + k); if (wgr) lv.textContent = k === 'play' ? 'Forfeit \u00a5' + wgr : 'Leave'; }
    function tick(ts) { if (done) return; var dt = Math.min(0.05, Math.max(0, (ts - last) / 1000)); last = ts; t += dt; stT += dt;
      if (st === 'boot' && stT > 1.1) { G.start(); go('intro'); }
      if (st === 'intro' && stT > 2.6) go('play');
      if (st === 'play') { var r = G.step(dt); if (o.ch && !mid) { try { var pe = G._pe(), P = pe && pe[0]; if (P && P.hp > 0 && P.hp / P.max < 0.3 && G.phase() === 'fight') midSay('low'); } catch (eP) {} }
        if (r === 'clear' || r === 'win') end(true); else if (r === 'dead') end(false); }
      draw(); raf = requestAnimationFrame(tick); }
    function draw() { var K = A.K; lg.setTransform(1, 0, 0, 1, 0, 0);
      if (st === 'boot') { lg.fillStyle = '#9bbc0f'; lg.fillRect(0, 0, SW, SH); var y = Math.min(200, -40 + stT * 300); K.txt(lg, 'Kitsune', SW / 2 - 20, y, 34, '#0f380f', 'center', 900); K.txt(lg, 'BOY', SW / 2 + 74, y, 30, '#306230', 'center', 900); if (stT > 0.75) K.txt(lg, '\u00ae KITSUNE SOFT', SW / 2, 240, 12, '#306230', 'center', 800); }
      else { if (FB) FB.pre(); if (st === 'intro' && G.introDraw) { G.draw(lg, t); G.introDraw(lg, stT); } else G.draw(lg, t, st === 'play' ? FB : null);
        if (st === 'intro') { K.txt(lg, 'DRAG LEFT / RIGHT TO WALK', SW / 2, SH - 44, 11, '#fff', 'center', 800); K.txt(lg, 'SWIPE UP TO JUMP \u00b7 A ATTACK \u00b7 B SPECIAL', SW / 2, SH - 26, 11, '#fff', 'center', 800); }
        if (st === 'result' && res) { lg.fillStyle = 'rgba(0,0,0,.5)'; lg.fillRect(0, 0, SW, SH); K.otxt(lg, res.won ? 'YOU WIN!' : 'YOU LOSE', SW / 2, 150, 38, res.won ? '#ffd860' : '#ff5a6a');
          (res.lines || []).forEach(function (l, i) { K.txt(lg, l, SW / 2, 214 + i * 30, 15, '#fff', 'center', 800); }); }
        hhGreen(lg, SW, SH); if (FB) FB.post(hhGreenFB); }
      if (FB && FB.flush) FB.flush(sg, lo); else { sg.setTransform(1, 0, 0, 1, 0, 0); sg.imageSmoothingEnabled = false; sg.drawImage(lo, 0, 0, scr.width, scr.height); }
      present(); }
    function present() {
      /* plate is painted once; restore the live button / D-pad rects, then the lights. The 1x LCD is a DOM canvas. */
      g.setTransform(1, 0, 0, 1, 0, 0);
      function rest(x, y, w, h) { g.drawImage(plate, x, y, w, h, x, y, w, h); }
      rest(ox + 334 * s - 44, oy + 696 * s - 44, 88, 88);
      rest(ox + 258 * s - 50, oy + 740 * s - 50, 100, 100);
      rest(ox + 88 * s - 74, oy + 724 * s - 74, 148, 148);
      if (st === 'play') { var pr = G.in; hl(BT.a, pr.a); hl(BT.sp, pr.sp); litPad(); var gl = G.panel && G.panel.btns && G.panel.btns[1] && G.panel.btns[1].glow && G.panel.btns[1].glow(); if (gl) { g.save(); g.globalAlpha = 0.45 + 0.35 * Math.sin(t * 8); g.strokeStyle = '#9bfa6a'; g.lineWidth = 4 * s; g.beginPath(); g.arc(ox + BT.sp[0] * s, oy + BT.sp[1] * s, 37 * s, 0, 7); g.stroke(); g.restore(); } } }
    /* v6567-hh: the painted D-pad lights the arm that is active (walk left / right, jump flashes the up arm); drawn only inside the existing frame, no new loop */
    function litPad() { var I = G.in, ju = t - jumpT < 0.22; if (!I.l && !I.r && !ju) return; var K = A.K, X = DP[0], Y = DP[1]; g.save(); g.translate(ox, oy); g.scale(s, s);
      function arm(on, x, y, w, h, tx, ty, d) { if (!on) return; K.rr(g, x, y, w, h, 6, '#1f7a72', 0); g.fillStyle = '#e0f8d0'; g.beginPath(); var r = 7;
        if (d === 0) { g.moveTo(tx, ty - r); g.lineTo(tx - r, ty + r * 0.6); g.lineTo(tx + r, ty + r * 0.6); } else if (d === 2) { g.moveTo(tx - r, ty); g.lineTo(tx + r * 0.6, ty - r); g.lineTo(tx + r * 0.6, ty + r); } else { g.moveTo(tx + r, ty); g.lineTo(tx - r * 0.6, ty - r); g.lineTo(tx - r * 0.6, ty + r); } g.closePath(); g.fill(); }
      arm(I.l, X - 56, Y - 19, 37, 38, X - 40, Y, 2); arm(I.r, X + 19, Y - 19, 37, 38, X + 40, Y, 3); arm(ju, X - 19, Y - 56, 38, 37, X, Y - 40, 0); g.restore(); }
    function hl(b, on) { if (!on) return; g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(ox + b[0] * s, oy + b[1] * s, 31 * s, 0, 7); g.fill(); }
    function end(won) { if (res) return; res = { won: won, lines: [] }; try { if (o.onResult) res.lines = o.onResult(won) || []; } catch (eR) { hhEv('err:res:' + (eR && eR.message)); } go('result'); bx.classList.remove('on');
      rb = document.createElement('div'); rb.className = 'hhres'; rb.style.cssText = 'left:' + (ox + 40 * s) + 'px;width:' + (310 * s) + 'px;top:' + (oy + (SY + SH - 86) * s) + 'px';
      var b1 = document.createElement('button'); b1.type = 'button'; b1.textContent = 'Done'; b1.addEventListener('click', function (e) { e.stopPropagation(); finish(); }); rb.appendChild(b1);
      if (o.again) { var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'hot'; b2.textContent = 'Again'; b2.addEventListener('click', function (e) { e.stopPropagation(); finish(true); }); rb.appendChild(b2); }
      el.appendChild(rb); hhEv('end:' + (o.ch || 'cpu') + ':' + (won ? 'win' : 'loss')); }
    function finish(again) { var r = res; kill(false); if (o.onEnd) o.onEnd(r ? r.won : false, false, again); }
    function kill(quit) { if (done) return; var played = st === 'play'; done = true; cancelAnimationFrame(raf);
      try { if (G.dispose) G.dispose(); } catch (eD) {} plate.width = plate.height = 0; lo.width = lo.height = 0; scr.width = scr.height = 0; cv.width = cv.height = 0; if (FB) FB.kill(); if (el.parentNode) el.parentNode.removeChild(el); hhUnfreeze(hid);
      W.paused = prev.paused; W.dlg = prev.dlg; if (W.ryo) W.ryo.v = 0; W.path = []; HHP = null; try { wMus(); } catch (eM) {} try { yenSync(); } catch (eY) {} hhEv('close:' + (quit ? 'quit' : 'done'));
      if (quit && o.onEnd) o.onEnd(false, true, false, played); }
    HHP = { key: key, kill: kill, st: function () { return st; }, G: G, cfg: cfg, go: go, end: end, res: function () { return res; } };
    hhEv('open:' + (o.ch || 'cpu') + ':' + me + ':' + o.foe); raf = requestAnimationFrame(tick); return true; }

  /* ======================= challengers in the world ======================= */
  function hhSpawnable(id) { var C = HH_CH[id], h = hhS(); if (C.ch === 2) { if (!h.own) return false; try { return !!C.cond(); } catch (e) { return false; } }
    if (!beaten(C.mb)) return false;
    if (id === 'sota') return true; /* the tipster sits in the Silent Study once the Library is clear */
    return !!h.own; }
  function hhMarked(id) { var h = hhS(); if (!h.own) return false; /* v6567-hh (Erik pt666u): the gold ring + game icon stay after the first win (rematch + wager) */ if (id === 'glitch') return hhFive() >= 5; return true; }
  function hhSpawn() { var I = W.inside; W.hhS = (W.hhS || []).filter(function (q) { return q.s.el && q.s.el.parentNode; }); if (!I) return; var D = INT[I.id]; if (!D || !D.dg) return;
    if (W.cut || W.intBul) return;
    HH_ORDER.concat(HH_ORDER2).forEach(function (id) { var C = HH_CH[id]; if (C.id !== I.id || !hhSpawnable(id)) return; if (W.hhS.some(function (q) { return q.id === id; })) return;
      var at, talk, R = null, s;
      if (C.ch === 2) { s = hhC2Sprite(id); if (!s) return; W.hhS.push({ id: id, s: s, talk: C.talk.slice(), th: C.th }); hhEv('spawn:' + id); return; }
      if (C.lib) { R = LIBG[C.room]; var q = LSHP[C.lib]; at = lw(R, q.at); talk = lw(R, q.talk); } else { at = C.at.slice(); talk = [C.at[0], C.at[1] + 44]; }
      if (C.seat) { s = intSprite(C.art, SPH, 'ldaze'); s.el.classList.add('hhstu'); s.x = at[0]; s.y = at[1]; place(s, 0); celLoop(s, C.seat[0], C.seat[1], { ms: 420 }); }
      else { s = stuSprite0(C.npc, 1); if (!s) return; s.el.classList.add('hhstu'); s.x = at[0]; s.y = at[1]; place(s, 0); waddle(s, 0, C.fa || 0); }
      s.el.dataset.hh = id; if (id === 'glitch') { s.el.classList.add('hhglitch'); talk = [at[0] + 56, at[1] + 20]; }
      W.hhS.push({ id: id, s: s, talk: talk, th: C.seat ? 84 : 96 }); hhEv('spawn:' + id); }); }
  function hhTags() { var I = W.inside; if (!I || !W.hhS || !W.hhS.length) return []; return W.hhS.filter(function (q) { return q.s.el && q.s.el.parentNode && HH_CH[q.id].id === I.id; }).map(function (q) { var mk = hhMarked(q.id);
      return { key: I.id + ':hh:' + q.id, lab: 'Talk', x: q.s.x, y: q.s.y - q.th, below: false, ax: q.talk[0], ay: q.talk[1], R: HH_CH[q.id].ch === 2 ? 84 : 78 /* v6568-hhch2: live town-NPC size */, vm: false, cls: mk ? ' vs' : '', hhIcon: mk, fn: function () { hhTalk(q.id, q); } }; }); }
  function hhSig() { var h = SAVE.hh; return h ? ':hh' + (h.own ? 1 : 0) + (h.tip ? 1 : 0) + Object.keys(h.beat || {}).join('') + (W.hhS || []).length : ''; }
  function hhFace(q) { if (!q || !q.s || HH_CH[q.id].seat || HH_CH[q.id].sit) return; try { waddle(q.s, 0, Math.atan2(W.ryo.y - q.s.y, W.ryo.x - q.s.x)); } catch (e) {} }
  function hhTalk(id, q) { var h = hhS(), C = HH_CH[id]; hhEv('talk:' + id); hhFace(q);
    if (id === 'sota' && !h.own) {
      if (!h.tip) { h.tip = 1; save(); W.dlg = true; scene(null, [['s_boy', 'Hey. You\u2019re the two who pulled the headphones off. Thanks. Really.', { mood: 'neutral' }],
          ['s_boy', 'Mine got confiscated last week. The teachers keep them in a box in the Staff Room.', { mood: 'neutral' }],
          ['s_boy', 'Staff Room\u2019s by the nurse. Get yours and play me. I\u2019m good.', { mood: 'neutral' }],
          ['ryo', 'A fighting game. Fine. Don\u2019t cry when you lose.', { mood: 'neutral' }]], function () { W.dlg = false; hhEv('tip'); toast('Journal: A Game in the Staff Room'); tagsRebuild(); });
        return; }
      W.dlg = true; scene(null, [['s_boy', 'Staff Room, by the nurse. A box on the desks. Go on.', { mood: 'neutral' }]], function () { W.dlg = false; }); return; }
    if (C.ch === 2 && C.pre1 && !h.c2['p1:' + id]) { h.c2['p1:' + id] = 1; save(); W.dlg = true; scene(null, C.pre1.map(function (l) { return [l[0], l[1], { mood: 'neutral' }]; }), function () { W.dlg = false; hhAsk(id); }); return; }
    if (id === 'glitch' && hhFive() < 5) { W.dlg = true; scene(null, [['glitch', 'Five names first. Then we\u2019ll talk.', { mood: 'neutral' }]], function () { W.dlg = false; }); return; }
    hhAsk(id); }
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
  function hhChallenge(id, wg) { var h = hhS(), C = HH_CH[id], first = !h.beat[id], me = h.sel, dbl = (h.cOn === 'dbl' && h.cheats.dbl ? 'p' : '') + (C.cheat ? 'e' : ''); wg = first ? 0 : Math.min(wg | 0, hhBetMax(id));
    hhPlay({ foe: C.f, foeSt: C.st, me: me, ch: id, dbl: dbl, wager: wg, ai: C.ai || '', title: 'VS ' + C.n.toUpperCase(),
      onResult: function (won) { return hhReward(id, won, first, me, wg); },
      onEnd: function (won, quit, again, played) { W.dlg = true; if (quit) { if (wg && played) { var d = hhSettle(id, false, wg); toast('Forfeit: \u2212\u00a5' + Math.abs(d)); } W.dlg = false; return; } hhAfter(id, won, first); } }); }
  function hhReward(id, won, first, me, wg) { var h = hhS(), C = HH_CH[id], out = []; if (won) h.w = (h.w | 0) + 1; else h.l = (h.l | 0) + 1;
    if (won && first) { var s0 = hhStars(me); h.beat[id] = 1; if (h.bn.indexOf(id) < 0) h.bn.push(id); h.qs[me] = (h.qs[me] | 0) + 1; out.push('+\u00bc\u2605 ' + HH_FIG[me].toUpperCase());
      if (hhStars(me) > s0) { out.push(HH_FIG[me].toUpperCase() + ' ' + hhStarTxt(hhStars(me)) + ' \u00b7 ALL STATS UP'); h.starUp = me; }
      if (h.starUp === me) { var npk = hhPerk(me, hhStars(me)); if (npk) out.push('NEW PERK: ' + npk[0].toUpperCase()); } /* v6568-hhsp: each star brings a perk */
      if (!h.unl[C.f]) { h.unl[C.f] = 1; out.push('NEW FIGHTER: ' + HH_FIG[C.f].toUpperCase()); h.newF = C.f; }
      if (id === 'glitch') { h.cheats.dbl = 1; if (!h.cOn) h.cOn = 'dbl'; h.rumor = 1; out.push('CHEAT: DOUBLE SHOT'); }
      if (HH_CH[id].ch === 2) hhRumor(id, out); }
    else if (!first) { wg = wg | 0; /* rematch: no free payout any more, only the stake changes hands */
      if (wg) { var d = hhSettle(id, won, wg), m = hhMoney(id); out.push(d >= 0 ? 'BET WON +\u00a5' + d : 'BET LOST \u2212\u00a5' + Math.abs(d)); out.push(HH_SHORT[id].toUpperCase() + '\u2019S MONEY \u00a5' + m + '/\u00a5' + hhMax(id)); if (won && !m) out.push('CLEANED OUT'); }
      else out.push(won ? 'NO BET \u00b7 JUST FOR FUN' : 'Rematch anytime.'); }
    else out.push('No star this time. Talk to them again.');
    save(); hhEv('reward:' + id + ':' + (won ? 'w' : 'l') + ':' + (first ? 1 : 0)); return out; }
  function hhAfter(id, won, first) { var h = hhS(), C = HH_CH[id], L = [], ex = hhAfterLines(id, won, won && first);
    if (won && first && id === 'glitch') L.push(['glitch', 'Fine. The code\u2019s yours. Heard there\u2019s a tournament at an arcade across town. Real players only.', { mood: 'neutral' }]);
    if (C.ch === 2) L = L.concat(hhC2After(id, won, first)); else if (ex) L = L.concat(hhLines(ex));
    if (won && first && id !== 'glitch' && !C.ch && hhFive() === 5 && !h.hint) { h.hint = id; L.push([C.npc, 'There\u2019s one more. K\u014dno. Hiding in the Storehouse Showers. He plays dirty.', { mood: 'neutral' }]); }
    save(); var fin = function () { W.dlg = false; tagsRebuild(); if (won && first) { if (id === 'glitch') toast('Cheat pocket: DOUBLE SHOT'); else if (C.ch === 2 && h.rumT) toast(h.rumT + (h.newF ? ' \u00b7 New fighter: ' + HH_FIG[h.newF] : '')); else if (h.newF) toast('New fighter: ' + HH_FIG[h.newF]); }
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
    hhPlay({ foe: foe, foeSt: 1.5, me: h.sel, ch: '', dbl: h.cOn === 'dbl' && h.cheats.dbl ? 'p' : '', title: 'VS CPU \u00b7 PRACTICE', again: 1,
      onResult: function (won) { var hs = hhS(); if (won) hs.w = (hs.w | 0) + 1; else hs.l = (hs.l | 0) + 1; save(); return ['Practice \u00b7 no stars, no yen']; },
      onEnd: function (won, quit, again) { if (again) { hhPractice(); return; } if (W.ptab === 'hh') pause('hh'); } }); }

  /* ======================= the Staff Room ======================= */
  INT.hall.spots.forEach(function (s) { if (s.id === 'lockers' && s.r[0] === 1604) { s.r = [1700, 72, 1766, 224]; s.at = [1733, 246]; } });
  INT.hall.spots.push({ id: 'sdoor', r: [1600, 70, 1690, 214], at: [1645, 246], face: 3 });
  TRANS.sdoor = 1; CLS_DOOR.sdoor = 'hstaff';
  CLS_OBJ.hstaff = [{ id: 'cbox', r: [640, 336, 712, 380], at: [676, 458], face: 3 }, { id: 'cab', r: [96, 176, 202, 250], at: [150, 268], face: 3 }, { id: 'tea', r: [736, 172, 882, 252], at: [808, 270], face: 3 }];
  INT.hstaff = clsInt('hstaff', 'Staff Room', 'sdoor', [[96, 170, 204, 254], [736, 160, 884, 254], [204, 262, 420, 442], [514, 262, 730, 442], [96, 466, 300, 542], [128, 542, 264, 570], [750, 450, 854, 552], [846, 494, 902, 570]]);
  INT.hstaff.src = 'world/int_staff.webp'; INT.hstaff.stu = 1;
  TAGS_IN.hstaff = { chalk: 1, cbox: 1, cab: 1, tea: 1 }; OBJ.cbox = 1; OBJ.tea = 1;
  CLS_TXT.hstaff = 'The duty roster. Every name is crossed out except the nurse\u2019s, circled twice.';
  CLS_LOOK.hstaff = { cab: 'Report cards, filed by class. One drawer is labelled \u201cHums?\u201d in red.', tea: 'A kettle and five mugs. One is still warm.', cbox: 'A box marked \u6ca1\u53ce. Confiscated. Comics, a yo-yo, somebody\u2019s phone charm.' };
  var HH_PATCH = { src: 'world/int_hall_sdoor.webp', box: [1594, 48, 176, 188] };
  function hhDoorSync() { var m = document.getElementById('wimap'); if (!m) return; var e = m.querySelector('.hhsdoor'), on = W.inside && W.inside.id === 'hall' && /int_hall\.webp/.test(INT.hall.src || '') && !INT.hall.tiles;
    if (!on) { if (e) e.style.display = 'none'; return; }
    if (!e) { e = document.createElement('i'); e.className = 'hhsdoor'; var b = HH_PATCH.box; e.style.cssText = 'position:absolute;left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;background:url(' + HH_PATCH.src + '?v=' + BUILD + ') 0 0/100% 100% no-repeat;pointer-events:none;z-index:0'; m.insertBefore(e, m.firstChild); }
    e.style.display = 'block'; }
  function hhBoxProp() { if (!W.inside || W.inside.id !== 'hstaff' || hhOwn()) return; var e = document.createElement('i'); e.className = 'wprop hhboy'; e.style.cssText = 'left:663px;top:330px;width:28px;height:20px;background-image:url(world/hh_boy.webp?v=' + BUILD + ');z-index:' + (100 + 352); (layer || document.getElementById('wisp')).appendChild(e); W.ints.push({ el: e, x: 677, y: 352 }); }
  function hhPickup() { var h = hhS(); h.own = 1; h.tip = 1; save(); var p = document.querySelector('.hhboy'); if (p) p.remove(); AU.play('pickup', { gain: 0.8 }); hhEv('pickup');
    W.dlg = true; scene(null, [['', '<p class="dim">Under a confiscated yo-yo: a cream handheld, KITSUNE BOY on the front. A Sh\u014dnen Showdown cartridge is still in it.</p>'],
      ['aoi', 'Sota said play him. I think he meant borrow it.', { mood: 'neutral' }], ['ryo', 'Borrow. Sure.', { mood: 'neutral' }],
      ['', '<p class="dim">New: Menu \u203a More \u203a Handheld. Gold-ringed Talk bubbles are challengers.</p>']], function () { W.dlg = false; tagsRebuild(); toast('Got the Kitsune BOY'); }); }

  /* ======================= hooks ======================= */
  var hhIntGo0 = intGo; intGo = function (id, o) { var r = hhIntGo0.apply(this, arguments); try { hhDoorSync(); hhBoxProp(); hhSpawn(); hhRegHook(); } catch (e) { hhEv('err:go:' + (e && e.message)); } return r; };
  var hhIntAct0 = intAct; intAct = function (a) { var I = W.inside;
    if (I && I.id === 'hall' && a === 'sdoor' && !beaten('mb_lib')) { hhEv('sdoor:locked'); W.dlg = true; scene(null, [['', '<p class="dim">' + HALL_TXT.d5 + '</p>']], function () { W.dlg = false; }); return; }
    if (I && I.id === 'hstaff' && a === 'cbox' && !hhOwn()) { hhPickup(); return; }
    return hhIntAct0.apply(this, arguments); };
  var hhDg0 = dgTags; dgTags = function (id, D) { var o = hhDg0.apply(this, arguments) || []; try { if (!W.cut) { if (D && D.c2) hhSpawn(); /* v6568-hhch2: a town room may finish its entry scene after intGo */ o = o.concat(hhTags()); } } catch (e) {} return o; };
  var hhSig0 = tagSig; tagSig = function () { return hhSig0.apply(this, arguments) + hhSig(); };
  var hhBuild0 = tagsBuild; tagsBuild = function () { var r = hhBuild0.apply(this, arguments); try { (W.tagL || []).forEach(function (t) { if (!t.hhIcon || !t.el) return; var tb = t.el.querySelector('.tb'); if (tb && !tb.querySelector('.vsi')) { var i = document.createElement('i'); i.className = 'vsi'; i.innerHTML = HH_SVG; tb.appendChild(i); } }); } catch (e) {} return r; };
  /* menu: Menu > More > Handheld */
  PH_IC.hh = phSvg('<rect x="15" y="7" width="18" height="34" rx="3"/><rect x="18.5" y="11" width="11" height="10" rx="1"/><path d="M20 29h4M22 27v4"/><circle cx="28.5" cy="28" r="1.4"/><circle cx="26" cy="32" r="1.4"/>');
  var hhHome0 = phHome; phHome = function () { var hs = hhHome0.apply(this, arguments); if (!hhOwn()) return hs; var b = '<button type="button" class="ph-m" data-a="go" data-s="hh">' + PH_IC.hh + 'Handheld</button>', k = hs.indexOf('</div><p class="ph-foot">'); return k < 0 ? hs : hs.slice(0, k) + b + hs.slice(k); };
  var hhTitle0 = phTitle; phTitle = function (tab) { return tab === 'hh' ? 'Handheld' : hhTitle0.apply(this, arguments); };
  var hhBody0 = phBody; phBody = function (tab) { return tab === 'hh' ? hhPane() : hhBody0.apply(this, arguments); };
  var hhClicks0 = phClicks; phClicks = function (o, tab) { hhClicks0.apply(this, arguments); if (tab !== 'hh') return;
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
      x += '<div class="hh-dev"><div class="hh-bez"><i class="led"></i><span class="bl">DOT MATRIX \u00b7 STEREO SOUND</span><div class="hh-lcd"><img class="hhfig" alt="" src="' + hhFigUrl(h.sel, 72, 118, 0.62, true) + '"><div class="hhside"><span class="logo">SH\u014cNEN<br>SHOWDOWN</span><span class="jp">\u5c11\u5e74\u5bfe\u6c7a</span><div class="mn"><div><i>\u25b6</i><span class="on">VS CPU</span></div><div><i></i>RIVALS ' + nb + '</div><div><i></i>CHEATS' + (h.cOn ? ' \u00b7 ON' : '') + '</div></div><span class="st">' + HH_FIG[h.sel].toUpperCase() + ' ' + hhStarTxt(hhStarV(h.sel)) + '</span></div></div></div><div class="hh-brand">Kitsune<i>BOY</i></div><div class="hh-ctl"><i class="hh-dpad"></i><div class="hh-ab"><i>B</i><i>A</i></div></div></div>';
      x += '<button type="button" class="hh-go" data-hh="cpu"><span class="pl">\u25b6</span><span><b>VS CPU</b><small>Practice anytime \u00b7 no stars, no yen</small></span></button>';
      x += '<h3 class="hh3">Your fighters <small>pick one to bring</small></h3><div class="hh-fg">' + HH_FORDER.map(function (f) { var u = !!h.unl[f], src = HH_ORDER.filter(function (k) { return HH_CH[k].f === f && k !== 'yuto'; })[0], sub;
        if (u) sub = hhStars(f) >= HH_STAR_MAX ? 'max' : hhQ(f) + ' / 4 to \u2605' + (hhStars(f) + 1); else sub = 'Beat ' + (src === 'glitch' && hhFive() < 5 ? '???' : HH_CH[src] ? HH_CH[src].n.split(' ')[1] : '???');
        return '<button type="button" class="hh-f' + (h.sel === f ? ' sel' : '') + (u ? '' : ' lock') + '" data-hh="sel" data-v="' + f + '"><div class="im" style="background-image:url(' + hhFigUrl(f, 120, 112, 0.5, false) + ')"></div><b>' + (u ? HH_FIG[f] : '???') + '</b>' + (u ? hhStarBar(f) : '') + '<small>' + sub + '</small>' + (u ? hhPerkHtml(f) : '') + '</button>'; }).join('') + '</div>';
      x += '<button type="button" class="hh-cp" data-hh="tab" data-v="cht"><span class="ic">' + (h.cOn ? 'ON' : '?') + '</span><span><b>Cheat pocket</b><small>' + (h.cheats.dbl ? (h.cOn ? 'DOUBLE SHOT loads on your next match.' : 'DOUBLE SHOT is in the pocket, switched off.') : 'Empty. Shady players carry codes.') + '<br>One cheat per match.</small></span><u>Open</u></button>';
    } else if (tab === 'riv') {
      var riv = function (k) { var C = HH_CH[k], b = !!h.beat[k], hide = k === 'glitch' && !h.hint && !b, pt = hide ? '' : (typeof dlgPtUrl === 'function' ? dlgPtUrl(C.npc) : '');
        var cc = b ? 'ok' : hide ? 'lk' : 'new', c = b ? '\u2713 Beaten' : hide ? '\ud83d\udd12' : 'NEW', cs = b ? (hhMoney(k) ? 'bet \u00a51\u2013\u00a5' + HH_CAP[k] + '<br>money \u00a5' + hhMoney(k) : 'broke<br>play for fun') : hide ? 'beat the<br>other five' : 'win: \u00bc\u2605';
        x += '<div class="hh-r' + (b ? ' beat' : '') + (k === 'glitch' ? ' shady' : '') + '"><i class="pt" style="' + (pt ? 'background-image:url(' + pt + ')' : '') + '">' + (pt ? '' : '?') + '</i><span class="tx"><b>' + (hide ? '???' : C.n) + '</b><small>' + (hide ? 'Nobody talks about him yet' : C.where) + '</small><em>' + (hide ? 'Plays dirty' : HH_FIG[C.f]) + ' \u00b7 CPU ' + hhStarTxt(C.st) + (C.cheat ? ' + cheat' : '') + (C.style ? ' \u00b7 ' + C.style.split(':')[0] : '') + '</em></span><span class="ch ' + cc + '">' + c + '<small>' + cs + '</small></span></div>'; };
      if (hhChap() >= 2) { var nr = hhC2Rum(); x += '<h3 class="hh3 hhch">Around Kitsune-Ch\u016b\u014d <small>' + hhRivN(2) + '</small></h3>'; HH_ORDER2.forEach(riv);
        x += '<p class="hh-note">\u2605 Regulars around town play the same six fighters, each their own way. ' + (h.tq ? '\ud83c\udfc6 The Arcade Tournament: coming soon (Journal).' : 'Tournament rumor ' + nr + '/5' + (nr >= 3 ? ' \u00b7 ask the Regular at the Neon Game Center.' : ' \u00b7 beat them to hear more.')) + '</p>';
        x += '<h3 class="hh3 hhch">Back at school <small>' + hhRivN(1) + '</small></h3>'; }
      HH_ORDER.forEach(riv);
      x += '<p class="hh-note">\u2605 Gold-ringed Talk bubbles are new challengers. ' + (h.hint ? 'K\u014dno waits in the Storehouse Showers.' : 'The fifth student you beat tells you where the sixth one hides.') + '</p>';
    } else {
      x += '<h3 class="hh3" style="display:block">Cheat pocket<small style="display:block;margin-top:3px">Loads when the handheld starts \u00b7 one cheat per match</small></h3><div class="hh-cg">';
      x += h.cheats.dbl ? '<button type="button" class="hh-c' + (h.cOn === 'dbl' ? ' on' : '') + '" data-hh="cheat" data-v="dbl"><span class="cd">\u2191\u2191\u2193\u2193 B A</span><b>DOUBLE SHOT</b><small>Your special fires twice with no recharge. Won from Glitch K\u014dno. Tap to switch ' + (h.cOn === 'dbl' ? 'off' : 'on') + '.</small></button>'
        : '<div class="hh-c lk"><span class="cd">? ? ? ?</span><b>Locked</b><small>A shady player carries this one.</small></div>';
      x += '<div class="hh-c lk"><span class="cd">? ? ? ?</span><b>Locked</b><small>An arcade tournament prize, later</small></div><div class="hh-c lk"><span class="cd">? ? ? ?</span><b>Locked</b><small>Another shady player, somewhere in town</small></div><div class="hh-c lk"><span class="cd">? ? ? ?</span><b>Locked</b><small>The tournament finals</small></div></div>';
      x += '<div class="hh-cp"><span class="ic">VS</span><span><b>Next match: ' + HH_FIG[h.sel] + ' ' + hhStarTxt(hhStarV(h.sel)) + '</b><small>Cheat: ' + (h.cOn === 'dbl' && h.cheats.dbl ? 'DOUBLE SHOT' : 'none') + '</small></span></div>';
      if (h.rumor) x += '<p class="hh-note">\ud83c\udfc6 K\u014dno: heard there\u2019s a tournament at an arcade across town. Real players only.' + (h.tq ? ' (Journal: The Arcade Tournament)' : '') + '</p>';
    }
    return x; }
  /* journal: the side quest + the lead */
  function hhQSteps() { var h = hhS(); return [['Talk to Sota in the Library\u2019s Silent Study', !!h.tip], ['Find the handheld on a desk in the Staff Room (Nurse\u2019s Hallway)', !!h.own], ['Challenge Sota', !!h.beat.sota]]; }
  var hhRows0 = sideRows; sideRows = function (mode) { var rows = hhRows0.apply(this, arguments) || []; try { var h = SAVE.hh || {}, on = beaten('mb_lib');
      if (mode === 'active') { if (on && !(h.beat && h.beat.sota)) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room', st: 'on' }); if (h.tq) rows.push({ id: 'hh_tour', kind: 'side', n: 'The Arcade Tournament', st: 'on' }); /* v6568-hhch2: started by the Regular, never by Glitch */ }
      else if (mode === 'done') { if (h.beat && h.beat.sota) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room', st: 'done' }); } } catch (e) {} return rows; };
  var hhQD0 = questDetail; questDetail = function (id) { if (id === 'hh_q') { var st = hhQSteps(), done = st[2][1]; return { id: id, kind: 'side', n: 'A Game in the Staff Room', giver: 'Arai Sota', reward: 'The Kitsune BOY handheld', steps: st, prog: done ? 'Completed \u2014 the handheld is yours.' : '', loc: !st[0][1] ? 'Library \u00b7 Silent Study' : !st[1][1] ? 'Nurse\u2019s Hallway \u00b7 Staff Room' : 'Library \u00b7 Silent Study', story: 'Sota got his handheld confiscated. Yours is waiting in the Staff Room box.' }; }
    if (id === 'hh_tour') { var h = hhS(); return { id: id, kind: 'side', n: 'The Arcade Tournament', giver: 'The Regular (Neon Game Center)', reward: 'A cheat code nobody has seen (rumor)', steps: [['Hear the tournament rumor from town regulars (' + hhC2Rum() + '/5)', hhC2Rum() >= 3], ['Ask the Regular at the Neon Game Center', !!h.tq], ['The tournament bracket \u2014 coming soon', false]], prog: 'Coming soon: the Regular is still putting the bracket together.', loc: 'Neon Game Center', story: 'Handhelds only, real players. Three regulars vouched for you.' }; }
    if (id === 'hh_lead') return { id: id, kind: 'side', n: 'Lead: The Arcade Tournament', giver: 'Glitch K\u014dno', reward: '', steps: [['Beat Glitch K\u014dno', true], ['Find the arcade tournament, later, on real cabinets', false]], prog: '', loc: 'Somewhere in town \u00b7 later', story: 'K\u014dno says real players settle it at an arcade tournament.' };
    return hhQD0.apply(this, arguments); };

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
  root.FFF_HH = { yen: { sync: yenSync, float: yenFloat, tick: yenTick, st: YEN }, zone: hhZone, HHC: HHC, S: hhS, purse: { max: hhMax, money: hhMoney, betMax: hhBetMax, settle: hhSettle, PURSE: HH_PURSE, CAP: HH_CAP, NEXT: function () { return HH_PURSE_NEXT; }, lines: HH_BETQ }, bet: hhBetAsk, play: hhPlay, practice: hhPractice, cur: function () { return HHP; }, CH: HH_CH, ORDER: HH_ORDER, ORDER2: HH_ORDER2, RUMOR: HH_RUMOR, rum: hhC2Rum, boost: hhBoost, starV: hhStarV, STAR_MAX: HH_STAR_MAX, regHook: hhRegHook, tourney: hhTourney, chat: hhChat, reward: hhReward, afterScene: hhAfter, spawnable: hhSpawnable, rivN: hhRivN, spawn: hhSpawn, tags: hhTags, talk: function (id) { var q = (W.hhS || []).filter(function (r) { return r.id === id; })[0]; hhTalk(id, q); }, ask: hhAsk, go: hhGo, pickup: hhPickup, stars: hhStars, banter: function () { return HH_BANTER; }, path: hhPath, walkUp: hhWalkUp, after: hhAfterLines, mid: hhMidLines, five: hhFive, pane: hhPane, fig: hhFigUrl };
  } catch (eHH) { try { console.warn('HH init', eHH); ev('world:hh:err:init:' + (eHH && eHH.message)); } catch (e2) {} }
})();
