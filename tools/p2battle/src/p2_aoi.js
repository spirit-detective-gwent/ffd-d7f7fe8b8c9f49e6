/* painted2 AOI close-ups: the first prototype's Aoi shots (ots_shots.js aSingle / aDouble / aTriple / aFin: same choreography, cameras,
 * timing and FX) rendered with the ONE Aoi painter (p2_aoifig.js) instead of the v1 cel figure. Converted like Ryo's: she enters
 * mid-stride from the board run-up; the finisher's reverse angle (which showed her face) becomes a back view from her side of the foe,
 * same moves (pass-through cut, sheath click, foe collapses), with a slow-mo pass. Hooks only Aoi shots; Ryo's shots are untouched. */
(function (root) {
  var Lb = root.OTS_LIB, CH = root.OTS_CH, SHX = root.OTS_SH, P = Lb.P, add = Lb.add, sub = Lb.sub, mul = Lb.mul, nrm = Lb.nrm;
  var P2A = root.P2A = root.P2A || {}; if (P2A._hooked) return; P2A._hooked = 1; P2A.on = true;
  var AP = root.P2_AOI, BU = AP.BUILD_CU;
  P2A.FOE_K = 0.92; /* she is 1.49 m in the close-ups (prototype framing kept); the 1.86 m foe x0.92 -> she is ~87% of his height. enemy scale in her close-ups (set from the measured ratio; she keeps the prototype framing) */
  /* the prototype solved Aoi with { s: 0.94, sw: 0.155, tor: 0.44, yaw: 0.27 }: swap in the ONE Aoi build (same tor/sw/arms as the board) */
  var solve1 = Lb.solve; Lb.solve = function (p, R) { if (P2A.inShot && P2A.on !== false && R && R.yaw === 0.27 && R.s === 0.94 && R.tor === 0.44) R = Object.assign({}, R, BU); return solve1.call(this, p, R); };
  var render1 = SHX.render; SHX.render = function (g, s, t, imgs, W, H) { var prev = P2A.inShot; P2A.inShot = !!(s && s.who === 'aoi' && P2A.on !== false); P2A.s = s; P2A.t = t; try { return render1.apply(this, arguments); } finally { P2A.inShot = prev; } };
  var de1 = CH.drawEnemy; CH.drawEnemy = function (g, B, E, imgs) { if (P2A.inShot) { E = Object.assign({}, E, { h: (E.h || 1.86) * P2A.FOE_K }); if (E.red > 0) { E.white = Math.max(E.white || 0, E.red * 0.85); E.red = 0; } } /* her hits flash him white (her colour family), not the generic red */ return de1.call(this, g, B, E, imgs); };
  /* hair: damped-spring response to head motion (weighted head velocity over ~200 ms, world space) + an impact whip on each cut */
  function hairOff(s, t, J) { var vs = [0, 0, 0], ws = 0, prev = J.head; for (var k = 1; k <= 10; k++) { var Jk = SHX.solveAt(s, Math.max(0, t - k * 20)), v = mul(sub(prev, Jk.head), 1000 / 20); prev = Jk.head; var m = Math.hypot(v[0], v[1], v[2]); if (m > 9) continue; var w = Math.exp(-k / 4); vs = add(vs, mul(v, w)); ws += w; }
    var vv = ws ? mul(vs, 1 / ws) : [0, 0, 0], vm = Math.hypot(vv[0], vv[1], vv[2]); if (vm > 3) vv = mul(vv, 3 / vm); var off = mul(vv, -0.028), wh = 0;
    (s.hits || []).forEach(function (h) { var d = t - h.t; if (d < 0 || d > 700) return; wh += (1 - Math.exp(-d / 25)) * Math.exp(-d / 170) * Math.cos(d / 52) * (h.big >= 1 ? 1.2 : 0.8); });
    return add(off, add(mul(J.fh, 0.05 * wh), mul(J.up, 0.025 * wh))); }
  var da1 = CH.drawAoi; CH.drawAoi = function (g, B, J, opt) { if (!P2A.inShot) return da1.apply(this, arguments); opt = opt || {}; var s = P2A.s, t = P2A.t || 0;
    var off = hairOff(s, t, J), H0 = P(B, J.head), H1 = P(B, add(J.head, mul(off, J.S))), hv = [H1.x - H0.x, H1.y - H0.y], bg = 0;
    (s.hits || []).forEach(function (h) { var d = t - h.t; if (d > -160 && d < 220) bg = Math.max(bg, d < 0 ? 1 + d / 160 : 1 - d / 220); }); if (s.bglow) bg = Math.max(bg, Lb.sample(s.bglow, t) || 0);
    root.P2_AOIFIG.draw(g, B, J, { t: t, hairV: hv, drawn: !!opt.drawn, glow: 1, bglow: bg, flare: opt.flare || 0, swing: hv[0] * 0.25 }); };
  /* ---------- the converted shots ---------- */
  function pose(b, o) { var p = JSON.parse(JSON.stringify(b)); for (var k in o) p[k] = o[k]; return p; }
  function C(p, t, fov, roll) { return { p: p, t: t, fov: fov || 0.8, roll: roll || 0, cx: 0.5, cy: 0.5 }; }
  function shot(kind) { var map = { single: 'aSingle', double: 'aDouble', triple: 'aTriple', finA: 'aFin' }, s = SHX.SH[map[kind] || kind]();
    var tD = s.drawn ? (s.drawn.filter(function (k) { return k[1] >= 0.5; })[0] || [1e9])[0] : 1e9, tS = s.sheath || 1e9;
    /* solid-silhouette pass (same choreography): feet a touch wider so a boot never closes a gap against the other leg from the
       over-the-shoulder angles; a raised sword arm keeps its hand clear of the head (no arm/head see-through gap) */
    s.pose = s.pose.map(function (k) { var p = pose(k[1], {}); if (p.ftl && !(p.rz > 2)) { p.ftl = [p.ftl[0] - 0.12, p.ftl[1], p.ftl[2]]; p.ftr = [p.ftr[0] + 0.04, p.ftr[1], p.ftr[2]]; }
      if (p.fr && p.fr[1] > 1.55) p.fr = [Math.max(p.fr[0], 0.5), p.fr[1], p.fr[2]]; return [k[0], p, k[2]]; });
    /* hands land exactly on the sheathed hilt / scabbard mouth before the draw and after the sheath (same poses otherwise) */
    s.pose = s.pose.map(function (k) { return (k[0] < tD - 20 || k[0] >= tS) ? [k[0], AP.onKatana(pose(k[1], {}), 'grip', 'saya'), k[2]] : k; });
    /* enter mid-stride from the board run-up (as Ryo's close-ups do) */
    var p0 = s.pose[0][1], first = s.pose[1] ? s.pose[1][0] : 300; s.pose[0] = [0, pose(AP.P.RUNA, { rz: -0.35, ftl: [-0.1, 0.18, 0.15], ftr: [0.12, 0, -0.75] })];
    s.pose.splice(1, 0, [60, AP.P.RUNB, 'io'], [Math.min(150, first - 40), p0, 'o']);
    var c0 = JSON.parse(JSON.stringify(s.cam[0][1])); c0.p = [c0.p[0], c0.p[1] - 0.05, c0.p[2] - 0.35]; s.cam.splice(1, 0, [Math.min(first, 120), s.cam[0][1], 'o']); s.cam[0] = [0, c0];
    s.lines = [[0, 0.8]].concat(s.lines.filter(function (k) { return k[0] > 60; }));
    if (kind === 'finA' || kind === 'aFin') { /* reverse angle -> back view from her side; foe stays front-on (no silhouette); slow-mo through the pass */
      var CPB1 = C([-1.55, 1.42, -0.5], [0.12, 1.12, 2.05], 0.7, -0.02), CPB2 = C([-1.3, 1.36, -0.25], [0.5, 1.0, 2.0], 0.72, -0.03);
      s.cam = s.cam.map(function (k) { return k[0] === 570 ? [570, CPB1, 'cut'] : k[0] === 1950 ? [1950, CPB2, 'l'] : k; });
      s.en = s.en.map(function (k) { var e = Object.assign({}, k[1]); delete e.sil; delete e.flip; if (k[0] >= 570 && e.rot) { e.rot = -e.rot * 0.5; if (e.back) e.back = 0; } /* seen from the other side: he still falls the same way in the world (screen-right, away from her) */ return [k[0], e, k[2]]; });
      s.slow = [[0, 0], [470, 470], [1170, 600], [2520, 1950]]; s.realDur = 2520; s.grade = [470, 1170]; }
    s.realDur = s.realDur || s.dur; return s; }
  /* real ms -> shot ms (piecewise; identity unless the shot has a slow-mo table) */
  function warp(s, u) { var T = s.slow; if (!T) return u; for (var i = 1; i < T.length; i++) if (u <= T[i][0]) { var a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (u - a[0]) / Math.max(1, b[0] - a[0]); } return T[T.length - 1][1]; }
  P2A.shot = shot; P2A.warp = warp;
})(typeof window !== 'undefined' ? window : this);
