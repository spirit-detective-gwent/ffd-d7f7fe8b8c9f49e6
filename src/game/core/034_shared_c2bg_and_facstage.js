/* C2BG_BEGIN v6561-cam */
/* v6.5.61 FFF_C2BT: Ch2 living battle backdrops, painted in-engine with Canvas2D in the flat cel style
 * (ink outlines, two-tone shading, soft light pools). 720x1280 image space like the Ch1 rooms. still(k) paints once
 * (cached into #bfxB); fx() draws the moving layer on the existing bfx rAF (like #bfxA). Reduced motion: still only. */
(function (root) {
var WD = 720, HT = 1280, INK = '#1a1220';
function rr(x, a, b) { return a + Math.random() * (b - a); }
function seed(s) { var v = s; return function () { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; }
function R(x, X, Y, w, h, f, ink, lw) { x.fillStyle = f; x.fillRect(X, Y, w, h); if (ink !== 0) { x.strokeStyle = ink || INK; x.lineWidth = lw || 3; x.strokeRect(X, Y, w, h); } }
function poly(x, P, f, ink, lw) { x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) x.lineTo(P[i][0], P[i][1]); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } if (ink !== 0) { x.strokeStyle = ink || INK; x.lineWidth = lw || 3; x.stroke(); } }
function lg(x, y0, y1, a, b) { var g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function pool(x, X, Y, rx, ry, col, a) { x.save(); x.globalCompositeOperation = 'lighter'; x.translate(X, Y); x.scale(1, ry / rx); var g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(0.5, 'rgba(' + col + ',' + a * 0.35 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 6.2832); x.fill(); x.restore(); }
function streak(x, X, Y, w, h, col, a) { x.save(); x.globalCompositeOperation = 'lighter'; var g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.beginPath(); x.ellipse(X, Y + h / 2, w / 2, h / 2, 0, 0, 6.2832); x.fill(); x.restore(); }
function txt(x, s, X, Y, px, col, font, al) { x.font = (font || '900 ') + px + 'px "Noto Sans CJK JP","Noto Serif CJK JP",system-ui,sans-serif'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, X, Y); }
/* the floor: perspective lanes converging on a vanishing point above the wall, like the Ch1 rooms */
var H0 = 330, VP = [360, -260];
function fx0(u, y) { var k = (y - VP[1]) / (HT - VP[1]); return VP[0] + (u - VP[0]) * k; }
function floor(x, o) { var r = seed(o.seed || 7);
  x.fillStyle = lg(x, H0, HT, o.far, o.near); x.fillRect(0, H0, WD, HT - H0);
  var n = o.cols || 9, i, j, u;
  if (o.kind === 'board' || o.kind === 'tile' || o.kind === 'stone') {
    for (i = -n; i <= n * 2; i++) { u = -360 + i * (1440 / n) ; x.beginPath(); x.moveTo(fx0(u, H0), H0); x.lineTo(fx0(u, HT), HT); x.strokeStyle = o.line; x.lineWidth = o.kind === 'tile' ? 3 : 2; x.stroke(); }
    var rows = o.rows || 14; for (j = 0; j < rows; j++) { var q = j / rows, y = H0 + (HT - H0) * Math.pow(q, 1.55); if (o.kind === 'board') { for (i = -n; i <= n * 2; i++) { if (r() < 0.55) continue; u = -360 + (i + 0.5) * (1440 / n); var ya = y, yb = H0 + (HT - H0) * Math.pow((j + 1) / rows, 1.55); x.beginPath(); x.moveTo(fx0(u - 1440 / n / 2, ya), ya); x.lineTo(fx0(u + 1440 / n / 2, ya), ya); x.strokeStyle = o.line; x.lineWidth = 1.5; x.stroke(); } }
      else { x.beginPath(); x.moveTo(0, y); x.lineTo(WD, y); x.strokeStyle = o.line; x.lineWidth = o.kind === 'tile' ? 3 : 2; x.stroke(); } }
    if (o.kind === 'stone') for (i = 0; i < 160; i++) { var yy = H0 + (HT - H0) * Math.pow(r(), 1.3), xx = r() * WD, s = 6 + (yy - H0) / 40; x.fillStyle = 'rgba(0,0,0,' + (0.05 + r() * 0.08) + ')'; x.beginPath(); x.ellipse(xx, yy, s * 1.6, s * 0.5, 0, 0, 6.28); x.fill(); } }
  if (o.kind === 'asphalt') { for (i = 0; i < 900; i++) { var ay = H0 + r() * (HT - H0); x.fillStyle = 'rgba(255,255,255,' + r() * 0.035 + ')'; x.fillRect(r() * WD, ay, 2, 2); }
    (o.lanes || []).forEach(function (L) { for (j = 0; j < 10; j++) { var y1 = H0 + (HT - H0) * Math.pow(j / 10, 1.5), y2 = H0 + (HT - H0) * Math.pow((j + 0.55) / 10, 1.5); poly(x, [[fx0(L - 8, y1), y1], [fx0(L + 8, y1), y1], [fx0(L + 8, y2), y2], [fx0(L - 8, y2), y2]], o.paint || 'rgba(230,220,180,.55)', 0); } });
    (o.zebra || []).forEach(function (Z) { for (i = 0; i < 9; i++) { var u1 = -100 + i * 110, ya = Z[0], yb = Z[1]; poly(x, [[fx0(u1, ya), ya], [fx0(u1 + 55, ya), ya], [fx0(u1 + 55, yb), yb], [fx0(u1, yb), yb]], 'rgba(220,222,230,.42)', 0); } }); }
  if (o.kind === 'clay') { x.fillStyle = 'rgba(0,0,0,.06)'; for (i = 0; i < 400; i++) x.fillRect(r() * WD, H0 + r() * (HT - H0), 3, 2); }
  /* a soft dark at the wall foot (contact shadow) */
  x.fillStyle = lg(x, H0, H0 + 70, 'rgba(10,6,16,.45)', 'rgba(10,6,16,0)'); x.fillRect(0, H0, WD, 70); }
function wet(x, srcs, k) { /* light reflections on a wet floor: long vertical streaks under each light */ srcs.forEach(function (s) { streak(x, s[0], H0 + 6, s[2] || 46, (HT - H0) * (k || 0.55), s[3] || '255,190,120', s[4] || 0.32); }); }
function vign(x, a) { var g = x.createRadialGradient(360, 760, 300, 360, 760, 900); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,4,14,' + (a || 0.6) + ')'); x.fillStyle = g; x.fillRect(0, 0, WD, HT); }
function grade(x, top, bot) { x.save(); x.globalCompositeOperation = 'soft-light'; x.fillStyle = lg(x, 0, HT, top, bot); x.fillRect(0, 0, WD, HT); x.restore(); }
/* props */
function lantern(x, X, Y, s, col, ch) { x.save(); x.translate(X, Y); x.beginPath(); x.moveTo(0, -s * 1.15); x.lineTo(0, -s * 0.7); x.strokeStyle = INK; x.lineWidth = 2; x.stroke();
  R(x, -s * 0.36, -s * 0.72, s * 0.72, s * 0.14, '#2a1c20'); R(x, -s * 0.36, s * 0.58, s * 0.72, s * 0.14, '#2a1c20');
  x.beginPath(); x.ellipse(0, 0, s * 0.5, s * 0.64, 0, 0, 6.2832); x.fillStyle = col; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
  x.fillStyle = 'rgba(255,255,220,.35)'; x.beginPath(); x.ellipse(-s * 0.12, -s * 0.06, s * 0.16, s * 0.42, 0, 0, 6.2832); x.fill();
  for (var i = -2; i <= 2; i++) { x.beginPath(); x.ellipse(0, i * s * 0.22, s * 0.5 * Math.cos(i * 0.4), s * 0.03, 0, 0, 6.28); x.strokeStyle = 'rgba(60,20,20,.35)'; x.lineWidth = 1.5; x.stroke(); }
  if (ch) txt(x, ch, 0, 2, s * 0.42, '#2a0a0a'); x.restore(); }
function win(x, X, Y, w, h, lit, cols) { R(x, X, Y, w, h, lit ? lg(x, Y, Y + h, '#ffd98c', '#e79a4a') : '#2a3048'); if (cols) for (var i = 1; i < cols; i++) { x.beginPath(); x.moveTo(X + w * i / cols, Y); x.lineTo(X + w * i / cols, Y + h); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); } }
function neon(x, X, Y, w, h, s, col, px) { R(x, X, Y, w, h, '#14101c'); x.save(); x.shadowColor = 'rgb(' + col + ')'; x.shadowBlur = 18; txt(x, s, X + w / 2, Y + h / 2, px || h * 0.6, 'rgb(' + col + ')'); x.restore(); txt(x, s, X + w / 2, Y + h / 2, px || h * 0.6, 'rgba(255,255,255,.75)'); }
function noren(x, X, Y, w, h, col, s) { var n = 3; for (var i = 0; i < n; i++) poly(x, [[X + i * w / n + 2, Y], [X + (i + 1) * w / n - 2, Y], [X + (i + 1) * w / n - 2, Y + h], [X + i * w / n + 2, Y + h]], col); if (s) txt(x, s, X + w / 2, Y + h * 0.45, h * 0.42, '#fff6e6'); R(x, X - 6, Y - 8, w + 12, 10, '#3a2618'); }
function shutter(x, X, Y, w, h, c) { R(x, X, Y, w, h, c || '#7d8290'); for (var y = Y + 10; y < Y + h; y += 12) { x.beginPath(); x.moveTo(X, y); x.lineTo(X + w, y); x.strokeStyle = 'rgba(20,20,30,.4)'; x.lineWidth = 2; x.stroke(); } }
function pipe(x, P, w, c) { x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) x.lineTo(P[i][0], P[i][1]); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = w + 6; x.stroke(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = w * 0.3; x.stroke(); }
function bricks(x, X, Y, w, h, c, l) { R(x, X, Y, w, h, c, 0); x.strokeStyle = l; x.lineWidth = 2; for (var j = 0, y = Y; y < Y + h; y += 26, j++) { x.beginPath(); x.moveTo(X, y); x.lineTo(X + w, y); x.stroke(); for (var xx = X + (j % 2) * 30; xx < X + w; xx += 60) { x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 26); x.stroke(); } } }
function sky(x, a, b, stars) { x.fillStyle = lg(x, 0, H0, a, b); x.fillRect(0, 0, WD, H0); if (stars) { var r = seed(3); for (var i = 0; i < stars; i++) { x.fillStyle = 'rgba(255,255,255,' + r() * 0.6 + ')'; x.fillRect(r() * WD, r() * H0 * 0.5, 2, 2); } } }
function skyline(x, c, seedN, top) { var r = seed(seedN || 5), X = 0; while (X < WD) { var w = 60 + r() * 90, h = (top || 140) + r() * 120; R(x, X, H0 - h, w, h, c, INK, 2); for (var yy = H0 - h + 14; yy < H0 - 20; yy += 22) for (var xx = X + 8; xx < X + w - 12; xx += 18) if (r() < 0.35) R(x, xx, yy, 9, 12, r() < 0.7 ? '#f6c983' : '#8fd6ff', 0); X += w; } }
/* ---------- the rooms ---------- */
var ROOMS = {};
/* 1. Kitsune-no-Yu bath hall: Fuji mural, tiled floor, tubs, steam */
ROOMS.sento_hall = { name: 'Kitsune-no-Yu · bath hall', paint: function (x) {
    x.fillStyle = lg(x, 0, H0, '#9cc6e0', '#cfe7ef'); x.fillRect(0, 0, WD, H0);
    poly(x, [[80, H0 - 40], [300, 70], [360, 60], [420, 70], [640, H0 - 40]], '#4d7fae', 0); poly(x, [[250, 125], [300, 70], [360, 60], [420, 70], [470, 125], [430, 112], [395, 132], [360, 108], [320, 132], [290, 112]], '#f7fbff', 0);
    x.fillStyle = 'rgba(255,255,255,.5)'; for (var i = 0; i < 6; i++) { x.beginPath(); x.ellipse(90 + i * 120, 190 + (i % 2) * 18, 70, 16, 0, 0, 6.28); x.fill(); }
    R(x, 0, H0 - 90, WD, 90, '#3f7bb0', 0); for (i = 0; i < 18; i++) { x.beginPath(); x.arc(i * 44, H0 - 70, 22, Math.PI, 0); x.strokeStyle = '#a9d4ef'; x.lineWidth = 4; x.stroke(); }
    R(x, 0, H0 - 14, WD, 14, '#e8e2d2'); R(x, 0, 0, WD, 26, '#5a3a26'); txt(x, '\u72d0\u306e\u6e6f', 360, 13, 18, '#f3dcae');
    floor(x, { kind: 'tile', far: '#b9c9cf', near: '#7f98a3', line: 'rgba(240,250,255,.55)', cols: 12, rows: 16 });
    poly(x, [[60, 520], [660, 520], [700, 640], [20, 640]], '#e0d6c4'); poly(x, [[80, 530], [640, 530], [672, 628], [48, 628]], lg(x, 530, 628, '#58b5d6', '#2f7fa8'));
    x.fillStyle = 'rgba(255,255,255,.35)'; for (i = 0; i < 9; i++) { x.beginPath(); x.ellipse(110 + i * 64, 560 + (i % 3) * 18, 26, 4, 0, 0, 6.28); x.fill(); }
    for (i = 0; i < 5; i++) { var bx = 90 + i * 130; poly(x, [[bx, 1060], [bx + 60, 1060], [bx + 52, 1110], [bx + 8, 1110]], '#e7c48c'); R(x, bx + 8, 1050, 44, 10, '#c79a5c', INK, 2); }
    pool(x, 360, 300, 380, 140, '255,250,230', 0.25); vign(x, 0.45); },
  lights: [[360, 300, '255,246,224', 220, 0.18]], steam: [[150, 560], [300, 560], [450, 560], [590, 560], [250, 600], [520, 600]], motes: 10, mood: 'steam' };
/* 2. the boiler room: G\u014dda's ring of clay chalk, the red-lined boiler, coal, embers */
ROOMS.sento_boiler = { name: 'Boiler room · G\u014dda (boss)', paint: function (x) {
    bricks(x, 0, 0, WD, H0, '#7a3a2a', 'rgba(30,10,8,.45)');
    R(x, 150, 40, 420, 250, '#4c4f58'); R(x, 170, 60, 380, 60, '#5d616b'); x.beginPath(); x.arc(240, 90, 24, 0, 6.28); x.fillStyle = '#efe8d8'; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.moveTo(240, 90); x.lineTo(258, 76); x.strokeStyle = '#c22'; x.stroke();
    R(x, 300, 150, 120, 100, '#2a1c18'); x.fillStyle = lg(x, 160, 250, '#ffd36a', '#ff6a1a'); x.fillRect(312, 165, 96, 72); R(x, 440, 70, 90, 34, '#c8302a'); txt(x, '\u4f7f\u7528\u7981\u6b62', 485, 87, 16, '#fff');
    pipe(x, [[200, 40], [200, 0]], 22, '#6b6f78'); pipe(x, [[520, 60], [620, 60], [620, 0]], 18, '#6b6f78'); pipe(x, [[560, 200], [700, 200]], 14, '#8a5a30');
    poly(x, [[0, H0 - 10], [120, H0 - 110], [210, H0 - 10]], '#1d1a1e'); poly(x, [[40, H0 - 10], [120, H0 - 80], [180, H0 - 10]], '#2a2628', 0);
    floor(x, { kind: 'stone', far: '#5a4036', near: '#3a2a24', line: 'rgba(20,10,8,.35)', cols: 8, rows: 12 });
    x.save(); x.translate(360, 780); x.scale(1, 0.42); x.beginPath(); x.arc(0, 0, 300, 0, 6.28); x.strokeStyle = 'rgba(232,212,160,.85)'; x.lineWidth = 14; x.stroke(); x.beginPath(); x.arc(0, 0, 300, 0, 6.28); x.strokeStyle = 'rgba(40,20,10,.5)'; x.lineWidth = 3; x.stroke(); x.restore();
    R(x, 300, 770, 30, 8, 'rgba(240,230,200,.8)', 0); R(x, 392, 770, 30, 8, 'rgba(240,230,200,.8)', 0);
    pool(x, 360, 420, 420, 180, '255,140,50', 0.45); pool(x, 360, 210, 150, 90, '255,190,90', 0.5); vign(x, 0.62); },
  lights: [[360, 205, '255,150,60', 170, 0.35, 'fire']], embers: 26, motes: 0, mood: 'fire' };
/* 3. the staff kitchen (Tome-baa's guards) */
ROOMS.sento_kitchen = { name: 'Staff kitchen · wing guards', paint: function (x) {
    R(x, 0, 0, WD, H0, '#d9c9a8', 0); for (var i = 0; i < 12; i++) R(x, i * 60, 160, 60, 40, i % 2 ? '#e9e2d0' : '#dcd3bd', 'rgba(60,40,20,.25)', 1);
    R(x, 0, 200, WD, 130, '#6e4a30'); R(x, 0, 200, WD, 18, '#8a5f3e'); for (i = 0; i < 5; i++) { R(x, 30 + i * 140, 230, 120, 90, '#7c5638', INK, 2); R(x, 84 + i * 140, 270, 12, 6, '#2a1a10', 0); }
    R(x, 40, 40, 300, 14, '#5a3a24'); ['#b23a2a', '#d0a040', '#3a6e9a', '#e8e0d0', '#5a8a4a'].forEach(function (c, k) { x.beginPath(); x.arc(70 + k * 58, 80, 22, 0, 6.28); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); });
    R(x, 420, 110, 120, 70, '#3a3a40'); R(x, 430, 120, 100, 50, '#b84a2a', 0); R(x, 570, 40, 110, 140, '#e6e6e0'); R(x, 580, 50, 90, 50, '#cfcfc6', INK, 2);
    pipe(x, [[480, 110], [480, 30], [530, 0]], 10, '#8a8a90');
    floor(x, { kind: 'board', far: '#a77a4c', near: '#6d4a2c', line: 'rgba(40,24,10,.45)', cols: 10, rows: 18 });
    x.beginPath(); x.moveTo(360, 0); x.lineTo(360, 120); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); poly(x, [[320, 150], [400, 150], [380, 120], [340, 120]], '#2d4a3a');
    pool(x, 360, 160, 300, 120, '255,220,150', 0.45); pool(x, 360, 760, 360, 140, '255,210,140', 0.22); vign(x, 0.5); },
  lights: [[360, 152, '255,222,150', 140, 0.3, 'lamp']], steam: [[480, 108], [500, 108]], motes: 18, mood: 'warm' };
/* 4. the trophy corridor gate (Kaneda upstairs) */
ROOMS.sento_trophy = { name: 'Trophy corridor · Kaneda (gate)', paint: function (x) {
    R(x, 0, 0, WD, H0, '#5a3a28', 0); for (var i = 0; i < 9; i++) R(x, i * 80, 0, 6, H0, '#3a2418', 0);
    R(x, 210, 40, 300, 230, '#2a1a12'); R(x, 222, 52, 276, 206, '#efe4c8'); for (i = 0; i < 9; i++) { x.fillStyle = '#2a1a12'; for (var j = 0; j < 7; j++) x.fillRect(240 + i * 28, 70 + j * 26, 18, 3 + (i + j) % 3 * 2); }
    txt(x, '\u756a\u4ed8', 360, 64, 18, '#7a1a12');
    R(x, 40, 90, 120, 150, '#2a1a12'); R(x, 50, 100, 100, 130, lg(x, 100, 230, '#e8c36a', '#b0802c'), 0); x.beginPath(); x.arc(100, 165, 28, 0, 6.28); x.fillStyle = '#fff'; x.fill();
    R(x, 560, 90, 120, 150, '#2a1a12'); R(x, 570, 100, 100, 130, '#cfc7b4', 0); R(x, 600, 120, 40, 60, '#6a5040', 0);
    R(x, 0, H0 - 40, WD, 40, '#3a2418'); for (i = 0; i < 12; i++) R(x, i * 62, H0 - 40, 4, 40, '#2a1a10', 0);
    floor(x, { kind: 'board', far: '#8a5a38', near: '#4e3220', line: 'rgba(20,10,4,.5)', cols: 6, rows: 20 });
    poly(x, [[fx0(200, H0), H0], [fx0(520, H0), H0], [fx0(520, HT), HT], [fx0(200, HT), HT]], 'rgba(150,30,30,.55)', 0);
    pool(x, 100, 160, 120, 80, '255,210,120', 0.35); pool(x, 620, 160, 120, 80, '255,210,120', 0.35); pool(x, 360, 700, 300, 400, '255,200,120', 0.18); vign(x, 0.6); },
  lights: [[100, 60, '255,206,120', 90, 0.3, 'lamp'], [620, 60, '255,206,120', 90, 0.3, 'lamp']], motes: 22, mood: 'dust' };
/* 5. the Kitsune Hotel front door (Cold Water) */
ROOMS.hotel_door = { name: 'Kitsune Hotel · front door', paint: function (x) {
    sky(x, '#1a1c34', '#33304e'); R(x, 0, 40, WD, H0 - 40, '#3a3550', 0);
    R(x, 180, 120, 360, 210, '#1a1a24'); for (var i = 0; i < 4; i++) R(x, 190 + i * 88, 130, 80, 200, lg(x, 130, 330, 'rgba(255,220,160,.85)', 'rgba(210,150,90,.85)'), INK, 3);
    neon(x, 220, 60, 280, 50, 'KITSUNE HOTEL', '255,170,90', 28); R(x, 140, 110, 440, 14, '#b08a4a');
    for (i = 0; i < 3; i++) win(x, 30, 70 + i * 80, 100, 52, i !== 1, 2); for (i = 0; i < 3; i++) win(x, 590, 70 + i * 80, 100, 52, i === 1, 2);
    lantern(x, 150, 210, 54, '#f2e6c8', '\u5bbf'); lantern(x, 570, 210, 54, '#f2e6c8', '\u5bbf');
    floor(x, { kind: 'stone', far: '#4e4a60', near: '#2a283a', line: 'rgba(200,190,230,.16)', cols: 10, rows: 12 });
    poly(x, [[fx0(170, H0), H0], [fx0(550, H0), H0], [fx0(550, 700), 700], [fx0(170, 700), 700]], 'rgba(120,30,40,.6)', 0);
    wet(x, [[150, 0, 50, '255,210,150', 0.3], [570, 0, 50, '255,210,150', 0.3], [360, 0, 220, '255,200,140', 0.26]], 0.6); vign(x, 0.55); },
  lights: [[150, 210, '255,220,160', 90, 0.35, 'lantern'], [570, 210, '255,220,160', 90, 0.35, 'lantern']], rain: 60, mood: 'rain', neon: [[360, 85, 170, '255,170,90']] };
/* 6. the west wall (Wet Paint) */
ROOMS.west_wall = { name: 'West wall · Wet Paint', paint: function (x) {
    sky(x, '#141428', '#2a2444', 30); skyline(x, '#2a2840', 11, 120);
    R(x, 0, 150, WD, H0 - 150, '#7a7480'); for (var i = 0; i < 14; i++) R(x, i * 52, 150, 52, H0 - 150, i % 2 ? '#807a86' : '#76707c', 'rgba(20,20,30,.3)', 1);
    x.save(); x.lineCap = 'round'; x.textAlign = 'left'; [['#ff4fa3', 60, 230, 'NAILS'], ['#4fd2ff', 330, 250, 'G'], ['#ffd34f', 470, 220, '!!']].forEach(function (g) { x.font = '900 72px system-ui'; x.lineWidth = 10; x.strokeStyle = INK; x.strokeText(g[3], g[1], g[2] + 30); x.fillStyle = g[0]; x.fillText(g[3], g[1], g[2] + 30); }); x.restore();
    for (i = 0; i < 6; i++) { x.fillStyle = 'rgba(255,79,163,.7)'; x.fillRect(80 + i * 34, 290, 4, 20 + (i * 7) % 26); }
    floor(x, { kind: 'asphalt', far: '#3a3648', near: '#1e1c28', lanes: [360], zebra: [] });
    R(x, 520, 900, 46, 70, '#c8c8d0'); R(x, 530, 880, 26, 22, '#ff4fa3'); R(x, 120, 1000, 40, 60, '#4fd2ff'); R(x, 126, 984, 28, 18, '#ddd');
    pool(x, 600, 200, 140, 120, '120,200,255', 0.3); wet(x, [[600, 0, 80, '140,200,255', 0.24], [140, 0, 60, '255,120,190', 0.22]], 0.55); vign(x, 0.55); },
  lights: [[600, 120, '160,210,255', 110, 0.4, 'lamp']], rain: 44, mood: 'rain', neon: [[200, 260, 120, '255,79,163']] };
/* 7. Kitsune Udon / Lookout Corner */
ROOMS.udon = { name: 'Kitsune Udon · Lookout Corner', paint: function (x) {
    sky(x, '#1d1a30', '#3a2c46', 24); R(x, 60, 70, 600, H0 - 70, '#5a3c2c'); R(x, 60, 70, 600, 30, '#3a241a');
    noren(x, 170, 150, 380, 110, '#2e3c6a', '\u304d\u3064\u306d\u3046\u3069\u3093'); R(x, 120, 260, 480, 70, lg(x, 260, 330, '#ffdca0', '#e09450'), INK, 3);
    shutter(x, 10, 150, 50, 180); shutter(x, 660, 150, 60, 180, '#6c7080'); lantern(x, 110, 190, 60, '#e8452f', '\u3046\u3069\u3093'); lantern(x, 610, 190, 60, '#e8452f', '\u3046\u3069\u3093');
    for (var i = 0; i < 5; i++) { x.fillStyle = ['#f07ab0', '#ffd24a', '#ff6a5a', '#d6f07a', '#f6a8d8'][i]; x.beginPath(); x.arc(140 + i * 110, 345, 16, 0, 6.28); x.fill(); }
    floor(x, { kind: 'stone', far: '#4a3c48', near: '#262030', line: 'rgba(230,200,190,.14)', cols: 10, rows: 12 });
    wet(x, [[110, 0, 46, '255,120,90', 0.32], [610, 0, 46, '255,120,90', 0.32], [360, 0, 260, '255,210,150', 0.2]], 0.5); vign(x, 0.55); },
  lights: [[110, 190, '255,110,80', 110, 0.4, 'lantern'], [610, 190, '255,110,80', 110, 0.4, 'lantern']], steam: [[300, 250], [420, 250]], motes: 12, mood: 'warm' };
/* 8. Lantern Alley: Ban Shigure (menacing: red lanterns, rain, a cold lamp) */
ROOMS.lantern_alley = { name: 'Lantern Alley · Ban Shigure', paint: function (x) {
    sky(x, '#0c0c1a', '#1c1426'); R(x, 0, 30, 170, H0 - 30, '#2a2030'); R(x, 550, 30, 170, H0 - 30, '#2a2030'); R(x, 170, 90, 380, H0 - 90, '#1a1420');
    for (var i = 0; i < 4; i++) { win(x, 20, 60 + i * 64, 60, 40, i === 2, 2); win(x, 640, 60 + i * 64, 60, 40, i === 0, 2); }
    neon(x, 200, 110, 70, 180, '\u30d0\u30fc', '255,60,80', 34); R(x, 380, 120, 150, 40, '#2a1a20'); txt(x, '\u9152', 455, 140, 26, '#ff9a6a');
    x.beginPath(); x.moveTo(0, 60); x.quadraticCurveTo(360, 150, 720, 60); x.strokeStyle = INK; x.lineWidth = 3; x.stroke();
    [[90, 92], [210, 116], [360, 128], [510, 116], [630, 92]].forEach(function (p, k) { lantern(x, p[0], p[1] + 40, 46, k === 2 ? '#c8d8f0' : '#d8342a', k === 2 ? '' : '\u706b'); });
    floor(x, { kind: 'stone', far: '#2a2030', near: '#120e18', line: 'rgba(255,120,120,.12)', cols: 12, rows: 14 });
    wet(x, [[90, 0, 40, '255,70,60', 0.34], [210, 0, 40, '255,70,60', 0.3], [360, 0, 60, '170,200,255', 0.34], [510, 0, 40, '255,70,60', 0.3], [630, 0, 40, '255,70,60', 0.34], [235, 0, 60, '255,60,80', 0.22]], 0.7);
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, 90, HT); x.fillRect(630, 0, 90, HT); vign(x, 0.75); },
  lights: [[90, 132, '255,70,50', 70, 0.4, 'lantern'], [210, 156, '255,70,50', 70, 0.4, 'lantern'], [360, 168, '170,200,255', 80, 0.42, 'lantern'], [510, 156, '255,70,50', 70, 0.4, 'lantern'], [630, 132, '255,70,50', 70, 0.4, 'lantern']], rain: 80, mood: 'rain', neon: [[235, 200, 110, '255,60,80']], sway: 1, feet: 52 }; /* v6.5.64: Ban's alley \u2014 stand on the stone, not float */
/* 9. the streets: border brawls, the west street clash, lane ambushes */
ROOMS.street = { name: 'Streets · border brawls / West Street', paint: function (x) {
    sky(x, '#141830', '#2c2a48', 40); skyline(x, '#262840', 21, 160);
    for (var i = 0; i < 4; i++) { var X = 10 + i * 180; R(x, X, 200, 160, 130, '#3a3448'); win(x, X + 14, 230, 132, 60, i !== 2, 3); }
    neon(x, 40, 160, 120, 34, 'KARAOKE', '120,220,255', 20); neon(x, 400, 160, 110, 34, '\u30e9\u30fc\u30e1\u30f3', '255,120,80', 20); neon(x, 560, 156, 130, 40, 'LUCKY 7', '255,210,90', 22);
    floor(x, { kind: 'asphalt', far: '#3a3a50', near: '#1c1c2a', lanes: [360], zebra: [[560, 660]] });
    R(x, 0, H0, WD, 26, '#4a4658', 0);
    wet(x, [[100, 0, 70, '120,220,255', 0.24], [455, 0, 60, '255,120,80', 0.24], [625, 0, 70, '255,210,90', 0.24]], 0.65); vign(x, 0.55); },
  lights: [[100, 177, '120,220,255', 80, 0.3, 'neon'], [455, 177, '255,120,80', 80, 0.3, 'neon'], [625, 176, '255,210,90', 90, 0.32, 'neon']], rain: 50, mood: 'rain', neon: [[100, 177, 80, '120,220,255'], [625, 176, 90, '255,210,90']], feet: 76 }; /* CH2-PLAYTEST-FIX #5: feet on the ROAD (screen y ~236), not on the sidewalk / guardrail line (216) */
/* 10. Club Kitsune (the bouncers, Tetsu's back room) */
ROOMS.club = { name: 'Club Kitsune · bouncers / back room', paint: function (x) {
    R(x, 0, 0, WD, H0, '#1a1028', 0); for (var i = 0; i < 10; i++) R(x, i * 72, 0, 36, H0, 'rgba(255,255,255,.03)', 0);
    neon(x, 200, 40, 320, 70, 'CLUB KITSUNE', '200,110,255', 36); R(x, 280, 140, 160, 190, '#0e0a14'); R(x, 290, 150, 140, 180, '#2a1a3a', 0); R(x, 350, 200, 6, 40, '#c8a2ff', 0);
    x.beginPath(); x.moveTo(140, 300); x.lineTo(240, 300); x.moveTo(480, 300); x.lineTo(580, 300); x.strokeStyle = '#c8a040'; x.lineWidth = 6; x.stroke(); [140, 240, 480, 580].forEach(function (p) { R(x, p - 6, 260, 12, 70, '#c8a040'); });
    floor(x, { kind: 'tile', far: '#2a1a3a', near: '#120a1c', line: 'rgba(200,120,255,.25)', cols: 8, rows: 12 });
    pool(x, 360, 75, 260, 100, '200,110,255', 0.45); wet(x, [[360, 0, 300, '200,110,255', 0.2]], 0.6); vign(x, 0.6); },
  lights: [], neon: [[360, 75, 220, '200,110,255']], beams: 3, motes: 16, mood: 'club' };
/* 11. Genji's gym (the spar ring) */
/* v6.5.64 (r2) the Genji's-gym ring: geometry + posts + SWAYING ropes (drawn on the moving layer, no new loop) */
function rmOn() { try { if (root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (e) {} try { if (root.ST && ST.set && ST.set.rm) return true; } catch (e2) {} return false; }
var GYM_G = null;
function gymGeo() { if (GYM_G) return GYM_G; var VPy = -6000, BY = 205, FY = 885, UH = 288, ap = 46;
  function kk(y) { return (y - VPy) / (HT - VPy); } function X(u, y) { return 360 + u * kk(y); } function ht(y, hu) { return hu * kk(y); }
  return (GYM_G = { VPy: VPy, BY: BY, FY: FY, UH: UH, ap: ap, kk: kk, X: X, ht: ht, lamps: [200, 410, 600] }); }
function gymPost(x, G, u, y, col) { var k = G.kk(y), w = 30 * k / 0.855, h = G.ht(y, 118), px = G.X(u, y);
  R(x, px - w / 2, y - h, w, h, col, INK, 3); R(x, px - w / 2 - 1, y - h - 7 * k, w + 2, 11 * k, '#9e9fa8', INK, 2); R(x, px - w / 2 - 1, y - 6 * k, w + 2, 10 * k, '#9e9fa8', INK, 2); }
/* one rope: a quadratic from corner a to corner b at height hu, sagging a little and bowing (dx,dy) by the sway */
function gymRope(x, G, a, b, hu, col, sag, dx, dy) { var k0 = G.kk(a[1]), k1 = G.kk(b[1]), ax = a[0], ay = a[1] - hu * k0, bx = b[0], by = b[1] - hu * k1, cx = (ax + bx) / 2 + dx, cy = (ay + by) / 2 + sag + dy, lw = 7 * ((k0 + k1) / 2) / 0.855;
  x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(cx, cy, bx, by); x.strokeStyle = INK; x.lineWidth = lw + 2; x.stroke(); x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(cx, cy, bx, by); x.strokeStyle = col; x.lineWidth = lw; x.stroke(); }
function gymRopes(x, G, t, s) { var UH = G.UH, BY = G.BY, FY = G.FY, bl = [G.X(-UH, BY), BY], br = [G.X(UH, BY), BY], fl = [G.X(-UH, FY), FY], fr = [G.X(UH, FY), FY], ROPE = [[100, '#e7e4dc'], [68, '#bc3440'], [36, '#2f4d92']], sw = [0, 0, 0, 0], q;
  if (s && s.hit) { var el = (t - s.hit.t); if (el >= 0 && el < 1.8) { var A = 16 * Math.exp(-2.2 * el) * Math.sin(el * 19); sw = s.hit.side ? [A, A * 0.35, A * 0.5, A * 0.5] : [A * 0.35, A, A * 0.5, A * 0.5]; } }
  /* back ropes, side ropes, then the front ropes (the near ones bow most when the player is hit; the far ones when the foe is) */
  ROPE.forEach(function (R3, i) { q = 1 - i * 0.18; gymRope(x, G, bl, br, R3[0], R3[1], 5, 0, sw[0] * q); });
  ROPE.forEach(function (R3, i) { q = 1 - i * 0.18; gymRope(x, G, bl, fl, R3[0], R3[1], 3, -sw[2] * q, 0); gymRope(x, G, br, fr, R3[0], R3[1], 3, sw[3] * q, 0); });
  ROPE.forEach(function (R3, i) { q = 1 - i * 0.18; gymRope(x, G, fl, fr, R3[0], R3[1], 6, 0, sw[1] * q); }); }
ROOMS.gym = { name: 'Genji\u2019s gym · the ring', paint: function (x) {
    /* ch2-fixes GGD-25: the spar battle now stands in the SAME boxing ring as the Kurogane gym overworld (cream canvas, blue apron,
     * red/blue corner posts with grey pads, white-red-blue ropes, plank floor, brick wall with the three fighter posters).
     * Both fighters are centred on x=360. Front edge is FY=885; the phone column lifts #fP / #fE so their feet sit inside the ropes (not on the near ropes). */
    var h0 = H0, vp0 = VP; H0 = 150; VP = [360, -1300];
    bricks(x, 0, 0, WD, 150, '#6e4638', 'rgba(26,12,12,.38)');
    [[70, '#c73239', '#e9c9af'], [250, '#2d61c8', '#e9c9af'], [470, '#d9a43a', '#e9c9af']].forEach(function (P) { R(x, P[0], 12, 96, 112, P[1], INK, 3); R(x, P[0] + 8, 20, 80, 30, 'rgba(0,0,0,.28)', 0); [28, 58].forEach(function (dx) { x.beginPath(); x.ellipse(P[0] + dx + 4, 36, 8, 12, 0, 0, 6.28); x.fillStyle = P[2]; x.fill(); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); }); });
    x.beginPath(); x.moveTo(640, 0); x.lineTo(640, 44); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); x.beginPath(); x.ellipse(640, 66, 20, 26, 0, 0, 6.28); x.fillStyle = '#c73239'; x.fill(); x.stroke();
    R(x, 0, 140, WD, 14, '#2a2026', 0);
    floor(x, { kind: 'board', far: '#b0845c', near: '#8d6641', line: 'rgba(40,24,12,.34)', cols: 10, rows: 16, seed: 7 });
    H0 = h0; VP = vp0;
    /* v6.5.64 (r2): ONE square-ish ring that fills the screen width (full sides + posts), nearly orthographic so it reads square, not a long trapezoid */
    var G = gymGeo(), BY = G.BY, FY = G.FY, UH = G.UH, ap = G.ap, kk = G.kk, X = G.X, ht = G.ht;
    /* the empty gym: three hanging lamp fixtures on the wall line (their light + dust is animated in fx), no crowd */
    G.lamps.forEach(function (lx) { x.beginPath(); x.moveTo(lx, 0); x.lineTo(lx, 20); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); poly(x, [[lx - 9, 20], [lx + 9, 20], [lx + 20, 40], [lx - 20, 40]], '#3b3f4a', INK, 3); x.beginPath(); x.ellipse(lx, 41, 18, 4, 0, 0, 6.28); x.fillStyle = '#ffe9b0'; x.fill();
      x.save(); x.globalCompositeOperation = 'lighter'; var bg = x.createLinearGradient(0, 44, 0, 900); bg.addColorStop(0, 'rgba(255,232,170,.16)'); bg.addColorStop(1, 'rgba(255,232,170,0)'); x.fillStyle = bg; x.beginPath(); x.moveTo(lx - 18, 44); x.lineTo(lx + 18, 44); x.lineTo(lx + 150, 900); x.lineTo(lx - 150, 900); x.closePath(); x.fill(); x.restore(); });
    /* soft contact shadow under the whole ring */
    poly(x, [[X(-UH - 12, BY + 8), BY + 8], [X(UH + 12, BY + 8), BY + 8], [X(UH + 20, FY + ap + 14), FY + ap + 14], [X(-UH - 20, FY + ap + 14), FY + ap + 14]], 'rgba(20,10,6,.32)', 0);
    /* blue apron skirt (front face), seams every eighth */
    poly(x, [[X(-UH, FY), FY], [X(UH, FY), FY], [X(UH, FY + ap), FY + ap], [X(-UH, FY + ap), FY + ap]], '#304f9b', INK, 3);
    for (var i = 1; i < 8; i++) { var uu = -UH + i * (2 * UH / 8); x.beginPath(); x.moveTo(X(uu, FY), FY); x.lineTo(X(uu, FY + ap), FY + ap); x.strokeStyle = 'rgba(12,16,50,.45)'; x.lineWidth = 2; x.stroke(); }
    /* the cream canvas + faint plank seams + blue rim */
    poly(x, [[X(-UH, BY), BY], [X(UH, BY), BY], [X(UH, FY), FY], [X(-UH, FY), FY]], '#ede6d6', INK, 3);
    for (i = 1; i < 6; i++) { var yy = BY + (FY - BY) * i / 6; x.beginPath(); x.moveTo(X(-UH, yy), yy); x.lineTo(X(UH, yy), yy); x.strokeStyle = 'rgba(150,134,100,.30)'; x.lineWidth = 2; x.stroke(); }
    [[-1], [1]].forEach(function (S) { x.beginPath(); x.moveTo(X(S[0] * (UH - 8), BY), BY); x.lineTo(X(S[0] * (UH - 8), FY), FY); x.strokeStyle = '#3660bd'; x.lineWidth = 5; x.stroke(); });
    x.beginPath(); x.moveTo(X(-UH, FY - 3), FY - 3); x.lineTo(X(UH, FY - 3), FY - 3); x.strokeStyle = '#3660bd'; x.lineWidth = 5; x.stroke();
    /* corner posts (the ropes themselves are drawn by ROOMS.gym.ropes: they sway when a hit lands; a reduced-motion player gets them painted here) */
    gymPost(x, G, -UH, BY, '#c73239'); gymPost(x, G, UH, BY, '#2d61c8'); gymPost(x, G, -UH, FY, '#2d61c8'); gymPost(x, G, UH, FY, '#c73239');
    if (rmOn()) gymRopes(x, G, 0, null);
    pool(x, 360, 120, 420, 160, '255,236,190', 0.26); pool(x, 360, 560, 380, 300, '255,236,190', 0.12); vign(x, 0.46); },
  ropes: function (x, t, s) { if (!rmOn()) gymRopes(x, gymGeo(), t, s); },
  lights: [[200, 66, '255,226,160', 150, 0.2, 'flick'], [410, 66, '255,226,160', 150, 0.2, 'flick'], [600, 66, '255,226,160', 130, 0.17, 'flick']],
  cones: [[200, 44, 18, 0.14], [410, 44, 18, 0.14], [600, 44, 18, 0.14]], motes: 26, moteR: [3, 6], mood: 'dust' };
