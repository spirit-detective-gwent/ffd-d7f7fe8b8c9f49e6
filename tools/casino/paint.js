  /* ================= rooms (P6 rooms, code-painted once per state with the FFF_S2P.p6 kit; no loops) ================= */
  var P6 = root.FFF_S2P6;
  (function () { var S2P = root.FFF_S2P, H = S2P && S2P.p6H, PP = S2P && S2P.p6; if (!P6 || !P6.roomDef || !H || !PP) { evc('paint:skip'); return; }
    var box = H.box, ell = H.ell, tx = H.tx, glowAt = H.glowAt, neonLine = H.neonLine, shellWalls = H.shellWalls, INK = H.INK;
    function wallBand(g, w, top, c1, c2) { g.fillStyle = c1; g.fillRect(90, 0, w - 180, top); for (var x = 90; x < w - 90; x += 40) { g.fillStyle = c2; g.fillRect(x, 0, 3, top); } g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(90, top - 10, w - 180, 10); }
    function door(g, x, y, w, h, lab, lit) { box(g, x, y, w, h, '#2c2430', 4, 3); box(g, x + 8, y + 8, w - 16, h - 8, '#3e3440', 2, 2); ell(g, x + w - 18, y + h * 0.55, 4, 4, '#c9a54a', 1.5); if (lab) { box(g, x + w / 2 - 40, y - 26, 80, 20, '#1a1220', 2, 3); tx(g, lab, x + w / 2, y - 16, 11, lit || '#ffd860', 900); } }
    function crates(g, x, y, w, h) { box(g, x, y, w, h, '#6a4a2a', 3, 3); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 6, y + 6); g.lineTo(x + w - 6, y + h - 6); g.moveTo(x + w - 6, y + 6); g.lineTo(x + 6, y + h - 6); g.stroke(); box(g, x + 10, y - 26, w - 20, 30, '#7a5a34', 2.5, 3); }
    function kegs(g, x, y) { [0, 1, 2].forEach(function (i) { ell(g, x + i * 34, y, 15, 15, '#8a8e96', 2.5); ell(g, x + i * 34, y, 6, 6, '#5a5e66', 1.5); }); }
    function lamp(g, x) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 200); g.stroke(); ell(g, x, 206, 26, 9, '#3a3040', 2.5); glowAt(g, x, 300, 170, 'rgba(255,210,140,.20)'); }
    /* the service corridor behind the club floor: concrete, bottle crates and kegs (the cover), a staff board, the back door north (BACK ROOMS), the floor door south */
    PP.cadoor = function (g, s) { var W2 = 900, H2 = 1100; H.tiles(g, 90, 250, W2 - 180, H2 - 300, '#2e2a30', '#343036', 44);
      wallBand(g, W2, 250, '#221c26', '#2c2430'); neonLine(g, [[90, 236], [W2 - 90, 236]], '#b03aa0', 3);
      door(g, 390, 110, 120, 140, 'BACK ROOMS', '#ff9ad8');
      box(g, 150, 130, 130, 80, '#2a2018', 3, 4); box(g, 158, 138, 114, 64, '#e8dcc0', 2, 2); tx(g, 'STAFF \u00b7 ROTA', 215, 152, 10, '#5a1a22', 900); [0, 1, 2, 3].forEach(function (i) { g.fillStyle = '#7a5a4a'; g.fillRect(170, 164 + i * 8, 90 - i * 10, 3); });
      box(g, 640, 120, 150, 100, '#3a3e46', 3, 4); box(g, 652, 132, 126, 76, '#1a1c22', 2, 2); tx(g, 'PANEL', 715, 170, 11, '#9fd8ff', 800);
      crates(g, 160, 520, 150, 90); crates(g, 600, 720, 150, 90); kegs(g, 170, 880); kegs(g, 640, 470);
      box(g, 120, 300, 60, 140, '#3a3040', 2.5, 3); box(g, 720, 300, 60, 140, '#3a3040', 2.5, 3); /* lockers */
      lamp(g, 300); lamp(g, 620); shellWalls(g, 250, W2, H2); };
    PP.cadoor_size = [900, 1100];
    P6.roomDef('cadoor', 'Club Kitsune \u00b7 service corridor', 'ck_backroom', { w: 900, h: 1100, open: [[90, 250, 810, 1050], [390, 1050, 510, 1100]],
      block: [[160, 494, 310, 610], [600, 694, 750, 810], [150, 860, 260, 900], [620, 450, 730, 490], [120, 300, 180, 440], [720, 300, 780, 440]],
      spots: [{ id: 'ca_bk_door', r: [390, 110, 510, 250], at: [450, 300], face: 3, lab: 'Back rooms' }] });
    P6.SURF.cadoor = 'concrete';
    try { root.FFF_AMB_X.cadoor = { top: 'rgba(200,90,220,.16)', bot: 'rgba(20,10,30,.36)', rain: 0, motes: 4, lamps: [[300, 206, '255,210,140', 70, 0.28, 'lamp'], [620, 206, '255,210,140', 70, 0.28, 'lamp']] }; } catch (eA) {}
    P6.OPEN.cadoor = function () { return nailsRun(); };
    P6.innerBack.cadoor = function () { try { c2Go('club', [300, 240, 0]); } catch (e) { evc('err:back:' + (e && e.message)); } };
    /* S5 heist rooms behind the Ginko arcade (Nails' route only, while 'The Toll Comes Due' is open) */
    function rack(g, x, y, w, h, col) { box(g, x, y, w, h, '#4a3a2a', 3, 3); for (var r = 0; r < 3; r++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 4, y + 8 + r * (h / 3), w - 8, 4);
        for (var i = 0; i < Math.floor((w - 16) / 26); i++) { var cx = x + 14 + i * 26, cy = y + 16 + r * (h / 3); box(g, cx, cy, 20, h / 3 - 18, ['#ff7ab0', '#7ad0ff', '#ffd860', '#9aff9a'][(i + r) % 4], 1.5, 6); ell(g, cx + 10, cy + 6, 6, 6, '#fff4f8', 1); } } }
    function bin(g, x, y) { box(g, x, y, 90, 60, '#3a5a8a', 2.5, 4); tx(g, 'PRIZES', x + 45, y + 32, 10, '#ffe0f0', 900); }
    PP.castock = function (g, s) { var W2 = 900, H2 = 1100; H.tiles(g, 90, 250, W2 - 180, H2 - 300, '#3a3034', '#40363a', 44);
      wallBand(g, W2, 250, '#2a1e26', '#34262e'); neonLine(g, [[90, 236], [W2 - 90, 236]], '#e0b040', 3);
      door(g, 390, 110, 120, 140, 'STAFF', '#ffd860');
      rack(g, 120, 300, 130, 260); rack(g, 650, 300, 130, 260); rack(g, 330, 560, 240, 110);
      bin(g, 150, 760); bin(g, 660, 820); crates(g, 600, 600, 130, 80); crates(g, 140, 900, 130, 80);
      box(g, 690, 130, 120, 80, '#2a2018', 3, 4); box(g, 698, 138, 104, 64, '#e8dcc0', 2, 2); tx(g, 'TOLL \u00b7 NIGHT', 750, 152, 10, '#5a1a22', 900); [0, 1, 2].forEach(function (i) { g.fillStyle = '#7a5a4a'; g.fillRect(708, 166 + i * 9, 80 - i * 14, 3); });
      lamp(g, 300); lamp(g, 620); shellWalls(g, 250, W2, H2); };
    PP.castock_size = [900, 1100];
    P6.roomDef('castock', 'Ginko arcade \u00b7 prize stock room', 'c2night', { w: 900, h: 1100, open: [[90, 250, 810, 1050], [390, 1050, 510, 1100]],
      block: [[120, 300, 250, 560], [650, 300, 780, 560], [330, 540, 570, 670], [150, 760, 240, 820], [660, 820, 750, 880], [600, 574, 730, 680], [140, 874, 270, 980]],
      spots: [{ id: 'ca_st_door', r: [390, 110, 510, 250], at: [450, 300], face: 3, lab: 'Back rooms' }] });
    P6.SURF.castock = 'concrete';
    PP.cahold = function (g, s) { var W2 = 900, H2 = 1100; H.tiles(g, 90, 250, W2 - 180, H2 - 300, '#2a2232', '#30283a', 44);
      wallBand(g, W2, 250, '#1e1626', '#28203a'); neonLine(g, [[90, 236], [W2 - 90, 236]], '#a040d0', 4);
      door(g, 390, 110, 120, 140, 'NAILS', '#d890ff');
      [[110, 300], [110, 520], [110, 740], [790, 300], [790, 520], [790, 740]].forEach(function (p) { glowAt(g, p[0], p[1], 90, 'rgba(160,60,220,.16)'); });
      box(g, 410, 700, 80, 70, '#5a2a2a', 3, 6); box(g, 418, 650, 64, 56, '#6a3232', 2.5, 6); /* Flip's chair */
      g.fillStyle = '#c0282a'; g.fillRect(474, 664, 10, 34); /* the red rag over its back */
      lamp(g, 450); shellWalls(g, 250, W2, H2); };
    PP.cahold_size = [900, 1100];
    P6.roomDef('cahold', 'Nails\u2019 back rooms \u00b7 the Hold', 'c2night', { w: 900, h: 1100, open: [[90, 250, 810, 1050], [390, 1050, 510, 1100]],
      block: [[400, 640, 500, 780]],
      spots: [{ id: 'ca_hd_door', r: [390, 110, 510, 250], at: [450, 300], face: 3, lab: 'Nails\u2019 room' }] });
    P6.SURF.cahold = 'concrete';
    try { root.FFF_AMB_X.castock = { top: 'rgba(230,180,60,.12)', bot: 'rgba(20,10,30,.36)', rain: 0, motes: 4, lamps: [[300, 206, '255,210,140', 70, 0.28, 'lamp'], [620, 206, '255,210,140', 70, 0.28, 'lamp']] };
      root.FFF_AMB_X.cahold = { top: 'rgba(160,60,220,.20)', bot: 'rgba(10,0,20,.40)', rain: 0, motes: 6, lamps: [[450, 206, '220,170,255', 70, 0.26, 'lamp']] }; } catch (eA2) {}
    P6.OPEN.castock = function () { return nailsRun(); }; P6.OPEN.cahold = function () { return nailsRun(); };
    P6.innerBack.castock = function () { try { CA.stockOut ? CA.stockOut() : c2Go('arcade', [3482, 340, 0]); } catch (e) { evc('err:back:' + (e && e.message)); } };
    P6.innerBack.cahold = function () { try { P6.enterRoom('castock', [450, 300, 0]); } catch (e) { evc('err:back:' + (e && e.message)); } };
    evc('paint:ok'); })();
