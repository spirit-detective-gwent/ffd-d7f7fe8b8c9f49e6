  /* MASA-REBUILD (Erik t4445u-t4448u): the depot rebuilt at about half its old size, Library-sized rooms (tools/masadepot2/spec.py is the plan source).
   * 8 rooms (was 13). Every door is a visible door painted in the room art with a FFF_BDOOR leaf over it; every door has a partner door in the room it
   * leads to, so you always come back out through the door you went in. Door spots are tight threshold rects (the Ch1 Library rule: the generic
   * intDoorsFrame walk-in fires only with Ryo inside the rect, the A/E button reaches 78 px), with no label text (no Enter pill, no marker). */
  var SZ = { dyard: [1344, 1008, 250, 64], dclock: [1088, 816, 230, 64], dbay: [1344, 1008, 250, 64], dcold: [960, 720, 210, 64],
    dbike: [1216, 912, 240, 64], dloft: [1216, 912, 240, 64], dant: [960, 720, 230, 64], dshut: [1600, 1125, 340, 112] }; /* w, h, wall foot, side wall */
  var RW = 1600, RH = 1125; /* the boss room keeps the old canvas, so the fight, the bond, the fates and the pry stay where the story puts them */
  function rw(k) { return (SZ[k] || [RW])[0]; } function rh(k) { return (SZ[k] || [RW, RH])[1]; }
  function southY(k) { return k === 'dshut' ? 1062 : rh(k) - 56; }
  var DEPOT_AT = [4300, 3840];
  var DEPOT_DOOR = { r: [4180, 3770, 4420, 3800], at: DEPOT_AT, to: 'dyard', out: [4300, 3712] }; /* GGD-327: out on the open street north of the yard gate (everything south of y 3755 is rail track, off the walk grid) */
  var KEYS = ['dyard', 'dclock', 'dbay', 'dcold', 'dbike', 'dloft', 'dant', 'dshut'];
  var PAINT = {
    dyard: 'depYard', dclock: 'depClock', dbay: 'depBay', dcold: 'depCold', dbike: 'depBikes', dloft: 'depLoft', dant: 'depAntero', dshut: 'depShutter'
  };
  var NAMES = {
    dyard: 'Yard gate \u00b7 \u9580', dclock: 'Time clock \u00b7 \u6253\u523b', dbay: 'Loading bay \u00b7 \u8377\u5f79', dcold: 'Cold store \u00b7 \u51b7\u51cd',
    dbike: 'Bike bay \u00b7 \u99d0\u8f2a', dloft: 'Dispatch loft \u00b7 \u914d\u8eca', dant: 'Lift anteroom \u00b7 \u6607\u964d\u6a5f\u524d',
    dshut: 'Lift shutter \u00b7 \u30b7\u30e3\u30c3\u30bf\u30fc'
  };
  /* the doors: [id, side N/S/E/W, position along that wall (x for N/S, y for E/W), to room, partner door id there, kind] */
  var DOORS = {
    dyard: [['exit', 'S', 672, 'town', null, 'gate'], ['s2_d_clock', 'N', 360, 'dclock', 'exit', 'door'], ['s2_d_bay', 'N', 900, 'dbay', 'exit', 'wicket'], ['s2_d_yside', 'E', 560, 'dshut', 's2_d_shside', 'fire']],
    dclock: [['exit', 'S', 544, 'dyard', 's2_d_clock', 'door'], ['s2_d_cbay', 'E', 520, 'dbay', 's2_d_bclock', 'door']],
    dbay: [['exit', 'S', 672, 'dyard', 's2_d_bay', 'wicket'], ['s2_d_bclock', 'W', 520, 'dclock', 's2_d_cbay', 'door'], ['s2_d_cold', 'N', 300, 'dcold', 'exit', 'cold'], ['s2_d_bike', 'E', 600, 'dbike', 's2_d_bbay', 'door']],
    dcold: [['exit', 'S', 480, 'dbay', 's2_d_cold', 'cold']],
    dbike: [['s2_d_bbay', 'W', 560, 'dbay', 's2_d_bike', 'door'], ['s2_d_loft', 'N', 700, 'dloft', 'exit', 'door']],
    dloft: [['exit', 'S', 608, 'dbike', 's2_d_loft', 'door'], ['s2_d_ant', 'E', 540, 'dant', 'exit', 'steel2']],
    dant: [['exit', 'W', 480, 'dloft', 's2_d_ant', 'steel2'], ['s2_d_shut', 'N', 420, 'dshut', 'exit', 'steel2']],
    dshut: [['exit', 'S', 800, 'dant', 's2_d_shut', 'steel2'], ['s2_d_shside', 'E', 620, 'dyard', 's2_d_yside', 'fire']]
  };
  var DW = { door: 100, wicket: 92, cold: 112, steel2: 150, fire: 100, gate: 150 }; /* painted door widths */
  var FACE = { N: 3, S: 0, E: 1, W: 2 };
  /* the threshold rect: Ryo has to be right at the door (walk-in = inside the rect, like the Library's doors) */
  function doorRect(k, d) { var w = rw(k), h = rh(k), wall = SZ[k][2], side = SZ[k][3], half = (DW[d[5]] || 100) / 2, p = d[2];
    if (d[1] === 'N') return { r: [p - half, wall - 150, p + half, wall + 30], at: [p, wall + 44] };
    if (d[1] === 'S') { var sy = southY(k); return { r: [p - half, sy - 8, p + half, h], at: [p, sy - 24] }; }
    if (d[1] === 'E') return { r: [w - side - 26, p - 62, w, p + 14], at: [w - side - 44, p] };
    return { r: [0, p - 62, side + 26, p + 14], at: [side + 44, p] }; }
  function doorSpot(k, d) { var g = doorRect(k, d); return { id: d[0], r: g.r, at: g.at, face: FACE[d[1]], door: 1, kind: d[5], side: d[1], pos: d[2] }; }
  function openOf(k) { var w = rw(k), h = rh(k), wall = SZ[k][2], side = SZ[k][3], sy = southY(k), o = [[side, wall + 5, w - side, sy]];
    (DOORS[k] || []).forEach(function (d) { var half = (DW[d[5]] || 100) / 2 - 8, p = d[2];
      if (d[1] === 'S') o.push([p - half, sy, p + half, h]); /* the walk-through gap in the south wall */
      if (d[1] === 'E') o.push([w - side, p - 40, w - 6, p + 10]); if (d[1] === 'W') o.push([6, p - 40, side, p + 10]); }); /* the side-door sills */
    return o; }
  function roomDef(k, extra) {
    var id = 'c2_nq_' + k; C2R[k] = id;
    var spots = (DOORS[k] || []).map(function (d) { return doorSpot(k, d); });
    if (extra && extra.spots) spots = spots.concat(extra.spots);
    var land = (DOORS[k] || [])[0], lg = doorSpot(k, land);
    INT[id] = Object.assign({ id: id, n: NAMES[k], w: rw(k), h: rh(k), src: 'world/nq_' + k + '.paint', tiles: 1, cell: 15, dg: 'c2', c2: k, deep: 1, safe: 1, mus: 'c2night', nq: 1, s2: 1, s2dep: 1,
      open: openOf(k), 'in': [lg.at[0], lg.at[1], lg.face], back: [lg.at[0], lg.at[1], lg.face],
      block: [], spots: spots }, extra || {});
    INT[id].spots = spots;
    INT[id].base = INT[id].block;
    TAGS_IN[id] = {};
    return INT[id];
  }

  roomDef('dyard', { spots: [
    { id: 's2_talk_masa', r: [615, 600, 735, 760], at: [675, 806], face: 3, lab: 'Talk' }
  ] });
  roomDef('dclock', { spots: [
    { id: 's2_depot_shop', r: [380, 380, 580, 470], at: [480, 512], face: 3, lab: 'Window' }
  ] });
  roomDef('dbay'); roomDef('dcold'); roomDef('dbike'); roomDef('dloft'); roomDef('dant');
  roomDef('dshut', { spots: [
    { id: 's2_talk_masa', r: [650, 650, 950, 950], at: [800, 1000], face: 0, lab: 'Talk' }
  ] });
  var DOOR_IDS = {}; KEYS.forEach(function (k) { (DOORS[k] || []).forEach(function (d) { if (d[0] !== 'exit') DOOR_IDS[d[0]] = 1; }); });
  if (typeof TRANS !== 'undefined') Object.keys(DOOR_IDS).forEach(function (id) { TRANS[id] = 1; });
  if (typeof c2DoorOf === 'function') {
    var door0 = c2DoorOf;
    c2DoorOf = function (k) { if (k === 'dyard') return DEPOT_DOOR; return door0.apply(this, arguments); };
  }
  if (typeof c2Surf === 'function') {
    var surf0 = c2Surf;
    c2Surf = function (x, y) { var k = c2Room(); if (KEYS.indexOf(k) >= 0) return 'concrete'; return surf0.apply(this, arguments); };
  }
  function doorOf(k, id) { return (DOORS[k] || []).filter(function (d) { return d[0] === id; })[0] || null; }
  var BACK = {}; KEYS.forEach(function (k) { var e = doorOf(k, 'exit'); if (e && e[3] !== 'town') BACK[k] = e[3]; });
  P5.KEYS = KEYS; P5.DEPOT_DOOR = DEPOT_DOOR; P5.DEPOT_AT = DEPOT_AT; P5.BACK = BACK; P5.DOORS = DOORS; P5.SZ = SZ; P5.doorOf = doorOf; P5.doorRect = doorRect; P5.DW = DW;
  P5.size = function (k) { return [rw(k), rh(k)]; };

  function dSpot(k, id) { var D = INT[C2R[k]]; return D ? (D.spots || []).filter(function (s) { return s.id === id; })[0] : null; }
  function destOf(k, a) { var d = doorOf(k, a); return d ? d[3] : null; }
  function linkIn(dest, from) { var f = (DOORS[dest] || []).filter(function (d) { return d[3] === from; })[0]; return f ? f[0] : 'exit'; }
  function inRm(r, x, y, m) { return x > r[0] - m && x < r[2] + m && y > r[1] - m && y < r[3] + m; }
  function freeAt(D, x, y) {
    if (x < 40 || y < 40 || x > (D.w || RW) - 40 || y > (D.h || RH) - 40) return false;
    try { if (typeof okAt === 'function' && (!okAt(x, y) || !okAt(x - 14, y) || !okAt(x + 14, y))) return false; } catch (e) {}
    var i, B = D.block || [], S = D.spots || [];
    for (i = 0; i < B.length; i++) if (inRm(B[i], x, y, 8)) return false;
    for (i = 0; i < S.length; i++) if (S[i].r && inRm(S[i].r, x, y, (S[i].door || /^(exit|s2_d_)/.test(S[i].id)) ? 44 : 6)) return false;
    return true;
  }
  var AWAY = { 3: [0, 1, 0], 0: [0, -1, 3], 1: [-1, 0, 2], 2: [1, 0, 1] }; /* door face -> step direction + the facing away from the door */
  function landAt(k, id) {
    var D = INT[C2R[k]], s = dSpot(k, id); if (!D || !s || !s.r) return null;
    var r = s.r, A = AWAY[s.face == null ? 3 : s.face] || AWAY[3], vx = A[0], vy = A[1];
    var cx = vy ? Math.max(r[0] + 20, Math.min(r[2] - 20, s.at[0])) : (r[1] + r[3]) / 2, cy = vy ? (r[1] + r[3]) / 2 : 0;
    var edge = vy ? (vy > 0 ? r[3] : r[1]) : (vx > 0 ? r[2] : r[0]);
    if (!vy) cx = 0, cy = s.at[1];
    var CR = [0, -30, 30, -60, 60, -100, 100, -150, 150];
    for (var d = 40; d <= 330; d += 10) for (var c = 0; c < CR.length; c++) {
      var x = vy ? cx + CR[c] : edge + vx * d, y = vy ? edge + vy * d : cy + CR[c];
      if (!freeAt(D, x, y)) continue;
      var opts = vy ? [[x - 54, y], [x + 54, y], [x, y + vy * 56]] : [[x, y - 50], [x, y + 50], [x + vx * 56, y]];
      for (var o = 0; o < opts.length; o++) if (freeAt(D, opts[o][0], opts[o][1])) return { r: [Math.round(x), Math.round(y), A[2]], a: opts[o], door: id };
    }
    for (var rad = 60; rad <= 300; rad += 20) for (var ang = 0; ang < 16; ang++) {
      var t = ang * Math.PI / 8, x2 = s.at[0] + Math.cos(t) * rad, y2 = s.at[1] + Math.sin(t) * rad; if (!freeAt(D, x2, y2)) continue;
      var o2 = [[x2 - 54, y2], [x2 + 54, y2], [x2, y2 + 56], [x2, y2 - 56]];
      for (var q = 0; q < o2.length; q++) if (freeAt(D, o2[q][0], o2[q][1])) return { r: [Math.round(x2), Math.round(y2), A[2]], a: o2[q], door: id };
    }
    return null;
  }
  function settleParty(k, id) {
    try {
      if (room() !== k) return false; var L = landAt(k, id), r = W.ryo, a = W.aoi; if (!L || !r || !a) { ev('world:s2p5:land:miss:' + k + ':' + id); return false; }
      r.x = L.r[0]; r.y = L.r[1]; r.dir = L.r[2]; a.x = L.a[0]; a.y = L.a[1]; a.dir = L.r[2];
      try { if (typeof resetTrail === 'function') resetTrail(r.x, r.y, r.dir); W.trail = W.trail.map(function () { return [a.x, a.y]; }).concat([[r.x, r.y]]); } catch (eT) {} /* Aoi holds her side-by-side spot (the stock trail parks her behind Ryo, back in the door) */
      place(r, 0); place(a, 0); W.path = []; W.arrive = null; r.v = 0; r.actMove = 0; a.actMove = 0;
      try { if (typeof camera === 'function') camera(true); } catch (eC) {}
      P5.lastLand = { k: k, door: id, ryo: L.r, aoi: L.a }; ev('world:s2p5:land:' + k + ':' + id);
      return true;
    } catch (e) { ev('world:s2p5:err:land:' + (e && e.message)); return false; }
  }
  P5.landAt = landAt; P5.settleParty = settleParty; P5.linkIn = linkIn; P5.destOf = destOf;
  /* every door: the Library's libThrough (interior fade, the room swaps under black, the door sound), landing beside the partner door */
  function moveTo(k, via) {
    var d = doorOf(k, via); if (!d || d[3] === 'town') return false; var to = d[3], land = d[4] || linkIn(to, k);
    function go() {
      try { if (typeof c2Go === 'function') { var L0 = dSpot(to, land); c2Go(to, L0 ? [L0.at[0], L0.at[1], L0.face] : null); } } catch (eG) { ev('world:s2p5:err:go:' + (eG && eG.message)); return false; }
      settleParty(to, land);
      later(60, function () { if (room() === to) settleParty(to, land); });
      return true;
    }
    if (W.fading) return false;
    if (typeof intFade !== 'function' || P5.noFade) return go();
    W.dlg = true; W.path = []; ev('world:s2p5:door:' + k + '>' + to);
    intFade(function () { W.dlg = false; go(); try { AU.play('door', { gain: 0.45 }); } catch (eA) {} }, function () { ev('world:s2p5:door:in:' + to); });
    return true;
  }
  function goDoor(a) { return moveTo(room(), a); }
  function goBack() { return moveTo(room(), 'exit'); }
  P5.goDoor = goDoor;
