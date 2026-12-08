/* tools/takedown/pair2.js (Erik t1761u/t1762u): takedowns traced ONLY from the reference videos. No game animation, pose library or v1
 * takedown pose is used; the rig is just the body. Keyframes are hand-marked on the native 30 fps frames (marks in mp/marks_*.json, every
 * 3 frames through the contact beats); in-betweens are eased. Non-lethal: no snap, crack, blood or blades out.
 * RYO, ref_b 0:11-0:15.5 (frames f36-f78 of the 0:11 clip): fast run-up from behind (f36-54), rises into the grab (f54-57), FRONT HEADLOCK
 *   (right forearm across the front of the throat, left hand locking the right wrist, enemy's back on Ryo's chest), hard pull up (f57-60),
 *   second pull up (f63), then he SHOVES him down out of his arms (f63-72).
 * v3 (Erik, Dec 7): the KO moved to the ground, like the ref: Drake goes down WITH the guard (f75-78), sits back on his heels astride him,
 *   kneeling headlock (f81-87, the guard's head hauled up to his chest), the neck pull-up = KO (f90, hit-stop), hunched hold (f93-99), then
 *   lone: releases + stands (enemy stays down); group: battle from the KO freeze. Marks read off ref/rb_td f63-111 (grid sheets, every 3 frames).
 *   Camera: front three-quarter for Ryo (his face read black from the rear view); head + locking forearm composited over the enemy in the
 *   standing lock so the angry face always shows. */
