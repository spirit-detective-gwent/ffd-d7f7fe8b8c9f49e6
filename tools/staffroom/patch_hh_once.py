import re
p='tools/hh/hh.js'; s=open(p,encoding='utf8').read()
def R(old,new,cnt=1):
    global s
    assert s.count(old)==cnt, (s.count(old), old[:120])
    s=s.replace(old,new)
# 1. rooms
R("""    sota: { n: 'Arai Sota', npc: 's_boy', dg: 'lib', mb: 'mb_lib', room: 'ante', id: 'dl_ante', where: 'Library \\u00b7 Silent Study', f: 'aoi', st: 1, seat: ['lshp_boy_sit', 2], art: 'dl_boy_sit', lib: 's_boy',""",
"""    /* v6568-staffroom (GGD-107): Sota sits on the On-Call Room sofa (nurse-side room); Rin / Haru / Kaito / Yuto each have their own room off the Nurse's Hallway */
    sota: { n: 'Arai Sota', npc: 's_boy', mb: 'mb_lib', room: 'oncall', id: 'hstaff', where: 'Nurse\\u2019s Hallway \\u00b7 On-Call Room', f: 'aoi', st: 1, seat: ['lshp_boy_sit', 2], art: 'dl_boy_sit', at: [255, 532],""")
R("""    rin: { n: 'Ueda Rin', npc: 's_pony', dg: 'lib', mb: 'mb_lib', room: 'ante', id: 'dl_ante', where: 'Library \\u00b7 Silent Study', f: 'masa', st: 1.25, seat: ['lshp_pony_sit', 2], art: 'dl_pony_sit', lib: 's_pony',""",
"""    rin: { n: 'Ueda Rin', npc: 's_pony', mb: 'mb_lib', room: 'c1a', id: 'c1a', where: 'Nurse\\u2019s Hallway \\u00b7 Class 1-A', f: 'masa', st: 1.25, seat: ['lshp_pony_sit', 2], art: 'dl_pony_sit', at: [520, 352],""")
R("""    kaito: { n: 'Fujii Kaito', npc: 'art_stu', dg: 'art', mb: 'mb_art', room: 'print', id: 'am_print', where: 'Art & Music \\u00b7 Print Studio', f: 'nails', st: 1.5, at: [200, 580], fa: Math.PI,""",
"""    kaito: { n: 'Fujii Kaito', npc: 'art_stu', mb: 'mb_art', room: 'cmus', id: 'cmus', where: 'Nurse\\u2019s Hallway \\u00b7 Music Room', f: 'nails', st: 1.5, at: [236, 410], fa: Math.PI / 2,""")
R("""    haru: { n: 'Taniguchi Haru', npc: 'cafe_stu', dg: 'lib', mb: 'mb_lib', room: 'ante', id: 'dl_ante', where: 'Library \\u00b7 Silent Study', f: 'goda', st: 1.75, at: [440, 690], fa: Math.PI / 2, /* v6568-hhplace (Erik t742u): with Sota and Rin in Silent Study, not the cafeteria Staff / break room */""",
"""    haru: { n: 'Taniguchi Haru', npc: 'cafe_stu', mb: 'mb_lib', room: 'c1b', id: 'c1b', where: 'Nurse\\u2019s Hallway \\u00b7 Class 1-B', f: 'goda', st: 1.75, at: [480, 470], fa: Math.PI / 2,""")
R("""    yuto: { n: 'Sakai Yuto', npc: 'yuto', dg: 'field', mb: 'mb_field', room: 'coach', id: 'sf_coach', where: 'Storehouse \\u00b7 Coach\\u2019s Office', f: 'ryo', st: 2, at: [760, 330], fa: Math.PI / 2,""",
"""    yuto: { n: 'Sakai Yuto', npc: 'yuto', mb: 'mb_field', room: 'train', id: 'train', where: 'Nurse\\u2019s Hallway \\u00b7 Training Room', f: 'ryo', st: 2, at: [130, 560], fa: 0,""")
# normal (non-game) chat lines; the game talk is C.q in the Play dialog
R("""  /* ======================= v6568-hhch2: town customers""",
"""  /* v6568-staffroom (Erik t914u / t919u): every Ch1 challenger talks normally first. Until Sota's quest is done (h.taught) that is ALL they do:
   * no gold ring, no Play. After it: the same chat line, then the Play dialog (C.q is the pre-match game talk). */
  var HH_CHAT = {
    rin: [['s_pony', 'Classroom\\u2019s quieter than the library now. Nobody reads aloud in here.'], ['s_pony', 'I keep sitting where I sat before. Habit, I guess.']],
    kaito: [['art_stu', 'Music room has better light than the Print Studio. Don\\u2019t tell the art teacher.'], ['art_stu', 'That piano key still hums. I\\u2019m trying to draw the sound.']],
    haru: [['cafe_stu', 'Vending machine by the nurse ate two of my coins. Bad day for coins.'], ['cafe_stu', 'Class 1-B. Nobody\\u2019s taking attendance, so I\\u2019m always on time.']],
    yuto: [['yuto', 'Bag work. If I keep my hands busy, I don\\u2019t hear the hum.'], ['yuto', 'The mat\\u2019s free if you want to train. I\\u2019m just warming up.']],
    glitch: [['glitch', '...'], ['glitch', 'You\\u2019re standing in my light.']],
    sota: [['s_boy', 'Thanks again. Seriously. My thumbs missed this.']] };
  function hhTaught() { var h = SAVE.hh; return !!(h && h.taught); }
  /* ======================= v6568-hhch2: town customers""")
