/*BIKE_BEGIN*/
/* sun3-bike (task GG-100, Ernest t3480u-t3486u; HELD t3518u: not merged, not released). Source: tools/bike/bike.js, spliced by tools/ch1final/bike_edits.py
 * (after sota_edits). After Sota's death Ryo and Aoi chase Ban to the station on two folding kick scooters (1999: aluminium deck, T-bar, small wheels; Ernest t3570u-t3581u) [bike-merge: superseded by the motor-scooter chase, MB_BEGIN; this district chase is kept as bikeChaseOld, unused], then board a train into Chapter Two's arrival.
/*  Route  : A) the school map itself (in-engine: W.ryo / W.aoi swap their walk sheet for the scooter atlas world/bike_scooters.webp, built on the same overworld sprite pixels): the shrine -> the west road -> the south road -> out the Front Gate.
 *           B) the district (sun3-district, FFF_DISTRICT, one canvas + an 'over' canvas above the riders): the residential back lane beside the school wall
 *              (roadwork cones, the tofu seller's van crawling up it; shortcut 1 = the shrine path, left) -> the covered shotengai (shortcut 2 = the monthly
 *              parking lot, right, past the red light at the road) -> the alley under the viaduct (the ground crossing + a freight) -> the station plaza (Ban's
 *              motorcycle dumped hot) -> the station front; then FFF_DISTRICT.station.play() runs the concourse, the stairs and the two-screen platform.
 *  Stick  : push ahead = kick along, tilt = steer, release = coast, pull back = brake, a quick tap ahead = a harder push-off kick, a fast swipe up = hop
 *           (keys: Up/W kick along (each press = a push-off), Left/Right steer as the rider (like a car), Down brake, Space hop).
 *  Clock  : BK_CFG.TOD ('dusk' = 4:52 -> the 5:00 PM express, Ernest t3599u; 'night' = 10:52 -> the 11:00 PM last express) over BK.dep seconds.
 *           Ban always makes it. Grade: platform (they reach the platform as the doors shut; he smirks), gate (they are in the plaza / station when it
 *           leaves: it slides out, he smugly watches), road (the train rolls out along the viaduct above them). Spirit Essence by grade; best time saved (SAVE.bike).
 *  Ban    : front-facing only (Ernest t3606u): his map sprite in the train window, and a hard-cut close-up (world/bike_ban_cuhd.webp, his own cel-rig model at 18x,
 *           0 = smirk, 1 = smug; tools/bancu) - no side view anywhere in the chase or the station.
 *  Perf   : one rAF loop only while the chase runs (stopped on exit); the district caches its static scenery in strips; riders: glide + a periodic push-off kick from the atlas.
 *  Hooks  : FFF_BIKE.hooks (per tick: {t, ph, beat, s, d, v, ryo:{x,y,view}, aoi:{x,y,view}}) and FFF_BIKE.drawHooks (town canvas, before the riders: (g, X, Y, S, D, info)). */
/* the two switches Ernest may flip (t3599u): the time of day ('dusk' | 'night') and the station's name ('Kitsunegaoka' | 'Kitsune Station') */
var BK_CFG = { TOD: 'dusk', STATION_NAME: 'Kitsunegaoka' };
var BK_TODS = { dusk: { t0: [16, 52], tag: 'TRAIN LEAVES 5:00', end: '5:00:00 PM', train: 'the 5:00 express', title: 'The 5:00 Express', clock: [16, 58] },
  night: { t0: [22, 52], tag: 'LAST TRAIN 11:00', end: '11:00:00 PM', train: 'the last express', title: 'Last Train', clock: [22, 58] } };
var BK_STNS = { Kitsunegaoka: { jp: '\u72d0\u30f6\u4e18\u99c5', en: 'KITSUNEGAOKA STATION', name: 'Kitsunegaoka Station' }, 'Kitsune Station': { jp: '\u72d0\u99c5', en: 'KITSUNE STATION', name: 'Kitsune Station' } };
function bkTod() { return BK_TODS[BK_CFG.TOD] || BK_TODS.dusk; }
function bkStn() { return BK_STNS[BK_CFG.STATION_NAME] || BK_STNS.Kitsunegaoka; }
var BK = { dep: 106, vHold: 205, vMax: 262, vTap: 34, acc: 260, brake: 560, coast: 34, steer: 190, hopT: 0.56, hopH: 22, stun: 1.55,
  A: [[380, 1300], [560, 1330], [870, 1360], [880, 2620], [1420, 2650], [1440, 3300], [1440, 3990]], aW: 64,
  RW: 150, front: 17800, gate: 16300, plat: 17800, run: 4.4, ess: { platform: 8, gate: 5, road: 3 },
  beats: { lane: [0, 4200], arcade: [4200, 11400], viaduct: [11400, 16000], plaza: [16000, 17800] } };
/* the chase's own things on the route (s along it, d across it; d < 0 = left). tall = must steer round, low = hop it (or take a jolt).
   The district adds its parked things (kei car, wagons, bike rows, crates, taxis, lanterns ...) at bkTownOn: BK_OBS = BK_OWN + FFF_DISTRICT.obstacles(). */
var BK_OWN = [{ k: 'cones', s0: 1700, s1: 1750, d0: -92, d1: -14, low: 1, clip: 1 }, { k: 'boxes', s0: 8200, s1: 8240, d0: 28, d1: 92, low: 1, clip: 1 }, { k: 'cones', s0: 14700, s1: 14750, d0: 30, d1: 104, low: 1, clip: 1 }, { k: 'bump', s0: 3520, s1: 3560, d0: 28, d1: 92, low: 1, soft: 1 }];
var BK_OBS = BK_OWN.slice();
/* hit outcome depends on material + speed. T1 = 80 (clearly braked, ~40% of vHold 205); T3 = 170 (a hard clip, ~83% of cruise).
   soft (people, bikes, cones) never throws you; surface (puddle, bump, rails) you roll over; solid (crates, vans, arms, masonry) can throw you.
   steer / acc / brake / coast / vHold / vMax / hopT / hopH / bkRead are unchanged. */
var BK_T1 = 80, BK_T3 = 170, BK_WOBBLE = 1, BK_CRASH = 2.5;
var BK_MAT = {
  ped: 'soft', mama_side: 'soft', bike_d: 'soft', bikes: 'soft', cones: 'soft',
  puddle: 'surface', bump: 'surface', rails: 'surface',
  crates: 'solid', boxes: 'solid', van: 'solid', car: 'solid', kei: 'solid', parked: 'solid', taxis: 'solid',
  cart_d: 'solid', kiosk: 'solid', vend: 'solid', tourou: 'solid', wagon: 'solid', clock: 'solid',
  arm: 'solid', bollard: 'solid', wall: 'solid'
};
function bkClass(k) { return BK_MAT[k] || 'solid'; }
function bkClearHaz() { BK_OWN.forEach(function (o) { o.paid = 0; o.jolt = 0; }); (BK_OBS || []).forEach(function (o) { o.paid = 0; o.jolt = 0; }); var DZh = root.FFF_DISTRICT; if (DZh && DZh.up) DZh.up.forEach(function (u) { if (u.fx) delete u.fx; }); }



/* the scooter atlas: tools/bike/scooter_gen.py frames (240x312 cells at the overworld sprite's pixel scale, packed at 0.75 by tools/bike/scooter_atlas.py):
   rows = ryo then aoi x views [side (riding right), back (diagonal, up-right), front (diagonal, down-left), up, down]; cols = glide 0-3, kick 0-5, stop 10, stumble 11-15 (lurch, reach, catch, hop, back on).
   anc = the rider's ground point in a cell (matched to the walk sprite's feet at 96,251 of its 192x256 cell); left-going views are the same cells mirrored. */
var BKS = { src: 'world/bike_scooters.webp', cw: 240, ch: 312, cols: 16, rows: 10, views: ["side", "back", "front", "up", "down"], anc: {"side":[102,296.0],"back":[110.8,278.8],"front":[124.4,277.2],"up":[117.9,263.4],"down":[120.0,256.6]}, kickT: 1.5, fps: 12 };
function bkView(hx, hy) { var a = Math.atan2(hy, hx) * 57.29578;
  if (a > -22.5 && a <= 22.5) return ['side', 0]; if (a > 157.5 || a <= -157.5) return ['side', 1];
  if (a > -67.5 && a <= -22.5) return ['back', 0]; if (a > -112.5 && a <= -67.5) return ['up', 0]; if (a > -157.5 && a <= -112.5) return ['back', 1];
  if (a > 112.5 && a <= 157.5) return ['front', 0]; if (a > 67.5 && a <= 112.5) return ['down', 0]; return ['front', 1]; }
/* glide (0-3, slow wheel cycle) and, every kickT seconds while moving (or at once on a tap), the 6-frame push-off; Aoi runs a beat behind Ryo */
function bkFrame(B, i) { var K = B.kt || (B.kt = [null, null]), t = B.t;
  if (B.swerving && B.swerving[i]) return Math.floor(t * 9 + i) % 4; /* the rider who swerves round the one who went down is rolling (glide wheels), not planted */
  if (B.hitTier === 3 && B.stun > 0) {
    /* crash: the lead rider comes off, lies down, gets up and remounts (Aoi holds the upright stop and waits) */
    if (i !== (B.stumbleWho || 0)) return 10;
    var p = 1 - B.stun / (B.stumbleT || BK_CRASH);
    if (p < 0.07) return 11 + Math.min(2, Math.floor(p / 0.07 * 3));
    if (p > 0.62 && p < 0.84) return 4 + Math.floor(B.t * 9) % 6; /* walking back to the scooter */
    return 10;
  }
  if (B.stumble > 0) { if (i === (B.stumbleWho || 0)) { var p = 1 - B.stumble / (B.stumbleT || BK.stun); return 11 + Math.min(4, Math.floor(p * 5)); } return 10; }
  if ((B.v < 18 && !B.hop) || B.stopped) return 10;
  if (B.v > 50 && !B.stun && (K[i] == null || t - K[i] > BKS.kickT + i * 0.23)) K[i] = t;
  if (K[i] != null && t - K[i] < 6 / BKS.fps) return 4 + Math.min(5, Math.floor((t - K[i]) * BKS.fps));
  return B.v > 20 ? Math.floor(t * 8) % 4 : 0; }
/* Ernest t3670u: in the district chase + station Ryo and Aoi (5'5") stand at 0.94 of the town adults (5'9"). Measured on the built game
   (tools/district/scale/probe_scale.py): adults 64.3 px mean standing (15 adult NPCs), Ryo / Aoi 65.9 / 66.1 px standing at the same town scale, so
   0.94 * 64.3 / 66.0 = 0.916. The scooter atlas shares the walk sheet's pixel scale, so the scooters scale with them; the side hit boxes shrink by the same factor. */
var BK_RK = 0.916;
function bkMount(el, who, view, flip, fr, k) { var b = el.querySelector('.bkb'); if (!b) { b = document.createElement('i'); b.className = 'bkb'; el.appendChild(b); el.classList.add('bkon'); }
  var u = (k || 1) * SPH / 256, an = BKS.anc[view], vi = BKS.views.indexOf(view), row = (who === 'aoi' ? BKS.views.length : 0) + vi, ax = flip ? BKS.cw - an[0] : an[0],
    key = row + ':' + fr + ':' + (flip ? 1 : 0) + ':' + u.toFixed(4);
  if (b._k === key) return b; b._k = key;
  var w = BKS.cw * u, h = BKS.ch * u, st = b.style;
  st.width = w.toFixed(2) + 'px'; st.height = h.toFixed(2) + 'px'; st.left = ((96 - ax) * u).toFixed(2) + 'px'; st.top = ((251 - an[1]) * u).toFixed(2) + 'px';
  st.backgroundSize = (BKS.cols * w).toFixed(2) + 'px ' + (BKS.rows * h).toFixed(2) + 'px'; st.backgroundPosition = (-fr * w).toFixed(2) + 'px ' + (-row * h).toFixed(2) + 'px';
  st.transform = flip ? 'scaleX(-1)' : ''; b.dataset.v = view + (flip ? 'L' : ''); b.dataset.f = fr; return b; }
function bkUnmount(el) { var b = el && el.querySelector('.bkb'); if (b) b.remove(); if (el) el.classList.remove('bkon'); }
/* the chase's beats along the town street (s from the Front Gate), for hooks / the district module */
var BK_BEATS = [[0, 'gate'], [500, 'lane'], [1500, 'roadwork'], [2250, 'tofu_shrine'], [4200, 'arcade'], [10500, 'lot_light'], [11640, 'viaduct'], [12100, 'crossing'], [14500, 'cones'], [16000, 'plaza'], [17500, 'station']];
function bkBeat(B) { if (B.ph === 'A') return 'school'; var s = B.s - B.sA, id = 'gate'; for (var i = 0; i < BK_BEATS.length; i++) if (s >= BK_BEATS[i][0]) id = BK_BEATS[i][1]; return id; }
function bkHook(B) { var H = root.FFF_BIKE && root.FFF_BIKE.hooks; if (!H || !H.length) return; var r = W.ryo, a = W.aoi, o = { t: B.t, ph: B.ph, beat: bkBeat(B), s: B.s - B.sA, d: B.d, v: B.v, ryo: B.ph === 'A' ? { x: r.x, y: r.y, view: B.vw && B.vw[0] } : { x: B.rx, y: B.rY, view: B.vw && B.vw[0] }, aoi: B.ph === 'A' ? { x: a.x, y: a.y, view: B.vw && B.vw[1] } : { x: B.ax, y: B.aY, view: B.vw && B.vw[1] } };
  for (var i = 0; i < H.length; i++) { try { H[i](o, B); } catch (e) {} } }

/* the school route: a polyline with rounded corners, sampled every 8 px; heading + curvature per sample */
function bkPath(pts) { var P = [], R = 120, i, j;
  var add = function (x, y) { var q = P[P.length - 1]; if (q && Math.hypot(x - q[0], y - q[1]) < 0.5) return; P.push([x, y]); };
  add(pts[0][0], pts[0][1]);
  for (i = 1; i < pts.length - 1; i++) { var a = pts[i - 1], b = pts[i], c = pts[i + 1], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(R, l1 / 2, l2 / 2);
    var p1 = [b[0] - (b[0] - a[0]) / l1 * r, b[1] - (b[1] - a[1]) / l1 * r], p2 = [b[0] + (c[0] - b[0]) / l2 * r, b[1] + (c[1] - b[1]) / l2 * r];
    for (j = 0; j <= 10; j++) { var t = j / 10, u = 1 - t; add(u * u * p1[0] + 2 * u * t * b[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * b[1] + t * t * p2[1]); } }
  add(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  var S = [], acc = 0; for (i = 0; i < P.length - 1; i++) { var dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], L = Math.hypot(dx, dy); S.push({ x: P[i][0], y: P[i][1], h: Math.atan2(dy, dx), s: acc, L: L }); acc += L; }
  for (i = 0; i < S.length; i++) { var h0 = S[Math.max(0, i - 1)].h, h1 = S[Math.min(S.length - 1, i + 1)].h, dh = Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0)); S[i].k = dh / Math.max(1, (S[Math.min(S.length - 1, i + 1)].s - S[Math.max(0, i - 1)].s)); }
  return { seg: S, len: acc }; }
function bkAt(T, s) { var S = T.seg, lo = 0, hi = S.length - 1; s = Math.max(0, Math.min(T.len - 0.01, s)); while (lo < hi) { var m = (lo + hi + 1) >> 1; if (S[m].s <= s) lo = m; else hi = m - 1; }
  var g = S[lo], t = s - g.s; return { x: g.x + Math.cos(g.h) * t, y: g.y + Math.sin(g.h) * t, h: g.h, k: g.k }; }
function bkDir(h) { var c = Math.cos(h), s = Math.sin(h); return Math.abs(c) > Math.abs(s) ? (c > 0 ? 2 : 1) : (s > 0 ? 0 : 3); }

/* ---------- input: one floating stick on the chase layer, plus keys ---------- */
function bkInput(B) { var I = B.in = { x: 0, y: 0, on: false, tap: 0, hop: 0, k: {} }, el = B.el;
  var down = function (e) { if (B.lock || I.id != null) return; I.id = e.pointerId; I.sx = I.px = e.clientX; I.sy = I.py = e.clientY; I.t = performance.now(); I.on = true; I.hist = [[I.t, e.clientX, e.clientY]];
      B.ring.style.transform = 'translate(' + (e.clientX - 48) + 'px,' + (e.clientY - 48) + 'px)'; B.ring.classList.add('on'); B.nub.style.transform = 'translate(0,0)'; try { el.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); },
    move = function (e) { if (e.pointerId !== I.id) return; I.px = e.clientX; I.py = e.clientY; var dx = I.px - I.sx, dy = I.py - I.sy, m = Math.hypot(dx, dy), R = 44;
      if (m > R) { dx *= R / m; dy *= R / m; } I.x = dx / R; I.y = dy / R; B.nub.style.transform = 'translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px)';
      var t = performance.now(); I.hist.push([t, e.clientX, e.clientY]); while (I.hist.length > 2 && t - I.hist[0][0] > 160) I.hist.shift();
      var h0 = I.hist[0], vy = (e.clientY - h0[2]) / Math.max(16, t - h0[0]); if (vy < -1.1 && e.clientY - h0[2] < -46 && !I.flick) { I.flick = 1; I.hop++; } },
    up = function (e) { if (e.pointerId !== I.id) return; var dt = performance.now() - I.t, dx = I.px - I.sx, dy = I.py - I.sy;
      if (!I.flick && dt < 260 && Math.hypot(dx, dy) < 34) I.tap++; I.id = null; I.on = false; I.flick = 0; I.x = I.y = 0; B.ring.classList.remove('on'); };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  /* the game's INPUT layer swallows keydown (stopImmediatePropagation) before a plain listener runs: take keys through its keyHook (restored on close); keyup is not swallowed */
  B.kd = function (e) { var k = e.key; if (!/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|w|a|s|d|W|A|S|D| )$/.test(k)) return false; if (!I.k[k] && (k === 'ArrowUp' || k === 'w' || k === 'W')) I.tap++; if (!I.k[k] && k === ' ') I.hop++; I.k[k] = 1; return true; };
  B.ku = function (e) { delete I.k[e.key]; }; B.hookPrev = root.INPUT ? root.INPUT.keyHook : null; if (root.INPUT) root.INPUT.keyHook = B.kd; window.addEventListener('keyup', B.ku, true); }
/* the stick in the rider's frame: f = along the way they are riding (the screen direction of travel), l = across it (screen right of travel = +) */
function bkRead(B, hx, hy) { var I = B.in, K = I.k, x = I.x, y = I.y;
  if (B.bot) { var o = B.bot(B); x = o.x; y = o.y; if (o.tap) I.tap++; if (o.hop) I.hop++; }
  else if (!I.on) { var kf = (K.ArrowUp || K.w || K.W ? 1 : 0) - (K.ArrowDown || K.s || K.S ? 1 : 0), kl = (K.ArrowRight || K.d || K.D ? 1 : 0) - (K.ArrowLeft || K.a || K.A ? 1 : 0); if (kf || kl) return { f: kf, l: kl, x: 0, y: 0, key: 1 }; } /* keys steer like a car: Left / Right = the rider's left / right */
  var f = x * hx + y * hy, l = x * -hy + y * hx; return { f: f, l: l, x: x, y: y }; }

/* test / review autopilots: 'pro' (strokes + shortcuts + hops), 'mid' (holds + shortcuts + hops), 'slow' (holds, no shortcuts, no hops) */
function bkHazards() { var a = BK_OBS.slice(), DZ = root.FFF_DISTRICT; if (DZ && DZ.npcs) DZ.npcs.forEach(function (n) { if (!n.solid || n.gone) return; a.push({ k: 'ped', s0: n.s - 14, s1: n.s + 14, d0: n.d - 16, d1: n.d + 16, tall: 1, clip: 1 }); }); return a; }
/* Aoi rides 62 behind: she is in the air a beat after Ryo (his hop, delayed by the gap / speed) */
/* Aoi follows Ryo's line: she is where he was 62 behind, 34 across (so a thing he swerved round, she swerves round too) */
function bkAd(B) { var h = B.dh, dl = B.d, ts = B.s - 62; if (h && h.length) { dl = h[0][1]; for (var q = h.length - 1; q >= 0; q--) if (h[q][0] <= ts) { dl = h[q][1]; break; } } return dl + (dl > 80 ? -34 : 34); }
function bkDh(B) { var h = B.dh || (B.dh = []), L = h[h.length - 1]; if (L && B.s < L[0] - 1) h.length = 0; L = h[h.length - 1]; if (!L || B.s - L[0] >= 2) h.push([B.s, B.d]); else L[1] = B.d; while (h.length > 2 && h[1][0] < B.s - 120) h.shift(); }
function bkAz(B) { var zh = B.zh; if (!zh || !zh.length) return 0; var tt = B.t - 62 / Math.max(80, B.v), z = 0; for (var q = zh.length - 1; q >= 0; q--) if (zh[q][0] <= tt) { z = zh[q][1]; break; } return z; }
function bkHit(B, k, o, opt) {
  opt = opt || {};
  if (B.stumble > 0 || B.stun > 0 || (B.goWait > 0 && !opt.hold)) return;
  var cls = bkClass(k), v = B.v, hold = !!opt.hold, tips = { ped: 'Watch the people!', crates: 'Crates in the road.', boxes: 'Crates in the road.', cones: 'Mind the cones!', van: 'The tofu seller\u2019s van.', car: 'Watch the cars!', kei: 'Mind the parked truck!', mama_side: 'Watch the bicycle!', cart_d: 'Mind the cart!', bike_d: 'Watch the bikes!', bikes: 'Watch the bikes!', parked: 'Mind the parked cars!', taxis: 'Mind the taxis!', kiosk: 'Mind the kiosk!', vend: 'Mind the vending machine!', tourou: 'Mind the stone lantern!', wagon: 'Mind the wagon!', clock: 'Watch the clock post!', puddle: 'A puddle.', bump: 'A bump in the road.', rails: 'The crossing rails.', arm: 'The arms are down. A freight thunders through.', bollard: 'Mind the bollard!', wall: 'The wall!' };
  /* surface (puddle, bump, rails): roll over \u2014 a light jolt when slow, a wobble when faster. soft never throws you. solid at speed does. */
  var tier = cls === 'surface' ? (v < BK_T1 ? 0 : 2) : cls === 'soft' ? (v < BK_T1 ? 1 : 2) : (v < BK_T1 ? 1 : (v < BK_T3 ? 2 : 3));
  var who = opt.who ? 1 : 0, SB = who ? 62 : 0; /* Aoi rides 62 behind Ryo: she stops short of it by her own length */
  B.hitTier = tier; B.hitKind = k; B.hitWho = who;
  if (!opt.noTip && tips[k] && tier > 0) bkTip(B, tips[k]);
  if (tier === 0) { B.v *= 0.62; ev('world:bike:jolt:' + k); AU.play('step_concrete', { gain: 0.35 }); return 0; }
  if (tier === 1) {
    /* slow / early brake: the upright stop (94b1e5ab pose), a short plant, stopped short of a solid thing */
    B.v = 0; B.stopped = 1; B.goWait = 0.4; ev('world:bike:stop:' + k);
    if (!hold && o && o.s0 != null && B.s - B.sA > o.s0 - 72 + SB) B.s = B.sA + o.s0 - 72 + SB; /* a clear gap in front of the thing: no overlap */
    return 1;
  }
  var T = tier === 3 ? BK_CRASH : BK_WOBBLE;
  B.stumble = B.stumbleT = T; B.stumbleWho = who; B.stun = T; B.v = 0;
  if (tier === 3) { B.crash = (B.crash | 0) + 1; ev('world:bike:crash:' + k); ev('world:bike:stumble'); AU.play('hit_b', { gain: 0.55 }); }
  else { ev('world:bike:wobble:' + k); ev('world:bike:stumble'); AU.play('hit_b', { gain: 0.4 }); }
  ev('world:bike:clip:' + k);
  if (typeof wShake === 'function') wShake();
  /* wobble / crash: stand just past the thing so the recovery reads and they are not buried in it (hold stays put \u2014 crossing arms, the red light) */
  if (tier >= 2 && cls !== 'surface') { /* the scooter stops dead at the thing (a little bounce back); a crash throws the rider forward, away from the other rider, and the scooter falls on its side */
    if (!hold && o && o.s0 != null) B.s = B.sA + Math.min(B.s - B.sA, o.s0 - 30 + SB);
    var ad0 = bkAd(B), vd = who ? ad0 : B.d, ots = who ? B.d : ad0, ts = vd >= ots ? 1 : -1; B.cTgt = null;
    if (tier === 3) B.cr = { s: B.s - B.sA - SB, d: vd, ts: ts, who: who };
    if (!hold && o && o.d0 != null && o.d1 - o.d0 < 130) { var mid0 = (o.d0 + o.d1) / 2, hw0 = (o.d1 - o.d0) / 2, fs = Math.abs(vd - mid0) < 1 ? ts : (vd >= mid0 ? 1 : -1), td = mid0 + fs * (hw0 + 24); B.cTgt = who ? td - (ad0 - B.d) : td; B.cT0 = tier === 3 ? 0.84 : 0.4; }
    var DZc = root.FFF_DISTRICT; if (tier === 3 && (k === 'crates' || k === 'boxes') && o && DZc && DZc.up) { var bu = null, bd = 60; DZc.up.forEach(function (u) { if (u.k !== 'crates') return; var dd = Math.abs(u.s - (o.s0 + o.s1) / 2) + Math.abs(u.d - (o.d0 + o.d1) / 2); if (dd < bd) { bd = dd; bu = u; } }); if (bu) bu.fx = { t0: B.t, sx: -ts }; } }
  return tier;
}
function bkClip(B, k, o) { return bkHit(B, k, o); }
function bkBot(mode) { var tapT = 0, pro = mode === 'pro', sc = mode !== 'slow', hp = mode !== 'slow';

  return function (B) { var inA = B.ph === 'A', s = B.s - B.sA, tgt = 0, P = inA ? bkAt(B.A, B.s) : null, hx = inA ? Math.cos(P.h) : 0, hy = inA ? Math.sin(P.h) : -1, o = { tap: 0, hop: 0 }, DZ = root.FFF_DISTRICT;
    if (!inA && DZ && DZ.beats) { var SP = DZ.shrine, LT = DZ.lot, RD = DZ.road, E = DZ.edges(s);
      if (sc && SP && s > SP.s0 - 260 && s < SP.s1 - 60) tgt = (SP.d - DZ.half.lane) / 2; else if (sc && LT && s > LT.s0 - 260 && s < RD.s0 - 30) tgt = DZ.half.arcade + 44;
      else if (pro && DZ.bypass && s > DZ.bypass.s0 - 320 && s < DZ.bypass.s1 - 40) tgt = (DZ.bypass.d - DZ.half.viaduct) / 2;
      /* steer round the tall things ahead (the side with more room, nearer the current line) */
      for (var q = 0; q < 3; q++) { var hit = null, HZ = bkHazards(); HZ.forEach(function (o2) { if (!o2.tall && !(o2.low && !hp && !o2.soft) && !o2.clip) return; if (o2.low && hp && !o2.tall) return; /* low things are hopped (Aoi follows Ryo's hop a beat later) */ var ah = o2.s0 - s; var ta = tgt + (tgt > 80 ? -34 : 34); if ((s < o2.s1 + 16 && ah < B.v * 1.25 + 140 && ((tgt + 18 > o2.d0 && tgt - 18 < o2.d1) || (ah < B.v * 0.45 + 40 && Math.min(B.d, tgt) - 18 < o2.d1 && Math.max(B.d, tgt) + 18 > o2.d0))) || (s - 62 < o2.s1 + 16 && ah + 62 < B.v * 1.25 + 140 && ta + 22 > o2.d0 && ta - 22 < o2.d1) || (s - 62 < o2.s1 + 16 && ah + 62 < B.v * 0.45 + 40 + 62 && Math.min(ta, B.d + (B.d > 80 ? -34 : 34)) - 22 < o2.d1 && Math.max(ta, B.d + (B.d > 80 ? -34 : 34)) + 22 > o2.d0)) hit = o2; });
        if (B.bus && B.bus.v === 0) { var bo = B.bus, ah2 = bo.s - s; if (ah2 > -12 && ah2 < B.v * 0.9 + 90 && tgt + 18 > bo.d - 36 && tgt - 18 < bo.d + 36) hit = { d0: bo.d - 36, d1: bo.d + 36 }; }
        if (!hit) break; var l = hit.d0 - 26 - (tgt > 80 ? 0 : 34), r = hit.d1 + 26 + (hit.d1 + 26 > 80 ? 34 : 0), okL = l > E.lo + 14 && !(!sc && SP && s > SP.s0 - 200 && s < SP.s1 && l < (SP.d + DZ.half.lane) / 2 + 26) /* a bot that skips shortcuts never dodges into the shrine path */, okR = r < E.hi - 14; tgt = okL && (!okR || Math.abs(l - B.d) <= Math.abs(r - B.d)) ? l : r; }
      if (hp) bkHazards().forEach(function (q2) { if (!q2.low) return; var ah = q2.s0 - s; var ad2 = bkAd(B), am = (q2.s0 + q2.s1) / 2 - s; /* start the hop so its high part is centred on the thing */ if (B.hop <= 0 && am > -5 && am < B.v * 0.28 + 6 && s < q2.s1 && ((B.d + 12 > q2.d0 && B.d - 12 < q2.d1) || (ad2 + 12 > q2.d0 && ad2 - 12 < q2.d1))) o.hop = 1; }); }
    var st = BK.steer * (0.45 + 0.55 * Math.min(1, B.v / 200)), l2 = (tgt - B.d) / 22 - (inA ? B.v * B.v * P.k * 0.62 / st : 0); l2 = Math.max(-1, Math.min(1, l2));
    if (pro) { tapT -= 1 / 60; if (tapT <= 0 && B.v < BK.vMax - 8) { tapT = 0.22; o.tap = 1; } }
    var f = 1; o.x = f * hx + l2 * -hy; o.y = f * hy + l2 * hx; return o; }; }
/* ---------- the chase ---------- */
function bikeChaseOld(done, opt) { opt = opt || {}; if (W.bike) return; ev('world:bike:start'); if (opt.handoff) sotaChaseMusic(); /* W2B-MUSIC */ bkClearHaz(); if (root.FFF_DISTRICT && root.FFF_DISTRICT.preload) root.FFF_DISTRICT.preload('world/'); /* perf40 */
  if (root.__chPrep) root.__chPrep(opt); /* CHH: start at the scooter pickup */
  var B = W.bike = { t: opt.t0 || 0, s: opt.s0 || 0, d: 0, v: 0, z: 0, hop: 0, stun: 0, stumble: 0, goWait: 0, hitTier: 0, hitWho: 0, ph: (opt.s0 || 0) >= 1 ? 'B' : 'A', A: bkPath(opt.path || BK.A), done: done, cross: null, bus: null, red: null, log: [], seen: {}, botMode: typeof opt.bot === 'string' ? opt.bot : (root.FFF_BIKE_BOT || ''), bot: opt.bot ? (typeof opt.bot === 'string' ? bkBot(opt.bot) : opt.bot) : root.FFF_BIKE_BOT ? bkBot(root.FFF_BIKE_BOT) : null };
  B.home = [[W.ryo.x, W.ryo.y, W.ryo.dir], [W.aoi.x, W.aoi.y, W.aoi.dir]]; B.sA = B.A.len; if (B.s >= 1) B.s = B.sA + Math.max(0, B.s);
  W.dlg = true; W.cut = true; sLock(1, 'bike'); W.path = []; W.arrive = null; B.pan = W.pan; W.pan = null; W.camFocus = null; if (typeof sotaCamEnd === 'function') sotaCamEnd(); /* the shrine's held camera lets go; the map camera follows Ryo */
  var go = function () { if (typeof sotaRackEnd === 'function') sotaRackEnd(); /* t3641u: the rack's overlay riders hand over to the chase */ bkBuild(B); bkInput(B); bkPlace(B, 0); B.last = performance.now(); B.raf = requestAnimationFrame(function f(now) { if (W.bike !== B) return; bkTick(B, now); if (W.bike === B && !B.end) B.raf = requestAnimationFrame(f); }); };
  if (opt.quick) { go(); return B; }
  if (opt.handoff) { /* t3641u: the sota ending already played the lines + the take-out ('The 5:00 to Ch\u016b\u014d. Eight minutes.' / 'Then we ride.'): straight to the tip and the ride */
    W.dlg = true; helpTip('bike', { t: bkTod().title, h: '<p><b>Push ahead</b> to open the throttle, <b>tilt</b> to steer, <b>let go</b> to coast, <b>pull back</b> to brake.</p><p><b>Tap ahead</b> for a burst of speed. <b>Swipe up</b> to hop.</p>' }); go(); return B; }
  scene(null, [['', '<p class="dim">Two motor scooters stand chained together in the Gate Plaza lot, keys in. Aoi cuts the cable with one strike.</p>'],
    ['aoi', 'The station\u2019s past the Front Gate. Eight minutes.'], ['ryo', 'Then we go.']], function () {
    W.dlg = true; helpTip('bike', { t: bkTod().title, h: '<p><b>Push ahead</b> to open the throttle, <b>tilt</b> to steer, <b>let go</b> to coast, <b>pull back</b> to brake.</p><p><b>Tap ahead</b> for a burst of speed. <b>Swipe up</b> to hop.</p>' });
    go(); });
  return B; }
function bkBuild(B) { var e = B.el = document.createElement('div'); e.id = 'bkui'; e.innerHTML = '<canvas class="town"></canvas><div class="riders"></div><canvas class="over"></canvas><div class="hud"><b class="clk">' + bkClock({ t: 0 }) + '</b><em>' + bkTod().tag + '</em><div class="bar"><i class="me"></i><u style="left:' + (BK.A.length && (100 * B.sA / (B.sA + BK.plat))).toFixed(1) + '%"></u><u style="left:' + (100 * (B.sA + 4200) / (B.sA + BK.plat)).toFixed(1) + '%"></u><u class="g" style="left:' + (100 * (B.sA + BK.gate) / (B.sA + BK.plat)).toFixed(1) + '%"></u></div></div><div class="tip"></div><div class="ring"><i></i></div>';
  document.body.appendChild(e); B.cv = e.querySelector('canvas'); B.ring = e.querySelector('.ring'); B.nub = B.ring.querySelector('i'); B.clk = e.querySelector('.clk'); B.me = e.querySelector('.me'); B.tipE = e.querySelector('.tip');
  B.rd = e.querySelector('.riders'); new Image().src = BKS.src;
  B.tipQ = B.s > 1 ? [] : [[0.4, 'Push ahead to kick along'], [5, 'Tilt to steer through the corners'], [11, 'Let go to coast \u00b7 pull back to brake'], [17, 'Tap ahead for a harder push-off'], [23, 'Swipe up to hop curbs, rails and cones']];
  if (B.t > 0) B.tipQ.forEach(function (q) { q[0] += B.t; }); /* CHH: the clock starts later at the pickup, the tips keep their spacing */
  sotaSndEngine && bkEngine(0.35); }
function bkTip(B, t) { B.tipE.textContent = t; B.tipE.classList.remove('go'); void B.tipE.offsetWidth; B.tipE.classList.add('go'); }
/* Ban's motorcycle, far off: a low, filtered rumble (the shrine's engine voice, quieter) */
function bkEngine(vol) { var X = typeof sotaAC === 'function' && sotaAC(); ev('world:bike:snd:engine'); if (!X) return; var c = X.c, t = c.currentTime + 0.02, q = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), am = c.createGain(), dur = 2.6;
  q.type = 'sawtooth'; lp.type = 'lowpass'; lp.frequency.value = 260; lfo.frequency.value = 22; lg.gain.value = 0.4; am.gain.value = 0.6; lfo.connect(lg); lg.connect(am.gain); q.frequency.setValueAtTime(70, t); q.frequency.linearRampToValueAtTime(118, t + 1.4); q.frequency.linearRampToValueAtTime(96, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06 * vol * X.v, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); q.connect(lp); lp.connect(am); am.connect(g); g.connect(X.o); q.start(t); lfo.start(t); sotaNode(X, q, t + dur + 0.05); sotaNode(X, lfo, t + dur + 0.05); }
function bkClock(B) { var T = bkTod().t0, g = T[0] * 3600 + T[1] * 60 + Math.min(B.t, BK.dep) * (8 * 60 / BK.dep), h = Math.floor(g / 3600), m = Math.floor(g / 60) % 60, s = Math.floor(g) % 60;
  return ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + (h >= 12 ? ' PM' : ' AM'); }
