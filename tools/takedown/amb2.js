/* tools/takedown/amb2.js (Erik t3885u/t3886u, Dec 7 2026): Aoi's NEW regular FRONT ambush, code-painted on the shared rig (tools/ryoaoi/ra.js),
 * the enemy on his own build (enemy.js / the cast rigs). Erik's two references (phone-filmed screen clips, blurry and effects-heavy) were studied
 * frame by frame by the lead bot; this file is built from that beat sheet. Limb angles are INFERRED from the beat notes (no tracking was
 * possible on these clips), the timing follows the clips' 30 fps beats, compressed to keep it snappy (Erik dislikes slow animations).
 *   clip 1 (Sekiro, Wolf vs the monk) f40-61: drops low into the FOOT-OUT READY (front foot planted out toward him, rear knee deep, torso low
 *     and coiled, the sheathed sword low and back); f64-85: the enemy rocked back (upper body bends back, arms fly up/out, head tips back).
 *   clip 2 (light-robed fighter) f28-49: the TURNAROUND, one full spin, hair flaring, sword trailing level; f52-61 plants the front foot and
 *     lunges low: FIRST HILT THRUST (~f58); f62-66 small pull-back; f67-70 SECOND HILT THRUST, arm fully out, rear leg straight; f73-82 holds.
 * Combined (approved t3885u/t3886u): clip 1's ready -> clip 2's spin -> two forward thrusts with the HILT / pommel of her SHEATHED sword:
 *   1st to the gut (he doubles over, knees bend, head drops), 2nd to the chest (he is knocked back like clip 1's monk, then drops = KO,
 *   or staggers back into the fight). She never cuts; the blade stays in the saya. Non-lethal, no blood.
 * RYO (Erik t3887u): his NEW regular FRONT ambush, from Erik's Dragon Ball FighterZ clip (Bardock's gut punch on Trunks, clean SIDE view, 30 fps),
 *   beat sheet from the lead bot (limb angles inferred from the notes, not traced): f52-60 steps in from neutral and drops his weight; f60-62 short
 *   pull-back of the rear fist, then the big lunge: lead foot stamps forward into a deep front stance, rear leg nearly straight, torso in, the rear
 *   fist straight into the gut at waist height; f62-70 IMPACT: the enemy folds over the fist (sharp waist bend, head and shoulders drop over Ryo's
 *   arm, arms hang forward, feet lift as he is hoisted on the fist), heavy hit-stop; f72-80 he hangs there, Ryo pulls the fist back and he
 *   crumples to his knees, then down (KO) or staggers back into the fight. No energy blast, no Flame: a clean heavy punch. Ryo holds the stance.
 * RYO BACK (Erik t3889u): a running back LARIAT. His Sparking Zero clip is airborne with the contact hidden by a white flash, so this is built
 *   GROUNDED from standard back-lariat mechanics (not traced): 2-3 quick steps in from behind, the lead foot plants just past him, the arm swings
 *   out nearly level across the BACK of his neck / upper shoulders with the whole body turning through it, BOTH of Ryo's feet planted at the hit;
 *   the enemy's head snaps, his upper body is driven forward and down while his feet come up behind him, and he pitches forward face-down flat
 *   (KO) or stumbles forward and catches himself (fight). Ryo follows through, arm still out, then settles into a cocky stance.
 * AOI BACK (Erik, Dec 7 ~10:30 PM): from an Onimusha back-kill clip (frames pulled by hand, 6 / 10 fps contact sheets; limb angles are guesses),
 *   made NON-LETHAL: she closes in behind him, drives the HILT of her sheathed sword (reverse grip, the saya trailing back along her forearm)
 *   into the middle of his back (short freeze + a brief flash = the hit), he arches and goes rigid, she brings her front foot up and PUSH-KICKS
 *   him off forward, he staggers and collapses face-down (KO) or stumbles and catches himself (fight); she ends in a composed ready stance.
 * Frames below are 30 fps story frames. Shape matches pair2.js: RA.AMB2.AOIF / RA.AMB2.RYOF = { N, hit1, ko, nFight, state(f, vic, o, K, ko) }, RA.AMB2.paint(g, S, K). */
