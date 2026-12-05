# chunk W1: H + H2 + #11 (Sota out of the On-Call Room; kbGive at the piano). Locked text: LOCKED_DECISIONS.md #11, H-1, H-4, H2-1..H2-5.
T = 'W1'
# ---- #11 kbGive: locked piano ask (lines move into sotaScared via FFF_HH.kbGive) ----
rep("""    var L = [['s_boy', 'My Kitsune BOY. The teachers took it.', KB_N],
      ['s_boy', 'It’s in the confiscation box. Staff Room, on Staff Walk.', KB_N],
      ['s_boy', 'Please. Can you two go get it for me?', KB_N],
      ['ryo', 'No. People are still getting hurt. We don’t have time to fetch a game.', KB_N],""",
"""    var L = [['s_boy', 'That’s the start-up tune. Kitsune BOY. The teachers took mine. It’s in the confiscation box in the Staff Room building.', KB_N],
      ['s_boy', 'Could you get it back? Please?', KB_N],
      ['ryo', 'People are getting dragged into that gym. I’m not making a toy run.', KB_N],""", tag=T + ':11')
rep("""      ['s_boy', 'Wait. It’s not just the game. That building’s full of those possessed guys, and…', KB_N],
      ['s_boy', 'Somebody might be trapped in there. I thought I heard calling through the wall.', KB_N],
      ['s_boy', 'I was too scared to go in.', KB_N],
      ['ryo', 'Might.', KB_N]];""",
"""      ['s_boy', 'Wait. It’s not just the game. I heard someone calling through the wall in there.', KB_N],
      ['s_boy', 'I was too scared to go in.', KB_N],
      ['ryo', 'Heard? Or think you heard?', KB_N]];""", tag=T + ':11')
# exports for the piano scene (outside the HH closure)
rep("""  function hhQuestStart() { var h = hhS(); h.tip = 1; h.key = 1; save(); hhEv('tip'); hhEv('key'); AU.play('pickup', { gain: 0.8 });""",
"""  function hhQuestPop() { var h = hhS(); h.tip = 1; h.key = 1; save(); hhEv('tip'); hhEv('key'); AU.play('pickup', { gain: 0.8 }); /* ch1-script #11: the quest pops inside the piano scene */
    try { if (typeof qBanner === 'function') qBanner('NEW QUEST', 'A Game in the Staff Room', 'Go to the Staff Room building on Staff Walk'); } catch (eB) {}
    toast('Got: \\ud83d\\udd11 Staff Room Key'); tagsRebuild(); }
  function hhQuestStart() { var h = hhS(); h.tip = 1; h.key = 1; save(); hhEv('tip'); hhEv('key'); AU.play('pickup', { gain: 0.8 });""", tag=T + ':11')
rep("""root.FFF_HH = { yen:""", """root.FFF_HH = { kbGive: kbGive, kbPop: hhQuestPop, yen:""", tag=T + ':11')
# piano scene: standing s_boy sprite, the ask + quest, then he walks out toward the nurse
rep(r"""kid = IMG.boy_sit ? intSprite('dl_boy_sit', SPH, 'rstu') : stuSprite0('s_boy', 3); if (kid) { kid.el.classList.add('sotakid'); kid.el.dataset.npc = 's_boy'; kid.x = 372; kid.y = 318; place(kid, 0); if (IMG.boy_sit) celLoop(kid, 'boy_sit', 3, { ms: 520 }); }""",
    r"""kid = stuSprite0('s_boy', 1); if (kid) { kid.el.classList.add('sotakid'); kid.el.dataset.npc = 's_boy'; kid.x = 372; kid.y = 318; kid.dir = 2; place(kid, 0); if (typeof waddle === 'function') waddle(kid, 0, 0); } /* ch1-script #11: the real standing s_boy sprite */""", tag=T + ':11')