/* 12. the freight depot (Kagero's men; a Tower enemy type later) */
ROOMS.depot = { name: 'Freight depot', paint: function (x) {
    sky(x, '#121626', '#283048', 20); for (var i = 0; i < 5; i++) { R(x, i * 150, 120, 140, 210, ['#4a5a6a', '#6a4a3a', '#3a5a4a', '#5a5a6a', '#6a5a3a'][i]); for (var j = 0; j < 6; j++) R(x, i * 150 + 10 + j * 22, 130, 6, 190, 'rgba(0,0,0,.18)', 0); R(x, i * 150 + 40, 170, 60, 30, '#8a8a90'); txt(x, '\u25b2', i * 150 + 70, 186, 20, '#3a3a40'); }
    R(x, 0, 90, WD, 14, '#c8a030'); for (i = 0; i < 12; i++) poly(x, [[i * 60, 90], [i * 60 + 30, 90], [i * 60 + 18, 104], [i * 60 - 12, 104]], '#1a1a1a', 0);
    floor(x, { kind: 'asphalt', far: '#3a3e4a', near: '#1c1e26', lanes: [140, 580], paint: 'rgba(230,190,60,.5)' });
    pool(x, 200, 40, 160, 80, '210,230,255', 0.4); pool(x, 520, 40, 160, 80, '210,230,255', 0.4); wet(x, [[200, 0, 80, '200,220,255', 0.2], [520, 0, 80, '200,220,255', 0.2]], 0.6); vign(x, 0.6); },
  lights: [[200, 30, '220,236,255', 120, 0.3, 'lamp'], [520, 30, '220,236,255', 120, 0.3, 'lamp']], rain: 30, mood: 'rain', sweep: 1, feet: 82 /* hotfix t4648u: Depot Dock Hand stood with his feet on the container doors (~16px above the floor seam); 82 puts them on the concrete floor */ };
/* 13. the arcade / game centre (landmark bosses) */
ROOMS.arcade = { name: 'Arcade / game centre (landmarks)', paint: function (x) {
    R(x, 0, 0, WD, H0, '#16122a', 0);
    for (var i = 0; i < 6; i++) { var X = 20 + i * 116; R(x, X, 90, 96, 240, ['#c83a6a', '#3a7ac8', '#e0a030', '#3ab88a', '#8a3ac8', '#c85a3a'][i]); R(x, X + 10, 110, 76, 70, '#0a0a14'); R(x, X + 14, 114, 68, 62, ['#ff8ab8', '#8ad0ff', '#ffe08a', '#8affd0', '#d08aff', '#ffb08a'][i], 0); R(x, X + 10, 200, 76, 30, '#1a1a24'); x.beginPath(); x.arc(X + 30, 215, 6, 0, 6.28); x.fillStyle = '#ff4040'; x.fill(); }
    neon(x, 180, 20, 360, 56, 'GAME KITSUNE', '255,90,200', 32);
    floor(x, { kind: 'tile', far: '#2a2240', near: '#120e1e', line: 'rgba(120,200,255,.2)', cols: 10, rows: 14 });
    wet(x, [[68, 0, 60, '255,120,180', 0.2], [300, 0, 60, '255,220,120', 0.2], [532, 0, 60, '200,140,255', 0.2], [648, 0, 60, '255,170,120', 0.2]], 0.5); vign(x, 0.55); },
  lights: [], neon: [[360, 48, 220, '255,90,200']], screens: [[68, 145], [184, 145], [300, 145], [416, 145], [532, 145], [648, 145]], motes: 14, mood: 'club' };
/* 14. GGD-388 D5 part 2: Neon Game Center floor and back rooms (gc_back: gc, gccard, gccam). The room's own palette: the navy wall, the cyan neon strip
 * along the cabinet bases, four cabinets in the floor's colours (shooter, fighter, Ember Run, Chuo Crisis), Jin's HIGH SCORE board, the indigo carpet with
 * its scattered stars and swirls. Painted once into the still; the moving layer is the shared neon + screen glow sprites only (60 FPS). Jin's own fight
 * in the prize room keeps its own stage (P6.BT.gcback, ctx.j6bt). Feet: GROUND_DEF (the shared floor seam H0). */
ROOMS.gamecenter = { name: 'Neon Game Center \u00b7 floor and back rooms', paint: function (x) {
    x.fillStyle = lg(x, 0, H0, '#10163a', '#1c1846'); x.fillRect(0, 0, WD, H0);
    for (var i = 0; i < 18; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.06)'; x.fillRect(i * 40, 70, 40, H0 - 70); }
    x.fillStyle = '#ff5ac8'; x.fillRect(0, 62, WD, 3); x.save(); x.shadowColor = '#ff5ac8'; x.shadowBlur = 14; x.fillRect(0, 62, WD, 3); x.restore();
    x.save(); x.shadowColor = 'rgb(90,216,255)'; x.shadowBlur = 20; txt(x, 'NEON GAME CENTER', 250, 34, 30, 'rgb(90,216,255)'); x.restore(); txt(x, 'NEON GAME CENTER', 250, 34, 30, 'rgba(255,255,255,.8)');
    var CB = [['#6a2e7a', '#ff7ad0', 'SHOOTER'], ['#7a4a22', '#ffb060', 'SHOWDOWN'], ['#6a6a20', '#ffe070', 'EMBER RUN'], ['#7a2232', '#ff6a7a', 'CHUO CRISIS']];
    CB.forEach(function (c, k) { var X = 16 + k * 112, Y = 100;
      R(x, X, Y, 100, 222, c[0]); R(x, X + 6, Y + 6, 88, 22, c[1]); txt(x, c[2], X + 50, Y + 17, 11, '#1a1020', '900 ');
      R(x, X + 10, Y + 36, 80, 66, '#0a0a18'); x.fillStyle = lg(x, Y + 40, Y + 98, c[1], '#1a1040'); x.globalAlpha = 0.55; x.fillRect(X + 14, Y + 40, 72, 58); x.globalAlpha = 1;
      for (var s = 0; s < 4; s++) { x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(X + 14, Y + 46 + s * 13, 72, 2); }
      R(x, X + 6, Y + 112, 88, 30, '#2a2436'); [[22, '#ff4060'], [40, '#40a0ff'], [58, '#ffd040'], [76, '#60e080']].forEach(function (b) { x.beginPath(); x.arc(X + b[0], Y + 127, 5, 0, 6.28); x.fillStyle = b[1]; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.5; x.stroke(); });
      R(x, X + 30, Y + 160, 40, 26, '#14101c'); txt(x, '\u00a5100', X + 50, Y + 173, 10, '#ffd860', '800 '); });
    R(x, 470, 96, 236, 150, '#0c1022'); x.strokeStyle = '#ffd860'; x.lineWidth = 3; x.strokeRect(474, 100, 228, 142);
    x.save(); x.shadowColor = '#ffd860'; x.shadowBlur = 10; txt(x, 'HIGH SCORE', 588, 120, 18, '#ffe8a0'); x.restore();
    ['1. JIN 999990', '2. JIN 984200', '3. JIN 977700', '4. JIN 960010', '5. JIN 955550'].forEach(function (s, k) { txt(x, s, 588, 146 + k * 19, 14, k ? '#e8e2f4' : '#ffd860', '800 '); });
    R(x, 520, 254, 140, 68, '#2c2a3a'); txt(x, 'STAFF ONLY', 590, 272, 12, '#ff6a6a', '900 '); R(x, 560, 284, 40, 38, '#3e3a4c');
    x.fillStyle = '#5ad8ff'; x.fillRect(0, H0 - 8, WD, 4); x.save(); x.shadowColor = '#5ad8ff'; x.shadowBlur = 16; x.fillRect(0, H0 - 8, WD, 4); x.restore();
    x.fillStyle = lg(x, H0, HT, '#24205a', '#0c0a22'); x.fillRect(0, H0, WD, HT - H0);
    var r = seed(41), SC = ['255,90,200', '90,216,255', '255,216,96', '170,120,255'];
    for (i = 0; i < 220; i++) { var q = Math.pow(r(), 1.25), y = H0 + 8 + q * (HT - H0 - 8), xx = r() * WD, sz = 2.5 + q * 9, col = SC[(r() * 4) | 0];
      x.fillStyle = 'rgba(' + col + ',' + (0.22 + r() * 0.3) + ')';
      if (r() < 0.6) { x.beginPath(); for (var a = 0; a < 10; a++) { var rad = a % 2 ? sz * 0.45 : sz, an = a * 0.6283 - 1.5708; x.lineTo(xx + Math.cos(an) * rad, y + Math.sin(an) * rad * 0.7); } x.closePath(); x.fill(); }
      else { x.strokeStyle = 'rgba(' + col + ',' + (0.18 + r() * 0.2) + ')'; x.lineWidth = 1 + q * 2.5; x.beginPath(); x.arc(xx, y, sz * 1.6, 0.3, 2.4); x.stroke(); } }
    pool(x, 66, H0 + 10, 90, 30, '255,122,208', 0.32); pool(x, 178, H0 + 10, 90, 30, '255,176,96', 0.3); pool(x, 290, H0 + 10, 90, 30, '255,224,112', 0.28); pool(x, 402, H0 + 10, 90, 30, '255,106,122', 0.3); pool(x, 588, H0 + 6, 120, 30, '90,216,255', 0.3);
    wet(x, [[66, 0, 50, '255,122,208', 0.12], [290, 0, 50, '255,224,112', 0.1], [588, 0, 70, '90,216,255', 0.12]], 0.4); vign(x, 0.55); },
  lights: [], neon: [[250, 34, 180, '90,216,255'], [360, 322, 260, '90,216,255']], screens: [[66, 169], [178, 169], [290, 169], [402, 169]], motes: 10, mood: 'club', gradeTop: 'rgba(160,200,255,.28)', gradeBot: 'rgba(70,30,120,.4)' };
root.BT_ROOMS = ROOMS;
/* ---------- the moving layer ---------- */
function sprite(col, r) { var c = document.createElement('canvas'); c.width = c.height = r * 2; var g = c.getContext('2d'), rg = g.createRadialGradient(r, r, 0, r, r, r); rg.addColorStop(0, 'rgba(' + col + ',1)'); rg.addColorStop(0.4, 'rgba(' + col + ',.35)'); rg.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = rg; g.fillRect(0, 0, r * 2, r * 2); return c; }
var SPR = {}; function spr(col, r) { var k = col + r; return SPR[k] || (SPR[k] = sprite(col, r)); }
var STEAM = null; function steamSpr() { if (STEAM) return STEAM; STEAM = sprite('250,248,240', 32); return STEAM; }
/* dust that only shows inside the lamps' light shafts: respawn a mote somewhere in a random shaft */
function moteCone(R0, p, anyY) { var C = R0.cones[(Math.random() * R0.cones.length) | 0], y = anyY ? rr(0, 80, 820) : rr(0, 640, 840); p.x = C[0] + rr(0, -1, 1) * (C[2] + (y - C[1]) * C[3]); p.y = y; p.cx = C; }
function mkState(R0) { var s = { steam: [], rain: [], motes: [], embers: [] }, i;
  (R0.steam || []).forEach(function (p) { for (i = 0; i < 2; i++) s.steam.push({ o: p, life: Math.random() * 2.5, max: rr(0, 2.2, 3.2) }); });
  for (i = 0; i < (R0.rain || 0); i++) s.rain.push({ x: Math.random() * 820 - 60, y: Math.random() * HT, v: rr(0, 900, 1250), l: rr(0, 22, 40), a: rr(0, 0.18, 0.34) });
  for (i = 0; i < (R0.motes || 0); i++) { var mo = { x: Math.random() * WD, y: rr(0, 120, HT), vx: rr(0, -6, 6), vy: -rr(0, 4, 14), ph: Math.random() * 6.28, r: R0.moteR ? rr(0, R0.moteR[0], R0.moteR[1]) : rr(0, 6, 12) }; if (R0.cones) moteCone(R0, mo, true); s.motes.push(mo); }
  for (i = 0; i < (R0.embers || 0); i++) s.embers.push({ x: rr(0, 300, 420), y: rr(0, 160, 260), vx: rr(0, -30, 30), vy: -rr(0, 30, 80), life: Math.random() * 3, max: rr(0, 1.6, 3.2) });
  return s; }
function fx(x, R0, s, t, dt) { var i, p;
  x.save(); x.globalCompositeOperation = 'lighter';
  (R0.lights || []).forEach(function (L, k) { var fl = L[5] === 'flick' ? (0.93 + 0.05 * Math.sin(t * 7.3 + k * 1.9) - (function (u) { return u < 0.045 ? 0.4 * Math.abs(Math.sin(u * 70)) : 0; })((t * 0.43 + k * 0.31) % 1)) : L[5] === 'fire' ? 0.75 + 0.25 * Math.sin(t * 9 + k) * Math.sin(t * 5.3) : L[5] === 'lantern' ? 0.88 + 0.12 * Math.sin(t * 1.7 + k * 1.3) : 0.94 + 0.06 * Math.sin(t * 1.1 + k); x.globalAlpha = L[4] * fl * 2.2; var sp = spr(L[2], 64), rad = L[3]; x.drawImage(sp, L[0] - rad, L[1] - rad, rad * 2, rad * 2); });
  (R0.neon || []).forEach(function (N, k) { var on = (Math.sin(t * 23 + k * 7) > -0.96) && !(((t * 1.3 + k) % 6) > 5.82); x.globalAlpha = on ? 0.42 : 0.08; var sp = spr(N[3], 64); x.drawImage(sp, N[0] - N[2], N[1] - N[2] * 0.6, N[2] * 2, N[2] * 1.2); });
  (R0.screens || []).forEach(function (S2, k) { x.globalAlpha = 0.25 + 0.2 * Math.max(0, Math.sin(t * 3 + k * 2.1)); x.drawImage(spr('200,230,255', 64), S2[0] - 50, S2[1] - 44, 100, 88); });
  if (R0.beams) for (i = 0; i < R0.beams; i++) { var a = Math.sin(t * 0.6 + i * 2.1) * 0.5; x.save(); x.translate(180 + i * 180, 0); x.rotate(a); var g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, 'rgba(' + ['200,110,255', '255,90,200', '120,200,255'][i] + ',.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = 1; x.fillStyle = g; x.beginPath(); x.moveTo(-10, 0); x.lineTo(10, 0); x.lineTo(120, 900); x.lineTo(-120, 900); x.fill(); x.restore(); }
  if (R0.sweep) { var sx = 360 + Math.sin(t * 0.5) * 300; x.globalAlpha = 0.18; x.drawImage(spr('220,236,255', 64), sx - 160, 600, 320, 260); }
  for (i = 0; i < s.motes.length; i++) { p = s.motes[i]; p.x += (p.vx + Math.sin(t + p.ph) * 4) * dt; p.y += p.vy * dt; if (R0.cones) { var Cc = p.cx, hw = Cc[2] + (p.y - Cc[1]) * Cc[3], dxm = Math.abs(p.x - Cc[0]); if (p.y < 70 || dxm > hw) { moteCone(R0, p, false); continue; } x.globalAlpha = (0.3 + 0.35 * Math.sin(t * 2.2 + p.ph)) * Math.min(1, (hw - dxm) / (hw * 0.4 + 1)); x.drawImage(spr('255,236,190', 16), p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); continue; }
    if (p.y < 80) { p.y = HT; p.x = Math.random() * WD; } x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2.2 + p.ph); x.drawImage(spr(R0.mood === 'club' ? '220,160,255' : '255,236,190', 16), p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
  for (i = 0; i < s.embers.length; i++) { p = s.embers[i]; p.life += dt; p.x += (p.vx + Math.sin(t * 3 + i) * 12) * dt; p.y += p.vy * dt; if (p.life > p.max) { p.x = rr(0, 300, 420); p.y = rr(0, 180, 250); p.life = 0; } var k2 = 1 - p.life / p.max; x.globalAlpha = k2; x.drawImage(spr('255,150,50', 8), p.x - 5, p.y - 5, 10, 10); }
  x.restore();
  if (R0.ropes) { var RH = root.FFF_RINGHIT; if (RH && RH !== s.hs) { s.hs = RH; s.hit = { t: t, side: RH.side }; } x.save(); x.globalAlpha = 1; R0.ropes(x, t, s); x.restore(); } /* the swaying ring ropes */
  for (i = 0; i < s.steam.length; i++) { p = s.steam[i]; p.life += dt; if (p.life > p.max) p.life = 0; var q = p.life / p.max, al = Math.min(1, q * 4) * (1 - q) * 0.38, rad2 = 26 + q * 90; x.globalAlpha = al; x.drawImage(steamSpr(), p.o[0] - rad2 + Math.sin(t + i) * 12 * q, p.o[1] - q * 260 - rad2, rad2 * 2, rad2 * 2); }
  x.globalAlpha = 1;
  if (s.rain.length) { x.strokeStyle = 'rgba(200,215,255,.3)'; x.lineWidth = 2; x.beginPath(); for (i = 0; i < s.rain.length; i++) { p = s.rain[i]; p.y += p.v * dt; p.x += p.v * 0.12 * dt; if (p.y > HT) { p.y = -40; p.x = Math.random() * 820 - 60; } x.moveTo(p.x, p.y); x.lineTo(p.x - p.l * 0.12, p.y - p.l); } x.stroke();
    x.strokeStyle = 'rgba(210,225,255,.22)'; x.lineWidth = 1.5; for (i = 0; i < 6; i++) { var rx = (i * 137 + Math.floor(t * 3) * 71) % WD, ry = 520 + ((i * 211 + Math.floor(t * 3) * 53) % 700), rk = (t * 3) % 1; x.beginPath(); x.ellipse(rx, ry, 6 + rk * 22, (6 + rk * 22) * 0.3, 0, 0, 6.28); x.globalAlpha = 1 - rk; x.stroke(); } x.globalAlpha = 1; }
}
/* the painterly finish, once per room (still layer): brush grain on the floor, a soft bloom of the lights, a light grade */
function finish(x, R0) { var r = seed(99), i, c = document.createElement('canvas'); c.width = WD; c.height = HT; var g = c.getContext('2d'); g.drawImage(x.canvas, 0, 0);
  x.save(); for (i = 0; i < 1400; i++) { var y = H0 + Math.pow(r(), 0.8) * (HT - H0), X = r() * WD, l = 8 + (y - H0) / 22; x.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; x.lineWidth = 1 + (y - H0) / 400; x.beginPath(); x.moveTo(X, y); x.lineTo(X + l, y + rr(0, -1, 1)); x.stroke(); }
  for (i = 0; i < 500; i++) { var yy = r() * H0, xx = r() * WD; x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.04)'; x.fillRect(xx, yy, 6 + r() * 10, 2); }
  x.globalCompositeOperation = 'screen'; x.filter = 'blur(22px)'; x.globalAlpha = 0.38; x.drawImage(c, 0, 0); x.filter = 'none'; x.globalAlpha = 1;
  x.globalCompositeOperation = 'soft-light'; x.fillStyle = lg(x, 0, HT, R0.gradeTop || 'rgba(255,200,150,.35)', R0.gradeBot || 'rgba(60,40,120,.4)'); x.fillRect(0, 0, WD, HT); x.restore(); }

/* map FFF_BTROOM keys -> ROOMS.* */
var KEY = {
  c2_sento_hall: 'sento_hall', c2_sento_boiler: 'sento_boiler', c2_sento_kitchen: 'sento_kitchen', c2_sento_trophy: 'sento_trophy',
  c2_hotel_door: 'hotel_door', c2_west_wall: 'west_wall', c2_udon: 'udon', c2_lantern_alley: 'lantern_alley',
  c2_street: 'street', c2_club: 'club', c2_gym: 'gym', c2_depot: 'depot', c2_arcade: 'arcade', c2_gamecenter: 'gamecenter'
};
var stills = {}, st = {};
function has(k) { return !!(KEY[k] && ROOMS[KEY[k]]); }
function reset(k) { if (k) delete st[k]; else st = {}; }
function still(k) {
  if (stills[k]) return stills[k];
  var R0 = ROOMS[KEY[k]]; if (!R0) return null;
  var c = document.createElement('canvas'); c.width = WD; c.height = HT;
  var x = c.getContext('2d'); R0.paint(x); finish(x, R0);
  stills[k] = c; return c;
}
function drawFx(cx, k, t, dt) {
  var R0 = ROOMS[KEY[k]]; if (!R0) return;
  if (!st[k]) st[k] = mkState(R0);
  fx(cx, R0, st[k], t, dt);
}
/* pick a Ch2 backdrop from the fight's story ctx; '0' = no painted room (roof); gekko_cafe is left to the cafe hook */
function room(story) {
  var ctx = (story && story.ctx) || {}, dgk = String(ctx.dgk || ''), nqk = String(ctx.nqk || ''), c2lm = ctx.c2lm || '';
  var rm = '', inside = ctx.dgm || '';
  try { if (typeof c2Room === 'function') rm = c2Room() || ''; } catch (e) {}
  try { if (!inside && root.WORLD_API && WORLD_API.posX) inside = WORLD_API.posX().inside || ''; } catch (e2) {}
  if (ctx.n13cafe || rm === 'gekko' || inside === 'c2_gekko') return 'gekko_cafe';
  if (c2lm === 'roof' || rm === 'roof' || inside === 'c2_roof' || ctx.c2boss || /lm_roof/.test(dgk)) return '0';
  if (nqk === 'nq_u' || /^nq_u_/.test(dgk) || rm === 'sentoU' || inside === 'c2_nq_sentoU') return 'c2_sento_kitchen';
  if (nqk === 'nq_k' || /^nq_k_/.test(dgk) || rm === 'sentoK' || inside === 'c2_nq_sentoK') return 'c2_sento_trophy';
  if (nqk === 'nq_d' || /^nq_d_/.test(dgk) || nqk === 'nq_x' || /^nq_x_/.test(dgk)) return 'c2_street';
  if (/^nq_c\d/.test(dgk)) return 'c2_hotel_door';
  if (/^nq_p\d/.test(dgk)) return 'c2_west_wall';
  if (c2lm === 'sento' || dgk === 'lm_sento_boss') return 'c2_sento_boiler';
  if (c2lm === 'depot' || dgk === 'lm_depot_boss' || rm === 'depot' || inside === 'c2_depot') return 'c2_depot';
  if (c2lm === 'arcade' || dgk === 'lm_arcade_boss' || rm === 'arcade' || inside === 'c2_arcade') return 'c2_arcade';
  if (c2lm === 'game' || dgk === 'lm_game_boss' || rm === 'game' || inside === 'c2_game') return 'c2_arcade';
  if (rm === 'gc' || rm === 'gccard' || rm === 'gccam') return 'c2_gamecenter'; /* GGD-388 D5: the Game Center floor and back rooms (Jin's prize-room fight keeps its own stage through ctx.j6bt) */
  if (ctx.c2spar || dgk === 'spar' || rm === 'gym' || inside === 'c2_gym') return 'c2_gym';
  if (ctx.ckOffice || dgk === 'ck6' || /^ckcatch/.test(dgk) || rm === 'club' || rm === 'ckback' || inside === 'c2_club' || inside === 'c2_ckback' || dgk === 'bouncer1' || /bouncer/.test(dgk)) return 'c2_club';
  if (rm === 'sento' || inside === 'c2_sento') return 'c2_sento_hall';
  if (rm === 'udon' || inside === 'c2_nq_udon' || dgk === 'punk1' || ctx.n13look || /^n13_look/.test(dgk)) return 'c2_udon'; /* v6.5.65: the Lookout Corner fights are on the udon block */
  if (rm === 'hotel' || inside === 'c2_nq_hotel') return 'c2_hotel_door';
  if (dgk === 'enforcer' || dgk === 'banre' || ctx.enfDoom || ctx.c2ban || ctx.banF || ctx.hbF || /^alley/.test(dgk)) return 'c2_lantern_alley';
  if (ctx.c2sq || /^sq_/.test(dgk)) return (rm === 'club' || rm === 'ckback') ? 'c2_club' : 'c2_street';
  if (ctx.c2fac || ctx.laneAmb || ctx.amb || ctx.dg === 'c2' || rm === 'town' || inside === 'c2_town') return 'c2_street';
  return '0';
}
/* FACSTAGE_BEGIN faculty-stage
 * Faculty (Staff Room annex) battle backdrop. Same engine as the other painted stages: Canvas2D, flat cel style (ink outlines, two-tone
 * shading, light pools), 720x1280 image space, floor seam H0=330, painted ONCE into the cached still; the moving layer (ROOMS.faculty.ropes,
 * the room's custom hook that fx() already calls once per frame) draws only cheap sprites: tube flicker, clock hands, window dust, kettle steam,
 * monitor glow. No new loop. Fighters stand in the centre lane (image x 250-470); every piece of furniture is on the wall line or on the
 * side rows outside that lane. Registered as stage key 'fac_staff' (FFF_BTROOM returns it for dg:'staff' fights, see btRoomOf). */
var FMIR = false, FANC = null, FS = 1.5; /* FANC: scale a piece around its inner front corner (the fighters are drawn at one size at every depth, so the furniture is blown up to stay in scale with them) */
function facK(y) { return (y + 260) / 1540; }
function facP(u, y, z) { if (FANC) { u = FANC[0] + (u - FANC[0]) * FS; y = FANC[1] + (y - FANC[1]) * FS; z *= FS; } var k = facK(y); return [360 + ((FMIR ? 720 - u : u) - 360) * k, y - z * k]; }
function facQ(x, pts, fill, ink, lw) { poly(x, pts.map(function (p) { return facP(p[0], p[1], p[2]); }), fill, ink, lw); }
function facLW(y) { return Math.max(1.6, 3.2 * facK(y)); }
/* a box: front (toward the camera), side (toward the aisle, +u) and top; c = {top, front, side} */
function facBox(x, u0, u1, y0, y1, z0, z1, c) {
  var lw = facLW(y1), q = [facP(u0, y0, z1), facP(u1, y0, z1), facP(u0, y1, z0), facP(u1, y1, z0), facP(u0, y1, z1), facP(u1, y1, z1), facP(u1, y0, z0)];
  FAC_BOX.push([Math.min.apply(0, q.map(function (p) { return p[0]; })), Math.min.apply(0, q.map(function (p) { return p[1]; })), Math.max.apply(0, q.map(function (p) { return p[0]; })), Math.max.apply(0, q.map(function (p) { return p[1]; }))]);
  facQ(x, [[u1, y1, z0], [u1, y0, z0], [u1, y0, z1], [u1, y1, z1]], c.side, INK, lw);
  facQ(x, [[u0, y1, z0], [u1, y1, z0], [u1, y1, z1], [u0, y1, z1]], c.front, INK, lw);
  facQ(x, [[u0, y0, z1], [u1, y0, z1], [u1, y1, z1], [u0, y1, z1]], c.top, INK, lw); }
function facFlat(x, pts, fill, ink) { facQ(x, pts, fill, ink === undefined ? 0 : ink, 1.5); }
function facBack(yF, s) { return yF - 0.62 * s * facK(yF); }
var FAC_SCR = [], FAC_BOX = []; /* FAC_BOX: image-space bounds of every piece of floor furniture (read by tools/faculty/stage/test_stage.py) */
/* one staff desk in the left-row frame (the right row mirrors it): top slab, drawer pedestal at the back, thin front leg panel, knee gap.
 * yF = front edge, s = world depth, uIn = inner (aisle) edge, v = look: {mon, papers, mug, kb, tilt} */
function facDesk(x, mir, uIn, yF, s, v) {
  FMIR = mir; FANC = [uIn, yF]; var w = 84, u1 = uIn, u0 = uIn - w, y1 = yF, y0 = facBack(yF, s), ym = y0 + (y1 - y0) * 0.42, k = facK(yF);
  var D = { top: '#d3d6d8', front: '#9ca2aa', side: '#7b828c' }, PED = { top: '#d3d6d8', front: '#8a919b', side: '#6f7681' };
  /* floor shadow */
  facFlat(x, [[u0 - 6, y1 + 6, 0], [u1 + 26, y1 + 6, 0], [u1 + 26, y0 - 4, 0], [u0 - 6, y0 - 4, 0]], 'rgba(18,22,26,.26)');
  /* knee gap (dark) under the slab */
  facQ(x, [[u1, y1 - 6, 0], [u1, ym, 0], [u1, ym, 64], [u1, y1 - 6, 64]], '#2b3038', INK, 2);
  facBox(x, u0, u1, y0, ym, 0, 64, PED);                       /* drawer pedestal */
  facBox(x, u0, u1, y1 - 7 * k, y1, 0, 64, D);                 /* front leg panel */
  /* drawers on the pedestal's aisle face */
  [14, 32, 50].forEach(function (z) { facQ(x, [[u1, ym - 3, z - 6], [u1, y0 + 3, z - 6], [u1, y0 + 3, z + 6], [u1, ym - 3, z + 6]], 'rgba(255,255,255,.1)', 'rgba(20,24,30,.55)', 1.6);
    var h = facP(u1, (y0 + ym) / 2, z); x.fillStyle = '#d7d9dc'; x.fillRect(h[0] - 1.4 * k * 2, h[1] - 1, 5 * k * 2, 2.2); });
  facBox(x, u0 - 4, u1 + 6, y0 - 3, y1 + 2, 64, 72, D);        /* top slab, a little overhang */
  /* things on the desk: monitor at the back (screen toward the camera, lit), keyboard in front of it, papers and a mug */
  var ty = 72, Y = function (f) { return y0 + (y1 - y0) * f; }, th = function (f) { return 7 * facK(Y(f)) * 0.62; };
  if (v.mon) { var cu = u0 + 34, by = Y(0.1), bt = th(0.1);
    facBox(x, cu - 9, cu + 9, by + bt * 0.3, by + bt * 1.6, ty, ty + 7, { top: '#4a505a', front: '#2a2e36', side: '#242830' });                       /* stand */
    facBox(x, cu - 25, cu + 25, by, by + bt, ty + 9, ty + 41, { top: '#555b66', front: '#262a31', side: '#1e2228' });                              /* monitor body */
    var sy = by + bt, sp = [[cu - 22, sy, ty + 12], [cu + 22, sy, ty + 12], [cu + 22, sy, ty + 38], [cu - 22, sy, ty + 38]];
    var a0 = facP(cu, sy, ty + 12), a1 = facP(cu, sy, ty + 38), g = x.createLinearGradient(0, a1[1], 0, a0[1]); g.addColorStop(0, v.scr || '#8fd0ee'); g.addColorStop(1, '#2f6f9a'); facQ(x, sp, g, 'rgba(10,14,20,.75)', 1.4);
    [0.28, 0.46, 0.64, 0.8].forEach(function (f, fi) { var l0 = facP(cu - 18, sy, ty + 12 + 26 * f), l1 = facP(cu - 18 + (fi % 2 ? 26 : 34 - fi * 3), sy, ty + 12 + 26 * f); x.beginPath(); x.moveTo(l0[0], l0[1]); x.lineTo(l1[0], l1[1]); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = Math.max(1, 1.7 * k); x.stroke(); });
    var c = facP(cu, sy, ty + 25); FAC_SCR.push([c[0], c[1], 34 * k * 1.6 * FS, v.scr || '#8fd0ee']); }
  if (v.kb) { var ky = Y(0.4); facBox(x, u0 + 14, u0 + 54, ky, ky + 14 * facK(ky) * 0.62, ty, ty + 2.5, { top: '#e8e9ec', front: '#9ea3a9', side: '#868b92' }); }
  if (v.papers) for (var i = 0; i < v.papers; i++) { var pf = 0.66 + (i % 2) * 0.2, py = Y(pf), pu = u0 + 6 + (i % 3) * 24, hh = 2 + (i + 1) % 3 * 2;
    facBox(x, pu, pu + 26, py, py + 20 * facK(py) * 0.7, ty, ty + hh, { top: '#fbfaf3', front: '#d8d6cc', side: '#c4c2b8' });
    var pl = facP(pu + 4, py + 3, ty + hh); x.fillStyle = 'rgba(70,80,100,.4)'; x.fillRect(pl[0], pl[1], 9 * facK(py) * 2, 1.2); }
  if (v.mug) { var my = Y(0.52); facBox(x, u0 + 66, u0 + 76, my, my + 9 * facK(my) * 0.62, ty, ty + 9, { top: '#f2efe6', front: v.mug, side: v.mug }); }
  if (v.tilt) { var ly = y0 + (y1 - y0) * 0.1; facBox(x, u0 + 6, u0 + 20, ly, ly + 12 * facK(ly) * 0.62, ty, ty + 14, { top: '#c04a3c', front: '#9a382e', side: '#7a2c24' }); }  /* a tray of files */
  FMIR = false; FANC = null; }
/* the office chair that stands at the aisle end of a desk, pulled out a little */
function facChair(x, mir, uIn, yF, col) {
  FMIR = mir; FANC = [uIn, yF]; var k = facK(yF), cs = 46, u0 = uIn + 10, u1 = u0 + cs, y1 = yF - 6 * k, y0 = facBack(y1, cs), C = col || { top: '#6a889c', front: '#4c6a7e', side: '#3d5767' };
  facFlat(x, [[u0 - 4, y1 + 5, 0], [u1 + 14, y1 + 5, 0], [u1 + 14, y0 - 3, 0], [u0 - 4, y0 - 3, 0]], 'rgba(18,22,26,.24)');
  facBox(x, u0 + 14, u0 + 26, y0 + (y1 - y0) * 0.4, y0 + (y1 - y0) * 0.6, 0, 34, { top: '#3a3f47', front: '#2b2f36', side: '#242830' });
  facBox(x, u0 - 2, u1 + 2, y0, y1, 34, 44, C);                        /* seat */
  facBox(x, u1 - 2, u1 + 6, y0 + 2, y1 - 2, 44, 92, { top: C.top, front: C.front, side: C.side });  /* back rest on the aisle side */
  FMIR = false; FANC = null; }
FAC_SCR = [];
ROOMS.faculty = { name: 'Staff room · faculty', feet: 60, boxes: FAC_BOX, paint: function (x) {
    FAC_SCR.length = 0; FAC_BOX.length = 0;
    var i, r = seed(41), h0 = H0, vp0 = VP; H0 = 330; VP = [360, -260];
    /* ---- the back wall: plaster, sage wainscot, rail, ceiling strip ---- */
    x.fillStyle = lg(x, 0, H0, '#f3ead2', '#dccfae'); x.fillRect(0, 0, WD, H0);
    for (i = 0; i < 38; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.13)' : 'rgba(120,96,50,.07)'; x.beginPath(); x.ellipse(r() * WD, 40 + r() * 200, 20 + r() * 60, 6 + r() * 14, 0, 0, 6.28); x.fill(); }
    R(x, 0, 250, WD, 80, lg(x, 250, H0, '#86a090', '#6f8878'), 0);
    for (i = 0; i < 16; i++) { x.beginPath(); x.moveTo(i * 48, 256); x.lineTo(i * 48, H0); x.strokeStyle = 'rgba(20,40,30,.28)'; x.lineWidth = 2; x.stroke(); x.beginPath(); x.moveTo(i * 48 + 3, 256); x.lineTo(i * 48 + 3, H0); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1.5; x.stroke(); }
    R(x, 0, 246, WD, 10, '#ece5cf', INK, 2.5); R(x, 0, H0 - 12, WD, 12, '#4e5456', 0); x.beginPath(); x.moveTo(0, H0 - 12); x.lineTo(WD, H0 - 12); x.strokeStyle = INK; x.lineWidth = 2; x.stroke();
    R(x, 0, 0, WD, 20, '#c3bca8', 0); x.beginPath(); x.moveTo(0, 20); x.lineTo(WD, 20); x.strokeStyle = INK; x.lineWidth = 3; x.stroke();
    /* ---- ceiling fluorescent fixtures (the tubes flicker in the moving layer) ---- */
    [[96, 232], [388, 232]].forEach(function (F) { R(x, F[0], 2, F[1], 17, '#cfc9b6', INK, 2.5); R(x, F[0] + 8, 6, F[1] - 16, 9, '#f8fcff', 0); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(F[0] + 12, 7, F[1] - 24, 2.4); });
    /* ---- back door (left) with BACK DOOR + EXIT signs ---- */
    R(x, 60, 80, 108, H0 - 80 - 12, '#4a3220'); R(x, 68, 88, 92, H0 - 88 - 12, lg(x, 88, H0, '#a06f43', '#7c4f2c'), INK, 2.5);
    R(x, 78, 102, 72, 74, 'rgba(60,30,12,.28)', 'rgba(20,10,6,.6)', 2); R(x, 78, 188, 72, 66, 'rgba(60,30,12,.28)', 'rgba(20,10,6,.6)', 2);
    x.fillStyle = 'rgba(255,230,190,.14)'; x.fillRect(80, 104, 8, 70); x.fillRect(80, 190, 8, 62);
    x.beginPath(); x.arc(149, 214, 6, 0, 6.28); x.fillStyle = '#d8d2c2'; x.fill(); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); R(x, 138, 212, 14, 4, '#d8d2c2', INK, 1.5);
    R(x, 72, 300, 84, 14, '#9c9f9f', INK, 2);                                    /* kick plate */
    R(x, 68, 58, 92, 17, '#f7f4ea', INK, 2.2); txt(x, 'BACK DOOR', 114, 66.5, 11.5, '#23252b', '900 ');
    R(x, 72, 28, 84, 24, '#16944a', INK, 2.5); R(x, 76, 31, 76, 18, '#1fb35e', 0); txt(x, 'EXIT', 124, 40.5, 15, '#f4fff6', '900 ');
    poly(x, [[80, 40], [90, 34], [90, 38], [97, 38], [97, 42], [90, 42], [90, 46]], '#f4fff6', 0);
    /* ---- notice board ---- */
    R(x, 182, 54, 124, 14, '#e9e2cc', INK, 2); txt(x, 'STAFF NOTICES', 244, 61.5, 9.5, '#2d2a26', '900 ');
    R(x, 180, 72, 128, 142, '#5d3d25', INK, 3); R(x, 187, 79, 114, 128, lg(x, 79, 207, '#cf9f66', '#b3834b'), INK, 1.5);
    for (i = 0; i < 160; i++) { x.fillStyle = r() < 0.5 ? 'rgba(90,50,20,.18)' : 'rgba(255,230,180,.16)'; x.fillRect(188 + r() * 112, 80 + r() * 126, 2, 2); }
    [[194, 86, 36, 48, '#fbfaf2', -0.05], [236, 90, 28, 34, '#fff0a0', 0.05], [268, 84, 28, 44, '#f6c9d0', -0.03], [196, 142, 44, 30, '#fbfaf2', 0.04], [246, 138, 40, 50, '#d6ecf6', -0.04], [196, 178, 36, 24, '#fff0a0', 0.03], [262, 192, 30, 12, '#fbfaf2', -0.02]].forEach(function (P) {
      x.save(); x.translate(P[0] + P[2] / 2, P[1] + P[3] / 2); x.rotate(P[5]); x.fillStyle = 'rgba(40,24,10,.28)'; x.fillRect(-P[2] / 2 + 2, -P[3] / 2 + 2, P[2], P[3]); R(x, -P[2] / 2, -P[3] / 2, P[2], P[3], P[4], 'rgba(30,20,10,.7)', 1.6);
      x.strokeStyle = 'rgba(60,70,90,.45)'; x.lineWidth = 1.6; for (var q = 0; q < Math.floor(P[3] / 8); q++) { x.beginPath(); x.moveTo(-P[2] / 2 + 4, -P[3] / 2 + 8 + q * 7); x.lineTo(P[2] / 2 - 4 - (q % 3) * 4, -P[3] / 2 + 8 + q * 7); x.stroke(); }
      x.beginPath(); x.arc(0, -P[3] / 2 + 3.5, 2.6, 0, 6.28); x.fillStyle = q % 2 ? '#d3392d' : '#2f6fd0'; x.fill(); x.restore(); });
    /* ---- wall clock (hands are animated) ---- */
    x.beginPath(); x.arc(360, 88, 33, 0, 6.28); x.fillStyle = '#2a2d33'; x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke();
    x.beginPath(); x.arc(360, 88, 28, 0, 6.28); x.fillStyle = '#f7f4ea'; x.fill(); x.lineWidth = 1.6; x.stroke();
    for (i = 0; i < 12; i++) { var an = i * Math.PI / 6; x.beginPath(); x.moveTo(360 + Math.sin(an) * 22, 88 - Math.cos(an) * 22); x.lineTo(360 + Math.sin(an) * 26, 88 - Math.cos(an) * 26); x.strokeStyle = '#23252b'; x.lineWidth = i % 3 ? 1.5 : 3; x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(350, 76, 12, 6, -0.6, 0, 6.28); x.fill();
    if (rmOn()) { x.lineCap = 'round'; x.strokeStyle = '#1f2126'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(360, 88); x.lineTo(360 + Math.sin(1.9) * 15, 88 - Math.cos(1.9) * 15); x.stroke(); x.lineWidth = 2.6; x.beginPath(); x.moveTo(360, 88); x.lineTo(360 + Math.sin(3.8) * 22, 88 - Math.cos(3.8) * 22); x.stroke(); }  /* reduced motion: the hands are painted into the still */
    /* ---- window: blinds rolled up, daylight, a tree and rooftops ---- */
    R(x, 408, 56, 124, 186, '#f0ede2', INK, 3);
    var wg = lg(x, 64, 230, '#bfe6f8', '#f6fcff'); x.fillStyle = wg; x.fillRect(416, 64, 108, 166);
    poly(x, [[416, 200], [416, 172], [438, 164], [452, 178], [470, 160], [488, 176], [504, 168], [524, 180], [524, 230], [416, 230]], '#9ab4c2', 0);
    x.beginPath(); x.arc(486, 152, 20, 0, 6.28); x.fillStyle = '#6aa66a'; x.fill(); x.beginPath(); x.arc(474, 160, 16, 0, 6.28); x.fill(); x.beginPath(); x.arc(498, 162, 15, 0, 6.28); x.fill(); R(x, 483, 166, 6, 62, '#6b4a30', 0);
    x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(448, 112, 26, 7, 0, 0, 6.28); x.fill(); x.beginPath(); x.ellipse(470, 106, 16, 5, 0, 0, 6.28); x.fill();
    x.beginPath(); x.moveTo(470, 64); x.lineTo(470, 230); x.moveTo(416, 146); x.lineTo(524, 146); x.strokeStyle = '#f0ede2'; x.lineWidth = 6; x.stroke(); x.strokeStyle = INK; x.lineWidth = 1.4; x.stroke();
    R(x, 414, 64, 112, 30, '#e7e1cf', INK, 2); for (i = 0; i < 6; i++) { x.beginPath(); x.moveTo(416, 70 + i * 5); x.lineTo(524, 70 + i * 5); x.strokeStyle = 'rgba(80,70,50,.35)'; x.lineWidth = 1.4; x.stroke(); }
    R(x, 400, 240, 140, 10, '#e5dec9', INK, 2.5);
    R(x, 424, 226, 14, 14, '#b3643c', INK, 1.8); x.beginPath(); x.arc(431, 218, 8, 0, 6.28); x.fillStyle = '#4e8a52'; x.fill(); x.stroke(); /* a pot plant on the sill */
    /* ---- kettle counter, upper cabinet (right) ---- */
    R(x, 548, 70, 124, 96, '#b4ac98', INK, 3); R(x, 552, 74, 58, 88, '#c4bca8', INK, 2); R(x, 612, 74, 56, 88, '#c4bca8', INK, 2); R(x, 602, 112, 4, 18, '#5a5a5e', 0); R(x, 616, 112, 4, 18, '#5a5a5e', 0);
    R(x, 548, 170, 124, 66, '#d9e3dd', 0); x.strokeStyle = 'rgba(90,110,100,.4)'; x.lineWidth = 1.5; for (i = 0; i < 8; i++) { x.beginPath(); x.moveTo(548 + i * 16, 170); x.lineTo(548 + i * 16, 236); x.stroke(); } for (i = 0; i < 4; i++) { x.beginPath(); x.moveTo(548, 170 + i * 17); x.lineTo(672, 170 + i * 17); x.stroke(); }
    R(x, 540, 236, 140, 14, '#d6d9dc', INK, 3); R(x, 544, 250, 132, 80 - 12, '#8f98a2', INK, 3); R(x, 610, 252, 3, 66, 'rgba(20,24,30,.55)', 0); R(x, 592, 276, 12, 4, '#d8dadd', 0); R(x, 620, 276, 12, 4, '#d8dadd', 0);
    /* kettle: dark base, silver body, black lid knob and handle, spout on the left */
    R(x, 572, 226, 40, 10, '#2c3440', INK, 2);
    poly(x, [[574, 224], [578, 190], [592, 180], [606, 190], [610, 224]], '#cfd8de', INK, 2.6); poly(x, [[578, 190], [572, 178], [578, 177], [586, 188]], '#cfd8de', INK, 2.2);
    x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(582, 192, 5, 28); x.fillStyle = 'rgba(20,30,50,.22)'; x.fillRect(600, 192, 8, 30);
    R(x, 587, 176, 10, 5, '#23252b', 0); x.beginPath(); x.moveTo(609, 196); x.quadraticCurveTo(630, 198, 612, 220); x.strokeStyle = INK; x.lineWidth = 6; x.stroke(); x.strokeStyle = '#2f3138'; x.lineWidth = 3; x.stroke();
    x.beginPath(); x.arc(583, 202, 3, 0, 6.28); x.fillStyle = '#e04a3a'; x.fill();
    [[640, '#d9453a'], [655, '#f4f0e6'], [664, '#2c7a8e']].forEach(function (M, mi) { R(x, M[0], 222 - mi * 0, mi === 2 ? 11 : 13, 14, M[1], INK, 2); x.beginPath(); x.arc(M[0] + (mi === 2 ? 11 : 13), 229, 4, -1.4, 1.4); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); });
    R(x, 556, 220, 10, 16, '#c8a456', INK, 1.8); R(x, 556, 215, 10, 5, '#6a4a2a', 0);   /* a tea tin */
    /* ---- small wall items: fire extinguisher beside the door, waste bin ---- */
    R(x, 170, 222, 12, 40, '#c8302a', INK, 2); R(x, 172, 214, 8, 8, '#2c2f36', 0); R(x, 164, 258, 24, 8, 'rgba(0,0,0,.15)', 0);
    poly(x, [[182, 330 - 12], [182, 296], [210, 296], [210, 330 - 12]], '#7e8590', INK, 2.4); R(x, 180, 292, 32, 6, '#9aa1ab', INK, 2);
    /* ---- the floor ---- */
    floor(x, { kind: 'tile', far: '#aeb9ae', near: '#76847a', line: 'rgba(240,246,236,.5)', cols: 12, rows: 16, seed: 9 });
    /* worn tiles: a few cells a touch lighter or darker, scuffs, and a faintly darker walking lane down the middle (all in the still) */
    for (i = 0; i < 90; i++) { var cj = Math.floor(r() * 16), ci = -6 + Math.floor(r() * 24), ya = H0 + (HT - H0) * Math.pow(cj / 16, 1.55), yb = H0 + (HT - H0) * Math.pow((cj + 1) / 16, 1.55), ua = -360 + ci * 120, ub = ua + 120;
      poly(x, [[fx0(ua, ya), ya], [fx0(ub, ya), ya], [fx0(ub, yb), yb], [fx0(ua, yb), yb]], r() < 0.55 ? 'rgba(255,255,240,.07)' : 'rgba(40,52,46,.07)', 0); }
    for (i = 0; i < 46; i++) { var sy2 = H0 + 20 + Math.pow(r(), 0.8) * (HT - H0 - 40), sk = facK(sy2), sx2 = 120 + r() * 480; x.strokeStyle = 'rgba(60,66,64,.22)'; x.lineWidth = Math.max(1, 2.4 * sk); x.beginPath(); x.moveTo(sx2, sy2); x.lineTo(sx2 + (18 + r() * 30) * sk, sy2 - (r() - 0.5) * 6 * sk); x.stroke(); }
    x.fillStyle = lg(x, H0, HT, 'rgba(60,70,64,.0)', 'rgba(60,70,64,.10)'); poly(x, [[fx0(60, H0), H0], [fx0(660, H0), H0], [fx0(780, HT), HT], [fx0(-60, HT), HT]], x.fillStyle, 0);
    /* window light patch on the floor, falling toward the camera and a little left */
    x.save(); x.globalCompositeOperation = 'lighter';
    var pg = x.createLinearGradient(0, 336, 0, 700); pg.addColorStop(0, 'rgba(255,244,214,.34)'); pg.addColorStop(1, 'rgba(255,244,214,0)'); x.fillStyle = pg;
    x.beginPath(); x.moveTo(406, 336); x.lineTo(534, 336); x.lineTo(480, 700); x.lineTo(300, 700); x.closePath(); x.fill(); x.restore();
    /* ---- the desk rows (back to front), chairs at the aisle ends. Both sides stay clear of the fighter lane (x 250-470). ---- */
    facDesk(x, false, 96, 470, 150, { mon: 1, papers: 2, kb: 1, mug: '#d9453a', scr: '#8fd0ee' });
    facDesk(x, true, 96, 470, 150, { mon: 1, papers: 3, tilt: 1, mug: '#2c7a8e', scr: '#9fe0c0' });
    facChair(x, false, 96, 468);
    facChair(x, true, 96, 480, { top: '#8a7a6a', front: '#6a5c4e', side: '#52473c' });
    facDesk(x, false, 64, 700, 150, { mon: 1, papers: 2, kb: 1, scr: '#8fd0ee' });
    facDesk(x, true, 64, 700, 150, { mon: 1, papers: 3, mug: '#f4f0e6', kb: 1, scr: '#f0d890' });
    facChair(x, false, 64, 690);
    facChair(x, true, 64, 706, { top: '#8a7a6a', front: '#6a5c4e', side: '#52473c' });
    /* no third row: the lowest desks sat behind the Ryo and SPIRIT HUD panels, so the floor under the HUD stays clean */
    /* the washed daylight and a soft vignette */
    pool(x, 470, 150, 260, 150, '255,248,224', 0.22); pool(x, 215, 22, 260, 80, '235,246,255', 0.22); pool(x, 505, 22, 260, 80, '235,246,255', 0.22); vign(x, 0.42);
    H0 = h0; VP = vp0; },
  lights: [[215, 28, '235,248,255', 150, 0.12, 'flick'], [505, 28, '235,248,255', 150, 0.12, 'flick']],
  gradeTop: 'rgba(255,238,190,.30)', gradeBot: 'rgba(50,64,92,.36)', motes: 0, mood: 'office',
  /* the moving layer: runs from fx() once per frame like the gym ropes. Everything here is a handful of cached sprites. */
  ropes: function (x, t, s) { if (rmOn()) return; var F = s.fac || (s.fac = facInit()), i, p, dt = Math.min(0.05, Math.max(0, t - (F.t || t))); F.t = t;
    x.save();
    /* fluorescent tube: a steady hum, plus a stutter on the left tube every ~7 s (dim, bright, dim) */
    var ph = (t * 0.9 + 1.7) % 6.3, st = ph < 0.42 ? (Math.sin(ph * 60) > -0.1 ? 0.55 : 0.05) : 0;
    x.globalCompositeOperation = 'lighter'; x.fillStyle = '#ffffff'; x.globalAlpha = 0.06 + 0.03 * Math.sin(t * 100); x.fillRect(104, 6, 216, 9); x.fillRect(396, 6, 216, 9);
    x.globalCompositeOperation = 'source-over'; if (st) { x.globalAlpha = 0.75 * st; x.fillStyle = '#9aa2a8'; x.fillRect(104, 5, 216, 11); x.globalAlpha = 0.07 * st; x.fillStyle = '#10141c'; x.fillRect(0, 22, WD, 300); }
    /* EXIT sign breathes */
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.14 + 0.05 * Math.sin(t * 1.3); x.drawImage(spr('90,255,150', 64), 124 - 50, 40 - 28, 100, 56);
    /* monitors glow, one stutters */
    for (i = 0; i < FAC_SCR.length; i++) { var S = FAC_SCR[i]; x.globalAlpha = 0.16 + 0.07 * Math.max(0, Math.sin(t * 2.3 + i * 1.9)) + (i === 3 && Math.sin(t * 9) > 0.93 ? 0.1 : 0); x.drawImage(spr('170,215,255', 32), S[0] - S[2], S[1] - S[2], S[2] * 2, S[2] * 2); }
    /* the daylight shaft from the window: slow breathing, a drifting cloud dips it now and then, dust turning in it */
    var cl = 0.5 + 0.5 * Math.sin(t * 0.21), dip = Math.max(0, Math.sin(t * 0.37 + 1)) * 0.55, al = (0.07 + 0.05 * cl) * (1 - dip);
    x.globalAlpha = Math.min(1, al * 1.5 / 0.2); x.drawImage(F.sh, 316, 232);
    for (i = 0; i < F.m.length; i++) { p = F.m[i]; p.a += (0.012 + p.sp * 0.02) * dt; p.b += Math.sin(t * 0.8 + p.ph) * 0.05 * dt; if (p.a > 1) { p.a = 0; p.b = Math.random(); } p.b = Math.min(1, Math.max(0, p.b));
      var yy = 240 + p.a * 350, xl = 416 - p.a * 100, xr = 524 - p.a * 24, xx = xl + (xr - xl) * p.b; x.globalAlpha = Math.min(1, (0.8 * Math.sin(p.a * 3.14) + 0.2) * (0.55 + 0.45 * Math.sin(t * 1.7 + p.ph)) * (1 - dip * 0.8)); x.drawImage(spr('255,244,214', 16), xx - p.r, yy - p.r, p.r * 2, p.r * 2); }
    x.globalCompositeOperation = 'source-over';
    /* kettle steam: a thin, slow plume from the spout, drifting right with the air */
    for (i = 0; i < F.s.length; i++) { p = F.s[i]; p.l += dt; if (p.l > p.mx) { p.l = 0; p.mx = 1.8 + Math.random() * 1.2; p.x = 574 + Math.random() * 4; p.y = 176; } var q = p.l / p.mx;
      x.globalAlpha = Math.min(1, q * 5) * (1 - q) * 0.62; var rad = 8 + q * 24; x.drawImage(spr('196,212,226', 32), p.x + q * 26 + Math.sin(t * 1.6 + i) * 5 * q - rad, p.y - q * 74 - rad, rad * 2, rad * 2); }
    /* wall clock: a ticking second hand, a slow minute hand, the hour hand barely moves */
    x.globalAlpha = 1; var sec = Math.floor(t), fr = Math.min(1, (t - sec) / 0.18), sA = (sec - 1 + (1 - Math.pow(1 - fr, 3))) * Math.PI / 30, mA = (22 + t / 60) * Math.PI / 30, hA = (3 * 5 + 22 / 12 + t / 720) * Math.PI / 30;
    x.lineCap = 'round'; function hand(a, L, w, c) { x.beginPath(); x.moveTo(360 - Math.sin(a) * L * 0.14, 88 + Math.cos(a) * L * 0.14); x.lineTo(360 + Math.sin(a) * L, 88 - Math.cos(a) * L); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }
    hand(hA, 15, 3.4, '#1f2126'); hand(mA, 22, 2.6, '#1f2126'); hand(sA, 24, 1.3, '#c4332a'); x.beginPath(); x.arc(360, 88, 2.4, 0, 6.28); x.fillStyle = '#1f2126'; x.fill();
    x.restore(); } };
function facInit() { var F = { m: [], s: [] }, i, c = document.createElement('canvas'), g; c.width = 210; c.height = 370; g = c.getContext('2d');
  var lgf = g.createLinearGradient(0, 0, 0, 368); lgf.addColorStop(0, 'rgba(255,246,220,.2)'); lgf.addColorStop(1, 'rgba(255,246,220,0)'); g.fillStyle = lgf; g.beginPath(); g.moveTo(100, 0); g.lineTo(208, 0); g.lineTo(184, 368); g.lineTo(0, 368); g.closePath(); g.fill(); F.sh = c; /* the shaft, painted once */ for (i = 0; i < 12; i++) F.m.push({ a: Math.random(), b: Math.random(), sp: Math.random(), ph: Math.random() * 6.28, r: 4 + Math.random() * 5 });
  for (i = 0; i < 6; i++) F.s.push({ l: Math.random() * 2, mx: 1.8 + Math.random() * 1.2, x: 576, y: 176 }); return F; }
KEY.fac_staff = 'faculty'; /* the ground line is ROOMS.faculty.feet (60, same as the other painted rooms); no GROUND table edit, so this block merges cleanly */
/* FACSTAGE_END */
/* v6.5.64 ground lines: how far (CSS px) the foe column drops from the default foot (y 164 at 390x844) so the feet land on that backdrop's floor,
 * with the contact shadow on the floor and not on the wall base. The painted rooms share one floor seam (H0 = 330 of 1280, 217 px on screen), so
 * 60 puts the feet 7 px into the floor. Lantern Alley stays at 52 (same value as v6564-ch2ov, so the merge is clean). A room that carries its own
 * `feet:` (the S2 and Jin rooms, 52) wins; a painted room with no entry gets GROUND_DEF, so a new backdrop can never leave the foe on the wall. */
var GROUND_DEF = 60;
var GROUND = { sento_hall: 60, sento_boiler: 60, sento_kitchen: 60, sento_trophy: 60, hotel_door: 60, west_wall: 60, udon: 60, lantern_alley: 52, street: 76, /* CH2-PLAYTEST-FIX #5: kept in step with ROOMS.street.feet (road, not the guardrail line) */
  club: 60, gym: 60, depot: 60, arcade: 60, waga: 60, gamecenter: 60 };
function feetPx(k) { var id = KEY[k], R = id && ROOMS[id]; if (!R) return 0; if (R.feet != null) return R.feet; return GROUND[id] != null ? GROUND[id] : GROUND_DEF; }
root.FFF_C2BT = { ROOMS: ROOMS, KEY: KEY, has: has, still: still, fx: drawFx, reset: reset, room: room, W: WD, H: HT, feetPx: feetPx, GROUND: GROUND, GROUND_DEF: GROUND_DEF };
root.BT_PREVIEW = root.FFF_C2BT; /* the preview page can still call this name */
})(window);
/* v6.5.65 FFF_QS: street corner takeovers (Erik's redesign, t486u / t492u).
 * Once Four Corners is given and the Punk side is picked, every quest street is a SCRIPTED street:
 *  - nothing roams, spawns or stands off in its rect: c2ev scenes (EX_RECT), border standoff / clash extras, c2Respawn'd crews and strays are gone;
 *  - the quest crews (Lookout Corner, west street, hotel door, west wall, Wagashi Row) are HELD until the player walks up to them
 *    (hot_<fac> can no longer make them chase), with a red pin over each foe;
 *  - one tap fights the WHOLE crew (c2v2Go, kind 'street'); a win gives a short touch immunity so nobody piles on;
 *  - a live count (n/N) in the quest log and the Ch1 side-quest slam (1/3, 2/3...); and
 *  - every corner that is won gets two Punks posted there for good, against a wall or storefront, in a natural idle (lean, squat, phone, sit, chat) \u2014 not mid-road, not a facing pair. v6568-kampogoons: the same posts fill any street the player's crew has taken; old-gang C2EV scenes do not stay there.
 * Streets that are not quest streets keep the Ch2-entry behaviour (greeting, no ambush). Nothing here is on the Fierce / Strategic copy.
 * Wraps only. Frame work rides c2Frame at 1 Hz; no new rAF / interval.
 * HOOK NOTES (not built, t492u): the cart and the skill-based ambush hang off qsTags(out): add a second tag per held crew (Alley Cat takedown from behind /
 * gang skill opener) next to 'Take the corner', and read QS.held(crew) for "this crew is scripted"; the greeting stays the default. */
