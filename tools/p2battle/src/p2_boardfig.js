/* painted2 BOARD-SCALE Ryo painter (back / 3/4-back view, ~90-110 px tall). Separate from the close-up painter: bold value
 * structure so it reads at board size. Layers: far leg, far arm, coat tails, near leg, coat body (+ red tee band, no gold,
 * folds, cool rim + fox-fire rim), collar (red tee edge), neck/ears, hair (blue-black clumps + highlights), near arm, fists.
 * Pure canvas code on the v1 rig; no bitmaps, no generated art. */
(function (root) {
  var Lb = root.OTS_LIB, P = Lb.P, add = Lb.add, sub = Lb.sub, mul = Lb.mul, nrm = Lb.nrm, cross = Lb.cross, dot = Lb.dot, PI = Math.PI;
  var C = { line: '#100c18', coat: ['#6c6c7c', '#4a4a58', '#2e2e38', '#1a1a21'], sleeve: ['#5e5e6c', '#3e3e4a', '#26262e', '#17171d'], rimC: 'rgba(170,186,230,0.95)', rimF: 'rgba(255,140,52,0.9)',
    tee: ['#e04848', '#b02a32', '#6e1520'], pants: ['#2a2c38', '#191a22', '#0e0e14'], pantsL: '#555a72', shoe: ['#ffffff', '#c9cad6', '#7d7f92'],
    skin: ['#ffdcc0', '#f0b48c', '#bf7a5c', '#7f4636'], hair: ['#5c6c9e', '#2a3150', '#161a2c', '#0a0b14'], hairHi: 'rgba(120,140,205,0.6)', gold: '#f0c75a', goldD: '#9a7424' };
  function pt(B, v) { return P(B, v); }
  function cap(g, A, Bp, ra, rb) { var dx = Bp.x - A.x, dy = Bp.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, an = Math.atan2(ny, nx);
    g.beginPath(); g.moveTo(A.x + nx * ra, A.y + ny * ra); g.lineTo(Bp.x + nx * rb, Bp.y + ny * rb); g.arc(Bp.x, Bp.y, rb, an, an - PI, true); g.lineTo(A.x - nx * ra, A.y - ny * ra); g.arc(A.x, A.y, ra, an + PI, an, true); g.closePath(); return { nx: nx, ny: ny, ux: dx / L, uy: dy / L, L: L }; }
  function lg(g, x0, y0, x1, y1, cols, st) { var gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach(function (c, i) { gr.addColorStop(st ? st[i] : i / (cols.length - 1), c); }); return gr; }
  function poly(g, ps) { g.beginPath(); g.moveTo(ps[0].x, ps[0].y); for (var i = 1; i < ps.length; i++) g.lineTo(ps[i].x, ps[i].y); g.closePath(); }
  function smooth(g, ps) { var n = ps.length; g.beginPath(); var m = { x: (ps[n - 1].x + ps[0].x) / 2, y: (ps[n - 1].y + ps[0].y) / 2 }; g.moveTo(m.x, m.y); for (var i = 0; i < n; i++) { var q = ps[(i + 1) % n]; g.quadraticCurveTo(ps[i].x, ps[i].y, (ps[i].x + q.x) / 2, (ps[i].y + q.y) / 2); } g.closePath(); }
  function stroke(g, w, c) { g.strokeStyle = c || C.line; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  /* a shaded tube (sleeve / trouser leg): lit edge on screen-left, fox-fire rim on screen-right */
  function tube(g, A, Bp, ra, rb, pal, lw, o) { o = o || {}; var q = cap(g, A, Bp, ra, rb), s = q.nx < 0 ? 1 : -1, cx = (A.x + Bp.x) / 2, cy = (A.y + Bp.y) / 2, r = Math.max(ra, rb);
    g.fillStyle = lg(g, cx - q.nx * r * s, cy - q.ny * r * s, cx + q.nx * r * s, cy + q.ny * r * s, [pal[0], pal[1], pal[2], pal[3] || pal[2]], [0, 0.3, 0.75, 1]); g.fill();
    g.save(); g.clip(); if (o.rimL) { g.strokeStyle = o.rimL; g.lineWidth = Math.max(1, r * 0.35); g.beginPath(); g.moveTo(A.x - q.nx * ra * 0.8 * s, A.y - q.ny * ra * 0.8 * s); g.lineTo(Bp.x - q.nx * rb * 0.8 * s, Bp.y - q.ny * rb * 0.8 * s); g.stroke(); }
    if (o.rimR) { g.strokeStyle = o.rimR; g.lineWidth = Math.max(1, r * 0.3); g.beginPath(); g.moveTo(A.x + q.nx * ra * 0.85 * s, A.y + q.ny * ra * 0.85 * s); g.lineTo(Bp.x + q.nx * rb * 0.85 * s, Bp.y + q.ny * rb * 0.85 * s); g.stroke(); }
    if (o.fold) { g.strokeStyle = 'rgba(8,8,14,.32)'; g.lineWidth = Math.max(0.8, r * 0.2); for (var i = 0; i < o.fold; i++) { var u = 0.3 + i * 0.25; g.beginPath(); g.moveTo(A.x + (Bp.x - A.x) * u - q.nx * r * 0.6 * s, A.y + (Bp.y - A.y) * u - q.ny * r * 0.6 * s); g.quadraticCurveTo(A.x + (Bp.x - A.x) * (u + 0.06), A.y + (Bp.y - A.y) * (u + 0.06), A.x + (Bp.x - A.x) * (u + 0.02) + q.nx * r * 0.5 * s, A.y + (Bp.y - A.y) * (u + 0.02) + q.ny * r * 0.5 * s); g.stroke(); } }
    g.restore(); if (!o.noLine) { cap(g, A, Bp, ra, rb); stroke(g, lw); } return q; }
  function under(g, segs, lw) { g.fillStyle = C.line; segs.forEach(function (sg) { cap(g, sg[0], sg[1], sg[2] + lw * 0.9, sg[3] + lw * 0.9); g.fill(); }); }
  /* lower jacket: two soft cloth halves parted by a centre back vent, each swinging on its own (Erik t1063u: open school jacket, no tails/cape) */
  function halves(g, B, J, u, lw, o, near) { var pel = J.pel, t = (o.t || 0) / 1000, sw = o.swing || 0;
    function H(x, y, z) { return add(pel, add(add(mul(J.lh, x * J.S), [0, y * J.S, 0]), mul(J.fh, z * J.S))); }
    [near === 'R' ? 1 : -1, near === 'R' ? -1 : 1].forEach(function (x, k) { var ph = k ? 1.9 : 0, sx = (Math.sin(t * 1.7 + ph) * 0.008 + sw * 0.0035 * (k ? 1.25 : 0.8)) * 1, lift = Math.max(0, Math.abs(sw) * 0.004 * (k ? 1.2 : 0.7));
      var ti = pt(B, H(0.004 * x, -0.03, -0.125)), to = pt(B, H(0.155 * x, 0.0, -0.06)), mo = pt(B, H(0.18 * x, -0.2, -0.07)), bo = pt(B, H((0.205 + sx * x) * x, -0.37 + lift, -0.075)), bi = pt(B, H(0.07 * x + sx, -0.385 + lift, -0.165 - lift)), mi = pt(B, H(0.03 * x + sx * 0.5, -0.2, -0.15));
      g.beginPath(); g.moveTo(ti.x, ti.y); g.lineTo(to.x, to.y); g.quadraticCurveTo(mo.x, mo.y, bo.x, bo.y); g.quadraticCurveTo((bo.x + bi.x) / 2, (bo.y + bi.y) / 2 + 0.012 * u, bi.x, bi.y); g.quadraticCurveTo(mi.x, mi.y, ti.x, ti.y); g.closePath();
      g.fillStyle = lg(g, to.x, to.y, bi.x, bi.y, [C.coat[1], C.coat[2], C.coat[3]], [0, 0.5, 1]); g.fill();
      g.save(); g.clip(); /* soft vertical cloth folds + light catching the outer edge */
      [0.35, 0.68].forEach(function (f) { var a = { x: ti.x + (to.x - ti.x) * f, y: ti.y + (to.y - ti.y) * f + 0.03 * u }, b = { x: bi.x + (bo.x - bi.x) * (f + 0.05), y: bi.y + (bo.y - bi.y) * f - 0.01 * u }; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2 + x * 1.5, (a.y + b.y) / 2, b.x, b.y); stroke(g, Math.max(0.8, lw * 0.7), 'rgba(6,6,12,.45)'); });
      g.beginPath(); g.moveTo(to.x, to.y); g.quadraticCurveTo(mo.x, mo.y, bo.x, bo.y); stroke(g, Math.max(1.2, u * 0.022), (to.x < ti.x) ? C.rimC : 'rgba(255,140,52,' + 0.85 * (o.glow == null ? 1 : o.glow) + ')');
      g.restore(); g.beginPath(); g.moveTo(ti.x, ti.y); g.lineTo(to.x, to.y); g.quadraticCurveTo(mo.x, mo.y, bo.x, bo.y); g.quadraticCurveTo((bo.x + bi.x) / 2, (bo.y + bi.y) / 2 + 0.012 * u, bi.x, bi.y); g.quadraticCurveTo(mi.x, mi.y, ti.x, ti.y); stroke(g, lw); });
    /* the vent: halves part from just below the waist, trousers show through; a dark crease marks the split's top */
    var v0 = pt(B, H(0, -0.03, -0.125)), v1 = pt(B, H(0, -0.13, -0.15)); g.beginPath(); g.moveTo(v0.x, v0.y); g.lineTo(v1.x, v1.y); stroke(g, Math.max(1, lw * 0.9), 'rgba(4,4,8,.85)'); }
  function hull(ps) { var p = ps.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; }), lo = [], up = [];
    function cr(o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }
    p.forEach(function (q) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    for (var i = p.length - 1; i >= 0; i--) { var q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    lo.pop(); up.pop(); return lo.concat(up); }
  function W(J, base, x, y, z) { return add(base, add(add(mul(J.lc, x * J.S), mul(J.up, y * J.S)), mul(J.fc, z * J.S))); }
  function Hh(J, base, x, y, z) { return add(base, add(add(mul(J.lh, x * J.S), [0, y * J.S, 0]), mul(J.fh, z * J.S))); }
  /* head + hair: shared by the board figure AND the close-up painter so Ryo is ONE model (Erik t1065u) */
  function drawHead(g, B, J, o) { o = o || {}; var S = J.S, hp = pt(B, J.head), u = hp.k * S, lw = o.lw || Math.max(1.1, u * 0.012), t = (o.t || 0) / 1000;
 var v = root.OTS_CH.headView(B, J), h = v.h, r = v.r, up = J.up, cf = nrm(sub(J.head, B.p)), rt = nrm(cross(up, cf)), fw = mul(cf, -1), hf = nrm(J.hf), turn = dot(hf, rt);
      /* ears (skin) at the sides, nape */ [-1, 1].forEach(function (sd) { var hr = nrm(cross(up, hf)), e = pt(B, add(J.head, add(mul(hr, sd * 0.1 * S), mul(up, -0.01 * S)))); if (Math.abs(e.x - h.x) < r * 0.45) return; g.beginPath(); g.ellipse(e.x, e.y, r * 0.17, r * 0.27, 0, 0, 2 * PI); g.fillStyle = lg(g, e.x - r * 0.2, e.y, e.x + r * 0.2, e.y, [C.skin[0], C.skin[2]]); g.fill(); stroke(g, lw * 0.7, C.skin[3]); });
      g.beginPath(); g.ellipse(h.x, h.y + r * 0.35, r * 0.62, r * 0.6, 0, 0, 2 * PI); g.fillStyle = C.skin[2]; g.fill();
      /* hair mass */ var m = []; for (var a = 0; a < 18; a++) { var an = a / 18 * 2 * PI; m.push(pt(B, add(J.head, add(add(mul(rt, Math.cos(an) * 0.135 * S), mul(up, (Math.sin(an) * 0.13 + 0.025) * S)), mul(fw, -0.04 * S))))); }
      smooth(g, m); g.fillStyle = lg(g, h.x - r, h.y - r, h.x + r, h.y + r, [C.hair[1], C.hair[2], C.hair[3]], [0, 0.5, 1]); g.fill();
      /* spiky clumps: up, back and sides; spring sway + whip */ var sw = o.hairV || [0, 0], R = Lb.seed(77);
      for (var i = 0; i < 15; i++) { var th = -PI * 0.95 + i / 14 * PI * 0.9 + (R() - 0.5) * 0.2, L = (0.085 + R() * 0.06) * S, ww = (0.045 + R() * 0.02) * S;
        var dir = nrm(add(add(mul(rt, Math.cos(th)), mul(up, -Math.sin(th) * 0.9 + 0.15)), mul(fw, -0.5))), base = add(J.head, add(mul(dir, 0.095 * S), mul(up, 0.01 * S))), sd = nrm(cross(dir, fw));
        var b0 = pt(B, add(base, mul(sd, ww))), b1 = pt(B, add(base, mul(sd, -ww))), tp = pt(B, add(base, mul(add(dir, mul(up, -0.25)), L)));
        var lag = 0.7 + R() * 0.6; tp = { x: tp.x + (sw[0] + Math.sin(t * 1.3 + i) * 0.6) * lag, y: tp.y + (sw[1] + Math.cos(t * 1.0 + i) * 0.35) * lag };
        g.beginPath(); g.moveTo(b0.x, b0.y); g.quadraticCurveTo((b0.x + tp.x) / 2 + (b0.x - b1.x) * 0.15, (b0.y + tp.y) / 2, tp.x, tp.y); g.quadraticCurveTo((b1.x + tp.x) / 2, (b1.y + tp.y) / 2, b1.x, b1.y); g.closePath();
        g.fillStyle = lg(g, (b0.x + b1.x) / 2, (b0.y + b1.y) / 2, tp.x, tp.y, [C.hair[2], C.hair[1], C.hair[2]], [0, 0.5, 1]); g.fill(); stroke(g, lw * 0.6, 'rgba(10,10,18,.85)'); }
      /* clump highlights (blue sheen) */ g.save(); smooth(g, m); g.clip(); g.lineCap = 'round';
      for (var k = 0; k < 4; k++) { var a0 = -2.2 + k * 0.42, p0 = pt(B, add(J.head, add(mul(rt, Math.cos(a0) * 0.07 * S), mul(up, (Math.sin(-a0) * 0.06 + 0.03) * S)))), p1 = pt(B, add(J.head, add(mul(rt, Math.cos(a0) * 0.105 * S), mul(up, (Math.sin(-a0) * 0.09 + 0.05) * S))));
        g.beginPath(); g.moveTo(p0.x, p0.y); g.quadraticCurveTo((p0.x + p1.x) / 2 - 1, (p0.y + p1.y) / 2 - 1, p1.x, p1.y); g.strokeStyle = C.hairHi; g.lineWidth = Math.max(1, u * 0.014); g.stroke(); }
      g.restore(); smooth(g, m); stroke(g, lw * 0.9); }
  function draw(g, B, J, o) {
    o = o || {}; var S = J.S, hp = pt(B, J.head), u = hp.k * S, lw = Math.max(1.1, u * 0.012), t = (o.t || 0) / 1000, glow = o.glow == null ? 1 : o.glow;
    var near = pt(B, J.shR).z < pt(B, J.shL).z ? 'R' : 'L', far = near === 'R' ? 'L' : 'R';
    function leg(sd) { var hpj = J['hp' + sd], kn = J['kn' + sd], an = J['an' + sd], to = J['to' + sd], H = pt(B, hpj), K = pt(B, kn), A = pt(B, an), T = pt(B, to);
      under(g, [[H, K, 0.084 * u, 0.066 * u], [K, A, 0.066 * u, 0.052 * u]], lw);
      tube(g, K, A, 0.064 * u, 0.052 * u, [C.pantsL, C.pants[0], C.pants[1], C.pants[2]], lw, { rimR: 'rgba(255,140,52,' + 0.5 * glow + ')', fold: 0, noLine: 1 });
      tube(g, H, K, 0.084 * u, 0.066 * u, [C.pantsL, C.pants[0], C.pants[1], C.pants[2]], lw, { rimR: 'rgba(255,140,52,' + 0.5 * glow + ')', fold: 1, noLine: 1 });
      /* shoe: white sneaker with grey sole shading */
      var dx = T.x - A.x, dy = T.y - A.y, L = Math.hypot(dx, dy) || 1, r = 0.06 * u; g.save(); g.translate((A.x + T.x) / 2, (A.y + T.y) / 2 + r * 0.3); g.rotate(Math.atan2(dy, dx));
      g.beginPath(); g.ellipse(0, 0, Math.max(L * 0.75, r * 1.5), r * 0.85, 0, 0, 2 * PI); g.fillStyle = lg(g, 0, -r, 0, r, [C.shoe[0], C.shoe[1], C.shoe[2]], [0, 0.55, 1]); g.fill(); stroke(g, lw * 0.9); g.restore(); }
    function arm(sd, front) { var sh = J['sh' + sd], el = J['el' + sd], fi = J['fi' + sd], wr = add(fi, mul(nrm(sub(el, fi)), 0.07 * S)), Sh = pt(B, sh), E = pt(B, el), Wr = pt(B, wr), F = pt(B, fi);
      under(g, [[Sh, E, 0.074 * u, 0.062 * u], [E, Wr, 0.062 * u, 0.053 * u]], lw);
      var q = tube(g, E, Wr, 0.062 * u, 0.053 * u, C.sleeve, lw, { rimL: front ? 'rgba(170,186,230,0.6)' : null, rimR: 'rgba(255,140,52,' + 0.75 * glow + ')', fold: 1, noLine: 1 });
      tube(g, Sh, E, 0.074 * u, 0.062 * u, C.sleeve, lw, { rimL: front ? 'rgba(170,186,230,0.6)' : null, rimR: 'rgba(255,140,52,' + 0.75 * glow + ')', fold: 1, noLine: 1 });
      if (J.p && (J.p.pk || J.p.fold)) return;
      /* red cuff */ var c0 = { x: Wr.x - q.ux * 0.03 * u, y: Wr.y - q.uy * 0.03 * u }; cap(g, c0, Wr, 0.058 * u, 0.056 * u); g.fillStyle = lg(g, Wr.x - 6, Wr.y, Wr.x + 6, Wr.y, [C.tee[0], C.tee[1], C.tee[2]]); g.fill(); stroke(g, lw * 0.8);
      /* fist: skin, knuckle line, thumb */ var r = 0.066 * u; g.beginPath(); g.ellipse(F.x, F.y, r * 1.05, r * 0.9, Math.atan2(q.uy, q.ux), 0, 2 * PI); g.fillStyle = lg(g, F.x - r, F.y - r, F.x + r, F.y + r, [C.skin[0], C.skin[1], C.skin[2]], [0, 0.5, 1]); g.fill(); stroke(g, lw * 0.9);
      g.beginPath(); g.moveTo(F.x - q.uy * r * 0.6 + q.ux * r * 0.3, F.y + q.ux * r * 0.6 + q.uy * r * 0.3); g.lineTo(F.x + q.uy * r * 0.6 + q.ux * r * 0.3, F.y - q.ux * r * 0.6 + q.uy * r * 0.3); stroke(g, Math.max(0.7, lw * 0.5), C.skin[3]); }
    /* ---- coat geometry (screen points) ---- */
    var shL = J.shL, shR = J.shR, pel = J.pel, sw = 1.0;
    var tL = [W(J, shL, 0.07, 0.05, -0.02), W(J, J.che, 0.155, -0.2, -0.02), Hh(J, pel, 0.15, 0.0, -0.04)], tR = [W(J, shR, -0.07, 0.05, -0.02), W(J, J.che, -0.155, -0.2, -0.02), Hh(J, pel, -0.15, 0.0, -0.04)];
    var flap = Math.sin(t * 2.1) * 0.012 + (o.flap || 0);
    function tail(sd) { var x = sd === 'L' ? 1 : -1, h0 = Hh(J, pel, 0.145 * x, 0.03, -0.05), h1 = Hh(J, pel, 0.02 * x, 0.0, -0.12), b1 = Hh(J, pel, (0.035 + flap) * x, -0.5, -0.17 - flap * 2), b0 = Hh(J, pel, (0.22 + flap * 1.5) * x, -0.46, -0.07);
      var ps = [h0, h1, b1, b0].map(function (p) { return pt(B, p); }); poly(g, ps); g.fillStyle = lg(g, ps[0].x, ps[0].y, ps[2].x, ps[2].y, [C.coat[1], C.coat[2], C.coat[3]]); g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(8,8,14,.6)'; g.lineWidth = Math.max(0.8, lw * 0.8); g.beginPath(); g.moveTo((ps[0].x + ps[1].x) / 2, (ps[0].y + ps[1].y) / 2); g.quadraticCurveTo((ps[0].x + ps[3].x) / 2, (ps[1].y + ps[2].y) / 2, (ps[2].x * 0.4 + ps[3].x * 0.6), (ps[2].y + ps[3].y) / 2); g.stroke(); g.restore();
      poly(g, ps); stroke(g, lw); g.beginPath(); g.moveTo(ps[2].x, ps[2].y); g.lineTo(ps[3].x, ps[3].y); stroke(g, Math.max(1, lw * 0.9), C.line); return ps; }
    /* REGULAR gakuran from the back (Erik t1064u): hip length, straight hem, centre back seam, stand collar; no vent / tails / cape */
    function jacketPath(ps) { g.beginPath(); g.moveTo(ps[0].x, ps[0].y); g.quadraticCurveTo(ps[1].x, ps[1].y - 2, ps[2].x, ps[2].y); g.quadraticCurveTo(ps[3].x, ps[3].y, ps[4].x, ps[4].y); g.lineTo(ps[5].x, ps[5].y); g.lineTo(ps[6].x, ps[6].y); g.quadraticCurveTo(ps[7].x, ps[7].y, ps[0].x, ps[0].y); g.closePath(); }
    /* torso VOLUME (Erik t1066u hole fix): the gakuran back panel is flat, so when the torso twists side-on (power wind-up / drive) it collapsed
       to a sliver and the background showed between the arm and the legs. A solid 3D hull of the chest/waist block is filled first. */
    function volume() { var V = [], zs = [-0.11, 0.1];
      zs.forEach(function (zz) { V.push(W(J, shL, -0.05, 0.01, zz * 0.8), W(J, shR, 0.05, 0.01, zz * 0.8), W(J, J.neck, -0.07, 0.0, zz * 0.6), W(J, J.neck, 0.07, 0.0, zz * 0.6), W(J, J.che, -0.185, -0.16, zz), W(J, J.che, 0.185, -0.16, zz), Hh(J, pel, -0.15, -0.075, zz), Hh(J, pel, 0.15, -0.075, zz)); });
      var hp = hull(V.map(function (p) { return pt(B, p); })), top = pt(B, J.neck), bot = pt(B, pel);
      g.beginPath(); hp.forEach(function (q, i) { if (i) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }); g.closePath();
      g.fillStyle = lg(g, top.x, top.y, bot.x, bot.y, [C.coat[1], C.coat[2], C.coat[3]], [0, 0.55, 1]); g.fill(); stroke(g, lw * 1.1);
      /* shoulder gusset: when an arm is raised, close the see-through triangle between the upper arm, the shoulder and the neck/head */
      ['L', 'R'].forEach(function (sd) { var sh = J['sh' + sd], el = J['el' + sd], Sp = pt(B, sh), Ep = pt(B, el); if (Ep.y > Sp.y - 0.02 * u) return;
        var a1 = pt(B, add(sh, mul(sub(el, sh), 0.55))), n0 = pt(B, add(J.neck, mul(J.up, 0.02 * S))), n1 = pt(B, add(J.head, mul(J.up, -0.04 * S))), so = pt(B, W(J, sh, sd === 'L' ? -0.04 : 0.04, 0.0, 0));
        g.beginPath(); g.moveTo(so.x, so.y); g.lineTo(a1.x, a1.y); g.lineTo(n1.x, n1.y); g.lineTo(n0.x, n0.y); g.closePath(); g.fillStyle = C.coat[2]; g.fill(); }); }
    function body() { var ps = [W(J, shL, -0.06, 0.015, -0.02), W(J, J.neck, 0.0, 0.02, -0.06), W(J, shR, 0.06, 0.015, -0.02), W(J, J.che, 0.19, -0.16, -0.02), Hh(J, pel, 0.152, -0.075, -0.05), Hh(J, pel, 0, -0.085, -0.125), Hh(J, pel, -0.152, -0.075, -0.05), W(J, J.che, -0.19, -0.16, -0.02)].map(function (p) { return pt(B, p); });
      jacketPath(ps); var top = pt(B, J.neck), bot = pt(B, pel); g.fillStyle = lg(g, top.x - 0.12 * u, top.y, bot.x + 0.1 * u, bot.y, [C.coat[0], C.coat[1], C.coat[2], C.coat[3]], [0, 0.3, 0.7, 1]); g.fill();
      g.save(); g.clip();
      /* broad shoulder-blade light, centre-seam, folds */
      var sb = pt(B, W(J, J.che, 0.06, 0.02, -0.12)); var rg = g.createRadialGradient(sb.x, sb.y, 1, sb.x, sb.y, 0.2 * u); rg.addColorStop(0, 'rgba(160,165,190,.38)'); rg.addColorStop(1, 'rgba(160,165,190,0)'); g.fillStyle = rg; g.fillRect(sb.x - u, sb.y - u, 2 * u, 2 * u);
      var s0 = pt(B, W(J, J.neck, 0, -0.03, -0.075)), s1 = pt(B, Hh(J, pel, 0, -0.08, -0.125)); g.beginPath(); g.moveTo(s0.x, s0.y); g.lineTo(s1.x, s1.y); stroke(g, Math.max(0.8, lw * 0.6), 'rgba(6,6,12,.6)');
      [[0.11, -0.16, 0.12, -0.27], [-0.11, -0.18, -0.115, -0.3]].forEach(function (f, i) { var a = pt(B, W(J, J.che, f[0], f[1], -0.12)), b = pt(B, W(J, J.che, f[2], f[3], -0.12)); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2 + 2, (a.y + b.y) / 2, b.x, b.y); stroke(g, Math.max(0.8, lw * 0.6), 'rgba(6,6,12,.3)'); g.beginPath(); g.moveTo(a.x + 1, a.y + 1); g.quadraticCurveTo((a.x + b.x) / 2 + 3, (a.y + b.y) / 2 + 1, b.x + 1, b.y + 1); stroke(g, Math.max(0.6, lw * 0.4), 'rgba(190,195,220,.25)'); });
      /* rims: cool light on screen-left edge, fox-fire on screen-right edge */
      var xs = ps.map(function (p) { return p.x; }), mnx = Math.min.apply(0, xs), mxx = Math.max.apply(0, xs); g.lineWidth = Math.max(1.3, u * 0.022);
      jacketPath(ps); g.strokeStyle = lg(g, mnx, 0, mxx, 0, [C.rimC, 'rgba(170,186,230,0)', 'rgba(255,140,52,0)', 'rgba(255,140,52,' + 0.95 * glow + ')'], [0, 0.32, 0.68, 1]); g.lineWidth = Math.max(2, u * 0.035); g.stroke();
      g.restore(); jacketPath(ps); stroke(g, lw * 1.1);
      var e0 = pt(B, Hh(J, pel, 0.145, -0.075, -0.05)), e1 = pt(B, Hh(J, pel, -0.145, -0.075, -0.05)), e2 = pt(B, Hh(J, pel, -0.14, -0.105, -0.05)), e3 = pt(B, Hh(J, pel, 0.14, -0.105, -0.05)), ec = pt(B, Hh(J, pel, 0, -0.085, -0.12)), ed = pt(B, Hh(J, pel, 0, -0.115, -0.115));
      g.beginPath(); g.moveTo(e0.x, e0.y); g.lineTo(ec.x, ec.y); g.lineTo(e1.x, e1.y); g.lineTo(e2.x, e2.y); g.lineTo(ed.x, ed.y); g.lineTo(e3.x, e3.y); g.closePath(); g.fillStyle = lg(g, e0.x, e0.y, e1.x, e1.y, [C.tee[0], C.tee[1], C.tee[2]]); g.fill(); stroke(g, lw * 0.7);
      jacketPath(ps); stroke(g, lw * 1.1);
            /* plain black uniform: no buttons / gold trim (Erik t1065u) */ }
    function collar() { var N = J.neck, ps = [W(J, N, -0.088, -0.025, -0.01), W(J, N, -0.072, 0.07, -0.03), W(J, N, 0, 0.078, -0.088), W(J, N, 0.072, 0.07, -0.03), W(J, N, 0.088, -0.025, -0.01), W(J, N, 0, -0.015, -0.095)].map(function (p) { return pt(B, p); });
      /* neck skin first */ var n0 = pt(B, N), h = pt(B, J.head); cap(g, n0, { x: (n0.x + h.x) / 2, y: (n0.y + h.y) / 2 }, 0.05 * u, 0.047 * u); g.fillStyle = lg(g, n0.x - 0.05 * u, n0.y, n0.x + 0.05 * u, n0.y, [C.skin[1], C.skin[2], C.skin[3]]); g.fill(); stroke(g, lw * 0.8);
      smooth(g, ps); g.fillStyle = lg(g, ps[2].x, ps[2].y, ps[5].x, ps[5].y, [C.coat[0], C.coat[2]]); g.fill(); stroke(g, lw);
      /* red tee collar peeking above + dark collar edge (no gold) */ g.beginPath(); g.moveTo(ps[1].x, ps[1].y); g.quadraticCurveTo(ps[2].x, ps[2].y - 1.5, ps[3].x, ps[3].y); stroke(g, Math.max(1.4, u * 0.022), C.tee[0]); g.beginPath(); g.moveTo(ps[0].x, ps[0].y); g.quadraticCurveTo(ps[5].x, ps[5].y + 1, ps[4].x, ps[4].y); stroke(g, Math.max(1, lw * 0.8), C.line); }
    function head() { drawHead(g, B, J, o); }
    /* paint order (back view): far leg, far arm, tails, near leg, body, collar+neck, head, near arm (in front when raised) */
    if (J.p && J.p.fold) { leg(far); arm(far, false); arm(near, true); leg(near); volume(); body(); collar(); head(); return; }
    leg(far); arm(far, false); leg(near); volume(); body(); collar(); head(); arm(near, true);
  }
  root.P2_BOARDFIG = { draw: draw, head: drawHead, C: C };
})(typeof window !== 'undefined' ? window : this);