# save migration (old saves, t919u)
R("""    if (h.lead) { h.rumor = 1; delete h.lead; }""",
"""    /* v6568-staffroom old saves: a Sota win = the quest is done; owning the handheld (old Staff Room pickup) or an old tip = quest started with the key */
    if (h.beat && h.beat.sota && !h.taught) { h.taught = 1; h.tip = 1; h.key = 1; h.ann = 1; }
    if ((h.own || h.tip) && !h.key) { h.tip = 1; h.key = 1; if (h.own) h.ann = 1; }
    if (h.lead) { h.rumor = 1; delete h.lead; }""")
# 2. spawn rules
R("""    if (!beaten(C.mb)) return false;
    if (id === 'sota' || id === 'haru') return true; /* Sota (tipster) and Haru stand in Silent Study once the Library is clear */
    return !!h.own; }""",
"""    if (!beaten(C.mb)) return false;
    return true; /* v6568-staffroom: they live in their rooms once their base is clear and just talk until Sota's quest is done */ }""")
R("""      open: function (h) { try { return !!(typeof beaten === 'function' && beaten('mb_lib') && !(h.beat && h.beat.sota)); } catch (e) { return false; } } }""",
"""      open: function (h) { try { return !!(typeof beaten === 'function' && beaten('mb_lib') && !h.taught && (!h.tip || h.own)); } catch (e) { return false; } } /* v6568-staffroom: gold ! before the quest, gold ? once the handheld comes back */ }""")
R("""    m.textContent = '!'; }); }""", """    m.textContent = hhS().own ? '?' : '!'; }); }""")
R("""  function hhMarked(id) { var h = hhS(); if (!h.own) return false;""", """  function hhMarked(id) { var h = hhS(); if (!h.own || !h.taught) return false; /* v6568-staffroom t919u: no gold rings until Sota teaches the game */""")
R("""  function hhSpawn() { var I = W.inside; hhClearOther(I); if (!I) return; var D = INT[I.id]; if (!D || !D.dg) return;""",
"""  var HH_ROOMS = { hstaff: 1, c1a: 1, c1b: 1, cmus: 1, train: 1 }; /* v6568-staffroom: non-dungeon rooms that hold challengers */
  function hhSpawn() { var I = W.inside; hhClearOther(I); if (!I) return; var D = INT[I.id]; if (!D || !(D.dg || HH_ROOMS[I.id])) return;""")