function bkTick(B, now) { var dt = Math.min(0.05, Math.max(0, (now - B.last) / 1000)); B.last = now; if (B.end) return; if (!(B.clockLock || (B.stn && B.stn.ph === 'platform'))) B.t += dt;
  while (B.tipQ.length && B.t >= B.tipQ[0][0]) bkTip(B, B.tipQ.shift()[1]);
  if (B.stnLive && !B.end) { B.clk.textContent = bkClock(B); B.me.style.transform = 'translateX(100%)'; bkHook(B); return; }
  var inA = B.ph === 'A', P = inA ? bkAt(B.A, B.s) : null, hx = inA ? Math.cos(P.h) : 0, hy = inA ? Math.sin(P.h) : -1, I = B.in, r = bkRead(B, hx, hy);
  if (B.stumble > 0) B.stumble -= dt; B.stopped = 0; if (B.goWait > 0) { B.goWait -= dt; if (B.goWait > 0) { B.v = 0; B.stopped = 1; } }
  if (B.stun > 0) { B.stun -= dt; B.v = 0; I.tap = 0; I.hop = 0; if (B.cTgt != null) { var pp = 1 - Math.max(0, B.stun) / (B.stumbleT || BK_CRASH); if (pp > (B.cT0 || 0.84)) B.d += (B.cTgt - B.d) * Math.min(1, dt * (B.cT0 < 0.8 ? 4 : 9)); if (B.stun <= 0) { B.d = B.cTgt; B.cTgt = null; } } }
  else { if (B.goWait > 0) { B.v = 0; I.tap = 0; I.hop = 0; }
    else if (r.f > 0.3) { var tv = BK.vHold * Math.min(1, r.f); if (B.v < tv) B.v = Math.min(tv, B.v + BK.acc * dt); else if (B.v > BK.vHold) B.v = Math.max(BK.vHold, B.v - 26 * dt); }
    else if (r.f < -0.35) B.v = Math.max(0, B.v - BK.brake * dt * Math.min(1, -r.f)); else B.v = Math.max(0, B.v - BK.coast * dt);
    if (B.goWait > 0) { I.tap = 0; I.hop = 0; }
    else {
    if (I.tap) { B.v = Math.min(BK.vMax, Math.max(B.v, 120) + BK.vTap * I.tap); I.tap = 0; B.pedal = 0.25; var KT = B.kt || (B.kt = [null, null]); if (KT[0] == null || B.t - KT[0] > 0.5) KT[0] = B.t; ev('world:bike:tap'); }
    if (I.hop) { I.hop = 0; if (B.hop <= 0 && B.v > 40) { B.hop = BK.hopT; ev('world:bike:hop'); AU.play('whoosh_c', { gain: 0.35 }); } }
    }
    var st = BK.steer * (0.45 + 0.55 * Math.min(1, B.v / 200)); B.d += Math.max(-1, Math.min(1, r.l)) * st * dt; }
  if (B.hop > 0) { B.hop -= dt; B.z = Math.sin(Math.max(0, B.hop) / BK.hopT * Math.PI) * BK.hopH; } else B.z = 0;
  { var zh = B.zh || (B.zh = []); zh.push([B.t, B.z]); while (zh.length > 4 && zh[0][0] < B.t - 1.2) zh.shift(); }
  if (inA) { B.d += B.v * B.v * P.k * 0.62 * dt; var aw = BK.aW; if (Math.abs(B.d) > aw) { B.d = Math.sign(B.d) * aw; if (B.v > 120) { B.v -= 210 * dt; if (!B.scr) { B.scr = 1; ev('world:bike:scrape'); AU.play('step_concrete', { gain: 0.3 }); } } } else B.scr = 0; }
  else bkTown(B, dt);
  var ds = B.v * dt; B.s += ds; B.vSum = (B.vSum || 0) + ds;
  if (inA && B.s >= B.sA) { B.ph = 'B'; B.d *= 0.5; ev('world:bike:gate'); bkTip(B, 'Out the Front Gate'); bkEngine(0.5); }
  var ts = B.s - B.sA; if (!inA && !B.seen.moto && ts > 16380 && ts < 16880) { B.seen.moto = 1; bkTip(B, 'His motorcycle, dumped. The engine still ticks.'); AU.play('tick', { gain: 0.4 }); ev('world:bike:moto'); }
  if (!inA && !B.seen.cross && ts > 11000) { B.seen.cross = 1; bkEngine(0.3); }
  B.clk.textContent = bkClock(B); B.me.style.transform = 'translateX(' + (Math.min(1, B.s / (B.sA + BK.plat)) * 100).toFixed(1) + '%)';
  /* the station front: ditch the scooters, walk, ticket, gate choice, stairs, platform, all on the 5:00 clock */
  if (!inA && ts >= BK.front - 70 && !B.stnLive) { B.stnLive = 1; B.v = 0; ev('world:bike:ditch'); bkStartStation(B); return; }
  if (B.t >= BK.dep) { bkEnd(B, !inA && ts >= BK.gate ? 'gate' : 'road'); return; }
  bkPlace(B, dt); bkHook(B); }
/* the district's rules: its walkable edges (the shortcuts widen them), its obstacles, the ground crossing (bell -> arms -> a short freight), the tofu seller's
   van crawling up the lane (behind it you go no faster than it), the pedestrian light at the road past the arcade (red as they come up: on the crosswalk side you wait) */
function bkTown(B, dt) { bkDh(B); var s = B.s - B.sA, d = B.d, DZ = root.FFF_DISTRICT, E = DZ.edges(s), lo = E.lo, hi = E.hi, i, o;
  if (d < lo || d > hi) { B.d = Math.max(lo, Math.min(hi, d)); d = B.d; if (B.v > 100) B.v -= 160 * dt; }
  var CS = DZ.cross.s; if (!B.cross && s > CS - 1300) { B.cross = { t: B.t }; ev('world:bike:cross:bell'); AU.play('tick', { gain: 0.25 }); }
  var C = B.cross, ct = C ? B.t - C.t : -1, down = C && ct > 4.6 && ct < 10.4; if (C) { C.down = down; DZ.crossing.set(ct < 3.4 ? 'ring' : ct < 10.4 ? 'down' : ct < 12 ? 'up' : 'idle'); if (down && !C.rum) { C.rum = 1; DZ.rumble(); } }
  var onBypass = DZ.bypass && d < -DZ.half.viaduct - 16;
  if (down && !onBypass && s > CS - 170 && s < CS - 50) {
    B.s = B.sA + CS - 170;
    if (B.stun > 0 || B.stumble > 0) { /* the recovery plays at the line */ }
    else if (C.hit) { B.v = 0; B.stopped = 1; }
    else { C.hit = 1; if (!C.wait) { C.wait = 1; ev('world:bike:cross:wait'); bkTip(B, 'The arms are down. A freight thunders through.'); } bkHit(B, 'arm', { k: 'arm', s0: CS - 170, s1: CS - 50, d0: -400, d1: 400 }, { hold: 1, noTip: 1 }); }
  }
  if (DZ.bypass && s > DZ.bypass.s0 + 60 && s < DZ.bypass.s1 && d < -DZ.half.viaduct - 16 && !B.seen.bypass) { B.seen.bypass = 1; ev('world:bike:short3'); bkTip(B, 'Shortcut: around the crossing'); }
  /* the tofu seller's van: appears up the lane as they reach 1600; crawls to 3780, then pulls over to the right and stops to sell */
  var SP = DZ.shrine; if (!B.bus && s > 1600) { B.bus = { s: 2320, v: 120, d: 0 }; bkTofu(0.5); }
  var V = B.bus; if (V) { if (V.v) { V.s += V.v * dt; if (V.s > 3780) { V.v = 0; } } else V.d = Math.min(52, V.d + 60 * dt); if (V.v && !V.horn || V.v && B.t - V.horn > 3.4) { V.horn = B.t; if (Math.abs(V.s - s) < 900) bkTofu(Math.max(0.15, 1 - Math.abs(V.s - s) / 900)); }
    if (V.v && d > (SP ? (SP.d + DZ.half.lane) / 2 + 30 : -120) && s < V.s - 30 && s > V.s - 330) { if (B.v > V.v) B.v = V.v; if (!B.seen.bus) { B.seen.bus = 1; ev('world:bike:bus'); bkTip(B, 'The tofu seller\u2019s van. No room to pass.'); } }
    if (!V.v && s + 12 > V.s && s - 12 < V.s + 150 && d + 12 > V.d - 36 && d - 12 < V.d + 36 && !B.stun) { bkClip(B, 'van'); } }
  if (SP && s > SP.s0 + 100 && s < SP.s1 && d < (SP.d + DZ.half.lane) / 2 + 20 && !B.seen.alley) { B.seen.alley = 1; ev('world:bike:short1'); bkTip(B, 'Shortcut: the shrine path'); }
  /* the road past the arcade: the light turns red as they come up (5.2 s); on the crosswalk you wait; the lot side crosses where it likes (mind the cars) */
  var RD = DZ.road, LT = DZ.lot; if (!B.red && s > RD.s0 - 900) { B.red = { t: B.t }; DZ.signal.set('r'); } if (B.red && B.t - B.red.t > 5.2) DZ.signal.set('g');
  if (B.red && d < DZ.half.arcade + 18 && s > RD.s0 - 70 && s < RD.s0 - 10 && B.t - B.red.t < 5.2) {
    B.s = B.sA + RD.s0 - 70;
    if (B.stun > 0 || B.stumble > 0) { }
    else if (B.red.hit) { B.v = 0; B.stopped = 1; }
    else { B.red.hit = 1; if (!B.seen.red) { B.seen.red = 1; ev('world:bike:red'); bkTip(B, 'Red light. Cars on the road.'); } bkHit(B, 'car', { k: 'car', s0: RD.s0 - 70, s1: RD.s0 - 10, d0: -400, d1: 400 }, { hold: 1, noTip: 1 }); }
  }
  if (LT && s > LT.s0 + 100 && s < LT.s1 && d > DZ.half.arcade + 20 && !B.seen.park) { B.seen.park = 1; ev('world:bike:short2'); bkTip(B, 'Shortcut: across the parking lot'); }
  if (!B.stun && DZ.carAt(s, d)) { bkClip(B, 'car'); }
  var HZ = bkHazards();
  for (i = 0; i < HZ.length; i++) { o = HZ[i]; var mg = bkClass(o.k) !== 'surface' && B.v < BK_T1 ? 64 : 10; /* slow: they see it and stop with a gap; fast: they hit it */ if (s + mg < o.s0 || s - 10 > o.s1 || d + 12 * BK_RK < o.d0 || d - 12 * BK_RK > o.d1) continue;
    if (o.low && B.z > 6) continue; if (o.paid && s < o.s1 + 28) continue;
    if (B.stun > 0 || B.stumble > 0 || B.goWait > 0) break;
    /* already standing still against a thing: do not re-trigger a stop; surfaces may still jolt on a cooldown */
    if (B.v < 8 && bkClass(o.k) !== 'surface') continue;
    if (bkClass(o.k) === 'surface' && o.jolt && B.t - o.jolt < 1) continue;
    var t0 = B.t, tier = bkHit(B, o.k, o);
    if (tier === 0) { o.jolt = t0; continue; }
    o.paid = 1; break; }
  /* Aoi rides 62 behind and 34 across: a thing Ryo clears can still catch her (a slightly narrower box than Ryo's, so it is fair) */
  if (!B.stun && !B.stumble && !B.goWait) { var s2 = s - 62, d2 = bkAd(B);
    for (i = 0; i < HZ.length; i++) { o = HZ[i]; var mg2 = bkClass(o.k) !== 'surface' && B.v < BK_T1 ? 64 : 10; if (s2 + mg2 < o.s0 || s2 - 10 > o.s1 || d2 + 4 * BK_RK < o.d0 || d2 - 4 * BK_RK > o.d1) continue;
      if (o.low && bkAz(B) > 6) continue; if (o.paid && s2 < o.s1 + 28) continue; var ac = bkClass(o.k);
      if (B.v < 8 && ac !== 'surface') continue; if (ac === 'surface' && o.jolt && B.t - o.jolt < 1) continue;
      var tr2 = bkHit(B, o.k, o, { who: 1 }); if (tr2 === 0) { o.jolt = B.t; continue; } o.paid = 1; break; } } }
/* the tofu seller's horn (the two-note 'to-fu' brass toot of the 1990s vans), quiet, by distance */
function bkTofu(vol) { var X = typeof sotaAC === 'function' && sotaAC(); ev('world:bike:snd:tofu'); if (!X) return; var c = X.c, t = c.currentTime + 0.02;
  [[587, 0, 0.42], [523, 0.46, 0.7]].forEach(function (n) { var q = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain(); q.type = 'sawtooth'; q.frequency.setValueAtTime(n[0], t + n[1]); lp.type = 'lowpass'; lp.frequency.value = 1400;
    g.gain.setValueAtTime(0.0001, t + n[1]); g.gain.exponentialRampToValueAtTime(0.03 * vol * X.v, t + n[1] + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + n[2]); q.connect(lp); lp.connect(g); g.connect(X.o); q.start(t + n[1]); sotaNode(X, q, t + n[1] + n[2] + 0.05); }); }
function bkPlace(B, dt) { var r = W.ryo, a = W.aoi, bob = B.z;
  if (B.ph === 'A') { var P = bkAt(B.A, B.s), nx = -Math.sin(P.h), ny = Math.cos(P.h), Q = bkAt(B.A, B.s - 64), qx = -Math.sin(Q.h), qy = Math.cos(Q.h);
    r.x = P.x + nx * B.d; r.y = P.y + ny * B.d; r.dir = bkDir(P.h); B.ad = (B.ad == null ? 26 : B.ad) + ((B.d + 26 > BK.aW ? B.d - 26 : B.d + 26) - (B.ad == null ? 26 : B.ad)) * Math.min(1, dt * 3);
    a.x = Q.x + qx * B.ad; a.y = Q.y + qy * B.ad; a.dir = bkDir(Q.h); r.moving = a.moving = false; r.fr = a.fr = 1;
    place(r, bob); place(a, B.az || 0); var vr = bkView(Math.cos(P.h), Math.sin(P.h)), va = bkView(Math.cos(Q.h), Math.sin(Q.h)); B.vw = [vr[0] + (vr[1] ? 'L' : ''), va[0] + (va[1] ? 'L' : '')];
    bkMount(r.el, 'ryo', vr[0], vr[1], bkFrame(B, 0)); bkMount(a.el, 'aoi', va[0], va[1], bkFrame(B, 1)); camera(); if (B.cv.classList.contains('on')) bkTownOff(B); bkPrep(B); return; }
  if (!B.cv.classList.contains('on')) bkTownOn(B); bkDraw(B, dt); }
/* ---------- the town view ---------- */
/* the town canvases' resolution (device px per css px): 2 by default; bkGov drops it to 1.5 once if the device can't hold ~44 fps at 2 (dynamic resolution) */
function bkSize(B, D) { var cv = B.cv; cv.width = Math.round(innerWidth * D); cv.height = Math.round(innerHeight * D); cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; B.D = D;
  var ov = B.el.querySelector('canvas.over'); if (ov) { ov.width = cv.width; ov.height = cv.height; ov.style.width = cv.style.width; ov.style.height = cv.style.height; } }
function bkGov(B) { if (B.lowR || B.ph !== 'B' || B.D <= 1.5) return; var t = performance.now(), G = B.gov; if (!G || t - G.last > 250) { B.gov = { t0: t, last: t, n: 0, w: G ? G.w : 0 }; return; } G.last = t; G.n++;
  if (t - G.t0 < 2000) return; var fps = G.n * 1000 / (t - G.t0); G.w++; B.gov = { t0: t, last: t, n: 0, w: G.w }; if (G.w > 1 && fps < 44) { B.lowR = 1; bkSize(B, 1.5); } }
function bkDzInit(B) { var DZ = root.FFF_DISTRICT; if (DZ && !B.dz) { B.dz = 1; DZ.init({ base: 'world/', beats: BK.beats, tod: BK_CFG.TOD, clock: bkTod().clock, station: bkStn(), audio: function () { return typeof sotaAC === 'function' && sotaAC(); } });
    BK_OBS = BK_OWN.concat(DZ.obstacles()); bkClearHaz(); if (root.FFF_BIKE) root.FFF_BIKE.OBS = BK_OBS; } }
/* perf40 (4x >= 40 fps; the town-on frame was a 450-680 ms stall at 4x: atlas decodes + 8 strip bakes in one frame): while they ride the school map,
   once the atlases are decoded off-thread (DZ.preload, started in bikeChase) the district is set up and the strips the town opens on are baked, one per frame. */
function bkPrep(B) { var DZ = root.FFF_DISTRICT; if (B.prepDone || !DZ || !DZ.preReady) return; if (!B.dz) { if (DZ.preReady()) bkDzInit(B); return; }
  var S = Math.max(0.62, Math.min(1.25, innerWidth / 440, innerHeight / 760)); if (DZ.prebake({ S: S, D: Math.min(2, devicePixelRatio || 1), vw: innerWidth, vh: innerHeight, ry: innerHeight * 0.7, s0: 0, cx: 0 })) B.prepDone = 1; }
function bkTownOn(B) { var cv = B.cv; bkSize(B, Math.min(2, devicePixelRatio || 1)); B.g = cv.getContext('2d', { alpha: false });
  var ov = B.el.querySelector('canvas.over'); if (ov) { ov.classList.add('on'); B.g2 = ov.getContext('2d'); }
  cv.classList.add('on'); B.el.classList.add('town'); document.body.classList.add('bktown'); /* the map under the opaque town canvas is not painted while the town runs (perf) */ B.S = Math.max(0.62, Math.min(1.25, innerWidth / 440, innerHeight / 760));
  bkDzInit(B);
  B.rs = [W.ryo, W.aoi].map(function (s, i) { var e = document.createElement('div'), w = SPW * B.S * BK_RK, h = SPH * B.S * BK_RK, sh = (i ? 'aoi' : 'ryo') + '_walk'; e.className = 'bkr'; e.style.width = w + 'px'; e.style.height = h + 'px'; bkMount(e, i ? 'aoi' : 'ryo', 'up', 0, 0, B.S * BK_RK); B.rd.appendChild(e); return e; });
  ev('world:bike:town'); }
function bkTownOff(B) { B.cv.classList.remove('on'); var ov = B.el.querySelector('canvas.over'); if (ov) ov.classList.remove('on'); B.el.classList.remove('town'); (B.rs || []).forEach(function (e) { e.remove(); }); B.rs = null; }
function bkH(n) { n = (n * 2654435761) >>> 0; n ^= n >>> 15; n = (n * 2246822519) >>> 0; return ((n ^ (n >>> 13)) >>> 0) / 4294967296; }
/* a kick scooter on its side seen from above: deck with grip tape, two wheels (the rider's colour), stem and T-bar; a = how far it has fallen (rad, +right) */
function bkScooterDown(g, x, y, u, a, col) { u *= 0.85; g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, 3 * u, 44 * u, 9 * u, 0, 0, 7); g.fill(); g.rotate(a); g.lineCap = 'round';
  g.strokeStyle = '#1d1b24'; g.lineWidth = 7 * u; g.beginPath(); g.moveTo(0, -30 * u); g.lineTo(0, -72 * u); g.moveTo(-17 * u, -72 * u); g.lineTo(17 * u, -72 * u); g.stroke();
  g.strokeStyle = '#c4c8d2'; g.lineWidth = 3.6 * u; g.stroke();
  g.fillStyle = '#1d1b24'; g.fillRect(-6.5 * u, -33 * u, 13 * u, 66 * u); g.fillStyle = '#c4c8d2'; g.fillRect(-4.8 * u, -31 * u, 9.6 * u, 62 * u); g.fillStyle = '#2e2e36'; g.fillRect(-3.4 * u, -26 * u, 6.8 * u, 42 * u);
  [-30, 30].forEach(function (wy) { g.fillStyle = '#1d1b24'; g.beginPath(); g.arc(0, wy * u, 9 * u, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(0, wy * u, 6.8 * u, 0, 7); g.fill(); g.fillStyle = '#c4c8d2'; g.beginPath(); g.arc(0, wy * u, 2.4 * u, 0, 7); g.fill(); });
  g.restore(); }
function bkDraw(B, dt, endS) { if (endS == null) bkGov(B); var g = B.g, D = B.D, vw = innerWidth, vh = innerHeight, S = B.S, s0 = endS != null ? endS : B.s - B.sA, ry = vh * 0.7, DZ = root.FFF_DISTRICT, live = DZ && DZ.beats;
  B.cx = (B.cx || 0) + ((Math.max(-120, Math.min(120, B.d * 0.6))) - (B.cx || 0)) * 0.08; var cx = B.cx, X = function (d) { return (vw / 2 + (d - cx) * S) * D; }, Y = function (s) { return (ry - (s - s0) * S) * D; }, sTop = s0 + ry / S + 40, sBot = s0 - (vh - ry) / S - 40, u = S * D;
  var ad = bkAd(B), V = B.V || (B.V = { riders: [{}, {}] }); V.g = g; V.D = D; V.vw = vw; V.vh = vh; V.S = S; V.cx = cx; V.s0 = s0; V.ry = ry; V.t = B.t; V.dt = dt; V.splitOver = !!B.g2;
  V.riders[0].s = s0; V.riders[0].d = B.d; V.riders[0].v = B.v; V.riders[1].s = s0 - 62; V.riders[1].d = ad; V.riders[1].v = B.v;
  if (live) DZ.draw(V, 'ground'); else { g.fillStyle = '#34363d'; g.fillRect(0, 0, vw * D, vh * D); }
  /* the chase's own things: cones / a box stack, the tofu van, the freight on the crossing, Ban's motorcycle */
  BK_OWN.forEach(function (o) { if (o.s1 < sBot || o.s0 > sTop) return; var y = Y((o.s0 + o.s1) / 2);
    if (o.k === 'cones') { for (var c = o.d0 + 10; c < o.d1; c += 28) { g.fillStyle = '#1d1b24'; g.beginPath(); g.arc(X(c), y, 10 * u, 0, 7); g.fill(); g.fillStyle = '#ff7a2a'; g.beginPath(); g.arc(X(c), y, 8 * u, 0, 7); g.fill(); g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(X(c), y, 3.4 * u, 0, 7); g.fill(); } }
    else if (o.k === 'bump') { var x0 = X(o.d0), bw = (o.d1 - o.d0) * u, bh = (o.s1 - o.s0) * u, y1 = Y(o.s1); g.fillStyle = '#2a2c34'; g.fillRect(x0, y1, bw, bh); g.fillStyle = 'rgba(232,228,214,.4)'; g.fillRect(x0, y1, bw, 3 * u); g.fillRect(x0, y1 + bh - 3 * u, bw, 3 * u); g.fillStyle = 'rgba(29,27,36,.35)'; g.fillRect(x0 + 4 * u, y1 + bh * 0.35, bw - 8 * u, 3 * u); }
    else { for (var b2 = o.d0 + 4; b2 < o.d1 - 20; b2 += 34) { g.fillStyle = '#1d1b24'; g.fillRect(X(b2) - u, y - 15 * u, 32 * u, 30 * u); g.fillStyle = '#c8a070'; g.fillRect(X(b2), y - 14 * u, 30 * u, 28 * u); g.fillStyle = '#a8804a'; g.fillRect(X(b2 + 13), y - 14 * u, 4 * u, 28 * u); } } });
  if (B.bus && B.bus.s > sBot - 200 && B.bus.s < sTop + 50) { var bs = B.bus.s, bd = B.bus.d; bkVeh(g, X, Y, S, D, bd - 36, bd + 36, bs, bs + 150, '#e9e6dc', null);
    g.fillStyle = '#f2efe6'; g.fillRect(X(bd - 26), Y(bs + 96), 52 * u, 22 * u); g.strokeStyle = '#1d1b24'; g.lineWidth = 2 * u; g.strokeRect(X(bd - 26), Y(bs + 96), 52 * u, 22 * u); g.fillStyle = '#2f5aa8'; g.font = 'bold ' + Math.round(13 * u) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('\u3068\u3046\u3075', X(bd), Y(bs + 79)); g.textAlign = 'left'; }
  if (live && B.cross && B.cross.down) { var CS = DZ.cross.s, fx = ((B.t - B.cross.t - 4.6) / 5.8) * 1400 - 900; g.fillStyle = '#1d1b24'; g.fillRect(X(fx) - 2 * u, Y(CS + 28) - 2 * u, 900 * u + 4 * u, 56 * u + 4 * u);
    for (var w = 0; w < 6; w++) { g.fillStyle = w % 3 === 0 ? '#3f4a5a' : '#6a4a3a'; g.fillRect(X(fx + w * 150), Y(CS + 28), 144 * u, 56 * u); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X(fx + w * 150), Y(CS + 6), 144 * u, 8 * u); } }
  if (live && s0 > 16300 && s0 < 18200) { g.save(); g.translate(X(-150), Y(16720)); g.rotate(0.5); g.fillStyle = '#1d1b24'; g.fillRect(-36 * u, -10 * u, 72 * u, 20 * u); g.fillStyle = '#7a1f22'; g.fillRect(-22 * u, -7 * u, 32 * u, 14 * u); g.fillStyle = '#26272c'; g.beginPath(); g.arc(-31 * u, 0, 12 * u, 0, 7); g.arc(31 * u, 0, 12 * u, 0, 7); g.fill(); g.fillStyle = '#c8ccd8'; g.fillRect(14 * u, -9 * u, 6 * u, 18 * u); g.restore(); }
  /* the riders */
  if (B.rs) { var rx = vw / 2 + (B.d - cx) * S, rY = ry - B.z * S, ax = vw / 2 + (ad - cx) * S, aY = ry + 62 * S - bkAz(B) * S;
    /* a hit: the victim (Ryo = 0, Aoi = 1) goes down on crash (82 deg, thrown to the side, then gets up); the other rider swerves round them on wobble / crash */
    var vic = B.hitWho | 0, hot = (B.hitTier === 3 || B.hitTier === 2) && B.stun > 0, p = hot ? 1 - B.stun / (B.stumbleT || BK_CRASH) : 0, tr = ['', ''], sw = [0, 0], swF = [0, 0];
    var cr3 = B.hitTier === 3 && B.stun > 0 && B.cr, cp = ['', ''];
    if (cr3) { /* crash: thrown forward and a little away from the other rider, lands prone (foreshortened), gets up, walks back, picks the scooter up */
      var ts = B.cr.ts, LX = ts * 38 * S, LY = -22 * S, VX = 0, VY = 0, SY = 1, RT = 0, u3, e3, LR = ts * 62, LS = 0.82;
      if (p < 0.07) { u3 = p / 0.07; e3 = 1 - (1 - u3) * (1 - u3); VX = LX * e3; VY = LY * e3 - Math.sin(Math.PI * u3) * 22 * S; SY = 1 - (1 - LS) * e3; RT = LR * e3; }
      else if (p < 0.5) { VX = LX; VY = LY; SY = LS; RT = LR; }
      else if (p < 0.62) { u3 = (p - 0.5) / 0.12; VX = LX; VY = LY; SY = LS + (1 - LS) * u3; RT = LR * (1 - u3 * u3); }
      else if (p < 0.84) { u3 = (p - 0.62) / 0.22; VX = LX * (1 - u3); VY = LY * (1 - u3) - Math.abs(Math.sin(B.t * 9)) * 2 * S; }
      if (p < 0.84) cp[vic] = 'inset(0 0 15% 0)'; /* the rider alone: the scooter is down on the ground */
      B.rs[vic].style.transformOrigin = '50% 100%'; tr[vic] = ' translate(' + VX.toFixed(1) + 'px,' + VY.toFixed(1) + 'px) rotate(' + RT.toFixed(1) + 'deg) scale(1,' + SY.toFixed(3) + ')';
      if (p < 0.84) { var qs = Math.min(1, p / 0.08), qe = 1 - (1 - qs) * (1 - qs); bkScooterDown(g, X(B.cr.d), Y(B.cr.s), u, -ts * 1.47 * qe, B.cr.who ? '#3cb0a6' : '#ec7e30'); }
      if (p < 0.2) { var pf = p / 0.2, px0 = X(B.cr.d), py0 = Y(B.cr.s + 26); g.fillStyle = 'rgba(216,210,192,' + (0.5 * (1 - pf)).toFixed(2) + ')'; for (var pc = 0; pc < 5; pc++) { g.beginPath(); g.arc(px0 + (pc - 2) * 13 * u * (0.5 + pf), py0 - pf * 14 * u + (pc % 2) * 5 * u, (5 + pf * 12) * u, 0, 7); g.fill(); } } }
    if (hot) { var oth = 1 - vic, big = B.hitTier === 3, pw = Math.min(1, p / (big ? 0.7 : 0.8)), dir = (oth ? 1 : -1) * (ad >= B.d ? 1 : -1), sm = function (x) { return x * x * (3 - 2 * x); }; /* away from the victim: out, hold wide of them, then back in line */
      var off = pw < 0.3 ? sm(pw / 0.3) : pw < 0.65 ? 1 : 1 - sm((pw - 0.65) / 0.35), mv = pw < 0.3 ? dir : pw < 0.65 ? 0 : -dir; sw[oth] = dir * (big ? 84 : 54) * S * off; swF[oth] = pw >= 1 ? 0 : mv === 0 ? 3 : (mv < 0 ? 2 : 1); B.swerve = [sw[0], sw[1]]; } else B.swerve = null;
    B.swerving = [swF[0] > 0, swF[1] > 0];
    B.rs[0].style.transformOrigin = '50% 100%'; B.rs[1].style.transformOrigin = '50% 100%';
    B.rs[0].style.transform = 'translate3d(' + (rx + sw[0] - SPW * S * BK_RK / 2).toFixed(1) + 'px,' + (rY - SPH * S * BK_RK).toFixed(1) + 'px,0)' + tr[0] + (B.stun > 0 && !B.stumble && B.hitTier !== 3 ? ' rotate(' + (Math.sin(B.t * 30) * 6).toFixed(1) + 'deg)' : '');
    B.rs[1].style.transform = 'translate3d(' + (ax + sw[1] - SPW * S * BK_RK / 2).toFixed(1) + 'px,' + (aY - SPH * S * BK_RK).toFixed(1) + 'px,0)' + tr[1] + '';
    /* up the street: straight-up frames; steering hard across it: the diagonal back view (mirrored when going left) */
    var dv = dt > 0 ? (B.d - (B.dPrev == null ? B.d : B.dPrev)) / dt : 0; B.dPrev = B.d; B.dvs = (B.dvs || 0) + (dv - (B.dvs || 0)) * Math.min(1, (dt || 0) * 8);
    var rv = Math.abs(B.dvs) > 70 && B.v > 40 ? 'back' : 'up', fl = rv === 'back' && B.dvs < 0 ? 1 : 0; B.vw = [rv + (fl ? 'L' : ''), rv + (fl ? 'L' : '')]; B.rx = rx; B.rY = rY; B.ax = ax; B.aY = aY;
    var sv0 = swF[0] === 1 || swF[0] === 2 ? 'back' : rv, sf0 = swF[0] === 1 || swF[0] === 2 ? (swF[0] === 2 ? 1 : 0) : fl, sv1 = swF[1] === 1 || swF[1] === 2 ? 'back' : rv, sf1 = swF[1] === 1 || swF[1] === 2 ? (swF[1] === 2 ? 1 : 0) : fl; B.vw = [sv0 + (sf0 ? 'L' : ''), sv1 + (sf1 ? 'L' : '')];
    bkMount(B.rs[0], 'ryo', sv0, sf0, bkFrame(B, 0), S * BK_RK).style.clipPath = cp[0]; bkMount(B.rs[1], 'aoi', sv1, sf1, bkFrame(B, 1), S * BK_RK).style.clipPath = cp[1];
    var DH = root.FFF_BIKE && root.FFF_BIKE.drawHooks; if (DH && DH.length) for (var hk = 0; hk < DH.length; hk++) { try { DH[hk](g, X, Y, S, D, { s: s0, sTop: sTop, sBot: sBot, beat: bkBeat(B), rx: rx, rY: rY, ax: ax, aY: aY }); } catch (x) {} } }
  /* the over layer (a transparent canvas above the DOM riders): roof ribs, banners, arch gates, wires, speech bubbles; then the Ch2 train across the top */
  var g2 = B.g2 || g; if (B.g2) { g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, g2.canvas.width, g2.canvas.height); }
  if (live && B.g2) { var Vo = B.Vo || (B.Vo = {}); for (var kk in V) Vo[kk] = V[kk]; Vo.g = g2; DZ.draw(Vo, 'over'); }
  if ((live ? DZ.wantsTrainTop(s0) : sTop > 16000) || B.train) bkTrainTop(B, g2, D, vw, vh);
  if (live && endS == null) DZ.sound(V); }
/* a vehicle seen from above, nose up the street: dark outline, wheels, body, a dark windshield, a roof panel (a box for the truck, windows for the bus) */
function bkVeh(g, X, Y, S, D, d0, d1, s0, s1, body, cab, bus) { var w = (d1 - d0) * S * D, h = (s1 - s0) * S * D, x = X(d0), y = Y(s1), u = S * D;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 6 * u, y + 8 * u, w, h);
  g.fillStyle = '#141318'; [[0.16, -4], [0.16, 1], [0.8, -4], [0.8, 1]].forEach(function (q) { g.fillRect(q[1] < 0 ? x - 4 * u : x + w - 4 * u, y + h * q[0], 8 * u, 26 * u); });
  g.fillStyle = '#1d1b24'; g.fillRect(x - 3 * u, y - 3 * u, w + 6 * u, h + 6 * u); g.fillStyle = cab || body; g.fillRect(x, y, w, cab ? 62 * u : h); g.fillStyle = body; if (cab) g.fillRect(x, y + 66 * u, w, h - 66 * u);
  g.fillStyle = '#2d3a44'; g.fillRect(x + 8 * u, y + 8 * u, w - 16 * u, 20 * u); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 10 * u, y + 10 * u, (w - 20 * u) * 0.4, 5 * u);
  if (bus) { g.fillStyle = '#2d3a44'; for (var k = 0; k < 6; k++) { g.fillRect(x + 3 * u, y + (44 + k * 40) * u, 8 * u, 28 * u); g.fillRect(x + w - 11 * u, y + (44 + k * 40) * u, 8 * u, 28 * u); } g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + w * 0.3, y + 70 * u, w * 0.4, 40 * u); }
  else if (cab) { g.fillStyle = 'rgba(0,0,0,.18)'; for (var r = 0; r < 4; r++) g.fillRect(x + 6 * u, y + (88 + r * (h / u - 100) / 4) * u, w - 12 * u, 3 * u); }
  else { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 8 * u, y + h - 40 * u, w - 16 * u, 18 * u); }
  g.fillStyle = '#ffe9a8'; g.fillRect(x + 4 * u, y - 2 * u, 12 * u, 5 * u); g.fillRect(x + w - 16 * u, y - 2 * u, 12 * u, 5 * u); g.fillStyle = '#d23a2c'; g.fillRect(x + 4 * u, y + h - 3 * u, 12 * u, 5 * u); g.fillRect(x + w - 16 * u, y + h - 3 * u, 12 * u, 5 * u); }
function bkSeg(g, X, Y, a, b, fn) { fn(a, b); }

function bkStartStation(B) { var DZ = root.FFF_DISTRICT; if (!(DZ && DZ.station && DZ.station.play)) { var ok = B.t + BK.run <= BK.dep; if (ok) B.t += BK.run; bkEnd(B, ok ? 'platform' : 'gate'); return; }
  var k = cinK(), hold = Math.round(1300 * Math.max(k, 0.4)), kind0 = 'smirk'; new Image().src = 'world/bike_ban_cuhd.webp'; B.el.classList.add('stn');
  B.stn = DZ.station.play({ kind: 'live', keep: 1, D: B.lowR ? B.D : 0, skill: B.botMode || 'player', parent: B.el, z: 2, clock: function () { return B.t; }, dep: BK.dep,
    onPhase: function (n) { ev('world:bike:station:' + n); if (n === 'platform') { B.clockLock = 1; sotaChaseCut((B.stn && B.stn.caught) ? 'platform' : 'gate'); ev('world:bike:end:' + ((B.stn && B.stn.caught) ? 'platform' : 'gate')); } },
    onBan: function (rect, k2, cont) { ev('world:bike:ban:window'); var kind = (B.stn && B.stn.caught) ? 'smirk' : 'wave'; setTimeout(function () { bkCloseUp(B, kind, hold, cont); }, Math.round(380 * Math.max(k, 0.3))); },
    covered: function () { return !!B.el.querySelector('.bkcu'); },
    onDone: function () { var ok = !!(B.stn && B.stn.caught); B.stn = null; B.stnDone = 1; bkEnd(B, ok ? 'platform' : 'gate'); } }); } /* the station's last frame (the platform, the train gone) stays up: they are on the platform, so no cut back out to the street */