rep(r"""    sotaN(SOTA_X.scared2), [['@fn', function (nx) { intFade(function () {""",
    r"""    sotaN(SOTA_X.scared2), sotaN(root.FFF_HH && root.FFF_HH.kbGive ? root.FFF_HH.kbGive() : []), [['@fn', function (nx) { try { if (root.FFF_HH && root.FFF_HH.kbPop) root.FFF_HH.kbPop(); } catch (eQ) {} ev('world:sota:scared:quest'); setTimeout(nx, 700); }]],
    sotaN(SOTA_X.scared3), [['@fn', function (nx) { var dn = 0, go = function () { if (dn++) return; nx(); }; ev('world:sota:scared:walkout'); if (kid && kid.el && typeof actTo === 'function') { kid.dir = 0; actTo(kid, I.in[0], I.in[1], 120, function () { if (kid.el) kid.el.style.visibility = 'hidden'; go(); }); setTimeout(go, 3200); } else go(); }],
      ['@fn', function (nx) { intFade(function () {""", tag=T + ':11')
rep(r"""    ['aoi', 'The On-Call Room is by the nurse. Wait there, Arai-kun.'], ['s_boy', 'Okay. \u2026Thanks for sitting with me.']],""",
    r"""  ],
  scared3: [['aoi', 'Wait by the nurse, Arai-kun.'], ['s_boy', 'Okay. \u2026Thanks for sitting with me.'], ['', '<p class="dim">He walks out toward the nurse\u2019s hallway.</p>']],""", tag=T + ':11')
# never placed in the On-Call Room: hidden until the piano scene, then his Nurse's Hallway spot (a0 before the turn-in)
rep(r"""function sotaSpotKey(h) { h = h || sotaHH(); if (sotaGone() || !h || !h.taught) return null;""",
    r"""function sotaSpotKey(h) { h = h || sotaHH(); if (sotaGone() || !h) return null; if (!h.taught) return (sotaS().s2 || h.tip) ? 'a0' : null; /* ch1-script #11 */""", tag=T + ':11')
rep(r"""  else { C.id = C._d.id; C.room = C._d.room; C.at = C._d.at.slice(); C.where = C._d.where; C.pace = C._d.pace; C.spot = null; } }""",
    r"""  else { C.id = 'none'; C.room = 'none'; C.at = C._d.at.slice(); C.where = 'Nurse\u2019s Hallway'; C.pace = 0; C.spot = null; } } /* ch1-script #11: never in the On-Call Room */""", tag=T + ':11')
rep(r"""/* 4. where Sota stands: his On-Call Room until he teaches you the game, then the School Hallway (the walk to the nurse) */""",
    r"""/* 4. where Sota stands (ch1-script #11): nowhere until the piano scene, then the Nurse's Hallway spots (a0 until the turn-in) */""", tag=T + ':11')
rep(r"""sota: { n: 'Arai Sota', npc: 's_boy', mb: 'mb_lib', room: 'oncall', id: 'hstaff', where: 'Nurse\u2019s Hallway \u00b7 On-Call Room', f: 'aoi', st: 1, art: 'dl_boy_sit',""",
    r"""sota: { n: 'Arai Sota', npc: 's_boy', mb: 'mb_lib', room: 'oncall', id: 'hstaff', where: 'Nurse\u2019s Hallway', f: 'aoi', st: 1, art: 's_boy_map',""", tag=T + ':H-3')
# H-2 / spot a0 (before the turn-in: no rematch yet) and H2-3 b, c (+ I-5 'He said thirteen')
rep(r"""  a: { at: [1650, 296], first: [['s_boy', 'Too quiet in the On-Call Room. Out here I can hear people.'], ['ryo', 'Stay where the nurse can see you.'], ['s_boy', 'Deal. Rematch?']],""",
    r"""  a0: { at: [1650, 296], first: [['s_boy', 'Too quiet on my own. Out here I can hear people.'], ['ryo', 'Stay where the nurse can see you.'], ['s_boy', 'Deal.']], again: [] },
  a: { at: [1650, 296], first: [['s_boy', 'Too quiet on my own. Out here I can hear people.'], ['ryo', 'Stay where the nurse can see you.'], ['s_boy', 'Deal. Rematch?']],""", tag=T + ':H-2')
