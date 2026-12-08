/* tools/takedown/amb2.js (Erik t3885u-t3920u, Dec 7-8 2026): the NEW regular ambushes, code-painted on the shared rig (tools/ryoaoi/ra.js), the
 * enemy on his own build (enemy.js / the cast rigs). Built from the lead bot's beat sheets of Erik's reference clips (/workspace/aoi-front/REF_BEATS.md,
 * frames read by hand; limb angles are INFERRED from those notes, not traced). Moves (30 fps story frames), all with side / up / down versions:
 *   AOIF  Aoi FRONT, Sekiro-style spinning counter: HE lunges first (wind-up, big committed swing at her), she steps off-line from the foot-out low
 *         ready and spins around the attack (the spin is the dodge; 2 smear arcs), comes out inside his guard and drives the HILT of her sheathed
 *         sword into his gut (he doubles over) then his chest (knock-back, arms fly out). No cut, no blood.
 *   AOIB  Aoi BACK, Onimusha hilt + push-kick: hilt into the middle of his back (white flash), he arches and locks up (one piece), a short beat,
 *         then a straight push-kick into his lower back launches him forward; he stumbles, pitches ahead of his legs and drops face-down, one solid body.
 *   RYOF  Ryo FRONT, Bardock gut punch: VERY deep straight-rear-leg lunge, fist (head height) into the gut, held frozen while the enemy folds into a
 *         hairpin and is thrown UP over Ryo's head height, curled, then drops; only then Ryo pulls back and stands cocky. No energy / Flame.
 *   RYOB  Ryo BACK lariat (grounded stand-in; final timing waits for the Dragon Ball beat sheet).
 * Shape: RA.AMB2.<MOVE> = { N, ko (main hit frame), hit1, hit2, nFight, state(f, vic, o, K, ko), } and RA.AMB2.paint(g, S, K).
 * o = { vx, gy, view: 'side' | 'up' | 'down' }. up / down: the strike runs up / down the screen; the same 3D poses are seen from the front or the back with a
 * pitched camera (all contact points are computed from the 3D joints in the current view, so they land in every view). */
