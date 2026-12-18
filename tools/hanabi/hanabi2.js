/* @@HANABI2_BEGIN (tools/hanabi/hanabi2.js, Ernest t4455u, Dec 17 2026): Ryo's Hanabi Shot ANIMATION redrawn (gameplay untouched: OPN.HAN range 240 /
 * Grand Finale 300, 10 carried Spirit, 8 s rest, the wave starts at 80% and can't Guard that round, Finale burn 2x3 + lead-man stun all stay in opnFire / the
 * battle side). The old one read like a Spirit Gun / Shotgun (pointed jab, cone of tracers); this one is a ground fire wave after Kyo Kusanagi's Yami Barai
 * (KOF), drawn from scratch on the approved rig (tools/ryoaoi/poses_hb.js, bake job hbs, world/ryo_hbs.webp + of_ryo_<outfit>_hbs.webp):
 *   1 snap into a low stance, rear fist drawn back, flame crawls up the forearm   2 a short slow-motion beat with a slight dim, then the fist scrapes the ground
 *   3 a low, fast crescent of fire skims the street (scorch trail) and forks, one tongue per man   4 every fork lands at the same moment: hit-stop, push-in,
 *   shake, a firework spark burst on each chest; each man reacts his own way (staggered back / buckles and pitches forward / spun round) and falls in one
 *   continuous motion that follows the hit, landing flat   5 Ryo blows the smoke off his knuckles; the battle starts. About 1.7 s.
 * Rules (docs/AMBUSH_SCRIPT.md "Gang openers"): Ryo exactly his in-game size; enemies react to the hit and land flat; no fades, warm flashes <= 0.28 alpha,
 * never white; no name card; non-lethal; no finger-pointing, beam or buckshot. Low tier (FFF_TIER.lo): FX canvas at DPR 1, half the flame tongues / sparks,
 * no scorch-trail embers, no smoke wisps after the first three (listed in tools/hanabi/NOTES.md). */
