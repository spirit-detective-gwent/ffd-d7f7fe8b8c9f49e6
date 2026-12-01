/* painted2 hook (serve-time injection into the battle scope). Ryo only.
 * Board: a painted layered Ryo (same painter as the close-up, rendered at board scale through a rear 3/4 board camera) runs up, plants, and drives
 * a 3/4 punch into the enemy, with a small push-in + tilt (no cut), hit-stop, fox-fire burst, head snap + knock-back slide, light shake.
 * Close-ups (single / double / triple / finisher A): board run-up -> push-in + speed lines + fox-fire smear (~250 ms) -> the first prototype's
 * over-the-shoulder shots with the painted Ryo (he enters mid-stride) -> white flash -> board for the knock-back + HP. rAF only while playing. */
(function () {
  if (root._P2_ENG) return; root._P2_ENG = 1; if (root.P2_ON == null) root.P2_ON = 1;
  var Lb = root.OTS_LIB, SHX = root.OTS_SH, FX = root.P_DRAW, CHR = root.OTS_CH, RYAW = 0.24;
  function pose(b, o) { var p = JSON.parse(JSON.stringify(b)); for (var k in o) p[k] = o[k]; return p; }
  var FACE = [0.0, 1.6, 1.26];
  var G0 = { rx: 0, rz: 0, cr: 0.07, yh: 0.38, yc: 0.45, ln: 0.08, rl: 0, hy: -0.15, hp: 0.06, fl: [-0.08, 1.45, 0.36], fr: [0.1, 1.42, 0.12], pl: [-0.5, -0.8, -0.1], pr: [0.6, -0.8, -0.2], ftl: [-0.15, 0, 0.26], ftr: [0.17, 0, -0.22], kl: [-0.2, 0, 1], kr: [0.25, 0, 1] };
  var WIND = pose(G0, { rz: -0.05, cr: 0.13, yh: 0.7, yc: 1.1, ln: 0.03, rl: -0.05, hy: -0.55, fr: [0.8, 1.16, -0.22], pr: [0.5, -0.6, -0.6], fl: [-0.04, 1.47, 0.44], pl: [-0.6, -0.7, 0.1] });
  var WINDS = pose(G0, { cr: 0.14, yh: 0.6, yc: 0.85, hy: -0.4, ln: 0.12, fr: [0.34, 1.36, -0.16], pr: [0.6, -0.6, -0.5], fl: [-0.05, 1.47, 0.42], ftl: [-0.15, 0, 0.4] });
  var DRIVE = pose(G0, { rz: 0.4, cr: 0.1, yh: -0.22, yc: -0.48, ln: 0.22, rl: 0.05, hy: 0.15, fr: FACE, pr: [0.5, -0.6, 0], fl: [-0.12, 1.42, 0.32], pl: [-0.6, -0.7, 0], ftl: [-0.16, 0, 0.78], ftr: [0.14, 0, 0.02] });
  var FOLLOW = pose(DRIVE, { rz: 0.45, yh: -0.32, yc: -0.72, ln: 0.25, fr: [-0.1, 1.56, 1.36] });
  var RUNA = pose(G0, { cr: 0.13, ln: 0.34, yc: 0.12, yh: -0.08, hy: 0, fl: [-0.2, 1.2, 0.4], pl: [-0.6, -0.6, 0.2], fr: [0.27, 1.02, -0.22], pr: [0.6, -0.6, -0.4], ftl: [-0.1, 0.2, 0.5], ftr: [0.12, 0, -0.45], kl: [-0.1, 0.3, 1], kr: [0.1, 0, 1] });
  var RUNB = pose(G0, { cr: 0.13, ln: 0.34, yc: -0.12, yh: 0.08, hy: 0, fl: [-0.26, 1.02, -0.22], pl: [-0.6, -0.6, -0.4], fr: [0.2, 1.2, 0.4], pr: [0.6, -0.6, 0.2], ftl: [-0.12, 0, -0.45], ftr: [0.1, 0.2, 0.5], kl: [-0.1, 0, 1], kr: [0.1, 0.3, 1] });
  root.P2_POSES = { G0: G0, RUNA: RUNA, RUNB: RUNB, WIND: WIND, WINDS: WINDS, DRIVE: DRIVE, FOLLOW: FOLLOW };
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; } function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); } function lerp(a, b, u) { return a + (b - a) * u; }
  var EI = function (u) { return u * u; }, EO = function (u) { return 1 - (1 - u) * (1 - u); }, EIO = function (u) { return u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); };
  function runTrack(tr, t0, t1, ph) { for (var t = t0, i = ph || 0; t <= t1; t += 95, i++) tr.push([t, i % 2 ? RUNB : RUNA, 'io']); return tr; }
  /* ---------- board camera: rear 3/4 from his right, figure height matched to the board figure ---------- */
  /* ONE Ryo model (Erik t1065u): the board run-up / attack figure uses the v4 standing camera, scale, slim build and board painter (p2_boardfig.js) */
  var BUILD = { yaw: RYAW, tor: 0.42, sw: 0.155, ua: 0.27, fa: 0.27, s: root.P2_RYO_SCALE || (root.P2_RYO_SCALE = 0.81) }; /* Erik t1067u: a little shorter (uniform, about his feet); calib() re-aims the fist with this build */
  var BCAM = { p: [1.25, 2.35, -5.3], t: [0.0, 1.0, 0.4] }, bfov = 0.45;
  function bcam(ax, ay, Ws, Hs) { Lb.setWH(Ws, Hs); return Lb.cam({ p: BCAM.p, t: BCAM.t, fov: bfov, cx: ax / Ws, cy: ay / Hs }); }
  function calib(G, Ws, Hs) { Lb.setWH(Ws, Hs); bfov = 0.45; var B = bcam(Ws / 2, Hs / 2, Ws, Hs), J = Lb.solve(G0, { yaw: RYAW }), hd = Lb.P(B, Lb.add(J.head, [0, 0.13, 0])), ft = Lb.P(B, [0, 0, 0]); bfov *= G.rh * (root.P2_STAND_SCALE || 1.18) / Math.max(1, ft.y - hd.y);
    B = bcam(Ws / 2, Hs / 2, Ws, Hs); var Jd = Lb.solve(DRIVE, BUILD), fi = Lb.P(B, Jd.fiR), f0 = Lb.P(B, [0, 0, 0]), f1 = Lb.P(B, Jd.pel);
    var face = [G.fx - G.fh * 0.02, G.fy - G.fh * 0.84]; return { foot: [f0.x - Ws / 2, f0.y - Hs / 2], C: [face[0] - (fi.x - Ws / 2), face[1] - (fi.y - Hs / 2)] }; }
  /* ---------- the board shots ---------- */
  function boardPlan(kind, G, K) {
    var H = [G.rx - K.foot[0], G.ry - K.foot[1]], C = K.C, dv = [C[0] - H[0], C[1] - H[1]], dl = Math.hypot(dv[0], dv[1]) || 1, u = [dv[0] / dl, dv[1] / dl], pw = kind === 'power';
    var back = pw ? 26 : 14, C2 = [C[0] - u[0] * back, C[1] - u[1] * back], tRun = 300, tLoad = pw ? 720 : 385, tc = pw ? 760 : 425, stop = pw ? 120 : 75, tBack = tc + (pw ? 300 : 240), dur = tBack + 260;
    var tr = [[0, G0]]; runTrack(tr, 60, tRun - 40); tr.push([tRun, pw ? WINDS : WINDS, 'o']); if (pw) { tr.push([tRun + 120, pose(WIND, { cr: 0.2, yc: 1.2, fr: [0.82, 1.12, -0.28] }), 'o']); tr.push([tLoad, pose(WIND, { cr: 0.22, yc: 1.24, fr: [0.84, 1.1, -0.3] }), 'l']); } else tr.push([tLoad, pose(WINDS, { cr: 0.16, yc: 0.95 }), 'l']);
    tr.push([tc, DRIVE, 'x']); tr.push([tc + 60, DRIVE]); tr.push([tc + 200, FOLLOW, 'o']); tr.push([tBack, G0, 'io']); runTrack(tr, tBack + 40, dur - 40, 1); tr.push([dur, G0, 'io']);
    var S = { who: 'ryo', pose: tr, hits: [{ t: tc, arm: 'R', big: pw ? 1 : 0 }] };
    function tb(t) { return t < tc ? t : t < tc + stop ? tc : t - stop; }
    return { S: S, dur: dur + stop, kind: kind, imp: [tc + 10], tc: tc, stop: stop, at: function (t) {
      var b = tb(t), a; if (b < 60) a = H; else if (b < tRun) { var q = EIO(seg(b, 60, tRun)); a = [lerp(H[0], C2[0], q), lerp(H[1], C2[1], q) - Math.abs(Math.sin((b - 60) / 95 * Math.PI)) * 2.5]; }
      else if (b < tLoad) a = [C2[0] - u[0] * (pw ? 4 : 2) * seg(b, tRun, tLoad), C2[1] - u[1] * (pw ? 4 : 2) * seg(b, tRun, tLoad) + (pw ? Math.sin(b / 21) * seg(b, tRun + 100, tLoad) : 0)];
      else if (b < tc) { var q2 = EI(seg(b, tLoad, tc)); a = [lerp(C2[0], C[0], q2), lerp(C2[1], C[1], q2)]; } else if (b < tBack) a = C; else { var q3 = EIO(seg(b, tBack, dur)); a = [lerp(C[0], H[0], q3), lerp(C[1], H[1], q3) - Math.abs(Math.sin((b - tBack) / 95 * Math.PI)) * 2.5]; }
      var z = 1 + (pw ? 0.28 : 0.18) * (t < tc ? EIO(seg(t, pw ? 280 : 220, tc)) : t < tc + stop + 260 ? 1 : 1 - EIO(seg(t, tc + stop + 260, dur + stop - 40)));
      var glow = pw ? (b < tRun ? 0 : b < tc ? 0.15 + 0.85 * EI(seg(b, tRun, tLoad)) : b < tc + 140 ? 1 - seg(b, tc, tc + 140) : 0) : (b >= tLoad - 40 && b < tc + 80 ? 0.5 : 0);
      var dt = t - tc, sh = dt > 0 && dt < stop + 200 ? (pw ? 4 : 2) * (1 - dt / (stop + 200)) : 0;
      return { b: b, a: a, zoom: z, tilt: (pw ? 2.6 : 1.5) * (z - 1) / (pw ? 0.28 : 0.18) * (u[0] < 0 ? -1 : 1), glow: glow, dt: dt, shake: sh, flash: dt >= 0 && dt < 45 ? (pw ? 0.6 : 0.3) : 0, foe: foeR(dt, stop, pw), u: u };
    } };
  }
  function foeR(dt, stop, big) { if (dt < 0) return null; var v = dt < stop ? 0 : dt - stop, k = big ? 1.7 : 1; return { white: dt < Math.min(stop, 70) ? 1 : 0, red: dt < stop ? 0 : Math.max(0, 0.75 - v / 220), snap: dt < stop ? 0.35 : v < 60 ? lerp(0.35, 1, EO(v / 60)) : Math.max(0, 1 - (v - 60) / 380), slide: (big ? 24 : 12) * (dt < stop ? 0.15 : v < 100 ? EO(v / 100) : Math.max(0, 1 - (v - 100) / 460)), rot: 0.07 * k * (v < 100 ? EO(v / 100) : Math.max(0, 1 - (v - 100) / 460)), sq: big && v < 140 ? 1 - 0.07 * Math.sin(v / 140 * Math.PI) : 1 }; }
  /* ---------- close-up shots: the first prototype's shots, entered mid-stride ---------- */
  function otsShot(kind) { var s = SHX.SH[kind](); var p0 = s.pose[0][1], first = s.pose[1] ? s.pose[1][0] : 120;
    s.pose[0] = [0, pose(RUNA, { rz: -0.35, ftl: [-0.1, 0.18, 0.15], ftr: [0.12, 0, -0.75] })]; if (s.pose[1] && s.pose[1][1] === p0) s.pose.splice(1, 0, [Math.min(first, 110) * 0.6, RUNB, 'io']); else s.pose.splice(1, 0, [Math.min(first, 120) * 0.5, RUNB, 'io']);
    var c0 = JSON.parse(JSON.stringify(s.cam[0][1])); c0.p = [c0.p[0], c0.p[1] - 0.05, c0.p[2] - 0.35]; s.cam.splice(1, 0, [Math.min(first, 120), s.cam[0][1], 'o']); s.cam[0] = [0, c0];
    s.lines = [[0, 0.8]].concat(s.lines.filter(function (k) { return k[0] > 60; })); return s; }
  /* ---------- assets ---------- */
  var R = {}, bc = null, oc = null;
  function L(k, src) { var i = new Image(); i.decoding = 'async'; R[k] = i; return FX.idleLoad(i, src); } /* v6.5.70 perf: src set in an idle slot; users skip it until loaded */
  function okI(i) { return !!(i && i.complete && i.naturalWidth > 0); }
  root.P2_PREP = function () { bgIdle(); var AI = (root.ASSETS && root.ASSETS.img) || {}; if (!R.fire1) { for (var i = 0; i < 4; i++) L('fire' + i, 'fire/phase' + i + '.webp'); root.P2.fireIm = [R.fire1, R.fire2, R.fire3, R.fire2]; }
    var F = figOf(1) || {}, base = String(F.key || '').replace(/_fig$/, ''); if (R._foe !== base) { R._foe = base; var u = AI[base]; R.foeHi = typeof u === 'string' && u.indexOf('data:') === 0 ? L('foeHi', u) : null; R.foeInfo = FX.FOE[base] || FX.FOE0; }
    return true; }; /* v6.5.70: the flames draw once loaded (fireAt skips them until then); never fall back to the hidden old sprite */
  function stage() { return document.querySelector('#stage'); }
  function boardCv() { var st = stage(); if (!bc) { bc = document.createElement('canvas'); bc.id = 'p2Board'; bc.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:60'; } if (bc.parentNode !== st) st.appendChild(bc); bc.style.display = ''; return bc; }
  function otsCv() { if (!oc) { oc = document.createElement('canvas'); oc.id = 'p2Ots'; oc.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9000;pointer-events:none;display:none'; document.body.appendChild(oc); } return oc; }
  function figCv(si) { return sideEl(si).querySelector('canvas.fig'); }
  root.__P2FIG0 = function () { return figCv(0); };
  var BGC = null; function bgIdle() { FX.idleRun(function () { BGC = { c: snapBG(), t: performance.now() }; }); } /* v6.5.70 perf: the blurred close-up backdrop is snapshotted in idle time (battle start, after each strike), not on the strike's first frame */
  function snapBG() { var c = document.createElement('canvas'); c.width = 65; c.height = 141; var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; ['bfxB', 'bfxA'].forEach(function (id) { var e = document.getElementById(id); if (e) try { x.drawImage(e, 0, 0, 65, 141); } catch (er) {} }); return c; }
  function snapFoe() { var f = figCv(1); if (!f) return null; var c = document.createElement('canvas'); c.width = f.width; c.height = f.height; c.getContext('2d').drawImage(f, 0, 0); return c; }
  function lethal() { var b = ST.b; try { return !!(b && (b.over || (b.s[1] && b.s[1].hp <= 0))); } catch (e) { return false; } }
  function snd(k, o) { try { AU.play(k, o || {}); } catch (e) {} }
  /* draw the painted rig on the board canvas */
  var lay = null, bOff = null, hairS = { p: null, v: [0, 0], tl: 0 };
  function drawBoardRyo(g, plan, st, Ws, Hs, t) { var B = bcam(st.a[0], st.a[1], Ws, Hs), p = Lb.sample(plan.S.pose, st.b), J = Lb.solve(p, BUILD), ft = Lb.P(B, [J.pel[0], 0, J.pel[2]]);
    var rh = Math.max(20, Lb.P(B, [J.pel[0], 0, J.pel[2]]).y - Lb.P(B, Lb.add(J.head, [0, 0.13, 0])).y);
    g.save(); g.globalAlpha = 0.4; g.fillStyle = '#05040a'; g.beginPath(); g.ellipse(ft.x, ft.y, rh * 0.17, rh * 0.04, 0, 0, 7); g.fill(); g.restore();
    root.P2.s = plan.S; root.P2.tw = st.b; root.P2.tr = t;
    /* hair: damped spring on the head's screen velocity (same feel as the standing figure) + whip on impact */
    var hp = Lb.P(B, J.head), dtm = Math.max(1, Math.min(50, t - hairS.tl)); if (!hairS.p || t < hairS.tl) { hairS.p = hp; hairS.v = [0, 0]; }
    var vx = -(hp.x - hairS.p.x) / dtm * 16 * 0.5, vy = -(hp.y - hairS.p.y) / dtm * 16 * 0.5; hairS.v = [hairS.v[0] + (Math.max(-3, Math.min(3, vx)) - hairS.v[0]) * 0.18, hairS.v[1] + (Math.max(-3, Math.min(3, vy)) - hairS.v[1]) * 0.18]; hairS.p = hp; hairS.tl = t;
    var hv = [hairS.v[0], hairS.v[1]], dh = st.dt != null ? st.dt : -1; if (dh > 0 && dh < 600) { var wh = (1 - Math.exp(-dh / 25)) * Math.exp(-dh / 170) * Math.cos(dh / 52) * 3.5; hv[0] += wh; hv[1] -= wh * 0.6; }
    var c = g.canvas; if (!bOff) bOff = document.createElement('canvas'); if (bOff.width !== c.width || bOff.height !== c.height) { bOff.width = c.width; bOff.height = c.height; }
    var tr = g.getTransform(), o = bOff.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, bOff.width, bOff.height); o.setTransform(tr);
    root.P2_BOARDFIG.draw(o, B, J, { t: t, hairV: hv, glow: 1, swing: hv[0] * 1.4 });
    var gl = Math.max(0, Math.min(1, st.glow || 0)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(255,130,45,' + (0.55 + 0.4 * gl).toFixed(2) + ')'; g.shadowBlur = (3.5 + 6 * gl) * (tr.a || 1); var fb = FX.figBox(B, J, bOff, tr.a || 1, rh * 0.45); if (fb) g.drawImage(bOff, fb.x, fb.y, fb.w, fb.h, fb.x, fb.y, fb.w, fb.h); g.restore(); /* v6.5.70 perf: glow on the figure's box only */
    if (root.P2_DBG) { var fz = Lb.P(B, J.fiR); root.P2_DBG.last = { ht: Lb.P(B, Lb.add(J.head, [0, 0.13 * J.S, 0])).y, ft: ft.y, fx: fz.x, fy: fz.y, dt: st.dt, kind: plan.kind }; if (st.dt != null && st.dt >= 0 && st.dt < 30) root.P2_DBG.contact = root.P2_DBG.last; }
    return { fist: Lb.P(B, J.fiR) }; }
  function perform(kind, si, impact) { return new Promise(function (res) {
    var st0 = stage(), sr = st0.getBoundingClientRect(), c = boardCv(), dpr = root.P2_LOWRES ? 1 : Math.min(2, root.devicePixelRatio || 1), od = Math.min(dpr, root.P2_OTSRES || 9), fr0 = figCv(0), fr1 = figCv(1), a = fr0.getBoundingClientRect(), b = fr1.getBoundingClientRect(), Ws = sr.width, Hs = sr.height;
    c.width = Math.round(Ws * dpr); c.height = Math.round(Hs * dpr); c.style.width = Ws + 'px'; c.style.height = Hs + 'px';
    var G = { rx: a.left + a.width / 2 - sr.left, ry: a.bottom - sr.top, rh: a.height, fx: b.left + b.width / 2 - sr.left, fy: b.bottom - sr.top, fh: b.height }, K = calib(G, Ws, Hs);
    var foeIm = snapFoe(), bg = (BGC && performance.now() - BGC.t < 30000 ? BGC.c : snapBG()), g = c.getContext('2d'), o = otsCv(), og = o.getContext('2d'), Wd = innerWidth, Hd = innerHeight, ring = sideEl(0).querySelector('.ring'); o.width = Math.round(Wd * od); o.height = Math.round(Hd * od);
    var board = kind === 'jab' || kind === 'power', plan = board ? boardPlan(kind, G, K) : null, s = board ? null : otsShot(kind === 'finA' ? 'finHold' : kind), kill = kind === 'finA';
    /* close-up flow: board run-up plan toward the contact point (interrupted by the transition), then the shot, then the board after */
    var A0 = 190, CUT = A0 + 185, T1 = s ? CUT + s.dur + 40 : 0, runPlan = board ? null : boardPlan('jab', G, K), after = 680, imgs = R.foeHi && okI(R.foeHi) ? { hi: R.foeHi, neck: 0.15 } : { fig: (figOf(1) || {}).im, hurt: null };
    var nh = s ? s.hits.length : 1, dur = board ? plan.dur : (kill ? T1 + 60 : T1 + after + 300); var impT = board ? plan.imp : (kill ? [T1 + 20] : s.hits.map(function (h, i) { return T1 + 30 + i * 120; }));
    if (root.P2_LIVE) root.P2_LIVE.pause(); fr0.style.visibility = 'hidden'; if (ring) ring.style.visibility = 'hidden'; var sfx = SFX; SFX = null; var cueAt = (board || !s || !s.hits || !s.hits.length) ? impT[0] : CUT + s.hits[0].t, cq = sfxPlan(sfx, cueAt), mute = cq.length > 0; var t0 = performance.now(), fired = {}, org = null, nF = 0, work = 0, worst = 0; ev('p2:in:' + kind); snd('whoosh', { gain: 0.6 });
    function clean(keep) { var gmC = document.getElementById('game'); if (gmC && gmC.style.visibility === 'hidden') gmC.style.visibility = ''; st0.style.transform = ''; st0.style.transformOrigin = ''; o.style.display = 'none'; fr1.style.visibility = ''; if (!keep) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); c.style.display = 'none'; /* v6.5.70 perf: no idle full-stage layer */ fr0.style.visibility = ''; if (ring) ring.style.visibility = ''; } if (root.P2_LIVE) root.P2_LIVE.resume(keep); }
    var over = false, wd = setTimeout(function () { ev('p2:watchdog'); finish(true); }, dur + 2000); function onVis() { if (document.hidden) { ev('p2:hidden'); finish(true); } } document.addEventListener('visibilitychange', onVis);
    var lastNow = 0, fIv = [], fLast = 0; /* v6.5.70 perf: a device that can't hold ~40 fps steps the close-up canvas down (2 -> 1 -> 0.75 -> 0.5x pixels) and the board canvas to 1x, remembered for later strikes; fast devices keep full resolution */
    function adapt(nw) { if (fLast) { fIv.push(nw - fLast); if (fIv.length >= 4) { var m = fIv.slice().sort(function (x, y) { return x - y; })[2]; fIv = [];
      if (m > 24) { var showing = o.style.display === 'block'; if (showing && od > 0.5) { od = m > 40 ? 0.5 : od > 1 ? 1 : od > 0.75 ? 0.75 : 0.5; root.P2_OTSRES = od; o.width = Math.round(Wd * od); o.height = Math.round(Hd * od); ev('p2:lowres:ots:' + od); }
        else if (!showing && dpr > 1) { dpr = 1; root.P2_LOWRES = 1; c.width = Math.round(Ws); c.height = Math.round(Hs); ev('p2:lowres:board'); } } } } fLast = nw; }
    var lastNow = 0; /* the game's pause / hidden hold (FFF_HELD, its timers are frozen too): the strike clock waits with it */
    function frame() { if (over) return; var nw = performance.now(); if (root.FFF_HELD) { t0 += nw - (lastNow || nw); lastNow = nw; requestAnimationFrame(frame); return; } lastNow = nw; adapt(nw); try { step(); } catch (eF) { ev('p2:err:' + (eF && eF.message)); finish(true); } }
    function step() {
      var t = performance.now() - t0, w0 = performance.now(); nF++;
      cq.forEach(function (c, i) { if (t >= c.t && !fired['q' + i]) { fired['q' + i] = 1; try { c.f(); } catch (eQ) {} } }); impT.forEach(function (ti, i) { if (t >= ti && !fired['i' + i]) { fired['i' + i] = 1; ev('p2:impact:' + (i + 1)); impact(i); } });
      var cuOwn = !board && t >= CUT && t < T1; /* v6.5.70 perf: the full-screen close-up owns the frame -> no board work under it */ g.setTransform(dpr, 0, 0, dpr, 0, 0); if (!cuOwn || !fired.cuc) { g.clearRect(0, 0, Ws, Hs); if (cuOwn) fired.cuc = 1; } var gmE = document.getElementById('game'); if (gmE) { var hv0 = cuOwn && t > CUT + 40 ? 'hidden' : ''; if (gmE.style.visibility !== hv0) gmE.style.visibility = hv0; } /* v6.5.70 perf: the opaque close-up covers the screen -> the battle page under it is not composited */ var showO = false, foeState = null, flash = 0, stT = '', origin = null; /* Ryo + his FX go on a layer composited AFTER the foe, so the foe's purple aura never paints over him (Erik t1066u) */ if (!lay) lay = document.createElement('canvas'); if (lay.width !== c.width || lay.height !== c.height) { lay.width = c.width; lay.height = c.height; } var gl = lay.getContext('2d'); gl.setTransform(1, 0, 0, 1, 0, 0); if (!cuOwn) gl.clearRect(0, 0, lay.width, lay.height); gl.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (board) { var bs = plan.at(t); origin = [K.C[0], K.C[1] - 20]; stT = 'translate(' + (Math.sin(t * 0.09) * bs.shake).toFixed(1) + 'px,' + (Math.cos(t * 0.11) * bs.shake).toFixed(1) + 'px) rotate(' + bs.tilt.toFixed(2) + 'deg) scale(' + bs.zoom.toFixed(3) + ')';
        if (bs.foe) foeState = bs.foe; var bf = drawBoardRyo(gl, plan, bs, Ws, Hs, t);
        if (bs.dt >= 0 && bs.dt < 420) { FX.burst(gl, bf.fist[0] || bf.fist.x, bf.fist.y, bs.dt / (plan.kind === 'power' ? 380 : 300), plan.kind === 'power' ? 1 : 0, 5, G.rh / (plan.kind === 'power' ? 300 : 340)); if (plan.kind === 'power' && bs.dt < 200) FX.fireAt(gl, { fire1: R.fire1, fire2: R.fire2, fire3: R.fire3 }, bf.fist.x, bf.fist.y, G.rh * (0.6 + bs.dt / 200), t, 1 - bs.dt / 200, 0); }
        if (bs.glow > 0.05 && plan.kind === 'power') FX.fireAt(gl, { fire1: R.fire1, fire2: R.fire2, fire3: R.fire3 }, bf.fist.x, bf.fist.y - 3, G.rh * (0.25 + 0.45 * bs.glow), t, Math.min(1, bs.glow * 1.1));
        flash = bs.flash; if (bs.dt >= 0 && !fired.h) { fired.h = 1; ev('p2:contact'); (mute || snd('hit', { gain: 0.9 })); }
      } else if (t < CUT) { /* run-up on the board + push-in */ var rs = runPlan.at(Math.min(t, 290)); rs.b = t < 60 ? 0 : Math.min(t, 290); rs.glow = 0; drawBoardRyo(gl, runPlan, rs, Ws, Hs, t);
        if (t >= A0) { if (!org) org = [rs.a[0], rs.a[1] - G.rh * 0.55]; var zq = EI(seg(t, A0, A0 + 170)); origin = org; stT = 'rotate(' + (-3 * zq).toFixed(2) + 'deg) scale(' + (1 + 1.6 * zq).toFixed(3) + ')'; if (!fired.sw) { fired.sw = 1; ev('p2:push'); snd('whoosh', { gain: 0.9, rate: 1.3 }); } }
        if (t > A0 + 20) showO = true;
      } else if (t < T1) { showO = true; } else if (!kill) { /* back on the board: follow-through at the contact point, knock-back, then home */
        var v = t - T1, ph = { b: v < 260 ? plan2b('f') : 0, a: K.C, glow: 0 }, bp = runPlan; var bsx = bp.at(v < 360 ? bp.tc + 120 : bp.tc + 75 + 240 + (v - 360) * 0.95);
        if (v < 360) { bsx.a = K.C; } drawBoardRyo(gl, bp, bsx, Ws, Hs, t); foeState = foeR(v, 0, true); flash = v < 80 ? 0.9 * (1 - v / 80) : 0; if (!fired.ob) { fired.ob = 1; ev('p2:ots:out'); }
      } else { var hs = runPlan.at(runPlan.tc + 120); hs.a = K.C; drawBoardRyo(gl, runPlan, hs, Ws, Hs, t); flash = t - T1 < 80 ? 0.9 * (1 - (t - T1) / 80) : 0; if (!fired.ob) { fired.ob = 1; ev('p2:ots:out'); } }
      if (stT && origin) { st0.style.transformOrigin = origin[0] + 'px ' + origin[1] + 'px'; st0.style.transform = stT; } else if (st0.style.transform) st0.style.transform = '';
      if (foeState && foeIm) { fr1.style.visibility = 'hidden'; var sl = foeState.slide || 0, uu = (board ? plan : runPlan).at(t).u;
        FX.drawFoe(g, foeIm, 'fb' + kind, G.fx + uu[0] * sl, G.fy + uu[1] * sl, G.fh, { white: foeState.white, red: foeState.red, snap: foeState.snap, dir: uu[0] < 0 ? -1 : 1, rot: foeState.rot * (uu[0] < 0 ? -1 : 1), sq: foeState.sq }, { fx: 0.5, fy: 0.12, nk: 0.24 }); }
      else fr1.style.visibility = '';
      if (!cuOwn) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(lay, 0, 0); g.restore(); }
      if (flash) { g.fillStyle = 'rgba(255,255,255,' + flash + ')'; g.fillRect(0, 0, Ws, Hs); }
      if (showO) { if (!fired.oi) { fired.oi = 1; ev('p2:ots:in'); } o.style.display = 'block'; og.setTransform(od, 0, 0, od, 0, 0); og.clearRect(0, 0, Wd, Hd);
        if (t >= CUT) { var u = t - CUT; SHX.setBackdrop(bg); SHX.render(og, s, Math.min(u, s.dur), imgs, Wd, Hd); if (u > s.dur - 40) { og.setTransform(od, 0, 0, od, 0, 0); og.fillStyle = 'rgba(255,255,255,' + clamp((u - (s.dur - 40)) / 40, 0, 1) + ')'; og.fillRect(0, 0, Wd, Hd); }
          if (!fired['oh']) { fired.oh = 1; } s.hits.forEach(function (h, i) { if (SHX.warpT(s, u) >= h.t && !fired['h' + i]) { fired['h' + i] = 1; ev('p2:hit' + (i + 1)); (mute || snd('hit', { gain: 0.9 })); } }); }
        og.setTransform(od, 0, 0, od, 0, 0); var fz = org ? [org[0] + sr.left, org[1] + sr.top] : [Wd / 2, Hd / 2];
        if (t < CUT + 70 && t > A0 + 20) FX.speedLines(og, Wd, Hd, fz[0], fz[1], Math.min(1, (t - A0 - 20) / 60) * 0.8, 4, 80); var sm = seg(t, A0 + 120, A0 + 250); if (sm > 0 && sm < 1) FX.smear(og, Wd, Hd, sm, 17); }
      else if (o.style.display !== 'none') o.style.display = 'none';
      var wk = performance.now() - w0; work += wk; if (wk > worst) worst = wk;
      if (t < dur && !ST.ff) { requestAnimationFrame(frame); return; }
      ev('p2:perf:frames=' + nF + ':fps=' + (nF / (t / 1000)).toFixed(1) + ':avgDrawMs=' + (work / nF).toFixed(2) + ':worstDrawMs=' + worst.toFixed(1) + ':enemy=' + (root.P2.ePath || '-') + ':hi=' + !!(R.foeHi && okI(R.foeHi)));
      finish(false);
    }
    function finish(forced) { if (over) return; over = true; bgIdle(); clearTimeout(wd); document.removeEventListener('visibilitychange', onVis);
      impT.forEach(function (ti, i) { if (!fired['i' + i]) { fired['i' + i] = 1; ev('p2:impact:' + (i + 1) + ':late'); try { impact(i); } catch (eI) { ev('p2:err:impact'); } } });
      try { if (kill && !ST.ff && !forced) { clean(true); ev('p2:hold'); var lim = performance.now() + 9000; (function poll() { if (performance.now() > lim || !ST.b || ST.phase !== 'play' || !document.contains(fr0)) { clean(false); ev('p2:hold:end'); return; } setTimeout(poll, 150); })(); } else clean(false); } catch (eC) { ev('p2:err:clean'); }
      ev('p2:out:' + kind); res(); }
    frame(); }); }
  function plan2b() { return 0; }
  root.P2_DBG = { boardPlan: boardPlan, BUILD: BUILD }; /* dev-only handle for the hole scan (dev/holes.py) */
  var SFX = null; /* v6.5.70: set by the clash/combo wrappers just before perform() */
  function sfxFor(card) { try { var cl = CI.boardClip(card.clip); return cl && cl.cues && cl.cues.length ? { cues: cl.cues, imp: cl.impact || 0 } : null; } catch (e) { return null; } }
  function sfxCombo(si, n) { try { return { combo: comboKey(si, n), ryo: chOfSide(si) === 'ryo' }; } catch (e) { return null; } }
  function sfxPlan(sfx, at) { var L = []; if (!sfx) return L; if (sfx.cues) sfx.cues.forEach(function (q) { L.push({ t: Math.max(0, at + (q.t - sfx.imp) * 1000), f: function () { AU.play(q.snd, q); } }); });
    else if (sfx.combo) { var ck = sfx.combo; if (sfx.ryo) L.push({ t: at, f: function () { AU.play(ck, { gain: COMBO_GAIN_RYO, off: COMBO_HIT0[ck] || 0 }); } });
      else if (COMBO_GAIN_AOI[ck]) L.push({ t: Math.max(0, at - COMBO_LEAD_AOI * 1000), f: function () { AU.play(ck, { gain: COMBO_GAIN_AOI[ck] }); } }); else L.push({ t: at, f: function () { AU.play(ck, { gain: 0.9 }); } }); }
    return L; }
  var clash0 = clashAnim, combo0 = comboAnim, powTurn = -1;
  /* production (v6.5.70): every hero attack card has a shot; the promise ALWAYS resolves and every hit is ALWAYS applied
     (fast-forward, hidden tab, a draw error or a missing canvas fall back to applying the hits at once) */
  function use(si) { try { return !!root.P2_ON && !root.FFF_P2_OFF && si === 0 && chOfSide(si) === 'ryo' && !ST.ff && !document.hidden && root.P2_PREP() && !!figOf(0) && !!figOf(1); } catch (e) { return false; } }
  function kindOf(card) { var h = card.hits || 1; if (lethal()) return 'finA'; if (root.P2_FORCE) return root.P2_FORCE; if (h >= 3) return 'triple'; if (h === 2) return 'double';
    if (/^r_(jab|crack|gcrack|meas)$|jab|meas/.test(card.id || '') || (card.v || 0) <= 2) return 'jab'; var tn = ST.b ? (ST.b.n != null ? ST.b.n : ST.b.turn) : 0, k = powTurn !== tn ? 'single' : 'power'; powTurn = tn; return k; } /* close-up on the first power single each turn; signature cards use the closest shared shot (card shot maps) */
  clashAnim = function (si, card, onImpact, o) {
    if (!card || card.t !== 'atk' || !use(si)) return clash0.apply(this, arguments);
    var kind = kindOf(card), hit = false; function once() { if (hit) return; hit = true; ev('clash:impact:' + si); if (onImpact) onImpact(); }
    ev('clash:start:' + si); ev('p2:kind:' + kind + ':' + card.id); SFX = sfxFor(card);
    var pr; try { pr = perform(kind, si, function (i) { if (!i) once(); }); } catch (e) { pr = Promise.reject(e); }
    return pr.catch(function (e) { ev('p2:err:' + (e && e.message)); try { var f0 = figCv(0); if (f0) f0.style.visibility = ''; if (root.P2_LIVE && root.P2_LIVE.on()) root.P2_LIVE.resume(); } catch (eR) {} }).then(function () { once(); return wait(60); }).then(function () { ev('clash:end:' + si); });
  };
  comboAnim = function (si, n, hits) {
    if (!(n >= 2) || !hits || !hits.length || !use(si)) return combo0.apply(this, arguments);
    var ipcs = [], done = {}, kind = n >= 3 ? 'triple' : 'double', nShot = n >= 3 ? 3 : 2; ev('combo:rush:' + si); ev('p2:kind:' + kind); SFX = sfxCombo(si, n);
    function one(i) { if (done[i]) return; done[i] = 1; var h = hits[i]; if (!h) return; ev('combo:punch:' + (i + 1) + ':' + si); ev('clash:impact:' + si); ipcs.push(impactPhase({ ev: h.part.ev, card: h.part.card, noHurt: i < hits.length - 1 }, h.view)); }
    function all() { for (var j = 0; j < hits.length; j++) one(j); }
    var pr; try { pr = perform(kind, si, function (i) { if (i >= nShot - 1) all(); else one(i); }); } catch (e) { pr = Promise.reject(e); }
    return pr.catch(function (e) { ev('p2:err:' + (e && e.message)); try { var f0 = figCv(0); if (f0) f0.style.visibility = ''; if (root.P2_LIVE && root.P2_LIVE.on()) root.P2_LIVE.resume(); } catch (eR) {} }).then(function () { all(); return Promise.all(ipcs); }).then(function () { ev('clash:end:' + si); });
  };
})();
