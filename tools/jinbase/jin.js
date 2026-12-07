  /* ================= 10. Jin: hard and plainly evil (Erik t1545u/t1546u). Same sprite; new background, aura and attitude ================= */
  function tier() { var s = st(), n = (s.sirens | 0) + (s.took | 0); return n >= 2 ? 'lockdown' : n >= 1 ? 'alerted' : 'normal'; }
  JB.tier = tier;
  function jinIn() { var t = tier(), s = st();
    var L = [['', '<p class="dim">The prize room. Glass cases of prizes nobody was ever allowed to win. A gold cabinet with one name on its board. On the prize safe, a small black disc with an amber glow.</p>'],
      ['j6_jin', t === 'normal' ? 'You got through my floor without a sound. Good. I like players who think they can win.' : t === 'alerted' ? 'You rang my cashier. Now every man on my floor knows your face.' : 'Lockdown. My doors, my men, my rules. You\u2019re playing my game now.']];
    if (s.took) L.push(['j6_jin', 'That regular with the gold score? Wiped. His name\u2019s off every board in the building. Mine\u2019s in its place.']);
    return L.concat([['ryo', 'The man in the hat. The medallion.'], ['j6_jin', 'He offered me a win streak that never ends. I asked for something better. Everybody else\u2019s losing streak.'],
      ['aoi', 'Nobody forced you.'], ['j6_jin', 'Nobody forces anybody. That\u2019s the beauty of a machine. They feed it themselves.'], ['j6_jin', '{slow}Insert coin.{/slow}']]); }
  JB.jinIn = jinIn;
  var VOJ = {
    gcJin: function () { return [['', '<p class="dim">At the Kitsune Blaster cabinet, a lean kid in a lime hoodie plays without looking at the screen. All around him, people feed coins into machines with empty eyes. Nobody gets up.</p>'],
      ['j6_jin', 'Don\u2019t touch another player\u2019s session.'], ['j6_jin', 'Nails\u2019 two. You took my streets. I don\u2019t care about streets.'],
      ['', '<p class="dim">At the medal pusher an old man drops in his last coin. His hand goes back to his pocket. It\u2019s empty. It keeps going back.</p>'],
      ['j6_jin', 'He\u2019s been on that stool since Tuesday. He\u2019ll stay till he\u2019s got nothing. Then he\u2019ll stay anyway. That\u2019s the house.']].concat(pp({
        fierce: [['ryo', 'Let them go.'], ['j6_jin', 'They can go any time they like. They just can\u2019t stop.']],
        strategic: [['aoi', 'The medallion. That\u2019s what keeps them on the stools.'], ['j6_jin', 'The medallion keeps them honest. The house always wins.']],
        balanced: [['ryo', 'That man has a family.'], ['j6_jin', 'Had. His wife sold their flat to cover his tab. I bought it.']] }),
      [['j6_jin', 'My room\u2019s past the staff door. My cameras will watch you try.'], ['', '<p class="dim">He walks off through the staff door. On the walls, two cameras turn to follow you. Suits step away from the cabinets.</p>']]); },
    gcBack: function () { return jinIn(); },
    gcWon: function () { return [['j6_jin', '\u2026Continue\u2026 I always\u2026 continue\u2026'], ['', '<p class="dim">A thin wisp of amber smoke tears out of him and breaks apart against the ceiling. He drops to the carpet and doesn\u2019t get up.</p>'],
      ['aoi', 'The medallion let go of him.'], ['ryo', 'It\u2019s on the safe. Get it before he wakes.']]; },
    jinCab: function () { return [['', '<p class="dim">The gold cabinet: one game, one name. 999,990. Under the glass, taped face-up, the initials of everyone who ever came close. Each one crossed out.</p>']]; },
    medal: function () { return [['', '<p class="dim">The medal pusher shoves a wall of tin to the edge and never over. Jin had the edge raised a millimetre. The sticker says \u201cJin\u2019s favourite machine.\u201d</p>']]; },
    crane: function () { return [['', '<p class="dim">Fox plush, three to a stack. The claw is set to \u201cnever.\u201d Everyone knows. Nobody stops.</p>']]; },
    sealDone: function () { return [['', '<p class="dim">The prize safe stands open. IOUs, deeds to three shops, a stack of driving licences. No prizes.</p>']]; } };
  (function () { var VO = P6.VO; if (!VO) return; Object.keys(VOJ).forEach(function (key) { var v0 = VO[key];
      var V3K = { gcJin: 1, gcBack: 1, gcWon: 1 };
      try { Object.defineProperty(VO, key, { configurable: true, enumerable: true, get: function () { var L = VOJ[key](); return V3K[key] ? { fierce: L, strategic: L, balanced: L } : L; }, set: function (v) { v0 = v; } }); } catch (e) { evj('err:vo:' + key); } }); evj('vo'); })();
  /* the character everywhere (all routes): no softness, no "I was used", no "the coat said I'd never lose" */
  try { if (typeof MKO === 'object') MKO.mb2_game = { ryo: 'Game over\u2026 doesn\u2019t matter. Every coin on my floor is still mine.', aoi: 'You read my frames\u2026 Fine. They\u2019ll still be feeding my machines tomorrow.' };
    if (typeof CXD === 'object') { CXD.mb2_game = CXD.mb2_game || {}; CXD.mb2_game.a = 'High-Score Jin. Lime hoodie, green-tipped shag, headphones. Rigs every machine on his floor, owns the debts of everyone who plays them, and took the medallion so nobody could walk away. Frame-perfect counters punish any strike.'; }
    if (typeof C2SC === 'object') { C2SC.lm_game_out = [['mb2_game', '{quiet}Continue\u2026?{/quiet}{p} Doesn\u2019t matter. My floor keeps paying with or without me.', { mood: 'calm' }], ['aoi', 'Not tonight.', { mood: 'neutral' }], ['ryo', 'Coat\u2019s name. {shout}Now.{/shout}', { mood: 'angry' }], ['mb2_game', 'He gave me a choice. I took the better one. That\u2019s all you get.', { mood: 'calm' }]]; }
    if (typeof INTRO_CARD === 'object' && INTRO_CARD.mb2_game) INTRO_CARD.mb2_game.tag = 'The house always wins.';
  } catch (eC) { evj('err:char:' + (eC && eC.message)); }

  /* ---- his fight: Normal (alone) / Alerted (+1 Suit on round 2) / Lockdown (+2 Suits on round 2, he opens) = never more than 3; +5 HP per regular taken ---- */
  if (typeof fight === 'function') { var fg0 = fight; fight = function (grp, boss, ctx) { try { if (ctx && ctx.j6k === 'gcback') JB.gcFT = Date.now(); if (ctx && ctx.j6k === 'gcback' && nailsRun() && !ctx.jbBoss) { var t = tier(); ctx.jbBoss = t; grp = ['mb2_game'];
        if (t === 'alerted') ctx.joinIn = { id: 'c2_suit', round: 2, n: 1, nm: 'Floor Suit', line: 'A floor Suit comes through the staff door.' };
        else if (t === 'lockdown') { ctx.joinIn = { id: 'c2_suit', round: 2, n: 2, nm: 'House Suit', line: 'Lockdown. Two house Suits bolt the door behind them and step in.' }; ctx.foeOpen = 1; }
        else delete ctx.joinIn;
        evj('boss:' + t + ':' + grp.length + '+' + (ctx.joinIn ? ctx.joinIn.n : 0)); } } catch (e) { evj('err:boss:' + (e && e.message)); } return fg0.call(this, grp, boss, ctx); }; }
  var U0 = root.FFF_UI; if (U0 && typeof U0.startMatch === 'function') { var sm0 = U0.startMatch; U0.startMatch = function (me, story) { var r = sm0.apply(this, arguments);
      try { var c = story && story.ctx, b = U0.ST && U0.ST.b; if (c && c.jbBoss && b && b.grp && b.grp[0]) { var g = b.grp[0], add = 5 * (st().took | 0); if (add) { g.max += add; g.hp += add; }
          JB.lastBoss = { tier: c.jbBoss, hp: g.max, add: add, n: b.grp.length, jn: b.joinIn ? (b.joinIn.n || 1) : 0, jr: b.joinIn ? b.joinIn.round : 0, fo: c.foeOpen ? 1 : 0 }; evj('boss:hp:' + g.max + ':+' + add); try { U0.render(false); } catch (e1) {} } } catch (e) { evj('err:bosshp:' + (e && e.message)); }
      return r; }; }

  /* ---- the knock-out: the spirit leaves him (wisp + smoke), he's on the carpet; after the medallion the carpet is empty: he woke and walked ---- */
  function ko() { var s = st(); s.ko = 1; sv(); var G = P6.G_CAST || {}; evj('ko');
    try { if (G.jb && G.jb.el && typeof spiritWisp === 'function') spiritWisp(G.jb.el.getBoundingClientRect(), false, 'jin_ko'); } catch (e) {}
    later(900, function () { try { if (G.jb && G.jb.el) { G.jb.el.style.transition = 'opacity .5s, filter .5s'; G.jb.el.style.filter = 'grayscale(.6) brightness(.6)'; G.jb.el.style.opacity = '.0'; later(600, function () { if (G.jb) { killN(G.jb); G.jb = null; } lieJin(); }); } } catch (e) {} }); }
  JB.ko = ko;
  function lieJin() { try { if (document.querySelector('[data-npc="j6_jin"].c2lie') || typeof lieEl !== 'function') return; var le = lieEl('j6_jin', 500, 420, (typeof C2K === 'object' && C2K.mb2_game) || 1);
      if (le) { le.classList.add('c2lie'); le.dataset.npc = 'j6_jin'; camHost().appendChild(le); if (W.ints) W.ints.push({ el: le }); evj('lie'); } } catch (e) { evj('err:lie:' + (e && e.message)); } }
  function lieOff() { try { [].forEach.call(document.querySelectorAll('[data-npc="j6_jin"].c2lie'), function (el) { el.remove(); }); } catch (e) {} }
  JB.lieJin = lieJin;
  function fixFate() { var e = E(); if (e.jinFate !== 'help') return; e.jinFate = 'floor'; sv(); var G = P6.G_CAST || {}; if (G.jb) { killN(G.jb); G.jb = null; } evj('fate:floor'); }
  JB.fixFate = fixFate;
  /* ---- the medallion on the prize safe: Gouki's disc (NS.paintMedal), amber ---- */
  var JIN_RGB = [255, 176, 64]; JB.RGB = JIN_RGB;
  function medalDress() { if (room() !== 'gcback' || !nailsRun() || E().seal_game) { medalOff(); return; } if (MED && MED.isConnected) return; css(); var h0 = camHost(); if (!h0) return;
    var cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; cv.className = 'jbmed'; cv.style.left = '470px'; cv.style.top = '120px'; var NSx = root.FFF_NS; if (NSx && NSx.paintMedal) NSx.paintMedal(cv.getContext('2d'), 64, 64, 4, JIN_RGB.join(','), 7); h0.appendChild(cv); MED = cv; evj('medal:dress'); }
  function medalOff() { if (MED) { try { MED.remove(); } catch (e) {} MED = null; } }
  JB.medal = function () { return !!(MED && MED.isConnected); };
  function takeMedal() { var e = E(); W.dlg = true; try { AU.play('place', { gain: 0.8 }); } catch (eA) {}
    e.seal_game = 1; var n = (typeof c2Seals === 'function') ? c2Seals() : 0, f = (typeof C2S_FAC === 'object' && C2S_FAC.game) || 'neo', own = e.run_fac && f === e.run_fac;
    if (!own && f) e['down_' + f] = 1; if (!own && e.run_fac && !e.c2sUp) { e.c2sUp = 1; try { if (root.FFF_OPN) root.FFF_OPN.grant(C2S_SET[e.run_fac][1]); } catch (eG) {} }
    lieOff(); sv(); ev('world:c2:seal:game:' + n); evj('medal:taken'); try { if (typeof c2sLocksSync === 'function') c2sLocksSync(); } catch (eS) {} medalOff(); try { P6.resetPaint('gcback'); P6.paintRoom(); } catch (eP) {}
    W.dlg = false;
    talk([['', '<p class="dim">Ryo pries the medallion off the prize safe. Small, black, warm in his hand like a coal. A soft amber glow at its edge.</p>'],
      ['', '<p class="dim">Behind them the carpet is empty where Jin lay. A thread of smoke, and the staff door swinging.</p>'], ['aoi', 'He walked.'], ['ryo', 'Let him. Nails gets the medallion. Jin gets nothing.']], function () { bond(function () { try { P6.finishQuest(); } catch (eF) { evj('err:finish:' + (eF && eF.message)); } evj('done'); }); }); }
  JB.takeMedal = takeMedal;
  P6.takeSeal = P6.doTakeSeal = P6.askJinThenSeal = function () { if (E().seal_game) { try { P6.finishQuest(); } catch (e) {} return; } if (W.dgFight || W.busy || W.cut) return; takeMedal(); };

  /* ---- the bond moment c2_jin_after, behind the medallion: what we do to his house before we walk out. Nobody helps Jin; no buffs. ---- */
  var JQ = { q: '<b>Aoi asks</b><p>The medallion\u2019s in your pocket. Out there his floor is still running, every machine still eating coins. What do we do before we walk out?</p>',
    o: { fierce: ['Smash his gold cabinet. His name comes off the glass', 'Fierce'], strategic: ['Empty his safe. The IOUs and the shop deeds go back', 'Strategic'], balanced: ['Kill the power. Send every player home', 'Compassionate'] } };
  var JT = { _mx: 1, _noReact: 1,
    fierce: { fierce: [['{LEAD}', '{shout}Stand back.{/shout}', { hype: 1 }], ['', '<p class="dim">The gold cabinet\u2019s glass goes white, then falls out of the frame in one sheet. 999,990 dies mid-flicker.</p>'], ['{PARTNER}', 'Every name he crossed out under there is loose on the carpet.'], ['{LEAD}', 'Good. Let them find their own way home.']],
      strategic: [['{LEAD}', 'The safe first. Then I break the cabinet.'], ['{PARTNER}', 'Deeds. Ponta\u2019s. Tetsuo\u2019s. The karaoke place.'], ['{LEAD}', 'They go back tonight, under the doors.'], ['{PARTNER}', 'And the driving licences go in the post. No note.']],
      balanced: [['{LEAD}', 'Breaker. Now.'], ['', '<p class="dim">The floor goes dark. Every cabinet dies at once. For a second nobody moves. Then the stools start to scrape.</p>'], ['{PARTNER}', 'They\u2019re getting up.'], ['{LEAD}', 'Nobody stops them this time.']] },
    strategic: { fierce: [['{LEAD}', 'Break it. He built this whole floor around that number.'], ['{PARTNER}', '{brisk}One hit. Then we move.{/brisk}'], ['', '<p class="dim">One hit. The glass spiders and the board goes black.</p>'], ['{PARTNER}', 'Now he\u2019s got nothing to play for.']],
      strategic: [['{LEAD}', '{brisk}The book, the deeds, the IOUs. All of it.{/brisk}'], ['{PARTNER}', 'Thursday collections, names, addresses. Every shop he squeezed.'], ['{LEAD}', 'We burn the IOUs. The deeds go home.'], ['{PARTNER}', 'He can\u2019t collect what doesn\u2019t exist.']],
      balanced: [['{LEAD}', 'Pull the main breaker. Get them out before Nails\u2019 Punks walk in.'], ['{PARTNER}', 'Back way. Through the card room.'], ['', '<p class="dim">The floor goes dark. Somewhere a medal tray spills and nobody turns to pick it up.</p>'], ['{PARTNER}', 'They\u2019re leaving. On their own feet.']] },
    balanced: { fierce: [['{LEAD}', 'That cabinet\u2019s the last thing he\u2019d want broken. So it breaks.'], ['', '<p class="dim">The gold glass shatters. The crossed-out names drift to the carpet.</p>'], ['{PARTNER}', 'Somebody will see their name tomorrow and not know why it\u2019s loose.'], ['{LEAD}', 'They\u2019ll know they got it back.']],
      strategic: [['{LEAD}', 'Open the safe. Everything he took that has a name on it goes back.'], ['{PARTNER}', 'Deeds, licences, the flat on Chuo-d\u014dri.'], ['{LEAD}', 'Under their doors before morning.'], ['{PARTNER}', 'He\u2019ll wake up owning nothing but a hoodie.']],
      balanced: [['{LEAD}', '{slow}Lights out.{/slow}'], ['', '<p class="dim">The breaker drops. The floor goes black and quiet. The old man at the medal pusher looks at his empty hands like they\u2019re someone else\u2019s.</p>'], ['{PARTNER}', 'I\u2019ll walk him to the door.'], ['{LEAD}', 'I\u2019ll get the rest.']] } };
  var JBN = { fierce: [['aoi', 'He\u2019s gone. His floor isn\u2019t.'], ['ryo', '{fast}Then we break what he loved most.{/fast}', { hype: 1 }], ['aoi', 'Not the people. The machine.'], ['ryo', 'The machine.']],
    strategic: [['aoi', '{brisk}He kept everything in that safe. Deeds, IOUs, licences.{/brisk}'], ['ryo', 'His whole hold on the strip, on paper.'], ['aoi', 'Paper burns. Deeds go home.'], ['ryo', 'Then we open it.']],
    balanced: [['ryo', 'Listen. The floor\u2019s still ringing.'], ['aoi', 'They don\u2019t know he\u2019s gone. They\u2019ll keep feeding it.'], ['ryo', 'Not if nothing\u2019s running.'], ['aoi', 'Then pull it.']] };
  (function () { try { if (typeof BOND_Q === 'object') BOND_Q.c2_jin_after = JQ; if (typeof BOND_TXT === 'object') BOND_TXT.c2_jin_after = JT; if (typeof BANTER === 'object') BANTER.c2_jin_after = JBN; if (typeof BCALL_NAME === 'object') BCALL_NAME.c2_jin_after = 'Jin\u2019s house, after the medallion';
      var VO = P6.VO; if (VO) { var r3 = function (L) { return { fierce: L, strategic: L, balanced: L }; };
        VO.jinWipe = r3([['', '<p class="dim">The gold cabinet\u2019s glass comes down. JIN goes out on the board.</p>'], ['aoi', 'Nothing left on this floor with his name on it.']]);
        VO.jinDeal = r3([['', '<p class="dim">The safe gives up its paper: IOUs, deeds, Thursday lists.</p>'], ['aoi', 'The deeds go home tonight. The rest burns.']]);
        VO.jinHelp = r3([['', '<p class="dim">The breaker drops. Every cabinet on the floor dies at once. The players start to stand.</p>'], ['ryo', 'Nobody stops them this time.']]); } evj('bond:set'); } catch (e) { evj('err:bondset:' + (e && e.message)); } })();
  /* any route: the old "help him up" fate is gone. A balanced pick pulls the floor's plug; Jin never stays standing in his prize room afterwards */
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uevJ = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uevJ.apply(this, arguments);
      try { if (k === 'world:s2p6:bond:help') fixFate(); } catch (e) {} return r; }; }
  function bond(done) { if (typeof bondAsk !== 'function') { done(); return; }
    bondAsk('c2_jin_after', function (rows) { var ans = 'balanced'; try { ans = ((STORY.bond(SAVE) || {}).picks || {}).c2_jin_after || 'balanced'; } catch (x) {}
      var e = E(); e.jinFate = ans === 'fierce' ? 'wipe' : ans === 'strategic' ? 'deed' : 'floor'; if (ans === 'strategic') e.jinBook = 1; sv(); evj('bond:' + ans + ':' + e.jinFate);
      talk(rows && rows.length ? rows : [['aoi', 'Done. Walk.']], done); }); }
  JB.bond = bond;

  /* ================= 11. Nails debrief 3: the medallion into slot 3 of the black box; next = the last slot ================= */
  var D3 = [['', '<p class="dim">Nails holds out his hand. Ryo puts Jin\u2019s medallion in it. The amber glow sits on his palm, warm as a coal.</p>'],
    ['mb2_arcade', 'The kid with the high score. Clean work.'],
    ['', '<p class="dim">He carries it through the curtain. The palm-sized black box. A third key. The amber settles in beside the purple and the teal.</p>'],
    ['mb2_arcade', 'Three in the box. {slow}Every corner pays.{/slow}'],
    ['', '<p class="dim">His hand goes to his jacket, over his chest, without him thinking about it. The fourth slot stays empty.</p>'],
    ['ryo', 'You said you\u2019d make it worth it.'],
    ['', '<p class="dim">An envelope slides across the toll counter. He looks at the door while he does it. Then at the door again.</p>'],
    ['mb2_arcade', 'That\u2019s the job. Done. Spend it somewhere loud.'], ['ryo', 'That\u2019s it?'], ['mb2_arcade', 'You want tricks, ask Genji.']];
  var D3R = { fierce: [['ryo', 'Club Kitsune\u2019s still Tetsu\u2019s. That\u2019s the last of Jin\u2019s strip.'], ['mb2_arcade', 'Tetsu\u2019s club. The coats like Tetsu. I\u2019m not spending Punks on the coats\u2019 pet. Not my problem.']],
    strategic: [['ryo', 'The fourth slot. Whose is it?'], ['mb2_arcade', 'Nobody\u2019s. It stays empty.'], ['', '<p class="dim">His hand is on his chest again.</p>']],
    balanced: [['ryo', 'The people on Jin\u2019s floor are still reaching for coins.'], ['mb2_arcade', 'They\u2019ll reach for mine now. Same coins.']] };
  var D3E = [['mb2_arcade', 'Now get out of my booth. I\u2019ve got counting to do.']];
  var A3 = [['ryo', '{quiet}He touched his chest again.{/quiet}'], ['aoi', 'Purple, teal, amber. And one empty slot he won\u2019t name.'], ['ryo', 'It isn\u2019t empty. He\u2019s wearing it.'], ['aoi', 'Then that\u2019s the last one. Smile. Walk.']];
  JB.D3 = D3; JB.A3 = A3;
  function d3Wire() { var TK = root.FFF_TKQ; if (!TK || !TK.NB) return false; var NB = TK.NB, NS = root.FFF_NS; try { NB.d3 = D3.slice(); NB.d3R = D3R; NB.d3E = D3E.slice(); NB.a3 = A3.slice();
      if (NS && NS.NEXT && !NS.NEXT.arcade) NS.NEXT.arcade = { boss: 'Nails', place: 'his booth', crew: 'Punks', banner: 'The last slot.', E: D3E.slice() };
      var e0 = E(); if (NS && e0.nsShrine && e0.nsShrine.game) NS.NEXT_TARGET = 'arcade'; JB.d3Wired = 1; evj('debrief3:wired' + (NS ? ':ns' : '')); return true; } catch (e) { evj('err:d3:' + (e && e.message)); return false; } }
  JB.d3Wire = d3Wire; d3Wire(); later(0, d3Wire);
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uev3 = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uev3.apply(this, arguments);
      try { if (k === 'world:tk:briefed:d3' && nailsRun()) { var e = E(); e.nsShrine = e.nsShrine || {}; e.nsShrine.game = 1; sv(); var NS = root.FFF_NS;
          if (NS) { NS.NEXT_TARGET = 'arcade'; if (typeof NS.shrineSync === 'function') NS.shrineSync(); } evj('shrine:placed:game:' + (NS ? NS.NEXT_TARGET : 'nons')); } } catch (e2) { evj('err:d3done:' + (e2 && e2.message)); }
      return r; }; }
  /* the journal toast on the Nails run says medallion */
  if (typeof toast === 'function') { var to0 = toast; toast = function (t) { try { if (typeof t === 'string' && /Jin/.test(t)) t = t.replace(/\bseal\b/g, 'medallion'); } catch (e) {} return to0.call(this, t); }; }

  /* ================= 12. every other route (the landmark Game Center): the same Jin. No wisp-and-regret, no "just this once", amber medallion ================= */
  (function () { try {
    if (typeof C2SC === 'object') { C2SC.lm_game = [['mb2_game', 'New challengers. I\u2019ve got the top score on every cabinet here.', { mood: 'calm' }], ['aoi', 'That kid at the claw machine is crying.', { mood: 'neutral' }], ['mb2_game', 'He lost. Losers pay. House rules.', { mood: 'calm' }], ['ryo', 'Let him go home.', { mood: 'neutral' }], ['mb2_game', 'Nobody\u2019s holding him. Insert coin.', { mood: 'calm' }]];
      C2SC.again = C2SC.again || {}; C2SC.again.game = 'Continue? Everybody does. That\u2019s the machine.'; }
    if (typeof BOND_TXT === 'object') BOND_TXT.c2lm_game = { fierce: [['ryo', '{shout}Go home, kid.{/shout} Now.', { hype: 1, mood: 'rage' }], ['mb2_game', 'He can go any time he likes. He just can\u2019t stop.', { mood: 'calm' }]],
      strategic: [['aoi', '{brisk}His left hand twitches before every combo.{/brisk}', { mood: 'neutral' }], ['mb2_game', 'Reading me? Read this: I wrote your odds.', { mood: 'calm' }]],
      balanced: [['ryo', 'One game. I win, you let them all go.', { mood: 'neutral' }], ['mb2_game', '{shout}Ha!{/shout} Nobody leaves my floor. Real fight, though.', { mood: 'calm' }]] };
  } catch (e) { evj('err:oldjin:' + (e && e.message)); } })();
  function patchDsp() { try { var D = root.FFF_DSP, Bg = D && D.B && D.B.game; if (!Bg || Bg._jb) return false; Bg._jb = 1;
    { Bg.w = ['', '<p class="dim">A thin amber wisp tears out of Jin and breaks against the neon. He drops to the carpet.</p>'];
      Bg.reg = [['mb2_game', 'Doesn\u2019t matter\u2026 my floor keeps paying with or without me.']];
      Bg.mem = [['mb2_game', 'He offered me a win streak that never ends. I asked for something better.'], ['mb2_game', '{slow}Everybody else\u2019s losing streak.{/slow}']]; evj('dsp:game'); } return true; } catch (e) { evj('err:dsp:' + (e && e.message)); return false; } }
  if (!patchDsp()) later(0, patchDsp);
  function landMedal() { var se = W.c2n && W.c2n.seal; if (!se || !se.classList || se.classList.contains('jbamb') || room() !== 'game') return; MEDL = 1; css(); se.classList.add('jbamb'); se.classList.add('gbmed');
    var cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; cv.className = 'jbmedc'; var NSx = root.FFF_NS; if (NSx && NSx.paintMedal) NSx.paintMedal(cv.getContext('2d'), 64, 64, 4, JIN_RGB.join(','), 7); se.appendChild(cv); evj('medal:land'); }
  JB.landMedal = landMedal;