(function () { try {
  if (typeof opnHanabi !== 'function' || typeof OPN === 'undefined') return;
  var TOK = 'hb4', OFK = ['hoodie', 'rider', 'suit', 'sukajan', 'yankii', 'yankiil', 'yankiis', 'kitsune', 'yuhappi', 'nightrun'], CH3 = ['peacoat', 'oilskin', 'mariner']; /* no Ch3 outfit art: those wear the uniform sheet for this move */
  function u(k) { return 'world/' + k + '.webp?v=' + TOK; }
  IMG.ryo_hbs = u('ryo_hbs'); OFK.forEach(function (k) { IMG['of_ryo_' + k + '_hbs'] = u('of_ryo_' + k + '_hbs'); }); CH3.forEach(function (k) { IMG['of_ryo_' + k + '_hbs'] = IMG.ryo_hbs; });
  /* drawn reaction sheets for the crew the openers can hit (tools/hanabi/react.html, baked by react_bake.py): 5 x 3 cells of 320 x 272, rows stagger / buckle / spin,
   * all facing left (mirrored for a man left of the attacker); per frame [anchor x of his feet, shadow x0, x1] in cell px. Ids without a sheet keep the old hurt-frame reactions. */
  var HBR = /*@@HBR_META*/{"c2_bosoK1":[[122,91,186],[115,88,208],[121,57,263],[92,48,273],[52,48,275],[212,172,237],[183,152,240],[194,93,249],[215,68,253],[274,40,264],[156,104,205],[157,98,190],[158,115,211],[99,70,244],[50,43,269],[93,92,201],[98,97,189],[63,56,264],[54,47,273],[50,44,272]],"c2_bosoK2":[[122,92,186],[116,88,208],[121,58,262],[93,49,273],[53,48,274],[215,176,233],[183,158,239],[194,92,249],[215,68,253],[272,42,269],[157,104,201],[158,120,192],[158,114,200],[100,70,247],[52,45,269],[94,91,202],[99,106,189],[65,57,264],[56,48,273],[52,46,272]],"c2_hustlerY":[[122,92,184],[115,89,206],[122,59,262],[92,48,273],[51,47,276],[217,178,234],[185,159,240],[196,91,250],[218,67,254],[272,42,236],[156,105,200],[158,121,190],[158,115,198],[100,71,245],[52,45,273],[94,92,202],[99,107,191],[65,58,267],[53,46,274],[52,46,275]],"c2_punkY1":[[122,91,186],[116,87,209],[122,57,263],[90,46,277],[46,42,281],[221,177,248],[193,161,249],[205,97,259],[225,59,262],[275,39,104],[156,104,211],[161,96,197],[158,115,217],[100,71,241],[46,39,282],[93,82,208],[97,96,219],[61,54,273],[48,41,279],[44,38,283]],"c2_punkY2":[[120,90,182],[114,84,203],[119,57,263],[92,49,271],[55,52,273],[212,171,230],[182,155,237],[193,91,246],[213,73,250],[268,45,268],[157,103,202],[158,117,196],[158,112,204],[99,67,254],[56,48,271],[96,93,202],[100,104,192],[68,63,265],[57,49,271],[55,48,273]],"c2_punkY3":[[121,90,183],[117,84,208],[122,59,262],[91,48,274],[50,48,278],[211,172,242],[187,155,242],[197,90,251],[218,65,255],[272,42,242],[156,105,220],[166,90,206],[157,114,225],[101,72,243],[52,45,276],[94,88,202],[99,97,196],[64,61,269],[52,45,276],[50,44,277]],"c2_suitN1":[[125,97,187],[116,94,208],[124,62,257],[94,50,271],[56,52,270],[210,174,227],[180,149,236],[190,91,244],[211,74,248],[270,46,268],[153,102,195],[157,121,188],[157,115,193],[100,71,249],[55,49,267],[96,104,202],[101,112,199],[68,60,260],[58,51,269],[55,50,269]],"c2_suitN2":[[126,97,188],[117,96,208],[126,63,257],[98,54,267],[58,53,268],[207,170,223],[176,151,231],[189,91,242],[211,82,247],[269,45,270],[153,103,196],[158,123,188],[158,117,194],[101,73,246],[55,49,262],[97,107,203],[101,112,204],[68,59,256],[61,54,267],[55,50,265]]}/*@@HBR_META_END*/; Object.keys(HBR).forEach(function (b) { IMG['hbr_' + b] = u('hbr_' + b); });
  if (typeof OF_SH !== 'undefined' && OF_SH.indexOf('hbs') < 0) OF_SH.push('hbs');
  /* per-frame cell px (384 x 320 cells) of his throwing fist / elbow / head, from the bake (SOLOJ['RYO:hbs']) */
  var AN = [[[142.4, 218.1], [132.1, 186.7], [158.7, 140.6]], [[130.5, 238.8], [144.3, 208.7], [189.7, 172.8]], [[241.4, 299.1], [211.3, 285.2], [218.1, 234.1]], [[220.6, 161.8], [189.2, 172.1], [160.4, 146.7]], [[127.4, 105.5], [129, 138.5], [94.9, 150.2]], [[139.1, 103.6], [140, 136.7], [108.3, 141.1]], [[186.3, 130.5], [172.7, 160.7], [139.9, 130.6]], [[175.2, 132.4], [172.2, 165.4], [151.9, 128]], [[170.3, 129.9], [170.8, 163], [146.7, 127.7]], [[153.1, 212.4], [138.2, 182.9], [153.6, 130.3]]];
  var HB = root.FFF_HB2 = { AN: AN, GY: 308, on: 0,
    /* ms from the start: Ryo's frames [frame, at]; the wave leaves at REL and lands DUR later; hit-stop STOP; reactions run REACT then the fall FALL */
    SEQ: [[0, 0], [1, 110], [2, 350], [3, 410], [4, 480], [5, 610], [6, 820], [7, 960], [8, 1080], [9, 1430]], DIM: [110, 350, 0.2], SLOW: 0.35, REL: 405, DUR: 250, STOP: 90, END: 1700,
    FL: { a: 0.26, r: 46, t: 0.18 }, CAM: [[350, 1.16, 300], [670, 1.27, 80], [1260, 1, 420]], SHAKE: { px: 3.4, ms: 240 } }; /* push-in keys [ms, zoom, ease ms]: creep in with the wave, snap on the hit, back out before the battle cuts in */
  var FIRE = ['200,54,26', '255,138,30', '255,224,138'], SPK = ['255,236,170', '255,196,90', '255,150,50', '232,70,40'];
  function lo() { return !!(root.FFF_TIER && root.FFF_TIER.lo); }
  function now() { return performance.now(); }
  function pre() { var s = IMG.ryo_hbs; if (!s || HB.pre === s) return; HB.pre = s; try { var im = new Image(); im.decoding = 'async'; im.src = s; if (im.decode) im.decode().catch(function () {}); HB.img = im; } catch (e) {} }
  /* keep the old builder's call site warm: opnPick calls opnHbSheet when Hanabi is owned -> preload the painted sheet instead */
  var hbs0 = opnHbSheet; opnHbSheet = function () { pre(); OPN_HB.src = IMG.ryo_amb; OPN_HB.url = IMG.ryo_hbs; OPN_HB.busy = null; return IMG.ryo_hbs; };
  if (typeof ofApply === 'function') { var ofa = ofApply; ofApply = function () { var r = ofa.apply(this, arguments); try { if (HB.pre) { HB.pre = null; pre(); } } catch (e) {} return r; }; }
  /* ---------- Ryo's pose on the painted sheet (5 x 2, the ambush box) ---------- */
  function pose(r, flip) { var c = document.createElement('i'); c.className = 'wamb opnp hbp'; c.style.backgroundImage = 'url(' + IMG.ryo_hbs + ')'; c.style.backgroundSize = '500% 200%';
    var a = r.amb = { row: 0, fr: 0, flip: flip, n: 5, sh: 'hbs', el: c, vert: false, hit: 9, opn: 1, map: null, bi: r.el.style.backgroundImage };
    r.el.appendChild(c); r.el.style.backgroundImage = 'none'; r.el.classList.add('ambing'); r.el.dataset.amb = 'ryo:hbs'; return a; }
  function fr(r, i) { var a = r.amb; if (!a || a.sh !== 'hbs') return; a.row = i >= 5 ? 1 : 0; a.fr = i % 5; HB.f = i; place(r, 0); r.el.dataset.afr = 'hbs:' + i; }
  function pt(r, f, j, flip) { var p = AN[f][j]; return opnFramePt(r, p[0], p[1], flip); }
  function ground(r, flip, fx) { return opnFramePt(r, fx, HB.GY, flip); }
  /* ---------- FX canvas inside #wv (so the push-in carries it with the world) ---------- */
  function fxStart() { var wv = document.getElementById('wv'), host = document.getElementById('world'); if (!wv || !host) return null;
    var dpr = lo() ? 1 : Math.min(2, root.devicePixelRatio || 1), vw = W.vw || host.clientWidth || 390, vh = W.vh || host.clientHeight || 844, c = document.createElement('canvas');
    c.className = 'hbfx'; c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr); c.style.cssText = 'position:absolute;left:0;top:0;width:' + vw + 'px;height:' + vh + 'px;pointer-events:none;z-index:6'; wv.appendChild(c);
    var X = HB.X = { c: c, g: c.getContext('2d'), dpr: dpr, on: 1, last: 0, ts: 1, frz: 0, dim: 0, dimTo: 0, arm: null, waves: [], p: [], sc: [], pools: [], cols: [], smoke: [], lo: lo() };
    (function tick(ts) { if (!X.on) return; var rd = X.last ? Math.min(0.05, (ts - X.last) / 1000) : 0.016; X.last = ts; var dt = rd; if (X.frz > 0) { X.frz -= rd; dt = 0; } var p0 = root.__hbprof ? performance.now() : 0; step(X, dt * X.ts, rd); if (p0) root.__hbprof.push(performance.now() - p0); /* perf_hb.py: FX draw cost per frame */ root.requestAnimationFrame(tick); })(0);
    return X; }
  function fxStop() { var X = HB.X; if (!X) return; X.on = 0; X.p.length = X.waves.length = X.sc.length = X.pools.length = X.cols.length = X.smoke.length = 0; if (X.c.parentNode) X.c.remove(); X.c.width = X.c.height = 0; HB.X = null; }
  function flame(g, x, y, h, w, ph, a) { /* one tongue: dark red rim, orange body, gold core (Ryo's flame colours, as the medallion flame) */
    for (var i = 0; i < 3; i++) { var f = [1, 0.72, 0.42][i], hh = h * f * (0.88 + 0.12 * Math.sin(ph * 1.7 + i)), ww = w * f, sw = Math.sin(ph) * ww * 0.35;
      g.beginPath(); g.moveTo(x + sw, y - hh); g.bezierCurveTo(x + ww, y - hh * 0.45, x + ww * 0.9, y + ww * 0.1, x, y + ww * 0.15); g.bezierCurveTo(x - ww * 0.9, y + ww * 0.1, x - ww, y - hh * 0.45, x + sw, y - hh);
      g.fillStyle = 'rgba(' + FIRE[i] + ',' + (a * [0.9, 0.95, 1][i]).toFixed(3) + ')'; g.fill(); } }
  function step(X, dt, rd) { var g = X.g, S = (W.S || 1) * X.dpr, cx = W.cam.x, cy = W.cam.y, t = now() / 1000; function sx(x) { return (x - cx) * S; } function sy(y) { return (y - cy) * S; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, X.c.width, X.c.height);
    /* the slow-motion beat's dim: a quick step down and back (never a fade to black), <= 0.2 */
    X.dim += (X.dimTo - X.dim) * Math.min(1, rd * 18); if (X.dim > 0.004) { g.fillStyle = 'rgba(16,8,24,' + X.dim.toFixed(3) + ')'; g.fillRect(0, 0, X.c.width, X.c.height); }
    /* scorch marks along the path (stay until the battle cuts in) */
    for (var i = 0; i < X.sc.length; i++) { var s = X.sc[i]; g.fillStyle = 'rgba(30,18,12,' + Math.min(0.6, 0.42 * s.a).toFixed(3) + ')'; g.beginPath(); g.ellipse(sx(s.x), sy(s.y), s.rx * S, s.ry * S, 0, 0, 6.283); g.fill(); }
    g.globalCompositeOperation = 'lighter';
    /* forearm flame: tongues crawl from the fist up to the elbow */
    var A = X.arm; if (A) { A.t += dt; var P = A.get(); if (P) { var k = Math.min(1, A.t / A.dur), n = X.lo ? 4 : 7; var gw = g.createRadialGradient(sx(P[0][0]), sy(P[0][1]), 0, sx(P[0][0]), sy(P[0][1]), 22 * S); gw.addColorStop(0, 'rgba(255,190,100,' + (0.38 * Math.min(1, k * 2)).toFixed(3) + ')'); gw.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gw; g.beginPath(); g.arc(sx(P[0][0]), sy(P[0][1]), 22 * S, 0, 6.283); g.fill();
        for (var j = 0; j < n; j++) { var uu = j / (n - 1); if (uu > k) break; var x = P[0][0] + (P[1][0] - P[0][0]) * uu, y = P[0][1] + (P[1][1] - P[0][1]) * uu; flame(g, sx(x), sy(y), (11 - 4 * uu) * S * (A.big || 1), 3.4 * S, t * 22 + j * 1.9, 0.95); } } }
    /* the ground wave: trunk then one tongue per man */
    X.waves = X.waves.filter(function (V) { V.t += dt; var k = V.t / V.dur; if (k >= 1.0 && !V.hit) { V.hit = 1; if (V.onHit) V.onHit(); } if (k >= 1.12) return false; var kk = Math.min(1, k);
      var heads = []; if (kk < V.split) { var u = kk / V.split; heads.push([V.x0 + (V.fx - V.x0) * u, V.y0 + (V.fy - V.y0) * u, V.fx - V.x0, V.fy - V.y0, 1]); }
      else { var u2 = (kk - V.split) / (1 - V.split); V.to.forEach(function (T) { heads.push([V.fx + (T[0] - V.fx) * u2, V.fy + (T[1] - V.fy) * u2, T[0] - V.fx, T[1] - V.fy, 0.8]); }); }
      heads.forEach(function (h) { var L = Math.hypot(h[2], h[3]) || 1, dx = h[2] / L, dy = h[3] / L, nx = -dy, ny = dx, sz = h[4] * V.big;
        if (k < 1) { var last = V.ls[heads.length + '_' + Math.round(h[0] / 6) + '_' + Math.round(h[1] / 6)]; if (!last) { V.ls[heads.length + '_' + Math.round(h[0] / 6) + '_' + Math.round(h[1] / 6)] = 1; X.sc.push({ x: h[0], y: h[1], rx: 9 * sz, ry: 3 * sz, a: 1.3 }); } }
        /* the crescent: tongues across the head, the outer ones trailing behind it */
        var m = X.lo ? 5 : 9, a = k < 1 ? 1 : Math.max(0, 1 - (k - 1) / 0.12);
        /* the trail: a low burning band on the street behind the head, with licks of fire left in it */
        var tl = 58 * sz, tg = g.createLinearGradient(sx(h[0] - dx * tl), sy(h[1] - dy * tl), sx(h[0]), sy(h[1])); tg.addColorStop(0, 'rgba(200,54,26,0)'); tg.addColorStop(0.7, 'rgba(255,120,36,' + (0.55 * a).toFixed(3) + ')'); tg.addColorStop(1, 'rgba(255,200,110,' + (0.8 * a).toFixed(3) + ')'); g.strokeStyle = tg; g.lineCap = 'round'; g.lineWidth = 7 * sz * S; g.beginPath(); g.moveTo(sx(h[0] - dx * tl), sy(h[1] - dy * tl)); g.lineTo(sx(h[0]), sy(h[1])); g.stroke();
        for (var q2 = 1, nq = X.lo ? 2 : 4; q2 <= nq; q2++) { var bk = q2 * 12 * sz; flame(g, sx(h[0] - dx * bk), sy(h[1] - dy * bk), (24 - 4.5 * q2) * sz * S, (4.2 - 0.5 * q2) * sz * S, t * 26 + q2 * 2.1, a * (1 - q2 * 0.16)); }
        /* the crescent head: horns swept back, tallest in the middle */
        for (var q = 0; q < m; q++) { var v = q / (m - 1) * 2 - 1, back = (v * v) * 16 * sz, px = h[0] + nx * v * 18 * sz - dx * back, py = h[1] + ny * v * 6 * sz - dy * back * 0.5; flame(g, sx(px), sy(py), (36 - 16 * v * v) * sz * S, (5.6 - 1.6 * v * v) * sz * S, t * 30 + q * 1.3, a); }
        var gr = g.createRadialGradient(sx(h[0]), sy(h[1] - 6), 0, sx(h[0]), sy(h[1] - 6), 26 * sz * S); gr.addColorStop(0, 'rgba(255,170,70,' + (0.35 * a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,100,30,0)'); g.fillStyle = gr; g.beginPath(); g.arc(sx(h[0]), sy(h[1] - 6), 26 * sz * S, 0, 6.283); g.fill();
        if (!X.lo && k < 1 && Math.random() < 0.9) X.p.push({ x: h[0] - dx * 6, y: h[1] - 4, vx: -dx * 40 + (Math.random() - 0.5) * 60, vy: -60 - Math.random() * 80, l: 0.3, l0: 0.3, c: SPK[(Math.random() * 3) | 0], s: 1.2, gr: 140 }); });
      return true; });
    /* fire columns where a fork lands (under each man) */
    X.cols = X.cols.filter(function (C) { C.t += dt; var k = C.t / C.dur; if (k >= 1) return false; var h = (k < 0.35 ? k / 0.35 : 1 - (k - 0.35) / 0.65) * 30 * C.big, n = X.lo ? 3 : 5; for (var q = 0; q < n; q++) { var v = q / (n - 1) * 2 - 1; flame(g, sx(C.x + v * 9 * C.big), sy(C.y), h * (1 - 0.35 * v * v) * S, 4 * C.big * S, t * 28 + q, 1); } return true; });
    /* warm pools on each chest at the hit (<= 0.28, never white) */
    X.pools = X.pools.filter(function (Pq) { Pq.t += rd; var k = Pq.t / HB.FL.t; if (k >= 1) return false; var a = HB.FL.a * (1 - k), R = HB.FL.r * S, x = sx(Pq.x), y = sy(Pq.y), gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(255,140,56,' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(230,90,30,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 6.283); g.fill(); return true; });
    /* sparks (firework burst + scrape + embers): a streak along the velocity */
    X.p = X.p.filter(function (p) { p.l -= dt; if (p.l <= 0) return false; p.vy += (p.gr || 0) * dt; p.vx *= Math.pow(0.2, dt); p.vy *= Math.pow(0.35, dt); p.x += p.vx * dt; p.y += p.vy * dt; var a = Math.min(1, p.l / p.l0 * 1.4);
      g.strokeStyle = 'rgba(' + p.c + ',' + a.toFixed(3) + ')'; g.lineWidth = p.s * X.dpr; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx(p.x), sy(p.y)); g.lineTo(sx(p.x - p.vx * 0.035), sy(p.y - p.vy * 0.035)); g.stroke(); return true; });
    g.globalCompositeOperation = 'source-over';
    /* smoke off the knuckles: soft warm-grey wisps that rise and spread */
    X.smoke = X.smoke.filter(function (m) { m.t += dt; var k = m.t / m.dur; if (k >= 1) return false; if (k <= 0) return true; var r = (2 + 7 * k) * S, a = 0.32 * (1 - k) * Math.min(1, k * 6); g.fillStyle = 'rgba(196,186,176,' + a.toFixed(3) + ')'; g.beginPath(); g.arc(sx(m.x + m.vx * m.t + Math.sin(m.t * 9 + m.ph) * 2), sy(m.y - 26 * m.t), r, 0, 6.283); g.fill(); return true; }); }
  function burst(X, x, y, big) { var n = Math.round((X.lo ? 16 : 32) * big); for (var i = 0; i < n; i++) { var a = i / n * 6.283 + (Math.random() - 0.5) * 0.2, v = (150 + Math.random() * 90) * big, l = 0.28 + Math.random() * 0.14; /* bigger, longer chest burst so it reads at phone size (Ernest's review) */
      X.p.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 30, l: l, l0: l, c: SPK[i % 4], s: 2.1 + Math.random() * 1.0, gr: 200 }); }
    if (!X.lo) for (var j = 0; j < 5 * big; j++) { var b = Math.random() * 6.283, w = 40 + Math.random() * 50; X.p.push({ x: x, y: y, vx: Math.cos(b) * w, vy: Math.sin(b) * w, l: 0.4, l0: 0.4, c: '255,244,214', s: 1, gr: 120 }); } /* glitter, warm (never pure white) */ }
  /* ---------- camera: push-in + shake on #wv (the FX canvas rides with it). One writer: zoom keys (ease-out) x a decaying shake ---------- */
  function camInit(midX, midY, z0, gl) { /* gl {eff, ms}: glide from the previous framing (camEff) instead of snapping */ var wv = document.getElementById('wv'); if (!wv) return null; var vw0 = W.vw || 390, vh0 = W.vh || 844, C = HB.C = { wv: wv, push: typeof ambStingOK !== 'function' || ambStingOK(), shk: !(typeof ST !== 'undefined' && ST.set && ST.set.shake === 'off'), z: z0 || 1, z0: z0 || 1, z1: z0 || 1, t0: 0, ms: 1, /* z0: start already pushed in (a hard cut) */ sA: 0, sT0: 0, sMs: 1, on: 1, gl: gl && gl.eff ? { eff: gl.eff, ms: gl.ms || 300 } : null };
    var r0 = wv.getBoundingClientRect(), o = [(midX - W.cam.x) * (W.S || 1), (midY - W.cam.y) * (W.S || 1)]; if (C.push) wv.style.transformOrigin = o[0].toFixed(1) + 'px ' + o[1].toFixed(1) + 'px'; C.cx = vw0 / 2 - o[0]; C.cy = vh0 * 0.5 - o[1]; C.ox = o[0]; C.oy = o[1]; /* the push also brings the pair toward the middle of the screen */
    (function f() { if (HB.C !== C || !C.on) return; var t = now(), u = Math.min(1, (t - C.t0) / C.ms), e = 1 - Math.pow(1 - u, 3); C.z = C.z0 + (C.z1 - C.z0) * e;
      var se = t - C.sT0, s = C.shk && se < C.sMs ? C.sA * (1 - se / C.sMs) : 0, dx = s ? (Math.random() * 2 - 1) * s : 0, dy = s ? (Math.random() * 2 - 1) * s * 0.7 : 0;
      var zz = C.push ? C.z : 1, cl = function (v, o, L) { var e = Math.max(0, zz - 1); return Math.max(-(L - o) * e, Math.min(o * e, v)); }; /* #wv clips (overflow:hidden): the centring pan is clamped so no edge of the map ever shows */
      var tx = cl(dx + C.cx, C.ox, vw0), ty = cl(dy + C.cy, C.oy, vh0); if (C.gl) { if (C.gl.dx == null) { C.gl.dx = C.gl.eff[0] - ((1 - zz) * C.ox + tx); C.gl.dy = C.gl.eff[1] - ((1 - zz) * C.oy + ty); C.gl.t0 = t; } var ge = Math.pow(1 - Math.min(1, (t - C.gl.t0) / C.gl.ms), 3); tx += C.gl.dx * ge; ty += C.gl.dy * ge; }
      C.tx = tx; C.ty = ty; C.zz = zz; wv.style.scale = zz.toFixed(4); wv.style.translate = tx.toFixed(1) + 'px ' + ty.toFixed(1) + 'px'; root.requestAnimationFrame(f); })(); return C; }
  function camEff() { var C = HB.C; if (!C || C.tx == null) return null; return [(1 - C.zz) * C.ox + C.tx, (1 - C.zz) * C.oy + C.ty]; } /* the current screen offset of the framing, for a glide into the next one */
  function camZ(z, ms) { var C = HB.C; if (!C) return; C.z0 = C.z; C.z1 = z; C.t0 = now(); C.ms = Math.max(1, ms); }
  function camShake(px, ms) { var C = HB.C; if (!C) return; C.sA = px; C.sT0 = now(); C.sMs = ms; }
  function camOff() { var C = HB.C; if (C) C.on = 0; HB.C = null; if (W.pan && W.pan.hb2) W.pan = null; var wv = document.getElementById('wv'); if (wv) { wv.style.scale = ''; wv.style.translate = ''; wv.style.transformOrigin = ''; } }
  /* ---------- the men: a puppet of each sprite takes the hit (the real sprite waits hidden) ---------- */
  function puppet(m, r) { var el = m.s && m.s.el; if (!el || !el.parentNode) return null; var p = el.cloneNode(true); p.removeAttribute('id'); p.classList.add('hbpup'); p.style.transition = 'none'; p.style.transformOrigin = '50% 100%';
    var so = p.querySelector('.wshadow'); if (so) so.remove(); /* the contact shadow is its own element below (it must stay on the floor, not turn with him) */
    var base = el.style.transform || '', mir = /scaleX\(-1\)|matrix\(-1/.test(base), away = m.s.x >= r.x ? 1 : -1, d = m.s.x < r.x ? 2 : 1, k = m.s.k || 1, sh = m.id + '_hurt', w = parseFloat(el.style.width) || SPW * k, h = parseFloat(el.style.height) || SPH * k;
    var mt = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(base), fx = mt ? +mt[1] + w / 2 : m.s.x, fy = mt ? +mt[2] + h : m.s.y + 4, shd = document.createElement('i');
    shd.className = 'hbshd'; shd.style.cssText = 'position:absolute;left:0;top:0;height:12px;border-radius:50%;background:rgba(0,0,0,.35);pointer-events:none;z-index:' + ((parseInt(el.style.zIndex, 10) || 100) - 1);
    el.parentNode.insertBefore(shd, el); el.parentNode.insertBefore(p, el.nextSibling); el.style.visibility = 'hidden';
    var mu = /url\("?([^")]+)"?\)/.exec(el.style.backgroundImage || ''), url = mu ? mu[1] : '', bid = null; if (url) for (var kk in IMG) { if (IMG[kk] === url && /_(walk|map)$/.test(kk)) { bid = kk.replace(/_(walk|map)$/, ''); break; } } /* the man's own palette (c2_boso vs c2_bosoD art), so the hurt / turn frames keep his outfit */
    if (bid && IMG[bid + '_hurt']) sh = bid + '_hurt'; var wk = bid && IMG[bid + '_walk'] ? bid + '_walk' : null;
    var hb = hbrKey(url); try { ev('world:hb2:pup:' + (hb || 'nosheet:' + (bid || m.id) + ':' + String(url).split('/').pop())); } catch (e) {} var tt = mt ? [+mt[1], +mt[2]] : [fx - w / 2, fy - h];
    return { m: m, el: el, p: p, shd: shd, base: base, sg: mir ? -away : away, away: away, d: d, w: w, h: h, fx: fx, fy: fy, sh: IMG[sh] ? sh : null, wk: wk, hf: -1, hbr: hb, tx: tt[0], ty: tt[1] }; }
  /* the drawn reaction sheet for a walk-sheet URL: any IMG key carrying that URL (aliases such as c2_boso_walk and c2_bosoK1_walk share one file) */
  function hbrKey(url) { if (!url || root.FFF_HBR_OFF) return null; var fm = /([A-Za-z0-9]+_[A-Za-z0-9]+?)_(walk|map|idle|run)\.webp/.exec(url), b = fm && fm[1]; if (b && HBR[b] && IMG['hbr_' + b]) return b; /* the sheet FILE names the look (c2_boso and c2_bosoD stand on c2_bosoK1 / c2_bosoK2 art) */
    for (var kk in IMG) { if (IMG[kk] === url && /_(walk|map)$/.test(kk)) { b = kk.replace(/_(walk|map)$/, ''); if (HBR[b] && IMG['hbr_' + b]) return b; } } return null; }
  /* warm the drawn reaction sheets of the men about to be hit (called at the start of the move, well before the hit) */
  function hbrPre(men) { (men || []).forEach(function (m) { var el = m.s && m.s.el, mu = el && /url\("?([^")]+)"?\)/.exec(el.style.backgroundImage || ''), b = hbrKey(mu ? mu[1] : ''); if (!b || !HBR[b] || !IMG['hbr_' + b]) return; HB.hbrIm = HB.hbrIm || {}; if (HB.hbrIm[b]) return; try { var im = new Image(); im.decoding = 'async'; im.src = IMG['hbr_' + b]; if (im.decode) im.decode().catch(function () {}); HB.hbrIm[b] = im; } catch (e) {} }); }
  /* drawn-reaction frame f (0..14) with an extra in-between turn (deg, drawn space) about his feet, travel dx (px away from the attacker) and lift dy */
  function hbrSet(U, f, rot, dx, dy, dz) { var p = U.p, k = 'hbr_' + U.hbr, sc = U.w / 192, sv = U.h / 256, me = HBR[U.hbr][f], st = p.style, mir = U.away < 0;
    if (U.hf !== 100 + f) { U.hf = 100 + f; if (!U.hbrOn) { U.hbrOn = 1; for (var c = 0; c < p.children.length; c++) p.children[c].style.display = 'none'; st.width = (320 * sc).toFixed(2) + 'px'; st.height = (272 * sv).toFixed(2) + 'px'; st.backgroundImage = 'url("' + IMG[k] + '")'; st.backgroundSize = (1600 * sc).toFixed(2) + 'px ' + (1088 * sv).toFixed(2) + 'px'; }
      st.backgroundPosition = (-(f % 5) * 320 * sc).toFixed(2) + 'px ' + (-((f / 5) | 0) * 272 * sv).toFixed(2) + 'px'; st.transformOrigin = (me[0] * sc).toFixed(2) + 'px ' + (259 * sv).toFixed(2) + 'px'; }
    var fx = U.tx + U.w / 2 + dx * U.away, fy = U.ty + 251 * sv; /* his feet on the floor where he stood (walk cells: feet at 259 of 272, 8 px gutter) */
    st.transform = 'translate3d(' + (fx - me[0] * sc).toFixed(1) + 'px,' + (fy - 259 * sv + dy).toFixed(1) + 'px,0)' + (mir ? ' scaleX(-1)' : '') + (rot ? ' rotate(' + rot.toFixed(2) + 'deg)' : '');
    var s0 = me[1], s1 = me[2], mid = (s0 + s1) / 2, ww = Math.max(U.w * 0.5, (s1 - s0) * sc * 1.06), cx = fx + (mir ? -1 : 1) * (mid - me[0]) * sc;
    U.shd.style.width = ww.toFixed(1) + 'px'; U.shd.style.transform = 'translate3d(' + (cx - ww / 2).toFixed(1) + 'px,' + (U.fy - 8 + (dz || 0)).toFixed(1) + 'px,0)'; if (dz && U.z0 === undefined) U.z0 = parseInt(st.zIndex, 10) || 0; if (U.z0) st.zIndex = String(Math.round(U.z0 + (dz || 0))); }
  /* drawn schedules, s after the hit-stop: [frame, from]; every man is flat (last frame) by ~0.5 s and holds it until the battle cuts in.
   * RT: the drawn turn of each frame (deg) so the in-between eases toward the next frame; TR: travel (px) reached at each frame. */
  var HBS = { stagger: { F: [[0, 0], [1, 0.1], [2, 0.26], [3, 0.36], [4, 0.44]], RT: [0, 0, 18, 52, 90], TR: [6, 18, 22, 25, 26] },
    buckle: { F: [[5, 0], [6, 0.14], [7, 0.3], [8, 0.4], [9, 0.48]], RT: [0, 0, 0, 22, 90], TR: [4, 5, 4, 3, 2] },
    spin: { F: [[10, 0], [11, 0.08], [12, 0.16], [13, 0.26], [14, 0.38]], RT: [0, 0, 0, 38, 90], TR: [6, 11, 15, 19, 22] } };
  function hbrAt(U, n, t) { var S = HBS[n], F = S.F, i = 0; while (i < F.length - 1 && t >= F[i + 1][1]) i++; var last = i === F.length - 1, u = last ? 0 : (t - F[i][1]) / (F[i + 1][1] - F[i][1]);
    var dr = last ? 0 : (S.RT[i + 1] - S.RT[i]) * 0.3 * u, pr = i ? S.TR[i - 1] : 0, dx = lerp(pr, S.TR[i], last ? 1 : eout(Math.min(1, u * 1.4))), dy = 0;
    if (n === 'buckle') dr = -dr; /* the buckle frames turn the other way (pitching face-first toward the attacker) */
    if (last) { var b = t - F[i][1]; if (b < 0.09) dy = -3 * Math.sin(b / 0.09 * Math.PI); } /* one small bounce as he lands flat */
    var SC = SCAT[n] || [0, 0], sp = eout(Math.min(1, t / F[F.length - 1][1])); /* a natural scatter: each reaction carries him to his own landing spot, so no two bodies stack */
    hbrSet(U, F[i][0], dr, dx + SC[0] * sp, dy + SC[1] * sp, SC[1] * sp); }
  /* landing scatter (px at his walk-sheet scale): along his fall (x, away from the attacker) and in depth (y, + = toward the camera) */
  var SCAT = { stagger: [30, -10], buckle: [-16, -15], spin: [-30, 16] };
  function pupFrame(U, f) { /* f >= 0: hurt frame; f <= -1: his own walk sheet facing row (-1 - row), used for the spin */ if (U.hf === f) return; var k = f >= 0 ? U.sh : U.wk; if (!k) return; U.hf = f;
    var bi = 'url("' + IMG[k] + '")'; if (U.p.style.backgroundImage !== bi) U.p.style.backgroundImage = bi; try { if (f >= 0) frameBg(U.p, k, f, U.d, U.w, U.h); else frameBg(U.p, k, 0, -1 - f, U.w, U.h); } catch (e) {} }
  function pupSet(U, dx, dy, rot, sx, sy) { U.p.style.transform = U.base + ' translate(' + (dx * U.sg).toFixed(1) + 'px,' + dy.toFixed(1) + 'px) rotate(' + (rot * U.sg).toFixed(2) + 'deg) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
    var sn = Math.sin(Math.abs(rot) * Math.PI / 180), cxp = U.fx + dx * U.away + Math.sign(rot) * U.away * sn * U.h * sy * 0.46, ww = U.w * 0.64 + (U.h * 0.86 - U.w * 0.64) * sn; /* the shadow slides out under the body and stretches to its lying length */
    U.shd.style.width = ww.toFixed(1) + 'px'; U.shd.style.transform = 'translate3d(' + (cxp - ww / 2).toFixed(1) + 'px,' + (U.fy - 8).toFixed(1) + 'px,0)'; }
  function ein(u) { return u * u; } function eout(u) { return 1 - (1 - u) * (1 - u); } function lerp(a, b, u) { return a + (b - a) * u; }
  /* each reaction: t in s from the end of the hit-stop -> [dx, dy, rot (deg, + = away from Ryo), sx, sy, hurt frame]; all end flat (|rot| 90, scale 1) */
  var REACT = [
    { n: 'stagger', T: 0.68, f: function (t, U) { if (U && U.hbr) { hbrAt(U, 'stagger', t); return null; } /* knocked back two steps, head snapped back, then over backwards */ if (t < 0.32) { var u = t / 0.32; return [18 * eout(u), -3 * Math.sin(u * Math.PI * 2) * (1 - u), 14 * eout(u), 1, 1, u < 0.5 ? 1 : 2]; }
      var v = Math.min(1, (t - 0.32) / 0.3), rot = lerp(14, 90, ein(v)); if (t > 0.62) { var b = Math.min(1, (t - 0.62) / 0.06); rot = 90 - 5 * Math.sin(b * Math.PI); } return [18 + 8 * v, 0, rot, 1, 1, 3]; } },
    { n: 'buckle', T: 0.7, f: function (t, U) { if (U && U.hbr) { hbrAt(U, 'buckle', t); return null; } /* folds over the hit, knees give, then pitches face-first toward Ryo */ if (t < 0.3) { var u = t / 0.3; return [5 * eout(u), 0, -10 * eout(u), 1, 1 - 0.16 * eout(u), u < 0.4 ? 0 : 2]; }
      var v = Math.min(1, (t - 0.3) / 0.32), rot = lerp(-10, -90, ein(v)), sy = lerp(0.84, 1, v); if (t > 0.62) { var b = Math.min(1, (t - 0.62) / 0.08); rot = -90 + 5 * Math.sin(b * Math.PI); } return [5 - 3 * v, 0, rot, 1, sy, 3]; } },
    { n: 'spin', T: 0.74, f: function (t, U) { if (U && U.hbr) { hbrAt(U, 'spin', t); return null; } /* spun round by the burst (his own facings: toward Ryo, away, the far side, front, toward Ryo), then drops sideways */ if (t < 0.36) { var u = t / 0.36, o = U && U.d === 2 ? [2, 0, 1, 3, 2] : [1, 3, 2, 0, 1], row = o[Math.min(4, Math.floor(u * 5))]; return [12 * eout(u), -4 * Math.sin(u * Math.PI), 6 * u, 1, 1, -1 - row]; }
      var v = Math.min(1, (t - 0.36) / 0.3), rot = lerp(6, 90, ein(v)); if (t > 0.66) { var b = Math.min(1, (t - 0.66) / 0.08); rot = 90 - 4 * Math.sin(b * Math.PI); } return [12 + 10 * v, 0, rot, 1, 1, 3]; } }];
  function pupClean() { (HB.pups || []).forEach(function (U) { try { U.p.remove(); U.shd.remove(); } catch (e) {} if (U.el) U.el.style.visibility = ''; }); HB.pups = null; }
  function cleanWhenBattle() { var t0 = now(); (function w() { var g = document.getElementById('game'), on = g && g.classList.contains('on'); if (on || now() - t0 > 6000 || (!W.opnOn && !W.busy && !document.getElementById('wswirl') && now() - t0 > 2500)) { pupClean(); fxStop(); camOff(); HB.on = 0; ev('world:hb2:clean:' + (on ? 'battle' : 'time')); return; } setTimeout(w, 40); })(); }
  /* ---------- the move ---------- */
  function hanabi2(r, q, men, who, lv2, flip, done) { var X = fxStart(), a = pose(r, flip), big = lv2 ? 1.3 : 1, t0 = now(), hit = false, U = [], i = 0; HB.on = 1; HB.lv2 = lv2;
    hbrPre(men); ev('world:hb2:start:' + men.length + ':lv' + (lv2 ? 2 : 1)); fr(r, 0); try { AU.play('charge', { gain: 0.4 }); } catch (e) {}
    if (X) X.arm = { t: 0, dur: 0.25, big: big, get: function () { var f = HB.f | 0; if (f > 3) return null; return [pt(r, f, 0, flip), pt(r, f, 1, flip)]; } };
    var T = []; function at(ms, fn) { T.push([ms, fn]); }
    HB.SEQ.forEach(function (S) { at(S[1], function () { fr(r, S[0]); }); });
    var mcx = men.reduce(function (s0, m) { return s0 + m.s.x; }, 0) / men.length, mcy = men.reduce(function (s0, m) { return s0 + m.s.y; }, 0) / men.length; var dirc = mcx >= r.x ? 1 : -1, fcx = r.x * 0.42 + (mcx + dirc * 40) * 0.58, fcy = (r.y + mcy) / 2 - 34;
    if (!W.pan && typeof camAt === 'function') { var cp0 = [W.cam.x, W.cam.y], tc = camAt(fcx, fcy), ptm = 0; W.pan = { hb2: 1, run: function (dt) { ptm += dt; var e = eout(Math.min(1, ptm / 0.32)); W.cam.x = cp0[0] + (tc[0] - cp0[0]) * e; W.cam.y = cp0[1] + (tc[1] - cp0[1]) * e; } }; }
    /* the view eases over to frame Ryo and the crew with room for the men to fall away and lie flat (released when the battle is up); the push-in starts once it has arrived */
    at(330, function () { camInit(fcx, fcy); });
    HB.CAM.forEach(function (K) { at(K[0], function () { camZ(K[1], K[2]); }); });
    at(HB.DIM[0], function () { if (X) { X.dimTo = HB.DIM[2]; X.ts = HB.SLOW; } ev('world:hb2:slow'); });
    at(HB.DIM[1], function () { if (X) { X.dimTo = 0; X.ts = 1; } try { AU.play('whoosh', { gain: 0.8 }); } catch (e) {} ev('world:hb2:scrape');
      if (X) { var g0 = pt(r, 2, 0, flip); for (var k = 0; k < (X.lo ? 6 : 12); k++) X.p.push({ x: g0[0], y: g0[1] + 4, vx: (flip ? -1 : 1) * (60 + Math.random() * 140), vy: -40 - Math.random() * 90, l: 0.28, l0: 0.28, c: SPK[k % 3], s: 1.3, gr: 260 }); } });
    at(HB.REL, function () { if (!X) return; var g0 = pt(r, 2, 0, flip), gy = r.y + 2, x0 = g0[0] + (flip ? -10 : 10), tg = men.map(function (m) { return [m.s.x - (flip ? -1 : 1) * 4, m.s.y + 1]; });
      var nx = tg.reduce(function (s, p) { return s + p[0]; }, 0) / tg.length, ny = tg.reduce(function (s, p) { return s + p[1]; }, 0) / tg.length, near = tg.reduce(function (b, p) { return Math.min(b, Math.abs(p[0] - x0)); }, 1e9), fx = x0 + (flip ? -1 : 1) * near * 0.58, fy = gy + (ny - gy) * 0.58;
      try { AU.play('fist', { gain: 0.9 }); } catch (e) {} opnRumble('ambSide'); ev('world:hb2:wave:' + tg.length);
      X.waves.push({ x0: x0, y0: gy, fx: fx, fy: fy, to: tg, split: 0.5, t: 0, dur: HB.DUR / 1000, big: big, ls: {}, onHit: impact }); });
    function impact() { if (hit) return; hit = true; ev('world:hb2:hit'); X.frz = HB.STOP / 1000; var mx = 0, my = 0;
      U = HB.pups = men.map(function (m) { return puppet(m, r); }).filter(Boolean);
      men.forEach(function (m) { var cxp = m.s.x, cyp = m.s.y - SPH * (m.s.k || 1) * 0.6; mx += m.s.x; my += m.s.y; burst(X, cxp, cyp, big); X.pools.push({ x: cxp, y: cyp, t: 0 }); X.cols.push({ x: m.s.x, y: m.s.y + 1, t: 0, dur: 0.34, big: big }); ev('world:opn:hb:hit:' + m.id); });
      U.forEach(function (Ux, j) { if (Ux.hbr) hbrAt(Ux, REACT[j % REACT.length].n, 0); else { pupFrame(Ux, 0); pupSet(Ux, 2, 0, 3, 1, 1); } });
      camShake(HB.SHAKE.px, HB.SHAKE.ms);
      try { AU.play('hit_b', { gain: 0.8 }); setTimeout(function () { try { AU.play('hit_c', { gain: 0.6 }); } catch (e) {} }, 30); setTimeout(function () { try { AU.play('hit_c', { gain: 0.45, rate: 0.9 }); } catch (e) {} }, 70); } catch (e) {}
      opnRumble('ambRyoFront'); var tr = now() + HB.STOP;
      (function rx() { var e = (now() - tr) / 1000; if (!HB.pups) return; if (e < 0) { root.requestAnimationFrame(rx); return; } var allDone = true;
        U.forEach(function (Ux, j) { var R = REACT[j % REACT.length], v = R.f(Math.min(e, R.T + 0.1), Ux); if (v) { pupFrame(Ux, v[5]); pupSet(Ux, v[0], v[1], v[2], v[3], v[4]); } if (e < R.T + 0.1) allDone = false; else Ux.down = R.n; });
        if (!allDone) root.requestAnimationFrame(rx); else ev('world:hb2:flat:' + U.map(function (x) { return x.down; }).join(',')); })(); }
    at(HB.SEQ[8][1], function () { if (!X) return; var k = pt(r, 8, 0, flip); for (var s = 0; s < (X.lo ? 3 : 6); s++) X.smoke.push({ x: k[0] + (Math.random() - 0.5) * 3, y: k[1] - 2, vx: (flip ? -1 : 1) * (4 + Math.random() * 6), t: -s * 0.06, dur: 0.7, ph: Math.random() * 6 }); try { AU.play('whoosh_c', { gain: 0.25, rate: 1.4 }); } catch (e) {} ev('world:hb2:blow'); });
    at(HB.END, function () { ev('world:hb2:end'); cleanWhenBattle(); done(); });
    T.sort(function (x, y) { return x[0] - y[0]; });
    (function run() { var e = now() - t0; while (i < T.length && T[i][0] <= e) { try { T[i][1](); } catch (er) { ev('world:hb2:err:' + (er && er.message)); } i++; } if (i < T.length) root.requestAnimationFrame(run); })(); } /* frame-driven: every beat lands on a drawn frame */
  var prevH = opnHanabi; opnHanabi = function (r, q, men, who, lv2, flip, done) { if (who !== 'ryo' || root.FFF_HB2_OFF || !IMG.ryo_hbs) return prevH.apply(this, arguments); return hanabi2(r, q, men, who, lv2, flip, done); };
  HB.lib = { puppet: puppet, hbrSet: hbrSet, HBR: HBR, HBS: HBS, SCAT: SCAT, hbrAt: hbrAt, hbrPre: hbrPre, pupFrame: pupFrame, pupSet: pupSet, pupClean: pupClean, REACT: REACT, camInit: camInit, camZ: camZ, camShake: camShake, camOff: camOff, camEff: camEff, ein: ein, eout: eout, lerp: lerp, lo: lo, now: now }; /* shared with Aoi's Senko Arc (senko2.js) */
  HB.play = hanabi2; HB.clean = function () { pupClean(); fxStop(); camOff(); HB.on = 0; };
  try { if (typeof ofApply === 'function' && W && W.ryo) ofApply('ryo'); } catch (e2) {}
  ev('world:hb2:ready');
} catch (eHB) { try { ev('world:hb2:err:' + (eHB && eHB.message)); } catch (e3) {} } })();
/* @@HANABI2_END */
