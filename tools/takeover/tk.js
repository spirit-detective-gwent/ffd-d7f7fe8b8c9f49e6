/* FFF_TKQ (takeover-quest, next update): the Punks route quest line, Four Corners through Nails' Toll.
 * P1 Four Corners: unsided, the marker is the Punks-vs-Riders border (Wagashi row) and the journal says backing Nails' Punks is the takeover route.
 * P2 after the third rival medallion the marker is Nails' arcade (not the depot), the Nails journal row is current, the Minato-so block is back on older saves.
 * P3 the street takeover past Wagashi row: Masa's streets (Riders' Ground, before the yard door), Jin's streets (Syndicate Streets, before the Game Center
 *    floor), map stamps for Goda's west slice, the Neon Strip, the freight yards and the central quay; every block is registered so the tally is the whole map.
 * P4 Nails' Toll: the complaint, Flip goes quiet, two Punk pairs at the booth (the 2nd joins on round 3), the Nails fight (his own theme), the seal.
 * P4b the Genji turn-in reacts to the toll; P4c Cheap Shot (Alley Cat part 2) is taught by Nails after the toll, not granted silently at the first seal.
 * Wraps only (outermost). No new loops: frame work rides c2Frame, throttled. Characters: existing full-body sprites only (c2_boso, c2_suit, c2_punk, nq_chiyo, n13flip, mb2_arcade). */
