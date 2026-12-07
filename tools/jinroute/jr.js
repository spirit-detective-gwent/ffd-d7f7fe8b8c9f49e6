/* FFF_JR (jinroute): Jin's crew route on the Syndicate run (run_fac 'neo'), plan /workspace/jin-route-plan/JIN_ROUTE_PLAN.md v2 (Gōda first).
 * Beats: handshake -> Chip walks up -> Jin at Club Kitsune -> "Short Cup" (Izakaya Tanuki, 3 Hustlers) -> the Game Center card room (Ogata at the
 * staff door, Sit) -> Oicho-Kabu, five hands, hand 3 scripted (Jin's sleeve 7) -> the shadow replay with Aoi (House Rules granted here, not at the
 * handshake) -> Jin's briefing b0 "Gōda first" -> Gōda's five streets (stage 1 Hotel Row + West Side, stage 2 Udon + West Wall, stage 3 Bath Row with
 * Kaneda) under house-rule crews + collectors -> Kitsune-no-Yu, 9 crew rooms over the three bath maps, bond steps "Hot Water" -> Gōda (first boss,
 * tiers by fights lost in the base, never more than 3) -> the medallion -> "Report to Jin" (stop point). No stealth, no cones. House Rules UI untouched.
 * Wraps only; everything falls through off the Syndicate run. No always-on loops: the tick rides c2Frame at 10 Hz and only in a Jin-route room. */
