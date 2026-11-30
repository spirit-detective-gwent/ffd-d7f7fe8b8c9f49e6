/* OTS characters: Ryo and Aoi drawn by code from the solved rig (their current designs and outfits). */
(function (root) {
  'use strict';
  var Lb = root.OTS_LIB, add = Lb.add, sub = Lb.sub, mul = Lb.mul, dot = Lb.dot, nrm = Lb.nrm, P = Lb.P, INK = Lb.INK, PI = Math.PI;
  var capsule = Lb.capsule, ball = Lb.ball, blob = Lb.blob, line = Lb.line, poly2 = Lb.poly2, tri = Lb.tri, lwOf = Lb.lwOf, seed = Lb.seed;
  var RYO = { jacket: '#27365f', tee: '#7c1a20', pants: '#202027', shoe: '#e4e4ea', sole: '#9a9aa6', hair: '#15151b', hairHi: '#3c4668', skin: '#e9b48c', btn: '#d8b24a' };
  var AOI = { top: '#2e4b3e', skirt: '#2a463a', stripe: '#e8ecef', scarf: '#e8ecef', belt: '#5c3b22', boot: '#19191e', hair: '#121217', hairHi: '#33405a', skin: '#efc3a0',
    sheath: '#141416', wrap: '#2b2b31', tsuba: '#8c7b4e', blade: '#eefcff', edge: '#62e6ff' };
  /* which way the head faces on screen: rear / side / front */
  function headView(B, J) { var h = P(B, J.head), f = P(B, add(J.head, mul(J.hf, 0.12))), r = 0.105 * h.k * J.S;
    var dx = f.x - h.x, dy = f.y - h.y, side = Math.min(1, Math.hypot(dx, dy) / Math.max(1, 0.12 * h.k * J.S)), away = f.z > h.z; var dl = Math.hypot(dx, dy) || 1;
    return { h: h, r: r, d: [dx / dl, dy / dl], side: side, away: away }; }
  function spikes(g, cx, cy, r, a0, a1, n, lmin, lmax, sd, col, lw, flat) { var R = seed(sd), pts = [];
    for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, am = a + (a1 - a0) / n * 0.5, L = r * (lmin + (lmax - lmin) * R());
      pts.push([cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r * 0.96]); if (i < n) pts.push([cx + Math.cos(am) * (r + L), cy + Math.sin(am) * (r + L) * (flat || 1)]); }
    return pts; }
  function polyA(g, pts, fill, lw) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } }
  /* ---- Ryo's head: spiky black hair; from behind we see the hair, the near ear and a sliver of cheek ---- */
  function ryoHead(g, B, J, lw, C) {
    var v = headView(B, J), h = v.h, r = v.r, d = v.d, ang = Math.atan2(d[1], d[0]);
    if (v.away && v.side < 0.9) { /* rear three-quarter */
      g.beginPath(); g.arc(h.x, h.y, r, 0, 2 * PI); g.fillStyle = C.skin; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
      var ex = h.x + d[0] * r * 0.82, ey = h.y + r * 0.18; g.beginPath(); g.ellipse(ex, ey, r * 0.2, r * 0.3, 0, 0, 2 * PI); g.fillStyle = tri(C.skin).s; g.fill(); g.stroke();
      var cx = h.x - d[0] * r * 0.16 * v.side, cy = h.y - r * 0.08, fa = ang; /* hair covers everything but the face side */
      var pts = spikes(g, cx, cy, r * 1.02, fa + 0.75, fa + 2 * PI - 0.75, 12, 0.32, 0.62, 77, C.hair, lw);
      pts.push([cx + Math.cos(fa - 0.6) * r * 0.7, cy + Math.sin(fa - 0.6) * r * 0.62]); pts.push([cx + Math.cos(fa + 0.5) * r * 0.62, cy + Math.sin(fa + 0.5) * r * 0.75]);
      polyA(g, pts, C.hair, lw);
      g.strokeStyle = C.hairHi; g.lineWidth = Math.max(1.2, lw * 0.6); g.beginPath(); var R = seed(9);
      for (var i = 0; i < 5; i++) { var a = fa + 1.4 + i * 0.75, x0 = cx + Math.cos(a) * r * 0.35, y0 = cy + Math.sin(a) * r * 0.35; g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * r * (0.45 + R() * 0.2), y0 + Math.sin(a) * r * (0.45 + R() * 0.2)); } g.stroke();
      return; }
    /* side / front: profile face toward d */
    var fx = h.x + d[0] * r * 0.25 * v.side, fy = h.y;
    g.beginPath(); g.arc(h.x, h.y, r, 0, 2 * PI); g.fillStyle = C.skin; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
    if (v.side > 0.35) { var sx = d[0] > 0 ? 1 : -1; /* jaw + nose */
      polyA(g, [[h.x + sx * r * 0.55, h.y - r * 0.2], [h.x + sx * r * 1.12, h.y + r * 0.05], [h.x + sx * r * 0.9, h.y + r * 0.2], [h.x + sx * r * 0.95, h.y + r * 0.55], [h.x + sx * r * 0.45, h.y + r * 0.95], [h.x - sx * r * 0.1, h.y + r * 0.8]], C.skin, lw);
      line(g, { x: h.x + sx * r * 0.62, y: h.y - r * 0.1 }, { x: h.x + sx * r * 0.88, y: h.y - r * 0.14 }, INK, lw * 1.1); /* fierce eye */
      line(g, { x: h.x + sx * r * 0.52, y: h.y - r * 0.32 }, { x: h.x + sx * r * 0.92, y: h.y - r * 0.24 }, INK, lw * 1.3); /* brow */
      line(g, { x: h.x + sx * r * 0.7, y: h.y + r * 0.6 }, { x: h.x + sx * r * 0.92, y: h.y + r * 0.56 }, INK, lw * 0.8);
      var pts2 = spikes(g, h.x - sx * r * 0.12, h.y - r * 0.12, r * 1.0, sx > 0 ? PI * 0.62 : -PI * 0.38, sx > 0 ? PI * 1.95 : PI * 0.95, 10, 0.35, 0.7, 31, C.hair, lw);
      pts2.push([h.x + sx * r * 0.2, h.y + r * 0.05]); polyA(g, pts2, C.hair, lw); return; }
    var pts3 = spikes(g, h.x, h.y - r * 0.15, r * 1.0, PI * 0.9, PI * 2.1, 11, 0.3, 0.6, 51, C.hair, lw); polyA(g, pts3, C.hair, lw);
  }
  /* ---- Ryo: open navy gakuran (stand collar), dark red tee, black trousers, white sneakers ---- */
  function drawRyo(g, B, J, glow) {
    var C = RYO, parts = [], k0 = P(B, J.che).k, lw = lwOf(k0 * J.S);
    function z(p) { return P(B, p).z; }
    function cap(a, b, ra, rb, col, bias) { var A = P(B, a), Bb = P(B, b); parts.push({ z: (A.z + Bb.z) / 2 + (bias || 0), f: function () { capsule(g, A, Bb, ra * A.k * J.S, rb * Bb.k * J.S, col, lwOf(Math.min(A.k, Bb.k) * J.S)); } }); }
    function shoe(an, to, bias) { var A = P(B, an), T = P(B, to); parts.push({ z: (A.z + T.z) / 2 + (bias || 0), f: function () { capsule(g, A, T, 0.055 * A.k * J.S, 0.05 * T.k * J.S, C.shoe, lwOf(A.k * J.S)); line(g, { x: A.x, y: A.y + 0.03 * A.k }, { x: T.x, y: T.y + 0.03 * T.k }, C.sole, Math.max(1, 0.012 * A.k)); } }); }
    cap(J.hpL, J.knL, 0.078, 0.062, C.pants); cap(J.knL, J.anL, 0.062, 0.05, C.pants); shoe(J.anL, J.toL);
    cap(J.hpR, J.knR, 0.078, 0.062, C.pants); cap(J.knR, J.anR, 0.062, 0.05, C.pants); shoe(J.anR, J.toR);
    /* arms: sleeve, cuff, fist */
    function arm(sh, el, fi, side) { var wr = add(fi, mul(nrm(sub(el, fi)), 0.06));
      cap(sh, el, 0.066, 0.056, C.jacket, -0.01); cap(el, wr, 0.056, 0.05, C.jacket, -0.012);
      var F = P(B, fi), Wr = P(B, wr); parts.push({ z: F.z - 0.02, f: function () { var r = 0.074 * F.k * J.S, l2 = lwOf(F.k * J.S);
        if (glow && glow.side === side && glow.a > 0) fireGlow(g, F.x, F.y, r * 2.4, glow.a, glow.t);
        ball(g, F, r, C.skin, l2); /* knuckles toward / away from the lens */
        g.strokeStyle = tri(C.skin).s; g.lineWidth = Math.max(1, l2 * 0.55); g.beginPath(); var dx = F.x - Wr.x, dy = F.y - Wr.y, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
        for (var i = -1; i <= 1; i++) { var cx = F.x + nx * r * 0.42 * i + dx / dl * r * 0.35, cy = F.y + ny * r * 0.42 * i + dy / dl * r * 0.35; g.moveTo(cx - dx / dl * r * 0.25, cy - dy / dl * r * 0.25); g.lineTo(cx + dx / dl * r * 0.2, cy + dy / dl * r * 0.2); } g.stroke();
        capsule(g, Wr, { x: Wr.x + (F.x - Wr.x) * 0.25, y: Wr.y + (F.y - Wr.y) * 0.25 }, r * 0.95, r * 0.9, C.jacket, l2);
        g.fillStyle = C.btn; g.beginPath(); g.arc(Wr.x + nx * r * 0.5, Wr.y + ny * r * 0.5, Math.max(1.2, r * 0.13), 0, 2 * PI); g.fill(); } }); }
    var nearR = z(J.shR) < z(J.shL);
    arm(J.shL, J.elL, J.fiL, 'L'); arm(J.shR, J.elR, J.fiR, 'R');
    /* torso + collar + head as one group */
    var up = J.up, lc = J.lc, lh = J.lh, fc = J.fc, S = J.S;
    function W3(base, l, u, f) { return add(base, add(add(mul(lc, l * S), mul(up, u * S)), mul(fc, f * S))); }
    function H3(base, l, u, f) { return add(base, add(add(mul(lh, l * S), mul(up, u * S)), mul(J.fh, f * S))); }
    var tpts = [W3(J.shL, -0.05, 0.035, 0), W3(J.shR, 0.05, 0.035, 0), W3(J.shL, -0.05, 0, 0.08), W3(J.shR, 0.05, 0, 0.08), W3(J.shL, -0.05, 0, -0.09), W3(J.shR, 0.05, 0, -0.09),
      W3(J.che, -0.17, -0.2, 0.09), W3(J.che, 0.17, -0.2, 0.09), W3(J.che, -0.17, -0.2, -0.1), W3(J.che, 0.17, -0.2, -0.1),
      H3(J.pel, -0.17, -0.13, 0.1), H3(J.pel, 0.17, -0.13, 0.1), H3(J.pel, -0.17, -0.13, -0.1), H3(J.pel, 0.17, -0.13, -0.1)];
    var TP = tpts.map(function (p) { return P(B, p); }), tz = (z(J.che) + z(J.pel)) / 2;
    parts.push({ z: tz, f: function () {
      var farL = z(J.shL) > z(J.shR), spineT = P(B, W3(J.che, 0, 0.03, -0.1)), spineB = P(B, H3(J.pel, 0, -0.13, -0.1)), farE = P(B, W3(farL ? J.shL : J.shR, farL ? -0.12 : 0.12, -0.1, 0)), farH = P(B, H3(J.pel, farL ? -0.3 : 0.3, -0.15, 0));
      blob(g, TP, C.jacket, lw, function (T) { poly2(g, [spineT, farE, farH, spineB], T.s, 0);
        var lit = P(B, W3(farL ? J.shR : J.shL, farL ? 0.02 : -0.02, 0.02, -0.06)); g.strokeStyle = T.h; g.lineWidth = lw * 1.4; g.beginPath(); g.moveTo(lit.x, lit.y); var lb = P(B, W3(J.che, farL ? 0.15 : -0.15, -0.22, -0.1)); g.lineTo(lb.x, lb.y); g.stroke();
        /* back seam + hem band */
        line(g, spineT, spineB, 'rgba(10,12,30,.55)', Math.max(1, lw * 0.5));
        var h1 = P(B, H3(J.pel, -0.2, -0.08, -0.1)), h2 = P(B, H3(J.pel, 0.2, -0.08, -0.1)); line(g, h1, h2, 'rgba(10,12,30,.4)', Math.max(1, lw * 0.5));
        /* the open front shows the red tee at the far flank when he twists */
        var tee = [P(B, W3(J.che, farL ? -0.15 : 0.15, -0.12, 0.11)), P(B, W3(J.che, farL ? -0.12 : 0.12, -0.3, 0.12)), P(B, H3(J.pel, farL ? -0.12 : 0.12, -0.05, 0.12))]; poly2(g, tee, C.tee, 0);
      });
      /* neck + stand collar + head */
      var N0 = P(B, J.neck), Hd = P(B, J.head); capsule(g, N0, { x: lerpN(N0.x, Hd.x, 0.6), y: lerpN(N0.y, Hd.y, 0.6) }, 0.05 * N0.k * S, 0.045 * Hd.k * S, C.skin, lw);
      var c1 = P(B, W3(J.neck, -0.075, -0.01, -0.02)), c2 = P(B, W3(J.neck, 0.075, -0.01, -0.02)), c3 = P(B, W3(J.neck, 0, 0.0, -0.075)), c4 = P(B, W3(J.neck, 0, 0.045, -0.07)), c5 = P(B, W3(J.neck, -0.07, 0.04, -0.01)), c6 = P(B, W3(J.neck, 0.07, 0.04, -0.01));
      blob(g, [c1, c2, c3, c4, c5, c6], C.jacket, lw, null, 0.6);
      if (!root.OTS_SKIPHEAD) ryoHead(g, B, J, lw, C);
    } });
    parts.sort(function (a, b) { return b.z - a.z; }); parts.forEach(function (p) { p.f(); });
  }
  function lerpN(a, b, u) { return a + (b - a) * u; }
  /* fox-fire: a warm glow with flame tongues licking off the fist (orange #ff6a2a / #ffb040) */
  function fireGlow(g, x, y, r, a, t) { g.save(); g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,236,170,' + 0.9 * a + ')'); gr.addColorStop(0.35, 'rgba(255,150,50,' + 0.7 * a + ')'); gr.addColorStop(1, 'rgba(255,106,42,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
    g.save(); for (var i = 0; i < 6; i++) { var an = -PI / 2 + (i - 2.5) * 0.45 + Math.sin(t * 0.013 + i) * 0.15, L = r * (0.55 + 0.25 * Math.sin(t * 0.021 + i * 1.7)), bx = x + Math.cos(an) * r * 0.32, by = y + Math.sin(an) * r * 0.32, tx = x + Math.cos(an) * (r * 0.32 + L), ty = y + Math.sin(an) * (r * 0.32 + L);
      g.beginPath(); g.moveTo(bx - Math.sin(an) * r * 0.12, by + Math.cos(an) * r * 0.12); g.quadraticCurveTo(bx + Math.cos(an) * L * 0.6, by + Math.sin(an) * L * 0.6, tx, ty); g.quadraticCurveTo(bx + Math.cos(an) * L * 0.5, by + Math.sin(an) * L * 0.5, bx + Math.sin(an) * r * 0.12, by - Math.cos(an) * r * 0.12); g.closePath();
      g.globalAlpha = a; g.fillStyle = i % 2 ? '#ffb040' : '#ff6a2a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); } g.restore(); }
  /* ---- Aoi: dark green sailor uniform (square collar with white stripes), pleated skirt, brown belt, black boots, high ponytail, katana ---- */
  function aoiHead(g, B, J, lw, C, swing) {
    var v = headView(B, J), h = v.h, r = v.r, d = v.d, S = J.S;
    /* ponytail: tied high at the back of the head, hangs and swings */
    var back = mul(J.hf, -1), tie = add(J.head, add(mul(J.up, 0.085 * S), mul(back, 0.07 * S))), side = mul(J.lc, (swing || 0) * S);
    var p1 = add(tie, add(mul(back, 0.12 * S), mul(J.up, 0.03 * S))), p2 = add(tie, add(add(mul(back, 0.12 * S), mul(J.up, -0.22 * S)), mul(side, 0.5))), p3 = add(tie, add(add(mul(back, 0.07 * S), mul(J.up, -0.5 * S)), side));
    var T0 = P(B, tie), T1 = P(B, p1), T2 = P(B, p2), T3 = P(B, p3), w0 = 0.05 * T0.k * S;
    function tail() { g.beginPath(); g.moveTo(T0.x - w0, T0.y); g.bezierCurveTo(T1.x - w0, T1.y, T2.x - w0 * 0.8, T2.y, T3.x, T3.y); g.bezierCurveTo(T2.x + w0 * 0.9, T2.y, T1.x + w0 * 1.1, T1.y, T0.x + w0, T0.y); g.closePath();
      g.fillStyle = C.hair; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); g.strokeStyle = C.hairHi; g.lineWidth = Math.max(1, lw * 0.5); g.beginPath(); g.moveTo(T0.x, T0.y); g.bezierCurveTo(T1.x, T1.y, T2.x, T2.y, T3.x, T3.y); g.stroke(); }
    var front = !v.away && v.side < 0.8;
    if (!front) tail();
    g.beginPath(); g.arc(h.x, h.y, r * 0.95, 0, 2 * PI); g.fillStyle = C.skin; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
    if (v.away && v.side < 0.6) { /* rear: smooth hair cap, ear sliver */
      var ex = h.x + d[0] * r * 0.8, ey = h.y + r * 0.15; g.beginPath(); g.ellipse(ex, ey, r * 0.16, r * 0.24, 0, 0, 2 * PI); g.fillStyle = tri(C.skin).s; g.fill(); g.stroke();
      g.beginPath(); var a = Math.atan2(d[1], d[0]); g.arc(h.x - d[0] * r * 0.08, h.y - r * 0.05, r * 1.0, a + 0.6, a + 2 * PI - 0.6); g.quadraticCurveTo(h.x + d[0] * r * 0.4, h.y + r * 0.55, h.x - d[0] * r * 0.2, h.y + r * 0.85); g.closePath();
      g.fillStyle = C.hair; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
      g.strokeStyle = C.hairHi; g.lineWidth = Math.max(1, lw * 0.5); g.beginPath(); g.arc(h.x - d[0] * r * 0.1, h.y - r * 0.1, r * 0.7, a + 1.8, a + 3.4); g.stroke();
      ball(g, T0, w0 * 0.75, '#2a2a33', lw * 0.7); return; }
    if (front) { /* front: bangs, closed eyes (calm after the draw), small mouth, side locks */
      g.fillStyle = C.hair; g.beginPath(); g.arc(h.x, h.y - r * 0.05, r * 1.02, PI * 0.95, PI * 2.05); g.lineTo(h.x + r * 0.95, h.y + r * 0.9); g.lineTo(h.x + r * 0.7, h.y + r * 0.1);
      for (var i = 0; i <= 6; i++) { var bx = h.x + r * 0.7 - i * r * 0.233, by = h.y - r * (i % 2 ? 0.05 : 0.32); g.lineTo(bx, by); }
      g.lineTo(h.x - r * 0.95, h.y + r * 0.9); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
      g.strokeStyle = INK; g.lineWidth = lw * 1.1; g.beginPath(); g.moveTo(h.x - r * 0.55, h.y + r * 0.22); g.quadraticCurveTo(h.x - r * 0.35, h.y + r * 0.34, h.x - r * 0.15, h.y + r * 0.22);
      g.moveTo(h.x + r * 0.15, h.y + r * 0.22); g.quadraticCurveTo(h.x + r * 0.35, h.y + r * 0.34, h.x + r * 0.55, h.y + r * 0.22); g.stroke();
      g.lineWidth = Math.max(1, lw * 0.7); g.beginPath(); g.moveTo(h.x - r * 0.1, h.y + r * 0.62); g.lineTo(h.x + r * 0.1, h.y + r * 0.62); g.stroke(); return; }
    /* side */
    var sx = d[0] > 0 ? 1 : -1; polyA(g, [[h.x + sx * r * 0.5, h.y - r * 0.2], [h.x + sx * r * 1.05, h.y + r * 0.1], [h.x + sx * r * 0.85, h.y + r * 0.25], [h.x + sx * r * 0.85, h.y + r * 0.55], [h.x + sx * r * 0.4, h.y + r * 0.9]], C.skin, lw);
    line(g, { x: h.x + sx * r * 0.55, y: h.y + r * 0.05 }, { x: h.x + sx * r * 0.85, y: h.y + r * 0.02 }, INK, lw * 1.1);
    g.beginPath(); g.arc(h.x - sx * r * 0.1, h.y - r * 0.08, r * 1.0, sx > 0 ? PI * 0.55 : -PI * 0.45, sx > 0 ? PI * 2.0 : PI * 1.0); g.lineTo(h.x + sx * r * 0.6, h.y - r * 0.05); g.closePath(); g.fillStyle = C.hair; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
  }
  function drawAoi(g, B, J, opt) {
    opt = opt || {}; var C = AOI, parts = [], S = J.S, lw = lwOf(P(B, J.che).k * S);
    function z(p) { return P(B, p).z; }
    function cap(a, b, ra, rb, col, bias) { var A = P(B, a), Bb = P(B, b); parts.push({ z: (A.z + Bb.z) / 2 + (bias || 0), f: function () { capsule(g, A, Bb, ra * A.k * S, rb * Bb.k * S, col, lwOf(Math.min(A.k, Bb.k) * S)); } }); }
    function leg(hp, kn, an, to) { var mid = add(kn, mul(sub(an, kn), 0.08)); cap(hp, kn, 0.064, 0.05, C.skin); cap(kn, an, 0.052, 0.046, C.boot, -0.004);
      var K = P(B, add(kn, mul(sub(an, kn), 0.1))); parts.push({ z: K.z - 0.006, f: function () { g.beginPath(); g.ellipse(K.x, K.y, 0.058 * K.k * S, 0.026 * K.k * S, 0, 0, 2 * PI); g.fillStyle = tri(C.boot).h; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.8; g.stroke(); } });
      cap(an, to, 0.05, 0.045, C.boot, -0.002); }
    leg(J.hpL, J.knL, J.anL, J.toL); leg(J.hpR, J.knR, J.anR, J.toR);
    function arm(sh, el, fi, side) { var wr = add(fi, mul(nrm(sub(el, fi)), 0.05)); cap(sh, el, 0.052, 0.045, C.top, -0.01); cap(el, wr, 0.045, 0.04, C.top, -0.012);
      var F = P(B, fi), Wr = P(B, wr); parts.push({ z: F.z - 0.02, f: function () { var r = 0.045 * F.k * S; ball(g, F, r, C.skin, lwOf(F.k * S)); var dx = F.x - Wr.x, dy = F.y - Wr.y, dl = Math.hypot(dx, dy) || 1;
        line(g, { x: Wr.x - dy / dl * r, y: Wr.y + dx / dl * r }, { x: Wr.x + dy / dl * r, y: Wr.y - dx / dl * r }, C.stripe, Math.max(1.2, r * 0.25)); } }); }
    arm(J.shL, J.elL, J.fiL, 'L'); arm(J.shR, J.elR, J.fiR, 'R');
    var up = J.up, lc = J.lc, lh = J.lh, fc = J.fc;
    function W3(base, l, u, f) { return add(base, add(add(mul(lc, l * S), mul(up, u * S)), mul(fc, f * S))); }
    function H3(base, l, u, f) { return add(base, add(add(mul(lh, l * S), mul(up, u * S)), mul(J.fh, f * S))); }
    /* katana: scabbard at the left hip; hilt in hand or at the mouth; blade when drawn */
    var mouth = H3(J.pel, -0.15, 0.03, 0.12), sDir = nrm(add(add(mul(J.fh, -0.9), mul(up, -0.32)), mul(lh, -0.12))), sEnd = add(mouth, mul(sDir, 0.78 * S));
    var Mo = P(B, mouth), Se = P(B, sEnd); parts.push({ z: (Mo.z + Se.z) / 2 + 0.03, f: function () { capsule(g, Mo, Se, 0.022 * Mo.k * S, 0.018 * Se.k * S, C.sheath, lw); } });
    var drawn = opt.drawn, hand = drawn ? J.fiR : null, bd = J.bd || nrm(add(mul(J.fh, 0.8), mul(up, 0.3)));
    var hiltA = drawn ? add(hand, mul(bd, -0.09 * S)) : add(mouth, mul(sDir, -0.03)), hiltB = drawn ? add(hand, mul(bd, 0.07 * S)) : add(mouth, mul(nrm(add(mul(J.fh, 0.85), add(mul(up, 0.35), mul(lh, 0.25)))), 0.22 * S));
    var HA = P(B, hiltA), HB = P(B, hiltB); parts.push({ z: (HA.z + HB.z) / 2 - 0.01, f: function () { capsule(g, HA, HB, 0.02 * HA.k * S, 0.02 * HB.k * S, C.wrap, lw);
      var n = 4; g.fillStyle = '#d8d8e0'; for (var i = 1; i < n; i++) { var x = HA.x + (HB.x - HA.x) * i / n, y = HA.y + (HB.y - HA.y) * i / n; g.beginPath(); g.arc(x, y, Math.max(1, 0.007 * HA.k * S), 0, 2 * PI); g.fill(); }
      var ts = drawn ? HB : HA; g.beginPath(); g.ellipse(ts.x, ts.y, 0.035 * ts.k * S, 0.02 * ts.k * S, Math.atan2(HB.y - HA.y, HB.x - HA.x) + PI / 2, 0, 2 * PI); g.fillStyle = C.tsuba; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.8; g.stroke(); } });
    if (drawn) { var tip = add(hiltB, mul(bd, 0.74 * S)), bend = add(add(hiltB, mul(bd, 0.4 * S)), mul(up, 0.025 * S)); var A0 = P(B, hiltB), A1 = P(B, bend), A2 = P(B, tip);
      parts.push({ z: (A0.z + A2.z) / 2 - 0.005, f: function () { var w = Math.max(1.8, 0.014 * A0.k * S), dx = A2.x - A0.x, dy = A2.y - A0.y, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl * w, ny = dx / dl * w;
        g.beginPath(); g.moveTo(A0.x + nx, A0.y + ny); g.quadraticCurveTo(A1.x + nx, A1.y + ny, A2.x, A2.y); g.quadraticCurveTo(A1.x - nx, A1.y - ny, A0.x - nx, A0.y - ny); g.closePath(); g.fillStyle = C.blade; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(1.2, lw * 0.6); g.stroke();
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(98,230,255,.85)'; g.lineWidth = Math.max(1.5, w * 0.7); g.beginPath(); g.moveTo(A0.x - nx * 0.6, A0.y - ny * 0.6); g.quadraticCurveTo(A1.x - nx * 0.6, A1.y - ny * 0.6, A2.x, A2.y); g.stroke(); g.restore(); } }); }
    /* torso (sailor blouse), skirt, belt, collar, head */
    var tpts = [W3(J.shL, -0.04, 0.03, 0), W3(J.shR, 0.04, 0.03, 0), W3(J.shL, -0.04, 0, 0.07), W3(J.shR, 0.04, 0, 0.07), W3(J.shL, -0.04, 0, -0.07), W3(J.shR, 0.04, 0, -0.07),
      W3(J.che, -0.13, -0.22, 0.08), W3(J.che, 0.13, -0.22, 0.08), W3(J.che, -0.13, -0.22, -0.08), W3(J.che, 0.13, -0.22, -0.08), H3(J.pel, -0.12, 0.08, 0.08), H3(J.pel, 0.12, 0.08, 0.08), H3(J.pel, -0.12, 0.08, -0.08), H3(J.pel, 0.12, 0.08, -0.08)];
    var fl = opt.flare || 0, spts = [], hem = [], i; for (i = 0; i < 10; i++) { var a = i / 10 * 2 * PI, ca = Math.cos(a), sa = Math.sin(a);
      spts.push(H3(J.pel, ca * 0.13, 0.06, sa * 0.1)); var hp = H3(J.pel, ca * (0.22 + fl * 0.06), -0.24 + (sa < 0 ? fl * 0.06 : 0), sa * (0.18 + fl * 0.08)); spts.push(hp); hem.push(hp); }
    var TP = tpts.map(function (p) { return P(B, p); }), SP = spts.map(function (p) { return P(B, p); }), tz = (z(J.che) + z(J.pel)) / 2;
    var view = headView(B, J), front = !view.away && view.side < 0.8;
    parts.push({ z: tz + 0.012, f: function () { var farL = z(J.hpL) > z(J.hpR); blob(g, SP, C.skirt, lw, function (T) { var c = P(B, H3(J.pel, 0, 0.06, 0)), e1 = P(B, H3(J.pel, farL ? -0.4 : 0.4, -0.3, 0)), e2 = P(B, H3(J.pel, farL ? -0.4 : 0.4, 0.1, 0)); poly2(g, [c, e2, e1, P(B, H3(J.pel, 0, -0.3, 0))], T.s, 0);
        g.strokeStyle = 'rgba(10,20,15,.6)'; g.lineWidth = Math.max(1, lw * 0.5); g.beginPath(); for (var j = 0; j < 10; j++) { var aa = j / 10 * 2 * PI, top = P(B, H3(J.pel, Math.cos(aa) * 0.12, 0.05, Math.sin(aa) * 0.09)), bot = P(B, hem[j]); g.moveTo(top.x, top.y); g.lineTo(bot.x, bot.y); } g.stroke(); }); } });
    parts.push({ z: tz, f: function () { var farL = z(J.shL) > z(J.shR);
      blob(g, TP, C.top, lw, function (T) { poly2(g, [P(B, W3(J.che, 0, 0.03, front ? 0.1 : -0.1)), P(B, W3(farL ? J.shL : J.shR, farL ? -0.1 : 0.1, -0.05, 0)), P(B, H3(J.pel, farL ? -0.25 : 0.25, 0.05, 0)), P(B, H3(J.pel, 0, 0.05, front ? 0.1 : -0.1))], T.s, 0); });
      var b1 = P(B, H3(J.pel, -0.13, 0.07, front ? 0.09 : -0.09)), b2 = P(B, H3(J.pel, 0.13, 0.07, front ? 0.09 : -0.09)); capsule(g, b1, b2, 0.02 * b1.k * S, 0.02 * b2.k * S, C.belt, lw * 0.8);
      if (!front) { /* square sailor collar flap over the back, two white stripes */
        var q = [W3(J.neck, -0.08, -0.02, -0.03), W3(J.neck, 0.08, -0.02, -0.03), W3(J.che, 0.15, -0.19, -0.11), W3(J.che, -0.15, -0.19, -0.11)].map(function (p) { return P(B, p); }); poly2(g, q, C.top, lw);
        for (var s = 1; s <= 2; s++) { var u = 0.1 + s * 0.08, qq = [W3(J.neck, -0.08 + u * 0.4, -0.02 - u * 0.1, -0.03 - u * 0.05), W3(J.neck, 0.08 - u * 0.4, -0.02 - u * 0.1, -0.03 - u * 0.05), W3(J.che, 0.15 - u * 0.25, -0.19 + u * 0.3, -0.11), W3(J.che, -0.15 + u * 0.25, -0.19 + u * 0.3, -0.11)].map(function (p) { return P(B, p); });
          g.beginPath(); g.moveTo(qq[0].x, qq[0].y); g.lineTo(qq[3].x, qq[3].y); g.lineTo(qq[2].x, qq[2].y); g.lineTo(qq[1].x, qq[1].y); g.strokeStyle = C.stripe; g.lineWidth = Math.max(1.2, lw * 0.6); g.stroke(); } }
      else { var v1 = P(B, W3(J.neck, -0.08, -0.02, 0.05)), v2 = P(B, W3(J.neck, 0.08, -0.02, 0.05)), v3 = P(B, W3(J.che, 0, -0.17, 0.11)); poly2(g, [v1, v3, v2], tri(C.skin).b, lw);
        line(g, v1, v3, C.stripe, lw * 0.8); line(g, v2, v3, C.stripe, lw * 0.8); var kn = P(B, W3(J.che, 0, -0.17, 0.12)); poly2(g, [{ x: kn.x - 7, y: kn.y - 3 }, { x: kn.x + 7, y: kn.y - 3 }, { x: kn.x + 4, y: kn.y + 14 }, { x: kn.x - 4, y: kn.y + 14 }], C.scarf, lw * 0.7); }
      var N0 = P(B, J.neck), Hd = P(B, J.head); capsule(g, N0, { x: lerpN(N0.x, Hd.x, 0.5), y: lerpN(N0.y, Hd.y, 0.5) }, 0.038 * N0.k * S, 0.034 * Hd.k * S, C.skin, lw);
      aoiHead(g, B, J, lw, C, opt.swing || 0); } });
    parts.sort(function (a, b) { return b.z - a.z; }); parts.forEach(function (p) { p.f(); });
  }
  /* ---- the enemy: the existing front-facing battle figure as a billboard, with code-driven reactions ---- */
  var TINT = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function tinted(im, col) { var m = TINT && TINT.get(im); if (!m) { m = {}; TINT && TINT.set(im, m); } if (m[col]) return m[col];
    var c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height; var x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return (m[col] = c); }
  function drawEnemy(g, B, E, imgs) {
    var im = (E.hurt > 0.5 && imgs.hurt) ? imgs.hurt : imgs.fig; if (!im || !(im.naturalWidth || im.width)) return null;
    var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, Hm = E.h || 1.86;
    var base = [E.x, E.lift || 0, E.z + (E.back || 0)], F = P(B, base), T = P(B, add(base, [0, Hm, 0])), ph = Math.hypot(T.x - F.x, T.y - F.y) * (E.sq || 1), s = ph / ih;
    /* contact shadow */
    var G = P(B, [E.x, 0, E.z + (E.back || 0)]); g.save(); g.globalAlpha = 0.35 * clamp01(1 - (E.lift || 0) * 2); g.fillStyle = '#05040a'; g.beginPath(); g.ellipse(G.x, G.y, iw * s * 0.45, iw * s * 0.1, 0, 0, 2 * PI); g.fill(); g.restore();
    var src = E.sil ? tinted(im, '#140f1c') : im, neck = ih * (E.neck || 0.25);
    g.save(); g.translate(F.x, F.y + ih * s * 0.03); g.rotate((E.rot || 0) + Math.atan2(T.x - F.x, -(T.y - F.y))); g.scale(s * (E.flip ? -1 : 1), s);
    if (E.sil) { g.save(); g.translate(2.5 / s, 0); g.drawImage(tinted(im, E.rim || '#7fefff'), -iw / 2, -ih); g.restore(); }
    var snap = E.snap || 0;
    g.drawImage(src, 0, neck, iw, ih - neck, -iw / 2, -ih + neck, iw, ih - neck);
    g.save(); g.translate(0, -ih + neck); g.rotate(-snap * 0.32 * (E.snapDir || 1)); g.translate(snap * 4 * (E.snapDir || 1), -snap * ih * 0.035); g.scale(1, 1 - snap * 0.12);
    g.drawImage(src, 0, 0, iw, neck + 2, -iw / 2, -neck, iw, neck + 2); g.restore();
    if (E.white > 0) { g.globalAlpha = E.white; g.drawImage(tinted(im, '#ffffff'), -iw / 2, -ih); g.globalAlpha = 1; }
    if (E.red > 0) { g.globalAlpha = E.red; g.drawImage(tinted(im, '#ff3a3a'), -iw / 2, -ih); g.globalAlpha = 1; }
    g.restore();
    return { face: P(B, add(base, [0, Hm * 0.86, 0])), body: P(B, add(base, [0, Hm * 0.55, 0])), feet: F, s: s };
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  root.OTS_CH = { drawRyo: drawRyo, drawAoi: drawAoi, drawEnemy: drawEnemy, fireGlow: fireGlow, RYO: RYO, AOI: AOI, headView: headView };
})(typeof window !== 'undefined' ? window : this);
