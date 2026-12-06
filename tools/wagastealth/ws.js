/* FFF_WST (waga-stealth): Wagashi Row as a stealth street map (Erik t1419u-t1432u; standing Ch2+ rules + the route schema in HANDOFF.md).
 * ONE street (geometry, art, stations, hides, the battle stage) is built once and reused by every takeover route. Everything route-specific
 * (who holds the row, how many by difficulty, their throwable, the attacking side's intro / whistle character, end crew, banner art + colour,
 * title card, stamp, debrief lines, the quest hooks) comes from FFF_WST.routes[id]. Nails' route is live; 'stub' is a placeholder that is never reachable.
 * Rules: unseen = Alley Cat / ambush from behind (no labels: things you can use glint; approaching an unaware man's back triggers it). Seen ("!") =
 * an overpowered crew; caught at the zone-1 pair = zone 2 as wave 2; any alarm while the scout is up = he rides. "?" = a ~0.5 s recoverable warning.
 * Running inside hearing = heard at once; walking = the Ch1-style delay; a heard close encounter is only caught if he survives round 1 (he calls out).
 * Pull size = Difficulty (1/2/3). Throwables (one per guard group) split a man off. Flip's (the route's) whistle: once per street. Masa's Alert
 * (town map only): one notch per street where Ryo got caught; the next street posts +1 man per notch; the depot reads its starting Heat from it.
 * Wraps only, installed after load (outermost). No always-on loops: the room rides c2Frame; transitions are finite CSS / WAAPI. */