(function (root) {
  try {
  if (typeof c2S !== 'function' || typeof C2CREW === 'undefined' || typeof g38tSpawn !== 'function' || typeof gangPeace !== 'function' || typeof c2v2Go !== 'function') { try { ev('world:qs:skip'); } catch (e0) {} return; }
  var QS = root.FFF_QS = { v: 1, hint: {}, NP: {}, imm: 0 };
  var QCREW = /^(n13_look|nq_(w[12]|c[0-2]|p[0-2])|s2_w[12])$/;
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function E() { return c2S().e; }
  function S() { return c2S(); }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function inTown() { return room() === 'town'; }
  function nailsRun() { return on() && E().run_fac === 'arc'; }
  function given() { var e = E(); return !!(e.c2lMap || (e.roam && e.called)); }
  function act() { return nailsRun() && given(); }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn); }
  function now() { return performance.now(); }
  function q9(id) { return function () { return S().q[id] === 9; }; }
  function qOpenId(id) { var q = S().q[id]; return q != null && q !== 9; }
  function inR(r, x, y) { return x >= r[0] && x < r[2] && y >= r[1] && y < r[3]; }
  /* the quest streets: rect (town px), the quest that plays there, "won" test, and the Punks posted after it (against walls, with a natural idle pose) */
  var ZONES = [
    { id: 'udon', n: 'Kitsune Udon corner', r: [700, 3250, 1220, 3420], won: function () { return !!E().n13corner; }, posts: null /* the 13u lookout corner keeps its own pair */ },
    { id: 'waga', n: 'Wagashi Row', r: [2380, 3080, 3000, 3300], won: function () { var n = E().nq; return !!(n && n.won && n.won.x3); }, posts: [{ x: 2666, y: 3168, fa: Math.PI / 2, pose: 'lean', wall: 'E' }, { x: 2654, y: 3224, fa: Math.PI, pose: 'sit', wall: 'E' }] },
    { id: 'west', n: 'West side street', r: [1640, 1980, 1940, 2600], won: q9('cq2_nq_west'), posts: [{ x: 1678, y: 2236, fa: Math.PI / 2, pose: 'lean', wall: 'W' }, { x: 1688, y: 2292, fa: Math.PI / 2, pose: 'squat', wall: 'W' }] },
    { id: 'hotel', n: 'Hotel Row', r: [1600, 740, 2160, 1010], won: q9('cq2_nq_cold'), posts: [{ x: 1696, y: 866, fa: Math.PI / 2, pose: 'lean', wall: 'N' }, { x: 1756, y: 878, fa: Math.PI / 2, pose: 'lean', wall: 'N' }] },
    { id: 'wall', n: 'The west wall', r: [140, 850, 700, 1500], won: q9('cq2_nq_paint'), posts: [{ x: 186, y: 1088, fa: Math.PI / 2, pose: 'lean', wall: 'W' }, { x: 208, y: 1264, fa: Math.PI / 2, pose: 'squat', wall: 'W' }] },
    { id: 'door', n: 'Kitsune-no-Yu door', r: [200, 860, 470, 1010], won: q9('cq2_nq_door'), posts: [{ x: 436, y: 866, fa: Math.PI / 2, pose: 'lean', wall: 'N' }, { x: 468, y: 886, fa: Math.PI / 2, pose: 'lean', wall: 'N' }] } /* v6.5.67 (Erik t878u): the two domino sitters are out until their kneel is redrawn (next release); the guards stay */
  ];
  QS.ZONES = ZONES;
  function zoneAt(x, y) { for (var i = 0; i < ZONES.length; i++) if (inR(ZONES[i].r, x, y)) return ZONES[i]; return null; }
  QS.zoneAt = zoneAt;
  /* ---- the live count: quest id -> the flags that make it ---- */
  function K(p, n) { var o = []; for (var i = 0; i < n; i++) o.push(p + '_' + i); return o; }
  /* groups = one array of flags per crew; several crews -> counted in crews, one crew -> counted in men */
  var SPEC = [
    { qid: 'cq2_n_look', noun: 'lookouts', groups: [K('n13_look', 3)] },
    { qid: 'cq2_nq_west', noun: 'crews', groups: [K('nq_w1', 2), K('nq_w2', 3), K('nq_x', 3)] },
    { qid: 'cq2_nq_cold', noun: 'crews', groups: [K('nq_c0', 2), K('nq_c1', 2), K('nq_c2', 2)] },
    { qid: 'cq2_nq_paint', noun: 'crews', groups: [K('nq_p0', 2), K('nq_p1', 2), K('nq_p2', 2)] },
    { qid: 'cq2_nq_door', noun: 'door men', groups: [K('nq_d', 3)] },
    { qid: 'cq2_s2_waga', noun: 'crews', groups: [K('s2_w1', 2), K('s2_w2', 3), K('s2_x', 3)] }
  ];
  function specOf(qid) { for (var i = 0; i < SPEC.length; i++) if (SPEC[i].qid === qid) return SPEC[i]; return null; }
  function count(qid, any) {
    var sp = specOf(qid); if (!sp || !act() || (!any && !qOpenId(qid))) return null; var f = S().f || {}, n = 0, t;
    if (sp.groups.length > 1) { t = sp.groups.length; sp.groups.forEach(function (g) { if (g.every(function (k) { return f[k]; })) n++; }); }
    else { t = sp.groups[0].length; sp.groups[0].forEach(function (k) { if (f[k]) n++; }); }
    return { n: n, t: t, noun: sp.noun, txt: 'Beat the ' + t + ' rival ' + sp.noun + ' \u00b7 ' + n + '/' + t };
  }
  QS.count = count;
  function activeCount() { for (var i = 0; i < SPEC.length; i++) { var c = count(SPEC[i].qid); if (c) { c.qid = SPEC[i].qid; return c; } } return null; }
  /* ---- the pins + the hold: every quest foe is marked when it spawns ---- */
  function pin(s) { try { var el = s && s.el; if (!el || el.querySelector('.qspin')) return; var i = document.createElement('i'); i.className = 'qspin'; el.appendChild(i); } catch (e) {} }
  function mark(f, ck) { f.qsHold = 1; f.qsCrew = ck; pin(f.s); try { if (typeof C2V2 !== 'undefined' && C2V2.KIND && !C2V2.KIND[ck]) C2V2.KIND[ck] = 'street'; } catch (e) {} }
  var sp0 = g38tSpawn;
  g38tSpawn = function (c) { var f = sp0.apply(this, arguments); try { if (f && c && QCREW.test(c.k) && act()) mark(f, c.k); } catch (e) {} return f; };
  QS.held = function (ck) { return (W.dgF || []).some(function (o) { return o.qsHold && o.qsCrew === ck && !o.gone; }); };
  /* the quest pins for the scripted NPC foes: the west street clash (3 Hustlers) and the door crew (Kaneda + 2) */
  function npcFoe(id, x, y) {
    if (!(id === 'c2_hustler' || id === 'c2_doorman') || !act()) return false; var z = zoneAt(x, y); if (!z) return false;
    if (z.id === 'west') { var N = root.FFF_NQ; return !!(N && N.stg && qOpenId('cq2_nq_west') && N.stg('west') === 'clash' && id === 'c2_hustler'); }
    if (z.id === 'door' || z.id === 'wall') return qOpenId('cq2_nq_door') && x > 250 && x < 410 && y > 870 && y < 930;
    return false;
  }
  if (typeof c2Npc === 'function') { var cn0 = c2Npc; c2Npc = function (id, x, y) { var s = cn0.apply(this, arguments); try { if (npcFoe(id, x, y)) pin(s); } catch (e) {} return s; }; }
  var gp0 = gangPeace;
  gangPeace = function (f) { try { if (f && typeof f === 'object' && f.c2) { if (f.qsHold) { /* v6.5.65: the standard Ch2 walk-up: held crews only wake at touch range (dgFrame d<34 -> c2v2Touch -> whole crew); no sight, no chase */ if (!(QS.imm && now() < QS.imm) && W.ryo && f.s && Math.hypot(W.ryo.x - f.s.x, W.ryo.y - f.s.y) < 34) return false; return true; } if (QS.imm && now() < QS.imm) return true; } } catch (e) {} return gp0.apply(this, arguments); };
  /* the border clash does not start inside a quest street */
  if (typeof g38tStart === 'function') { var gs0 = g38tStart; g38tStart = function (b) { try { if (act()) { var B = G38T.BORDER[b]; if (B && zoneAt(B.at[0], B.at[1])) return false; } } catch (e) {} return gs0.apply(this, arguments); }; }
  /* ---- the tag: one per held crew ---- */
  function startCrew(ck) {
    if (busy()) return; var f = (W.dgF || []).filter(function (o) { return o.qsHold && o.qsCrew === ck && !o.gone && o.s && o.s.el && o.s.el.parentNode; }).sort(function (a, b) { return Math.hypot(a.s.x - W.ryo.x, a.s.y - W.ryo.y) - Math.hypot(b.s.x - W.ryo.x, b.s.y - W.ryo.y); })[0];
    if (!f) return; ev('world:qs:take:' + ck); try { c2v2Go(f, 'tag'); } catch (e) { ev('world:qs:err:take:' + (e && e.message)); }
  }
  QS.startCrew = startCrew;
  function qsTags(out) {
    if (!act() || !inTown()) return; var seen = {};
    (W.dgF || []).forEach(function (f) { if (!f.qsHold || f.gone || !f.s || !f.s.el || !f.s.el.parentNode || seen[f.qsCrew]) return; seen[f.qsCrew] = 1;
      var men = (W.dgF || []).filter(function (o) { return o.qsHold && o.qsCrew === f.qsCrew && !o.gone; }), ck = f.qsCrew;
      /* v6.5.65 (Erik): no yellow tag - the crew is taken by walking up (standard touch). Hook point for the cart / skill ambush: push a tag here, e.g. out.push({ key: 'c2_town:qs:' + ck + ':sk', lab: 'Alley Cat', ... fn: function () { startCrew(ck); } }). */ });
  }
  if (typeof c2TagsX === 'function') { var tx0 = c2TagsX; c2TagsX = function (out) { tx0.apply(this, arguments); try { qsTags(out); } catch (e) { ev('world:qs:err:tags:' + (e && e.message)); } }; }
  if (typeof c2SigX === 'function') { var sg0 = c2SigX; c2SigX = function () { var h = sg0.apply(this, arguments); try { if (act()) { var n = 0; (W.dgF || []).forEach(function (f) { if (f.qsHold && !f.gone) n++; }); h += ':qs' + n; } } catch (e) {} return h; }; }
  /* ---- the sweep: quest streets lose roamers / scenes / standoffs; wins give immunity; posts; count ---- */
  var KEEP = /^(mb2_|c2_boss|chinpira|bouncer|c2_doorman|nq_|n13)/;
  function purge() {
    var d = W.dgF || [], keep = [], n = 0;
    d.forEach(function (f) {
      if (f && f.c2 && f.s && !f.gone && !f.qsHold && !f.nq && !f.s2 && !f.n13 && !f.g39ally && !KEEP.test(f.id || '') && !QCREW.test(f.crew || '') && zoneAt(f.s.x, f.s.y)) {
        try { if (f.s.el) f.s.el.remove(); } catch (e) {} f.gone = 1; n++; } else keep.push(f); });
    if (n) { W.dgF = keep; ev('world:qs:purge:' + n); }
    for (var i = C2CREW.length - 1; i >= 0; i--) { var c = C2CREW[i]; if (c && /^p_/.test(c.k) && c.at && zoneAt(c.at[0], c.at[1])) C2CREW.splice(i, 1); }
    try { var C = W.g38c; if (C && C.b && G38T.BORDER[C.b] && zoneAt(G38T.BORDER[C.b].at[0], G38T.BORDER[C.b].at[1]) && typeof g38tEnd === 'function') g38tEnd(C, 'qs'); } catch (e2) {}
  }
  function exSync() {
    var C = root.FFF_C2EV; if (!C || !C.EX_RECT) return; var a = C.EX_RECT, o = act();
    ZONES.forEach(function (z) {
      var nm = 'qs_' + z.id, i = -1, want;
      for (var j = 0; j < a.length; j++) if (a[j][0] === nm) i = j;
      want = o || !!(z.won && z.won());
      if (want && i < 0) a.push([nm].concat(z.r));
      else if (!want && i >= 0) a.splice(i, 1);
    });
  }
  function alive(s) { return s && s.el && s.el.parentNode && !s.gone; }

  /* v6.5.67 (t781u) / v6568-kampogoons: taken-turf posts sit against walls with a natural idle.
     Reuse the idle and kn sheets. Lean sits flush against the wall (a short translate, no rotate).
     squat / sit use the kn sheet (a low stance); phone is the idle plus a tiny in-engine handset
     on the sprite. Glance / shift rides this IIFE's 1 Hz sweep; no new rAF, interval, or baked sheets.
     qsfr stays set so FFF_TURFEV leaves them alone. */
  function postXY(p) { return p && p.x != null ? [p.x, p.y] : [p[0], p[1]]; }
  function postFa(p, i) { return p && p.fa != null ? p.fa : (i ? Math.PI : 0); }
  function postPose(p) { return (p && p.pose) || 'stand'; }
  function poseRow(s, fa) { try { return typeof bwDir === 'function' ? bwDir(s, fa) : 0; } catch (eR) { return 0; } }
  function leanXf(wall, fa) {
    /* No lean animation and no angled body. Flush against the wall, upright, is the lean. */
    var d = 4;
    if (wall === 'W') return 'translateX(' + (-d) + 'px)';
    if (wall === 'E') return 'translateX(' + d + 'px)';
    if (wall === 'N') return 'translateY(' + (-d) + 'px)';
    if (wall === 'S') return 'translateY(' + d + 'px)';
    return '';
  }
  function phoneOn(s, on, row) {
    if (!s || !s.el) return;
    var el = s.el.querySelector('.qsph');
    if (!on) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('i'); el.className = 'qsph'; el.setAttribute('aria-hidden', 'true'); s.el.appendChild(el); }
    if (row != null) s.el.setAttribute('data-dir', String(row));
  }
  function dressPost(s, p, i, z, faOver) {
    if (!s || !s.el) return;
    var xy = postXY(p), fa = faOver != null ? faOver : postFa(p, i), pose = postPose(p), row = poseRow(s, fa);
    s.x = xy[0]; s.y = xy[1]; s.qsFa0 = postFa(p, i); s.qsPose = pose; s.qsfr = (z && z.id) || s.qsfr;
    s.el.classList.add('qsfr');
    s.el.style.transformOrigin = '50% 90%';
    s.sq = (pose === 'lean' && p && p.wall) ? leanXf(p.wall, fa) : ((pose === 'sit' || pose === 'domino') ? 'translateY(10px) scale(1.02,.9)' : (pose === 'squat' ? 'scale(1.05,.9)' : ''));
    phoneOn(s, pose === 'phone', row);
    try { if (typeof place === 'function') place(s, 0); } catch (eP) {}
    if (pose === 'domino' && root.FFF_SK && root.FFF_SK.crewDomino && root.FFF_SK.crewDomino(s, z, i, p)) return; /* v6.5.68 stealth: two of a 3-4 man crew play dominoes */
    if (pose === 'lean' && root.FFF_SK && root.FFF_SK.crewSmoke && root.FFF_SK.crewSmoke(s, z, i)) return; /* v6.5.68 stealth: at most one lean on a street smokes */
    var sh = null;
    if (pose === 'squat' || pose === 'sit' || pose === 'kn' || pose === 'domino') sh = 'c2_punk_kn';
    else sh = 'c2_punk_idle';
    try {
      if (typeof celLoop === 'function' && (IMG[sh] || (s.ykv && IMG[sh.replace(/^c2_punk_/, s.ykv + '_')]))) {
        celLoop(s, sh, row, { ms: pose === 'phone' ? 280 : 300 });
        if (s.el) s.el.setAttribute('data-dir', String(row));
        return;
      }
    } catch (eC) {}
    try { if (typeof waddle === 'function') waddle(s, 0, fa); } catch (eW) {}
  }
  function postsOf(id) {
    var z = null; ZONES.forEach(function (q) { if (q.id === id) z = q; });
    if (z && z.posts) return z;
    if (QS.HOLD && QS.HOLD[id]) return { id: id, posts: QS.HOLD[id] };
    return z;
  }
  function postIdle() {
    var t = now();
    Object.keys(QS.NP || {}).forEach(function (id) {
      var z = postsOf(id);
      (QS.NP[id] || []).forEach(function (s, i) {
        if (!alive(s) || !z || !z.posts || !z.posts[i]) return;
        var p = z.posts[i], iv = s.qsIv;
        if (!iv) { s.qsIv = { next: t + 1800 + ((i * 900 + id.length * 200) % 3200), on: 0 }; return; }
        if (!iv.on && t >= iv.next) { iv.on = 1; iv.until = t + 1000; dressPost(s, p, i, z, postFa(p, i) + (i % 2 ? -0.55 : 0.55)); }
        else if (iv.on && t >= iv.until) { iv.on = 0; iv.next = t + 2800 + ((i * 1100) % 2400); dressPost(s, p, i, z); }
      });
    });
  }
  function posts() {
    if (!inTown() || typeof c2Npc !== 'function') return;
    ZONES.forEach(function (z) {
      if (!z.posts || !z.won()) return; var L = QS.NP[z.id] || (QS.NP[z.id] = []);
      z.posts.forEach(function (p, i) {
        var xy = postXY(p), fa = postFa(p, i);
        if (!alive(L[i])) {
          var s = c2Npc('c2_punk', xy[0], xy[1], fa);
          if (s && s.el) { s.el.classList.add('qsfr'); s.qsfr = z.id; L[i] = s; }
        }
        if (alive(L[i])) dressPost(L[i], p, i, z);
      });
    });
  }
  function wallOfEvent(e) {
    if (e.y >= 1580 && e.y <= 1680) return 'N';
    if (e.y >= 1900 && e.y <= 2000) return 'S';
    if (e.y >= 2580 && e.y <= 2780) return 'N';
    return 'S';
  }
  function autoHoldPosts() {
    if (!inTown() || typeof c2Npc !== 'function') return;
    QS.HOLD = QS.HOLD || {};
    var EV = (root.FFF_C2EV && FFF_C2EV.EVENTS) || [];
    var by = {}, want = {}, poses = ['lean', 'squat', 'phone', 'sit'];
    EV.forEach(function (e) {
      if (!e || e.kind !== 'wall' || !e.g) return;
      if (!(root.FFF_C2TURF && FFF_C2TURF.leadDown && FFF_C2TURF.leadDown(e.g))) return;
      if (root.FFF_C2EV.exclusionAt && FFF_C2EV.exclusionAt(e.x, e.y)) return;
      if (zoneAt(e.x, e.y)) return;
      (by[e.sec] || (by[e.sec] = [])).push(e);
    });
    Object.keys(by).forEach(function (sec) {
      var id = 'hold_' + sec; want[id] = 1;
      var L = QS.NP[id] || (QS.NP[id] = []);
      var evs = by[sec].slice(0, 2);
      var defs = evs.map(function (e, i) { return { x: e.x, y: e.y, fa: 0, pose: poses[i % poses.length], wall: wallOfEvent(e) }; });
      QS.HOLD[id] = defs;
      defs.forEach(function (p, i) {
        var xy = postXY(p), fa = postFa(p, i);
        if (!alive(L[i])) {
          var s = c2Npc('c2_punk', xy[0], xy[1], fa);
          if (s && s.el) { s.el.classList.add('qsfr'); s.qsfr = id; L[i] = s; }
        }
        if (alive(L[i])) dressPost(L[i], p, i, { id: id, posts: defs });
      });
      for (var k = defs.length; k < L.length; k++) {
        if (alive(L[k])) { try { L[k].el.remove(); } catch (eR) {} L[k].gone = 1; }
      }
      L.length = defs.length;
    });
    Object.keys(QS.NP || {}).forEach(function (id) {
      if (id.indexOf('hold_') !== 0 || want[id]) return;
      (QS.NP[id] || []).forEach(function (s) { if (alive(s)) { try { s.el.remove(); } catch (eC) {} s.gone = 1; } });
      delete QS.NP[id];
      if (QS.HOLD) delete QS.HOLD[id];
    });
  }
  function purgeHeld() {
    var d = W.dgF || [], keep = [], n = 0, T = root.FFF_C2TURF;
    d.forEach(function (f) {
      var hit = f && f.c2 && f.s && !f.gone && !f.qsHold && !f.nq && !f.s2 && !f.n13 && !f.g39ally && !f.s.qsfr && !KEEP.test(f.id || '') && !QCREW.test(f.crew || '');
      var where = hit && ((act() && zoneAt(f.s.x, f.s.y)) || (T && T.playerHolds && T.playerHolds(f.s.x, f.s.y, T.LET && T.LET[f.id])));
      if (where) { try { if (f.s.el) f.s.el.remove(); } catch (e) {} f.gone = 1; n++; } else keep.push(f);
    });
    if (n) { W.dgF = keep; ev('world:qs:purge:' + n); }
  }
  /* v6.5.65 (Erik): the count pops with the Ch1 side-quest tracker (n9Slam: big 1/3, 2/3, last one with the whoosh), then the quest's own QUEST COMPLETE banner */
  QS.last = {};
  function slam() {
    if (!act() || !inTown() || typeof n9Slam !== 'function') return;
    SPEC.forEach(function (sp) { var c = count(sp.qid, true); if (!c) { return; } var k = sp.qid, was = QS.last[k]; QS.last[k] = c.n; if (was == null || c.n <= was || c.n < 1) return; if (W.paused) return; ev('world:qs:slam:' + k + ':' + c.n + '/' + c.t); try { n9Slam(c.n, c.t); } catch (e) {} });
  }
  QS.slam = slam;
  function chipOld() {
    var el = document.getElementById('qschip'), c = null;
    try { if (act() && inTown() && W.ryo) { c = activeCount(); if (c) { var z = null; ZONES.forEach(function (q) { var r = q.r; if (W.ryo.x > r[0] - 320 && W.ryo.x < r[2] + 320 && W.ryo.y > r[1] - 320 && W.ryo.y < r[3] + 320) z = q; }); if (!z) c = null; } } } catch (e) { c = null; }
    if (!c || W.paused || W.dlg) { if (el) el.style.display = 'none'; return; }
    if (!el) { var w = document.getElementById('world'); if (!w) return; el = document.createElement('div'); el.id = 'qschip'; w.appendChild(el); }
    el.style.display = ''; el.innerHTML = '<b>' + c.n + '/' + c.t + '</b> ' + c.noun;
  }
  function hint() {
    if (!inTown() || busy() || !W.ryo) return; var r = W.ryo;
    (W.dgF || []).some(function (f) { if (!f.qsHold || f.gone || !f.s || QS.hint[f.qsCrew]) return false; if (Math.hypot(f.s.x - r.x, f.s.y - r.y) > 300) return false;
      QS.hint[f.qsCrew] = 1; var n = (W.dgF || []).filter(function (o) { return o.qsHold && o.qsCrew === f.qsCrew && !o.gone; }).length;
      try { comment([['aoi', (n > 1 ? n + ' of them' : 'One of them') + ', holding the corner. They won\u2019t move until we do. Walk up to take it.']]); } catch (e) {} return true; });
  }
  function sweep() { if (!on() || !inTown()) return; try { exSync(); purgeHeld(); if (root.FFF_NT && FFF_NT.owns && FFF_NT.owns()) FFF_NT.qsSweep(QS); else { Object.keys(QS.NP || {}).forEach(function (id) { (QS.NP[id] || []).forEach(function (q) { if (alive(q)) { try { q.el.remove(); } catch (eR) {} q.gone = 1; } }); delete QS.NP[id]; if (QS.HOLD) delete QS.HOLD[id]; }); } /* GGD-316 (Erik): no idle Nails' gang (Punk) posts or hold-posts on the Ch2 streets at all */ if (!act()) return; purge(); slam(); hint(); if (now() - (QS.rt || 0) > 3000) { QS.rt = now(); repair(); } } catch (e) { ev('world:qs:err:sweep:' + (e && e.message)); } }
  QS.sweep = sweep; QS.postXY = postXY; QS.postFa = postFa; QS.postPose = postPose; QS.dressPost = dressPost; QS.postIdle = postIdle; QS.autoHoldPosts = autoHoldPosts;
  /* ---- chain repair for every quest that a town ambush KO (ambKO -> dgAfter, no c2Back) can skip ---- */
  function allFlags(p, n) { var f = S().f || {}; for (var i = 0; i < n; i++) if (!f[p + '_' + i]) return false; return true; }
  function repair() {
    if (!act() || busy()) return false; var ch = 0;
    try { var C = root.FFF_13U; if (C && C.chainRepair && C.chainRepair()) ch = 1; } catch (e1) { ev('world:qs:err:r13:' + (e1 && e1.message)); }
    try { var N = root.FFF_NQ; if (N && N.stg && N.setStg && qOpenId('cq2_nq_west')) {
      if (N.stg('west') === 'w1' && allFlags('nq_w1', 2)) { N.setStg('west', 'w2'); ch = 1; }
      if (N.stg('west') === 'w2' && allFlags('nq_w2', 3)) { N.setStg('west', 'clash'); ch = 1; }
      if (ch && N.crewSync) N.crewSync(); }
      if (N && N.chainRepair) N.chainRepair(); } catch (e2) { ev('world:qs:err:rnq:' + (e2 && e2.message)); }
    try { var T = root.FFF_S2; if (T && T.chainRepair) T.chainRepair(); } catch (e3) { ev('world:qs:err:rs2:' + (e3 && e3.message)); }
    if (ch) ev('world:qs:repair'); return !!ch;
  }
  QS.repair = repair;
  function repairSoon(n) { setTimeout(function () { try { if (!inTown()) return; if (busy() && n < 8) { repairSoon(n + 1); return; } repair(); } catch (e) {} }, 700); }
  if (typeof ambKO === 'function') { var ak0 = ambKO; ambKO = function (q) { var r = ak0.apply(this, arguments); try { if (act() && q && QCREW.test(q.crew || '')) repairSoon(0); } catch (e) {} return r; }; }
  /* ---- fight results: a win in or by a quest street gives a short touch immunity ---- */
  if (typeof c2Back === 'function') {
    var cb0 = c2Back;
    c2Back = function (win, st0) {
      var r = cb0.apply(this, arguments);
      try { if (act() && inTown() && win && !(st0 && st0.escaped)) { var c = (st0 && st0.ctx) || {}, ks = c.dgks || [c.dgk], q = ks.some(function (k) { return /^(n13_look|nq_|s2_)/.test(String(k || '')); });
        if (q || (W.ryo && zoneAt(W.ryo.x, W.ryo.y))) { QS.imm = now() + 3500; ev('world:qs:imm'); } setTimeout(sweep, 400); } } catch (e) { ev('world:qs:err:back:' + (e && e.message)); }
      return r;
    };
  }
  /* the journal + tracker */
  function cntHtml(c) { return '<p class="qscnt"><b>' + c.n + '/' + c.t + '</b> ' + String(c.txt).replace(/ \u00b7 \d+\/\d+$/, '') + '</p>'; }
  if (typeof questDetailHtml === 'function') { var qd0 = questDetailHtml; questDetailHtml = function (id) { var h = qd0.apply(this, arguments); try { var c = count(id); if (c && typeof h === 'string') h = h.replace('</h3>', '</h3>' + cntHtml(c)); } catch (e) {} return h; }; }
  if (typeof phJournal === 'function') { var pj0 = phJournal; phJournal = function () { var h = pj0.apply(this, arguments); try { if (typeof h === 'string' && act()) SPEC.forEach(function (sp) { var c = count(sp.qid); if (!c) return;
    h = h.replace(new RegExp('(<article class="jcard[^"]*"[^>]*data-q="' + sp.qid + '"[^>]*>[\\s\\S]*?</h2>)'), '$1' + cntHtml(c)); }); } catch (e) {} return h; }; }
  if (typeof c2QT === 'function') { var qt0 = c2QT; c2QT = function () { var t = qt0.apply(this, arguments); try { if (t && t.qid) { var c = count(t.qid); if (c && t.lab && String(t.lab).indexOf(' ' + c.n + '/') < 0) t.lab = t.lab + ' ' + c.n + '/' + c.t; } } catch (e) {} return t; }; }
  /* ---- frame (1 Hz) + pop ---- */
  var acc = 0;
  if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function (dt) { fr0.apply(this, arguments); try { var t = now(); if (t - acc > 1000) { acc = t; sweep(); } } catch (e) {} }; }
  if (typeof c2Pop === 'function') { var pp0 = c2Pop; c2Pop = function () { var r = pp0.apply(this, arguments); try { if (on()) { QS.NP = {}; var c = document.getElementById('qschip'); if (c) c.style.display = 'none'; sweep(); repair(); } } catch (e) { ev('world:qs:err:pop:' + (e && e.message)); } return r; }; }
  /* the pin + tag + chip look (CSS only) */
  try { var st = document.createElement('style'); st.textContent =
    '.qspin{position:absolute;left:50%;top:-18px;width:0;height:0;margin-left:-8px;border-left:8px solid transparent;border-right:8px solid transparent;border-top:13px solid #ff3b2f;filter:drop-shadow(0 1px 1px #000) drop-shadow(0 0 4px #ff3b2f);pointer-events:none;z-index:5}' + /* static: no animated layers (perf at 4x) */
    '#qschip{position:absolute;left:50%;top:92px;transform:translateX(-50%);z-index:60;background:rgba(20,10,10,.82);color:#ffd9cf;border:1px solid #ff3b2f;border-radius:12px;padding:3px 10px;font:600 12px/1.3 system-ui,sans-serif;pointer-events:none;white-space:nowrap}' +
    '#qschip b{color:#fff;margin-right:4px}.qscnt{margin:.3em 0;color:#a8381c;font-weight:600}.qscnt b{color:#7a1f0c;margin-right:.25em}' +
    '.wsp.qsfr .qsph{position:absolute;left:66%;top:46%;width:7px;height:12px;margin:0;background:#1a1a22;border:1.5px solid #0a0a10;border-radius:2px;pointer-events:none;z-index:3;box-shadow:0 1px 0 rgba(255,255,255,.15) inset}' +
    '.wsp.qsfr .qsph:after{content:"";position:absolute;left:1px;top:1px;right:1px;height:40%;background:rgba(160,200,230,.55);border-radius:1px}' +
    '.wsp.qsfr[data-dir="2"] .qsph{left:18%;top:47%}' +
    '.wsp.qsfr[data-dir="1"] .qsph{left:70%;top:47%}' +
    '.wsp.qsfr[data-dir="3"] .qsph{left:30%;top:47%}';
    document.head.appendChild(st); } catch (eS) {}
  ev('world:qs:ready');
  } catch (eQ) { try { ev('world:qs:err:init:' + (eQ && eQ.message)); } catch (e2) {} }
})(window);
/* v6.5.67 FFF_TURFEV: random street events stay one gang, in that gang's turf only,
   and clear off a taken Four Corners street (Erik t770u / t771u).
   The first shot was a c2ev harass (civ line "I don't have it\u2026"), not a border clash.
   Root: a harass/wall crew is spawned as one id, but leftover roamers, gaunt leftovers,
   or an unknown-id fallback could stand in the same shot \u2014 including the player's
   purple Punks next to an orange rival. Yukii variants (c2_punkY1..) were missing
   from FAC/LET, so some code treated them as no-faction. GGD-74 posts, clash
   standoffs and quest crews are left alone: a new event will not spawn on top of
   them, and those men are never dropped. Wraps only; no new loop (rides c2Frame). */