# 3. talk
old_talk_start = s.index("    if (id === 'sota' && !h.own) {")
old_talk_end = s.index("    if (C.ch === 2 && C.pre1 && !h.c2['p1:' + id])")
s = s[:old_talk_start] + """    if (id === 'sota' && !h.taught) { hhSota(q); return; }
    if (!C.ch && !h.taught) { hhChatOnly(id); return; } /* t919u: talk normally only until the quest is done */
""" + s[old_talk_end:]
R("""    if (id === 'glitch' && hhFive() < 5) {""", """    if (!C.ch && HH_CHAT[id] && !(id === 'glitch' && hhFive() < 5)) { var cl = hhPick('chat1:' + id, HH_CHAT[id]); W.dlg = true; scene(null, [[cl[0], cl[1], { mood: 'neutral' }]], function () { W.dlg = false; hhAsk(id); }); return; }
    if (id === 'glitch' && hhFive() < 5) {""")
R("""  function hhMoneyStrip(id) {""", """  function hhChatOnly(id) { var L = HH_CHAT[id] || [[HH_CH[id].npc, 'Hey.']], cl = hhPick('chat0:' + id, L); W.dlg = true; scene(null, [[cl[0], cl[1], { mood: 'neutral' }]], function () { W.dlg = false; }); hhEv('chat0:' + id); }
  /* ---------- v6568-staffroom (GGD-107): Arai Sota, the On-Call Room (FF8-style talk menu) ---------- */
  var SOTA_L = {
    open: [['s_boy', 'Psst. You hear the gym floors hum if you stand still? Everybody\\u2019s talking about it.', { mood: 'neutral' }],
      ['s_boy', 'Sorry. I get like that. You play Sh\\u014dnen Showdown? I do. Constantly.', { mood: 'happy' }]],
    again: [['s_boy', 'Back already? Gossip, or the game?', { mood: 'neutral' }]],
    gossip: [[['s_boy', 'Okay, so\\u2014the nurse circled her own name on the duty roster. Twice. Nobody else showed. And the teachers all took off after last bell. Tea\\u2019s still warm, though. Weird, right?', { mood: 'neutral' }]],
      [['s_boy', 'Mio counts the hums. Seven a minute. I timed it too. She\\u2019s right, which is worse.', { mood: 'neutral' }]],
      [['s_boy', 'The janitor leaves his key ring on the cart by the nurse\\u2019s door. Every day. Same hook. Just saying.', { mood: 'neutral' }]]],
    game: [['s_boy', 'I\\u2019m hiding in here. Teachers grabbed my console last week. Confiscated. In a box. That one\\u2019s locked in the duty desk, and the key went home with the teacher on call.', { mood: 'neutral' }],
      ['s_boy', 'There\\u2019s another one in the Staff Room building, on Staff Walk. The faculty office has a whole confiscation box. Don\\u2019t just waltz in. That place is crawling with possessed guys. Be careful, okay?', { mood: 'neutral' }],
      ['s_boy', 'Here. I swiped this off the janitor\\u2019s key ring. Staff Room. Bring it back before he notices.', { mood: 'happy' }],
      ['ryo', 'You stole a key for a video game.', { mood: 'neutral' }], ['s_boy', 'Borrowed. For a fighting game. Big difference.', { mood: 'happy' }]],
    remind: [['s_boy', 'Staff Room building, on Staff Walk. You\\u2019ve got the key. Faculty office, the box that says \\u6ca1\\u53ce.', { mood: 'neutral' }]],
    back: [['s_boy', 'No way. You actually got one. A Kitsune BOY. With the cartridge in!', { mood: 'happy' }],
      ['s_boy', 'Okay. Lesson one. Shake it awake, B A on the title. Pick a fighter. Left side moves, A hits, B guards.', { mood: 'neutral' }],
      ['s_boy', 'Guard eats the hit. Then you punish. Fill the meter, and your SUPER goes off. That\\u2019s it. That\\u2019s the whole game. Everything else is reading people.', { mood: 'neutral' }],
      ['s_boy', 'Everyone who plays has a gold ring on their chat bubble now. Find them. But first\\u2014me. Quick match. Loser buys my soda.', { mood: 'happy' }]] };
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
    toast('Got: \\ud83d\\udd11 Staff Room Key'); W.dlg = false; tagsRebuild(); }
  function hhMoneyStrip(id) {""")
