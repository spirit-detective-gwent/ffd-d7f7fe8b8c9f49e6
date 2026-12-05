/* masa-depot (next update) FFF_MDEP_ART: Masa's depot repainted to the bathhouse bar. 13 rooms at 1600x1125, painted once per
 * entry into the cached S2P5 room canvas (no run-time loop). Every prop is data: the same list paints the room, builds its collision
 * boxes (floor footprint) and places its interactables, so art and walls can never drift apart. Top-down 3/4: a prop has a floor
 * footprint [x, y, w, d] and a height H; its top face is lifted by H and its front face drops to the floor. */
(function (root) {
  if (root.FFF_MDEP_ART) return;
  var RW = 1600, RH = 1125, WALL = 340, SOUTH = 1062, INK = '#1d1a1c';
  /* ---------- small helpers ---------- */
  function rng(s) { s = (s | 0) || 1; return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
  var NZ = null;
  function noise() { if (NZ) return NZ; var c = document.createElement('canvas'); c.width = c.height = 192; var g = c.getContext('2d'), d = g.createImageData(192, 192), r = rng(77), i, v;
    for (i = 0; i < d.data.length; i += 4) { v = r() < 0.5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.floor(r() * 26); }
    g.putImageData(d, 0, 0); NZ = c; return c; }
  function grain(g, x, y, w, h, a) { g.save(); g.globalAlpha = a == null ? 1 : a; g.fillStyle = g.createPattern(noise(), 'repeat'); g.fillRect(x, y, w, h); g.restore(); }
  function sh(c, k) { /* shade a #rrggbb or rgb() by k (-1..1) */ var r, gg, b, m = /^rgb\((\d+),(\d+),(\d+)\)/.exec(String(c).replace(/\s/g, ''));
    if (m) { r = +m[1]; gg = +m[2]; b = +m[3]; } else { var n = parseInt(c.slice(1), 16); r = n >> 16; gg = (n >> 8) & 255; b = n & 255; }
    function f(v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }
    return 'rgb(' + f(r) + ',' + f(gg) + ',' + f(b) + ')'; }
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function line(g, x0, y0, x1, y1, c, lw) { g.strokeStyle = c; g.lineWidth = lw || 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  var NOSOFT = 0;
  function soft(g, x, y, w, h, a) { /* soft contact shadow under a footprint */ if (NOSOFT) return; var gr = g.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.2, x + w / 2, y + h / 2, Math.max(w, h) * 0.72);
    gr.addColorStop(0, 'rgba(8,6,10,' + (a || 0.42) + ')'); gr.addColorStop(1, 'rgba(8,6,10,0)'); g.fillStyle = gr; g.fillRect(x - w * 0.3, y - h * 0.2, w * 1.6, h * 1.5); }
  function pool(g, x, y, r, col, a) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(0.55, 'rgba(' + col + ',' + a * 0.35 + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  function dark(g, x, y, r, a) { var gr = g.createRadialGradient(x, y, r * 0.3, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(6,5,12,' + a + ')'); g.fillStyle = gr; g.fillRect(0, 0, RW, RH); }
  function jp(g, t, x, y, sz, col, wt) { g.save(); g.font = (wt || 800) + ' ' + sz + 'px "Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); g.restore(); }
  function sign(g, x, y, w, h, bg, t, col, sz) { soft(g, x, y + 4, w, h, 0.3); rr(g, x, y, w, h, 4); g.fillStyle = bg; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); grain(g, x, y, w, h, 0.6); jp(g, t, x + w / 2, y + h / 2 + 1, sz || h * 0.55, col || '#fff'); }
  /* ---------- surfaces ---------- */
  function concrete(g, x, y, w, h, base, seed) { var r = rng(seed || 3), i, cx, cy;
    rect(g, x, y, w, h, base); var lg = g.createLinearGradient(0, y, 0, y + h); lg.addColorStop(0, 'rgba(0,0,0,.18)'); lg.addColorStop(0.25, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = lg; g.fillRect(x, y, w, h);
    for (i = 0; i < 260; i++) { cx = x + r() * w; cy = y + r() * h; g.fillStyle = 'rgba(' + (r() < 0.5 ? '0,0,0' : '255,255,255') + ',' + (0.02 + r() * 0.05) + ')'; g.beginPath(); g.ellipse(cx, cy, 6 + r() * 40, 3 + r() * 16, r() * 3, 0, 7); g.fill(); }
    grain(g, x, y, w, h, 1); grain(g, x + 7, y + 3, w - 7, h - 3, 0.7);
    g.strokeStyle = 'rgba(10,8,12,.35)'; g.lineWidth = 2; for (cx = x + 200; cx < x + w; cx += 200) { g.beginPath(); g.moveTo(cx, y); g.lineTo(cx + (r() - 0.5) * 4, y + h); g.stroke(); }
    for (cy = y + 190; cy < y + h; cy += 190) { g.beginPath(); g.moveTo(x, cy); g.lineTo(x + w, cy + (r() - 0.5) * 4); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.06)'; for (cx = x + 202; cx < x + w; cx += 200) line(g, cx, y, cx, y + h, 'rgba(255,255,255,.05)', 1);
    for (i = 0; i < 7; i++) crack(g, x + 40 + r() * (w - 80), y + 30 + r() * (h - 60), 30 + r() * 70, r);
  }
  function crack(g, x, y, L, r) { g.strokeStyle = 'rgba(12,10,14,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); var a = r() * 6.28, i;
    for (i = 0; i < 6; i++) { a += (r() - 0.5) * 1.2; x += Math.cos(a) * L / 6; y += Math.sin(a) * L / 6; g.lineTo(x, y); } g.stroke(); }
  function oil(g, x, y, s, r) { var i; for (i = 0; i < 4; i++) { var gr = g.createRadialGradient(x, y, 0, x, y, s * (0.5 + r() * 0.6)); gr.addColorStop(0, 'rgba(14,12,18,.32)'); gr.addColorStop(1, 'rgba(14,12,18,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x + (r() - 0.5) * s, y + (r() - 0.5) * s * 0.5, s * (0.6 + r() * 0.6), s * (0.3 + r() * 0.3), r() * 3, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(120,90,200,.05)'; g.beginPath(); g.ellipse(x, y, s * 0.4, s * 0.18, 0.3, 0, 7); g.fill(); }
  function tire(g, x0, y0, x1, y1, c) { g.save(); g.strokeStyle = 'rgba(10,8,12,.14)'; g.lineWidth = 16; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(c[0], c[1], x1, y1); g.stroke();
    g.beginPath(); g.moveTo(x0 + 46, y0); g.quadraticCurveTo(c[0] + 46, c[1], x1 + 46, y1); g.stroke(); g.restore(); }
  function lane(g, pts, col, w, r) { /* worn painted floor line */ var i; g.save(); g.lineCap = 'butt'; for (i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], n = Math.max(1, Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 26)), j;
      for (j = 0; j < n; j++) { var t0 = j / n, t1 = (j + 0.86) / n; g.strokeStyle = col; g.globalAlpha = 0.45 + r() * 0.4; g.lineWidth = w;
        g.beginPath(); g.moveTo(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0); g.lineTo(a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1); g.stroke(); } } g.restore(); }
  function hatch(g, x, y, w, h, r) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); rect(g, x, y, w, h, '#e0b02a'); g.fillStyle = '#1e1c1e';
    for (var i = -h; i < w + h; i += 34) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + 17, y + h); g.lineTo(x + i + 17 + h, y); g.lineTo(x + i + h, y); g.closePath(); g.fill(); }
    grain(g, x, y, w, h, 1); for (i = 0; i < w * h / 900; i++) { g.fillStyle = 'rgba(70,68,72,' + (0.3 + r() * 0.4) + ')'; g.fillRect(x + r() * w, y + r() * h, 3 + r() * 10, 2 + r() * 5); } g.restore(); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, y, w, h); }
  function corrugated(g, x, y, w, h, col, r) { rect(g, x, y, w, h, col); for (var i = x; i < x + w; i += 22) { var gr = g.createLinearGradient(i, 0, i + 22, 0); gr.addColorStop(0, sh(col, -0.25)); gr.addColorStop(0.45, sh(col, 0.12)); gr.addColorStop(1, sh(col, -0.3));
      g.fillStyle = gr; g.fillRect(i, y, 22, h); }
    for (i = 0; i < w / 70; i++) { var rx = x + r() * w, rl = 30 + r() * h * 0.6, gr2 = g.createLinearGradient(0, y, 0, y + rl); gr2.addColorStop(0, 'rgba(120,60,24,.4)'); gr2.addColorStop(1, 'rgba(120,60,24,0)'); g.fillStyle = gr2; g.fillRect(rx, y + r() * 40, 4 + r() * 8, rl); }
    grain(g, x, y, w, h, 1); }
  function blockWall(g, x, y, w, h, col, band, r) { rect(g, x, y, w, h, col); if (band) rect(g, x, y + h * 0.58, w, h * 0.42, band); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2;
    for (var yy = y + 34, row = 0; yy < y + h; yy += 34, row++) { line(g, x, yy, x + w, yy, 'rgba(0,0,0,.16)', 2); for (var xx = x + (row % 2) * 40; xx < x + w; xx += 80) line(g, xx, yy - 34, xx, yy, 'rgba(0,0,0,.13)', 2); }
    if (band) line(g, x, y + h * 0.58, x + w, y + h * 0.58, 'rgba(255,255,255,.18)', 3);
    for (var i = 0; i < w / 50; i++) { g.fillStyle = 'rgba(30,24,20,' + (0.05 + r() * 0.1) + ')'; g.fillRect(x + r() * w, y + h * (0.5 + r() * 0.5), 3 + r() * 6, 20 + r() * 60); } grain(g, x, y, w, h, 1); }
  function brick(g, x, y, w, h, r) { rect(g, x, y, w, h, '#6d3a2c'); for (var yy = y, row = 0; yy < y + h; yy += 22, row++) for (var xx = x - (row % 2) * 30; xx < x + w; xx += 60) {
      g.fillStyle = sh(['#8a4a36', '#7a3f2f', '#93533c', '#6f3a2b'][Math.floor(r() * 4)], (r() - 0.5) * 0.2); g.fillRect(xx + 2, yy + 2, 56, 18); }
    grain(g, x, y, w, h, 1); var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,.05)'); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  function sideWall(g, x, y, w, h, col) { var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, sh(col, -0.35)); gr.addColorStop(1, sh(col, -0.1)); g.fillStyle = gr; g.fillRect(x, y, w, h); grain(g, x, y, w, h, 1);
    line(g, x < RW / 2 ? x + w : x, y, x < RW / 2 ? x + w : x, y + h, 'rgba(255,255,255,.12)', 3); }
  function baseboard(g, x, y, w, col) { rect(g, x, y - 26, w, 26, col || '#3a3a40'); line(g, x, y - 26, x + w, y - 26, 'rgba(255,255,255,.14)', 2); var gr = g.createLinearGradient(0, y, 0, y + 40); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, w, 40); }
  /* ---------- the shell every room shares: north wall face, side walls, south lip with the exit gap ---------- */
  function shell(g, o) { var r = rng(o.seed || 9);
    concrete(g, 0, WALL - 10, RW, RH - WALL + 10, o.floor || '#6c6a6e', o.seed);
    if (o.wall === 'corr') corrugated(g, 0, 0, RW, WALL, o.wallCol || '#5d6a74', r); else if (o.wall === 'brick') brick(g, 0, 0, RW, WALL, r); else if (o.wall === 'frost') { blockWall(g, 0, 0, RW, WALL, '#b9cad6', '#9fb3c2', r); } else blockWall(g, 0, 0, RW, WALL, o.wallCol || '#8b8a84', o.band || '#5f6b63', r);
    baseboard(g, 0, WALL, RW, o.kick);
    sideWall(g, 0, WALL - 20, 112, RH - WALL + 20, o.side || '#4a4a52'); sideWall(g, RW - 112, WALL - 20, 112, RH - WALL + 20, o.side || '#4a4a52');
    var sg = g.createLinearGradient(0, SOUTH, 0, RH); sg.addColorStop(0, '#2c2b33'); sg.addColorStop(1, '#16151b'); g.fillStyle = sg; g.fillRect(0, SOUTH, 725, RH - SOUTH); g.fillRect(875, SOUTH, RW - 875, RH - SOUTH);
    line(g, 0, SOUTH, 725, SOUTH, 'rgba(255,255,255,.12)', 3); line(g, 875, SOUTH, RW, SOUTH, 'rgba(255,255,255,.12)', 3);
    rect(g, 725, SOUTH, 150, RH - SOUTH, sh(o.floor || '#6c6a6e', -0.25)); hatch(g, 735, SOUTH + 6, 130, 12, r); /* the way out */
    return r; }
  function vign(g, a) { dark(g, RW / 2, RH * 0.55, RW * 0.72, a == null ? 0.55 : a); }
  /* ---------- doors ---------- */
  function doorN(g, x, lab, kind) { /* a north-wall door at doorSpot x (x..x+112) */ var y0 = 120, w = 112, h = WALL - y0;
    rect(g, x - 10, y0 - 12, w + 20, h + 12, '#2a2a30'); if (kind === 'strip') { rect(g, x, y0, w, h, '#1a2230'); for (var i = 0; i < 7; i++) { g.fillStyle = 'rgba(190,220,235,' + (0.28 + (i % 2) * 0.1) + ')'; g.fillRect(x + 2 + i * 16, y0, 14, h); } }
    else if (kind === 'roll') { for (var j = 0; j < h; j += 9) { rect(g, x, y0 + j, w, 8, j % 18 ? '#7b8088' : '#6a6f77'); } }
    else { var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#5b5550'); gr.addColorStop(1, '#4a4440'); g.fillStyle = gr; g.fillRect(x + 4, y0 + 2, w - 8, h - 2); rect(g, x + 18, y0 + 26, w - 36, 54, '#9db2bd'); line(g, x + 18, y0 + 53, x + w - 18, y0 + 53, '#59636a', 3); g.fillStyle = '#c9b06a'; g.beginPath(); g.arc(x + w - 20, y0 + h * 0.58, 6, 0, 7); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 10, y0 - 12, w + 20, h + 12); grain(g, x - 10, y0 - 12, w + 20, h + 12, 0.8);
    rect(g, x - 6, WALL - 4, w + 12, 14, '#3b3b42'); if (lab) sign(g, x + w / 2 - 44, y0 - 46, 88, 30, '#22303a', lab, '#e9eef0', 17);
    pool(g, x + w / 2, WALL + 40, 120, '255,214,150', 0.13); }
  function doorSide(g, side, y0, y1, lab, kind) { var x = side === 'w' ? 0 : RW - 112, w = 112; rect(g, x, y0, w, y1 - y0, '#191920');
    if (kind === 'strip') for (var i = y0; i < y1; i += 18) { g.fillStyle = 'rgba(190,220,235,.3)'; g.fillRect(x + (side === 'w' ? 70 : 0), i, 42, 15); }
    var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(side === 'w' ? 1 : 0, 'rgba(255,210,150,.16)'); gr.addColorStop(side === 'w' ? 0 : 1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y0, w, y1 - y0);
    rect(g, x, y0 - 10, w, 10, '#2a2a30'); rect(g, x, y1, w, 10, '#2a2a30'); hatch(g, side === 'w' ? x + w - 14 : x, y0, 14, y1 - y0, rng(y0));
    if (lab) sign(g, side === 'w' ? x + 120 : x - 98, y0 - 42, 90, 30, '#22303a', lab, '#e9eef0', 16); }
  /* ---------- props (every one returns nothing; footprint [x,y,w,d], height H) ---------- */
  function box3(g, x, y, w, d, H, top, front, o) { o = o || {}; soft(g, x, y + d * 0.2, w, d, o.sa); g.fillStyle = front; g.fillRect(x, y + d - H, w, H); g.fillStyle = top; g.fillRect(x, y - H, w, d);
    var gr = g.createLinearGradient(0, y + d - H, 0, y + d); gr.addColorStop(0, 'rgba(0,0,0,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = gr; g.fillRect(x, y + d - H, w, H);
    line(g, x + 2, y - H + 2, x + w - 2, y - H + 2, 'rgba(255,255,255,.22)', 2); if (!o.noGrain) grain(g, x, y - H, w, d + H, 1);
    g.strokeStyle = INK; g.lineWidth = o.lw || 3; g.strokeRect(x, y - H, w, d + H); line(g, x, y + d - H, x + w, y + d - H, INK, 2); }
  function pallet(g, x, y, w, d, r) { soft(g, x, y, w, d, 0.35); for (var i = 0; i < 5; i++) { var px = x + i * (w - 18) / 4; rect(g, px, y - 10, 18, d, sh('#a07a4c', (r() - 0.5) * 0.25)); line(g, px + 3, y - 6, px + 3, y + d - 14, 'rgba(60,40,20,.35)', 1); }
    rect(g, x, y + d - 16, w, 6, '#6e5232'); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, y - 10, w, d + 0); }
  function crate(g, x, y, w, d, H, lab, r, col) { col = col || '#a3794b'; box3(g, x, y, w, d, H, sh(col, 0.08), sh(col, -0.18));
    for (var i = 1; i < 4; i++) line(g, x, y + d - H + i * H / 4, x + w, y + d - H + i * H / 4, 'rgba(50,32,16,.45)', 2);
    line(g, x + 4, y + d - H + 4, x + w - 4, y + d - 4, 'rgba(50,32,16,.4)', 5); for (i = 1; i < 4; i++) line(g, x + i * w / 4, y - H, x + i * w / 4, y + d - H, 'rgba(50,32,16,.35)', 2);
    if (lab) { g.save(); g.globalAlpha = 0.75; jp(g, lab, x + w / 2, y + d - H / 2, Math.min(30, H * 0.36), '#2a1d12', 900); g.restore(); } }
  function carton(g, x, y, w, d, H, r, label) { var c = sh('#b58d5a', (r() - 0.5) * 0.18); box3(g, x, y, w, d, H, sh(c, 0.1), sh(c, -0.12), { lw: 2 });
    rect(g, x + w / 2 - 5, y - H, 10, d, 'rgba(210,190,150,.8)'); rect(g, x + w / 2 - 5, y + d - H, 10, H * 0.4, 'rgba(210,190,150,.7)');
    if (label) { rect(g, x + w * 0.15, y + d - H * 0.7, w * 0.32, H * 0.32, '#efe9dc'); line(g, x + w * 0.18, y + d - H * 0.58, x + w * 0.42, y + d - H * 0.58, '#555', 1); } }
  function stackCartons(g, x, y, cols, rows, cw, ch, r) { for (var j = rows - 1; j >= 0; j--) for (var i = 0; i < cols; i++) { if (r() < 0.12 && j === rows - 1) continue; carton(g, x + i * cw, y + j * 0, cw - 4, 40, ch + j * 0, r, r() < 0.4); } }
  function drum(g, cx, cy, R, col, r, o) { o = o || {}; var H = R * 1.6; soft(g, cx - R, cy - R * 0.4, R * 2, R, 0.45);
    var gr = g.createLinearGradient(cx - R, 0, cx + R, 0); gr.addColorStop(0, sh(col, -0.45)); gr.addColorStop(0.35, sh(col, 0.15)); gr.addColorStop(1, sh(col, -0.5)); g.fillStyle = gr; g.fillRect(cx - R, cy - H, R * 2, H);
    [0.3, 0.68].forEach(function (k) { line(g, cx - R, cy - H * k, cx + R, cy - H * k, 'rgba(0,0,0,.4)', 3); });
    g.fillStyle = sh(col, -0.15); g.beginPath(); g.ellipse(cx, cy - H, R, R * 0.42, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.ellipse(cx, cy - H, R * 0.78, R * 0.3, 0, 0, 7); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#2a2a2e'; g.beginPath(); g.arc(cx + R * 0.4, cy - H, 5, 0, 7); g.fill();
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - R, cy - H); g.lineTo(cx - R, cy); g.ellipse(cx, cy, R, R * 0.42, 0, Math.PI, 0, true); g.lineTo(cx + R, cy - H); g.stroke();
    if (o.fire) { pool(g, cx, cy - H, R * 5, '255,140,60', 0.35); for (var i = 0; i < 7; i++) { g.fillStyle = ['#ffb347', '#ff7a2a', '#ffe08a'][i % 3]; g.beginPath(); var fx = cx + (r() - 0.5) * R * 1.2; g.moveTo(fx - 8, cy - H); g.quadraticCurveTo(fx, cy - H - 30 - r() * 30, fx + 8, cy - H); g.fill(); } }
    for (i = 0; i < 3; i++) { g.fillStyle = 'rgba(130,60,20,.35)'; g.fillRect(cx - R + r() * R * 2, cy - H * r(), 3, 10 + r() * 20); } }
  function rack(g, x, y, w, d, H, levels, r, stock) { soft(g, x, y, w, d, 0.4); var i, j; /* orange uprights, blue beams, stock on each level (front view) */
    rect(g, x, y + d - H, w, H, 'rgba(20,20,26,.55)');
    for (j = 0; j < levels; j++) { var ly = y + d - (j + 1) * H / levels; rect(g, x, ly + H / levels - 10, w, 10, '#2d63a8'); line(g, x, ly + H / levels - 10, x + w, ly + H / levels - 10, '#5f93d0', 2);
      for (i = 0; i < Math.floor(w / 60); i++) { if (r() < 0.15) continue; var k = stock || (r() < 0.5 ? 'carton' : 'crate'), bx = x + 8 + i * 60, bh = H / levels - 22 - r() * 14;
        if (k === 'carton') { var c = sh('#b58d5a', (r() - 0.5) * 0.2); rect(g, bx, ly + H / levels - 10 - bh, 52, bh, c); rect(g, bx + 22, ly + H / levels - 10 - bh, 8, bh, 'rgba(220,200,160,.7)'); }
        else if (k === 'ice') { rect(g, bx, ly + H / levels - 10 - bh, 52, bh, '#d7e6ef'); rect(g, bx, ly + H / levels - 10 - bh, 52, 6, '#f4fbff'); }
        else if (k === 'bins') { rect(g, bx, ly + H / levels - 10 - bh * 0.7, 52, bh * 0.7, ['#3b7bc4', '#d0442e', '#e8b22a', '#3a9a5a'][Math.floor(r() * 4)]); rect(g, bx + 10, ly + H / levels - 10 - bh * 0.5, 32, 10, '#f1f1ea'); }
        else { rect(g, bx, ly + H / levels - 10 - bh, 52, bh, sh('#9a7046', (r() - 0.5) * 0.2)); line(g, bx, ly + H / levels - 10 - bh / 2, bx + 52, ly + H / levels - 10 - bh / 2, 'rgba(50,30,15,.5)', 2); }
        g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(bx, ly + H / levels - 10 - (k === 'bins' ? bh * 0.7 : bh), 52, k === 'bins' ? bh * 0.7 : bh); } }
    for (i = 0; i <= 1; i++) { rect(g, x + i * (w - 12), y + d - H - 6, 12, H + 6, '#e0702a'); for (j = 0; j < H; j += 18) rect(g, x + i * (w - 12) + 4, y + d - H + j, 4, 6, '#7a3a14'); }
    rect(g, x, y - H - 6, w, d, 'rgba(40,44,54,.35)'); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x, y + d - H - 6, w, H + 6); grain(g, x, y + d - H, w, H, 0.8); }
  function forklift(g, x, y, r, lit) { /* footprint ~150x110, facing left (forks west) */ soft(g, x - 40, y, 200, 110, 0.5);
    rect(g, x - 48, y + 60, 60, 8, '#9aa0a8'); rect(g, x - 48, y + 84, 60, 8, '#9aa0a8'); rect(g, x + 6, y - 40, 14, 130, '#3a3d44');
    box3(g, x + 20, y + 10, 120, 90, 46, '#e8b322', '#c08d14'); rect(g, x + 108, y - 44, 40, 100, '#2f3238');
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x + 30, y - 70, 76, 74); line(g, x + 30, y - 70, x + 30, y + 10, '#2a2a2e', 6); line(g, x + 106, y - 70, x + 106, y + 10, '#2a2a2e', 6);
    rect(g, x + 50, y - 20, 36, 26, '#2b2b30'); rect(g, x + 54, y - 16, 28, 10, '#4a4a52');
    [[x + 36, y + 100], [x + 126, y + 100]].forEach(function (p) { g.fillStyle = '#1b1b1f'; g.beginPath(); g.ellipse(p[0], p[1], 20, 12, 0, 0, 7); g.fill(); g.fillStyle = '#55555c'; g.beginPath(); g.ellipse(p[0], p[1], 8, 5, 0, 0, 7); g.fill(); });
    hatch(g, x + 116, y - 2, 30, 50, r); jp(g, '\u5b89\u5168', x + 80, y + 34, 18, '#2a2208');
    if (lit) { pool(g, x - 80, y + 70, 150, '255,240,190', 0.22); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(x + 24, y + 22, 7, 0, 7); g.fill(); } }
  function jack(g, x, y) { soft(g, x, y, 120, 60, 0.3); rect(g, x, y + 10, 110, 12, '#c33a2a'); rect(g, x, y + 36, 110, 12, '#c33a2a'); box3(g, x + 100, y + 4, 34, 50, 24, '#d8432f', '#a32b1c');
    line(g, x + 134, y + 10, x + 178, y - 30, '#2a2a2e', 6); line(g, x + 168, y - 38, x + 190, y - 22, '#2a2a2e', 7); g.fillStyle = '#1b1b1f'; g.beginPath(); g.arc(x + 118, y + 58, 8, 0, 7); g.fill(); }
  function desk(g, x, y, w, d, H, col, r) { box3(g, x, y, w, d, H, sh(col || '#7b5a3c', 0.1), sh(col || '#7b5a3c', -0.25)); }
  function papers(g, x, y, n, r) { for (var i = 0; i < n; i++) { g.save(); g.translate(x + i * 12 + r() * 6, y + r() * 8); g.rotate((r() - 0.5) * 0.4); rect(g, -20, -14, 40, 28, i % 3 ? '#efeadf' : '#f7e9b8'); for (var l = 0; l < 4; l++) line(g, -15, -8 + l * 6, 14, -8 + l * 6, 'rgba(60,60,70,.35)', 1); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.strokeRect(-20, -14, 40, 28); g.restore(); } }
  function lamp(g, x, y, col) { pool(g, x, y + 40, 260, col || '255,226,170', 0.2); rect(g, x - 34, y - 6, 68, 12, '#d9dde0'); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x - 34, y - 6, 68, 12); pool(g, x, y, 60, '255,250,230', 0.5); }
  function wallLamp(g, x, y) { rect(g, x - 16, y - 12, 32, 22, '#2b2c30'); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.strokeStyle = '#2b2c30'; g.lineWidth = 2; for (var i = -1; i <= 1; i++) line(g, x + i * 6, y - 10, x + i * 6, y + 10, '#2b2c30', 2);
    pool(g, x, y + 8, 70, '255,220,150', 0.5); pool(g, x, WALL + 60, 220, '255,214,150', 0.15); }
  function cone(g, x, y) { soft(g, x - 18, y - 6, 36, 14, 0.4); g.fillStyle = '#e8572a'; g.beginPath(); g.moveTo(x, y - 46); g.lineTo(x + 16, y); g.lineTo(x - 16, y); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    rect(g, x - 9, y - 28, 18, 7, '#f4f4ee'); rect(g, x - 20, y - 4, 40, 8, '#c4441e'); }
  function chain(g, x, y0, y1) { for (var y = y0; y < y1; y += 12) { g.strokeStyle = '#8c8e94'; g.lineWidth = 3; g.beginPath(); g.ellipse(x + ((y / 12) % 2 ? 1 : -1), y, 4, 7, 0, 0, 7); g.stroke(); } g.strokeStyle = '#6a6c72'; g.lineWidth = 4; g.beginPath(); g.arc(x, y1 + 8, 9, 3.6, 0.2 + Math.PI * 2); g.stroke(); }
  function locker(g, x, y, n, col, r) { for (var i = 0; i < n; i++) { var lx = x + i * 46; box3(g, lx, y, 44, 34, 150, sh(col, 0.1), sh(col, (r() - 0.5) * 0.08), { lw: 2 }); for (var s = 0; s < 4; s++) line(g, lx + 10, y + 34 - 150 + 20 + s * 6, lx + 34, y + 34 - 150 + 20 + s * 6, 'rgba(0,0,0,.4)', 2);
      rect(g, lx + 32, y + 34 - 80, 5, 14, '#c9c9cc'); if (r() < 0.3) rect(g, lx + 8, y - 70, 28, 16, '#efe9dc'); } }
  function vending(g, x, y, lit) { box3(g, x, y, 110, 60, 180, '#d8dde3', '#c43a2c'); rect(g, x + 10, y + 60 - 170, 70, 112, '#20242c');
    for (var j = 0; j < 4; j++) for (var i = 0; i < 4; i++) { rect(g, x + 14 + i * 16, y + 60 - 164 + j * 27, 12, 20, ['#3a8ad6', '#e9e6d2', '#e14c3c', '#3fae6a', '#f0b42a'][(i + j * 2) % 5]); rect(g, x + 14 + i * 16, y + 60 - 146 + j * 27, 12, 4, '#9aa'); }
    rect(g, x + 86, y + 60 - 150, 16, 40, '#2a2c32'); rect(g, x + 14, y + 60 - 44, 66, 22, '#16181d'); if (lit) { pool(g, x + 45, y + 70, 160, '160,220,255', 0.18); pool(g, x + 45, y - 60, 70, '200,235,255', 0.35); } }
  function bike(g, x, y, col, r) { /* a parked motorcycle seen from the side, footprint ~170x50 */ soft(g, x - 10, y + 10, 190, 50, 0.5);
    [[x + 28, y + 30], [x + 142, y + 30]].forEach(function (p) { g.fillStyle = '#141417'; g.beginPath(); g.arc(p[0], p[1] - 10, 28, 0, 7); g.fill(); g.strokeStyle = '#6a6c72'; g.lineWidth = 3; g.beginPath(); g.arc(p[0], p[1] - 10, 15, 0, 7); g.stroke(); g.fillStyle = '#9a9ca2'; g.beginPath(); g.arc(p[0], p[1] - 10, 5, 0, 7); g.fill(); });
    g.strokeStyle = '#2a2a2e'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 28, y + 20); g.lineTo(x + 70, y - 14); g.lineTo(x + 120, y - 16); g.lineTo(x + 142, y + 20); g.stroke();
    g.fillStyle = col; g.beginPath(); g.moveTo(x + 64, y - 18); g.quadraticCurveTo(x + 92, y - 46, x + 122, y - 24); g.lineTo(x + 116, y - 10); g.lineTo(x + 70, y - 8); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
    line(g, x + 92, y - 40, x + 98, y - 30, 'rgba(255,255,255,.5)', 3); rect(g, x + 36, y - 30, 40, 12, '#1d1d22'); line(g, x + 132, y - 20, x + 150, y - 56, '#2a2a2e', 4); line(g, x + 140, y - 58, x + 166, y - 64, '#2a2a2e', 5);
    rect(g, x + 70, y - 2, 50, 18, '#5a5c62'); line(g, x + 60, y + 14, x + 10, y + 6, '#b8bac0', 5); g.fillStyle = '#ffeaa0'; g.beginPath(); g.arc(x + 156, y - 46, 5, 0, 7); g.fill(); }
  function tires(g, x, y, n) { for (var i = 0; i < n; i++) { var ty = y - i * 14; g.fillStyle = '#18181b'; g.beginPath(); g.ellipse(x, ty, 38, 16, 0, 0, 7); g.fill(); g.strokeStyle = '#3c3c42'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#2a2a2e'; g.beginPath(); g.ellipse(x, ty, 16, 7, 0, 0, 7); g.fill(); } }
  function pegboard(g, x, y, w, h, r) { rect(g, x, y, w, h, '#9a7d58'); for (var i = x + 10; i < x + w; i += 16) for (var j = y + 10; j < y + h; j += 16) { g.fillStyle = 'rgba(40,28,16,.5)'; g.fillRect(i, j, 3, 3); }
    var T = ['wr', 'ha', 'sc', 'wr', 'sa', 'pl']; for (i = 0; i < 9; i++) { var tx = x + 20 + i * (w - 40) / 9, ty = y + 20 + (i % 3) * (h - 40) / 3, t = T[i % T.length];
      g.strokeStyle = t === 'ha' ? '#7a4a22' : '#a9adb4'; g.lineWidth = 5; line(g, tx, ty, tx + (t === 'sa' ? 40 : 6), ty + 44, g.strokeStyle, 5); if (t === 'ha') rect(g, tx - 10, ty - 6, 24, 12, '#55585e'); if (t === 'wr') { g.beginPath(); g.arc(tx, ty, 7, 0, 7); g.stroke(); } }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x, y, w, h); grain(g, x, y, w, h, 1); }
  function board(g, x, y, w, h, r, title) { rect(g, x - 8, y - 8, w + 16, h + 16, '#4c3a2a'); rect(g, x, y, w, h, '#2f3a32'); for (var i = 0; i < 9; i++) { var px = x + 14 + (i % 3) * (w - 28) / 3, py = y + 34 + Math.floor(i / 3) * (h - 44) / 3;
      g.save(); g.translate(px + 30, py + 24); g.rotate((r() - 0.5) * 0.12); rect(g, -32, -24, 64 * (0.7 + r() * 0.3), 48, i % 4 ? '#ece6d6' : '#f4dd8e'); for (var l = 0; l < 4; l++) line(g, -26, -14 + l * 9, 22, -14 + l * 9, 'rgba(50,50,60,.4)', 1.5); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(0, -22, 3.5, 0, 7); g.fill(); g.restore(); }
    if (title) jp(g, title, x + w / 2, y + 16, 17, '#efe8d0'); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 8, y - 8, w + 16, h + 16); grain(g, x - 8, y - 8, w + 16, h + 16, 1); }
  function window_(g, x, y, w, h, night) { rect(g, x - 8, y - 8, w + 16, h + 16, '#3a3d44'); var sky = g.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, '#141c38'); sky.addColorStop(1, night || '#2f3f6a'); g.fillStyle = sky; g.fillRect(x, y, w, h);
    for (var i = 0; i < 14; i++) { g.fillStyle = ['rgba(255,210,120,.9)', 'rgba(140,200,255,.7)', 'rgba(255,120,90,.7)'][i % 3]; g.fillRect(x + 10 + (i * 53) % (w - 20), y + h * 0.55 + (i % 4) * 9, 5, 7); }
    g.fillStyle = 'rgba(60,90,150,.45)'; g.fillRect(x, y + h * 0.72, w, h * 0.28); for (i = 0; i < 6; i++) line(g, x + 20 + i * w / 6, y + h * 0.8, x + 50 + i * w / 6, y + h * 0.8, 'rgba(255,220,150,.5)', 2);
    line(g, x + w / 2, y, x + w / 2, y + h, '#3a3d44', 6); line(g, x, y + h / 2, x + w, y + h / 2, '#3a3d44', 4); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 8, y - 8, w + 16, h + 16); pool(g, x + w / 2, y + h + 120, 300, '150,180,255', 0.08); }
  function clock(g, x, y) { g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); line(g, x, y, x + 2, y - 15, INK, 3); line(g, x, y, x + 12, y + 4, INK, 2); }
  function poster(g, x, y, w, h, t, bg) { rect(g, x, y, w, h, bg || '#efe5c8'); rect(g, x + 6, y + 6, w - 12, h * 0.45, '#c64b32'); jp(g, t, x + w / 2, y + h * 0.28, Math.min(24, w * 0.22), '#fff7e6'); for (var l = 0; l < 3; l++) line(g, x + 8, y + h * 0.62 + l * 10, x + w - 8, y + h * 0.62 + l * 10, 'rgba(40,40,50,.45)', 2);
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.strokeRect(x, y, w, h); grain(g, x, y, w, h, 1); }
  function puddle(g, x, y, w, h) { var gr = g.createRadialGradient(x, y, 0, x, y, w); gr.addColorStop(0, 'rgba(120,140,180,.28)'); gr.addColorStop(1, 'rgba(120,140,180,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); line(g, x - w * 0.4, y - 2, x + w * 0.2, y - 3, 'rgba(255,230,180,.25)', 2); }
  function rails(g, x, y0, y1) { for (var y = y0; y < y1; y += 30) rect(g, x - 70, y, 140, 12, '#4a3a2c'); line(g, x - 44, y0, x - 50, y1, '#9a9ca2', 6); line(g, x + 44, y0, x + 50, y1, '#9a9ca2', 6); }
  /* ---------- prop table: one entry paints, blocks and (optionally) is an interactable ---------- */
  var P = {
    pallet: function (g, a, r) { pallet(g, a.x, a.y, a.w, a.d, r); if (a.load) stackCartons(g, a.x + 4, a.y - 10, Math.floor(a.w / 46), 1, 46, a.load, r); },
    crate: function (g, a, r) { crate(g, a.x, a.y, a.w, a.d, a.H || 70, a.lab, r, a.col); },
    crates: function (g, a, r) { /* a stack row: n crates, 1-2 high */ for (var j = (a.hi || 1) - 1; j >= 0; j--) for (var i = 0; i < a.n; i++) { if (j && r() < 0.3) continue; crate(g, a.x + i * (a.w / a.n), a.y - j * 60, a.w / a.n - 4, a.d, a.H || 64, (i + j) % 3 === 0 ? (a.lab || '\u8ca8\u7269') : '', r, a.col); } },
    cartons: function (g, a, r) { for (var j = (a.hi || 1) - 1; j >= 0; j--) for (var i = 0; i < a.n; i++) { if (j && r() < 0.35) continue; carton(g, a.x + i * (a.w / a.n), a.y - j * 46, a.w / a.n - 3, a.d, 46, r, r() < 0.5); } },
    drum: function (g, a, r) { drum(g, a.x + a.w / 2, a.y + a.d, a.w / 2, a.col || '#2f5f8a', r, a); },
    drums: function (g, a, r) { for (var i = 0; i < a.n; i++) drum(g, a.x + 34 + i * 70, a.y + a.d - (i % 2) * 8, 32, a.cols ? a.cols[i % a.cols.length] : '#2f5f8a', r); },
    rack: function (g, a, r) { rack(g, a.x, a.y, a.w, a.d, a.H || 220, a.lv || 3, r, a.stock); },
    forklift: function (g, a, r) { forklift(g, a.x, a.y, r, a.lit); },
    jack: function (g, a) { jack(g, a.x, a.y); },
    desk: function (g, a, r) { desk(g, a.x, a.y, a.w, a.d, a.H || 44, a.col, r); if (a.papers) papers(g, a.x + 20, a.y - (a.H || 44) + 16, a.papers, r); if (a.lamp) { rect(g, a.x + a.w - 40, a.y - (a.H || 44) - 6, 20, 8, '#2b2c30'); line(g, a.x + a.w - 30, a.y - (a.H || 44) - 4, a.x + a.w - 44, a.y - (a.H || 44) - 40, '#2b2c30', 3); pool(g, a.x + a.w - 50, a.y - (a.H || 44) + 6, 120, '255,220,150', 0.3); }
      if (a.thermos) { rect(g, a.x + 40, a.y - (a.H || 44) - 22, 16, 30, '#3a6aa8'); rect(g, a.x + 40, a.y - (a.H || 44) - 26, 16, 6, '#d8dbe0'); } if (a.radio) { rect(g, a.x + a.w * 0.45, a.y - (a.H || 44) - 12, 46, 24, '#2b2c30'); g.fillStyle = '#8fd16a'; g.fillRect(a.x + a.w * 0.45 + 6, a.y - (a.H || 44) - 8, 14, 6); line(g, a.x + a.w * 0.45 + 40, a.y - (a.H || 44) - 12, a.x + a.w * 0.45 + 52, a.y - (a.H || 44) - 40, '#2b2c30', 2); }
      if (a.ledger) { rect(g, a.x + 30, a.y - (a.H || 44) + 8, 70, 46, '#5a2a22'); rect(g, a.x + 34, a.y - (a.H || 44) + 10, 62, 42, '#efe6d0'); line(g, a.x + 65, a.y - (a.H || 44) + 10, a.x + 65, a.y - (a.H || 44) + 52, '#5a2a22', 2); } },
    bench: function (g, a, r) { box3(g, a.x, a.y, a.w, a.d, 26, '#8a6a46', '#5e472e'); },
    lockers: function (g, a, r) { locker(g, a.x, a.y, a.n, a.col || '#5d7f8e', r); },
    vending: function (g, a) { vending(g, a.x, a.y, true); },
    bike: function (g, a, r) { bike(g, a.x, a.y, a.col || '#b8282e', r); },
    tires: function (g, a) { tires(g, a.x + 40, a.y + a.d - 10, a.n || 4); },
    cone: function (g, a) { cone(g, a.x + 16, a.y + a.d); },
    cage: function (g, a, r) { /* wire parts cage with bins inside */ soft(g, a.x, a.y, a.w, a.d, 0.35); rack(g, a.x + 20, a.y + 10, a.w - 40, a.d - 20, (a.H || 220) - 30, 3, r, 'bins');
      g.strokeStyle = 'rgba(190,196,204,.55)'; g.lineWidth = 1.5; for (var i = a.x; i <= a.x + a.w; i += 14) line(g, i, a.y + a.d - (a.H || 220), i, a.y + a.d, g.strokeStyle, 1.5); for (var j = a.y + a.d - (a.H || 220); j <= a.y + a.d; j += 14) line(g, a.x, j, a.x + a.w, j, 'rgba(190,196,204,.45)', 1.2);
      g.strokeStyle = '#6a6e76'; g.lineWidth = 5; g.strokeRect(a.x, a.y + a.d - (a.H || 220), a.w, a.H || 220); rect(g, a.x + a.w / 2 - 50, a.y + a.d - 90, 100, 90, 'rgba(30,30,36,.25)'); rect(g, a.x + a.w / 2 + 30, a.y + a.d - 54, 14, 20, '#c9a227'); },
    futon: function (g, a) { soft(g, a.x, a.y, a.w, a.d, 0.3); rr(g, a.x, a.y - 12, a.w, a.d, 14); g.fillStyle = '#3f5f8e'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); rr(g, a.x + 10, a.y - 4, 70, a.d - 18, 10); g.fillStyle = '#e9e4d6'; g.fill(); g.stroke();
      for (var i = 0; i < 4; i++) line(g, a.x + 100, a.y + i * a.d / 4, a.x + a.w - 8, a.y + i * a.d / 4, 'rgba(255,255,255,.18)', 3); },
    table: function (g, a, r) { box3(g, a.x, a.y, a.w, a.d, 34, '#9a7a50', '#6a5034'); if (a.cards) { for (var i = 0; i < 8; i++) { g.save(); g.translate(a.x + 30 + r() * (a.w - 60), a.y - 34 + 10 + r() * (a.d - 20)); g.rotate(r() * 3); rect(g, -9, -13, 18, 26, i % 3 ? '#f4f1e8' : '#c0392b'); g.strokeStyle = '#333'; g.lineWidth = 1; g.strokeRect(-9, -13, 18, 26); g.restore(); }
        rect(g, a.x + a.w - 50, a.y - 34 + 8, 20, 24, '#d8dde3'); g.fillStyle = 'rgba(220,180,60,.9)'; g.beginPath(); g.arc(a.x + 50, a.y - 34 + a.d / 2, 10, 0, 7); g.fill(); }
      if (a.kettle) { g.fillStyle = '#b8bcc4'; g.beginPath(); g.ellipse(a.x + a.w / 2, a.y - 34 + a.d / 2, 22, 16, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); line(g, a.x + a.w / 2 + 18, a.y - 34 + a.d / 2 - 4, a.x + a.w / 2 + 34, a.y - 34 + a.d / 2 - 14, '#9aa0a8', 5); rect(g, a.x + 20, a.y - 34 + 10, 26, 18, '#e9e2d2'); } },
    tv: function (g, a) { box3(g, a.x, a.y, a.w, a.d, 50, '#3a2c22', '#2a2018'); rect(g, a.x + 10, a.y - 120, a.w - 20, 76, '#141418'); rect(g, a.x + 16, a.y - 114, a.w - 32, 64, '#2b4a68'); pool(g, a.x + a.w / 2, a.y - 70, 120, '120,170,230', 0.25); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(a.x + 10, a.y - 120, a.w - 20, 76); },
    workbench: function (g, a, r) { box3(g, a.x, a.y, a.w, a.d, 50, '#6e5a44', '#3e3428'); rect(g, a.x + 20, a.y - 46, 70, 22, '#c33a2a'); rect(g, a.x + 110, a.y - 40, 50, 12, '#9aa0a8'); line(g, a.x + 180, a.y - 40, a.x + 230, a.y - 30, '#a9adb4', 6); if (a.vise) rect(g, a.x + a.w - 60, a.y - 60, 40, 24, '#3a5a8a'); },
    truck: function (g, a, r) { /* a box truck seen from behind, backed into the yard */ soft(g, a.x, a.y, a.w, a.d, 0.55); box3(g, a.x, a.y, a.w, a.d, 230, '#e7e3d8', '#cfcabd'); rect(g, a.x + 14, a.y + a.d - 220, a.w - 28, 196, '#bdb8aa');
      for (var i = 1; i < 6; i++) line(g, a.x + 14, a.y + a.d - 220 + i * 33, a.x + a.w - 14, a.y + a.d - 220 + i * 33, 'rgba(0,0,0,.25)', 2); jp(g, '\u72d0\u4fbf', a.x + a.w / 2, a.y + a.d - 150, 40, '#c33a2a'); rect(g, a.x + 6, a.y + a.d - 22, 30, 16, '#ff5a3a'); rect(g, a.x + a.w - 36, a.y + a.d - 22, 30, 16, '#ff5a3a');
      pool(g, a.x + 20, a.y + a.d, 60, '255,80,60', 0.25); pool(g, a.x + a.w - 20, a.y + a.d, 60, '255,80,60', 0.25); rect(g, a.x - 10, a.y + a.d - 8, a.w + 20, 12, '#2a2a2e'); },
    booth: function (g, a, r) { box3(g, a.x, a.y, a.w, a.d, 150, '#d9d6cc', '#8a8f94'); rect(g, a.x + 14, a.y + a.d - 130, a.w - 28, 60, '#2c3c52'); pool(g, a.x + a.w / 2, a.y + a.d - 100, 90, '255,230,170', 0.35); rect(g, a.x + 14, a.y + a.d - 130, a.w - 28, 60, 'rgba(255,220,150,.25)'); jp(g, '\u5b88\u885b', a.x + a.w / 2, a.y - 150 + a.d / 2, 22, '#3a3a40'); },
    fence: function (g, a) { g.strokeStyle = 'rgba(170,176,184,.6)'; g.lineWidth = 1.5; for (var i = 0; i < a.w + a.H; i += 14) { line(g, a.x + i, a.y, a.x + i - a.H, a.y + a.H, g.strokeStyle, 1.4); line(g, a.x + i - a.H, a.y, a.x + i, a.y + a.H, g.strokeStyle, 1.4); }
      for (i = 0; i <= a.w; i += 120) rect(g, a.x + i - 4, a.y, 8, a.H, '#7a7e86'); rect(g, a.x, a.y, a.w, 6, '#8a8e96'); },
    ice: function (g, a, r) { for (var i = 0; i < a.n; i++) { var x = a.x + i * (a.w / a.n); box3(g, x, a.y, a.w / a.n - 6, a.d, 40, '#e1edf4', '#9fb9cc', { lw: 2 }); for (var k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 6 + r() * (a.w / a.n - 24), a.y - 34 + r() * (a.d - 10), 8, 5); }
        if (a.fish && i % 2 === 0) { g.fillStyle = '#7d8fa0'; g.beginPath(); g.ellipse(x + a.w / a.n / 2 - 3, a.y - 40 + a.d / 2, 26, 9, 0.2, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); } } },
    hang: function (g, a, r) { /* hanging frozen tuna on hooks from a rail along the north wall */ line(g, a.x, a.y, a.x + a.w, a.y, '#9aa0a8', 6); for (var i = 0; i < a.n; i++) { var hx = a.x + 30 + i * (a.w - 60) / Math.max(1, a.n - 1); line(g, hx, a.y, hx, a.y + 26, '#b8bcc4', 3);
        var gr = g.createLinearGradient(hx - 22, 0, hx + 22, 0); gr.addColorStop(0, '#4a5a6c'); gr.addColorStop(0.5, '#9fb0c0'); gr.addColorStop(1, '#4a5a6c'); g.fillStyle = gr; g.beginPath(); g.ellipse(hx, a.y + 96, 22, 70, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
        g.fillStyle = 'rgba(240,250,255,.6)'; g.fillRect(hx - 10, a.y + 60, 6, 40); } },
    board: function (g, a, r) { board(g, a.x, a.y, a.w, a.h, r, a.t); },
    filing: function (g, a, r) { for (var i = 0; i < a.n; i++) { var x = a.x + i * 64; box3(g, x, a.y, 60, a.d, 130, '#8a9098', '#6e747c', { lw: 2 }); for (var k = 0; k < 4; k++) { line(g, x + 4, a.y + a.d - 130 + 4 + k * 32, x + 56, a.y + a.d - 130 + 4 + k * 32, 'rgba(0,0,0,.5)', 2); rect(g, x + 22, a.y + a.d - 130 + 16 + k * 32, 16, 5, '#c9ccd2'); } } },
    safe: function (g, a) { box3(g, a.x, a.y, a.w, a.d, 90, '#4a4e56', '#2e3138'); g.fillStyle = '#b8bcc4'; g.beginPath(); g.arc(a.x + a.w / 2, a.y + a.d - 46, 14, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); },
    hatchF: function (g, a, r) { hatch(g, a.x, a.y, a.w, a.d, r); },
    rug: function (g, a) { rect(g, a.x, a.y, a.w, a.d, a.col || 'rgba(90,40,40,.6)'); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(a.x + 8, a.y + 8, a.w - 16, a.d - 16); },
    lamp: function (g, a) { lamp(g, a.x, a.y, a.col); },
    pegboard: function (g, a, r) { pegboard(g, a.x, a.y, a.w, a.h, r); },
    chainF: function (g, a) { chain(g, a.x, a.y, a.y + a.h); },
    cooler: function (g, a) { box3(g, a.x, a.y, 50, 44, 110, '#e6ecf0', '#c9d1d8'); rect(g, a.x + 8, a.y - 110 + 44 - 40, 34, 40, '#7fb8e6'); },
    sofa: function (g, a) { soft(g, a.x, a.y, a.w, a.d, 0.35); box3(g, a.x, a.y, a.w, a.d, 38, '#6a4a3a', '#4a3226'); rect(g, a.x, a.y - 70, a.w, 34, '#5a3c2e'); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(a.x, a.y - 70, a.w, 34); rect(g, a.x + a.w * 0.6, a.y - 32, a.w * 0.3, 6, '#b8a080'); }
  };
  P.forklift.foot = function (a) { return [a.x - 48, a.y + 40, 200, 70]; };
  P.truck.foot = function (a) { return [a.x, a.y, a.w, a.d]; };
  P.bike.foot = function (a) { return [a.x - 6, a.y - 10, 182, 44]; };
  P.drums.foot = function (a) { return [a.x, a.y, a.n * 70, a.d]; };
  P.jack.foot = function (a) { return [a.x, a.y + 4, 140, 52]; };
  /* ---------- the 13 rooms ---------- */
  var L = {};
  /* each: shell options, wall dressing fn, floor dressing fn, and a prop list. Prop fields: t (type), x y w d (floor footprint),
     solid (default 1; 0 = walk over), ins: { id, lab, say, fx } (an interactable: Look tag + sparkle + one-shot reaction fx). */
  L.dyard = { lights: [[300, 220, 360, '255,214,150'], [1000, 220, 380, '255,214,150'], [285, 820, 300, '255,150,70'], [680, 860, 300, '255,226,170'], [1320, 800, 240, '255,90,70']], dark: 0.5, sh: { floor: '#4b4a50', wall: 'corr', wallCol: '#4f5c66', side: '#3a3a44', seed: 11 }, outdoor: 1,
    wall: function (g, r) { doorN(g, 1125, '\u6253\u523b', 'door'); doorN(g, 1275, '\u8377\u5f79', 'roll'); sign(g, 380, 30, 560, 58, '#e8e2d0', '\u5730\u4e0b\u9244\u8ca8\u7269\u30c7\u30dd', '#2a2a30', 34); wallLamp(g, 300, 150); wallLamp(g, 1000, 150); poster(g, 160, 170, 90, 110, '\u5b89\u5168\u7b2c\u4e00'); },
    floor: function (g, r) { puddle(g, 420, 900, 120, 26); puddle(g, 1180, 760, 90, 20); puddle(g, 860, 1010, 70, 14); tire(g, 1300, 360, 900, 1060, [1250, 800]); oil(g, 1040, 560, 50, r); oil(g, 330, 780, 40, r); lane(g, [[140, 470], [1460, 470]], '#e0b02a', 8, r); lane(g, [[640, 470], [640, 1050]], '#e0b02a', 6, r); },
    props: [
      { t: 'booth', x: 160, y: 560, w: 150, d: 110 },
      { t: 'truck', x: 1180, y: 620, w: 300, d: 150, ins: { id: 'truck', lab: 'Look', fx: 'truck', say: [['', 'A Kitsune Express box truck, backed up to nothing. The engine is still warm.'], ['aoi', 'Night freight. Nobody signs for it.']] } },
      { t: 'desk', x: 520, y: 820, w: 260, d: 90, H: 40, col: '#6b6f74', papers: 3, thermos: 1, ins: { id: 'masadesk', lab: 'Look', fx: 'papers', say: [['', 'Masa\u2019s folding desk. A clipboard, a thermos, a pencil worn to the stub. Every load has a time next to it.']] } },
      { t: 'drum', x: 250, y: 860, w: 70, d: 34, col: '#5a4a3a', fire: 1, ins: { id: 'fire', lab: 'Look', fx: 'fire', say: [['', 'A burn barrel. Pallet scraps and old manifests. The heat is the only kind thing in the yard.']] } },
      { t: 'pallet', x: 340, y: 600, w: 150, d: 90, load: 1 },
      { t: 'cone', x: 900, y: 880, w: 32, d: 16 }, { t: 'cone', x: 970, y: 940, w: 32, d: 16 },
      { t: 'drums', x: 1200, y: 940, w: 210, d: 40, n: 3, cols: ['#2f5f8a', '#a33a2a', '#2f5f8a'] }
    ] };
  L.dclock = { lights: [[800, 300, 520, '255,240,210'], [700, 820, 360, '255,236,200'], [1260, 260, 300, '255,214,150']], sh: { floor: '#7a776f', wallCol: '#9a978c', band: '#5e6c66', side: '#4c4c54', seed: 12 },
    wall: function (g, r) { board(g, 180, 110, 300, 170, r, '\u30bf\u30a4\u30e0\u30ab\u30fc\u30c9'); rect(g, 560, 120, 90, 150, '#d8d4c8'); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(560, 120, 90, 150); clock(g, 605, 160); rect(g, 572, 210, 66, 40, '#3a3d44'); rect(g, 590, 250, 30, 10, '#1d1d22');
      for (var i = 0; i < 10; i++) rect(g, 690 + i * 22, 150, 16, 110, i % 3 ? '#efe9dc' : '#f4dd8e'); rect(g, 680, 140, 230, 130, 'rgba(0,0,0,0)'); g.strokeStyle = INK; g.strokeRect(680, 140, 230, 130);
      poster(g, 960, 150, 100, 120, '\u7981\u7159'); wallLamp(g, 1260, 150); clock(g, 1400, 150); lamp(g, 800, 60); },
    floor: function (g, r) { oil(g, 400, 980, 40, r); lane(g, [[112, 720], [1488, 720]], '#e0b02a', 5, r); },
    props: [
      { t: 'desk', x: 380, y: 680, w: 620, d: 90, H: 70, col: '#6a5d4e', papers: 5, ledger: 1, ins: { id: 'window', lab: 'Look', fx: 'clock', say: [['', 'The time-clock window. A pad, a pen on a string, a stack of cards with names stamped in purple.']] } },
      { t: 'lockers', x: 130, y: 470, w: 230, d: 34, n: 5, col: '#5d7f8e' },
      { t: 'bench', x: 150, y: 860, w: 220, d: 50 },
      { t: 'cooler', x: 1100, y: 470, w: 50, d: 44, ins: { id: 'cooler', lab: 'Look', fx: 'glug', say: [['', 'The water cooler glugs. Somebody taped a note on it: \u201cNOT FOR THE BOSS\u2019S THERMOS.\u201d']] } },
      { t: 'filing', x: 1220, y: 470, w: 192, d: 50, n: 3 },
      { t: 'cartons', x: 1240, y: 860, w: 200, d: 50, n: 4, hi: 2 }
    ] };
  L.dbay = { lights: [[330, 220, 300, '255,214,150'], [1400, 220, 300, '255,214,150'], [800, 640, 520, '255,226,170'], [920, 760, 260, '255,240,190']], sh: { floor: '#68666a', wall: 'corr', wallCol: '#55626c', side: '#3e3e46', seed: 13 },
    wall: function (g, r) { doorN(g, 175, '\u6253\u523b', 'door'); for (var i = 0; i < 3; i++) { var x = 420 + i * 340; rect(g, x - 8, 70, 276, 270, '#2a2a30'); for (var j = 0; j < 260; j += 10) rect(g, x, 78 + j, 260, 9, j % 20 ? '#7b8088' : '#6a6f77'); sign(g, x + 100, 30, 60, 30, '#e0b02a', String(i + 1), '#1e1c1e', 20); hatch(g, x, WALL + 4, 260, 16, r); pool(g, x + 130, WALL + 20, 140, '255,214,150', 0.12); }
      wallLamp(g, 330, 120); wallLamp(g, 1400, 120); },
    floor: function (g, r) { lane(g, [[300, 480], [1300, 480]], '#e0b02a', 8, r); lane(g, [[300, 1000], [1300, 1000]], '#e0b02a', 8, r); tire(g, 600, 400, 760, 1060, [500, 700]); oil(g, 820, 620, 70, r); oil(g, 1120, 860, 40, r); doorSide(g, 'e', 500, 875, '\u8ca8\u7269', 'strip'); doorSide(g, 'w', 500, 875, '\u99d0\u8f2a', 'strip'); },
    props: [
      { t: 'pallet', x: 160, y: 900, w: 180, d: 100, load: 1 }, { t: 'pallet', x: 1240, y: 420, w: 180, d: 90, load: 1 },
      { t: 'forklift', x: 1000, y: 700, lit: 1, ins: { id: 'fork', lab: 'Look', fx: 'horn', say: [['', 'A forklift with the key still in it. Ryo taps the horn. It honks like a goose.'], ['aoi', 'Kazan.']] } },
      { t: 'jack', x: 420, y: 560 },
      { t: 'cartons', x: 1240, y: 930, w: 230, d: 60, n: 5, hi: 2 },
      { t: 'crates', x: 300, y: 400, w: 220, d: 70, n: 3, hi: 1 }
    ] };
  L.dcrate = { lights: [[780, 300, 360, '255,214,150'], [800, 760, 420, '255,226,170']], dark: 0.5, sh: { floor: '#6e6a64', wall: 'corr', wallCol: '#5a5248', side: '#3e3a36', seed: 14 },
    wall: function (g, r) { doorN(g, 175, '\u8377\u5f79'); doorN(g, 1312, '\u51b7\u51cd', 'strip'); sign(g, 560, 50, 480, 54, '#2a2a30', '\u7a4d\u8377\u53b3\u7981 \u00b7 \u30d5\u30a9\u30fc\u30af\u512a\u5148', '#e0b02a', 26); wallLamp(g, 780, 180); },
    floor: function (g, r) { lane(g, [[620, 360], [620, 1060]], '#e0b02a', 6, r); lane(g, [[980, 360], [980, 1060]], '#e0b02a', 6, r); oil(g, 800, 760, 60, r); for (var i = 0; i < 12; i++) { g.fillStyle = 'rgba(190,150,90,.35)'; g.fillRect(650 + r() * 300, 400 + r() * 600, 12, 3); } },
    props: [
      { t: 'crates', x: 140, y: 520, w: 420, d: 80, n: 5, hi: 2 }, { t: 'crates', x: 140, y: 760, w: 420, d: 80, n: 5, hi: 2, col: '#8f6a40' }, { t: 'crates', x: 140, y: 960, w: 300, d: 70, n: 3, hi: 1 },
      { t: 'crates', x: 1040, y: 520, w: 420, d: 80, n: 5, hi: 2, col: '#9a7a50' }, { t: 'crates', x: 1040, y: 760, w: 420, d: 80, n: 5, hi: 2 },
      { t: 'crate', x: 1160, y: 960, w: 130, d: 70, H: 90, lab: '\u8ca8\u7269', col: '#7a8a8e', ins: { id: 'graycrate', lab: 'Look', fx: 'rattle', say: [['', 'One crate is painted gray. No stencil, no destination. Something inside shifts when Ryo leans on it.'], ['aoi', 'Leave it. It goes up. They always go up.']] } }
    ] };
  L.dcold = { lights: [[630, 300, 500, '170,220,255'], [800, 800, 480, '190,230,255']], sh: { floor: '#7d8a94', wall: 'frost', side: '#566370', seed: 15, kick: '#5b6b78' }, cold: 1,
    wall: function (g, r) { doorN(g, 175, '\u8ca8\u7269', 'strip'); for (var i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.15 + r() * 0.25) + ')'; g.fillRect(r() * RW, r() * WALL, 40 + r() * 140, 3 + r() * 6); } rect(g, 560, 60, 140, 70, '#1f2a30'); jp(g, '-25\u2103', 630, 96, 30, '#7fe0ff'); },
    floor: function (g, r) { g.fillStyle = 'rgba(220,235,245,.18)'; g.fillRect(112, WALL, RW - 224, SOUTH - WALL); for (var i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.05 + r() * 0.12) + ')'; g.beginPath(); g.ellipse(120 + r() * 1360, 360 + r() * 680, 20 + r() * 60, 6 + r() * 12, 0, 0, 7); g.fill(); } doorSide(g, 'e', 500, 875, '\u90e8\u54c1', 'strip'); },
    props: [
      { t: 'hang', x: 420, y: 150, w: 700, n: 7, solid: 0 },
      { t: 'rack', x: 140, y: 440, w: 280, d: 60, H: 230, lv: 3, stock: 'ice' }, { t: 'rack', x: 1180, y: 440, w: 280, d: 60, H: 230, lv: 3, stock: 'ice' },
      { t: 'ice', x: 400, y: 880, w: 200, d: 60, n: 3, fish: 1, ins: { id: 'tuna', lab: 'Look', fx: 'frost', say: [['', 'Crates of tuna on ice. A frost puff comes off the lid when Ryo lifts it.'], ['ryo', 'Even the fish are on the schedule.']] } },
      { t: 'ice', x: 1020, y: 880, w: 200, d: 60, n: 3 }
    ] };
  L.dcage = { lights: [[900, 260, 420, '255,214,150'], [800, 700, 460, '255,236,200'], [250, 640, 260, '255,214,150']], sh: { floor: '#6a6a70', wallCol: '#7d7f80', band: '#4f5b66', side: '#40404a', seed: 16 },
    wall: function (g, r) { doorN(g, 175, '\u51b7\u51cd', 'strip'); pegboard(g, 1240, 100, 220, 190, r); poster(g, 1100, 140, 90, 110, '\u90e8\u54c1'); wallLamp(g, 900, 120); },
    floor: function (g, r) { oil(g, 260, 860, 50, r); lane(g, [[112, 900], [1488, 900]], '#e0b02a', 6, r); },
    props: [
      { t: 'cage', x: 400, y: 470, w: 800, d: 220, H: 260, ins: { id: 'cage', lab: 'Look', fx: 'rattle', say: [['', 'The parts cage. Every bin is labeled in Masa\u2019s square hand. One bin says \u201cSPARE HARD HATS \u00b7 FOR THE NEW GUYS.\u201d']] } },
      { t: 'workbench', x: 140, y: 600, w: 220, d: 70, vise: 1 },
      { t: 'tires', x: 1260, y: 940, w: 90, d: 40, n: 5 }, { t: 'drums', x: 1220, y: 620, w: 210, d: 40, n: 3, cols: ['#a33a2a', '#2f5f8a', '#3a7a4a'] }
    ] };
  L.dbike = { lights: [[620, 260, 360, '255,214,150'], [1000, 300, 320, '255,214,150'], [700, 760, 460, '255,200,150']], dark: 0.46, sh: { floor: '#5e5c62', wall: 'corr', wallCol: '#3e4652', side: '#34343c', seed: 17 },
    wall: function (g, r) { doorN(g, 775, '\u914d\u8eca'); pegboard(g, 170, 100, 300, 190, r); for (var i = 0; i < 3; i++) { sign(g, 1000 + i * 150, 120, 120, 40, ['#b8282e', '#2a2a30', '#d8a020'][i], ['\u66b4\u8d70', '\u591c\u98a8', '\u72d0\u7acb'][i], '#fff', 22); } wallLamp(g, 620, 160); wallLamp(g, 1000, 230); },
    floor: function (g, r) { oil(g, 400, 760, 70, r); oil(g, 1100, 720, 60, r); oil(g, 760, 980, 40, r); tire(g, 300, 400, 800, 1060, [650, 700]); },
    props: [
      { t: 'bike', x: 170, y: 640, col: '#b8282e', ins: { id: 'bike', lab: 'Look', fx: 'bell', say: [['', 'A Rider\u2019s bike with a fox sticker on the tank. Someone polished the chrome tonight.']] } },
      { t: 'bike', x: 170, y: 820, col: '#2f4f8a' }, { t: 'bike', x: 1230, y: 640, col: '#d8a020' }, { t: 'bike', x: 1230, y: 820, col: '#3a3a40' },
      { t: 'workbench', x: 520, y: 470, w: 260, d: 70 },
      { t: 'tires', x: 1260, y: 990, w: 90, d: 40, n: 4 }, { t: 'drums', x: 150, y: 990, w: 140, d: 40, n: 2, cols: ['#3a3a40', '#a33a2a'] }
    ] };
  L.dloft = { lights: [[510, 380, 520, '150,180,255'], [560, 700, 300, '255,220,150'], [1240, 640, 300, '255,220,150']], sh: { floor: '#6e5a48', wallCol: '#8a8278', band: '#4a5660', side: '#43404a', seed: 18 },
    wall: function (g, r) { window_(g, 160, 70, 700, 220); doorN(g, 1312, '\u4f11\u61a9'); board(g, 940, 110, 300, 170, r, '\u914d\u8eca\u8868'); },
    floor: function (g, r) { for (var y = WALL; y < SOUTH; y += 40) line(g, 112, y, RW - 112, y, 'rgba(40,24,12,.25)', 2); pool(g, 510, 520, 380, '150,180,255', 0.1); },
    props: [
      { t: 'desk', x: 220, y: 680, w: 400, d: 100, H: 50, col: '#5a4a3c', papers: 4, radio: 1, lamp: 1, ins: { id: 'radio', lab: 'Look', fx: 'radio', say: [['', 'The dispatch radio crackles: \u201c\u2026six-oh-five, lift, no stops\u2026\u201d Then static.'], ['aoi', 'The schedule is still running without him.']] } },
      { t: 'desk', x: 920, y: 620, w: 380, d: 100, H: 50, col: '#5a4a3c', papers: 3, lamp: 1 },
      { t: 'filing', x: 1240, y: 460, w: 192, d: 50, n: 3 }, { t: 'cartons', x: 140, y: 960, w: 180, d: 50, n: 3, hi: 2 }
    ] };
  L.dbreak = { lights: [[560, 300, 360, '255,224,170'], [1000, 300, 360, '255,224,170'], [730, 720, 420, '255,230,190'], [1310, 520, 260, '170,220,255']], sh: { floor: '#74695c', wallCol: '#a39a88', band: '#6a7a6e', side: '#4a464c', seed: 19 },
    wall: function (g, r) { doorN(g, 1312, '\u6a2a\u5751'); poster(g, 180, 130, 110, 130, '\u4f11\u61a9'); poster(g, 320, 150, 90, 110, '\u5b89\u5168'); clock(g, 760, 130); wallLamp(g, 560, 160); wallLamp(g, 1000, 160); },
    floor: function (g, r) { rect(g, 520, 560, 420, 300, 'rgba(70,90,60,.35)'); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; g.strokeRect(530, 570, 400, 280); },
    props: [
      { t: 'vending', x: 1260, y: 420, ins: { id: 'vend', lab: 'Look', fx: 'can', say: [['', 'The vending machine takes Ryo\u2019s coin and drops a can of hot barley tea. Then it drops a second one.'], ['ryo', 'One for you.'], ['aoi', '\u2026Thank you.']], give: 1 } },
      { t: 'table', x: 590, y: 680, w: 280, d: 110, cards: 1, ins: { id: 'cards', lab: 'Look', fx: 'cards', say: [['', 'A hanafuda game left mid-hand. The pot is a stack of ten-yen coins and one bus pass.']] } },
      { t: 'futon', x: 150, y: 820, w: 260, d: 120, solid: 1 },
      { t: 'table', x: 150, y: 480, w: 200, d: 80, kettle: 1, ins: { id: 'kettle', lab: 'Look', fx: 'steam', say: [['', 'The kettle\u2019s on. Somebody always keeps it on.']] } },
      { t: 'lockers', x: 1000, y: 920, w: 280, d: 34, n: 6, col: '#7a6a5a' }, { t: 'tv', x: 1060, y: 480, w: 140, d: 50 }
    ] };
  L.dtun = { lights: [[800, 300, 300, '255,150,60'], [300, 640, 300, '255,214,150'], [380, 240, 260, '255,214,150'], [1220, 240, 260, '255,214,150']], dark: 0.55, sh: { floor: '#565258', wall: 'brick', side: '#3a3036', seed: 20 },
    wall: function (g, r) { doorN(g, 175, '\u4f11\u61a9'); doorN(g, 1337, '\u7a4d\u8377'); /* the old subway arch */ g.fillStyle = '#0c0b10'; g.beginPath(); g.moveTo(520, WALL); g.lineTo(520, 160); g.arc(800, 160, 280, Math.PI, 0); g.lineTo(1080, WALL); g.closePath(); g.fill();
      g.strokeStyle = '#4a3428'; g.lineWidth = 16; g.beginPath(); g.arc(800, 160, 288, Math.PI, 0); g.stroke(); var gr = g.createRadialGradient(800, 260, 10, 800, 260, 260); gr.addColorStop(0, 'rgba(255,150,60,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(520, 0, 560, WALL);
      for (var i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,190,90,' + (0.7 - i * 0.1) + ')'; g.beginPath(); g.arc(800 + (i % 2 ? 60 : -60) * (1 - i / 6), 300 - i * 26, 6 - i * 0.7, 0, 7); g.fill(); } wallLamp(g, 380, 170); wallLamp(g, 1220, 170); },
    floor: function (g, r) { rails(g, 800, WALL - 10, SOUTH); for (var i = 0; i < 30; i++) { g.fillStyle = 'rgba(30,26,30,' + (0.2 + r() * 0.3) + ')'; g.beginPath(); g.ellipse(150 + r() * 1300, 380 + r() * 660, 6 + r() * 10, 4 + r() * 6, 0, 0, 7); g.fill(); } puddle(g, 600, 860, 80, 18); },
    props: [
      { t: 'lamp', x: 300, y: 600, solid: 0 },
      { t: 'drums', x: 140, y: 760, w: 140, d: 40, n: 2, cols: ['#5a4a3a', '#3a3a40'] }, { t: 'crates', x: 1240, y: 900, w: 220, d: 70, n: 2, hi: 2, col: '#6e5a44' },
      { t: 'cone', x: 640, y: 420, w: 32, d: 16 }, { t: 'cone', x: 930, y: 420, w: 32, d: 16 },
      { t: 'jack', x: 1200, y: 520, ins: { id: 'rails', lab: 'Look', fx: 'rumble', say: [['', 'Ryo puts a hand on the rail. Far down the dark, something heavy rolls. The rail hums under his palm.'], ['aoi', 'That line was closed before we were born.']] } }
    ] };
  L.dman = { lights: [[1040, 260, 300, '255,214,150'], [720, 720, 420, '255,220,150'], [600, 260, 420, '255,236,200']], sh: { floor: '#6a6460', wallCol: '#8e8a80', band: '#5a4e48', side: '#46424a', seed: 21 },
    wall: function (g, r) { doorN(g, 1125, '\u6a2a\u5751'); doorN(g, 1275, '\u6607\u964d'); board(g, 220, 70, 760, 230, r, '\u7a4d\u8377\u76ee\u9332 \u00b7 MANIFEST'); wallLamp(g, 1040, 150); },
    floor: function (g, r) { rect(g, 440, 600, 560, 240, 'rgba(80,40,36,.4)'); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; g.strokeRect(450, 610, 540, 220); },
    props: [
      { t: 'desk', x: 500, y: 700, w: 420, d: 100, H: 56, col: '#5a3e2e', papers: 6, lamp: 1, ledger: 1, ins: { id: 'ledger', lab: 'Look', fx: 'papers', say: [['', 'The night ledger. Every load is signed \u201cM.\u201d Every gray crate is signed nothing at all.'], ['aoi', 'He writes everything down. Except the part that matters.']] } },
      { t: 'filing', x: 140, y: 780, w: 256, d: 50, n: 4 },
      { t: 'safe', x: 1240, y: 640, w: 110, d: 80, ins: { id: 'safe', lab: 'Look', fx: 'rattle', say: [['', 'A squat old safe. Ryo tries the handle out of habit. Locked, obviously.']] } },
      { t: 'cartons', x: 1240, y: 930, w: 220, d: 50, n: 4, hi: 2 }
    ] };
  L.dant = { lights: [[360, 240, 300, '255,214,150'], [1260, 240, 300, '255,214,150'], [800, 600, 460, '255,226,170']], dark: 0.5, sh: { floor: '#5f5d62', wall: 'corr', wallCol: '#4a525a', side: '#38383f', seed: 22 },
    wall: function (g, r) { doorN(g, 175, '\u7a4d\u8377'); /* the freight-lift mouth to the shutter room */ rect(g, 500, 60, 600, 290, '#1e1e24'); for (var j = 0; j < 270; j += 12) rect(g, 512, 70 + j, 576, 11, j % 24 ? '#6e737b' : '#5e636b');
      hatch(g, 480, 40, 640, 22, r); hatch(g, 480, 340, 640, 16, r); rect(g, 480, 40, 22, 310, '#e0b02a'); rect(g, 1098, 40, 22, 310, '#e0b02a'); sign(g, 690, 6, 220, 30, '#c33a2a', '\u6607\u964d\u6a5f \u00b7 LIFT', '#fff', 18);
      chain(g, 520, 70, 300); chain(g, 1080, 70, 300); wallLamp(g, 360, 150); wallLamp(g, 1260, 150); },
    floor: function (g, r) { hatch(g, 500, WALL + 10, 600, 50, r); lane(g, [[300, 600], [1300, 600]], '#e0b02a', 6, r); oil(g, 1000, 820, 60, r); },
    props: [
      { t: 'drums', x: 1180, y: 600, w: 280, d: 40, n: 4, cols: ['#a33a2a', '#2f5f8a'] }, { t: 'crates', x: 140, y: 820, w: 220, d: 70, n: 2, hi: 2 },
      { t: 'chainF', x: 820, y: 40, h: 0, solid: 0 },
      { t: 'pallet', x: 1180, y: 900, w: 200, d: 100, load: 1, ins: { id: 'hooks', lab: 'Look', fx: 'chain', say: [['', 'A lifting chain hangs over the pallet. Ryo knocks it. It swings, clinks, and takes a long time to stop.']] } }
    ] };
  L.dshut = { lights: [[200, 240, 300, '255,214,150'], [1400, 240, 300, '255,214,150'], [800, 300, 420, '220,220,240'], [800, 760, 460, '255,226,170']], dark: 0.5, sh: { floor: '#5a585e', wall: 'corr', wallCol: '#434b54', side: '#34343b', seed: 23 },
    wall: function (g, r, o) { /* the cargo-lift shutter */ rect(g, 340, 30, 920, 320, '#18181e'); for (var j = 0; j < 300; j += 12) { var gr = g.createLinearGradient(0, 40 + j, 0, 52 + j); gr.addColorStop(0, '#80858d'); gr.addColorStop(1, '#5d626a'); g.fillStyle = gr; g.fillRect(356, 40 + j, 888, 11); }
      grain(g, 356, 40, 888, 300, 1); hatch(g, 320, 14, 960, 24, r); rect(g, 320, 14, 24, 340, '#e0b02a'); rect(g, 1256, 14, 24, 340, '#e0b02a'); chain(g, 300, 40, 300); chain(g, 1300, 40, 300);
      sign(g, 650, 60, 300, 40, '#e8e2d0', '\u8ca8\u7269\u7528\u6607\u964d\u6a5f', '#2a2a30', 24);
      if (!o.sealed) { /* Kagero's gray seal on the sheet */ pool(g, 800, 200, 120, '170,170,190', 0.18); g.fillStyle = '#9a9aa6'; g.beginPath(); g.arc(800, 200, 40, 0, 7); g.fill(); g.strokeStyle = '#3a3a44'; g.lineWidth = 5; g.stroke();
        g.strokeStyle = '#5a5a66'; g.lineWidth = 3; g.beginPath(); g.arc(800, 200, 26, 0, 7); g.stroke(); jp(g, '\u5f71', 800, 202, 30, '#3a3a44'); rect(g, 860, 150, 120, 90, '#efe8d6'); for (var l = 0; l < 5; l++) line(g, 870, 166 + l * 14, 968, 166 + l * 14, 'rgba(40,40,50,.5)', 2); }
      else { g.strokeStyle = 'rgba(40,40,46,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(800, 200, 40, 0, 7); g.stroke(); g.fillStyle = 'rgba(30,30,36,.35)'; g.beginPath(); g.arc(800, 200, 38, 0, 7); g.fill(); }
      wallLamp(g, 200, 160); wallLamp(g, 1400, 160); },
    floor: function (g, r, o) { hatch(g, 340, WALL + 10, 920, 40, r); lane(g, [[200, 560], [1400, 560]], '#e0b02a', 6, r); oil(g, 640, 760, 60, r); oil(g, 980, 900, 50, r); for (var i = 0; i < 8; i++) { g.fillStyle = 'rgba(200,160,90,.35)'; g.fillRect(500 + r() * 600, 520 + r() * 400, 10, 3); }
      if (o.fate === 'leave') { g.fillStyle = '#e8b322'; g.beginPath(); g.ellipse(930, 820, 24, 16, 0.4, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); } /* his hard hat, rolled once and stopped */
      if (o.fate === 'notes') papers(g, 860, 800, 4, r); },
    props: [
      { t: 'drums', x: 140, y: 700, w: 210, d: 40, n: 3, cols: ['#a33a2a', '#2f5f8a', '#5a4a3a'] }, { t: 'crates', x: 140, y: 920, w: 220, d: 70, n: 2, hi: 2 },
      { t: 'crates', x: 1240, y: 700, w: 220, d: 70, n: 2, hi: 2, col: '#7a8a8e' }, { t: 'pallet', x: 1240, y: 920, w: 220, d: 100, load: 1 },
      { t: 'forklift', x: 1180, y: 450, lit: 0 }
    ] };
  /* ---------- paint / collision / interactables ---------- */
  function foot(a) { var f = P[a.t] && P[a.t].foot; if (f) return f(a); return [a.x, a.y, a.w || 60, a.d || 40]; }
  function paint(k, g, o) { var R = L[k]; if (!R) return false; o = o || {}; var r = shell(g, R.sh);
    if (R.floor) R.floor(g, rng(R.sh.seed * 7), o); if (R.wall) R.wall(g, rng(R.sh.seed * 13), o);
    var ps = R.props.slice().sort(function (A, B) { return (A.y + (A.d || 0)) - (B.y + (B.d || 0)); }); var rp = rng(R.sh.seed * 31);
    ps.forEach(function (a) { if (a.solid === 0 && !a.ins) return; var f = foot(a); soft(g, f[0], f[1] + f[3] * 0.25, f[2], f[3], 0.5); }); /* all contact shadows first, so a stack never darkens its own neighbours */
    NOSOFT = 1; ps.forEach(function (a) { try { P[a.t](g, a, rp); } catch (e) {} }); NOSOFT = 0;
    if (R.lights) { var lc = document.createElement('canvas'); lc.width = RW; lc.height = RH; var lg = lc.getContext('2d'); lg.fillStyle = 'rgba(6,6,14,' + (R.dark || 0.42) + ')'; lg.fillRect(0, 0, RW, RH); lg.globalCompositeOperation = 'destination-out';
      R.lights.forEach(function (Lt) { var gr = lg.createRadialGradient(Lt[0], Lt[1], 0, Lt[0], Lt[1], Lt[2]); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); lg.fillStyle = gr; lg.fillRect(Lt[0] - Lt[2], Lt[1] - Lt[2], Lt[2] * 2, Lt[2] * 2); });
      g.drawImage(lc, 0, 0); R.lights.forEach(function (Lt) { if (Lt[3]) pool(g, Lt[0], Lt[1], Lt[2] * 0.8, Lt[3], 0.14); }); }
    if (R.cold) { var gr = g.createLinearGradient(0, 0, 0, RH); gr.addColorStop(0, 'rgba(140,200,255,.16)'); gr.addColorStop(1, 'rgba(60,120,200,.12)'); g.fillStyle = gr; g.fillRect(0, 0, RW, RH); }
    vign(g, R.outdoor ? 0.62 : 0.5); return true; }
  function blocks(k) { var R = L[k]; if (!R) return null; var out = [];
    R.props.forEach(function (a) { if (a.solid === 0) return; var f = foot(a), up = a.vh != null ? a.vh : vh(a); /* the room is one flat canvas: block the strip the prop's body covers too, so nobody stands "behind" it */
      out.push([Math.round(f[0]), Math.round(Math.max(WALL - 28, f[1] - up)), Math.round(f[0] + f[2]), Math.round(f[1] + f[3])]); }); return out; }
  var VH = { crate: 60, crates: 60, cartons: 40, drum: 30, drums: 30, rack: 150, forklift: 120, jack: 0, desk: 20, bench: 10, lockers: 150, vending: 150, bike: 30, tires: 20, cone: 10,
    cage: 0, futon: 0, table: 10, tv: 40, workbench: 30, truck: 150, booth: 60, fence: 0, ice: 20, hang: 0, board: 0, filing: 80, safe: 40, hatchF: 0, rug: 0, lamp: 60, pegboard: 0, chainF: 0, cooler: 40, sofa: 20, pallet: 20 };
  function vh(a) { var b = VH[a.t] != null ? VH[a.t] : 30; if (a.H) b = Math.max(b, a.H * 0.7); if ((a.t === 'crates' || a.t === 'cartons') && a.hi) b *= Math.min(2, a.hi); return Math.min(170, b); }
  function items(k) { var R = L[k]; if (!R) return []; return R.props.filter(function (a) { return a.ins; }).map(function (a) { var f = foot(a); return { k: k, a: a, ins: a.ins, f: f }; }); }
  root.FFF_MDEP_ART = { v: 1, RW: RW, RH: RH, WALL: WALL, SOUTH: SOUTH, L: L, P: P, paint: paint, blocks: blocks, items: items, foot: foot };
})(typeof window !== 'undefined' ? window : this);
