/* tools/arainurse/ota.js: Ota (the Ch1 intro student Ryo and Aoi save, Gouki's nurse's-office victim), painted from scratch by code on the same 2.5D rig as sota.js / flip.js. No source bitmaps.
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
  var S = { hipY: 86, hipX: 9, thigh: 44, shin: 41, foot: 17, torso: 56, shX: 18, uarm: 27, farm: 25, neck: 4, headR: 18 };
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
  var LWK = 1; /* ink width multiplier for limb() (the bed bust draws its body in a scaled group) */
  function limb(g, a, b, ra, rb, base) { var T = tri(base);
    capsule(g, a, b, ra, rb); g.fillStyle = T.b; g.fill();
    g.save(); capsule(g, a, b, ra, rb); g.clip(); capsule(g, [a[0] + ra * 0.95, a[1] + 1], [b[0] + rb * 0.95, b[1] + 1], ra, rb); g.fillStyle = T.s; g.fill();
    capsule(g, [a[0] - ra * 0.75, a[1]], [b[0] - rb * 0.75, b[1]], ra * 0.45, rb * 0.45); g.fillStyle = T.h; g.fill(); g.restore();
    capsule(g, a, b, ra, rb); g.lineWidth = 2 * LWK; g.strokeStyle = INK; g.stroke(); }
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
  /* ---------- Sota's costume (colours) ---------- */
  var SC = { jacket: '#2e3a63', jacketD: '#222b4c', lapel: '#273154', shirt: '#f4f4f6', pants: '#2b2a36', shoe: '#f0f0f4', sole: '#8a8890', skin: '#e9b995', hair: '#4b2f20', hairH: '#8a5d3e',
    cord: '#f4f4f8', eye: '#3a2418', brow: '#2c1c14', mouth: '#9a4a46', con: '#2f4fa6', conD: '#1d2f66', scr: '#9ad0a8', btn: '#f0c63a' };
  var PALE = 0; /* 0..1: drained skin (a gray-green pallor), set per paint() call */
  function skinC() { if (!PALE) return SC.skin; var b = hx(SC.skin), g = [168, 166, 176]; return rgb2hex(b.map(function (v, k) { return v + (g[k] - v) * PALE; })); }
  function rgb2hex(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function ring(J, P, y, rx, rz, zc, n) { var pts = [], pel = J.pel; for (var i = 0; i < n; i++) { var th = i / n * PI * 2; pts.push(rotX([pel[0] + rx * Math.sin(th), y, zc + rz * Math.cos(th)], P.lean || 0, pel)); } return pts; }
  /* ---------- the figure ---------- */
  function paint(g, P, o) {
    PALE = o.pale || 0;
    var J = joints(P), ctx = { A: o.A, cx: o.cx, gy: o.gy, k: o.k || 1 }, pr = function (p) { return proj(ctx, p); }, k = ctx.k, fz = Math.cos(o.A), sz = Math.sin(o.A), parts = [];
    function add(z, fn) { parts.push({ z: z, fn: fn }); }
    /* legs: slim dark trousers, white sneakers */
    ['L', 'R'].forEach(function (sd) {
      var hip = pr(J['hip' + sd]), kn = pr(J['knee' + sd]), an = pr(J['ank' + sd]), to = pr(J['toe' + sd]);
      add(-5 + ((hip[2] + kn[2] + an[2]) / 3) * 0.1, function () {
        limb(g, hip, kn, 9.8 * k, 8.6 * k, SC.pants); limb(g, kn, an, 8.4 * k, 6.6 * k, SC.pants);
        g.beginPath(); g.moveTo((hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2 + 3); g.lineTo((kn[0] + an[0]) / 2, (kn[1] + an[1]) / 2); g.lineWidth = 1; g.strokeStyle = 'rgba(10,8,20,.55)'; g.stroke(); /* trouser crease */
        g.beginPath(); g.ellipse(kn[0], kn[1], 5 * k, 3.2 * k, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.09)'; g.fill(); /* knee highlight */
        var cb = [an[0] + (kn[0] - an[0]) * 0.22, an[1] + (kn[1] - an[1]) * 0.22]; capsule(g, cb, an, 7.1 * k, 6.8 * k); fillInk(g, tri(SC.pants).s, 1.4); /* hem band */
        var ht = [an[0], an[1] + 3 * k]; capsule(g, ht, [to[0], to[1] + 3 * k], 5.6 * k, 5 * k); fillInk(g, SC.shoe, 1.8);
        g.beginPath(); g.ellipse(to[0], to[1] + 2.6 * k, 3.6 * k, 3.2 * k, 0, 0, 7); g.fillStyle = '#cfcfd8'; g.fill(); g.lineWidth = 1.1; g.strokeStyle = INK; g.stroke(); /* toe cap */
        g.beginPath(); g.moveTo(ht[0] - 3 * k, ht[1] + 1 * k); g.lineTo(to[0] - 1 * k * Math.sign(to[0] - ht[0] || 1), to[1] + 0.6 * k); g.lineWidth = 1.6; g.strokeStyle = '#3a4aa0'; g.stroke(); /* navy stripe */
        g.beginPath(); g.moveTo(ht[0] - 3.5 * k, ht[1] + 3.6 * k); g.lineTo(to[0] + 3.5 * k * Math.sign(to[0] - ht[0] || 1), to[1] + 3.8 * k); g.lineWidth = 2; g.strokeStyle = SC.sole; g.stroke();
      });
    });
    /* jacket body: a slightly roomy blazer (hull of shoulder / chest / hem rings) */
    var shY = (J.shL[1] + J.shR[1]) / 2 + 3, hemY = J.pel[1] - 7, nk = pr(J.neck), shL = pr(J.shL), shR = pr(J.shR), pl = pr(J.pel), cxs = (shL[0] + shR[0]) / 2;
    var rs = ring(J, P, shY, S.shX + 3.5, 9.5, 0, 10), rm = ring(J, P, (shY + hemY) / 2 + 4, S.shX + 3.8, 10.5, 1, 10), rh = ring(J, P, hemY, S.shX + 4.4, 10.5, 1, 10);
    var H = hull(rs.concat(rm, rh).map(pr).map(function (p) { return [p[0], p[1]]; })), zt = (shL[2] + shR[2]) / 2 * 0.2;
    add(zt, function () {
      var T = tri(SC.jacket); poly(g, H); g.fillStyle = T.b; g.fill();
      g.save(); poly(g, H); g.clip(); var bx = H.reduce(function (a, p) { return Math.max(a, p[0]); }, -1e9), bn = H.reduce(function (a, p) { return Math.min(a, p[0]); }, 1e9);
      g.fillStyle = T.s; g.fillRect(bn + (bx - bn) * 0.72, 0, bx - bn, 2000); g.fillStyle = T.h; g.fillRect(bn, 0, (bx - bn) * 0.16, 2000); g.restore();
      poly(g, H); g.lineWidth = 2; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
      var f = Math.abs(fz);
      /* hem band, fold creases, gold crest (the Ch2 redraw's trim + fold detail) */
      var hy = pl[1] - 5 * k; g.beginPath(); g.moveTo(cxs - 20 * k * Math.max(0.55, f), hy); g.lineTo(cxs + 20 * k * Math.max(0.55, f), hy); g.lineWidth = 3 * k; g.strokeStyle = 'rgba(26,18,32,.5)'; g.stroke();
      g.lineWidth = 1.2; g.strokeStyle = 'rgba(30,30,50,.38)';
      [[-9, 1], [8, 0.8], [-4, 0.6]].forEach(function (q) { g.beginPath(); g.moveTo(cxs + q[0] * k * f, hy - 24 * k); g.quadraticCurveTo(cxs + (q[0] * 1.3 + 2) * k * f, hy - 12 * k, cxs + (q[0] * 1.5) * k * f, hy - 1 * k * q[1]); g.stroke(); });
      if (fz > 0.2) { /* white shirt V, lapels, buttons, chest pocket */
        var vw = 6.5 * k * f, vt = nk[1] + 2 * k, vb = (shY + hemY) / 2 * 0 + pl[1] - 22 * k;
        g.beginPath(); g.moveTo(cxs - vw, vt); g.lineTo(cxs + vw, vt); g.lineTo(cxs + 1.4 * k * f, vb); g.lineTo(cxs - 1.4 * k * f, vb); g.closePath(); g.fillStyle = SC.shirt; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
        [-1, 1].forEach(function (e) { g.beginPath(); g.moveTo(cxs + e * vw, vt); g.lineTo(cxs + e * (vw + 4 * k * f), vt + 7 * k); g.lineTo(cxs + e * 1.6 * k * f, vb); g.fillStyle = SC.lapel; g.fill(); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke(); });
        [0, 1].forEach(function (b) { g.beginPath(); g.arc(cxs + 0.4 * k * f, vb + (4 + b * 7) * k, 1.4 * k, 0, 7); g.fillStyle = '#4a4c56'; g.fill(); });
        g.beginPath(); g.moveTo(cxs + 7 * k * f, vt + 22 * k); g.lineTo(cxs + 15 * k * f, vt + 22.5 * k); g.lineWidth = 1.3; g.strokeStyle = 'rgba(26,18,32,.75)'; g.stroke();
        g.beginPath(); g.arc(cxs + 11 * k * f, vt + 17 * k, 2.7 * k, 0, 7); g.fillStyle = '#e0b43a'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#6a4a10'; g.stroke(); g.beginPath(); g.moveTo(cxs + 11 * k * f, vt + 15.4 * k); g.lineTo(cxs + 11 * k * f, vt + 18.6 * k); g.stroke(); /* school crest */
        g.beginPath(); g.arc(cxs - 1.2 * k * f, vt + 6 * k, 0.1, 0, 7);
        } else if (fz < -0.3) { g.beginPath(); g.moveTo(cxs, nk[1] + 8 * k); g.lineTo(cxs, pl[1] + 3 * k); g.lineWidth = 1.2; g.strokeStyle = 'rgba(26,18,32,.55)'; g.stroke(); }
      else { g.beginPath(); g.moveTo(cxs + sz * 4 * k, nk[1] + 7 * k); g.lineTo(cxs + sz * 6 * k, pl[1] - 20 * k); g.lineWidth = 1.2; g.strokeStyle = 'rgba(26,18,32,.6)'; g.stroke(); }
    });
    /* arms: roomy grey sleeves, white cuff, small hands */
    var hands = {};
    ['L', 'R'].forEach(function (sd) {
      var sh = pr(J['sh' + sd]), el = pr(J['el' + sd]), wr = pr(J['wr' + sd]), hd = pr(J['hand' + sd]); hands[sd] = hd;
      add((sh[2] + el[2] + wr[2]) / 3 + 4, function () {
        limb(g, sh, el, 8.2 * k, 7.4 * k, SC.jacket); limb(g, el, wr, 7.4 * k, 6.8 * k, SC.jacket);
        var ax = sh[0] - el[0], ay = sh[1] - el[1], al = Math.hypot(ax, ay) || 1, px = -ay / al, py = ax / al; g.lineWidth = 1.1; g.strokeStyle = 'rgba(26,18,32,.5)';
        [1.5, 4].forEach(function (d) { g.beginPath(); g.moveTo(el[0] + px * 4.5 * k + ax / al * d * k, el[1] + py * 4.5 * k + ay / al * d * k); g.lineTo(el[0] - px * 3 * k + ax / al * (d + 1) * k, el[1] - py * 3 * k + ay / al * (d + 1) * k); g.stroke(); });
        capsule(g, [wr[0] + (el[0] - wr[0]) * 0.14, wr[1] + (el[1] - wr[1]) * 0.14], wr, 7 * k, 6.7 * k); fillInk(g, SC.shirt, 1.5);
        g.beginPath(); g.arc(wr[0] + (el[0] - wr[0]) * 0.07, wr[1] + (el[1] - wr[1]) * 0.07, 1 * k, 0, 7); g.fillStyle = '#c9a23a'; g.fill(); /* cuff button */
        var T = tri(skinC()), ang = Math.atan2(hd[1] - wr[1], hd[0] - wr[0]);
        g.save(); g.translate(hd[0], hd[1]); g.rotate(ang - PI / 2); g.scale(1.12, 1.12); g.beginPath(); g.ellipse(0, -1 * k, 4 * k, 4.8 * k, 0, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.ellipse(1.3 * k, -0.4 * k, 1.9 * k, 3.1 * k, 0, 0, 7); g.fillStyle = T.s; g.fill();
        g.beginPath(); g.moveTo(-3 * k, 1.6 * k); g.lineTo(3 * k, 1.6 * k); g.lineWidth = 0.9; g.strokeStyle = 'rgba(60,20,20,.7)'; g.stroke();
        g.beginPath(); g.ellipse(-3.6 * k, -2 * k, 1.5 * k, 2.6 * k, 0.4, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.1; g.strokeStyle = INK; g.stroke(); g.restore();
      });
    });
    if (P.hold) add(Math.max((pr(J.handL)[2] + pr(J.handR)[2]) / 2, 0) + 30, function () { /* the handheld, held in both hands (hold 2) or the near hand (hold 1) */
      var a = hands.L, b = hands.R, cx_ = P.hold === 2 ? (a[0] + b[0]) / 2 : b[0], cy_ = (P.hold === 2 ? (a[1] + b[1]) / 2 : b[1]) - 1 * k, w = (P.hold === 2 ? 17 : 13) * k * Math.max(0.55, Math.abs(fz) * 0.6 + 0.4), h = 9.5 * k;
      g.save(); g.translate(cx_, cy_); g.beginPath(); g.moveTo(-w / 2 + 2, -h / 2); g.lineTo(w / 2 - 2, -h / 2); g.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + 2); g.lineTo(w / 2, h / 2 - 2); g.quadraticCurveTo(w / 2, h / 2, w / 2 - 2, h / 2); g.lineTo(-w / 2 + 2, h / 2); g.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - 2); g.lineTo(-w / 2, -h / 2 + 2); g.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + 2, -h / 2); g.closePath();
      g.fillStyle = SC.con; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
      if (Math.abs(fz) > 0.4) { g.fillStyle = SC.scr; g.fillRect(-w * 0.22, -h * 0.34, w * 0.44, h * 0.58); g.lineWidth = 1; g.stroke(); g.fillStyle = SC.btn; g.beginPath(); g.arc(-w * 0.38, 0, 1.3 * k, 0, 7); g.arc(w * 0.38, -1 * k, 1.3 * k, 0, 7); g.fill(); }
      g.restore(); });
    var hd = pr(J.head);
    add(hd[2] + 20, function () { head(g, hd, nk, o.A + (J.headTurn || 0), k, J.headTilt, P); });
    parts.sort(function (a, b) { return a.z - b.z; }).forEach(function (p) { p.fn(); });
    return J;
  }
  function head(g, hd, nk, A, k, tilt, P) {
    var fz = Math.cos(A), sx = Math.sin(A), R = S.headR * k, x = hd[0], y = hd[1], T = tri(skinC()), Hr = tri(SC.hair), mo = (P && P.mouth) || 'calm';
    capsule(g, [nk[0], nk[1] + 2 * k], [x, y + R * 0.6], 4.2 * k, 4.2 * k); fillInk(g, T.s, 1.6);
    g.save(); g.translate(x, y); g.rotate(tilt || 0);
    if (fz < 0.2) { g.beginPath(); g.ellipse(-sx * 2 * k, -1 * k, R * 1.0, R * 1.04, 0, 0, 7); fillInk(g, Hr.s, 1.8); }
    var fw = R * (0.88 + 0.08 * Math.abs(sx)), fh = R * 1.02;
    g.beginPath(); g.ellipse(0, 0, fw, fh, 0, 0, 7); fillInk(g, T.b, 2);
    g.save(); g.beginPath(); g.ellipse(0, 0, fw, fh, 0, 0, 7); g.clip(); g.globalAlpha = 0.75; g.beginPath(); g.ellipse(R * 1.02 + sx * 3 * k, R * 0.3, R * 0.42, R * 1.2, 0, 0, 7); g.fillStyle = T.s; g.fill(); g.globalAlpha = 1; g.restore();
    /* ears (+ white earbuds) */
    if (fz > -0.3) { var es = Math.abs(sx) > 0.3 ? [-sx * R * 0.5] : [-fw * 0.96, fw * 0.96]; es.forEach(function (ex) { g.beginPath(); g.ellipse(ex, 1.5 * k, 2.2 * k, 3.2 * k, 0, 0, 7); fillInk(g, T.b, 1.3); g.beginPath(); g.arc(ex + (Math.abs(sx) > 0.3 ? 0 : Math.sign(ex) * 0.6 * k), 2.2 * k, 1.1 * k, 0, 7); g.lineWidth = 0.9; g.strokeStyle = 'rgba(90,40,30,.6)'; g.stroke(); }); }
    if (Math.abs(sx) > 0.5 && fz > -0.35) { /* profile: nose + chin so the turned face reads */ g.beginPath(); g.moveTo(sx * fw * 0.93, 0.6 * k); g.lineTo(sx * (fw + 3.2 * k), 4.6 * k); g.lineTo(sx * fw * 0.9, 5.6 * k); fillInk(g, T.b, 1.4); }
    if (fz > -0.25) {
      var fx = sx * R * 0.5, sq = Math.max(0.42, Math.abs(fz)), ex2 = 5.2 * k * sq, ey = 0.5 * k, wide = (mo === 'pain' || mo === 'gasp') ? 1.25 : 1, eyem = (P && P.eyes) || 'open';
      [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return; var cx = fx + e * ex2;
        g.beginPath(); g.moveTo(cx - 3.4 * k * sq, ey - 4.8 * k - (mo === 'worry' ? e * 0.4 * k : 0)); g.lineTo(cx + 3.4 * k * sq, ey - 4.4 * k + (mo === 'worry' ? -1.2 * k : 0)); g.lineWidth = 1.8 * k; g.strokeStyle = SC.brow; g.stroke();
        if (eyem === 'closed') { g.beginPath(); g.arc(cx, ey - 0.6 * k, 2.8 * k * sq + 0.1, Math.PI * 0.12, Math.PI * 0.88); g.lineWidth = 1.7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(cx - 2.6 * k * sq, ey + 3.4 * k); g.quadraticCurveTo(cx, ey + 4.6 * k, cx + 2.6 * k * sq, ey + 3.4 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(70,60,110,.55)'; g.stroke(); }
        else if (mo === 'smile') { g.beginPath(); g.arc(cx, ey + 0.4 * k, 2.6 * k * sq + 0.1, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = 1.7; g.strokeStyle = INK; g.stroke(); }
        else { g.beginPath(); g.ellipse(cx + e * 0.2 * k, ey + 5 * k, 2.4 * k * sq, 1.6 * k, 0, 0, 7); g.fillStyle = 'rgba(232,110,100,.3)'; g.fill(); /* blush */
          g.beginPath(); g.ellipse(cx, ey, 2.7 * k * sq, 2.6 * k * wide, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke();
          g.beginPath(); g.ellipse(cx + sx * 0.9 * k, ey + 0.2 * k, 1.9 * k * sq + 0.2, 2.2 * k, 0, 0, 7); g.fillStyle = SC.eye; g.fill(); g.beginPath(); g.arc(cx + sx * 0.9 * k - 0.6 * k, ey - 0.8 * k, 0.8 * k, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(cx, ey, 2.8 * k * sq, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke();
          if (eyem === 'half') { g.beginPath(); g.ellipse(cx, ey - 0.9 * k, 2.8 * k * sq + 0.4, 2.2 * k, 0, Math.PI, 0); g.closePath(); g.fillStyle = tri(skinC()).b; g.fill(); g.beginPath(); g.moveTo(cx - 2.8 * k * sq, ey + 0.6 * k); g.lineTo(cx + 2.8 * k * sq, ey + 0.6 * k); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(cx, ey + 4.6 * k, 2.6 * k * sq, 1.1 * k, 0, 0, 7); g.fillStyle = 'rgba(70,60,120,.28)'; g.fill(); }
          if (eyem === 'empty') { g.beginPath(); g.ellipse(cx, ey, 2.7 * k * sq, 2.7 * k * wide, 0, 0, 7); g.fillStyle = '#d4d0e2'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(cx, ey + 0.2 * k, 1.1 * k * sq + 0.1, 1.2 * k, 0, 0, 7); g.fillStyle = '#7a6aa8'; g.fill(); g.beginPath(); g.ellipse(cx, ey + 5 * k, 2.6 * k * sq, 1.2 * k, 0, 0, 7); g.fillStyle = 'rgba(70,60,120,.35)'; g.fill(); } } });
      g.beginPath(); g.moveTo(fx + sx * 2 * k, 2.2 * k); g.lineTo(fx + sx * 3 * k + 0.4 * k, 4.8 * k); g.lineTo(fx + sx * 1 * k, 5 * k); g.lineWidth = 1.1; g.strokeStyle = 'rgba(90,50,40,.75)'; g.stroke();
      g.beginPath(); if (mo === 'pain' || mo === 'gasp') { g.ellipse(fx, 8.4 * k, 2.2 * k * sq, 2 * k, 0, 0, 7); g.fillStyle = SC.mouth; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); }
      else if (mo === 'smile') { g.moveTo(fx - 3.2 * k * sq, 7.6 * k); g.quadraticCurveTo(fx, 10.6 * k, fx + 3.2 * k * sq, 7.6 * k); g.lineWidth = 1.5; g.strokeStyle = SC.mouth; g.stroke(); }
      else if (mo === 'weak') { g.moveTo(fx - 2.2 * k * sq, 8.4 * k); g.quadraticCurveTo(fx, 9.8 * k, fx + 2.2 * k * sq, 8.2 * k); g.lineWidth = 1.3; g.strokeStyle = SC.mouth; g.stroke(); }
      else if (mo === 'worry') { g.moveTo(fx - 2.4 * k * sq, 9 * k); g.quadraticCurveTo(fx, 7.8 * k, fx + 2.4 * k * sq, 9 * k); g.lineWidth = 1.4; g.strokeStyle = SC.mouth; g.stroke(); }
      else { g.moveTo(fx - 2.4 * k * sq, 8.6 * k); g.lineTo(fx + 2.4 * k * sq, 8.6 * k + 0.2 * k); g.lineWidth = 1.4; g.strokeStyle = SC.mouth; g.stroke(); }
    }
    /* hair: short black, bangs over the brow, a soft tuft */
    var fwd = sx, back = -fwd;
    g.save(); g.beginPath(); g.ellipse(0, 0, fw, fh, 0, 0, 7); g.clip(); g.beginPath();
    if (fz > -0.25) {
      if (Math.abs(fwd) < 0.3) { g.moveTo(-R * 1.2, 0); g.lineTo(-R * 1.2, -R * 1.3); g.lineTo(R * 1.2, -R * 1.3); g.lineTo(R * 1.2, 0);
        g.lineTo(R * 0.8, -R * 0.1); g.lineTo(R * 0.52, -R * 0.52); g.lineTo(R * 0.2, -R * 0.16); g.lineTo(-R * 0.1, -R * 0.58); g.lineTo(-R * 0.45, -R * 0.14); g.lineTo(-R * 0.82, -R * 0.46); }
      else { g.moveTo(back * R * 1.2, R * 0.3); g.lineTo(back * R * 1.2, -R * 1.3); g.lineTo(fwd * R * 1.2, -R * 1.3); g.lineTo(fwd * R * 1.2, -R * 0.5); g.quadraticCurveTo(fwd * R * 0.35, -R * 0.62, back * R * 0.3, -R * 0.05); }
      g.closePath(); }
    else { g.rect(-R * 1.2, -R * 1.3, R * 2.4, R * 1.9); }
    g.fillStyle = Hr.b; g.fill();
    if (Math.abs(sx) > 0.3 && fz > -0.25) { g.beginPath(); g.moveTo(back * R * 0.1, -R * 1.2); g.quadraticCurveTo(back * R * 0.25, R * 0.1, back * R * 0.4, R * 0.5); g.lineTo(back * R * 1.3, R * 0.5); g.lineTo(back * R * 1.3, -R * 1.2); g.closePath(); g.fill(); }
    g.beginPath(); g.ellipse(R * 0.0, -R * 0.9, R * 0.8, R * 0.34, 0, 0, 7); g.fillStyle = Hr.h; g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1;
    g.lineWidth = 1; g.strokeStyle = Hr.h; g.globalAlpha = 0.7; for (var hl = -3; hl <= 3; hl++) { g.beginPath(); g.moveTo(hl * R * 0.26 + fwd * R * 0.2, -R * 1.0); g.quadraticCurveTo(hl * R * 0.3 + back * R * 0.25, -R * 0.62, hl * R * 0.32 + back * R * 0.4, -R * 0.3 + Math.abs(hl) * R * 0.02); g.stroke(); } g.globalAlpha = 1; /* strands */
    g.restore();
    g.beginPath(); g.ellipse(0, 0, fw, fh, 0, 0, 7); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(-R * 0.25, -fh + 1); g.quadraticCurveTo(fwd * R * 0.2 + R * 0.1, -fh - R * 0.34, fwd * R * 0.5 + R * 0.4, -fh + R * 0.04); g.lineWidth = 2.2 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.2 * k; g.strokeStyle = Hr.b; g.stroke(); /* tuft */
    /* curly hair: a ring of round curls over the crown and sides (outside the face ellipse) */
    var hc = tri(SC.hair);
    [[-0.95, -0.55, 0.36], [-0.7, -0.98, 0.4], [-0.3, -1.18, 0.42], [0.12, -1.22, 0.42], [0.52, -1.08, 0.4], [0.86, -0.72, 0.36], [1.0, -0.3, 0.3], [-1.02, -0.18, 0.3], [-0.05, -0.98, 0.34]].forEach(function (q) {
      if (fz < -0.25 || Math.abs(sx) < 0.5 || true) { var cxq = q[0] * R * (Math.abs(sx) > 0.6 ? 0.8 : 1) + (Math.abs(sx) > 0.6 ? -sx * R * 0.25 : 0), cyq = q[1] * R;
        g.beginPath(); g.arc(cxq, cyq, q[2] * R, 0, 7); g.fillStyle = hc.b; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.arc(cxq - q[2] * R * 0.25, cyq - q[2] * R * 0.25, q[2] * R * 0.45, Math.PI * 1.05, Math.PI * 1.7); g.lineWidth = 1.1; g.strokeStyle = hc.h; g.stroke(); } });
    if (fz > -0.25) { g.save(); g.beginPath(); g.ellipse(0, 0, fw, fh, 0, 0, 7); g.clip(); [[-0.62, -0.8], [0.0, -0.86], [0.64, -0.78]].forEach(function (q) { g.beginPath(); g.arc(q[0] * R, q[1] * R, 0.26 * R, 0, 7); g.fillStyle = hc.b; g.fill(); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke(); }); g.restore(); }
    g.restore();
  }
  /* ---------- poses ---------- */
  function base() { return { leg: { L: { t: 0, k: 0.06 }, R: { t: 0, k: 0.06 } }, arm: { L: { a: 0.04, b: 0.14, s: 0.1 }, R: { a: 0.04, b: 0.14, s: 0.1 } }, lean: 0.02, coat: { dz: 0, dx: 0, fl: 0, ph: 0 } }; }
  function walkPose(i, n, hold) {
    var p = i / n * PI * 2, P = base(), A = 0.46, K = 0.8;
    function lg(ph) { return { t: A * Math.sin(ph), k: 0.1 + K * Math.pow(Math.max(0, Math.cos(ph)), 1.5) }; }
    P.leg.L = lg(p); P.leg.R = lg(p + PI);
    var sw = 0.56;
    P.arm.L = { a: -sw * Math.sin(p), b: 0.22 + 0.28 * Math.max(0, -Math.sin(p)), s: 0.1 };
    P.arm.R = hold ? { a: 0.8 + 0.04 * Math.sin(2 * p), b: 1.25, s: 0.2, s2: -0.15 } : { a: sw * Math.sin(p), b: 0.22 + 0.28 * Math.max(0, Math.sin(p)), s: 0.1 };
    if (hold) { P.hold = 1; }
    P.lean = 0.05; P.px = Math.sin(p) * 0.7; P.breath = 0.5 * Math.abs(Math.cos(p)); P.nod = hold ? 0.12 : 0; return P; }
  function idlePose(i, hold) { var P = base(), b = [0, 1, 2, 1][i];
    P.leg.L = { t: -0.03, k: 0.08, s: 0.07 }; P.leg.R = { t: 0.05, k: 0.12, s: 0.06 }; P.breath = b * 0.7; P.px = -0.8; P.tilt = -0.03;
    P.arm.L = { a: 0.02, b: 0.12, s: 0.07, sy: -1 }; P.arm.R = { a: 0.02, b: 0.12, s: 0.07, sy: -1 };
    if (hold) { P.hold = 2; P.arm.L = { a: 0.8, b: 1.3, s: -0.1, s2: -0.35 }; P.arm.R = { a: 0.8, b: 1.3, s: -0.1, s2: -0.35 }; P.nod = 0.14 + b * 0.01; P.lean = 0.06; }
    return P; }
  function smilePose(i) { var P = idlePose(i); P.mouth = 'smile'; P.tilt = 0.04; P.arm.L = { a: 0.05, b: 0.2, s: 0.12 }; P.arm.R = { a: 0.05, b: 0.2, s: 0.12 }; return P; }
  function hurtPose(i) { var P = base(), u = [0.6, 1, 0.75, 0.35][i]; P.lean = -0.22 * u; P.nod = -0.2 * u; P.tilt = 0.18 * u; P.mouth = 'pain';
    P.leg.L = { t: -0.3 * u, k: 0.3 * u + 0.08, s: 0.07 }; P.leg.R = { t: 0.22 * u, k: 0.2, s: 0.06 };
    P.arm.L = { a: -0.5 * u, b: 0.9 * u, s: 0.45 * u + 0.1 }; P.arm.R = { a: 0.8 * u, b: 1.3 * u, s: 0.25 }; P.pz = -5 * u; return P; }
  function kneelPose(i) { var P = base(), b = [0, 1, 2, 1][i]; P.leg.R = { t: 1.2, k: 1.5, s: 0.1 }; P.leg.L = { t: -0.25, k: 1.7, s: 0.08, f: -1.2 };
    P.lean = 0.42 + b * 0.02; P.nod = 0.3; P.mouth = 'pain'; P.breath = b * 0.5; P.arm.R = { a: 0.65, b: 0.55, s: 0.12 }; P.arm.L = { a: 0.15, b: 0.25, s: 0.2 }; P.pz = -4; return P; }
  function readyPose(i) { var P = base(), b = [0, 1, 2, 1][i || 0]; /* battle: guard up, forearms raised, knees bent, braced but scared */
    P.leg.L = { t: 0.36, k: 0.3, s: 0.28 }; P.leg.R = { t: -0.3, k: 0.2, s: 0.26 };
    P.arm.L = { a: 0.95, b: 1.7, s: 0.12, s2: -0.3 }; P.arm.R = { a: 0.6, b: 1.95, s: 0.18, s2: -0.4 }; P.lean = 0.1; P.nod = 0.1; P.breath = b * 0.6; P.mouth = 'worry'; return P; }
  function punchPose(f) { var P = readyPose(0); if (f === 0) { P.arm.R = { a: 0.2, b: 2.1, s: 0.3, s2: -0.3 }; P.turn = -0.2; } if (f === 1) { P.arm.R = { a: 1.5, b: 0.05, s: -0.06, s2: -0.1 }; P.lean = 0.2; P.leg.L = { t: 0.5, k: 0.4, s: 0.14 }; P.turn = 0.2; P.mouth = 'pain'; } if (f === 2) { P.arm.R = { a: 1.0, b: 0.9, s: 0.1, s2: -0.2 }; P.lean = 0.12; } return P; }
  /* ---------- the sickbed overlays (130x275 box, x m): pillow, bust, hospital blanket. pose: rest | drain | dead ---------- */
  function bedBust(g, o) {
    var m = o.m || 2, pose = o.pose || 'rest', pale = pose === 'rest' ? 0.22 : pose === 'drain' ? 0.55 : 0.88; PALE = pale;
    function X(v) { return v * m; }
    function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(X(x + r), X(y)); g.arcTo(X(x + w), X(y), X(x + w), X(y + h), X(r)); g.arcTo(X(x + w), X(y + h), X(x), X(y + h), X(r)); g.arcTo(X(x), X(y + h), X(x), X(y), X(r)); g.arcTo(X(x), X(y), X(x + w), X(y), X(r)); g.closePath(); }
    /* pillow */
    rr(6, 2, 118, 64, 14); g.fillStyle = '#e6eafa'; g.fill(); g.lineWidth = 2 * m / 2; g.strokeStyle = INK; g.stroke();
    g.save(); rr(6, 2, 118, 64, 14); g.clip(); g.fillStyle = 'rgba(120,130,190,.22)'; g.fillRect(X(92), 0, X(40), X(70)); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(X(8), X(4), X(110), X(6)); g.restore();
    g.beginPath(); g.moveTo(X(18), X(14)); g.quadraticCurveTo(X(65), X(6), X(112), X(14)); g.lineWidth = m * 0.6; g.strokeStyle = 'rgba(90,100,160,.45)'; g.stroke();
    /* v6.5.84 (Ernest t3897u): the bust is drawn at the SAME scale as Ota's walking sprite (rig head x0.82 of a box unit, torso/arms in a 0.5 group about the neck),
     * so putting him to bed no longer makes him about twice his size. The pillow and the blanket are the bed's own furniture and keep the bed's size. */
    var BF = 0.5, NY = 48; /* body scale, y of the neck base in the box */
    var m0 = m, mw = m0 / BF * 0.85; g.save(); g.translate(X(65), X(NY)); g.scale(BF, BF); g.translate(-X(65), -X(62)); LWK = 1 / BF * 1.15;
    var Tj = tri(SC.jacket);
    g.beginPath(); g.moveTo(X(20), X(86)); g.quadraticCurveTo(X(24), X(66), X(46), X(62)); g.lineTo(X(84), X(62)); g.quadraticCurveTo(X(106), X(66), X(110), X(86)); g.lineTo(X(106), X(140)); g.lineTo(X(24), X(140)); g.closePath();
    g.fillStyle = Tj.b; g.fill(); g.save(); g.clip(); g.fillStyle = Tj.s; g.fillRect(X(86), X(60), X(40), X(90)); g.fillStyle = Tj.h; g.globalAlpha = 0.45; g.fillRect(X(18), X(60), X(10), X(90)); g.restore();
    g.lineWidth = mw * 1.1; g.strokeStyle = INK; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X(20), X(86)); g.quadraticCurveTo(X(24), X(66), X(46), X(62)); g.lineTo(X(84), X(62)); g.quadraticCurveTo(X(106), X(66), X(110), X(86)); g.lineTo(X(106), X(140)); g.moveTo(X(24), X(140)); g.lineTo(X(20), X(86)); g.stroke();
    /* shirt V, lapels, crest */
    g.beginPath(); g.moveTo(X(52), X(64)); g.lineTo(X(78), X(64)); g.lineTo(X(67), X(104)); g.lineTo(X(63), X(104)); g.closePath(); g.fillStyle = SC.shirt; g.fill(); g.lineWidth = mw * 0.8; g.stroke();
    [-1, 1].forEach(function (e) { g.beginPath(); g.moveTo(X(65 + e * 13), X(64)); g.lineTo(X(65 + e * 24), X(78)); g.lineTo(X(65 + e * 3), X(108)); g.lineTo(X(65 + e * 2), X(104)); g.closePath(); g.fillStyle = SC.lapel; g.fill(); g.stroke(); });
    g.beginPath(); g.arc(X(92), X(94), X(3.4), 0, 7); g.fillStyle = '#e0b43a'; g.fill(); g.lineWidth = mw * 0.6; g.strokeStyle = '#6a4a10'; g.stroke();
    LWK = 1; g.restore();
    /* head (the rig's own front head) */
    var P = { mouth: pose === 'rest' ? 'weak' : pose === 'drain' ? 'pain' : 'calm', eyes: pose === 'rest' ? 'half' : pose === 'drain' ? 'empty' : 'closed' };
    head(g, [X(65), X(30)], [X(65), X(48)], 0, 0.82 * m, pose === 'drain' ? -0.16 : pose === 'dead' ? 0.1 : 0.05, P);
    /* hospital blanket */
    var Tb = tri('#c9d8ef');
    g.beginPath(); g.moveTo(X(25), X(86)); g.quadraticCurveTo(X(65), X(80), X(105), X(86)); g.lineTo(X(103), X(262)); g.quadraticCurveTo(X(65), X(272), X(27), X(262)); g.closePath();
    g.fillStyle = Tb.b; g.fill(); g.save(); g.clip(); g.fillStyle = Tb.s; g.globalAlpha = 0.6; g.fillRect(X(84), X(76), X(40), X(200)); g.globalAlpha = 1; g.fillStyle = '#e9f0fa'; g.fillRect(X(10), X(76), X(120), X(13));
    g.lineWidth = m * 0.7; g.strokeStyle = 'rgba(60,80,130,.45)'; [[44, 106, 40, 250], [70, 102, 80, 252], [96, 104, 92, 240]].forEach(function (q) { g.beginPath(); g.moveTo(X(q[0]), X(q[1])); g.quadraticCurveTo(X(q[0] + 4), X((q[1] + q[3]) / 2), X(q[2]), X(q[3])); g.stroke(); }); g.restore();
    [-1, 1].forEach(function (e) { var fx = 65 + e * 10; g.save(); g.beginPath(); g.moveTo(X(fx - 9), X(196)); g.quadraticCurveTo(X(fx - 7), X(170), X(fx + e * 0.5), X(168)); g.quadraticCurveTo(X(fx + 7), X(170), X(fx + 9), X(196));
      g.lineWidth = m * 0.9; g.strokeStyle = 'rgba(60,80,130,.5)'; g.stroke(); g.beginPath(); g.moveTo(X(fx - 5), X(186)); g.quadraticCurveTo(X(fx - 4), X(174), X(fx), X(173)); g.lineWidth = m * 1.3; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke(); g.restore(); });
    g.lineWidth = m * 1.1; g.strokeStyle = INK; g.beginPath(); g.moveTo(X(25), X(86)); g.quadraticCurveTo(X(65), X(80), X(105), X(86)); g.lineTo(X(103), X(262)); g.quadraticCurveTo(X(65), X(272), X(27), X(262)); g.closePath(); g.stroke();
    /* arms and hands, resting on the blanket */
    var Ts = tri(skinC()); g.save(); g.translate(X(65), X(NY)); g.scale(BF, BF); g.translate(-X(65), -X(62)); LWK = 1 / BF * 1.15;
    [-1, 1].forEach(function (e) { var sx = 65 + e * 42, ex = 65 + e * (pose === 'drain' ? 50 : 44), hx2 = 65 + e * (pose === 'drain' ? 53 : 40), hy = pose === 'dead' ? 148 : 144;
      var a = [X(sx), X(84)], b = [X(ex), X(118)];
      limb(g, a, b, 9.5 * m, 8.6 * m, SC.jacket);
      capsule(g, [X(ex + (sx - ex) * 0.1), X(116)], [X(hx2), X(132)], 8 * m, 7.4 * m); fillInk(g, SC.shirt, mw * 0.8);
      g.beginPath(); g.ellipse(X(hx2), X(hy), X(6.4), X(8.4), e * 0.12, 0, 7); g.fillStyle = Ts.b; g.fill(); g.lineWidth = mw * 0.8; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.ellipse(X(hx2 + e * 2), X(hy + 1), X(2.8), X(5.4), e * 0.12, 0, 7); g.fillStyle = Ts.s; g.fill(); });
    LWK = 1; g.restore();
    return pale;
  }
  function sitPose(i) { var P = base(), b = [0, 1, 2, 1][i]; /* on the ground, knees up, arms loose over them, head low (Ota slumped on the wet stone) */
    P.leg.L = { t: 1.95, k: 3.1, s: 0.18, f: 0.3 }; P.leg.R = { t: 1.85, k: 3.0, s: 0.2, f: 0.3 }; P.lean = 0.16; P.nod = 0.3 + b * 0.015; P.breath = b * 0.6; P.mouth = 'worry';
    P.arm.L = { a: 0.55, b: 1.35, s: 0.12, s2: 0.0 }; P.arm.R = { a: 0.45, b: 1.5, s: 0.12, s2: 0.0 }; P.tilt = 0.06; return P; }
  function runPose(i, n) { var P = walkPose(i, n, 0); P.lean = 0.2; var p = i / n * PI * 2; P.leg.L.t = 0.78 * Math.sin(p); P.leg.R.t = 0.78 * Math.sin(p + PI); P.leg.L.k += 0.5 * Math.max(0, Math.cos(p)); P.leg.R.k += 0.5 * Math.max(0, -Math.cos(p));
    P.arm.L = { a: -0.95 * Math.sin(p), b: 1.1, s: 0.1 }; P.arm.R = { a: 0.95 * Math.sin(p), b: 1.1, s: 0.1 }; P.mouth = 'gasp'; return P; }
  function bedFig(g, P, o) { return figure(g, P, o); }
  function grounded(P) { var J = joints(P), lo = Math.min(J.ankL[1], J.ankR[1], J.toeL[1], J.toeR[1]), kn = Math.min(J.kneeL[1], J.kneeR[1]) - 3; P.py = (P.py || 0) - (Math.min(lo - 5, kn)); return P; }
  var FACE = { front: 0, right: PI / 2, back: PI, left: -PI / 2 };
  function cellCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function figure(g, P, o) { grounded(P); return paint(g, P, o); }
  root.OTA = { paint: paint, figure: figure, joints: joints, walkPose: walkPose, idlePose: idlePose, smilePose: smilePose, hurtPose: hurtPose, kneelPose: kneelPose, readyPose: readyPose, punchPose: punchPose, FACE: FACE, cellCanvas: cellCanvas, S: S, bedBust: bedBust, sitPose: sitPose, runPose: runPose, bedFig: bedFig };
})(this);
