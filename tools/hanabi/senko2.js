/* @@SENKO2_BEGIN: Aoi's Senko Arc redraw (Ernest t4455u steering, Dec 17 2026; drawn from scratch: anime iai slash-through cuts and her own opening slash
 * as the motion references). Same move, same numbers as the Hanabi Shot (OPN table untouched): range 240 (Grand Finale 300), 10 carried Spirit, 8 s rest,
 * wave 1 at 80 % HP and no Guard that round, Finale burn 2x3 + lead-man stun. Only the animation changes.
 *   1 the street eases into a warm off-white backdrop (a gradual tint, never a flash); Aoi and the men turn to black silhouettes
 *   2 she dashes in and cuts through each man in turn (draw-cut, rising cut, falling cut), stops past the last one with her back to them
 *   3 chiburi, then she sheathes the blade with a click, still a silhouette
 *   4 colour comes back; a purple slash of light opens across every man's chest at once: hit-stop, push-in, shake
 *   5 they react at the same moment but each his own way (stagger, buckle, spin), fall in one continuous motion and land flat; the battle starts
 * Rules: Aoi exactly her in-game size (sheet world/aoi_sks.webp, 5 x 2 cells of 384 x 320 at the Alley Cat scale); sword drawn only inside this move and
 * sheathed at its end; her face visible; non-lethal, no blood; light warm or purple, at most about 0.28 alpha, never white; no name cards; no fox anything.
 * Low tier (FFF_TIER.lo): FX canvas at DPR 1, 2 afterimage streak lines per pass instead of 4, 8 slash motes per man instead of 16. */