rep(r"""first: [['s_boy', 'The Music Room finally stopped humming. That was you two, right?'], ['ryo', 'Mai\u2019s down. The wing is clear.'], ['s_boy', 'Good. I\u2019m still sitting out here. Closer to the nurse.']],""",
    r"""first: [['s_boy', 'The drum stopped. I could hear it through the floor all night.'], ['ryo', 'Mai\u2019s down.'], ['s_boy', '{quiet}I kept tapping the four notes so I wouldn\u2019t walk. I think it worked.{/quiet}']],""", tag=T + ':H2-3')
rep(r"""first: [['s_boy', 'Kurata used to slip me extra bread. Is he okay?'], ['ryo', 'He\u2019s down. He\u2019ll eat again.'], ['s_boy', 'Good. Somebody has to feed this school.']],""",
    r"""first: [['s_boy', 'I heard the PA. He said thirteen. Is that bad?'], ['s_boy', 'Kurata gave me extra bread once. I thought he was nice.'], ['aoi', 'He was feeding them to Gouki.'], ['s_boy', '{quiet}\u2026I ate it.{/quiet}'], ['ryo', 'You didn\u2019t know. He did.']],""", tag=T + ':H2-3')
# H2-4: the Ramune moves to just before the gym doors (after spot d), with the first-name beat
rep(r"""    ['s_boy', 'No. Drink it mid-fight. It brings your spirit back.'], ['ryo', '\u2026Thanks, Arai.']] };""",
    r"""    ['s_boy', 'No. Drink it when it gets bad in there.'], ['ryo', '\u2026Thanks, Arai.'], ['s_boy', '{quiet}Sota. My brother\u2019s Arai.{/quiet}'], ['ryo', 'Thanks, Sota.'], ['', '<p class="dim">He grins.</p>'], ['s_boy', 'Don\u2019t lose.']] };""", tag=T + ':H2-4')
rep(r"""  if (!o.s3 && beaten('mb_art') && h.taught) { o.s3 = 1;""", r"""  if (!o.s3 && beaten('mb_field') && h.taught && o.spot && o.spot.d) { o.s3 = 1; /* ch1-script H2-4: just before the gym doors */""", tag=T + ':H2-4')
rep(r"""  var first = !o.spot[k]; o.spot[k] = 1; save(); ev('world:sota:spot:' + k + ':' + (first ? 1 : 0));
  W.dlg = true; scene(null, sotaN(first ? P.first : P.again), function () { W.dlg = false; next(); }); return true; }""",
    r"""  var first = !o.spot[k]; o.spot[k] = 1; save(); ev('world:sota:spot:' + k + ':' + (first ? 1 : 0));
  var SL = first ? P.first : P.again; if (!SL.length) return false;
  if (k === 'd' && first && !o.s3 && h.taught) { W.dlg = true; scene(null, sotaN(SL), function () { W.dlg = false; sotaTalk(next); }); return true; } /* H2-4: spot d, then the Ramune */
  W.dlg = true; scene(null, sotaN(SL), function () { W.dlg = false; next(); }); return true; }""", tag=T + ':H2-4')
# H-6
rep(r"""  if (h.own) return [['ryo', 'Yours. It\u2019s been in my bag.'], ['s_boy', 'You kept it safe. Thanks. Really.']];
  return [['s_boy', 'Got my handheld back, by the way. Don\u2019t ask how.'], ['aoi', '\u2026Arai-kun.']]; }""",
    r"""  if (h.own) return [['ryo', 'Yours. It\u2019s been in my bag.'], ['s_boy', 'You kept it safe. Thanks. Really.'], ['ryo', '{quiet}Your brother\u2019s. Keep it close.{/quiet}']];
  return [['s_boy', 'I got my handheld back. I went in myself, in the end.'], ['aoi', '{quiet}Alone? Arai-kun.{/quiet}']]; }""", tag=T + ':H-6')
