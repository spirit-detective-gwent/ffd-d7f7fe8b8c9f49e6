/* tools/takedown/pair.js: PAIRED stealth takedowns, attacker and victim posed together on the shared skeleton (one timeline per attacker,
 * run against any enemy build: THUG_S slim, THUG_T thick). Non-lethal: no snap, no crack, no blood, no blades out. Side view, both facing right.
 * RYO (Erik t1741u FINAL): fast crouch-walk up behind, lunge into a rear neck hold (right arm round the neck, left hand bracing the head),
 *   enemy stiffens / arches / claws at the arm, FIRST upward jerk, slow-mo builds, SECOND upward jerk = knockout (hit-stop + flash), Ryo lets go
 *   and stays on his feet while the enemy crumples limp.
 * AOI: low stalk directly behind, free hand grabs the shoulder, sheathed sword sweeps the backs of the knees, he buckles, twists and falls on his
 *   back, she steps to his side, ONE hilt strike to the head = the impact (slowdown + freeze), he's limp, she straightens.
 * Cinematic (t1739u): camera eases to 1.5x, time to 0.35x into the impact, 320 ms hit-stop, then lone: 1x + ease back out; group: battle start
 * straight from the freeze frame. */
(function () {
  var F = RA, PI = Math.PI;
  function cl(o) { return JSON.parse(JSON.stringify(o)); }
  function lerp(a, b, u) { if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
    if (Array.isArray(a) && Array.isArray(b)) return a.map(function (v, i) { return lerp(v, b[i], u); });
    if (a && b && typeof a === 'object' && typeof b === 'object') { var o = {}; for (var k in b) o[k] = (k in a) ? lerp(a[k], b[k], u) : b[k]; for (var k2 in a) if (!(k2 in o)) o[k2] = a[k2]; return o; }
    return u < 0.5 ? a : b; }
  function ez(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function seg(t, a, b) { return ez((t - a) / (b - a)); }
  var A = PI / 2 - 0.5, SA = Math.sin(A); /* three-quarter side view so both bodies read in the hold */
  function scr(J, p, o) { return [o.cx + (p[0] * Math.cos(A) + p[2] * Math.sin(A)) * o.k, o.gy - p[1] * o.k]; }
  function jts(who, P) { F.use(who); var Q = cl(P); F.grounded(Q); if (Q.air) Q.py += Q.air; return F.joints(Q); }
  /* solve arm IK so the hand lands on a screen point (iterative, works with lean) */
  function reach(who, P, sd, tgt, o, lat) { var a = P.arm[sd]; if (!a.ik) { var J0 = jts(who, P); a.ik = [lat || 0, J0['sh' + sd][1] - J0.pel[1] - 20, 20]; }
    for (var it = 0; it < 6; it++) { var J = jts(who, P), h = scr(J, J['hand' + sd], o); a.ik[2] += (tgt[0] - h[0]) / o.k; a.ik[1] -= (tgt[1] - h[1]) / o.k; } return P; }
  function stand(who) { var P = F.base(); P.leg.L = { t: -0.04, k: 0.08, s: 0.07 }; P.leg.R = { t: 0.08, k: 0.12, s: 0.08 };
    P.arm.L = { a: 0.06, b: 0.35, s: 0.12 }; P.arm.R = { a: 0.08, b: 0.3, s: 0.12 }; P.lean = 0.03; P.nodN = 0; P.coat = { dz: 0, dx: 0, fl: 1, ph: 0 }; return P; }
  function vicIdle(t) { var P = stand(); P.arm.L = { a: 0.1, b: 0.9, s: 0.25, s2: -0.3 }; P.arm.R = { a: 0.1, b: 0.85, s: 0.25, s2: -0.3 }; P.breath = 0.5 * Math.sin(t * 2.4); P.nodN = 0.06; return P; }
  /* Ryo's hold stance: staggered, knees soft, chest to the enemy's back */
  function ryoHold() { var P = stand(); P.leg.L = { t: 0.28, k: 0.4, s: 0.12 }; P.leg.R = { t: -0.22, k: 0.18, s: 0.12, f: 0.1 };
    P.arm.R = { a: 0.9, b: 1.2, s: 0.2, ik: null, pole: [0.4, -0.6, -0.6] }; P.arm.L = { a: 0.9, b: 1.2, s: 0.2, ik: null, pole: [-0.6, -0.3, -0.6] }; P.lean = 0.1; P.nodN = 0.1; P.mouth = 'grit'; return P; }
  function vicArch(sh) { var P = stand(); P.leg.L = { t: -0.1, k: 0.05, s: 0.1, f: -0.25 }; P.leg.R = { t: 0.12, k: 0.08, s: 0.12, f: -0.2 };
    P.arm.L = { a: 0.9, b: 1.3, s: 0.3, ik: null, pole: [-0.8, -0.4, 0.4] }; P.arm.R = { a: 0.9, b: 1.3, s: 0.3, ik: null, pole: [0.8, -0.4, 0.4] };
    P.lean = -0.2 + 0.02 * sh; P.nodN = -0.38; P.mouth = 'pain'; P.tilt = 0.06 * sh; return P; }
  function vicLimp() { var P = stand(); P.leg.L = { t: 0.0, k: 0.12, s: 0.06 }; P.leg.R = { t: 0.05, k: 0.16, s: 0.06 };
    P.arm.L = { a: -0.05, b: 0.15, s: 0.08 }; P.arm.R = { a: -0.04, b: 0.12, s: 0.08 }; P.lean = -0.12; P.nodN = 0.5; P.tilt = 0.2; P.mouth = 'pain'; P.eyes = 'shut'; return P; }
  function vicKneel() { var P = vicLimp(); P.leg.L = { t: 0.15, k: 1.55, s: 0.1 }; P.leg.R = { t: 0.05, k: 1.6, s: 0.12 }; P.lean = 0.35; P.nodN = 0.55; P.arm.L = { a: 0.1, b: 0.2, s: 0.1 }; P.arm.R = { a: 0.15, b: 0.2, s: 0.12 }; return P; }
  function vicProne() { var P = vicLimp(); P.leg.L = { t: -1.4, k: 0.12, s: 0.08 }; P.leg.R = { t: -1.32, k: 0.25, s: 0.14 }; P.lean = 1.48; P.nodN = 0.05; P.tilt = 0.3; P.arm.L = { a: 1.3, b: 0.3, s: 0.35 }; P.arm.R = { a: 0.9, b: 0.5, s: 0.25 }; return P; }
  function vicSit() { var P = vicLimp(); P.leg.L = { t: 1.5, k: 0.5, s: 0.12 }; P.leg.R = { t: 1.35, k: 0.8, s: 0.14 }; P.lean = -0.6; P.nodN = 0.3; P.arm.L = { a: -0.5, b: 0.3, s: 0.3 }; P.arm.R = { a: -0.4, b: 0.4, s: 0.3 }; return P; }
  function vicSupine() { var P = vicLimp(); P.leg.L = { t: 1.5, k: 0.1, s: 0.1 }; P.leg.R = { t: 1.4, k: 0.35, s: 0.16 }; P.lean = -1.5; P.nodN = -0.1; P.tilt = -0.35; P.arm.L = { a: -1.3, b: 0.2, s: 0.5 }; P.arm.R = { a: -1.0, b: 0.5, s: 0.35 }; return P; }
  function vicBuckle() { var P = vicLimp(); P.leg.L = { t: 0.95, k: 1.75, s: 0.1 }; P.leg.R = { t: 0.8, k: 1.85, s: 0.1 }; P.lean = 0.45; P.nodN = 0.5; P.arm.L.a = 0.3; P.arm.R.a = 0.25; return P; }
  function vicFlat() { var P = vicLimp(); P.leg.L = { t: 0.08, k: 0.25, s: 0.08 }; P.leg.R = { t: 0.18, k: 0.4, s: 0.1 }; P.lean = 0.02; P.nodN = 0.25; P.arm.L = { a: 0.35, b: 0.3, s: 0.2 }; P.arm.R = { a: -0.3, b: 0.4, s: 0.25 }; return P; }
  function aoiStand() { var P = stand(); P.arm.L = { a: 0.18, b: 0.95, s: 0.18, s2: -0.45 }; P.arm.R = { a: 0.2, b: 0.6, s: 0.14 }; P.pony = -0.1; return P; }
  /* the sheathed sword in Aoi's right hand (dark saya, gold kojiri, wrapped hilt beyond the fist) */
  function saya(g, J, o, dirAng, k) { var h = scr(J, J.handR, o), c = Math.cos(dirAng), s = Math.sin(dirAng), tip = [h[0] + c * 92 * k, h[1] + s * 92 * k], hil = [h[0] - c * 20 * k, h[1] - s * 20 * k];
    g.save(); g.lineCap = 'round'; g.beginPath(); g.moveTo(h[0] + c * 5 * k, h[1] + s * 5 * k); g.lineTo(tip[0], tip[1]); g.lineWidth = 6.4 * k; g.strokeStyle = '#0c0b10'; g.stroke(); g.lineWidth = 4.2 * k; g.strokeStyle = '#1a1822'; g.stroke();
    g.beginPath(); g.arc(tip[0], tip[1], 2.6 * k, 0, 7); g.fillStyle = '#c9a24a'; g.fill();
    g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(hil[0], hil[1]); g.lineWidth = 5.6 * k; g.strokeStyle = '#0c0b10'; g.stroke(); g.lineWidth = 3.6 * k; g.strokeStyle = '#2a2236'; g.stroke();
    for (var w = 1; w < 4; w++) { g.beginPath(); g.arc(h[0] - c * w * 5 * k, h[1] - s * w * 5 * k, 1.1 * k, 0, 7); g.fillStyle = '#d8d0e8'; g.fill(); }
    g.beginPath(); g.ellipse(h[0] + c * 4 * k, h[1] + s * 4 * k, 2 * k, 5.6 * k, dirAng, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#111'; g.stroke();
    var f = scr(J, J.handR, o); g.beginPath(); g.ellipse(f[0], f[1], 4.4 * k, 4.2 * k, 0, 0, 7); g.fillStyle = F.VARS.AOI.COL ? (F.VARS.AOI.COL.skin || '#f0c8a8') : '#f0c8a8'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#111'; g.stroke(); g.restore();
    return { hilt: hil, tip: tip }; }
  /* ---- the scene state at story time t ---- */
  function cwRoot(who, cyc, nf) { var r = 0, prev = null, xs = []; for (var f = 0; f < nf; f++) { var P = F.cwkPose(f % cyc, cyc, who), J = jts(who, P), st = J.ankL[1] < J.ankR[1] ? 'L' : 'R', x = { L: J.ankL[0] * Math.cos(A) + J.ankL[2] * SA, R: J.ankR[0] * Math.cos(A) + J.ankR[2] * SA }; if (prev) r -= x[st] - prev[st]; prev = x; xs.push(r); } return xs; }
  F.TD = {};
  F.TD.RYO = { T: 4.8, ko: 2.62, slowA: 2.0, slowB: 2.45, appr: 1.0, zoomIn: [0.9, 1.6], zoomOut: [3.7, 4.5],
    state: function (t, vic, o, K) { var S = {}, vx = o.vx, cyc = 18, fps = 30;
      if (!this._xs || this._who !== vic) { this._xs = cwRoot('RYO', cyc, 40); this._who = vic; }
      var xs = this._xs, fi = Math.min(29, Math.floor(t * fps)), off = vx - 92 - xs[29] * K;
      var hold = ryoHold(), vP, aP, ax, rot = 0, piv = null;
      /* victim */
      if (t < 1.08) vP = vicIdle(t);
      else if (t < 1.25) vP = lerp(vicIdle(t), vicArch(0), seg(t, 1.08, 1.25));
      else if (t < 2.62) { var sh = Math.sin(t * 38) * (t < 1.9 ? 1 : 0.5); vP = vicArch(sh);
        var j1 = Math.max(0, 1 - Math.abs(t - 1.98) / 0.09), j2 = Math.max(0, 1 - Math.abs(t - 2.6) / 0.12); vP.air = 9 * j1 + 13 * Math.min(1, (t - 2.48) / 0.12) * (t > 2.48 ? 1 : 0); vP.nodN = -0.38 - 0.25 * j1 - 0.3 * (t > 2.48 ? Math.min(1, (t - 2.48) / 0.12) : 0); }
      else if (t < 2.9) { vP = lerp(vicArch(0), vicLimp(), seg(t, 2.62, 2.8)); vP.air = 13 * (1 - seg(t, 2.62, 2.9)); }
      else if (t < 3.22) vP = lerp(vicLimp(), vicKneel(), seg(t, 2.9, 3.22));
      else vP = lerp(vicKneel(), vicProne(), seg(t, 3.22, 3.7));
      /* attacker */
      if (t < 1.0) { aP = F.cwkPose(fi % cyc, cyc, 'RYO'); ax = off + xs[fi] * K; }
      else if (t < 1.25) { var u = seg(t, 1.0, 1.25); aP = lerp(F.cwkPose(30 % cyc, cyc, 'RYO'), hold, u); ax = lerp(off + xs[29] * K, vx - 34 * K, u); }
      else if (t < 2.75) { aP = cl(hold); ax = vx - 34 * K; var j1b = Math.max(0, 1 - Math.abs(t - 1.98) / 0.09), j2b = t > 2.48 ? Math.min(1, (t - 2.48) / 0.12) : 0;
        aP.lean = 0.1 - 0.16 * j1b - 0.2 * j2b; aP.leg.L.k = 0.4 - 0.3 * Math.max(j1b, j2b); aP.leg.R.k = 0.18 - 0.12 * Math.max(j1b, j2b); aP.nodN = 0.1 - 0.15 * Math.max(j1b, j2b); }
      else { var u2 = seg(t, 2.75, 3.3); aP = lerp(hold, stand(), u2); aP.arm.L.ik = null; aP.arm.R.ik = null; aP.arm.L = lerp({ a: 0.9, b: 1.2, s: 0.2 }, { a: 0.12, b: 0.5, s: 0.14 }, u2); aP.arm.R = lerp({ a: 0.9, b: 1.2, s: 0.2 }, { a: 0.1, b: 0.45, s: 0.14 }, u2);
        aP.lean = lerp(-0.1, 0.05, u2); ax = vx - 34 * K - 14 * K * seg(t, 2.8, 3.4); aP.mouth = 'grit'; }
      var vo = { cx: vx, gy: o.gy, k: K }, ao = { cx: ax, gy: o.gy, k: K };
      if (t >= 1.12 && t < 2.75) { var Jv = jts(vic, vP), nk = scr(Jv, Jv.neck, vo), hd = scr(Jv, Jv.head, vo), w = Math.min(1, (t - 1.12) / 0.13);
        var aJ = jts('RYO', aP), rw0 = scr(aJ, aJ.handR, ao), lw0 = scr(aJ, aJ.handL, ao);
        reach('RYO', aP, 'R', lerp(rw0, [nk[0] + 7 * K, nk[1] + 3 * K], w), ao, 4);
        reach('RYO', aP, 'L', lerp(lw0, [hd[0] - 12 * K, hd[1] + 4 * K], w), ao, -6);
        if (t >= 1.25) { var aJ2 = jts('RYO', aP), el = scr(aJ2, aJ2.elR, ao), wr = scr(aJ2, aJ2.wrR, ao), m = [(el[0] + wr[0] * 2) / 3, (el[1] + wr[1] * 2) / 3];
          reach(vic, vP, 'R', [m[0] + 2 * K, m[1] + 2 * K], vo, 4); reach(vic, vP, 'L', [m[0] - 5 * K, m[1] + 1 * K], vo, -4); } }
      S.list = [{ who: vic, P: vP, o: vo, rot: rot, piv: piv }, { who: 'RYO', P: aP, o: ao }]; return S; } };
  F.TD.AOI = { T: 4.9, ko: 2.72, slowA: 2.1, slowB: 2.6, appr: 1.0, zoomIn: [0.9, 1.6], zoomOut: [3.8, 4.6],
    state: function (t, vic, o, K) { var S = {}, vx = o.vx, cyc = 18, fps = 30;
      if (!this._xs) this._xs = cwRoot('AOI', cyc, 40);
      var xs = this._xs, fi = Math.min(29, Math.floor(t * fps)), off = vx - 78 - xs[29] * K, vP, aP, ax, rot = 0, piv = null, sw = null;
      /* victim: idle, grabbed + knees struck (1.3), buckles forward and down, twists, falls on his back (pivot at the heels, rotating back toward her) */
      if (t < 1.2) vP = vicIdle(t);
      else if (t < 1.42) vP = lerp(vicIdle(t), vicArch(0), seg(t, 1.2, 1.38));
      else if (t < 1.8) { vP = lerp(vicArch(0), vicBuckle(), seg(t, 1.42, 1.75)); vP.turn = -0.25 * seg(t, 1.55, 1.8); }
      else if (t < 2.05) { vP = lerp(vicBuckle(), vicSit(), seg(t, 1.8, 2.05)); vP.turn = -0.25; }
      else { vP = lerp(vicSit(), vicSupine(), seg(t, 2.05, 2.35)); vP.turn = -0.25 + 0.25 * seg(t, 2.05, 2.35); vP.eyes = t > 2.72 ? 'shut' : 'open'; vP.mouth = 'pain';
        if (t > 2.66 && t < 2.8) vP.tilt = -0.35 - 0.2 * Math.sin((t - 2.66) / 0.14 * PI); }
      /* attacker */
      var stdA = aoiStand();
      if (t < 1.0) { aP = F.cwkPose(fi % cyc, cyc, 'AOI'); ax = off + xs[fi] * K; }
      else if (t < 1.2) { var u = seg(t, 1.0, 1.2); aP = lerp(F.cwkPose(30 % cyc, cyc, 'AOI'), stdA, u); aP.leg.L = lerp(F.cwkPose(30 % cyc, cyc, 'AOI').leg.L, { t: 0.4, k: 0.7, s: 0.08 }, u); aP.leg.R = lerp(F.cwkPose(30 % cyc, cyc, 'AOI').leg.R, { t: -0.25, k: 0.5, s: 0.08 }, u); aP.lean = lerp(0.8, 0.3, u); ax = lerp(off + xs[29] * K, vx - 40 * K, u); sw = { a: lerp(2.3, 3.4, u) }; }
      else if (t < 1.8) { var dn2 = seg(t, 1.2, 1.3); aP = cl(stdA); aP.leg.L = { t: lerp(0.4, 0.9, dn2), k: lerp(0.75, 1.5, dn2), s: 0.08 }; aP.leg.R = { t: lerp(-0.25, -0.1, dn2), k: lerp(0.5, 1.3, dn2), s: 0.08 }; aP.lean = lerp(0.3, 0.55, dn2); ax = vx - 40 * K; sw = { a: t < 1.3 ? lerp(3.4, 0.25, dn2) : 0.25, knee: dn2 }; }
      else if (t < 2.35) { var u3 = seg(t, 1.8, 2.3); aP = cl(stdA); aP.leg.L = lerp({ t: 0.4, k: 0.75, s: 0.08 }, { t: 0.55, k: 1.3, s: 0.1 }, u3); aP.leg.R = lerp({ t: -0.25, k: 0.5, s: 0.08 }, { t: -0.1, k: 1.25, s: 0.1 }, u3); aP.lean = lerp(0.3, 0.45, u3); ax = lerp(vx - 40 * K, vx - 150 * K, u3); sw = { a: lerp(0.25, -1.9, u3) }; }
      else if (t < 2.72) { var u4 = seg(t, 2.35, 2.72); aP = cl(stdA); aP.leg.L = { t: 0.55, k: 1.3, s: 0.1 }; aP.leg.R = { t: -0.1, k: 1.25, s: 0.1 }; aP.lean = lerp(0.45, 0.7, u4); ax = vx - 150 * K; sw = { a: lerp(-1.9, -1.45, u4), strike: u4 }; }
      else if (t < 3.0) { aP = cl(stdA); aP.leg.L = { t: 0.55, k: 1.3, s: 0.1 }; aP.leg.R = { t: -0.1, k: 1.25, s: 0.1 }; aP.lean = 0.7; ax = vx - 150 * K; sw = { a: -1.45, strike: 1 }; }
      else if (t < 3.45) { var u5 = seg(t, 3.0, 3.45); aP = lerp(cl(Object.assign(stdA, { lean: 0.7 })), aoiStand(), u5); aP.leg.L = lerp({ t: 0.55, k: 1.3, s: 0.1 }, { t: -0.02, k: 0.06, s: 0.05 }, u5); aP.leg.R = lerp({ t: -0.1, k: 1.25, s: 0.1 }, { t: 0.12, k: 0.12, s: 0.07 }, u5); ax = vx - 150 * K; sw = { a: lerp(-1.45, -1.62, u5) }; }
      else { aP = aoiStand(); ax = vx - 150 * K; aP.nodN = 0.12; }
      var vo = { cx: vx, gy: o.gy, k: K }, ao = { cx: ax, gy: o.gy, k: K };
      if (sw) { /* right hand path: hand placed by angle around the shoulder; the saya points along the swing */
        var aJ = jts('AOI', aP), shp = scr(aJ, aJ.shR, ao), r = 44 * K, hp = [shp[0] + Math.cos(sw.a) * r * 0.55 + 6 * K, shp[1] + 30 * K + Math.sin(sw.a) * r * 0.4];
        if (t >= 1.2 && t < 1.8) { /* left hand on his shoulder */ var Jv = jts(vic, vP), vs = scr(Jv, Jv.shL, vo); reach('AOI', aP, 'L', [vs[0] - 4 * K, vs[1] + 2 * K], ao, -4); }
        if (sw.strike != null) { /* the hilt comes down onto the side of his head (rotated with his fall) */
          var Jv2 = jts(vic, vP), hr = scr(Jv2, Jv2.head, vo);
          var lift = 1 - ez(sw.strike); hp = [hr[0] + 6 * K, hr[1] - 34 * K - 46 * K * lift]; }
        if (sw.knee != null) { var Jk = jts(vic, vP), kb = scr(Jk, Jk.kneeL, vo), up = [shp[0] - 30 * K, shp[1] - 40 * K]; hp = lerp(up, [kb[0] - 34 * K, kb[1] - 2 * K], sw.knee); }
        reach('AOI', aP, 'R', hp, ao, 4); aP.sw = sw; }
      S.list = [{ who: vic, P: vP, o: vo, rot: rot, piv: piv }, { who: 'AOI', P: aP, o: ao, sw: sw }]; return S; } };
  /* paint one scene state into g (camera already applied) */
  F.TD.paint = function (g, S, K) { var ord = S.list.slice(); if (ord.length > 1 && ord[1].who === 'RYO' && ord[1].P.arm.R.ik) { var r = ord[1], v = ord[0];
      var W = g.canvas.width, H = g.canvas.height, oc = F.cellCanvas(W, H), og = oc.getContext('2d'); og.setTransform(g.getTransform());
      F.use('RYO'); var J = F.figure(og, cl(r.P), { A: A, cx: r.o.cx, gy: r.o.gy, k: K, pitch: 0 }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(oc, 0, 0); g.restore();
      F.TD.paint(g, { list: [v] }, K);
      var el = scr(J, J.elR, r.o), hd = scr(J, J.handR, r.o), m = g.getTransform(); g.save(); g.beginPath();
      var a = [el[0] * 0.45 + hd[0] * 0.55, el[1] * 0.45 + hd[1] * 0.55], dx = hd[0] - a[0], dy = hd[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * 11 * K, ny = dx / L * 11 * K;
      g.moveTo(a[0] + nx, a[1] + ny); g.lineTo(hd[0] + nx + dx / L * 9 * K, hd[1] + ny + dy / L * 9 * K); g.lineTo(hd[0] - nx + dx / L * 9 * K, hd[1] - ny + dy / L * 9 * K); g.lineTo(a[0] - nx, a[1] - ny); g.closePath(); g.clip();
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(oc, 0, 0); g.restore(); return; }
    S.list.forEach(function (it) { F.use(it.who); var P = cl(it.P);
      if (it.who === 'AOI' && it.sw) { var keep = F.VARS.AOI.sword; F.VARS.AOI.sword = 0; F.use('AOI'); }
      g.save(); if (it.rot) { g.translate(it.piv[0], it.piv[1]); g.rotate(it.rot); g.translate(-it.piv[0], -it.piv[1]); }
      var J = F.figure(g, P, { A: A, cx: it.o.cx, gy: it.o.gy, k: K, pitch: 0 });
      if (it.who === 'AOI' && it.sw) { /* saya angle: during the knee sweep it trails the hand horizontally; for the hilt strike the hilt leads (points down) */
        var ang = it.sw.knee != null ? lerp(PI + 0.9, 0.08, it.sw.knee) : (it.sw.a > 2 ? PI + 0.6 : 0.25);
        if (it.sw.strike != null) ang = -PI / 2 + 0.15; saya(g, J, it.o, it.sw.strike != null ? ang : ang, K); F.VARS.AOI.sword = keep; }
      g.restore(); }); };
})();
