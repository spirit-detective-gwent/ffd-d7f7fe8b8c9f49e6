  /* ---------------- the Tower room painters (code-drawn, once per entry, one canvas kept: the current room) ----------------
   * Same ink + flat cel kit as the strip interiors (FFF_S2P.p6H). Every room: a wall band (T px), a floor, dark side walls with door gaps,
   * a south lip, and the building's crack: a hairline in the lobby that widens floor by floor (static paint; no loops). */
  var PH = (root.FFF_S2P && root.FFF_S2P.p6H) || null;
  var INK = '#1a1220';
  function hb(g, x, y, w, h, f, lw, r) { if (PH) return PH.box(g, x, y, w, h, f, lw, r); g.fillStyle = f; g.fillRect(x, y, w, h); }
  function he(g, x, y, rx, ry, f, lw) { if (PH) return PH.ell(g, x, y, rx, ry, f, lw); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = f; g.fill(); }
  function ht(g, s, x, y, px, col, wt, al) { if (PH) return PH.tx(g, s, x, y, px, col, wt, al); g.font = (wt || 900) + ' ' + px + 'px sans-serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
  function glow(g, x, y, r, col) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  function rnd(seed) { var v = seed >>> 0 || 1; return function () { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; }
  function marble(g, x, y, w, h, c1, c2, s, seed) { var R = rnd(seed || 3); for (var j = y, b = 0; j < y + h; j += s, b++) for (var i = x, a = 0; i < x + w; i += s, a++) {
      g.fillStyle = (a + b) % 2 ? c1 : c2; g.fillRect(i, j, Math.min(s, x + w - i), Math.min(s, y + h - j));
      g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1.2; g.beginPath(); var vx = i + R() * s; g.moveTo(vx, j); g.bezierCurveTo(vx + 14, j + s * 0.3, vx - 10, j + s * 0.6, vx + R() * 20 - 10, Math.min(y + h, j + s)); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1.5; for (var yy = y; yy <= y + h; yy += s) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); } for (var xx = x; xx <= x + w; xx += s) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); } }
  function concrete(g, x, y, w, h, c, seed) { g.fillStyle = c; g.fillRect(x, y, w, h); var R = rnd(seed || 9); for (var i = 0; i < w * h / 2600; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.04 + R() * 0.06) + ')'; g.fillRect(x + R() * w, y + R() * h, 2 + R() * 5, 2 + R() * 3); }
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (var xx = x + 160; xx < x + w; xx += 160) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); } for (var yy = y + 160; yy < y + h; yy += 160) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); } }
  function planks(g, x, y, w, h, c1, c2, bh) { for (var j = y, n = 0; j < y + h; j += bh, n++) { g.fillStyle = n % 2 ? c1 : c2; g.fillRect(x, j, w, Math.min(bh, y + h - j)); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, j + bh - 2, w, 2); for (var i = x + ((n * 97) % 220); i < x + w; i += 220) g.fillRect(i, j, 2, bh); } }
  function carpet(g, x, y, w, h, c1, c2) { g.fillStyle = c1; g.fillRect(x, y, w, h); g.fillStyle = c2; for (var j = y + 20; j < y + h; j += 40) for (var i = x + ((j / 40) % 2 ? 20 : 0); i < x + w; i += 40) { g.beginPath(); g.moveTo(i, j - 6); g.lineTo(i + 6, j); g.lineTo(i, j + 6); g.lineTo(i - 6, j); g.closePath(); g.fill(); } }
  /* the wall band: panels + skirting; doors are cut into it by the room's door list */
  function wallBand(g, w, T, c1, c2, panel) { g.fillStyle = c1; g.fillRect(90, 0, w - 180, T); for (var x = 90; x < w - 90; x += (panel || 120)) { g.fillStyle = c2; g.fillRect(x, 30, 4, T - 50); }
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(90, 0, w - 180, 26); g.fillStyle = '#16131a'; g.fillRect(90, T - 18, w - 180, 18); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(90, T - 18, w - 180, 2); }
  function sideWalls(g, w, h, T, D) { g.fillStyle = '#17141c'; g.fillRect(0, 0, 90, h); g.fillRect(w - 90, 0, 90, h); g.fillRect(90, h - 50, w - 180, 50);
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(86, T, 4, h - T - 50); g.fillRect(w - 90, T, 4, h - T - 50);
    (D || []).forEach(function (d) { var p = d.p;
      if (d.side === 'W' || d.side === 'E') { var x0 = d.side === 'W' ? 0 : w - 90; g.fillStyle = '#2a2430'; g.fillRect(x0, p - 70, 90, 140); g.fillStyle = 'rgba(255,220,160,.10)'; g.fillRect(x0, p - 70, 90, 140);
        g.fillStyle = '#0e0c12'; g.fillRect(d.side === 'W' ? 0 : w - 18, p - 70, 18, 140); hb(g, x0 + (d.side === 'W' ? 70 : 0), p - 74, 20, 148, '#3a3240', 3, 2); if (d.lab) ht(g, d.lab, d.side === 'W' ? 45 : w - 45, p - 88, 10, '#d8d2c4', 900); }
      else if (d.side === 'S') { g.fillStyle = 'rgba(255,220,160,.10)'; g.fillRect(p - 60, h - 50, 120, 50); g.fillStyle = '#2a2430'; g.fillRect(p - 60, h - 50, 120, 50); g.fillStyle = 'rgba(255,230,190,.10)'; g.fillRect(p - 60, h - 50, 120, 50); }
      else if (d.side === 'N') doorN(g, p, T, d); });
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(90, 2, w - 180, h - 52);
    var vg = g.createRadialGradient(w / 2, h * 0.58, 260, w / 2, h * 0.58, Math.max(w, h) * 0.66); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,6,12,.42)'); g.fillStyle = vg; g.fillRect(0, 0, w, h); }
  function doorN(g, x, T, d) { var k = d.kind || 'door';
    if (k === 'lift' || k === 'freight' || k === 'express') { var wd = k === 'freight' ? 170 : 130; hb(g, x - wd / 2 - 10, T - 190, wd + 20, 190, k === 'express' ? '#6a5222' : '#3a3a42', 4, 3);
      hb(g, x - wd / 2, T - 176, wd / 2 - 1, 176, k === 'express' ? '#c49a3e' : '#7a7c86', 2, 0); hb(g, x + 1, T - 176, wd / 2 - 1, 176, k === 'express' ? '#b08a36' : '#6e7078', 2, 0);
      if (k === 'freight') { g.strokeStyle = 'rgba(20,18,24,.6)'; g.lineWidth = 3; for (var yy = T - 166; yy < T; yy += 18) { g.beginPath(); g.moveTo(x - wd / 2, yy); g.lineTo(x + wd / 2, yy); g.stroke(); } }
      if (k === 'express') { g.strokeStyle = '#3a2a10'; g.lineWidth = 3; for (var xx = x - wd / 2 + 10; xx < x + wd / 2; xx += 16) { g.beginPath(); g.moveTo(xx, T - 176); g.lineTo(xx + 8, T); g.moveTo(xx + 8, T - 176); g.lineTo(xx, T); g.stroke(); } }
      hb(g, x - 34, T - 214, 68, 20, '#1a1620', 2, 3); ht(g, d.dead ? '— —' : (d.floor || '▲'), x, T - 204, 11, d.dead ? '#6a6a72' : '#ffb84a', 900);
      if (d.dead) { hb(g, x - 50, T - 110, 100, 28, '#e8d24a', 2, 2); ht(g, 'OUT OF ORDER', x, T - 96, 11, '#1a1220', 900); } }
    else if (k === 'stair') { hb(g, x - 70, T - 170, 140, 170, '#141218', 4, 2); for (var i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#2c2834' : '#24202c'; g.fillRect(x - 64, T - 164 + i * 27, 128, 27); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x - 64, T - 164 + i * 27, 128, 2); }
      hb(g, x - 40, T - 200, 80, 22, '#1e5a36', 2, 3); ht(g, '非常口 STAIR', x, T - 189, 10, '#d8ffe6', 900); }
    else { hb(g, x - 60, T - 160, 120, 160, '#2c2430', 4, 3); hb(g, x - 50, T - 150, 100, 150, d.col || '#4a4450', 2, 2); he(g, x + 36, T - 70, 4, 4, '#c9a54a', 1.5);
      if (d.lab) { hb(g, x - 46, T - 186, 92, 20, '#1a1220', 2, 3); ht(g, d.lab, x, T - 176, 10, '#e8e0cc', 900); } }
    if (d.reader) { hb(g, x + (d.kind === 'freight' ? 100 : 76), T - 120, 22, 34, '#2a2e36', 2, 3); he(g, x + (d.kind === 'freight' ? 111 : 87), T - 96, 3, 3, d.reader, 1); glow(g, x + (d.kind === 'freight' ? 111 : 87), T - 96, 12, d.reader === '#40e070' ? 'rgba(64,224,112,.5)' : 'rgba(255,60,60,.5)'); } }
  /* the crack: a jagged line, purple-gray light, chalk width ticks and a brass gauge beside it (static) */
  function crack(g, x, y0, y1, wide, seed, gauge) { var R = rnd(seed || 5), pts = [], y = y0, xx = x; while (y < y1) { pts.push([xx, y]); y += 14 + R() * 18; xx += (R() - 0.5) * 22; } pts.push([xx, y1]);
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = 'rgba(150,110,210,.22)'; g.lineWidth = 10 + wide * 10; g.beginPath(); pts.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke();
    g.strokeStyle = '#120c1a'; g.lineWidth = 2 + wide * 3; g.stroke(); g.strokeStyle = 'rgba(200,170,255,.75)'; g.lineWidth = Math.max(1, wide * 1.6); g.stroke(); g.restore();
    if (gauge) { var gy = (y0 + y1) / 2; he(g, x + 34, gy, 13, 13, '#c9a54a', 2); he(g, x + 34, gy, 9, 9, '#f4ecd6', 1.2); g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 34, gy); g.lineTo(x + 34 + 7 * Math.cos(-0.6 - wide), gy + 7 * Math.sin(-0.6 - wide)); g.stroke(); } }
  function crackFloor(g, x0, y0, x1, y1, wide, seed) { var R = rnd(seed || 11), pts = [], n = 12; for (var i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n + (R() - 0.5) * 18, y0 + (y1 - y0) * i / n + (R() - 0.5) * 18]);
    g.save(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(150,110,210,.25)'; g.lineWidth = 14 + wide * 16; g.beginPath(); pts.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke();
    g.strokeStyle = '#0c0812'; g.lineWidth = 3 + wide * 6; g.stroke(); g.strokeStyle = 'rgba(210,180,255,.8)'; g.lineWidth = 1 + wide * 2; g.stroke(); g.restore(); }
  function desk(g, x, y, w, h, c, lw) { hb(g, x, y, w, h, c || '#5a4636', lw || 3, 3); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + 4, y + 4, w - 8, 4); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + h, w, 8); }
  function paper(g, x, y, w, h, rot) { g.save(); g.translate(x, y); g.rotate(rot || 0); hb(g, -w / 2, -h / 2, w, h, '#f2eee2', 1.4, 1); g.fillStyle = '#9a96a0'; for (var i = 0; i < 4; i++) g.fillRect(-w / 2 + 4, -h / 2 + 5 + i * 5, w - 8, 1.4); g.restore(); }
  function crate(g, x, y, s, lab) { hb(g, x, y, s, s * 0.8, '#a07a4a', 3, 2); g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 4, y + 4); g.lineTo(x + s - 4, y + s * 0.8 - 4); g.moveTo(x + s - 4, y + 4); g.lineTo(x + 4, y + s * 0.8 - 4); g.stroke(); hb(g, x, y, s, 10, '#b88a56', 2, 1); if (lab) ht(g, lab, x + s / 2, y + s * 0.4, 10, '#2a1a0e', 900); }
  function disc(g, x, y, r, tint) { he(g, x, y, r, r * 0.9, '#16141a', 1.5); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r * 0.66, r * 0.6, 0, 0, 7); g.stroke(); if (tint) glow(g, x, y, r * 2.2, tint); }
  function screenBank(g, x, y, cols, rows, labs) { for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { var sx = x + c * 92, sy = y + r * 70; hb(g, sx, sy, 84, 62, '#101218', 3, 3); hb(g, sx + 6, sy + 6, 72, 44, ['#1d3a4a', '#22384a', '#2a2a46', '#3a2a40'][(c + r) % 4], 1.2, 1);
      g.fillStyle = 'rgba(160,220,255,.16)'; for (var k = 0; k < 5; k++) g.fillRect(sx + 8, sy + 9 + k * 8, 68, 2); if (labs && labs[r * cols + c]) ht(g, labs[r * cols + c], sx + 42, sy + 56, 8, '#9fd8ff', 800); } glow(g, x + cols * 46, y + rows * 35, cols * 70, 'rgba(120,200,255,.10)'); }
  function lamp(g, x, y, r, col) { glow(g, x, y + 40, r, col || 'rgba(255,226,170,.20)'); he(g, x, y, 26, 8, '#2a2630', 2); }
  function rack(g, x, y, n) { hb(g, x, y, n * 24 + 10, 12, '#3a2e24', 2, 2); for (var i = 0; i < n; i++) { var cx = x + 14 + i * 24; g.fillStyle = '#8a8c94'; g.beginPath(); g.moveTo(cx, y + 10); g.lineTo(cx - 12, y + 60); g.lineTo(cx + 12, y + 60); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(cx - 3, y + 16, 3, 40); } }
  var PAINT = {};
  /* 1. Lobby: dull gray marble, rain on the glass (the south wall), the dead public lift, the tenant board, the reception desk, the hairline crack up the back wall */
  PAINT.lob = function (g, D) { var w = D.w, h = D.h, T = D.T; marble(g, 90, T, w - 180, h - T - 50, '#8a8c92', '#7c7e86', 80, 7);
    wallBand(g, w, T, '#5a5c64', '#4a4c54', 140); crack(g, 760, 26, T - 18, 0.15, 21, 1); crackFloor(g, 760, T, 800, T + 120, 0.08, 22);
    hb(g, 980, 40, 150, 120, '#2a2630', 3, 4); hb(g, 990, 50, 130, 100, '#e8e2d2', 1.5, 2); ht(g, 'TENANTS', 1055, 62, 10, '#3a2a2a', 900); for (var i = 0; i < 6; i++) { g.fillStyle = i === 2 ? '#3a3040' : '#c8c2b4'; g.fillRect(1000, 74 + i * 12, 110, 7); } ht(g, 'KK TRADING', 1055, 103, 8, '#e8e2d2', 900);
    desk(g, 420, 520, 300, 70, '#4a4a52'); hb(g, 440, 500, 80, 20, '#2a2a30', 2, 2); paper(g, 600, 540, 40, 26, 0.1); he(g, 680, 540, 10, 10, '#c9a54a', 1.5);
    [[200, 360], [1080, 360]].forEach(function (p) { hb(g, p[0] - 16, p[1] - 70, 32, 70, '#3a3640', 3, 4); glow(g, p[0], p[1] - 60, 60, 'rgba(255,226,170,.18)'); });
    hb(g, 140, 640, 180, 40, '#3c3a44', 3, 6); hb(g, 960, 640, 180, 40, '#3c3a44', 3, 6);
    g.fillStyle = 'rgba(160,190,230,.18)'; g.fillRect(90, h - 70, w - 180, 20); g.strokeStyle = 'rgba(200,220,255,.25)'; g.lineWidth = 1.4; for (var x = 110; x < w - 90; x += 26) { g.beginPath(); g.moveTo(x, h - 70); g.lineTo(x - 6, h - 52); g.stroke(); }
    lamp(g, 640, 300, 220); };
  /* 2. Security Office: a wall of screens (the four crews), the guard desk, the tape shelf, the keycard locker */
  PAINT.sec = function (g, D) { var w = D.w, h = D.h, T = D.T; planks(g, 90, T, w - 180, h - T - 50, '#4a4250', '#443c4a', 40); wallBand(g, w, T, '#2a2c34', '#22242c', 110);
    screenBank(g, 150, 40, 4, 2, ['ARCADE', 'GAME CTR', 'BATH', 'DEPOT', 'CHUO', 'LOT', 'DOCK', 'LOBBY']); crack(g, 600, 30, T - 18, 0.2, 31, 0);
    desk(g, 200, 330, 380, 70, '#3a3640'); [[260, 345], [330, 350], [480, 345]].forEach(function (p, i) { hb(g, p[0], p[1], 40, 26, i === 1 ? '#1d3a4a' : '#2a2a30', 2, 2); }); hb(g, 380, 410, 44, 34, '#2a3848', 3, 6);
    hb(g, 700, 300, 170, 230, '#3a2e24', 3, 3); for (var r = 0; r < 4; r++) { g.fillStyle = '#2a2018'; g.fillRect(708, 310 + r * 55, 154, 6); ['NAILS', 'MASA', 'GŌDA', 'JIN'].forEach(function (n, i) { if (r === 1) { he(g, 730 + i * 38, 340 + r * 55 - 20, 14, 14, '#202024', 2); he(g, 730 + i * 38, 340 + r * 55 - 20, 5, 5, '#8a8c94', 1); ht(g, n, 730 + i * 38, 340 + r * 55 + 2, 7, '#e8e0cc', 900); } else { for (var k = 0; k < 6; k++) { g.fillStyle = ['#5a5a64', '#4a4250', '#3a4a5a'][k % 3]; g.fillRect(714 + k * 24, 322 + r * 55, 18, 26); } } }); }
    hb(g, 140, 600, 110, 160, '#5a5e68', 3, 3); hb(g, 150, 610, 90, 70, '#6a6e78', 1.5, 2); ht(g, 'KEYS', 195, 700, 10, '#1a1a20', 900); he(g, 228, 650, 4, 4, '#c9a54a', 1);
    lamp(g, 420, 290, 200, 'rgba(160,220,255,.12)'); };
  /* 3. Mail & Sorting: pigeonholes of Tetsu's receipts sorted by boss, a sorting table, mail carts */
  PAINT.mail = function (g, D) { var w = D.w, h = D.h, T = D.T; concrete(g, 90, T, w - 180, h - T - 50, '#6a6670', 13); wallBand(g, w, T, '#4e4a44', '#44403a', 100);
    for (var c = 0; c < 4; c++) { var x0 = 140 + c * 190; hb(g, x0, 36, 170, T - 70, '#8a6a46', 3, 2); ht(g, ['NAILS', 'MASA', 'GŌDA', 'JIN'][c], x0 + 85, 50, 10, '#2a1a0e', 900);
      for (var j = 0; j < 4; j++) for (var i = 0; i < 5; i++) { hb(g, x0 + 8 + i * 31, 62 + j * 30, 28, 26, '#5a4430', 1.2, 0); if ((i + j + c) % 3) paper(g, x0 + 22 + i * 31, 78 + j * 30, 20, 10, 0); } }
    crack(g, 905, 40, T - 18, 0.25, 41, 1);
    desk(g, 300, 470, 400, 110, '#7a6446'); for (var k = 0; k < 9; k++) paper(g, 330 + (k % 5) * 70, 495 + ((k / 5) | 0) * 46, 34, 22, (k % 3 - 1) * 0.2);
    hb(g, 610, 470, 60, 40, '#5a2a22', 2, 3); ht(g, 'RECEIPTS', 640, 490, 8, '#f4e6c8', 900);
    [[160, 650], [780, 660]].forEach(function (p) { hb(g, p[0], p[1], 120, 70, '#6a6e78', 3, 4); hb(g, p[0] + 6, p[1] + 6, 108, 30, '#c8b896', 1.5, 2); he(g, p[0] + 16, p[1] + 76, 8, 8, '#2a2a30', 2); he(g, p[0] + 104, p[1] + 76, 8, 8, '#2a2a30', 2); });
    lamp(g, 500, 300, 220); };
  /* 4. Loading Dock: the freight lift (to the Ledger Hall), crates in straw, an open crate of blank black discs, a pallet jack, the dock shutter */
  PAINT.dock = function (g, D) { var w = D.w, h = D.h, T = D.T; concrete(g, 90, T, w - 180, h - T - 50, '#5e5a5e', 17); wallBand(g, w, T, '#3a3a40', '#323238', 160);
    g.fillStyle = '#d8b030'; for (var x = 120; x < w - 120; x += 60) { g.beginPath(); g.moveTo(x, T + 6); g.lineTo(x + 30, T + 6); g.lineTo(x + 18, T + 22); g.lineTo(x - 12, T + 22); g.closePath(); g.fill(); }
    hb(g, 120, 40, 260, T - 60, '#4a4a52', 3, 2); g.strokeStyle = '#2a2a30'; g.lineWidth = 3; for (var yy = 52; yy < T - 24; yy += 14) { g.beginPath(); g.moveTo(124, yy); g.lineTo(376, yy); g.stroke(); } ht(g, 'DOCK 2 · 荷受', 250, 30, 11, '#e8e0cc', 900);
    crack(g, 1020, 30, T - 18, 0.3, 51, 1);
    [[200, 380, 'T-12'], [290, 400, ''], [200, 470, ''], [1000, 400, 'BLANKS'], [1060, 480, ''], [940, 560, '']].forEach(function (c, i) { g.fillStyle = 'rgba(210,180,90,.5)'; g.fillRect(c[0] - 6, c[1] + 60, 110, 10); crate(g, c[0], c[1], 90, c[2]); });
    hb(g, 560, 560, 170, 110, '#a07a4a', 3, 2); g.fillStyle = '#d8c07a'; g.fillRect(566, 566, 158, 98); for (var i = 0; i < 12; i++) disc(g, 586 + (i % 6) * 26, 590 + ((i / 6) | 0) * 40, 10, 0);
    hb(g, 420, 690, 100, 30, '#c03028', 3, 4); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(470, 690); g.lineTo(470, 640); g.stroke(); he(g, 470, 636, 10, 6, '#c03028', 2);
    paper(g, 760, 400, 44, 30, -0.1); lamp(g, 640, 300, 260, 'rgba(255,220,150,.16)'); };