(function (root) {
  try {
  if (!root.FFF_C2EV_IN || typeof ev !== 'function') { try { ev('world:turfev:skip'); } catch (e0) {} return; }
  var IN = root.FFF_C2EV_IN;
  var LET0 = { c2_hustler: 'H', c2_punk: 'P', c2_boso: 'R', c2_suit: 'S' };
  var FAC0 = { c2_hustler: 'bat', c2_punk: 'arc', c2_boso: 'dep', c2_suit: 'neo' };
  var NM0 = { c2_hustler: 'Hustler Runner', c2_punk: 'Punk Brawler', c2_boso: 'B\u014ds\u014dzoku Raider', c2_suit: 'Syndicate Enforcer',
    c2_punkY1: 'Murasaki Yankii', c2_punkY2: 'Leopard Yankii', c2_punkY3: 'Hachimaki Yankii' };
  var SCENE_R = 200;
  function baseId(id) {
    if (!id) return id;
    id = String(id);
    var y = /^c2_punkY\d$/.exec(id); if (y) return 'c2_punk';
    if (id === 'c2_punkg') return 'c2_punk';
    if (id === 'c2_hustlerg') return 'c2_hustler';
    if (id === 'c2_suitg') return 'c2_suit';
    if (id === 'c2_bosog') return 'c2_boso';
    return id;
  }
  function letOf(id) { return LET0[baseId(id)] || null; }
  function facOf(id) { return FAC0[baseId(id)] || null; }
  function aliasAll() {
    var extra = ['c2_punkY1', 'c2_punkY2', 'c2_punkY3', 'c2_punkg', 'c2_hustlerg', 'c2_suitg', 'c2_bosog'];
    extra.forEach(function (id) {
      var bid = baseId(id), fac = FAC0[bid], letter = LET0[bid];
      if (typeof G38T !== 'undefined' && G38T.FAC && !G38T.FAC[id]) G38T.FAC[id] = fac;
      if (typeof G38T !== 'undefined' && G38T.CALL && G38T.CALL[bid] && !G38T.CALL[id]) G38T.CALL[id] = G38T.CALL[bid];
      if (typeof C2CALL !== 'undefined' && C2CALL[bid] && !C2CALL[id]) C2CALL[id] = C2CALL[bid];
      if (root.FFF_C2TURF && root.FFF_C2TURF.LET && !root.FFF_C2TURF.LET[id]) root.FFF_C2TURF.LET[id] = letter;
      if (typeof NM !== 'undefined' && NM && NM[id] == null) NM[id] = NM0[id] || NM[bid] || NM0[bid];
      if (typeof PT !== 'undefined' && PT && !PT[id] && PT[bid]) PT[id] = PT[bid];
    });
  }
  aliasAll();
  if (typeof g38tFacOf === 'function' && !g38tFacOf._turfev) {
    var fo0 = g38tFacOf;
    g38tFacOf = function (f) {
      var id = typeof f === 'string' ? f : (f && f.id);
      var fac = facOf(id);
      if (fac) return fac;
      return fo0.apply(this, arguments);
    };
    g38tFacOf._turfev = 1;
  }
  function ownFac() {
    try {
      var s = typeof c2S === 'function' ? c2S() : null;
      return (s && ((s.e && s.e.run_fac) || (s.f && s.f.run_fac))) || '';
    } catch (e) { return ''; }
  }
  function qsAct() {
    try {
      var e = (typeof c2S === 'function' && c2S() && c2S().e) || {};
      return !!(e.run_fac === 'arc' && (e.c2lMap || (e.roam && e.called)));
    } catch (e) { return false; }
  }
  function zoneInfo(x, y) {
    var QS = root.FFF_QS; if (!QS || !QS.zoneAt) return null;
    var z = QS.zoneAt(x, y); if (!z) return null;
    var won = false; try { won = !!(z.won && z.won()); } catch (e) {}
    return { z: z, won: won, act: qsAct(), blocked: !!(won || qsAct()) };
  }
  function eventBlockedAt(x, y) {
    var z = zoneInfo(x, y);
    return !!(z && z.blocked);
  }
  function syncWonEx() {
    var C = root.FFF_C2EV; if (!C || !C.EX_RECT) return;
    var QS = root.FFF_QS; if (!QS || !QS.ZONES) return;
    var a = C.EX_RECT;
    QS.ZONES.forEach(function (z) {
      var nm = 'turfev_' + z.id, i = -1, j, won = false;
      for (j = 0; j < a.length; j++) if (a[j][0] === nm) i = j;
      try { won = !!(z.won && z.won()); } catch (e) {}
      if (won && i < 0) a.push([nm].concat(z.r));
      else if (!won && i >= 0) a.splice(i, 1);
    });
  }
  function protectedMan(f) {
    if (!f) return true;
    if (f.qsHold || f.nq || f.s2 || f.n13 || f.g39ally || f.nalleyKeep) return true;
    if (f.s && f.s.qsfr) return true;
    var c = String(f.crew || ''), id = String(f.id || '');
    if (/^(lm_|n13_|nq_|s2_|p_x|p_g38x)/.test(c)) return true;
    if (/^(mb2_|c2_boss|c2_doorman|chinpira|bouncer|nails|n13flip)/.test(id)) return true;
    return false;
  }
  function atOf(f) {
    var s = f && (f.s || f);
    return s && s.x != null ? [s.x, s.y] : null;
  }
  function nearPt(f, x, y, r) {
    var p = atOf(f); if (!p) return false;
    return Math.hypot(p[0] - x, p[1] - y) <= r;
  }
  function expectedG(def) {
    if (!def) return null;
    if (def.kind === 'scrap') return null;
    return def.g || null;
  }
  function manLetter(f) { return letOf(f && f.id); }
  function dropFoe(f, why) {
    if (!f || protectedMan(f)) return false;
    try {
      if (typeof g38tDrop === 'function') g38tDrop(f);
      else if (f.s && f.s.el) { try { f.s.el.remove(); } catch (eR) {} f.gone = 1; }
    } catch (eD) {}
    ev('world:turfev:scrub:' + (f.id || '') + ':' + (f.crew || '') + ':' + (why || ''));
    return true;
  }
  function sceneForeign(x, y, keepG, keepId, r) {
    r = r == null ? SCENE_R : r;
    var out = { prot: [], loose: [], own: [] }, rf = ownFac();
    (W.dgF || []).forEach(function (f) {
      if (!f || !f.s || !f.s.el || f.gone || f.c2evCiv) return;
      if (keepId && (f.c2evId === keepId || (f.c2ev && f.c2evId === keepId))) return;
      if (!nearPt(f, x, y, r)) return;
      if (!isBadInScene(keepG, f)) return;
      if (protectedMan(f)) out.prot.push(f);
      else out.loose.push(f);
      if (ownInRival(keepG, f)) out.own.push(f);
    });
    return out;
  }
  function letterForFac(fac) {
    var k; for (k in FAC0) if (FAC0[k] === fac) return LET0[k];
    return null;
  }
  function ownInRival(keepG, f) {
    var rf = ownFac(); if (!rf || !keepG) return false;
    var my = letterForFac(rf); if (!my) return false;
    if (my === keepG) return false;
    return facOf(f && f.id) === rf;
  }
  function isBadInScene(keepG, f) {
    if (!f || f.c2evCiv) return false;
    var g = manLetter(f);
    if (!g) return false;
    if (keepG && g !== keepG) return true;
    if (ownInRival(keepG, f)) return true;
    return false;
  }
  function scrubScene(x, y, keepG, keepId, why) {
    var hit = sceneForeign(x, y, keepG, keepId, SCENE_R);
    if (hit.prot.length) return { ok: 0, why: 'protected', prot: hit.prot.length, own: hit.own.length };
    hit.loose.forEach(function (f) { dropFoe(f, why || 'scene'); });
    return { ok: 1, scrubbed: hit.loose.length, own: hit.own.length };
  }
  function menConsistent(def, men) {
    if (!def || def.kind === 'scrap') {
      if (!def || def.kind !== 'scrap') return { ok: 1 };
      var bad = [];
      (men || []).forEach(function (f, i) {
        var g = manLetter(f), want = (f && f.c2evSide === 'b') ? def.b : def.a;
        if (g !== want) bad.push({ i: i, id: f && f.id, g: g, want: want });
      });
      return { ok: !bad.length, bad: bad };
    }
    var g = def.g, bad = [];
    (men || []).forEach(function (f, i) {
      if (manLetter(f) !== g) bad.push({ i: i, id: f && f.id, g: manLetter(f), want: g });
    });
    return { ok: !bad.length, bad: bad };
  }
  function abortSpawn(L, E, why) {
    if (L) {
      (L.men || []).forEach(function (f) { try { if (f && typeof g38tDrop === 'function') g38tDrop(f); } catch (e) {} });
      if (L.civ && L.civ.el) { try { L.civ.el.remove(); } catch (eC) {} }
    }
    ev('world:turfev:reject:' + ((E && E.id) || '') + ':' + why);
    return { ok: 0, why: why };
  }
  /* ---- wrap spawnEvent (c2x director + FFF_C2EV.force both go through IN) ---- */
  if (IN.spawnEvent && !IN.spawnEvent._turfev) {
    var sp0 = IN.spawnEvent;
    IN.spawnEvent = function (E, opt) {
      opt = opt || {};
      aliasAll();
      syncWonEx();
      if (!E) return sp0.apply(this, arguments);
      var x = (opt.at && opt.at[0] != null) ? opt.at[0] : E.x;
      var y = (opt.at && opt.at[1] != null) ? opt.at[1] : E.y;
      if (!opt.ignoreClear && eventBlockedAt(x, y)) return { ok: 0, why: 'taken' };
      var keepG = expectedG(E);
      if (keepG && !opt.ignoreClear) {
        var pre = scrubScene(x, y, keepG, E.id, 'prespawn');
        if (!pre.ok) return { ok: 0, why: 'protected' };
      }
      var res = sp0.apply(this, arguments);
      if (!res || !res.ok) return res;
      var L = res.live;
      var chk = menConsistent(L && L.def || E, L && L.men);
      if (!chk.ok) return abortSpawn(L, E, 'mixed:' + JSON.stringify(chk.bad));
      if (keepG) {
        var post = scrubScene((L.def && L.def.x) || x, (L.def && L.def.y) || y, keepG, E.id, 'postspawn');
        if (!post.ok) return abortSpawn(L, E, 'protected');
      }
      ev('world:turfev:spawnok:' + E.id + ':' + ((L.men && L.men.length) || 0));
      return res;
    };
    IN.spawnEvent._turfev = 1;
    if (root.FFF_C2EV_IN) root.FFF_C2EV_IN.spawnEvent = IN.spawnEvent;
  }
  function dropBlockedLive(why) {
    if (!IN.liveList) return 0;
    syncWonEx();
    var n = 0;
    IN.liveList().forEach(function (L) {
      if (!L || !L.def) return;
      var x = L.def.x, y = L.def.y, g = expectedG(L.def);
      if (eventBlockedAt(x, y)) {
        try { IN.dropLive(L, 'taken'); n++; } catch (e) {}
        return;
      }
      if (g) {
        var hit = sceneForeign(x, y, g, L.id, SCENE_R);
        if (hit.prot.length) { try { IN.dropLive(L, 'protected'); n++; } catch (e2) {} return; }
        hit.loose.forEach(function (f) { dropFoe(f, why || 'tick'); });
        var chk = menConsistent(L.def, L.men);
        if (!chk.ok) { try { IN.dropLive(L, 'mixed'); n++; } catch (e3) {} }
      }
    });
    return n;
  }
  if (typeof c2Frame === 'function' && !c2Frame._turfev) {
    var fr0 = c2Frame, acc = 0;
    c2Frame = function (dt) {
      var r = fr0.apply(this, arguments);
      try {
        var t = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (t - acc > 1000) { acc = t; dropBlockedLive('tick'); }
      } catch (eT) { ev('world:turfev:err:tick:' + (eT && eT.message)); }
      return r;
    };
    c2Frame._turfev = 1;
  }
  /* speaker / portrait: never fall back to a Punk name or fig for another gang */
  function figOf(who) {
    var id = who, bid = baseId(who), k;
    if (typeof PT !== 'undefined' && PT) {
      if (PT[id]) k = PT[id];
      else if (PT[bid]) k = PT[bid];
    }
    if (!k) k = (id && IMG && (IMG[id + '_fig'] ? id + '_fig' : (IMG[bid + '_fig'] ? bid + '_fig' : null)));
    if (!k) k = bid + '_fig';
    /* refuse a punk portrait for a non-punk speaker */
    if (bid && bid !== 'c2_punk' && k && /c2_punk|punkY/.test(String(k))) k = bid + '_fig';
    return k;
  }
  function nameOf(who) {
    var id = who, bid = baseId(who);
    if (typeof NM !== 'undefined' && NM && NM[id]) return NM[id];
    if (NM0[id]) return NM0[id];
    if (typeof NM !== 'undefined' && NM && NM[bid]) return NM[bid];
    if (NM0[bid]) return NM0[bid];
    try {
      var CH = root.ENGINE && root.ENGINE.chars && root.ENGINE.chars();
      if (CH && CH[bid] && CH[bid].name) return CH[bid].name;
    } catch (e) {}
    return bid || id || '';
  }
  /* FFF_C2EV.force / .talk close over the pre-wrap spawnEvent; route them through IN. */
  if (root.FFF_C2EV && !root.FFF_C2EV._turfevForce) {
    root.FFF_C2EV.force = function (id, opt) {
      var E = (root.FFF_C2EV.EV_BY || IN.EV_BY)[id];
      return IN.spawnEvent(E, Object.assign({ force: 1, ignoreMax: 1, ignoreRegion: 1, ignoreCd: 1, ignoreDown: 1 }, opt || {}));
    };
    var talk0 = root.FFF_C2EV.talk;
    root.FFF_C2EV.talk = function (id, variant) {
      var L = IN.st().live[id];
      if (!L) {
        var r = IN.spawnEvent((root.FFF_C2EV.EV_BY || IN.EV_BY)[id], { force: 1, ignoreMax: 1, ignoreRegion: 1, ignoreCd: 1, ignoreDown: 1 });
        L = r && r.live;
      }
      if (!L) return { ok: 0 };
      return talk0.call(root.FFF_C2EV, id, variant);
    };
    root.FFF_C2EV._turfevForce = 1;
  }
  if (root.FFF_C2X_CHOICE && !root.FFF_C2X_CHOICE._turfev) {
    var ch0 = root.FFF_C2X_CHOICE;
    root.FFF_C2X_CHOICE = function (who, text, btns) {
      var id = baseId(who) || who;
      /* if a live harass/wall is talking, prefer that event's gang id when `who` is missing/wrong */
      try {
        var list = IN.liveList && IN.liveList(), i, L, st = IN.st && IN.st();
        if (st && st.talking && list) {
          for (i = 0; i < list.length; i++) if (list[i].id === st.talking) { L = list[i]; break; }
          if (L && L.def && L.def.g && letOf(id) && letOf(id) !== L.def.g) id = ({ H: 'c2_hustler', P: 'c2_punk', R: 'c2_boso', S: 'c2_suit' })[L.def.g] || id;
        }
      } catch (eC) {}
      var nm = nameOf(who && letOf(who) ? who : id);
      var fig = figOf(who && letOf(who) ? who : id);
      ev('world:turfev:choice:' + id + ':' + nm + ':' + fig);
      var q = /^<(p|div)\b/.test(text) ? text : '\u201c' + text + '\u201d';
      if (typeof dialog === 'function') {
        dialog('<div class="sh"><b class="snm">' + nm + '</b></div><div class="tw"><p class="q">' + q + '</p></div>', btns, fig, { choice: 1, speaker: 1, name: nm });
        return;
      }
      return ch0.call(this, id, text, btns);
    };
    root.FFF_C2X_CHOICE._turfev = 1;
  }
  root.FFF_TURFEV = {
    v: 1, SCENE_R: SCENE_R, baseId: baseId, letOf: letOf, facOf: facOf, ownFac: ownFac,
    eventBlockedAt: eventBlockedAt, zoneInfo: zoneInfo, syncWonEx: syncWonEx,
    scrubScene: scrubScene, menConsistent: menConsistent, dropBlockedLive: dropBlockedLive,
    nameOf: nameOf, figOf: figOf, letterForFac: letterForFac
  };
  ev('world:turfev:ready');
  } catch (eAll) { try { ev('world:turfev:err:init:' + (eAll && (eAll.stack || eAll.message))); } catch (e2) {} }
})(window);

/* v6.5.66 FFF_NALLEY: Nails alley gym-exit spawn + handshake cine (Erik t610u / t611u).
 * After Four Corners, every border (including X2, the west-side Nails alley) can start as soon
 * as you walk up. After a won clash the backed spokesman stays, walks to Ryo, offers a hand,
 * and they shake; Flip then walks in from off-screen. Wraps only. No new rAF / interval:
 * walks use the existing 13u stepper; resume rides c2Pop / c2Frame. */