# H2-5 + locked library pocket line
rep(r"""LIB_SC.unp_s_boy.concat([['', '<p class="dim">His hand goes to his blazer pocket. It\u2019s empty.</p>'], ['s_boy', 'They took it. And it\u2019s not even mine.', { mood: 'neutral' }], ['', '<p class="dim">Nobody asks. Aoi lets it go.</p>']]);""",
    r"""LIB_SC.unp_s_boy.concat([['', '<p class="dim">His hand goes to his blazer pocket. It\u2019s empty.</p>'], ['s_boy', 'It\u2019s gone.', { mood: 'neutral' }], ['s_boy', '{quiet}\u2026And it\u2019s not even mine.{/quiet}', { mood: 'neutral' }], ['', '<p class="dim">Ryo watches the boy\u2019s hand stay on the empty pocket.</p>'], ['ryo', '{quiet}Whose is it?{/quiet}', { mood: 'neutral' }], ['s_boy', '\u2026Doesn\u2019t matter.', { mood: 'neutral' }]]);""", tag=T + ':H2-5')
# H-1 SOTA_L (old On-Call menu)
rep("""    open: [['s_boy', 'Hey. It\\u2019s you two. The nurse says I can wait in here.', { mood: 'neutral' }],
      ['s_boy', 'You play Sh\\u014dnen Showdown? I do. Constantly. It keeps my hands busy.', { mood: 'happy' }]],""",
    """    open: [['s_boy', 'You came back. The nurse said stay where she can see me.', { mood: 'neutral' }],
      ['s_boy', 'Gossip, or a match?', { mood: 'happy' }]],""", tag=T + ':H-1')
rep("""      [['s_boy', 'The janitor leaves his key ring on the cart by the nurse\\u2019s door.', { mood: 'neutral' }], ['s_boy', 'Every day. Same hook. Just saying.', { mood: 'neutral' }]]],""",
    """      [['s_boy', 'The nurse keeps counting the cots. I count with her. It helps.', { mood: 'neutral' }]]],""", tag=T + ':H-1')
rep("""    game: [['s_boy', 'I\\u2019m hiding in here. Teachers grabbed my console last week. Confiscated. In a box. That one\\u2019s locked in the duty desk, and the key went home with the teacher on call.', { mood: 'neutral' }],
      ['s_boy', 'There\\u2019s another one in the Staff Room building, on Staff Walk. The teachers keep a whole confiscation box in the Staff Room. Don\\u2019t just waltz in. That place is crawling with possessed guys. Be careful, okay?', { mood: 'neutral' }],
      ['s_boy', 'Here. I swiped this off the janitor\\u2019s key ring. Staff Room. Bring it back before he notices.', { mood: 'happy' }],
      ['ryo', 'You stole a key for a video game.', { mood: 'neutral' }], ['s_boy', 'Borrowed. For a fighting game. Big difference.', { mood: 'happy' }]],
    remind: [['s_boy', 'Staff Room building, on Staff Walk. You\\u2019ve got the key. Staff Room, the box that says \\u6ca1\\u53ce. If it\\u2019s not there, they moved it somewhere.', { mood: 'neutral' }]],""",
    """    game: [['s_boy', 'The teachers took my Kitsune BOY. It\\u2019s in the confiscation box in the Staff Room building.', { mood: 'neutral' }]],
    remind: [['s_boy', 'Staff Room building, on Staff Walk. You\\u2019ve got the key.', { mood: 'neutral' }]],""", tag=T + ':H-1')
