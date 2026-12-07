  /* ================= quests + markers (generic C2Q journal, as tk.js) ================= */
  var LOCKS = (typeof CQ !== 'undefined' && CQ.locks) || 'cq2_locks';
  var QL = 'cq2_ca_lesson', QC = 'cq2_ca_casino', QH = 'cq2_ca_heist';
  var QM = CA.QM = {};
  QM[QL] = { n: 'The Rest of the Trick', loc: 'Ginko Sh\u014dtengai Arcade \u00b7 after closing', steps: ['Ginko arcade, after closing', 'Watch Nails drill it (three times)', 'Who backs us?'] };
  QM[QC] = { n: 'Tetsu\u2019s Ledger', loc: 'Club Kitsune \u00b7 the back door', steps: ['Get past the back-door guard', 'Through the back rooms', 'Punk Tetsu, in his office', 'Take his ledger'] };
  QM[QH] = { n: 'The Toll Comes Due', loc: 'Ginko Sh\u014dtengai Arcade \u00b7 Nails\u2019 back rooms', steps: ['Into Nails\u2019 back rooms', 'Open the box', 'Out through the Hold', 'Nails, at the door'] };
  Object.keys(QM).forEach(function (id) { if (typeof C2Q !== 'undefined') C2Q[id] = { n: QM[id].n, steps: QM[id].steps.slice() }; if (typeof C2QLOC !== 'undefined') C2QLOC[id] = ['town', QM[id].loc]; });
  function qOpen(id, sub) { var s = S(); if (s.q[id] == null) s.q[id] = 0; SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = s.q[id] | 0; s.qa = id; SAVE.qa = id; SAVE.qTrack = ''; SAVE.qTrackPick = 0; sv(); evc('quest:open:' + id); try { qBanner('NEW QUEST', QM[id].n, sub || ''); } catch (e) {} }
  function qStep(id, n) { var s = S(); if (s.q[id] == null || s.q[id] === 9) return; s.q[id] = Math.max(s.q[id] | 0, n); SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = s.q[id]; sv(); evc('quest:step:' + id + ':' + n); }
  function qClose(id) { var s = S(); if (s.q[id] == null || s.q[id] === 9) return; s.q[id] = 9; SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = 9;
    SAVE.journalLog = SAVE.journalLog || []; if (SAVE.journalLog.indexOf(QM[id].n) < 0) SAVE.journalLog.push(QM[id].n);
    var open = [QC, QH].filter(function (q) { return s.q[q] != null && s.q[q] !== 9; }); s.qa = open[0] || LOCKS; SAVE.qa = s.qa; sv(); evc('quest:done:' + id);
    if (typeof root.c2QuestYen === 'function') { try { root.c2QuestYen(id, QM[id].n); } catch (eY) {} } }
  function qOn(id) { var q = S().q[id]; return q != null && q !== 9; }
  function q9(id) { return S().q[id] === 9; }
  CA.qOn = qOn; CA.q9 = q9; CA.qOpen = qOpen; CA.qStep = qStep; CA.qClose = qClose; CA.QL = QL; CA.QC = QC; CA.QH = QH;
  var ARC_DOOR = [2180, 3352], NB_DOOR = [3482, 320];
  CA.TGT = {}; /* later stages add their own target makers: CA.TGT[k] = fn -> target or null */
  function tgt() { if (!nailsRun() || !d3Done()) return null; var s = st(), k; for (k in CA.TGT) { var t = CA.TGT[k](s); if (t) return t; } return null; }
  CA.tgt = tgt;
  if (typeof c2QT === 'function') { var qt0 = c2QT; c2QT = function () { try { var t = tgt(); if (t) return t; } catch (e) { evc('err:qt:' + (e && e.message)); } return qt0.apply(this, arguments); }; }
  if (typeof c2LocksT === 'function') { var lt0 = c2LocksT; c2LocksT = function () { try { var t = tgt(); if (t) return t; } catch (e) {} return lt0.apply(this, arguments); }; }
  if (typeof v640Rows === 'function') { var rows0 = v640Rows; v640Rows = function (done) { var rows = rows0.apply(this, arguments) || [], s = S(); try { if (on()) [QH, QC, QL].forEach(function (id) { var q = s.q[id]; if (q != null && !rows.some(function (x) { return x.id === id; }) && (done ? q === 9 : q !== 9)) rows.unshift({ id: id, kind: 'main', n: QM[id].n }); }); } catch (e) {} return rows; }; }
  function T(qid, lab, x, y, c2, loc) { return { qid: qid, kind: 'main', lab: lab, x: x, y: y, dg: 'c2', c2: c2, rooms: c2 === 'town' ? [] : [c2], loc: loc, n: QM[qid] ? QM[qid].n : 'Four Corners' }; }
  CA.T = T;

  /* the actions hook (outermost) */
  CA.ACT = {};
  later(0, function () { if (typeof c2ActC !== 'function') return; var a0 = c2ActC; c2ActC = function (k, a) { try { if (nailsRun() && a && CA.ACT[a]) { var r = CA.ACT[a](k, a); if (r != null) return r; } } catch (e) { evc('err:act:' + (e && e.message)); } return a0.apply(this, arguments); }; evc('act:wired'); });
  /* Nails at his booth on this route: nobody gets the old "own medallion" hand-over; the route's beats answer instead */
  CA.NAILS = [];
  if (typeof c2LmBoss === 'function') { var lbC = c2LmBoss; c2LmBoss = function (k) { try { if (k === 'arcade' && live() && room() === 'arcade' && !(root.FFF_TKQ.briefDue && FFF_TKQ.briefDue() >= 0)) {
          if (busy()) return; for (var i = 0; i < CA.NAILS.length; i++) { if (CA.NAILS[i]()) return; }
          talk([['mb2_arcade', 'Job\u2019s done, kid. Booth\u2019s closed to you.'], ['', '<p class="dim">He doesn\u2019t look up from the coins.</p>']]); return; } } catch (e) { evc('err:nails:' + (e && e.message)); } return lbC.apply(this, arguments); }; }

  /* a choice in the game's own dialog() choice buttons (the bond-call look; no new UI) */
  function choose(asker, q, opts) { var nm = (typeof NM !== 'undefined' && NM[asker]) || (typeof CNAME !== 'undefined' && CNAME[asker]) || asker, pu = '';
    try { pu = ptPaintUrl(asker, ptMoodOf(asker)) || IMG[PT[asker]]; } catch (e) {}
    var html = '<div class="sh' + (pu ? ' pt-hang' : '') + '"><i class="pt2" style="background-image:url(' + pu + ')"></i><b class="snm">' + nm + '</b></div><div class="tw bq"><p class="dim bqq">' + q + '</p></div>';
    var key = opts.map(function (o) { return o[2] || ''; }).join('|'); evc('ask:' + key);
    var pre = root.FFF_CA_PICK && root.FFF_CA_PICK[key]; if (pre) { var hit = opts.filter(function (o) { return o[2] === pre; })[0]; if (hit) { later(60, function () { evc('pick:' + pre + ':pre'); hit[1](); }); return; } } /* tests only */
    dialog(html, opts.map(function (o) { return ['\u201c' + o[0] + '\u201d', function () { evc('pick:' + (o[2] || '')); o[1](); }, 'bondopt bline caopt']; }), asker, { speaker: 1, name: nm, face: asker });
    try { $('#wdlg').classList.add('scene', 'bask'); } catch (e2) {} }
  CA.choose = choose;

  /* ================= S2a: the night after debrief 3 ================= */
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uevC = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uevC.apply(this, arguments);
      try { if (k === 'world:tk:briefed:d3' && nailsRun()) later(200, nightOpen); } catch (e) {} return r; }; }
  function nightOpen() { var s = st(); if (s.s) return; s.s = 'night'; s.n = 0; sv(); evc('night:open'); qOpen(QL, 'Nails\u2019 Punks');
    whenFree(function () { talk([['aoi', '{quiet}He didn\u2019t teach you anything.{/quiet}'], ['ryo', 'He taught me once. At the booth, before it got ugly. The Alley Cat.'], ['ryo', 'Cheap Shot is the rest of it. And he drills it. Alone. After closing.'],
      ['aoi', 'Then we come back after closing. I\u2019ll take the gate. You take the dark.']]); }); }
  CA.nightOpen = nightOpen;
  CA.TGT.lesson = function (s) {
    if (s.s === 'night') { if (room() === 'nback') return T(QL, 'Watch', 1000, 640, 'nback', 'Nails\u2019 back room \u00b7 the doorway shadow');
      if (room() === 'arcade') return T(QL, 'Back room', NB_DOOR[0], NB_DOOR[1] - 90, 'arcade', 'Ginko Sh\u014dtengai Arcade \u00b7 the booth\u2019s back door');
      return T(QL, 'Ginko arcade', ARC_DOOR[0], ARC_DOOR[1] - 80, 'town', 'Ginko Sh\u014dtengai Arcade \u00b7 after closing'); }
    if (s.s === 'pitch') { var b = W.c2n && W.c2n.boss; if (room() === 'arcade' && b) return T(QL, 'Nails', b.x, b.y - 90, 'arcade', 'Ginko Sh\u014dtengai Arcade \u00b7 pitch Nails the casino');
      return T(QL, 'Nails', ARC_DOOR[0], ARC_DOOR[1] - 80, 'town', 'Ginko Sh\u014dtengai Arcade \u00b7 pitch Nails the casino'); }
    return null; };

  /* ================= S2b: the secret lesson in nback (2 Leopard Punks with lanterns, 3 peeks) ================= */
  var HPC = root.FFF_HPC, LPOSTS = CA.LPOSTS = [{ key: 'ca_ln_0', id: 'c2_punk', x: 560, y: 800, fa: R_, pose: 'smoke' }, { key: 'ca_ln_1', id: 'c2_punk', x: 1180, y: 900, fa: U_, pose: 'phone' }];
  var PEEK = CA.PEEK = { id: 'ca_peek', r: [1030, 600, 1090, 680], at: [1000, 650], face: 2, lab: 'Watch' };
  function nightLive() { return live() && st().s === 'night'; }
  CA.nightLive = nightLive;
  function lessonWire() { if (!HPC) return; var want = nightLive() && room() === 'nback';
    if (want) { HPC.WING.nback = 1; HPC.P.nback = LPOSTS; if (HPC.ROT) HPC.ROT.rooms.nback = 1; } else if (HPC.P.nback === LPOSTS) { delete HPC.WING.nback; delete HPC.P.nback; if (HPC.ROT) delete HPC.ROT.rooms.nback; } }
  function spotSync(k, spot, want) { var D = INT[C2R[k]]; if (!D || !D.spots) return; var has = D.spots.some(function (q) { return q.id === spot.id; }); if (want && !has) D.spots.push(spot); else if (!want && has) D.spots = D.spots.filter(function (q) { return q.id !== spot.id; }); else return; try { if (room() === k && typeof tagsBuild === 'function') tagsBuild(); } catch (e) {} }
  CA.spotSync = spotSync;
  var NNPC = null;
  function npcKill(s) { if (s && s.el && s.el.parentNode) s.el.remove(); if (s) s.gone = 1; }
  CA.npcKill = npcKill;
  function mk(id, x, y, fa, cls) { var s = c2Npc(id, x, y, fa == null ? D_ : fa); s.el.classList.add('ca'); if (cls) s.el.classList.add(cls); s.el.dataset.npc = id; return s; }
  CA.mk = mk;
  function lessonPop() { var k = room(), want = nightLive() && k === 'nback';
    spotSync('nback', PEEK, want);
    if (want) { if (!(NNPC && NNPC.el && NNPC.el.isConnected)) NNPC = mk('mb2_arcade', 1305, 610, U_, 'canails'); } else if (NNPC) { npcKill(NNPC); NNPC = null; }
    try { var b = W.c2n && W.c2n.boss; if (b && b.el) b.el.style.visibility = (nightLive() && k === 'arcade') ? 'hidden' : ''; } catch (e) {}
    if (want && !st().nbIn) { st().nbIn = 1; sv(); whenFree(function () { talk([['', '<p class="dim">The curtain\u2019s half drawn. A desk lamp on the box. Nails, alone, his back to the door. Two of his Punks walk the room with lanterns.</p>'], ['aoi', '{quiet}(radio) I\u2019m on the gate. Stay in the dark by the crates. Watch from there.{/quiet}']]); }); }
    if (nightLive() && k === 'arcade' && !st().arcIn) { st().arcIn = 1; sv(); whenFree(function () { talk([['', '<p class="dim">After closing. Shutters down, lanterns out. The booth is empty. A line of light under the back door.</p>']]); }); } }
  CA.lessonPop = lessonPop;
  if (typeof c2Pop === 'function') { var popC = c2Pop; c2Pop = function () { try { lessonWire(); } catch (e) { evc('err:wire:' + (e && e.message)); } var r = popC.apply(this, arguments); try { lessonPop(); CA.POP.forEach(function (f) { f(); }); } catch (e2) { evc('err:pop:' + (e2 && e2.message)); } return r; }; }
  CA.POP = [];
  var DRILL = CA.DRILL = [
    [['', '<p class="dim">Nails turns his head toward the door. Not at it. Past it. His shoulders drop.</p>'], ['mb2_arcade', '{quiet}Not looking. Not looking.{/quiet}'], ['', '<p class="dim">Then the step in, short and low. A fist into the air where a gut would be.</p>'], ['mb2_arcade', '{slow}Now.{/slow}'], ['', '<p class="dim">He pats the inside of his jacket. Same spot. Every time.</p>']],
    [['', '<p class="dim">Again. The head turns away. The weight goes onto the back foot so nobody sees it move.</p>'], ['mb2_arcade', '{quiet}Not looking\u2026{/quiet}'], ['', '<p class="dim">Gut, then the knee, while the man\u2019s still folding.</p>'], ['', '<p class="dim">He half turns from the box to pat his chest, like he\u2019s hiding it from the room.</p>']],
    [['', '<p class="dim">The third time he finishes and reaches under the box\u2019s lacquer lid. The lucky cat on top. A small key comes out of its base. He uses it, checks inside, puts it back.</p>'], ['mb2_arcade', '{quiet}Not looking. Not looking. Now.{/quiet}'], ['', '<p class="dim">The pat on the chest again. Then he sits, and counts.</p>']]];
  function peekOk() { var s = st(); if (Date.now() < (s.cool || 0)) return 'cool'; if (s.away === 0) return 'away'; return ''; }
  CA.ACT.ca_peek = function () { if (busy()) return true; if (!nightLive()) return true; var s = st(), why = peekOk();
    if (why === 'cool' || why === 'away') { talk([['aoi', '{quiet}(radio) Patrol\u2019s on your side. Back into the crates. Wait for him to pass.{/quiet}']]); evc('lesson:wait:' + why); return true; }
    var i = s.n | 0; if (i >= 3) return true; evc('lesson:peek:' + (i + 1));
    talk(DRILL[i], function () { s.n = i + 1; s.cool = Date.now() + 6000; s.away = 0; sv(); qStep(QL, 1); evc('lesson:notch:' + s.n);
      if (s.n >= 3) { later(300, function () { whenFree(learned); }); return; }
      try { toast(s.n === 1 ? 'One. Back into the dark: the patrol\u2019s coming.' : 'Two. Back into the dark: one more.'); } catch (e) {} }); return true; };
  /* "step back into the hide, then return": the next peek opens once Ryo has stepped 140 px away from the doorway (checked at 4 Hz, only in nback at night) */
  var ACC = 0;
  CA.FRAME = [];
  var frC = c2Frame; c2Frame = function (dt) { var r = frC.apply(this, arguments); try { ACC += dt || 0.016; if (ACC >= 0.25) { var a = ACC; ACC = 0;
        if (nightLive() && room() === 'nback') { var s = st(); if (s.away === 0 && W.ryo && Math.hypot(W.ryo.x - PEEK.at[0], W.ryo.y - PEEK.at[1]) > 140) { s.away = 1; evc('lesson:stepped_back'); } }
        CA.FRAME.forEach(function (f) { f(a); }); } } catch (e) { if (!CA.ferr) { CA.ferr = 1; evc('err:frame:' + (e && e.message)); } } return r; };
  /* caught by a lantern = a normal front fight (HPC); after it Nails hears and stops, then goes back to the box. Nothing is lost */
  if (typeof c2Back === 'function') { var cbL = c2Back; c2Back = function (win, stt) { var r = cbL.apply(this, arguments); try { var c = stt && stt.ctx;
        if (c && c.hpcPost && /^ca_ln_/.test(String(c.dgk || '')) && nightLive()) { evc('lesson:caught:' + (win ? 'won' : 'lost')); later(900, function () { whenFree(function () { talk([['mb2_arcade', '{quiet}\u2026Who\u2019s out there?{/quiet}'], ['', '<p class="dim">He listens. Nothing. He goes back to the box.</p>'], ['aoi', '{quiet}(radio) Close. Again, from where you left off.{/quiet}']]); }); }); } } catch (e) {} return r; }; }
  function learned() { var s = st(); if (s.cheap) return; s.cheap = 1; sv();
    var T0 = root.FFF_TKQ; try { var e = E(); e.tk = e.tk || {}; e.tk.cheapOk = 1; } catch (e0) {}
    var had = !!(SAVE.gsk && SAVE.gsk.cheap), ok = false; try { ok = !!(root.FFF_OPN && root.FFF_OPN.grant('cheap', true)); } catch (e1) {} if (!ok && !had) { try { SAVE.gsk = SAVE.gsk || {}; SAVE.gsk.cheap = 1; SAVE.cxNew = SAVE.cxNew || {}; SAVE.cxNew.gsk_cheap = 1; save(); } catch (e2) {} }
    evc('lesson:learned:' + (ok ? 'grant' : had ? 'had' : 'set'));
    try { qBanner('NEW MOVE', 'Cheap Shot', 'Learned from Nails. He doesn\u2019t know.'); } catch (eB) {}
    talk([['ryo', '{quiet}Cheap Shot. Got it.{/quiet}'], ['aoi', '{quiet}(radio) And the key. Under the cat. And he kept patting his jacket, like something in there bites.{/quiet}'], ['ryo', '{quiet}It isn\u2019t empty, that fourth slot. He\u2019s wearing it.{/quiet}']], function () {
      s.s = 'talk'; sv(); qStep(QL, 2); lessonWire(); lessonPop(); later(400, function () { whenFree(backsUs); }); }); }
  CA.learned = learned;

  /* ================= S2c: Who Backs Us? ================= */
  var WHO = CA.WHO = [['', '<p class="dim">Later. The arcade\u2019s front steps, the shutter half down. Aoi sits. Ryo doesn\u2019t.</p>'],
    ['aoi', 'Tetsu\u2019s back room has the ledger Genji wants. The coats guard that club. Two of us won\u2019t be enough if it goes wrong.'],
    ['ryo', 'Nails said it\u2019s not his problem.'], ['aoi', 'Nails said he won\u2019t spend Punks on the coats\u2019 pet. He didn\u2019t say he wouldn\u2019t spend them on himself.'],
    ['ryo', 'Or we walk in alone. Nobody owes anybody.']];
  function backsUs() { var s = st(); if (s.s !== 'talk') return; evc('who:ask');
    talk(WHO, function () { choose('aoi', 'Who backs us at Club Kitsune?', [['We go in alone', function () { pickBack('alone'); }, 'alone'], ['We talk Nails into it', function () { pickBack('pitch'); }, 'pitch']]); }); }
  CA.backsUs = backsUs;
  function pickBack(p) { var s = st(); if (p === 'alone') { s.back = 'alone'; talk([['aoi', 'Alone, then. Nobody to thank, nobody to blame.']], openRoute); return; }
    s.s = 'pitch'; sv(); qStep(QL, 2); evc('who:pitch'); talk([['aoi', 'Tomorrow evening, then. At the booth. Make it sound like his idea.']]); }
  function openRoute() { var s = st(); if (s.s === 'open') return; s.s = 'open'; sv(); qClose(QL); evc('route:open:' + s.back);
    qOpen(QH, 'The box. Then the door.'); qOpen(QC, s.back === 'yes' ? 'Nails\u2019 Punks have your back' : 'On your own'); try { toast('Two jobs, any order: Tetsu\u2019s ledger at Club Kitsune, and the toll that comes due at the arcade.'); } catch (e) {} }
  CA.openRoute = openRoute;
  /* the pitch: three picks, two good = he agrees; a refusal is final (no retry) */
  var PITCH = CA.PITCH = [
    [['This can be yours. Your Punks on the door, your toll on every table', 1, [['', '<p class="dim">Nails stops counting.</p>']]], ['It\u2019s the right thing. The coats are bleeding the strip', 0, [['mb2_arcade', 'The right thing doesn\u2019t pay rent.']]]],
    [['Tetsu answers to the coats. Take his club and the coats have nobody on your strip', 1, [['mb2_arcade', '\u2026Go on.']]], ['We\u2019ll do it anyway. Better with you', 0, [['mb2_arcade', 'Then do it without me.']]]],
    [['You don\u2019t even have to be there. Send Flip. If it goes bad, it was us', 1, [['', '<p class="dim">His eyes go to the door, then back. He likes that.</p>']]], ['You owe me. I brought you three medallions', 0, [['mb2_arcade', 'I paid you. We\u2019re square.']]]]];
  function pitch() { var s = st(); if (s.s !== 'pitch' || s.pitched) return false; s.pitched = 1; s.good = 0; sv(); evc('pitch:start');
    var b = W.c2n && W.c2n.boss; if (b) try { c2Face(W.ryo, b.x, b.y); } catch (e) {}
    talk([['', '<p class="dim">Nails is counting coins. He doesn\u2019t look up.</p>'], ['ryo', 'Club Kitsune. Jin\u2019s strip ends at its door. Yours ends there too, right now.']], function () { step(0); });
    function step(i) { if (i >= 3) return fin(); var P = PITCH[i], o = i === 1 ? [P[0], P[1]].map(function (x) { return x; }) : P;
      choose(i === 1 ? 'aoi' : 'ryo', i === 1 ? 'Aoi leans on the counter. Her line:' : 'Ryo\u2019s pitch:', (i % 2 ? [o[1], o[0]] : o).map(function (x) { return [x[0], function () { if (x[1]) s.good = (s.good | 0) + 1; sv(); evc('pitch:' + i + ':' + (x[1] ? 'good' : 'bad')); talk(x[2], function () { step(i + 1); }); }, x[1] ? 'good' : 'bad']; })); }
    function fin() { var yes = (s.good | 0) >= 2; s.back = yes ? 'yes' : 'no'; sv(); evc('pitch:' + s.back + ':' + s.good);
      talk(yes ? [['mb2_arcade', 'Flip. Take two. If the kid loses, you walk away and you never saw him.'], ['n13flip', '{flat}Boss says help. So I help.{/flat}']] : [['mb2_arcade', 'Get off my step.'], ['', '<p class="dim">He goes back to the coins. That\u2019s the end of it.</p>'], ['aoi', '{quiet}Alone, then.{/quiet}']], openRoute); }
    return true; }
  CA.pitch = pitch;
  CA.NAILS.push(function () { return st().s === 'pitch' && pitch(); });
  /* repair: older saves past debrief 3 with no route state yet */
  CA.FRAME.push(function () { if (!nailsRun() || !d3Done() || E().seal_arcade) return; var s = st(); if (!s.s) nightOpen(); else if (s.s === 'talk' && !busy() && !W.dlg) { if (!CA._wa) { CA._wa = 1; later(800, function () { CA._wa = 0; if (st().s === 'talk') whenFree(backsUs); }); } } });

  /* ================= S3: Club Kitsune - the floor stays the peaceful casino; the back-door guard and the service corridor ================= */
  var CAS = { done: function () { return !!E().ckSlip || q9(QC); } };
  CA.CAS = CAS;
  function casLive() { return live() && st().s === 'open' && qOn(QC); }
  CA.casLive = casLive;
  function backed() { var s = st(); return s.back === 'yes' && !s.betray; } /* Nails' backing counts only while Ryo still works for him */
  CA.backed = backed;
  /* s2p6's duplicate back office (town door j6_e_ckoff) is shut on this route: the club's own ckback is the office */
  try { if (P6 && P6.OPEN) { var ckO = P6.OPEN.ckoff; P6.OPEN.ckoff = function () { if (nailsRun()) return false; return ckO ? ckO.apply(this, arguments) : true; }; } } catch (eO) {}
  CA.ACT.j6_e_ckoff = function () { if (busy()) return true; talk([['', '<p class="dim">A steel staff door, bolted from inside. No handle this side.</p>'], ['aoi', 'The way in is through the club.']]); return true; };
  var G = CA.GUARD = { key: 'ca_g_0', id: 'c2_suit', x: 450, y: 360, fa: D_, pose: 'smoke' };
  var CPOSTS = CA.CPOSTS = [G, { key: 'ca_g_1', id: 'c2_suit', x: 700, y: 620, fa: L_, pose: 'phone' }];
  function inCor() { return room() === 'cadoor'; }
  function corWire() { if (!HPC) return; var want = casLive() && inCor() && !st().waved; if (want) { HPC.WING.cadoor = 1; HPC.P.cadoor = CPOSTS; if (HPC.ROT) HPC.ROT.rooms.cadoor = 1; } else if (HPC.P.cadoor === CPOSTS) { delete HPC.WING.cadoor; delete HPC.P.cadoor; if (HPC.ROT) delete HPC.ROT.rooms.cadoor; } }
  if (typeof c2Pop === 'function') { var popD = c2Pop; c2Pop = function () { try { corWire(); } catch (e) {} return popD.apply(this, arguments); }; }
  /* the floor's staff door: on this quest the back-door guard stands there */
  var ckStaff0 = typeof ckStaff === 'function' ? ckStaff : null;
  if (ckStaff0) { ckStaff = function () { try { if (casLive()) { staffDoor(); return; } if (live() && st().s !== 'open' && nailsRun()) { talk([['bouncer', 'Staff only, sir. Restrooms are by the coat check.']]); return; } } catch (e) { evc('err:staff:' + (e && e.message)); } return ckStaff0.apply(this, arguments); }; }
  try { if (typeof tagsBuild === 'function' && room() === 'club') tagsBuild(); } catch (eT) {}
  var GTALK = CA.GTALK = [[['I\u2019m here for Tetsu. He sent for me', 0, [['c2_suit', 'Tetsu doesn\u2019t send for schoolkids.']]], ['Floor manager\u2019s short on the count. Cage sent me back with the slip', 1, [['', '<p class="dim">He looks at the cage. The cashier is busy. He looks back.</p>']]]],
    [['You can search me. I\u2019m not carrying', 0, [['c2_suit', 'Nobody gets searched back here. Nobody gets back here.']]], ['Fine. I\u2019ll tell the cage you held up Tetsu\u2019s count', 1, [['c2_suit', '\u2026Two minutes. Count, then out.']]]]];
  function staffDoor() { var s = st(); if (busy()) return; if (s.cor === 'in') { enterCor(); return; } evc('cas:door');
    if (!q9(QC) && (S().q[QC] | 0) < 1 && !s.gIn) { s.gIn = 1; sv(); }
    var L0 = [['c2_suit', 'Staff only. The guests don\u2019t see this.']];
    var opts = [];
    if (backed()) opts.push(['Nails sent us. Ask Flip', function () { talk([['c2_suit', '\u2026Nails.'], ['', '<p class="dim">He talks into his sleeve. Somebody answers. He steps aside without looking at them.</p>'], ['c2_suit', 'I never saw you.']], function () { pass('nails'); }); }, 'nails']);
    if (!s.talkNo) opts.push(['Talk your way in', function () { gtalk(); }, 'talk']);
    opts.push(['Find another way in', function () { talk([['aoi', '{quiet}The kitchen side. There\u2019s a service corridor behind the bar. He walks it between drinks runs.{/quiet}']], sneak); }, 'sneak']);
    talk(L0, function () { choose('ryo', 'The back-door guard.', opts); }); }
  CA.staffDoor = staffDoor;
  function gtalk() { var s = st(), good = 0; evc('cas:talk');
    (function step(i) { if (i >= GTALK.length) { if (good >= 2) { evc('cas:talk:won'); pass('talk'); } else { s.talkNo = 1; sv(); evc('cas:talk:lost'); talk([['c2_suit', 'Walk. Don\u2019t come back to this door.'], ['aoi', '{quiet}Then we find another way.{/quiet}']]); } return; }
      var P = GTALK[i]; choose('ryo', i ? 'He\u2019s not moving yet.' : 'Get him to open the door.', (i % 2 ? P : [P[1], P[0]]).map(function (x) { return [x[0], function () { if (x[1]) good++; talk(x[2], function () { step(i + 1); }); }, x[1] ? 'good' : 'bad']; })); })(0); }
  function pass(how) { var s = st(); s.cor = 'past'; s.how = how; s.waved = 1; sv(); qStep(QC, 1); evc('cas:pass:' + how); try { ckSt().f.ck1 = 1; save(); } catch (e) {} intoBack(); }
  CA.pass = pass;
  function intoBack() { try { if (typeof ckBackEnter === 'function') ckBackEnter(); else c2Go('ckback'); } catch (e) { evc('err:back:' + (e && e.message)); } }
  CA.intoBack = intoBack;
  function sneak() { var s = st(); s.cor = 'in'; s.waved = 0; sv(); evc('cas:sneak'); enterCor(); }
  function enterCor() { try { P6.enterRoom('cadoor', [450, 980, 3]); } catch (e) { evc('err:cor:' + (e && e.message)); } }
  CA.enterCor = enterCor;
  CA.ACT.ca_bk_door = function () { if (busy()) return true; var s = st(); if (!casLive()) return true; s.cor = 'past'; sv(); qStep(QC, 1); evc('cas:corridor:through:' + (s.alert ? 'alert' : 'clean'));
    try { ckSt().f.ck1 = 1; save(); } catch (e) {} if (!s.alert) toast('Through. Nobody saw a thing.'); intoBack(); return true; };
  /* spotted in the corridor: a small fight (the man who saw you + one more on round 2 = 2, never more than 3) and the back rooms go on alert */
  function alertOn(why) { var s = st(); if (s.alert) return; s.alert = 1; sv(); evc('cas:alert:' + why); }
  CA.alertOn = alertOn;
  var fC = fight; fight = function (grp, boss, ctx) { try { if (ctx && ctx.hpcPost && /^ca_g_/.test(String(ctx.dgk || '')) && casLive()) { alertOn('spot:' + ctx.dgk); if (!ctx.joinIn && (grp || []).length < 3) ctx.joinIn = { id: 'c2_suit', round: 2, n: 1, nm: 'Club Suit', line: 'A Club Suit comes down the corridor at the noise.' }; evc('cas:fight:' + grp.length + '+1'); } } catch (e) { evc('err:fight:' + (e && e.message)); } return fC.apply(this, arguments); };
  /* the two wall cameras: sweep on a clock; held in one for 0.6 s = the guard turns and comes (HPC.spot on him) */
  var CCAMS = CA.CCAMS = [{ at: [110, 270], a0: 0.15, a1: 1.1, rng: 420, ang: 14, per: 6.5, off: 0 }, { at: [790, 270], a0: PI - 1.1, a1: PI - 0.15, rng: 420, ang: 14, per: 7.5, off: 2.6 }];
  var CEL = [], cclk = 0, CHELD = [0, 0];
  function ccss() { if (document.getElementById('cacss')) return; var s = document.createElement('style'); s.id = 'cacss'; s.textContent = [
    '.cacam{position:absolute;width:20px;height:14px;margin:-7px 0 0 -10px;pointer-events:none;border-radius:3px;background:#2a2e36;box-shadow:inset 0 0 0 1.5px #0d0e12,0 2px 3px rgba(0,0,0,.6);z-index:2600}',
    '.cacam>b{position:absolute;left:3px;top:3px;width:4px;height:4px;border-radius:50%;background:#ff3030;box-shadow:0 0 6px 2px rgba(255,48,48,.7)}',
    '.cacone{position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 50%;z-index:95;clip-path:polygon(0 50%,100% 0,100% 100%);background:radial-gradient(farthest-side at 0 50%,rgba(170,220,255,.30),rgba(170,220,255,.06))}',
    '.cacone.jsh{background:radial-gradient(farthest-side at 0 50%,rgba(255,80,80,.5),rgba(255,80,80,.1))}'].join(''); document.head.appendChild(s); }
  function cAng(c, t) { return c.a0 + (c.a1 - c.a0) * (0.5 - 0.5 * Math.cos(2 * PI * (t + c.off) / c.per)); }
  function aD(a, b) { var d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; }
  function cSees(c, t) { var r = W.ryo; if (!r) return false; var dx = r.x - c.at[0], dy = (r.y - 8) - c.at[1], d = Math.hypot(dx, dy); if (d > c.rng || d < 1) return false; if (Math.abs(aD(Math.atan2(dy, dx), cAng(c, t))) > c.ang * PI / 180) return false; return !(r.hide || W.hide || W.sit); }
  CA.camSees = function (i, t) { return cSees(CCAMS[i], t == null ? cclk : t); }; CA.camClock = function (t) { if (t != null) cclk = t; return cclk; };
  function camsClear() { CEL.forEach(function (o) { try { o.box.remove(); o.cone.remove(); } catch (e) {} }); CEL = []; }
  function camsBuild() { var want = casLive() && inCor() && st().cor === 'in'; if (!want) { camsClear(); return; } if (CEL.length && CEL.every(function (o) { return o.box.isConnected; })) return; camsClear(); ccss(); var h0 = (typeof layer !== 'undefined' && layer) || document.getElementById('wimap'); if (!h0) return;
    CEL = CCAMS.map(function (c) { var bx = document.createElement('div'); bx.className = 'cacam'; bx.innerHTML = '<b></b>'; bx.style.left = c.at[0] + 'px'; bx.style.top = c.at[1] + 'px'; var cone = document.createElement('div'); cone.className = 'cacone'; var h = 2 * c.rng * Math.tan(c.ang * PI / 180); cone.style.width = c.rng + 'px'; cone.style.height = h + 'px'; h0.appendChild(cone); h0.appendChild(bx); return { box: bx, cone: cone, h: h }; }); camsDraw(); }
  function camsDraw() { CEL.forEach(function (o, i) { var c = CCAMS[i], an = cAng(c, cclk); o.cone.style.transform = 'translate3d(' + c.at[0] + 'px,' + (c.at[1] - o.h / 2).toFixed(1) + 'px,0) rotate(' + an.toFixed(3) + 'rad)'; o.box.style.transform = 'rotate(' + an.toFixed(2) + 'rad)'; }); }
  CA.camsEl = function () { return CEL.length; };
  function guardF() { return (W.dgF || []).filter(function (f) { return f && f.key === G.key && f.s && f.s.el && f.s.el.isConnected; })[0]; }
  /* corridor fights use the club's painted backdrop (the club's service side), not the street */
  later(0, function () { var B = root.FFF_C2BT; if (!B || !B.room || B.room.__ca) return; var o = B.room; B.room = function (story) { try { var r = typeof c2Room === 'function' ? c2Room() : ''; if (r === 'cadoor') return 'c2_club'; if (r === 'castock' || r === 'cahold') return 'c2_arcade'; } catch (e) {} return o.apply(this, arguments); }; B.room.__ca = 1; });
  CA.POP.push(function () { camsBuild(); if (inCor() && casLive() && st().cor === 'in' && !st().corIn) { st().corIn = 1; sv(); whenFree(function () { talk([['aoi', '{quiet}(radio) Two cameras on the walls, and the guard walks it. Crates and kegs are your cover. The door at the top is the back rooms.{/quiet}']], function () { evc('cas:corridor:radio_done'); }); }); } });
  CA.FRAME.push(function (dt) { if (!inCor() || !CEL.length) return; if (busy()) { camsDraw(); return; } cclk += dt; camsDraw();
    CCAMS.forEach(function (c, i) { var v = cSees(c, cclk); CEL[i] && CEL[i].cone.classList.toggle('jsh', v); CHELD[i] = v ? CHELD[i] + dt : 0;
      if (v && CHELD[i] >= 0.6) { CHELD[i] = 0; evc('cas:cam:seen:' + i); var g = guardF(); if (g && HPC && HPC.spot && !g.skSpot) { try { HPC.spot(g, 'cam'); } catch (e) {} } else { alertOn('cam:' + i); } } }); });
  CA.TGT.casino = function (s) { if (s.s !== 'open' || !qOn(QC) || E().ckSlip) return null; var r = room();
    if (r === 'cadoor') return T(QC, 'Back rooms', 450, 230, 'cadoor', 'Club Kitsune \u00b7 the service corridor');
    if (r === 'club') return T(QC, 'Staff door', 300, 150, 'club', 'Club Kitsune \u00b7 the back-door guard');
    if (r === 'ckback') return T(QC, 'Tetsu', 456, 160, 'ckback', 'Club Kitsune \u00b7 Punk Tetsu\u2019s office');
    if (r === 'town') { var hs = qOn(QH) && s.hfirst; if (!hs) return T(QC, 'Club Kitsune', C2BOUNCER[0], C2BOUNCER[1] + 70, 'town', 'Club Kitsune \u00b7 the back door'); }
    return null; };
  /* ================= S4: the back rooms (ckback ck2..ck5) and Punk Tetsu (ck6) on Nails' route ================= */
  function casBack() { return casLive() && room() === 'ckback'; }
  CA.POP.push(function () { if (casLive() && room() === 'ckback') qStep(QC, 1); });
  var CKX = { ck2: 1, ck3: 1, ck4: 1, ck5: 1 };
  /* alert: every back-room group gets one more Suit (never past 3) */
  var fK = fight; fight = function (grp, boss, ctx) { try { if (ctx && ctx.ckOffice && casLive() && st().alert && CKX[ctx.dgk] && Array.isArray(grp) && grp.length < 3 && !ctx.caX) {
      ctx.caX = 1; grp = grp.concat(['c2_suit']); evc('cas:back:alert:' + ctx.dgk + ':' + grp.length); } } catch (e) { evc('err:back:' + (e && e.message)); } return fK.call(this, grp, boss, ctx); };
  var TET_IN = { fierce: 'You carry for the coats. Carrying\u2019s over.', strategic: 'Four crews, one middleman. And you write everything down.', balanced: 'Every boss on this street got a medallion through you. Hand over the book.' };
  var TET_BACK = { fierce: 'Then tell him the errand boy\u2019s out of work.', strategic: 'Then your book can talk for you.', balanced: 'The middle\u2019s closed, Tetsu.' };
  function tetsuJoin() { var s = st(); if (backed()) return null; return { id: 'ck_dealer', round: s.alert ? 2 : 3, nm: 'Club Dealer', line: s.alert ? 'The alarm\u2019s up. A Club Dealer is already in the door on round 2.' : 'A Club Dealer joins Punk on round 3.' }; }
  CA.tetsuJoin = tetsuJoin;
  var pIn0 = ckPunkIn; ckPunkIn = function () { if (!casLive()) return pIn0.apply(this, arguments);
    var p = ckPath(), s = st(); qStep(QC, 2); try { E().ckNamed = 1; if (typeof c2MaskTetsu === 'function') c2MaskTetsu(); } catch (eN) {} if (backed()) flipCrew(true); sLock(1, 'ckpunk'); W.ckBoss = 1; ev('world:c2:tetsu:in'); evc('cas:tetsu:in:' + (backed() ? 'backed' : s.alert ? 'alert' : 'quiet'));
    var L = [['chinpira1', 'Watched you on six screens, kid.{p} ' + (s.alert ? 'Watched you set off half my building, too.' : 'Didn\u2019t even ring a bell. Shame.')],
      ['ryo', TET_IN[p] || TET_IN.balanced], ['chinpira1', 'I\u2019m the guy in the middle. The middle\u2019s where the money stops.'],
      ['chinpira1', '{slow}And nobody who walks in here walks out with my book.{/slow}']];
    if (backed()) L = L.concat([['', '<p class="dim">The side door bangs open. Flip and two Leopard Punks fill it.</p>'], ['n13flip', 'Nails says hi.'],
      ['chinpira1', 'Nails?{p} {slow}That cheap little\u2026{/slow}'], ['n13flip', 'Your dealer\u2019s taking a nap. Your Suits are busy with us.'], ['n13flip', 'He\u2019s yours, kid. Make it quick.']]);
    else L.push(['aoi', s.alert ? 'They know we\u2019re here. Make it fast, Ryo. I\u2019ll hold the door.' : 'He\u2019s all yours, Ryo. I\u2019ll watch the door.']);
    scene(null, L, function () { sLock(0, 'ckpunk'); try { if (typeof ckSurfWall === 'function') ckSurfWall(false); AU.music('ck_backroom'); } catch (e) {}
      var ctx = { dg: 'c2', dgk: 'ck6', flv: 7, ckOffice: 1, caTet: 1 }, j = tetsuJoin(); if (j) ctx.joinIn = j; evc('cas:tetsu:fight:' + (j ? j.round : 0));
      fight(['chinpira1'], false, ctx); }); };
  /* Flip and two Leopard Punks at the office's side door (only when Nails backs the job); gone once the ledger is out */
  var FCREW = [];
  function flipCrew(on) { FCREW.forEach(npcKill); FCREW = []; if (!on || room() !== 'ckback') return;
    FCREW = [mk('n13flip', 560, 400, L_, 'caflip'), mk('c2_punk', 600, 450, L_, 'caflip'), mk('c2_punk', 540, 470, U_, 'caflip')]; evc('cas:flip:crew'); }
  CA.flipCrew = flipCrew;
  CA.POP.push(function () { if (FCREW.length && room() !== 'ckback') flipCrew(false); });
  var pOut0 = ckAfterPunk; ckAfterPunk = function () { if (!casLive()) return pOut0.apply(this, arguments);
    var p = ckPath(), s = st(); ckSnd('page', 0.7); evc('cas:tetsu:down');
    var L = [['chinpira1', '{slow}Go on. Take it.{/slow} It won\u2019t save your street.'], ['aoi', 'Who brings the medallions?'],
      ['chinpira1', 'Not the coat. The coat only holds the door for him.'], ['aoi', 'Then who?'],
      ['chinpira1', 'Somebody you\u2019ll wish you never met.{p} Count the lines in my book. You\u2019ll see.'],
      ['ryo', TET_BACK[p] || TET_BACK.balanced], ['chinpira1', '{quiet}Enjoy it, kid. You\u2019re just next in the book.{/quiet}'],
      ['', '<p class="dim">The ledger is in his inside pocket. Serials, dates, times. No names. No medallion on him at all.</p>'],
      ['aoi', 'He carried them. He never kept one. Genji should read this.']];
    if (backed()) L.splice(7, 0, ['n13flip', 'Nails wants that book, kid.'], ['ryo', 'Nails can ask me for it.'], ['n13flip', '{slow}He will.{/slow}']);
    scene(null, L, function () { var S0 = ckSt(); S0.slip = 1; S0.ledger = 1; S0.shut = 0; var C = c2S(); C.e.ckSlip = 1; C.e.ckNamed = 1; C.f.punk1 = 1; C.e.punkGone = 1; s.ledger = 1; s.tetsu = backed() ? 'backed' : s.alert ? 'alert' : 'quiet'; save(); sv(); ckSnd('book', 0.6);
      try { cxAdd('c2_slip', 1); cxAdd('chinpira1', 1); } catch (eC) {} try { c2sLocksSync(); } catch (eL) {} ev('world:c2:slip:drop'); qStep(QC, 3);
      qBanner('KEY ITEM', 'TETSU\u2019S LEDGER', 'Serials, dates, times. No names.');
      later(1200, function () { try { bondAsk('c2_ledger', function (L2) { var fin = function () { qClose(QC); evc('cas:ledger:done'); later(900, function () { try { if (!gearHas('pager')) gearFind('pager', 'tetsu'); } catch (eG) {} }); };
        flipCrew(false); if (L2 && L2.length) talk(L2, fin); else fin(); }); } catch (eB) { evc('err:bond:' + (eB && eB.message)); qClose(QC); } }); }); };
  /* bond c2_ledger: what to do with Tetsu once the book is out of his pocket */
  if (typeof BOND_Q === 'object' && typeof BOND_TXT === 'object') {
    BOND_Q.c2_ledger = { q: '<b>Aoi asks</b><p>Tetsu\u2019s on the floor. The ledger\u2019s ours. What do we do with him?</p>',
      o: { fierce: ['Leave him where he fell. Let the coats find him', 'Fierce'], strategic: ['Read the book first. Ask him nothing', 'Strategic'], balanced: ['Lock him in. The vendors get the key', 'Compassionate'] } };
    if (typeof BOND_MID === 'object') BOND_MID.c2_ledger = 'strategic';
    var LDL = { fierce: [['{LEAD}', '{shout}Leave him where he fell. Let the coats find him.{/shout}', { hype: 1 }]], strategic: [['{LEAD}', '{brisk}Read the book first. Ask him nothing.{/brisk}']], balanced: [['{LEAD}', '{slow}Lock him in. The vendors get the key.{/slow}']] };
    var PTL = { fierce: { fierce: 'Good. He can explain it to them.', strategic: 'Fine. The book still comes with us.', balanced: '{quiet}He\u2019d do worse to us.{/quiet} Fine.' },
      strategic: { fierce: 'Then let\u2019s read fast. The coats will come.', strategic: 'Every line. I\u2019ll mark the times.', balanced: 'Book first. The vendors after.' },
      balanced: { fierce: 'Locked in is better than found.', strategic: 'And the book goes to Genji.', balanced: '{quiet}They waited long enough.{/quiet}' } };
    var TL = { _mx: 1, _noReact: 1 }; ['fierce', 'strategic', 'balanced'].forEach(function (o) { TL[o] = {}; ['fierce', 'strategic', 'balanced'].forEach(function (q) { TL[o][q] = LDL[q].concat([['{PARTNER}', PTL[o][q]]]); }); }); BOND_TXT.c2_ledger = TL; }
  /* ================= S5: The Toll Comes Due - stock room, the Hold, the box, fight out, Nails at the door ================= */
  function hLive() { var s = st(); return live() && s.s === 'open' && qOn(QH) && !s.betray; }
  CA.hLive = hLive;
  function hs() { var s = st(); if (!s.h || typeof s.h !== 'object') s.h = { st: '', seen: 0 }; return s.h; } /* st: '' -> in -> took -> hold -> out -> door -> done */
  CA.hs = hs;
  var HP_ST = CA.HP_ST = [{ key: 'ca_h_0', id: 'c2_punk', x: 250, y: 680, fa: R_, pose: 'smoke' }, { key: 'ca_h_1', id: 'c2_punk', x: 650, y: 460, fa: D_, pose: 'phone' }];
  var HP_HD = CA.HP_HD = [{ key: 'ca_h_2', id: 'c2_punk', x: 540, y: 440, fa: L_, pose: 'smoke' }];
  function hWire() { if (!HPC) return; var k = room(), h = hs(), want = hLive() && h.st === 'in';
    [['castock', HP_ST], ['cahold', HP_HD]].forEach(function (a) { if (want && k === a[0]) { HPC.WING[a[0]] = 1; HPC.P[a[0]] = a[1]; if (HPC.ROT) HPC.ROT.rooms[a[0]] = 1; }
      else if (HPC.P[a[0]] === a[1]) { delete HPC.WING[a[0]]; delete HPC.P[a[0]]; if (HPC.ROT) delete HPC.ROT.rooms[a[0]]; } }); }
  if (typeof c2Pop === 'function') { var popH = c2Pop; c2Pop = function () { try { hWire(); } catch (e) {} return popH.apply(this, arguments); }; }
  /* the frozen crews in the Hold: scenery, facing the walls in Nails' purple (existing full-body sprites, never enemies) */
  var CREW = [], FROZEN = CA.FROZEN = [['c2_boso', 215, 340, L_], ['c2_boso', 215, 560, L_], ['c2_hustler', 215, 780, L_], ['c2_hustler', 685, 340, R_], ['c2_suit', 685, 560, R_], ['c2_suit', 685, 780, R_]];
  function crewSync() { var want = room() === 'cahold' && hLive(); if (want && !(CREW.length && CREW[0].el && CREW[0].el.isConnected)) { CREW.forEach(npcKill); CREW = FROZEN.map(function (f) { var n = mk(f[0], f[1], f[2], f[3], 'cafrozen'); return n; }); evc('heist:crew:' + CREW.length); }
    else if (!want && CREW.length) { CREW.forEach(npcKill); CREW = []; } }
  CA.POP.push(crewSync);
  if (!document.getElementById('cacss5')) { var cs5 = document.createElement('style'); cs5.id = 'cacss5'; cs5.textContent = '.cafrozen{filter:saturate(.6) drop-shadow(0 0 6px rgba(170,70,230,.75)) hue-rotate(-12deg)}'; document.head.appendChild(cs5); }
  /* the way in: the door to Nails' room is in his eyeline from the booth; the stock door is not */
  /* (CA.ACT is the outermost c2ActC layer: it runs before ns.js' own back-room door/box/exit handlers) */
  CA.ACT.ns_back_door = function () { var h = hs(); if (hLive() && (h.st === '' || h.st === 'in')) { if (!busy()) heistIn(); return true; } return null; };
  CA.ACT.ns_back_exit = function () { var h = hs(); if (hLive() && room() === 'nback' && (h.st === 'in' || h.st === 'took')) { if (busy()) return true; if (h.st === 'in') { P6.enterRoom('cahold', [450, 300, 0]); return true; } holdOut(); return true; } return null; };
  CA.ACT.ns_shrine = function () { var h = hs(); if (hLive() && room() === 'nback' && h.st === 'in') { if (!busy()) takeBox(); return true; } return null; };
  function heistIn() { var h = hs(); var first = h.st === ''; h.st = 'in'; sv(); qStep(QH, 0); evc('heist:in');
    var go = function () { P6.enterRoom('castock', [450, 980, 3]); };
    if (first) talk([['', '<p class="dim">Nails is at the booth, counting. The door to his room is right in his eyeline.</p>'], ['aoi', '{quiet}The prize stock door. Round the side. Nobody watches the plushies.{/quiet}']], go); else go(); }
  CA.ACT.ca_st_door = function () { if (busy()) return true; if (!hLive()) return true; var h = hs(); if (h.st === 'in') { P6.enterRoom('cahold', [450, 980, 3]); return true; } toast('Locked.'); return true; };
  CA.ACT.ca_hd_door = function () { if (busy()) return true; if (!hLive()) return true; var h = hs(); if (h.st === 'in') { evc('heist:nback'); c2Go('nback', [800, 1010, 3]); return true; } return true; };
  /* seen on the way in: a normal front fight, and it counts against the way out */
  var fH = fight; fight = function (grp, boss, ctx) { try { if (ctx && ctx.hpcPost && /^ca_h_/.test(String(ctx.dgk || '')) && hLive()) { var h = hs(); h.seen = (h.seen | 0) + 1; sv(); evc('heist:seen:' + h.seen); } } catch (e) {} return fH.apply(this, arguments); };
  function grade() { var n = hs().seen | 0; return n === 0 ? 'ghost' : n === 1 ? 'clean' : 'loud'; }
  CA.grade = grade;
  CA.POP.push(function () { var h = hs(); if (hLive() && h.st === 'in' && room() === 'cahold' && !h.holdIn) { h.holdIn = 1; sv(); whenFree(function () { talk([['', '<p class="dim">Men stand facing the walls in rows. Riders, Hustlers, Suits. Nobody turns round.</p>'], ['aoi', '{quiet}(radio) The crews you beat. He keeps them here.{/quiet}'], ['ryo', '{quiet}Flip\u2019s chair is empty. He\u2019s up front with Nails.{/quiet}']], function () { evc('heist:hold:seen'); }); }); } });
  /* the box: three medallions; his own is not here; the lucky cat rings */
  function takeBox() { var h = hs(); qStep(QH, 1); evc('heist:box');
    try { root.FFF_NS.closeUp(true); var cu = document.getElementById('nsClose'); if (cu) { cu.style.top = 'calc(env(safe-area-inset-top,0px) + 86px)'; var cc = cu.querySelector('canvas'); if (cc) { cc.style.width = '238px'; cc.style.height = '172px'; } } } catch (e) {}
    talk([['', '<p class="dim">The black lacquer box. Three recesses glow: Masa\u2019s, G\u014dda\u2019s, Jin\u2019s. The fourth is empty velvet.</p>'], ['ryo', '{quiet}Three. Where\u2019s his?{/quiet}'],
      ['aoi', '{quiet}(radio) \u2026The jacket. He kept patting his jacket.{/quiet} {slow}He keeps his own on him.{/slow}'], ['ryo', '{quiet}Then we take it off him.{/quiet}'], ['aoi', '{quiet}Take these first. Then the door.{/quiet}'],
      ['', '<p class="dim">One. Two. Three. The panes go dark one by one.</p>'], ['', '<p class="dim">On the third, the lucky cat\u2019s bell rings. The lamp goes out.</p>'],
      ['aoi', 'That\u2019s the whole building awake. Out. Now. He\u2019ll be at the door.']], function () {
        try { root.FFF_NS.closeUp(false); } catch (e) {}
        var e = E(); e.nsShrine = {}; h.st = 'took'; h.gr = grade(); sv(); save(); try { root.FFF_NS.shrineSync(); } catch (eS) {} evc('heist:took:' + h.gr); qStep(QH, 2); }); }
  /* fight out: Flip blocks the Hold (lieutenant + 1 Punk on round 3, round 2 if the way in was loud) */
  try { if (HPC && HPC.LT) HPC.LT.n13flip = 1; } catch (eL) {}
  function flipChar() { try { var CH = root.ENGINE.chars(); if (CH.n13flip) return; var b = CH.c2_punk || {}; var o = Object.assign({}, b, { name: 'Flip', title: 'Nails\u2019 Lieutenant \u00b7 Leopard Punks', tag: 'Rusher. Feints with the red rag, then hits twice. Hold your Guard through the feint.', quote: 'He gave us the streets.', deck: { c_snap: 3, c_blade: 2, c_slouch: 2, b_punch: 2, b_snack: 1 }, fig: 'n13flip_fig', art: 'n13flip_fig', alt: 'n13flip_fig', story: 1 });
      CH.n13flip = o; CH.n13flipg = Object.assign({}, o); } catch (e) { evc('err:flipchar:' + (e && e.message)); } }
  CA.flipChar = flipChar;
  function holdOut() { var h = hs(); h.st = 'hold'; sv(); evc('heist:hold:out');
    P6.enterRoom('cahold', [450, 320, 0]);
    later(900, function () { whenFree(function () { flipChar(); var fl = mk('n13flip', 450, 560, U_, 'caflip'); CA._fl = fl;
      talk([['', '<p class="dim">Flip is in the Hold now, between Ryo and the stock door, in front of the frozen men.</p>'], ['n13flip', 'He gave us the streets.'], ['n13flip', '{slow}You\u2019re giving them back to nobody.{/slow}'], ['aoi', 'He\u2019s not going to move, Ryo.']], function () {
        npcKill(fl); var loud = h.gr === 'loud';
        fight(['n13flip'], false, { dg: 'c2', dgk: 'ca_hold_flip', flv: 8, caHold: 1, joinIn: { id: 'c2_punk', round: loud ? 2 : 3, n: 1, nm: 'Leopard Punk', line: loud ? 'The whole building is up. A Leopard Punk is already in on round 2.' : 'A Leopard Punk comes in from the stock room on round 3.' } }); evc('heist:flip:fight:' + (loud ? 2 : 3)); }); }); }); }
  CA.holdOut = holdOut;
  /* Flip's special in the Hold only: Red Rag (a feint, then two hits; Guard 2+ on the feint breaks it) */
  try { var BSC = root.BOSSSPEC && BOSSSPEC.CFG; if (BSC && !BSC.n13flip) BSC.n13flip = { who: 'FLIP', col: '#d02a2a', col2: '#ffc0c0', pal: ['#fff0f0', '#ff6060', '#8a1010', '#ffb0b0', '#ff3030'], start: 20, turn: 26, dmg: 1.4,
      only: function (ctx) { return !!(ctx && ctx.caHold); },
      tellCard: { from: ['c_slouch'], id: 'bs_flip_t', n: 'Red Rag', t: 'charge', v: 0, ctr: 0 },
      spec: { from: ['c_snap'], id: 'bs_flip', n: 'Rag and Bone', t: 'atk', v: 6, hits: 2 },
      line: '\u201cWatch the rag, kid.\u201d', hint: 'It\u2019s a feint. End the turn with Guard 2+.', read: 'guardup', rn: 2,
      logTell: 'flicks the red rag in your face. It\u2019s a feint: end your turn with Guard 2 or more.', logRead: 'swings through the rag into your Guard.', broke: 'RAG TORN' };
    /* rel-6580 merge: flip-redraw (FFF_FLIPR) already set CFG.n13flip (his own f_* deck + clips, Red Rag Strike 5x2, Guard 3+), so the line above
       does not run. In the Hold only (ctx.caHold) Flip uses the approved Hold numbers on top of the redraw's cards/clips: Rag and Bone 6x2, Guard 2+. */
    else if (BSC && BSC.n13flip && !BSC.__caHold) { var FBASE = BSC.n13flip;
      var hold = function () { return Object.assign({}, FBASE, { spec: Object.assign({}, FBASE.spec, { n: 'Rag and Bone', v: 6, hits: 2 }), rn: 2,
        hint: 'It\u2019s a feint. End the turn with Guard 2+.', logTell: 'flicks the red rag in your face. It\u2019s a feint: end your turn with Guard 2 or more.', logRead: 'swings through the rag into your Guard.', broke: 'RAG TORN' }); };
      var FHOLD = hold();
      Object.defineProperty(BSC, 'n13flip', { configurable: true, enumerable: true, get: function () { try { var U = root.FFF_UI, c = U && U.ST && U.ST.story && U.ST.story.ctx; if (c && c.caHold) return FHOLD; } catch (e) {} return FBASE; }, set: function (v) { FBASE = v; FHOLD = hold(); } });
      BSC.__caHold = 1; } } catch (eB) { evc('err:bsflip:' + (eB && eB.message)); }
  /* the door fight: Nails' special swaps to Cheap Shot only in this fight (the lesson's drill, turned on Ryo) */
  try { var BSD = root.BOSSSPEC && BOSSSPEC.CFG; if (BSD && BSD.mb2_arcade && !BSD.__caDoor) { var NBASE = BSD.mb2_arcade;
      var NDOOR = CA.NDOOR = Object.assign({}, NBASE, { tellCard: { from: ['k_lean', 'c_slouch'], id: 'bs_nails_t', n: 'Not Looking', t: 'charge', v: 0, ctr: 0 },
        spec: { from: ['k_nail'], id: 'bs_nails', n: 'Cheap Shot', t: 'atk', v: 9, hits: 2 }, line: '\u201cNot looking. Not looking\u2026\u201d', hint: 'It\u2019s the drill. Don\u2019t attack this turn.', read: 'still', rn: 0,
        broke: 'CAUGHT LOOKING', logTell: 'looks away toward the door. It\u2019s the drill: don\u2019t take the bait.', logRead: 'turns back. Ryo never moved. The cheap shot hits air.' });
      Object.defineProperty(BSD, 'mb2_arcade', { configurable: true, enumerable: true, get: function () { try { var U = root.FFF_UI, c = U && U.ST && U.ST.story && U.ST.story.ctx; if (c && c.caDoor) { if (!c.caCS) { c.caCS = 1; evc('door:cheapshot'); } return NDOOR; } } catch (e) {} return NBASE; }, set: function (v) { NBASE = v; } });
      BSD.__caDoor = 1; } } catch (eD) { evc('err:bsdoor:' + (eD && eD.message)); }
  /* out of the Hold: the stock room, every Punk awake (ghost 1, clean 2, loud 3) */
  function stockOut() { var h = hs(); if (!hLive() || h.st !== 'out') { c2Go('arcade', [3482, 340, 0]); return; } doorScene(); }
  CA.stockOut = stockOut;
  function stockFight() { var h = hs(), n = h.gr === 'ghost' ? 1 : h.gr === 'clean' ? 2 : 3, g = []; for (var i = 0; i < n; i++) g.push('c2_punk');
    talk([['c2_punk', h.gr === 'ghost' ? 'You! Box thief!' : 'There! The box!'], ['aoi', 'Through them. Don\u2019t stop.']], function () { fight(g, false, { dg: 'c2', dgk: 'ca_stock_out', flv: 8, caStock: 1 }); evc('heist:stock:fight:' + n); }); }
  function doorScene() { var h = hs(); h.st = 'door'; sv(); qStep(QH, 3); evc('heist:door');
    c2Go('arcade', [3482, 360, 3]);
    later(900, function () { whenFree(function () { var b = W.c2n && W.c2n.boss; if (b) try { c2Face(W.ryo, b.x, b.y); } catch (e) {}
      talk([['', '<p class="dim">Nails is at his toll booth by the street door, where he always stands. He sees the three medallions in Ryo\u2019s hand. His own hand goes to his chest pocket.</p>'],
        ['mb2_arcade', 'Three. You went for the box.{p} {slow}You thought I\u2019d leave mine in a box?{/slow}'], ['aoi', 'We know where it is now.'],
        ['', '<p class="dim">The purple on his hands flares. He steps out from behind the counter.</p>'], ['mb2_arcade', '{slow}Everyone pays.{/slow} You first.']], function () {
          fight(['mb2_arcade'], false, { dg: 'c2', dgk: 'ca_nails_door', flv: 9, mini: 'mb2_arcade', caDoor: 1, joinIn: { id: 'c2_punk', round: 3, n: 1, nm: 'Leopard Punk', line: 'A Leopard Punk vaults the booth on round 3.' } }); evc('heist:door:fight'); }); }); }); }
  CA.doorScene = doorScene;
  /* fight results */
  if (typeof c2Back === 'function') { var cbH = c2Back; c2Back = function (win, st0) { var c = st0 && st0.ctx || {};
      if (!(c.caHold || c.caStock || c.caDoor)) return cbH.apply(this, arguments);
      try { W.c2busy = 0; var h = hs();
        if (!win || st0.escaped) { evc('heist:lost:' + (c.dgk || '')); later(600, function () { whenFree(function () { if (c.caHold) holdOut(); else if (c.caStock) stockFight(); else doorScene(); }); }); return; }
        if (c.caHold) { h.st = 'out'; h.flip = 1; sv(); evc('heist:flip:down'); later(700, function () { whenFree(function () { talk([['', '<p class="dim">Flip goes down. A wisp of purple leaves him, then sinks back in. He gets up, sits on his chair, and turns to face the wall with the others.</p>'], ['aoi', 'He\u2019s still under. They all are. Nails first.']], function () { P6.enterRoom('castock', [450, 300, 0]); later(900, function () { whenFree(stockFight); }); }); }); }); return; }
        if (c.caStock) { evc('heist:stock:down'); later(700, function () { whenFree(function () { talk([['aoi', 'Front door. He\u2019ll be waiting.']], doorScene); }); }); return; }
        if (c.caDoor) { doorWon(); return; } } catch (e) { evc('err:hback:' + (e && e.message)); } }; }
  function doorWon() { var h = hs(), s = st(), e = E(); h.st = 'done'; s.betray = 1; e.seal_arcade = 1; sv(); save(); evc('heist:nails:down');
    try { c2Smoke(W.ryo.x, W.ryo.y - 80); } catch (eS) {}
    later(800, function () { whenFree(function () {
      talk([['', '<p class="dim">The last hit knocks the purple out of him in one long wisp. Nails sits down hard against his own booth.</p>'],
        ['', '<p class="dim">Ryo takes the medallion from his inside chest pocket. Warm as a coal. The fourth.</p>'],
        ['mb2_arcade', '{quiet}I paid you. We were square.{/quiet}'], ['ryo', 'You paid me like a stranger.'], ['aoi', 'Four. All of them go to Genji.']], function () {
          try { qBanner('MEDALLION', 'NAILS\u2019 MEDALLION', 'The fourth. Taken at the door.'); } catch (eQ) {}
          later(1200, function () { try { bondAsk('c2_offer', function (L2) { var fin = function () { qClose(QH); evc('heist:done'); try { c2sLocksSync(); } catch (eL) {} };
            if (L2 && L2.length) talk(L2, fin); else fin(); }); } catch (eB) { evc('err:bond:' + (eB && eB.message)); qClose(QH); } }); }); }); }); }
  CA.doorWon = doorWon;
  /* bond c2_offer: the medallions Ryo is carrying */
  if (typeof BOND_Q === 'object' && typeof BOND_TXT === 'object') {
    BOND_Q.c2_offer = { q: '<b>Aoi asks</b><p>Four medallions in your pocket. Nails\u2019 box is empty. What do we do with them?</p>',
      o: { fierce: ['Straight to Genji. Tonight', 'Fierce'], strategic: ['Read the serials first. Then Genji', 'Strategic'], balanced: ['Genji. And then we wake those men in the Hold', 'Compassionate'] } };
    if (typeof BOND_MID === 'object') BOND_MID.c2_offer = 'strategic';
    var LDO = { fierce: [['{LEAD}', '{shout}Straight to Genji. Tonight.{/shout}', { hype: 1 }]], strategic: [['{LEAD}', '{brisk}Read the serials first. Then Genji.{/brisk}']], balanced: [['{LEAD}', '{slow}Genji. And then we wake those men in the Hold.{/slow}']] };
    var PTO = { fierce: { fierce: 'Before anyone else wants them.', strategic: 'Fast, then. The ledger comes too.', balanced: '{quiet}Fast is fine.{/quiet} We still owe those men.' },
      strategic: { fierce: 'Quick look. Then we move.', strategic: 'Serials against Tetsu\u2019s book. I\u2019ll hold the light.', balanced: 'Numbers first. People after.' },
      balanced: { fierce: 'Genji first. The rest follows.', strategic: 'Genji will know how.', balanced: '{quiet}We will. Every one of them.{/quiet}' } };
    var TO = { _mx: 1, _noReact: 1 }; ['fierce', 'strategic', 'balanced'].forEach(function (o) { TO[o] = {}; ['fierce', 'strategic', 'balanced'].forEach(function (q) { TO[o][q] = LDO[q].concat([['{PARTNER}', PTO[o][q]]]); }); }); BOND_TXT.c2_offer = TO; }
  /* markers */
  CA.TGT.heist = function (s) { if (!hLive()) return null; var h = hs(), r = room();
    if (h.st === '' || h.st === 'in') { if (r === 'castock') return T(QH, 'Back rooms', 450, 230, 'castock', 'Ginko arcade \u00b7 prize stock room');
      if (r === 'cahold') return T(QH, 'Nails\u2019 room', 450, 230, 'cahold', 'Nails\u2019 back rooms \u00b7 the Hold');
      if (r === 'nback') return T(QH, 'Box', 1305, 560, 'nback', 'Nails\u2019 back room \u00b7 the box');
      if (r === 'arcade') return T(QH, 'Stock door', NB_DOOR[0], NB_DOOR[1], 'arcade', 'Ginko arcade \u00b7 the side door'); return null; }
    if (h.st === 'took' && r === 'nback') return T(QH, 'Out', 800, 1060, 'nback', 'Nails\u2019 back room \u00b7 the way out');
    return null; };
  /* ================= S6: Genji - the four medallions + Tetsu's ledger; the decode (not Ban: Ban holds the door for whoever handed them out) ================= */
  function routeDone() { var e = E(); return CA.on() && !!(e.ca && e.ca.betray && e.ckSlip); }
  CA.routeDone = routeDone;
  var DECODE = CA.DECODE = [['kurogane', 'The slip is a route. Every medallion went up that Tower.'],
    ['kurogane', 'Each boss got his the same night Tetsu signed for it. Same hand on every line.'], ['aoi', 'Ban\u2019s?'],
    ['kurogane', 'No. Ban\u2019s mark is here too, a day after each one. He fetches. He holds doors.'],
    ['kurogane', 'Somebody else handed those medallions out. And met Tetsu on that roof to sign for them.'],
    ['ryo', 'Then Ban\u2019s keeping the door for him.'], ['kurogane', 'A year now. Whoever he is, he\u2019s up there tonight.']];
  function decode(L) { if (!Array.isArray(L)) return L; var a = -1, b = -1;
    L.forEach(function (ln, i) { var t = ln && String(ln[1] || ''); if (a < 0 && /The slip is a route|And the gray coat meets someone there/.test(t)) a = i; if (/Ban keeps the door|Ban Shigure keeps the Tower door/.test(t)) b = i; });
    if (a < 0 || b < a) { evc('decode:miss'); return L; } evc('decode:on'); return L.slice(0, a).concat(DECODE, L.slice(b + 1)); }
  CA.decode = decode;
  later(0, function () { if (typeof c2sFifth !== 'function' || c2sFifth.__ca) return; var f0 = c2sFifth;
    c2sFifth = function (pre) { if (!routeDone()) return f0.apply(this, arguments); var sc0 = scene;
      scene = function (a, L, cb) { scene = sc0; return sc0.call(this, a, decode(L), cb); };
      try { return f0.apply(this, arguments); } finally { if (scene !== sc0) scene = sc0; } };
    c2sFifth.__ca = 1; });
  /* the turn-in hears where Nails' own medallion came from (P4b only covers the old Toll) */
  later(0, function () { if (typeof c2sGenjiTurn !== 'function' || c2sGenjiTurn.__ca) return; var t0 = c2sGenjiTurn;
    c2sGenjiTurn = function () { var arc = false; try { var e = E(); arc = routeDone() && e.seal_arcade && !e.sealIn_arcade; } catch (e0) {}
      var r = t0.apply(this, arguments);
      try { if (r && arc) { r.lines = [['kurogane', 'Nails\u2019 medallion. He didn\u2019t hand this one over.'], ['ryo', 'He kept it on him. We took it at the door.'], ['kurogane', 'And the other three out of his box.{p} Good. A crew that only takes is just another coat.']].concat(r.lines || []); evc('genji:arcade'); } } catch (e1) {}
      return r; };
    c2sGenjiTurn.__ca = 1; });
  /* Tetsu after his office: no more "Jin owns the club" on this route */
  if (typeof ckTags === 'function') { var ckT0 = ckTags; ckTags = function () { var out = ckT0.apply(this, arguments);
      try { if (CA.on() && E().ca && E().ca.ledger && Array.isArray(out)) out.forEach(function (t) { if (t && t.key === 'back:punk') t.fn = function () { talk([['chinpira1', 'You\u2019ve got my book. Go read it.{p} {slow}You won\u2019t like the last page.{/slow}']]); evc('tetsu:after'); }; }); } catch (e) {}
      return out; }; }
