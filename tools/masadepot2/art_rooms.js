  /* MASA-REBUILD: the rebuilt depot rooms. Per-room canvas size, wall foot and side walls come from FFF_S2P5.SZ; every door from FFF_S2P5.DOORS is
   * painted here (frame, dark doorway, threshold, light), and its leaf and lock are FFF_BDOOR's DOM props on top, so a door can swing and a lock can pop.
   * The Look objects reuse their old lines word for word (lifted from the old room tables); a moved story object keeps its old id ('sid'). */
  var SIDE = 112;
  function dims(k) { var P = root.FFF_S2P5, z = P && P.SZ && P.SZ[k]; if (!z) { RW = 1600; RH = 1125; WALL = 340; SOUTH = 1062; SIDE = 112; return; } RW = z[0]; RH = z[1]; WALL = z[2]; SIDE = z[3]; SOUTH = k === 'dshut' ? 1062 : RH - 56; }
  function doorsOf(k) { var P = root.FFF_S2P5; return (P && P.DOORS && P.DOORS[k]) || []; }
  function dwOf(d) { var P = root.FFF_S2P5; return ((P && P.DW) || {})[d[5]] || 100; }
  /* the room shell: back wall, side walls, the south wall band with a real gap at every south door */
  function shell2(g, o, k) { var r = rng(o.seed || 9);
    concrete(g, 0, WALL - 10, RW, RH - WALL + 10, o.floor || '#6c6a6e', o.seed);
    if (o.wall === 'corr') corrugated(g, 0, 0, RW, WALL, o.wallCol || '#5d6a74', r); else if (o.wall === 'brick') brick(g, 0, 0, RW, WALL, r); else if (o.wall === 'frost') blockWall(g, 0, 0, RW, WALL, '#b9cad6', '#9fb3c2', r); else blockWall(g, 0, 0, RW, WALL, o.wallCol || '#8b8a84', o.band, r);
    baseboard(g, 0, WALL, RW, o.kick);
    sideWall(g, 0, WALL - 20, SIDE, RH - WALL + 20, o.side || '#4a4a52'); sideWall(g, RW - SIDE, WALL - 20, SIDE, RH - WALL + 20, o.side || '#4a4a52');
    var gaps = doorsOf(k).filter(function (d) { return d[1] === 'S'; }).map(function (d) { var h = dwOf(d) / 2; return [d[2] - h, d[2] + h]; }).sort(function (a, b) { return a[0] - b[0]; });
    var sg = g.createLinearGradient(0, SOUTH, 0, RH); sg.addColorStop(0, '#2c2b33'); sg.addColorStop(1, '#16151b'); var x0 = 0;
    gaps.concat([[RW, RW]]).forEach(function (gp) { if (gp[0] > x0) { g.fillStyle = sg; g.fillRect(x0, SOUTH, gp[0] - x0, RH - SOUTH); line(g, x0, SOUTH, gp[0], SOUTH, 'rgba(255,255,255,.12)', 3); } x0 = gp[1]; }); }
  /* the doors */
  function doorFrameN(g, x, w, kind) { var h = 150, y0 = WALL - h; rect(g, x - 12, y0 - 14, w + 24, h + 14, '#25252b');
    var gr = g.createLinearGradient(0, y0, 0, WALL); gr.addColorStop(0, '#07080c'); gr.addColorStop(1, '#1c1a18'); g.fillStyle = gr; g.fillRect(x, y0, w, h);
    pool(g, x + w / 2, WALL - 20, w * 0.7, '255,200,130', 0.22); /* light from the room beyond */
    if (kind === 'wicket') { for (var j = 0; j < WALL - 20; j += 10) { rect(g, x - 120, j, 120, 9, j % 20 ? '#7b8088' : '#6a6f77'); rect(g, x + w, j, 120, 9, j % 20 ? '#7b8088' : '#6a6f77'); } rect(g, x - 120, 0, w + 240, 12, '#2a2a30'); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 120, 0, w + 240, WALL - 20); }
    if (kind === 'cold') { rect(g, x - 12, y0 - 14, w + 24, 10, '#cfdde6'); for (var i = 0; i < 9; i++) { g.fillStyle = 'rgba(235,248,255,.55)'; g.fillRect(x - 10 + i * (w + 20) / 9, y0 - 6, 6, 4 + (i % 3) * 3); } }
    if (kind === 'steel2') { rect(g, x - 16, y0 - 22, w + 32, 10, '#e0b02a'); hatch(g, x - 16, y0 - 22, w + 32, 10, rng(x)); }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 12, y0 - 14, w + 24, h + 14); grain(g, x - 12, y0 - 14, w + 24, h + 14, 0.7);
    rect(g, x - 8, WALL - 6, w + 16, 12, '#3b3b42'); line(g, x - 8, WALL - 6, x + w + 8, WALL - 6, 'rgba(255,255,255,.18)', 2); /* the sill */
    wallLamp(g, x + w / 2, y0 - 34); pool(g, x + w / 2, WALL + 30, 110, '255,214,150', 0.12); }
  function doorFrameSide(g, side, y, kind) { /* POLISH: a side-wall door reads as a door even on the bare room canvas: steel frame, the door panel with its inset, window or push bar, handle and kick plate, a sill. The live FFF_BDOOR leaf (angled, opens and locks) sits on top of it in game. */
    var w = 62, h = 150, x = side === 'E' ? RW - SIDE + 1 : SIDE - w - 1, y0 = y + 10 - h, fr = side === 'E' ? x + 6 : x + w - 14;
    var col = { door: '#8f5d37', fire: '#a8282c', cold: '#dfe8ee', steel2: '#7d858e', wicket: '#757a82' }[kind] || '#8f5d37';
    pool(g, side === 'E' ? x - 40 : x + w + 40, y, 110, '255,214,150', 0.14);
    rect(g, x - 10, y0 - 15, w + 20, h + 15, '#5d636c'); rect(g, x - 4, y0 - 7, w + 8, h + 7, '#2a2e34'); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 10, y0 - 15, w + 20, h + 15);
    line(g, x - 8, y0 - 13, x + w + 8, y0 - 13, 'rgba(255,255,255,.25)', 2);
    rect(g, x, y0, w, h, col); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, y0, w, h);
    var sh = g.createLinearGradient(x, 0, x + w, 0); sh.addColorStop(side === 'E' ? 0 : 1, 'rgba(255,255,255,.16)'); sh.addColorStop(side === 'E' ? 1 : 0, 'rgba(0,0,0,.28)'); g.fillStyle = sh; g.fillRect(x, y0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(x + 8, y0 + 10, w - 16, h * 0.34); g.strokeRect(x + 8, y0 + h * 0.5, w - 16, h * 0.32);
    if (kind === 'door' || kind === 'cold') { rect(g, x + 15, y0 + 16, w - 30, 30, '#6f8798'); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x + 15, y0 + 16, w - 30, 30); line(g, x + 18, y0 + 40, x + w - 20, y0 + 20, 'rgba(255,255,255,.35)', 2); }
    if (kind === 'fire' || kind === 'steel2' || kind === 'wicket') { rect(g, x + 5, y0 + h * 0.47, w - 10, 9, '#d8dde3'); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x + 5, y0 + h * 0.47, w - 10, 9); }
    else { rect(g, fr, y0 + h * 0.52, 8, 20, '#c9b06a'); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(fr, y0 + h * 0.52, 8, 20); }
    rect(g, x + 4, y0 + h - 24, w - 8, 18, 'rgba(20,20,24,.35)');
    rect(g, x - 8, y + 6, w + 16, 10, '#3b3b42'); hatch(g, x - 8, y + 6, w + 16, 10, rng(y));
    if (kind === 'fire') { rect(g, x - 8, y0 - 30, w + 16, 13, '#b8282e'); jp(g, '\u975e\u5e38\u53e3', x + w / 2, y0 - 23, 11, '#f4efe2'); } }
  function doorFrameS(g, x, w, kind) { /* a south door seen from inside: the jambs and head beam stand up from the wall band, the leaf stands open against the inside of the wall, night light spills in */
    var y = SOUTH, H = 118, lw = Math.min(w * 0.72, 86); pool(g, x + w / 2, y + 10, w * 0.9, kind === 'gate' ? '150,170,210' : '255,210,150', 0.22);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 14, y - 6, w + 28, 8);
    rect(g, x - 16, y - H, 16, RH - y + H, '#3a3a42'); rect(g, x + w, y - H, 16, RH - y + H, '#3a3a42'); rect(g, x - 16, y - H - 12, w + 32, 14, '#2a2a30');
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 16, y - H, 16, RH - y + H); g.strokeRect(x + w, y - H, 16, RH - y + H); g.strokeRect(x - 16, y - H - 12, w + 32, 14);
    /* the leaf, swung in about 70 degrees: a standing panel from the hinge jamb back into the room */
    var hx = x + w, x2 = hx + lw * 0.42, dy = -lw * 0.30; g.save(); g.beginPath(); g.moveTo(hx, y); g.lineTo(x2, y + dy); g.lineTo(x2, y + dy - H + 8); g.lineTo(hx, y - H + 8); g.closePath();
    var col = kind === 'gate' ? 'rgba(150,156,166,.55)' : kind === 'cold' ? '#d7e3ea' : kind === 'steel2' || kind === 'wicket' ? '#6c737c' : '#7a5236'; g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    if (kind === 'gate') { for (var i = 1; i < 6; i++) line(g, hx + (x2 - hx) * i / 6, y + dy * i / 6, hx + (x2 - hx) * i / 6, y + dy * i / 6 - H + 8, 'rgba(60,64,72,.7)', 2); }
    else { line(g, hx + (x2 - hx) * 0.5, y + dy * 0.5 - H * 0.55, hx + (x2 - hx) * 0.5, y + dy * 0.5 - H * 0.55 + 6, '#c9b06a', 6); line(g, hx + 4, y - H * 0.8, x2 - 4, y + dy - H * 0.8, 'rgba(255,255,255,.18)', 2); }
    g.restore(); hatch(g, x + 4, y + 2, w - 8, 10, rng(x)); }
  function paintDoors(g, k) { doorsOf(k).forEach(function (d) { var w = dwOf(d);
    if (d[1] === 'N') doorFrameN(g, d[2] - w / 2, w, d[5]); else if (d[1] === 'S') doorFrameS(g, d[2] - w / 2, w, d[5]); else doorFrameSide(g, d[1], d[2], d[5]); }); }
  function liftGate(g, x, open) { var w = 130, h = 160, y0 = WALL - h; rect(g, x - 14, y0 - 16, w + 28, h + 16, '#30343a'); rect(g, x, y0, w, h, '#0b0c10');
    for (var i = 0; i <= w; i += 13) line(g, x + i, y0, x + i, WALL, 'rgba(170,176,186,.7)', 2); for (var j = 0; j <= 4; j++) line(g, x, y0 + j * h / 4, x + w, y0 + j * h / 4, 'rgba(170,176,186,.4)', 2);
    rect(g, x - 16, y0 - 22, w + 32, 10, '#e0b02a'); hatch(g, x - 16, y0 - 22, w + 32, 10, rng(x + 3)); sign(g, x + w / 2 - 34, y0 - 52, 68, 24, '#2a2a30', '\u2116 2', '#e0b02a', 15);
    rect(g, x + w + 18, y0 + 50, 22, 40, '#2b2c30'); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(x + w + 29, y0 + 62, 5, 0, 7); g.fill(); g.fillStyle = '#3ecf6a'; g.beginPath(); g.arc(x + w + 29, y0 + 78, 5, 0, 7); g.fill();
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 14, y0 - 16, w + 28, h + 16); }
  function breakerBox(g, x, y, lab) { rect(g, x, y, 90, 130, '#4d5560'); rect(g, x + 6, y + 6, 78, 118, '#646d78'); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x, y, 90, 130);
    for (var i = 0; i < 3; i++) { rect(g, x + 16 + i * 22, y + 50, 12, 40, '#2a2a30'); rect(g, x + 16 + i * 22, y + 50 + (i === 1 ? 0 : 22), 12, 18, i === 1 ? '#c0392b' : '#d8d8de'); }
    sign(g, x + 8, y + 12, 74, 24, '#e8e2d0', lab, '#2a2a30', 14); }

  /* the rooms */
  L.dyard = { lights: [[360, 200, 320, '255,214,150'], [900, 200, 320, '255,214,150'], [1140, 860, 240, '255,150,70'], [672, 900, 260, '255,226,170'], [1270, 560, 200, '255,214,150']], dark: 0.5, sh: { floor: '#4b4a50', wall: 'corr', wallCol: '#4f5c66', side: '#3a3a44', seed: 11 }, outdoor: 1,
    wall: function (g, r) { sign(g, 470, 26, 400, 52, '#e8e2d0', '\u5730\u4e0b\u9244\u8ca8\u7269\u30c7\u30dd', '#2a2a30', 30); wallLamp(g, 620, 150); poster(g, 120, 90, 90, 110, '\u5b89\u5168\u7b2c\u4e00'); poster(g, 1130, 90, 90, 110, '\u5b89\u5168\u7b2c\u4e00'); },
    floor: function (g, r) { puddle(g, 420, 860, 110, 24); puddle(g, 1000, 560, 80, 18); tire(g, 1200, 300, 700, 1000, [900, 760]); oil(g, 820, 520, 44, r); lane(g, [[90, 440], [1250, 440]], '#e0b02a', 8, r); lane(g, [[560, 440], [560, 950]], '#e0b02a', 6, r); },
    props: [
      { t: 'truck', x: 110, y: 640, w: 300, d: 130, @@INS:dyard:truck@@ },
      { t: 'desk', x: 770, y: 700, w: 220, d: 80, H: 40, col: '#6b6f74', papers: 3, thermos: 1, @@INS:dyard:masadesk@@ },
      { t: 'drum', x: 1110, y: 820, w: 70, d: 34, col: '#5a4a3a', fire: 1, @@INS:dyard:fire@@ },
      { t: 'bench', x: 900, y: 850, w: 180, d: 40, plank: 1 }, /* the Yard rest bench (dp_yrest) by the burn barrel */
      { t: 'cone', x: 880, y: 640, w: 32, d: 16 }, { t: 'cone', x: 1100, y: 650, w: 32, d: 16 },
      { t: 'drums', x: 110, y: 300, w: 150, d: 40, n: 2, cols: ['#2f5f8a', '#a33a2a'] }
    ] };
  L.dclock = { lights: [[480, 300, 300, '255,226,170'], [800, 620, 300, '255,230,190'], [220, 620, 220, '255,214,150']], dark: 0.42, sh: { floor: '#6e6a66', wall: 'block', wallCol: '#8b8a84', band: '#6f6d68', side: '#4a4a52', seed: 12 },
    wall: function (g, r) { /* the punch-card rack and the clock */ rect(g, 150, 40, 170, 150, '#5a4a3a'); for (var i = 0; i < 4; i++) for (var j = 0; j < 6; j++) rect(g, 160 + j * 26, 52 + i * 34, 20, 28, j % 3 ? '#e9e2d0' : '#c8b8e8'); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(150, 40, 170, 150);
      g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(560, 80, 34, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); line(g, 560, 80, 560, 56, INK, 3); line(g, 560, 80, 578, 86, INK, 3);
      sign(g, 420, 140, 120, 34, '#22303a', '\u6253\u523b', '#e9eef0', 20); wallLamp(g, 800, 130); },
    floor: function (g, r) { for (var y = WALL + 20; y < SOUTH; y += 48) line(g, SIDE, y, RW - SIDE, y, 'rgba(40,30,20,.12)', 2); oil(g, 820, 420, 30, r); },
    props: [
      { t: 'desk', x: 380, y: 440, w: 200, d: 44, H: 44, col: '#6a5d4e', papers: 2, ledger: 1, @@INS:dclock:window@@ },
      { t: 'cooler', x: 120, y: 330, w: 50, d: 44, @@INS:dclock:cooler@@ },
      { t: 'vending', x: 660, y: 300, w: 110, d: 60, H: 100, @@INS:dbreak:vend@@ },
      { t: 'table', x: 140, y: 600, w: 180, d: 70, kettle: 1, @@INS:dbreak:kettle@@ },
      { t: 'futon', x: 700, y: 600, w: 230, d: 100 }
    ] };
  L.dbay = { lights: [[300, 240, 300, '255,214,150'], [940, 240, 300, '255,214,150'], [672, 700, 420, '255,226,170']], dark: 0.48, sh: { floor: '#67656a', wall: 'corr', wallCol: '#5d6a74', side: '#3e3e46', seed: 13 },
    wall: function (g, r) { liftGate(g, 875); sign(g, 480, 40, 260, 44, '#2a2a30', '\u7a4d\u8377\u53b3\u7981', '#e0b02a', 24); wallLamp(g, 620, 150); },
    floor: function (g, r) { lane(g, [[90, 560], [1250, 560]], '#e0b02a', 8, r); lane(g, [[940, 260], [940, 560]], '#e0b02a', 6, r); tire(g, 700, 600, 1100, 900, [900, 700]); oil(g, 820, 640, 60, r); oil(g, 400, 860, 36, r); },
    props: [
      { t: 'crates', x: 110, y: 700, w: 330, d: 80, n: 4, hi: 2, @@INS:dcrate:tally@@ },
      { t: 'forklift', x: 1000, y: 740, lit: 1, @@INS:dbay:fork@@ },
      { t: 'jack', x: 560, y: 470, @@INS:dbay:jack@@ },
      { t: 'pallet', x: 1060, y: 400, w: 160, d: 80, load: 1 },
      { t: 'cartons', x: 120, y: 420, w: 160, d: 60, n: 3, hi: 2 }
    ] };
  L.dcold = { lights: [[480, 260, 300, '200,230,255'], [480, 560, 320, '210,235,255']], dark: 0.4, cold: 1, sh: { floor: '#7f8b94', wall: 'frost', side: '#66727c', seed: 15 },
    wall: function (g, r) { for (var i = 0; i < 18; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.15 + r() * 0.25) + ')'; g.fillRect(r() * RW, r() * WALL, 30 + r() * 100, 3 + r() * 5); } rect(g, 410, 60, 70, 90, '#e8eef2'); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(410, 60, 70, 90); g.fillStyle = '#2f6fb0'; g.fillRect(440, 72, 10, 66); jp(g, '-25\u00b0', 445, 160, 16, '#2a3a4a'); },
    floor: function (g, r) { g.fillStyle = 'rgba(220,235,245,.18)'; g.fillRect(SIDE, WALL, RW - 2 * SIDE, SOUTH - WALL); for (var i = 0; i < 24; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.05 + r() * 0.12) + ')'; g.beginPath(); g.ellipse(SIDE + r() * (RW - 2 * SIDE), WALL + 20 + r() * (SOUTH - WALL - 40), 10 + r() * 30, 4 + r() * 8, 0, 0, 7); g.fill(); } },
    props: [
      { t: 'rack', x: 90, y: 300, w: 240, d: 60, H: 200, lv: 3, stock: 'ice', @@INS:dcold:shelf@@ },
      { t: 'ice', x: 600, y: 520, w: 220, d: 60, n: 3, fish: 1, @@INS:dcold:tuna@@ },
      { t: 'hang', x: 600, y: 120, w: 260, n: 4, solid: 0 }
    ] };
  L.dbike = { lights: [[300, 260, 300, '255,214,150'], [950, 600, 320, '255,236,200'], [700, 240, 260, '255,214,150']], dark: 0.46, sh: { floor: '#615f64', wall: 'brick', side: '#3e3a38', seed: 16 },
    wall: function (g, r) { wallLamp(g, 300, 140); wallLamp(g, 500, 140); pegboard(g, 120, 70, 180, 110, r); },
    floor: function (g, r) { lane(g, [[90, 520], [1120, 520]], '#e0b02a', 6, r); oil(g, 260, 520, 50, r); oil(g, 640, 780, 40, r); tire(g, 140, 560, 600, 560, [400, 560]); },
    props: [
      { t: 'bike', x: 150, y: 420, col: '#b8282e', @@INS:dbike:bike@@ },
      { t: 'bike', x: 350, y: 420, col: '#2f5f8a' },
      { t: 'cage', x: 800, y: 470, w: 300, d: 160, H: 240, @@INS:dcage:cage@@, sid: 'md_i_dcage_cage' },
      { t: 'workbench', x: 300, y: 700, w: 220, d: 70, vise: 1, @@INS:dcage:bench@@ },
      { t: 'tires', x: 500, y: 300, d: 40, n: 4 }
    ] };
  L.dloft = { lights: [[270, 380, 280, '255,226,170'], [710, 520, 300, '255,226,170'], [1000, 740, 240, '255,214,150']], dark: 0.46, sh: { floor: '#6a5f56', wall: 'block', wallCol: '#7c7a72', band: '#5e5c56', side: '#45413c', seed: 17 },
    wall: function (g, r) { breakerBox(g, 80, 100, '\u914d\u96fb\u76e4'); /* the rail window over the tunnel spur */ rect(g, 600, 40, 300, 150, '#2a2a30'); rect(g, 612, 52, 276, 126, '#0d1218'); rails(g, 750, 120, 178); pool(g, 750, 160, 100, '255,150,60', 0.25); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(600, 40, 300, 150); line(g, 750, 52, 750, 178, '#2a2a30', 6); wallLamp(g, 1000, 130); },
    floor: function (g, r) { for (var y = WALL + 20; y < SOUTH; y += 40) line(g, SIDE, y, RW - SIDE, y, 'rgba(40,24,12,.22)', 2); rails(g, 1000, 690, SOUTH); },
    props: [
      { t: 'desk', x: 120, y: 420, w: 300, d: 90, H: 50, col: '#5a4a3c', papers: 4, radio: 1, lamp: 1, @@INS:dloft:radio@@ },
      { t: 'desk', x: 560, y: 560, w: 300, d: 90, H: 56, col: '#5a3e2e', papers: 6, lamp: 1, ledger: 1, @@INS:dman:ledger@@, sid: 'md_i_dman_ledger' },
      { t: 'filing', x: 900, y: 300, w: 192, d: 50, n: 3, @@INS:dloft:slips@@ },
      { t: 'hatchF', x: 930, y: 700, w: 140, d: 70, solid: 0, @@INS:dtun:rails@@, sid: 'md_i_dtun_rails' }
    ] };
  L.dant = { lights: [[420, 240, 280, '255,214,150'], [480, 560, 300, '255,226,170']], dark: 0.5, sh: { floor: '#5c5a60', wall: 'corr', wallCol: '#4f5a63', side: '#36363e', seed: 18 },
    wall: function (g, r) { liftGate(g, 695); chain(g, 210, 20, 230); sign(g, 120, 40, 180, 32, '#e8e2d0', '\u6607\u964d\u6a5f', '#2a2a30', 18); },
    floor: function (g, r) { hatch(g, 330, WALL + 8, 180, 24, r); oil(g, 600, 480, 40, r); },
    props: [
      { t: 'pallet', x: 110, y: 520, w: 200, d: 100, load: 1, @@INS:dant:hooks@@ },
      { t: 'crate', x: 640, y: 540, w: 130, d: 70, H: 90, lab: '\u8ca8\u7269', col: '#7a8a8e', @@INS:dcrate:graycrate@@ }
    ] };