rep("""    back: [['s_boy', 'No way. You actually got one. A Kitsune BOY. With the cartridge in!', { mood: 'happy' }],
      ['s_boy', 'Okay. Lesson one. Shake it awake, B A on the title. Pick a fighter. Left side moves, A hits, B guards.', { mood: 'neutral' }],
      ['s_boy', 'Guard eats the hit. Then you punish. Fill the meter, and your SUPER goes off. That\\u2019s it. That\\u2019s the whole game. Everything else is reading people.', { mood: 'neutral' }],
      ['s_boy', 'Everyone who plays has a gold ring on their chat bubble now. Find them. But first\\u2014me. Quick match. Loser buys my soda.', { mood: 'happy' }]] };""",
    """    back: [['s_boy', 'Rematch? Loser buys the soda.', { mood: 'happy' }]] };""", tag=T + ':H-1')
rep("""      [h.tip ? 'About the Staff Room' : 'Tell me about the game', function () {""", """      ['About the Staff Room', function () {""", tag=T + ':H-1')
rep("""(h.tip ? 'Gossip, or how to get in?' : 'Want the latest gossip, or should I tell you about the game?')""", """'Gossip, or how to get in?'""", tag=T + ':H-1')
# H-3 journal / steps / map label, H-4 story (locked)
rep("""['Talk to Arai Sota in the On-Call Room (Nurse\\u2019s Hallway)' + (h.key ? ' \\u00b7 got the Staff Room Key' : ''), !!h.tip]""",
    """['Arai Sota gave you the janitor\\u2019s key (Music Room)', !!h.tip]""", tag=T + ':H-3')
rep("""var loc = !st[0][1] || h.clr ? 'Nurse\\u2019s Hallway \\u00b7 On-Call Room' :""", """var loc = !st[0][1] || h.clr ? 'Nurse\\u2019s Hallway' :""", tag=T + ':H-3')
rep("""story: 'Sota\\u2019s handheld got confiscated. He swiped the janitor\\u2019s key and says someone may be trapped in the Staff Room building. Search every room, and bring his handheld back.' + (h.clr ? ' Nobody was trapped. He lied.' : '') + (h.own ? ' It gave off a faint warm pulse when Ryo picked it up.' : '')""",
    """story: 'Sota\\u2019s Kitsune BOY was confiscated and locked somewhere in the Staff Room building. He says he heard someone calling through the wall in there and was too scared to go in. He gave us the janitor\\u2019s key. Search every room.' + (h.clr ? ' Every room was empty. He lied.' : '') + (h.own ? ' Found in the Print Room. It pulsed warm in Ryo\\u2019s hand.' : '')""", tag=T + ':H-4')
rep("""Take it to Sota in the On-Call Room""", """Take it to Sota by the nurse""", n=2, tag=T + ':H-3')
rep("""Let\\u2019s take it to Sota in the On-Call Room""", """Let\\u2019s take it to Sota by the nurse""", tag=T + ':H-3')
rep("""Your energy just answered it""", """Your fire just answered it""", n=3, tag=T + ':H-5')
# H2-1 kbCine (locked)
rep("""['ryo', 'He lied.', 1], ['aoi', '…Yes. He did.'], ['ryo', 'Someone’s life, for a game. He answers for that.', 1], ['aoi', 'He will. Then we go back to Gouki.']],""",
    """['ryo', 'He lied.', 1], ['aoi', 'He was too scared to go in alone. So he made sure somebody would.']],""", tag=T + ':H2-1')
rep("""['ryo', 'So he lied.'], ['aoi', 'He had no reason to think anyone was in here. He wanted that door open.'], ['ryo', 'Then he can say it to my face.', 1]],""",
    """['ryo', 'He lied.', 1], ['aoi', 'He was too scared to go in alone. So he made sure somebody would.']],""", tag=T + ':H2-1')
rep("""['ryo', 'He lied to us.', 1], ['aoi', 'He did. And I believed him.'], ['ryo', 'That’s on him. Not you.'], ['aoi', 'I know. Let’s take it back.']] };""",
    """['ryo', 'He lied.', 1], ['aoi', 'He was too scared to go in alone. So he made sure somebody would.']] };""", tag=T + ':H2-1')
