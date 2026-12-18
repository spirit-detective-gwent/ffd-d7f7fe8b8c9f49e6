/* tools/ryoaoi/poses_hb.js (Ernest t4455u, Dec 17 2026; poses redrawn after his review): Ryo's Hanabi Shot on the approved rig, after Kyo Kusanagi's Yami Barai
 * (KOF ground fire wave) as the motion reference only. Side view facing right, 5 x 2 cells of 384 x 320 (the Alley Cat / ambush layout and scale, ks 0.923),
 * so he is EXACTLY his in-game sprite size. No finger-pointing, no beam, no buckshot: the fist scrapes the ground and throws a low crescent of fire.
 *   row 0: 0 set (low, rear fist drawn back)  1 coil (deep and low, weight sunk on the back leg, body turned away, fist cocked low behind the hip)
 *          2 scrape (lunging flat out, body low and twisted, fist and forearm dragging along the ground at full arm's length)
 *          3 rise (the rising swing, fist passing the hip, the crescent leaves)  4 follow-through (arm flung high overhead, torso opened up and back)
 *   row 1: 5 hold (follow-through, weight settling)  6 settle (arm coming down)  7 knuckles up to the mouth  8 blow the smoke off (mouth 'o')  9 relaxed shake-out
 * Load after poses2.js / poses3.js. */
(function (root) {
  var F = root.RA, R2 = root.RA2;
  function low(P, d, lw) { /* wide planted stance: lead knee bent over the foot, rear leg long */ P.leg.L = { t: 0.95 * d, k: 1.15 * d, s: 0.18 }; P.leg.R = { t: -0.62 * d, k: 0.35 * d, s: 0.18, f: 0.2 * d }; P.lean = lw; return P; }
  function easy(P) { /* relaxed standing stance after the move */ P.leg.L = { t: 0.24, k: 0.16, s: 0.14 }; P.leg.R = { t: -0.2, k: 0.14, s: 0.14 }; P.lean = 0.02; return P; }
  function hbs(f) { var P = F.base(), L = []; /* the near arm (his right, facing right) throws the fire so it reads the whole move; the far arm keeps a guard */
    if (f === 0) { low(P, 0.78, 0.2); P.turn = -0.22; P.nod = -0.04; P.arm.R = { a: -0.95, b: 1.25, s: 0.22 }; P.arm.L = { a: 1.0, b: 1.6, s: 0.22, s2: -0.25 }; }
    if (f === 1) { P.leg.L = { t: 1.15, k: 0.12, s: 0.2 }; P.leg.R = { t: 0.72, k: 1.75, s: 0.22, f: 0.3 }; P.lean = 0.45; P.turn = -0.45; P.nod = 0.1; P.arm.R = { a: -1.05, b: 0.6, s: 0.3 }; P.arm.L = { a: 1.3, b: 1.25, s: 0.22, s2: -0.25 }; }
    if (f === 2) { low(P, 2.0, 1.25); P.turn = 0.15; P.nod = -0.22; P.arm.R = { a: 0.5, b: 0.62, s: 0.06 }; P.arm.L = { a: -1.35, b: 0.45, s: 0.32 }; P.mouth = 'shout'; } /* fist on the ground at full reach, forearm raking along it */
    if (f === 3) { low(P, 0.95, 0.3); P.turn = 0.05; P.nod = -0.12; P.arm.R = { a: 1.75, b: 0.12, s: 0.08 }; P.arm.L = { a: -0.55, b: 1.2, s: 0.26 }; P.mouth = 'shout'; }
    if (f === 4) { low(P, 0.62, -0.32); P.turn = -0.12; P.nod = -0.3; P.arm.R = { a: 3.05, b: 0.12, s: 0.12 }; P.arm.L = { a: -0.8, b: 0.5, s: 0.3 }; P.mouth = 'shout'; }
    if (f === 5) { low(P, 0.56, -0.22); P.turn = -0.08; P.nod = -0.22; P.arm.R = { a: 2.85, b: 0.3, s: 0.14 }; P.arm.L = { a: -0.62, b: 0.6, s: 0.28 }; }
    if (f === 6) { low(P, 0.42, 0.0); P.turn = 0.08; P.nod = -0.06; P.arm.R = { a: 1.55, b: 1.15, s: 0.16 }; P.arm.L = { a: 0.2, b: 0.8, s: 0.2 }; }
    if (f === 7) { easy(P); P.nod = 0.06; P.turn = -0.2; P.arm.R = { a: 1.28, b: 1.75, s: 0.25 }; P.arm.L = { a: 0.08, b: 0.3, s: 0.16 }; }
    if (f === 8) { easy(P); P.nod = 0.02; P.turn = -0.24; P.lean = 0.0; P.arm.R = { a: 1.36, b: 1.78, s: 0.34 }; P.arm.L = { a: 0.06, b: 0.28, s: 0.16 }; P.mouth = 'o'; }
    if (f === 9) { easy(P); P.leg.L = { t: 0.32, k: 0.08, s: 0.16 }; P.leg.R = { t: -0.12, k: 0.34, s: 0.16 }; P.lean = -0.04; P.nod = 0.14; P.tilt = 0.14; P.turn = -0.12; P.arm.R = { a: -0.15, b: 0.6, s: 0.62 }; P.arm.L = { a: 0.04, b: 0.24, s: 0.16 }; }
    return { P: P, props: L }; }
  R2.hbs = hbs;
})(this);
