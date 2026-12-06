  /* ---------------- the two new rooms, code-painted once per entry (FFF_S2P.p6 painters, same ink + cel kit as the floor and the prize room) ---------------- */
  (function () { var S2P = root.FFF_S2P, H = S2P && S2P.p6H, PP = S2P && S2P.p6; if (!H || !PP) { evj('paint:skip'); return; }
    var box = H.box, ell = H.ell, tx = H.tx, glowAt = H.glowAt, neonLine = H.neonLine, carpet = H.carpet, shellWalls = H.shellWalls, chair = H.chair, INK = H.INK;
    function felt(g, x, y, w, h) { box(g, x, y, w, h, '#5a3a22', 4, 26); box(g, x + 12, y + 12, w - 24, h - 24, '#1f6a44', 3, 18); g.strokeStyle = 'rgba(255,240,200,.25)'; g.lineWidth = 2; g.beginPath(); if (g.roundRect) g.roundRect(x + 26, y + 26, w - 52, h - 52, 12); else g.rect(x + 26, y + 26, w - 52, h - 52); g.stroke(); }
    function cards(g, x, y, n, col) { for (var i = 0; i < n; i++) { g.save(); g.translate(x + i * 18, y + (i % 2) * 3); g.rotate((i - n / 2) * 0.08); box(g, -9, -13, 18, 26, col || '#f4efe4', 1.6, 2); g.fillStyle = '#c0202a'; g.fillRect(-3, -4, 6, 8); g.restore(); } }
    function chips(g, x, y, cols) { cols.forEach(function (c, i) { for (var k = 0; k < 5; k++) ell(g, x + i * 16, y - k * 3, 7, 3.4, c, 1.2); }); }
    function wallBand(g, w, top, c1, c2) { g.fillStyle = c1; g.fillRect(90, 0, w - 180, top); for (var x = 90; x < w - 90; x += 40) { g.fillStyle = c2; g.fillRect(x, 0, 3, top); } g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(90, top - 10, w - 180, 10); }
    function door(g, x, y, w, h, lab, lit) { box(g, x, y, w, h, '#2c2430', 4, 3); box(g, x + 8, y + 8, w - 16, h - 8, '#3e3440', 2, 2); ell(g, x + w - 18, y + h * 0.55, 4, 4, '#c9a54a', 1.5); if (lab) { box(g, x + w / 2 - 34, y - 26, 68, 20, '#1a1220', 2, 3); tx(g, lab, x + w / 2, y - 16, 11, lit || '#ffd860', 900); } }
    function keypad(g, x, y) { box(g, x, y, 26, 36, '#3a3e46', 2, 3); for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) box(g, x + 4 + c * 6.5, y + 6 + r * 8, 5, 6, r === 0 && c === 0 ? '#e8e2d2' : '#8a8e96', 0.8, 1); ell(g, x + 13, y + 32, 2.4, 2.4, '#ff3030', 1); }
    function cam(g, x, y, ang) { g.save(); g.translate(x, y); g.rotate(ang); box(g, -10, -7, 22, 14, '#2a2e36', 2, 3); box(g, 12, -4, 7, 8, '#151820', 1.5, 1); g.restore(); ell(g, x, y, 3, 3, '#ff3030', 1); glowAt(g, x, y, 14, 'rgba(255,48,48,.5)'); }
    /* the card room: one felt table under a hanging lamp, the dealer's shoe and chip racks, the ledger desk, the house rules plaque, two doors (camera room east, Jin's prize room north) */
    PP.gccard = function (g, st) { var W2 = 1000, H2 = 900; carpet(g, 90, 250, W2 - 180, H2 - 300, '#3a1424', '#4a1a2e', '#6a2a3a', 44);
      wallBand(g, W2, 250, '#2a1a22', '#3a2430'); neonLine(g, [[90, 236], [W2 - 90, 236]], '#d23a50', 3);
      door(g, 440, 120, 120, 130, 'STAFF', '#ffd860'); keypad(g, 578, 168);
      box(g, 700, 140, 130, 70, '#2a2018', 3, 4); box(g, 708, 148, 114, 54, '#e8dcc0', 2, 2); tx(g, 'HOUSE RULES', 765, 162, 11, '#5a1a22', 900); [0, 1, 2].forEach(function (i) { g.fillStyle = '#7a5a4a'; g.fillRect(722, 176 + i * 8, 86 - i * 14, 3); });
      felt(g, 360, 420, 280, 200); cards(g, 430, 500, 5); chips(g, 520, 560, ['#d8262a', '#1a6ad8', '#f4efe4', '#202020']); box(g, 590, 470, 30, 22, '#4a3020', 2, 3);
      [[330, 520], [670, 520], [500, 650]].forEach(function (p) { if (chair) chair(g, p[0], p[1], '#5a2a30'); else box(g, p[0] - 16, p[1] - 16, 32, 32, '#5a2a30', 2, 6); });
      ell(g, 500, 300, 60, 14, 'rgba(255,220,150,.25)', 0); glowAt(g, 500, 520, 260, 'rgba(255,214,140,.18)'); lineLamp(g, 500, 250, 330);
      box(g, 120, 300, 140, 80, '#4a3020', 3, 4); box(g, 140, 312, 60, 44, '#e8e0cc', 1.5, 2); [0, 1, 2, 3].forEach(function (i) { g.fillStyle = '#5a4a3a'; g.fillRect(146, 318 + i * 9, 48, 2); }); tx(g, 'IOU', 230, 334, 12, '#ffd860', 900);
      box(g, 884, 330, 26, 120, '#2c2430', 3, 2); tx(g, 'CAM', 870, 318, 11, '#9fd8ff', 900);
      cam(g, 900, 262, Math.PI * 0.75); shellWalls(g, 250, W2, H2); };
    function lineLamp(g, x, y0, y1) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y0 - 30); g.stroke(); ell(g, x, y0 - 22, 46, 14, '#2a5a3a', 3); glowAt(g, x, y0, 90, 'rgba(255,230,160,.35)'); }
    PP.gccard_size = [1000, 900];
    /* the camera room: a wall of monitors (the floor, the card room, the prize room), the operator's desk, a shelf of labelled tapes, the breaker box */
    PP.gccam = function (g, st) { var W2 = 800, H2 = 900; H.tiles(g, 90, 250, W2 - 180, H2 - 300, '#2a2e36', '#30343c', 40);
      wallBand(g, W2, 250, '#1c1e26', '#24262e');
      for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++) { var x = 170 + c * 120, y = 40 + r * 96; box(g, x, y, 104, 80, '#101218', 3, 4); box(g, x + 8, y + 8, 88, 60, ['#1d3a4a', '#22384a', '#2a2a46', '#3a2a40'][c], 1.5, 2);
        g.fillStyle = 'rgba(160,220,255,.18)'; for (var k = 0; k < 6; k++) g.fillRect(x + 10, y + 12 + k * 9, 84, 2); tx(g, ['FLOOR', 'CASH', 'CARDS', 'PRIZE'][c] + (r ? ' 2' : ''), x + 52, y + 74, 8, '#9fd8ff', 800); }
      glowAt(g, 400, 150, 300, 'rgba(120,200,255,.14)');
      box(g, 200, 262, 400, 96, '#3a3028', 3, 4); box(g, 214, 274, 120, 30, '#1a1a20', 2, 2); [0, 1, 2, 3, 4, 5].forEach(function (i) { box(g, 360 + i * 30, 284, 22, 14, '#5a5e66', 1, 2); }); ell(g, 540, 300, 14, 10, '#202228', 2);
      box(g, 620, 262, 80, 150, '#3a2e24', 3, 3); for (var s = 0; s < 4; s++) { box(g, 628, 270 + s * 34, 64, 28, '#2a2018', 1.5, 1); for (var t = 0; t < 4; t++) box(g, 632 + t * 15, 274 + s * 34, 12, 20, ['#d8d0c0', '#c0b8a8', '#e8e0cc', '#b0a898'][t], 1, 1); }
      box(g, 110, 280, 50, 70, '#5a5e66', 3, 3); tx(g, '\u26a1', 135, 315, 18, '#ffd860', 900);
      shellWalls(g, 250, W2, H2); };
    PP.gccam_size = [800, 900];
    /* Jin's prize safe on the Nails run: no gray seal, the medallion (drawn live as a DOM canvas so the glow reads) */
    var gb0 = PP.gcback; PP.gcback = function (g, st) { gb0(g, st); try { if (nailsRun() && !(st && st.e && st.e.seal_game)) { box(g, 438, 88, 64, 64, '#4a4e56', 0, 0); g.fillStyle = '#4e525a'; g.fillRect(434, 84, 72, 72); } } catch (e) {} };
    evj('paint:ok'); })();
