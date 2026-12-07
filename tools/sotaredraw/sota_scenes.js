/* sota_scenes.js: Sota's scene / seated art on his own rig (sota.js), code-painted, replacing the old-model bitmaps under the same names:
 * s_boy_gf (the gut-punch frames: 0 gasp, 1 fading), s_boy_cuhd (the same two frames as a big head-and-chest close-up), sota_piano (at the keys, from behind),
 * boy_sit (seated loop on a chair, 4 facings x 4 breaths), lshp_boy_sit (rows 2-3: from behind at the library desk), dl_boy_sit / dl_boy_sitf (seated stills). */
(function (root) {
  var F = root.SOTA, INK = '#1a1418';
  function prj(o, p) { var c = Math.cos(o.A), s = Math.sin(o.A), x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c; return [o.cx + x * o.k, o.gy - p[1] * o.k, z]; }
  function base() { var P = F.idlePose(0, 0); return P; }
  function gfPose(f) { var P = base(); P.arm.L = { a: 0.42, b: 1.35, s: 0.04, s2: -0.55 }; P.arm.R = { a: 0.38, b: 1.4, s: 0.04, s2: -0.6 };
    if (f === 0) { P.lean = 0.28; P.nod = 0.12; P.mouth = 'gasp'; P.leg.L = { t: 0.18, k: 0.35, s: 0.1 }; P.leg.R = { t: -0.1, k: 0.3, s: 0.1 }; }
    else { P.lean = 0.4; P.nod = 0.38; P.tilt = 0.12; P.mouth = 'faint'; P.leg.L = { t: 0.3, k: 0.7, s: 0.12 }; P.leg.R = { t: 0.05, k: 0.75, s: 0.12 }; P.arm.L.a = 0.3; P.arm.R.a = 0.28; }
    return P; }
  function sitPose(b, hands) { var P = base(); P.leg.L = { t: 1.5, k: 1.5, s: 0.12 }; P.leg.R = { t: 1.5, k: 1.5, s: 0.12 }; P.lean = 0.04; P.breath = b || 0;
    P.arm.L = hands === 'keys' ? { a: 1.25, b: 0.55, s: 0.18 } : { a: 0.22, b: 0.95, s: 0.12 }; P.arm.R = hands === 'keys' ? { a: 1.3, b: 0.5, s: 0.18 } : { a: 0.2, b: 1.0, s: 0.12 }; return P; }
  function chair(g, J, o, part) { /* a plain wooden classroom chair under the pelvis; part 'back' / 'front' so it layers with the body */
    var py = J.pel[1] - 3, P = function (x, y, z) { return prj(o, [J.pel[0] + x, y, J.pel[2] + z]); }, k = o.k, W = 10, z0 = -9, z1 = 11;
    g.lineJoin = 'round'; g.lineCap = 'round';
    function bar(a, b, w) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = (w + 1.6) * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = w * k; g.strokeStyle = '#8a5a2e'; g.stroke(); }
    function quad(a, b, c, d, fill) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 1.4 * k; g.strokeStyle = INK; g.stroke(); }
    var legs = [[-W, z0], [W, z0], [-W, z1], [W, z1]].map(function (q) { return [P(q[0], py, q[1]), P(q[0], 0, q[1]), prj(o, [J.pel[0] + q[0], 0, J.pel[2] + q[1]])[2]]; });
    legs.sort(function (a, b) { return a[2] - b[2]; });
    if (part === 'back') { legs.forEach(function (l) { bar(l[0], l[1], 2.2); }); quad(P(-W - 1, py, z0 - 1), P(W + 1, py, z0 - 1), P(W + 1, py, z1 + 1), P(-W - 1, py, z1 + 1), '#a06a38');
      bar(P(-W, py, z0), P(-W, py + 34, z0 - 2), 2.2); bar(P(W, py, z0), P(W, py + 34, z0 - 2), 2.2); quad(P(-W - 1, py + 22, z0 - 1.5), P(W + 1, py + 22, z0 - 1.5), P(W + 1, py + 35, z0 - 2.2), P(-W - 1, py + 35, z0 - 2.2), '#9a6434'); }
  }
  function solo(w, h, P, o, withChair) { var c = F.cellCanvas(w, h), g = c.getContext('2d'), t = F.cellCanvas(w, h);
    var J = F.figure(t.getContext('2d'), P, o); /* grounds P (sets py) and gives the joints */
    var behind = Math.cos(o.A) > -0.3; /* facing front / side: the chair back is behind him; from behind it covers his back */
    if (withChair && behind) chair(g, J, o, 'back'); F.figure(g, P, o); if (withChair && !behind) chair(g, J, o, 'back'); return c; }
  var FACE = F.FACE, ROWS = ['front', 'left', 'right', 'back'];
  function sitSheet(rowsOn, K) { var CW = 208, CH = 272, GY = 259, c = F.cellCanvas(4 * CW, 4 * CH), g = c.getContext('2d');
    for (var r = 0; r < 4; r++) { if (rowsOn.indexOf(r) < 0) continue; var A = r === 3 || (rowsOn.length === 2) ? FACE.back : r === 0 ? 0.22 : FACE[ROWS[r]];
      for (var i = 0; i < 4; i++) { var P = sitPose([0, 1, 2, 1][i] * 0.6); if (rowsOn.length === 2 && r === 3) { P.nod = [0, 0.06, 0.1, 0.04][i]; P.tilt = [0, 0.04, -0.03, 0][i]; }
        g.drawImage(solo(CW, CH, P, { A: A, cx: CW / 2, gy: GY, k: K }, true), i * CW, r * CH); } }
    return c; }
  root.SOTAS = { gfPose: gfPose, sitPose: sitPose, chair: chair, solo: solo, sitSheet: sitSheet, prj: prj };
})(this);
