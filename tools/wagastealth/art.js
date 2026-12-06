  /* ---------------- the street, code-painted once to an offscreen canvas (Erik t1420u: real Tokyo back street, dense detail) ----------------
     World px (600 x 1820), drawn at PX = 1.5 for a crisp phone picture. Static only: cones, R3's lamp pool, steam and the scout's idle are small DOM layers. */
  var INK = '#17141a';
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function JPF() { try { return root.FFF_NQ && root.FFF_NQ.paint && root.FFF_NQ.paint.JPF || '"Hiragino Sans","Noto Sans JP",sans-serif'; } catch (e) { return 'sans-serif'; } }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function box(g, x, y, w, h, fill, lw, r) { rr(g, x, y, w, h, r || 0); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } }
  function line(g, pts, col, lw) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
  function glow(g, x, y, r, col, a) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(0.55, 'rgba(' + col + ',' + (a * 0.45).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
  function ell(g, x, y, rx, ry, fill) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.2832); g.fillStyle = fill; g.fill(); }
  function vtext(g, s, x, y, sz, col) { g.font = '900 ' + sz + 'px ' + JPF(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; for (var i = 0; i < s.length; i++) g.fillText(s[i], x, y + i * (sz + 1)); }
  function htext(g, s, x, y, sz, col, wt) { g.font = (wt || 900) + ' ' + sz + 'px ' + JPF(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }

  function paintGround(g, R) {
    /* wet asphalt, the whole lane; darker toward the edges, glossy streaks */
    var bg = g.createLinearGradient(0, 0, 600, 0); bg.addColorStop(0, '#2a2530'); bg.addColorStop(0.5, '#353040'); bg.addColorStop(1, '#2a2530'); g.fillStyle = bg; g.fillRect(0, 190, 600, 1630);
    for (var i = 0; i < 2600; i++) { var x = R() * 600, y = 200 + R() * 1620, c = R(); g.fillStyle = c < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.09)'; g.fillRect(x, y, 1 + R() * 2, 1); }
    /* the quay: big granite slabs */
    g.fillStyle = '#3d3844'; g.fillRect(0, 200, 600, 135);
    g.strokeStyle = 'rgba(15,12,18,0.55)'; g.lineWidth = 1.4;
    for (var yy = 200; yy < 335; yy += 34) { line(g, [0, yy, 600, yy], 'rgba(15,12,18,0.5)', 1.2); for (var xx = (yy / 34 % 2) * 30; xx < 600; xx += 60) line(g, [xx, yy, xx, yy + 34], 'rgba(15,12,18,0.45)', 1.2); }
    for (i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,240,220,0.04)'; g.fillRect(R() * 600, 200 + R() * 130, 8 + R() * 22, 2); }
    /* lane edge gutters + white edge lines + drain grates (kerb-side U-channels) */
    [143, 457].forEach(function (gx) {
      g.fillStyle = 'rgba(10,8,14,0.55)'; g.fillRect(gx - 4, 335, 8, 1485);
      for (var y = 350; y < 1810; y += 22) line(g, [gx - 13, y, gx - 13, y + 12], 'rgba(235,235,240,0.55)', 2);
    });
    for (var dy = 380; dy < 1800; dy += 128) [146, 454].forEach(function (gx, k) { if ((dy / 128 + k) % 3 === 0) return; var y = dy + k * 50; box(g, gx - 7, y, 14, 30, '#1b1820', 1.2, 1); for (var s = 0; s < 6; s++) line(g, [gx - 5, y + 3 + s * 4.6, gx + 5, y + 3 + s * 4.6], '#55505e', 1.2); });
    /* manholes */
    [[300, 560], [300, 1180], [250, 1720]].forEach(function (m) { ell(g, m[0], m[1], 22, 15, '#24202a'); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); ell(g, m[0], m[1], 17, 11, '#3a3540'); for (var a = 0; a < 6; a++) line(g, [m[0] - 15, m[1] - 8 + a * 3.2, m[0] + 15, m[1] - 8 + a * 3.2], 'rgba(20,16,24,.5)', 1); });
    /* road paint: 止まれ at the canal end, a cycle lane bicycle mark near the bottom */
    g.save(); g.globalAlpha = 0.62; htext(g, '\u6b62\u307e\u308c', 300, 498, 30, '#e8e6ea'); g.fillStyle = '#e8e6ea'; g.fillRect(170, 520, 260, 6); g.restore();
    g.save(); g.globalAlpha = 0.4; htext(g, '\u30b9\u30af\u30fc\u30eb\u30be\u30fc\u30f3', 300, 1560, 16, '#e8e6ea'); g.restore();
    /* puddles: dark glossy pools with streaks of the lamp and sign light */
    [[260, 640, 46, 14, '255,210,120'], [365, 1090, 38, 11, '255,120,130'], [210, 1390, 52, 13, '120,220,255'], [340, 1620, 40, 12, '255,210,120'], [400, 420, 34, 10, '255,210,120'], [205, 920, 30, 9, '255,170,90']].forEach(function (p) {
      ell(g, p[0], p[1], p[2], p[3], 'rgba(18,22,34,0.55)');
      var gr = g.createLinearGradient(p[0] - p[2], 0, p[0] + p[2], 0); gr.addColorStop(0, 'rgba(' + p[4] + ',0)'); gr.addColorStop(0.5, 'rgba(' + p[4] + ',0.38)'); gr.addColorStop(1, 'rgba(' + p[4] + ',0)');
      g.save(); g.beginPath(); g.ellipse(p[0], p[1], p[2], p[3], 0, 0, 6.2832); g.clip(); g.fillStyle = gr; g.fillRect(p[0] - 6, p[1] - p[3], 12, p[3] * 2); g.fillRect(p[0] - p[2], p[1] - 1, p[2] * 2, 2); g.restore();
    });
    /* long wet reflections down the lane under each sign */
    for (i = 0; i < 26; i++) { var rx = 160 + R() * 280, ry = 360 + R() * 1420; g.fillStyle = ['rgba(255,200,120,0.05)', 'rgba(255,110,140,0.05)', 'rgba(120,210,255,0.05)'][i % 3]; g.fillRect(rx, ry, 3, 40 + R() * 60); }
  }
  function paintCanal(g, R) {
    var w = g.createLinearGradient(0, 0, 0, 175); w.addColorStop(0, '#0d1626'); w.addColorStop(1, '#182a40'); g.fillStyle = w; g.fillRect(0, 0, 600, 178);
    /* the far bank: a dark row of houses with lit windows, mirrored on the water */
    g.fillStyle = '#100d16'; g.fillRect(0, 0, 600, 46);
    for (var x = 0; x < 600; x += 46 + Math.floor(R() * 18)) { var h = 18 + R() * 26; g.fillStyle = '#1a1622'; g.fillRect(x, 0, 44, h); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(x, 0, 44, h);
      for (var k = 0; k < 3; k++) if (R() < 0.6) { var wy = 6 + R() * (h - 12), wx = x + 6 + k * 12; g.fillStyle = R() < 0.7 ? '#ffd88a' : '#9fd6ff'; g.fillRect(wx, wy, 7, 5); g.fillStyle = 'rgba(255,216,138,0.10)'; g.fillRect(wx, 52 + (46 - wy), 7, 30 + R() * 40); } }
    g.fillStyle = '#2b2733'; g.fillRect(0, 44, 600, 8); line(g, [0, 52, 600, 52], INK, 2);
    for (var i = 0; i < 90; i++) { var yy = 60 + R() * 110, xx = R() * 600, ww = 10 + R() * 40; line(g, [xx, yy, xx + ww, yy], 'rgba(170,200,240,' + (0.08 + R() * 0.14).toFixed(2) + ')', 1.4); }
    /* stone embankment + railing */
    g.fillStyle = '#4a4552'; g.fillRect(0, 170, 600, 22); for (x = 0; x < 600; x += 30) { g.strokeStyle = 'rgba(15,12,18,.6)'; g.lineWidth = 1.2; g.strokeRect(x + ((x / 30) % 2) * 6, 172, 30, 9); g.strokeRect(x, 181, 30, 10); }
    line(g, [0, 192, 600, 192], INK, 2.5);
    for (x = 8; x < 600; x += 38) { box(g, x - 3, 176, 6, 26, '#6b6874', 1.4, 1); }
    line(g, [0, 179, 600, 179], '#8a8794', 3.2); line(g, [0, 179, 600, 179], INK, 1); line(g, [0, 190, 600, 190], '#77747f', 2.4);
    /* a sakura branch leaning over the water from the west bank */
    g.save(); line(g, [0, 160, 40, 140, 72, 128, 96, 110], '#3a2a2a', 5); line(g, [40, 140, 60, 158], '#3a2a2a', 3);
    for (i = 0; i < 60; i++) { var bx = 10 + R() * 100, by = 100 + R() * 70; ell(g, bx, by, 3 + R() * 3, 2.5 + R() * 2, R() < 0.5 ? 'rgba(244,182,200,0.85)' : 'rgba(255,214,226,0.8)'); }
    g.restore();
  }
  function roof(g, x, y, w, h, base, R, kind) {
    box(g, x, y, w, h, base, 2.2, 2);
    if (kind === 'tile') { for (var yy = y + 6; yy < y + h; yy += 7) line(g, [x + 2, yy, x + w - 2, yy], 'rgba(10,8,14,0.35)', 1.2); }
    else { for (var xx = x + 5; xx < x + w; xx += 9) line(g, [xx, y + 2, xx, y + h - 2], 'rgba(10,8,14,0.28)', 1.2); }
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x + 2, y + 2, w - 4, 4);
  }
  function acUnit(g, x, y, s) { s = s || 1; box(g, x, y, 26 * s, 18 * s, '#c9c6cc', 1.6, 2); g.beginPath(); g.arc(x + 9 * s, y + 9 * s, 6 * s, 0, 6.3); g.fillStyle = '#4c4852'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); for (var i = 0; i < 4; i++) line(g, [x + 17 * s, y + (4 + i * 3) * s, x + 24 * s, y + (4 + i * 3) * s], '#7a7680', 1); }
  function tank(g, x, y) { ell(g, x, y + 16, 15, 6, 'rgba(0,0,0,.35)'); box(g, x - 13, y - 10, 26, 26, '#8f9aa6', 2, 4); ell(g, x, y - 10, 13, 5, '#b4bfca'); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); }
  function plant(g, x, y, R) { box(g, x - 7, y - 2, 14, 11, ['#8a4b32', '#4a5a6a', '#6a6a60'][Math.floor(R() * 3)], 1.4, 2); for (var i = 0; i < 7; i++) ell(g, x - 7 + R() * 14, y - 4 - R() * 10, 4 + R() * 3, 3 + R() * 2, R() < 0.5 ? '#3f6e3a' : '#5a8a45'); }
  function bike(g, x, y, col) { /* a parked mamachari, side-on, nose west */
    g.lineWidth = 2; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, 9, 0, 6.3); g.stroke(); g.beginPath(); g.arc(x + 28, y, 9, 0, 6.3); g.stroke();
    line(g, [x, y, x + 12, y - 12, x + 26, y - 12, x + 28, y], col, 3); line(g, [x + 12, y - 12, x + 14, y], col, 3); line(g, [x + 24, y - 14, x + 30, y - 18], INK, 2.4);
    box(g, x - 9, y - 18, 14, 8, '#9aa0aa', 1.2, 2); /* the front basket */ line(g, [x + 22, y - 15, x + 27, y - 15], '#222', 3); }
  function vend(g, x, y, body, lit) { /* a vending machine against the wall, its face toward the lane (west) */
    glow(g, x - 14, y + 26, 64, lit, 0.32);
    box(g, x, y, 34, 50, body, 2.2, 3); box(g, x + 3, y + 4, 10, 42, '#f7f4ec', 1.2, 1);
    for (var r = 0; r < 4; r++) for (var c = 0; c < 2; c++) { box(g, x + 15 + c * 8, y + 5 + r * 8, 6, 6, ['#e84a4a', '#3d8ae8', '#f2c94c', '#55c27a'][(r + c) % 4], 0.8, 1); }
    box(g, x + 16, y + 38, 15, 8, '#1a1820', 1, 1); }
  function noren(g, x, y, h, col, txt) { /* split curtain hanging in a doorway that opens onto the lane (vertical strip) */
    box(g, x, y - 4, 10, h + 8, '#4a3020', 1.6, 2);
    for (var i = 0; i < 3; i++) { box(g, x + 8, y + i * (h / 3), 16, h / 3 - 2, col, 1.6, 1); }
    if (txt) vtext(g, txt, x + 16, y + 10, 10, '#f4ead2'); }
  function awning(g, x, y, h, cols, dir) { /* striped awning projecting from the facade into the lane */
    var w = 26; for (var i = 0; i < Math.ceil(h / 12); i++) { g.beginPath(); var yy = y + i * 12; if (dir > 0) { g.moveTo(x, yy); g.lineTo(x + w, yy + 4); g.lineTo(x + w, yy + 16); g.lineTo(x, yy + 12); } else { g.moveTo(x, yy); g.lineTo(x - w, yy + 4); g.lineTo(x - w, yy + 16); g.lineTo(x, yy + 12); } g.closePath(); g.fillStyle = cols[i % cols.length]; g.fill(); }
    g.lineWidth = 2; g.strokeStyle = INK; g.beginPath(); if (dir > 0) { g.moveTo(x, y); g.lineTo(x + w, y + 4); g.lineTo(x + w, y + h + 4); g.lineTo(x, y + h); } else { g.moveTo(x, y); g.lineTo(x - w, y + 4); g.lineTo(x - w, y + h + 4); g.lineTo(x, y + h); } g.stroke();
    g.fillStyle = 'rgba(0,0,0,.25)'; if (dir > 0) g.fillRect(x + w, y + 6, 8, h); else g.fillRect(x - w - 8, y + 6, 8, h); }
  function shutter(g, x, y, w, h) { box(g, x, y, w, h, '#7d7a84', 1.8, 1); for (var yy = y + 3; yy < y + h; yy += 4) line(g, [x + 1, yy, x + w - 1, yy], 'rgba(20,16,24,0.45)', 1); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 1, y + 1, w - 2, 3); }
  function sign(g, x, y, txt, bg, fg, lit) { if (lit) glow(g, x + 8, y + txt.length * 7, 34 + txt.length * 4, lit, 0.35); box(g, x, y, 17, txt.length * 13 + 8, bg, 1.8, 2); vtext(g, txt, x + 8.5, y + 10, 11, fg); line(g, [x + 8, y - 6, x + 8, y], '#555', 2); }
  function lantern(g, x, y, col, on) { if (on) glow(g, x, y, 30, '255,90,70', 0.35); ell(g, x, y, 7, 10, col); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); line(g, [x - 5, y - 9, x + 5, y - 9], INK, 2.5); line(g, [x - 5, y + 9, x + 5, y + 9], INK, 2.5); for (var i = -1; i <= 1; i++) line(g, [x - 6, y + i * 4, x + 6, y + i * 4], 'rgba(0,0,0,.25)', 1); }
  function crate(g, x, y, w, h, col) { box(g, x, y, w, h, col || '#9a7448', 2, 1); line(g, [x + 3, y + h / 2, x + w - 3, y + h / 2], 'rgba(40,24,12,.6)', 1.6); line(g, [x + 3, y + 3, x + w - 3, y + h - 3], 'rgba(40,24,12,.35)', 1.2); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 2, y + 2, w - 4, 3); }
  function bcrate(g, x, y, col) { /* stacked plastic beer crates */ box(g, x, y, 26, 18, col, 1.8, 2); for (var i = 1; i < 4; i++) line(g, [x + i * 6.5, y + 3, x + i * 6.5, y + 15], 'rgba(0,0,0,.35)', 1.4); line(g, [x + 2, y + 9, x + 24, y + 9], 'rgba(0,0,0,.3)', 1.2); }
  function pole(g, x, y) { /* concrete utility pole seen from above-south: a tall shaft with the transformer and the cross arm */
    ell(g, x + 6, y + 6, 12, 5, 'rgba(0,0,0,.4)'); box(g, x - 6, y - 150, 12, 154, '#8a8690', 2, 3);
    for (var i = 0; i < 6; i++) line(g, [x - 6, y - 140 + i * 24, x + 6, y - 140 + i * 24], 'rgba(0,0,0,.18)', 1);
    box(g, x - 22, y - 142, 44, 6, '#5c5862', 1.6, 1); box(g, x + 6, y - 120, 14, 22, '#9aa2ac', 1.6, 3); /* transformer */
    box(g, x - 4, y - 70, 8, 26, '#f2c94c', 1.2, 1); vtext(g, '\u7b2c\u4e00', x, y - 64, 6, INK); /* the yellow-black pole band */
    return [x - 20, y - 142, x + 20, y - 142]; }
  function wires(g, pts) { /* sagging cables pole to pole (three per span) */
    for (var i = 0; i + 1 < pts.length; i++) { var a = pts[i], b = pts[i + 1]; for (var k = 0; k < 3; k++) { var ax = a[0] + (k - 1) * 14, bx = b[0] + (k - 1) * 14, my = (a[1] + b[1]) / 2 + 26 + k * 6;
      g.beginPath(); g.moveTo(ax, a[1] + k * 2); g.quadraticCurveTo((ax + bx) / 2, my, bx, b[1] + k * 2); g.strokeStyle = 'rgba(12,10,16,0.75)'; g.lineWidth = 1.6; g.stroke(); } } }
  function lampHead(g, x, y, dir) { line(g, [x, y, x + dir * 20, y - 4], '#5c5862', 3); box(g, x + dir * 20 - 7, y - 9, 14, 7, '#2a2730', 1.4, 2); ell(g, x + dir * 20, y - 2, 6, 3, '#fff1c4'); }

  function paintWest(g, R) {
    /* west row: roofs x 0-118, facade strip 118-140, from the quay (y 335) to the bottom */
    var segs = [[335, 560, '#3b3f55', 'tile'], [560, 770, '#4a3b45', 'tin'], [840, 990, '#383a4a', 'tile'], [990, 1062, '#4a4240', 'tin'], [1062, 1205, '#3e3448', 'tile'], [1275, 1345, '#463d4a', 'tin'], [1345, 1640, '#3a3448', 'tile'], [1640, 1820, '#4a4048', 'tin']];
    segs.forEach(function (s) { roof(g, 0, s[0], 118, s[1] - s[0], s[2], R, s[3]); g.fillStyle = '#5a5262'; g.fillRect(118, s[0], 22, s[1] - s[0]); line(g, [118, s[0], 118, s[1]], INK, 2); line(g, [140, s[0], 140, s[1]], INK, 2.4); });
    /* roof clutter */
    acUnit(g, 18, 360); acUnit(g, 60, 372); tank(g, 40, 470); acUnit(g, 20, 600, 0.9); line(g, [30, 640, 30, 760, 100, 760], '#6a6672', 3); acUnit(g, 70, 690);
    tank(g, 70, 900); acUnit(g, 16, 870); acUnit(g, 22, 1100); acUnit(g, 74, 1150, 0.9); acUnit(g, 30, 1290); tank(g, 40, 1420); acUnit(g, 70, 1530); acUnit(g, 20, 1690); acUnit(g, 64, 1740, 0.9);
    for (var i = 0; i < 6; i++) { var y = 400 + i * 230; line(g, [100, y, 100, y + 60], '#77727e', 3); line(g, [100, y + 60, 118, y + 60], '#77727e', 3); } /* drain pipes */
    /* W1: tobacco + liquor shop, shuttered, its sign still lit */
    shutter(g, 120, 360, 18, 150); sign(g, 141, 372, '\u305f\u3070\u3053', '#c8283a', '#fff4d0', '255,90,90');
    vend(g, 106, 512, '#3a5fae', '120,200,255');
    /* W2: the snack bar with the tin roof; a steam vent pocket below it (the back lane) */
    awning(g, 140, 580, 80, ['#2f7a5a', '#e6e0cc'], 1); sign(g, 144, 672, '\u30b9\u30ca\u30c3\u30af', '#28203a', '#f2a6d8', '230,120,220');
    box(g, 100, 770, 40, 70, '#221d28', 0); line(g, [100, 770, 140, 770], INK, 2); line(g, [100, 840, 140, 840], INK, 2); /* back lane mouth */
    for (i = 0; i < 4; i++) bcrate(g, 102, 780 + i * 14, ['#2a6ab0', '#c8323a'][i % 2]);
    /* W3: closed izakaya, red lantern (unlit), wooden lattice */
    box(g, 120, 860, 20, 110, '#6a4a32', 1.6, 1); for (var yy = 866; yy < 966; yy += 8) line(g, [121, yy, 139, yy], 'rgba(30,18,10,.6)', 1.4);
    lantern(g, 150, 880, '#8a2a2a', false); lantern(g, 150, 940, '#8a2a2a', false);
    /* the lamp switch box on the wall, wire running up to the lookout's lamp across the lane */
    box(g, 122, 1028, 16, 20, '#c9b36a', 1.6, 2); box(g, 126, 1032, 8, 12, '#3a3540', 1, 1);
    g.beginPath(); g.moveTo(130, 1028); g.lineTo(130, 990); g.quadraticCurveTo(300, 1010, 455, 885); g.strokeStyle = 'rgba(20,16,24,.85)'; g.lineWidth = 1.6; g.stroke();
    /* W4: the crate pocket (empties out of the greengrocer) */
    crate(g, 160, 992, 26, 20, '#8a6a3e'); crate(g, 186, 996, 26, 18, '#9a7448'); crate(g, 168, 976, 28, 18, '#a37c4d'); bcrate(g, 192, 980, '#2f8a4a');
    /* W5: the noren doorway (the udon-ya), a recess the player can duck into */
    box(g, 100, 1205, 40, 70, '#2a1f1a', 0); glow(g, 128, 1240, 50, '255,190,110', 0.4); line(g, [100, 1205, 140, 1205], INK, 2); line(g, [100, 1275, 140, 1275], INK, 2);
    noren(g, 128, 1210, 60, '#20344e', '\u3046\u3069\u3093');
    plant(g, 150, 1196, R); plant(g, 150, 1290, R);
    /* W6: the mochi shop (甘味処), open front: display case, shopkeeper's step */
    glow(g, 160, 1500, 110, '255,200,130', 0.42);
    box(g, 118, 1360, 22, 270, '#d9c7a4', 1.8, 1);
    awning(g, 140, 1366, 120, ['#c84a5a', '#f4ead2'], 1); awning(g, 140, 1520, 100, ['#c84a5a', '#f4ead2'], 1);
    box(g, 120, 1440, 20, 44, '#f4ead2', 1.4, 2); for (i = 0; i < 4; i++) ell(g, 130, 1448 + i * 10, 5, 4, ['#f2c4cf', '#9ec27a', '#fff', '#e8a0b8'][i]);
    sign(g, 96, 1392, '\u7518\u5473\u51e6', '#f4ead2', '#8e3b52', '255,220,170'); htext(g, '\u3082\u3061', 129, 1500, 10, '#8e3b52');
    plant(g, 152, 1630, R); bike(g, 150, 1680, '#c0c4cc'); bike(g, 150, 1720, '#c8323a'); bike(g, 150, 1760, '#2a6ab0');
  }
  function paintEast(g, R) {
    var segs = [[335, 640, '#3e3a50', 'tile'], [900, 1120, '#463a42', 'tin'], [1120, 1345, '#3a3a4c', 'tile'], [1345, 1640, '#45404c', 'tin'], [1640, 1820, '#3c3648', 'tile']];
    segs.forEach(function (s) { roof(g, 482, s[0], 118, s[1] - s[0], s[2], R, s[3]); g.fillStyle = '#5a5262'; g.fillRect(460, s[0], 22, s[1] - s[0]); line(g, [482, s[0], 482, s[1]], INK, 2); line(g, [460, s[0], 460, s[1]], INK, 2.4); });
    acUnit(g, 520, 360); acUnit(g, 560, 420, 0.9); tank(g, 540, 560); acUnit(g, 500, 950); tank(g, 560, 1040); acUnit(g, 510, 1180); acUnit(g, 556, 1240, 0.9); acUnit(g, 520, 1420); tank(g, 556, 1560); acUnit(g, 506, 1700);
    /* E1: the garage block by the quay (shutter, an AC on the wall, bikes) */
    shutter(g, 462, 420, 18, 130); acUnit(g, 440, 370, 0.7); sign(g, 443, 560, '\u30d0\u30a4\u30af', '#1f2a3a', '#ffcf6a', '255,200,110');
    /* E2: the loading yard (open, fenced at the back): pallets, a stack of crates, the mechanic's bike */
    g.fillStyle = '#2e2a34'; g.fillRect(460, 640, 140, 260); for (var x = 466; x < 600; x += 24) line(g, [x, 640, x, 900], 'rgba(255,255,255,.04)', 1);
    line(g, [460, 640, 600, 640], INK, 2.4); line(g, [460, 900, 600, 900], INK, 2.4);
    for (var y = 646; y < 896; y += 10) line(g, [588, y, 598, y + 6], '#6a6672', 1.4); line(g, [586, 640, 586, 900], '#8a8690', 2.4); /* chain-link fence */
    crate(g, 540, 660, 36, 28); crate(g, 546, 636, 30, 26, '#a37c4d'); for (var p = 0; p < 2; p++) { box(g, 500 + p * 44, 840, 40, 30, '#7a5e3a', 1.6, 1); for (var q = 0; q < 4; q++) line(g, [500 + p * 44, 846 + q * 7, 540 + p * 44, 846 + q * 7], 'rgba(30,18,10,.55)', 1.4); }
    box(g, 556, 720, 22, 32, '#3a6aa0', 1.6, 2); htext(g, 'OIL', 567, 736, 7, '#fff'); /* oil drum */
    for (var t = 0; t < 6; t++) box(g, 500 + t * 9, 800, 7, 4, '#888', 0.8, 1); /* a spread of tools */
    /* E3: coin laundry (closed, lit window) + closed shop */
    box(g, 462, 930, 18, 120, '#a8d6e8', 1.6, 1); glow(g, 450, 990, 70, '170,220,255', 0.3); vtext(g, '\u30b3\u30a4\u30f3', 471, 950, 9, '#1f3a5a');
    shutter(g, 462, 1140, 18, 180); sign(g, 443, 1150, '\u8cea', '#3a2a5a', '#f4ead2', '');
    /* E4: two vending machines (the hide), one blue, one red */
    vend(g, 463, 1348, '#c8323a', '255,140,140'); vend(g, 463, 1392, '#2a6ab0', '140,200,255');
    /* E5: a closed bar */
    awning(g, 460, 1470, 60, ['#3a3a3a', '#d8b04a'], -1);
    sign(g, 443, 1590, '\u5c45\u9152\u5c4b', '#f4ead2', '#b8332a', '255,220,170');
    plant(g, 450, 1660, R); plant(g, 450, 1680, R); bike(g, 422, 1760, '#55c27a');
  }
  function paintProps(g, R) {
    /* the van at the canal end (a white kei van, nose north) */
    ell(g, 232, 446, 44, 10, 'rgba(0,0,0,.45)'); box(g, 196, 356, 72, 90, '#e4e2e6', 2.4, 10); box(g, 202, 362, 60, 26, '#2b3546', 1.6, 6); g.fillStyle = 'rgba(170,200,255,.25)'; g.fillRect(206, 366, 22, 6);
    line(g, [200, 400, 264, 400], 'rgba(0,0,0,.25)', 1.4); htext(g, '\u5c0f\u6797\u7523\u696d', 232, 418, 9, '#3a5fae'); box(g, 192, 372, 6, 12, '#222', 1, 2); box(g, 266, 372, 6, 12, '#222', 1, 2); box(g, 192, 420, 6, 12, '#222', 1, 2); box(g, 266, 420, 6, 12, '#222', 1, 2);
    /* the yatai cart (the first hide), lantern hanging from its eave */
    ell(g, 404, 1634, 32, 7, 'rgba(0,0,0,.4)'); box(g, 375, 1594, 58, 36, '#8a5a34', 2.2, 3); box(g, 371, 1586, 66, 10, '#c84a3a', 2, 2); box(g, 380, 1600, 48, 10, '#f4ead2', 1.2, 1); htext(g, '\u304a\u3067\u3093', 404, 1605, 8, '#b8332a');
    g.beginPath(); g.arc(381, 1630, 7, 0, 6.3); g.fillStyle = '#2a2420'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.arc(427, 1630, 7, 0, 6.3); g.fill(); g.stroke(); lantern(g, 437, 1590, '#e05040', true);
    /* the lookout's crate (R3 stands on it) */
    crate(g, 306, 846, 48, 32, '#9a7448'); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(308, 848, 44, 10);
    /* the steam vent (a ventilation grate at the back-lane mouth) */
    box(g, 180, 792, 32, 20, '#1d1a22', 1.8, 2); for (var i = 0; i < 5; i++) line(g, [183, 795 + i * 3.4, 209, 795 + i * 3.4], '#5a5662', 1.2);
    /* the quay: a bollard row, a bench, a vending machine by the canal stair */
    [[60, 214], [140, 214], [380, 214], [520, 214]].forEach(function (b) { ell(g, b[0], b[1] + 6, 8, 3, 'rgba(0,0,0,.4)'); box(g, b[0] - 6, b[1] - 10, 12, 16, '#5a5662', 1.6, 4); });
    box(g, 40, 290, 60, 12, '#7a5a3a', 1.6, 2); line(g, [46, 302, 46, 310], INK, 2); line(g, [94, 302, 94, 310], INK, 2);
    /* the R3 lamp mast (on the east wall) and the street lamps on the poles */
    lampHead(g, 460, 884, -1);
  }
  function paintLight(g) {
    /* warm lamp pools (static ones; the lookout's lamp is its own layer so the switch can kill it) */
    g.save(); g.globalCompositeOperation = 'lighter';
    LAMPS.forEach(function (L) { if (L.id === 'r3') return; glow(g, L.x, L.y, L.r * 1.15, L.c || '255,200,120', 0.26); });
    g.restore();
    /* a cold blue night grade over everything, lighter in the middle of the lane */
    var v = g.createLinearGradient(0, 0, 600, 0); v.addColorStop(0, 'rgba(10,8,30,0.30)'); v.addColorStop(0.3, 'rgba(10,8,30,0.06)'); v.addColorStop(0.7, 'rgba(10,8,30,0.06)'); v.addColorStop(1, 'rgba(10,8,30,0.30)'); g.fillStyle = v; g.fillRect(0, 0, 600, RH);
  }
  function paintStreet(T) { /* T = the taking route's banner art (route.attacker.banner), or null for the night street */
    var c = document.createElement('canvas'); c.width = Math.round(RW * PXK); c.height = Math.round(RH * PXK); var g = c.getContext('2d'); g.scale(PXK, PXK); var R = rng(1812);
    paintCanal(g, R); paintGround(g, R); paintWest(g, R); paintEast(g, R); paintProps(g, R);
    var P = [pole(g, 150, 470), pole(g, 452, 720), pole(g, 150, 1110), pole(g, 452, 1345), pole(g, 150, 1662)];
    [[150, 470], [452, 720], [150, 1110], [452, 1345], [150, 1662]].forEach(function (p, i) { lampHead(g, p[0], p[1] - 100, i % 2 ? -1 : 1); });
    wires(g, P.map(function (p) { return [(p[0] + p[2]) / 2, p[1]]; }));
    /* drop lines from the poles into the buildings */
    P.forEach(function (p, i) { var x = (p[0] + p[2]) / 2, side = x < 300 ? 0 : 600; g.beginPath(); g.moveTo(x, p[1]); g.quadraticCurveTo((x + side) / 2, p[1] + 30, side === 0 ? 60 : 540, p[1] + 60); g.strokeStyle = 'rgba(12,10,16,.7)'; g.lineWidth = 1.3; g.stroke(); });
    paintLight(g);
    if (T) paintRed(g, T);
    return c;
  }
  var CLOTH = WS.CLOTH = [[150, 380], [150, 600], [150, 880], [150, 1380], [448, 960], [448, 1150], [448, 1480]], LSTR = WS.LSTR = [520, 1010, 1440];
  function paintRed(g, T) { /* after a takeover: the taking route's cloth on every door, a string of its lanterns across the lane, its toll slips on the shop fronts (all colours from T) */
    CLOTH.forEach(function (p, i) { var x = p[0], y = p[1], dir = x < 300 ? 1 : -1;
      g.beginPath(); g.moveTo(x - (dir > 0 ? 10 : -10), y); g.lineTo(x + dir * 18, y + 6); g.lineTo(x + dir * 16, y + 44); g.lineTo(x + dir * 6, y + 36); g.lineTo(x - (dir > 0 ? 10 : -10), y + 44); g.closePath(); g.fillStyle = T.cloth; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      htext(g, T.glyph, x + dir * 6, y + 20, 11, '#fff2f2'); box(g, x + (dir > 0 ? -16 : 6), y + 50, 10, 14, T.slip, 1.2, 1); });
    LSTR.forEach(function (y) { g.beginPath(); g.moveTo(140, y); g.quadraticCurveTo(300, y + 40, 460, y); g.strokeStyle = 'rgba(20,10,10,.8)'; g.lineWidth = 1.5; g.stroke(); for (var t = 0.1; t < 1; t += 0.12) { var x = 140 + 320 * t, yy = y + 40 * 2 * t * (1 - t) * 1.0 + 4; glow(g, x, yy + 6, 20, T.lan, 0.25); ell(g, x, yy + 6, 5, 7, T.lanFill); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); } });
  }
  /* the wave items (cloth, then each lantern), world px boxes for the sequenced takeover overlays */
  function waveItems() { var L = []; CLOTH.forEach(function (p) { var dir = p[0] < 300 ? 1 : -1; L.push([p[0] + (dir > 0 ? -18 : -26), p[1] - 6, 44, 76]); });
    LSTR.forEach(function (y) { for (var t = 0.1; t < 1; t += 0.12) { var x = 140 + 320 * t, yy = y + 80 * t * (1 - t) + 4; L.push([x - 16, yy - 12, 32, 36]); } }); return L; }
