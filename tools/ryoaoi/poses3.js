/* tools/ryoaoi/poses3.js (nurse-fix, Erik t3897u): the last Ryo / Aoi interaction sheets on the approved rig, replacing the old embedded pixel Ryo
 * (wkitryo_* cabinet / box search poses, wkitcraft_* bandage craft, wkitcraft_pot_* potion craft, CK2_ART.ryoSit club chair). Load after poses2.js.
 *   kit    6 poses x 3 faces (cols stand open reach pocket lift pull; rows left right back), cell 208x368 (frame 192x352, ground 13 px above the cell bottom)
 *   craft  8 frames x 2 rows, front, cell 208x272: row 0 bandage wrap, row 1 potion stir
 *   csit   4 frames x 4 faces on a wooden chair (front left right back), cell 208x272, same grid as the walk sheets
 * Same scale / pitch / ground as the walk sheet of each wardrobe (bake.html calibrates K), so switching to a pose never changes his size. */
(function (root) {
  var F = root.RA, R2 = root.RA2, PI = Math.PI, INK = '#16121c';
  function lerp(a, b, t) { return a + (b - a) * t; }
  /* ---------- props ---------- */
  function ln(g, a, b, w, col) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineCap = 'round'; g.lineWidth = w + 2.4; g.strokeStyle = INK; g.stroke(); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
  R2.PR.bowl = function (g, J, o, a) { var h = R2.prj(J.handL, o), k = o.k, cx = h[0] + (a.dx || 5) * k, cy = h[1] + 4 * k;
    g.beginPath(); g.ellipse(cx, cy - 2 * k, 11 * k, 4 * k, 0, 0, 7); g.fillStyle = '#5a3c20'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(cx - 11 * k, cy - 2 * k); g.quadraticCurveTo(cx, cy + 15 * k, cx + 11 * k, cy - 2 * k); g.closePath(); g.fillStyle = '#c9a24a'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(cx, cy - 2 * k, 8.5 * k, 2.6 * k, 0, 0, 7); g.fillStyle = a.col || '#6b8a3c'; g.fill(); };
  R2.PR.spoon = function (g, J, o, a) { var h = R2.prj(J.handR, o), k = o.k, an = a.an || 0; g.save(); g.translate(h[0], h[1]); g.rotate(an);
    ln(g, [0, 3 * k], [0, -17 * k], 2.2 * k, '#a8743a'); g.beginPath(); g.ellipse(0, 8 * k, 2.6 * k, 4 * k, 0, 0, 7); g.fillStyle = '#a8743a'; g.fill(); g.lineWidth = 1.1; g.strokeStyle = INK; g.stroke(); g.restore(); };
  R2.PR.gauze = function (g, J, o, a) { var h = R2.prj(J.handR, o), k = o.k; g.beginPath(); g.ellipse(h[0] + 1 * k, h[1] - 1 * k, 4.8 * k, 4 * k, 0, 0, 7); g.fillStyle = '#f4f1e8'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(h[0] + 1 * k, h[1] - 1 * k, 1.8 * k, 1.5 * k, 0, 0, 7); g.fillStyle = '#b9b2a2'; g.fill(); };
  /* ---------- poses ---------- */
  var P0 = R2.P0, H = R2.handsTo;
  /* kit: the search / open / reach beats of the cabinet, box and wall-kit scenes. side faces reach with the near arm, the back faces raise the arm into the cabinet */
  function kit(face, pose) { var P = P0(), side = face !== 'back', hand = face === 'right' ? 'L' : 'R', V;
    P.nod = side ? 0.02 : -0.04;
    if (side) {
      V = { stand: null, open: [hand === 'L' ? -4 : 4, 26, 24], reach: [hand === 'L' ? -3 : 3, 36, 46], pocket: [hand === 'L' ? -8 : 8, -4, 12], lift: [hand === 'L' ? -4 : 4, 30, 30], pull: [hand === 'L' ? -4 : 4, 22, 30] }[pose];
      if (pose === 'reach') { P.lean = 0.07; P.nod = 0.06; } if (pose === 'pocket') { P.lean = -0.03; }
    } else {
      V = { stand: null, open: [-17, 54, 16], reach: [-12, 100, 18], pocket: [-8, 12, 14], lift: [-16, 42, 14], pull: [-15, 74, 18] }[pose]; hand = 'L'; if (pose === 'reach' || pose === 'pull') P.nod = -0.1;
    }
    if (V) { if (hand === 'L') H(P, V, null); else H(P, null, V); }
    return { P: P, props: [] }; }
  function craft(i) { var P = P0(), L = [], f = i % 8;
    if (i < 8) { /* bandage: left forearm out in front, the right hand winds the gauze round it; the wrap grows each beat */
      H(P, [-2, 10 + (f % 2) * 2, 20], [8 - (f % 3) * 4, 14 + (f % 2) * 3, 22]); P.nod = 0.2 + (f % 2) * 0.03; L.push(['wrap', { n: [0, 1, 1, 2, 2, 3, 4, 4][f] }]); if (f === 0 || f === 7) L.push(['gauze', {}]);
    } else { /* potion: a small pot in the left hand, the right hand stirs it round */
      var t = f / 8 * PI * 2; H(P, [-5, 4, 24], [4 + 5 * Math.cos(t), 14 + 2 * Math.sin(t), 24 + 4 * Math.sin(t)]); P.nod = 0.22; L.push(['bowl', { dx: 8 }], ['spoon', { an: 0.35 * Math.cos(t) }]);
    } return { P: P, props: L }; }
  /* ---------- the club chair ---------- */
  function csitPose(f) { var P = F.base(), b = [0, 1, 2, 1][f]; P.leg.L = { t: 1.5, k: 1.5, s: 0.1 }; P.leg.R = { t: 1.5, k: 1.5, s: 0.1 }; P.lean = -0.03; P.breath = b * 0.5; P.nod = 0.03;
    P.arm.L = { a: 0.3, b: 1.55, s: 0.14 }; P.arm.R = { a: 0.3, b: 1.55, s: 0.14 }; P.coat = { dz: 6, dx: 0, fl: 2, ph: 0, hy: 10 }; return P; }
  function chairParts(J, o) { /* [rear?] returns two lists of 3D strokes [a, b, width, colour] */
    var sy = J.pel[1] - 7, W = 17, Dp = 15, z0 = J.pel[2] - 10, z1 = z0 + 2 * Dp, wd = '#a8743a', wl = '#7c5226', back = [], front = [], P = function (x, y, z) { return [x, y, z]; };
    [[-W, z0], [W, z0]].forEach(function (q) { back.push([P(q[0], 0, q[1]), P(q[0], sy, q[1]), 3, wl]); back.push([P(q[0], sy, q[1]), P(q[0], sy + 44, q[1]), 3, wd]); });
    [[-W, z1], [W, z1]].forEach(function (q) { back.push([P(q[0], 0, q[1]), P(q[0], sy, q[1]), 3, wl]); });
    back.push([P(-W, 12, z0), P(-W, 12, z1), 2, wl], [P(W, 12, z0), P(W, 12, z1), 2, wl], [P(-W, 12, z1), P(W, 12, z1), 2, wl]);
    var seat = [P(-W - 2, sy, z0 - 2), P(W + 2, sy, z0 - 2), P(W + 2, sy, z1 + 2), P(-W - 2, sy, z1 + 2)];
    var rungs = [sy + 16, sy + 30, sy + 44].map(function (y) { return [P(-W, y, z0), P(W, y, z0), 2.6, wd]; });
    return { seat: seat, back: back, rungs: rungs, front: front, sy: sy }; }
  function paintChair(g, C, o, part) { function pr(p) { return R2.prj(p, o); }
    if (part === 'under') { C.back.forEach(function (s) { if (s[3] === '#a8743a') return; ln(g, pr(s[0]), pr(s[1]), s[2] * o.k * 0.5, s[3]); });
      g.beginPath(); C.seat.forEach(function (p, i) { var q = pr(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = '#b98343'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); }
    if (part === 'post') { C.back.forEach(function (s) { if (s[3] !== '#a8743a') return; ln(g, pr(s[0]), pr(s[1]), s[2] * o.k * 0.5, s[3]); }); C.rungs.forEach(function (s) { ln(g, pr(s[0]), pr(s[1]), s[2] * o.k * 0.5, s[3]); }); } }
  R2.kit = kit; R2.craft = craft; R2.csitPose = csitPose; R2.chairParts = chairParts; R2.paintChair = paintChair;
})(this);