(function () {
  try {
  if (typeof c2S !== 'function' || typeof C2W === 'undefined' || !C2W || typeof C2CREW === 'undefined' || typeof g38tSpawn !== 'function') { try { ev('world:tk:skip'); } catch (e0) {} return; }
  var TK = root.FFF_TKQ = { v: 1 };
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function T() { var e = E(); if (!e.tk || typeof e.tk !== 'object') e.tk = {}; return e.tk; }
  function NS() { var e = E(); if (!e.nq || typeof e.nq !== 'object') e.nq = {}; return e.nq; }
  function won() { var n = NS(); return n.won || (n.won = {}); }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function inTown() { return room() === 'town'; }
  function nailsRun() { return on() && E().run_fac === 'arc'; }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || document.getElementById('nqsting') || document.getElementById('wdlg') && document.getElementById('wdlg').classList.contains('on')); }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} save(); }
  function later(ms, fn) { setTimeout(function () { try { fn(); } catch (e) { ev('world:tk:err:later:' + (e && e.message)); } }, ms); }
  function whenFree(fn, tries) { tries = tries || 0; if (!busy() && !W.c2busy) { try { fn(); } catch (e) { ev('world:tk:err:free:' + (e && e.message)); } return; } later(tries < 120 ? 250 : 1000, function () { whenFree(fn, tries + 1); }); }
  function talk(lines, done) { W.dlg = true; W.path = []; try { stickEnd(); } catch (e) {} scene(null, lines, function () { W.dlg = false; if (done) done(); }); }
  function lockIn(v) { if (v) { W.cut = true; W.path = []; if (W.ryo) W.ryo.v = 0; try { stickEnd(); } catch (e) {} } else W.cut = false; }
  function say(t, who) { try { comment([[who || 'aoi', t]]); } catch (e) {} }
  function npc(id, x, y, fa) { var s = c2Npc(id, x, y, fa == null ? Math.PI / 2 : fa); s.el.classList.add('tk'); s.el.dataset.npc = id; return s; }
  function kill(s) { if (s && s.el && s.el.parentNode) s.el.remove(); if (s) s.gone = 1; }
  function alive(s) { return s && s.el && s.el.parentNode && !s.gone; }
  function face(s, x, y) { if (!s) return; try { if (s.walker) c2Face(s, x, y); else waddle(s, 0, Math.atan2(y - s.y, x - s.x)); } catch (e) {} }
  function near(x, y, d) { var r = W.ryo; return !!(r && Math.hypot(r.x - x, r.y - y) < d); }
  function path() { var p = 'balanced'; try { p = c2Path(); } catch (e) {} return p === 'fierce' || p === 'strategic' ? p : 'balanced'; }
  function pp(o) { return o[path()] || o.balanced; }
  function qv(id) { return S().q[id]; }
  function q9(id) { return S().q[id] === 9; }
  function seal(k) { return !!E()['seal_' + k]; }
  function rivals3() { return seal('sento') && seal('depot') && seal('game'); }
  var H = 'c2_hustler', Pnk = 'c2_punk', R = 'c2_boso', SY = 'c2_suit', LOCKS = (typeof CQ !== 'undefined' && CQ.locks) || 'cq2_locks';
  var ARC_DOOR = [2180, 3352];

  /* ---------------- the fixed Punks order (Erik t1270u): Masa, Goda, Jin, then Nails. Flipping it is this one line. ---------------- */
  var ORDER = TK.ORDER = ['depot', 'sento', 'game', 'arcade'];
  function introDone() { return S().q.cq2_n_look === 9; }
  /* may boss k's chain start? the first needs the Nails intro (Alley Cat lesson); each later one needs every earlier medallion.
     Old saves that already hold a later medallion keep it; the next missing boss in this order is the one that opens. */
  function pre(k) { if (!nailsRun()) return k === 'depot' ? !!E().seal_sento : true; var i = ORDER.indexOf(k); if (i < 0) return true;
    if (i === 0) return (introDone() && briefed(0)) || ORDER.some(function (q) { return seal(q); });
    for (var j = 0; j < i; j++) if (!seal(ORDER[j])) return false; return briefed(i); }
  function nextBoss() { for (var i = 0; i < ORDER.length; i++) if (!seal(ORDER[i])) return ORDER[i]; return null; }
  TK.pre = pre; TK.nextBoss = nextBoss;
  root.FFF_TK_PRE = function (k) { try { return pre(k); } catch (e) { return k === 'depot' ? !!E().seal_sento : true; } };
  /* after-medallion lines follow the order (Aoi's "Wagashi row. Masa and the Riders." is the Nails lead now, before Goda) */
  var SEALN_P = { 1: 'Masa\u2019s down. G\u014dda next. Kitsune-no-Yu, past Lantern Alley.', 2: 'Two. Jin\u2019s strip is next. The Neon Game Center.', 3: 'Three. That leaves Nails.' };
  var SEALN0 = null;
  function sealLines() { try { if (typeof C2SC !== 'object' || !C2SC.sealN) return; if (!SEALN0) SEALN0 = C2SC.sealN;
    if (nailsRun()) { if (C2SC.sealN === SEALN0) { var o = Object.assign({}, SEALN0); Object.keys(SEALN_P).forEach(function (k) { o[k] = SEALN_P[k]; }); C2SC.sealN = o; } } else if (C2SC.sealN !== SEALN0) C2SC.sealN = SEALN0; } catch (e) {} }

  /* ---------------- quests (generic C2Q journal: steps done = index < step) ---------------- */
  var QD = 'cq2_tk_dep', QJ = 'cq2_tk_syn', QT = 'cq2_tk_toll';
  var QM = {};
  QM[QD] = { n: 'Riders\u2019 Ground', loc: 'Kitsune-Ch\u016b\u014d \u00b7 the canal and the south quay', steps: ['Take the east canal bridge and Minato-s\u014d street', 'Take the south quay and the garage street', 'Take the depot approach', 'The yard door is Masa\u2019s'] };
  QM[QJ] = { n: 'Syndicate Streets', loc: 'Kitsune-Ch\u016b\u014d \u00b7 Chuo-d\u014dri and the north-east', steps: ['Take Chuo-d\u014dri', 'Take the east side street', 'Take the north-east blocks', 'Jin, on the Game Center floor'] };
  QM[QT] = { n: 'Nails\u2019 Toll', loc: 'Ginko Sh\u014dtengai Arcade \u00b7 the toll booth', steps: ['Hear out the shopkeepers at the arcade', 'Get past the toll booth crew', 'Nails, at the toll booth', 'Take his medallion'] };
  Object.keys(QM).forEach(function (id) { if (typeof C2Q !== 'undefined') C2Q[id] = { n: QM[id].n, steps: QM[id].steps.slice() }; if (typeof C2QLOC !== 'undefined') C2QLOC[id] = ['town', QM[id].loc]; });
  function qOpen(id) { var s = S(); if (s.q[id] == null) s.q[id] = 0; SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = s.q[id] | 0; s.qa = id; SAVE.qa = id; SAVE.qTrack = ''; SAVE.qTrackPick = 0; sv(); ev('world:tk:quest:open:' + id); try { qBanner('NEW QUEST', QM[id].n, id === QT ? 'Nails\u2019 Punks' : 'Flip, for Nails'); } catch (e) {} }
  function qStep(id, n) { var s = S(); if (s.q[id] == null || s.q[id] === 9) return; s.q[id] = Math.max(s.q[id] | 0, n); SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = s.q[id]; sv(); }
  function qClose(id) { var s = S(); if (s.q[id] == null || s.q[id] === 9) return; s.q[id] = 9; SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = 9;
    SAVE.journalLog = SAVE.journalLog || []; if (SAVE.journalLog.indexOf(QM[id].n) < 0) SAVE.journalLog.push(QM[id].n);
    if (s.qa === id) { s.qa = LOCKS; SAVE.qa = LOCKS; } sv(); ev('world:tk:quest:done:' + id);
    if (typeof root.c2QuestYen === 'function') { try { root.c2QuestYen(id, QM[id].n); } catch (eY) {} } }
  function qOn(id) { var q = S().q[id]; return q != null && q !== 9; }
  TK.QD = QD; TK.QJ = QJ; TK.QT = QT;

  /* ---------------- map blocks: every block registered, so the tally is the whole map ---------------- */
  var NEWB = {
    home: { n: 'NAILS\u2019 GROUND', r: [700, 2760, 2420, 3300] },
    south: { n: 'THE SOUTH SHORE', r: [140, 3770, 2300, 4032] },
    hblk: { n: 'THE WEST BLOCKS', r: [1220, 1980, 1640, 2600] },
    motors: { n: 'MACHI MOTORS', r: [140, 2760, 700, 3300] },
    x3: { n: 'WAGASHI ROW', r: [2420, 2760, 3460, 3300] },
    east: { n: 'MINATO-S\u014c', r: [3760, 2760, 4900, 3300] },
    bridge: { n: 'THE EAST CANAL BRIDGE', r: [3460, 3300, 3760, 3770] },
    mstr: { n: 'MINATO-S\u014c STREET', r: [3760, 3300, 4900, 3420] },
    quay: { n: 'THE SOUTH QUAY', r: [3700, 3640, 4180, 4032] },
    appr: { n: 'THE DEPOT APPROACH', r: [4180, 3640, 4900, 4032] },
    yards: { n: 'THE FREIGHT YARDS', r: [3760, 3420, 4900, 3640] },
    chuo: { n: 'CHUO-D\u014cRI', r: [1640, 1580, 2760, 1980] },
    eside: { n: 'EAST SIDE STREET', r: [3460, 1980, 3760, 2600] },
    ne: { n: 'THE NORTH-EAST BLOCKS', r: [3800, 900, 4900, 1980] },
    strip: { n: 'NEON STRIP', r: [2100, 1400, 3800, 1800] },
    synq: { n: 'THE SYNDICATE QUARTER', r: [2760, 900, 3800, 1400] },
    cq: { n: 'THE CENTRAL QUAY', r: [2300, 3420, 3460, 4032] }
  };
  TK.NEWB = NEWB;
  function blkReg() { var NQ = root.FFF_NQ; if (!NQ || !NQ.BLK) return false; var B = NQ.BLK; Object.keys(NEWB).forEach(function (k) { if (!B[k]) B[k] = NEWB[k]; }); return true; }
  function sting(keys, done) { var NQ = root.FFF_NQ; blkReg(); keys = [].concat(keys); if (NQ && typeof NQ.sting === 'function') { NQ.sting(keys, done || function () {}); } else { keys.forEach(function (k) { won()[k] = 1; }); sv(); if (done) done(); } }
  function quietWin(keys) { [].concat(keys).forEach(function (k) { won()[k] = 1; }); }
  TK.tally = function () { var NQ = root.FFF_NQ, B = NQ && NQ.BLK || {}, w = won(); return { won: Object.keys(B).filter(function (k) { return w[k]; }).length, total: Object.keys(B).length, left: Object.keys(B).filter(function (k) { return !w[k]; }) }; };

  /* ---------------- street crews (the S2 / Wagashi pattern) ---------------- */
  var ST = {
    br: { k: 'tk_br', ids: [R, R], at: [3620, 3540], route: [[3596, 3470], [3626, 3470], [3626, 3610], [3596, 3610]], tr: 30, z: 'East canal bridge', n: 'the Rider bridge crew', fac: 'R' },
    mi: { k: 'tk_mi', ids: [R, R, R], at: [4520, 3360], route: [[4440, 3345], [4560, 3345], [4560, 3380], [4440, 3380]], tr: 30, z: 'Minato-s\u014d street', n: 'the Minato-s\u014d crew', fac: 'R' },
    qy: { k: 'tk_qy', ids: [R, R, R], at: [3950, 3705], route: [[3880, 3690], [4020, 3690], [4020, 3722], [3880, 3722]], tr: 30, z: 'South quay', n: 'the garage street crew', fac: 'R' },
    ap: { k: 'tk_ap', ids: [R, R, R], at: [4560, 3705], route: [[4480, 3690], [4620, 3690], [4620, 3722], [4480, 3722]], tr: 30, z: 'Depot approach', n: 'the depot approach crew', fac: 'R' },
    ch: { k: 'tk_ch', ids: [SY, SY, SY], at: [1900, 1770], route: [[1840, 1745], [1960, 1745], [1960, 1795], [1840, 1795]], tr: 30, z: 'Chuo-d\u014dri', n: 'the Syndicate line', fac: 'S' },
    es: { k: 'tk_es', ids: [SY, SY], at: [3610, 2300], route: [[3590, 2220], [3620, 2220], [3620, 2380], [3590, 2380]], tr: 30, z: 'East side street', n: 'the side-street suits', fac: 'S' },
    ne: { k: 'tk_ne', ids: [SY, SY, SY], at: [4400, 1780], route: [[4320, 1745], [4480, 1745], [4480, 1815], [4320, 1815]], tr: 30, z: 'North-east blocks', n: 'the north-east suits', fac: 'S' }
  };
  TK.ST = ST;
  /* QS zones: the won-street rectangles (no gang loitering there after a win). Erik t1296u: NO idle Punk crew posted on a taken street any more;
     the townsfolk there get the boss's seal effect in a separate job. The old post spots are kept for reference only, gated off by POSTS_ON. */
  var POSTS_ON = false;
  var ZN = {
    br: { r: [3540, 3420, 3720, 3660], blk: ['bridge'], posts: [{ x: 3572, y: 3470, fa: 0, pose: 'lean', wall: 'W' }, { x: 3668, y: 3600, fa: Math.PI, pose: 'squat', wall: 'E' }] },
    mi: { r: [3760, 3300, 4900, 3420], blk: ['mstr', 'east'], posts: [{ x: 4460, y: 3312, fa: Math.PI / 2, pose: 'lean', wall: 'N' }, { x: 4620, y: 3316, fa: Math.PI / 2, pose: 'phone', wall: 'N' }] },
    qy: { r: [3720, 3640, 4180, 3780], blk: ['quay'], posts: [{ x: 3900, y: 3672, fa: Math.PI / 2, pose: 'lean', wall: 'N' }, { x: 4060, y: 3676, fa: Math.PI / 2, pose: 'squat', wall: 'N' }] },
    ap: { r: [4180, 3640, 4900, 3780], blk: ['appr'], posts: [{ x: 4470, y: 3672, fa: Math.PI / 2, pose: 'lean', wall: 'N' }, { x: 4640, y: 3676, fa: Math.PI / 2, pose: 'lean', wall: 'N' }] },
    ch: { r: [1640, 1640, 2100, 1960], blk: ['chuo'], posts: [{ x: 1800, y: 1660, fa: Math.PI / 2, pose: 'lean', wall: 'N' }, { x: 1990, y: 1664, fa: Math.PI / 2, pose: 'phone', wall: 'N' }] },
    es: { r: [3480, 1990, 3760, 2600], blk: ['eside'], posts: [{ x: 3520, y: 2240, fa: 0, pose: 'lean', wall: 'W' }, { x: 3700, y: 2360, fa: Math.PI, pose: 'squat', wall: 'E' }] },
    ne: { r: [3800, 1640, 4900, 1960], blk: ['ne'], posts: [{ x: 4300, y: 1664, fa: Math.PI / 2, pose: 'lean', wall: 'N' }, { x: 4470, y: 1668, fa: Math.PI / 2, pose: 'lean', wall: 'N' }] }
  };
  function stWon(id) { return !!T()['w_' + id]; }
  function zonesReg() { var QS = root.FFF_QS; if (!QS || !QS.ZONES) return; Object.keys(ZN).forEach(function (id) { var nm = 'tk_' + id; if (QS.ZONES.some(function (z) { return z.id === nm; })) return;
    QS.ZONES.push({ id: nm, n: ST[id].z, r: ZN[id].r, won: (function (q) { return function () { return stWon(q); }; })(id), posts: POSTS_ON ? ZN[id].posts : [] }); }); }
  function crewDown(k) { var s = S(), c = null; Object.keys(ST).forEach(function (id) { if (ST[id].k === k) c = ST[id]; }); var n = c ? c.ids.length : 2; for (var i = 0; i < n; i++) if (!s.f[k + '_' + i]) return false; return true; }
  function depSt() { return T().dep || ''; }
  function synSt() { return T().syn || ''; }
  function want() {
    var L = [];
    if (qOn(QD)) { var d = depSt(); if (d === 'br') { if (!stWon('br')) L.push(ST.br); if (!stWon('mi')) L.push(ST.mi); } if (d === 'qy' && !stWon('qy')) L.push(ST.qy); if (d === 'ap' && !stWon('ap')) L.push(ST.ap); }
    if (qOn(QJ)) { var j = synSt(); if (j === 'ch' && !stWon('ch')) L.push(ST.ch); if (j === 'es' && !stWon('es')) L.push(ST.es); if (j === 'ne' && !stWon('ne')) L.push(ST.ne); }
    return L;
  }
  function crewSync() {
    if (!on() || !inTown()) return; var s = S(), L = want(), keys = L.map(function (c) { return c.k; });
    for (var j = C2CREW.length - 1; j >= 0; j--) if (/^tk_/.test(C2CREW[j].k) && keys.indexOf(C2CREW[j].k) < 0) C2CREW.splice(j, 1);
    W.dgF = (W.dgF || []).filter(function (f) { if (f && f.tk && keys.indexOf(f.crew) < 0) { try { f.s.el.remove(); } catch (e) {} f.gone = 1; return false; } return true; });
    L.forEach(function (c) { if (!C2CREW.some(function (x) { return x.k === c.k; })) C2CREW.push(c);
      c.ids.forEach(function (id, i) { var key = c.k + '_' + i; if (s.f[key] || (W.dgF || []).some(function (o) { return o.key === key; })) return;
        try { var f = g38tSpawn(c, id, i, key); f.c2v2 = 1; f.s2 = 1; f.tk = 1; f.qsHold = 1; f.qsCrew = c.k; try { if (typeof C2V2 !== 'undefined' && C2V2.KIND && !C2V2.KIND[c.k]) C2V2.KIND[c.k] = 'street'; } catch (eK) {}
          try { c2v2Street(c, f, i, 0); } catch (eS) {} } catch (e2) { ev('world:tk:err:spawn:' + (e2 && e2.message)); } }); });
  }
  TK.crewSync = crewSync;
  function takeStreet(id, done) {
    if (stWon(id)) { if (done) done(); return; }
    T()['w_' + id] = 1; sv(); ev('world:tk:street:' + id);
    try { var Tf = root.FFF_C2TURF; if (Tf && Tf.Q && Tf.Q.P && !Tf.Q.P.some(function (r) { return r.join() === ZN[id].r.join(); })) Tf.Q.P.push(ZN[id].r.slice()); } catch (eT) {}
    var keys = ZN[id].blk.filter(function (k) { return !won()[k]; }); if (!keys.length) keys = [ZN[id].blk[0]];
    flipWash(); later(1500, function () { sting(keys, function () { if (done) done(); }); });
  }
  TK.takeStreet = takeStreet;

  /* the fight hooks: ctx.tkk from the crew keys; c2Back marks the men down and moves the chain */
  if (typeof fight === 'function') {
    var fight0 = fight;
    fight = function (grp, boss, ctx) {
      try { if (ctx && on()) { (ctx.dgks || [ctx.dgk]).forEach(function (k) { var m = /^(tk_[a-z]+(?:_[a-z])?)_\d+$/.exec(String(k || '')); if (m) ctx.tkk = ctx.tkk || m[1]; });
        /* street crews: the pull size follows the Difficulty setting (FFF_HA: Normal 1 man, Stronger 2, Strongest 3); the crew holds the street until all are down */
        if (ctx.tkk) ev('world:tk:fight:' + ctx.tkk + ':' + (ctx.dgks || []).length); } } catch (eF) {}
      return fight0.apply(this, arguments);
    };
  }
  function stOf(k) { var r = null; Object.keys(ST).forEach(function (id) { if (ST[id].k === k) r = id; }); return r; }

  /* ---------------- Masa's streets, the full takeover beats (Erik t1271u) ----------------
     per street: (1) a Rider-loyal vendor calls the crew on Ryo when you come up (pre-beat, once; Erik t1288u: invaders, not rescuers), (2) the fight (the existing crew), (3) a red wash on the street + the map flip (flipWash + the NQ sting),
     (4) the vendor grudgingly switches flags + a Flip / Aoi / Ryo line + the tally banner, (5) no posted crew (Erik t1296u). Minato-so ends with a Riders bike scout racing for the quay
     (finite, one rAF run); the quay crew holds him and two parked bikes, the approach crew a bike roadblock. All sprites are the existing full-body sheets; the
     bikes are code-painted SVG props. Nothing runs unless Ryo is in town near a Masa street. */
  var SHOP = {
    br: { who: 'npc_ramen', at: [3566, 3498], fa: 0, c: [3611, 3540] }, mi: { who: 'npc_clerk', at: [4392, 3338], fa: Math.PI / 2, c: [4500, 3362] },
    qy: { who: 'npc_courier', at: [3838, 3692], fa: 0, c: [3950, 3706] }, ap: { who: 'npc_attendant', at: [4402, 3692], fa: 0, c: [4550, 3706] }
  };
  var BIKES = { qy: [[3930, 3738], [4040, 3742]], ap: [[4470, 3742], [4560, 3746], [4660, 3738]] };
  var VM = TK.VM = {
    pre_br: [['npc_ramen', 'Punks? On Masa\u2019s bridge?'], ['npc_ramen', 'Oi! Riders! Nails\u2019 kids are on the bridge!'], ['aoi', 'So much for walking in quietly.']],
    pre_brR: { fierce: [['ryo', 'Good. Saves us looking for them.']], strategic: [['ryo', 'He told them we\u2019re two. Fine. The bridge is too narrow for more.']], balanced: [['ryo', 'Stay out of it, old man. This isn\u2019t about you.']] },
    re_br: [['', '<p class="dim">The old man drags his stall sign round. Someone has already sprayed a red nail on the back of it.</p>'], ['npc_ramen', '\u2026Masa paid for this stall. Now I suppose your boss does.'], ['n13flip', 'Bridge is Nails\u2019 now. Anyone crossing answers to us.']],
    pre_mi: [['', '<p class="dim">The clerk sees the Punk colours and slams her shutter down, then bangs on it twice. Three Riders come off the wall.</p>'], ['npc_clerk', 'We don\u2019t serve Nails\u2019 people on this street. Masa looks after Minato-s\u014d.'], ['aoi', 'She called them on us.']],
    pre_miR: { fierce: [['ryo', 'Then they came to the right place.']], strategic: [['ryo', 'Three, spread out. She bought them time. Nothing else.']], balanced: [['ryo', 'We\u2019re not here for your shop.']] },
    re_mi: [['', '<p class="dim">The shutter stays down. After a long moment a hand reaches out and turns the Riders\u2019 sticker to the wall.</p>'], ['npc_clerk', 'Fine. Punk street. Don\u2019t expect a discount.'], ['n13flip', 'Minato-s\u014d\u2019s red. Two of four. Nails will want to hear that.']],
    scoutA: [['', '<p class="dim">An engine whines up Minato-s\u014d. A Rider on a motorbike skids to a stop, engine ticking over, and stares at the Punk colours.</p>'], ['n13flip', 'Scout! He\u2019s going to warn the quay.'], ['aoi', 'Then the quay knows we\u2019re coming.']],
    scoutG: [['', '<p class="dim">He guns it. The engine screams off down Minato-s\u014d, flat out for the quay.</p>']],
    scoutR: { fierce: [['ryo', 'Let him. We\u2019re going there anyway.']], strategic: [['ryo', 'He just told us where the next crew is.']], balanced: [['ryo', 'Quay. Now, before they dig in.']] },
    pre_qy: [['npc_courier', 'Garage drops go through Masa\u2019s boys. Always have.'], ['npc_courier', 'He\u2019s here! The schoolkid the scout told you about!'], ['aoi', 'The scout. Two bikes across the garage lane. They knew we were coming.']],
    pre_qyR: { fierce: [['ryo', 'Then they\u2019re all in one place.']], strategic: [['ryo', 'Bikes block their own way out too.']], balanced: [['ryo', 'Keep out of the lane. This is between us and them.']] },
    re_qy: [['npc_courier', '\u2026So I log the garage drops with the Punks now. Masa won\u2019t like it.'], ['n13flip', 'Garage street\u2019s ours. Three of four. One street between us and Masa.']],
    pre_ap: [['npc_attendant', 'Road\u2019s closed. Masa\u2019s orders. You\u2019re not getting down to the yard.'], ['npc_attendant', 'Hey! Over here! They came up the quay!'], ['aoi', 'Bikes across the whole approach. This is the last line before his door.']],
    pre_apR: { fierce: [['ryo', 'Then we go through the last line.']], strategic: [['ryo', 'They hold the street. That means they\u2019re not at his door.']], balanced: [['ryo', 'Last one. Then the yard.']] },
    re_ap: [['npc_attendant', '\u2026I\u2019ll open the road. For whoever\u2019s holding it.'], ['n13flip', 'That\u2019s the whole of Riders\u2019 Ground. Four streets, all Nails\u2019 red.']]
  };
  var SHP = {}, BKP = {}, SCOUT = null, FLASH = null;
  /* the Riders' motorbike, code-painted in the same palette and shapes as the Riders' own street moto prop (C2X 'moto': gunmetal tyres, red tank, black seat, chrome pipe),
     drawn side-on facing right. rider=1 adds the scout sitting on it: a full-body code-painted Rider (orange jumpsuit, black cap, boots on the pegs, hands on the bars). */
  function bikeSvg(flip, rider) {
    var o = '#17141a', W2 = 'stroke="' + o + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
    var bike = '<circle cx="16" cy="60" r="11" fill="#26262e" ' + W2 + '/><circle cx="80" cy="60" r="11" fill="#26262e" ' + W2 + '/><circle cx="16" cy="60" r="3.8" fill="#9aa0aa"/><circle cx="80" cy="60" r="3.8" fill="#9aa0aa"/>' +
      '<path d="M16 60 L34 50 M70 46 L80 60" fill="none" stroke="#3a3842" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="32" y="46" width="22" height="12" rx="3" fill="#4a4452" ' + W2 + '/><path d="M10 56 L30 56" stroke="#c9c9d2" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M28 46 L36 34 L58 33 L66 44 L52 50 L32 50 Z" fill="#b8323a" ' + W2 + '/><rect x="18" y="33" width="20" height="6" rx="2" fill="#1a1422"/>' +
      '<path d="M66 44 L74 26 L82 25" fill="none" stroke="' + o + '" stroke-width="3" stroke-linecap="round"/><ellipse cx="79" cy="33" rx="3.4" ry="3" fill="#fff4b0" ' + W2 + '/>';
    var man = '';
    if (rider) man =
      /* far leg (darker), seat to knee to peg */ '<path d="M30 34 L46 38 L42 52" fill="none" stroke="#a8521c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 53 L47 53" stroke="#1a1422" stroke-width="5" stroke-linecap="round"/>' +
      /* torso leaning forward */ '<path d="M27 35 Q29 20 44 13 L50 18 Q38 24 36 36 Z" fill="#e07a2c" ' + W2 + '/>' +
      /* near leg */ '<path d="M30 35 L50 39 L46 53" fill="none" stroke="' + o + '" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 35 L50 39 L46 53" fill="none" stroke="#e07a2c" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M43 54 L52 54" stroke="#1a1422" stroke-width="5.5" stroke-linecap="round"/>' +
      /* arm to the bars */ '<path d="M46 16 L60 22 L73 26" fill="none" stroke="' + o + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 16 L60 22 L73 26" fill="none" stroke="#e07a2c" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="74" cy="26" r="2.6" fill="#1a1422"/>' +
      /* head + black cap with the brim forward */ '<circle cx="50" cy="8" r="6" fill="#e8b48a" ' + W2 + '/><path d="M44 7 Q45 0 51 0 Q57 1 57 6 Z" fill="#1a1422"/><path d="M55 5 L61 6" stroke="#1a1422" stroke-width="2.4" stroke-linecap="round"/>';
    return '<svg viewBox="0 -4 96 76" width="100%" height="76" style="position:absolute;left:0;bottom:0;' + (flip ? 'transform:scaleX(-1);' : '') + 'overflow:visible">' + bike + man + '</svg>';
  }
  function bikeProp(x, y, flip, rider) { var k = 96 / (typeof SPW === 'number' ? SPW : 64), s = sprite('c2_boso_map', false, k); s.el.style.backgroundImage = 'none'; s.el.innerHTML = bikeSvg(flip, rider); s.x = x; s.y = y; s.k = k; s.el.classList.add('tk', 'tkbike'); s.el.style.pointerEvents = 'none'; try { place(s, 0); } catch (e) {} return s; }
  function wantIds() { return want().map(function (c) { return stOf(c.k); }); }
  function popStreets() {
    var act = nailsRun() && inTown() && (qOn(QD) || q9(QD)), cur = act ? wantIds() : [];
    ['br', 'mi', 'qy', 'ap'].forEach(function (id) {
      var C = SHOP[id], show = act && (stWon(id) || cur.indexOf(id) >= 0) && near(C.c[0], C.c[1], 1100);
      if (show && !alive(SHP[id])) { SHP[id] = npc(C.who, C.at[0], C.at[1], C.fa); } if (!show && SHP[id]) { kill(SHP[id]); SHP[id] = null; }
      var bs = BIKES[id], showB = act && bs && cur.indexOf(id) >= 0 && !stWon(id) && near(C.c[0], C.c[1], 1100);
      if (bs) { if (showB && !(BKP[id] && BKP[id].length && alive(BKP[id][0]))) BKP[id] = bs.map(function (b, i) { return bikeProp(b[0], b[1], i % 2); }); if (!showB && BKP[id]) { BKP[id].forEach(kill); BKP[id] = null; } }
    });
    if (!act) { if (SCOUT) { SCOUT.forEach(kill); SCOUT = null; } }
  }
  function runsKick() { /* Masa first: Wagashi Row's win must open the runners (cq2_s2_runs) right away. Its own chainRepair only runs on a room change,
       so in the fixed order the marker fell back to the locked yard door until the player happened to walk indoors. */
    try { var q = S().q; if (!nailsRun() || q.cq2_s2_waga !== 9 || q.cq2_s2_runs != null || busy() || !root.FFF_S2P2 || typeof FFF_S2P2.chainRepair !== 'function') return; FFF_S2P2.chainRepair(); if (q.cq2_s2_runs != null) ev('world:tk:runs:kick'); } catch (e) {} }
  TK.runsKick = runsKick;
  function preBeats() {
    if (!nailsRun() || !inTown() || !qOn(QD) || busy()) return; var t = T(), cur = wantIds();
    for (var i = 0; i < cur.length; i++) { var id = cur[i], C = SHOP[id]; if (!id || !C || t['p_' + id] || stWon(id) || !near(C.c[0], C.c[1], 330)) continue; if (!alive(SHP[id])) continue;
      t['p_' + id] = 1; sv(); ev('world:tk:pre:' + id); face(SHP[id], W.ryo.x, W.ryo.y); try { c2Face(W.ryo, SHP[id].x, SHP[id].y); } catch (e) {}
      talk(VM['pre_' + id].concat(pp(VM['pre_' + id + 'R'])), function () { try { AU.play('place', { gain: 0.5 }); } catch (e) {} }); return; }
  }
  function flipWash() { /* the street goes Punk red: a one-shot wash (CSS animation, removed after) */
    try { var w = document.getElementById('world'); if (!w) return; if (FLASH && FLASH.parentNode) FLASH.remove(); var d = document.createElement('div'); d.id = 'tkflip';
      d.style.cssText = 'position:absolute;inset:0;z-index:90;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,rgba(230,40,60,.30) 0%,rgba(214,36,58,.42) 55%,rgba(150,16,36,.72) 100%);box-shadow:inset 0 0 0 6px rgba(255,90,100,.55);opacity:0;transition:opacity .3s ease-out';
      w.appendChild(d); FLASH = d; void d.offsetWidth; d.style.opacity = '1'; setTimeout(function () { d.style.transition = 'opacity .7s ease-in'; d.style.opacity = '0'; }, 1000); setTimeout(function () { try { d.remove(); } catch (e) {} if (FLASH === d) FLASH = null; }, 1800); try { AU.play('place', { gain: 0.6 }); } catch (e2) {} } catch (e) {} }
  function rideBy(pts, sp, done, keep) { /* one finite rAF run per leg: the scout sits on his motorbike (one combined prop, so the bike moves with him); keep: he stays put at the end */
    if (!SCOUT) { SCOUT = [bikeProp(pts[0][0], pts[0][1], 1, 1)]; } var a = SCOUT[0], i = 1, last = performance.now(), ph = 0;
    function look(dx, bob) { try { var g = a.el.firstChild; if (g) g.style.transform = (dx < 0 ? 'scaleX(-1) ' : '') + 'translateY(' + bob.toFixed(1) + 'px)'; } catch (e) {} }
    (function step() { if (!alive(a) || SCOUT == null) { SCOUT = null; if (done) done(); return; } var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; var p = pts[i];
      if (!p) { look(-1, 0); if (!keep) { kill(a); SCOUT = null; } if (done) done(); return; }
      var dx = p[0] - a.x, dy = p[1] - a.y, d = Math.hypot(dx, dy), mv = Math.min(d, sp * dt);
      if (d < 2) { i++; requestAnimationFrame(step); return; } a.x += dx / d * mv; a.y += dy / d * mv; ph += dt * 22; look(dx, Math.sin(ph) * 0.9); try { place(a, 0); } catch (e) {} requestAnimationFrame(step); })();
  }
  function scoutRide() { ev('world:tk:scout'); T().sc = 1; sv(); try { sfx && sfx('tick', { gain: 0.3 }); } catch (e) {}
    /* he skids to a stop on Minato-so long enough to be seen (and to see them), then guns it for the quay */
    rideBy([[4820, 3372], [4600, 3372]], 360, function () { talk(VM.scoutA.concat(pp(VM.scoutR)), function () { if (!SCOUT) return; rideBy([[SCOUT[0].x, SCOUT[0].y], [4260, 3374], [3990, 3380]], 190, function () {}); try { talk(VM.scoutG, function () {}); } catch (e) {} }); }, true); }
  function react(id, then) { var t = T(), k = 'r_' + id; if (!VM['re_' + id] || t[k]) { then(); return; } t[k] = 1; sv(); face(SHP[id], W.ryo.x, W.ryo.y);
    var n = ['br', 'mi', 'qy', 'ap'].filter(stWon).length; try { qBanner('RIDERS\u2019 GROUND', n + ' / 4 streets', ST[id].z); } catch (e) {} talk(VM['re_' + id], function () { then(); }); }
  TK.live = function () { return { scout: !!SCOUT, flash: !!(FLASH && FLASH.parentNode) }; }; TK.react = react; TK.popStreets = popStreets; TK.scoutRide = scoutRide; TK.flipWash = flipWash;
  var VO = TK.VO = {
    depOpen: [['n13flip', 'Masa\u2019s yard door is three streets deep. The bridge, the quay, the approach.'], ['n13flip', 'Riders on all of them. Take them and the door\u2019s ours to knock on.'], ['aoi', 'Bridge first. Then Minato-s\u014d street.']],
    br: [['aoi', 'Bridge is ours.']], mi: [['aoi', 'Minato-s\u014d street is red.']],
    qy: [['n13flip', 'Garage street\u2019s ours. One left. The approach.'], ['aoi', 'Right up to Masa\u2019s door.']],
    ap: [['n13flip', 'That\u2019s the approach. Nobody in that yard can call for help now.'], ['ryo', 'Then we knock.'], ['aoi', 'The yard door. Bottom right of the quay.']],
    synOpen: [['aoi', 'Jin\u2019s suits are holding the streets around the strip.'], ['n13flip', 'Chuo-d\u014dri, the east side street, the north-east blocks. Take them and Jin has to come down to the floor.'], ['ryo', 'Chuo-d\u014dri first.']],
    ch: [['aoi', 'Chuo-d\u014dri\u2019s ours. East side street next.']], es: [['aoi', 'Side street\u2019s red. The north-east blocks.']],
    ne: [['n13flip', 'North-east\u2019s ours. The suits are pulling back to the Game Center.'], ['aoi', 'Jin\u2019s on the floor now. He has nowhere else to stand.']]
  };
  function tkBack(win, c) {
    var s = S(), k = c.tkk; if (!k) return;
    if (/^tk_toll/.test(k)) { tollBack(win, c); return; }
    if (!win) return;
    (c.dgks || []).forEach(function (q) { if (/^tk_/.test(q)) s.f[q] = 1; }); sv(); ev('world:tk:won:' + k);
    W.dgF = (W.dgF || []).filter(function (f) { if (f && f.tk && s.f[f.key]) { try { f.s.el.remove(); } catch (e) {} f.gone = 1; return false; } return true; });
    var id = stOf(k); if (!id || !crewDown(k)) return;
    whenFree(function () { takeStreet(id, function () { advance(id); }); });
  }
  function advance(id) {
    var t = T();
    if (qOn(QD) && SHOP[id] && !t['r_' + id]) { react(id, function () { advance(id); }); return; }
    if (qOn(QD)) {
      if (t.dep === 'br' && stWon('br') && stWon('mi')) { t.dep = 'qy'; qStep(QD, 1); sv(); crewSync(); talk([['n13flip', 'South quay next. The garage street.']], function () { if (!t.sc) scoutRide(); }); return; }
      if (t.dep === 'br') { talk(id === 'br' ? [['aoi', 'Bridge is ours. Minato-s\u014d street next.']] : [['aoi', 'Minato-s\u014d street is red.']]); return; }
      if (t.dep === 'qy' && stWon('qy')) { t.dep = 'ap'; qStep(QD, 2); sv(); crewSync(); talk([['aoi', 'Right up to Masa\u2019s door. The approach.']]); return; }
      if (t.dep === 'ap' && stWon('ap')) { t.dep = 'done'; qStep(QD, 3); sv(); crewSync(); talk([['aoi', '{quiet}Four streets for Nails. And one step closer to Masa\u2019s medallion.{/quiet}'], ['ryo', 'Then we knock.'], ['aoi', 'The yard door. Bottom right of the quay.']], function () { qClose(QD); }); return; }
    }
    if (qOn(QJ)) {
      if (t.syn === 'ch' && stWon('ch')) { t.syn = 'es'; qStep(QJ, 1); sv(); crewSync(); talk(VO.ch); return; }
      if (t.syn === 'es' && stWon('es')) { t.syn = 'ne'; qStep(QJ, 2); sv(); crewSync(); talk(VO.es); return; }
      if (t.syn === 'ne' && stWon('ne')) { t.syn = 'done'; qStep(QJ, 3); sv(); crewSync(); talk(VO.ne, function () { qClose(QJ); }); return; }
    }
  }
  if (typeof c2Back === 'function') {
    var back0 = c2Back;
    c2Back = function (win, st0) {
      var r = back0.apply(this, arguments);
      try { var c = st0 && st0.ctx; if (on() && c && c.tkk) tkBack(!!win && !st0.escaped, c); } catch (eB) { ev('world:tk:err:back:' + (eB && eB.message)); }
      return r;
    };
  }

  /* ---------------- Masa: the yard door stays shut until his streets fall ---------------- */
  function p4Done0() { return S().q.cq2_s2_gar === 9; }
  function depGate() { return nailsRun() && p4Done0() && !seal('depot') && !q9(QD) && !T().depSkip; }
  TK.depGate = depGate;
  var P4 = root.FFF_S2P4;
  if (P4 && typeof P4.qDone === 'function') { var p4q0 = P4.qDone; P4.qDone = function () { var r = p4q0.apply(this, arguments); try { if (r && depGate()) return false; } catch (e) {} return r; }; }
  if (typeof c2LmOpen === 'function') { var lmo0 = c2LmOpen; c2LmOpen = function (k) { try { if (k === 'depot' && depGate()) return false; if (nailsRun() && k !== 'arcade' && ORDER.indexOf(k) > 0 && !seal(k) && !pre(k)) return false; } catch (e) {} return lmo0.apply(this, arguments); }; }
  /* ---------------- Jin: the Game Center floor waits for his streets ---------------- */
  function p6() { return root.FFF_S2P6; }
  function p6Stg() { try { return p6().stg(); } catch (e) { return ''; } }
  function synGate() { return nailsRun() && pre('game') && !seal('game') && p6Stg() === 'izak' && !q9(QJ) && !T().synSkip; }
  TK.synGate = synGate;
  if (typeof c2ActC === 'function') {
    var act0 = c2ActC;
    c2ActC = function (k, a) {
      try {
        if (on() && a === 'lm_game' && synGate()) { if (!qOn(QJ)) synOpen(); else talk([['aoi', 'Jin\u2019s suits still hold ' + (synSt() === 'ch' ? 'Chuo-d\u014dri' : synSt() === 'es' ? 'the east side street' : 'the north-east blocks') + '. He won\u2019t come down while they do.']]); return true; }
        if (on() && a === 'lk_depot' && depGate()) { if (!qOn(QD)) depOpen(); else talk([['aoi', 'The Riders still hold ' + (depSt() === 'br' ? 'the bridge side' : depSt() === 'qy' ? 'the garage street' : 'the approach') + '. The yard calls them the second we knock.']]); return true; }
      } catch (eA) { ev('world:tk:err:act:' + (eA && eA.message)); }
      return act0.apply(this, arguments);
    };
  }
  function depOpen() { if (qOn(QD) || q9(QD)) return; T().dep = T().dep || 'br'; qOpen(QD); crewSync(); whenFree(function () { talk(VO.depOpen); }); }
  function synOpen() { if (qOn(QJ) || q9(QJ)) return; T().syn = T().syn || 'ch'; qOpen(QJ); crewSync(); whenFree(function () { talk(VO.synOpen); }); }

  /* ---------------- Nails' Toll ---------------- */
  function tollSt() { return T().toll || ''; }
  function setToll(v) { T().toll = v; sv(); ev('world:tk:toll:' + v); }
  function tollLive() { return nailsRun() && rivals3() && !seal('arcade') && briefed(3); }
  TK.tollSt = tollSt; TK.setToll = setToll; TK.tollLive = tollLive;
  var TOLL = { a: { k: 'tk_toll_a', at: [2000, 470] }, b: { k: 'tk_toll_b', at: [2720, 470] } };
  var CAST = { chiyo: null, flip: null, a: [], b: [] };
  var VT = TK.VT = {
    complain: [['nq_chiyo', 'Ryo-kun. Wait. Please.'], ['nq_chiyo', 'The Riders are gone from the row. Thank you. Truly.'], ['nq_chiyo', 'But Nails put a toll on every shop. Every night. His booth, his book.'],
      ['nq_chiyo', 'We paid Masa\u2019s boys to be left alone. Now we pay a different jacket.']],
    complainR: { fierce: [['ryo', 'That\u2019s not what we took the streets for.']], strategic: [['ryo', 'So the streets changed colour and nothing else.'], ['aoi', 'And every street we took is on his book now.']], balanced: [['ryo', 'I didn\u2019t know. I\u2019ll talk to him.'], ['nq_chiyo', 'He doesn\u2019t talk. He collects.']] },
    flip: [['ryo', 'Flip. Is it true?'], ['n13flip', '\u2026'], ['aoi', 'He won\u2019t even look at us.'], ['', '<p class="dim">Flip lifts the shutter bar off the arcade gate and steps out of the doorway. He doesn\u2019t say a word.</p>'], ['aoi', 'The booth crew\u2019s waiting inside. Two at a time, the way Nails likes it.']],
    pairA: [['c2_punk', 'Toll first. Then you can see the boss.'], ['ryo', 'We already paid. Every street on the map.']],
    pairB: [['c2_punk', 'Booth\u2019s closed to you, kid. Nails\u2019 orders.'], ['aoi', 'Then open it.']],
    boss: [['mb2_arcade', 'Three medallions. You did the work, kid.'], ['mb2_arcade', 'Now the toll. Every street you took pays me. That\u2019s the deal.'],
      ['ryo', 'We didn\u2019t take those streets for you.'], ['mb2_arcade', '\u2026No?'], ['aoi', 'We took them to get to the medallions. And to get them off people like you.'],
      ['mb2_arcade', '{slow}So the recruits were never mine.{/slow}'], ['mb2_arcade', 'Everyone pays. You first.']],
    bossR: { fierce: [['ryo', 'Then I\u2019m done paying.']], strategic: [['ryo', 'Your crew stopped backing you at the gate. Count it.']], balanced: [['ryo', 'Take the toll off, Nails. Or I take your medallion.']] },
    out: [['', '<p class="dim">Nails is down on the tiles in front of his booth. A thread of dark smoke lifts off him and is gone.</p>'], ['mb2_arcade', '\u2026My feet hurt. How long have I been standing in this booth?'],
      ['mb2_arcade', 'A man walked up to the booth once. Hat, long coat. Didn\u2019t pay the toll. Paid me with a deal instead.'], ['mb2_arcade', '\u201cEveryone will pay you.\u201d That\u2019s what he said. I remember the hat. I don\u2019t remember the rest.'],
      ['aoi', 'Same as the others. Someone bought every one of them.']],
    lesson: [['mb2_arcade', 'Toll\u2019s off. Tell the old lady. Tell all of them.'], ['mb2_arcade', 'And kid. The walk I showed you. That was half of it.'], ['mb2_arcade', 'A man who never saw you doesn\u2019t get a fight. You put him down before anyone turns round.'],
      ['ryo', 'That\u2019s not fair.'], ['mb2_arcade', '{slow}Fair\u2019s for people with backup.{/slow}']],
    after: [['n13flip', 'Toll\u2019s off. I told the row myself.'], ['aoi', 'Four medallions. Genji should see them.']]
  };
  function tollOpen() { if (qOn(QT) || q9(QT)) return; setToll('open'); qOpen(QT); }
  function popTown() {
    if (!inTown() || !qOn(QT)) { if (CAST.chiyo && !inTown()) { kill(CAST.chiyo); kill(CAST.flip); CAST.chiyo = CAST.flip = null; } return; }
    if (tollSt() === 'open') {
      if (!alive(CAST.chiyo)) CAST.chiyo = npc('nq_chiyo', ARC_DOOR[0] + 120, ARC_DOOR[1] + 6, Math.PI);
      if (!alive(CAST.flip)) CAST.flip = npc('n13flip', ARC_DOOR[0], ARC_DOOR[1] - 30, Math.PI / 2);
      if (!busy() && near(ARC_DOOR[0] + 60, ARC_DOOR[1], 190)) complainBeat();
    } else { if (CAST.chiyo) { kill(CAST.chiyo); CAST.chiyo = null; } if (CAST.flip) { kill(CAST.flip); CAST.flip = null; } }
  }
  function complainBeat() {
    if (T().tollBeat) return; T().tollBeat = 1; ev('world:tk:toll:complain');
    try { c2Face(W.ryo, CAST.chiyo ? CAST.chiyo.x : ARC_DOOR[0], ARC_DOOR[1]); } catch (e) {} face(CAST.chiyo, W.ryo.x, W.ryo.y);
    talk(VT.complain.concat(pp(VT.complainR)), function () {
      face(CAST.flip, W.ryo.x, W.ryo.y);
      talk(VT.flip, function () { T().tollBeat = 0; setToll('gate'); qStep(QT, 1); try { AU.play('place', { gain: 0.7 }); } catch (eA) {} try { qBanner('NAILS\u2019 TOLL', 'The booth gate is open.', 'Ginko Sh\u014dtengai Arcade'); } catch (eQ) {} });
    });
  }
  function popArcade() {
    if (room() !== 'arcade' || !qOn(QT)) { ['a', 'b'].forEach(function (p) { (CAST[p] || []).forEach(kill); CAST[p] = []; }); return; }
    var st = tollSt(), s = S();
    ['a', 'b'].forEach(function (p) {
      var need = (st === 'gate' && !s.f[TOLL[p].k + '_0']), L = CAST[p];
      if (need && !(L[0] && alive(L[0]))) { var A = TOLL[p].at; CAST[p] = [npc(Pnk, A[0], A[1], Math.PI), npc(Pnk, A[0] + 70, A[1] - 40, Math.PI)]; }
      if (!need && L.length) { L.forEach(kill); CAST[p] = []; }
    });
    if (st === 'gate' && !busy()) ['a', 'b'].forEach(function (p) { var L = CAST[p]; if (L[0] && alive(L[0]) && near(L[0].x, L[0].y, 120) && !W._tkPair) pairFight(p); });
  }
  TK.pop = function () { var o = { st: tollSt(), busy: busy(), q: qOn(QT), room: room() }; popArcade(); o.after = W._tkPair; return o; };
  TK.dbg = function () { return { a: (CAST.a || []).map(function (q) { return [Math.round(q.x), Math.round(q.y), alive(q) ? 1 : 0]; }), b: (CAST.b || []).map(function (q) { return [Math.round(q.x), Math.round(q.y), alive(q) ? 1 : 0]; }), busy: busy(), pair: W._tkPair, ryo: W.ryo && [Math.round(W.ryo.x), Math.round(W.ryo.y)], c2busy: W.c2busy, ticks: TK.ticks, ferr: TK.ferr, room: room() }; };
  function pairFight(p) {
    ev('world:tk:toll:pair:' + p); W._tkPair = 1; var L = CAST[p]; L.forEach(function (q) { face(q, W.ryo.x, W.ryo.y); }); try { c2Face(W.ryo, L[0].x, L[0].y); } catch (e) {}
    talk(p === 'a' ? VT.pairA : VT.pairB, function () { W._tkPair = 0;
      fight([Pnk], false, { dg: 'c2', dgk: TOLL[p].k + '_0', dgks: [TOLL[p].k + '_0', TOLL[p].k + '_1'], tkk: TOLL[p].k, joinIn: { id: Pnk, round: 3, nm: 'Booth Punk', line: 'His partner steps out of the shutters on round 3.' } }); });
  }
  function tollBack(win, c) {
    if (!win) return; var s = S(); (c.dgks || []).forEach(function (q) { s.f[q] = 1; }); sv();
    var p = c.tkk === TOLL.a.k ? 'a' : 'b'; (CAST[p] || []).forEach(function (q) { if (q && q.el) q.el.classList.add('out'); setTimeout(function () { kill(q); }, 500); }); CAST[p] = [];
    if (s.f[TOLL.a.k + '_0'] && s.f[TOLL.b.k + '_0']) whenFree(function () { setToll('boss'); qStep(QT, 2); say('The booth\u2019s clear. Nails is behind the glass.'); });
    else whenFree(function () { say('One pair down. The other\u2019s by the stalls.'); });
  }
  /* the boss: your own base, but this time he fights */
  if (typeof c2LmBoss === 'function') {
    var lmb0 = c2LmBoss;
    c2LmBoss = function (k) {
      try {
        if (k === 'arcade' && nailsRun() && briefDue() >= 0 && !W.c2busy && !W.busy && W.c2n && W.c2n.boss) { briefScene(briefDue()); return; }
        if (k === 'arcade' && tollLive()) {
          var b = W.c2n && W.c2n.boss; if (!b || W.c2busy || W.busy) return;
          if (!qOn(QT)) tollOpen();
          var st = tollSt();
          if (st === 'open') { talk([['mb2_arcade', 'Talk to the row first. They have something to tell you.']]); return; }
          if (st === 'gate') { talk([['mb2_arcade', 'You haven\u2019t paid the booth yet.']]); return; }
          if (st === 'boss') { W.path = []; W.ryo.v = 0; try { stickEnd(); } catch (e) {} c2Face(W.ryo, b.x, b.y); b.el.classList.add('foe');
            talk(VT.boss.concat(pp(VT.bossR)), function () { setToll('fight'); ev('world:tk:toll:fight'); try { AU.music('battle_nails'); } catch (eM) {} c2LmFight('arcade'); }); return; }
          if (st === 'fight') { c2Face(W.ryo, b.x, b.y); talk([['mb2_arcade', 'Again? Fine. Toll\u2019s doubled.']], function () { c2LmFight('arcade'); }); return; }
        }
      } catch (eL) { ev('world:tk:err:boss:' + (eL && eL.message)); }
      return lmb0.apply(this, arguments);
    };
  }
  if (typeof c2BossOut === 'function') {
    var bo0 = c2BossOut;
    c2BossOut = function (k) {
      try { if (k === 'arcade' && nailsRun() && tollSt() === 'fight') { var d = E(); d.dsp = d.dsp || {}; d.dsp.out_arcade = 1; d.dsp.mem_arcade = 1; setToll('sealing'); return VT.out.slice(); } } catch (e) {}
      return bo0.apply(this, arguments);
    };
  }
  function lesson() {
    if (T().cheapT) return; T().cheapT = 1; sv(); ev('world:tk:cheap:lesson');
    if (!cheapMock()) { later(600, function () { whenFree(function () { talk(VT.after, function () { setToll('done'); qStep(QT, 4); qClose(QT); finalStamp(); }); }); }); return; }
    talk(VT.lesson, function () {
      var ok = false; T().cheapOk = 1; try { ok = !!(root.FFF_OPN && root.FFF_OPN.grant('cheap', true)); } catch (e) {} if (!ok) { try { SAVE.gsk = SAVE.gsk || {}; SAVE.gsk.cheap = 1; SAVE.cxNew = SAVE.cxNew || {}; SAVE.cxNew.gsk_cheap = 1; save(); } catch (e2) {} }
      try { qBanner('NEW MOVE', 'Cheap Shot', 'From Nails \u00b7 Alley Cat, part two'); } catch (eB) {}
      later(1600, function () { whenFree(function () { talk(VT.after, function () { setToll('done'); qStep(QT, 4); qClose(QT); finalStamp(); }); }); });
    });
  }
  function finalStamp() { if (T().cqSt) return; T().cqSt = 1; sv(); whenFree(function () { sting(['cq'].concat(Object.keys(NEWB).filter(function (k) { return !won()[k] && k !== 'cq'; }).slice(0, 3))); }); }
  /* Cheap Shot (Alley Cat part 2) belongs to Nails' lesson on the Punks route, not the silent first-seal grant */
  function cheapMock() { return !!root.FFF_TK_CHEAP; } /* P4c is a first pass for Erik's review: off by default (today's first-seal grant stays) */
  TK.cheapMock = cheapMock;
  if (root.FFF_OPN && typeof root.FFF_OPN.grant === 'function') {
    var og0 = root.FFF_OPN.grant;
    root.FFF_OPN.grant = function (k) { try { if (k === 'cheap' && cheapMock() && nailsRun() && !T().cheapOk) { T().cheapLater = 1; ev('world:tk:cheap:defer'); return false; } } catch (e) {} return og0.apply(this, arguments); };
  }
  if (cheapMock()) try { if (typeof OPN_CX !== 'undefined' && OPN_CX.cheap) OPN_CX.cheap.explain = 'Nails taught you the rest at the toll booth: a man who never saw you doesn\u2019t get a fight. Walk up behind him and put him down before anyone turns round.'; } catch (eX) {}

  /* ---------------- Genji: the turn-in hears about the toll (P4b) ---------------- */
  if (typeof c2sGenjiTurn === 'function') {
    var gt0 = c2sGenjiTurn;
    c2sGenjiTurn = function () {
      var arcPend = false; try { var e = E(); arcPend = nailsRun() && e.seal_arcade && !e.sealIn_arcade && q9(QT); } catch (e0) {}
      var r = gt0.apply(this, arguments);
      try { if (r && arcPend) r.lines = [['kurogane', 'Nails\u2019 medallion. He didn\u2019t hand this one over.'], ['ryo', 'He put a toll on the streets we took. We took it off.'], ['kurogane', 'Good. A crew that only takes is just another coat.']].concat(r.lines || []); } catch (e1) {}
      return r;
    };
  }

  /* ---------------- Nails' orders: a briefing before each boss, a debrief after each medallion (Erik t1272u / t1273u) ----------------
     Played straight in front of Nails, with Flip as his runner; on the way out a short Ryo / Aoi aside shows the cover.
     The debrief is the step that unlocks the next target. Old saves already past a step count as briefed. */
  var BK = ['b0', 'd1', 'd2', 'd3'];
  function legacy(i) { var s = S(), e = E();
    if (i === 0) return s.q.cq2_s2_waga != null || ORDER.some(function (q) { return seal(q); });
    if (i === 1) return seal('sento') || !!NS().udon || s.q.cq2_nq_west != null;
    if (i === 2) return seal('game') || s.q.cq2_s2_jin != null || ['izak', 'met', 'won', 'done'].indexOf(p6Stg()) >= 0; /* Jin's chain already under way (izakaya tip onward) counts as debriefed: older saves and test fast-forwards set the stage directly */
    if (i === 3) return seal('arcade') || qOn(QT) || q9(QT); return true; }
  function briefed(i) { return !!T()[BK[i]] || legacy(i); }
  TK.briefed = briefed;
  function briefDue() { if (!nailsRun() || !introDone()) return -1; for (var i = 0; i < 4; i++) { if (briefed(i)) continue; if (i === 0 || seal(ORDER[i - 1])) return i; return -1; } return -1; }
  TK.briefDue = briefDue;
  var NB = TK.NB = {
    b0: [['mb2_arcade', 'Sit down. Not on the crate. That\u2019s Flip\u2019s.'], ['mb2_arcade', 'Here\u2019s the job. When we\u2019re done, every street on that map is Punk red.'], ['aoi', 'Every street. Four crews.'],
      ['mb2_arcade', 'One at a time. Masa first. His Riders run on a schedule, and schedules break.'], ['mb2_arcade', 'Hit Wagashi Row hard. His scouts will run to the quay to warn him.'],
      ['mb2_arcade', 'Follow the runners. The bridge, Minato-s\u014d, the south quay, the approach. Street by street, up to his yard door.'], ['n13flip', 'I\u2019ll be on the row. Two of ours when it counts.']],
    b0R: { fierce: [['ryo', 'Then we start tonight.']], strategic: [['ryo', 'Cut the schedule, then the man.']], balanced: [['ryo', 'And the people who live on those streets?'], ['mb2_arcade', 'Keep them out of it. Red streets pay better with the shops open.']] },
    b0E: [['mb2_arcade', 'Go. Flip, the row.']],
    a0: [['aoi', '{quiet}He wants the map. We want what\u2019s on Masa\u2019s door.{/quiet}'], ['ryo', 'The medallion. And whatever it\u2019s been taking out of the people around it.'], ['aoi', 'Then we smile at Nails until we have all four.']],
    d1: [['', '<p class="dim">Nails turns Masa\u2019s medallion over in his fingers. For a moment the light on it goes purple.</p>'], ['mb2_arcade', 'Masa\u2019s token. Clean work.'], ['mb2_arcade', 'Keep it. I don\u2019t carry other men\u2019s medals.'],
      ['aoi', 'You could have taken the depot yourself.'], ['mb2_arcade', '{slow}Could have.{/slow} I wanted to see if you would.']],
    d1R: { fierce: [['ryo', 'Now you\u2019ve seen.']], strategic: [['ryo', 'And now you know we can.']], balanced: [['ryo', 'Nobody on the quay got hurt. That matters to us.']] },
    d1E: [['mb2_arcade', 'G\u014dda next. The Hustlers hold the west. The udon corner, the side street, the hotel row, the wall.'], ['mb2_arcade', 'Start at Kitsune Udon. Take the corner and the west follows. Then his bathhouse.'], ['n13flip', 'Udon corner. I\u2019ll text when the shutter goes up.']],
    a1: [['ryo', '{quiet}Did you see his hands when he held it?{/quiet}'], ['aoi', 'Purple. Same as the seals.'], ['ryo', 'Whatever is in those medallions has him too.'], ['aoi', 'Then we keep them away from him. Smile. Walk.']],
    d2: [['mb2_arcade', 'The big man. Heard he hit the tiles hard.'], ['aoi', 'He fought for his crew.'], ['mb2_arcade', 'Funny thing. Two medallions, and neither one is on my counter.'], ['mb2_arcade', '{slow}Why is that, kid?{/slow}']],
    d2R: { fierce: [['ryo', 'Because I took them. You want them, come and get them.'], ['mb2_arcade', 'Ha. That\u2019s the right answer.']], strategic: [['ryo', 'Because the coat counts them. If they sit on your counter, he comes here first.'], ['mb2_arcade', '\u2026Good. Keep thinking like that.']], balanced: [['ryo', 'You told me to keep them. Your words.'], ['mb2_arcade', 'So I did. Don\u2019t make me regret it.']] },
    d2E: [['mb2_arcade', 'Jin. He thinks he\u2019s the house. Every table on the strip is his.'], ['mb2_arcade', 'So we don\u2019t play his tables. Chuo-d\u014dri, the east side street, the north-east blocks first. Then his places on the strip, until someone tells you where he sits.'], ['n13flip', 'He watches the floor on cameras. Walk soft.']],
    a2: [['aoi', '{quiet}That was close.{/quiet}'], ['ryo', 'He\u2019s counting. He just doesn\u2019t know what yet.'], ['aoi', 'Two more. Don\u2019t give him a reason.']],
    d3: [['', '<p class="dim">Nails sets three tokens in a row on his toll counter. The purple in them catches the lamp.</p>'], ['mb2_arcade', 'Masa\u2019s schedule. G\u014dda\u2019s water. Jin\u2019s house. All Punk red.'], ['aoi', 'Then the job\u2019s done.'],
      ['mb2_arcade', '{slow}Almost.{/slow} Now the whole map pays. That was always the job.'], ['ryo', 'Pays who?'], ['mb2_arcade', 'The booth. Go walk the row. See how it looks from the street.'], ['n13flip', '\u2026']],
    a3: [['ryo', '{quiet}He was never taking the streets back for anyone.{/quiet}'], ['aoi', 'Then the cover ends tonight.']]
  };
  var BFLIP = null, ASIDE = null;
  function bossPulse() { /* the medallion's purple, on Nails only, once inside the scene (the v4.24 wisp canvas; finite, no loop) */
    try { var b = W.c2n && W.c2n.boss; if (!b || !b.el) return; var el = b.el, f0 = el.style.filter || '';
      el.style.transition = 'filter .6s ease'; el.style.filter = 'drop-shadow(0 0 4px rgba(150,110,255,.95)) drop-shadow(0 0 12px rgba(150,110,255,.6))'; /* the ghost-wisp purple already in the CSS */
      setTimeout(function () { try { el.style.filter = f0; setTimeout(function () { el.style.transition = ''; }, 700); } catch (e2) {} }, 4200);
      if (typeof spiritWisp === 'function') spiritWisp(el.getBoundingClientRect(), false, 'nails_pulse'); } catch (e) {} }
  function briefScene(i) {
    var k = BK[i], b = W.c2n && W.c2n.boss; ev('world:tk:brief:' + k);
    var L = NB[k].concat(NB[k + 'R'] ? pp(NB[k + 'R']) : [], NB[k + 'E'] || []);
    if (b) { W.path = []; W.ryo.v = 0; try { stickEnd(); } catch (e) {} c2Face(W.ryo, b.x, b.y); }
    if (i === 1 || i === 3) setTimeout(bossPulse, 300);
    talk(L, function () { T()[k] = 1; ASIDE = 'a' + i; sv(); ev('world:tk:briefed:' + k);
      var nx = ['Masa\u2019s Riders', 'G\u014dda\u2019s Hustlers', 'Jin\u2019s Syndicate', 'The toll'][i];
      try { qBanner('NAILS\u2019 ORDERS', nx, i === 3 ? 'Walk the row.' : i === 0 ? 'Wagashi Row first.' : i === 1 ? 'Kitsune Udon first.' : 'Chuo-d\u014dri first.'); } catch (eQ) {} });
  }
  function briefPop() { var due = briefDue(); if (room() !== 'arcade' || due < 0) { if (BFLIP) { kill(BFLIP); BFLIP = null; } return; }
    if (!alive(BFLIP)) { var L = C2LM.arcade; BFLIP = npc('n13flip', L.bat[0] - 110, L.bat[1] + 80, -Math.PI / 4); } }
  function asideTick() { if (!ASIDE || !inTown() || busy()) return; var k = ASIDE; ASIDE = null; talk(NB[k] || []); ev('world:tk:aside:' + k); }
  function nailsAt() { /* the marker goes where Nails actually stands (the Nails intro module places him away from C2LM.arcade.bat) */ var b = W.c2n && W.c2n.boss; return b && alive(b) ? { bat: [b.x, b.y] } : C2LM.arcade; }
  function briefT() { var i = briefDue(); if (i < 0) return null; var q = { qid: LOCKS, kind: 'main', dg: 'c2', rooms: [], n: 'Nails\u2019 Orders' };
    if (room() === 'arcade') { var L = nailsAt(); return Object.assign(q, { lab: 'Nails', x: L.bat[0], y: L.bat[1] - 90, c2: 'arcade', loc: 'Ginko Sh\u014dtengai Arcade \u00b7 Nails\u2019 orders' }); }
    return Object.assign(q, { lab: 'Nails', x: ARC_DOOR[0], y: ARC_DOOR[1] - 80, c2: 'town', loc: 'Ginko Sh\u014dtengai Arcade \u00b7 ' + (i === 0 ? 'Nails\u2019 orders' : 'report to Nails') }); }
  TK.briefT = briefT;

  /* ---------------- markers + journal ---------------- */
  var X3 = [2560, 3190];
  function onb() { var e = E(); return on() && !e.run_fac && !e.solo && c2Seals() === 0; }
  function tgt() {
    var s = S(), qa = s.qa, e = E();
    if (onb() && (qa === LOCKS || qa === 'cq2_clash')) return { qid: qa, kind: 'main', lab: 'Wagashi row', x: X3[0], y: X3[1] - 70, dg: 'c2', c2: 'town', rooms: [], loc: 'Wagashi row \u00b7 Nails\u2019 Punks against Masa\u2019s Riders', n: qa === LOCKS ? 'Four Corners' : (C2Q[qa] && C2Q[qa].n) || '' };
    if (!nailsRun()) return null;
    var bT = briefT(); if (bT && (qa === LOCKS || !qa || qa === QD || qa === QJ)) return bT;
    function streetT(id, qid) { var c = ST[id]; return { qid: qid, kind: 'main', lab: c.z, x: c.at[0], y: c.at[1] - 70, dg: 'c2', c2: 'town', rooms: [], loc: c.z + ' \u00b7 ' + c.n, n: QM[qid].n }; }
    if (qa === QD && qOn(QD)) { var d = depSt(); if (d === 'br') return streetT(stWon('br') ? 'mi' : 'br', QD); if (d === 'qy') return streetT('qy', QD); if (d === 'ap') return streetT('ap', QD); }
    if (qa === QJ && qOn(QJ)) { var j = synSt(); if (j === 'ch' || j === 'es' || j === 'ne') return streetT(j, QJ); }
    if (tollLive() && (qa === QT || qa === LOCKS)) {
      var st = tollSt(), q = { qid: QT, kind: 'main', dg: 'c2', rooms: [], n: QM[QT].n };
      if (room() === 'arcade') { if (st === 'gate') { var p = S().f[TOLL.a.k + '_0'] ? TOLL.b : TOLL.a; return Object.assign(q, { lab: 'Booth crew', x: p.at[0], y: p.at[1] - 80, c2: 'arcade', loc: 'Ginko Sh\u014dtengai Arcade \u00b7 the booth crew' }); }
        var L = nailsAt(); return Object.assign(q, { lab: 'Nails', x: L.bat[0], y: L.bat[1] - 90, c2: 'arcade', loc: 'Ginko Sh\u014dtengai Arcade \u00b7 Nails, at the toll booth' }); }
      return Object.assign(q, { lab: st === 'open' || !st ? 'Ginko arcade' : 'Arcade gate', x: ARC_DOOR[0], y: ARC_DOOR[1] - 80, c2: 'town', loc: 'Ginko Sh\u014dtengai Arcade \u00b7 ' + (st === 'open' || !st ? 'the shopkeepers at the gate' : 'the toll booth') });
    }
    /* after the depot seal, Off Schedule's old marker (the yard door) must never come back: past the fourth seal it is Tetsu / Genji / the Tower */
    if (qa === LOCKS && seal('depot') && c2Seals() >= 4) {
      if (e.roofTold || e.banRe || e.bossWon) return null;
      if (!e.ckSlip) return { qid: LOCKS, kind: 'main', lab: 'Tetsu', x: C2BOUNCER[0], y: C2BOUNCER[1] + 70, dg: 'c2', c2: 'town', rooms: [], loc: 'Club Kitsune \u00b7 Punk Tetsu\u2019s back office', n: 'Four Corners' };
      return { qid: LOCKS, kind: 'main', lab: 'Genji', x: 740, y: 700, dg: 'c2', c2: 'gym', rooms: ['gym'], loc: 'Kurogane Boxing Gym \u00b7 Genji', n: 'Four Corners' };
    }
    return null;
  }
  function outOfOrder(t) { try { if (!nailsRun() || !t) return false; if (/^cq2_n_/.test(String(t.qid || ''))) return false; if (/^cq2_s2_(waga|runs|boat|gar|depot)$/.test(String(t.qid || '')) || /^cq2_s2_(waga|runs|boat|gar|depot)$/.test(String(S().qa || ''))) return false; /* Masa's own chain (first in the order) is never out of order */ /* the Nails intro (Meet / Tin / Look) points where it points */ var s2 = (t.lab || '') + ' ' + (t.loc || '');
      if (!pre('sento') && /Udon|Kitsune-no-Yu|G\u014dda|West side street|Hotel Row|west wall|Kissa/i.test(s2)) return true;
      if (!pre('game') && /Neon Game|Jin|Syndicate|izakaya|Ramen|Karaoke/i.test(s2) && !/Tetsu|Club Kitsune/.test(s2)) return true; return false; } catch (e) { return false; } }
  function orderT() { var nx = nextBoss(); if (!nx || nx === 'arcade') return null; var d = c2DoorOf(nx), L = C2LM[nx];
    return { qid: LOCKS, kind: 'main', lab: L.n.split(' ')[0], x: d.at[0], y: d.at[1] - 80, dg: 'c2', c2: 'town', rooms: [], loc: (typeof C2LMZ === 'object' ? C2LMZ[nx] + ' \u00b7 ' : '') + L.n, n: 'Four Corners' }; }
  TK.orderT = orderT;
  function depotStale(t) { try { return nailsRun() && seal('depot') && t && /depot|yard/i.test((t.lab || '') + ' ' + (t.loc || '')) && S().qa === LOCKS; } catch (e) { return false; } }
  TK.tgt = tgt;
  if (typeof c2QT === 'function') { var qt0 = c2QT; c2QT = function () { try { var t = tgt(); if (t) return t; } catch (e) { ev('world:tk:err:qt:' + (e && e.message)); }
    var r = qt0.apply(this, arguments); try { if (nailsRun() && depotStale(r) && c2Seals() < 4) { var bT2 = briefT(); if (bT2) return bT2;  if (nextBoss() === 'sento' && !NS().udon) return { qid: LOCKS, kind: 'main', lab: 'Kitsune Udon', x: 950, y: 3300, dg: 'c2', c2: 'town', rooms: [], loc: 'Kitsune Udon \u00b7 the udon corner, G\u014dda\u2019s west', n: 'Four Corners' }; var oT2 = orderT(); if (oT2) return oT2; } if (outOfOrder(r)) { ev('world:tk:qt:order'); var oT = orderT(); if (oT) return oT; } if (depotStale(r)) { ev('world:tk:qt:nodepot'); var e2 = E(); if (e2.roofTold) { var dT = c2DoorOf('roof'); return { qid: LOCKS, kind: 'main', lab: 'Tower', x: dT.at[0], y: dT.at[1] - 80, dg: 'c2', c2: 'town', rooms: [], loc: 'Central Tower \u00b7 the door', n: 'Four Corners' }; } } } catch (e3) {} return r; }; }
  if (typeof c2LocksT === 'function') { var lt0 = c2LocksT; c2LocksT = function () { try { if (S().qa === LOCKS) { var t = tgt(); if (t) return t; } } catch (e) {} return lt0.apply(this, arguments); }; }
  if (typeof c2QDetail === 'function') {
    var qd0 = c2QDetail;
    c2QDetail = function (id, o) {
      var r = qd0.apply(this, arguments);
      try {
        if (!r || id !== LOCKS) return r;
        if (onb() && r.rich && !r.rich.tk) { r.rich.tk = 1; r.rich.unshift({ lab: 'Back Nails\u2019 Punks at Wagashi row', state: 'cur', sec: 'The takeover route', hint: 'Punks against Riders. Back the Punks and Nails gives you the streets to take.' });
          r.steps = r.rich.map(function (x) { return [x.lab, x.state === 'ok']; }); }
        if (nailsRun() && rivals3() && !seal('arcade') && r.rich) {
          var hit = false; r.rich.forEach(function (x) { if (!x || x.state === 'ok') return; if (!hit && /Nails|Ginko|arcade|Punks/i.test(x.lab || '')) { x.state = 'cur'; x.hint = 'Nails\u2019 Toll. The Ginko arcade, the toll booth.'; hit = true; } else if (x.state === 'cur') x.state = 'pend'; });
          if (!hit) r.rich.push({ lab: 'Nails, at the Ginko arcade toll booth', state: 'cur', sec: 'Last medallion', hint: 'Nails\u2019 Toll.' });
          r.steps = r.rich.map(function (x) { return [x.lab, x.state === 'ok']; }); r.prog = '3 / 4 medallions \u2014 next: Ginko Sh\u014dtengai Arcade \u00b7 Nails';
        }
      } catch (eD) { ev('world:tk:err:qd:' + (eD && eD.message)); }
      return r;
    };
  }
  if (typeof v640Rows === 'function') { var rows0 = v640Rows; v640Rows = function (done) { var rows = rows0.apply(this, arguments) || [], s = S(); try { if (on()) [QT, QJ, QD].forEach(function (id) { var q = s.q[id]; if (q != null && !rows.some(function (x) { return x.id === id; }) && (done ? q === 9 : q !== 9)) rows.unshift({ id: id, kind: 'main', n: QM[id].n }); }); } catch (e) {} return rows; }; }

  /* ---------------- repair / flow (rides c2Frame, 4 Hz) ---------------- */
  function repair() {
    sealLines();
    if (!nailsRun()) return;
    if (!introDone() && !seal('depot') && E().n13r !== 'dep') { E().n13r = 'dep'; E().n13b = 'X3'; } /* Nails' rival lead is Masa (Wagashi row) */
    if (!T().reg && blkReg()) { T().reg = 1; quietWin(['home', 'south']); sv(); }
    blkReg(); zonesReg();
    var s = S(), w = won();
    if (s.q.cq2_s2_runs === 9 && !w.east) { w.east = 1; sv(); }
    /* older saves: chains already past a gate */
    if (seal('depot') && !stWon('ap')) { ['br', 'mi', 'qy', 'ap'].forEach(function (id) { T()['w_' + id] = 1; }); quietWin(['bridge', 'mstr', 'quay', 'appr']); if (qOn(QD)) qClose(QD); sv(); }
    if (seal('game') && !stWon('ne')) { ['ch', 'es', 'ne'].forEach(function (id) { T()['w_' + id] = 1; }); quietWin(['chuo', 'eside', 'ne']); if (qOn(QJ)) qClose(QJ); sv(); }
    if (seal('depot') && !seal('game') && ['met', 'won', 'done'].indexOf(p6Stg()) >= 0 && !q9(QJ)) { T().synSkip = 1; }
    if (depGate() && !qOn(QD) && s.qa !== QD && inTown()) depOpen();
    if (synGate() && !qOn(QJ) && inTown()) synOpen();
    if (tollLive() && !qOn(QT) && !q9(QT)) tollOpen();
    if (seal('arcade') && qOn(QT) && (tollSt() === 'sealing' || tollSt() === 'fight')) whenFree(lesson);
    if (seal('arcade') && !qOn(QT) && !q9(QT)) { /* sealed before this build: Cheap Shot stays wherever it came from */ T().cheapOk = 1; }
  }
  function stamps() {
    if (!nailsRun() || busy() || !inTown()) return; var w = won(), t = T();
    if (seal('sento') && !t.hSt && !w.hblk) { t.hSt = 1; sv(); sting(['hblk', 'motors']); return; }
    if (seal('depot') && !t.ySt && !w.yards) { t.ySt = 1; sv(); sting(['yards']); return; }
    if (seal('game') && !t.sSt) { t.sSt = 1; sv(); sting(['strip', 'synq']); return; }
  }
  var acc = 0, lastRoom = null;
  if (typeof c2Frame === 'function') {
    var fr0 = c2Frame;
    c2Frame = function (dt) {
      fr0.apply(this, arguments);
      try { if (!nailsRun() && !onb()) { if (SEALN0) sealLines(); return; } acc += dt || 0.016; var k = room(); if (k !== lastRoom) { lastRoom = k; acc = 1; }
        if (acc < 0.25) return; acc = 0; TK.ticks = (TK.ticks | 0) + 1;
        repair(); if (inTown()) { crewSync(); popTown(); stamps(); asideTick(); popStreets(); preBeats(); runsKick(); } popArcade(); briefPop();
      } catch (eF) { if (!TK.ferr) { TK.ferr = String(eF && eF.message); ev('world:tk:err:frame:' + (eF && eF.message)); } }
    };
  }
  /* the arcade holds the world still while Nails is on screen and Ryo stands idle (bossHoldStill), so c2Frame pauses there:
     the booth crew check also rides dlgGuard, which runs on every frame, throttled the same way */
  var accA = 0;
  if (typeof dlgGuard === 'function') { var dg0 = dlgGuard; dlgGuard = function (dt) { var r = dg0.apply(this, arguments); try { if (W.inside && W.inside.id === 'c2_arcade' && nailsRun() && qOn(QT)) { accA += dt || 0.016; if (accA >= 0.25) { accA = 0; popArcade(); } } if (W.inside && W.inside.id === 'c2_arcade' && nailsRun() && briefDue() >= 0) { accA += 0; briefPop(); } } catch (e) {} return r; }; }
  TK.repair = repair;
  ev('world:tk:ready');
  } catch (eAll) { try { ev('world:tk:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