# 4. pickup: no "Sota said play him" line
R("""      ['aoi', 'Sota said play him. I think he meant borrow it.', { mood: 'neutral' }], ['ryo', 'Borrow. Sure.', { mood: 'neutral' }],
      ['', '<p class="dim">New: Menu \\u203a More \\u203a Handheld. Gold-ringed Talk bubbles are challengers.</p>']], function () { W.dlg = false; tagsRebuild(); toast('Got the Kitsune BOY'); }); }""",
"""      ['ryo', 'Sota\\u2019s going to lose his mind.', { mood: 'neutral' }], ['aoi', 'Take it to him in the On-Call Room. Then we get out of here.', { mood: 'neutral' }]], function () { W.dlg = false; tagsRebuild(); toast('Got: Kitsune BOY handheld'); }); } /* v6568-staffroom: the faculty office box (sr.js); the menu + challengers open when Sota teaches you */""")
R("""  function hhPickup() { var h = hhS(); h.own = 1; h.tip = 1; save();""", """  function hhPickup() { var h = hhS(); h.own = 1; h.tip = 1; h.key = 1; h.ann = 1; save();""")
# 5. room renames + box
R("""  INT.hstaff = clsInt('hstaff', 'Staff Room', 'sdoor',""", """  INT.hstaff = clsInt('hstaff', 'On-Call Room', 'sdoor',""")
R("""cbox: 'A box marked \\u6ca1\\u53ce. Confiscated. Comics, a yo-yo, somebody\\u2019s phone charm.' };""",
"""cbox: 'A box marked \\u6ca1\\u53ce, locked. Sota\\u2019s handheld is in there. The key went home with the teacher on call.' }; /* v6568-staffroom */""")
R("""  function hhBoxProp() { if (!W.inside || W.inside.id !== 'hstaff' || hhOwn()) return;""", """  function hhBoxProp() { return; /* v6568-staffroom: the prize lies on the annex faculty office box (sr.js srPop) */ if (!W.inside || W.inside.id !== 'hstaff' || hhOwn()) return;""")
R("""    if (I && I.id === 'hstaff' && a === 'cbox' && !hhOwn()) { hhPickup(); return; }\n""", "")
R("""phHome = function () { var hs = hhHome0.apply(this, arguments); if (!hhOwn()) return hs;""", """phHome = function () { var hs = hhHome0.apply(this, arguments); if (!hhOwn() || !hhTaught()) return hs; /* v6568-staffroom: after Sota teaches you */""")
# tags in non-dg rooms
R("""  var hhSig0 = tagSig;""", """  var hhTD0 = tagDefs; tagDefs = function () { var o = hhTD0.apply(this, arguments) || []; try { var I = W.inside; if (I && INT[I.id] && !INT[I.id].dg && HH_ROOMS[I.id] && !W.cut && !W.intBul) o = o.concat(hhTags()); } catch (e) {} return o; }; /* v6568-staffroom */
  var hhSig0 = tagSig;""")
