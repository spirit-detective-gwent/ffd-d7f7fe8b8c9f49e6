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
    evc('paint:ok'); })();