(function () {
  try {
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || typeof c2Frame !== 'function' || typeof C2W === 'undefined' || !C2W) { try { ev('world:jr:skip'); } catch (e0) {} return; }
  var PI = Math.PI, U_ = -PI / 2, D_ = PI / 2, L_ = PI, R_ = 0;
  var JR = root.FFF_JR = { v: 1 };
  function evj(k) { try { ev('world:jr:' + k); } catch (e) {} }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evj('err:later:' + (e && e.message)); } }, ms); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function jinRun() { try { return on() && E().run_fac === 'neo'; } catch (e) { return false; } }
  JR.jinRun = jinRun;
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.ambT || W.opnOn || W.scr || W.c2busy || W.jrBusy || document.getElementById('nqsting')); }
  function talk(L, done) { W.dlg = true; scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  function whenFree(fn, n) { n = n || 0; if (!busy()) { try { fn(); } catch (e) { evj('err:free:' + (e && e.message)); } return; } later(n < 160 ? 250 : 1000, function () { whenFree(fn, n + 1); }); }
  function J() { var e = E(); if (!e.jr || typeof e.jr !== 'object') e.jr = { st: '', lost: 0, tk: {}, bq: {} }; if (!e.jr.tk) e.jr.tk = {}; if (!e.jr.bq) e.jr.bq = {}; return e.jr; }
  JR.J = J;
  function st() { return jinRun() ? (J().st || '') : ''; }
  function go(x) { J().st = x; sv(); evj('st:' + x); }
  JR.st = st; JR.go = go;
  function banner(a, b, c) { try { qBanner(a, b, c); } catch (e) {} }
  function lockIn(v) { if (v) { W.cut = true; W.path = []; if (W.ryo) W.ryo.v = 0; try { stickEnd(); } catch (e) {} } else W.cut = false; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function path() { var p = 'balanced'; try { p = c2Path(); } catch (e) {} return p === 'fierce' || p === 'strategic' ? p : 'balanced'; }
  function pp(o) { return o[path()] || o.balanced; }

  /* ---------------- 0. the cast: Chip (Jin's runner), Ogata (the door), Kanzaki (Jin's numbers man, the existing j6_kanzaki, promoted) ----------------
   * Sheets/portraits: tools/jinroute art (JR_ART) when baked in; otherwise the Syndicate Suit/Runner sheets they were promoted from. */
  var ART = root.JR_ART || {}, JR_PT = { jrchip: 1, jrogata: 1, jrkanzaki: 1 }; /* portraits/<id>_neutral.webp, generated in the Endo/Masa painterly style */
  function alias(id, base, k, nm, port) { try {
      ['walk', 'idle', 'map', 'fig', 'kn', 'hurt', 'run', 'sit', 'lie', 'smile'].forEach(function (s) { var own = ART[id + '_' + s]; if (own) IMG[id + '_' + s] = own; else if (IMG[base + '_' + s] && !IMG[id + '_' + s]) IMG[id + '_' + s] = IMG[base + '_' + s];
        if (typeof SHC !== 'undefined') { if (SHC[base + '_' + s] != null && SHC[id + '_' + s] == null) SHC[id + '_' + s] = SHC[base + '_' + s]; if (s === 'sit' && IMG[id + '_sit'] && SHC[id + '_sit'] == null) SHC[id + '_sit'] = 4; }
        if (typeof SHR !== 'undefined' && SHR[base + '_' + s] != null && SHR[id + '_' + s] == null) SHR[id + '_' + s] = SHR[base + '_' + s]; });
      if (typeof BW_IDS !== 'undefined') BW_IDS[id] = BW_IDS[base] || 1; if (typeof C2K !== 'undefined') C2K[id] = ART[id + '_walk'] ? (C2K.mb2_game || k || 1.15) : (k || C2K[base] || 1.15); /* own rig sheets share Jin's cell size and scale */ if (typeof NM !== 'undefined') NM[id] = nm;
      if (typeof PT !== 'undefined') PT[id] = IMG[id + '_fig'] ? id + '_fig' : (PT[base] || base + '_fig');
      if (typeof PT_PAINT !== 'undefined') { if (port && JR_PT[port]) { PT_PAINT[id] = port; if (typeof PT_HAS !== 'undefined') PT_HAS[port + '_neutral'] = 1; } else if (PT_PAINT[base]) PT_PAINT[id] = PT_PAINT[base]; }
      if (ART[id + '_walk'] && typeof SHC !== 'undefined') { var CO = { walk: 8, run: 8, idle: 4, kn: 4, hurt: 4, sit: 4 }; Object.keys(CO).forEach(function (q) { if (ART[id + '_' + q]) SHC[id + '_' + q] = CO[q]; }); }
    } catch (e) { evj('err:alias:' + id); } }
  alias('jr_chip', 'c2_suitR', 1.08, 'Chip', 'jrchip');
  alias('jr_ogata', 'c2_suit', 1.2, 'Ogata', 'jrogata');
  if (typeof NM !== 'undefined' && !NM.j6_kanzaki) NM.j6_kanzaki = 'Kanzaki';
  try { if (ART.j6_kanzaki_map) alias('j6_kanzaki', 'c2_suitR', null, 'Kanzaki', 'jrkanzaki'); } catch (eK) {}
  try { if (ART.mb2_game_sit) { IMG.mb2_game_sit = ART.mb2_game_sit; if (typeof SHC !== 'undefined') SHC.mb2_game_sit = 4; } } catch (eJ) {}
  var JIN = 'mb2_game', GODA = 'mb2_sento', HUS = 'c2_hustler', KANEDA = 'c2_doorman';
  if (typeof NM !== 'undefined' && !NM.c2_doorman) NM.c2_doorman = 'Kaneda';
  JR.CAST = { chip: 'jr_chip', ogata: 'jr_ogata', kanzaki: 'j6_kanzaki', jin: JIN, goda: GODA };

  /* ---------------- 1. the journal ---------------- */
  var Q = { meet: 'cq2_j_meet', cup: 'cq2_j_cup', table: 'cq2_j_table', goda: 'cq2_j_goda', bath: 'cq2_j_bath', report: 'cq2_j_report' };
  var QD = {};
  QD[Q.meet] = { n: 'A Seat for Earners', steps: ['Meet Jin outside Club Kitsune'], loc: 'Kitsune-Ch\u016b\u014d \u00b7 Club Kitsune' };
  QD[Q.cup] = { n: 'Short Cup', steps: ['Collect the \u00a560 cup at Izakaya Tanuki', 'Bring the cup to the Neon Game Center'], loc: 'Kitsune-Ch\u016b\u014d \u00b7 Izakaya Tanuki' };
  QD[Q.table] = { n: 'Jin\u2019s Table', steps: ['Take the staff door to the card room', 'Sit at Jin\u2019s table', 'Tell Aoi what you saw'], loc: 'Neon Game Center \u00b7 card room' };
  QD[Q.goda] = { n: 'G\u014dda First', steps: ['Take Hotel Row and West Side Street', 'Take Udon Corner and the West Wall', 'Take Bath Row'], loc: 'G\u014dda\u2019s streets' };
  QD[Q.bath] = { n: 'Steam Hours', steps: ['Get the stair key from Tome-baa', 'Free Mr. Hirata', 'Cut the PA', 'Hang Jin\u2019s amber lamp', 'Beat G\u014dda in the boiler room'], loc: 'Kitsune-no-Yu' };
  QD[Q.report] = { n: 'Report to Jin', steps: ['Take G\u014dda\u2019s medallion back to Jin at the Neon Game Center'], loc: 'Neon Game Center' };
  try { Object.keys(QD).forEach(function (id) { if (typeof C2Q !== 'undefined') C2Q[id] = { n: QD[id].n, steps: QD[id].steps }; if (typeof C2QLOC !== 'undefined') C2QLOC[id] = ['town', QD[id].loc]; }); } catch (eQ) {}
  function qOpen(id) { var s = S(); if (s.q[id] == null) s.q[id] = 0; SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = s.q[id] | 0; s.qa = id; SAVE.qa = id; SAVE.qTrack = ''; SAVE.qTrackPick = 0; sv(); evj('q:open:' + id); banner('NEW QUEST', QD[id].n, QD[id].steps[0]); }
  function qStep(id, n) { var s = S(); if (s.q[id] == null || s.q[id] === 9) return; s.q[id] = Math.max(s.q[id] | 0, n); SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = s.q[id]; sv(); evj('q:step:' + id + ':' + n); }
  function qClose(id) { var s = S(); if (s.q[id] == null || s.q[id] === 9) return; s.q[id] = 9; SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = 9; SAVE.journalLog = SAVE.journalLog || []; if (SAVE.journalLog.indexOf(QD[id].n) < 0) SAVE.journalLog.push(QD[id].n);
    if (s.qa === id) { s.qa = ''; SAVE.qa = ''; } sv(); evj('q:done:' + id); try { if (typeof window.c2QuestYen === 'function') window.c2QuestYen(id, QD[id].n); } catch (e) {} }
  JR.Q = Q; JR.qOpen = qOpen;

  /* ---------------- 2. House Rules moves to the learning scene; Ace waits for the final boss ---------------- */
  function hookOpn() { var O = root.FFF_OPN; if (!O || O.__jr || typeof O.grant !== 'function') return; O.__jr = 1; var g0 = O.grant;
    O.grant = function (k) { try { if (jinRun()) { if (k === 'house' && !J().learned) { evj('grant:held:house'); return false; } if (k === 'ace' && !J().aceOk) { evj('grant:held:ace'); return false; } } } catch (e) {} return g0.apply(this, arguments); }; }
  hookOpn();

  /* ---------------- 3. beat 1-2: the handshake starts the branch; Chip walks up ---------------- */
  function branch() { if (J().st) return; go('chip'); evj('branch'); later(2600, function () { whenFree(chipWalkUp); }); }
  try { if (root.FFF_FC) { FFF_FC.BRANCH = FFF_FC.BRANCH || {}; FFF_FC.BRANCH.neo = branch; } } catch (eB) {}
  var CHIP = null;
  function chipWalkUp() { if (st() !== 'chip' || room() !== 'town') return; var r = W.ryo; lockIn(true); W.jrBusy = 1;
    try { CHIP = c2Npc('jr_chip', r.x + 260, r.y + 30, L_); } catch (e) { CHIP = null; }
    var fin = function () { var L = [['jr_chip', 'You\u2019re the schoolboy who shook on it. Chip. I run for Jin.'], ['jr_chip', 'He does his round at Club Kitsune. He wants a look at you.'],
        ['ryo', 'A look.'], ['jr_chip', 'Jin doesn\u2019t buy anything he hasn\u2019t looked at. Come on.']].concat(pp({ fierce: [['ryo', 'He can look. Then we talk.']], strategic: [['aoi', 'Jin\u2019s crews hold the strip. We listen first.']], balanced: [['aoi', 'Stay close, Ryo.']] }));
      talk(L, function () { lockIn(false); W.jrBusy = 0; go('meet'); qOpen(Q.meet); if (CHIP) { c2Walk(CHIP, CLUB[0] + 60, CLUB[1] + 40, 170, function () { try { CHIP.el.remove(); } catch (e) {} CHIP = null; }); } }); };
    if (CHIP) c2Walk(CHIP, r.x + 56, r.y + 4, 150, function () { try { waddle(CHIP, 0, L_); } catch (e) {} fin(); }); else fin(); }
  JR.chipWalkUp = chipWalkUp;
  var CLUB = [3070, 1700], GCD = (C2W.doors.gamectr && C2W.doors.gamectr.at) || [3680, 1630], IZD = (C2W.doors.j6_izak && C2W.doors.j6_izak.at) || [4060, 1626];
  var MEET = null;
  function meetTick() { if (st() !== 'meet' || room() !== 'town' || busy()) { if (MEET && room() !== 'town') MEET = null; return; } var r = W.ryo;
    if (!MEET || !MEET.j.el.isConnected) { try { MEET = { j: c2Npc(JIN, CLUB[0] + 10, CLUB[1], D_), c: c2Npc('jr_chip', CLUB[0] + 70, CLUB[1] + 14, L_) }; } catch (e) { MEET = null; return; } }
    if (dist([r.x, r.y], [CLUB[0] + 10, CLUB[1] + 60]) > 130) return;
    lockIn(true); W.jrBusy = 1; try { waddle(MEET.j, 0, Math.atan2(r.y - MEET.j.y, r.x - MEET.j.x)); } catch (e) {}
    talk([['mb2_game', 'So this is the one. Hold still.'], ['', '<p class="dim">Jin walks a slow circle round Ryo, the way a man checks a used car.</p>'], ['mb2_game', 'Good hands. Bad shoes. You hit like you\u2019ve got somewhere to be.'],
      ['ryo', 'You wanted a look. You had one.'], ['mb2_game', 'I want earners. Earners do small jobs first.'], ['mb2_game', 'Izakaya Tanuki. Back room. Three of G\u014dda\u2019s Hustlers sit on my cup. Sixty yen.'],
      ['aoi', 'Sixty yen? That\u2019s it?'], ['mb2_game', '{slow}It\u2019s never the money, Warden girl. It\u2019s whose table it sits on.{/slow}'], ['mb2_game', 'Bring it to the Game Center. Not here. I don\u2019t do business where I drink.']],
      function () { lockIn(false); W.jrBusy = 0; qClose(Q.meet); go('cup'); qOpen(Q.cup); try { c2Walk(MEET.j, CLUB[0] + 10, CLUB[1] - 70, 120, function () { try { MEET.j.el.remove(); MEET.c.el.remove(); } catch (e) {} MEET = null; }); } catch (e) {} }); }

  /* ---------------- 4. beat 3: "Short Cup" in the Izakaya Tanuki back room ---------------- */
  var CUPM = [];
  function cupPop() { CUPM = []; if (st() !== 'cup' || J().cupWon) return; [[540, 600, D_], [640, 584, D_], [740, 600, D_]].forEach(function (p, i) { var s = foe(HUS, p[0], p[1], p[2], 'jr_cup_' + i); CUPM.push(s); });
    later(600, function () { whenFree(function () { if (room() !== 'izak' || J().cupIn) return; J().cupIn = 1; sv(); talk([['', '<p class="dim">The back-room curtain is tied open. Three Hustlers sit round a tin cup like it\u2019s a campfire.</p>'], ['aoi', 'That\u2019s the cup. Three of them.'], ['ryo', 'Walk up. Take it.']]); }); }); }
  function cupTick() { if (st() !== 'cup' || J().cupWon || busy()) return; var r = W.ryo, near = CUPM.some(function (s) { return s.el.isConnected && Math.hypot(s.x - r.x, s.y - r.y) < 70; }); if (!near) return;
    W.jrBusy = 1; talk([['c2_hustler', 'Jin\u2019s errand boy. G\u014dda says the cup stays.'], ['ryo', 'G\u014dda can come and get it.']], function () { W.jrBusy = 0;
      startFight(CUPM.map(function () { return HUS; }), { jrk: 'cup', dgks: ['jr_cup_0', 'jr_cup_1', 'jr_cup_2'], c2pos: CUPM.map(function (s) { return [HUS, s.x, s.y]; }) }, 5); }); }
  function cupWon() { J().cupWon = 1; sv(); CUPM.forEach(function (s) { try { s.el.remove(); } catch (e) {} }); CUPM = [];
    whenFree(function () { talk([['', '<p class="dim">Ryo lifts the cup off the table. Six ten-yen coins rattle in it.</p>'], ['aoi', 'Sixty yen. Jin sent us across town for sixty yen.'], ['ryo', 'He sent us to see if we\u2019d come back with it.']],
      function () { qStep(Q.cup, 1); banner('SHORT CUP', 'Bring the cup to the Neon Game Center', 'Jin is waiting'); go('gc'); }); }); }

  /* ---------------- 5. beats 4-6: the card room, Oicho-Kabu, the shadow replay ---------------- */
  var P6 = root.FFF_S2P6;
  try { if (P6 && P6.OPEN) { var op0 = P6.OPEN.gccard; P6.OPEN.gccard = function () { if (jinRun()) return ['gc', 'table', 'learn', 'b0'].indexOf(st()) >= 0 || !!J().learned; return op0 ? op0.apply(this, arguments) : false; }; } } catch (eO) {}
  var CARD = null; /* the card-room cast */
  var SEAT = { W: [330, 520], E: [670, 520], S: [500, 650], door: [440, 300] };
  try { var GCC = INT[C2R.gccard]; if (GCC && !GCC._jr) { GCC._jr = 1; GCC.spots.push({ id: 'jr_sit', r: [600, 470, 700, 580], at: [670, 600], face: 3, lab: 'Sit' }); } } catch (eSp) {}
  function gcPop() { var k = room(); if (k === 'gc' && st() === 'gc') { try { var o = c2Npc('jr_ogata', 1110, 260, D_); o.el.classList.add('jrnpc'); } catch (e) {}
      later(500, function () { whenFree(function () { if (room() !== 'gc' || J().gcIn) return; J().gcIn = 1; sv(); talk([['jr_ogata', 'Ogata. I keep the door.'], ['jr_ogata', 'That the cup? Then you\u2019re expected. Staff door. Don\u2019t touch the cabinets on the way.']], function () { qClose(Q.cup); go('table'); qOpen(Q.table); }); }); }); }
    if (k === 'gccard' && (st() === 'table' || st() === 'learn' || st() === 'b0')) { CARD = {};
      try { CARD.jin = sitNpc(JIN, SEAT.W[0], SEAT.W[1], R_); CARD.og = c2Npc('jr_ogata', SEAT.S[0] + 40, SEAT.S[1] + 50, U_); CARD.kz = c2Npc('j6_kanzaki', 790, 380, L_); } catch (e) { evj('err:cardpop:' + (e && e.message)); }
      if (st() === 'table') qStep(Q.table, 1); } }
  function sitNpc(id, x, y, fa) { var s = c2Npc(id, x, y, fa); s.el.classList.add('jrnpc'); var sk = id + '_sit';
    try { if (IMG[sk] && typeof celLoop === 'function') { var row = Math.cos(fa) > 0.5 ? 2 : Math.cos(fa) < -0.5 ? 1 : Math.sin(fa) < 0 ? 3 : 0; celLoop(s, sk, row, { ms: 700 }); s.jrSit = 1; } } catch (e) {} return s; }
  function sitDown() { if (st() !== 'table' || busy()) return; var r = W.ryo; lockIn(true); W.jrBusy = 1; evj('sit');
    c2Walk(r, SEAT.E[0], SEAT.E[1] + 10, 140, function () { try { waddle(r, 0, L_); if (IMG.ryo_sit && typeof celLoop === 'function') { celLoop(r, 'ryo_sit', 1, { ms: 700 }); r.jrSit = 1; } } catch (e) {}
      talk([['mb2_game', 'Sit. Oicho-Kabu. You know it?'], ['ryo', 'Cards. Add them up. Nine wins.'], ['mb2_game', 'Close to nine wins. Ties push. Your cup is your stake: sixty. Five hands.'], ['mb2_game', '{quiet}Your own money stays in your pocket. I\u2019m not here to rob schoolboys.{/quiet}']],
        function () { kabu(function (res) { J().kabu = res; sv(); afterKabu(); }); }); }); }
  JR.sitDown = sitDown;
  function standUp() { var r = W.ryo; try { if (r.jrSit) { r.jrSit = 0; if (typeof celStop === 'function') celStop(r); else if (r.loop) r.loop = null; waddle(r, 0, L_); } } catch (e) {} }
  /* Aoi has no _map sheet, so c2Npc would request /undefined: use her walk sheet like the rest of the game does */
  function aoiNpc(x, y, fa) { if (IMG.aoi_map) return c2Npc('aoi', x, y, fa); var q = intSprite('aoi_walk', SPH * (C2K.aoi || 1.15), 'c2npc'); q.el.dataset.cel = 1; q.el.dataset.who = 'aoi'; q.x = x; q.y = y; place(q, 0); waddle(q, 0, fa); return q; }
  function afterKabu() { var res = J().kabu || {}; standUp(); W.jrBusy = 1;
    talk([['mb2_game', res.purse > 60 ? 'You walk away up. Lucky hands.' : res.purse < 60 ? 'Down. The cup comes back to me. Don\u2019t sulk.' : 'Even. Boring. Safe.'], ['mb2_game', 'Ogata, walk him out. I\u2019ve got numbers with Kanzaki.'],
      ['', '<p class="dim">Hand three keeps playing behind Ryo\u2019s eyes. A one, a one. Then a seven that wasn\u2019t in the deal.</p>'], ['ryo', '{quiet}His sleeve.{/quiet}']], function () {
      qStep(Q.table, 2); go('learn'); lockIn(true);
      var aoi = null; try { aoi = aoiNpc(SEAT.door[0], SEAT.door[1], D_); } catch (e) {}
      talk([['aoi', 'You went quiet at the third hand.'], ['ryo', 'Jin had two ones. Then he had a nine.'], ['aoi', 'Show me. Slowly.']], function () {
        shadow(function () { try { if (aoi) aoi.el.remove(); } catch (e) {} J().learned = 1; sv(); var ok = false; try { ok = !!(root.FFF_OPN && FFF_OPN.grant('house', true)); } catch (e) {} evj('house:' + (ok ? 1 : 0));
          newMove(function () { qClose(Q.table); briefing(); }); }); }); }); }
  /* Oicho-Kabu: heads-up, Jin deals. Value = sum mod 10. Kuppin (9-1) / Shippin (4-1) on the first two win outright. Arashi (three of a kind) pays 3x, three 3s 5x. Ties push. */
  function kcss() { if (document.getElementById('jrcss')) return; var s = document.createElement('style'); s.id = 'jrcss'; s.textContent = [
    '#jrKabu{position:fixed;inset:0;z-index:4600;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,rgba(20,60,36,.96),rgba(6,10,8,.97) 70%);font:700 14px/1.3 system-ui,sans-serif;color:#f4ead2;touch-action:manipulation}',
    '#jrKabu .ttl{font:900 20px/1 "Noto Serif CJK JP",serif;letter-spacing:.12em;color:#ffd27a;margin-bottom:6px}#jrKabu .sub{font-size:12px;color:#cfe3d0;opacity:.85;margin-bottom:10px}',
    '#jrKabu .row{display:flex;gap:8px;min-height:96px;align-items:center;margin:6px 0}#jrKabu .who{font-size:12px;letter-spacing:.2em;color:#9fd8b0;text-transform:uppercase}',
    '.jrc{width:58px;height:86px;border-radius:7px;background:linear-gradient(#fbf4e2,#e8dcc0);color:#1c1410;display:flex;align-items:center;justify-content:center;font:900 34px/1 Georgia,serif;box-shadow:0 3px 0 #6a5a3a,0 5px 10px rgba(0,0,0,.5);position:relative;animation:jrDeal .28s ease-out}',
    '.jrc.b{background:repeating-linear-gradient(45deg,#7a1424 0 6px,#5a0e1a 6px 12px);color:transparent}.jrc.slv{animation:jrSlv .9s cubic-bezier(.2,.8,.2,1)}.jrc.glow{box-shadow:0 0 0 3px #ffb02a,0 0 18px #ffb02a}',
    '@keyframes jrDeal{0%{transform:translateY(-40px) rotate(-8deg);opacity:0}100%{transform:none;opacity:1}}@keyframes jrSlv{0%{transform:translate(-120px,40px) rotate(-30deg) scale(.6);opacity:0}60%{opacity:1}100%{transform:none}}',
    '#jrKabu .tot{font:900 22px/1 system-ui;color:#fff;min-width:40px;text-align:center}#jrKabu .msg{min-height:40px;margin:8px 16px;text-align:center;color:#ffe9b8}',
    '#jrKabu .bt{display:flex;gap:10px;margin-top:8px;flex-wrap:wrap;justify-content:center}#jrKabu button{font:800 15px/1 system-ui;padding:12px 16px;border-radius:12px;border:0;background:#f2e2bc;color:#2a1a10;box-shadow:0 3px 0 #6a4a2a}#jrKabu button.hot{background:#ffb02a}',
    '#jrKabu .purse{position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);right:14px;font:800 13px/1 system-ui;background:rgba(0,0,0,.4);padding:7px 10px;border-radius:10px}#jrKabu .hn{position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);left:14px;font:800 13px/1 system-ui;background:rgba(0,0,0,.4);padding:7px 10px;border-radius:10px}',
    '#jrShadow{position:fixed;inset:0;z-index:4600;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(6,6,14,.9);color:#f4ead2;font:700 14px/1.35 system-ui,sans-serif}',
    '#jrShadow .fig{width:200px;height:214px;position:relative;margin-bottom:6px;overflow:hidden}',
    '#jrShadow .jf{position:absolute;left:0;top:0;width:200px;height:214px;filter:brightness(.1) saturate(.4) contrast(1.2) drop-shadow(0 0 1.5px #ffb02a) drop-shadow(0 0 12px rgba(255,176,64,.35))}',
    '#jrShadow .jf canvas{position:absolute;left:0;top:0;width:195px;height:218px}',
    '#jrShadow .jarm{position:absolute;transform-origin:50% 8%;animation:jrIdle 2.2s ease-in-out infinite alternate}#jrShadow .jarm canvas{position:static!important;width:100%!important;height:100%!important}',
    '#jrShadow .fig.drop .jarm{animation:none;transform:translate(-30px,30px) rotate(38deg);transition:transform .9s cubic-bezier(.4,0,.2,1)}',
    '#jrShadow .fig.up .jarm{animation:none;transform:translate(10px,-14px) rotate(-20deg);transition:transform .55s cubic-bezier(.2,.8,.2,1)}@keyframes jrIdle{0%{transform:rotate(1deg)}100%{transform:rotate(-2deg)}}',
    '#jrShadow .felt{position:absolute;left:0;right:0;top:172px;height:60px;background:linear-gradient(#0b2a1b,#040e08);border-top:2px solid #14502f;box-shadow:0 -6px 14px rgba(0,0,0,.6)}',
    '#jrShadow .cuff7{position:absolute;left:150px;top:118px;width:28px;height:42px;font:900 24px/42px Georgia,serif;color:#1c1410;text-align:center;font-style:normal;border-radius:4px;background:linear-gradient(#fbf4e2,#e8dcc0);opacity:0;box-shadow:0 0 0 2px #ffb02a,0 0 16px #ffb02a;z-index:3}#jrShadow .fig.up .cuff7{opacity:1;transition:opacity .25s .35s}',
    '#jrShadow .cap{margin:10px 22px;text-align:center;min-height:40px;color:#ffe9b8}#jrShadow .row{display:flex;gap:10px}#jrShadow .tap{outline:3px dashed #ffb02a;outline-offset:3px;animation:jrPulse .7s ease-in-out infinite alternate}@keyframes jrPulse{100%{transform:translateY(-6px)}}',
    '#jrShadow .done{opacity:.35;outline:0;animation:none}',
    '#jrMove{position:fixed;inset:0;z-index:4700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:radial-gradient(circle at 50% 42%,rgba(255,176,64,.55),rgba(4,4,10,.94) 62%);color:#f4ead2;text-align:center;font:700 14px/1.35 system-ui,sans-serif;opacity:0;transition:opacity .35s}#jrMove.on{opacity:1}',
    '#jrMove b{font:900 13px/1 system-ui;letter-spacing:.3em;color:#ffd27a}#jrMove h2{margin:4px 0;font:900 30px/1.05 "Noto Serif CJK JP",serif}#jrMove i{font-style:normal;opacity:.85;max-width:300px}',
    '.jrrule{position:absolute;z-index:2950;pointer-events:none;transform:translate(-50%,-100%);display:flex;align-items:center;gap:6px;white-space:nowrap;padding:6px 10px 6px 7px;border-radius:9px;background:#14121c;color:#fff;font:900 15px/1 system-ui,sans-serif;letter-spacing:.06em;box-shadow:0 0 0 2px #ffd27a,0 4px 10px rgba(0,0,0,.6)}',
    '.jrrule u{text-decoration:none;display:inline-flex;width:20px;height:26px;border-radius:4px;background:#f2e2bc;color:#8a1020;align-items:center;justify-content:center;font:900 13px/1 Georgia,serif;box-shadow:inset 0 0 0 1.5px #6a4a2a}',
    '.jrrule.FM{box-shadow:0 0 0 2px #ff7a3a,0 4px 10px rgba(0,0,0,.6)}.jrrule.TC{box-shadow:0 0 0 2px #7ad0ff,0 4px 10px rgba(0,0,0,.6)}.jrrule.HR{box-shadow:0 0 0 2px #ffd27a,0 4px 10px rgba(0,0,0,.6)}.jrrule.DH{box-shadow:0 0 0 2px #b88aff,0 4px 10px rgba(0,0,0,.6)}',
    '.jrbang{position:absolute;z-index:2960;pointer-events:none;transform:translate(-50%,-100%);font:900 26px/1 system-ui;color:#ffd23a;text-shadow:0 2px 0 #000,0 0 8px #000;animation:jrBang .5s ease-out}@keyframes jrBang{0%{transform:translate(-50%,-60%) scale(.4)}70%{transform:translate(-50%,-100%) scale(1.3)}100%{transform:translate(-50%,-100%)}}',
    '.jrsay{position:absolute;z-index:2960;pointer-events:none;transform:translate(-50%,-100%);white-space:nowrap;padding:5px 9px;border-radius:10px;background:rgba(250,244,230,.95);color:#2a211c;font:700 12px/1.1 system-ui,sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.5)}',
    '#jrChip{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 134px);z-index:420;pointer-events:none;font:800 12px/1 system-ui,sans-serif;color:#f4ead2;background:linear-gradient(#3a2a12,#1e160a);border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(255,200,120,.45);padding:6px 9px;display:none}#jrChip.on{display:block}'
  ].join('\n'); document.head.appendChild(s); }
  JR.css = kcss;
  function kv(c) { return c.reduce(function (a, b) { return a + b; }, 0) % 10; }
  function kd() { return 1 + Math.floor(Math.random() * 10); }
  function cardEl(v, back, cls) { var d = document.createElement('div'); d.className = 'jrc' + (back ? ' b' : '') + (cls ? ' ' + cls : ''); d.textContent = back ? '' : String(v === 10 ? 0 : v); return d; }
  function kabu(done) { kcss(); W.dlg = true; var o = document.createElement('div'); o.id = 'jrKabu'; document.body.appendChild(o); var purse = 60, hand = 0, bet = 10, LOG = [];
    function payout(me) { if (me.length === 3 && me[0] === me[1] && me[1] === me[2]) return me[0] === 3 ? 5 : 3; return 1; }
    function draw() { o.innerHTML = '<div class="hn">Hand ' + Math.min(5, hand + 1) + ' / 5</div><div class="purse">Cup \u00a5' + purse + '</div><div class="ttl">OICHO-KABU</div><div class="sub">Close to nine wins. Ties push. Jin deals.</div>' +
        '<div class="who">Jin</div><div class="row jn"></div><div class="tot jt"></div><div class="msg"></div><div class="who">Ryo</div><div class="row me"></div><div class="tot mt"></div><div class="bt"></div>'; }
    function btns(L) { var b = o.querySelector('.bt'); b.innerHTML = ''; L.forEach(function (q) { var e = document.createElement('button'); e.textContent = q[0]; if (q[2]) e.className = 'hot'; e.dataset.jr = q[3] || q[0]; e.onclick = function () { try { sfx('tick'); } catch (x) {} q[1](); }; b.appendChild(e); }); }
    function msg(t) { o.querySelector('.msg').innerHTML = t; }
    function bets() { draw(); if (hand >= 5 || purse <= 0 && hand !== 2) { finish(); return; } var free = purse <= 0 && hand === 2; msg(free ? 'You\u2019re out of cup. This one\u2019s on the house.' : 'Your bet?');
      btns(free ? [['Play', function () { bet = 0; deal(); }, 1, 'play']] : [5, 10, 20].filter(function (v) { return v <= purse; }).map(function (v) { return ['\u00a5' + v, function () { bet = v; deal(); }, v === 10, 'b' + v]; })); }
    function deal() { var scripted = hand === 2, me = scripted ? [5, 3] : [kd(), kd()], jn = scripted ? [1, 1] : [kd(), kd()]; var meR = o.querySelector('.me'), jnR = o.querySelector('.jn'); meR.innerHTML = ''; jnR.innerHTML = '';
      me.forEach(function (v) { meR.appendChild(cardEl(v)); }); jnR.appendChild(cardEl(jn[0])); jnR.appendChild(cardEl(0, true)); o.querySelector('.mt').textContent = kv(me); msg('Draw a third, or stand?' + (scripted ? '' : ''));
      var stand = function () { reveal(me, jn, scripted); }; var hit = function () { me.push(kd()); meR.appendChild(cardEl(me[2])); o.querySelector('.mt').textContent = kv(me); later(450, stand); };
      if (kv(me) <= 6 && !scripted) btns([['Draw', hit, 0, 'draw'], ['Stand', stand, 1, 'stand']]); else btns([['Stand', stand, 1, 'stand']]); }
    function reveal(me, jn, scripted) { btns([]); var jnR = o.querySelector('.jn'); jnR.innerHTML = ''; jn.forEach(function (v) { jnR.appendChild(cardEl(v)); }); o.querySelector('.jt').textContent = kv(jn);
      var jinDraw = scripted ? 7 : (kv(jn) <= 5 ? kd() : null);
      var settle = function () { var a = kv(me), b = kv(jn), r, p = payout(me), k1 = me.length === 2 && ((me[0] === 9 && me[1] === 1) || (me[0] === 4 && me[1] === 1));
        if (k1) r = 'win'; else if (a > b) r = 'win'; else if (a === b) r = 'push'; else r = 'lose';
        if (r === 'win') purse = Math.min(120, purse + bet * p); else if (r === 'lose') purse = Math.max(0, purse - bet); LOG.push(r); hand++;
        msg((r === 'win' ? 'Ryo wins' + (p > 1 ? ' (Arashi! ' + p + 'x)' : '') : r === 'push' ? 'Tie. It pushes.' : 'Jin takes it.') + (scripted ? '<br><span style="color:#ffb02a">\u2026where did that seven come from?</span>' : ''));
        o.querySelector('.purse').textContent = 'Cup \u00a5' + purse; evj('kabu:h' + hand + ':' + r + ':' + a + '-' + b); btns([[hand >= 5 ? 'Done' : 'Next hand', bets, 1, 'next']]); };
      if (jinDraw == null) { later(500, settle); return; }
      later(scripted ? 900 : 500, function () { jn.push(jinDraw); var c = cardEl(jinDraw, false, scripted ? 'slv glow' : ''); jnR.appendChild(c); o.querySelector('.jt').textContent = kv(jn); if (scripted) { J().slip = 1; evj('kabu:slip'); try { sfx('tick'); } catch (e) {} } later(scripted ? 1100 : 450, settle); }); }
    function finish() { o.remove(); W.dlg = false; evj('kabu:done:' + purse); done({ purse: purse, log: LOG }); }
    bets(); JR.kabuEl = o; }
  JR.kabu = kabu;
  /* the shadow replay (Option 1): the hand-3 cards replay slow with a shadow Jin, then a three-tap practice */
  /* Jin's silhouette for the shadow replay: his own seated sheet (front frame), dark-tinted and rim-lit by CSS; his far arm is cut out of the sheet and moves on its own (hand drops under the felt, comes up with the seven) */
  function jinSil(host) { var u = IMG.mb2_game_sit; if (!u) return; var im = new Image(); im.onload = function () { try {
      var CW = 208, CH = 272, X0 = 40, Y0 = 70, SW = 130, SH = 145, AX = 122, AY = 124, AW = 36, AH = 56, K = 1.5;
      var b = document.createElement('canvas'); b.width = SW; b.height = SH; var g = b.getContext('2d'); g.drawImage(im, X0, Y0, SW, SH, 0, 0, SW, SH); g.clearRect(AX - X0, AY - Y0, AW, AH);
      var a = document.createElement('canvas'); a.width = AW; a.height = AH; a.getContext('2d').drawImage(im, AX, AY, AW, AH, 0, 0, AW, AH);
      b.style.cssText = 'left:0;top:0;width:' + SW * K + 'px;height:' + SH * K + 'px'; host.appendChild(b);
      var w = document.createElement('div'); w.className = 'jarm'; w.style.cssText = 'left:' + (AX - X0) * K + 'px;top:' + (AY - Y0) * K + 'px;width:' + AW * K + 'px;height:' + AH * K + 'px'; w.appendChild(a); host.appendChild(w); } catch (e) { evj('err:jinsil'); } }; im.src = u; }
  function shadow(done) { kcss(); W.dlg = true; var o = document.createElement('div'); o.id = 'jrShadow';
    o.innerHTML = '<div class="fig"><div class="jf"></div><div class="felt"></div><i class="cuff7">7</i></div><div class="row"></div><div class="cap"></div>'; document.body.appendChild(o); var row = o.querySelector('.row'), cap = o.querySelector('.cap'), fg = o.querySelector('.fig'); jinSil(o.querySelector('.jf'));
    var steps = [['A one.', 1], ['Another one. Two. Bad hand.', 1], ['His left hand drops under the felt\u2026', 0], ['\u2026and a seven comes up off his cuff. Nine.', 7]], i = 0;
    function nx() { if (i >= steps.length) { practice(); return; } var s = steps[i++]; cap.textContent = s[0]; if (i === 3) { fg.classList.remove('up'); fg.classList.add('drop'); } if (i === 4) { fg.classList.remove('drop'); fg.classList.add('up'); } if (s[1]) row.appendChild(cardEl(s[1], false, s[1] === 7 ? 'slv glow' : '')); later(1300, nx); }
    function practice() { cap.innerHTML = 'Aoi: <b>Your turn.</b> Tap the cards in his order: the one, the one, then the sleeve.'; row.innerHTML = ''; var vals = [1, 1, 7], n = 0;
      vals.forEach(function (v, k) { var c = cardEl(v); c.dataset.jrtap = k; if (k === 0) c.classList.add('tap'); c.onclick = function () { if (+c.dataset.jrtap !== n) return; try { sfx('tick'); } catch (e) {} c.classList.remove('tap'); c.classList.add('done'); n++;
        var nxc = row.children[n]; if (nxc) nxc.classList.add('tap'); evj('shadow:tap:' + n); if (n === 3) { cap.innerHTML = 'Aoi: <b>That\u2019s a house rule.</b> The house always has one more card than you think.'; later(1500, function () { o.querySelectorAll('canvas').forEach(function (c) { c.width = c.height = 1; }); o.remove(); W.dlg = false; evj('shadow:done'); done(); }); } }; row.appendChild(c); }); }
    nx(); evj('shadow:start'); }
  JR.shadow = shadow;
  function newMove(done) { kcss(); var nm = 'House Rules'; try { nm = (root.FFF_OPN && FFF_OPN.name && FFF_OPN.name('house')) || nm; } catch (e) {}
    var o = document.createElement('div'); o.id = 'jrMove'; o.innerHTML = '<b>NEW MOVE</b><h2>' + nm + '</h2><i>Jin\u2019s skill, learned at his own table. Pick the house rule before a fight.</i><i style="margin-top:14px;font-size:12px;opacity:.6">Tap to continue</i>';
    document.body.appendChild(o); void o.offsetWidth; o.classList.add('on'); W.dlg = true; evj('newmove'); try { AU.play('pickup', { gain: 0.6 }); } catch (e) {}
    var closed = 0; function cl() { if (closed) return; closed = 1; o.classList.remove('on'); later(380, function () { o.remove(); W.dlg = false; done(); }); } o.onclick = cl; later(6000, cl); }
  /* beat 7: Jin's briefing b0 - "Gōda first" */
  function briefing() { go('b0'); lockIn(true);
    talk([['jr_ogata', 'Boss wants you back at the table.'], ['mb2_game', 'You watched my hands. Good. Everyone at this table watches my hands. Nobody says anything.'], ['mb2_game', '{slow}That\u2019s a house rule.{/slow}'],
      ['mb2_game', 'G\u014dda first. The old man holds the west side. Five streets and a bathhouse full of shops he squeezed empty.'], ['mb2_game', 'Empty shops are rooms. Rooms take cabinets. You take his streets, I fill them.'],
      ['j6_kanzaki', 'His crews post a rule on every corner. Read the card over their heads before you walk in.'], ['mb2_game', 'Hotel Row and West Side Street first. Then the far ones. Then Bath Row and his door man.'],
      ['aoi', '{quiet}And the shopkeepers?{/quiet}'], ['mb2_game', 'They\u2019ll have a new landlord. Go.']], function () { lockIn(false); W.jrBusy = 0; go('gs'); qOpen(Q.goda); }); }
  JR.briefing = briefing;

  /* ---------------- 6. house-rule crews + collectors (new, reusable): rule card over the crew; contact ~44 px; one collector per beaten crew ---------------- */
  var RULE = { FM: ['FIRST MOVE', 'F'], TC: ['THIRD CHAIR', '3'], HR: ['HIGH ROLLER', 'H'], DH: ['DRY HAND', 'D'] };
  JR.RULE = RULE;
  function foe(id, x, y, fa, key, k) { var s = intSprite(id + '_map', SPH * (k || (typeof C2K !== 'undefined' && C2K[id]) || 1.15), 'dgfoe'); s.el.classList.add('foe', 'actor', 'jrfoe'); s.el.dataset.jr = key; s.x = x; s.y = y; place(s, 0); waddle(s, 0, fa == null ? D_ : fa); s.jrKey = key; s.jrId = id; return s; }
  function startFight(ids, o, lv) { o = o || {}; var ctx = { dg: 'c2', dgk: (o.dgks || ['jr'])[0], dgks: o.dgks || [], dgm: o.dgm || (W.inside && W.inside.id), jrk: o.jrk, jr: o.jr || {}, c2pos: o.c2pos, freeOpen: 0 };
    if (o.rule === 'FM') ctx.foeOpen = 1;
    if (o.rule === 'TC' && ids.length < 3) ctx.joinIn = { id: o.joinId || HUS, round: 2, n: 1, nm: (typeof NM !== 'undefined' && NM[o.joinId || HUS]) || 'Hustler', line: 'THIRD CHAIR: another man pulls up a chair.' };
    if (o.rule === 'DH') ctx.jrDry = 1;
    if (o.foeOpen) ctx.foeOpen = 1; if (o.joinIn) ctx.joinIn = o.joinIn;
    var L = (lv || 5) + (o.rule === 'HR' ? 1 : 0); ctx.flv = L; W.fLv = L; if (o.toughHp) ctx.toughHp = o.toughHp;
    ids = ids.slice(0, 3); if (ctx.joinIn && ids.length + (ctx.joinIn.n || 1) > 3) delete ctx.joinIn; /* never more than 3, reinforcements counted */
    W.dgFight = { key: ctx.dgk, id: ids[0] }; evj('fight:' + (o.jrk || '?') + ':' + ids.length + ':' + (o.rule || '-') + ':lv' + L); fight(ids, !!o.boss, ctx); }
  JR.startFight = startFight;
  /* the rooms: Gōda's five streets (own keys, the goda-arc street art + battle stages) and the three bath maps */
  var STREETS = {
    hr: { name: 'Hotel Row', stage: 1, crews: [
      { id: 'A', rule: 'FM', men: [[360, 1040], [410, 1020]], doors: [[300, 270], [300, 1280]] },
      { id: 'B', rule: 'TC', men: [[200, 730], [250, 750]], doors: [[300, 270], [300, 1280]] },
      { id: 'C', rule: 'FM', men: [[330, 380], [400, 400]], doors: [[300, 270], [300, 1280]] }] },
    wc: { name: 'West Side Street', stage: 1, crews: [
      { id: 'A', rule: 'FM', men: [[210, 1250], [250, 1230]], doors: [[300, 1480], [300, 130], [412, 765]] },
      { id: 'B', rule: 'TC', men: [[385, 930], [400, 905]], doors: [[300, 1480], [300, 130], [412, 765]] },
      { id: 'C', rule: 'FM', men: [[220, 560], [260, 540]], doors: [[300, 1480], [300, 130], [412, 765]] }] },
    ud: { name: 'Udon Corner', stage: 2, crews: [
      { id: 'A', rule: 'DH', men: [[330, 840], [375, 820]], doors: [[300, 1160], [300, 140]] },
      { id: 'B', rule: 'HR', men: [[300, 330]], lead: 1, doors: [[300, 1160], [300, 140]] }] },
    ww: { name: 'The West Wall', stage: 2, crews: [
      { id: 'A', rule: 'DH', men: [[170, 1210], [205, 1180]], doors: [[320, 1460], [320, 240], [490, 1250]] },
      { id: 'B', rule: 'FM', men: [[170, 880], [215, 850], [180, 820]], doors: [[320, 1460], [320, 240], [490, 1250]] },
      { id: 'C', rule: 'TC', men: [[400, 540], [445, 520]], doors: [[320, 1460], [320, 240], [490, 1250]] }] },
    bt: { name: 'Bath Row', stage: 3, crews: [
      { id: 'A', rule: 'FM', men: [[200, 1030], [240, 1010]], doors: [[300, 1380], [452, 300]] },
      { id: 'B', rule: 'TC', men: [[380, 720], [420, 700]], doors: [[300, 1380], [452, 300]] },
      { id: 'C', rule: 'DH', men: [[210, 420], [390, 420]], doors: [[300, 1380], [452, 300]] },
      { id: 'K', rule: 'HR', men: [[300, 300, KANEDA]], lead: 1, noColl: 1, after: 'C', doors: [] }] } };
  var BATH = {
    sento: { name: 'Kitsune-no-Yu \u00b7 bath side', crews: [
      { id: 'gen', nm: 'Genkan', rule: 'FM', men: [[520, 1150], [600, 1130]], doors: [[860, 1100]] },
      { id: 'chg', nm: 'Changing room', rule: 'TC', men: [[1000, 1090], [1090, 1110]], doors: [[1600, 1100]] },
      { id: 'hall', nm: 'Bath hall', rule: 'DH', men: [[1880, 1250], [1960, 1230]], doors: [[1640, 620]] },
      { id: 'tub', nm: 'Bath hall, tub edge', rule: 'TC', men: [[2080, 700], [1990, 660]], doors: [[1640, 1100]] },
      { id: 'stm', nm: 'Steam corridor', rule: 'FM', men: [[1300, 470], [1380, 450]], doors: [[1600, 620]] }] },
    sentoU: { name: 'Kitsune-no-Yu \u00b7 staff side', crews: [
      { id: 'lau', nm: 'Laundry', rule: 'DH', men: [[260, 1090], [330, 1120]], doors: [[1240, 700]] },
      { id: 'kit', nm: 'Staff kitchen', rule: 'DH', men: [[1700, 1100], [1780, 1080]], doors: [[1240, 700]] },
      { id: 'sto', nm: 'Storeroom', rule: 'HR', men: [[2200, 640], [2140, 690]], doors: [[1240, 1100]] }] },
    sentoK: { name: 'Kitsune-no-Yu \u00b7 upstairs', crews: [
      { id: 'tro', nm: 'Trophy corridor', rule: 'HR', men: [[1700, 960, KANEDA], [1780, 990]], doors: [[300, 1260]] },
      { id: 'dek', nm: 'Drying deck', rule: 'DH', men: [[800, 470], [880, 450]], doors: [[1240, 700]] }] } };
  JR.STREETS = STREETS; JR.BATH = BATH;
  var GSN = function (id) { try { return root.FFF_GS && FFF_GS.streets[id]; } catch (e) { return null; } };
  function keyOf(id) { return 'jr' + id; }
  function ridOf(id) { return 'c2_jr_' + id; }
  function streetOf(k) { var m = /^jr([a-z]{2})$/.exec(String(k || '')); return m && STREETS[m[1]] ? m[1] : null; }
  function roomDefs() { Object.keys(STREETS).forEach(function (id) { var ns = GSN(id); if (!ns || !ns.D) return; var D = ns.D, src = INT[D.street.rid]; if (!src) return; var K = keyOf(id), R = ridOf(id);
      C2R[K] = R; INT[R] = Object.assign({}, src, { id: R, n: STREETS[id].name, src: 'world/' + K + '.paint', c2: K, ws: 0, jr: id, spots: (src.spots || []).filter(function (s) { return s.id === 'exit'; }).map(function (s) { return Object.assign({}, s); }) });
      INT[R].block = (src.block || []).slice(); INT[R].base = INT[R].block;
      try { if (typeof SWC === 'object' && typeof BUILD !== 'undefined') { var stub = document.createElement('canvas'); stub.width = stub.height = 1; stub.complete = true; stub.naturalWidth = src.w; stub.naturalHeight = src.h; SWC[INT[R].src + '?v=' + BUILD] = stub; } } catch (eS) {}
      if (typeof TAGS_IN !== 'undefined') TAGS_IN[R] = {}; STREETS[id].D = D; STREETS[id].gate = D.street.gate; STREETS[id].dgm = D.street.rid; }); evj('rooms'); }
  /* the room state */
  var CUR = null; /* { key, def, men: [], cards: {}, coll: null, k } */
  var CV = null, K0 = null;
  JR.cur = function () { return CUR; };
  function pscale(k) { [W.ryo, W.aoi].forEach(function (s, i) { if (!s || !s.el) return; if (k) { K0 = K0 || {}; if (K0[i] == null) K0[i] = s.k || 1; s.k = k; s.el.style.width = (SPW * k) + 'px'; s.el.style.height = (SPH * k) + 'px'; place(s, 0); } else if (K0 && K0[i] != null) { s.k = K0[i]; s.el.style.width = (SPW * s.k) + 'px'; s.el.style.height = (SPH * s.k) + 'px'; place(s, 0); } }); if (!k) K0 = null; }
  function paint(id) { var m = document.getElementById('wimap') || document.getElementById('world'), ns = GSN(id); if (!m || !ns || !ns.paint) return; var src = INT[ridOf(id)];
    if (!CV || CV._jr !== id) { CV = ns.paint(false); CV._jr = id; } CV.id = 'jrRoom'; CV.style.cssText = 'position:absolute;left:0;top:0;width:' + src.w + 'px;height:' + src.h + 'px;pointer-events:none;z-index:0';
    document.querySelectorAll('#jrRoom').forEach(function (o) { if (o !== CV) o.remove(); }); if (CV.parentNode !== m) m.insertBefore(CV, m.firstChild); m.style.backgroundImage = 'none'; }
  function freeCanvas() { if (CV) { try { CV.remove(); CV.width = CV.height = 1; } catch (e) {} CV = null; evj('free:canvas'); } }
  function dkey(rk, c, i) { return 'jr_' + rk + '_' + c.id + '_' + i; }
  function ckey(rk, c) { return 'jr_' + rk + '_' + c.id + '_c'; }
  function down(k) { return !!S().f[k]; }
  function crewDown(rk, c) { return c.men.every(function (m, i) { return down(dkey(rk, c, i)); }); }
  function collOwed(rk, c) { return !c.noColl && crewDown(rk, c) && !down(ckey(rk, c)); }
  function defOf(rk) { var sid = streetOf(rk); return sid ? STREETS[sid] : BATH[rk]; }
  function roomClear(rk) { var d = defOf(rk); return !!d && d.crews.every(function (c) { return crewDown(rk, c) && (c.noColl || down(ckey(rk, c))); }); }
  JR.roomClear = roomClear;
  function crewOpen(rk, c) { if (!c.after) return true; var d = defOf(rk), p = d.crews.filter(function (q) { return q.id === c.after; })[0]; return !p || (crewDown(rk, p) && down(ckey(rk, p))); }
  function card(c, men) { var cx = 0, cy = 1e9; men.forEach(function (s) { cx += s.x; cy = Math.min(cy, s.y); }); cx /= men.length; var R = RULE[c.rule], e = document.createElement('div'); e.className = 'jrrule ' + c.rule;
    e.innerHTML = '<u>' + R[1] + '</u>' + R[0]; e.style.left = cx + 'px'; e.style.top = (cy - SPH * (CUR.k || 1) - 8) + 'px'; layer.appendChild(e); W.ints.push({ el: e }); return e; }
  function popCrews(rk) { kcss(); var d = defOf(rk); if (!d) return; var sid = streetOf(rk), ns = sid && GSN(sid), k = (ns && ns.api && ns.api.CFG && ns.api.CFG.chK) || 1;
    CUR = { key: rk, def: d, crews: [], coll: null, k: sid ? k : 1, grace: 1.2 };
    d.crews.forEach(function (c) { if (crewDown(rk, c)) return; var men = []; c.men.forEach(function (m, i) { var kk = dkey(rk, c, i); if (down(kk)) return; var id = m[2] || HUS;
        var s = foe(id, m[0], m[1], D_, kk, sid ? CUR.k : null); men.push(s); });
      if (!men.length) return; var cr = { c: c, men: men, el: crewOpen(rk, c) ? card(c, men) : null, cool: 0 }; CUR.crews.push(cr); });
    d.crews.forEach(function (c) { if (collOwed(rk, c)) later(900, function () { spawnColl(rk, c); }); });
    evj('pop:' + rk + ':' + CUR.crews.length); }
  function bubble(s, txt, cls) { var b = document.createElement('div'); b.className = cls || 'jrsay'; b.textContent = txt; b.style.left = s.x + 'px'; b.style.top = (s.y - SPH * (CUR ? CUR.k : 1) - 6) + 'px'; layer.appendChild(b); W.ints.push({ el: b }); later(1800, function () { try { b.remove(); } catch (e) {} }); return b; }
  var SHOUT = { FM: 'Collector! You owe the house. I go first.', TC: 'Collector! Pull up a chair.', HR: 'Collector! House stakes, kid.', DH: 'Collector! Empty hands, schoolboy.' };
  function spawnColl(rk, c) { if (!CUR || CUR.key !== rk || CUR.coll || !collOwed(rk, c) || !jinRun()) return; var r = W.ryo, best = null, bd = -1;
    (c.doors || []).forEach(function (p) { var d = Math.hypot(p[0] - r.x, p[1] - r.y); if (d > bd) { bd = d; best = p; } }); if (!best) return;
    var s = foe(HUS, best[0], best[1], D_, ckey(rk, c), streetOf(rk) ? CUR.k : null); CUR.coll = { c: c, s: s, t: 0, seen: 0 }; s.el.classList.add('jrcoll'); evj('coll:spawn:' + rk + ':' + c.id + ':' + Math.round(bd)); }
  JR.spawnColl = spawnColl;
  function crewTick(dt) { if (!CUR || CUR.key !== room() || !jinRun()) return; if (CUR.grace > 0) { CUR.grace -= dt; return; } if (busy()) return; var r = W.ryo;
    for (var i = 0; i < CUR.crews.length; i++) { var cr = CUR.crews[i]; if (!cr.el && crewOpen(CUR.key, cr.c)) cr.el = card(cr.c, cr.men);
      var live = cr.men.filter(function (s) { return s.el.isConnected && !down(s.jrKey); }); if (!live.length || !cr.el) continue;
      var dmin = Math.min.apply(null, live.map(function (s) { return Math.hypot(s.x - r.x, s.y - r.y); }));
      if (cr.cool) { if (dmin > 110) cr.cool = 0; continue; }
      if (dmin <= 44 * Math.max(1, CUR.k)) { crewFight(cr, live); return; } }
    var C = CUR.coll; if (C && C.s.el.isConnected) { var d = Math.hypot(C.s.x - r.x, C.s.y - r.y);
      if (C.cool) { if (d > 150) C.cool = 0; return; }
      if (d <= 110 * Math.max(1, CUR.k)) { if (!C.seen) { C.seen = 1; bubble(C.s, '!', 'jrbang'); bubble({ x: C.s.x, y: C.s.y - 30 }, SHOUT[C.c.rule]); try { sfx('alert'); } catch (e) {} evj('coll:bang:' + C.c.id);
          W.jrBusy = 1; later(700, function () { W.jrBusy = 0; collFight(C); }); } return; }
      C.t -= dt; if (C.t <= 0 && !C.s.jrWalk) { C.t = 0.6; var a = Math.atan2(r.y - C.s.y, r.x - C.s.x), step = Math.min(d - 60, 180), tx = C.s.x + Math.cos(a) * step, ty = C.s.y + Math.sin(a) * step;
        try { var P = c2Ok(tx, ty, C.s.x, C.s.y); tx = P[0]; ty = P[1]; } catch (e) {} C.s.jrWalk = 1; c2Walk(C.s, tx, ty, 120, function () { C.s.jrWalk = 0; }); } } }
  function crewFight(cr, live) { var c = cr.c, rk = CUR.key, sid = streetOf(rk); var lv = c.lead ? 6 : 5;
    startFight(live.map(function (s) { return s.jrId; }), { jrk: 'crew', jr: { rk: rk, c: c.id }, rule: c.rule, dgks: live.map(function (s) { return s.jrKey; }), dgm: sid ? STREETS[sid].dgm : (W.inside && W.inside.id), c2pos: live.map(function (s) { return [s.jrId, s.x, s.y]; }) }, c.lead ? 5 : lv); }
  function collFight(C) { var rk = CUR.key, sid = streetOf(rk); startFight([HUS], { jrk: 'coll', jr: { rk: rk, c: C.c.id }, rule: C.c.rule, dgks: [C.s.jrKey], dgm: sid ? STREETS[sid].dgm : (W.inside && W.inside.id), c2pos: [[HUS, C.s.x, C.s.y]] }, 5); }
  /* after each fight */
  function after(win, c) { var J0 = c.jr || {}, rk = J0.rk;
    if (c.jrk === 'cup') { if (win) cupWon(); return; }
    if (c.jrk === 'goda') { if (win) godaDown(); else { J().lost = (J().lost | 0) + 1; sv(); } return; }
    if (!CUR || CUR.key !== rk) { if (win) (c.dgks || []).forEach(function (k) { S().f[k] = 1; }); sv(); return; }
    if (!win) { if (BATH[rk]) { J().lost = (J().lost | 0) + 1; sv(); evj('lost:' + J().lost); } CUR.crews.forEach(function (cr) { if (cr.c.id === J0.c) cr.cool = 1; }); if (CUR.coll && c.jrk === 'coll') { CUR.coll.cool = 1; CUR.coll.seen = 0; } CUR.grace = 1.5; return; }
    (c.dgks || []).forEach(function (k) { S().f[k] = 1; }); sv(); evj('won:' + c.jrk + ':' + rk + ':' + J0.c);
    if (c.jrk === 'crew') { CUR.crews = CUR.crews.filter(function (cr) { if (cr.c.id !== J0.c) return true; cr.men.forEach(function (s) { try { s.el.remove(); } catch (e) {} }); try { cr.el.remove(); } catch (e) {} return false; });
      var cd = CUR.def.crews.filter(function (q) { return q.id === J0.c; })[0]; if (cd && !cd.noColl) later(1400, function () { whenFree(function () { spawnColl(rk, cd); }); }); }
    if (c.jrk === 'coll' && CUR.coll) { try { CUR.coll.s.el.remove(); } catch (e) {} CUR.coll = null; CUR.def.crews.forEach(function (q) { if (collOwed(rk, q)) later(1200, function () { spawnColl(rk, q); }); }); }
    CUR.grace = 1.2; later(300, function () { whenFree(function () { roomCheck(rk); }); }); }
  function roomCheck(rk) { if (streetOf(rk)) { if (roomClear(rk) && !J().tk[streetOf(rk)]) streetTaken(streetOf(rk)); } else bathStep(rk); }
  /* the street taken: banner + stamp (Jin's amber), the town map brushes it in on the way out */
  function streetTaken(id) { var T = J().tk; T[id] = Date.now(); J().paint = id; sv(); evj('taken:' + id);
    var line = { hr: 'Hotel Row\u2019s ours. Jin\u2019s men will be in the lobby by morning.', wc: 'West Side. The shutters stay down. They\u2019ll go up under new names.', ud: 'Udon Corner. The lookout\u2019s gone home.', ww: 'The West Wall. They can paint over it now.', bt: 'Bath Row. Kaneda\u2019s down. The bath door\u2019s open.' }[id];
    talk([['jr_chip', '{quiet}(on the phone){/quiet} ' + line]], function () { banner('TAKEN', STREETS[id].name, 'Jin\u2019s ground now');
      try { var st0 = root.FFF_STAMP && FFF_STAMP.show({ name: STREETS[id].name, ground: 'Jin\u2019s ground', color: '255,176,64', glyph: '\u4ec1' }); if (st0) later(1900, function () { st0.style.opacity = '0'; later(320, function () { try { st0.remove(); } catch (e) {} }); }); } catch (e) {}
      stageCheck(); }); }
  function active(id) { if (st() !== 'gs') return false; var T = J().tk; if (T[id]) return false; var s = STREETS[id].stage; if (s === 1) return true; if (s === 2) return !!(T.hr && T.wc); return !!(T.ud && T.ww); }
  JR.active = active;
  function stageCheck() { var T = J().tk; if (T.hr && T.wc && !J().s2) { J().s2 = 1; qStep(Q.goda, 1); sv(); later(600, function () { whenFree(function () { talk([['mb2_game', '{quiet}(Chip\u2019s phone, on speaker){/quiet} Two streets. Now the far ones: Udon Corner and the West Wall. They\u2019ll be reading their cards by now.']]); }); }); }
    if (T.ud && T.ww && !J().s3) { J().s3 = 1; qStep(Q.goda, 2); sv(); later(600, function () { whenFree(function () { talk([['jr_chip', 'Bath Row\u2019s last. Kaneda stands on G\u014dda\u2019s door. High stakes from here.']]); }); }); }
    if (T.bt && st() === 'gs') { qClose(Q.goda); go('bath'); later(900, function () { whenFree(function () { qOpen(Q.bath); }); }); } }
  function enterStreet(id) { if (W.fading || busy()) return; evj('enter:' + id); W.path = []; try { AU.play('door', { gain: 0.35 }); } catch (e) {} c2Go(keyOf(id)); try { camera(true); } catch (e) {} banner(STREETS[id].name, 'G\u014dda\u2019s ground', 'Read the card before you walk in.'); }
  JR.enterStreet = enterStreet;

  /* ---------------- 7. Kitsune-no-Yu: 9 crew rooms, "Hot Water" without stealth, Gōda ---------------- */
  var BMAP = { sento: 1, sentoU: 1, sentoK: 1 };
  function inBathRun() { return jinRun() && ['bath', 'report'].indexOf(st()) >= 0; }
  function bathOn() { return jinRun() && st() === 'bath'; }
  function bathStep(rk) { var b = J().bq;
    if (rk === 'sentoK' && crewDownId('sentoK', 'dek') && !b.lamp) { b.lamp = 1; sv(); qStep(Q.bath, 4); evj('bq:lamp');
      talk([['jr_chip', '{quiet}(climbing over the rail){/quiet} Jin\u2019s lamp. Amber means move in.'], ['', '<p class="dim">Chip hangs an amber paper lamp on the drying line. Across the roofs, a car flashes its lights twice.</p>'], ['jr_chip', 'G\u014dda\u2019s in the boiler room. Down the laundry chute.']], function () { banner('STEAM HOURS', 'The chute is open', 'G\u014dda is in the boiler room'); }); } }
  function crewDownId(rk, id) { var c = BATH[rk].crews.filter(function (q) { return q.id === id; })[0]; return !!c && crewDown(rk, c); }
  /* a static front-facing frame of a sheet shown uncropped (the world sprite window trims 8px gutters and clips broad coats): child div the size of the whole cell */
  function wideSprite(sp, sheet) { if (!IMG[sheet]) return; var k = sp.k || 1, sc = SPW * k / 192, sv = SPH * k / 256, d = document.createElement('div'); sp.el.style.backgroundImage = 'none'; sp.el.dataset.loop = 'wide';
    d.style.cssText = 'position:absolute;pointer-events:none;left:' + (-SHG * sc) + 'px;top:' + (-SHG * sv) + 'px;width:' + (208 * sc) + 'px;height:' + (272 * sv) + 'px;background:url(' + IMG[sheet] + ') 0 0/' + (4 * 208 * sc) + 'px ' + (4 * 272 * sv) + 'px no-repeat'; sp.el.appendChild(d); sp.wide = d; }
  var GOD = null;
  function bathPop(k) { if (!inBathRun()) return; var n = 0; W.dgF = (W.dgF || []).filter(function (f) { if (/^(lm_sento|hcp_|nq_)/.test(String(f.key || ''))) { try { f.s.el.remove(); } catch (e) {} n++; return false; } return true; });
    try { var B = W.c2n && W.c2n.boss; if (B && B.el) { B.el.remove(); W.c2n.boss = null; } } catch (e) {} evj('bath:clear:' + k + ':' + n);
    if (st() !== 'bath') return; popCrews(k);
    if (k === 'sentoU' && J().bq.hirata == null && crewDownId('sentoU', 'sto')) { try { c2Npc('gs_hirata', 1960, 860, D_); } catch (e) {} }
    if (k === 'sento' && J().bq.lamp) { try { GOD = c2Npc(GODA, 430, 470, D_); GOD.el.classList.add('foe'); try { wideSprite(GOD, GODA + '_idle'); } catch (eG) {} /* the map sprite is a narrow 99px frame that clips his coat: show the full front idle cell instead (static, grounded, facing the player) */ } catch (e) { GOD = null; } } }
  var DOORS = { nq_w_staff: ['sento', 'Staff side', 'sentoU', [440, 1290, 3]], nq_w_back_sentoU: ['sentoU', 'Bath side', 'sento', [1500, 500, 3]], nq_w_up: ['sentoU', 'Upstairs', 'sentoK', [440, 1290, 3]],
    nq_w_back_sentoK: ['sentoK', 'Downstairs', 'sentoU', [180, 540, 3]], nq_w_chute: ['sentoK', 'Laundry chute', 'sento', [430, 640, 0]] };
  function bathDoor(a) { var D = DOORS[a]; if (!D) return false; if (a === 'nq_w_up' && !J().bq.key) { talk([['aoi', 'Locked. Tome-baa in the kitchen keeps the stair key.']]); return true; }
    if (a === 'nq_w_chute' && !J().bq.lamp) { talk([['ryo', 'The chute drops to the boiler room. Not yet.'], ['aoi', 'Clear the deck first. Chip needs the line.']]); return true; }
    evj('door:' + a); try { AU.play('door', { gain: 0.35 }); } catch (e) {} c2Go(D[2], D[3]); return true; }
  function bondAct(a) { var b = J().bq, k = room();
    if (a === 'nq_tome' && k === 'sentoU') { if (b.key) { talk([['', '<p class="dim">Tome-baa stirs the miso. \u201cGo on. Mind the third step.\u201d</p>']]); return true; }
      if (!crewDownId('sentoU', 'kit')) { talk([['', '<p class="dim">Tome-baa doesn\u2019t look up. Her eyes go to the two men by the rice cooker. \u201cNot while they\u2019re here, dear.\u201d</p>']]); return true; }
      b.key = 1; sv(); qStep(Q.bath, 1); evj('bq:key'); talk([['', '<p class="dim">Tome-baa wipes her hands and presses a brass key into Ryo\u2019s palm.</p>'], ['', '<p class="dim">\u201cThe stairs. G\u014dda had me lock them when the man in the coat came.\u201d</p>'], ['aoi', 'Thank you. We\u2019ll be quick.']]); return true; }
    if (a === 'gb_hirata' && k === 'sentoU') { if (b.hirata) return true; if (!crewDownId('sentoU', 'sto')) { talk([['gs_hirata', '{quiet}Not now. The clerk has my papers.{/quiet}']]); return true; }
      b.hirata = 1; sv(); qStep(Q.bath, 2); evj('bq:hirata'); talk([['gs_hirata', 'My deed. G\u014dda had me sign the shop over for the bath\u2019s water bill.'], ['ryo', 'It\u2019s yours. Walk out the front.'], ['gs_hirata', '{slow}\u2026And then it\u2019s whose? Jin\u2019s?{/slow}'], ['aoi', '{quiet}\u2026{/quiet}']]); return true; }
    if (a === 'gb_pa' && k === 'sentoK') { if (b.pa) return true; if (!crewDownId('sentoK', 'tro')) { talk([['aoi', 'Kaneda\u2019s pair is standing right on the PA panel.']]); return true; }
      b.pa = 1; sv(); qStep(Q.bath, 3); evj('bq:pa'); talk([['', '<p class="dim">Ryo yanks the PA cable. The speakers in every room cough once and die. Nobody downstairs will hear the sale go through.</p>'], ['ryo', 'No auction tonight.']]); return true; }
    return false; }
  function godaTick() { if (!GOD || !GOD.el.isConnected || room() !== 'sento' || st() !== 'bath' || busy()) return; var r = W.ryo; if (Math.hypot(GOD.x - r.x, GOD.y - r.y) > 150) return;
    W.jrBusy = 1; lockIn(true); try { waddle(GOD, 0, Math.atan2(r.y - GOD.y, r.x - GOD.x)); } catch (e) {}
    var L = J().lost | 0;
    talk([['mb2_sento', '{slow}Forty years I kept this water hot.{/slow}'], ['mb2_sento', 'And Jin sends a schoolboy with a lamp. He wants my shops for his machines.'], ['ryo', 'You squeezed those shops empty first.'],
      ['mb2_sento', 'It\u2019s not mine anymore. That\u2019s what they all say now. Let\u2019s see what you say.']].concat(L >= 2 ? [['mb2_sento', 'My boys tell me how you fight. ' + L + ' times they put you down. The house learns your hands.']] : L === 1 ? [['mb2_sento', 'You went down once already tonight. My boys remember.']] : []),
      function () { W.jrBusy = 0; lockIn(false); godaFight(L); }); }
  function godaFight(L) { var o = { jrk: 'goda', rule: 'HR', dgks: ['jr_goda'], dgm: W.inside && W.inside.id, c2pos: [[GODA, GOD ? GOD.x : 430, GOD ? GOD.y : 470]] }, ids = [GODA];
    if (L <= 0) o.joinIn = { id: HUS, round: 3, n: 1, nm: 'Hustler', line: 'A Hustler comes up out of the steam.' };
    else if (L === 1) { ids.push(HUS); o.dgks.push('jr_goda_1'); o.joinIn = { id: HUS, round: 2, n: 1, nm: 'Hustler', line: 'Another Hustler steps through the boiler door.' }; }
    else { ids.push(HUS); o.dgks.push('jr_goda_1'); o.foeOpen = 1; o.joinIn = { id: HUS, round: 2, n: 1, nm: 'Veteran', line: 'A veteran steps in. The house learned your hands.' }; o.jr = { hp: Math.min(10, 5 * L) }; }
    evj('goda:tier:' + Math.min(2, L)); startFight(ids, o, 5); }
  JR.godaFight = godaFight;
  function godaDown() { J().goda = 1; sv(); evj('goda:down');
    whenFree(function () { lockIn(true); talk([['mb2_sento', '{quiet}Take it. Tell Jin the water\u2019s cold now.{/quiet}'], ['', '<p class="dim">Ryo pries the medallion off the boiler valve. A small engraved token. A serial on the back. Still warm.</p>'],
      ['aoi', 'That\u2019s one. Gōda\u2019s medallion.'], ['ryo', '{quiet}Jin\u2019s going to want it in his hand.{/quiet}'], ['aoi', '{slow}Then we watch whose pocket it ends up in.{/slow}']], function () {
      var e = E(); e.seal_sento = 1; e.down_bat = 1; J().medal = 1; try { if (GOD) GOD.el.remove(); } catch (x) {} GOD = null; qStep(Q.bath, 5); qClose(Q.bath); go('report'); sv();
      lockIn(false); try { c2Go('town', [330, 940, 0]); camera(true); } catch (x) {} later(900, function () { whenFree(function () { qOpen(Q.report); banner('FIRST MEDALLION', 'G\u014dda is down', 'Report to Jin at the Neon Game Center'); }); }); }); }); }
  /* the stop point: back at the Game Center with the medallion, the route waits for the next slice (plan beat 9 onward) */
  function reportPop() { if (room() === 'gc' && st() === 'report' && !J().atGc) { J().atGc = 1; sv(); evj('stop:report'); later(600, function () { whenFree(function () { talk([['jr_ogata', 'He\u2019s in the back. Wait here, he\u2019ll call you in.']]); }); }); } }

  /* ---------------- 8. markers, tags, actions, the frame ---------------- */
  function marker() { if (!jinRun() || room() !== 'town') return null; var s = st(), m = function (q, lab, at) { return { qid: q, kind: 'main', lab: lab, x: at[0], y: at[1] - 70, dg: 'c2', c2: 'town', rooms: [], loc: QD[q].loc, n: QD[q].n }; };
    if (s === 'meet') return m(Q.meet, 'Club Kitsune', CLUB); if (s === 'cup') return m(Q.cup, 'Izakaya Tanuki', IZD); if (s === 'gc' || s === 'table' || s === 'learn' || s === 'b0') return m(s === 'gc' ? Q.cup : Q.table, 'Neon Game Center', GCD);
    if (s === 'gs') { var r = W.ryo, L = Object.keys(STREETS).filter(active).sort(function (a, b) { return Math.hypot(STREETS[a].gate.at[0] - r.x, STREETS[a].gate.at[1] - r.y) - Math.hypot(STREETS[b].gate.at[0] - r.x, STREETS[b].gate.at[1] - r.y); }); if (!L.length) return null; return m(Q.goda, STREETS[L[0]].name, STREETS[L[0]].gate.at); }
    if (s === 'bath') return m(Q.bath, 'Kitsune-no-Yu', (C2W.doors.sento && C2W.doors.sento.at) || [330, 884]); if (s === 'report') return m(Q.report, 'Neon Game Center', GCD); return null; }
  JR.marker = marker;
  function tags(id, out) { var k = room();
    if (k === 'town') { out = out.filter(function (t) { return !/^c2_town:gs_gate_/.test(t.key) || !jinRun(); });
      if (st() === 'gs') Object.keys(STREETS).forEach(function (sid) { if (!active(sid) || !STREETS[sid].gate) return; var g = STREETS[sid].gate; out.push({ key: 'c2_town:jr_gate_' + sid, lab: STREETS[sid].name, x: (g.r[0] + g.r[2]) / 2, y: g.r[1] - 4, below: false, ax: g.at[0], ay: g.at[1], R: 90, obj: g.r, act: { int: 'jr_gate_' + sid, face: 3, id: 'int:jr_gate_' + sid } }); }); return out; }
    if (k === 'gccard') { out = out.filter(function (t) { if (t.key === id + ':jr_sit') return st() === 'table'; if (t.key === id + ':jb_s_shoe') return !jinRun() || st() !== 'table'; return true; }); return out; }
    if (BMAP[k] && inBathRun()) { Object.keys(DOORS).forEach(function (a) { var D = DOORS[a]; if (D[0] !== k || out.some(function (t) { return t.key === id + ':' + a; })) return; var sp = (INT[id].spots || []).filter(function (s) { return s.id === a; })[0]; if (!sp) return;
        out.push({ key: id + ':' + a, lab: D[1], x: (sp.r[0] + sp.r[2]) / 2, y: sp.r[1] - 4, below: false, ax: sp.at[0], ay: sp.at[1], R: 90, obj: sp.r, act: { int: a, face: sp.face, id: 'int:' + a } }); }); }
    return out; }
  var LASTK = null, ACC = 0;
  function leaveRoom(was) { if (streetOf(was)) { pscale(0); freeCanvas(); } if (CUR && CUR.key === was) CUR = null; if (was === 'gccard') CARD = null; if (was === 'izak') CUPM = []; if (was === 'sento') GOD = null; MEET = null; evj('leave:' + was); }
  function popMine() { var k = room(); if (!jinRun()) return; kcss(); var sid = streetOf(k);
    if (sid) { paint(sid); var ns = GSN(sid); pscale((ns && ns.api && ns.api.CFG && ns.api.CFG.chK) || 1); popCrews(k); }
    else if (k === 'izak') cupPop(); else if (k === 'gc' || k === 'gccard') { gcPop(); reportPop(); } else if (BMAP[k]) bathPop(k); }
  JR.popMine = popMine;
  function frame(dt) { var k = room(); if (k !== LASTK) { var was = LASTK; LASTK = k; if (was) leaveRoom(was); }
    if (!jinRun()) return; ACC += dt || 0.016; if (ACC < 0.1) return; var d = ACC; ACC = 0;
    if (k === 'town') { meetTick(); paintTurf(); return; } if (k === 'izak') { cupTick(); return; } if (streetOf(k) || BMAP[k]) { crewTick(d); if (k === 'sento') godaTick(); } }
  function paintTurf() { var id = J().paint; if (!id || busy()) return; J().paint = null; sv(); try { var TM = root.FFF_TURFMAP; if (TM && TM.paint && TM.def && TM.def(id)) { W.jrBusy = 1; TM.paint(id, { ms: 1000, done: function () { W.jrBusy = 0; } }); later(6000, function () { W.jrBusy = 0; }); evj('turf:' + id); } } catch (e) { W.jrBusy = 0; } }
  /* DRY HAND: Ryo's opening hand has no Guard card (swapped for the next non-Guard cards in his deck); Gōda's KO bonus HP */
  function hookMatch() { var UI0 = root.FFF_UI; if (!UI0 || UI0.__jr || typeof UI0.startMatch !== 'function') return; UI0.__jr = 1; var sm0 = UI0.startMatch;
    UI0.startMatch = function (me, story) { var r = sm0.apply(this, arguments); try { var c = story && story.ctx, b = UI0.ST && UI0.ST.b;
        if (c && c.jrDry && b && b.s && b.s[0] && !c._jrDry) { c._jrDry = 1; var P = b.s[0], H = P.hand || [], Dk = P.deck || P.draw || P.pile || null, n = 0;
          for (var i = 0; i < H.length; i++) { if (!H[i] || H[i].t !== 'guard') continue; if (!Dk) { H.splice(i, 1); i--; n++; continue; } var j = -1; for (var q = 0; q < Dk.length; q++) if (Dk[q] && Dk[q].t !== 'guard') { j = q; break; } if (j < 0) { H.splice(i, 1); i--; n++; continue; } var g = H[i]; H[i] = Dk.splice(j, 1)[0]; Dk.push(g); n++; }
          evj('dry:' + n + ':' + H.map(function (x) { return x && x.t; }).join(',')); try { if (UI0.render) UI0.render(); else if (UI0.ST.render) UI0.ST.render(); } catch (eR) {} }
        if (c && c.jrk === 'goda' && c.jr && c.jr.hp && b && b.grp && b.grp[0] && !c._jrHp) { c._jrHp = 1; b.grp[0].hp += c.jr.hp; b.grp[0].max = (b.grp[0].max || b.grp[0].hp) + c.jr.hp; evj('goda:hp+' + c.jr.hp); }
      } catch (e) { evj('err:match:' + (e && e.message)); } return r; }; }
  function install() { if (JR.installed) return; JR.installed = 1; roomDefs(); hookOpn(); hookMatch();
    try { if (root.FFF_FC) { FFF_FC.BRANCH = FFF_FC.BRANCH || {}; FFF_FC.BRANCH.neo = branch; } } catch (eB2) {}
    if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function (dt) { var r = fr0.apply(this, arguments); try { frame(dt); } catch (e) { if (!JR.ferr) { JR.ferr = String(e && e.message); evj('err:frame:' + JR.ferr); } } return r; }; }
    if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { popMine(); } catch (e) { evj('err:pop:' + (e && e.message)); } return r; }; }
    if (typeof c2Tags === 'function') { var tg0 = c2Tags; c2Tags = function (id, D) { var out = tg0.apply(this, arguments); try { if (jinRun()) out = tags(id, out); } catch (e) { evj('err:tags:' + (e && e.message)); } return out; }; }
    if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var r = sg0.apply(this, arguments); try { if (jinRun()) { var j = J(); r += ':jr' + st() + Object.keys(j.tk).length + JSON.stringify(j.bq).length; } } catch (e) {} return r; }; }
    if (typeof c2ActC === 'function') { var ac0 = c2ActC; c2ActC = function (k, a) { try { if (jinRun()) { var m = /^jr_gate_([a-z]{2})$/.exec(a); if (m && k === 'town') { if (active(m[1])) enterStreet(m[1]); return true; }
          if (a === 'jr_sit' && k === 'gccard') { sitDown(); return true; } if (BMAP[k] && inBathRun()) { if (DOORS[a] && DOORS[a][0] === k) return bathDoor(a); if (bondAct(a)) return true; } } } catch (e) { evj('err:act:' + (e && e.message)); } return ac0.apply(this, arguments); }; }
    if (typeof c2DoorOf === 'function') { var dr0 = c2DoorOf; c2DoorOf = function (k) { var sid = streetOf(k); if (sid && STREETS[sid].gate) return STREETS[sid].gate; return dr0.apply(this, arguments); }; }
    if (typeof c2BackX === 'function') { var bx0 = c2BackX; c2BackX = function (win, stt) { var r = bx0.apply(this, arguments); try { var c = (stt && stt.ctx) || {}; if (c.jrk) { var w = !!win && !(stt && stt.escaped); later(0, function () { after(w, c); }); } } catch (e) { evj('err:back:' + (e && e.message)); } return r; }; }
    if (typeof c2QT === 'function') { var qt0 = c2QT; c2QT = function () { try { var m = marker(); if (m) return m; } catch (e) {} return qt0.apply(this, arguments); }; }
    evj('ready'); }
  JR.install = install;
  setTimeout(install, 60);
  } catch (eAll) { try { root.__JR_ERR = (eAll && eAll.stack) || String(eAll); ev('world:jr:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