(function (root) {
  try {
  if (typeof c2S !== 'function' || typeof ev !== 'function') { try { ev('world:nalley:skip'); } catch (e0) {} return; }
  var MAN = { arc: 'c2_punk', neo: 'c2_suit', bat: 'c2_hustler', dep: 'c2_boso' };
  var HI = {
    arc: 'You hit like a Punk. Nails likes people who pay back.',
    neo: 'Clean work. Jin keeps a seat for people who earn.',
    bat: 'Ha! G\u014dda would feed you for that.',
    dep: 'You showed up on time. Masa notices that.'
  };
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function S() { try { return c2S(); } catch (e) { return null; } }
  function E() { var s = S(); return (s && s.e) || {}; }
  function inTown() { try { return c2Room() === 'town'; } catch (e) { return false; } }
  function busyHard() { return !!(W.dgFight || W.fading || W.paused || W.ambOn); }
  function sv() { try { if (typeof save === 'function') save(); } catch (e) {} }

  /* ---- 1) start a waiting border if the approach edge was eaten while another clash ran ---- */
  function retrigger() {
    if (!on() || !inTown() || W.g38c || busyHard() || W.dlg || W.cut || W.busy) return;
    try { var eH2 = E(); if (eH2 && eH2.lockAsk && eH2.lockAsk.fac && !eH2.run_fac) return; } catch (eR2) {}
    if (W.nalleyCine && W.nalleyCine.st && W.nalleyCine.st !== 'done') return;
    if (typeof g38tRoam === 'function' && !g38tRoam()) return;
    if (typeof tagsLive === 'function' && !tagsLive()) return;
    var r = W.ryo; if (!r || typeof G38T === 'undefined' || !G38T.BORDER) return;
    var R = (G38T.CLASH && G38T.CLASH.r) || 600, best = null, bd = R + 1;
    Object.keys(G38T.BORDER).forEach(function (b) {
      var B = G38T.BORDER[b], d = Math.hypot(r.x - B.at[0], r.y - B.at[1]);
      if (d >= R || d >= bd) return;
      if (E()['g38win_' + b]) return;
      var A = typeof g38tFoe === 'function' ? g38tFoe(B.a) : null;
      var Z = typeof g38tFoe === 'function' ? g38tFoe(B.b) : null;
      if (typeof g38tCalm === 'function' ? !(g38tCalm(A) && g38tCalm(Z)) : !(A && Z)) return;
      best = b; bd = d;
    });
    if (!best) return;
    W.g38in = W.g38in || {}; W.g38in[best] = 1;
    ev('world:nalley:retrigger:' + best);
    try { g38tStart(best, 'nalley'); } catch (eS) { ev('world:nalley:err:start:' + (eS && eS.message)); }
  }
  function holdClashes() {
    if (W.nalleyCine && W.nalleyCine.st && W.nalleyCine.st !== 'done') return true;
    if (W.cut && (W.nalleyCine || (E() && E().lockAsk && !E().run_fac))) return true;
    try { var e = E(); if (e && e.lockAsk && e.lockAsk.fac && !e.run_fac) return true; } catch (eH) {}
    return false;
  }
  if (typeof g38tClashCheck === 'function') {
    var ck0 = g38tClashCheck;
    g38tClashCheck = function () {
      if (holdClashes()) return;
      var r = ck0.apply(this, arguments);
      try { retrigger(); } catch (eR) {}
      return r;
    };
  }
  if (typeof g38tStart === 'function') {
    var gs1 = g38tStart;
    g38tStart = function (b) {
      if (holdClashes()) { ev('world:nalley:holdclash:' + b); return false; }
      return gs1.apply(this, arguments);
    };
  }
  if (typeof g38tDrop === 'function') {
    var gd0 = g38tDrop;
    g38tDrop = function (f) {
      if (f && f.nalleyKeep) return;
      return gd0.apply(this, arguments);
    };
  }
  /* arm the handshake the moment the clash is won, so a nearby overlapping border (X1 sits inside X2's 600px radius) cannot start during the 1.8s ask delay */
  if (typeof c2BackX === 'function') {
    var bxN = c2BackX;
    c2BackX = function (win, st) {
      var r = bxN.apply(this, arguments);
      try {
        var c = st && st.ctx || {}, s = S();
        if (win && st && !st.escaped && c.g38clash && s && s.e && !s.e.run_fac && !s.e.solo) {
          s.e.lockAsk = { fac: c.g38clash.backed, b: c.g38clash.b };
          sv();
          /* do not set W.cut here: c2sLockAsk waits until W.cut is clear (1.8s retry). holdClashes() already blocks other borders via lockAsk. */
          ev('world:nalley:arm:' + c.g38clash.backed + ':' + c.g38clash.b);
        } else if (c.g38clash && s && s.e && s.e.pledge) { delete s.e.pledge; sv(); ev('world:nalley:pledge:cleared'); } /* lost or ran: nothing was committed */
      } catch (eB) { ev('world:nalley:err:arm:' + (eB && eB.message)); }
      return r;
    };
  }

  /* ---- 2) handshake cine ---- */
  function camScale() {
    try { return (root.WORLD_API && WORLD_API.W && WORLD_API.W.S) || W.S || 1; } catch (e) { return 1; }
  }
  function lockIn(on1) {
    if (on1) { W.cut = true; W.path = []; if (W.ryo) W.ryo.v = 0; try { if (typeof stickEnd === 'function') stickEnd(); } catch (e) {} }
    else W.cut = false;
  }
  function crewFac(k) {
    var id = null;
    try {
      var c = (typeof c2Crew === 'function' && c2Crew(k)) || null;
      if (c && c.ids && c.ids[0]) id = c.ids[0];
    } catch (e) {}
    if (!id && typeof C2CREW !== 'undefined') {
      for (var i = 0; i < C2CREW.length; i++) if (C2CREW[i].k === k && C2CREW[i].ids) { id = C2CREW[i].ids[0]; break; }
    }
    return (typeof G38T !== 'undefined' && G38T.FAC && id) ? G38T.FAC[id] : null;
  }
  function keptMan() {
    var m = W.nalleyMan;
    if (m && m.el && m.el.parentNode) return m; /* v6.5.67: the claimed sprite (no longer a W.dgF record, so the crew AI cannot walk him home mid-scene) */
    var L = W.dgF || [], i, f;
    for (i = 0; i < L.length; i++) { f = L[i]; if (f && f.nalleyKeep && f.s && f.s.el && f.s.el.parentNode) return f; }
    return null;
  }
  function sprOf(f) { return f && (f.s || f); }
  function spawnMan(id, x, y) {
    var s = null;
    try { s = c2Npc(id, x, y, 0); } catch (e) { ev('world:nalley:err:npc:' + (e && e.message)); return null; }
    if (!s) return null;
    s.nalleyKeep = 1; s.n13id = id; s.id = id;
    if (s.el) s.el.classList.add('nalley');
    W.nalleyMan = s;
    ev('world:nalley:spawn:' + id);
    return s;
  }
  /* take the kept crew man out of the crew AI for the scene: he is the same sprite, he just stops being steered home */
  function claimMan(m) {
    var sp = sprOf(m); if (!sp) return null;
    try { var i = (W.dgF || []).indexOf(m); if (i >= 0) W.dgF.splice(i, 1); } catch (e) {}
    sp.nalleyKeep = 1; if (sp.el) sp.el.classList.add('nalley');
    W.nalleyMan = sp;
    ev('world:nalley:claim');
    return sp;
  }
  function dropMan(s) {
    if (!s) return;
    s.nalleyKeep = 0;
    try {
      if (s.s && typeof g38tDrop === 'function') g38tDrop(s);
      else if (s.el && s.el.parentNode) s.el.remove();
      s.gone = 1;
    } catch (e) {}
    if (W.nalleyMan === s || W.nalleyMan === s.s) W.nalleyMan = null;
  }
  function face(s, x, y) {
    if (!s) return;
    try { if (s.walker && typeof c2Face === 'function') c2Face(s, x, y); else if (typeof waddle === 'function') waddle(s, 0, Math.atan2(y - (s.y || 0), x - (s.x || 0))); } catch (e) {}
  }
  function pos(s) { s = sprOf(s) || s; return s ? [s.x, s.y] : [0, 0]; }
  function walkTo(s, dest, done) {
    s = sprOf(s) || s;
    if (!s || !dest) { if (done) done(); return; }
    var pts = null;
    try { if (typeof findPath === 'function') pts = findPath(s.x, s.y, dest[0], dest[1]); } catch (e) {}
    if (!pts || !pts.length) pts = [dest];
    var i = 0, last = performance.now(), tok = s.nalleyTok = (s.nalleyTok | 0) + 1;
    var sp = (typeof SPEED === 'number' ? SPEED : 137); /* a normal walk, the same pace Flip walks at */
    (function step() {
      if (s.gone || (s.el && !s.el.parentNode) || s.nalleyTok !== tok) return;
      if (W.nalleySkipWalk) { s.x = dest[0]; s.y = dest[1]; try { if (typeof place === 'function') place(s, 0); } catch (eP) {} if (done) done(); return; }
      var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      var p = pts[i];
      if (!p) { try { if (s.walker) { s.actMove = 0; s.run = false; if (typeof animWalk === 'function') animWalk(s, 0); } else if (typeof waddle === 'function') waddle(s, 0, s.fa || 0); } catch (eW) {} if (done) done(); return; }
      var dx = p[0] - s.x, dy = p[1] - s.y, d = Math.hypot(dx, dy), mv = Math.min(d, sp * dt);
      if (d < 1.5) { i++; requestAnimationFrame(step); return; }
      s.x += dx / d * mv; s.y += dy / d * mv;
      try {
        if (s.walker) { s.actMove = 1; s.run = false; if (typeof faceDir === 'function') s.dir = faceDir(s.dir, dx, dy); if (typeof animWalk === 'function') animWalk(s, mv); }
        else if (typeof waddle === 'function') { s.fa = Math.atan2(dy, dx); waddle(s, mv, s.fa); }
        if (typeof place === 'function') place(s, 0);
      } catch (eS) {}
      requestAnimationFrame(step);
    })();
  }
  function hsClear() {
    var el = document.getElementById('nalleyhs');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  /* off-camera spots on the street (v6.5.67): the spokesman walks in from one and leaves to one, so nobody pops in or out on screen */
  function viewBox() {
    var S = camScale() || 1, c = W.cam || { x: 0, y: 0 };
    return { x0: c.x, y0: c.y, x1: c.x + 390 / S, y1: c.y + 844 / S };
  }
  function offSpot(from) {
    var r = W.ryo; if (!r) return null;
    var v = viewBox(), pad = 170, ok = function (p) { return typeof okAt !== 'function' || okAt(p[0], p[1]); };
    var C = [[r.x, v.y1 + pad], [v.x0 - pad, r.y + 50], [v.x1 + pad, r.y + 50], [v.x0 - pad, v.y1 + pad], [v.x1 + pad, v.y1 + pad], [r.x, v.y0 - pad]].filter(ok);
    if (!C.length) return null;
    if (!from) return C[0];
    C.sort(function (a, b) { return Math.hypot(a[0] - from[0], a[1] - from[1]) - Math.hypot(b[0] - from[0], b[1] - from[1]); });
    return C[0];
  }
  function onCam(s) {
    var v = viewBox(); s = sprOf(s) || s; if (!s) return false;
    return s.x > v.x0 - 30 && s.x < v.x1 + 30 && s.y > v.y0 - 50 && s.y < v.y1 + 50;
  }
  /* the spokesman walks off the street (the "no" answer, or a join with no follow-up cinematic) */
  function leaveMan(man, done) {
    var sp = sprOf(man) || man;
    if (!sp || !sp.el || !sp.el.parentNode) { if (done) done(); return; }
    var dest = offSpot([sp.x, sp.y]), fin = function () { if (sp.nalleyLeft) return; sp.nalleyLeft = 1; dropMan(sp); if (done) done(); };
    if (!dest) { fin(); return; }
    W.nalleySkipWalk = 0;
    ev('world:nalley:leave');
    walkTo(sp, dest, fin);
    setTimeout(fin, 14000);
  }

  function stopCine(why) {
    W.nalleySkipWalk = 1;
    hsClear();
    skipBtn(0);
    lockIn(0);
    try { if (typeof cinBars === 'function') cinBars(0); } catch (eB) {}
    W.nalleyCine = null;
    ev('world:nalley:cine:end:' + (why || 'done'));
  }

  function offerSpot(r, man) {
    var mx = (sprOf(man) || man).x, my = (sprOf(man) || man).y;
    var side = mx >= r.x ? 1 : -1;
    var to = [r.x + side * 42, r.y + 6];
    if (typeof okAt === 'function' && !okAt(to[0], to[1])) to = [r.x - side * 42, r.y + 6];
    if (typeof okAt === 'function' && !okAt(to[0], to[1])) to = [r.x, r.y + 48];
    return to;
  }

  function ensureMan(f) {
    var m = keptMan();
    if (m) { var sp0 = sprOf(m); if (m !== sp0 || W.nalleyMan !== sp0) claimMan(m); return sprOf(m); }
    var r = W.ryo, id = MAN[f] || 'c2_punk';
    /* he was lost (a reload, a room pop): he walks in from off-camera instead of appearing beside Ryo */
    var spot = offSpot(null);
    var x = spot ? spot[0] : r.x + 90, y = spot ? spot[1] : r.y + 20;
    var s = spawnMan(id, x, y);
    if (s) face(s, r.x, r.y);
    return s;
  }

  function pledged(f) { var p = E().pledge; return !!(p && p.fac === f); } /* set by the Yes on the pre-fight confirm */
  function askDialog(f) {
    var s = S(); if (!s || s.e.run_fac) { stopCine('already'); return; }
    if (pledged(f)) { ev('world:nalley:pledged:' + f); doJoin(f); return; } /* already committed before the fight: no second question */
    var m = MAN[f], nm = (typeof c2sFacName === 'function' ? c2sFacName(f) : f);
    ev('world:nalley:ask:' + f);
    try {
      dialog(
        '<b>' + nm + '</b><p class="q">\u201cJoin us and you\u2019re ours. The other three crews will come for you.\u201d</p>',
        [
          ['Walk away', function () { walkOff(f); }, ''],
          ['Join them', function () { doJoin(f); }, 'hot']
        ],
        m + '_fig',
        { versus: 1, name: nm }
      );
    } catch (eD) {
      ev('world:nalley:err:dlg:' + (eD && eD.message));
      try { if (typeof c2sLock === 'function') c2sLock(f); } catch (eL) {}
      stopCine('dlgerr');
    }
  }

  function walkOff(f) {
    ev('world:c2:lock:no:' + f);
    ev('world:nalley:walkoff:' + f);
    var s = S(); if (s && s.e) { delete s.e.lockAsk; delete s.e.pledge; sv(); }
    var man = keptMan() || W.nalleyMan;
    hsClear();
    stopCine('no');
    leaveMan(man); /* control is back at once; he strolls off the street */
  }

  /* YES. No handshake: the join is the answer. For the Punks the Flip cutscene (cinematic 2, in 13u) takes over: it keeps the input
   * lock, goes through black and removes the spokesman there. For any other crew there is no second cinematic, so he walks off. */
  function doJoin(f) {
    var s = S(); if (!s || s.e.run_fac) { stopCine('already'); return; }
    ev('world:nalley:join:' + f);
    var r = W.ryo, man = keptMan() || W.nalleyMan;
    lockIn(1); hsClear();
    if (r && man) { var mp = sprOf(man) || man; face(r, mp.x, mp.y); face(mp, r.x, r.y); }
    if (s.e) { delete s.e.lockAsk; delete s.e.pledge; sv(); }
    try { c2sLock(f); } catch (eL) { ev('world:nalley:err:lock:' + (eL && eL.message)); }
    lockIn(1); /* c2sLock's safe mode clears talk locks; Ryo stays held */
    var pend = false; try { pend = E().n13 === 'cut'; } catch (eP) {}
    if (pend) {
      skipBtn(0); W.nalleyCine = null; /* W.cut stays on; cutStart (cinematic 2) owns the camera, the bars and the release */
      ev('world:nalley:join:cine2');
      /* closing the question can drop the lock a beat later: keep Ryo held until cutStart takes over */
      [40, 220, 700, 1300, 1900].forEach(function (ms) { setTimeout(function () { try { if (!W.n13cutGo && E().n13 === 'cut' && !W.cut) { lockIn(1); ev('world:nalley:join:relock'); } } catch (eR) {} }, ms); });
    } else {
      stopCine('yes');
      leaveMan(man);
    }
  }
  function joinMid() { /* called by cutStart while the screen is black */
    var m = keptMan() || W.nalleyMan;
    if (m) dropMan(m);
    var m2 = W.nalleyMan; if (m2) dropMan(m2);
    W.nalleyCine = null;
    ev('world:nalley:join:mid');
  }

  function startCine(f, from) {
    var s = S(); if (!s || !on() || s.e.run_fac) return;
    if (W.nalleyCine && W.nalleyCine.st && W.nalleyCine.st !== 'done') return;
    if (busyHard()) { setTimeout(function () { startCine(f, from); }, 500); return; }
    s.e.lockAsk = { fac: f, b: (s.e.lockAsk && s.e.lockAsk.b) || (W.n13clash && W.n13clash.b) || (W.g38c && W.g38c.b) || '' };
    sv();
    W.nalleyCine = { st: 'walk', fac: f, from: from || 'ask' };
    W.nalleySkipWalk = 0;
    skipBtn(1);
    lockIn(1);
    try { if (W.g38c && typeof g38tEnd === 'function' && W.g38c.b !== ((E().lockAsk && E().lockAsk.b) || '')) g38tEnd(W.g38c, 'nalley'); } catch (eE) {}
    ev('world:nalley:cine:start:' + f + ':' + (from || 'ask'));
    if (pledged(f) && f === 'arc') { skipBtn(0); ev('world:nalley:pledged:flip'); doJoin(f); return; } /* the Punks: straight to Flip coming down the street */
    var r = W.ryo, man = ensureMan(f);
    if (!r || !man) { askDialog(f); return; }
    var to = offerSpot(r, man);
    function afterWalk() {
      if (!W.nalleyCine || W.nalleyCine.st !== 'walk') return;
      W.nalleyCine.st = 'offer';
      skipBtn(0);
      face(man, r.x, r.y); face(r, (sprOf(man) || man).x, (sprOf(man) || man).y);
      if (W.aoi) face(W.aoi, (sprOf(man) || man).x, (sprOf(man) || man).y);
      ev('world:nalley:offer:' + f);
      var lines = [[MAN[f], HI[f] || HI.arc]];
      try {
        scene(null, lines, function () { askDialog(f); });
      } catch (eS) { askDialog(f); }
    }
    try {
      if (typeof camera === 'function') camera(true);
    } catch (eC) {}
    walkTo(man, to, afterWalk);
  }

  if (typeof c2sLockAsk === 'function') {
    var ask0 = c2sLockAsk;
    c2sLockAsk = function (f) {
      var s = S(); if (!s || s.e.run_fac) return;
      ev('world:c2:lock:ask:' + f);
      startCine(f, 'ask');
    };
  }

  /* skip a walk (punk or Flip) with the on-screen Skip control or a tap while W.cut and no dialog */
  function skipBtn(on1) {
    var el = document.getElementById('nalleyskip');
    try { if (root.FFF_NGSKIP) { if (on1) root.FFF_NGSKIP.arm('ch2:nalley', { name: 'ch2:nalley', chapter: 2, swallow: 1, active: function () { return !!(W.cut && !W.dlg && ((W.nalleyCine && W.nalleyCine.st === 'walk') || W.n13cutGo)); }, skip: function () { skipWalk(); } }); else root.FFF_NGSKIP.disarm('ch2:nalley'); } } catch (eN) {}
    if (!on1) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    if (el) return;
    el = document.createElement('button');
    el.id = 'nalleyskip'; el.type = 'button'; el.textContent = 'Skip';
    el.style.cssText = 'position:fixed;right:10px;top:44px;z-index:90;padding:6px 12px;border:2px solid #f6f1e4;background:#1a2740;color:#f6f1e4;font:700 13px/1 system-ui,sans-serif;border-radius:10px;';
    el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); skipWalk(); });
    (document.body || document.documentElement).appendChild(el);
  }
  function skipWalk() {
    if (!W.cut || W.dlg) return false;
    if (W.nalleyCine && W.nalleyCine.st === 'walk') { W.nalleySkipWalk = 1; ev('world:nalley:skip:walk'); skipBtn(0); return true; }
    if (W.n13cutGo && !W.dlg) {
      ev('world:nalley:skip:flip');
      W.nalleySkipFlip = 1;
      skipBtn(0);
      return true;
    }
    return false;
  }
  document.addEventListener('click', function (e) {
    var t = e.target, lab = (t && (t.textContent || (t.getAttribute && t.getAttribute('aria-label')))) || '';
    if (/^Skip/i.test(String(lab).trim()) || (t && t.classList && t.classList.contains('skip'))) skipWalk();
  }, true);

  function resume() {
    if (!on() || !inTown()) return;
    var s = S(); if (!s) return;
    if (s.e.lockAsk && s.e.lockAsk.fac && !s.e.run_fac && !(W.nalleyCine && W.nalleyCine.st)) {
      ev('world:nalley:resume:ask:' + s.e.lockAsk.fac);
      setTimeout(function () { startCine(s.e.lockAsk.fac, 'resume'); }, 400);
    }
  }
  if (typeof c2Pop === 'function') {
    var pop0 = c2Pop;
    c2Pop = function () {
      var r = pop0.apply(this, arguments);
      try { if (W.nalleyMan && !(W.nalleyCine && W.nalleyCine.st) && !W.n13cutGo && !W.cut) dropMan(W.nalleyMan); } catch (eM) {} /* a room pop leaves no orphan spokesman */
      try { resume(); } catch (eP) { ev('world:nalley:err:pop:' + (eP && eP.message)); }
      return r;
    };
  }
  if (typeof c2Frame === 'function') {
    var fr0 = c2Frame, acc = 0;
    c2Frame = function (dt) {
      var r = fr0.apply(this, arguments);
      try {
        acc += (dt || 0.016);
        if (acc > 0.5) { acc = 0; if (!W.g38c) retrigger(); }
        if (W.nalleySkipFlip) {
          /* Flip's 13u move() is not skippable from here; cutStart will still finish. Flag is informational. */
        }
      } catch (eF) {}
      return r;
    };
  }

  root.FFF_NALLEY = { retrigger: retrigger, startCine: startCine, resume: resume, keep: keptMan, joinMid: joinMid };
  ev('world:nalley:ready');
  } catch (eAll) { try { ev('world:nalley:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})(window);

/* @@FFF_V67_BEGIN */
/* v6.5.67 FFF_V67 (Erik t641u-t643u): Ch2 town storefront fixes. Painted once into canvases on town pop; no new loop.
 *  - LUCKY 7 gets its own loud pachinko front (east end of its block, 3284-3460), closed: a tap says "Shutters down. Opens after dark."
 *    The old wide LUCKY 7 board (atlas prop hsign_5) that hung over Chiyo Wagashi is taken down.
 *  - Tsukikage Kampo (the herbalist): the two bathhouse YU props (noren_5, vsign_8) come down; a green \u85ac noren and a vertical \u6f22\u65b9 neon go up.
 *  - The h_east dumpster leaves the Sato Liquor roof edge for the lantern lane (street level, against the east block), hide beside it on open ground.
 * Taps: the shopfront itself is the hit area (generous rect, no floating tag). */
(function (root) {
  try {
  if (typeof INT === 'undefined' || !INT.c2_town || typeof C2W === 'undefined' || typeof c2Room !== 'function') { try { ev('world:v67:skip'); } catch (e0) {} return; }
  var V = root.FFF_V67 = { v: 1 };
  var INK = '#1a1220';
  function town() { try { return (typeof chN !== 'function' || chN() === 2) && c2Room() === 'town'; } catch (e) { return false; } }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function R(g, x, y, w, h, f, ink, lw) { g.fillStyle = f; g.fillRect(x, y, w, h); if (ink !== 0) { g.strokeStyle = ink || INK; g.lineWidth = lw || 3; g.strokeRect(x, y, w, h); } }
  function ell(g, x, y, rx, ry, f, ink, lw) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (f) { g.fillStyle = f; g.fill(); } if (ink !== 0) { g.strokeStyle = ink || INK; g.lineWidth = lw || 2.5; g.stroke(); } }
  function txt(g, s, x, y, px, col, wt, al) { g.font = (wt || '900 ') + px + 'px "Noto Sans CJK JP","Noto Serif CJK JP",Georgia,serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
  function otxt(g, s, x, y, px, col, ol, lw) { g.font = '900 ' + px + 'px "Noto Sans CJK JP",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = lw || 4; g.strokeStyle = ol || INK; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); }
  function glow(g, x, y, r, col) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }

  /* ---------- LUCKY 7: 176 x 190, left 3284, bottom flush on the shopsE wall (y 2600) ---------- */
  var LK = { x: 3284, y: 2410, w: 176, h: 190 };
  function paintLucky() {
    var c = cv(LK.w, LK.h), g = c.getContext('2d'), W0 = LK.w, H0 = LK.h, i;
    g.lineJoin = 'round'; g.lineCap = 'round';
    /* lacquer-black body with a red trim */
    R(g, 0, 0, W0, H0, '#1c0c16', 0);
    R(g, 0, 0, W0, H0, 'rgba(0,0,0,0)', '#7a1420', 4);
    /* marquee: red frame, black board, a ring of bulbs (lit / dim alternate, static), gold LUCKY 7 */
    glow(g, W0 / 2, 36, 96, 'rgba(255,190,70,.38)');
    R(g, 6, 6, W0 - 12, 60, '#c8202a', INK, 3);
    R(g, 14, 14, W0 - 28, 44, '#120608', INK, 2);
    for (i = 0; i < 14; i++) { var bx = 12 + i * 11.7; ell(g, bx, 10, 2.6, 2.6, i % 2 ? '#fff4c0' : '#e8a030', 0); ell(g, bx, 62, 2.6, 2.6, i % 2 ? '#e8a030' : '#fff4c0', 0); }
    for (i = 0; i < 4; i++) { ell(g, 10, 20 + i * 11, 2.6, 2.6, i % 2 ? '#fff4c0' : '#e8a030', 0); ell(g, W0 - 10, 20 + i * 11, 2.6, 2.6, i % 2 ? '#e8a030' : '#fff4c0', 0); }
    otxt(g, 'LUCKY', 70, 37, 22, '#ffd860', '#7a1420', 5);
    otxt(g, '7', 140, 36, 36, '#ff3a48', '#ffd860', 4);
    /* pink neon strip: \u30d1\u30c1\u30f3\u30b3\u30fb\u30b9\u30ed\u30c3\u30c8 */
    R(g, 6, 70, W0 - 12, 22, '#0c0610', INK, 2);
    glow(g, W0 / 2, 81, 70, 'rgba(255,90,200,.30)');
    txt(g, '\u30d1\u30c1\u30f3\u30b3\u30fb\u30b9\u30ed\u30c3\u30c8', W0 / 2, 81, 12, '#ff8ad8', '900 ');
    /* side nobori (yellow banners, red \u65b0\u53f0) on posts */
    [[4, '#ffd23a'], [W0 - 22, '#ffd23a']].forEach(function (p) {
      R(g, p[0] + 8, 94, 3, H0 - 96, '#3a3440', 0);
      R(g, p[0], 98, 18, 62, p[1], INK, 2);
      txt(g, '\u65b0', p[0] + 9, 114, 12, '#c8202a', '900 '); txt(g, '\u53f0', p[0] + 9, 132, 12, '#c8202a', '900 ');
      R(g, p[0], 150, 18, 4, '#c8202a', 0); });
    /* entrance: steel roll shutters down, a \u6e96\u5099\u4e2d card taped on */
    R(g, 26, 98, W0 - 52, H0 - 100, '#8a8f9c', INK, 3);
    for (var y = 104; y < H0 - 4; y += 6) { g.fillStyle = 'rgba(30,30,40,.35)'; g.fillRect(28, y, W0 - 56, 1.6); }
    R(g, 26, 98, W0 - 52, 8, '#5a5e6a', INK, 2);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(30, 110, 10, H0 - 116);
    R(g, W0 / 2 - 24, 128, 48, 22, '#f6f0e2', INK, 2);
    txt(g, '\u6e96\u5099\u4e2d', W0 / 2, 139, 11, '#c8202a', '900 ');
    R(g, W0 / 2 - 30, H0 - 12, 60, 6, '#3a3e48', INK, 1.5); /* shutter handle bar */
    return c;
  }
  /* ---------- Tsukikage Kampo: green \u85ac noren (130x90 like the atlas noren) + vertical \u6f22\u65b9 neon (70x260) ---------- */
  function paintNoren() {
    var c = cv(130, 90), g = c.getContext('2d'); g.lineJoin = 'round';
    R(g, 6, 4, 118, 7, '#3b2a22', INK, 2);
    for (var k = 0; k < 3; k++) { var nx = 8 + k * 38.5; g.fillStyle = '#2f6a3c'; g.beginPath(); g.moveTo(nx, 11); g.lineTo(nx + 36, 11); g.lineTo(nx + 36, 78); g.quadraticCurveTo(nx + 18, 85, nx, 78); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(nx + 3, 14, 5, 58); }
    ell(g, 65, 42, 21, 21, '#f2ead6', INK, 2);
    txt(g, '\u85ac', 65, 43, 26, '#2f6a3c', '900 ');
    g.fillStyle = 'rgba(242,234,214,.85)'; for (k = 0; k < 3; k++) g.fillRect(12 + k * 38.5, 70, 28, 2.5);
    return c;
  }
  function paintVNeon() {
    var c = cv(70, 260), g = c.getContext('2d'); g.lineJoin = 'round';
    R(g, 31, 0, 8, 22, '#3a3440', INK, 2); /* bracket */
    glow(g, 35, 120, 60, 'rgba(120,255,160,.28)');
    R(g, 8, 16, 54, 236, '#0e1a12', INK, 3);
    R(g, 13, 21, 44, 226, 'rgba(0,0,0,0)', '#7affa0', 2);
    g.shadowColor = 'rgba(120,255,160,.9)'; g.shadowBlur = 8;
    txt(g, '\u6f22', 35, 62, 30, '#c8ffd8', '900 '); txt(g, '\u65b9', 35, 108, 30, '#c8ffd8', '900 ');
    g.shadowBlur = 0;
    ell(g, 35, 176, 19, 19, '#1f4a2a', '#7affa0', 2);
    g.shadowColor = 'rgba(120,255,160,.9)'; g.shadowBlur = 6; txt(g, '\u85ac', 35, 177, 22, '#e8fff0', '900 '); g.shadowBlur = 0;
    txt(g, 'KAMPO', 35, 226, 10, '#7affa0', '900 ');
    return c;
  }
  var CV = {};
  function host() { var s = document.querySelector('#world .nqprop, #wimap .nqprop, .nqprop'); if (s && s.parentNode) return s.parentNode; var p = document.querySelector('i.c2prop'); return p && p.parentNode || document.getElementById('world') || document.getElementById('wimap'); }
  function put(key, paint, x, y, w, h, z) {
    var el = CV[key]; if (el && el.isConnected) return el;
    var H = host(); if (!H) return null;
    if (!el) { el = CV[key] = paint(); el.className = 'nqprop'; el.id = 'v67_' + key; el.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;z-index:' + (100 + z) + ';pointer-events:none'; }
    H.appendChild(el); try { if (W && W.ints) W.ints.push({ el: el }); } catch (eI) {}
    return el;
  }
  function propMove(key, x, y) {
    var e = document.querySelector('i.c2prop[data-p="' + key + '"]'), A = C2W.props && C2W.props.atlas && C2W.props.atlas[key]; if (!e || !A) return false;
    var L = (x - A[4]) + 'px', T = (y - A[5]) + 'px'; if (e.style.left === L && e.style.top === T) return true;
    e.style.left = L; e.style.top = T; e.style.zIndex = 100 + Math.round(y);
    (W.c2pall || []).forEach(function (p) { if (p.e === e) { p.x = x - A[4]; p.y = y - A[5]; p.off = undefined; } });
    return true;
  }
  function propHide(key, x, y) {
    var A = C2W.props && C2W.props.atlas && C2W.props.atlas[key]; if (!A) return 0;
    var nodes = document.querySelectorAll('i.c2prop[data-p="' + key + '"]'), n = 0;
    for (var i = 0; i < nodes.length; i++) { var e = nodes[i], l = parseFloat(e.style.left), t = parseFloat(e.style.top);
      if (Math.abs(l - (x - A[4])) < 6 && Math.abs(t - (y - A[5])) < 6) { e.style.left = '-4000px'; e.style.top = '-4000px'; e.style.display = 'none'; n++;
        (W.c2pall || []).forEach(function (p) { if (p.e === e) { p.x = -4000; p.y = -4000; p.off = undefined; } }); } }
    return n;
  }
  V.propHide = propHide;
  /* ---------- dumpster h_east: data moves once at load (before the town is built), the DOM node is re-checked on pop ---------- */
  var CAN0 = [3740, 2300], CAN1 = [3840, 2752];
  (function moveCanData() {
    try {
      (C2W.props.place || []).forEach(function (q) { if (q && q[0] === 'dumpster' && q[1] === CAN0[0] && q[2] === CAN0[1]) { q[1] = CAN1[0]; q[2] = CAN1[1]; } });
      (C2W.pblocks || []).forEach(function (b) { if (b && b[0] === 3684 && b[1] === 2268 && b[2] === 3796 && b[3] === 2304) { b[0] = CAN1[0] - 56; b[1] = CAN1[1] - 36; b[2] = CAN1[0] + 56; b[3] = CAN1[1]; } });
      (C2W.hides || []).forEach(function (hd) { if (hd && hd.id === 'h_east') { hd.r = [CAN1[0] + 72, CAN1[1] - 56, CAN1[0] + 140, CAN1[1] + 2]; hd.at = [CAN1[0] + 106, CAN1[1] - 22]; hd.v67 = 1; } });
      INT.c2_town.G = null;
    } catch (eC) { try { ev('world:v67:err:can:' + (eC && eC.message)); } catch (e2) {} }
  })();
  function moveCanDom() {
    var A = C2W.props && C2W.props.atlas && C2W.props.atlas.dumpster, ax = A ? A[4] : 70, ay = A ? A[5] : 94;
    var nodes = document.querySelectorAll('i.c2prop[data-p="dumpster"]');
    for (var i = 0; i < nodes.length; i++) { var e = nodes[i], l = parseFloat(e.style.left) || 0, t = parseFloat(e.style.top) || 0;
      if (Math.abs(l - (CAN0[0] - ax)) < 6 && Math.abs(t - (CAN0[1] - ay)) < 6) { e.style.left = (CAN1[0] - ax) + 'px'; e.style.top = (CAN1[1] - ay) + 'px'; e.style.zIndex = 100 + CAN1[1];
        (W.c2pall || []).forEach(function (p) { if (p.e === e) { p.x = CAN1[0] - ax; p.y = CAN1[1] - ay; p.off = undefined; } }); } }
  }
  /* ---------- town pop: canvases + prop swaps ---------- */
  function dress() {
    if (!town()) return;
    /* the town's props can be built twice (two DOM copies of each); take down every copy at the spot, leave copies elsewhere alone */
    propHide('hsign_5', 3080, 2456); /* the wide LUCKY 7 board over Chiyo Wagashi */
    propHide('noren_5', 380, 2526); propHide('vsign_8', 564, 2468); propHide('noren_4', 380, 2526); propHide('vsign_7', 564, 2468); /* the herbalist's YU noren + YU neon, whichever copy */
    put('lucky', paintLucky, LK.x, LK.y, LK.w, LK.h, 2600);
    put('kNoren', paintNoren, 315, 2440, 130, 90, 2526);
    put('kNeon', paintVNeon, 529, 2212, 70, 260, 2468);
    moveCanDom();
  }
  V.dress = dress; V.paintLucky = paintLucky; V.LK = LK; V.CAN1 = CAN1;
  /* ---------- LUCKY 7 tap: the front itself, closed line ---------- */
  var LUCKY_SPOT = { id: 'v67_lucky', r: [LK.x, LK.y + 10, LK.x + LK.w, 2612], at: [LK.x + LK.w / 2, 2645], face: 3, lab: 'Look' };
  INT.c2_town.spots.push(LUCKY_SPOT); delete INT.c2_town.G;
  V.LUCKY_SPOT = LUCKY_SPOT; V.LUCKY_LINE = 'Shutters down. Opens after dark.';
  function luckyLine() { try { if (typeof AU !== 'undefined' && AU.play) AU.play('tick'); } catch (eA) {}
    var L = [['aoi', V.LUCKY_LINE]];
    if (typeof comment === 'function') comment(L); else if (typeof root.comment === 'function') root.comment(L); else if (typeof toast === 'function') toast('LUCKY 7: ' + V.LUCKY_LINE);
    try { ev('world:v67:lucky'); } catch (e) {} }
  V.luckyLine = luckyLine;
  if (typeof c2ActC === 'function') { var act0 = c2ActC; c2ActC = function (k, a) { if (a === 'v67_lucky') { luckyLine(); return true; } return act0.apply(this, arguments); }; }
  if (typeof c2Tags === 'function') { var tags0 = c2Tags; c2Tags = function () { var out = tags0.apply(this, arguments); try { if (out && out.filter) out = out.filter(function (t) { return !(t && t.key && String(t.key).indexOf(':v67_lucky') >= 0); }); } catch (eT) {} return out; }; }
  if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { dress(); } catch (eP) { try { ev('world:v67:err:pop:' + (eP && eP.message)); } catch (e2) {} } return r; }; }
  /* the props are rebuilt on some town re-entries after pop; the per-frame check is two isConnected reads, no DOM work unless a canvas fell out */
  if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function () { var r = fr0.apply(this, arguments); try { if (CV.lucky && !CV.lucky.isConnected && town()) dress(); } catch (eF) {} return r; }; }
  /* ---------- Karaoke Kitsune: a Booth 4 tap while Kaede's line is up queues and goes through after it ---------- */
  if (typeof onTap === 'function') {
    var tap0 = onTap;
    onTap = function (e) {
      try {
        if (e && (W.dlg || W.cut || W.busy) && c2Room() === 'kara' && root.FFF_S2P6 && root.FFF_S2P6.b4Queue && typeof toWorld === 'function') {
          var p = toWorld(e); if (p.x >= 928 && p.x <= 1132 && p.y >= 110 && p.y <= 330) { root.FFF_S2P6.b4Queue(); }
        }
      } catch (eK) {}
      return tap0.apply(this, arguments);
    };
  }
  ev('world:v67:on');
  } catch (eV) { try { console.warn('V67', eV); ev('world:v67:err:init:' + (eV && eV.message)); } catch (e2) {} }
})(window);
/* @@FFF_V67_END */
/* @@FFF_HP_BEGIN */
/* v6.5.66 FFF_HP: the hotel-door fights and every Ch2 street gang fight (Erik t614u-t622u).
 *  - Two at a time: an engagement (walk-up touch, tap / Alley Cat from behind, the crew walk-up) pulls in the man you hit plus the nearest
 *    man of his crew - never the whole crew. One left = one. A back attack on a quest crew (or on a man with a mate close by) starts that
 *    fight with him on cut HP instead of a lone knockout, so the quest beats (guest thanks, counts, the next objective) always run.
 *  - They turn: held crews (the hotel door, the west wall, the takeover corners) face Ryo once he has stood near them for a moment, and look
 *    back to their post when he leaves. A quick approach from behind still gets the sneak attack.
 *  - Wins stick: quest crews are never put on the street-gang respawn timer (SAVE.crewDown 'c2_nq_c1' ... wiped their win flags once the
 *    timer ran out while Ryo was away, e.g. in Kissa Gekko). Every quest-crew win is also recorded in c2S().e.hpWin, and a repair on each town
 *    pop puts lost flags back, lifts a legacy stage (cold / paint) the flags lost, drops beaten men still standing, and re-runs the quest chain.
 *  - Never stuck: a guard on the existing per-frame dlgGuard hook releases every world lock (busy / cut / dlg / scr / forced / runUp / ambOn /
 *    opnOn / dgFight) and removes a dead block-win overlay when nothing is on screen to own them (no dialog, battle, result, menu, fade,
 *    banner, rest, sting or scripted walk) for 8 s. A fight start also clears leftover world overlays that would sit over the cards.
 * (hf-aoi) Not during a New Game's opening: SAVE.intro is 0 until the how-to closes and the opening owns those locks.
 * Wraps only; no new rAF / interval (frame work rides c2Frame and dlgGuard). Not on the Fierce / Strategic copies (shared engine only). */
(function (root) {
  try {
  if (typeof c2S !== 'function' || typeof c2v2Go !== 'function' || typeof ambFight !== 'function' || typeof noticedPack !== 'function') { try { ev('world:hp:skip'); } catch (e0) {} return; }
  var HP = root.FFF_HP = { v: 1, unlocks: 0, repairs: 0, last: '' };
  var QK = /^(n13_look|nq_(w[12]|c[0-2]|p[0-2])|s2_w[12])$/; /* quest crews: scripted, never on the respawn timer */
  var QKEY = /^(n13_look|nq_[a-z]\d?|s2_[a-z]+\d?)_\d+$/;
  var SCRIPTED = /^(nq_x|nq_d|s2_x)$/; /* the staged three-man beats (Flip's clash, Kaneda's door, Wagashi clash) keep their own line-up */
  function now() { return performance.now(); }
  function town() { try { return typeof chN === 'function' && chN() === 2 && typeof c2Room === 'function' && c2Room() === 'town'; } catch (e) { return false; } }
  function live(o) { return !!(o && o.s && o.s.el && o.s.el.parentNode && !o.gone && !o.downed && !(o.stun > 0) && (W.dgF || []).indexOf(o) >= 0); }
  function gangFoe(f) { return !!(f && f.c2 && f.crew && f.s && town() && !f.g39ally && !/^(lm_|gaunt_|g39bk)/.test(String(f.crew)) && !/^(mb|c2_boss)/.test(String(f.id || '')) && !SCRIPTED.test(String(f.crew))); }
  /* v6.5.67 (Erik t781u / t783u): the pull size follows the Difficulty setting through FFF_HA.n(): Normal 1 man, Stronger 2, Strongest 3 */
  function pullN() { try { return (root.FFF_HA && root.FFF_HA.n) ? root.FFF_HA.n() : 2; } catch (e) { return 2; } }
  function mates(f, R) { var k = pullN() - 1, L = []; if (k <= 0 || !f || !f.s) return L;
    (W.dgF || []).forEach(function (o) { if (o === f || !live(o) || o.crew !== f.crew || o.g39ally) return; var d = Math.hypot(o.s.x - f.s.x, o.s.y - f.s.y); if (d < (R || 260)) L.push([d, o]); });
    L.sort(function (a, b) { return a[0] - b[0]; }); return L.slice(0, k).map(function (x) { return x[1]; }); }
  function mate(f, R) { var best = null, bd = R || 260; if (!f || !f.s) return null;
    (W.dgF || []).forEach(function (o) { if (o === f || !live(o) || o.crew !== f.crew || o.g39ally) return; var d = Math.hypot(o.s.x - f.s.x, o.s.y - f.s.y); if (d < bd) { bd = d; best = o; } }); return best; }
  HP.mates = mates;
  HP.mate = mate;
  /* ---------------- 1) two at a time ---------------- */
  var hpQ = null;
  var as0 = ambStrike; ambStrike = function (q) { var p = hpQ; hpQ = q; try { return as0.apply(this, arguments); } finally { hpQ = p; } };
  var fx0 = ambFx; ambFx = function (side) { var r = fx0.apply(this, arguments);
    try { var q = hpQ; if (r && r.ko && q && gangFoe(q) && (QK.test(String(q.crew)) || mate(q))) { r = { k: side === 'back' ? SNK.back.even : SNK.front.ko }; ev('world:hp:noko:' + q.key); } } catch (e) {} return r; };
  var np0 = noticedPack; noticedPack = function (p) { var g = np0.apply(this, arguments);
    try { if (gangFoe(p) && W.ambOn && W.ambOn.q === p) { var ms = mates(p); g = [p].concat(ms); ms.forEach(function (m) { if (m && m.s && m.s.el) m.s.el.style.visibility = 'hidden'; }); ev('world:hp:pull:amb:' + p.crew + ':' + g.length); } } catch (e) {} return g; };
  var capF = null;
  var mn0 = c2v2Men; c2v2Men = function (k) { var L = mn0.apply(this, arguments); try { if (capF && k === capF.crew) { L = [capF].concat(mates(capF)); } } catch (e) {} return L; };
  var go0 = c2v2Go; c2v2Go = function (f, why) { var p = capF; capF = gangFoe(f) ? f : null; try { var r = go0.apply(this, arguments); if (capF && r) ev('world:hp:pull:go:' + f.crew + ':' + why); return r; } finally { capF = p; } };
  /* ---------------- 2) they turn ---------------- */
  var TURN = { R: 125, OUT: 200, T: 0.8 }; HP.TURN = TURN;
  function postFa(f) { return f.face != null ? f.face : (f.fa0 != null ? f.fa0 : f.fa); }
  /* waddle draws a standing street foe (.dgfoe) on its front row whatever its facing (and the street frame re-waddles it), so a turn
     changed nothing on screen. A turned man carries s.hpFa and keeps the walk sheet's still frame for that facing (no new loop). */
  /* data-dir still follows hpFa when a pose / idle loop is running (stealth poseOff leaves s.loop set). */
  function rowFor(s) { if (!s || !s.el || s.hpFa == null) return; var d = bwDir(s, s.hpFa);
    if (s.el.getAttribute('data-dir') !== '' + d) s.el.setAttribute('data-dir', d);
    var bw = !s.loop && !s.hurtA && bwSheet(s); if (!bw) return; var k = s.k || 1, nc = shCols(bw);
    frameBg(s.el, bw, nc === 8 ? 2 : 0, d, SPW * k, SPH * k); }
  if (typeof waddle === 'function') { var wd0 = waddle; waddle = function (s, moved) { var r = wd0.apply(this, arguments); if (s && s.hpFa != null && !(moved > 0)) { try { rowFor(s); } catch (e) {} } return r; }; }
  function turnTo(f, fa, keep) { f.clashFa = fa; f.fa = fa; f.s.hpFa = keep ? fa : null; try { f.s.flip = !bwSheet(f.s) && Math.cos(fa) < -0.1; waddle(f.s, 0, fa); } /* a walk sheet has its own left row: no mirror */ catch (e) {} }
  function turner(f) { return f && f.c2 && f.s && f.st === 'g38' && !f.clashTo && !f.g38x && (f.qsHold || (f.nq && f.face != null)) && live(f); }
  var tAcc = 0;
  function turnTick(dt) { tAcc += dt; if (tAcc < 0.1) return; var step = tAcc; tAcc = 0; var r = W.ryo; if (!r || !W.dgF) return;
    var quiet = W.dgFight || W.busy || W.dlg || W.cut || W.paused;
    W.dgF.forEach(function (f) { if (!turner(f)) return; var d = Math.hypot(f.s.x - r.x, f.s.y - r.y);
      if (f.hpTurn) { if (d > TURN.OUT && !quiet) { f.hpTurn = 0; f.hpNear = 0; f.clashFa = null; turnTo(f, postFa(f)); f.clashFa = null; f.s.hpFa = null; ev('world:hp:turn:back:' + f.key); } else if (!quiet) turnTo(f, Math.atan2(r.y - f.s.y, r.x - f.s.x), 1); return; }
      if (d < TURN.R && !W.hid && !quiet) { f.hpNear = (f.hpNear || 0) + step; if (f.hpNear >= TURN.T) { if (f.fa0 == null) f.fa0 = postFa(f); f.hpTurn = 1; turnTo(f, Math.atan2(r.y - f.s.y, r.x - f.s.x), 1); try { bubbleOn(f.s, '?'); } catch (eB) {} ev('world:hp:turn:' + f.key); } }
      else if (d > TURN.R) f.hpNear = 0; }); }
  HP.turnTick = turnTick;
  /* after a fight the men of that crew who are still standing saw it: they face Ryo at once */
  function sawIt(ks) { var crews = {}; (ks || []).forEach(function (k) { var m = /^(.*)_\d+$/.exec(String(k || '')); if (m) crews[m[1]] = 1; });
    (W.dgF || []).forEach(function (f) { if (crews[f.crew] && turner(f)) f.hpNear = TURN.T; }); }
  /* ---------------- 3) wins stick ---------------- */
  function rec() { var e = c2S().e || (c2S().e = {}); if (!e.hpWin || typeof e.hpWin !== 'object') e.hpWin = {}; return e.hpWin; }
  if (typeof c2v2Mark === 'function') { var mk0 = c2v2Mark; c2v2Mark = function (k) { if (QK.test(String(k))) { ev('world:hp:nomark:' + k); return; } return mk0.apply(this, arguments); }; }
  function purgeDown() { var D = SAVE.crewDown, n = 0; if (!D) return 0; for (var kk in D) if (Object.prototype.hasOwnProperty.call(D, kk) && /^c2_/.test(kk) && QK.test(kk.slice(3))) { delete D[kk]; n++; } if (n) ev('world:hp:purgedown:' + n); return n; }
  HP.purgeDown = purgeDown;
  if (typeof c2v2Sweep === 'function') { var sw0 = c2v2Sweep; c2v2Sweep = function () { if (SAVE.crewDown) purgeDown(); return sw0.apply(this, arguments); }; }
  var da0 = dgAfter; dgAfter = function (win, st) {
    try { var c = st && st.ctx; if (win && !(st && st.escaped) && c && c.dg === 'c2') { var R = rec(), n = 0; (c.dgks || [c.dgk]).forEach(function (k) { if (QKEY.test(String(k || ''))) { R[k] = 1; n++; } }); if (n) ev('world:hp:rec:' + n); } } catch (e) {}
    return da0.apply(this, arguments); };
  function fullDown(f, p, i) { return !!(f[p + i + '_0'] && f[p + i + '_1']); }
  function repair(why) {
    var N = root.FFF_NQ, S = c2S(), f = S.f || (S.f = {}), q = S.q || {}, ch = 0, R = rec(), D0 = SAVE.crewDown || {}, hint = {};
    Object.keys(D0).forEach(function (kk) { if (/^c2_nq_[cp]\d$/.test(kk)) hint[kk.slice(3)] = 1; }); /* the respawn timer remembers which crews were beaten */
    ch += purgeDown();
    Object.keys(R).forEach(function (k) { if (!f[k]) { f[k] = 1; ch++; } });
    if (N && N.stg && N.setStg) [['c', 'cold', 'cq2_nq_cold'], ['p', 'paint', 'cq2_nq_paint']].forEach(function (L) {
      if (!(q[L[2]] != null && q[L[2]] !== 9)) return; var p = 'nq_' + L[0], st = Math.min(3, N.stg(L[1]) | 0), down = [0, 1, 2].filter(function (i) { return fullDown(f, p, i); });
      /* a save from before the record: the stage remembers how many crews were beaten even after the flags went; put them back */
      var ord = [0, 1, 2].sort(function (a, b) { return (hint[p + b] ? 1 : 0) - (hint[p + a] ? 1 : 0) || a - b; });
      for (var oi = 0; oi < 3 && down.length < st; oi++) { var i = ord[oi]; if (down.indexOf(i) >= 0) continue; f[p + i + '_0'] = 1; f[p + i + '_1'] = 1; R[p + i + '_0'] = 1; R[p + i + '_1'] = 1; down.push(i); ch++; ev('world:hp:restore:' + p + i); }
      if (down.length > st && down.length < 3) { N.setStg(L[1], down.length); ch++; } /* a knockout win that skipped the count (3/3 is left to the quest chain: it steps the quest) */ });
    /* men whose win is on the books do not stand on the street */
    (W.dgF || []).slice().forEach(function (o) { if (o && o.key && f[o.key] && QKEY.test(o.key) && W.dgFight !== o) { try { g38tDrop(o); } catch (eD) {} ch++; } });
    if (ch) { HP.repairs++; try { if (N && N.crewSync && town()) N.crewSync(); } catch (e1) {} try { if (N && N.chainRepair) N.chainRepair(); } catch (e2) {} try { if (root.FFF_QS && FFF_QS.repair) FFF_QS.repair(); } catch (e3) {} save(); ev('world:hp:repair:' + why + ':' + ch); }
    return ch; }
  HP.repair = repair;
  /* ---------------- 4) never stuck ---------------- */
  var LK = ['busy', 'cut', 'dlg', 'scr', 'forced', 'runUp', 'ambOn', 'opnOn', 'dgFight'];
  var SCN = '#wdlg.on,#game.on,#result.on,#wpause.on,#wrest.on,#wban.on,#wspot.on,#wlvc.on,#eatg.on,.eatg.on,#title.on,#cf-tut-modal';
  function owned() { var st = document.getElementById('nqsting');
    if (st) { st.hpT = st.hpT || now(); if (now() - st.hpT < 12000) return 'sting'; }
    if (document.querySelector(SCN)) return 'dom'; if (W.fading || W.pan || W.paused) return 'w';
    /* soft owners (a scripted walk, an action clip, a cut runner): trusted for 30 s, then the lock goes anyway */
    if (W.cutRun || W.snk || (W.ryo && (W.ryo.actMove || W.ryo.act)) || (W.aoi && W.aoi.actMove) || (W.path && W.path.length && W.cut)) return 'soft'; return ''; }
  function held() { var o = []; LK.forEach(function (k) { if (W[k]) o.push(k); }); return o; }
  function release(why) { var was = held(); var st = document.getElementById('nqsting'); if (st && st.hpT && now() - st.hpT >= 12000) { try { st.remove(); } catch (e) {} was.push('sting'); }
    W.busy = false; W.cut = false; W.dlg = false; W.scr = 0; W.forced = null; W.runUp = null; W.ambOn = null; W.opnOn = null; W.ambT = null; W.dgFight = null; W.c2v2Go = 0; W.g38gPick = null; W.c1eGo = 0;
    try { if (typeof stickEnd === 'function') stickEnd(); } catch (e2) {} try { var b = document.getElementById('wban'); if (b) b.className = ''; } catch (e3) {}
    HP.unlocks++; HP.last = why + ':' + was.join('+'); ev('world:hp:unlock:' + HP.last); return was; }
  HP.release = release; HP.held = held; HP.owned = owned;
  var gT = 0, sT = 0, gAcc = 0; HP.GUARD_S = 8; HP.SOFT_S = 30;
  function guard(dt) { gAcc += dt; if (gAcc < 0.5) return; var step = gAcc; gAcc = 0; if (!W.on || !(SAVE && SAVE.intro)) { gT = sT = 0; return; } /* hf-aoi: a New Game opening (crawl, character cards, Aoi's run-in, tutorial) owns its own locks until SAVE.intro is set; the 8 s guard released cut/dlg under the crawl, so Aoi followed Ryo instead of running in */
    var h = held(), st = document.getElementById('nqsting'); if (!h.length && !st) { gT = sT = 0; return; }
    var o = owned(); if (o === 'soft') { gT = 0; sT += step; if (sT >= HP.SOFT_S) { sT = 0; release('soft'); } return; } sT = 0;
    if (o) { gT = 0; return; } gT += step; if (gT < HP.GUARD_S) return; gT = 0; release('idle'); }
  HP.guard = guard;
  if (typeof dlgGuard === 'function') { var dg0 = dlgGuard; dlgGuard = function (dt) { dg0.apply(this, arguments); try { guard(dt || 0); } catch (e) { ev('world:hp:err:guard:' + (e && e.message)); } }; }
  /* a fight start: a world overlay left over from the street (a dead block-win sting, a banner) must not sit over the cards */
  if (typeof fight === 'function') { var fi0 = fight; fight = function () { try { var st = document.getElementById('nqsting'); if (st && st.hpT && now() - st.hpT >= 12000) { st.remove(); ev('world:hp:fight:sting'); } } catch (e) {} return fi0.apply(this, arguments); }; }
  /* ---------------- a shut doorway must not trap the player ----------------
     intDoorsFrame walks Ryo through any doorway whose lip he stands on (useDoor: kills the stick, clears the path, acts). The NQ
     shopfront doors (Kitsune Hotel, udon, motors) act by doing nothing while their room is shut, and useDoor clears doorHold, so
     standing on a shut door's lip re-fired useDoor every frame: the stick died the instant it was touched (only pinch zoom got
     through, it runs before the stick), and the handler ran 60 times a second (the hot phone). A doorway that did nothing is now
     held until Ryo steps off its lip, and the shut hotel door says why once. */
  HP.doorHolds = 0;
  if (typeof useDoor === 'function') { var ud0 = useDoor; useDoor = function (sp) { var I = W.inside, id = I && I.id, r = ud0.apply(this, arguments);
    try { if (sp && W.inside === I && !W.fading && !W.dlg && !W.busy && !W.cut && !W.scr && !(I && I.id !== id)) { W.doorHold = sp.id; W.arrive = null; HP.doorHolds++; ev('world:hp:doorhold:' + sp.id);
      if (sp.id === 'nq_e_hotel' && W.hpDoorSaid !== sp.id) { W.hpDoorSaid = sp.id; try { toast('Locked. The crews out front run this door.'); } catch (e1) {} } }
      else if (sp) W.hpDoorSaid = null; } catch (e) { ev('world:hp:err:door:' + (e && e.message)); } return r; }; }
  /* ---------------- hooks: town pop, fight back, frame ---------------- */
  if (typeof c2Pop === 'function') { var pp0 = c2Pop; c2Pop = function () { var r = pp0.apply(this, arguments); try { if (typeof chN === 'function' && chN() === 2) repair('pop'); } catch (e) { ev('world:hp:err:pop:' + (e && e.message)); } return r; }; }
  if (typeof c2Back === 'function') { var cb0 = c2Back; c2Back = function (win, st0) { var r = cb0.apply(this, arguments); try { var c = (st0 && st0.ctx) || {}; sawIt(c.dgks || [c.dgk]); if (town()) setTimeout(function () { try { repair('back'); } catch (e) {} }, 900); } catch (e) {} return r; }; }
  if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function (dt) { var r = fr0.apply(this, arguments); try { if (town()) turnTick(dt || 0); } catch (e) { ev('world:hp:err:turn:' + (e && e.message)); } return r; }; }
  ev('world:hp:ready');
  } catch (eH) { try { ev('world:hp:err:init:' + (eH && eH.message)); } catch (e2) {} }
})(window);
/* @@FFF_HP_END */
/* @@FFF_HA_BEGIN */
/* v6.5.67 FFF_HA: one shared enemy-count rule for every scripted Chapter 2 fight, plus the hotel ambush design (Erik t781u / t783u).
 *  - Count by Difficulty (ST.set.foeStr): Weaker / Normal = 1 enemy, Stronger = 2, Strongest = 3. HA.n() is the one source; HA.fit() sizes an id list.
 *  - How it reaches the fights (all through wrappers, no new loops):
 *      1. the pull (FFF_HP, hp.js): an engagement takes the man you hit + the nearest N-1 men of his crew (street crews, base door groups, patrols,
 *         turf crews, west street, Wagashi, hotel door, west wall);
 *      2. fight(): any Ch2 gang fight (not a boss, spar, lesson or Club Kitsune fight, named lieutenants are never touched) whose group is not N men
 *         is cut to N (extra men who are on the street stay there for the next fight; scripted stand-in men are dropped) or, for a crew / event of 2+,
 *         filled to N (a 2-man crew on Strongest = 3). The round-3 "join in" extra is dropped: the count is exactly N;
 *      3. post counts stay the same (hotel door / west wall still field both guards on Normal).
 *         HA.n() is pull size only. Do not pre-mark the second guard down in NQ.crewSync.
 *  - Ambush (hotel door / west wall guards): a hit from behind (outside the guard's notice cone, the existing ambSide test) also gives the free first
 *    turn ("Drop on them"); the guards turn from the front (FFF_HP turnTick) and never pull each other; Aoi says it once (replaces the "walk up to take it" line there).
 *  - Kaneda's door trio (Erik t803u): an engagement of the doorman + 2 guards is never trimmed (a named lieutenant is in the group, so the count rule does not touch it: both
 *    guards are always there). It had 6 HP each because a 3-man group with no ctx.toughHp / mini gets Ch1's GROUP3_HP = 6: ctx.hpFoes now sets Kaneda to 40 (lieutenant L5 on the GGD-140 table, like
 *    Ch2's Kaji / Sada lieutenants) and the guards by the HPC table (HA does not write door HP). The lone base door guard of Kitsune-no-Yu stays hidden while the wall / door quests run (he is part of the trio).
 * Wraps only; the hint rides c2Frame at 1 Hz (no new rAF / interval). */
