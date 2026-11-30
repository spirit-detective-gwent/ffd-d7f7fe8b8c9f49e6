/* OTS duel close-up (cardanim research prototype). Everything here is drawn by code: Canvas2D paths, ink outlines,
 * flat 3-tone cel fills (base / +28% light / x0.62 shade, the FFF_YK rule). A tiny 3D pose rig (IK arms and legs)
 * is projected through a perspective camera, so one set of poses gives the over-the-shoulder, low, high and side angles.
 * The only bitmap used is the enemy's existing front-facing battle figure (+ its existing _fig_hurt when there is one).
 * Draws only while a shot plays (one rAF chain per shot); nothing runs otherwise. */
(function (root) {
  'use strict';
  var INK = '#1a1220', PI = Math.PI;
  /* ---------- small math ---------- */
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function nrm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function rotY(v, a) { var c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seed(s) { var v = s >>> 0 || 1; return function () { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; }
  function hx(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
  function rgb(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
  var TRI = {};
  function tri(c) { if (TRI[c]) return TRI[c]; var b = hx(c); return (TRI[c] = { b: c, h: rgb(b.map(function (v) { return v + (255 - v) * 0.28; })), s: rgb(b.map(function (v) { return v * 0.62; })) }); }
  /* ---------- easing + keyframe sampling ---------- */
  var EZ = { l: function (u) { return u; }, o: function (u) { return 1 - Math.pow(1 - u, 3); }, i: function (u) { return u * u * u; },
    io: function (u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }, x: function (u) { return u >= 1 ? 1 : 1 - Math.pow(2, -10 * u); },
    b: function (u) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); } };
  function mix(a, b, u) {
    if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, u);
    if (Array.isArray(a) && Array.isArray(b)) return a.map(function (v, i) { return mix(v, b[i], u); });
    if (a && b && typeof a === 'object') { var o = {}, k; for (k in a) o[k] = k in b ? mix(a[k], b[k], u) : a[k]; for (k in b) if (!(k in a)) o[k] = b[k]; return o; }
    return u < 1 ? a : b;
  }
  /* track = [[t, value, ease], ...]; ease 'cut' = jump at t (hard cut) */
  function sample(tr, t) {
    if (!tr || !tr.length) return null; if (t <= tr[0][0]) return tr[0][1];
    for (var i = 1; i < tr.length; i++) { var k = tr[i]; if (t < k[0]) { var p = tr[i - 1]; if (k[2] === 'cut') return p[1]; var u = (t - p[0]) / Math.max(1, k[0] - p[0]); return mix(p[1], k[1], (EZ[k[2]] || EZ.io)(u)); } }
    return tr[tr.length - 1][1];
  }
  /* ---------- camera ---------- */
  var W = 390, H = 844;
  function cam(c) {
    var f = nrm(sub(c.t, c.p)), r = nrm(cross([0, 1, 0], f)), u = cross(f, r);
    return { p: c.p, f: f, r: r, u: u, fl: (c.fov || 0.8) * H, roll: c.roll || 0, cx: W * (c.cx == null ? 0.5 : c.cx), cy: H * (c.cy == null ? 0.5 : c.cy) };
  }
  function P(B, X) {
    var d = sub(X, B.p), x = dot(d, B.r), y = dot(d, B.u), z = Math.max(0.06, dot(d, B.f)), k = B.fl / z, sx = x * k, sy = -y * k;
    if (B.roll) { var c = Math.cos(B.roll), s = Math.sin(B.roll), t = sx * c - sy * s; sy = sx * s + sy * c; sx = t; }
    return { x: B.cx + sx, y: B.cy + sy, k: k, z: z };
  }
  /* ---------- 2-bone IK ---------- */
  function ik(S, T, a, b, pole) {
    var d = sub(T, S), L = len(d) || 1e-4, dir = mul(d, 1 / L), Lc = Math.min(L, (a + b) * 0.995), al = (a * a - b * b + Lc * Lc) / (2 * Lc), h = Math.sqrt(Math.max(0, a * a - al * al));
    var pv = nrm(sub(pole, mul(dir, dot(pole, dir)))); return { e: add(add(S, mul(dir, al)), mul(pv, h)), w: add(S, mul(dir, Lc)) };
  }
  /* ---------- the rig: pose (character-local, x right, y up, z toward the foe) -> world joints ---------- */
  function solve(p, R) {
    var base = R.pos || [0, 0, 0], yaw0 = R.yaw || 0, S = R.s || 1;
    function L(v) { return add(base, rotY(mul(v, S), yaw0)); }
    var up = [Math.sin(p.rl || 0), Math.cos(p.ln) * Math.cos(p.rl || 0), Math.sin(p.ln)];
    var pel = [p.rx || 0, 0.95 - p.cr, p.rz || 0], che = add(pel, mul(up, R.tor || 0.47));
    var lc = rotY([1, 0, 0], p.yc), lh = rotY([1, 0, 0], p.yh), fc = rotY([0, 0, 1], p.yc), fh = rotY([0, 0, 1], p.yh);
    var sw = R.sw || 0.18, shL = add(add(che, mul(lc, -sw)), [0, -0.03, 0]), shR = add(add(che, mul(lc, sw)), [0, -0.03, 0]);
    var hpL = add(add(pel, mul(lh, -0.095)), [0, -0.04, 0]), hpR = add(add(pel, mul(lh, 0.095)), [0, -0.04, 0]);
    var neck = add(che, mul(up, 0.05)), hdir = nrm(add(up, mul(fc, -(p.hp || 0)))), head = add(neck, mul(hdir, 0.12 * (R.hs || 1)));
    var a1 = R.ua || 0.28, a2 = R.fa || 0.29, l1 = 0.44, l2 = 0.45;
    var aL = ik(shL, p.fl, a1, a2, p.pl), aR = ik(shR, p.fr, a1, a2, p.pr);
    var ankL = add(p.ftl, [0, 0.07, 0]), ankR = add(p.ftr, [0, 0.07, 0]);
    var gL = ik(hpL, ankL, l1, l2, p.kl || [-0.2, 0, 1]), gR = ik(hpR, ankR, l1, l2, p.kr || [0.2, 0, 1]);
    var J = { pel: pel, che: che, neck: neck, head: head, shL: shL, shR: shR, hpL: hpL, hpR: hpR, elL: aL.e, fiL: aL.w, elR: aR.e, fiR: aR.w,
      knL: gL.e, anL: gL.w, knR: gR.e, anR: gR.w, toL: add(gL.w, add(mul(fh, 0.15), [0, -0.05, 0])), toR: add(gR.w, add(mul(fh, 0.15), [0, -0.05, 0])) };
    var out = {}; for (var k in J) out[k] = L(J[k]);
    out.up = rotY(up, yaw0); out.lc = rotY(lc, yaw0); out.lh = rotY(lh, yaw0); out.fc = rotY(fc, yaw0); out.fh = rotY(fh, yaw0);
    out.hf = rotY(rotY([0, 0, 1], p.yc + (p.hy || 0)), yaw0); out.S = S; out.p = p;
    if (p.bd) out.bd = rotY(nrm(p.bd), yaw0);
    return out;
  }
  /* ---------- drawing primitives ---------- */
  var LIGHT = [-0.55, -0.83];
  function lwOf(k) { return clamp(k * 0.0052, 1.5, 4.2); }
  function capPath(g, A, B, ra, rb) {
    var dx = B.x - A.x, dy = B.y - A.y, Ln = Math.hypot(dx, dy);
    g.beginPath(); if (Ln < 0.5) { g.arc(A.x, A.y, Math.max(ra, rb), 0, 2 * PI); return { nx: 0, ny: 0, ux: 0, uy: 0 }; }
    var ux = dx / Ln, uy = dy / Ln, nx = -uy, ny = ux, an = Math.atan2(ny, nx);
    g.moveTo(A.x + nx * ra, A.y + ny * ra); g.lineTo(B.x + nx * rb, B.y + ny * rb); g.arc(B.x, B.y, rb, an, an - PI, true);
    g.lineTo(A.x - nx * ra, A.y - ny * ra); g.arc(A.x, A.y, ra, an + PI, an, true); g.closePath(); return { nx: nx, ny: ny, ux: ux, uy: uy };
  }
  function capsule(g, A, B, ra, rb, col, lw) {
    var T = tri(col), q = capPath(g, A, B, ra, rb); g.fillStyle = T.b; g.fill();
    if (q.nx || q.ny) { var s = (q.nx * LIGHT[0] + q.ny * LIGHT[1]) > 0 ? -1 : 1; g.save(); g.clip();
      g.beginPath(); g.moveTo(A.x + s * q.nx * ra * 0.22 - q.ux * ra, A.y + s * q.ny * ra * 0.22 - q.uy * ra); g.lineTo(B.x + s * q.nx * rb * 0.22 + q.ux * rb, B.y + s * q.ny * rb * 0.22 + q.uy * rb);
      g.lineTo(B.x + s * q.nx * (rb + 4) + q.ux * rb, B.y + s * q.ny * (rb + 4) + q.uy * rb); g.lineTo(A.x + s * q.nx * (ra + 4) - q.ux * ra, A.y + s * q.ny * (ra + 4) - q.uy * ra); g.closePath();
      g.fillStyle = T.s; g.fill();
      g.beginPath(); g.moveTo(A.x - s * q.nx * ra * 0.62, A.y - s * q.ny * ra * 0.62); g.lineTo(B.x - s * q.nx * rb * 0.62, B.y - s * q.ny * rb * 0.62); g.strokeStyle = T.h; g.lineWidth = Math.max(1, Math.min(ra, rb) * 0.22); g.stroke(); g.restore(); }
    capPath(g, A, B, ra, rb); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
  }
  function ball(g, A, r, col, lw) { var T = tri(col); g.beginPath(); g.arc(A.x, A.y, r, 0, 2 * PI); g.fillStyle = T.b; g.fill(); g.save(); g.clip(); g.beginPath(); g.arc(A.x + r * 0.42, A.y + r * 0.5, r * 1.02, 0, 2 * PI); g.fillStyle = T.s; g.fill(); g.restore(); g.beginPath(); g.arc(A.x, A.y, r, 0, 2 * PI); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); }
  function hull(pts) { pts = pts.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; }); if (pts.length < 3) return pts;
    function cr(o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); } var lo = [], up = [], i;
    for (i = 0; i < pts.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], pts[i]) <= 0) lo.pop(); lo.push(pts[i]); }
    for (i = pts.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], pts[i]) <= 0) up.pop(); up.push(pts[i]); }
    up.pop(); lo.pop(); return lo.concat(up); }
  function smoothPath(g, h, round) { var n = h.length; g.beginPath(); if (n < 3) return; round = round == null ? 1 : round;
    function m(a, b, u) { return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }; }
    var s0 = m(h[n - 1], h[0], 1 - 0.5 * round); g.moveTo(s0.x, s0.y);
    for (var i = 0; i < n; i++) { var a = h[i], b = h[(i + 1) % n], e = m(a, b, 0.5 * round), s = m(a, b, 1 - 0.5 * round); g.quadraticCurveTo(a.x, a.y, e.x, e.y); g.lineTo(s.x, s.y); } g.closePath(); }
  function blob(g, pts, col, lw, shadeFn, round) { var T = tri(col), h = hull(pts); smoothPath(g, h, round); g.fillStyle = T.b; g.fill(); if (shadeFn) { g.save(); g.clip(); shadeFn(T); g.restore(); } smoothPath(g, h, round); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); return h; }
  function line(g, a, b, col, w) { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
  function poly2(g, pts, fill, lw) { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } }
  root.OTS_LIB = { add: add, sub: sub, mul: mul, dot: dot, cross: cross, len: len, nrm: nrm, rotY: rotY, lerp: lerp, clamp: clamp, seed: seed, tri: tri, EZ: EZ, mix: mix, sample: sample,
    cam: cam, P: P, solve: solve, capsule: capsule, capPath: capPath, ball: ball, hull: hull, smoothPath: smoothPath, blob: blob, line: line, poly2: poly2, lwOf: lwOf, INK: INK,
    setWH: function (w, h) { W = w; H = h; }, WH: function () { return [W, H]; } };
})(typeof window !== 'undefined' ? window : this);