R("""  function hhSig() { var h = SAVE.hh, n = (W.hhS || []).length; return ':hh' + (h && h.own ? 1 : 0) + (h && h.tip ? 1 : 0)""",
"""  function hhSig() { var h = SAVE.hh, n = (W.hhS || []).length; return ':hh' + (h && h.own ? 1 : 0) + (h && h.tip ? 1 : 0) + (h && h.taught ? 't' : '')""")
# 6. journal
i=s.index("  function hhQSteps() {"); j=s.index("    if (id === 'hh_tour')", i)
s = s[:i] + """  function hhQSteps() { var h = hhS(); return [['Talk to Arai Sota in the On-Call Room (Nurse\\u2019s Hallway)' + (h.key ? ' \\u00b7 got the Staff Room Key' : ''), !!h.tip], ['Unlock the Staff Room building on Staff Walk with Sota\\u2019s key', !!(h.own || h.ann)], ['Find the confiscation box in the faculty office', !!h.own], ['Bring the handheld back to Sota', !!h.taught]]; }
  function hhQOn() { var h = SAVE.hh || {}; return !!(h.tip && !h.taught); }
  var hhRows0 = sideRows; sideRows = function (mode) { var rows = hhRows0.apply(this, arguments) || []; try { var h = SAVE.hh || {};
      if (mode === 'active') { if (hhQOn()) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room', st: 'on' }); if (h.tq) rows.push({ id: 'hh_tour', kind: 'side', n: 'The Arcade Tournament', st: 'on' }); /* v6568-hhch2: started by the Regular, never by Glitch */ }
      else if (mode === 'done') { if (h.taught) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room', st: 'done' }); } } catch (e) {} return rows; };
  /* v6568-staffroom (GGD-107): the quest only exists once Sota gives it (h.tip). Steps / map pin follow the approved Journal mockup (review_journal). */
  var hhQD0 = questDetail; questDetail = function (id) { if (id === 'hh_q') { var st = hhQSteps(), h = hhS(), done = !!h.taught, cur = 0; while (cur < st.length && st[cur][1]) cur++;
      var loc = !st[0][1] || st[2][1] ? 'Nurse\\u2019s Hallway \\u00b7 On-Call Room' : 'Staff Walk \\u00b7 Staff Room';
      return { id: id, kind: 'side', n: 'A Game in the Staff Room', giver: 'Arai Sota', reward: 'The Kitsune BOY handheld', steps: st, prog: done ? 'Completed \\u2014 the handheld is yours.' : ((h.key && !h.own ? 'Key item: \\ud83d\\udd11 Staff Room Key \\u00b7 ' : '') + 'Step ' + (cur + 1) + ' / ' + st.length + ' \\u2014 ' + st[Math.min(cur, st.length - 1)][0] + '.'), loc: loc,
        story: 'Sota\\u2019s handheld got confiscated. He swiped the janitor\\u2019s Staff Room key so you can get the other one out of the faculty office confiscation box. The annex is full of possessed guys.', canTrack: !!(h.tip && !h.taught), off: (typeof qIsOff === 'function' && qIsOff('hh_q')), status: done ? 'done' : 'on' }; }
""" + s[j:]
R("""    return hhQD0.apply(this, arguments); };""", """    return hhQD0.apply(this, arguments); };
  if (typeof v640Live === 'function') { var hhLive0 = v640Live; v640Live = function (id) { if (id === 'hh_q') return hhQOn(); return hhLive0.apply(this, arguments); }; }
  if (typeof v640Rows === 'function') { var hhV640 = v640Rows; v640Rows = function (done) { var rows = []; try { rows = hhV640.apply(this, arguments) || []; } catch (e) { rows = []; }
    try { var h = SAVE.hh || {}; if (!rows.some(function (r) { return r && r.id === 'hh_q'; })) { if (done) { if (h.taught) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room' }); } else if (hhQOn()) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room' }); } } catch (e2) {} return rows; }; }
  if (typeof questTargets === 'function') { var hhQT0 = questTargets; questTargets = function (all) { var out = []; try { out = hhQT0.apply(this, arguments) || []; } catch (e) { out = []; }
    try { var h = SAVE.hh || {}; if (hhQOn() && !(typeof c2On === 'function' && c2On()) && (all || !(typeof qIsOff === 'function' && qIsOff('hh_q'))) && !out.some(function (t) { return t.qid === 'hh_q'; })) {
      if (!h.own) { var pl = (typeof qtPlace === 'function' && qtPlace('staff')) || { x: 2130, y: 2220 }; out.push({ qid: 'hh_q', kind: 'side', lab: 'Staff Room', x: pl.x + 60, y: (pl.y || 2220) - 40, loc: 'Staff Walk \\u00b7 Staff Room', rooms: [] }); }
      else { var np = (typeof qtPlace === 'function' && qtPlace('infirmary')) || { x: 2730, y: 3540 }; out.push({ qid: 'hh_q', kind: 'side', lab: 'Sota', x: np.x, y: np.y - 70, loc: 'Nurse\\u2019s Hallway \\u00b7 On-Call Room', rooms: ['hall', 'hstaff'] }); } } } catch (e2) {} return out; }; }""")
# 7. exports
R("""spawnable: hhSpawnable, rivN: hhRivN,""", """spawnable: hhSpawnable, taught: hhTaught, sota: { L: SOTA_L, talk: function () { hhSota(); }, menu: hhSotaMenu, start: hhQuestStart }, CHAT: HH_CHAT, rivN: hhRivN,""")
open(p,'w',encoding='utf8').write(s); print('patched')
# (follow-up applied by hand: C.tk talk-point override; Rin at [626,356] tk [530,372])
