/* tools/gwtower/rig/gw_rig.js: fork of tools/jinroute/rig/boss.js + the Gray Wardens Tower staff (HAND, CHAN, PORT, TSUGE). Original header:
 * tools/bossredraw/boss.js: the three Chapter 2 bosses of this release, painted from scratch by code:
 * "Nails" Kuroda (mb2_arcade), Street Punk Tetsu (chinpira1 / j6_tetsu) and "High-Score" Jin (mb2_game / j6_jin).
 * Forked from tools/punksredraw/punks.js (itself Flip's 2.5D cel rig from tools/flipredraw/flip.js): 3D joints turned to the facing and
 * projected, depth-sorted capsules and coat panels, ink outlines, flat 3-tone cel fills (base / +28% light / x0.62 shade, the FFF_YK rule).
 * No source bitmaps, nothing generated. Baked once by bake.py; the game never runs this file. */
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
  var VARS = {
    NAILS: { S: { hipY: 90, hipX: 12.5, thigh: 46, shin: 43, foot: 19, torso: 62, shX: 31, uarm: 29, farm: 27, neck: 4, headR: 21 },
      COL: { coat: '#e8dcb8', coatIn: '#b8a67a', trim: '#cbbd94', shirt: '#d9a03a', spot: '#6a3a10', pants: '#e2d6b2', shoe: '#5a3420', sole: '#2a1a12',
        skin: '#e0a882', hair: '#1e1a1c', hairD: '#3a3236', cuff: '#cbbd94', belt: '#3a2a1c', mouth: '#7a3a34', brow: '#1a1416' },
      coat: { len: 24, cut: 9, rT: 32, rM: 28, rB: 33, fl: 0.25, zT: 15, zM: 17, zB: 18, lining: 0, kanji: 0, gap: 0.1, back: 'vent' }, chest: 'leopard', chain: 1, lapel: 1,
      hair: 'perm', pk: 1, shades: 'rect', band: 0, legR: [15.5, 13.5, 9], armR: [11.5, 10], nails: 1, collar: 4.6 },
    TETSU: { S: { hipY: 89, hipX: 12.5, thigh: 46, shin: 43, foot: 19, torso: 60, shX: 33, uarm: 28, farm: 27, neck: 6, headR: 21 },
      COL: { coat: '#cc3a2c', coatIn: '#8a2018', trim: '#cc3a2c', shirt: '#f2efe6', spot: '#f2c23a', pants: '#e6dfcc', shoe: '#b07a42', sole: '#5a3a1a',
        skin: '#d9a075', hair: '#2a1c16', hairD: '#4a3428', cuff: '#cc3a2c', belt: '#3a2618', mouth: '#6a2e26', brow: '#1e1410' },
      coat: { len: 20, cut: 3, rT: 32, rM: 30, rB: 35, fl: 0.9, zT: 14, zM: 15, zB: 17, lining: 0, kanji: 0, gap: 0.2, pat: 'floral', back: 'floral' }, chest: 'tee', chain: 1,
      hair: 'curly', pk: 1, shades: 0, band: 0, legR: [15.5, 13.5, 9], armR: [11.5, 10.5], sleeve: 'short', stubble: 1, goatee: 1, scar: 1, collar: 4 },
    JIN: { S: { hipY: 94, hipX: 12, thigh: 49, shin: 46, foot: 19, torso: 60, shX: 31, uarm: 30, farm: 28, neck: 6, headR: 20.5 },
      COL: { coat: '#8ed422', coatIn: '#3a5a10', trim: '#1c1c22', shirt: '#24222a', spot: '#4a2a12', pants: '#1e1e26', shoe: '#2a2a30', sole: '#9ae03a',
        skin: '#e8b892', hair: '#16141c', hairD: '#3a3846', cuff: '#1c1c22', belt: '#121218', mouth: '#7a3a34', brow: '#16141c', tip: '#a6ec2a' },
      coat: { len: 4, rT: 31, rM: 29, rB: 28, fl: 0.3, zT: 13, zM: 14, zB: 15, lining: 0, kanji: 0, zip: 1, gap: 0.12, rib: 1, back: 'hood' }, chest: 'tee', chain: 0,
      hair: 'shag', pk: 1, shades: 0, band: 0, legR: [13.5, 12, 8.5], armR: [11.5, 10.5], phones: 1, collar: 3.6 },
    /* jinroute (Jin's crew route): CHIP the runner (amber bomber, Jin's colour), OGATA the card-room door (huge, shaved, pinstripe), KANZAKI (Jin's numbers man: red jacket, maroon slick) */
    CHIP: { S: { hipY: 88, hipX: 11.5, thigh: 45, shin: 42, foot: 18, torso: 57, shX: 28, uarm: 27, farm: 26, neck: 5, headR: 20 },
      COL: { coat: '#d89a2a', coatIn: '#7a4a10', trim: '#1c1a1e', shirt: '#1e1c22', spot: '#4a2a12', pants: '#2a2c3a', shoe: '#e8e2d6', sole: '#2a2a30',
        skin: '#d8a27a', hair: '#2a1e18', hairD: '#4a3628', cuff: '#1c1a1e', belt: '#121218', mouth: '#7a3a34', brow: '#1e1410' },
      coat: { len: 4, rT: 29, rM: 27, rB: 27, fl: 0.3, zT: 13, zM: 14, zB: 15, lining: 0, kanji: 0, zip: 1, gap: 0.14, rib: 1, back: 'vent' }, chest: 'tee', chain: 1,
      hair: 'shag', cap: '#1a1a20', pk: 1, shades: 0, band: 0, legR: [13, 11.5, 8], armR: [10.5, 9.5], collar: 3.4 },
    OGATA: { S: { hipY: 94, hipX: 14, thigh: 48, shin: 45, foot: 21, torso: 66, shX: 37, uarm: 31, farm: 29, neck: 7, headR: 21 },
      COL: { coat: '#24222c', coatIn: '#14121a', trim: '#3a3846', shirt: '#6a1a22', spot: '#3a0e12', pants: '#24222c', shoe: '#14121a', sole: '#0a0a0e',
        skin: '#c98e66', hair: '#5a4434', hairD: '#6a5040', cuff: '#24222c', belt: '#0e0e12', mouth: '#6a2e26', brow: '#2a1c14' },
      coat: { len: 22, cut: 8, rT: 38, rM: 35, rB: 37, fl: 0.2, zT: 17, zM: 19, zB: 20, lining: 0, kanji: 0, gap: 0.1, back: 'vent' }, chest: 'tee', chain: 0, lapel: 1,
      hair: 'bald', pk: 0, shades: 0, band: 0, legR: [17, 15, 10], armR: [13, 11.5], scar: 1, collar: 5 },
    KANZAKI: { S: { hipY: 91, hipX: 12, thigh: 47, shin: 44, foot: 19, torso: 60, shX: 30, uarm: 29, farm: 27, neck: 6, headR: 20.5 },
      COL: { coat: '#8e1e26', coatIn: '#4a0e14', trim: '#6e161c', shirt: '#16141a', spot: '#0e0c10', pants: '#1a1820', shoe: '#2a1a14', sole: '#0e0a08',
        skin: '#dca67e', hair: '#5a1622', hairD: '#7a2430', cuff: '#8e1e26', belt: '#121216', mouth: '#7a3a34', brow: '#3a1018' },
      coat: { len: 18, cut: 8, rT: 31, rM: 28, rB: 30, fl: 0.25, zT: 14, zM: 16, zB: 17, lining: 0, kanji: 0, gap: 0.1, back: 'vent' }, chest: 'tee', chain: 0, lapel: 1,
      hair: 'pomp', specs: 1, pk: 1, shades: 0, band: 0, legR: [14, 12.5, 8.5], armR: [11, 10], collar: 4 },

    /* gwtower: the Tower staff. Long calf-length gray coats, stand collars, a plain black (untinted) disc at the collar: blanks, the staff want nothing.
     * HAND the grunt (tight black punch perm, hands in his coat pockets), CHAN the channeler (lean, shaved head, palms together),
     * PORT the porter (huge, shaved head, stubble, arms folded), TSUGE the Keeper (Porter frame, loose iron-gray curls, round specs, scar, the only one with a tie) */
    HAND: { S: { hipY: 90, hipX: 12, thigh: 46, shin: 43, foot: 19, torso: 60, shX: 30, uarm: 28, farm: 27, neck: 5, headR: 20 },
      COL: { coat: '#8a8d96', coatIn: '#4a4c56', trim: '#6e717a', shirt: '#26282e', spot: '#1a1a1e', pants: '#2e3038', shoe: '#18181c', sole: '#0a0a0e',
        skin: '#d8a27c', hair: '#1c1a1c', hairD: '#34303a', cuff: '#7a7d86', belt: '#121216', mouth: '#7a3a34', brow: '#1a1416' },
      coat: { len: 64, cut: 4, rT: 30, rM: 29, rB: 34, fl: 0.35, zT: 14, zM: 16, zB: 19, lining: 0, kanji: 0, gap: 0.1, back: 'vent' }, chest: 'tee', chain: 0,
      hair: 'perm', pk: 0, shades: 0, band: 0, legR: [14, 12.5, 8.5], armR: [11, 10], collar: 5, disc: '#18181e' },
    CHAN: { S: { hipY: 93, hipX: 11.5, thigh: 48, shin: 45, foot: 18, torso: 60, shX: 28, uarm: 29, farm: 27, neck: 6, headR: 19.5 },
      COL: { coat: '#9a9ca4', coatIn: '#55575f', trim: '#7c7e86', shirt: '#33353c', spot: '#1a1a1e', pants: '#34363e', shoe: '#1c1c20', sole: '#0a0a0e',
        skin: '#e2b08e', hair: '#3a3438', hairD: '#4a4448', cuff: '#85878f', belt: '#121216', mouth: '#7a4a44', brow: '#2a2226' },
      coat: { len: 70, cut: 3, rT: 28, rM: 27, rB: 33, fl: 0.4, zT: 13, zM: 15, zB: 18, lining: 0, kanji: 0, gap: 0.08, back: 'vent' }, chest: 'tee', chain: 0,
      hair: 'bald', pk: 0, shades: 0, band: 0, legR: [13, 11.5, 8], armR: [10, 9], collar: 5.4, disc: '#18181e', discRing: '#c8ccd8' },
    PORT: { S: { hipY: 93, hipX: 14, thigh: 47, shin: 45, foot: 21, torso: 66, shX: 37, uarm: 31, farm: 29, neck: 7, headR: 21 },
      COL: { coat: '#7c7f88', coatIn: '#44464e', trim: '#62656e', shirt: '#2a2c32', spot: '#1a1a1e', pants: '#2a2c34', shoe: '#16161a', sole: '#0a0a0e',
        skin: '#c99068', hair: '#221c1a', hairD: '#3a302c', cuff: '#6e717a', belt: '#0e0e12', mouth: '#6a2e26', brow: '#1e1410' },
      coat: { len: 62, cut: 6, rT: 38, rM: 36, rB: 40, fl: 0.25, zT: 17, zM: 19, zB: 21, lining: 0, kanji: 0, gap: 0.1, back: 'vent' }, chest: 'tee', chain: 0,
      hair: 'bald', pk: 0, shades: 0, band: 0, legR: [17, 15, 10], armR: [13, 11.5], collar: 5.6, disc: '#18181e', stubble: 1 },
    TSUGE: { S: { hipY: 92, hipX: 13.5, thigh: 47, shin: 44, foot: 20, torso: 64, shX: 34, uarm: 30, farm: 28, neck: 6, headR: 20.5 },
      COL: { coat: '#4e5058', coatIn: '#2e3036', trim: '#44464e', shirt: '#e2e0da', spot: '#2a2c34', pants: '#24262c', shoe: '#1a1410', sole: '#0a0806',
        skin: '#c89070', hair: '#4a4c52', hairD: '#6a6c72', cuff: '#5e616a', belt: '#0e0e12', mouth: '#6a2e26', brow: '#6a6c72' },
      coat: { len: 66, cut: 6, rT: 35, rM: 33, rB: 38, fl: 0.25, zT: 16, zM: 18, zB: 20, lining: 0, kanji: 0, gap: 0.12, back: 'vent' }, chest: 'tee', chain: 0, lapel: 1,
      hair: 'curly', specs: 1, pk: 0, shades: 0, band: 0, legR: [16, 14, 9.5], armR: [12.5, 11], collar: 5.4, disc: '#18181e', scar: 1, tie: '#2a2c34' },
  };
  var V = VARS.NAILS, COL = {}, S = {}, WHO = 'NAILS';
  function use(id) { V = VARS[id]; WHO = id; Object.keys(COL).forEach(function (k) { delete COL[k]; }); Object.assign(COL, V.COL); Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, V.S); return V; }
  use('NAILS');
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
    var J = joints(P), ctx = { A: o.A, cx: o.cx, gy: o.gy, k: o.k || 1 }, pr = function (p) { return proj(ctx, p); }, k = ctx.k;
    var parts = [], CV = V.coat, LR = V.legR, AR = V.armR;
    function add(z, fn) { parts.push({ z: z, fn: fn }); }
    var fz = Math.cos(o.A);
    /* legs: wide bontan (baggy thigh, pegged ankle), shoes */
    ['L', 'R'].forEach(function (sd) {
      var hip = pr(J['hip' + sd]), kn = pr(J['knee' + sd]), an = pr(J['ank' + sd]), to = pr(J['toe' + sd]);
      add(-5 + ((hip[2] + kn[2] + an[2]) / 3) * 0.1, function () {
        limbChain(g, [hip, kn, an], [LR[0] * k, LR[1] * k, LR[2] * k], COL.pants);
        g.beginPath(); g.moveTo((hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2 + 3); g.lineTo((kn[0] + an[0]) / 2, (kn[1] + an[1]) / 2); g.lineWidth = 1; g.strokeStyle = 'rgba(10,8,20,.5)'; g.stroke();
        var ht = [an[0], an[1] + 3 * k];
        capsule(g, ht, [to[0], to[1] + 3 * k], 6.2 * k, 5.6 * k); fillInk(g, COL.shoe, 1.8);
        g.beginPath(); g.moveTo(ht[0] - 4 * k, ht[1] + 4 * k); g.lineTo(to[0] + 4 * k * Math.sign(to[0] - ht[0] || 1), to[1] + 4 * k); g.lineWidth = 2; g.strokeStyle = COL.sole; g.stroke();
      });
    });
    /* the seat of the bontan: one rounded waist-to-hip block that joins both thighs (no two-tube look at the hips) */
    (function () { var pts = [], pel = J.pel, hw = S.hipX + LR[0] * 0.95;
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
        if (!inside && CV.pat === 'floral') { g.save(); path(); g.clip(); floral(g, Math.min(a[0], d[0]) - 6, Math.min(a[1], b[1]) - 4, Math.abs(b[0] - a[0]) + Math.abs(c[0] - d[0]) + 12, Math.max(c[1], d[1]) - Math.min(a[1], b[1]) + 8, k, 17 + q * 7, 2); g.restore(); }
        if (inside && CV.lining === 'leopard') { g.save(); path(); g.clip(); leopard(g, Math.min(a[0], d[0]) - 4, Math.min(a[1], b[1]), Math.abs(b[0] - a[0]) + Math.abs(c[0] - d[0]) + 12, Math.max(c[1], d[1]) - Math.min(a[1], b[1]) + 4, k * 0.9, 31 + q, 7, 0.7); g.restore(); }
        var edge = CV.zip ? '#d6d6de' : COL.trim;
        if (q === 0 || q === N - 1) { var e0 = q === 0 ? a : b, e1 = q === 0 ? m1 : m2, e2 = q === 0 ? d : c; g.beginPath(); g.moveTo(e0[0], e0[1]); g.quadraticCurveTo(e1[0], e1[1], e2[0], e2[1]); g.lineWidth = 3.2 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.5 * k; g.strokeStyle = edge; g.stroke(); }
        if (!inside) { g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.lineWidth = 2 * k; g.strokeStyle = INK; g.stroke();
          if (CV.len > 20) { g.beginPath(); g.moveTo(c[0], c[1] - 2.5 * k); g.lineTo(d[0], d[1] - 2.5 * k); g.lineWidth = 1.4 * k; g.strokeStyle = COL.trim; g.stroke(); }
          else if (CV.rib) { g.beginPath(); g.moveTo(c[0], c[1] - 3.2 * k); g.lineTo(d[0], d[1] - 3.2 * k); g.lineWidth = 6 * k; g.strokeStyle = COL.trim; g.stroke(); }
          else { g.beginPath(); g.moveTo(c[0], c[1] - 3 * k); g.lineTo(d[0], d[1] - 3 * k); g.lineWidth = 3.2 * k; g.strokeStyle = tri(COL.coat).s; g.stroke(); } }
        if (!inside && CV.kanji && (q === 1 || q === N - 2) && front > 0.2) glyphTen(g, (m1[0] + m2[0] + c[0] + d[0]) / 4, (m1[1] + c[1]) / 2 + 4 * k, 4.6 * k, front);
        if (!inside && CV.zip && (q === 1 || q === N - 2) && front > 0.3) { /* leather jacket: chest pocket zip + a seam */ g.beginPath(); g.moveTo(a[0] * 0.5 + d[0] * 0.5, a[1] * 0.6 + d[1] * 0.4); g.lineTo(m1[0] * 0.4 + m2[0] * 0.6, m1[1] - 2 * k); g.lineWidth = 1.4 * k; g.strokeStyle = '#c8c8d2'; g.stroke(); }
        if (!inside && front > 0.1) { g.beginPath(); g.moveTo((m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2 - 6 * k); g.lineTo((c[0] + d[0]) / 2 + 1, (c[1] + d[1]) / 2 - 4 * k); g.lineWidth = 1.2 * k; g.strokeStyle = (q % 2) ? 'rgba(20,10,30,.4)' : 'rgba(255,255,255,.28)'; g.stroke(); }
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
    })();
    /* torso under the coat (reads through the open front) */
    var nk = pr(J.neck), pl = pr(J.pel), shL = pr(J.shL), shR = pr(J.shR);
    add(Math.min(shL[2], shR[2]) * 0.2 + (fz > 0 ? 3 : -40), function () {
      var w = 16 * k * Math.max(0.55, Math.abs(fz)), cx = (shL[0] + shR[0]) / 2;
      var shp = [[cx - w, nk[1] + 4 * k], [cx + w, nk[1] + 4 * k], [pl[0] + w * 0.85, pl[1] + 2 * k], [pl[0] - w * 0.85, pl[1] + 2 * k]];
      poly(g, shp); g.fillStyle = V.chest === 'sarashi' ? tri(COL.skin).b : COL.shirt; g.fill();
      if (V.chest === 'sarashi') { /* bare chest at the top, the white belly wrap below */
        var y0 = nk[1] + (pl[1] - nk[1]) * 0.42; g.save(); poly(g, shp); g.clip(); g.fillStyle = COL.shirt; g.fillRect(cx - w * 1.4, y0, w * 2.8, pl[1] - y0 + 4 * k);
        for (var b = 1; b < 4; b++) { var yy = y0 + (pl[1] - y0) * b / 4; g.beginPath(); g.moveTo(cx - w * 1.3, yy); g.lineTo(cx + w * 1.3, yy - 1.2 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(120,110,100,.7)'; g.stroke(); }
        g.beginPath(); g.moveTo(cx - w * 1.3, y0); g.lineTo(cx + w * 1.3, y0); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(cx, nk[1] + 9 * k); g.lineTo(cx, y0 - 2 * k); g.lineWidth = 1; g.strokeStyle = tri(COL.skin).s; g.stroke(); g.restore(); }
      else if (V.chest === 'leopard') { g.save(); poly(g, shp); g.clip(); leopard(g, cx - w, nk[1], w * 2, pl[1] - nk[1] + 4, k, 11); g.restore(); }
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
      var z = (sh[2] + el[2] + wr[2]) / 3 + 22;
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
        else { limbChain(g, [sh, el, wr], [AR[0] * k, AR[1] * k, AR[1] * 0.95 * k], COL.coat);
          capsule(g, [wr[0] + (el[0] - wr[0]) * (CV.rib ? 0.22 : 0.16), wr[1] + (el[1] - wr[1]) * (CV.rib ? 0.22 : 0.16)], wr, AR[1] * 0.95 * k, AR[1] * 0.92 * k); fillInk(g, COL.cuff, 1.6); }
        if (P.pocket && P.pocket[sd]) return; /* hand in the pocket: the sleeve ends at the hip */
        var T = tri(COL.skin), ang = Math.atan2(hd[1] - wr[1], hd[0] - wr[0]);
        g.save(); g.translate(hd[0], hd[1]); g.rotate(ang - PI / 2);
        g.scale(1.25, 1.25); g.beginPath(); g.ellipse(0, 0, 4.4 * k, 5.2 * k, 0, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.ellipse(1.4 * k, 1 * k, 2.3 * k, 3.2 * k, 0, 0, 7); g.fillStyle = T.s; g.fill();
        g.beginPath(); g.moveTo(-3.4 * k, 2.3 * k); g.lineTo(3.2 * k, 2.3 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(60,20,20,.7)'; g.stroke();
        g.beginPath(); g.ellipse(-3.4 * k, -1 * k, 1.6 * k, 2.7 * k, 0.4, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke();
        if (V.nails) { [-2.6, -0.9, 0.9, 2.6].forEach(function (nx) { g.beginPath(); g.moveTo(nx * k - 0.9 * k, 4.2 * k); g.lineTo(nx * k * 1.1, 7.6 * k); g.lineTo(nx * k + 0.9 * k, 4.2 * k); g.closePath(); g.fillStyle = '#f2c23a'; g.fill(); g.lineWidth = 0.8; g.strokeStyle = '#6a4a08'; g.stroke(); });
          g.beginPath(); g.arc(-1.6 * k, 0.6 * k, 1.3 * k, 0, 7); g.fillStyle = '#f2c94a'; g.fill(); }
        g.restore();
      });
    });
    /* collar: tall stand collar on the coats, a leather lapel collar on the jacket */
    add(-8 + (fz < 0 ? 50 : 0), function () { var cx = (shL[0] + shR[0]) / 2, cw = 11 * k * Math.abs(fz) + 4 * k, ch = V.collar || (CV.zip ? 3.4 : 4.4);
      capsule(g, [cx - cw, nk[1] + 3 * k], [cx + cw, nk[1] + 3 * k], ch * k, ch * k); fillInk(g, fz < 0 ? tri(COL.coat).b : tri(COL.coat).s, 1.6); });
    if (V.disc && fz > 0.05) add(60, function () { var cx = (shL[0] + shR[0]) / 2, side = Math.sin(o.A), dx = (-7 * Math.abs(fz) + 4 * side) * k, dy = nk[1] + 13 * k, r = 3.6 * k * Math.max(0.5, Math.abs(fz));
      if (V.tie) { g.beginPath(); g.moveTo(cx - 2.2 * k + side * 5 * k, nk[1] + 5 * k); g.lineTo(cx + 2.2 * k + side * 5 * k, nk[1] + 5 * k); g.lineTo(cx + 3 * k + side * 5 * k, nk[1] + 30 * k); g.lineTo(cx + side * 5 * k, nk[1] + 34 * k); g.lineTo(cx - 3 * k + side * 5 * k, nk[1] + 30 * k); g.closePath(); fillInk(g, V.tie, 1.2); }
      g.beginPath(); g.ellipse(cx + dx, dy, r, 3.6 * k, 0, 0, 7); fillInk(g, V.disc, 1.4);
      g.beginPath(); g.ellipse(cx + dx - r * 0.3, dy - 1.2 * k, r * 0.35, 1.1 * k, -0.4, 0, 7); g.fillStyle = V.discRing ? 'rgba(200,204,216,.55)' : 'rgba(255,255,255,.22)'; g.fill(); });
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
  function shag(g, R, HW, fz, sx, fwd, k) { /* Jin: shaggy black hair, a heavy fringe falling over the eyes, side locks to the jaw, lime tips */
    var H = tri(COL.hair), back = -fwd, sp = [];
    function spike(x0, y0, x1, y1, w) { sp.push([x0, y0, x1, y1, w]); }
    if (fz > -0.25) {
      for (var i = 0; i < 6; i++) { var t = (i - 2.5) / 2.5, bx = t * HW * 0.85 + fwd * R * 0.35; spike(bx, -R * 0.75, bx + (fwd * 0.4 + t * 0.15) * R * 0.5 + (i % 2 ? 1 : -1) * R * 0.06, -R * (i === 4 ? 0.14 : 0.3 + 0.1 * (i % 3)), R * 0.3); }
      if (fz > 0.35 || fwd < 0.3) spike(-HW * 0.92, -R * 0.5, -HW * 1.02 - R * 0.05, R * 0.55, R * 0.32);
      if (fz > 0.35 || fwd > -0.3) spike(HW * 0.92, -R * 0.5, HW * 1.02 + R * 0.05, R * 0.55, R * 0.32);
      if (Math.abs(sx) > 0.3) { spike(back * HW * 0.7, -R * 0.4, back * HW * 1.35, R * 0.35, R * 0.45); spike(back * HW * 0.6, R * 0.0, back * HW * 1.1, R * 0.85, R * 0.4); }
    } else { for (var j = 0; j < 6; j++) { var u = (j - 2.5) / 2.5; spike(u * HW * 0.8, R * 0.1, u * HW * 0.95 + (j % 2 ? 1 : -1) * R * 0.08, R * 0.95, R * 0.34); } }
    for (var c = 0; c < 7; c++) { var v = (c - 3) / 3; spike(v * HW * 0.75 - fwd * R * 0.2, -R * 0.85, v * HW * 1.05 - fwd * R * 0.5 + back * R * 0.1, -R * 1.42 + Math.abs(v) * R * 0.35, R * 0.34); }
    function tpath(s2, sc) { var dx = s2[2] - s2[0], dy = s2[3] - s2[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * s2[4], ny = dx / L * s2[4];
      g.beginPath(); g.moveTo(s2[0] + nx, s2[1] + ny); g.lineTo(s2[0] + dx * (1 - sc), s2[1] + dy * (1 - sc)); g.lineTo(s2[2], s2[3]); g.lineTo(s2[0] - nx, s2[1] - ny); g.closePath(); }
    /* the mass */
    var top = fz > -0.25 ? -R * 2.0 : R * 0.4;
    g.beginPath(); g.ellipse(-fwd * R * 0.05, -R * 0.42, HW * 1.04, R * 0.82, 0, PI, 0); g.lineTo(HW * 1.04, top * 0.2); g.lineTo(-HW * 1.04, top * 0.2); g.closePath(); g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke();
    sp.forEach(function (s2) { tpath(s2, 0); g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); });
    g.beginPath(); g.ellipse(-fwd * R * 0.05, -R * 0.42, HW * 1.04, R * 0.82, 0, PI, 0); g.lineTo(HW * 1.04, top * 0.2); g.lineTo(-HW * 1.04, top * 0.2); g.closePath(); g.fillStyle = H.b; g.fill();
    if (fz <= -0.25) { g.beginPath(); g.ellipse(0, 0, HW * 1.0, R * 1.02, 0, 0, 7); g.fill(); }
    sp.forEach(function (s2) { tpath(s2, 0); g.fillStyle = H.b; g.fill(); });
    sp.forEach(function (s2) { var dx = s2[2] - s2[0], dy = s2[3] - s2[1]; g.save(); tpath(s2, 0); g.clip(); g.beginPath(); g.arc(s2[2], s2[3], Math.hypot(dx, dy) * 0.32, 0, 7); g.fillStyle = COL.tip; g.fill(); g.restore(); });
    g.lineWidth = 1; g.strokeStyle = COL.hairD; for (var hl = -2; hl <= 2; hl++) { g.beginPath(); g.moveTo(hl * R * 0.3 + fwd * R * 0.2, -R * 1.05); g.quadraticCurveTo(hl * R * 0.34 + fwd * R * 0.3, -R * 0.6, hl * R * 0.4 + fwd * R * 0.4, -R * 0.3); g.stroke(); }
    g.beginPath(); g.moveTo(-HW * 0.5 + fwd * R * 0.3, -R * 0.95); g.quadraticCurveTo(fwd * R * 0.3, -R * 1.15, HW * 0.4 + fwd * R * 0.3, -R * 0.98); g.lineWidth = 1.4; g.strokeStyle = 'rgba(160,240,90,.45)'; g.stroke();
  }
  function head(g, hd, nk, A, k, tilt, P) {
    var fz = Math.cos(A), sx = Math.sin(A), R = S.headR * k, x = hd[0], y = hd[1];
    var T = tri(COL.skin), H = tri(COL.hair), HW = R * (0.88 + 0.1 * Math.abs(sx));
    capsule(g, [nk[0], nk[1] + 2 * k], [x, y + R * 0.6], 5 * k, 5 * k); fillInk(g, T.s, 1.6);
    g.save(); g.translate(x, y); g.rotate(tilt || 0);
    if (fz < 0.2 && V.hair === 'pomp') { g.beginPath(); g.ellipse(-sx * 2 * k, -2 * k, R * 1.02, R * 1.05, 0, 0, 7); fillInk(g, H.s, 1.8); }
    g.beginPath(); g.ellipse(0, 0, R * (0.86 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); fillInk(g, T.b, 2);
    g.save(); g.beginPath(); g.ellipse(0, 0, R * (0.86 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); g.clip();
    g.beginPath(); g.ellipse(R * 0.75 + sx * 3 * k, R * 0.2, R * 0.55, R * 1.2, 0, 0, 7); g.fillStyle = T.s; g.fill(); g.restore();
    var fx = sx * R * 0.55, sq = Math.max(0.3, Math.abs(fz)), ex = 5.4 * k * sq;
    if (fz > -0.25) {
      [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return;
        var cx = fx + e * ex, cy = -1 * k;
        g.beginPath(); g.moveTo(cx - 3.6 * k * sq * e * -1, cy - 4.4 * k + (P && P.mouth === 'pain' ? -1 * k : 0)); g.lineTo(cx + 3.4 * k * sq * e, cy - 3.0 * k - (e > 0 ? 0.6 : 0) * k); g.lineWidth = (V.browW || 2.2) * k; g.strokeStyle = COL.brow; g.stroke();
        g.beginPath(); g.ellipse(cx, cy, 2.8 * k * sq, (P && P.mouth === 'pain' ? 0.9 : 1.8) * k, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.arc(cx + sx * 0.9 * k, cy + 0.2 * k, 1.4 * k, 0, 7); g.fillStyle = '#2a1a10'; g.fill();
        g.beginPath(); g.moveTo(cx - 2.8 * k * sq, cy - 1.6 * k); g.lineTo(cx + 2.8 * k * sq, cy - 1.9 * k); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); });
      if (V.specs) [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return; var cx = fx + e * ex; /* thin rimless glasses: pale lens, fine metal rim, bridge and arm */
        g.beginPath(); g.ellipse(cx, -0.5 * k, 4.6 * k * sq, 3.6 * k, 0, 0, 7); g.fillStyle = 'rgba(210,225,240,.28)'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#8a8f9a'; g.stroke();
        g.beginPath(); g.moveTo(cx - 2.4 * k * sq, -2.4 * k); g.lineTo(cx - 0.8 * k * sq, -2.8 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke();
        if (fz < 0.5) { g.beginPath(); g.moveTo(cx + e * 4.6 * k * sq, -1 * k); g.lineTo(cx + e * 4.6 * k * sq + Math.sign(sx) * -8 * k, -0.4 * k); g.lineWidth = 1; g.strokeStyle = '#8a8f9a'; g.stroke(); } });
      if (V.specs && fz > 0.35) { g.beginPath(); g.moveTo(fx - ex + 4.6 * k * sq, -1.2 * k); g.lineTo(fx + ex - 4.6 * k * sq, -1.2 * k); g.lineWidth = 1; g.strokeStyle = '#8a8f9a'; g.stroke(); }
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
      var mo = P && P.mouth || 'sneer';
      g.beginPath(); if (mo === 'pain') { g.ellipse(fx, 8.6 * k, 2.6 * k * sq, 1.8 * k, 0, 0, 7); g.fillStyle = COL.mouth; g.fill(); }
      else if (mo === 'shout') { g.ellipse(fx, 8.6 * k, 3 * k * sq, 2.4 * k, 0, 0, 7); g.fillStyle = COL.mouth; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); }
      else { g.moveTo(fx - 3.2 * k * sq, 7.6 * k); g.quadraticCurveTo(fx - 0.5 * k, 9 * k, fx + 3 * k * sq, 8.6 * k); g.lineWidth = 1.5; g.strokeStyle = COL.mouth; g.stroke(); g.beginPath(); g.moveTo(fx + 3 * k * sq, 8.6 * k); g.lineTo(fx + 3.8 * k * sq, 7.4 * k); g.stroke(); }
      if (P && P.cig) { /* a cigarette at the lips */ g.beginPath(); g.moveTo(fx + 1.5 * k * sq, 8.4 * k); g.lineTo(fx + 1.5 * k * sq + 7 * k * (sx >= 0 ? 1 : -1) * Math.max(0.5, Math.abs(sx)), 9.6 * k); g.lineWidth = 1.8 * k; g.strokeStyle = '#f4f2ea'; g.stroke(); }
      if (Math.abs(sx) > 0.3) { g.beginPath(); g.ellipse(-sx * R * 0.55, 1 * k, 2.3 * k, 3.4 * k, 0, 0, 7); fillInk(g, T.b, 1.3); }
    } else if (V.hair === 'pomp') { g.beginPath(); g.ellipse(0, -1 * k, R * 0.9, R * 0.95, 0, 0, 7); fillInk(g, H.b, 1.8); }
    var fwd = sx, back = -fwd;
    if (V.hair === 'shag') shag(g, R, HW, fz, sx, fwd, k);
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
    } else if (V.hair === 'bald') { /* shaved head: bare scalp with a soft highlight and a faint stubble shadow at the temples */
      if (fz > -0.25) { g.beginPath(); g.ellipse(-fwd * R * 0.25, -R * 0.62, R * 0.42, R * 0.2, -0.3, 0, 7); g.fillStyle = 'rgba(255,238,210,.22)'; g.fill(); g.beginPath(); g.ellipse(0, -R * 0.1, HW * 1.0, R * 1.0, 0, PI * 1.08, PI * 1.92); g.lineWidth = R * 0.12; g.strokeStyle = 'rgba(40,24,18,.18)'; g.stroke(); }
      else { g.beginPath(); g.ellipse(0, -R * 0.1, HW * 0.9, R * 0.9, 0, 0, 7); g.fillStyle = 'rgba(255,238,210,.10)'; g.fill(); }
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
      g.beginPath(); g.moveTo(-bw, b0 + 2 * k); g.quadraticCurveTo(0, b0 - (fz > 0 ? -2 : 2) * k, bw, b0 + 2 * k); g.lineTo(bw, b1 + 2 * k); g.quadraticCurveTo(0, b1 - (fz > 0 ? -2 : 2) * k, -bw, b1 + 2 * k); g.closePath(); fillInk(g, '#f4f2ec', 1.6);
      if (fz > 0.1) { g.beginPath(); g.ellipse(fx, (b0 + b1) / 2 + 2 * k, 2.8 * k * sq, 2.8 * k, 0, 0, 7); g.fillStyle = '#d0242c'; g.fill(); }
      if (fz < 0.6) { var kx = fz < -0.25 ? 0 : back * HW * 0.95, ky = (b0 + b1) / 2 + 2 * k, dir = fz < -0.25 ? 1 : back || 1;
        [[0.5, 1], [-0.3, 1.25]].forEach(function (t) { g.beginPath(); g.moveTo(kx, ky - 2 * k); g.quadraticCurveTo(kx + dir * 7 * k, ky + 3 * k + t[0] * 4 * k, kx + dir * (5 + t[0] * 6) * k, ky + 13 * k * t[1]); g.lineTo(kx + dir * (1 + t[0] * 6) * k, ky + 12 * k * t[1]); g.quadraticCurveTo(kx + dir * 2 * k, ky + 4 * k, kx - dir * 1 * k, ky + 1 * k); g.closePath(); fillInk(g, '#ecebe4', 1.3); });
        g.beginPath(); g.arc(kx, ky, 2.6 * k, 0, 7); fillInk(g, '#f4f2ec', 1.3); }
    }
    if (V.cap) { /* backwards ball cap: black crown over the top of the head, the brim pointing behind (Chip) */
      var CC = V.cap, CD = 'rgba(255,255,255,.14)';
      if (fz > -0.25) { g.beginPath(); g.ellipse(0, -R * 0.3, HW * 1.04, R * 0.92, 0, PI, 0); g.closePath(); fillInk(g, CC, 2);
        g.beginPath(); g.moveTo(-HW * 1.02, -R * 0.3); g.lineTo(HW * 1.02, -R * 0.3); g.lineWidth = R * 0.22; g.strokeStyle = CC; g.stroke(); g.lineWidth = 1.2; g.strokeStyle = INK; g.beginPath(); g.moveTo(-HW * 1.04, -R * 0.2); g.lineTo(HW * 1.04, -R * 0.2); g.stroke();
        g.beginPath(); g.moveTo(0, -R * 1.22); g.quadraticCurveTo(fwd * R * 0.25, -R * 0.7, fwd * R * 0.15, -R * 0.3); g.lineWidth = 1; g.strokeStyle = CD; g.stroke();
        g.beginPath(); g.arc(0, -R * 1.2, R * 0.1, 0, 7); g.fillStyle = CD; g.fill();
        if (Math.abs(sx) > 0.3) { var bx = back * R * 1.0; g.beginPath(); g.moveTo(back * HW * 0.9, -R * 0.45); g.quadraticCurveTo(back * R * 1.9, -R * 0.55, back * R * 1.85, -R * 0.12); g.quadraticCurveTo(back * R * 1.3, R * 0.02, back * HW * 0.85, -R * 0.15); g.closePath(); fillInk(g, CC, 1.8); }
      } else { g.beginPath(); g.ellipse(0, -R * 0.15, HW * 1.04, R * 1.0, 0, PI, 0); g.closePath(); fillInk(g, CC, 2);
        g.fillStyle = CD; g.fillRect(-HW * 0.55, -R * 0.12, HW * 1.1, R * 0.16); g.lineWidth = 1; g.strokeStyle = INK; g.strokeRect(-HW * 0.55, -R * 0.12, HW * 1.1, R * 0.16); }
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
    if (WHO === 'HAND') { /* cold and tidy: both hands in the coat pockets, feet square, chin level */
      P = idlePose(i); pocket(P, 'L'); pocket(P, 'R'); P.leg.L = { t: -0.03, k: 0.08, s: 0.14 }; P.leg.R = { t: 0.03, k: 0.08, s: 0.14 }; P.nod = 0.02; P.breath = b * 0.5; return P; }
    if (WHO === 'CHAN') { /* palms pressed together at the chest, head bowed a little, murmuring */
      P = base(); P.leg.L = { t: -0.02, k: 0.06, s: 0.08 }; P.leg.R = { t: 0.02, k: 0.06, s: 0.08 };
      P.arm.L = { a: 0.55, b: 1.75, s: -0.1, s2: -0.62 }; P.arm.R = { a: 0.55, b: 1.75, s: -0.1, s2: -0.62 }; P.nod = 0.16 + b * 0.02; P.breath = b * 0.6; P.coat = { dz: 0, dx: 0, fl: 1 + b * 0.3, ph: b * 0.4 }; return P; }
    if (WHO === 'PORT') { /* arms folded high across the chest, weight back, a wall */
      P = base(); P.leg.L = { t: -0.06, k: 0.08, s: 0.2 }; P.leg.R = { t: 0.06, k: 0.08, s: 0.2 };
      P.arm.L = { a: 0.75, b: 1.85, s: 0.05, s2: -0.95 }; P.arm.R = { a: 0.85, b: 1.75, s: 0.05, s2: -0.9 }; P.lean = -0.03; P.nod = -0.04; P.breath = b * 0.7; return P; }
    if (WHO === 'TSUGE') { /* the Keeper: hands folded low in front over the key, specs catching the light */
      P = base(); P.leg.L = { t: -0.04, k: 0.08, s: 0.16 }; P.leg.R = { t: 0.04, k: 0.08, s: 0.16 };
      P.arm.L = { a: 0.32, b: 0.62, s: 0.0, s2: -0.72 }; P.arm.R = { a: 0.3, b: 0.66, s: 0.0, s2: -0.74 }; P.nod = 0.05; P.breath = b * 0.6; return P; }
    /* JIN: hands in the jacket pockets, a bored bounce on his toes, head cocked */
    P = idlePose(i); P.leg.L = { t: -0.04, k: 0.12 + b * 0.04, s: 0.12 }; P.leg.R = { t: 0.06, k: 0.14 + b * 0.04, s: 0.14 }; P.tilt = 0.1; P.nod = 0.02; P.px = -1; P.py = -b * 0.6; return P; }
  function bossReady(i) { var b = [0, 1, 2, 1][i || 0], P = base();
    if (WHO === 'NAILS') { /* low and wide, both hands open with the gold nails out, ready to rake */
      P.leg.L = { t: 0.48, k: 0.55, s: 0.34 }; P.leg.R = { t: -0.36, k: 0.4, s: 0.32 };
      P.arm.L = { a: 1.05, b: 0.85, s: 0.34, s2: -0.1, w: 0.7 }; P.arm.R = { a: 0.55, b: 1.25, s: 0.3, s2: -0.2, w: 0.7 };
      P.lean = 0.2; P.nod = -0.02; P.breath = b * 0.6; P.coat = { dz: -3, dx: 0, fl: 2, ph: 0.5 }; return P; }
    if (WHO === 'CHAN') { /* the chant: one palm out flat, the other at the collar disc */
      P.leg.L = { t: 0.34, k: 0.26, s: 0.24 }; P.leg.R = { t: -0.3, k: 0.2, s: 0.24 }; P.arm.L = { a: 1.35, b: 0.25, s: 0.1, s2: -0.1, w: 0.6 }; P.arm.R = { a: 0.6, b: 1.8, s: -0.05, s2: -0.6 };
      P.lean = 0.06; P.nod = 0.1; P.breath = b * 0.6; P.coat = { dz: -2, dx: 0, fl: 2, ph: 0.5 }; return P; }
    if (WHO === 'TETSU' || WHO === 'PORT' || WHO === 'TSUGE') { /* a brawler's guard: fists high, chin down, shoulders rolled */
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
  /* ground the pose: put the lowest sole on the floor */
  function grounded(P) { var J = joints(P), lo = Math.min(J.ankL[1], J.ankR[1], J.toeL[1], J.toeR[1]), kn = Math.min(J.kneeL[1], J.kneeR[1]) - 3; P.py = (P.py || 0) - (Math.min(lo - 5, kn)); return P; }
  var FACE = { front: 0, right: PI / 2, back: PI, left: -PI / 2 };
  function cellCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function props(g, J, o, P) { if (!P.prop) return; var pr = function (p) { return proj({ A: o.A, cx: o.cx, gy: o.gy, k: o.k }, p); }, k = o.k, h = pr(J.handR), w = pr(J.wrR), e = pr(J.elR);
    var ux = h[0] - w[0], uy = h[1] - w[1], L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
    g.lineCap = 'round';
    if (P.prop === 'cig' && !P.cig) { g.beginPath(); g.moveTo(h[0] - 2 * k, h[1] - 3 * k); g.lineTo(h[0] + 6 * k, h[1] - 6 * k); g.lineWidth = 2 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.3 * k; g.strokeStyle = '#f4f2ea'; g.stroke();
      g.beginPath(); g.arc(h[0] + 6.5 * k, h[1] - 6.2 * k, 1.3 * k, 0, 7); g.fillStyle = '#ff7a2a'; g.fill(); }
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
  function figure(g, P, o) { grounded(P); var J = paint(g, P, o); props(g, J, o, P); return J; }
  root.BOSS = { use: use, VARS: VARS, paint: paint, figure: figure, joints: joints, walkPose: walkPose, idlePose: idlePose, hurtPose: hurtPose, kneelPose: kneelPose, readyPose: readyPose,
    bladePose: bladePose, bossIdle: bossIdle, bossReady: bossReady, bossStrike: bossStrike, swagPose: swagPose, snapPose: snapPose, slouchPose: slouchPose, smokePose: smokePose, shovePose: shovePose, leanPose: leanPose, sprayPose: sprayPose, FACE: FACE, cellCanvas: cellCanvas, COL: COL, S: S };
})(this);
