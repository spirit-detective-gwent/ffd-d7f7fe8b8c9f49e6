/* FFF_GW (gwtower): the Gray Wardens' Central Tower base and the Chapter 2 finale. Plan: /workspace/goda-plan/TOWER_CH2_FINALE_DRAFT.md (Option A, "the crack house").
 * After the Fifth Line the tower door opens into a 13-room base (2 safe rooms), Ban waits at the express-lift gate (room 13), Kagero on the roof.
 * Ban only watches from a high window as you go in. Built in phases (NOTES: /workspace/gw-tower/NOTES.md). Wraps only; every hook falls through
 * outside the Tower. No always-on loops: room work rides c2Pop / c2Go / c2ActC; the only tick rides c2Frame and returns at once outside the Tower. */
(function () {
  try {
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || typeof c2Frame !== 'function' || typeof C2W === 'undefined' || !C2W || typeof C2R === 'undefined') { try { ev('world:gw:skip'); } catch (e0) {} return; }
  var PI = Math.PI, U_ = -PI / 2, D_ = PI / 2;
  var GW = root.FFF_GW = { v: 1 };
  var ART = root.GW_ART || {};
  function evg(k) { try { ev('world:gw:' + k); } catch (e) {} }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evg('err:later:' + (e && e.message)); } }, ms); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy || W.gwBusy || document.getElementById('nqsting')); }
  function talk(L, done) { W.dlg = true; scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  function whenFree(fn, n) { n = n || 0; if (!busy()) { try { fn(); } catch (e) { evg('err:free:' + (e && e.message)); } return; } later(n < 160 ? 250 : 1000, function () { whenFree(fn, n + 1); }); }
  function D(t) { return ['', '<p class="dim">' + t + '</p>']; }
  function lockIn(v) { if (v) { W.cut = true; W.path = []; if (W.ryo) W.ryo.v = 0; try { stickEnd(); } catch (e) {} } else W.cut = false; }
  function path() { var p = 'balanced'; try { p = c2Path(); } catch (e) {} return p === 'fierce' || p === 'strategic' ? p : 'balanced'; }
  function pp(o) { return (o[path()] || o.balanced || []).slice(); }
  function G() { var e = E(); if (!e.gw || typeof e.gw !== 'object') e.gw = { seen: {}, keys: {}, look: {} }; var g = e.gw; g.seen = g.seen || {}; g.keys = g.keys || {}; g.look = g.look || {}; return g; }
  GW.G = G;
  /* the Tower is live from the Fifth Line until Kagero falls (old saves that already beat Ban at the door still climb; his gate is empty) */
  function live() { try { var e = E(); return on() && !!e.roofTold && !e.bossWon && !e.ch2done; } catch (x) { return false; } }
  GW.live = live;
  function owed() { var e = E(); return !!(e.hbDone && (!e.banL2 || !e.banL3)); } /* CH2BAN's street lesson still due: the door Ban plays it first */
  /*@PAINT@*/
  GW.PAINT = PAINT;

  /* ---------------- 1. the rooms ---------------- */
  /* side W/E: p = door centre y; N/S: p = door centre x. to = 'room' (key) or 'town'. lock(): null = open, else the line to say. */
  var R = GW.ROOMS = {
    lob: { n: 'Central Tower \u00b7 Lobby', fl: 'G', w: 1280, h: 900, T: 250, surf: 'stone', block: [[420, 500, 720, 590], [140, 640, 320, 680], [960, 640, 1140, 680], [184, 290, 216, 360], [1064, 290, 1096, 360]],
      doors: [{ id: 'out', side: 'S', p: 640, to: 'town', lab: '' }, { id: 'sec', side: 'W', p: 470, to: 'sec', lab: 'SECURITY' }, { id: 'mail', side: 'E', p: 470, to: 'mail', lab: 'MAIL' },
        { id: 'stair', side: 'N', p: 380, to: 'ledg', kind: 'stair', key: 'cardA', lock: 'The stair door takes a keycard. The reader blinks red.' },
        { id: 'lift', side: 'N', p: 600, kind: 'lift', dead: 1, deadL: [D('The public lift. A sign taped across the doors: OUT OF ORDER. The call button is dead.'), ['aoi', 'They want you on the stairs. Where they can count you.']] }],
      looks: [{ id: 'board', r: [980, 40, 1130, 160], at: [1055, 290], face: 3, lab: 'Read', L: [D('The tenant board. Thirteen floors. One name on every line.'), ['', '<p class="dim"><b>KK TRADING</b></p>'], ['ryo', 'One company. The whole Tower.'], ['aoi', 'Kitsune. Kager\u014d. Same letters on a brass plate.']] },
        { id: 'crack', r: [730, 30, 800, 240], at: [770, 300], face: 3, lab: 'Look', L: [D('A hairline crack runs up the back wall to the ceiling. Faint light breathes in it, purple-gray. A brass gauge is bolted beside it.'), ['aoi', 'Like the one under the main court.'], ['ryo', 'Smaller.'], ['aoi', 'Down here. Look up.']] }] },
    sec: { n: 'Central Tower \u00b7 Security Office', fl: 'G', w: 1000, h: 900, T: 250, surf: 'wood', block: [[200, 330, 580, 400], [700, 300, 870, 530], [140, 600, 250, 760]],
      doors: [{ id: 'lob', side: 'E', p: 470, to: 'lob', lab: 'LOBBY' }],
      looks: [{ id: 'tapes', r: [700, 300, 870, 530], at: [660, 420], face: 2, lab: 'Read', L: [D('A shelf of tape reels, four on the middle row, labelled by hand: NAILS. MASA. G\u014cDA. JIN.'), D('Each one is a month of their best nights. Wins, mostly.'), ['ryo', 'They filmed them winning.'], ['aoi', 'Every win dug a little deeper. They were measuring it.']] },
        { id: 'screens', r: [150, 40, 520, 180], at: [340, 290], face: 3, lab: 'Look', L: [D('Eight screens. The arcade, the Game Center, the bathhouse, the depot. Chuo-dori. This lobby.'), ['ryo', 'They watched the whole town.'], ['aoi', 'And us, coming in.']] }] },
    mail: { n: 'Central Tower \u00b7 Mail & Sorting', fl: 'G', w: 1000, h: 900, T: 250, surf: 'concrete', block: [[300, 470, 700, 580], [160, 650, 280, 730], [780, 660, 900, 740]],
      doors: [{ id: 'lob', side: 'W', p: 470, to: 'lob', lab: 'LOBBY' }, { id: 'dock', side: 'E', p: 470, to: 'dock', lab: 'DOCK' }],
      looks: [{ id: 'receipts', r: [600, 470, 680, 520], at: [640, 620], face: 3, lab: 'Read', L: [D('Tetsu\u2019s receipt book. Every page stamped in red across the margin: THE HOUSE ALWAYS COLLECTS.'), D('The last line, in pencil: \u201cNails: no word. Box?\u201d'), ['aoi', 'Tetsu never knew Nails kept them.'], ['ryo', 'Nobody tells the bookkeeper anything.']] },
        { id: 'holes', r: [140, 36, 860, 200], at: [500, 290], face: 3, lab: 'Look', L: [D('Pigeonholes in four blocks, one per boss. Receipts in every slot. Dates. Serials. No names.')] }] },
    dock: { n: 'Central Tower \u00b7 Loading Dock', fl: 'G', w: 1280, h: 900, T: 250, surf: 'concrete', block: [[200, 380, 380, 540], [940, 400, 1150, 560], [560, 560, 730, 670], [420, 640, 520, 720]],
      doors: [{ id: 'mail', side: 'W', p: 470, to: 'mail', lab: 'MAIL' }, { id: 'freight', side: 'N', p: 760, to: 'ledg', kind: 'freight', floor: '2', key: 'freight', lock: 'The freight lift is powered down. A key switch on the panel. Someone upstairs holds it.' }],
      looks: [{ id: 'manifest', r: [740, 380, 790, 420], at: [760, 470], face: 3, lab: 'Read', L: [D('A depot manifest on a clipboard: \u201cBlanks, 30 per crate. Freight lift. Roof.\u201d'), ['ryo', 'The depot crates. They came here.'], ['aoi', 'Blanks. Empty medallions, waiting for a crack.']] },
        { id: 'blanks', r: [560, 560, 730, 670], at: [645, 720], face: 3, lab: 'Look', L: [D('An open crate of black discs in straw. Two rings. Ten marks. One cut backwards. No glow at all.'), ['aoi', 'Nothing in them yet.'], ['ryo', 'Yet.']] }] }
  };
  var ORDER = GW.ORDER = ['lob', 'sec', 'mail', 'dock'];
  function rid(k) { return 'c2_gw_' + k; }
  function kOf(rk) { var m = /^gw([a-z]+)$/.exec(String(rk || '')); return m && R[m[1]] ? m[1] : null; }
  GW.kOf = kOf;
  function here() { return kOf(room()); }
  GW.here = here;
  function doorSpot(r, d) { var w = r.w, h = r.h, T = r.T, p = d.p;
    if (d.side === 'W') return { r: [0, p - 70, 90, p + 70], at: [120, p], face: 1, land: [140, p, 2] };
    if (d.side === 'E') return { r: [w - 90, p - 70, w, p + 70], at: [w - 120, p], face: 2, land: [w - 140, p, 1] };
    if (d.side === 'N') return { r: [p - 60, T - 160, p + 60, T], at: [p, T + 40], face: 3, land: [p, T + 60, 0] };
    return { r: [p - 65, h - 50, p + 65, h], at: [p, h - 30], face: 0, land: [p, h - 90, 3] }; }
  function defs() { Object.keys(R).forEach(function (k) { var r = R[k], id = rid(k); if (INT[id]) return; C2R['gw' + k] = id;
      var spots = []; r.doors.forEach(function (d) { var q = doorSpot(r, d); d.q = q; if (d.to === 'town') { spots.push({ id: 'exit', r: q.r, at: q.at, face: 0 }); return; }
        spots.push({ id: 'gw_d_' + k + '_' + d.id, r: q.r, at: q.at, face: q.face, lab: d.dead ? 'Look' : 'Go' }); });
      (r.looks || []).forEach(function (l) { spots.push({ id: 'gw_l_' + k + '_' + l.id, r: l.r, at: l.at, face: l.face, lab: l.lab || 'Look' }); });
      var ent = r.doors[0].q.land;
      INT[id] = { id: id, n: r.n, w: r.w, h: r.h, src: 'world/gw_' + k + '.paint', tiles: 1, cell: 15, dg: 'c2', c2: 'gw' + k, deep: 1, safe: r.safe ? 1 : 0, mus: r.mus || 'c2complex', gw: k,
        open: [[90, r.T, r.w - 90, r.h - 50]], block: r.block.slice(), base: r.block.slice(), 'in': ent, back: ent, spots: spots };
      if (typeof TAGS_IN !== 'undefined') TAGS_IN[id] = {}; });
    var AMB = root.FFF_AMB_X = root.FFF_AMB_X || {};
    Object.keys(R).forEach(function (k) { AMB['gw' + k] = R[k].amb || { top: 'rgba(170,160,210,.16)', bot: 'rgba(20,14,34,.32)', rain: 0, motes: 6, lamps: [] }; });
    evg('rooms:' + Object.keys(R).length); }
  defs();

  /* ---------------- 2. paint: one canvas, the current room only (freed on the way out) ---------------- */
  var CV = null;
  function freeCanvas() { if (CV) { try { CV.remove(); CV.width = CV.height = 1; } catch (e) {} CV = null; evg('free:canvas'); } }
  function paint() { var k = here(); if (!k) { freeCanvas(); return; } var m = document.getElementById('wimap') || document.getElementById('world'); if (!m) return; var r = R[k], key = k + ':' + (GW.PKEY ? GW.PKEY(k) : '');
    if (!CV || CV._gw !== key) { freeCanvas(); CV = document.createElement('canvas'); CV.width = r.w; CV.height = r.h; CV._gw = key; var g = CV.getContext('2d');
      try { g.save(); (PAINT[k] || function () {})(g, r); g.restore(); sideWalls(g, r.w, r.h, r.T, r.doors.map(function (d) { return { side: d.side, p: d.p, lab: d.lab, kind: d.kind, dead: d.dead, floor: d.floor, reader: d.key ? (G().keys[d.key] ? '#40e070' : '#ff4040') : null }; })); } catch (e) { evg('err:paint:' + k + ':' + (e && e.message)); } }
    CV.id = 'gwRoom'; CV.style.cssText = 'position:absolute;left:0;top:0;width:' + r.w + 'px;height:' + r.h + 'px;pointer-events:none;z-index:1';
    document.querySelectorAll('#gwRoom').forEach(function (o) { if (o !== CV) o.remove(); }); if (CV.parentNode !== m) m.insertBefore(CV, m.firstChild); m.style.backgroundImage = 'none'; }
  GW.paint = paint; GW.freeCanvas = freeCanvas;

  /* ---------------- 3. moving: the tower door, room to room, back out ---------------- */
  function go(k, land) { if (W.fading) return; W.path = []; W.dlg = true; evg('go:' + k);
    try { intFade(function () { W.dlg = false; c2Go('gw' + k, land); try { AU.play('door', { gain: 0.5 }); } catch (eA) {} }, function () { arrive(k); }); }
    catch (eE) { W.dlg = false; c2Go('gw' + k, land); arrive(k); } }
  GW.go = go;
  function landFrom(k, from) { var r = R[k], d = r.doors.filter(function (q) { return q.to === from; })[0] || r.doors[0]; return d.q.land.slice(); }
  function toTown() { var d = null; try { d = c2DoorOf('roof'); } catch (e) {} var o = (d && (d.out || [d.at[0], d.at[1] + 30])) || [3000, 3800]; W.dlg = true; evg('out');
    intFade(function () { W.dlg = false; c2Go('town', [o[0], o[1] + 20, 0]); try { AU.play('exit', { gain: 0.5 }); } catch (e) {} }); }
  function useDoor(k, id) { var r = R[k], d = r.doors.filter(function (q) { return q.id === id; })[0]; if (!d || busy()) return true;
    if (d.dead) { lockIn(1); talk(d.deadL || [D('Dead.')], function () { lockIn(0); }); return true; }
    if (d.key && !G().keys[d.key]) { try { AU.play('tick'); } catch (e) {} lockIn(1); talk([D(d.lock || 'Locked.')], function () { lockIn(0); }); evg('locked:' + k + ':' + id); return true; }
    if (d.to === 'town') { toTown(); return true; }
    if (!R[d.to]) { lockIn(1); talk([D('The way up is sealed for now.')], function () { lockIn(0); }); return true; }
    go(d.to, landFrom(d.to, k)); return true; }
  function look(k, id) { var l = (R[k].looks || []).filter(function (q) { return q.id === id; })[0]; if (!l || busy()) return true; G().look[k + ':' + id] = 1; sv(); evg('look:' + k + ':' + id);
    lockIn(1); talk(typeof l.L === 'function' ? l.L() : l.L, function () { lockIn(0); if (l.after) l.after(); }); return true; }
  var ARRIVE = GW.ARRIVE = {};
  function arrive(k) { var g = G(); var first = !g.seen[k]; g.seen[k] = 1; sv(); evg('arrive:' + k + (first ? ':1' : ''));
    try { if (typeof qBanner === 'function' && first) qBanner(R[k].fl === 'G' ? 'GROUND FLOOR' : 'FLOOR ' + R[k].fl, R[k].n.split(' \u00b7 ')[1], ''); } catch (e) {}
    if (ARRIVE[k]) whenFree(function () { ARRIVE[k](first); }); }
  ARRIVE.lob = function (first) { if (!first) return; lockIn(1); talk([D('Gray marble. Rain running down the glass behind them. The lobby lights are on, and nobody is at the desk.'), ['aoi', 'Locked from the inside, and every light on.'], ['ryo', 'They know we\u2019re here.'], ['aoi', 'Genji said so. They\u2019ve known since the first crew fell.']].concat(pp({ fierce: [['ryo', 'Good. Saves knocking.']], strategic: [['ryo', 'Security, west. Mail, east. The stair needs a card.']], balanced: [['ryo', 'Stay close. Floor by floor.']] })), function () { lockIn(0); }); };

  /* ---------------- 4. the town: the tower door opens; Ban watches from a high window ---------------- */
  /* the window: the Tower's face is off the south edge of the town map, so the shot is an inset card (code-painted once, removed after the scene) */
  function winOff() { var el = document.getElementById('gwInset'); if (el) { el.style.opacity = '0'; later(400, function () { try { el.remove(); } catch (e) {} }); } }
  function winShow() { if (document.getElementById('gwInset')) return; var c = document.createElement('canvas'); c.width = 240; c.height = 180; var g = c.getContext('2d');
    g.fillStyle = '#2a2c36'; g.fillRect(0, 0, 240, 180); g.fillStyle = '#23252e'; for (var y = 0; y < 180; y += 18) for (var x = (y / 18) % 2 ? -20 : 0; x < 240; x += 40) g.fillRect(x + 1, y + 1, 38, 16);
    [[20, 20], [170, 20], [20, 110], [170, 110]].forEach(function (p) { g.fillStyle = '#14161c'; g.fillRect(p[0], p[1], 50, 56); });
    g.fillStyle = '#1a1220'; g.fillRect(86, 28, 68, 124); var lg = g.createLinearGradient(0, 34, 0, 146); lg.addColorStop(0, '#ffe6a8'); lg.addColorStop(1, '#e0a850'); g.fillStyle = lg; g.fillRect(92, 34, 56, 112);
    g.fillStyle = '#1a1626'; g.beginPath(); g.ellipse(120, 64, 9, 10, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(104, 146); g.lineTo(108, 84); g.quadraticCurveTo(120, 74, 132, 84); g.lineTo(137, 146); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,130,170,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(120, 86); g.lineTo(120, 146); g.stroke(); g.fillStyle = '#1a1220'; g.fillRect(118, 34, 4, 112); g.fillRect(92, 88, 56, 3);
    var rg = g.createRadialGradient(120, 90, 10, 120, 90, 150); rg.addColorStop(0, 'rgba(255,210,140,.25)'); rg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = rg; g.fillRect(0, 0, 240, 180);
    g.strokeStyle = 'rgba(200,215,240,.35)'; g.lineWidth = 1; for (var i = 0; i < 26; i++) { var rx = (i * 37) % 240, ry = (i * 53) % 180; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 4, ry + 14); g.stroke(); }
    c.id = 'gwInset'; c.style.cssText = 'position:fixed;left:50%;top:16%;width:240px;height:180px;margin-left:-120px;border:3px solid #1a1220;border-radius:6px;box-shadow:0 6px 30px rgba(0,0,0,.6);z-index:4400;opacity:0;transition:opacity .4s;pointer-events:none';
    document.body.appendChild(c); requestAnimationFrame(function () { c.style.opacity = '1'; }); evg('win:show'); }
  GW.winShow = winShow;
  function enterTower() { var g = G(), e = E(); if (busy()) return;
    if (!g.in) { g.in = 1; sv(); lockIn(1); try { if (W.c2n && W.c2n.ban && W.c2n.ban.el) { W.c2n.ban.el.remove(); W.c2n.ban = null; } } catch (eB) {}
      var L = e.banRe ? [D('Central Tower. The door Ban kept is unlocked now.'), ['aoi', 'Up. All the way.']]
        : [D('Central Tower. Night. The door is unlocked. Nobody on it.'), ['aoi', 'Ryo. Up there.'], D('High on the Tower\u2019s face, one lit window. A tall man in a long gray coat stands in it, looking down at them. He doesn\u2019t move.'), ['ryo', 'Ban.'], ['aoi', 'He\u2019s not keeping the door tonight.'], ['ryo', '{quiet}No. He\u2019s keeping the top of it.{/quiet}'], D('The figure turns away from the glass. The window goes dark.')];
      if (!e.banRe) winShow(); talk(L, function () { winOff(); lockIn(0); go('lob', R.lob.doors[0].q.land); }); return; }
    go('lob', R.lob.doors[0].q.land); }
  GW.enterTower = enterTower;
  /* the door Ban only pops while CH2BAN still owes the street lesson there */
  if (typeof c2sPopBan === 'function') { var pb0 = c2sPopBan; c2sPopBan = function () { try { if (live() && !owed()) return; } catch (e) {} return pb0.apply(this, arguments); }; }

  /* ---------------- 5. hooks ---------------- */
  function install() { if (GW.installed) return; GW.installed = 1;
    if (typeof c2ActC === 'function') { var ac0 = c2ActC; c2ActC = function (k, a) { try {
          if (on() && k === 'town' && a === 'lk_tower' && live() && !owed()) { enterTower(); return true; }
          var rk = kOf(k); if (rk && on()) { if (a === 'exit') { if (!busy()) toTown(); return true; }
            var m = /^gw_d_([a-z]+)_([a-z0-9]+)$/.exec(a); if (m) return useDoor(m[1], m[2]);
            m = /^gw_l_([a-z]+)_([a-z0-9]+)$/.exec(a); if (m) return look(m[1], m[2]);
            if (GW.ACT && GW.ACT[a]) return GW.ACT[a](rk) !== false; } } catch (e) { evg('err:act:' + (e && e.message)); } return ac0.apply(this, arguments); }; }
    if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { if (on()) { paint(); if (here() && GW.pop) GW.pop(here()); winOff(); } } catch (e) { evg('err:pop:' + (e && e.message)); } return r; }; }
    if (typeof c2Go === 'function') { var go0 = c2Go; c2Go = function () { var r = go0.apply(this, arguments); try { if (on()) later(0, paint); } catch (e) {} return r; }; }
    if (typeof c2DoorOf === 'function') { var dr0 = c2DoorOf; c2DoorOf = function (k) { if (kOf(k)) return dr0('roof'); return dr0.apply(this, arguments); }; }
    if (typeof c2Surf === 'function') { var sf0 = c2Surf; c2Surf = function () { var k = here(); if (k) return R[k].surf || 'stone'; return sf0.apply(this, arguments); }; }
    try { (INT.c2_town.spots || []).forEach(function (s) { if (s.id === 'lk_tower') { var l0 = s.lab; s.lab = function () { try { if (live() && !owed()) return 'Enter'; } catch (e) {} return typeof l0 === 'function' ? l0() : (l0 || 'Look'); }; } }); } catch (eL) {}
    if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var r = sg0.apply(this, arguments); try { if (here()) r += ':gw' + JSON.stringify(G().keys).length; } catch (e) {} return r; }; }
    evg('ready'); }
  GW.install = install;
  setTimeout(install, 80);
  } catch (eAll) { try { root.__GW_ERR = (eAll && eAll.stack) || String(eAll); ev('world:gw:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
