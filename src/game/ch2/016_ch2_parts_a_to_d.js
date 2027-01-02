/* ================= v5.0 CHAPTER TWO, PART A: KITSUNE-CHUO (the Central District) =================
 * Spliced into world.js by build.js at the CH2 marker. A 5040x4032 night downtown drawn as pure procedural cel
 * (tools/v500/town.js -> assets/world/c2_r*c*.webp tiles + c2_props.webp animated prop atlas), walked as one big
 * interior ('c2_town', 30 px A* grid) so Chapter One's overworld is never touched. Two split hubs:
 *   Kurogane Boxing Gym (west, HQ: quests, Street Intel, card/deck upgrades; NO healing)
 *   Tsukikage Herbal Apothecary (west end of Lantern Alley; healing only; the Ch.2 defeat wake-up room)
 * Everything here runs only while SAVE.chapter === 2 (c2On()). */
var C2W = WD.c2 || null, C2R = { town: 'c2_town', gym: 'c2_gym', clinic: 'c2_clinic' };
LV.dg.c2 = 5;
var C2DROP = { tot: 0.10, com: 0.07, unc: 0.03 }; /* v5.0 (Ernest): adult street foes drop 10% = 7% Common + 3% Uncommon (Ch.1 bullies stay 10% Common); Rares stay boss-tier */
var C2BOUNCER = [3070, 1632], C2PUNK = 'chinpira1', C2CINE2 = 'bouncer', C2_HEAL_LBL = 'Herbal tea\u2026'; /* v6.0: swapped per chapter (ch3.js chUse) */
var C2BOUNCER0 = C2BOUNCER; /* Club Kitsune's door: the Heavy-Guard Bruiser (Ryo-favored); the Street Punk is the Flurry Rusher (Aoi-favored) */
NM.kurogane = 'Genji Kurogane'; PT.kurogane = 'kurogane_fig'; NM.tsukikage = 'Dr. Tsukikage'; PT.tsukikage = 'tsukikage_fig';
NM.chinpira1 = 'Stranger'; PT.chinpira1 = 'chinpira1_fig'; NM.bouncer = 'Black-Suit Bouncer'; PT.bouncer = 'bouncer_fig';
['chinpira1', 'bouncer', 'kurogane', 'tsukikage'].forEach(function (k) { SHC[k + '_walk'] = 8; BW_IDS[k] = 1; });
SHC.chinpira1_run = 8; SHC.chinpira1_swag = 8; SHC.chinpira1_kn = 4; SHC.chinpira1_hurt = 4; SHC.kurogane_idle = 4; SHC.tsukikage_idle = 4;
var C2K = { chinpira1: 1.16, bouncer: 1.18, kurogane: 1.15, tsukikage: 1.06 }; /* adults vs the 17-year-olds (86 px): ~98-102 px */
var CQ = { arrive: 'cq2_arrive', hq: 'cq2_hq', scout: 'cq2_scout', turf: 'cq2_turf', locks: 'cq2_locks' }; /* v6.0: the main-quest ids of the chapter in play (ch3.js swaps them) */
function c2On() { return SAVE.chapter === 2; }
function c2PreLocks() { return !!(c2S().e && c2S().e.called); } /* Genji's one call opens the four medallions. The old turf gauntlet is not a gate. */
function c2S() { var o = dgS('c2'); ['e', 'vm', 'q', 'f'].forEach(function (q) { o[q] = o[q] && typeof o[q] === 'object' ? o[q] : {}; }); return o; }
function c2Room() { var I = W.inside, D = I && INT[I.id]; return D && D.c2 || null; }
function c2Ret() { return [WD.start[0], WD.start[1], 0]; } /* leaving Kitsune-Chuo by train = back at the school gate */
/* ---------- the rooms ---------- */
var C2HUB = {
  gym: { n: 'Kurogane Boxing Gym', w: 1280, h: 960, src: 'world/c2_gym_hq.webp', mus: 'gym', safe: 1,
    open: [[95, 175, 1185, 878], [585, 870, 695, 948]],
    block: [[336, 296, 816, 666], [100, 300, 172, 560], [930, 640, 1150, 740], [130, 700, 330, 780], [838, 168, 892, 262], [930, 330, 990, 376], [1060, 340, 1120, 384]],
    'in': [640, 820, 3], spots: [{ id: 'exit', r: [575, 870, 705, 950], at: [640, 905], face: 0 }, { id: 'genji', r: [690, 660, 790, 770], at: [740, 800], face: 3 },
      { id: 'bench', r: [930, 640, 1150, 740], at: [1040, 775], face: 3 }, { id: 'bag_red', r: [930, 230, 990, 376], at: [960, 415], face: 3, lab: 'Punch Bag' }, { id: 'bag_black', r: [1060, 240, 1120, 384], at: [1090, 420], face: 3, lab: 'Kick Bag' }, /* v5.3: the split bags (practice, not upgrades) */
      { id: 'board', r: [860, 30, 1160, 160], at: [1025, 230], face: 3 }, { id: 'ring', r: [340, 300, 800, 650], at: [570, 690], face: 3, lab: function () { return c2S().e.genji ? 'Spar' : 'Look'; } }, { id: 'cooler', r: [838, 160, 892, 262], at: [865, 300], face: 3 },
      { id: 'couch', r: [130, 700, 330, 780], at: [170, 832], face: 3, lab: 'Sit' }],
    npc: ['kurogane', 740, 740] },
  clinic: { n: 'Tsukikage Herbal Apothecary', w: 1152, h: 864, src: 'world/c2_clinic.webp', mus: 'c2complex', safe: 1,
    open: [[100, 155, 1050, 785], [510, 780, 640, 848]],
    block: [[130, 150, 470, 300], [600, 220, 980, 300], [566, 440, 660, 516], [140, 520, 430, 712], [985, 715, 1045, 775]],
    'in': [575, 735, 3], spots: [{ id: 'exit', r: [500, 790, 650, 850], at: [575, 822], face: 0 }, { id: 'sumire', r: [740, 290, 840, 400], at: [790, 450], face: 3 },
      { id: 'cot', r: [140, 520, 430, 712], at: [470, 620], face: 1 }, { id: 'kettle', r: [566, 400, 660, 516], at: [613, 560], face: 3, lab: 'Brew' },
      { id: 'drawers', r: [130, 20, 470, 300], at: [300, 345], face: 3 }],
    npc: ['tsukikage', 790, 380] } };
/* v5.1: the two grate bridges cross the canal (the water blocks around them), so the Canal Bridge blockade and the south quay are reachable */
function c2Water() { var w = C2W.water, gr = (C2W.ground || []).filter(function (g) { return g[0] === 'grate'; }).map(function (g) { return g[1]; }).sort(function (a, b) { return a[0] - b[0]; }), out = [], x = w[0];
  gr.forEach(function (g) { if (g[0] > x) out.push([x, w[1], g[0], w[3]]); x = Math.max(x, g[2]); }); if (x < w[2]) out.push([x, w[1], w[2], w[3]]); return out.length ? out : [w]; }
function c2Vend() { return (C2W && C2W.vend) || []; }
if (C2W) {
  var c2Blocks = [].concat(C2W.bld.map(function (b) { return b.r; }), [C2W.station, C2W.viaduct], c2Water(), C2W.edges || [], C2W.pblocks || [],
    c2Vend().map(function (v) { return [v[2] - 30, v[3] - 34, v[2] + 30, v[3]]; }));
  var c2Sp = [];
  c2Sp.push({ id: 'c2gym', r: C2W.doors.gym.r, at: C2W.doors.gym.at, face: 3 }); c2Sp.push({ id: 'c2cli', r: C2W.doors.clinic.r, at: C2W.doors.clinic.at, face: 3 });
  c2Sp.push({ id: 'c2sta', r: C2W.doors.station.r, at: C2W.doors.station.at, face: 3 });
  c2Sp.push({ id: 'bouncer', r: [C2BOUNCER[0] - 44, C2BOUNCER[1] - 104, C2BOUNCER[0] + 44, C2BOUNCER[1] + 6], at: [C2BOUNCER[0], C2BOUNCER[1] + 70], face: 3 });
  Object.keys(C2W.locked || {}).forEach(function (k) { var L = C2W.locked[k]; c2Sp.push({ id: 'lk_' + k, r: L.r, at: L.at, face: 0 }); });
  c2Vend().forEach(function (v) { var X = v[2], Y = v[3]; c2Sp.push({ id: 'v_' + v[0], r: [X - 26, Y - 100, X + 26, Y + 6], at: [X, Y + 26], face: 3, vm: v[1] }); });
  INT.c2_town = { id: 'c2_town', n: 'Kitsune-Ch\u016b\u014d', w: C2W.w, h: C2W.h, src: 'world/c2_r0c0.webp', tiles: 1, cell: 30, dg: 'c2', c2: 'town', deep: 1, safe: 0, mus: 'c2complex',
    open: C2W.ground.map(function (g) { return g[1]; }), base: c2Blocks, block: c2Blocks, 'in': [C2W.start[0], C2W.start[1], 3], back: [C2W.start[0], C2W.start[1], 3], spots: c2Sp };
  Object.keys(C2HUB).forEach(function (k) { var H = C2HUB[k];
    INT['c2_' + k] = { id: 'c2_' + k, n: H.n, w: H.w, h: H.h, src: H.src, cell: 15, dg: 'c2', c2: k, deep: 1, safe: 1, mus: H.mus, open: H.open, base: H.block, block: H.block, 'in': H['in'], back: H['in'], spots: H.spots }; });
  ['c2gym', 'c2cli'].forEach(function (d) { TRANS[d] = 1; }); /* walk-in doorways (the station gate asks first) */
  ['c2_town', 'c2_gym', 'c2_clinic'].forEach(function (k) { TAGS_IN[k] = {}; });
}
/* ---------- footsteps: asphalt / sidewalk = concrete, plaza + shotengai tile + Lantern Alley = stone, boardwalk + hubs = wood, bridge grates = gravel ---------- */
var C2SURF = { asph: 'concrete', side: 'concrete', plaza: 'stone', tile: 'stone', stone: 'stone', wood: 'wood', grate: 'gravel' };
function c2Surf(x, y) { var k = c2Room(); if (k === 'gym' || k === 'clinic') return 'wood'; if (C2LM[k]) return C2LM[k].surf; var G = C2W.ground;
  for (var i = G.length - 1; i >= 0; i--) { var r = G[i][1]; if (x >= r[0] && x < r[2] && y >= r[1] && y < r[3]) return C2SURF[G[i][0]] || 'concrete'; } return 'concrete'; }
/* ---------- the tiles + the animated prop atlas ---------- */
function c2Tiles(cw, chh) { var box = document.getElementById('c2tiles'), m = $('#wimap');
  if (!box) { box = document.createElement('div'); box.id = 'c2tiles'; m.insertBefore(box, $('#wisp')); W.ints.push({ el: box }); W.c2t = {}; }
  var T = C2W.tile, TH = C2W.th || T, pad = 360;
  for (var r = 0; r < C2W.rows; r++) for (var c = 0; c < C2W.cols; c++) { var k = r + '_' + c; if (W.c2t[k]) continue;
    if (c * T > W.cam.x + cw + pad || (c + 1) * T < W.cam.x - pad || r * TH > W.cam.y + chh + pad || (r + 1) * TH < W.cam.y - pad) continue;
    var im = new Image(); im.className = 'c2tile'; im.decoding = 'async'; im.style.left = c * T + 'px'; im.style.top = r * TH + 'px'; im.style.width = (T + 1) + 'px'; im.style.height = (TH + 1) + 'px';
    im.onload = function () { this.classList.add('in'); ev('world:c2:tile'); if (W.c2bake) W.c2bake.ok = 0; }; im.src = 'world/' + (C2W.pre || 'c2') + '_r' + r + 'c' + c + '.webp?v=' + BUILD; box.appendChild(im); W.c2t[k] = im; } c2BakeStatic(cw, chh); }
function c2BakeStatic(cw, chh) { /* v6.5.18: screen-space tile cache so the 5040x4032 town map is not one giant composited layer */
  var host = document.getElementById('wv'); if (!host || !C2W || !W.c2t) return;
  var T = C2W.tile, TH = C2W.th || T, S = W.S, dpr = Math.min(1.5, (root.devicePixelRatio || 1));
  var B = W.c2bake;
  if (B && B.ok && B.S === S && W.cam.x >= B.x + 48 && W.cam.y >= B.y + 48 && W.cam.x + cw <= B.x + B.w - 48 && W.cam.y + chh <= B.y + B.h - 48) {
    B.cv.style.transform = 'translate(' + ((B.x - W.cam.x) * S).toFixed(1) + 'px,' + ((B.y - W.cam.y) * S).toFixed(1) + 'px)';
    c2HideTiles(true); return;
  }
  var pad = 280, vx = Math.floor((W.cam.x - pad) / 8) * 8, vy = Math.floor((W.cam.y - pad) / 8) * 8, vw = cw + pad * 2, vh = chh + pad * 2;
  var cssW = Math.ceil(vw * S), cssH = Math.ceil(vh * S);
  var cv = B && B.cv;
  if (!cv) { cv = document.createElement('canvas'); cv.id = 'c2bake'; cv.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:0;'; }
  if (cv.parentNode !== host) host.insertBefore(cv, host.firstChild);
  var bw = Math.ceil(cssW * dpr), bh = Math.ceil(cssH * dpr);
  if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
  cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
  var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cssW, cssH);
  var ready = 1;
  Object.keys(W.c2t).forEach(function (k) {
    var p = k.split('_'), r = +p[0], c = +p[1], im = W.c2t[k], x = c * T, y = r * TH;
    if (x + T < vx || y + TH < vy || x > vx + vw || y > vy + vh) return;
    if (!(im && im.complete && im.naturalWidth)) { ready = 0; return; }
    try { g.drawImage(im, (x - vx) * S, (y - vy) * S, (T + 1) * S, (TH + 1) * S); } catch (eB) { ready = 0; }
  });
  W.c2bake = { cv: cv, x: vx, y: vy, w: vw, h: vh, ok: !!ready, S: S };
  cv.style.transform = 'translate(' + ((vx - W.cam.x) * S).toFixed(1) + 'px,' + ((vy - W.cam.y) * S).toFixed(1) + 'px)';
  W.c2bakeOn = 1; c2HideTiles(true);
}
function c2HideTiles(hide) {
  Object.keys(W.c2t || {}).forEach(function (k) { var im = W.c2t[k]; if (im && im.style.display !== (hide ? 'none' : '')) im.style.display = hide ? 'none' : ''; });
}
function c2CullProps() {
  if (c2CullProps._t && performance.now() - c2CullProps._t < 80) return; c2CullProps._t = performance.now();
  var vw = W.vw / W.S, vh = W.vh / W.S, m = 180, x0 = W.cam.x - m, y0 = W.cam.y - m, x1 = W.cam.x + vw + m, y1 = W.cam.y + vh + m;
  (W.c2pall || []).forEach(function (p) {
    var on = p.x + p.w > x0 && p.x < x1 && p.y + p.h > y0 && p.y < y1;
    if (p.off !== !on) { p.off = !on; p.e.style.visibility = on ? '' : 'hidden'; p.e.style.display = on ? '' : 'none'; }
  });
}
var C2FPS = { tree: 3, lamp: 2.5, gate: 1.6, lstr: 1.4, noren: 3.5, chochin: 2.2, steam: 8, shim: 5, vsign: 1.8, hsign: 1.8 };
function c2Props() { var P = C2W.props, A = P.atlas, src = 'url(world/' + (C2W.pre || 'c2') + '_props.webp?v=' + BUILD + ')', box = document.getElementById('c2tiles'); W.c2p = [];
  P.place.forEach(function (q, i) { var a = A[q[0]]; if (!a) return; var e = document.createElement('i'), md = q[3];
    e.className = 'c2prop' + (md === 'o' ? ' over' : ''); e.dataset.p = q[0]; e.style.width = a[2] + 'px'; e.style.height = a[3] + 'px';
    e.style.left = (q[1] - a[4]) + 'px'; e.style.top = (q[2] - a[5]) + 'px'; e.style.backgroundImage = src; e.style.backgroundSize = P.w + 'px ' + P.h + 'px'; e.style.backgroundPosition = (-a[0]) + 'px ' + (-a[1]) + 'px';
    if (md === 'g' && box) { e.style.zIndex = 1; box.appendChild(e); } else { e.style.zIndex = md === 'o' ? 9000 + Math.round(q[2] / 10) : 100 + Math.round(q[2]); layer.appendChild(e); W.ints.push({ el: e }); }
    if (!W.c2pall) W.c2pall = []; W.c2pall.push({ e: e, x: q[1] - a[4], y: q[2] - a[5], w: a[2], h: a[3] });
    if (a[6] > 1) { var base = q[0].replace(/_\d+$/, ''); W.c2p.push({ e: e, a: a, n: a[6], f: -1, fps: C2FPS[base] || 2, ph: (i * 0.37) % 1 }); } }); ev('world:c2:props:' + P.place.length); }
function c2PropTick() { c2CullProps(); var t = performance.now() / 1000; (W.c2p || []).forEach(function (p) { if (p.e && p.e.style.visibility === 'hidden') return; var f = Math.floor(t * p.fps + p.ph * p.n) % p.n; if (f === p.f) return; p.f = f; p.e.style.backgroundPosition = (-(p.a[0] + f * p.a[2])) + 'px ' + (-p.a[1]) + 'px'; }); }
/* ---------- getting in and around ---------- */
function c2Regrid(id) { var D = INT[id]; if (!D.G) D.G = intGrid(D); }
function c2Go(k, at) { var id = C2R[k], D = INT[id]; if (!D) return; c2Regrid(id); intGo(id, { at: at || D['in'] }); W.inRet = c2Ret();
  var S = c2S(); if (k === 'town' && S.room && S.room !== 'town') c2Respawn(); S.room = k; W.cool = Math.max(W.cool, 1.2); c2Pop(); save(); ev('world:c2:room:' + k); if (typeof helpBannerOff === 'function') helpBannerOff(''); }
function c2Pop() { var k = c2Room(); if (!k) return; var S = c2S(); W.dgF = []; W.dgRelay = null; W.c2n = {}; W.c2p = []; W.c2a = [];
  $('#world').classList.toggle('c2town', k === 'town'); $('#world').classList.add('c2');
  var _oldB = document.getElementById('c2bake'); if (_oldB) _oldB.remove(); W.c2bake = null; W.c2bakeOn = 0;
  if (k === 'town') { W.c2pall = []; camera(true); c2Props(); c2CullProps._t = 0; c2CullProps(); /* relc mem: off-view props are display:none before the first paint, not one tick later */
    c2Vend().forEach(function (v) { var X = v[2], Y = v[3], e = document.createElement('i'), left = c2VmLeft(v[0]);
      e.className = 'wvend in' + (v[1] === 'food' ? ' food' : '') + (left ? '' : ' empty'); e.dataset.lv = v[0]; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = X + 'px'; e.style.top = (Y - 6) + 'px'; e.style.zIndex = 100 + Math.round(Y); layer.appendChild(e); W.ints.push({ el: e }); });
    if (!(typeof ckSt === 'function')) { if (!S.f.punk1) { var p = c2Npc(C2PUNK, C2W.punk[0], C2W.punk[1], Math.PI / 2); p.el.classList.add('foe', 'c2punk'); p.hx = p.x; W.c2n.punk = p; }
    else if (!S.e.punkGone) { var le = lieEl(C2PUNK, C2W.punk[0], C2W.punk[1], C2K[C2PUNK]); if (le) { layer.appendChild(le); W.ints.push({ el: le }); W.c2n.punkLie = le; } } }
    /* GGD-320 (Erik t2371u): the Black-Suit Bouncer now waits just inside Club Kitsune (ckBouncerIn), not on the street door */
    c2Cits(); c2Crews(); /* v5.1 */ }
  else if (C2HUB[k]) { var H = C2HUB[k], n = c2Npc(H.npc[0], H.npc[1], H.npc[2], Math.PI / 2); n.el.dataset.npc = H.npc[0]; W.c2n[k === 'gym' ? 'genji' : 'sumire'] = n; }
  c2PopC(k); /* v5.2: landmarks, vendors */ c2PopD(k); /* v5.3 */ ev('world:dg:pop:' + W.inside.id + ':0'); }
function c2Npc(id, x, y, fa) { var s = intSprite(id + '_map', SPH * (C2K[id] || 1.15), 'c2npc'); s.el.dataset.cel = 1; s.el.dataset.who = id; s.x = x; s.y = y; place(s, 0); waddle(s, 0, fa); return s; }
function c2Enter(k) { if (W.fading) return; var S = c2S(); W.path = []; W.dlg = true; ev('world:c2:enter:' + k);
  intFade(function () { W.dlg = false; c2Go(k); AU.play('door', { gain: 0.55 }); }, function () { c2Arrive(k); }); }
function c2EnsureWalkable(x, y, preferDy) {
  if (typeof okAt !== 'function' || okAt(x, y)) return [x, y];
  var sg = preferDy ? (preferDy > 0 ? 1 : -1) : 1;
  for (var r = 12; r <= 180; r += 12) {
    var pts = [[0, sg * r], [-r, sg * r], [r, sg * r], [-r, 0], [r, 0], [0, -sg * r], [-r, -sg * r], [r, -sg * r]];
    for (var i = 0; i < pts.length; i++) {
      var nx = x + pts[i][0], ny = y + pts[i][1];
      if (okAt(nx, ny)) return [nx, ny];
    }
  }
  try { if (typeof c2Ok === 'function') { var fb = c2Ok(x, y, x, y + sg * 60); if (fb && okAt(fb[0], fb[1])) return fb; } } catch (eOk) {}
  return [x, y];
}
root.c2EnsureWalkable = c2EnsureWalkable;
function c2Out(k) { var d = (k === 'gym' && typeof C2W !== 'undefined' && C2W && C2W.doors && C2W.doors.gym) ? C2W.doors.gym : c2DoorOf(k), o = (d && d.out) || [d.at[0], d.at[1] + 30]; W.dlg = true; ev('world:c2:out:' + k);
  intFade(function () { W.dlg = false; c2Go('town', [o[0], o[1], 0]); AU.play('exit', { gain: 0.5 }); /* EXIT-SFX c2Out */ c2StepOut(d, o); }, function () { c2PendBanner(); /* CH2-PLAYTEST-FIX #3: a held banner lands once the street is revealed */ }); }
/* GGD-347: Aoi's trail runs from where SHE stands to Ryo (never the stock resetTrail column north of Ryo, which pointed back into the door and walked her into the doorway). */
function c2SideTrail() { var r = W.ryo, a = W.aoi; if (!r || !a) return; W.trail = []; for (var i = 0; i <= 20; i++) W.trail.push([a.x + (r.x - a.x) * i / 20, a.y + (r.y - a.y) * i / 20]); }
/* GGD-347: a quest banner earned inside a building (Nails' orders) is held until the leads stand on the street, so the doorway fade cannot swallow it. */
function c2PendBanner(why) { var b = window.__c2PendBanner; if (!b || W.fading || c2Room() !== 'town') return; if (b.flip && why !== 'flip') return; /* GGD-345: Nails' first orders land when Flip heads back in, not at the step-out */ window.__c2PendBanner = null; if (b.flip) setTimeout(function () { try { window.FFF_POPQ && window.FFF_POPQ.front(b[0]); } catch (eF) {} }, 0); /* ahead of any banner still waiting */ try { qBanner(b[0], b[1], b[2]); ev('world:c2:banner:street'); } catch (e) {} }
/* GGD-335: both leads step cleanly off the doorway threshold onto the street, then control returns at once (cut held < 0.8 s, hard failsafe).
 * intGo parks Aoi 54 px BEHIND Ryo (back toward the door arch), which left her standing in the doorway and let Ryo re-trigger it. */
/* GGD-347: Aoi is in the party whenever the leads step out onto the street; any cutscene that left her sprite hidden/faded (arcade briefing -> Flip walk-out) must not carry onto the street. */
function c2AoiShow() { try { var a = W.aoi, e = a && a.el; if (!e || a._stg) return; e.style.visibility = ''; e.style.display = ''; e.style.opacity = '1'; if (getComputedStyle(e).visibility === 'hidden') e.style.visibility = 'visible'; } catch (x) {} }
function c2StepOut(d, o) { try { var r = W.ryo, a = W.aoi; if (!r || !a || c2Room() !== 'town') return; c2AoiShow(); var R = d && d.r, sg = !R || o[1] >= (R[1] + R[3]) / 2 ? 1 : -1, ex = !R ? o[1] : (sg > 0 ? R[3] : R[1]); /* which side of the door the street is on */
    var st = R ? Math.max(24, 44 - sg * (o[1] - ex)) : 40, ty = o[1] + sg * st, tx = o[0]; var ax = tx - 48, ay = ty; /* >= 44 px clear of the door rect, and always a visible 24 px+ step */
    if (typeof okAt === 'function') { for (var i = 0; i < 5 && !okAt(tx, ty); i++) ty -= sg * 10; if (!okAt(tx, ty)) { var rt = c2EnsureWalkable(tx, ty, sg); tx = rt[0]; ty = rt[1]; } ax = tx - 48; ay = ty; var fa = function () { for (var j = 0; j < 5; j++) if (okAt(ax, ay - sg * j * 8)) { ay -= sg * j * 8; return true; } return false; }; if (!fa()) { ax = tx + 48; ay = ty; if (!fa()) { ax = tx - 48; ay = ty - sg * 26; if (!fa()) { var at2 = c2EnsureWalkable(tx - 48, ty, sg); ax = at2[0]; ay = at2[1]; } } } if (!okAt(ax, ay)) { var at3 = c2EnsureWalkable(tx, ty, sg); ax = at3[0]; ay = at3[1]; } }
    /* CH2-PLAYTEST-FIX #3: both leads are placed straight on their final street spots under the black (no walk out of the doorway, so nobody is ever drawn in the door); intFade's doorHold lifts the black only after they are drawn there. Control is back at once. */
    r.x = tx; r.y = ty; r.dir = sg > 0 ? 0 : 3; a.x = ax; a.y = ay; a.dir = r.dir; r.v = 0; r.actMove = 0; a.actMove = 0; place(r, 0); place(a, 0); c2SideTrail(); W.path = []; W.arrive = null; W.cut = false; W.stepOut = 0;
    c2AoiShow(); window.__c2ExitAt = [r.x, r.y, performance.now()]; ev('world:c2:stepout:done'); c2PendBanner(); } catch (e) { W.stepOut = 0; W.cut = false; } }
function c2Arrive(k) { var S = c2S(); if (k === 'gym' && !S.e.gymIn) { S.e.gymIn = 1; save(); if (c2QA() === CQ.arrive) c2QStep(CQ.arrive, 1);
    c2Now(function () { scene(null, C2SC.gymIn, function () { setTimeout(c2GenjiReveal, 250); }); }); } /* v5.3: Genji's sparring reveal flows into genjiMeet */
  if (k === 'clinic' && !S.e.cliIn) { S.e.cliIn = 1; save(); c2Now(function () { c2Sumire(); }); }
  c2LmArrive(k); /* v5.2 */ }
function c2Now(fn) { if (!W.dlg && !W.busy && !W.fading) setTimeout(function () { if (W.dlg) libPend(fn); else fn(); }, 120); else libPend(fn); }
/* ---------- the frame ---------- */
function c2Frame(dt) { var k = c2Room(); if (!k) return; c2MaskTetsu(); c2PropTick(); if (W.libPend && tagsLive() && W.cool <= 0.6) { var p = W.libPend; W.libPend = null; p(); }
  (W.c2a || []).slice().forEach(function (a) { var s = a.s; if (!a._rt) { a._rt = 1; if (!a.straight) { try { var RP = c2Route(s.x, s.y, a.tx, a.ty, s === W.ryo || s === W.aoi); if (RP && RP.length > 1) { a.pts = RP; a.pi = 0; ev('world:c2a:route:' + RP.length); } } catch (eR) {} } } /* CH2-PLAYTEST-FIX #11: path around solids */
    var wx = a.pts ? a.pts[a.pi][0] : a.tx, wy = a.pts ? a.pts[a.pi][1] : a.ty, dx = wx - s.x, dy = wy - s.y, d = Math.hypot(dx, dy), st = (root.FFF_NGSKIP && root.FFF_NGSKIP.ff) ? d : Math.min(d, a.sp * dt);
    if (d < 2 && a.pts && a.pi < a.pts.length - 1) { a.pi++; return; }
    if (d < 2) { W.c2a.splice(W.c2a.indexOf(a), 1); if (sprCull(s, 160)) waddle(s, 0, a.fa != null ? a.fa : Math.atan2(dy, dx)); if (a.done) a.done(); return; }
    s.x += dx / d * st; s.y += dy / d * st; if (sprCull(s, 160)) { place(s, 0); waddle(s, st, Math.atan2(dy, dx)); } });
  if (k === 'town') { var S = c2S(), p = W.c2n && W.c2n.punk;
    if (p && !S.f.punk1 && !W.c2a.length && !W.c2busy) { p.t = (p.t || 0) + dt; var tx = p.hx + Math.sin(p.t * 0.5) * 60, ox = p.x, mv = Math.abs(tx - ox); p.x = tx; if (sprCull(p, 160)) { place(p, 0); waddle(p, mv, tx >= ox ? 0 : Math.PI); }
      var d2 = Math.hypot(W.ryo.x - p.x, W.ryo.y - p.y);
      if (typeof ckSt !== 'function' && d2 < 170 && tagsLive() && W.cool <= 0 && !W.c2busy) { if (c2QA() === CQ.scout || S.e.genji) c2Punk(); else if (!W.c2warn) { W.c2warn = 1; if (typeof sayKey === 'function') sayKey('c2', 'punk_warn'); else toast(C2SC.punkWarn || 'Someone in the Yokoch\u014d sizes you up. Find the gym first.'); } } }
    c2Tense(dt); /* v5.1 */
      if (!c2Frame._ct || performance.now() - c2Frame._ct >= 80) { c2Frame._ct = performance.now();
        Object.keys(W.c2cit || {}).forEach(function (id) { var s = W.c2cit[id]; if (s && s.el) sprCull(s, 160); });
        if (W.c2n) Object.keys(W.c2n).forEach(function (id) { var n = W.c2n[id]; if (n && n.el && n.x != null) sprCull(n, 160); });
      }
    } c2FrameC(dt, k); /* v5.2 */ c2FrameD(dt, k); /* v5.3 */ }
/* ---------- tags + actions ---------- */
function c2Tags(id, D) { var out = [], S = c2S();
  D.spots.forEach(function (s) { if (TRANS[s.id] || s.id === 'exit' || s.id === 'kettle' || (s.id === 'cot' && id === 'clinic') /* v6564-healstyle: the cot stays, no Look (t417) */ || (s.id === 'bench' && typeof chN === 'function' && chN() === 2) || (s.id === 'bouncer' && S.f.bouncer1) || (s.id === 'couch' && W.sit && W.sit.phase)) return; var lab = s.lab ? (typeof s.lab === 'function' ? s.lab() : s.lab) : s.vm ? (s.vm === 'soda' ? 'Get drink' : 'Get food') : s.id === 'genji' || s.id === 'sumire' || s.id === 'bouncer' ? 'Talk' : s.id === 'c2sta' ? 'Station' : /^lk_/.test(s.id) ? 'Look' : s.id === 'bench' ? 'Train' : s.id === 'bag' ? 'Train' : s.id === 'board' ? 'Intel' : s.id === 'cot' ? 'Rest' : 'Look';
    var R = s.vm ? TAG_R.vm : (s.id === 'genji' || s.id === 'sumire' || s.id === 'bouncer') ? 96 : 84;
    out.push({ key: id + ':' + s.id, lab: lab, x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: R, vm: !!s.vm, silent: s.id === 'bouncer' && id === 'c2_town' ? true : undefined /* GGD-385 (Erik, Dec 14, 2026): the Club Kitsune street door never wears a talk bubble; the door still works (OK key + walk-up) */, obj: lab === 'Talk' ? null : s.r, act: { int: s.id, face: s.face, id: 'int:' + s.id } }); });
  c2TagsX(out); /* v5.1 */ c2TagsC(out); /* v5.2 */ return out; }
function c2Sig() { var S = c2S(); return ':c2' + (c2Room() || '') + (S.f.punk1 ? 1 : 0) + (S.f.bouncer1 ? 1 : 0) + (S.e.genji ? 1 : 0) + c2QA() + c2SigX() + c2SigC() + c2SigD(); }
function c2Act(a) { var k = c2Room(); if (!k) return; ev('world:c2:act:' + k + ':' + a); if (c2ActC(k, a)) return; /* v5.2 */ if (c2ActD(k, a)) return; /* v5.3 */
  if (a === 'c2gym') { c2Enter('gym'); return; } if (a === 'c2cli') { c2Enter('clinic'); return; } if (a === 'c2sta') { c2Station(); return; }
  if (a === 'exit') { c2Out(k); return; } if (/^v_/.test(a)) { c2VendAct(a.slice(2)); return; }
  if (/^lk_/.test(a)) { var L = C2W.locked[a.slice(3)]; AU.play('tick'); if (typeof comment === 'function') comment(sayFill(SAY.c2.genji_door, { name: L ? L.n : 'This door' })); else toast((L ? L.n : 'This door') + ': shut. Genji has not called the trail yet.'); return; }
  if (a === 'bouncer') { c2Bouncer(); return; }
  if (a === 'genji') { c2Genji(); return; } if (a === 'sumire') { c2Sumire(); return; }
  if (a === 'bench') { if (typeof chN === 'function' && chN() === 2) return; if (!c2S().e.genji) { scene(null, [['kurogane', 'Hands off my gear until we\u2019ve talked, kid.', { mood: 'neutral' }]]); return; } ev('world:c2:train:' + a); if (root.ENH) { W.dlg = true; root.ENH.openTrain(SAVE, trainOpt()); } else hall('deck'); return; }
  if (a === 'board') { c2Intel(true); return; }
  if (a === 'ring') { scene(null, C2SC.ring); return; } if (a === 'cooler') { scene(null, C2SC.cooler); return; }
  if (a === 'cot') { scene(null, C2SC.cot); return; } if (a === 'kettle') { return; } if (a === 'drawers') { scene(null, C2SC.drawers); return; }
  if (a === 'couch') { if (W.sit && W.sit.phase) return; if (typeof couchRestPrompt === 'function') couchRestPrompt(false); return; }
  if (typeof comment === 'function') comment(SAY.hint.nothing); else toast('Nothing useful.'); }
/* ---------- the two hubs ---------- */
var C2_SEAL_TALK = [
  ['kurogane', 'I can help you evolve your basic moves. Make them hit like they mean it.', { mood: 'neutral' }],
  ['aoi', 'And what does it cost?', { mood: 'neutral' }],
  ['kurogane', 'Once. It unlocks the technique. Further practice costs Spirit Essence.', { mood: 'neutral' }],
  ['kurogane', 'I\u2019m not the last coach. Other trainers are out in the world. They can take your moves further than I will.', { mood: 'neutral' }]
];
function c2Genji() { if (c2Room() !== 'gym') return; var S = c2S(); W.c2busy = 0;
  if (typeof c2RecoverScout === 'function') c2RecoverScout();
  if (S.e.scoutFix && !S.e.scoutTold) { scene(null, c2ReportLines(), function () { S.e.scoutTold = 1; save(); W.dlg = false; }); return; }
  if (!S.e.genji) { c2GenjiReveal(); return; } /* v5.3: the reveal (once), then genjiMeet */
  if (c2QA() === CQ.scout && !c2TetsuKnown()) { scene(null, [['kurogane', 'Don\'t know who\'s leaning on the shops. Tsukikage\'s man in Lantern Alley might.', { mood: 'neutral' }]], function () { W.dlg = false; }); return; }
  if (c2QA() === CQ.scout && c2TetsuKnown() && !S.e.ckGo && !(S.f && S.f.punk1) && !S.e.ckSlip) {
    scene(null, c2ReportLines(), function () { S.e.ckGo = 1; if (c2QA() === CQ.scout && (c2QSt(CQ.scout) | 0) < 2) c2QStep(CQ.scout, 2); save(); if (typeof c2ScoutSync === 'function') c2ScoutSync(); W.dlg = false; }); return; }
  if (!S.e.sealTalk && !SAVE.evoLesson) { ev('world:c2:genji:seal'); scene(null, C2_EVO_TALK, function () { S.e.sealTalk = 1; save(); c2GenjiMenu(); }); return; } /* sun3-sota: no medallion; Genji just offers */
  if (c2QA() === CQ.turf || (c2QA() === CQ.scout && c2TetsuKnown() && ((S.f && S.f.punk1) || S.e.ckSlip) && c2QSt(CQ.scout) >= 3)) { if (typeof c2DigReport === 'function') c2DigReport(); return; }
  if (c2LocksStart()) { scene(null, C2SC.locks); return; } /* v5.2: a save that finished street mark Turf in v5.1 */
  c2GenjiMenu(); /* main menu: Evolve copies, Patch me up, a ready lesson row, Later. */ }
function c2Intel(board) { var S = c2S(), i = S.ii | 0; S.ii = i + 1; save(); var L = C2_INTEL[i % C2_INTEL.length]; ev('world:c2:intel:' + (i % C2_INTEL.length));
  scene(null, board ? [['', '<p class="dim">STREET INTEL \u2014 chalk, Genji\u2019s blocky hand.</p>']].concat(L) : L); }
function c2Sumire(wake) { c2SumireD(wake); } /* v5.3: the tea menu, mugwort bundles and the shop-shakedown briefing (ch2d.js) */
var C2_TEA = 26; /* v5.3 (t1199u): the paid full heal costs more than crafting; c2Wake's cup stays free */
function c2HealAsk(free) { var full = SAVE.hp >= MAXHP, c = free ? 0 : C2_TEA, poor = SAVE.items < c;
  if (full) { scene(null, [['tsukikage', 'Your color\u2019s fine. Off you go. Don\u2019t come back bleeding.', { mood: 'neutral' }]]); return; }
  dialog(ptFace('tsukikage', 'Dr. Tsukikage', IMG.tsukikage_fig) + '<div class="tw"><p class="q">\u201c' + (free ? 'First cup\u2019s on the house. Sit.' : 'Bitter tea and a poultice. Back to full.') + '\u201d</p><p class="vst"><span>HP <b>' + SAVE.hp + '/' + MAXHP + '</b></span><span>' + (free ? 'Free' : 'Cost <b>\u00a5' + c + '</b> \u00b7 you have \u00a5' + SAVE.items) + '</span></p></div>',
    [['Not now', null], [poor ? 'Heal \u00b7 she waves it off' : 'Drink the tea' + (c ? ' \u00b7 \u00a5' + c : ''), function () { c2Heal(poor ? 0 : c); }, 'hot']]); $('#wdlg').classList.add('scene'); ptLift(); }
function c2Heal(cost) { var h0 = SAVE.hp; SAVE.items = Math.max(0, SAVE.items - (cost | 0)); save(); hud(); if (cost) try { bumpItems(); } catch (eBi) {} ev('world:c2:heal:' + cost);
  W.busy = true; W.path = []; var o = $('#wrest'), rs = 2.6; o.style.setProperty('--rt', rs + 's'); o.className = 'on act tea'; var b = o.querySelector('b'); if (b) b.textContent = C2_HEAL_LBL;
  if (!o.querySelector('.c2cup')) o.insertAdjacentHTML('afterbegin', '<div class="c2cup" aria-hidden="true"><i></i><i></i><i></i><svg viewBox="0 0 120 90"><path d="M18 30h72l-8 44a10 10 0 0 1-10 8H36a10 10 0 0 1-10-8z" fill="#3f6a4a" stroke="#14110d" stroke-width="4"/><path d="M24 36h60l-2 10H26z" fill="#9bc07a"/><path d="M90 40c18 0 18 24 0 24" fill="none" stroke="#14110d" stroke-width="5"/><path d="M28 30h52" stroke="#d8f0b8" stroke-width="3"/></svg></div>');
  try { AU.play('heal', { gain: 0.5 }); } catch (eA) {} try { actPlay('eat', W.ryo); } catch (eE) {}
  restFinishArm(o, (root.FFF_REST_MS || rs * 1000), function () { o.className = ''; var cp = o.querySelector('.c2cup'); if (cp) cp.remove(); if (b) b.innerHTML = 'Resting at the nurse\u2019s office\u2026'; SAVE.hp = MAXHP; save(); hud(); var e = $('#wstat'); if (e) { e.classList.remove('heal'); void e.offsetWidth; e.classList.add('heal'); } W.busy = false; W.cool = Math.max(W.cool, 2);
    try { AU.play('pl_heal'); } catch (e1) {} if (typeof vitFlo === 'function') vitFlo('hp', MAXHP - h0); ev('world:c2:heal:done');
    var S = c2S(), r = C2_TEA_LINES[(S.ti = ((S.ti | 0) + 1)) % C2_TEA_LINES.length]; (root.FFF_NATIVE_TO || setTimeout)(function () { scene(null, r); }, 500); }); }
/* ---------- losing in Kitsune-Chuo: Aoi hauls you to the apothecary cot ---------- */
function c2Wake() { c2GymWake(); }
/* Knockout from Chapter 2 on: Genji's gym, the same HP floor the Chapter 1 nurse wake already applied. No spirit refill and no free tea. */
function c2GymWake() { ev('world:c2:wake:gym'); c2Go('gym', [640, 780, 3]); W.cool = Math.max(W.cool, 1.5);
  setTimeout(function () { scene(null, C2SC.gymWake, function () { W.dlg = false; ev('world:c2:wake:gym:end'); if (typeof c2AfterKo === 'function') c2AfterKo(); }); }, 350); }
function c2Back(win, st) { var c = st && st.ctx, S = c2S(); if (!c || c.dg !== 'c2') return; c2BackX(win, st); /* v5.1 */ if (c.c2lm) c2LmBack(win, st); /* v5.2 */
  if (c.dgk === 'punk1') { W.c2busy = 0; var p = W.c2n && W.c2n.punk;
    if (win && !st.escaped) { if (p) { p.el.classList.add('out'); setTimeout(function () { p.el.remove(); }, 500); W.c2n.punk = null; }
      var le = lieEl(C2PUNK, p ? p.x : C2W.punk[0], p ? p.y : C2W.punk[1], C2K[C2PUNK]); if (le) { layer.appendChild(le); W.ints.push({ el: le }); }
      setTimeout(function () { scene(null, typeof c2PunkDown === 'function' ? c2PunkDown() : C2SC.punkDown, function () { if (c2QA() === CQ.scout) c2QStep(CQ.scout, 1); }); }, 900); }
    else if (p) { p.x = p.hx; place(p, 0); } }
  if (c.dgk === 'bouncer1' && win && !st.escaped) { if (typeof ckBouncerWon === 'function') ckBouncerWon(); else { var Sbn = c2S(); Sbn.f.bouncer1 = 1; save(); } } }
function c2Bouncer() { var S = c2S(); if (S.f.bouncer1) { if (typeof sayKey === 'function') sayKey('c2', 'bouncer_gone'); else toast('Club Kitsune\u2019s door hangs open. Nobody\u2019s guarding it now.'); return; }
  if (!S.e.genji) { scene(null, [['bouncer', 'Club\u2019s closed to schoolkids. Walk on.', { mood: 'neutral' }]]); return; }
  scene(null, C2SC.bouncer, function () { dialog('<b>Black-Suit Bouncer</b><p>A Heavy-Guard Bruiser: his Guard soaks normal hits. Ryo\u2019s Guard Breakers (Pierce) smash through.</p>', [['Walk away', null], ['Push past him', function () { ev('world:c2:bouncer:fight'); var bz = W.c2n && W.c2n.bouncer; if (bz) c2Rush(bz, function () { (W.fwRafNext = 1, ev('world:basewalk:charge:bouncer'), fight(['bouncer'], false, { dg: 'c2', dgk: 'bouncer1', charge: [bz], ruT: bz, fastWalk: 1 }), W.fwRafNext = 0); }); else fight(['bouncer'], false, { dg: 'c2', dgk: 'bouncer1' }); }, 'hot']], 'bouncer_fig', { versus: 1, name: 'Black-Suit Bouncer' }); }); }
/* ---------- the station gate: ride back to Kitsune Ridge ---------- */
function c2Station() { dialog('<b>Central Station \u00b7 Gate 3</b><p>Ride the Kitsune line back to <b>Kitsune Ridge</b> (Chapter One, free roam)? Cards, Bond, Essence, yen, gear and sodas come with you. Come back any time from <b>Menu \u203a Journal</b>.</p>',
  [['Stay', null], ['Ride back', function () { c2Leave(); }, 'hot']]); }
function c2Leave() { ev('world:c2:leave'); SAVE.chapter = 1; SAVE.qa = ''; W.dlg = true; fadeBlack(function () { W.dlg = false; intExit(true); $('#world').classList.remove('c2', 'c2town'); W.inRet = null; camera(true); save(); AU.music(wTrack()); toast('Back at Kitsune Ridge Academy.'); }); }
/* ---------- quests (state lives in SAVE.dg.c2.q / .qa, mirrored into SAVE.qs / qa for the Journal) ---------- */
var C2Q = {
  cq2_arrive: { n: 'Downtown Arrival', steps: ['Find Kurogane Boxing Gym (west, down Gym Lane)', 'Meet Genji Kurogane'] },
  cq2_hq: { n: 'Two Doors, Two Jobs', steps: ['Visit Tsukikage Herbal Apothecary (west end of Lantern Alley)', 'Meet Dr. Sumire Tsukikage'] },
  cq2_scout: { n: 'Find out who\u2019s shaking down the shops', steps: ['Talk to Taro on the Lantern Alley boardwalk', 'Get Taro to talk', 'Follow what Taro knows', 'Report back to Genji Kurogane'] } };
function c2TetsuKnown() { try { var e = c2S().e; return !!(e && (e.informant || e.ckNamed)); } catch (err) { return false; } }
function c2PunkDealt() { var S = c2S(); if (!S) return false; if (S.f && S.f.punk1) return true; if (S.e && S.e.ckSlip) return true; if (S.ck && S.ck.f && S.ck.f.ck6) return true; return false; }
/* GGD-380: the old Punk Tetsu / Club Kitsune opening lead is gone (canon: Ban, then Taro's "Four bosses. Four corners."). Taro's live lines are the c2s layer's; these base versions only back the V640 dev hook and non-Ch2 calls. */
function c2InformantLines() { return []; }
function c2TellFC() { var bp = typeof c2Path === 'function' ? c2Path() : 'balanced';
  if (bp === 'fierce') return [['ryo', '{fast}Ban. Figures.{/fast} Guy hands out medallions like flyers.', { mood: 'neutral' }], ['aoi', '{fast}And we walk into four crews blind?{/fast} Genji hears this first.', { mood: 'neutral' }], ['ryo', 'Tch. Fine. Gym first.', { mood: 'neutral' }]];
  if (bp === 'strategic') return [['aoi', 'Four bosses. Four medallions. One coat behind all of them. That\u2019s a trail.', { mood: 'neutral' }], ['ryo', 'So the old man hears it first. He knows these streets.', { mood: 'neutral' }], ['aoi', 'Then he hears it before we do anything.', { mood: 'neutral' }]];
  return [['ryo', 'Four corners, and Ban\u2019s prints on every one.', { mood: 'neutral' }], ['aoi', 'And we just got here. Rush it and the shops pay for it.', { mood: 'neutral' }], ['ryo', 'Then Genji first. Fast.', { mood: 'neutral' }]]; }
function c2TellLines() { return c2TellFC(); }
function c2ReportLines() { return [['ryo', 'Four bosses. The man in the gray coat visited each one.', { mood: 'neutral' }], ['kurogane', '{slow}Ban.{/slow}{p} Then he knows whose hands they came through.', { mood: 'neutral' }], ['kurogane', 'Take the four medallions and you take his trail.', { mood: 'neutral' }]]; }
/* A live save closed the scout into Genji Digs the moment he heard the name. Punk is still ahead, so the lead comes back onto the club step. */
function c2RecoverScout() { var S = c2S(); if (!S || c2PunkDealt()) return false; if (S.qa !== 'cq2_dig' || (S.q.cq2_scout | 0) !== 9) return false;
  S.e.informant = 1; S.e.ckNamed = 1; S.e.ckGo = 1; S.e.scoutFix = 1; S.qa = 'cq2_scout'; S.q.cq2_scout = 2; delete S.q.cq2_dig;
  var started = false; if (S.sq) Object.keys(S.sq).forEach(function (id) { if (S.sq[id] && (S.sq[id].st | 0) >= 2) started = true; }); if (!started) S.e.roam = 0;
  c2QSync(); if (SAVE.qs) delete SAVE.qs.cq2_dig; ev('world:c2:scout:recover'); try { if (typeof sayKey === 'function') sayKey('c2', 'kitsune_lead'); else toast('The lead is Club Kitsune. Punk is still in the back office.'); } catch (e) {} return true; }
var C2_SCOUT_AFTER = { n: 'Stop Punk Tetsu', steps: ['Talk to Taro on the Lantern Alley boardwalk', 'Tell Genji about Punk Tetsu', 'Find Punk Tetsu in Club Kitsune\u2019s back office', 'Report back to Genji Kurogane'] };
var C2_SCOUT_BEFORE = { n: 'Find out who\u2019s shaking down the shops', steps: ['Talk to Taro on the Lantern Alley boardwalk', 'Get Taro to talk', 'Follow what Taro knows', 'Report back to Genji Kurogane'] };
function c2ScoutMigrate() { var S = c2S(); if (!S || S.qa !== 'cq2_scout') return; var id = 'cq2_scout', st = S.q[id] | 0; if (st >= 9) return; var named = c2TetsuKnown(), club = !!(S.e.ckSlip || (S.f && S.f.punk1)), next = st;
  if (!named) { if (st > 0 && !club) next = 0; }
  else if (club) { S.e.ckGo = 1; if (st < 3) next = 3; }
  else if (!S.e.ckGo) next = 1;
  else if (st < 2) next = 2;
  if (next !== st) { S.q[id] = next; c2QSync(); } }
function c2ScoutSync() { if (typeof chN === 'function' && chN() !== 2) return; c2RecoverScout(); c2ScoutMigrate(); var d = C2Q.cq2_scout; if (!d) return; var src = c2TetsuKnown() ? C2_SCOUT_AFTER : C2_SCOUT_BEFORE; d.n = src.n; var i; for (i = 0; i < src.steps.length; i++) d.steps[i] = src.steps[i]; }
function c2MaskTetsu() { if (typeof chN === 'function' && chN() !== 2) return; var nm = c2TetsuKnown() ? 'Street Punk Tetsu' : 'Stranger'; NM.chinpira1 = nm; try { var CH = root.ENGINE && root.ENGINE.chars && root.ENGINE.chars(); if (CH && CH.chinpira1) CH.chinpira1.name = nm; if (CH && CH.chinpira1g) CH.chinpira1g.name = nm; } catch (err) {} }
var C2QLOC = { cq2_arrive: ['gym', 'Kurogane Boxing Gym \u00b7 Gym Lane (west)'], cq2_hq: ['clinic', 'Lantern Alley \u00b7 Tsukikage Herbal Apothecary (west end)'], cq2_scout: ['informant', 'Lantern Alley \u00b7 Taro on the canal boardwalk', { mood: 'neutral' }] };
function c2QA() { return c2S().qa || ''; }
function c2QSt(id) { return c2S().q[id] | 0; }
function c2QSync() { SAVE.qs = SAVE.qs || {}; CHAIN.forEach(function (id) { SAVE.qs['q_' + id] = 9; }); SAVE.qs.q_gouki = 9; var S = c2S(); Object.keys(S.q).forEach(function (k) { SAVE.qs[k] = S.q[k]; }); SAVE.qa = S.qa || ''; SAVE.saved = SAVE.saved || []; }
function c2QStart(id, quiet) { var S = c2S(); S.qa = id; S.q[id] = 0; c2QSync(); qStart(id, quiet); }
function c2QStep(id, st) { var S = c2S(); if (S.qa !== id || (S.q[id] | 0) >= st) return; S.q[id] = st; c2QSync(); qStep(id, st); }
function c2QDone(id, quiet) { var S = c2S(); if (S.qa !== id) return; S.q[id] = 9; S.qa = ''; c2QSync(); c2RefreshCycle('quest:' + id); SAVE.qa = id; SAVE.qs[id] = (SAVE.qs[id] | 0); qDoneNow(quiet); }
/* GGD-415: a quest with no marker of its own gets the place its current step (as the card shows it) or its Map line names, never the Clinic door.
 * [pattern, door keys or function -> [x, y], marker label, map line] — most specific first. */
var C2PLACE = [
  [/Ramen Kitsuneya|Tetsuo/, ['ramen', 'j6_ramen'], 'Ramen Kitsuneya', 'Neon Strip \u00b7 Ramen Kitsuneya'],
  [/Izakaya Tanuki/, ['izak', 'j6_izak'], 'Izakaya Tanuki', 'Neon Strip \u00b7 Izakaya Tanuki'],
  [/Kissa Gekko|Gekko/, ['gekko'], 'Kissa Gekko', 'Lantern Alley \u00b7 Kissa Gekko (the coffee shop)'],
  [/Kitsune Udon|lookouts/, ['udon', 'nq_udon', 'gsudon'], 'Kitsune Udon', 'Kitsune-Ch\u016b\u014d \u00b7 the Kitsune Udon corner'],
  [/east canal bridge|night freight/i, ['msbridge'], 'East Canal Bridge', 'Kitsune-Ch\u016b\u014d \u00b7 the East Canal Bridge'],
  [/Minato/, ['msminato', 'mina', 'nq_mina'], 'Minato-s\u014d', 'Kitsune-Ch\u016b\u014d \u00b7 Minato-s\u014d Street'],
  [/Depot Approach/i, ['msapproach'], 'Depot approach', 'Kitsune-Ch\u016b\u014d \u00b7 the depot approach by the freight depot'],
  [/Funayado|boat house/i, ['boat', 'nq_boat'], 'Funayado', 'Kitsune-Ch\u016b\u014d \u00b7 Funayado, the boat house on the south quay'],
  [/South Quay/i, ['msquay'], 'South Quay', 'Kitsune-Ch\u016b\u014d \u00b7 the South Quay'],
  [/garage|dispatcher/i, ['gar', 'nq_gar'], 'Quay garage', 'Kitsune-Ch\u016b\u014d \u00b7 the quay garage'],
  [/depot yard|yard door|lift shutter|Freight Depot|freight yards/i, ['dyard', 'depot'], 'Depot yard', 'Kitsune-Ch\u016b\u014d \u00b7 the Subway Freight Depot yard'],
  [/Ch\u016b\u014d-d\u014dri|Chuo-dori/, ['jschuo'], 'Ch\u016b\u014d-d\u014dri', 'Kitsune-Ch\u016b\u014d \u00b7 Ch\u016b\u014d-d\u014dri East'],
  [/East Side Street/i, ['jseside'], 'East side street', 'Kitsune-Ch\u016b\u014d \u00b7 the east side street'],
  [/North-East Blocks/i, ['jsneblk'], 'North-east blocks', 'Kitsune-Ch\u016b\u014d \u00b7 the north-east blocks'],
  [/Neon Strip/i, ['jsstrip'], 'Neon Strip', 'Kitsune-Ch\u016b\u014d \u00b7 the Neon Strip'],
  [/card room|Game Center/, ['game', 'gamectr'], 'Neon Game Center', 'Kitsune-Ch\u016b\u014d \u00b7 the Neon Game Center'],
  [/Club Kitsune|Punk Tetsu|back-door guard|back office/, function () { return typeof C2BOUNCER !== 'undefined' ? [C2BOUNCER[0], C2BOUNCER[1] + 150] : null; }, 'Club Kitsune', 'Club Kitsune (neon fox sign) \u00b7 the back door'],
  [/Hotel Row|Kitsune Hotel/, ['hotel', 'gshotel', 'nq_hotel'], 'Kitsune Hotel', 'Hotel Row \u00b7 Kitsune Hotel'],
  [/West Side Street/i, ['gswest'], 'West side street', 'Kitsune-Ch\u016b\u014d \u00b7 the west side street'],
  [/West Wall/i, ['gswall'], 'West wall', 'Station plaza \u00b7 the west wall'],
  [/Bath Row/, ['gsbath'], 'Bath Row', 'Kitsune-no-Yu \u00b7 Bath Row'],
  [/Kitsune-no-Yu|bathhouse|boiler room|Tome-baa|Hirata|PA system|blue lamp/, ['sento'], 'Kitsune-no-Yu', 'Station \u00b7 Kitsune-no-Yu (the bathhouse)'],
  [/Wagashi/, ['waga', 'nq_waga', 'ws_row'], 'Wagashi row', 'Kitsune-Ch\u016b\u014d \u00b7 Wagashi row'],
  [/Ginko|Sh\u014dtengai|toll booth|Nails|the Hold/, ['arcade'], 'Ginko Arcade', 'Ginko Sh\u014dtengai Arcade']
];
function c2PlaceAt(P) { if (typeof P[1] === 'function') return P[1]();
  for (var i = 0; i < P[1].length; i++) { var k = P[1][i], d = null;
    try { d = typeof c2DoorOf === 'function' ? c2DoorOf(k) : null; } catch (e) { d = null; }
    if (d && d.at && !(k !== 'clinic' && C2W.doors.clinic && d.at === C2W.doors.clinic.at)) return d.at;
    if (C2W.doors[k] && C2W.doors[k].at) return C2W.doors[k].at; }
  return null; }
function c2PlacePin(id, st, L) { var d = C2Q[id], step = d && d.steps && d.steps.length ? d.steps[Math.min(st | 0, d.steps.length - 1)] : '';
  try { if (window.FFF_BG3J && FFF_BG3J.lab) step = FFF_BG3J.lab(step, id); } catch (e) {}
  var texts = [String(step || ''), String(L && L[1] || '')];
  for (var i = 0; i < texts.length; i++) for (var j = 0; j < C2PLACE.length; j++) { var P = C2PLACE[j]; if (!P[0].test(texts[i])) continue;
    var at = c2PlaceAt(P); if (at) return { room: 'town', x: at[0], y: at[1] - 80, lab: P[2], loc: P[3] }; }
  return null; }
function c2QT() { var S = c2S(), id = S.qa; if (!id) return null; var st = S.q[id] | 0, L = C2QLOC[id], d = C2Q[id], tgt;
  if (id === CQ.turf) { var tn = C2TURF.filter(function (t) { return !S.e['turf_' + t]; })[0], tc = tn && C2CREW.find(function (c) { return c.turf === tn; });
    tgt = tc ? { room: 'town', x: tc.at[0], y: tc.at[1] - 70, lab: tc.turf === 'neon' ? 'Suit wall' : tc.turf === 'bridge' ? 'Blockade' : 'Ambush', loc: tc.z + ' \u00b7 ' + tc.n } : !S.e.talis ? { room: 'town', x: C2TALIS[0], y: C2TALIS[1] - 60, lab: 'Talisman', loc: 'Canal Bridge (east) \u00b7 Cracked Gray Talisman' } : { room: 'gym', x: 740, y: 700, lab: 'Genji', loc: 'Kurogane Boxing Gym \u00b7 Genji' }; }
  else if (id === CQ.locks) tgt = c2LocksT();
  else if (id === CQ.scout) {
    c2ScoutSync();
    var known = c2TetsuKnown();
    if (st >= 3) tgt = { room: 'gym', x: 740, y: 700, lab: 'Genji', loc: 'Kurogane Boxing Gym \u00b7 Genji' };
    else if (known && S.e.ckGo && st >= 2) tgt = { room: 'town', x: C2BOUNCER[0], y: C2BOUNCER[1] + 70, lab: 'Punk Tetsu', loc: 'Club Kitsune \u00b7 Punk Tetsu\u2019s back office' };
    else if (known) tgt = { room: 'gym', x: 740, y: 700, lab: 'Genji', loc: 'Kurogane Boxing Gym \u00b7 tell Genji' };
    else tgt = { room: 'town', x: 4352, y: 3272, lab: 'Taro', loc: 'Lantern Alley \u00b7 Taro on the canal boardwalk' };
  }
  else if (L[0] === 'punk') tgt = { room: 'town', x: C2W.punk[0], y: C2W.punk[1] - 70, lab: 'Punk', loc: L[1] };
  else if (L[0] === 'gym') tgt = st >= 1 ? { room: 'gym', x: 740, y: 700, lab: 'Genji', loc: 'Kurogane Boxing Gym \u00b7 Genji' } : { room: 'town', x: C2W.doors.gym.at[0], y: C2W.doors.gym.at[1] - 80, lab: 'Gym', loc: L[1] };
  else tgt = c2PlacePin(id, st, L) || { room: 'town', x: C2W.doors.clinic.at[0], y: C2W.doors.clinic.at[1] - 80, lab: 'Clinic', loc: L[1] };
  return { qid: id, kind: 'main', lab: tgt.lab, x: tgt.x, y: tgt.y, dg: 'c2', c2: tgt.room, rooms: [], loc: tgt.loc, n: d.n }; }
function c2QDetail(id, o) { if (typeof c2RecoverScout === 'function') c2RecoverScout(); if (id === CQ.scout) c2ScoutSync(); var d = C2Q[id], S = c2S(), st = S.q[id], active = S.qa === id, tm = active ? c2QT() : null; if (!d) return null;
  o.n = d.n; o.giver = id === CQ.hq || id === CQ.scout || id === CQ.turf || id === CQ.locks ? C2_GIVER : 'Aoi Hayase';
  o.reward = /^cq2_/.test(id) && typeof rewardMain === 'function' ? rewardMain(id) : QREW.band + ' Bandages (yen if your bag is full) \u00b7 Bond XP'; /* c2gauze: the real Ch2 pay (Bond XP; herbs after the Kampo lesson) */ o.steps = d.steps.map(function (lab, i) { return [lab, st === 9 || (id === CQ.turf && i < 3 ? !!S.e['turf_' + C2TURF[i]] : id === CQ.locks && i < C2LMK.length ? !!S.e['seal_' + C2LMK[i]] : active && i < (st | 0))]; });
  o.prog = st === 9 ? 'Completed.' : active ? (id === CQ.turf && (st | 0) < 3 ? (st | 0) + ' / 3 turfs broken \u2014 next: ' + tm.loc : id === CQ.locks && (st | 0) < C2LMK.length ? c2Seals() + ' / ' + C2LMK.length + ' medallions broken \u2014 next: ' + tm.loc : 'Step ' + ((st | 0) + 1) + ' / ' + d.steps.length + ' \u2014 ' + d.steps[st | 0]) : 'Not started.';
  o.loc = tm ? tm.loc : C2QLOC[id][1]; o.canTrack = !!active; o.off = qIsOff(id); o.status = st === 9 ? 'done' : active ? (o.off ? 'off' : 'on') : 'lock'; return o; }
/* ---------- the Ch.2 map (plain map, pulsing pings only) + hub floor plans ---------- */
function c2MapBossLm(t) { /* v6.7.16: resolve Ch2 map main-quest ping to an unbeaten boss landmark for the skewed boss map tag */
  try {
    if (!t || t.kind !== 'main' || typeof C2LM !== 'object') return null;
    var lm = null;
    if (t.c2 && C2LM[t.c2]) lm = t.c2;
    else if (t.c2 === 'town') {
      var ks = Object.keys(C2LM);
      for (var i = 0; i < ks.length; i++) {
        var k = ks[i], L = C2LM[k], d = typeof c2DoorOf === 'function' ? c2DoorOf(k) : null;
        if (d && d.at && (Math.hypot(t.x - d.at[0], t.y - (d.at[1] - 80)) < 170 || Math.hypot(t.x - d.at[0], t.y - d.at[1]) < 170)) { lm = k; break; }
        if (t.loc && L && L.n && t.loc.indexOf(L.n) >= 0) { lm = k; break; }
      }
    }
    if (!lm || !C2LM[lm] || !C2LM[lm].boss) return null;
    if (SAVE && SAVE.mb && SAVE.mb[C2LM[lm].boss]) return null;
    if (lm === 'arcade' && typeof bdhNailsArcadeQuiet === 'function' && bdhNailsArcadeQuiet()) return null;
    return lm;
  } catch (eM) { return null; }
}
function c2Ping(t, X, Y) { var loud = typeof v640PingLoud === 'function' ? v640PingLoud(t) : true; if (loud) setTimeout(function () { ev('world:ping:map:' + t.qid); }, 0);
  var lm = c2MapBossLm(t);
  if (lm) {
    var bl = typeof bdhBossLv === 'function' ? bdhBossLv(lm) : 6, rec = Math.max(1, bl - 1);
    var bmx = X > 62 ? '-49%' : X < 26 ? '-12%' : '-50%';
    if (X > 76) bmx = '-78%';
    return '<i class="mk ' + (loud ? 'ping' : 'quiet') + ' main bmt-mk" data-q="' + t.qid + '" data-bm-lm="' + lm + '" style="left:' + X.toFixed(2) + '%;top:' + Y.toFixed(2) + '%"><b></b><div class="bmt362" style="--bmx:' + bmx + '"><div class="plate"><span>Next: ' + t.lab + '</span></div><div class="rec"><span>Rec. Lv ' + rec + '</span></div></div></i>';
  }
  return '<i class="mk ' + (loud ? 'ping' : 'quiet') + ' ' + (t.kind === 'main' ? 'main' : 'side') + '" data-q="' + t.qid + '" style="left:' + X.toFixed(2) + '%;top:' + Y.toFixed(2) + '%"><b></b><span>' + (t.kind === 'main' ? 'Next: ' : 'Side: ') + t.lab + '</span></i>'; }
function c2Map() { var k = c2Room(), T = pingOn() ? c2Targets(true) : [], t = T[0], on = !!t;
  if ((C2HUB[k] || C2LM[k]) && c2PlanOk()) { var H = C2HUB[k] || Object.assign({ w: 1280, h: 960 }, C2LM[k], INT['c2_' + k]), h = '<div class="pmap c2plan"><svg viewBox="0 0 ' + H.w + ' ' + H.h + '" preserveAspectRatio="xMidYMid meet" aria-label="' + H.n + ' floor plan">' + (k === 'arcade' ? H.open : [H.open[0]]).map(function (o) { return '<rect class="fl" x="' + o[0] + '" y="' + o[1] + '" width="' + (o[2] - o[0]) + '" height="' + (o[3] - o[1]) + '" rx="10"/>'; }).join('');
    H.block.forEach(function (r) { h += '<rect class="ob" x="' + r[0] + '" y="' + r[1] + '" width="' + (r[2] - r[0]) + '" height="' + (r[3] - r[1]) + '" rx="6"/>'; });
    H.spots.forEach(function (s) { if (s.id === 'exit') h += '<rect class="ex" x="' + s.r[0] + '" y="' + (H.h - 70) + '" width="' + (s.r[2] - s.r[0]) + '" height="40" rx="8"/>'; else if (!(s.id === 'bench' && typeof chN === 'function' && chN() === 2)) h += '<text x="' + ((s.r[0] + s.r[2]) / 2) + '" y="' + Math.max(60, (s.r[1] + s.r[3]) / 2) + '">' + (C2_PLAN_N[s.id] || '') + '</text>'; });
    h += '<circle class="you" cx="' + Math.round(W.ryo.x) + '" cy="' + Math.round(W.ryo.y) + '" r="26"/></svg>';
    T.forEach(function (q) { if (q.c2 === k) h += c2Ping(q, q.x / H.w * 100, q.y / H.h * 100); });
    return h + '</div><p class="pnote">' + H.n + (k === 'gym' ? (typeof chN === 'function' && chN() === 2 ? ' \u00b7 HQ: quests and the ring. No healing.' : ' \u00b7 HQ: quests and the bench. No healing.') : k === 'clinic' ? ' \u00b7 Healing only. Tea\u2019s always on.' : ' \u00b7 ' + H.note) + ' Leave by the front door.</p>'; }
  var h2 = '<div class="pmap c2map"><img alt="Kitsune-Chuo map" src="' + IMG.c2_map + '">';
  h2 += c2Pins();
  T.forEach(function (q) { var tx = q.x, ty = q.y; if (q.c2 !== 'town') { var dr = c2DoorOf(q.c2); tx = dr.at[0]; ty = dr.at[1] - 80; } h2 += c2Ping(q, tx / C2W.w * 100, ty / C2W.h * 100); }); /* v5.1: gold Main + cyan Side at once */
  var yx = W.ryo.x, yy = W.ryo.y; if (k !== 'town') { var d2 = c2DoorOf(k); yx = d2.at[0]; yy = d2.at[1]; }
  h2 += '<i class="mk you" style="left:' + (yx / C2W.w * 100).toFixed(2) + '%;top:' + (yy / C2W.h * 100).toFixed(2) + '%"><span>You</span></i>';
  return h2 + '</div><p class="c2leg"><i class="you"></i>You<i class="pin"></i>Walk<i class="lock"></i>Locked<i class="main"></i>Main<i class="side"></i>Side</p><p class="pnote">Tap a place to walk there. Depot and Central Tower stay locked until the story opens them.' + (SAVE.hp <= MAXHP * 0.5 ? ' <b>Hurt? Dr. Tsukikage heals.</b>' : '') + '</p>'; }
function c2Pin(id, lab, x, y, lock) {
  var left = (x / C2W.w * 100).toFixed(2), top = (y / C2W.h * 100).toFixed(2);
  return '<button type="button" class="mk c2pin' + (lock ? ' lock' : '') + '" data-k="' + id + '" style="left:' + left + '%;top:' + top + '%"' +
    (lock ? ' data-lock="1" aria-disabled="true"' : ' data-x="' + Math.round(x) + '" data-y="' + Math.round(y) + '"') + '><i></i><span>' + lab + (lock ? ' \u00b7 Locked' : '') + '</span></button>';
}
function c2Pins() {
  var D = C2W.doors, Lk = C2W.locked || {}, depot = typeof c2LmOpen === 'function' && !c2LmOpen('depot'), tower = typeof c2LmOpen === 'function' && !c2LmOpen('roof');
  var st = D.station, pins = [
    ['gym', 'Gym', D.gym.at[0], D.gym.at[1], false],
    ['clinic', 'Clinic', D.clinic.at[0], D.clinic.at[1], false],
    ['arcade', 'Arcade', D.arcade.at[0], D.arcade.at[1], false],
    ['game', 'Game Center', D.gamectr.at[0], D.gamectr.at[1], false],
    ['bath', 'Bath', D.sento.at[0], D.sento.at[1], false],
    ['station', 'Station', st.at[0], st.at[1], false],
  ];
  if (Lk.depot) pins.push(['depot', 'Depot', Lk.depot.at[0], Lk.depot.at[1], depot]);
  if (Lk.tower) pins.push(['tower', 'Central Tower', Lk.tower.at[0], Lk.tower.at[1], tower]);
  if (typeof C2SQ_IDS !== 'undefined') { var seen = {}, names = { npc_clerk: 'Sh\u014dtengai', npc_attendant: 'Neon', npc_courier: 'Lantern', npc_ramen: 'Canal' };
    C2SQ_IDS.forEach(function (id) { var Q = C2SQ[id]; if (!Q.starter || seen[Q.who]) return; seen[Q.who] = 1; pins.push([Q.who, names[Q.who] || 'Crew', Q.at[0], Q.at[1], false]); }); }
  return pins.map(function (p) { return c2Pin(p[0], p[1], p[2], p[3], p[4]); }).join('');
}
function c2MapWalk(x, y) {
  if (c2Room() && c2Room() !== 'town') { var d = c2DoorOf(c2Room()); if (d && d.at) c2Go('town', [d.at[0], d.at[1] + 40, 0]); }
  W.dlg = false; W.busy = false; W.path = []; walkTo(x, y, true);
}
var C2_GIVER = 'Genji Kurogane (Kurogane Boxing Gym)';
var C2_PLAN_N = { genji: 'Genji', bench: 'Upgrades', bag: 'Heavy bag', board: 'Intel', ring: 'Ring', cooler: 'Water', sumire: 'Dr. Tsukikage', cot: 'Cot', kettle: 'Kettle', drawers: 'Herbs' };
/* ---------- starting Chapter Two ---------- */
function c2Preset() { /* a fresh, balanced Chapter Two start (Title > Chapter Two, with no cleared Chapter One save) */
  var keepSet = null; SAVE = fresh(); W.lvHud = null; SAVE.intro = 1; SAVE.ch1 = 1; SAVE.gouki = 1; SAVE.dbl = 1; SAVE.sc = { nurse: 1, after: 1, intro: 1 }; SAVE.mb = {}; MINIS.forEach(function (m) { SAVE.mb[m.id] = 1; });
  SAVE.items = 30; SAVE.ess = 24; SAVE.soda = { ramune: 2 }; SAVE.heal = ['dress', 'dress']; SAVE.craft = { dress: 1 }; SAVE.sc.dress = 'learned'; /* v6564-healstyle: real dressings, so they convert at the Kampo lesson */ if (STORY) { STORY.ensure(SAVE); if (STORY.bond) { var B = STORY.bond(SAVE); B.path = 'balanced'; B.picks = B.picks || {}; B.picks.first = 'balanced'; B.lock = 1; B.ask = 1; if (STORY.bondTot) B.px = Math.max(B.px | 0, STORY.bondTot(4)); } }
  ev('world:c2:preset'); return keepSet; }
function c2AbortTalk() { W.scGen = (W.scGen | 0) + 1; try { if (typeof scKill === 'function') scKill(); } catch (eK) {} var d = document.getElementById('wdlg'); if (d) d.className = ''; try { document.body.classList.remove('fff-dlg-on'); } catch (eB) {} W.dlg = false; W.cut = false; W.scr = 0; }
function c2Begin(freshStart) { if (!C2W) return; if (typeof aoiDullExpire === 'function') { aoiDullExpire(); save(); } ev('world:c2:begin:' + (freshStart ? 'fresh' : 'carry'));
  c2AbortTalk();
  var go = function (noMus) { var _prevCh = SAVE.chapter | 0; if (freshStart) { var kt = SAVE.txtSize, kb = SAVE.binds, kp = SAVE.pcScale, kq = SAVE.padBinds, kqr = SAVE.padRev, kr = SAVE.rumble, ka = SAVE.autoRun, km = SAVE.audioMode; c2Preset(); SAVE.autoRun = ka; SAVE.audioMode = km || 'auto'; SAVE.txtSize = kt || 'md'; SAVE.binds = kb; SAVE.pcScale = kp; SAVE.padBinds = kq; SAVE.padRev = kqr || 611; SAVE.rumble = kr; SAVE.c2pre = 1; } SAVE.chapter = 2; if (!freshStart && _prevCh <= 1 && SAVE.gouki && typeof gymPostRespawn === 'function') { gymPostRespawn(); ev('world:gym:ch2refresh'); } if (typeof aoiDullExpire === 'function') aoiDullExpire(); var S = c2S(); S.on = 1; SAVE.hp = MAXHP; SAVE.ch1 = 1; if (typeof c2RecoverScout === 'function') c2RecoverScout(); c2QSync(); save();
    if (W.inside && !INT[W.inside.id].c2) intExit(true); clearRoam(); W.crowdL = {}; leaderSprites(); hud(); W.ckQuietGo = 1; c2HibCh1(true); c2Go('town', [C2W.start[0], C2W.start[1], 3]); if (noMus) W.cut = true; else AU.music(wTrack()); };
  /* relc (Ch2 memory, Ernest t4090u): the town is built right after the crane pan's first frames, behind its opaque cover (#c2trans, z 9000,
   * solid background), instead of at 80 % of the shot; its first paint/decode then no longer lands on top of the shot's own build-up, which
   * was the c2_town peak. Nothing on screen or in sound changes: the cover hides the town either way, the music switch and the skip-cine
   * handling stay at the old moment (late), and the town is held still (W.cut) until then, as it did not exist before. */
  /* nocityrun (Ernest t4265u): the crane pan (Ryo and Aoi running up the road to the town) no longer plays here. c2Slide: a cover slides in (over the
   * Chapter One card when it comes from there), the card and the Ch1 stage go under it, the town is built and its music starts, the cover slides out,
   * then the arrival cinematic. Same steps as the pan's mid / late / done. c2Trans stays for the Ch2 -> Ch3 handoff (c3). */
  if (W._ch2BridgeActive) { c2AbortTalk(); c2CardOff(); go(true); W.cut = true; try { if (root.AUDIO && root.AUDIO.preloadMusic) root.AUDIO.preloadMusic('c2complex'); } catch (ePre) {} return; }
  if (!root.FFF_SKIP_C2_TRANS && root.FFF_CH2_INTRO && root.FFF_CH2_INTRO.playTrainBridge && (W.c2Card || c2TransOn(freshStart))) { W.dlg = true; root.FFF_CH2_INTRO.playTrainBridge({ direct: !!freshStart }, function () { c2AbortTalk(); c2CardOff(); go(true); try { [W.ryo, W.aoi].forEach(function (q) { if (q) { q.dir = 0; if (typeof place === 'function') place(q); } }); } catch (eF) {} /* GGD-477 C: both face us (dir 0) from the first visible frame, direct route (mid-black) */ try { if (W.ryo && W.aoi) { W.aoi.x = W.ryo.x + 56; if (typeof place === 'function') place(W.aoi); } } catch (eA) {} /* GGD-477 Aoi 2px: mid-black, Aoi at Ryo x + 56, where the arrival scene places her, so she does not move when it does */ W.cut = true; try { if (root.AUDIO && root.AUDIO.preloadMusic) root.AUDIO.preloadMusic('c2complex'); } catch (ePre2) {} }, function () { W.cut = false; var S = c2S(); if (W._c2SkipCine && S && !S.e.arrive) { S.e.arrive = 1; save(); c2QStart(CQ.arrive); ev('world:c2:cine:skip'); W._c2SkipCine = 0; c2AbortTalk(); return; } if (!S.e.arrive) c2Cine(); else c2AbortTalk(); }); return; }
  if (!root.FFF_SKIP_C2_TRANS && (W.c2Card || c2TransOn(freshStart))) { W.dlg = true; c2Slide(function () { c2AbortTalk(); c2CardOff(); go(); W.cut = true; }, function () { W.cut = false; var S = c2S(); if (W._c2SkipCine && S && !S.e.arrive) { S.e.arrive = 1; save(); c2QStart(CQ.arrive); ev('world:c2:cine:skip'); W._c2SkipCine = 0; c2AbortTalk(); return; } if (!S.e.arrive) c2Cine(); else c2AbortTalk(); }); return; }
  if (W.c2Card) c2CardOff();
  W.dlg = true; fadeBlack(function () { W.dlg = false; go(); }, function () { var S = c2S(); if (!S.e.arrive) c2Cine(); else toast('Kitsune-Ch\u016b\u014d \u00b7 Chapter Two'); }); }
/* v5.3.1 (Ernest): Reset Chapter Two: leave any room, wipe the Chapter Two run only (Chapter One progress, decks, Bond, button layout and
 * PC scale stay; a preset start gets a clean preset again), then the crane pan, Kitsune-Chuo Station and the arrival cinematic play again */
function c2Reset() { W.scGen = (W.scGen | 0) + 1; scKill(); if ($('#wpause').classList.contains('on')) { $('#wpause').className = ''; W.paused = false; }
  if (W.inside) intExit(true); $('#world').classList.remove('inside', 'inroom', 'c2', 'c2town'); var kt = SAVE.txtSize, kb = SAVE.binds, kp = SAVE.pcScale, kq = SAVE.padBinds, kqr = SAVE.padRev, kr = SAVE.rumble, ka = SAVE.autoRun, km = SAVE.audioMode, pre = !!SAVE.c2pre;
  if (pre) c2Preset(); else { SAVE.dg = SAVE.dg && typeof SAVE.dg === 'object' ? SAVE.dg : {}; delete SAVE.dg.c2; var sk = SAVE.shops || {}; SAVE.shops = {}; ['shop_surplus', 'fence_pier', 'fence_moku'].forEach(function (k) { if (sk[k]) SAVE.shops[k] = sk[k]; }); SAVE.books = { common: 0, uncommon: 0 }; var hk = SAVE.herbs || {}; SAVE.herbs = { leaf: 0, ginger: 0, gauze: 0 }; ['kelp', 'bonito', 'pearl'].forEach(function (k) { if (hk[k]) SAVE.herbs[k] = hk[k]; }); /* v6.0: scoped to Chapter Two (harbor stock stays) */
    Object.keys(SAVE.qs || {}).forEach(function (k) { if (/^(cq2_|sq_c2_)/.test(k)) delete SAVE.qs[k]; }); SAVE.qa = ''; if (SAVE.qOff) Object.keys(SAVE.qOff).forEach(function (k) { if (/^(cq2_|sq_c2_)/.test(k)) delete SAVE.qOff[k]; }); if (typeof sqWipe === 'function') sqWipe('c2'); }
  SAVE.txtSize = kt || 'md'; SAVE.binds = kb; SAVE.pcScale = kp; SAVE.padBinds = kq; SAVE.padRev = kqr || 611; SAVE.rumble = kr; SAVE.autoRun = ka; SAVE.audioMode = km || 'auto'; try { pcApply(); } catch (e) {} /* v6.0.1: the kept Text size / scale / buttons are applied */ SAVE.c2pre = pre ? 1 : 0; SAVE.hp = MAXHP; SAVE.sp = 0; SAVE.chapter = 2; if (typeof aoiDullExpire === 'function') aoiDullExpire(); W.lvHud = null; save(); ev('world:c2:reset:' + (pre ? 'preset' : 'carry'));
  clearRoam(); W.crowdL = {}; leaderSprites(); hud(); c2Begin(false); }
function c2Restore(s) { if (!C2W) return false; if (SAVE.bond && SAVE.bond.path && SAVE.bond.ask) delete SAVE.bond.ask; if (typeof c2RecoverScout === 'function') c2RecoverScout(); c2QSync(); var at = s && INT[s.id] && INT[s.id].c2 ? [s.x, s.y, s.d] : null, k = at ? INT[s.id].c2 : 'town';
  if (W.inside && !INT[W.inside.id].c2) intExit(true); W.ckQuietGo = 1; c2HibCh1(true); c2Go(k, at || [C2W.start[0], C2W.start[1], 3]); ev('world:c2:restore:' + k); if (!c2S().e.arrive) setTimeout(c2Cine, 600); return true; }
/* relc (Ch2 memory, Ernest t4090u): under Chapter Two the Ch1 overworld (#wmap) is display:none, but its 720 px map tiles and the
 * standing sheets/props on it (boss models, Ota, bully, props atlas, vending) stayed decoded: ~70 MB the town never draws. Going into
 * Ch2 drops them (tiles out of the DOM, inline backgrounds parked in data-hbg); tiles() puts them back the moment the overworld
 * shows again (backgrounds restored, tiles re-added lazily as before). Nothing on screen changes: all of it is hidden while it is parked. */
function c2HibCh1(on) { var M = document.getElementById('wmap'); if (!M) return;
  if (on) { if (W._hib) return; W._hib = 1;
    Object.keys(W.tiles || {}).forEach(function (k) { var im = W.tiles[k]; if (im) { im.onload = null; im.remove(); } }); W.tiles = {};
    [M].concat([].slice.call(M.querySelectorAll('[style*="url("]'))).forEach(function (e) { var b = e.style.backgroundImage; if (b && b.indexOf('url(') >= 0 && !(e.classList && e.classList.contains('walker') && /^(ryo|aoi)$/.test(e.dataset.who || ''))) { e.dataset.hbg = b; e.style.backgroundImage = 'none'; } });
    ev('world:c2:hib:on'); return; }
  if (!W._hib) return; W._hib = 0;
  [M].concat([].slice.call(M.querySelectorAll('[data-hbg]'))).forEach(function (e) { if (e.dataset.hbg == null) return; if (e.style.backgroundImage === 'none') e.style.backgroundImage = e.dataset.hbg; delete e.dataset.hbg; });
  ev('world:c2:hib:off'); }
function c2Title() { enter(true); if (c2On()) return; setTimeout(function () { c2Ask(); }, 350); }
function c2Ask() { /* Title > Chapter Two / Journal: carry the cleared save over, or a fresh balanced preset */
  var has = !!(SAVE.ch1 || goukiDown());
  dialog('<b>Chapter Two \u2014 The Central District</b><p>Kitsune-Ch\u016b\u014d, downtown, after dark. ' + (has ? 'Your decks, Shared Double, Bond, Essence, yen, gear and sodas come with you.' : 'No cleared Chapter One here yet: start with a balanced preset (Bond Lv 4, Shared Double, \u00a530).') + '</p>',
    [['Not now', function () { if (!SAVE.intro) leave(); }]].concat(has ? [['Fresh preset', function () { c2Begin(true); }], ['Continue my save', function () { c2Begin(false); }, 'hot']] : [['Start Chapter Two', function () { c2Begin(true); }, 'hot']])); }
/* ---------- the arrival cinematic, Central Station Plaza ---------- */
function c2Cine() { c2MaskTetsu(); var S = c2S(); if (root.FFF_SKIP_C2_CINE || W._c2SkipCine) { W._c2SkipCine = 0; W.ch2IntroArc = 0; W.ch1Chase = 0; if (!S.e.arrive) { S.e.arrive = 1; save(); c2QStart(CQ.arrive); ev('world:c2:cine:skip'); } c2AbortTalk(); return; } if (S.e.arrive || c2Room() !== 'town') return; S.e.arrive = 1; save(); ev('world:c2:cine:start');
  var r = W.ryo, a = W.aoi; r.x = C2W.start[0]; r.y = C2W.start[1]; r.dir = 0; a.x = r.x + 62; a.y = r.y + 4; a.dir = 0; resetTrail(r.x, r.y, 0); place(r); place(a); camera(true); sLock(1, 'c2cine'); W.cut = true;
  var y0 = r.y + 6, ch = c2Npc(C2PUNK, r.x - 520, y0, 0), bo = c2Npc(C2CINE2, r.x - 590, y0 + 46, 0); ch.el.classList.add('c2cin'); bo.el.classList.add('c2cin'); ch.src2 = ch.src; W.c2n.cinCh = ch; W.c2n.cinBo = bo;
  var sp = 120 / Math.max(0.25, cinK()), fin = function () { W.cut = false; sLock(0, 'c2cine'); rdyOff(W.ryo); ev('world:c2:cine:end'); c2QStart(CQ.arrive);
    setTimeout(function () { helpTip('c2map', { t: 'Kitsune-Ch\u016b\u014d', h: '<p><b>Chapter Two.</b> Gold ping = Main quest, cyan = Side. Check <b>Menu \u203a Map</b>.</p><p>Genji\u2019s gym is <b>west</b> on Gym Lane. The apothecary is <b>east</b> in Lantern Alley.</p>' }); }, 1700); };
  W.ngsTag = 'c2_cine'; scene(null, C2SC.cine0, function () { W.cut = true;
    W.c2a.push({ s: ch, tx: r.x - 58, ty: r.y + 6, sp: sp }); W.c2a.push({ s: bo, tx: r.x - 128, ty: r.y + 34, sp: sp, done: function () {
      if (root.CH2BAN && root.CH2BAN.bump && chN() === 2) root.CH2BAN.bump(r, ch); else { AU.play('fist', { gain: 0.5 }); r.x += 12; place(r); } a.dir = 1; waddle(bo, 0, 0); ev('world:c2:cine:shoulder'); waddle(ch, 0, 0);
      scene(null, C2SC.cine1, function () { W.cut = true; W.c2a.push({ s: ch, tx: r.x + 760, ty: y0 + 70, sp: sp * 1.1, done: function () { ch.el.remove(); } }); W.c2a.push({ s: bo, tx: r.x + 700, ty: y0 + 110, sp: sp * 1.1, done: function () { bo.el.remove(); } });
        setTimeout(function () { rdyOn(W.ryo, 0); ev('world:c2:cine:rdy'); scene(null, typeof c2ByBond === 'function' ? c2ByBond('cine2') : C2SC.cine2, fin); }, Math.round(1100 * cinK())); }); } }); }); }
/* ---------- lines (cinematic + hub lines <= 16 words) ---------- */
var C2_GENJI_DOC = 'I tape knuckles and sharpen combinations, kid \u2014 I\u2019m not a doctor. You get your ribs cracked out there, haul yourself down to the west end of Lantern Alley and see Old Lady Tsukikage at the herbal clinic.';
var C2_GENJI_IDLE = ['Hands up, chin down. What do you need?', 'Bag\u2019s free. Ring\u2019s open. Don\u2019t just stand there.', 'Street\u2019s loud tonight. Street marks moving again.', 'You still owe me forty push-ups, Kazan.'];
var C2_INTEL = [
  [['kurogane', 'Street marks. Thumb-sized pins. Punks wear them on their collars.', { mood: 'neutral' }], ['kurogane', 'Then they hit like grown men. Because they are grown men.', { mood: 'neutral' }]],
  [['kurogane', 'Man in a gray coat. Pays in yen, collects in favors.', { mood: 'neutral' }], ['aoi', 'Then that\u2019s who we find.', { mood: 'neutral' }]],
  [['kurogane', 'Shōtengai punks run tolls on the arcade at night.', { mood: 'neutral' }], ['kurogane', 'Clear the gate and the shopkeepers breathe again.', { mood: 'neutral' }]],
  [['kurogane', 'Central Tower and the freight depot. Both chained. Old chalk on the locks.', { mood: 'neutral' }], ['ryo', 'Then that\u2019s where we\u2019re headed. Eventually.', { mood: 'neutral' }]],
  [['kurogane', 'Two kinds of street fighter. Flurry punks throw strings: let Aoi counter the first hit.', { mood: 'neutral' }], ['kurogane', 'Bruisers stack Guard like bricks. Ryo, smash it with your breakers.', { mood: 'neutral' }]],
  [['kurogane', 'Kissa Gekko on the lantern row will feed you. Tsukikage in Lantern Alley does the real fixing.', { mood: 'neutral' }], ['kurogane', 'Her tea costs. The cafe is cheaper if you only need a bit.', { mood: 'neutral' }]]];
var C2_TEA_LINES = [
  [['ryo', 'Ugh! Tastes like a swamp boiled a boot.', { mood: 'neutral' }], ['tsukikage', 'Bitter means it\u2019s working. Next.', { mood: 'neutral' }]],
  [['ryo', 'Bleh\u2026 okay. Okay. My ribs stopped yelling.', { mood: 'neutral' }], ['tsukikage', 'Good. Now stop collecting bruises.', { mood: 'neutral' }]],
  [['ryo', 'Why does medicine always taste like punishment?', { mood: 'neutral' }], ['tsukikage', 'Because you keep earning it.', { mood: 'neutral' }]]];
var C2SC = {
  cine0: [['', '<p class="dim">Kitsune-Ch\u016b\u014d. Central Station Plaza. Evening. The last light is going.{p} {slow}Neon hums. Nobody looks up.{/slow}</p>']],
  cine1: [['chinpira1', 'Outta the way, schoolboy. Grown-ups walking.', { mood: 'angry' }], ['bouncer', 'Leave him. Boss is waiting.', { mood: 'neutral' }]],
  cine2: [
    ['ryo', 'Heh. Big guys. Bigger targets. Don\u2019t start, Hayase.', { hype: 1, mood: 'happy' }],
    ['', '<p class="dim">Aoi rests her thumb on her tsuba.</p>'],
    ['aoi', 'Then listen before you swing. Grown men don\u2019t pull punches.', { mood: 'neutral' }],
    ['aoi', 'They hit to break you. One double move didn\u2019t fix our timing\u2014or your listening.', { mood: 'neutral' }],
    ['aoi', 'We need a base. Genji Kurogane\u2019s boxing gym, west on Gym Lane. Argue with me on the way.', { mood: 'neutral' }]],
    gymIn: [['', '<p class="dim">Kurogane Boxing Gym. Sweat, liniment, a radio playing old enka.</p>'], ['aoi', 'That\u2019s him by the ring. Grandfather\u2019s old friend.', { mood: 'neutral' }]],
  genjiMeet: [['kurogane', 'Low elbows, chin tucked. Who taught you to fight?', { mood: 'neutral' }], ['ryo', 'Every scrap I\u2019ve been in since elementary school.', { mood: 'neutral' }],
    ['kurogane', 'Hayase girl too. I owe your Wardens more than rent.', { mood: 'neutral' }], ['aoi', 'Grandfather said you pay your debts.', { mood: 'neutral' }],
    ['kurogane', 'Then here\u2019s payment one. This gym is your base.', { mood: 'neutral' }], ['kurogane', 'Street marks on the street. A man in a gray coat hands them out.', { mood: 'neutral' }],
    ['kurogane', 'I\u2019ve been tracking them. Every medallion, a punk who suddenly hits too hard.', { mood: 'neutral' }], ['kurogane', C2_GENJI_DOC], ['ryo', 'Got it. Gym for fights, clinic for ribs.', { mood: 'happy' }]],
  report: [['kurogane', 'Down in the Yokoch\u014d? Ha! The shopkeepers will sleep tonight.', { mood: 'neutral' }], ['kurogane', 'He would not give the name. We still find who paid him.', { mood: 'neutral' }], ['aoi', 'Then we find who paid him.', { mood: 'neutral' }]],
  sumireMeet: [['tsukikage', 'Genji sent you? He sends me everyone he can\u2019t fix.', { mood: 'neutral' }], ['tsukikage', 'Bruises, ribs, spirit burns. Sit, drink, heal.', { mood: 'neutral' }], ['aoi', 'We\u2019ll be back often, Doctor.', { mood: 'neutral' }], ['tsukikage', 'I know. Your kind always is.', { mood: 'neutral' }]],
  wake: [['', '<p class="dim">Lantern light. Herbs. A cot that smells of camphor.</p>'], ['tsukikage', '{slow}Easy.{/slow}{p} Your partner carried you in on her back.', { mood: 'sad' }], ['aoi', 'Grown men don\u2019t pull punches. Told you.', { mood: 'neutral' }]],
  gymWake: [['', '<p class="dim">Canvas and liniment. Genji\u2019s gym. You are on the mat.</p>'], ['kurogane', '{slow}Easy.{/slow}{p} Your partner hauled you in. Sit a second, then get up.', { mood: 'sad' }], ['aoi', 'Get up.{p} We are not done.', { mood: 'neutral' }]],
  punk: [['chinpira1', 'Oi, schoolboy. This street charges a toll.', { mood: 'neutral' }], ['ryo', 'Yeah? I pay in knuckles.', { hype: 1, mood: 'angry' }], ['chinpira1', 'Gray coat says kids like you break easy.', { mood: 'angry' }], ['aoi', 'Street mark on his collar. His combos come in strings.', { mood: 'neutral' }], ['aoi', 'Let me parry the first hit. A counter cuts the rest.', { mood: 'neutral' }]],
  bouncer: [['bouncer', 'Dress code. You fail it.', { mood: 'angry' }], ['ryo', '{fast}Big wall. I like walls.{/fast}', { mood: 'neutral' }], ['aoi', 'His guard swallows my cuts. Your Guard Breakers, Ryo.', { mood: 'neutral' }]],
  bouncerDown: [['bouncer', 'Hnh\u2026 kid hits like a wrecking ball.', { mood: 'neutral' }], ['aoi', 'Walls crack. Remember that.', { mood: 'neutral' }]],
  punkDown: [['chinpira1', 'Tch\u2026 gray coat said\u2026 I\u2019d be untouchable\u2026', { mood: 'neutral' }], ['ryo', 'Nobody\u2019s untouchable. Tell your boss.', { mood: 'neutral' }], ['aoi', 'Back to Genji. He\u2019ll want that medallion.', { mood: 'neutral' }]],
  ring: [['', '<p class="dim">Canvas stained by forty years of fights. The ropes still sing.</p>']],
  cooler: [['', '<p class="dim">Paper cups. A note: \u201cHYDRATE OR GET OUT. \u2014 G.K.\u201d</p>']],
  cot: [['', '<p class="dim">A tatami cot, crisp linen. Dr. Tsukikage\u2019s patients sleep here.</p>']],
  kettle: [['', '<p class="dim">The kettle never stops. It smells like moss and bad decisions.</p>']],
  drawers: [['', '<p class="dim">A hundred tiny drawers. Every label in Dr. Tsukikage\u2019s tight brushwork.</p>']] };
function c2Punk() { var p = W.c2n && W.c2n.punk; if (!p || W.c2busy) return; W.c2busy = 1; W.path = []; W.ryo.v = 0; stickEnd(); ev('world:c2:punk');
  if (c2QA() !== CQ.scout && c2S().e.genji && c2QA()) { /* still on another step: the punk only taunts */ }
  c2Face(W.ryo, p.x, p.y); if (W.aoi) c2Face(W.aoi, p.x, p.y); waddle(p, 0, Math.atan2(W.ryo.y - p.y, W.ryo.x - p.x));
  scene(null, C2SC.punk, function () { c2Rush(p, function () { (W.fwRafNext = 1, ev('world:basewalk:charge:punk'), fight([C2PUNK], false, { dg: 'c2', dgk: 'punk1', charge: [p], ruT: p, fastWalk: 1 }), W.fwRafNext = 0); }); }); } /* v5.3: face off, step in, then both charge */
/* v5.3: the mutual approach: both sides step into range in their ready stances, then fight()'s run-up charges them together */
function c2Rush(p, go) { var r = W.ryo, a = W.aoi; W.cut = true; W.path = []; r.v = 0; stickEnd(); ev('world:c2:rush:start');
  var d = Math.hypot(p.x - r.x, p.y - r.y) || 1, ux = (p.x - r.x) / d, uy = (p.y - r.y) / d, st = Math.max(0, (d - 120) / 2), rt = c2Ok(r.x + ux * st, r.y + uy * st, r.x, r.y), pt = c2Ok(p.x - ux * st, p.y - uy * st, p.x, p.y), L = [[r, rt[0], rt[1], 110], [p, pt[0], pt[1], 90]];
  if (a) { var ap = c2Ok(rt[0] - ux * 46 - uy * 34, rt[1] - uy * 46 + ux * 34, a.x, a.y); L.push([a, ap[0], ap[1], 120]); } bubbleOn(p, '!'); AU.play('fist', { gain: 0.3 });
  c2WalkAll(L, function () { c2Face(r, p.x, p.y); if (a) c2Face(a, p.x, p.y); waddle(p, 0, Math.atan2(r.y - p.y, r.x - p.x)); rdyOn(r, r.dir); if (a) rdyOn(a, a.dir);
    setTimeout(function () { rdyOff(r); if (a) rdyOff(a); W.cut = false; ev('world:c2:rush:go'); go(); }, Math.round(420 * (root.FFF_ACT_K != null ? root.FFF_ACT_K : 1))); }); }
/* ---------- vending (the v4.70 eatFx / vendFx flows) ---------- */
function c2VmLeft(id) { var n = c2S().vm[id]; return n == null ? LIB_VM : n; }
function c2VendAct(id) { var v = c2Vend().find(function (q) { return q[0] === id; }); if (!v) return; if (v[1] === 'soda' && c2S().vm[id] == null) c2S().vm[id] = 2; var n = c2VmLeft(id); ev('world:c2:vend:' + id + ':' + n);
  if (v[1] === 'soda') { var c = SODA.cost; dialog('<b>Soda machine</b><p><strong>Soda</strong> \u00b7 \u00a5' + c + '. Restores 5 Spirit when you drink it.</p><p class="vst"><span>In this machine: <b>' + (n ? n + ' left' : 'SOLD OUT') + '</b></span><span>Your yen: <b>\u00a5' + SAVE.items + '</b></span></p>',
    [['Not now', null], [n ? (SAVE.items < c ? 'Buy \u00b7 need \u00a5' + c : 'Buy \u00a5' + c) : 'Sold out', function () { var S = c2S(), m = c2VmLeft(id); if (!m || SAVE.items < c) return; S.vm[id] = m - 1; SAVE.items -= c; SAVE.soda.ramune = (SAVE.soda.ramune | 0) + 1; save(); hud(); bumpItems(); AU.play('place'); vendFx(); c2VmPaint(); toast('Soda in the bag (' + sodaN() + ').'); ev('world:c2:soda:' + id); }, 'hot buy', !n || SAVE.items < c]]); return; } /* v6.5.66: greyed when short */
  var c2c = FOOD.cost, h = Math.ceil(MAXHP * FOOD.pct);
  dialog('<b>Food machine</b><p>\u00a5' + c2c + ' each, eaten on the spot: <b>+' + h + ' HP</b>. ' + (n ? n + ' left.' : '<b>SOLD OUT</b>') + ' Your yen: <b>\u00a5' + SAVE.items + '</b>.</p>',
    [['Not now', null]].concat(Object.keys(FOODS).map(function (f) { return [FOODS[f].ic + ' ' + FOODS[f].n, function () { var S = c2S(), m = c2VmLeft(id), h0 = SAVE.hp; if (!m || SAVE.items < c2c || SAVE.hp >= MAXHP) return; S.vm[id] = m - 1; SAVE.items -= c2c; SAVE.hp = Math.min(MAXHP, SAVE.hp + h); save(); hud(); bumpItems(); c2VmPaint(); eatFx(FOODS[f].ic, FOODS[f].n, h0); ev('world:food:eat:' + f + ':' + S.vm[id]); }, 'hot food', !n || SAVE.items < c2c || SAVE.hp >= MAXHP]; }))); }
function c2VmPaint() { document.querySelectorAll('#wisp .wvend[data-lv]').forEach(function (e) { e.classList.toggle('empty', !c2VmLeft(e.dataset.lv)); }); }
/* ================= v5.1 CHAPTER TWO, PART B: street crews, citizens, side quests, street mark turf ================= */
var C2FOES = ['c2_punk', 'c2_suit', 'c2_boso', 'c2_hustler'], C2CIT = ['npc_ramen', 'npc_clerk', 'npc_attendant', 'npc_courier'];
NM.c2_punk = 'Punk Brawler'; NM.c2_suit = 'Syndicate Enforcer'; NM.c2_boso = 'B\u014ds\u014dzoku Raider'; NM.c2_hustler = 'Hustler Runner';
NM.npc_ramen = 'Old Man Tetsuo'; NM.npc_clerk = 'Mina'; NM.npc_attendant = 'Station Attendant'; NM.npc_courier = 'Stallkeep Hana';
C2FOES.concat(C2CIT).forEach(function (k) { PT[k] = k + '_fig'; SHC[k + '_walk'] = 8; BW_IDS[k] = 1; });
C2FOES.forEach(function (k) { SHC[k + '_run'] = 8; SHC[k + '_kn'] = 4; SHC[k + '_hurt'] = 4; }); C2CIT.forEach(function (k) { SHC[k + '_idle'] = 4; });
/* heights vs the 17-year-olds (Ryo = 86 px): punk 1.15x, suit 1.18x, rider 1.20x, hustler 1.14x */
C2K.c2_punk = 1.15; C2K.c2_suit = 1.18; C2K.c2_boso = 1.20; C2K.c2_hustler = 1.14; C2K.npc_ramen = 1.12; C2K.npc_clerk = 1.04; C2K.npc_attendant = 1.14; C2K.npc_courier = 1.02;
NOTICE.c2_punk = { r: 270, a: 80, t: 0.45 }; NOTICE.c2_suit = { r: 240, a: 70, t: 0.7 }; NOTICE.c2_boso = { r: 260, a: 74, t: 0.6 }; NOTICE.c2_hustler = { r: 290, a: 84, t: 0.4 };
HITEM.ramen = HITEM.ramen || { n: 'Hot Ramen', pct: 0.5, ic: '\ud83c\udf5c', rank: 4 };
var C2HP3 = 18; /* a three-man crew: each adult keeps real HP (Ch.1's GROUP3_HP is for schoolkids) */
/* the crews: solo patrols and 2-3 man crews (mixed = 1 Heavy-Guard Bruiser + 1 Flurry Rusher); p_ patrols come back each time you
 * walk out of a hub, t_ turf crews are the main quest's three blockades and stay down. tr = turf radius (they never leave it) */
var C2CREW = [
  { k: 'p_plaza1', ids: ['c2_suit', 'c2_punk'], at: [1820, 1300], tr: 230, z: 'Station Plaza' },
  { k: 'p_plaza2', ids: ['c2_hustler'], at: [420, 1430], tr: 220, z: 'Station Plaza' },
  { k: 'p_shot1', ids: ['c2_punk', 'c2_hustler'], at: [2560, 2980], tr: 200, z: 'Sh\u014dtengai (south gate)' },
  { k: 'p_shot2', ids: ['c2_suit'], at: [2560, 2250], tr: 180, z: 'Sh\u014dtengai (north arcade)' }, /* v5.3: moved out of the Yokoch\u014d gauntlet */
  { k: 'p_neon1', ids: ['c2_punk'], at: [4300, 1760], tr: 260, z: 'Club Kitsune Neon Strip' },
  { k: 'p_lan1', ids: ['c2_hustler'], at: [3250, 2680], tr: 200, z: 'Lantern Alley (west end)' },
  { k: 'p_can1', ids: ['c2_boso'], at: [900, 3360], tr: 260, z: 'Canal Boardwalk' },
  { k: 'p_can2', ids: ['c2_boso', 'c2_hustler'], at: [2700, 3360], tr: 260, z: 'Canal Boardwalk' },
  { k: 't_neon', ids: ['c2_suit', 'c2_suit'], at: [3600, 1780], tr: 150, z: 'Club Kitsune Neon Strip', turf: 'neon', n: 'the Suit wall' },
  { k: 't_bridge', ids: ['c2_boso', 'c2_boso'], at: [3610, 3520], tr: 90, z: 'Canal Bridge (east)', turf: 'bridge', n: 'the B\u014ds\u014dzoku blockade' },
  { k: 't_alley', ids: ['c2_hustler', 'c2_hustler'], at: [4060, 2720], tr: 150, z: 'Lantern Alley', turf: 'alley', n: 'the Hustler ambush', join: { id: 'c2_punk', round: 3, nm: 'Punk Brawler', line: 'A Punk Brawler arrives on round 3.' } },
  /* v5.3: the Yokoch\u014d gauntlet: three unaffiliated alley thugs between the Sh\u014dtengai and Tetsu (stay down once beaten) */
  { k: 'gaunt_0', ids: ['c2_hustler'], at: [2385, 2700], tr: 140, z: 'Yokoch\u014d (east mouth)', gaunt: 1 },
  { k: 'gaunt_1', ids: ['c2_punk'], at: [2215, 2650], tr: 140, z: 'Yokoch\u014d', gaunt: 1 },
  { k: 'gaunt_2', ids: ['c2_hustler'], at: [1990, 2650], tr: 140, z: 'Yokoch\u014d (west end)', gaunt: 1 }];
var C2TURF = ['neon', 'bridge', 'alley'];
function c2Crew(k) { return C2CREW.find(function (c) { return c.k === k; }); }
/* v6.3.5: Stronger adds the third street fighter on round 3. Strongest starts with that third already in. Normal and Weaker stay at the crew as written, including the Lantern Alley join. */
function c2StreetPack(ids, join) {
  ids = (ids || []).slice();
  var k = (root.FFF_UI && root.FFF_UI.ST && root.FFF_UI.ST.set && root.FFF_UI.ST.set.foeStr) || 'normal';
  if (k !== 'strong' && k !== 'max') return { ids: ids, join: null }; /* v6.5.16 (Ernest): Normal and Weaker drop the Lantern Alley round-3 Punk */
  if (ids.length !== 2) return { ids: ids, join: join || null };
  if (k === 'max') return { ids: ids.concat([(join && join.id) || ids[0]]), join: null };
  if (join) return { ids: ids, join: join };
  return { ids: ids, join: { id: ids[0], round: 3, nm: (typeof NM !== 'undefined' && NM[ids[0]]) || '', line: 'Another fighter steps in on round 3.' } };
}
function c2Turf(f, ok) { return function (x, y) { return ok(x, y) && Math.hypot(x - f.tx0, y - f.ty0) < f.tr; }; }
function c2Crews() { var S = c2S(); if (!S.e.genji) return; /* Part A's opening stays calm until you have met Genji */
  C2CREW.forEach(function (c) { if (c.turf && !(c2S().e && c2S().e.roam)) return;
    c.ids.forEach(function (id, i) { var key = c.k + '_' + i; if (S.f[key]) return; var s = intSprite(id + '_map', SPH * (C2K[id] || 1.15), 'dgfoe'); s.el.classList.add('foe', 'c2foe'); s.el.dataset.cel = 1;
      s.x = c.at[0] + (i - (c.ids.length - 1) / 2) * 46; s.y = c.at[1] + (i % 2) * 18; place(s, 0);
      W.dgF.push({ key: key, id: id, s: s, hx: s.x, hy: s.y, tx0: c.at[0], ty0: c.at[1], tr: c.tr, c2: 1, grp: c.k, crew: c.k, tx: null, ty: null, wait: Math.random() * 1.5, st: 'walk', stun: 0, lv: 5 + (id === 'c2_boso' || id === 'c2_suit' ? 1 : 0) }); }); });
  ev('world:c2:crews:' + W.dgF.length); }
function c2Respawn() { var S = c2S(), n = 0; Object.keys(S.f).forEach(function (k) { if (/^p_/.test(k) && S.f[k]) { delete S.f[k]; n++; } }); if (n) ev('world:c2:respawn:' + n); }
/* ---- atmosphere: gritty adult callouts on "!", the guarded tension cue, street mark smoke on a KO ---- */
var C2CALL = {
  c2_punk: ['Run along, high-schoolers \u2014 wrong side of the tracks.', 'Lost, schoolboy? This street eats kids for breakfast.', 'Nice uniform. Shame about the face you\u2019re losing.'],
  c2_suit: ['Kazan? Never heard of your little schoolyard.', 'Private street. Turn around or get carried out.', 'The boss doesn\u2019t like children on his block.'],
  c2_boso: ['Bridge is ours after dark. Pay the toll or swim.', 'Hear that engine? That\u2019s your funeral march, kid.'],
  c2_hustler: ['Toll road, students. Wallets, phones, pride \u2014 in that order.', 'Fresh legs. Let\u2019s see how long they hold up.'] };
var C2CALL_G = ['Yokoch\u014d\u2019s ours. Not the gray coat\u2019s. Ours.', 'Lost your field trip? Lanterns end here, kids.', 'Every shop in this lane pays somebody. Today it\u2019s us.', 'Walk back out the way you came. Slowly.'];
function c2Callout(q, why) { if (!q || !C2CALL[q.id] || why === 'pull') return; var L = /^gaunt_/.test(q.crew || '') ? C2CALL_G : C2CALL[q.id], t = L[(W.c2ci = ((W.c2ci | 0) + 1)) % L.length], s = q.s;
  var b = document.createElement('div'); b.className = 'wsay c2say'; b.innerHTML = '<span>' + t + '</span>'; b.style.left = s.x + 'px'; b.style.top = (s.y - SPH * (C2K[q.id] || 1.15) - 22) + 'px'; layer.parentNode.appendChild(b);
  setTimeout(function () { b.remove(); }, 2600); AU.play('fist', { gain: 0.25 }); ev('world:c2:callout:' + q.id + ':' + t.split(' ').length); }
function c2Tense(dt) { var r = W.ryo, near = 1e9; (W.dgF || []).forEach(function (f) { if (f.st === 'alert' || f.st === 'chase' || f.stun > 0) return; near = Math.min(near, Math.hypot(f.s.x - r.x, f.s.y - r.y)); });
  var on = near < 300 && tagsLive(), w = $('#world'); if (on !== !!W.c2tense) { W.c2tense = on; w.classList.toggle('c2tense', on); ev('world:c2:tense:' + (on ? 'on' : 'off')); } } /* v6.5.63: no mid-street ellipsis bubble or tick; the c2tense vignette still marks the state */
function c2Smoke(x, y) { var e = document.createElement('i'); e.className = 'c2smoke'; e.innerHTML = '<b></b><b></b><b></b><b></b>'; e.style.left = x + 'px'; e.style.top = (y - 40) + 'px'; e.style.zIndex = 100 + Math.round(y) + 2; layer.appendChild(e); setTimeout(function () { e.remove(); }, 2600); ev('world:c2:smoke'); }
function c2FoesDown(st) { var c = st.ctx || {}; (c.c2pos || []).forEach(function (p) { var le = lieEl(p[0], p[1], p[2], C2K[p[0]] || 1.15); if (le) { le.classList.add('c2lie'); layer.appendChild(le); W.ints.push({ el: le }); setTimeout(function () { le.classList.add('fade'); }, 6000); setTimeout(function () { le.remove(); }, 7000); } c2Smoke(p[1], p[2]); }); }
/* ---- the citizens + their side quests (v4.69 standard: white ! / ? marks, SIDE Journal rows + Quest Details, cyan pings, glowing Step-2 target) ---- */
var C2SQ_IDS = ['sq_c2_ramen', 'sq_c2_clerk', 'sq_c2_attendant', 'sq_c2_courier'];
var C2SQ = {
  sq_c2_ramen: { n: 'The Stolen Ledger', who: 'npc_ramen', at: [2340, 1650], foe: 'c2_punk', need: 2, item: 'ledger', spot: [1960, 1500], zone: [1820, 1300], zn: 'Station Plaza',
    steps: ['Beat 2 Punk Brawlers running the ramen racket', 'Recover the stolen ledger crate (Station Plaza, east)', 'Return the ledger to Old Man Tetsuo'], rew: '\ud83c\udf5c Hot Ramen (50% HP) + 1 Common card', loc: 'Ramen Kitsuneya \u00b7 Ch\u016b\u014d-d\u014dri',
    offer: [['npc_ramen', 'Forty years I\u2019ve served noodles on this corner.', { mood: 'neutral' }], ['npc_ramen', 'Now punks in satin jackets want a cut.', { mood: 'neutral' }], ['npc_ramen', 'They took my ledger crate. Every debt, every name.', { mood: 'neutral' }], ['ryo', 'We\u2019ll get it back, old man.', { hype: 1, mood: 'neutral' }]],
    accept: [['npc_ramen', 'Bring it here. The broth will be hot.', { mood: 'neutral' }]], turn: [['npc_ramen', 'My ledger! Not a page missing.', { mood: 'neutral' }], ['npc_ramen', 'Sit. A bowl each.', { mood: 'neutral' }]] },
  sq_c2_clerk: { n: 'Prize Lockbox', who: 'npc_clerk', at: [2640, 2380], foe: 'c2_hustler', need: 2, item: 'lockbox', spot: [2150, 3360], zone: [2700, 3360], zn: 'Canal Boardwalk', guard: 'c2_hustler',
    steps: ['Beat 2 Hustler Runners', 'Take back the token lockbox on the Canal Boardwalk', 'Return the lockbox to Mina'], rew: '2 Common cards (Ryo + Aoi) + \u00a55', loc: 'Lucky 7 Arcade \u00b7 Sh\u014dtengai',
    offer: [['npc_clerk', 'Hustlers grabbed our prize lockbox off the counter.', { mood: 'neutral' }], ['npc_clerk', 'Tokens, plushies, the night\u2019s float. All of it.', { mood: 'neutral' }], ['npc_clerk', 'They count it by the canal. Every night.', { mood: 'neutral' }], ['aoi', 'Then tonight they lose count.', { hype: 0, mood: 'neutral' }]],
    accept: [['npc_clerk', 'I\u2019ll keep the claw machines warm.', { mood: 'neutral' }]], turn: [['npc_clerk', 'You actually got it back!', { mood: 'happy' }], ['npc_clerk', 'Prize cards from the top shelf. One each.', { mood: 'neutral' }]] },
  sq_c2_attendant: { n: 'The Lost Briefcase', who: 'npc_attendant', at: [1320, 880], foe: 'c2_suit', need: 2, item: 'briefcase', spot: [4620, 1820], zone: [3600, 1780], zn: 'Club Kitsune Neon Strip',
    steps: ['Beat 2 Syndicate Enforcers', 'Recover the briefcase outside Hotel Ch\u016b\u014d', 'Return the briefcase to the attendant'], rew: '1 Common card + \u00a58', loc: 'Central Station \u00b7 Forecourt',
    offer: [['npc_attendant', 'A commuter\u2019s briefcase. Suits snatched it at the gate.', { mood: 'neutral' }], ['npc_attendant', 'They walked it east, past the club.', { mood: 'neutral' }], ['npc_attendant', 'I can\u2019t leave my post. Please.', { mood: 'sad' }], ['aoi', 'Leave it to us.', { hype: 0, mood: 'neutral' }]],
    accept: [['npc_attendant', 'Gate 3. I\u2019ll be right here.', { mood: 'neutral' }]], turn: [['npc_attendant', 'That\u2019s the one. The owner will weep.', { mood: 'neutral' }], ['npc_attendant', 'Lost-and-found reward. Rules are rules.', { mood: 'neutral' }]] },
  sq_c2_courier: { n: 'Kampo Root Delivery', who: 'npc_courier', at: [3300, 3360], foe: 'c2_boso', need: 2, item: 'kampo', spot: [1790, 3540], zone: [900, 3360], zn: 'Canal Boardwalk (west)',
    steps: ['Beat 2 B\u014ds\u014dzoku riders on the boardwalk', 'Pick up the kampo root bundle on the west Canal Bridge', 'Bring the bundle back to the courier'], rew: '1 Common card', loc: 'Canal Boardwalk \u00b7 east',
    offer: [['npc_courier', 'Dr. Tsukikage\u2019s kampo roots. Riders blocked the bridge.', { mood: 'neutral' }], ['npc_courier', 'They kicked my bundle off the cart.', { mood: 'neutral' }], ['npc_courier', 'Without those roots, the tea runs out.', { mood: 'neutral' }], ['ryo', 'No tea? That\u2019s a crime.', { hype: 1, mood: 'neutral' }]],
    accept: [['npc_courier', 'I\u2019ll wait by the water.', { mood: 'neutral' }]], turn: [['npc_courier', 'The roots! Still dry. Thank you.', { mood: 'happy' }], ['npc_courier', 'The doctor said to give you this scroll. Kampo conditioning.', { mood: 'neutral' }]] } };
function c2Sq(id) { var S = c2S(); S.sq = S.sq && typeof S.sq === 'object' ? S.sq : {}; var o = S.sq[id]; if (!o) o = S.sq[id] = { st: 0, k: 0, item: 0 }; o.st = o.st | 0; o.k = o.k | 0; o.item = o.item | 0; return o; }
function c2SqUnlock() { if (!c2S().e.genji) return; C2SQ_IDS.forEach(function (id) { var s = c2Sq(id); if (!s.st) { s.st = 1; ev('world:c2:sq:unlock:' + id); } }); }
function c2SqFor(npc) { var id = null; C2SQ_IDS.forEach(function (k) { if (C2SQ[k].who === npc) id = k; }); return id; }
function c2SqMark(npc) { var id = c2SqFor(npc); if (!id) return ''; var s = c2Sq(id); return s.st === 1 ? '!' : s.st === 3 ? '?' : ''; }
function c2SqPaint() { Object.keys(W.c2cit || {}).forEach(function (npc) { var sp = W.c2cit[npc]; if (!sp || !sp.el) return; var k = c2SqMark(npc), m = sp.el.querySelector('.qmark');
  if (!k) { if (m) m.remove(); return; } if (!m) { m = document.createElement('i'); m.className = 'qmark sqw'; sp.el.appendChild(m); } m.textContent = k; m.style.color = '#fff'; }); }
function c2Cits() { c2SqUnlock(); W.c2cit = {}; C2SQ_IDS.forEach(function (id) { var D = C2SQ[id], s = c2Npc(D.who, D.at[0], D.at[1], Math.PI / 2); s.el.dataset.npc = D.who; s.el.classList.add('c2cit'); W.c2cit[D.who] = s; }); c2SqPaint(); }
function c2SqTalk(id) { var D = C2SQ[id], s = c2Sq(id); if (!D) return; ev('world:c2:sq:talk:' + id + ':' + s.st);
  if (s.st === 0) { scene(null, [[D.who, 'Not now, kids. Go see Genji at the gym first.']]); return; }
  if (s.st === 1) { scene(null, D.offer.concat([['', '<p class="dim">Accept this side quest?</p>']]), function () {
      dialog('<b>' + D.n + '</b><p class="dim">' + D.steps[0] + '</p><p class="dim">Reward: ' + D.rew + '</p>', [['Not now', function () { if (typeof refreshAllQMarks === 'function') refreshAllQMarks(); }], ['Accept', function () { c2SqStart(id); scene(null, D.accept, function () { if (typeof refreshAllQMarks === 'function') refreshAllQMarks(); }); }, 'hot']]); }); return; }
  if (s.st === 3) { c2SqTurnIn(id); return; }
  if (s.st === 2) { scene(null, [[D.who, s.k < D.need ? D.steps[0] + ' (' + s.k + '/' + D.need + ')' : !s.item ? D.steps[1] : D.steps[2]]]); return; }
  scene(null, [[D.who, 'Thanks again, you two. Come by any time.']]); }
function c2SqStart(id) { var D = C2SQ[id], s = c2Sq(id); if (s.st !== 1) return; s.st = 2; s.k = 0; s.item = 0; save(); qBanner('NEW QUEST', D.n, D.steps[0]); ev('world:c2:sq:start:' + id); c2SqRefresh(); if (typeof refreshAllQMarks === 'function') refreshAllQMarks(); }
function c2SqKill(ids) { (ids || []).forEach(function (fid) { var b = String(fid).replace(/g$/, ''); C2SQ_IDS.forEach(function (id) { var D = C2SQ[id], s = c2Sq(id); if (s.st !== 2 || s.item || D.foe !== b || s.k >= D.need) return;
  s.k++; save(); ev('world:c2:sq:kill:' + id + ':' + s.k); W.sqNote = (W.sqNote || '') + ' \u00b7 ' + D.n + ': ' + (s.k >= D.need ? 'all down \u2014 ' + D.steps[1] : (D.need - s.k) + ' left'); /* v5.3 */ if (s.k >= D.need) { qBanner('QUEST UPDATED', D.n, D.steps[1]); if (typeof comment === 'function') comment([['aoi', D.steps[1]]]); else toast(D.steps[1]); } else if (typeof comment === 'function') comment(sayFill(SAY.c2.quest_n, { name: D.n, k: s.k, need: D.need })); else toast(D.n + ': ' + s.k + '/' + D.need); }); }); c2SqRefresh(); }
function c2SqItem(id) { var D = C2SQ[id], s = c2Sq(id); if (s.st !== 2 || s.item || s.k < D.need) return false; s.item = 1; s.st = 3; save(); AU.play('place'); qBanner('QUEST UPDATED', D.n, D.steps[2]); if (typeof sayKey === 'function') sayKey('c2', 'got_it'); else toast('Got it. Bring it back.'); ev('world:c2:sq:item:' + id); c2SqRefresh(); return true; }
function c2SqTurnIn(id) { var D = C2SQ[id], s = c2Sq(id); if (s.st !== 3) return; W.dlg = true;
  scene(null, D.turn, function () { s.st = 9; save(); qBanner('QUEST COMPLETE', D.n, ''); ev('world:c2:sq:done:' + id); var got = [], res = { cards: [], cardCh: {} };
    /* Common cards, yen, and the ramen bowl. Skill Books are not given out. */
    if (id === 'sq_c2_clerk') { var a = dropEither('common', res, null, 'ryo') || dropEither('common', res), b = dropEither('common', res, null, 'aoi') || dropEither('common', res); if (a) got.push(a); if (b) got.push(b); SAVE.items += 5; }
    else { var u = dropEither('common', res); if (u) got.push(u); if (id === 'sq_c2_attendant') SAVE.items += 8; }
    if (id === 'sq_c2_ramen') { if (SAVE.heal.length < hSlots()) { SAVE.heal.push('ramen'); toast('\ud83c\udf5c Hot Ramen in the bag (+50% HP).'); } else { SAVE.items += 6; toast('Bag full: \u00a56 instead of the ramen.'); } }
    c2RefreshCycle('sq:' + id);
    if (!got.length && typeof sqEssence === 'function') sqEssence(1, 'uncommon'); save(); hud(); W.dlg = false; c2SqRefresh();
    if (got.length && typeof dropSpot === 'function') dropSpot(got, D.n, function () {}); else if (got.length && typeof dropSpot === 'function') dropSpot(got, D.n, function () {}); ev('world:c2:sq:reward:' + id + ':' + got.join(',')); }); }
function c2SqRefresh() { try { if (W.inside) tagsBuild(); c2SqPaint(); if (typeof syncSceneBusy === 'function') syncSceneBusy(); } catch (e) {} ev('world:c2:sq:refresh'); }
function c2SqItemAct(id) { var D = C2SQ[id], s = c2Sq(id); if (s.st !== 2 || s.item || s.k < D.need || W.busy) return;
  if (D.guard) { W.dlg = true; scene(null, [['', '<p class="dim">A Hustler Runner sits on the lockbox, counting tokens.</p>'], ['aoi', 'That box goes back to the arcade.', { mood: 'neutral' }]], function () { W.dlg = false;
      fight([D.guard], false, sqRushCtx({ dg: 'c2', dgk: 'sq_' + D.item, dgks: ['sq_' + D.item], c2sq: id, c2pos: [[D.guard, D.spot[0] + 46, D.spot[1] + 6]] })); }); return; }
  c2SqItem(id); }
/* side-quest targets (cyan pings), rows, details */
function c2SqT(id) { var D = C2SQ[id], s = c2Sq(id); if (s.st !== 2 && s.st !== 3) return null;
  if (s.st === 3) return { qid: id, kind: 'side', lab: NM[D.who].split(' ').pop(), x: D.at[0], y: D.at[1] - 70, c2: 'town', loc: D.loc, rooms: [] };
  if (s.k < D.need) return { qid: id, kind: 'side', lab: D.zn.split(' (')[0], x: D.zone[0], y: D.zone[1] - 60, c2: 'town', loc: D.zn + ' \u00b7 ' + NM[D.foe] + ' patrols', rooms: [] };
  return { qid: id, kind: 'side', lab: D.item === 'kampo' ? 'Kampo roots' : D.item.charAt(0).toUpperCase() + D.item.slice(1), x: D.spot[0], y: D.spot[1] - 50, c2: 'town', loc: D.steps[1], rooms: [] }; }
function c2SqRows(mode) { var rows = []; C2SQ_IDS.forEach(function (id) { var D = C2SQ[id], st = c2Sq(id).st;
  if (mode === 'active') { if (st === 2 || st === 3) rows.push({ id: id, kind: 'side', n: D.n, st: st === 3 ? 'ready' : qIsOff(id) ? 'off' : 'on' }); return; }
  if (mode === 'done') { if (st === 9) rows.push({ id: id, kind: 'side', n: D.n, st: 'done' }); return; }
  rows.push({ id: id, kind: 'side', n: D.n, st: st === 0 ? 'lock' : st === 1 ? 'avail' : st === 9 ? 'done' : st === 3 ? 'ready' : qIsOff(id) ? 'off' : 'on' }); }); return rows; }
function c2SqDetail(id, o) { var D = C2SQ[id], s = c2Sq(id), st = s.st, t = c2SqT(id); o.kind = 'side'; o.n = D.n; o.giver = NM[D.who] + ' (' + D.loc + ')'; o.reward = D.rew;
  o.prog = st === 9 ? 'Completed \u2014 reward earned.' : st === 3 ? 'Ready to turn in to ' + NM[D.who] + '.' : st === 1 ? 'Not accepted yet \u2014 talk to ' + NM[D.who] + ' to start.' : st === 0 ? 'Locked \u2014 meet Genji Kurogane first.'
    : s.k < D.need ? s.k + ' / ' + D.need + ' ' + NM[D.foe] + 's beaten \u2014 ' + D.steps[0] + '.' : D.steps[1] + '.';
  o.loc = st === 2 && t ? t.loc : D.loc; o.steps = D.steps.map(function (lab, i) { var ok = i === 0 ? (s.k >= D.need || st >= 3) : i === 1 ? (!!s.item || st >= 3) : st === 9; return [lab + (i === 0 && st === 2 && s.k < D.need ? ' (' + s.k + '/' + D.need + ')' : ''), ok]; });
  o.canTrack = st === 2 || st === 3; o.off = qIsOff(id); o.status = st === 9 ? 'done' : st === 3 ? 'ready' : st === 2 ? (o.off ? 'off' : 'on') : st === 1 ? 'avail' : 'lock'; return o; }
function c2Targets(all) { var out = [], m = c2QT(); if (m && (all || !qIsOff(m.qid))) out.push(m); C2SQ_IDS.forEach(function (id) { var t = c2SqT(id); if (t && (all || !qIsOff(id))) out.push(t); }); return out; }
/* the glowing Step-2 props (code-drawn SVG, ink outline + flat cel fills) */
SQ_PROP_SVG.ledger = '<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="30" cy="40" rx="24" ry="4" fill="rgba(0,0,0,.35)"/><g stroke="#1c1622" stroke-width="1.6" stroke-linejoin="round"><path d="M8 20 L30 26 L30 38 L8 32Z" fill="#a8743a"/><path d="M30 26 L52 20 L52 32 L30 38Z" fill="#7a5226"/><path d="M8 20 L30 14 L52 20 L30 26Z" fill="#d49a52"/><path d="M14 18 L34 23 L40 21 L20 16Z" fill="#f6ecd4"/></g><path d="M18 17 L36 22" stroke="#c4161c" stroke-width="1.4"/></svg>';
SQ_PROP_SVG.lockbox = '<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="30" cy="40" rx="22" ry="4" fill="rgba(0,0,0,.35)"/><g stroke="#1c1622" stroke-width="1.6" stroke-linejoin="round"><path d="M10 18 L50 18 L50 36 L10 36Z" fill="#d23a3a"/><path d="M10 18 L16 12 L56 12 L50 18Z" fill="#ff7a6a"/><path d="M50 18 L56 12 L56 30 L50 36Z" fill="#8a1c1c"/><rect x="26" y="22" width="8" height="9" rx="1.5" fill="#ffd27a"/></g><circle cx="30" cy="26" r="1.6" fill="#1c1622"/></svg>';
SQ_PROP_SVG.briefcase = '<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="30" cy="40" rx="24" ry="4" fill="rgba(0,0,0,.35)"/><g stroke="#1c1622" stroke-width="1.6" stroke-linejoin="round"><path d="M22 14 Q22 9 30 9 Q38 9 38 14" fill="none" stroke-width="2.4"/><rect x="8" y="14" width="44" height="23" rx="3" fill="#6a4a3a"/><path d="M8 22 H52" /><rect x="27" y="19" width="6" height="6" fill="#ffd27a"/></g></svg>';
SQ_PROP_SVG.kampo = '<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="30" cy="40" rx="22" ry="4" fill="rgba(0,0,0,.35)"/><g stroke="#1c1622" stroke-width="1.6" stroke-linejoin="round"><path d="M10 34 Q8 18 30 14 Q52 18 50 34 Q30 40 10 34Z" fill="#f2d27a"/><path d="M24 14 Q30 4 36 14" fill="#c99a38"/></g><g fill="#7a3a14"><circle cx="20" cy="26" r="1.6"/><circle cx="30" cy="24" r="1.6"/><circle cx="40" cy="26" r="1.6"/><circle cx="25" cy="32" r="1.6"/><circle cx="36" cy="32" r="1.6"/></g><path d="M44 12 l4 -6 M47 13 l6 -3" stroke="#4c8a5e" stroke-width="2"/></svg>';
SQ_PROP_SVG.talis = '<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="30" cy="40" rx="18" ry="4" fill="rgba(0,0,0,.35)"/><g stroke="#1c1622" stroke-width="1.6" stroke-linejoin="round"><path d="M20 6 L40 6 L40 38 L20 38Z" fill="#b8b8c4"/><path d="M24 11 H36 M24 16 H36 M30 20 V32 M25 26 H35" stroke="#4a4a58" stroke-width="1.4"/><path d="M33 6 L28 17 L34 22 L27 38" stroke="#2a1a3a" stroke-width="1.8" fill="none"/></g><circle cx="30" cy="22" r="13" fill="none" stroke="rgba(170,130,230,.55)" stroke-width="2"/></svg>';
/* ---- the turf chain: three blockades, then the Cracked Gray Talisman ---- */
var C2TALIS = [3610, 3600];
function c2TurfN() { var S = c2S(); return C2TURF.filter(function (t) { return S.e['turf_' + t]; }).length; }
function c2TurfDown(c) { var S = c2S(); if (!c || !c.turf || S.e['turf_' + c.turf]) return; S.e['turf_' + c.turf] = 1; save(); ev('world:c2:turf:' + c.turf);
  var n = c2TurfN(); setTimeout(function () { scene(null, C2SC['turf_' + c.turf], function () { if (c2QA() === CQ.turf) c2QStep(CQ.turf, n); if (n >= 3) if (typeof sayKey === 'function') sayKey('c2', 'canal_glint'); else toast('Something gray glints on the Canal Bridge.'); c2SqRefresh(); }); }, 900); }
function c2Talis() { var S = c2S(); if (S.e.talis || c2QA() !== CQ.turf || c2TurfN() < 3) return; W.dlg = true;
  scene(null, C2SC.talis, function () { S.e.talis = 1; save(); W.dlg = false; c2QStep(CQ.turf, 4); AU.play('pl_heal', { gain: 0.5 }); ev('world:c2:talis'); c2SqRefresh(); }); }
/* ---- extra tags (citizens, Step-2 props, the talisman) ---- */
function c2TagsX(out) { if (c2Room() !== 'town') return;
  C2SQ_IDS.forEach(function (id) { var D = C2SQ[id], s = c2Sq(id), k = C2K[D.who] || 1.1;
    var qm = c2SqMark(D.who); out.push({ key: 'c2_town:cit:' + D.who, lab: 'Talk', qm: qm || undefined, x: D.at[0], y: D.at[1] - SPH * k - 8, below: false, ax: D.at[0], ay: D.at[1] + 40, R: 96, fn: function () { c2SqTalk(id); } });
    if (s.st === 2 && !s.item && s.k >= D.need) out.push({ key: 'c2_town:sqi:' + id, lab: D.guard ? '' : 'Take', silent: D.guard ? 1 : 0, x: D.spot[0], y: D.spot[1] - 62, below: false, ax: D.spot[0], ay: D.spot[1] + 30, R: 100, cls: ' sqi', sqp: D.item, sqf: D.guard || null, px: D.spot[0], py: D.spot[1], fn: function () { c2SqItemAct(id); } }); });
  if (c2QA() === CQ.turf && c2TurfN() >= 3 && !c2S().e.talis) out.push({ key: 'c2_town:talis', lab: 'Pick up', x: C2TALIS[0], y: C2TALIS[1] - 62, below: false, ax: C2TALIS[0], ay: C2TALIS[1] + 30, R: 100, cls: ' sqi', sqp: 'talis', px: C2TALIS[0], py: C2TALIS[1], fn: function () { c2Talis(); } }); }
function c2SigX() { var S = c2S(); return ':v51' + C2SQ_IDS.map(function (id) { var s = c2Sq(id); return s.st + '.' + s.k + '.' + s.item; }).join(',') + C2TURF.map(function (t) { return S.e['turf_' + t] ? 1 : 0; }).join('') + (S.e.talis ? 'T' : '') + (SAVE.qOff ? ':o' + Object.keys(SAVE.qOff).filter(function (k) { return SAVE.qOff[k]; }).join(',') : ''); }
/* ---- after a Ch.2 street fight ---- */
function c2BackX(win, st) { var c = st.ctx || {}; c2BackD(win, st); /* v5.3 herb drops */
  if (win && !st.escaped) { if (c.c2pos) c2FoesDown(st); c2SqKill(st.foes || []);
    if (c.c2sq) c2SqItem(c.c2sq);
    if (c.c2fac && typeof c2FacWin === 'function') c2FacWin(c.c2fac);
    var crews = {}; (c.dgks || []).forEach(function (k) { var m = /^(t_[a-z]+)_\d+$/.exec(k); if (m) crews[m[1]] = 1; });
    Object.keys(crews).forEach(function (ck) { var cr = c2Crew(ck), S = c2S(); if (cr && cr.ids.every(function (id, i) { return S.f[ck + '_' + i]; })) c2TurfDown(cr); }); } }

C2SC.turf_neon = [['c2_suit', 'Hnh\u2026 the boss\u2026 will hear about this.', { mood: 'neutral' }], ['ryo', 'Tell him the wall had a crack.', { hype: 1, mood: 'neutral' }], ['aoi', 'One turf down. The canal bridge next.', { mood: 'neutral' }]];
C2SC.turf_bridge = [['c2_boso', 'Our bridge\u2026 two schoolkids\u2026', { mood: 'neutral' }], ['aoi', 'Street marks on both of them. Same pins.', { mood: 'neutral' }], ['ryo', 'Bath Row\u2019s last. Let\u2019s go.', { mood: 'happy' }]];
C2SC.turf_alley = [['c2_hustler', 'Gray coat\u2019s gonna\u2026 skin us\u2026', { mood: 'neutral' }], ['aoi', 'That\u2019s all three crews. Look \u2014 the bridge.', { mood: 'neutral' }], ['ryo', 'Something\u2019s glinting down by the canal.', { mood: 'neutral' }]];
C2SC.talis = [['', '<p class="dim">Wedged in the bridge grate: a gray paper talisman, cracked down the middle. It is warm.</p>'],
  ['aoi', '{slow}A Warden seal\u2026{/slow}{p} turned inside out. Old chalk over the ink.', { mood: 'neutral' }], ['aoi', 'Four lines burned in, all tied to Central Tower. The freight depot.', { mood: 'neutral' }], ['aoi', 'The Sh\u014dtengai arcade. The Neon Game Center. The bathhouse by the station.', { mood: 'neutral' }],
  ['ryo', 'And the fifth line points straight up.{p} The Tower roof.', { hype: 1, mood: 'neutral' }], ['aoi', 'Whoever cracked this is waiting up there. Back to Genji first.', { mood: 'neutral' }]];
C2SC.report2 = [['kurogane', 'A cracked Warden seal.{p} {slow}Those held for generations. This one cracked this month.{/slow}', { cam: 'push', z: 1.45, ms: 2200, mood: 'neutral' }], ['kurogane', 'Four landmarks, four locks. Old chalk on every one.', { mood: 'neutral' }],
  ['kurogane', '{slow}And a man on the Tower roof, pulling the strings.{/slow}', { mood: 'neutral' }], ['ryo', '{brisk}Then we climb.{/brisk}', { hype: 1, mood: 'neutral' }], ['aoi', 'One lock at a time, Kazan.', { mood: 'neutral' }]];
C2Q.cq2_turf = { n: 'Crew Turf', steps: ['Break the Suit wall on the Neon Strip', 'Break the B\u014ds\u014dzoku blockade on the Canal Bridge', 'Break the Hustler ambush on Bath Row', 'Recover the Cracked Gray Talisman (Canal Bridge)', 'Show Genji the talisman'] };
C2QLOC.cq2_turf = ['turf', 'Kitsune-Ch\u016b\u014d \u00b7 Wagashi row, Ch\u016b\u014d-d\u014dri and the west side street'];
C2_INTEL.push([['kurogane', 'Enforcers and bridge raiders stack Guard five, six deep.', { mood: 'neutral' }], ['kurogane', 'Tag in Ryo. Pierce cards \u2014 Liver Hook, Corner-Post Smash \u2014 break the shell.', { mood: 'neutral' }]],
  [['kurogane', 'Punk brawlers and hustler runners throw strings. Two-by-three, three-by-three, two-by-four.', { mood: 'neutral' }], ['kurogane', 'Tag in Aoi. Counter the first hit and the rest never land.', { mood: 'neutral' }]],
  [['kurogane', 'Mixed crews? Aoi opens on the flurry man.', { mood: 'neutral' }], ['kurogane', 'Then switch to Ryo and smash the wall.', { mood: 'neutral' }]],
  [['kurogane', 'Raiders Rev Up: Guard three, next hit plus two.', { mood: 'neutral' }], ['kurogane', 'Break him before the ram. Don\u2019t trade with it.', { mood: 'neutral' }]]);
C2_INTEL.unshift.apply(C2_INTEL, C2_INTEL.splice(6, 4)); /* the switching tips come up first */
CXD.c2_punk = { n: 'Punk Brawler', k: 'Street Crew', img: 'c2_punk_fig', a: 'Yankii in a long tokk\u014dfuku (Murasaki purple \u2014 black pomp, or bleached pomp with a red hachimaki \u2014 or Leopard black) with \u5929\u4e0a\u5929\u4e0b down the back. Flurry Rusher: almost no Guard, 2\u00d73 and 2\u00d74 strings.', b: 'Aoi-favored: a counter blocks the first hit and cancels the rest of the string. Drop: 10% per foe (7% Common, 3% Uncommon, Chapter Two street cards included).' };
CXD.c2_suit = { n: 'Syndicate Enforcer', k: 'Street Crew', img: 'c2_suit_fig', a: 'Double-breasted pinstripe, tinted shades, taped knuckles. Heavy-Guard Bruiser: Iron Shell and Bodyguard Brace stack Guard to 6.', b: 'Ryo-favored: Pierce cards (Liver Hook, Corner-Post Smash, Guard Breaker) strip the Guard. Drop: 10% per foe (7% Common, 3% Uncommon).' };
CXD.c2_boso = { n: 'B\u014ds\u014dzoku Raider', k: 'Street Crew', img: 'c2_boso_fig', a: 'Tokk\u014dfuku long coat, pompadour, surgical mask. Heavy-Guard Bruiser: Guard 4\u20135, then Rev Up (Guard 3, next attack +2) into a 7-damage ram.', b: 'Ryo-favored: Pierce him before the rev pays off. Drop: 10% per foe (7% Common, 3% Uncommon).' };
CXD.c2_hustler = { n: 'Hustler Runner', k: 'Street Crew', img: 'c2_hustler_fig', a: 'Kitsune-no-Yu crew: blue happi over a white shirt, \u6e6f on the back, black slacks. Flurry Rusher: 3\u00d73 low-kick chains, 2\u00d74 flurries, Footwork Bounce to charge spirit.', b: 'Aoi-favored: counter the first kick and the chain stops. Drop: 10% per foe (7% Common, 3% Uncommon).' };

/* ===================== v5.2 Chapter Two, Part C: Full Chapter 2 Completion =====================
 * Four enterable landmarks (Ginko Shotengai Arcade, Neon Game Center, Lantern Alley Bathhouse, Canal / Subway Freight Depot), each
 * with a Turf Sub-Boss guarding a old chalk seal; the Central Tower rooftop shrine (Kagero: the Chapter Two boss, a
 * one-time story fight, 100% Rare); acted Bond decisions; Hidden cover in the streets and landmarks; the Outfit slot (v426 rig
 * wardrobe); data-driven vendors / fences (SHOPS); a dynamic music credit. All art: procedural cel / the hand-built v426 rig. */
var C2LMK = ['arcade', 'game', 'sento', 'depot'], C2V52 = ['mb2_arcade', 'mb2_game', 'mb2_sento', 'mb2_depot', 'c2_boss'], C2V52N = ['npc_fence', 'npc_fence2', 'npc_fence3', 'npc_stall'];
function wUrl(k) { return 'world/' + k + '.webp?v=' + BUILD; }
/* v6.5.64 sukajan: a shopkeeper who used to borrow someone's sprite gets their own cel look (handmade repaint of a base sheet,
   world/<pre>_{walk,idle,map,fig}.webp, made by /workspace/sukajan/work/shop). Same grids as the base, so the base's frame counts carry over. */
function nqOwnLook(id, pre, base) { if (typeof IMG === 'undefined') return;
  ['walk', 'idle', 'map', 'fig'].forEach(function (sh) { IMG[id + '_' + sh] = wUrl(pre + '_' + sh); });
  IMG[id + '_run'] = IMG[id + '_walk']; ['hurt', 'kn', 'lie', 'fig_hurt', 'fig_down'].forEach(function (sh) { IMG[id + '_' + sh] = IMG[id + '_fig']; });
  if (typeof SHC !== 'undefined') { SHC[id + '_walk'] = SHC[base + '_walk'] || 8; SHC[id + '_idle'] = SHC[base + '_idle'] || 4; }
  if (typeof SHR !== 'undefined') SHR[id + '_idle'] = (SHR[base + '_idle'] != null ? SHR[base + '_idle'] : 4);
  if (typeof PT !== 'undefined') PT[id] = id + '_fig'; }
/* the v5.2 sheets are lazy (assets/world): registered by URL, never inlined into index.html */
C2V52.forEach(function (k) { ['walk', 'run', 'kn', 'hurt', 'lie', 'map', 'fig'].forEach(function (s) { if (!IMG[k + '_' + s]) IMG[k + '_' + s] = wUrl((k === 'mb2_sento' ? 'mb2_sentoY' : k) + '_' + s); }); PT[k] = k + '_fig'; BW_IDS[k] = 1; SHC[k + '_walk'] = 8; SHC[k + '_run'] = 8; SHC[k + '_kn'] = 4; SHC[k + '_hurt'] = 4; });
C2V52N.forEach(function (k) { ['walk', 'idle', 'map', 'fig'].forEach(function (s) { if (!IMG[k + '_' + s]) IMG[k + '_' + s] = wUrl(k + '_' + s); }); PT[k] = k + '_fig'; BW_IDS[k] = 1; SHC[k + '_walk'] = 8; SHC[k + '_idle'] = 4; });
IMG.c2_boss_idle = wUrl('c2_boss_idle'); SHC.c2_boss_idle = 4; SHR.c2_boss_idle = 4; /* Kager\u014d breathes when he stands */
NM.mb2_arcade = '\u201cNails\u201d Kuroda'; NM.mb2_game = '\u201cHigh-Score\u201d Jin'; NM.mb2_sento = 'G\u014dda Daiz\u014d'; NM.mb2_depot = 'Foreman Masa'; NM.c2_boss = 'Kager\u014d';
NM.npc_fence = 'Fence \u00b7 Hachi'; NM.npc_fence2 = 'Fence \u00b7 Moku'; NM.npc_fence3 = 'Fence \u00b7 Sora'; NM.npc_stall = 'Rei';
C2K.mb2_arcade = 1.17; C2K.mb2_game = 1.12; C2K.mb2_sento = 1.28; C2K.mb2_depot = 1.2; C2K.c2_boss = 1.22; C2K.npc_fence = 1.12; C2K.npc_fence2 = 1.12; C2K.npc_fence3 = 1.12; C2K.npc_stall = 1.02;
MKO.mb2_arcade = { ryo: 'Tch\u2026 keep the toll, kid. The medallion was never mine anyway.', aoi: 'Counters\u2026 every time\u2026 Fine. The arcade\u2019s yours, Hayase.' };
MKO.mb2_game = { ryo: 'Game over\u2026 for real this time. The gray coat said I\u2019d never lose.', aoi: 'You read my frames\u2026 Nobody reads my frames.' };
MKO.mb2_sento = { ryo: 'Hah\u2026 a young man\u2019s fist\u2026 Open the bath. Let the old folks soak.', aoi: 'Hmph\u2026 a proper bow, a proper beating. The bath is open.' };
MKO.mb2_depot = { ryo: 'Freight\u2019s\u2026 late\u2026 First time in thirty years.', aoi: 'Stopped by a schoolgirl\u2026 the foreman\u2019s union will never let me live it down.' };
MKO.c2_boss = { ryo: 'The Flame\u2026 Centuries later, and you still hit just like him.', aoi: 'The Hayase blade\u2026 Of course. The Wardens always come back.' };
if (STORY && STORY.BOND && STORY.BOND.PAY) C2LMK.forEach(function (k) { STORY.BOND.PAY['c2lm_' + k] = { best: 120, mid: 60, clash: 24 }; });

/* ---------- the landmark rooms (pictures: tools/v502/rooms.js; collision boxes = the painted props) ---------- */
var C2LM = {
  arcade: { n: 'Ginko Sh\u014dtengai Arcade', door: 'arcade', boss: 'mb2_arcade', bat: [640, 320], T: [640, 450], S: [450, 470], seal: [680, 156], sealAt: [680, 300], surf: 'stone',
    block: [[540, 200, 740, 262], [180, 360, 344, 470], [934, 498, 1106, 610], [100, 600, 160, 810], [1050, 150, 1170, 280]], hide: [[1040, 285, 1180, 335], [190, 300, 330, 356]],
    guards: [['c2_punk', 420, 600, 170], ['c2_hustler', 860, 720, 150]], note: 'The covered arcade. The toll booth is shut.' },
  game: { n: 'Neon Game Center', door: 'gamectr', boss: 'mb2_game', bat: [640, 300], T: [640, 440], S: [860, 470], seal: [760, 156], sealAt: [800, 280], surf: 'concrete',
    block: [[520, 180, 760, 240], [200, 330, 520, 400], [760, 330, 1080, 400], [140, 560, 300, 680], [980, 560, 1140, 680]], hide: [[150, 690, 290, 742], [210, 408, 510, 452]],
    guards: [['c2_punk', 380, 520, 160], ['c2_suit', 900, 500, 150]], note: 'Cabinets, claw machines, a prize counter. The medallion is on the prize-room lock.' },
  sento: { n: 'Kitsune-no-Yu Bathhouse', door: 'sento', boss: 'mb2_sento', bat: [400, 560], T: [400, 690], S: [600, 720], seal: [370, 250], sealAt: [370, 440], surf: 'stone', multiRoom: 1,
    block: [[300, 180, 980, 420], [100, 300, 170, 600], [880, 570, 1060, 700], [200, 624, 250, 650]], hide: [[180, 600, 270, 690], [890, 708, 1050, 760]],
    guards: [['c2_suit', 520, 600, 160], ['c2_hustler', 800, 520, 140]], note: 'Lantern Alley\u2019s old sent\u014d. The boiler-room door wears the medallion.' },
  depot: { n: 'Subway Freight Depot', door: 'depot', boss: 'mb2_depot', bat: [600, 400], T: [600, 530], S: [500, 600], seal: [980, 156], sealAt: [980, 330], surf: 'concrete',
    block: [[200, 150, 760, 310], [900, 360, 1040, 520], [260, 500, 400, 660], [660, 540, 860, 700]], hide: [[890, 525, 1050, 575], [250, 665, 410, 715]],
    guards: [['c2_boso', 820, 440, 130], ['c2_boso', 420, 770, 150]], note: 'Night freight under the canal. The medallion is on the cargo-lift shutter.' },
  roof: { n: 'Central Tower \u00b7 Rooftop Shrine', door: 'tower', boss: 'c2_boss', bat: [640, 380], T: [640, 520], S: [520, 560], seal: [640, 212], sealAt: [640, 300], surf: 'concrete', roof: 1,
    block: [[556, 160, 724, 270], [505, 290, 535, 400], [745, 290, 775, 400], [180, 600, 320, 680], [960, 600, 1100, 680], [1060, 230, 1180, 410]], hide: [[170, 690, 330, 742], [950, 690, 1110, 742]],
    guards: [], note: 'The hokora on the Tower roof. The fifth line on the talisman.' } };
Object.keys(C2LM).forEach(function (k) { var L = C2LM[k], id = 'c2_' + k; C2R[k] = id;
  var ex = L.roof ? { id: 'exit', r: [565, 850, 715, 905], at: [640, 870], face: 0 } : { id: 'exit', r: [575, 870, 705, 950], at: [640, 905], face: 0 };
  INT[id] = { id: id, n: L.n, w: 1280, h: 960, src: 'world/c2_' + k + '.webp', cell: 15, dg: 'c2', c2: k, c2lm: 1, deep: 1, safe: 0, mus: 'c2complex',
    open: L.roof ? [[90, 175, 1190, 905]] : [[95, 175, 1185, 878], [585, 870, 695, 948]], base: L.block, block: L.block, 'in': [640, 820, 3], back: [640, 820, 3], spots: [ex] };
  TAGS_IN[id] = {}; });
function c2Lm() { var k = c2Room(); return k && C2LM[k] ? k : null; }
function c2DoorOf(k) { if (k === 'gym' || k === 'clinic') return C2W.doors[k]; var L = C2LM[k]; if (!L) return C2W.doors.clinic;
  if (C2W.locked && C2W.locked[L.door]) { var q = C2W.locked[L.door]; return { r: q.r, at: q.at, out: [q.at[0], q.at[1]] }; } return C2W.doors[L.door]; }
function c2Seals() { var S = c2S(); return C2LMK.filter(function (k) { return S.e['seal_' + k]; }).length; }
function c2ArcadeUnlocked() { try { var S = c2S(), e = (S && S.e) || {}; if (typeof c2BaseUnlocked === 'function' && c2BaseUnlocked('arc')) return true; return !!(e.baseOpen_arc || e.guardGone_arcade || e.seal_arcade || e.seal_depot || e.n13done || e.n13arc || (e.n13 && e.n13.st) || (e.ns && (e.ns.postMasaDone || e.ns.debrief)) || (SAVE && SAVE.mb && SAVE.mb.mb2_arcade)); } catch (eAu) { return false; } }
function c2LmOpen(k) { var S = c2S(); if (k === 'roof') return c2Seals() >= C2LMK.length; if (k === 'arcade' && c2ArcadeUnlocked()) return true; return S.q[CQ.locks] != null || !!S.e.ch2done || (k === 'arcade' && !!S.e.seal_arcade); } /* GGD-388: a beaten arcade stays open (any holder, happy) */
/* v6.7.16 (Update 10): Approved DMC-style orange boss recommended-level slide-in notice (docs/design/boss_level_notice/SPEC.md).
 * Replaces the old floating boss card above the door (.bdh362) and never shows any "Enter anyway?" prompt or buttons.
 * Orange #ff8a3d at every level; fixed screen layer (left:0, top:664px, 316x94, pointer-events:none). */
var BDH = { el: null, k: '', armed: {}, showing: null, timer: null, inTown: false };
function bdhNailsArcadeQuiet() { /* Ernest 7889075563 #1: on Nails' route Ginkgo Arcade is Nails' own base (never a boss door for Ryo) once Masa is down: no BOSS / recommended-level card outside it */ try { var e = (c2S() && c2S().e) || {}; return e.run_fac === 'arc' && !!(e.seal_depot || e.baseOpen_arc || (e.ns && (e.ns.postMasaDone || e.ns.postMasaFlow))); } catch (eB) { return false; } }
function bdhBossLv(k) { var L = C2LM[k], b = L && XP3.BOSS[L.boss]; if (!b) return 0; return c2BossLv(b, 5); } /* GGD-218: the shared helper (by the order the rivals fall) */
function c2BossDoorOpen(k) { /* v6.7.16: single source of truth for boss HQ open/locked state (door visuals, entry, and boss level notice) */
  if (typeof c2LmOpen !== 'function' || !c2LmOpen(k)) return false;
  if (k !== 'roof' && window.C2_GUARD_OK && typeof window.c2DoorGuardOpen === 'function' && !window.c2DoorGuardOpen(k)) return false;
  return true;
}
function bdhHoldSnap() { /* v6.7.16: an overlay (phone menu/map #wpause, Settings, sting, item or level card) can pause CSS transitions, which would freeze the slide-out mid-way and leave the notice visible over the transparent #wpause backdrop; snap it off-screen (or transparent) at once instead */
  try {
    if (!BDH.el) return;
    var red = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    BDH.el.style.transition = 'none';
    if (red) BDH.el.style.opacity = '0'; else BDH.el.style.transform = 'translateX(-112%)';
  } catch (eH) {}
}
function bdhShowSnap() { try { if (BDH.el) { BDH.el.style.transition = ''; BDH.el.style.transform = ''; BDH.el.style.opacity = ''; } } catch (eS) {} }
function bdhHideEarly() {
  if (BDH.timer) { clearTimeout(BDH.timer); BDH.timer = null; }
  if (BDH.el) BDH.el.classList.remove('on'); bdhShowSnap();
  BDH.showing = null;
}
function bdhLeave() {
  BDH.armed = {};
  BDH.inTown = false;
  bdhHideEarly();
}
function bdhTick() { try {
  var inTown = !!(W.on && W.ryo && c2On() && c2Room() === 'town');
  if (!inTown) {
    if (BDH.inTown || BDH.showing || Object.keys(BDH.armed).length) bdhLeave();
    return;
  }
  BDH.inTown = true;
  if (window.FFF_BDOOR_ALL && typeof window.FFF_BDOOR_ALL.syncTownDoors === 'function') {
    try { window.FFF_BDOOR_ALL.syncTownDoors(); } catch (eSync) {}
  }
  var blocked = !!(W.dlg || W.cut || document.querySelector('#game.on,#wpause.on,#wcards.on,#wenh.on,#set.on,#settings.on,#nqsting,#gfind.on,#wlvc.on')); /* v6.7.16: also Settings (#settings), turf-capture stings (#nqsting), the item-found card (#gfind, z-index 72) and level-up cards (#wlvc, z-index 950); Settings in the phone menu is #wpause.on */
  if (blocked) {
    if (BDH.el && !BDH.showing && BDH.el.style.transition !== 'none' && BDH.el.getBoundingClientRect().left > -300) bdhHoldSnap(); /* already sliding out when the overlay opened: finish it off-screen instead of freezing mid-slide */
    if (BDH.showing && BDH.el && BDH.el.classList.contains('on')) { if (BDH.timer) { clearTimeout(BDH.timer); BDH.timer = null; } (BDH.el.classList.remove('on'), bdhHoldSnap()); BDH.showing = null; } /* already shown: slide out rather than draw over the overlay */
    return;
  }
  var show = null, bd = 1e9;
  Object.keys(C2LM).forEach(function (k) {
    var L = C2LM[k];
    if (!L.boss || (SAVE.mb && SAVE.mb[L.boss]) || !c2BossDoorOpen(k)) return;
    if (k === 'arcade' && bdhNailsArcadeQuiet()) return;
    var D = c2DoorOf(k); if (!D || !D.r) return;
    var cx = (D.r[0] + D.r[2]) / 2, cy = (D.r[1] + D.r[3]) / 2;
    var dx = W.ryo.x - cx, dy = W.ryo.y - cy, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 320) { BDH.armed[k] = true; return; }
    if (d < 240 && BDH.armed[k] !== false && d < bd) { bd = d; show = { k: k, d: d }; }
  });
  if (!show) return;
  if (!BDH.el || !BDH.el.isConnected) {
    BDH.el = document.createElement('div');
    BDH.el.className = 'bdh362';
    document.body.appendChild(BDH.el);
  }
  var pl = playerLv(), bl = bdhBossLv(show.k), rec = Math.max(1, bl - 1), key = show.k + ':' + pl + ':' + rec;
  BDH.armed[show.k] = false;
  BDH.k = key;
  BDH.showing = { k: show.k, pl: pl, rec: rec, at: Date.now() };
  if (BDH.timer) { clearTimeout(BDH.timer); BDH.timer = null; }
  BDH.el.classList.remove('on'); bdhShowSnap();
  BDH.el.innerHTML = '<div class="plate"></div><div class="tag"><b>Boss</b></div><div class="nm">' + C2LM[show.k].n + '</div><div class="ln l1 rec">Recommended <b>Lv ' + rec + '</b></div><div class="ln l2 you">You\u2019re <b>Lv ' + pl + '</b></div>';
  void BDH.el.offsetWidth;
  BDH.el.classList.add('on');
  ev('world:bdh:' + key);
  var red = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  BDH.timer = setTimeout(function () {
    BDH.timer = null;
    if (BDH.el) BDH.el.classList.remove('on'); bdhShowSnap();
    BDH.showing = null;
  }, red ? 3200 : 3260);
} catch (e) { } }
window.FFF_BDH = { state: BDH, tick: bdhTick, leave: bdhLeave, hide: bdhHideEarly, bossDoorOpen: c2BossDoorOpen };
setInterval(bdhTick, 120);
/* the town: landmark doors + the vendors */
if (C2W) {
  ['arcade', 'gamectr', 'sento'].forEach(function (d) { var D = C2W.doors[d]; if (D) c2Sp.push({ id: 'lm_' + D.to, r: D.r, at: D.at, face: 3, lab: 'Enter' }); });
  c2Sp.forEach(function (s) { if (s.id === 'lk_depot') s.lab = function () { return c2LmOpen('depot') ? 'Yard gate' : 'Look'; }; /* GGD-326: the open yard gate is a named tap target, never a floating Enter word */ if (s.id === 'lk_tower') s.lab = function () { return c2LmOpen('roof') ? 'Elevator' : 'Look'; }; });
}
C2_PLAN_N.exit = 'Exit';

/* ---------- t1188u: scripted walks for Ryo / Aoi (the walker sheets step; frame() leaves them alone while actMove is set) ---------- */
/* CH2-PLAYTEST-FIX #11 (Erik's Ch2 playtest: Flip walked straight through the moored flower boat): scripted walkers path around solids.
 * c2Route = 8-way A* over the walk grid (okAt) on the current map, plus the solid props NPCs may never cross (the flower boat: its floor cells are open
 * for Ryo's herb pick only), string-pulled; c2Walk and the W.c2a mover in c2Frame both follow it when the straight line is blocked. */
var C2_NPC_SOLID = []; /* v6.7.24: canal flower boat removed */
function c2SolidAt(x, y) { try { if (c2Room() !== 'town') return null; } catch (e) { return null; } for (var i = 0; i < C2_NPC_SOLID.length; i++) { var q = C2_NPC_SOLID[i]; if (x > q[1] - 12 && x < q[3] + 12 && y > q[2] - 12 && y < q[4] + 12) return q[0]; } return null; }
function c2WalkOk(x, y, lead) { if (typeof okAt === 'function' && !okAt(x, y)) return false; return lead ? true : !c2SolidAt(x, y); }
function c2LineOk(x0, y0, x1, y1, lead) { var d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 8)); for (var i = 1; i <= n; i++) { var t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (!c2WalkOk(x, y, lead) || !c2WalkOk(x - 8, y, lead) || !c2WalkOk(x + 8, y, lead)) return false; } return true; }
function c2Route(x0, y0, x1, y1, lead) { if (c2LineOk(x0, y0, x1, y1, lead)) return [[x1, y1]]; if (!c2WalkOk(x1, y1, lead)) return null;
  var C = (typeof CELL === 'number' && CELL > 0) ? CELL : 30, mx = Math.max(0, Math.min(x0, x1) - 700), my = Math.max(0, Math.min(y0, y1) - 700), w = Math.ceil((Math.abs(x1 - x0) + 1400) / C) + 1, h = Math.ceil((Math.abs(y1 - y0) + 1400) / C) + 1;
  var cx = function (i) { return mx + (i % w) * C + C / 2; }, cy = function (i) { return my + ((i / w) | 0) * C + C / 2; }, idx = function (x, y) { var a = Math.floor((x - mx) / C), b = Math.floor((y - my) / C); return a < 0 || b < 0 || a >= w || b >= h ? -1 : b * w + a; };
  var si = idx(x0, y0), ti = idx(x1, y1); if (si < 0 || ti < 0) return null; var ok = new Int8Array(w * h), g = new Float32Array(w * h).fill(1e9), from = new Int32Array(w * h).fill(-1), cl = new Uint8Array(w * h), open = [[0, si]], it = 0;
  var okc = function (i) { if (!ok[i]) ok[i] = c2WalkOk(cx(i), cy(i), lead) ? 1 : -1; return ok[i] > 0; }; g[si] = 0;
  var hh = function (i) { return Math.hypot(cx(i) - x1, cy(i) - y1) / C; };
  var hpush = function (e) { open.push(e); var k = open.length - 1; while (k > 0) { var pp = (k - 1) >> 1; if (open[pp][0] <= open[k][0]) break; var t = open[pp]; open[pp] = open[k]; open[k] = t; k = pp; } };
  var hpop = function () { var top = open[0], last = open.pop(); if (open.length) { open[0] = last; var k = 0; for (;;) { var l = 2 * k + 1, rr = l + 1, m = k; if (l < open.length && open[l][0] < open[m][0]) m = l; if (rr < open.length && open[rr][0] < open[m][0]) m = rr; if (m === k) break; var t = open[m]; open[m] = open[k]; open[k] = t; k = m; } } return top; };
  while (open.length && it++ < 40000) { var cur = hpop()[1]; if (cl[cur]) continue; if (cur === ti) break; cl[cur] = 1;
    var ax = cur % w, ay = (cur / w) | 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; var nx = ax + dx, ny = ay + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; var ni = ny * w + nx; if (cl[ni] || !okc(ni)) continue; if (dx && dy && (!okc(ay * w + nx) || !okc(ny * w + ax))) continue;
      var ng = g[cur] + (dx && dy ? 1.414 : 1); if (ng < g[ni]) { g[ni] = ng; from[ni] = cur; hpush([ng + hh(ni), ni]); } } }
  if (from[ti] < 0 && ti !== si) return null; var pts = [], i2 = ti; while (i2 !== si && i2 >= 0) { pts.push([cx(i2), cy(i2)]); i2 = from[i2]; } pts.reverse(); pts[pts.length - 1] = [x1, y1];
  var out = [], px = x0, py = y0, k2 = 0; while (k2 < pts.length) { var j = pts.length - 1; while (j > k2 && !c2LineOk(px, py, pts[j][0], pts[j][1], lead)) j--; out.push(pts[j]); px = pts[j][0]; py = pts[j][1]; k2 = j + 1; } return out; }
function c2Walk(s, x, y, sp, done) { if (!s || !s.el) { if (done) done(); return; } if (!s._rtIn && !s._noRoute) { var lead = s === W.ryo || s === W.aoi, RP = null; try { RP = c2Route(s.x, s.y, x, y, lead); } catch (eR) { RP = null; } if (RP && RP.length > 1) { s._rtIn = 1; ev('world:c2:walk:route:' + RP.length); var i0 = 0, nx = function () { if (i0 >= RP.length) { s._rtIn = 0; if (done) done(); return; } var q = RP[i0++]; c2Walk(s, q[0], q[1], sp, nx); }; nx(); return; } } /* CH2-PLAYTEST-FIX #11 */ s.actMove = 1; var wkT = s._wkTok = (s._wkTok | 0) + 1; /* Ernest 7889075563 #4: a newer c2Walk on the same sprite cancels an older walk still stepping (e.g. Aoi's dshut exit walk carried across the fade into the Arcade) */ var run = sp > 160; s.run = run; var last = performance.now(), t0 = last, lim = 1000 * (Math.hypot(x - s.x, y - s.y) / Math.max(20, sp)) + 2500;
  ev('world:c2:walk:' + (s === W.ryo ? 'ryo' : s === W.aoi ? 'aoi' : 'npc'));
  (function step() { if (s._wkTok !== wkT) return; var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    var dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy), mv = (root.FFF_NGSKIP && root.FFF_NGSKIP.ff) ? d : Math.min(d, sp * dt);
    if (d < 1.5 || now - t0 > lim || !s.el.parentNode) { s.actMove = 0; s.run = false; if (s.walker) animWalk(s, 0); else waddle(s, 0, s.fa); place(s, 0); if (done) done(); return; }
    s.x += dx / d * mv; s.y += dy / d * mv;
    if (s.walker) { s.dir = faceDir(s.dir, dx, dy); animWalk(s, mv); if (s === W.ryo) trail(s.x, s.y); } else { s.fa = Math.atan2(dy, dx); place(s, 0); waddle(s, mv, s.fa); }
    requestAnimationFrame(step); })(); }
function c2WalkAll(L, done) { var n = L.length; if (!n) { if (done) done(); return; } L.forEach(function (q) { c2Walk(q[0], q[1], q[2], q[3], function () { if (--n === 0 && done) done(); }); }); }
function c2WalkPath(s, pts, sp, done) { var i = 0; function next() { if (i >= pts.length) { if (done) done(); return; } var p = pts[i++]; c2Walk(s, p[0], p[1], sp, next); } next(); }
function c2Face(s, x, y) { if (s && s.walker) { s.dir = Math.abs(x - s.x) > Math.abs(y - s.y) ? (x < s.x ? 1 : 2) : (y < s.y ? 3 : 0); animWalk(s, 0); place(s, 0); } }
function c2Ok(x, y, fx, fy) { return okAt(x, y) ? [x, y] : [fx, fy]; }

/* ---------- landmark population ---------- */
function c2LmPop(k) { var L = C2LM[k], S = c2S(); if (!L) return;
  var se = document.createElement('i'); se.className = 'c2seal' + (S.e['seal_' + k] ? ' broke' : ''); se.style.left = L.seal[0] + 'px'; se.style.top = L.seal[1] + 'px'; se.style.zIndex = 100 + L.seal[1] + 40; se.innerHTML = '<b></b>'; layer.appendChild(se); W.ints.push({ el: se }); W.c2n.seal = se;
  L.guards.forEach(function (g, i) { var key = 'lm_' + k + '_' + i, id = g[0]; if (S.f[key]) return; var s = intSprite(id + '_map', SPH * (C2K[id] || 1.15), 'dgfoe'); s.el.classList.add('foe', 'c2foe'); s.el.dataset.cel = 1;
    s.x = g[1]; s.y = g[2]; place(s, 0); W.dgF.push({ key: key, id: id, s: s, hx: s.x, hy: s.y, tx0: g[1], ty0: g[2], tr: g[3], c2: 1, grp: 'lm_' + k, crew: 'lm_' + k, tx: null, ty: null, wait: 0.8 + Math.random() * 1.5, st: 'walk', stun: 0, lv: 6 }); });
  if (c2BossUp(k)) { var b = c2Npc(L.boss, L.bat[0], L.bat[1], Math.PI / 2); b.el.classList.add('foe', 'c2lmboss'); b.el.dataset.mb = L.boss; if (k === 'sento') { b.el.dataset.deepBoss = '1'; b.el.style.visibility = 'hidden'; } W.c2n.boss = b; }
  else if (S.e['seal_' + k] || k === 'roof') { /* beaten: removed from the room for good */ }
  W.cool = Math.max(W.cool, 2.5); /* a breath at the door before the crew can spot you */
  ev('world:c2:lm:pop:' + k + ':' + W.dgF.length + ':' + (W.c2n.boss ? 1 : 0)); }
function c2BossUp(k) { var L = C2LM[k], S = c2S(); if (!L) return false; if (k === 'roof') return !S.e.bossWon; if (k === 'sento' && (S.e.seal_sento || S.e.down_bat)) return false; return !beaten(L.boss); }
function c2LmAutoBoss(k) {
  if (!c2BossUp(k)) return false;
  var rt = typeof c2BossRoute === 'function' ? c2BossRoute() : '*';
  if (k === 'sento') {
    /* GG-279: multi-room boss HQ — Goda lives ONLY in deep boiler room (Area E), never auto-triggered in entrance */
    return false;
  }
  if (k === 'arcade') {
    if (rt !== 'arc') return true;
    try { var tk = c2S().e.tkq; if (tk && tk.toll && (tk.toll.st === 'boss' || tk.toll.st === 'fight')) return true; } catch (eT) {}
    try { var ca = c2S().e.ca; if (ca && ca.heist && ca.heist.st === 'door') return true; } catch (eC) {}
    return false;
  }
  return false;
}
function c2LmArrive(k) { var S = c2S(), L = C2LM[k]; if (!L) return;
  var autoBoss = c2LmAutoBoss(k);
  var startBoss = function () { if (c2Room() !== k || !c2BossUp(k)) return;
    try { var ca = S.e.ca; if (k === 'arcade' && ca && ca.heist && ca.heist.st === 'door' && root.FFF_CA && typeof FFF_CA.doorScene === 'function') { if (!FFF_CA._doorLive) FFF_CA.doorScene(); return; } } catch (eCa) {}
    if (W.c2n && W.c2n.boss) c2LmBoss(k); };
  if (!S.e['in_' + k]) { S.e['in_' + k] = 1; save(); if (k === 'roof') { c2Now(function () { c2RoofCine(); }); return; }
    c2Now(function () { scene(null, C2SC['lm_' + k + '_in'], function () {
      if (autoBoss) { startBoss(); return; }
      if (!S.e.hideTip) { S.e.hideTip = 1; save(); helpTip('c2hide', { t: 'Hidden', h: '<p>Step into the <b>dark cover</b> (crates, dumpsters, the shadowed nooks indoors) and you are <b>Hidden</b>: the crews only spot you up close.</p><p>Strike from cover and it is an <b>ambush from behind</b>.</p>' }); } }); }); return; }
  if (k === 'roof' && c2BossUp('roof')) c2Now(function () { c2RoofCine(); });
  else if (autoBoss) c2Now(startBoss); }

/* ---------- the turf sub-boss: confront, Aoi's call (acted), the run-up clash, the medallion ---------- */
function c2LmBoss(k) { if (!c2BossUp(k)) { ev('world:c2:lm:skip:beaten:' + k); return; } var L = C2LM[k], S = c2S(), b = W.c2n && W.c2n.boss; if (!b || (b.el && b.el.style.visibility === 'hidden') || W.c2busy || W.busy) return; W.c2busy = 1; W.path = []; W.ryo.v = 0; stickEnd(); ev('world:c2:lm:confront:' + k);
  c2Face(W.ryo, b.x, b.y); waddle(b, 0, Math.atan2(W.ryo.y - b.y, W.ryo.x - b.x));
  var go = function () { W.c2busy = 0; if (!c2BossUp(k)) return; c2LmFight(k); };
  if (S.e['met_' + k]) { W.ngsTag = 'c2_boss_intro'; scene(null, [[L.boss, C2SC.again[k]]], go); return; }
  S.e['met_' + k] = 1; save();
  bossEnt(L.boss, C2SC['lm_' + k], function () { bondAsk('c2lm_' + k, function (L2) { /* v6.5.63: first meeting = MGS arrival (camera reveal, card, directed lines) */ var p = ((STORY.bond(SAVE) || {}).picks || {})['c2lm_' + k] || (STORY.bond(SAVE) || {}).path || 'balanced'; /* v6.5.63 ch2-bond: no pick (Punk sento: c2_goda replaces it) acts out the locked path */
    c2LmAct(k, p, function () { if (L2 && L2.length) scene(null, L2, go); else go(); }); }); }); }
/* the acted answer: they physically do what was picked before the clash */
function c2LmAct(k, p, done) { var L = C2LM[k], b = W.c2n.boss, r = W.ryo, a = W.aoi, kk = 1 / Math.max(0.25, cinK()); ev('world:c2:lm:act:' + k + ':' + p);
  W.cut = true; sLock(1, 'c2act');
  var fin = function () { c2Face(r, b.x, b.y); c2Face(a, b.x, b.y); W.cut = false; sLock(0, 'c2act'); resetTrail(r.x, r.y, r.dir); ev('world:c2:lm:acted:' + k + ':' + p); done(); };
  var T = c2Ok(L.T[0], L.T[1], r.x, r.y), S2 = c2Ok(L.S[0], L.S[1], r.x, r.y);
  if (p === 'fierce') { bubbleOn(b, '!'); AU.play('fist', { gain: 0.4 }); c2WalkAll([[r, T[0], T[1], 220 * kk], [a, T[0] + 70, T[1] + 50, 170 * kk]], fin); }
  else if (p === 'strategic') { bubbleOn(b, '?'); c2WalkAll([[r, S2[0], S2[1], 120 * kk], [a, S2[0] + 54, S2[1] + 30, 120 * kk]], function () { c2WalkAll([[r, (S2[0] + T[0]) / 2, T[1] - 10, 110 * kk], [a, (S2[0] + T[0]) / 2 + 60, T[1] + 30, 110 * kk]], fin); }); }
  else { c2WalkAll([[r, T[0] - 36, T[1] + 30, 90 * kk], [a, T[0] + 40, T[1] + 34, 90 * kk]], function () { bubbleOn(r, '\u2026'); setTimeout(fin, Math.round(380 * cinK())); }); } }
function c2LmFight(k) { var L = C2LM[k], b = W.c2n && W.c2n.boss; if (!b || !c2BossUp(k)) return; ev('world:c2:lm:fight:' + k);
  var seal = (typeof SEAL_POW === 'object' && SEAL_POW[k]) || '';
  W.fwRafNext = 1; ev('world:basewalk:charge:lm_' + k); fight([L.boss], false, { dg: 'c2', dgk: 'lm_' + k + '_boss', mini: L.boss, c2lm: k, c2boss: k === 'roof' ? 1 : undefined, bondMid: k === 'roof' && window.BONDM && BONDM.MOM && BONDM.MOM.c2_kagero ? { id: 'c2_kagero', round: 2 } : undefined, charge: [b], ruT: b, seal: seal, fastWalk: 1 }); W.fwRafNext = 0; }
var c2LieHold = null; /* v6.5.63 ch2-bond: set by the c2_goda block */
function c2LmBack(win, st) { var c = st.ctx || {}, k = c.c2lm, L = C2LM[k], b = W.c2n && W.c2n.boss; if (!L) return; W.c2busy = 0;
    if (win && !st.escaped) { if (b) { var bx = b.x, by = b.y; b.el.classList.add('out'); setTimeout(function () { b.el.remove(); }, 500); W.c2n.boss = null;
      var le = k === 'roof' ? lieEl(L.boss, L.bat[0], L.bat[1] - 24, C2K[L.boss]) : lieEl(L.boss, bx, by, C2K[L.boss]); /* v5.3: the roof boss lies where the duel ends (no drift into the shrine rail) */ if (le) { le.classList.add('c2lie'); layer.appendChild(le); W.ints.push({ el: le }); if (typeof c2LieHold === 'function' && c2LieHold(k, le, bx, by)) { /* v6.5.63 ch2-bond: c2_goda owns the lying sprite until its scene ends */ } else { setTimeout(function () { le.classList.add('fade'); }, 6000); setTimeout(function () { le.remove(); }, 7000); } } c2Smoke(bx, by); }
    if (k !== 'roof') { try { var Sd = c2S(), fd = typeof C2S_FAC === 'object' && C2S_FAC[k], ownD = Sd.e.run_fac && fd === Sd.e.run_fac; if (!ownD && fd) Sd.e['down_' + fd] = 1; } catch (eD) {} }
    ev('world:c2:lm:beaten:' + k);
    if (k === 'roof') { setTimeout(function () { c2Final(); }, 900); return; }
    setTimeout(function () { W.ngsTag = 'c2_boss_outro'; scene(null, typeof c2BossOut === 'function' ? c2BossOut(k) : C2SC['lm_' + k + '_out'], function () { c2LmSeal(k); }); }, 900); }
  else if (b) { b.x = L.bat[0]; b.y = L.bat[1]; b.runK = 0; place(b, 0); waddle(b, 0, Math.PI / 2); } }
function c2LmSeal(k) { var L = C2LM[k], S = c2S(); if (!L || S.e['seal_' + k]) return; var r = W.ryo, P = c2Ok(L.sealAt[0], L.sealAt[1], r.x, r.y); W.cut = true; sLock(1, 'c2seal');
  c2Walk(r, P[0], P[1], 150 / Math.max(0.25, cinK()), function () { c2Face(r, L.seal[0], L.seal[1]); rdyOn(r, 3);
    setTimeout(function () { var se = W.c2n && W.c2n.seal; if (se) se.classList.add('broke'); AU.play('fire_whoosh', { gain: 0.6 }); rdyOff(r);
      S.e['seal_' + k] = 1; if (typeof c2RecordBossClear === 'function' && CH2_BOSS_ROOMS[k]) c2RecordBossClear(k, { flags: ['seal_' + k], save: false }); var n = c2Seals(); save(); ev('world:c2:seal:' + k + ':' + n); W.cut = false; sLock(0, 'c2seal'); resetTrail(r.x, r.y, r.dir);
      if (c2QA() === CQ.locks) c2QStep(CQ.locks, n);
      scene(null, n >= C2LMK.length ? C2SC.seal4 : [['aoi', C2SC.sealN[n] || 'Another medallion down.']], function () { if (n >= C2LMK.length) if (typeof sayKey === 'function') sayKey('c2', 'elevator_live'); else toast(C2SC.sealToast || 'Central Tower: the rooftop elevator is live.'); c2SqRefresh(); }); }, Math.round(500 * cinK())); }); }

/* ---------- the rooftop: Kagero (one time) ---------- */
function c2RoofCine() { var S = c2S(), b = W.c2n && W.c2n.boss, r = W.ryo, a = W.aoi, kk = 1 / Math.max(0.25, cinK()); if (!b || W.c2busy) return; W.c2busy = 1; ev('world:c2:roof:cine:' + (S.e.roofMet ? 2 : 1));
  W.cut = true; sLock(1, 'c2roof'); W.path = [];
  var L = C2LM.roof, go = function () { W.cut = false; sLock(0, 'c2roof'); resetTrail(r.x, r.y, r.dir); W.c2busy = 0; c2LmFight('roof'); };
  c2WalkAll([[r, L.T[0] - 30, L.T[1] + 40, 100 * kk], [a, L.T[0] + 50, L.T[1] + 56, 100 * kk]], function () { c2Face(r, b.x, b.y); c2Face(a, b.x, b.y); waddle(b, 0, Math.PI / 2);
    if (S.e.roofMet) { W.ngsTag = 'roof_intro'; scene(null, [[L.boss || 'c2_boss', C2SC.again.roof]], function () { W.cut = true; go(); }); return; }
    S.e.roofMet = 1; save(); W.ngsTag = 'roof_intro'; scene(null, typeof c2RoofLines === 'function' ? c2RoofLines() : C2SC.roof, function () { W.cut = true; go(); }); }); }
function c2Final() { var S = c2S(); if (S.e.ch2done) return; S.e.bossWon = 1; save(); ev('world:c2:boss:won');
  W.ngsTag = 'ch2_ending'; scene(null, C2SC.roofOut, function () { S.e.ch2done = 1; SAVE.ch2 = 1; if (typeof c2RecordBossClear === 'function') c2RecordBossClear('roof', { flags: ['bossWon', 'ch2done'], save: false }); if (c2QA() === CQ.locks) { c2QStep(CQ.locks, 5); c2QDone(CQ.locks, true); } save(); hud();
    var se = W.c2n && W.c2n.seal; if (se) se.classList.add('broke'); AU.play('pl_heal', { gain: 0.6 });
    qBanner('CHAPTER TWO', 'Fall Three, Burn Four', 'Complete'); /* GG-291: approved end banner CHAPTER TWO / Fall Three, Burn Four / Complete */ ev('world:c2:complete'); c2SqRefresh(); }); }

/* ---------- the main quest: Four Desires ---------- */
C2Q.cq2_locks = { n: 'Four Corners', steps: ['Clear the Ginko Sh\u014dtengai Arcade', 'Clear the Neon Game Center', 'Clear the station bathhouse', 'Clear the Subway Freight Depot', 'Take the Central Tower elevator to the roof', 'Defeat Kager\u014d atop Central Tower'] };
C2QLOC.cq2_locks = ['locks', 'Kitsune-Ch\u016b\u014d \u00b7 Ginko Arcade, Neon Game Center, Kitsune-no-Yu, freight depot'];
var C2LMZ = { arcade: 'Sh\u014dtengai south gate', game: 'Neon Strip', sento: 'Lantern Alley', depot: 'South quay (east)', roof: 'South quay \u00b7 Central Tower' };
function c2LocksT() { var S = c2S(), k = c2Room(), nx = C2LMK.filter(function (q) { return !S.e['seal_' + q]; })[0] || 'roof', L = C2LM[nx];
  if (k === nx) { var b = W.c2n && W.c2n.boss; return b ? { room: nx, x: b.x, y: b.y - 90, lab: NM[L.boss].replace(/\u201c|\u201d/g, ''), loc: L.n + ' \u00b7 ' + NM[L.boss] } : { room: nx, x: L.seal[0], y: L.seal[1] + 40, lab: 'Door', loc: L.n + ' \u00b7 the door' }; }
  var d = c2DoorOf(nx); return { room: 'town', x: d.at[0], y: d.at[1] - 80, lab: nx === 'roof' ? 'Tower' : L.n.split(' ')[0], loc: C2LMZ[nx] + ' \u00b7 ' + L.n }; }
function c2LocksStart() { var S = c2S(); if (S.q[CQ.locks] != null || S.qa || !c2PreLocks()) return false; c2QStart(CQ.locks); ev('world:c2:locks:start'); return true; }

/* ---------- Hidden cover (streets + landmarks) ---------- */
function c2HideAt(x, y) { var k = c2Room(); if (!k) return null; var H = k === 'town' ? (C2W.hides || []).map(function (h) { return { id: h.id, r: h.r }; }) : C2LM[k] ? C2LM[k].hide.map(function (r, i) { return { id: 'h_' + k + i, r: r }; }) : [];
  for (var i = 0; i < H.length; i++) { var r = H[i].r; if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return { id: H[i].id, r: [r[0], r[1], r[2] - r[0], r[3] - r[1]] }; } return null; }

/* ---------- SHOPS: data-driven vendors + back-alley fences ----------
 * item kinds: outfit | gear | soda | heal | card | intel | key. cost (yen), stock (per save), unlock (predicate) + why (locked text). */
var OF_N = { hoodie: 'Downtown Hoodie', rider: 'B\u014ds\u014dzoku Rider Jacket', suit: 'Dark Syndicate Suit', sukajan: 'Neon Crew Sukajan' };
var OF_D = { hoodie: 'Heather-gray pullover hoodie, drawstrings and a kangaroo pocket.', rider: 'Black tokk\u014dfuku-cut rider jacket, red piping, a fox crest on the sleeve.', suit: 'Charcoal double-breasted suit over a dark shirt. Charcoal suit. Not his usual clothes.', sukajan: 'Magenta satin souvenir jacket, embroidered fox on the back.' };
var SHOPS = {};
/* Gang uniforms left the black market. Rei (Sh\u014dtengai stall), Moku (Canal fence) and Sora (Neon East fence) are gone.
 * Hachi on Gym Lane never sold a uniform, so his stall stays. Owned outfits on old saves stay in the wardrobe. */
var C2_FENCE_INTEL = {
  arcade: [['npc_fence', 'Kuroda throws strings. Two-by-four rakes, three-by-three kicks.', { mood: 'neutral' }], ['npc_fence', 'Counter the first one and the rest never land. Your girl\u2019s good at that.', { mood: 'neutral' }]],
  depot: [['npc_fence2', 'Masa revs before the ram. Guard three, then plus two.', { mood: 'neutral' }], ['npc_fence2', 'Pierce him while he\u2019s revving. Don\u2019t trade with the ram.', { mood: 'neutral' }]],
  roof: [['npc_fence3', 'The man on the roof counters anything that hits his medallion.', { mood: 'neutral' }], ['npc_fence3', 'Charge up, then break him. And bring bandages. Lots.', { mood: 'neutral' }]] };
function shopS(id) { SAVE.shops = SAVE.shops && typeof SAVE.shops === 'object' ? SAVE.shops : {}; return SAVE.shops[id] = SAVE.shops[id] || { b: {} }; }
function shopLeft(id, it) { var s = shopS(id); return Math.max(0, (it.stock | 0) - ((s.b[it.id] | 0))); }
function ofOwned(k) { var g = gearS(); g.of = g.of || {}; return !!g.of[k]; }
function shopName(it) { return it.k === 'outfit' ? OF_N[it.of] : it.k === 'heal' ? HITEM[it.h].n : it.n; }
function shopIc(it) { if (it.k === 'sscard') { var su = ''; try { su = (window.FFF_S2P && FFF_S2P.menuIconUrl) ? FFF_S2P.menuIconUrl(it.icon || 'sscard', 96) : ''; } catch (eS) {} return '<i class="shic shsscard" data-icon="' + (it.icon || 'sscard') + '" style="background-image:url(' + su + ');background-size:contain;background-repeat:no-repeat;background-position:center"></i>'; } /* GG-259 commit 3: drawn Collector Card icons */ return it.k === 'outfit' ? '<i class="shof" data-of="' + it.of + '" style="background-image:url(' + wUrl('of_' + (SAVE.act || 'ryo') + '_' + it.of + '_walk') + ')"></i>' : '<i class="shic">' + ({ soda: '\ud83e\udd64', heal: it.h ? HITEM[it.h].ic : '\ud83e\ude79', card: '\ud83c\udccf', intel: '\ud83d\udcdc', key: '\ud83d\udddd\ufe0f', gear: '\ud83c\udf92' }[it.k] || '\u2753') + '</i>'; }
if (typeof shopIc === 'function') { var shopIc0 = shopIc; shopIc = function (it) { return it.k === 'book' ? '<i class="shic shsvg">' + bookSvg(it.bk) + '</i>' : it.k === 'herb' ? '<i class="shic shsvg">' + herbSvg(it.hb) + '</i>' : shopIc0(it); }; } /* v5.3: cel SVG icons for books and herbs */
function shopWhy(id, it) { if (it.k === 'outfit' && ofOwned(it.of)) return 'Owned'; if (it.k === 'key' && (gearS().keys || {})[it.key]) return 'Owned'; if (!(it.stock | 0)) return 'Nothing for sale'; if (!shopLeft(id, it)) return 'Sold out';
  if (it.unlock && !it.unlock()) return '\ud83d\udd12 ' + (it.why || 'Locked'); if (it.k === 'heal' && SAVE.heal.length >= hSlots()) return 'Bag full'; if ((SAVE.items | 0) < it.cost) return 'Need \u00a5' + it.cost; return ''; }
function c2Shop(id) { var P = SHOPS[id]; if (!P) return; W.dlg = true; W.path = []; stickEnd(); var m = $('#wshop'); if (!m) { m = document.createElement('div'); m.id = 'wshop'; $('#world').appendChild(m); }
  var h = '<div class="shbox" role="dialog" aria-label="' + P.n + '"><div class="shhd"><i class="shpt" style="background-image:url(' + (ptPaintUrl(P.who, ptMoodOf(P.who)) || IMG[P.who + '_fig'] || (PT[P.who] && IMG[PT[P.who]]) || '') + ')"></i><div><b>' + P.n + '</b><p>\u201c' + P.hi + '\u201d</p></div><span class="shyen">\u00a5' + (SAVE.items | 0) + '</span></div><div class="shlist">';
  P.items.forEach(function (it) { var why = shopWhy(id, it), left = shopLeft(id, it);
    h += '<div class="shit' + (why ? ' off' : '') + '" data-i="' + it.id + '">' + shopIc(it) + '<div class="shtx"><b>' + shopName(it) + '</b><small>' + (it.k === 'outfit' ? OF_D[it.of] + (typeof GANG_OF !== 'undefined' && GANG_OF[it.of] ? ' Lead wears it. That crew will not start a fight in Chapter 2.' : ' Looks only \u2014 fits Ryo and Aoi.') : it.k === 'heal' ? '+' + Math.round(HITEM[it.h].pct * 100) + '% HP, into your bag.' : it.d || (it.k === 'card' ? 'One random card for Ryo or Aoi.' : it.k === 'intel' ? 'A fence\u2019s tip on a fight ahead.' : '')) + '</small>' +
      '<em>' + it.k.toUpperCase() + (it.stock ? ' \u00b7 ' + left + ' left' : '') + '</em></div><button data-a="buy" data-i="' + it.id + '"' + (why ? ' disabled' : '') + '>' + (why || (it.cost ? '\u00a5' + it.cost : 'Free')) + '</button></div>'; });
  if (!P.items.length && P.restock) h += '<p class="shrestock">' + P.restock + '</p>'; /* GG-258: empty restocking stalls show a clean restocking-soon note */
  h += '</div><button class="shx" data-a="shx">Leave</button></div>'; m.innerHTML = h; m.className = 'on'; m.dataset.shop = id; ev('world:shop:open:' + id);
  m.onclick = function (e) { var b = e.target.closest('button'); if (!b) { if (e.target === m) { AU.play('ui_back'); shopClose(); } return; } e.stopPropagation(); if (b.dataset.a === 'shx') { AU.play('ui_back'); shopClose(); return; } if (b.dataset.a === 'buy') { AU.play('ui_sel'); shopBuy(id, b.dataset.i); } };
  var f = m.querySelector('.shit:not(.off) button') || m.querySelector('.shx'); if (f) f.focus(); }
function shopClose() { var m = $('#wshop'); if (m) m.className = ''; setTimeout(function () { if (!$('#wdlg').classList.contains('on')) W.dlg = false; }, 50); save(); hud(); ev('world:shop:close'); }
function shopBuy(id, iid) { var P = SHOPS[id], it = P && P.items.find(function (q) { return q.id === iid; }); if (!it || shopWhy(id, it)) return false; var s = shopS(id), g = gearS(), msg = '';
  SAVE.items -= it.cost; s.b[it.id] = (s.b[it.id] | 0) + 1; AU.play('place');
  if (it.k === 'outfit') { g.of = g.of || {}; g.of[it.of] = 1; g.ofNew = g.ofNew || {}; g.ofNew[it.of] = 1; msg = OF_N[it.of] + ' \u2014 wear it in Menu \u203a Player \u203a Equipment \u203a Outfit.'; }
  else if (it.k === 'soda') { SAVE.soda.ramune = (SAVE.soda.ramune | 0) + 1; msg = 'A soda in your bag (' + sodaN() + ').'; }
  else if (it.k === 'heal') { SAVE.heal.push(it.h); msg = HITEM[it.h].ic + ' ' + HITEM[it.h].n + ' in your bag.'; }
  else if (it.k === 'card') { var res = { cards: [], cardCh: {} }, c = dropFor(it.rar, res) || dropFor(it.rar === 'uncommon' ? 'common' : 'uncommon', res), C = c && root.ENGINE.cards()[c]; msg = C ? 'NEW CARD! ' + C.n + ' (' + C.rarity + ') \u00b7 for ' + CNAME[res.cardCh[c]] : 'Empty pack. (Every card of that rarity is maxed.)'; }
  else if (it.k === 'sscard') { var hadSS = false, gotSS = null; try { if (window.FFF_SS) { hadSS = FFF_SS.hasCard(it.cardId); if (!hadSS) gotSS = FFF_SS.giveCard(it.cardId, true); } } catch (eSS) {} var css = gotSS || (window.FFF_SS && FFF_SS.CARD_BY_ID[it.cardId]); msg = css ? ('Collector Card ' + css.num + ' — ' + css.n + (hadSS ? ' (already in your binder)' : ' added to your binder') + '. Non-battle keepsake.') : 'Collector Card'; } /* GG-259 commit 3 */
  else if (it.k === 'key') { g.keys = g.keys || {}; g.keys[it.key] = 1; msg = it.n + ' \u2014 on your key ring.'; }
  else if (it.k === 'book') { var gain = it.bk === 'uncommon' ? 3 : 1; bookAdd(it.bk, 1); msg = '+' + gain + ' ' + essName() + '.'; }
  else if (it.k === 'herb') { herbAdd(it.hb, 1); msg = HERB[it.hb].n + ' in your herb pouch (' + herbN(it.hb) + ').'; }
  else if (it.k === 'intel') { save(); hud(); shopClose(); setTimeout(function () { scene(null, C2_FENCE_INTEL[it.lines] || []); }, 120); ev('world:shop:buy:' + id + ':' + it.id); return true; }
  save(); hud(); bumpItems(); ev('world:shop:buy:' + id + ':' + it.id);
  if (it.k === 'card') {
    if (c && typeof dropSpot === 'function') { var shopId = id; if (typeof shopClose === 'function') shopClose(); dropSpot([c], 'Shop pack', function () { c2Shop(shopId); }); return true; }
    toast(msg); c2Shop(id); return true;
  }
  if (it.k === 'herb' && typeof matFlo === 'function') matFlo(it.hb, 1);
  if (it.k === 'outfit' && typeof comment === 'function') comment('Wear it in Menu \u203a Player \u203a Equipment \u203a Outfit.');
  c2Shop(id); return true; }

/* ---------- the Outfit slot (Player > Gear): the v426 wardrobe sheets swap Ryo's / Aoi's walker sheets; portraits never change ---------- */
var OF_KEYS = ['hoodie', 'rider', 'suit', 'sukajan'], OF_SH = ['walk', 'jog', 'rdy', 'kn', 'amb', 'carry', 'hcarry'], OF_BASE = {};
['ryo', 'aoi'].forEach(function (w) { ['carry', 'hcarry'].forEach(function (s) { IMG[w + '_' + s] = wUrl(w + '_' + s); SHC[w + '_' + s] = 8; }); });
OF_KEYS.forEach(function (k) { ['ryo', 'aoi'].forEach(function (w) { OF_SH.forEach(function (s) { var key = 'of_' + w + '_' + k + '_' + s; IMG[key] = wUrl(key); if (SHC[w + '_' + s]) SHC[key] = SHC[w + '_' + s]; }); }); });
function ofOpen() { return c2On() || !!(SAVE.dg && SAVE.dg.c2) || OF_KEYS.some(ofOwned); }
function ofEq(ch) { var g = gearS(), e = g.eq[ch || SAVE.act] || {}; return e.tm && ofOwned(e.tm) ? e.tm : null; }
function ofWear(ch, k) { var g = gearS(); g.eq[ch] = g.eq[ch] || {}; if (k && !ofOwned(k)) return false; var prev = g.eq[ch].tm || null; g.eq[ch].tm = k || null; if (g.ofNew) delete g.ofNew[k]; save(); ofApply(ch); if (k && prev !== k) { AU.play('equip_swish', { gain: 0.9 }); ev('world:equip:snd:' + ch + ':tm:' + k); } ev('world:outfit:' + ch + ':' + (k || 'uniform')); return true; }
function ofApply(ch) { (ch ? [ch] : ['ryo', 'aoi']).forEach(function (w) { var k = ofEq(w);
    OF_SH.forEach(function (s) { var key = w + '_' + s; if (!(key in OF_BASE)) OF_BASE[key] = IMG[key]; var src = k ? IMG['of_' + w + '_' + k + '_' + s] : OF_BASE[key]; if (src && IMG[key] !== src) { if (k) { var im = new Image(); im.src = src; } IMG[key] = src; } });
    var sp = w === 'ryo' ? W.ryo : W.aoi; if (sp && sp.el) ofSheetSwap(sp, w); }); }
/* v6.5.84 release-b (nurse-fix leftover): on an outfit change the walker keeps the sheet it shows until the new outfit's sheet is decoded, then swaps,
 * so switching (e.g. Yankii -> hoodie) never paints a blank frame. Same gate as actSheetOn: one decode() per change (timeout 1200 ms), no loop. */
function ofSheetSwap(sp, w) { var cur = sp._shk || (w + '_walk'), u = IMG[cur], tok = sp._ofTok = (sp._ofTok | 0) + 1, gone = 0;
  var fin = function () { if (gone) return; gone = 1; if (sp._ofTok !== tok || !sp.el) return; sp.sheet = null; if (!sp.act && !sp.amb) place(sp, 0); ev('world:outfit:swap:' + w); }; /* a clip / ambush on the walker: its own end re-picks the sheet (sheet cleared) */
  if (!u || /^data:/.test(u)) { fin(); return; } var im = new Image(); im.decoding = 'async'; im.src = u; /* not kept: the decoded sheet lives in the image cache, no extra copy held */
  if (im.decode) im.decode().then(fin, fin); else { im.onload = im.onerror = fin; if (im.complete) fin(); } setTimeout(fin, 1200); }
/* FFF_CBSETS_BEGIN v6568-cardsets */
/* v6568-cardsets: card-battle transmog swap.
 * When ofEq(ch) is a gang uniform set, board figures, clips, Ember Breaker cels, Aoi's lightblade
 * and card-face stills resolve to cb_<who>_<set>_<base> art. That art is a new body painted with
 * the uniform as the actual clothing. If the variant is missing, or no set is equipped, the default
 * key is used unchanged, so the school-uniform fight stays pixel-identical. No new loops. */
(function (root) {
  var SETS = { yankii: 1, yankiil: 1, suit: 1, kitsune: 1, hoodie: 1, yuhappi: 1, rider: 1, nightrun: 1 };
  function setOf(ch) {
    try {
      if (typeof ofEq !== 'function') return null;
      var k = ofEq(ch);
      return k && SETS[k] ? k : null;
    } catch (e) { return null; }
  }
  function altKey(ch, base) {
    var k = setOf(ch);
    if (!k || !base) return null;
    return 'cb_' + ch + '_' + k + '_' + base;
  }
  function hasImg(k) { return !!(k && typeof IMG !== 'undefined' && IMG[k]); }
  function imgKey(ch, base) {
    var a = altKey(ch, base);
    return a && hasImg(a) ? a : base;
  }
  /* baked set clips: cbid -> {b: base clip id, s: sheet url, m: phone (mob) sheet url}. The CLIPS entry is
   * cloned from the base clip on first use (same frames, timing, cues, hand points), only the sheets differ. */
  var CBCLIPS = /*CBCLIPS*/{}/*CBCLIPS_END*/;
  function copyOwn(o) { var c = {}; for (var p in o) if (Object.prototype.hasOwnProperty.call(o, p) && p.charAt(0) !== '_' && p !== 'dur') c[p] = o[p]; return c; }
  function cloneClip(a) {
    var spec = CBCLIPS[a], base = spec && root.CLIPS && root.CLIPS[spec.b]; if (!base) return null;
    var c = copyOwn(base); c.sheet = spec.s;
    if (base.mob) { if (spec.m) { c.mob = copyOwn(base.mob); c.mob.sheet = spec.m; } else delete c.mob; }
    root.CLIPS[a] = c; return c;
  }
  function clipId(ch, id) {
    var a = altKey(ch, id);
    return a && root.CLIPS && (root.CLIPS[a] || (CBCLIPS[a] && cloneClip(a))) ? a : id;
  }
  /* every board-clip lookup goes through root.CUTIN (battle keeps CI = root.CUTIN), so resolve there by the
   * clip's own prefix (ryo_* / aoi_*): covers card clips, warm-up preloads and the signature back clips. */
  function mapClip(id) { var w = typeof id === 'string' && id.indexOf('fff_') !== 0 ? whoFromKey(id) : null; return w ? clipId(w, id) : id; }
  function hookCutin() {
    var CU = root.CUTIN; if (!CU || CU._cbsets) return; CU._cbsets = 1;
    ['sheet', 'boardClip', 'hasBoard'].forEach(function (fn) {
      var f0 = CU[fn]; if (typeof f0 !== 'function') return;
      CU[fn] = function (id) { var a = Array.prototype.slice.call(arguments); a[0] = mapClip(id); return f0.apply(this, a); };
    });
    var p0 = CU.preload;
    if (typeof p0 === 'function') CU.preload = function (card) {
      if (card && card.clip && !(CU.isSig && CU.isSig(card.clip))) { var m = mapClip(card.clip); if (m !== card.clip) return CU.sheet(m); }
      return p0.apply(this, arguments);
    };
  }
  function whoFromKey(key) {
    var s = String(key || '');
    if (s.indexOf('ryo') === 0 || s.indexOf('fff_') === 0) return 'ryo';
    if (s.indexOf('aoi') === 0) return 'aoi';
    return null;
  }
  function pushWho(ch) { root._CBWHO = ch || null; }
  function popWho() { root._CBWHO = null; }

  function hookFns() {
    if (root._CBSETS_HOOKED) return;
    root._CBSETS_HOOKED = 1;
    if (typeof makeFig === 'function') {
      var make0 = makeFig;
      makeFig = function (canvas, key, dir, ch, flip) {
        // keep the v4.33 idle swap (fire-fist concept -> normal fists) before resolving the set key
        if (ch === 'ryo' && key === 'ryo_concept_fig' && typeof RYO_FIST_FX !== 'undefined' && RYO_FIST_FX && IMG.ryo_plain_fig) key = 'ryo_plain_fig';
        if (ch && key) key = imgKey(ch, key);
        return make0(canvas, key, dir, ch, flip);
      };
    }
    if (typeof poseSheet === 'function') {
      var pose0 = poseSheet;
      poseSheet = function (key, pose) {
        var who = whoFromKey(key), base = key && pose ? key + '_' + pose : null;
        if (who && base) {
          var a = altKey(who, base);
          if (a && hasImg(a)) return CI.img(IMG[a]);
        }
        return pose0(key, pose);
      };
    }
    if (typeof figAnim === 'function') {
      var anim0 = figAnim;
      figAnim = function (fig, card, onImpact, spMul, noCues) {
        var ch = fig && fig.ch, hold = card && card.clip;
        if (ch && card && card.clip) card.clip = clipId(ch, card.clip);
        pushWho(ch);
        try { return anim0(fig, card, onImpact, spMul, noCues); }
        finally { popWho(); if (card) card.clip = hold; }
      };
    }
    if (typeof clashAnim === 'function') {
      var clash0 = clashAnim;
      clashAnim = function (si, card, onImpact, o) {
        var ch = (typeof figOf === 'function' && figOf(si) && figOf(si).ch) || (si === 0 && root.ST ? root.ST.me : null);
        var hold = card && card.clip;
        if (ch && card && card.clip) card.clip = clipId(ch, card.clip);
        pushWho(ch);
        try { return clash0(si, card, onImpact, o); }
        finally { popWho(); if (card) card.clip = hold; }
      };
    }
    if (typeof artStyle === 'function') {
      var art0 = artStyle;
      artStyle = function (c) {
        var ch = c && c.ch, a0 = c && c.art && c.art[0];
        if (ch && a0) {
          var k = imgKey(ch, a0);
          if (k !== a0) {
            var c2 = {}; for (var p in c) if (Object.prototype.hasOwnProperty.call(c, p)) c2[p] = c[p];
            c2.art = c.art.slice(); c2.art[0] = k; return art0(c2);
          }
        }
        return art0(c);
      };
    }
    if (typeof fffCelIm === 'function') {
      var cel0 = fffCelIm;
      fffCelIm = function (n) {
        var a = altKey('ryo', 'fff_' + n);
        if (a && hasImg(a)) {
          if (typeof FFF_CEL !== 'undefined' && FFF_CEL[a]) return FFF_CEL[a];
          var src = IMG[a], i = new Image(); i.decoding = 'async'; i.src = src;
          if (typeof FFF_CEL !== 'undefined') FFF_CEL[a] = i;
          return i;
        }
        return cel0(n);
      };
    }
    if (root.CUTIN && typeof CI !== 'undefined' && CI.boardClip) {
      var bc0 = CI.boardClip, sh0 = CI.sheet;
      CI.boardClip = function (id) { var ch = root._CBWHO; return bc0(ch ? clipId(ch, id) : id); };
      CI.sheet = function (id) { var ch = root._CBWHO; return sh0(ch ? clipId(ch, id) : id); };
    }
    if (typeof paintLightblade === 'function') {
      var lb0 = paintLightblade;
      paintLightblade = function (f, body) {
        var hold;
        if (f && f.ch === 'aoi' && typeof IMG !== 'undefined') {
          var k = imgKey('aoi', 'aoi_lightblade');
          if (k !== 'aoi_lightblade' && IMG[k]) { hold = IMG.aoi_lightblade; IMG.aoi_lightblade = IMG[k]; }
        }
        try { return lb0(f, body); }
        finally { if (hold !== undefined) IMG.aoi_lightblade = hold; }
      };
    }
    if (typeof ofApply === 'function') {
      var ap0 = ofApply;
      ofApply = function (ch) {
        var r = ap0.apply(this, arguments);
        try {
          (ch ? [ch] : ['ryo', 'aoi']).forEach(function (w) {
            var k = setOf(w); if (!k) return;
            var bases = w === 'ryo'
              ? ['ryo_plain_fig', 'ryo_concept_fig', 'ryo_concept_fig_hurt', 'ryo_concept_fig_down', 'ryo_concept_fig_kneel']
              : ['aoi_blade_fig', 'aoi_blade_fig_hurt', 'aoi_blade_fig_down', 'aoi_blade_fig_kneel', 'aoi_lightblade'];
            bases.forEach(function (b) {
              var a = 'cb_' + w + '_' + k + '_' + b;
              if (hasImg(a)) { var im = new Image(); im.src = IMG[a]; }
            });
          });
        } catch (e) {}
        return r;
      };
    }
  }

  root.FFF_CBSETS = {
    SETS: SETS, setOf: setOf, altKey: altKey, imgKey: imgKey, clipId: clipId,
    whoFromKey: whoFromKey, pushWho: pushWho, popWho: popWho, hookFns: hookFns,
    ready: function (setId) {
      if (!SETS[setId]) return false;
      var ok = true;
      ['ryo', 'aoi'].forEach(function (w) {
        var bases = w === 'ryo'
          ? ['ryo_plain_fig']
          : ['aoi_blade_fig']; /* @@HEROLIE_VSRIG: the old clip variants are gone */
        bases.forEach(function (b) {
          var a = 'cb_' + w + '_' + setId + '_' + b;
          if (!(hasImg(a) || (root.CLIPS && root.CLIPS[a]) || CBCLIPS[a])) ok = false;
        });
      });
      return ok;
    }
  };
  try { hookFns(); } catch (e) {}
  try { hookCutin(); } catch (e) {}
})(typeof globalThis !== "undefined" ? globalThis : window);
/* FFF_CBSETS_END */
function ofThumb(w, k, cls) { var sh = k ? 'of_' + w + '_' + k + '_walk' : w + '_walk', src = k ? IMG[sh] : (OF_BASE[w + '_walk'] || IMG[w + '_walk']); return '<i class="' + (cls || 'ofth') + '" style="background-image:url(' + src + ')"></i>'; }
function ofBox(ch) { if (!ofOpen()) return '<button type="button" class="gslbox lock" disabled aria-disabled="true"><span class="gic">\ud83d\udd12</span><em>Outfit</em><b>Locked</b><small>Chapter 2</small></button>';
  var k = ofEq(ch), n = OF_KEYS.filter(ofOwned).length, neu = Object.keys(gearS().ofNew || {}).length;
  return '<button class="gslbox ofbox' + (k ? ' on' : '') + (neu ? ' neu' : '') + '" data-a="gpick" data-s="tm"><span class="gic">' + ofThumb(ch, k, 'ofth sm') + '</span><em>Outfit</em><b>' + (k ? OF_N[k] : 'School uniform') + '</b><small>Looks only, no bonus</small>' + (neu ? '<i class="gnew">NEW</i>' : '') + '<i class="gown' + (n ? '' : ' dim') + '">' + n + ' owned</i></button>'; }
function ofPicker(ch) { var cur = ofEq(ch), mine = OF_KEYS.filter(ofOwned), h = '<div class="gpickr ofpick" data-s="tm"><div class="gpickh"><button data-a="gback">\u2039 Loadout</button><b>Outfit</b></div>';
  h += '<p class="dim">Changes how ' + CNAME[ch] + ' looks on the map (walk, run, ready, kneel, ambush). Portraits and bonuses never change.</p><div class="gigrid ofgrid">';
  h += '<button class="gitile oft' + (!cur ? ' on' : '') + '" data-a="ofeq" data-o="">' + ofThumb(ch, null) + '<small>School uniform</small>' + (!cur ? '<i class="gchk">\u2713</i>' : '') + '</button>';
  mine.forEach(function (k) { h += '<button class="gitile oft' + (cur === k ? ' on' : '') + '" data-a="ofeq" data-o="' + k + '">' + ofThumb(ch, k) + '<small>' + OF_N[k] + '</small>' + (cur === k ? '<i class="gchk">\u2713</i>' : (gearS().ofNew || {})[k] ? '<i class="gnew">NEW</i>' : '') + '</button>'; });
  h += '</div>' + (mine.length ? '' : '<div class="gempty"><p>No outfits yet.</p><p class="dim">A gang\u2019s reputation vendor sells that crew\u2019s uniform after you finish their jobs. Each one fits both of you. Equip it on whoever is leading.</p></div>') + '</div>'; return h; }

/* ---------- town vendors + tags + actions ---------- */
function c2PopC(k) { if (k !== 'town') { if (C2LM[k]) c2LmPop(k); return; } W.c2shop = {};
  Object.keys(SHOPS).forEach(function (id) { var P = SHOPS[id]; if (!P.at) return; if (P.fac && !(c2S().e && c2S().e['vend_' + P.fac])) return; var s = c2Npc(P.who, P.at[0], P.at[1], Math.PI / 2); s.el.dataset.npc = P.who; s.el.classList.add('c2vendor'); W.c2shop[id] = s; });
  if (c2PreLocks() && c2S().q[CQ.locks] == null && !c2QA()) setTimeout(function () { if (c2LocksStart()) c2SqRefresh(); }, 1200); }
function c2TagsC(out) { var k = c2Room(), S = c2S();
  if (k === 'town') { Object.keys(W.c2shop || {}).forEach(function (id) { var P = SHOPS[id], s = W.c2shop[id], kk = C2K[P.who] || 1.1; out.push({ key: 'c2_town:shop:' + id, lab: 'Shop', x: s.x, y: s.y - SPH * kk - 8, below: false, ax: s.x, ay: s.y + 44, R: 96, fn: function () { c2Shop(id); } }); });
    return; }
  var L = C2LM[k]; if (!L) return; var b = W.c2n && W.c2n.boss;
  if (!b && k !== 'roof' && !S.e['seal_' + k] && beaten(L.boss)) out.push({ key: 'c2_' + k + ':seal', lab: 'Break medallion', x: L.seal[0], y: L.seal[1] + 30, below: true, ax: L.sealAt[0], ay: L.sealAt[1], R: 110, fn: function () { c2LmSeal(k); } });
  /* v5.3: no 'Look' tag on the medallion while its guard still stands (it crowded the Confront tag) */ }
function c2SigC() { var S = c2S(); return ':v52' + C2LMK.map(function (k) { return (S.e['seal_' + k] ? 1 : 0) + '' + (beaten(C2LM[k].boss) ? 1 : 0); }).join('') + (S.e.roofMet ? 'm' : '') + (S.e.bossWon ? 'W' : '') + (W.c2n && W.c2n.boss ? 'b' : '') + c2Seals(); }
function c2ActC(k, a) {
  if (/^lm_/.test(a)) { var lk = a.slice(3); if (!c2LmOpen(lk)) { W.doorHold = a; AU.play('tick'); if (typeof comment === 'function') comment(sayFill(SAY.c2.genji_place, { place: C2LM[lk] ? C2LM[lk].n : 'This place' })); else toast((C2LM[lk] ? C2LM[lk].n : 'This place') + ' stays shut. Genji calls when the trail is hot.'); return true; } if (typeof bdhLeave === 'function') bdhLeave(); c2Enter(lk); return true; }
  if (a === 'lk_depot' && c2BossDoorOpen('depot')) { if (typeof bdhLeave === 'function') bdhLeave(); c2Enter('depot'); return true; }
  if (a === 'lk_tower') { if (c2LmOpen('roof')) { if (c2S().e.bossWon) { W.doorHold = a; if (typeof sayKey === 'function') sayKey('c2', 'roof_quiet'); else toast('The rooftop shrine is quiet now. The elevator stays on the ground floor.'); return true; } if (typeof bdhLeave === 'function') bdhLeave(); c2Enter('roof'); return true; }
    AU.play('tick'); if (typeof comment === 'function') comment(c2Seals() ? sayFill(SAY.c2.tower_dark, { n: c2Seals() }) : SAY.c2.tower_four); else toast('Central Tower: the night elevator is dark. ' + (c2Seals() ? c2Seals() + ' of 4 medallions broken.' : 'Four medallion-holders still stand.')); return true; }
  return false; }
function c2FrameC(dt, k) { if (C2LM[k]) { c2Tense(dt); var b = W.c2n && W.c2n.boss; if (b && !(b.el && b.el.style.visibility === 'hidden') && !W.c2busy && !b.runK && W.ryo) { b.ft = (b.ft || 0) + dt; if (b.ft > 0.4) { b.ft = 0; if (!b.n13still) waddle(b, 0, Math.atan2(W.ryo.y - b.y, W.ryo.x - b.x)); /* v6.5.64: Nails's lesson scene keeps him facing straight (n13still) */ }
    var reach = k === 'roof' ? 150 : 140, d = Math.hypot(b.x - W.ryo.x, b.y - W.ryo.y);
    if (b.confHit) { if (d > reach + 80) b.confHit = 0; }
    else if (d <= reach && !W.dlg && !W.busy && !W.cut && !W.fading && (W.cool || 0) <= 0 && tagsLive() && (k !== 'roof' || c2S().e.roofMet)) { b.confHit = 1; if (k === 'roof') c2RoofCine(); else c2LmBoss(k); } } } }

/* ---------- music credit data (shown on the Credits screen only; nothing is drawn in game) ---------- */
var MUS_CRED = { ch1_shrine: '\u201cBittersweet\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', ch1_chase: '\u201cMovement Proposition\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', c2complex: '\u201cThe Complex\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', c2night: '\u201cThe Complex\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', c2descent: '\u201cThe Descent\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', c2heartbreak: '\u201cHeartbreaking\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', intro: '\u201cCrypto\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0',
  title: '\u201cFunk Game Loop\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', gym: '\u201cThe Island of Dr. Sinister\u201d Eric Matyas (soundimage.org)', ck_backroom: '\u201ctension and distress\u201d allen yatsura \u00b7 CC0',
  base_arcade: '\u201cGriphop\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', base_game: '\u201cEthernight Club\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', base_sento: '\u201cGhost Story\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', base_depot: '\u201cIndustrial Cinematic\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', base_roof: '\u201cDarkness is Coming\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', battle_nails: '\u201cBet You Can ver 2\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', battle_jin: '\u201cShiny Tech II\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', battle_goda: '\u201cMountain Emperor\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', battle_masa: '\u201cHarmful or Fatal\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', battle_kagero: '\u201cClash Defiant\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', battle_kaneda: '\u201cStompDance\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', battle_shigure: '\u201cVolatile Reaction\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0',
  amb_ryo: '\u201cReady Aim Fire\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', amb_aoi: '\u201cEighties Action\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', hr_front: '\u201cExit the Premises\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', ac_amb: '\u201cLong Time Coming\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', safe_room: '\u201cStay the Course\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0' }; /* v6.5.64 Ch2 bosses, back ambushes, Ch1 safe rooms */
function ofSync() { try { if (!W.ryo || !W.ryo.el || !SAVE) return; var sig = (ofEq('ryo') || '-') + ',' + (ofEq('aoi') || '-'); if (sig !== W.ofSig) { W.ofSig = sig; ofApply(); } } catch (e) {} }
setInterval(function () { ofSync(); }, 700); /* music-cred: no on-screen track name (Erik t1240u); tracks are credited on the Credits screen, MUS_CRED kept as data */

/* ---------- lines (all <= 16 words) ---------- */
C2SC.lm_arcade_in = [['aoi', 'Shutters down on every stall. Somebody\u2019s charging rent to breathe in here.', { mood: 'neutral' }], ['ryo', 'The toll booth. That\u2019s where the medallion is.', { mood: 'neutral' }]];
C2SC.lm_game_in = [['ryo', 'Every cabinet\u2019s on free play. Nobody\u2019s playing.', { mood: 'neutral' }], ['aoi', 'Watch the cabinet rows. Shadows between them \u2014 good cover.', { mood: 'neutral' }]];
C2SC.lm_sento_in = [['aoi', 'The bath\u2019s full and steaming. And locked.', { mood: 'neutral' }], ['ryo', 'Old folks waiting outside in the cold. Not for long.', { hype: 1, mood: 'neutral' }]];
C2SC.lm_depot_in = [['ryo', 'Freight car, forklift, gray crates. Same gray mark on all of it.', { mood: 'neutral' }], ['aoi', 'Stay low behind the crates. Count the guards first.', { mood: 'neutral' }]];
C2SC.lm_arcade = [['mb2_arcade', 'Students. Toll\u2019s a hundred yen a step. You owe me thirty steps.', { mood: 'calm' }], ['ryo', 'Who put you on this street?', { mood: 'neutral' }], ['mb2_arcade', 'A man in a gray coat. He pays better than you.', { mood: 'calm' }]];
C2SC.lm_game = [['mb2_game', 'New challengers. I\u2019ve got the top score on every cabinet here.', { mood: 'calm' }], ['aoi', 'That kid at the claw machine is crying.', { mood: 'neutral' }], ['mb2_game', 'He lost. Losers pay. House rules.', { mood: 'calm' }]];
C2SC.lm_sento = [['mb2_sento', 'Bath\u2019s closed. Forty years I heated that water. Now it\u2019s his.', { mood: 'calm' }], ['aoi', 'Whose? The man in the gray coat?', { mood: 'neutral' }], ['mb2_sento', 'Towel off and leave, children.', { mood: 'calm' }]];
C2SC.lm_depot = [['mb2_depot', 'Night freight. Gray crates, no questions. You\u2019re a question.', { mood: 'calm' }], ['ryo', 'Where\u2019s it going?', { mood: 'neutral' }], ['mb2_depot', 'Up. Always up. The Tower.', { mood: 'calm' }]];
C2SC.again = { arcade: 'Back for round two? Toll doubled.', game: 'Continue? I\u2019ve got all night.', sento: 'Still dripping? Come on, then.', depot: 'Freight waits for no one. Neither do I.', roof: 'Again, Warden children. As often as you like.' };
C2SC.lm_arcade_out = [['aoi', 'The toll booth\u2019s medallion. It\u2019s the same old chalk.', { mood: 'neutral' }], ['ryo', 'Then it breaks the same way.', { hype: 1, mood: 'neutral' }]];
C2SC.lm_game_out = [['mb2_game', 'Ugh\u2026 he said the medallion would keep me winning.', { mood: 'calm' }], ['aoi', 'It kept you here. That\u2019s not winning.', { mood: 'neutral' }]];
C2SC.lm_sento_out = [['mb2_sento', 'Go on. Break it. Let the water belong to the alley again.', { mood: 'calm' }], ['ryo', 'Hot bath\u2019s on us tonight, old man.', { hype: 1, mood: 'neutral' }]];
C2SC.lm_depot_out = [['mb2_depot', 'The crates go to the roof. To him. Every night.', { mood: 'calm' }], ['aoi', 'Then the roof is where he waits.', { mood: 'neutral' }]];
C2SC.sealN = { 1: 'One lock gone. Three to go.', 2: 'Halfway. The trail is getting warmer.', 3: 'One more. I can feel the Tower from here.' };
C2SC.seal4 = [['', '<p class="dim">The fourth medallion cracks. Far off, an elevator chime echoes across the canal.</p>'], ['aoi', 'All four locks. The Tower elevator\u2019s live.', { mood: 'neutral' }], ['ryo', 'Then we go up. South quay, Central Tower.', { hype: 1, mood: 'neutral' }]];
C2SC.roof = [['c2_boss', 'Four locks broken by two children. The Wardens are slipping.', { mood: 'calm' }], ['ryo', 'You\u2019re the one on the roof. The talisman, the crews, the medallions.', { mood: 'neutral' }],
  ['c2_boss', 'Kager\u014d. I only gave this city what it wanted. A lock on every door.', { mood: 'calm' }], ['aoi', 'And a key in your pocket. Kazan, his medallion \u2014 that\u2019s the medallion.', { mood: 'neutral' }], ['ryo', 'Then I\u2019m taking it.', { hype: 1, mood: 'neutral' }]];
C2SC.roofOut = [['', '<p class="dim">The gray medallion splits. The chains fall off the hokora doors.</p>'], ['c2_boss', 'Hah\u2026 the Blade and the Flame, reborn in new blood. Centuries since I stood against the first two.', { mood: 'calm' }],
  ['c2_boss', 'And still your clan clings to the old seal. This was one door. My elders hold the deeper ones.', { mood: 'calm' }], ['aoi', 'Kazan\u2026 the city\u2019s lights. They\u2019re warmer.', { mood: 'neutral' }], ['ryo', 'Kitsune-Ch\u016b\u014d\u2019s free. Chapter Two\u2019s done.', { hype: 1, mood: 'neutral' }]];
C2SC.locks = [['kurogane', 'Four landmarks, four locks: the Sh\u014dtengai arcade, the Neon Game Center.', { mood: 'neutral' }], ['kurogane', 'The bathhouse by the station. The freight depot on the south quay.', { mood: 'neutral' }], ['kurogane', 'Break all four and the Tower opens. Shopkeepers will sell you things now, too.', { mood: 'neutral' }]];
/* ---------- Bond: Aoi's call in each landmark (graded against the locked path, Bond XP 120 / 60 / 24) ---------- */
BOND_Q.c2lm_arcade = { q: '<b>Aoi\u2019s call</b><p>He\u2019s shaking down the stall keepers. How do we go at him?</p>', o: { fierce: ['Walk straight up to his table', 'Fierce'], strategic: ['Circle round the carts first', 'Strategic'], balanced: ['Call him out, in front of everyone', 'Compassionate'] } };
BOND_Q.c2lm_game = { q: '<b>Aoi\u2019s call</b><p>He\u2019s got a kid pinned at the claw machine.</p>', o: { fierce: ['Pull the kid off and step in', 'Fierce'], strategic: ['Flank him past the cabinets', 'Strategic'], balanced: ['Challenge him to a game', 'Compassionate'] } };
BOND_Q.c2lm_sento = { q: '<b>Aoi\u2019s call</b><p>He sealed the bath with the old folks locked out.</p>', o: { fierce: ['Kick the door in', 'Fierce'], strategic: ['Slip round by the lockers', 'Strategic'], balanced: ['Ask him to let the old folks in', 'Compassionate'] } };
BOND_Q.c2lm_depot = { q: '<b>Aoi\u2019s call</b><p>He\u2019s loading gray crates onto the night freight.</p>', o: { fierce: ['Jump the loading dock', 'Fierce'], strategic: ['Use the crates for cover', 'Strategic'], balanced: ['Ask whose freight it is', 'Compassionate'] } };
BOND_MID.c2lm_arcade = 'balanced'; BOND_MID.c2lm_game = 'strategic'; BOND_MID.c2lm_sento = 'balanced'; BOND_MID.c2lm_depot = 'fierce';
BOND_TXT.c2lm_arcade = { fierce: [['ryo', 'Toll\u2019s cancelled.', { hype: 1, mood: 'neutral' }], ['mb2_arcade', 'Bold. I like bold. It bruises nicely.', { mood: 'calm' }]], strategic: [['ryo', 'His carts stack on his left. Right side\u2019s open. Move.', { mood: 'neutral' }], ['mb2_arcade', 'Sneaking in my arcade? That\u2019s extra.', { mood: 'calm' }]], balanced: [['ryo', 'Everyone hear that? Nobody here owes him a yen.', { mood: 'neutral' }], ['mb2_arcade', 'Loud kid. Let\u2019s make you quiet.', { mood: 'calm' }]] };
BOND_TXT.c2lm_game = { fierce: [['ryo', '{shout}Go home, kid.{/shout} Now.', { hype: 1, mood: 'rage' }], ['mb2_game', 'Rude. You don\u2019t touch another player\u2019s session.', { mood: 'calm' }]], strategic: [['aoi', '{brisk}His left hand twitches before every combo.{/brisk}', { mood: 'neutral' }], ['mb2_game', 'Reading me? Two can play.', { mood: 'calm' }]], balanced: [['ryo', 'One game. I win, you let him go.', { mood: 'neutral' }], ['mb2_game', '{shout}Ha!{/shout} Deal. Real fight, though.', { mood: 'calm' }]] };
BOND_TXT.c2lm_sento = { fierce: [['ryo', 'Bath\u2019s open. The old folks get it back tonight.', { hype: 1, mood: 'neutral' }], ['mb2_sento', 'Kicking a sent\u014d door. Your grandfather would weep.', { mood: 'calm' }]], strategic: [['ryo', 'He guards the bath. Nobody guards the lockers.', { mood: 'neutral' }], ['mb2_sento', 'I can smell you in the steam, child.', { mood: 'calm' }]], balanced: [['ryo', '{slow}Please.{/slow} The bath, for the old folks.', { mood: 'sad' }], ['mb2_sento', 'Polite. Fine. Polite gets a fair fight.', { mood: 'calm' }]] };
BOND_TXT.c2lm_depot = { fierce: [['ryo', '{shout}Last stop!{/shout}', { hype: 1, mood: 'rage' }], ['mb2_depot', '{shout}Off my dock, kid!{/shout}', { mood: 'angry' }]], strategic: [['aoi', 'Crates on both sides. He can\u2019t swing the forklift here.', { mood: 'neutral' }], ['mb2_depot', 'Rats in the crates again.', { mood: 'calm' }]], balanced: [['ryo', 'Whose crates, Masa?', { mood: 'neutral' }], ['mb2_depot', 'His. Always his. Now get out of the way.', { mood: 'angry' }]] };
CXD.mb2_arcade = { n: '\u201cNails\u201d Kuroda', k: 'Turf Sub-Boss', img: 'mb2_arcade_fig', a: 'Cream double-breasted jacket over a leopard shirt, punch perm, gold chain. Runs the toll in the Ginko Sh\u014dtengai arcade. Flurry Rusher.', b: 'Aoi-favored: counter the first rake. Drop: one card, 50% Common / 50% Uncommon.' };
CXD.mb2_game = { n: '\u201cHigh-Score\u201d Jin', k: 'Turf Sub-Boss', img: 'mb2_game_fig', a: 'Lime zip hoodie, shaggy black hair with green tips, headphones round his neck. Owns the Neon Game Center floor. Counter-guards, then a 5-hit combo.', b: 'Pierce through Frame-Perfect Block or bait it with a charge. Drop: 50% Common / 50% Uncommon.' };
CXD.mb2_sento = { n: 'G\u014dda Daiz\u014d', k: 'Turf Sub-Boss', img: 'mb2_sento_fig', a: 'Ex-\u014dzeki in an indigo happi, top-knot, towel over the shoulder. Locked the Kitsune-no-Yu bathhouse. Heavy-Guard Bruiser.', b: 'Ryo-favored: Pierce cracks the Steam Wall. Drop: 50% Common / 50% Uncommon.' };
CXD.mb2_depot = { n: 'Foreman Masa', k: 'Turf Sub-Boss', img: 'mb2_depot_fig', a: 'Orange coverall, reflective bands, yellow hard hat. Runs the night freight under the canal. Heavy-Guard Bruiser with a Pallet Ram.', b: 'Pierce him while he revs. Drop: 50% Common / 50% Uncommon.' };
/* Kager\u014d's Codex line is the shorter live text in ch2play.js. The longer gray-coat dossier used to live here and was overwritten. */
CXD.c2hide = { k: 'Tip', n: 'Hidden', a: 'Dark cover \u2014 crates, dumpsters, shadowed nooks indoors \u2014 makes you <b>Hidden</b>: crews only notice you up close. Strike from cover for an ambush from behind.' };

/* ================= v5.3 CHAPTER TWO, PART D (Ernest t1189u / t1199u) =================
 * Spliced at the CH2D marker, after ch2c.js. Everything here is procedural: the v426 3D cel rig strips (kurogane_spar,
 * <who>_gym and their outfit variants, tools/v426/v503.js), inline cel SVG icons and a canvas-drawn crane pan.
 *  1. the gym strips + the split heavy bags   2. the Tetsu gauntlet in the Yokocho   3. the apothecary economy (tea, mugwort,
 *  the herb pouch, glowing pickups, crew drops)   4. the Brass Kettle   5. Genji (sparring reveal, menu, Skill Books, patch)
 *  6. the ring spar   7. the Ch1 -> Ch2 crane pan   8. the Ch1 / Ch2 guarded side-quest props rush you on sight */

/* ---------- 1. registrations ---------- */
['kurogane_spar', 'ryo_gym', 'aoi_gym', 'c2_gymbags'].forEach(function (k) { IMG[k] = wUrl(k); });
SHC.kurogane_spar = 8; SHR.kurogane_spar = 1;
['ryo', 'aoi'].forEach(function (w) { SHC[w + '_gym'] = 8; SHR[w + '_gym'] = 3; OF_KEYS.forEach(function (o) { var k = 'of_' + w + '_' + o + '_gym'; IMG[k] = wUrl(k); SHC[k] = 8; SHR[k] = 3; }); });
if (OF_SH.indexOf('gym') < 0) OF_SH.push('gym'); /* outfits swap the gym strips too (never the dialogue / HUD portraits) */
var G5ROW = { spar: 0, red: 1, black: 2 };
function g5K() { return root.FFF_ACT_K != null ? root.FFF_ACT_K : 1; }
function g5Ms(ms) { return Math.max(16, Math.round(ms * g5K())); }
/* play frames of a gym strip row on Ryo / Aoi (side view facing right; flip = mirrored to face left) */
function g5Strip(s, row, frames, ms, done, o) { o = o || {}; var sh = s && s.el ? actWho(s) + '_gym' : ''; if (!s || !s.walker || !IMG[sh]) { if (done) done(); return false; }
  actStop(s, true); var a = s.act = { g503: 1, row: row, fr: frames[0], n: frames.length, sh: sh, x: s.x, y: s.y, t: null, done: null, bi: s.el.style.backgroundImage, bs: s.el.style.backgroundSize, dir: s.dir };
  s.el.classList.add('acting'); s.el.classList.toggle('cinL', !!o.flip); var i = 0; ev('world:g503:' + actWho(s) + ':' + row);
  (function step() { if (s.act !== a) return; a.fr = frames[i]; place(s, 0); if (o.on) o.on(frames[i], i);
    if (++i >= frames.length) { a.t = setTimeout(function () { if (s.act !== a) return; if (!o.hold) g5Off(s); if (done) done(); }, g5Ms(ms)); return; }
    a.t = setTimeout(step, g5Ms(ms)); })();
  return true; }
function g5Off(s) { if (!s || !s.el) return; if (s.act && s.act.g503) actStop(s, true); s.el.classList.remove('cinL'); place(s, 0); }
/* Genji's strip (kurogane_spar, drawn facing right; mirrored to face Ryo) */
function g5Genji(g, frames, ms, done, flip) { if (!g || !g.el || !IMG.kurogane_spar) { if (done) done(); return; } celLoopOff(g); g.el.classList.toggle('cinL', flip !== false); place(g, 0);
  celLoop(g, 'kurogane_spar', 0, { frames: frames, ms: g5Ms(ms), once: true, restart: true, done: done }); ev('world:g503:genji:' + frames.join('')); }
function g5GenjiOff(g) { if (!g || !g.el) return; celLoopOff(g); g.el.classList.remove('cinL'); g.el.dataset.bw = ''; g.bw = undefined; waddle(g, 0, Math.PI / 2); place(g, 0); }
function g5Spark(x, y, big) { var e = document.createElement('i'); e.className = 'g5spark' + (big ? ' big' : ''); e.innerHTML = '<b></b><b></b><b></b><b></b><b></b><b></b>'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.zIndex = 100 + Math.round(y) + 400; layer.appendChild(e); setTimeout(function () { e.remove(); }, 700); }

/* ---------- 2. the heavy bags (red = Punch Bag, black = Kick Bag): a swinging overlay over the re-rendered gym ---------- */
var G5BAG = { bag_red: { cx: 960, top: 0, bot: 376, sx: 0, at: [960, 415], n: 'Punch Bag' }, bag_black: { cx: 1090, top: 0, bot: 384, sx: 70, at: [1090, 420], n: 'Kick Bag' } };
function g5BagsPop() { Object.keys(W.g5b || {}).forEach(function (k) { var b = W.g5b[k]; if (b && b.el) b.el.remove(); }); W.g5b = {}; Object.keys(G5BAG).forEach(function (k) { var B = G5BAG[k], e = document.createElement('i'); e.className = 'g5bag'; e.dataset.bag = k; e.style.backgroundImage = 'url(' + IMG.c2_gymbags + ')'; e.style.backgroundPosition = (-B.sx) + 'px 0'; e.style.left = (B.cx - 35) + 'px'; e.style.top = '0px'; e.style.zIndex = 100 + B.bot; layer.appendChild(e); W.ints.push({ el: e }); W.g5b[k] = { el: e, th: 0, w: 0 }; }); ev('world:c2:bags:pop'); }
function g5BagTick(dt) { Object.keys(W.g5b || {}).forEach(function (k) { var b = W.g5b[k]; if (!b.el.isConnected) return; if (Math.abs(b.th) < 0.02 && Math.abs(b.w) < 0.02) { if (b.th) { b.th = 0; b.w = 0; b.el.style.transform = ''; } return; }
    b.w += (-18 * b.th - 2.6 * b.w) * dt; b.th += b.w * dt; b.el.style.transform = 'rotate(' + b.th.toFixed(2) + 'deg)'; }); }
function g5BagHit(k, f) { var b = W.g5b && W.g5b[k], B = G5BAG[k]; if (!b) return; b.w += f; AU.play('hit', { gain: 0.55, rate: 0.8 }); g5Spark(B.cx - 30, B.bot - 70 - (k === 'bag_black' && f > 40 ? 50 : 0)); ev('world:c2:bag:hit:' + k); }
var G5BAGSEQ = { /* frames 0..7 of the row; the hit frames swing the bag */
  ryo: { red: { hit: { 2: 34, 5: 52 } }, black: { hit: { 2: 30, 5: 60 } } },
  aoi: { red: { hit: { 2: 30, 5: 46 } }, black: { hit: { 2: 34, 5: 56 } } } };
function c2Bag(k) { var S = c2S(), B = G5BAG[k], r = W.ryo; if (!S.e.genji) { scene(null, [['kurogane', 'Hands off my gear until we\u2019ve talked, kid.', { mood: 'neutral' }]]); return; } if (W.g5busy) return;
  var who = actWho(r), kind = k === 'bag_red' ? 'red' : 'black', H = G5BAGSEQ[who][kind].hit; W.g5busy = 1; W.cut = true; W.path = []; r.v = 0; ev('world:c2:bag:' + k + ':' + who);
  c2Walk(r, B.cx - 62, B.bot + 22, 120, function () { r.dir = 2; place(r, 0);
    g5Strip(r, G5ROW[kind], [0, 1, 2, 3, 4, 5, 6, 7], 105, function () { W.g5busy = 0; W.cut = false; r.dir = 3; place(r, 0); ev('world:c2:bag:done:' + k); }, { on: function (f) { if (H[f]) g5BagHit(k, H[f]); if (f === 5 && kind === 'black') AU.play('whoosh', { gain: 0.4 }); } }); }); }

/* ---------- v6.5.42 b13b (Ernest t2897u): the Ch.1 Training Room's heavy bag + wooden dummy are tap targets ----------
 * Same system as Genji's gym bags (c2Bag): tap -> walk up -> the leader's gym strip row (ryo_gym / aoi_gym) -> control back.
 * Bag = the leader's kick (G5ROW.black), Wooden Dummy = the leader's punch (G5ROW.red). The bag is its own swinging overlay
 * (tr_bag.webp, cut from the room's own renderer; int_train_tr.webp = the same room without it), like c2_gymbags. */
var TRB = { cx: Math.round(141 * RK), w: 100 * RK, h: 252 * RK, bot: Math.round(242 * RK), at: [Math.round(141 * RK) + 40, Math.round(250 * RK) + 1] };
var TRD = { cx: Math.round(755 * RK), bot: Math.round(272 * RK), at: [Math.round(755 * RK) - 40, Math.round(272 * RK) - 2] };
IMG.tr_bag = wUrl('tr_bag');
(function () { var D = INT.train; if (!D) return; D.src = 'world/int_train_tr.webp';
  D.spots.push({ id: 'tbag', r: rk([100, 150, 182, 250]), at: TRB.at, face: 1 }, { id: 'tdummy', r: rk([706, 150, 804, 272]), at: TRD.at, face: 2 });
  OBJ.tbag = 1; OBJ.tdummy = 1; TAGS_IN.train = TAGS_IN.train || {}; TAGS_IN.train.tbag = 'Kick Bag'; TAGS_IN.train.tdummy = 'Dummy'; })();
function trBagPop() { if (W.trb && W.trb.el) W.trb.el.remove(); var e = document.createElement('i'); e.className = 'g5bag trbag';
  e.style.cssText = 'width:' + TRB.w + 'px;height:' + TRB.h + 'px;background-size:' + TRB.w + 'px ' + TRB.h + 'px;transform-origin:' + (TRB.w / 2) + 'px 0;left:' + (TRB.cx - TRB.w / 2) + 'px;top:0px;z-index:' + (100 + TRB.bot);
  e.style.backgroundImage = 'url(' + IMG.tr_bag + ')'; layer.appendChild(e); W.ints.push({ el: e }); W.trb = { el: e, th: 0, w: 0, raf: 0 };
  try { var who = actWho(W.ryo), k = who + '_gym'; if (IMG[k] && !(W.trPre && W.trPre[k])) { W.trPre = W.trPre || {}; var im = new Image(); im.src = IMG[k]; W.trPre[k] = im; } } catch (e2) {}
  ev('world:train:bag:pop'); }
function trBagSwing(f) { var b = W.trb; if (!b || !b.el || !b.el.isConnected) return; b.w += f; if (b.raf) return; var last = performance.now();
  (function tick(now) { if (!b.el.isConnected) { b.raf = 0; return; } var dt = Math.min(0.05, (now - last) / 1000); last = now;
    b.w += (-18 * b.th - 2.6 * b.w) * dt; b.th += b.w * dt;
    if (Math.abs(b.th) < 0.15 && Math.abs(b.w) < 0.6) { b.th = 0; b.w = 0; b.el.style.transform = ''; b.raf = 0; return; }
    b.el.style.transform = 'rotate(' + b.th.toFixed(2) + 'deg)'; b.raf = requestAnimationFrame(tick); })(last); }
function trHit(k) { if (W.g5busy || W.dlg) return; var r = W.ryo; if (!r || !r.el) return;
  var who = actWho(r), bag = k === 'tbag', kind = bag ? 'black' : 'red', H = (G5BAGSEQ[who] || G5BAGSEQ.ryo)[kind].hit, at = bag ? TRB.at : TRD.at;
  W.g5busy = 1; W.cut = true; W.path = []; r.v = 0; ev('world:train:' + k + ':' + who);
  c2Walk(r, at[0], at[1], 120, function () { r.dir = bag ? 1 : 2; place(r, 0);
    g5Strip(r, G5ROW[kind], [0, 1, 2, 3, 4, 5, 6, 7], 105, function () { W.g5busy = 0; W.cut = false; r.dir = bag ? 1 : 2; place(r, 0); ev('world:train:done:' + k + ':' + who); },
      { flip: bag, on: function (f) { if (H[f]) { if (bag) { trBagSwing(H[f]); AU.play('hit', { gain: 0.55, rate: 0.8 }); g5Spark(TRB.cx + 18, r.y - (f === 5 ? 36 : 14)); }
          else { AU.play('hit', { gain: 0.55, rate: 0.95 }); g5Spark(TRD.cx - 14, r.y - 47); } ev('world:train:hit:' + k + ':' + f); }
        if (f === 5 && bag) AU.play('whoosh', { gain: 0.4 }); } }); }); }
var trSideDoor0 = trainSideDoor;
trainSideDoor = function () { var v = trSideDoor0.apply(this, arguments); try { trBagPop(); } catch (e) {} return v; };
var trIntAct0 = intAct;
intAct = function (a) { var I = W.inside; if (I && I.id === 'train' && (a === 'tbag' || a === 'tdummy')) { ev('world:int:act:train:' + a); trHit(a); return; } return trIntAct0.apply(this, arguments); };


/* ---------- 3. the apothecary economy ---------- */
var C2_MUG = 3, C2_HERB_PER = 3;
var HERB = { leaf: { n: 'Mugwort Leaf', d: 'The base of every kettle recipe.', w: 'Dr. Tsukikage sells bundles (\u00a51 = 3 leaves, 3 bundles per restock). She gives you the first one for the Kampo lesson.' },
  ginger: { n: 'Ginger Root', d: 'Leaf + Ginger = Kampo Potion (+25% HP, a Fine drink 35%).', w: 'Grown in the clinic\u2019s bottom-row pots from ginger seed (Dr. Tsukikage sells it). Street drops pay some too.' },
  gauze: { n: 'Clean Gauze', d: 'Dressing ingredient, with medical tape.', w: 'A Chapter 1 find: safe-room kits, wall kits and the nurse\u2019s cabinet. Chapter 2 has none; its remedies come from plants.' },
  tape: { n: 'Medical Tape', d: 'Gauze + tape = a 20% dressing, once the nurse has taught it.', w: 'A Chapter 1 find: safe-room kits, wall kits and the nurse\u2019s cabinet. Chapter 2 has none; its remedies come from plants.' } };
function herbS() { var h = SAVE.herbs && typeof SAVE.herbs === 'object' ? SAVE.herbs : (SAVE.herbs = {}); ['leaf', 'ginger', 'gauze', 'tape'].forEach(function (k) { h[k] = h[k] | 0; }); return h; }
function herbN(k) { return herbS()[k] | 0; }
function herbAdd(k, n) { if (n > 0 && (k === 'gauze' || k === 'tape') && (SAVE.chapter | 0) === 2) { ev('world:c2gauze:block:' + k); return; } /* c2gauze */ var h = herbS(); h[k] = Math.max(0, (h[k] | 0) + n); save(); ev('world:herb:' + k + ':' + h[k]); }
function bookS() { var b = SAVE.books && typeof SAVE.books === 'object' ? SAVE.books : (SAVE.books = {}); b.common = b.common | 0; b.uncommon = b.uncommon | 0; return b; }
function bookAdd(k, n) { n = n | 0; if (n <= 0) return; var gain = (k === 'uncommon' ? 3 : 1) * n; SAVE.books = { common: 0, uncommon: 0 }; SAVE.ess = (SAVE.ess | 0) + gain; save(); ev('world:books:ess:add:' + gain); }
function c2Cyc() { var S = c2S(); if (!SAVE.patchMig) { SAVE.patchMig = 1; if (S.wrapLeft != null && (S.wrapLeft | 0) <= 0 && !(SAVE.patchT > 0)) SAVE.patchT = Date.now(); save(); } if (S.mugLeft == null) S.mugLeft = C2_MUG; if (S.wrapLeft == null) S.wrapLeft = 1; S.cyc = S.cyc | 0; S.hb = S.hb && typeof S.hb === 'object' ? S.hb : {}; return S; }
function c2PatchAmt() { return Math.round(MAXHP * ((typeof HEAL !== 'undefined' && HEAL.freePct) || 0.25)); }
function c2PatchCdMs() { var cd = root.FFF_FREE_CD != null ? root.FFF_FREE_CD : ((typeof HEAL !== 'undefined' && HEAL.freeCd) || 90); return cd * 1000; }
function c2PatchLeft() { c2Cyc(); var t = +SAVE.patchT || 0; if (!(t > 0)) return 0; return Math.max(0, Math.ceil((t + c2PatchCdMs() - Date.now()) / 1000)); }
/* a fresh stock cycle: a finished main quest or a side-quest turn-in. Never a knockout / clinic wake. The patch is a 90 s cooldown, not this cycle. */
function c2RefreshCycle(why) { if (typeof SAVE === 'undefined' || !SAVE || SAVE.chapter !== 2 && !c2On()) return; if (why && String(why).indexOf('wake') === 0) return; var S = c2Cyc(); S.mugLeft = C2_MUG; S.cyc = (S.cyc | 0) + 1; try { ['nq_motors', 'nq_gk2', 's2_hase', 's2_depot'].forEach(function (id) { var s = typeof shopS === 'function' ? shopS(id) : null; if (s) s.b = {}; }); } catch (eR) {} save(); ev('world:c2:cycle:' + (why || '') + ':' + S.cyc); try { if (c2Room() === 'town') g5HerbsPop(); } catch (e) {} }
var C2_TEA_SAY = ['The kettle\u2019s on. Bring me roots and I\u2019ll show you the bowl.', 'The herbs don\u2019t grow on trees. Well. They do. Slowly.', 'Sit. Don\u2019t talk while it simmers.']; /* GGD-51: no tea for sale, greeting lines only */
function c2SumireD(wake) { if (c2Room() !== 'clinic') return; var S = c2S(); c2Cyc();
  if (!S.e.sumire) { scene(null, C2SC.sumireMeet, function () { S.e.sumire = 1; SAVE.craft = SAVE.craft || {}; save(); ev('world:craft:potion:pending'); var offer = function () { if (typeof v630PotOffer === 'function') v630PotOffer(); else if (SAVE.hp < MAXHP) c2SumireMenu(); }; if (c2QA() === CQ.hq) { c2QDone(CQ.hq); setTimeout(function () { scene(null, C2SC.scoutBrief, function () { c2QStart(CQ.scout); ev('world:c2:scout:brief'); offer(); }); }, 1600); } else offer(); }); return; }
  if (wake) { scene(null, [['tsukikage', 'You are on your feet. I do not pour a full cup for a faint.', { mood: 'neutral' }]]); return; }
  c2SumireMenu(); }
function c2SumireMenu() { var S = c2Cyc(), full = SAVE.hp >= MAXHP, poor = (SAVE.items | 0) < C2_TEA, m = S.mugLeft | 0;
  var b = [[full ? 'Full Heal Tea \u00b7 \u00a5' + C2_TEA + ' (HP full)' : 'Full Heal Tea \u00b7 \u00a5' + C2_TEA + (poor ? ' (need \u00a5' + C2_TEA + ')' : ''), function () { c2Heal(C2_TEA); }, 'hot', full || poor],
    ['Buy Herbs \u00b7 ' + m + '/' + C2_MUG + ' bundles', function () { setTimeout(c2MugShop, 0); }], ['Later', null]]; if (window.FFF_TEA_OFF && window.FFF_TEA_OFF()) b.shift(); /* GGD-51 tea */
  dialog(ptFace('tsukikage', 'Dr. Tsukikage', IMG.tsukikage_fig) + '<div class="tw"><p class="q">\u201c' + C2_TEA_SAY[(S.tsi = ((S.tsi | 0) + 1)) % C2_TEA_SAY.length] + '\u201d</p><p class="vst"><span>HP <b>' + SAVE.hp + '/' + MAXHP + '</b></span><span>\u00a5' + (SAVE.items | 0) + '</span><span>\ud83c\udf3f ' + herbN('leaf') + ' \u00b7 ginger ' + herbN('ginger') + '</span></p></div>', b);
  $('#wdlg').classList.add('scene'); ptLift(); ev('world:c2:sumire:menu:' + (full ? 'full' : 'hurt') + ':' + m); }
function c2MugShop() { var S = c2Cyc(), m = S.mugLeft | 0, y = SAVE.items | 0, all = Math.min(m, y);
  dialog(ptFace('tsukikage', 'Mugwort Bundles', IMG.tsukikage_fig) + '<div class="tw"><p class="kmug">' + herbSvg('leaf') + '<span>\u00a51 a bundle \u00b7 ' + C2_HERB_PER + ' leaves each. <b>' + m + '/' + C2_MUG + '</b> left until the next restock (after a finished quest or side quest).</span></p><p class="vst"><span>Leaves <b>' + herbN('leaf') + '</b></span><span>\u00a5' + y + '</span></p></div>',
    [['Back', function () { setTimeout(c2SumireMenu, 0); }], ['Buy 1 \u00b7 \u00a51', function () { c2MugBuy(1); }, '', !m || y < 1], ['Buy ' + (all || m) + ' \u00b7 \u00a5' + (all || m), function () { c2MugBuy(all); }, 'hot', all < 2]]);
  $('#wdlg').classList.add('scene'); ptLift(); ev('world:c2:mug:open:' + m); }
function c2MugBuy(n) { var S = c2Cyc(); n = Math.min(n | 0, S.mugLeft | 0, SAVE.items | 0); if (n <= 0) return; S.mugLeft -= n; SAVE.items -= n; herbAdd('leaf', n * C2_HERB_PER); hud(); bumpItems(); AU.play('place');
  ev('world:c2:mug:buy:' + n + ':' + S.mugLeft); setTimeout(c2MugShop, 0); }
/* glowing pickups: one per spot per stock cycle */
/* v6.5.28: nine pier/waterfront ginger walk-overs (ids hb_p1..p9). Stale S.hb[hb_g*] / S.hb[hb_l*] keys from older saves are left in place and ignored. */
/* Erik t1864u: Chapter 2 wild waterfront ginger is cut (the nine sprigs hb_p1..p9 and their dug-hole overlays); ginger now comes from the clinic pots, Tsukikage's seeds, street drops and her first gift. The painted green backgrounds stay. */
var C2HERBS = [];
function g5Near(x, y) { if (okAt(x, y)) return [x, y]; for (var r = 15; r < 120; r += 15) for (var a = 0; a < 8; a++) { var px = x + Math.cos(a * Math.PI / 4) * r, py = y + Math.sin(a * Math.PI / 4) * r; if (okAt(px, py)) return [px, py]; } return null; }
/* v6564-healstyle (Erik t418): after the Kampo lesson wild ginger regrows on a territory takeover (medallion), not every quest. Before it: every quest, as before. */
function hsHerbMark(S) { return SAVE.craft && SAVE.craft.potion ? 's' + c2Seals() : S.cyc; }
function g5HerbsPop() { (W.g5h || []).forEach(function (o) { if (o.el) o.el.remove(); }); W.g5h = []; if (c2Room() !== 'town') return; var S = c2Cyc();
  C2HERBS.forEach(function (h) { if (S.hb[h.id]) return; /* v6568-herbgrow: picked until a half-refill clears it */ var p = h.p || (h.p = g5Near(h.at[0], h.at[1])); if (!p) return; var e = document.createElement('i'); e.className = 'wprop c2herb hb-' + h.k; e.dataset.hb = h.id; e.innerHTML = '<b class="sqglow"></b>' + herbSvg(h.k); e.style.left = (p[0] - 18) + 'px'; e.style.top = (p[1] - 30) + 'px'; e.style.zIndex = 100 + Math.round(p[1]); layer.appendChild(e); var o = { el: e, h: h, x: p[0], y: p[1] }; W.ints.push(o); W.g5h.push(o); });
  ev('world:c2:herbs:' + W.g5h.length); }
function g5HerbTick() { var r = W.ryo; if (!r || W.dlg || W.busy) return; (W.g5h || []).slice().forEach(function (o) { if (!o.el.isConnected || Math.hypot(o.x - r.x, o.y - r.y) > 40) return; var S = c2Cyc(); S.hb[o.h.id] = hsHerbMark(S); herbAdd(o.h.k, 1); o.el.classList.add('got'); setTimeout(function () { o.el.remove(); }, 450); W.g5h.splice(W.g5h.indexOf(o), 1);
    AU.play('select', { gain: 0.5 }); if (typeof matFlo === 'function') matFlo(o.h.k, 1); ev('world:c2:herb:pick:' + o.h.id); }); }
function herbIcN(k) { return { leaf: '\ud83c\udf3f', ginger: '\ud83e\udeda', gauze: '\ud83e\ude79', tape: '\ud83e\ude79' }[k] + ' ' + HERB[k].n; }
/* crew wins drop ginger or gauze about a quarter of the time */
function c2BackD() { ev('world:c2:herb:drop:none'); }
/* cel SVG icons */
function herbSvg(k) { return k === 'leaf' ? '<svg class="hbsvg" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 36 C14 26 8 22 8 14 C12 16 14 12 14 8 C17 11 19 8 20 4 C21 8 23 11 26 8 C26 12 28 16 32 14 C32 22 26 26 20 36Z" fill="#5f9e4a" stroke="#14110d" stroke-width="2" stroke-linejoin="round"/><path d="M20 34 V10 M20 22 L13 16 M20 18 L27 13 M20 27 L26 23" stroke="#cfe8a8" stroke-width="1.6" fill="none"/></svg>'
  : k === 'ginger' ? '<svg class="hbsvg" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 26 C6 20 12 19 15 21 C15 15 20 13 23 17 C25 12 31 12 32 17 C36 18 36 25 31 27 C30 32 22 33 19 30 C15 33 6 32 6 26Z" fill="#d9a65a" stroke="#14110d" stroke-width="2" stroke-linejoin="round"/><path d="M11 25 h3 M21 21 h3 M26 26 h3 M17 28 h2" stroke="#8a5a26" stroke-width="1.6"/><path d="M27 14 C27 9 30 6 33 5" stroke="#5f9e4a" stroke-width="2.4" fill="none"/></svg>'
  : k === 'tape' ? '<svg class="hbsvg" viewBox="0 0 40 40" aria-hidden="true"><circle cx="18" cy="20" r="12" fill="#f4f1ea" stroke="#14110d" stroke-width="2"/><circle cx="18" cy="20" r="5" fill="#1a2744" stroke="#14110d" stroke-width="2"/><path d="M28 14 h8 v12 h-8" fill="#f4f1ea" stroke="#14110d" stroke-width="2" stroke-linejoin="round"/><path d="M18 8 v24 M8 20 h20" stroke="#7ecfc6" stroke-width="1.4" opacity=".85"/></svg>'
  : '<svg class="hbsvg" viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="12" width="22" height="18" rx="9" fill="#f4f1ea" stroke="#14110d" stroke-width="2"/><ellipse cx="29" cy="21" rx="5" ry="9" fill="#e4dfd2" stroke="#14110d" stroke-width="2"/><ellipse cx="29" cy="21" rx="2" ry="3.5" fill="#b9b2a2"/><path d="M29 30 L36 33 L34 36 L27 32" fill="#f4f1ea" stroke="#14110d" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 13 V29" stroke="#4f86c6" stroke-width="2"/></svg>'; }
function bookSvg(k) { var c = k === 'uncommon' ? '#3e8f5a' : '#3f6fae', c2 = k === 'uncommon' ? '#2a6a40' : '#2c5288'; return '<svg class="hbsvg" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 8 h20 a4 4 0 0 1 4 4 v22 h-20 a4 4 0 0 1 -4 -4z" fill="' + c + '" stroke="#14110d" stroke-width="2" stroke-linejoin="round"/><path d="M8 30 a4 4 0 0 0 4 4 h20 v-4 h-20 a4 4 0 0 0 -4 0z" fill="#f4ecd8" stroke="#14110d" stroke-width="1.6"/><path d="M12 8 v22" stroke="' + c2 + '" stroke-width="2"/><circle cx="21" cy="18" r="5" fill="none" stroke="#ffd25a" stroke-width="2"/><path d="M21 13 v10 M16 18 h10" stroke="#ffd25a" stroke-width="1.4"/>' + (k === 'uncommon' ? '<path d="M30 6 l2 4 4 .6 -3 2.8 .8 4 -3.8 -2 -3.8 2 .8 -4 -3 -2.8 4 -.6z" fill="#ffd25a" stroke="#14110d" stroke-width="1"/>' : '') + '</svg>'; }
var KET_N = 'Brass Kettle', KET_Q = 'Leaf plus one more thing. Simmer it. Don\u2019t rush it.', C2_BOOK_NOTE = '', C2_HERB_NOTE = 'Dr. Tsukikage teaches the Kampo Potion. Brew it at the big bowl in her clinic: 1 Mugwort + 1 Ginger.'; /* v6.0: swapped per chapter */
function c2HerbDrop() { return Math.random() < 0.7 ? 'ginger' : 'leaf'; }
var KET_SVG = '<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M14 22 Q32 10 50 22 L54 44 Q32 54 10 44Z" fill="#c9a24a" stroke="#14110d" stroke-width="2.6" stroke-linejoin="round"/><path d="M50 26 Q62 24 60 14" fill="none" stroke="#14110d" stroke-width="3.4"/><path d="M50 26 Q62 24 60 14" fill="none" stroke="#e8c870" stroke-width="1.6"/><path d="M22 16 Q32 4 42 16" fill="none" stroke="#14110d" stroke-width="3"/><ellipse cx="32" cy="18" rx="6" ry="2.6" fill="#8a6a2a" stroke="#14110d" stroke-width="1.6"/><path d="M16 30 Q32 36 48 30" stroke="#f6e3a0" stroke-width="2" fill="none"/></svg>';

/* ---------- 4. the Brass Kettle (clinic) ---------- */
var KREC = [{ id: 'bandage', n: 'Poultice Bandage', pct: 0.2, need: ['leaf', 'gauze'], verb: 'Apply' }, { id: 'potion', n: 'Kampo Potion', pct: 0.35, need: ['leaf', 'ginger'], verb: 'Drink' }];
function kOpen() { return hSlots() - (SAVE.heal || []).length; }
/* the zero-overflow rule: Case A (fits the bag) = Brew -> Add to Bag; Case B (more than the open slots) = use it now; both full = disabled */
function kPlan(R, q) { var have = R.need.every(function (k) { return herbN(k) >= q; }), op = kOpen(), full = SAVE.hp >= MAXHP;
  if (!have) return { off: 1, lab: 'Need ' + R.need.map(function (k) { return q + ' ' + HERB[k].n.split(' ').pop(); }).join(' + ') };
  if (q <= op) return { mode: 'bag', lab: 'Brew \u00d7' + q + ' \u2192 Add to Bag' };
  if (full) return { off: 1, lab: 'Bag & HP Full' };
  return { mode: 'now', lab: 'Bag Full \u00b7 ' + (R.verb === 'Apply' ? 'Apply Now' : 'Drink Now') + ' (+' + Math.round(R.pct * q * 100) + '% HP)' }; }
function c2Kettle() { ev('world:c2:kettle:retired'); dialog('<b>' + KET_N + '</b><p>A big brass bowl on the stove. Dr. Tsukikage brews Kampo in it.</p>', [['Close', null]]); }
function kPaint(drw) { var m = $('#wkettle'); if (!m) return;
  var h = '<div class="kbox" role="dialog" aria-label="' + KET_N + '"><div class="khd"><i class="kic">' + KET_SVG + '</i><div><b>' + KET_N + '</b><p>\u201c' + KET_Q + '\u201d</p></div><span class="kst"><span>HP <b>' + SAVE.hp + '/' + MAXHP + '</b></span><span>Bag <b class="kbag">' + SAVE.heal.length + '/' + hSlots() + '</b></span></span></div>';
  h += '<div class="kpouch">' + Object.keys(HERB).map(function (k) { return '<button class="kchip' + (drw === k ? ' on' : '') + '" data-a="kchip" data-k="' + k + '">' + herbSvg(k) + '<span>' + HERB[k].n + '</span><b>' + herbN(k) + '</b></button>'; }).join('') + '</div>';
  if (drw && HERB[drw]) h += '<div class="kdrw" data-k="' + drw + '"><i class="kdic">' + herbSvg(drw) + '</i><div><b>' + HERB[drw].n + ' <small>\u00d7' + herbN(drw) + ' held</small></b><p>' + HERB[drw].d + '</p><p class="dim">Where: ' + HERB[drw].w + '</p></div><button class="kdx" data-a="kdx" aria-label="Close">\u00d7</button></div>';
  h += '<div class="krecs">';
  KREC.forEach(function (R) { var q = W.kq[R.id] || 1, P = kPlan(R, q);
    h += '<div class="krec" data-r="' + R.id + '"><div class="krt"><i class="kri">' + HITEM[R.id].ic + '</i><b>' + R.n + '</b><em>+' + Math.round(R.pct * 100) + '% HP each</em></div><div class="kneed">' + R.need.map(function (k) { var ok = herbN(k) >= q; return '<button class="kchip sm' + (ok ? '' : ' short') + '" data-a="kchip" data-k="' + k + '">' + herbSvg(k) + '<span>' + q + '\u00d7 ' + HERB[k].n + '</span><b>' + herbN(k) + '</b></button>'; }).join('<i class="kplus">+</i>') + '</div>' +
      '<div class="kqty" role="group" aria-label="Quantity">' + [1, 2, 3].map(function (n) { return '<button class="kq' + (n === q ? ' on' : '') + '" data-a="kq" data-r="' + R.id + '" data-n="' + n + '">\u00d7' + n + '</button>'; }).join('') + '</div>' +
      '<button class="kgo' + (P.mode === 'now' ? ' now' : '') + '" data-a="kgo" data-r="' + R.id + '"' + (P.off ? ' disabled' : '') + '>' + P.lab + '</button></div>'; });
  h += '</div><button class="shx kx" data-a="kx">Leave</button></div>'; m.innerHTML = h;
  m.onclick = function (e) { var b = e.target.closest('button'); if (!b) { if (e.target === m) { AU.play('ui_back'); kClose(); } return; } e.stopPropagation(); var a = b.dataset.a; AU.play(a === 'kx' || a === 'kdx' ? 'ui_back' : 'ui_sel');
    if (a === 'kx') { kClose(); return; } if (a === 'kdx') { kPaint(); return; } if (a === 'kchip') { kPaint(b.dataset.k); ev('world:c2:kettle:chip:' + b.dataset.k); return; }
    if (a === 'kq') { W.kq[b.dataset.r] = +b.dataset.n; kPaint(drw); ev('world:c2:kettle:qty:' + b.dataset.r + ':' + b.dataset.n); return; }
    if (a === 'kgo') kBrew(b.dataset.r); }; }
function kClose() { var m = $('#wkettle'); if (m) m.className = ''; setTimeout(function () { if (!$('#wdlg').classList.contains('on')) W.dlg = false; }, 50); save(); hud(); ev('world:c2:kettle:close'); }
function kBrew(id) { ev('world:c2:kettle:brew:blocked:' + id); return false; var R = KREC.find(function (q) { return q.id === id; }), q = W.kq[id] || 1, P = kPlan(R, q); if (!R || P.off) return false;
  R.need.forEach(function (k) { herbAdd(k, -q); });
  if (P.mode === 'bag') { for (var i = 0; i < q; i++) SAVE.heal.push(id); save(); hud(); bumpItems(); AU.play('pl_heal', { gain: 0.45 }); ev('world:c2:kettle:brew:' + id + ':' + q);
    kPaint(); var c = $('#wkettle .krec[data-r="' + id + '"]'); if (c) c.classList.add('steam'); return true; }
  var add = Math.ceil(MAXHP * R.pct * q); kClose(); ev('world:c2:kettle:now:' + id + ':' + q); c2Drink(add, R.verb === 'Apply' ? 'Poultice on\u2026' : 'Kampo potion\u2026', R.n + ' \u00d7' + q); return true; }
/* the steaming-cup heal (the tea's #wrest overlay), for a partial heal */
function c2Drink(add, label, what) { W.busy = true; W.path = []; var o = $('#wrest'), rs = 1.6; o.style.setProperty('--rt', rs + 's'); o.className = 'on act tea'; var b = o.querySelector('b'); if (b) b.textContent = label;
  if (!o.querySelector('.c2cup')) o.insertAdjacentHTML('afterbegin', '<div class="c2cup" aria-hidden="true"><i></i><i></i><i></i><svg viewBox="0 0 120 90"><path d="M18 30h72l-8 44a10 10 0 0 1-10 8H36a10 10 0 0 1-10-8z" fill="#3f6a4a" stroke="#14110d" stroke-width="4"/><path d="M24 36h60l-2 10H26z" fill="#9bc07a"/><path d="M90 40c18 0 18 24 0 24" fill="none" stroke="#14110d" stroke-width="5"/><path d="M28 30h52" stroke="#d8f0b8" stroke-width="3"/></svg></div>');
  AU.play('heal', { gain: 0.5 }); actPlay('eat', W.ryo); var h0 = SAVE.hp; ev('world:c2:drink:start');
  setTimeout(function () { o.className = ''; var cp = o.querySelector('.c2cup'); if (cp) cp.remove(); if (b) b.innerHTML = 'Resting at the nurse\u2019s office\u2026'; SAVE.hp = Math.min(MAXHP, SAVE.hp + add); save(); hud(); var e = $('#wstat'); if (e) { e.classList.remove('heal'); void e.offsetWidth; e.classList.add('heal'); } W.busy = false; W.cool = Math.max(W.cool, 1);
    AU.play('pl_heal'); if (typeof vitFlo === 'function') vitFlo('hp', SAVE.hp - h0); ev('world:c2:drink:done:' + (SAVE.hp - h0)); }, root.FFF_REST_MS || rs * 1000); }

/* ---------- 5. Genji: the sparring reveal, the menu, Skill Books, the tape ---------- */
C2SC.scoutBrief = []; /* GGD-305 (Erik t1998u): Tsukikage's Lantern Alley informant brief no longer plays; the empty scene still runs its callback (flags + quest handoff) */
C2SC.reveal = []; /* v6.5.29: jab/cross plays with no covering narration; scene() on [] still advances */
var C2_GENJI_TAPE = ['Hold still. You bleed like a faucet.', 'One roll of tape. Don\u2019t make me regret it.', 'There. Now stop leading with your face.'];
var C2_GENJI_DRILL = ['Again. Snap it back. Again.', 'Hips, not shoulders. Better.', 'That one I felt. Read the book, then hit like it.'];
function c2GenjiFirst() { var S = c2S(); scene(null, C2SC.genjiMeet, function () { S.e.genji = 1; save(); if (c2QA() === CQ.arrive) { c2QDone(CQ.arrive, true); setTimeout(function () { c2QStart(CQ.hq); }, 1600); }
    helpTip('c2hq', { t: 'Kurogane Boxing Gym', h: '<p>Your Chapter Two <b>HQ</b>: Genji\u2019s quests, and a patch for +12 HP every 90 seconds. Talk to Genji to evolve your basic moves. The ring is where you spar and train with Aoi. The bags are for practice.</p><p>Real healing: the west end of <b>Lantern Alley</b>, Dr. Tsukikage\u2019s apothecary (tea and mugwort), and the Kampo she teaches you to brew.</p>' }); }); }
/* first arrival: Genji tests Ryo before a word is said (kurogane_spar + the Kazan guard on <who>_gym row 0) */
function c2GenjiReveal() { var S = c2S(), g = W.c2n && W.c2n.genji, r = W.ryo, a = W.aoi; if (S.e.genji || S.e.reveal || !g || !r) { if (!S.e.genji) c2GenjiFirst(); return; }
  S.e.reveal = 1; save(); W.g5busy = 1; W.cut = true; W.path = []; r.v = 0; ev('world:c2:reveal:start');
  var rx = g.x - 84, ry = g.y + 4, ap = c2Ok(g.x - 170, g.y + 44, a ? a.x : 0, a ? a.y : 0);
  c2WalkAll([[r, rx, ry, 150]].concat(a ? [[a, ap[0], ap[1], 140]] : []), function () { r.dir = 2; place(r, 0); if (a) c2Face(a, g.x, g.y);
    var hx = g.x - 44, hy = g.y - SPH * 0.62, lineDone = 0, jabDone = 0;
    function both() { if (!lineDone || !jabDone) return; c2GenjiFirst(); }
    scene(null, C2SC.reveal, function () { lineDone = 1; ev('world:c2:reveal:line'); both(); });
    /* beat 1: Genji jab -> Ryo blocks; Genji cross -> Ryo slips. The next talk waits until this line and the jab have both finished. */
    g5Genji(g, [0, 1, 0, 2, 3], 150); g5Strip(r, G5ROW.spar, [0, 1, 0, 2, 3], 150, null, { hold: 1, on: function (f) { if (f === 1) { AU.play('hit', { gain: 0.35, rate: 1.3 }); g5Spark(hx - 16, hy + 6); } if (f === 2) AU.play('whoosh', { gain: 0.45 }); } });
    setTimeout(function () { /* beat 2: Genji shows his open palms; Ryo's 1-2 is caught: a leather crack + a spark */
      g5Genji(g, [4, 4, 5, 4, 5, 6], 140); g5Strip(r, G5ROW.spar, [3, 4, 5, 6, 7, 7], 140, null, { hold: 1, on: function (f) { if (f === 4 || f === 6) { AU.play('hit', { gain: 0.6, rate: 1.5 }); g5Spark(hx, hy, f === 6); ev('world:c2:reveal:catch:' + f); } } });
      setTimeout(function () { g5Off(r); g5GenjiOff(g); r.dir = 2; place(r, 0); W.cut = false; W.g5busy = 0; ev('world:c2:reveal:end'); jabDone = 1; both(); }, g5Ms(140 * 7 + 260)); }, g5Ms(150 * 6 + 120)); }); }
function c2LessonRows() {
  var L = SAVE.c2les || {}, kos = SAVE.c2kos | 0, fac = typeof c2FacN === 'function' ? c2FacN() : 0;
  return [
    { id: 'sneak', n: 'Sneak Attack', learned: !!L.sneak, avail: !L.sneak && !!(c2S().e && c2S().e.lossArc) && (kos > 0 || fac >= 1) },
    { id: 'assist', n: 'Sync Break', learned: !!L.assist, avail: !!L.sneak && !L.assist && (kos >= 2 || fac >= 4) },
    { id: 'cover', n: 'Cover Up', learned: !!L.cover, avail: !!L.assist && !L.cover && (kos >= 3 || fac >= 6) }
  ];
}
function c2GenjiFace() { return ptFace('kurogane', 'Genji', IMG.kurogane_fig) + '<div class="tw"><p class="gess">\u2726 Spirit Essence <b>' + (SAVE.ess | 0) + '</b></p><p class="q">\u201cI show a move once. After that, you train it.\u201d</p></div>'; }
function c2PatchLabel() { var left = c2PatchLeft(), hp = c2PatchAmt(); return left ? ('Patching in ' + left + ' s') : ('Patch me up (+' + hp + ' HP)'); }
/* v6563 Genji's "Switch up your style": 5 Spirit Essence buys one more copy of one of the active fighter's five basics (own cap 6 per card).
 * Ryo and Aoi each have their own list; Ryo's Ground Crack and Aoi's Riposte stay out. The copy goes through the same teach scene as an evolve
 * (the shadow lesson the first time, the two-hit exchange after that). The flag SAVE.genjiTeach is set when the scene ends. */
var GENJI_LEARN = root.GENJI_LEARN || { cost: 5, cap: 6, ryo: ['r_jab', 'r_crack', 'r_hook', 'r_ouen', 'r_tape'], aoi: ['a_kata', 'a_kote', 'a_wind', 'a_readln', 'a_step'] };
function c2GenjiLearnRows() { var Lrn = root.GENJI_LEARN || GENJI_LEARN, who = SAVE.act === 'aoi' ? 'aoi' : 'ryo', C = (root.ENGINE && root.ENGINE.cards && root.ENGINE.cards()) || {}, own = {};
  if (!Lrn) return []; (SAVE.cards || []).forEach(function (r) { own[r.id] = (own[r.id] | 0) + 1; });
  return Lrn[who].filter(function (id) { return !!C[id]; }).map(function (id) { return { id: id, n: C[id].n, own: own[id] | 0 }; }); }
function c2GenjiLearn() {
  if (root.ENH && root.ENH.openLearn) { var o = trainOpt(); o.onBack = c2GenjiMenu; root.ENH.openLearn(SAVE, o); ev('world:c2:genji:learn:open'); return; }
}
function c2GenjiLearnBuy(id) {
  if (root.ENH && root.ENH.learnBuy) { if (!root.ENH.learnBuy(SAVE, id, function () { c2GenjiLearn(); })) c2GenjiLearn(); return; }
}
function c2GenjiMenu() { var S = c2Cyc(), patch = c2PatchLabel(), ch3 = typeof chN === 'function' && chN() === 3;
  if (ch3) {
    var b3 = [['Street Intel', function () { setTimeout(function () { c2Intel(); }, 0); }],
      ['Switch up your style', function () { setTimeout(c2GenjiLearn, 0); }],
      [patch, function () { setTimeout(c2Patch, 0); }],
      ['Conditioning (+2\u20134 max HP)', function () { setTimeout(function () { if (typeof c2CondAsk === 'function') c2CondAsk(); }, 0); }],
      ['Later', null]];
    dialog(ptFace('kurogane', 'Genji Kurogane', IMG.kurogane_fig) + '<div class="tw"><p class="q">\u201c' + C2_GENJI_IDLE[(S.gi = ((S.gi | 0) + 1)) % C2_GENJI_IDLE.length] + '\u201d</p></div>', b3);
    $('#wdlg').classList.add('scene', 'c2hq'); ptLift(); ev('world:c2:genji:menu'); return;
  }
  var open = c2LessonRows().filter(function (r) { return r.avail; });
  var btns = [['Evolve moves', function () { setTimeout(function () { if (root.ENH) { var o = trainOpt(); o.onBack = c2GenjiMenu; root.ENH.openEvo(SAVE, o); } }, 0); }, 'gmain'],
    ['Switch up your style', function () { setTimeout(c2GenjiLearn, 0); }, 'gmain']];
  btns.push([patch, function () { setTimeout(c2Patch, 0); }, 'gmain']);
  open.forEach(function (r) { btns.push([r.n + ' \u00b7 Start', function () { setTimeout(function () { if (typeof c2LessonOffer === 'function') c2LessonOffer(r.id); }, 0); }, 'gmain']); });
  btns.push(['Later', null, 'glater']);
  dialog(c2GenjiFace() + '<p class="gnote">Evolve a move you own, or switch up your style with extra copies. Signature moves stay as they are.</p>', btns);
  $('#wdlg').classList.add('scene', 'c2hq', 'gtrain'); ptLift(); ev('world:c2:genji:menu'); }
function c2Patch() { var S = c2Cyc(), add = c2PatchAmt(), left = c2PatchLeft();
  if (SAVE.hp >= MAXHP) { scene(null, [['kurogane', 'You\u2019re not bleeding. Save my tape for when you are.', { mood: 'neutral' }]]); ev('world:c2:patch:full'); return; }
  if (left) { scene(null, [['kurogane', 'Give it a minute. I can tape you again in ' + left + ' s.'], ['kurogane', 'Sit tight. It\u2019s a short wait.', { mood: 'neutral' }]]); ev('world:c2:patch:wait:' + left); return; }
  SAVE.patchT = Date.now(); save(); W.busy = true; W.path = []; var r = W.ryo, h0 = SAVE.hp; ev('world:c2:patch:start');
  var e = document.createElement('i'); e.className = 'g5tape'; e.innerHTML = '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M6 20 Q30 4 54 20 Q30 36 6 20Z" fill="none" stroke="#f4f1ea" stroke-width="6" stroke-linecap="round"/><path d="M6 20 Q30 4 54 20 Q30 36 6 20Z" fill="none" stroke="#14110d" stroke-width="1.4" stroke-dasharray="3 4"/></svg>'; e.style.left = r.x + 'px'; e.style.top = (r.y - SPH * 0.62) + 'px'; e.style.zIndex = 100 + Math.round(r.y) + 300; layer.appendChild(e);
  AU.play('tick', { gain: 0.4 }); actPlay('bandage', r);
  setTimeout(function () { e.remove(); SAVE.hp = Math.min(MAXHP, SAVE.hp + add); save(); hud(); var st = $('#wstat'); if (st) { st.classList.remove('heal'); void st.offsetWidth; st.classList.add('heal'); } W.busy = false; AU.play('pl_heal', { gain: 0.6 });
    if (typeof vitFlo === 'function') vitFlo('hp', SAVE.hp - h0); ev('world:c2:patch:done:' + (SAVE.hp - h0));
    setTimeout(function () { scene(null, [['kurogane', C2_GENJI_TAPE[(S.gti = ((S.gti | 0) + 1)) % C2_GENJI_TAPE.length]]]); }, 300); }, root.FFF_REST_MS || 1500); }
function c2Train() { ev('world:c2:train:gone'); }
function c2Drill() { return; }

/* ---------- 6. the ring: a 1v1 practice round against your partner's real deck ---------- */
var C2SPAR_HP = 40;
function c2SparFoe(o) { var CH = root.ENGINE.chars(), CA = root.ENGINE.cards(), base = CH[o] || {}, P = o === SAVE.act ? SAVE : (SAVE.chars[o] || {}), deck = {}, id = o + '_spar';
  (P.deck || []).forEach(function (c) { var k = typeof c === 'string' ? c : c && (c.id || c.k); if (k && CA[k]) deck[k] = (deck[k] | 0) + 1; }); if (!Object.keys(deck).length) deck = Object.assign({}, base.deck || {});
  var sparHp = W.v640FullSpar ? MAXHP : C2SPAR_HP; if (W.v640FullSpar) W.v640FullSpar = 0;
  CH[id] = Object.assign({}, base, { name: CNAME[o] + ' (sparring)', title: 'Kurogane ring \u00b7 practice', tag: 'Practice round: the same deck ' + CNAME[o] + ' fights with. No stakes.', quote: o === 'aoi' ? 'Guard up. I won\u2019t go easy.' : 'Don\u2019t cry when I win, okay?', hp: sparHp, deck: deck, story: 1 });
  delete CH[id].sig; delete CH[id].sig2; NM[id] = CNAME[o] + ' (sparring)'; PT[id] = o === 'aoi' ? 'aoi_blade_fig' : 'ryo_plain_fig'; return id; }
function c2TrainHeal(why) {
  if (typeof c2ApplyHp === 'function') c2ApplyHp();
  SAVE.hp = MAXHP;
  if (SAVE.chars) Object.keys(SAVE.chars).forEach(function (id) { var c = SAVE.chars[id]; if (c && c.hp != null) c.hp = MAXHP; });
  save(); if (typeof hud === 'function') hud();
  try { if (AU) AU.play('pl_heal', { gain: 0.5 }); } catch (e) {}
  ev('world:c2:lesson:hp:' + why + ':' + (SAVE.hp | 0) + '/' + MAXHP);
}
function c2SparSnap() { W.sparSnap = JSON.parse(JSON.stringify({ hp: SAVE.hp, sp: SAVE.sp, chars: SAVE.chars, heal: SAVE.heal, soda: SAVE.soda, sodaOn: SAVE.sodaOn, sodaK: SAVE.sodaK, items: SAVE.items, ess: SAVE.ess, fights: SAVE.fights, wins: SAVE.wins, losses: SAVE.losses })); }
function c2RingMenu() { var o = other(SAVE.act);
  dialog(ptFace('kurogane', 'In the ring', IMG.kurogane_fig) + '<div class="tw"><p class="q">\u201cYou\u2019re inside. Spar ' + CNAME[o] + ', or train while you\u2019re here.\u201d</p></div>', [
    ['Spar', function () { c2RingFight(); }, 'hot'],
    ['Enhance cards', function () { setTimeout(function () { if (root.ENH && root.ENH.openEnhance) { var opt = trainOpt(); opt.onBack = c2RingMenu; if (typeof g38Gym === 'function' && g38Gym()) { opt.spar = function () { c2RingFight(); }; opt.onClose = function () { var r = W.ryo, a = W.aoi; if (r) rdyOff(r); if (a) rdyOff(a); if (typeof g38RingBack === 'function' && g38RingBack()) return; W.g5busy = 0; W.cut = false; W.dlg = false; hud(); }; } root.ENH.openEnhance(SAVE, opt); } }, 0); }],
    ['Change deck', function () { setTimeout(c2RingDeck, 0); }],
    ['Back', function () { var r = W.ryo, a = W.aoi; if (r) rdyOff(r); if (a) rdyOff(a); if (typeof g38RingBack === 'function' && g38RingBack()) return; W.g5busy = 0; W.cut = false; }, 'glater']
  ]); $('#wdlg').classList.add('scene', 'c2hq'); ptLift(); ev('world:c2:ring:menu'); }
function c2RingDeck() { if (!STORY || !STORY.open) { c2RingMenu(); return; } W.dlg = true; W.path = [];
  if (root.ENH && root.ENH.openEditDeck) { root.ENH.openEditDeck(SAVE, { save: function () { save(); hud(); }, onSwitch: function (to) { if (typeof switchChar === 'function') switchChar(to); }, onClose: function () { setTimeout(c2RingMenu, 50); hud(); } }); ev('world:c2:ring:deck'); return; }
  STORY.open(SAVE, { canSpend: true, tab: 'deck', save: function () { save(); hud(); }, onSwitch: function () { if (typeof switchChar === 'function') switchChar(); }, onClose: function () { setTimeout(c2RingMenu, 50); hud(); } }); ev('world:c2:ring:deck'); }
function c2RingFight() { var r = W.ryo, a = W.aoi, o = other(SAVE.act); if (!a) return; c2SparSnap(); W.cut = true;
  scene(null, [[o, o === 'aoi' ? 'Guard up, Ryo. I won\u2019t go easy.' : 'Don\u2019t cry when I win, Aoi.', { hype: o === 'ryo' ? 1 : 0 }], ['kurogane', 'Touch gloves.{p} Clean round.{p} Go.', { mood: 'neutral' }]], function () {
    rdyOff(r); rdyOff(a); W.cut = false; W.g5busy = 0; var id = c2SparFoe(o); ev('world:c2:spar:fight:' + id + ':free'); fight([id], false, { dg: 'c2', dgk: 'spar', c2spar: 1, c2lesson: '', flv: 5 }); }); }
function c2Spar() { var S = c2S(); if (!S.e.genji) { scene(null, C2SC.ring); return; } if (W.g5busy) return; var o = other(SAVE.act);
  dialog(ptFace('kurogane', 'Spar in the ring', IMG.kurogane_fig) + '<div class="tw"><p class="q">\u201cOne round with ' + CNAME[o] + '. They use the deck they really fight with. Nobody bleeds on my canvas.\u201d</p><p class="dim">Step in. Then you can spar, train, or change the deck.</p></div>',
    [['Not now', null], ['Yes. Let\u2019s get in.', function () { if (typeof chN === 'function' && chN() === 3) c2SparGo(); else c2SparEnter(); }, 'hot']], 'kurogane_fig', { versus: 1, name: 'Genji Kurogane' }); ev('world:c2:spar:ask'); }
function c2SparEnter() { var r = W.ryo, a = W.aoi; if (!a) return; W.g5busy = 1; W.cut = true; W.path = []; ev('world:c2:spar:enter:free');
  c2WalkAll([[r, 500, 520, 150], [a, 650, 520, 150]], function () { r.dir = 2; a.dir = 1; place(r, 0); place(a, 0); rdyOn(r, 2); rdyOn(a, 1); W.g5busy = 0; W.cut = false; c2RingMenu(); }); }
function c2SparGo(lesson) { if (lesson === 'charge') return; var r = W.ryo, a = W.aoi, o = other(SAVE.act); if (!a) return; W.g5busy = 1; W.cut = true; W.path = []; ev('world:c2:spar:enter:' + (lesson || 'free'));
  if (lesson === 'sneak' || lesson === 'assist' || lesson === 'cover') c2TrainHeal('start:' + lesson);
  c2SparSnap();
  c2WalkAll([[r, 500, 520, 150], [a, 650, 520, 150]], function () { r.dir = 2; a.dir = 1; place(r, 0); place(a, 0); rdyOn(r, 2); rdyOn(a, 1);
    scene(null, [[o, o === 'aoi' ? 'Guard up, Ryo. I won\u2019t go easy.' : 'Don\u2019t cry when I win, Aoi.', { hype: o === 'ryo' ? 1 : 0 }], ['kurogane', 'Touch gloves.{p} Clean round.{p} Go.', { mood: 'neutral' }]], function () {
      rdyOff(r); rdyOff(a); W.cut = false; var id = c2SparFoe(o); ev('world:c2:spar:fight:' + id + ':' + (lesson || '')); fight([id], false, { dg: 'c2', dgk: 'spar', c2spar: 1, c2lesson: lesson || '', flv: 5 }); }); }); }
function c2SparBack(win, st) { var s = W.sparSnap; W.sparSnap = null; if (!s) return; Object.keys(s).forEach(function (k) { SAVE[k] = s[k]; }); W.g5busy = 0; ev('world:c2:spar:restore:' + SAVE.hp); }
function c2SparAfter(win, st) { if (st && st.ctx && st.ctx.c2lesson && win && typeof c2LessonDone === 'function') { c2LessonDone(st.ctx.c2lesson); return; } if (st && st.ctx && st.ctx.c2lesson && !win) { W.c2lesBusy = 0; c2TrainHeal('loss:' + st.ctx.c2lesson); ev('world:c2:lesson:fail:' + st.ctx.c2lesson); } var o = other(SAVE.act), L = win ? [[o, o === 'aoi' ? 'Fine. You win this one. Don\u2019t get used to it.' : 'Okay, okay. That counter was real.'], ['kurogane', 'Good. Now do that to the gray coat.', { mood: 'neutral' }]] : [[o, o === 'aoi' ? 'Elbows, Ryo. You keep dropping them.' : 'Ha! Gotcha. Rematch whenever.', { hype: o === 'ryo' ? 1 : 0 }], ['kurogane', '{slow}Lost a round, kept your teeth.{/slow}{p} Again tomorrow.', { mood: 'neutral' }]];
  setTimeout(function () { charIntro('kurogane', function () { scene(null, L, function () { ev('world:c2:spar:end:' + (win ? 'win' : 'lose')); }); }); }, 500); }

/* ---------- 7. the Ch1 -> Ch2 crane pan (canvas, procedural) ---------- */
var C2TRANS_CAP = '<b>Chapter Two</b><span>Kitsune-Ch\u016b\u014d \u00b7 The Central District</span>', C2TRANS_GATE = 'KITSUNE RIDGE HIGH', C2TRANS_SG = [['KITSUNE-CHUO', '#ff4fa0', 0.05, 3], ['GINKO SHOTENGAI', '#46e0ff', 0.52, 2], ['KARAOKE', '#ffd25a', 0.08, 1], ['CLUB KITSUNE', '#b07cff', 0.54, 0]]; /* v6.0: swapped per chapter */
function c2TransOn(f) { return !root.FFF_SKIP_C2_TRANS && (!!f || !c2S().e.arrive); }
function c2Trans(mid, done, late) { var k = cinK(), T = Math.max(400, 6200 * k), t0 = performance.now(), midDone = false, lateDone = false, nF = 0, end = false, el = document.createElement('div'); el.id = 'c2trans';
  el.innerHTML = '<canvas></canvas><div class="c2tcap">' + C2TRANS_CAP + '</div><button class="c2tskip" type="button">Skip \u25b8</button>'; document.body.appendChild(el);
  var cv = el.querySelector('canvas'), cx = cv.getContext('2d'), sh = ['ryo', 'aoi'].map(function (w) { var im = new Image(); im.src = IMG[w + '_jog'] || IMG[w + '_walk']; return { im: im, sh: IMG[w + '_jog'] ? w + '_jog' : w + '_walk' }; });
  function size() { cv.width = Math.round(innerWidth * Math.min(2, devicePixelRatio || 1)); cv.height = Math.round(innerHeight * Math.min(2, devicePixelRatio || 1)); }
  size(); ev('world:c2:trans:start'); AU.play('whoosh', { gain: 0.35 });
  function goMid() { if (midDone) return; midDone = true; try { mid(); } catch (e) {} ev('world:c2:trans:mid'); } function goLate() { if (lateDone) return; lateDone = true; goMid(); if (late) { try { late(); } catch (e) {} ev('world:c2:trans:late'); } }
  function finish() { if (end) return; end = true; goLate(); el.classList.add('out'); ev('world:c2:trans:dissolve'); setTimeout(function () { el.remove(); c2TransFree(cv, sh); ev('world:c2:trans:end'); if (done) done(); }, Math.max(120, 700 * k)); }
  el.querySelector('.c2tskip').onclick = function (e) { e.stopPropagation(); ev('world:c2:trans:skip'); W._c2SkipCine = 1; finish(); };
  (function frame(now) { if (end) return; var u = Math.min(1, (now - t0) / T); c2TransDraw(cx, cv.width, cv.height, u, (now - t0) / 1000, sh); el.dataset.beat = u < 0.38 ? 1 : u < 0.8 ? 2 : 3;
    if (late && ++nF === 3) goMid(); if (u >= 0.8) goLate(); if (u >= 1) { finish(); return; } /* with a late step: build on frame 3 (cover painted), switch at 0.8 */ requestAnimationFrame(frame); })(t0); }
/* relc (Ch2 memory): once the crane pan has dissolved, its canvases (the shot, the skyline band, the neon signs, the gate) are let go at
 * once (width 0) instead of waiting for GC, and the jog-sheet refs dropped; the town build that just happened under it no longer sits on them */
function c2TransFree(cv, sh) { try { var z = function (c) { if (c && c.width) { c.width = 0; c.height = 0; } }; z(cv); var S = sh && sh._sky;
  if (S) { z(S.cv); z(S.gate); (S.sg || []).forEach(function (q) { z(q.on); z(q.dim); }); sh._sky = null; } if (sh) sh.length = 0; } catch (e) {} }
/* nocityrun (Ernest t4265u): the Ch1 -> Ch2 cover. The caption is fixed to Chapter Two (C2TRANS_CAP is swapped to Chapter Three by c3TransVars). */
var C2SLIDE_CAP = '<div><b>Chapter Two</b><span>Kitsune-Ch\u016b\u014d \u00b7 The Central District</span></div>';
function c2CardOff() { var c = W.c2Card; W.c2Card = null; if (!c) return; if (c.parentNode) c.remove(); W._pgQuiet = 1; try { postGame(); } finally { W._pgQuiet = 0; } ev('world:c2:card:off'); }
function c2Slide(mid, done) { var el = document.createElement('div'), IN = 440, HOLD = 1250, OUT = 440; el.id = 'c2slide'; el.innerHTML = C2SLIDE_CAP; document.body.appendChild(el); ev('world:c2:slide:start'); try { AU.play('whoosh', { gain: 0.35 }); } catch (eA) {}
  function mv(a, b, ms, ease, then) { var t0 = performance.now(); (function f(now) { var u = Math.min(1, (performance.now() - t0) / ms); el.style.transform = 'translate3d(' + (a + (b - a) * ease(u)) + '%,0,0)'; if (u < 1) requestAnimationFrame(f); else then(); })(t0); }
  mv(100, 0, IN, function (u) { return 1 - Math.pow(1 - u, 3); }, function () { try { mid(); } catch (e) { console.error(e); } ev('world:c2:slide:mid');
    setTimeout(function () { ev('world:c2:slide:out'); mv(0, -100, OUT, function (u) { return u * u * u; }, function () { el.remove(); ev('world:c2:slide:end'); if (done) done(); }); }, HOLD); }); }
/* v6.5.64 (Erik t406u): the anime-ending shot. They run UP the road toward the town, seen from behind (row 3 of their real jog sheets),
 * framed medium-wide at first (both full figures, road around them). The camera lets them pull away up the road, then tilts up to the
 * skyline. Same 6.2 s, beats, caption, whoosh and Skip as before; one rAF for the length of the shot (the old loop), nothing new running after.
 * Road space: x across (m), z up the road (m). Screen: sx = w/2 + f*x/d, sy = hz + f*(C2T_CH - y)/d, d = z - camera z. */
var C2T_F = 0.9, C2T_CH = 3, C2T_D0 = 7, C2T_V = 30, C2T_U = 0.7, C2T_GATE = 9, C2T_HZ0 = 0.3, C2T_HZ1 = 0.72;
/* they run at a steady C2T_V (m per shot); the camera starts at their pace and eases to a stop by u = C2T_U, so the gap opens smoothly from 0 (no jump) */
function c2TransCam(u) { var e = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }, uc = Math.min(u, C2T_U), zc = C2T_V * (uc - uc * uc / (2 * C2T_U)), zr = C2T_D0 + C2T_V * u; return { d: zr - zc, zr: zr, zc: zc, crane: e((u - 0.32) / 0.46) }; }
/* The town skyline (the crane pan's own art: tower, blocks, shotengai roof, viaduct) is painted once per play into an offscreen canvas,
 * and each neon sign once with its glow (on + dim), so a frame is a few drawImage calls. Only the band that can reach the screen is kept
 * (sky - 0.42h .. sky + 0.37h); the canal sits under the road now and is not drawn. Lives on the per-play sprite array, freed with it. */
function c2TransSky(sh, w, h) { var K = w + 'x' + h; if (sh._sky && sh._sky.k === K) return sh._sky; var y0 = h * 0.42, cv = document.createElement('canvas'); cv.width = w; cv.height = Math.ceil(h * 0.79); var c = cv.getContext('2d'), sky = y0;
  var tw = w * 0.07, tx = w * 0.7; c.fillStyle = '#1e1a2c'; c.fillRect(tx, sky - h * 0.9, tw, h * 0.9 + h * 0.4); c.strokeStyle = '#14110d'; c.strokeRect(tx, sky - h * 0.9, tw, h * 1.3);
  for (var r = 0; r < 26; r++) for (var cc = 0; cc < 3; cc++) if ((r * 7 + cc * 3) % 5) { c.fillStyle = 'rgba(255,220,150,' + (0.35 + 0.3 * ((r + cc) % 2)) + ')'; c.fillRect(tx + tw * (0.15 + cc * 0.27), sky - h * 0.86 + r * h * 0.045, tw * 0.16, h * 0.018); }
  [[0.04, 0.32, '#3b2e4e'], [0.36, 0.2, '#33284a'], [0.8, 0.18, '#3b2e4e'], [0.18, 0.24, '#2c2340']].forEach(function (b) { var bx = w * b[0], bh = h * b[1] + h * 0.2; c.fillStyle = b[2]; c.fillRect(bx, sky + h * 0.2 - bh, w * 0.16, bh + h * 0.4); for (var y2 = 0; y2 < 8; y2++) { c.fillStyle = 'rgba(255,214,140,.5)'; c.fillRect(bx + w * 0.02 + (y2 % 3) * w * 0.045, sky + h * 0.24 - bh + y2 * h * 0.04, w * 0.02, h * 0.014); } });
  c.fillStyle = '#5a4a6a'; c.beginPath(); c.moveTo(w * 0.34, sky + h * 0.22); c.quadraticCurveTo(w * 0.47, sky + h * 0.08, w * 0.6, sky + h * 0.22); c.fill(); c.strokeStyle = '#14110d'; c.lineWidth = Math.max(2, h * 0.004); c.stroke();
  for (var a2 = 0; a2 < 9; a2++) { c.strokeStyle = 'rgba(255,214,140,.55)'; c.beginPath(); c.moveTo(w * (0.36 + a2 * 0.028), sky + h * 0.2); c.lineTo(w * (0.36 + a2 * 0.028), sky + h * 0.13 + Math.abs(a2 - 4) * h * 0.012); c.stroke(); }
  c.fillStyle = '#4a3a5a'; c.fillRect(0, sky + h * 0.24, w, h * 0.05); c.fillStyle = '#14110d'; for (var p2 = 0; p2 < 10; p2++) c.fillRect(p2 * w * 0.11, sky + h * 0.29, w * 0.012, h * 0.08);
  /* v5.3: one sign per row, each fitted to ~42% of the width (no overlaps on narrow screens) */
  var sg = (C2TRANS_SG || []).map(function (q) { var fs = Math.round(h * 0.03), m = document.createElement('canvas').getContext('2d'); m.font = '900 ' + fs + 'px system-ui'; var tw2 = m.measureText(q[0]).width; if (tw2 > w * 0.42) { fs = Math.max(8, Math.floor(fs * w * 0.42 / tw2)); m.font = '900 ' + fs + 'px system-ui'; tw2 = m.measureText(q[0]).width; }
    var pad = Math.ceil(h * 0.05), mk = function (bl) { var k2 = document.createElement('canvas'); k2.width = Math.ceil(tw2 + pad * 2); k2.height = Math.ceil(fs * 1.4 + pad * 2); var g2 = k2.getContext('2d'); g2.font = '900 ' + fs + 'px system-ui'; g2.textAlign = 'left'; g2.shadowColor = q[1]; g2.shadowBlur = bl; g2.fillStyle = q[1]; g2.fillText(q[0], pad, pad + fs * 1.05); return k2; };
    return { on: mk(h * 0.03), dim: mk(h * 0.009), x: w * q[2] - pad, y: -h * (0.02 + q[3] * 0.05) - pad - fs * 1.05 }; });
  var gt = document.createElement('canvas'), gx2 = gt.getContext('2d'), GF = 120; gx2.font = '900 ' + GF + 'px system-ui'; gt.width = Math.ceil(gx2.measureText(C2TRANS_GATE || '').width + 4); gt.height = Math.ceil(GF * 1.3); gx2 = gt.getContext('2d'); gx2.font = '900 ' + GF + 'px system-ui'; gx2.fillStyle = '#f4ecd8'; gx2.textAlign = 'left'; gx2.fillText(C2TRANS_GATE || '', 2, GF * 1.02); gt.fs = GF; gt.base = GF * 1.02;
  sh._sky = { k: K, cv: cv, y0: y0, sg: sg, gate: gt }; return sh._sky; }
function c2TransDraw(c, w, h, u, t, sh) { var e = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }, cam = c2TransCam(u), crane = cam.crane, zc = cam.zc, f = h * C2T_F, hz = h * (C2T_HZ0 + (C2T_HZ1 - C2T_HZ0) * crane), cx0 = w / 2;
  var PX = function (x, d) { return cx0 + f * x / d; }, PY = function (y, d) { return hz + f * (C2T_CH - y) / d; }, ZN = 0.9;
  c.save(); var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b0820'); g.addColorStop(0.55, crane > 0.3 ? '#2a1640' : '#1a1430'); g.addColorStop(1, '#3a1e3a'); c.fillStyle = g; c.fillRect(0, 0, w, Math.min(h, hz + 2));
  for (var i = 0; i < 60; i++) { var sx = (i * 977) % w, sy = (i * 571) % (h * 0.5); c.fillStyle = 'rgba(255,240,220,' + (0.25 + 0.35 * Math.abs(Math.sin(t * 1.7 + i))) + ')'; c.fillRect(sx, sy, 2, 2); }
  /* the town at the end of the road: the old crane-pan skyline, sat on the horizon (dim while the camera looks down the road, full once it tilts up) */
  var sky = hz - h * 0.3, sA = 0.35 + 0.65 * Math.min(1, crane * 1.6), SK = c2TransSky(sh, w, h), sy0 = Math.max(0, SK.y0 - sky), sy1 = Math.min(SK.cv.height, hz + 2 - sky + SK.y0); c.globalAlpha = sA; if (sy1 > sy0) c.drawImage(SK.cv, 0, sy0, w, sy1 - sy0, 0, sky - SK.y0 + sy0, w, sy1 - sy0); /* only the band above the road: the road covers the rest */
  SK.sg.forEach(function (q, j) { var fl = Math.sin(t * 9 + j * 2) > -0.85 ? 1 : 0.3, im = fl === 1 ? q.on : q.dim; c.globalAlpha = sA * fl; c.drawImage(im, q.x, sky + q.y); }); c.globalAlpha = sA;
  var trx = ((t * w * 0.5) % (w * 1.8)) - w * 0.5; c.fillStyle = '#0e131f'; c.fillRect(trx - 1, sky + h * 0.204, w * 0.42 + 2, h * 0.038); c.fillStyle = '#797daa'; c.fillRect(trx, sky + h * 0.2055, w * 0.42, h * 0.035); c.fillStyle = '#256652'; c.fillRect(trx, sky + h * 0.2255, w * 0.42, h * 0.005); c.fillStyle = '#12172c'; for (var wi = 0; wi < 12; wi++) c.fillRect(trx + w * 0.012 + wi * w * 0.034, sky + h * 0.2105, w * 0.02, h * 0.01);
  c.globalAlpha = 1;
  /* the city glow on the horizon */
  var hg = c.createLinearGradient(0, hz - h * 0.12, 0, hz + h * 0.04); hg.addColorStop(0, 'rgba(255,120,170,0)'); hg.addColorStop(0.75, 'rgba(255,140,170,.22)'); hg.addColorStop(1, 'rgba(255,170,150,0)'); c.fillStyle = hg; c.fillRect(0, hz - h * 0.12, w, h * 0.16);
  /* the Kitsune Ridge road, running up the screen to the town (ground, sidewalks, road, centre dashes) */
  var quad = function (x0, x1, z0, z1, y) { var d0 = Math.max(ZN, z0 - zc), d1 = Math.max(ZN, z1 - zc); y = y || 0; c.beginPath(); c.moveTo(PX(x0, d0), PY(y, d0)); c.lineTo(PX(x1, d0), PY(y, d0)); c.lineTo(PX(x1, d1), PY(y, d1)); c.lineTo(PX(x0, d1), PY(y, d1)); c.closePath(); c.fill(); }, FAR = zc + 420;
  /* each layer only where it can show past the next one in (the road fills the screen width from dRd in): no full-screen overdraw */
  var dRd = 2 * f * 4.2 / w, dSw = 2 * f * 6.4 / w; c.fillStyle = '#1c1628'; c.fillRect(0, hz, w, Math.min(h - hz + 2, f * C2T_CH / dSw + 2));
  c.fillStyle = '#3a3046'; quad(-6.4, 6.4, zc + dRd * 0.97, FAR); c.fillStyle = '#2b2236'; quad(-4.2, 4.2, zc, FAR); c.fillStyle = '#463a52'; quad(-4.35, -4.2, zc, FAR); quad(4.2, 4.35, zc, FAR);
  c.fillStyle = 'rgba(244,236,216,.55)'; for (var dz = Math.floor(zc / 6) * 6; dz < zc + 96; dz += 6) if (dz + 2.6 > zc + ZN) quad(-0.09, 0.09, dz, dz + 2.6);
  /* far-to-near: lamps (both sides, every 12 m), the school gate, the two of them */
  var items = [], k0 = Math.floor(zc / 12) * 12; for (var lz = k0 + 12; lz < zc + 96; lz += 12) { items.push([lz, 'L', -5.3]); items.push([lz + 6, 'L', 5.3]); }
  items.push([C2T_GATE, 'G']); items.push([cam.zr, 'R', -0.62, 0]); items.push([cam.zr + 0.5, 'R', 0.62, 1]); items.sort(function (A, B) { return B[0] - A[0]; });
  var fade = 1 - e((u - 0.9) / 0.1) * 0.25, lw = Math.max(1, h * 0.003);
  items.forEach(function (it) { var d = it[0] - zc; if (d < ZN + 0.2) return; var fog = Math.max(0.25, Math.min(1, 1.25 - d / 110));
    if (it[1] === 'L') { var x = PX(it[2], d), y0 = PY(0, d), y1 = PY(4.2, d), pw2 = Math.max(1, f * 0.13 / d);
      if (d < 60 && d > 5) { c.globalAlpha = fog * Math.min(1, (d - 5) / 4); c.fillStyle = 'rgba(255,190,120,.09)'; c.beginPath(); c.ellipse(PX(it[2] * 0.7, d), y0, f * 1.9 / d, f * 0.45 / d, 0, 0, 7); c.fill(); }
      c.globalAlpha = fog; c.fillStyle = '#14110d'; c.fillRect(x - pw2 / 2, y1, pw2, y0 - y1); c.fillRect(x - (it[2] < 0 ? 0 : f * 0.8 / d), y1, f * 0.8 / d, pw2);
      var hx = PX(it[2] * 0.85, d); c.fillStyle = 'rgba(255,214,140,.95)'; c.beginPath(); c.arc(hx, y1 + pw2, Math.max(1.2, f * 0.22 / d), 0, 7); c.fill(); if (d > 6) { c.globalAlpha = fog * Math.min(1, (d - 6) / 4); c.fillStyle = 'rgba(255,214,140,.13)'; c.beginPath(); c.arc(hx, y1 + f * 0.4 / d, f * 1.0 / d, 0, 7); c.fill(); } c.globalAlpha = 1; return; }
    if (it[1] === 'G') { var gy0 = PY(0, d), gy1 = PY(4.4, d), pw = f * 0.38 / d, xa = PX(-3.3, d), xb = PX(3.3, d), lh = f * 0.38 / d; c.globalAlpha = fog; c.fillStyle = '#7a1e22'; c.strokeStyle = '#14110d'; c.lineWidth = lw;
      [xa, xb].forEach(function (gx) { c.fillRect(gx - pw / 2, gy1, pw, gy0 - gy1); c.strokeRect(gx - pw / 2, gy1, pw, gy0 - gy1); });
      c.fillRect(PX(-3.9, d), gy1 - lh, PX(3.9, d) - PX(-3.9, d), lh); c.strokeRect(PX(-3.9, d), gy1 - lh, PX(3.9, d) - PX(-3.9, d), lh); c.fillRect(PX(-3.6, d), gy1 + lh * 0.9, PX(3.6, d) - PX(-3.6, d), lh * 0.55); c.strokeRect(PX(-3.6, d), gy1 + lh * 0.9, PX(3.6, d) - PX(-3.6, d), lh * 0.55);
      var GL = SK.gate, fs = Math.max(6, f * 0.42 / d), gw = GL.width * fs / GL.fs, mx = Math.min(xb - xa, w * 0.86); if (gw > mx) { fs *= mx / gw; gw = mx; } var gh = GL.height * fs / GL.fs; /* the gate name: painted once, scaled */
      c.drawImage(GL, cx0 - gw / 2, gy1 - lh - fs * 0.35 - GL.base * fs / GL.fs, gw, gh); c.globalAlpha = 1; return; }
    /* Ryo (left) and Aoi (right) from behind: their real jog cycles, row 3 = facing away (up the screen) */
    var q = sh[it[3]]; if (!q || !q.im.complete || !q.im.naturalWidth) return; var cols = SHC[q.sh] || 8, fr = Math.floor(t * 11 + it[3] * 3) % cols, ph = f * 1.9 / d, pw3 = ph * 192 / 256, bob = Math.abs(Math.sin(t * 11 * Math.PI / 2 + it[3])) * ph * 0.012,
      px = PX(it[2] + Math.sin(t * 1.3 + it[3] * 2) * 0.12, d), fy = PY(0, d);
    c.globalAlpha = 0.45 * fade; c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(px, fy, pw3 * 0.26, ph * 0.035, 0, 0, 7); c.fill();
    c.globalAlpha = fade; c.drawImage(q.im, fr * 208 + 8, 3 * 272 + 8, 192, 256, px - pw3 / 2, fy - ph - bob + ph * 0.02, pw3, ph); c.globalAlpha = 1; });
  /* soft haze where the road meets the town */
  var hb = c.createLinearGradient(0, hz, 0, hz + h * 0.03); hb.addColorStop(0, 'rgba(58,30,58,.7)'); hb.addColorStop(1, 'rgba(58,30,58,0)'); c.fillStyle = hb; c.fillRect(0, hz, w, h * 0.03);
  c.restore(); c.fillStyle = 'rgba(0,0,0,' + (0.6 * (1 - e(u / 0.08))) + ')'; c.fillRect(0, 0, w, h); }

/* ---------- 8. guarded side-quest props (Ch1 rooms + Kitsune-Chuo): Ch1 holders stay put; the encounter starts when you walk up (~115 px or interact). C2/C3 still rush. ---------- */
var SQ_RUSH_R = 115;
function sqCh1Hold(t) { return !!(t && (t.sqq || t.sqzone)); }
if (root.SIDEQ_API) root.SIDEQ_API.sqCh1Hold = sqCh1Hold;
function sqGuardSpr() { return (W.sqProps || []).find(function (o) { return o && o.sqt && o.el && o.el.isConnected; }) || null; }
function sqRushCtx(c) { var f = sqGuardSpr(); if (f) { c.ruT = f; c.charge = [f]; c.fastWalk = 1; W.fwRafNext = 1; ev('world:basewalk:charge:sq'); requestAnimationFrame(function () { if (!W.runUp) W.fwRafNext = 0; }); } return c; } /* v6.5.42 (Ernest pt2912u): the guard fast-walks in on his walk cycle (chargeWalk, rAF), not the run charge */
function sqProxTick(dt) { if (typeof W === 'undefined' || !W.on || !W.inside || W.dlg || W.busy || W.cut || W.runUp || W.fading || W.g5busy || !W.ryo) return; var r = W.ryo;
  var spd = (typeof FAST_WALK === 'number' ? FAST_WALK : 178), st = spd * Math.min(0.05, dt || 0.016), now = performance.now();
  (W.sqProps || []).forEach(function (f) { if (!f || !f.sqt || !f.el || !f.el.isConnected) return; var d = Math.hypot(f.x - r.x, f.y - r.y); if (f.sqHit) { if (d > SQ_RUSH_R + 80) f.sqHit = 0; return; } /* re-arms once you back off */
    if (d <= SQ_RUSH_R) {
      f.sqHit = 1; f.sqPath = null; f.runK = 0;
      var e = document.createElement('i'); e.className = 'wemo wjoin'; e.textContent = '!'; f.el.appendChild(e); setTimeout(function () { e.remove(); }, 900); AU.play('tap'); waddle(f, 0, Math.atan2(r.y - f.y, r.x - f.x)); r.dir = dirTo(r, f.x, f.y); place(r, 0);
      ev('world:sq:rush:' + (f.sqt.sqp || '')); W.path = []; r.v = 0; stickEnd(); setTimeout(function () { if (f.sqt && f.sqt.fn) f.sqt.fn(); }, 260); return;
    }
    /* t738u: Ch1 item-holders stay idle (may face Ryo) until the player walks up. C2/C3 keep the rush. */
    if (sqCh1Hold(f.sqt)) {
      if (d <= 280) {
        var fa0 = Math.atan2(r.y - f.y, r.x - f.x);
        if (Math.abs(r.x - f.x) > 1) f.flip = r.x < f.x;
        if (Math.abs((f.sqFace || 99) - fa0) > 0.2) { f.sqFace = fa0; try { waddle(f, 0, fa0); } catch (eF) {} place(f, 0); }
      }
      return;
    }
    /* v6.5.42 b13i: fast-walk around furniture toward the player (walk frames only) so a table or shelf cannot pin the rush out of range */
    if (st <= 0) return;
    if (!f.sqPath || (now - (f.sqPathAt || 0)) > 350 || Math.hypot((f.sqTx || 0) - r.x, (f.sqTy || 0) - r.y) > 28) {
      var pth = typeof findPath === 'function' ? findPath(f.x, f.y, r.x, r.y) : null;
      f.sqPath = (pth && pth.length) ? pth : [[r.x, r.y]]; f.sqPathAt = now; f.sqTx = r.x; f.sqTy = r.y; f.sqPi = 0;
    }
    var path = f.sqPath, p, dx, dy, dd, nx, ny, mv = 0, fa;
    while (path && f.sqPi < path.length && Math.hypot(path[f.sqPi][0] - f.x, path[f.sqPi][1] - f.y) < 8) f.sqPi++;
    p = (path && f.sqPi < path.length) ? path[f.sqPi] : [r.x, r.y];
    dx = p[0] - f.x; dy = p[1] - f.y; dd = Math.hypot(dx, dy);
    if (dd > 0.5) {
      mv = Math.min(st, dd); nx = f.x + dx / dd * mv; ny = f.y + dy / dd * mv;
      if (typeof okAt === 'function' && !okAt(nx, ny)) { f.sqPath = null; return; }
      f.x = nx; f.y = ny; f.runK = 0; if (Math.abs(dx) > 1) f.flip = dx < 0;
      fa = Math.atan2(dy, dx); waddle(f, mv, fa); place(f, 0);
      if (!f.sqChasing) { f.sqChasing = 1; ev('world:sq:chase:' + (f.sqt.sqp || '')); }
    }
  }); }
var sqDgFrame13i = dgFrame;
dgFrame = function (dt) { var _r = sqDgFrame13i.apply(this, arguments); try { sqProxTick(dt); sqFlowTick(dt); } catch (e13i) {} return _r; };

/* ---------- hooks called from ch2.js / world.js ---------- */
function c2PopD(k) { if (k === 'gym') g5BagsPop(); if (k === 'town') g5HerbsPop(); }
function c2FrameD(dt, k) { if (k === 'gym') g5BagTick(dt); if (k === 'town') g5HerbTick(); }
function c2ActD(k, a) {
  if (a === 'bag_red' || a === 'bag_black') { c2Bag(a); return true; }
  if (a === 'ring') { c2Spar(); return true; }
  if (a === 'kettle') { return true; }
  return false; }
function c2SigD() { var S = c2S(); return ':v53' + (S.mugLeft == null ? 3 : S.mugLeft) + (S.wrapLeft == null ? 1 : S.wrapLeft) + (S.e.reveal ? 'r' : ''); }
/* Player > Items: Skill Books + the herb pouch */
function c2ItemsX() { var H = herbS(); if (!(c2On() || Object.keys(H).some(function (k) { return H[k] > 0; }))) return '';
  return '<h4>\ud83c\udf3f Herb pouch</h4><ul class="pherb">' + Object.keys(HERB).map(function (k) { return '<li>' + herbSvg(k) + ' ' + HERB[k].n + ' <b>\u00d7' + (H[k] | 0) + '</b></li>'; }).join('') + '</ul><p class="dim">' + C2_HERB_NOTE + '</p>'; }

/* Chapter 2 gameplay batch. Gang uniforms replace accessories. Prices are the old black-market prices, not new ones. */
var C2COND = { base: 46, cap: 55, min: 2, max: 4 }; /* v6.5.16 (Ernest): cap 60 -> 55, and the fight now uses it */
/* One outfit per gang. The lead's transmog slot is what the street sees. Aoi's slot is separate and only matters when she leads.
 * ambush 'freeOpen': the player's first turn is not answered. Provisional. Bosses never get this. */
var GANG_RULE = { ambush: 'none', provisional: false }; /* v6.5.41 (Ernest 11/21): the tag / disguise fights' free turn is dropped; only Alley Cat gives one */
var GANG_OF = {
  sukajan: { fac: 'arc', foe: 'c2_punk', cost: 32, n: 'Neon Crew Sukajan' },
  suit: { fac: 'neo', foe: 'c2_suit', cost: 44, n: 'Dark Syndicate Suit' },
  hoodie: { fac: 'bat', foe: 'c2_hustler', cost: 18, n: 'Downtown Hoodie' },
  rider: { fac: 'dep', foe: 'c2_boso', cost: 36, n: 'B\u014ds\u014dzoku Rider Jacket' }
};
var SEAL_POW = {
  arcade: 'Everyone pays. His nail rakes come faster the more fear he has collected.',
  game: 'Never lose. Frame-perfect counters punish any strike.',
  sento: 'Keep the warmth. Steam shrugs hits while he soaks.',
  depot: 'The schedule never stops. His ram breaks Guard.'
};
function c2Path() { var B = STORY && STORY.bond && STORY.bond(SAVE); return (B && B.path) || 'fierce'; }
function c2ApplyHp() { var room = C2COND.cap - C2COND.base, b = Math.max(0, Math.min(room, SAVE.c2hp | 0)); SAVE.c2hp = b; MAXHP = C2COND.base + b; }
function c2Condition(n) { c2ApplyHp(); var room = C2COND.cap - MAXHP; if (room <= 0) return 0; var add = n != null ? n : C2COND.min + Math.floor(Math.random() * (C2COND.max - C2COND.min + 1)); add = Math.max(0, Math.min(room, add)); SAVE.c2hp = (SAVE.c2hp | 0) + add; c2ApplyHp(); SAVE.hp = Math.min(MAXHP, (SAVE.hp | 0) + add); save(); if (typeof hud === 'function') hud(); ev('world:c2:cond:' + add + ':' + MAXHP); return add; }
function c2CondAsk() { var room = C2COND.cap - MAXHP; if (room <= 0) { scene(null, [['kurogane', 'That is the tank. ' + MAXHP + ' is the cap for now.']]); return; }
  if (c2S().e.cond) { scene(null, [['kurogane', 'You already drilled today. Come back tomorrow.', { mood: 'neutral' }]]); return; }
  scene(null, [['kurogane', 'Conditioning. Two to four points on the tank. Not a shortcut.', { mood: 'neutral' }]], function () { c2S().e.cond = 1; var h0 = SAVE.hp; var n = c2Condition(); if (typeof vitFlo === 'function') vitFlo('hp', Math.max(0, SAVE.hp - h0)); scene(null, [['kurogane', '{slow}Lost a round, kept your teeth.{/slow}{p} Again tomorrow.', { mood: 'neutral' }]]); }); }
function gangLive() { return typeof c2On === 'function' && c2On() && !SAVE.ch2; }
function gangOfLead() { if (!gangLive() || typeof ofEq !== 'function') return null; var of = ofEq(SAVE.act); return of && GANG_OF[of] ? GANG_OF[of] : null; }
function gangPeace(f) { var G = gangOfLead(); if (!G || !f) return false; var id = typeof f === 'string' ? f : f.id; if (!id || /^(mb2_|c2_boss|chinpira|bouncer)/.test(id)) return false; return id === G.foe; }
function c2AssistOn(ctx) { ctx = ctx || {}; if (ctx.c2lesson === 'assist') return true; if (ctx.c2spar || ctx.matspar) return false; if (!(SAVE.c2les && SAVE.c2les.assist)) return false; if (typeof c2On === 'function' && c2On()) return !(ctx.dg && ctx.dg !== 'c2'); /* v6.5.13 (Ernest): Genji\u2019s techniques carry over. In a New Game Plus Chapter One, Sync Break (was Corner Assist) works in every fight except the scripted opening fights. */ return !!(SAVE.ngp && (SAVE.chapter | 0) <= 1 && !W.tut); }
function gskLive() {
  /* t3125u: any learned gang skill is live in Ch2, and in a New Game Plus run
   * (including Chapter One) it stays live without a gang outfit. Scripted
   * opening / tutorial fights are skipped, same as Sync Break. */
  if (typeof W !== 'undefined' && W && W.tut) return false;
  if (typeof SAVE !== 'undefined' && SAVE && SAVE.ngp) return true;
  try { return typeof c2On === 'function' && c2On(); } catch (e) { return false; }
}
root.gskLive = gskLive;

/* ---------- draft lines (short). Bond tails are the draft. ---------- */
var C2BOND = {
  cine2: {
    fierce: [['ryo', 'Big guys. Bigger targets. Don\u2019t start, Hayase.', { hype: 1, mood: 'neutral' }], ['', '<p class="dim">Aoi rests her thumb on her tsuba.</p>'], ['aoi', 'Grown men don\u2019t pull punches.{p} {slow}They hit to break you.{/slow}', { mood: 'neutral' }], ['aoi', '{fast}One double move doesn\u2019t fix our timing. Or your listening.{/fast}', { mood: 'neutral' }], ['aoi', 'Genji\u2019s gym. West on Gym Lane. Move.', { mood: 'neutral' }]],
    strategic: [['ryo', 'Big guys. The back one drops his guard every time he talks.', { mood: 'neutral' }], ['', '<p class="dim">Aoi rests her thumb on her tsuba.</p>'], ['aoi', 'Low and ready. Grown men don\u2019t pull punches.', { mood: 'neutral' }], ['aoi', 'Front one\u2019s slow to reset. Short openings. Timing together.', { mood: 'neutral' }], ['aoi', 'Genji Kurogane\u2019s gym. West on Gym Lane. We sharpen there.', { mood: 'neutral' }]],
    balanced: [['ryo', '{slow}Those guys could flatten half the kids we just freed.{/slow}{p} Not while I\u2019m standing.', { mood: 'neutral' }], ['', '<p class="dim">Aoi rests her thumb on her tsuba.</p>'], ['aoi', 'And you, if you rush them.{p} Grown men don\u2019t pull punches.', { mood: 'neutral' }], ['aoi', 'We landed that double. We\u2019re still finding each other\u2019s timing.', { mood: 'neutral' }], ['aoi', 'Genji\u2019s gym. West on Gym Lane. Somewhere we can keep pace.', { mood: 'neutral' }]]
  }
};
function c2ByBond(key) { var bag = C2BOND[key]; return (bag && (bag[c2Path()] || bag.fierce)) || C2SC[key]; }
C2SC.gymIn = [['', '<p class="dim">Kurogane Boxing Gym. Sweat, liniment, old enka on a radio.</p>'], ['aoi', 'That\u2019s him by the ring. My family\u2019s contact.', { mood: 'neutral' }]];
C2SC.genjiMeet = [['kurogane', 'Low elbows, chin tucked. Who taught you to fight?', { mood: 'neutral' }], ['ryo', 'Every scrap I\u2019ve been in since elementary school.', { mood: 'neutral' }], ['kurogane', 'Hayase girl. I watch this district for your Wardens.', { mood: 'neutral' }], ['aoi', 'Grandfather said you pay your debts.', { mood: 'neutral' }], ['kurogane', 'Payment one: this gym is your base.', { mood: 'neutral' }], ['kurogane', 'Man in a gray coat.{p} {slow}Same man who stood behind Gouki, if I am right.{/slow}', { mood: 'neutral' }], ['kurogane', '{slow}Gouki wanted to never lose. So he took it from everyone else.{/slow}', { mood: 'neutral' }], ['kurogane', 'Out here, the crews who answer that coat hit just as hard.', { mood: 'neutral' }], ['aoi', '{slow}It took both of us to put Gouki down.{/slow}', { mood: 'neutral' }], ['kurogane', 'Remember that. Clinic\u2019s east\u2014Old Lady Tsukikage.', { mood: 'neutral' }], ['kurogane', 'I\u2019m not a doctor. Ribs go to her. Fights stay here.', { mood: 'neutral' }], ['ryo', '{slow}Gym for fights. Clinic for ribs.{/slow}{p=600} {quiet}Got it.{/quiet}', { mood: 'happy' }]];
C2SC.punk = [['chinpira1', '{shout}Oi{/shout}, schoolboy. This street charges a toll.', { mood: 'angry' }], ['ryo', '{fast}Yeah? I pay in knuckles.{/fast}', { hype: 1, mood: 'angry' }], ['chinpira1', 'Gray coat says kids like you break easy.', { mood: 'angry' }], ['', '<p class="dim">Ryo drives in. The string eats the rush.{p} {slow}The pressure never lands.{/slow}</p>'], ['ryo', '{slow}He just keeps throwing.{/slow}', { mood: 'neutral' }], ['aoi', 'His combos come in strings.', { mood: 'neutral' }], ['aoi', 'Let me parry the first hit. A counter cuts the rest.', { mood: 'neutral' }], ['@tip', 'c2counter']];
function c2PunkDown() { var tail = { fierce: [['ryo', 'I hate leaving a mouth shut.', { mood: 'neutral' }], ['aoi', 'Breaking him won\u2019t open it. Move.', { mood: 'neutral' }]], strategic: [['aoi', 'He pointed at the coat, not a place. Thin lead.', { mood: 'neutral' }], ['ryo', 'Genji digs. We don\u2019t waste the night here.', { mood: 'neutral' }]], balanced: [['aoi', 'He\u2019s done. Hurting him more won\u2019t help anyone.', { mood: 'neutral' }], ['ryo', '{slow}\u2026Fine.{/slow} Genji.', { mood: 'neutral' }]] }; return [['chinpira1', 'Tch\u2026 you\u2026 shouldn\u2019t be able to\u2026', { mood: 'neutral' }], ['ryo', 'Where did the coat send you.', { mood: 'neutral' }], ['chinpira1', '\u2026Ask the coat yourself.', { mood: 'neutral' }], ['aoi', 'You are holding something back. Talk.', { mood: 'neutral' }], ['chinpira1', 'Make me. \u2026Yeah. Thought so.', { mood: 'neutral' }], ['', '<p class="dim">He stays down. He will not give a name.</p>'], ['aoi', 'We cannot force a name. Back to Genji.', { mood: 'neutral' }], ['ryo', '\u2026', { mood: 'neutral' }]].concat(tail[c2Path()] || tail.fierce); }
C2SC.lesSneak = [['kurogane', 'Sneak Attack. First lesson.', { mood: 'neutral' }], ['kurogane', 'Hit them before they square up.', { mood: 'neutral' }], ['kurogane', 'Front ambush: ten Spirit. From behind: twenty.', { mood: 'neutral' }], ['aoi', 'Not on a boss. We earn that ourselves.', { mood: 'neutral' }], ['kurogane', 'Spar me. Real cards. Then it sticks.', { mood: 'neutral' }]];
C2SC.lesAssist = [['kurogane', 'Sync Break. Your partner is not furniture.', { mood: 'neutral' }], ['kurogane', 'Some of them hide behind a guard. Some of them only know how to swing. Look for the shield or the fist over their head.', { mood: 'neutral' }], ['kurogane', 'Ryo. Your guard break lands on a shield while it is guarding: that guard shatters. Aoi. Your counter lands on a fist: that swing shatters.', { mood: 'neutral' }], ['aoi', 'And then?', { mood: 'neutral' }], ['kurogane', 'Then the one on the bench is already moving. The tag is free. They hit before the other side can breathe.', { mood: 'neutral' }], ['ryo', '{quiet}And after that?{/quiet}', { mood: 'neutral' }], ['kurogane', 'You pick who stays in. Once a round. A boss only breaks once a fight. Spar me. Then it sticks.', { mood: 'neutral' }]];
C2SC.lesCover = [['kurogane', 'Cover Up. Third lesson.', { mood: 'neutral' }], ['kurogane', 'A string is not three fresh hits.', { mood: 'neutral' }], ['kurogane', 'The first lands. Every hit after it, on that same card, is one lighter.', { mood: 'neutral' }], ['aoi', 'A single punch is still a single punch.', { mood: 'neutral' }], ['kurogane', 'Spar me. Then it sticks.', { mood: 'neutral' }]];
HELP.c2counter = ['Counters', '<p>A counter Guard strikes back when it blocks the first hit. Against a string, that cut stops the rest.</p>'];
HELP.c2sneak = ['Sneak Attack', '<p>Genji\u2019s second lesson, after a real spar. A front ambush starts you at +10 Spirit. A back ambush starts you at +20. Bosses and sub-bosses get no bonus. Spirit still carries between fights.</p>'];
HELP.c2assist = ['Sync Break', '<p>Genji\u2019s first lesson. Enemies show a shield (a Guard type) or a fist (an Attack type) over their heads. Some bosses show both.</p><p>When Ryo\u2019s guard break lands on a shield while it is guarding, or Aoi\u2019s counter lands on a fist, it is a BREAK. The enemy still takes its turn, but first the swap button turns gold and reads FREE: your partner tags in at no swap cost and acts before the enemies.</p><p>After that free action you choose who stays in. Keep the partner who came in (the default if the timer runs out or you tap away), or go back. One break window a round. A boss breaks once a fight. Not in spars.</p><p>Bond Lv 8 adds +3 to the incoming partner\u2019s first card. Bond Lv 9 gives your bench +5 Spirit on each break.</p><p>New Game Plus: once you know it, Sync Break carries into Chapter One. The school\u2019s fighters show their shield or fist too, and Gouki shows both.</p>'];
HELP.c2cover = ['Cover Up', '<p>After the spar, an enemy attack that hits more than once lands its first hit normally. Every later hit of that same card does 1 less damage, and never less than 0. A single-hit attack is unchanged. There is no button and no Spirit cost.</p>'];
CXD.c2sneak = { k: 'Tip', n: 'Sneak Attack', a: 'Genji\u2019s second lesson. Front ambush +10 Spirit, back ambush +20. No bonus on bosses or sub-bosses. Spirit carries between fights.' };
CXD.c2assist = { k: 'Tip', n: 'Sync Break', a: 'Chapter Two, after the lesson. Shield = Guard type: Ryo\u2019s guard break on it while it guards is a break. Fist = Attack type: Aoi\u2019s counter on it is a break. A break makes the next tag FREE: the partner acts before the enemies, then you choose who stays. Once a round; bosses once a fight.' };
CXD.c2cover = { k: 'Tip', n: 'Cover Up', a: 'Genji\u2019s third lesson. The first hit of an enemy\u2019s multi-hit attack is normal. Each later hit of that same card does 1 less damage, minimum 0. Single-hit attacks are unchanged.' };
CXD.c2counter = { k: 'Tip', n: 'Counter a string', a: 'A counter blocks the first hit and cuts the rest of a string. Ryo\u2019s raw pressure bounced off the string. Aoi shows the parry.' };
CXD.gouki = CXD.gouki || {}; if (CXD.gouki && CXD.gouki.a && /55 HP/.test(CXD.gouki.a)) CXD.gouki.a = CXD.gouki.a.replace('55 HP', '46 HP');

function endingLines() {
  var shared = [['warden1', '{slow}We\u2019ll take care of the shrine\u2014you go.{/slow}', { mood: 'neutral' }], ['warden2', 'Don\u2019t worry about the stone. We\u2019ve got it.', { mood: 'happy' }], ['warden3', 'Genji Kurogane. Boxing gym.', { mood: 'neutral' }], ['warden3', 'He\u2019s our eyes there.{p} {slow}Tell him the gray coat walks.{/slow}', { mood: 'neutral' }]];
  var tail = {
    fierce: [['aoi', 'My family holds the broken seal. The Flame went to you. That still doesn\u2019t make you right.', { mood: 'neutral' }], ['ryo', 'You want this fight now? We don\u2019t have the time.', { mood: 'neutral' }], ['aoi', '{fast}Genji first. I\u2019m not wasting a lead because we\u2019re angry.{/fast}', { mood: 'neutral' }], ['ryo', '{fast}Then stop talking.{/fast}', { mood: 'neutral' }], ['aoi', 'I set the pace. For once, don\u2019t turn that into a fight.', { mood: 'neutral' }], ['ryo', 'Keep moving, Hayase. I\u2019m coming.{p} That\u2019s all.', { mood: 'neutral' }], ['', '<p class="dim">They stay at the broken shrine as night comes down.</p>']],
    strategic: [['aoi', 'My family holds the broken seal. Genji watches the district for us.', { mood: 'neutral' }], ['ryo', 'They hold this door. He\u2019ll want the next one.', { mood: 'neutral' }], ['aoi', 'Two stones broken.{p=500} {slow}He\u2019s a day ahead.{/slow} Genji\u2019s gym first.', { mood: 'neutral' }], ['ryo', 'A day ahead means he\u2019s on a schedule. Schedules can be read.', { mood: 'neutral' }], ['aoi', '{brisk}Genji reads this city. I\u2019ll set the pace.{/brisk}', { mood: 'neutral' }], ['ryo', '{brisk}I\u2019ll read the road. Go.{/brisk}', { mood: 'neutral' }], ['', '<p class="dim">They stay at the broken shrine as night comes down.</p>']],
    balanced: [['aoi', 'My family holds the broken seal. Genji Kurogane will take us in.', { mood: 'neutral' }], ['ryo', '{slow}I still hate walking away when people are hurt.{/slow}', { mood: 'neutral' }], ['aoi', '{slow}The gray man\u2019s word broke two stones.{/slow}{p=500} More people ahead. Genji first.', { mood: 'neutral' }], ['ryo', 'Then we move. Before he reaches anyone else.', { mood: 'neutral' }], ['aoi', 'I\u2019ll set the pace. Tell me when you need to slow down.', { mood: 'neutral' }], ['ryo', 'Only if you tell me when I\u2019m getting ahead.{p} {slow}\u2026Hayase. Glad it was you back there.{/slow}', { mood: 'neutral' }], ['', '<p class="dim">They stay at the broken shrine as night comes down.</p>']]
  };
  return shared.concat(tail[c2Path()] || tail.fierce);
}

/* ---------- dig, free roam, one call ---------- */
CQ.dig = 'cq2_dig'; CQ.call = 'cq2_call';
C2Q.cq2_dig = { n: 'Genji Digs', steps: ['Work the crews. He calls after three jobs.'] };
C2Q.cq2_call = { n: 'Main Story Ready', steps: ['Genji called. The gray coat\u2019s trail is hot.', 'Take down the four medallion bosses'] };
C2QLOC.cq2_dig = ['gym', 'Kurogane Boxing Gym · Genji is digging'];
C2QLOC.cq2_call = ['gym', 'Kurogane Boxing Gym · Genji'];
function c2DigReport() { var S0 = c2S(), open = (S0.f && S0.f.punk1) || S0.e.ckSlip ? [['kurogane', 'You came back from his office.', { mood: 'neutral' }], ['ryo', 'He would not give the name behind the money.', { mood: 'neutral' }]] : [['kurogane', c2TetsuKnown() ? 'Punk Tetsu stayed shut.' : 'He stayed shut. Nobody gave a name.'], ['ryo', 'He knows. Wouldn\u2019t say.', { mood: 'neutral' }]]; scene(null, open.concat([ ['kurogane', 'Then we don\u2019t kick doors blind.', { mood: 'neutral' }], ['aoi', 'And until then?', { mood: 'neutral' }], ['kurogane', 'Streets are loud. Gangs are louder.', { mood: 'neutral' }], ['kurogane', 'A sketch, not the trail. Arcade \u2014 Nails Kuroda. Jin\u2019s neon. G\u014dda\u2019s baths. Masa\u2019s dock.', { mood: 'neutral' }], ['kurogane', 'People behind them will talk before they will.', { mood: 'neutral' }], ['kurogane', 'Help them. Three jobs, then I call, and the next hunt opens.', { mood: 'neutral' }], ['ryo', 'Four corners.{p} Same as school.', { mood: 'neutral' }], ['kurogane', 'Different evil.{p} {slow}Same cracks in the ground.{/slow}', { mood: 'neutral' }], ['aoi', 'The dark again.', { mood: 'neutral' }], ['kurogane', 'When a crew drops, watch what leaves them.', { mood: 'neutral' }], ['kurogane', 'Go. I will call when the trail is hot.', { mood: 'neutral' }]]), function () {
  if (c2QA() === CQ.scout) c2QDone(CQ.scout, true); if (c2QA() === CQ.turf) c2QDone(CQ.turf, true);
  var S = c2S(); S.e.roam = 1; S.e.sealBroke = 1; if (!S.q.cq2_dig) c2QStart('cq2_dig'); save(); c2SqUnlock(); c2Pop(); c2SqRefresh(); if (typeof sayKey === 'function') sayKey('c2', 'free_roam'); else toast('Free roam. Four crews will talk, behind their bosses\u2019 backs.'); ev('world:c2:roam'); }); }
function c2CallFire() { var S = c2S(); if (S.e.called) return; S.e.called = 1; if (typeof tipMark === 'function') tipMark('c2call'); if (typeof cxAdd === 'function') cxAdd('c2call', 1); save(); ev('world:c2:call');
  c2Now(function () { scene(null, [['', '<p class="dim">Genji\u2019s number. No hello.</p>'], ['kurogane', 'Trail\u2019s hot. Four names. Four medallions.', { mood: 'neutral' }], ['kurogane', 'Arcade \u2014 Nails Kuroda. Game Center \u2014 High-Score Jin.', { mood: 'neutral' }], ['kurogane', 'Bathhouse \u2014 G\u014dda Daiz\u014d. Depot \u2014 Foreman Masa.', { mood: 'neutral' }], ['kurogane', 'Worst in each corner. Gray coat\u2019s fingerprints on all of them.', { mood: 'neutral' }], ['kurogane', 'You can keep working the crews. Or you can go hunt.', { mood: 'neutral' }], ['kurogane', 'Either way: it took two of you for Gouki. Don\u2019t get cute.', { mood: 'neutral' }], ['aoi', 'We\u2019ll choose. Journal\u2019s updated.', { mood: 'neutral' }], ['ryo', '{brisk}Four medallions.{/brisk}{p} Then the coat.', { mood: 'neutral' }]], function () {
    if (c2QA() === 'cq2_dig') c2QDone('cq2_dig', true); if (!S.q[CQ.locks]) c2QStart(CQ.locks, true); qBanner('MAIN STORY', 'Ready', 'Talk to Genji \u2014 the gray coat\u2019s trail is hot'); cxAdd('c2call', 1); c2SqRefresh(); ev('world:c2:call:ready'); }); }); }
CXD.c2call = { k: 'Lore', n: 'Main story ready', a: 'Genji calls once, after three faction jobs. The journal marks the main trail. Track it and the map points at him, then at the four landmarks.' };

/* ---------- four faction chains ---------- */
function facQ(id, o) { o.fac = 1; o.rew = o.rew || '5 Spirit Essence'; o.ess = o.ess == null ? 5 : o.ess; o.loc = o.loc || ''; o.need = o.fight ? 9 : 99; o.item = 'skip'; o.foe = ''; o.spot = o.spot || o.at; o.zone = o.zone || o.at; o.zn = o.zn || o.loc; return o; }
C2SQ = {
  sq_c2_arc_1: facQ('a1', { n: 'Fake Debt Slip', who: 'npc_clerk', at: [2640, 2380], chain: 'arc', starter: 1, next: 'sq_c2_arc_2', steps: ['Swap Mina\u2019s fake debt slip', 'The next job opens'], loc: 'Lucky 7 Arcade · Sh\u014dtengai', offer: [['npc_clerk', 'If Nails sees this slip, my stall\u2019s done.', { mood: 'neutral' }], ['npc_clerk', 'Swap it for the blank in the back crate. Quiet.', { mood: 'neutral' }], ['ryo', 'Quiet\u2019s not my best trick.', { mood: 'neutral' }], ['aoi', 'Then follow my lead.', { mood: 'neutral' }]], accept: [['aoi', 'Blank\u2019s in. His count is wrong.', { mood: 'neutral' }]], turn: [['npc_clerk', 'He won\u2019t see my name tonight.', { mood: 'neutral' }]] }),
  sq_c2_arc_2: facQ('a2', { n: 'Kids\u2019 Page', who: 'npc_clerk', at: [2640, 2380], chain: 'arc', next: 'sq_c2_arc_3', fight: ['c2_punk', 'c2_punk'], steps: ['Beat 2 Punk Brawlers', 'Bring the page mindset back'], loc: 'Sh\u014dtengai', offer: [['npc_clerk', 'He keeps kids\u2019 names in the same book as rent.', { mood: 'neutral' }], ['aoi', 'We take the page. Not the whole street. Yet.', { mood: 'neutral' }]], accept: [['ryo', 'Two of them. Let\u2019s go.', { mood: 'neutral' }]], turn: [['npc_clerk', 'That page doesn\u2019t go back in his book.', { mood: 'neutral' }]] }),
  sq_c2_arc_3: facQ('a3', { n: 'Stall Aunt', who: 'npc_clerk', at: [2640, 2380], chain: 'arc', next: 'sq_c2_arc_4', steps: ['Walk the aunt\u2019s story to the station gate'], loc: 'Sh\u014dtengai', offer: [['npc_clerk', 'He said my grandson owes for looking.', { mood: 'neutral' }], ['ryo', 'Looking\u2019s free. Move.', { mood: 'neutral' }]], accept: [['aoi', 'She\u2019s through the gate.', { mood: 'neutral' }]], turn: [['npc_clerk', 'Thank you. He hates a missed toll.', { mood: 'happy' }]] }),
  sq_c2_arc_4: facQ('a4', { n: 'Short Chalk', who: 'npc_clerk', at: [2640, 2380], chain: 'arc', next: 'sq_c2_arc_5', steps: ['Smudge tonight\u2019s toll chalk'], loc: 'Arcade booth', offer: [['npc_clerk', 'His own crew panics when the number dips.', { mood: 'neutral' }], ['aoi', 'Confusion first. Blade second.', { mood: 'neutral' }]], accept: [['ryo', 'Number\u2019s short. They\u2019ll yell.', { mood: 'neutral' }]], turn: [['npc_clerk', 'Listen. They\u2019re already yelling.', { mood: 'neutral' }]] }),
  sq_c2_arc_5: facQ('a5', { n: 'Buyer\u2019s Mark', who: 'npc_clerk', at: [2640, 2380], chain: 'arc', next: 'sq_c2_arc_6', steps: ['Hear who bought the kid\u2019s debt'], loc: 'Behind Lucky 7', offer: [['npc_clerk', 'Flip shook people down. He doesn\u2019t sell kids.', { mood: 'neutral' }], ['npc_clerk', 'Nails did. Last night. Flip kept the buyer\u2019s mark.', { mood: 'neutral' }], ['ryo', 'Why tell us?', { mood: 'neutral' }], ['npc_clerk', 'Because when you hit him, Flip wants to watch.', { mood: 'neutral' }]], accept: [['aoi', 'The mark is enough.', { mood: 'neutral' }]], turn: [['npc_clerk', 'Now you know what he is.', { mood: 'neutral' }]] }),
  sq_c2_arc_6: facQ('a6', { n: 'Arcade Fence', who: 'npc_clerk', at: [2640, 2380], chain: 'arc', steps: ['Open the Sh\u014dtengai fence'], loc: 'Lucky 7 Arcade', last: 1, offer: [['npc_clerk', 'Crew\u2019s spooked. Nails still sits the booth.', { mood: 'neutral' }], ['npc_clerk', 'When you\u2019re ready for him\u2026 our fence opens.', { mood: 'neutral' }], ['npc_clerk', 'The sukajan. Their colors. They\u2019ll look past you.', { mood: 'neutral' }]], accept: [['aoi', 'We buy it when we want their streets quiet.', { mood: 'neutral' }]], turn: [['npc_clerk', 'Sh\u014dtengai fence has the jacket. Same price as the old stall.', { mood: 'neutral' }]] }),
  sq_c2_neo_1: facQ('n1', { n: 'Stolen Pass', who: 'npc_attendant', at: [1320, 880], chain: 'neo', starter: 1, next: 'sq_c2_neo_2', steps: ['Hear about the student\u2019s pass'], loc: 'Central Station', offer: [['npc_attendant', 'He can\u2019t get home. Jin\u2019s floor took his pass.', { mood: 'neutral' }], ['aoi', 'We get it back. No high score required.', { mood: 'neutral' }]], accept: [['npc_attendant', 'Please.', { mood: 'sad' }]], turn: [['npc_attendant', 'I\u2019ll hold the gate.', { mood: 'neutral' }]] }),
  sq_c2_neo_2: facQ('n2', { n: 'Continue Fee', who: 'npc_attendant', at: [1320, 880], chain: 'neo', next: 'sq_c2_neo_3', fight: ['c2_suit', 'c2_suit'], steps: ['Beat 2 Syndicate Enforcers holding the pass'], loc: 'Club Kitsune', offer: [['npc_attendant', 'Behind the club. Two Syndicate Enforcers. They want a continue fee for the pass.', { mood: 'neutral' }]], accept: [['ryo', 'The pass comes back with us.', { mood: 'neutral' }]], turn: [['npc_attendant', 'That is the student\u2019s pass. I\u2019ll hold the gate.', { mood: 'neutral' }]] }),
  sq_c2_neo_3: facQ('n3', { n: 'No Continue', who: 'npc_attendant', at: [1320, 880], chain: 'neo', next: 'sq_c2_neo_4', steps: ['Talk the kid off the cabinet'], loc: 'Neon Game Center', offer: [['npc_attendant', 'He said losers don\u2019t leave.', { mood: 'neutral' }], ['ryo', 'Watch us.', { mood: 'neutral' }]], accept: [['aoi', 'The kid\u2019s off the machine.', { mood: 'neutral' }]], turn: [['npc_attendant', 'Jin will hate that.', { mood: 'neutral' }]] }),
  sq_c2_neo_4: facQ('n4', { n: 'Poison the Board', who: 'npc_attendant', at: [1320, 880], chain: 'neo', next: 'sq_c2_neo_5', steps: ['Plant a rigged top score'], loc: 'Neon Strip', offer: [['npc_attendant', 'They worship the board. Poison the board.', { mood: 'neutral' }]], accept: [['aoi', 'His lieutenants are arguing.', { mood: 'neutral' }]], turn: [['npc_attendant', 'Good. Let them. ', { mood: 'neutral' }]] }),
  sq_c2_neo_5: facQ('n5', { n: 'Neon Fence', who: 'npc_attendant', at: [1320, 880], chain: 'neo', last: 1, steps: ['Open the Neon East fence'], loc: 'Neon Strip', offer: [['npc_attendant', 'His crew\u2019s at each other\u2019s throats.', { mood: 'neutral' }], ['npc_attendant', 'Jin still owns the floor. When you go in\u2014', { mood: 'neutral' }], ['npc_attendant', 'The fence has a syndicate suit. Theirs.', { mood: 'neutral' }]], accept: [['ryo', 'Then the suits look the other way.', { mood: 'neutral' }]], turn: [['npc_attendant', 'Buy the suit if you want their block quiet.', { mood: 'neutral' }]] }),
  sq_c2_bat_1: facQ('b1', { n: 'Blankets', who: 'npc_courier', at: [3300, 3360], chain: 'bat', starter: 1, next: 'sq_c2_bat_2', steps: ['Get blankets to the elders'], loc: 'Lantern Alley', offer: [['npc_courier', 'G\u014dda shut the doors. Winter\u2019s in the stones already.', { mood: 'neutral' }], ['tsukikage', 'Spirit burns love cold bodies. Move.', { mood: 'neutral' }]], accept: [['aoi', 'Blankets are out.', { mood: 'neutral' }]], turn: [['npc_courier', 'They\u2019ll last the hour.', { mood: 'neutral' }]] }),
  sq_c2_bat_2: facQ('b2', { n: 'Bath Tax', who: 'npc_courier', at: [3300, 3360], chain: 'bat', next: 'sq_c2_bat_3', fight: ['c2_hustler', 'c2_hustler'], steps: ['Beat 2 Hustler Runners at the alley mouth'], loc: 'Lantern Alley', offer: [['c2_hustler', 'Steam\u2019s private now. Pay or shiver.', { mood: 'neutral' }]], accept: [['ryo', 'We don\u2019t pay.', { mood: 'neutral' }]], turn: [['npc_courier', 'The mouth of the alley is clear.', { mood: 'neutral' }]] }),
  sq_c2_bat_3: facQ('b3', { n: 'The Valve', who: 'npc_courier', at: [3300, 3360], chain: 'bat', next: 'sq_c2_bat_4', steps: ['Hear what G\u014dda did with the valve'], loc: 'Bath lane', offer: [['npc_courier', 'An old regular asked for one soak. G\u014dda smiled.', { mood: 'neutral' }], ['npc_courier', 'He turned the valve hotter. On the ones who asked.', { mood: 'neutral' }]], accept: [['aoi', '\u2026On them.', { mood: 'neutral' }]], turn: [['aoi', 'That is the man. Not the water.', { mood: 'neutral' }]] }),
  sq_c2_bat_4: facQ('b4', { n: 'Private Slate', who: 'npc_courier', at: [3300, 3360], chain: 'bat', next: 'sq_c2_bat_5', steps: ['Take the private-booking slate'], loc: 'Boiler door', offer: [['ryo', 'Names. Yen. No elders on this list.', { mood: 'neutral' }]], accept: [['aoi', 'Slate\u2019s ours.', { mood: 'neutral' }]], turn: [['npc_courier', 'He can\u2019t pretend the bath is public.', { mood: 'neutral' }]] }),
  sq_c2_bat_5: facQ('b5', { n: 'Bitter Cup', who: 'npc_courier', at: [3300, 3360], chain: 'bat', next: 'sq_c2_bat_6', steps: ['Learn Tsukikage\u2019s mark for his crew'], loc: 'Clinic', offer: [['tsukikage', 'Drinkers glow wrong under lantern light.', { mood: 'neutral' }], ['tsukikage', 'You\u2019ll see his dogs. No combat trick. Just eyes.', { mood: 'neutral' }]], accept: [['aoi', 'We\u2019ll look.', { mood: 'neutral' }]], turn: [['npc_courier', 'Now you can tell them in a crowd.', { mood: 'neutral' }]] }),
  sq_c2_bat_6: facQ('b6', { n: 'Lantern Fence', who: 'npc_courier', at: [3300, 3360], chain: 'bat', last: 1, steps: ['Open the Lantern fence'], loc: 'Lantern Alley', offer: [['npc_courier', 'Alley\u2019s ready to push the door.', { mood: 'neutral' }], ['npc_courier', 'The fence has a downtown hoodie. Hustler colors.', { mood: 'neutral' }]], accept: [['ryo', 'Wear it and the alley walks past.', { mood: 'neutral' }]], turn: [['npc_courier', 'It\u2019s there when you want it.', { mood: 'neutral' }]] }),
  sq_c2_dep_1: facQ('d1', { n: 'Night Run', who: 'npc_ramen', at: [2340, 1650], chain: 'dep', starter: 1, next: 'sq_c2_dep_2', steps: ['Ask after the delivery kid'], loc: 'Ramen Kitsuneya', offer: [['npc_ramen', 'He owed nobody. Masa still took him on the night run.', { mood: 'neutral' }], ['ryo', 'We pull a thread. Not the whole train. Yet.', { mood: 'neutral' }]], accept: [['aoi', 'We start at the bridge.', { mood: 'neutral' }]], turn: [['npc_ramen', 'Bring him home if he\u2019s still a name.', { mood: 'neutral' }]] }),
  sq_c2_dep_2: facQ('d2', { n: 'Freight Block', who: 'npc_ramen', at: [2340, 1650], chain: 'dep', next: 'sq_c2_dep_3', fight: ['c2_boso', 'c2_boso'], steps: ['Beat 2 B\u014ds\u014dzoku on the canal bridge'], loc: 'Canal bridge', offer: [['c2_boso', 'Schedule\u2019s sacred. You\u2019re late for a bruise.', { mood: 'neutral' }]], accept: [['ryo', 'We\u2019re on time.', { mood: 'neutral' }]], turn: [['npc_ramen', 'Bridge is walking again.', { mood: 'neutral' }]] }),
  sq_c2_dep_3: facQ('d3', { n: 'The Crying Crate', who: 'npc_ramen', at: [2340, 1650], chain: 'dep', next: 'sq_c2_dep_4', steps: ['Hear the loader'], loc: 'Depot shutter', offer: [['npc_ramen', 'Loader says he loads crates. Last week one cried.', { mood: 'neutral' }], ['aoi', '\u2026', { mood: 'neutral' }], ['npc_ramen', 'He wants out. Help him dump tonight\u2019s manifest.', { mood: 'neutral' }]], accept: [['ryo', 'We dump a list. Not a person.', { mood: 'neutral' }]], turn: [['aoi', 'He talks. Masa won\u2019t like it.', { mood: 'neutral' }]] }),
  sq_c2_dep_4: facQ('d4', { n: 'Lose the Manifest', who: 'npc_ramen', at: [2340, 1650], chain: 'dep', next: 'sq_c2_dep_5', steps: ['Lose the special manifest'], loc: 'Freight depot', offer: [['npc_ramen', 'He can\u2019t ship what he can\u2019t name.', { mood: 'neutral' }]], accept: [['ryo', 'Clipboard\u2019s in the canal.', { mood: 'neutral' }]], turn: [['npc_ramen', 'Good. Names shouldn\u2019t ride that lift.', { mood: 'neutral' }]] }),
  sq_c2_dep_5: facQ('d5', { n: 'Canal Fence', who: 'npc_ramen', at: [2340, 1650], chain: 'dep', last: 1, steps: ['Open the Canal fence'], loc: 'Canal Boardwalk', offer: [['npc_ramen', 'Crew\u2019s spooked. Masa still owns the dock.', { mood: 'neutral' }], ['npc_ramen', 'Canal fence has a rider jacket. Their colors.', { mood: 'neutral' }]], accept: [['aoi', 'The riders won\u2019t start it if we wear that.', { mood: 'neutral' }]], turn: [['npc_ramen', 'Buy it. The dock still belongs to Masa.', { mood: 'neutral' }]] })
};
C2SQ_IDS = Object.keys(C2SQ);
function c2FacN() { var n = 0; C2SQ_IDS.forEach(function (id) { if ((c2Sq(id).st | 0) === 9) n++; }); return n; }
function c2ChainDone(ch) { return C2SQ_IDS.filter(function (id) { return C2SQ[id].chain === ch; }).every(function (id) { return c2Sq(id).st === 9; }); }
c2SqUnlock = function () { if (!(c2S().e && c2S().e.roam)) return; C2SQ_IDS.forEach(function (id) { var D = C2SQ[id]; if (!D.starter) return; var s = c2Sq(id); if (!s.st) { s.st = 1; ev('world:c2:sq:unlock:' + id); } }); };
c2SqFor = function (npc) { var id = null; C2SQ_IDS.forEach(function (k) { var D = C2SQ[k], s = c2Sq(k); if (D.who !== npc) return; if (s.st === 1 || s.st === 2 || s.st === 3) id = k; }); return id; };
c2Cits = function () { c2SqUnlock(); W.c2cit = {}; var seen = {}; C2SQ_IDS.forEach(function (id) { var D = C2SQ[id]; if (seen[D.who]) return; seen[D.who] = 1; var s = c2Npc(D.who, D.at[0], D.at[1], Math.PI / 2); s.el.dataset.npc = D.who; s.el.classList.add('c2cit'); W.c2cit[D.who] = s; }); c2SqPaint(); };
c2SqTalk = function (id) { var D = C2SQ[id], s = c2Sq(id); if (!D) return; ev('world:c2:sq:talk:' + id + ':' + s.st);
  if (s.st === 0) { scene(null, [[D.who, 'Not yet. Finish the job before this one.']]); return; }
  if (s.st === 1) { scene(null, (D.offer || []).concat([['', '<p class="dim">Accept this faction job?</p>']]), function () { dialog('<b>' + D.n + '</b><p class="dim">' + D.steps[0] + '</p><p class="dim">Reward: ' + D.rew + '</p>', [['Not now', null], ['Accept', function () { c2FacAccept(id); }, 'hot']]); }); return; }
  if (s.st === 3 || (s.st === 2 && !D.fight)) { c2FacComplete(id); return; }
  if (s.st === 2) { scene(null, [[D.who, D.steps[0]]]); return; }
  scene(null, [[D.who, 'We\u2019re still here. The boss doesn\u2019t know.']]); }
function c2FacAccept(id) { var D = C2SQ[id], s = c2Sq(id); if (s.st !== 1) return; s.st = 2; save(); ev('world:c2:sq:start:' + id);
  if (D.fight) { scene(null, D.accept || [], function () { fight(D.fight, false, { dg: 'c2', dgk: 'fac_' + id, dgks: D.fight.map(function (f, i) { return 'fac_' + id + '_' + i; }), c2fac: id, c2pos: D.fight.map(function (f, i) { return [f, D.at[0] + i * 36, D.at[1]]; }) }); }); return; }
  scene(null, D.accept || [], function () { s.st = 3; save(); c2FacComplete(id); }); }
function c2FacWin(id) { var s = c2Sq(id); if (!s || s.st === 9) return; s.st = 3; save(); c2FacComplete(id); }
function c2PoolCard() { var res = { cards: [], cardCh: {} }; var id = typeof dropEither === 'function' ? (dropEither('uncommon', res) || dropEither('common', res)) : null; return id; }
function c2FacComplete(id) { var D = C2SQ[id], s = c2Sq(id); if (!D || s.st === 9) return; if (s.st < 3 && !D.fight) s.st = 3; if (s.st < 3) return; s.st = 9; var S = c2S(); S.stand = S.stand || {}; S.stand[D.chain] = (S.stand[D.chain] | 0) + 1; if (D.next) { var nx = c2Sq(D.next); if (!nx.st) nx.st = 1; }
  var ess = D.ess | 0, yen = 0; if (D.last) { ess += 10; yen = { bat: 10, arc: 15, dep: 20, neo: 20 }[D.chain] || 0; }
  if (ess) SAVE.ess = (SAVE.ess | 0) + ess; if (yen) SAVE.items = (SAVE.items | 0) + yen; save();
  if (D.last && c2ChainDone(D.chain)) { S.e['vend_' + D.chain] = 1; ev('world:c2:vend:' + D.chain); }
  delete S.e.cond;
  ev('world:c2:sq:done:' + id + ':' + c2FacN() + ':' + ess + ':' + yen);
  scene(null, D.turn || [[D.who, 'Done.']], function () { if (typeof hud === 'function') hud(); c2SqRefresh(); c2MaybeCall(); W.dlg = false; c2LessonCheck('quest'); if (S.e['vend_' + D.chain] && D.last) c2Pop(); }); }
function c2MaybeCall() { if (c2S().e.called) return; if (c2FacN() >= 3) c2CallFire(); }
c2SqRows = function (mode) { var rows = []; C2SQ_IDS.forEach(function (id) { var D = C2SQ[id], st = c2Sq(id).st; if (mode === 'done') { if (st === 9) rows.push({ id: id, kind: 'side', n: D.n, st: 'done' }); return; } if (mode === 'active') { if (st === 1 || st === 2 || st === 3) rows.push({ id: id, kind: 'side', n: D.n, st: st === 1 ? 'avail' : st === 3 ? 'ready' : (qIsOff(id) ? 'off' : 'on') }); return; } rows.push({ id: id, kind: 'side', n: D.n, st: st === 0 ? 'lock' : st === 1 ? 'avail' : st === 9 ? 'done' : st === 3 ? 'ready' : (qIsOff(id) ? 'off' : 'on') }); }); return rows; };
c2SqT = function (id) { var D = C2SQ[id], s = c2Sq(id); if (!D || (s.st !== 1 && s.st !== 2 && s.st !== 3)) return null; return { qid: id, kind: 'side', lab: NM[D.who] ? NM[D.who].split(' ').pop() : 'Crew', x: D.at[0], y: D.at[1] - 70, c2: 'town', loc: D.loc, rooms: [] }; };
c2SqDetail = function (id, o) { var D = C2SQ[id], s = c2Sq(id), st = s.st; if (!D) return null; o.kind = 'side'; o.n = D.n; o.giver = (NM[D.who] || D.who) + ' · ' + D.loc; o.reward = D.rew; var stand = (c2S().stand || {})[D.chain] | 0;
  o.prog = st === 9 ? 'Done. Standing ' + stand + '.' : st === 1 ? 'Open. All four starters stay open.' : st === 0 ? 'Locked until the job before it.' : 'In progress.';
  o.loc = D.loc; o.steps = (D.steps || []).map(function (lab, i) { return [lab, st === 9 || (st > 1 && i === 0)]; }); o.canTrack = st === 1 || st === 2 || st === 3; o.off = qIsOff(id); o.status = st === 9 ? 'done' : st === 0 ? 'lock' : st === 1 ? 'avail' : (o.off ? 'off' : 'on'); return o; }

/* Reputation vendors. Price is the number the removed black market already charged for that jacket. */
var FAC_SHOP = {
  arc: ['fac_arc', 'Sh\u014dtengai Fence', 'npc_clerk', 2720, 2460, 'sukajan', 'Their jacket. The punks look past it.'],
  neo: ['fac_neo', 'Neon East Fence', 'npc_attendant', 1400, 960, 'suit', 'Syndicate cut. The suits mind their own block.'],
  bat: ['fac_bat', 'Lantern Alley Fence', 'npc_courier', 3380, 3360, 'hoodie', 'Hustler gray. The alley lets it walk.'],
  dep: ['fac_dep', 'Canal Boardwalk Fence', 'npc_ramen', 2420, 1650, 'rider', 'Rider jacket. The bridge crew knows it.']
};
Object.keys(FAC_SHOP).forEach(function (k) { var q = FAC_SHOP[k], G = GANG_OF[q[5]]; SHOPS[q[0]] = { n: q[1], who: q[2], at: [q[3], q[4]], fac: k, hi: q[6], items: [{ id: 'of_' + q[5], k: 'outfit', of: q[5], n: G.n, cost: G.cost, stock: 1, d: 'Chapter 2 only: their street crew will not start a fight while the lead wears this. Walk up and pick a fight and your first turn is free. After Chapter 2 it is clothes.' }] }; });
var c2TagsGang = c2Tags;
c2Tags = function (id, D) { var out = c2TagsGang(id, D); var room = c2Room(); if (!W.dgF || (room !== 'town' && !(typeof C2LM !== 'undefined' && C2LM[room]))) return out; W.dgF.forEach(function (f) { if (!f.s || !gangPeace(f)) return; var idn = f.id; out.push({ key: 'c2_town:gf:' + f.key, lab: 'Fight', x: f.s.x, y: f.s.y - SPH * (C2K[idn] || 1.1) - 8, below: false, ax: f.s.x, ay: f.s.y + 36, R: 78, fn: function () { if (W.dgFight || W.busy) return; var grp = [f]; W.dgF.forEach(function (o) { if (o === f || grp.length >= 2 || !gangPeace(o) || o.crew !== f.crew) return; grp.push(o); }); W.dgFight = f; ev('world:c2:disguise:fight:' + idn); fight(grp.map(function (o) { return o.id; }), false, { dg: 'c2', dgk: f.key, dgks: grp.map(function (o) { return o.key; }), c2pos: grp.map(function (o) { return [o.id, o.s.x, o.s.y]; }), freeOpen: GANG_RULE.ambush === 'freeOpen' ? 1 : 0 }); } }); }); return out; };

/* ---------- lessons ---------- */
function c2LessonCheck(why) { var L = SAVE.c2les = SAVE.c2les || {}; if (W.c2lesBusy) return;
  if (!(c2S().e && c2S().e.lossArc)) return;
  if (!L.sneak) { if (why === 'ko') c2LessonOffer('sneak'); return; }
  if (!L.assist) { if (why === 'ko' && (SAVE.c2kos | 0) >= 2 || c2FacN() >= 4) c2LessonOffer('assist'); return; }
  if (!L.cover && (why === 'ko' && (SAVE.c2kos | 0) >= 3 || c2FacN() >= 6)) c2LessonOffer('cover'); }
function c2AfterKo() { SAVE.c2kos = (SAVE.c2kos | 0) + 1; save(); ev('world:c2:ko:' + SAVE.c2kos); c2LessonCheck('ko'); }
function c2LessonOffer(which) { if (which !== 'sneak' && which !== 'assist' && which !== 'cover') return; var L = SAVE.c2les = SAVE.c2les || {}; if (L[which] || W.c2lesBusy === which) return; W.c2lesBusy = which; ev('world:c2:lesson:offer:' + which);
  var lines = which === 'sneak' ? C2SC.lesSneak : which === 'assist' ? C2SC.lesAssist : C2SC.lesCover, tip = which === 'sneak' ? 'c2sneak' : which === 'assist' ? 'c2assist' : 'c2cover';
  c2Now(function () { scene(null, lines, function () { helpTip(tip, { modal: 1, done: function () { c2LessonSpar(which); } }); }); }); }
function c2LessonSpar(which) { if (which !== 'sneak' && which !== 'assist' && which !== 'cover') return; ev('world:c2:lesson:spar:' + which); if (typeof c2SparGo === 'function') c2SparGo(which); }
function c2LesFix() { var L = SAVE.c2les; if (!L || typeof L !== 'object' || L.sneak) return;
  if (L.assist && !L.charge) { L.sneak = 1; L.assist = 0; ev('world:c2:les:fix:sneak'); save(); } }
function c2Ico(kind) {
  var p = {
    run: '<path fill="#f4fffc" d="M30 7a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM16 22l9-6 7 3-3 5 7 3-3 5-8-3-1 10h-5l2-11-7 3z"/>',
    front: '<circle cx="16" cy="13" r="3.2" fill="#f4fffc"/><circle cx="32" cy="13" r="3.2" fill="#f4fffc"/><path fill="#f4fffc" d="M11 19h9l2 16h-5l-1-9-2 9H9zm17 0h9l2 16h-5l-1-9-2 9h-5z"/>',
    back: '<circle cx="17" cy="11" r="3" fill="#f4fffc"/><circle cx="31" cy="16" r="3" fill="#f4fffc"/><path fill="#f4fffc" d="M12 17h8l1 17h-5l-1-9-1 9h-4zm16 4h8l2 14h-5l-1-8-1 8h-4z"/>',
    tank: '<path fill="#f4fffc" d="M18 8h12v5H18zM15 16h18v20H15z"/><path fill="#1f7a72" d="M18 28h12v5H18z"/>',
    keep: '<path fill="none" stroke="#f4fffc" stroke-width="4" d="M12 25l8 8 16-18"/>',
    even: '<path fill="#f4fffc" d="M12 13h24v6H12zm0 14h14v6H12z"/>',
    bench: '<circle cx="16" cy="13" r="3" fill="#f4fffc"/><circle cx="32" cy="17" r="3" fill="#f4fffc"/><path fill="#f4fffc" d="M12 18h8v16h-5V23h-3zm16 4h8v12h-5V26h-3z"/>',
    cover: '<path fill="none" stroke="#f4fffc" stroke-width="3" d="M24 8l14 6v10c0 8-6 14-14 16C16 38 10 32 10 24V14z"/><path fill="#f4fffc" d="M18 24h12v3H18z"/>'
  };
  return '<svg viewBox="0 0 48 48" aria-hidden="true">' + (p[kind] || p.run) + '</svg>';
}
var C2TECH_ORDER = ['sneak', 'assist', 'cover'];
var C2TECH = {
  sneak: { n: 'Sneak Attack', emblem: 'run', sub: 'Hit them before they square up \u2014 the fight starts with more Spirit.',
    rows: [{ ico: 'front', lab: 'Front ambush', val: '+10', unit: 'SPIRIT' }, { ico: 'back', lab: 'Back ambush', val: '+20', unit: 'SPIRIT' }],
    note: 'No bonus against bosses or sub-bosses',
    explain: 'Genji\u2019s first lesson, after a real spar. A front ambush starts you at +10 Spirit. A back ambush starts you at +20. Bosses and sub-bosses get no bonus. Spirit still carries between fights.',
    when: [['Front ambush', '+10 Spirit'], ['Back ambush', '+20 Spirit']],
    whenNote: 'No bonus against bosses or sub-bosses. Leftover Spirit still carries between fights.',
    quote: 'Front, ten. Behind, twenty. Bosses, nothing extra.' },
  assist: { n: 'Sync Break', emblem: 'bench', sub: 'Break their stance. Your partner is already moving.',
    rows: [{ ico: 'cover', lab: 'Ryo breaks a shield', val: 'Guard', unit: 'BREAK' }, { ico: 'run', lab: 'Aoi breaks a fist', val: 'Counter', unit: 'BREAK' }],
    note: 'A break opens a FREE tag. Your partner acts before the enemies. Then you pick who stays.',
    explain: 'Enemies show a shield (Guard type) or a fist (Attack type) over their heads. Ryo\u2019s guard break on a shield while it is guarding is a break. Aoi\u2019s counter landing on a fist is a break. The enemy still gets its turn, but first the swap button turns gold and reads FREE: your partner tags in at no swap cost and acts before the enemies. After that free action, choose who stays in. Keep the incoming partner is the default if the timer runs out. One window a round. A boss breaks once a fight. Not in spars.',
    when: [['Ryo on a shield', 'Guard break while it guards'], ['Aoi on a fist', 'Counter lands'], ['Then', 'Free tag, partner acts first, you pick who stays']],
    whenNote: 'Once a round. No swap and no Spirit spent. A boss can be broken once per fight.',
    quote: 'Break the stance. The partner is already moving.' },
  cover: { n: 'Cover Up', emblem: 'cover', sub: 'A string loses its follow-through. The first hit is the real one.',
    rows: [{ ico: 'front', lab: 'First hit lands normally', val: 'Full', unit: '' }, { ico: 'cover', lab: 'Each extra hit', val: '\u22121', unit: 'DAMAGE' }],
    note: 'Single-hit attacks unchanged',
    explain: 'After the spar, an enemy attack that hits more than once lands its first hit normally. Every later hit of that same card does 1 less damage, and never less than 0. A single-hit attack is unchanged. There is no button and no Spirit cost.',
    when: [['First hit', 'Lands normally'], ['Each extra hit', '\u22121 damage']],
    whenNote: 'Single-hit attacks unchanged. No button. No Spirit.',
    quote: 'The first one lands. Every one after it, on that same card, is one short.' }
};
function c2TechShow(which, done) {
  var T = C2TECH[which]; if (!T) { if (done) done(); return; }
  var prev = document.getElementById('techcard'); if (prev) prev.remove();
  var prevf = document.getElementById('techflash'); if (prevf) prevf.remove();
  W.dlg = true;
  var flash = document.createElement('div'); flash.id = 'techflash'; document.body.appendChild(flash);
  var card = document.createElement('div'); card.id = 'techcard';
  var rows = T.rows.map(function (r) { return '<div class="tcrow"><i>' + c2Ico(r.ico) + '</i><b>' + r.lab + '</b><em>\u2192</em><strong>' + r.val + (r.unit ? '<small>' + r.unit + '</small>' : '') + '</strong></div>'; }).join('');
  card.innerHTML = '<div class="tcbox"><h2>New Technique Learned</h2><div class="tcem">' + c2Ico(T.emblem) + '</div><h3>' + T.n + '</h3><p class="tcsub">' + T.sub + '</p><div class="tchowl"><b>HOW IT WORKS</b>' + rows + '<small class="tcnote">' + T.note + '</small></div><button type="button" class="tcok">OK</button></div>';
  document.body.appendChild(card);
  try { if (AU) AU.play('pl_heal', { gain: 0.62 }); } catch (e1) {}
  requestAnimationFrame(function () { flash.classList.add('out'); card.classList.add('on'); });
  card.querySelector('button').onclick = function (e) { e.stopPropagation(); try { if (AU) AU.play('tap'); } catch (e2) {} card.remove(); flash.remove(); if (!$('#wdlg').classList.contains('on')) W.dlg = false; ev('world:c2:techcard:' + which); if (done) done(); };
  ev('world:c2:techcard:open:' + which);
}
function c2TechCodex() {
  var L = SAVE.c2les || {}, known = C2TECH_ORDER.filter(function (k) { return L[k]; });
  var fig = (typeof IMG !== 'undefined' && IMG.kurogane_fig) || 'world/kurogane_fig.webp';
  var h = '<p class="cxlead">Moves Genji taught you in the ring. Lessons you have not learned yet stay hidden.</p>';
  if (!known.length) return h + '<p class="cxwait">Genji will teach more when you\u2019re ready.</p>';
  known.forEach(function (k) {
    var T = C2TECH[k], id = { sneak: 'c2sneak', assist: 'c2assist', cover: 'c2cover' }[k];
    if (typeof v630Read === 'function') v630Read(id);
    var when = T.when.map(function (r) { return '<div><b>' + r[0] + '</b><span>' + r[1] + '</span></div>'; }).join('');
    h += '<article class="tcard"><div class="th"><i class="tem">' + c2Ico(T.emblem) + '</i><div><b>' + T.n + '</b><span class="tags"><em>Learned</em><em class="by"><img alt="" src="' + fig + '">Taught by Genji</em></span></div></div><p>' + T.explain + '</p><div class="twhen"><b>WHEN IT WORKS</b>' + when + '<small>' + T.whenNote + '</small></div><div class="ttip"><i style="background-image:url(' + fig + ')"></i><div><b>GENJI\u2019S TIP</b><p>\u201c' + T.quote + '\u201d</p></div></div></article>';
  });
  if (known.length < C2TECH_ORDER.length) h += '<p class="cxwait">Genji will teach more when you\u2019re ready.</p>';
  return h;
}
function c2LessonDone(which) { var L = SAVE.c2les = SAVE.c2les && typeof SAVE.c2les === 'object' ? SAVE.c2les : {}; if (which !== 'sneak' && which !== 'assist' && which !== 'cover') return; L[which] = 1; W.c2lesBusy = 0; var n = c2Condition(); cxAdd({ sneak: 'c2sneak', assist: 'c2assist', cover: 'c2cover' }[which], 1); save();
  c2TechShow(which, function () { if (typeof vitFlo === 'function' && n) vitFlo('hp', n); ev('world:c2:lesson:done:' + which); }); }

/* ---------- bosses: desire lines, last one names the roof ---------- */
C2SC.lm_arcade = [['aoi', 'Every stall\u2019s shuttered. Fear did that.', { mood: 'neutral' }], ['ryo', 'Toll booth. He\u2019s in there.', { mood: 'neutral' }], ['mb2_arcade', 'Students. Toll\u2019s a hundred yen a step.', { mood: 'calm' }], ['ryo', 'Who sold you the medallion?', { mood: 'neutral' }], ['mb2_arcade', '{slow}A gray coat who understands hunger.{/slow} Everyone pays me now.', { mood: 'calm' }]];
C2SC.lm_game = [['ryo', 'Free play. Nobody\u2019s smiling.', { mood: 'neutral' }], ['mb2_game', 'New challenger? Cute. Insert coin.', { mood: 'calm' }], ['aoi', 'The kid at the claw machine is shaking.', { mood: 'neutral' }], ['mb2_game', 'He lost. Losers pay. House rules \u2014 and I don\u2019t lose.', { mood: 'calm' }]];
C2SC.lm_sento = [['aoi', 'Bath\u2019s full. Door\u2019s locked. Elders outside.', { mood: 'neutral' }], ['mb2_sento', '{slow}Forty years I heated that water. Now it\u2019s mine.{/slow}', { mood: 'calm' }], ['aoi', 'The man in the gray coat?', { mood: 'neutral' }], ['mb2_sento', 'He gave me a medallion. I gave him quiet. Towel off.', { mood: 'calm' }]];
C2SC.lm_depot = [['ryo', 'Night freight. No questions.', { mood: 'neutral' }], ['mb2_depot', 'You\u2019re a question. Off my dock.', { mood: 'calm' }], ['aoi', 'Where do the crates go?', { mood: 'neutral' }], ['mb2_depot', 'Up.{p} Always up.{p} On schedule.', { mood: 'calm' }]];
C2SC.lm_arcade_out = [['mb2_arcade', '\u2026My nails\u2026 my book\u2026', { mood: 'calm' }], ['aoi', 'He wanted the street kneeling. The medallion answered.', { mood: 'neutral' }], ['aoi', 'Crew\u2019s still out there. We\u2019re not the police.', { mood: 'neutral' }], ['ryo', 'We\u2019re here for the coat. Next.', { mood: 'neutral' }]];
C2SC.lm_game_out = [['mb2_game', '{quiet}Continue\u2026?{/quiet}{p} {slow}\u2026No continues left\u2026{/slow}', { mood: 'calm' }], ['aoi', 'Never lose. That\u2019s why every hit bounced.', { mood: 'neutral' }], ['ryo', 'Coat\u2019s name. {shout}Now.{/shout}', { mood: 'angry' }], ['mb2_game', '\u2026He doesn\u2019t give names. Only scores.', { mood: 'calm' }]];
C2SC.lm_sento_out = [['mb2_sento', 'Go on. Open it. Water remembers who paid.', { mood: 'calm' }], ['aoi', 'He wanted the warmth forever. Steam stood for him.', { mood: 'neutral' }], ['ryo', 'Hot bath\u2019s on the alley tonight. Not on you.', { mood: 'neutral' }]];
C2SC.lm_depot_out = [['mb2_depot', '{quiet}Manifest\u2019s ash. Coat\u2019ll be angry\u2026{/quiet}', { mood: 'calm' }], ['aoi', 'The schedule never stops. That was the medallion.', { mood: 'neutral' }], ['ryo', 'Good.', { mood: 'neutral' }]];
function c2BossOut(k) { var left = C2LMK.filter(function (q) { return q !== k && !c2S().e['seal_' + q]; }); if (left.length) return C2SC['lm_' + k + '_out'];
  var b = C2LM[k].boss; return [[b, '\u2026Four medallions down. He\u2019ll\u2026 notice.'], ['aoi', 'Where is he.', { mood: 'neutral' }], [b, 'Roof. Central Tower. We had a meeting.'], [b, 'Midnight ledger. Don\u2019t be late. He hates late.'], ['ryo', 'We\u2019re early.', { mood: 'neutral' }], ['aoi', 'Journal. Roof. Now.', { mood: 'neutral' }]]; }
C2SC.sealN = { 1: 'One medallion down. Three corners left.', 2: 'Two down. The coat is still out.', 3: 'One corner left.' };
C2SC.seal4 = [['', '<p class="dim">The fourth medallion breaks. Somewhere above the canal, a night elevator wakes.</p>'], ['aoi', '{brisk}All four. Central Tower roof.{/brisk}', { mood: 'neutral' }], ['ryo', '{brisk}We\u2019re early.{/brisk}', { hype: 1, mood: 'neutral' }]];
C2SC.sealToast = 'Central Tower: the night elevator is awake.';
function c2RoofLines() { var tail = c2Path() === 'strategic' ? [['aoi', '{brisk}He wants a reaction. Short openings. Same timing.{/brisk}', { mood: 'neutral' }], ['ryo', '{brisk}Then we don\u2019t give him one. Your mark.{/brisk}', { mood: 'neutral' }]] : c2Path() === 'balanced' ? [['aoi', 'Steady. We\u2019ve climbed worse nights.', { mood: 'neutral' }], ['ryo', 'With you.{p} Let\u2019s end his night.', { mood: 'neutral' }]] : [['ryo', 'Then we break you {shout}first{/shout}.', { hype: 1, mood: 'rage' }], ['aoi', '{fast}Together. No solo charges.{/fast}', { mood: 'neutral' }]]; return [['c2_boss', 'Two children.{p} {slow}Four of my medallions broken.{/slow}', { mood: 'calm' }], ['ryo', 'You\u2019re the one on the roof. These streets.', { mood: 'neutral' }], ['c2_boss', '{slow}Kager\u014d.{/slow}{p} I only gave this city what it wanted.', { mood: 'calm' }], ['aoi', 'Power shaped by desire. You knew what they\u2019d become.', { mood: 'neutral' }], ['c2_boss', 'I knew the first Warden,{p} Hayase.{p} And the swordsman he trusted.{p} Centuries ago.', { mood: 'calm' }], ['c2_boss', 'Both men carried blades.{p} {slow}One blade burned.{/slow}', { mood: 'calm' }], ['c2_boss', 'The Warden kept the edge.{p} He gave his fire to the swordsman.', { mood: 'calm' }], ['aoi', '{slow}\u2026So my family kept the blade.{/slow}', { mood: 'neutral' }], ['ryo', 'And the fire came down to me.', { mood: 'neutral' }], ['c2_boss', '{slow}You stand where they stood.{/slow}', { mood: 'calm' }], ['ryo', 'You\u2019ve lived too long.', { mood: 'neutral' }], ['c2_boss', 'Long enough to know one door is never enough.', { mood: 'calm' }], ['aoi', '{slow}\u2026One door?{/slow}', { mood: 'neutral' }], ['c2_boss', '{slow}Did you think I worked alone?{/slow}', { mood: 'calm' }], ['ryo', '\u2026', { mood: 'neutral' }], ['c2_boss', 'There are more of us.{p} Come prove you can climb.', { mood: 'calm' }]].concat(tail); }
C2SC.roof = [];
C2SC.roofOut = [['', '<p class="dim">The night air rushes the tower. Night air rushes the tower.</p>'], ['c2_boss', 'Hah\u2026 blade\u2026 and flame\u2026 still\u2026', { mood: 'calm' }], ['c2_boss', 'This was one door.{p} {slow}My people hold deeper ones.{/slow}', { mood: 'calm' }], ['aoi', '{quiet}Kazan\u2026{/quiet}{p} the city\u2019s lights. They\u2019re warmer.', { mood: 'neutral' }], ['ryo', 'Kitsune-Ch\u016b\u014d\u2019s quieter. Chapter Two\u2019s done.', { mood: 'neutral' }], ['aoi', 'Not finished.{p} Just\u2026 next.', { mood: 'neutral' }]];
C2SC.locks = [['kurogane', 'Trail\u2019s hot. Four names. Four medallions.', { mood: 'neutral' }], ['kurogane', 'Arcade, game center, bathhouse, depot.', { mood: 'neutral' }], ['kurogane', '{slow}If I wanted to know what\u2019s wrong with a street, I\u2019d start with whoever runs it.{/slow}', { mood: 'neutral' }], ['kurogane', 'The rest is your call.', { mood: 'neutral' }]]; /* FC */
C2_INTEL.length = 0;
[['kurogane', 'The coat is still out there.', { mood: 'neutral' }], ['kurogane', 'Gouki wanted to never lose. So he took it from everyone else.', { mood: 'neutral' }]].forEach(function () {});
C2_INTEL.push([['kurogane', 'The coat is still out there.', { mood: 'neutral' }], ['kurogane', 'Gouki wanted to never lose. So he took it from everyone else.', { mood: 'neutral' }]], [['kurogane', 'Same man in the gray coat. Out here on these streets.', { mood: 'neutral' }], ['aoi', 'The crews who answer that coat hit like Gouki.', { mood: 'neutral' }]], [['kurogane', 'Flurry crews throw strings. Aoi counters the first hit.', { mood: 'neutral' }], ['kurogane', 'Bruisers stack Guard. Ryo, break it.', { mood: 'neutral' }]], [['kurogane', 'Street fights are two. Don\u2019t wait for a third to wander in.', { mood: 'neutral' }], ['kurogane', 'Lantern Alley is the exception. A Punk Brawler arrives on round three.', { mood: 'neutral' }]]);
['arcade', 'game', 'sento', 'depot'].forEach(function (k) { if (C2LM[k]) C2LM[k].note = 'A medallion-holder is here. The medallion\u2019s power is theirs alone.'; });
if (C2LM.roof) C2LM.roof.note = 'Night meeting. Ban keeps the door.';
CXD.c2_boss = { n: 'Kager\u014d', k: 'Chapter Two Boss', img: 'c2_boss_fig', a: 'The man on the roof. He has lived far too long. He stood beside the Warden and the swordsman who made the Blade and the Flame. He does not work alone. He does not say why he picks people.', b: 'One story fight on the Central Tower roof. A uniform does not skip him.' };
CXD.mb2_arcade = CXD.mb2_arcade || {}; CXD.mb2_arcade.a = 'Nails Kuroda. Desire: everyone pays him. The medallion speeds his nail rakes as fear piles up. A uniform does not skip him.';
CXD.mb2_game = CXD.mb2_game || {}; CXD.mb2_game.a = 'High-Score Jin. Lime hoodie, green-tipped shag, headphones. Desire: never lose. Frame-perfect counters punish any strike. A uniform does not skip him.';
CXD.mb2_sento = CXD.mb2_sento || {}; CXD.mb2_sento.a = 'G\u014dda Daiz\u014d. Desire: keep the warmth. Steam shrugs hits while he soaks. A uniform does not skip him.';
CXD.mb2_depot = CXD.mb2_depot || {}; CXD.mb2_depot.a = 'Foreman Masa. Desire: the schedule never stops. His ram breaks Guard. A uniform does not skip him.';
CXD.c2_punk = CXD.c2_punk || {}; if (CXD.c2_punk.a) CXD.c2_punk.a = CXD.c2_punk.a.replace('', 'Dark-touched, from a crack in the street. ');

/* quest marker while Genji is only digging: the gym, not a turf */
var c2QTDig = c2QT; c2QT = function () { if (typeof c2RecoverScout === 'function') c2RecoverScout(); var id = c2S().qa; if (id === 'cq2_dig') return { qid: id, kind: 'main', lab: 'Genji', x: 740, y: 700, dg: 'c2', c2: 'gym', rooms: [], loc: 'Kurogane Boxing Gym', n: 'Genji Digs' }; if (id === 'cq2_call') return { qid: id, kind: 'main', lab: 'Genji', x: 740, y: 700, dg: 'c2', c2: 'gym', rooms: [], loc: 'Main story ready · Genji', n: 'Main Story Ready' }; return c2QTDig(); };

root.C2TEST = { gang: function () { return { of: GANG_OF, rule: GANG_RULE, lead: gangOfLead() }; }, peace: gangPeace, wear: function (of) { var g = gearS(); g.of = g.of || {}; g.of[of] = 1; if (typeof ofWear === 'function') ofWear(SAVE.act, of); save(); return ofEq(SAVE.act); },
  town: function () { var S = c2S(); S.e.genji = 1; S.e.roam = 1; if (typeof c2Pop === 'function' && c2Room && c2Room()) c2Pop(); return (W.dgF || []).length; },
  spot: function (x, y) { if (!W.ryo) return null; W.path = []; W.dlg = false; W.busy = false; W.cool = 0; W.ryo.x = x; W.ryo.y = y; place(W.ryo, 0); if (W.aoi) { W.aoi.x = x + 36; W.aoi.y = y + 28; place(W.aoi, 0); } if (typeof camera === 'function') camera(true); return { x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), foes: (W.dgF || []).map(function (f) { return { id: f.id, key: f.key, st: f.st, x: Math.round(f.s.x), y: Math.round(f.s.y) }; }) }; },
  facN: c2FacN, complete: c2FacComplete, accept: c2FacAccept, lesson: c2LessonOffer, lessonCheck: c2LessonCheck, afterKo: c2AfterKo, lessonDone: c2LessonDone, lesFix: c2LesFix, rows: c2LessonRows, idle: function () { W.dlg = false; W.busy = false; W.c2lesBusy = 0; var d = $('#wdlg'); if (d) d.className = ''; }, cond: c2Condition, hp: function () { return MAXHP; }, call: c2CallFire, dig: c2DigReport, path: c2Path, ending: endingLines, punk: c2PunkDown, assist: c2AssistOn, seal: SEAL_POW, street: c2StreetPack,
  chain: function (ch) { C2SQ_IDS.forEach(function (id) { if (C2SQ[id].chain !== ch) return; c2Sq(id).st = 9; }); var S = c2S(); S.e['vend_' + ch] = 1; S.stand = S.stand || {}; S.stand[ch] = C2SQ_IDS.filter(function (id) { return C2SQ[id].chain === ch; }).length; save(); if (c2Room && c2Room()) c2Pop(); return S.e['vend_' + ch]; },
  demo: function (k) { if (k === 'ending') { scene(null, endingLines(), function () {}); return; } if (k === 'punk') { scene(null, C2SC.punk, function () {}); return; } if (k === 'roof') { scene(null, c2RoofLines(), function () {}); return; } if (k === 'boss') { scene(null, C2SC.lm_arcade.concat([['aoi', 'He wants the whole street kneeling. The medallion answers that.', { mood: 'neutral' }]]), function () {}); return; } if (k === 'brief') { scene(null, C2SC.genjiMeet, function () {}); return; } if (k === 'call') { c2CallFire(); return; } if (k === 'alley') { fight(['c2_hustler', 'c2_hustler'], false, { dg: 'c2', dgk: 'alley0', joinIn: { id: 'c2_punk', round: 3, line: 'Punk Brawler' }, laneAmb: 1, flv: 5 }); return; } if (k === 'pair') { fight(['c2_punk', 'c2_hustler'], false, { dg: 'c2', flv: 5 }); return; } if (k === 'assist') { SAVE.c2les = SAVE.c2les || {}; c2LessonSpar('assist'); return; } if (k === 'faction') { c2S().e.roam = 1; c2SqUnlock(); c2SqTalk('sq_c2_arc_1'); return; } if (k === 'shop') { if (c2Room && c2Room()) c2Pop(); c2Shop('fac_arc'); return; } },
  lessonHp: function (which, hurt) {
    SAVE.hp = hurt; SAVE.chars = SAVE.chars || {}; SAVE.chars.aoi = SAVE.chars.aoi || {}; SAVE.chars.aoi.hp = hurt;
    c2TrainHeal('start:' + which);
    var start = (SAVE.hp | 0) + '/' + MAXHP;
    c2SparSnap();
    var snap = W.sparSnap && W.sparSnap.hp;
    SAVE.hp = 3;
    c2SparBack(false, { ctx: { c2spar: 1, c2lesson: which } });
    var restored = SAVE.hp | 0;
    c2SparAfter(false, { ctx: { c2spar: 1, c2lesson: which } });
    return { which: which, hurt: hurt, start: start, snap: snap, restored: restored, afterLoss: (SAVE.hp | 0) + '/' + MAXHP, aoi: SAVE.chars.aoi && SAVE.chars.aoi.hp };
  },
  lossLow: function (which, hurt) {
    SAVE.hp = hurt; SAVE.chars = SAVE.chars || {}; SAVE.chars.aoi = SAVE.chars.aoi || {}; SAVE.chars.aoi.hp = hurt;
    c2SparSnap();
    SAVE.hp = 2; SAVE.chars.aoi.hp = 2;
    c2SparBack(false, { ctx: { c2spar: 1, c2lesson: which } });
    var restored = (SAVE.hp | 0) + '/' + MAXHP, aoiRest = SAVE.chars.aoi.hp;
    c2SparAfter(false, { ctx: { c2spar: 1, c2lesson: which } });
    return { which: which, hurt: hurt, restored: restored, aoiRest: aoiRest, afterLoss: (SAVE.hp | 0) + '/' + MAXHP, aoi: SAVE.chars.aoi.hp };
  } };