(function (root) {
  try {
  if (typeof c2S !== 'function' || typeof fight !== 'function' || typeof G38T === 'undefined' || typeof ambFx !== 'function') { try { ev('world:ha:skip'); } catch (e0) {} return; }
  var HA = root.FFF_HA = { v: 1, trimmed: 0, padded: 0, last: null, back: null };
  function town() { try { return typeof chN === 'function' && chN() === 2 && typeof c2Room === 'function' && c2Room() === 'town'; } catch (e) { return false; } }
  function foeKey() { var u = root.FFF_UI; return (u && u.ST && u.ST.set && u.ST.set.foeStr) || 'normal'; }
  HA.n = function () { if (HA._keepPosts) return 2; var k = foeKey(); return k === 'max' ? 3 : k === 'strong' ? 2 : 1; };
  /* NQ.crewSync used HA.n()<=1 to pre-mark nq_c*_1 / nq_p*_1 down, shrinking the crew.
   * During crewSync only, report at least 2 so both guards stay on the street. Pull size is unchanged. */
  function hookCrewSync() {
    var N = root.FFF_NQ; if (!N || typeof N.crewSync !== 'function' || N.crewSync._haKeep) return !!N && !!(N.crewSync && N.crewSync._haKeep);
    var cs0 = N.crewSync;
    N.crewSync = function () { HA._keepPosts = 1; try { return cs0.apply(this, arguments); } finally { HA._keepPosts = 0; } };
    N.crewSync._haKeep = 1; ev('world:ha:keepposts'); return true; }
  hookCrewSync();
  HA.fit = function (ids) { ids = (ids || []).slice(); var n = HA.n(); if (!ids.length) return ids; if (ids.length > n) return ids.slice(0, n); while (ids.length < n) ids.push(ids[ids.length - 1]); return ids; };
  /* the scripted gang fights this rule covers: Ch2 world fights of plain gang men only (a named lieutenant / boss in the group = untouched) */
  var NOCTX = ['c2spar', 'matspar', 'c2lesson', 'c2boss', 'c2lm', 'c2sparr'];
  function isGen(id) { return !!(G38T.FAC && G38T.FAC[id]); }
  function liveKey(k) { return (W.dgF || []).some(function (o) { return o && o.key === k && o.s && o.s.el && o.s.el.parentNode; }); }
  function covered(grp, boss, ctx) {
    if (boss || !ctx || ctx.dg !== 'c2' || !grp || !grp.length || !town()) return false;
    for (var i = 0; i < NOCTX.length; i++) if (ctx[NOCTX[i]]) return false;
    if (Object.keys(ctx).some(function (k) { return /^ck/.test(k); })) return false;
    return grp.every(isGen); }
  HA.covered = covered;
  function crewTotal(ctx, g) { var c = null, k = String(ctx.dgk || '').replace(/_\d+$/, ''); try { c = typeof c2Crew === 'function' ? c2Crew(k) : null; } catch (e) {} return c && c.ids ? c.ids.length : g.length; }
  /* ---- the count: fight() ---- */
  var f0 = fight;
  fight = function (grp, boss, ctx) {
    try { if (covered(grp, boss, ctx)) {
      var n = HA.n(), g = grp.slice(), was = g.length, ks = (ctx.dgks || (ctx.dgk ? [ctx.dgk] : [])).slice();
      if (g.length > n) {
        g = g.slice(0, n); ctx.dgks = ks.filter(function (k, i) { return i < n || !liveKey(k); }); /* men still standing on the street stay for the next fight; stand-in men go */
        if (ctx.c2pos) ctx.c2pos = ctx.c2pos.slice(0, n); HA.trimmed++; }
      else if (g.length < n && g.length >= 2 && crewTotal(ctx, g) < n) { while (g.length < n) g.push(g[g.length - 1]); HA.padded++; }
      if (g.length !== was) ev('world:ha:count:' + (ctx.dgk || '?') + ':' + was + '>' + g.length);
      if (ctx.joinIn && isGen(ctx.joinIn.id)) { delete ctx.joinIn; ev('world:ha:nojoin:' + (ctx.dgk || '?')); }
      var gk = String(ctx.dgk || '').replace(/_\d+$/, '');
      if (/^nq_[cp]\d$/.test(gk) && HA.back && performance.now() - HA.back.t < 9000 && HA.back.crew === gk) { ctx.freeOpen = 1; HA.back = null; ev('world:ha:backopen:' + gk); }
      HA.last = { n: g.length, from: was, dgk: ctx.dgk || null };
      grp = g; } } catch (e) { try { ev('world:ha:err:fight:' + (e && e.message)); } catch (e1) {} }
    return f0.apply(this, [grp, boss, ctx].concat([].slice.call(arguments, 3))); };
  /* ---- the ambush: a hit from behind a hotel / wall guard gets the free first turn ---- */
  var hq = null, as0 = ambStrike; ambStrike = function (q) { var p = hq; hq = q; try { return as0.apply(this, arguments); } finally { hq = p; } };
  var fx0 = ambFx; ambFx = function (side) { var r = fx0.apply(this, arguments);
    try { var q = hq; if (q && side === 'back' && q.crew && /^nq_[cp]\d$/.test(String(q.crew))) { HA.back = { t: performance.now(), crew: q.crew }; ev('world:ha:back:' + q.key); } } catch (e) {} return r; };
  /* ---- the one-time hint (replaces the QS "walk up to take it" line for the guard crews) ---- */
  var HINT = [['aoi', 'They\u2019re all watching the street. Come at them from behind, along the wall, and the first hit is ours.'], ['aoi', 'Walk up from the front and they turn around. Keep your distance between crews.']];
  var cm0 = typeof comment === 'function' ? comment : null;
  if (cm0) comment = function (lines) { try {
      var s = lines && lines[0] && lines[0][1], r = W.ryo;
      if (typeof s === 'string' && /holding the corner/.test(s) && r && (W.dgF || []).some(function (f) { return f && /^nq_[cp]\d$/.test(String(f.crew)) && f.s && Math.hypot(f.s.x - r.x, f.s.y - r.y) < 320; })) {
        var e = c2S().e || (c2S().e = {}); if (e.haHint) return; e.haHint = 1; try { save(); } catch (e2) {} lines = HINT; ev('world:ha:hint'); } } catch (e) {}
    return cm0.apply(this, [lines].concat([].slice.call(arguments, 1))); };

  /* Kaneda's door trio HP is owned by FFF_HPC (hpcurve table wins; no HA door HP write). Keep HA.n / HA.fit / the count. */
  /* ---- the lone Kitsune-no-Yu door guard stays out of sight during the wall / door quests: he is inside with Kaneda until the door scene brings all three out ---- */
  var gAcc = 0, fr0 = typeof c2Frame === 'function' ? c2Frame : null;
  if (fr0) c2Frame = function (dt) { var r = fr0.apply(this, arguments);
    try { hookCrewSync(); gAcc += dt || 0; if (gAcc >= 1) { gAcc = 0; if (town() && W.c2baseGuards && W.c2baseGuards.sento && W.c2baseGuards.sento.el) { var S = c2S(), q = S.q || {}, e = S.e || {};
        var qa = function (id) { return q[id] != null && q[id] !== 9; };
        if ((qa('cq2_nq_paint') || qa('cq2_nq_door')) && !e.guardGone_sento && W.c2baseGuards.sento.el.style.visibility !== 'hidden') { W.c2baseGuards.sento.el.style.visibility = 'hidden'; ev('world:ha:guardhide'); } } } } catch (e) {}
    return r; };
  ev('world:ha:ready');
  } catch (eH) { try { ev('world:ha:err:init:' + (eH && eH.message)); } catch (e2) {} }
})(window);
/* @@FFF_HA_END */
/* @@FFF_HR_BEGIN */
/* v6.5.68 FFF_HR: Kitsune Hotel desk, rent a room, the elevator ride (Erik t781u / t783u).
 *  - the clerk's "..." bubble sits over her head (c2Tags wrap: the Talk tag follows her sprite, not the desk rect)
 *  - renting is a choice in Ms. Kanda's conversation (Rent a room / Not now); the separate Rest object is gone (S2P6 no longer adds it)
 *  - Rent: Ryo and Aoi walk to the elevator, a few excited lines per bond path, Ryo presses the call plate, the doors open, they walk into
 *    the car and the doors close in front of them (departure ding), the screen goes black and the rest (FFF_S2P6.doRest: moon + green meter)
 *    runs in the dark, then a different arrival chime plays as it fades back on the upper floor (c2_nq_hup), the doors open and they step
 *    out facing down (Erik t877u).
 *  - the hallway elevator doors take them back down (fade).  Skip button (44 px) goes dark, rests, and lands them outside the upper-floor doors.  No new loops: W.cutRun (the world
 *    frame's cut runner, a soft lock owner for the guard), CSS transitions and timeouts under a generation token. */
(function () {
  try {
  var NQ = root.FFF_NQ; if (!NQ || !NQ.H || typeof c2S !== 'function' || typeof INT === 'undefined') { try { ev('world:hr:skip'); } catch (e0) {} return; }
  var H = NQ.H, HR = root.FFF_HR = { v: 1 }, PAINT = NQ.PAINT, RW = H.RW, RH = H.RH, INK = H.INK;
  var LIFT_X = 975, LIFT_Y = 60, LIFT_W = 96, LIFT_H = 170;           /* the left elevator, same place in the lobby and on the upper floor */
  var PLATE = [953, 176];                                            /* the call plate on the wall just left of it */
  var BTN_R = [938, 270], BTN_A = [896, 292];                         /* Ryo / Aoi at the plate */
  var IN_R = [1005, 226], IN_A = [1047, 226];                         /* inside the car (feet) */
  var OUT_R = [1000, 296], OUT_A = [1052, 300];                       /* just outside the doors */
  HR.LINES = {
    fierce: [
      { pre: [['ryo', 'A real bed. A door that locks. Two hours, then we\u2019re back on the street.', { hype: 1 }], ['aoi', 'Press the button, Ryo. The clock starts now.']], post: [['ryo', 'Up. Move.', { hype: 1 }]] },
      { pre: [['ryo', 'Elevator\u2019s the fastest way to a bed. Pressing it.', { hype: 1 }], ['aoi', 'Then do it. Every minute counts.']], post: [['ryo', 'Room. Rest. Out.', { hype: 1 }]] },
      { pre: [['ryo', 'Two hours. Not one second more.', { hype: 1 }], ['aoi', 'I\u2019m timing you. Go on, press it.']], post: [['aoi', 'Eyes up. Two hours, then we\u2019re gone.']] }
    ],
    strategic: [
      { pre: [['aoi', 'Two hours, full recovery. The cheapest edge we can buy.'], ['ryo', 'Then press the button.']], post: [['aoi', 'One hallway, one exit, good lighting. I approve.']] },
      { pre: [['aoi', 'Quiet floor, a door that locks, no Punks. Perfect.'], ['ryo', 'You\u2019re counting exits again.'], ['aoi', 'I\u2019m calculating. Press it.']], post: [['ryo', 'Two hours. Then we move.']] },
      { pre: [['aoi', 'Lobby, desk, lift. Clean sightlines the whole way up.'], ['ryo', 'Enough. Press it.']], post: [['aoi', 'Room first. Then the plan.']] }
    ],
    balanced: [
      { pre: [['ryo', 'Ms. Kanda\u2019s treating us right. Let\u2019s not waste it.'], ['aoi', 'Agreed. A proper rest, for both of us.']], post: [['ryo', 'Rest fast. People are still counting on us.']] },
      { pre: [['aoi', 'We earned this, Ryo.'], ['ryo', 'We did. Two hours, then we get back to them.'], ['aoi', 'Together. Press it.']], post: [['aoi', 'Up we go. Two hours.']] },
      { pre: [['ryo', 'Quiet lobby. Quiet floor. Good. We need it.'], ['aoi', 'We do. Press it. Two hours.']], post: [['ryo', 'Ding. Up. Rest. Out.']] }
    ]
  };
  function pathKey() { try { return bondPathKey(); } catch (e) { return 'fierce'; } }
  HR.pick = function (path, n) { var L = HR.LINES[path] || HR.LINES.fierce; return L[((n | 0) % L.length + L.length) % L.length]; };

  /* ---------------- sound: two different elevator chimes (WebAudio, no new assets) ---------------- */
  function actx() { try { var st = root.AUDIO && root.AUDIO.st; return st && st.ctx && st.sfxOn !== false ? st : null; } catch (e) { return null; } }
  function tone(st, t, f, d, type, g) { try { var c = st.ctx, o = c.createOscillator(), a = c.createGain(), v = (st.sfxVol == null ? 1 : st.sfxVol) * g;
    o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(a); a.connect(st.fx || st.master || c.destination); o.start(t); o.stop(t + d + 0.05); } catch (e) {} }
  /* departure: one clear bell "ding" (A5 + a soft octave) */
  HR.dingDep = function () { var st = actx(); HR.snd = (HR.snd || []).concat('dep'); if (!st) return; var t = st.ctx.currentTime + 0.02; tone(st, t, 880, 1.1, 'sine', 0.30); tone(st, t, 1760, 0.6, 'sine', 0.09); };
  /* arrival: a two-note "ding-dong" chime, lower and softer (G5 then D5, triangle) so it never sounds like the departure ding */
  HR.dingArr = function () { var st = actx(); HR.snd = (HR.snd || []).concat('arr'); if (!st) return; var t = st.ctx.currentTime + 0.02; tone(st, t, 783.99, 0.55, 'triangle', 0.30); tone(st, t + 0.34, 587.33, 1.0, 'triangle', 0.30); tone(st, t + 0.34, 1174.7, 0.5, 'sine', 0.06); };

  /* ---------------- the upper floor: a small hallway room painted in-engine on entry ---------------- */
  var UP = H.roomDef('hup', 'Kitsune Hotel \u00b7 Upper floor', 'c2night', { open: [[90, 250, 1190, 580]],
    block: [[95, 250, 170, 340], [1120, 480, 1190, 580]], 'in': [OUT_R[0], OUT_R[1], 0], back: [OUT_R[0], OUT_R[1], 0],
    spots: [{ id: 'hr_down', r: [LIFT_X, 250, 1176, 274], at: [LIFT_X + 52, 300], face: 0 }] });
  UP.base = UP.block; H.TRANS.hr_down = 1;
  PAINT.hup = function (g) {
    var box = H.box, tx = H.tx;
    H.tiles(g, 90, 230, RW - 180, 360, '#e9e1d0', '#d3cbbb', 62);
    g.fillStyle = '#7a1f2c'; g.fillRect(90, 380, RW - 180, 120); g.fillStyle = '#e0b23a'; g.fillRect(90, 380, RW - 180, 5); g.fillRect(90, 495, RW - 180, 5);
    for (var i = 0; i < 19; i++) { g.fillStyle = 'rgba(224,178,58,.5)'; g.beginPath(); g.moveTo(130 + i * 60, 440); g.lineTo(145 + i * 60, 425); g.lineTo(160 + i * 60, 440); g.lineTo(145 + i * 60, 455); g.closePath(); g.fill(); }
    H.plankWall(g, 90, 0, RW - 180, 230, '#4a2a2e', '#522f33', 40); g.fillStyle = '#efe6d2'; g.fillRect(90, 0, RW - 180, 22); g.fillStyle = '#2e1c1f'; g.fillRect(90, 200, RW - 180, 30);
    g.fillStyle = '#e0b23a'; g.fillRect(90, 198, RW - 180, 4);
    /* guest doors 701-706 */
    for (var d = 0; d < 6; d++) { var x = 130 + d * 140; box(g, x, 66, 78, 150, '#6a4a30', 4); box(g, x + 8, 76, 62, 132, '#7a5638', 3); g.fillStyle = '#e0b23a'; g.beginPath(); g.arc(x + 60, 148, 5, 0, 7); g.fill(); box(g, x + 22, 88, 34, 16, '#efe6d2', 2); tx(g, '70' + (d + 1), x + 39, 97, 10, '#2a211c', 900); }
    /* the elevators (the right one is the one in the lobby) + the 7F lamp */
    [975, 1080].forEach(function (ex) { box(g, ex, 60, 96, 170, '#9aa1a8', 4); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(ex + 48, 64); g.lineTo(ex + 48, 228); g.stroke(); box(g, ex + 30, 30, 36, 20, '#2a2b31', 3); tx(g, '7F', ex + 48, 41, 11, '#ffb347', 900); });
    box(g, PLATE[0] - 9, PLATE[1] - 26, 18, 52, '#c9a06a', 3); g.beginPath(); g.arc(PLATE[0], PLATE[1] - 8, 5, 0, 7); g.fillStyle = '#f2ead6'; g.fill(); g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(PLATE[0], PLATE[1] + 10, 5, 0, 7); g.fill(); g.stroke();
    H.plant(g, 132, 330, 1.1);
    box(g, 1118, 520, 70, 30, '#5a3a26', 6); box(g, 1124, 496, 58, 26, '#efe6d2', 6);
    H.glowAt(g, 640, 300, 460, 'rgba(255,230,180,.10)');
    g.fillStyle = '#1b1820'; g.fillRect(0, 0, 90, RH); g.fillRect(RW - 90, 0, 90, RH); g.fillRect(0, 590, RW, RH - 590);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(90, 230, RW - 180, 14); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(90, 2, RW - 180, 588);
  };
  if (typeof c2Surf === 'function') { var surf1 = c2Surf; c2Surf = function (x, y) { if (c2Room() === 'hup') return 'stone'; return surf1.apply(this, arguments); }; }

  /* ---------------- the elevator door overlay (handmade, DOM, built per ride and removed after; no loop) ---------------- */
  var LIFT = null;
  /* sprites stack at z 100 + feet y: inside the car the feet are at y 226 (z 326), outside at y >= 270 (z >= 370).
   * The closed doors sit between, so they hide Ryo and Aoi in the car and never cover anyone standing outside. */
  var LIFT_Z = 100 + LIFT_Y + LIFT_H + 20;
  function liftBuild(open) {
    liftDrop(); var map = document.getElementById('wimap'), isp = document.getElementById('wisp'); if (!map || !isp) return null;
    var x = LIFT_X + 6, y = LIFT_Y + 4, w = LIFT_W - 12, hh = LIFT_H - 8;
    var inner = document.createElement('div'); inner.id = 'hrlift_in'; inner.setAttribute('aria-hidden', 'true');
    inner.style.cssText = 'position:absolute;z-index:1;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + hh + 'px;box-sizing:border-box;border:3px solid #2a211c;background:linear-gradient(180deg,#f6e3ae 0%,#d9b26c 60%,#a47a3c 100%);pointer-events:none';
    inner.innerHTML = '<i style="position:absolute;left:4px;right:4px;top:62%;height:5px;background:#c9a06a;border:2px solid #2a211c;border-radius:3px"></i><i style="position:absolute;left:30%;right:30%;bottom:0;height:7px;background:rgba(0,0,0,.28)"></i>';
    var cont = document.createElement('div'); cont.id = 'hrlift'; cont.setAttribute('aria-hidden', 'true');
    cont.style.cssText = 'position:absolute;z-index:' + LIFT_Z + ';left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + hh + 'px;overflow:hidden;pointer-events:none';
    var pw = Math.ceil(w / 2), ps = 'position:absolute;top:0;height:100%;width:' + pw + 'px;box-sizing:border-box;border:3px solid #2a211c;background:linear-gradient(90deg,#8d949b,#c4cad0 45%,#9aa1a8);transition:transform .7s cubic-bezier(.5,0,.3,1)';
    cont.innerHTML = '<div class="hrp l" style="left:0;' + ps + '"></div><div class="hrp r" style="right:0;' + ps + '"></div>';
    map.insertBefore(inner, map.querySelector('#c2tiles') ? map.querySelector('#c2tiles').nextSibling : null); isp.appendChild(cont);
    LIFT = { inner: inner, cont: cont, l: cont.firstChild, r: cont.lastChild, pw: pw }; liftSet(!!open, true); return LIFT;
  }
  function liftSet(open, instant) { if (!LIFT) return; var L = LIFT; [L.l, L.r].forEach(function (p) { if (instant) p.style.transition = 'none'; });
    L.l.style.transform = open ? 'translateX(-' + (L.pw + 4) + 'px)' : 'translateX(0)'; L.r.style.transform = open ? 'translateX(' + (L.pw + 4) + 'px)' : 'translateX(0)';
    L.open = !!open; if (instant) { void L.l.offsetWidth; [L.l, L.r].forEach(function (p) { p.style.transition = ''; }); } }
  function liftDrop() { ['hrlift', 'hrlift_in', 'hrplate'].forEach(function (id) { var e = document.getElementById(id); if (e && e.parentNode) e.parentNode.removeChild(e); }); LIFT = null; }
  function plateFlash() { var map = document.getElementById('wimap'); if (!map) return; var e = document.getElementById('hrplate'); if (e) e.remove(); e = document.createElement('i'); e.id = 'hrplate'; e.setAttribute('aria-hidden', 'true');
    e.style.cssText = 'position:absolute;z-index:3;left:' + (PLATE[0] - 14) + 'px;top:' + (PLATE[1] - 22) + 'px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle,rgba(255,200,90,.95),rgba(255,160,40,0) 70%);pointer-events:none;animation:hrpl .45s ease-in-out 3';
    if (!document.getElementById('hrcss')) { var st = document.createElement('style'); st.id = 'hrcss'; st.textContent = '@keyframes hrpl{0%{opacity:.1}50%{opacity:1}100%{opacity:.1}}'; document.head.appendChild(st); }
    map.appendChild(e); }

  /* ---------------- the ride ---------------- */
  var RUN = null;                 /* { gen, timers[], skipBtn, fade } while the cinematic is on */
  function esc() { return !!RUN; }
  function clearTimers() { if (RUN) { RUN.timers.forEach(function (t) { clearTimeout(t); }); RUN.timers = []; } }
  function T(ms, fn) { var g = RUN && RUN.gen; var t = setTimeout(function () { if (!RUN || RUN.gen !== g) return; try { fn(); } catch (e) { ev('world:hr:err:step:' + (e && e.message)); finish('err'); } }, Math.round(ms * (typeof cinK === 'function' ? Math.max(0.05, cinK()) : 1))); if (RUN) RUN.timers.push(t); return t; }
  function skipBtn(on) { var b = document.getElementById('hrskip');
    try { if (root.FFF_NGSKIP) { if (on) root.FFF_NGSKIP.arm('ch2:hr', { name: 'ch2:hr', chapter: 2, swallow: 1, active: function () { return !!RUN && !W.dlg; }, skip: function () { skipNow(); } }); else root.FFF_NGSKIP.disarm('ch2:hr'); } } catch (eN) {}
    if (!on || !(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp)) { if (b && b.parentNode) b.parentNode.removeChild(b); return; }
    if (b) return; b = document.createElement('button'); b.id = 'hrskip'; b.type = 'button'; b.textContent = 'Skip';
    b.style.cssText = 'position:fixed;right:10px;top:44px;z-index:92;min-width:64px;min-height:44px;padding:0 16px;border:2px solid #f6f1e4;background:#1a2740;color:#f6f1e4;font:700 14px/1 system-ui,sans-serif;border-radius:10px';
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); ev('world:hr:skip:btn'); skipNow(); }; document.body.appendChild(b); }
  function fadeEl(on, ms) { if (!RUN) return; var f = RUN.fade; if (!f) { f = RUN.fade = document.createElement('div'); f.id = 'hrfade'; f.style.cssText = 'position:fixed;inset:0;z-index:90;background:#000;opacity:0;pointer-events:all;transition:opacity .6s';
      /* inside #world (same stacking context as #wrest, since #app is position:fixed) so the rest meter can sit above the black */
      var wl = document.getElementById('world'); (wl || document.body).appendChild(f); }
    f.style.transitionDuration = (ms || 600) + 'ms'; f.style.pointerEvents = 'all'; requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.opacity = on ? '1' : '0'; }); }); if (!on) setTimeout(function () { f.style.pointerEvents = 'none'; }, (ms || 600) + 60); /* clear again: it must never eat the dialogue taps */ }
  /* GG-279 PR B: route walkers around solid lobby furniture via findPath / walkable waypoints (never walk through solids) */
  function hrRoute(s, t) {
    if (!s || !t) return [];
    try {
      if (typeof findPath === 'function') {
        var fp = findPath(s.x, s.y, t[0], t[1]);
        if (fp && fp.length) { fp.push([t[0], t[1]]); return fp; }
      }
    } catch (eFp) {}
    /* Fallback: clear the lobby desk/elevator band at y=430 before turning north */
    if (Math.abs(t[0] - s.x) > 120 && (s.y < 420 || t[1] < 420)) {
      var midY = 430;
      return [[s.x, midY], [t[0], midY], [t[0], t[1]]];
    }
    return [[t[0], t[1]]];
  }
  HR.routeOf = hrRoute;
  function mover(tg, done) { var fired = false, sp = 150;
    var tracks = [[W.ryo, tg.r], [W.aoi, tg.a]].map(function (p) { return { s: p[0], t: p[1], pts: hrRoute(p[0], p[1]), idx: 0 }; });
    function fin() { if (fired) return; fired = true; if (RUN) RUN.walk = null; W.cutRun = HOLD; done && done(); }
    var run = function (dt) { var all = true; tracks.forEach(function (tr) { var s = tr.s; if (!s || !tr.t || tr.idx >= tr.pts.length) return;
        var wp = tr.pts[tr.idx], dx = wp[0] - s.x, dy = wp[1] - s.y, d = Math.hypot(dx, dy), st = sp / Math.max(0.05, cinK()) * dt;
        if (d <= st) { s.x = wp[0]; s.y = wp[1]; tr.idx++; if (tr.idx >= tr.pts.length) { animWalk(s, 0); place(s, 0); } else { all = false; place(s, 0); } return; }
        all = false; s.x += dx / d * st; s.y += dy / d * st; s.dir = faceDir(s.dir, dx, dy); animWalk(s, st); place(s, 0); }); if (all) fin(); };
    W.cutRun = run; if (RUN) RUN.walk = fin; T(9000, fin); }
  function HOLD() {}
  function face(s, dir) { if (!s) return; s.dir = dir; animWalk(s, 0); place(s, 0); }
  function say(lines, done) { skipBtn(false); W.dlg = true; var g = RUN && RUN.gen; scene(null, lines, function () { W.dlg = false; if (!RUN || RUN.gen !== g) return; skipBtn(true); done && done(); }); }

  function startRide() {
    if (RUN) return; var P6 = root.FFF_S2P6, e = c2S().e, n = (e.hrN | 0); e.hrN = n + 1; try { save(); } catch (e1) {}
    var V = HR.pick(pathKey(), n); HR.last = { path: pathKey(), n: n, pre: V.pre, post: V.post };
    RUN = { gen: (HR.gen = (HR.gen | 0) + 1), timers: [], fade: null }; HR.on = 1; ev('world:hr:ride:start');
    W.path = []; cutOn(); W.cutRun = HOLD; try { cinBars(1); } catch (eB) {} skipBtn(true);
    var r = W.ryo, a = W.aoi; liftBuild(false);
    mover({ r: BTN_R, a: BTN_A }, function () {
      face(r, 3); face(a, dirTo(a, r.x, r.y));
      say(V.pre, function () {
        face(r, 3); AU.play('tick'); ev('world:hr:press'); plateFlash();
        T(900, function () { AU.play('door', { gain: 0.45 }); liftSet(true); ev('world:hr:doors:open');
          T(800, function () { face(a, 3);
            mover({ r: IN_R, a: IN_A }, function () { face(r, 0); face(a, 0);
              T(350, function () { liftSet(false); ev('world:hr:doors:close');
                T(800, function () { HR.dingDep(); ev('world:hr:ding:dep');
                  T(350, function () { fadeEl(true, 600); ev('world:hr:black');
                    T(750, function () { toUpper(); restDark(function () { T(300, function () { arrive(V); }); }); }); }); }); }); }); }); }); }); }); }
  /* room swap + placement, under black */
  function toUpper() { liftDrop(); clearWalk();
    try { c2Go('hup', [OUT_R[0], OUT_R[1], 0]); } catch (e) { ev('world:hr:err:go:' + (e && e.message)); }
    W.cut = 1; W.cutTmp = 1; W.cutRun = HOLD; /* the room change cleared the cut lock; the arrival walk needs it */
    var r = W.ryo, a = W.aoi; r.x = IN_R[0]; r.y = IN_R[1]; a.x = IN_A[0]; a.y = IN_A[1]; face(r, 0); face(a, 0); W.path = [];
    try { camera(true); } catch (e2) {} liftBuild(false); ev('world:hr:upper'); }
  function clearWalk() { if (RUN && RUN.walk) { RUN.walk = null; } W.cutRun = HOLD; }
  /* the rest, while the screen is still black: FFF_S2P6.doRest('kh') (same charge / heal / once-a-job rule), its moon + green meter
   * lifted above the black for the length of the rest, then handed back.  Waits on W.busy with short timeouts (no loop). */
  function restDark(done) { if (!RUN) return; var o = document.getElementById('wrest'), P6 = root.FFF_S2P6, g = RUN.gen, n = 0;
    if (RUN.rest) { if (RUN.rest === 2) done(); else RUN.restCb = done; return; }
    RUN.rest = 1; RUN.restCb = done; skipBtn(false);
    if (o) o.style.zIndex = '91';
    try { if (P6 && P6.doRest) P6.doRest('kh'); } catch (e) { ev('world:hr:err:rest:' + (e && e.message)); }
    if (o) o.classList.add('hrdark'); /* after doRest: it sets className */
    ev('world:hr:rest:dark');
    (function wait() { var t = setTimeout(function () { if (!RUN || RUN.gen === -1) return; if (W.busy && n++ < 60) { wait(); return; }
      if (o) { o.style.zIndex = ''; o.classList.remove('hrdark'); } RUN.rest = 2; ev('world:hr:rest:done'); var cb = RUN.restCb; RUN.restCb = null; if (cb) { try { cb(); } catch (e2) { ev('world:hr:err:restcb:' + (e2 && e2.message)); finish('err'); } } }, 200); RUN.timers.push(t); })(); }
  /* the next scene: doors shut, fade up, the arrival chime, the doors open and they step out */
  function arrive(V) { HR.dingArr(); ev('world:hr:ding:arr'); fadeEl(false, 900);
    T(1000, function () { AU.play('door', { gain: 0.45 }); liftSet(true); ev('world:hr:doors:open:up');
      T(800, function () { skipBtn(true);
        mover({ r: OUT_R, a: OUT_A }, function () { face(W.ryo, 0); face(W.aoi, 0); ev('world:hr:out');
          T(700, function () { liftSet(false); ev('world:hr:doors:close:up'); T(800, function () { say(V.post, function () { finish('done'); }); }); }); }); }); }); }
  /* Skip: straight to black, the rest under it (if it has not run yet), then they stand outside the shut doors on the upper floor */
  function skipNow() { if (!RUN || RUN.skipped) return; RUN.skipped = 1; RUN.gen = (HR.gen = (HR.gen | 0) + 1); 
    if (RUN.rest !== 1) clearTimers(); /* a running rest keeps its wait timer; the old steps are dead (generation token) */
    skipBtn(false);
    if (RUN.walk) { RUN.walk = null; } W.cutRun = HOLD; fadeEl(true, 200); ev('world:hr:skip:dark');
    function out() { var r = W.ryo, a = W.aoi; r.x = OUT_R[0]; r.y = OUT_R[1]; a.x = OUT_A[0]; a.y = OUT_A[1]; face(r, 0); face(a, 0); liftSet(false, true);
      try { camera(true); } catch (e1) {} HR.dingArr(); finish('skip'); }
    T(260, function () { if (c2Room() !== 'hup') toUpper(); restDark(out); }); }
  function finish(why) {
    var R0 = RUN; if (R0) { R0.timers.forEach(function (t) { clearTimeout(t); }); R0.gen = -1; }
    RUN = null; HR.on = 0; skipBtn(false); W.cutRun = null; W.dlg = false;
    try { var f = R0 && R0.fade; if (f) { f.style.transitionDuration = '500ms'; f.style.opacity = '0'; setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 560); } } catch (e1) {}
    try { cutOff(); } catch (e2) {} try { cinBars(0); } catch (e3) {} try { W.camFocus = null; camera(true); } catch (e4) {}
    setTimeout(function () { liftDrop(); }, 700); ev('world:hr:ride:end:' + (why || 'done'));
    try { var o = document.getElementById('wrest'); if (o && (o.classList.contains('hrdark') || o.style.zIndex === '91')) { o.style.zIndex = ''; o.classList.remove('hrdark'); } } catch (e5) {} }
  HR.start = startRide; HR.skip = skipNow; HR.running = function () { return !!RUN; };

  /* ---------------- the desk: greeting, then the choice ---------------- */
  HR.desk = function (greet) {
    var P6 = root.FFF_S2P6; if (!P6 || !P6.restLeft || typeof dialog !== 'function') return false; if (RUN || W.dlg && document.getElementById('wdlg') && document.getElementById('wdlg').classList.contains('on')) return true;
    var price = P6.REST_PRICE, left = P6.restLeft(), poor = (SAVE.items | 0) < price, full = P6.restFull ? P6.restFull() : false;
    var why = !left ? ' (booked up \u00b7 after your next job)' : full ? ' (you\u2019re rested)' : poor ? ' (need \u00a5' + price + ')' : '';
    try { W.path = []; if (W.ryo) W.ryo.v = 0; } catch (e) {}
    dialog('<div class="tw"><p class="q">Ms. Kanda: \u201c' + greet + '\u201d She slides a key across the desk. \u201cA real bed, two hours. \u00a5' + price + '. Once a job, for you two.\u201d</p><p class="dim">Full HP and SP for Ryo and Aoi.</p></div>',
      [['Rent a room \u00b7 \u00a5' + price + why, function () { ev('world:hr:rent'); later2(function () { startRide(); }); }, 'hot', !left || full || poor], ['Not now', null]]);
    return true; };
  function later2(fn) { setTimeout(function () { try { fn(); } catch (e) { ev('world:hr:err:later:' + (e && e.message)); } }, 60); }

  /* ---------------- the clerk's bubble: the Talk tag sits over her head ----------------
   * c2Tags alone is not enough: the clerk sprite may not be parented when tags are first
   * built, so the desk rect (waist/counter) sticks. Lift the tag every tagsFrame, same
   * pattern as Sumire / oldwoman, looking up W.c2n.nq (also nq_clerk). */
  function clerkSpr() {
    var c = W.c2n && (W.c2n.nq_clerk || W.c2n.nq || W.c2n.nq_hotel_desk);
    if (c && c.el && c.el.parentNode) return c;
    var list = W.ints || [], i, s, who;
    for (i = 0; i < list.length; i++) {
      s = list[i];
      if (!s || s.gone || !s.el || !s.el.parentNode) continue;
      who = (s.el.dataset && (s.el.dataset.npc || s.el.dataset.who)) || s.nqid || s.id || '';
      if (who === 'nq' || who === 'nq_clerk' || who === 'clerk') return s;
    }
    return null;
  }
  function deskAt() { try { var R0 = INT.c2_nq_hotel, sp = R0 && (R0.spots || []).filter(function (q) { return q.id === 'nq_hotel_desk'; })[0]; return sp && sp.at ? sp.at : null; } catch (e) { return null; } }
  function liftDesk(t) {
    if (!t || !t.key || !/:nq_hotel_desk$/.test(t.key)) return;
    var c = clerkSpr(); if (!c) return;
    var k = (c.k != null ? c.k : ((typeof C2K !== 'undefined' && C2K.nq_clerk) || 1.02));
    var sph = (typeof SPH === 'number' ? SPH : 86);
    var ny = c.y - sph * k - 8;
    /* only the bubble moves up to her head; the use point stays where Ryo stands at the counter (the spot's 'at', in front of the desk).
     * Anchoring it on her sprite (behind the counter) made a bubble tap say "Move closer" from the Talk spot. walkUp: a far tap walks there. */
    var at = deskAt();
    if (t.x !== c.x || t.y !== ny) { t.x = c.x; t.y = ny; }
    if (at && (t.ax !== at[0] || t.ay !== at[1])) { t.ax = at[0]; t.ay = at[1]; }
    t.below = false; t.walkUp = 1;
    t.obj = null;
  }
  if (typeof c2Tags === 'function') {
    var tg0 = c2Tags;
    c2Tags = function (id, D) {
      var out = tg0.apply(this, arguments);
      try { if (out) out.forEach(liftDesk); } catch (e) {}
      return out;
    };
  }
  if (typeof tagsFrame === 'function') {
    var tf0 = tagsFrame;
    tagsFrame = function () {
      try {
        var L = W.tagL, i;
        if (L) for (i = 0; i < L.length; i++) liftDesk(L[i]);
      } catch (e) {}
      return tf0.apply(this, arguments);
    };
  }
  /* hallway elevator: walk into the doors -> down to the lobby */
  if (typeof c2ActC === 'function') { var act1 = c2ActC; c2ActC = function (k, a) {
    try { if (a === 'hr_down' && k === 'hup') { if (RUN || W.fading) return true; W.dlg = true; intFade(function () { W.dlg = false; try { c2Go('hotel', [LIFT_X + 52, 316, 0]); W.aoi.x = LIFT_X + 104; W.aoi.y = 322; face(W.ryo, 0); face(W.aoi, 0); camera(true); } catch (e) {} HR.dingDep(); }); ev('world:hr:down'); return true; } } catch (e0) { ev('world:hr:err:down:' + (e0 && e0.message)); }
    return act1.apply(this, arguments); }; }
  if (typeof c2Sig === 'function') { var sig1 = c2Sig; c2Sig = function () { return sig1.apply(this, arguments) + (c2Room() === 'hup' ? ':hup' : ''); }; }
  ev('world:hr:ready');
  } catch (eHR) { try { ev('world:hr:err:init:' + (eHR && eHR.message)); } catch (e9) {} }
})();
/* @@FFF_HR_END */
/* v6.5.61 FFF_C2AMB: luminescent Ch2 overworld (grade + bloom cached per room; motes / steam / rain / lantern / neon
 * ride the existing c2Frame loop). One overlay canvas. No new rAF. Reduced motion: still grade only. Roof is skipped. */
