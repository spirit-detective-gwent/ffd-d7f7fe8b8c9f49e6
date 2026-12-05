/*GKR2SHOW_BEGIN*/
/* gouki-r2show (Erik t1319u / t1320u / t1323u): round two of Gouki's finale opens with the drain. The camera pans over both stands, purple
 * spirits are pulled out of every spectator, the spectators drop (they DIE: no gore, bodies stay on the court, nobody wakes; Gouki's later
 * fall frees only the students he merely controlled), the spirits stream across and pour into Gouki in a light show. ~8 s, tap to skip.
 * No per-frame loop: WAAPI + a handful of timeouts that all stop at the end; elements are removed. SAVE.gkR2 = 1 keeps the bodies in the
 * stands for the rest of the fight (gkFeedCrowd redraws them) and is cleared when Gouki finally falls. Source: tools/gouki-r2show/gkr2show.js. */
['cafe_stu_fall', 'stu_tanaka_drop', 'stu_mori_drop', 'stu_kimura_drop'].forEach(function (k) { if (!IMG[k]) IMG[k] = wUrl(k); });
var GKR2 = { cw: 340, ch: 280, gy: 270, n: 4 };
function gkR2Dead() { return !!(SAVE.gkR2 && !SAVE.gouki && !SAVE.ch1); }
function gkR2Key(sh) { return sh === 'cafe_stu_map' ? 'cafe_stu_fall' : String(sh).replace(/_map$/, '') + '_drop'; }
function gkR2El(key, x, y, flip, fr) { var sc = SPH / 256, e = document.createElement('div'); e.className = 'wsp gkr2b'; e.dataset.npc = 'gkspec_down';
  e.style.width = (GKR2.cw * sc).toFixed(1) + 'px'; e.style.height = (GKR2.ch * sc).toFixed(1) + 'px'; e.style.backgroundImage = 'url(' + IMG[key] + ')';
  e.style.backgroundSize = (GKR2.n * GKR2.cw * sc).toFixed(1) + 'px ' + (GKR2.ch * sc).toFixed(1) + 'px';
  e.fr = function (f) { e.style.backgroundPosition = (-f * GKR2.cw * sc).toFixed(1) + 'px 0px'; e.dataset.gfr = f; }; e.fr(fr || 0);
  e.style.transform = 'translate3d(' + (x - GKR2.cw * sc / 2).toFixed(1) + 'px,' + (y - GKR2.gy * sc).toFixed(1) + 'px,0)' + (flip ? ' scaleX(-1)' : ''); e.style.zIndex = 100 + Math.round(y) - 30;
  layer.appendChild(e); return e; }
