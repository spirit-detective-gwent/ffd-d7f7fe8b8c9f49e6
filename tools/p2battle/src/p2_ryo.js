/* painted2: a NEW hand-painted, layered back-view Ryo, painted in code at full close-up resolution every frame (no bitmaps, no upscaling).
 * Same 3D pose rig + cameras as the first prototype (ots_core / ots_shots), but every part is rendered as a painted layer:
 * soft multi-stop shading across the form, fold / tension strokes, lit-edge highlights, a fine dry-brush texture, thin warm-dark line.
 * Separate animated parts: 26 hair clumps (spring sway + whip on impact), head / neck / ear, stand collar, coat back, regular hip-length gakuran (straight hem, centre back seam, stand collar)
 * (flap), upper + lower sleeves on each side, cuffs, fists (squash + smear on contact), shoulder roll on the driving side, pants, shoes.
 * Palette sampled from Ryo's painted board figure (ryo_plain_fig / ryo_back): BLACK jacket (Erik t1056u; painterly cool-grey shading + rim light), red tee, black pants, white shoes, blue-black hair. */
(function (root) {
  'use strict';
  var Lb = root.OTS_LIB, CH = root.OTS_CH, SHX = root.OTS_SH, add = Lb.add, sub = Lb.sub, mul = Lb.mul, dot = Lb.dot, nrm = Lb.nrm, cross = Lb.cross, P = Lb.P, PI = Math.PI, seed = Lb.seed;
  var LINE = '#0d0a14';
  var PAL = { coat: ['#5a5a68', '#383842', '#24242c', '#16161b', '#0a0a0d'], tee: ['#b8343a', '#86202a', '#4e1018'], pants: ['#4a4c5a', '#26272f', '#16161c', '#0b0b0f'],
    skin: ['#ffd9bc', '#eeb48e', '#c98366', '#8f5244'], hair: ['#5c6c9e', '#2a3150', '#161a2c', '#0a0b14'], shoe: ['#ffffff', '#e2e3ea', '#a7a9b8', '#6d6f80'], btn: '#e0b850' };
  var LIGHT = nrm([-0.55, 0.75, -0.35]); /* world light: from his upper left, slightly toward the camera side */
  var P2 = root.P2 = root.P2 || {}; P2.on = true;
  /* ---------- brush texture (generated once, in code): fine dry-brush streaks + grain ---------- */
  var TEX = null;
  function tex() { if (TEX || typeof document === 'undefined') return TEX; var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'), R = seed(4242);
    for (var i = 0; i < 900; i++) { var px = R() * 256, py = R() * 256, a = -0.9 + R() * 0.5, L = 6 + R() * 22, w = 0.6 + R() * 1.6; x.strokeStyle = R() < 0.45 ? 'rgba(255,255,255,' + (0.02 + R() * 0.035) + ')' : 'rgba(0,0,10,' + (0.03 + R() * 0.06) + ')'; x.lineWidth = w * 1.4; L *= 0.6; x.lineCap = 'round';
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * L * 0.5 + (R() - 0.5) * 4, py + Math.sin(a) * L * 0.5, px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
    TEX = x.createPattern(c, 'repeat'); return TEX; }
  function texture(g, a) { var t = tex(); if (!t) return; g.save(); g.globalAlpha = a == null ? 1 : a; g.fillStyle = t; g.fillRect(-4000, -4000, 8000, 8000); g.restore(); }
  /* ---------- helpers ---------- */
  function lit(n) { return Math.max(0, Math.min(1, 0.5 + 0.5 * dot(nrm(n), LIGHT))); }
  function seg2(A, B) { var dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1; return { ux: dx / L, uy: dy / L, nx: -dy / L, ny: dx / L, L: L }; }
  function grad3(g, x0, y0, x1, y1, cols, stops) { var gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach(function (c, i) { gr.addColorStop(stops ? stops[i] : i / (cols.length - 1), c); }); return gr; }
  function tapered(g, A, B, ra, rb) { var q = seg2(A, B), an = Math.atan2(q.ny, q.nx); g.beginPath(); g.moveTo(A.x + q.nx * ra, A.y + q.ny * ra); g.lineTo(B.x + q.nx * rb, B.y + q.ny * rb); g.arc(B.x, B.y, rb, an, an - PI, true); g.lineTo(A.x - q.nx * ra, A.y - q.ny * ra); g.arc(A.x, A.y, ra, an + PI, an, true); g.closePath(); return q; }
  function smoothClosed(g, pts) { var n = pts.length; g.beginPath(); var m0 = mid(pts[n - 1], pts[0]); g.moveTo(m0.x, m0.y); for (var i = 0; i < n; i++) { var m = mid(pts[i], pts[(i + 1) % n]); g.quadraticCurveTo(pts[i].x, pts[i].y, m.x, m.y); } g.closePath(); }
  function mid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  function hullS(pts) { return Lb.hull(pts.map(function (p) { return { x: p.x, y: p.y }; })); }
  /* screen-space light direction for a part whose surface normal sweeps across its width: decide which edge faces the light */
  function edgeLit(B, a, nWorld) { return lit(nWorld); }
  /* a painted limb segment: soft 5-stop shading across the form (lit edge / base / core shadow / reflected light), folds, texture, thin line */
  function limb(g, B, A3, B3, ra, rb, pal, lw, o) {
    o = o || {}; var A = P(B, A3), Bp = P(B, B3), S = o.S || 1, sl = pal === PAL.shoe ? 1 : (P2.slim || 0.87), rA = ra * A.k * S * sl, rB = rb * Bp.k * S * sl; /* slim street-fighter build (Erik t1059u) */ if (rA < 0.3) return;
    var q = tapered(g, A, Bp, rA, rB), axis = nrm(sub(B3, A3)), side = nrm(cross(axis, sub(B.p, A3))), sl = dot(side, LIGHT) > 0 ? 1 : -1; /* which screen side faces the light */
    var probe = P(B, add(A3, mul(side, 0.05))), sx = probe.x - A.x, sy = probe.y - A.y, sd = (sx * q.nx + sy * q.ny) >= 0 ? 1 : -1; /* screen sign of +side */
    var dirS = sl * sd, cx = (A.x + Bp.x) / 2, cy = (A.y + Bp.y) / 2, rr = Math.max(rA, rB) * 1.05;
    g.fillStyle = grad3(g, cx + q.nx * rr * dirS, cy + q.ny * rr * dirS, cx - q.nx * rr * dirS, cy - q.ny * rr * dirS, [pal[0], pal[1], pal[2], pal[3], pal[2]], [0, 0.22, 0.55, 0.84, 1]); g.fill();
    g.save(); g.clip();
    if (o.folds) { var R = seed(o.seed || 3); g.lineCap = 'round'; for (var i = 0; i < o.folds; i++) { var u = 0.15 + R() * 0.75, w0 = (R() - 0.5) * 1.4, px = A.x + (Bp.x - A.x) * u, py = A.y + (Bp.y - A.y) * u, rl = rA + (rB - rA) * u, ang = 0.5 + R() * 0.5;
        g.strokeStyle = 'rgba(5,6,18,' + (0.28 + R() * 0.25) + ')'; g.lineWidth = Math.max(1, rl * (0.12 + R() * 0.12)); g.beginPath(); g.moveTo(px + q.nx * rl * w0 - q.ux * rl * 0.2, py + q.ny * rl * w0 - q.uy * rl * 0.2);
        g.quadraticCurveTo(px + q.nx * rl * (w0 - 0.4 * dirS) + q.ux * rl * ang * 0.4, py + q.ny * rl * (w0 - 0.4 * dirS) + q.uy * rl * ang * 0.4, px - q.nx * rl * dirS * 0.9 + q.ux * rl * ang, py - q.ny * rl * dirS * 0.9 + q.uy * rl * ang); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,' + (0.05 + R() * 0.08) + ')'; g.lineWidth = Math.max(0.8, rl * 0.07); g.stroke(); } }
    g.strokeStyle = pal[0]; g.globalAlpha = 0.55; g.lineWidth = Math.max(1, Math.min(rA, rB) * 0.16); g.beginPath(); g.moveTo(A.x + q.nx * rA * 0.72 * dirS, A.y + q.ny * rA * 0.72 * dirS); g.lineTo(Bp.x + q.nx * rB * 0.72 * dirS, Bp.y + q.ny * rB * 0.72 * dirS); g.stroke(); g.globalAlpha = 1;
    if (o.rim > 0) { g.strokeStyle = 'rgba(255,150,60,' + o.rim + ')'; g.lineWidth = Math.max(1.5, Math.min(rA, rB) * 0.3); g.beginPath(); g.moveTo(A.x - q.nx * rA * 0.85 * dirS, A.y - q.ny * rA * 0.85 * dirS); g.lineTo(Bp.x - q.nx * rB * 0.85 * dirS, Bp.y - q.ny * rB * 0.85 * dirS); g.stroke(); }
    texture(g, 0.9); g.restore();
    tapered(g, A, Bp, rA, rB); g.strokeStyle = LINE; g.lineWidth = lw; g.stroke(); return { A: A, B: Bp, q: q, rA: rA, rB: rB, dirS: dirS };
  }
  /* ---------- secondary motion (deterministic, from the shot timeline: velocity of the rig + impulses at each contact) ---------- */
  function dyn(J) {
    var s = P2.s, tw = P2.tw || 0, tr = P2.tr || 0, out = { v: [0, 0, 0], whip: 0, whipDir: [0, 0, 1], sqR: 0, sqL: 0, roll: 0, drive: null };
    if (s && SHX && SHX.solveAt) { var Jp = SHX.solveAt(s, tw - 33);
      /* hair drive = damped-spring response to head motion: exponentially weighted head velocity over ~220 ms (no raw acceleration term, outliers from pose cuts rejected) */
      var vs = [0, 0, 0], ws = 0, prev = J.head; for (var k = 1; k <= 11; k++) { var Jk = SHX.solveAt(s, tw - k * 20), vk = mul(sub(prev, Jk.head), 1000 / 20); prev = Jk.head; var m = Math.hypot(vk[0], vk[1], vk[2]); if (m > 9) { break; } var wk = Math.exp(-k / 4); vs = add(vs, mul(vk, wk)); ws += wk; }
      var vv = ws > 0 ? mul(vs, 1 / ws) : [0, 0, 0], vm = Math.hypot(vv[0], vv[1], vv[2]); if (vm > 3) vv = mul(vv, 3 / vm); out.v = mul(vv, 0.85);
      out.vp = mul(sub(J.pel, Jp.pel), 30); out.fR = sub(J.fiR, Jp.fiR); out.fL = sub(J.fiL, Jp.fiL);
      (s.hits || []).forEach(function (h) { var d = tw - h.t; if (d < -20 || d > 700) return; var k = d < 0 ? 0 : (1 - Math.exp(-d / 25)) * Math.exp(-d / 170) * Math.cos(d / 52) * (h.big >= 1 ? 1.25 : 0.85); /* critically-ish damped whip, one overshoot */
        out.whip += k; if (d >= 0 && d < 140) { var sq = d < 40 ? d / 40 : 1 - (d - 40) / 100; if (h.arm === 'R') out.sqR = Math.max(out.sqR, sq); else if (h.arm === 'L') out.sqL = Math.max(out.sqL, sq); } }); }
    out.idle = tr; return out;
  }
  /* ---------- hair: 26 painted clumps rooted on the scalp in head space, each with its own spring lag ---------- */
  var CLUMPS = (function () { var R = seed(1717), c = [];
    for (var i = 0; i < 34; i++) { var th = -PI * 1.05 + (i / 33) * PI * 1.1 + (R() - 0.5) * 0.25, ph = -0.25 + R() * 1.3; if (i % 4 === 0) ph = 0.8 + R() * 0.35; /* same rounded spiky mass as the board model (Erik t1065u) */
      c.push({ th: th, ph: ph, L: (0.07 + R() * 0.075 + (ph > 0.8 ? 0.02 : 0)) * (0.6 + 0.4 * Math.abs(Math.sin(th))), w: 0.052 + R() * 0.032, curl: (R() - 0.5) * 1.1, droop: 0.15 + R() * 0.35, lag: 0.6 + R() * 0.8, sd: i }); }
    for (var j = 0; j < 8; j++) c.push({ th: -PI * 0.15 + (R() - 0.5) * 1.6, ph: 0.2 + R() * 0.9, L: 0.035 + R() * 0.03, w: 0.05, curl: (R() - 0.5) * 1.4, droop: 0.1, lag: 0.5, sd: 40 + j, top: 1 });
    return c; })();
  function hair(g, B, J, lw, D, glowA) {
    var S = J.S, hc = J.head, up = J.up, fw = nrm(J.hf), rt = nrm(cross(up, fw)), Hd = P(B, hc), hr = 0.105;
    /* base mass */
    var mass = []; for (var a = 0; a < 20; a++) { var an = a / 20 * 2 * PI, d = add(add(mul(rt, Math.cos(an) * 0.135), mul(up, Math.sin(an) * 0.13 + 0.025)), mul(fw, -0.05)); mass.push(P(B, add(hc, mul(d, S)))); }
    var bp = hullS(mass); smoothClosed(g, bp); g.fillStyle = PAL.hair[2]; g.fill(); g.save(); g.clip(); var gr = g.createRadialGradient(Hd.x - Hd.k * 0.03 * S, Hd.y - Hd.k * 0.05 * S, 1, Hd.x, Hd.y, Hd.k * 0.13 * S); gr.addColorStop(0, PAL.hair[1]); gr.addColorStop(1, PAL.hair[3]); g.fillStyle = gr; g.fillRect(Hd.x - 400, Hd.y - 400, 800, 800); g.restore();
    /* clump list in 3D, sorted far -> near */
    var t = (D.idle || 0) / 1000, wv = D.v || [0, 0, 0], items = CLUMPS.map(function (c) {
      var dir = nrm(add(add(mul(rt, Math.cos(c.th) * Math.cos(c.ph)), mul(fw, Math.sin(c.th) * Math.cos(c.ph))), mul(up, Math.sin(c.ph))));
      if (dot(dir, fw) > 0.55 && c.ph < 0.6) dir = nrm(add(dir, mul(fw, -0.9))); /* the bangs fall forward, out of sight from behind */
      var root3 = add(hc, mul(dir, hr * 0.92 * S)), outw = add(add(mul(dir, 1), mul(up, -c.droop)), mul(fw, -0.25)), sway = add(mul(rt, (Math.sin(t * 1.25 + c.sd * 0.15) * 0.6 + Math.sin(t * 0.7 + 1.3) * 0.4) * 0.006), mul(up, Math.cos(t * 0.95 + c.sd * 0.15) * 0.0035));
      var lagV = mul(wv, -0.035 * c.lag), whip = mul(add(D.whipDir, mul(up, 0.3)), -0.03 * D.whip * c.lag); /* hair trails motion, then whips through on impact */
      var tip3 = add(add(add(add(root3, mul(nrm(outw), c.L * S)), mul(lagV, S)), mul(whip, S)), sway), mid3 = add(add(root3, mul(nrm(add(outw, mul(rt, c.curl * 0.4))), c.L * 0.55 * S)), mul(add(lagV, whip), 0.4 * S));
      var side3 = nrm(cross(dir, up)); if (!isFinite(side3[0])) side3 = rt;
      return { c: c, z: P(B, tip3).z + P(B, root3).z - (c.top ? 1 : 0), R0: P(B, add(root3, mul(side3, c.w * S))), R1: P(B, add(root3, mul(side3, -c.w * S))), M: P(B, mid3), T: P(B, tip3), l: lit(dir), dir: dir };
    }).sort(function (a, b) { return b.z - a.z; });
    items.forEach(function (it) {
      var R0 = it.R0, R1 = it.R1, M = it.M, T = it.T, c = it.c; g.beginPath(); g.moveTo(R0.x, R0.y); g.quadraticCurveTo(M.x + (R0.x - R1.x) * 0.3, M.y + (R0.y - R1.y) * 0.3, T.x, T.y); g.quadraticCurveTo(M.x - (R0.x - R1.x) * 0.3, M.y - (R0.y - R1.y) * 0.3, R1.x, R1.y); g.closePath();
      var lt = it.l; g.fillStyle = grad3(g, (R0.x + R1.x) / 2, (R0.y + R1.y) / 2, T.x, T.y, [PAL.hair[3], lt > 0.55 ? PAL.hair[1] : PAL.hair[2], PAL.hair[2]], [0, 0.55, 1]); g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(95,110,155,' + (0.1 + lt * 0.3) + ')'; g.lineWidth = Math.max(1, Math.hypot(R0.x - R1.x, R0.y - R1.y) * 0.16); g.lineCap = 'round'; g.beginPath(); g.moveTo(R0.x * 0.7 + R1.x * 0.3, R0.y * 0.7 + R1.y * 0.3); g.quadraticCurveTo(M.x, M.y, T.x * 0.85 + M.x * 0.15, T.y * 0.85 + M.y * 0.15); g.stroke();
      if (glowA > 0) { g.strokeStyle = 'rgba(255,140,50,' + glowA * 0.55 + ')'; g.lineWidth *= 1.6; g.beginPath(); g.moveTo(R1.x, R1.y); g.quadraticCurveTo(M.x - (R0.x - R1.x) * 0.3, M.y - (R0.y - R1.y) * 0.3, T.x, T.y); g.stroke(); }
      g.restore(); g.strokeStyle = "rgba(8,6,14,.75)"; g.lineWidth = lw * 0.5; g.lineJoin = "round"; g.beginPath(); g.moveTo(R0.x, R0.y); g.quadraticCurveTo(M.x + (R0.x - R1.x) * 0.3, M.y + (R0.y - R1.y) * 0.3, T.x, T.y); g.quadraticCurveTo(M.x - (R0.x - R1.x) * 0.3, M.y - (R0.y - R1.y) * 0.3, R1.x, R1.y); g.stroke();
    });
  }
  function headRear(g, B, J, lw, D, glowA) {
    var S = J.S, v = CH.headView(B, J), h = v.h, r = v.r, d = v.d;
    /* ONE model (Erik t1065u): same head + hair painter as the board / standing Ryo; motion lag + impact whip as a screen offset */
    if (root.P2_BOARDFIG && root.P2_BOARDFIG.head && P2.oneHead !== false) { var wv = D.v || [0, 0, 0], off = add(mul(wv, -0.035), mul(add(D.whipDir || [0, 0, 1], mul(J.up, 0.3)), -0.03 * (D.whip || 0))), H0 = P(B, J.head), H1 = P(B, add(J.head, mul(off, S)));
      root.P2_BOARDFIG.head(g, B, J, { t: D.idle || 0, hairV: [H1.x - H0.x, H1.y - H0.y], lw: lw * 1.15 }); return; }
    /* skull / nape skin under the hair, the near ear */
    g.beginPath(); g.ellipse(h.x, h.y + r * 0.25, r * 0.78, r * 0.85, 0, 0, 2 * PI); g.fillStyle = grad3(g, h.x - r, h.y - r, h.x + r, h.y + r, [PAL.skin[1], PAL.skin[2], PAL.skin[3]], [0, 0.6, 1]); g.fill();
    var ex = h.x + d[0] * r * 0.8, ey = h.y + r * 0.25; g.beginPath(); g.ellipse(ex, ey, r * 0.16, r * 0.26, d[0] * 0.25, 0, 2 * PI); g.fillStyle = grad3(g, ex - r * 0.2, ey, ex + r * 0.2, ey, [PAL.skin[1], PAL.skin[2]]); g.fill(); g.strokeStyle = PAL.skin[3]; g.lineWidth = lw * 0.6; g.stroke();
    hair(g, B, J, lw, D, glowA);
  }
  /* ---------- fist: painted, with knuckle ridges + thumb wrap; squash along the punch on contact; motion smear behind it ---------- */
  function fist(g, B, J, fi, el, side, lw, D, glow) {
    var F = P(B, fi), Wr = P(B, add(fi, mul(nrm(sub(el, fi)), 0.07))), S = J.S, r = 0.074 * F.k * S, q = seg2(Wr, F), sq = side === 'R' ? D.sqR : D.sqL;
    var vel = side === 'R' ? D.fR : D.fL, vs = vel ? P(B, add(fi, mul(vel, -2.2))) : F, sm = Math.hypot(vs.x - F.x, vs.y - F.y);
    if (sm > r * 1.2) { g.save(); var gr = g.createLinearGradient(vs.x, vs.y, F.x, F.y); gr.addColorStop(0, 'rgba(255,170,90,0)'); gr.addColorStop(1, glow ? 'rgba(255,190,110,.55)' : 'rgba(230,220,255,.4)'); g.fillStyle = gr; var s2 = seg2(vs, F); g.beginPath(); g.moveTo(vs.x, vs.y); g.lineTo(F.x + s2.nx * r, F.y + s2.ny * r); g.lineTo(F.x - s2.nx * r, F.y - s2.ny * r); g.closePath(); g.fill(); g.restore(); }
    if (glow && glow.a > 0) { CH.fireGlow(g, F.x, F.y, r * 2.6, glow.a, glow.t); fireSprite(g, F.x, F.y - r * 0.4, r * (3 + 4 * glow.a), glow.a, glow.t); }
    g.save(); g.translate(F.x, F.y); g.rotate(Math.atan2(q.uy, q.ux)); g.scale(1 - sq * 0.24, 1 + sq * 0.16);
    /* cuff */
    var cl = r * 1.25; g.beginPath(); g.moveTo(-cl * 1.15, -r * 0.95); g.lineTo(-r * 0.45, -r * 0.82); g.lineTo(-r * 0.45, r * 0.82); g.lineTo(-cl * 1.15, r * 0.95); g.closePath(); g.fillStyle = grad3(g, 0, -r, 0, r, [PAL.coat[1], PAL.coat[2], PAL.coat[3]]); g.fill(); g.strokeStyle = LINE; g.lineWidth = lw * 0.8; g.stroke();
    /* red tee band peeking at the cuff edge (matches the board model); no button, no gold (Erik t1065u) */ g.beginPath(); g.moveTo(-r * 0.75, -r * 0.9); g.lineTo(-r * 0.3, -r * 0.8); g.lineTo(-r * 0.3, r * 0.8); g.lineTo(-r * 0.75, r * 0.9); g.closePath(); g.fillStyle = PAL.tee[0]; g.fill();
    /* fist mass */
    g.beginPath(); g.moveTo(-r * 0.5, -r * 0.78); g.quadraticCurveTo(r * 0.55, -r * 1.02, r * 0.98, -r * 0.45); g.quadraticCurveTo(r * 1.15, r * 0.1, r * 0.92, r * 0.62); g.quadraticCurveTo(r * 0.3, r * 1.02, -r * 0.5, r * 0.78); g.closePath();
    var gr2 = g.createRadialGradient(r * 0.2, -r * 0.45, r * 0.1, 0, 0, r * 1.3); gr2.addColorStop(0, PAL.skin[0]); gr2.addColorStop(0.45, PAL.skin[1]); gr2.addColorStop(1, PAL.skin[3]); g.fillStyle = gr2; g.fill();
    g.save(); g.clip(); for (var i = 0; i < 4; i++) { var y = -r * 0.62 + i * r * 0.42; g.fillStyle = 'rgba(255,230,210,.55)'; g.beginPath(); g.ellipse(r * 0.78, y, r * 0.16, r * 0.15, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,60,50,.55)'; g.lineWidth = Math.max(0.8, r * 0.06); g.beginPath(); g.moveTo(r * 0.3, y + r * 0.2); g.lineTo(r * 0.95, y + r * 0.2); g.stroke(); }
    g.fillStyle = PAL.skin[2]; g.beginPath(); g.ellipse(r * 0.1, r * 0.55, r * 0.5, r * 0.22, -0.2, 0, 7); g.fill(); texture(g, 0.6); g.restore();
    g.strokeStyle = LINE; g.lineWidth = lw * 0.8; g.beginPath(); g.moveTo(-r * 0.5, -r * 0.78); g.quadraticCurveTo(r * 0.55, -r * 1.02, r * 0.98, -r * 0.45); g.quadraticCurveTo(r * 1.15, r * 0.1, r * 0.92, r * 0.62); g.quadraticCurveTo(r * 0.3, r * 1.02, -r * 0.5, r * 0.78); g.stroke();
    g.restore();
  }
  var FIRE = [];
  function fireSprite(g, x, y, s, a, t) { var im = P2.fireIm && P2.fireIm[Math.floor((t || 0) / 55) % P2.fireIm.length]; if (!im || !im.complete || !im.naturalWidth || a <= 0.02) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(-1.75 + Math.sin((t || 0) / 40) * 0.15); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); }
  /* ---------- the painted Ryo ---------- */
  function drawRyoP(g, B, J, glow) {
    var parts = [], S = J.S, k0 = P(B, J.che).k, lw = Lb.clamp(k0 * S * 0.0042, 1.1, 3.4), D = dyn(J), glowA = glow ? glow.a : 0;
    var up = J.up, lc = J.lc, lh = J.lh, fc = J.fc;
    D.whipDir = nrm(add(fc, mul(lc, -0.3)));
    function z(p) { return P(B, p).z; }
    function W3(base, l, u, f) { return add(base, add(add(mul(lc, l * S), mul(up, u * S)), mul(fc, f * S))); }
    function H3(base, l, u, f) { return add(base, add(add(mul(lh, l * S), mul(up, u * S)), mul(J.fh, f * S))); }
    /* shoulder roll: the driving shoulder rises and pushes forward with the extension */
    var extR = Lb.clamp((Lb.len(sub(J.fiR, J.shR)) / S - 0.32) / 0.22, 0, 1), extL = Lb.clamp((Lb.len(sub(J.fiL, J.shL)) / S - 0.32) / 0.22, 0, 1);
    var shR = add(J.shR, add(mul(up, 0.035 * extR * S), mul(fc, 0.04 * extR * S))), shL = add(J.shL, add(mul(up, 0.035 * extL * S), mul(fc, 0.04 * extL * S)));
    function push(zv, f) { parts.push({ z: zv, f: f }); }
    /* legs */
    function leg(hp, kn, an, to, sd) { push((z(hp) + z(kn)) / 2, function () { limb(g, B, hp, kn, 0.082, 0.064, PAL.pants, lw, { S: S, folds: 3, seed: sd }); });
      push((z(kn) + z(an)) / 2 - 0.002, function () { limb(g, B, kn, an, 0.064, 0.052, PAL.pants, lw, { S: S, folds: 2, seed: sd + 5 }); });
      push((z(an) + z(to)) / 2 - 0.004, function () { limb(g, B, an, to, 0.058, 0.052, PAL.shoe, lw, { S: S }); var A = P(B, an), T = P(B, to); g.strokeStyle = PAL.shoe[3]; g.lineWidth = Math.max(1, 0.014 * A.k * S); g.beginPath(); g.moveTo(A.x, A.y + 0.035 * A.k * S); g.lineTo(T.x, T.y + 0.035 * T.k * S); g.stroke(); }); }
    leg(J.hpL, J.knL, J.anL, J.toL, 11); leg(J.hpR, J.knR, J.anR, J.toR, 21);
    /* arms: upper + lower sleeve (separate layers), then the fist */
    function arm(sh, el, fi, side, sd) { var wr = add(fi, mul(nrm(sub(el, fi)), 0.07)), rim = glow && glow.side === side ? glowA * 0.8 : glowA * 0.25;
      push((z(sh) + z(el)) / 2 - 0.01, function () { limb(g, B, sh, el, 0.07, 0.058, PAL.coat, lw, { S: S, folds: 2, seed: sd, rim: rim }); });
      push((z(el) + z(wr)) / 2 - 0.012, function () { limb(g, B, el, wr, 0.06, 0.052, PAL.coat, lw, { S: S, folds: 3, seed: sd + 9, rim: rim }); var E = P(B, el); g.strokeStyle = 'rgba(5,6,18,.5)'; g.lineWidth = lw * 0.8; g.beginPath(); g.arc(E.x, E.y, 0.03 * E.k * S, 0.3, 2.4); g.stroke(); });
      var F = P(B, fi); push(F.z - 0.02, function () { fist(g, B, J, fi, el, side, lw, D, glow && glow.side === side ? glow : null); }); }
    arm(shL, J.elL, J.fiL, 'L', 31); arm(shR, J.elR, J.fiR, 'R', 41);
    /* coat back + tails + collar + head (one group, drawn at the torso depth) */
    var vp = D.vp || [0, 0, 0], flap = Math.sin((D.idle || 0) / 140) * 0.012 + Lb.clamp(-dot(vp, fc) * 0.05, -0.06, 0.08) + D.whip * 0.02, flapS = Lb.clamp(dot(vp, lh) * 0.05, -0.05, 0.05);
    var tz = (z(J.che) + z(J.pel)) / 2;
    push(tz, function () {
      var farL = z(J.shL) > z(J.shR), fs = farL ? -1 : 1;
      var tb = [H3(J.pel, -0.14, -0.06, -0.085), H3(J.pel, 0.14, -0.06, -0.085), H3(J.pel, 0.135, -0.115, -0.08), H3(J.pel, -0.135, -0.115, -0.08)].map(function (p) { return P(B, p); }); g.beginPath(); tb.forEach(function (p, i) { if (i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); }); g.closePath(); g.fillStyle = grad3(g, tb[0].x, tb[0].y, tb[1].x, tb[1].y, [PAL.tee[1], PAL.tee[0], PAL.tee[2]]); g.fill(); g.strokeStyle = LINE; g.lineWidth = lw * 0.7; g.stroke();
      /* back panel */
      var tp = [W3(shL, -0.06, 0.03, 0), W3(shR, 0.06, 0.03, 0), W3(shL, -0.06, -0.02, 0.03), W3(shR, 0.06, -0.02, 0.03), W3(shL, -0.06, -0.02, -0.09), W3(shR, 0.06, -0.02, -0.09), W3(J.neck, -0.09, 0.0, -0.04), W3(J.neck, 0.09, 0.0, -0.04),
        W3(J.che, -0.17, -0.2, 0.03), W3(J.che, 0.17, -0.2, 0.03), W3(J.che, -0.17, -0.2, -0.1), W3(J.che, 0.17, -0.2, -0.1), H3(J.pel, -0.152, -0.085, 0.03), H3(J.pel, 0.152, -0.085, 0.03), H3(J.pel, -0.152, -0.085, -0.1), H3(J.pel, 0.152, -0.085, -0.1)].map(function (p) { return P(B, p); });
      var hl = hullS(tp); Lb.smoothPath(g, hl, 0.7);
      var Lp = P(B, W3(J.che, fs * -0.2, 0.05, -0.1)), Dp = P(B, H3(J.pel, fs * 0.25, -0.1, -0.05)); g.fillStyle = grad3(g, Lp.x, Lp.y, Dp.x, Dp.y, [PAL.coat[0], PAL.coat[1], PAL.coat[2], PAL.coat[3]], [0, 0.3, 0.62, 1]); g.fill();
      g.save(); g.clip();
      /* far-flank shadow, soft-edged by layering */
      var spT = P(B, W3(J.che, 0, 0.03, -0.11)), spB = P(B, H3(J.pel, 0, -0.085, -0.11)), fE = P(B, W3(farL ? shL : shR, fs * 0.14, -0.1, 0)), fH = P(B, H3(J.pel, fs * 0.32, -0.1, 0));
      for (var L2 = 0; L2 < 3; L2++) { var u = 0.25 + L2 * 0.25; g.fillStyle = 'rgba(8,10,28,.22)'; g.beginPath(); g.moveTo(spT.x + (fE.x - spT.x) * (1 - u) * 0.6, spT.y); g.lineTo(fE.x, fE.y); g.lineTo(fH.x, fH.y); g.lineTo(spB.x + (fH.x - spB.x) * (1 - u) * 0.6, spB.y); g.closePath(); g.fill(); }
      /* shoulder blades catch the light */
      [shL, shR].forEach(function (sh, i) { var c = P(B, W3(sh, (i ? -1 : 1) * 0.07, -0.08, -0.1)), rr = 0.09 * c.k * S, gr = g.createRadialGradient(c.x, c.y, 1, c.x, c.y, rr); gr.addColorStop(0, 'rgba(120,140,200,' + ((i ? farL : !farL) ? 0.38 : 0.12) + ')'); gr.addColorStop(1, 'rgba(120,140,200,0)'); g.fillStyle = gr; g.fillRect(c.x - rr, c.y - rr, rr * 2, rr * 2); });
      /* tension folds: from the driving shoulder down across the back to the opposite hip */
      var tw = Lb.clamp(Math.abs((J.p.yc || 0) - (J.p.yh || 0)) * 1.4 + Math.max(extR, extL) * 0.5, 0, 1.2), dsh = extR >= extL ? shR : shL, ds = extR >= extL ? 1 : -1;
      if (tw > 0.05) { var R = seed(77); g.lineCap = 'round'; for (var i = 0; i < 5; i++) { var a0 = P(B, W3(dsh, -ds * (0.04 + i * 0.03), -0.04 - i * 0.03, -0.1)), a1 = P(B, H3(J.pel, -ds * (0.05 + i * 0.035), 0.08 + i * 0.02, -0.11)), m = P(B, W3(J.che, -ds * 0.02 * i, -0.12 - i * 0.02, -0.12));
          g.strokeStyle = 'rgba(5,6,20,' + (0.3 * tw) + ')'; g.lineWidth = lw * (1.6 - i * 0.18); g.beginPath(); g.moveTo(a0.x, a0.y); g.quadraticCurveTo(m.x, m.y, a1.x, a1.y); g.stroke(); g.strokeStyle = 'rgba(140,160,220,' + 0.14 * tw + ')'; g.lineWidth = lw * 0.6; g.beginPath(); g.moveTo(a0.x + 2, a0.y - 1); g.quadraticCurveTo(m.x + 2, m.y - 1, a1.x + 2, a1.y - 1); g.stroke(); } }
      /* center seam, vent, side seams, hem */
      g.strokeStyle = 'rgba(6,8,22,.6)'; g.lineWidth = lw * 0.6; g.beginPath(); g.moveTo(spT.x, spT.y); g.lineTo(spB.x, spB.y); g.stroke();
      
      if (glowA > 0) { var fp = P(B, J.fiR), gr3 = g.createRadialGradient(fp.x, fp.y, 1, fp.x, fp.y, 0.7 * fp.k * S); gr3.addColorStop(0, 'rgba(255,140,50,' + 0.5 * glowA + ')'); gr3.addColorStop(1, 'rgba(255,106,42,0)'); g.fillStyle = gr3; g.fillRect(fp.x - 600, fp.y - 600, 1200, 1200); }
      texture(g, 1);
      /* same rim language as the board model: cool light on the screen-left edge, fox-fire on the screen-right edge */
      var hx = hl.map(function (p) { return p.x; }), mnx = Math.min.apply(0, hx), mxx = Math.max.apply(0, hx); Lb.smoothPath(g, hl, 0.7); var rg2 = g.createLinearGradient(mnx, 0, mxx, 0); rg2.addColorStop(0, 'rgba(170,186,230,.85)'); rg2.addColorStop(0.3, 'rgba(170,186,230,0)'); rg2.addColorStop(0.7, 'rgba(255,140,52,0)'); rg2.addColorStop(1, 'rgba(255,140,52,.85)'); g.strokeStyle = rg2; g.lineWidth = lw * 3.2; g.stroke();
      g.restore(); Lb.smoothPath(g, hl, 0.7); g.strokeStyle = LINE; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke();
      /* regular gakuran (Erik t1064u): hip-length, straight hem, centre back seam; red tee shows slightly under the hem (drawn first, below) */
      /* neck + stand collar */
      var N0 = P(B, J.neck), Hh = P(B, J.head); var nq = tapered(g, N0, { x: N0.x + (Hh.x - N0.x) * 0.55, y: N0.y + (Hh.y - N0.y) * 0.55 }, 0.05 * N0.k * S, 0.046 * Hh.k * S); g.fillStyle = grad3(g, N0.x - 10, N0.y, N0.x + 10, N0.y, [PAL.skin[1], PAL.skin[2], PAL.skin[3]]); g.fill(); g.strokeStyle = LINE; g.lineWidth = lw * 0.8; g.stroke();
      var cp = [W3(J.neck, -0.08, -0.015, -0.015), W3(J.neck, 0.08, -0.015, -0.015), W3(J.neck, 0, -0.005, -0.08), W3(J.neck, 0, 0.05, -0.072), W3(J.neck, -0.075, 0.045, -0.005), W3(J.neck, 0.075, 0.045, -0.005)].map(function (p) { return P(B, p); });
      var ch = hullS(cp); Lb.smoothPath(g, ch, 0.6); g.fillStyle = grad3(g, ch[0].x, ch[0].y - 10, ch[0].x, ch[0].y + 14, [PAL.coat[0], PAL.coat[2], PAL.coat[3]]); g.fill(); g.strokeStyle = LINE; g.lineWidth = lw * 0.9; g.stroke();
      var v = CH.headView(B, J); if (v.away && v.side < 0.9) headRear(g, B, J, lw, D, glowA); else P2.oldHead && P2.oldHead(g, B, J, lw);
    });
    parts.sort(function (a, b) { return b.z - a.z; }); parts.forEach(function (p) { p.f(); });
  }
  P2.drawRyo = drawRyoP; P2.oldDrawRyo = CH.drawRyo;
  CH.drawRyo = function (g, B, J, glow) { return (P2.on ? drawRyoP : P2.oldDrawRyo)(g, B, J, glow); };
  /* render wrapper: hand the shot + times to the painter (secondary motion is a pure function of the timeline) */
  /* ONE Ryo model (Erik t1065u): close-up shots solve Ryo with the same slim build as the v4 board/standing figure */
  var KS = root.P2_RYO_SCALE || (root.P2_RYO_SCALE = 0.81);
  /* Erik t1067u (shorter Ryo) in the close-ups: the over-the-shoulder cameras are rigged to Ryo, so scaling him AND his camera by KS is the
     same picture as keeping him and making the foe 1/KS taller (about the foe's own feet). That keeps the framing and the moves; his fists
     now land on a taller foe's jaw/upper chest. Same build otherwise. */
  P2.BUILD = { yaw: 0.24, tor: 0.42, sw: 0.155, ua: 0.27, fa: 0.27 }; P2.FOE_K = 1 + (1 / KS - 1) * 0.5; /* half-way (~1.12): low OTS camera already sells the height; full 1.23 put the single jab below the belt */
  var solve0 = Lb.solve; if (!Lb._p2wrap) { Lb._p2wrap = 1; Lb.solve = function (p, R) { if (P2.inShot && P2.on !== false && R && R.yaw === 0.24 && !R.tor && !R.s) R = Object.assign({}, R, P2.BUILD); return solve0.call(this, p, R); }; }
  var render0 = SHX.render; SHX.render = function (g, s, t, imgs, W, H) { P2.s = s; P2.tr = t; P2.tw = SHX.warpT(s, t); P2.inShot = s && s.who !== 'aoi'; try { return render0.apply(this, arguments); } finally { P2.inShot = false; } };
  /* the crisp high-res enemy painting in the close-up: neck split tuned per source */
  /* hi-res enemy: posed (body + snapped head) on an OPAQUE offscreen copy, hit tint composited source-atop, then blitted at alpha 1 (no ghosting) */
  var EOC = null;
  function hitTint(E) { var s = P2.s, tw = P2.tw || 0, w = 0, r = 0;
    ((s && s.hits) || []).forEach(function (h) { var dt = tw - h.t; if (dt < 0 || dt > 260) return; var big = (h.big || 0) >= 1 ? 1 : 0;
      if (dt < 55) w = Math.max(w, (0.8 + 0.1 * big) * (1 - dt / 70)); else r = Math.max(r, (0.26 + 0.06 * big) * Math.max(0, 1 - (dt - 55) / 150)); });
    return { w: Math.min(0.9, w), r: Math.min(0.32, r) }; }
  function drawEnemyHi(g, B, E, im) {
    var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, Hm = E.h || 1.86, neck = ih * (E.neck || 0.15);
    var base = [E.x, E.lift || 0, E.z + (E.back || 0)], F = P(B, base), T = P(B, add(base, [0, Hm, 0])), ph = Math.hypot(T.x - F.x, T.y - F.y) * (E.sq || 1), s = ph / ih;
    var G = P(B, [E.x, 0, E.z + (E.back || 0)]); g.save(); g.globalAlpha = 0.35 * Math.max(0, Math.min(1, 1 - (E.lift || 0) * 2)); g.fillStyle = '#05040a'; g.beginPath(); g.ellipse(G.x, G.y, iw * s * 0.45, iw * s * 0.1, 0, 0, 2 * PI); g.fill(); g.restore();
    var ow = Math.ceil(iw * 1.5), oh = Math.ceil(ih * 1.15), ox = ow / 2, oy = oh - 2;
    if (!EOC) EOC = document.createElement('canvas'); if (EOC.width !== ow || EOC.height !== oh) { EOC.width = ow; EOC.height = oh; }
    var x = EOC.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, ow, oh);
    var snap = E.snap || 0, sd = E.snapDir || 1; x.translate(ox, oy);
    x.drawImage(im, 0, neck, iw, ih - neck, -iw / 2, -ih + neck, iw, ih - neck);
    x.save(); x.translate(0, -ih + neck); x.rotate(-snap * 0.32 * sd); x.translate(snap * 4 * sd, -snap * ih * 0.035); x.scale(1, 1 - snap * 0.12); x.drawImage(im, 0, 0, iw, neck + 2, -iw / 2, -neck, iw, neck + 2); x.restore();
    var ht = hitTint(E); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
    if (ht.r > 0.01) { x.globalAlpha = ht.r; x.fillStyle = '#ff2a22'; x.fillRect(0, 0, ow, oh); }
    if (ht.w > 0.01) { x.globalAlpha = ht.w; x.fillStyle = '#ffffff'; x.fillRect(0, 0, ow, oh); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; P2.lastTint = ht;
    g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.translate(F.x, F.y + ih * s * 0.03); g.rotate((E.rot || 0) + Math.atan2(T.x - F.x, -(T.y - F.y))); g.scale(s * (E.flip ? -1 : 1), s);
    g.drawImage(EOC, -ox, -oy); g.restore();
    return { face: P(B, add(base, [0, Hm * 0.86, 0])), body: P(B, add(base, [0, Hm * 0.55, 0])), feet: F, s: s }; }
  var de0 = CH.drawEnemy; CH.drawEnemy = function (g, B, E, imgs) { if (P2.inShot && P2.FOE_K) E = Object.assign({}, E, { h: (E.h || 1.86) * P2.FOE_K }); var hi = imgs && (imgs.hi || ((E.hurt > 0.5 && imgs.hurt) ? imgs.hurt : imgs.fig)); if (P2.on !== false && hi && (hi.naturalWidth || hi.width) && !E.sil) { P2.ePath = imgs.hi ? 'hi' : 'fig'; E = Object.assign({}, E, { neck: imgs.hi ? (imgs.neck || 0.15) : (E.neck || 0.25) }); return drawEnemyHi(g, B, E, hi); } if (imgs && imgs.hi) imgs = { fig: imgs.hi, hurt: null }; return de0.call(this, g, B, E, imgs); };
})(typeof window !== 'undefined' ? window : this);