/* ---------- endings ---------- */
function bkDlgUp(B) { if (B.dlgHome) return; B.dlgHome = ['wdlg', 'wtoast'].map(function (id) { var e = document.getElementById(id); if (!e || !e.parentNode || e.parentNode === document.body) return null; var h = [e, e.parentNode, e.nextSibling]; document.body.appendChild(e); return h; }); document.body.classList.add('bkdlg'); }
function bkDlgDown(B) { document.body.classList.remove('bkdlg'); var H = B.dlgHome; B.dlgHome = null; (H || []).forEach(function (h) { if (!h) return; try { if (h[2] && h[2].parentNode === h[1]) h[1].insertBefore(h[0], h[2]); else h[1].appendChild(h[0]); } catch (e) {} }); }
function bkEnd(B, grade) { if (B.end) return; bkDlgUp(B); sotaChaseCut(grade); B.end = grade; B.lock = 1; cancelAnimationFrame(B.raf); ev('world:bike:end:' + grade); B.v = 0; var t = B.t, best = (SAVE.bike && SAVE.bike.best) || 0, TD = bkTod(), ST = bkStn();
  SAVE.bike = SAVE.bike && typeof SAVE.bike === 'object' ? SAVE.bike : {}; SAVE.bike.runs = (SAVE.bike.runs | 0) + 1; SAVE.chase = 1; delete SAVE.chk; /* CHH */ var GR = { road: 1, gate: 2, platform: 3 };
  if (!SAVE.bike.grade || GR[grade] > GR[SAVE.bike.grade]) SAVE.bike.grade = grade; if (grade === 'platform' && (!best || t < best)) { SAVE.bike.best = Math.round(t * 10) / 10; B.newBest = 1; } save();
  B.clk.textContent = grade === 'platform' ? bkClock(B) : TD.end; B.el.classList.add('done');
  var L = { platform: [['', '<p class="dim">They hit the platform as the doors slide shut in their faces.</p>'], ['', '<p class="dim">Behind the glass, the man in the long coat smirks.</p>'], ['aoi', 'Seconds. We missed him by seconds.']],
    gate: [['', '<p class="dim">Up the stairs, ' + TD.train + ' is already sliding out.</p>'], ['', '<p class="dim">From the last car, he watches them. Pleased with himself.</p>'], ['ryo', 'He waited to see us.']],
    road: [['', '<p class="dim">Above the street, ' + TD.train + ' rolls out along the viaduct, lit end to end.</p>'], ['', '<p class="dim">Somewhere on it, the man from the shrine.</p>'], ['ryo', 'Too slow.']] }[grade];
  var n = BK.ess[grade], tm = Math.floor(t / 60) + ':' + ('0' + (t % 60).toFixed(1)).slice(-4);
  var fin = function () { SAVE.ess = (SAVE.ess | 0) + n; save(); ev('world:ess:' + n + ':bike'); if (typeof hud === 'function') hud(); toast('+' + n + ' Spirit Essence \u00b7 ' + (grade === 'platform' ? 'Time ' + tm + (B.newBest ? ' \u00b7 new best' : '') : grade === 'gate' ? 'The station' : 'The street'));
    scene(null, [['', '<p class="dim">Twelve minutes later, the all-stations local slides into Platform 2. Same line, slower.</p>'], ['aoi', BK_CFG.TOD === 'night' ? 'He thinks that was the last one.' : 'He thinks he lost us.'], ['ryo', 'Let him think it.'],
      ['', '<p class="dim">They leave the scooters at the curb and step aboard. The doors close on ' + ST.name + '.</p>']], function () { ev('world:bike:board'); bkClose(B); var d = B.done; if (d) d(); }); };
  var DZ = root.FFF_DISTRICT; if (DZ && DZ.stopSound) DZ.stopSound();
  bkEndScene(B, grade, function () { scene(null, L, fin); }); }
/* the Chapter Two commuter train (world/bike_ch2_train.webp = the viaduct map art from world/c2_r0c*.webp: pale silver-lavender cars, green stripe, dark windows, rounded nose on the left),
   running horizontally across the TOP of the screen on the elevated viaduct above the station. Ban (his map sprite, reaction frames) sits behind window TK (the last car); the camera pushes in on that window (bkCloseUp). */
var BKT = { W: 1800, H: 170, WX: 79, PITCH: 60, WW: 38, WY: 59, WH: 24, TK: 24, TY: 0.09 };
function bkTrainImg() { if (!BKT.im) { BKT.im = new Image(); BKT.im.src = 'world/bike_ch2_train.webp'; BKT.smirk = new Image(); BKT.smirk.src = 'world/bike_ban_f_smirk.webp'; BKT.wave = new Image(); BKT.wave.src = 'world/bike_ban_f_wave.webp'; } return BKT.im; }
function bkTrainSc(vw) { return Math.max(0.5, Math.min(0.85, vw / 390 * 0.6)); }
function bkTrainX(vw, k, sc) { return vw / 2 - (BKT.WX + BKT.PITCH * k + BKT.WW / 2) * sc; }
function bkTrainTop(B, g, D, vw, vh) { var im = bkTrainImg(); if (!im.complete || !im.naturalWidth) return; var T = B.train || { k: BKT.TK, off: 0 }, sc = bkTrainSc(vw), y = vh * BKT.TY, h = BKT.H * sc, x = bkTrainX(vw, T.k, sc) + T.off;
  g.drawImage(im, 2, 0, 28, BKT.H, 0, y * D, vw * D, h * D); g.drawImage(im, x * D, y * D, BKT.W * sc * D, h * D);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, (y + h) * D, vw * D, 5 * D);
  if (T.ban) { var bi = BKT[T.ban], wx = x + (BKT.WX + BKT.PITCH * T.k) * sc, wy = y + BKT.WY * sc, ww = BKT.WW * sc, wh = BKT.WH * sc, hc = T.ban === 'wave' ? 39 : 29, wv = T.ban === 'wave';
    g.fillStyle = '#12182c'; g.fillRect(wx * D, wy * D, ww * D, wh * D);
    /* Ban's own map sprite (head and shoulders of the reaction frame) behind the glass */
    if (bi && bi.complete && bi.naturalWidth) { g.drawImage(bi, wv ? hc - 38 : hc - 32, 1, wv ? 68 : 64, wv ? 43 : 40, wx * D, wy * D, ww * D, wh * D); g.fillStyle = 'rgba(220,230,255,.12)'; g.beginPath(); g.moveTo((wx + ww * 0.55) * D, wy * D); g.lineTo((wx + ww * 0.8) * D, wy * D); g.lineTo((wx + ww * 0.45) * D, (wy + wh) * D); g.lineTo((wx + ww * 0.2) * D, (wy + wh) * D); g.fill(); }
    g.strokeStyle = '#0e131f'; g.lineWidth = Math.max(1, sc * 2) * D; g.strokeRect(wx * D, wy * D, ww * D, wh * D); } }
/* the quick in-engine close-up: one element (Ban's own map sprite, sprite-style smirk / wave reaction frame, in the Ch2 train window, drawn on the sprite's pixel grid) that the camera pushes in on from the window's own screen spot, holds, and cuts away */
/* Ban's close-up (Ernest t3606u): a HARD CUT to his own front sprite's head and shoulders, sharp (world/bike_ban_cuhd.webp: his cel-rig model drawn at 18x,
   frame 0 = the smirk, frame 1 = smug), filling the frame behind the train window's glass; it holds, then cuts back. No push-in, no side view. */
function bkCloseUp(B, kind, hold, then) { if (root.FFF_CH2_INTRO && root.FFF_CH2_INTRO.playBanWindow) { W.ch2IntroArc = 1; root.FFF_CH2_INTRO.playBanWindow(B && B.el ? B.el : document.body, { kind: kind }, then); return; } var vw = innerWidth, vh = innerHeight, e = document.createElement('div'), H0 = Math.max(vh * 0.8, vw * 1.05 * 1362 / 1100), W0 = H0 * 1100 / 1362; /* fills the frame: head + shoulders, the coat runs off the bottom and sides */
  e.className = 'bkcu'; e.innerHTML = '<i style="width:' + W0.toFixed(1) + 'px;height:' + H0.toFixed(1) + 'px;left:' + ((vw - W0) / 2).toFixed(1) + 'px;top:' + (vh - H0 + vh * 0.03).toFixed(1) + 'px;background-position:' + (kind === 'wave' ? '100%' : '0') + ' 0"></i><b></b>';
  B.el.appendChild(e); ev('world:bike:closeup:' + kind); setTimeout(function () { e.remove(); ev('world:bike:closeup:end'); if (then) then(); }, hold); }
/* the ending: platform / gate run the station scene (concourse -> stairs -> platform, the Ch2 train; Ban front-facing in the last car's window, then the hard-cut close-up);
   road: the town view pans to the street while the train rolls out across the top */
function bkEndScene(B, grade, then) { var k = cinK(), t0 = performance.now(), dur = Math.round(3400 * k), sEnd = Math.min(BK.front, B.s - B.sA), vw = innerWidth, sc = bkTrainSc(vw), x0 = bkTrainX(vw, BKT.TK, sc), DZ = root.FFF_DISTRICT;
  if (B.ph === 'A') { bkTownOn(B); } bkTrainImg(); B.rs.forEach(function (e) { e.style.transition = 'none'; }); var hold = Math.round(1300 * Math.max(k, 0.4));
  if (B.stnDone) { then(); return; }
  if (grade !== 'road' && DZ && DZ.station && DZ.station.play) { var kind = grade === 'platform' ? 'smirk' : 'wave'; new Image().src = 'world/bike_ban_cuhd.webp';
    B.stn = DZ.station.play({ kind: grade === 'platform' ? 'doors' : 'miss', D: B.lowR ? B.D : 0, parent: B.el, z: 2, onPhase: function (n) { ev('world:bike:station:' + n); if (n === 'platform') { B.clockLock = 1; sotaChaseCut((B.stn && B.stn.caught) ? 'platform' : 'gate'); ev('world:bike:end:' + ((B.stn && B.stn.caught) ? 'platform' : 'gate')); } },
      onBan: function (rect, k2, cont) { ev('world:bike:ban:window'); setTimeout(function () { bkCloseUp(B, kind, hold, cont); }, Math.round(380 * Math.max(k, 0.3))); },
      covered: function () { return !!B.el.querySelector('.bkcu'); },
      onDone: function () { B.stn = null; B.el.classList.remove('stn'); then(); } }); B.el.classList.add('stn'); return; }
  var outX = -(x0 + BKT.W * sc + 20), inX = vw - x0 + 20; B.train = { k: BKT.TK, off: inX, ban: 0 };
  (function f(now) { var p = Math.min(1, (now - t0) / dur), e = p * p * (3 - 2 * p); B.d = B.d * 0.9; B.train.off = inX + (outX - inX) * e; bkDraw(B, 0, sEnd); if (p >= 1) { then(); return; } requestAnimationFrame(f); })(t0); }
function bkClose(B) { if (B.closed) return; sotaChaseCut('close'); B.closed = 1; if (root.INPUT && root.INPUT.keyHook === B.kd) root.INPUT.keyHook = B.hookPrev || null; window.removeEventListener('keyup', B.ku, true); cancelAnimationFrame(B.raf);
  if (B.stn) { try { B.stn.stop(); } catch (x) {} B.stn = null; } var DZ = root.FFF_DISTRICT; if (DZ && DZ.stopSound) DZ.stopSound();
  [W.ryo, W.aoi].forEach(function (s, i) { bkUnmount(s.el); s.x = B.home[i][0]; s.y = B.home[i][1]; s.dir = B.home[i][2]; place(s, 0); });
  document.body.classList.remove('bktown'); bkDlgDown(B); if (B.el) B.el.remove(); W.bike = null; sLock(0, 'bike'); W.cut = false; W.pan = B.pan; camera(true); ev('world:bike:close'); }
/* the chase runs after the shrine scene and before the Chapter 1 card (the card's Continue -> Chapter Two's train arrival) */
(function () { if (typeof sotaShrine !== 'function' || sotaShrine._bk) return; var base = sotaShrine; sotaShrine = function (done) { if (!root.FFF_BIKE_OFF) { try { mbPreload(); } catch (e0) {} } /* bike-merge: the chase frame loads while the shrine scene reads (a static dialog); its warm-up waits for the black at the rack cut */ base(function () { if (root.FFF_BIKE_OFF) { sotaKbKeyItem(); if (done) done(); return; } bikeChase(function () { sotaKbKeyItem(); if (done) done(); }, { handoff: 1 }); }); }; sotaShrine._bk = 1; })();
/* W2B: Sota's broken Kitsune BOY, a key item in Ryo's bag from the end of the chase on */
function sotaKbKeyItem() { var o = sotaS(); if (o.kbKey) return; o.kbKey = 1; save(); ev('world:sota:keyitem:kb'); try { toast('Got: \ud83c\udfae Sota\u2019s Kitsune BOY (broken)'); } catch (e) {} }
(function () { if (document.getElementById('bkcss')) return; var st = document.createElement('style'); st.id = 'bkcss'; st.textContent =
  '#bkui{position:fixed;left:0;top:0;right:0;bottom:0;z-index:940;touch-action:none;user-select:none;-webkit-user-select:none}#bkui .town{position:absolute;left:0;top:0;display:none}#bkui .town.on{display:block}#bkui .over{position:absolute;left:0;top:0;display:none;pointer-events:none}#bkui .over.on{display:block}' +
  'body.bktown #wv,body.bktown #wsky,body.bktown #wenergy{visibility:hidden}#bkui.stn canvas.town,#bkui.stn canvas.over,#bkui.stn .riders{visibility:hidden}#bkui .riders{position:absolute;inset:0;pointer-events:none;overflow:hidden}#bkui .bkcu{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden;background:radial-gradient(ellipse at 50% 42%,#26304e 0,#121a30 55%,#0a0e1c 100%)}#bkui .bkcu i{position:absolute;display:block;background:url(world/bike_ban_cuhd.webp) no-repeat;background-size:200% 100%}#bkui .bkcu b{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,0) 38%,rgba(220,230,255,.13) 44%,rgba(255,255,255,0) 52%,rgba(255,255,255,0) 60%,rgba(220,230,255,.08) 63%,rgba(255,255,255,0) 67%);box-shadow:inset 0 0 0 10px #8388b0,inset 0 0 0 14px #0e131f,inset 0 0 60px rgba(0,0,0,.6)}#bkui .bkr{position:absolute;left:0;top:0;background-repeat:no-repeat}' +
  '.bkon{background-image:none!important;overflow:visible!important}.bkon>:not(.bkb){visibility:hidden}.bkb{position:absolute;pointer-events:none;background-image:url(world/bike_scooters.webp);background-repeat:no-repeat;transform-origin:50% 50%}' +
  '#bkui .hud{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translateX(-50%);width:min(86vw,420px);text-align:center;color:#f2efe6;font:600 13px/1.2 system-ui,sans-serif;text-shadow:0 1px 0 #000,0 0 6px #000;pointer-events:none}' +
  '#bkui .clk{display:block;font-size:22px;letter-spacing:.04em}#bkui .hud em{display:block;font-style:normal;font-size:11px;color:#ffcf7a;letter-spacing:.12em}' +
  '#bkui .bar{position:relative;height:8px;margin:7px 4px 0;border-radius:4px;background:rgba(10,10,16,.6);box-shadow:0 0 0 2px #1d1b24}#bkui .bar u{position:absolute;top:-2px;width:2px;height:12px;background:#d8d2c0}#bkui .bar u.g{background:#ffcf7a}' +
  '#bkui .bar .me{position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:0 0}#bkui .bar .me::after{content:"";position:absolute;left:-6px;top:-4px;width:12px;height:12px;border-radius:50%;background:#c8452f;box-shadow:0 0 0 2px #1d1b24}' +
  '#bkui .tip{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 76px);transform:translateX(-50%);max-width:88vw;padding:7px 14px;border-radius:14px;background:rgba(12,10,20,.72);color:#f2efe6;font:600 14px/1.3 system-ui,sans-serif;text-align:center;opacity:0;pointer-events:none;white-space:nowrap}' +
  '#bkui .tip.go{animation:bkTip 2.8s ease forwards}@keyframes bkTip{0%{opacity:0}10%{opacity:1}80%{opacity:1}100%{opacity:0}}#bkui.done .tip{display:none}' +
  '#bkui .ring{position:absolute;left:0;top:0;width:96px;height:96px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(242,239,230,.45);background:rgba(12,10,20,.18);opacity:0;pointer-events:none}#bkui .ring.on{opacity:1}' +
  '#bkui .ring i{position:absolute;left:30px;top:30px;width:36px;height:36px;border-radius:50%;background:rgba(242,239,230,.55);box-shadow:0 0 0 2px #1d1b24}#bkui.done .ring{display:none}' + 'body.bkdlg>#wdlg{z-index:960}body.bkdlg>#wtoast{z-index:961}'; /* W2F-BKDLG */
  document.head.appendChild(st); })();
/*MB_BEGIN*/
/* bike-merge (Ernest t3884u): the motor-scooter chase. The Gate Plaza take-out (sotaRackHandoff) leaves Ryo and Aoi seated on the two scooters
 * (world/mb_atlas.webp, tools/mbike); bikeChase() then rides them out east along the plaza and down Gate Avenue (scripted, the map camera follows),
 * the Alley Cat push-in (AMBS.alley: 1.42x on the approach, 1.55x as they pull up to the Front Gate, a 330 ms freeze, a quick fade to black) and
 * the chase itself runs in chase/index.html (tools/mbchase/pack.py: the standalone proto7 chase, art + sounds as files, loaded in an iframe that is
 * preloaded and warmed while the shrine scene reads, or at the pickup on a resume). It plays on the game's own AudioContext (sfx bus + sfx volume). Its lot arrival,
 * dissolve and station card play inside the frame; at END_T.HAND the game's station scene (FFF_DISTRICT.station.play, from the ticket machines)
 * starts under the frame and the frame fades out. LOST + retry, the spirit meters and every sound stay the chase's own.
 * Saves: __chPrep's pickup checkpoint (SAVE.chk) is written at the ride-out, so a reload anywhere from there to the station resumes at the pickup
 * (__chResume -> toPickup -> readyPrompt -> ride); SAVE.chase / SAVE.bike are written when the station scene ends (mbEnd). The old kick-scooter
 * district chase is kept as bikeChaseOld (unused). */
var MB = { src: 'chase/index.html?v=mb10&emb=1', dep0: 3.5, vmax: 240, acc: 300, ess: { platform: 20, gate: 5 } };
var MBF = null, MBE = null;
function mbAudio() { var A = root.AUDIO && root.AUDIO.st; if (!A || !A.ctx) return null; var c = A.ctx, F = MBF || {};
  try { if (!F.bus || F.bus.context !== c) { F.bus = c.createGain(); F.bus.connect(A.fx || A.master); } F.bus.gain.value = A.sfxOn ? (A.sfxVol == null ? 1 : A.sfxVol) : 0; } catch (e) { return null; }
  return { c: c, o: F.bus }; }
/* the chase frame: created early (the take-out), hidden; its scripts load and wait; the warm-up waits for mbQuiet(), the loop for mbGo() */
function mbPreload() { try { if (root.AUDIO && AUDIO.ensure) { AUDIO.ensure('lock_chainsnap'); AUDIO.ensure('lock_land'); AUDIO.ensure('scooter_pull'); AUDIO.ensure('train_depart'); AUDIO.ensure('ch2_platform_door_slide'); } } catch (eA) {} /* v6.5.84: the lock-cut sample decodes well before the lot */ if (MBF && MBF.fr && MBF.fr.isConnected) return MBF; var F = MBF = { quiet: 0, ready: 0, t0: performance.now() };
  var fr = F.fr = document.createElement('iframe'); fr.id = 'mbfr'; fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1; fr.title = 'The chase';
  fr.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;border:0;margin:0;padding:0;background:#0b0810;z-index:941;opacity:0;visibility:hidden;pointer-events:none;transition:opacity 260ms ease';
  fr.src = MB.src + ((root.FFF_MB_DEMO || root.FFF_BIKE_BOT) ? '&demo=1' : ''); document.body.appendChild(fr); ev('world:mb:preload'); return F; }
function mbQuiet(perm) { var F = MBF; if (!F) return; if (perm) F.quiet = 1; if (F.warmR) { var r = F.warmR; F.warmR = null; ev('world:mb:warm'); r(); } } /* a black screen: a waiting warm-up runs now (perm: from here on, any time) */
function mbGo() { var F = MBF; if (!F) return; F.goNow = 1; if (F.goR) { var r = F.goR; F.goR = null; r(); } }
function mbDrop() { var F = MBF; MBF = null; if (!F) return; try { if (F.win && F.win.SFX && F.win.SFX.dispose) F.win.SFX.dispose(); } catch (e) {} try { if (F.bus) F.bus.disconnect(); } catch (e2) {} if (F.fr) { try { F.fr.src = 'about:blank'; } catch (e3) {} F.fr.remove(); } ev('world:mb:drop'); }
root.FFF_MB = { host: function (win) { var F = MBF || mbPreload(); F.win = win;
    F.end = { title: bkStn().name, sub: bkStn().jp, target: null, onEnd: function (o) { if (F.onEnd) F.onEnd(o); }, onHand: function (o) { if (F.onHand) F.onHand(o); } };
    return { audio: mbAudio, end: F.end, lose: !!root.FFF_MB_LOSE, test: !!root.FFF_MB_TEST,
      reset: function (ph) { if (ph !== 'cmd') ev('world:mb:reset:' + ph); if (F.onReset) F.onReset(ph); },
      warm: function () { return new Promise(function (r) { if (F.quiet) r(); else F.warmR = r; }); },
      wait: function () { F.ready = 1; ev('world:mb:ready'); return new Promise(function (r) { if (F.goNow) r(); else F.goR = r; }); } }; },
  preload: mbPreload, quiet: mbQuiet, go: mbGo, drop: mbDrop, cfg: MB, frame: function () { return MBF; } };
/* the scooters' engine on the map (the chase has its own): a two-stroke buzz, a starter whirr before it catches */
function mbEngine(on, v) { var X = sotaAC(); if (on !== 'stop' && !X) return; var c = X ? X.c : null, t = c ? c.currentTime : 0;
  if (on === 'start') { if (MBE) return; ev('world:mb:snd:start'); var tv = X.v;
    var o1 = c.createOscillator(), o2 = c.createOscillator(), lf = c.createOscillator(), lg = c.createGain(), am = c.createGain(), lp = c.createBiquadFilter(), g = c.createGain();
    o1.type = 'sawtooth'; o2.type = 'square'; lf.type = 'sine'; o1.frequency.value = 46; o2.frequency.value = 92.6; lf.frequency.value = 23; lg.gain.value = 0.45; am.gain.value = 0.55; lf.connect(lg); lg.connect(am.gain);
    lp.type = 'lowpass'; lp.frequency.value = 650; lp.Q.value = 1.4; o1.connect(am); o2.connect(am); am.connect(lp); lp.connect(g); g.connect(X.o);
    g.gain.setValueAtTime(0.0001, t); g.gain.setValueAtTime(0.0001, t + 0.32); g.gain.exponentialRampToValueAtTime(0.055 * tv, t + 0.42);
    var s = c.createOscillator(), sg = c.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(22, t); s.frequency.exponentialRampToValueAtTime(64, t + 0.34); sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(0.05 * tv, t + 0.05); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.36); s.connect(sg); sg.connect(X.o); s.start(t); sotaNode(X, s, t + 0.4);
    [o1, o2, lf].forEach(function (n) { n.start(t); X.A.live.push(n); }); MBE = { n: [o1, o2, lf], o1: o1, o2: o2, lf: lf, lp: lp, g: g, X: X }; return; }
  var E = MBE; if (!E) return; c = E.X.c; t = c.currentTime;
  if (on === 'stop') { MBE = null; ev('world:mb:snd:stop'); var d = v || 0.12; try { E.g.gain.cancelScheduledValues(t); E.g.gain.setValueAtTime(Math.max(0.0001, E.g.gain.value), t); E.g.gain.exponentialRampToValueAtTime(0.0001, t + d); } catch (e) {}
    E.n.forEach(function (n) { try { n.stop(t + d + 0.05); } catch (e) {} var i = E.X.A.live.indexOf(n); if (i >= 0) E.X.A.live.splice(i, 1); }); return; }
  v = Math.max(0, Math.min(1, v || 0)); E.o1.frequency.setTargetAtTime(46 + v * 92, t, 0.12); E.o2.frequency.setTargetAtTime(92.6 + v * 184, t, 0.12); E.lf.frequency.setTargetAtTime(23 + v * 38, t, 0.12);
  E.lp.frequency.setTargetAtTime(650 + v * 1500, t, 0.15); E.g.gain.setTargetAtTime((0.055 + v * 0.045) * E.X.v, t, 0.15); }
/* the take-out's sounds, on frame changes */
/* sfxpick (Ernest, Dec 10): the wheel-out = B5 "gravel/dirt crunch roll" (CC0: Freesound 17923 "bicycle gravel" by cognito perceptu), ASSETS.snd.scooter_pull.
 * 1.65 s = the whole wheel-back + turn (frames 11-26 at 110 ms), so it plays ONCE per scooter on its first _bp1 (Aoi, then Ryo 0.66 s later) and the
 * later _bp1 / _turn1 frames stay silent; if the sample is not decoded yet, the old synth roll plays on every _bp1 / _turn1 as before. */
var MBPULL = {};
function mbPullSnd(f) { var who = String(f).split('_')[0], AU = root.AUDIO, ok = 0; if (MBPULL[who] === 1) return true; if (MBPULL[who] === 2) return false;
  try { ok = !!(AU && AU.st && AU.st.buf && AU.st.buf.scooter_pull); if (ok) ok = AU.play('scooter_pull', { gain: 0.85 }) !== false; } catch (e) { ok = 0; }
  MBPULL[who] = ok ? 1 : 2; ev('world:mb:snd:pull:' + who + ':' + (ok ? 'sample' : 'synth')); return !!ok; }
function mbCue(f, prev) { if (f === prev) return; var m = /_(hel1|grip|bp1|turn1|mount|sit)$/.exec(f || ''); if (!m) return; var k = m[1];
  if (k === 'hel1') { MBPULL[String(f).split('_')[0]] = 0; sotaSndRack('swish'); } else if (k === 'grip') { if (/_hel1$/.test(prev || '')) sotaSndRack('snap'); } else if (k === 'bp1' || k === 'turn1') { if (!mbPullSnd(f)) sotaSndRack('roll'); } else if (k === 'mount') sotaSndRack('kick'); else if (k === 'sit' && !MBE) mbEngine('start'); }
/* the riders on the scooters at their map spots (the take-out leaves them up; a resume puts them up) */
function mbSeat(P) { var ry = W.ryo, ao = W.aoi; P = P || [[ry.x, ry.y], [ao.x, ao.y]]; RKS.busy = 1;
  if (!RKS.el.R) rkPut('R', 'ryo_sit', P[0][0], P[0][1]); if (!RKS.el.A) rkPut('A', 'aoi_sit', P[1][0], P[1][1]);
  ry.el.style.visibility = 'hidden'; ao.el.style.visibility = 'hidden'; ev('world:mb:seat'); }
/* the take-out's pull-back lands where the ride's camera starts (centred on the two scooters, leading south), so the ride never swings back */
function mbCamOut(ms) { var c = camAt((RKT.L[0] + RKT.L[1]) / 2 + 16, RKT.AY + 41 + 16); W.cam.x = c[0]; W.cam.y = c[1]; sotaCamBase(ms, null); }
/* the take-out's close shot (a held map animation) hands over to the live camera where it stands: no jump at the ride start */
function mbCamHand() { if (typeof sotaCamNow !== 'function' || !W._sotaAn) return; var c = sotaCamNow();
  if (Math.abs(c.S - W.S) < 0.01) { W.cam.x = c.x; W.cam.y = c.y; sotaCamEnd(); camera(true); return; }
  sotaCamGo([{ S: W.S, x: c.x, y: c.y }], 260, 'ease-out', function () { W.cam.x = c.x; W.cam.y = c.y; sotaCamEnd(); camera(true); }); W.cam.x = c.x; W.cam.y = c.y; }
/* the riders' midpoint on the (unzoomed) screen, from their map spots */
function mbMid(B) { var mx = 0, my = 0; B.ride.forEach(function (q) { var p = mbAt(q.P, q.s); mx += p[0]; my += p[1]; }); return [mx / 2, my / 2 - 10]; }
/* a rounded-corner route east then south: dense points with headings (deg: 0 east, 90 south) */
function mbRoute(x0, y0, lane, y1, rad) { var P = [], i, a; for (var x = x0; x < lane - rad; x += 2) P.push([x, y0, 0]);
  for (i = 0; i <= 16; i++) { a = -Math.PI / 2 + Math.PI / 2 * i / 16; P.push([lane - rad + Math.cos(a) * rad, y0 + rad + Math.sin(a) * rad, 90 * i / 16]); }
  for (var y = y0 + rad + 2; y <= y1; y += 2) P.push([lane, y, 90]); var s = 0; P[0][3] = 0; for (i = 1; i < P.length; i++) { s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); P[i][3] = s; } return P; }
function mbAt(P, s) { var lo = 0, hi = P.length - 1; if (s <= 0) return P[0]; if (s >= P[hi][3]) return P[hi]; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (P[m][3] <= s) lo = m; else hi = m; } var a = P[lo], b = P[hi], f = (s - a[3]) / Math.max(0.001, b[3] - a[3]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
function mbFrame(who, h, t, mv) { var b = mv && (Math.floor(t * 9) % 2); if (h < 24) return who + (b ? '_rideE1' : '_sit'); if (h < 66) return who + '_rideSE'; return who + (b ? '_rideS1' : '_rideS0'); }
function mbScr(els) { var wv = document.getElementById('wv'), vr = wv.getBoundingClientRect(), x = 0, y = 0, n = 0; els.forEach(function (e) { if (!e) return; var r = e.getBoundingClientRect(); x += r.left + r.width / 2; y += r.top + r.height * 0.45; n++; }); return n ? [x / n - vr.left, y / n - vr.top] : [vr.width / 2, vr.height / 2]; }
function mbZoom(B, st) { var wv = document.getElementById('wv'), wd = document.getElementById('world'), P = AMBS.alley, k = cinK(); if (!wv || !wd || !wv.animate || !ambStingOK()) return;
  try { if (st === 1) { var m0 = mbMid(B), o = [(m0[0] - W.cam.x) * W.S, (m0[1] - W.cam.y) * W.S]; B.zo = o; wv.style.transformOrigin = o[0] + 'px ' + o[1] + 'px';
      B.zan = wv.animate([{ scale: 1 }, { scale: P.Z1 }], { duration: Math.round(720 * Math.max(k, 0.3)), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
      var ov = B.zov = document.createElement('div'); ov.id = 'ambFx'; ov.style.cssText = 'position:absolute;inset:0;z-index:6;pointer-events:none;background:radial-gradient(ellipse at ' + o[0] + 'px ' + o[1] + 'px,rgba(0,0,0,0) 30%,rgba(14,8,0,.5) 100%)';
      ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'both' }); wd.appendChild(ov); ev('world:mb:zoom:1'); return; }
    var z0 = 1; try { z0 = parseFloat(getComputedStyle(wv).scale) || P.Z1; } catch (e) {} if (B.zan) { try { B.zan.commitStyles(); } catch (e1) {} B.zan.cancel(); }
    var SAT = 'saturate(.35) contrast(1.1)'; B.zan = wv.animate([{ scale: z0, filter: 'none', easing: 'cubic-bezier(.1,.8,.3,1)' }, { scale: P.Z, filter: SAT, offset: 0.22 }, { scale: P.Z, filter: SAT }], { duration: 330, fill: 'forwards' });
    var o2 = B.zo || mbScr([RKS.el.R, RKS.el.A]), fl = document.createElement('i'); fl.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at ' + o2[0] + 'px ' + o2[1] + 'px,rgba(' + P.col + ',.9),rgba(' + P.col + ',0) 38%)';
    if (B.zov) { B.zov.appendChild(fl); fl.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'both' }); B.zov.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 10, fill: 'forwards' }); }
    if (root.cuMusic) root.cuMusic(true, 0.06, 450); B.hush = 1; ev('world:mb:zoom:2'); } catch (e2) { ev('world:mb:zoom:err'); } }
