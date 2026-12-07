/* tools/suitsredraw/suits.js: the Sinister Suits (c2_suit crew, Club Kitsune) painted from scratch by code. No source bitmaps,
 * nothing generated. Same 2.5D cel rig as tools/flipredraw/flip.js (3D joints turned to the facing and projected, depth-sorted
 * capsules and panels, ink outlines, flat 3-tone cel fills base / +28% light / x0.62 shade), with a tailored body instead of
 * Flip's flared coat. Two looks of the one crew (the gangs block mixes them per man, 2:1):
 *   suit   (look A, c2_suitN1): charcoal pinstripe double-breasted suit, crimson shirt, dark tie, gold buttons and fox pin,
 *          black pork-pie hat with a crimson band, black bar shades, taped knuckles, black slacks, polished black shoes.
 *   runner (look B, c2_suitN2, "Kitsune Runner"): crimson satin bomber with black rib collar / cuffs / hem and the gold fox mask
 *          across the back, black tee, black slacks, white sneakers, wine-black mop with a fringe, round tinted shades.
 * Baked once to world/c2_suitN1_* / c2_suitN2_* by bake.py; the game never runs this file. */
(function (root) {
  'use strict';
  var INK = '#1a1220', PI = Math.PI;
  function hx(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
  function rgb(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
  var TRI = {};
  function tri(c) { if (TRI[c]) return TRI[c]; var b = hx(c); return (TRI[c] = { b: c, h: rgb(b.map(function (v) { return v + (255 - v) * 0.28; })), s: rgb(b.map(function (v) { return v * 0.62; })) }); }
  var LOOKS = {
    suit: { fam: 'suit', jacket: '#2e2d37', lining: '#5a1220', lapel: '#26252d', pin: 'rgba(205,205,220,.20)', shirt: '#9e1b2f', tie: '#2a0d14', button: '#e2b33a',
      pants: '#2c2b34', shoe: '#17161c', sole: '#0b0a0e', skin: '#e2ae88', hair: '#141218', cuff: '#e8e2d8', hat: '#17161c', band: '#4a4a56', tape: '#efe9dc',
      mouth: '#6a3430', brow: '#1a1418',
      body: { shX: 32, rT: 28, rM: 25.5, rB: 28.5, hem: -18, dT: 17, dM: 16, dB: 16.5, cz: 2 } },
    /* the Black-Suit Bouncer (bouncer: Club Kitsune door, casino back-room bouncer, Lucky 7 guards): a wall in a plain black double-breasted suit */
    bouncer: { fam: 'suit', jacket: '#1f1e26', lining: '#3a0d16', lapel: '#34323c', pin: null, shirt: '#ecebe6', tie: null, button: '#e2b33a',
      pants: '#1c1b23', shoe: '#121116', sole: '#08070a', skin: '#e0a984', hair: '#15131a', hairH: '#4a4756', cuff: '#e8e2d8', hat: null, band: null, tape: null,
      mouth: '#6a3430', brow: '#1a1418', hairS: 'slick', lw: 1.5, headR: 20.5, foxPin: 1, neckW: 1.9, hipX: 15.5, shDrop: 12, lat: 0.13, figK: 0.88,
      /* the wall: a head taller than the Suits, chest and back like a door, a bull neck, heavy legs */
      S: { hipY: 104, thigh: 54, shin: 50, torso: 74, uarm: 31, farm: 30, neck: 5, shDn: 15 },
      body: { shX: 48, rT: 43, rM: 36, rB: 34, hem: -18, dT: 30, dM: 27, dB: 22, cz: 4 } },
    /* the Club Dealer / Bartender (ck_dealer, ck_bartender): shirtsleeves, black vest, red bow tie, armband, fox pin, black bowl cut */
    dealer: { fam: 'suit', vest: 1, noShades: 1, jacket: '#1d1b22', sleeve: '#f1eee6', lining: '#1d1b22', lapel: '#1d1b22', pin: null, shirt: '#f1eee6', tie: '#6e1428', button: '#e2b33a',
      pants: '#1d1c24', shoe: '#121116', sole: '#08070a', skin: '#e0ac86', hair: '#18161c', hairH: '#3e3b48', cuff: '#d8d4c8', hat: null, band: null, tape: null, band2: '#16141a',
      mouth: '#6a3430', brow: '#1a1418', hairS: 'slick', stache: 1, foxPin: 1,
      body: { shX: 29, rT: 25, rM: 22, rB: 23.5, hem: -2, dT: 16, dM: 15, dB: 15.5, cz: 2 } },
    runner: { fam: 'runner', jacket: '#a51d31', lining: '#1b1920', lapel: '#1b1920', pin: null, shirt: '#1d1b22', tie: null, button: '#e2b33a',
      pants: '#1d1c24', shoe: '#ecebe6', sole: '#9a979e', skin: '#e6b48e', hair: '#3a1622', hairH: '#6a2a3a', cuff: '#1b1920', hat: null, band: null, tape: null,
      mouth: '#6a3430', brow: '#2a1018',
      body: { shX: 29, rT: 25, rM: 25, rB: 22, hem: 1, dT: 17, dM: 18, dB: 15.5, cz: 2 } }
  };
  var COL = LOOKS.suit, LOOK = 'suit';
  var S0 = null; function setLook(k) { if (!S0) S0 = Object.assign({}, S); LOOK = k; COL = LOOKS[k]; Object.assign(S, S0, COL.S || {}); if (COL.hipX) S.hipX = COL.hipX; S.shX = COL.body.shX; S.headR = COL.headR || 19.5; }
  /* ---------- rig (adult enforcer build: longer legs and a longer back than Flip, narrower than his coat) ---------- */
  var S = { hipY: 100, hipX: 10.5, thigh: 52, shin: 49, foot: 18, torso: 64, shX: 29, uarm: 30, farm: 28, neck: 5, headR: 19.5 };
  function v3(x, y, z) { return [x, y, z]; }
  function addv(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sc(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dn(a, s) { return [Math.sin(s || 0), -Math.cos(a) * Math.cos(s || 0), Math.sin(a) * Math.cos(s || 0)]; }
  function rotX(p, a, o) { var y = p[1] - o[1], z = p[2] - o[2], c = Math.cos(a), s = Math.sin(a); return [p[0], o[1] + y * c - z * s, o[2] + y * s + z * c]; }
  function joints(P) {
    var J = {}, pel = v3(P.px || 0, S.hipY + (P.py || 0), P.pz || 0);
    J.pel = pel;
    ['L', 'R'].forEach(function (sd) { var sg = sd === 'L' ? -1 : 1, L = P.leg[sd];
      var hip = addv(pel, v3(sg * S.hipX, 0, 0)), knee = addv(hip, sc(dn(L.t, sg * (L.s || 0.04)), S.thigh)), ank = addv(knee, sc(dn(L.t - L.k, sg * (L.s || 0.04) * 0.5), S.shin));
      var fa = (L.f != null ? L.f : 0) + (L.t - L.k) * 0.25, toe = addv(ank, v3(0, -Math.sin(fa) * S.foot * 0.3, Math.cos(fa) * S.foot));
      J['hip' + sd] = hip; J['knee' + sd] = knee; J['ank' + sd] = ank; J['toe' + sd] = toe; });
    var lean = P.lean || 0, neckB = addv(pel, v3(0, S.torso, 0)), sh0 = addv(pel, v3(0, S.torso - (S.shDn || 9), 0));
    J.chest = rotX(addv(pel, v3(0, S.torso * 0.62 + (P.breath || 0), 0)), lean, pel);
    J.neck = rotX(addv(neckB, v3(0, (P.breath || 0), 0)), lean, pel);
    J.head = rotX(addv(neckB, v3(0, S.neck + S.headR + (P.breath || 0), 1)), lean + (P.nod || 0), pel);
    J.headTilt = P.tilt || 0; J.headTurn = P.turn || 0; J.lean = lean;
    ['L', 'R'].forEach(function (sd) { var sg = sd === 'L' ? -1 : 1, A = P.arm[sd];
      var sh = rotX(addv(sh0, v3(sg * S.shX, (P.breath || 0) + (A.sy || 0), 0)), lean, pel);
      var lat = COL.lat || 0, el = addv(sh, sc(dn(A.a, sg * ((A.s != null ? A.s : 0.1) + lat)), S.uarm)), wr = addv(el, sc(dn(A.a + A.b, sg * ((A.s2 != null ? A.s2 : 0.02) - lat * 1.3)), S.farm));
      J['sh' + sd] = sh; J['el' + sd] = el; J['wr' + sd] = wr; J['hand' + sd] = addv(wr, sc(dn(A.a + A.b + (A.w || 0.1), 0), 6)); });
    J.coat = P.coat || { dx: 0, ph: 0 };
    return J;
  }
  function proj(ctx, p) { var A = ctx.A, c = Math.cos(A), s = Math.sin(A), x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c; return [ctx.cx + x * ctx.k, ctx.gy - p[1] * ctx.k, z]; }
  /* ---------- drawing helpers ---------- */
  function capsule(g, a, b, ra, rb) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 0.001, nx = -dy / L, ny = dx / L, an = Math.atan2(dy, dx);
    g.beginPath(); g.moveTo(a[0] + nx * ra, a[1] + ny * ra); g.lineTo(b[0] + nx * rb, b[1] + ny * rb);
    g.arc(b[0], b[1], rb, an + PI / 2, an - PI / 2, true); g.lineTo(a[0] - nx * ra, a[1] - ny * ra); g.arc(a[0], a[1], ra, an - PI / 2, an + PI / 2, true); g.closePath(); }
  function fillInk(g, fill, lw) { g.fillStyle = fill; g.fill(); g.lineWidth = lw || 2; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
  function limb(g, a, b, ra, rb, base) { var T = tri(base);
    capsule(g, a, b, ra, rb); g.fillStyle = T.b; g.fill();
    g.save(); capsule(g, a, b, ra, rb); g.clip(); capsule(g, [a[0] + ra * 0.95, a[1] + 1], [b[0] + rb * 0.95, b[1] + 1], ra, rb); g.fillStyle = T.s; g.fill();
    capsule(g, [a[0] - ra * 0.75, a[1]], [b[0] - rb * 0.75, b[1]], ra * 0.42, rb * 0.42); g.fillStyle = T.h; g.fill(); g.restore();
    capsule(g, a, b, ra, rb); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
  /* one continuous limb through three joints (hip-knee-ankle / shoulder-elbow-wrist): a bend, not two tubes and a ball */
  function limbPath(g, a, b, c, ra, rb, rc, ox, oy, s) {
    function nr(p, q) { var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 0.001; return [-dy / L, dx / L]; }
    var n1 = nr(a, b), n2 = nr(b, c), nb = [n1[0] + n2[0], n1[1] + n2[1]], L = Math.hypot(nb[0], nb[1]); nb = L < 0.2 ? n1 : [nb[0] / L, nb[1] / L];
    var A = [a[0] + ox, a[1] + oy], Bp = [b[0] + ox, b[1] + oy], Cp = [c[0] + ox, c[1] + oy]; ra *= s; rb *= s; rc *= s;
    var a2 = Math.atan2(n2[1], n2[0]), a1 = Math.atan2(n1[1], n1[0]);
    g.beginPath(); g.moveTo(A[0] + n1[0] * ra, A[1] + n1[1] * ra);
    g.quadraticCurveTo(Bp[0] + nb[0] * rb * 1.04, Bp[1] + nb[1] * rb * 1.04, Cp[0] + n2[0] * rc, Cp[1] + n2[1] * rc);
    g.arc(Cp[0], Cp[1], rc, a2, a2 + PI, true);
    g.quadraticCurveTo(Bp[0] - nb[0] * rb * 1.04, Bp[1] - nb[1] * rb * 1.04, A[0] - n1[0] * ra, A[1] - n1[1] * ra);
    g.arc(A[0], A[1], ra, a1 + PI, a1, true); g.closePath(); }
  function limb3(g, a, b, c, ra, rb, rc, base, crease) { var T = tri(base);
    limbPath(g, a, b, c, ra, rb, rc, 0, 0, 1); g.fillStyle = T.b; g.fill();
    g.save(); limbPath(g, a, b, c, ra, rb, rc, 0, 0, 1); g.clip(); limbPath(g, a, b, c, ra, rb, rc, ra * 0.95, 1, 1); g.fillStyle = T.s; g.fill();
    limbPath(g, a, b, c, ra, rb, rc, -ra * 0.7, 0, 0.4); g.fillStyle = T.h; g.fill();
    if (crease) { g.beginPath(); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2 * 0.2 + c[0] * 0.8, (b[1] + c[1]) / 2 * 0.2 + c[1] * 0.8); g.lineWidth = 1; g.strokeStyle = crease; g.stroke(); }
    g.restore(); limbPath(g, a, b, c, ra, rb, rc, 0, 0, 1); g.lineWidth = 2; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
  function poly(g, pts) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
  function hull(P) { P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = []; P.forEach(function (p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    up.pop(); lo.pop(); return lo.concat(up); }
  function foxMask(g, x, y, r, sq) { /* the gold Kitsune fox mask (crest): ears, cheeks, kumadori red marks */
    g.save(); g.translate(x, y); g.scale(Math.max(0.15, sq), 1);
    g.beginPath(); g.moveTo(-r, -r * 0.95); g.lineTo(-r * 0.45, -r * 0.35); g.lineTo(r * 0.45, -r * 0.35); g.lineTo(r, -r * 0.95); g.lineTo(r * 0.92, -r * 0.05);
    g.quadraticCurveTo(r * 0.6, r * 0.55, 0, r * 0.95); g.quadraticCurveTo(-r * 0.6, r * 0.55, -r * 0.92, -r * 0.05); g.closePath();
    g.fillStyle = '#e2b33a'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#5a3a08'; g.stroke();
    g.beginPath(); g.moveTo(-r * 0.62, -r * 0.1); g.quadraticCurveTo(-r * 0.35, -r * 0.3, -r * 0.12, -r * 0.05); g.moveTo(r * 0.62, -r * 0.1); g.quadraticCurveTo(r * 0.35, -r * 0.3, r * 0.12, -r * 0.05);
    g.lineWidth = Math.max(1.4, r * 0.14); g.strokeStyle = '#c0242f'; g.stroke();
    g.beginPath(); g.moveTo(-r * 0.75, -r * 0.75); g.lineTo(-r * 0.5, -r * 0.42); g.moveTo(r * 0.75, -r * 0.75); g.lineTo(r * 0.5, -r * 0.42); g.lineWidth = Math.max(1, r * 0.1); g.stroke();
    g.beginPath(); g.ellipse(0, r * 0.62, r * 0.13, r * 0.09, 0, 0, 7); g.fillStyle = '#1b1920'; g.fill(); g.restore(); }
  /* ---------- the figure ---------- */
  function paint(g, P, o) {
    var J = joints(P), ctx = { A: o.A, cx: o.cx, gy: o.gy, k: o.k || 1 }, pr = function (p) { return proj(ctx, p); }, k = ctx.k;
    var parts = []; function add(z, fn) { parts.push({ z: z, fn: fn }); }
    var fz = Math.cos(o.A), B = COL.body;
    /* legs: tailored slacks with a crease, real shoes */
    ['L', 'R'].forEach(function (sd) {
      var hip = pr(J['hip' + sd]), kn = pr(J['knee' + sd]), an = pr(J['ank' + sd]), to = pr(J['toe' + sd]);
      add(-6 + ((hip[2] + kn[2] + an[2]) / 3) * 0.1 + (P.legZ && fz > 0.3 ? P.legZ[sd] || 0 : 0), function () {
        var lw = COL.lw || 1, sl = (COL.fam === 'suit' ? [11.8, 9.8, 9.2] : [11, 9, 8.2]).map(function (v) { return v * lw; });
        limb3(g, hip, kn, an, sl[0] * k, sl[1] * k, sl[2] * k, COL.pants, 'rgba(200,200,215,.25)');
        var ht = [an[0], an[1] + 3 * k], tt = [to[0], to[1] + 3.4 * k];
        if (COL.fam === 'suit') { /* polished oxford: low, long, a shine on the toe */
          capsule(g, ht, tt, 5.6 * k, 5 * k); fillInk(g, COL.shoe, 1.8);
          g.beginPath(); g.ellipse(tt[0] - (tt[0] - ht[0]) * 0.18, tt[1] - 2.2 * k, 2.2 * k, 1 * k, 0, 0, 7); g.fillStyle = 'rgba(220,220,240,.55)'; g.fill();
          g.beginPath(); g.moveTo(ht[0] - 4 * k, ht[1] + 4.2 * k); g.lineTo(tt[0] + 4 * k * Math.sign(tt[0] - ht[0] || 1), tt[1] + 4.2 * k); g.lineWidth = 1.6; g.strokeStyle = COL.sole; g.stroke();
        } else { /* white sneaker: chunky, grey sole, a crimson tick */
          capsule(g, ht, tt, 6.6 * k, 6 * k); fillInk(g, COL.shoe, 1.8);
          g.beginPath(); g.moveTo(ht[0] - 4.5 * k, ht[1] + 4.5 * k); g.lineTo(tt[0] + 4.5 * k * Math.sign(tt[0] - ht[0] || 1), tt[1] + 4.6 * k); g.lineWidth = 2.4; g.strokeStyle = COL.sole; g.stroke();
          g.beginPath(); g.moveTo((ht[0] + tt[0]) / 2 - 3 * k, (ht[1] + tt[1]) / 2); g.lineTo((ht[0] + tt[0]) / 2 + 2 * k, (ht[1] + tt[1]) / 2 + 1.5 * k); g.lineWidth = 1.4; g.strokeStyle = '#a51d31'; g.stroke();
        }
      });
    });
    /* jacket body: a closed, tailored shell from a shoulder ring to the hem ring (waist suppressed for the suit, ribbed and
     * gathered at the waist for the bomber); panels cel-lit by their facing, pinstripes on the suit */
    var C = J.coat, shY = (J.shL[1] + J.shR[1]) / 2, PX = J.pel[0], N = 18, top = [], mid = [], bot = [], shZ = (J.shL[2] + J.shR[2]) / 2;
    var hemY = J.pel[1] + B.hem + (C.hy || 0), leanZ = Math.sin(J.lean || 0) * (shY - J.pel[1]);
    for (var i = 0; i <= N; i++) { var th = PI * 2 * i / N, sx = Math.sin(th), cz = Math.cos(th);
      var sw = (C.dx || 0) * (0.5 + 0.5 * cz) * 0.25;
      top.push([PX + sx * B.rT, shY + 3 - (COL.shDrop || 3) * Math.abs(sx) * Math.abs(sx), shZ + (B.cz || 0) + cz * B.dT]);
      mid.push([PX + sx * B.rM + sw * 0.5, (shY + hemY) * 0.5 + 6, leanZ * 0.45 + (B.cz || 0) * 0.5 + cz * B.dM]);
      bot.push([PX + sx * B.rB + sw, hemY + (COL.fam === 'suit' ? 1.5 * Math.cos(th * 2 + (C.ph || 0)) : 0), cz * B.dB + (C.dz || 0) * 0.2]); }
    (function () { /* the outline follows the cut: broad at the shoulder, in at the waist, out over the hip (no convex box) */
      function ext(r) { var P = r.map(pr), lo = P[0], hi = P[0]; P.forEach(function (p) { if (p[0] < lo[0]) lo = p; if (p[0] > hi[0]) hi = p; }); return [lo, hi]; }
      var T0 = ext(top), M0 = ext(mid), B0 = ext(bot), Bp = bot.map(pr);
      add(-200, function () { g.beginPath(); g.moveTo(T0[0][0], T0[0][1]); g.quadraticCurveTo(M0[0][0] - 1, M0[0][1], B0[0][0], B0[0][1]);
        var fr = Bp.filter(function (p) { return p[2] > -2; }).sort(function (a, b) { return a[0] - b[0]; }); fr.forEach(function (p) { g.lineTo(p[0], p[1]); });
        g.lineTo(B0[1][0], B0[1][1]); g.quadraticCurveTo(M0[1][0] + 1, M0[1][1], T0[1][0], T0[1][1]);
        var tp = top.map(pr).filter(function (p) { return p[2] > -4; }).sort(function (a, b) { return b[0] - a[0]; }); tp.forEach(function (p) { g.lineTo(p[0], p[1]); });
        g.closePath(); g.lineWidth = 4 * k; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = tri(COL.jacket).s; g.fill(); }); })();
    for (var q = 0; q < N; q++) (function (q) {
      var a = pr(top[q]), b = pr(top[q + 1]), m1 = pr(mid[q]), m2 = pr(mid[q + 1]), c = pr(bot[q + 1]), d = pr(bot[q]);
      var th = PI * 2 * (q + 0.5) / N, front = Math.cos(th) * Math.cos(o.A) - Math.sin(th) * Math.sin(o.A);
      if (front < -0.15) return; /* back-facing panels are hidden by the closed shell */
      var nz = (a[2] + b[2] + c[2] + d[2]) / 4;
      add(nz, function () {
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.quadraticCurveTo(m2[0], m2[1], c[0], c[1]); g.lineTo(d[0], d[1]); g.quadraticCurveTo(m1[0], m1[1], a[0], a[1]); g.closePath();
        var T = tri(COL.jacket), lx = Math.sin(th - o.A); var fc = lx < -0.5 ? T.h : lx > 0.75 ? T.s : T.b;
        g.fillStyle = fc; g.fill(); g.lineWidth = 1.1; g.strokeStyle = fc; g.stroke();
        if (COL.pin) { g.beginPath(); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2); g.quadraticCurveTo((m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2 - 1); g.lineWidth = 0.9; g.strokeStyle = COL.pin; g.stroke(); }
        if (COL.fam === 'runner') { /* satin sheen + the black rib hem */
          if (lx < -0.2 && lx > -0.8) { g.beginPath(); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 6 * k); g.quadraticCurveTo((m1[0] + m2[0]) / 2 - 1, (m1[1] + m2[1]) / 2, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2 - 8 * k); g.lineWidth = 2 * k; g.strokeStyle = 'rgba(255,190,190,.35)'; g.stroke(); }
          g.beginPath(); g.moveTo(d[0], d[1]); g.lineTo(c[0], c[1]); g.lineTo(c[0], c[1] - 6 * k); g.lineTo(d[0], d[1] - 6 * k); g.closePath(); g.fillStyle = COL.cuff; g.fill();
          g.beginPath(); g.moveTo((c[0] + d[0]) / 2, c[1] - 6 * k); g.lineTo((c[0] + d[0]) / 2, c[1]); g.lineWidth = 0.8; g.strokeStyle = 'rgba(120,120,140,.6)'; g.stroke(); }
        g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.lineWidth = 2 * k; g.strokeStyle = INK; g.stroke();
      });
    })(q);
    /* front of the jacket: lapels and the crimson shirt with the tie (suit), or the zip, tee and rib collar (runner) */
    var nk = pr(J.neck), pl = pr(J.pel), shL = pr(J.shL), shR = pr(J.shR);
    var fcx = function (y, d) { return pr([PX, y, (d != null ? d : B.dT) + leanZ * ((y - J.pel[1]) / Math.max(1, shY - J.pel[1]))]); };
    if (fz > 0.12) add(60, function () {
      var sq = Math.max(0.35, fz), t0 = fcx(shY + 1, B.dT + 1), bt = fcx(J.pel[1] + 26, B.dM + 1), hm = fcx(hemY + 2, B.dB + 1), w = 9 * k * sq * Math.max(1, B.rT / 28);
      if (COL.vest) { /* open black vest over a white shirt, red bow tie, gold buttons, fox pin */
        var vw = w * 1.15; poly(g, [[t0[0] - vw, t0[1]], [t0[0] + vw, t0[1]], [bt[0] + 2 * k * sq, bt[1] + 6 * k], [bt[0] - 2 * k * sq, bt[1] + 6 * k]]); g.fillStyle = COL.shirt; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke();
        [-1, 1].forEach(function (e) { g.beginPath(); g.moveTo(t0[0] + e * vw, t0[1]); g.lineTo(bt[0] + e * 2 * k * sq, bt[1] + 6 * k); g.lineTo(hm[0] + e * 1 * k * sq, hm[1] - 1); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); });
        g.beginPath(); g.moveTo(t0[0], t0[1] + 8 * k); g.lineTo(t0[0], hm[1]); g.lineWidth = 0.9; g.strokeStyle = 'rgba(40,40,60,.6)'; g.stroke();
        [4, 12, 20].forEach(function (yy) { g.beginPath(); g.arc(bt[0] + 1 * k * sq, t0[1] + 12 * k + yy * k * 0.8, 1.5 * k, 0, 7); g.fillStyle = COL.button; g.fill(); g.lineWidth = 0.8; g.strokeStyle = '#5a3a08'; g.stroke(); });
        /* shirt collar + bow tie */ poly(g, [[t0[0] - vw * 0.9, t0[1] - 1], [t0[0] - 0.5, t0[1] + 3 * k], [t0[0] - vw * 0.3, t0[1] + 7 * k]]); fillInk(g, '#ffffff', 1); poly(g, [[t0[0] + vw * 0.9, t0[1] - 1], [t0[0] + 0.5, t0[1] + 3 * k], [t0[0] + vw * 0.3, t0[1] + 7 * k]]); fillInk(g, '#ffffff', 1);
        poly(g, [[t0[0], t0[1] + 4 * k], [t0[0] - 6 * k * sq, t0[1] + 1.5 * k], [t0[0] - 6 * k * sq, t0[1] + 7 * k]]); fillInk(g, COL.tie, 1); poly(g, [[t0[0], t0[1] + 4 * k], [t0[0] + 6 * k * sq, t0[1] + 1.5 * k], [t0[0] + 6 * k * sq, t0[1] + 7 * k]]); fillInk(g, COL.tie, 1);
        g.beginPath(); g.arc(t0[0], t0[1] + 4 * k, 1.5 * k, 0, 7); g.fillStyle = tri(COL.tie).s; g.fill();
        foxMask(g, t0[0] + vw * 1.55, t0[1] + 15 * k, 2.8 * k, sq);
      } else if (COL.fam === 'suit') {
        poly(g, [[t0[0] - w, t0[1]], [t0[0] + w, t0[1]], [bt[0], bt[1]]]); g.fillStyle = COL.shirt; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke();
        /* tie */ if (COL.tie) poly(g, [[t0[0] - 2.2 * k * sq, t0[1] + 1 * k], [t0[0] + 2.2 * k * sq, t0[1] + 1 * k], [t0[0] + 1.6 * k * sq, t0[1] + 4 * k], [bt[0] + 3 * k * sq, bt[1] - 4 * k], [bt[0], bt[1] - 1 * k], [bt[0] - 3 * k * sq, bt[1] - 4 * k], [t0[0] - 1.6 * k * sq, t0[1] + 4 * k]]); if (COL.tie) fillInk(g, COL.tie, 1);
        /* shirt collar points */ poly(g, [[t0[0] - w * 0.8, t0[1] - 1], [t0[0] - 0.5, t0[1] + 3 * k], [t0[0] - w * 0.35, t0[1] + 6 * k]]); fillInk(g, tri(COL.shirt).h, 1);
        poly(g, [[t0[0] + w * 0.8, t0[1] - 1], [t0[0] + 0.5, t0[1] + 3 * k], [t0[0] + w * 0.35, t0[1] + 6 * k]]); fillInk(g, tri(COL.shirt).h, 1);
        /* peaked lapels, the overlap of the double-breasted front, gold buttons, the fox pin */
        var LW = 15 * k * sq;
        [-1, 1].forEach(function (e) { poly(g, [[t0[0] + e * w, t0[1]], [t0[0] + e * (w + 3 * k * sq), t0[1] - 1 * k], [t0[0] + e * LW, t0[1] + 7 * k], [t0[0] + e * (LW + 3 * k * sq), t0[1] + 5 * k], [t0[0] + e * (LW - 1 * k), t0[1] + 15 * k], [bt[0] + e * 1.5 * k * sq, bt[1] + 1]]);
          fillInk(g, e < 0 ? tri(COL.lapel).h : COL.lapel, 1.3); });
        g.beginPath(); g.moveTo(bt[0] + 2 * k * sq, bt[1]); g.lineTo(hm[0] + 3 * k * sq, hm[1] - 1); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke();
        [[-5.5, 4], [5.5, 4], [-5.5, 13], [5.5, 13]].forEach(function (b) { var bx = bt[0] + b[0] * k * sq + 1 * k * sq, by = bt[1] + b[1] * k;
          g.beginPath(); g.arc(bx, by, 1.6 * k, 0, 7); g.fillStyle = COL.button; g.fill(); g.lineWidth = 0.8; g.strokeStyle = '#5a3a08'; g.stroke(); });
        if (COL.foxPin) foxMask(g, t0[0] - (LW + 1 * k), t0[1] + 11 * k, 2.6 * k, sq); else { g.beginPath(); g.arc(t0[0] - (LW - 3 * k) , t0[1] + 11 * k, 1.8 * k, 0, 7); g.fillStyle = COL.button; g.fill(); g.lineWidth = 0.8; g.strokeStyle = '#5a3a08'; g.stroke(); }
        /* breast pocket square */ poly(g, [[t0[0] + (LW - 1 * k), t0[1] + 15 * k], [t0[0] + (LW + 5 * k * sq), t0[1] + 15 * k], [t0[0] + (LW + 3.5 * k * sq), t0[1] + 12.5 * k], [t0[0] + (LW + 1 * k), t0[1] + 12.8 * k]]); g.fillStyle = COL.shirt; g.fill();
      } else {
        poly(g, [[t0[0] - w * 0.9, t0[1]], [t0[0] + w * 0.9, t0[1]], [bt[0] + 2 * k * sq, bt[1] - 6 * k], [bt[0] - 2 * k * sq, bt[1] - 6 * k]]); g.fillStyle = COL.shirt; g.fill();
        g.beginPath(); g.moveTo(t0[0] - w * 0.9, t0[1]); g.lineTo(bt[0] - 2 * k * sq, bt[1] - 6 * k); g.lineTo(hm[0] - 1 * k * sq, hm[1] - 6 * k); g.moveTo(t0[0] + w * 0.9, t0[1]); g.lineTo(bt[0] + 2 * k * sq, bt[1] - 6 * k); g.lineTo(hm[0] + 1 * k * sq, hm[1] - 6 * k);
        g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(bt[0] + 2 * k * sq, bt[1] - 6 * k); g.lineTo(hm[0] + 1 * k * sq, hm[1] - 6 * k); g.lineWidth = 1.2; g.strokeStyle = '#d8d0c0'; g.stroke(); /* zip */
        /* gold fox crest on the chest */ foxMask(g, t0[0] + 13 * k * sq, t0[1] + 15 * k, 3.6 * k, sq);
      }
    });
    /* back detail: the suit's centre seam and vent; the runner's big gold fox mask */
    (function () { var bf = -fz; if (bf <= 0.25) return; var bp = pr([PX, shY - 26, -B.dT - 1 - leanZ * 0.3]), lo = pr([PX, hemY, -B.dB - 1]);
      add(Math.max(bp[2], lo[2]) + 1, function () {
        if (COL.fam === 'runner') foxMask(g, bp[0], bp[1], 13 * k, bf);
        else if (COL.vest) { g.beginPath(); g.moveTo(bp[0] - 9 * k, bp[1] - 17 * k); g.lineTo(bp[0] - 4 * k, lo[1] - 4 * k); g.moveTo(bp[0] + 9 * k, bp[1] - 17 * k); g.lineTo(bp[0] + 4 * k, lo[1] - 4 * k); g.lineWidth = 2.4; g.strokeStyle = '#2a2833'; g.stroke(); g.fillStyle = '#c9a23a'; g.fillRect(bp[0] - 3 * k, lo[1] - 7 * k, 6 * k, 3 * k); }
        else { g.beginPath(); g.moveTo(bp[0], bp[1] - 18 * k); g.quadraticCurveTo(bp[0] + 1, (bp[1] + lo[1]) / 2, lo[0], lo[1] - 9 * k); g.lineTo(lo[0], lo[1]); g.lineWidth = 1.3; g.strokeStyle = 'rgba(10,8,16,.8)'; g.stroke(); }
      }); })();
    /* jacket collar behind the neck (shirt collar for the suit, black rib for the bomber) */
    add(fz < 0 ? 25 : -8, function () { var cx = (shL[0] + shR[0]) / 2, cw = 9 * k * Math.abs(fz) + 3 * k;
      capsule(g, [cx - cw, nk[1] + 3 * k], [cx + cw, nk[1] + 3 * k], 3.6 * k, 3.6 * k); fillInk(g, COL.fam === 'suit' ? (fz < 0 ? tri(COL.jacket).b : tri(COL.shirt).b) : COL.cuff, 1.5); });
    /* arms: tailored sleeves (shirt cuff showing, taped knuckles) / satin sleeves with black rib cuffs */
    ['L', 'R'].forEach(function (sd) {
      var sh = pr(J['sh' + sd]), el = pr(J['el' + sd]), wr = pr(J['wr' + sd]), hd = pr(J['hand' + sd]), side = sd === 'L' ? -1 : 1;
      var near = sh[2] > 0 || Math.abs(fz) > 0.7, z = (sh[2] + el[2] + wr[2]) / 3 + (near ? 18 : -4) + (P.armZ && P.armZ[sd] || 0);
      /* the padded shoulder: the jacket runs from the collar out over the top of the sleeve, so the arm grows out of the jacket */
      var yk = pr([J.neck[0] + side * 9 * (COL.neckW || 1) * 0.8, J.neck[1] - 3, J.neck[2] + (B.cz || 0)]);
      add(Math.min(z, (sh[2] + yk[2]) / 2 + (near ? 17 : -5)), function () { var T = tri(COL.jacket); var LW_ = COL.lw || 1; capsule(g, yk, sh, 7.5 * k * LW_, 10.8 * k * LW_); g.fillStyle = side * Math.cos(o.A) < 0 ? T.h : T.b; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
        capsule(g, yk, sh, 6.5 * k * LW_, 9.8 * k * LW_); g.fillStyle = side * Math.cos(o.A) < 0 ? T.h : T.b; g.fill(); });
      add(z, function () {
        limb3(g, sh, el, wr, 10.2 * k * (COL.lw || 1), 9.2 * k * (COL.lw || 1), 8 * k * (COL.lw || 1), COL.sleeve || COL.jacket, COL.fam === 'runner' ? 'rgba(255,190,190,.35)' : null);
        if (COL.band2) { var bc = [sh[0] + (el[0] - sh[0]) * 0.5, sh[1] + (el[1] - sh[1]) * 0.5], dx = el[0] - sh[0], dy = el[1] - sh[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, nx = -uy, ny = ux, hl = 3.6 * k, hw2 = 9.8 * k;
          poly(g, [[bc[0] - ux * hl + nx * hw2, bc[1] - uy * hl + ny * hw2], [bc[0] + ux * hl + nx * hw2, bc[1] + uy * hl + ny * hw2], [bc[0] + ux * hl - nx * hw2, bc[1] + uy * hl - ny * hw2], [bc[0] - ux * hl - nx * hw2, bc[1] - uy * hl - ny * hw2]]); fillInk(g, COL.band2, 1.3); }
        var cA = [wr[0] + (el[0] - wr[0]) * 0.12, wr[1] + (el[1] - wr[1]) * 0.12];
        if (COL.fam === 'suit') { capsule(g, [wr[0] + (el[0] - wr[0]) * 0.06, wr[1] + (el[1] - wr[1]) * 0.06], wr, 6.6 * k, 6.4 * k); fillInk(g, COL.cuff, 1.2); }
        else { capsule(g, [wr[0] + (el[0] - wr[0]) * 0.2, wr[1] + (el[1] - wr[1]) * 0.2], wr, 8.6 * k, 8 * k); fillInk(g, COL.cuff, 1.4); }
        var T = tri(COL.skin), ang = Math.atan2(hd[1] - wr[1], hd[0] - wr[0]);
        g.save(); g.translate(hd[0], hd[1]); g.rotate(ang - PI / 2); g.scale(1.25 * Math.sqrt(COL.lw || 1), 1.25 * Math.sqrt(COL.lw || 1));
        if (P.open && P.open[sd]) { /* open hand: palm and fingers */
          g.beginPath(); g.ellipse(0, 0.5 * k, 4.2 * k, 5.2 * k, 0, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
          for (var f = -1.5; f <= 1.5; f++) { capsule(g, [f * 2.1 * k, 3.5 * k], [f * 2.3 * k, 8.2 * k], 1.05 * k, 0.95 * k); fillInk(g, T.b, 1); }
          g.beginPath(); g.ellipse(-4 * k * side, 0, 1.6 * k, 3 * k, 0.5 * side, 0, 7); fillInk(g, T.b, 1);
        } else {
          g.beginPath(); g.ellipse(0, 0, 4.4 * k, 5.2 * k, 0, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
          g.beginPath(); g.ellipse(1.4 * k, 1 * k, 2.3 * k, 3.2 * k, 0, 0, 7); g.fillStyle = T.s; g.fill();
          if (COL.tape) { g.beginPath(); g.rect(-4 * k, 1.2 * k, 8 * k, 1.9 * k); g.fillStyle = COL.tape; g.fill(); g.lineWidth = 0.8; g.strokeStyle = 'rgba(40,30,30,.7)'; g.stroke(); }
          else { g.beginPath(); g.moveTo(-3.4 * k, 2.3 * k); g.lineTo(3.2 * k, 2.3 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(60,20,20,.7)'; g.stroke(); }
          g.beginPath(); g.ellipse(-3.4 * k, -1 * k, 1.6 * k, 2.7 * k, 0.4, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.1; g.strokeStyle = INK; g.stroke();
        }
        g.restore();
        if (P.prop && P.prop.hand === sd) prop(g, hd, k, P.prop);
      });
    });
    var hd = pr(J.head);
    add(hd[2] + 30, function () { head(g, hd, nk, o.A + (J.headTurn || 0), k, J.headTilt, P); });
    parts.sort(function (a, b) { return a.z - b.z; }).forEach(function (p) { p.fn(); });
    if (P.smoke) puff(g, hd, k, P.smoke);
    return J;
  }
  function prop(g, hd, k, p) {
    if (p.kind === 'cig') { g.save(); g.translate(hd[0] + 3 * k, hd[1] - 4 * k); g.rotate(-0.5); g.fillStyle = '#f2efe6'; g.fillRect(0, -1 * k, 9 * k, 2 * k); g.fillStyle = '#d9a43a'; g.fillRect(0, -1 * k, 2.5 * k, 2 * k);
      g.fillStyle = p.lit ? '#ff6a2a' : '#8a3a20'; g.fillRect(8 * k, -1 * k, 2 * k, 2 * k); g.restore(); }
    if (p.kind === 'can') { g.save(); g.translate(hd[0], hd[1] - 9 * k); g.rotate(0.15); capsule(g, [0, -8 * k], [0, 6 * k], 3.6 * k, 3.6 * k); fillInk(g, '#c0242f', 1.4);
      g.fillStyle = '#e8e4d8'; g.fillRect(-3 * k, -12 * k, 6 * k, 3 * k); if (p.spray) { g.globalAlpha = 0.55; g.fillStyle = '#e2b33a'; g.beginPath(); g.ellipse(-2 * k, -18 * k - p.spray * 2 * k, 4 * k + p.spray * 2 * k, 3 * k + p.spray * k, 0, 0, 7); g.fill(); g.globalAlpha = 1; } g.restore(); }
  }
  function puff(g, hd, k, n) { g.save(); g.globalAlpha = 0.5; g.fillStyle = '#e8e8ee'; for (var i = 0; i < n; i++) { g.beginPath(); g.arc(hd[0] + (8 + i * 5) * k, hd[1] - (14 + i * 7) * k, (3 + i * 1.6) * k, 0, 7); g.fill(); } g.restore(); }
  function head(g, hd, nk, A, k, tilt, P) {
    var fz = Math.cos(A), sx = Math.sin(A), R = S.headR * k, x = hd[0], y = hd[1], T = tri(COL.skin), H = tri(COL.hair);
    capsule(g, [nk[0], nk[1] + 2 * k], [x, y + R * 0.6], 5.4 * k * (COL.neckW || 1), 5.4 * k * (COL.neckW || 1)); fillInk(g, T.s, 1.6);
    g.save(); g.translate(x, y); g.rotate(tilt || 0);
    var hw = R * (0.84 + 0.1 * Math.abs(sx));
    
    /* skull / face: a squarer adult jaw */
    function skull() { g.beginPath(); g.moveTo(-hw, -R * 0.2); g.quadraticCurveTo(-hw, -R * 1.05, 0, -R * 1.05); g.quadraticCurveTo(hw, -R * 1.05, hw, -R * 0.2);
      g.quadraticCurveTo(hw * 1.0, R * 0.62, hw * 0.55 + sx * 2 * k, R * 0.92); g.quadraticCurveTo(sx * 3 * k, R * 1.08, -hw * 0.55 + sx * 2 * k, R * 0.92); g.quadraticCurveTo(-hw, R * 0.62, -hw, -R * 0.2); g.closePath(); }
    skull(); fillInk(g, T.b, 2);
    g.save(); skull(); g.clip(); g.beginPath(); g.ellipse(R * 0.78 + sx * 3 * k, R * 0.2, R * 0.55, R * 1.3, 0, 0, 7); g.fillStyle = T.s; g.fill(); g.restore();
    if (fz > -0.25) {
      var fx = sx * R * 0.55, sq = Math.max(0.3, Math.abs(fz)), ex = 5.6 * k * sq;
      [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return; var cx = fx + e * ex;
        g.beginPath(); g.moveTo(cx - 3.8 * k * sq, -6.2 * k + (e > 0 ? 0 : 0.4 * k)); g.lineTo(cx + 3.8 * k * sq, -5.6 * k + (e < 0 ? 0 : 0.4 * k)); g.lineWidth = 2.4 * k; g.strokeStyle = COL.brow; g.stroke(); });
      if (COL.noShades) {
        if (COL.stache) { g.beginPath(); g.moveTo(fx - 4.2 * k * sq, 6.4 * k); g.quadraticCurveTo(fx, 4.6 * k, fx + 4.2 * k * sq, 6.4 * k); g.lineTo(fx + 3 * k * sq, 7.6 * k); g.quadraticCurveTo(fx, 6.4 * k, fx - 3 * k * sq, 7.6 * k); g.closePath(); g.fillStyle = '#18161c'; g.fill(); }
        [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return; var cx = fx + e * ex; g.beginPath(); g.ellipse(cx, -1.2 * k, 2.6 * k * sq, 1.8 * k, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(cx + sx * 0.8 * k, -1.2 * k, 1.1 * k, 0, 7); g.fillStyle = '#2a1a10'; g.fill(); });
      } else if (COL.fam === 'suit') { /* black bar shades */
        var lx0 = fx - ex - 4.4 * k * sq, lx1 = fx + ex + 4.4 * k * sq; if (fz <= 0.35) { lx0 = fx + sx * 3.4 * k - 3.6 * k; lx1 = fx + sx * 3.4 * k + 3.6 * k; }
        g.beginPath(); g.moveTo(lx0, -3.6 * k); g.lineTo(lx1, -3.6 * k); g.lineTo(lx1 - 0.8 * k, 0.8 * k); g.lineTo(fx + 1.2 * k, 0.8 * k); g.lineTo(fx, -0.6 * k); g.lineTo(fx - 1.2 * k, 0.8 * k); g.lineTo(lx0 + 0.8 * k, 0.8 * k); g.closePath();
        g.fillStyle = '#121016'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(lx0 + 1.5 * k, -2.6 * k); g.lineTo(lx0 + 4 * k, -2.6 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(190,200,255,.75)'; g.stroke();
        if (Math.abs(sx) > 0.3) { g.beginPath(); g.moveTo(sx > 0 ? lx0 : lx1, -2.6 * k); g.lineTo(-sx * R * 0.55, -2 * k); g.lineWidth = 1.2; g.strokeStyle = '#121016'; g.stroke(); }
      } else { /* round tinted shades */
        [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return; var cx = fx + e * ex;
          g.beginPath(); g.ellipse(cx, -1.4 * k, 3.4 * k * sq, 3 * k, 0, 0, 7); g.fillStyle = 'rgba(90,20,40,.85)'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke();
          g.beginPath(); g.moveTo(cx - 1.8 * k * sq, -2.6 * k); g.lineTo(cx - 0.4 * k * sq, -3 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(255,200,210,.8)'; g.stroke(); });
        if (fz > 0.35) { g.beginPath(); g.moveTo(fx - ex + 3.4 * k * sq, -1.8 * k); g.lineTo(fx + ex - 3.4 * k * sq, -1.8 * k); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); }
      }
      g.beginPath(); g.moveTo(fx + sx * 2 * k, 1.2 * k); g.lineTo(fx + sx * 3.6 * k + 0.6 * k, 5 * k); g.lineTo(fx + sx * 1 * k, 5.4 * k); g.lineWidth = 1.2; g.strokeStyle = 'rgba(90,40,30,.8)'; g.stroke();
      var mo = P && P.mouth || 'flat';
      g.beginPath(); if (mo === 'pain') { g.ellipse(fx, 9.4 * k, 2.6 * k * sq, 1.8 * k, 0, 0, 7); g.fillStyle = COL.mouth; g.fill(); }
      else if (mo === 'grit') { g.rect(fx - 3 * k * sq, 8.4 * k, 6 * k * sq, 2 * k); g.fillStyle = '#f4efe6'; g.fill(); g.lineWidth = 1.1; g.strokeStyle = COL.mouth; g.stroke(); }
      else { g.moveTo(fx - 3.2 * k * sq, 9.2 * k); g.lineTo(fx + 3.2 * k * sq, 8.8 * k); g.lineWidth = 1.6; g.strokeStyle = COL.mouth; g.stroke(); }
      if (Math.abs(sx) > 0.3) { g.beginPath(); g.ellipse(-sx * R * 0.22, 1.5 * k, 2.4 * k, 3.6 * k, 0, 0, 7); fillInk(g, T.b, 1.3); }
    }
    if (COL.hairS === 'slick') {
      /* slicked-back black hair (the portrait): a close cap with a low front hairline, a little height on top, comb lines swept back, short sideburns */
      var back = fz <= -0.25, hwx = hw * 1.04;
      g.beginPath();
      if (back) { g.moveTo(-hwx, R * 0.5); g.lineTo(-hwx, -R * 0.3); g.bezierCurveTo(-hwx, -R * 1.4, hwx, -R * 1.4, hwx, -R * 0.3); g.lineTo(hwx, R * 0.5); g.quadraticCurveTo(0, R * 0.78, -hwx, R * 0.5); }
      else { g.moveTo(-hwx, R * 0.18); g.lineTo(-hwx, -R * 0.3); g.bezierCurveTo(-hwx, -R * 1.42, hwx, -R * 1.42, hwx, -R * 0.3); g.lineTo(hwx, R * 0.18); g.lineTo(hwx * 0.9, -R * 0.1); g.quadraticCurveTo(hwx * 0.3, -R * 0.52 + sx * R * 0.05, 0, -R * 0.56); g.quadraticCurveTo(-hwx * 0.3, -R * 0.52 + sx * R * 0.05, -hwx * 0.9, -R * 0.1); g.closePath(); }
      fillInk(g, H.b, 1.8);
      g.save(); g.clip(); g.beginPath(); g.ellipse(hwx * 0.75, R * 0.1, hwx * 0.6, R * 1.4, 0, 0, 7); g.fillStyle = H.s; g.fill(); g.restore();
      g.lineWidth = 1.1; g.strokeStyle = COL.hairH; for (var hl = -2; hl <= 2; hl++) { g.beginPath(); g.moveTo(hl * R * 0.2 + sx * R * 0.3, -R * 1.18); g.quadraticCurveTo(hl * R * 0.3 - sx * R * 0.1, -R * 0.85, hl * R * 0.32 - sx * R * 0.35, -R * 0.45); g.stroke(); }
    } else if (COL.fam === 'suit' && COL.hairS === 'shaved') {
      /* shaved head: a stubble shadow over the crown and temples, a shine on top */
      g.save(); skull(); g.clip(); g.beginPath(); g.ellipse(0, -R * 0.35, hw * 1.15, R * 0.8, 0, PI, 0); g.lineTo(hw * 1.2, -R * 0.2); g.lineTo(-hw * 1.2, -R * 0.2); g.closePath(); g.fillStyle = 'rgba(38,35,44,.62)'; g.fill();
      if (fz < -0.25) { g.beginPath(); g.rect(-hw * 1.2, -R * 1.3, hw * 2.4, R * 2.6); g.fill(); }
      g.beginPath(); g.ellipse(-hw * 0.3 + sx * 3 * k, -R * 0.8, hw * 0.4, R * 0.1, -0.25, 0, 7); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); g.restore(); skull(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    } else if (COL.fam === 'suit' && COL.hat) {
      /* short black hair under the hat: sideburns + nape */
      g.save(); skull(); g.clip(); g.beginPath();
      if (fz > -0.25) { g.rect(-hw * 1.2, -R * 1.3, hw * 2.4, R * 0.62); if (Math.abs(sx) > 0.3) g.rect(sx < 0 ? hw * 0.25 : -hw * 1.2, -R, hw * 0.95, R * 1.0); else { g.rect(-hw * 1.2, -R, hw * 0.3, R * 0.95); g.rect(hw * 0.9, -R, hw * 0.3, R * 0.95); } }
      else g.rect(-hw * 1.2, -R * 1.3, hw * 2.4, R * 2.1);
      g.fillStyle = H.b; g.fill(); g.restore(); skull(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      /* the pork-pie hat: flat crown with a telescope dent, crimson band, short snap brim seen a little from above */
      var bw = R * 1.32, by = -R * 0.62, ch = R * 0.72, cw = R * 0.92, fwd = sx;
      g.beginPath(); g.ellipse(fwd * R * 0.12, by, bw, R * 0.28, 0, 0, 7); fillInk(g, tri(COL.hat).h, 1.8);
      g.beginPath(); g.moveTo(-cw, by); g.lineTo(-cw * 0.94, by - ch); g.quadraticCurveTo(0, by - ch - R * 0.1, cw * 0.94, by - ch); g.lineTo(cw, by); g.quadraticCurveTo(0, by + R * 0.16, -cw, by); g.closePath(); fillInk(g, COL.hat, 1.8);
      g.beginPath(); g.moveTo(-cw * 0.98, by - R * 0.06); g.lineTo(-cw * 0.97, by - R * 0.24); g.quadraticCurveTo(0, by - R * 0.12, cw * 0.97, by - R * 0.24); g.lineTo(cw * 0.98, by - R * 0.06); g.quadraticCurveTo(0, by + R * 0.1, -cw * 0.98, by - R * 0.06); g.closePath(); g.fillStyle = COL.band; g.fill();
      g.beginPath(); g.ellipse(0, by - ch + R * 0.02, cw * 0.62, R * 0.08, 0, 0, 7); g.fillStyle = tri(COL.hat).h; g.fill();
      g.beginPath(); g.moveTo(-cw * 0.7, by - ch * 0.55); g.quadraticCurveTo(-cw * 0.5, by - ch * 0.9, -cw * 0.25, by - ch * 0.95); g.lineWidth = 1.2; g.strokeStyle = 'rgba(200,200,230,.35)'; g.stroke();
      if (fz > 0.2) { g.beginPath(); g.ellipse(fwd * R * 0.12, by + R * 0.06, bw * 0.98, R * 0.22, 0, 0.1, PI - 0.1); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
    } else {
      /* wine-black mop: one mass of hair over the crown, down to the nape at the back, a ragged fringe over the brow */
      var side = Math.abs(sx) > 0.3 && fz > -0.25, back = fz <= -0.25, hwx = hw * 1.12;
      var yl = back ? R * 0.62 : side ? (sx > 0 ? R * 0.62 : -R * 0.32) : R * 0.12, yr = back ? R * 0.62 : side ? (sx > 0 ? -R * 0.32 : R * 0.62) : R * 0.12;
      g.beginPath(); g.moveTo(-hwx, yl); g.lineTo(-hwx, -R * 0.35); g.bezierCurveTo(-hwx, -R * 1.42, hwx, -R * 1.42, hwx, -R * 0.35); g.lineTo(hwx, yr);
      var nT = 7; for (var t = 1; t < nT; t++) { var u = t / nT, xx = hwx - 2 * hwx * u, yy = yr + (yl - yr) * u + (back ? 0 : (t % 2 ? R * 0.16 : -R * 0.02)); if (!back && !side) yy = -R * 0.3 + (t % 2 ? R * 0.18 : 0) + sx * 0; g.lineTo(xx, yy); }
      g.closePath(); fillInk(g, H.b, 1.8);
      g.save(); g.clip(); g.beginPath(); g.ellipse(hwx * 0.7, R * 0.1, hwx * 0.6, R * 1.3, 0, 0, 7); g.fillStyle = H.s; g.fill();
      g.beginPath(); g.ellipse(-hwx * 0.35 + sx * 3 * k, -R * 0.95, hwx * 0.42, R * 0.14, -0.25, 0, 7); g.fillStyle = COL.hairH; g.fill(); g.restore();
      g.lineWidth = 1; g.strokeStyle = H.s; for (var hl = -2; hl <= 2; hl++) { g.beginPath(); g.moveTo(hl * R * 0.18 + sx * R * 0.3, -R * 1.12); g.quadraticCurveTo(hl * R * 0.3, -R * 0.8, hl * R * 0.36 - sx * R * 0.1, -R * 0.42); g.stroke(); }
    }
    g.restore();
  }
  /* ---------- poses ---------- */
  function base() { return { leg: { L: { t: 0, k: 0.06 }, R: { t: 0, k: 0.06 } }, arm: { L: { a: 0.05, b: 0.2, s: 0.06, s2: -0.1 }, R: { a: 0.05, b: 0.2, s: 0.06, s2: -0.1 } }, lean: 0.0, coat: { dx: 0, ph: 0 } }; }
  function walkPose(i, n, run) {
    var p = i / n * PI * 2, P = base(), A = run ? 0.7 : 0.4, K = run ? 1.25 : 0.72;
    function lg(ph) { var t = A * Math.sin(ph), kk = 0.1 + K * Math.pow(Math.max(0, Math.cos(ph)), 1.5) + (run ? 0.25 : 0); return { t: t + (run ? 0.1 : 0), k: kk }; }
    P.leg.L = lg(p); P.leg.R = lg(p + PI);
    var sw = run ? 0.9 : 0.38; /* the Suit walks composed: short arm swing */
    P.arm.L = { a: -sw * Math.sin(p) + (run ? 0.2 : 0), b: (run ? 1.4 : 0.25) + 0.18 * Math.max(0, -Math.sin(p)), s: 0.06, s2: -0.08 };
    P.arm.R = { a: sw * Math.sin(p) + (run ? 0.2 : 0), b: (run ? 1.4 : 0.25) + 0.18 * Math.max(0, Math.sin(p)), s: 0.06, s2: -0.08 };
    P.lean = run ? 0.15 : 0.03; P.coat = { dx: (run ? 6 : 3) * Math.sin(p), ph: p };
    P.px = (run ? 1.4 : 0.9) * Math.sin(p) * 0.8; P.breath = (run ? 1.2 : 0.6) * Math.abs(Math.cos(p));
    return P; }
  function idlePose(i) { var P = base(), b = [0, 1, 2, 1][i]; /* the bodyguard stance: feet apart, hands folded over the belt */
    P.leg.L = { t: 0, k: 0.05, s: 0.14 }; P.leg.R = { t: 0, k: 0.05, s: 0.14 };
    P.arm.L = { a: 0.28, b: 0.6, s: 0.02, s2: -0.62 }; P.arm.R = { a: 0.26, b: 0.66, s: 0.02, s2: -0.66 };
    P.breath = b * 0.7; P.coat = { dx: 0, ph: 0 }; P.nod = 0.02; return P; }
  function hurtPose(i) { var P = base(), u = [0.6, 1, 0.75, 0.35][i];
    P.lean = -0.28 * u; P.nod = -0.25 * u; P.tilt = 0.2 * u; P.mouth = 'pain';
    P.leg.L = { t: -0.32 * u, k: 0.28 * u + 0.08, s: 0.1 }; P.leg.R = { t: 0.24 * u, k: 0.2, s: 0.08 };
    P.arm.L = { a: -0.55 * u, b: 0.9 * u, s: 0.45 * u + 0.1 }; P.arm.R = { a: 0.75 * u, b: 1.3 * u, s: 0.25 }; P.pz = -6 * u; P.coat = { dx: 0, ph: i }; return P; }
  function kneelPose(i) { var P = base(), b = [0, 1, 2, 1][i];
    /* down on both knees, sitting back on the heels (no trailing leg), hands on the thighs, head hung */
    /* down on one knee: right foot planted, left knee on the floor with the shin behind and the toes tucked, a forearm on the knee */
    P.leg.R = { t: 1.4, k: 1.42, s: 0.2 }; P.leg.L = { t: 0.08, k: 1.6, s: 0.12, f: 2.75 };
    P.lean = 0.3 + b * 0.025; P.nod = 0.3; P.mouth = 'pain'; P.breath = b * 0.5; P.legZ = { R: 40 };
    P.arm.R = { a: 0.95, b: 0.45, s: 0.1, s2: -0.1 }; P.arm.L = { a: 0.2, b: 0.35, s: 0.18 }; P.coat = { dx: 0, ph: 0 }; return P; }
  function readyPose(i) { var P = base(), b = [0, 1, 2, 1][i || 0]; /* Iron Shell: a tight high guard, forearms up like shutters */
    P.leg.L = { t: 0.42, k: 0.34, s: 0.3 }; P.leg.R = { t: -0.36, k: 0.2, s: 0.28 };
    P.arm.L = { a: 0.95, b: 1.85, s: 0.05, s2: -0.3 }; P.arm.R = { a: 0.7, b: 2.05, s: 0.1, s2: -0.35 };
    P.lean = 0.08; P.nod = 0.08; P.breath = b * 0.5; P.mouth = 'flat'; return P; }
  function hookPose(f) { /* Body Hook: 0 dip + load, 1 hook through, 2 follow-through, 3 recover */ var P = readyPose(0);
    if (f === 0) { P.arm.R = { a: 0.35, b: 1.9, s: 0.55, s2: -0.1 }; P.turn = -0.3; P.lean = 0.12; P.leg.L = { t: 0.42, k: 0.42, s: 0.24 }; P.py = -3; }
    if (f === 1) { P.arm.R = { a: 1.35, b: 0.75, s: 0.45, s2: -0.9 }; P.turn = 0.3; P.lean = 0.3; P.leg.L = { t: 0.62, k: 0.55, s: 0.2 }; P.leg.R = { t: -0.45, k: 0.12, s: 0.22 }; P.mouth = 'grit'; P.px = 6; }
    if (f === 2) { P.arm.R = { a: 1.5, b: 0.3, s: 0.05, s2: -0.5 }; P.turn = 0.5; P.lean = 0.34; P.leg.L = { t: 0.66, k: 0.58, s: 0.2 }; P.leg.R = { t: -0.5, k: 0.1, s: 0.22 }; P.mouth = 'grit'; P.px = 9; P.arm.L = { a: 0.6, b: 1.9, s: 0.1, s2: -0.4 }; }
    if (f === 3) { P.arm.R = { a: 0.9, b: 1.6, s: 0.15, s2: -0.4 }; P.lean = 0.14; }
    return P; }
  function shellPose(f) { /* Iron Shell / Bodyguard Brace: forearms slam together in front of the face */ var P = readyPose(0);
    var u = [0.3, 1, 1, 0.6][f];
    P.arm.L = { a: 0.95 + 0.45 * u, b: 1.85 + 0.15 * u, s: 0.05 + 0.25 * u, s2: -0.3 - 0.75 * u }; P.arm.R = { a: 0.7 + 0.7 * u, b: 2.05 + 0.1 * u, s: 0.1 + 0.25 * u, s2: -0.35 - 0.75 * u };
    P.leg.L = { t: 0.36 + 0.06 * u, k: 0.3 + 0.15 * u, s: 0.3 }; P.leg.R = { t: -0.3 - 0.05 * u, k: 0.18 + 0.12 * u, s: 0.28 }; P.nod = 0.15 * u; P.mouth = 'grit'; P.py = -3 * u; return P; }
  function smokePose(f) { var P = idlePose(0), u = [0, 0.5, 1, 1][f]; /* front: the right hand brings the cigarette up to the mouth */
    P.arm.R = { a: 0.3 + 0.75 * u, b: 0.6 + 1.75 * u, s: 0.05 + 0.15 * u, s2: -0.6 - 0.25 * u }; P.prop = { kind: 'cig', hand: 'R', lit: f >= 2 }; P.smoke = f === 3 ? 3 : f === 0 ? 1 : 0;
    P.open = { R: false }; return P; }
  function shovePose(f) { var P = base(); var u = [0.3, 0.8, 1][f]; /* side: both palms shove forward */
    P.leg.L = { t: 0.25 + 0.25 * u, k: 0.25 + 0.15 * u, s: 0.1 }; P.leg.R = { t: -0.3 - 0.15 * u, k: 0.1, s: 0.1 };
    P.arm.L = { a: 1.1 + 0.3 * u, b: 0.6 - 0.45 * u, s: 0.15 }; P.arm.R = { a: 1.0 + 0.35 * u, b: 0.7 - 0.5 * u, s: 0.15 }; P.lean = 0.1 + 0.12 * u; P.open = { L: true, R: true }; P.mouth = 'grit'; return P; }
  function tipPose(f) { var P = idlePose(0), u = [0, 0.6, 1][f]; /* front: two fingers to the hat brim (suit) / a hand through the hair (runner) */
    P.arm.R = { a: 0.4 + 0.9 * u, b: 0.6 + 1.85 * u, s: 0.15 + 0.2 * u, s2: -0.4 - 0.1 * u }; P.open = { R: u > 0.5 }; P.tilt = -0.06 * u; P.nod = -0.04 * u; return P; }
  function sprayPose(f) { var P = base(), u = [0, 0.5, 1, 0.7][f]; /* back: the right arm up at the wall, the can hissing */
    P.leg.L = { t: 0.05, k: 0.08, s: 0.14 }; P.leg.R = { t: -0.05, k: 0.1, s: 0.14 };
    P.arm.R = { a: 2.3 + 0.25 * u, b: 0.35 - 0.2 * u, s: 0.25 + 0.1 * u }; P.arm.L = { a: 0.1, b: 0.3, s: 0.15 }; P.prop = { kind: 'can', hand: 'R', spray: f ? f : 0 }; return P; }
  function grounded(P) { var J = joints(P), lo = Math.min(J.ankL[1], J.ankR[1], J.toeL[1], J.toeR[1]), kn = Math.min(J.kneeL[1], J.kneeR[1]) - 3; P.py = (P.py || 0) - (Math.min(lo - 5, kn)); return P; }
  var FACE = { front: 0, right: PI / 2, back: PI, left: -PI / 2 };
  function cellCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function figure(g, P, o) { var py = P.py || 0; grounded(P); var J = paint(g, P, o); return J; }
  root.SUITS = { paint: paint, figure: figure, joints: joints, setLook: setLook, LOOKS: LOOKS, walkPose: walkPose, idlePose: idlePose, hurtPose: hurtPose, kneelPose: kneelPose,
    readyPose: readyPose, hookPose: hookPose, shellPose: shellPose, smokePose: smokePose, shovePose: shovePose, tipPose: tipPose, sprayPose: sprayPose, FACE: FACE, cellCanvas: cellCanvas, S: S };
})(this);