# H2-1 / H2-2 kbTurnIn (locked)
rep("""    L.push(['s_boy', kbP({ fierce: '…I know. I’m sorry.', strategic: '…You’re right. I knew. I’m sorry.', balanced: '…I know. I’m sorry. Both of you.' }), KB_N],""",
    """    L.push(['s_boy', 'There was nobody in there. I lied. I’m sorry.', KB_N], ['s_boy', 'I couldn’t go in by myself. I tried. Twice.', KB_N], ['ryo', 'Next time, just ask.', KB_N], ['s_boy', '…You’d have said no.', KB_N], ['ryo', 'Yeah. Ask anyway.', KB_N],""", tag=T + ':H2-1')
rep("""      ['s_boy', 'He’s in the hospital. Sundays I visit. The rest of the week, I’ve got this. I thought you’d keep saying no.', KB_N],""",
    """      ['s_boy', 'He’s in the hospital. Sundays I visit. The rest of the week, I’ve got this.', KB_N], ['s_boy', '{quiet}I didn’t want to tell him they took it.{/quiet}', KB_N],""", tag=T + ':H2-2')
rep("""['ryo', 'Here. Take it.', KB_N],""", """['ryo', '{quiet}Here. Sunday, you tell him you got it back.{/quiet}', KB_N],""", tag=T + ':H2-2')
rep("""['ryo', 'I don’t have time for this.', KB_N], ['s_boy', 'One match. Just one.', KB_N]""", """['ryo', 'Every minute here, somebody’s in that gym.', KB_N], ['s_boy', 'One match. Just one.', KB_N]""", tag=T + ':H-5')
# H-5 kbTeach
rep("""    return kbP({ fierce: [['aoi', 'Your fire answered that game, Kazan. It ran cleaner. It’s refining you.'], ['aoi', 'Play it when you get the chance.'], ['ryo', 'I don’t have time for games.'], ['aoi', 'It’s training. It steadies your fire. Use it.'], ['ryo', '…Between fights. Not when they’re waiting.']],
      strategic: [['aoi', 'Same rhythm as at the cabinet. Your fire and the game are resonating. It’s refining you.'], ['aoi', 'Play it whenever there’s a gap.'], ['ryo', 'I don’t have time for games.'], ['aoi', 'It’s training, not a game. It steadies your fire. Worth a few minutes.'], ['ryo', 'A few. When there’s a gap.']],
      balanced: [['aoi', 'Did you feel it? Your fire’s resonating with the game. I think it’s refining you.'], ['aoi', 'When you get the chance, play it. Please.'], ['ryo', 'I don’t have time for games.'], ['aoi', 'I know. But it’s part of your training. It could steady your fire.'], ['ryo', '…When there’s a gap.']] }); }""",
    """    return kbP({ fierce: [['aoi', 'Your fire answered that game, Kazan. It burned cleaner.'], ['aoi', 'Play it when you can.'], ['ryo', 'Gouki’s got kids in the bleachers.'], ['aoi', 'And you’ll hit him harder for it. Use it.'], ['ryo', '…Between fights.']],
      strategic: [['aoi', 'Same pulse as at the cabinet. The game steadies your fire.'], ['aoi', 'Play it in the gaps.'], ['ryo', 'Five minutes. Not one more.'], ['aoi', 'Five minutes that keep you steady.'], ['ryo', 'When there’s a gap.']],
      balanced: [['aoi', 'Did you feel it? The game steadied your fire.'], ['aoi', 'When you can, play it. Please.'], ['ryo', '{quiet}It’s his brother’s game, Hayase.{/quiet}'], ['aoi', 'I know. That’s why it matters.'], ['ryo', '…When there’s a gap.']] }); }""", tag=T + ':H-5')