(function (root) {
  if (root.FFF_C2AMB) return;
  var cv, cx, still, stillKey = '', vw = 0, vh = 0, dpr = 1, st = null, t = 0, SP = {};
  function spr(col, r) {
    var c = document.createElement('canvas'); c.width = c.height = r * 2;
    var g = c.getContext('2d'), rg = g.createRadialGradient(r, r, 0, r, r, r);
    rg.addColorStop(0, 'rgba(' + col + ',1)'); rg.addColorStop(0.4, 'rgba(' + col + ',.35)'); rg.addColorStop(1, 'rgba(' + col + ',0)');
    g.fillStyle = rg; g.fillRect(0, 0, r * 2, r * 2); return c;
  }
  function S(col, r) { var k = col + ':' + r; return SP[k] || (SP[k] = spr(col, r)); }
  function rmOn() {
    try { if (root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (e) {}
    try { if (root.ST && ST.set && ST.set.rm) return true; } catch (e2) {}
    return false;
  }
  var GRADE = {
    town:   { top: 'rgba(255,200,150,.28)', bot: 'rgba(60,70,170,.32)', rain: 32, motes: 12, outdoor: 1 },
    gym:    { top: 'rgba(255,190,140,.32)', bot: 'rgba(70,60,160,.30)', rain: 0, motes: 14,
              lamps: [[640, 180, '255,214,140', 80, 0.42, 'lamp'], [200, 200, '255,214,140', 60, 0.32, 'lamp'], [1080, 200, '255,214,140', 60, 0.32, 'lamp'], [740, 700, '255,210,140', 64, 0.26, 'lamp']] },
    clinic: { top: 'rgba(200,230,180,.28)', bot: 'rgba(50,70,90,.28)', rain: 0, motes: 10,
              lamps: [[575, 200, '220,255,190', 70, 0.35, 'lamp'], [790, 300, '255,220,150', 55, 0.3, 'lamp']] },
    sento:  { top: 'rgba(255,170,110,.34)', bot: 'rgba(80,40,90,.28)', rain: 0, motes: 4, steamN: 1,
              lamps: [[400, 400, '255,150,60', 90, 0.45, 'fire'], [700, 500, '255,220,150', 60, 0.35, 'lamp']], embers: [400, 430] },
    sentoU: { top: 'rgba(255,180,130,.30)', bot: 'rgba(70,50,80,.28)', rain: 0, motes: 4, steamN: 1,
              lamps: [[360, 280, '255,200,140', 70, 0.4, 'lamp']] },
    sentoK: { top: 'rgba(255,200,140,.28)', bot: 'rgba(60,50,90,.28)', rain: 0, motes: 5,
              lamps: [[400, 240, '255,220,150', 70, 0.4, 'lamp']] },
    arcade: { top: 'rgba(80,200,255,.22)', bot: 'rgba(40,20,80,.32)', rain: 0, motes: 10,
              lamps: [[400, 220, '80,220,255', 70, 0.35, 'neon'], [700, 300, '255,80,160', 60, 0.3, 'neon']], neon: [[400, 180, 50, '80,220,255'], [700, 260, 40, '255,80,160']] },
    game:   { top: 'rgba(80,200,255,.22)', bot: 'rgba(40,20,80,.32)', rain: 0, motes: 10,
              lamps: [[400, 220, '80,220,255', 70, 0.35, 'neon']], neon: [[400, 180, 50, '80,220,255']] },
    depot:  { top: 'rgba(200,210,230,.22)', bot: 'rgba(40,50,80,.32)', rain: 0, motes: 8,
              lamps: [[500, 260, '255,214,140', 70, 0.4, 'lamp'], [200, 400, '255,214,140', 55, 0.3, 'lamp']] },
    hotel:  { top: 'rgba(255,200,150,.26)', bot: 'rgba(50,50,90,.28)', rain: 0, motes: 10,
              lamps: [[400, 200, '255,214,140', 70, 0.38, 'lamp']] },
    udon:   { top: 'rgba(255,190,140,.30)', bot: 'rgba(70,50,80,.28)', rain: 0, motes: 10, steamN: 2,
              lamps: [[360, 260, '255,210,140', 70, 0.38, 'lamp']] },
    club:   { top: 'rgba(180,80,200,.18)', bot: 'rgba(20,10,40,.28)', rain: 0, motes: 8,
              lamps: [[500, 240, '255,80,180', 70, 0.28, 'neon']], neon: [[500, 200, 50, '255,80,180']] },
    ckback: { top: 'rgba(180,80,200,.16)', bot: 'rgba(20,10,40,.26)', rain: 0, motes: 6 },
    gekko:  { top: 'rgba(180,140,80,.18)', bot: 'rgba(40,30,60,.22)', rain: 0, motes: 8,
              lamps: [[400, 200, '255,200,120', 60, 0.28, 'lamp']] },
    motors: { top: 'rgba(200,210,230,.20)', bot: 'rgba(40,50,80,.28)', rain: 0, motes: 8,
              lamps: [[400, 240, '255,214,140', 60, 0.32, 'lamp']] }
  };
  GRADE.arcade = GRADE.arcade; GRADE.game = GRADE.game;
  var INDOOR_G = { top: 'rgba(255,200,150,.22)', bot: 'rgba(50,50,90,.26)', rain: 0, motes: 8 }; /* GGD-322 default interior grade: dust motes, never rain */

  function hide() { if (cv) cv.style.display = 'none'; }

  function ensure() {
    var host = document.getElementById('wv'); if (!host) return null;
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'c2amb'; cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:40;'; }
    if (cv.parentNode !== host) host.appendChild(cv);
    var now = performance.now();
    if (!ensure._fit || now - ensure._fit > 500) {
      ensure._fit = now;
      ensure._w = host.clientWidth || 360;
      ensure._h = host.clientHeight || 640;
    }
    var w = ensure._w || 360, h = ensure._h || 640, d = Math.min(1.5, root.devicePixelRatio || 1);
    if (cv.width !== Math.ceil(w * d) || cv.height !== Math.ceil(h * d) || dpr !== d) {
      dpr = d; vw = w; vh = h; cv.width = Math.ceil(w * d); cv.height = Math.ceil(h * d);
      cx = cv.getContext('2d'); stillKey = '';
    }
    return cx;
  }

  function bakeStill(g) {
    still = document.createElement('canvas'); still.width = cv.width; still.height = cv.height;
    var b = still.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.globalCompositeOperation = 'soft-light';
    var lg = b.createLinearGradient(0, 0, 0, vh); lg.addColorStop(0, g.top); lg.addColorStop(1, g.bot);
    b.fillStyle = lg; b.fillRect(0, 0, vw, vh);
    /* a cheap bloom plate: a few soft light pools baked into the still (not a live map snapshot) */
    b.globalCompositeOperation = 'screen'; b.globalAlpha = 0.22; b.filter = 'blur(16px)';
    var pools = (g.lamps || []).slice(0, 6);
    pools.forEach(function (L) {
      var r = (L[3] || 60) * 1.6; b.drawImage(S(L[2], 64), L[0] - r, L[1] - r, r * 2, r * 2);
    });
    b.filter = 'none'; b.globalAlpha = 1;
    b.globalCompositeOperation = 'source-over';
    var v = b.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.32, vw / 2, vh / 2, Math.max(vw, vh) * 0.82);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,4,16,.40)');
    b.fillStyle = v; b.fillRect(0, 0, vw, vh);
  }

  function toScr(x, y) {
    var W = root.WORLD_API && WORLD_API.W; if (!W || !W.cam) return null;
    var S = W.S || 1; return { x: (x - W.cam.x) * S, y: (y - W.cam.y) * S };
  }

  function propLights(rm) {
    var out = [], W = root.WORLD_API && WORLD_API.W, i, p, base, typ, col, r, a;
    if (rm === 'town' && W && W.c2pall) {
      for (i = 0; i < W.c2pall.length; i++) {
        p = W.c2pall[i]; if (p.off) continue;
        base = ((p.e && p.e.dataset && p.e.dataset.p) || '').replace(/_\d+$/, '');
        if (base === 'lamp' || base === 'lstr') { typ = 'lamp'; col = '255,214,140'; r = 55; a = 0.48; }
        else if (base === 'chochin') { typ = 'lantern'; col = '255,90,70'; r = 38; a = 0.5; }
        else if (base === 'vsign' || base === 'hsign') { typ = 'neon'; col = '120,220,255'; r = 42; a = 0.28; }
        else continue;
        out.push({ x: p.x + (p.w || 0) / 2, y: p.y + (p.h || 0) * 0.28, col: col, r: r, a: a, typ: typ, world: 1 });
      }
    }
    if (rm === 'town' && typeof V640_POLE !== 'undefined' && V640_POLE) {
      out.push({ x: V640_POLE[0], y: V640_POLE[1] - 48, col: '255,70,50', r: 50, a: 0.55, typ: 'lantern', world: 1, sway: 1 });
      out.push({ x: V640_POLE[0] - 72, y: V640_POLE[1] - 56, col: '255,240,220', r: 44, a: 0.45, typ: 'lantern', world: 1, sway: 1 });
      out.push({ x: V640_POLE[0] + 84, y: V640_POLE[1] - 86, col: '255,90,60', r: 46, a: 0.48, typ: 'lantern', world: 1, sway: 1 });
    }
    if (rm === 'town' && typeof C2W !== 'undefined' && C2W && C2W.doors && C2W.doors.gym && C2W.doors.gym.at) {
      var g = C2W.doors.gym.at;
      out.push({ x: g[0], y: g[1] - 90, col: '255,214,140', r: 72, a: 0.4, typ: 'lamp', world: 1 });
      out.push({ x: g[0] - 110, y: g[1] - 160, col: '255,210,140', r: 50, a: 0.26, typ: 'win', world: 1 });
      out.push({ x: g[0] + 110, y: g[1] - 160, col: '255,210,140', r: 50, a: 0.26, typ: 'win', world: 1 });
    }
    var gdef = GRADE[rm];
    if (gdef && gdef.lamps) {
      gdef.lamps.forEach(function (L) { out.push({ x: L[0], y: L[1], col: L[2], r: L[3], a: L[4], typ: L[5] || 'lamp', world: 0 }); });
    }
    /* keep the 8 closest to the view centre so we stay inside the cost plan */
    if (out.length > 8) {
      var mid = toScr(0, 0), W2 = root.WORLD_API && WORLD_API.W, cx0 = (W2 && W2.cam ? W2.cam.x + (vw / (W2.S || 1)) / 2 : 0), cy0 = (W2 && W2.cam ? W2.cam.y + (vh / (W2.S || 1)) / 2 : 0);
      out.sort(function (A, B) {
        var ax = A.world ? A.x : cx0, ay = A.world ? A.y : cy0, bx = B.world ? B.x : cx0, by = B.world ? B.y : cy0;
        return (ax - cx0) * (ax - cx0) + (ay - cy0) * (ay - cy0) - ((bx - cx0) * (bx - cx0) + (by - cy0) * (by - cy0));
      });
      out = out.slice(0, 8);
    }
    return out;
  }

  function steamOf(rm) {
    var out = [], W = root.WORLD_API && WORLD_API.W, i, p, base;
    if (rm === 'town' && W && W.c2pall) {
      for (i = 0; i < W.c2pall.length; i++) {
        p = W.c2pall[i]; if (p.off) continue;
        base = ((p.e && p.e.dataset && p.e.dataset.p) || '').replace(/_\d+$/, '');
        if (base === 'steam') out.push({ x: p.x + (p.w || 0) / 2, y: p.y, world: 1 });
      }
    }
    var n = (GRADE[rm] && GRADE[rm].steamN) || 0;
    if (n) { out.push({ x: vw * 0.28, y: vh * 0.42, world: 0 }); if (n > 1) out.push({ x: vw * 0.7, y: vh * 0.36, world: 0 }); if (n > 2) out.push({ x: vw * 0.5, y: vh * 0.28, world: 0 }); }
    return out.slice(0, 4);
  }

  function resetParts(g, rm) {
    var i, m = g.motes || 0, r = g.rain || 0;
    st = { m: [], r: [], s: [], e: [], lights: propLights(rm), steam: steamOf(rm), neon: (g.neon || []).slice(), embers: g.embers || null };
    for (i = 0; i < m; i++) st.m.push({ x: Math.random() * vw, y: Math.random() * vh, ph: Math.random() * 6, r: 4 + Math.random() * 6, vy: -(5 + Math.random() * 10) });
    for (i = 0; i < r; i++) st.r.push({ x: Math.random() * (vw + 40) - 20, y: Math.random() * vh, v: 700 + Math.random() * 320, l: 16 + Math.random() * 16 });
    st.steam.forEach(function (p) { for (var j = 0; j < 2; j++) st.s.push({ o: p, life: Math.random() * 3, max: 2.2 + Math.random() }); });
    if (st.embers) for (i = 0; i < 10; i++) st.e.push({ life: Math.random() * 2, max: 1.2 + Math.random() * 1.4, x: 0, y: 0, vx: 0, vy: 0 });
  }

  function posOf(p) {
    if (p.world) return toScr(p.x, p.y);
    return { x: p.x, y: p.y };
  }

  function tick(dt) {
    if (dt > 0.05) dt = 0.05;
    var on = false;
    try { on = typeof c2On === 'function' && c2On(); } catch (e) {}
    if (!on) { hide(); return; }
    var world = document.getElementById('world');
    if (!world || !world.classList.contains('on') || !world.classList.contains('c2')) { hide(); return; }
    var game = document.getElementById('game');
    if (game && game.classList.contains('on')) { hide(); return; }
    try { if (root.EATG && EATG.busy && EATG.busy()) { hide(); return; } } catch (eE) {}
    var gctx = ensure(); if (!gctx) return;
    var rm = 'town';
    try { rm = (typeof c2Room === 'function' && c2Room()) || 'town'; } catch (e2) {}
    if (rm === 'roof') { hide(); return; }
    /* GGD-322: an interior with no grade of its own (Minato-so lobby, Funayado lookout, shop backs...) used to fall back to the TOWN grade,
       which carries rain: 32, so streaks fell indoors. Only the town and the outdoor stealth streets (WST #wsRoom / Wagashi street) keep rain. */
    var outdoorRm = rm === 'town' || /^wagast/.test(rm) || !!document.getElementById('wsRoom');
    var g = GRADE[rm] || (root.FFF_AMB_X && root.FFF_AMB_X[rm]) || (outdoorRm ? GRADE.town : INDOOR_G); /* GGD-51 amb */
    if (!outdoorRm && g.rain) g = INDOOR_G;
    if (cv.style.display === 'none') cv.style.display = '';
    var key = rm + 'x' + vw + 'x' + vh;
    if (stillKey !== key) { stillKey = key; bakeStill(g); resetParts(g, rm); }
    /* refresh world lights occasionally so walked-into props light up */
    if (!tick._lt || performance.now() - tick._lt > 400) { tick._lt = performance.now(); if (st) { st.lights = propLights(rm); st.steam = steamOf(rm); } }

    t += dt;
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gctx.clearRect(0, 0, vw, vh);
    gctx.globalCompositeOperation = 'source-over'; gctx.globalAlpha = 1;
    if (still) gctx.drawImage(still, 0, 0, vw, vh);
    if (rmOn() || !st) { gctx.globalAlpha = 1; return; }

    var i, p, q, sc, f, dx, r2, onN;
    gctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < st.lights.length; i++) {
      p = st.lights[i]; sc = posOf(p); if (!sc) continue;
      if (sc.x < -120 || sc.y < -120 || sc.x > vw + 120 || sc.y > vh + 120) continue;
      f = p.typ === 'fire' ? 0.72 + 0.28 * Math.sin(t * 9 + i) * Math.sin(t * 5.1) : p.typ === 'lantern' ? 0.85 + 0.15 * Math.sin(t * 1.6 + i * 1.3) : p.typ === 'neon' ? 1 : 0.92 + 0.08 * Math.sin(t * 0.9 + i);
      dx = (p.sway && p.typ === 'lantern') ? Math.sin(t * 1.2 + i) * 3 : 0;
      gctx.globalAlpha = Math.min(1, p.a * f * 1.5);
      r2 = p.r; gctx.drawImage(S(p.col, 64), sc.x - r2 + dx, sc.y - r2, r2 * 2, r2 * 2);
    }
    for (i = 0; i < st.neon.length; i++) {
      p = st.neon[i]; onN = (Math.sin(t * 23 + i * 7) > -0.95) && !(((t * 1.1 + i) % 5) > 4.8);
      gctx.globalAlpha = onN ? 0.38 : 0.06; r2 = p[2];
      gctx.drawImage(S(p[3], 64), p[0] - r2, p[1] - r2 * 0.5, r2 * 2, r2);
    }
    for (i = 0; i < st.m.length; i++) {
      p = st.m[i]; p.y += p.vy * dt; p.x += Math.sin(t + p.ph) * 8 * dt;
      if (p.y < -10) { p.y = vh + 8; p.x = Math.random() * vw; }
      gctx.globalAlpha = 0.28 + 0.32 * Math.sin(t * 2.3 + p.ph);
      gctx.drawImage(S('255,236,190', 16), p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    if (st.embers && st.e) {
      for (i = 0; i < st.e.length; i++) {
        p = st.e[i]; p.life += dt;
        if (p.life > p.max || !p.x) { p.life = 0; p.x = st.embers[0] + (Math.random() - 0.5) * 50; p.y = st.embers[1]; p.vx = (Math.random() - 0.5) * 45; p.vy = -(36 + Math.random() * 60); }
        p.x += (p.vx + Math.sin(t * 3 + i) * 14) * dt; p.y += p.vy * dt;
        gctx.globalAlpha = 1 - p.life / p.max;
        gctx.drawImage(S('255,150,50', 8), p.x - 5, p.y - 5, 10, 10);
      }
    }
    gctx.globalCompositeOperation = 'source-over';
    for (i = 0; i < st.s.length; i++) {
      p = st.s[i]; p.life += dt; if (p.life > p.max) p.life = 0;
      q = p.life / p.max; r2 = 10 + q * 36; sc = posOf(p.o); if (!sc) continue;
      gctx.globalAlpha = Math.min(1, q * 4) * (1 - q) * 0.4;
      gctx.drawImage(S('245,245,240', 32), sc.x - r2 + Math.sin(t + i) * 8 * q, sc.y - q * 90 - r2, r2 * 2, r2 * 2);
    }
    gctx.globalAlpha = 1;
    if (st.r.length) {
      gctx.strokeStyle = 'rgba(200,215,255,.30)'; gctx.lineWidth = 1.5; gctx.beginPath();
      for (i = 0; i < st.r.length; i++) {
        p = st.r[i]; p.y += p.v * dt; p.x += p.v * 0.1 * dt;
        if (p.y > vh + 20) { p.y = -30; p.x = Math.random() * (vw + 40) - 20; }
        gctx.moveTo(p.x, p.y); gctx.lineTo(p.x - p.l * 0.1, p.y - p.l);
      }
      gctx.stroke();
    }
    gctx.globalAlpha = 1;
  }

  function hook() {
    if (typeof c2Frame === 'function' && !c2Frame._c2amb) {
      var fr0 = c2Frame;
      c2Frame = function (dt) { fr0.apply(this, arguments); try { tick(dt || 0.016); } catch (eA) {} };
      c2Frame._c2amb = 1;
    }
  }
  hook();
  root.FFF_C2AMB = { tick: tick, hook: hook, rainN: function () { return st && st.r ? st.r.length : 0; } };
})(window);
/* @@FFF_HPC_BEGIN */
/* v6.5.68 FFF_HPC: the Chapter 2 HP curve + the solo "posts" in the bathhouse and the one-room bases (Erik t807u).
 * 1. ONE table drives every Ch2 fight (street crews, patrols, ambushes, clashes, random street events, scripted quests, base guards,
 *    doormen / lieutenants / base bosses, Ban, Kagero). Columns by role: solo / pair / trio (by the fight's size) / Lt (named lieutenant)
 *    / boss (base sub-boss). Level = 5 + rival medallions taken (cap 9); the roof is 10. Kagero 74, Ban's tower rematch 72.
 *    Difficulty: one explicit table per setting (HPC.TD: Weaker / Normal / Stronger / Strongest, t815u); the engine's foeStrength still scales enemy damage.
 *    How: UI.startMatch is wrapped; for a Ch2 fight story.hp becomes a per-man array (newGroup takes an array, engine patch), the round-3
 *    "join in" man gets J.hp (dueJoin patch). This replaces Ch1's GROUP3_HP = 6 fall-through, the 35 / 34 twin pairs and the C2V2 numbers
 *    (c2v2Num keeps only its damage step; toughHp now always comes from here). Ch1 / Ch3 / spars are untouched.
 *    hotelambush (FFF_HA) sets ctx.hpFoes for Kaneda's door trio; this module consumes ctx.hpFoes (same name) and replaces it with the
 *    table, so HA's after-the-fact HP write never runs (merge: drop HA.doorHp + its startMatch hp block, keep HA.n / HA.fit / the count).
 * 2. Posts: solo men at fixed spots, each with a distracted pose (smoke / phone / snack / music) and a facing cone, a glance round every
 *    few seconds. From behind (outside the cone) = the ambush; seen = that one man comes at you. No pairs: every post is its own group.
 *    The pose art, cone, sight and glance code is the stealth branch's (GGD-138, FFF_SK sk.js) under the same names and CSS classes;
 *    on merge keep ONE copy (see tools/hpcurve/MERGE.md). Timing rides c2Frame at 10 Hz (no new loops).
 * All wrappers; the only engine edits are the two 1-line patches above (inject.py). */
(function (root) {
  try {
  if (typeof fight !== 'function' || typeof c2S !== 'function' || typeof chN !== 'function' || !root.FFF_UI) { try { ev('world:hpc:skip'); } catch (e0) {} return; }
  var HPC = root.FFF_HPC = { v: 1, last: null, n: 0, spots: 0, backs: 0, posts: [] };
  /* ---------------- 1. the table ---------------- */
  var T = HPC.T = { 5: [24, 16, 12, 40, 50], 6: [26, 18, 14, 44, 54], 7: [28, 20, 16, 48, 58], 8: [30, 22, 18, 52, 62], 9: [32, 24, 20, 56, 66], 10: [34, 26, 22, 60, 70] };
  /* one explicit table per Difficulty (Erik t815u): Normal = the approved curve; Weaker ~0.67x, Stronger ~1.2x, Strongest ~1.4x, even numbers.
   * Keys are ST.set.foeStr: weak = Weaker, normal = Normal, strong = Stronger, max = Strongest. sp = [Kagero, Ban rematch]. */
  var TD = HPC.TD = {
    weak: { 5: [16, 10, 8, 26, 34], 6: [18, 12, 10, 30, 36], 7: [18, 14, 10, 32, 38], 8: [20, 14, 12, 34, 42], 9: [22, 16, 14, 38, 44], 10: [22, 18, 14, 40, 46], sp: [50, 48] },
    normal: Object.assign({ sp: [74, 72] }, T),
    strong: { 5: [28, 20, 14, 48, 60], 6: [32, 22, 16, 52, 64], 7: [34, 24, 20, 58, 70], 8: [36, 26, 22, 62, 74], 9: [38, 28, 24, 68, 80], 10: [40, 32, 26, 72, 84], sp: [88, 86] },
    max: { 5: [34, 22, 16, 56, 70], 6: [36, 26, 20, 62, 76], 7: [40, 28, 22, 68, 82], 8: [42, 30, 26, 72, 86], 9: [44, 34, 28, 78, 92], 10: [48, 36, 30, 84, 98], sp: [104, 100] } };
  var COL = HPC.COL = { solo: 0, pair: 1, trio: 2, lt: 3, boss: 4 };
  HPC.KAGERO = 74; HPC.BAN_RE = 72; /* Normal; see TD.*.sp */
  var LT = HPC.LT = { c2_doorman: 1, nq_kaji: 1, nq_sada: 1, chinpira1: 1, bouncer: 1, enforcer: 1 };
  var NOCTX = ['c2spar', 'matspar', 'c2sparr', 'tut'];
  function seals() { try { return c2Seals() | 0; } catch (e) { return 0; } }
  HPC.lv = function (ctx) { if (root.FFF_HPC_LV != null) return root.FFF_HPC_LV | 0; if (ctx && (ctx.c2boss || ctx.c2lm === 'roof')) return 10; return Math.min(9, 5 + seals()); };
  function CH() { try { return root.ENGINE.chars() || {}; } catch (e) { return {}; } }
  function baseId(id) { id = String(id || ''); var C = CH(); return /g$/.test(id) && C[id.slice(0, -1)] ? id.slice(0, -1) : id; }
  HPC.baseId = baseId;
  HPC.role = function (id, n, ctx) { var b = baseId(id); ctx = ctx || {};
    if (b === 'c2_boss') return 'kagero';
    if (b === 'enforcer' && ctx.c2ban) return 'banre';
    if (/^mb2_/.test(b) || (ctx.mini && baseId(ctx.mini) === b)) return 'boss';
    if (LT[b] || (ctx.j6nm && n === 1)) return 'lt';
    return n >= 4 ? 'quad' : n >= 3 ? 'trio' : n === 2 ? 'pair' : 'solo'; }; /* hotfix t4646u: 4+ enemy groups scale below trio */
  function dk() { var u = root.FFF_UI, k = (u && u.ST && u.ST.set && u.ST.set.foeStr) || 'normal'; return TD[k] ? k : 'normal'; }
  HPC.diff = dk;
  /* role -> HP at a level on a Difficulty (default: the current setting) */
  HPC.hpOf = function (role, lv, d) { var D = TD[d || dk()]; if (role === 'kagero') return D.sp[0]; if (role === 'banre') return D.sp[1]; var row = D[Math.max(5, Math.min(10, lv | 0))]; if (role === 'quad') return Math.max(4, Math.min(row[COL.trio] - 2, Math.round(row[COL.solo] * 0.42))); /* hotfix t4646u: 4-man groups = trio - 2 (Lv5 normal 10) */ return row[COL[role]]; };
  function mul() { return 1; } /* HP no longer rides foeMul (explicit tables); the engine's foeStrength still scales enemy damage */
  HPC.mul = mul;
  /* which fights: Chapter 2, a world fight (dg 'c2' / the s2 / j6 quest fights), not a spar, lesson spar or the tutorial, not Gouki */
  HPC.covered = function (story) { try {
    if (!story || story.boss || !story.foes || !story.foes.length || chN() !== 2) return false; var c = story.ctx || {};
    for (var i = 0; i < NOCTX.length; i++) if (c[NOCTX[i]]) return false;
    return c.dg === 'c2' || !!c.s2 || !!c.j6k; } catch (e) { return false; } };
  function manLv(c) { /* CH2-PLAYTEST-FIX #6: the fight is at least the level the man showed on the map (look ids such as c2_bosoD / c2_suitR included: foeLv -> c2ManLv) */
    try { if (!c || c.c2boss || !c.dgk || root.FFF_HPC_LV != null) return 0; var f = (W.dgF || []).filter(function (q) { return q.key === c.dgk; })[0]; return f && typeof foeLv === 'function' ? (foeLv(f) | 0) : 0; } catch (e) { return 0; } }
  HPC.manLv = manLv;
  HPC.plan = function (story) { var c = story.ctx || {}, f = story.foes, n = f.length, lv = Math.min(10, Math.max(HPC.lv(c), manLv(c))), roles = f.map(function (id) { return HPC.role(id, n, c); });
    return { lv: lv, roles: roles, hp: roles.map(function (r) { return HPC.hpOf(r, lv); }), n: n }; };
  var U = root.FFF_UI;
  if (U && typeof U.startMatch === 'function') { var sm0 = U.startMatch; U.startMatch = function (me, story) {
      try { if (HPC.covered(story)) { var P = HPC.plan(story), c = story.ctx || (story.ctx = {});
          story.hp = P.hp.slice(); story.hpcHp = P.hp.slice(); if (c.hpFoes) { HPC.haOverride = (HPC.haOverride | 0) + 1; delete c.hpFoes; } c.toughHp = undefined;
          if (c.joinIn) { var jn = P.n + 1, jr = HPC.role(c.joinIn.id, jn, {}), jh = HPC.hpOf(jr === 'lt' ? 'lt' : jn >= 3 ? 'trio' : 'pair', P.lv); c.joinIn = Object.assign({}, c.joinIn, { hp: jh }); }
          HPC.n++; HPC.last = { lv: P.lv, roles: P.roles, hp: P.hp, diff: dk(), foes: story.foes.slice(), dgk: c.dgk || null, join: c.joinIn ? c.joinIn.hp : null };
          ev('world:hpc:fight:' + (c.dgk || '?') + ':L' + P.lv + ':' + P.roles.join('-') + ':' + P.hp.join('-') + ':' + dk()); } } catch (e) { try { ev('world:hpc:err:sm:' + (e && e.message)); } catch (e1) {} }
      var r = sm0.apply(this, arguments);
      /* foeStrength just scaled HP by foeMul: put back the explicit table value (the ambush cut on top), like HA's hpFoes write */
      try { var hp = story && story.hpcHp, b = U.ST && U.ST.b; if (hp && b && b.grp) { var AM = story.ctx && story.ctx.amb;
          b.grp.forEach(function (s, i) { if (!hp[i]) return; s.max = hp[i]; s.hp = AM && AM.k ? Math.max(1, Math.round(hp[i] * AM.k)) : hp[i]; });
          if (typeof U.render === 'function') try { U.render(false); } catch (eR) {} } } catch (e2) { try { ev('world:hpc:err:hp:' + (e2 && e2.message)); } catch (e3) {} }
      return r; }; }
  /* the old sources are gone: C2V2 keeps its damage step only, the clash 3-pack uses the table's level, f.lv follows the same level */
  if (typeof c2v2Num === 'function') { var nm0 = c2v2Num; c2v2Num = function (men) { var r = nm0.apply(this, arguments) || {}; return { toughHp: undefined, c2dmg: r.c2dmg || 0 }; }; }
  if (typeof c2v2One3Hp === 'function') c2v2One3Hp = function () { return HPC.hpOf('trio', HPC.lv()); };
  if (typeof C2STAGE === 'object') { C2STAGE.street = [5, 5, 6, 7, 8]; C2STAGE.door = [5, 5, 6, 7, 8]; }
  if (typeof c2v2StageLv === 'function') c2v2StageLv = function () { return HPC.lv(); };

  /* ---------------- 2. posts ---------------- */
  var PI = Math.PI, U_ = -PI / 2, D_ = PI / 2, L_ = PI, R_ = 0;
  /* room -> posts. key: the save flag (c2S().f) set when he is down. Wing posts nq_u_* / nq_k_* keep the NQ keys (Tome / the corridor gate read them). */
  var P = HPC.P = {
    sento: [ /* bath side: genkan, changing room, bath hall, steam corridor. The boiler room (Goda) stays quiet. */
      { id: 'c2_hustler', x: 560, y: 1150, fa: U_, pose: 'phone' },
      { id: 'c2_hustler', x: 950, y: 1080, fa: R_, pose: 'music' },
      { id: 'c2_suit', x: 1440, y: 1110, fa: L_, pose: 'phone' },
      { id: 'c2_hustler', x: 1880, y: 1250, fa: U_, pose: 'smoke' },
      { id: 'c2_hustler', x: 2100, y: 760, fa: L_, pose: 'snack' },
      { id: 'c2_suit', x: 1180, y: 460, fa: L_, pose: 'music' },
      { id: 'c2_hustler', x: 900, y: 720, fa: R_, pose: 'smoke' } ],
    sentoU: [ /* staff side: laundry, staff kitchen (the old pair, split), storeroom */
      { key: 'hcp_u_2', id: 'c2_bath_attendant', x: 220, y: 1112, fa: U_, pose: 'music' }, /* GGD-388: the Bath Attendant works the laundry (towel only, Erik Dec 15) */
      { key: 'hcp_u_3', id: 'c2_suit', x: 880, y: 1000, fa: R_, pose: 'music' },
      { key: 'nq_u_0', id: 'c2_hustler', x: 1450, y: 1150, fa: R_, pose: 'snack' },
      { key: 'nq_u_1', id: 'c2_hustler', x: 2170, y: 1030, fa: U_, pose: 'phone' },
      { key: 'hcp_u_4', id: 'c2_hustler', x: 2240, y: 590, fa: U_, pose: 'music' },
      { key: 'hcp_u_5', id: 'c2_suit', x: 1500, y: 500, fa: D_, pose: 'smoke' } ],
    sentoK: [ /* upstairs: tatami room, Kaneda in the corridor gap (split from his Hustler), trophy room. Altar + deck stay quiet. */
      { key: 'nq_k_1', id: 'c2_doorman', x: 1760, y: 880, fa: D_, pose: 'smoke' },
      { key: 'nq_k_0', id: 'c2_hustler', x: 1400, y: 1150, fa: U_, pose: 'phone' },
      { key: 'hcp_k_2', id: 'c2_hustler', x: 540, y: 1040, fa: D_, pose: 'snack' },
      { key: 'hcp_k_3', id: 'c2_suit', x: 1420, y: 540, fa: R_, pose: 'music' } ],
    arcade: [
      { id: 'c2_hustler', x: 250, y: 250, fa: R_, pose: 'smoke' }, { id: 'c2_punk', x: 1100, y: 400, fa: U_, pose: 'phone' },
      { id: 'c2_hustler', x: 220, y: 820, fa: R_, pose: 'snack' }, { id: 'c2_punk', x: 1130, y: 800, fa: L_, pose: 'music' },
      { id: 'c2_toll_lookout', x: 3290, y: 640, fa: L_, pose: 'watch' } /* GGD-388 F: the Toll Lookout watches the street end from the toll booth zone (x 3170-3505), before the boss only (lm_arcade_6); no pose prop, so the whistle on his chest stays clear */ ],
    game: [
      { id: 'c2_punk', x: 180, y: 250, fa: R_, pose: 'phone' }, { id: 'c2_suit', x: 1120, y: 260, fa: L_, pose: 'smoke' },
      { id: 'c2_punk', x: 220, y: 800, fa: R_, pose: 'music' }, { id: 'c2_suit', x: 1100, y: 790, fa: L_, pose: 'snack' } ],
    depot: [
      { id: 'c2_boso', x: 1100, y: 230, fa: D_, pose: 'smoke' }, { id: 'c2_boso', x: 150, y: 420, fa: R_, pose: 'phone' },
      { id: 'c2_boso', x: 1120, y: 700, fa: L_, pose: 'music' }, { id: 'c2_boso', x: 170, y: 780, fa: R_, pose: 'snack' } ] }; /* GGD-319: the depot landmark is Masa's: Riders only (no Suits) */
  var WING = HPC.WING = { sentoU: 1, sentoK: 1 };
  /* the landmark rooms: the bath side's 3 patrols become posts 0-2 (+4 more); the bases keep their 2 patrols (0-1) and get posts 2-5 */
  (function () { if (typeof C2LM !== 'object') return;
    if (C2LM.sento) C2LM.sento.guards = P.sento.map(function (p) { return [p.id, p.x, p.y, 0]; });
    ['arcade', 'game', 'depot'].forEach(function (k) { var L = C2LM[k]; if (!L) return; var g0 = L.guards.slice(0, 2); P[k] = [null, null].concat(P[k]); L.guards = g0.concat(P[k].slice(2).map(function (p) { return [p.id, p.x, p.y, 0]; })); }); })();
  HPC.wingOwn = function (k) { return !!WING[k]; };
  HPC.count = function () { var o = {}; Object.keys(P).forEach(function (k) { o[k] = P[k].filter(Boolean).length; }); return o; };
  /* sight per pose (stealth's SK.V; interiors reach VK x further) */
  var V = HPC.V = { smoke: { a: 55, r: 120 }, phone: { a: 38, r: 92 }, snack: { a: 45, r: 104 }, music: { a: 50, r: 110 }, glance: { a: 80, r: 34 }, spot: 0.6, touch: 40 }, VK = HPC.VK = 1.5;
  function now() { return performance.now(); }
  function rk() { try { return c2Room(); } catch (e) { return null; } }
  function busyW() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.ambT || W.opnOn || W.c2v2Go); }
  function live(f) { return !!(f && f.s && f.s.el && f.s.el.isConnected && !f.gone && !f.downed && (W.dgF || []).indexOf(f) >= 0); }
  function rowOf(fa) { var c = Math.cos(fa), s = Math.sin(fa); return Math.abs(c) >= Math.abs(s) * 0.9 ? (c < 0 ? 1 : 2) : (s > 0 ? 0 : 3); }
  function seed(k) { var h = 2166136261; String(k).split('').forEach(function (c) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }); h ^= h >>> 13; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 16; return ((h >>> 0) % 10007) / 10007; } /* t854u: unsigned, so it is 0..1 (it could go negative) */
  function angDf(a, b) { var d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; }
  /* ---- sheets (as sk.js): the idle under another name so waddle never repaints a posed man; the street-act smoke row ---- */
  function idleSheet(s) { var id = String(s.src || '').replace(/_map$/, '').replace(/_cw$/, ''), a = id + '_skI';
    if (!IMG[a] && IMG[id + '_idle']) { IMG[a] = IMG[id + '_idle']; SHC[a] = SHC[id + '_idle'] || 4; try { if (typeof SHR !== 'undefined') SHR[a] = SHR[id + '_idle'] || 4; } catch (e) {} }
    return IMG[a] ? a : null; }
  function actSheet(id, s) { var k = id === 'c2_punk' ? 'c2x_act_' + String((s && s.ykv) || 'c2_punkY1').replace('c2_punk', 'punk') : id === 'c2_hustler' ? 'c2x_act_hustlerY' : 'c2x_act_' + ({ c2_boso: 'boso', c2_suit: 'suit' }[id] || 'x');
    if (!IMG[k]) return null; if (!SHC[k]) SHC[k] = 4; try { if (typeof SHR !== 'undefined' && !SHR[k]) SHR[k] = 5; } catch (e) {}
    if (!HPC.pre) HPC.pre = {}; if (!HPC.pre[k]) { var im = new Image(); im.decoding = 'async'; im.src = IMG[k]; HPC.pre[k] = im; } return k; }
  var SMF = [3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0, 1, 2, 3, 3, 3, 3, 3], SMMS = 340, PUFF_AT = 16, DRAG = [11, 14];
  function el(cls, parent, txt) { var e = document.createElement('i'); e.className = cls; if (txt) e.textContent = txt; e.setAttribute('aria-hidden', 'true'); parent.appendChild(e); return e; }
  function kids(s) { if (s && s.el) s.el.querySelectorAll('.skov').forEach(function (n) { n.remove(); }); }
  function hunch(s, dir, on1) { s.sq = !on1 ? '' : dir === 2 ? 'skewX(-5deg) scaleY(.975)' : dir === 1 ? 'skewX(5deg) scaleY(.975)' : 'scaleY(.965)'; try { place(s, 0); } catch (e) {} }
  function poseOn(f, look) { var s = f.s, p = f.skPost, pose = p.pose, dir = rowOf(look); if (!s || !s.el || !pose) return;
    s.el.style.transformOrigin = '50% 100%'; s.el.dataset.skp = pose; s.el.dataset.skd = dir; s.hpFa = null;
    var k0 = pose === 'smoke' && dir === 0 ? actSheet(f.id, s) : null; if (k0) { var k = k0; if (k) { celLoop(s, k, 0, { ms: SMMS, frames: SMF, restart: 1 }); s.loop.t0 = now() - seed(f.key) * SMF.length * SMMS; s.skPi = -1; }
      if (!s.el.querySelector('.skemb')) el('skov skemb', s.el); hunch(s, dir, 0); return; }
    var id = idleSheet(s); if (id) celLoop(s, id, dir, { ms: 330, restart: !s.loop || s.loop.sh !== id || s.loop.row !== dir });
    if (pose === 'smoke') { if (!s.el.querySelector('.skemb')) el('skov skemb on', s.el); hunch(s, dir, 0); }
    else if (pose === 'phone') { if (!s.el.querySelector('.skph')) { var ph = el('skov skph', s.el); el('', ph); el('skov skfg', s.el); } hunch(s, dir, 1); }
    else if (pose === 'snack') { if (!s.el.querySelector('.sksn')) { el('skov sksn', s.el); el('skov skbag', s.el); } hunch(s, dir, 1); }
    else if (pose === 'music') { if (!s.el.querySelector('.skeb')) { el('skov skeb l', s.el); el('skov skeb r', s.el); el('skov skwire', s.el); } hunch(s, dir, 0); }
    else hunch(s, dir, 0); }
  function poseOff(f, look) { var s = f.s; if (!s || !s.el) return; s.el.classList.add('skglance'); var id = idleSheet(s); if (id) celLoop(s, id, rowOf(look), { ms: 330, restart: 1 }); s.el.dataset.skd = rowOf(look); s.sq = ''; try { place(s, 0); } catch (e) {} }
  /* ---- the cone on the floor ---- */
  function sight(f) { var p = f.skPost, v = V[p.pose] || V.smoke, g = f.skG && f.skG.st > 0; return { a: (g ? V.glance.a : v.a) * PI / 180, r: (v.r + (g ? V.glance.r : 0)) * VK * (HPC.rMul ? HPC.rMul(f) : 1) /* GB: steam */, ad: g ? V.glance.a : v.a }; }
  function coneEl(f) { var c = f.skCone; if (c && c.isConnected) return c; var par = f.s.el.parentNode; if (!par) return null; c = f.skCone = document.createElement('i'); c.className = 'skcone'; c.setAttribute('aria-hidden', 'true'); par.insertBefore(c, f.s.el); return c; }
  function coneDraw(f) { var c = coneEl(f); if (!c) return; var g = f.skG && f.skG.st > 0, sg = sight(f), a = sg.ad, R = Math.round(sg.r);
    var st = f.skSpot ? 'sp' : f.skM > 0.15 ? 'ms' : g ? 'gl' : 'ok', key = st + a + ':' + R;
    if (c._k !== key) { c._k = key; var col = st === 'sp' ? 'rgba(255,64,40,.34)' : st === 'ms' ? 'rgba(255,170,60,.30)' : st === 'gl' ? 'rgba(255,236,170,.30)' : 'rgba(255,236,170,.22)';
      c.style.width = c.style.height = (2 * R) + 'px'; c.style.margin = (-R) + 'px 0 0 ' + (-R) + 'px';
      c.style.background = 'conic-gradient(from ' + (360 - a) + 'deg, ' + col + ' 0deg ' + (2 * a) + 'deg, transparent ' + (2 * a) + 'deg)'; c.dataset.st = st; }
    var x = Math.round(f.s.x), y = Math.round(f.s.y - 6), deg = Math.round((f.skLook * 180 / PI + 90) * 10) / 10;
    if (c._x !== x || c._y !== y) { c._x = x; c._y = y; c.style.left = x + 'px'; c.style.top = y + 'px'; }
    if (c._d !== deg) { var d0 = c._d == null ? deg : c._d; while (deg - d0 > 180) deg -= 360; while (deg - d0 < -180) deg += 360; c._d = deg; c.style.transform = 'rotate(' + deg + 'deg)'; } }
  HPC.coneDraw = coneDraw; HPC.sight = sight;
  /* ---- placing a man on his post ---- */
  function apply(f, p) { var s = f.s; f.skPost = p; f.hcPost = p; f.skLook = p.fa; f.skM = 0; f.skSpot = 0; f.skG = { st: 0, t: now() + 2500 + seed(f.key) * 5000 };
    s.x = p.x; s.y = p.y; f.hx = p.x; f.hy = p.y; f.tx0 = p.x; f.ty0 = p.y; f.tr = 0; f.fa = p.fa; f.face = p.fa; f.wp = null; f.route = 1; f.st = 'hcp'; f.grp = 'hcp_' + f.key; f.lv = HPC.lv();
    var rk0 = rk(); f.skRot = null; if (ROT.rooms[rk0] && P[rk0]) rotSet(f, rk0); try { place(s, 0); } catch (e) {} poseOn(f, f.skLook); if (HPC.posts.indexOf(f) < 0) HPC.posts.push(f); coneDraw(f); ev('world:hpc:post:' + f.key + ':' + p.pose); }
  HPC.apply = apply;
  function spawn(p, key) { var id = p.id, s = intSprite(id + '_map', SPH * (C2K[id] || 1.15), 'dgfoe'); s.el.classList.add('foe', 'c2foe'); s.el.dataset.cel = 1; s.x = p.x; s.y = p.y; place(s, 0);
    var f = { key: key, id: id, s: s, hx: p.x, hy: p.y, tx0: p.x, ty0: p.y, tr: 0, c2: 1, grp: 'hcp_' + key, crew: 'hcp_' + rk(), tx: null, ty: null, wait: 1, st: 'hcp', stun: 0, lv: HPC.lv() };
    W.dgF.push(f); return f; }
  /* landmark rooms: c2LmPop already made the men (lm_<k>_<i>); dress the ones with a post, give the patrols their own group too (no pairs) */
  if (typeof c2LmPop === 'function') { var lp0 = c2LmPop; c2LmPop = function (k) { var r = lp0.apply(this, arguments);
      try { var L = P[k]; (W.dgF || []).forEach(function (f) { if (f.crew !== 'lm_' + k) return; var i = +String(f.key).split('_').pop(); f.grp = 'hcp_' + f.key; f.lv = HPC.lv(); if (L && L[i]) apply(f, L[i]); }); } catch (e) { ev('world:hpc:err:lmpop:' + (e && e.message)); }
      return r; }; }
  /* the bathhouse wings: NQ's wingPop leaves the guards to us (inject patch, HPC.wingOwn) */
  var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments);
    try { HPC.posts = HPC.posts.filter(function (f) { if (live(f)) return true; if (f.skCone && f.skCone.parentNode) f.skCone.remove(); return false; }); var k = rk();
      /* t814u stuck men: a second c2Pop in the same room (repairs, re-syncs) used to leave the first set of foe sprites standing, outside W.dgF:
       * drawn, but never moving or fighting. Drop any interior foe sprite that no longer belongs to a live man. */
      if (k && k !== 'town') { var gone = 0; [].slice.call(document.querySelectorAll('.wsp.dgfoe')).forEach(function (e) { if (!(W.dgF || []).some(function (f) { return f.s && f.s.el === e; })) { e.remove(); gone++; } });
        [].slice.call(document.querySelectorAll('.skcone')).forEach(function (c) { if (!HPC.posts.some(function (f) { return f.skCone === c; })) c.remove(); });
        if (gone) { HPC.orphans = (HPC.orphans | 0) + gone; ev('world:hpc:orphan:' + k + ':' + gone); } } if (chN() === 2 && WING[k] && P[k]) { var S = c2S(); P[k].forEach(function (p) { if (S.f[p.key]) return; apply(spawn(p, p.key), p); }); ev('world:hpc:wing:' + k + ':' + HPC.posts.length); } } catch (e) { ev('world:hpc:err:pop:' + (e && e.message)); }
    return r; };
  /* sight decides, not touch: the posted man never wakes by himself (as sk.js) */
  var gp0 = gangPeace; gangPeace = function (f) { try { if (f && typeof f === 'object' && f.hcPost && !f.hcGo) return true; } catch (e) {} return gp0.apply(this, arguments); };
  var as0 = ambSide; ambSide = function (q) { try { if (q && q.hcPost && !q.skSpot && W.ryo && q.s) return inCone(q) ? 'front' : 'back'; } catch (e) {} return as0.apply(this, arguments); };
  if (typeof noticedPack === 'function') { var np0 = noticedPack; noticedPack = function (q) { var g = np0.apply(this, arguments); try { if (q && q.hcPost && g && g.length > 1) { var keep = g.filter(function (o) { return o === q || o.st === 'chase' || o.st === 'alert' || o.skSpot; }); g.forEach(function (o) { if (keep.indexOf(o) < 0 && o.s && o.s.el) o.s.el.style.visibility = ''; }); g = keep.length ? keep : [q]; } } catch (e) {} return g; }; }
  /* the wings count as safe rooms for the town; a posted man there can still be jumped */
  if (typeof ambCtxOk === 'function') { var ac0 = ambCtxOk; ambCtxOk = function (fq) { var D = W.inside && INT[W.inside.id]; if (fq && fq.hcPost && D && WING[D.c2] && !D.c2lm) { D.c2lm = 1; try { return ac0.apply(this, arguments); } finally { delete D.c2lm; } } return ac0.apply(this, arguments); }; }
  /* after a won post fight in the kitchen / corridor: NQ's own "clear" line once both keys are down */
  if (typeof dgAfter === 'function') { var da0 = dgAfter; dgAfter = function (win, st) { var r = da0.apply(this, arguments);
      try { var c = st && st.ctx, S = c2S(), N = root.FFF_NQ; if (win && c && c.hpcPost && N && N.wingWon) { var ks = c.dgks || [c.dgk];
          if (ks.some(function (k) { return /^nq_u_/.test(k); }) && S.f.nq_u_0 && S.f.nq_u_1) N.wingWon('nq_u');
          /* sun1 GGD-155: Kaneda (nq_k_1) and his Hustler (nq_k_0) are separate posts here. The corridor's won line is Kaneda's own
           * ("\u2026Boss carried this whole alley\u2026"); it used to wait for both keys, so beating the Hustler last put Kaneda's defeat line on
           * his minion. Ask for it right after Kaneda's own fight; NQ.wingWon plays it once and only once he is down. */
          if (ks.indexOf('nq_k_1') >= 0 && S.f.nq_k_1) N.wingWon('nq_k'); } } catch (e) {}
      return r; }; }
  /* ---- sight ---- */
  function inCone(f) { var r = W.ryo, s = f.s; if (!r || !s) return false; return Math.abs(angDf(Math.atan2(r.y - s.y, r.x - s.x), f.skLook)) <= sight(f).a; }
  HPC.inCone = inCone;
  function bub(f, t) { try { bubbleOn(f.s, t); } catch (e) {} }
  function spot(f, why) { if (f.skSpot) return; f.skSpot = 1; f.skGoT = now() + 420; HPC.spots++; var r = W.ryo; f.skLook = Math.atan2(r.y - f.s.y, r.x - f.s.x);
    /* PR #51 review: snapshot the linked posted guards now; a chasing / alerted buddy can relax back to hcp during the 420 ms skGoT wait and would otherwise drop out of the pack */
    try { var rmS = rk(), matesS = HPC.posts.filter(function (o) { return o === f || (live(o) && (!o.hcRoom || o.hcRoom === rmS)); }); f.skPack = (typeof noticedPack === 'function' ? noticedPack(f, matesS) : [f]).filter(function (o) { return o === f || live(o); }); if (f.skPack.indexOf(f) < 0) f.skPack.unshift(f); } catch (eS) { f.skPack = [f]; }
    kids(f.s); try { celLoopOff(f.s); } catch (e) {} f.s.sq = ''; f.s.el.classList.remove('skglance'); f.fa = f.skLook; f.face = f.skLook; try { waddle(f.s, 0, f.skLook); } catch (e) {}
    bub(f, '!'); coneDraw(f); ev('world:hpc:spot:' + f.key + ':' + (why || 'sight')); }
  HPC.spot = spot;
  function goFront(f) { if (busyW() || !live(f)) return; f.skGoT = 0; var I = W.inside; f.hcGo = 1;
    try { W.dgFight = f; W.path = []; if (W.ryo) W.ryo.v = 0;
      /* GG-269 #5 (PR #51 review): a spotted posted guard starts the fight with every posted guard in this room that noticed Ryo (chasing / alerted / spotted), via noticedPack, so 2+ linked guards fight together (cap 3) */
      var grp = [f]; try { var rmH = rk(), mates = HPC.posts.filter(function (o) { return o === f || (live(o) && (!o.hcRoom || o.hcRoom === rmH)); }); if (typeof noticedPack === 'function') grp = noticedPack(f, mates).filter(function (o) { return o === f || live(o); }); if (grp.indexOf(f) < 0) grp.unshift(f);
        /* PR #51 review: merge the pack snapshotted at spot time (still-live, same-room posted guards), deduped, f first, cap 3 */
        if (f.skPack && f.skPack.length) { var rmK = rk(); f.skPack.forEach(function (o) { if (o && o !== f && grp.indexOf(o) < 0 && live(o) && (!o.hcRoom || o.hcRoom === rmK)) grp.push(o); }); }
        grp = [f].concat(grp.filter(function (o) { return o !== f; })); if (grp.length > 3) grp = grp.slice(0, 3); } catch (eP) { grp = [f]; }
      f.skPack = null;
      try { W.fLv = grpLv(grp); } catch (e) {}
      grp.forEach(function (q) { if (q !== f && q.s && q.s.el) q.s.el.style.visibility = 'hidden'; });
      fight(grp.map(function (q) { return q.id; }), false, { dg: 'c2', dgk: f.key, dgks: grp.map(function (q) { return q.key; }), dgm: I && I.id, c2pos: grp.map(function (q) { return [q.id, q.s.x, q.s.y]; }), hpcPost: 1 }); ev('world:hpc:fight:front:' + f.key + ':' + grp.length); }
    catch (e) { W.dgFight = null; f.skGoT = now() + 400; ev('world:hpc:err:go:' + (e && e.message)); } f.hcGo = 0; }
  function backHit(f) { if (busyW()) return; if (typeof ambCtxOk === 'function' && !ambCtxOk(f)) return; HPC.backs++; ev('world:hpc:back:' + f.key); W.path = []; try { ambStrike(f, 'tap', 'back'); } catch (e) { ev('world:hpc:err:back:' + (e && e.message)); } }
  HPC.goFront = goFront; HPC.backHit = backHit;
  /* the glance: every few seconds he looks round (pose pauses, cone widens and swings) */
  function glance(f, t) { var G = f.skG, p = f.skPost; if (f.skSpot) return;
    if (G.st === 0) { if (t < G.t) return; G.st = 1; HPC.glances = (HPC.glances | 0) + 1; G.sg = seed(f.key + G.n) > 0.5 ? 1 : -1; G.n = (G.n | 0) + 1; G.t = t + 1000; f.skLook = p.fa + G.sg * 0.95; poseOff(f, f.skLook); ev('world:hpc:glance:' + f.key); return; }
    if (G.st === 1 && t >= G.t) { G.st = 2; G.t = t + 1000; f.skLook = p.fa - G.sg * 0.95; poseOff(f, f.skLook); return; }
    if (G.st === 2 && t >= G.t) { G.st = 0; G.t = t + 5200 + seed(f.key + 'g' + G.n) * 4200; f.skLook = p.fa; f.s.el.classList.remove('skglance'); poseOn(f, p.fa); } }
  /* the little lives of the four poses (10 Hz, on screen only) */
  function oneShot(s, cls, txt, ms) { var e = el('skov ' + cls, s.el, txt); setTimeout(function () { if (e.parentNode) e.remove(); }, ms || 1700); return e; }
  function smokeTick(s, t) { var L = s.loop, em = s.el.querySelector('.skemb'); if (!em) return;
    if (!L || !/^c2x_act_/.test(L.sh)) { /* no smoke sheet for this facing: the ember glows on a slow breath, a puff every ~6 s */ var ph = Math.floor((t + seed(s.src || '') * 6000) / 6000), hot2 = ((t + seed(s.src || '') * 6000) % 6000) < 900; if (em._h !== hot2) { em._h = hot2; em.classList.toggle('on', hot2); } if (hot2 && s.skPh !== ph) { s.skPh = ph; oneShot(s, 'skpuff', '', 1800); } return; }
    var i = Math.floor((t - L.t0) / L.ms) % L.frames.length, hot = i >= DRAG[0] && i <= DRAG[1];
    if (em._h !== hot) { em._h = hot; em.classList.toggle('on', hot); }
    if (s.skPi !== i) { if (i === PUFF_AT) { oneShot(s, 'skpuff', '', 1800); ev('world:hpc:puff'); } s.skPi = i; } }
  function poseTick(f, t) { var s = f.s, p = f.skPost; if (!s.el || s.el.classList.contains('skglance') || f.skSpot) return;
    if (p.pose === 'smoke') smokeTick(s, t);
    else if (p.pose === 'phone') { if (!f.skN || t >= f.skN) { f.skN = t + 900 + seed(f.key + t) * 900; var b = s.el.querySelector('.skph > i'); if (b) b.classList.toggle('sc'); } }
    else if (p.pose === 'snack') { var sn = s.el.querySelector('.sksn'); if (!sn) return; if (!f.skN) { f.skN = t + 1500 + seed(f.key) * 2000; f.skB = 0; f.skU = 0; }
      if (t >= f.skN) { if (!f.skU) { f.skU = 1; sn.classList.add('up'); f.skN = t + 900; } else { f.skU = 0; sn.classList.remove('up'); f.skB = (f.skB + 1) % 5; sn.dataset.b = f.skB; f.skN = t + (f.skB === 0 ? 5200 : 3400 + seed(f.key + f.skB) * 1800); } } }
    else if (p.pose === 'music') { var beat = 470, ph = Math.floor((t + seed(f.key) * 999) / beat), dn = ((t + seed(f.key) * 999) % beat) < 150; if (f.skDn !== dn) { f.skDn = dn; s.sq = dn ? 'translateY(1.5px) scaleY(.985)' : ''; try { place(s, 0); } catch (e) {} }
      if (dn && ph % 7 === 0 && f.skNp !== ph) { f.skNp = ph; oneShot(s, 'sknote', '\u266a', 1500); } } }
  /* ---- t854u (Erik): Kaneda's base turns. In the bathhouse rooms each posted man stays planted and turns on a timed cycle:
   * up, one side, down, the other side (order and holds 2.5-3.5 s per man, seeded), staggered round the room so their backs open at
   * different moments. Replaces the random glance there. Timer on the 10 Hz post tick (c2Frame); it only counts while the world runs. ---- */
  var ROT = HPC.ROT = { rooms: { sento: 1, sentoU: 1, sentoK: 1 }, hold: [2.5, 3.5], turn: 0.32 };
  function rotOn(f) { return !!(f && f.skRot); }
  function rotSet(f, k) { var L = (P[k] || []).filter(Boolean), i = L.indexOf(f.skPost), n = Math.max(1, L.length); if (i < 0) i = 0;
    var cw = seed(f.key + 'cw') > 0.5, side = cw ? [R_, L_] : [L_, R_], dirs = [U_, side[0], D_, side[1]];
    var holds = dirs.map(function (d, j) { return Math.round((ROT.hold[0] + seed(f.key + 'h' + j) * (ROT.hold[1] - ROT.hold[0])) * 10) / 10; }), T = holds.reduce(function (a, b) { return a + b; }, 0);
    var off = ((i / n) * T + seed(f.key + 'ph') * 0.6) % T, j = 0; while (off >= holds[j]) { off -= holds[j]; j = (j + 1) % 4; }
    f.skRot = { dirs: dirs, holds: holds, i: j, left: holds[j] - off, n: 0, T: T, cw: cw }; f.skLook = dirs[j]; f.fa = f.face = dirs[j]; f.skTurnT = 0; }
  HPC.rotSet = rotSet;
  function rotTick(f, step, t) { var R = f.skRot; if (!R || f.skSpot) return; R.left -= step; if (R.left > 0) return;
    R.i = (R.i + 1) % 4; R.left += R.holds[R.i]; R.n++; HPC.turns = (HPC.turns | 0) + 1; var a = R.dirs[R.i];
    f.skLook = a; f.fa = f.face = a; f.skTurnT = t + ROT.turn * 1000; kids(f.s); poseOn(f, a); ev('world:hpc:turn:' + f.key + ':' + rowOf(a)); }
  HPC.rotTick = rotTick;
  /* ---- the tick: rides c2Frame, 10 Hz, only while a room with posts is open ---- */
  var acc = 0, wasF = 0, calmT = 0;
  var lastT = 0; function tick(dt) { var tn = now(); if (!(dt > 0) || dt > 0.25) dt = lastT ? Math.min(0.25, (tn - lastT) / 1000) : 0; lastT = tn; acc += dt; if (acc < 0.1) return; /* own clock: some outer c2Frame wrappers call through without dt */ var step = Math.min(acc, 0.5); acc = 0;
    if (!HPC.posts.length) return; var t = now(), r = W.ryo, fz = busyW();
    if (wasF && !W.dgFight) calmT = t + 2500; wasF = !!W.dgFight;
    HPC.posts = HPC.posts.filter(function (f) { if (live(f)) return true; if (f.skCone && f.skCone.parentNode) f.skCone.remove(); return false; });
    HPC.posts.forEach(function (f) {
      /* GGD-388: a posted man belongs to the room he stands in. If Ryo has left it, drop any spot or fight he had queued (he used to pull Ryo into a fight in the next room) */
      var rmNow = rk(); if (!f.hcRoom) f.hcRoom = rmNow; if (f.hcRoom !== rmNow) { if (f.skSpot || f.skGoT) { f.skSpot = 0; f.skGoT = 0; f.skM = 0; f.skQ = 0; f.skPack = null; ev('world:hpc:cancel:' + f.key + ':' + f.hcRoom + '>' + rmNow); } return; }
      var vis = typeof visible !== 'function' || visible(f.s.x, f.s.y, 160);
      if (!fz) { if (f.skRot) rotTick(f, step, t); else glance(f, t); }
      if (vis) { poseTick(f, t); coneDraw(f); }
      if (f.skSpot) { if (f.skGoT && t >= f.skGoT) goFront(f); return; }
      if (fz || t < calmT || !r || W.cool > 0) { f.skM = Math.max(0, f.skM - step); return; }
      var d = Math.hypot(r.x - f.s.x, r.y - f.s.y), seen = inCone(f) && !(f.skTurnT > t), sg = sight(f), clear = d < sg.r && (typeof losClear !== 'function' || losClear(f.s.x, f.s.y, r.x, r.y, okAt));
      if (d < V.touch) { if (inCone(f)) spot(f, 'touch'); else backHit(f); return; }
      if (seen && clear && !W.hid) { f.skM += step * (d < sg.r * 0.55 ? 1.8 : 1); if (f.skM > 0.2 && !f.skQ) { f.skQ = 1; bub(f, '?'); ev('world:hpc:notice:' + f.key); } if (f.skM >= V.spot) spot(f); }
      else { f.skM = Math.max(0, f.skM - step * 0.7); if (!f.skM) f.skQ = 0; } }); }
  HPC.tick = tick;
  var cf0 = c2Frame; c2Frame = function (dt) { var r = cf0.apply(this, arguments); try { tick(dt); } catch (e) { if (!HPC.terr) { HPC.terr = 1; ev('world:hpc:err:tick:' + (e && e.message)); } } return r; };
  /* ---- art (sk.js's, same classes): cone, ember + puff, phone + glow, onigiri + konbini bag, earbuds + note. Drawn here, no files. ---- */
  try { if (!document.getElementById('skcss')) { var css = document.createElement('style'); css.id = 'skcss'; css.textContent = [
    '.skcone{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;z-index:60;transition:transform .32s ease-out;will-change:transform;contain:strict;-webkit-mask-image:radial-gradient(closest-side,#000 35%,rgba(0,0,0,.55) 70%,transparent 100%);mask-image:radial-gradient(closest-side,#000 35%,rgba(0,0,0,.55) 70%,transparent 100%)}',
    '.skov{position:absolute;pointer-events:none;display:block}',
    '.skemb{left:54%;top:19%;width:4px;height:4px;margin:-2px;border-radius:50%;background:#ff8a3c;opacity:.35;transition:opacity .25s,box-shadow .25s}',
    '.skemb.on{opacity:1;box-shadow:0 0 4px 2px rgba(255,140,60,.75)}',
    '.skpuff{left:50%;top:16%;width:13px;height:10px;margin:-5px 0 0 -6px;border-radius:50%;background:rgba(232,232,238,.85);filter:blur(.8px);animation:skpuff 1.7s ease-out forwards}',
    '.skpuff:after{content:"";position:absolute;left:5px;top:-5px;width:8px;height:7px;border-radius:50%;background:rgba(225,225,232,.6)}',
    '@keyframes skpuff{0%{transform:translate(0,0) scale(.4);opacity:0}15%{opacity:.85}100%{transform:translate(9px,-26px) scale(2.1);opacity:0}}',
    '.skph{left:44%;top:40%;width:7px;height:11px;margin:0;background:#15151c;border:1px solid #050508;border-radius:2px;box-shadow:0 0 6px 2px rgba(110,180,255,.45);transition:transform .3s}',
    '.skph>i{position:absolute;left:1px;top:1px;right:1px;bottom:2px;display:block;background:linear-gradient(#bfe0ff 0 2px,#6fa8dc 2px 4px,#bfe0ff 4px 5px,#6fa8dc 5px);background-size:100% 6px;transition:background-position .35s}',
    '.skph>i.sc{background-position:0 -3px}',
    '.skfg{left:30%;top:4%;width:40%;height:24%;border-radius:50%;background:radial-gradient(closest-side,rgba(150,205,255,.55),transparent);mix-blend-mode:screen}',
    '.wsp[data-skd="2"] .skph{left:62%;top:39%}.wsp[data-skd="2"] .skfg{left:44%}',
    '.wsp[data-skd="1"] .skph{left:24%;top:39%}.wsp[data-skd="1"] .skfg{left:16%}',
    '.wsp[data-skd="3"] .skph{opacity:0}.wsp[data-skd="3"] .skfg{top:10%;opacity:.7}',
    '.skglance .skph{transform:translateY(7px) rotate(-20deg);box-shadow:0 0 3px 1px rgba(110,180,255,.25)}.skglance .skfg,.skglance .skemb{opacity:0}',
    '.sksn{left:47%;top:41%;width:9px;height:9px;margin-left:-4px;background:linear-gradient(#fbfbf4 0 58%,#1b2a1e 58%);clip-path:polygon(50% 0,100% 100%,0 100%);transition:transform .45s ease-in-out}',
    '.sksn.up{transform:translate(1px,-17px)}',
    '.sksn[data-b="1"]{clip-path:polygon(50% 0,64% 26%,52% 36%,72% 44%,100% 100%,0 100%)}',
    '.sksn[data-b="2"]{clip-path:polygon(30% 40%,46% 30%,58% 46%,80% 56%,100% 100%,0 100%,18% 64%)}',
    '.sksn[data-b="3"]{clip-path:polygon(10% 74%,30% 62%,48% 72%,70% 66%,100% 100%,0 100%)}',
    '.sksn[data-b="4"]{opacity:0}',
    '.wsp[data-skd="2"] .sksn{left:62%}.wsp[data-skd="1"] .sksn{left:30%}.wsp[data-skd="3"] .sksn{opacity:0}',
    '.skglance .sksn{transform:translateY(6px)}',
    '.skbag{left:60%;bottom:1%;width:11px;height:10px;background:linear-gradient(#f2f2ee 0 62%,#3a7bd5 62% 74%,#f2f2ee 74%);border-radius:2px 2px 3px 3px;box-shadow:0 1px 0 rgba(0,0,0,.35)}',
    '.skbag:before{content:"";position:absolute;left:2px;top:-4px;width:5px;height:5px;border:1.5px solid #e6e6e0;border-bottom:0;border-radius:4px 4px 0 0}',
    '.wsp[data-skd="1"] .skbag{left:26%}',
    '.skeb{top:15%;width:3px;height:4px;border-radius:2px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.45)}',
    '.skeb.l{left:37%}.skeb.r{left:61%}',
    '.wsp[data-skd="2"] .skeb.l{left:44%}.wsp[data-skd="2"] .skeb.r{opacity:0}.wsp[data-skd="1"] .skeb.l{opacity:0}.wsp[data-skd="1"] .skeb.r{left:53%}',
    '.wsp[data-skd="3"] .skeb.l{left:35%}.wsp[data-skd="3"] .skeb.r{left:62%}',
    '.skwire{left:49%;top:18%;width:1px;height:20%;background:rgba(255,255,255,.7)}.wsp[data-skd="3"] .skwire{opacity:0}',
    '.sknote{left:66%;top:6%;font:700 11px/1 system-ui,sans-serif;color:#f6f1e4;text-shadow:0 1px 1px #000;animation:sknote 1.5s ease-out forwards}',
    '@keyframes sknote{0%{transform:translate(0,4px);opacity:0}20%{opacity:1}100%{transform:translate(6px,-16px);opacity:0}}',
    '@media (prefers-reduced-motion:reduce){.skpuff,.sknote{animation-duration:.01s}.skcone{transition:none}}'
  ].join(''); document.head.appendChild(css); } } catch (eC) {}
  ev('world:hpc:ready');
  } catch (e) { try { ev('world:hpc:err:init:' + (e && e.message)); } catch (e1) {} }
})(window);
/* @@FFF_HPC_END */
/* C2BG_END */