(function () {
  var F = RA, PI = Math.PI, AA = PI / 2 - 0.3, AV = -PI / 2 + 0.3; /* Aoi: front three-quarter facing right (face shows); the enemy faces her */
  function cl(o) { return JSON.parse(JSON.stringify(o)); }
  function lerp(a, b, u) { if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
    if (Array.isArray(a) && Array.isArray(b)) return a.map(function (v, i) { return lerp(v, b[i], u); });
    if (a && b && typeof a === 'object' && typeof b === 'object') { var o = {}; for (var k in b) o[k] = (k in a) ? lerp(a[k], b[k], u) : b[k]; for (var k2 in a) if (!(k2 in o)) o[k2] = a[k2]; return o; }
    return u < 0.5 ? a : b; }
  function ez(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function eo(u) { u = Math.max(0, Math.min(1, u)); return 1 - (1 - u) * (1 - u); } /* ease-out: snaps into the hit */
  function track(keys, f) { if (f <= keys[0][0]) return cl(keys[0][1]); for (var i = 1; i < keys.length; i++) if (f <= keys[i][0]) { var a = keys[i - 1], b = keys[i], u = (f - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], b[2] === 'o' ? eo(u) : ez(u)); } return cl(keys[keys.length - 1][1]); }
  function P0() { return { leg: { L: { t: 0, k: 0.1, s: 0.08 }, R: { t: 0, k: 0.1, s: 0.08 } }, arm: { L: { a: 0, b: 0.3, s: 0.14 }, R: { a: 0, b: 0.3, s: 0.14 } }, lean: 0, nodN: 0, tilt: 0, turn: 0, breath: 0, coat: { dz: 0, dx: 0, fl: 1, ph: 0, hy: 0 }, air: 0, pony: 0, rx: 0 }; }
  function mk(o) { var P = P0(); for (var k in o) { if (k === 'leg' || k === 'arm') { for (var s in o[k]) P[k][s] = Object.assign({}, P[k][s], o[k][s]); } else P[k] = o[k]; } return P; }
  function scr(p, o) { return [o.cx + (p[0] * Math.cos(o.A) + p[2] * Math.sin(o.A)) * o.k, o.gy - p[1] * o.k]; }
  function dep(p, A) { return -p[0] * Math.sin(A) + p[2] * Math.cos(A); }
  function jts(who, P) { F.use(who); var Q = cl(P); F.grounded(Q); if (Q.air) Q.py += Q.air; return F.joints(Q); }
  /* screen-space IK on P.arm[sd].ik (pelvis-local, un-leaned): starts from the arm's own angle pose so the blend in is seamless */
  function reach(who, P, sd, tgt, o) { var a = P.arm[sd], l = P.lean || 0, c = Math.cos(l), s = Math.sin(l), sA = Math.sin(o.A);
    if (Math.abs(sA) < 0.3) sA = sA < 0 ? -0.3 : 0.3;
    if (!a.ik) { var J0 = jts(who, P), h0 = J0['hand' + sd], p0 = J0.pel, y = h0[1] - p0[1], z = h0[2] - p0[2]; a.ik = [h0[0] - p0[0], y * c + z * s, -y * s + z * c]; }
    for (var it = 0; it < 8; it++) { var J = jts(who, P), h = scr(J['hand' + sd], o), dy = -(tgt[1] - h[1]) / o.k, dz = (tgt[0] - h[0]) / o.k / sA;
      a.ik[1] += dy * c + dz * s; a.ik[2] += -dy * s + dz * c; } return P; }

  /* ---- AOI (local: + = toward him). f0 standing where the walk-in left her, sword in the right hand at the hip ---- */
  var AK = [
    [0, mk({ leg: { L: { t: 0.12, k: 0.16 }, R: { t: -0.12, k: 0.14 } }, arm: { L: { a: 0.25, b: 0.7 }, R: { a: 0.1, b: 0.5 } }, lean: 0.08, nodN: -0.05 })],
    [5, mk({ leg: { L: { t: 0.9, k: 0.1, s: 0.12 }, R: { t: 0.35, k: 1.62, s: 0.12 } }, arm: { L: { a: 0.75, b: 0.9, s: 0.25 }, R: { a: -0.7, b: 0.45, s: 0.2 } }, lean: 0.55, nodN: -0.42, pony: 0.25 }), 'o'], /* clip1 f52-61: FOOT-OUT READY */
    [9, mk({ leg: { L: { t: 0.92, k: 0.1, s: 0.12 }, R: { t: 0.4, k: 1.72, s: 0.12 } }, arm: { L: { a: 0.8, b: 0.95, s: 0.25 }, R: { a: -0.8, b: 0.4, s: 0.22 } }, lean: 0.64, nodN: -0.5, pony: 0.1 })], /* coiled */
    [11, mk({ leg: { L: { t: 0.35, k: 0.55, s: 0.1 }, R: { t: 0.15, k: 0.95, s: 0.1 } }, arm: { L: { a: 0.9, b: 0.5, s: 0.7 }, R: { a: -1.0, b: 0.25, s: 0.7 } }, lean: 0.35, nodN: -0.3, air: 3, pony: 0.5 })], /* clip2 f40: spin starts */
    [14, mk({ leg: { L: { t: 0.18, k: 0.6, s: 0.1 }, R: { t: -0.15, k: 0.85, s: 0.1 } }, arm: { L: { a: 0.85, b: 0.35, s: 1.0 }, R: { a: -1.1, b: 0.2, s: 1.0 } }, lean: 0.25, nodN: -0.2, air: 7, pony: 0.75 })],
    [18, mk({ leg: { L: { t: 0.85, k: 0.8, s: 0.12 }, R: { t: -0.55, k: 0.22, s: 0.1 } }, arm: { L: { a: 0.35, b: 1.6, s: 0.25 }, R: { a: -0.55, b: 1.9, s: 0.25 } }, lean: 0.36, nodN: -0.3, air: 0, pony: 0.5 })], /* clip2 f52: plants, chambered */
    [21, mk({ leg: { L: { t: 1.05, k: 0.95, s: 0.12 }, R: { t: -0.75, k: 0.05, s: 0.1 } }, lean: 0.46, nodN: -0.36, pony: 0.3 }), 'o'], /* clip2 f58: HILT THRUST 1 (gut) */
    [23, mk({ leg: { L: { t: 1.0, k: 0.9, s: 0.12 }, R: { t: -0.7, k: 0.1, s: 0.1 } }, lean: 0.26, nodN: -0.26, pony: 0.15 })],      /* clip2 f62-66: small pull-back */
    [26, mk({ leg: { L: { t: 1.04, k: 0.88, s: 0.12 }, R: { t: -0.82, k: 0.03, s: 0.1 } }, lean: 0.32, nodN: -0.34, pony: 0.35 }), 'o'], /* clip2 f67-70: HILT THRUST 2 (chest), rising like clip1 */
    [32, mk({ leg: { L: { t: 1.02, k: 0.88, s: 0.12 }, R: { t: -0.8, k: 0.05, s: 0.1 } }, lean: 0.3, nodN: -0.3, pony: 0.1 })],       /* clip2 f73-82: holds the drive */
    [40, mk({ leg: { L: { t: 0.38, k: 0.38, s: 0.1 }, R: { t: -0.3, k: 0.2, s: 0.1 } }, arm: { L: { a: 0.3, b: 0.8, s: 0.16 }, R: { a: 0.25, b: 0.5, s: 0.16 } }, lean: 0.14, nodN: -0.1, pony: -0.1 })],
    [46, mk({ leg: { L: { t: 0.22, k: 0.2, s: 0.09 }, R: { t: -0.2, k: 0.15, s: 0.09 } }, arm: { L: { a: 0.25, b: 0.75, s: 0.15 }, R: { a: 0.15, b: 0.45, s: 0.15 } }, lean: 0.08, nodN: -0.06, pony: 0 })]
  ];
  /* sheathed sword direction in her local frame [forward, up] (tip end; the hilt points the other way) */
  var SW = [[0, [-0.55, -0.83]], [5, [-0.8, -0.6]], [9, [-0.85, -0.52]], [12, [-1, -0.22]], [13.4, [-0.5, -0.85]], [15.4, [-0.55, -0.82]], [17, [-1, -0.08]], [18, [-1, 0.04]], [21, [-1, 0.03]], [23, [-1, 0.02]], [26, [-0.98, -0.14]], [32, [-0.98, -0.12]], [40, [-0.55, -0.83]], [46, [-0.5, -0.86]]];
  function swDir(f) { var d = track(SW.map(function (k) { return [k[0], k[1]]; }), f), m = Math.hypot(d[0], d[1]) || 1; return [d[0] / m, d[1] / m]; }
  function aoiA(f) { return AA + 2 * PI * ez((f - 9) / 9); } /* clip2 f40-49: one full turn (away from him first) */
  var DSPIN = 52, DLAND = 80; /* the spin carries her this far forward; the planted front ankle lands this far in front of his root (rig units) */
  /* ---- the enemy (local: + = toward her) ---- */
  var VK = [
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [8, mk({ leg: { L: { t: 0.04, k: 0.08 }, R: { t: -0.06, k: 0.1 } }, arm: { L: { a: 0.25, b: 0.9 }, R: { a: 0.2, b: 0.9 } }, lean: -0.06, nodN: -0.05 })],
    [18, mk({ leg: { L: { t: 0.02, k: 0.12 }, R: { t: -0.12, k: 0.14 } }, arm: { L: { a: 0.55, b: 1.3, s: 0.2 }, R: { a: 0.45, b: 1.35, s: 0.2 } }, lean: -0.12, nodN: -0.1, mouth: 'shout' })], /* sees her coming */
    [21, mk({ leg: { L: { t: 0.02, k: 0.12 }, R: { t: -0.12, k: 0.14 } }, arm: { L: { a: 0.55, b: 1.3, s: 0.2 }, R: { a: 0.45, b: 1.35, s: 0.2 } }, lean: -0.1, nodN: -0.1, mouth: 'shout' })],
    [24, mk({ leg: { L: { t: 0.5, k: 0.8 }, R: { t: 0.38, k: 0.7 } }, arm: { L: { a: 0.75, b: 1.55, s: 0.1 }, R: { a: 0.7, b: 1.6, s: 0.1 } }, lean: 0.62, nodN: 0.45, mouth: 'pain', rx: -13 }), 'o'], /* HIT 1: doubles over */
    [26, mk({ leg: { L: { t: 0.52, k: 0.82 }, R: { t: 0.4, k: 0.72 } }, arm: { L: { a: 0.78, b: 1.6, s: 0.1 }, R: { a: 0.72, b: 1.62, s: 0.1 } }, lean: 0.64, nodN: 0.48, mouth: 'pain', rx: -14 })],
    [29, mk({ leg: { L: { t: -0.22, k: 0.3 }, R: { t: 0.12, k: 0.2 } }, arm: { L: { a: 2.4, b: 0.35, s: 0.75 }, R: { a: 2.05, b: 0.45, s: 0.65 } }, lean: -0.55, nodN: -0.5, mouth: 'pain', air: 4, rx: -24 }), 'o'], /* HIT 2: rocked back, arms fly out (clip1 f64-73) */
    [32, mk({ leg: { L: { t: -0.3, k: 0.35 }, R: { t: 0.2, k: 0.3 } }, arm: { L: { a: 2.6, b: 0.3, s: 0.8 }, R: { a: 2.2, b: 0.4, s: 0.7 } }, lean: -0.82, nodN: -0.45, mouth: 'pain', air: 2, rx: -32 })]  /* clip1 f76-85: off balance, leaning back */
  ];
  var VKO = VK.concat([
    [37, mk({ leg: { L: { t: 0.7, k: 0.3 }, R: { t: 0.55, k: 0.45 } }, arm: { L: { a: 2.3, b: 0.4, s: 0.6 }, R: { a: 1.6, b: 0.5, s: 0.5 } }, lean: -1.15, nodN: -0.3, mouth: 'pain', air: 8, rx: -46 })],
    [41, mk({ leg: { L: { t: 1.48, k: 0.12, s: 0.12 }, R: { t: 1.38, k: 0.35, s: 0.16 } }, arm: { L: { a: -1.3, b: 0.3, s: 0.5 }, R: { a: -1.0, b: 0.5, s: 0.35 } }, lean: -1.52, nodN: -0.05, tilt: -0.2, mouth: 'pain', rx: -58 })], /* flat on his back */
    [43, mk({ leg: { L: { t: 1.4, k: 0.25, s: 0.12 }, R: { t: 1.3, k: 0.45, s: 0.16 } }, arm: { L: { a: -1.2, b: 0.4, s: 0.5 }, R: { a: -0.9, b: 0.6, s: 0.35 } }, lean: -1.44, nodN: 0.1, tilt: -0.2, air: 3, mouth: 'pain', rx: -58 })], /* bounce */
    [46, mk({ leg: { L: { t: 1.5, k: 0.1, s: 0.12 }, R: { t: 1.35, k: 0.3, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.42, rx: -58 })]  /* KO: limp */
  ]);
  var VFT = VK.concat([ /* fight: staggers back a step and comes up into a guard */
    [36, mk({ leg: { L: { t: 0.3, k: 0.5 }, R: { t: -0.35, k: 0.3 } }, arm: { L: { a: 0.9, b: 1.5, s: 0.2 }, R: { a: 0.8, b: 1.6, s: 0.2 } }, lean: 0.12, nodN: 0.1, mouth: 'pain', rx: -40 })],
    [40, mk({ leg: { L: { t: 0.3, k: 0.45 }, R: { t: -0.35, k: 0.3 } }, arm: { L: { a: 0.95, b: 1.6, s: 0.2 }, R: { a: 0.85, b: 1.7, s: 0.2 } }, lean: 0.15, nodN: 0.05, mouth: 'pain', rx: -40 })]
  ]);
  /* her root track: no foot slide. f0-9 the rear (R) foot is planted (the front foot steps OUT); f9-18 airborne spin carrying her DSPIN
   * forward; f18 on the front (L) foot is planted for both thrusts and the recovery. Root moves by exactly what the planted ankle moves. */
  var XS = null, STEP = 4, NN = 46;
  function ankX(J, A, sd) { var p = J['ank' + sd]; return p[0] * Math.cos(A) + p[2] * Math.sin(A); }
  function aoiP(f) { var P = track(AK, f); return P; }
  function buildXS() { var xs = [], r = 0, prev = null, pst = null;
    for (var i = 0; i <= NN * STEP; i++) { var f = i / STEP, A = aoiA(f), J = jts('AOI', aoiP(f)), st = f < 9 ? 'R' : f < 18 ? null : 'L', x = { L: ankX(J, A, 'L'), R: ankX(J, A, 'R') };
      if (prev) { if (st && st === pst) r -= x[st] - prev[st]; else if (!st) r += DSPIN * (ez((f - 9) / 9) - ez((f - 1 / STEP - 9) / 9)); }
      prev = x; pst = st; xs.push(r); }
    var J18 = jts('AOI', aoiP(18)); XS = { xs: xs, land: xs[18 * STEP] + ankX(J18, AA, 'L') }; return XS; }
  function rootX(f) { var X = XS || buildXS(), i = Math.max(0, Math.min(NN * STEP, f * STEP)), i0 = Math.floor(i), i1 = Math.min(NN * STEP, i0 + 1); return lerp(X.xs[i0], X.xs[i1], i - i0) - X.land; }
  /* points on him (screen): the gut and the chest, a little in front of the body line (he faces left: his front is -x) */
  function gut(J, o) { var p = scr(J.pel, o), n = scr(J.neck, o); return [lerp(p[0], n[0], 0.28) - 11 * o.k, lerp(p[1], n[1], 0.28)]; }
  function chest(J, o) { var p = scr(J.pel, o), n = scr(J.neck, o); return [lerp(p[0], n[0], 0.72) - 12 * o.k, lerp(p[1], n[1], 0.72)]; }
  function vicAt(vic, f, ko, vx, gy, K) { var P = track(ko ? VKO : VFT, f); return { P: P, o: { cx: vx - (P.rx || 0) * K * 1, gy: gy, k: K, A: AV } }; }
  /* weight of the IK hand (0 = her own arm pose, 1 = on the target) */
  function wHand(f) { return f < 18 ? 0 : f < 21 ? eo((f - 18) / 3) : f < 23 ? 1 - 0.45 * ez((f - 21) / 2) : f < 26 ? 0.55 + 0.45 * eo((f - 23) / 3) : f < 32 ? 1 : 1 - ez((f - 32) / 6); }
  F.AMB2 = F.AMB2 || {};
  F.AMB2.AOIF = { N: NN, hit1: 21, ko: 26, nFight: 38,
    state: function (f, vic, o, K, ko) { if (ko == null) ko = true;
      var V = vicAt(vic, f, ko, o.vx, o.gy, K), A = aoiA(f), aP = aoiP(f), ao = { cx: o.vx + (rootX(f) - DLAND) * K, gy: o.gy, k: K, A: A };
      aP.mouth = 'grit'; F.VARS.AOI.scowl = 1;
      var d = swDir(f), sv = [d[0] * Math.sin(A) + (f > 9 && f < 18 ? -0.32 * Math.cos(A) : 0), -d[1]], hp = null, flash = null;
      var w = wHand(f);
      if (w > 0) { var V1 = vicAt(vic, Math.min(f, 21), ko, o.vx, o.gy, K), V2 = vicAt(vic, Math.min(f, 26), ko, o.vx, o.gy, K);
        var T1 = gut(jts(vic, V1.P), V1.o), T2 = chest(jts(vic, V2.P), V2.o), T = f < 23 ? T1 : lerp(T1, T2, ez((f - 23) / 3));
        var pom = 21 * K, Th = [T[0] + sv[0] * pom, T[1] + sv[1] * pom]; /* the hand sits one hilt-length behind the pommel (the sheath runs back along sv) */
        var Ja = jts('AOI', aP), h0 = scr(Ja.handR, ao); hp = lerp(h0, Th, w); reach('AOI', aP, 'R', hp, ao);
        var hl = [hp[0] + sv[0] * 30 * K, hp[1] + sv[1] * 30 * K], hl0 = scr(Ja.handL, ao); reach('AOI', aP, 'L', lerp(hl0, hl, Math.min(1, w * 1.15)), ao);
        if ((f >= 21 && f < 24) || (f >= 26 && f < 30)) { var hf = f < 24 ? 21 : 26, Tf = hf === 21 ? T1 : T2; flash = { x: Tf[0], y: Tf[1], u: (f - hf) / (hf === 21 ? 3 : 4), big: hf === 26 }; } }
      return { f: f, list: [{ who: 'AOI', P: aP, o: ao, sw: { v: sv }, flash: flash }, { who: vic, P: V.P, o: V.o }] }; } };
  /* the sheathed katana in her right hand: v = screen direction of the sheath (length = foreshortening). Black lacquer saya, gold fittings */
  function saya(g, h, v, k) { var tip = [h[0] + v[0] * 92 * k, h[1] + v[1] * 92 * k], hil = [h[0] - v[0] * 20 * k, h[1] - v[1] * 20 * k], m = Math.hypot(v[0], v[1]) || 1, ang = Math.atan2(v[1], v[0]);
    g.save(); g.lineCap = 'round'; g.beginPath(); g.moveTo(h[0] + v[0] * 5 * k, h[1] + v[1] * 5 * k); g.lineTo(tip[0], tip[1]); g.lineWidth = 6.4 * k; g.strokeStyle = '#0c0b10'; g.stroke(); g.lineWidth = 4.2 * k; g.strokeStyle = '#1a1822'; g.stroke();
    g.beginPath(); g.arc(tip[0], tip[1], 2.6 * k, 0, 7); g.fillStyle = '#c9a24a'; g.fill();
    g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(hil[0], hil[1]); g.lineWidth = 5.6 * k; g.strokeStyle = '#0c0b10'; g.stroke(); g.lineWidth = 3.6 * k; g.strokeStyle = '#2a2236'; g.stroke();
    g.beginPath(); g.arc(hil[0], hil[1], 3.2 * k, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#111'; g.stroke();
    g.beginPath(); g.ellipse(h[0] + v[0] * 4 * k, h[1] + v[1] * 4 * k, 2 * k, 5.6 * k, ang, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(h[0], h[1], 4.4 * k, 4.2 * k, 0, 0, 7); g.fillStyle = '#f0c8a8'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#111'; g.stroke(); g.restore(); }
  /* the hit: a short white burst at the pommel (no blood), bigger on the second (the KO / fight blow) */
  function burst(g, fl, k) { var u = fl.u, R = (fl.big ? 26 : 18) * k * (0.5 + u), a = Math.max(0, 1 - u); g.save(); g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (var i = 0; i < 8; i++) { var an = i * PI / 4 + 0.2, r0 = R * 0.45; g.beginPath(); g.moveTo(fl.x + Math.cos(an) * r0, fl.y + Math.sin(an) * r0); g.lineTo(fl.x + Math.cos(an) * R, fl.y + Math.sin(an) * R); g.lineWidth = (fl.big ? 3.2 : 2.4) * k; g.stroke(); }
    g.beginPath(); g.arc(fl.x, fl.y, R * 0.32, 0, 7); g.fillStyle = 'rgba(255,250,230,' + (0.9 * a) + ')'; g.fill(); g.restore(); }

  /* ================= RYO: the gut punch (local: + = toward him) ================= */
  var RK = [
    [0, mk({ leg: { L: { t: 0.1, k: 0.14 }, R: { t: -0.12, k: 0.14 } }, arm: { L: { a: 0.2, b: 0.9 }, R: { a: 0.1, b: 0.8 } }, lean: 0.06, nodN: -0.05 })],
    [6, mk({ leg: { L: { t: 0.5, k: 0.6, s: 0.12 }, R: { t: -0.3, k: 0.55, s: 0.12 } }, arm: { L: { a: 0.9, b: 1.7, s: 0.2 }, R: { a: 0.5, b: 1.9, s: 0.2 } }, lean: 0.22, nodN: -0.2 })], /* ref f52-60: steps in, weight drops, fists up */
    [8, mk({ leg: { L: { t: 0.55, k: 0.65, s: 0.12 }, R: { t: -0.32, k: 0.6, s: 0.12 } }, arm: { L: { a: 0.95, b: 1.8, s: 0.2 }, R: { a: -0.55, b: 2.1, s: 0.25 } }, lean: 0.14, nodN: -0.16, turn: -0.15 })], /* f60: the short pull-back of the rear fist */
    [10, mk({ leg: { L: { t: 1.05, k: 1.05, s: 0.13 }, R: { t: -0.78, k: 0.06, s: 0.11 } }, arm: { L: { a: 0.1, b: 2.1, s: 0.2 } }, lean: 0.3, nodN: -0.22, turn: 0.2 }), 'o'], /* f62: STAMP + the fist in = IMPACT */
    [18, mk({ leg: { L: { t: 1.07, k: 1.1, s: 0.13 }, R: { t: -0.8, k: 0.06, s: 0.11 } }, arm: { L: { a: 0.1, b: 2.1, s: 0.2 } }, lean: 0.32, nodN: -0.22, turn: 0.2 })],       /* f62-72: holds him up on the fist */
    [22, mk({ leg: { L: { t: 0.9, k: 0.9, s: 0.13 }, R: { t: -0.7, k: 0.1, s: 0.11 } }, arm: { L: { a: 0.4, b: 1.8, s: 0.2 }, R: { a: 0.35, b: 1.9, s: 0.2 } }, lean: 0.25, nodN: -0.2, turn: 0 })], /* f72-80: pulls the fist back */
    [32, mk({ leg: { L: { t: 0.85, k: 0.85, s: 0.13 }, R: { t: -0.68, k: 0.12, s: 0.11 } }, arm: { L: { a: 0.45, b: 1.85, s: 0.2 }, R: { a: 0.3, b: 1.9, s: 0.2 } }, lean: 0.2, nodN: -0.18 })]  /* holds the follow-through stance */
  ];
  var RVK = [
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [7, mk({ leg: { L: { t: 0.02, k: 0.1 }, R: { t: -0.1, k: 0.12 } }, arm: { L: { a: 0.4, b: 1.1, s: 0.2 }, R: { a: 0.35, b: 1.15, s: 0.2 } }, lean: -0.1, nodN: -0.1, mouth: 'shout' })], /* sees him coming */
    [10, mk({ leg: { L: { t: 0.02, k: 0.1 }, R: { t: -0.1, k: 0.12 } }, arm: { L: { a: 0.45, b: 1.2, s: 0.2 }, R: { a: 0.4, b: 1.2, s: 0.2 } }, lean: -0.12, nodN: -0.1, mouth: 'shout' })],
    [13, mk({ leg: { L: { t: 0.3, k: 0.45, s: 0.1 }, R: { t: 0.18, k: 0.5, s: 0.1 } }, arm: { L: { a: 1.05, b: 0.25, s: 0.2 }, R: { a: 0.95, b: 0.3, s: 0.2 } }, lean: 0.88, nodN: 0.55, air: 7, mouth: 'pain', rx: -6 }), 'o'], /* IMPACT: folds over the fist, hoisted */
    [18, mk({ leg: { L: { t: 0.28, k: 0.5, s: 0.1 }, R: { t: 0.15, k: 0.55, s: 0.1 } }, arm: { L: { a: 0.85, b: 0.2, s: 0.15 }, R: { a: 0.8, b: 0.25, s: 0.15 } }, lean: 0.9, nodN: 0.6, air: 5, mouth: 'pain', rx: -6 })] /* hangs on the fist */
  ];
  var RVKO = RVK.concat([
    [23, mk({ leg: { L: { t: 0.15, k: 1.62, s: 0.12 }, R: { t: -0.02, k: 1.58, s: 0.12 } }, arm: { L: { a: 0.35, b: 0.3, s: 0.15 }, R: { a: 0.3, b: 0.35, s: 0.15 } }, lean: 0.72, nodN: 0.5, mouth: 'pain', rx: -6 })], /* crumples to his knees */
    [26, mk({ leg: { L: { t: 0.18, k: 1.66, s: 0.12 }, R: { t: 0, k: 1.62, s: 0.12 } }, arm: { L: { a: 0.25, b: 0.3, s: 0.15 }, R: { a: 0.2, b: 0.35, s: 0.15 } }, lean: 0.62, nodN: 0.55, mouth: 'pain', rx: -8 })],
    [29, mk({ leg: { L: { t: 1.0, k: 1.9, s: 0.12 }, R: { t: 0.85, k: 1.85, s: 0.14 } }, arm: { L: { a: -0.6, b: 0.4, s: 0.4 }, R: { a: -0.5, b: 0.5, s: 0.3 } }, lean: -0.95, nodN: -0.25, mouth: 'pain', rx: -22 })], /* sags back off his knees */
    [32, mk({ leg: { L: { t: 1.3, k: 0.9, s: 0.12 }, R: { t: 1.15, k: 1.1, s: 0.16 } }, arm: { L: { a: -1.2, b: 0.4, s: 0.5 }, R: { a: -0.9, b: 0.5, s: 0.35 } }, lean: -1.5, nodN: -0.05, tilt: -0.2, mouth: 'pain', rx: -40 })], /* then down, onto his back */
    [34, mk({ leg: { L: { t: 1.25, k: 0.85, s: 0.12 }, R: { t: 1.1, k: 1.0, s: 0.16 } }, arm: { L: { a: -1.2, b: 0.4, s: 0.5 }, R: { a: -0.9, b: 0.6, s: 0.35 } }, lean: -1.44, nodN: 0.1, tilt: -0.2, air: 2, mouth: 'pain', rx: -40 })],
    [36, mk({ leg: { L: { t: 1.35, k: 0.8, s: 0.12 }, R: { t: 1.2, k: 0.95, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.42, rx: -40 })] /* KO: limp */
  ]);
  var RVFT = RVK.concat([ /* fight: drops off the fist, staggers back clutching his gut, comes up into a guard */
    [23, mk({ leg: { L: { t: 0.35, k: 0.7 }, R: { t: -0.3, k: 0.5 } }, arm: { L: { a: 0.6, b: 1.7, s: 0.1 }, R: { a: 0.55, b: 1.75, s: 0.1 } }, lean: 0.55, nodN: 0.35, mouth: 'pain', rx: -22 })],
    [27, mk({ leg: { L: { t: 0.3, k: 0.5 }, R: { t: -0.35, k: 0.3 } }, arm: { L: { a: 0.9, b: 1.6, s: 0.2 }, R: { a: 0.8, b: 1.7, s: 0.2 } }, lean: 0.18, nodN: 0.1, mouth: 'pain', rx: -28 })]
  ]);
  var RN = 36, RLAND = 70, RXS = null; /* his lead (L) ankle stamps down this far in front of the enemy's root */
  function ryoXS() { var xs = [], r = 0, prev = null, pst = null;
    for (var i = 0; i <= RN * STEP; i++) { var f = i / STEP, J = jts('RYO', track(RK, f)), st = f < 10 ? 'R' : 'L', x = { L: ankX(J, AA, 'L'), R: ankX(J, AA, 'R') };
      if (prev && st === pst) r -= x[st] - prev[st]; prev = x; pst = st; xs.push(r); }
    var J10 = jts('RYO', track(RK, 10)); RXS = { xs: xs, land: xs[10 * STEP] + ankX(J10, AA, 'L') }; return RXS; }
  function ryoRoot(f) { var X = RXS || ryoXS(), i = Math.max(0, Math.min(RN * STEP, f * STEP)), i0 = Math.floor(i), i1 = Math.min(RN * STEP, i0 + 1); return lerp(X.xs[i0], X.xs[i1], i - i0) - X.land; }
  function rvAt(vic, f, ko, vx, gy, K) { var P = track(ko ? RVKO : RVFT, f); return { P: P, o: { cx: vx - (P.rx || 0) * K, gy: gy, k: K, A: AV } }; }
  function belly(J, o) { var p = scr(J.pel, o), n = scr(J.neck, o); return [lerp(p[0], n[0], 0.2) - 8 * o.k, lerp(p[1], n[1], 0.2)]; }
  function wFist(f) { return f < 8 ? 0 : f < 10 ? eo((f - 8) / 2) : f < 18 ? 1 : 1 - ez((f - 18) / 4); }
  F.AMB2.RYOF = { N: RN, hit1: -1, ko: 10, nFight: 27,
    state: function (f, vic, o, K, ko) { if (ko == null) ko = true;
      var V = rvAt(vic, f, ko, o.vx, o.gy, K), rP = track(RK, f), ro = { cx: o.vx + (ryoRoot(f) - RLAND) * K, gy: o.gy, k: K, A: AA }, flash = null;
      rP.mouth = f >= 8 && f < 20 ? 'shout' : 'grit'; F.VARS.RYO.scowl = 1;
      var w = wFist(f); if (w > 0) { var Vt = rvAt(vic, Math.max(10, f), ko, o.vx, o.gy, K), T = belly(jts(vic, Vt.P), Vt.o), J = jts('RYO', rP), h0 = scr(J.handR, ro);
        reach('RYO', rP, 'R', lerp(h0, T, w), ro); if (f >= 10 && f < 14) { var V10 = rvAt(vic, 10, ko, o.vx, o.gy, K), T10 = belly(jts(vic, V10.P), V10.o); flash = { x: T10[0], y: T10[1], u: (f - 10) / 4, big: true }; } }
      return { f: f, list: [{ who: 'RYO', P: rP, o: ro, flash: flash }, { who: vic, P: V.P, o: V.o }] }; } };

  /* ================= RYO BACK: the running lariat (both face right; local + = forward, i.e. the way the enemy faces) ================= */
  var LK = [
    [0, mk({ leg: { L: { t: 0.1, k: 0.14 }, R: { t: -0.12, k: 0.14 } }, arm: { L: { a: 0.2, b: 0.9 }, R: { a: 0.1, b: 0.8 } }, lean: 0.08, nodN: -0.05 })],
    [2, mk({ leg: { L: { t: 0.55, k: 0.2 }, R: { t: -0.45, k: 0.45 } }, arm: { L: { a: -0.5, b: 1.2 }, R: { a: 0.6, b: 1.3 } }, lean: 0.3, nodN: -0.25 })],   /* step 1 (L down) */
    [4, mk({ leg: { L: { t: 0.0, k: 0.3 }, R: { t: 0.3, k: 1.4 } }, arm: { L: { a: 0, b: 1.2 }, R: { a: 0.1, b: 1.3 } }, lean: 0.32, nodN: -0.25, air: 2 })],
    [6, mk({ leg: { L: { t: -0.5, k: 0.3 }, R: { t: 0.55, k: 0.2 } }, arm: { L: { a: 0.6, b: 1.3 }, R: { a: -0.5, b: 1.2 } }, lean: 0.3, nodN: -0.25 })],   /* step 2 (R down) */
    [8, mk({ leg: { L: { t: 0.3, k: 1.3 }, R: { t: 0.0, k: 0.3 } }, arm: { L: { a: 0.5, b: 1.4 }, R: { a: -0.7, b: 0.4, s: 0.9 } }, lean: 0.26, nodN: -0.2, air: 2 })], /* the arm winds out to the side */
    [10, mk({ leg: { L: { t: 0.5, k: 0.4, s: 0.12 }, R: { t: -0.55, k: 0.3, s: 0.12 } }, arm: { L: { a: 0.4, b: 1.6 }, R: { a: 0.4, b: 0.15, s: 1.2 } }, lean: 0.2, nodN: -0.15 })], /* step 3: lead foot plants beside / just past him */
    [12, mk({ leg: { L: { t: 0.42, k: 0.42, s: 0.12 }, R: { t: -0.6, k: 0.22, s: 0.12 } }, arm: { L: { a: -0.4, b: 1.5, s: 0.3 } }, lean: 0.12, nodN: -0.1, mouth: 'shout' }), 'o'], /* IMPACT, both feet down */
    [17, mk({ leg: { L: { t: 0.35, k: 0.35, s: 0.12 }, R: { t: -0.6, k: 0.2, s: 0.12 } }, arm: { L: { a: -0.5, b: 1.4, s: 0.3 }, R: { a: 1.5, b: 0.05, s: 0.25 } }, lean: 0.05, nodN: 0, mouth: 'shout' })], /* follow-through, arm still out */
    [26, mk({ leg: { L: { t: 0.18, k: 0.12, s: 0.12 }, R: { t: -0.3, k: 0.1, s: 0.14 } }, arm: { L: { a: 0.12, b: 1.1, s: 0.35 }, R: { a: 0.2, b: 0.9, s: 0.2 } }, lean: -0.08, nodN: 0.12, tilt: 0.12 })], /* cocky: chest out, chin up */
    [32, mk({ leg: { L: { t: 0.18, k: 0.12, s: 0.12 }, R: { t: -0.3, k: 0.1, s: 0.14 } }, arm: { L: { a: 0.1, b: 1.15, s: 0.35 }, R: { a: 0.18, b: 0.95, s: 0.2 } }, lean: -0.08, nodN: 0.12, tilt: 0.12 })]
  ];
  function larA(f) { return AA - 0.3 * ez((f - 8) / 2) + 0.55 * eo((f - 10) / 4) - 0.25 * ez((f - 17) / 9); } /* hips and shoulders turn through the hit */
  var LVK = [
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [12, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [14, mk({ leg: { L: { t: -0.35, k: 0.15 }, R: { t: -0.5, k: 0.25 } }, arm: { L: { a: -0.9, b: 0.4, s: 0.5 }, R: { a: -0.7, b: 0.5, s: 0.4 } }, lean: 0.75, nodN: -0.75, mouth: 'pain', air: 6, rx: 12 }), 'o'] /* head snaps, chest driven forward, feet start up */
  ];
  var LVKO = LVK.concat([
    [17, mk({ leg: { L: { t: -1.1, k: 0.15 }, R: { t: -1.25, k: 0.3 } }, arm: { L: { a: 0.6, b: 0.3, s: 0.5 }, R: { a: 0.9, b: 0.4, s: 0.4 } }, lean: 1.25, nodN: -0.3, mouth: 'pain', air: 22, rx: 34 })], /* pitched forward, feet up behind */
    [20, mk({ leg: { L: { t: -1.5, k: 0.05 }, R: { t: -1.45, k: 0.15 } }, arm: { L: { a: 1.9, b: 0.4, s: 0.4 }, R: { a: 2.1, b: 0.5, s: 0.35 } }, lean: 1.55, nodN: 0.15, mouth: 'pain', air: 0, rx: 48 })], /* face-down flat */
    [22, mk({ leg: { L: { t: -1.4, k: 0.15 }, R: { t: -1.35, k: 0.25 } }, arm: { L: { a: 1.85, b: 0.5, s: 0.4 }, R: { a: 2.0, b: 0.6, s: 0.35 } }, lean: 1.48, nodN: 0.1, air: 3, mouth: 'pain', rx: 50 })], /* bounce */
    [25, mk({ leg: { L: { t: -1.52, k: 0.05 }, R: { t: -1.45, k: 0.12 } }, arm: { L: { a: 1.95, b: 0.3, s: 0.45 }, R: { a: 2.15, b: 0.35, s: 0.4 } }, lean: 1.57, nodN: 0.2, tilt: 0.3, rx: 50 })]   /* KO: limp, face down */
  ]);
  var LVFT = LVK.concat([
    [18, mk({ leg: { L: { t: 0.5, k: 0.5 }, R: { t: -0.6, k: 0.3 } }, arm: { L: { a: 0.9, b: 0.6, s: 0.4 }, R: { a: 0.7, b: 0.7, s: 0.4 } }, lean: 0.85, nodN: 0.3, mouth: 'pain', air: 3, rx: 40 })], /* stumbles forward */
    [23, mk({ leg: { L: { t: 0.45, k: 0.6 }, R: { t: -0.4, k: 0.35 } }, arm: { L: { a: 0.7, b: 1.3, s: 0.3 }, R: { a: 0.6, b: 1.4, s: 0.3 } }, lean: 0.45, nodN: 0.15, mouth: 'pain', rx: 52 })]  /* catches himself */
  ]);
  var LN = 32, LLAND = 42, LXS = null; /* his lead (L) ankle plants this far BEHIND the enemy's root (beside him, a step deeper in the scene) */
  function larSt(f) { return f < 2 ? 'R' : f < 6 ? 'L' : f < 10 ? 'R' : 'L'; }
  function larXS() { var xs = [], r = 0, prev = null, pst = null;
    for (var i = 0; i <= LN * STEP; i++) { var f = i / STEP, A = larA(f), J = jts('RYO', track(LK, f)), st = larSt(f), x = { L: ankX(J, A, 'L'), R: ankX(J, A, 'R') };
      if (prev && st === pst) r -= x[st] - prev[st]; prev = x; pst = st; xs.push(r); }
    var J10 = jts('RYO', track(LK, 10)); LXS = { xs: xs, land: xs[10 * STEP] + ankX(J10, larA(10), 'L') }; return LXS; }
  function larRoot(f) { var X = LXS || larXS(), i = Math.max(0, Math.min(LN * STEP, f * STEP)), i0 = Math.floor(i), i1 = Math.min(LN * STEP, i0 + 1); return lerp(X.xs[i0], X.xs[i1], i - i0) - X.land; }
  function lvAt(vic, f, ko, vx, gy, K) { var P = track(ko ? LVKO : LVFT, f); return { P: P, o: { cx: vx + (P.rx || 0) * K, gy: gy, k: K, A: AA } }; }
  function wArm(f) { return f < 9 ? 0 : f < 12 ? eo((f - 9) / 3) : f < 15 ? 1 : 1 - ez((f - 15) / 3); }
  F.AMB2.RYOB = { N: LN, hit1: -1, ko: 12, nFight: 23,
    state: function (f, vic, o, K, ko) { if (ko == null) ko = true;
      var V = lvAt(vic, f, ko, o.vx, o.gy, K), rP = track(LK, f), ro = { cx: o.vx + (larRoot(f) - LLAND) * K, gy: o.gy, k: K, A: larA(f) }, flash = null;
      if (!rP.mouth) rP.mouth = 'grit'; F.VARS.RYO.scowl = 1;
      var w = wArm(f); if (w > 0) { var Vt = lvAt(vic, Math.min(f, 12), ko, o.vx, o.gy, K), Jv = jts(vic, Vt.P), nk = scr(Jv.neck, Vt.o), T = [nk[0] + 30 * K + 14 * K * ez((f - 12) / 3), nk[1] + 2 * K];
        var J = jts('RYO', rP), h0 = scr(J.handR, ro); reach('RYO', rP, 'R', lerp(h0, T, w), ro);
        if (f >= 12 && f < 16) flash = { x: nk[0] + 4 * K, y: nk[1], u: (f - 12) / 4, big: true }; }
      return { f: f, list: [{ who: 'RYO', P: rP, o: ro, flash: flash, top: 1 }, { who: vic, P: V.P, o: V.o }] }; } };

  /* ================= AOI BACK: hilt to the back + push-kick (both face right; local + = forward, the way he faces) ================= */
  var BK = [
    [0, mk({ leg: { L: { t: 0.12, k: 0.16 }, R: { t: -0.12, k: 0.14 } }, arm: { L: { a: 0.25, b: 0.7 }, R: { a: 0.1, b: 0.5 } }, lean: 0.1, nodN: -0.05 })],
    [3, mk({ leg: { L: { t: 0.55, k: 0.25 }, R: { t: -0.45, k: 0.4 } }, arm: { L: { a: 0.5, b: 1.0 }, R: { a: -0.4, b: 0.9 } }, lean: 0.3, nodN: -0.25, pony: 0.3 })],   /* step in */
    [6, mk({ leg: { L: { t: 0.35, k: 0.45, s: 0.12 }, R: { t: -0.4, k: 0.4, s: 0.12 } }, arm: { L: { a: 0.6, b: 1.2, s: 0.25 }, R: { a: -0.6, b: 1.7, s: 0.25 } }, lean: 0.3, nodN: -0.25, pony: 0.25 })], /* close behind, hilt chambered at the hip */
    [9, mk({ leg: { L: { t: 0.5, k: 0.55, s: 0.12 }, R: { t: -0.5, k: 0.2, s: 0.12 } }, lean: 0.36, nodN: -0.3, pony: 0.4 }), 'o'],   /* HILT into his back = the hit */
    [13, mk({ leg: { L: { t: 0.48, k: 0.52, s: 0.12 }, R: { t: -0.5, k: 0.22, s: 0.12 } }, lean: 0.32, nodN: -0.28, pony: 0.15 })],     /* holds it in while he goes rigid */
    [16, mk({ leg: { L: { t: 1.35, k: 1.45, s: 0.1 }, R: { t: -0.08, k: 0.18, s: 0.1 } }, arm: { L: { a: 0.7, b: 1.1, s: 0.3 }, R: { a: -0.5, b: 1.5, s: 0.3 } }, lean: -0.12, nodN: -0.15, pony: 0.2 })], /* front foot up, sole on his back */
    [18, mk({ leg: { L: { t: 1.55, k: 0.3, s: 0.1 }, R: { t: -0.12, k: 0.15, s: 0.1 } }, arm: { L: { a: 0.5, b: 0.8, s: 0.45 }, R: { a: -0.8, b: 1.0, s: 0.4 } }, lean: -0.3, nodN: -0.1, pony: 0.45 }), 'o'], /* PUSH-KICK: he goes */
    [22, mk({ leg: { L: { t: 0.5, k: 0.6, s: 0.1 }, R: { t: -0.2, k: 0.3, s: 0.1 } }, arm: { L: { a: 0.45, b: 0.9, s: 0.3 }, R: { a: -0.3, b: 1.0, s: 0.3 } }, lean: 0.0, nodN: -0.1, pony: 0.1 })], /* foot back down in front */
    [28, mk({ leg: { L: { t: 0.38, k: 0.42, s: 0.11 }, R: { t: -0.32, k: 0.32, s: 0.12 } }, arm: { L: { a: 0.6, b: 1.1, s: 0.22 }, R: { a: 0.15, b: 0.6, s: 0.2 } }, lean: 0.16, nodN: -0.12, pony: -0.05 })], /* composed ready stance */
    [34, mk({ leg: { L: { t: 0.38, k: 0.42, s: 0.11 }, R: { t: -0.32, k: 0.32, s: 0.12 } }, arm: { L: { a: 0.6, b: 1.1, s: 0.22 }, R: { a: 0.15, b: 0.6, s: 0.2 } }, lean: 0.15, nodN: -0.12, pony: 0 })]
  ];
  /* reverse grip: the saya runs back and down along her forearm, the hilt forward */
  var BSW = [[0, [-0.55, -0.83]], [3, [-0.7, -0.7]], [6, [-0.8, -0.6]], [9, [-0.9, -0.42]], [13, [-0.9, -0.42]], [16, [-0.6, -0.8]], [22, [-0.5, -0.86]], [28, [-0.3, -0.95]], [34, [-0.3, -0.95]]];
  var BVK = [
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [9, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02 })],
    [11, mk({ leg: { L: { t: 0.0, k: 0.02 }, R: { t: -0.1, k: 0.03 } }, arm: { L: { a: -0.35, b: 0.1, s: 0.6 }, R: { a: -0.3, b: 0.12, s: 0.55 } }, lean: -0.4, nodN: -0.3, air: 3, mouth: 'pain', rx: 6 }), 'o'], /* arches, rigid */
    [16, mk({ leg: { L: { t: 0.0, k: 0.02 }, R: { t: -0.1, k: 0.03 } }, arm: { L: { a: -0.4, b: 0.08, s: 0.62 }, R: { a: -0.35, b: 0.1, s: 0.58 } }, lean: -0.44, nodN: -0.32, air: 2, mouth: 'pain', rx: 7 })]
  ];
  var BVKO = BVK.concat([
    [19, mk({ leg: { L: { t: 0.45, k: 0.4 }, R: { t: -0.6, k: 0.3 } }, arm: { L: { a: 0.9, b: 0.5, s: 0.4 }, R: { a: 0.7, b: 0.6, s: 0.4 } }, lean: 0.55, nodN: 0.2, mouth: 'pain', air: 3, rx: 30 }), 'o'], /* shoved off, staggering */
    [22, mk({ leg: { L: { t: -0.4, k: 0.5 }, R: { t: 0.5, k: 0.5 } }, arm: { L: { a: 1.2, b: 0.4, s: 0.4 }, R: { a: 1.0, b: 0.5, s: 0.4 } }, lean: 0.8, nodN: 0.2, mouth: 'pain', rx: 48 })],
    [25, mk({ leg: { L: { t: -0.6, k: 1.4 }, R: { t: -0.3, k: 1.5 } }, arm: { L: { a: 1.4, b: 0.4, s: 0.4 }, R: { a: 1.3, b: 0.5, s: 0.4 } }, lean: 1.05, nodN: 0.1, mouth: 'pain', rx: 60 })], /* knees go */
    [28, mk({ leg: { L: { t: -1.5, k: 0.05 }, R: { t: -1.45, k: 0.15 } }, arm: { L: { a: 1.9, b: 0.4, s: 0.4 }, R: { a: 2.1, b: 0.5, s: 0.35 } }, lean: 1.55, nodN: 0.15, mouth: 'pain', rx: 74 })], /* face-down */
    [30, mk({ leg: { L: { t: -1.4, k: 0.15 }, R: { t: -1.35, k: 0.25 } }, arm: { L: { a: 1.85, b: 0.5, s: 0.4 }, R: { a: 2.0, b: 0.6, s: 0.35 } }, lean: 1.48, nodN: 0.1, air: 2, mouth: 'pain', rx: 75 })],
    [34, mk({ leg: { L: { t: -1.52, k: 0.05 }, R: { t: -1.45, k: 0.12 } }, arm: { L: { a: 1.95, b: 0.3, s: 0.45 }, R: { a: 2.15, b: 0.35, s: 0.4 } }, lean: 1.57, nodN: 0.2, tilt: 0.3, rx: 75 })]
  ]);
  var BVFT = BVK.concat([
    [19, mk({ leg: { L: { t: 0.45, k: 0.4 }, R: { t: -0.6, k: 0.3 } }, arm: { L: { a: 0.9, b: 0.5, s: 0.4 }, R: { a: 0.7, b: 0.6, s: 0.4 } }, lean: 0.55, nodN: 0.2, mouth: 'pain', air: 3, rx: 30 }), 'o'],
    [23, mk({ leg: { L: { t: 0.5, k: 0.6 }, R: { t: -0.45, k: 0.35 } }, arm: { L: { a: 0.8, b: 1.2, s: 0.3 }, R: { a: 0.7, b: 1.3, s: 0.3 } }, lean: 0.5, nodN: 0.15, mouth: 'pain', rx: 50 })],
    [26, mk({ leg: { L: { t: 0.45, k: 0.55 }, R: { t: -0.4, k: 0.35 } }, arm: { L: { a: 0.8, b: 1.3, s: 0.3 }, R: { a: 0.7, b: 1.4, s: 0.3 } }, lean: 0.4, nodN: 0.1, mouth: 'pain', rx: 54 })]
  ]);
  var BN = 34, BLAND = 54, BXS = null;
  function aobSt(f) { return f < 3 ? 'R' : f < 6 ? 'L' : 'R'; }
  function aobXS() { var xs = [], r = 0, prev = null, pst = null;
    for (var i = 0; i <= BN * STEP; i++) { var f = i / STEP, J = jts('AOI', track(BK, f)), st = aobSt(f), x = { L: ankX(J, AA, 'L'), R: ankX(J, AA, 'R') };
      if (prev && st === pst) r -= x[st] - prev[st]; prev = x; pst = st; xs.push(r); }
    var J6 = jts('AOI', track(BK, 6)); BXS = { xs: xs, land: xs[6 * STEP] + ankX(J6, AA, 'L') }; return BXS; }
  function aobRoot(f) { var X = BXS || aobXS(), i = Math.max(0, Math.min(BN * STEP, f * STEP)), i0 = Math.floor(i), i1 = Math.min(BN * STEP, i0 + 1); return lerp(X.xs[i0], X.xs[i1], i - i0) - X.land; }
  function bvAt(vic, f, ko, vx, gy, K) { var P = track(ko ? BVKO : BVFT, f); return { P: P, o: { cx: vx + (P.rx || 0) * K, gy: gy, k: K, A: AA } }; }
  function backPt(J, o) { var p = scr(J.pel, o), n = scr(J.neck, o); return [lerp(p[0], n[0], 0.5) - 10 * o.k, lerp(p[1], n[1], 0.5)]; }
  function wHilt(f) { return f < 6 ? 0 : f < 9 ? eo((f - 6) / 3) : f < 13 ? 1 : 1 - ez((f - 13) / 3); }
  F.AMB2.AOIB = { N: BN, hit1: -1, ko: 9, hit2: 18, nFight: 26,
    state: function (f, vic, o, K, ko) { if (ko == null) ko = true;
      var V = bvAt(vic, f, ko, o.vx, o.gy, K), aP = track(BK, f), ao = { cx: o.vx + (aobRoot(f) - BLAND) * K, gy: o.gy, k: K, A: AA }, flash = null;
      aP.mouth = 'grit'; F.VARS.AOI.scowl = 1;
      var d = track(BSW, f), m = Math.hypot(d[0], d[1]) || 1, sv = [d[0] / m * Math.sin(AA), -d[1] / m];
      var w = wHilt(f); if (w > 0) { var Vt = bvAt(vic, Math.max(9, Math.min(f, 13)), ko, o.vx, o.gy, K), T = backPt(jts(vic, Vt.P), Vt.o), pom = 21 * K, Th = [T[0] + sv[0] * pom, T[1] + sv[1] * pom];
        var Ja = jts('AOI', aP), h0 = scr(Ja.handR, ao); reach('AOI', aP, 'R', lerp(h0, Th, w), ao);
        if (f >= 9 && f < 12) flash = { x: T[0], y: T[1], u: (f - 9) / 3, big: true }; }
      if (f >= 18 && f < 21) { var Jk = jts('AOI', track(BK, 18)), tk = scr(Jk.toeL, ao); flash = { x: tk[0], y: tk[1], u: (f - 18) / 3, big: false }; }
      return { f: f, list: [{ who: 'AOI', P: aP, o: ao, sw: { v: sv }, flash: flash }, { who: vic, P: V.P, o: V.o }] }; } };
  F.AMB2.paint = function (g, S, K) { var a = S.list[0], v = S.list[1];
    if (a.who === 'RYO' && a.top) { /* the lariat: the enemy first, Ryo over him (his arm across the back of the neck) */
      F.use(v.who); F.figure(g, cl(v.P), { A: v.o.A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: 0 }); F.use('RYO'); F.figure(g, cl(a.P), { A: a.o.A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: 0 }); if (a.flash) burst(g, a.flash, K); return; }
    if (a.who === 'RYO') { /* Ryo first, then the enemy folded over his arm (the fist sinks into the gut), the flash on top */
      F.use('RYO'); F.figure(g, cl(a.P), { A: a.o.A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: 0 });
      F.use(v.who); F.figure(g, cl(v.P), { A: v.o.A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: 0 });
      /* his head and shoulders back over the folded enemy, so Ryo's face always reads (pair2.js does the same for the headlock) */
      var J = jts('RYO', a.P), hd = scr(J.head, a.o), tr = g.getTransform(), cv = document.createElement('canvas'); cv.width = g.canvas.width; cv.height = g.canvas.height; var c2 = cv.getContext('2d');
      c2.setTransform(tr); F.use('RYO'); F.figure(c2, cl(a.P), { A: a.o.A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: 0 });
      c2.globalCompositeOperation = 'destination-in'; c2.beginPath(); c2.arc(hd[0], hd[1] - 2 * K, 25 * K, 0, 7); c2.fill();
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore(); cv.width = cv.height = 0; if (a.flash) burst(g, a.flash, K); return; }
    F.use(v.who); F.figure(g, cl(v.P), { A: v.o.A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: 0 });
    var V = F.VARS.AOI, keep = V.sword; V.sword = 0; F.use('AOI');
    var J = jts('AOI', a.P), h = scr(J.handR, a.o), behind = dep(J.handR, a.o.A) < dep(J.pel, a.o.A) - 4;
    if (behind) saya(g, h, a.sw.v, K);
    F.figure(g, cl(a.P), { A: a.o.A, cx: a.o.cx, gy: a.o.gy, k: K, pitch: 0 });
    if (!behind) saya(g, h, a.sw.v, K);
    V.sword = keep; if (a.flash) burst(g, a.flash, K); };
})();
