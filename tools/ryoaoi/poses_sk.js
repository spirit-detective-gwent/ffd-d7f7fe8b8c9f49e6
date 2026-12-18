/* tools/ryoaoi/poses_sk.js (Ernest t4455u steering, Dec 17 2026): Aoi's Senko Arc redraw on the approved rig, an iai slash-through (anime draw-cut
 * passes, and her own opening slash as the motion references; drawn from scratch). Side view facing right, 5 x 2 cells of 384 x 320 (the Alley Cat
 * layout; v3 bakes at ks 0.9695 so her standing frames measure 50.6 px against 50.7 px overworld: EXACTLY her in-game sprite size). Her katana is drawn only inside this move and sheathed at the end; face visible.
 *   row 0: 0 iai set (low, right hand on the hilt, sheathed)  1 dash (sheathed, driving forward)  2 draw-cut (blade flat across, deep lunge)
 *          3 cut through (past him, blade trailing low behind)  4 rising cut (blade high)
 *   row 1: 5 falling cut (blade down across)  6 stop, chiburi (blade flicked down-forward)  7 sheathe (blade sliding home along the saya)
 *          8 click (sheathed, hand on the hilt)  9 stand easy (sheathed)
 * Load after poses2.js / poses3.js. */
(function (root) {
  var F = root.RA, R2 = root.RA2;
  function lunge(P, d) { P.leg.L = { t: 0.85 * d, k: 0.95 * d, s: 0.16 }; P.leg.R = { t: -0.55 * d, k: 0.12, s: 0.16, f: 0.2 * d }; return P; }
  function stance(P) { P.leg.L = { t: 0.22, k: 0.25, s: 0.18 }; P.leg.R = { t: -0.2, k: 0.2, s: 0.18 }; return P; }
  function kat(P, mid, dir) { var n = Math.hypot(dir[0], dir[1], dir[2]) || 1; R2.handsTo(P, [mid[0] - 2.5, mid[1], mid[2]], [mid[0] + 2.5, mid[1] - 3, mid[2] - 1]); P.prop = 'katana'; P.kdir = [dir[0] / n, dir[1] / n, dir[2] / n]; return P; }
  function hilt(P) { /* right hand on the hilt at the left hip, left hand on the saya mouth (her Alley Cat draw-ready grip) */ P.arm.R = { ik: [-4, 12, 12], a: 0, b: 0, pole: [0.6, -0.3, -1] }; P.arm.L = { ik: [-6, 4, 2], a: 0, b: 0, pole: [-0.6, -0.3, -1] }; return P; }
  /* v3.2 (Ernest t4493u-t4494u): her Battojutsu draw stance, as Rurouni Kenshin sets it before a draw: knees bent and wide, the whole body bowed forward and low, face up and
   * on the men, the left hand clamped round the saya mouth with the thumb up on the tsuba, the right hand closed on the tsuka, the saya level behind. She starts the move in it and ends it in it. */
  function iai(P, o) { o = o || {}; P.leg.L = { t: o.ft != null ? o.ft : 1.0, k: o.fk != null ? o.fk : 1.65, s: 0.14 }; P.leg.R = { t: o.bt != null ? o.bt : -0.62, k: o.bk != null ? o.bk : 0.35, s: 0.14, f: 0.1 };
    P.lean = o.lean != null ? o.lean : 0.68; P.nodN = o.nodN != null ? o.nodN : -0.58; P.nod = 0;
    P.arm.L = { a: 0.2, b: 1.0, s: 0.1, ik: o.L || [-13, 7, 16], pole: [-0.9, -0.2, -0.8] }; P.arm.R = { a: 0.4, b: 1.0, s: 0.1, ik: o.R || [-12, 13, 25], pole: [0.8, -0.3, -0.6] };
    P.fist = { L: 1, R: 1 }; P.grip = ['R']; P.st = o.st || [-14, -28, -48]; P.sts = o.sts || [-13, 8, 17]; P.she = o.she || [-13, 16, 34]; P.hfront = 1; P.thumb = 1; P.pony = o.pony != null ? o.pony : 0.9; return P; }
  /* the saya's axis from the mouth towards the tip, after the lean rotation (world space), for a blade riding home in it */
  function sayaDir(P) { var m = P.sts, t = P.st, v = [t[0] - m[0], t[1] - m[1], t[2] - m[2]], n = Math.hypot(v[0], v[1], v[2]), c = Math.cos(P.lean), sn = Math.sin(P.lean); v = [v[0] / n, v[1] / n, v[2] / n]; return [v[0], v[1] * c - v[2] * sn, v[1] * sn + v[2] * c]; }
  function sheathing(P, gap) { var m = P.sts, t = P.st, v = [t[0] - m[0], t[1] - m[1], t[2] - m[2]], n = Math.hypot(v[0], v[1], v[2]); v = [v[0] / n, v[1] / n, v[2] / n]; P.prop = 'katana'; P.kdir = sayaDir(P); P.kmid = [m[0] - v[0] * (gap + 8), m[1] - v[1] * (gap + 8), m[2] - v[2] * (gap + 8)]; P.klen = gap; return P; }
  function sks(f) { var P = F.base(), L = [];
    if (f === 0) { iai(P); }
    if (f === 1) { var s = 1; P.lean = 0.42; P.nod = -0.04; P.leg.L = { t: 0.85, k: 0.6, s: 0.08 }; P.leg.R = { t: -0.75, k: 1.2, s: 0.08 }; hilt(P); P.pony = 0.8; }
    if (f === 2) { lunge(P, 0.9); P.py = 4; P.lean = 0.36; P.nod = -0.08; kat(P, [0, 32, 7], [0, -0.3, 1]); P.mouth = 'shout'; }
    if (f === 3) { lunge(P, 0.7); P.lean = 0.3; P.nod = -0.1; kat(P, [-3, 22, -6], [0, -0.18, -1]); }
    if (f === 4) { lunge(P, 0.7); P.lean = 0.02; P.nod = -0.1; kat(P, [0, 42, 5], [0, 0.72, 0.7]); P.mouth = 'shout'; } /* v3: the rising cut ends with the blade forward-up, so at her full in-game height it stays inside her tallest drawn frame (C7) */
    if (f === 5) { lunge(P, 0.82); P.lean = 0.3; P.nod = 0.08; kat(P, [0, 32, 11], [0, -0.42, 1]); }
    if (f === 6) { lunge(P, 0.6); P.lean = 0.1; P.nod = -0.02; kat(P, [0, 30, 22], [0, -0.75, 0.6]); }
    if (f === 7) { iai(P, { lean: 0.66, R: [-12, 15, 34], L: [-13, 8, 18] }); sheathing(P, 30); }
    if (f === 8) { iai(P, { lean: 0.7, nodN: -0.6, pony: 1.0 }); }
    if (f === 9) { iai(P, { lean: 0.58, nodN: -0.5, pony: 0.7, ft: 0.95, fk: 1.5, bt: -0.55 }); }
    return { P: P, props: L }; }
  R2.sks = sks;
})(window);
