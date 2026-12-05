/* FFF_WST (waga-stealth): the Wagashi Row street takeover as a stealth map (Erik t1419u-t1424u; standing Ch2+ rules in HANDOFF.md).
 * Walking into the Chuo Shotengai gate during cq2_s2_waga opens a zoomed street (its own c2 room, like walking into a building): eight of Masa's
 * Riders in three crews, sight cones + lamp light, hiding spots, a crate knock, the lookout's lamp switch and Flip's one whistle.
 * Unseen: Alley Cat / ambush from behind on a normal crew. Seen ("!"): an overpowered crew; caught at the shopfront pair = zone 2 comes as wave 2;
 * any alarm while the scout is up = he rides to the quay. "?" (a cone edge / lamp rim) is a ~0.5 s recoverable warning (WS.CFG.qCaught makes it caught).
 * Running inside a man's hearing = heard at once (he turns, no back strike); walking = the Ch1-style delay. A heard close encounter is only caught
 * if he survives round 1 (he calls out). Pull size = Difficulty (1/2/3, never over 3). A clean run (the scout never rode) is stored for the quay.
 * Wraps only, installed after load (outermost). No new loops: everything rides c2Frame while this room is open. Sprites: the existing full-body sheets. */
(function () {
  try {
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || !root.FFF_S2 || typeof C2R === 'undefined' || typeof c2Go !== 'function') { try { ev('world:ws:skip'); } catch (e0) {} return; }
  var S2 = root.FFF_S2;
  var WS = root.FFF_WST = { v: 1 };
  var KEY = 'wagast', RID = 'c2_waga_st', RW = 600, RH = 1820, PXK = 1.5;
  var CFG = WS.CFG = { qT: 0.5, qCaught: false, qCd: 1.1, coreR: 0.6, coreA: 0.7, hearR: 140, closeR: 100, walkR: 110, walkT: 0.9, walkTurn: 0.6,
    acR: 165, litK: 1.3, rimK: 1.15, darkK: 0.65, opK: 1.4, opDmg: 1, whistleT: 4.2, lureT: 5.0, seenT: 0.7, lockT: 1.8 };
  var GATE = { r: [2500, 3150, 2620, 3262], at: [2560, 3236], out: [2560, 3300] }, FLIP_T = [2468, 3238];
  var ENTRY = [300, 1772];
  /* the lamp pools: [x, y, r]; 'r3' is the lookout's lamp (the switch kills it) */
  var LAMPS = WS.LAMPS = [{ x: 300, y: 1700, r: 100 }, { x: 200, y: 1500, r: 85 }, { x: 330, y: 1240, r: 95 }, { id: 'r3', x: 345, y: 900, r: 115, c: '255,214,140' }, { x: 470, y: 330, r: 100 }, { x: 150, y: 560, r: 80, c: '255,190,120' }];
  /* the eight Riders (Erik's approved v2 concept): zone 1 = the shopfront pair, zone 2 = the yard crew, zone 3 = the canal end + the scout */
  var POSTS = WS.POSTS = [
    { k: 'ws_r1', z: 1, x: 215, y: 1500, fa: Math.PI, rng: 170, ang: 28, pose: 'shove', n: 'shakedown' },
    { k: 'ws_r2', z: 1, x: 330, y: 1330, fa: Math.PI / 2, rng: 270, ang: 36, pose: 'smoke', n: 'street watcher' },
    { k: 'ws_r3', z: 2, x: 330, y: 862, fa: 2.36, rng: 260, ang: 34, pose: 'look', n: 'lamp lookout' },
    { k: 'ws_r4', z: 2, x: 470, y: 760, fa: 0, rng: 110, ang: 28, pose: 'kneel', n: 'mechanic' },
    { k: 'ws_r5', z: 2, x: 280, y: 1000, fa: 0, rng: 230, ang: 36, pose: 'pace', n: 'pacer', pace: [280, 430] },
    { k: 'ws_r6', z: 3, x: 230, y: 262, fa: -Math.PI / 2, rng: 160, ang: 26, pose: 'chat', n: 'talker' },
    { k: 'ws_r7', z: 3, x: 300, y: 258, fa: -Math.PI / 2, rng: 160, ang: 26, pose: 'chat2', n: 'talker' },
    { k: 'ws_r8', z: 3, x: 440, y: 268, fa: Math.PI / 2, rng: 330, ang: 30, pose: 'bike', n: 'scout', scout: 1 }
  ];
  /* hiding spots: the prop, where Ryo ducks, the cover rect (W.hid) */
  var HIDES = WS.HIDES = [
    { id: 'cart', lab: 'Hide', at: [405, 1652], r: [380, 1636, 432, 1672] },
    { id: 'vend', lab: 'Hide', at: [448, 1392], r: [434, 1366, 462, 1420] },
    { id: 'noren', lab: 'Hide', at: [124, 1242], r: [102, 1212, 142, 1272] },
    { id: 'crates', lab: 'Hide', at: [150, 1015], r: [140, 992, 162, 1040] },
    { id: 'vent', lab: 'Hide', at: [196, 806], r: [178, 788, 214, 824], timed: 1 },
    { id: 'van', lab: 'Hide', at: [180, 400], r: [166, 364, 194, 440] }
  ];
  var KNOCK = { id: 'knock', at: [448, 1604], r: [462, 1520, 494, 1576], lure: [404, 1500] }, SWITCH = { id: 'lamp', at: [150, 1044], r: [120, 1026, 140, 1050] };
  /* ---------------- state ---------------- */
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function ST() { var e = E(); if (!e.ws || typeof e.ws !== 'object') e.ws = {}; return e.ws; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function inRoom() { return room() === KEY; }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.opnOn); }
  function down(k) { return !!S().f[k]; }
  function gone(p) { return down(p.k) || (p.scout && ST().rode); }
  function allDone() { return POSTS.every(gone); }
  function nDown() { return POSTS.filter(gone).length; }
  function questOn() { try { return S2.qOn() && (S2.stg() === 'wst'); } catch (e) { return false; } }
  function haN() { try { return Math.max(1, Math.min(3, root.FFF_HA && root.FFF_HA.n ? root.FFF_HA.n() : 1)); } catch (e) { return 1; } }
  function lines(L) { try { return typeof pathLines === 'function' ? pathLines(L) : (L.balanced || L); } catch (e) { return L.balanced || L; } }
  function talk(L, done) { W.dlg = true; scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  function lockIn(on1) { if (on1) { W.cut = true; W.path = []; if (W.ryo) W.ryo.v = 0; try { stickEnd(); } catch (e) {} } else W.cut = false; }
  function evw(k) { try { ev('world:ws:' + k); } catch (e) {} }
  function snd(k, gn) { try { AU.play(k, { gain: gn || 0.5 }); } catch (e) {} }
  WS.state = function () { return JSON.parse(JSON.stringify(ST())); };
  WS.clean = function () { var s = ST(); return !!(s.st === 'done' && !s.rode); };
  WS.unseen = function () { var s = ST(); return !!(s.st === 'done' && !s.seen); };
  WS.did = function () { return ST().st === 'done'; };
  /* THE QUAY HOOK (Erik t1421u): later quay street takeovers start one man short when the scout never warned them. Not built yet: a quay map
     reads FFF_WST.quayFewer() (0 or 1) and posts that many fewer Riders. */
  WS.quayFewer = function () { return WS.clean() ? 1 : 0; };
  /*@ART@*/
  /* ---------------- the room ---------------- */
  var BLOCK = [
    [0, 0, 600, 205],                                   /* canal + railing */
    [0, 335, 140, 770], [0, 840, 140, 1205], [0, 1275, 140, 1820], [0, 770, 100, 840], [0, 1205, 100, 1275], /* west row (+ the two pockets) */
    [460, 335, 600, 640], [460, 900, 600, 1820], [586, 640, 600, 900],      /* east row, the yard fence */
    [196, 356, 268, 446], [375, 1588, 433, 1632], [306, 846, 354, 870],    /* van, cart, the lookout's crate */
    [400, 274, 486, 302], [505, 748, 560, 782], [536, 634, 578, 690], [500, 840, 588, 872], [556, 718, 580, 754], /* the scout's bike, R4's bike, yard crates, pallets, drum */
    [158, 974, 216, 1014]                               /* the crate stack */
  ];
  function roomDef() {
    C2R[KEY] = RID;
    INT[RID] = { id: RID, n: 'Wagashi Row', w: RW, h: RH, src: 'world/ws_row.paint', tiles: 1, cell: 15, dg: 'c2', c2: KEY, deep: 1, mus: 'c2night', ws: 1,
      open: [[0, 205, 600, 1820]], 'in': [ENTRY[0], ENTRY[1], 3], back: [ENTRY[0], ENTRY[1], 3], block: BLOCK.slice(),
      spots: [{ id: 'exit', r: [230, 1796, 370, 1820], at: [300, 1806], face: 0 }] };
    INT[RID].base = INT[RID].block;
    try { if (typeof SWC === 'object' && typeof BUILD !== 'undefined') { var stub = document.createElement('canvas'); stub.width = stub.height = 1; stub.complete = true; stub.naturalWidth = RW; stub.naturalHeight = RH; SWC[INT[RID].src + '?v=' + BUILD] = stub; } } catch (eS) {} /* no fetch for the painted room */ if (typeof TAGS_IN !== 'undefined') TAGS_IN[RID] = {};
    try { if (C2W && C2W.doors) C2W.doors.ws_row = GATE; } catch (e) {}
    try { INT.c2_town.spots.push({ id: 'ws_gate', r: GATE.r, at: GATE.at, face: 3, lab: 'Wagashi Row' }); } catch (e2) {}
  }
  roomDef();
  /* ---------------- the art layers ---------------- */
  var CV = null, CVR = null, LAY = null;
  function paintRoom() {
    var m = document.getElementById('wimap') || document.getElementById('world'); if (!m || !inRoom()) return;
    var red = WS.did(); var want = red ? 'red' : 'night';
    if (!CV || CV._k !== want) { CV = paintStreet(red); CV._k = want; }
    CV.id = 'wsRoom'; CV.style.cssText = 'position:absolute;left:0;top:0;width:' + RW + 'px;height:' + RH + 'px;pointer-events:none;z-index:0';
    if (CV.parentNode !== m) m.insertBefore(CV, m.firstChild); m.style.backgroundImage = 'none';
  }
  WS.paint = function (red) { return paintStreet(!!red); };
  function css() { if (document.getElementById('wscss')) return; var st = document.createElement('style'); st.id = 'wscss'; st.textContent = [
    '.wsp.wsfoe,.wsp.dgfoe.wsfoe{filter:drop-shadow(0 2px 2px rgba(0,0,0,.55))}',
    '.wscone{position:absolute;pointer-events:none;z-index:60;transform-origin:50% 50%;border-radius:50%;}',
    '.wscone>i{position:absolute;inset:0;border-radius:50%;-webkit-mask-image:radial-gradient(closest-side,#000 0%,#000 62%,transparent 100%);mask-image:radial-gradient(closest-side,#000 0%,#000 62%,transparent 100%)}',
    '.wscone>i.e{background:conic-gradient(from calc(90deg - var(--a)),rgba(var(--c),.20) 0deg,rgba(var(--c),.20) calc(var(--a) * 2),transparent 0)}',
    '.wscone>i.k{inset:20%;background:conic-gradient(from calc(90deg - var(--a) * .7),rgba(var(--c),.30) 0deg,rgba(var(--c),.30) calc(var(--a) * 1.4),transparent 0)}',
    '.wscone{--c:255,226,140}.wscone.q{--c:255,150,60}.wscone.x{--c:255,60,60}.wscone.off{display:none}',
    '.wspool{position:absolute;pointer-events:none;z-index:1;border-radius:50%;background:radial-gradient(closest-side,rgba(255,214,140,.42),rgba(255,214,140,.18) 60%,rgba(255,214,140,0));mix-blend-mode:screen;transition:opacity .25s}',
    '.wspool.off{opacity:0}',
    '.wssteam{position:absolute;pointer-events:none;z-index:2400;width:60px;height:90px;margin-left:-30px;margin-top:-86px;opacity:0;transition:opacity .4s}',
    '.wssteam.on{opacity:1}.wssteam>i{position:absolute;bottom:0;left:50%;width:34px;height:34px;margin-left:-17px;border-radius:50%;background:radial-gradient(closest-side,rgba(230,232,240,.75),rgba(230,232,240,0));animation:wsSt 1.6s ease-out infinite}',
    '.wssteam>i:nth-child(2){animation-delay:.5s;margin-left:-8px}.wssteam>i:nth-child(3){animation-delay:1s;margin-left:-24px}',
    '@keyframes wsSt{0%{transform:translateY(0) scale(.5);opacity:.9}100%{transform:translateY(-70px) scale(1.6);opacity:0}}',
    '.wsring{position:absolute;pointer-events:none;z-index:59;border-radius:50%;border:2px dashed rgba(255,220,150,.55);opacity:0;transition:opacity .2s}.wsring.on{opacity:1}.wsring.hot{border-color:rgba(255,90,70,.85)}',
    '.wsbike{position:absolute;pointer-events:none}.wsbike svg{animation:wsIdle .09s steps(2) infinite}@keyframes wsIdle{50%{transform:translateY(-.6px)}}',
    '.wsbike.go svg{animation:none}',
    '#wsHud{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 112px);transform:translateX(-50%);z-index:420;pointer-events:none;font:800 12px/1 system-ui,sans-serif;color:#f4ead2;background:rgba(20,16,26,.78);border:1.5px solid rgba(255,214,140,.55);border-radius:14px;padding:6px 11px;letter-spacing:.04em;white-space:nowrap}',
    '#wsHud b{color:#ffd27a}#wsHud .sp{color:#ff6a5a}#wsHud .un{color:#7ee08a}',
    '#wsWh{position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);z-index:420;font:800 12px/1.1 system-ui,sans-serif;color:#1a1420;background:#ffd27a;border:2px solid #17141a;border-radius:16px;padding:8px 11px;box-shadow:0 3px 0 #17141a}',
    '#wsWh[disabled]{opacity:.45;filter:grayscale(1)}',
    '.wsrise{position:absolute;pointer-events:none;z-index:95;inset:0;opacity:0;transition:opacity 1.2s}.wsrise.on{opacity:1}'
  ].join('\n'); document.head.appendChild(st); }
  /* ---------------- the men ---------------- */
  var MEN = WS.MEN = [], FLIP = null, KEEP = null, POOL3 = null, STEAM = null, BIKE = null, HUD = null, WH = null, LOOK = {};
  function sheetOk(k) { return !!(typeof IMG !== 'undefined' && IMG[k]); }
  function bw(s, fa) { try { return bwDir(s, fa); } catch (e) { return 0; } }
  function rowF(fa) { try { return rowOf(fa); } catch (e) { return 0; } }
  function idle(f, fa) { var s = f.s; f.pz = 'idle'; if (sheetOk('c2_boso_idle')) celLoop(s, 'c2_boso_idle', bw(s, fa), { ms: 300 }); else { try { celLoopOff(s); } catch (e) {} waddle(s, 0, fa); } }
  function pose(f) { var s = f.s, p = f.p, fa = f.fa; if (f.sc) return;
    if (p.pose === 'smoke' && Math.abs(angD(fa, Math.PI / 2)) < 0.5 && sheetOk('c2x_act_boso')) { if (f.pz !== 'smoke') { celLoop(s, 'c2x_act_boso', 0, { ms: 420, frames: [0, 0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0], restart: 1 }); f.pz = 'smoke'; } return; }
    if (p.pose === 'kneel' && Math.abs(angD(fa, 0)) < 0.4 && sheetOk('c2_boso_kn')) { if (f.pz !== 'kneel') { celLoop(s, 'c2_boso_kn', rowF(fa), { ms: 320, frames: [0, 1, 2, 3, 2, 1], restart: 1 }); f.pz = 'kneel'; } return; }
    if (p.pose === 'shove' && f.shv && sheetOk('c2x_act_boso')) { if (f.pz !== 'shove') { celLoop(s, 'c2x_act_boso', 1, { ms: 170, frames: [0, 1, 2, 2, 1, 0, 0, 0, 0], restart: 1 }); f.pz = 'shove'; } return; }
    var r = bw(s, fa); if (f.pz !== 'idle' || f.pr !== r) { idle(f, fa); f.pr = r; } }
  function mkMan(p) {
    var id = 'c2_boso', s = intSprite(id + '_map', SPH * ((typeof C2K !== 'undefined' && C2K[id]) || 1.2), 'dgfoe'); s.el.classList.add('foe', 'actor', 'wsfoe'); s.el.dataset.ws = p.k;
    s.x = p.x; s.y = p.y; place(s, 0); waddle(s, 0, p.fa);
    var f = { key: p.k, id: id, s: s, hx: p.x, hy: p.y, tx: null, ty: null, wait: 0, st: 'post', stun: 0, fa: p.fa, crew: 'ws_z' + p.z, ws: p, p: p, lv: null, t: Math.random() * 6 };
    var c = document.createElement('div'); c.className = 'wscone'; c.innerHTML = '<i class="e"></i><i class="k"></i>'; layer.appendChild(c); f.cone = c; W.ints.push({ el: c });
    var rg = document.createElement('div'); rg.className = 'wsring'; layer.appendChild(rg); f.ring = rg; W.ints.push({ el: rg });
    f.R0 = -1; coneSize(f); W.dgF.push(f); MEN.push(f); pose(f); return f;
  }
  function rngOf(f) { var r = f.p.rng; if (f.p.k === 'ws_r3' && ST().lampOff) r *= CFG.darkK; return r; }
  function coneSize(f) { var R = rngOf(f), A = f.p.ang; if (f.R0 === R) return; f.R0 = R; var c = f.cone; c.style.width = c.style.height = (2 * R) + 'px'; c.style.setProperty('--a', A + 'deg');
    var hr = CFG.hearR; f.ring.style.width = f.ring.style.height = (2 * hr) + 'px'; }
  function coneDraw(f) { var c = f.cone, R = f.R0, x = f.s.x, y = f.s.y - 8, tf = 'translate3d(' + (x - R).toFixed(1) + 'px,' + (y - R).toFixed(1) + 'px,0) rotate(' + (f.fa * 57.2958).toFixed(1) + 'deg)';
    if (c._tf !== tf) { c._tf = tf; c.style.transform = tf; } var cl = 'wscone' + (f.wsX ? ' x' : f.wsQ > 0 || f.hrLock > 0 ? ' q' : '') + (f.off ? ' off' : ''); if (c.className !== cl) c.className = cl;
    var hr = CFG.hearR, rt = 'translate3d(' + (f.s.x - hr).toFixed(0) + 'px,' + (f.s.y - 8 - hr).toFixed(0) + 'px,0)'; if (f.ring._tf !== rt) { f.ring._tf = rt; f.ring.style.transform = rt; } }
  function bikeSvg(rider) {
    var o = '#17141a', W2 = 'stroke="' + o + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
    var b = '<circle cx="16" cy="60" r="11" fill="#26262e" ' + W2 + '/><circle cx="80" cy="60" r="11" fill="#26262e" ' + W2 + '/><circle cx="16" cy="60" r="3.8" fill="#9aa0aa"/><circle cx="80" cy="60" r="3.8" fill="#9aa0aa"/>' +
      '<path d="M16 60 L34 50 M70 46 L80 60" fill="none" stroke="#3a3842" stroke-width="4" stroke-linecap="round"/><rect x="32" y="46" width="22" height="12" rx="3" fill="#4a4452" ' + W2 + '/><path d="M10 56 L30 56" stroke="#c9c9d2" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M28 46 L36 34 L58 33 L66 44 L52 50 L32 50 Z" fill="#b8323a" ' + W2 + '/><rect x="18" y="33" width="20" height="6" rx="2" fill="#1a1422"/><path d="M66 44 L74 26 L82 25" fill="none" stroke="' + o + '" stroke-width="3" stroke-linecap="round"/><ellipse cx="79" cy="33" rx="3.4" ry="3" fill="#fff4b0" ' + W2 + '/>';
    var m = rider ? '<path d="M30 34 L46 38 L42 52" fill="none" stroke="#a8521c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 35 Q29 20 44 13 L50 18 Q38 24 36 36 Z" fill="#e07a2c" ' + W2 + '/>' +
      '<path d="M30 35 L50 39 L46 53" fill="none" stroke="' + o + '" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 35 L50 39 L46 53" fill="none" stroke="#e07a2c" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M46 16 L60 22 L73 26" fill="none" stroke="' + o + '" stroke-width="7" stroke-linecap="round"/><path d="M46 16 L60 22 L73 26" fill="none" stroke="#e07a2c" stroke-width="4.2" stroke-linecap="round"/><circle cx="50" cy="8" r="6" fill="#e8b48a" ' + W2 + '/><path d="M44 7 Q45 0 51 0 Q57 1 57 6 Z" fill="#1a1422"/>' : '';
    /* engine smoke at the pipe while it idles */
    var sm = rider ? '' : '<circle cx="6" cy="54" r="4" fill="rgba(220,220,230,.5)"><animate attributeName="r" values="2;6;2" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0;.7" dur="1.2s" repeatCount="indefinite"/></circle>';
    return '<svg viewBox="0 -4 96 76" width="96" height="76" style="position:absolute;left:0;bottom:0;overflow:visible">' + b + m + sm + '</svg>'; }
  function mkBike(x, y, rider) { var e = document.createElement('div'); e.className = 'wsbike'; e.innerHTML = bikeSvg(rider); e.style.width = '96px'; e.style.height = '76px'; layer.appendChild(e); var o = { el: e, x: x, y: y };
    o.place = function () { e.style.transform = 'translate3d(' + (o.x - 48).toFixed(1) + 'px,' + (o.y - 72).toFixed(1) + 'px,0)'; e.style.zIndex = 100 + Math.round(o.y); }; o.place(); W.ints.push(o); return o; }
  function hud() { if (!inRoom()) return; if (!HUD) { HUD = document.createElement('div'); HUD.id = 'wsHud'; $('#world').appendChild(HUD); W.ints.push({ el: HUD }); }
    var s = ST(), h = 'WAGASHI ROW \u00b7 <b>' + nDown() + '</b>/8 Riders \u00b7 ' + (s.seen ? '<span class="sp">SPOTTED</span>' : '<span class="un">UNSEEN</span>') + (s.rode ? ' \u00b7 scout gone' : '');
    if (HUD._h !== h) { HUD._h = h; HUD.innerHTML = h; }
    if (!WH) { WH = document.createElement('button'); WH.id = 'wsWh'; WH.textContent = '\u266a Flip\u2019s whistle'; WH.addEventListener('click', function (e) { e.stopPropagation(); whistle(); }); WH.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); $('#world').appendChild(WH); W.ints.push({ el: WH }); }
    var dis = !!(s.wh || s.st === 'done'); if (WH.disabled !== dis) WH.disabled = dis; }
  var POPPED = null;
  function popRoom() { if (POPPED === W.inside && MEN.length && MEN[0].s.el.isConnected) return; POPPED = W.inside;
    css(); paintRoom(); MEN.length = 0; LOOK = {}; HUD = null; WH = null; var s = ST();
    if (s.st !== 'done') { POSTS.forEach(function (p) { if (gone(p)) return; mkMan(p); }); }
    /* the lookout's lamp pool */
    var L3 = LAMPS[3]; POOL3 = document.createElement('div'); POOL3.className = 'wspool' + (s.lampOff ? ' off' : ''); POOL3.style.cssText = 'left:' + (L3.x - L3.r * 1.25) + 'px;top:' + (L3.y - L3.r * 1.25) + 'px;width:' + (L3.r * 2.5) + 'px;height:' + (L3.r * 2.5) + 'px'; layer.parentNode.insertBefore(POOL3, layer); W.ints.push({ el: POOL3 });
    STEAM = document.createElement('div'); STEAM.className = 'wssteam'; STEAM.innerHTML = '<i></i><i></i><i></i>'; STEAM.style.left = '196px'; STEAM.style.top = '808px'; layer.appendChild(STEAM); W.ints.push({ el: STEAM });
    var r8 = MEN.filter(function (f) { return f.p.scout; })[0]; BIKE = r8 ? mkBike(444, 300, 0) : null;
    /* the mochi shopkeeper in his doorway; after the takeover he stands easy */
    try { KEEP = c2Npc(IMG.npc_clerk_map ? 'npc_clerk' : 'nq_chiyo', 158, 1500, 0); KEEP.el.classList.add('wsnpc'); waddle(KEEP, 0, 0); } catch (eK) { KEEP = null; }
    /* Flip waits at the entrance (he never bails Ryo out) */
    try { FLIP = c2Npc('n13flip', 238, 1770, -Math.PI / 2); FLIP.el.classList.add('wsnpc'); waddle(FLIP, 0, -Math.PI / 2); } catch (eF) { FLIP = null; }
    if (s.st === 'done') { try { [0, 1].forEach(function (i) { var p = c2Npc('c2_punk', i ? 360 : 240, i ? 1040 : 640, i ? Math.PI : 0); waddle(p, 0, i ? Math.PI : 0); }); } catch (eP) {} }
    hud(); evw('pop:' + MEN.length);
  }
  WS.men = function () { return MEN.map(function (f) { return { k: f.key, x: Math.round(f.s.x), y: Math.round(f.s.y), fa: +f.fa.toFixed(2), st: f.st, q: +(f.wsQ || 0).toFixed(2), lock: +(f.hrLock || 0).toFixed(2), pz: f.pz, alive: MEN.indexOf(f) >= 0 && (W.dgF || []).indexOf(f) >= 0 }; }); };
  /* ---------------- sight + hearing ---------------- */
  var OPAQUE = [[196, 356, 268, 446], [375, 1588, 433, 1632], [0, 335, 140, 770], [0, 840, 140, 1205], [0, 1275, 140, 1820], [460, 335, 600, 640], [460, 900, 600, 1820], [158, 974, 216, 1014], [536, 634, 578, 690]];
  function inR(r, x, y) { return x >= r[0] && x < r[2] && y >= r[1] && y < r[3]; }
  function losOk(x0, y0, x1, y1) { var d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(d / 14)); for (var i = 1; i < n; i++) { var t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; for (var j = 0; j < OPAQUE.length; j++) if (inR(OPAQUE[j], x, y)) return false; } return true; }
  function light(x, y) { var best = 0, s = ST(); LAMPS.forEach(function (L) { if (L.id === 'r3' && s.lampOff) return; var d = Math.hypot(x - L.x, y - L.y); if (d < L.r * 0.75) best = 2; else if (d < L.r && best < 1) best = 1; }); return best; }
  function hidden() { return !!(W.hid && inRoom()); }
  /* 0 nothing, 1 the cone edge (or a lamp rim) = "?", 2 the cone core / lit = "!" */
  function sight(f) { var r = W.ryo; if (!r || f.off || f.stun > 0) return 0; var sx = f.s.x, sy = f.s.y - 8, dx = r.x - sx, dy = (r.y - 8) - sy, d = Math.hypot(dx, dy);
    var lt = light(r.x, r.y), R = rngOf(f) * (lt === 2 ? CFG.litK : lt === 1 ? CFG.rimK : 1), A = f.p.ang * Math.PI / 180; if (d > R) return 0;
    var da = Math.abs(angD(Math.atan2(dy, dx), f.fa)); if (da > A) return 0; if (hidden() && d > 46) return 0; if (!losOk(sx, sy, r.x, r.y - 8)) return 0;
    if (lt === 2) return 2; var core = d <= rngOf(f) * CFG.coreR && da <= A * CFG.coreA; if (core) return 2; return 1; }
  WS.sight = function (k) { var f = MEN.filter(function (m) { return m.key === k; })[0]; return f ? sight(f) : -1; };
  function running() { try { return typeof hearRunning === 'function' ? hearRunning() : !!(W.ryo.moving && W.run); } catch (e) { return false; } }
  function walking() { var r = W.ryo; return !!(r && r.moving && !W.run); }
  function alive(f) { return MEN.indexOf(f) >= 0 && (W.dgF || []).indexOf(f) >= 0 && f.s && f.s.el && f.s.el.isConnected; }
  function live() { return MEN.filter(alive); }
  function turnTo(f, a, dt, sp) { var da = angD(a, f.fa), mx = (sp || 6) * dt; f.fa += Math.abs(da) <= mx ? da : (da > 0 ? mx : -mx); }
  function toRyo(f) { return Math.atan2(W.ryo.y - f.s.y, W.ryo.x - f.s.x); }
  function dRyo(f) { return Math.hypot(W.ryo.x - f.s.x, W.ryo.y - f.s.y); }
  /* the routine: where each man looks (and walks) when nothing is wrong */
  function routine(f, dt) { var p = f.p, t = (f.t += dt), s = f.s;
    if (f.lure) { f.lure.t -= dt; var L = f.lure; if (L.ph === 0) { if (step(f, L.to, 95, dt)) { L.ph = 1; } return Math.atan2(KNOCK.r[1] + 30 - s.y, KNOCK.r[0] + 10 - s.x); }
      if (L.ph === 1) { if (L.t <= 0) L.ph = 2; return Math.atan2(KNOCK.r[1] + 30 - s.y, KNOCK.r[0] + 10 - s.x); }
      if (step(f, [p.x, p.y], 80, dt)) { f.lure = null; evw('lure:back:' + f.key); } return Math.atan2(p.y - s.y, p.x - s.x); }
    if (f.whT > 0) { f.whT -= dt; return Math.PI / 2; }
    switch (p.pose) {
      case 'shove': f.shv = (t % 5) < 1.6; return Math.PI;
      case 'look': return p.fa + Math.sin(t * 1.05) * 0.38;
      case 'pace': { var P = f.pc || (f.pc = { dir: 1, w: 0 }); if (P.w > 0) { P.w -= dt; return Math.PI / 2; } var tx = P.dir > 0 ? p.pace[1] : p.pace[0]; if (step(f, [tx, p.y], 46, dt)) { P.dir = -P.dir; P.w = 2.6; } return P.dir > 0 ? 0 : Math.PI; }
      case 'chat': return (t % 9) > 7.6 ? 0 : -Math.PI / 2 - 0.25;
      case 'chat2': return (t % 7) > 5 ? Math.PI : -Math.PI / 2 + 0.25;
      default: return p.fa; }
  }
  function step(f, to, sp, dt) { var s = f.s, dx = to[0] - s.x, dy = to[1] - s.y, d = Math.hypot(dx, dy); if (d < 2) { s.x = to[0]; s.y = to[1]; f.mv = 0; return true; } var m = Math.min(d, sp * dt); s.x += dx / d * m; s.y += dy / d * m; f.mv = m; return false; }
  function tickMan(f, dt) {
    var s = f.s, can = !busy() && !W.wsSeen && tagsLive(); f.mv = 0;
    if (f.stun > 0) { f.stun -= dt; }
    if (f.hrLock > 0) { f.hrLock -= dt; turnTo(f, toRyo(f), dt, 9); }
    else if (f.wsQ > 0) { turnTo(f, toRyo(f), dt, 5); }
    else { var a = routine(f, dt); turnTo(f, a, dt, f.whT > 0 ? 7 : 3.2); }
    if (can) {
      var d = dRyo(f), sg = sight(f);
      /* hearing: running = heard at once (he turns, a strike is from the front); close = the encounter starts now (rule 2) */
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
    W.dgF = W.dgF.filter(function (o) { return o !== r8; }); r8.off = 1; r8.cone.remove(); r8.ring.remove(); r8.s.el.remove(); if (BIKE) { BIKE.el.remove(); }
    var b = mkBike(444, 300, 1); b.el.classList.add('go'); var pts = [[520, 288], [640, 286]];
    var i = 0, t0 = performance.now(); (function leg() { if (!b.el.isConnected) return; var p = pts[i]; if (!p) { b.el.remove(); return; } var sp = 520, now = performance.now(), dtt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      var dx = p[0] - b.x, dy = p[1] - b.y, d = Math.hypot(dx, dy); if (d < 3) { i++; } else { var m = Math.min(d, sp * dtt); b.x += dx / d * m; b.y += dy / d * m; b.place(); } requestAnimationFrame(leg); })(); /* finite: ends off the map edge */
    try { comment([['aoi', 'The scout! He\u2019s riding for the quay.']]); } catch (e2) {} hud(); return true; }
  function overpower(ctx, ids) { var CH = {}; try { CH = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {}; } catch (e) {}
    ctx.toughHp = ids.map(function (id) { var b = ((CH[id] || {}).hp | 0) || 38; if (ids.length === 3 && typeof GROUP3_HP === 'number' && GROUP3_HP > b) b = GROUP3_HP; return Math.round(b * CFG.opK); }); ctx.c2dmg = (ctx.c2dmg | 0) + CFG.opDmg; ctx.wsOP = 1; }
  function spotted(f, why) { if (W.wsSeen || busy()) return; W.wsSeen = 1; f.wsX = 1; coneDraw(f); evw('spot:' + f.key + ':' + why); markSeen(f.key + ':' + why);
    try { bubbleOn(f.s, '!'); } catch (e) {} snd('cutin', 0.6); W.busy = true; W.path = []; W.ryo.v = 0; try { stickEnd(); } catch (e2) {}
    var scout = f.p.scout, grp; if (scout) { scoutGo('seen'); var r67 = live().filter(function (o) { return zoneOf(o) === 3 && !o.p.scout; }).sort(function (a, b) { return dRyo(a) - dRyo(b); }); if (!r67.length) { W.busy = false; W.wsSeen = 0; afterFight(); return; } grp = pull(r67[0]); }
    else { scoutGo('alarm'); grp = pull(f); }
    var bn = $('#wban'); if (bn) { bn.innerHTML = '<em>SPOTTED!</em><small>' + (scout ? 'The scout guns it for the quay.' : 'The Riders come at you hard.') + '</small>'; bn.className = 'on'; }
    setTimeout(function () { if (bn) bn.className = ''; W.busy = false; W.wsSeen = 0; f.wsX = 0; fightCaught(grp, why); }, Math.round(CFG.seenT * 1000)); }
  function fightCaught(grp, why) { grp = grp.filter(alive); if (!grp.length) return; var ids = grp.map(function (o) { return o.id; }), ctx = { dg: 'c2', dgk: grp[0].key, dgks: grp.map(function (o) { return o.key; }), dgm: RID, ws: 1, wsCaught: why };
    overpower(ctx, ids); var nx = reinf(grp); W.wsOP = 1;
    if (nx.length) { W.wavePend = { t: performance.now(), grp: grp.slice(), list: W.dgF, cap: 3, next: nx, inside: true, dgm: RID }; evw('wave:shop:' + nx.length); }
    W.fLv = grpLv(grp); W.dgFight = grp[0]; evw('fight:caught:' + ids.length + ':' + ctx.dgks.join(','));
    fight(ids, false, ctx); }
  /* a heard turn-around at close range: the encounter starts now, from the front, normal crew. KO'd in round 1 = still clean; survives = calls out */
  function closeFight(f) { if (busy()) return; evw('close:' + f.key); W.wsHeardQ = f; W.wsHeardT = performance.now(); var h0 = W.hid, t0 = W.hidT; W.hid = null; W.hidT = -9;
    try { ambStrike(f, 'tap', 'front'); } finally { if (!W.ambOn) { W.hid = h0; W.hidT = t0; } } }
  function callOut(b, ctx) { ctx.wsCalled = 1; markSeen('callout'); evw('callout'); scoutGo('callout');
    var inF = (ctx.dgks || []), grp = MEN.filter(function (o) { return inF.indexOf(o.key) >= 0; }), base = grp[0];
    var nx = live().filter(function (o) { return inF.indexOf(o.key) < 0 && !o.p.scout && (base && (zoneOf(o) === zoneOf(base) || (zoneOf(base) === 1 && zoneOf(o) === 2))); }).sort(function (a, c) { return Math.hypot(a.s.x - base.s.x, a.s.y - base.s.y) - Math.hypot(c.s.x - base.s.x, c.s.y - base.s.y); }).slice(0, 3);
    W.wsOP = 1;
    if (nx.length && !ctx.wave) { var tok = 9000 + Math.floor(Math.random() * 1e5); ctx.wave = { n: 1, of: 2, tok: tok, cnt: nx.length }; W.waveQ = { tok: tok, next: nx, cap: 3, inside: true, dgm: RID }; evw('callout:wave:' + nx.length); }
    try { var hb = document.getElementById('banner'); if (hb) { hb.innerHTML = '<em>HE YELLS FOR BACKUP!</em>'; hb.className = 'on'; setTimeout(function () { hb.className = ''; }, 1300); } } catch (e) {} }
  /* ---------------- distractions ---------------- */
  function knock() { var s = ST(); if (s.knock) return; s.knock = 1; sv(); evw('knock'); snd('shatter', 0.35); snd('kick', 0.5);
    var r2 = live().filter(function (o) { return o.key === 'ws_r2'; })[0]; if (r2 && !r2.hrLock) { r2.lure = { to: KNOCK.lure, t: CFG.lureT, ph: 0 }; try { bubbleOn(r2.s, '?'); } catch (e) {} }
    try { comment([['aoi', '{quiet}He\u2019s going to look. Go.{/quiet}']]); } catch (e2) {} W.tagSig = ''; }
  function lampOff() { var s = ST(); if (s.lampOff) return; s.lampOff = 1; sv(); evw('lamp:off'); snd('gear_off', 0.5); if (POOL3) POOL3.classList.add('off');
    var r3 = live().filter(function (o) { return o.key === 'ws_r3'; })[0]; if (r3) { coneSize(r3); try { bubbleOn(r3.s, '\u2026'); comment([['c2_boso', 'Tch. Bulb\u2019s gone.']]); } catch (e) {} } W.tagSig = ''; }
  function whistle() { var s = ST(); if (s.wh || !inRoom() || busy()) return; s.wh = 1; sv(); evw('whistle'); snd('tick', 0.7); if (FLIP) try { bubbleOn(FLIP, '\u266a'); } catch (e) {}
    live().forEach(function (o) { if (zoneOf(o) >= 2 && !o.hrLock && !o.lure) o.whT = CFG.whistleT; }); hud(); }
  WS.knock = knock; WS.lampOff = lampOff; WS.whistle = whistle;
  /* ---------------- steam vent timing (hides only while it puffs) ---------------- */
  var VENT = { t: 0, on: false }; function ventTick(dt) { VENT.t = (VENT.t + dt) % 6; var on = VENT.t < 3.2; if (on !== VENT.on) { VENT.on = on; if (STEAM) STEAM.classList.toggle('on', on); } }
  WS.ventOn = function () { return VENT.on; };
  /* ---------------- tags: Hide / Knock / Lamp / Alley Cat ---------------- */
  function acOk(f) { if (!alive(f) || f.hrLock > 0 || f.wsQ > 0 || f.lure && f.lure.ph !== 1 || f.stun > 0) return false; if (dRyo(f) > CFG.acR) return false; if (sight(f) > 0) return false; return sideOf(f) === 'back'; }
  function acLab(f) { try { return typeof acTapUp === 'function' && acTapUp(f) ? 'Alley Cat' : 'Ambush'; } catch (e) { return 'Ambush'; } }
  function acTarget() { var best = null, bd = 1e9; live().forEach(function (f) { if (!acOk(f)) return; var d = dRyo(f); if (d < bd) { bd = d; best = f; } }); return best; }
  function myTags(id) { var out = [], s = ST(); if (s.st === 'done') return out;
    var near = function (x, y, R) { return Math.hypot(W.ryo.x - x, W.ryo.y - y) < R; };
    HIDES.forEach(function (h) { if (inR(h.r, W.ryo.x, W.ryo.y) || !near(h.at[0], h.at[1], 300)) return; out.push({ key: id + ':ws_h_' + h.id, lab: h.lab, x: h.at[0], y: h.at[1] - 70, below: false, ax: h.at[0], ay: h.at[1], R: 40, walkUp: true, vm: false, fn: function () { hideIn(h); } }); });
    if (!s.knock && near(KNOCK.at[0], KNOCK.at[1], 320)) out.push({ key: id + ':ws_knock', lab: 'Knock', x: 478, y: 1508, below: false, ax: KNOCK.at[0], ay: KNOCK.at[1], R: 46, walkUp: true, vm: false, fn: knock });
    if (!s.lampOff && near(SWITCH.at[0], SWITCH.at[1], 320)) out.push({ key: id + ':ws_lamp', lab: 'Lamp', x: 130, y: 1010, below: false, ax: SWITCH.at[0], ay: SWITCH.at[1], R: 46, walkUp: true, vm: false, fn: lampOff });
    var f = acTarget(); if (f) out.push({ key: id + ':ws_ac_' + f.key, lab: acLab(f), x: f.s.x, y: f.s.y - SPH * 1.2 - 8, below: false, ax: f.s.x, ay: f.s.y, R: CFG.acR + 4, vm: false, cls: ' mb', fn: function () { strike(f); } });
    return out; }
  function hideIn(h) { W.path = []; W.ryo.x = h.at[0]; W.ryo.y = h.at[1]; W.ryo.v = 0; place(W.ryo, 0); evw('hide:' + h.id); snd('swish', 0.35); W.tagSig = ''; }
  function strike(f) { if (!acOk(f)) { try { toast('He\u2019s looking.'); } catch (e) {} return; } evw('ac:tap:' + f.key + ':' + acLab(f)); ambStrike(f, 'tap', 'back'); }
  WS.tags = function () { return inRoom() ? myTags(RID).map(function (t) { return t.lab + '@' + t.key.split(':')[1]; }) : []; };
  function sig() { if (!inRoom()) return ''; var f = acTarget(), s = ST(), h = HIDES.filter(function (q) { return inR(q.r, W.ryo.x, W.ryo.y); })[0];
    return ':ws' + (f ? f.key + Math.round(f.s.x / 12) + ',' + Math.round(f.s.y / 12) : '-') + (s.knock ? 'k' : '') + (s.lampOff ? 'l' : '') + (h ? h.id : '') + (s.st || '') + Math.round(W.ryo.x / 100) + ',' + Math.round(W.ryo.y / 100); }
  /* sideOf: who is "behind" in this room is decided by its own cones (and hearing): heard / turning / spotted = front */
  function sideOf(f) { if (f.hrLock > 0 || f.wsQ > 0 || f.wsX) return 'front'; if (running() && dRyo(f) < CFG.hearR) return 'front'; var A = f.p.ang * Math.PI / 180 * 1.15; return Math.abs(angD(toRyo(f), f.fa)) > A ? 'back' : 'front'; }
  /* ---------------- after each fight ---------------- */
  function afterFight() { if (!inRoom()) return; W.tagSig = ''; hud();
    live().forEach(function (o) { o.hrLock = 0; o.wsQ = 0; o.wsX = 0; o.lure = null; o.whT = 0; o.st = 'post'; if (Math.hypot(o.s.x - o.p.x, o.s.y - o.p.y) > 4 && o.p.pose !== 'pace') { o.s.x = o.p.x; o.s.y = o.p.y; place(o.s, 0); } coneDraw(o); });
    MEN.slice().forEach(function (o) { if (!alive(o)) { try { o.cone.remove(); o.ring.remove(); } catch (e) {} MEN.splice(MEN.indexOf(o), 1); } });
    if (live().filter(function (o) { return o.p.scout; }).length === 0 && BIKE && down('ws_r8')) { try { BIKE.el.remove(); } catch (e2) {} BIKE = null; }
    if (allDone() && ST().st !== 'done') setTimeout(finaleWhenFree, 300); }
  function finaleWhenFree(n) { n = n || 0; if (!inRoom()) return; if (busy() || document.getElementById('nqsting')) { if (n < 200) setTimeout(function () { finaleWhenFree(n + 1); }, 250); return; } finale(); }
  /* ---------------- the clear: Flip + two Punks walk in and hang the red ---------------- */
  var VO = WS.VO = {
    intro: { balanced: [['n13flip', 'This is the row. Masa\u2019s got eight on it tonight. Three crews.'], ['n13flip', 'The pair on the mochi shop, the yard crew, and the canal end. The one on the bike is a scout.'], ['aoi', 'If he sees us, he rides for the quay.'], ['n13flip', 'So don\u2019t get seen. Shadows, carts, the vending machines. Hit them from behind.'], ['n13flip', 'I\u2019ll whistle once if you need their heads turned. Once.'], ['ryo', 'Got it.']] },
    fin: [['n13flip', 'That\u2019s all eight. Row\u2019s quiet.'], ['n13flip', 'Hang it. Every door.'], ['c2_punk', 'Red\u2019s up!']],
    finClean: [['n13flip', 'And nobody saw a thing. The quay\u2019s still waiting on a scout who never came.']],
    finSeen: [['n13flip', 'Loud, but it\u2019s ours.']]
  };
  function finale() { var s = ST(); if (s.st === 'done' || s.fin) return; s.fin = 1; sv(); evw('finale:' + (s.seen ? 'seen' : 'unseen') + ':' + (s.rode ? 'rode' : 'clean'));
    lockIn(true); var r = W.ryo, y0 = Math.min(RH - 60, r.y + 230), cast = [];
    try { cast = [c2Npc('n13flip', r.x - 30, y0, -Math.PI / 2), c2Npc('c2_punk', r.x - 80, y0 + 20, -Math.PI / 2), c2Npc('c2_punk', r.x + 40, y0 + 24, -Math.PI / 2)]; } catch (e) { cast = []; }
    var n = 0, fin = function () { if (++n < cast.length) return; cast.forEach(function (q) { try { waddle(q, 0, -Math.PI / 2); } catch (e2) {} });
      talk(VO.fin.concat(s.seen ? VO.finSeen : VO.finClean), function () { hangRed(function () { lockIn(false); done(); }); }); };
    if (!cast.length) { fin(); n = 0; return; }
    cast.forEach(function (q, i) { (W.c2a = W.c2a || []).push({ s: q, tx: r.x + [-50, -96, 50][i], ty: r.y + 60 + (i ? 12 : 0), sp: 210, fa: -Math.PI / 2, done: fin }); }); }
  function hangRed(then) { var red = paintStreet(true); red.className = 'wsrise'; red.style.cssText = 'position:absolute;left:0;top:0;width:' + RW + 'px;height:' + RH + 'px;pointer-events:none;z-index:1'; var m = document.getElementById('wimap') || document.getElementById('world');
    m.insertBefore(red, CV ? CV.nextSibling : m.firstChild); W.ints.push({ el: red }); void red.offsetWidth; red.classList.add('on'); snd('place', 0.6);
    try { if (root.FFF_TKQ && FFF_TKQ.flipWash) FFF_TKQ.flipWash(); } catch (e) {}
    evw('red'); setTimeout(function () { CV = red; CV._k = 'red'; then(); }, 1500); }
  function done() { var s = ST(), sf = S().f; s.st = 'done'; s.t = Date.now();
    /* the S2 quest's own flags, as if the old waves + the clash had been won */
    ['s2_w1_0', 's2_w1_1', 's2_w2_0', 's2_w2_1', 's2_w2_2', 's2_x_0', 's2_x_1', 's2_x_2'].forEach(function (k) { sf[k] = 1; }); sv(); evw('done:' + (s.seen ? 'seen' : 'unseen') + ':' + (s.rode ? 'rode' : 'clean'));
    W.dlg = true; intFade(function () { W.dlg = false; c2Go('town', [GATE.out[0], GATE.out[1], 0]); try { AU.play('door', { gain: 0.45 }); } catch (e) {} }, function () {
      try { S2.takeX3Turf(); } catch (e1) {} try { S2.setStg('done'); } catch (e2) {} try { S2.qClose(); } catch (e3) {}
      var after = function () { talk(lines(S2.VO && S2.VO.won ? S2.VO.won : { balanced: [] }), function () { try { qBanner('WAGASHI ROW', 'The sweet shop is open.', 'Chiyo Wagashi'); } catch (e4) {} evw('won'); }); };
      var st = root.FFF_NQ && root.FFF_NQ.sting; if (typeof st === 'function') st('x3', after); else after(); }); }
  WS.finale = finale;
  /* ---------------- the town side ---------------- */
  var TFLIP = null;
  function townTick() {
    if (!(S2.qOn && S2.qOn())) { if (TFLIP) { try { TFLIP.el.remove(); } catch (e) {} TFLIP = null; } return; }
    var t = S2.stg();
    if (t === 'w1' || t === 'w2' || t === 'clash') { S2.setStg('wst'); evw('stage:' + t + '>wst');
      for (var j = C2CREW.length - 1; j >= 0; j--) if (/^s2_/.test(C2CREW[j].k)) C2CREW.splice(j, 1);
      W.dgF = (W.dgF || []).filter(function (o) { if (o.s2 || /^s2_[wx]/.test(String(o.key || ''))) { try { o.s.el.remove(); } catch (e) {} return false; } return true; }); W.tagSig = ''; t = 'wst'; }
    if (t === 'wst' && ST().st !== 'done') { if (!TFLIP || !TFLIP.el.isConnected) { try { TFLIP = c2Npc('n13flip', FLIP_T[0], FLIP_T[1], 0); TFLIP.el.classList.add('s2'); waddle(TFLIP, 0, 0); } catch (e2) { TFLIP = null; } } }
    else if (TFLIP) { try { TFLIP.el.remove(); } catch (e3) {} TFLIP = null; } }
  function enter() { if (W.fading || busy()) return; evw('enter'); W.path = []; W.dlg = true; intFade(function () { W.dlg = false; c2Go(KEY); try { AU.play('door', { gain: 0.5 }); } catch (e) {} }, function () { arrive(); }); }
  WS.enter = enter;
  function arrive() { var s = ST(); popRoom(); if (!s.st) { s.st = 'on'; sv(); }
    if (!s.intro) { s.intro = 1; sv(); setTimeout(function () { talk(lines(VO.intro), function () { try { qBanner('WAGASHI ROW', 'Take the street', 'Eight Riders. Stay out of their sight.'); } catch (e) {} evw('intro:done'); }); }, 350); } }
  /* ---------------- the frame ---------------- */
  var lastK = null;
  function frame(dt) { var k = room();
    if (k !== lastK) { lastK = k; if (k === KEY) { if (POPPED !== W.inside) popRoom(); } else { MEN.length = 0; HUD = null; WH = null; BIKE = null; } }
    if (k === 'town') { if (!frame._t || performance.now() - frame._t > 250) { frame._t = performance.now(); try { townTick(); } catch (e) { evw('err:town:' + (e && e.message)); } } return; }
    if (k !== KEY) return; dt = Math.min(0.05, dt || 0.016); ventTick(dt);
    if (W.ryo) { var h = hidden(), sq = h ? ' translateY(7px) scaleY(.86)' : ''; if ((W.ryo.sq || '') !== sq) { W.ryo.sq = sq || null; place(W.ryo, 0); } }
    MEN.slice().forEach(function (f) { if (!alive(f)) return; try { tickMan(f, dt); } catch (e) { evw('err:man:' + (e && e.message)); } });
    if (!frame._h || performance.now() - frame._h > 300) { frame._h = performance.now(); hud(); } }
  WS.frame = frame;
  /* ---------------- wraps (installed after load: outermost) ---------------- */
  function install() {
    if (WS.installed) return; WS.installed = 1;
    if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function (dt) { var r = fr0.apply(this, arguments); try { frame(dt); } catch (e) { evw('err:frame:' + (e && e.message)); } return r; }; }
    if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { if (inRoom()) { paintRoom(); popRoom(); } } catch (e) { evw('err:pop:' + (e && e.message)); } return r; }; }
    if (typeof c2Tags === 'function') { var tg0 = c2Tags; c2Tags = function (id, D) { var out = tg0.apply(this, arguments);
      try { if (id === RID) out = out.concat(myTags(id)); else if (id === 'c2_town' && !(questOn() && ST().st !== 'done')) out = out.filter(function (t) { return t.key !== 'c2_town:ws_gate'; }); } catch (e) { evw('err:tags:' + (e && e.message)); } return out; }; }
    if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var r = sg0.apply(this, arguments); try { r += sig() + (room() === 'town' ? (questOn() && ST().st !== 'done' ? ':wsg' : '') : ''); } catch (e) {} return r; }; }
    if (typeof c2ActC === 'function') { var ac0 = c2ActC; c2ActC = function (k, a) { if (k === 'town' && a === 'ws_gate') { if (questOn() && ST().st !== 'done') { enter(); return true; } } return ac0.apply(this, arguments); }; }
    if (typeof c2DoorOf === 'function') { var dr0 = c2DoorOf; c2DoorOf = function (k) { if (k === KEY) return GATE; return dr0.apply(this, arguments); }; }
    if (typeof c2HideAt === 'function') { var hd0 = c2HideAt; c2HideAt = function (x, y) { if (inRoom()) { for (var i = 0; i < HIDES.length; i++) { var h = HIDES[i]; if (inR(h.r, x, y) && (!h.timed || VENT.on)) return { id: 'ws_' + h.id, r: h.r }; } return null; } return hd0.apply(this, arguments); }; }
    if (typeof inSafe === 'function') { var sf0 = inSafe; inSafe = function () { if (inRoom()) return false; return sf0.apply(this, arguments); }; } /* the street is not a safe hub */
    /* overpowered: Ch2's HP curve (FFF_HPC) writes each foe's HP at startMatch; a caught crew gets x opK on top of it */
    try { var UI0 = root.FFF_UI; if (UI0 && typeof UI0.startMatch === 'function') { var smW = UI0.startMatch; UI0.startMatch = function (me, story) { var r = smW.apply(this, arguments);
      try { var c = story && story.ctx, b = UI0.ST && UI0.ST.b; if (c && c.wsOP && b && b.grp && !c._wsOpDone) { c._wsOpDone = 1; b.grp.forEach(function (g) { if (!g) return; var m = Math.round((g.max || g.hp) * CFG.opK); g.hp = Math.round(g.hp * CFG.opK); g.max = m; }); evw('op:hp:' + b.grp.map(function (g) { return g.hp; }).join('-')); try { if (UI0.render) UI0.render(); } catch (eR) {} } } catch (e) { evw('err:op:' + (e && e.message)); }
      return r; }; } } catch (eU) {}
    if (typeof ambSide === 'function') { var sd0 = ambSide; ambSide = function (q) { if (q && q.ws && inRoom()) return sideOf(q); return sd0.apply(this, arguments); }; }
    if (typeof ambStrike === 'function') { var st0 = ambStrike; ambStrike = function (q, via, sd) {
      if (q && q.ws && inRoom()) { var side = via === 'sneak' ? 'back' : sideOf(q); if (sd === 'front') side = 'front';
        if (side === 'front') { W.wsHeardQ = q; W.wsHeardT = performance.now(); W.hid = null; W.hidT = -9; evw('strike:front:' + q.key + ':' + via); return st0.call(this, q, via, 'front'); }
        evw('strike:back:' + q.key + ':' + via); return st0.call(this, q, via, 'back'); }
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
          if (!more) W.wsOP = 0; setTimeout(afterFight, 60); } } catch (e) { evw('err:back:' + (e && e.message)); } return r; }; }
    try { var EN = root.ENGINE; if (EN && typeof EN.dueJoin === 'function') { var dj0 = EN.dueJoin; EN.dueJoin = function (b) { var r = dj0.apply(this, arguments);
      try { var sto = root.FFF_UI && FFF_UI.ST && FFF_UI.ST.story, c = sto && sto.ctx; if (c && c.wsHeard && !c.wsCalled && b && !b.over && (b.s[0].turns | 0) >= 1 && b.grp.some(function (g) { return g && g.hp > 0; })) callOut(b, c); } catch (e) { evw('err:dj:' + (e && e.message)); }
      return r; }; } } catch (eE) {}
    /* Nails' next debrief: the unseen line (Erik t1421u) */
    try { var NB = root.FFF_TKQ && FFF_TKQ.NB; if (NB && NB.d1 && !NB._ws) { NB._ws = 1; var d1 = NB.d1; Object.defineProperty(NB, 'd1', { configurable: true, enumerable: true, get: function () { if (!WS.unseen()) return d1; var L = d1.slice(); L.splice(2, 0, ['mb2_arcade', 'And Wagashi Row. Nobody saw a thing. Good.']); return L; }, set: function (v) { d1 = v; } }); } } catch (eN) {}
    evw('ready');
  }
  WS.install = install;
  setTimeout(install, 0);
  } catch (eAll) { try { root.__WS_ERR = (eAll && eAll.stack) || String(eAll); ev('world:ws:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