function mbUnzoom(B) { var wv = document.getElementById('wv'); try { if (B.zan) B.zan.cancel(); } catch (e) {} B.zan = null; if (B.zov) { B.zov.remove(); B.zov = null; } if (wv) { wv.style.transformOrigin = ''; wv.style.scale = ''; wv.style.translate = ''; wv.style.filter = ''; } if (B.hush && root.cuMusic) { root.cuMusic(false); B.hush = 0; } }
function mbDuck(k) { var A = root.AUDIO && root.AUDIO.st; try { if (A && A.ctx && W.ch1Chase && typeof sotaMusLvl === 'function') { var t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setTargetAtTime(sotaMusLvl(A) * k, t, 0.25); } } catch (e) {} }
/* the ride-out: Aoi leads east along the plaza, both swing south onto Gate Avenue; the push-in starts on the avenue, the freeze lands as they pull up to the Front Gate */
function mbRide(B) { var ry = W.ryo, ao = W.aoi, k = Math.max(0.05, cinK()); mbSeat(); ev('world:mb:ride');
  var R = [{ n: 'R', who: 'ryo', P: mbRoute(ry.x, ry.y, 1424, 3990, 34), s: 0, v: 0, d: 0.32 }, { n: 'A', who: 'aoi', P: mbRoute(ao.x, ao.y, 1458, 3990, 40), s: 0, v: 0, d: 0.06 }];
  B.ride = R; B.rt = 0; B.freeze = 0; if (!MBE) mbEngine('start'); B.engT = 0;
  W.pan = { mb: 1, run: function (dt) { if (B.freeze || (W._sotaAn && !B.z1)) return; var m = mbMid(B), c = camAt(m[0], m[1] + 26), f = Math.min(1, dt * (B.z1 ? 9 : 5)); W.cam.x += (c[0] - W.cam.x) * f; W.cam.y += (c[1] - W.cam.y) * f;
    /* the push-in keeps the pair where it found them on screen: the map camera stops at the map's south edge, so the rest is a translate inside the zoom's margin */
    if (B.z1 && B.zo) { var wv = document.getElementById('wv'); if (!wv) return; var s = 1; try { s = parseFloat(getComputedStyle(wv).scale) || 1; } catch (e) {} var o = B.zo, px = (m[0] - W.cam.x) * W.S, py = (m[1] - W.cam.y) * W.S,
      dx = o[0] - (o[0] + s * (px - o[0])), dy = o[1] - (o[1] + s * (py - o[1])), vw = wv.clientWidth || W.vw, vh = wv.clientHeight || W.vh;
      dx = Math.max(-(s - 1) * (vw - o[0]), Math.min((s - 1) * o[0], dx)); dy = Math.max(-(s - 1) * (vh - o[1]), Math.min((s - 1) * o[1], dy)); wv.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px'; } } };
  W.cutRun = function (dt) { if (B.freeze || B.out) return; dt = dt / k; B.rt += dt; var lead = 0, vm = 0;
    R.forEach(function (q, i) { if (B.rt < q.d) { rkPut(q.n, q.who + '_sit', q.P[0][0], q.P[0][1]); return; } var o = R[1 - i], ahead = o.s - q.s;
      var vmax = MB.vmax * (q.who === 'ryo' ? (ahead > 30 ? 1.12 : ahead < 18 ? 0.96 : 1) : 1); q.v = Math.min(vmax, q.v + MB.acc * dt); q.s += q.v * dt;
      var p = mbAt(q.P, q.s); rkPut(q.n, mbFrame(q.who, p[2], B.rt, q.v > 20), p[0], p[1]); lead = Math.max(lead, p[1]); vm = Math.max(vm, q.v); });
    B.engT += dt; if (B.engT > 0.08) { B.engT = 0; mbEngine('set', vm / MB.vmax); }
    if (!B.z1 && lead > 3700) { B.z1 = 1; mbZoom(B, 1); }
    if (!B.z2 && lead > 3872) { B.z2 = 1; B.freeze = 1; mbEngine('stop', 0.09); mbZoom(B, 2); ev('world:mb:freeze');
      setTimeout(function () { rkBlack(1, 250); ev('world:mb:black'); setTimeout(function () { mbOpen(B); }, 300); }, 330); } }; }
/* under the black: the map stops (it idles like the pause menu), the frame warms, then it fades in and the chase starts */
/* a cutscene defers save() until calm (save-solid); the checkpoint and the result are written now, under black, with the pair at the pickup spot */
function mbSave(why) { var S0 = root.FFF_SV && root.FFF_SV.SV; try { if (S0) S0.force = 1; save(); ev('world:mb:save:' + why); } catch (e) {} if (S0) S0.force = 0; }
function mbOpen(B) { if (B.out) return; B.out = 1; W.cutRun = null; mbUnzoom(B); ev('world:mb:open'); if (SAVE.chk) mbSave('chk');
  var wd = document.getElementById('world'); B.hold = { p: W.paused, v: wd ? wd.style.visibility : '' }; W.paused = true; if (wd) wd.style.visibility = 'hidden';
  var e = B.el = document.createElement('div'); e.id = 'bkui'; e.style.background = '#000'; document.body.appendChild(e); rkBlack(0, 30);
  var F = B.F = mbPreload(); F.onEnd = function (o) { B.gap = o && o.gap; B.chaseT = o && o.t; ev('world:mb:end'); };
  F.onHand = function (o) { if (B.gap == null && o) B.gap = o.gap; if (B.chaseT == null && o) B.chaseT = o.t; mbStation(B); };
  F.onReset = function (ph) { B.resets = (B.resets | 0) + 1; };
  mbQuiet(1); var n = 0;
  (function w() { if (W.bike !== B) return; if (!F.ready && ++n < 400) { setTimeout(w, 50); return; } if (!F.ready) { ev('world:mb:frame:timeout'); mbDrop(); mbStation(B); return; }
    try { var DZ = root.FFF_DISTRICT; if (DZ && DZ.stationPrep) DZ.stationPrep({ base: 'world/', station: bkStn(), audio: function () { return typeof sotaAC === 'function' && sotaAC(); } }); } catch (e0) {}
    F.fr.style.visibility = 'visible'; F.fr.style.pointerEvents = 'auto'; mbGo(); try { if (F.win && F.win.SFX) F.win.SFX.unlock(); } catch (e1) {}
    requestAnimationFrame(function () { F.fr.style.opacity = '1'; try { F.fr.contentWindow.focus(); } catch (e2) {} }); mbDuck(0.55); ev('world:mb:go:' + Math.round(performance.now() - F.t0)); })(); }
/* the station (the existing scene, from the ticket machines): its clock is the time since the riders hit the doors; the chase's gap buys a little */
function mbStation(B) { if (B.stnOn) return; B.stnOn = 1; if (root.FFF_CH2_INTRO) W.ch2IntroArc = 1; /* chase music: the Ch1 -> Ch2 intro arc starts here, so the station's platform / miss / close cuts leave ch1_chase playing until Aoi's "Ryo. Listen." (sharpSilence) */ var DZ = root.FFF_DISTRICT, k = cinK(), hold = Math.round(1300 * Math.max(k, 0.4)), F = MBF;
  var bon = Math.max(0, Math.min(1.5, (60 - (B.gap == null ? 60 : B.gap)) / 20)); B.dep = MB.dep0 + bon; ev('world:mb:station:' + B.dep.toFixed(1));
  var dropped = 0, drop = function () { if (dropped || !F || !F.fr) return; dropped = 1; F.fr.style.pointerEvents = 'none'; F.fr.style.transition = 'none'; F.fr.style.opacity = '0'; setTimeout(function () { if (MBF === F) mbDrop(); }, 520); }; /* hard cut to the station's first frame (no fade, no dark dip) */
  if (!(DZ && DZ.station && DZ.station.play)) { drop(); mbEnd(B, 'gate'); return; }
  try { if (DZ.stationPrep) DZ.stationPrep({ base: 'world/', station: bkStn(), audio: function () { return typeof sotaAC === 'function' && sotaAC(); } }); } catch (e0) {}
  new Image().src = 'world/bike_ban_cuhd.webp'; B.el.classList.add('stn'); B.st0 = performance.now();
  B.stn = DZ.station.play({ kind: 'live', from: 'hall', onFirst: drop, keep: 1, D: 0, skill: B.botMode ? 'pro' : 'player', parent: B.el, z: 2, clock: function () { return (performance.now() - B.st0) / 1000; }, dep: B.dep,
    onPhase: function (n) { ev('world:bike:station:' + n); if (n === 'platform') sotaChaseCut((B.stn && B.stn.caught) ? 'platform' : 'gate'); },
    onBan: function (rect, k2, cont) { ev('world:bike:ban:window'); var kind = (B.stn && B.stn.caught) ? 'smirk' : 'wave'; setTimeout(function () { bkCloseUp(B, kind, hold, cont); }, Math.round(380 * Math.max(k, 0.3))); },
    covered: function () { return !!B.el.querySelector('.bkcu'); },
    onDone: function () { var ok = !!(B.stn && B.stn.caught); B.stn = null; mbEnd(B, ok ? 'platform' : 'gate'); } });
  mbDuck(0.8); setTimeout(drop, 200); }
/* "Ban got away" (the station scene ended on the gate outcome): a small glass card at the top/centre, nothing at the bottom. Retry chase restarts the scooter chase
   at its start (no pre-chase cutscene, no Essence, SAVE.chk stays so a reload returns to the pickup); Continue to Chapter 2 = the old gate ending (pays MB.ess.gate once). */
/* v6.7.22 Item 3: removed #bkmiss retry popup; missing Ban flows continuously into Ch2 */
function mbEnd(B, grade) { if (B.end) return; /* v6.7.22 Item 3: gate flows straight into Ch2 with no retry card */ bkDlgUp(B); sotaChaseCut(grade); B.end = grade; ev('world:bike:end:' + grade); var t = B.chaseT || 0, best = (SAVE.bike && SAVE.bike.best) || 0, TD = bkTod(), ST = bkStn();
  SAVE.bike = SAVE.bike && typeof SAVE.bike === 'object' ? SAVE.bike : {}; SAVE.bike.runs = (SAVE.bike.runs | 0) + 1; SAVE.chase = 1; delete SAVE.chk; var GR = { road: 1, gate: 2, platform: 3 }; var n = MB.ess[grade] || 5; if (SAVE.bike.paid) n = 0; else { SAVE.bike.paid = 1; SAVE.ess = (SAVE.ess | 0) + n; } /* the Essence is paid ONCE, in the same save as the final outcome (never per retry, never twice) */
  if (!SAVE.bike.grade || GR[grade] > GR[SAVE.bike.grade]) SAVE.bike.grade = grade; if (grade === 'platform' && t > 0 && (!best || t < best)) { SAVE.bike.best = Math.round(t * 10) / 10; B.newBest = 1; } mbSave('end');
  var L = { platform: [['', '<p class="dim">They hit the platform as the doors slide shut in their faces.</p>'], ['', '<p class="dim">Behind the glass, the man in the long coat smirks.</p>'], ['aoi', 'Seconds. We missed him by seconds.']],
    gate: [['', '<p class="dim">Up the stairs, ' + TD.train + ' is already sliding out.</p>'], ['', '<p class="dim">From the last car, he watches them. Pleased with himself.</p>'], ['ryo', 'He waited to see us.']] }[grade];
  var tm = Math.floor(t / 60) + ':' + ('0' + (t % 60).toFixed(1)).slice(-4);
  var fin = function () { save(); ev('world:ess:' + n + ':bike'); if (typeof hud === 'function') hud(); ev('world:bike:board'); W.ch2IntroArc = 1; mbClose(B); var d = B.done; if (d) d(); };
  var DZ = root.FFF_DISTRICT; if (DZ && DZ.stopSound) DZ.stopSound(); if (root.FFF_CH2_INTRO) { fin(); return; } scene(null, L, fin); }
/* the station's last frame and the held map stay up until the stage clears under the next black (sotaShrineOff), so the plaza never flashes back */
function mbClose(B) { if (B.closed) return; B.closed = 1; sotaChaseCut('close'); try { var Ag = root.AUDIO && root.AUDIO.st; if (W.ch2IntroArc && W.ch1Chase && Ag && Ag.ctx && Ag.track === 'ch1_chase' && typeof sotaMusLvl === 'function') { var tg = Ag.ctx.currentTime; Ag.mus.gain.cancelScheduledValues(tg); Ag.mus.gain.setTargetAtTime(sotaMusLvl(Ag), tg, 0.25); } } catch (eG) {} /* chase music: undo the station duck (0.8) so ch1_chase carries on at its normal level through the platform, train and plaza */ mbEngine('stop'); mbUnzoom(B); if (B.stn) { try { B.stn.stop(); } catch (x) {} B.stn = null; } var DZ = root.FFF_DISTRICT; if (DZ && DZ.stopSound) DZ.stopSound(); mbDrop();
  [W.ryo, W.aoi].forEach(function (s, i) { s.x = B.home[i][0]; s.y = B.home[i][1]; s.dir = B.home[i][2]; });
  var off = function () { if (B.offDone) return; B.offDone = 1; var wd = document.getElementById('world'); if (B.hold) { W.paused = B.hold.p; if (wd) wd.style.visibility = B.hold.v; B.hold = null; } if (B.el) { B.el.remove(); } bkDlgDown(B); RKS.busy = 0; ev('world:mb:off'); };
  (W.sotaOffQ = W.sotaOffQ || []).push(off); setTimeout(off, 2600);
  W.bike = null; sLock(0, 'bike'); W.cut = false; W.cutRun = null; W.pan = null; camera(true); ev('world:bike:close'); }
function bikeChase(done, opt) { opt = opt || {}; if (W.bike) return; ev('world:bike:start'); if (root.__chPrep) root.__chPrep(opt); /* CHH: the pickup checkpoint */
  var B = W.bike = { mb: 1, t: 0, done: done, log: [], botMode: typeof opt.bot === 'string' ? opt.bot : (root.FFF_BIKE_BOT || '') }, r = W.ryo, a = W.aoi;
  B.home = [[r.x, r.y, r.dir], [a.x, a.y, a.dir]]; W.dlg = true; W.cut = true; sLock(1, 'bike'); W.path = []; W.arrive = null; W.camFocus = null; mbCamHand();
  mbPreload(); if (root.FFF_DISTRICT && root.FFF_DISTRICT.preload) root.FFF_DISTRICT.preload('world/');
  var go = function () { sotaChaseMusic(); mbRide(B); };
  if (opt.handoff || opt.pickup || opt.quick) { go(); return B; }
  scene(null, [['', '<p class="dim">Two scooters stand chained together in the Gate Plaza lot, keys in. Aoi cuts the cable with one strike.</p>'], ['aoi', 'The station\u2019s past the Front Gate. Eight minutes.'], ['ryo', 'Then we ride.']], function () {
    var TA = RKT.aoi, TR = RKT.ryo, A2 = TA[TA.length - 1], R2 = TR[TR.length - 1]; r.x = RKT.L[0] + R2[1]; r.y = RKT.AY + R2[2]; a.x = RKT.L[1] + A2[1]; a.y = RKT.AY + A2[2]; RKS.out = 1; RKS.ok = 0; mbSeat(); W.dlg = true; go(); });
  return B; }
/*MB_END*/
root.FFF_BIKE = { start: bikeChase, bot: bkBot, K: BK, CFG: BK_CFG, OBS: BK_OBS, MAT: BK_MAT, T1: BK_T1, T3: BK_T3, WOBBLE: BK_WOBBLE, CRASH: BK_CRASH, class: bkClass, hit: bkHit, path: bkPath, at: bkAt, S: BKS, BEATS: BK_BEATS, beat: bkBeat, hooks: (root.FFF_BIKE && root.FFF_BIKE.hooks) || [], drawHooks: (root.FFF_BIKE && root.FFF_BIKE.drawHooks) || [], close: function () { if (W.bike) bkClose(W.bike); }, end: function (g) { if (W.bike) bkEnd(W.bike, g); } };
/*BIKE_END*/
/* CHH_BEGIN chase-handoff */
/* chase-handoff (Erik t1331u): the scooter chase is the Ch1 -> Ch2 handoff. Checkpoint at the pickup, SAVE.chase when it is done, resume on Continue,
   the Chapter Two prompt rides it first, and the Bond card is held until it is over. */
(function () {
  if (root.__chHold) return;
  function chDone() { try { if (root.FFF_BIKE_OFF || SAVE.chase || (SAVE.bike && (SAVE.bike.runs | 0) > 0)) return true; if (typeof c2On === 'function' && c2On()) return true; if ((SAVE.chapter | 0) >= 2) return true; } catch (e) {} return false; }
  function pending() { return !!(typeof goukiDown === 'function' && goukiDown() && !chDone()); }
  function midHandoff() { return !!(SAVE.gouki && !SAVE.ch1 && pending()); } /* Gouki fell, Chapter One not closed, chase not finished */
  root.__chHold = function () { try { return !!(W.bike || W.chGo || W.ch1Chase || document.getElementById('bkui') || midHandoff()); } catch (e) { return false; } };
  root.FFF_CHASE = { done: chDone, pending: pending };
  function pickPos() {
    if (W.rackRide) return [W.rackRide.ryo, W.rackRide.aoi];
    var c = SAVE.chk; if (c && c.at === 'pickup' && c.r && c.a) return [c.r, c.a];
    var TA = RKT.aoi, TR = RKT.ryo, a = TA[TA.length - 1], r = TR[TR.length - 1];
    return [[RKT.L[0] + r[1], RKT.AY + r[2]], [RKT.L[1] + a[1], RKT.AY + a[2]]]; }
  root.__chPrep = function (opt) {
    try { if (W.lvcOn && root.lvDefer) root.lvDefer(); } catch (e0) {} /* a card already up goes back in the queue */
    if ((opt.s0 || 0) >= 1 || opt.path) return;
    var r = W.ryo, P = pickPos(); if (!(opt.handoff || opt.pickup) || Math.hypot(r.x - P[0][0], r.y - P[0][1]) > 160) return;
    var path = [[r.x, r.y], [1440, r.y], [1440, 3990]]; /* rack -> Gate Avenue -> the Front Gate (the old route's last leg) */
    opt.path = path; if (opt.t0 == null) opt.t0 = Math.max(0, (bkPath(BK.A).len - bkPath(path).len) / BK.vHold);
    if (!chDone()) { if (!SAVE.c2pre) brSnap(); /* the end-of-Ch1 state for Settings > Reset game > Bike ride */ SAVE.chk = { at: 'pickup', r: [Math.round(r.x), Math.round(r.y)], a: [Math.round(W.aoi.x), Math.round(W.aoi.y)] }; try { save(); } catch (e1) {} ev('world:chase:checkpoint'); }
    ev('world:chase:from:pickup'); };
  function free() { return !!(W.on && !W.bike && !W.dlg && !W.cut && !W.busy && !W.fading && !W.pan && !document.querySelector('#wdlg.on,#wchap,#wfade,#title.on,#game.on,#result.on,#wpause.on,#wlvc.on,#bkui')); }
  function toPickup(then) {
    fadeBlack(function () { if (W.inside) intExit(true); var P = pickPos(), ry = W.ryo, ao = W.aoi;
      try { RKS.out = 1; RKS.busy = 0; rkBuild(); } catch (e0) {}
      ry.x = P[0][0]; ry.y = P[0][1]; ao.x = P[1][0]; ao.y = P[1][1]; if (Math.hypot(ao.x - ry.x, ao.y - ry.y) < 30) { ao.x = ry.x + 36; ao.y = ry.y; } /* side by side on the plaza, east of Ryo (clear of the rack), never stacked */ ry.dir = 2; ao.dir = 2; resetTrail(ry.x, ry.y, 2); W.path = []; W.arrive = null; W.cut = true; W.cutRun = null; /* held like the live take-out: follow() would walk her onto Ryo's trail point */
      place(ry, 0); place(ao, 0); try { sotaDusk(2); } catch (e1) {} try { mbSeat(); mbPreload(); mbQuiet(1); } catch (e2) {} camera(true); ev('world:chase:pickup'); }, then); }
  function ride(done) { W.chGo = 1; W.dlg = true; bikeChase(function () { W.chGo = 0; done(); }, { handoff: 1, pickup: 1 }); }
  function readyPrompt(done) { W.dlg = true; ev('world:chase:ready');
    dialog('<b>The 5:00 Express</b><p>The scooters are out of the lot. Ban\u2019s motorcycle is long gone down Gate Avenue, and the train leaves in eight minutes.</p>',
      [['Ride', function () { ride(done); }, 'hot']], null); }
  function closeCh1() { sotaKbKeyItem(); fadeBlack(sotaShrineOff, chapterCard); } /* the same close as the live ending */
  /* called from enter() (cold = first entry since the page loaded) and from Load slot, BEFORE the v6.5.66 GK_RESUME (gkCardOpen) path: that path
     treats 'Gouki down, ending played, Chapter One not closed' as 'the card never came' and jumps straight to the Chapter One card, which skipped the chase.
     Returns true when it takes the reload over (the caller then drops GK_RESUME). */
  root.__chResume = function (resume, cold) {
    if (!resume || !cold || !SAVE.intro || W.chRes || W.bike || W.chGo || !(midHandoff() && SAVE.sc && SAVE.sc.ending)) return false;
    W.chRes = 1; ev('world:chase:resume:due'); var n = 0; try { RKS.out = 1; RKS.ok = 0; } catch (e0) {} /* the rack stays empty (no cable-locked pair, no rack banter on load) */
    (function wait() { if (W.bike || W.chGo || !midHandoff()) { W.chRes = 0; return; }
      if (!free()) { if (++n < 1200) setTimeout(wait, 250); else W.chRes = 0; return; }
      W.chGo = 1; toPickup(function () { W.chRes = 0; ev('world:chase:resume'); readyPrompt(closeCh1); }); })(); return true; };
  /* "Bike ride (end of Chapter 1)" (Ernest t4051u): Settings > Reset game, next to the Chapter One / Chapter Two resets, once the save has reached the end
   * of Chapter One. Keep my progress = the save as it was right after beating Gouki, the way the player won (SAVE.ch1end, snapped at the pickup checkpoint;
   * older saves without it: this save with the Chapter Two/Three run taken out), Fresh preset = the balanced Chapter Two preset. Both: SAVE.bike.paid / runs
   * cleared, SAVE.chase / chk cleared, then the scooter pickup (toPickup -> readyPrompt -> ride) and the normal close into the Chapter One card / Chapter Two.
   * The save it replaces is backed up to NGP_BAK first. */
  function brOk() { try { return !!(goukiDown() && (SAVE.ch1 || (SAVE.sc && SAVE.sc.ending) || (SAVE.chapter | 0) >= 2)); } catch (e) { return false; } }
  function brSnap() { try { var s = JSON.parse(JSON.stringify(SAVE)); delete s.ch1end; delete s.chk; SAVE.ch1end = { t: Date.now(), s: s }; ev('world:bikeride:snap'); } catch (e) {} }
  function brScrub(N) { N.dg = N.dg && typeof N.dg === 'object' ? N.dg : {}; delete N.dg.c2; delete N.dg.c3; N.qa = '';
    Object.keys(N.qs || {}).forEach(function (k) { if (/^(cq[23]_|sq_c[23]_)/.test(k)) delete N.qs[k]; }); if (N.qOff) Object.keys(N.qOff).forEach(function (k) { if (/^(cq[23]_|sq_c[23]_)/.test(k)) delete N.qOff[k]; }); }
  function brBuild(old, fresh) {
    var snap = old.ch1end && old.ch1end.s ? old.ch1end : null, N, from;
    if (fresh) { var sv = SAVE; try { c2Preset(); N = SAVE; } finally { SAVE = sv; } N.c2pre = 1; from = 'preset'; }
    else if (snap) { N = JSON.parse(JSON.stringify(snap.s)); brScrub(N); from = 'snap'; } /* scrubbed too: no Chapter Two/Three run can ride along */
    else { N = JSON.parse(JSON.stringify(old)); brScrub(N); from = 'derive'; }
    var KS = (typeof NG_SETTINGS !== 'undefined' ? NG_SETTINGS : []).concat(['binds', 'padBinds', 'padRev', 'pcScale', 'rumble', 'autoRun', 'audioMode', 'txtSize']);
    KS.forEach(function (k) { if (old[k] !== undefined) N[k] = JSON.parse(JSON.stringify(old[k])); });
    N.chapter = 1; N.ch1 = 0; N.ch2 = 0; delete N.chase; delete N.chk; N.gouki = 1; N.intro = 1; N.sc = N.sc && typeof N.sc === 'object' ? N.sc : {}; N.sc.ending = 1;
    var ob = old.bike && typeof old.bike === 'object' ? old.bike : {}; N.bike = {}; if (ob.best) N.bike.best = ob.best; if (ob.grade) N.bike.grade = ob.grade; /* paid + runs cleared: the ride pays again, once */
    if (snap) N.ch1end = snap; else delete N.ch1end;
    if (!N.hp) N.hp = MAXHP;
    return { N: N, from: from };
  }
  function brStart(fresh) {
    var r = brBuild(SAVE, !!fresh), N = r.N; ev('world:bikeride:start:' + (fresh ? 'fresh' : 'keep') + ':' + r.from);
    try { localStorage.setItem(NGP_BAK, JSON.stringify(SAVE)); localStorage.setItem(NGP_BAK + '_t', String(Date.now())); localStorage.setItem(NGP_BAK + '_src', 'bike'); /* dualgate: not an NG+ backup */ } catch (e0) {}
    W.scGen = (W.scGen | 0) + 1; try { if (typeof scKill === 'function') scKill(); } catch (e1) {}
    var wp = document.getElementById('wpause'); if (wp && wp.classList.contains('on')) { wp.className = ''; wp.innerHTML = ''; } W.paused = false;
    var cold = !W.ryo || !W.on;
    if (!cold && W.inside && typeof intExit === 'function') intExit(true);
    Object.keys(SAVE).forEach(function (k) { delete SAVE[k]; }); Object.keys(N).forEach(function (k) { SAVE[k] = N[k]; });
    W.dgF = []; W.dgRelay = null; W.gymGouki = null; W.intBul = null; W.intNurse = null; W.carry = null; W.lvHud = null; W.gymBossBusy = 0; W.gkFx = 0; W.gkFloor = null; W._gkLast = null;
    var world = document.getElementById('world'); if (world) world.classList.remove('inside', 'inroom', 'c2', 'c2town', 'c3');
    try { chSync(); } catch (e2) {} try { if (typeof c2ApplyHp === 'function') c2ApplyHp(); } catch (e3) {} try { pcApply(); } catch (e4) {}
    if (cold) { save(); W.dlg = false; enter(true); return; } /* from the title: enter() -> __chResume (mid-handoff + ending) -> the pickup */
    clearRoam(); W.crowdL = {}; try { if (typeof syncMinis === 'function') syncMinis(); } catch (e5) {} try { leaderSprites(); } catch (e6) {}
    try { if (root.FFF_UI && root.FFF_UI.show) root.FFF_UI.show('world'); } catch (e7) {} W.on = true; if (root.FFF) root.FFF.inWorld = true;
    save(); if (typeof hud === 'function') hud();
    W.path = []; W.dlg = true; W.chRes = 0; W.chGo = 1; try { AU.music(wTrack()); } catch (e8) {}
    toPickup(function () { ev('world:bikeride:pickup'); readyPrompt(closeCh1); }); }
  root.FFF_BIKERIDE = { ok: brOk, start: brStart, build: brBuild, snap: brSnap,
    label: 'Bike ride (end of Chapter 1)', body: 'Start again at the scooter pickup right after beating Gouki: your end-of-Chapter-One team, cards and ' + (typeof essName === 'function' ? essName() : 'Essence') + ', the chase reward paid once. Anything after that in this save goes (a backup is kept).' };
  /* 'Continue my save' into Chapter Two with the chase never finished: ride it first, then Chapter Two */
  if (typeof c2Begin === 'function' && !c2Begin._chh) { var c2b0 = c2Begin;
    c2Begin = function (freshStart) {
      if (!freshStart && W.on && !W.bike && pending()) { ev('world:chase:c2gate'); W.chGo = 1;
        toPickup(function () { ride(function () { sotaKbKeyItem(); SAVE.ch1 = 1; SAVE.chase = 1; delete SAVE.chk; save(); ev('world:chase:c2go'); /* GGD-477 journal fix: fadeBlack lifts the black (0.7 s) before its done callback, so the school map showed before the train bridge. Hold the black: fade in, sotaShrineOff under it, start Chapter Two while it is held, and drop it once the bridge covers the screen. */
        (function () { var f = document.createElement('div'); f.id = 'wfade'; document.body.appendChild(f); ev('world:fade');
          requestAnimationFrame(function () { f.classList.add('on'); });
          setTimeout(function () { sotaShrineOff(); c2b0(false);
            var n = 0, drop = function () { var br = document.getElementById('ch2TrainBridge'), pb = document.getElementById('ch2PlatBoard');
              if (br || pb || ++n > 240) { if (f.parentNode) f.remove(); return; } requestAnimationFrame(drop); };
            requestAnimationFrame(drop); }, 800); })(); }); });
        return; }
      return c2b0.apply(this, arguments); };
    c2Begin._chh = 1; }
})();
/* CHH_END */
function n9Wardens(lines, done) {
  syncWardens(true);
  var sh = PLACES.filter(function (q) { return q.id === 'shrine'; })[0];
  ev('world:wardens:approach');
  if (!sh || !W.ryo) { scene(null, lines, done); return; }
  W.dlg = false; W.path = [];
  var tx = sh.x, ty = sh.y + Math.round((sh.r || 80) * 0.45);
  var ok = walkTo(tx, ty, true, true); W.arrive = null;
  var t0 = performance.now();
  (function wait() {
    var near = Math.hypot(W.ryo.x - tx, W.ryo.y - ty) < 28;
    if (near || !ok || performance.now() - t0 > 2400) { W.path = []; W.dlg = true; scene(null, lines, done); return; }
    setTimeout(wait, 80);
  })();
}

drinkSoda = function (k) {
  k = SODAS[k] ? k : 'ramune';
  if (!(SAVE.soda[k] > 0)) return false;
  SAVE.soda[k]--; if (!SAVE.soda[k]) delete SAVE.soda[k];
  SAVE.sodaOn = 0; SAVE.sodaK = '';
  SAVE.sp = Math.min(SPMAX, (SAVE.sp | 0) + 5);
  SAVE.sodaSeen = SAVE.sodaSeen || {}; SAVE.sodaSeen.fizz = 1; SAVE.sodaSeen.cola = 1; SAVE.sodaSeen.orange = 1;
  save(); hud();
  try { AU.play('pl_heal', { gain: 0.55 }); } catch (e) {}
  try { actPlay('drink'); } catch (e2) {}
  ev('world:soda:spirit:+5:' + SAVE.sp);
  var e = document.createElement('div'); e.className = 'sodafl solid'; e.style.color = '#9fd8c8'; e.innerHTML = '<b>+5 Spirit</b>';
  document.body.appendChild(e); setTimeout(function () { if (e.parentNode) e.remove(); }, 1400);
  return true;
};

/* v6.5.63-eat wire begin */
/* v6.5.63-eat: on-the-spot food + soda open their mini-game (EATG, the overlay at the end of the file).
 * The counter / machine code has already charged and applied the normal effect (so a reload mid-game keeps it); the game then settles it:
 * WIN = full HP (food) / full SP (soda), CLOSE MISS = the normal effect, BAD RUN = half of the normal effect (the mockup's fail rule). */
var EAT_GAME = { 'Onigiri': 'onigiri', 'Melon bread': 'melonbread', 'Yakisoba bread': 'yakisoba', 'Custard pudding': 'pudding', 'Hot lunch': 'lunch', 'An-toast': 'antoast', 'Omurice': 'omurice' };
var EATG_HOLD = null;
function eatgCloseBag() { /* the pause bag must be gone before the overlay, and must not come back under it */
  try { if (typeof phClose === 'function') phClose(); } catch (e) {}
  var o = document.getElementById('wpause'); if (o) { o.className = ''; }
  W.paused = false; W.dlg = false;
}
function eatgHold(on) { /* the map sleeps under the overlay: its loop idles like the pause menu and its layer stops painting */
  var wd = document.getElementById('world');
  if (on) { if (EATG_HOLD) return; EATG_HOLD = { p: W.paused, v: wd ? wd.style.visibility : '' }; W.paused = true; if (wd) wd.style.visibility = 'hidden'; return; }
  if (!EATG_HOLD) return; var h = EATG_HOLD; EATG_HOLD = null; W.paused = h.p; if (wd) wd.style.visibility = h.v; }
function eatgWho() { try { return SAVE.act === 'aoi' ? 'aoi' : 'ryo'; } catch (e) { return 'ryo'; } }
function eatgOn(item) { var G = root.EATG; return !!(G && !root.FFF_EATG_OFF && G.has(item) && !G.busy() && W.on); }
function eatgRows(stat, add, half, mx) { var u = stat === 'hp' ? ' HP' : ' SP';
  return { win: ['WIN', stat === 'hp' ? 'FULL HP' : 'FULL SP', 'back to ' + mx + ' / ' + mx], close: ['CLOSE MISS', '+' + add + u, 'the normal ' + (stat === 'hp' ? 'heal' : 'boost')], bad: ['BAD RUN', '+' + half + u, 'half of normal'] }; }
var eatFx0 = eatFx;
eatFx = function (ic, nm, h0, msg) {
  var id = EAT_GAME[nm], self = this, args = arguments; if (!id || !eatgOn(id)) return eatFx0.apply(self, args);
  var h1 = SAVE.hp, add = Math.max(0, h1 - h0), half = id === 'lunch' ? add : Math.ceil(add / 2), /* v6.5.66 (Erik t575u): the one hot lunch is 50% HP unless you win (full); no bad-run halving */ tg = { win: MAXHP, close: h1, bad: Math.min(MAXHP, h0 + half) }, b0 = W.busy;
  eatgCloseBag(); W.busy = true; W.path = []; eatgHold(true); ev('world:eatg:open:' + id);
  var ok = root.EATG.open({ item: id, who: eatgWho(), hp0: h0, sp0: SAVE.sp | 0, maxhp: MAXHP, spmax: SPMAX, rows: (function (r) { if (id === 'lunch') r.bad = ['BAD RUN', '+' + add + ' HP', 'still half your HP']; return r; })(eatgRows('hp', add, half, MAXHP)), bot: root.FFF_EATG_BOT,
    target: function (r) { return { hp: tg[r] != null ? tg[r] : h1, sp: SAVE.sp | 0 }; },
    onEnd: function (res) { eatgHold(false); SAVE.hp = Math.min(MAXHP, tg[res] != null ? tg[res] : h1); save(); hud(); W.busy = b0; W.path = []; W.cool = Math.max(W.cool || 0, 0.5); eatFx0.call(self, ic, nm, h0, msg); ev('world:eatg:' + id + ':' + res); } });
  if (!ok) { eatgHold(false); W.busy = b0; return eatFx0.apply(self, args); }
};
var drinkSoda0 = drinkSoda;
drinkSoda = function (k) {
  k = SODAS[k] ? k : 'ramune'; if (!eatgOn('ramune')) return drinkSoda0(k);
  if (!(SAVE.soda[k] > 0)) return false;
  SAVE.soda[k]--; if (!SAVE.soda[k]) delete SAVE.soda[k]; SAVE.sodaOn = 0; SAVE.sodaK = '';
  SAVE.sodaSeen = SAVE.sodaSeen || {}; SAVE.sodaSeen.fizz = 1; SAVE.sodaSeen.cola = 1; SAVE.sodaSeen.orange = 1;
  var s0 = SAVE.sp | 0, tg = { win: SPMAX, close: Math.min(SPMAX, s0 + 5), bad: Math.min(SPMAX, s0 + 3) }, b0 = W.busy;
  SAVE.sp = tg.close; save(); hud(); try { if (root.INPUT && root.INPUT.rumble) root.INPUT.rumble('soda'); } catch (eR) {}
  eatgCloseBag(); W.busy = true; W.path = []; eatgHold(true); ev('world:eatg:open:soda');
  var ok = root.EATG.open({ item: 'ramune', who: eatgWho(), hp0: SAVE.hp, sp0: s0, maxhp: MAXHP, spmax: SPMAX, rows: eatgRows('sp', 5, 3, SPMAX), bot: root.FFF_EATG_BOT,
    target: function (r) { return { hp: SAVE.hp, sp: tg[r] != null ? tg[r] : tg.close }; },
    onEnd: function (res) { eatgHold(false); SAVE.sp = tg[res] != null ? tg[res] : tg.close; save(); hud(); W.busy = b0; W.path = []; W.cool = Math.max(W.cool || 0, 0.5);
      try { AU.play('pl_heal', { gain: 0.55 }); } catch (e) {} try { actPlay('drink'); } catch (e2) {}
      var d = SAVE.sp - s0, e = document.createElement('div'); e.className = 'sodafl solid'; e.style.color = '#9fd8c8'; e.innerHTML = '<b>+' + d + ' Spirit</b>';
      document.body.appendChild(e); setTimeout(function () { if (e.parentNode) e.remove(); }, 1400); ev('world:eatg:soda:' + res + ':' + SAVE.sp); } });
  if (!ok) { eatgHold(false); W.busy = b0; SAVE.sp = s0; SAVE.soda[k] = (SAVE.soda[k] | 0) + 1; save(); hud(); return drinkSoda0(k); }
  return true;
};
root.FFF_EATG_SP = function (it, s0, done) { /* Kissa Gekko's four coffees: each has its own cup in the coffee sip game; settles the SP the counter already added */
  var id = ({ blend: 'blend', iced: 'iced', lait: 'lait', wiener: 'wiener', hojicha: 'hojicha', mugi: 'mugi', oolong: 'oolong', cancoffee: 'cancoffee' })[it.id]; if (!id || !eatgOn(id)) return false;
  var spM = SPMAX, s1 = SAVE.sp | 0, add = Math.max(0, s1 - s0), half = Math.ceil(add / 2), tg = { win: spM, close: s1, bad: Math.min(spM, s0 + half) }, b0 = W.busy;
  eatgCloseBag(); W.busy = true; W.path = []; eatgHold(true); ev('world:eatg:open:' + it.id);
  var ok = root.EATG.open({ item: id, who: eatgWho(), hp0: SAVE.hp, sp0: s0, maxhp: MAXHP, spmax: spM, rows: eatgRows('sp', add, half, spM), bot: root.FFF_EATG_BOT,
    target: function (r) { return { hp: SAVE.hp, sp: tg[r] != null ? tg[r] : s1 }; },
    onEnd: function (res) { eatgHold(false); SAVE.sp = tg[res] != null ? tg[res] : s1; save(); hud(); W.busy = b0; W.path = []; if (done) done(SAVE.sp - s0); ev('world:eatg:' + it.id + ':' + res); } });
  if (!ok) { eatgHold(false); W.busy = b0; } return ok;
};
root.FFF_EATG_MILK = function (it, apply, done) { /* the sento milks: the shake-and-chug game with a glass milk bottle (coffee milk = SP, fruit milk = HP) */
  var id = ({ cmilk: 'cmilk', fmilk: 'fmilk' })[it.id]; if (!id || !eatgOn(id)) return false;
  var stat = id === 'fmilk' ? 'hp' : 'sp', mx = stat === 'hp' ? MAXHP : SPMAX, v0 = (stat === 'hp' ? SAVE.hp : SAVE.sp) | 0, s0 = SAVE.sp | 0, h0 = SAVE.hp | 0, b0 = W.busy;
  apply(it); var v1 = (stat === 'hp' ? SAVE.hp : SAVE.sp) | 0, add = Math.max(0, v1 - v0), half = Math.ceil(add / 2), tg = { win: mx, close: v1, bad: Math.min(mx, v0 + half) };
  eatgCloseBag(); W.busy = true; W.path = []; eatgHold(true); ev('world:eatg:open:' + id);
  var ok = root.EATG.open({ item: id, who: eatgWho(), hp0: h0, sp0: s0, maxhp: MAXHP, spmax: SPMAX, rows: eatgRows(stat, add, half, mx), bot: root.FFF_EATG_BOT,
    target: function (r) { var t = tg[r] != null ? tg[r] : v1; return stat === 'hp' ? { hp: t, sp: SAVE.sp | 0 } : { hp: SAVE.hp | 0, sp: t }; },
    onEnd: function (res) { eatgHold(false); var t = Math.min(mx, tg[res] != null ? tg[res] : v1); if (stat === 'hp') SAVE.hp = t; else SAVE.sp = t; save(); hud(); W.busy = b0; W.path = [];
      try { actPlay('drink', W.ryo); } catch (e) {} try { AU.play('pl_heal', { gain: 0.45 }); } catch (e2) {} try { if (typeof vitFlo === 'function') vitFlo(stat, t - v0); } catch (e3) {}
      if (done) done(); ev('world:eatg:' + id + ':' + res); } });
  if (!ok) { eatgHold(false); W.busy = b0; } return ok;
};
var useHeal1 = useHeal; /* the candy bar: the quick-bite game settles the heal the bag already applied */
useHeal = function (i) {
  var k = SAVE.heal && SAVE.heal[i]; if (k !== 'candy' || !eatgOn('candy')) return useHeal1(i);
  var h0 = SAVE.hp | 0, ok = useHeal1(i); if (!ok) return ok;
  var h1 = SAVE.hp | 0, add = Math.max(0, h1 - h0), half = Math.ceil(add / 2), tg = { win: MAXHP, close: h1, bad: Math.min(MAXHP, h0 + half) }, b0 = W.busy;
  eatgCloseBag(); W.busy = true; W.path = []; eatgHold(true); ev('world:eatg:open:candy');
  var go = root.EATG.open({ item: 'candy', who: eatgWho(), hp0: h0, sp0: SAVE.sp | 0, maxhp: MAXHP, spmax: SPMAX, rows: eatgRows('hp', add, half, MAXHP), bot: root.FFF_EATG_BOT,
    target: function (r) { return { hp: tg[r] != null ? tg[r] : h1, sp: SAVE.sp | 0 }; },
    onEnd: function (res) { eatgHold(false); SAVE.hp = Math.min(MAXHP, tg[res] != null ? tg[res] : h1); save(); hud(); W.busy = b0; W.path = []; W.cool = Math.max(W.cool || 0, 0.5);
      try { if (typeof vitFlo === 'function') vitFlo('hp', SAVE.hp - h0); } catch (e) {} ev('world:eatg:candy:' + res); } });
  if (!go) { eatgHold(false); W.busy = b0; } return ok;
};
/* v6.5.63-eat wire end */

function bondUnlockLines(p, lv) {
  var dmg = STORY.bondDmg(lv), lines = [];
  lines.push(['Special ' + dmg + ' dmg', 'Your special hits for ' + dmg + '.']);
  if (p === 'fierce') {
    var br = lv >= 3 ? 2 : 1;
    lines.push(['Guard break +' + br, 'Your special cracks ' + br + ' more Guard.']);
    if (lv >= 2 && lv < 5) lines.push(['Burn 1', 'After your special hits, the enemy burns for 1 damage a turn, for 3 turns.']); /* GGD-362 */
    if (lv >= 5) { var bu = lv >= 6 ? 3 : 2; lines.push(['Burn ' + bu, 'After your special hits, the enemy burns for ' + bu + ' damage a turn, for 3 turns.']); }
  } else if (p === 'strategic') {
    var mk = lv >= 6 ? 4 : lv >= 3 ? 3 : 2, ct = lv >= 6 ? 3 : lv >= 3 ? 2 : 1;
    lines.push(['Mark +' + mk, 'After your special hits, the next attack on that enemy (either fighter) does +' + mk + '.']);
    lines.push(['Counters +' + ct, 'When you counter, you hit back for ' + ct + ' extra.']);
    if (lv >= 5) { var ks2 = lv >= 6 ? 15 : 10, bs2 = lv >= 6 ? 10 : 5; lines.push(['Combo Fuel', 'After your special hits, you keep ' + ks2 + ' Spirit and your benched partner gains ' + bs2 + ' Spirit.']); }
    else if (lv >= 4) lines.push(['Bench +5 · Keep +5', 'After your special hits, you keep 5 Spirit and your benched partner gains 5 Spirit.']);
    else if (lv >= 2) lines.push(['Bench +5', 'After your special hits, your benched partner gains 5 Spirit.']); /* GGD-362 */
  } else if (p === 'balanced') {
    var bt2 = lv >= 6 ? 4 : lv >= 5 ? 3 : lv >= 2 ? 2 : 1, bg2 = lv >= 6 ? 5 : lv >= 5 ? 4 : 2; /* GGD-362: Guard 2 through Lv 4 */
    lines.push(['Bulwark ' + bt2 + (bt2 === 1 ? ' turn' : ' turns') + ' \u00b7 Guard ' + bg2, 'After your special hits, your Guard is topped up to ' + bg2 + ' at the end of each of your turns for ' + bt2 + ' enemy turn' + (bt2 === 1 ? '' : 's') + '.']);
    if (lv >= 4) { var cap2 = lv >= 6 ? 10 : lv >= 5 ? 6 : 3; lines.push(['Rebound up to ' + cap2, 'While Bulwark is up, damage your Guard stops is stored (up to ' + cap2 + ') and released as bonus damage on your next attack\u2019s first hit.']); }
  }
  if (lv >= 2) { var sp2 = lv >= 4 ? 10 : 5; lines.push(['Start Spirit +' + sp2, 'Every fight starts with ' + sp2 + ' more Spirit.']); } /* GGD-362 (all paths) */
  var m6 = lvPerks(p, lv); ['echo', 'sb2', 'sync', 'awake'].forEach(function (k) { if (m6[k]) lines.push([m6[k].n + ' ' + m6[k].v, m6[k].t]); }); /* v6.5.16 Lv 7-10 */
  return lines;
}
/* GGD-362 Spirit Conditioning card (mock363 G): the Showdown handheld's combo discount, its tier and the next tier, on the Bond screen. */
function scCard362() { var H = root.FFF_HH && root.FFF_HH.cond; if (!H || !H.cfg) return ''; if (!(SAVE && SAVE.hh && SAVE.hh.taught)) return ''; /* GGD-362 (Erik): hidden until Sota teaches Shonen Showdown (the hh taught flag), no LOCKED placeholder before that */ var lvl = H.level() | 0, wins = H.pool() | 0, U = H.cfg.unlock || [3, 6, 9], C = H.cfg.combo, N = H.nums(lvl), N2 = H.nums(Math.min(U.length, lvl + 1));
  var need = function (i) { return Math.max(0, (U[i] - 1) * 4); }, RN = ['', 'I', 'II', 'III'], seg = '';
  for (var i = 0; i < U.length; i++) { var a = i ? need(i - 1) : 0, b = need(i), f = lvl > i ? 1 : lvl === i ? Math.max(0, Math.min(1, (wins - a) / Math.max(1, b - a))) : 0; seg += '<i><u style="width:' + Math.round(f * 100) + '%"></u></i>'; }
  var row = function (lab, base, now, nx, note) { return '<div class="scr"><span>' + lab + '</span><b>' + (now < base ? '<s>' + base + '</s> ' : '') + '<em>' + now + ' Spirit</em>' + (note ? '<small class="scn">' + note + '</small>' : '') + '</b></div>'; }; /* menu-fixes 4.3: labelled costs, tiers as numbers (no "5 at I") */
  var nxt = lvl < U.length ? need(lvl) : 0;
  return '<section class="sc362"><div class="sch"><svg viewBox="0 0 16 18" aria-hidden="true"><path d="M8 1c1 3 5 5 5 9.5A5 5 0 0 1 3 10.5C3 8 4.5 6.6 5.6 5.4c.2 1.6.9 2.6 1.9 3C7.2 6 7.3 3.4 8 1z" fill="#ff9a2a"/><path d="M8 9c.6 1.5 2.2 2.2 2.2 4.2a2.2 2.2 0 0 1-4.4 0c0-1 .5-1.6 1-2.1.1.6.4 1 .8 1.1C7.5 11 7.6 10 8 9z" fill="#ffe08a"/></svg><b>Spirit Conditioning</b><em>' + (lvl ? 'Tier ' + lvl + ' of ' + U.length : 'No tier yet') + '</em></div><p class="sci">Lowers the Spirit cost of combo attacks.</p><div class="scb">' + seg + '</div>'
    + row('Double combo cost', C[2][0], N.dbl, 0, lvl < U.length && N2.dbl < N.dbl ? 'Tier ' + (lvl + 1) + ': ' + N2.dbl + ' Spirit' : '')
    + row('Triple combo cost', C[3][0], N.tri, 0, lvl < U.length && N2.tri < N.tri ? 'Tier ' + (lvl + 1) + ': ' + N2.tri + ' Spirit' : '')
    + '<p>Win Sh\u014dnen Showdown matches to raise the tier. First wins: ' + wins + '.' + (nxt ? ' Next tier at ' + nxt + ' first wins.' : ' Top tier reached.') + '</p></section>'; } /* menu-fixes 4.3: the Quad row (Chapter 3) is hidden */
bondPane = function () {
  if (!STORY || !STORY.bond) return '<p class="pnote">Bond is not available.</p>';
  var B = STORY.bond(SAVE), BD = STORY.BOND, C = root.ENGINE.cards(), p = B.path, X = STORY.bondBar(SAVE), lv = X.lv;
  var names = { fierce: 'Fierce', strategic: 'Strategic', balanced: 'Compassionate' };
  var sigN = function (id) { return (C[id] && C[id].n) || id; };
  var rs = p ? sigN(BD.SIG[p]) : 'Special', as = p ? sigN(BD.ASIG[p]) : '';
  var h = '<div class="nbond">';
  h += '<section class="ncard"><div><b class="path">' + (p ? names[p] + ' path' : 'No path yet') + '</b>' + (p ? '<p>Special: ' + rs + (as ? ' \u00b7 ' + as : '') + '</p>' : '<p>Chosen in the courtyard after the first fights.</p>') + '</div><div class="nlv"><b>LV ' + lv + '</b><small><em>' + X.at + '/' + X.need + '</em> XP</small></div>';
  h += '<i class="nbar"><u style="width:' + Math.round(X.frac * 100) + '%"></u></i></section>';
  if (p) {
    h += '<h3>Unlocked</h3>' + bondUnlockLines(p, lv).map(function (L) {
      return '<article class="br"><span><strong>' + L[0] + '</strong><small>' + L[1] + '</small></span></article>';
    }).join('');
  }
  h += scCard362(); /* GGD-362 */
  return h + '</div>';
};
function n9CxCount(cat) {
  var list = n9CxList(cat), on = list.filter(function (x) { return x.ok; }).length;
  return on + ' of ' + list.length;
}
function n9CxList(cat) {
  if (cat === 'bond') return [{ id: 'bond', lab: 'Bond', sub: 'Paths, levels, XP and tag-ins', ok: 1, bond: 1 }];
  if (cat === 'foes') {
    var ids = [{ id: 'gouki', tier: 'Boss' }, { id: 'mb_lib', tier: 'Sub-Boss' }, { id: 'mb_art', tier: 'Sub-Boss' }, { id: 'mb_cafe', tier: 'Sub-Boss' }, { id: 'mb_field', tier: 'Sub-Boss' },
      { id: 'bully1', tier: 'Delinquent' }, { id: 'bully2', tier: 'Delinquent' }, { id: 'bully3', tier: 'Delinquent' }, { id: 'bully4', tier: 'Delinquent' },
      { id: 'c2_punk', tier: 'Street' }, { id: 'c2_suit', tier: 'Street' }, { id: 'c2_boso', tier: 'Street' }, { id: 'c2_hustler', tier: 'Street' },
      { id: 'mb2_arcade', tier: 'Turf boss' }, { id: 'mb2_game', tier: 'Turf boss' }, { id: 'mb2_sento', tier: 'Turf boss' }, { id: 'mb2_depot', tier: 'Turf boss' }, { id: 'c2_boss', tier: 'Chapter Boss' }];
    return ids.map(function (e) {
      var ok = cxLv(e.id) > 0 || (e.id.indexOf('mb_') === 0 && known(e.id)) || (e.id === 'gouki' && (known('gouki') || goukiDown() || told('gouki'))) || (e.id === 'c2_boss' && cxLv('c2_boss') > 0) || (e.id.indexOf('mb2_') === 0 && beaten(e.id));
      return { id: e.id, lab: ok ? cxName(e.id) : '???', sub: e.tier, ok: !!ok };
    });
  }
  if (cat === 'cast') {
    var cast = CX_CAST.slice();
    cast.push({ id: 'genji', n: 'Genji Kurogane', role: 'Boxing coach', lore: 'Aoi\u2019s family contact in the central district. His gym is the Chapter 2 base. He teaches Sneak Attack, Sync Break and Cover Up.', need: function () { return !!(SAVE.ch1 || (SAVE.dg && SAVE.dg.c2 && SAVE.dg.c2.e && SAVE.dg.c2.e.genji)); } });
    return cast.map(function (e) { var ok = e.always || (e.need && e.need()); return { id: e.id, lab: ok ? e.n : '???', sub: e.role, ok: !!ok, raw: e }; });
  }
  if (cat === 'food') {
    var out = [];
    Object.keys(FOODS).forEach(function (k) { out.push({ id: 'food_' + k, lab: FOODS[k].n, sub: '\u00a5' + FOOD.cost + ' \u00b7 eaten on the spot \u00b7 +30% HP, full HP on a mini-game win', ok: 1, food: k }); }); /* v6.5.63-eat */
    out.push({ id: 'soda', lab: 'Soda', sub: '\u00a53 \u00b7 +5 Spirit on the map, full on a shake-and-chug win', ok: 1, soda: 1 });
    Object.keys(HITEM).forEach(function (k) { var H = HITEM[k]; out.push({ id: 'heal_' + k, lab: H.n, sub: 'Carryable \u00b7 +' + Math.round(H.pct * 100) + '% HP', ok: 1, heal: k }); });
    return out;
  }
  if (typeof cxCatList === 'function' && cat !== 'bond') return cxCatList(cat === 'items' ? 'food' : cat);
  return [];
}
function n9CxHasGear() {
  var g, k, own, slotOpen;
  if (typeof gearS !== 'function') return false;
  g = gearS(); own = (g && g.own) || {};
  if (typeof GEAR !== 'undefined') {
    for (k in own) if (own[k] && GEAR[k] && !GEAR[k].soon) return true;
  }
  slotOpen = (typeof c2On === 'function' && c2On()) || !!(SAVE.dg && SAVE.dg.c2);
  if (slotOpen && typeof OF_KEYS !== 'undefined' && typeof ofOwned === 'function') {
    for (k = 0; k < OF_KEYS.length; k++) if (ofOwned(OF_KEYS[k])) return true;
  }
  return false;
}
function n9CxHasTech() {
  var L = (SAVE && SAVE.c2les) || {};
  return !!(L.sneak || L.assist || L.cover);
}
function n9BondDmgLine(lv) {
  return (STORY && STORY.bondDmg) ? STORY.bondDmg(lv) : (lv <= 5 ? [12, 14, 15, 17, 18][Math.max(0, lv - 1)] : 18 + (lv - 5));
}
function n9BondPerkLine(p, lv) {
  var parts = [], mk, ct, ks, bs, dg, b2, ep;
  if (p === 'fierce') {
    parts.push('Guard break +' + (lv >= 3 ? 2 : 1));
    if (lv >= 5) parts.push('Burn ' + (lv >= 6 ? 3 : 2) + ' a turn, for 3 turns'); else if (lv >= 2) parts.push('Burn 1 a turn, for 3 turns'); /* GGD-362 */
  } else if (p === 'strategic') {
    mk = lv >= 6 ? 4 : lv >= 3 ? 3 : 2;
    ct = lv >= 6 ? 3 : lv >= 3 ? 2 : 1;
    parts.push('Mark +' + mk);
    parts.push('Counters +' + ct);
    if (lv >= 5) {
      ks = lv >= 6 ? 15 : 10;
      bs = lv >= 6 ? 10 : 5;
      parts.push('Combo Fuel: keep ' + ks + ' Spirit, bench +' + bs);
    } else if (lv >= 2) parts.push(lv >= 4 ? 'Combo Fuel: keep 5 Spirit, bench +5' : 'Bench +5 Spirit'); /* GGD-362 */
  } else if (p === 'balanced') {
    var bt3 = lv >= 6 ? 4 : lv >= 5 ? 3 : lv >= 2 ? 2 : 1, bg3 = lv >= 6 ? 5 : lv >= 5 ? 4 : 2; /* GGD-362 */
    parts.push('Bulwark ' + bt3 + (bt3 === 1 ? ' turn' : ' turns') + ', Guard ' + bg3);
    if (lv >= 5) parts.push('Rebound up to ' + (lv >= 6 ? 10 : 6)); else if (lv >= 4) parts.push('Rebound up to 3');
  }
  if (lv >= 2) parts.push('Start Spirit +' + (lv >= 4 ? 10 : 5)); /* GGD-362 */
  if (lv >= 7) {
    ep = lv >= 10 ? 35 : 20;
    if (p === 'fierce') parts.push('Path Echo ' + ep + '%: a regular attack may add +1 guard break');
    else if (p === 'strategic') parts.push('Path Echo ' + ep + '%: a regular attack may add +1 Mark');
    else parts.push('Path Echo ' + ep + '%: a regular attack may add +1 Rebound');
  }
  if (lv >= 8) parts.push('Sync Break II: the partner who tags in on a break hits +3 with their first card, and that card always echoes');
  if (lv >= 9) parts.push(p === 'strategic' ? 'In Sync: bench +5 Spirit on each new hand and on each break (this does not replace Combo Fuel)' : 'In Sync: the bench gains 5 Spirit on each new hand and on each break');
  if (lv >= 10) {
    if (p === 'fierce') parts.push('Awakening: Burn the Line also sets every foe ablaze (3 a turn, for 3 turns)');
    else if (p === 'strategic') parts.push('Awakening: Final Bell also stuns the target (it loses its next turn)');
    else parts.push('Awakening: Spring Tide also heals 3 HP and gives Guard 3');
  }
  return parts.join(' \u00b7 ');
}
function n9BondSnap(p, lv){
  var o={ dmg:n9BondDmgLine(lv) };
  if(p==='fierce'){
    o.brk=lv>=3?2:1;
    if(lv>=5) o.burn=lv>=6?3:2; else if(lv>=2) o.burn=1; /* GGD-362 */
  }else if(p==='strategic'){
    o.mark=lv>=6?4:lv>=3?3:2;
    o.ctr=lv>=6?3:lv>=3?2:1;
    if(lv>=5){ o.keep=lv>=6?15:10; o.bench=lv>=6?10:5; } else if(lv>=2){ o.bench=5; if(lv>=4) o.keep=5; } /* GGD-362 */
  }else if(p==='balanced'){
    o.bulwT=lv>=6?4:lv>=5?3:lv>=2?2:1;
    o.bulwG=lv>=6?5:lv>=5?4:2;
    if(lv>=5) o.reb=lv>=6?10:6; else if(lv>=4) o.reb=3; /* GGD-362 */
  }
  if(lv>=2) o.sp=lv>=4?10:5;
  if(lv>=7) o.echo=lv>=10?35:20;
  if(lv>=8) o.sb2=3;
  if(lv>=9) o.sync=5;
  if(lv>=10) o.awk=1;
  return o;
}
function n9BondTitle(p, lv){
  var t;
  if(p==='fierce') t={1:'Cracked Guard',2:'Sharper Special',3:'Breaking Point',4:'Heavy Hand',5:'Ember',6:'Hotter Burn',7:'Path Echo',8:'Sync Break II',9:'In Sync',10:'Bond Awakening'};
  else if(p==='strategic') t={1:'Marked Target',2:'Sharper Special',3:'Pressure Point',4:'Heavy Hand',5:'Combo Fuel',6:'Deeper Fuel',7:'Path Echo',8:'Sync Break II',9:'In Sync',10:'Bond Awakening'};
  else t={1:'Bulwark I',2:'Sharper Special',3:'Bulwark II',4:'Sharper Special',5:'Rebound',6:'Bulwark III',7:'Path Echo',8:'Sync Break II',9:'In Sync',10:'Bond Awakening'};
  return t[lv]||('Bond Level '+lv);
}
function n9BondFlavor(p){
  return p==='fierce'?'The flame is already pacing.':p==='strategic'?'The slip is already written.':'The tide doesn\u2019t rush. It arrives.';
}
function n9BondEffect(p, lv){
  if(p==='fierce'){
    return ({
      1:'Your Special cracks 1 more Guard.',
      2:'Your Special hits harder.',
      3:'Your Special now cracks 2 more Guard.',
      4:'Your Special hits harder still.',
      5:'After your Special hits, the enemy burns for 2 damage a turn, for 3 turns.',
      6:'The burn runs hotter: 3 damage a turn, for 3 turns.',
      7:'Each regular attack has a 20% chance to add +1 Guard break on that card. A small spark shows when it does.',
      8:'The partner who tags in on a break hits +3 with their first card, and that card always echoes.',
      9:'Your benched partner gains 5 Spirit on each new hand and on each break.',
      10:'Path Echo rises to 35%. Burn the Line also sets every foe ablaze: 3 damage a turn, for 3 turns.'
    })[lv]||'Your Special hits harder.';
  }
  if(p==='strategic'){
    return ({
      1:'After your Special hits, the next attack on that enemy \u2014 by Ryo or Aoi \u2014 does +2. When Aoi counters, she hits back for +1 extra.',
      2:'Your Special hits harder.',
      3:'The mark bites deeper: the next attack on that enemy does +3. When Aoi counters, she now hits back for +2 extra.',
      4:'Your Special hits harder still.',
      5:'After your Special hits, you keep 10 Spirit \u2014 enough for a Double next turn \u2014 and your benched partner gains 5 Spirit.',
      6:'The mark and Aoi\u2019s counters climb again. Combo Fuel keeps 15 Spirit and gives the bench 10.',
      7:'Each regular attack has a 20% chance to add +1 Mark to the enemy. A small spark shows when it does.',
      8:'The partner who tags in on a break hits +3 with their first card, and that card always echoes.',
      9:'Your benched partner gains 5 Spirit on each new hand and on each break. This does not replace Combo Fuel.',
      10:'Path Echo rises to 35%. Final Bell also stuns the target: it loses its next turn.'
    })[lv]||'Your Special hits harder.';
  }
  return ({
    1:'After your Special hits, Bulwark begins: your Guard is topped up to 2 at the end of your turn, for 1 enemy turn.',
    2:'Your Special hits harder.',
    3:'Bulwark now lasts 2 enemy turns and tops your Guard up to 3.',
    4:'Your Special hits harder still.',
    5:'Bulwark lasts 3 enemy turns and tops Guard up to 4. While it is up, damage your Guard stops is stored (up to 6) and released as bonus damage on your next attack\u2019s first hit \u2014 Rebound.',
    6:'Bulwark lasts 4 enemy turns and tops Guard up to 5 (the cap). Rebound now stores up to 10.',
    7:'Each regular attack has a 20% chance to add +1 Rebound. A small spark shows when it does.',
    8:'The partner who tags in on a break hits +3 with their first card, and that card always echoes (+1 Rebound).',
    9:'Your benched partner gains 5 Spirit on each new hand and on each break.',
    10:'Path Echo rises to 35%. Spring Tide also heals 3 HP and gives Guard 3.'
  })[lv]||'Your Special hits harder.';
}
function n9BondIco(k){
  var p='';
  if(k==='mark') p='<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
  else if(k==='up') p='<path d="M12 20V6M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  else if(k==='press') p='<path d="M6 16l6-6 6 6M6 10l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  else if(k==='heavy') p='<path d="M12 3l8 4.5v7L12 19l-8-4.5v-7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>';
  else if(k==='fuel') p='<path d="M12 21c4 0 7-3 7-7 0-5-7-11-7-11S5 9 5 14c0 4 3 7 7 7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 15c1 2 4 2 4 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>';
  else if(k==='fire') p='<path d="M12 21c3.8 0 6.5-2.7 6.5-6.2 0-4.4-4.2-7.2-5.2-11.3-2.4 3-3.2 5.4-4.3 5.4-1.4 0-1.5-1.6-2.2-2.6C5.6 9.8 5 12.4 5 14.6 5 18.2 8 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>';
  else if(k==='brk') p='<path d="M12 3l8 3v5c0 5-3.2 8.6-8 10-4.8-1.4-8-5-8-10V6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8l2 3-2 2 3 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>';
  else if(k==='bulw') p='<path d="M12 3l8 3v5c0 5-3.2 8.6-8 10-4.8-1.4-8-5-8-10V6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>';
  else if(k==='reb') p='<path d="M12 3l8 3v5c0 5-3.2 8.6-8 10-4.8-1.4-8-5-8-10V6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 12h8M13 9l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
  else if(k==='dodge') p='<path d="M5 16c2-5 5-8 7-11 2 3 5 6 7 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="17" r="2" fill="currentColor"/>';
  else if(k==='echo') p='<path d="M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M17 15l1 2.4L20.5 18.5 18 19.6 17 22l-1-2.4L13.5 18.5 16 17.4z" fill="currentColor"/>';
  else if(k==='sb2') p='<path d="M8 8l-3 4 3 4M16 8l3 4-3 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="2" fill="currentColor"/>';
  else if(k==='sync') p='<circle cx="9" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="15" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/>';
  else if(k==='awk') p='<path d="M12 3l2.2 6.2L21 10l-5.2 3.6L17.5 21 12 17.2 6.5 21l1.7-7.4L3 10l6.8-.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>';
  else p='<rect x="7" y="10" width="10" height="8" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 10V8a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
}
function n9BondIconKind(p, lv, locked){
  if(locked) return 'lock';
  if(lv>=10) return 'awk';
  if(lv===9) return 'sync';
  if(lv===8) return 'sb2';
  if(lv===7) return 'echo';
  if(p==='fierce') return ({1:'brk',2:'up',3:'brk',4:'heavy',5:'fire',6:'fire'})[lv]||'up';
  if(p==='strategic') return ({1:'mark',2:'up',3:'press',4:'heavy',5:'fuel',6:'fuel'})[lv]||'up';
  return ({1:'bulw',2:'up',3:'bulw',4:'up',5:'reb',6:'bulw'})[lv]||'up';
}
function n9BondChips(p, lv){
  var a=lv>1?n9BondSnap(p, lv-1):{}, b=n9BondSnap(p, lv), chips=[], isNew=0, isUp=0, awkN={fierce:'Burns all foes',strategic:'Stun',balanced:'Heal 3 + Guard 3'};
  function add(key, label, fmt){
    if(b[key]==null) return;
    if(lv===1 || a[key]==null){
      chips.push(label+' '+fmt(b[key]));
      if(key!=='dmg') isNew=1;
    }else if(a[key]!==b[key]){
      chips.push(label+' '+fmt(a[key])+' \u2192 '+fmt(b[key]));
      isUp=1;
    }
  }
  add('dmg','Special', function(v){ return String(v); });
  add('brk','Guard break', function(v){ return '+'+v; });
  add('burn','Burn', function(v){ return v+'/turn \u00d7 3'; });
  add('mark','Mark', function(v){ return '+'+v; });
  add('ctr','Counters', function(v){ return '+'+v+' Aoi'; });
  add('keep','Keep', function(v){ return '+'+v; });
  add('bench','Bench', function(v){ return '+'+v; });
  add('bulwT','Bulwark', function(v){ return v+(v===1?' turn':' turns'); });
  add('bulwG','Guard', function(v){ return String(v); });
  add('reb','Rebound', function(v){ return 'up to '+v; });
  add('sp','Start Spirit', function(v){ return '+'+v; });
  add('dodge','Dodge', function(v){ return '+'+v+'%'; });
  add('echo','Path Echo', function(v){ return v+'%'; });
  add('sb2','Sync Break II', function(v){ return '+'+v; });
  add('sync','In Sync', function(v){ return '+'+v+' Spirit'; });
  add('awk','Awakening', function(){ return awkN[p]||''; });
  if(lv>1 && a.dmg!==b.dmg) isUp=1;
  if(lv===1) isNew=1;
  return { chips:chips, isNew:isNew, isUp:isUp };
}
function n9BondCardHtml(p, lv, kind){
  var next=kind==='next', cur=kind==='cur', sig=lv>=7 && lv<=10;
  var chips=n9BondChips(p, lv);
  var LT={6:'Path Perk II',7:'Path Echo',8:'Sync Break II',9:'In Sync',10:'Bond Awakening'};
  var lk='Lv '+lv+(LT[lv] && lv===6?' \u00b7 '+LT[lv]:'');
  var cls='n9rk'+(cur?' n9cur':'')+(next?' n9next':'')+(sig?' n9sig':'');
  var pills='';
  if(!next){
    if(chips.isNew) pills+='<span class="n9pill new">NEW</span>';
    if(chips.isUp) pills+='<span class="n9pill up">UPGRADED</span>';
  }
  var ch='';
  for(var i=0;i<chips.chips.length;i++) ch+='<span>'+chips.chips[i]+'</span>';
  return '<article class="'+cls+'">'
    +'<div class="n9bc"><div class="n9bd"><b>'+(next?'?':lv)+'</b></div></div>'
    +'<div class="n9cd">'
    +(next?'<div class="n9rib">Next</div>':'')
    +'<div class="n9ct"><div class="n9tt">'
    +(pills?'<div class="n9pi">'+pills+'</div>':'')
    +'<span class="n9lk">'+lk+'</span>'
    +'<h3>'+n9BondTitle(p, lv)+'</h3></div>'
    +'<div class="n9ico">'+n9BondIco(n9BondIconKind(p, lv, next))+'</div></div>'
    +'<p class="n9fx">'+n9BondEffect(p, lv)+'</p>'
    +'<div class="n9ch">'+ch+'</div>'
    +'</div></article>';
}
function n9BondLadderHtml(path, lv){
  if(!path || !lv) return '';
  var h='<div class="n9lad">', i;
  for(i=1;i<=lv;i++) h+=n9BondCardHtml(path, i, i===lv?'cur':'open');
  if(lv<10) h+=n9BondCardHtml(path, lv+1, 'next');
  return h+'</div>';
}
function n9BondArticle() {
  var BD = STORY && STORY.BOND, C = (root.ENGINE && root.ENGINE.cards) ? root.ENGINE.cards() : {}, B, p, lv, nm, names, dbl, sigR, sigA, tips, h, bar, ryo, aoi, at, need, frac;
  names = { fierce: 'Fierce', strategic: 'Strategic', balanced: 'Compassionate' };
  tips = { fierce: 'Build around guard breaks and heavy hits.', strategic: 'Use set-up cards that Mark, then follow with combos.', balanced: 'Build around guard and healing cards to outlast.' };
  nm = function (id) { return (C[id] && C[id].n) || id; };
  B = (STORY && STORY.bond) ? STORY.bond(SAVE) : { path: null };
  p = B && B.path;
  h = '<div class="cxart"><p>Ryo and Aoi share one Bond. Your courtyard answer locks the path for the whole game.</p>';
  if (!p || !names[p]) return h + '</div>';
  lv = (STORY && STORY.bondLv) ? STORY.bondLv(SAVE) : 1;
  bar = (STORY && typeof STORY.bondBar === 'function') ? STORY.bondBar(SAVE) : { at: 0, need: 1, frac: 0 };
  at = bar.at | 0; need = bar.need | 0; frac = Math.max(0, Math.min(1, +bar.frac || 0));
  sigR = BD && BD.SIG ? nm(BD.SIG[p]) : '';
  sigA = BD && BD.ASIG ? nm(BD.ASIG[p]) : '';
  dbl = ({ fierce: 'Burn the Line', strategic: 'Final Bell', balanced: 'Spring Tide' })[p] || '';
  ryo = (typeof ptPaintUrl === 'function' && ptPaintUrl('ryo', 'neutral')) || (typeof IMG !== 'undefined' && (IMG.ryo_plain || IMG['ryo_plain'])) || '';
  aoi = (typeof ptPaintUrl === 'function' && ptPaintUrl('aoi', 'neutral')) || (typeof IMG !== 'undefined' && (IMG.aoi_blade || IMG['aoi_blade'])) || '';
  h += '<div class="cxbond" data-path="' + p + '">';
  h += '<div class="n9ban">';
  if (ryo) h += '<div class="n9who ryo" style="background-image:url(\'' + ryo + '\')"></div>';
  if (aoi) h += '<div class="n9who aoi" style="background-image:url(\'' + aoi + '\')"></div>';
  h += '<div class="n9core"><div class="n9pn">' + names[p].toUpperCase() + '</div>'
    + '<div class="n9plv">Lv ' + lv + '</div>'
    + '<div class="n9xp"><div class="n9xpbar"><i style="width:' + Math.round(frac * 100) + '%"></i></div>'
    + '<small>' + at + ' / ' + need + ' XP</small></div>'
    + '<p class="n9fl">' + n9BondFlavor(p) + '</p></div></div>';
  h += '<p class="n9sigs">Ryo: <b>' + sigR + '</b> \u00b7 Aoi: <b>' + sigA + '</b>'
    + (dbl && (!window.FFF_DBL_ON || window.FFF_DBL_ON()) ? '<br>Shared Double: <b>' + dbl + '</b>' : '') + '</p>'; /* dualgate: hidden until unlocked */
  h += '<div class="cxbox"><p>A Special spends your full Spirit bar. It ignores and breaks Guard.</p>'
    + '<p>Your current Bond level, XP bar, and the perks you have already unlocked stay in <b>Menu \u2192 Player \u2192 Bond</b>.</p>'
    + (n9CxHasGear() ? '<p>The gear you have found is in <b>Codex \u2192 Items \u2192 Gear</b>.</p>' : '')
    + '</div>';
  h += n9BondLadderHtml(p, lv);
  if (tips[p]) {
    h += '<h4>DECK TIP</h4><div class="cxbox cxtips"><p><b>' + names[p] + '</b> ' + tips[p] + '</p>'
      + '<p class="dim">Your path\u2019s perks reward decks built this way.</p></div>';
  }
  h += '<h4>BOND XP</h4><div class="cxbox"><p>Answers that fit your path give the most XP, a halfway answer gives less, and one off your path gives the least. Enemies weaker than you give less XP.</p></div>';
  h += '<h4>SHARED HEALTH &amp; TAG-INS</h4><div class="cxbox"><p>Ryo and Aoi share one health bar. Tag your partner in once and once out in a normal fight, up to four times against a boss. Switching never heals.</p></div>';
  h += '</div></div>';
  return h;
}
function n9GearArticle() {
  var g = (typeof gearS === 'function') ? gearS() : { own: {} }, own = g.own || {}, h, id, G, slot, fx, where, img, i, k, slotOpen, shown = 0;
  var order = ['lampglass', 'phones', 'spork', 'hachimaki', 'ofuda'];
  h = '<div class="cxart"><p>Ryo and Aoi each wear one headwear and one accessory. Each piece is a small once-a-fight bonus for the one wearing it. Only one copy: equipping it on one moves it off the other. Hidden gear still works. Gear is never upgraded in Chapter One. Menu \u2192 Player \u2192 Equipment.</p>';
  function addGear(id) {
    G = GEAR[id];
    if (!G || !own[id] || G.soon) return;
    slot = G.slot === 'head' ? 'Headwear' : 'Accessory';
    fx = G.fx || '';
    where = id === 'lampglass' ? mzUi('Found in the library after Mizuno.', 'Found in the library.') :
      id === 'phones' ? 'Found in the Art &amp; Music Wing, after the murals are kept at the right tempo.' :
      id === 'spork' ? 'Found in the Cafeteria.' :
      id === 'hachimaki' ? 'Found in the Sports Storehouse, after Bando.' :
      id === 'ofuda' ? 'Dropped by Gouki.' : (G.where ? ('Found in ' + G.where + '.') : '');
    img = (typeof gearImg === 'function') ? gearImg(id, 'gic') : '';
    if (img) img = '<span style="float:right;width:36px;height:36px;margin:0 0 6px 8px">' + img.replace('<img ', '<img style="width:36px;height:36px;object-fit:contain;display:block" ') + '</span>';
    h += '<div class="cxbox" data-gear="' + id + '">' + img + '<p><b>' + G.n + '</b><br>' + slot + '</p><p>' + fx + '</p>' + (where ? '<p>' + where + '</p>' : '') + '<div style="clear:both"></div></div>';
    shown++;
  }
  if (typeof GEAR !== 'undefined') {
    for (i = 0; i < order.length; i++) addGear(order[i]);
    for (id in GEAR) if (order.indexOf(id) < 0) addGear(id);
  }
  slotOpen = (typeof c2On === 'function' && c2On()) || !!(SAVE.dg && SAVE.dg.c2);
  if (slotOpen && typeof OF_KEYS !== 'undefined' && typeof ofOwned === 'function') {
    for (i = 0; i < OF_KEYS.length; i++) {
      k = OF_KEYS[i];
      if (!ofOwned(k)) continue;
      h += '<div class="cxbox" data-gear="of-' + k + '"><p><b>' + (OF_N[k] || k) + '</b><br>Outfit</p><p>' + (typeof OF_D !== 'undefined' && OF_D[k] ? OF_D[k] : '') + '</p><p>Looks only, no battle bonus.</p></div>';
      shown++;
    }
  }
  if (!shown) h += '<p class="dim">You haven\u2019t found any gear yet.</p>';
  return h + '</div>';
}
function v630HowPage(lab, body) {
  var p = (STORY && STORY.bond) ? STORY.bond(SAVE).path : null, ch = (typeof v630Ch === 'function') ? v630Ch() : 1, names, n, cut;
  names = { fierce: ['Ember Breaker', 'Wildfire Rush', 'Fierce'], strategic: ['Detention Slip', 'Five-Step Cut', 'Strategic'], balanced: ['Hundred Fist Barrage', 'Hundred Petal Cut', 'Compassionate'] };
  if (lab === 'Spirit + Special') {
    body = 'Spirit fills as you fight. At full spirit your <b>Special</b> is ready: a huge hit that breaks Guard.';
    if (p && names[p]) body += ' On the ' + names[p][2] + ' path, Ryo\u2019s is <b>' + names[p][0] + '</b> and Aoi\u2019s is <b>' + names[p][1] + '</b>.';
    else body += ' Your Bond path, chosen in the courtyard, sets which Specials you and Aoi use.';
    return body;
  }
  if (lab === 'Enhancement' && ch < 2) {
    cut = body.indexOf('In Chapter 2');
    if (cut >= 0) body = body.slice(0, cut).replace(/\s+$/, '');
  }
  if (lab === 'Yen' && ch < 2) {
    cut = body.indexOf('Later chapters');
    if (cut >= 0) body = body.slice(0, cut).replace(/\s+$/, '');
  }
  return body;
}
codexPane = function () {
  if (W.cxWant === 'bond') { W.cxDrill = 1; W.cxCat = 'bond'; W.cxWant = ''; }
  if (!W.cxDrill) {
    var tiles = [
      ['foes', 'Enemies', 'Bosses, crews and delinquents'],
      ['bond', 'Bond', 'Paths, levels, XP and tag-ins'],
      ['food', 'Items & Food', 'Food, sodas and recovery'],
      ['places', 'Places', 'Campus, relays and shops'],
      ['cast', 'Cast', 'Ryo, Aoi, allies and Genji'],
      ['stu', 'Students', 'Rescued classmates'],
      ['how', 'How to Play', 'Guides and unlocked tips, written in short sections.']
    ];
    var h = '<p class="cxlead">Browse what you have learned. Bond has its own section. Sodas live under Items &amp; Food.</p><div class="cxhome">';
    tiles.forEach(function (t) {
      if (t[0] === 'how') { h += '<button type="button" class="cxwide" data-a="cxs" data-s="how"><b>' + t[1] + '</b><small>' + t[2] + '</small></button>'; return; }
      var neu = t[0] === 'bond' && !(SAVE.cxSeen && SAVE.cxSeen.bond) ? '<em>NEW</em>' : '';
      h += '<button type="button" data-a="cxcat" data-s="' + t[0] + '"><b>' + t[1] + '</b><small>' + t[2] + '</small><span>' + (t[0] === 'how' ? '' : n9CxCount(t[0])) + '</span>' + neu + '</button>';
    });
    return h + '</div>';
  }
  SAVE.cxSeen = SAVE.cxSeen || {}; SAVE.cxSeen[W.cxCat] = 1;
  if (W.cxCat === 'bond' || W.cxSel === 'bond') return '<button type="button" class="cxback" data-a="cxhome">All sections</button>' + n9BondArticle();
  if (W.cxs === 'how' || W.cxCat === 'how') { W.cxDrill = 1; var tips = Object.keys(CXD).filter(function (id) { return CXD[id].k === 'Tip'; });
    return '<button type="button" class="cxback" data-a="cxhome">All sections</button><div class="cxart">' + HOWTO.map(function (t) { return '<h4>' + t[0] + '</h4><p>' + t[1] + '</p>'; }).join('') + tips.map(function (id) { return '<h4>' + CXD[id].n + '</h4><p>' + CXD[id].a + '</p>'; }).join('') + '</div>'; }
  var list = n9CxList(W.cxCat).filter(function (x) { var q = (W.cxQ || '').toLowerCase(); return !q || (x.lab + ' ' + (x.sub || '')).toLowerCase().indexOf(q) >= 0; });
  var sel = list.filter(function (x) { return x.id === W.cxSel; })[0] || list.filter(function (x) { return x.ok; })[0] || list[0];
  if (sel) W.cxSel = sel.id;
  var info = '';
  if (sel && sel.bond) info = n9BondArticle();
  else if (sel && sel.soda) info = '<div class="cxart"><h4>SODAS</h4><p>Every flavour is \u00a53 and restores a flat 5 Spirit on the map. No random effect, no next-fight buff, no yen boost. Most machines stock 2. The training-room machine does not run out.</p></div>';
  else if (sel && typeof cxCatInfo === 'function') info = cxCatInfo(W.cxCat === 'food' ? 'food' : W.cxCat, sel);
  return '<button type="button" class="cxback" data-a="cxhome">All sections</button><input class="cxq" placeholder="Search" oninput="n9CxQ(this.value)">' +
    '<div class="cxlist">' + list.map(function (x) { return '<button type="button" data-a="cx" data-id="' + x.id + '"' + (sel && x.id === sel.id ? ' class="on"' : '') + '><b>' + x.lab + '</b><small>' + (x.sub || '') + '</small></button>'; }).join('') + '</div>' + info;
};

root.n9CxQ = function (v) {
  W.cxQ = v || '';
  var q = W.cxQ.toLowerCase();
  document.querySelectorAll('#wpause .cxlist button').forEach(function (b) {
    b.style.display = !q || (b.textContent || '').toLowerCase().indexOf(q) >= 0 ? '' : 'none';
  });
};
/* Full-screen map uses the same Back control the menu uses. The overworld Map button is untouched. */
function n9Seed(extra) {
  var o = { intro: 1, x: 900, y: 1800, hp: 40, sp: 8, items: 24, ess: 12, act: 'ryo', fights: 3, sc: { after: 1, nurse: 1 }, mb: {}, bond: { path: 'fierce', px: 160, lock: 1, picks: { first: 'fierce' } }, n9craft: 1, craft: { dress: 1 }, soda: { ramune: 2 }, heal: ['dress'] };
  if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
  try { if (root.FFF_SV && root.FFF_SV.put) root.FFF_SV.put('fff_world', JSON.stringify(o)); else localStorage.setItem('fff_world', JSON.stringify(o)); } catch (e) {}
}
function n9Grade() {
  var P = document.getElementById('vPose');
  if (!P) { P = document.createElement('div'); P.id = 'vPose'; document.body.appendChild(P); }
  var src = (IMG && IMG.ryo_aoi_duo) || 'pose/ryo_aoi_duo.jpg';
  P.className = 'on dark show typed';
  P.innerHTML = '<div class="vpf duo"><img alt="Ryo and Aoi, full body" src="' + src + '"></div><div class="vpt"><b class="snm">RYO + AOI</b><p class="q">\u201cWe finally clicked. Something had to break.\u201d</p></div><div class="vgr gS fin"><b>S</b><span>SAVAGE</span></div><i class="vtap">TAP \u25b8</i>';
}
function n9DemoRun(kind) {
  if (kind === 'slam') {
    W.dlg = false; walkTo(W.ryo.x + 80, W.ryo.y + 40, true, true);
    setTimeout(function () { n9Slam(2, 4); }, 400);
    setTimeout(function () { n9Slam(4, 4); }, 1800);
    return;
  }
  if (kind === 'lv') {
    W.dlg = false;
    /* North Path spawn sits on the top edge of the map, so the camera cannot bring them into frame. Drop them on open ground near the middle, then walk. */
    var home = nearestFree(GW / 2 | 0, GH * 0.42 | 0);
    if (home) {
      var px = home[0] * CELL + CELL / 2, py = home[1] * CELL + CELL / 2;
      W.ryo.x = px; W.ryo.y = py; W.aoi.x = px + 36; W.aoi.y = py + 22; W.ryo.dir = 0; W.aoi.dir = 0;
      place(W.ryo, 0); place(W.aoi, 0); resetTrail(px, py, 0); camera(true);
    }
    W.lvPend = 3;
    var dest = nearestFree((W.ryo.x / CELL | 0) + 4, (W.ryo.y / CELL | 0) + 2);
    walkTo(dest ? dest[0] * CELL + CELL / 2 : W.ryo.x + 90, dest ? dest[1] * CELL + CELL / 2 : W.ryo.y + 50, true, true);
    return;
  }
  if (kind === 'bond') { pause('bond'); return; }
  if (kind === 'codex') { pause('codex'); return; }
  if (kind === 'map') { W.phFrom = 'hud'; pause('map'); return; }
  if (kind === 'grade') { n9Grade(); return; }
  if (kind === 'wardens') {
    var sh = PLACES.filter(function (q) { return q.id === 'shrine'; })[0];
    if (sh) { W.ryo.x = sh.x; W.ryo.y = sh.y + (sh.r || 80) + 70; W.aoi.x = W.ryo.x + 36; W.aoi.y = W.ryo.y + 20; place(W.ryo, 0); place(W.aoi, 0); camera(true); }
    n9Wardens([['warden1', 'We\u2019ll take care of the shrine\u2014you go.'], ['warden2', 'Don\u2019t worry about the stone. We\u2019ve got it.'], ['aoi', 'My family holds the shrine.']], function () {});
    return;
  }
  if (kind === 'bando' || kind === 'fierce' || kind === 'strategic' || kind === 'balanced') {
    try { SAVE.mb = SAVE.mb || {}; delete SAVE.mb.mb_field; if (typeof fldGo === 'function') fldGo('track'); } catch (e) {}
    setTimeout(function () { try { if (typeof fldBondScene === 'function') fldBondScene(); } catch (e2) {} }, 900);
    if (kind !== 'bando') setTimeout(function () {
      var buttons = document.querySelectorAll('#wdlg button');
      for (var i = 0; i < buttons.length; i++) {
        var t = (buttons[i].textContent || '').toLowerCase();
        if (kind === 'balanced' && t.indexOf('compassion') >= 0) { buttons[i].click(); return; }
        if (t.indexOf(kind) >= 0) { buttons[i].click(); return; }
      }
    }, 2200);
    return;
  }
}
function n9DemoTick() {
  var m = /[?&]n9=([a-z0-9]+)/.exec(location.search || '');
  if (!m) return;
  var kind = m[1];
  if (kind === 'grade') { setTimeout(n9Grade, 400); return; }
  n9Seed(kind === 'bando' ? { ch1: 1, gouki: 1, dbl: 1 } : null);
  var id = 'btnStory';
  var btn = document.getElementById(id) || document.getElementById('btnStory');
  if (btn) btn.click();
  setTimeout(function () { try { var d = document.querySelector('#wdlg .bt button'); if (d && kind !== 'wardens') d.click(); } catch (e) {} n9DemoRun(kind); }, 1400);
}
setTimeout(n9DemoTick, 700);
var phLegacyN9 = phLegacy;
phLegacy = function (tab, back) {
  phLegacyN9(tab, back);
  if (tab === 'map') { var o = $('#wpause'); if (o) o.classList.add('mapfull'); }
};

/* v6.3.0 held list. Loaded last inside the world closure. */
function v630New(id) { if (!id) return; SAVE.cxNew = SAVE.cxNew || {}; if (SAVE.cxNew[id]) return; SAVE.cxNew[id] = 1; save(); }
function v630Read(id) { if (!id || !SAVE.cxNew || !SAVE.cxNew[id]) return; SAVE.cxNew[id] = 0; save(); }
function v630Ch() { return typeof chN === 'function' ? chN() : ((SAVE.chapter | 0) >= 3 ? 3 : (SAVE.chapter | 0) >= 2 ? 2 : 1); }
function v630YenSvg() { return '<svg class="hbsvg" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="14" fill="#f6f1e4" stroke="#14110d" stroke-width="2"/><path d="M14 12 h12 M14 18 h12 M20 12 v16 M16 28 h8" stroke="#1a2744" stroke-width="2" fill="none"/></svg>'; }

/* ---------- 1. recipe gates ---------- */
phQuick = function () {
  var bg = $('#wbag'); if (!bg) return;
  var st = phStacks(), craft = SAVE.craft || {};
  var slots = [
    { k: 'dress', on: !!craft.dress, pct: '20%', n: st.dress | 0, label: '20% Healing Dressing' },
    { k: 'potion', on: !!craft.potion, pct: '25%', n: st.potion | 0, label: '25% Kampo Potion' },
    { k: 'later', lock: 1, label: 'Third recipe not defined' }
  ];
  bg.className = 'has phquick';
  bg.innerHTML = slots.map(function (s) {
    if (s.lock) return '<button type="button" class="phq lock" data-k="later" aria-label="' + s.label + '"><b>+</b></button>';
    if (!s.on) return '<button type="button" class="phq blank" disabled aria-label="Empty heal slot"></button>';
    return '<button type="button" class="phq' + (s.n ? '' : ' off') + '" data-k="' + s.k + '" aria-label="' + s.label + ', ' + s.n + ' in the bag"><i class="ic"><span>' + HITEM[s.k].ic + '</span></i><b>' + s.pct + '</b><em class="n">x' + s.n + '</em></button>';
  }).join('');
};
var phItemRows0 = phItemRows;
phItemRows = function () {
  return phItemRows0().filter(function (k) {
    if (HITEM[k] && HITEM[k].combat) return false; /* menu-fixes 2.1: leftover Patch kit / Spare tube (combat-only, no pct) stay in the save but never list */
    if ((k === 'dress' || k === 'potion') && !(SAVE.craft && SAVE.craft[k])) return false;
    return true;
  });
};
phCraft = function () {
  W.phQty = W.phQty || { dress: 1, potion: 1 };
  var craft = SAVE.craft || {};
  var recs = [
    { id: 'dress', n: '20% Healing Dressing', pct: 20, need: [['gauze', 1], ['tape', 1]], out: 'dress', ok: !!craft.dress, note: 'Nurse Shiraishi taught this. 1 Clean Gauze + 1 Medical Tape.' },
    { id: 'potion', n: 'Kampo Potion', pct: 25, need: [['leaf', 1], ['ginger', 1]], out: 'potion', ok: !!craft.potion, note: 'Dr. Tsukikage taught this. 1 Mugwort Leaf + 1 Ginger Root. A Fine drink heals 35%.' }
  ].filter(function (R) { return R.ok || W.v630Lesson === R.id; });
  var h = '<div class="ph-sheet">';
  if (!recs.length) h += '<p class="dim">No recipes yet. Nurse Shiraishi teaches the first one.</p>';
  recs.forEach(function (R) {
    var q = Math.max(1, W.phQty[R.id] | 0), cap = phCraftMax(R.need), have = phCount(R.out), lesson = W.v630Lesson === R.id;
    if (q > Math.max(1, cap)) q = Math.max(1, cap);
    W.phQty[R.id] = q;
    h += '<article class="rec' + (lesson ? ' on' : '') + '"><b>' + (HITEM[R.out] ? HITEM[R.out].ic + ' ' : '') + R.n + '</b><p>Restores ' + R.pct + '% max HP</p><p class="dim">' + R.note + '</p>';
    R.need.forEach(function (n) { h += '<p>' + phEsc(PH_MAT[n[0]]) + ' \u00b7 ' + phMatN(n[0]) + ' owned \u00b7 ' + (n[1] * q) + ' needed</p>'; });
    var can = (R.ok || lesson) && cap >= 1, dis = can ? '' : ' disabled';
    h += '<div class="qty"><button type="button" class="qend" data-a="qmin" data-r="' + R.id + '"' + dis + '>Min</button><button type="button" data-a="q" data-r="' + R.id + '" data-d="-1">\u2212</button><b>' + q + '</b><button type="button" data-a="q" data-r="' + R.id + '" data-d="1">+</button><button type="button" class="qend qmax" data-a="qmax" data-r="' + R.id + '"' + dis + '>Max</button></div>';
    h += '<p class="dim">Makes ' + q + ' \u00b7 In bag ' + have + ' \u2192 ' + (have + ((R.ok || lesson) && cap >= q ? q : 0)) + ' \u00b7 Max ' + cap + '</p>';
    var word = R.id === 'potion' ? (q > 1 ? 'potions' : 'potion') : (q > 1 ? 'dressings' : 'dressing');
    var ready = (R.ok || lesson) && cap >= q;
    h += '<button type="button" class="ph-use" data-a="craft" data-r="' + R.id + '"' + (ready ? '' : ' disabled') + '>' + (ready ? 'Craft ' + q + ' ' + word : 'Need ingredients') + '</button></article>';
  });
  h += '</div>';
  return h;
};
var phDoCraft0 = phDoCraft;
phDoCraft = function (id) {
  var lesson = W.v630Lesson === id, key = id === 'potion' ? 'potion' : 'dress';
  var before = phCount(key);
  if (lesson) {
    var need = id === 'potion' ? [['leaf', 1], ['ginger', 1]] : [['gauze', 1], ['tape', 1]];
    if (phCraftMax(need) < 1) { toast('Not enough ingredients.'); return; }
    SAVE.craft = SAVE.craft || {}; SAVE.craft[key] = 1;
  }
  phDoCraft0(id);
  if (lesson && phCount(key) > before) {
    W.v630Lesson = '';
    SAVE.sc = SAVE.sc || {};
    if (id === 'potion') SAVE.sc.pot = 'learned'; else SAVE.sc.dress = 'learned';
    save(); hud();
    v630Learned(id);
  }
};
function v630Learned(id) {
  var potion = id === 'potion';
  var title = potion ? 'Learned recipe: Kampo Potion (25%, Fine 35%)' : 'Learned recipe: Healing Dressing (20%)';
  var o = $('#wpause'); if (o) o.className = '';
  W.paused = false;
  dialog(hxHtml('Recipe', '<p><b>' + title + '</b></p>'), [['OK', function () {
    if (potion) scene(null, [['tsukikage', 'Come back a quarter dead.'], ['tsukikage', 'The next mugwort costs you. A yen a bundle. I restock when I can.']]);
    else scene(null, [['nurse', 'Take that one. The first is on me.']]);
  }, 'hot']]);
  var d = $('#wdlg'); if (d) d.classList.add('help');
  ev('world:recipe:' + id);
}

/* ---------- 5. first two bullies: 4 + 4 essence ---------- */
/* sun3-ch1: the 4 + 4 essence for the first two fights now lives in the opening's own tutFight (OPN_FT: Fight A, Fight B) */
var tutFight0 = tutFight;

/* ---------- 5. training-room gate at the music-room door ---------- */
function v630TrainGate() {
  if (!W.inside || W.inside.id !== 'hall' || !nurseDone() || W.dlg || W.busy || W.cut || W.fading || W.scr || W.paused || W.pan || W.runUp) return;
  if (SAVE.ngp || (typeof beaten === 'function' && beaten('mb_lib'))) return;
  SAVE.sc = SAVE.sc || {};
  if (SAVE.sc.trainVisit || SAVE.sc.trainGate) return;
  var sp = INT.hall.spots.filter(function (s) { return s.id === 'd3'; })[0]; if (!sp) return;
  var b = INT.cmus && INT.cmus.back;
  if (W.doorHold === 'd3' || (b && Math.hypot(W.ryo.x - b[0], W.ryo.y - b[1]) < 48)) return;
  var cx = (sp.r[0] + sp.r[2]) / 2;
  if (Math.abs(W.ryo.x - cx) > 48 || W.ryo.y < sp.r[3] + 64) return;
  SAVE.sc.trainGate = 1; save();
  W.path = []; W.ryo.v = 0; W.dlg = true;
  ev('world:train:gate');
  scene(null, [
    ['aoi', 'Hold on. The training room is right next to the nurse\u2019s office. Let\u2019s go there first.'],
    ['ryo', 'Lead the way.']
  ], function () {
    W.dlg = false;
  });
}
var intDoorsFrame0 = intDoorsFrame;
intDoorsFrame = function () { intDoorsFrame0(); try { v630TrainGate(); } catch (e) {} };

/* ---------- 6. nurse dressing lesson ---------- */
function v630DressTalk() {
  SAVE.sc = SAVE.sc || {};
  var st = SAVE.sc.dress || '';
  if (st === 'fetch') { dialog('<b>' + nurseLabel() + '</b><p class="q">\u201cThe gauze is in the white cabinet. Bring a roll, and tape if it is there.\u201d</p>', [['OK', null]], (typeof nursePtUrl === 'function' && nursePtUrl()) || 'nurse_fig'); return; }
  if (st === 'cine') { W.v630Lesson = 'dress'; W.phBagTab = 'craft'; W.dlg = false; pause('bag'); return; }
  var b = [['Maybe later', function () { SAVE.sc.dress = 'later'; save(); ev('world:dress:later'); }], ['Teach me', function () {
    SAVE.sc.dress = 'fetch'; save(); ev('world:dress:fetch');
    try { cabArtSync(); } catch (eC) {}
    scene(null, [['nurse', 'The gauze is in the white cabinet. Watch once, then you do it.']], function () { W.dlg = false; });
  }, 'hot']];
  if (SAVE.hp < MAXHP) b.push(['Bandaging (+' + Math.round(MAXHP * HEAL.freePct) + ' HP)', function () { infirmary0(); }]);
  dialog('<b>' + nurseLabel() + '</b><p class="q">\u201cYou keep coming back scraped. I can teach you a dressing, if you want it.\u201d</p>', b, (typeof nursePtUrl === 'function' && nursePtUrl()) || 'nurse_fig');
}
var infirmary0 = infirmary;
infirmary = function () {
  if (!nurseDone()) return infirmary0();
  if (typeof qReady === 'function' && qReady() && !W.qBusy) return infirmary0();
  if (!(SAVE.craft && SAVE.craft.dress)) return v630DressTalk();
  if (SAVE.hp >= MAXHP) {
    dialog('<b>Nurse\u2019s Office</b><p class="q">' + NURSE_NAME + ': \u201cNot a scratch on you, ' + SURNAME[SAVE.act] + '. Out. And stop starting fights.\u201d</p>' + (typeof nurseNext === 'function' ? nurseNext() : ''), [['OK', null]]);
    return;
  }
  return infirmary0();
};
function v630DressFetch() {
  phMatAdd('gauze', 1); phMatAdd('tape', 1);
  SAVE.sc = SAVE.sc || {}; SAVE.sc.dress = 'cine'; save();
  try { if (typeof cabArtSync === 'function') cabArtSync(); } catch (eC) {}
  v630SeeMat('gauze'); v630SeeMat('tape');
  W.dlg = true;
  try { nurseAnim('band'); } catch (e) {}
  try { actPlay('bandage'); } catch (e2) {}
  ev('world:dress:cine');
  scene(null, [
    ['', '<p class="dim">Shiraishi wraps her own hand, neat and tight. Ryo copies it. The gauze bunches. The tape sticks to itself.</p>'],
    ['nurse', 'Good enough. Tighter next time.']
  ], function () {
    try { nurseAnimStop(true); } catch (e) {}
    W.v630Lesson = 'dress'; W.phBagTab = 'craft'; W.dlg = false; pause('bag');
  });
}
var n9Cabinet0 = n9Cabinet;
n9Cabinet = function () { if (SAVE.sc && SAVE.sc.dress === 'fetch') { v630DressFetch(); return; } n9Cabinet0(); };

/* ---------- 7. Tsukikage potion lesson ---------- */
function v630PotHeld() {
  SAVE.sc = SAVE.sc || {};
  var leafN = (typeof herbN === 'function' ? herbN('leaf') : 0) || (typeof phMatN === 'function' ? phMatN('leaf') : 0);
  var ginN = (typeof herbN === 'function' ? herbN('ginger') : 0) || (typeof phMatN === 'function' ? phMatN('ginger') : 0);
  if (SAVE.sc.potLeaf || leafN > 0) SAVE.sc.potLeaf = 1;
  if (SAVE.sc.potGinger || ginN > 0) SAVE.sc.potGinger = 1;
  return { leaf: !!SAVE.sc.potLeaf, ginger: !!SAVE.sc.potGinger };
}
function v630PotOffer() {
  if (SAVE.craft && SAVE.craft.potion) { if (typeof v630SumirePrev === 'function') v630SumirePrev(); return; }
  SAVE.sc = SAVE.sc || {};
  if (SAVE.sc.pot === 'gather') return v630PotGatherTalk();
  if (SAVE.sc.pot === 'ready') return v630PotCine();
  var b = [['Maybe later', function () { SAVE.sc.pot = 'later'; save(); }], ['Teach me', function () {
    SAVE.sc.pot = 'gather'; save(); ev('world:pot:gather');
    g38gTeach(); /* v6.5.38 b3: she gives 1 Mugwort Leaf; the quest only waits on ginger */
  }, 'hot']];
  if (SAVE.hp < MAXHP && !(window.FFF_TEA_OFF && window.FFF_TEA_OFF())) /* GGD-51 tea */ b.push(['Tea \u00b7 \u00a5' + (typeof C2_TEA !== 'undefined' ? C2_TEA : 6), function () { c2HealAsk(false); }]);
  dialog('<b>Dr. Tsukikage</b><p class="q">\u201cI can teach the bitter one. Kampo. I have the mugwort. You fetch the ginger.\u201d</p>', b, 'tsukikage_fig');
}
function v630PotGatherTalk() {
  var held = v630PotHeld(), leaf = held.leaf, ginger = held.ginger;
  if (leaf && ginger) { SAVE.sc.pot = 'ready'; save(); return v630PotCine(); }
  dialog('<b>Dr. Tsukikage</b><p class="q">\u201c' + (leaf ? 'You already hold mugwort. Ginger still. The market crates.' : ginger ? 'You already hold ginger. Mugwort still. The canal bank.' : 'Canal bank for mugwort. Market crates for ginger.') + '\u201d</p>', [['I\u2019ll look', null]]);
}
function v630PotCine() {
  W.dlg = true; ev('world:pot:cine');
  scene(null, [
    ['', '<p class="dim">She grinds the mugwort and the ginger in the Brass Kettle. Steam rolls off it. Ryo coughs.</p>'],
    ['tsukikage', 'Bitter means it works.']
  ], function () { W.v630Lesson = 'potion'; W.phBagTab = 'craft'; W.dlg = false; pause('bag'); });
}
var v630SumirePrev = c2SumireMenu;
c2SumireMenu = function () {
  if (typeof chN === 'function' && chN() === 3) return v630SumirePrev();
  if (!(SAVE.craft && SAVE.craft.potion)) {
    if (SAVE.sc && SAVE.sc.pot === 'ready') return v630PotCine();
    if (SAVE.sc && SAVE.sc.pot === 'gather') return v630PotGatherTalk();
    return v630PotOffer();
  }
  return v630SumirePrev();
};
var v630MugPrev = c2MugShop;
c2MugShop = function () {
  if (!(SAVE.craft && SAVE.craft.potion) && !(SAVE.sc && (SAVE.sc.potGift || SAVE.sc.pot === 'gather' || SAVE.sc.pot === 'ready' || SAVE.sc.pot === 'learned'))) { toast('The bundles are not for sale until she has taught you.'); ev('world:mug:locked'); return; }
  v630MugPrev();
};
var kBrew0 = kBrew;
kBrew = function (id) {
  if (id === 'potion' && !(SAVE.craft && SAVE.craft.potion)) { toast('Dr. Tsukikage has not taught that yet.'); return false; }
  return kBrew0(id);
};

/* ---------- 8. encyclopedia toast off, NEW flags on ---------- */
var cxAdd0 = cxAdd;
cxAdd = function (id, lv) { var n = cxAdd0(id, lv); if (n) v630New(id); return n; };
cxShow = function (ids) { ev('world:codex:silent:' + (ids || []).join(',')); };

/* ---------- 12. nurse KO wake ---------- */
function v630FillHeal(done) {
  var from = SAVE.hp | 0, steps = 14, i = 0;
  W.busy = true;
  try { healAnim('check'); } catch (e) {}
  try { AU.play('heal', { gain: 0.55 }); } catch (e2) {}
  var _si = root.FFF_NATIVE_SI || setInterval, _cii = root.FFF_NATIVE_CII || clearInterval;
  var timer = _si(function () {
    i++;
    SAVE.hp = Math.min(MAXHP, Math.round(from + (MAXHP - from) * (i / steps)));
    try { hud(); } catch (e) {}
    if (i < steps) return;
    _cii(timer);
    SAVE.hp = MAXHP; save();
    try { hud(); } catch (e3) {}
    try { healAnimEnd(); } catch (e4) {}
    try { AU.play('pl_heal'); } catch (e5) {}
    W.busy = false;
    ev('world:wake:full');
    done();
  }, 160);
}
function v630KoWake(D) {
  W.lying = true; W.cut = true; W.dlg = true;
  W.aoi.x = D.wakeP[0]; W.aoi.y = D.wakeP[1]; W.aoi.dir = 2; place(W.aoi, 0);
  bedOn(D); ev('world:room:on:wake');
  setTimeout(function () {
    scene(null, [['nurse', 'Back with us? You look terrible. Hold still.']], function () {
      bedOff(D); ev('world:room:bed:up');
      var tx = D.cotStand;
      var stood = function () {
        W.path = []; W.ryo.v = 0; place(W.ryo, 0);
        v630FillHeal(function () {
          scene(null, [['nurse', 'Try losing less.'], ['aoi', 'Next time we leave before you hit the floor.']], function () {
            W.dlg = false; W.cut = false; ev('world:room:wake:done'); nurseGoHome();
          });
        });
      };
      W.dlg = false; W.cut = false;
      var ok = walkTo(tx[0], tx[1], true, false), t0 = performance.now();
      if (ok === false) { W.ryo.x = tx[0]; W.ryo.y = tx[1]; stood(); return; }
      (function wait() {
        var idle = !W.path || !W.path.length;
        if ((idle && performance.now() - t0 > 280) || performance.now() - t0 > 6000) { W.path = []; stood(); return; }
        setTimeout(wait, 60);
      })();
    });
  }, 180);
}

/* ---------- 11. codex ---------- */
CXD.bully1 = CXD.bully1 || { k: 'Delinquent', img: 'bully1' };
CXD.bully1.n = 'Hothead';
CXD.bully1.a = CXD.bully1.a || 'The hothead build. Taunts first: your next hit does 2 less, so make it count. Not Ishida Kenta, the library student.';
CXD.bully3.a = CXD.bully3.a || 'The sukeban build. Gang Up hits for 2, +1 for every friend still standing beside her. A girl with a bat on the grounds is this build. A named student is not.';
CXD.bully4.a = CXD.bully4.a || 'The masked build. Double Jab throws two 2-damage hits in a row. A mask on the grounds is this build. A named student is not.';
CXD.bully3.n = CXD.bully3.n || 'Sukeban';
CXD.bully4.n = CXD.bully4.n || 'Shun';
var V630_PLACES = {
  c2_gym: { n: 'Kurogane Boxing Gym', a: 'Genji\u2019s gym on Gym Lane. Quests, the bench, and the ring. No full heal here.' },
  c2_clinic: { n: 'Tsukikage Herbal Apothecary', a: 'West end of Lantern Alley. Dr. Tsukikage brews the Kampo Potion. Brew Kampo at the big bowl.' },
  c2_arcade: { n: 'Ginko Sh\u014dtengai Arcade', a: 'The covered arcade off the market street.' },
  c2_game: { n: 'Neon Game Center', a: 'Cabinets and a prize counter on the Neon Strip.' },
  c2_sento: { n: 'Kitsune-no-Yu', a: 'The bathhouse on Lantern Alley.' },
  c2_depot: { n: 'Subway Freight Depot', a: 'Night freight under the canal, on the south quay.' },
  c2_station: { n: 'Central Station', a: 'The station plaza. The train back to school leaves from here.' },
  c2_lane: { n: 'Gym Lane', a: 'The west street: Kurogane, the laundry, Sato Liquor.' },
  c2_alley: { n: 'Lantern Alley', a: 'The east stone street: the bathhouse, the clinic, the oden stall.' },
  c2_market: { n: 'Ch\u016b\u014d Sh\u014dtengai', a: 'The market street and the Yokoch\u014d behind it.' }, /* CH12-POLISH: the street roster name */
  c2_canal: { n: 'Canal Boardwalk', a: 'The wooden walk along the canal, the warehouses, and the depot.' },
  c2_roof: { n: 'Central Tower rooftop shrine', a: 'The hokora on the tower roof.' },
};
Object.keys(V630_PLACES).forEach(function (id) { if (!CXD[id]) CXD[id] = { k: 'Place', n: V630_PLACES[id].n, a: V630_PLACES[id].a }; });

function v630FoeOk(id) {
  if (cxLv(id) > 0) return true;
  if (id === 'gouki' && (known('gouki') || goukiDown() || told('gouki'))) return true;
  if (id.indexOf('mb_') === 0 && known(id)) return true;
  if (id.indexOf('mb2_') === 0 && typeof beaten === 'function' && beaten(id)) return true;
  return false;
}
var V630_FOES = [
  ['gouki', 'Chapter bosses', 1, 'Chapter boss'], ['c2_boss', 'Chapter bosses', 2, 'Chapter boss'],
  ['mb_lib', 'Chapter 1 relays', 1, 'Relay sub-boss'], ['mb_art', 'Chapter 1 relays', 1, 'Relay sub-boss'], ['mb_cafe', 'Chapter 1 relays', 1, 'Relay sub-boss'], ['mb_field', 'Chapter 1 relays', 1, 'Relay sub-boss'],
  ['hall_mon', 'Chapter 1 mini-bosses', 1, 'Mini-boss'],
  ['mb2_arcade', 'Chapter 2 turf', 2, 'Turf sub-boss'], ['mb2_game', 'Chapter 2 turf', 2, 'Turf sub-boss'], ['mb2_sento', 'Chapter 2 turf', 2, 'Turf sub-boss'], ['mb2_depot', 'Chapter 2 turf', 2, 'Turf sub-boss'],
  ['c2_punk', 'Chapter 2 streets', 2, 'Street crew'], ['c2_suit', 'Chapter 2 streets', 2, 'Street crew'], ['c2_boso', 'Chapter 2 streets', 2, 'Street crew'], ['c2_hustler', 'Chapter 2 streets', 2, 'Street crew'],
  ['bully1', 'School delinquents', 1, 'Delinquent'], ['bully2', 'School delinquents', 1, 'Delinquent'], ['bully3', 'School delinquents', 1, 'Delinquent'], ['bully4', 'School delinquents', 1, 'Delinquent']
];
function v630List(cat) {
  var ch = v630Ch(), out = [];
  if (cat === 'foes') {
    V630_FOES.forEach(function (e) {
      if (e[2] > ch) return;
      var ok = v630FoeOk(e[0]);
      if (!ok) return;
      out.push({ id: e[0], g: e[1], ok: true, lab: cxName(e[0]), sub: e[3] });
    });
    return out;
  }
  if (cat === 'places') return v630Places().filter(function (x) { return x.ok; });
  if (cat === 'cast') return v630Cast().filter(function (x) { return x.ok; });
  if (cat === 'food') return v630Items();
  if (cat === 'stu' && typeof cxCatList === 'function') {
    return cxCatList('stu').filter(function (x) { return x.ok; }).map(function (x) {
      var raw = (CX_STU || []).filter(function (s) { return s.id === x.id; })[0];
      var g = 'Library';
      if (raw && /Art|Music/.test(raw.where || '')) g = 'Art & Music';
      if (raw && /Cafeteria|Staff/.test(raw.where || '')) g = 'Cafeteria';
      x.g = g; return x;
    });
  }
  return out;
}
function v630Places() {
  var ch = v630Ch(), out = [];
  function row(id, g, tier, min) {
    if (min > ch) return;
    var ok = cxLv(id) > 0 || (id === 'infirmary' && nurseDone()) || (id === 'gym' && (told('gouki') || goukiDown())) || (id === 'shrine' && (told('fox') || cxLv('shrine') > 0));
    out.push({ id: id, g: g, ok: !!ok, lab: ok ? ((CXD[id] && CXD[id].n) || cxName(id)) : '???', sub: tier });
  }
  [['infirmary', 'Chapter 1 campus', 'Campus'], ['hall', 'Chapter 1 campus', 'Campus'], ['vend', 'Chapter 1 campus', 'Campus'], ['shrine', 'Chapter 1 campus', 'Campus'],
    ['library', 'Chapter 1 relays', 'Relay'], ['artwing', 'Chapter 1 relays', 'Relay'], ['cafeteria', 'Chapter 1 relays', 'Relay'], ['storehouse', 'Chapter 1 relays', 'Relay'],
    ['gym', 'Chapter 1 campus', 'Campus'], ['dungeon', 'Chapter 1 relays', 'Relay'],
    ['oldwing', 'Chapter 1 locked', 'Locked'], ['science', 'Chapter 1 locked', 'Locked'], ['pool', 'Chapter 1 locked', 'Locked']
  ].forEach(function (p) { row(p[0], p[1], p[2], 1); });
  if (ch >= 2) ['c2_station', 'c2_lane', 'c2_gym', 'c2_alley', 'c2_clinic', 'c2_market', 'c2_arcade', 'c2_game', 'c2_sento', 'c2_canal', 'c2_depot', 'c2_roof'].forEach(function (id) { row(id, 'Chapter 2', 'Place', 2); });
  return out;
}
function v630Cast() {
  var ch = v630Ch(), out = [];
  function add(id, n, role, ok, g) { out.push({ id: id, g: g || 'Allies', lab: ok ? n : '???', sub: ok ? role : 'Ally', ok: !!ok }); }
  add('ryo', 'Ryo Kazan', 'Flame-touched transfer', true, 'Party');
  add('aoi', 'Aoi Hayase', 'Shrine heir', true, 'Party');
  add('nurse', 'Shiraishi-sensei', 'School nurse', nurseDone(), 'Allies');
  var foxed = !!(SAVE.ch1 || (SAVE.sc && SAVE.sc.fox));
  add('warden1', 'Sora', 'Holds the shrine', foxed, 'Wardens');
  add('warden2', 'Kenji', 'Watches the stone', foxed, 'Wardens');
  add('warden3', 'Yuki', 'Keeps watch', foxed, 'Wardens');
  /* arai-nurse: Ota in the cast */ if (SAVE.sc && SAVE.sc.otaIn) add('ota', 'Ota', SAVE.sc.rdDead === 'ota' ? 'Drained by Gouki' : 'Intro student', true, 'Students');
  var genji = !!(SAVE.ch1 || (SAVE.dg && SAVE.dg.c2 && SAVE.dg.c2.e && SAVE.dg.c2.e.genji));
  if (ch >= 2) add('genji', 'Genji Kurogane', 'Boxing coach', genji, 'Allies');
  var tsu = ch >= 2 && typeof c2S === 'function' && c2S().e && c2S().e.sumire;
  if (ch >= 2) add('tsukikage', 'Dr. Tsukikage', 'Herbalist', !!tsu, 'Allies');
  return out;
}
function v630Has(k) { return !!(SAVE.cxItem && SAVE.cxItem[k]); }
function v630SeeMat(k) { SAVE.cxItem = SAVE.cxItem || {}; if (!SAVE.cxItem[k]) { SAVE.cxItem[k] = 1; v630New('mat_' + k); save(); } }
function v630Items() {
  var ch = v630Ch(), out = [], craft = SAVE.craft || {};
  function add(id, g, lab, sub, ok) {
    if (!ok) return;
    if (ch < 2 && /^(mat_leaf|mat_ginger|heal_potion)$/.test(id)) return;
    out.push({ id: id, g: g, lab: lab, sub: sub, ok: true });
  }
  add('heal_candy', 'Heals', 'Candy bar', 'Carryable +10% HP', v630Has('candy') || (SAVE.heal || []).indexOf('candy') >= 0);
  add('heal_dress', 'Heals', craft.dress ? 'Healing Dressing' : 'Bandage', craft.dress ? '20% HP. Gauze + tape, from the nurse\u2019s lesson.' : 'A carried heal.', !!(craft.dress || v630Has('dress') || (SAVE.heal || []).indexOf('dress') >= 0));
  if (ch >= 2) add('heal_potion', 'Heals', 'Kampo Potion', '25% HP, a Fine brew 35%. Mugwort + ginger, brewed at the clinic\u2019s big bowl.', !!craft.potion);
  Object.keys(FOODS || {}).forEach(function (k) { add('food_' + k, 'Food and sodas', FOODS[k].n, '\u00a5' + FOOD.cost + ' \u00b7 eaten on the spot \u00b7 +30% HP', !!(SAVE.cxFood && SAVE.cxFood[k])); });
  add('soda', 'Food and sodas', 'Soda', '\u00a53 \u00b7 +5 Spirit on the map', !!(SAVE.cxItem && SAVE.cxItem.soda) || Object.keys(SAVE.soda || {}).some(function (k) { return SAVE.soda[k] > 0; }));
  [['gauze', 'Clean Gauze'], ['tape', 'Medical Tape']].forEach(function (m) { add('mat_' + m[0], 'Crafting materials', m[1], (HERB[m[0]] && HERB[m[0]].d) || '', v630Has(m[0]) || (typeof phMatN === 'function' && phMatN(m[0]) > 0)); });
  if (ch >= 2) [['leaf', 'Mugwort Leaf'], ['ginger', 'Ginger Root']].forEach(function (m) { add('mat_' + m[0], 'Crafting materials', m[1], (HERB[m[0]] && HERB[m[0]].d) || '', v630Has(m[0]) || (typeof phMatN === 'function' && phMatN(m[0]) > 0)); });
  return out;
}
function v630Article(cat, sel) {
  if (!sel || !sel.ok) return '<div class="cxart"><p>???</p><p class="dim">' + (sel && sel.sub ? sel.sub : '') + '</p></div>';
  if (sel.id === 'mb_lib' && cxLv('quietlamp') > 0 && CXD.quietlamp) return '<div class="cxart"><p>' + (CXD.mb_lib.a || '') + '</p><p>' + (CXD.mb_lib.b || '') + '</p><h4>QUIET LAMP</h4><p>' + CXD.quietlamp.a + '</p></div>';
  if (cat === 'bond' || sel.id === 'bond') return n9BondArticle();
  if (sel.id === 'soda') return '<div class="cxart"><h4>SODA</h4><p>Every flavour is \u00a53 and restores 5 Spirit on the map. No next-fight buff. Most machines stock 2. The training-room machine does not run out.</p></div>';
  if (sel.id === 'heal_dress') return '<div class="cxart"><p>A 20% heal. Nurse Shiraishi teaches it: 1 Clean Gauze + 1 Medical Tape.</p></div>';
  if (sel.id === 'heal_potion') return '<div class="cxart"><p>A 25% heal, 35% for a Fine brew. Dr. Tsukikage teaches it. Brew mugwort and ginger at the big bowl in her clinic. Ginger grows in the clinic\u2019s bottom-row pots, from the seed she sells.</p></div>';
  if (sel.id === 'nurse' && CXD.nurse) return '<div class="cxart"><p>' + CXD.nurse.a + '</p><p>When you are hurt she bandages for about +12 HP. There is no paid full heal in that talk. After the lesson she has taught the dressing.</p></div>';
  if (sel.id === 'genji') {
    var L = SAVE.c2les || {}, names = [];
    if (L.sneak) names.push('Sneak Attack'); if (L.assist) names.push('Sync Break'); if (L.cover) names.push('Cover Up');
    return '<div class="cxart"><p>Aoi\u2019s family contact. His gym on Gym Lane is the Chapter 2 base.</p>' + (names.length ? '<p>Taught: ' + names.join(', ') + '.</p>' : '<p class="dim">His lessons are still ahead.</p>') + '</div>';
  }
  if (sel.id === 'tsukikage') {
    var taught = SAVE.craft && SAVE.craft.potion;
    return '<div class="cxart"><p>Herbalist in Lantern Alley. She keeps the big bowl for the Kampo Potion.</p>' + (taught ? '<p>She taught the Kampo Potion. Her shelf sells mugwort and ginger seed for the clinic pots.</p>' : '<p class="dim">She has not offered the kettle lesson yet.</p>') + '</div>';
  }
  if (sel.id === 'ota') return '<div class="cxart"><p>Ota. The student you and Aoi pulled out of the hallway crowd on the first day and carried to the nurse\u2019s office.</p>' + ((SAVE.sc && SAVE.sc.rdDead === 'ota') ? '<p>He was getting better in the lower cot until Gouki walked in and drained him. He never woke.</p>' : '<p>Resting in the lower cot. Weak, but getting better.</p>') + '</div>';
  if (sel.id === 'warden1') return '<div class="cxart"><p>Sora. \u201cWe\u2019ll take care of the shrine\u2014you go.\u201d</p></div>';
  if (sel.id === 'warden2') return '<div class="cxart"><p>Kenji. \u201cDon\u2019t worry about the stone. We\u2019ve got it.\u201d</p></div>';
  if (sel.id === 'warden3') return '<div class="cxart"><p>Yuki. \u201cCome back when you\u2019re ready.\u201d</p></div>';
  if (sel.id === 'ryo') return '<div class="cxart"><p>Ryo Kazan. Flame-touched transfer who never bows, leads from the front.</p></div>';
  if (sel.id === 'gym' && (SAVE.gouki || SAVE.ch1)) return '<div class="cxart"><p>North. Gouki has fallen. The doors are open.</p></div>';
  if (sel.id === 'artwing' && cxLv('artwing') > 1) return '<div class="cxart"><p>The Art & Music Wing is open. Studios, the Wall of Sound, and the Music Hall are inside.</p></div>';
  if (sel.id === 'cafeteria' && cxLv('cafeteria') > 1) return '<div class="cxart"><p>The cafeteria is open. The lunch line, the kitchen, and the dining hall are inside.</p></div>';
  if (sel.id === 'storehouse' && cxLv('storehouse') > 1) return '<div class="cxart"><p>The storehouse is open. The bay, the lockers, the office, and the track are inside.</p></div>';
  if (sel.id === 'vend') return '<div class="cxart"><p>' + CXD.vend.a + '</p></div>';
  if (sel.id === 'infirmary') return '<div class="cxart"><p>' + CXD.infirmary.a + '</p></div>';
  var E = CXD[sel.id];
  if (E) {
    var hA = '<div class="cxart"><p>' + (E.a || '') + '</p>' + (E.b ? '<p>' + E.b + '</p>' : '');
    var chA = (typeof CD !== 'undefined' && CD.chars && CD.chars[sel.id]) || null;
    if (chA && chA.deck && typeof cxCards === 'function') hA += '<p class="cxc"><b>Cards:</b> ' + cxCards(sel.id) + '</p>';
    return hA + '</div>';
  }  return '<div class="cxart"><p>' + sel.lab + '</p><p class="dim">' + (sel.sub || '') + '</p></div>';
}
function v630HowList() {
  var basics = ['Moving', 'A turn', 'Steady', 'Spirit + Special', 'Double + Triple', 'Yen', 'Health', 'Sodas', 'Enhancement'];
  var rows = basics.map(function (t) { return { id: 'how_' + t, lab: t, sub: 'Basics', ok: 1, g: 'Basics' }; });
  var allow = {
    tags: function () { return cxLv('tags') > 0 || (SAVE.tips && SAVE.tips.tags); },
    gear: function () { return typeof gearS === 'function' && Object.keys(gearS().own || {}).length > 0; },
    tip_heal: function () { return cxLv('tip_heal') > 0 || (SAVE.tips && SAVE.tips.heal); },
    tip_money: function () { return cxLv('tip_money') > 0 || (SAVE.tips && SAVE.tips.money); },
    tip_safe: function () { return cxLv('tip_safe') > 0 || (SAVE.tips && (SAVE.tips.safe || SAVE.tips.safe_rest)); },
    tip_libdg: function () { return cxLv('tip_libdg') > 0 || (SAVE.tips && SAVE.tips.libdg); },
    tip_artdg: function () { return cxLv('tip_artdg') > 0 || (SAVE.tips && SAVE.tips.artdg); },
    tip_fielddg: function () { return cxLv('tip_fielddg') > 0 || (SAVE.tips && SAVE.tips.fielddg); },
    tip_gymdg: function () { return cxLv('tip_gymdg') > 0 || (SAVE.tips && SAVE.tips.gymdg); },
    tip_freeroam: function () { return cxLv('tip_freeroam') > 0 || (SAVE.tips && SAVE.tips.freeroam); },
    c2hide: function () { return cxLv('c2hide') > 0 || !!(SAVE.tips && SAVE.tips.c2hide) || !!(SAVE.dg && SAVE.dg.c2 && SAVE.dg.c2.e && SAVE.dg.c2.e.hideTip); },
    c2sneak: function () { return !!(SAVE.c2les && SAVE.c2les.sneak); },
    c2charge: function () { return false; },
    c2assist: function () { return !!(SAVE.c2les && SAVE.c2les.assist); },
    c2cover: function () { return !!(SAVE.c2les && SAVE.c2les.cover); },
    c2counter: function () { return cxLv('c2counter') > 0 || !!(SAVE.tips && SAVE.tips.c2counter) || !!(SAVE.c2les && (SAVE.c2les.cover || SAVE.c2les.assist || SAVE.c2les.sneak)); },
    c2call: function () { return cxLv('c2call') > 0 || !!(SAVE.tips && SAVE.tips.c2call) || !!(SAVE.dg && SAVE.dg.c2 && SAVE.dg.c2.e && SAVE.dg.c2.e.called); },
    c3cover: function () { return v630Ch() >= 3 && cxLv('c3cover') > 0; },
    c3shops: function () { return v630Ch() >= 3 && cxLv('c3shops') > 0; }
  };
  Object.keys(allow).forEach(function (id) {
    if (!allow[id]()) return;
    var E = CXD[id] || CXD['tip_' + id] || {};
    rows.push({ id: id, lab: E.n || id, sub: 'Unlocked', ok: 1, g: 'Unlocked tips' });
  });
  return rows;
}
function v630How() {
  var list = v630HowList(), h = '<button type="button" class="cxback" data-a="cxhome">All sections</button><div class="cxart">';
  var g = '';
  list.forEach(function (row) {
    if (row.g !== g) { g = row.g; h += '<h4>' + g + '</h4>'; }
    if (row.g === 'Basics') {
      var page = HOWTO.filter(function (t) { return t[0] === row.lab; })[0];
      h += '<h4>' + row.lab + '</h4><p>' + (page ? v630HowPage(row.lab, page[1]) : '') + '</p>';
    } else {
      var E = CXD[row.id] || {};
      h += '<h4>' + (E.n || row.lab) + (SAVE.cxNew && SAVE.cxNew[row.id] ? ' <em class="new">NEW</em>' : '') + '</h4><p>' + (E.a || '') + '</p>';
      v630Read(row.id);
    }
  });
  return h + '</div>';
}
function v630Section(cat) {
  var list = v630List(cat);
  var sel = list.filter(function (x) { return x.id === W.cxSel; })[0] || list.filter(function (x) { return x.ok; })[0] || list[0];
  if (sel) { W.cxSel = sel.id; if (sel.ok) v630Read(sel.id); }
  var g = '', h = '<button type="button" class="cxback" data-a="cxhome">All sections</button>';
  if (!list.length) return h + '<div class="cxart"><p class="dim">Nothing here yet.</p></div>';
  h += '<div class="cxlist">';
  list.forEach(function (x) {
    if (x.g && x.g !== g) { g = x.g; h += '<p class="cxgrp">' + g + '</p>'; }
    var neu = SAVE.cxNew && SAVE.cxNew[x.id] ? '<em class="new">NEW</em>' : '';
    h += '<button type="button" data-a="cx" data-id="' + x.id + '"' + (sel && x.id === sel.id ? ' class="on"' : '') + '><b>' + x.lab + '</b> ' + neu + '<small>' + (x.sub || '') + '</small></button>';
  });
  h += '</div>' + v630Article(cat, sel);
  return h;
}
function v630CxTabs(on) {
  var tabs = [];
  if (v630List('foes').length) tabs.push(['foes', 'Enemies']);
  tabs.push(['bond', 'Bond']);
  if (typeof n9CxHasTech === 'function' && n9CxHasTech()) tabs.push(['tech', 'Techniques']);
  if (v630List('food').length) tabs.push(['food', 'Items & Food']);
  if (typeof n9CxHasGear === 'function' && n9CxHasGear()) tabs.push(['gear', 'Gear']);
  if (!tabs.length) return '';
  return '<div class="cxtabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" data-a="cxcat" data-s="' + t[0] + '"' + (on === t[0] ? ' class="on" aria-selected="true"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>';
}
function v630Home() {
  var tiles = [['foes', 'Enemies'], ['bond', 'Bond'], ['tech', 'Techniques'], ['food', 'Items & Food'], ['places', 'Places'], ['cast', 'Cast'], ['stu', 'Students'], ['gear', 'Gear'], ['how', 'How to Play']];
  var h = '<div class="cxhome">';
  tiles.forEach(function (t) {
    var learned = (SAVE.c2les && SAVE.c2les.sneak ? 1 : 0) + (SAVE.c2les && SAVE.c2les.assist ? 1 : 0) + (SAVE.c2les && SAVE.c2les.cover ? 1 : 0);
    var B, p, lv, list, neu, line, skip = false;
    if (t[0] === 'tech') skip = !learned && !(typeof opnOwnedN === 'function' && opnOwnedN());
    if (t[0] === 'gear') skip = !(typeof n9CxHasGear === 'function' && n9CxHasGear());
    if (t[0] === 'how') list = v630HowList();
    else if (t[0] === 'bond' || t[0] === 'tech' || t[0] === 'gear') list = [{ id: t[0], ok: 1 }];
    else list = v630List(t[0]);
    if (t[0] === 'foes' || t[0] === 'food' || t[0] === 'places' || t[0] === 'stu') skip = skip || !list.length;
    if (skip) return;
    neu = (t[0] === 'bond' && SAVE.cxNew && SAVE.cxNew.bond) || (t[0] === 'tech' && SAVE.cxNew && (SAVE.cxNew.c2sneak || SAVE.cxNew.c2assist || SAVE.cxNew.c2cover)) || (t[0] === 'gear' && SAVE.cxNew && SAVE.cxNew.gear) || list.some(function (x) { return SAVE.cxNew && SAVE.cxNew[x.id]; });
    if (t[0] === 'bond') {
      B = (STORY && STORY.bond) ? STORY.bond(SAVE) : { path: null };
      p = B && B.path;
      lv = (STORY && STORY.bondLv) ? STORY.bondLv(SAVE) : 1;
      line = (p === 'fierce') ? ('Fierce \u00b7 Lv ' + lv) : (p === 'strategic') ? ('Strategic \u00b7 Lv ' + lv) : (p === 'balanced') ? ('Compassionate \u00b7 Lv ' + lv) : 'Not chosen yet';
    } else if (t[0] === 'tech') { learned += (typeof opnOwnedN === 'function' ? opnOwnedN() : 0); line = learned === 1 ? '1 learned' : (learned + ' learned'); }
    else if (t[0] === 'gear') line = 'Accessories & equipment';
    else line = String(list.filter(function (x) { return x.ok; }).length);
    h += '<button type="button"' + (t[0] === 'how' ? ' class="cxwide"' : '') + ' data-a="cxcat" data-s="' + t[0] + '"><b>' + t[1] + '</b><small>' + line + '</small>' + (neu ? '<em>NEW</em>' : '') + '</button>';
  });
  return h + '</div>';
}
codexPane = function () {
  if (W.cxWant === 'bond') { W.cxDrill = 1; W.cxCat = 'bond'; W.cxWant = ''; }
  if (W.cxCat === 'gear' && !(typeof n9CxHasGear === 'function' && n9CxHasGear())) { W.cxDrill = 0; W.cxCat = ''; }
  if (W.cxCat === 'tech' && !(typeof n9CxHasTech === 'function' && n9CxHasTech())) { W.cxDrill = 0; W.cxCat = ''; }
  if (!W.cxDrill || !W.cxCat) return v630Home();
  if (W.cxCat === 'bond') { v630Read('bond'); return '<button type="button" class="cxback" data-a="cxhome">All sections</button>' + v630CxTabs('bond') + n9BondArticle(); }
  if (W.cxCat === 'gear') { return '<button type="button" class="cxback" data-a="cxhome">All sections</button>' + v630CxTabs('gear') + n9GearArticle(); }
  if (W.cxCat === 'tech') return '<button type="button" class="cxback" data-a="cxhome">All sections</button>' + v630CxTabs('tech') + (typeof c2TechCodex === 'function' ? c2TechCodex() : '<p class="cxwait">Genji will teach more when you\u2019re ready.</p>');
  if (W.cxCat === 'how') return v630How();
  if (W.cxCat === 'foes' || W.cxCat === 'food') return '<button type="button" class="cxback" data-a="cxhome">All sections</button>' + v630CxTabs(W.cxCat) + v630Section(W.cxCat).replace('<button type="button" class="cxback" data-a="cxhome">All sections</button>', '');
  return v630Section(W.cxCat);
};
var phLegacyV630 = phLegacy;
phLegacy = function (tab, back) {
  if (tab === 'codex' && !W.cxKeep) { W.cxDrill = 0; W.cxCat = ''; W.cxs = ''; W.cxSel = null; W.cxQ = ''; }
  W.cxKeep = 0;
  phLegacyV630(tab, back);
  if (tab !== 'codex') return;
  var o = $('#wpause'); if (!o || o._v630cx) return;
  o._v630cx = 1;
  o.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-a]'); if (!b) return;
    var a = b.dataset.a;
    if (a !== 'cxcat' && a !== 'cxs' && a !== 'cxhome' && a !== 'cx') return;
    e.preventDefault(); e.stopPropagation();
    try { AU.play('tap'); } catch (e2) {}
    if (a === 'cx') { W.cxSel = b.dataset.id; v630Read(b.dataset.id); W.cxKeep = 1; pause('codex'); return; }
    if (a === 'cxhome') { W.cxDrill = 0; W.cxCat = ''; W.cxs = ''; W.cxSel = null; W.cxKeep = 1; pause('codex'); return; }
    W.cxCat = b.dataset.s || ''; W.cxDrill = 1; W.cxs = ''; W.cxSel = null; W.cxKeep = 1;
    if (W.cxCat === 'bond') v630Read('bond');
    pause('codex');
  }, true);
};

/* ---------- 13 + 15. hidden searches ---------- */
function v630Scale(id) {
  var D = INT[id]; if (!D) return 1;
  if (D.lib && typeof LIBG !== 'undefined' && LIBG[D.lib]) return LIBG[D.lib].s || 1;
  if (D.art && typeof ARTG !== 'undefined' && ARTG[D.art]) return ARTG[D.art].s || 1;
  if (D.cafe && typeof CAFG !== 'undefined' && CAFG[D.cafe]) return CAFG[D.cafe].s || 1;
  if (D.field && typeof FLDG !== 'undefined' && FLDG[D.field]) return FLDG[D.field].s || 1;
  if (D.gym && typeof GYMG !== 'undefined' && GYMG[D.gym]) return GYMG[D.gym].s || 1;
  return 1;
}
function v630Spot(room, id, kind, x1, y1, x2, y2, where, flag) { return { room: room, id: id, kind: kind, r: [x1, y1, x2, y2], where: where, flag: flag || '' }; }
var V630S = [
  v630Spot('dl_office', 'desk', 'gauze', 430, 400, 600, 468, 'Librarian\u2019s desk drawer', ''),
  v630Spot('dl_office', 'file', 'tape', 90, 160, 230, 250, 'Librarian\u2019s filing cabinet', ''),
  v630Spot('dl_office', 'shelf0', '', 720, 160, 900, 250, 'Office shelf', ''),
  v630Spot('dl_hall', 'counter', 'gauze', 200, 300, 300, 370, 'Reading Hall circulation counter', ''),
  v630Spot('dl_hall', 'empty1', '', 650, 300, 740, 370, 'Reading table', ''),
  v630Spot('dl_foyer', 'cart', 'tape', 260, 200, 348, 278, 'Foyer staff book cart', ''),
  v630Spot('dl_peri', 'mag', 'gauze', 460, 120, 680, 185, 'Periodicals magazine desk', ''),
  v630Spot('dl_av', 'shelf', 'tape', 620, 240, 770, 338, 'AV supply shelf', ''),
  v630Spot('dl_stacks', 'return', 'gauze', 80, 700, 176, 820, 'West Stacks book-return cart', ''),
  v630Spot('dl_carrels', 'pouch', 'tape', 230, 200, 320, 269, 'Study Carrels first-aid pouch', ''),
  v630Spot('dl_copy', 'cup', 'gauze', 200, 200, 430, 288, 'Copy Room supply cupboard', ''),
  v630Spot('dl_gallery', 'util', 'tape', 60, 544, 200, 640, 'Gallery utility cart', ''),
  v630Spot('dl_foyer', 'disp', 'gauze', 800, 120, 920, 208, 'Foyer display shelf', ''),
  v630Spot('dl_foyer', 'lost', 'gauze', 130, 430, 210, 520, 'Foyer lost-and-found bin', ''),
  v630Spot('dl_hall', 'east', 'tape', 840, 300, 930, 369, 'Reading Hall east table drawer', ''),
  v630Spot('dl_hall', 'low', 'gauze', 655, 600, 755, 696, 'Reading Hall lower desk', ''),
  v630Spot('dl_peri', 'rack', 'tape', 120, 220, 220, 310, 'Periodicals side rack', ''),
  v630Spot('dl_peri', 'crate', 'gauze', 680, 840, 850, 920, 'Periodicals floor crate', ''),
  v630Spot('dl_av', 'cart', 'gauze', 560, 400, 700, 560, 'AV media cart', ''),
  v630Spot('dl_av', 'cab', 'tape', 575, 780, 730, 940, 'AV south cabinet', ''),
  v630Spot('dl_stacks', 'aisle', 'tape', 332, 430, 384, 530, 'West Stacks aisle shelf', ''),
  v630Spot('dl_stacks', 'lowsh', 'gauze', 500, 850, 555, 972, 'West Stacks lower shelf', ''),
  v630Spot('dl_carrels', 'mid', 'gauze', 580, 320, 670, 419, 'Study Carrels mid-row cubby', ''),
  v630Spot('dl_carrels', 'back', 'tape', 775, 470, 870, 581, 'Study Carrels back-row drawer', ''),
  v630Spot('dl_office', 'side', 'tape', 392, 400, 428, 465, 'Librarian\u2019s desk side drawer', ''),
  v630Spot('dl_copy', 'cut', 'tape', 710, 100, 890, 240, 'Copy Room cutter cupboard', ''),
  v630Spot('dl_copy', 'paper', 'gauze', 160, 620, 300, 720, 'Copy Room paper-store bin', ''),
  v630Spot('dl_gallery', 'east', 'gauze', 775, 544, 890, 640, 'Gallery east compact stack', ''),
  v630Spot('dl_gallery', 'far', 'tape', 930, 544, 1050, 640, 'Gallery far compact stack', ''),
  v630Spot('dl_ante', 'north', 'gauze', 420, 250, 700, 345, 'Silent Study north table', ''),
  v630Spot('dl_ante', 'mid', 'tape', 420, 400, 700, 500, 'Silent Study middle table', ''),
  v630Spot('dl_ante', 'south', 'gauze', 400, 550, 720, 655, 'Silent Study south table', ''),
  v630Spot('dl_archive', 'west', 'tape', 220, 140, 400, 246, 'Archive west shelf crate', ''),
  v630Spot('dl_archive', 'mid', 'gauze', 480, 140, 680, 246, 'Archive mid shelf drawer', ''),
  v630Spot('dl_archive', 'east', 'tape', 720, 140, 900, 246, 'Archive east catalog tin', ''),
  v630Spot('am_clay', 'tin', 'gauze', 825, 830, 930, 910, 'Ceramics first-aid tin', ''),
  v630Spot('am_clay', 'tools', 'tape', 200, 320, 300, 395, 'Ceramics tool shelf', ''),
  v630Spot('am_lobby', 'desk', 'gauze', 240, 40, 400, 95, 'Entrance Gallery front desk', ''),
  v630Spot('am_lobby', 'sup', 'tape', 780, 40, 930, 95, 'Entrance Gallery supply shelf', ''),
  v630Spot('am_hall', 'repair', 'tape', 260, 520, 410, 585, 'Practice Hall repair bench', ''),
  v630Spot('am_hall', 'piano', 'gauze', 870, 520, 1020, 585, 'Piano-bench cubby', ''),
  v630Spot('am_band', 'pouch', 'gauze', 220, 460, 420, 515, 'Band Room drum-kit pouch', ''),
  v630Spot('am_band', 'cab', 'tape', 160, 240, 320, 325, 'Cabinet under the stands', ''),
  v630Spot('am_print', 'draw', 'gauze', 200, 260, 520, 345, 'Print Studio supply drawer', ''),
  v630Spot('am_print', 'sink', 'tape', 300, 530, 580, 645, 'Print Studio sink cupboard', ''),
  v630Spot('am_stage', 'hook', 'tape', 165, 200, 235, 295, 'Stage wings first-aid hook', ''),
  v630Spot('am_stage', 'prop', 'gauze', 1045, 200, 1115, 295, 'Stage prop crate', ''),
  v630Spot('cf_kitchen', 'wall', 'gauze', 575, 180, 665, 290, 'Kitchen wall first-aid box', ''),
  v630Spot('cf_kitchen', 'prep', 'tape', 180, 210, 460, 300, 'Kitchen prep drawer', ''),
  v630Spot('cf_kitchen', 'dry', 'gauze', 450, 490, 680, 570, 'Kitchen dry-store shelf', ''),
  v630Spot('cf_kitchen', 'sink', 'tape', 180, 430, 340, 510, 'Kitchen under-sink crate', ''),
  v630Spot('cf_line', 'under', 'tape', 200, 300, 450, 340, 'Under the serving counter', ''),
  v630Spot('cf_line', 'reg', 'gauze', 200, 250, 360, 310, 'Lunch Line register drawer', ''),
  v630Spot('cf_line', 'nap', 'tape', 145, 580, 205, 690, 'Napkin cart', ''),
  v630Spot('cf_line', 'tray', 'gauze', 955, 620, 1025, 690, 'Tray-slide cupboard', ''),
  v630Spot('cf_dining', 'cond', 'gauze', 220, 310, 480, 360, 'Condiment station', ''),
  v630Spot('cf_dining', 'util', 'tape', 780, 310, 1040, 360, 'Dining Hall utility closet', ''),
  v630Spot('cf_dining', 'teach', 'gauze', 220, 480, 500, 530, 'Teacher\u2019s table drawer', ''),
  v630Spot('cf_dining', 'cart', 'tape', 780, 480, 1040, 530, 'Tray-return cart', ''),
  v630Spot('sf_coach', 'table', 'tape', 440, 490, 700, 580, 'Coach\u2019s taping table', ''),
  v630Spot('sf_coach', 'empty', '', 180, 60, 340, 140, 'Coach\u2019s notes', ''),
  v630Spot('sf_bay', 'lock', 'gauze', 190, 270, 330, 360, 'Equipment lockers', ''),
  v630Spot('sf_bay', 'bag', 'tape', 800, 260, 960, 340, 'Trainer\u2019s bag', ''),
  v630Spot('sf_bay', 'hook', 'gauze', 360, 540, 440, 680, 'Wall hook shelf', ''),
  v630Spot('sf_bay', 'bench', 'tape', 165, 540, 240, 660, 'Under the green bench', ''),
  v630Spot('sf_lockers', 'left', 'gauze', 160, 220, 300, 420, 'Left-bank locker', ''),
  v630Spot('sf_lockers', 'bench', 'tape', 200, 430, 360, 490, 'Locker bench', ''),
  v630Spot('sf_lockers', 'right', 'gauze', 700, 220, 900, 420, 'Right-bank locker', ''),
  v630Spot('sf_lockers', 'far', 'tape', 400, 500, 500, 560, 'Far bench', ''),
  v630Spot('sf_track', 'lane', 'tape', 320, 500, 460, 570, 'Lane bench', ''),
  v630Spot('sf_track', 'bag', 'gauze', 200, 400, 340, 480, 'Team medical bag', ''),
  v630Spot('sf_track', 'crate', 'gauze', 880, 500, 1020, 580, 'Equipment crate', ''),
  v630Spot('gy_foyer', 'draw', 'gauze', 165, 250, 215, 320, 'Foyer reception drawer', ''),
  v630Spot('gy_foyer', 'lost', 'tape', 920, 250, 975, 320, 'Lost-and-found box', ''),
  v630Spot('gy_concourse', 'hook', 'tape', 900, 200, 1120, 400, 'Bleacher first-aid hook', ''),
  v630Spot('gy_concourse', 'stash', 'gauze', 150, 400, 380, 510, 'Under-bleachers stash crate', ''),
  v630Spot('gy_lockers', 'broke', 'gauze', 160, 220, 320, 420, 'Broken locker', ''),
  v630Spot('gy_lockers', 'bag', 'tape', 700, 220, 900, 400, 'Team medical bag', ''),
  v630Spot('gy_weight', 'bench', 'gauze', 170, 230, 350, 340, 'Weight bench', ''),
  v630Spot('gy_weight', 'bag', 'tape', 410, 230, 580, 340, 'Trainer\u2019s bag', ''),
  v630Spot('gy_side', 'cart', 'gauze', 170, 210, 310, 276, 'Ball cart', ''),
  v630Spot('gy_side', 'lock', 'tape', 420, 230, 540, 310, 'Equipment locker', ''),
  v630Spot('gy_trophy', 'util', 'tape', 165, 210, 235, 320, 'Trophy Hall utility closet', ''),
  v630Spot('gy_arena', 'bench', 'gauze', 520, 50, 760, 100, 'Main Court team bench', ''),

];
(function () {
  var by = {};
  V630S.forEach(function (s) { (by[s.room] = by[s.room] || []).push(s); });
  Object.keys(by).forEach(function (room) {
    var D = INT[room]; if (!D || D._v630) return;
    D._v630 = 1;
    var sc = v630Scale(room);
    by[room].forEach(function (s) {
      if (s.kind === 'gauze' || s.kind === 'tape') return; /* v6.5.32: wall kits replace these */
      var r = s.r.map(function (n) { return Math.round(n * sc); });
      D.spots.push({ id: 'v630_' + s.id, r: r, at: [(r[0] + r[2]) / 2, r[3] + Math.round(18 * (sc || 1))], face: 0, v630: s });
    });
  });
})();
function v630FindMap() { SAVE.find = SAVE.find && typeof SAVE.find === 'object' ? SAVE.find : (SAVE.find = {}); return SAVE.find; }
function v630Open(s) {
  if (!s.kind) return false;
  var f = v630FindMap();
  if (s.flag.indexOf('restock') >= 0) {
    var cyc = typeof c2Cyc === 'function' ? (c2Cyc().cyc | 0) : 0;
    return f[s.room + ':' + s.id] !== cyc;
  }
  return !f[s.room + ':' + s.id];
}
function v630Mark(s) {
  var f = v630FindMap();
  if (s.flag.indexOf('restock') >= 0) f[s.room + ':' + s.id] = typeof c2Cyc === 'function' ? (c2Cyc().cyc | 0) : 1;
  else f[s.room + ':' + s.id] = 1;
  save(); W.tagSig = '';
}
function v630FirstTip(openCard) {
  SAVE.sc = SAVE.sc || {};
  var first = !SAVE.sc.searchTip;
  if (first) { SAVE.sc.searchTip = 1; save(); }
  return function () {
    openCard();
    if (!first) return;
    var b = $('#wdlg') && $('#wdlg').querySelector('button');
    if (!b) return;
    var prev = b.onclick;
    b.onclick = function (ev2) { if (prev) prev.call(b, ev2); setTimeout(function () { if (typeof sayCh === 'function') sayCh(SAY.hint.search_tip, 'Drawers, bins, and crates can be searched.'); else toast('Drawers, bins, and crates can be searched.'); }, 80); };
  };
}
function v630Card(got) {
  var icon = got.yen ? v630YenSvg() : (typeof herbSvg === 'function' ? herbSvg(got.kind) : '');
  var name = got.yen ? ('\u00a5' + got.yen) : ((PH_MAT && PH_MAT[got.kind]) || got.kind);
  var slot = got.yen ? 'Loose yen' : 'Crafting material';
  dialog('<div class="frow">' + icon + '<div><b>Found: ' + name + '</b><small>' + slot + ' \u00b7 ' + got.where + '</small><p>' + (got.line || '') + '</p></div></div>', [['OK', null, 'hot']]);
  var d = $('#wdlg'); if (d) d.classList.add('fcard');
}
function v630Search(sp) {
  var s = sp.v630;
  if (!s.kind || !v630Open(s)) { if (typeof sayCh === 'function') sayCh(s.kind ? SAY.hint.nothing_else : SAY.hint.nothing_here, s.kind ? 'Nothing else here.' : 'Nothing here.'); else toast(s.kind ? 'Nothing else here.' : 'Nothing here.'); ev('world:search:empty:' + s.id); return; }
  v630Mark(s);
  var line = '';
  if (s.kind.indexOf('yen') === 0) {
    var n = s.kind === 'yen2' ? 2 : 1;
    SAVE.items = (SAVE.items | 0) + n; save(); hud();
    try { bumpItems(); } catch (e) {}
    line = 'A couple of coins. One-time find.';
    var showY = v630FirstTip(function () { v630Card({ yen: n, where: s.where, line: line }); });
    if (!actPlay('pick', null, showY)) showY();
    ev('world:search:yen:' + n);
    return;
  }
  if (typeof phMatAdd === 'function') phMatAdd(s.kind, 1); else if (typeof herbAdd === 'function') herbAdd(s.kind, 1);
  v630SeeMat(s.kind);
  if (s.kind === 'gauze') line = 'Dressing ingredient, with medical tape.';
  if (s.kind === 'tape') line = 'Gauze + tape = a 20% dressing, once the nurse has taught it.';
  if (s.kind === 'leaf') line = 'The base of every kettle recipe.';
  if (s.kind === 'ginger') line = 'Leaf + ginger = Kampo Potion (+25% HP, a Fine drink 35%).';
  SAVE.sc = SAVE.sc || {};
  if (SAVE.sc.pot === 'gather' && s.flag.indexOf('quest') >= 0) {
    if (s.kind === 'leaf') SAVE.sc.potLeaf = 1;
    if (s.kind === 'ginger') SAVE.sc.potGinger = 1;
    if (SAVE.sc.potLeaf && SAVE.sc.potGinger) { SAVE.sc.pot = 'ready'; line += ' Take both back to Dr. Tsukikage.'; }
    save();
  }
  var show = v630FirstTip(function () { v630Card({ kind: s.kind, where: s.where, line: line }); });
  if (!actPlay('pick', null, show)) show();
  ev('world:search:find:' + s.kind + ':' + s.id);
}
var intAct0 = intAct;
intAct = function (a) {
  if (a && String(a).indexOf('v630_') === 0 && W.inside) {
    var D = INT[W.inside.id], sp = (D.spots || []).filter(function (s) { return s.id === a; })[0];
    if (sp && sp.v630) { v630Search(sp); return; }
  }
  return intAct0(a);
};
var tagDefs0 = tagDefs;
tagDefs = function () {
  var list = tagDefs0().filter(function (t) { return !(t.key && t.key.indexOf('v630_') >= 0); });
  if (!W.inside || !INT[W.inside.id]) return list;
  (INT[W.inside.id].spots || []).forEach(function (s) {
    if (!s.v630) return;
    var open = !!(s.v630 && s.v630.kind && v630Open(s.v630));
    list.push({ key: W.inside.id + ':' + s.id, lab: '', x: s.at[0], y: s.at[1] - 8, ax: s.at[0], ay: s.at[1], R: 48, cls: ' quiet', obj: open ? s.r : null, v630: s.v630, act: { int: s.id, face: s.face || 0, id: 'int:' + s.id } });
  });
  return list;
};
function v630Visit(id, lv) {
  if (!id || !CXD[id]) return;
  cxAdd(id, lv || 1);
}
var intGo0 = intGo;
intGo = function (id, o) {
  intGo0(id, o);
  try {
    if (id === 'train') { SAVE.sc = SAVE.sc || {}; SAVE.sc.trainVisit = 1; save(); v630Visit('hall'); }
    if (id === 'room') v630Visit('infirmary');
    if (id === 'hall') v630Visit('hall');
    if (/^dl_/.test(id)) { v630Visit('library'); v630Visit('dungeon'); }
    if (/^am_/.test(id)) { v630Visit('artwing', 2); v630Visit('dungeon'); }
    if (/^cf_/.test(id)) { v630Visit('cafeteria', 2); v630Visit('dungeon'); }
    if (/^sf_/.test(id)) { v630Visit('storehouse', 2); v630Visit('dungeon'); }
    if (/^gy_/.test(id) || id === 'dr_gym') { v630Visit('gym'); v630Visit('dungeon'); }
  } catch (e) {}
};
var c2Go0 = c2Go;
c2Go = function (k, at) {
  c2Go0(k, at);
  try {
    var ch = v630Ch();
    var map = ch >= 3 ? {} : { gym: 'c2_gym', clinic: 'c2_clinic', arcade: 'c2_arcade', game: 'c2_game', sento: 'c2_sento', depot: 'c2_depot', roof: 'c2_roof' }; /* harbor bases are not in this build; Chapter 2 visits are unchanged */
    if (k === 'town') v630Visit('c2_station');
    if (map[k]) v630Visit(map[k]);
  } catch (e) {}
};
var settle0 = settle;
settle = function (win, st) {
  var res = settle0(win, st);
  try {
    if (!win || !res || res.spar || res.gkPhase || res.gkLoop) return res;
    var pair = null;
    if (st.boss && !(st.ctx && (st.ctx.gkPhase === 1 || st.ctx.gkLoop))) pair = null; /* v6564-craft: Gouki drops nothing; the Ch1 minis give their ONE material from healDrops (first win only) */
    else if (st.mini && /^mb_(lib|art|cafe|field)$/.test(st.mini)) pair = null;
    else if ((SAVE.chapter | 0) === 2 && ((st.mini && /^mb2_/.test(st.mini)) || (st.ctx && st.ctx.c2boss))) pair = null; /* c2gauze (Ernest pt4245u): Chapter 2 mini-bosses and bosses drop no herbs or plants (no result line either) */
    else if (st.mini && /^mb2_/.test(st.mini)) pair = ['leaf', 'ginger'];
    else if (st.ctx && st.ctx.c2boss) pair = ['leaf', 'ginger'];
    if (pair && typeof phMatAdd === 'function') {
      phMatAdd(pair[0], 1); phMatAdd(pair[1], 1);
      v630SeeMat(pair[0]); v630SeeMat(pair[1]);
      res.lines = res.lines || [];
      res.lines.push((PH_MAT[pair[0]] || pair[0]) + ' + ' + (PH_MAT[pair[1]] || pair[1]));
      ev('world:boss:mats:' + pair.join('+'));
    }
  } catch (e) {}
  return res;
};
root.FFF_SETTLE = settle;
/* v6.5.28: glowing pier ginger uses the original g5HerbsPop / g5HerbTick. */
var eatFood0 = eatFood;
eatFood = function (k, f) { var r = eatFood0(k, f); if (r !== false && f) { SAVE.cxFood = SAVE.cxFood || {}; SAVE.cxFood[f] = 1; v630New('food_' + f); } return r; };
var drinkSoda0 = drinkSoda;
drinkSoda = function (k) { var r = drinkSoda0(k); if (r) { SAVE.cxItem = SAVE.cxItem || {}; SAVE.cxItem.soda = 1; v630New('soda'); } return r; };

/* Searching a spot also marks its district the first time, so Places can unlock from the street. */
var v630Search0 = v630Search;
v630Search = function (sp) {
  var s = sp.v630;
  if (s && s.room === 'c2_town') {
    var place = /^(pw|pe|ps|pg|fm|ld|hc|kb|sl|vn|e1|y1|y2|y3|y4)$/.test(s.id) ? 'c2_lane' : /^(kk|l7|wg|an|pot|yc|sh|cb|gm|yd|sd|yw|y5|y6|y7|y8|g1|g2|g3|g4|g5)$/.test(s.id) ? 'c2_market' : /^(ck|sw|iz|gc|ht|nd|rb|hs|ka|rg|y9|y10|y11|y12)$/.test(s.id) ? 'c2_game' : /^(cp|sp|od|lp|cbn|ad|eh|ub|sc|yk|ob|y13|y14|y15|y16)$/.test(s.id) ? 'c2_alley' : 'c2_canal';
    if (/^m/.test(s.id)) place = 'c2_canal';
    v630Visit(place);
  }
  return v630Search0(sp);
};
root.V630 = { spots: V630S, list: v630List, wake: v630KoWake };

/* v6.4.0 Friday checkpoint. Same world closure, after v630. */
var V640 = 'v6.4.0';

function v640Cleared() {
  try {
    if (typeof SAVE !== 'undefined' && SAVE && (SAVE.ch1 || SAVE.gouki)) return true;
    var keys = ['fff_world', 'fff_slot1', 'fff_slot2', 'fff_slot3'], i;
    for (i = 0; i < keys.length; i++) {
      var o = JSON.parse(localStorage.getItem(keys[i]) || 'null');
      if (!o) continue;
      if (o.ch1 || o.gouki) return true;
      if (o.chars && Object.keys(o.chars).some(function (k) { return o.chars[k] && o.chars[k].gouki; })) return true;
    }
  } catch (e) {}
  return false;
}
function v640Live(id) {
  if (!id) return false;
  if (typeof C2SQ !== 'undefined' && C2SQ[id] && typeof c2Sq === 'function') { var st = c2Sq(id).st | 0; return st === 2 || st === 3; }
  if (typeof SQDEF !== 'undefined' && SQDEF[id] && typeof sqState === 'function') { var ss = sqState(id).st | 0; return ss === 2 || ss === 3; }
  var q = typeof qCur === 'function' ? qCur() : null;
  return !!(q && q.id === id && (SAVE.qs[id] | 0) !== 9);
}
function v640TrackId() {
  var id = SAVE.qTrack || '';
  if (id && v640Live(id)) return id;
  if (id) { SAVE.qTrack = ''; SAVE.qTrackPick = 0; }
  if (SAVE.qTrackPick) return '';
  var q = typeof qCur === 'function' ? qCur() : null;
  return q && q.id ? q.id : '';
}
function v640PingLoud(t) { var id = v640TrackId(); return !!(t && id && t.qid === id); }
var c2Targets640 = c2Targets;
c2Targets = function () {
  return c2Targets640(true).filter(function (t) {
    if (!t) return false;
    if (t.kind === 'main') return true;
    return v640Live(t.qid);
  });
};
phTrackId = function () { return v640TrackId(); };
questTargets = function (all) {
  var list = questTargets0(true), id = v640TrackId();
  list.forEach(function (t) { if (t) t.loud = !!(id && t.qid === id); });
  if (all) return list;
  return list.filter(function (t) {
    if (!t) return false;
    if (t.loud) return true;
    return v640Live(t.qid) || (typeof qCur === 'function' && qCur() && qCur().id === t.qid);
  });
};

function v640Who(id) {
  if (typeof SQDEF !== 'undefined' && SQDEF[id] && typeof sqState === 'function') {
    var C = SQDEF[id], cs = sqState(id), wr = (typeof SQ_WHO_ROOM !== 'undefined' && SQ_WHO_ROOM[C.who]) || [C.who, ''];
    return { name: wr[0] || '', loc: wr[1] || '', ready: (cs.st | 0) === 3, side: true, n: C.n, steps: C.steps || [], st: cs.st | 0, k: cs.kills | 0, need: C.need };
  }
  var D = (typeof C2SQ !== 'undefined' && C2SQ[id]) || null;
  if (!D) return { name: '', loc: '', ready: false, side: true };
  var s = c2Sq(id), nm = (typeof NM !== 'undefined' && NM[D.who]) || D.who || '';
  return { name: nm, loc: D.loc || '', ready: (s.st | 0) === 3, side: true, n: D.n, steps: D.steps || [], st: s.st | 0, k: s.k | 0, need: D.need };
}
function v640MenuOn() {
  var p = document.getElementById('wpause'), s = document.getElementById('settings'), n = document.getElementById('ngplus'), title = document.getElementById('title');
  if (p && /\bon\b/.test(p.className)) return true;
  if (s && s.classList.contains('on')) return true;
  if (n && n.classList.contains('on')) return true;
  if (title && title.classList.contains('on')) return true;
  if (W.paused) return true;
  return false;
}
function v640ClearReadyFloat() { document.querySelectorAll('.float.qready').forEach(function (e) { e.remove(); }); }
function v640ReadyDraw(id) {
  if (v640MenuOn() || !W.on || !W.ryo || !W.ryo.el) return false;
  var rect = W.ryo.el.getBoundingClientRect();
  if (!(rect.width > 8 && rect.bottom > 24 && rect.top < innerHeight - 24)) return false;
  var w = v640Who(id), steps = w.steps || [], done = w.ready ? steps.length : 0;
  if (!w.ready) steps.forEach(function (lab, i) { if (i === 0) done++; });
  var name = w.n || id, count = Math.max(done, 1) + '/' + Math.max(1, steps.length);
  var html = '<i class="qck"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="#1f6f67" stroke="#0b2a2d" stroke-width="2"/><path d="M9 16.5 L14 21.5 L23.5 11" fill="none" stroke="#f4f1ea" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg></i>READY TO TURN IN<b>' + phEsc(name) + '</b><b>' + count + '</b>';
  var x = rect.left + rect.width / 2, y = rect.top + rect.height / 3;
  var f = document.createElement('div');
  f.className = 'float qready big';
  f.innerHTML = html;
  f.style.left = Math.max(84, Math.min(innerWidth - 84, x)) + 'px';
  f.style.top = y + 'px';
  document.body.appendChild(f);
  try { if (AU && AU.play) AU.play((window.ASSETS && ASSETS.snd && ASSETS.snd.katana_unsheathe != null) ? 'katana_unsheathe' : 'quest_ready', { gain: 0.9 }); } catch (e) {}
  ev('world:quest:ready:' + id);
  return true;
}
function v640ReadyPop(id) {
  try { c2SqRefresh(); } catch (e2) {}
  if (v640ReadyDraw(id)) { W.v640ReadyQ = ''; return; }
  W.v640ReadyQ = id;
  if (W.v640ReadyArm) return;
  W.v640ReadyArm = 1;
  var n = 0, t = setInterval(function () {
    n++;
    if (v640ReadyDraw(W.v640ReadyQ)) { W.v640ReadyQ = ''; clearInterval(t); W.v640ReadyArm = 0; return; }
    if (!W.v640ReadyQ || n > 40) { clearInterval(t); W.v640ReadyArm = 0; }
  }, 200);
}

var c2FacWin0 = c2FacWin;
c2FacWin = function (id) {
  var s = typeof c2Sq === 'function' ? c2Sq(id) : null;
  if (!s || s.st === 9 || s.st === 3) return;
  s.st = 3; save();
  v640ReadyPop(id);
};
var c2FacAccept0 = c2FacAccept;
c2FacAccept = function (id) {
  if (id !== 'sq_c2_bat_2') return c2FacAccept0(id);
  var s = c2Sq(id); if (s.st !== 1) return;
  s.st = 2; save(); ev('world:c2:sq:start:' + id);
  scene(null, [['npc_courier', 'Two hustlers are standing on Bath Row, by the bathhouse. Beat them and the bath is public again.'], ['ryo', 'We don\u2019t pay a bath tax.']], function () {
    var S = c2S();
    if (S.f && S.f.t_alley_0 && S.f.t_alley_1) c2FacWin(id);
    else W.dlg = false;
  });
};
var c2BackX0 = c2BackX;
c2BackX = function (win, st) {
  c2BackX0(win, st);
  if (!(win && st && !st.escaped)) return;
  var keys = (st.ctx && st.ctx.dgks) || [];
  if (keys.indexOf('t_alley_0') >= 0 && keys.indexOf('t_alley_1') >= 0) {
    var s = c2Sq('sq_c2_bat_2');
    if (s && (s.st | 0) === 2) c2FacWin('sq_c2_bat_2');
  }
};
function v640Repair() {
  try {
    if (typeof c2Sq !== 'function' || typeof c2S !== 'function') return;
    var s = c2Sq('sq_c2_bat_2'), S = c2S();
    if (s && (s.st | 0) === 2 && S.f && S.f.t_alley_0 && S.f.t_alley_1) c2FacWin('sq_c2_bat_2');
    if (S.ck && S.ck.f && S.ck.f.ck6) { S.f.punk1 = 1; S.e.punkGone = 1; if (typeof c2QA === 'function' && c2QA() === CQ.scout && (c2QSt(CQ.scout) | 0) < 3) c2QStep(CQ.scout, 3); }
    if (!S.e.gymDescent && !v6590HuntArc() && (S.e.lossArc || S.e.trained || (SAVE.c2les && SAVE.c2les.sneak))) { S.e.gymDescent = 1; save(); } /* GGD-300: in the Hunting Ban arc lossArc is set at the clinic; the descent flag is set at "Not just for Sota" */
    if (SAVE.crewRep && (S.stand || ['arc', 'neo', 'bat', 'dep'].some(function (k) { return SAVE.crewRep[k] | 0; }))) { S.stand = S.stand || {}; ['arc', 'neo', 'bat', 'dep'].forEach(function (k) { if (!S.stand[k]) S.stand[k] = SAVE.crewRep[k] | 0; }); } /* NG+ Crew rep: Keep. A new Ch2 run has no standing yet, so seed it from the last run (it was only filled in when a standing already existed, i.e. never at the start) */
  } catch (e) {}
}
var load640 = load;
load = function () { var r = load640(); try { v640Repair(); } catch (e) {} return r; };

function v640LessonPast() {
  var S; try { S = c2S(); } catch (e) { return false; }
  if (!S || !S.e) return false;
  if (S.e.gymDescent) return true;
  if (v6590HuntArc()) return false; /* GGD-300 (Erik t1928u): the comeback track must not play before Ryo asks to train; the hunt arc sets gymDescent itself at "Not just for Sota" */
  return !!(S.e.lossArc || S.e.trained || (SAVE.c2les && SAVE.c2les.sneak));
}
/* GGD-300 (Erik t1928u-t1937u): the Hunting Ban arc, music. Wake 1 (Enforcer) = The Complex. From Gym Wake 2 (the block brawl) through the walk to Ban,
 * and again over Wake 3 (the three-day cot) = Heartbreaking (gym + the Kitsune-Ch\u016b\u014d streets). Ban's own fight keeps his boss theme (the battle engine).
 * "Not just for Sota" sets e.gymDescent and The Descent takes the gym from then on (v640LessonPast). */
function v6590HuntArc() { try { var e = c2S().e; return !!(e && e.huntOn && !e.hbDone && !e.gymDescent && !(SAVE.c2les && (SAVE.c2les.assist || SAVE.c2les.sneak))); } catch (x) { return false; } }
function v6590Sad() { try { if (!v6590HuntArc()) return false; var e = c2S().e; return !!(e.banL1 || (e.hbB | 0) === 2); } catch (x) { return false; } }
function v640MarkDescent() {
  var S = c2S();
  if (!S || !S.e || S.e.gymDescent || !v640LessonPast()) return !!(S && S.e && S.e.gymDescent);
  S.e.gymDescent = 1; save(); ev('world:music:gym:descent');
  return true;
}
function v640GymTrack() { return v640LessonPast() ? 'c2descent' : (v6590Sad() ? 'c2heartbreak' : 'c2complex'); }
var c2LessonOfferMus = c2LessonOffer;
c2LessonOffer = function (which) {
  if (which === 'sneak') { v640MarkDescent(); if (c2Room() === 'gym' && AU && AU.music) AU.music('c2descent'); }
  return c2LessonOfferMus(which);
};
var c2Go640 = c2Go;
c2Go = function (k, at) {
  c2Go640(k, at);
  var D = W.inside && INT[W.inside.id];
  if (D && D.c2 === 'gym' && AU && AU.music) { if (v640LessonPast()) v640MarkDescent(); var g = v640GymTrack(); AU.music(g); ev('world:music:' + g + ':gym'); return; }
  var bb = c2BossBase(); if (bb && AU && AU.music) { if (D && D.id === 'c2_nq_dclock' && typeof wTrack === 'function' && wTrack() === 'safe_room') { if (AU.st.want !== 'safe_room') AU.music('safe_room', { slow: 1 }); ev('world:music:safe_room:dclock'); return; } /* v6.7.2: Masa's Time clock safe room keeps safe_room.mp3 (the boss theme forced here overrode it) */ AU.music(bb); ev('world:music:' + bb + ':boss'); return; } /* v6.5.64: a rival boss's building plays his theme */
  if (D && (D.mus === 'c2complex' || D.mus === 'c2night') && AU && AU.music) { var ct = v6590Sad() ? 'c2heartbreak' : 'c2complex'; if (!(W.ch2IntroArc && ct === 'c2complex')) AU.music(ct); ev('world:music:' + ct + ':force'); }
};
/* v6.5.64: Ch2 boss building music. A building plays its boss's theme while he is a target: not your own gang's building,
   medallion not taken yet (solo = every building). Kager\u014d's roof always plays his. Shops and own-gang/sealed buildings keep the street track. */
var C2_BASE = { arcade: 'base_arcade', game: 'base_game', sento: 'base_sento', depot: 'base_depot', roof: 'base_roof' };
function c2BossBaseOf(D) { if (!D || D.dg !== 'c2') return null; var k = D.c2lm ? D.c2 : (D.c2 === 'sentoU' || D.c2 === 'sentoK') ? 'sento' : D.s2dep ? 'depot' : null;
  if (!k || !C2_BASE[k]) return null; if (k === 'roof') return C2_BASE.roof; var e = c2S().e || {};
  if (e['seal_' + k]) return null; if (e.run_fac && typeof C2S_FAC === 'object' && C2S_FAC[k] === e.run_fac) return null; return C2_BASE[k]; }
function c2BossBase() { try { return c2BossBaseOf(W.inside && INT[W.inside.id]); } catch (e) { return null; } }
var wTrackV640 = wTrack;
wTrack = function () {
  var D = W.inside && INT[W.inside.id];
  if (D && D.c2 === 'gym') return v640GymTrack();
  var bb = c2BossBase(); if (bb) return bb; /* v6.5.64 */
  var wt = wTrackV640(); if ((wt === 'c2complex' || wt === 'c2night') && v6590Sad()) return 'c2heartbreak'; /* GGD-300: the walk out of the gym to Ban */
  return wt;
};
/* v6.5.64: prying the medallion ends the boss theme on the spot (both medallion paths call c2sLocksSync right after setting it) */
var c2sLocksSyncMus = c2sLocksSync;
c2sLocksSync = function () { var r = c2sLocksSyncMus.apply(this, arguments); try { var D = W.inside && INT[W.inside.id]; if (D && D.dg === 'c2' && AU && AU.music) { var t = wTrack(); if (t === 'c2night') t = 'c2complex'; /* same as the c2Go force: c2night is not fetched */ if (t && AU.st.want !== t) { AU.music(t, { slow: 1 }); ev('world:music:' + t + ':seal'); } } } catch (e) {} return r; };
var sceneV640 = scene;
scene = function (id, pre, done, i) {
  if (!i && done) { var d0 = done; done = function () { W.v640SceneAt = performance.now(); return d0(); }; }
  return sceneV640(id, pre, done, i);
};
var c2GenjiMenu640 = c2GenjiMenu;
c2GenjiMenu = function () {
  if (W.v640SceneAt && performance.now() - W.v640SceneAt < 800) return c2GenjiMenu640();
  var S = c2Cyc();
  var line = C2_GENJI_IDLE[(S.gi = ((S.gi | 0) + 1)) % C2_GENJI_IDLE.length];
  scene(null, [['kurogane', line]], function () { c2GenjiMenu640(); });
};

var V640_IDLE = {
  npc_clerk: 'The arcade is open. The claw machines are mine. Talk to me when you want a job.',
  npc_attendant: 'Gate 3. The trains are running. I will say so when a job is actually here.',
  npc_courier: 'Oden\u2019s hot, tea\u2019s hotter. Stand by the stall a minute. Ask me when there is something to carry.',
  npc_ramen: 'Lanterns are lit at Tanuki. The strip is loud tonight. Mind your wallet.'
};
var V640_LINES = {
  sq_c2_arc_1: { offer: [['npc_clerk', 'Nails has my name on a fake debt slip. A blank one is in the back crate. Swap them.']], accept: [['aoi', 'The blank is in. Your name is off the list.']], turn: [['npc_clerk', 'He will not see my name tonight. Thank you.']] },
  sq_c2_arc_2: { offer: [['npc_clerk', 'He keeps children\u2019s names in the same book as the rent. Two Punk Brawlers are holding that page. Beat them.']], accept: [['ryo', 'Two punks. We are going.']], turn: [['npc_clerk', 'That page does not go back in his book.']] },
  sq_c2_arc_3: { offer: [['npc_clerk', 'He told my aunt her grandson owes money for looking. Looking is free. Walk her to the station gate.']], accept: [['aoi', 'She is through the gate.']], turn: [['npc_clerk', 'Thank you. He hates a missed toll.']] },
  sq_c2_arc_4: { offer: [['npc_clerk', 'Tonight\u2019s toll is chalked on the booth. Smudge the number. His own crew will argue.']], accept: [['ryo', 'The number is short. They will yell.']], turn: [['npc_clerk', 'Listen. They are already yelling.']] },
  sq_c2_arc_5: { offer: [['npc_clerk', 'Flip shakes people down. He does not sell children. Nails sold a child\u2019s debt last night. I can tell you the buyer\u2019s mark.']], accept: [['aoi', 'The mark is enough.']], turn: [['npc_clerk', 'Now you know what he did.']] },
  sq_c2_arc_6: { offer: [['npc_clerk', 'The crew is spooked. Nails still sits the booth. Our fence can sell you their jacket, and then they look past you.']], accept: [['aoi', 'We will buy it when we want that street quiet.']], turn: [['npc_clerk', 'The Sh\u014dtengai fence has the jacket.']] },
  sq_c2_neo_1: { offer: [['npc_attendant', 'A student cannot get home. Jin\u2019s floor took his train pass. I need it back.']], accept: [['npc_attendant', 'Please. I will hold the gate.']], turn: [['npc_attendant', 'I will hold the gate until you are back.']] },
  sq_c2_neo_2: { offer: [['npc_attendant', 'Behind the club. Two Syndicate Enforcers are holding the pass and calling it a continue fee. Beat them.']], accept: [['ryo', 'The pass comes back with us.']], turn: [['npc_attendant', 'That is his pass. The gate is open for him.']] },
  sq_c2_neo_3: { offer: [['npc_attendant', 'Jin told a kid that losers do not leave. He is still on the cabinet. Talk him down.']], accept: [['aoi', 'The kid is off the machine.']], turn: [['npc_attendant', 'Jin will hate that. Good.']] },
  sq_c2_neo_4: { offer: [['npc_attendant', 'They believe the high-score board. Put a rigged score on it and his lieutenants will fight each other.']], accept: [['aoi', 'His lieutenants are arguing.']], turn: [['npc_attendant', 'Good. Let them.']] },
  sq_c2_neo_5: { offer: [['npc_attendant', 'The crew is split. Jin still owns the floor. The fence can sell you a syndicate suit so the block looks past you.']], accept: [['ryo', 'Then the suits look the other way.']], turn: [['npc_attendant', 'Buy the suit if you want their block quiet.']] },
  sq_c2_bat_1: { offer: [['npc_courier', 'G\u014dda shut the bath. The elders are cold. Get blankets to them.']], accept: [['aoi', 'The blankets are out.']], turn: [['npc_courier', 'They will last the hour.']] },
  sq_c2_bat_2: { offer: [['npc_courier', 'Two hustlers are charging a bath tax at the mouth of Lantern Alley. Beat them.']], accept: [['ryo', 'We don\u2019t pay.']], turn: [['npc_courier', 'The mouth of the alley is clear.']] },
  sq_c2_bat_3: { offer: [['npc_courier', 'An old regular asked for one soak. G\u014dda turned the valve hotter on the people who asked.{p} {slow}That is the man, not the water.{/slow}']], accept: [['aoi', '{slow}On them.{/slow}']], turn: [['aoi', 'That is the man. Not the water.']] },
  sq_c2_bat_4: { offer: [['npc_courier', 'There is a private booking slate. Names and yen. No elders on it. Take it.']], accept: [['aoi', 'The slate is ours.']], turn: [['npc_courier', 'He cannot pretend the bath is public.']] },
  sq_c2_bat_5: { offer: [['npc_courier', 'Dr. Tsukikage can show you how his crew looks under lantern light. No trick. Just so you can spot them.']], accept: [['aoi', 'We will look.']], turn: [['npc_courier', 'Now you can tell them in a crowd.']] },
  sq_c2_bat_6: { offer: [['npc_courier', 'The alley is ready. The fence sells a downtown hoodie. Wear it and the hustlers let you walk.']], accept: [['ryo', 'Wear it and the alley walks past.']], turn: [['npc_courier', 'It is there when you want it.']] },
  sq_c2_dep_1: { offer: [['npc_ramen', 'A delivery kid owed nobody. Foreman Masa still took him on the night run. Start at the bridge.']], accept: [['aoi', 'We start at the bridge.']], turn: [['npc_ramen', 'Bring him home if he is still out there.']] },
  sq_c2_dep_2: { offer: [['npc_ramen', 'Two B\u014ds\u014dzoku are blocking the canal bridge. Beat them so people can walk.']], accept: [['ryo', 'We are on time.']], turn: [['npc_ramen', 'The bridge is walking again.']] },
  sq_c2_dep_3: { offer: [['npc_ramen', 'A loader says {slow}one of the crates cried{/slow} last week. Help him dump tonight\u2019s special manifest.']], accept: [['ryo', 'We dump a list. Not a person.']], turn: [['aoi', 'He talked. Masa will not like it.']] },
  sq_c2_dep_4: { offer: [['npc_ramen', 'Masa cannot ship what the manifest does not name. Lose that list.']], accept: [['ryo', 'The clipboard is in the canal.']], turn: [['npc_ramen', 'Good. Names should not ride that lift.']] },
  sq_c2_dep_5: { offer: [['npc_ramen', 'The crew is spooked. Masa still owns the dock. The fence sells a rider jacket so the bridge crew lets you pass.']], accept: [['aoi', 'The riders will not start a fight if we wear that.']], turn: [['npc_ramen', 'Buy it. The dock still belongs to Masa.']] }
};
Object.keys(V640_LINES).forEach(function (id) {
  var D = C2SQ[id], L = V640_LINES[id]; if (!D) return;
  if (L.offer) D.offer = L.offer; if (L.accept) D.accept = L.accept; if (L.turn) D.turn = L.turn;
});
var c2SqTalk640 = c2SqTalk;
c2SqTalk = function (id) {
  var D = C2SQ[id], s = c2Sq(id);
  if (D && s && (s.st | 0) === 0) { scene(null, [[D.who, V640_IDLE[D.who] || 'Nothing for you right now.']]); return; }
  return c2SqTalk640(id);
};
c2SqMark = function (npc) { var id = c2SqFor(npc); if (!id) return ''; var s = c2Sq(id); return (s.st === 1 || s.st === 3) ? '!' : ''; };
var c2SqDetail640 = c2SqDetail;
c2SqDetail = function (id, o) {
  var r = c2SqDetail640(id, o), D = C2SQ[id], s = D && c2Sq(id);
  if (D && s && r) r.steps = (D.steps || []).map(function (lab, i) { return [lab, (s.st | 0) === 9 || ((s.st | 0) >= 3 && i === 0)]; });
  if (r && (id === 'cq2_dig' || id === 'cq2_call')) r.giver = 'Genji Kurogane - Kurogane Boxing Gym';
  return r;
};
c2SqPaint = function () {
  Object.keys(W.c2cit || {}).forEach(function (npc) {
    var sp = W.c2cit[npc]; if (!sp || !sp.el) return;
    var id = c2SqFor(npc), s = id ? c2Sq(id) : null, k = c2SqMark(npc), m = sp.el.querySelector('.qmark');
    if (!k) { if (m) m.remove(); return; }
    if (!m) { m = document.createElement('i'); m.className = 'qmark sqw'; sp.el.appendChild(m); }
    m.textContent = k; m.style.color = s && s.st === 3 ? '#7ecfc6' : '#fff'; m.classList.toggle('ready', !!(s && s.st === 3));
  });
};

function v640SideNames() {
  var names = {};
  if (typeof SQ_IDS !== 'undefined') SQ_IDS.forEach(function (id) { if (SQDEF[id]) names[SQDEF[id].n] = 1; });
  if (typeof C2SQ !== 'undefined') Object.keys(C2SQ).forEach(function (id) { if (C2SQ[id] && C2SQ[id].n) names[C2SQ[id].n] = 1; });
  return names;
}
function v640Rows(done) {
  if (typeof sqMigrate === 'function') sqMigrate();
  var rows = [], seen = {};
  function add(row) { if (!row || !row.id || seen[row.id]) return; seen[row.id] = 1; rows.push(row); }
  if (typeof SQ_IDS !== 'undefined' && typeof sqState === 'function') SQ_IDS.forEach(function (id) {
    var D = SQDEF[id], st = sqState(id).st | 0;
    if (done) { if (st === 9) add({ id: id, kind: 'side', n: D.n }); return; }
    if (st === 2 || st === 3) add({ id: id, kind: 'side', n: D.n, ready: st === 3 });
  });
  if (typeof C2SQ !== 'undefined' && typeof c2Sq === 'function') Object.keys(C2SQ).forEach(function (id) {
    var D = C2SQ[id]; if (!D) return; var st = c2Sq(id).st | 0;
    if (done) { if (st === 9) add({ id: id, kind: 'side', n: D.n }); return; }
    if (st === 2 || st === 3) add({ id: id, kind: 'side', n: D.n, ready: st === 3 });
  });
  if (!done && typeof qCur === 'function') { var q = qCur(); if (q && q.d && ((SAVE.qs && SAVE.qs[q.id]) | 0) !== 9) { rows.unshift({ id: q.id, kind: 'main', n: q.d.n }); seen[q.id] = 1; } }
  if (done && typeof doneStoryRows === 'function') doneStoryRows().forEach(function (r) { add(r); });
  if (done) {
    var sideN = v640SideNames();
    (SAVE.journalLog || []).forEach(function (n) { if (sideN[n] || rows.some(function (r) { return r.n === n; })) return; rows.push({ id: 'log:' + n, kind: 'main', n: n }); });
  }
  return rows;
}
/* GGD-415: one possessive helper for every runtime-built name (Nails\u2019, never Nails\u2019s). */
function c2Poss(n) { n = String(n == null ? '' : n); return n + (/s$/i.test(n) ? '\u2019' : '\u2019s'); }
/* GGD-415: the single giver table for every Chapter 2 quest (the Journal 'From:' line). No catch-all: a new cq2 quest gets its own row here
 * and in tools/quest_menu_check/registry.json (giver_ok), or quest_menu_check fails it. */
var C2Q_GENJI = 'Genji Kurogane - Kurogane Boxing Gym', C2Q_RA = 'Ryo and Aoi \u2014 after the map talk';
var C2Q_GIVER = {
  cq2_scout: 'Dr. Sumire Tsukikage - Tsukikage Herbal Apothecary', cq2_arrive: 'Yuki - Hayase Wardens',
  cq2_hq: C2Q_GENJI, cq2_dig: C2Q_GENJI, cq2_call: C2Q_GENJI, cq2_turf: C2Q_GENJI,
  cq2_word: C2Q_GENJI, cq2_fifth: C2Q_GENJI, cq2_hunt: C2Q_GENJI,
  cq2_locks: C2Q_RA, cq2_ask: C2Q_RA, cq2_clash: C2Q_RA,
  cq2_n_meet: 'Flip', cq2_n_tin: 'Nails, through Flip', cq2_n_look: 'Flip, for Nails',
  cq2_nq_west: 'Flip, for Nails', cq2_nq_cold: 'Flip, for Nails', cq2_nq_paint: 'Ms. Kanda, Kitsune Hotel', cq2_nq_door: 'a Hustler with a spray can', cq2_nq_seal: 'Kaneda, G\u014dda\u2019s door man',
  cq2_s2_waga: 'Flip, for Nails', cq2_s2_runs: 'Flip, for Nails', cq2_s2_boat: 'the last runner, or Flip', cq2_s2_gar: 'Sada, at the quay garage', cq2_s2_depot: 'Masa, at the yard gate', cq2_s2_jin: 'Tetsuo, at Ramen Kitsuneya',
  cq2_tk_dep: 'Flip, for Nails', cq2_tk_syn: 'Flip, for Nails', cq2_tk_toll: 'Nails\u2019 Punks',
  cq2_ca_lesson: 'Nails, at the Ginko Arcade', cq2_ca_casino: 'Ryo and Aoi \u2014 after the night at the Ginko Arcade', cq2_ca_heist: 'Ryo and Aoi \u2014 after the night at the Ginko Arcade',
  cq2_j_meet: 'Chip, for Jin', cq2_j_cup: 'Jin, at the Neon Game Center', cq2_j_table: 'Jin, at the Neon Game Center', cq2_j_goda: 'Jin, at the Neon Game Center', cq2_j_bath: 'Jin, at the Neon Game Center', cq2_j_report: 'Jin, at the Neon Game Center',
  cq2_onestop: 'Aoi Hayase'
};
function v640From(id, fallback, place) {
  if (C2Q_GIVER[id]) return C2Q_GIVER[id];
  return fallback || '';
}
/* GGD-415: the S2 phase quests (Wagashi Row, Night Runs .. Jin) share ONE c2QT hook; each module registers its target function (last registered wins first). */
/* GGD-415: Show on map (Journal) for a quest whose target is outside this room opens the town map with that quest's ping, not the room's floor plan. */
function c2PlanOk() { try { if (W.phFrom !== 'journal' || !SAVE.qTrack || typeof c2QuestView !== 'function') return true; var t = c2QuestView(SAVE.qTrack).target; if (!t) return true;
  var rm = typeof c2Room === 'function' ? c2Room() : 'town'; return (t.c2 || t.room || 'town') === rm; } catch (e) { return true; } }
function c2S2Hook(fn) { var H = c2S2Hook.h; if (!H) { H = c2S2Hook.h = []; var q0 = c2QT;
    c2QT = function () { for (var i = H.length - 1; i >= 0; i--) { try { var t = H[i](); if (t) return t; } catch (e) {} } return q0.apply(this, arguments); }; }
  H.push(fn); }
phJournal = function () {
  var tab = W.jtab === 'done' ? 'done' : 'progress', track = v640TrackId();
  var h = '<p class="jnote">Accepted quests only</p><div class="ph-tabs" role="tablist"><button type="button" data-a="jtab" data-s="progress"' + (tab === 'progress' ? ' class="on"' : '') + '>In progress</button><button type="button" data-a="jtab" data-s="done"' + (tab === 'done' ? ' class="on"' : '') + '>Completed</button></div>';
  var rows = v640Rows(tab === 'done');
  if (!rows.length) h += '<p class="dim">' + (tab === 'done' ? 'No completed quests yet.' : 'No accepted quests yet.') + '</p>';
  rows.sort(function (a, b) { if (a.id === track) return -1; if (b.id === track) return 1; return 0; });
  rows.forEach(function (r) {
    if (String(r.id).indexOf('log:') === 0) { h += '<article class="jcard done"><h2>' + phEsc(r.n) + '</h2><p>Completed</p></article>'; return; }
    var o = typeof questDetail === 'function' ? (questDetail(r.id) || {}) : {};
    var w = v640Who(r.id), place = String(w.loc || o.loc || '').replace(/\s*·\s*he will call\.?/ig, '').trim();
    var from = v640From(r.id, w.name ? (w.name + ' - ' + place) : (o.giver || ''), place);
    var steps = [], seen = {};
    (o.steps || []).forEach(function (s) { var k = String(s && s[0] || '').replace(/\s+/g, ' ').trim(); if (!k || seen[k]) return; seen[k] = 1; steps.push(s); });
    var step = ''; steps.some(function (s) { if (!s[1]) { step = s[0]; return true; } return false; });
    var ready = !!(r.ready || (o.status === 'ready'));
    var mine = r.id === track;
    var c2c = /^cq2_/.test(String(r.id)); /* GGD-415: Ch2 cards always carry their quest id and a status badge */
    h += '<article class="jcard' + (mine ? ' tracked' : '') + (ready ? ' ready' : '') + '"' + (c2c ? ' data-q="' + phEsc(r.id) + '"' : '') + '><div class="badges"><span class="badge">' + (r.kind === 'main' ? 'Main' : 'Side') + '</span>' + (ready ? '<span class="badge turn">' + (c2c ? 'Ready' : 'Ready to turn in') + '</span>' : (c2c && tab !== 'done' ? '<span class="badge turn">In progress</span>' : '')) + (mine ? '<span class="badge track">Tracked</span>' : '') + '</div>';
    h += '<h2>' + phEsc(o.n || r.n) + '</h2>';
    if (from) h += '<p class="from">From: ' + phEsc(from) + '</p>';
    if (tab !== 'done') {
      if (steps.length > 1) h += '<ul class="chk">' + steps.map(function (s) { return '<li class="' + (s[1] ? 'ok' : 'now') + '">' + phEsc(s[0]) + '</li>'; }).join('') + '</ul>';
      else h += '<p class="dim">NEXT OBJECTIVE</p><p class="obj">' + phEsc((steps[0] && steps[0][0]) || step || o.prog || '') + '</p>';
      if (!mine) h += '<button type="button" class="ph-cta" data-a="track" data-q="' + r.id + '">Track</button>';
      h += '<button type="button" class="ph-cta" data-a="showmap" data-q="' + r.id + '">Show on map</button>';
    } else h += '<p>Completed</p>';
    h += '</article>';
  });
  if (tab !== 'done' && v640Cleared()) h += '<button type="button" class="ph-go" data-a="ngplus">New Game Plus</button>';
  return h;
};

