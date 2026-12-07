/* tools/takedown/pair2.js (Erik t1761u/t1762u): takedowns traced ONLY from the reference videos. No game animation, pose library or v1
 * takedown pose is used; the rig is just the body. Keyframes are hand-marked on the native 30 fps frames (marks in mp/marks_*.json, every
 * 3 frames through the contact beats); in-betweens are eased. Non-lethal: no snap, crack, blood or blades out.
 * RYO, ref_b 0:11-0:15.5 (frames f36-f78 of the 0:11 clip): fast run-up from behind (f36-54), rises into the grab (f54-57), FRONT HEADLOCK
 *   (right forearm across the front of the throat, left hand locking the right wrist, enemy's back on Ryo's chest), hard pull up (f57-60),
 *   second pull up = the KO (f63, hit-stop), then he SHOVES the limp enemy down out of his arms (f63-72); Ryo stays standing, angry throughout. */
(function () {
  var F = RA, PI = Math.PI, A = PI / 2 + 0.38; /* rear three-quarter, the reference's own camera side: Ryo (nearer) reads over the enemy */
  function cl(o) { return JSON.parse(JSON.stringify(o)); }
  function lerp(a, b, u) { if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
    if (Array.isArray(a) && Array.isArray(b)) return a.map(function (v, i) { return lerp(v, b[i], u); });
    if (a && b && typeof a === 'object' && typeof b === 'object') { var o = {}; for (var k in b) o[k] = (k in a) ? lerp(a[k], b[k], u) : b[k]; for (var k2 in a) if (!(k2 in o)) o[k2] = a[k2]; return o; }
    return u < 0.5 ? a : b; }
  function ez(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function scr(p, o) { return [o.cx + (p[0] * Math.cos(A) + p[2] * Math.sin(A)) * o.k, o.gy - p[1] * o.k]; }
  function jts(who, P) { F.use(who); var Q = cl(P); F.grounded(Q); if (Q.air) Q.py += Q.air; return F.joints(Q); }
  function reach(who, P, sd, tgt, o, lat) { var a = P.arm[sd]; if (!a.ik) { var J0 = jts(who, P); a.ik = [lat || 0, J0['sh' + sd][1] - J0.pel[1] - 20, 20]; }
    for (var it = 0; it < 7; it++) { var J = jts(who, P), h = scr(J['hand' + sd], o); a.ik[2] += (tgt[0] - h[0]) / o.k; a.ik[1] -= (tgt[1] - h[1]) / o.k; } return P; }
  /* a keyframed track: [[frame, pose], ...] eased between marks */
  function track(keys, f) { if (f <= keys[0][0]) return cl(keys[0][1]); for (var i = 1; i < keys.length; i++) if (f <= keys[i][0]) { var a = keys[i - 1], b = keys[i]; return lerp(a[1], b[1], ez((f - a[0]) / (b[0] - a[0]))); } return cl(keys[keys.length - 1][1]); }
  function P0() { return { leg: { L: { t: 0, k: 0.1, s: 0.08 }, R: { t: 0, k: 0.1, s: 0.08 } }, arm: { L: { a: 0, b: 0.3, s: 0.14 }, R: { a: 0, b: 0.3, s: 0.14 } }, lean: 0, nodN: 0, tilt: 0, turn: 0, breath: 0, coat: { dz: 0, dx: 0, fl: 1, ph: 0, hy: 0 }, air: 0 }; }
  function mk(o) { var P = P0(); for (var k in o) { if (k === 'leg' || k === 'arm') { for (var s in o[k]) P[k][s] = Object.assign({}, P[k][s], o[k][s]); } else P[k] = o[k]; } return P; }
  /* ---- marks (hand-measured on the ref frames; px in the 1280x720 frame, rear camera): see mp/marks_ryo.json ----
   * derived: Drake's torso lean from the projected head-hip length (rear view: lean = acos(len / upright len)): f51 99px/146px -> 0.83 rad,
   * f54 87/146 -> still low, f57 101/146 -> 0.81 rising, f60 146/146 -> upright, f63 126/146 -> leaning BACK 0.53 (head behind hips as he hauls).
   * Guard: hands on the ledge, leaning in (f51-54, lean ~0.35); head lifts 230->210 px (f54-57 = ~7% of height) on the first pull, levers back
   * f60, arms fly up/out at f63 (the KO beat), body goes horizontal f66-69, down f72. */
  var RK = [ /* Ryo */
    [18, mk({ leg: { L: { t: 0.7, k: 1.2 }, R: { t: -0.35, k: 0.6 } }, arm: { L: { a: -0.3, b: 0.6 }, R: { a: -0.35, b: 0.6 } }, lean: 0.83, nodN: -0.6 })],     /* f54: last stride in */
    [21, mk({ leg: { L: { t: 0.5, k: 0.75 }, R: { t: -0.3, k: 0.35 } }, arm: { L: { a: 1.2, b: 0.6 }, R: { a: 1.3, b: 0.5 } }, lean: 0.81 * 0.55, nodN: -0.3 })], /* f57: rising, arms up to the neck */
    [24, mk({ leg: { L: { t: 0.3, k: 0.3 }, R: { t: -0.25, k: 0.12 } }, lean: -0.05, nodN: 0.05 })],                                                     /* f60: pull 1, upright, legs drive */
    [25.5, mk({ leg: { L: { t: 0.32, k: 0.45 }, R: { t: -0.22, k: 0.25 } }, lean: 0.05, nodN: 0.1 })],                                                   /* re-set */
    [27, mk({ leg: { L: { t: 0.28, k: 0.15 }, R: { t: -0.3, k: 0.05 } }, lean: -0.42, nodN: 0.25 })],                                                    /* f63: pull 2 = KO (leaning back) */
    [30, mk({ leg: { L: { t: 0.55, k: 0.7 }, R: { t: -0.35, k: 0.3 } }, arm: { L: { a: 1.1, b: 0.3 }, R: { a: 1.0, b: 0.3 } }, lean: 0.55, nodN: -0.3 })],   /* f66: shove down and forward */
    [36, mk({ leg: { L: { t: 0.45, k: 0.55 }, R: { t: -0.3, k: 0.25 } }, arm: { L: { a: 0.7, b: 0.5 }, R: { a: 0.6, b: 0.6 } }, lean: 0.4, nodN: -0.2 })],   /* f72: follow-through */
    [42, mk({ leg: { L: { t: 0.08, k: 0.14 }, R: { t: -0.1, k: 0.1 } }, arm: { L: { a: 0.15, b: 1.3, s2: -0.3 }, R: { a: 0.12, b: 1.4, s2: -0.3 } }, lean: 0.12, nodN: -0.12 })] /* f78: stands over him, fists */
  ];
  var VK = [ /* the enemy */
    [0, mk({ leg: { L: { t: 0.1, k: 0.1 }, R: { t: -0.12, k: 0.06 } }, arm: { L: { a: 1.0, b: 0.5 }, R: { a: 0.95, b: 0.55 } }, lean: 0.35, nodN: -0.2 })],  /* f36-54: leaning on the ledge */
    [20, mk({ leg: { L: { t: 0.1, k: 0.1 }, R: { t: -0.12, k: 0.06 } }, arm: { L: { a: 1.0, b: 0.5 }, R: { a: 0.95, b: 0.55 } }, lean: 0.35, nodN: -0.2 })],
    [22, mk({ leg: { L: { t: 0.02, k: 0.04, f: -0.2 }, R: { t: -0.05, k: 0.04, f: -0.2 } }, arm: { L: { a: 1.6, b: 1.2 }, R: { a: 1.5, b: 1.25 } }, lean: -0.1, nodN: -0.3, air: 4, mouth: 'pain' })], /* f57-58: yanked upright */
    [24, mk({ leg: { L: { t: 0.15, k: 0.1, f: -0.3 }, R: { t: -0.05, k: 0.05, f: -0.3 } }, lean: -0.3, nodN: -0.45, air: 16, mouth: 'pain' })],                 /* f60: pull 1, lifted, arched back */
    [25.5, mk({ leg: { L: { t: 0.2, k: 0.2, f: -0.2 }, R: { t: 0.0, k: 0.1, f: -0.2 } }, lean: -0.2, nodN: -0.35, air: 9, mouth: 'pain' })],
    [27, mk({ leg: { L: { t: 0.45, k: 0.5, f: -0.3 }, R: { t: 0.15, k: 0.3, f: -0.3 } }, arm: { L: { a: 2.3, b: 0.3, s: 0.5 }, R: { a: 2.1, b: 0.4, s: 0.5 } }, lean: -0.42, nodN: -0.55, air: 24, mouth: 'pain' })], /* f63: KO, arms fly up/out */
    [30, mk({ leg: { L: { t: 0.3, k: 0.9 }, R: { t: 0.1, k: 1.1 } }, arm: { L: { a: 0.6, b: 0.2, s: 0.3 }, R: { a: 0.5, b: 0.3, s: 0.3 } }, lean: 0.7, nodN: 0.5, eyes: 'shut', mouth: 'pain' })],  /* f66: limp, shoved forward */
    [34, mk({ leg: { L: { t: -0.6, k: 0.6 }, R: { t: -0.5, k: 0.8 } }, arm: { L: { a: 1.2, b: 0.3, s: 0.35 }, R: { a: 1.0, b: 0.4, s: 0.3 } }, lean: 1.2, nodN: 0.3, eyes: 'shut', mouth: 'pain' })], /* f70: going horizontal */
    [37, mk({ leg: { L: { t: -1.42, k: 0.1 }, R: { t: -1.35, k: 0.25, s: 0.14 } }, arm: { L: { a: 1.35, b: 0.25, s: 0.35 }, R: { a: 1.0, b: 0.45, s: 0.25 } }, lean: 1.5, nodN: 0.05, tilt: 0.3, eyes: 'shut', mouth: 'pain' })], /* f73: face down, limp */
    [42, mk({ leg: { L: { t: -1.42, k: 0.1 }, R: { t: -1.35, k: 0.25, s: 0.14 } }, arm: { L: { a: 1.35, b: 0.25, s: 0.35 }, R: { a: 1.0, b: 0.45, s: 0.25 } }, lean: 1.5, nodN: 0.05, tilt: 0.3, eyes: 'shut', mouth: 'pain' })]
  ];
  F.TD2 = {};
  /* f = frames since ref f36 (30 fps). Run-up f0-18 uses the traced crouch-run at the ref's faster run-up cadence (12-frame stride). */
  F.TD2.RYO = { N: 43, ko: 27, state: function (f, vic, o, K) {
      var vx = o.vx, aP, ax, vP = track(VK, f), dist = 26 * K;
      if (!this._xs) { var r = 0, prev = null, xs = []; for (var i = 0; i <= 18; i++) { var P = F.rotoCw(i / 12, 'RYO'), J = jts('RYO', P), st = P.stance, x = { L: J.ankL[0] * Math.cos(A) + J.ankL[2] * Math.sin(A), R: J.ankR[0] * Math.cos(A) + J.ankR[2] * Math.sin(A) }; if (prev) r -= x[st] - prev[st]; prev = x; xs.push(r); } this._xs = xs; }
      var xs = this._xs, endX = vx - dist - 18 * K;
      if (f < 18) { aP = F.rotoCw(f / 12, 'RYO'); ax = endX + (xs[Math.floor(f)] - xs[18]) * K; }
      else { aP = track(RK, f); ax = f < 21 ? lerp(endX, vx - dist, ez((f - 18) / 3)) : f < 30 ? vx - dist : vx - dist + 10 * K * ez((f - 30) / 6); }
      aP.mouth = 'grit'; var vo = { cx: vx, gy: o.gy, k: K }, ao = { cx: ax, gy: o.gy, k: K };
      /* the headlock: right forearm across the FRONT of his throat, left hand locking the right wrist (f57 -> release at f66) */
      if (f >= 19.5 && f < 31) { var w = ez((f - 19.5) / 1.5) * (1 - ez((f - 29) / 2)), Jv = jts(vic, vP), nk = scr(Jv.neck, vo), hd = scr(Jv.head, vo), aJ = jts('RYO', aP);
        var r0 = scr(aJ.handR, ao), l0 = scr(aJ.handL, ao);
        reach('RYO', aP, 'R', lerp(r0, [nk[0] + 14 * K, nk[1] + 2 * K], w), ao, 6);
        aJ = jts('RYO', aP); var wr = scr(aJ.wrR, ao); reach('RYO', aP, 'L', lerp(l0, [wr[0] - 3 * K, wr[1] + 1 * K], w), ao, -6);
        if (f >= 21 && f < 26.5) { aJ = jts('RYO', aP); var fa = scr(aJ.wrR, ao), el = scr(aJ.elR, ao), m = [(fa[0] * 2 + el[0]) / 3, (fa[1] * 2 + el[1]) / 3];
          reach(vic, vP, 'R', [m[0] + 3 * K, m[1] + 2 * K], vo, 4); reach(vic, vP, 'L', [m[0] - 4 * K, m[1] + 2 * K], vo, -4); } }
      return { list: [{ who: 'RYO', P: aP, o: ao, front: 1 }, { who: vic, P: vP, o: vo }] }; } };
  /* paint: Ryo, then the enemy (his back on Ryo's chest), then Ryo's forearm + locking hand over the enemy's throat */
  F.TD2.paint = function (g, S, K) { var r = S.list[0], v = S.list[1]; F.VARS.RYO.scowl = 1;
    F.use(v.who); F.figure(g, cl(v.P), { A: A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: 0 });
    F.use('RYO'); F.figure(g, cl(r.P), { A: A, cx: r.o.cx, gy: r.o.gy, k: K, pitch: 0 }); };

  /* AOI, ref_a.mp4 (f28-f114, beats in mp/marks_aoi.json). Ghost-Recon rear takedown re-cast for Aoi's sword (t1763u): fast low approach,
   * free hand grabs his collar, the sheathed sword HOOKS behind his knees (f62), she rips it back and his legs go out from under him (f66-70),
   * he drops HARD onto his back (f74-78), she drops to a knee at his head (f86-94), raises the sword hilt-down and SLAMS the hilt butt onto
   * his head (f102 = the KO, hit-stop), holds over him, fierce throughout. */
  function sayaD(g, h, ang, k) { var c = Math.cos(ang), s = Math.sin(ang), tip = [h[0] + c * 92 * k, h[1] + s * 92 * k], hil = [h[0] - c * 20 * k, h[1] - s * 20 * k];
    g.save(); g.lineCap = 'round'; g.beginPath(); g.moveTo(h[0] + c * 5 * k, h[1] + s * 5 * k); g.lineTo(tip[0], tip[1]); g.lineWidth = 6.4 * k; g.strokeStyle = '#0c0b10'; g.stroke(); g.lineWidth = 4.2 * k; g.strokeStyle = '#1a1822'; g.stroke();
    g.beginPath(); g.arc(tip[0], tip[1], 2.6 * k, 0, 7); g.fillStyle = '#c9a24a'; g.fill();
    g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(hil[0], hil[1]); g.lineWidth = 5.6 * k; g.strokeStyle = '#0c0b10'; g.stroke(); g.lineWidth = 3.6 * k; g.strokeStyle = '#2a2236'; g.stroke();
    g.beginPath(); g.arc(hil[0], hil[1], 3 * k, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#111'; g.stroke();
    g.beginPath(); g.ellipse(h[0] + c * 4 * k, h[1] + s * 4 * k, 2 * k, 5.6 * k, ang, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(h[0], h[1], 4.4 * k, 4.2 * k, 0, 0, 7); g.fillStyle = '#f0c8a8'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#111'; g.stroke(); g.restore(); }
  var AK = [ /* Aoi (f = ref frame - 28) */
    [30, mk({ leg: { L: { t: 0.75, k: 1.3 }, R: { t: -0.4, k: 0.7 } }, arm: { L: { a: 0.4, b: 0.6 }, R: { a: -0.4, b: 0.5 } }, lean: 0.85, nodN: -0.6 })],         /* f58 rising behind */
    [34, mk({ leg: { L: { t: 0.6, k: 0.9 }, R: { t: -0.35, k: 0.5 } }, lean: 0.55, nodN: -0.35 })],                                                         /* f62 grab + hook set */
    [38, mk({ leg: { L: { t: 0.45, k: 0.5 }, R: { t: -0.5, k: 0.35 } }, lean: -0.2, nodN: 0.05 })],                                                          /* f66 rips the sword back, leaning back */
    [44, mk({ leg: { L: { t: 0.55, k: 0.8 }, R: { t: -0.4, k: 0.5 } }, lean: 0.35, nodN: -0.2 })],                                                           /* f72 follows him down */
    [56, mk({ leg: { L: { t: 1.2, k: 1.5 }, R: { t: -0.15, k: 1.55, f: -0.3 } }, lean: 0.4, nodN: -0.25 })],                                                 /* f84 drops to a knee at his head */
    [68, mk({ leg: { L: { t: 1.3, k: 1.45 }, R: { t: -0.05, k: 1.6, f: -0.3 } }, lean: -0.05, nodN: 0.1 })],                                                 /* f96 wind-up, tall on the knee */
    [74, mk({ leg: { L: { t: 1.3, k: 1.5 }, R: { t: -0.05, k: 1.6, f: -0.3 } }, lean: 0.75, nodN: 0.25 })],                                                  /* f102 SLAM (KO) */
    [86, mk({ leg: { L: { t: 1.25, k: 1.45 }, R: { t: -0.08, k: 1.6, f: -0.3 } }, lean: 0.45, nodN: 0.15 })]                                                 /* f114 holds over him */
  ];
  var AVK = [ /* the enemy */
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.06, k: 0.08 } }, arm: { L: { a: 0.05, b: 0.6 }, R: { a: 0.05, b: 0.55 } }, lean: 0.02, nodN: 0 })],
    [34, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.06, k: 0.08 } }, arm: { L: { a: 0.05, b: 0.6 }, R: { a: 0.05, b: 0.55 } }, lean: 0.02, nodN: -0.1, turn: -0.3 })],
    [36, mk({ leg: { L: { t: -0.1, k: 0.5 }, R: { t: -0.15, k: 0.6 } }, arm: { L: { a: 1.2, b: 0.4, s: 0.4 }, R: { a: 0.6, b: 0.5 } }, lean: -0.15, nodN: -0.3, mouth: 'pain' })], /* f64 knees hooked, buckling */
    [39, mk({ leg: { L: { t: 1.0, k: 0.2 }, R: { t: 0.85, k: 0.35 } }, arm: { L: { a: 2.4, b: 0.3, s: 0.5 }, R: { a: 1.6, b: 0.5, s: 0.4 } }, lean: -0.75, nodN: -0.4, air: 22, mouth: 'pain' })], /* f67 legs swept out, airborne */
    [43, mk({ leg: { L: { t: 1.3, k: 0.15 }, R: { t: 1.15, k: 0.3 } }, arm: { L: { a: 2.0, b: 0.4, s: 0.5 }, R: { a: -0.6, b: 0.4, s: 0.4 } }, lean: -1.2, nodN: -0.2, air: 10, mouth: 'pain' })],
    [46, mk({ leg: { L: { t: 1.48, k: 0.12 }, R: { t: 1.38, k: 0.35, s: 0.16 } }, arm: { L: { a: -1.3, b: 0.3, s: 0.5 }, R: { a: -1.0, b: 0.5, s: 0.35 } }, lean: -1.52, nodN: -0.05, tilt: -0.2, mouth: 'pain' })], /* f74 slammed flat on his back */
    [48, mk({ leg: { L: { t: 1.4, k: 0.25 }, R: { t: 1.3, k: 0.45, s: 0.16 } }, arm: { L: { a: -1.2, b: 0.4, s: 0.5 }, R: { a: -0.9, b: 0.6, s: 0.35 } }, lean: -1.42, nodN: 0.1, tilt: -0.2, air: 3, mouth: 'pain' })], /* bounce */
    [52, mk({ leg: { L: { t: 1.48, k: 0.2 }, R: { t: 1.3, k: 0.5, s: 0.16 } }, arm: { L: { a: -1.0, b: 0.8, s: 0.4 }, R: { a: -0.7, b: 0.9, s: 0.35 } }, lean: -1.52, nodN: 0.15, tilt: -0.1, mouth: 'pain' })], /* dazed */
    [73, mk({ leg: { L: { t: 1.48, k: 0.2 }, R: { t: 1.3, k: 0.5, s: 0.16 } }, arm: { L: { a: -1.0, b: 0.8, s: 0.4 }, R: { a: -0.7, b: 0.9, s: 0.35 } }, lean: -1.52, nodN: 0.15, tilt: -0.1, mouth: 'pain' })],
    [75, mk({ leg: { L: { t: 1.5, k: 0.1 }, R: { t: 1.35, k: 0.3, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.45, eyes: 'shut', mouth: 'pain' })], /* KO: head snaps to the side, limp */
    [86, mk({ leg: { L: { t: 1.5, k: 0.1 }, R: { t: 1.35, k: 0.3, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.4, eyes: 'shut', mouth: 'pain' })]
  ];
  F.TD2.AOI = { N: 87, ko: 74, state: function (f, vic, o, K) {
      var vx = o.vx, aP, ax, vP = track(AVK, f), dist = 30 * K, sw = null;
      if (!this._xs) { var r = 0, prev = null, xs = []; for (var i = 0; i <= 30; i++) { var P = F.rotoCw(i / 14, 'AOI'), J = jts('AOI', P), st = P.stance, x = { L: J.ankL[0] * Math.cos(A) + J.ankL[2] * Math.sin(A), R: J.ankR[0] * Math.cos(A) + J.ankR[2] * Math.sin(A) }; if (prev) r -= x[st] - prev[st]; prev = x; xs.push(r); } this._xs = xs; }
      var xs = this._xs, endX = vx - dist - 14 * K;
      if (f < 30) { aP = F.rotoCw(f / 14, 'AOI'); ax = endX + (xs[Math.floor(f)] - xs[30]) * K; }
      else { aP = track(AK, f); ax = f < 34 ? lerp(endX, vx - dist, ez((f - 30) / 4)) : f < 44 ? vx - dist : lerp(vx - dist, vx - 150 * K, ez((f - 44) / 12)); }
      aP.mouth = 'grit'; F.VARS.AOI.scowl = 1;
      var vo = { cx: vx, gy: o.gy, k: K }, ao = { cx: ax, gy: o.gy, k: K };
      if (f >= 30) { var Jv = jts(vic, vP), aJ = jts('AOI', aP), shp = scr(aJ.shR, ao), hp, ang;
        if (f < 44) { /* hook: hand drives the saya low behind his knees, then rips back */
          var kn = scr(Jv.kneeL, vo), u = ez((f - 30) / 4), back = ez((f - 34) / 4);
          hp = lerp([shp[0] - 20 * K, shp[1] + 40 * K], [kn[0] - 40 * K - 26 * K * back, kn[1] + 4 * K - 30 * K * back], u); ang = lerp(PI + 0.4, 0.05 - 0.5 * back, u);
          if (f < 40) { var col = scr(Jv.neck, vo); reach('AOI', aP, 'L', [col[0] - 8 * K, col[1] + 6 * K], ao, -4); } }
        else { /* to his head, hilt-down: wind-up high then the slam onto his head */
          var hd = scr(Jv.head, vo), up = ez((f - 60) / 8), dn = ez((f - 70) / 4);
          hp = [hd[0] + 4 * K, hd[1] - 30 * K - 70 * K * up + 70 * K * dn]; if (f < 60) hp = lerp([shp[0] + 10 * K, shp[1] + 30 * K], hp, ez((f - 44) / 16));
          ang = lerp(0.4, -PI / 2 + 0.12, ez((f - 46) / 10)); reach('AOI', aP, 'L', [hp[0] - 2 * K, hp[1] + 6 * K], ao, -4); }
        reach('AOI', aP, 'R', hp, ao, 4); sw = { ang: ang }; }
      return { list: [{ who: 'AOI', P: aP, o: ao, sw: sw }, { who: vic, P: vP, o: vo }] }; } };
  F.TD2.paintAoi = function (g, S, K) { var a = S.list[0], v = S.list[1];
    F.use(v.who); F.figure(g, cl(v.P), { A: A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: 0 });
    var keep = F.VARS.AOI.sword; if (a.sw) F.VARS.AOI.sword = 0; F.use('AOI'); var J = F.figure(g, cl(a.P), { A: A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: 0 });
    if (a.sw) sayaD(g, scr(J.handR, a.o), a.sw.ang, K); F.VARS.AOI.sword = keep; };
})();