(function () { try {
  var HB = root.FFF_HB2; if (!HB || !HB.lib || typeof opnHanabi !== 'function') return;
  var L = HB.lib, TOK = 'sk3', OFK = ['hoodie', 'rider', 'suit', 'sukajan', 'yankii', 'yankiil', 'yankiis', 'kitsune', 'yuhappi', 'nightrun'], CH3 = ['peacoat', 'oilskin', 'mariner'];
  function u(k) { return 'world/' + k + '.webp?v=' + TOK; }
  IMG.aoi_sks = u('aoi_sks'); OFK.forEach(function (k) { IMG['of_aoi_' + k + '_sks'] = u('of_aoi_' + k + '_sks'); }); CH3.forEach(function (k) { IMG['of_aoi_' + k + '_sks'] = IMG.aoi_sks; });
  if (typeof OF_SH !== 'undefined' && OF_SH.indexOf('sks') < 0) OF_SH.push('sks');
  var SK = root.FFF_SK2 = { on: 0, f: 0, BLACK: 1,
    /* ms: backdrop in, dash, the passes (one per man), stop, sheathe, click, colour back + the slash opens, end */
    IN: [0, 200], DASH: 200, PASS: 100, STOP: 70, SHEATHE: 120, CLICK: 110, OUT: 220, END: 1850, GAP: 34, STOP_X: 150, /* she stops this far past the last man, clear of where the fallen bodies land */
    BEAT: 0, CAMMS: 55, CUT_AT: 60, FOLLOW_AT: 110, STOP_FRZ: 0.07, SLIDE: 260, DROP: 820, BG: 'rgb(246,238,222)', BGA: 0.95, CAM: [[200, 1.1, 320], [0, 1.24, 80], [520, 1, 400]], SHAKE: { px: 3.2, ms: 220 } };
  var VIO = ['120,60,200', '170,100,255', '226,204,255'];
  function pre() { var s = IMG.aoi_sks; if (!s || SK.pre === s) return; SK.pre = s; try { var im = new Image(); im.decoding = 'async'; im.src = s; if (im.decode) im.decode().catch(function () {}); SK.img = im; } catch (e) {} }
  pre(); if (typeof ofApply === 'function') { var ofa = ofApply; ofApply = function () { var r = ofa.apply(this, arguments); try { SK.pre = null; pre(); } catch (e) {} return r; }; }
  /* ---------- Aoi on the painted sheet ---------- */
  function pose(r, flip) { var c = document.createElement('i'); c.className = 'wamb opnp skp'; c.style.backgroundImage = 'url(' + IMG.aoi_sks + ')'; c.style.backgroundSize = '500% 200%';
    var a = r.amb = { row: 0, fr: 0, flip: flip, n: 5, sh: 'sks', el: c, vert: false, hit: 9, opn: 1, map: null, bi: r.el.style.backgroundImage };
    r.el.appendChild(c); r.el.style.backgroundImage = 'none'; r.el.classList.add('ambing'); r.el.dataset.amb = 'aoi:sks'; return a; }
  function lift(r) { if (!SK.on) return; r.el.style.zIndex = '69990'; var a = r.amb; if (a && a.el && a.el !== r.el) a.el.style.zIndex = '69990'; } /* above the crew puppets (60001 + y) and the backdrop: the attacker stays visible for the whole move */
  function fr(r, i) { var a = r.amb; if (!a || a.sh !== 'sks') return; a.row = i >= 5 ? 1 : 0; a.fr = i % 5; SK.f = i; place(r, 0); lift(r); r.el.dataset.afr = 'sks:' + i; }
  function moveTo(r, x, y) { /* she travels on her pose layer only: r.x stays put, so the camera (which follows the lead) holds still on the crew */ var h = SK.home, a = r.amb; if (!h || !a || !a.el) return; a.el.style.translate = (x - h.x).toFixed(1) + 'px ' + (y - h.y).toFixed(1) + 'px'; lift(r); }
  /* ---------- the backdrop: a warm off-white sheet in the sprite layer (world px), above everything else there, under Aoi and the men ---------- */
  function bdStart(sp) { /* sp: the layer the sprites live in (#wisp in town) */ if (!sp) return null; var S = W.S || 1, vw = (W.vw || 390) / S, vh = (W.vh || 844) / S, m = 400, d = document.createElement('div');
    d.className = 'skbd'; d.style.cssText = 'position:absolute;left:0;top:0;width:' + (vw + 2 * m) + 'px;height:' + (vh + 2 * m) + 'px;transform:translate3d(' + (W.cam.x - m) + 'px,' + (W.cam.y - m) + 'px,0);background:' + SK.BG + ';opacity:0;pointer-events:none;z-index:60000';
    d.style.setProperty('width', (vw + 2 * m) + 'px', 'important'); d.style.setProperty('height', (vh + 2 * m) + 'px', 'important'); sp.appendChild(d); if (SK.INK) ink(d, vw + 2 * m, vh + 2 * m, m); return d; }
  /* v6.8 opener v2 (Ernest t4467u): the world pushed further with ink-wash streaks: dry-brush sweeps of charcoal across the off-white, low alpha so the silhouettes still read */
  function ink(d, w, h, m) { var lo = L.lo(), k = lo ? 0.5 : 1, c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; d.appendChild(c);
    var g = c.getContext('2d'), S = W.S || 1, vh = (W.vh || 844) / S, vw = (W.vw || 390) / S, sd = 7, rnd = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    function stroke(x0, y0, x1, y1, wd, a0) { var n = lo ? 9 : 22; for (var i = 0; i < n; i++) { var o = (i / (n - 1) - 0.5) * wd, a = a0 * (0.35 + 0.65 * rnd()), bx = rnd() * 0.25, ex = 0.75 + rnd() * 0.25; g.strokeStyle = 'rgba(28,24,32,' + a.toFixed(3) + ')'; g.lineWidth = (1 + rnd() * 2.6) * k; g.beginPath();
        var sx0 = x0 + (x1 - x0) * bx, sy0 = y0 + (y1 - y0) * bx + o, sx1 = x0 + (x1 - x0) * ex, sy1 = y0 + (y1 - y0) * ex + o * (0.4 + rnd() * 0.5); g.moveTo(sx0 * k, sy0 * k); g.quadraticCurveTo(((sx0 + sx1) / 2) * k, ((sy0 + sy1) / 2 - wd * 0.6) * k, sx1 * k, sy1 * k); g.stroke(); }
      g.fillStyle = 'rgba(28,24,32,' + (a0 * 0.5).toFixed(3) + ')'; for (var j = 0; j < (lo ? 3 : 7); j++) { g.beginPath(); g.arc((x1 + (rnd() - 0.3) * 30) * k, (y1 + (rnd() - 0.5) * wd * 2) * k, (1 + rnd() * 3) * k, 0, 6.283); g.fill(); } }
    var B = [[0.08, 0.16, 0.95, 0.12, 40, 0.2], [0.0, 0.31, 0.7, 0.36, 26, 0.13], [0.3, 0.78, 1.0, 0.72, 46, 0.18], [0.05, 0.9, 0.8, 0.95, 30, 0.15], [0.6, 0.05, 0.15, 0.6, 18, 0.09], [0.2, 0.55, 0.9, 0.5, 14, 0.07]];
    B.forEach(function (b) { stroke(m + b[0] * vw, m + b[1] * vh, m + b[2] * vw, m + b[3] * vh, b[4], b[5]); }); }
  function ease(u) { return u * u * (3 - 2 * u); }
  function tw(ms, fn) { if (ms <= 1) { fn(1); return; } /* 0/1 ms = a hard cut (the opener) */ var t0 = L.now(); (function f() { var k = Math.min(1, (L.now() - t0) / ms); fn(ease(k)); if (k < 1 && SK.on) root.requestAnimationFrame(f); })(); } /* frame-driven tweens (no CSS transitions): the tint and the silhouettes ease with the game clock */
  function silK(el, k) { if (el) el.style.filter = k > 0.002 ? 'brightness(' + (1 - k).toFixed(3) + ')' : ''; }
  function silA(el, k) { if (!SK.INK || SK.BLACK) return silK(el, k); /* v3.7 (Ernest t4504u): Aoi is a flat BLACK silhouette like the men (SK.BLACK = 1); 0 brings back the monochrome face-visible look */ if (el) el.style.filter = k > 0.002 ? 'grayscale(' + k.toFixed(3) + ') brightness(' + (1 - 0.15 * k).toFixed(3) + ') contrast(' + (1 + 0.5 * k).toFixed(3) + ')' : ''; } /* v6.8: in the opener Aoi goes monochrome, not a flat black shape, so her face stays visible (hard rule; Ernest t4504u overrode it: black like the men) */
  /* ---------- FX canvas inside #wv: afterimage streaks of the passes, and the purple slash of light ---------- */
  function fxStart() { var wv = document.getElementById('wv'); if (!wv) return null; var lo = L.lo(), dpr = lo ? 1 : Math.min(2, root.devicePixelRatio || 1), vw = W.vw || 390, vh = W.vh || 844, c = document.createElement('canvas');
    c.className = 'skfx'; c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr); c.style.cssText = 'position:absolute;left:0;top:0;width:' + vw + 'px;height:' + vh + 'px;pointer-events:none;z-index:6'; wv.appendChild(c);
    var X = { c: c, g: c.getContext('2d'), dpr: dpr, lo: lo, on: 1, st: [], sl: [], ik: [], pools: [], p: [], last: 0, frz: 0 };
    (function tick(ts) { if (!X.on) return; var rd = X.last ? Math.min(0.05, (ts - X.last) / 1000) : 0.016; X.last = ts; var dt = rd; if (X.frz > 0) { X.frz -= rd; dt = 0; } var p0 = root.__sk2prof ? performance.now() : 0; step(X, dt, rd); if (p0) root.__sk2prof.push(performance.now() - p0); root.requestAnimationFrame(tick); })(0);
    return X; }
  function fxStop(X) { if (X) { X.on = 0; try { X.c.remove(); } catch (e) {} } document.querySelectorAll('canvas.skfx').forEach(function (c) { c.remove(); }); }
  function step(X, dt, rd) { var g = X.g, S = (W.S || 1) * X.dpr, cx = W.cam.x, cy = W.cam.y; function sx(x) { return (x - cx) * S; } function sy(y) { return (y - cy) * S; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, X.c.width, X.c.height); g.lineCap = 'round';
    /* afterimage streaks of each pass: thin ink lines along her path at chest, waist and knee height (she is a silhouette, so they are ink too) */
    X.st = X.st.filter(function (s) { s.t += rd; var k = s.t / s.dur; if (k >= 1) return false; var a = 0.55 * (1 - k); for (var j = 0; j < s.ys.length; j++) { g.strokeStyle = 'rgba(22,16,28,' + (a * (1 - j * 0.18)).toFixed(3) + ')'; g.lineWidth = (2.2 - j * 0.35) * S; g.beginPath(); g.moveTo(sx(s.x0), sy(s.ys[j])); g.lineTo(sx(s.x0 + (s.x1 - s.x0) * Math.min(1, k * 3 + 0.4)), sy(s.ys[j])); g.stroke(); } return true; });
    /* v3 opener (ink world): the slash lands as a black brush stroke across him, opening fast, held through the hit-stop, then thinning away */
    X.ik = (X.ik || []).filter(function (K) { K.t += rd; var T = K.t, op = Math.min(1, T / 0.06), fd = T > 0.3 ? Math.min(1, (T - 0.3) / 0.25) : 0; if (fd >= 1) return false; var n = 12, hl = K.len * 0.5 * (1 - Math.pow(1 - op, 3)), A = [], B = [], i;
      for (i = 0; i <= n; i++) { var u = i / n, d = (u - 0.5) * 2 * hl, bow = K.bow * (1 - (2 * u - 1) * (2 * u - 1)), cx = K.x + K.dx * d - K.dy * bow, cy = K.y + K.dy * d + K.dx * bow, w = K.w * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - 0.6 * fd) + 0.4; A.push([sx(cx - K.dy * w), sy(cy + K.dx * w)]); B.push([sx(cx + K.dy * w), sy(cy - K.dx * w)]); }
      g.fillStyle = 'rgba(16,12,20,' + (0.92 * (1 - fd)).toFixed(3) + ')'; g.beginPath(); g.moveTo(A[0][0], A[0][1]); for (i = 1; i <= n; i++) g.lineTo(A[i][0], A[i][1]); for (i = n; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); g.fill(); return true; });
    /* the cut line through each man during the pass: a hairline of ink that shows where the blade went (no light yet) */
    g.globalCompositeOperation = 'lighter';
    X.pools = X.pools.filter(function (P) { P.t += rd; var k = P.t / 0.2; if (k >= 1) return false; var a = 0.24 * (1 - k), R = 30 * S, x = sx(P.x), y = sy(P.y), gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(170,100,255,' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(120,60,200,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 6.283); g.fill(); return true; });
    /* the slash of light: opens from the middle out across the chest, holds through the hit-stop, then thins and goes */
    X.sl = X.sl.filter(function (L2) { L2.t += rd; var T = L2.t, open = Math.min(1, T / 0.07), fade = T > 0.24 ? Math.min(1, (T - 0.24) / 0.22) : 0; if (fade >= 1) return false;
      var hl = L2.len * (0.5 * (1 - Math.pow(1 - open, 3))), mx = L2.x, my = L2.y, x0 = mx - L2.dx * hl, y0 = my - L2.dy * hl, x1 = mx + L2.dx * hl, y1 = my + L2.dy * hl, a = 1 - fade, w = 1 - 0.7 * fade;
      for (var j = 0; j < 3; j++) { g.strokeStyle = 'rgba(' + VIO[j] + ',' + (a * [0.4, 0.75, 0.95][j]).toFixed(3) + ')'; g.lineWidth = [7, 3.6, 1.6][j] * w * S * L2.big; g.beginPath(); g.moveTo(sx(x0), sy(y0)); g.lineTo(sx(x1), sy(y1)); g.stroke(); } return true; });
    X.p = X.p.filter(function (p) { p.l -= dt; if (p.l <= 0) return false; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.15, dt); p.vy *= Math.pow(0.15, dt); var a = Math.min(1, p.l / p.l0 * 1.3); g.strokeStyle = 'rgba(' + p.c + ',' + a.toFixed(3) + ')'; g.lineWidth = 1.3 * X.dpr; g.beginPath(); g.moveTo(sx(p.x), sy(p.y)); g.lineTo(sx(p.x - p.vx * 0.03), sy(p.y - p.vy * 0.03)); g.stroke(); return true; });
    g.globalCompositeOperation = 'source-over'; }
  /* ---------- v3 opener: per-man reel (held in the ink world) and the drop on the click; each man his own way, the drop continuous and flat ---------- */
  var RH = { buckle: [[5, 0], [6, 0.13]], stagger: [[0, 0], [1, 0.12]], spin: [[10, 0], [11, 0.07], [12, 0.15]], stag2: [[0, 0], [1, 0.2]] }, RP = { buckle: 12, stagger: 30, spin: 20, stag2: 38 }, RK = { buckle: [-9, 0, 0.16], stagger: [13, -5, 0.3], spin: [18, -3, 0.2], stag2: [16, -9, 0.34] };
  var RF = { buckle: [[6, 0], [7, 0.1], [8, 0.2], [9, 0.3]], stagger: [[1, 0], [2, 0.1], [3, 0.2], [4, 0.3]], stag2: [[1, 0], [2, 0.1], [3, 0.2], [4, 0.3]], spin: [[12, 0], [13, 0.12], [14, 0.26]] }, RL = { buckle: [-12, 0], stagger: [10, 6], stag2: [-6, -8], spin: [-18, 12] };
  function sq(S, t) { var i = 0; while (i < S.length - 1 && t >= S[i + 1][1]) i++; return S[i][0]; }
  function eo(u) { return 1 - (1 - u) * (1 - u); }
  function reel(Ux, kind) { Ux.kind = kind; var t0 = L.now() + 40; if (!Ux.hbr) { L.pupFrame(Ux, 0); L.pupSet(Ux, RP[kind] * 0.5, 0, 6, 1, 1); return; }
    (function f() { if (!HB.pups || Ux.falling) return; var t = (L.now() - t0) / 1000; if (t < 0) { root.requestAnimationFrame(f); return; } var k = Math.min(1, t / 0.26), rk = RK[kind], push = RP[kind] * (eo(k) + 0.12 * Math.sin(Math.PI * k)), shud = t < 0.16 ? Math.sin(t * 95) * 2.2 * (1 - t / 0.16) : 0; Ux.cur = push;
      var rot = rk[0] * (t < 0.1 ? t / 0.1 : 1 - 0.4 * Math.min(1, (t - 0.1) / 0.4)), hop = t < rk[2] ? rk[1] * Math.sin(Math.PI * t / rk[2]) : 0; Ux.rot = rot; L.hbrSet(Ux, sq(RH[kind], t), rot, push + shud, hop, 0); if (t < 0.6) root.requestAnimationFrame(f); })(); }
  function drop(Ux) { var kind = Ux.kind || 'stagger'; Ux.falling = 1; var S = RF[kind], t0 = L.now(), c0 = Ux.cur || 0, r0 = Ux.rot || 0, TH = 40 + (kind === 'stag2' ? 16 : 0), LF = RL[kind], endT = S[S.length - 1][1];
    if (!Ux.hbr) { var R = L.REACT[0]; (function g2() { var e = (L.now() - t0) / 1000, v = R.f(Math.min(e, R.T + 0.1), Ux); if (v) { L.pupFrame(Ux, v[5]); L.pupSet(Ux, v[0], v[1], v[2], v[3], v[4]); } if (e < R.T + 0.1) root.requestAnimationFrame(g2); })(); return; }
    (function f() { if (!HB.pups) return; var t = (L.now() - t0) / 1000, k = Math.min(1, t / (endT + 0.06)), dx = c0 + TH * eo(k) + LF[0] * eo(k), air = t < endT ? -12 * Math.sin(Math.PI * Math.min(1, t / endT)) : 0, b = t - endT, bnc = b > 0 && b < 0.1 ? -3 * Math.sin(b / 0.1 * Math.PI) : 0;
      L.hbrSet(Ux, sq(S, t), r0 * Math.max(0, 1 - t / 0.12), dx, air + bnc + LF[1] * eo(k), LF[1] * eo(k)); if (t < endT + 0.2) root.requestAnimationFrame(f); else Ux.down = kind; })(); }
  /* the battle start out of her ink world: ink smoke blooms out from the fallen men and covers the view, the battle comes up under it, then the smoke
   * breaks up and drifts off (each puff its own way and pace, so it reads as smoke, not a fade) */
  function smoke(wx, wy) { var lo = L.lo(), vw = W.vw || 390, vh = W.vh || 844, c = document.createElement('canvas'), k = 0.5; c.width = Math.round(vw * k); c.height = Math.round(vh * k); c.className = 'skink';
    c.style.cssText = 'position:fixed;left:0;top:0;width:' + vw + 'px;height:' + vh + 'px;z-index:2147483000;pointer-events:none'; document.body.appendChild(c); var g = c.getContext('2d'), S = W.S || 1, ox = (wx - W.cam.x) * S, oy = (wy - 30 - W.cam.y) * S, P = [], n = lo ? 34 : 70, t0 = L.now(), rel = 0, gone = 0, lt = t0;
    for (var i = 0; i < n; i++) { var x = Math.random() * vw, y = Math.random() * vh, d = Math.hypot(x - ox, y - oy); P.push({ x: x, y: y, r: 70 + Math.random() * 90, d0: d / 1400 + Math.random() * 0.05, vx: 0, vy: 0, dv: 0.5 + Math.random() * 0.9, sh: 0.86 + Math.random() * 0.14, ph: Math.random() * 6, tone: Math.random() < 0.25 ? 1 : 0 }); }
    for (var i2 = 0; i2 < (lo ? 6 : 12); i2++) P.push({ x: ox + (Math.random() - 0.5) * 120, y: oy + (Math.random() - 0.5) * 80, r: 60 + Math.random() * 50, d0: Math.random() * 0.05, vx: 0, vy: 0, dv: 0.6 + Math.random() * 0.6, sh: 0.95, ph: Math.random() * 6, tone: 0 });
    SK.smk = c; ev('world:sk2:smoke');
    (function f() { if (!c.parentNode) return; var nw = L.now(), fdt = Math.min(0.05, (nw - lt) / 1000), t = (nw - t0) / 1000, gm = document.getElementById('game'), on = gm && gm.classList.contains('on'); lt = nw; if (!rel && (on || t > 3.2) && t > 0.45) { rel = t + (on ? 0.05 : 0); ev('world:sk2:smoke:reveal'); }
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, vw, vh); var live = 0;
      P.forEach(function (p) { var a = Math.min(1, Math.max(0, (t - p.d0) / 0.22)), grow = 0.35 + 0.65 * eo(a), rr = p.r * grow, al = p.sh * a;
        if (rel && t > rel) { var u = (t - rel) / (0.26 + 0.24 / p.dv), dd = Math.max(0, u); if (!p.vx) { var ang = Math.atan2(p.y - vh * 0.5, p.x - vw * 0.5) * 0.4 - 0.5 + (Math.random() - 0.5) * 0.8; p.vx = Math.cos(ang) * 420 * p.dv; p.vy = Math.sin(ang) * 180 * p.dv - 90; }
          var mk = Math.min(1, dd * 4); p.x += p.vx * fdt * mk; p.y += p.vy * fdt * mk + Math.sin(t * 3 + p.ph) * 40 * fdt; rr *= 1 + dd * 0.8; al *= Math.max(0, 1 - dd); } else { p.x += Math.sin(t * 1.7 + p.ph) * 14 * fdt; p.y += Math.cos(t * 1.3 + p.ph) * 8 * fdt; } /* it churns while it covers */
        if (al <= 0.004) return; live++; var gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr); if (p.tone) { gr.addColorStop(0, 'rgba(70,64,74,' + al.toFixed(3) + ')'); gr.addColorStop(0.6, 'rgba(56,50,60,' + (al * 0.7).toFixed(3) + ')'); } else { gr.addColorStop(0, 'rgba(18,14,22,' + al.toFixed(3) + ')'); gr.addColorStop(0.6, 'rgba(24,20,28,' + (al * 0.8).toFixed(3) + ')'); } gr.addColorStop(1, 'rgba(24,20,28,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, rr, 0, 6.283); g.fill(); });
      if (rel && t > rel + 0.3 && !live) { c.remove(); SK.smk = null; ev('world:sk2:smoke:gone'); return; } if (t > 8) { c.remove(); SK.smk = null; return; } root.requestAnimationFrame(f); })(); }
  /* ---------- the move ---------- */
  function senko2(r, q, men, who, lv2, flip, done) { var X = fxStart(), big = lv2 ? 1.2 : 1, dir = flip ? -1 : 1, t0 = L.now(), T = [], i = 0, U = [], bd = null, x0 = r.x, y0 = r.y, z0 = r.el.style.zIndex;
    SK.on = 1; SK.home = { r: r, x: x0, y: y0, shd: r.el.querySelector('.wshadow') }; var a = pose(r, flip); if (SK.home.shd) SK.home.shd.style.visibility = 'hidden'; /* her shadow rides on the pose layer's feet instead (the walker's own stays home) */ fr(r, 0); ev('world:sk2:start:' + men.length + ':lv' + (lv2 ? 2 : 1)); try { AU.play('charge', { gain: 0.3 }); } catch (e) {}
    function at(ms, fn) { T.push([ms, fn]); }
    var M = men.slice().sort(function (m1, m2) { return (m1.s.x - m2.s.x) * dir; });
    var mcx = men.reduce(function (s0, m) { return s0 + m.s.x; }, 0) / men.length, mcy = men.reduce(function (s0, m) { return s0 + m.s.y; }, 0) / men.length; var last0 = M[M.length - 1], stopX = last0.s.x + dir * (SK.STOP_X), fcx = mcx + dir * 20, fcy = mcy - 40;
    if (SK.INK && !W.pan && typeof camAt === 'function') { var fxI = mcx * 0.62 + stopX * 0.38, tcI = camAt(fxI, mcy - 30); W.cam.x = tcI[0]; W.cam.y = tcI[1]; W.pan = { sk2: 1, run: function () { W.cam.x = tcI[0]; W.cam.y = tcI[1]; } }; fcx = fxI; fcy = mcy - 30; } /* opener (hard cut into her world): the view is already on the crew and her stop spot, so the closer push-in stays centred */
    L.camInit(fcx, fcy); /* framed on the crew: the passes and the slash all happen there, and she stops just past them */ if (!W.pan && typeof camAt === 'function') { var cp0 = [W.cam.x, W.cam.y], tc = camAt(mcx * 0.55 + stopX * 0.45, mcy - 30), pt = 0; W.pan = { sk2: 1, run: function (dt) { pt += dt; var e = ease(Math.min(1, pt / 0.45)); W.cam.x = cp0[0] + (tc[0] - cp0[0]) * e; W.cam.y = cp0[1] + (tc[1] - cp0[1]) * e; } }; } /* the view eases over to frame the crew and the spot she stops on (released after the battle cuts in) */
    /* 1: the backdrop eases in; everyone in the move turns to a silhouette with it */
    bd = SK.bd = bdStart(r.el.parentNode || (men[0] && men[0].s.el && men[0].s.el.parentNode)); U = HB.pups = men.map(function (m) { return L.puppet(m, r); }).filter(Boolean); U.forEach(function (Ux) { Ux.p.style.zIndex = String(60001 + Math.round(Ux.m.s.y)); Ux.shd.style.zIndex = '60001'; L.pupFrame(Ux, -1 - (Ux.d === 2 ? 2 : 1)); L.pupSet(Ux, 0, 0, 0, 1, 1); });
    tw(SK.IN[1], function (k) { if (bd) bd.style.opacity = (SK.BGA * k).toFixed(3); silA(a.el, k); U.forEach(function (Ux) { silK(Ux.p, k); }); }); lift(r); SK.lz = 1; (function lz() { if (!SK.lz) return; lift(r); root.requestAnimationFrame(lz); })(); /* the walker loop re-sorts her z every frame: keep her above the backdrop */ try { AU.play('whoosh', { gain: 0.25, rate: 0.7 }); } catch (e) {}
    L.camZ(SK.CAM[0][1], SK.CAM[0][2]);
    if (SK.INK && SK.BEAT) { inkBeats(); T.sort(function (p, q2) { return p[0] - q2[0]; }); (function run() { var e = L.now() - t0; while (i < T.length && T[i][0] <= e) { try { T[i][1](); } catch (er) { ev('world:sk2:err:' + (er && er.message)); } i++; } if (i < T.length) root.requestAnimationFrame(run); })(); return; }
    /* v3 opener (Ernest t4482u): in her ink world each man gets his own beat: the camera pushes onto HIM, the slash lands with a hit-stop and an ink stroke,
     * he reels his own way and hangs there; past the last man she slides the blade home and on the click the colour snaps back and every man drops at once */
    function inkBeats() { var BT = SK.BEAT, tB = 40, CUTS = [2, 4, 5, 2], KN = ['buckle', 'stagger', 'spin', 'stag2'];
      function camTo(x, y, z, ms) { var ge = L.camEff ? L.camEff() : null, z0 = HB.C ? HB.C.z : 1.35; L.camOff(); L.camInit(x, y, z0, { eff: ge, ms: ms }); L.camZ(z, ms); }
      function at0(m) { var u3 = U.filter(function (u2) { return u2.m === m; })[0]; return u3 ? [u3.fx, u3.fy, u3] : [m.s.x, m.s.y, null]; } /* where the man is drawn (his puppet), so she lands on him */
      M.forEach(function (m0, j) { var t1 = tB + j * BT, A0 = at0(m0), Ux = A0[2], m = { s: { x: A0[0], y: A0[1] }, id: m0.id }, bx = m.s.x - dir * SK.GAP * 0.7, cx2 = m.s.x + dir * SK.GAP * 1.1, ax = j === 0 ? x0 : at0(M[j - 1])[0] + dir * SK.GAP * 1.1;
        at(t1, function () { camTo(m.s.x - dir * 8, m.s.y - 34, 1.85, SK.CAMMS); fr(r, 1); moveTo(r, bx - dir * 26, m.s.y); if (X) X.st.push({ x0: ax, x1: bx - dir * 26, ys: X.lo ? [m.s.y - 44, m.s.y - 22] : [m.s.y - 52, m.s.y - 40, m.s.y - 26, m.s.y - 12], t: 0, dur: 0.16 }); try { AU.play('whoosh_c', { gain: 0.4, rate: 1.1 + j * 0.05 }); } catch (e) {} ev('world:sk2:beat:' + j); });
        at(t1 + SK.CUT_AT, function () { moveTo(r, bx, m.s.y); fr(r, CUTS[j % 4]); try { AU.play('slash', { gain: 0.55, rate: 1.05 + j * 0.06 }); AU.play('hit_b', { gain: 0.45 }); } catch (e) {} L.camShake(2.6, 150); ev('world:sk2:cut:' + j);
          if (X) { X.frz = SK.STOP_FRZ; var an = [(dir > 0 ? -1 : 1) * 0.42, (dir > 0 ? 1 : -1) * 0.5, (dir > 0 ? -1 : 1) * 1.05, (dir > 0 ? 1 : -1) * 0.2][j % 4]; X.ik.push({ x: Ux ? Ux.fx : m.s.x, y: (Ux ? Ux.fy - Ux.h * 0.6 : m.s.y - 36), dx: Math.cos(an) * dir, dy: Math.sin(an), len: (Ux ? Ux.w : 40) * 1.05, w: 2.6, bow: 3 * (j % 2 ? 1 : -1), t: 0 }); }
          if (Ux) reel(Ux, KN[j % 4]); });
        at(t1 + SK.FOLLOW_AT, function () { moveTo(r, cx2, m.s.y); fr(r, 3); if (X) X.st.push({ x0: bx, x1: cx2, ys: X.lo ? [m.s.y - 40] : [m.s.y - 46, m.s.y - 30], t: 0, dur: 0.14 }); }); });
      var tS2 = tB + M.length * BT, lastA = at0(M[M.length - 1]), lastI = { s: { x: lastA[0], y: lastA[1] } }, sx2 = lastI.s.x + dir * SK.STOP_X;
      at(tS2, function () { moveTo(r, sx2, lastI.s.y); fr(r, 6); camTo(mcx * 0.55 + sx2 * 0.45, mcy - 30, 1.3, 220); ev('world:sk2:stop'); });
      at(tS2 + 200, function () { fr(r, 7); try { AU.play('whoosh', { gain: 0.2, rate: 1.4 }); } catch (e) {} ev('world:sk2:sheathe'); });
      var tC2 = tS2 + 200 + SK.SLIDE; at(tC2, function () { fr(r, 8); try { AU.play('tick', { gain: 0.8 }); AU.play('boom', { gain: 0.5 }); } catch (e) {} ev('world:sk2:click');
        /* the click: colour snaps back (no tween) and every man drops at once, each finishing his own reel */
        if (SK.onColour) { try { SK.onColour(); } catch (eC) {} } if (bd) bd.style.opacity = '0'; /* a hard snap, not a tween */ silA(a.el, 0); U.forEach(function (Ux) { silK(Ux.p, 0); }); ev('world:sk2:colour'); L.camShake(SK.SHAKE.px, SK.SHAKE.ms); L.camZ(1.36, 120); opnRumble('ambSide'); if (X) X.frz = 0.06;
        U.forEach(function (Ux, j) { if (X) { var cx3 = Ux.fx + (Ux.cur || 0) * Ux.away, cy3 = Ux.fy - Ux.h * 0.62, ang = (dir > 0 ? -1 : 1) * 0.42; X.sl.push({ x: cx3, y: cy3, dx: Math.cos(ang) * dir, dy: Math.sin(ang), len: Ux.w * 0.95 * big, big: big, t: 0 }); X.pools.push({ x: cx3, y: cy3, t: 0 }); } drop(Ux); try { ev('world:opn:sk:hit:' + Ux.m.id); } catch (e) {} }); ev('world:sk2:hit'); });
      at(tC2 + 160, function () { fr(r, 9); });
      var tE = tC2 + SK.DROP; at(tE - 160, function () { smoke(mcx, mcy); });
      at(tE, function () { SK.lz = 0; ev('world:sk2:end'); cleanWhenBattle(X); if (r.amb && r.amb.sh === 'sks') r.amb.opn = 0; done(); }); }
    /* 2: the dash and the passes */
    var tD = SK.IN[1] - 40; at(tD, function () { fr(r, 1); try { AU.play('whoosh_c', { gain: 0.5 }); } catch (e) {} ev('world:sk2:dash'); });
    var tP = tD + 70, CUT = [2, 4, 5];
    M.forEach(function (m, j) { var t1 = tP + j * SK.PASS, ax = (j === 0 ? x0 : M[j - 1].s.x + dir * SK.GAP), bx = m.s.x - dir * SK.GAP * 0.6, cx2 = m.s.x + dir * SK.GAP;
      at(t1, function () { var yy = m.s.y; moveTo(r, bx, yy); fr(r, CUT[j % 3]); if (X) X.st.push({ x0: ax, x1: bx, ys: (X.lo ? [yy - 44, yy - 22] : [yy - 52, yy - 40, yy - 26, yy - 12]), t: 0, dur: 0.18 }); try { AU.play('slash', { gain: 0.45, rate: 1.1 + j * 0.06 }); } catch (e) {} ev('world:sk2:cut:' + j); });
      at(t1 + SK.PASS * 0.5, function () { moveTo(r, cx2, m.s.y); fr(r, 3); if (X) X.st.push({ x0: bx, x1: cx2, ys: X.lo ? [m.s.y - 40] : [m.s.y - 46, m.s.y - 30], t: 0, dur: 0.14 }); }); });
    var tS = tP + M.length * SK.PASS, last = M[M.length - 1];
    /* 3: stop past the last man, back to them; chiburi, sheathe, click */
    at(tS, function () { moveTo(r, last.s.x + dir * (SK.STOP_X), last.s.y); fr(r, 6); ev('world:sk2:stop'); });
    at(tS + SK.STOP, function () { fr(r, 7); try { AU.play('whoosh', { gain: 0.2, rate: 1.6 }); } catch (e) {} });
    var tC = tS + SK.STOP + SK.SHEATHE; at(tC, function () { fr(r, 8); try { AU.play('tick', { gain: 0.7 }); } catch (e) {} ev('world:sk2:click'); });
    /* 4: colour back, the slash opens on every chest at once */
    var tO = tC + SK.CLICK; at(tO, function () { if (SK.onColour) { try { SK.onColour(); } catch (eC) {} } tw(SK.OUT, function (k) { if (bd) bd.style.opacity = (SK.BGA * (1 - k)).toFixed(3); silA(a.el, 1 - k); U.forEach(function (Ux) { silK(Ux.p, 1 - k); }); }); ev('world:sk2:colour'); });
    var tH = tO + 60; at(tH, function () { impact(); });
    function impact() { try { AU.play('boom', { gain: 0.6 }); AU.play('slash', { gain: 0.8 }); } catch (e) {} opnRumble('ambSide'); L.camZ(SK.CAM[1][1], SK.CAM[1][2]); L.camShake(SK.SHAKE.px, SK.SHAKE.ms);
      var ang = (dir > 0 ? -1 : 1) * 0.42; /* rising across the chest the way she cut */
      U.forEach(function (Ux, j) { var m = Ux.m, cx3 = Ux.fx, cy3 = Ux.fy - Ux.h * 0.62; if (X) { X.sl.push({ x: cx3, y: cy3, dx: Math.cos(ang) * dir, dy: Math.sin(ang), len: Ux.w * 0.95 * big, big: big, t: 0 }); X.pools.push({ x: cx3, y: cy3, t: 0 });
          for (var z = 0, n = Math.round((X.lo ? 8 : 16) * big); z < n; z++) { var za = ang + (z % 2 ? 1.57 : -1.57) + (Math.random() - 0.5) * 1.1, zv = 70 + Math.random() * 90, zl = 0.25 + Math.random() * 0.15; X.p.push({ x: cx3, y: cy3, vx: Math.cos(za) * zv, vy: Math.sin(za) * zv, l: zl, l0: zl, c: VIO[z % 3] }); } }
        if (Ux.hbr && L.hbrAt) L.hbrAt(Ux, L.REACT[j % L.REACT.length].n, 0); else { L.pupFrame(Ux, 0); L.pupSet(Ux, 2, 0, 3, 1, 1); } try { ev('world:opn:sk:hit:' + m.id); } catch (e) {} if (j < 3) setTimeout(function () { try { AU.play('hit_b', { gain: 0.6 }); } catch (e) {} }, j * 20); });
      if (X) X.frz = 0.09; ev('world:sk2:hit'); var tr = L.now() + 90;
      (function rx() { var e = (L.now() - tr) / 1000; if (!HB.pups) return; if (e < 0) { root.requestAnimationFrame(rx); return; } var allDone = true;
        U.forEach(function (Ux, j) { var R = L.REACT[j % L.REACT.length], v = R.f(Math.min(e, R.T + 0.1), Ux); if (v) { L.pupFrame(Ux, v[5]); L.pupSet(Ux, v[0], v[1], v[2], v[3], v[4]); } if (e < R.T + 0.1) allDone = false; else Ux.down = R.n; });
        if (!allDone) root.requestAnimationFrame(rx); else ev('world:sk2:flat:' + U.map(function (x) { return x.down; }).join(',')); })(); }
    at(tH + SK.CAM[2][0], function () { L.camZ(SK.CAM[2][1], SK.CAM[2][2]); fr(r, 9); });
    at(SK.END, function () { SK.lz = 0; ev('world:sk2:end'); cleanWhenBattle(X); if (r.amb && r.amb.sh === 'sks') r.amb.opn = 0; /* keep her standing where she stopped until the battle screen is up (opnPoseEnd skips a non-opener pose) */ done(); });
    T.sort(function (p, q2) { return p[0] - q2[0]; });
    (function run() { var e = L.now() - t0; while (i < T.length && T[i][0] <= e) { try { T[i][1](); } catch (er) { ev('world:sk2:err:' + (er && er.message)); } i++; } if (i < T.length) root.requestAnimationFrame(run); })(); }
  function clean(X) { var h = SK.home; SK.lz = 0; if (W.pan && W.pan.sk2) W.pan = null; L.pupClean(); fxStop(X); L.camOff(); if (SK.bd) { try { SK.bd.remove(); } catch (e) {} SK.bd = null; } document.querySelectorAll('.skbd').forEach(function (d) { d.remove(); });
    if (h && h.r) { var r = h.r; SK.on = 0; if (r.amb && r.amb.sh === 'sks') { r.amb.opn = 1; try { r.amb.el.style.translate = ''; opnPoseEnd(r); } catch (e) {} } if (h.shd) h.shd.style.visibility = ''; r.el.style.filter = ''; SK.home = null; } /* back on her own spot (hidden behind the battle screen) */
    SK.on = 0; }
  function cleanWhenBattle(X) { var t0 = L.now(); (function w() { var g = document.getElementById('game'), on = g && g.classList.contains('on'); if (on || L.now() - t0 > 6000 || (!W.opnOn && !W.busy && !document.getElementById('wswirl') && L.now() - t0 > 2500)) { clean(X); ev('world:sk2:clean:' + (on ? 'battle' : 'time')); return; } setTimeout(w, 40); })(); }
  var prevS = opnHanabi; opnHanabi = function (r, q, men, who, lv2, flip, done) { if (who !== 'aoi' || root.FFF_SK2_OFF || !IMG.aoi_sks) return prevS.apply(this, arguments); return senko2(r, q, men, who, lv2, flip, done); };
  SK.play = senko2; SK.clean = function () { clean(null); };
  try { if (typeof ofApply === 'function' && W && W.aoi) ofApply('aoi'); } catch (e2) {}
  ev('world:sk2:ready');
} catch (eSK) { try { ev('world:sk2:err:' + (eSK && eSK.message)); } catch (e3) {} } })();
/* @@SENKO2_END */