(function () {
  var F = RA, PI = Math.PI, AA = PI / 2 - 0.3, AV = -PI / 2 + 0.3, PF = 0.7; /* side yaws: striker faces right, the enemy faces her (left); PF = up/down depth foreshortening */
  function cl(o) { return JSON.parse(JSON.stringify(o)); }
  function lerp(a, b, u) { if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
    if (Array.isArray(a) && Array.isArray(b)) return a.map(function (v, i) { return lerp(v, b[i], u); });
    if (a && b && typeof a === 'object' && typeof b === 'object') { var o = {}; for (var k in b) o[k] = (k in a) ? lerp(a[k], b[k], u) : b[k]; for (var k2 in a) if (!(k2 in o)) o[k2] = a[k2]; return o; }
    return u < 0.5 ? a : b; }
  function ez(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function eo(u) { u = Math.max(0, Math.min(1, u)); return 1 - (1 - u) * (1 - u); }
  function track(keys, f) { if (f <= keys[0][0]) return cl(keys[0][1]); for (var i = 1; i < keys.length; i++) if (f <= keys[i][0]) { var a = keys[i - 1], b = keys[i], u = (f - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], b[2] === 'o' ? eo(u) : b[2] === 'l' ? u : ez(u)); } return cl(keys[keys.length - 1][1]); }
  function P0() { return { leg: { L: { t: 0, k: 0.1, s: 0.08 }, R: { t: 0, k: 0.1, s: 0.08 } }, arm: { L: { a: 0, b: 0.3, s: 0.14 }, R: { a: 0, b: 0.3, s: 0.14 } }, lean: 0, nodN: 0, tilt: 0, turn: 0, breath: 0, coat: { dz: 0, dx: 0, fl: 1, ph: 0, hy: 0 }, air: 0, pony: 0, rx: 0 }; }
  function mk(o) { var P = P0(); for (var k in o) { if (k === 'leg' || k === 'arm') { for (var s in o[k]) P[k][s] = Object.assign({}, P[k][s], o[k][s]); } else P[k] = o[k]; } return P; }
  /* ---- view ---- */
  function scr(p, o) { var c = Math.cos(o.A), s = Math.sin(o.A); return [o.cx + (p[0] * c + p[2] * s) * o.k, o.gy - p[1] * o.k + (o.pitch || 0) * (-p[0] * s + p[2] * c) * o.k]; }
  function dep(p, o) { return -p[0] * Math.sin(o.A) + p[2] * Math.cos(o.A); }
  function projDir(o, d) { var c = Math.cos(o.A), s = Math.sin(o.A); return [d[0] * c + d[2] * s, -d[1] + (o.pitch || 0) * (-d[0] * s + d[2] * c)]; } /* d = [lateral x, up y, forward z] in the body's own frame */
  /* a body placed in the view: ax = along the strike axis (rig units, + = toward the enemy's side of the screen in 'side'), lat = across it (+ = toward the camera in side, screen-right up/down) */
  function place(view, vx, gy, K, A, ax, lat) {
    if (view === 'down') return { cx: vx + lat * K, gy: gy + ax * K * PF, A: A - PI / 2, pitch: PF, k: K };
    if (view === 'up') return { cx: vx - lat * K, gy: gy - ax * K * PF, A: A + PI / 2, pitch: PF, k: K };
    return { cx: vx + ax * K, gy: gy + lat * K * 0.5, A: A, pitch: 0, k: K }; }
  function jts(who, P) { F.use(who); var Q = cl(P); F.grounded(Q); if (Q.air) Q.py += Q.air; return F.joints(Q); }
  /* hand IK to a SCREEN target in the current view: numeric Jacobian, minimum-norm step over the 3 pelvis-local DOFs (works in every view) */
  function reach(who, P, sd, tgt, o) { var a = P.arm[sd], l = P.lean || 0, c = Math.cos(l), s = Math.sin(l);
    if (!a.ik) { var J0 = jts(who, P), h0 = J0['hand' + sd], p0 = J0.pel, y = h0[1] - p0[1], z = h0[2] - p0[2]; a.ik = [h0[0] - p0[0], y * c + z * s, -y * s + z * c]; }
    function hs() { return scr(jts(who, P)['hand' + sd], o); }
    for (var it = 0; it < 18; it++) { var h = hs(), ex = tgt[0] - h[0], ey = tgt[1] - h[1]; if (Math.abs(ex) + Math.abs(ey) < 0.35) break;
      var J = [[0, 0, 0], [0, 0, 0]]; for (var d = 0; d < 3; d++) { a.ik[d] += 2; var h2 = hs(); a.ik[d] -= 2; J[0][d] = (h2[0] - h[0]) / 2; J[1][d] = (h2[1] - h[1]) / 2; }
      var m00 = J[0][0] * J[0][0] + J[0][1] * J[0][1] + J[0][2] * J[0][2] + 1e-3, m01 = J[0][0] * J[1][0] + J[0][1] * J[1][1] + J[0][2] * J[1][2], m11 = J[1][0] * J[1][0] + J[1][1] * J[1][1] + J[1][2] * J[1][2] + 1e-3, det = m00 * m11 - m01 * m01 || 1e-6,
        l0 = (m11 * ex - m01 * ey) / det, l1 = (-m01 * ex + m00 * ey) / det; for (var d2 = 0; d2 < 3; d2++) a.ik[d2] += J[0][d2] * l0 + J[1][d2] * l1; } return P; }
  /* feet level: choose the rear thigh angle so the rear ankle is as low as the front one (deep lunges stay planted on both feet) */
  function levelRear(who, P, rear) { var fr = rear === 'R' ? 'L' : 'R', best = 9, bt = P.leg[rear].t, sg = P.leg[rear].t < 0 ? -1 : 1;
    for (var t = 0.2; t < 1.6; t += 0.01) { var Q = cl(P); Q.leg[rear].t = sg * t; Q.py = 0; Q.air = 0; F.use(who); var J = F.joints(Q), d = Math.abs(J['ank' + rear][1] - J['ank' + fr][1]); if (d < best) { best = d; bt = sg * t; } }
    P.leg[rear].t = bt; return P; }
  function ankX(J, o, sd) { var p = J['ank' + sd]; return p[0] * Math.cos(o.A) + p[2] * Math.sin(o.A); }
  /* planted-foot root track (rig units along the strike axis): the root moves by exactly what the planted ankle moves */
  var STEP = 4;
  function rootTrack(who, keysFn, N, stFn, A, landF, fly) { var xs = [], r = 0, prev = null, pst = null, o = { A: A };
    for (var i = 0; i <= N * STEP; i++) { var f = i / STEP, J = jts(who, keysFn(f)), st = stFn(f), x = { L: ankX(J, o, 'L'), R: ankX(J, o, 'R') };
      if (prev) { if (st && st === pst) r -= x[st] - prev[st]; else if (!st && fly) r += fly(f) - fly(f - 1 / STEP); }
      prev = x; pst = st; xs.push(r); }
    var Jl = jts(who, keysFn(landF)); return { xs: xs, land: xs[landF * STEP] + ankX(Jl, o, 'L'), N: N }; }
  function rootAt(T, f) { var i = Math.max(0, Math.min(T.N * STEP, f * STEP)), i0 = Math.floor(i), i1 = Math.min(T.N * STEP, i0 + 1); return lerp(T.xs[i0], T.xs[i1], i - i0) - T.land; }
  /* contact points on the enemy: a point between pelvis and neck, pushed out along his own front (z) */
  function onBody(J, o, t, dz, dy) { var p = J.pel, n = J.neck; return scr([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t + (dy || 0), p[2] + (n[2] - p[2]) * t + dz], o); }
  function SL(view) { return view === 'side' ? 0 : view === 'up' ? 8 : 4; } /* up / down (Aoi back push kick only): the striker stands almost on the enemy's line - just enough to one side that the kick leg and the contact read - so the foot visibly lands on his back */
  F.AMB2 = F.AMB2 || {};

  /* ================= AOI FRONT: Sekiro spinning counter ================= */
  var AK = [
    [0, mk({ leg: { L: { t: 0.12, k: 0.16 }, R: { t: -0.12, k: 0.14 } }, arm: { L: { a: 0.25, b: 0.7 }, R: { a: 0.1, b: 0.5 } }, lean: 0.08, nodN: -0.05 })],
    [5, mk({ leg: { L: { t: 0.9, k: 0.1, s: 0.12 }, R: { t: 0.35, k: 1.62, s: 0.12 } }, arm: { L: { a: 0.75, b: 0.9, s: 0.25 }, R: { a: -0.7, b: 0.45, s: 0.2 } }, lean: 0.55, nodN: -0.42, pony: 0.25 }), 'o'], /* clip1: FOOT-OUT READY */
    [9, mk({ leg: { L: { t: 0.92, k: 0.1, s: 0.12 }, R: { t: 0.4, k: 1.72, s: 0.12 } }, arm: { L: { a: 0.8, b: 0.95, s: 0.25 }, R: { a: -0.8, b: 0.4, s: 0.22 } }, lean: 0.64, nodN: -0.5, pony: 0.1 })], /* coiled as his swing arrives */
    [11, mk({ leg: { L: { t: 0.35, k: 0.55, s: 0.1 }, R: { t: 0.15, k: 0.95, s: 0.1 } }, arm: { L: { a: 0.9, b: 0.5, s: 0.7 }, R: { a: -1.0, b: 0.25, s: 0.7 } }, lean: 0.35, nodN: -0.3, air: 3, pony: 0.5 })], /* spin starts: off the line */
    [14, mk({ leg: { L: { t: 0.18, k: 0.6, s: 0.1 }, R: { t: -0.15, k: 0.85, s: 0.1 } }, arm: { L: { a: 0.85, b: 0.35, s: 1.0 }, R: { a: -1.1, b: 0.2, s: 1.0 } }, lean: 0.25, nodN: -0.2, air: 7, pony: 0.75 })],
    [18, mk({ leg: { L: { t: 0.85, k: 0.8, s: 0.12 }, R: { t: -0.55, k: 0.22, s: 0.1 } }, arm: { L: { a: 0.35, b: 1.6, s: 0.25 }, R: { a: -0.55, b: 1.9, s: 0.25 } }, lean: 0.36, nodN: -0.3, air: 0, pony: 0.5 })], /* plants inside his guard */
    [21, mk({ leg: { L: { t: 1.05, k: 0.95, s: 0.12 }, R: { t: -0.75, k: 0.05, s: 0.1 } }, lean: 0.46, nodN: -0.36, pony: 0.3 }), 'o'], /* HILT THRUST 1 (gut) */
    [23, mk({ leg: { L: { t: 1.0, k: 0.9, s: 0.12 }, R: { t: -0.7, k: 0.1, s: 0.1 } }, lean: 0.26, nodN: -0.26, pony: 0.15 })],
    [26, mk({ leg: { L: { t: 1.04, k: 0.88, s: 0.12 }, R: { t: -0.82, k: 0.03, s: 0.1 } }, lean: 0.32, nodN: -0.34, pony: 0.35 }), 'o'], /* HILT THRUST 2 (chest) */
    [32, mk({ leg: { L: { t: 1.02, k: 0.88, s: 0.12 }, R: { t: -0.8, k: 0.05, s: 0.1 } }, lean: 0.3, nodN: -0.3, pony: 0.1 })],
    [40, mk({ leg: { L: { t: 0.38, k: 0.38, s: 0.1 }, R: { t: -0.3, k: 0.2, s: 0.1 } }, arm: { L: { a: 0.3, b: 0.8, s: 0.16 }, R: { a: 0.25, b: 0.5, s: 0.16 } }, lean: 0.14, nodN: -0.1, pony: -0.1 })],
    [46, mk({ leg: { L: { t: 0.22, k: 0.2, s: 0.09 }, R: { t: -0.2, k: 0.15, s: 0.09 } }, arm: { L: { a: 0.25, b: 0.75, s: 0.15 }, R: { a: 0.15, b: 0.45, s: 0.15 } }, lean: 0.08, nodN: -0.06, pony: 0 })]
  ];
  var SW = [[0, [-0.55, -0.83]], [5, [-0.8, -0.6]], [9, [-0.85, -0.52]], [12, [-1, -0.22]], [13.4, [-0.5, -0.85]], [15.4, [-0.55, -0.82]], [17, [-1, -0.08]], [18, [-1, 0.04]], [21, [-1, 0.03]], [23, [-1, 0.02]], [26, [-0.98, -0.14]], [32, [-0.98, -0.12]], [40, [-0.55, -0.83]], [46, [-0.5, -0.86]]];
  function aoiA(f) { return AA + 2 * PI * ez((f - 9) / 9); }
  function aoiLat(f) { return 20 * ez((f - 8) / 4) * (1 - 0.55 * ez((f - 21) / 8)); } /* steps off-line as the swing arrives, stays beside / behind his extended arm */
  var DSPIN = 52, DLAND = 100;
  /* the enemy: he LUNGES first. rx > 0 = toward her. f9 = the swing fully out (her head / torso line), she is already gone (f9-17 overextended) */
  var VK = [
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02, rx: -24 })],
    [3, mk({ leg: { L: { t: -0.1, k: 0.2 }, R: { t: -0.32, k: 0.3 } }, arm: { L: { a: 0.5, b: 1.2, s: 0.2 }, R: { a: -0.95, b: 1.6, s: 0.2 } }, lean: -0.24, nodN: -0.1, mouth: 'shout', rx: -28 })], /* winds up: weight back, swing arm cocked */
    [6, mk({ leg: { L: { t: 0.7, k: 0.5 }, R: { t: -0.45, k: 0.3 } }, arm: { L: { a: -0.3, b: 0.6, s: 0.25 }, R: { a: 0.8, b: 1.0, s: 0.15 } }, lean: 0.4, nodN: -0.05, mouth: 'shout', rx: -4 }), 'o'], /* lunges */
    [9, mk({ leg: { L: { t: 0.85, k: 0.85 }, R: { t: -0.62, k: 0.2 } }, arm: { L: { a: -0.5, b: 0.4, s: 0.3 }, R: { a: 1.5, b: 0.05, s: 0.05 } }, lean: 0.58, nodN: -0.1, mouth: 'shout', rx: 24 }), 'o'], /* foot stomps, swing fully out */
    [18, mk({ leg: { L: { t: 0.85, k: 0.85 }, R: { t: -0.62, k: 0.2 } }, arm: { L: { a: -0.5, b: 0.4, s: 0.3 }, R: { a: 1.5, b: 0.05, s: 0.05 } }, lean: 0.52, nodN: -0.1, mouth: 'shout', rx: 25, turn: -0.25 })], /* overextended, she is behind it */
    [21, mk({ leg: { L: { t: 0.85, k: 0.85 }, R: { t: -0.62, k: 0.2 } }, arm: { L: { a: 1.2, b: 0.4, s: 0.2 }, R: { a: 1.3, b: 0.3, s: 0.1 } }, lean: 0.5, nodN: -0.05, mouth: 'shout', rx: 22, turn: -0.25 })],
    [24, mk({ leg: { L: { t: 0.5, k: 0.8 }, R: { t: 0.38, k: 0.7 } }, arm: { L: { a: 0.75, b: 1.55, s: 0.1 }, R: { a: 0.7, b: 1.6, s: 0.1 } }, lean: 0.62, nodN: 0.45, mouth: 'pain', rx: 6 }), 'o'], /* HIT 1: doubles over */
    [26, mk({ leg: { L: { t: 0.52, k: 0.82 }, R: { t: 0.4, k: 0.72 } }, arm: { L: { a: 0.78, b: 1.6, s: 0.1 }, R: { a: 0.72, b: 1.62, s: 0.1 } }, lean: 0.64, nodN: 0.48, mouth: 'pain', rx: 5 })],
    [29, mk({ leg: { L: { t: -0.22, k: 0.3 }, R: { t: 0.12, k: 0.2 } }, arm: { L: { a: 2.4, b: 0.35, s: 0.75 }, R: { a: 2.05, b: 0.45, s: 0.65 } }, lean: -0.55, nodN: -0.5, mouth: 'pain', air: 4, rx: -18 }), 'o'], /* HIT 2: rocked back, arms fly out */
    [32, mk({ leg: { L: { t: -0.3, k: 0.35 }, R: { t: 0.2, k: 0.3 } }, arm: { L: { a: 2.6, b: 0.3, s: 0.8 }, R: { a: 2.2, b: 0.4, s: 0.7 } }, lean: -0.82, nodN: -0.45, mouth: 'pain', air: 2, rx: -26 })]
  ];
  var VKO = VK.concat([
    [37, mk({ leg: { L: { t: 0.7, k: 0.3 }, R: { t: 0.55, k: 0.45 } }, arm: { L: { a: 2.3, b: 0.4, s: 0.6 }, R: { a: 1.6, b: 0.5, s: 0.5 } }, lean: -1.15, nodN: -0.3, mouth: 'pain', air: 8, rx: -40 })],
    [41, mk({ leg: { L: { t: 1.48, k: 0.12, s: 0.12 }, R: { t: 1.38, k: 0.35, s: 0.16 } }, arm: { L: { a: -1.3, b: 0.3, s: 0.5 }, R: { a: -1.0, b: 0.5, s: 0.35 } }, lean: -1.52, nodN: -0.05, tilt: -0.2, mouth: 'pain', rx: -52 })],
    [43, mk({ leg: { L: { t: 1.4, k: 0.25, s: 0.12 }, R: { t: 1.3, k: 0.45, s: 0.16 } }, arm: { L: { a: -1.2, b: 0.4, s: 0.5 }, R: { a: -0.9, b: 0.6, s: 0.35 } }, lean: -1.44, nodN: 0.1, tilt: -0.2, air: 3, mouth: 'pain', rx: -52 })],
    [46, mk({ leg: { L: { t: 1.5, k: 0.1, s: 0.12 }, R: { t: 1.35, k: 0.3, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.42, rx: -52 })]
  ]);
  var VFT = VK.concat([ /* fight: staggers back a step, then straightens into a guard that matches his standing sprite (no pop at the handover) */
    [36, mk({ leg: { L: { t: 0.3, k: 0.5 }, R: { t: -0.35, k: 0.3 } }, arm: { L: { a: 0.9, b: 1.5, s: 0.2 }, R: { a: 0.8, b: 1.6, s: 0.2 } }, lean: 0.12, nodN: 0.1, mouth: 'pain', rx: -30 })],
    [40, mk({ leg: { L: { t: 0.1, k: 0.2 }, R: { t: -0.1, k: 0.2 } }, arm: { L: { a: 0.3, b: 1.2, s: 0.2 }, R: { a: 0.25, b: 1.15, s: 0.2 } }, lean: 0.03, nodN: 0.02, rx: -30 })],
    [43, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02, rx: -30 })]
  ]);
  var AXS = null;
  function aoiX() { return AXS || (AXS = rootTrack('AOI', function (f) { return track(AK, f); }, 46, function (f) { return f < 9 ? 'R' : f < 18 ? null : 'L'; }, AA, 18, function (f) { return DSPIN * ez((f - 9) / 9); })); }
  function enemyO(view, o, K, P, A, back) { var rx = P.rx || 0; return place(view, o.vx, o.gy, K, A, (back ? 1 : -1) * rx, back && view !== 'side' ? Math.min(34, 2 * Math.max(0, rx)) : 0); } /* up/down back KOs: the fall drifts off the striker's line so his body is not hidden behind her */
  F.AMB2.AOIF = { N: 46, hit1: 21, ko: 26, nFight: 44, fEnd: 33, snap: 26, /* fight: the 2nd hit's snap, then his jolt-back reaction plays out and the battle starts */
    state: function (f, vic, o, K, ko) { if (ko == null) ko = true; var view = o.view || 'side';
      var vP = track(ko ? VKO : VFT, f), vo = enemyO(view, o, K, vP, AV, false), aP = track(AK, f), A = aoiA(f), ao = place(view, o.vx, o.gy, K, A, aoiX() && rootAt(aoiX(), f) - DLAND, aoiLat(f) + SL(view)), flash = null, smear = null;
      aP.mouth = 'grit'; F.VARS.AOI.scowl = 1;
      var d = track(SW, f), lx = (f > 9 && f < 18) ? -0.32 : 0, sv = projDir(ao, [lx, d[1], d[0]]);
      var w = f < 18 ? 0 : f < 21 ? eo((f - 18) / 3) : f < 23 ? 1 - 0.45 * ez((f - 21) / 2) : f < 26 ? 0.55 + 0.45 * eo((f - 23) / 3) : f < 32 ? 1 : 1 - ez((f - 32) / 6);
      if (w > 0) { var V1 = track(ko ? VKO : VFT, Math.min(f, 21)), V2 = track(ko ? VKO : VFT, Math.min(f, 26)), o1 = enemyO(view, o, K, V1, AV, false), o2 = enemyO(view, o, K, V2, AV, false),
          T1 = onBody(jts(vic, V1), o1, 0.28, 11), T2 = onBody(jts(vic, V2), o2, 0.72, 12), T = f < 23 ? T1 : lerp(T1, T2, ez((f - 23) / 3)), pom = 21 * K, Th = [T[0] + sv[0] * pom, T[1] + sv[1] * pom];
        var Ja = jts('AOI', aP), h0 = scr(Ja.handR, ao); reach('AOI', aP, 'R', lerp(h0, Th, w), ao);
        var hp = lerp(h0, Th, w), hl = [hp[0] + sv[0] * 30 * K, hp[1] + sv[1] * 30 * K], hl0 = scr(Ja.handL, ao); reach('AOI', aP, 'L', lerp(hl0, hl, Math.min(1, w * 1.15)), ao);
        if ((f >= 21 && f < 24) || (f >= 26 && f < 30)) { var hf = f < 24 ? 21 : 26, Tf = hf === 21 ? T1 : T2; flash = { x: Tf[0], y: Tf[1], u: (f - hf) / (hf === 21 ? 3 : 4), big: hf === 26 }; } }
      if (f >= 9.5 && f < 17.5) { var Jp = jts('AOI', aP), pc = scr(Jp.chest, ao); smear = { x: pc[0], y: pc[1], u: (f - 9.5) / 8, A: A, k: K, v: view !== 'side' }; } /* the spin's trailing arcs */
      return { f: f, view: view, list: [{ who: 'AOI', P: aP, o: ao, sw: { v: sv }, flash: flash, smear: smear }, { who: vic, P: vP, o: vo }] }; } };

  /* ================= RYO FRONT: Bardock gut punch ================= */
  var RK = [
    [0, mk({ leg: { L: { t: 0.1, k: 0.14 }, R: { t: -0.12, k: 0.14 } }, arm: { L: { a: 0.2, b: 0.9 }, R: { a: 0.1, b: 0.8 } }, lean: 0.06, nodN: -0.05 })],
    [3, mk({ leg: { L: { t: 0.55, k: 0.6, s: 0.12 }, R: { t: -0.3, k: 0.5, s: 0.12 } }, arm: { L: { a: 0.9, b: 1.7, s: 0.2 }, R: { a: 0.5, b: 1.9, s: 0.2 } }, lean: 0.22, nodN: -0.2 })], /* steps in, drops his weight */
    [6, mk({ leg: { L: { t: 0.95, k: 0.95, s: 0.12 }, R: { t: -0.6, k: 0.3, s: 0.12 } }, arm: { L: { a: 0.9, b: 1.8, s: 0.2 }, R: { a: -0.7, b: 2.1, s: 0.25 } }, lean: 0.5, nodN: -0.3, turn: -0.15 })], /* the fist cocked at the hip, dropping */
    [9, mk({ leg: { L: { t: 1.5, k: 1.5, s: 0.13 }, R: { t: -1.05, k: 0.02, s: 0.11, f: 0.6 } }, arm: { L: { a: -0.9, b: 0.5, s: 0.35 } }, lean: 1.0, nodN: -0.55, turn: 0.2 }), 'o'], /* VERY deep lunge: rear leg straight, the fist in */
    [31, mk({ leg: { L: { t: 1.5, k: 1.5, s: 0.13 }, R: { t: -1.05, k: 0.02, s: 0.11, f: 0.6 } }, arm: { L: { a: -0.9, b: 0.5, s: 0.35 } }, lean: 1.0, nodN: -0.55, turn: 0.2 }), 'l'], /* frozen through the whole reaction */
    [37, mk({ leg: { L: { t: 1.0, k: 1.0, s: 0.13 }, R: { t: -0.6, k: 0.15, s: 0.11 } }, arm: { L: { a: 0.4, b: 1.8, s: 0.2 }, R: { a: 0.35, b: 1.9, s: 0.2 } }, lean: 0.4, nodN: -0.25 })],
    [46, mk({ leg: { L: { t: 0.18, k: 0.12, s: 0.12 }, R: { t: -0.3, k: 0.1, s: 0.14 } }, arm: { L: { a: 0.12, b: 1.1, s: 0.35 }, R: { a: 0.2, b: 0.9, s: 0.2 } }, lean: -0.08, nodN: 0.12, tilt: 0.12 })] /* cocky */
  ];
  levelRear('RYO', RK[3][1], 'R'); RK[4][1].leg.R.t = RK[3][1].leg.R.t;
  /* the enemy: folds into a hairpin on the fist (f9), is thrown UP and arcs back over Ryo's head height, curled, then drops (f30). rx > 0 = away from Ryo (+ along the strike axis) is -rx here */
  var RVK = [
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [7, mk({ leg: { L: { t: 0.02, k: 0.1 }, R: { t: -0.1, k: 0.12 } }, arm: { L: { a: 0.4, b: 1.1, s: 0.2 }, R: { a: 0.35, b: 1.15, s: 0.2 } }, lean: -0.1, nodN: -0.1, mouth: 'shout' })],
    [9, mk({ leg: { L: { t: 0.05, k: 0.1 }, R: { t: -0.1, k: 0.12 } }, arm: { L: { a: 0.45, b: 1.2, s: 0.2 }, R: { a: 0.4, b: 1.2, s: 0.2 } }, lean: -0.1, nodN: -0.1, mouth: 'shout' })],
    [10, mk({ leg: { L: { t: 0.4, k: 0.5, s: 0.1 }, R: { t: 0.3, k: 0.55, s: 0.1 } }, arm: { L: { a: 0.7, b: 0.9, s: 0.25 }, R: { a: 0.65, b: 0.95, s: 0.25 } }, lean: 0.8, nodN: 0.3, mouth: 'pain', air: 10, rx: -2 }), 'o'], /* the fist sinks in: he bends over it */
    [11, mk({ leg: { L: { t: 0.5, k: 1.5, s: 0.1 }, R: { t: 0.4, k: 1.55, s: 0.1 } }, arm: { L: { a: 1.0, b: 0.9, s: 0.25 }, R: { a: 0.95, b: 0.95, s: 0.25 } }, lean: 1.05, nodN: 0.5, mouth: 'pain', air: 38, rx: -22 }), 'o'], /* folds at the waist round the fist, knees pulled up UNDER him */
    [12.5, mk({ leg: { L: { t: 0.32, k: 1.7, s: 0.1 }, R: { t: 0.22, k: 1.75, s: 0.1 } }, arm: { L: { a: 1.25, b: 0.7, s: 0.3 }, R: { a: 1.2, b: 0.75, s: 0.3 } }, lean: 1.1, nodN: 0.5, mouth: 'pain', air: 64, rx: -40 }), 'o'], /* curled under the fist, tilting face-first */
    [15.5, mk({ leg: { L: { t: 0.2, k: 1.65, s: 0.1 }, R: { t: 0.1, k: 1.7, s: 0.1 } }, arm: { L: { a: 1.4, b: 0.6, s: 0.3 }, R: { a: 1.35, b: 0.65, s: 0.3 } }, lean: 1.25, nodN: 0.45, mouth: 'pain', air: 68, rx: -48 })], /* the held curl: body angled forward, legs tucked beneath */
    [19, mk({ leg: { L: { t: 0.05, k: 1.3, s: 0.1 }, R: { t: -0.05, k: 1.35, s: 0.1 } }, arm: { L: { a: 1.6, b: 0.5, s: 0.35 }, R: { a: 1.55, b: 0.55, s: 0.35 } }, lean: 1.52, nodN: 0.35, mouth: 'pain', air: 42, rx: -54 })] /* about to land face-first */
  ];
  var RVKO = RVK.concat([
    [25, mk({ leg: { L: { t: -1.35, k: 0.25, s: 0.12 }, R: { t: -1.3, k: 0.3, s: 0.14 } }, arm: { L: { a: 2.0, b: 0.4, s: 0.45 }, R: { a: 1.9, b: 0.45, s: 0.4 } }, lean: 1.57, nodN: 0.2, mouth: 'pain', air: 3, rx: -54 }), 'o'], /* lands face-first, flat */
    [27, mk({ leg: { L: { t: -1.4, k: 0.2, s: 0.12 }, R: { t: -1.35, k: 0.25, s: 0.14 } }, arm: { L: { a: 2.05, b: 0.4, s: 0.45 }, R: { a: 1.95, b: 0.45, s: 0.4 } }, lean: 1.5, nodN: 0.2, air: 2, rx: -55 })], /* small bounce */
    [30, mk({ leg: { L: { t: -1.45, k: 0.1, s: 0.12 }, R: { t: -1.4, k: 0.15, s: 0.14 } }, arm: { L: { a: 2.1, b: 0.35, s: 0.45 }, R: { a: 2.0, b: 0.4, s: 0.4 } }, lean: 1.56, nodN: 0.2, tilt: 0.25, rx: -56 })]
  ]);
  var RVFT = RVK.concat([ /* fight (not reached in game: the battle starts in the air): lands on his feet, doubled over, then a guard */
    [26, mk({ leg: { L: { t: 0.5, k: 0.9 }, R: { t: 0.1, k: 0.5 } }, arm: { L: { a: 0.6, b: 1.7, s: 0.1 }, R: { a: 0.55, b: 1.75, s: 0.1 } }, lean: 0.7, nodN: 0.4, mouth: 'pain', rx: -14 })],
    [30, mk({ leg: { L: { t: 0.3, k: 0.5 }, R: { t: -0.2, k: 0.3 } }, arm: { L: { a: 0.8, b: 1.6, s: 0.2 }, R: { a: 0.7, b: 1.7, s: 0.2 } }, lean: 0.25, nodN: 0.1, mouth: 'pain', rx: -14 })],
    [34, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02, rx: -14 })]
  ]);
  var RXS = null, RLAND = 70, FIST = {};
  function ryoX() { return RXS || (RXS = rootTrack('RYO', function (f) { return track(RK, f); }, 46, function (f) { return f < 9 ? 'R' : 'L'; }, AA, 9)); }
  F.AMB2.RYOF = { ghostA: 0.4, N: 46, hit1: -1, ko: 9, nFight: 42, fEnd: 17, snap: 12, /* fight: the snap at the fist, the battle starts while he is airborne in the curl */
    state: function (f, vic, o, K, ko) { if (ko == null) ko = true; var view = o.view || 'side';
      var rP = track(RK, f), ro = place(view, o.vx, o.gy, K, AA, rootAt(ryoX(), f) - RLAND, 0), flash = null;
      rP.mouth = f >= 6 && f < 18 ? 'shout' : 'grit'; F.VARS.RYO.scowl = 1;
      /* the fist at impact (arm straight forward, a touch up) fixes where the enemy hangs: his belly is put ON it at f9 (cached per view), the same 3D in every view */
      var key = view + K.toFixed(3), FX = FIST[key];
      if (!FX) { var P9 = track(RK, 9); P9.arm.R = { a: 1.72, b: 0.03, s: 0.06 }; var R9 = place(view, o.vx, o.gy, K, AA, rootAt(ryoX(), 9) - RLAND, 0), H = scr(jts('RYO', P9).handR, R9),
          vo0 = place(view, o.vx, o.gy, K, AV, 0, 0), B0 = onBody(jts(vic, track(RVK, 9)), vo0, 0.2, 8), ex = H[0] - B0[0], ey = B0[1] - H[1];
        FX = FIST[key] = { H: H, ax: view === 'side' ? ex / K : view === 'down' ? -ey / (K * PF) : ey / (K * PF), lat: view === 'side' ? 0 : (view === 'down' ? ex / K : -ex / K), air: view === 'side' ? ey / K : 0 }; }
      var vP = track(ko ? RVKO : RVFT, f), vo = place(view, o.vx, o.gy, K, view === 'side' ? AV : AV - 1.3 * ez((f - 9.5) / 3.5), FX.ax - (vP.rx || 0), FX.lat + (view === 'side' ? 0 : (view === 'down' ? 1 : -1) * 84 * ez((f - 9.5) / 4))); /* up / down: the curl angles off to one side as he leaves the ground, so he is not hidden behind Ryo */ vP.air = (vP.air || 0) + FX.air * (1 - ez((f - 9) / 4));
      var w = f < 6 ? 0 : f < 9 ? eo((f - 6) / 3) : f < 31 ? 1 : 1 - ez((f - 31) / 5);
      if (w > 0) { var h0 = scr(jts('RYO', rP).handR, ro), T = FX.H; reach('RYO', rP, 'R', lerp(h0, T, w), ro); if (f >= 9 && f < 13) flash = { x: T[0], y: T[1], u: (f - 9) / 4, big: true }; }
      return { f: f, view: view, vicTop: view !== 'side' && f >= 10.5, list: [{ who: 'RYO', P: rP, o: ro, flash: flash }, { who: vic, P: vP, o: vo }] }; } };

  /* ================= AOI BACK: hilt + push-kick (Onimusha) ================= */
  var BK = [
    [0, mk({ leg: { L: { t: 0.12, k: 0.16 }, R: { t: -0.12, k: 0.14 } }, arm: { L: { a: 0.25, b: 0.7 }, R: { a: 0.1, b: 0.5 } }, lean: 0.1, nodN: -0.05 })],
    [3, mk({ leg: { L: { t: 0.55, k: 0.25 }, R: { t: -0.45, k: 0.4 } }, arm: { L: { a: 0.5, b: 1.0 }, R: { a: -0.4, b: 0.9 } }, lean: 0.3, nodN: -0.25, pony: 0.3 })],
    [6, mk({ leg: { L: { t: 0.35, k: 0.45, s: 0.12 }, R: { t: -0.4, k: 0.4, s: 0.12 } }, arm: { L: { a: 0.6, b: 1.2, s: 0.25 }, R: { a: -0.6, b: 1.7, s: 0.25 } }, lean: 0.3, nodN: -0.25, pony: 0.25 })],
    [9, mk({ leg: { L: { t: 0.5, k: 0.55, s: 0.12 }, R: { t: -0.5, k: 0.2, s: 0.12 } }, lean: 0.36, nodN: -0.3, pony: 0.4 }), 'o'], /* HILT into his back */
    [14, mk({ leg: { L: { t: 0.48, k: 0.52, s: 0.12 }, R: { t: -0.5, k: 0.22, s: 0.12 } }, lean: 0.32, nodN: -0.28, pony: 0.15 })], /* holds while he locks up */
    [17, mk({ leg: { L: { t: 1.3, k: 1.5, s: 0.1 }, R: { t: -0.1, k: 0.2, s: 0.1 } }, arm: { L: { a: 0.7, b: 1.1, s: 0.3 }, R: { a: -0.5, b: 1.5, s: 0.3 } }, lean: -0.1, nodN: -0.15, pony: 0.2 })], /* front foot lifts, knee high */
    [19, mk({ leg: { L: { t: 1.55, k: 0.15, s: 0.1 }, R: { t: -0.14, k: 0.15, s: 0.1 } }, arm: { L: { a: 0.5, b: 0.8, s: 0.45 }, R: { a: -0.8, b: 1.0, s: 0.4 } }, lean: -0.35, nodN: -0.1, pony: 0.45 }), 'o'], /* PUSH-KICK, straight into his lower back */
    [23, mk({ leg: { L: { t: 0.5, k: 0.6, s: 0.1 }, R: { t: -0.2, k: 0.3, s: 0.1 } }, arm: { L: { a: 0.45, b: 0.9, s: 0.3 }, R: { a: -0.3, b: 1.0, s: 0.3 } }, lean: -0.02, nodN: -0.1, pony: 0.1 })],
    [29, mk({ leg: { L: { t: 0.55, k: 0.75, s: 0.11 }, R: { t: -0.5, k: 0.6, s: 0.12 } }, arm: { L: { a: 0.4, b: 0.9, s: 0.22 }, R: { a: -0.2, b: 0.9, s: 0.2 } }, lean: -0.14, nodN: -0.08, pony: -0.05 })], /* low, composed, weight back */
    [36, mk({ leg: { L: { t: 0.55, k: 0.75, s: 0.11 }, R: { t: -0.5, k: 0.6, s: 0.12 } }, arm: { L: { a: 0.4, b: 0.9, s: 0.22 }, R: { a: -0.2, b: 0.9, s: 0.2 } }, lean: -0.14, nodN: -0.08, pony: 0 })]
  ];
  var BSW = [[0, [0, -0.55, -0.83]], [3, [0, -0.7, -0.7]], [6, [0, -0.8, -0.6]], [9, [0, -0.9, -0.42]], [14, [0, -0.9, -0.42]], [17, [0, -0.6, -0.8]], [23, [0, -0.5, -0.86]], [29, [0, -0.3, -0.95]], [36, [0, -0.3, -0.95]]];
  /* the enemy in ONE piece: arch + lock (f9-17), launched by the kick (f19), pitches ahead of his legs, drops face-down. Every pose keeps the legs on the torso's line (lean + thigh angles agree) */
  var BVK = [
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [9, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [11, mk({ leg: { L: { t: 0.0, k: 0.02 }, R: { t: -0.1, k: 0.03 } }, arm: { L: { a: -0.4, b: 0.1, s: 0.6 }, R: { a: -0.35, b: 0.12, s: 0.55 } }, lean: -0.34, nodN: -0.28, air: 2, mouth: 'pain', rx: 5 }), 'o'], /* arches, rigid, one piece */
    [18, mk({ leg: { L: { t: 0.0, k: 0.02 }, R: { t: -0.1, k: 0.03 } }, arm: { L: { a: -0.42, b: 0.1, s: 0.62 }, R: { a: -0.37, b: 0.12, s: 0.58 } }, lean: -0.36, nodN: -0.3, air: 2, mouth: 'pain', rx: 6 })] /* locked up, held */
  ];
  var BVKO = BVK.concat([
    [21, mk({ leg: { L: { t: 0.25, k: 0.15 }, R: { t: -0.3, k: 0.1 } }, arm: { L: { a: 1.1, b: 0.4, s: 0.4 }, R: { a: 1.0, b: 0.5, s: 0.4 } }, lean: 0.62, nodN: 0.15, air: 6, mouth: 'pain', rx: 24 }), 'o'], /* launched forward: upper body ahead of his legs */
    [24, mk({ leg: { L: { t: -0.35, k: 0.2 }, R: { t: 0.45, k: 0.25 } }, arm: { L: { a: 1.7, b: 0.4, s: 0.4 }, R: { a: 1.6, b: 0.5, s: 0.4 } }, lean: 0.95, nodN: 0.1, air: 10, mouth: 'pain', rx: 46 })], /* stumbling step */
    [27, mk({ leg: { L: { t: -0.9, k: 0.15 }, R: { t: -0.8, k: 0.2 } }, arm: { L: { a: 2.1, b: 0.4, s: 0.4 }, R: { a: 2.0, b: 0.5, s: 0.4 } }, lean: 1.3, nodN: 0.12, air: 8, mouth: 'pain', rx: 66 })], /* tipping over, legs trail behind */
    [30, mk({ leg: { L: { t: -1.45, k: 0.08 }, R: { t: -1.4, k: 0.14 } }, arm: { L: { a: 2.2, b: 0.4, s: 0.4 }, R: { a: 2.1, b: 0.5, s: 0.35 } }, lean: 1.55, nodN: 0.15, air: 0, mouth: 'pain', rx: 80 }), 'o'], /* face-down flat */
    [32, mk({ leg: { L: { t: -1.4, k: 0.14 }, R: { t: -1.36, k: 0.2 } }, arm: { L: { a: 2.1, b: 0.5, s: 0.4 }, R: { a: 2.0, b: 0.6, s: 0.35 } }, lean: 1.5, nodN: 0.1, air: 2, mouth: 'pain', rx: 81 })], /* bounce */
    [36, mk({ leg: { L: { t: -1.5, k: 0.06 }, R: { t: -1.44, k: 0.12 } }, arm: { L: { a: 2.15, b: 0.3, s: 0.45 }, R: { a: 2.15, b: 0.35, s: 0.4 } }, lean: 1.56, nodN: 0.2, tilt: 0.3, rx: 81 })]
  ]);
  var BVFT = BVK.concat([ /* fight: shoved off, stumbles two steps and catches himself, then straightens (matches his standing sprite) */
    [21, mk({ leg: { L: { t: 0.25, k: 0.15 }, R: { t: -0.3, k: 0.1 } }, arm: { L: { a: 1.1, b: 0.4, s: 0.4 }, R: { a: 1.0, b: 0.5, s: 0.4 } }, lean: 0.62, nodN: 0.15, air: 6, mouth: 'pain', rx: 24 }), 'o'],
    [24, mk({ leg: { L: { t: -0.35, k: 0.2 }, R: { t: 0.45, k: 0.25 } }, arm: { L: { a: 1.3, b: 0.8, s: 0.4 }, R: { a: 1.2, b: 0.9, s: 0.4 } }, lean: 0.8, nodN: 0.1, air: 6, mouth: 'pain', rx: 42 })],
    [28, mk({ leg: { L: { t: 0.5, k: 0.6 }, R: { t: -0.45, k: 0.35 } }, arm: { L: { a: 0.8, b: 1.2, s: 0.3 }, R: { a: 0.7, b: 1.3, s: 0.3 } }, lean: 0.4, nodN: 0.1, mouth: 'pain', rx: 56 })],
    [32, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02, rx: 58 })]
  ]);
  var BLAND = 54, BXS = null;
  function aobX() { return BXS || (BXS = rootTrack('AOI', function (f) { return track(BK, f); }, 36, function (f) { return f < 3 ? 'R' : f < 6 ? 'L' : 'R'; }, AA, 6)); }
  F.AMB2.AOIB = { N: 36, hit1: -1, ko: 9, hit2: 19, nFight: 34, fightFall: 1, snap: 30, fEnd: 33, /* fight: the snap when he hits the floor; he opens the battle getting up */
    state: function (f, vic, o, K, ko) { if (ko == null) ko = true; var view = o.view || 'side';
      var vP = track(ko ? BVKO : BVFT, f), vo = enemyO(view, o, K, vP, AA, true), aP = track(BK, f), ao = place(view, o.vx, o.gy, K, AA, rootAt(aobX(), f) - BLAND, SL(view)), flash = null;
      aP.mouth = 'grit'; F.VARS.AOI.scowl = 1;
      var d = track(BSW, f), sv = projDir(ao, d), w = f < 6 ? 0 : f < 9 ? eo((f - 6) / 3) : f < 14 ? 1 : 1 - ez((f - 14) / 3);
      if (w > 0) { var Vt = track(ko ? BVKO : BVFT, Math.max(9, Math.min(f, 14))), ot = enemyO(view, o, K, Vt, AA, true), T = onBody(jts(vic, Vt), ot, 0.5, -10), pom = 21 * K, Th = [T[0] + sv[0] * pom, T[1] + sv[1] * pom];
        var Ja = jts('AOI', aP), h0 = scr(Ja.handR, ao); reach('AOI', aP, 'R', lerp(h0, Th, w), ao); if (f >= 9 && f < 12) flash = { x: T[0], y: T[1], u: (f - 9) / 3, big: true }; }
      if (f >= 19 && f < 22) { var Vk = track(ko ? BVKO : BVFT, 19), ok = enemyO(view, o, K, Vk, AA, true), tk = onBody(jts(vic, Vk), ok, 0.18, -10); flash = { x: tk[0], y: tk[1], u: (f - 19) / 3, big: false }; }
      return { f: f, view: view, list: [{ who: 'AOI', P: aP, o: ao, sw: { v: sv }, flash: flash }, { who: vic, P: vP, o: vo }] }; } };

  /* ================= RYO BACK: DOUBLE AXE HANDLE from behind (axe-ref/BEATS.md: Undertaker on Bret + Vegeta on Recoome). ~760 ms:
     step in behind (0-120), clasped hands rise and cock behind the head with a lean back (120-220), short hold (220-300), fast downswing + white smear (300-380),
     CONTACT upper back / neck at ~380 with a 120 ms freeze, he folds and drops face-down as ONE piece (500-640), Ryo squares up (640-760). Grounded, no Flame. ================= */
  var LARM = null;
  function larmLen() { if (LARM) return LARM; var P = mk({ arm: { R: { a: Math.PI, b: 0, s: 0 } } }), J = jts('RYO', P); return (LARM = Math.hypot(J.handR[0] - J.shR[0], J.handR[1] - J.shR[1], J.handR[2] - J.shR[2])); }
  function cl01(u) { return Math.max(0, Math.min(1, u)); }
  var LK = [
    [0, mk({ leg: { L: { t: 0.5, k: 0.25, s: 0.1 }, R: { t: -0.5, k: 0.35, s: 0.1 } }, arm: { L: { a: 0.7, b: 1.5 }, R: { a: -0.2, b: 1.4 } }, lean: 0.2, nodN: -0.1, mouth: 'grit' })],
    [3, mk({ leg: { L: { t: 0.28, k: 0.28, s: 0.1 }, R: { t: -0.3, k: 0.22, s: 0.1 } }, arm: { L: { a: 0.7, b: 1.5 }, R: { a: 0.3, b: 1.4 } }, lean: 0.06, nodN: -0.05, mouth: 'grit' })],
    [5.5, mk({ leg: { L: { t: 0.27, k: 0.2, s: 0.1 }, R: { t: -0.29, k: 0.17, s: 0.1 } }, arm: { L: { a: 3.0, b: 0.12, s: -0.47, sy: 14 }, R: { a: 3.0, b: 0.12, s: -0.47, sy: 14 } }, lean: -0.1, nodN: 0.1, mouth: 'grit' })],
    [6.5, mk({ leg: { L: { t: 0.26, k: 0.2, s: 0.1 }, R: { t: -0.28, k: 0.16, s: 0.1 } }, arm: { L: { a: 2.72, b: -0.05, s: -0.47, sy: 40 }, R: { a: 2.72, b: -0.05, s: -0.47, sy: 40 } }, lean: -0.17, nodN: 0.1, mouth: 'grit' })], /* BOTH arms locked nearly straight up, a touch forward of the head, shoulders shrugged so the joined fists clear the hair (was: cocked back behind the head, hands joined overhead */
    [9.2, mk({ leg: { L: { t: 0.27, k: 0.22, s: 0.1 }, R: { t: -0.29, k: 0.18, s: 0.1 } }, arm: { L: { a: 2.72, b: -0.05, s: -0.47, sy: 40 }, R: { a: 2.72, b: -0.05, s: -0.47, sy: 40 } }, lean: -0.2, nodN: 0.1, mouth: 'shout' })],
    [11, mk({ leg: { L: { t: 0.5, k: 0.5, s: 0.1 }, R: { t: -0.34, k: 0.3, s: 0.1 } }, lean: 0.3, nodN: -0.2, mouth: 'shout' }), 'o'],
    [15, mk({ leg: { L: { t: 0.48, k: 0.5, s: 0.1 }, R: { t: -0.33, k: 0.3, s: 0.1 } }, lean: 0.34, nodN: -0.15, mouth: 'grit' })],
    [19, mk({ leg: { L: { t: 0.4, k: 0.45, s: 0.12 }, R: { t: -0.4, k: 0.3, s: 0.12 } }, arm: { L: { a: 0.7, b: 1.3, s: 0.3 }, R: { a: 0.4, b: 1.3, s: 0.3 } }, lean: 0.12, nodN: 0 })],
    [23, mk({ leg: { L: { t: 0.32, k: 0.3, s: 0.12 }, R: { t: -0.34, k: 0.22, s: 0.12 } }, arm: { L: { a: 0.35, b: 1.3, s: 0.35 }, R: { a: 0.3, b: 1.2, s: 0.3 } }, lean: -0.04, nodN: 0.12, tilt: 0.1 })]
  ];
  var LLAND = 62, LXS = null;
  function larX() { return LXS || (LXS = rootTrack('RYO', function (f) { return track(LK, f); }, 23, function (f) { return f < 1.6 ? 'R' : 'L'; }, AA, 3)); }
  var LVK = [
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [5.5, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [6.6, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02, tilt: 0.14 })], /* a small head-turn: he senses something */
    [11, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: -0.05, tilt: 0.14 })],
    [12, mk({ leg: { L: { t: 0.1, k: 0.18 }, R: { t: 0.0, k: 0.2 } }, arm: { L: { a: 0.5, b: 0.6, s: 0.3 }, R: { a: 0.45, b: 0.65, s: 0.3 } }, lean: 0.55, nodN: 0.55, mouth: 'pain', rx: 2 }), 'o'] /* head and shoulders snap forward */
  ];
  var LVKO = LVK.concat([
    [14, mk({ leg: { L: { t: 0.3, k: 0.6 }, R: { t: 0.15, k: 0.65 } }, arm: { L: { a: 0.9, b: 0.5, s: 0.3 }, R: { a: 0.85, b: 0.55, s: 0.3 } }, lean: 1.15, nodN: 0.4, mouth: 'pain', rx: 5 })], /* doubles over, knees buckle */
    [17, mk({ leg: { L: { t: -0.9, k: 0.2 }, R: { t: -0.95, k: 0.25 } }, arm: { L: { a: 1.6, b: 0.4, s: 0.4 }, R: { a: 1.7, b: 0.45, s: 0.4 } }, lean: 1.45, nodN: 0.25, mouth: 'pain', air: 6, rx: 14 })],
    [19, mk({ leg: { L: { t: -1.5, k: 0.05 }, R: { t: -1.5, k: 0.08 } }, arm: { L: { a: 2.0, b: 0.3, s: 0.4 }, R: { a: 2.15, b: 0.35, s: 0.4 } }, lean: 1.57, nodN: 0.2, tilt: 0.25, air: 0, rx: 26 }), 'o'], /* flat, face-down */
    [20.5, mk({ leg: { L: { t: -1.5, k: 0.05 }, R: { t: -1.5, k: 0.08 } }, arm: { L: { a: 2.0, b: 0.3, s: 0.4 }, R: { a: 2.15, b: 0.35, s: 0.4 } }, lean: 1.5, nodN: 0.2, tilt: 0.25, air: 2, rx: 27 })], /* small bounce */
    [23, mk({ leg: { L: { t: -1.5, k: 0.05 }, R: { t: -1.5, k: 0.08 } }, arm: { L: { a: 2.0, b: 0.3, s: 0.4 }, R: { a: 2.15, b: 0.35, s: 0.4 } }, lean: 1.57, nodN: 0.2, tilt: 0.25, air: 0, rx: 28 })]
  ]);
  var LVFT = LVK.concat([
    [14, mk({ leg: { L: { t: 0.3, k: 0.6 }, R: { t: 0.15, k: 0.65 } }, arm: { L: { a: 0.9, b: 0.5, s: 0.3 }, R: { a: 0.85, b: 0.55, s: 0.3 } }, lean: 1.15, nodN: 0.4, mouth: 'pain', rx: 6 })],
    [17, mk({ leg: { L: { t: 0.5, k: 0.8 }, R: { t: -0.2, k: 0.6 } }, arm: { L: { a: 0.9, b: 0.9, s: 0.3 }, R: { a: 0.9, b: 1.0, s: 0.3 } }, lean: 1.0, nodN: 0.2, mouth: 'pain', rx: 12 })],
    [20, mk({ leg: { L: { t: 0.3, k: 0.4 }, R: { t: -0.2, k: 0.3 } }, arm: { L: { a: 0.5, b: 0.8, s: 0.3 }, R: { a: 0.5, b: 0.9, s: 0.3 } }, lean: 0.45, nodN: 0.1, rx: 15 })],
    [23, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02, rx: 16 })]
  ]);
  function larT(f, SH, L, dS) { /* where the clasped hands are (screen), relative to his shoulders */
    var up = function (a, b) { return [SH[0] + dS[0] * a * L, SH[1] + dS[1] * a * L - b * L]; };
    if (f < 1) return up(0.1, -0.35); if (f < 3) return lerp(up(0.1, -0.35), up(0.25, 0.1), ez((f - 1) / 2)); /* hands come up in front of the chest */
    if (f < 5.5) return lerp(up(0.25, 0.1), up(0.18, 0.98), ez((f - 3) / 2.5)); /* rise overhead and clasp */
    if (f < 6.8) return lerp(up(0.18, 0.98), up(-0.28, 0.93), ez((f - 5.5) / 1.3)); /* cocked slightly BEHIND the head */
    if (f < 9.3) return [up(-0.28, 0.93)[0] + (f > 8 ? (f % 0.5 < 0.25 ? 0.6 : -0.6) : 0), up(-0.28, 0.93)[1]]; /* the hold, a tiny tremble */
    if (f < 10.2) return lerp(up(-0.28, 0.93), up(0.5, 0.85), (f - 9.3) / 0.9); /* the downswing: over the top ... */
    return null; }
  F.AMB2.RYOB = { N: 25, hit1: -1, ko: 13.2, nFight: 25, stop: 120, fightFall: 1, snap: 21.2, fEnd: 24.2, /* fight: the snap when he hits the floor; he opens the battle getting up */
    state: function (f, vic, o, K, ko) { if (ko == null) ko = true; var view = o.view || 'side'; f = f < 5.5 ? f : f < 11.5 ? 5.5 + (f - 5.5) * 0.6333 : f - 2.2; /* the clasped-hands cock is held ~6 frames (200 ms) so it reads */
      var vP = track(ko ? LVKO : LVFT, f), vo = enemyO(view, o, K, vP, AA, true), rP = track(LK, f), ro = place(view, o.vx, o.gy, K, AA - 0.32 * ez((f - 3.5) / 2) * (1 - ez((f - 9.1) / 1.2)), rootAt(larX(), f) - LLAND, (view === "side" ? 0 : -36)), flash = null, dust = null, arc = null;
      F.VARS.RYO.scowl = 1;
      if (view === 'up') { var wu = ez((f - 4.6) / 0.9) * (1 - ez((f - 9.2) / 0.5)); if (wu > 0) ['L', 'R'].forEach(function (sd) { rP.arm[sd] = Object.assign({}, rP.arm[sd], { a: rP.arm[sd].a - 0.15 * wu }); }); } /* up view: the camera is behind him; tipping the locked arms a touch forward puts the joined fists up-screen, clear above his head instead of over his back */
      var L = larmLen() * K, dS = view === 'side' ? [1, 0] : view === 'down' ? [0, PF] : [0, -PF], Jr = jts('RYO', rP), SH = [(scr(Jr.shL, ro)[0] + scr(Jr.shR, ro)[0]) / 2, (scr(Jr.shL, ro)[1] + scr(Jr.shR, ro)[1]) / 2],
        wT = cl01((f - 0.5) / 2) * (1 - ez((f - 15.5) / 3.5)) * (1 - (f < 7 ? ez((f - 4.4) / 1.0) : 1 - ez((f - 9.0) / 0.5))), Vc = track(ko ? LVKO : LVFT, 11), oc = enemyO(view, o, K, Vc, AA, true), nk = scr(jts(vic, Vc).neck, oc), Tc = [nk[0] - dS[0] * 4 * K, nk[1] - dS[1] * 4 * K + 9 * K];
      if (wT > 0) { var T = larT(f, SH, L, dS);
        if (!T) { var Vf = f < 11 ? 0 : 1, mid = [SH[0] + dS[0] * 0.62 * L, SH[1] + dS[1] * 0.62 * L - 0.6 * L], low = [SH[0] + dS[0] * 0.5 * L, SH[1] + dS[1] * 0.5 * L + 0.5 * L];
          T = f < 11 ? lerp(mid, Tc, ez((f - 10.2) / 0.8)) : f < 15 ? lerp(Tc, low, ez((f - 11) / 4)) : low; }
        var hC = lerp(scr(Jr.handR, ro), T, wT);
        reach('RYO', rP, 'R', hC, ro); reach('RYO', rP, 'L', [hC[0] - dS[0] * 1.2 * K, hC[1] - dS[1] * 1.2 * K + 1.6 * K], ro); }
      if (f >= 9.3 && f < 12) { var p0 = [SH[0] - dS[0] * 0.28 * L, SH[1] - dS[1] * 0.28 * L - 0.93 * L], p1 = [SH[0] + dS[0] * 0.75 * L, SH[1] + dS[1] * 0.75 * L - 0.55 * L]; arc = { a: p0, b: p1, c: Tc, u: (f - 9.3) / 2.7 }; }
      if (f >= 11 && f < 14) flash = { x: Tc[0], y: Tc[1], u: (f - 11) / 3, big: true };
      if (f >= 17.5 && f < 23 && ko) { var Jv = jts(vic, track(LVKO, f)), bp = scr(Jv.pel, vo); dust = { x: bp[0] + 4 * K, y: vo.gy, u: (f - 17.5) / 5.5 }; }
      var fw = ez((f - 4.8) / 0.7) * (1 - ez((f - 9.4) / 0.5)), fists = null; if (fw > 0) { var Jh = jts('RYO', rP); fists = { a: scr(Jh.handL, ro), b: scr(Jh.handR, ro), u: fw }; } /* the joined fists painted bright skin on top, so they never sink into his black hair */
      return { f: f, view: view, dust: dust, list: [{ who: 'RYO', P: rP, o: ro, flash: flash, top: 1, arc: arc, fists: fists }, { who: vic, P: vP, o: vo }] }; } };

  /* ---- drawing ---- */
  function saya(g, h, v, k) { var tip = [h[0] + v[0] * 92 * k, h[1] + v[1] * 92 * k], hil = [h[0] - v[0] * 20 * k, h[1] - v[1] * 20 * k], ang = Math.atan2(v[1], v[0]);
    g.save(); g.lineCap = 'round'; g.beginPath(); g.moveTo(h[0] + v[0] * 5 * k, h[1] + v[1] * 5 * k); g.lineTo(tip[0], tip[1]); g.lineWidth = 6.4 * k; g.strokeStyle = '#0c0b10'; g.stroke(); g.lineWidth = 4.2 * k; g.strokeStyle = '#1a1822'; g.stroke();
    g.beginPath(); g.arc(tip[0], tip[1], 2.6 * k, 0, 7); g.fillStyle = '#c9a24a'; g.fill();
    g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(hil[0], hil[1]); g.lineWidth = 5.6 * k; g.strokeStyle = '#0c0b10'; g.stroke(); g.lineWidth = 3.6 * k; g.strokeStyle = '#2a2236'; g.stroke();
    g.beginPath(); g.arc(hil[0], hil[1], 3.2 * k, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#111'; g.stroke();
    g.beginPath(); g.ellipse(h[0] + v[0] * 4 * k, h[1] + v[1] * 4 * k, 2 * k, 5.6 * k, ang, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(h[0], h[1], 4.4 * k, 4.2 * k, 0, 0, 7); g.fillStyle = '#f0c8a8'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#111'; g.stroke(); g.restore(); }
  function burst(g, fl, k) { var u = fl.u, R = (fl.big ? 26 : 18) * k * (0.5 + u), a = Math.max(0, 1 - u); g.save(); g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (var i = 0; i < 8; i++) { var an = i * PI / 4 + 0.2, r0 = R * 0.45; g.beginPath(); g.moveTo(fl.x + Math.cos(an) * r0, fl.y + Math.sin(an) * r0); g.lineTo(fl.x + Math.cos(an) * R, fl.y + Math.sin(an) * R); g.lineWidth = (fl.big ? 3.2 : 2.4) * k; g.stroke(); }
    g.beginPath(); g.arc(fl.x, fl.y, R * 0.32, 0, 7); g.fillStyle = 'rgba(255,250,230,' + (0.9 * a) + ')'; g.fill(); g.restore(); }
  /* the spin: two trailing white-blue arcs round her, turning with the spin (a smear, not a body) */
  function smear(g, s) { var u = s.u, k = s.k, a = Math.min(1, Math.sin(Math.min(1, u) * PI) * 1.8), sq = s.v ? 0.6 : 0.95; if (a <= 0.02) return; g.save(); g.globalAlpha = a; g.lineCap = 'round';
    /* each arc = a dark blue under-stroke + a white core, so it reads on pale floors and dark ones alike */
    for (var i = 0; i < 4; i++) { var r = (40 + i * 10) * k, st = u * 9 + i * 1.7, en = st + 2.5 - i * 0.3; g.beginPath(); g.ellipse(s.x, s.y + 4 * k, r, r * sq, 0, st, en); g.lineWidth = (10 - i * 1.6) * k; g.strokeStyle = 'rgba(40,70,140,.85)'; g.stroke();
      g.beginPath(); g.ellipse(s.x, s.y + 4 * k, r, r * sq, 0, st, en); g.lineWidth = (6 - i * 1.2) * k; g.strokeStyle = i === 0 ? 'rgba(250,252,255,1)' : i === 1 ? 'rgba(205,228,255,.95)' : 'rgba(160,200,255,.85)'; g.stroke(); } g.restore(); }
  function dustFx(g, d, k) { var u = Math.min(1, d.u), a = (1 - u) * 0.7; g.save(); g.globalAlpha = a; for (var i = 0; i < 5; i++) { var r = (5 + i * 2.2) * k * (0.6 + u * 1.2); g.beginPath(); g.ellipse(d.x - 14 * k * u * (i + 1) * 0.5 + i * 3 * k, d.y - (3 + i) * k * u, r, r * 0.6, 0, 0, 7); g.fillStyle = i % 2 ? 'rgba(190,180,165,1)' : 'rgba(150,142,130,1)'; g.fill(); } g.restore(); }
  function streakFx(g, s, k) { var a = Math.sin(Math.min(1, s.u) * PI) * 0.6; g.save(); g.globalAlpha = a; g.lineCap = 'round'; for (var i = 0; i < 4; i++) { var y = s.y + (i - 1.5) * 9 * k; g.beginPath(); g.moveTo(s.x - s.d[0] * 20 * k - s.d[1] * 0, y - s.d[1] * 20 * k); g.lineTo(s.x - s.d[0] * (70 + i * 8) * k, y - s.d[1] * (70 + i * 8) * k); g.lineWidth = 5 * k; g.strokeStyle = 'rgba(15,12,25,.8)'; g.stroke(); } g.restore(); }
  /* the downswing smear: one white arc from behind his head, over the top, down onto the enemy's back (no energy, a smear) */
  function arcFx(g, c, k) { var u = c.u, a = Math.sin(Math.min(1, u) * PI) * 0.9; if (a <= 0.03) return; g.save(); g.globalAlpha = a; g.lineCap = 'round';
    for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(c.a[0], c.a[1] + i * 3 * k); g.quadraticCurveTo(c.b[0] + i * 2 * k, c.b[1] - (4 - i) * k, c.c[0], c.c[1] - i * 2 * k); g.lineWidth = (6 - i * 2) * k; g.strokeStyle = i === 0 ? 'rgba(235,245,255,.9)' : 'rgba(170,205,245,.7)'; g.stroke(); } g.restore(); }
  function order(S) { var a = S.list[0], v = S.list[1]; if (S.view === 'side') return null; if (S.vicTop) return 'vfirst'; return v.o.gy < a.o.gy ? 'vfirst' : 'afirst'; }
  function airShadow(g, S, K) { /* Ryo front: a soft floor shadow under the airborne enemy, so the gap under his feet reads (it shrinks and fades as he rises) */
    var a = S.list[0], v = S.list[1]; if (a.who !== 'RYO' || a.top || !v.P || (v.P.air || 0) < 3) return; var ar = v.P.air, al = 0.34 * (1 - Math.min(1, ar / 110)), rx = (20 - ar * 0.06) * K, ry = (S.view === 'side' ? 4.5 : 8) * K;
    g.save(); g.globalAlpha = al; g.fillStyle = '#2a2a3c'; g.beginPath(); g.ellipse(v.o.cx, v.o.gy, rx, ry, 0, 0, 7); g.fill(); g.restore(); }
  F.AMB2.vicPt = function (S) { var v = S.list[1], J = jts(v.who, v.P); return scr(J.pel || J.hipL, v.o); };
  F.AMB2.vicMid = function (S) { var v = S.list[1], J = jts(v.who, v.P), a = scr(J.pel || J.hipL, v.o), h = scr(J.head || J.neck || J.pel, v.o); return [(a[0] + h[0]) / 2, (a[1] + h[1]) / 2]; }; /* the whole body's middle: the push-in anchors here when he lies on the floor so his head stays in frame */
  function fistsFx(g, q, K) { /* two clenched fists pressed together: Ryo's skin tone, ink outline, a knuckle line and a small highlight */
    var sk = (F.VARS.RYO && F.VARS.RYO.COL && F.VARS.RYO.COL.skin) || '#ebb894', m = [(q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2], dx = q.b[0] - q.a[0], dy = q.b[1] - q.a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, sp = Math.max(2.9 * K, 1.8), fr = Math.max(3.5 * K, 2.1);
    g.save(); g.globalAlpha = Math.min(1, q.u * 1.4);
    [-1, 1].forEach(function (sd) { var x = m[0] + ux * sp * sd, y = m[1] + uy * sp * sd; g.beginPath(); g.ellipse(x, y, fr, fr * 0.9, 0, 0, 7); g.fillStyle = sk; g.fill(); g.lineWidth = Math.min(1.3 * K, 0.6); g.strokeStyle = '#141218'; g.stroke();
      g.beginPath(); g.moveTo(x - fr * 0.55, y - fr * 0.15); g.lineTo(x + fr * 0.55, y - fr * 0.15); g.lineWidth = Math.min(0.7 * K, 0.35); g.strokeStyle = 'rgba(120,70,50,.8)'; g.stroke();
      g.beginPath(); g.ellipse(x - fr * 0.3, y - fr * 0.42, fr * 0.32, fr * 0.2, 0, 0, 7); g.fillStyle = 'rgba(255,240,225,.85)'; g.fill(); });
    g.restore(); }
  F.AMB2.burst = function (g, q, K) { burst(g, q, K); };
  F.AMB2.paint0 = function (g, S, K) { var a = S.list[0], v = S.list[1], ord = order(S), vicFirst = ord ? ord === 'vfirst' : true; airShadow(g, S, K); if (S.streak) streakFx(g, S.streak, K); if (S.dust) dustFx(g, S.dust, K);
    function drawV() { F.use(v.who); var halo = a.who === 'RYO' && !a.top && (v.P.air || 0) > 4;
      if (halo) { /* Ryo front: a thin pale rim round the airborne enemy (one offscreen silhouette, drawn offset 8 ways under him) so his dark suit never merges into Ryo's */
        var tr = g.getTransform(), c1 = document.createElement('canvas'); c1.width = g.canvas.width; c1.height = g.canvas.height; var x1 = c1.getContext('2d'); x1.setTransform(tr); F.figure(x1, cl(v.P), { A: v.o.A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: v.o.pitch || 0 });
        x1.setTransform(1, 0, 0, 1, 0, 0); x1.globalCompositeOperation = 'source-in'; x1.fillStyle = '#fff4dc'; x1.fillRect(0, 0, c1.width, c1.height);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); var d = Math.max(1.5, 1.7 * tr.a); for (var hi = 0; hi < 8; hi++) g.drawImage(c1, Math.cos(hi * PI / 4) * d, Math.sin(hi * PI / 4) * d); g.restore(); }
      F.figure(g, cl(v.P), { A: v.o.A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: v.o.pitch || 0 }); }
    if (a.who === 'RYO' && a.top) { if (vicFirst) drawV(); F.use('RYO'); F.figure(g, cl(a.P), { A: a.o.A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: a.o.pitch || 0 }); if (!vicFirst) drawV(); if (a.fists) fistsFx(g, a.fists, K); if (a.arc) arcFx(g, a.arc, K); if (a.flash) burst(g, a.flash, K); return; }
    if (a.who === 'RYO') { var ryoFirst = !vicFirst && ord; if (ord === 'afirst') { /* Ryo nearer the camera: the enemy first */ drawV(); F.use('RYO'); F.figure(g, cl(a.P), { A: a.o.A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: a.o.pitch || 0 }); if (a.flash) burst(g, a.flash, K); return; }
      F.use('RYO'); F.figure(g, cl(a.P), { A: a.o.A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: a.o.pitch || 0 }); drawV();
      /* his head back over the folded enemy, so Ryo's face always reads */
      var J = jts('RYO', a.P), hd = scr(J.head, a.o), tr = g.getTransform(), cv = document.createElement('canvas'); cv.width = g.canvas.width; cv.height = g.canvas.height; var c2 = cv.getContext('2d');
      c2.setTransform(tr); F.use('RYO'); F.figure(c2, cl(a.P), { A: a.o.A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: a.o.pitch || 0 });
      c2.globalCompositeOperation = 'destination-in'; c2.beginPath(); c2.arc(hd[0], hd[1] - 2 * K, 25 * K, 0, 7); c2.fill();
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore(); cv.width = cv.height = 0; if (a.flash) burst(g, a.flash, K); return; }
    /* Aoi */ if (vicFirst) drawV();
    var V = F.VARS.AOI, keep = V.sword; V.sword = 0; F.use('AOI');
    var J2 = jts('AOI', a.P), h = scr(J2.handR, a.o), behind = dep(J2.handR, a.o) < dep(J2.pel, a.o) - 4;
    if (a.smear) smear(g, a.smear);
    if (behind) saya(g, h, a.sw.v, K);
    F.figure(g, cl(a.P), { A: a.o.A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: a.o.pitch || 0 });
    if (!behind) saya(g, h, a.sw.v, K);
    V.sword = keep; if (!vicFirst) drawV(); if (a.flash) burst(g, a.flash, K); };
  /* Ryo's near-black gakuran + trousers merge into one blob in dark poses (lunge, axe handle): lift the SHADING colours only (brighter highlight band, deeper shadow side) while he is painted
     here, so the limbs read apart. Same art and outline; the original shading is restored right after, so nothing else on the rig changes. */
  function hex2(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function rgb2(a) { return '#' + a.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(''); }
  function triDef(c) { var b = hex2(c); return { h: rgb2(b.map(function (v) { return v + (255 - v) * 0.28; })), s: rgb2(b.map(function (v) { return v * 0.62; })) }; }
  var LIFT = { '#211f2b': { h: '#66648e', s: '#0e0d14' }, '#201e28': { h: '#58567e', s: '#0e0d14' }, '#3c3a4a': { h: '#8886a8', s: '#1c1b26' } };
  F.AMB2.paint = function (g, S, K) { var V = F.VARS.RYO, has = S.list[0].who === 'RYO', old = V && V.triOv;
    if (has && V) { V.triOv = Object.assign({}, old || {}, LIFT); }
    F.FBSHOE = (S.list[0].top && S.view !== 'side') ? (S.view === 'down' ? 'front' : 'back') : false;
    try { F.AMB2.paint0(g, S, K); } finally { F.FBSHOE = false; if (has && V) { var rs = {}; Object.keys(LIFT).forEach(function (c) { rs[c] = triDef(c); }); V.triOv = Object.assign({}, old || {}, rs); F.use('RYO'); V.triOv = old; } } };
})();