(function () {
  var F = RA, PI = Math.PI, AA = PI / 2 + 0.38, AR = PI / 2 - 0.3, A = AA; /* Aoi: rear three-quarter (approved). Ryo: front three-quarter (t: his face read black from behind) so his angry face shows */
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
    [39, mk({ leg: { L: { t: 0.7, k: 0.9 }, R: { t: -0.35, k: 0.6 } }, arm: { L: { a: 0.9, b: 0.6 }, R: { a: 0.8, b: 0.6 } }, lean: 0.6, nodN: -0.4 })],      /* f75: goes over him, dropping */
    [42, mk({ leg: { L: { t: 1.15, k: 1.55 }, R: { t: 0.05, k: 1.75, f: -0.3 } }, arm: { L: { a: 1.0, b: 0.5 }, R: { a: 1.1, b: 0.4 } }, lean: 0.85, nodN: -0.45 })],                      /* f78: down on his knees with him */
    [48, mk({ leg: { L: { t: 1.25, k: 2.55, f: -0.6 }, R: { t: 1.1, k: 2.5, f: -0.6 } }, lean: 0.68, nodN: -0.35 })],                                                                                /* f84: kneeling headlock locked, hauls him up */
    [51, mk({ leg: { L: { t: 1.25, k: 2.55, f: -0.6 }, R: { t: 1.1, k: 2.5, f: -0.6 } }, lean: 0.8, nodN: -0.45 })],                                                                                 /* f87: re-set, chin down */
    [54, mk({ leg: { L: { t: 1.1, k: 2.2, f: -0.5 }, R: { t: 0.95, k: 2.15, f: -0.5 } }, lean: 0.22, nodN: 0.15 })],                          /* f90: the neck pull-up = KO (hit-stop) */
    [60, mk({ leg: { L: { t: 1.25, k: 2.55, f: -0.6 }, R: { t: 1.1, k: 2.5, f: -0.6 } }, lean: 0.62, nodN: -0.3 })],                                                                                 /* f96: hunched over him, like Drake f93-99: holds */
    [64, mk({ leg: { L: { t: 1.25, k: 2.55, f: -0.6 }, R: { t: 1.1, k: 2.5, f: -0.6 } }, arm: { L: { a: 0.7, b: 0.5 }, R: { a: 0.6, b: 0.5 } }, lean: 0.75, nodN: -0.35 })],                       /* f100: lets him drop (lone ending) */
    [70, mk({ leg: { L: { t: 0.5, k: 0.8 }, R: { t: -0.2, k: 0.5 } }, arm: { L: { a: 0.3, b: 0.9 }, R: { a: 0.3, b: 0.9 } }, lean: 0.4, nodN: -0.2 })],     /* rising */
    [78, mk({ leg: { L: { t: 0.08, k: 0.14 }, R: { t: -0.1, k: 0.1 } }, arm: { L: { a: 0.15, b: 1.3, s2: -0.3 }, R: { a: 0.12, b: 1.4, s2: -0.3 } }, lean: 0.12, nodN: -0.12 })] /* stands over him, fists */
  ];
  var VK = [ /* the enemy */
    [0, mk({ leg: { L: { t: 0.1, k: 0.1 }, R: { t: -0.12, k: 0.06 } }, arm: { L: { a: 1.0, b: 0.5 }, R: { a: 0.95, b: 0.55 } }, lean: 0.35, nodN: -0.2 })],  /* f36-54: leaning on the ledge */
    [20, mk({ leg: { L: { t: 0.1, k: 0.1 }, R: { t: -0.12, k: 0.06 } }, arm: { L: { a: 1.0, b: 0.5 }, R: { a: 0.95, b: 0.55 } }, lean: 0.35, nodN: -0.2 })],
    [22, mk({ leg: { L: { t: 0.02, k: 0.04, f: -0.2 }, R: { t: -0.05, k: 0.04, f: -0.2 } }, arm: { L: { a: 1.6, b: 1.2 }, R: { a: 1.5, b: 1.25 } }, lean: -0.1, nodN: -0.3, air: 4, mouth: 'pain' })], /* f57-58: yanked upright */
    [24, mk({ leg: { L: { t: 0.15, k: 0.1, f: -0.3 }, R: { t: -0.05, k: 0.05, f: -0.3 } }, lean: -0.3, nodN: -0.45, air: 16, mouth: 'pain' })],                 /* f60: pull 1, lifted, arched back */
    [25.5, mk({ leg: { L: { t: 0.2, k: 0.2, f: -0.2 }, R: { t: 0.0, k: 0.1, f: -0.2 } }, lean: -0.2, nodN: -0.35, air: 9, mouth: 'pain' })],
    [27, mk({ leg: { L: { t: 0.45, k: 0.5, f: -0.3 }, R: { t: 0.15, k: 0.3, f: -0.3 } }, arm: { L: { a: 2.3, b: 0.3, s: 0.5 }, R: { a: 2.1, b: 0.4, s: 0.5 } }, lean: -0.42, nodN: -0.55, air: 24, mouth: 'pain' })], /* f63: KO, arms fly up/out */
    [30, mk({ leg: { L: { t: 0.3, k: 0.9 }, R: { t: 0.1, k: 1.1 } }, arm: { L: { a: 0.6, b: 0.2, s: 0.3 }, R: { a: 0.5, b: 0.3, s: 0.3 } }, lean: 0.7, nodN: 0.5, mouth: 'pain' })],  /* f66: limp, shoved forward */
    [34, mk({ leg: { L: { t: -0.6, k: 0.6 }, R: { t: -0.5, k: 0.8 } }, arm: { L: { a: 1.2, b: 0.3, s: 0.35 }, R: { a: 1.0, b: 0.4, s: 0.3 } }, lean: 1.2, nodN: 0.3, mouth: 'pain' })], /* f70: going horizontal */
    [37, mk({ leg: { L: { t: -1.42, k: 0.1 }, R: { t: -1.35, k: 0.25, s: 0.14 } }, arm: { L: { a: 1.35, b: 0.25, s: 0.35 }, R: { a: 1.0, b: 0.45, s: 0.25 } }, lean: 1.5, nodN: 0.05, tilt: 0.3, mouth: 'pain' })], /* f73: face down, limp */
    [42, mk({ leg: { L: { t: -1.42, k: 0.1 }, R: { t: -1.35, k: 0.25, s: 0.14 } }, arm: { L: { a: 1.6, b: 0.6, s: 0.35 }, R: { a: 1.3, b: 0.7, s: 0.25 } }, lean: 1.5, nodN: -0.3, tilt: 0.1, mouth: 'pain' })], /* f78: face down, trying to push up */
    [45, mk({ leg: { L: { t: -1.3, k: 0.15 }, R: { t: -1.25, k: 0.3, s: 0.14 } }, arm: { L: { a: 2.2, b: 1.3, s: 0.3 }, R: { a: 2.0, b: 1.4, s: 0.3 } }, lean: 1.3, nodN: -0.45, mouth: 'pain' })],                                                     /* f81: hauled up by the neck */
    [48, mk({ leg: { L: { t: -1.3, k: 0.15 }, R: { t: -1.25, k: 0.3, s: 0.14 } }, arm: { L: { a: 2.0, b: 1.6, s: 0.3 }, R: { a: 1.8, b: 1.7, s: 0.3 } }, lean: 1.05, nodN: -0.55, mouth: 'pain' })],                                                    /* f84: chest off the floor, in the kneeling headlock */
    [51, mk({ leg: { L: { t: -1.3, k: 0.15 }, R: { t: -1.25, k: 0.3, s: 0.14 } }, arm: { L: { a: 2.0, b: 1.6, s: 0.3 }, R: { a: 1.8, b: 1.7, s: 0.3 } }, lean: 1.12, nodN: -0.45, mouth: 'pain' })],
    [54, mk({ leg: { L: { t: -1.2, k: 0.2 }, R: { t: -1.15, k: 0.35, s: 0.14 } }, arm: { L: { a: 1.9, b: 0.3, s: 0.5 }, R: { a: 1.7, b: 0.4, s: 0.5 } }, lean: 0.82, nodN: -0.65, mouth: 'pain' })], /* f90: neck pull-up = KO */
    [58, mk({ leg: { L: { t: -1.3, k: 0.15 }, R: { t: -1.25, k: 0.3, s: 0.14 } }, arm: { L: { a: 0.9, b: 0.2, s: 0.3 }, R: { a: 0.8, b: 0.3, s: 0.3 } }, lean: 0.95, nodN: 0.45, eyes: 'shut', mouth: 'pain' })], /* limp in the hold */
    [62, mk({ leg: { L: { t: -1.3, k: 0.15 }, R: { t: -1.25, k: 0.3, s: 0.14 } }, arm: { L: { a: 0.9, b: 0.2, s: 0.3 }, R: { a: 0.8, b: 0.3, s: 0.3 } }, lean: 0.98, nodN: 0.5, eyes: 'shut', mouth: 'pain' })],
    [66, mk({ leg: { L: { t: -1.42, k: 0.1 }, R: { t: -1.35, k: 0.25, s: 0.14 } }, arm: { L: { a: 1.35, b: 0.25, s: 0.35 }, R: { a: 1.0, b: 0.45, s: 0.25 } }, lean: 1.52, nodN: 0.05, tilt: 0.3, eyes: 'shut', mouth: 'pain' })], /* dropped, out cold */
    [78, mk({ leg: { L: { t: -1.42, k: 0.1 }, R: { t: -1.35, k: 0.25, s: 0.14 } }, arm: { L: { a: 1.35, b: 0.25, s: 0.35 }, R: { a: 1.0, b: 0.45, s: 0.25 } }, lean: 1.52, nodN: 0.05, tilt: 0.3, eyes: 'shut', mouth: 'pain' })]
  ];
  F.TD2 = {};
  /* f = frames since ref f36 (30 fps). Run-up f0-18 uses the traced crouch-run at the ref's faster run-up cadence (12-frame stride). */
  F.TD2.RYO = { N: 79, ko: 54, state: function (f, vic, o, K) { A = AR;
      var vx = o.vx, aP, ax, vP = track(VK, f), dist = 26 * K + 17 * K * ez((f - 18) / 3) * (1 - ez((f - 30) / 6)); /* front 3/4: his head sits forward of Ryo's face */
      if (!this._xs) { var r = 0, prev = null, xs = []; for (var i = 0; i <= 18; i++) { var P = F.rotoCw(i / 12, 'RYO'), J = jts('RYO', P), st = P.stance, x = { L: J.ankL[0] * Math.cos(A) + J.ankL[2] * Math.sin(A), R: J.ankR[0] * Math.cos(A) + J.ankR[2] * Math.sin(A) }; if (prev) r -= x[st] - prev[st]; prev = x; xs.push(r); } this._xs = xs; }
      var xs = this._xs, endX = vx - dist - 18 * K;
      if (f < 18) { aP = F.rotoCw(f / 12, 'RYO'); ax = endX + (xs[Math.floor(f)] - xs[18]) * K; }
      else { aP = track(RK, f); if (this._kxv !== vic) { this._kxv = vic; var Jk = jts(vic, track(VK, 48)), pe = scr(Jk.pel, { cx: vx, gy: o.gy, k: K }), ne = scr(Jk.neck, { cx: vx, gy: o.gy, k: K }); this._kx = (pe[0] + 0.35 * (ne[0] - pe[0]) - vx) / K; }
        var kx = vx + this._kx * K; /* kneels astride his back, behind the shoulders (ref f75-78) */
        ax = f < 21 ? lerp(endX, vx - dist, ez((f - 18) / 3)) : f < 30 ? vx - dist : f < 36 ? vx - dist + 10 * K * ez((f - 30) / 6) : f < 64 ? lerp(vx - dist + 10 * K, kx, ez((f - 36) / 6)) : lerp(kx, kx - 14 * K, ez((f - 64) / 12)); }
      aP.mouth = 'grit'; var vo = { cx: vx, gy: o.gy, k: K }, ao = { cx: ax, gy: o.gy, k: K };
      /* the headlock: right forearm across the FRONT of his throat, left hand locking the right wrist (f57 -> release at f66) */
      if (f >= 19.5 && f < 31) { var w = ez((f - 19.5) / 1.5) * (1 - ez((f - 29) / 2)), Jv = jts(vic, vP), nk = scr(Jv.neck, vo), hd = scr(Jv.head, vo), aJ = jts('RYO', aP);
        var r0 = scr(aJ.handR, ao), l0 = scr(aJ.handL, ao);
        reach('RYO', aP, 'R', lerp(r0, [nk[0] + 14 * K, nk[1] + 2 * K], w), ao, 6);
        aJ = jts('RYO', aP); var wr = scr(aJ.wrR, ao); reach('RYO', aP, 'L', lerp(l0, [wr[0] - 3 * K, wr[1] + 1 * K], w), ao, -6);
        if (f >= 21 && f < 26.5) { aJ = jts('RYO', aP); var fa = scr(aJ.wrR, ao), el = scr(aJ.elR, ao), m = [(fa[0] * 2 + el[0]) / 3, (fa[1] * 2 + el[1]) / 3];
          reach(vic, vP, 'R', [m[0] + 3 * K, m[1] + 2 * K], vo, 4); reach(vic, vP, 'L', [m[0] - 4 * K, m[1] + 2 * K], vo, -4); } }
      /* the kneeling headlock (ref f78-100): same grip, right forearm across the front of his throat, left hand locking the wrist; pull-up KO f90 */
      if (f >= 42 && f < 65) { var w2 = ez((f - 42) / 3) * (1 - ez((f - 62) / 3)), Jv2 = jts(vic, vP), nk2 = scr(Jv2.neck, vo), aJ2 = jts('RYO', aP);
        var r2 = scr(aJ2.handR, ao), l2 = scr(aJ2.handL, ao);
        reach('RYO', aP, 'R', lerp(r2, [nk2[0] + 10 * K, nk2[1] + 5 * K], w2), ao, 6);
        aJ2 = jts('RYO', aP); var wr2 = scr(aJ2.wrR, ao); reach('RYO', aP, 'L', lerp(l2, [wr2[0] - 3 * K, wr2[1] + 1 * K], w2), ao, -6);
      }
      return { list: [{ who: 'RYO', P: aP, o: ao, front: 1, stand: f < 38, lock: f >= 19.5 && f < 31 }, { who: vic, P: vP, o: vo }] }; } };
  /* paint: Ryo, then the enemy (his back on Ryo's chest), then Ryo's forearm + locking hand over the enemy's throat */
  F.TD2.paint = function (g, S, K) { A = AR; var r = S.list[0], v = S.list[1]; F.VARS.RYO.scowl = 1;
    var ro = { A: A, cx: r.o.cx, gy: r.o.gy, k: K, pitch: 0 }, vo2 = { A: A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: 0 };
    if (!r.stand) { F.use(v.who); F.figure(g, cl(v.P), vo2); F.use('RYO'); F.figure(g, cl(r.P), ro); return; } /* kneeling: Ryo astride, over him */
    /* standing headlock (front 3/4): Ryo behind, the enemy's body over him, then Ryo's locking forearm + hands composited back over the throat */
    F.use('RYO'); var J = F.figure(g, cl(r.P), ro); F.use(v.who); F.figure(g, cl(v.P), vo2);
    if (r.lock) { var e = scr(J.elR, r.o), w = scr(J.wrR, r.o), h = scr(J.handR, r.o), hl = scr(J.handL, r.o), m = [e[0] + (w[0] - e[0]) * 0.35, e[1] + (w[1] - e[1]) * 0.35];
      g.save(); g.beginPath(); g.lineCap = 'round'; g.lineJoin = 'round'; g.moveTo(m[0], m[1]); g.lineTo(w[0], w[1]); g.lineTo(h[0], h[1]); g.lineWidth = 15 * K;
      var cv = document.createElement('canvas'); cv.width = g.canvas.width; cv.height = g.canvas.height; var c2 = cv.getContext('2d'); F.use('RYO'); F.figure(c2, cl(r.P), ro);
      var hh = scr(J.head, r.o); /* mask: forearm + hands + head */
      var mk2 = document.createElement('canvas'); mk2.width = cv.width; mk2.height = cv.height; var m2 = mk2.getContext('2d'); m2.strokeStyle = m2.fillStyle = '#000'; m2.lineCap = m2.lineJoin = 'round'; m2.lineWidth = 15 * K;
      m2.beginPath(); m2.moveTo(m[0], m[1]); m2.lineTo(w[0], w[1]); m2.lineTo(h[0], h[1]); m2.stroke(); m2.beginPath(); m2.arc(hl[0], hl[1], 8 * K, 0, 7); m2.fill();
      m2.beginPath(); m2.arc(hh[0], hh[1] - 2 * K, 17 * K, 0, 7); m2.fill(); /* + Ryo's head, so his angry face always reads */
      c2.globalCompositeOperation = 'destination-in'; c2.drawImage(mk2, 0, 0); g.restore(); g.drawImage(cv, 0, 0); } };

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
    [69, mk({ leg: { L: { t: 1.3, k: 1.45 }, R: { t: -0.05, k: 1.6, f: -0.3 } }, lean: -0.05, nodN: 0.1 })],                                                 /* f96 wind-up, tall on the knee */
    [72, mk({ leg: { L: { t: 1.3, k: 1.5 }, R: { t: -0.05, k: 1.6, f: -0.3 } }, lean: 0.75, nodN: 0.25 })],                                                  /* f102 SLAM (KO), Erik: a little faster (3 frames down, was 5) */
    [80, mk({ leg: { L: { t: 1.25, k: 1.45 }, R: { t: -0.08, k: 1.6, f: -0.3 } }, lean: 0.45, nodN: 0.15 })],                                                /* holds over him */
    [88, mk({ leg: { L: { t: 0.6, k: 0.9 }, R: { t: -0.2, k: 0.7 } }, lean: 0.35, nodN: -0.1 })],                                                           /* lone ending: pushes up off the knee */
    [98, mk({ leg: { L: { t: 0.06, k: 0.1 }, R: { t: -0.08, k: 0.12 } }, lean: 0.06, nodN: -0.08 })]                                                         /* stands over him, he stays down */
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
    [70.5, mk({ leg: { L: { t: 1.48, k: 0.2 }, R: { t: 1.3, k: 0.5, s: 0.16 } }, arm: { L: { a: -1.0, b: 0.8, s: 0.4 }, R: { a: -0.7, b: 0.9, s: 0.35 } }, lean: -1.52, nodN: 0.15, tilt: -0.1, mouth: 'pain' })],
    [72.5, mk({ leg: { L: { t: 1.5, k: 0.1 }, R: { t: 1.35, k: 0.3, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.45, eyes: 'shut', mouth: 'pain' })], /* KO: head snaps to the side, limp */
    [86, mk({ leg: { L: { t: 1.5, k: 0.1 }, R: { t: 1.35, k: 0.3, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.4, eyes: 'shut', mouth: 'pain' })]
  ];
  F.TD2.AOI = { N: 99, ko: 72, state: function (f, vic, o, K) { A = AA;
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
          var hd = scr(Jv.head, vo), up = ez((f - 60) / 9), dn = ez((f - 69) / 3), rest = ez((f - 80) / 14);
          hp = [hd[0] + 4 * K, hd[1] - 30 * K - 70 * K * up + 70 * K * dn]; if (f < 60) hp = lerp([shp[0] + 10 * K, shp[1] + 30 * K], hp, ez((f - 44) / 16));
          if (f > 80) hp = lerp(hp, [shp[0] + 4 * K, shp[1] + 50 * K], rest); /* lone ending: sword back down at her side as she stands */
          ang = lerp(lerp(0.4, -PI / 2 + 0.12, ez((f - 46) / 10)), PI / 2 + 0.45, rest); if (f < 84) reach('AOI', aP, 'L', [hp[0] - 2 * K, hp[1] + 6 * K], ao, -4); }
        reach('AOI', aP, 'R', hp, ao, 4); sw = { ang: ang }; }
      return { list: [{ who: 'AOI', P: aP, o: ao, sw: sw }, { who: vic, P: vP, o: vo }] }; } };
  F.TD2.paintAoi = function (g, S, K) { A = AA; var a = S.list[0], v = S.list[1];
    F.use(v.who); F.figure(g, cl(v.P), { A: A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: 0 });
    var keep = F.VARS.AOI.sword; if (a.sw) F.VARS.AOI.sword = 0; F.use('AOI'); var J = F.figure(g, cl(a.P), { A: A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: 0 });
    if (a.sw) sayaD(g, scr(J.handR, a.o), a.sw.ang, K); F.VARS.AOI.sword = keep; };
})();
