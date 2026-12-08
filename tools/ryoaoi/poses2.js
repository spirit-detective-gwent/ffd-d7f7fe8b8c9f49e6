/* tools/ryoaoi/poses2.js: the action / clip sheets on the approved rig (load after ra.js + wardrobe.js). Each sheet keeps the old sheet's grid,
 * cell size, facing and ground line so every clip, cue and hand point in the game lines up. Props are painted here too (code only). */
(function (root) {
  var F = root.RA, PI = Math.PI, INK = '#16121c';
  function P0() { var P = F.base(); P.leg.L = { t: -0.04, k: 0.1, s: 0.1 }; P.leg.R = { t: 0.04, k: 0.1, s: 0.1 }; P.arm.L = { a: 0.06, b: 0.2, s: 0.16 }; P.arm.R = { a: 0.06, b: 0.2, s: 0.16 }; return P; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function prj(p, o) { var c = Math.cos(o.A), s = Math.sin(o.A), x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c; return [o.cx + x * o.k, o.gy - p[1] * o.k + (o.pitch || 0) * z * o.k]; }
  /* ---------- props ---------- */
  var PR = {
    flame: function (g, J, o, a) { var h = prj(J.handL, o), s = a.s * o.k; if (s <= 0) return; var cx = h[0] + 2 * o.k, cy = h[1] - 4 * o.k;
      var gr = g.createRadialGradient(cx, cy - 6 * s, 1, cx, cy - 6 * s, 26 * s); gr.addColorStop(0, 'rgba(255,200,110,.55)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy - 6 * s, 26 * s, 0, 7); g.fill();
      [[1, '#c8361a'], [0.72, '#ff8a1e'], [0.42, '#ffe08a']].forEach(function (q) { var f = q[0] * s; g.beginPath(); g.moveTo(cx, cy - 22 * f); g.bezierCurveTo(cx + 9 * f, cy - 10 * f, cx + 8 * f, cy + 2 * f, cx, cy + 3 * f); g.bezierCurveTo(cx - 8 * f, cy + 2 * f, cx - 9 * f, cy - 10 * f, cx, cy - 22 * f); g.fillStyle = q[1]; g.fill(); }); },
    wrap: function (g, J, o, a) { var w = prj(J.wrL, o), e = prj(J.elL, o), n = a.n; if (!n) return; var dx = e[0] - w[0], dy = e[1] - w[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      for (var i = 0; i < n; i++) { var t = 0.12 + i * 0.16, x = w[0] + dx * t, y = w[1] + dy * t; g.beginPath(); g.moveTo(x - nx * 5.5 * o.k, y - ny * 5.5 * o.k); g.lineTo(x + nx * 5.5 * o.k + dx / L * 2 * o.k, y + ny * 5.5 * o.k + dy / L * 2 * o.k); g.lineWidth = 3.4 * o.k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2.2 * o.k; g.strokeStyle = '#f4f2ee'; g.stroke(); } },
    herb: function (g, J, o, a) { var h = prj(a.hand === 'R' ? J.handR : J.handL, o), k = o.k, cx = h[0], cy = h[1] - 2 * k;
      [[-5, -9, -0.5], [0, -12, 0], [5, -9, 0.5], [-2, -6, -0.2], [3, -5, 0.3]].forEach(function (q) { g.save(); g.translate(cx + q[0] * k * 0.6, cy); g.rotate(q[2]); g.beginPath(); g.ellipse(0, q[1] * k * 0.6, 2.6 * k, 5.4 * k, 0, 0, 7); g.fillStyle = '#4e9a3c'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#1e3a14'; g.stroke(); g.restore(); });
      g.beginPath(); g.ellipse(cx, cy + 3 * k, 3.4 * k, 2.4 * k, 0, 0, 7); g.fillStyle = a.root ? '#d8b26a' : '#3a7a2c'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); },
    sprout: function (g, J, o, a) { var p = a.ground ? [o.cx + (a.dx || 0) * o.k, o.gy - 1 * o.k] : prj(J.handL, o), k = o.k; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], p[1] - 8 * k); g.lineWidth = 1.6 * k; g.strokeStyle = '#2e6a22'; g.stroke();
      [-1, 1].forEach(function (e) { g.beginPath(); g.ellipse(p[0] + e * 3.4 * k, p[1] - 8.5 * k, 3.6 * k, 1.9 * k, e * -0.5, 0, 7); g.fillStyle = '#6cbf4a'; g.fill(); g.lineWidth = 0.9; g.strokeStyle = '#1e3a14'; g.stroke(); });
      if (a.ground) { g.beginPath(); g.ellipse(p[0], p[1], 7 * k, 2.2 * k, 0, 0, 7); g.fillStyle = '#5a3e26'; g.fill(); } },
    onigiri: function (g, J, o, a) { var h = prj(J.handR, o), k = o.k, s = a.s || 1; g.beginPath(); g.moveTo(h[0], h[1] - 9 * k * s); g.lineTo(h[0] + 7 * k * s, h[1] + 3 * k * s); g.lineTo(h[0] - 7 * k * s, h[1] + 3 * k * s); g.closePath(); g.fillStyle = '#f4f2ea'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#1e2a22'; g.fillRect(h[0] - 3.5 * k * s, h[1] - 1 * k * s, 7 * k * s, 4 * k * s); },
    can: function (g, J, o, a) { var h = prj(J.handR, o), k = o.k; g.save(); g.translate(h[0], h[1] - 2 * k); g.rotate(a.tilt || 0); g.beginPath(); g.rect(-3.4 * k, -7 * k, 6.8 * k, 13 * k); g.fillStyle = '#d0242c'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#e8e8ec'; g.fillRect(-3.4 * k, -7 * k, 6.8 * k, 2.2 * k); g.restore(); },
    pill: function (g, J, o, a) { var h = prj(a.both ? J.handL : J.handR, o), k = o.k; g.beginPath(); g.ellipse(h[0], h[1] - 1 * k, 5 * k, 3.2 * k, 0.3, 0, 7); g.fillStyle = '#f2f0ea'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(h[0] + 1 * k, h[1] - 1 * k, 1.6 * k, 0, 7); g.fillStyle = '#c4262e'; g.fill(); },
    lantern: function (g, J, o, a) { var h = a.ground ? [o.cx + (a.dx || 0) * o.k, o.gy - 4 * o.k] : prj(J.handR, o), k = o.k, cx = h[0], cy = h[1] - 2 * k;
      var gr = g.createRadialGradient(cx, cy, 1, cx, cy, 16 * k * (a.glow || 1)); gr.addColorStop(0, 'rgba(255,214,120,.75)'); gr.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 16 * k * (a.glow || 1), 0, 7); g.fill();
      g.beginPath(); g.arc(cx, cy, 4.4 * k, 0, 7); g.fillStyle = '#1c1a20'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#e8b440'; g.stroke(); g.beginPath(); g.arc(cx, cy, 2.2 * k, 0, 7); g.fillStyle = '#f2c94a'; g.fill(); },
    spark: function (g, J, o, a) { var p = a.foot ? prj(a.foot === 'R' ? J.toeR : J.toeL, o) : prj(a.hand === 'L' ? J.handL : J.handR, o), k = o.k; g.save(); g.translate(p[0] + (a.dx || 3) * k, p[1]);
      for (var i = 0; i < 8; i++) { var an = i / 8 * PI * 2, r0 = 3 * k, r1 = (i % 2 ? 9 : 14) * k; g.beginPath(); g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); g.lineWidth = 2.6 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.4 * k; g.strokeStyle = '#fff6d8'; g.stroke(); } g.restore(); }
  };
  function props(g, J, o, L) { (L || []).forEach(function (q) { PR[q[0]](g, J, o, q[1] || {}); }); }
  /* ---------- poses ---------- */
  /* nurse-fix: with Ryo's longer legs (bake.html sets RA_GDY) his body rides ~10 units higher, so the hands that touch something in the WORLD
   * (the ground, the vending tray, the nurse's hands on his arm) are pulled back to the old height; body-relative hands (mouth, chest) ride along. */
  var PAT_LO = 0.16, PAT_LO2 = 0; function G(v) { return root.RA_GDY ? v : 0; }
  function squat(d) { /* d 0 stand .. 1 deep: knees out, back fairly upright, hands toward the ground in front */ var P = P0();
    P.leg.L = { t: 1.2 * d, k: 2.1 * d + 0.1, s: 0.1 + 0.3 * d, f: 0 }; P.leg.R = { t: 1.2 * d, k: 2.1 * d + 0.1, s: 0.1 + 0.3 * d, f: 0 }; P.lean = 0.42 * d; P.nod = 0.25 * d; P.coat = { dz: 10 * d, dx: 0, fl: 6 * d, ph: 0, hy: 30 * d }; return P; }
  function handsTo(P, L, R) { if (L) P.arm.L = { ik: L, a: 0, b: 0, pole: [-0.6, -0.3, -1] }; if (R) P.arm.R = { ik: R, a: 0, b: 0, pole: [0.6, -0.3, -1] }; return P; }
  function pick(f, kind) { /* gpick / gplant / ppick, front view: stand, crouch, at the ground, rising with it, show it, done */
    var d = [0, 0.55, 1, 0.55, 0, 0][f], P = squat(d), held = kind !== 'gplant' ? (f >= 3 && f <= 4) : (f <= 2), L = [];
    if (f === 1) handsTo(P, [-6, -38, 18], [6, -38, 18]);
    if (f === 2) handsTo(P, [-5, -60 - G(4.1), 24], [5, -60 - G(4.1), 24]);
    if (f === 3) handsTo(P, [-4, -10, 18], [5, -12, 18]);
    if (f === 4) handsTo(P, [-3, 28, 15], [6, 22, 13]);
    if (f === 0 && kind === 'gplant') handsTo(P, [-3, 26, 14], null);
    if (held) L.push([kind === 'gplant' ? 'sprout' : 'herb', { root: kind === 'gpick' }]);
    if (kind === 'gplant' && f >= 3) L.push(['sprout', { ground: 1, dx: 0 }]);
    return { P: P, props: L }; }
  function pat(f) { /* clinic: holds the left forearm out to be bandaged, wraps appear from frame 3 */ var P = P0(); P.lean = 0.0;
    if (f >= 2) { var t = Math.min(1, (f - 1) / 2); P.arm.L = { a: lerp(0.1, 1.0 - G(PAT_LO), t), b: lerp(0.2, 0.4 + G(PAT_LO2), t), s: 0.08, s2: 0.0 }; }
    return { P: P, props: [['wrap', { n: f < 3 ? 0 : Math.min(4, f - 2) }]] }; }
  function cin(f) { /* the medallion flame charge: left hand comes up in front, the flame grows in it */ var P = P0(); var t = Math.min(1, f / 2);
    P.arm.L = { a: lerp(0.3, 1.2, t), b: lerp(0.4, 0.95, t), s: 0.08 }; P.lean = 0.02; P.nod = 0.06;
    return { P: P, props: [['flame', { s: [0, 0, 0.3, 0.55, 0.85, 1][f] }]] }; }
  /* cact: 5 item-use clips x 6 frames, front view. 0 onigiri, 1 drink can, 2 bandage roll (wrap the forearm), 3 pills / crouch-and-take, 4 pick up a glowing medallion */
  function cact(row, f) { var P = P0(), L = [];
    if (row === 0) { var u = [0, 0.6, 1, 1, 0.7, 0][f]; handsTo(P, null, [6 - 4 * u, lerp(-8, 70, u), lerp(14, 17, u)]); if (f < 5) L.push(['onigiri', { s: f < 4 ? 1 : 0.6 }]); P.nod = -0.08 * u; }
    if (row === 1) { var u = [0.2, 0.6, 1, 1, 0.6, 0.2][f]; handsTo(P, null, [5 - 3 * u, lerp(-4, 70, u), lerp(14, 15, u)]); L.push(['can', { tilt: -1.2 * Math.max(0, u - 0.5) * 2 }]); P.nod = -0.18 * Math.max(0, u - 0.6) * 2.5; }
    if (row === 2) { handsTo(P, [-2, 10 + (f % 2) * 3, 18], [8 - (f % 3) * 4, 14 + (f % 2) * 3, 20]); L.push(['wrap', { n: Math.min(4, f) }]); P.nod = 0.2; }
    if (row === 3) { var d = [0, 0.5, 0.8, 0.4, 0, 0][f]; P = squat(d); if (f === 1) handsTo(P, null, [6, -34, 18]); if (f === 2) handsTo(P, null, [5, -52 - G(5.9), 22]); if (f === 3) handsTo(P, null, [5, -18, 16]); if (f === 4) handsTo(P, null, [3, 70, 16]); if (f === 5) handsTo(P, null, [6, 12, 14]); if (f >= 2) L.push(['pill', {}]); }
    if (row === 4) { var d = [0, 0.7, 1, 0.4, 0, 0][f]; P = squat(d); if (f === 0) L.push(['lantern', { ground: 1, dx: 4, glow: 0.8 }]); if (f === 1) { handsTo(P, null, [6, -40, 18]); L.push(['lantern', { ground: 1, dx: 4, glow: 0.8 }]); }
      if (f === 2) { handsTo(P, null, [5, -58 - G(4.1), 22]); L.push(['lantern', { glow: 1 }]); } if (f === 3) { handsTo(P, null, [6, -6, 18]); L.push(['lantern', { glow: 1 }]); } if (f === 4) { handsTo(P, null, [10, 56, 18]); L.push(['lantern', { glow: 1.4 }]); } if (f === 5) { handsTo(P, null, [6, 46, 14]); L.push(['lantern', { glow: 1.2 }]); } }
    return { P: P, props: L }; }
  /* gym (side view, facing right, 8 x 3): row 0 jab / cross combos on the bag, row 1 hooks, row 2 knee + front kick + roundhouse */
  function guard(P, b) { P.arm.L = { a: 0.95, b: 1.5, s: 0.2, s2: -0.25 }; P.arm.R = { a: 0.5, b: 1.95, s: 0.22, s2: -0.35 }; P.leg.L = { t: 0.3, k: 0.22, s: 0.2 }; P.leg.R = { t: -0.28, k: 0.18, s: 0.2 }; P.lean = 0.08; P.breath = (b || 0) * 0.5; return P; }
  function gym(row, f) { var P = guard(F.base(), f % 2), L = [];
    var hitL = { a: 1.5, b: 0.08, s: 0.04, s2: 0 }, hitR = { a: 1.5, b: 0.08, s: -0.1, s2: 0 };
    if (row === 0) { if (f === 1 || f === 2) { P.arm.R = { a: 1.0, b: 1.7, s: 0.3, s2: -0.3 }; P.lean = 0.0; } if (f === 2) { P.leg.L.k = 0.4; P.lean = -0.04; }
      if (f === 4) { P.arm.L = hitL; P.lean = 0.16; L.push(['spark', { hand: 'L', dx: 6 }]); } if (f === 6) { P.arm.R = hitR; P.lean = 0.2; P.turn = 0.2; L.push(['spark', { hand: 'R', dx: 6 }]); } }
    if (row === 1) { if (f === 1) { P.arm.L = { a: 1.25, b: 0.5, s: 0.4, s2: -0.4 }; } if (f === 2) { P.arm.L = hitL; P.lean = 0.16; L.push(['spark', { hand: 'L', dx: 6 }]); }
      if (f === 4) { P.arm.R = { a: 1.1, b: 0.9, s: 0.6, s2: -0.6 }; P.turn = 0.25; } if (f === 5) { P.arm.R = hitR; P.lean = 0.18; P.turn = 0.3; L.push(['spark', { hand: 'R', dx: 6 }]); } if (f === 6) { P.arm.R = { a: 0.9, b: 1.1, s: 0.3 }; } }
    if (row === 2) { if (f === 1) { P.leg.R = { t: 0.2, k: 0.9, s: 0.12 }; } if (f === 2) { P.leg.R = { t: 1.0, k: 0.3, s: 0.12, f: 0.6 }; P.lean = -0.12; L.push(['spark', { foot: 'R', dx: 4 }]); }
      if (f === 4) { P.leg.R = { t: 1.3, k: 2.0, s: 0.1 }; P.lean = -0.06; } if (f === 5) { P.leg.R = { t: 1.65, k: 0.15, s: 0.1, f: 0.5 }; P.lean = -0.3; L.push(['spark', { foot: 'R', dx: 6 }]); } if (f === 6) { P.leg.R = { t: 1.1, k: 1.8, s: 0.1 }; P.lean = -0.1; } }
    return { P: P, props: L }; }
    /* ---- amb (side, facing right) / ambv (rows 0-1 facing front striking down, 2-3 facing away striking up) ---- */
  function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function runP(P, ph) { var s = ph ? -1 : 1; P.lean = 0.3; P.leg.L = { t: 0.75 * s, k: s > 0 ? 0.55 : 1.4, s: 0.08 }; P.leg.R = { t: -0.65 * s, k: s > 0 ? 1.4 : 0.55, s: 0.08 };
    P.arm.L = { a: -0.7 * s, b: 1.5, s: 0.12 }; P.arm.R = { a: 0.75 * s, b: 1.5, s: 0.12 }; P.coat = { dz: -8, dx: 0, fl: 5, ph: 0.4, hy: 0 }; P.pony = 0.8; return P; }
  function lunge(P, d) { d = d == null ? 1 : d; P.leg.L = { t: 0.85 * d, k: 0.95 * d, s: 0.16 }; P.leg.R = { t: -0.55 * d, k: 0.12, s: 0.16, f: 0.2 * d }; return P; }
  function stance(P) { P.leg.L = { t: 0.22, k: 0.25, s: 0.18 }; P.leg.R = { t: -0.2, k: 0.2, s: 0.18 }; return P; }
  function kat(P, mid, dir) { handsTo(P, [mid[0] - 2.5, mid[1], mid[2]], [mid[0] + 2.5, mid[1] - 3, mid[2] - 1]); P.prop = 'katana'; P.kdir = nrm(dir); return P; }
  function ryoAmb(row, f) { var P = F.base(), L = [];
    if (f === 0) { runP(P, row); return { P: P, props: L }; }
    if (row === 0) { /* the front strike: wind-up, step, rising uppercut */
      if (f === 1) { stance(P); P.lean = 0.18; P.arm.L = { a: 0.9, b: 1.6, s: 0.2, s2: -0.2 }; P.arm.R = { a: -0.75, b: 1.7, s: 0.2 }; P.tilt = 0.05; }
      if (f === 2) { lunge(P, 0.6); P.lean = 0.28; P.arm.L = { a: 0.7, b: 1.7, s: 0.2, s2: -0.2 }; P.arm.R = { a: 0.15, b: 1.3, s: 0.15 }; }
      if (f >= 3) { lunge(P, f === 3 ? 1 : 0.9); P.lean = f === 3 ? 0.02 : 0.06; P.nod = -0.12; P.arm.L = { a: -0.4, b: 1.4, s: 0.2 }; P.arm.R = { a: 2.55, b: 0.55, s: 0.1 }; if (f === 3) L.push(['spark', { hand: 'R', dx: 2 }]); }
    } else { /* from behind: both fists up, the hammer down */
      if (f === 1 || f === 2) { stance(P); P.lean = f === 1 ? 0.0 : -0.1; P.nod = -0.1; var a = f === 1 ? 2.6 : 2.95; P.arm.L = { a: a, b: 0.6, s: 0.12 }; P.arm.R = { a: a, b: 0.6, s: 0.12 }; P.py = f === 2 ? 3 : 0; }
      if (f >= 3) { lunge(P, f === 3 ? 1 : 0.92); P.lean = f === 3 ? 0.42 : 0.36; P.nod = 0.1; P.arm.L = { a: 1.15, b: 0.35, s: 0.08 }; P.arm.R = { a: 1.2, b: 0.3, s: 0.08 }; if (f === 3) L.push(['spark', { hand: 'R', dx: 3 }]); }
    } return { P: P, props: L }; }
  function aoiAmb(row, f) { var P = F.base(), L = [];
    if (f === 0 || (row === 1 && f === 1)) { runP(P, row === 1 && f === 1 ? 0 : row); return { P: P, props: L }; }
    if (row === 0) { /* draw, thrust, rising cut */
      if (f === 1) { stance(P); P.lean = 0.2; P.arm.R = { ik: [-4, 12, 12], a: 0, b: 0, pole: [0.6, -0.3, -1] }; P.arm.L = { ik: [-6, 4, 2], a: 0, b: 0, pole: [-0.6, -0.3, -1] }; }
      if (f === 2) { lunge(P, 0.9); P.lean = 0.22; kat(P, [0, 30, 34], [0, 0.04, 1]); }
      if (f >= 3) { lunge(P, f === 3 ? 0.85 : 0.8); P.lean = 0.0; P.nod = -0.1; kat(P, [0, f === 3 ? 58 : 62, 22], [0, f === 3 ? 0.9 : 1, f === 3 ? 0.45 : 0.15]); }
    } else { /* from behind: overhead, then the chop */
      if (f === 2) { stance(P); P.lean = -0.08; P.nod = -0.12; kat(P, [0, 74, 2], [0, 0.55, -0.85]); P.py = 2; }
      if (f >= 3) { lunge(P, 1); P.lean = f === 3 ? 0.32 : 0.28; P.nod = 0.08; kat(P, [0, f === 3 ? 34 : 30, 30], [0, f === 3 ? -0.1 : -0.35, 1]); }
    } return { P: P, props: L }; }
  /* Aoi's Alley Cat sheet (Erik t1715u): her own copy of the ambush layout so the side ambush keeps its thrust; aoiGo plays row 0 f1 (the draw: low crouch,
   * blade held back = anticipation), row 0 f2 (the sweep: deep lunge, the back of the blade flat across his knees), row 0 f0 (the spin), row 1 f2 (the
   * hilt raised high = anticipation) and row 1 f4 (the hilt driven down onto his head = impact, held). Everything else = her ambush frames. */
  function opnA(row, f) { var P = F.base(), L = [];
    if (row === 0 && f === 1) { lunge(P, 0.62); P.lean = 0.34; P.nod = -0.12; kat(P, [-3, 22, -6], [0, -0.18, -1]); return { P: P, props: L }; }
    if (row === 0 && f === 2) { lunge(P, 1.1); P.py = 6; P.lean = 0.36; P.nod = -0.08; kat(P, [0, 22, 30], [0, -0.22, 1]); P.mouth = 'shout'; return { P: P, props: L }; }
    if (row === 1 && f === 2) { stance(P); P.lean = -0.1; P.nod = -0.14; kat(P, [0, 80, 4], [0, 0.45, -0.9]); P.py = 1; return { P: P, props: L }; }
    if (row === 1 && (f === 3 || f === 4)) { lunge(P, 0.85); P.lean = 0.3; P.nod = 0.1; kat(P, [0, 44, 24], [0, 0.62, -0.78]); P.mouth = 'shout'; return { P: P, props: L }; }
    return aoiAmb(row, f); }
  /* Alley Cat takedown sheet for Ryo (Erik t1708u / t1709u): replaces the runtime cut-and-stretch of ryo_amb (opnRyoSheet). Same layout (5 x 2 cells of 384 x 320):
   * row 0 = the map takedown: 0 set (low guard, rear fist cocked = the anticipation), 1 the grab (lead hand out on his shoulder, pulls him round), 2 long lead
   * straight, 3 the big stomach straight (rear hand drives through, lead hand pulled back to the chest; the fist sits on OPN.FIST), 4 the held follow-through;
   * row 1 = the Kamikaze finish straights: 0 guard, 1 lead straight, 2 rear cross, 3 long lead straight, 4 guard leaning in. */
  function opn(row, f, aR) { var P = F.base(), L = [];
    if (row === 1 && f !== 2 && f !== 4) return opn(0, f, aR); /* ryoGo plays ROW 1 of a painted sheet (tap = 1, turn / set = 0, the punch = 3): the wind-up, the grab and the big stomach straight live there too */
    var guard = function () { stance(P); P.leg.L = { t: 0.42, k: 0.5, s: 0.2 }; P.leg.R = { t: -0.34, k: 0.36, s: 0.2 }; P.lean = 0.2; P.nod = -0.12;
      P.arm.L = { a: 1.0, b: 1.35, s: 0.2, s2: -0.2 }; P.arm.R = { a: 0.35, b: 2.05, s: 0.24, s2: -0.4 }; };
    if (row === 0) {
      if (f === 0) { guard(); P.py = 3; P.leg.L.k = 0.62; P.leg.R.k = 0.5; P.lean = 0.02; P.turn = -0.22; P.arm.R = { a: -0.55, b: 1.95, s: 0.3, s2: -0.3 }; /* the wind-up: rear fist cocked back past the hip, shoulders turned away */ }
      if (f === 1) { guard(); P.lean = 0.26; P.arm.L = { a: 1.52, b: 0.28, s: 0.12 }; P.arm.R = { a: 0.2, b: 1.95, s: 0.24, s2: -0.4 }; P.leg.L = { t: 0.55, k: 0.55, s: 0.18 }; }
      if (f === 2) { lunge(P, 0.8); P.lean = 0.26; P.nod = -0.12; P.arm.L = { a: 1.48, b: 0.05, s: 0.1 }; P.arm.R = { a: 0.35, b: 2.0, s: 0.24, s2: -0.4 }; }
      if (f >= 3) { lunge(P, f === 3 ? 1 : 0.94); P.lean = f === 3 ? 0.14 : 0.1; P.nod = -0.1; /* head kept back so the bodies never overlap on the hit */ P.mouth = 'shout';
        P.arm.R = { a: aR || 1.35, b: f === 3 ? 0.04 : 0.16, s: 0.06 }; P.arm.L = { a: 0.45, b: 2.1, s: 0.24, s2: -0.4 }; P.turn = 0.12; }
    } else {
      guard();
      if (f === 1) { P.lean = 0.24; P.arm.L = { a: 1.5, b: 0.05, s: 0.1 }; }
      if (f === 2) { P.lean = 0.28; P.turn = 0.14; P.arm.R = { a: 1.45, b: 0.05, s: 0.08 }; P.arm.L = { a: 0.5, b: 2.0, s: 0.24, s2: -0.4 }; }
      if (f === 3) { lunge(P, 0.85); P.lean = 0.3; P.arm.L = { a: 1.5, b: 0.0, s: 0.1 }; }
      if (f === 4) { P.lean = 0.32; P.py = 2; }
    }
    return { P: P, props: L }; }
  function amb(who, row, f) { return who === 'aoi' ? aoiAmb(row, f) : ryoAmb(row, f); }
  function ambv(who, row, f) { var P = F.base(), L = [], up = row >= 2, back = row % 2 === 1; /* down rows face front, up rows face away */
    if (f === 0) { stance(P); P.arm.L = { a: 0.5, b: 1.6, s: 0.2, s2: -0.2 }; P.arm.R = { a: 0.5, b: 1.6, s: 0.2, s2: -0.2 }; P.leg.L.t = 0.35; P.leg.R.t = -0.3; return { P: P, props: L }; }
    if (who === 'aoi') {
      if (f === 1) { stance(P); P.arm.R = { ik: [-4, 12, 12], a: 0, b: 0, pole: [0.6, -0.3, -1] }; P.arm.L = { ik: [-6, 4, 2], a: 0, b: 0, pole: [-0.6, -0.3, -1] }; }
      if (f === 2) { stance(P); if (back) kat(P, [2, 76, 0], [0.2, 0.6, -0.75]); else kat(P, [8, 32, 18], [0.75, -0.25, 0.6]); }
      if (f >= 3) { if (up) { stance(P); P.nod = -0.15; kat(P, [3, f === 3 ? 72 : 76, 12], [0.15, 1, f === 3 ? 0.5 : 0.2]); }
        else { var S = squat(f === 3 ? 0.75 : 0.65); S.prop = 0; P = S; P.lean = 0.3; kat(P, [-2, 22, 26], back ? [-0.3, -0.8, 0.5] : [-0.85, -0.25, 0.45]); } }
      return { P: P, props: L }; }
    if (f === 1) { stance(P); if (back) { P.arm.L = { a: 2.7, b: 0.6, s: 0.15 }; P.arm.R = { a: 2.7, b: 0.6, s: 0.15 }; } else { P.arm.L = { a: 0.9, b: 1.6, s: 0.2, s2: -0.2 }; P.arm.R = { a: -0.5, b: 1.8, s: 0.25 }; } }
    if (f === 2) { stance(P); if (back) { P.arm.L = { a: 3.0, b: 0.5, s: 0.12 }; P.arm.R = { a: 3.0, b: 0.5, s: 0.12 }; P.py = 3; } else { P.arm.L = { a: 0.8, b: 1.6, s: 0.2, s2: -0.2 }; P.arm.R = { a: 2.4, b: 1.2, s: 0.3 }; } }
    if (f >= 3) { if (up) { stance(P); P.nod = -0.15; P.arm.R = { a: 3.0, b: 0.1, s: 0.15 }; P.arm.L = { a: 0.3, b: 1.6, s: 0.25, s2: -0.2 }; if (f === 3) L.push(['spark', { hand: 'R', dx: 0 }]); }
      else { P = squat(f === 3 ? 0.75 : 0.65); P.lean = 0.35; if (back) handsTo(P, [-3, 14, 26], [3, 14, 26]); else { handsTo(P, [-8, 30, 12], [4, 10, 28]); } if (f === 3) L.push(['spark', { hand: 'R', dx: 0 }]); } }
    return { P: P, props: L }; }
    /* ---- one-off stills: sit (bench / ground), midsit (chair), sitwrap (clinic, bandaged forearm), lie (prone, drawn upright then turned) ---- */
  function sit(who, kind) { var P = F.base(), L = [], A = 0;
    if (who === 'aoi') { var md = kind === 'midsit'; /* on the ground, knees up, turned three-quarter to her right (screen left), one hand out as she talks */
      A = md ? -0.6 : -0.75; P.leg.L = { t: 2.45, k: 1.6, s: 0.12, f: 0.5 }; P.leg.R = { t: md ? 2.4 : 2.25, k: md ? 1.65 : 1.45, s: 0.2, f: 0.5 }; P.lean = -0.3; P.st = [-16, 2, -44];
      if (md) handsTo(P, [-4, 26, 30], [4, 28, 30]); else { P.arm.R = { a: 0.9, b: 0.9, s: 0.25 }; P.arm.L = { a: -0.5, b: 0.3, s: 0.2 }; } P.nod = 0.05; P.tilt = -0.06; P.mouth = 'o'; return { P: P, A: A, props: L }; }
    /* on a bench / chair, facing front: thighs forward, shins down, one elbow out on the rest, the other hand on the belly */
    var h = kind === 'midsit' ? 1.42 : 1.5; P.leg.L = { t: h, k: h, s: 0.22 }; P.leg.R = { t: h, k: h, s: 0.22 }; P.lean = -0.08; P.pitch = 0.25; A = kind === 'midsit' ? 0.8 : 0.55; P.coat = { dz: 8, dx: 0, fl: 2, ph: 0, hy: 14 };
    if (who === 'aoi') { P.leg.L = { t: h, k: h, s: 0.08 }; P.leg.R = { t: h, k: h + 0.1, s: 0.06 }; handsTo(P, [3, 18, 16], [-3, 18, 16]); P.arm.R = { a: 0.9, b: 1.2, s: 0.3 }; P.mouth = 'o'; }
    else { if (kind === 'midsit') { handsTo(P, [1, 26, 12], [7, 6, 26]); P.turn = 0; P.fringeUp = 0.12; P.openEye = 1; /* t1713u: Erik's clear sideways head kept; the fringe lifted so the near eye and the angry brow show */ } else handsTo(P, [-6, 6, 28], [7, 6, 28]); }
    return { P: P, A: A, props: L }; }
  function sitwrap() { var P = P0(); handsTo(P, [-4, 30, 14], [2, 26, 13]); P.nod = 0.12; P.tilt = 0.05; return { P: P, A: 0.15, props: [['wrap', { n: 5 }]] }; }
  function lie(who) { var P = P0(); P.leg.L = { t: -0.1, k: 0.15, s: 0.04, f: -0.8 }; P.leg.R = { t: -0.05, k: 0.1, s: 0.04, f: -0.8 }; P.arm.L = { a: -0.08, b: 0.25, s: 0.06 }; P.arm.R = { a: -0.05, b: 0.3, s: 0.06 };
    P.nod = 0.0; P.pony = 1; P.coat = { dz: -2, dx: 0, fl: 0, ph: 0, hy: 0 }; return { P: P, A: Math.PI / 2, props: [] }; }
  root.RA2 = { opnA: opnA, opn: opn, sit: sit, sitwrap: sitwrap, lie: lie, amb: amb, ambv: ambv, P0: P0, squat: squat, handsTo: handsTo, pick: pick, pat: pat, cin: cin, cact: cact, gym: gym, guard: guard, props: props, prj: prj, PR: PR };
})(this);