function gkR2Rest(R, sh, p) { var a = lw(R, p), e = gkR2El(gkR2Key(sh), a[0], a[1], p[0] > 640, 3); e.classList.add('dead'); W.ints.push({ el: e }); ev('world:gkr2:body'); }
function gkR2Show(done) {
  var K = cinK(), C = (W.gkCrowd || []).filter(function (c) { return c.s && c.s.el && c.s.el.parentNode; }), g = gkSpr(), R = typeof GYMG !== 'undefined' ? GYMG.arena : null;
  if (!C.length || !g || !R || !W.inside || W.inside.id !== 'gy_arena' || gkR2Dead()) { SAVE.gkR2 = 1; save(); done(); return; }
  SAVE.gkR2 = 1; save(); ev('world:gkr2:start:' + C.length);
  var cut0 = W.cut, busy0 = W.gymBossBusy; W.cut = 1; W.gymBossBusy = 1; W.gkCineArm = 0; /* nothing (Gouki's boss intro, taps) may start while the show runs */
  var Z = { T: [], A: [], E: [], over: 0 }, S0 = W.S, bars0 = !!($('#wcinb') && $('#wcinb').classList.contains('on')), SP = [];
  C.forEach(function (c, i) { var a = lw(R, c.p); c.x = a[0]; c.y = a[1]; c.west = c.p[0] < 640; c.i = i; });
  var WS = C.filter(function (c) { return c.west; }), ES = C.filter(function (c) { return !c.west; });
  function at(ms, fn) { var t = setTimeout(function () { if (!Z.over) fn(); }, Math.round(ms * K)); Z.T.push(t); return t; }
  function T(x, y, s, r) { return 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (s == null ? 1 : s) + ')'; }
  function anim(el, kf, o) { if (!el || !el.animate) return null; o = o || {}; o.duration = Math.max(1, Math.round((o.duration || 600) * K)); if (o.delay) o.delay = Math.round(o.delay * K); var a = el.animate(kf, o); Z.A.push(a); return a; }
  function mk(cls, x, y, z, tag) { var e = document.createElement(tag || 'i'); e.className = cls; e.style.zIndex = z || 5000; e.style.transform = T(x, y, 1, 0); layer.appendChild(e); Z.E.push(e); return e; }
  function fx(id, cls) { var e = document.createElement('div'); e.id = id; if (cls) e.className = cls; document.body.appendChild(e); Z.E.push(e); return e; }
  function view(P, z, fy) { var S = S0 * z, cw = W.vw / S, ch = W.vh / S, x = Math.max(0, Math.min(MW - cw, P[0] - cw / 2)), y = P[1] - ch * (fy || 0.55); if (cw >= MW) x = (MW - cw) / 2; y = ch >= MH ? (MH - ch) / 2 : Math.max(0, Math.min(MH - ch, y)); return { S: S, x: x, y: y }; }
  function pan(P, z, ms, fy) { sotaCamGo([view(P, z, fy)], Math.round(ms * K), 'cubic-bezier(.45,0,.25,1)', null); }
  function mid(L) { var x = 0, y = 0; L.forEach(function (c) { x += c.x; y += c.y; }); return [x / L.length, y / L.length]; }
  function gp() { return [g.x, g.y - SPH * (g.k || 1) * 0.6]; }
  var vig = fx('gkr2V'), flash = fx('gkr2F'), tap = fx('gkr2T'); tap.innerHTML = '<i>Tap to skip</i>'; vig.offsetWidth; vig.classList.add('on'); cinBars(1);
  tap.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); end(1); });
  function bodyOf(c) { if (!c.b) { c.b = gkR2El(gkR2Key(c.sh), c.x, c.y, !c.west, 0); Z.E.push(c.b); } return c.b; }
  function leave(c, j) { /* the spirit tears out of the chest and hovers; the body drops */
    var x = c.x, y = c.y - SPH * 0.5, hx = x + ((c.i % 3) - 1) * 16, hy = y - 56 - (c.i % 3) * 12, e = mk('gkr2sp', x, y);
    e.style.opacity = 0; anim(e, [{ transform: T(x, y, 0.3, 0), opacity: 0 }, { transform: T(x + 6, y - 30, 0.9, 8), opacity: 1, offset: 0.45 }, { transform: T(hx, hy, 1, -4), opacity: 1 }], { duration: 1050, easing: 'ease-out', fill: 'forwards' });
    SP.push({ e: e, x: hx, y: hy, w: c.west });
    c.s.el.classList.add('gkr2tug'); if (j === 0) AU.play('swirl', { gain: 0.5 });
    at(420, function () { var b = bodyOf(c); c.s.el.style.visibility = 'hidden'; c.s.el.classList.remove('gkr2tug'); AU.play('tap', { gain: 0.3 });
      at(140, function () { b.fr(1); }); at(300, function () { b.fr(2); AU.play('place', { gain: 0.35 }); }); at(460, function () { b.fr(3); b.classList.add('dead'); }); }); }
  function pour(sp, j) { var G = gp(), x0 = sp.x, y0 = sp.y, mx = (x0 + G[0]) / 2 + (sp.w ? -30 : 30), my = Math.min(y0, G[1]) - 90 - (j % 3) * 18, a1 = Math.atan2(my - y0, mx - x0) * 180 / Math.PI - 90, a2 = Math.atan2(G[1] - my, G[0] - mx) * 180 / Math.PI - 90;
    var kf = function (o) { return [{ transform: T(x0, y0, 1.4, a1), opacity: o }, { transform: T(mx, my, 1.7, a1), opacity: o, offset: 0.5 }, { transform: T(G[0], G[1], 0.9, a2), opacity: o, offset: 0.92 }, { transform: T(G[0], G[1], 0.2, a2), opacity: 0 }]; };
    anim(sp.e, kf(1), { duration: 1500, easing: 'cubic-bezier(.45,0,.75,.65)', fill: 'forwards' });
    for (var q = 1; q <= 4; q++) { var t = mk('gkr2sp tr', x0, y0); t.style.opacity = 0; anim(t, kf(0.6 - q * 0.11), { duration: 1500, delay: q * 80, easing: 'cubic-bezier(.45,0,.75,.65)', fill: 'both' }); }
    at(1450, function () { var gl = mk('gkr2spark', G[0], G[1], 5001); anim(gl, [{ transform: T(G[0], G[1], 0.3, 0), opacity: 0.95 }, { transform: T(G[0], G[1], 1.5, 0), opacity: 0 }], { duration: 360, fill: 'forwards' }); if (j % 3 === 0) AU.play('tick', { gain: 0.35 }); }); }
  function ring(x, y, d) { var e = mk('gkr2ring', x, y, 4990); e.style.opacity = 0; anim(e, [{ transform: T(x, y, 0.2, 0), opacity: 0.95 }, { transform: T(x, y, 4.6, 0), opacity: 0 }], { duration: 1000, delay: d || 0, easing: 'ease-out', fill: 'both' }); }
  function beam(x, y, r, d) { var e = mk('gkr2beam', x, y - 560, 4980); e.style.opacity = 0; anim(e, [{ transform: T(x, y - 560, 1, r) + ' scaleY(0)', opacity: 0 }, { transform: T(x, y - 560, 1, r) + ' scaleY(1)', opacity: 1, offset: 0.25 }, { transform: T(x, y - 560, 1.4, r) + ' scaleY(1)', opacity: 0.85, offset: 0.7 }, { transform: T(x, y - 560, 0.3, r) + ' scaleY(1)', opacity: 0 }], { duration: 1500, delay: d || 0, fill: 'both' }); }
  function end(skip) { if (Z.over) return; Z.over = 1; Z.T.forEach(clearTimeout); Z.A.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    C.forEach(function (c) { var b = bodyOf(c); b.fr(3); b.classList.add('dead'); W.ints.push({ el: b }); c.s.el.style.visibility = 'hidden'; c.s.el.classList.remove('gkr2tug'); });
    Z.E.forEach(function (e) { if (e.parentNode && !(e.classList && e.classList.contains('gkr2b'))) e.remove(); });
    sotaCamEnd(); camera(true); if (!bars0) cinBars(0); if (g.gkPose !== 0) gkStage(0); if (g.el) { g.el.classList.add('gkaura'); setTimeout(function () { if (g.el) g.el.classList.remove('gkaura'); }, 1400); }
    W.cut = cut0; W.gymBossBusy = busy0 || 0; W.gkCineArm = 0;
    ev('world:gkr2:' + (skip ? 'skip' : 'end')); setTimeout(done, 30); }
  /* the show (1x ms) */
  g.el.classList.add('gkaura'); AU.play('rumble', { gain: 0.5 }); pan(mid(WS.length ? WS : C), 1.5, 1250, 0.6);
  at(700, function () { tap.classList.add('on'); });
  WS.forEach(function (c, j) { at(1050 + j * 210, function () { leave(c, j); }); });
  at(2950, function () { pan(mid(ES.length ? ES : C), 1.5, 1050, 0.6); });
  ES.forEach(function (c, j) { at(3550 + j * 210, function () { leave(c, j); }); });
  at(4800, function () { pan(gp(), 0.85, 1000, 0.55); AU.play('charge', { gain: 0.7 }); });
  at(5500, function () { AU.play('swirl', { gain: 0.6 });
    var A = SP.filter(function (s) { return s.w; }), B = SP.filter(function (s) { return !s.w; }), L = []; for (var u = 0; u < Math.max(A.length, B.length); u++) { if (A[u]) L.push(A[u]); if (B[u]) L.push(B[u]); }
    L.forEach(function (sp, j) { at(j * 120, function () { pour(sp, j); }); }); });
  at(6700, function () { pan(gp(), 1.35, 1000, 0.56); var G = gp(), fy = g.y; var gl = mk('gkr2glow', G[0], G[1], 99); anim(gl, [{ transform: T(G[0], G[1], 0.4, 0), opacity: 0 }, { transform: T(G[0], G[1], 1.1, 0), opacity: 0.9, offset: 0.3 }, { transform: T(G[0], G[1], 0.8, 0), opacity: 0.5, offset: 0.55 }, { transform: T(G[0], G[1], 1.6, 0), opacity: 0.95, offset: 0.8 }, { transform: T(G[0], G[1], 2.4, 0), opacity: 0 }], { duration: 1700, fill: 'both' });
    beam(g.x, fy, -16, 0); beam(g.x, fy, 0, 120); beam(g.x, fy, 16, 240); ring(g.x, fy, 0); ring(g.x, fy, 260); AU.play('rumble', { gain: 0.6 }); });
  at(7700, function () { var G = gp(); flash.classList.add('on'); anim(flash, [{ opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { opacity: 0 }], { duration: 560, fill: 'none' }); wShake(); AU.play('boom', { gain: 0.85 }); AU.play('shatter', { gain: 0.4 }); setTimeout(function () { AU.play('gong', { gain: 0.45 }); }, 120);
    ring(g.x, g.y, 0); ring(g.x, g.y, 200); gkStage(0); at(380, function () { wShake(); }); });
  at(8450, function () { vig.classList.remove('on'); });
  at(8900, function () { end(0); });
  at(11500, function () { end(0); }); /* safety */
}
/*GKR2SHOW_END*/
