/* tools/flipredraw/flip.js: Flip (Nails' lieutenant), painted from scratch by code. No source bitmaps.
 * A small 2.5D rig (3D joints, turned to the facing and projected orthographically) so one pose gives the
 * front / left / right / back views. Parts are depth-sorted capsules and panels with ink outlines and flat
 * 3-tone cel fills (base / +28% light / x0.62 shade, the FFF_YK rule). Baked once to world/n13flipR_*.webp
 * by bake.py; the game never runs this file. */
(function (root) {
  'use strict';
  var INK = '#1a1220', PI = Math.PI;
  function hx(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
  function rgb(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
  var TRI = {};
  function tri(c) { if (TRI[c]) return TRI[c]; var b = hx(c); return (TRI[c] = { b: c, h: rgb(b.map(function (v) { return v + (255 - v) * 0.28; })), s: rgb(b.map(function (v) { return v * 0.62; })) }); }
  var COL = { coat: '#ecebe4', coatIn: '#c9c3b4', trim: '#c9a23a', shirt: '#d9a43a', spot: '#4a2a12', pants: '#2a2838', shoe: '#d8d8dc', sole: '#77757c',
    skin: '#e8b48c', hair: '#f0cf5a', hairD: '#c99a2a', cuff: '#2a2838', belt: '#3a2a20', shade: '#2a2430', mouth: '#7a3a34' };
  /* ---------- rig ---------- */
  var S = { hipY: 92, hipX: 12, thigh: 47, shin: 44, foot: 19, torso: 62, shX: 30, uarm: 29, farm: 27, neck: 4, headR: 21 };
  function v3(x, y, z) { return [x, y, z]; }
  function addv(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sc(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  /* swing vector: angle a forward (toward +z) from straight down, lateral spread s (radians, +x) */
  function dn(a, s) { return [Math.sin(s || 0), -Math.cos(a) * Math.cos(s || 0), Math.sin(a) * Math.cos(s || 0)]; }
  function rotX(p, a, o) { var y = p[1] - o[1], z = p[2] - o[2], c = Math.cos(a), s = Math.sin(a); return [p[0], o[1] + y * c - z * s, o[2] + y * s + z * c]; }
  /* pose -> joints (y up from the ground, z forward = the way he faces) */
  function joints(P) {
    var J = {}, pel = v3(P.px || 0, S.hipY + (P.py || 0), P.pz || 0);
    J.pel = pel;
    ['L', 'R'].forEach(function (sd) { var sg = sd === 'L' ? -1 : 1, L = P.leg[sd];
      var hip = addv(pel, v3(sg * S.hipX, 0, 0)), knee = addv(hip, sc(dn(L.t, sg * (L.s || 0.04)), S.thigh)), ank = addv(knee, sc(dn(L.t - L.k, sg * (L.s || 0.04) * 0.5), S.shin));
      var fa = (L.f != null ? L.f : 0) + (L.t - L.k) * 0.25, toe = addv(ank, v3(0, -Math.sin(fa) * S.foot * 0.3, Math.cos(fa) * S.foot));
      J['hip' + sd] = hip; J['knee' + sd] = knee; J['ank' + sd] = ank; J['toe' + sd] = toe; });
    var lean = P.lean || 0, neckB = addv(pel, v3(0, S.torso, 0));
    var sh0 = addv(pel, v3(0, S.torso - 4, 0));
    J.chest = rotX(addv(pel, v3(0, S.torso * 0.62 + (P.breath || 0), 0)), lean, pel);
    J.neck = rotX(addv(neckB, v3(0, (P.breath || 0), 0)), lean, pel);
    J.head = rotX(addv(neckB, v3(0, S.neck + S.headR + (P.breath || 0), 1)), lean + (P.nod || 0), pel);
    J.headTilt = P.tilt || 0; J.headTurn = P.turn || 0;
    ['L', 'R'].forEach(function (sd) { var sg = sd === 'L' ? -1 : 1, A = P.arm[sd];
      var sh = rotX(addv(sh0, v3(sg * S.shX, (P.breath || 0) + (A.sy || 0), 0)), lean, pel);
      var el = addv(sh, sc(dn(A.a, sg * (A.s != null ? A.s : 0.12)), S.uarm)), wr = addv(el, sc(dn(A.a + A.b, sg * (A.s2 != null ? A.s2 : 0.02)), S.farm));
      J['sh' + sd] = sh; J['el' + sd] = el; J['wr' + sd] = wr; J['hand' + sd] = addv(wr, sc(dn(A.a + A.b + (A.w || 0.1), 0), 6)); });
    J.coat = P.coat || { dz: 0, dx: 0, fl: 0, ph: 0 };
    return J;
  }
  /* ---------- projection ---------- */
  function proj(ctx, p) { var A = ctx.A, c = Math.cos(A), s = Math.sin(A), x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c; return [ctx.cx + x * ctx.k, ctx.gy - p[1] * ctx.k, z]; }
  /* ---------- drawing helpers ---------- */
  function capsule(g, a, b, ra, rb) { /* tapered capsule between screen points a,b with radii */
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 0.001, nx = -dy / L, ny = dx / L, an = Math.atan2(dy, dx);
    g.beginPath(); g.moveTo(a[0] + nx * ra, a[1] + ny * ra); g.lineTo(b[0] + nx * rb, b[1] + ny * rb);
    g.arc(b[0], b[1], rb, an + PI / 2, an - PI / 2, true); g.lineTo(a[0] - nx * ra, a[1] - ny * ra); g.arc(a[0], a[1], ra, an - PI / 2, an + PI / 2, true); g.closePath(); }
  function fillInk(g, fill, lw) { g.fillStyle = fill; g.fill(); g.lineWidth = lw || 2; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
  function shadeSide(g, pathFn, col, dx) { g.save(); pathFn(); g.clip(); g.translate(dx, 0); pathFn(); g.fillStyle = col; g.globalCompositeOperation = 'source-atop'; g.restore();
    g.save(); pathFn(); g.clip(); g.beginPath(); g.rect(-9999, -9999, 19998, 19998); pathFn(); g.restore(); }
  /* cel limb: base fill, shade on the far-from-light side (light from upper left), ink */
  function limb(g, a, b, ra, rb, base) { var T = tri(base);
    capsule(g, a, b, ra, rb); g.fillStyle = T.b; g.fill();
    g.save(); capsule(g, a, b, ra, rb); g.clip(); capsule(g, [a[0] + ra * 0.95, a[1] + 1], [b[0] + rb * 0.95, b[1] + 1], ra, rb); g.fillStyle = T.s; g.fill();
    capsule(g, [a[0] - ra * 0.75, a[1]], [b[0] - rb * 0.75, b[1]], ra * 0.45, rb * 0.45); g.fillStyle = T.h; g.fill(); g.restore();
    capsule(g, a, b, ra, rb); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
  function poly(g, pts) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
  function hull(P) { P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = []; P.forEach(function (p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    up.pop(); lo.pop(); return lo.concat(up); }
  function rnd(seed) { var v = seed >>> 0 || 1; return function () { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; }
  function leopard(g, x0, y0, w, h, k, seed) { var r = rnd(seed || 7); for (var i = 0; i < 26; i++) { var x = x0 + r() * w, y = y0 + r() * h, s = (1.6 + r() * 1.4) * k;
      g.beginPath(); g.ellipse(x, y, s * 1.25, s, r() * 3, 0, 7); g.fillStyle = COL.spot; g.fill(); g.beginPath(); g.ellipse(x, y, s * 0.55, s * 0.4, 0, 0, 7); g.fillStyle = '#b07a22'; g.fill(); } }
  function medallion(g, x, y, r, sq) { /* the gold medallion mark on the coat: ring, inner disc, a tick (sq = horizontal squash for the turn) */
    g.save(); g.translate(x, y); g.scale(Math.max(0.15, sq), 1);
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = COL.trim; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#6a4a10'; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.62, 0, 7); g.fillStyle = '#f2d77a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, -r * 0.45); g.lineTo(0, r * 0.45); g.moveTo(-r * 0.32, -r * 0.1); g.lineTo(r * 0.32, -r * 0.1); g.lineWidth = 1.3; g.strokeStyle = '#6a4a10'; g.stroke(); g.restore(); }
  /* ---------- the figure ---------- */
  function paint(g, P, o) { /* o: {A: facing angle, cx, gy, k} */
    var J = joints(P), ctx = { A: o.A, cx: o.cx, gy: o.gy, k: o.k || 1 }, pr = function (p) { return proj(ctx, p); }, k = ctx.k;
    var parts = [];
    function add(z, fn) { parts.push({ z: z, fn: fn }); }
    var fz = Math.cos(o.A), sz = Math.sin(o.A); /* how much he faces the viewer / the screen right */
    /* legs */
    ['L', 'R'].forEach(function (sd) {
      var hip = pr(J['hip' + sd]), kn = pr(J['knee' + sd]), an = pr(J['ank' + sd]), to = pr(J['toe' + sd]);
      add(-5 + ((hip[2] + kn[2] + an[2]) / 3) * 0.1, function () { /* legs sit inside the coat volume: behind every outer panel, ahead of the lining */
        limb(g, hip, kn, 13.5 * k, 12 * k, COL.pants); limb(g, kn, an, 12 * k, 9.5 * k, COL.pants);
        /* bontan crease */ g.beginPath(); g.moveTo((hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2 + 3); g.lineTo((kn[0] + an[0]) / 2, (kn[1] + an[1]) / 2); g.lineWidth = 1; g.strokeStyle = 'rgba(10,8,20,.55)'; g.stroke();
        /* shoe */ var ht = [an[0], an[1] + 3 * k];
        capsule(g, ht, [to[0], to[1] + 3 * k], 6.6 * k, 6 * k); fillInk(g, COL.shoe, 1.8);
        g.beginPath(); g.moveTo(ht[0] - 4 * k, ht[1] + 4 * k); g.lineTo(to[0] + 4 * k * Math.sign(to[0] - ht[0] || 1), to[1] + 4.5 * k); g.lineWidth = 2; g.strokeStyle = COL.sole; g.stroke();
      });
    });
    /* coat: a draped cone of panels from a shoulder ring to a flared hem ring, open at the front */
    var C = J.coat, shY = (J.shL[1] + J.shR[1]) / 2, hemY = Math.max(6, J.pel[1] - 62 + (C.hy || 0)), PX = J.pel[0], N = 16, top = [], bot = [], mid = [];
    var shZ = (J.shL[2] + J.shR[2]) / 2;
    for (var i = 0; i <= N; i++) { var th = PI * 0.13 + (PI * 2 - PI * 0.26) * i / N; /* th = 0 is the front (+z); the gap is -23..23 deg */
      var sx = Math.sin(th), cz = Math.cos(th);
      var rT = 34 + 4 * Math.abs(sx), rM = 39, rB = 58 + (C.fl || 0) * (0.6 + 0.4 * Math.abs(sx)) + 3.5 * Math.sin(th * 4 + (C.ph || 0) * 1.5);
      var tp = [PX + sx * rT * 1.0, shY + 2 - 3 * Math.abs(sx), shZ + cz * 16 - 1], md = [PX + sx * rM + (C.dx || 0) * 0.3, (shY + hemY) * 0.5 + 8, cz * 20 + (C.dz || 0) * 0.35], bt = [PX + sx * rB + (C.dx || 0), hemY + 3 * Math.sin(th * 2 + (C.ph || 0)) * (C.fl ? 1 : 0.4), cz * 28 + (C.dz || 0) * (0.7 + 0.3 * (1 - cz))];
      top.push(tp); mid.push(md); bot.push(bt); }
    (function () { var pts = top.concat(mid, bot).map(pr).map(function (p) { return [p[0], p[1]]; }); var H = hull(pts);
      add(-200, function () { poly(g, H); g.lineWidth = 4.2 * k; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = tri(COL.coatIn).s; g.fill(); }); })();
    for (var q = 0; q < N; q++) (function (q) {
      var a = pr(top[q]), b = pr(top[q + 1]), m1 = pr(mid[q]), m2 = pr(mid[q + 1]), c = pr(bot[q + 1]), d = pr(bot[q]);
      var nz = (a[2] + b[2] + c[2] + d[2]) / 4, th = PI * 0.13 + (PI * 2 - PI * 0.26) * (q + 0.5) / N;
      var nx = Math.sin(th) * Math.cos(o.A) - Math.cos(th) * Math.sin(o.A) * -1; /* screen-facing normal x for the light */
      var front = Math.cos(th) * Math.cos(o.A) - Math.sin(th) * Math.sin(o.A); /* panel normal toward viewer */
      var inside = front < -0.05; /* we see the lining through the open front */
      add(nz + (inside ? -30 : 0), function () {
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.quadraticCurveTo(m2[0], m2[1], c[0], c[1]); g.lineTo(d[0], d[1]); g.quadraticCurveTo(m1[0], m1[1], a[0], a[1]); g.closePath();
        var T = tri(inside ? COL.coatIn : COL.coat), lx = Math.sin(th - o.A + 0.0);
        var fc = inside ? T.s : (lx < -0.45 ? T.h : lx > 0.8 ? T.s : T.b); g.fillStyle = fc; g.fill(); g.lineWidth = 1.2; g.strokeStyle = fc; g.stroke();
        /* gold edge on the two front edges and the hem */
        g.lineWidth = 1.6 * k; g.strokeStyle = COL.trim;
        if (q === 0) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m1[0], m1[1], d[0], d[1]); g.lineWidth = 3.4 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.7 * k; g.strokeStyle = COL.trim; g.stroke(); }
        if (q === N - 1) { g.beginPath(); g.moveTo(b[0], b[1]); g.quadraticCurveTo(m2[0], m2[1], c[0], c[1]); g.lineWidth = 3.4 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.7 * k; g.strokeStyle = COL.trim; g.stroke(); }
        if (!inside) { g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.lineWidth = 2 * k; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(c[0], c[1] - 2.5 * k); g.lineTo(d[0], d[1] - 2.5 * k); g.lineWidth = 1.4 * k; g.strokeStyle = COL.trim; g.stroke(); }
        /* medallion marks: one low on each front panel, the big one across the back */
        if (!inside && (q === 1 || q === N - 2) && front > 0.15) medallion(g, (m1[0] + m2[0] + c[0] + d[0]) / 4, (m1[1] + c[1]) / 2 + 8 * k, 4.2 * k, front);
        
        if (!inside && front > 0.1) { g.beginPath(); g.moveTo((m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2 - 6 * k); g.lineTo((c[0] + d[0]) / 2 + 1, (c[1] + d[1]) / 2 - 4 * k); g.lineWidth = 1.3 * k; g.strokeStyle = (q % 2) ? 'rgba(60,50,70,.45)' : 'rgba(255,255,255,.55)'; g.stroke(); } /* drape folds, alternating crease and highlight */
      });
    })(q);
    (function () { var bp = pr([PX, shY - 26, -17 + (C.dz || 0) * 0.2]), bf = -Math.cos(o.A); if (bf > 0.25) add(bp[2] + 1, function () { medallion(g, bp[0], bp[1], 10 * k, bf); }); })();
    /* torso under the coat: leopard shirt, belt (only reads through the open front) */
    var ch = pr(J.chest), nk = pr(J.neck), pl = pr(J.pel), shL = pr(J.shL), shR = pr(J.shR);
    add(Math.min(shL[2], shR[2]) * 0.2 + (fz > 0 ? 3 : -40), function () {
      var w = 19 * k * Math.max(0.55, Math.abs(fz)) , cx = (shL[0] + shR[0]) / 2;
      poly(g, [[cx - w, nk[1] + 4 * k], [cx + w, nk[1] + 4 * k], [pl[0] + w * 0.85, pl[1] + 2 * k], [pl[0] - w * 0.85, pl[1] + 2 * k]]); g.fillStyle = COL.shirt; g.fill();
      g.save(); g.clip(); leopard(g, cx - w, nk[1], w * 2, pl[1] - nk[1] + 4, k, 11); g.restore();
      poly(g, [[cx - w, nk[1] + 4 * k], [cx + w, nk[1] + 4 * k], [pl[0] + w * 0.85, pl[1] + 2 * k], [pl[0] - w * 0.85, pl[1] + 2 * k]]); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
      /* open collar V */ g.beginPath(); g.moveTo(cx - 5 * k, nk[1] + 4 * k); g.lineTo(cx, nk[1] + 12 * k); g.lineTo(cx + 5 * k, nk[1] + 4 * k); g.fillStyle = COL.skin; g.fill(); g.stroke();
      /* gold chain (as in his portrait) */ g.beginPath(); g.moveTo(cx - 7 * k, nk[1] + 5 * k); g.quadraticCurveTo(cx, nk[1] + 19 * k, cx + 7 * k, nk[1] + 5 * k); g.lineWidth = 1.8 * k; g.strokeStyle = '#f2c94a'; g.stroke();
      g.fillStyle = COL.belt; g.fillRect(pl[0] - w * 0.85, pl[1] - 1 * k, w * 1.7, 4 * k); g.fillStyle = COL.trim; g.fillRect(pl[0] - 2 * k, pl[1] - 1 * k, 4 * k, 4 * k);
    });
    /* arms: white sleeves, dark cuff, real hands */
    ['L', 'R'].forEach(function (sd) {
      var sh = pr(J['sh' + sd]), el = pr(J['el' + sd]), wr = pr(J['wr' + sd]), hd = pr(J['hand' + sd]);
      var z = (sh[2] + el[2] + wr[2]) / 3 + 22; /* sleeves ride over the coat body on the near side */
      add(z, function () {
        limb(g, sh, el, 13 * k, 12 * k, COL.coat); limb(g, el, wr, 12 * k, 11.5 * k, COL.coat);
        capsule(g, [wr[0] + (el[0] - wr[0]) * 0.16, wr[1] + (el[1] - wr[1]) * 0.16], wr, 11.4 * k, 11 * k); fillInk(g, COL.cuff, 1.6);
        /* hand: a fist with knuckle line and thumb */
        var T = tri(COL.skin), ang = Math.atan2(hd[1] - wr[1], hd[0] - wr[0]);
        g.save(); g.translate(hd[0], hd[1]); g.rotate(ang - PI / 2);
        g.scale(1.35, 1.35); g.beginPath(); g.ellipse(0, 0, 4.6 * k, 5.4 * k, 0, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.ellipse(1.4 * k, 1 * k, 2.4 * k, 3.4 * k, 0, 0, 7); g.fillStyle = T.s; g.fill();
        g.beginPath(); g.moveTo(-3.6 * k, 2.4 * k); g.lineTo(3.4 * k, 2.4 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(60,20,20,.7)'; g.stroke();
        g.beginPath(); g.ellipse(-3.6 * k, -1 * k, 1.7 * k, 2.8 * k, 0.4, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke();
        g.restore();
      });
    });
    /* collar: the coat's stand collar behind the neck */
    add(-8 + (fz < 0 ? 50 : 0), function () { var cx = (shL[0] + shR[0]) / 2; capsule(g, [cx - 13 * k * Math.abs(fz) - 4 * k, nk[1] + 3 * k], [cx + 13 * k * Math.abs(fz) + 4 * k, nk[1] + 3 * k], 4 * k, 4 * k); fillInk(g, fz < 0 ? tri(COL.coat).b : tri(COL.coat).s, 1.6); });
    /* neck + head */
    var hd = pr(J.head);
    add(hd[2] + 20, function () { head(g, hd, nk, o.A + (J.headTurn || 0), k, J.headTilt, P); });
    parts.sort(function (a, b) { return a.z - b.z; }).forEach(function (p) { p.fn(); });
    return J;
  }
  function head(g, hd, nk, A, k, tilt, P) {
    var fz = Math.cos(A), sx = Math.sin(A), R = S.headR * k, x = hd[0], y = hd[1];
    var T = tri(COL.skin), H = tri(COL.hair);
    capsule(g, [nk[0], nk[1] + 2 * k], [x, y + R * 0.6], 5.2 * k, 5.2 * k); fillInk(g, T.s, 1.6);
    g.save(); g.translate(x, y); g.rotate(tilt || 0);
    /* back hair (short, swept back on the sides) */
    if (fz < 0.2) { g.beginPath(); g.ellipse(-sx * 2 * k, -2 * k, R * 1.02, R * 1.05, 0, 0, 7); fillInk(g, H.s, 1.8); }
    /* skull/face */
    g.beginPath(); g.ellipse(0, 0, R * (0.86 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); fillInk(g, T.b, 2);
    /* jaw shade on the turned-away side */
    g.save(); g.beginPath(); g.ellipse(0, 0, R * (0.86 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); g.clip();
    g.beginPath(); g.ellipse(R * 0.75 + sx * 3 * k, R * 0.2, R * 0.55, R * 1.2, 0, 0, 7); g.fillStyle = T.s; g.fill(); g.restore();
    if (fz > -0.25) { /* face: brows, eyes, nose, smirk; slides with the turn */
      var fx = sx * R * 0.55, sq = Math.max(0.3, Math.abs(fz)), ex = 5.6 * k * sq;
      [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return;
        var cx = fx + e * ex, cy = -1 * k;
        g.beginPath(); g.moveTo(cx - 3.6 * k * sq * e * -1, cy - 4.6 * k); g.lineTo(cx + 3.4 * k * sq * e, cy - 3.2 * k - (e > 0 ? 0.6 : 0) * k); g.lineWidth = 2.2 * k; g.strokeStyle = '#5a3a14'; g.stroke(); /* sharp brows */
        g.beginPath(); g.ellipse(cx, cy, 3 * k * sq, 2 * k, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.arc(cx + sx * 0.9 * k, cy + 0.2 * k, 1.5 * k, 0, 7); g.fillStyle = '#2a1a10'; g.fill();
        g.beginPath(); g.moveTo(cx - 2.8 * k * sq, cy - 1.6 * k); g.lineTo(cx + 2.8 * k * sq, cy - 1.8 * k); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); });
      /* tinted shades: a dark-amber bar lens per eye on a thin gold bridge */
      [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return; var cx = fx + e * ex;
        g.beginPath(); g.moveTo(cx - 4 * k * sq, -2.8 * k); g.lineTo(cx + 4 * k * sq, -2.8 * k); g.lineTo(cx + 3.4 * k * sq, 1.4 * k); g.lineTo(cx - 3.4 * k * sq, 1.4 * k); g.closePath();
        g.fillStyle = 'rgba(70,30,20,.82)'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(cx - 2.6 * k * sq, -2 * k); g.lineTo(cx - 0.6 * k * sq, -2 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(255,220,170,.8)'; g.stroke(); });
      if (fz > 0.35) { g.beginPath(); g.moveTo(fx - ex + 4 * k * sq, -2 * k); g.lineTo(fx + ex - 4 * k * sq, -2 * k); g.lineWidth = 1.2; g.strokeStyle = COL.trim; g.stroke(); }
      g.beginPath(); g.moveTo(fx + sx * 2 * k, 1 * k); g.lineTo(fx + sx * 3.4 * k + 0.6 * k, 4.6 * k); g.lineTo(fx + sx * 1 * k, 5 * k); g.lineWidth = 1.2; g.strokeStyle = 'rgba(90,40,30,.8)'; g.stroke();
      var mo = P && P.mouth || 'smirk';
      g.beginPath(); if (mo === 'pain') { g.ellipse(fx, 8.6 * k, 2.6 * k * sq, 1.8 * k, 0, 0, 7); g.fillStyle = COL.mouth; g.fill(); }
      else { g.moveTo(fx - 3 * k * sq, 8.4 * k); g.quadraticCurveTo(fx, 9.4 * k, fx + 3.4 * k * sq, 7.2 * k); g.lineWidth = 1.5; g.strokeStyle = COL.mouth; g.stroke(); }
      /* ear on the side */
      if (Math.abs(sx) > 0.3) { g.beginPath(); g.ellipse(-sx * R * 0.55, 1 * k, 2.4 * k, 3.6 * k, 0, 0, 7); fillInk(g, T.b, 1.3); }
    } else { g.beginPath(); g.ellipse(0, -1 * k, R * 0.9, R * 0.95, 0, 0, 7); fillInk(g, H.b, 1.8); } /* back of the head */
    /* hair: a slicked-back cap over the skull, short sideburns, and the pompadour roll rising off the brow and leaning
     * forward. Sensible size: the roll is about 0.55 of a head tall, never wider than the head. */
    var fwd = sx, back = -fwd;
    g.save(); g.beginPath(); g.ellipse(0, 0, R * (0.88 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); g.clip();
    g.beginPath();
    if (fz > -0.25) { g.moveTo(-R * 1.2, R * 0.05 + (fwd > 0.3 ? -R * 0.5 : 0)); g.lineTo(-R * 1.2, -R * 1.3); g.lineTo(R * 1.2, -R * 1.3); g.lineTo(R * 1.2, R * 0.05 + (fwd < -0.3 ? -R * 0.5 : 0));
      g.quadraticCurveTo(fwd * R * 0.4, -R * 0.62, -R * 1.2, R * 0.05 + (fwd > 0.3 ? -R * 0.5 : 0)); }
    else { g.rect(-R * 1.2, -R * 1.3, R * 2.4, R * 1.9); }
    g.fillStyle = H.b; g.fill();
    if (Math.abs(sx) > 0.3 && fz > -0.25) { g.beginPath(); g.moveTo(back * R * 0.05, -R * 1.2); g.quadraticCurveTo(back * R * 0.2, R * 0.1, back * R * 0.35, R * 0.55); g.lineTo(back * R * 1.3, R * 0.55); g.lineTo(back * R * 1.3, -R * 1.2); g.closePath(); g.fill(); }
    /* comb lines swept back */ g.lineWidth = 1; g.strokeStyle = COL.hairD;
    for (var hl = -2; hl <= 2; hl++) { g.beginPath(); g.moveTo(hl * R * 0.3 + fwd * R * 0.3, -R * 0.7); g.quadraticCurveTo(hl * R * 0.32 + back * R * 0.4, -R * 0.35, hl * R * 0.36 + back * R * 0.7, R * 0.1); g.stroke(); }
    g.restore();
    g.beginPath(); g.ellipse(0, 0, R * (0.88 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    /* the roll */
    var rx = R * (0.94 + 0.16 * Math.abs(fwd)), ry = R * 0.6, pcx = fwd * R * 0.4, pcy = -R * 1.16;
    g.beginPath(); g.ellipse(pcx, pcy, rx, ry, fwd * 0.18, 0, 7); g.fillStyle = H.b; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    g.save(); g.beginPath(); g.ellipse(pcx, pcy, rx, ry, fwd * 0.18, 0, 7); g.clip();
    g.beginPath(); g.ellipse(pcx + R * 0.25, pcy + ry * 0.55, rx * 0.95, ry * 0.5, 0, 0, 7); g.fillStyle = H.s; g.fill();
    g.beginPath(); g.ellipse(pcx - rx * 0.3, pcy - ry * 0.45, rx * 0.45, ry * 0.25, -0.2, 0, 7); g.fillStyle = H.h; g.fill(); g.restore();
    /* the neck of the quiff: hair rising from the brow into the roll */
    g.beginPath(); g.moveTo(-R * 0.62, -R * 0.62); g.quadraticCurveTo(pcx - rx * 0.9, pcy + ry * 0.2, pcx - rx * 0.5, pcy + ry * 0.75); g.lineTo(pcx + rx * 0.5, pcy + ry * 0.75); g.quadraticCurveTo(pcx + rx * 0.9, pcy + ry * 0.2, R * 0.62, -R * 0.62); g.closePath(); g.fillStyle = H.b; g.fill();
    g.beginPath(); g.ellipse(pcx, pcy, rx, ry, fwd * 0.18, 0, 7); g.fillStyle = H.b; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    var cfx = pcx + fwd * rx * 0.85 + (Math.abs(fwd) < 0.3 ? rx * 0.2 : 0); /* the curl at the front tip */
    g.beginPath(); g.moveTo(cfx - 3 * k, pcy + ry * 0.4); g.quadraticCurveTo(cfx + 6 * k * (fwd >= 0 ? 1 : -1), pcy + ry * 0.7, cfx + 2 * k * (fwd >= 0 ? 1 : -1), pcy + ry * 1.15); g.lineWidth = 2.4 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.4 * k; g.strokeStyle = H.b; g.stroke();
    if (fz > -0.25) { g.beginPath(); g.moveTo(pcx - rx * 0.6, pcy + ry * 0.1); g.quadraticCurveTo(pcx + fwd * R * 0.2, pcy - ry * 0.7, pcx + rx * 0.6, pcy + ry * 0.05); g.lineWidth = 1.1; g.strokeStyle = COL.hairD; g.stroke(); }
    g.restore();
  }
  /* ---------- poses ---------- */
  function base() { return { leg: { L: { t: 0, k: 0.08 }, R: { t: 0, k: 0.08 } }, arm: { L: { a: 0.05, b: 0.25 }, R: { a: 0.05, b: 0.25 } }, lean: 0.02, coat: { dz: 0, dx: 0, fl: 0, ph: 0 } }; }
  function walkPose(i, n, run) {
    var p = i / n * PI * 2, P = base(), A = run ? 0.72 : 0.44, K = run ? 1.25 : 0.78;
    function lg(ph) { var t = A * Math.sin(ph), kk = 0.12 + K * Math.pow(Math.max(0, Math.cos(ph)), 1.5) + (run ? 0.25 : 0); return { t: t + (run ? 0.1 : 0), k: kk, f: Math.max(0, -Math.sin(ph)) * 0.0 }; }
    P.leg.L = lg(p); P.leg.R = lg(p + PI);
    var sw = run ? 0.95 : 0.5;
    P.arm.L = { a: -sw * Math.sin(p) * 0.9 + (run ? 0.2 : 0), b: (run ? 1.35 : 0.32) + 0.2 * Math.max(0, -Math.sin(p)), s: 0.14 };
    P.arm.R = { a: sw * Math.sin(p) * 0.9 + (run ? 0.2 : 0), b: (run ? 1.35 : 0.32) + 0.2 * Math.max(0, Math.sin(p)), s: 0.14 };
    P.lean = run ? 0.16 : 0.04; P.turn = 0;
    P.coat = { dz: run ? -18 : -7, dx: (run ? 8 : 6) * Math.sin(p), fl: (run ? 9 : 4) + (run ? 4 : 3) * Math.cos(2 * p), ph: p, hy: run ? 6 : 0 };
    P.px = (run ? 1.6 : 1) * Math.sin(p) * 0.8; /* weight shift over the planted foot */
    return P;
  }
  function idlePose(i) { var P = base(), b = [0, 1, 2, 1][i];
    P.leg.L = { t: -0.05, k: 0.1, s: 0.12 }; P.leg.R = { t: 0.08, k: 0.14, s: 0.1 };
    P.arm.L = { a: 0.1, b: 0.25, s: 0.75, s2: -0.95 }; P.arm.R = { a: 0.1, b: 0.25, s: 0.75, s2: -0.95 }; /* fists on his hips (the old silhouette), weight on the left foot */
    P.breath = b * 0.8; P.tilt = -0.05; P.coat = { dz: 0, dx: 0, fl: 1 + b * 0.3, ph: b * 0.4 }; P.px = -1.5; return P; }
  function hurtPose(i) { var P = base(), u = [0.6, 1, 0.75, 0.35][i];
    P.lean = -0.3 * u; P.nod = -0.25 * u; P.tilt = 0.2 * u; P.mouth = 'pain';
    P.leg.L = { t: -0.35 * u, k: 0.3 * u + 0.1, s: 0.08 }; P.leg.R = { t: 0.25 * u, k: 0.2, s: 0.06 };
    P.arm.L = { a: -0.6 * u, b: 0.9 * u, s: 0.5 * u + 0.1 }; P.arm.R = { a: 0.8 * u, b: 1.2 * u, s: 0.3 }; P.pz = -6 * u;
    P.coat = { dz: 9 * u, dx: 0, fl: 5 * u, ph: i }; return P; }
  function kneelPose(i) { var P = base(), b = [0, 1, 2, 1][i];
    P.leg.R = { t: 1.25, k: 1.55, s: 0.12 }; P.leg.L = { t: -0.25, k: 1.75, s: 0.1, f: -1.2 };
    P.lean = 0.42 + b * 0.02; P.nod = 0.3; P.mouth = 'pain'; P.breath = b * 0.5;
    P.arm.R = { a: 0.65, b: 0.55, s: 0.15 }; P.arm.L = { a: 0.15, b: 0.25, s: 0.25 };
    P.coat = { dz: 4, dx: 0, fl: 6, ph: 1, hy: 0 }; P.pz = -4; return P; }
  function readyPose(i) { var P = base(), b = [0, 1, 2, 1][i || 0]; /* battle stance: fists up, rear hand by the jaw */
    P.leg.L = { t: 0.4, k: 0.32, s: 0.34 }; P.leg.R = { t: -0.34, k: 0.2, s: 0.3 };
    P.arm.L = { a: 1.0, b: 1.55, s: 0.18, s2: -0.25 }; P.arm.R = { a: 0.55, b: 1.9, s: 0.22, s2: -0.35 };
    P.lean = 0.08; P.breath = b * 0.6; P.coat = { dz: -2, dx: 0, fl: 4, ph: 0.5 }; return P; }
  function punchPose(f) { /* f: 0 chamber, 1 extend, 2 recoil */ var P = readyPose(0);
    if (f === 0) { P.arm.R = { a: 0.2, b: 2.1, s: 0.35, s2: -0.3 }; P.lean = -0.02; P.turn = -0.25; }
    if (f === 1) { P.arm.R = { a: 1.55, b: 0.05, s: -0.08, s2: -0.1 }; P.lean = 0.22; P.leg.L = { t: 0.55, k: 0.42, s: 0.15 }; P.turn = 0.25; P.coat = { dz: -10, dx: 0, fl: 7, ph: 1.2 }; }
    if (f === 2) { P.arm.R = { a: 1.0, b: 0.9, s: 0.1, s2: -0.2 }; P.lean = 0.12; }
    return P; }
  function ragPose(f) { /* Red Rag: 0-1 the coat flourish (sweeps the coat open like a cape, red rag in the lead hand), 2-3 the strike */
    var P = readyPose(0);
    if (f === 0) { P.arm.L = { a: 0.4, b: 0.5, s: 1.0, s2: 0.6 }; P.coat = { dz: 8, dx: -16, fl: 20, ph: 0 }; P.turn = -0.35; P.lean = -0.04; P.rag = 1; }
    if (f === 1) { P.arm.L = { a: 1.2, b: 0.2, s: 1.35, s2: 0.9 }; P.coat = { dz: 14, dx: -26, fl: 30, ph: 1.4 }; P.turn = -0.5; P.lean = -0.08; P.rag = 2; }
    if (f === 2) { P.arm.R = { a: 0.25, b: 2.2, s: 0.4, s2: -0.3 }; P.arm.L = { a: 0.9, b: 0.3, s: 0.9, s2: 0.5 }; P.coat = { dz: -4, dx: 6, fl: 10, ph: 2 }; P.turn = 0.1; P.rag = 3; }
    if (f === 3) { P.arm.R = { a: 1.6, b: 0.02, s: -0.1, s2: -0.1 }; P.arm.L = { a: 0.2, b: 0.6, s: 0.6 }; P.lean = 0.3; P.leg.L = { t: 0.75, k: 0.6, s: 0.14 }; P.leg.R = { t: -0.55, k: 0.15, s: 0.14 }; P.coat = { dz: -16, dx: 0, fl: 12, ph: 2.6 }; P.turn = 0.35; P.rag = 4; }
    return P; }
  /* ground the pose: put the lowest sole on the floor */
  function grounded(P) { var J = joints(P), lo = Math.min(J.ankL[1], J.ankR[1], J.toeL[1], J.toeR[1]), kn = Math.min(J.kneeL[1], J.kneeR[1]) - 3; P.py = (P.py || 0) - (Math.min(lo - 5, kn)); return P; }
  var FACE = { front: 0, right: PI / 2, back: PI, left: -PI / 2 };
  function cellCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function drawRag(g, J, o, P) { if (!P.rag) return; var pr = function (p) { return proj({ A: o.A, cx: o.cx, gy: o.gy, k: o.k }, p); }, hL = pr(J.handL), k = o.k, f = P.rag;
    var len = [0, 40, 52, 34, 22][f] * k, sway = [0, -0.9, -1.6, -0.6, 2.4][f];
    g.beginPath(); g.moveTo(hL[0], hL[1]); g.bezierCurveTo(hL[0] - len * 0.4 * Math.cos(sway), hL[1] + len * 0.2, hL[0] - len * Math.cos(sway) * 0.9, hL[1] + len * Math.sin(-sway) * 0.4 + len * 0.6, hL[0] - len * Math.cos(sway), hL[1] + len);
    g.lineTo(hL[0] - len * Math.cos(sway) + 18 * k, hL[1] + len + 4 * k); g.bezierCurveTo(hL[0] - len * 0.3 + 10 * k, hL[1] + len * 0.6, hL[0] + 8 * k, hL[1] + 8 * k, hL[0] + 6 * k, hL[1]); g.closePath();
    g.fillStyle = '#c8202a'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); }
  function figure(g, P, o) { grounded(P); var J = paint(g, P, o); drawRag(g, J, o, P); return J; }
  root.FLIP = { paint: paint, figure: figure, joints: joints, walkPose: walkPose, idlePose: idlePose, hurtPose: hurtPose, kneelPose: kneelPose, readyPose: readyPose, punchPose: punchPose, ragPose: ragPose, FACE: FACE, cellCanvas: cellCanvas, COL: COL, S: S };
})(this);
