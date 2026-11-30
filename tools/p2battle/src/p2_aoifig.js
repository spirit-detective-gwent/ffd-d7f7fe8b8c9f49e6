/* painted2 AOI painter: ONE model for the board figure, the standing figure and the over-the-shoulder close-ups (scale-free: every size is
 * derived from the projected head scale, so the same parts, build, head, ponytail and palette are drawn at 90 px or at 700 px).
 * Back / 3-4 back view only (her face is only in the portrait). Faithful to her in-game design: dark-green sailor uniform (square sailor
 * collar with two white stripes on the back, long sleeves with white cuff stripes), brown belt, pleated dark-green skirt, dark knee socks,
 * black boots, long black high ponytail with a green tie, black-lacquer katana worn at the LEFT hip, drawn right-handed (iai), cyan blade light.
 * No gold, no buttons, no cape / tails / splits. Solid silhouette: a 3D torso hull + skirt hull + shoulder gussets are filled first.
 * Pure canvas code on the v1 rig (OTS_LIB.solve); no bitmaps, no generated art. */
(function (root) {
  var Lb = root.OTS_LIB, P = Lb.P, add = Lb.add, sub = Lb.sub, mul = Lb.mul, nrm = Lb.nrm, cross = Lb.cross, dot = Lb.dot, PI = Math.PI;
  var C = { line: '#0e0b15',
    top: ['#5d8a72', '#36614c', '#234535', '#142b21'], sleeve: ['#557f69', '#315a46', '#203f31', '#12271d'], skirt: ['#4f7c64', '#2e5341', '#1d3a2c', '#10241b'],
    stripe: '#f1f5f2', skin: ['#ffe2cc', '#f3c2a0', '#cf9172', '#8a5642'], sock: ['#33433b', '#1d2924', '#111915'], boot: ['#55555e', '#2a2a31', '#131317'],
    belt: ['#8a5e3a', '#5e3d23', '#372211'], hair: ['#46516e', '#202638', '#11141d', '#07080c'], hairHi: 'rgba(120,145,200,0.5)', tie: ['#3f7a62', '#1f4a3a'],
    saya: ['#45454f', '#1c1c22', '#0a0a0e'], wrap: '#2a2a33', wrapD: 'rgba(220,226,230,0.85)', tsuba: ['#62626c', '#2c2c33'], blade: '#f4fdff',
    rimC: 'rgba(185,205,240,0.9)', aura: '98,230,255' };
  function pt(B, v) { return P(B, v); }
  function cap(g, A, Bp, ra, rb) { var dx = Bp.x - A.x, dy = Bp.y - A.y, L = Math.hypot(dx, dy) || 1e-3, nx = -dy / L, ny = dx / L, an = Math.atan2(ny, nx);
    g.beginPath(); g.moveTo(A.x + nx * ra, A.y + ny * ra); g.lineTo(Bp.x + nx * rb, Bp.y + ny * rb); g.arc(Bp.x, Bp.y, rb, an, an - PI, true); g.lineTo(A.x - nx * ra, A.y - ny * ra); g.arc(A.x, A.y, ra, an + PI, an, true); g.closePath(); return { nx: nx, ny: ny, ux: dx / L, uy: dy / L, L: L }; }
  function lg(g, x0, y0, x1, y1, cols, st) { var gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach(function (c, i) { gr.addColorStop(st ? st[i] : i / (cols.length - 1), c); }); return gr; }
  function poly(g, ps) { g.beginPath(); g.moveTo(ps[0].x, ps[0].y); for (var i = 1; i < ps.length; i++) g.lineTo(ps[i].x, ps[i].y); g.closePath(); }
  function smooth(g, ps) { var n = ps.length; g.beginPath(); var m = { x: (ps[n - 1].x + ps[0].x) / 2, y: (ps[n - 1].y + ps[0].y) / 2 }; g.moveTo(m.x, m.y); for (var i = 0; i < n; i++) { var q = ps[(i + 1) % n]; g.quadraticCurveTo(ps[i].x, ps[i].y, (ps[i].x + q.x) / 2, (ps[i].y + q.y) / 2); } g.closePath(); }
  function stroke(g, w, c) { g.strokeStyle = c || C.line; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  function hull(ps) { var p = ps.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; }), lo = [], up = [];
    function cr(o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }
    p.forEach(function (q) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    for (var i = p.length - 1; i >= 0; i--) { var q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    lo.pop(); up.pop(); return lo.concat(up); }
  function fillHull(g, ps, fill, lw) { var h = hull(ps); if (h.length < 3) return h; poly(g, h); g.fillStyle = fill; g.fill(); if (lw) stroke(g, lw); return h; }
  /* shaded tube: lit edge on screen-left (cool rim), cyan aura rim on screen-right; NO outline of its own (one union outline per limb) */
  function tube(g, A, Bp, ra, rb, pal, o) { o = o || {}; var q = cap(g, A, Bp, ra, rb), s = q.nx < 0 ? 1 : -1, cx = (A.x + Bp.x) / 2, cy = (A.y + Bp.y) / 2, r = Math.max(ra, rb);
    g.fillStyle = lg(g, cx - q.nx * r * s, cy - q.ny * r * s, cx + q.nx * r * s, cy + q.ny * r * s, [pal[0], pal[1], pal[2], pal[3] || pal[2]], [0, 0.3, 0.75, 1]); g.fill();
    g.save(); g.clip(); if (o.rimL) { g.strokeStyle = o.rimL; g.lineWidth = Math.max(1, r * 0.32); g.beginPath(); g.moveTo(A.x - q.nx * ra * 0.8 * s, A.y - q.ny * ra * 0.8 * s); g.lineTo(Bp.x - q.nx * rb * 0.8 * s, Bp.y - q.ny * rb * 0.8 * s); g.stroke(); }
    if (o.rimR) { g.strokeStyle = o.rimR; g.lineWidth = Math.max(1, r * 0.28); g.beginPath(); g.moveTo(A.x + q.nx * ra * 0.85 * s, A.y + q.ny * ra * 0.85 * s); g.lineTo(Bp.x + q.nx * rb * 0.85 * s, Bp.y + q.ny * rb * 0.85 * s); g.stroke(); }
    if (o.fold) { g.strokeStyle = 'rgba(6,12,9,.3)'; g.lineWidth = Math.max(0.8, r * 0.18); for (var i = 0; i < o.fold; i++) { var u = 0.3 + i * 0.28; g.beginPath(); g.moveTo(A.x + (Bp.x - A.x) * u - q.nx * r * 0.6 * s, A.y + (Bp.y - A.y) * u - q.ny * r * 0.6 * s); g.quadraticCurveTo(A.x + (Bp.x - A.x) * (u + 0.06), A.y + (Bp.y - A.y) * (u + 0.06), A.x + (Bp.x - A.x) * (u + 0.02) + q.nx * r * 0.5 * s, A.y + (Bp.y - A.y) * (u + 0.02) + q.ny * r * 0.5 * s); g.stroke(); } }
    g.restore(); return q; }
  /* the union outline: every segment of a limb filled in line colour, slightly fatter, BEFORE the shaded tubes -> one continuous outline */
  function under(g, segs, lw) { g.fillStyle = C.line; segs.forEach(function (sg) { cap(g, sg[0], sg[1], sg[2] + lw * 0.9, sg[3] + lw * 0.9); g.fill(); }); }
  function Wc(J, base, x, y, z) { return add(base, add(add(mul(J.lc, x * J.S), mul(J.up, y * J.S)), mul(J.fc, z * J.S))); }
  function Hh(J, base, x, y, z) { return add(base, add(add(mul(J.lh, x * J.S), mul(J.up, y * J.S)), mul(J.fh, z * J.S))); }
  /* ---------- katana geometry (shared by every view): scabbard at the LEFT hip, hilt forward-up; drawn = hilt in the right hand along J.bd ---------- */
  function katana(J, drawn) { var S = J.S, mouth = Hh(J, J.pel, -0.15, 0.03, 0.12), sk = Math.max(0, Math.min(1, (0.95 - J.pel[1] / S - 0.1) / 0.25)), sDir = nrm(add(add(mul(J.fh, -0.8 - 0.15 * sk), [0, -0.56 + 0.42 * sk, 0]), mul(J.lh, -0.1))), sEnd = add(mouth, mul(sDir, 0.72 * S));
    var hDir = nrm(add(mul(J.fh, 0.85), add(mul(J.up, 0.35), mul(J.lh, 0.25)))), bd = J.bd || nrm(add(mul(J.fh, 0.8), mul(J.up, 0.3)));
    var hA = drawn ? add(J.fiR, mul(bd, -0.1 * S)) : add(mouth, mul(sDir, -0.02 * S)), hB = drawn ? add(J.fiR, mul(bd, 0.07 * S)) : add(mouth, mul(hDir, 0.24 * S));
    return { mouth: mouth, sEnd: sEnd, sDir: sDir, hA: hA, hB: hB, bd: bd, tip: drawn ? add(hB, mul(bd, 0.74 * S)) : null, grip: drawn ? J.fiR : add(mouth, mul(hDir, 0.13 * S)) }; }
  function drawSaya(g, B, K, u, lw, a0, a1) { var A = pt(B, add(K.mouth, mul(sub(K.sEnd, K.mouth), a0))), E = pt(B, add(K.mouth, mul(sub(K.sEnd, K.mouth), a1)));
    var ra = 0.024 * u, rb = 0.02 * u; cap(g, A, E, ra + lw * 0.8, rb + lw * 0.8); g.fillStyle = C.line; g.fill(); var q = tube(g, A, E, ra, rb, [C.saya[0], C.saya[1], C.saya[2], C.saya[2]], {});
    if (a1 > 0.97) { g.beginPath(); g.arc(E.x, E.y, rb * 1.05, 0, 2 * PI); g.fillStyle = C.saya[2]; g.fill(); } /* kojiri cap */
    g.save(); cap(g, A, E, ra, rb); g.clip(); g.strokeStyle = 'rgba(200,220,255,.28)'; g.lineWidth = Math.max(0.8, ra * 0.35); g.beginPath(); g.moveTo(A.x - q.nx * ra * 0.45, A.y - q.ny * ra * 0.45); g.lineTo(E.x - q.nx * rb * 0.45, E.y - q.ny * rb * 0.45); g.stroke(); g.restore(); }
  function drawHilt(g, B, K, u, lw, drawn) { var A = pt(B, K.hA), Bh = pt(B, K.hB), r = 0.021 * u; cap(g, A, Bh, r + lw * 0.8, r + lw * 0.8); g.fillStyle = C.line; g.fill(); var q = cap(g, A, Bh, r, r); g.fillStyle = C.wrap; g.fill();
    g.save(); g.clip(); g.strokeStyle = C.wrapD; g.lineWidth = Math.max(0.7, r * 0.22); for (var i = 1; i < 5; i++) { var x = A.x + (Bh.x - A.x) * i / 5, y = A.y + (Bh.y - A.y) * i / 5; g.beginPath(); g.moveTo(x + q.nx * r - q.ux * r * 0.5, y + q.ny * r - q.uy * r * 0.5); g.lineTo(x - q.nx * r + q.ux * r * 0.5, y - q.ny * r + q.uy * r * 0.5); g.stroke(); } g.restore();
    var ts = drawn ? Bh : A, an = Math.atan2(Bh.y - A.y, Bh.x - A.x) + PI / 2; g.beginPath(); g.ellipse(ts.x, ts.y, 0.038 * u, 0.017 * u, an, 0, 2 * PI); g.fillStyle = lg(g, ts.x - 4, ts.y - 4, ts.x + 4, ts.y + 4, [C.tsuba[0], C.tsuba[1]]); g.fill(); stroke(g, lw * 0.8); }
  function drawBlade(g, B, K, u, lw, glow) { var A0 = pt(B, K.hB), A2 = pt(B, K.tip), A1 = pt(B, add(add(K.hB, mul(K.bd, 0.4 * (K.tip ? 1 : 0) * 0.74)), [0, 0.02, 0])); var w = Math.max(1.4, 0.013 * u), dx = A2.x - A0.x, dy = A2.y - A0.y, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl * w, ny = dx / dl * w;
    A1 = { x: (A0.x + A2.x) / 2 + nx * 0.6, y: (A0.y + A2.y) / 2 + ny * 0.6 };
    if (glow > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(' + C.aura + ',' + (0.35 * glow).toFixed(3) + ')'; g.lineWidth = w * (3 + 3 * glow); g.lineCap = 'round'; g.beginPath(); g.moveTo(A0.x, A0.y); g.quadraticCurveTo(A1.x, A1.y, A2.x, A2.y); g.stroke(); g.restore(); }
    g.beginPath(); g.moveTo(A0.x + nx, A0.y + ny); g.quadraticCurveTo(A1.x + nx, A1.y + ny, A2.x, A2.y); g.quadraticCurveTo(A1.x - nx, A1.y - ny, A0.x - nx, A0.y - ny); g.closePath(); g.fillStyle = C.blade; g.fill(); stroke(g, Math.max(1, lw * 0.6));
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(' + C.aura + ',.9)'; g.lineWidth = Math.max(1.2, w * 0.7); g.beginPath(); g.moveTo(A0.x - nx * 0.55, A0.y - ny * 0.55); g.quadraticCurveTo(A1.x - nx * 0.55, A1.y - ny * 0.55, A2.x, A2.y); g.stroke(); g.restore(); }
  /* ---------- head + high ponytail (shared by every view) ---------- */
  function headGeo(B, J) { var up = J.up, hf = nrm(J.hf), hr = nrm(cross(up, hf)); return { up: up, hf: hf, hr: hr }; }
  function drawHead(g, B, J, o) { o = o || {}; var S = J.S, hp = pt(B, J.head), u = hp.k * S, lw = o.lw || Math.max(1.1, u * 0.012), t = (o.t || 0) / 1000, G = headGeo(B, J), up = G.up, hf = G.hf, hr = G.hr;
    var cf = nrm(sub(J.head, B.p)), rt = nrm(cross([0, 1, 0], cf)), vu = cross(cf, rt);
    function H(x, y, z) { return add(J.head, add(add(mul(hr, x * S), mul(up, y * S)), mul(hf, z * S))); }
    /* nape skin (hair is pulled up into the ponytail, so the nape shows) */
    var n0 = pt(B, H(0, -0.09, -0.02)), n1 = pt(B, H(0, -0.02, -0.03)); cap(g, n0, n1, 0.042 * u + lw * 0.8, 0.044 * u + lw * 0.8); g.fillStyle = C.line; g.fill(); cap(g, n0, n1, 0.042 * u, 0.044 * u); g.fillStyle = lg(g, n0.x - 0.05 * u, n0.y, n0.x + 0.05 * u, n0.y, [C.skin[1], C.skin[2], C.skin[3]]); g.fill();
    /* ears peek at the sides (only when the head turns) */
    [-1, 1].forEach(function (sd) { var e = pt(B, H(sd * 0.098, -0.01, -0.005)), hc = pt(B, J.head); if (Math.abs(e.x - hc.x) < 0.075 * u) return; g.beginPath(); g.ellipse(e.x, e.y, 0.017 * u, 0.028 * u, 0, 0, 2 * PI); g.fillStyle = C.skin[1]; g.fill(); stroke(g, lw * 0.6, C.skin[3]); });
    /* hair mass: sleek, pulled back (no spikes), with a side lock falling at each temple */
    var m = []; for (var a = 0; a < 22; a++) { var an = a / 22 * 2 * PI; m.push(pt(B, add(J.head, add(add(mul(rt, Math.cos(an) * 0.112 * S), mul(vu, (Math.sin(an) * 0.118 + 0.022) * S)), mul(cf, -0.03 * S))))); }
    /* jaw/cheek fill behind the side locks: closes the little gap between a lock tip, the nape and the collar at any head turn */
    (function () { var sw = o.hairV || [0, 0], Q = [n0, n1, hp]; [-1, 1].forEach(function (sd) { var L1 = pt(B, H(sd * 0.1, -0.11, 0.04)); Q.push({ x: L1.x + sw[0] * 0.5, y: L1.y + sw[1] * 0.3 }, pt(B, H(sd * 0.06, -0.1, 0.0))); });
      poly(g, hull(Q)); g.fillStyle = C.skin[2]; g.fill(); })();
    [-1, 1].forEach(function (sd) { var l0 = H(sd * 0.1, 0.0, 0.03), l1 = H(sd * 0.105, -0.12, 0.04), L0 = pt(B, l0), L1 = pt(B, l1); var sw = o.hairV || [0, 0]; L1 = { x: L1.x + sw[0] * 0.5, y: L1.y + sw[1] * 0.3 };
      cap(g, L0, L1, 0.026 * u + lw * 0.7, 0.008 * u + lw * 0.7); g.fillStyle = C.line; g.fill(); cap(g, L0, L1, 0.026 * u, 0.008 * u); g.fillStyle = C.hair[2]; g.fill(); });
    smooth(g, m); g.fillStyle = lg(g, hp.x - 0.1 * u, hp.y - 0.12 * u, hp.x + 0.1 * u, hp.y + 0.1 * u, [C.hair[1], C.hair[2], C.hair[3]], [0, 0.45, 1]); g.fill(); stroke(g, lw * 0.9);
    /* combed strands converging on the tie + sheen */
    var root3 = H(0, 0.085, -0.075), R = pt(B, root3); g.save(); smooth(g, m); g.clip(); g.lineCap = 'round';
    for (var k = 0; k < 7; k++) { var a0 = -PI * 0.15 - k / 6 * PI * 0.7, p0 = pt(B, add(J.head, add(add(mul(rt, Math.cos(a0) * 0.105 * S), mul(vu, (Math.sin(a0) * 0.11 + 0.02) * S)), mul(cf, -0.04 * S))));
      g.beginPath(); g.moveTo(p0.x, p0.y); g.quadraticCurveTo((p0.x + R.x) / 2 + (k - 3) * 0.004 * u, (p0.y + R.y) / 2, R.x, R.y); g.strokeStyle = k % 2 ? 'rgba(0,0,0,.35)' : C.hairHi; g.lineWidth = Math.max(0.8, u * 0.008); g.stroke(); }
    g.restore();
    drawTail(g, B, J, o, u, lw, t, root3, G);
  }
  /* the ponytail: a long tapered ribbon of 9 knots hanging down the back; damped-spring screen offset (o.hairV) grows toward the tip, plus a slow sway */
  function tailPts(B, J, o, u, t, root3, G) { var S = J.S, down = nrm(add(mul(G.up, -0.35), [0, -0.65, 0])), back = mul(G.hf, -1), sw = o.hairV || [0, 0], N = 9, out = [];
    for (var i = 0; i < N; i++) { var f = i / (N - 1), arc = Math.sin(Math.min(1, f * 2.2) * PI * 0.5);
      var p3 = add(root3, add(add(mul(back, (0.06 + 0.03 * f - 0.02 * f * f) * S * (i ? 1 : 0)), mul(G.up, 0.03 * S * (1 - arc) * (i ? 1 : 0))), mul(down, 0.6 * S * Math.max(0, f - 0.1))));
      var q = pt(B, p3), lag = Math.pow(f, 1.25) * 2.4, sway = Math.sin(t * 1.4 + f * 2.2) * 0.012 * u * f + Math.sin(t * 0.8 + 1.1) * 0.006 * u * f;
      out.push({ x: q.x + sw[0] * lag + sway, y: q.y + sw[1] * lag * 0.7 + Math.abs(sw[0]) * lag * 0.1, z: q.z }); }
    return out; }
  function drawTail(g, B, J, o, u, lw, t, root3, G) { var T = tailPts(B, J, o, u, t, root3, G), N = T.length, Lp = [], Rp = [];
    for (var i = 0; i < N; i++) { var a = T[Math.max(0, i - 1)], b = T[Math.min(N - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy) || 1, f = i / (N - 1), w = u * (0.028 + 0.062 * Math.sin(Math.min(1, f * 1.5) * PI * 0.6)) * (1 - 0.8 * Math.pow(f, 2.4)) * (1 + 0.08 * Math.sin(f * 11));
      Lp.push({ x: T[i].x - dy / dl * w, y: T[i].y + dx / dl * w }); Rp.push({ x: T[i].x + dy / dl * w, y: T[i].y - dx / dl * w }); }
    function path() { g.beginPath(); g.moveTo(Lp[0].x, Lp[0].y); for (var i = 1; i < N; i++) g.quadraticCurveTo(Lp[i - 1].x, Lp[i - 1].y, (Lp[i - 1].x + Lp[i].x) / 2, (Lp[i - 1].y + Lp[i].y) / 2); g.lineTo(T[N - 1].x, T[N - 1].y);
      for (var j = N - 1; j > 0; j--) g.quadraticCurveTo(Rp[j].x, Rp[j].y, (Rp[j].x + Rp[j - 1].x) / 2, (Rp[j].y + Rp[j - 1].y) / 2); g.lineTo(Rp[0].x, Rp[0].y); g.closePath(); }
    path(); g.fillStyle = lg(g, T[0].x, T[0].y, T[N - 1].x, T[N - 1].y, [C.hair[2], C.hair[1], C.hair[3]], [0, 0.4, 1]); g.fill();
    g.save(); g.clip(); g.lineCap = 'round'; [-0.6, -0.25, 0, 0.3, 0.62].forEach(function (k, j) { g.beginPath(); for (var i = 0; i < N; i++) { var x = T[i].x + (Lp[i].x - T[i].x) * k, y = T[i].y + (Lp[i].y - T[i].y) * k; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.strokeStyle = j === 2 || j === 3 ? C.hairHi : 'rgba(0,0,0,.35)'; g.lineWidth = Math.max(0.7, u * 0.007); g.stroke(); }); g.restore();
    path(); stroke(g, lw * 0.85);
    /* green tie at the root */ var R = T[0]; g.beginPath(); g.ellipse(R.x, R.y, 0.034 * u, 0.022 * u, 0, 0, 2 * PI); g.fillStyle = lg(g, R.x - 3, R.y - 3, R.x + 3, R.y + 3, [C.tie[0], C.tie[1]]); g.fill(); stroke(g, lw * 0.7); }
  /* ---------- the body ---------- */
  function draw(g, B, J, o) {
    o = o || {}; var S = J.S, hp = pt(B, J.head), u = hp.k * S, lw = o.lw || Math.max(1.1, u * 0.012), t = (o.t || 0) / 1000, glow = o.glow == null ? 1 : o.glow, drawn = !!o.drawn, au = C.aura;
    var near = pt(B, J.shR).z < pt(B, J.shL).z ? 'R' : 'L', far = near === 'R' ? 'L' : 'R', K = katana(J, drawn), pel = J.pel;
    var rimA = 'rgba(' + au + ',' + (0.55 * glow).toFixed(3) + ')';
    function leg(sd) { var H = pt(B, J['hp' + sd]), Kn = pt(B, J['kn' + sd]), A = pt(B, J['an' + sd]), T = pt(B, J['to' + sd]), sk = pt(B, add(J['kn' + sd], mul(sub(J['an' + sd], J['kn' + sd]), 0.1)));
      under(g, [[H, Kn, 0.07 * u, 0.05 * u], [Kn, A, 0.05 * u, 0.038 * u]], lw);
      tube(g, H, Kn, 0.07 * u, 0.05 * u, [C.skin[0], C.skin[1], C.skin[2], C.skin[3]], { rimR: 'rgba(' + au + ',' + (0.35 * glow).toFixed(3) + ')' });
      tube(g, sk, A, 0.052 * u, 0.039 * u, [C.sock[0], C.sock[1], C.sock[2], C.sock[2]], { rimL: 'rgba(185,205,240,.35)', rimR: rimA });
      tube(g, Kn, sk, 0.05 * u, 0.052 * u, [C.skin[0], C.skin[1], C.skin[2], C.skin[3]], {});
      /* boot: black ankle boot, chunky sole */ var dx = T.x - A.x, dy = T.y - A.y, L = Math.hypot(dx, dy) || 1, r = 0.05 * u; g.save(); g.translate((A.x + T.x) / 2, (A.y + T.y) / 2 + r * 0.25); g.rotate(Math.atan2(dy, dx));
      g.beginPath(); g.ellipse(0, 0, Math.max(L * 0.72, r * 1.45), r * 0.92, 0, 0, 2 * PI); g.fillStyle = lg(g, 0, -r, 0, r, [C.boot[0], C.boot[1], C.boot[2]], [0, 0.55, 1]); g.fill(); stroke(g, lw * 0.9);
      g.beginPath(); g.moveTo(-Math.max(L * 0.72, r * 1.45) * 0.9, r * 0.45); g.lineTo(Math.max(L * 0.72, r * 1.45) * 0.9, r * 0.45); stroke(g, Math.max(0.8, lw * 0.6), 'rgba(140,140,150,.6)'); g.restore(); }
    function arm(sd, front, upperOnly) { var sh = J['sh' + sd], el = J['el' + sd], fi = J['fi' + sd], wr = add(fi, mul(nrm(sub(el, fi)), 0.065 * S)), Sh = pt(B, sh), E = pt(B, el), Wr = pt(B, wr), F = pt(B, fi);
      if (upperOnly) { under(g, [[Sh, E, 0.058 * u, 0.048 * u]], lw); tube(g, Sh, E, 0.058 * u, 0.048 * u, C.sleeve, { rimL: 'rgba(185,205,240,0.55)', rimR: rimA, fold: 1 }); return; }
      under(g, [[Sh, E, 0.058 * u, 0.048 * u], [E, Wr, 0.048 * u, 0.04 * u]], lw);
      var q = tube(g, E, Wr, 0.048 * u, 0.04 * u, C.sleeve, { rimL: front ? 'rgba(185,205,240,0.55)' : null, rimR: rimA, fold: 1 });
      tube(g, Sh, E, 0.058 * u, 0.048 * u, C.sleeve, { rimL: front ? 'rgba(185,205,240,0.55)' : null, rimR: rimA, fold: 1 });
      /* white cuff stripes */ g.save(); cap(g, E, Wr, 0.048 * u, 0.04 * u); g.clip(); [0.035, 0.06].forEach(function (d) { var c = { x: Wr.x - q.ux * d * u, y: Wr.y - q.uy * d * u }; g.beginPath(); g.moveTo(c.x + q.nx * 0.06 * u, c.y + q.ny * 0.06 * u); g.lineTo(c.x - q.nx * 0.06 * u, c.y - q.ny * 0.06 * u); stroke(g, Math.max(0.9, u * 0.007), C.stripe); }); g.restore();
      /* hand */ var r = 0.042 * u; g.beginPath(); g.ellipse(F.x, F.y, r * 1.05, r * 0.86, Math.atan2(q.uy, q.ux), 0, 2 * PI); g.fillStyle = lg(g, F.x - r, F.y - r, F.x + r, F.y + r, [C.skin[0], C.skin[1], C.skin[2]], [0, 0.5, 1]); g.fill(); stroke(g, lw * 0.85); }
    /* torso VOLUME + skirt hull + shoulder gussets: solid silhouette from any angle (the Ryo hole lesson) */
    function volume() { var V = [];
      [-0.1, 0.09].forEach(function (zz) { V.push(Wc(J, J.shL, -0.04, 0.01, zz * 0.8), Wc(J, J.shR, 0.04, 0.01, zz * 0.8), Wc(J, J.neck, -0.06, 0.0, zz * 0.6), Wc(J, J.neck, 0.06, 0.0, zz * 0.6), Wc(J, J.che, -0.16, -0.15, zz), Wc(J, J.che, 0.16, -0.15, zz), Hh(J, pel, -0.125, 0.07, zz * 0.9), Hh(J, pel, 0.125, 0.07, zz * 0.9)); });
      var top = pt(B, J.neck), bot = pt(B, pel); fillHull(g, V.map(function (p) { return pt(B, p); }), lg(g, top.x, top.y, bot.x, bot.y, [C.top[1], C.top[2], C.top[3]], [0, 0.55, 1]), lw * 1.1);
      ['L', 'R'].forEach(function (sd) { var sh = J['sh' + sd], el = J['el' + sd], Sp = pt(B, sh), Ep = pt(B, el); if (Ep.y > Sp.y - 0.02 * u) return;
        var a1 = pt(B, add(sh, mul(sub(el, sh), 0.55))), n0 = pt(B, add(J.neck, mul(J.up, 0.02 * S))), n1 = pt(B, add(J.head, mul(J.up, -0.04 * S))), so = pt(B, Wc(J, sh, sd === 'L' ? -0.035 : 0.035, 0, 0));
        poly(g, [so, a1, n1, n0]); g.fillStyle = C.top[2]; g.fill(); }); }
    var fl = (o.flare || 0) + Math.min(0.6, Math.abs(o.swing || 0) * 0.08);
    function skirtRings() { var top = [], hem = [], sw = (o.swing || 0) * 0.004, ph = t * 1.6;
      for (var i = 0; i < 16; i++) { var a = i / 16 * 2 * PI, ca = Math.cos(a), sa = Math.sin(a), wob = Math.sin(ph + i * 0.9) * 0.004;
        top.push(Hh(J, pel, ca * 0.13, 0.07, sa * 0.1)); hem.push(Hh(J, pel, ca * (0.205 + fl * 0.06) + sw, -0.2 + (sa < 0 ? fl * 0.05 : fl * 0.02) + wob, sa * (0.17 + fl * 0.07) - Math.abs(sw) * 0.5)); } return { top: top, hem: hem }; }
    function skirt() { var R = skirtRings(), TP = R.top.map(function (p) { return pt(B, p); }), HP = R.hem.map(function (p) { return pt(B, p); }), h = hull(TP.concat(HP)), c0 = pt(B, Hh(J, pel, 0, 0.07, 0)), c1 = pt(B, Hh(J, pel, 0, -0.2, 0));
      poly(g, h); g.fillStyle = lg(g, c0.x - 0.15 * u, c0.y, c1.x + 0.15 * u, c1.y, [C.skirt[0], C.skirt[1], C.skirt[2], C.skirt[3]], [0, 0.35, 0.75, 1]); g.fill();
      g.save(); g.clip(); /* knife pleats on the visible (camera-side) half: alternating light/dark panels */
      for (var i = 0; i < 16; i++) { var j = (i + 1) % 16; if (HP[i].z > c1.z + 0.02 * S && HP[j].z > c1.z + 0.02 * S) continue;
        g.beginPath(); g.moveTo(TP[i].x, TP[i].y); g.lineTo(HP[i].x, HP[i].y); g.lineTo(HP[j].x, HP[j].y); g.lineTo(TP[j].x, TP[j].y); g.closePath(); g.fillStyle = i % 2 ? 'rgba(4,14,9,.28)' : 'rgba(200,240,220,.07)'; g.fill();
        g.beginPath(); g.moveTo(TP[i].x, TP[i].y); g.lineTo(HP[i].x, HP[i].y); stroke(g, Math.max(0.7, lw * 0.45), 'rgba(4,12,8,.55)'); }
      var xs = h.map(function (p) { return p.x; }), mn = Math.min.apply(0, xs), mx = Math.max.apply(0, xs); poly(g, h); g.strokeStyle = lg(g, mn, 0, mx, 0, [C.rimC, 'rgba(185,205,240,0)', 'rgba(' + au + ',0)', 'rgba(' + au + ',' + (0.8 * glow).toFixed(3) + ')'], [0, 0.3, 0.7, 1]); g.lineWidth = Math.max(1.6, u * 0.026); g.stroke();
      g.restore(); poly(g, h); stroke(g, lw * 1.05); }
    function blouse() { var ps = [Wc(J, J.shL, -0.05, 0.015, -0.02), Wc(J, J.neck, 0, 0.02, -0.055), Wc(J, J.shR, 0.05, 0.015, -0.02), Wc(J, J.che, 0.165, -0.15, -0.02), Hh(J, pel, 0.128, 0.07, -0.05), Hh(J, pel, 0, 0.065, -0.105), Hh(J, pel, -0.128, 0.07, -0.05), Wc(J, J.che, -0.165, -0.15, -0.02)].map(function (p) { return pt(B, p); });
      function path() { g.beginPath(); g.moveTo(ps[0].x, ps[0].y); g.quadraticCurveTo(ps[1].x, ps[1].y - 2, ps[2].x, ps[2].y); g.quadraticCurveTo(ps[3].x, ps[3].y, ps[4].x, ps[4].y); g.quadraticCurveTo(ps[5].x, ps[5].y, ps[6].x, ps[6].y); g.quadraticCurveTo(ps[7].x, ps[7].y, ps[0].x, ps[0].y); g.closePath(); }
      var top = pt(B, J.neck), bot = pt(B, pel); path(); g.fillStyle = lg(g, top.x - 0.1 * u, top.y, bot.x + 0.08 * u, bot.y, [C.top[0], C.top[1], C.top[2], C.top[3]], [0, 0.3, 0.72, 1]); g.fill();
      g.save(); g.clip();
      var sb = pt(B, Wc(J, J.che, 0.05, 0.0, -0.11)), rg = g.createRadialGradient(sb.x, sb.y, 1, sb.x, sb.y, 0.18 * u); rg.addColorStop(0, 'rgba(190,230,210,.3)'); rg.addColorStop(1, 'rgba(190,230,210,0)'); g.fillStyle = rg; g.fillRect(sb.x - u, sb.y - u, 2 * u, 2 * u);
      /* soft blouse folds gathering at the waist */ [[0.09, -0.2, 0.07, -0.33], [-0.09, -0.21, -0.075, -0.34], [0.0, -0.24, 0.01, -0.36]].forEach(function (f) { var a = pt(B, Wc(J, J.che, f[0], f[1], -0.1)), b = pt(B, Wc(J, J.che, f[2], f[3], -0.1)); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2 + 1.5, (a.y + b.y) / 2, b.x, b.y); stroke(g, Math.max(0.7, lw * 0.5), 'rgba(4,12,8,.3)'); });
      /* square SAILOR COLLAR flap: same green, two white stripes running round its sides + bottom (no crossing lines) */
      var cq = [Wc(J, J.neck, -0.07, 0.01, -0.045), Wc(J, J.neck, 0.07, 0.01, -0.045), Wc(J, J.che, 0.15, -0.17, -0.105), Wc(J, J.che, -0.15, -0.17, -0.105)].map(function (p) { return pt(B, p); });
      var shL = pt(B, Wc(J, J.shL, -0.03, 0.01, -0.03)), shR = pt(B, Wc(J, J.shR, 0.03, 0.01, -0.03));
      g.beginPath(); g.moveTo(cq[0].x, cq[0].y); g.quadraticCurveTo((cq[0].x + cq[1].x) / 2, (cq[0].y + cq[1].y) / 2 + 0.02 * u, cq[1].x, cq[1].y); g.quadraticCurveTo(shR.x, shR.y, cq[2].x, cq[2].y); g.lineTo(cq[3].x, cq[3].y); g.quadraticCurveTo(shL.x, shL.y, cq[0].x, cq[0].y); g.closePath();
      g.fillStyle = lg(g, cq[0].x, cq[0].y, cq[2].x, cq[2].y, [C.top[0], C.top[1], C.top[2]], [0, 0.5, 1]); g.fill(); stroke(g, Math.max(0.9, lw * 0.85));
      [0.16, 0.27].forEach(function (k) { var a = { x: cq[3].x + (cq[0].x - cq[3].x) * (k * 0.5) + (cq[2].x - cq[3].x) * k, y: cq[3].y + (cq[0].y - cq[3].y) * (k * 0.5) + (cq[2].y - cq[3].y) * k }, b = { x: cq[2].x + (cq[1].x - cq[2].x) * (k * 0.5) + (cq[3].x - cq[2].x) * k, y: cq[2].y + (cq[1].y - cq[2].y) * (k * 0.5) + (cq[3].y - cq[2].y) * k };
        var a0 = { x: cq[0].x + (cq[1].x - cq[0].x) * k * 0.9 + (cq[3].x - cq[0].x) * 0.12, y: cq[0].y + (cq[1].y - cq[0].y) * k * 0.9 + (cq[3].y - cq[0].y) * 0.12 }, b0 = { x: cq[1].x + (cq[0].x - cq[1].x) * k * 0.9 + (cq[2].x - cq[1].x) * 0.12, y: cq[1].y + (cq[0].y - cq[1].y) * k * 0.9 + (cq[2].y - cq[1].y) * 0.12 };
        g.beginPath(); g.moveTo(a0.x, a0.y); g.lineTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(b0.x, b0.y); stroke(g, Math.max(0.9, u * 0.009), C.stripe); });
      /* rims: cool light screen-left, her cyan aura screen-right */
      var xs = ps.map(function (p) { return p.x; }), mnx = Math.min.apply(0, xs), mxx = Math.max.apply(0, xs); path(); g.strokeStyle = lg(g, mnx, 0, mxx, 0, [C.rimC, 'rgba(185,205,240,0)', 'rgba(' + au + ',0)', 'rgba(' + au + ',' + (0.85 * glow).toFixed(3) + ')'], [0, 0.32, 0.68, 1]); g.lineWidth = Math.max(2, u * 0.032); g.stroke();
      g.restore(); path(); stroke(g, lw * 1.1); }
    function belt() { var pts = []; for (var i = 0; i <= 10; i++) { var a = PI * (0.08 + 0.84 * i / 10), p3 = Hh(J, pel, -Math.cos(a) * 0.132, 0.06, -Math.sin(a) * 0.103); pts.push(pt(B, p3)); }
      var w = 0.022 * u; g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p.x, p.y - w / 2); else g.moveTo(p.x, p.y - w / 2); }); for (var j = pts.length - 1; j >= 0; j--) g.lineTo(pts[j].x, pts[j].y + w / 2); g.closePath();
      g.fillStyle = lg(g, pts[0].x, 0, pts[pts.length - 1].x, 0, [C.belt[0], C.belt[1], C.belt[2]]); g.fill(); stroke(g, lw * 0.75); }
    function neck() { var n0 = pt(B, J.neck), h = pt(B, J.head); cap(g, n0, { x: (n0.x + h.x) / 2, y: (n0.y + h.y) / 2 }, 0.037 * u + lw * 0.8, 0.034 * u + lw * 0.8); g.fillStyle = C.line; g.fill(); cap(g, n0, { x: (n0.x + h.x) / 2, y: (n0.y + h.y) / 2 }, 0.037 * u, 0.034 * u); g.fillStyle = lg(g, n0.x - 0.04 * u, n0.y, n0.x + 0.04 * u, n0.y, [C.skin[1], C.skin[2], C.skin[3]]); g.fill(); }
    /* which arm parts go behind the torso: a hand directly in front of her chest (guard / idle grip / hurt) is hidden by her back */
    function hidden(sd) { var fi = J['fi' + sd], d = dot(sub(fi, J.che), J.fc) / S, lat = Math.abs(dot(sub(fi, J.che), J.lc)) / S; return d > 0.05 && lat < 0.2; }
    /* katana: split the scabbard where it leaves her back plane; hilt/blade by depth vs the chest */
    var cz = pt(B, J.che).z, behind = []; var sp = 0; for (var k2 = 0; k2 <= 10; k2++) { var pp = add(K.mouth, mul(sub(K.sEnd, K.mouth), k2 / 10)); if (dot(sub(pp, pel), J.fh) / S > -0.12) sp = k2 / 10; }
    var hiltBehind = pt(B, K.grip).z > cz - 0.02 * S, bladeBehind = drawn && pt(B, add(K.hB, mul(K.bd, 0.3 * S))).z > cz;
    /* ---- paint ---- */
    if (sp > 0) drawSaya(g, B, K, u, lw, 0, Math.min(1, sp + 0.04));
    if (hiltBehind) drawHilt(g, B, K, u, lw, drawn); if (bladeBehind) drawBlade(g, B, K, u, lw, o.bglow || 0);
    leg(far); arm(far, false); if (hidden(near)) arm(near, true); leg(near);
    /* scabbard where it slips out under the skirt: a slightly fatter dark underlay so the saya/hem junction never pinches a 1-px gap */
    if (sp < 1) { var Ku0 = pt(B, add(K.mouth, mul(sub(K.sEnd, K.mouth), Math.max(0, sp)))), Ku1 = pt(B, add(K.mouth, mul(sub(K.sEnd, K.mouth), Math.min(1, Math.max(0, sp) + 0.62)))); cap(g, Ku0, Ku1, 0.024 * u + lw * 2.2, 0.021 * u + lw * 1.2); g.fillStyle = C.line; g.fill(); }
    skirt(); volume(); blouse(); belt();
    if (sp < 1) drawSaya(g, B, K, u, lw, Math.max(0, sp), 1);
    /* a hand in front of her (idle grip, guard, hurt) hides the forearm behind her back, but an elbow that points back toward the camera
       still shows: redraw that upper arm over the back so the arm reads, never an armless torso */
    [far, near].forEach(function (sd) { if (hidden(sd) && pt(B, J['el' + sd]).z < pt(B, J.che).z - 0.03 * S) arm(sd, false, true); });
    neck(); drawHead(g, B, J, { t: o.t, hairV: o.hairV, lw: lw });
    if (!hidden(near)) arm(near, true);
    if (!hiltBehind) drawHilt(g, B, K, u, lw, drawn); if (drawn && !bladeBehind) drawBlade(g, B, K, u, lw, o.bglow || 0);
  }
  root.P2_AOIFIG = { draw: draw, head: drawHead, katana: katana, C: C };
})(typeof window !== 'undefined' ? window : this);