(function () {
  try {
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || !root.FFF_S2 || typeof C2R === 'undefined' || typeof c2Go !== 'function') { try { ev('world:ws:skip'); } catch (e0) {} return; }
  var S2 = root.FFF_S2;
  /* MS_HOOK: street registry. tools/masastreets/apply.py instances this same engine once per extra street; __MSDEF is that street's definition (absent for Wagashi Row). */
  var DEF = (typeof __MSDEF !== 'undefined' && __MSDEF) || null, GID = DEF ? DEF.gid : 'ws_gate';
  var WS = DEF ? DEF.ns : (root.FFF_WST = { v: 2 });
  /* ================= THE STREET (shared by every route) ================= */
  var STREET = WS.STREET = (DEF && DEF.street) || { /* MS_HOOK */
    key: 'wagast', rid: 'c2_waga_st', name: 'Wagashi Row', w: 600, h: 1820,
    gate: { r: [2500, 3150, 2620, 3262], at: [2560, 3236], out: [2560, 3300] }, townNpcAt: [2468, 3238], entry: [300, 1772],
    alley: [104, 1690],                 /* where the intro character slips off into the alleys */
    roofX: 92,                          /* the west roof ledge the whistle character pops up on (x; y follows the camera's top) */
    lamps: [{ x: 300, y: 1700, r: 100 }, { x: 200, y: 1500, r: 85 }, { x: 330, y: 1240, r: 95 }, { x: 345, y: 900, r: 115 }, { x: 470, y: 330, r: 100 }, { x: 150, y: 560, r: 80 }],
    /* station slots: posts + routines on this street. The route's groups pick from them (in order); 'x*' are Alert-notch extras. */
    stations: {
      r1: { x: 215, y: 1500, fa: Math.PI, rng: 170, ang: 28, pose: 'shove' }, r2: { x: 330, y: 1330, fa: Math.PI / 2, rng: 270, ang: 36, pose: 'smoke' },
      r3: { x: 330, y: 862, fa: 2.36, rng: 260, ang: 34, pose: 'look' }, r4: { x: 470, y: 760, fa: 0, rng: 110, ang: 28, pose: 'kneel' },
      r5: { x: 280, y: 1000, fa: 0, rng: 190, ang: 36, pose: 'pace', pace: [280, 430] },
      r6: { x: 230, y: 262, fa: -Math.PI / 2, rng: 160, ang: 26, pose: 'chat' }, r7: { x: 300, y: 258, fa: -Math.PI / 2, rng: 160, ang: 26, pose: 'chat2' },
      r8: { x: 440, y: 268, fa: Math.PI / 2, rng: 330, ang: 30, pose: 'bike', scout: 1, bike: [444, 300] },
      x1: { x: 250, y: 1585, fa: -Math.PI / 2, rng: 180, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 410, y: 1090, fa: Math.PI, rng: 200, ang: 30, pose: 'idle', extra: 1 },
      x3: { x: 360, y: 340, fa: Math.PI / 2, rng: 200, ang: 28, pose: 'idle', extra: 1 }
    },
    hides: [{ id: 'cart', at: [405, 1652], r: [380, 1636, 432, 1672] }, { id: 'vend', at: [448, 1392], r: [434, 1366, 462, 1420] }, { id: 'noren', at: [124, 1242], r: [102, 1212, 142, 1272] },
      { id: 'crates', at: [150, 1015], r: [140, 992, 162, 1040] }, { id: 'vent', at: [196, 806], r: [178, 788, 214, 824], timed: 1 }, { id: 'van', at: [180, 400], r: [166, 364, 194, 440] }],
    peeks: [{ id: 'npc_clerk', alt: 'nq_chiyo', x: 132, y: 1500, d: 1 }, { id: 'npc_ramen', alt: 'npc_clerk', x: 468, y: 1150, d: -1 }, { id: 'nq_chiyo', alt: 'npc_clerk', x: 132, y: 880, d: 1 }],
    keeper: { id: 'npc_clerk', alt: 'nq_chiyo', x: 158, y: 1500 }
  };
  var KEY = STREET.key, RID = STREET.rid, RW = STREET.w, RH = STREET.h, PXK = 1.5, GATE = STREET.gate, ENTRY = STREET.entry, LAMPS = WS.LAMPS = STREET.lamps, HIDES = WS.HIDES = STREET.hides;
  var CFG = WS.CFG = { qT: 0.5, qCaught: false, qCd: 1.1, coreR: 0.6, coreA: 0.7, hearR: 140, closeR: 100, walkR: 110, walkT: 0.9, walkTurn: 0.6,
    acR: 165, acAuto: 58, hideSeeR: 40, litK: 1.3, rimK: 1.15, opK: 1.4, opDmg: 1, whistleT: 4.2, seenT: 0.7, lockT: 1.8, grace: 1.2,
    chK: 1.0,               /* every character on the street at the town-map scale (Ryo's town height = SPH; Erik t1428u / t1429u) */
    throwR: 200, lookT: 4.0, lureR: 360, freeze: 0.3 };
  if (DEF && DEF.cfg) Object.assign(CFG, DEF.cfg); /* MS_HOOK */
  /* ================= THE ROUTES (who holds the row, who takes it) ================= */
  var R0 = 'c2_boso';
  var ROUTES = WS.routes = (DEF && DEF.routes) || { /* MS_HOOK */
    /* Nails' route: Masa's Riders hold the row. Counts mirror the S2 quest's own crews (s2_w1 = 2, s2_w2 = 3, the s2_x clash = 3), all c2_boso, like tk.js ST. */
    nails: { id: 'nails', live: true, save: 'ws', pre: 'ws_', turf: 'x3', /* FFF_TURFMAP street id painted red on the town map */
      quest: {
        active: function () { try { return S2.qOn() && S2.stg() === 'wst'; } catch (e) { return false; } },
        campaign: function () { return true; },  /* the Masa takeover runs on after the row: the Alert bar stays on the town map */
        take: function () { var sf = S().f; ['s2_w1_0', 's2_w1_1', 's2_w2_0', 's2_w2_1', 's2_w2_2', 's2_x_0', 's2_x_1', 's2_x_2'].forEach(function (k) { sf[k] = 1; });
          try { S2.takeX3Turf(); } catch (e1) {} try { S2.setStg('done'); } catch (e2) {} try { S2.qClose(); } catch (e3) {} /* no flipWash: the street's own soft vignette + the map paint carry the takeover (Erik) */ }
      },
      defenders: { crew: 'masa', name: 'Masa\u2019s Riders', sprite: R0, ground: 'Masa\u2019s ground', alertLabel: 'Masa\u2019s alert', groups: [
        { z: 1, name: 'the pair on the mochi shop', stations: ['r1', 'r2', 'x1'], count: { 1: 2, 2: 2, 3: 2 }, throwable: { at: [366, 1708], kind: 'bottle' } },
        { z: 2, name: 'the yard crew', stations: ['r3', 'r4', 'r5', 'x2'], count: { 1: 3, 2: 3, 3: 3 }, throwable: { at: [196, 1054], kind: 'can' } },
        { z: 3, name: 'the canal end', stations: ['r6', 'r7', 'r8', 'x3'], count: { 1: 3, 2: 3, 3: 3 }, scout: 'r8', throwable: { at: [170, 470], kind: 'tile' } } ] },
      attacker: { side: 'nails', introChar: 'n13flip', whistleChar: 'n13flip', endCrew: ['c2_punk', 'c2_punk'], ground: 'Nails\u2019 ground', color: '214,36,58',
        banner: { cloth: '#d6243a', glyph: '\u7d05', slip: '#8a5ad8', lan: '255,60,60', lanFill: '#e0303e' }, shopkeeperRecolor: 'nails_purple',
        intro: function (I) { return [['n13flip', I.total + ' of Masa\u2019s on the row tonight. ' + I.groups + '. The one on the bike is a scout.'], ['n13flip', 'Drop every one of them. Quiet. If the scout sees you, he rides for the quay.'], ['n13flip', 'Need heads turned, call me. I whistle once. Then I\u2019m gone.']]; },
        fin: [['n13flip', 'That\u2019s the row.'], ['c2_punk', 'Red\u2019s up!']], finClean: [['n13flip', 'Nobody saw a thing.']], finSeen: [['n13flip', 'Loud. But it\u2019s ours.']],
        debrief: { unseen: ['mb2_arcade', 'And Wagashi Row. Nobody saw a thing. Good.'] } } },
    /* PLACEHOLDER ONLY (never reachable, not shipped as content): proves the street swaps sides from config. Masa's route taking the row back from Nails' Punks. */
    stub: { id: 'stub', live: false, save: 'wsz', pre: 'wz_',
      quest: { active: function () { return false; }, campaign: function () { return false; }, take: function () {} },
      defenders: { crew: 'nails', name: 'Nails\u2019 Punks', sprite: 'c2_punk', ground: 'Nails\u2019 ground', alertLabel: 'Nails\u2019 alert', groups: [
        { z: 1, stations: ['r1', 'r2'], count: { 1: 1, 2: 2, 3: 2 }, throwable: { at: [366, 1708], kind: 'can' } },
        { z: 3, stations: ['r6', 'r7'], count: { 1: 2, 2: 2, 3: 2 }, throwable: { at: [170, 470], kind: 'bottle' } } ] },
      attacker: { side: 'masa', introChar: 'c2_hustler', whistleChar: 'c2_hustler', endCrew: ['c2_boso', 'c2_boso'], ground: 'Masa\u2019s ground', color: '255,150,40',
        banner: { cloth: '#e07a2c', glyph: '\u66b4', slip: '#3a3a44', lan: '255,160,60', lanFill: '#f08a2a' }, shopkeeperRecolor: null,
        intro: function (I) { return [['c2_hustler', I.total + ' Punks. Take them.']]; }, fin: [['c2_hustler', 'Ours again.']], finClean: [], finSeen: [], debrief: {} } }
  };
  var RTE = null; /* harness-only override: FFF_WST.useRoute('stub') */
  function route() { if (RTE && ROUTES[RTE]) return ROUTES[RTE]; return ROUTES.nails; }
  WS.route = function () { return route().id; };
  WS.useRoute = function (id) { RTE = ROUTES[id] ? id : null; POPPED = null; CV = null; return route().id; };
  /* ---------------- state ---------------- */
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function ST() { var e = E(), k = route().save; if (!e[k] || typeof e[k] !== 'object') e[k] = {}; return e[k]; }
  function AL() { var e = E(); if (!e.wsAlert || typeof e.wsAlert !== 'object') e.wsAlert = { n: 0, st: {}, shown: 0 }; return e.wsAlert; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function inRoom() { return room() === KEY; }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.opnOn || SEQ); }
  function haN() { try { return Math.max(1, Math.min(3, root.FFF_HA && root.FFF_HA.n ? root.FFF_HA.n() : 1)); } catch (e) { return 1; } }
  function talk(L, done) { W.dlg = true; scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  function lockIn(on1) { if (on1) { W.cut = true; W.path = []; if (W.ryo) W.ryo.v = 0; try { stickEnd(); } catch (e) {} } else W.cut = false; }
  function evw(k) { try { ev('world:ws:' + k); } catch (e) {} }
  function snd(k, gn) { try { AU.play(k, { gain: gn || 0.5 }); } catch (e) {} }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evw('err:later:' + (e && e.message)); } }, ms); }
  var SEQ = 0; /* a transition / finale sequence owns the screen */
  /* ---------------- the posted men: read from the route's groups + the Alert extras ---------------- */
  function alertN() { return AL().n | 0; }
  function alertExtra() { var A = AL(); return Math.max(0, (A.n | 0) - (A.st[route().id + ':' + KEY] ? 1 : 0)); }
  function posted() { var s = ST(), rt = route(), D = rt.defenders;
    if (!s.posted) { var n = haN(), L = [], spare = [];
      D.groups.forEach(function (g) { var c = (g.count && (g.count[n] != null ? g.count[n] : g.count[1])) | 0, st = g.stations.filter(function (id) { return STREET.stations[id] && !STREET.stations[id].extra; });
        st.slice(0, c).forEach(function (id) { L.push(id); }); g.stations.filter(function (id) { return L.indexOf(id) < 0; }).forEach(function (id) { spare.push(id); }); });
      var ex = alertExtra(); for (var i = 0; i < ex && spare.length; i++) { var pick = spare.filter(function (id) { return STREET.stations[id].extra; })[0] || spare[0]; spare.splice(spare.indexOf(pick), 1); L.push(pick); }
      s.posted = L; s.extra = Math.min(ex, L.length); sv(); }
    return s.posted.map(function (id) { var g = D.groups.filter(function (q) { return q.stations.indexOf(id) >= 0; })[0] || D.groups[0], P = STREET.stations[id];
      return Object.assign({}, P, { k: rt.pre + id, sid: id, z: g.z, sprite: g.sprite || D.sprite, scout: !!(g.scout === id), grp: g }); }); }
  WS.posted = function () { return posted().map(function (p) { return p.sid + ':' + p.sprite + ':z' + p.z; }); };
  function down(k) { return !!S().f[k]; }
  function gone(p) { return down(p.k) || (p.scout && ST().rode); }
  function allDone() { return posted().every(gone); }
  function nDown() { return posted().filter(gone).length; }
  function questOn() { return !!route().quest.active(); }
  WS.state = function () { return JSON.parse(JSON.stringify(ST())); };
  WS.clean = function () { var s = ST(); return !!(s.st === 'done' && !s.rode); };
  WS.unseen = function () { var s = ST(); return !!(s.st === 'done' && !s.seen); };
  WS.did = function () { return ST().st === 'done'; };
  /* THE QUAY HOOK (Erik t1421u): the quay street map reads FFF_WST.quayFewer() (0 or 1) and posts that many fewer men. */
  WS.quayFewer = function () { return WS.clean() ? 1 : 0; };
  /* MASA'S ALERT HOOKS (Erik t1426u): alert() = notches; a street map posts +alert() men (minus its own notch); the depot's starting Heat = depotHeat0(). */
  WS.alert = alertN; WS.extraMen = alertExtra; WS.depotHeat0 = alertN;
  /*@ART@*/
  /*@BT@*/
  if (DEF) { if (DEF.paint) paintStreet = DEF.paint; if (DEF.waveItems) waveItems = DEF.waveItems; if (DEF.btHook) btHook = DEF.btHook; } /* MS_HOOK: the street's own art + battle stage */
  /* ---------------- the room ---------------- */
  var BLOCK = (DEF && DEF.street.block) || [ /* MS_HOOK */
    [0, 0, 600, 205],
    [0, 335, 140, 770], [0, 840, 140, 1205], [0, 1275, 140, 1820], [0, 770, 100, 840], [0, 1205, 100, 1275],
    [460, 335, 600, 640], [460, 900, 600, 1820], [586, 640, 600, 900],
    [196, 356, 268, 446], [375, 1588, 433, 1632], [306, 846, 354, 870],
    [400, 274, 486, 302], [505, 748, 560, 782], [536, 634, 578, 690], [500, 840, 588, 872], [556, 718, 580, 754],
    [158, 974, 216, 1014]
  ];
  /* v6.5.79 (Erik t1528u): water / walls are never stood on. walkable(x,y) = inside the room's open area and clear of every block (feet margin);
     landPt snaps any point to the nearest walkable spot (cast walk-ins, Aoi/Ryo returns, harness drops). Shared by Wagashi, Masa and Goda street copies. */
  function walkable(x, y, m) { m = m == null ? 8 : m; var OP = (DEF && DEF.street.open) || [[0, 205, 600, 1820]];
    if (!OP.some(function (r) { return x >= r[0] + m && x <= r[2] - m && y >= r[1] + m && y <= r[3] - m; })) return false;
    return !BLOCK.some(function (r) { return x > r[0] - m && x < r[2] + m && y > r[1] - m && y < r[3] + m; }); }
  function landPt(x, y, m) { if (walkable(x, y, m)) return [x, y]; for (var d = 8; d <= 400; d += 8) { var best = null, bd = 1e9;
      for (var a = 0; a < 32; a++) { var q = a / 32 * 6.2832, px = Math.round(x + Math.cos(q) * d), py = Math.round(y + Math.sin(q) * d); if (walkable(px, py, m)) { var e = Math.abs(px - x) * 1.2 + Math.abs(py - y); if (e < bd) { bd = e; best = [px, py]; } } }
      if (best) return best; } return [x, y]; }
  /* v6.5.79 (Erik t1548u): a STAND spot (the takeover cast, Ryo for the finale) is more than walkable: >= 56 px in from the open area's edge
     (railings, parapets, kerbs and quay edges are drawn on that strip; 56 px keeps a body clear of them), >= 22 px clear of every block (vehicles, furniture) and clear of every prop
     (hide spots, lamp posts). standPt snaps to the nearest such spot, keeping >= 34 px from spots already taken. */
  function standable(x, y, taken, pad) { pad = pad || 0; var OP = (DEF && DEF.street.open) || [[0, 205, 600, 1820]], E = 56 + pad, B = 22 + pad;
    if (!OP.some(function (r) { return x >= r[0] + E && x <= r[2] - E && y >= r[1] + E && y <= r[3] - E; })) return false;
    if (BLOCK.some(function (r) { return x > r[0] - B && x < r[2] + B && y > r[1] - B && y < r[3] + B + 40; })) return false; /* +40 below: the body rises ~70 px over the feet, so nobody stands with their head in a truck or a wall */
    if ((HIDES || []).some(function (h) { var r = h.r; return x > r[0] - 22 - pad && x < r[2] + 22 + pad && y > r[1] - 22 - pad && y < r[3] + 30 + pad; })) return false;
    if ((LAMPS || []).some(function (l) { return Math.hypot(l.x - x, l.y - y) < 26 + pad; })) return false;
    var PO = DEF ? (DEF.street.poles || []) : [[150, 470], [452, 720], [150, 1110], [452, 1345], [150, 1662]]; /* Waga's utility poles (art.js pole(): the shaft rises 150 px north of its base) */
    if (PO.some(function (q) { return Math.abs(x - q[0]) < 32 + pad && y > q[1] - 165 - pad && y < q[1] + 40 + pad; })) return false;
    var WV = standable.wv || (standable.wv = (function () { try { return waveItems() || []; } catch (e) { return []; } })()); if (WV.some(function (b) { return x > b[0] - 14 - pad && x < b[0] + b[2] + 14 + pad && y > b[1] - 14 - pad && y < b[1] + b[3] + 30 + pad; })) return false; /* the red-wave cloths / lanterns / banners */
    return !(taken || []).some(function (t) { return Math.hypot(t[0] - x, t[1] - y) < 34; }); }
  function standPt(x, y, taken) { var PD = 4; /* walkers stop within 2 px of the target: aim 4 px inside */ if (standable(x, y, taken, PD)) return [x, y]; for (var d = 8; d <= 520; d += 8) { var best = null, bd = 1e9;
      for (var a = 0; a < 40; a++) { var q = a / 40 * 6.2832, px = Math.round(x + Math.cos(q) * d), py = Math.round(y + Math.sin(q) * d); if (standable(px, py, taken, PD)) { var e = Math.abs(px - x) * 1.2 + Math.abs(py - y); if (e < bd) { bd = e; best = [px, py]; } } }
      if (best) return best; } return landPt(x, y, 26); }
  WS.walkable = walkable; WS.landPt = landPt; WS.standable = standable; WS.standPt = standPt;
  function roomDef() {
    C2R[KEY] = RID;
    INT[RID] = { id: RID, n: STREET.name, w: RW, h: RH, src: 'world/' + (DEF ? KEY : 'ws_row') + '.paint', /* MS_HOOK */ tiles: 1, cell: 15, dg: 'c2', c2: KEY, deep: 1, mus: 'c2night', ws: 1,
      open: (DEF && DEF.street.open) || [[0, 205, 600, 1820]], 'in': [ENTRY[0], ENTRY[1], 3], back: [ENTRY[0], ENTRY[1], 3], block: BLOCK.slice(),
      spots: [(DEF && DEF.street.exit) || { id: 'exit', r: [230, 1796, 370, 1820], at: [300, 1806], face: 0 }] };
    INT[RID].base = INT[RID].block;
    try { if (typeof SWC === 'object' && typeof BUILD !== 'undefined') { var stub = document.createElement('canvas'); stub.width = stub.height = 1; stub.complete = true; stub.naturalWidth = RW; stub.naturalHeight = RH; SWC[INT[RID].src + '?v=' + BUILD] = stub; } } catch (eS) {} if (typeof TAGS_IN !== 'undefined') TAGS_IN[RID] = {};
    try { if (C2W && C2W.doors) C2W.doors[DEF ? KEY : 'ws_row'] = GATE; /* MS_HOOK */ } catch (e) {}
    try { INT.c2_town.spots.push({ id: GID, r: GATE.r, at: GATE.at, face: 3, lab: STREET.name }); } catch (e2) {}
  }
  roomDef();
  /* ---------------- the art layers ---------------- */
  var CV = null;
  function paintRoom() {
    var m = document.getElementById('wimap') || document.getElementById('world'); if (!m || !inRoom()) return;
    var red = WS.did(), want = red ? 'red:' + route().id : 'night';
    if (!CV || CV._k !== want) { CV = paintStreet(red ? route().attacker.banner : null); CV._k = want; }
    CV.id = 'wsRoom'; CV.style.cssText = 'position:absolute;left:0;top:0;width:' + RW + 'px;height:' + RH + 'px;pointer-events:none;z-index:0';
    document.querySelectorAll('#wsRoom').forEach(function (o) { if (o !== CV) o.remove(); }); /* a stale night canvas would sit over the red one */
    if (CV.parentNode !== m) m.insertBefore(CV, m.firstChild); m.style.backgroundImage = 'none';
  }
  WS.paint = function (red) { return paintStreet(red ? route().attacker.banner : null); };
  function css() { if (document.getElementById('wscss')) return; var st = document.createElement('style'); st.id = 'wscss'; st.textContent = [
    '.wsp.wsfoe,.wsp.dgfoe.wsfoe{filter:drop-shadow(0 2px 2px rgba(0,0,0,.55))}',
    '.wsp.hid.wshid{opacity:.95;filter:brightness(.92) drop-shadow(0 0 1.5px rgba(150,235,255,.95)) drop-shadow(0 0 6px rgba(110,210,255,.75))}',
    '#wsEye{position:absolute;z-index:3000;pointer-events:none;width:30px;height:20px;margin-left:-15px;border-radius:10px;background:rgba(16,30,44,.86);border:1.5px solid rgba(150,235,255,.9);box-shadow:0 0 8px rgba(110,210,255,.6);display:none}',
    '#wsEye.on{display:block}#wsEye svg{position:absolute;left:4px;top:2px}',
    '.wscone{position:absolute;pointer-events:none;z-index:60;transform-origin:50% 50%;border-radius:50%;}',
    '.wscone>i{position:absolute;inset:0;border-radius:50%;-webkit-mask-image:radial-gradient(closest-side,#000 0%,#000 62%,transparent 100%);mask-image:radial-gradient(closest-side,#000 0%,#000 62%,transparent 100%)}',
    '.wscone>i.e{background:conic-gradient(from calc(90deg - var(--a)),rgba(var(--c),.20) 0deg,rgba(var(--c),.20) calc(var(--a) * 2),transparent 0)}',
    '.wscone>i.k{inset:20%;background:conic-gradient(from calc(90deg - var(--a) * .7),rgba(var(--c),.30) 0deg,rgba(var(--c),.30) calc(var(--a) * 1.4),transparent 0)}',
    '.wscone{--c:255,226,140}.wscone.q{--c:255,150,60}.wscone.x{--c:255,60,60}.wscone.off{display:none}',
    '.wssteam{position:absolute;pointer-events:none;z-index:2400;width:60px;height:90px;margin-left:-30px;margin-top:-86px;opacity:0;transition:opacity .4s}',
    '.wssteam.on{opacity:1}.wssteam>i{position:absolute;bottom:0;left:50%;width:34px;height:34px;margin-left:-17px;border-radius:50%;background:radial-gradient(closest-side,rgba(230,232,240,.75),rgba(230,232,240,0));animation:wsSt 1.6s ease-out infinite}',
    '.wssteam>i:nth-child(2){animation-delay:.5s;margin-left:-8px}.wssteam>i:nth-child(3){animation-delay:1s;margin-left:-24px}',
    '@keyframes wsSt{0%{transform:translateY(0) scale(.5);opacity:.9}100%{transform:translateY(-70px) scale(1.6);opacity:0}}',
    '.wsring{position:absolute;pointer-events:none;z-index:59;border-radius:50%;border:2px dashed rgba(255,220,150,.55);opacity:0;transition:opacity .2s}.wsring.on{opacity:1}.wsring.hot{border-color:rgba(255,90,70,.85)}',
    '.wsbike{position:absolute;pointer-events:none}.wsbike svg{animation:wsIdle .09s steps(2) infinite}@keyframes wsIdle{50%{transform:translateY(-.6px)}}.wsbike.go svg{animation:none}',
    /* the stealth banner (just UNSEEN / SPOTTED + the carried throwable), below the letterbox */
    '#wsHud{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:420;pointer-events:none;font:800 13px/1 system-ui,sans-serif;color:#f4ead2;background:linear-gradient(#2a2f55,#181b33);border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(160,170,230,.45);padding:6px 9px;letter-spacing:.02em;white-space:nowrap;display:flex;flex-direction:row;align-items:center;gap:6px}',
    '#wsHud .nm{color:#f4ead2}#wsHud .row{display:contents}#wsHud .ct{color:#aeb6e6;font-variant-numeric:tabular-nums}#wsHud .ct b{font-weight:800}#wsHud .ey{display:inline-flex;align-items:center}#wsHud .ey.sp{animation:wsEyeP .28s ease-out 4}@keyframes wsEyeP{0%{transform:scale(1)}40%{transform:scale(1.55);filter:drop-shadow(0 0 5px #ff3b2e)}100%{transform:scale(1)}}#wsHud .cy{display:inline-flex;width:20px;height:16px;align-items:center;justify-content:center;border-left:1px solid rgba(255,214,140,.4);padding-left:6px}',
    '#wsWh{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 98px);z-index:420;font:800 11.5px/1.1 system-ui,sans-serif;color:#f4ead2;background:linear-gradient(#2a2f55,#181b33);border:0;border-radius:13px;padding:6px 10px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(160,170,230,.45)}',
    '#wsWh[disabled]{opacity:.45;filter:grayscale(1)}',
    /* cinematic letterbox: the sneaking cue (stays while the street is open; under the game HUD so nothing is covered) */
    '.wslb{position:absolute;left:0;right:0;height:40px;background:#000;z-index:410;pointer-events:none;transition:transform .6s cubic-bezier(.3,0,.2,1)}',
    '.wslb.t{top:0;transform:translateY(-100%)}.wslb.b{bottom:0;transform:translateY(100%)}.wslb.on{transform:none}',
    /* title card + takeover stamp */
    '#wsCard{position:absolute;left:0;right:0;top:38%;z-index:3200;pointer-events:none;text-align:center;color:#f4ead2;opacity:0;transform:translateY(8px);transition:opacity .45s,transform .6s}',
    '#wsCard.on{opacity:1;transform:none}#wsCard b{display:block;font:900 34px/1.05 "Noto Serif CJK JP","Hiragino Mincho ProN",serif;letter-spacing:.04em;text-shadow:0 2px 0 #17141a,0 0 18px rgba(0,0,0,.7)}',
    '#wsCard i{display:inline-block;margin-top:8px;font:700 12px/1 system-ui,sans-serif;font-style:normal;letter-spacing:.32em;text-transform:uppercase;color:#ffd27a;padding:5px 12px;border-top:1px solid rgba(255,210,122,.6);border-bottom:1px solid rgba(255,210,122,.6);background:rgba(10,8,14,.55)}',
    /* the takeover wave: banner unfurl, the sequenced overlays, the wash */
    '.wsflash{position:absolute;inset:0;z-index:2700;pointer-events:none;background:#fff;opacity:0;animation:wsFlash .5s ease-out}@keyframes wsFlash{0%{opacity:.8}100%{opacity:0}}' +
    '.wsban{position:absolute;z-index:2600;pointer-events:none;transform-origin:50% 0;transform:scaleY(0)}.wsban.on{animation:wsBanU .45s cubic-bezier(.25,1.45,.45,1) forwards}@keyframes wsBanU{0%{transform:scaleY(0)}70%{transform:scaleY(1.06)}85%{transform:scaleY(.97)}100%{transform:scaleY(1)}}',
    '.wswv{position:absolute;pointer-events:none;z-index:2;opacity:0;transform:scale(.4)}.wswv.on{animation:wsLanPop .42s cubic-bezier(.2,1.5,.4,1) forwards}@keyframes wsLanPop{0%{opacity:0;transform:scale(.4);filter:brightness(1)}35%{opacity:1;transform:scale(1.25);filter:brightness(2.1) drop-shadow(0 0 7px rgba(255,90,60,.95))}100%{opacity:1;transform:none;filter:none}}',
    '.wswash{position:absolute;pointer-events:none;z-index:3;border-radius:50%;transform:scale(0);opacity:.9;transition:transform 1.7s cubic-bezier(.2,.6,.3,1),opacity 1.7s ease-in;mix-blend-mode:soft-light}.wswash.on{transform:scale(1);opacity:0}',
    '.wsrise{position:absolute;pointer-events:none;z-index:1;inset:0;opacity:0;transition:opacity .9s}.wsrise.on{opacity:1}',
    '.wspeek{transition:transform .35s ease-out}',
    '.wsfly{position:absolute;z-index:2700;pointer-events:none;width:18px;height:18px;margin:-9px 0 0 -9px}',
    '.wspop{animation:wsPop .4s cubic-bezier(.2,1.6,.4,1)}@keyframes wsPop{0%{margin-top:30px;opacity:0;clip-path:inset(0 0 100% 0)}100%{margin-top:0;opacity:1;clip-path:inset(0 0 0 0)}}',
    /* Masa's Alert (town map only): slim vertical bar on the right edge, the base-bar look (#ckheat) */
    '#wsAlert{position:absolute;right:6px;top:calc(env(safe-area-inset-top,0px) + 210px);z-index:12;width:26px;padding:7px 0 6px;border-radius:12px;background:rgba(8,16,32,.82);box-shadow:inset 0 0 0 1px rgba(231,180,198,.35);pointer-events:none;display:none;flex-direction:column;align-items:center;gap:5px}',
    '#wsAlert.on{display:flex}#wsAlert b{writing-mode:vertical-rl;transform:rotate(180deg);font:800 9px/1 system-ui,sans-serif;letter-spacing:.14em;color:#e7b4c6;text-transform:uppercase}',
    '#wsAlert .bar{width:8px;height:118px;border-radius:8px;background:#1a3054;overflow:hidden;display:flex;flex-direction:column-reverse;gap:2px;padding:2px 0}',
    '#wsAlert .bar i{display:block;flex:1;margin:0 1px;border-radius:3px;background:transparent;transition:background .5s}#wsAlert .bar i.f{background:linear-gradient(0deg,#1f8f86,#e7b4c6)}#wsAlert .bar i.new{animation:wsAl 1s ease-out 2}',
    '@keyframes wsAl{50%{background:#fff;box-shadow:0 0 8px #fff}}#wsAlert .n{font:800 10px/1 system-ui,sans-serif;color:#f4efe4}'
  ].join('\n'); document.head.appendChild(st); }
  /* ---------------- scale: every character at the town-map size ---------------- */
  function resize(s, k) { if (!s || !s.el) return s; s.k = k; s.el.style.width = (SPW * k) + 'px'; s.el.style.height = (SPH * k) + 'px'; try { place(s, 0); } catch (e) {} return s; }
  function npc(id, x, y, fa) { var s = c2Npc(id, x, y, fa); resize(s, CFG.chK); s.el.classList.add('wsnpc'); return s; }
  function has(id) { return !!(typeof IMG !== 'undefined' && (IMG[id + '_map'] || IMG[id + '_idle'])); }
  var K0 = null;
  function partyScale(on) { [W.ryo, W.aoi].forEach(function (s, i) { if (!s || !s.el) return; if (on) { if (!K0) K0 = {}; if (K0[i] == null) K0[i] = s.k || 1; resize(s, CFG.chK); } else if (K0 && K0[i] != null) { resize(s, K0[i]); } }); if (!on) K0 = null; }
  /* ---------------- the men ---------------- */
  var ALLF = [], MEN = WS.MEN = [], BIKE = null, HUD = null, WH = null, STEAM = null, KEEP = null, LB = null;
  function sheetOk(k) { return !!(typeof IMG !== 'undefined' && IMG[k]); }
  function bw(s, fa) { try { return bwDir(s, fa); } catch (e) { return 0; } }
  function rowF(fa) { try { return rowOf(fa); } catch (e) { return 0; } }
  function idle(f, fa) { var s = f.s, sh = f.id + '_idle'; f.pz = 'idle'; if (sheetOk(sh)) celLoop(s, sh, bw(s, fa), { ms: 300 }); else { try { celLoopOff(s); } catch (e) {} waddle(s, 0, fa); } }
  function pose(f) { var s = f.s, p = f.p, fa = f.fa, act = 'c2x_act_' + f.id.replace(/^c2_/, ''); if (f.sc) return;
    if (p.pose === 'smoke' && Math.abs(angD(fa, Math.PI / 2)) < 0.5 && sheetOk(act)) { if (f.pz !== 'smoke') { celLoop(s, act, 0, { ms: 420, frames: [0, 0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0], restart: 1 }); f.pz = 'smoke'; } return; }
    if (p.pose === 'kneel' && Math.abs(angD(fa, 0)) < 0.4 && sheetOk(f.id + '_kn')) { if (f.pz !== 'kneel') { celLoop(s, f.id + '_kn', rowF(fa), { ms: 320, frames: [0, 1, 2, 3, 2, 1], restart: 1 }); f.pz = 'kneel'; } return; }
    if (p.pose === 'shove' && f.shv && sheetOk(act)) { if (f.pz !== 'shove') { celLoop(s, act, 1, { ms: 170, frames: [0, 1, 2, 2, 1, 0, 0, 0, 0], restart: 1 }); f.pz = 'shove'; } return; }
    var r = bw(s, fa); if (f.pz !== 'idle' || f.pr !== r) { idle(f, fa); f.pr = r; } }
  function mkMan(p) {
    var id = p.sprite; try { if (id === 'c2_boso') root.FFF_LOOK = { c2_boso: 'c2_bosoD' }; } catch (eL) {} /* Erik t1452u: Masa's Riders always wear the orange look B (c2_bosoK2), never the Nails-purple look A (same force as masa-streets 6733136) */
    var s = intSprite(id + '_map', SPH * CFG.chK, 'dgfoe'); root.FFF_LOOK = null; s.el.classList.add('foe', 'actor', 'wsfoe'); s.el.dataset.ws = p.k;
    s.x = p.x; s.y = p.y; place(s, 0); waddle(s, 0, p.fa);
    var f = { key: p.k, id: id, s: s, hx: p.x, hy: p.y, tx: null, ty: null, wait: 0, st: 'post', stun: 0, fa: p.fa, crew: 'ws_z' + p.z, ws: p, p: p, lv: null, t: Math.random() * 6 };
    var c = document.createElement('div'); c.className = 'wscone'; c.innerHTML = '<i class="e"></i><i class="k"></i>'; layer.appendChild(c); f.cone = c; W.ints.push({ el: c });
    var rg = document.createElement('div'); rg.className = 'wsring'; layer.appendChild(rg); f.ring = rg; W.ints.push({ el: rg });
    f.R0 = -1; coneSize(f); W.dgF.push(f); MEN.push(f); ALLF.push(f); pose(f); return f;
  }
  function rngOf(f) { return f.p.rng * (WS.rngK || 1); } /* MS_HOOK: rngK (fog) */
  function eyeY(f) { return f.s.y - 8; } /* the cone's origin: the man's feet line (top-down read), same at the town scale */
  function coneSize(f) { var R = rngOf(f), A = f.p.ang; if (f.R0 === R) return; f.R0 = R; var c = f.cone; c.style.width = c.style.height = (2 * R) + 'px'; c.style.setProperty('--a', A + 'deg');
    var hr = CFG.hearR; f.ring.style.width = f.ring.style.height = (2 * hr) + 'px'; }
  function coneDraw(f) { var c = f.cone, R = f.R0, x = f.s.x, y = eyeY(f), tf = 'translate3d(' + (x - R).toFixed(1) + 'px,' + (y - R).toFixed(1) + 'px,0) rotate(' + (f.fa * 57.2958).toFixed(1) + 'deg)';
    if (c._tf !== tf) { c._tf = tf; c.style.transform = tf; } var cl = 'wscone' + (f.wsX ? ' x' : f.wsQ > 0 || f.hrLock > 0 ? ' q' : '') + (f.off || (f.s.el && f.s.el.style.visibility === 'hidden') ? ' off' : ''); if (c.className !== cl) c.className = cl;
    var hr = CFG.hearR, rt = 'translate3d(' + (f.s.x - hr).toFixed(0) + 'px,' + (eyeY(f) - hr).toFixed(0) + 'px,0)'; if (f.ring._tf !== rt) { f.ring._tf = rt; f.ring.style.transform = rt; } }
  function bikeSvg(rider, col) { col = col || ['#b8323a', '#e07a2c', '#a8521c'];
    var o = '#17141a', W2 = 'stroke="' + o + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
    var b = '<circle cx="16" cy="60" r="11" fill="#26262e" ' + W2 + '/><circle cx="80" cy="60" r="11" fill="#26262e" ' + W2 + '/><circle cx="16" cy="60" r="3.8" fill="#9aa0aa"/><circle cx="80" cy="60" r="3.8" fill="#9aa0aa"/>' +
      '<path d="M16 60 L34 50 M70 46 L80 60" fill="none" stroke="#3a3842" stroke-width="4" stroke-linecap="round"/><rect x="32" y="46" width="22" height="12" rx="3" fill="#4a4452" ' + W2 + '/><path d="M10 56 L30 56" stroke="#c9c9d2" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M28 46 L36 34 L58 33 L66 44 L52 50 L32 50 Z" fill="' + col[0] + '" ' + W2 + '/><rect x="18" y="33" width="20" height="6" rx="2" fill="#1a1422"/><path d="M66 44 L74 26 L82 25" fill="none" stroke="' + o + '" stroke-width="3" stroke-linecap="round"/><ellipse cx="79" cy="33" rx="3.4" ry="3" fill="#fff4b0" ' + W2 + '/>';
    var m = rider ? '<path d="M30 34 L46 38 L42 52" fill="none" stroke="' + col[2] + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 35 Q29 20 44 13 L50 18 Q38 24 36 36 Z" fill="' + col[1] + '" ' + W2 + '/>' +
      '<path d="M30 35 L50 39 L46 53" fill="none" stroke="' + o + '" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 35 L50 39 L46 53" fill="none" stroke="' + col[1] + '" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M46 16 L60 22 L73 26" fill="none" stroke="' + o + '" stroke-width="7" stroke-linecap="round"/><path d="M46 16 L60 22 L73 26" fill="none" stroke="' + col[1] + '" stroke-width="4.2" stroke-linecap="round"/><circle cx="50" cy="8" r="6" fill="#e8b48a" ' + W2 + '/><path d="M44 7 Q45 0 51 0 Q57 1 57 6 Z" fill="#1a1422"/>' : '';
    var sm = rider ? '' : '<circle cx="6" cy="54" r="4" fill="rgba(220,220,230,.5)"><animate attributeName="r" values="2;6;2" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0;.7" dur="1.2s" repeatCount="indefinite"/></circle>';
    return '<svg viewBox="0 -4 96 76" width="96" height="76" style="position:absolute;left:0;bottom:0;overflow:visible">' + b + m + sm + '</svg>'; }
  var BK = 0.8 * ((DEF && DEF.cfg && DEF.cfg.chK) || 1); /* the code-painted bike at the town scale; MS_HOOK: the street's character scale */
  function mkBike(x, y, rider) { var e = document.createElement('div'); e.className = 'wsbike'; e.innerHTML = bikeSvg(rider); e.style.width = '96px'; e.style.height = '76px'; layer.appendChild(e); var o = { el: e, x: x, y: y };
    o.place = function () { e.style.transform = 'translate3d(' + (o.x - 48 * BK).toFixed(1) + 'px,' + (o.y - 72 * BK).toFixed(1) + 'px,0) scale(' + BK + ')'; e.style.transformOrigin = '0 0'; e.style.zIndex = 100 + Math.round(o.y); }; o.place(); W.ints.push(o); return o; }
  /* ---------------- HUD: the stealth banner + the carried throwable + the whistle ---------------- */
  var ICON = {
    bottle: '<svg width="14" height="16" viewBox="0 0 14 16"><path d="M5 1h4v3l2 3v8H3V7l2-3z" fill="#6fbf8a" stroke="#17141a" stroke-width="1.4" stroke-linejoin="round"/><rect x="4.5" y="8" width="5" height="3" fill="#f4ead2"/></svg>',
    can: '<svg width="14" height="16" viewBox="0 0 14 16"><rect x="2.5" y="2" width="9" height="12" rx="2" fill="#c8323a" stroke="#17141a" stroke-width="1.4"/><rect x="2.5" y="6" width="9" height="3" fill="#f4ead2"/></svg>',
    tile: '<svg width="16" height="14" viewBox="0 0 16 14"><path d="M1 10 Q8 1 15 10 L13 13 Q8 6 3 13 Z" fill="#5a6270" stroke="#17141a" stroke-width="1.4" stroke-linejoin="round"/></svg>'
  };
  var EYE_SLASH = '<svg width="20" height="14" viewBox="0 0 20 14"><path d="M1 7 Q10 -1 19 7 Q10 15 1 7 Z" fill="none" stroke="#9fe6c0" stroke-width="1.7"/><circle cx="10" cy="7" r="2.4" fill="#9fe6c0"/><path d="M2 12.5 L18 1.5" stroke="#9fe6c0" stroke-width="2.2" stroke-linecap="round"/></svg>',
    EYE_OPEN = '<svg width="20" height="14" viewBox="0 0 20 14"><path d="M1 7 Q10 -1 19 7 Q10 15 1 7 Z" fill="rgba(255,60,50,.25)" stroke="#ff5a4a" stroke-width="1.9"/><circle cx="10" cy="7" r="3" fill="#ff4638"/><circle cx="11" cy="6" r=".9" fill="#fff"/></svg>';
  function hud() { if (!inRoom()) return; if (!HUD) { HUD = document.createElement('div'); HUD.id = 'wsHud'; $('#world').appendChild(HUD); W.ints.push({ el: HUD }); }
    var s = ST(); if (s.st === 'done') { HUD.style.display = 'none'; if (WH) WH.style.display = 'none'; return; } HUD.style.display = ''; if (WH) WH.style.display = ''; var P = posted(), nd = P.filter(gone).length, h = '<span class="row"><span class="ey ' + (s.seen ? 'sp' : 'un') + '">' + (s.seen ? EYE_OPEN : EYE_SLASH) + '</span><span class="nm">' + STREET.name + '</span><span class="ct"><b>' + nd + '</b>/' + P.length + '</span>' + (CARRY ? '<span class="cy">' + ICON[CARRY.kind] + '</span>' : '') + '</span>';
    if (HUD._h !== h) { HUD._h = h; HUD.innerHTML = h; }
    if (!WH) { WH = document.createElement('button'); WH.id = 'wsWh'; WH.addEventListener('click', function (e) { e.stopPropagation(); whistle(); }); WH.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); $('#world').appendChild(WH); W.ints.push({ el: WH }); if (DEF) WH.className = 'ms'; /* MS_HOOK: whistle stacks top-right */ }
    var nm = charName(route().attacker.whistleChar), lab = '\u266a ' + nm + '\u2019s whistle'; if (WH.textContent !== lab) WH.textContent = lab;
    var dis = !!(s.wh || s.st === 'done' || SEQ); if (WH.disabled !== dis) WH.disabled = dis; }
  function charName(id) { try { var C = root.ENGINE && ENGINE.chars ? ENGINE.chars() : null; if (C && C[id] && C[id].n) return String(C[id].n).split(' ')[0]; } catch (e) {} return ({ n13flip: 'Flip', c2_hustler: 'Hustler' })[id] || 'Ally'; }
  function letterbox(on) { var w = $('#world'); if (!w) return; if (!LB || !LB[0].isConnected) { LB = ['t', 'b'].map(function (k) { var d = document.createElement('div'); d.className = 'wslb ' + k; w.appendChild(d); return d; }); }
    void LB[0].offsetWidth; LB.forEach(function (d) { d.classList.toggle('on', !!on); }); }
  WS.letterbox = function () { return !!(LB && LB[0].isConnected && LB[0].classList.contains('on')); };
  /* ---------------- pop the room ---------------- */
  var POPPED = null, PICK = [];
  function popRoom() { if (POPPED === W.inside && MEN.length && MEN[0].s.el.isConnected) return; POPPED = W.inside;
    css(); paintRoom(); MEN.length = 0; HUD = null; WH = null; PICK = []; var s = ST(), rt = route();
    partyScale(true);
    if (s.st !== 'done') posted().forEach(function (p) { if (gone(p)) return; mkMan(p); });
    if (!DEF) STEAM = document.createElement('div'); if (STEAM) { STEAM.className = 'wssteam'; STEAM.innerHTML = '<i></i><i></i><i></i>'; STEAM.style.left = '196px'; STEAM.style.top = '808px'; layer.appendChild(STEAM); W.ints.push({ el: STEAM }); } /* MS_HOOK: Wagashi's vent only */
    var sc = MEN.filter(function (f) { return f.p.scout; })[0]; BIKE = sc && sc.p.bike ? mkBike(sc.p.bike[0], sc.p.bike[1], 0) : null;
    /* the throwables: one per guard group (route data), gone once picked up this visit */
    if (s.st !== 'done') rt.defenders.groups.forEach(function (g, i) { var T = g.throwable; if (!T || (s.took || {})[i]) return; PICK.push({ i: i, at: T.at, kind: T.kind, z: g.z }); });
    try { var K = STREET.keeper, kid = has(K.id) ? K.id : K.alt; KEEP = npc(kid, K.x, K.y, 0); waddle(KEEP, 0, 0); } catch (eK) { KEEP = null; }
    if (s.st === 'done') { try { var ec = rt.attacker.endCrew || []; ec.slice(0, 2).forEach(function (id, i) { var p = npc(id, i ? 360 : 240, i ? 1040 : 640, i ? Math.PI : 0); waddle(p, 0, i ? Math.PI : 0); }); } catch (eP) {} }
    if (DEF && DEF.pop) { try { DEF.pop(); } catch (eD) { evw('err:mspop:' + (eD && eD.message)); } } /* MS_HOOK */
    hud(); letterbox(s.st !== 'done'); evw('pop:' + MEN.length + ':' + rt.id);
  }
  WS.men = function () { return MEN.map(function (f) { return { k: f.key, id: f.id, x: Math.round(f.s.x), y: Math.round(f.s.y), fa: +f.fa.toFixed(2), st: f.st, q: +(f.wsQ || 0).toFixed(2), lock: +(f.hrLock || 0).toFixed(2), pz: f.pz, lure: f.lure ? f.lure.ph : null, alive: alive(f), h: Math.round(f.s.el.getBoundingClientRect().height) }; }); };
  /* ---------------- sight + hearing ---------------- */
  var OPAQUE = (DEF && DEF.street.opaque) || [ /* MS_HOOK */[196, 356, 268, 446], [375, 1588, 433, 1632], [0, 335, 140, 770], [0, 840, 140, 1205], [0, 1275, 140, 1820], [460, 335, 600, 640], [460, 900, 600, 1820], [158, 974, 216, 1014], [536, 634, 578, 690]];
  function inR(r, x, y) { return x >= r[0] && x < r[2] && y >= r[1] && y < r[3]; }
  function losOk(x0, y0, x1, y1) { var d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(d / 14)); for (var i = 1; i < n; i++) { var t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; for (var j = 0; j < OPAQUE.length; j++) if (inR(OPAQUE[j], x, y)) return false; } return true; }
  function light(x, y) { var best = 0; LAMPS.forEach(function (L) { var d = Math.hypot(x - L.x, y - L.y); if (d < L.r * 0.75) best = 2; else if (d < L.r && best < 1) best = 1; }); return best; }
  function hidden() { return !!(W.hid && inRoom()); }
  function sight(f) { var r = W.ryo; if (!r || f.off || f.stun > 0) return 0; if (DEF && DEF.blind && DEF.blind(f)) return 0; /* MS_HOOK */ var sx = f.s.x, sy = eyeY(f), dx = r.x - sx, dy = (r.y - 8) - sy, d = Math.hypot(dx, dy);
    var lt = light(r.x, r.y), R = rngOf(f) * (lt === 2 ? CFG.litK : lt === 1 ? CFG.rimK : 1), A = f.p.ang * Math.PI / 180; if (d > R) return 0;
    var da = Math.abs(angD(Math.atan2(dy, dx), f.fa)); if (da > A) return 0; if (hidden() && d > CFG.hideSeeR) return 0; if (!losOk(sx, sy, r.x, r.y - 8)) return 0;
    if (lt === 2) return 2; var core = d <= rngOf(f) * CFG.coreR && da <= A * CFG.coreA; if (core) return 2; return 1; }
  WS.sight = function (k) { var f = MEN.filter(function (m) { return m.key === k; })[0]; return f ? sight(f) : -1; };
  function running() { try { return typeof hearRunning === 'function' ? hearRunning() : !!(W.ryo.moving && W.run); } catch (e) { return false; } }
  function walking() { var r = W.ryo; return !!(r && r.moving && !W.run); }
  function alive(f) { return MEN.indexOf(f) >= 0 && (W.dgF || []).indexOf(f) >= 0 && f.s && f.s.el && f.s.el.isConnected; }
  function live() { return MEN.filter(alive); }
  function turnTo(f, a, dt, sp) { var da = angD(a, f.fa), mx = (sp || 6) * dt; f.fa += Math.abs(da) <= mx ? da : (da > 0 ? mx : -mx); }
  function toRyo(f) { return Math.atan2(W.ryo.y - f.s.y, W.ryo.x - f.s.x); }
  function dRyo(f) { return Math.hypot(W.ryo.x - f.s.x, W.ryo.y - f.s.y); }
  function routine(f, dt) { var p = f.p, t = (f.t += dt), s = f.s;
    if (f.lure) { var L = f.lure; if (L.ph === 0) { if (step(f, L.to, 95, dt)) { L.ph = 1; evw('lure:look:' + f.key); } return Math.atan2(L.look[1] - s.y, L.look[0] - s.x); }
      if (L.ph === 1) { L.t -= dt; if (L.t <= 0) L.ph = 2; return Math.atan2(L.look[1] - s.y, L.look[0] - s.x) + Math.sin(t * 1.6) * 0.6; }
      if (step(f, [p.x, p.y], 80, dt)) { f.lure = null; evw('lure:back:' + f.key); } return Math.atan2(p.y - s.y, p.x - s.x); }
    if (f.whT > 0) { f.whT -= dt; return f.whAt ? Math.atan2(f.whAt[1] - s.y, f.whAt[0] - s.x) : -Math.PI / 2; }
    switch (p.pose) {
      case 'shove': f.shv = (t % 5) < 1.6; return p.fa;
      case 'look': return p.fa + Math.sin(t * 1.05) * 0.38;
      case 'pace': { var P = f.pc || (f.pc = { dir: 1, w: 0 }); if (P.w > 0) { P.w -= dt; return p.paceY ? p.fa : Math.PI / 2; } var tx = P.dir > 0 ? p.pace[1] : p.pace[0]; if (step(f, p.paceY ? [p.x, tx] : [tx, p.y], 46, dt)) { P.dir = -P.dir; P.w = 2.6; } return p.paceY ? (P.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (P.dir > 0 ? 0 : Math.PI); } /* MS_HOOK: paceY */
      case 'chat': return (t % 9) > 7.6 ? 0 : -Math.PI / 2 - 0.25;
      case 'chat2': return (t % 7) > 5 ? Math.PI : -Math.PI / 2 + 0.25;
      default: return p.fa; }
  }
  function step(f, to, sp, dt) { var s = f.s, dx = to[0] - s.x, dy = to[1] - s.y, d = Math.hypot(dx, dy); if (d < 2) { s.x = to[0]; s.y = to[1]; f.mv = 0; return true; } var m = Math.min(d, sp * dt); s.x += dx / d * m; s.y += dy / d * m; f.mv = m; return false; }
  var GRACE = 0;
  function tickMan(f, dt) {
    var s = f.s, can = !busy() && !W.wsSeen && tagsLive() && GRACE <= 0 && !(DEF && DEF.deaf && DEF.deaf(f)); f.mv = 0; /* MS_HOOK: deaf (upper level) */
    if (f.stun > 0) { f.stun -= dt; }
    if (f.hrLock > 0) { f.hrLock -= dt; turnTo(f, toRyo(f), dt, 9); }
    else if (f.wsQ > 0) { turnTo(f, toRyo(f), dt, 5); }
    else { var a = routine(f, dt); turnTo(f, a, dt, f.whT > 0 ? 7 : 3.2); }
    if (can) {
      var d = dRyo(f), sg = sight(f);
      if (running() && d < CFG.hearR && !(f.hrLock > 0)) { f.hrLock = CFG.lockT; f.fa = toRyo(f); try { bubbleOn(s, '?'); } catch (e) {} snd('tick', 0.5); evw('heard:run:' + f.key + ':' + Math.round(d)); f.ring.classList.add('hot');
        if (d <= CFG.closeR) { closeFight(f); return; } sg = sight(f); }
      else if (walking() && d < CFG.walkR && !(f.wsQ > 0) && !(f.hrLock > 0)) { f.hT = (f.hT || 0) + dt; if (f.hT >= CFG.walkT) { f.hT = 0; f.wsQ = CFG.walkTurn; f.wq = 'walk'; try { bubbleOn(s, '?'); } catch (e2) {} snd('tick', 0.45); evw('heard:walk:' + f.key); } }
      else if (f.hT) f.hT = Math.max(0, f.hT - dt * 0.6);
      if (sg === 2) { spotted(f, 'core'); return; }
      if (sg === 1) { if (CFG.qCaught) { spotted(f, 'edge'); return; } if (!(f.wsQ > 0) && !(f.qCd > 0)) { f.wsQ = CFG.qT; f.wq = 'edge'; try { bubbleOn(s, '?'); } catch (e3) {} snd('tick', 0.5); evw('q:' + f.key); } }
      if (f.wsQ > 0) { f.wsQ -= dt; if (f.wsQ <= 0) { f.wsQ = 0; if (sight(f) > 0) { spotted(f, 'q'); return; } f.qCd = CFG.qCd; evw('q:clear:' + f.key); } }
      if (f.qCd > 0) f.qCd -= dt;
    }
    f.ring.classList.toggle('on', running() && dRyo(f) < CFG.hearR + 120); if (!(f.hrLock > 0)) f.ring.classList.remove('hot');
    if (f.mv) { try { celLoopOff(s); } catch (e4) {} f.pz = 'walk'; waddle(s, f.mv, f.fa); } else pose(f);
    place(s, 0); coneDraw(f);
  }
  /* ---------------- caught ---------------- */
  function zoneOf(f) { return f.p.z; }
  function mates(f, n, pool) { var L = (pool || live()).filter(function (o) { return o !== f && !o.p.scout && zoneOf(o) === zoneOf(f); }).sort(function (a, b) { return Math.hypot(a.s.x - f.s.x, a.s.y - f.s.y) - Math.hypot(b.s.x - f.s.x, b.s.y - f.s.y); }); return L.slice(0, Math.max(0, n)); }
  function pull(f) { var n = haN(); return [f].concat(mates(f, n - 1)); }
  WS.pullOf = function (k) { var f = MEN.filter(function (m) { return m.key === k; })[0]; return f ? pull(f).map(function (o) { return o.key; }) : []; };
  function reinf(grp) { var z1 = grp.some(function (o) { return zoneOf(o) === 1; }); if (!z1) return []; return live().filter(function (o) { return zoneOf(o) === 2 && grp.indexOf(o) < 0; }).slice(0, 3); }
  function markSeen(why) { var s = ST(); if (!s.seen) { s.seen = 1; s.seenWhy = why; sv(); } hud(); }
  function scoutGo(why) { var r8 = live().filter(function (o) { return o.p.scout; })[0]; if (!r8 || ST().rode) return false; ST().rode = 1; sv(); evw('scout:ride:' + why);
    try { bubbleOn(r8.s, '!'); } catch (e) {} snd('rumble', 0.5);
    W.dgF = W.dgF.filter(function (o) { return o !== r8; }); r8.off = 1; r8.cone.remove(); r8.ring.remove(); r8.s.el.remove(); MEN.splice(MEN.indexOf(r8), 1); if (BIKE) { BIKE.el.remove(); }
    var b = mkBike(r8.p.bike ? r8.p.bike[0] : r8.s.x, r8.p.bike ? r8.p.bike[1] : r8.s.y, 1); b.el.classList.add('go'); var pts = STREET.scoutPath || [[520, 288], [640, 286]]; /* MS_HOOK */
    var i = 0, t0 = performance.now(); (function leg() { if (!b.el.isConnected) return; var p = pts[i]; if (!p) { b.el.remove(); return; } var sp = 520, now = performance.now(), dtt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      var dx = p[0] - b.x, dy = p[1] - b.y, d = Math.hypot(dx, dy); if (d < 3) { i++; } else { var m = Math.min(d, sp * dtt); b.x += dx / d * m; b.y += dy / d * m; b.place(); } requestAnimationFrame(leg); })(); /* finite: ends off the map edge */
    try { comment([['aoi', 'The scout! He\u2019s riding for the quay.']]); } catch (e2) {} hud(); return true; }
  function overpower(ctx, ids) { var CH = {}; try { CH = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {}; } catch (e) {}
    ctx.toughHp = ids.map(function (id) { var b = ((CH[id] || {}).hp | 0) || 38; if (ids.length === 3 && typeof GROUP3_HP === 'number' && GROUP3_HP > b) b = GROUP3_HP; return Math.round(b * CFG.opK); }); ctx.c2dmg = (ctx.c2dmg | 0) + CFG.opDmg; ctx.wsOP = 1; }
  function spotted(f, why) { if (W.wsSeen || busy()) return; W.wsSeen = 1; f.wsX = 1; coneDraw(f); evw('spot:' + f.key + ':' + why); markSeen(f.key + ':' + why);
    try { bubbleOn(f.s, '!'); } catch (e) {} snd('cutin', 0.6); W.busy = true; W.path = []; W.ryo.v = 0; try { stickEnd(); } catch (e2) {}
    var scout = f.p.scout, grp; if (scout) { scoutGo('seen'); var r67 = live().filter(function (o) { return zoneOf(o) === zoneOf(f) && !o.p.scout; }).sort(function (a, b) { return dRyo(a) - dRyo(b); }); if (!r67.length) { W.busy = false; W.wsSeen = 0; afterFight(); return; } grp = pull(r67[0]); }
    else { scoutGo('alarm'); grp = pull(f); }
    var bn = $('#wban'); if (bn) { bn.innerHTML = '<em>SPOTTED!</em><small>' + (scout ? 'The scout guns it for the quay.' : 'They come at you hard.') + '</small>'; bn.className = 'on'; }
    later(Math.round(CFG.seenT * 1000), function () { if (bn) bn.className = ''; W.busy = false; W.wsSeen = 0; f.wsX = 0; fightCaught(grp, why); }); }
  function fightCaught(grp, why) { grp = grp.filter(alive); if (!grp.length) return; var ids = grp.map(function (o) { return o.id; }), ctx = { dg: 'c2', dgk: grp[0].key, dgks: grp.map(function (o) { return o.key; }), dgm: RID, ws: 1, wsCaught: why };
    overpower(ctx, ids); var nx = reinf(grp); W.wsOP = 1;
    if (nx.length) { W.wavePend = { t: performance.now(), grp: grp.slice(), list: W.dgF, cap: 3, next: nx, inside: true, dgm: RID }; evw('wave:shop:' + nx.length); }
    W.fLv = grpLv(grp); W.dgFight = grp[0]; evw('fight:caught:' + ids.length + ':' + ctx.dgks.join(','));
    fight(ids, false, ctx); }
  function closeFight(f) { if (busy()) return; evw('close:' + f.key); W.wsHeardQ = f; W.wsHeardT = performance.now(); var h0 = W.hid, t0 = W.hidT; W.hid = null; W.hidT = -9;
    try { ambStrike(f, 'tap', 'front'); } finally { if (!W.ambOn) { W.hid = h0; W.hidT = t0; } } }
  function callOut(b, ctx) { ctx.wsCalled = 1; markSeen('callout'); evw('callout'); scoutGo('callout');
    var inF = (ctx.dgks || []), grp = MEN.filter(function (o) { return inF.indexOf(o.key) >= 0; }), base = grp[0];
    var nx = live().filter(function (o) { return inF.indexOf(o.key) < 0 && !o.p.scout && (base && (zoneOf(o) === zoneOf(base) || (zoneOf(base) === 1 && zoneOf(o) === 2))); }).sort(function (a, c) { return Math.hypot(a.s.x - base.s.x, a.s.y - base.s.y) - Math.hypot(c.s.x - base.s.x, c.s.y - base.s.y); }).slice(0, 3);
    W.wsOP = 1;
    if (nx.length && !ctx.wave) { var tok = 9000 + Math.floor(Math.random() * 1e5); ctx.wave = { n: 1, of: 2, tok: tok, cnt: nx.length }; W.waveQ = { tok: tok, next: nx, cap: 3, inside: true, dgm: RID }; evw('callout:wave:' + nx.length); }
    try { var hb = document.getElementById('banner'); if (hb) { hb.innerHTML = '<em>HE YELLS FOR BACKUP!</em>'; hb.className = 'on'; later(1300, function () { hb.className = ''; }); } } catch (e) {} }
  /* ---------------- synth sounds (rain, scooter, clatter, cloth snap): short WebAudio one-shots on the game's own context + sfx volume ---------------- */
  var RAIN = null;
  function ax() { try { var A = AU.st; if (!A || !A.ctx || A.sfxOn === false) return null; return A; } catch (e) { return null; } }
  function noise(A, sec) { var c = A.ctx, n = Math.floor(c.sampleRate * sec), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  function burst(f, q, gain, dur, t0) { var A = ax(); if (!A) return; var c = A.ctx, s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + (t0 || 0), v = gain * (A.sfxVol == null ? 1 : A.sfxVol);
    s.buffer = noise(A, dur + 0.05); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp); bp.connect(g); g.connect(A.master || c.destination); s.start(t); s.stop(t + dur + 0.05); }
  function sfx(k) { if (k === 'clatter') { burst(3200, 6, 0.35, 0.09); burst(2400, 8, 0.28, 0.12, 0.08); burst(4100, 9, 0.2, 0.08, 0.17); burst(1800, 5, 0.15, 0.1, 0.26); }
    else if (k === 'cloth') { burst(900, 0.8, 0.45, 0.07); burst(1500, 1.2, 0.3, 0.12, 0.05); }
    else if (k === 'scooter') { var A = ax(); if (!A) return; var c = A.ctx, o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), t = c.currentTime, v = 0.06 * (A.sfxVol == null ? 1 : A.sfxVol);
      o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(120, t + 1.6); o.frequency.linearRampToValueAtTime(90, t + 2.6); lp.type = 'lowpass'; lp.frequency.value = 600;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8); o.connect(lp); lp.connect(g); g.connect(A.master || c.destination); o.start(t); o.stop(t + 2.9); } }
  function rain(on) { if (on && STREET.dry) return; /* MS_HOOK */ var A = ax(); if (on) { if (RAIN || !A) return; var c = A.ctx, s = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain(), v = 0.05 * (A.sfxVol == null ? 1 : A.sfxVol);
      s.buffer = noise(A, 2); s.loop = true; hp.type = 'highpass'; hp.frequency.value = 2600; g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(v, c.currentTime + 1.2);
      s.connect(hp); hp.connect(g); g.connect(A.master || c.destination); s.start(); RAIN = { s: s, g: g }; }
    else if (RAIN) { try { var cc = RAIN.s.context; RAIN.g.gain.setTargetAtTime(0.0001, cc.currentTime, 0.25); var r = RAIN; later(1200, function () { try { r.s.stop(); } catch (e) {} }); } catch (e2) {} RAIN = null; } }
  function musDuck(level) { try { var A = AU.st; if (!A || !A.ctx || !A.mus) return; if (level == null) { AU.duck(!!A.ducked); return; } A.mus.gain.setTargetAtTime(level, A.ctx.currentTime, 0.25); } catch (e) {} }
  /* ---------------- the whistle: the route's character on the roof ledge, heads in zones 2 + 3 turn up to him ---------------- */
  var ROOFER = null;
  function whistle() { var s = ST(); if (s.wh || !inRoom() || busy()) return false; s.wh = 1; sv(); evw('whistle'); snd('tick', 0.7);
    var id = route().attacker.whistleChar, top = topWorld() + 200 / W.S, x = STREET.roofX, y = Math.max(240, Math.min(RH - 200, top));
    try { ROOFER = npc(id, x, y, 0); ROOFER.el.classList.add('wspop'); ROOFER.el.style.zIndex = 3000; waddle(ROOFER, 0, 0); bubbleOn(ROOFER, '\u266a'); } catch (e) { ROOFER = null; }
    live().forEach(function (o) { if (zoneOf(o) >= 2 && !o.hrLock && !o.lure) { o.whT = CFG.whistleT; o.whAt = [x, y]; } });
    later(Math.round(CFG.whistleT * 1000), function () { if (ROOFER && ROOFER.el) { ROOFER.el.style.transition = 'opacity .3s, transform .3s'; ROOFER.el.style.opacity = '0'; var r = ROOFER; later(350, function () { try { r.el.remove(); } catch (e) {} }); ROOFER = null; evw('whistle:gone'); } });
    hud(); return true; }
  WS.whistle = whistle; WS.roofer = function () { return ROOFER ? [Math.round(ROOFER.x), Math.round(ROOFER.y)] : null; };
  /* ---------------- throwables ---------------- */
  var CARRY = null;
  function pickUp(P) { if (CARRY || !inRoom()) return false; var s = ST(); s.took = s.took || {}; s.took[P.i] = 1; sv(); PICK = PICK.filter(function (q) { return q !== P; }); CARRY = { kind: P.kind, i: P.i }; snd('pickup', 0.45); evw('pick:' + P.kind); W.tagSig = ''; hud(); return true; }
  function nearestTo(x, y) { var b = null, bd = 1e9; live().forEach(function (f) { if (f.p.scout || f.hrLock > 0 || f.wsX) return; var d = Math.hypot(f.s.x - x, f.s.y - y); if (d < bd) { bd = d; b = f; } }); return bd <= CFG.lureR ? b : null; }
  function throwAt(x, y) { if (!CARRY || !inRoom() || busy()) return false; var r = W.ryo, d = Math.hypot(x - r.x, y - r.y);
    if (d > CFG.throwR) { var u = CFG.throwR * 0.85 / d, tx = x + (r.x - x) * u, ty = y + (r.y - y) * u; /* walk closer first, then throw */
      if (walkTo(tx, ty, true)) { W.arrive = { tagFn: function () { throwAt(x, y); }, id: 'ws:throw' }; evw('throw:walk'); return true; } return false; }
    var kind = CARRY.kind; CARRY = null; hud(); W.path = []; W.ryo.v = 0; evw('throw:' + kind + ':' + Math.round(x) + ',' + Math.round(y)); snd('whoosh', 0.35);
    var el = document.createElement('div'); el.className = 'wsfly'; el.innerHTML = ICON[kind]; layer.appendChild(el); W.ints.push({ el: el });
    var x0 = r.x, y0 = r.y - SPH * 0.6, hgt = Math.min(90, 30 + d * 0.3), N = 10, kf = [];
    for (var i = 0; i <= N; i++) { var t = i / N, px = x0 + (x - x0) * t, py = y0 + (y - y0) * t - Math.sin(t * Math.PI) * hgt; kf.push({ transform: 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0) rotate(' + (t * 540).toFixed(0) + 'deg)' }); }
    var land = function () { try { el.remove(); } catch (e) {} sfx('clatter'); snd('kick', 0.25); evw('land:' + Math.round(x) + ',' + Math.round(y));
      var f = nearestTo(x, y); if (!f) { evw('lure:none'); return; } var dx = f.s.x - x, dy = f.s.y - y, dd = Math.hypot(dx, dy) || 1;
      f.lure = { to: [x + dx / dd * 28, y + dy / dd * 28], look: [x, y], t: CFG.lookT, ph: 0 }; f.whT = 0; try { bubbleOn(f.s, '?'); } catch (e2) {} evw('lure:' + f.key); };
    try { var an = el.animate(kf, { duration: 460, easing: 'linear', fill: 'forwards' }); an.onfinish = land; } catch (eA) { land(); }
    return true; }
  WS.pick = function (i) { var P = PICK.filter(function (q) { return q.i === i; })[0]; return P ? pickUp(P) : false; };
  WS.throwAt = throwAt; WS.carry = function () { return CARRY && CARRY.kind; }; WS.picks = function () { return PICK.map(function (q) { return q.kind + '@' + q.at.join(','); }); };
  /* ---------------- steam vent timing (hides only while it puffs) ---------------- */
  var VENT = { t: 0, on: false }; function ventTick(dt) { VENT.t = (VENT.t + dt) % 6; var on = VENT.t < 3.2; if (on !== VENT.on) { VENT.on = on; if (STEAM) STEAM.classList.toggle('on', on); } }
  WS.ventOn = function () { return VENT.on; };
  /* ---------------- no labels (Ch2+ rule): silent tags (keyboard / pad Use still works) + glints + taps on the object ---------------- */
  function acOk(f) { if (!alive(f) || f.hrLock > 0 || f.wsQ > 0 || f.lure && f.lure.ph !== 1 || f.stun > 0) return false; if (dRyo(f) > CFG.acR) return false; if (sight(f) > 0) return false; return sideOf(f) === 'back'; }
  function acLab(f) { return 'Alley Cat'; } /* every stealth back strike plays the real Alley Cat (opnTD), so the prompt always says so */
  function acTarget() { var best = null, bd = 1e9; live().forEach(function (f) { if (!acOk(f)) return; var d = dRyo(f); if (d < bd) { bd = d; best = f; } }); return best; }
  function myTags(id) { var out = [], s = ST(); if (s.st === 'done' || SEQ) return out;
    HIDES.forEach(function (h) { if (inR(h.r, W.ryo.x, W.ryo.y)) return; out.push({ key: id + ':ws_h_' + h.id, lab: 'Hide', silent: 1, obj: h.r, x: h.at[0], y: h.at[1] - 70, ax: h.at[0], ay: h.at[1], R: 40, walkUp: true, vm: false, fn: function () { hideIn(h); } }); });
    PICK.forEach(function (P) { if (CARRY) return; out.push({ key: id + ':ws_p_' + P.i, lab: 'Pick up', silent: 1, obj: [P.at[0] - 14, P.at[1] - 14, P.at[0] + 14, P.at[1] + 14], x: P.at[0], y: P.at[1] - 40, ax: P.at[0], ay: P.at[1], R: 30, walkUp: true, vm: false, fn: function () { pickUp(P); } }); });
    var f = acTarget(); if (f) out.push({ key: id + ':ws_ac_' + f.key, lab: acLab(f), silent: 1, x: f.s.x, y: f.s.y - SPH - 8, ax: f.s.x, ay: f.s.y, R: CFG.acR + 4, vm: false, fn: function () { strike(f); } });
    if (DEF && DEF.tags) out = DEF.tags(out, id) || out; /* MS_HOOK: balcony nodes / stairs */
    return out; }
  function hideIn(h) { W.path = []; W.ryo.x = h.at[0]; W.ryo.y = h.at[1]; W.ryo.v = 0; place(W.ryo, 0); evw('hide:' + h.id); snd('swish', 0.35); W.tagSig = ''; }
  function strike(f) { if (DEF && DEF.strike && acOk(f) && DEF.strike(f)) return; /* MS_HOOK: the balcony drop */ if (!acOk(f)) { try { toast('He\u2019s looking.'); } catch (e) {} return; } evw('ac:' + f.key + ':' + acLab(f)); ambStrike(f, 'tap', 'back'); }
  WS.tags = function () { return inRoom() ? myTags(RID).map(function (t) { return t.lab + '@' + t.key.split(':')[1] + (t.silent ? ':silent' : ''); }) : []; };
  WS.acNow = function () { var f = acTarget(); return f ? f.key + ':' + acLab(f) : ''; };
  function glints() { if (!inRoom() || SEQ || ST().st === 'done') return; var G = root.FFF_GLINT; if (!G) return; if (DEF && DEF.glints && DEF.glints(G)) return; /* MS_HOOK */
    HIDES.forEach(function (h) { if (inR(h.r, W.ryo.x, W.ryo.y) || (h.timed && !VENT.on)) return; G.at(h.r[2] - 4, h.r[1] + 6, 'bond', 'ws:h:' + h.id); G.at(h.r[0] + 4, (h.r[1] + h.r[3]) / 2, 'bond', 'ws:h2:' + h.id); });
    PICK.forEach(function (P) { G.at(P.at[0] + 6, P.at[1] - 8, 'gear', 'ws:p:' + P.i); G.at(P.at[0] - 7, P.at[1] + 2, 'gear', 'ws:p2:' + P.i); G.at(P.at[0] + 2, P.at[1] - 18, 'gear', 'ws:p3:' + P.i); }); }
  function pickSprites() { /* the throwables lying on the ground: tiny painted DOM props (built per visit) */
    PICK.forEach(function (P) { if (P.el && P.el.isConnected) return; var e = document.createElement('div'); e.className = 'wsfly'; e.innerHTML = ICON[P.kind]; e.style.transform = 'translate3d(' + P.at[0] + 'px,' + P.at[1] + 'px,0) rotate(' + (P.kind === 'tile' ? 0 : 80) + 'deg)'; e.style.zIndex = 100 + P.at[1]; layer.appendChild(e); W.ints.push({ el: e }); P.el = e; }); }
  function sig() { if (!inRoom()) return ''; var f = acTarget(), s = ST(), h = HIDES.filter(function (q) { return inR(q.r, W.ryo.x, W.ryo.y); })[0];
    return ':ws' + (f ? f.key + Math.round(f.s.x / 12) + ',' + Math.round(f.s.y / 12) : '-') + (CARRY ? 'c' : '') + PICK.length + (h ? h.id : '') + (s.st || '') + (SEQ ? 'q' : '') + Math.round(W.ryo.x / 100) + ',' + Math.round(W.ryo.y / 100); }
  function sideOf(f) { if (f.hrLock > 0 || f.wsQ > 0 || f.wsX) return 'front'; if (running() && dRyo(f) < CFG.hearR) return 'front'; var A = f.p.ang * Math.PI / 180 * 1.15; return Math.abs(angD(toRyo(f), f.fa)) > A ? 'back' : 'front'; }
  /* taps on the street: an object (hide / pickup) uses it; while carrying, any other tap in reach throws (taps on Ryo, a hide or a man stay normal) */
  var INTAP = 0;
  function tapStreet(x, y) { if (INTAP || !inRoom() || busy()) return null;
    if (DEF && DEF.tap) { var rq = DEF.tap(x, y); if (rq != null) return rq; } /* MS_HOOK: the upper level owns taps */
    var L = (W.tagL || []).filter(function (t) { return t.silent && t.obj && /:(ws_[hp]|ms_s)_/.test(t.key) && x >= t.obj[0] - 14 && x <= t.obj[2] + 14 && y >= t.obj[1] - 30 && y <= t.obj[3] + 14; })[0];
    if (L) { INTAP = 1; try { evw('tap:obj:' + L.key.split(':')[1]); tagTap(L); } finally { INTAP = 0; } return true; }
    if (!CARRY) return null;
    if (Math.hypot(x - W.ryo.x, y - (W.ryo.y - SPH * 0.4)) < 46) return null;
    if (HIDES.some(function (h) { return inR(h.r, x, y); })) return null;
    if (live().some(function (f) { return Math.abs(x - f.s.x) < 30 && y > f.s.y - SPH && y < f.s.y + 12; })) return null;
    INTAP = 1; try { return throwAt(x, y); } finally { INTAP = 0; } }
  WS.tap = tapStreet;
  /* ---------------- after each fight ---------------- */
  /* the Alley Cat turnaround leaves Ryo standing in front of the man; back on the street he is returned to the spot he struck from (hidden behind the post) so a mate's cone doesn't catch him the instant the fight ends */
  var PRE = null;
  function backToPre() { var p = PRE; PRE = null; if (!p || !W.ryo || !LASTQ || alive(LASTQ)) return; if (Math.hypot(W.ryo.x - p[0], W.ryo.y - p[1]) < 4) return; W.path = []; W.arrive = null; W.ryo.v = 0; W.ryo.moving = false; W.ryo.x = p[0]; W.ryo.y = p[1]; place(W.ryo, 0); if (W.aoi) { var La = landPt(p[0], p[1] + 26); W.aoi.x = La[0]; W.aoi.y = La[1]; place(W.aoi, 0); } try { camera(true); } catch (e) {} evw('ret:pre'); }
  function afterFight() { if (!inRoom()) return; W.tagSig = ''; GRACE = CFG.grace; backToPre(); hud();
    live().forEach(function (o) { o.hrLock = 0; o.wsQ = 0; o.wsX = 0; o.lure = null; o.whT = 0; o.st = 'post'; if (Math.hypot(o.s.x - o.p.x, o.s.y - o.p.y) > 4 && o.p.pose !== 'pace') { o.s.x = o.p.x; o.s.y = o.p.y; place(o.s, 0); } coneDraw(o); });
    MEN.slice().forEach(function (o) { if (!alive(o)) { try { o.cone.remove(); o.ring.remove(); } catch (e) {} MEN.splice(MEN.indexOf(o), 1); } });
    if (!live().some(function (o) { return o.p.scout; }) && BIKE && posted().some(function (p) { return p.scout && down(p.k); })) { try { BIKE.el.remove(); } catch (e2) {} BIKE = null; }
    if (allDone() && ST().st !== 'done') { layDown(); later(300, finaleWhenFree); } }
  /* the last fight won: back on the street, the last man lies where he fell (his down frame) for the hit-freeze */
  var LASTQ = null, DOWNPT = null;
  function layDown() { var q = LASTQ, s = q && q.s; DOWNPT = null; if (!s || typeof lieEl !== 'function') return; try {
    var look = s.gv && IMG[s.gv + '_lie'] ? s.gv : q.id, lk = lieEl(look, s.x, s.y, s.k || CFG.chK, s.x < W.ryo.x, 0); if (!lk) return;
    layer.appendChild(lk); W.ints.push({ el: lk }); if (s.el) s.el.style.visibility = 'hidden'; if (lk.lieFr) lk.lieFr(1); DOWNPT = [s.x, s.y - 14]; evw('down:' + q.key + ':' + look); } catch (e) { evw('err:down:' + (e && e.message)); } }
  /* the last man's hit-freeze: a white flash, a 6% camera punch held for CFG.freeze, then released (the world itself stands still, rain and music cut) */
  function hitFreeze() { var v = wv(), ms = Math.round(CFG.freeze * 1000) + 140; if (!v) return; var R = DOWNPT ? scr(DOWNPT[0], DOWNPT[1]) : scr(W.ryo.x, W.ryo.y - 40); v.style.transformOrigin = R[0].toFixed(0) + 'px ' + R[1].toFixed(0) + 'px';
    try { v.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)', offset: 0.12 }, { transform: 'scale(1.07)', offset: 0.86 }, { transform: 'scale(1)' }], { duration: ms + 260, easing: 'ease-out' }); } catch (e) {}
    var f = document.createElement('div'); f.className = 'wsflash'; $('#world').appendChild(f); later(520, function () { f.remove(); }); evw('hitfreeze:' + ms); later(ms + 300, function () { v.style.transformOrigin = ''; }); }
  /* the soft takeover vignette: red only at the screen edges, max 25% (Erik: no full-screen flood), removed at the exit swap */
  function vignette(col) { var w = $('#world'); if (!w) return; var d = document.createElement('div'); d.className = 'wsvig'; d.style.cssText = 'position:absolute;inset:0;z-index:90;pointer-events:none;opacity:0;transition:opacity .6s ease-out;background:radial-gradient(ellipse 75% 62% at 50% 50%,rgba(' + col + ',0) 58%,rgba(' + col + ',.16) 82%,rgba(' + col + ',.25) 100%)'; w.appendChild(d); void d.offsetWidth; d.style.opacity = '1'; evw('vignette'); }
  function vigOff() { document.querySelectorAll('.wsvig').forEach(function (d) { d.style.transition = 'opacity .45s'; d.style.opacity = '0'; later(480, function () { d.remove(); }); }); }
  function finaleWhenFree(n) { n = n || 0; if (!inRoom()) return; if ((busy() && !SEQ) || document.getElementById('nqsting')) { if (n < 200) later(250, function () { finaleWhenFree(n + 1); }); return; } finale(); }
  /* ================= TRANSITIONS ================= */
  function wv() { return document.getElementById('wv') || document.getElementById('world'); }
  function scr(x, y) { /* screen px (relative to the world view) of a world point, read off Ryo's own sprite so it holds in every room / camera mode */
    var v = wv(), r = W.ryo, vb = v.getBoundingClientRect(), rb = r.el.getBoundingClientRect(), fx = rb.left + rb.width / 2 - vb.left, fy = rb.bottom - vb.top - 4 * (r.k || 1) * W.S;
    return [fx + (x - r.x) * W.S, fy + (y - r.y) * W.S]; }
  function topWorld() { var v = wv(), vb = v.getBoundingClientRect(), r = W.ryo, rb = r.el.getBoundingClientRect(); return r.y - (rb.bottom - vb.top) / W.S; }
  function snapView() { var v = wv(); if (!v) return null; var c = v.cloneNode(true); /* ids kept for one dissolve so the #id styles still apply; getElementById keeps finding the live view (it comes first) */
    var a = v.querySelectorAll('canvas'), b = c.querySelectorAll('canvas'); for (var i = 0; i < a.length && i < b.length; i++) { try { b[i].getContext('2d').drawImage(a[i], 0, 0); } catch (e) {} }
    c.querySelectorAll('button').forEach(function (e) { e.remove(); }); c.style.pointerEvents = 'none'; c.style.zIndex = 400; c.classList.add('wssnap'); v.parentNode.insertBefore(c, v.nextSibling); return c; }
  function edge(on) { var v = wv(), p = v && v.parentNode; if (p) p.style.background = on ? '#07060c' : ''; }
  function dip(on, ms) { var v = wv(); if (!v) return; v.style.transition += (v.style.transition ? ',' : '') + 'filter ' + (ms || 1000) + 'ms ease-in'; v.style.filter = on ? 'brightness(.45)' : ''; }
  function zoomAt(el, o, sc, ms, ease) { el.style.transformOrigin = o[0].toFixed(0) + 'px ' + o[1].toFixed(0) + 'px'; el.style.transition = ms ? 'transform ' + ms + 'ms ' + (ease || 'cubic-bezier(.45,0,.25,1)') : 'none'; el.style.transform = sc; }
  function card(t, sub, ms) { var c = document.createElement('div'); c.id = 'wsCard'; c.innerHTML = '<b>' + t + '</b><i>' + sub + '</i>'; ($('#world')).appendChild(c); void c.offsetWidth; c.classList.add('on'); evw('card'); later(ms, function () { c.classList.remove('on'); later(600, function () { c.remove(); }); }); return c; }
  WS.cardHold = 0; /* stills: hold the title card / stamp on screen this long extra (harness only) */
  /* ENTRY: ease toward the gate, match-dissolve into the close-up with the gate at the same screen spot, letterbox, title card, the intro */
  function enter() { if (W.fading || busy() || ST().st === 'done') return; var v = wv(); if (!v) return; SEQ = 1; evw('enter'); W.path = []; lockIn(true); W.dlg = true;
    var G = scr(GATE.at[0], GATE.at[1]); musDuck(0); rain(true); sfx('scooter');
    edge(true); zoomAt(v, G, 'scale(1.5)', 1000); dip(true, 1000);
    later(1030, function () { var snap = snapView(); zoomAt(v, [0, 0], '', 0); v.style.filter = '';
      W.dlg = false; W.cut = false; c2Go(KEY); W.cut = true; W.dlg = true; try { camera(true); } catch (e) {}
      var E0 = scr(ENTRY[0], ENTRY[1] - 30); v.style.transformOrigin = E0[0].toFixed(0) + 'px ' + E0[1].toFixed(0) + 'px'; v.style.transition = 'none';
      v.style.transform = 'translate(' + (G[0] - E0[0]).toFixed(0) + 'px,' + (G[1] - E0[1]).toFixed(0) + 'px) scale(1.3)'; void v.offsetWidth; evw('match');
      if (snap) { snap.style.transition = 'opacity 900ms ease-in-out'; void snap.offsetWidth; snap.style.opacity = '0'; }
      later(30, function () { v.style.transition = 'transform 1150ms cubic-bezier(.25,.1,.25,1)'; v.style.transform = 'none'; });
      later(950, function () { if (snap) snap.remove(); });
      later(1250, function () { v.style.transition = ''; v.style.transform = ''; v.style.transformOrigin = ''; edge(false); try { AU.play('door', { gain: 0.35 }); } catch (e) {} letterbox(true); musDuck(0.12);
        var D = route().defenders; card(STREET.name, D.ground, 1700 + WS.cardHold);
        later(2500 + WS.cardHold, function () { W.dlg = false; W.cut = false; SEQ = 0; arrive(); }); }); }); }
  WS.enter = enter; WS.finaleWhenFree = finaleWhenFree;
  WS.seq = function () { return SEQ; };
  WS.ready = function () { return !!(inRoom() && !busy() && !W.scr && GRACE <= 0 && !SEQ && (typeof ambCtxOk !== 'function' || ambCtxOk())); };
  function introInfo() { var P = posted(), D = route().defenders, gs = D.groups.map(function (g) { var n = P.filter(function (p) { return p.grp === g; }).length; return n ? (g.name || 'a crew') + ' (' + n + ')' : null; }).filter(Boolean);
    return { total: P.length, groups: gs.join(', ').replace(/^./, function (c) { return c.toUpperCase(); }) }; }
  function arrive() { var s = ST(), rt = route(); popRoom(); if (!s.st) { s.st = 'on'; sv(); }
    if (!s.intro) { s.intro = 1; sv(); var id = rt.attacker.introChar, ch = null;
      try { ch = npc(id, W.ryo.x - 46, W.ryo.y - 20, -Math.PI / 2); waddle(ch, 0, 0); } catch (e) { ch = null; }
      later(250, function () { talk(rt.attacker.intro(introInfo()), function () { evw('intro:done');
        if (!ch) return; var A = STREET.alley; (W.c2a = W.c2a || []).push({ s: ch, tx: A[0], ty: A[1], sp: 230, fa: Math.PI, done: function () { ch.el.style.transition = 'opacity .35s'; ch.el.style.opacity = '0'; later(400, function () { try { ch.el.remove(); } catch (e2) {} evw('intro:gone'); }); } }); }); }); } }
  /* TAKEOVER: hit-freeze + silence, the end crew walks in, the banner unfurls, cloth + lanterns flip one by one rolling toward the camera,
     shopkeepers peek out, letterbox away, pull up + out into the town view of the same street (already taken), the stamp, control back. */
  function finale() { var s = ST(), rt = route(), A = rt.attacker; if (s.st === 'done' || s.fin) return; s.fin = 1; sv(); evw('finale:' + (s.seen ? 'seen' : 'unseen') + ':' + (s.rode ? 'rode' : 'clean'));
    SEQ = 1; lockIn(true); W.tagSig = ''; musDuck(0); rain(false); hud(); hitFreeze();
    later(Math.round(CFG.freeze * 1000) + 350, function () { var r = W.ryo, y0 = Math.min(RH - 60, r.y + 210), cast = [];
      var Rs = scr(r.x, r.y), xL = r.x - Rs[0] - 44; /* the world x just off the screen's left edge */
      var HB = (innerHeight || 844) - 40 - 150, yUp = Rs[1] > HB ? (Rs[1] - HB) / (W.S || 1) : 0; /* the street end pins the camera: Ryo steps up so he and the cast sit above the bottom letterbox */
      var L0 = standPt(r.x, r.y - yUp); if (L0[0] !== r.x || L0[1] !== r.y) { r.x = L0[0]; r.y = L0[1]; place(r, 0); try { camera(true); } catch (eC) {} evw('land:ryo'); } /* v6.5.79: Ryo never stands in the water, on a railing or on a prop */
      var Rq = scr(r.x, r.y), UP = Rq[1] > (innerHeight || 844) - 40 - 110 ? -1 : 1; /* only if Ryo is STILL low after the step-up (street end): the cast forms up above him */
      var TK0 = [[r.x, r.y]], TG = [[-50, 60], [-96, 72], [50, 60]].map(function (o) { var q = standPt(r.x + o[0], r.y + UP * o[1], TK0); TK0.push(q); return q; }), yB = r.y - Rs[1] + (innerHeight || 844) + 60;
      var ST0 = TG.map(function (t, i) { var a = [xL - (i ? 40 + (i - 1) * 36 : 0), t[1]]; if (walkable(a[0], a[1]) && walkable((a[0] + t[0]) / 2, t[1])) return a; /* from off the left edge only over land */
        var b = [t[0] + (i - 1) * 6, Math.min(RH - 12, yB + i * 30)]; return walkable(b[0], b[1]) ? b : landPt(b[0], b[1]); }); /* else walk up from below the screen */
      try { cast = [npc(A.introChar, ST0[0][0], ST0[0][1], 0)].concat((A.endCrew || []).slice(0, 2).map(function (id, i) { return npc(id, ST0[i + 1][0], ST0[i + 1][1], 0); })); } catch (e) { cast = []; }
      var n = 0, go = function () { if (++n < cast.length) return; cast.forEach(function (q) { try { waddle(q, 0, -Math.PI / 2); } catch (e2) {} });
        try { comment(A.fin.concat(s.seen ? A.finSeen : A.finClean)); } catch (e3) {} later(500, function () { hangWave(cast); }); };
      WS.lastCast = cast; if (!cast.length) { n = -1; go(); return; }
      evw('cast:in'); cast.forEach(function (q, i) { var tx = TG[i][0], ty = TG[i][1], dd = Math.hypot(tx - q.x, ty - q.y); (W.c2a = W.c2a || []).push({ s: q, tx: tx, ty: ty, sp: Math.max(120, dd / 1.2), fa: -Math.PI / 2, done: go }); }); }); } /* walk in from off-screen left over ~1.2 s with walk frames (Erik) */
  WS.finale = finale;
  var WAVE = null, WSTEP = 110; /* lanterns / cloths flip one at a time toward the camera, 110 ms apart (Erik) */
  function hangWave(cast) { var rt = route(), A = rt.attacker, T = A.banner, m = document.getElementById('wimap') || document.getElementById('world'), r = W.ryo;
    var bx = Math.max(200, Math.min(400, r.x)), by = Math.max(260, r.y - 150);
    /* 1 the banner unfurls (cloth snap) */
    var bn = document.createElement('div'); bn.className = 'wsban'; bn.innerHTML = '<svg width="120" height="64" viewBox="0 0 120 64"><path d="M2 4 L118 4" stroke="#17141a" stroke-width="3"/><path d="M8 5 L112 5 L108 54 L60 62 L12 54 Z" fill="' + T.cloth + '" stroke="#17141a" stroke-width="2.4" stroke-linejoin="round"/><text x="60" y="40" font-size="26" font-weight="900" text-anchor="middle" fill="#fff4f0" font-family="serif">' + T.glyph + '</text></svg>';
    bn.style.left = (bx - 60) + 'px'; bn.style.top = (by - 60) + 'px'; layer.appendChild(bn); W.ints.push({ el: bn }); void bn.offsetWidth; bn.classList.add('on'); sfx('cloth'); evw('banner');
    /* 2 the wave: each cloth / lantern flips from the banner outward, rolling toward the camera (down the screen) */
    var RED = paintStreet(T), items = waveItems().map(function (b) { return { b: b, d: Math.hypot(b[0] - bx, b[1] - by) + (b[1] < by ? 260 : 0) }; }).sort(function (a, c) { return a.d - c.d; });
    WAVE = { n: items.length, on: 0 };
    items.forEach(function (it, i) { var b = it.b, c = document.createElement('canvas'); c.width = Math.round(b[2] * PXK); c.height = Math.round(b[3] * PXK); try { c.getContext('2d').drawImage(RED, b[0] * PXK, b[1] * PXK, b[2] * PXK, b[3] * PXK, 0, 0, c.width, c.height); } catch (e) {}
      c.className = 'wswv'; c.style.cssText += ';left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px'; m.insertBefore(c, CV ? CV.nextSibling : m.firstChild); W.ints.push({ el: c });
      later(420 + i * WSTEP, function () { c.classList.add('on'); WAVE.on++; if (i % 2 === 0) snd('tick', 0.22); }); });
    var tEnd = 420 + items.length * WSTEP;
    /* the wash: one gradient disc spreading from the banner (a single CSS transform) */
    if (0) later(380, function () { var w = document.createElement('div'); w.className = 'wswash'; var R = 1400; w.style.cssText += ';left:' + (bx - R) + 'px;top:' + (by - R) + 'px;width:' + 2 * R + 'px;height:' + 2 * R + 'px;background:radial-gradient(closest-side,rgba(' + A.color + ',.0),rgba(' + A.color + ',.75) 70%,rgba(' + A.color + ',0))'; m.appendChild(w); W.ints.push({ el: w }); void w.offsetWidth; w.classList.add('on'); evw('wash'); });
    /* 3 shopkeepers peek out of their doorways */
    later(600, function () { STREET.peeks.forEach(function (p, i) { later(i * 260, function () { try { var id = has(p.id) ? p.id : p.alt, k = npc(id, p.x - p.d * 14, p.y, p.d > 0 ? 0 : Math.PI); k.el.classList.add('wspeek'); waddle(k, 0, p.d > 0 ? 0 : Math.PI); k.x = p.x; later(40, function () { place(k, 0); try { bubbleOn(k, '\u2026'); } catch (e) {} }); } catch (e2) {} }); }); });
    /* 4 the full taken street under it, then out */
    later(tEnd + 150, function () { vignette(A.color); var red = paintStreet(T); red.className = 'wsrise'; red.style.cssText = 'position:absolute;left:0;top:0;width:' + RW + 'px;height:' + RH + 'px;pointer-events:none;z-index:1'; m.insertBefore(red, CV ? CV.nextSibling : m.firstChild); W.ints.push({ el: red }); void red.offsetWidth; red.classList.add('on'); snd('place', 0.5); evw('red');
      later(1000, function () { CV = red; CV._k = 'red:' + rt.id; exitOut(); }); }); }
  WS.wave = function () { return WAVE ? WAVE.on + '/' + WAVE.n : ''; };
  (function () { /* shared with the Masa streets (masa-streets 9a810f8): whichever module loads first defines show(); seal()/sealCanvas() are added if missing */
  /* ---------------- the takeover stamp (Erik t1451u): one shared, code-painted hanko treatment for every street ----------------
     FFF_STAMP.show({ name, ground, color: 'r,g,b', glyph }) -> element (caller fades it: style.opacity = 0, then removes it).
     A red square seal (worn edge, carved glyph, inner frame) punched in over an ink splash, the street name in clean bold type,
     a thin gold rule and the ground line. Painted once on a canvas per show; the only motion is two finite CSS transitions. */
  function stampCss() { if (document.getElementById('msstampcss')) return; var st = document.createElement('style'); st.id = 'msstampcss'; st.textContent = [
    '#wsStamp.mss{position:absolute;left:50%;top:41%;z-index:3200;pointer-events:none;transform:translate(-50%,-50%);text-align:center;opacity:0;transition:opacity .3s;width:300px;padding:18px 0 16px;background:radial-gradient(closest-side,rgba(10,8,14,.62),rgba(10,8,14,.35) 70%,rgba(10,8,14,0))}',
    '#wsStamp.mss,#wsStamp.mss.on{border:0;border-radius:0;box-shadow:none;color:#f7f0e4;transform:translate(-50%,-50%)}#wsStamp.mss.on{opacity:1}',
    '#wsStamp.mss canvas{display:block;margin:0 auto;width:150px;height:150px;transform:scale(2.1) rotate(-9deg);opacity:0;transition:transform .26s cubic-bezier(.2,1.5,.35,1),opacity .12s}',
    '#wsStamp.mss.on canvas{transform:scale(1) rotate(-4deg);opacity:1}',
    '#wsStamp.mss b{display:block;margin-top:2px;font:800 23px/1.1 system-ui,-apple-system,"Helvetica Neue",sans-serif;letter-spacing:.02em;color:#f7f0e4;text-shadow:0 2px 6px rgba(0,0,0,.6);opacity:0;transform:translateY(6px);transition:opacity .3s .16s,transform .35s .16s}',
    '#wsStamp.mss u{display:block;width:0;height:1px;margin:9px auto 8px;background:linear-gradient(90deg,rgba(217,178,90,0),#e2bd68 20%,#f3d48c 50%,#e2bd68 80%,rgba(217,178,90,0));transition:width .45s .22s ease-out}',
    '#wsStamp.mss i{display:block;font:700 10.5px/1 system-ui,sans-serif;font-style:normal;letter-spacing:.36em;text-transform:uppercase;color:#e2bd68;opacity:0;transition:opacity .3s .3s}',
    '#wsStamp.mss.on b,#wsStamp.mss.on i{opacity:1;transform:none}#wsStamp.mss.on u{width:190px}'
  ].join('\n'); document.head.appendChild(st); }
  function sealPaint(cv, col, glyph, seed) { var D = 2, S = 150, x = cv.getContext('2d'); cv.width = cv.height = S * D; x.scale(D, D);
    var rs = seed || 7; function rnd() { rs = (rs * 16807) % 2147483647; return rs / 2147483647; }
    var cx = S / 2, cy = S / 2, ink = 'rgba(' + col + ',', c = col.split(',').map(Number), dk = 'rgb(' + Math.round(c[0] * .62) + ',' + Math.round(c[1] * .5) + ',' + Math.round(c[2] * .5) + ')';
    /* ink splash: spatter dots + a few streaks thrown out from the impact */
    for (var i = 0; i < 46; i++) { var a = rnd() * 6.283, r = 50 + rnd() * 24, s = 0.8 + rnd() * rnd() * 5; x.fillStyle = ink + (0.55 + rnd() * 0.4) + ')'; x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s, 0, 6.283); x.fill(); }
    for (i = 0; i < 9; i++) { var a2 = rnd() * 6.283, r0 = 48, r1 = 58 + rnd() * 16, w = 1.5 + rnd() * 2.5; x.strokeStyle = ink + '.8)'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + Math.cos(a2) * r0, cy + Math.sin(a2) * r0); x.lineTo(cx + Math.cos(a2) * r1, cy + Math.sin(a2) * r1); x.stroke(); }
    /* the seal: a square with a worn, slightly uneven edge */
    var h = 47; x.beginPath(); var P = []; for (var k = 0; k < 4; k++) for (var j = 0; j < 12; j++) { var t = j / 12, e = (rnd() - 0.5) * 2.2, p;
      if (k === 0) p = [cx - h + 2 * h * t, cy - h + e]; else if (k === 1) p = [cx + h + e, cy - h + 2 * h * t]; else if (k === 2) p = [cx + h - 2 * h * t, cy + h + e]; else p = [cx - h + e, cy + h - 2 * h * t]; P.push(p); }
    P.forEach(function (p, n) { if (n) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath();
    var g = x.createLinearGradient(cx - h, cy - h, cx + h, cy + h); g.addColorStop(0, 'rgb(' + col + ')'); g.addColorStop(1, dk); x.fillStyle = g; x.fill();
    /* carved glyph + inner frame (paper shows through) */
    x.globalCompositeOperation = 'destination-out'; x.lineWidth = 3; x.strokeStyle = '#000'; x.strokeRect(cx - h + 7, cy - h + 7, 2 * h - 14, 2 * h - 14);
    x.font = '900 60px "Noto Serif CJK JP","Hiragino Mincho ProN","Yu Mincho",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(glyph || '\u7d05', cx, cy + 3);
    /* wear: small bites and a dry-brush streak where the ink didn't take */
    for (i = 0; i < 160; i++) { x.globalAlpha = 0.25 + rnd() * 0.6; x.beginPath(); x.arc(cx - h + rnd() * 2 * h, cy - h + rnd() * 2 * h, 0.4 + rnd() * 1.3, 0, 6.283); x.fill(); }
    x.globalAlpha = 0.35; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - h, cy + h * 0.55); x.bezierCurveTo(cx - 10, cy + h * 0.3, cx + 10, cy + h * 0.75, cx + h, cy + h * 0.4); x.stroke();
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  if (!root.FFF_STAMP) root.FFF_STAMP = { v: 1, show: function (o) { stampCss(); var w = document.getElementById('world'); if (!w) return null;
    var st = document.createElement('div'); st.id = 'wsStamp'; st.className = 'mss'; var cv = document.createElement('canvas'); sealPaint(cv, o.color || '214,36,58', o.glyph, (o.name || '').length * 131 + 7);
    var b = document.createElement('b'), u = document.createElement('u'), i = document.createElement('i'); b.textContent = o.name || ''; i.textContent = o.ground || '';
    st.appendChild(cv); st.appendChild(b); st.appendChild(u); st.appendChild(i); w.appendChild(st); void st.offsetWidth; st.classList.add('on'); return st; } };
  var F = root.FFF_STAMP;
  /* sealCanvas({color, glyph, seed}) -> a painted 150x150 seal canvas (the same art as show(), no motion) */
  if (!F.sealCanvas) F.sealCanvas = function (o) { o = o || {}; var cv = document.createElement('canvas'); sealPaint(cv, o.color || '214,36,58', o.glyph, o.seed || 7); return cv; };
  /* seal(parent, x, y, {color, glyph, size, seed, still}) -> a small seal punched onto a map / world layer at (x, y) (its centre), px in the parent's space.
     Finite WAAPI only (scale-punch + splash ring), or no motion with still: true. */
  if (!F.seal) F.seal = function (parent, x, y, o) { o = o || {}; if (!parent) return null; var z = o.size || 64, cv = F.sealCanvas(o), d = document.createElement('div');
    d.className = 'fffseal'; d.style.cssText = 'position:absolute;left:' + (x - z / 2) + 'px;top:' + (y - z / 2) + 'px;width:' + z + 'px;height:' + z + 'px;pointer-events:none;z-index:' + (o.z || 6) + ';transform:rotate(-6deg)';
    cv.style.cssText = 'width:100%;height:100%;display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))'; if (o.paper) { d.style.background = 'radial-gradient(closest-side,#f6eedd 62%,rgba(246,238,221,.85) 80%,rgba(246,238,221,0))'; d.style.borderRadius = '50%'; } d.appendChild(cv); parent.appendChild(d);
    if (!o.still && d.animate) { d.animate([{ transform: 'scale(2.4) rotate(-14deg)', opacity: 0 }, { transform: 'scale(.92) rotate(-5deg)', opacity: 1, offset: 0.55 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.3,.9,.3,1)' });
      var r = document.createElement('div'); r.style.cssText = 'position:absolute;left:' + (x - z) + 'px;top:' + (y - z) + 'px;width:' + 2 * z + 'px;height:' + 2 * z + 'px;border-radius:50%;pointer-events:none;z-index:' + ((o.z || 6) - 1) + ';background:radial-gradient(closest-side,rgba(' + (o.color || '214,36,58') + ',.0) 45%,rgba(' + (o.color || '214,36,58') + ',.55) 62%,rgba(' + (o.color || '214,36,58') + ',0))';
      parent.appendChild(r); var ra = r.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(.6)', opacity: 1, offset: 0.25 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 520, delay: 140, easing: 'ease-out', fill: 'both' }); ra.onfinish = function () { r.remove(); }; }
    return d; };
  })();
  function exitOut() { var rt = route(), A = rt.attacker, s = ST(), v = wv(); letterbox(false);
    s.st = 'done'; s.t = Date.now(); sv(); try { rt.quest.take(); } catch (e) { evw('err:take:' + (e && e.message)); } evw('done:' + (s.seen ? 'seen' : 'unseen') + ':' + (s.rode ? 'rode' : 'clean'));
    var Rr = scr(W.ryo.x, W.ryo.y - 40);
    later(300, function () { edge(true); zoomAt(v, Rr, 'scale(.68)', 1000, 'cubic-bezier(.45,0,.7,0)'); dip(true, 1000);
      later(1010, function () { var snap = snapView(); zoomAt(v, [0, 0], '', 0); v.style.filter = ''; partyScale(false); vigOff();
        W.cut = false; c2Go('town', [GATE.out[0], GATE.out[1], 0]); W.cut = true; try { camera(true); } catch (e) {}
        var G = scr(GATE.at[0], GATE.at[1]); v.style.transformOrigin = G[0].toFixed(0) + 'px ' + G[1].toFixed(0) + 'px'; v.style.transition = 'none'; v.style.transform = 'scale(1.35)'; void v.offsetWidth; evw('out:match');
        if (snap) { snap.style.transition = 'opacity 900ms ease-in-out'; void snap.offsetWidth; snap.style.opacity = '0'; }
        later(30, function () { v.style.transition = 'transform 1150ms cubic-bezier(.25,.1,.25,1)'; v.style.transform = 'none'; });
        later(950, function () { if (snap) snap.remove(); });
        later(1250, function () { v.style.transition = ''; v.style.transform = ''; v.style.transformOrigin = ''; edge(false); musDuck(null); alertSync();
          var fin = function () { var st = root.FFF_STAMP.show({ name: STREET.name, ground: A.ground, color: A.color, glyph: A.banner && A.banner.glyph }); snd('gong', 0.45); evw('stamp');
            later(1700 + WS.cardHold, function () { st.style.opacity = '0'; later(320, function () { st.remove(); }); SEQ = 0; lockIn(false); W.dlg = false; evw('won'); }); };
          var TMm = root.FFF_TURFMAP, tid = rt.turf, td = TMm && tid && TMm.def(tid);
          if (!td) { fin(); return; }
          /* Erik t1468u: after the pull-up the Map screen opens by itself, the street brushes in red (wet ink, ~1 s), the seal lands, tap / auto-close
             back to the overworld (where the turned townsfolk now stand, FFF_NT). The stamp card only shows when the Map paint did not play (queued / already shown / no turf def). Nothing red is drawn in the overworld (t1467u). */
          evw('map:paint');
          later(250, function () { TMm.paint(tid, { ms: 1000, done: function (r) {
            if (r && r.map) { /* Erik 11:56 PM: the Map-screen brush + seal is the capture moment; no overworld stamp card after it */ evw('stamp:skip:map'); later(300, function () { SEQ = 0; lockIn(false); W.dlg = false; evw('won'); }); return; }
            later(450, fin); } }); }); }); }); }); }
  /* ================= MASA'S ALERT (town map only) ================= */
  var ALB = null;
  function alertOn() { var rt = route(); try { return room() === 'town' && (rt.quest.active() || (WS.did() && rt.quest.campaign())); } catch (e) { return false; } }
  function alertSync() { /* a street where Ryo got caught fills one notch, counted when he is back on the town map */
    var A = AL(), s = ST(), k = route().id + ':' + KEY, nw = false; if (s.seen && !A.st[k]) { A.st[k] = 1; A.n = (A.n | 0) + 1; NEWAT = performance.now(); sv(); evw('alert:' + A.n); } alertDraw(performance.now() - NEWAT < 1600); }
  var NEWAT = -1e9;
  function alertDraw(nw) { if (DEF) return; /* MS_HOOK: one bar (Wagashi's instance draws it) */ var w = $('#world'); if (!w) return; var on = alertOn();
    if (!ALB || !ALB.isConnected) { if (!on) return; css(); ALB = document.createElement('div'); ALB.id = 'wsAlert'; ALB.innerHTML = '<span class="n"></span><div class="bar"></div><b></b>'; w.appendChild(ALB); }
    ALB.classList.toggle('on', on); if (!on) return; var lb = route().defenders.alertLabel || 'Alert', bb = ALB.querySelector('b'); if (bb.textContent !== lb) bb.textContent = lb; var n = alertN(), M = 5, bar = ALB.querySelector('.bar'), h = '';
    for (var i = 0; i < M; i++) h += '<i class="' + (i < n ? 'f' : '') + (nw && i === n - 1 ? ' new' : '') + '"></i>'; if (bar._h !== h) { bar._h = h; bar.innerHTML = h; } ALB.querySelector('.n').textContent = n; }
  WS.alertBar = function () { return ALB && ALB.isConnected && ALB.classList.contains('on') ? alertN() : -1; };
  /* ---------------- the town side ---------------- */
  var TNPC = null;
  function townTick() {
    alertSync();
    if (DEF) { if (DEF.town) DEF.town(); return; } /* MS_HOOK: the street's own town side */
    if (!(S2.qOn && S2.qOn())) { if (TNPC) { try { TNPC.el.remove(); } catch (e) {} TNPC = null; } return; }
    var t = S2.stg();
    if (t === 'w1' || t === 'w2' || t === 'clash') { S2.setStg('wst'); evw('stage:' + t + '>wst');
      for (var j = C2CREW.length - 1; j >= 0; j--) if (/^s2_/.test(C2CREW[j].k)) C2CREW.splice(j, 1);
      W.dgF = (W.dgF || []).filter(function (o) { if (o.s2 || /^s2_[wx]/.test(String(o.key || ''))) { try { o.s.el.remove(); } catch (e) {} return false; } return true; }); W.tagSig = ''; t = 'wst'; }
    if (t === 'wst' && ST().st !== 'done') { if (!TNPC || !TNPC.el.isConnected) { try { TNPC = c2Npc(route().attacker.introChar, STREET.townNpcAt[0], STREET.townNpcAt[1], 0); TNPC.el.classList.add('s2'); waddle(TNPC, 0, 0); } catch (e2) { TNPC = null; } } }
    else if (TNPC) { try { TNPC.el.remove(); } catch (e3) {} TNPC = null; } }
  /* ---------------- the frame ---------------- */
  var lastK = null;
  function frame(dt) { var k = room();
    if (k !== lastK) { var was = lastK; lastK = k; if (k === KEY) { if (POPPED !== W.inside) popRoom(); } else { if (was === KEY) { if (DEF && DEF.leave) try { DEF.leave(); } catch (eL) {} /* MS_HOOK */ MEN.length = 0; HUD = null; WH = null; BIKE = null; CARRY = null; partyScale(false); rain(false); if (!SEQ) musDuck(null); if (LB) { LB.forEach(function (d) { d.remove(); }); LB = null; } } if (k === 'town' && was === KEY) alertSync(); } }
    if (k === 'town') { if (!frame._t || performance.now() - frame._t > 250) { frame._t = performance.now(); try { townTick(); } catch (e) { evw('err:town:' + (e && e.message)); } } return; }
    if (ALB && ALB.classList.contains('on')) ALB.classList.remove('on');
    if (k !== KEY) return; dt = Math.min(0.1, dt || 0.016); if (DEF && DEF.tick) DEF.tick(dt); /* MS_HOOK: the twist clock */ ventTick(dt); if (GRACE > 0) GRACE -= dt; pickSprites();
    if (W.ryo) { var h = hidden(), sq = h ? ' translateY(5px) scaleY(.88)' : ''; if ((W.ryo.sq || '') !== sq) { W.ryo.sq = sq || null; place(W.ryo, 0); } hidRead(h); }
    /* walking over a throwable picks it up; walking up to an unaware man's back is the Alley Cat (no label) */
    if (!busy() && W.ryo) { if (!CARRY) { var P = PICK.filter(function (q) { return Math.hypot(q.at[0] - W.ryo.x, q.at[1] - W.ryo.y) < 18; })[0]; if (P) pickUp(P); }
      var f = acTarget(); if (f && dRyo(f) < CFG.acAuto && GRACE <= 0) strike(f); }
    MEN.slice().forEach(function (o) { if (!alive(o)) return; try { tickMan(o, dt); } catch (e) { evw('err:man:' + (e && e.message)); } });
    coneSweep();
    if (!frame._h || performance.now() - frame._h > 300) { frame._h = performance.now(); hud(); } }
  WS.frame = frame;
  /* v6.5.79 (Erik t1528u): a cone never outlives its man. A man whose sprite left the page (taken down, ridden off, cleared by a scene) loses his cone and ring;
     one still on the page but out of play (not live, or his sprite hidden for the down frame) has them hidden until he is back. Runs inside frame(), <= 10 men. */
  function coneSweep() { for (var i = ALLF.length - 1; i >= 0; i--) { var f = ALLF[i], el = f.s && f.s.el;
      if (!el || !el.isConnected || !f.cone || !f.ring) { try { if (f.cone) f.cone.remove(); if (f.ring) f.ring.remove(); } catch (e) {} ALLF.splice(i, 1); var j = MEN.indexOf(f); if (j >= 0) MEN.splice(j, 1); continue; }
      var on = alive(f) && el.style.visibility !== 'hidden'; if (!on) { if (!f.cone.classList.contains('off')) f.cone.classList.add('off'); if (f.ring.classList.contains('on')) f.ring.classList.remove('on'); } } }
  WS.coneSweep = coneSweep; WS.conesLive = function () { return ALLF.filter(function (f) { return f.cone && f.cone.isConnected && !f.cone.classList.contains('off'); }).map(function (f) { return f.key; }); };
  /* the hidden read: a cool outline on Ryo (and Aoi), a small eye badge over his head, and Aoi tucked in beside him */
  var EYE = null, TUCK = null;
  function hidRead(h) { var r = W.ryo, a = W.aoi;
    if (!EYE || !EYE.isConnected) { EYE = document.createElement('div'); EYE.id = 'wsEye'; EYE.innerHTML = '<svg width="20" height="14" viewBox="0 0 20 14"><path d="M1 7 Q10 -1 19 7 Q10 15 1 7 Z" fill="none" stroke="#bff0ff" stroke-width="1.8"/><circle cx="10" cy="7" r="2.6" fill="#bff0ff"/><path d="M2 12 L18 2" stroke="#ff7a6a" stroke-width="2" stroke-linecap="round"/></svg>'; layer.appendChild(EYE); W.ints.push({ el: EYE }); }
    [r, a].forEach(function (s) { if (s && s.el) s.el.classList.toggle('wshid', !!h); });
    EYE.classList.toggle('on', !!h); if (h) { var tf = 'translate3d(' + r.x.toFixed(0) + 'px,' + (r.y - SPH * CFG.chK - 24).toFixed(0) + 'px,0)'; if (EYE._tf !== tf) { EYE._tf = tf; EYE.style.transform = tf; } }
    if (h && a && a.el) { var hs = HIDES.filter(function (q) { return inR(q.r, r.x, r.y); })[0]; if (hs) { var side = hs.r[0] < 300 ? 1 : -1, tx = r.x + side * 13, ty = r.y + 5;
        if (!TUCK || TUCK.id !== hs.id) { TUCK = { id: hs.id }; evw('tuck:' + hs.id); } a.x = tx; a.y = ty; a.v = 0; a.el.classList.add('hid'); try { a.dir = r.dir; } catch (e) {} place(a, 0); } }
    else if (TUCK) { TUCK = null; if (a && a.el) a.el.classList.remove('wshid'); } }
  WS.tuck = function () { return TUCK && TUCK.id; };
  /* ---------------- wraps (installed after load: outermost) ---------------- */
  function install() {
    if (WS.installed) return; WS.installed = 1;
    if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function (dt) { var r = fr0.apply(this, arguments); try { frame(dt); } catch (e) { evw('err:frame:' + (e && e.message)); } return r; }; }
    if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { if (inRoom()) { paintRoom(); popRoom(); } } catch (e) { evw('err:pop:' + (e && e.message)); } return r; }; }
    if (typeof c2Tags === 'function') { var tg0 = c2Tags; c2Tags = function (id, D) { var out = tg0.apply(this, arguments);
      try { if (id === RID) out = out.concat(myTags(id)); else if (id === 'c2_town' && !(questOn() && ST().st !== 'done')) out = out.filter(function (t) { return t.key !== 'c2_town:' + GID; }); } catch (e) { evw('err:tags:' + (e && e.message)); } return out; }; }
    if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var r = sg0.apply(this, arguments); try { r += sig() + (room() === 'town' ? (questOn() && ST().st !== 'done' ? ':wsg' : '') : ''); } catch (e) {} return r; }; }
    if (typeof c2ActC === 'function') { var ac0 = c2ActC; c2ActC = function (k, a) { if (k === 'town' && a === GID) { if (questOn() && ST().st !== 'done') { enter(); return true; } } return ac0.apply(this, arguments); }; }
    if (typeof c2DoorOf === 'function') { var dr0 = c2DoorOf; c2DoorOf = function (k) { if (k === KEY) return GATE; return dr0.apply(this, arguments); }; }
    if (typeof c2HideAt === 'function') { var hd0 = c2HideAt; c2HideAt = function (x, y) { if (inRoom()) { for (var i = 0; i < HIDES.length; i++) { var h = HIDES[i]; if (inR(h.r, x, y) && (!h.timed || VENT.on)) return { id: 'ws_' + h.id, r: h.r }; } return null; } return hd0.apply(this, arguments); }; }
    if (typeof inSafe === 'function') { var sf0 = inSafe; inSafe = function () { if (inRoom()) return false; return sf0.apply(this, arguments); }; }
    if (typeof walkTo === 'function') { var wk0 = walkTo; walkTo = function (x, y, fromTap) { if (fromTap && !INTAP) { try { var r = tapStreet(x, y); if (r != null) return r; } catch (e) { evw('err:tap:' + (e && e.message)); } } return wk0.apply(this, arguments); }; }
    try { var UI0 = root.FFF_UI; if (UI0 && typeof UI0.startMatch === 'function') { var smW = UI0.startMatch; UI0.startMatch = function (me, story) { var r = smW.apply(this, arguments);
      try { var c = story && story.ctx, b = UI0.ST && UI0.ST.b; if (c && c.wsOP && b && b.grp && !c._wsOpDone) { c._wsOpDone = 1; b.grp.forEach(function (g) { if (!g) return; var m = Math.round((g.max || g.hp) * CFG.opK); g.hp = Math.round(g.hp * CFG.opK); g.max = m; }); evw('op:hp:' + b.grp.map(function (g) { return g.hp; }).join('-')); try { if (UI0.render) UI0.render(); } catch (eR) {} } } catch (e) { evw('err:op:' + (e && e.message)); }
      return r; }; } } catch (eU) {}
    if (typeof ambSide === 'function') { var sd0 = ambSide; ambSide = function (q) { if (q && q.ws && inRoom()) return sideOf(q); return sd0.apply(this, arguments); }; }
    if (typeof ambFx === 'function') { var af0 = ambFx; ambFx = function (side, d) { return af0.call(this, side, W.wsNoKO ? Math.max(d, -1) : d); }; } /* Erik rule: sneaking up on a stealth-street man ALWAYS opens the Alley Cat fight (he starts on the floor, Ryo gets the free first turn), never a silent knockout */
    if (typeof ambStrike === 'function') { var st0 = ambStrike; ambStrike = function (q, via, sd) {
      if (q && q.ws && inRoom()) { var side = via === 'sneak' ? 'back' : sideOf(q); if (sd === 'front') side = 'front';
        LASTQ = q; if (side === 'front') { W.wsHeardQ = q; W.wsHeardT = performance.now(); W.hid = null; W.hidT = -9; evw('strike:front:' + q.key + ':' + via); W.wsNoKO = 1; try { return st0.call(this, q, via, 'front'); } finally { W.wsNoKO = 0; } } /* no-KO */
        LASTQ = q; if (via !== 'sneak') PRE = [W.ryo.x, W.ryo.y]; if (via !== 'sneak' && typeof opnTD === 'function' && !W.opnTD) { evw('ac:path:opnTD:' + q.key + ':' + via); W.wsNoKO = 1; try { return opnTD(q); } finally { W.wsNoKO = 0; } } /* Erik t1460u: every stealth back strike is the REAL Alley Cat (opnTD: turnaround, plant-and-punch to the gut, sting + two zooms); opnTD re-enters here with via 'sneak' for the hit itself */
        evw('strike:back:' + q.key + ':' + via); W.wsNoKO = 1; try { return st0.call(this, q, via, 'back'); } finally { W.wsNoKO = 0; } } /* no-KO */
      return st0.apply(this, arguments); }; }
    if (typeof noticedPack === 'function') { var np0 = noticedPack; noticedPack = function (primary, list) { var g = np0.apply(this, arguments);
      try { if (primary && primary.ws && inRoom()) { W.wavePend = null; g = pull(primary).filter(alive); if (g.indexOf(primary) < 0) g.unshift(primary); g = g.slice(0, 3); evw('pull:' + g.length + ':' + g.map(function (o) { return o.key; }).join(',')); } } catch (e) { evw('err:pull:' + (e && e.message)); } return g; }; }
    if (typeof fight === 'function') { var fg0 = fight; fight = function (grp, boss, ctx) {
      try { if (inRoom() && ctx && ctx.dg === 'c2') { ctx.ws = 1; ctx.dgm = ctx.dgm || RID; var w2 = ctx.wave && ctx.wave.n === 2;
        if (!w2 && !ctx.wsCaught && W.wsHeardQ && performance.now() - (W.wsHeardT || 0) < 8000) { ctx.wsHeard = 1; evw('fight:heard:' + W.wsHeardQ.key); }
        if (w2 && W.wsOP && !ctx.wsOP) { overpower(ctx, grp); evw('wave2:op'); }
        W.wsHeardQ = null; evw('fight:' + (grp || []).length + ':' + (ctx.wsCaught ? 'caught' : ctx.wsHeard ? 'heard' : ctx.amb ? 'amb_' + ctx.amb.side : w2 ? 'wave2' : 'plain') + (ctx.wsOP ? ':op' : '') + (ctx.wave ? ':wave' + ctx.wave.n : '')); } } catch (e) { evw('err:fight:' + (e && e.message)); }
      return fg0.apply(this, arguments); }; }
    if (typeof c2Back === 'function') { var bk0 = c2Back; c2Back = function (win, st) { var r = bk0.apply(this, arguments);
      try { var c = st && st.ctx; if (c && (c.ws || c.dgm === RID)) { var more = !!(win && !st.escaped && c.wave && c.wave.n === 1 && W.waveQ);
          evw('back:' + (win && !st.escaped ? 'win' : st && st.escaped ? 'esc' : 'loss') + (more ? ':more' : '') + ':' + nDown());
          if (!more) W.wsOP = 0; GRACE = CFG.grace; later(60, afterFight); } } catch (e) { evw('err:back:' + (e && e.message)); } return r; }; }
    try { var EN = root.ENGINE; if (EN && typeof EN.dueJoin === 'function') { var dj0 = EN.dueJoin; EN.dueJoin = function (b) { var r = dj0.apply(this, arguments);
      try { var sto = root.FFF_UI && FFF_UI.ST && FFF_UI.ST.story, c = sto && sto.ctx; if (inRoom() && c && c.wsHeard && !c.wsCalled && b && !b.over && (b.s[0].turns | 0) >= 1 && b.grp.some(function (g) { return g && g.hp > 0; })) callOut(b, c); } catch (e) { evw('err:dj:' + (e && e.message)); }
      return r; }; } } catch (eE) {}
    /* the attacking side's debrief line for an unseen takeover (Nails: next debrief, Erik t1421u) */
    try { var NB = root.FFF_TKQ && FFF_TKQ.NB; if (!DEF && NB && NB.d1 && !NB._ws) { NB._ws = 1; var d1 = NB.d1; Object.defineProperty(NB, 'd1', { configurable: true, enumerable: true, get: function () { var u = ROUTES.nails.attacker.debrief.unseen; if (!u || !(ROUTES.nails.live && (function () { var e = E().ws; return e && e.st === 'done' && !e.seen; })())) return d1; var L = d1.slice(); L.splice(2, 0, u); return L; }, set: function (v) { d1 = v; } }); } } catch (eN) {}
    try { if (root.FFF_GLINT && FFF_GLINT.reg) FFF_GLINT.reg(DEF ? 'wst_' + KEY : 'wst', glints); } catch (eG) {}
    btHook(); try { later(0, btHook); } catch (eB) {}
    evw('ready');
  }
  if (DEF && DEF.bind) DEF.bind({ ST: ST, AL: AL, sv: sv, posted: posted, live: live, MEN: MEN, alive: alive, spotted: spotted, markSeen: markSeen, scoutGo: scoutGo, sight: sight, hidden: hidden, coneSize: coneSize, coneDraw: coneDraw, evw: evw, snd: snd, sfx: sfx, later: later, busy: busy, inRoom: inRoom, route: route, CFG: CFG, light: light, losOk: losOk, inR: inR, dRyo: dRyo, acOk: acOk, sideOf: sideOf, hud: hud, alertN: alertN, talk: talk, npc: npc, mkBike: mkBike, lockIn: lockIn, afterFight: afterFight, zoneOf: zoneOf, enter: enter, questOn: questOn, seq: function () { return SEQ; }, grace: function () { return GRACE; }, paintRoom: paintRoom, scr: scr }); /* MS_HOOK: the street module's handle on this instance */
  WS.install = install;
  setTimeout(install, 0);
  } catch (eAll) { try { root.__WS_ERR = (eAll && eAll.stack) || String(eAll); ev('world:ws:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
