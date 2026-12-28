/* ryo-aoi-preview/tools/ra.js: PREVIEW ONLY. Ryo and Aoi (default outfits) repainted by code on the new Chapter 2 cel rig.
 * Forked from tools/bossredraw/boss.js (Nails / Tetsu / Jin) <- punks.js <- flip.js: 3D joints turned to the facing and projected,
 * depth-sorted capsules and panels, ink outlines, flat 3-tone cel fills (base / +28% light / x0.62 shade). No bitmaps, nothing generated. */
(function (root) {
  'use strict';
  var INK = '#1a1220', PI = Math.PI;
  function hx(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
  function rgb(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
  var TRI = {};
  function tri(c) { if (TRI[c]) return TRI[c]; var b = hx(c); return (TRI[c] = { b: c, h: rgb(b.map(function (v) { return v + (255 - v) * 0.28; })), s: rgb(b.map(function (v) { return v * 0.62; })) }); }
  /* the three looks. Y1 Murasaki: long ankle-length purple tokkofuku, leopard lining, white sarashi, white bontan, black regent pompadour,
   * lean and tall. Y2 Leopard (Nails' own colours): short black leather jacket over a leopard shirt + gold chain, wide purple bontan,
   * brown punch perm, round tinted shades, stocky. Y3 Hachimaki: calf-length purple coat, leopard lining, black bontan, bleached
   * pompadour under a white hachimaki with the red sun, middleweight. */
  /* NAILS: cream double-breasted suit (peaked lapels, two button pairs), mustard leopard shirt + gold chain, cream trousers, brown loafers,
   *   black punch perm, dark rectangular shades, gold-lacquered nails (the Gold-Nail Rake). Heavy, broad, imposing.
   * TETSU: older, rougher street punk (matches the new portrait): open red aloha shirt with yellow hibiscus, short sleeves, white tee,
   *   gold chain, cream slacks, tan shoes, loose dark curls, stubble + goatee, scar through the brow, tanned skin, thick neck.
   * JIN: lime hooded track jacket (black rib cuffs/hem, zip), black tee, black slim trousers, black/lime sneakers, shaggy black hair
   *   with lime tips over the eyes, headphones round the neck. Lean and tall, a long reach. */
  /* RYO: black gakuran worn open (gold buttons on both front edges, stand collar), red tee, wide black trousers, white sneakers,
   *   messy spiky black hair. Same build class as the cast (Ryo-like chunkiness, ~5.5 heads).
   * AOI: navy pin-stripe sailor dress (light-blue sailor collar with a white stripe, brown belt, pleated skirt to mid-thigh),
   *   black lace-up boots, high black ponytail with straight bangs and side locks, katana in a black saya on the left hip. Slighter build. */
  var VARS = {
    RYO: { S: { hipY: 90, hipX: 10, thigh: 47, shin: 44, foot: 19, torso: 60, shX: 21, uarm: 29, farm: 27, neck: 5, headR: 20.5 },
      COL: { coat: '#211f2b', coatIn: '#4a1c24', trim: '#3c3a4a', shirt: '#c42a32', spot: '#4a2a12', pants: '#201e28', shoe: '#ecebf0', sole: '#8a8a94',
        skin: '#ebb894', hair: '#17151d', hairD: '#3a3a4c', cuff: '#211f2b', belt: '#141218', mouth: '#7a3a34', brow: '#17151d', tip: '#2c2a3a' }, triOv: { '#211f2b': { h: 'rgb(52,50,66)', s: 'rgb(16,15,22)' }, '#201e28': { h: 'rgb(50,48,62)', s: 'rgb(15,14,20)' } },
      coat: { len: 29, rT: 19.5, rM: 18.5, rB: 21.5, fl: 0.3, zT: 11.5, zM: 12, zB: 13, lining: 0, kanji: 0, gap: 0.15, buttons: 1, back: 0 }, chest: 'tee', chain: 0,
      fringeUp: 0.05, nf: 1, scowl: 1, hair: 'shag', sheen: 'rgba(150,160,230,.4)', pk: 1, shades: 0, band: 0, chestW: 11.5, legR: [10.4, 9.2, 7.4], armR: [6.8, 6.1], collar: 3.6 },
    AOI: { S: { hipY: 89, hipX: 8.2, thigh: 46, shin: 44, foot: 16, torso: 54, shX: 15.5, uarm: 26, farm: 24, neck: 6, headR: 18.5 },
      COL: { coat: '#3a5443', coatIn: '#1e2c25', trim: '#e2e8e4', shirt: '#3a5443', spot: '#4a2a12', pants: '#3a5443', shoe: '#1c1a1e', sole: '#3a3842',
        skin: '#f0c4a2', hair: '#17151f', hairD: '#36344c', cuff: '#2f4a3a', belt: '#51392c', mouth: '#a04a48', brow: '#17151f', boot: '#1f1d23', collar: '#2f4a3a', scarf: '#d9e0dc', tie: '#202634' },
      coat: { len: 14, rT: 15, rM: 14, rB: 24, fl: 0.6, zT: 9.5, zM: 9, zB: 13, lining: 0, kanji: 0, gap: 0.0, closed: 1, pin: 1, back: 0 }, chest: 'plain', chain: 0,
      nf: 1, hair: 'pony', fem: 1, bare: 1, sword: 1, pk: 1, shades: 0, band: 0, chestW: 9.5, legR: [8.0, 6.6, 5.4], armR: [6.0, 5.3], hand: 0.95, collar: 0 }
  };
  var V = VARS.RYO, COL = {}, S = {}, WHO = 'RYO';
  function use(id) { V = VARS[id]; WHO = String(id).split('_')[0]; if (V.triOv) Object.keys(V.triOv).forEach(function (c) { TRI[c] = { b: c, h: V.triOv[c].h, s: V.triOv[c].s }; }); Object.keys(COL).forEach(function (k) { delete COL[k]; }); Object.assign(COL, V.COL); Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, V.S); return V; }
  use('RYO');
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
      var hip = addv(pel, v3(sg * S.hipX * (P.hipK || 1) + (P.hx || 0), 0, 0)), LS = (L.s || 0.04) + (L.sw || 0), knee = addv(hip, sc(dn(L.t, sg * LS), S.thigh)), ank = addv(knee, sc(dn(L.t - L.k, sg * LS * 0.5), S.shin));
      var fa = (L.f != null ? L.f : 0) + (L.t - L.k) * 0.25, toe = addv(ank, v3(0, -Math.sin(fa) * S.foot * 0.3, Math.cos(fa) * S.foot));
      J['hip' + sd] = hip; J['knee' + sd] = knee; J['ank' + sd] = ank; J['toe' + sd] = toe; });
    if (P.legPitch) { /* front / back walk v2: the stride's depth drawn as height on screen, measured from the planted foot (it stays on the ground line):
       * the other foot sits higher when it is behind (front view) and the shoe keeps its shape */
      var lp = P.legPitch, zs = Math.min(J.ankL[1], J.toeL[1]) <= Math.min(J.ankR[1], J.toeR[1]) ? J.ankL[2] : J.ankR[2];
      var lo = function (sd) { return Math.min(J['ank' + sd][1], J['toe' + sd][1]); }, y0 = Math.min(lo('L'), lo('R')), lift = Math.max(0, y0 - Math.min(lo('L') - lp * (J.ankL[2] - zs), lo('R') - lp * (J.ankR[2] - zs))); /* never below the line: in the back view the near (rear) foot is the one on it */
      ['L', 'R'].forEach(function (sd) { var da = lp * (J['ank' + sd][2] - zs) - lift, kn = J['knee' + sd]; J['knee' + sd] = [kn[0], kn[1] - lp * (kn[2] - zs) * 0.6 + lift, kn[2]];
        J['ank' + sd] = [J['ank' + sd][0], J['ank' + sd][1] - da, J['ank' + sd][2]]; J['toe' + sd] = [J['toe' + sd][0], J['toe' + sd][1] - da, J['toe' + sd][2]]; }); }
    var lean = P.lean || 0, UX = P.ux || 0, neckB = addv(pel, v3(UX, S.torso, 0)); /* P.ux: upper-body side sway over planted legs (Ryo's front / back walk, Erik t3930u) */
    var sh0 = addv(pel, v3(UX, S.torso - 4, 0));
    J.chest = rotX(addv(pel, v3(UX * 0.8, S.torso * 0.62 + (P.breath || 0), 0)), lean, pel);
    J.neck = rotX(addv(neckB, v3(0, (P.breath || 0), 0)), lean, pel);
    J.head = P.nodN != null ? rotX(rotX(addv(neckB, v3(P.hux || 0, S.neck + S.headR + (P.breath || 0), 1)), lean, pel), P.nodN, J.neck) : rotX(addv(neckB, v3(P.hux || 0, S.neck + S.headR + (P.breath || 0), 1)), lean + (P.nod || 0), pel);
    J.headTilt = P.tilt || 0; J.headTurn = P.turn || 0;
    ['L', 'R'].forEach(function (sd) { var sg = sd === 'L' ? -1 : 1, A = P.arm[sd];
      var sh = rotX(addv(sh0, v3(sg * S.shX, (P.breath || 0) + (A.sy || 0), 0)), lean, pel);
      var el = addv(sh, sc(dn(A.a, sg * (A.s != null ? A.s : 0.12)), S.uarm)), wr = addv(el, sc(dn(A.a + A.b, sg * (A.s2 != null ? A.s2 : 0.02)), S.farm)), hnd = null;
      if (A.ik) { var T = rotX(addv(pel, v3(A.ik[0], A.ik[1], A.ik[2])), lean, pel), dv = [T[0] - sh[0], T[1] - sh[1], T[2] - sh[2]], dd = Math.hypot(dv[0], dv[1], dv[2]) || 1, L1 = S.uarm, L2 = S.farm + 5, u = sc(dv, 1 / dd);
        dd = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 0.5, dd)); var aa = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), hh = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
        var pole = A.pole || [sg * 0.5, -0.5, -1], pd = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2], pp = [pole[0] - pd * u[0], pole[1] - pd * u[1], pole[2] - pd * u[2]], pl2 = Math.hypot(pp[0], pp[1], pp[2]) || 1;
        el = addv(sh, addv(sc(u, aa), sc(pp, hh / pl2))); var fw = [T[0] - el[0], T[1] - el[1], T[2] - el[2]], fl = Math.hypot(fw[0], fw[1], fw[2]) || 1; fw = sc(fw, 1 / fl);
        hnd = T; wr = addv(T, sc(fw, -5)); }
      J['sh' + sd] = sh; J['el' + sd] = el; J['wr' + sd] = wr; J['hand' + sd] = hnd || addv(wr, sc(dn(A.a + A.b + (A.w || 0.1), 0), 6)); });
    J.coat = P.coat || { dz: 0, dx: 0, fl: 0, ph: 0 };
    return J;
  }
  /* ---------- projection ---------- */
  function proj(ctx, p) { var A = ctx.A, c = Math.cos(A), s = Math.sin(A), x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c; return [ctx.cx + x * ctx.k, ctx.gy - p[1] * ctx.k + (ctx.pitch || 0) * z * ctx.k, z]; }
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
  function limbChain(g, pts, rads, base, cuff) { /* pts: screen joints, rads: radius per joint; one continuous inked silhouette */
    var T = tri(base), n = pts.length - 1, i;
    for (i = 0; i < n; i++) { capsule(g, pts[i], pts[i + 1], rads[i], rads[i + 1]); g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
    for (i = 0; i < n; i++) { capsule(g, pts[i], pts[i + 1], rads[i], rads[i + 1]); g.fillStyle = T.b; g.fill(); }
    for (i = 0; i < n; i++) { var a = pts[i], b = pts[i + 1], ra = rads[i], rb = rads[i + 1];
      g.save(); capsule(g, a, b, ra, rb); g.clip(); capsule(g, [a[0] + ra * 0.95, a[1] + 1], [b[0] + rb * 0.95, b[1] + 1], ra, rb); g.fillStyle = T.s; g.fill();
      capsule(g, [a[0] - ra * 0.75, a[1]], [b[0] - rb * 0.75, b[1]], ra * 0.42, rb * 0.42); g.fillStyle = T.h; g.fill(); g.restore(); }
    if (n >= 2) { var j = pts[1], dx = pts[2][0] - pts[0][0], dy = pts[2][1] - pts[0][1], L = Math.hypot(dx, dy) || 1; /* a soft fold at the bend */
      g.beginPath(); g.arc(j[0], j[1], rads[1] * 0.75, Math.atan2(dy, dx) + 0.6, Math.atan2(dy, dx) + 1.6); g.lineWidth = 1.1; g.strokeStyle = 'rgba(20,10,30,.45)'; g.stroke(); } }
  function poly(g, pts) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
  function hull(P) { P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = []; P.forEach(function (p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    up.pop(); lo.pop(); return lo.concat(up); }
  function rnd(seed) { var v = seed >>> 0 || 1; return function () { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; }
  function leopard(g, x0, y0, w, h, k, seed, n, al) { var r = rnd(seed || 7), N = n || 26; g.save(); g.globalAlpha = al || 1; for (var i = 0; i < N; i++) { var x = x0 + r() * w, y = y0 + r() * h, s = (1.6 + r() * 1.4) * k;
      g.beginPath(); g.ellipse(x, y, s * 1.25, s, r() * 3, 0, 7); g.fillStyle = COL.spot; g.fill(); g.beginPath(); g.ellipse(x, y, s * 0.55, s * 0.4, 0, 0, 7); g.fillStyle = '#b07a22'; g.fill(); } g.restore(); }
  function floral(g, x0, y0, w, h, k, seed, n) { /* Tetsu's aloha print: yellow hibiscus with a dark heart and a few dark-green leaves */
    var r = rnd(seed || 3), N = n || 5; for (var i = 0; i < N; i++) { var x = x0 + r() * w, y = y0 + r() * h, s = (3.2 + r() * 1.6) * k, a0 = r() * 6;
      g.beginPath(); g.ellipse(x + s * 1.2, y + s * 0.6, s * 0.9, s * 0.4, a0, 0, 7); g.fillStyle = '#2e5a2a'; g.fill();
      for (var p = 0; p < 5; p++) { var an = a0 + p * PI * 0.4; g.beginPath(); g.ellipse(x + Math.cos(an) * s * 0.55, y + Math.sin(an) * s * 0.55, s * 0.55, s * 0.36, an, 0, 7); g.fillStyle = COL.spot; g.fill(); }
      g.beginPath(); g.arc(x, y, s * 0.28, 0, 7); g.fillStyle = '#8a3a10'; g.fill(); } }
  function glyphTen(g, x, y, s, sq, col) { /* the gold embroidered character on the coat (a bold, simplified 天) */
    g.save(); g.translate(x, y); g.scale(Math.max(0.2, sq), 1); g.lineCap = 'round';
    function st(w, c) { g.beginPath(); g.moveTo(-0.62 * s, -0.55 * s); g.lineTo(0.62 * s, -0.55 * s); g.moveTo(-0.8 * s, -0.12 * s); g.lineTo(0.8 * s, -0.12 * s);
      g.moveTo(0, -0.55 * s); g.lineTo(0, -0.1 * s); g.quadraticCurveTo(-0.2 * s, 0.5 * s, -0.8 * s, 0.85 * s); g.moveTo(0.05 * s, -0.05 * s); g.quadraticCurveTo(0.3 * s, 0.5 * s, 0.85 * s, 0.85 * s);
      g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
    st(s * 0.36, '#3a2008'); st(s * 0.2, col || COL.trim); g.restore(); }
  function paint(g, P, o) { /* o: {A: facing angle, cx, gy, k} */
    var J = joints(P), ctx = { A: o.A, cx: o.cx, gy: o.gy, k: o.k || 1, pitch: o.pitch || 0 }, pr = function (p) { return proj(ctx, p); }, k = ctx.k;
    var parts = [], CV = V.coat, LR = V.legR, AR = V.armR;
    function add(z, fn) { parts.push({ z: z, fn: fn }); }
    var fz = Math.cos(o.A);
    /* legs: wide bontan (baggy thigh, pegged ankle), shoes */
    ['L', 'R'].forEach(function (sd) {
      var hip = pr(J['hip' + sd]), kn = pr(J['knee' + sd]), an = pr(J['ank' + sd]), to = pr(J['toe' + sd]);
      add(-5 + ((hip[2] + kn[2] + an[2]) / 3) * 0.1, function () {
        if (V.bare) { var isFarLeg = !!(P.farLegShade && Math.abs(Math.sin(o.A)) > 0.6 && ((sd === 'L') !== (pr(J.hipL)[2] >= pr(J.hipR)[2]))); var lrf = legRA(g, hip, kn, an, k, o.A, isFarLeg);
          var bt0 = [kn[0] + (an[0] - kn[0]) * (V.sockH != null ? V.sockH : 0.46), kn[1] + (an[1] - kn[1]) * (V.sockH != null ? V.sockH : 0.46)]; /* lace-up boot from just under the knee (V.sock: plain socks, girls' base) */
          capsule(g, bt0, an, lrf(0.46) + 0.9 * k, lrf(0.98) + 0.9 * k); fillInk(g, COL.boot, 1.8);
          g.save(); capsule(g, bt0, an, lrf(0.46) + 0.9 * k, lrf(0.98) + 0.9 * k); g.clip(); capsule(g, [bt0[0] + 4 * k, bt0[1]], [an[0] + 4 * k, an[1]], lrf(0.46) + 0.9 * k, lrf(0.98) + 0.9 * k); g.fillStyle = tri(COL.boot).s; g.fill(); g.restore();
          g.beginPath(); g.moveTo(bt0[0] - (LR[1] - 0.6) * k, bt0[1] + 1.6 * k); g.lineTo(bt0[0] + (LR[1] - 0.6) * k, bt0[1] + 1.6 * k); g.lineWidth = 1.6 * k; g.strokeStyle = V.sock ? 'rgba(0,0,0,.25)' : '#3c3a46'; g.stroke();
          if (!V.sock) for (var lc = 1; lc < 5; lc++) { var lt = 0.12 + lc * 0.18, lx = bt0[0] + (an[0] - bt0[0]) * lt, ly = bt0[1] + (an[1] - bt0[1]) * lt; g.beginPath(); g.moveTo(lx - 2.6 * k, ly - 1.2 * k); g.lineTo(lx + 2.6 * k, ly + 1.2 * k); g.moveTo(lx + 2.6 * k, ly - 1.2 * k); g.lineTo(lx - 2.6 * k, ly + 1.2 * k); g.lineWidth = 0.9 * k; g.strokeStyle = '#8a8898'; g.stroke(); } }
        else { limbChain(g, [hip, kn, an], [LR[0] * k, LR[1] * k, LR[2] * k], COL.pants);
        g.beginPath(); g.moveTo((hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2 + 3); g.lineTo((kn[0] + an[0]) / 2, (kn[1] + an[1]) / 2); g.lineWidth = 1; g.strokeStyle = 'rgba(10,8,20,.5)'; g.stroke(); 
        if (V.track) { /* track pants: a white stripe down the outer seam (front / back: the outer edge; side: the near leg's middle) */
          var oL = pr(J.hipL), oR = pr(J.hipR), sdv = Math.abs(Math.sin(o.A)), nearL = (sd === 'L') === (oL[2] >= oR[2]);
          if (sdv < 0.6 || nearL) { var mx = (oL[0] + oR[0]) / 2, sg = hip[0] >= mx ? 1 : -1, off = sdv < 0.6 ? sg * (1 - sdv) * 0.72 : 0;
            g.beginPath(); g.moveTo(hip[0] + off * LR[0] * k, hip[1] + 2 * k); g.lineTo(kn[0] + off * LR[1] * k, kn[1]); g.lineTo(an[0] + off * LR[2] * k, an[1] - 2 * k);
            g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 3.4 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2.0 * k; g.strokeStyle = V.trackC || '#ecebe6'; g.stroke(); } } }
        var ht = [an[0], an[1] + 3 * k];
        shoeRA(g, an, ht, [to[0], to[1] + 3 * k], k, o.A);
      });
    });
    /* the seat of the bontan: one rounded waist-to-hip block that joins both thighs (no two-tube look at the hips) */
    if (!V.bare) (function () { var pts = [], pel = P.hx ? addv(J.pel, [P.hx, 0, 0]) : J.pel, hw = S.hipX + LR[0] * 0.95;
      for (var a = 0; a < 12; a++) { var t = a / 12 * PI * 2, cx = Math.cos(t), sz = Math.sin(t); pts.push(pr([pel[0] + cx * (hw - 2), pel[1] + 13, pel[2] + sz * 10])); pts.push(pr([pel[0] + cx * hw, pel[1] - 7, pel[2] + sz * 12])); }
      var H = hull(pts.map(function (p) { return [p[0], p[1]]; })), zz = pts.reduce(function (m, p) { return m + p[2]; }, 0) / pts.length;
      add(-5.2 + zz * 0.1, function () { poly(g, H); g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = COL.pants; g.fill();
        g.save(); poly(g, H); g.clip(); g.fillStyle = tri(COL.pants).s; g.fillRect(pr(pel)[0] + 6 * k, pr(pel)[1] - 30 * k, 40 * k, 60 * k); g.restore(); });
      /* after both legs: the top of the seat again over the thigh tops, so the hip joints never show as rings */
      add(-4.4 + zz * 0.1 + 3, function () { g.save(); poly(g, H); g.clip(); g.beginPath(); var t0 = pr([pel[0], pel[1] - 2, pel[2]]); g.rect(t0[0] - 80 * k, t0[1] - 80 * k, 160 * k, 80 * k); g.fillStyle = COL.pants; g.fill();
        g.fillStyle = tri(COL.pants).s; g.fillRect(pr(pel)[0] + 6 * k, t0[1] - 80 * k, 40 * k, 80 * k); g.restore();
        g.beginPath(); g.moveTo(t0[0], t0[1] - 10 * k); g.lineTo(t0[0], t0[1] + 2 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(10,8,20,.5)'; g.stroke(); poly(g, H); g.save(); g.clip(); g.restore(); });
    })();
    /* coat / jacket: a draped cone of panels from a shoulder ring to a hem ring, open at the front */
    var C = J.coat, shY = (J.shL[1] + J.shR[1]) / 2, hemY = Math.max(5, J.pel[1] - CV.len + (C.hy || 0) * (CV.len > 20 ? 1 : 0.2)), PX = J.pel[0], N = 16, top = [], bot = [], mid = [];
    var shZ = (J.shL[2] + J.shR[2]) / 2, flK = CV.fl, gap = CV.gap != null ? CV.gap : (CV.zip ? 0.07 : 0.13);
    for (var i = 0; i <= N; i++) { var th = PI * gap + (PI * 2 - PI * gap * 2) * i / N;
      var sx = Math.sin(th), cz = Math.cos(th);
      var rT = CV.rT + 3 * Math.abs(sx), rM = CV.rM, rB = CV.rB + (C.fl || 0) * flK * (0.6 + 0.4 * Math.abs(sx)) + 2.5 * flK * Math.sin(th * 4 + (C.ph || 0) * 1.5);
      var tp = [PX + sx * rT, shY + 2 - 3 * Math.abs(sx), shZ + cz * CV.zT - 1], md = [PX + sx * rM + (C.dx || 0) * 0.3 * flK, (shY + hemY) * 0.5 + (CV.len > 20 ? 8 : 0), cz * CV.zM + (C.dz || 0) * 0.35 * flK],
        bt = [PX + sx * rB + (C.dx || 0) * flK, hemY + (CV.cut ? CV.cut * (Math.pow(Math.abs(sx), 1.5) * 0.8 + Math.max(0, -cz) * 0.0) * (cz > -0.2 ? 1 : 0.2) : 0) + 3 * Math.sin(th * 2 + (C.ph || 0)) * (C.fl ? 1 : 0.4) * flK, cz * CV.zB + (C.dz || 0) * (0.7 + 0.3 * (1 - cz)) * flK];
      top.push(tp); mid.push(md); bot.push(bt); }
    (function () { var pts = top.concat(mid, bot).map(pr).map(function (p) { return [p[0], p[1]]; }); var H = hull(pts);
      add(-200, function () { poly(g, H); g.lineWidth = 3.6 * k; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = tri(COL.coatIn).s; g.fill();
        if (CV.lining === 'leopard') { g.save(); poly(g, H); g.clip(); var b = H.reduce(function (a, p) { return [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])]; }, [1e9, 1e9, -1e9, -1e9]);
          leopard(g, b[0], b[1], b[2] - b[0], b[3] - b[1], k * 0.9, 23, 60, 0.75); g.restore(); } }); })();
    for (var q = 0; q < N; q++) (function (q) {
      var a = pr(top[q]), b = pr(top[q + 1]), m1 = pr(mid[q]), m2 = pr(mid[q + 1]), c = pr(bot[q + 1]), d = pr(bot[q]);
      var nz = (a[2] + b[2] + c[2] + d[2]) / 4, th = PI * gap + (PI * 2 - PI * gap * 2) * (q + 0.5) / N;
      var front = Math.cos(th) * Math.cos(o.A) - Math.sin(th) * Math.sin(o.A);
      var inside = front < -0.05;
      add(nz + (inside ? -30 : 0), function () {
        function path() { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.quadraticCurveTo(m2[0], m2[1], c[0], c[1]); g.lineTo(d[0], d[1]); g.quadraticCurveTo(m1[0], m1[1], a[0], a[1]); g.closePath(); }
        path();
        var T = tri(inside ? COL.coatIn : COL.coat), lx = Math.sin(th - o.A);
        var fc = inside ? T.s : (lx < -0.45 ? T.h : lx > 0.8 ? T.s : T.b); g.fillStyle = fc; g.fill(); g.lineWidth = 1.2; g.strokeStyle = fc; g.stroke();
        if (!inside && CV.lowC) { g.save(); path(); g.clip(); var TL = tri(CV.lowC), ybl = pr([PX, J.pel[1] + (CV.lowY || 4), 0])[1]; g.fillStyle = lx < -0.45 ? TL.h : lx > 0.8 ? TL.s : TL.b; g.fillRect(-1e4, ybl, 2e4, 1e4); g.beginPath(); g.moveTo(-1e4, ybl); g.lineTo(1e4, ybl); g.lineWidth = 1.2 * k; g.strokeStyle = 'rgba(15,12,22,.6)'; g.stroke(); g.restore(); }
        if (!inside && CV.pat === 'floral') { g.save(); path(); g.clip(); floral(g, Math.min(a[0], d[0]) - 6, Math.min(a[1], b[1]) - 4, Math.abs(b[0] - a[0]) + Math.abs(c[0] - d[0]) + 12, Math.max(c[1], d[1]) - Math.min(a[1], b[1]) + 8, k, 17 + q * 7, 2); g.restore(); }
        if (inside && CV.lining === 'leopard') { g.save(); path(); g.clip(); leopard(g, Math.min(a[0], d[0]) - 4, Math.min(a[1], b[1]), Math.abs(b[0] - a[0]) + Math.abs(c[0] - d[0]) + 12, Math.max(c[1], d[1]) - Math.min(a[1], b[1]) + 4, k * 0.9, 31 + q, 7, 0.7); g.restore(); }
        var edge = CV.noEdge ? 'rgba(0,0,0,0)' : CV.zip ? '#d6d6de' : COL.trim;
        if (!inside && CV.pin) { g.save(); path(); g.clip(); g.beginPath(); [0.33, 0.66].forEach(function (u) { g.moveTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u); g.quadraticCurveTo(m1[0] + (m2[0] - m1[0]) * u, m1[1] + (m2[1] - m1[1]) * u, d[0] + (c[0] - d[0]) * u, d[1] + (c[1] - d[1]) * u); });
          g.lineWidth = 0.7 * k; g.strokeStyle = 'rgba(150,200,170,.2)'; g.stroke(); g.restore();
          var sk = (m1[1] + m2[1]) / 2 + 4 * k; if (front > 0) { g.beginPath(); g.moveTo(m1[0], Math.max(m1[1], sk)); g.lineTo(d[0], d[1]); g.lineWidth = 1.1 * k; g.strokeStyle = 'rgba(10,12,30,.55)'; g.stroke(); } }
        if (!CV.closed && (q === 0 || q === N - 1)) { var e0 = q === 0 ? a : b, e1 = q === 0 ? m1 : m2, e2 = q === 0 ? d : c; g.beginPath(); g.moveTo(e0[0], e0[1]); g.quadraticCurveTo(e1[0], e1[1], e2[0], e2[1]); g.lineWidth = 3.2 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.5 * k; g.strokeStyle = edge; g.stroke();
          if (CV.buttons && front > -0.2) [0.12, 0.36, 0.6, 0.84].forEach(function (u) { var bx = (1 - u) * (1 - u) * e0[0] + 2 * u * (1 - u) * e1[0] + u * u * e2[0], by = (1 - u) * (1 - u) * e0[1] + 2 * u * (1 - u) * e1[1] + u * u * e2[1];
            g.beginPath(); g.arc(bx + (q === 0 ? -2.6 : 2.6) * k * Math.max(0.3, Math.abs(fz)), by, 1.9 * k, 0, 7); g.fillStyle = '#d8b04a'; g.fill(); g.lineWidth = 0.9; g.strokeStyle = '#5a3e10'; g.stroke(); }); }
        if (!inside) { g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.lineWidth = 2 * k; g.strokeStyle = INK; g.stroke();
          if (CV.len > 20 && !CV.noEdge) { g.beginPath(); g.moveTo(c[0], c[1] - 2.5 * k); g.lineTo(d[0], d[1] - 2.5 * k); g.lineWidth = 1.4 * k; g.strokeStyle = COL.trim; g.stroke(); }
          else if (CV.rib) { g.beginPath(); g.moveTo(c[0], c[1] - 3.2 * k); g.lineTo(d[0], d[1] - 3.2 * k); g.lineWidth = 6 * k; g.strokeStyle = COL.trim; g.stroke(); }
          else { g.beginPath(); g.moveTo(c[0], c[1] - 3 * k); g.lineTo(d[0], d[1] - 3 * k); g.lineWidth = 3.2 * k; g.strokeStyle = tri(COL.coat).s; g.stroke(); } }
        if (!inside && CV.kanji && (q === 1 || q === N - 2) && front > 0.2) glyphTen(g, (m1[0] + m2[0] + c[0] + d[0]) / 4, (m1[1] + c[1]) / 2 + 4 * k, 4.6 * k, front);
        if (!inside && CV.zip && (q === 1 || q === N - 2) && front > 0.3) { /* leather jacket: chest pocket zip + a seam */ g.beginPath(); g.moveTo(a[0] * 0.5 + d[0] * 0.5, a[1] * 0.6 + d[1] * 0.4); g.lineTo(m1[0] * 0.4 + m2[0] * 0.6, m1[1] - 2 * k); g.lineWidth = 1.4 * k; g.strokeStyle = '#c8c8d2'; g.stroke(); }
        if (!inside && front > 0.1 && !(root.RA_PLAIN_BACK && Math.cos(th) < 0.55)) { /* fold lines; RA_PLAIN_BACK (Ryo's bake, Erik Dec 7): only on the front panels, the back and sides stay plain */ g.beginPath(); g.moveTo((m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2 - 6 * k); g.lineTo((c[0] + d[0]) / 2 + 1, (c[1] + d[1]) / 2 - 4 * k); g.lineWidth = 1.2 * k; g.strokeStyle = (q % 2) ? 'rgba(20,10,30,.4)' : 'rgba(255,255,255,.28)'; g.stroke(); }
        if (CV.zip && !inside) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2 - 3 * k, b[0], b[1]); g.lineWidth = 0.8; g.strokeStyle = 'rgba(255,255,255,.18)'; g.stroke(); }
      });
    })(q);
    /* the back: Nails' suit has a centre seam + vent, Jin's jacket a hood lying on the shoulders, Tetsu's shirt is all print */
    (function () { var bf = -Math.cos(o.A); if (bf <= 0.25) return;
      if (CV.back === 'vent') { var v0 = pr([PX, shY - 6, -CV.zT - 2]), v1 = pr([PX, hemY + 2, -CV.zB - 1]), v2 = pr([PX, hemY + 16, -CV.zB - 1]);
        add(v0[2] + 1, function () { g.beginPath(); g.moveTo(v0[0], v0[1]); g.lineTo(v2[0], v2[1]); g.lineWidth = 1.3 * k; g.strokeStyle = tri(COL.coat).s; g.stroke();
          g.beginPath(); g.moveTo(v2[0], v2[1]); g.lineTo(v1[0], v1[1]); g.lineWidth = 2 * k; g.strokeStyle = INK; g.stroke(); }); }
      if (CV.back === 'hood') { var hq = pr([PX, shY - 4, -CV.zT - 3]); add(hq[2] + 2, function () { g.save(); g.translate(hq[0], hq[1]); g.scale(Math.max(0.3, bf), 1);
        g.beginPath(); g.moveTo(-17 * k, -4 * k); g.quadraticCurveTo(-18 * k, 16 * k, 0, 22 * k); g.quadraticCurveTo(18 * k, 16 * k, 17 * k, -4 * k); g.quadraticCurveTo(0, 2 * k, -17 * k, -4 * k); g.closePath(); fillInk(g, tri(COL.coat).b, 1.8);
        g.beginPath(); g.moveTo(-12 * k, -2 * k); g.quadraticCurveTo(0, 6 * k, 12 * k, -2 * k); g.quadraticCurveTo(0, 12 * k, -12 * k, -2 * k); g.fillStyle = COL.coatIn; g.fill();
        g.beginPath(); g.moveTo(-10 * k, 12 * k); g.quadraticCurveTo(0, 19 * k, 10 * k, 12 * k); g.lineWidth = 1.1; g.strokeStyle = tri(COL.coat).s; g.stroke(); g.restore(); }); }
      if (CV.emb) { var ey = CV.len > 20 ? shY - (CV.emb.y || 34) : shY - (CV.emb.y || 20), ec = pr([PX, ey, -CV.zM - 4]); add(ec[2] + 4, function () { RAEMB(g, CV.emb, ec[0], ec[1], k, Math.max(0.25, bf), Math.abs(pr([PX, shY, 0])[1] - pr([PX, hemY, 0])[1])); }); }
    })();
    if (CV.strings && fz > 0.3) { var s0 = pr([PX, shY - 3, CV.zT + 2]); add(30, function () { [-1, 1].forEach(function (e) { var x = s0[0] + e * 3.4 * k * fz; g.beginPath(); g.moveTo(x, s0[1]); g.lineTo(x + e * 0.6 * k, s0[1] + 13 * k); g.lineWidth = 1.3 * k; g.strokeStyle = '#f2f0ea'; g.stroke(); g.beginPath(); g.arc(x + e * 0.6 * k, s0[1] + 13.5 * k, 1.1 * k, 0, 7); g.fillStyle = '#c8c6c0'; g.fill(); });
      var p0 = pr([PX, (shY + hemY) / 2 - 6, CV.zM + 2]); g.beginPath(); g.moveTo(p0[0] - 9 * k * fz, p0[1] + 9 * k); g.lineTo(p0[0] - 7 * k * fz, p0[1]); g.lineTo(p0[0] + 7 * k * fz, p0[1]); g.lineTo(p0[0] + 9 * k * fz, p0[1] + 9 * k); g.lineWidth = 1.2 * k; g.strokeStyle = tri(COL.coat).s; g.stroke(); }); }
    /* torso under the coat (reads through the open front) */
    var nk = pr(J.neck), pl = pr(J.pel), shL = pr(J.shL), shR = pr(J.shR);
    if (V.chest !== 'none') add(Math.min(shL[2], shR[2]) * 0.2 + (fz > 0 ? 3 : -40), function () {
      var w = (V.chestW || 16) * k * Math.max(0.55, Math.abs(fz)), cx = (shL[0] + shR[0]) / 2;
      var shp = [[cx - w, nk[1] + 4 * k], [cx + w, nk[1] + 4 * k], [pl[0] + w * 0.85, pl[1] + 2 * k], [pl[0] - w * 0.85, pl[1] + 2 * k]];
      poly(g, shp); g.fillStyle = V.chest === 'sarashi' ? tri(COL.skin).b : COL.shirt; g.fill();
      if (V.chest === 'sarashi') { /* bare chest at the top, the white belly wrap below */
        var y0 = nk[1] + (pl[1] - nk[1]) * 0.42; g.save(); poly(g, shp); g.clip(); g.fillStyle = COL.shirt; g.fillRect(cx - w * 1.4, y0, w * 2.8, pl[1] - y0 + 4 * k);
        for (var b = 1; b < 4; b++) { var yy = y0 + (pl[1] - y0) * b / 4; g.beginPath(); g.moveTo(cx - w * 1.3, yy); g.lineTo(cx + w * 1.3, yy - 1.2 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(120,110,100,.7)'; g.stroke(); }
        g.beginPath(); g.moveTo(cx - w * 1.3, y0); g.lineTo(cx + w * 1.3, y0); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(cx, nk[1] + 9 * k); g.lineTo(cx, y0 - 2 * k); g.lineWidth = 1; g.strokeStyle = tri(COL.skin).s; g.stroke(); g.restore(); }
      else if (V.chest === 'leopard') { g.save(); poly(g, shp); g.clip(); leopard(g, cx - w, nk[1], w * 2, pl[1] - nk[1] + 4, k, 11); g.restore(); }
      else if (V.chest === 'stripe') { g.save(); poly(g, shp); g.clip(); g.fillStyle = V.stripeC || '#1e2a5a'; for (var sy = nk[1] + 6 * k; sy < pl[1] + 4 * k; sy += 5.4 * k) g.fillRect(cx - w - 2, sy, w * 2 + 4, 2.4 * k); g.restore(); }
      else { g.save(); poly(g, shp); g.clip(); g.fillStyle = tri(COL.shirt).s; g.fillRect(cx + w * 0.35, nk[1], w, pl[1] - nk[1] + 4 * k); g.restore(); }
      poly(g, shp); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
      if (V.chest === 'tee' && fz > 0) { g.beginPath(); g.ellipse(cx, nk[1] + 4 * k, 6 * k * Math.max(0.5, fz), 4 * k, 0, 0, PI); g.fillStyle = COL.skin; g.fill(); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); }
      else if (V.chest === 'leopard') { g.beginPath(); g.moveTo(cx - 5 * k, nk[1] + 4 * k); g.lineTo(cx, nk[1] + 12 * k); g.lineTo(cx + 5 * k, nk[1] + 4 * k); g.fillStyle = COL.skin; g.fill(); g.stroke(); }
      if (V.chain && fz > 0) { var cw2 = 8 * k * Math.max(0.5, fz); g.beginPath(); g.moveTo(cx - cw2, nk[1] + 4 * k); g.quadraticCurveTo(cx, nk[1] + 22 * k, cx + cw2, nk[1] + 4 * k); g.lineWidth = 3.4 * k; g.strokeStyle = '#7a5410'; g.stroke(); g.lineWidth = 2.2 * k; g.strokeStyle = '#f2c94a'; g.stroke();
        g.setLineDash([1.6 * k, 1.6 * k]); g.lineWidth = 1 * k; g.strokeStyle = '#fff2b0'; g.stroke(); g.setLineDash([]); }
      g.fillStyle = COL.belt; g.fillRect(pl[0] - w * 0.85, pl[1] - 1 * k, w * 1.7, 4 * k); g.fillStyle = V.chest === 'sarashi' ? '#c9a23a' : '#c8c8d2'; g.fillRect(pl[0] - 2 * k, pl[1] - 1 * k, 4 * k, 4 * k);
    });
    /* Nails: peaked lapels and the double-breasted front (closed below the button point, two button pairs) */
    if (V.lapel && fz > 0.25) (function () { var Ln = P.lean || 0, pel = J.pel, rp = function (p) { return pr(rotX(p, Ln, pel)); }, yB = pel[1] + 16, yT = shY, zF = CV.zM + 1;
      var sgs = [-1, 1], hemF = pr([PX, hemY + 1, CV.zB + 1]);
      add(21, function () {
        var q0 = rp([PX - 9, yB, zF]), q1 = rp([PX + 9, yB, zF]), q2 = [q1[0] + 1 * k, hemF[1]], q3 = [q0[0] - 1 * k, hemF[1]];
        poly(g, [q0, q1, q2, q3]); g.fillStyle = tri(COL.coat).b; g.fill(); g.beginPath(); g.moveTo(q1[0] - 3 * k, q1[1]); g.lineTo(q2[0] - 3 * k, q2[1]); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(q3[0], q3[1]); g.lineTo(q2[0], q2[1]); g.lineWidth = 2 * k; g.strokeStyle = INK; g.stroke();
        sgs.forEach(function (sg) { var c0 = rp([PX + sg * 6, yT + 3, CV.zT + 2]), nt = rp([PX + sg * 15, yT - 8, CV.zT + 4]), pk = rp([PX + sg * 20, yT - 13, CV.zT + 5]), dn = rp([PX + sg * 10, yT - 20, zF]), bt = rp([PX + sg * 1, yB + 1, zF + 1]), inn = rp([PX + sg * 3, yT - 4, CV.zT + 3]);
          var T = tri(COL.coat); g.beginPath(); g.moveTo(c0[0], c0[1]); g.lineTo(nt[0], nt[1]); g.lineTo(pk[0], pk[1]); g.quadraticCurveTo(dn[0], dn[1], bt[0], bt[1]); g.quadraticCurveTo(inn[0], inn[1] + 10 * k, inn[0], inn[1]); g.closePath();
          g.fillStyle = sg < 0 ? T.h : T.b; g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); });
        [[-6, yB - 2], [6, yB - 2], [-6, yB - 13], [6, yB - 13]].forEach(function (b) { var p = rp([PX + b[0], b[1], zF + 1]); g.beginPath(); g.arc(p[0], p[1], 2.1 * k, 0, 7); fillInk(g, '#c9a24a', 1.1); });
        var pc = rp([PX - 19, yT - 14, CV.zT + 4]); g.beginPath(); g.moveTo(pc[0] - 2 * k, pc[1] + 2 * k); g.lineTo(pc[0] + 1 * k, pc[1] - 4 * k); g.lineTo(pc[0] + 4 * k, pc[1] + 2 * k); g.fillStyle = '#d0242c'; g.fill(); /* pocket square */
      }); })();
    /* arms: coat sleeves, cuff, real hands */
    ['L', 'R'].forEach(function (sd) {
      var sh = pr(J['sh' + sd]), el = pr(J['el' + sd]), wr = pr(J['wr' + sd]), hd = pr(J['hand' + sd]);
      var z = (sh[2] + el[2] + wr[2]) / 3 + 22; if (P.armZ && P.armZ[sd] != null) z = P.armZ[sd];
      add(z, function () {
        if (V.sleeve === 'short') { /* bare, muscled forearms out of a short, flared aloha sleeve */
          limbChain(g, [sh, el, wr], [AR[0] * 0.92 * k, AR[1] * 0.98 * k, AR[1] * 0.8 * k], COL.skin);
          var se = [sh[0] + (el[0] - sh[0]) * 0.62, sh[1] + (el[1] - sh[1]) * 0.62];
          capsule(g, sh, se, (AR[0] + 0.2) * k, (AR[0] + 0.9) * k); fillInk(g, COL.coat, 2.2);
          g.save(); capsule(g, sh, se, (AR[0] + 0.2) * k, (AR[0] + 0.9) * k); g.clip(); floral(g, Math.min(sh[0], se[0]) - 14 * k, Math.min(sh[1], se[1]) - 14 * k, Math.abs(se[0] - sh[0]) + 28 * k, Math.abs(se[1] - sh[1]) + 28 * k, k, sd === 'L' ? 41 : 43, 2);
          capsule(g, [sh[0] + 5 * k, sh[1]], [se[0] + 5 * k, se[1]], (AR[0] + 0.2) * k, (AR[0] + 0.9) * k); g.fillStyle = 'rgba(60,10,10,.28)'; g.fill(); g.restore();
          capsule(g, sh, se, (AR[0] + 0.2) * k, (AR[0] + 0.9) * k); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
        else if (V.nails) { limbChain(g, [sh, el, wr], [AR[0] * k, AR[1] * 0.92 * k, AR[1] * 0.74 * k], COL.coat);
          capsule(g, [wr[0] + (el[0] - wr[0]) * 0.1, wr[1] + (el[1] - wr[1]) * 0.1], wr, AR[1] * 0.66 * k, AR[1] * 0.64 * k); fillInk(g, '#f4f0e4', 1.4);
          g.beginPath(); g.arc(wr[0] + (el[0] - wr[0]) * 0.05 + 3 * k, wr[1] - 1 * k, 1.4 * k, 0, 7); fillInk(g, '#f2c23a', 0.8); }
        else { limbChain(g, [sh, el, wr], [AR[0] * k, AR[1] * k, AR[1] * 0.95 * k], COL.sleeve || COL.coat); /* COL.sleeve: shirt sleeves under a vest (cast pass) */
          capsule(g, [wr[0] + (el[0] - wr[0]) * (CV.rib ? 0.22 : 0.16), wr[1] + (el[1] - wr[1]) * (CV.rib ? 0.22 : 0.16)], wr, AR[1] * 0.95 * k, AR[1] * 0.92 * k); fillInk(g, COL.cuff, 1.6); }
        if (V.armband === sd) { var adx = el[0] - sh[0], ady = el[1] - sh[1], al = Math.hypot(adx, ady) || 1, ux = adx / al, uy = ady / al, nx = -uy, ny = ux, rr = AR[0] * 1.08 * k, hh = 3.6 * k,
            bc = [sh[0] + adx * 0.42, sh[1] + ady * 0.42]; /* the red armband: a band across the upper arm */
          g.beginPath(); g.moveTo(bc[0] + nx * rr - ux * hh, bc[1] + ny * rr - uy * hh); g.lineTo(bc[0] + nx * rr + ux * hh, bc[1] + ny * rr + uy * hh); g.lineTo(bc[0] - nx * rr + ux * hh, bc[1] - ny * rr + uy * hh); g.lineTo(bc[0] - nx * rr - ux * hh, bc[1] - ny * rr - uy * hh); g.closePath(); fillInk(g, V.armbandC || '#c8262e', 1.3); }
        if (P.pocket && P.pocket[sd]) return; /* hand in the pocket: the sleeve ends at the hip */
        var T = tri(COL.skin), ang = Math.atan2(hd[1] - wr[1], hd[0] - wr[0]);
        if (P.fist && P.fist[sd]) { fistRA(g, hd, ang, k, T, sd === 'L' ? -1 : 1, o.A); return; }
        g.save(); g.translate(hd[0], hd[1]); g.rotate(ang - PI / 2);
        g.scale(V.hand || 1.25, V.hand || 1.25); g.beginPath(); g.ellipse(0, 0, 4.4 * k, 5.2 * k, 0, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.ellipse(1.4 * k, 1 * k, 2.3 * k, 3.2 * k, 0, 0, 7); g.fillStyle = T.s; g.fill();
        g.beginPath(); g.moveTo(-3.4 * k, 2.3 * k); g.lineTo(3.2 * k, 2.3 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(60,20,20,.7)'; g.stroke();
        g.beginPath(); g.ellipse(-3.4 * k, -1 * k, 1.6 * k, 2.7 * k, 0.4, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke();
        if (V.nails) { [-2.6, -0.9, 0.9, 2.6].forEach(function (nx) { g.beginPath(); g.moveTo(nx * k - 0.9 * k, 4.2 * k); g.lineTo(nx * k * 1.1, 7.6 * k); g.lineTo(nx * k + 0.9 * k, 4.2 * k); g.closePath(); g.fillStyle = '#f2c23a'; g.fill(); g.lineWidth = 0.8; g.strokeStyle = '#6a4a08'; g.stroke(); });
          g.beginPath(); g.arc(-1.6 * k, 0.6 * k, 1.3 * k, 0, 7); g.fillStyle = '#f2c94a'; g.fill(); }
        g.restore();
      });
    });
    /* collar: tall stand collar on the coats, a leather lapel collar on the jacket */
    if (V.collar) add(-8 + (fz < 0 ? 50 : 0), function () { var cx = (shL[0] + shR[0]) / 2, cw = 11 * k * Math.abs(fz) + 4 * k, ch = V.collar || (CV.zip ? 3.4 : 4.4);
      capsule(g, [cx - cw, nk[1] + 3 * k], [cx + cw, nk[1] + 3 * k], ch * k, ch * k); fillInk(g, fz < 0 ? tri(COL.coat).b : tri(COL.coat).s, 1.6); });
    if (V.fem) (function () { var Ln = P.lean || 0, pel = J.pel, rp = function (p) { return pr(rotX(p, Ln, pel)); }, sy = shY + 1, zt = CV.zT;
      /* the sailor collar: a V at the front with the scarf knot, a square flap down the back; light-blue with a white stripe */
      function flap(pts, z) { add(z, function () { var Q = pts.map(rp); poly(g, Q); fillInk(g, COL.collar, 1.6);
        g.save(); poly(g, Q); g.clip(); g.beginPath(); for (var i = 0; i < Q.length; i++) { var p0 = Q[i], p1 = Q[(i + 1) % Q.length]; g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); } g.lineWidth = 5.2 * k; g.strokeStyle = COL.trim; g.stroke(); g.lineWidth = 2.2 * k; g.strokeStyle = COL.collar; g.stroke(); g.restore();
        poly(g, Q); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); }); }
      var zf = rp([PX, sy - 18, zt + 3])[2], zb = rp([PX, sy - 18, -zt - 3])[2];
      if (fz > -0.15) { flap([[PX - 7, sy + 2, zt * 0.55], [PX - 16.5, sy - 1, zt * 0.25], [PX - 1, sy - 22, zt + 2.5]], zf + 40); flap([[PX + 7, sy + 2, zt * 0.55], [PX + 16.5, sy - 1, zt * 0.25], [PX + 1, sy - 22, zt + 2.5]], zf + 40);
        add(zf + 41, function () { var kt = rp([PX, sy - 20, zt + 4]); g.beginPath(); g.moveTo(kt[0] - 3 * k, kt[1] - 2 * k); g.lineTo(kt[0] + 3 * k, kt[1] - 2 * k); g.lineTo(kt[0] + 4 * k * Math.max(0.4, fz), kt[1] + 9 * k); g.lineTo(kt[0], kt[1] + 6 * k); g.lineTo(kt[0] - 4 * k * Math.max(0.4, fz), kt[1] + 9 * k); g.closePath(); fillInk(g, COL.scarf, 1.3); }); }
      if (fz < 0.5) flap([[PX - 15, sy + 1, -zt * 0.5], [PX + 15, sy + 1, -zt * 0.5], [PX + 14, sy - 21, -zt - 2.5], [PX - 14, sy - 21, -zt - 2.5]], fz < -0.25 ? zb + 1 : zb + 40);
      /* the belt round the waist (front arc only) */
      add(18, function () { var pts2 = [], vis = [];
        for (var i = 0; i <= 24; i++) { var th = PI * 2 * i / 24, p3 = [PX + Math.sin(th) * (CV.rM + 1.5), pel[1] + 11, Math.cos(th) * (CV.zM + 1.5)], sp = rp(p3); pts2.push(sp); vis.push(Math.cos(th) * Math.cos(o.A) - Math.sin(th) * Math.sin(o.A) > -0.1); }
        g.lineCap = 'butt'; for (var j = 0; j < 24; j++) { if (!vis[j] || !vis[j + 1]) continue; g.beginPath(); g.moveTo(pts2[j][0], pts2[j][1]); g.lineTo(pts2[j + 1][0], pts2[j + 1][1]); g.lineWidth = 5.6 * k; g.strokeStyle = INK; g.stroke(); }
        for (var j2 = 0; j2 < 24; j2++) { if (!vis[j2] || !vis[j2 + 1]) continue; g.beginPath(); g.moveTo(pts2[j2][0], pts2[j2][1]); g.lineTo(pts2[j2 + 1][0], pts2[j2 + 1][1]); g.lineWidth = 3.4 * k; g.strokeStyle = COL.belt; g.stroke(); }
        if (fz > 0.3) { var bk = pts2[0]; g.beginPath(); g.rect(bk[0] - 2.6 * k, bk[1] - 2.4 * k, 5.2 * k, 4.8 * k); g.lineWidth = 1.4 * k; g.strokeStyle = '#c9a24a'; g.stroke(); } g.lineCap = 'round'; }); })();
    if (V.sword) (function () { var Ln = P.lean || 0, pel = J.pel, rp = function (p) { return pr(rotX(p, Ln, pel)); };
      /* the saya on the left hip: hilt forward and up, the scabbard angled down behind her */
      var hE = rp(P.she ? [PX + P.she[0], pel[1] + P.she[1], P.she[2]] : [PX - 13, pel[1] + 14, 13]), ts = rp(P.sts ? [PX + P.sts[0], pel[1] + P.sts[1], P.sts[2]] : [PX - 13, pel[1] + 6, 8]), tip = rp([PX + (P.st ? P.st[0] : -14), pel[1] + (P.st ? P.st[1] : -40), P.st ? P.st[2] : -38]), zz = (ts[2] + tip[2]) / 2 + (o.A > 0.3 && o.A < 2.8 ? -6 : 4);
      if (P.swordZ != null) zz = P.swordZ; add(zz, function () { capsule(g, ts, tip, 2.9 * k, 2.5 * k); fillInk(g, '#15131b', 1.6); g.beginPath(); g.moveTo(ts[0] + (tip[0] - ts[0]) * 0.1, ts[1] + (tip[1] - ts[1]) * 0.1); g.lineTo(tip[0], tip[1]); g.lineWidth = 0.9 * k; g.strokeStyle = 'rgba(160,170,210,.45)'; g.stroke();
        g.beginPath(); g.arc(tip[0], tip[1], 2.4 * k, 0, 7); g.fillStyle = '#c9a24a'; g.fill();
        if (P.prop !== 'katana' && !P.hfront) hilt(); }); if (P.prop !== 'katana' && P.hfront) add(zz + 60, hilt); /* hfront (Aoi's draw stance, v3.2): the hilt and tsuba are drawn in front of the body, under the gripping hand */
      function hilt() { capsule(g, ts, hE, 2.5 * k, 2.4 * k); fillInk(g, '#2a2236', 1.4); for (var w = 1; w < 4; w++) { var u = w / 4, x = ts[0] + (hE[0] - ts[0]) * u, y = ts[1] + (hE[1] - ts[1]) * u; g.beginPath(); g.arc(x, y, 1.1 * k, 0, 7); g.fillStyle = '#d8d0e8'; g.fill(); }
        g.save(); g.translate(ts[0], ts[1]); g.rotate(Math.atan2(hE[1] - ts[1], hE[0] - ts[0])); g.beginPath(); g.ellipse(0, 0, 1.6 * k, 5 * k, 0, 0, 7); fillInk(g, '#c9a24a', 1.2); g.restore(); } })();
    var hd = pr(J.head);
    if (V.phones) add(hd[2] + 19, function () { /* headphones resting round the neck: band behind, cups on the collarbones */
      var cx = nk[0], cy = nk[1] + 1 * k, fw = Math.abs(fz), sxs = Math.sin(o.A);
      g.beginPath(); g.ellipse(cx, cy + 2 * k, 13 * k * Math.max(0.35, fw), 6 * k, 0, fz >= 0 ? 0 : PI, fz >= 0 ? PI : 2 * PI); g.lineWidth = 4.2 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2.6 * k; g.strokeStyle = '#2a2a32'; g.stroke();
      [-1, 1].forEach(function (e) { var ex = cx + e * 12 * k * fw - sxs * 3 * k * (fw < 0.4 ? 1 : 0), vis = fw > 0.4 || e === Math.sign(sxs) * (fz >= 0 ? 1 : -1) || fw <= 0.4; if (!vis) return;
        g.beginPath(); g.ellipse(ex, cy + 3 * k, 4.6 * k * Math.max(0.55, fw), 5.4 * k, 0, 0, 7); fillInk(g, '#26262e', 1.6);
        g.beginPath(); g.ellipse(ex, cy + 3 * k, 3 * k * Math.max(0.55, fw), 3.6 * k, 0, 0, 7); g.lineWidth = 1.4 * k; g.strokeStyle = COL.tip; g.stroke(); }); });
    add(hd[2] + 20, function () { head(g, hd, nk, o.A + (J.headTurn || 0), k, J.headTilt, P); });
    parts.sort(function (a, b) { return a.z - b.z; }).forEach(function (p) { p.fn(); });
    return J;
  }
  /* Ryo's FRONT / BACK hair (Erik, Dec 7 2026): shaped like the PREVIOUS model's: one big rounded, fluffy mass with small ragged tufts all round the outline, a short
   * fringe cut in a few notches just over the brow, the sides ending in tufts at the ears (ears showing), and from behind a round ball of hair down to the nape.
   * Same colours / sheen as the current hair. Side views keep the current `shag` (root.RA_RYOHAIR is set by the Ryo bake only). */
  var RH_J = [1, 0.2, 0.6, 0.0, 0.9, 0.3, 0.7, 0.1, 1, 0.4, 0.5, 0.0, 0.8, 0.3, 1, 0.1, 0.6, 0.5, 0.9, 0.0, 0.7, 0.2, 1, 0.4, 0.5, 0.1, 0.95, 0.3, 0.6, 0.0, 0.85];
  function ryoHair(g, R, HW, fz, sx, k) {
    var sit34 = !!(root.RA_SITPOSE && Math.abs(sx) >= 0.3);
    var H = tri(COL.hair), back = fz <= -0.25, cx = sit34 ? -sx * R * 0.10 : 0, cy = back ? -R * 0.1 : -R * 0.36;
    var rx = sit34 ? R * 1.02 : HW * 1.2, ry = back ? R * 1.12 : (sit34 ? R * 0.96 : R * 1.0), N = 30, pts = [], i, th, f, a;
    for (i = 0; i <= N; i++) { th = PI - i / N * PI; f = 1 + (i % 2 ? 0.07 + 0.15 * RH_J[i % RH_J.length] : -0.05 * (1 - RH_J[(i + 3) % RH_J.length])); /* ragged tufts: every other point pushed out by a varying amount, leaning along the outline */
      pts.push([cx + rx * f * Math.cos(th + (i % 2 ? 0.07 : 0)), cy - ry * f * Math.sin(th + (i % 2 ? 0.07 : 0))]); }
    var fxS = sit34 ? sx * R * 0.16 : 0, fuL = sit34 ? (RA_FU || 0) * R * 0.35 : 0;
    function path() { g.beginPath();
      if (back) { /* round ball: the sides run down past the ears to the nape, ragged along the bottom */
        g.moveTo(pts[0][0], pts[0][1] + R * 0.15); for (i = 0; i <= N; i++) g.lineTo(pts[i][0], pts[i][1]);
        g.lineTo(pts[N][0], pts[N][1] + R * 0.15); var nb = 9; for (i = 0; i <= nb; i++) { a = i / nb; g.lineTo(rx * 0.98 - a * rx * 1.96 + (i % 2 ? 0 : -R * 0.03), R * (i % 2 ? 0.86 : 0.7) - Math.abs(a - 0.5) * R * 0.5 + R * 0.08); }
      } else { /* front / 3/4 sit: compact rounded mass, open at the face: temples tuft at the ears, fringe tufts hang to the brow */
        g.moveTo(cx + rx * 1.0, R * 0.12); for (i = N; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1]);
        g.lineTo(cx - rx * 1.0, R * 0.12); g.lineTo(cx - rx * 0.86, -R * 0.12); g.lineTo(cx - rx * 0.82, R * 0.1); g.lineTo(cx - HW * 0.76 + fxS * 0.4, -R * 0.3 - fuL);
        var fr = [[-0.66, 0.1], [-0.52, -0.3], [-0.38, 0.12], [-0.2, -0.3], [-0.02, 0.14], [0.16, -0.3], [0.34, 0.1], [0.5, -0.3], [0.68, 0.1]];
        var fw = sit34 ? R * 0.96 : HW * 1.1;
        fr.forEach(function (q) { g.lineTo(cx + fxS + q[0] * fw, -R * 0.3 - fuL + q[1] * R * 0.85); });
        g.lineTo(cx + HW * 0.76 + fxS * 0.4, -R * 0.3 - fuL); g.lineTo(cx + rx * 0.82, R * 0.1); g.lineTo(cx + rx * 0.86, -R * 0.12); }
      g.closePath(); }
    if (!back && !sit34) { /* ears (on 3/4 sit, earRA draws the single visible ear cleanly) */ [-1, 1].forEach(function (e) { g.beginPath(); g.ellipse(e * HW * 0.97, R * 0.1, R * 0.12, R * 0.2, 0, 0, 7); fillInk(g, COL.skin, 1.4); }); }
    path(); g.lineWidth = 3.4; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); path(); g.fillStyle = H.b; g.fill();
    g.save(); path(); g.clip(); g.lineWidth = 1; g.strokeStyle = COL.hairD; g.lineCap = 'round';
    [-2, -1, 1, 2].forEach(function (c) { g.beginPath(); g.moveTo(c * R * 0.22, -R * 1.28); g.quadraticCurveTo(c * R * 0.3, -R * 0.8, c * R * 0.34, -R * 0.45); g.stroke(); });
    if (back) { g.beginPath(); g.moveTo(-HW * 1.0, R * 0.12); g.quadraticCurveTo(0, R * 0.26, HW * 1.0, R * 0.12); g.lineWidth = 1.2; g.strokeStyle = COL.hairD; g.stroke(); }
    g.beginPath(); g.moveTo(-HW * 0.5, -R * 0.98); g.quadraticCurveTo(0, -R * 1.18, HW * 0.45, -R * 1.0); g.lineWidth = 1.4; g.strokeStyle = V.sheen || 'rgba(160,240,90,.45)'; g.stroke(); g.restore(); }
  var RA_FU = 0; /* per-pose fringe lift (P.fringeUp), e.g. the chair sit's three-quarter head (Erik t1713u) */
  function shag(g, R, HW, fz, sx, fwd, k) { /* Jin: shaggy black hair, a heavy fringe falling over the eyes, side locks to the jaw, lime tips */
    var H = tri(COL.hair), back = -fwd, sp = [];
    function spike(x0, y0, x1, y1, w) { sp.push([x0, y0, x1, y1, w]); }
    if (fz > -0.25) {
      for (var i = 0; i < 6; i++) { var t = (i - 2.5) / 2.5, bx = t * HW * 0.85 + fwd * R * 0.35; spike(bx, -R * 0.75, bx + (fwd * 0.4 + t * 0.15) * R * 0.5 + (i % 2 ? 1 : -1) * R * 0.06, -R * ((i === 4 ? 0.14 : 0.3 + 0.1 * (i % 3)) + ((V.fringeUp || 0) + RA_FU)), R * 0.3); }
      if (fz > 0.35 || fwd < 0.3) spike(-HW * 0.92, -R * 0.5, -HW * 1.02 - R * 0.05, R * 0.55, R * 0.32);
      if (fz > 0.35 || fwd > -0.3) spike(HW * 0.92, -R * 0.5, HW * 1.02 + R * 0.05, R * 0.55, R * 0.32);
      if (Math.abs(sx) > 0.3) { var bs = Math.sign(back); /* the back locks sit at the far edge of the head at every turn (scaling by back slid them over the face at three-quarter angles) */ spike(bs * HW * 0.7, -R * 0.4, bs * HW * 1.35, R * 0.35, R * 0.45); spike(bs * HW * 0.6, R * 0.0, bs * HW * 1.1, R * 0.85, R * 0.4); }
    } else { for (var j = 0; j < 6; j++) { var u = (j - 2.5) / 2.5; spike(u * HW * 0.8, R * 0.1, u * HW * 0.95 + (j % 2 ? 1 : -1) * R * 0.08, R * 0.95, R * 0.34); } }
    for (var c = 0; c < 7; c++) { var v = (c - 3) / 3; spike(v * HW * 0.75 - fwd * R * 0.2, -R * 0.85, v * HW * 1.05 - fwd * R * 0.5 + back * R * 0.1, -R * 1.42 + Math.abs(v) * R * 0.35, R * 0.34); }
    function tpath(s2, sc) { var dx = s2[2] - s2[0], dy = s2[3] - s2[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * s2[4], ny = dx / L * s2[4];
      g.beginPath(); g.moveTo(s2[0] + nx, s2[1] + ny); g.lineTo(s2[0] + dx * (1 - sc), s2[1] + dy * (1 - sc)); g.lineTo(s2[2], s2[3]); g.lineTo(s2[0] - nx, s2[1] - ny); g.closePath(); }
    /* the mass */
    var top = fz > -0.25 ? -R * 2.0 : R * 0.4;
    g.beginPath(); g.ellipse(-fwd * R * 0.05, -R * 0.42, HW * 1.04, R * 0.82, 0, PI, 0); g.lineTo(HW * 1.04, top * 0.2); g.lineTo(-HW * 1.04, top * 0.2); g.closePath(); g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke();
    sp.forEach(function (s2) { tpath(s2, 0); g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); });
    var bm = V.nf && Math.abs(sx) > 0.3 && fz > -0.25, bmx = Math.sign(back) * HW * (0.6 + 0.55 * (1 - Math.abs(sx))); /* back mass pushed behind the far cheek at three-quarter turns so it never covers the eyes */ if (bm) { g.beginPath(); g.ellipse(bmx, -R * 0.14, HW * 0.52, R * 0.9, 0, 0, 7); g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke(); }
    g.beginPath(); g.ellipse(-fwd * R * 0.05, -R * 0.42, HW * 1.04, R * 0.82, 0, PI, 0); g.lineTo(HW * 1.04, top * 0.2); g.lineTo(-HW * 1.04, top * 0.2); g.closePath(); g.fillStyle = H.b; g.fill();
    if (fz <= -0.25) { g.beginPath(); g.ellipse(0, 0, HW * 1.0, R * 1.02, 0, 0, 7); g.fill(); }
    if (bm) { g.beginPath(); g.ellipse(bmx, -R * 0.14, HW * 0.52, R * 0.9, 0, 0, 7); g.fillStyle = H.b; g.fill(); }
    sp.forEach(function (s2) { tpath(s2, 0); g.fillStyle = H.b; g.fill(); });
    sp.forEach(function (s2) { var dx = s2[2] - s2[0], dy = s2[3] - s2[1]; g.save(); tpath(s2, 0); g.clip(); g.beginPath(); g.arc(s2[2], s2[3], Math.hypot(dx, dy) * 0.32, 0, 7); g.fillStyle = COL.tip; g.fill(); g.restore(); });
    g.lineWidth = 1; g.strokeStyle = COL.hairD; for (var hl = -2; hl <= 2; hl++) { g.beginPath(); g.moveTo(hl * R * 0.3 + fwd * R * 0.2, -R * 1.05); g.quadraticCurveTo(hl * R * 0.34 + fwd * R * 0.3, -R * 0.6, hl * R * 0.4 + fwd * R * 0.4, -R * 0.3); g.stroke(); }
    g.beginPath(); g.moveTo(-HW * 0.5 + fwd * R * 0.3, -R * 0.95); g.quadraticCurveTo(fwd * R * 0.3, -R * 1.15, HW * 0.4 + fwd * R * 0.3, -R * 0.98); g.lineWidth = 1.4; g.strokeStyle = V.sheen || 'rgba(160,240,90,.45)'; g.stroke();
  }
  function girlBack(g, R, HW, fz, sx, k, P) { /* the shared girls' base (cast pass t1746u): back hair mass by length (bob .. long), optional bun / braid / twin tails; Aoi's cap + bangs go on top */
    var GH = V.gh || {}, H = tri(COL.hair), L = GH.len != null ? GH.len : 1.0, bk = fz <= -0.25, cx = bk ? 0 : -sx * R * 0.32, hw = HW * (1.1 - 0.28 * Math.abs(sx)) + (L > 1.4 ? R * 0.06 : 0), sw = (P && P.pony || 0) * R * 0.3;
    if (L > 0.2) { g.beginPath(); g.moveTo(cx - hw, -R * 0.2); g.quadraticCurveTo(cx - hw * 1.04, R * L * 0.6, cx - hw * 0.94 + sw, R * L); g.quadraticCurveTo(cx + sw, R * (L + 0.12), cx + hw * 0.94 + sw, R * L);
      g.quadraticCurveTo(cx + hw * 1.04, R * L * 0.6, cx + hw, -R * 0.2); g.ellipse(cx, -R * 0.1, hw, R * 1.0, 0, 0, PI, true); g.closePath(); fillInk(g, H.b, 2);
      g.save(); g.clip(); g.lineWidth = 1; g.strokeStyle = COL.hairD; for (var i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(cx + i * hw * 0.3, R * 0.1); g.lineTo(cx + i * hw * 0.34 + sw, R * L); g.stroke(); } g.restore(); }
    if (GH.bun) { g.beginPath(); g.ellipse(cx - sx * R * 0.25, -R * 1.02, R * 0.36, R * 0.32, 0, 0, 7); fillInk(g, H.b, 1.8); g.beginPath(); g.ellipse(cx - sx * R * 0.25 - R * 0.08, -R * 1.08, R * 0.12, R * 0.08, 0, 0, 7); g.fillStyle = H.h; g.fill(); }
    if (GH.twin) [-1, 1].forEach(function (e) { if (!bk && Math.abs(sx) > 0.5 && e === Math.sign(sx)) return; var x0 = cx + e * hw * 0.95, a = [x0, -R * 0.25], b = [x0 + e * R * 0.25 + sw, R * (GH.twin)];
      g.beginPath(); g.ellipse(a[0], a[1], R * 0.14, R * 0.12, 0, 0, 7); fillInk(g, GH.tie || '#c8264a', 1.2); capsule(g, [a[0], a[1] + R * 0.1], b, R * 0.26, R * 0.12); fillInk(g, H.b, 1.8); });
    if (GH.braid) { var bs = bk ? 0 : (Math.abs(sx) > 0.4 ? -Math.sign(sx) * 0.4 : 1), bx0 = cx + hw * 0.85 * bs; for (var j = 0; j < 6; j++) { var by = R * (0.2 + j * 0.36); g.beginPath(); g.ellipse(bx0 + (j % 2 ? 1 : -1) * R * 0.05 + sw * j / 6, by, R * (0.22 - j * 0.015), R * 0.22, 0, 0, 7); fillInk(g, H.b, 1.4); }
      g.beginPath(); g.ellipse(bx0 + sw, R * 2.35, R * 0.1, R * 0.08, 0, 0, 7); fillInk(g, GH.tie || '#c8264a', 1); }
  }
  function ponyTail(g, R, HW, fz, sx, k, P) { /* Aoi: high ponytail tied at the crown, long, swinging with the step */
    var H = tri(COL.hair), sw = (P && P.pony || 0), ax = -sx * R * 0.72, ay = -R * 0.78, dir = Math.abs(sx) > 0.2 ? -Math.sign(sx) : 1, sd = fz <= -0.25 ? 0 : 1;
    var c1 = [ax + dir * R * (0.5 + 0.2 * Math.abs(sx)) * sd + sw * R * 0.6, ay - R * 0.35], c2 = [ax + dir * R * (0.9 * Math.abs(sx)) + sw * R * 1.1, ay + R * 1.4], e = [ax + dir * R * (0.45 * Math.abs(sx)) + sw * R * 1.6, ay + R * 2.9], pb = (P && P.ponyB || 0) * (Math.abs(sx) > 0.2 ? 1 : 0.4);
    c1[0] += dir * R * pb * 0.8; c1[1] -= R * pb * 0.3; c2[0] += dir * R * pb * 1.7; c2[1] -= R * pb * 0.9; e[0] += dir * R * pb * 2.5; e[1] -= R * pb * 1.9;
    g.beginPath(); g.moveTo(ax - R * 0.26, ay); g.bezierCurveTo(c1[0] - R * 0.35, c1[1], c2[0] - R * 0.5, c2[1], e[0], e[1]); g.bezierCurveTo(c2[0] + R * 0.55, c2[1] + R * 0.1, c1[0] + R * 0.4, c1[1], ax + R * 0.26, ay); g.closePath(); fillInk(g, H.b, 2);
    g.save(); g.clip(); g.beginPath(); g.moveTo(ax + R * 0.1, ay); g.bezierCurveTo(c1[0] + R * 0.2, c1[1] + R * 0.2, c2[0] + R * 0.2, c2[1], e[0] + R * 0.3, e[1]); g.lineTo(e[0] + R * 2, e[1]); g.lineTo(ax + R * 2, ay); g.closePath(); g.fillStyle = H.s; g.fill(); g.restore();
    g.lineWidth = 1; g.strokeStyle = COL.hairD; [-0.12, 0.12].forEach(function (o2) { g.beginPath(); g.moveTo(ax + o2 * R, ay + R * 0.1); g.bezierCurveTo(c1[0] + o2 * R, c1[1] + R * 0.3, c2[0] + o2 * R * 2, c2[1], e[0] + o2 * R, e[1] - R * 0.3); g.stroke(); });
    g.beginPath(); g.moveTo(ax - R * 0.1, ay + R * 0.15); g.bezierCurveTo(c1[0] - R * 0.15, c1[1] + R * 0.35, c2[0] - R * 0.25, c2[1] - R * 0.2, c2[0] - R * 0.1, c2[1] + R * 0.2); g.lineWidth = 1.3; g.strokeStyle = 'rgba(130,140,200,.5)'; g.stroke();
    g.beginPath(); g.ellipse(ax, ay + R * 0.02, R * 0.24, R * 0.14, 0, 0, 7); fillInk(g, COL.tie, 1.2); }
  function pony(g, R, HW, fz, sx, fwd, k, P) { /* Aoi: sleek cap, straight-cut bangs with a few points, side locks to the jaw */
    var H = tri(COL.hair);
    if (fz <= -0.25) { g.beginPath(); g.ellipse(0, -R * 0.04, HW * 1.04, R * 1.06, 0, 0, 7); fillInk(g, H.b, 2);
      g.lineWidth = 1; g.strokeStyle = COL.hairD; for (var i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * R * 0.12, -R * 0.78); g.quadraticCurveTo(i * R * 0.34, -R * 0.1, i * R * 0.38, R * 0.7); g.stroke(); }
      if (V.hair === 'girl') girlBack(g, R, HW, fz, sx, k, P); else ponyTail(g, R, HW, fz, sx, k, P); return; }
    var bx = fwd * R * 0.28;
    g.beginPath(); g.moveTo(-HW * 1.05, R * 0.05); g.ellipse(-fwd * R * 0.04, -R * 0.12, HW * 1.06, R * 0.98, 0, PI, 0); g.lineTo(HW * 1.05, R * 0.05);
    var bLift = (V.fem && Math.abs(sx) > 0.55 && root.AOI_SIDEFIX !== 0) ? R * 0.075 : 0; /* side head fix: lift the bang trim ~1-2 px so the raised side eye stays clear */
    var pts = 10; for (var j = pts; j >= 0; j--) { var t = j / pts, x = -HW * 0.98 + t * HW * 1.96 + bx * (1 - Math.abs(t * 2 - 1)), y = -R * (j % 2 ? 0.17 : 0.43) - bLift + (j === 0 || j === pts ? R * 0.2 : 0) + (j === 5 ? R * 0.1 : 0) + (j === 1 || j === pts - 1 ? R * 0.12 : 0); g.lineTo(x, y); }
    g.closePath(); fillInk(g, H.b, 2);
    g.save(); if (V.fem && Math.abs(sx) > 0.55 && root.AOI_SIDEFIX !== 0) { /* side head fix: clip the hair shade to the bang-point outline so it never fills the bang notches or bridges them */ g.beginPath(); g.moveTo(-HW * 1.05, R * 0.05); g.ellipse(-fwd * R * 0.04, -R * 0.12, HW * 1.06, R * 0.98, 0, PI, 0); g.lineTo(HW * 1.05, R * 0.05); for (var js = 10; js >= 0; js--) { var ts2 = js / 10, xs2 = -HW * 0.98 + ts2 * HW * 1.96 + bx * (1 - Math.abs(ts2 * 2 - 1)), ys2 = -R * (js % 2 ? 0.17 : 0.43) - bLift + (js === 0 || js === 10 ? R * 0.2 : 0) + (js === 5 ? R * 0.1 : 0) + (js === 1 || js === 9 ? R * 0.12 : 0); g.lineTo(xs2, ys2); } g.closePath(); } else { g.beginPath(); g.ellipse(-fwd * R * 0.04, -R * 0.12, HW * 1.06, R * 0.98, 0, PI, 0); g.closePath(); } g.clip(); g.beginPath(); g.ellipse(HW * 0.6 - fwd * R * 0.3, -R * 0.2, HW * 0.7, R * 0.9, 0, 0, 7); g.fillStyle = H.s; g.fill(); g.restore();
    g.beginPath(); g.moveTo(-HW * 0.55 + bx, -R * 0.82); g.quadraticCurveTo(bx * 0.6, -R * 1.02, HW * 0.45 + bx, -R * 0.84); g.lineWidth = 1.6; g.strokeStyle = 'rgba(130,140,200,.55)'; g.stroke();
    g.lineWidth = 1; g.strokeStyle = COL.hairD; for (var h2 = -2; h2 <= 2; h2++) { g.beginPath(); g.moveTo(h2 * R * 0.26 + bx * 0.5, -R * 0.95); g.quadraticCurveTo(h2 * R * 0.3 + bx, -R * 0.6, h2 * R * 0.32 + bx, -R * 0.34); g.stroke(); }
    if (V.fem && Math.abs(sx) > 0.55 && root.AOI_SIDEFIX !== 0) { /* side head fix: fill the skin gap at the back of the skull so the hair runs continuously down into the ponytail */
      var nbk = -Math.sign(sx);
      g.beginPath(); g.moveTo(nbk * HW * 0.10, -R * 0.95); g.bezierCurveTo(nbk * HW * 0.95, -R * 0.92, nbk * HW * 1.12, -R * 0.30, nbk * HW * 1.06, R * 0.25);
      g.bezierCurveTo(nbk * HW * 1.02, R * 0.70, nbk * HW * 0.86, R * 0.98, nbk * HW * 0.62, R * 1.02);
      g.bezierCurveTo(nbk * HW * 0.50, R * 0.70, nbk * HW * 0.46, R * 0.20, nbk * HW * 0.40, -R * 0.30); g.closePath(); g.fillStyle = H.b; g.fill(); }
    [-1, 1].forEach(function (e) { if (!(fz > 0.35 || e === Math.sign(sx) || (Math.abs(sx) > 0.3 && e === -Math.sign(sx) && false))) return; /* side locks framing the face */
      var x0 = (fz > 0.35 && Math.abs(sx) < 0.75) ? e * HW * 1.0 - sx * R * 0.1 : -sx * R * 0.42, lw = R * 0.23;
      g.beginPath(); g.moveTo(x0 - e * lw, -R * 0.42); g.quadraticCurveTo(x0 + e * lw * 0.5, R * 0.25, x0 - e * lw * 0.1, R * 0.98); g.lineTo(x0 - e * lw * 1.1, R * 0.62); g.quadraticCurveTo(x0 - e * lw * 1.3, R * 0.0, x0 - e * lw * 1.6, -R * 0.36); g.closePath(); fillInk(g, H.b, 1.6); });
  }
  /* ---------- v3 (PREVIEW): real shoes, shaped legs for Aoi, new faces ---------- */
  function shoeRA(g, an, ht, to, k, A) { /* profile shoe along heel->toe, or a front / back view when the foot points at the camera */
    var fem = !!V.bare, fz = Math.cos(A), dx = to[0] - ht[0], dy = to[1] - ht[1], L = Math.hypot(dx, dy), FL = S.foot * k;
    var C = V.loafer ? { up: '#1f1d23', upH: '#4a4858', upS: '#121016', sole: '#17151b', welt: '#33313b', lace: '#2a2832' } : (fem || V.shoeDark) ? { up: '#1f1d23', upH: '#3c3a46', upS: '#121016', sole: '#3b2f2a', welt: '#6b5a4c', lace: '#8a8898' }
                : { up: '#eeedf2', upH: '#ffffff', upS: '#b9bac6', sole: '#9a9aa6', welt: '#d9d9e2', lace: '#5a5a66' };
    var SC = fem ? 1.05 : 1.32; g.save(); g.translate(ht[0], ht[1] - (fem ? 0 : 1.2 * k)); g.scale(SC, SC); g.lineJoin = 'round'; g.lineCap = 'round'; L = L / SC;
    var FBS = root.RA && root.RA.FBSHOE, fbv = !!(FBS && curPitch); /* up / down views of a figure facing along the view axis (Ryo's axe handle): the foot is a front / back block at the ankle, not a long diagonal profile shoe */
    if (L * SC > FL * 0.34 && !fbv) {
      var ux = dx / L, uy = dy / L, nx = -uy, ny = ux; if (ny < 0) { nx = -nx; ny = -ny; }
      g.transform(ux, uy, nx, ny, 0, 0);
      var hx = -4.0 * k, tx = L + (fem ? 2.6 : 3.4) * k, st = 2.4 * k, sb = (fem ? 4.8 : 4.6) * k, hh = fem ? 0.8 * k : 0;
      var FT = root.RA_FOOTTRIM || 0; if (FT) { /* Ryo's side-view shoes trimmed by FT (Erik, Dec 7 2026: 'feet too big'): length about the heel, a touch of height about the sole line, so the shoe stays planted */ g.translate(hx, sb); g.scale(1 - FT, 1 - 0.3 * FT); g.translate(-hx, -sb); }
      function upper() { g.beginPath(); g.moveTo(hx + 0.5 * k, st); g.quadraticCurveTo(hx - 0.8 * k, -0.6 * k, hx + 0.9 * k, -4.2 * k); g.lineTo(1.6 * k, -4.8 * k);
        g.quadraticCurveTo(L * 0.45, -4.3 * k, L * 0.78, -1.9 * k); g.quadraticCurveTo(tx + 0.8 * k, -1.5 * k, tx, st); g.closePath(); }
      function sole() { g.beginPath(); g.moveTo(hx - 0.3 * k, st - 0.3 * k); g.lineTo(tx + 0.3 * k, st - 0.3 * k); g.quadraticCurveTo(tx + 1.5 * k, st, tx + 0.6 * k, sb - 0.6 * k);
        g.lineTo(L * 0.3, sb); g.lineTo(hx + 0.6 * k, sb + hh); g.quadraticCurveTo(hx - 0.8 * k, sb + hh, hx - 0.3 * k, st - 0.3 * k); g.closePath(); }
      upper(); g.fillStyle = C.up; g.fill(); g.lineWidth = 1.9; g.strokeStyle = INK; g.stroke();
      g.save(); upper(); g.clip(); g.beginPath(); g.rect(hx - 2 * k, 0.2 * k, tx - hx + 4 * k, 4 * k); g.fillStyle = C.upS; g.fill(); /* lower shade */
      g.beginPath(); g.moveTo(L * 0.62, -2.6 * k); g.quadraticCurveTo(L * 0.9, -2.4 * k, tx - 0.6 * k, -0.4 * k); g.lineWidth = 1.1 * k; g.strokeStyle = C.upH; g.stroke(); /* toe-box shine */
      if (!fem && !V.loafer) { g.beginPath(); g.moveTo(hx + 1 * k, -0.6 * k); g.quadraticCurveTo(L * 0.35, -1.6 * k, L * 0.7, 0.6 * k); g.lineWidth = 1.2 * k; g.strokeStyle = '#a8a9b6'; g.stroke(); } /* side stripe */
      if (V.loafer) { g.beginPath(); g.moveTo(L * 0.28, -4.5 * k); g.quadraticCurveTo(L * 0.4, -2.2 * k, L * 0.34, 0.2 * k); g.lineWidth = 1.1 * k; g.strokeStyle = 'rgba(0,0,0,.6)'; g.stroke(); } /* loafer saddle */
      g.restore();
      if (!V.loafer) for (var i = 0; i < 3; i++) { var lx = 2.6 * k + i * (L * 0.5 - 2.6 * k) / 2.4, ly = -4.5 * k + i * 0.9 * k; g.beginPath(); g.moveTo(lx - 1.1 * k, ly + 0.1 * k); g.lineTo(lx + 1.1 * k, ly + 0.9 * k); g.lineWidth = 0.9 * k; g.strokeStyle = C.lace; g.stroke(); }
      g.beginPath(); g.moveTo(hx + 0.9 * k, -4.2 * k); g.lineTo(1.6 * k, -4.8 * k); g.lineWidth = 1.5 * k; g.strokeStyle = fem ? '#6a6672' : '#4a4a56'; g.stroke(); /* collar / ankle opening */
      if (!fem && !V.loafer) { g.beginPath(); g.moveTo(hx + 0.3 * k, -1.6 * k); g.lineTo(hx + 0.9 * k, -4 * k); g.lineWidth = 1.6 * k; g.strokeStyle = '#6a6a78'; g.stroke(); } /* heel tab */
      sole(); g.fillStyle = C.sole; g.fill(); g.lineWidth = 1.7; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.moveTo(hx + 0.2 * k, st + 0.5 * k); g.lineTo(tx + 0.4 * k, st + 0.5 * k); g.lineWidth = 0.9 * k; g.strokeStyle = C.welt; g.stroke(); /* sole line */
      if (fem) { g.beginPath(); g.moveTo(hx + 0.5 * k, sb + hh - 0.2 * k); g.lineTo(hx + 0.5 * k, st + 0.8 * k); g.moveTo(hx + 3.6 * k, sb - 0.1 * k); g.lineTo(hx + 3.6 * k, st + 0.8 * k); g.lineWidth = 0.8; g.strokeStyle = 'rgba(0,0,0,.55)'; g.stroke(); } /* heel block */
    } else {
      var w = (fem ? 4.6 : 5.6) * k, toeFront = fbv ? FBS === 'front' : fz > -0.1;
      function body() { g.beginPath(); g.moveTo(-w * 0.72, -5.2 * k); g.lineTo(-w, 1.2 * k); g.quadraticCurveTo(-w * 1.02, 3.6 * k, 0, 3.8 * k); g.quadraticCurveTo(w * 1.02, 3.6 * k, w, 1.2 * k); g.lineTo(w * 0.72, -5.2 * k); g.quadraticCurveTo(0, -4.0 * k, -w * 0.72, -5.2 * k); g.closePath(); }
      body(); g.fillStyle = C.up; g.fill(); g.lineWidth = 1.9; g.strokeStyle = INK; g.stroke();
      g.save(); body(); g.clip(); g.beginPath(); g.rect(w * 0.25, -5 * k, w, 10 * k); g.fillStyle = C.upS; g.fill();
      if (toeFront) { g.beginPath(); g.ellipse(-w * 0.1, 1.6 * k, w * 0.62, 1.5 * k, 0, 0, 7); g.fillStyle = C.upH; g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1; }
      g.restore();
      if (toeFront && !V.loafer) { for (var j = 0; j < 3; j++) { var yy = -3 * k + j * 1.2 * k; g.beginPath(); g.moveTo(-1.3 * k, yy); g.lineTo(1.3 * k, yy + 0.4 * k); g.lineWidth = 0.9 * k; g.strokeStyle = C.lace; g.stroke(); } }
      else { g.beginPath(); g.moveTo(0, -3.4 * k); g.lineTo(0, 0.6 * k); g.lineWidth = 1.6 * k; g.strokeStyle = fem ? '#0c0b0e' : (V.loafer ? '#2a2832' : '#6a6a78'); g.stroke(); }
      g.beginPath(); g.moveTo(-w * 1.04, 2.2 * k); g.quadraticCurveTo(0, 2.9 * k, w * 1.04, 2.2 * k); g.lineTo(w * 0.95, 4.6 * k + (fem && !toeFront ? 0.8 * k : 0)); g.quadraticCurveTo(0, 5.2 * k, -w * 0.95, 4.6 * k + (fem && !toeFront ? 0.8 * k : 0)); g.closePath();
      g.fillStyle = C.sole; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.moveTo(-w * 0.9, 3.0 * k); g.quadraticCurveTo(0, 3.6 * k, w * 0.9, 3.0 * k); g.lineWidth = 0.8 * k; g.strokeStyle = C.welt; g.stroke();
    }
    g.restore(); }
  function legRA(g, hip, kn, an, k, A, farShade) { /* Aoi: one smooth leg outline, thigh tapering to a slim knee, a soft calf, a slim ankle */
    var post = Math.sin(A) > 0.3 ? -1 : Math.sin(A) < -0.3 ? 1 : 0, T = tri(V.legC || COL.skin), Lp = [], Rp = [], C = [];
    function seg(a, b, n, rf, s0) { var dx = b[0] - a[0], dy = b[1] - a[1], Ls = Math.hypot(dx, dy) || 1, nx = -dy / Ls, ny = dx / Ls;
      for (var i = s0; i <= n; i++) { var s = i / n, r = rf(s), px = a[0] + dx * s, py = a[1] + dy * s; C.push([px, py, nx, ny, r[0], r[1]]); } }
    seg(hip, kn, 9, function (s) { var r = (8.1 - 2.7 * s + 0.4 * Math.sin(PI * s)) * k; return [r, r]; }, 0);
    seg(kn, an, 12, function (s) { var b = Math.sin(PI * Math.min(1, s / 0.72)), base = 4.0 + 1.3 * (1 - s) + 0.2 * (1 - s), bp = 1.5 * b, ba = 0.55 * b;
      var rl = base + (post === 1 ? ba : post === -1 ? bp : 0.95 * b), rr = base + (post === 1 ? bp : post === -1 ? ba : 0.95 * b); return [rl * k, rr * k]; }, 1);
    for (var i = 1; i < C.length - 1; i++) { var a = C[i - 1], b = C[i + 1]; var dx = b[0] - a[0], dy = b[1] - a[1], Ls = Math.hypot(dx, dy) || 1; C[i][2] = -dy / Ls; C[i][3] = dx / Ls; }
    C.forEach(function (c) { Lp.push([c[0] + c[2] * c[4], c[1] + c[3] * c[4]]); Rp.push([c[0] - c[2] * c[5], c[1] - c[3] * c[5]]); });
    /* make Lp the screen-left edge */
    if (Lp[Math.floor(Lp.length / 2)][0] > Rp[Math.floor(Rp.length / 2)][0]) { var t = Lp; Lp = Rp; Rp = t; }
    function outline() { g.beginPath(); g.moveTo(Lp[0][0], Lp[0][1]); for (var j = 1; j < Lp.length; j++) g.lineTo(Lp[j][0], Lp[j][1]);
      var e0 = Lp[Lp.length - 1], e1 = Rp[Rp.length - 1]; g.quadraticCurveTo((e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2 + 3 * k, e1[0], e1[1]);
      for (var j2 = Rp.length - 1; j2 >= 0; j2--) g.lineTo(Rp[j2][0], Rp[j2][1]); g.quadraticCurveTo((Lp[0][0] + Rp[0][0]) / 2, Lp[0][1] - 6 * k, Lp[0][0], Lp[0][1]); g.closePath(); }
    outline(); g.lineWidth = 3.6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = T.b; g.fill();
    g.save(); outline(); g.clip();
    g.beginPath(); g.moveTo(Rp[0][0], Rp[0][1]); C.forEach(function (c, j) { var m = [(c[0] * 0.35 + Rp[j][0] * 0.65), (c[1] * 0.35 + Rp[j][1] * 0.65)]; g.lineTo(m[0], m[1]); });
    for (var j3 = Rp.length - 1; j3 >= 0; j3--) g.lineTo(Rp[j3][0] + 4 * k, Rp[j3][1]); g.closePath(); g.fillStyle = T.s; g.fill();
    g.beginPath(); C.forEach(function (c, j) { var p = [c[0] * 0.55 + Lp[j][0] * 0.45, c[1] * 0.55 + Lp[j][1] * 0.45]; if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.lineWidth = 1.3 * k; g.strokeStyle = T.h; g.globalAlpha = 0.7; g.stroke(); g.globalAlpha = 1;
    if (farShade) { g.fillStyle = 'rgba(28,16,26,.15)'; g.fillRect(-1e4, -1e4, 2e4, 2e4); }
    g.restore();
    var kc = C[9]; g.beginPath(); g.arc(kc[0], kc[1] + 0.6 * k, 2.2 * k, 0.3, 2.6); g.lineWidth = 0.8; g.strokeStyle = 'rgba(150,80,60,.45)'; g.stroke(); /* soft knee */
    return function (s) { var i = 9 + Math.round(s * 12); return Math.max(C[i][4], C[i][5]); }; }
  function scowlEye(g, cx, cy, e, sq, k) { /* Ryo in profile: e = the way he faces. A narrowed, sharp eye: the upper lid slants DOWN toward the nose, flat lower lid, small dark iris */
        var w = 3.7 * k, bk = cx - e * w, nz = cx + e * w * 0.95; cy += 1.4 * k;
        function shape() { g.beginPath(); g.moveTo(bk, cy - 1.9 * k); g.quadraticCurveTo(cx, cy - 2.0 * k, nz, cy + 0.2 * k); g.quadraticCurveTo(cx, cy + 1.6 * k, bk + e * 0.4 * k, cy + 0.7 * k); g.closePath(); }
        shape(); g.fillStyle = '#f2efea'; g.fill(); g.save(); shape(); g.clip();
        g.beginPath(); g.ellipse(cx + e * 1.0 * k, cy - 0.1 * k, 1.6 * k, 2.0 * k, 0, 0, 7); g.fillStyle = '#2a1a10'; g.fill();
        g.beginPath(); g.ellipse(cx + e * 1.2 * k, cy, 0.7 * k, 0.9 * k, 0, 0, 7); g.fillStyle = '#0e0b10'; g.fill();
        g.beginPath(); g.rect(cx - w * 2, cy - 3 * k, w * 4, 1.7 * k); g.fillStyle = 'rgba(60,30,40,.22)'; g.fill(); g.restore(); /* lid shadow */
        g.beginPath(); g.moveTo(bk - e * 0.5 * k, cy - 2.0 * k); g.quadraticCurveTo(cx, cy - 2.25 * k, nz + e * 0.4 * k, cy + 0.3 * k); g.lineWidth = 1.6 * k; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke();
        g.beginPath(); g.moveTo(bk + e * 0.8 * k, cy + 0.85 * k); g.quadraticCurveTo(cx, cy + 1.2 * k, nz - e * 0.6 * k, cy + 0.55 * k); g.lineWidth = 0.8 * k; g.strokeStyle = 'rgba(60,30,40,.8)'; g.stroke();
        /* the brow: thick, high at the temple, driven down onto the eye at the nose side, with a short knot at the inner end */
        g.beginPath(); g.moveTo(cx - e * w * 1.1, cy - 6.0 * k); g.quadraticCurveTo(cx + e * w * 0.2, cy - 5.0 * k, cx + e * w * 1.25, cy - 1.6 * k); g.lineWidth = 2.5 * k; g.strokeStyle = COL.brow; g.stroke();
        g.beginPath(); g.moveTo(cx + e * w * 0.95, cy - 3.2 * k); g.lineTo(cx + e * w * 1.5, cy - 4.4 * k); g.lineWidth = 1.2 * k; g.stroke(); g.lineCap = 'butt'; }
      function eyeRA(g, cx, cy, e, sq, sx, k) { if (V.scowl && Math.abs(sx) > 0.55 && !RA_OE) return scowlEye(g, cx, cy, e, sq, k); var SER = root.RA_SERIOUS && WHO === 'RYO' && !V.fem, fem = !!V.fem, w = (fem ? 4.3 : 4.2) * k * sq * (V.eyeW || 1), h = (fem ? 2.95 : 2.0) * k * (V.eyeH || 1) * (SER ? 0.8 : 1), inn = cx - e * w, out = cx + e * w, et = (V.eyeTilt || 0) * k; /* cast pass: eye shape per character */
    function shape() { g.beginPath(); if (fem) { g.moveTo(inn, cy + 0.4 * k); g.bezierCurveTo(cx - e * w * 0.45, cy - h * 1.3, cx + e * w * 0.55, cy - h * 1.3 - et, out + e * 0.3 * k, cy - h * 0.3 - et); g.quadraticCurveTo(cx + e * w * 0.25, cy + h * 1.1, inn, cy + 0.4 * k); }
      else { g.moveTo(inn, cy + 0.5 * k); g.bezierCurveTo(cx - e * w * 0.35, cy - h * 0.85, cx + e * w * 0.5, cy - h * 1.3, out, cy - h * 0.45); g.quadraticCurveTo(cx + e * w * 0.15, cy + h * 1.05, inn, cy + 0.5 * k); } }
    function upper() { g.beginPath(); if (fem) { g.moveTo(inn, cy + 0.4 * k); g.bezierCurveTo(cx - e * w * 0.45, cy - h * 1.3, cx + e * w * 0.55, cy - h * 1.3 - et, out + e * 0.3 * k, cy - h * 0.3 - et); }
      else { g.moveTo(inn, cy + 0.5 * k); g.bezierCurveTo(cx - e * w * 0.35, cy - h * 0.85, cx + e * w * 0.5, cy - h * 1.3, out, cy - h * 0.45); } }
    if (SER) { g.save(); g.translate(cx, cy); g.rotate(-e * 0.17); g.translate(-cx, -cy); } /* v3d serious: eye slanted, inner corner low */
    shape(); g.fillStyle = '#f7f5f2'; g.fill();
    g.save(); shape(); g.clip(); var ix = cx + sx * w * 0.35, iy = cy + (fem ? 0.25 : 0.35) * k, irx = (fem ? 2.2 : 1.9) * k * Math.max(0.7, sq), iry = (fem ? 2.8 : 2.0) * k;
    g.beginPath(); g.ellipse(ix, iy, irx, iry, 0, 0, 7); g.fillStyle = COL.iris || (fem ? '#3b3350' : '#3a2416'); g.fill();
    g.beginPath(); g.ellipse(ix, iy + iry * 0.45, irx * 0.85, iry * 0.5, 0, 0, 7); g.fillStyle = COL.irisL || (fem ? '#6c60a2' : '#6e4a2c'); g.fill();
    g.beginPath(); g.ellipse(ix, iy, irx * 0.45, iry * 0.5, 0, 0, 7); g.fillStyle = '#120f18'; g.fill();
    g.beginPath(); g.rect(cx - w * 2, cy - h * 2, w * 4, h * (SER ? 1.5 : 0.95)); g.fillStyle = SER ? 'rgba(40,24,34,.5)' : 'rgba(70,40,50,.2)'; g.fill(); /* lid shadow */
    var hsg = (fem && Math.abs(sx) > 0.55 && root.AOI_SIDEFIX !== 0 && sx < 0) ? -1 : 1; /* side heads: mirror the iris highlights so left-facing matches right-facing */
    g.beginPath(); g.arc(ix - hsg * irx * 0.35, iy - iry * 0.4, (fem ? 0.8 : 0.6) * k, 0, 7); g.fillStyle = '#fff'; g.fill();
    g.beginPath(); g.arc(ix + hsg * irx * 0.35, iy + iry * 0.35, 0.35 * k, 0, 7); g.fill(); g.restore();
    upper(); g.lineWidth = (fem ? 1.9 : 1.8) * k; g.strokeStyle = INK; g.stroke();
    if (fem) { g.beginPath(); g.moveTo(out - e * 0.6 * k, cy - h * 0.55); g.lineTo(out + e * 1.7 * k, cy - h * 1.05); g.lineWidth = 1.1 * k; g.stroke();
      g.beginPath(); g.moveTo(out - e * 1.4 * k, cy - h * 0.95); g.lineTo(out + e * 0.4 * k, cy - h * 1.55); g.lineWidth = 0.7 * k; g.stroke(); }
    g.beginPath(); g.moveTo(out - e * 0.2 * k, cy + (fem ? 0.2 : 0.3) * k); g.quadraticCurveTo(cx + e * w * 0.2, cy + h * (fem ? 1.08 : 1.0), cx - e * w * 0.3, cy + h * 0.85); g.lineWidth = 0.6 * k; g.strokeStyle = 'rgba(60,30,40,.75)'; g.stroke();
    if (SER) g.restore();
    /* brows */
    if (SER) return; /* serious: the brow is drawn over the fringe by serBrows */
    g.beginPath(); if (fem) { g.moveTo(cx - e * w * 0.85, cy - 4.0 * k); g.quadraticCurveTo(cx + e * w * 0.15, cy - 5.3 * k, cx + e * w * 1.15, cy - 4.5 * k); g.lineWidth = 1.05 * k; }
    else { var up = e > 0 ? 0.7 * k : 0; g.moveTo(cx - e * w * 0.95, cy - 2.6 * k); g.quadraticCurveTo(cx + e * w * 0.2, cy - 4.4 * k - up, cx + e * w * 1.2, cy - 4.2 * k - up); g.lineWidth = 2.1 * k; }
    g.strokeStyle = COL.brow; g.stroke(); }
  var RA_OE = 0; /* per-pose open near eye at three-quarter turns (P.openEye: the chair sit, Erik t1713u) instead of the profile scowl slit */
  function faceRA(g, R, fz, sx, k, P, T) { RA_OE = (P && P.openEye) || 0; var fem = !!V.fem, HWf = R * ((fem ? 0.82 : 0.87) + 0.08 * Math.abs(sx)) * (V.faceW || 1), cw = (fem ? 0.2 : 0.3) * R * (V.chinW || 1), chX = sx * R * 0.34, chY = R * (fem ? 1.0 : 1.03) * (V.chinL || 1); /* cast pass: per-character face shape */
    var jR = HWf * (sx < 0 ? 1 - 0.55 * Math.abs(sx) : 1), jL = HWf * (sx > 0 ? 1 - 0.55 * Math.abs(sx) : 1), jy = R * (fem ? 0.6 : 0.62);
    var SIDEFIX = fem && Math.abs(sx) > 0.55 && root.AOI_SIDEFIX !== 0; /* GG: Aoi side head fix - softer jaw, drawn-in eye */
    function fpathSide() { var ns = Math.sign(sx), X = function (v) { return ns * v; };
      g.beginPath(); if (ns > 0) { g.moveTo(-HWf, -0.05 * R); g.ellipse(0, -0.05 * R, HWf, R * 0.98, 0, PI, 0); } else { g.moveTo(HWf, -0.05 * R); g.ellipse(0, -0.05 * R, HWf, R * 0.98, 0, 0, PI, true); }
      /* front edge: forehead -> brow -> small nose -> lips -> soft chin */
      g.bezierCurveTo(X(HWf * 1.0), R * 0.22, X(HWf * 0.97), R * 0.36, X(HWf * 0.95), R * 0.46);
      g.quadraticCurveTo(X(HWf * 1.07), R * 0.50, X(HWf * 0.93), R * 0.58);
      g.bezierCurveTo(X(HWf * 0.90), R * 0.70, X(HWf * 0.80), R * 0.84, X(HWf * 0.62), R * 0.93);
      /* rounded petite chin, then jaw sweeping back and up to the ear */
      g.bezierCurveTo(X(HWf * 0.46), R * 1.005, X(HWf * 0.22), R * 1.01, X(HWf * 0.04), R * 0.965);
      g.bezierCurveTo(X(-HWf * 0.30), R * 0.90, X(-HWf * 0.62), R * 0.66, X(-HWf * 0.86), R * 0.34);
      g.quadraticCurveTo(X(-HWf * 0.98), R * 0.12, X(-HWf), -0.05 * R); g.closePath(); }
    function fpath() { if (SIDEFIX) return fpathSide(); g.beginPath(); g.moveTo(-HWf, -0.05 * R); g.ellipse(0, -0.05 * R, HWf, R * 0.98, 0, PI, 0); g.quadraticCurveTo(jR * (sx > 0 ? 1 - 0.12 * sx : 1), jy, chX + cw * (1 - 0.4 * Math.abs(sx)) + Math.max(0, sx) * R * 0.08, R * 0.86);
      g.quadraticCurveTo(chX, chY + 0.06 * R, chX - cw * (1 - 0.4 * Math.abs(sx)) + Math.min(0, sx) * R * 0.08, R * 0.86); g.quadraticCurveTo(-jL * (sx < 0 ? 1 + 0.12 * sx : 1), jy, -HWf, -0.05 * R); g.closePath(); }
    fpath(); fillInk(g, T.b, 2);
    g.save(); fpath(); g.clip(); g.beginPath(); g.ellipse(HWf * 1.38 + sx * R * 0.25, R * 0.12, R * 0.6, R * 1.25, 0, 0, 7); g.fillStyle = T.s; g.globalAlpha = 0.85; g.fill();
    g.globalAlpha = 0.3; g.beginPath(); g.ellipse(0, -R * 0.4, HWf * 1.1, R * 0.17, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.restore();
    if (fz <= -0.25) return;
    var fx = sx * R * 0.5, sq = Math.max(0.55, Math.abs(fz)), ex = R * (fem ? 0.33 : 0.31) * Math.abs(fz) * (V.eyeSp || 1), cy = (fem ? 1.2 * k : -0.2 * k) + (V.eyeY || 0) * k;
    if (Math.abs(sx) > 0.55) { var ns = Math.sign(sx), nb = ns * HWf; g.beginPath(); g.moveTo(nb - ns * 0.5 * k, R * 0.08); g.lineTo(nb + ns * (fem ? 1.6 : 2.3) * k, R * 0.27); g.lineTo(nb - ns * 0.6 * k, R * 0.33); g.closePath(); g.fillStyle = T.b; g.fill();
      g.beginPath(); g.moveTo(nb, R * 0.08); g.lineTo(nb + ns * (fem ? 1.6 : 2.3) * k, R * 0.27); g.lineTo(nb - ns * 0.6 * k, R * 0.33); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke(); }
    if (SIDEFIX) { /* drawn-in side eye: same iris / sclera / highlight / lash as her front eyes, larger and set below the bangs */
      var nse = Math.sign(sx); eyeRA(g, nse * R * 0.49, cy - R * 0.04, nse, 0.80, sx, k * 1.06);
    } else
    [-1, 1].forEach(function (e) { if (!(fz > 0.35 || e === Math.sign(sx))) return; eyeRA(g, fx + e * ex - (Math.abs(sx) > 0.55 ? Math.sign(sx) * 1.6 * k : 0), cy, e, sq, sx, k); });
    if (V.specs) { /* clear thin-rimmed glasses (Mizuno): a soft rectangle over each visible eye, the bridge, the arm back to the ear when turned */
      var SC = V.specsC || '#1c1a24';
      [-1, 1].forEach(function (e) { if (!(fz > 0.35 || e === Math.sign(sx))) return; var cx = fx + e * ex - (Math.abs(sx) > 0.55 ? Math.sign(sx) * 1.6 * k : 0), w2 = 4.4 * k * sq, y0 = cy - 4.2 * k, y1 = cy + 3.0 * k;
        g.beginPath(); g.moveTo(cx - w2, y0); g.lineTo(cx + w2, y0); g.lineTo(cx + w2 * 0.9, y1); g.lineTo(cx - w2 * 0.9, y1); g.closePath(); g.fillStyle = 'rgba(205,225,245,.14)'; g.fill();
        g.lineWidth = 1.5 * k; g.strokeStyle = SC; g.stroke();
        g.beginPath(); g.moveTo(cx - w2 * 0.6, y0 + 1.3 * k); g.lineTo(cx - w2 * 0.1, y0 + 1.1 * k); g.lineWidth = 0.9 * k; g.strokeStyle = 'rgba(240,244,255,.85)'; g.stroke();
        if (Math.abs(sx) > 0.35) { var bs = -Math.sign(sx); g.beginPath(); g.moveTo(cx + bs * w2, y0 + 0.8 * k); g.lineTo(cx + bs * (w2 + R * 0.55), y0 + 2 * k); g.lineWidth = 1.4 * k; g.strokeStyle = SC; g.stroke(); } });
      if (fz > 0.35) { g.beginPath(); g.moveTo(fx - ex + 4.4 * k * sq, cy - 2.8 * k); g.lineTo(fx + ex - 4.4 * k * sq, cy - 2.8 * k); g.lineWidth = 1.3 * k; g.strokeStyle = SC; g.stroke(); } }
    if (fem) [-1, 1].forEach(function (e) { if (!(fz > 0.35 || e === Math.sign(sx))) return; g.beginPath(); g.ellipse(fx + e * ex * 1.1, cy + 3.2 * k, 2.2 * k * sq, 0.95 * k, 0, 0, 7); g.fillStyle = 'rgba(240,110,120,.2)'; g.fill(); });
    if (V.freck) [-1, 1].forEach(function (e) { if (!(fz > 0.35 || e === Math.sign(sx))) return; [[-1.6, 3.6], [0, 4.4], [1.6, 3.6], [0.8, 5.4]].forEach(function (d) { g.beginPath(); g.arc(fx + e * ex * 1.05 + d[0] * k, cy + d[1] * k, 0.45 * k, 0, 7); g.fillStyle = 'rgba(150,80,50,.55)'; g.fill(); }); });
    if (V.mole && fz > 0.2) { var me = V.mole; g.beginPath(); g.arc(fx + me * ex * 1.15, cy + 5.2 * k, 0.6 * k, 0, 7); g.fillStyle = 'rgba(60,30,25,.8)'; g.fill(); }
    if (Math.abs(sx) <= 0.55) { g.beginPath(); if (fem) { g.moveTo(fx + 0.1 * k, R * 0.3); g.lineTo(fx + 0.8 * k, R * 0.34); g.lineWidth = 0.9 * k; }
      else { g.moveTo(fx + 0.4 * k, R * 0.16); g.lineTo(fx + 1.1 * k, R * 0.3); g.lineTo(fx - 0.2 * k, R * 0.33); g.lineWidth = 1.0 * k; } g.strokeStyle = 'rgba(130,60,45,.75)'; g.stroke(); }
    var mx = fx + Math.sign(sx) * Math.abs(sx) * 0.6 * k, my = R * (fem ? 0.55 : 0.52), ms = Math.max(0.5, Math.abs(fz)), mo = P && P.mouth;
    if (mo === 'pain' || mo === 'shout') { g.beginPath(); g.ellipse(mx, my + 0.4 * k, 2.4 * k * ms, 1.8 * k, 0, 0, 7); g.fillStyle = COL.mouth; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); }
    else if (fem && SIDEFIX && !(mo === 'pain' || mo === 'shout')) { /* side profile: small delicate lip line set right at the front profile edge, below the nose */
      var nsm = Math.sign(sx), lx = nsm * HWf * 0.975; g.beginPath(); g.moveTo(lx, my - 0.2 * k); g.quadraticCurveTo(lx - nsm * 1.5 * k, my + 0.55 * k, lx - nsm * 3.0 * k, my + 0.1 * k); g.lineWidth = 1.15 * k; g.strokeStyle = COL.mouth; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; }
    else if (fem) { var mw = V.mouthW || 1, mc = V.mouthC != null ? V.mouthC : 0.7; g.beginPath(); g.moveTo(mx - 1.7 * k * ms * mw, my); g.quadraticCurveTo(mx, my + mc * k, mx + 1.7 * k * ms * mw, my); g.lineWidth = 1.1 * k; g.strokeStyle = COL.mouth; g.stroke();
      g.beginPath(); g.moveTo(mx - 0.8 * k * ms, my + 1.5 * k); g.quadraticCurveTo(mx, my + 1.9 * k, mx + 0.8 * k * ms, my + 1.5 * k); g.lineWidth = 0.7 * k; g.strokeStyle = 'rgba(170,80,80,.4)'; g.stroke(); }
    else if (V.scowl && Math.abs(sx) > 0.55) { var es = Math.sign(sx), SM = root.RA_SERIOUS && WHO === 'RYO'; g.beginPath(); g.moveTo(mx - es * 2.2 * k, my - 0.1 * k); g.quadraticCurveTo(mx, my - 0.3 * k - (SM ? 0.5 * k : 0), mx + es * 1.7 * k, my + (SM ? 1.2 : 0.7) * k); g.lineWidth = (SM ? 1.8 : 1.5) * k; g.strokeStyle = SM ? '#6a3030' : COL.mouth; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; } /* set mouth, the front corner pulled down */
        else if (root.RA_SERIOUS && WHO === 'RYO') { g.beginPath(); g.moveTo(mx - 2.7 * k * ms, my + 0.35 * k); g.quadraticCurveTo(mx, my - 0.5 * k, mx + 2.7 * k * ms, my + 0.45 * k); g.lineWidth = 1.5 * k; g.strokeStyle = COL.mouth; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; } /* v3d serious: flat, the corners a hair down */
        else { g.beginPath(); g.moveTo(mx - 2.6 * k * ms, my + 0.4 * k); g.quadraticCurveTo(mx, my + 1.0 * k, mx + 2.4 * k * ms, my - 0.5 * k); g.lineWidth = 1.3 * k; g.strokeStyle = COL.mouth; g.stroke();
      g.beginPath(); g.moveTo(mx + 2.4 * k * ms, my - 0.5 * k); g.lineTo(mx + 3.0 * k * ms, my - 1.2 * k); g.lineWidth = 1.0 * k; g.stroke(); }
  }
  /* v3d (Erik t3932u): Ryo's serious, defiant brows (the previous model's, 8a761a3a): thick, dark, angled down and in, drawn over the fringe. Front / three-quarter faces; profile keeps scowlEye's brow. window.RA_SERIOUS (bake.html SERIOUS_DEFAULT, off: bake.py serious=0 / apply.sh SERIOUS=0) */
  function serBrows(g, R, fz, sx, k, P) { if (!root.RA_SERIOUS || WHO !== 'RYO' || V.fem || fz <= 0.2 || Math.abs(sx) > 0.55) return; var Q = root.RA_SERIOUS, fx = sx * R * 0.5, sq = Math.max(0.55, Math.abs(fz)), ex = R * 0.31 * Math.abs(fz) * (V.eyeSp || 1), cy = -0.2 * k + (V.eyeY || 0) * k, w = 4.2 * k * sq * (V.eyeW || 1);
    [-1, 1].forEach(function (e) { if (!(fz > 0.35 || e === Math.sign(sx))) return; var cx = fx + e * ex, ix = cx - e * w * 0.85, iy = cy - 1.5 * k * (Q.low || 1), ox = cx + e * w * 1.45, oy = cy - 5.1 * k * (Q.low || 1);
      g.beginPath(); g.moveTo(ix, iy); g.quadraticCurveTo(cx + e * w * 0.3, cy - 3.9 * k, ox, oy); g.lineWidth = (Q.w || 2.7) * k; g.strokeStyle = '#0f0b14'; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.moveTo(ix, iy - 0.2 * k); g.quadraticCurveTo(cx + e * w * 0.3, cy - 4.2 * k, ox - e * 0.6 * k, oy - 0.1 * k); g.lineWidth = 0.7 * k; g.strokeStyle = 'rgba(190,175,215,.35)'; g.stroke(); g.lineCap = 'butt'; }); }
  function earRA(g, R, fz, sx, k, T) { if (V.fem || Math.abs(sx) <= 0.75 || fz <= -0.6) return; /* Erik t1712u: at three-quarter turns the ear ring landed on the cheek under the eye; it only shows near profile now */ var ex = -Math.sign(sx) * R * 0.14; g.beginPath(); g.ellipse(ex, R * 0.12, 2.4 * k, 3.6 * k, 0, 0, 7); fillInk(g, T.b, 1.4);
    g.beginPath(); g.arc(ex, R * 0.12, 1.3 * k, -1.2, 1.6); g.lineWidth = 0.8; g.strokeStyle = 'rgba(120,60,40,.8)'; g.stroke(); }
  function head(g, hd, nk, A, k, tilt, P) {
    if (root.RA_MIDSIT_FACE) { A = 0.55; P = Object.assign({}, P, { fringeUp: 0, openEye: 0 }); }
    var fz = Math.cos(A), sx = Math.sin(A), R = S.headR * k, x = hd[0], y = hd[1];
    var T = tri(COL.skin), H = tri(COL.hair), HW = R * (0.88 + 0.1 * Math.abs(sx));
    capsule(g, [nk[0], nk[1] + 2 * k], [x, y + R * 0.6], 5 * k, 5 * k); fillInk(g, T.s, 1.6);
    g.save(); g.translate(x, y); g.rotate(tilt || 0);
    if (V.fem && Math.abs(sx) > 0.3) { var hsA = Math.min(1, (Math.abs(sx) - 0.3) / 0.5); /* Aoi side views (Erik t1706u): the profile head read too big and too far forward for her narrow side-on body; scale it to the front-view proportion and sit it back over the neck */ g.translate(-sx * R * 0.12 * hsA, R * 0.05 * hsA); g.scale(1 - 0.11 * hsA, 1 - 0.11 * hsA); }
    if (V.hair === 'pony' && fz > -0.25) ponyTail(g, R, HW, fz, sx, k, P);
    if (V.hair === 'girl' && fz > -0.25) girlBack(g, R, HW, fz, sx, k, P);
    if (fz < 0.2 && V.hair === 'pomp') { g.beginPath(); g.ellipse(-sx * 2 * k, -2 * k, R * 1.02, R * 1.05, 0, 0, 7); fillInk(g, H.s, 1.8); }
    if (V.nf) { faceRA(g, R, fz, sx, k, P, T); } else {
    g.beginPath(); g.ellipse(0, 0, R * (0.86 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); fillInk(g, T.b, 2);
    g.save(); g.beginPath(); g.ellipse(0, 0, R * (0.86 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); g.clip();
    g.beginPath(); g.ellipse(R * 0.75 + sx * 3 * k, R * 0.2, R * 0.55, R * 1.2, 0, 0, 7); g.fillStyle = T.s; g.fill(); g.restore();
    var fx = sx * R * 0.55, sq = Math.max(0.8, Math.abs(fz)), ex = 5.4 * k * Math.max(0.3, Math.abs(fz));
    if (Math.abs(sx) > 0.6 && fz > -0.25) { var nsx = Math.sign(sx), nb = nsx * R * (0.86 + 0.1 * Math.abs(sx)); g.beginPath(); g.moveTo(nb - nsx * 0.5 * k, -0.5 * k); g.lineTo(nb + nsx * 2.4 * k, 3.6 * k); g.lineTo(nb - nsx * 0.6 * k, 4.6 * k); g.closePath(); g.fillStyle = T.b; g.fill(); g.beginPath(); g.moveTo(nb, -0.5 * k); g.lineTo(nb + nsx * 2.4 * k, 3.6 * k); g.lineTo(nb - nsx * 0.6 * k, 4.6 * k); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); }
    if (fz > -0.25) {
      if (V.fem) [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return;
        var cx = fx + e * ex * 1.05, cy = 0;
        g.beginPath(); g.moveTo(cx - e * 3.2 * k * sq, cy - 5.6 * k); g.quadraticCurveTo(cx, cy - 6.6 * k, cx + e * 3.4 * k * sq, cy - 5.4 * k); g.lineWidth = 1.3 * k; g.strokeStyle = COL.brow; g.stroke();
        g.beginPath(); g.ellipse(cx, cy, 3.1 * k * sq, (P && P.mouth === 'pain' ? 1.0 : 2.6) * k, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 0.9; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.ellipse(cx + sx * 0.9 * k, cy + 0.3 * k, 1.7 * k * Math.max(0.6, sq), 2.2 * k, 0, 0, 7); g.fillStyle = '#3a2a3e'; g.fill();
        g.beginPath(); g.arc(cx + sx * 0.9 * k - 0.6 * k, cy - 0.6 * k, 0.6 * k, 0, 7); g.fillStyle = '#fff'; g.fill();
        g.beginPath(); g.moveTo(cx - 3.3 * k * sq, cy - 1.6 * k); g.quadraticCurveTo(cx, cy - 3.3 * k, cx + 3.3 * k * sq, cy - 1.9 * k); g.lineTo(cx + e * 4.4 * k * sq, cy - 2.9 * k * (e > 0 ? 1 : 1)); g.lineWidth = 1.7 * k; g.strokeStyle = INK; g.stroke(); });
      else [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return;
        var cx = fx + e * ex, cy = -1 * k;
        g.beginPath(); g.moveTo(cx - 3.6 * k * sq * e * -1, cy - 4.4 * k + (P && P.mouth === 'pain' ? -1 * k : 0)); g.lineTo(cx + 3.4 * k * sq * e, cy - 3.0 * k - (e > 0 ? 0.6 : 0) * k); g.lineWidth = (V.browW || 2.2) * k; g.strokeStyle = COL.brow; g.stroke();
        g.beginPath(); g.ellipse(cx, cy, 2.8 * k * sq, (P && P.mouth === 'pain' ? 0.9 : 1.8) * k, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.arc(cx + sx * 0.9 * k, cy + 0.2 * k, 1.4 * k, 0, 7); g.fillStyle = '#2a1a10'; g.fill();
        g.beginPath(); g.moveTo(cx - 2.8 * k * sq, cy - 1.6 * k); g.lineTo(cx + 2.8 * k * sq, cy - 1.9 * k); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); });
      if (V.shades === 'round') [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return; var cx = fx + e * ex;
        g.beginPath(); g.ellipse(cx, -0.6 * k, 4.3 * k * sq, 3.7 * k, 0, 0, 7); g.fillStyle = 'rgba(70,20,40,.9)'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = '#d8c070'; g.stroke();
        g.beginPath(); g.moveTo(cx - 2.2 * k * sq, -2.2 * k); g.lineTo(cx - 0.6 * k * sq, -2.6 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(255,220,220,.8)'; g.stroke(); });
      if (V.shades === 'rect') [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return; var cx = fx + e * ex, w2 = 4.9 * k * sq, h2 = 3.5 * k;
        g.beginPath(); g.moveTo(cx - w2, -3.6 * k); g.lineTo(cx + w2, -3.6 * k); g.lineTo(cx + w2 * 0.9, -0.4 * k + h2 * 0.3); g.quadraticCurveTo(cx, h2 * 0.75, cx - w2 * 0.9, -0.4 * k + h2 * 0.3); g.closePath();
        g.fillStyle = '#121016'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(cx - w2 * 0.6, -2.6 * k); g.lineTo(cx - w2 * 0.1, -2.8 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(200,210,230,.75)'; g.stroke();
        if (fz < 0.5) { g.beginPath(); g.moveTo(cx + e * w2, -3.2 * k); g.lineTo(cx + e * w2 + Math.sign(sx) * -9 * k, -2.6 * k); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); } });
      if (V.shades === 'rect' && fz > 0.35) { g.beginPath(); g.moveTo(fx - ex + 4.9 * k * sq, -3.2 * k); g.lineTo(fx + ex - 4.9 * k * sq, -3.2 * k); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); }
      if (V.stubble) { g.save(); g.beginPath(); g.ellipse(0, 0, R * (0.86 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); g.clip();
        g.beginPath(); g.ellipse(fx * 0.8, R * 0.62, R * 0.78, R * 0.5, 0, 0, 7); g.fillStyle = 'rgba(60,36,24,.16)'; g.fill();
        var rr = rnd(5); for (var st = 0; st < 26; st++) { var a1 = rr() * PI, rx1 = R * 0.7 * Math.cos(a1), ry1 = R * (0.3 + 0.45 * Math.sin(a1)) * rr() + R * 0.35; g.fillStyle = 'rgba(30,18,12,.35)'; g.fillRect(fx * 0.8 + rx1, ry1, 0.9 * k, 0.9 * k); }
        g.restore();
        /* the lines of an older face: under the eyes and from the nose to the mouth */
        [-1, 1].forEach(function (e) { if (!(fz > 0.35 || e === Math.sign(sx))) return; var cx = fx + e * ex; g.beginPath(); g.moveTo(cx - 2.2 * k * sq, 2.6 * k); g.quadraticCurveTo(cx, 3.4 * k, cx + 2.2 * k * sq, 2.4 * k); g.lineWidth = 0.9; g.strokeStyle = 'rgba(90,40,24,.6)'; g.stroke();
          g.beginPath(); g.moveTo(fx + e * 3.6 * k * sq, 3.6 * k); g.quadraticCurveTo(fx + e * 5.4 * k * sq, 6.4 * k, fx + e * 4.6 * k * sq, 8.8 * k); g.stroke(); }); }
      if (V.goatee) { g.beginPath(); g.moveTo(fx - 4.2 * k * sq, 6.6 * k); g.quadraticCurveTo(fx, 5.2 * k, fx + 4.2 * k * sq, 6.6 * k); g.lineTo(fx + 3.6 * k * sq, 7.4 * k); g.quadraticCurveTo(fx, 6.4 * k, fx - 3.6 * k * sq, 7.4 * k); g.closePath(); g.fillStyle = COL.hair; g.fill();
        g.beginPath(); g.moveTo(fx - 2.6 * k * sq, 10.4 * k); g.quadraticCurveTo(fx, 15.8 * k, fx + 2.6 * k * sq, 10.4 * k); g.quadraticCurveTo(fx, 11.8 * k, fx - 2.6 * k * sq, 10.4 * k); g.fillStyle = COL.hair; g.fill(); }
      if (V.scar && (fz > 0.35 || sx < 0)) { var scx = fx - ex; g.beginPath(); g.moveTo(scx - 1.8 * k, -8.2 * k); g.lineTo(scx + 1.6 * k, 2.4 * k); g.lineWidth = 1.5 * k; g.strokeStyle = '#e8b8a0'; g.stroke(); g.lineWidth = 0.7; g.strokeStyle = 'rgba(110,40,30,.8)'; g.stroke(); }
      if (V.shades && V.shades !== 'rect' && fz > 0.35) { g.beginPath(); g.moveTo(fx - ex + 3.9 * k * sq, -1.4 * k); g.lineTo(fx + ex - 3.9 * k * sq, -1.4 * k); g.lineWidth = 1.2; g.strokeStyle = '#d8c070'; g.stroke(); }
      g.beginPath(); g.moveTo(fx + sx * 2 * k, 1 * k); g.lineTo(fx + sx * 3.4 * k + 0.6 * k, 4.6 * k); g.lineTo(fx + sx * 1 * k, 5 * k); g.lineWidth = 1.2; g.strokeStyle = 'rgba(90,40,30,.8)'; g.stroke();
      var mo = P && P.mouth || (V.fem ? 'calm' : 'sneer');
      if (mo === 'calm') { g.beginPath(); g.moveTo(fx - 2.2 * k * sq, 8.4 * k); g.quadraticCurveTo(fx, 9.0 * k, fx + 2.2 * k * sq, 8.2 * k); g.lineWidth = 1.3; g.strokeStyle = COL.mouth; g.stroke(); mo = 'none'; }
      g.beginPath(); if (mo === 'pain') { g.ellipse(fx, 8.6 * k, 2.6 * k * sq, 1.8 * k, 0, 0, 7); g.fillStyle = COL.mouth; g.fill(); }
      else if (mo === 'shout') { g.ellipse(fx, 8.6 * k, 3 * k * sq, 2.4 * k, 0, 0, 7); g.fillStyle = COL.mouth; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); }
      else if (mo !== 'none') { g.moveTo(fx - 3.2 * k * sq, 7.6 * k); g.quadraticCurveTo(fx - 0.5 * k, 9 * k, fx + 3 * k * sq, 8.6 * k); g.lineWidth = 1.5; g.strokeStyle = COL.mouth; g.stroke(); g.beginPath(); g.moveTo(fx + 3 * k * sq, 8.6 * k); g.lineTo(fx + 3.8 * k * sq, 7.4 * k); g.stroke(); }
      if (P && P.cig) { /* a cigarette at the lips */ g.beginPath(); g.moveTo(fx + 1.5 * k * sq, 8.4 * k); g.lineTo(fx + 1.5 * k * sq + 7 * k * (sx >= 0 ? 1 : -1) * Math.max(0.5, Math.abs(sx)), 9.6 * k); g.lineWidth = 1.8 * k; g.strokeStyle = '#f4f2ea'; g.stroke(); }
      if (Math.abs(sx) > 0.3 && !V.fem) { g.beginPath(); g.ellipse(-sx * R * 0.55, 1 * k, 2.3 * k, 3.4 * k, 0, 0, 7); fillInk(g, T.b, 1.3); }
    } else if (V.hair === 'pomp') { g.beginPath(); g.ellipse(0, -1 * k, R * 0.9, R * 0.95, 0, 0, 7); fillInk(g, H.b, 1.8); }
    }
    var fwd = sx, back = -fwd;
    if (V.hair === 'shag') { RA_FU = (P && P.fringeUp) || 0; if (root.RA_RYOHAIR && (Math.abs(sx) < 0.3 || root.RA_SITPOSE)) ryoHair(g, R, HW, fz, sx, k); else shag(g, R, HW, fz, sx, fwd, k); if (V.nf) earRA(g, R, fz, sx, k, T); if (root.RA_SERIOUS) serBrows(g, R, fz, sx, k, P); }
    else if (V.hair === 'pony' || V.hair === 'girl') { pony(g, R, HW, fz, sx, fwd, k, P); if (V.hair === 'girl' && V.gh && V.gh.clip && fz > -0.25) { g.beginPath(); g.rect(HW * 0.45 - sx * R * 0.2, -R * 0.72, R * 0.34, R * 0.16); fillInk(g, V.gh.clip, 1.2); } }
    else if (V.hair === 'crew') { /* Gouki (cast pass): short, spiky black crew cut, a straight hairline across the brow, short sides */
      var cp = [], N = 9, sd2 = Math.abs(sx) > 0.3, bk = fz <= -0.25;
      cp.push([-HW * 1.02 - (fwd > 0 ? R * 0.12 : 0), bk ? R * 0.25 : -R * (sd2 ? (fwd > 0 ? -0.1 : 0.45) : 0.05)]);
      for (var gi = 0; gi < N; gi++) { var gt = gi / (N - 1), an = PI * (0.04 + 0.92 * gt), rr = gi % 2 ? 1.0 : 1.24;
        cp.push([-Math.cos(an) * HW * rr * (gi % 2 ? 1 : 1.02) - fwd * R * 0.1, -Math.sin(an) * R * rr * 0.9 - R * 0.3]); }
      cp.push([HW * 1.02 + (fwd < 0 ? R * 0.12 : 0), bk ? R * 0.25 : -R * (sd2 ? (fwd < 0 ? -0.1 : 0.45) : 0.05)]);
      if (bk) cp.push([HW * 0.75, R * 0.5], [-HW * 0.75, R * 0.5]);
      else if (sd2) { cp.push([fwd * HW * 0.7, -R * 0.42], [fwd * HW * 0.1, -R * 0.5], [-fwd * HW * 0.35, -R * 0.3], [-fwd * HW * 0.6, R * 0.25], [-fwd * HW * 0.95, R * 0.2]); }
      else cp.push([HW * 0.86, -R * 0.2], [HW * 0.7, -R * 0.36], [HW * 0.35, -R * 0.5], [HW * 0.1, -R * 0.4], [-HW * 0.2, -R * 0.52], [-HW * 0.55, -R * 0.42], [-HW * 0.8, -R * 0.34], [-HW * 0.86, -R * 0.2]);
      g.beginPath(); cp.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.lineJoin = 'round'; fillInk(g, H.b, 2.4);
      g.save(); g.clip(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(120,125,160,.55)'; for (var hs = -2; hs <= 2; hs++) { g.beginPath(); g.moveTo(hs * HW * 0.3 - fwd * R * 0.1, -R * 0.42); g.lineTo(hs * HW * 0.38 - fwd * R * 0.15, -R * 1.05); g.stroke(); } g.restore();
      if (V.nf && !bk) earRA(g, R, fz, sx, k, T); }
    else if (V.hair === 'neat') { /* Mizuno (cast pass): a smooth, neatly combed cap, a side-swept fringe resting above the brows, trimmed sides at the ear */
      var np = [], sd3 = Math.abs(sx) > 0.3, bk3 = fz <= -0.25;
      np.push([-HW * 1.03 - (fwd > 0 ? R * 0.1 : 0), bk3 ? R * 0.3 : (sd3 ? (fwd > 0 ? R * 0.2 : -R * 0.2) : R * 0.02)]);
      for (var ni = 0; ni <= 16; ni++) { var na = PI * ni / 16; np.push([-Math.cos(na) * HW * 1.05 - fwd * R * 0.08, -Math.sin(na) * R * (ni % 2 ? 1.0 : 1.1) - R * 0.1]); }
      np.push([HW * 1.03 + (fwd < 0 ? R * 0.1 : 0), bk3 ? R * 0.3 : (sd3 ? (fwd < 0 ? R * 0.2 : -R * 0.2) : R * 0.02)]);
      if (bk3) np.push([HW * 0.8, R * 0.48], [0, R * 0.55], [-HW * 0.8, R * 0.48]);
      else if (sd3) np.push([fwd * HW * 0.98, -R * 0.36], [fwd * HW * 0.6, -R * 0.44], [fwd * HW * 0.15, -R * 0.34], [-fwd * HW * 0.1, -R * 0.12], [-fwd * HW * 0.3, R * 0.0], [-fwd * HW * 0.55, R * 0.12], [-fwd * HW * 0.75, R * 0.02], [-fwd * HW * 0.98, R * 0.16]);
      else np.push([HW * 0.9, -R * 0.05], [HW * 0.78, -R * 0.32], [HW * 0.35, -R * 0.44], [-HW * 0.05, -R * 0.36], [-HW * 0.25, -R * 0.24], [-HW * 0.55, -R * 0.36], [-HW * 0.86, -R * 0.2], [-HW * 0.92, -R * 0.02]);
      g.beginPath(); np.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.lineJoin = 'round'; fillInk(g, H.b, 2.4);
      g.save(); g.clip(); g.lineWidth = 1.1; g.strokeStyle = 'rgba(120,125,165,.5)';
      for (var nh = 0; nh < 4; nh++) { var px = (bk3 ? 0 : -HW * 0.35) + nh * HW * 0.22 - fwd * R * 0.1; g.beginPath(); g.moveTo(px - HW * 0.25, -R * 1.0); g.quadraticCurveTo(px + HW * 0.1, -R * 0.75, px + HW * 0.3, -R * 0.38); g.stroke(); }
      g.restore(); if (V.nf && !bk3) earRA(g, R, fz, sx, k, T); }
    else if (V.hair === 'perm' || V.hair === 'curly') { /* punch perm: a tight cap of curls over the skull, cut square at the brow and above the ears; 'curly': Tetsu's looser, fuller curls */
      var CU = V.hair === 'curly', cs = [], n = CU ? 17 : 15, lo = fz > -0.25 ? (CU ? 0.3 : -0.08) : 0.55, AS = CU ? 0.9 : 0.95;
      for (var ci = 0; ci <= n; ci++) { var an = PI + lo - (PI + 2 * lo) * ci / n; cs.push([Math.cos(an) * HW * AS - fwd * R * 0.06, -Math.sin(an) * R * AS * (!CU && fz <= -0.25 ? 0.86 : 1) - R * (CU ? 0.2 : (fz <= -0.25 ? 0.02 : 0.12))]); }
      if (fz <= -0.25) for (var cj = 0; cj < 8; cj++) cs.push([(cj % 4 - 1.5) * R * 0.42, (cj < 4 ? -R * 0.45 : R * 0.15)]);
      else for (var ck = 0; ck < 4; ck++) cs.push([(ck - 1.5) * R * 0.4 - fwd * R * 0.15, -R * (CU ? 0.8 : 0.62)]);
      if (CU) { for (var cu = 0; cu < 4; cu++) cs.push([(cu - 1.5) * R * 0.34 - fwd * R * 0.1, -R * 0.98 - (cu % 2) * R * 0.05]); if (fz > -0.25 && Math.abs(sx) > 0.35) cs.push([fwd * R * 0.35, -R * 0.78]); if (fz > -0.25 && Math.abs(sx) > 0.8) cs.push([back * HW * 0.95, -R * 0.1]); }
      var cr = R * (CU ? 0.235 : 0.235);
      g.beginPath(); cs.forEach(function (c) { g.moveTo(c[0] + cr, c[1]); g.arc(c[0], c[1], cr, 0, 7); }); g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.ellipse(-fwd * R * 0.06, CU ? -R * 0.55 : -R * 0.35, HW * 0.98, CU ? R * 0.62 : R * 0.75, 0, PI, 0); g.fillStyle = H.b; g.fill();
      if (fz <= -0.25) { g.beginPath(); g.ellipse(0, -R * (CU ? 0 : 0.1), HW * 0.97, R * (CU ? 1.0 : 0.82), 0, 0, 7); g.fill();
        if (!CU) { g.beginPath(); g.moveTo(-HW * 0.62, R * 0.55); g.lineTo(HW * 0.62, R * 0.55); g.lineTo(HW * 0.5, R * 0.95); g.lineTo(-HW * 0.5, R * 0.95); g.closePath(); g.fillStyle = tri(COL.skin).s; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); g.fillStyle = H.b; } }
      cs.forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], cr, 0, 7); g.fillStyle = H.b; g.fill(); });
      cs.forEach(function (c, i2) { g.beginPath(); g.arc(c[0] + cr * 0.25, c[1] + cr * 0.2, cr * 0.55, -0.5, 2.2); g.lineWidth = 1; g.strokeStyle = H.s; g.stroke(); if (i2 % 2) { g.beginPath(); g.arc(c[0] - cr * 0.3, c[1] - cr * 0.3, cr * 0.25, 0, 7); g.fillStyle = H.h; g.fill(); } });
      if (fz > -0.25 && !CU) { var by = -R * 0.36; g.beginPath(); g.moveTo(-HW * 0.9 + (fwd > 0.3 ? HW * 0.6 : 0), by); g.lineTo(HW * 0.9 - (fwd < -0.3 ? HW * 0.6 : 0), by); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke(); }
    } else {
      g.save(); g.beginPath(); g.ellipse(0, 0, HW, R * 1.04, 0, 0, 7); g.clip();
      g.beginPath();
      if (fz > -0.25) { g.moveTo(-R * 1.2, R * 0.05 + (fwd > 0.3 ? -R * 0.5 : 0)); g.lineTo(-R * 1.2, -R * 1.3); g.lineTo(R * 1.2, -R * 1.3); g.lineTo(R * 1.2, R * 0.05 + (fwd < -0.3 ? -R * 0.5 : 0));
        g.quadraticCurveTo(fwd * R * 0.4, -R * 0.62, -R * 1.2, R * 0.05 + (fwd > 0.3 ? -R * 0.5 : 0)); }
      else { g.rect(-R * 1.2, -R * 1.3, R * 2.4, R * 1.9); }
      g.fillStyle = H.b; g.fill();
      if (Math.abs(sx) > 0.3 && fz > -0.25) { g.beginPath(); g.moveTo(back * R * 0.05, -R * 1.2); g.quadraticCurveTo(back * R * 0.2, R * 0.1, back * R * 0.35, R * 0.55); g.lineTo(back * R * 1.3, R * 0.55); g.lineTo(back * R * 1.3, -R * 1.2); g.closePath(); g.fill(); }
      g.lineWidth = 1; g.strokeStyle = COL.hairD;
      for (var hl = -2; hl <= 2; hl++) { g.beginPath(); g.moveTo(hl * R * 0.3 + fwd * R * 0.3, -R * 0.7); g.quadraticCurveTo(hl * R * 0.32 + back * R * 0.4, -R * 0.35, hl * R * 0.36 + back * R * 0.7, R * 0.1); g.stroke(); }
      g.restore();
      g.beginPath(); g.ellipse(0, 0, HW, R * 1.04, 0, 0, 7); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      /* the regent roll: long and forward-thrust (Y1), short and bleached (Y3) */
      var RG = V.regent, pk = V.pk, rx = R * (0.92 + 0.22 * Math.abs(fwd)) * (0.75 + 0.25 * pk) * (RG ? 1.0 + 0.12 * Math.abs(sx) : 1), ry = R * 0.62 * pk * (RG ? 0.62 + 0.18 * Math.abs(fz) : 1), pcx = fwd * R * (0.3 + 0.35 * pk) * (RG ? 1.25 : 1), pcy = -R * (0.95 + 0.25 * pk) * (RG ? 0.9 : 1);
      g.beginPath(); g.moveTo(-R * 0.62, -R * 0.62); g.quadraticCurveTo(pcx - rx * 0.9, pcy + ry * 0.2, pcx - rx * 0.5, pcy + ry * 0.75); g.lineTo(pcx + rx * 0.5, pcy + ry * 0.75); g.quadraticCurveTo(pcx + rx * 0.9, pcy + ry * 0.2, R * 0.62, -R * 0.62); g.closePath(); g.fillStyle = H.b; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.ellipse(pcx, pcy, rx, ry, fwd * 0.22 + (RG ? fwd * 0.2 : 0), 0, 7); g.fillStyle = H.b; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      g.save(); g.beginPath(); g.ellipse(pcx, pcy, rx, ry, fwd * 0.22 + (RG ? fwd * 0.2 : 0), 0, 7); g.clip();
      g.beginPath(); g.ellipse(pcx + R * 0.25, pcy + ry * 0.55, rx * 0.95, ry * 0.5, 0, 0, 7); g.fillStyle = H.s; g.fill();
      if (RG) { /* regent: swept comb strands + one thin sheen, not a glossy dome */
        g.lineCap = 'round'; for (var cl = -3; cl <= 3; cl++) { g.beginPath(); g.moveTo(pcx + cl * rx * 0.27 - fwd * rx * 0.35, pcy + ry * 0.75); g.quadraticCurveTo(pcx + cl * rx * 0.3 + fwd * rx * 0.2, pcy - ry * 0.2, pcx + cl * rx * 0.2 + fwd * rx * 0.75, pcy - ry * 0.55); g.lineWidth = 1.5; g.strokeStyle = COL.hairD; g.stroke(); }
        g.beginPath(); g.moveTo(pcx - rx * 0.6, pcy - ry * 0.25); g.quadraticCurveTo(pcx - rx * 0.1, pcy - ry * 0.7, pcx + rx * 0.35, pcy - ry * 0.55); g.lineWidth = 1.6; g.strokeStyle = 'rgba(190,180,230,.55)'; g.stroke(); }
      else { g.beginPath(); g.ellipse(pcx - rx * 0.3, pcy - ry * 0.45, rx * 0.45, ry * 0.25, -0.2, 0, 7); g.fillStyle = H.h; g.fill(); } g.restore();
      g.beginPath(); g.moveTo(-R * 0.55, -R * 0.66); g.quadraticCurveTo(pcx - rx * 0.6, pcy + ry * 0.5, pcx - rx * 0.3, pcy + ry * 0.85); g.lineTo(pcx + rx * 0.3, pcy + ry * 0.85); g.quadraticCurveTo(pcx + rx * 0.6, pcy + ry * 0.5, R * 0.55, -R * 0.66); g.closePath(); g.fillStyle = H.b; g.fill();
      if (RG && fz > 0.3) { /* the swept quiff: a pointed lock rising off the roll and falling to one side, so it reads as hair, not a hat */
        var qd = (fwd >= 0 ? 1 : -1) * 0.5 || 0.5; g.beginPath(); g.moveTo(pcx - rx * 0.62, pcy - ry * 0.2); g.quadraticCurveTo(pcx - rx * 0.3, pcy - ry * 1.9, pcx + qd * rx * 0.9, pcy - ry * 1.55); g.quadraticCurveTo(pcx + rx * 0.55, pcy - ry * 0.9, pcx + rx * 0.62, pcy - ry * 0.1); g.closePath(); g.fillStyle = H.b; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(pcx - rx * 0.2, pcy - ry * 0.3); g.quadraticCurveTo(pcx, pcy - ry * 1.2, pcx + qd * rx * 0.7, pcy - ry * 1.4); g.lineWidth = 1.3; g.strokeStyle = 'rgba(190,180,230,.55)'; g.stroke(); }
      if (fz > -0.25) { g.beginPath(); g.moveTo(pcx - rx * 0.6, pcy + ry * 0.1); g.quadraticCurveTo(pcx + fwd * R * 0.2, pcy - ry * 0.7, pcx + rx * 0.6, pcy + ry * 0.05); g.lineWidth = 1.1; g.strokeStyle = COL.hairD; g.stroke(); }
      if (pk > 0.9) { var cfx = pcx + fwd * rx * 0.85 + (Math.abs(fwd) < 0.3 ? rx * 0.2 : 0); g.beginPath(); g.moveTo(cfx - 3 * k, pcy + ry * 0.4); g.quadraticCurveTo(cfx + 6 * k * (fwd >= 0 ? 1 : -1), pcy + ry * 0.7, cfx + 2 * k * (fwd >= 0 ? 1 : -1), pcy + ry * 1.2); g.lineWidth = 2.4 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.4 * k; g.strokeStyle = H.b; g.stroke(); }
    }
    if (V.band) { /* hachimaki: white band round the brow, the red sun at the front, knot tails at the back */
      var bw = HW * 1.04, b0 = -R * 0.66, b1 = -R * 0.36;
      g.beginPath(); g.moveTo(-bw, b0 + 2 * k); g.quadraticCurveTo(0, b0 - (fz > 0 ? -2 : 2) * k, bw, b0 + 2 * k); g.lineTo(bw, b1 + 2 * k); g.quadraticCurveTo(0, b1 - (fz > 0 ? -2 : 2) * k, -bw, b1 + 2 * k); g.closePath(); fillInk(g, V.bandC || '#f4f2ec', 1.6);
      if (fz > 0.1 && V.bandSun !== 0) { g.beginPath(); g.ellipse(fx, (b0 + b1) / 2 + 2 * k, 2.8 * k * sq, 2.8 * k, 0, 0, 7); g.fillStyle = '#d0242c'; g.fill(); }
      if (fz < 0.6) { var kx = fz < -0.25 ? 0 : back * HW * 0.95, ky = (b0 + b1) / 2 + 2 * k, dir = fz < -0.25 ? 1 : back || 1;
        [[0.5, 1], [-0.3, 1.25]].forEach(function (t) { g.beginPath(); g.moveTo(kx, ky - 2 * k); g.quadraticCurveTo(kx + dir * 7 * k, ky + 3 * k + t[0] * 4 * k, kx + dir * (5 + t[0] * 6) * k, ky + 13 * k * t[1]); g.lineTo(kx + dir * (1 + t[0] * 6) * k, ky + 12 * k * t[1]); g.quadraticCurveTo(kx + dir * 2 * k, ky + 4 * k, kx - dir * 1 * k, ky + 1 * k); g.closePath(); fillInk(g, V.bandC || '#ecebe4', 1.3); });
        g.beginPath(); g.arc(kx, ky, 2.6 * k, 0, 7); fillInk(g, V.bandC || '#f4f2ec', 1.3); }
    }
    if (V.cap) { var CC = tri(V.cap), cw = HW * 1.16, cy0 = -R * 0.34, sxc = Math.abs(sx);
      g.beginPath(); g.moveTo(-cw, cy0); g.bezierCurveTo(-cw * 1.02, -R * 1.78, cw * 1.02, -R * 1.78, cw, cy0); g.quadraticCurveTo(0, cy0 + (fz > 0 ? 3 : -3) * k, -cw, cy0); g.closePath(); fillInk(g, CC.b, 1.7);
      g.save(); g.clip(); g.fillStyle = CC.s; g.fillRect(sx >= 0 ? cw * 0.35 : -cw * 1.4, -R * 1.9, cw, R * 1.7); g.beginPath(); g.ellipse(-sx * 3 * k - cw * 0.3, -R * 1.05, cw * 0.28, R * 0.22, -0.5, 0, 7); g.fillStyle = CC.h; g.fill(); g.restore();
      g.beginPath(); g.moveTo(-cw, cy0 - 1 * k); g.quadraticCurveTo(0, cy0 + (fz > 0 ? 1 : -4) * k, cw, cy0 - 1 * k); g.lineWidth = 3 * k; g.strokeStyle = V.capBand || '#c4262e'; g.stroke();
      if (fz > -0.3) { var bx = sx * R * 0.72, bw2 = R * (0.62 + 0.3 * sxc) ; g.beginPath(); g.ellipse(bx + sx * 4 * k, cy0 + 1.5 * k, bw2, R * (0.12 + 0.12 * Math.max(0, fz)), 0, 0, 7); fillInk(g, CC.s, 1.4); }
      g.beginPath(); g.arc(0, -R * 1.33, 1.8 * k, 0, 7); g.fillStyle = CC.s; g.fill(); }
    if (false) { /* retired: the right-only skin notches also erased her brow / upper lash; notches are now kept open by clipping the hair shade instead. side head fix: open the skin notches between the bang points on right-facing so its bang cut matches left-facing */ if (sx > 0) {
      var fwdC = sx, HWc = R * (0.88 + 0.1 * Math.abs(sx)), bxC = fwdC * R * 0.28, bLiftC = R * 0.075, TC = tri(COL.skin), bp = [];
      for (var jc = 0; jc <= 10; jc++) { var tc = jc / 10; bp.push([-HWc * 0.98 + tc * HWc * 1.96 + bxC * (1 - Math.abs(tc * 2 - 1)), -R * (jc % 2 ? 0.17 : 0.43) - bLiftC + (jc === 0 || jc === 10 ? R * 0.2 : 0) + (jc === 5 ? R * 0.1 : 0) + (jc === 1 || jc === 9 ? R * 0.12 : 0)]); }
      for (var vc = 4; vc <= 8; vc += 2) { var pa = bp[vc - 1], pv = bp[vc], pb2 = bp[vc + 1];
        g.beginPath(); g.moveTo(pa[0], pa[1] + R * 0.07); g.lineTo(pv[0], pv[1] + 0.8); g.lineTo(pb2[0], pb2[1] + R * 0.07); g.closePath(); g.fillStyle = TC.b; g.fill(); }
      }
    }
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
  function pocket(P, sd) { P.arm[sd] = { a: -0.08, b: 0.42, s: 0.42, s2: -0.55 }; P.pocket = P.pocket || {}; P.pocket[sd] = 1; }
  function idlePose(i) { var P = base(), b = [0, 1, 2, 1][i];
    /* the street-corner stand: hands in his pockets, weight on one hip, chin up (Y2 squares up, Y3 shifts foot to foot) */
    P.leg.L = { t: -0.05, k: 0.1, s: 0.14 }; P.leg.R = { t: 0.1, k: 0.16, s: 0.16 };
    pocket(P, 'L'); pocket(P, 'R'); P.breath = b * 0.7; P.tilt = V === VARS.Y2 ? 0.02 : -0.07; P.nod = -0.05; P.px = V === VARS.Y3 ? -2 + b : -1.5; P.lean = -0.02;
    P.coat = { dz: 0, dx: 0, fl: 1 + b * 0.3, ph: b * 0.4 }; return P; }
  function hurtPose(i) { var P = base(), u = [0.6, 1, 0.75, 0.35][i];
    P.lean = -0.3 * u; P.nod = -0.25 * u; P.tilt = 0.2 * u; P.mouth = 'pain';
    P.leg.L = { t: -0.35 * u, k: 0.3 * u + 0.1, s: 0.08 }; P.leg.R = { t: 0.25 * u, k: 0.2, s: 0.06 };
    P.arm.L = { a: -0.6 * u, b: 0.9 * u, s: 0.5 * u + 0.1 }; P.arm.R = { a: 0.8 * u, b: 1.2 * u, s: 0.3 }; P.pz = -6 * u;
    P.coat = { dz: 9 * u, dx: 0, fl: 5 * u, ph: i }; return P; }
  function kneelPose(i) { var P = base(), b = [0, 1, 2, 1][i];
    if (WHO === 'AOI' || V.knAoi) { /* Aoi's kneel (Erik t1712u): upright and composed, one knee down, small natural knee bend (no hunch, no bulked knee), hands light */
      P.leg.R = { t: 1.32, k: 1.38, s: 0.08 }; P.leg.L = { t: -0.04, k: 1.5, s: 0.08, f: -0.3 };
      P.lean = 0.05 + b * 0.01; P.nod = 0.04; P.mouth = 'pain'; P.breath = b * 0.4;
      P.arm.R = { a: 0.3, b: 0.55, s: 0.1 }; P.arm.L = { a: 0.04, b: 0.22, s: 0.14 };
      P.coat = { dz: 2, dx: 0, fl: 2, ph: 1, hy: 0 }; P.pz = -1; return P; }
    if (WHO === 'RYO' || V.knRyo) { /* Ryo's kneel (Erik t1706u; cast pass t1732u: Bando / Mizuno / Gouki use the same grounded one-knee kneel): a real one-knee kneel at his v7 run proportions: front foot planted with the shin upright and the thigh level,
       * back knee on the ground with the shin flat behind and the toes tucked, torso near upright with a small forward lean, forearm resting on the front knee */
      P.leg.R = { t: 1.45, k: 1.45, s: 0.14 }; P.leg.L = { t: -0.12, k: 1.62, s: 0.12, f: -0.35 };
      P.lean = 0.16 + b * 0.015; P.nod = 0.14; P.mouth = 'pain'; P.breath = b * 0.5;
      P.arm.R = { a: 0.55, b: 0.95, s: 0.12 }; P.arm.L = { a: 0.08, b: 0.28, s: 0.18 };
      P.coat = { dz: 3, dx: 0, fl: 3, ph: 1, hy: 0 }; P.pz = -2; return P; }
    P.leg.R = { t: 1.25, k: 1.55, s: 0.12 }; P.leg.L = { t: -0.25, k: 1.75, s: 0.1, f: -1.2 };
    P.lean = 0.42 + b * 0.02; P.nod = 0.3; P.mouth = 'pain'; P.breath = b * 0.5;
    P.arm.R = { a: 0.65, b: 0.55, s: 0.15 }; P.arm.L = { a: 0.15, b: 0.25, s: 0.25 };
    P.coat = { dz: 4, dx: 0, fl: 6, ph: 1, hy: 0 }; P.pz = -4; return P; }
  function readyPose(i) { var P = base(), b = [0, 1, 2, 1][i || 0]; /* street stance: fists up, lead hand low and loose, chin tucked */
    P.leg.L = { t: 0.38, k: 0.3, s: 0.3 }; P.leg.R = { t: -0.32, k: 0.2, s: 0.28 };
    P.arm.L = { a: 0.95, b: 1.5, s: 0.2, s2: -0.25 }; P.arm.R = { a: 0.5, b: 1.95, s: 0.22, s2: -0.35 };
    P.lean = 0.1; P.nod = 0.06; P.breath = b * 0.6; P.coat = { dz: -2, dx: 0, fl: 3, ph: 0.5 }; return P; }
  function bladePose(f) { /* Switchblade Rush: 0 chamber at the hip, 1 thrust, 2 recoil, 3 low second thrust */ var P = readyPose(0); P.prop = 'knife';
    if (f === 0) { P.arm.R = { a: 0.15, b: 1.6, s: 0.3, s2: -0.2 }; P.lean = 0.0; P.turn = -0.25; }
    if (f === 1) { P.arm.R = { a: 1.5, b: 0.06, s: -0.06, s2: -0.1 }; P.lean = 0.24; P.leg.L = { t: 0.6, k: 0.45, s: 0.16 }; P.turn = 0.25; P.mouth = 'shout'; P.coat = { dz: -10, dx: 0, fl: 6, ph: 1.2 }; }
    if (f === 2) { P.arm.R = { a: 0.9, b: 0.9, s: 0.1, s2: -0.2 }; P.lean = 0.12; }
    if (f === 3) { P.arm.R = { a: 1.15, b: 0.1, s: -0.04, s2: -0.1 }; P.lean = 0.3; P.leg.L = { t: 0.7, k: 0.6, s: 0.16 }; P.leg.R = { t: -0.5, k: 0.15, s: 0.16 }; P.mouth = 'shout'; P.coat = { dz: -12, dx: 0, fl: 7, ph: 2 }; }
    return P; }
  function snapPose(f) { /* Chain Snap: 0 wind-up behind, 1 over the head, 2 the lash, 3 follow-through */ var P = readyPose(0); P.prop = 'chain'; P.chainF = f;
    if (f === 0) { P.arm.R = { a: -0.7, b: 1.2, s: 0.3, s2: 0 }; P.lean = -0.06; P.turn = -0.3; }
    if (f === 1) { P.arm.R = { a: 2.7, b: 0.3, s: 0.15, s2: 0 }; P.lean = -0.04; P.turn = -0.1; P.mouth = 'shout'; }
    if (f === 2) { P.arm.R = { a: 1.45, b: 0.05, s: -0.05, s2: -0.05 }; P.lean = 0.26; P.leg.L = { t: 0.6, k: 0.45, s: 0.16 }; P.turn = 0.3; P.mouth = 'shout'; P.coat = { dz: -12, dx: 0, fl: 8, ph: 1.6 }; }
    if (f === 3) { P.arm.R = { a: 0.55, b: 0.15, s: -0.1, s2: -0.1 }; P.lean = 0.18; P.leg.L = { t: 0.55, k: 0.4, s: 0.18 }; P.turn = 0.2; P.coat = { dz: -6, dx: 0, fl: 5, ph: 2.2 }; }
    return P; }
  function slouchPose(f) { /* Sukajan Slouch: shoulders up, both forearms across the face, rocking on the back foot */ var P = readyPose(0), b = [0, 1, 2, 1][f || 0];
    P.arm.L = { a: 1.05, b: 1.9, s: 0.1, s2: -0.75 }; P.arm.R = { a: 0.95, b: 2.05, s: 0.12, s2: -0.85 };
    P.lean = -0.05 + b * 0.03; P.nod = 0.18; P.leg.L = { t: 0.3, k: 0.25, s: 0.3 }; P.leg.R = { t: -0.36, k: 0.32, s: 0.28 }; P.breath = b * 0.5; P.pz = -2 * b; return P; }
  /* street acts (the c2x_act sheet: row 0 smoke, 1 shove facing left, 2 shove facing right, 3 lean, 4 spray (back view)) */
  function smokePose(f) { var P = idlePose(0); pocket(P, 'L'); P.pocket.R = 0;
    var R = [{ a: 0.15, b: 0.55, s: 0.2, s2: -0.2 }, { a: 0.7, b: 1.6, s: -0.2, s2: -0.3 }, { a: 1.0, b: 1.95, s: -0.5, s2: -0.38 }, { a: 0.85, b: 1.9, s: -0.4, s2: -0.3 }][f];
    P.arm.R = R; P.prop = 'cig'; P.cig = f === 3; P.nod = f >= 2 ? -0.12 : -0.04; P.tilt = f >= 2 ? 0.08 : -0.05; return P; }
  function shovePose(f) { var P = base(); /* side view */
    if (f === 0) { P.arm.L = { a: 0.7, b: 1.3, s: 0.2 }; P.arm.R = { a: 0.6, b: 1.4, s: 0.2 }; P.leg.L = { t: 0.25, k: 0.25 }; P.leg.R = { t: -0.2, k: 0.15 }; P.lean = 0.05; }
    if (f === 1) { P.arm.L = { a: 1.4, b: 0.15, s: 0.1 }; P.arm.R = { a: 1.35, b: 0.2, s: 0.1 }; P.leg.L = { t: 0.5, k: 0.4 }; P.leg.R = { t: -0.35, k: 0.12 }; P.lean = 0.22; P.mouth = 'shout'; P.coat = { dz: -10, dx: 0, fl: 5, ph: 1 }; }
    if (f === 2) { P.arm.L = { a: 1.55, b: 0.02, s: 0.06 }; P.arm.R = { a: 1.5, b: 0.05, s: 0.06 }; P.leg.L = { t: 0.62, k: 0.5 }; P.leg.R = { t: -0.45, k: 0.1 }; P.lean = 0.32; P.mouth = 'shout'; P.coat = { dz: -14, dx: 0, fl: 7, ph: 1.6 }; }
    return P; }
  function leanPose(f) { var P = idlePose(0), b = [0, 1, 2][f]; P.px = -3 + b * 1.6; P.tilt = -0.12 + b * 0.06; P.leg.L = { t: -0.1, k: 0.08 + b * 0.06, s: 0.16 }; P.leg.R = { t: 0.18, k: 0.3 - b * 0.06, s: 0.2 }; P.lean = -0.04; P.breath = b * 0.5; return P; }
  function sprayPose(f) { var P = idlePose(0); pocket(P, 'L'); P.pocket.R = 0; P.prop = 'can';
    P.arm.R = { a: 2.0 + [0, 0.1, 0.2, 0.1][f], b: 0.15, s: [-0.25, -0.05, 0.15, -0.05][f] + 0.12, s2: [-0.25, -0.05, 0.15, -0.05][f] }; P.nod = -0.12; P.lean = 0.05; return P; }
  /* ---------- the bosses' own poses ---------- */
  function bossIdle(i) { var b = [0, 1, 2, 1][i], P;
    if (WHO === 'NAILS') { /* the toll-booth stand: left hand in the pocket, the right hand loose by the hip, gold nails drumming, chin up */
      P = idlePose(i); pocket(P, 'L'); P.pocket.R = 0; P.arm.R = { a: 0.12 + b * 0.04, b: 0.5 + b * 0.12, s: 0.3, s2: -0.15, w: 0.5 + b * 0.2 };
      P.leg.L = { t: -0.06, k: 0.1, s: 0.2 }; P.leg.R = { t: 0.08, k: 0.12, s: 0.22 }; P.nod = -0.1; P.tilt = 0.03; P.px = -1; return P; }
    if (WHO === 'TETSU') { /* hands on his hips, elbows out, weight on one leg, rolling his neck */
      P = base(); P.leg.L = { t: -0.05, k: 0.1, s: 0.16 }; P.leg.R = { t: 0.12, k: 0.2, s: 0.2 };
      P.arm.L = { a: 0.1, b: 0.3, s: 0.95, s2: -1.15 }; P.arm.R = { a: 0.1, b: 0.3, s: 0.95, s2: -1.15 };
      P.breath = b * 0.8; P.tilt = -0.08 + b * 0.04; P.nod = -0.06; P.px = -2 + b * 0.5; P.coat = { dz: 0, dx: 0, fl: 1 + b * 0.3, ph: b * 0.4 }; return P; }
    /* JIN: hands in the jacket pockets, a bored bounce on his toes, head cocked */
    P = idlePose(i); P.leg.L = { t: -0.04, k: 0.12 + b * 0.04, s: 0.12 }; P.leg.R = { t: 0.06, k: 0.14 + b * 0.04, s: 0.14 }; P.tilt = 0.1; P.nod = 0.02; P.px = -1; P.py = -b * 0.6; return P; }
  function bossReady(i) { var b = [0, 1, 2, 1][i || 0], P = base();
    if (WHO === 'NAILS') { /* low and wide, both hands open with the gold nails out, ready to rake */
      P.leg.L = { t: 0.48, k: 0.55, s: 0.34 }; P.leg.R = { t: -0.36, k: 0.4, s: 0.32 };
      P.arm.L = { a: 1.05, b: 0.85, s: 0.34, s2: -0.1, w: 0.7 }; P.arm.R = { a: 0.55, b: 1.25, s: 0.3, s2: -0.2, w: 0.7 };
      P.lean = 0.2; P.nod = -0.02; P.breath = b * 0.6; P.coat = { dz: -3, dx: 0, fl: 2, ph: 0.5 }; return P; }
    if (WHO === 'TETSU') { /* a brawler's guard: fists high, chin down, shoulders rolled */
      P.leg.L = { t: 0.4, k: 0.34, s: 0.3 }; P.leg.R = { t: -0.34, k: 0.24, s: 0.3 };
      P.arm.L = { a: 1.0, b: 1.7, s: 0.22, s2: -0.3 }; P.arm.R = { a: 0.65, b: 2.1, s: 0.24, s2: -0.4 };
      P.lean = 0.12; P.nod = 0.1; P.breath = b * 0.6; P.coat = { dz: -2, dx: 0, fl: 2, ph: 0.5 }; return P; }
    /* JIN: a fighting-game stance, lead fist out, rear fist at the jaw, on the balls of his feet */
    P.leg.L = { t: 0.42, k: 0.36, s: 0.26 }; P.leg.R = { t: -0.38, k: 0.3, s: 0.24 };
    P.arm.L = { a: 1.25, b: 1.05, s: 0.16, s2: -0.2 }; P.arm.R = { a: 0.6, b: 2.15, s: 0.22, s2: -0.4 };
    P.lean = 0.1; P.nod = 0.08; P.breath = b * 0.6; P.coat = { dz: -2, dx: 0, fl: 2, ph: 0.5 }; return P; }
  /* the special's strike poses (world/bsp_<cine>_w / _c): wind-up and contact, same feet line as the stand */
  function bossStrike(q) { var P = bossReady(0);
    if (WHO === 'NAILS') { if (q === 'w') { /* Gold Rush Rake wind-up: crouched, the right hand drawn high and back, nails flashing */
        P.arm.R = { a: -0.5, b: 2.2, s: 0.4, s2: -0.2, w: 0.9 }; P.arm.L = { a: 1.2, b: 0.9, s: 0.3, w: 0.8 }; P.lean = 0.28; P.leg.L = { t: 0.55, k: 0.75, s: 0.36 }; P.leg.R = { t: -0.42, k: 0.55, s: 0.34 }; P.turn = -0.25; P.mouth = 'shout'; }
      else { P.arm.R = { a: 1.45, b: 0.25, s: 0.08, s2: -0.05, w: 0.9 }; P.arm.L = { a: 0.3, b: 1.1, s: 0.35, w: 0.6 }; P.lean = 0.36; P.leg.L = { t: 0.72, k: 0.6, s: 0.3 }; P.leg.R = { t: -0.55, k: 0.2, s: 0.3 }; P.turn = 0.25; P.mouth = 'shout'; P.coat = { dz: -10, dx: 0, fl: 6, ph: 1.4 }; }
      return P; }
    if (WHO === 'TETSU') { if (q === 'w') { /* Aloha Sway into the Alley Rampage: leaning back on the sway, the right fist cocked behind */
        P.arm.R = { a: -0.45, b: 1.9, s: 0.3, s2: -0.3 }; P.lean = -0.1; P.turn = -0.35; P.leg.L = { t: 0.3, k: 0.3, s: 0.3 }; P.leg.R = { t: -0.3, k: 0.4, s: 0.3 }; P.mouth = 'sneer'; }
      else { P.arm.R = { a: 1.55, b: 0.06, s: -0.04, s2: -0.05 }; P.arm.L = { a: 0.7, b: 1.9, s: 0.25, s2: -0.4 }; P.lean = 0.32; P.leg.L = { t: 0.7, k: 0.55, s: 0.28 }; P.leg.R = { t: -0.55, k: 0.15, s: 0.28 }; P.turn = 0.3; P.mouth = 'shout'; P.coat = { dz: -10, dx: 0, fl: 6, ph: 1.4 }; }
      return P; }
    if (q === 'w') { /* Perfect Combo: the rear fist chambered at the hip, lead hand guarding */
      P.arm.R = { a: 0.05, b: 1.9, s: 0.3, s2: -0.3 }; P.arm.L = { a: 1.1, b: 1.5, s: 0.2, s2: -0.3 }; P.lean = 0.06; P.turn = -0.3; P.leg.L = { t: 0.46, k: 0.5, s: 0.26 }; P.leg.R = { t: -0.42, k: 0.42, s: 0.24 }; }
    else { P.arm.R = { a: 1.55, b: 0.04, s: -0.05, s2: -0.04 }; P.arm.L = { a: 0.55, b: 2.1, s: 0.22, s2: -0.4 }; P.lean = 0.26; P.leg.L = { t: 0.7, k: 0.55, s: 0.26 }; P.leg.R = { t: -0.55, k: 0.15, s: 0.26 }; P.turn = 0.3; P.mouth = 'shout'; P.coat = { dz: -10, dx: 0, fl: 6, ph: 1.4 }; }
    return P; }
  /* Tetsu's swagger walk (chinpira1_swag): the same stride, right hand hooked in his pocket, left arm swinging wide, shoulders rolling */
  function swagPose(i, n) { var P = walkPose(i, n, 0), p = i / n * PI * 2; pocket(P, 'R'); P.pocket.L = 0;
    P.arm.L = { a: -0.65 * Math.sin(p), b: 0.4 + 0.2 * Math.max(0, Math.sin(p)), s: 0.32 }; P.tilt = 0.09 * Math.sin(p); P.lean = -0.02; P.nod = -0.08; return P; }
  /* ---------- Ryo + Aoi ---------- */
  /* Ryo's walk (Yusuke Urameshi's slouched swagger): both hands jammed in his pockets, shoulders hunched and rolling with each step,
   * head forward, loose hips swinging side to side, an easy medium stride with a little bounce */
  function rpocket(P, sd) { P.arm[sd] = { a: -0.06, b: 0.38, s: 0.13, s2: -0.2 }; P.pocket = P.pocket || {}; P.pocket[sd] = 1; }
  /* v3d (Erik t3932u): Ryo's SIDE walk copied from the previous model (8a761a3a), measured on its sheet: a short, upright, almost straight-legged shuffle. Ankle swing +-15 sheet px about the hip
   * (sinusoidal, 4 frames per step), swing-foot lift 5 / 5.5 / 8 / 6 px (peak at the passing frame), hip bob 3 px (low at the contacts, high at passing), hands in the pockets, no lateral sway.
   * Each leg is solved by two-bone IK from those ankle targets with the (longer) new leg lengths. RA_SIDE = {amp, kx(rig units per sheet px), stride(scale of the swing)}; off: window.SIDE_OFF / apply.sh SIDEWALK=0 (RA_OLDSIDE). */
  var RSD = { lift: [3.5, 5, 8, 6, 0, 0, 0, 1.5], bob: [0, 2.5, 5, 2.5, 0, 2.5, 5, 2.5], fa: [0.35, 0.2, 0.08, -0.12, -0.15, 0, 0, 0.3], amp: 10, zoff: 6, H0: 0.955 };
  function ik2(dz, dd, a, b) { var d = Math.min(a + b - 0.01, Math.max(Math.abs(a - b) + 0.01, Math.hypot(dz, dd))), be = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), ga = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b))));
    return { t: Math.atan2(dz, dd) + be, k: PI - ga }; }
  function ryoWalkSide(i, n, row) { var f = (i + 6) % 8, p = i / n * PI * 2, P = walkPose(i, n, 0), s = Math.sin(p), R = root.RA_SIDE, kx = R.kx || 1, am = RSD.amp * kx * (R.stride != null ? R.stride : 1), Lg = S.thigh + S.shin, H = RSD.H0 * Lg;
    function lg(ff) { var ph = ff % 8, z = -am * Math.cos(ph / 8 * PI * 2) - RSD.zoff * kx, lift = RSD.lift[ph] * kx * (R.lift != null ? R.lift : 1), D = H + RSD.bob[ff % 8] * kx - lift, q = ik2(z, D, S.thigh, S.shin); return { t: q.t, k: q.k, s: 0.1, f: RSD.fa[ph] }; }
    P.leg.L = lg(f); P.leg.R = lg(f + 4);
    var bobL = RSD.bob[f] * kx; P.py = bobL - 0; /* grounded() puts the lowest foot back on the line */
    rpocket(P, 'L'); rpocket(P, 'R'); P.arm.L.a += 0.04 * s; P.arm.R.a -= 0.04 * s; P.arm.L.sy = 1.2 * s; P.arm.R.sy = -1.2 * s;
    P.lean = -0.03; P.nod = 0.09; P.tilt = 0.03 * s; P.px = 0; P.turn = 0.03 * s;
    P.coat = { dz: -6, dx: 2 * s, fl: 3 + 2 * Math.cos(2 * p), ph: p }; return P; }
  function ryoWalk(i, n, row) { var p = i / n * PI * 2, P = walkPose(i, n, 0), s = Math.sin(p); if (row === 0 || row === 3) return n === 8 && !root.RA_OLDFRONT ? ryoWalkFront3(i, n, row) : ryoWalkFront(i, n); if (n === 8 && root.RA_SIDE) return ryoWalkSide(i, n, row);
    function lg(ph) { var t = 0.36 * Math.sin(ph) + 0.05, kk = 0.24 + 0.66 * Math.pow(Math.max(0, Math.cos(ph)), 1.4) + 0.08 * Math.max(0, Math.sin(ph)); return { t: t, k: kk, s: 0.1, f: 0.12 * Math.max(0, Math.sin(ph)) }; }
    P.leg.L = lg(p); P.leg.R = lg(p + PI);
    rpocket(P, 'L'); rpocket(P, 'R'); P.arm.L.a += 0.1 * s; P.arm.R.a -= 0.1 * s; P.arm.L.sy = 3.2 * s; P.arm.R.sy = -3.2 * s;
    P.lean = -0.03; P.nod = 0.09; P.tilt = 0.08 * s; P.px = 2.6 * s; P.turn = 0.09 * s;
    P.coat = { dz: -6, dx: 5 * s, fl: 3 + 2 * Math.cos(2 * p), ph: p }; return P; }
  /* Aoi's walk (Maki Zen'in): upright and calm, chin level, a long even stride with straight-ish knees, no hip sway, the left hand
   * steadying the saya, the right arm swinging short and loose; the ponytail and the skirt swing with the step */
  function aoiWalk(i, n) { var p = i / n * PI * 2, P = base(), s = Math.sin(p);
    function lg(ph) { var t = 0.56 * Math.sin(ph), kk = 0.08 + 0.7 * Math.pow(Math.max(0, Math.cos(ph)), 1.8); return { t: t, k: kk, s: 0.03 }; }
    P.leg.L = lg(p); P.leg.R = lg(p + PI);
    P.arm.L = { a: 0.04 + 0.03 * s, b: 0.82, s: 0.1, s2: -0.3 };
    P.arm.R = { a: 0.36 * s, b: 0.26 + 0.14 * Math.max(0, s), s: 0.12 };
    P.lean = 0.0; P.nod = -0.05; P.tilt = 0; P.px = 0.6 * s; P.pony = 0.35 * Math.sin(2 * p + 0.8) - 0.1;
    P.coat = { dz: -5, dx: 4 * s, fl: 2 + 2 * Math.cos(2 * p), ph: p }; return P; }
  /* ---------- v4: Ryo's front walk (steady torso), the two runs ---------- */
  function sm(w) { w = Math.max(0, Math.min(1, w)); return w * w * (3 - 2 * w); }
  /* Ryo's FRONT / BACK walk, matched to the current sheet: head, shoulders and chest hold nearly still (a small shoulder roll and a 1 px sway),
   * the hips shift a little, the legs carry the motion (one foot forward, one back, a small bob on the passing frames), hands in the pockets */
  function ryoWalkFront(i, n) { var p = i / n * PI * 2, P = walkPose(i, n, 0), s = Math.sin(p);
    function lg(ph) { var t = 0.34 * Math.sin(ph) + 0.05, kk = 0.2 + 0.3 * Math.pow(Math.max(0, Math.cos(ph)), 1.4) + 0.05 * Math.max(0, Math.sin(ph)); return { t: t, k: kk, s: 0.1, f: 0.1 * Math.max(0, Math.sin(ph)) }; }
    P.leg.L = lg(p); P.leg.R = lg(p + PI);
    rpocket(P, 'L'); rpocket(P, 'R'); P.arm.L.a += 0.05 * s; P.arm.R.a -= 0.05 * s; P.arm.L.sy = 1.5 * s; P.arm.R.sy = -1.5 * s;
    P.lean = -0.03; P.nod = 0.07; P.tilt = 0.025 * s; P.px = 0.5 * s; P.hx = 1.5 * s; P.turn = 0.03 * s;
    P.coat = { dz: -6, dx: 1.2 * s, fl: 3 + 2 * Math.cos(2 * p), ph: p }; return P; }
  /* Ryo's FRONT / BACK walk v2 (Erik t3898u, Dec 7 2026: "I can't see his legs moving" from the front and back): a keyframed 8-frame stride
   * that reads at phone size. Sheet frame j (the game: 0 / 4 = contact + footstep, 2 / 6 = passing = the stand). Per leg: heel strike ahead,
   * stance, toe-off with the heel up, the foot kicked up behind (clear lift), then the knee driven forward and the foot reaching. The bake
   * draws these rows with a stronger pitch so the forward foot sits lower on screen than the back one. Upper body: the Yusuke swagger of the old
   * front walk (hands in the pockets, steady head, shoulder roll), a touch more roll and hip sway. */
  var RWF = [ /* t (thigh fwd), k (knee bend), f (toe down) for the left leg on sheet frames 0..7; the right leg is 4 frames later */
    [0.32, 0.05, -0.15], [0.19, 0.16, 0], [0.03, 0.1, 0], [-0.16, 0.1, 0.04], [-0.36, 0.28, 0.15], [-0.12, 1.15, 0.2], [0.12, 0.4, 0.15], [0.55, 1.2, -0.05]];
  /* Ryo's FRONT / BACK walk v3 (Erik t3913u, Dec 7 2026: "make the front / back walk like the old sprite, the old one had the perfect front and back walk"):
   * copied from the PREVIOUS model's sheet (index.html before ad259ab3 = v6.5.82 ryo_walk, measured frame by frame): the legs stay straight and apart, each foot
   * is lifted in a short step at the passing frames (left on sheet frames 2-3, right on 6-7, back view mirrored), 8 frames, head bob 3 px twice a cycle (low on the
   * contact frames 0 / 4), hands in the pockets, the torso / head sway one px / two px side to side (peak at frames 2 / 3, opposite phase on the back row).
   * The longer legs only show more trouser. RWF3 = [t, k, f] of the left leg on sheet frames 0..7 (the right leg is 4 frames later); root.RWF3 overrides it for fitting. */
  var RWF3 = [[0.18, 0.38, 0], [0.07, 0.1, 0], [0.05, 0.5, 0], [0.05, 0.4, 0], [0.18, 0.38, 0], [0.07, 0.1, 0], [0.05, 0.05, 0], [0.05, 0.05, 0]];
  var RWF3B = [[0.18, 0.38, 0], [0.07, 0.1, 0], [0.3, 0.12, 0], [0.26, 0.12, 0], [0.18, 0.38, 0], [0.07, 0.1, 0], [0.05, 0.05, 0], [0.05, 0.05, 0]]; /* the back row: the bent knee draws less lift from behind, so it gets its own table */
  /* v3c bob: the planted knee softens one step before / after contact too (frames 1, 3, 5, 7 half the contact dip), like the previous model's gradual 3-frame bob */
  var RWF3C = RWF3.map(function (a, f) { return (f === 1 || f === 5 || f === 7) ? [0.12, 0.24, 0] : a.slice(); }), RWF3BC = RWF3B.map(function (a, f) { return (f === 1 || f === 5 || f === 7) ? [0.12, 0.24, 0] : a.slice(); });
  function ryoWalkFront3(i, n, row) { var j = (i + 6) % 8, p = i / n * PI * 2, P = walkPose(i, n, 0), s = -Math.cos(p), T = row === 3 ? (root.RWF3B || RWF3B) : (root.RWF3 || RWF3); if (root.RA_SWAY) T = row === 3 ? (root.RWF3BC || RWF3BC) : (root.RWF3C || RWF3C); /* v3c: gentler, gradual bob */
    function lg(q) { var a = T[q % 8]; return { t: a[0], k: a[1], s: 0.1, f: a[2] }; }
    P.leg.L = lg(j); P.leg.R = lg(j + 4);
    rpocket(P, 'L'); rpocket(P, 'R'); P.arm.L.a += 0.05 * s; P.arm.R.a -= 0.05 * s; P.arm.L.sy = 1.5 * s; P.arm.R.sy = -1.5 * s;
    P.lean = -0.03; P.nod = 0.07; P.tilt = 0.025 * s; P.px = 1.0 * s; P.hx = 1.0 * s; P.turn = 0.03 * s;
    var SW = root.RA_SWAY; if (SW) { /* v3c (Erik t3930u): the previous model's weight shift: hips / chest / head move sideways over the planted feet (legs lean, feet
       * stay put), in the measured amounts and phase of the 8a761a3a sheet (sheet px, the rig maps them through the bake scale). The step lifts are unchanged. */
      var a = SW.amp == null ? 1 : SW.amp, kx = SW.kx || 1, f = j; P.hx = 0; P.px = RSW.hip[f] * a * kx; P.ux = (RSW.chest[f] - RSW.hip[f]) * a * kx; P.hux = (RSW.head[f] - RSW.chest[f]) * a * kx;
      P.tilt = 0.012 * RSW.head[f] * a; P.turn = 0.02 * RSW.hip[f] * a;
      ['L', 'R'].forEach(function (sd) { var sg = sd === 'L' ? -1 : 1; P.leg[sd].sw = -sg * P.px / (S.thigh + 0.5 * S.shin); }); /* keep each ankle where it was: the legs lean */ }
    P.coat = { dz: -6, dx: 1.2 * s, fl: 3 + 2 * Math.cos(2 * p), ph: p }; return P; }
  /* the 8a761a3a sheet's side sway (front row, sheet px about the mean, + = screen right; the back row is the mirror, which the rig's back view gives) */
  var RSW = { hip: [0.2, 0.9, 1.1, 0.5, -0.2, -0.9, -1.1, -0.5], chest: [-0.1, 0.8, 1.2, 0.9, 0.1, -0.8, -1.2, -0.9], head: [-0.7, 0.3, 1.4, 1.5, 0.9, -0.3, -1.2, -1.5] };
  var RWF_LP = 0.22;
  function ryoWalkFront2(i, n, row) { var j = (i + 6) % 8, p = i / n * PI * 2, P = walkPose(i, n, 0), s = Math.sin(p);
    function lg(q) { var a = RWF[q % 8]; return { t: a[0] + 0.03, k: a[1], s: 0.14, f: a[2] }; }
    P.leg.L = lg(j); P.leg.R = lg(j + 4); P.legPitch = row === 3 ? -RWF_LP : RWF_LP;
    rpocket(P, 'L'); rpocket(P, 'R'); P.arm.L.a += 0.06 * s; P.arm.R.a -= 0.06 * s; P.arm.L.sy = 2.2 * s; P.arm.R.sy = -2.2 * s;
    P.lean = -0.03; P.nod = 0.07; P.tilt = 0.035 * s; P.px = 1.4 * s; P.hx = 1.8 * s; P.turn = 0.04 * s;
    P.coat = { dz: -6, dx: 1.6 * s, fl: 3 + 2 * Math.cos(2 * p), ph: p }; return P; }
  /* one leg of a running stride. u: 0 = touchdown (foot planted ahead), stance to D, then the swing: heel kicks up, knee drives forward, shin reaches */
  function runLeg(u, Q) { u = ((u % 1) + 1) % 1; var D = Q.D, t, k, fa, w;
    if (u < D) { var s = u / D; t = Q.t0 - (Q.t0 - Q.t1) * s; k = Q.k0 + Q.kc * Math.sin(PI * Math.min(1, s * 0.95)) + (Q.k1 - Q.k0) * s * s * s; fa = -0.1 + 0.62 * s * s * s; }
    else { w = (u - D) / (1 - D); t = Q.t1 + (Q.t0 - Q.t1) * sm(w) + Q.tb * Math.pow(Math.sin(PI * w), 1.3);
      k = w < 0.3 ? Q.k1 + (Q.kh - Q.k1) * sm(w / 0.3) : w < 0.7 ? Q.kh - (Q.kh - Q.kp) * sm((w - 0.3) / 0.4) : Q.kp - (Q.kp - Q.k0) * sm((w - 0.7) / 0.3);
      fa = 0.42 * (1 - sm(w * 1.15)) - 0.1 * sm(w); }
    return { t: t, k: k, s: Q.sp, f: fa - (t - k) * 0.25 }; }
  /* RYO's run, Yusuke Urameshi: a hard forward lean, head thrust forward and level, both fists pumping at the chest, a high knee drive, gakuran tail flying */
  var RQ = { D: 0.32, t0: 0.54, t1: -0.56, k0: 0.24, kc: 0.3, k1: 0.62, kh: 2.05, kp: 1.55, tb: 1.2, sp: 0.07 };
  /* v5: Ryo's run copied frame by frame from the CURRENT ryo_jog sheet: each row = the rig params fitted to that frame's silhouette (v5/fit_side.json):
   * lean, head nod (about the neck), upper-arm a / forearm b (left, right), thigh t / knee k / foot f (left, right), air (flight lift, from the sheet's bottom edge), tail dz, head tilt */
  var TAILK = 1.4, TAILHY = 14;
  var RFIT = [[0.465, -0.525, -0.574, 1.016, 0.072, 1.602, 0.764, 0.724, -0.781, -0.032, 2.27, 0.492, 0.919, -69.15, -0.034], [0.518, -0.311, -0.091, 1.645, -0.268, 1.856, 0.702, 1.081, -0.787, 1.131, 1.669, -0.8, 0.919, -44.05, -0.049], [0.466, -0.208, 0.566, 1.351, -0.117, 2.045, 0.192, 0.802, -0.8, 1.33, 2.299, 0.9, 0.919, -45.255, 0.165], [0.392, -0.189, 0.859, 1.481, -0.648, 1.502, -0.095, 0.898, 0.601, 1.272, 2.069, -0.186, 9.191, -33.735, 0.049], [0.37, -0.305, 0.866, 1.593, -1.556, 1.008, -0.495, 1.062, 0.692, 1.123, 1.251, -0.8, 17.463, -23.8, 0.158], [0.262, -0.22, 0.836, 2.575, -1.136, 1.49, -0.545, 1.643, 0.898, 0.83, 0.925, -0.8, 5.515, -33.775, 0.043], [0.465, -0.525, 0.072, 1.602, -0.574, 1.016, -0.032, 2.27, 0.492, 0.764, 0.724, -0.781, 0.0, -69.15, 0.034], [0.518, -0.311, -0.268, 1.856, -0.091, 1.645, 1.131, 1.669, -0.8, 0.702, 1.081, -0.787, 0.0, -44.05, 0.049], [0.466, -0.208, -0.117, 2.045, 0.566, 1.351, 1.33, 2.299, 0.9, 0.192, 0.802, -0.8, 0.0, -45.255, -0.165], [0.392, -0.189, -0.648, 1.502, 0.859, 1.481, 1.272, 2.069, -0.186, -0.095, 0.898, 0.601, 7.353, -33.735, -0.049], [0.37, -0.305, -1.556, 1.008, 0.866, 1.593, 1.123, 1.251, -0.8, -0.495, 1.062, 0.692, 19.301, -23.8, -0.158], [0.262, -0.22, -1.136, 1.49, 0.836, 2.575, 0.83, 0.925, -0.8, -0.545, 1.643, 0.898, 6.434, -33.775, -0.043]];
  /* v3d (Erik t3932u): RFIT2 = Ryo's SIDE run re-fitted to the previous model's (8a761a3a) jog sheet: silhouette IoU + shoe-position landmarks per frame (6-frame half cycle, mirrored legs / arms for the second half) */
  var RFIT2 = [[0.3, -0.525, -0.289, 1.276, -0.493, 1.302, 0.414, 0.774, -0.215, -0.337, 1.935, 0.5, 0, -42.9, 0.0], [0.3, -0.35, -0.551, 1.495, -0.418, 1.291, 0.152, 0.736, 0.183, 0.161, 2.254, 0.5, 0, -42.9, 0.0], [0.3, -0.35, -0.014, 1.501, 0.373, 1.305, -0.113, 0.602, -0.8, 0.565, 2.169, 0.9, 3.719, -42.9, 0.0], [0.292, -0.35, 0.709, 1.551, -1.198, 0.382, -0.285, 0.673, 0.601, 0.837, 1.984, 0.415, 11.991, -42.9, 0.0], [0.3, -0.35, 0.566, 1.558, -1.191, 0.453, -0.41, 1.067, 0.5, 0.823, 1.466, 0.36, 17.463, -42.9, 0.0], [0.262, -0.35, 0.456, 2.575, -0.846, 0.03, -0.445, 1.388, 0.898, 0.475, 0.79, -0.5, 0, -42.9, 0.0], [0.3, -0.525, -0.493, 1.302, -0.289, 1.276, -0.337, 1.935, 0.5, 0.414, 0.774, -0.215, 0, -42.9, 0.0], [0.3, -0.35, -0.418, 1.291, -0.551, 1.495, 0.161, 2.254, 0.5, 0.152, 0.736, 0.183, 0, -42.9, 0.0], [0.3, -0.35, 0.373, 1.305, -0.014, 1.501, 0.565, 2.169, 0.9, -0.113, 0.602, -0.8, 3.719, -42.9, 0.0], [0.292, -0.35, -1.198, 0.382, 0.709, 1.551, 0.837, 1.984, 0.415, -0.285, 0.673, 0.601, 11.991, -42.9, 0.0], [0.3, -0.35, -1.191, 0.453, 0.566, 1.558, 0.823, 1.466, 0.36, -0.41, 1.067, 0.5, 17.463, -42.9, 0.0], [0.262, -0.35, -0.846, 0.03, 0.456, 2.575, 0.475, 0.79, -0.5, -0.445, 1.388, 0.898, 0, -42.9, 0.0]];
  /* GG-328 preview: Kyo Kusanagi-style delinquent sprint (prototype only, copy of the rig) */
  function kyoTweak(P, q, i, row, p) {
    var side = row === 1 || row === 2, back = row === 3;
    var L0 = q[0], L1 = side ? 0.62 : back ? 0.56 : 0.50; /* ~35 deg side, ~32 back, ~29 front */
    P.lean = L1; P.nodN = q[1] - (L1 - L0) - (side ? 0.04 : 0.0); /* keep the head level / facing forward */
    var TS = side ? 1.34 : 1.22; /* wider driving stride */
    ['L', 'R'].forEach(function (sd) { var g = P.leg[sd]; g.t = g.t * TS;
      if (g.t > 0.35) g.k = Math.min(2.7, g.k + (side ? 0.22 : 0.30)); /* stronger forward knee drive */
      if (g.t < -0.15) g.k = Math.min(2.75, g.k + (back ? 0.55 : side ? 0.30 : 0.25)); /* higher heel kick-up behind */
    });
    ['L', 'R'].forEach(function (sd) { var A = P.arm[sd];
      if (side) {
        if (A.a < -0.55) {
          /* rear arm: drive cleanly back past the hip/coat hem so BOTH near and far cuff + fist are unmistakably visible */
          A.a = Math.max(-1.45, Math.min(-1.22, A.a - 0.22));
          A.b = 0.14;
          A.s = 0.20;
          A.s2 = 0.06;
        } else if (A.a > 0.25) {
          /* front arm: pumped cleanly forward at chest height without clipping the cell edge */
          A.a = Math.min(0.92, A.a + 0.12);
          A.b = 1.42;
          A.s = 0.16;
          A.s2 = -0.06;
        } else {
          A.b = Math.max(1.15, Math.min(1.45, A.b));
          A.s = 0.18;
          A.s2 = 0.0;
        }
      } else {
        A.s = back ? 0.48 : 0.44;            /* elbows pumped out wide to the sides */
        if (A.a < -0.55) {
          /* back-swinging arm: keep elbow & fist outside the torso/sleeve silhouette so hand never vanishes */
          A.a = Math.max(-0.98, A.a);
          A.b = 1.02;
          A.s2 = 0.16;
        } else {
          A.b = Math.max(1.32, Math.min(1.52, A.b));
          A.s2 = 0.04;
        }
      }
    });
    var bob = Math.cos(2 * p);
    if (side) P.coat = { dz: q[13] * TAILK * 1.22, dx: 7 * Math.sin(p), fl: 22 + 8 * bob, ph: p * 2, hy: TAILHY + 6 };
    else if (back) P.coat = { dz: q[13] * TAILK * 0.9, dx: 6 * Math.sin(p), fl: 24 + 9 * bob, ph: p * 2, hy: TAILHY + 9 + 3 * bob };
    else P.coat = { dz: q[13] * TAILK * 1.05, dx: 7 * Math.sin(p), fl: 24 + 9 * bob, ph: p * 2, hy: TAILHY + 7 + 3 * bob };
    if (!side) P.px = (P.px || 0) + 1.2 * Math.sin(p);
  }
  function ryoRun(i, n, row) { var q = (root.RA_SIDE ? RFIT2 : RFIT)[i % 12], P = base(), p = i / n * PI * 2;
    P.lean = q[0]; P.nodN = q[1]; P.arm.L = { a: q[2], b: q[3], s: 0.1, s2: -0.18 }; P.arm.R = { a: q[4], b: q[5], s: 0.1, s2: -0.18 }; P.fist = { L: 1, R: 1 };
    P.leg.L = { t: q[6], k: q[7], s: 0.07, f: q[8] }; P.leg.R = { t: q[9], k: q[10], s: 0.07, f: q[11] }; P.air = q[12]; P.tilt = q[14]; P.turn = 0.04 * Math.sin(p);
    P.coat = { dz: q[13] * TAILK, dx: 5 * Math.sin(p), fl: 16 + 4 * Math.cos(2 * p), ph: p * 2, hy: TAILHY }; if (root.KYO_RUN !== false) kyoTweak(P, q, i, row, p); return P; }
  /* AOI's run, the swordsman's run: leaning well forward, the left hand clamped on the saya at her hip, the right hand on the hilt, katana sheathed
   * (ready to draw the moment she stops); the arms never move, the legs drive; saya trailing level behind, ponytail and skirt streaming back */
  var AQ = { D: 0.37, t0: 0.66, t1: -0.74, k0: 0.2, kc: 0.2, k1: 0.55, kh: 1.95, kp: 1.4, tb: 0.85, sp: 0.04 };
  function aoiRun(i, n, row) { var u = i / n, p = u * PI * 2, P = base(), m = i % (n / 2);
    P.leg.L = runLeg(u, AQ); P.leg.R = runLeg(u + 0.5, AQ);
    P.arm.L = { a: 0.2, b: 1.0, s: 0.1, ik: [-13.6, 4.4, 6.8], pole: [-0.9, -0.2, -0.8] }; P.arm.R = { a: 0.4, b: 1.0, s: 0.1, ik: [-12.6, 10.0, 10.2], pole: [0.8, -0.3, -0.6] };
    if (row === 0 || row === 3) { /* front / back: left fist low on the saya at the hip, elbow out to the side; right fist on the base of the hilt, so the hilt shows above it */
      P.arm.L = { a: 0.2, b: 1.0, s: 0.1, ik: [-19, 0.5, 3.5], pole: [-1, 0.1, -0.5] }; P.arm.R = { a: 0.4, b: 1.0, s: 0.1, ik: [-13.5, 6.4, 10.5], pole: [0.6, -1, 0.1] }; }
    P.fist = { L: 1, R: 1 }; P.grip = ['R'];
    P.lean = 0.48 + 0.02 * Math.cos(2 * p); P.nodN = -0.4; P.tilt = 0.02 * Math.sin(p); P.px = 0.5 * Math.sin(p);
    P.air = 5 * Math.sin(PI * Math.max(0, Math.min(1, (m - 2.96) / 1.04)));
    P.st = [-14, -30, -46]; P.ponyB = 1.0 + 0.18 * Math.sin(2 * p + 0.6);
    P.coat = { dz: -15, dx: 4 * Math.sin(p), fl: 6 + 3 * Math.cos(2 * p), ph: p * 2, hy: 3 }; return P; }
  function raIdle(i) { var b = [0, 1, 2, 1][i || 0], P;
    if (WHO === 'RYO') { P = base(); P.leg.L = { t: -0.06, k: 0.12, s: 0.15 }; P.leg.R = { t: 0.1, k: 0.18, s: 0.18 }; rpocket(P, 'L'); rpocket(P, 'R');
      P.lean = 0.06; P.nod = 0.02; P.tilt = -0.07; P.px = -1.6; P.breath = b * 0.7; P.coat = { dz: 0, dx: 0, fl: 1 + b * 0.3, ph: b * 0.4 }; return P; }
    P = base(); P.leg.L = { t: -0.02, k: 0.06, s: 0.05 }; P.leg.R = { t: 0.12, k: 0.12, s: 0.07 };
    P.arm.L = { a: 0.04, b: 0.82, s: 0.1, s2: -0.3 }; P.arm.R = { a: 0.04, b: 0.18, s: 0.1 }; P.lean = -0.01; P.nod = -0.05; P.breath = b * 0.6; P.pony = -0.08 + b * 0.03; P.px = -0.6;
    P.coat = { dz: 0, dx: 0, fl: 1 + b * 0.3, ph: b * 0.4 }; return P; }
  function raReady(i) { var b = [0, 1, 2, 1][i || 0], P = base();
    if (WHO === 'RYO') { /* street brawler's guard, Yusuke-style: wide base, lead fist up and out, rear fist cocked by the jaw, chin down, cocky lean */
      P.leg.L = { t: 0.44, k: 0.4, s: 0.3 }; P.leg.R = { t: -0.38, k: 0.3, s: 0.3 };
      P.arm.L = { a: 0.95, b: 0.9, s: 0.2, s2: -0.2 }; P.arm.R = { a: 0.5, b: 2.0, s: 0.26, s2: -0.45 };
      P.lean = 0.13; P.nod = 0.06; P.turn = 0; /* no head turn: the rig does not mirror turn by facing, so -0.32 showed the back of the hair over his face when facing left */ P.breath = b * 0.6; P.coat = { dz: -4, dx: 0, fl: 3, ph: 0.5 }; return P; }
    /* AOI: two-handed chudan stance, katana drawn and pointed at the foe's throat, long low stance, ponytail settled */
    P.leg.L = { t: 0.5, k: 0.42, s: 0.16 }; P.leg.R = { t: -0.42, k: 0.26, s: 0.2 };
    P.arm.R = { a: 0.95, b: 0.55, s: 0.0, s2: -0.3 }; P.arm.L = { a: 0.9, b: 0.75, s: 0.32, s2: -0.85 };
    P.lean = 0.08; P.nod = 0.02; P.breath = b * 0.5; P.pony = 0.3; P.prop = 'katana'; P.coat = { dz: -6, dx: -3, fl: 4, ph: 0.6 }; return P; }
  /* ground the pose: put the lowest sole on the floor */
  function grounded(P) { var J = joints(P.legPitch ? Object.assign({}, P, { legPitch: 0 }) : P), lo = Math.min(J.ankL[1], J.ankR[1], J.toeL[1], J.toeR[1]), kn = Math.min(J.kneeL[1], J.kneeR[1]) - 3; P.py = (P.py || 0) - (Math.min(lo - 5, kn)); return P; }
  var FACE = { front: 0, right: PI / 2, back: PI, left: -PI / 2 };
  function cellCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function props(g, J, o, P) { if (!P.prop) return; var pr = function (p) { return proj({ A: o.A, cx: o.cx, gy: o.gy, k: o.k }, p); }, k = o.k, h = pr(J.handR), w = pr(J.wrR), e = pr(J.elR);
    var ux = h[0] - w[0], uy = h[1] - w[1], L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
    g.lineCap = 'round';
    if (P.prop === 'cig' && !P.cig) { g.beginPath(); g.moveTo(h[0] - 2 * k, h[1] - 3 * k); g.lineTo(h[0] + 6 * k, h[1] - 6 * k); g.lineWidth = 2 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.3 * k; g.strokeStyle = '#f4f2ea'; g.stroke();
      g.beginPath(); g.arc(h[0] + 6.5 * k, h[1] - 6.2 * k, 1.3 * k, 0, 7); g.fillStyle = '#ff7a2a'; g.fill(); }
    if (P.prop === 'box') { var hl = pr(J.handL), bxc = (h[0] + hl[0]) / 2, byc = (h[1] + hl[1]) / 2, bw = Math.max((P.boxW || 26) * k * Math.max(0.8, Math.abs(Math.cos(o.A))), Math.abs(h[0] - hl[0]) + 4 * k), bh = (P.boxH || 18) * k;
      var bkv = Math.cos(o.A) < -0.5; /* seen from behind the box is in FRONT of him: it must not show through his back, only the edges beside the torso (drawn under what is already painted) */
      if (bkv) g.globalCompositeOperation = 'destination-over';
      g.beginPath(); g.rect(bxc - bw / 2, byc - bh * 0.62, bw, bh); fillInk(g, '#b98a52', 1.8); g.fillStyle = '#d2a56c'; g.fillRect(bxc - bw / 2 + 1, byc - bh * 0.62 + 1, bw - 2, 3 * k);
      g.fillStyle = '#8e6436'; g.fillRect(bxc - bw / 2 + 1, byc + bh * 0.38 - 4 * k, bw - 2, 3 * k); g.fillStyle = 'rgba(240,230,200,.85)'; g.fillRect(bxc - 1.6 * k, byc - bh * 0.62 + 1, 3.2 * k, bh - 2);
      [h, hl].forEach(function (q) { g.beginPath(); g.ellipse(q[0], q[1] - 1 * k, 3.4 * k, 3.0 * k, 0, 0, 7); fillInk(g, tri(COL.skin).b, 1.2); }); g.globalCompositeOperation = 'source-over'; }
    if (P.prop === 'book') { /* Mizuno's hardback, held flat against the thigh (hidden when that hand is behind him) */
      var hz = pr(J.handR)[2], lz = pr(J.handL)[2], sv = Math.abs(Math.sin(o.A));
      if (!(sv > 0.6 && hz < lz)) { g.save(); g.translate(h[0], h[1] + 2 * k); g.rotate(Math.atan2(uy, ux) - PI / 2); var bw2 = (4 + 10 * sv) * k, bh2 = 19 * k;
        g.beginPath(); g.rect(-bw2 / 2, -bh2 * 0.35, bw2, bh2); fillInk(g, '#26365e', 1.6); g.fillStyle = '#3a4c7c'; g.fillRect(-bw2 / 2 + 1, -bh2 * 0.35 + 1, Math.max(1.5 * k, bw2 * 0.25), bh2 - 2);
        if (sv > 0.6) { g.fillStyle = '#e8e2cc'; g.fillRect(bw2 / 2 - 2.2 * k, -bh2 * 0.35 + 1.5 * k, 1.6 * k, bh2 - 3 * k); }
        g.restore(); g.beginPath(); g.ellipse(h[0], h[1] - 0.5 * k, 3.3 * k, 3.0 * k, 0, 0, 7); fillInk(g, tri(COL.skin).b, 1.2); } }
    if (P.prop === 'can') { g.save(); g.translate(h[0], h[1]); g.rotate(Math.atan2(uy, ux) - PI / 2); g.beginPath(); g.rect(-3.6 * k, -4 * k, 7.2 * k, 14 * k); fillInk(g, '#d0242c', 1.4);
      g.beginPath(); g.rect(-2 * k, 10 * k, 4 * k, 3 * k); fillInk(g, '#e8e8ec', 1.2); g.restore(); }
    if (P.prop === 'knife') { var bx = h[0] + ux * 3 * k, by = h[1] + uy * 3 * k, ex = bx + ux * 15 * k, ey = by + uy * 15 * k, nx = -uy, ny = ux;
      g.beginPath(); g.moveTo(bx + nx * 2 * k, by + ny * 2 * k); g.lineTo(ex, ey); g.lineTo(bx - nx * 1.2 * k, by - ny * 1.2 * k); g.closePath(); fillInk(g, '#e4e8f0', 1.2);
      g.beginPath(); g.moveTo(bx + ux * 4 * k, by + uy * 4 * k); g.lineTo(ex - ux * 2 * k, ey - uy * 2 * k); g.lineWidth = 0.8; g.strokeStyle = '#fff'; g.stroke(); }
    if (P.prop === 'chain') { /* a bike chain from the fist: hangs back on the wind-up, whips forward on the lash */
      var f = P.chainF || 0, dir = [[-0.9, 0.6], [-0.75, -0.45], [1, 0.1], [0.5, 0.9]][f], len = [40, 36, 58, 44][f] * k, sag = [8, -6, 4, 10][f] * k, n = 13;
      var pts = []; for (var i = 0; i <= n; i++) { var t = i / n; pts.push([h[0] + dir[0] * len * t, h[1] + dir[1] * len * t + sag * Math.sin(t * PI) + (f === 2 ? 3 * k * Math.sin(t * 9) : 0)]); }
      g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.lineWidth = 5.2 * k; g.strokeStyle = INK; g.stroke();
      pts.forEach(function (p, i) { if (!i) return; g.beginPath(); g.ellipse(p[0], p[1], 3.0 * k, 1.9 * k, Math.atan2(p[1] - pts[i - 1][1], p[0] - pts[i - 1][0]), 0, 7); g.fillStyle = i % 2 ? '#c8ccd6' : '#8a8e9a'; g.fill(); });
      if (f === 2) { g.beginPath(); for (var s2 = 0; s2 < 3; s2++) { g.moveTo(h[0] + dir[0] * len * 0.3, h[1] - (6 + s2 * 5) * k); g.lineTo(h[0] + dir[0] * len * 0.9, h[1] - (4 + s2 * 5) * k); } g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); } }
  }
  function katana(g, J, o, P) { if (P.prop !== 'katana') return; var pr = function (p) { return proj({ A: o.A, cx: o.cx, gy: o.gy, k: o.k }, p); }, k = o.k;
    var hR = J.handR, hL = J.handL, mid = [(hR[0] + hL[0]) / 2, (hR[1] + hL[1]) / 2, (hR[2] + hL[2]) / 2], d = P.kdir || [0.42, 0.42, 0.8]; if (P.kmid) mid = rotX([J.pel[0] + P.kmid[0], J.pel[1] + P.kmid[1], P.kmid[2]], P.lean || 0, J.pel); /* v3.2: blade placed by P.kmid (pelvis space) and shown for P.klen only, so a blade going home sits in the saya mouth */
    var butt = pr([mid[0] - d[0] * 12, mid[1] - d[1] * 12, mid[2] - d[2] * 12]), ts = pr([mid[0] + d[0] * 8, mid[1] + d[1] * 8, mid[2] + d[2] * 8]), BL = P.klen != null ? 8 + P.klen : 92, tip = pr([mid[0] + d[0] * BL, mid[1] + d[1] * BL, mid[2] + d[2] * BL]);
    g.lineCap = 'round'; g.beginPath(); g.moveTo(ts[0], ts[1]); g.quadraticCurveTo((ts[0] + tip[0]) / 2, (ts[1] + tip[1]) / 2 - 3 * k, tip[0], tip[1]); g.lineWidth = 7 * k; g.strokeStyle = 'rgba(120,210,255,.35)'; g.stroke();
    g.lineWidth = 3.8 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2.2 * k; g.strokeStyle = '#e6eef8'; g.stroke(); g.lineWidth = 0.8 * k; g.strokeStyle = '#9ad8ff'; g.stroke();
    g.beginPath(); g.moveTo(butt[0], butt[1]); g.lineTo(ts[0], ts[1]); g.lineWidth = 5 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 3.2 * k; g.strokeStyle = '#2a2236'; g.stroke();
    g.save(); g.translate(ts[0], ts[1]); g.rotate(Math.atan2(tip[1] - ts[1], tip[0] - ts[0])); g.beginPath(); g.ellipse(0, 0, 1.8 * k, 5.4 * k, 0, 0, 7); fillInk(g, '#c9a24a', 1.2); g.restore();
    /* both fists on the hilt, drawn again over it */
    [hL, hR].forEach(function (h3) { var h = pr(h3); g.beginPath(); g.ellipse(h[0], h[1], 4.6 * k, 4.2 * k, 0, 0, 7); fillInk(g, COL.skin, 1.4); }); }
  function fistRA(g, hd, ang, k, T, sg, A) { /* a clenched fist: +y is the way the forearm points */
    var hs = (V.hand || 1.25) * 0.95; g.save(); g.translate(hd[0], hd[1]); g.rotate(ang - PI / 2); g.scale(hs, hs);
    g.beginPath(); g.moveTo(-3.9 * k, -2.4 * k); g.quadraticCurveTo(-4.8 * k, 1.2 * k, -3.3 * k, 4.2 * k); g.quadraticCurveTo(0, 5.8 * k, 3.3 * k, 4.2 * k); g.quadraticCurveTo(4.9 * k, 1.2 * k, 3.9 * k, -2.4 * k); g.closePath(); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.7; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.ellipse(1.6 * k, 0.6 * k, 2.2 * k, 3.4 * k, 0, 0, 7); g.fillStyle = T.s; g.fill();
    g.lineWidth = 1; g.strokeStyle = 'rgba(40,14,14,.75)'; g.beginPath(); [-1.9, 0, 1.9].forEach(function (x) { g.moveTo(x * k, 5.0 * k); g.lineTo(x * k, 2.4 * k); }); g.moveTo(-3.4 * k, 2.4 * k); g.lineTo(3.4 * k, 2.4 * k); g.stroke();
    g.beginPath(); g.ellipse(-sg * 0.6 * k, 0.4 * k, 3.2 * k, 1.6 * k, 0.15 * sg, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); g.restore(); }
  function gripRA(g, J, o, P) { if (!P.grip) return; var pr = function (p) { return proj({ A: o.A, cx: o.cx, gy: o.gy, k: o.k }, p); }, k = o.k, AR = V.armR, T = tri(COL.skin);
    P.grip.forEach(function (sd) { var el = pr(J['el' + sd]), wr = pr(J['wr' + sd]), hd = pr(J['hand' + sd]), ang = Math.atan2(hd[1] - wr[1], hd[0] - wr[0]);
      capsule(g, el, wr, AR[1] * k, AR[1] * 0.95 * k); fillInk(g, COL.coat, 1.8); capsule(g, [wr[0] + (el[0] - wr[0]) * 0.2, wr[1] + (el[1] - wr[1]) * 0.2], wr, AR[1] * 0.95 * k, AR[1] * 0.92 * k); fillInk(g, COL.cuff, 1.6);
      fistRA(g, hd, ang, k, T, sd === 'L' ? -1 : 1, o.A); })
    if (P.thumb && P.sts) { /* her left thumb laid on the tsuba (the draw stance, v3.2): from the top of the left fist to the guard */
      var pel = J.pel, ts3 = rotX([pel[0] + P.sts[0], pel[1] + P.sts[1], P.sts[2]], P.lean || 0, pel), tp = pr(ts3), hL = pr(J.handL), tpp = [tp[0] - 0.4 * k, tp[1] - 3.6 * k], fr0 = [hL[0] + 1.2 * k, hL[1] - 2.2 * k];
      capsule(g, fr0, tpp, 1.5 * k, 1.1 * k); fillInk(g, T.b, 1.3); } }
  var curPitch = 0; function figure(g, P, o) { curPitch = o.pitch || 0; grounded(P); if (P.air) P.py += P.air; var J = paint(g, P, o); props(g, J, o, P); katana(g, J, o, P); gripRA(g, J, o, P); return J; }
  function RAEMB(g, E, x, y, k, sq, ht) { /* back emblems, all painted: E = {t: text, v: vertical, c: colour, o: outline, disc: disc colour, fox: colour, sz: em size} */
    g.save(); g.translate(x, y); g.scale(sq, 1); var c = E.c || '#e8a83a', sz = (E.sz || 9) * k;
    if (E.disc) { var r = (E.r || 10) * k; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = E.disc; g.fill(); g.lineWidth = 1.4 * k; g.strokeStyle = 'rgba(20,18,28,.85)'; g.stroke(); }
    if (E.fox) { var f = 9 * k * (E.fs || 1); g.beginPath(); g.moveTo(-f, -f * 0.9); g.lineTo(-f * 0.45, -f * 0.25); g.lineTo(f * 0.45, -f * 0.25); g.lineTo(f, -f * 0.9); g.lineTo(f * 0.85, f * 0.1); g.lineTo(0, f * 0.95); g.lineTo(-f * 0.85, f * 0.1); g.closePath();
      g.fillStyle = E.fox; g.fill(); g.lineWidth = 1.2 * k; g.strokeStyle = 'rgba(30,14,10,.9)'; g.stroke(); g.fillStyle = 'rgba(30,14,10,.9)'; [-1, 1].forEach(function (e) { g.beginPath(); g.moveTo(e * f * 0.2, f * 0.05); g.lineTo(e * f * 0.6, -f * 0.12); g.lineTo(e * f * 0.5, f * 0.12); g.closePath(); g.fill(); });
      g.beginPath(); g.arc(0, f * 0.7, 1.3 * k, 0, 7); g.fill(); }
    if (E.t) { g.font = (E.lat ? '900 ' : 'bold ') + sz + 'px ' + (E.lat ? 'DejaVu Sans, sans-serif' : '"Noto Serif CJK JP", "Noto Sans CJK JP", serif'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      var ch = E.v ? E.t.split('') : [E.t], step = sz * 1.02, y0 = -(ch.length - 1) * step / 2;
      ch.forEach(function (s, i) { if (E.o) { g.lineWidth = 2.2 * k; g.strokeStyle = E.o; g.strokeText(s, 0, y0 + i * step); } g.fillStyle = c; g.fillText(s, 0, y0 + i * step); }); }
    g.restore(); }
  root.RAEMB = RAEMB;
  /* Alley Cat sneak (Erik t1709u): a Snake-style crouch walk. Low, bent at the knees, torso leaning in with the head up, short careful heel-to-toe
   * steps (front foot rolls heel -> toe as it plants), hands up and ready (Aoi: left hand on the scabbard by the hilt). 8 frames, same stride layout as the walk. */
  function snkPose(i, n) { var p = i / n * PI * 2, P = base(), s = Math.sin(p), c = Math.cos(p), fem = WHO === 'AOI';
    function lg(ph) { var sn = Math.sin(ph), cs = Math.cos(ph); return { t: 0.3 + 0.5 * sn, k: 0.95 + 0.45 * Math.pow(Math.max(0, cs), 1.4), s: fem ? 0.06 : 0.14, f: 0.28 * Math.max(0, sn) - 0.12 * Math.max(0, -sn) }; }
    P.leg.L = lg(p); P.leg.R = lg(p + PI);
    if (fem) { P.arm.L = { a: 0.3, b: 1.05, s: 0.12, s2: -0.4 }; P.arm.R = { a: 0.62 + 0.06 * s, b: 1.35, s: 0.16, s2: -0.3 }; P.pony = 0.25 * Math.sin(2 * p) - 0.15; }
    else { P.arm.L = { a: 0.62 - 0.07 * s, b: 1.5, s: 0.18, s2: -0.3 }; P.arm.R = { a: 0.5 + 0.07 * s, b: 1.62, s: 0.2, s2: -0.35 }; }
    P.lean = fem ? 0.36 : 0.42; P.nod = fem ? -0.26 : -0.3; P.turn = 0; P.breath = 0;
    P.coat = { dz: -3, dx: 2 * s, fl: 2 + Math.abs(c), ph: p, hy: 0 }; P.px = 0.6 * s; return P; }

  /* ---------- v6.7.28: Ryo 2f launch + 12f Kyo run, Aoi 12f 2B side walk, Aoi 2f launch + 12f Hibiki run ---------- */
  function _cp(o) { return JSON.parse(JSON.stringify(o)); }
  function _lerp(a, b, u) { return a + (b - a) * u; }
  function _lerp3(a, b, u) { return [_lerp(a[0], b[0], u), _lerp(a[1], b[1], u), _lerp(a[2], b[2], u)]; }
  function _lerpObj(a, b, u) {
    var o = {}, ks = {};
    Object.keys(a || {}).forEach(function (k) { ks[k] = 1; });
    Object.keys(b || {}).forEach(function (k) { ks[k] = 1; });
    Object.keys(ks).forEach(function (k) {
      var x = a ? a[k] : undefined, y = b ? b[k] : undefined;
      if (typeof x === 'number' && typeof y === 'number') o[k] = _lerp(x, y, u);
      else o[k] = u < 0.5 ? (x !== undefined ? x : y) : (y !== undefined ? y : x);
    });
    return o;
  }
  function _blendPose(A, B, u) {
    var P = _cp(u < 0.5 ? A : B);
    ['L', 'R'].forEach(function (sd) { P.leg[sd] = _lerpObj(A.leg[sd], B.leg[sd], u); P.arm[sd] = _lerpObj(A.arm[sd], B.arm[sd], u); });
    ['lean', 'nod', 'nodN', 'tilt', 'px', 'air', 'pony', 'ponyB'].forEach(function (k) {
      if (typeof A[k] === 'number' || typeof B[k] === 'number') P[k] = _lerp(A[k] || 0, B[k] || 0, u);
    });
    if (A.coat && B.coat) P.coat = _lerpObj(A.coat, B.coat, u);
    return P;
  }
  function ryoLaunchRun(i, n, r) {
    if (i >= 2) return ryoRun(i - 2, 12, r);
    var W = ryoWalk(2, 8, r), R0 = ryoRun(0, 12, r), P;
    if (i === 0) { P = _blendPose(W, R0, 0.38); P.lean = 0.14; delete P.pocket; P.fist = { L: 0, R: 0 }; }
    else { P = _blendPose(W, R0, 0.72); P.lean = 0.28; P.fist = { L: 1, R: 1 }; }
    if (P.nodN == null) P.nodN = -P.lean * 0.6;
    return P;
  }
  var _SAYA_2B = { she: [-13, 9, 11], sts: [-13, 5, 4], st: [-14, 3, -50] };
  var _A2B = [
    { F: { t: 0.46, k: 0.06, f: -0.18 }, B: { t: -0.40, k: 0.30, f: 0.55 }, bob: 0, sw: 1 },
    { F: { t: 0.14, k: 0.10, f: 0.0 },   B: { t: -0.36, k: 0.40, f: 1.30 }, bob: 0, sw: 0.5 },
    { F: { t: 0.00, k: 0.06, f: 0.0 },   B: { t: -0.15, k: 0.75, f: 0.80 }, bob: 0.5, sw: -0.2 },
    { F: { t: -0.15, k: 0.10, f: 0.30 }, B: { t: 0.55, k: 1.10, f: 0.20 }, bob: 1, sw: -1 }
  ];
  function _lerpLeg(a, b, u) {
    var o = {}; ['t', 'k', 'f', 's'].forEach(function (kk) { var va = a[kk] || 0, vb = b[kk] || 0; o[kk] = va + (vb - va) * u; }); return o;
  }
  function aoiWalk2B(i, n, r) {
    if (r === 0 || r === 3) {
      var Pf = aoiWalk(i, 12);
      if (r === 3) {
        /* UP (back) view: keep katana on viewer's left (= her physical left hip) */
        Pf.she = [13, 14, 13]; Pf.sts = [13, 6, 8]; Pf.st = [14, -40, -38];
        var aL = Pf.arm.L; Pf.arm.L = Pf.arm.R; Pf.arm.R = aL;
      }
      return Pf;
    }
    var f = ((i % 12) + 12) % 12, half = f >= 6, j = f % 6;
    var pos = j * 4 / 6, k0 = Math.floor(pos), u = pos - k0;
    var A = _A2B[k0 % 4], B = _A2B[(k0 + 1) % 4];
    var P = base();
    var fwd = _lerpLeg(A.F, B.F, u), swl = _lerpLeg(A.B, B.B, u);
    fwd.s = 0.03; swl.s = 0.03;
    if (!half) { P.leg.L = fwd; P.leg.R = swl; } else { P.leg.R = fwd; P.leg.L = swl; }
    var bob = A.bob + (B.bob - A.bob) * u; if (bob) P.py = -bob;
    var sw = A.sw + (B.sw - A.sw) * u;
    P.lean = 0.09; P.nodN = -0.09 * 0.8; P.tilt = 0;
    P.she = _SAYA_2B.she; P.sts = _SAYA_2B.sts; P.st = _SAYA_2B.st;
    P.arm.L = { a: 0.1, b: 0.8, s: 0.1, ik: [-14, 4, 7], pole: [-1, -0.3, -0.6] };
    P.arm.R = { a: -0.16 * sw - 0.02, b: 0.28, s: 0.12, s2: 0.02 };
    P.pony = 0.18 * sw; P.coat = { dz: -5, dx: 2 * sw, fl: 2, ph: 0 };
    P.farLegShade = 1;
    if (r === 1) { P.swordZ = 60; P.armZ = { L: 55 }; }
    return P;
  }
  var _AQ12 = { D: 0.37, t0: 0.66, t1: -0.74, k0: 0.2, kc: 0.2, k1: 0.55, kh: 1.95, kp: 1.4, tb: 0.85, sp: 0.04 };
  function _aoiBackArms(P, f) {
    /* UP (back) view: A=PI projects +x to viewer's left (her physical left hip).
       sd='R' (+x) stays at her left hip holding the saya; sd='L' (-x) pumps naturally at her right side. */
    var sw = f < 0 ? 0.3 : Math.cos(f / 12 * PI * 2);
    P.arm.R = { a: 0.2, b: 1.0, s: 0.1, ik: [19, 1.5, 3.5], pole: [1, 0.1, -0.5] };
    delete P.arm.L.ik;
    P.arm.L = { a: -0.25 - 0.45 * sw, b: 1.25 - 0.15 * sw, s: 0.22, s2: 0.06 };
  }
  function aoiHibiki(u, r) {
    var P = _cp(aoiRun(0, 8, r)), p = u * PI * 2, side = (r === 1 || r === 2);
    P.leg.L = runLeg(u, _AQ12); P.leg.R = runLeg(u + 0.5, _AQ12);
    P.lean = (side ? 0.74 : 0.64) + 0.02 * Math.cos(2 * p);
    P.nodN = -P.lean + 0.10;
    P.tilt = 0.02 * Math.sin(p);
    var sx = r === 3 ? 1 : -1; /* r===3 (UP): viewer's left = +x in back-view projection */
    P.she = [sx * 13, 8, 11]; P.sts = [sx * 13, 6, 5]; P.st = [sx * 14, 7, -52];
    if (side) {
      P.arm.L = { a: 0.2, b: 1.0, s: 0.1, ik: [-13.5, 5.0, 7.0], pole: [-0.9, -0.2, -0.8] };
      P.arm.R = { a: 0.4, b: 1.0, s: 0.1, ik: [-12.0, 8.5, 10.5], pole: [0.8, -0.3, -0.6] };
    } else {
      P.arm.L = { a: 0.2, b: 1.0, s: 0.1, ik: [-19, 1.5, 3.5], pole: [-1, 0.1, -0.5] };
      P.arm.R = { a: 0.4, b: 1.0, s: 0.1, ik: [-13.5, 7.0, 10.5], pole: [0.6, -1, 0.1] };
    }
    P.fist = { L: 1, R: 1 }; P.grip = ['R'];
    P.ponyB = 1.35 + 0.18 * Math.sin(2 * p + 0.6);
    P.coat = { dz: -18, dx: 4 * Math.sin(p), fl: 8 + 3 * Math.cos(2 * p), ph: p * 2, hy: 4 };
    if (r === 1) { P.swordZ = 60; P.armZ = { L: 55 }; }
    if (r === 3) _aoiBackArms(P, Math.round(u * 12) % 12);
    var m = (u * 12) % 6;
    P.air = 5 * Math.sin(PI * Math.max(0, Math.min(1, (m - 2.96) / 1.04)));
    return P;
  }
  function aoiHibikiLaunchRun(i, n, r) {
    if (i >= 2) return aoiHibiki((i - 2) / 12, r);
    var W = aoiWalk(2, 8), R0 = aoiHibiki(0, r), P;
    if (i === 0) { P = _blendPose(W, R0, 0.36); P.lean = 0.14; }
    else { P = _blendPose(W, R0, 0.70); P.lean = 0.30; }
    P.nodN = -P.lean * 0.7;
    var u = i === 0 ? 0.4 : 0.75, sx = r === 3 ? 1 : -1;
    P.she = [sx * 13, 9, 11]; P.sts = [sx * 13, 6, 5];
    P.st = _lerp3([sx * 14, -40, -38], [sx * 14, 7, -52], u);
    P.arm.L = _cp(R0.arm.L); P.arm.R = i === 0 ? _lerpObj(W.arm.R, R0.arm.R, 0.4) : _cp(R0.arm.R);
    if (i === 0) delete P.arm.R.ik;
    P.ponyB = i === 0 ? 0.4 : 0.9;
    if (r === 1) { P.swordZ = 60; P.armZ = { L: 55 }; }
    if (r === 3) _aoiBackArms(P, i - 2);
    return P;
  }
  root.RA = { snkPose: snkPose, ryoRun: ryoRun, ryoLaunchRun: ryoLaunchRun, aoiRun: aoiRun, aoiHibikiLaunchRun: aoiHibikiLaunchRun, ryoWalk: ryoWalk, aoiWalk: aoiWalk, aoiWalk2B: aoiWalk2B, raIdle: raIdle, raReady: raReady, use: use, VARS: VARS, paint: paint, figure: figure, joints: joints, walkPose: walkPose, idlePose: idlePose, hurtPose: hurtPose, kneelPose: kneelPose, readyPose: readyPose,
    bladePose: bladePose, bossIdle: bossIdle, bossReady: bossReady, bossStrike: bossStrike, swagPose: swagPose, snapPose: snapPose, slouchPose: slouchPose, smokePose: smokePose, shovePose: shovePose, leanPose: leanPose, sprayPose: sprayPose, FACE: FACE, cellCanvas: cellCanvas, COL: COL, S: S, base: base, pocket: pocket, grounded: grounded };
})(this);
