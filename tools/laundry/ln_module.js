/* LAUNDRY_BEGIN v6568-laundry */
/* FFF_LN: the Coin Laundry on Gym Lane, next door to Kurogane Boxing (Erik, pt796u).
 * - Door in the laundry front (town [1380,2500,1480,2610]) opens a real room (c2_nq_laundry, painted in-engine via FFF_NQ.PAINT).
 * - Rei (npc_stall) works the counter inside; she is no longer on West Street.
 * - Opens when Genji, after the Four Corners talk, tells Ryo and Aoi the laundry next door needs help (e.ln.open).
 * - Work = baskets on Rei's counter shelf (0-3): 1 at opening, +1 per 2 streets taken after that, capped at 3. Saved in c2S().e.ln.
 * - One basket = one ~90 s laundry shift (sort / wash / dry / fold, three washers and two dryers to juggle). Pay ~3/order + tip, cap 25.
 *   With an empty shelf: one short pocket-change fold (a few yen) until the next basket comes in.
 * - Washer hum + thunks: one looped buffer on the game's own audio graph (AUDIO.st.ctx -> fx bus), only while Ryo is in the room.
 * Wraps only. The shift has its own rAF only while its overlay is open (world paused); no new always-running loop. */
(function (root) {
  try {
  if (typeof c2S !== 'function' || typeof INT === 'undefined' || !INT.c2_town || typeof C2R === 'undefined' || !root.FFF_NQ || !root.FFF_NQ.PAINT) { try { ev('world:ln:skip'); } catch (e0) {} return; }
  var LN = root.FFF_LN = { v: 1 };
  var INK = '#2a211c', CAP = 3, PAY_CAP = 25, POCKET_CAP = 3;
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function E() { var s = c2S(); s.e = s.e || {}; return s.e; }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused); }
  function sv() { try { save(); } catch (e) {} }
  function talk(lines, done) { W.dlg = true; W.path = []; try { stickEnd(); } catch (e) {} scene(null, lines, function () { W.dlg = false; if (done) done(); }); }
  function st() { return E().ln || null; }
  function isOpen() { var L = st(); return !!(L && L.open); }
  LN.isOpen = isOpen;

  /* ---------- streets + baskets ---------- */
  function streets() { var Q = root.FFF_QS, n = 0; if (!Q || !Q.ZONES) return 0; Q.ZONES.forEach(function (z) { try { if (z.won()) n++; } catch (e) {} }); return n; }
  LN.streets = streets;
  function unlock(why) {
    var e = E(); if (e.ln && e.ln.open) return e.ln;
    e.ln = { open: 1, b: 1, s0: streets(), m: 0, met: 0, shifts: 0, earned: 0, li: 0, pk: 0 };
    sv(); try { ev('world:ln:open:' + (why || '')); } catch (eV) {} return e.ln;
  }
  LN.unlock = unlock;
  /* +1 basket per 2 streets taken since the laundry opened; the counter shelf holds three, anything past that is turned away */
  function sync() {
    var L = st(); if (!L || !L.open) return 0;
    var m = Math.floor(Math.max(0, streets() - (L.s0 | 0)) / 2);
    if (m > (L.m | 0)) { var add = m - (L.m | 0); L.b = Math.min(CAP, (L.b | 0) + add); L.m = m; if (L.b > 0) L.pk = 0; sv(); try { ev('world:ln:basket:' + L.b); } catch (e) {} paintBaskets(); }
    if ((L.b | 0) > CAP) L.b = CAP; if ((L.b | 0) < 0) L.b = 0;
    return L.b | 0;
  }
  LN.sync = sync;
  LN.baskets = function () { var L = st(); return L ? (L.b | 0) : 0; };

  /* ---------- Genji's parting line ---------- */
  var PART = ['kurogane', 'Oh, and if you two need a little extra money while you\u2019re searching, the coin laundry next door\u2019s always looking for help.'];
  LN.PART = PART;
  /* the Four Corners split (c2lReport) appends this after Ryo and Aoi's street talk, then opens the laundry */
  LN.parting = function () { if (isOpen() || !on()) return []; return [PART.slice()]; };
  LN.afterParting = function () { if (!on()) return; unlock('genji'); };
  /* saves that are already past the map talk hear it the next time they talk to Genji in the gym, once */
  if (typeof c2Genji === 'function') {
    var gj0 = c2Genji;
    c2Genji = function () {
      try {
        var e = E();
        if (on() && room() === 'gym' && !isOpen() && e.c2lMap && e.called && !W.c2lesBusy) {
          talk([['kurogane', 'Before you two head out.'], PART.slice()], function () { unlock('genji-late'); });
          return;
        }
      } catch (eG) { try { ev('world:ln:err:genji:' + (eG && eG.message)); } catch (e2) {} }
      return gj0.apply(this, arguments);
    };
  }

  /* ---------- door + room ---------- */
  var RW = 1280, RH = 900;
  var DOOR = { r: [1380, 2500, 1480, 2610], at: [1430, 2640], to: 'laundry', out: [1430, 2650] };
  LN.DOOR = DOOR;
  LN.DOOR_FOOT = 2600; /* sun1 GGD-164: the façade's foot line; the sidewalk (walkable) starts at y 2610 */
  var id = 'c2_nq_laundry'; C2R.laundry = id;
  INT[id] = { id: id, n: 'Coin Laundry', w: RW, h: RH, src: 'world/nq_laundry.paint', tiles: 1, cell: 15, dg: 'c2', c2: 'laundry', deep: 1, safe: 1, mus: 'c2night', nq: 1, ln: 1,
    open: [[90, 250, 1190, 850], [580, 850, 700, 900]], 'in': [640, 820, 3], back: [640, 820, 3],
    block: [[95, 110, 200, 320], [200, 150, 580, 312], [580, 150, 790, 312], [790, 230, 1090, 408], [1090, 230, 1190, 330], [330, 462, 790, 560], [120, 728, 384, 800], [212, 532, 292, 598], [1110, 560, 1190, 690]],
    spots: [{ id: 'exit', r: [575, 850, 705, 900], at: [640, 870], face: 0 },
      { id: 'ln_rei', r: [960, 300, 1090, 420], at: [1024, 452], face: 3, lab: 'Talk' }] };
  INT[id].base = INT[id].block; if (typeof TAGS_IN !== 'undefined') TAGS_IN[id] = {};
  C2W.doors.nq_laundry = DOOR;
  if (typeof c2DoorOf === 'function') { var door0 = c2DoorOf; c2DoorOf = function (k) { if (k === 'laundry') return DOOR; return door0.apply(this, arguments); }; }
  if (typeof c2Surf === 'function') { var surf0 = c2Surf; c2Surf = function (x, y) { if (room() === 'laundry') return 'stone'; return surf0.apply(this, arguments); }; }
  INT.c2_town.spots.push({ id: 'ln_e_door', r: DOOR.r, at: DOOR.at, face: 3, lab: function () { return isOpen() ? 'Enter' : 'Closed'; } });
  if (typeof TRANS !== 'undefined') delete TRANS.ln_e_door;
  delete INT.c2_town.G;

  /* ---------- painter (handmade, Showa neighbourhood laundromat) ---------- */
  function box(g, x, y, w, h, f, lw, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r == null ? 6 : r); else g.rect(x, y, w, h); if (f) { g.fillStyle = f; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } }
  function circ(g, x, y, r, f, lw) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (f) { g.fillStyle = f; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } }
  function glow(g, x, y, r, col) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  function jp(g, s, x, y, px, col, al) { g.font = '900 ' + px + 'px "Hiragino Sans","Noto Sans CJK JP",system-ui,sans-serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
  function washer(g, x, y, w, h, n, run) {
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + w / 2, y + h + 4, w / 2, 8, 0, 0, 7); g.fill();
    box(g, x, y, w, h, '#ece8dc', 4, 8); box(g, x + 4, y + 4, w - 8, 26, '#d4cfc0', 2, 4);
    box(g, x + 10, y + 10, 26, 12, '#3a3f48', 0, 2); g.fillStyle = '#e0b23a'; g.fillRect(x + w - 30, y + 12, 18, 4); g.fillStyle = '#8a8f98'; g.fillRect(x + w - 30, y + 18, 18, 3);
    var cx = x + w / 2, cy = y + 30 + (h - 30) / 2 + 2, R = Math.min(w, h - 30) * 0.36;
    circ(g, cx, cy, R + 7, '#b9bcc2', 3); circ(g, cx, cy, R, run ? '#3f6f9a' : '#26303c', 3);
    if (run) { g.fillStyle = 'rgba(255,255,255,.55)'; for (var i = 0; i < 6; i++) { var a = i * 1.05 + n; circ(g, cx + Math.cos(a) * R * 0.5, cy + R * 0.25 + Math.sin(a) * R * 0.3, 5 + (i % 3) * 2, 'rgba(240,248,255,.7)'); } }
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R - 6, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
    jp(g, String(n), x + 23, y + 16, 10, '#7fe08a');
  }
  function dryer(g, x, y, w, h, lit) {
    box(g, x, y, w, h, '#d9d2c2', 4, 6); box(g, x + 6, y + 5, w - 12, 16, '#bdb4a2', 2, 3); g.fillStyle = '#c0392b'; g.fillRect(x + 10, y + 9, 10, 8); g.fillStyle = '#e0b23a'; g.fillRect(x + w - 26, y + 10, 16, 4);
    var cx = x + w / 2, cy = y + 21 + (h - 21) / 2, R = Math.min(w, h - 21) * 0.38;
    circ(g, cx, cy, R + 6, '#a8abb2', 3); circ(g, cx, cy, R, lit ? '#e8a050' : '#3a2e2a', 3);
    if (lit) { glow(g, cx, cy, R, 'rgba(255,220,150,.75)'); g.fillStyle = '#c0392b'; g.fillRect(cx - 10, cy + 2, 14, 8); g.fillStyle = '#3a6ea0'; g.fillRect(cx - 2, cy - 8, 14, 9); }
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R - 5, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
  }
  function basketArt(g, x, y, s, col) {
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, y + 22 * s, 34 * s, 7 * s, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x - 34 * s, y - 14 * s); g.lineTo(x + 34 * s, y - 14 * s); g.lineTo(x + 27 * s, y + 20 * s); g.lineTo(x - 27 * s, y + 20 * s); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    g.fillStyle = 'rgba(0,0,0,.25)'; for (var r = 0; r < 2; r++) for (var c = 0; c < 5; c++) box(g, x - 25 * s + c * 11 * s, y - 4 * s + r * 10 * s, 6 * s, 5 * s, 'rgba(0,0,0,.25)', 0, 2);
    /* clothes peeking out */
    g.beginPath(); g.ellipse(x - 10 * s, y - 16 * s, 14 * s, 7 * s, -0.2, 0, 7); g.fillStyle = '#f2efe6'; g.fill(); g.lineWidth = 2; g.stroke();
    g.beginPath(); g.ellipse(x + 10 * s, y - 17 * s, 13 * s, 6 * s, 0.25, 0, 7); g.fillStyle = '#3a6ea0'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(x + 2 * s, y - 21 * s, 9 * s, 5 * s, 0, 0, 7); g.fillStyle = '#c0392b'; g.fill(); g.stroke();
  }
  LN.basketArt = basketArt;
  function folded(g, x, y, w, col, n) { for (var i = 0; i < n; i++) { box(g, x, y - i * 9, w, 10, i % 2 ? col : shade(col), 2, 3); } }
  function shade(hex) { var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255; return 'rgb(' + Math.round(r * 0.82) + ',' + Math.round(gg * 0.82) + ',' + Math.round(b * 0.82) + ')'; }
  root.FFF_NQ.PAINT.laundry = function (g) {
    /* floor: Showa checker linoleum */
    for (var j = 230, b = 0; j < 850; j += 40, b++) for (var i = 90, a = 0; i < 1190; i += 40, a++) { g.fillStyle = (a + b) % 2 ? '#d9d3bd' : '#a9bfa4'; g.fillRect(i, j, 40, 40); }
    g.strokeStyle = 'rgba(0,0,0,.10)'; g.lineWidth = 1; for (var yy = 230; yy <= 850; yy += 40) { g.beginPath(); g.moveTo(90, yy); g.lineTo(1190, yy); g.stroke(); }
    /* back wall: mint tile below, cream plaster above */
    g.fillStyle = '#efe6cf'; g.fillRect(90, 0, 1100, 230); g.fillStyle = '#9cc7b4'; g.fillRect(90, 120, 1100, 110);
    g.strokeStyle = 'rgba(40,70,60,.25)'; for (var tx = 90; tx < 1190; tx += 22) { g.beginPath(); g.moveTo(tx, 120); g.lineTo(tx, 230); g.stroke(); } for (var ty = 120; ty < 230; ty += 22) { g.beginPath(); g.moveTo(90, ty); g.lineTo(1190, ty); g.stroke(); }
    g.fillStyle = '#6f9a88'; g.fillRect(90, 116, 1100, 6);
    /* fluorescent tubes */
    [[260, 18], [640, 18], [1000, 18]].forEach(function (p) { box(g, p[0] - 90, p[1], 180, 12, '#f8fbff', 2, 6); glow(g, p[0], p[1] + 40, 200, 'rgba(230,250,255,.18)'); });
    /* wall: price sign, clock, calendar, notice */
    box(g, 210, 34, 250, 70, '#fdf8ea', 3, 4); jp(g, '\u30b3\u30a4\u30f3\u30e9\u30f3\u30c9\u30ea\u30fc', 335, 52, 18, '#c0392b'); jp(g, '\u6d17\u6fef \u00a5200  \u4e7e\u71e5 10\u5206 \u00a5100', 335, 82, 14, INK);
    circ(g, 540, 64, 26, '#fdf8ea', 3); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(540, 64); g.lineTo(540, 46); g.moveTo(540, 64); g.lineTo(554, 70); g.stroke();
    box(g, 1100, 40, 60, 74, '#fdf8ea', 3, 2); g.fillStyle = '#c0392b'; g.fillRect(1100, 40, 60, 16); for (var cr = 0; cr < 4; cr++) for (var cc = 0; cc < 5; cc++) g.fillRect(1106 + cc * 10, 62 + cr * 12, 6, 6);
    box(g, 700, 44, 70, 52, '#f6e6a0', 2, 2); g.fillStyle = 'rgba(0,0,0,.35)'; for (var nl = 0; nl < 4; nl++) g.fillRect(708, 56 + nl * 9, 54 - nl * 6, 3);
    /* vending machine (decor), left corner */
    box(g, 100, 110, 96, 206, '#c23a32', 4, 6); box(g, 110, 122, 76, 96, '#d8eef4', 3, 3);
    for (var vr = 0; vr < 3; vr++) for (var vc = 0; vc < 4; vc++) { box(g, 115 + vc * 18, 128 + vr * 30, 13, 24, ['#3a6ea0', '#e0b23a', '#60b070', '#f2efe6'][(vr + vc) % 4], 2, 3); }
    for (var bt = 0; bt < 4; bt++) circ(g, 120 + bt * 18, 230, 5, '#ffe28a', 2);
    box(g, 116, 248, 64, 18, '#2a211c', 0, 3); box(g, 160, 276, 24, 26, '#2a211c', 0, 3); glow(g, 148, 170, 80, 'rgba(200,240,255,.22)');
    /* row of front-load washers */
    for (var w = 0; w < 4; w++) washer(g, 208 + w * 92, 158, 86, 150, w + 1, w === 1 || w === 2);
    /* stacked round-door dryers (two stacks of two) */
    for (var d = 0; d < 2; d++) { dryer(g, 590 + d * 98, 40, 92, 118, d === 0); dryer(g, 590 + d * 98, 160, 92, 148, d === 1); }
    /* Rei's counter: back shelf (soap), coin changer; the counter front + baskets are a y-sorted overlay so she stands behind it */
    box(g, 820, 120, 240, 16, '#7a5a3a', 3, 3); box(g, 820, 60, 240, 16, '#7a5a3a', 3, 3);
    [[832, '#5aa0e0'], [866, '#e070a8'], [900, '#60b070'], [960, '#5aa0e0'], [1000, '#f2efe6']].forEach(function (p) { box(g, p[0], 86, 26, 34, p[1], 2, 3); });
    [[840, '#e070a8'], [880, '#5aa0e0'], [930, '#e0b23a'], [990, '#60b070'], [1030, '#c0392b']].forEach(function (p) { box(g, p[0] - 10, 26, 22, 34, p[1], 2, 6); });
    /* behind-counter floor (worn boards) */
    for (var bb = 0; bb < 4; bb++) { g.fillStyle = bb % 2 ? '#8a6a4a' : '#7a5c40'; g.fillRect(800, 236 + bb * 22, 280, 22); }
    /* corner by the counter: a rubber plant, the mop bucket */
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(1140, 320, 34, 9, 0, 0, 7); g.fill(); box(g, 1118, 270, 44, 48, '#a0582e', 4, 6);
    ['#2f6b3a', '#3f8a4a', '#2a5a33'].forEach(function (c, i) { for (var k = 0; k < 5; k++) { var an = -Math.PI / 2 + (k - 2) * 0.45 + i * 0.12; g.beginPath(); g.ellipse(1140 + Math.cos(an) * 26, 236 + Math.sin(an) * 30, 9, 22, an + Math.PI / 2, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); } });
    box(g, 1122, 590, 56, 60, '#e0b23a', 4, 8); box(g, 1128, 596, 44, 10, '#6a8a9a', 0, 4); g.strokeStyle = '#7a5a3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(1170, 600); g.lineTo(1186, 540); g.stroke();
    /* long folding table with clothes */
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(340, 548, 450, 14);
    box(g, 330, 462, 460, 70, '#e8e2d2', 4, 6); box(g, 330, 526, 460, 22, '#b9b09c', 3, 4);
    [[346, 548], [774, 548]].forEach(function (p) { g.fillStyle = INK; g.fillRect(p[0] - 3, p[1], 6, 14); });
    folded(g, 352, 506, 70, '#f2efe6', 4); folded(g, 440, 506, 64, '#3a6ea0', 3); folded(g, 690, 506, 76, '#e070a8', 2);
    /* a shirt laid out mid-fold */
    g.save(); g.translate(590, 494); g.fillStyle = '#f7f4ea'; g.beginPath(); g.moveTo(-40, -22); g.lineTo(-18, -26); g.lineTo(-8, -18); g.lineTo(8, -18); g.lineTo(18, -26); g.lineTo(40, -22); g.lineTo(46, -6); g.lineTo(30, -2); g.lineTo(30, 24); g.lineTo(-30, 24); g.lineTo(-30, -2); g.lineTo(-46, -6); g.closePath(); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.restore();
    basketArt(g, 250, 560, 1, '#5aa0e0');
    /* bench + magazine, front-left */
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(126, 790, 258, 12);
    box(g, 120, 736, 264, 34, '#9a6a3e', 4, 4); box(g, 120, 766, 264, 14, '#7a5230', 3, 3); g.fillStyle = INK; g.fillRect(136, 780, 8, 18); g.fillRect(360, 780, 8, 18);
    box(g, 300, 740, 46, 24, '#f6e6a0', 2, 2); g.fillStyle = '#c0392b'; g.fillRect(304, 744, 20, 8);
    /* door mat */
    box(g, 584, 800, 112, 46, '#4a6a5a', 3, 4); jp(g, 'WELCOME', 640, 823, 12, 'rgba(255,255,255,.55)');
    glow(g, 640, 360, 520, 'rgba(255,250,230,.10)');
    /* shell walls */
    g.fillStyle = '#1b1820'; g.fillRect(0, 0, 90, RH); g.fillRect(RW - 90, 0, 90, RH); g.fillRect(0, 850, 580, 50); g.fillRect(700, 850, 580, 50);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(90, 230, RW - 180, 14);
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(90, 2, RW - 180, 848); g.fillStyle = 'rgba(255,240,200,.10)'; g.fillRect(580, 850, 120, 50);
    var vg = g.createRadialGradient(640, 520, 260, 640, 520, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,6,14,.32)'); g.fillStyle = vg; g.fillRect(0, 0, RW, RH);
  };

  /* counter front + coin changer + the baskets (0-3): one small canvas, z-sorted at the counter's front edge so Rei stands behind it */
  var BCV = null, BKEY = -1;
  function paintBaskets() {
    var m = document.getElementById('wimap'), el = document.getElementById('lnCounter');
    if (room() !== 'laundry' || !m) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    var n = LN.baskets();
    if (!BCV) { BCV = document.createElement('canvas'); BCV.width = 300; BCV.height = 200; BCV.id = 'lnCounter'; BCV.className = 'nqprop'; }
    if (BKEY !== n) {
      var g = BCV.getContext('2d'); g.clearRect(0, 0, 300, 200);
      /* counter: top at y 70-102, front 102-178 (local; world = +790, +230) */
      box(g, 10, 70, 280, 34, '#b98a5a', 4, 4); box(g, 14, 102, 272, 74, '#8a6040', 4, 4);
      g.fillStyle = 'rgba(0,0,0,.18)'; for (var p = 0; p < 4; p++) g.fillRect(30 + p * 66, 108, 4, 64);
      box(g, 40, 118, 220, 30, '#fdf8ea', 2, 3); jp(g, '\u53d7\u4ed8 \u00b7 COUNTER', 150, 133, 13, INK);
      /* three basket spots on the counter shelf, taped and numbered */
      [100, 162, 224].forEach(function (x, i) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(x - 28, 72, 56, 28); g.setLineDash([]); jp(g, String(i + 1), x, 86, 11, 'rgba(255,255,255,.7)'); });
      for (var i = 0; i < Math.min(CAP, n); i++) basketArt(g, 100 + i * 62, 70, 0.78, ['#5aa0e0', '#e070a8', '#60b070'][i]);
      /* coin changer on the left end */
      box(g, 18, 18, 44, 70, '#9aa1a8', 3, 4); box(g, 24, 26, 32, 18, '#2a3a48', 2, 2); jp(g, '\u4e21\u66ff', 40, 35, 10, '#7fe8ff'); box(g, 26, 52, 28, 8, '#2a211c', 0, 2); box(g, 24, 68, 32, 12, '#6a7078', 2, 3);
      BKEY = n;
    }
    BCV.dataset.n = String(n);
    BCV.style.cssText = 'position:absolute;left:790px;top:230px;width:300px;height:200px;pointer-events:none;z-index:' + (100 + 408);
    if (BCV.parentNode !== m) m.appendChild(BCV);
  }
  LN.paintBaskets = paintBaskets;

  /* door overlay on the laundry front: glass doors with a noren when open, a closed placard before */
  var DCV = {};
  function placeDoor() {
    /* sun1 GGD-164: the door sat in #wimap at z 2700, which is above the whole sprite layer (#wisp is its own stacking
     * context at z 2), so Ryo standing on the sidewalk under it vanished behind the glass. It belongs to the building:
     * same layer as the walkers and the other façade props, sorted by the wall's foot line (y 2600; the walkable lip starts at 2610). */
    var host = document.getElementById('wisp') || document.getElementById('wimap'), el = document.getElementById('lnDoor');
    if (room() !== 'town' || !on() || !host) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    var k = isOpen() ? 'open' : 'shut';
    if (el && el.dataset.k === k && el.parentNode === host) return;
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (!DCV[k]) {
      var c = DCV[k] = document.createElement('canvas'); c.width = 76; c.height = 96; var g = c.getContext('2d');
      box(g, 4, 18, 68, 76, '#3a4048', 3, 3); box(g, 9, 22, 28, 70, k === 'open' ? 'rgba(200,236,255,.85)' : 'rgba(120,140,160,.85)', 2, 2); box(g, 39, 22, 28, 70, k === 'open' ? 'rgba(200,236,255,.85)' : 'rgba(120,140,160,.85)', 2, 2);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(13, 26, 4, 60); g.fillRect(43, 26, 4, 60);
      if (k === 'open') { box(g, 0, 2, 76, 30, '#2b5f8a', 3, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(25, 2, 2, 30); g.fillRect(50, 2, 2, 30); jp(g, '\u30e9\u30f3\u30c9\u30ea\u30fc', 38, 17, 11, '#fdf8ea'); }
      else { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(26, 30); g.lineTo(38, 18); g.lineTo(50, 30); g.stroke(); box(g, 16, 30, 44, 26, '#fdf8ea', 2, 2); jp(g, '\u6e96\u5099\u4e2d', 38, 39, 10, '#c0392b'); jp(g, 'CLOSED', 38, 50, 8, INK); }
      c.className = 'nqprop'; c.id = 'lnDoor'; c.dataset.k = k;
    }
    var cv = DCV[k]; cv.style.cssText = 'position:absolute;left:1392px;top:2512px;width:76px;height:96px;pointer-events:none;z-index:' + (100 + LN.DOOR_FOOT);
    host.appendChild(cv);
  }
  LN.placeDoor = placeDoor;

  /* ---------- ambience: hum + thunks, only while in the room ---------- */
  var AMB = { buf: null, src: null, g: null };
  function ambBuf(c) {
    if (AMB.buf && AMB.buf.sampleRate === c.sampleRate) return AMB.buf;
    var sr = c.sampleRate, n = Math.floor(sr * 6), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), lp = 0, lp2 = 0, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; }
    for (var i = 0; i < n; i++) {
      var t = i / sr; lp += (rnd() - lp) * 0.02; lp2 += (lp - lp2) * 0.08;
      var hum = Math.sin(2 * Math.PI * 50 * t) * 0.20 + Math.sin(2 * Math.PI * 100 * t) * 0.07 + lp2 * 1.4;
      var th = 0; [1.3, 3.1, 4.6].forEach(function (t0, k) { var dt = t - t0; if (dt >= 0 && dt < 0.35) th += Math.sin(2 * Math.PI * (k === 1 ? 62 : 74) * dt) * Math.exp(-dt * 14) * (k === 1 ? 0.75 : 0.55); });
      d[i] = (hum * (0.85 + 0.15 * Math.sin(2 * Math.PI * t / 3)) + th) * 0.5;
    }
    var f = Math.floor(sr * 0.12); for (var j = 0; j < f; j++) { var a = j / f; d[j] = d[j] * a + d[n - f + j] * (1 - a); } /* seamless loop */
    return (AMB.buf = b);
  }
  function ambOn() {
    var A = root.AUDIO && root.AUDIO.st; if (!A || !A.ctx || A.sfxOn === false || AMB.src) return;
    try {
      var c = A.ctx, s = c.createBufferSource(), g = c.createGain(), vol = 0.16 * (A.sfxVol == null ? 1 : A.sfxVol);
      s.buffer = ambBuf(c); s.loop = true; g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.linearRampToValueAtTime(vol, c.currentTime + 0.8);
      s.connect(g); g.connect(A.fx || A.master); s.start(); AMB.src = s; AMB.g = g; ev('world:ln:amb:on');
    } catch (e) { AMB.src = null; }
  }
  function ambOff() {
    var A = root.AUDIO && root.AUDIO.st; if (!AMB.src) return;
    try { var c = A.ctx, t = c.currentTime; AMB.g.gain.cancelScheduledValues(t); AMB.g.gain.setValueAtTime(AMB.g.gain.value, t); AMB.g.gain.linearRampToValueAtTime(0.0001, t + 0.35); AMB.src.stop(t + 0.4); } catch (e) {}
    AMB.src = null; AMB.g = null; try { ev('world:ln:amb:off'); } catch (e2) {}
  }
  LN.amb = function () { return !!AMB.src; };
  /* synth one-shots on the same bus: a washer thunk, the counter bell, a soft wrong buzz */
  function blip(kind) {
    var A = root.AUDIO && root.AUDIO.st; if (!A || !A.ctx || A.sfxOn === false) return;
    try {
      var c = A.ctx, t = c.currentTime, v = (A.sfxVol == null ? 1 : A.sfxVol), bus = A.fx || A.master;
      var P = kind === 'bell' ? [[1318, 'triangle', 0.22, 0.9], [1975, 'sine', 0.10, 0.7]] : kind === 'thunk' ? [[70, 'sine', 0.5, 0.25], [140, 'triangle', 0.12, 0.12]] : kind === 'bad' ? [[150, 'square', 0.05, 0.18]] : kind === 'ok' ? [[880, 'triangle', 0.10, 0.12]] : [[660, 'triangle', 0.08, 0.08]];
      P.forEach(function (p) { var o = c.createOscillator(), g = c.createGain(); o.type = p[1]; o.frequency.value = p[0]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p[2] * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + p[3]); o.connect(g); g.connect(bus); o.start(t); o.stop(t + p[3] + 0.02); });
    } catch (e) {}
  }
  LN.blip = blip;

  /* ---------- people ---------- */
  var REI = null;
  function kill(s) { if (s && s.el && s.el.parentNode) s.el.remove(); if (s) s.gone = 1; }
  function popRoom() {
    if (room() !== 'laundry') { if (REI) { kill(REI); REI = null; } return; }
    if (REI && REI.el && REI.el.parentNode) { try { if (W.c2n) W.c2n.ln_rei = REI; } catch (e0) {} return; }
    REI = c2Npc('npc_stall', 1046, 322, Math.PI / 2); REI.el.dataset.npc = 'npc_stall'; REI.el.classList.add('lnrei'); REI.lnid = 'npc_stall';
    try { if (W.c2n) W.c2n.ln_rei = REI; } catch (e) {}
  }

  /* ---------- Rei ---------- */
  var REI_INTRO = [
    ['npc_stall', 'Genji sent you? Good. I\u2019m Rei. I run the counter.'],
    ['npc_stall', 'People drop a basket and go. While you\u2019re off doing whatever it is you two do, orders come back and pile up.'],
    ['npc_stall', 'This counter shelf holds three baskets. Past three, I turn people away. So a full shelf is all the work there is.'],
    ['npc_stall', 'One basket, one shift. Sort, wash, dry, fold, ring the bell. Pay\u2019s by the order. Perfect work gets a tip.'],
    ['ryo', 'Laundry. Fine. Money\u2019s money.'],
    ['aoi', 'Whites and colours. I\u2019m watching you, Ryo.']
  ];
  var REI_AFTER = [
    'Not bad. The Tanakas will never know whose hands were on their towels.',
    'Mrs. Oda tips in one-yen coins. Don\u2019t spend it all at once.',
    'Number three only thumps for people it likes. It thumped for you.',
    'I used to stitch long coats. Now I fold other people\u2019s shirts. Pays about the same.',
    'Fold like that again and I\u2019ll start charging the customers extra.'
  ];
  var REI_BAD = 'Rough one. The machines don\u2019t care, and the customers forget by Thursday.';
  var REI_POCKET = 'Shelf\u2019s empty. There\u2019s a lost-and-found pile if you want pocket change. A few yen, no more.';
  var REI_POCKET_DONE = 'That\u2019s all the lost-and-found I\u2019ve got. More baskets come in while you\u2019re out and about.';
  var REI_POCKET_PAID = 'There. Coins from the change tray. Don\u2019t tell the owner.';
  LN.LINES = { intro: REI_INTRO, after: REI_AFTER, bad: REI_BAD, pocket: REI_POCKET, pocketDone: REI_POCKET_DONE, pocketPaid: REI_POCKET_PAID };
  function reiFace() { try { return ptFace('npc_stall', 'Rei', IMG.npc_stall_fig); } catch (e) { return ''; } }
  function offer() {
    var L = st(), n = sync();
    if (n > 0) {
      W.dlg = true;
      dialog(reiFace() + '<div class="tw"><p class="q">\u201c' + (n === 1 ? 'One basket on the shelf.' : n + ' baskets on the shelf.') + ' Take a shift?\u201d</p><p class="vst"><span>Baskets <b>' + n + '/3</b></span><span>About 90 seconds \u00b7 \u00a5 per order</span></p></div>',
        [['Not now', function () { W.dlg = false; }], ['Take a shift', function () { W.dlg = false; startShift('shift'); }, 'hot']]);
      try { $('#wdlg').classList.add('scene'); ptLift(); } catch (e) {}
      return;
    }
    if (!L.pk) {
      W.dlg = true;
      dialog(reiFace() + '<div class="tw"><p class="q">\u201c' + REI_POCKET + '\u201d</p><p class="vst"><span>Baskets <b>0/3</b></span><span>Fold three things \u00b7 a few yen</span></p></div>',
        [['Not now', function () { W.dlg = false; }], ['Fold a few', function () { W.dlg = false; startShift('pocket'); }, 'hot']]);
      try { $('#wdlg').classList.add('scene'); ptLift(); } catch (e) {}
      return;
    }
    talk([['npc_stall', REI_POCKET_DONE]]);
  }
  function reiTalk() {
    if (busy() && !W.dlg) return true;
    var L = st(); if (!L || !L.open) { talk([['npc_stall', 'We\u2019re not hiring today. Come back some other time.']]); return true; }
    sync();
    if (!L.met) { talk(REI_INTRO, function () { L.met = 1; sv(); try { ev('world:ln:met'); } catch (e) {} offer(); }); return true; }
    offer(); return true;
  }
  LN.reiTalk = reiTalk;
  function afterLine(res) {
    var L = st();
    if (res.mode === 'pocket') return res.pay > 0 ? REI_POCKET_PAID : REI_BAD;
    if (res.done === 0) return REI_BAD;
    var s = REI_AFTER[(L.li | 0) % REI_AFTER.length]; L.li = ((L.li | 0) + 1) % REI_AFTER.length; sv(); return s;
  }
  LN.afterLine = afterLine;

  /* ---------- pay ---------- */
  function orderPay(o) {
    var q = o.q || {}, severe = !!(q.pink || q.shrunk || q.damp), clean = !severe && !q.soap && !q.cyc && !q.sort && !(q.wrinkle > 0);
    var base = severe ? 2 : 3, tip = clean ? (o.left / o.pat > 0.5 ? 2 : 1) : 0;
    return { base: base, tip: tip, total: base + tip, clean: clean };
  }
  LN.orderPay = orderPay;
  function shiftPay(list) { var t = 0; (list || []).forEach(function (o) { t += orderPay(o).total; }); return Math.max(0, Math.min(PAY_CAP, t)); }
  LN.shiftPay = shiftPay;
  function pocketPay(clean, total) { if (!total) return 0; return Math.max(1, Math.min(POCKET_CAP, clean >= total ? 3 : clean >= 1 ? 2 : 1)); }
  LN.pocketPay = pocketPay;
  LN.CAP = CAP; LN.PAY_CAP = PAY_CAP; LN.POCKET_CAP = POCKET_CAP;

  /* ---------- the shift ---------- */
  var RUN = null;
  function startShift(mode) {
    var L = st(); if (!L || !L.open || RUN) return false;
    if (mode === 'shift') { if (sync() <= 0) return false; L.b = Math.max(0, (L.b | 0) - 1); sv(); paintBaskets(); }
    else { if (L.pk || (L.b | 0) > 0) return false; L.pk = 1; sv(); }
    try { ev('world:ln:shift:start:' + mode); } catch (e) {}
    shift(mode, function (res) {
      var Lx = st(); Lx.shifts = (Lx.shifts | 0) + (mode === 'shift' ? 1 : 0); Lx.earned = (Lx.earned | 0) + res.pay; sv();
      setTimeout(function () { talk([['npc_stall', afterLine(res)]]); }, 260);
    });
    return true;
  }
  LN.start = startShift;

  var SOAP = [['POWDER', '#4f8fd0', '\u7c89'], ['LIQUID', '#d0609a', '\u6db2'], ['WOOL', '#4fa060', '\u6bdb']];
  var CYC = [['HOT', '#d8553a'], ['WARM', '#d8962e'], ['COLD', '#3f8fc8']];
  var WHO = ['Mrs. Oda', 'Mr. Tanaka', 'Granny Ume', 'Kenji', 'Mrs. Sato', 'Taxi Goro', 'Miss Hana', 'Old Iwata'];
  var PW = [['shirt', '#f4f1e8'], ['towel', '#f4f1e8'], ['sheet', '#eef1f4'], ['vest', '#f7f4ea']];
  var PC = [['jeans', '#3a5f8f'], ['tee', '#2f8a6a'], ['sweater', '#8a4a9a'], ['skirt', '#d8962e'], ['tee', '#c06a2a']];
  var ARW = ['L', 'R', 'U', 'D'];
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function shift(mode, onDone) {
    var POCKET = mode === 'pocket', R = rng(LN.seed != null ? LN.seed : (Date.now() & 0x7fffffff));
    var T_END = POCKET ? 22 : 90, ARR = POCKET ? [] : [0, 4, 22, 40, 56], PAT = 62, WASH = 9, DRY = 7, GW = [0.62, 0.82];
    var S = { t: 0, warp: 0, orders: [], next: 0, wash: [null, null, null], dry: [null, null], ready: [], sortO: null, sortI: 0, foldQ: [], foldO: null, foldI: 0, foldA: 0, pat: [], fb: [], pick: null, over: false, res: null, pocketClean: 0, pocketN: 0, pay: 0, left: 0 };
    function pick(arr) { return arr[Math.floor(R() * arr.length)]; }
    function newOrder(n) {
      var load = R() < 0.5 ? 'W' : 'C', items = [], k;
      for (k = 0; k < 3; k++) { var p = pick(load === 'W' ? PW : PC); items.push({ k: p[0], col: p[1], white: load === 'W' }); }
      if (load === 'W' && R() < 0.6) items.splice(1 + Math.floor(R() * 3), 0, { k: 'sock', col: '#d23a2e', white: false, red: 1 });
      else if (load === 'C' && R() < 0.35) items.splice(1 + Math.floor(R() * 3), 0, { k: 'shirt', col: '#f4f1e8', white: true });
      var soap = load === 'W' ? (R() < 0.6 ? 0 : 1) : (R() < 0.5 ? 1 : R() < 0.6 ? 2 : 0), cyc = load === 'W' ? (R() < 0.6 ? 0 : 1) : (R() < 0.6 ? 2 : 1);
      return { n: n, who: WHO[(n * 3 + Math.floor(R() * 8)) % WHO.length], load: load, soap: soap, cyc: cyc, items: items, keep: [], pat: PAT, left: PAT, stage: 'wait', q: { wrinkle: 0 } };
    }
    if (POCKET) { S.foldO = { n: 0, who: 'Lost & found', items: [{ k: 'towel', col: '#f4f1e8' }, { k: 'tee', col: '#2f8a6a' }, { k: 'shirt', col: '#f4f1e8' }], q: { wrinkle: 0 }, stage: 'fold', pocket: 1 }; S.foldO.keep = S.foldO.items.slice(); S.pocketN = 3; newPat(); }
    function active() { return S.orders.filter(function (o) { return o.stage !== 'done' && o.stage !== 'gone'; }); }
    function fb(s, c, x, y) { S.fb.push({ s: s, c: c || '#fff', x: x, y: y, t: 0 }); }
    function newPat() { S.pat = []; for (var i = 0; i < 2; i++) { var a = pick(ARW); if (i && a === S.pat[0]) a = ARW[(ARW.indexOf(a) + 1 + Math.floor(R() * 3)) % 4]; S.pat.push(a); } S.foldA = 0; }
    /* ---- actions (also the test API) ---- */
    function flick(dir) {
      var o = S.sortO; if (!o || S.over) return false; var it = o.items[S.sortI]; if (!it) return false;
      var toWhite = dir === 'L', ok = toWhite === !!it.white;
      if (o.load === 'W' && toWhite && it.red) { o.q.pink = 1; fb('PINK LOAD!', '#ff7ab8', 195, 520); blip('bad'); }
      else if (!ok) { o.q.sort = 1; fb('Wrong pile', '#ffb08a', toWhite ? 60 : 330, 540); blip('bad'); }
      else blip('ok');
      if ((o.load === 'W') === toWhite) o.keep.push(it); /* goes in the load */
      it.bin = dir; S.sortI++;
      if (S.sortI >= o.items.length) { o.stage = 'ready'; S.ready.push(o); S.sortO = null; S.sortI = 0; fb('Load #' + o.n + ' sorted', '#bfffd0', 195, 600); }
      return true;
    }
    function washer(i) {
      if (S.over || S.pick) return false; var w = S.wash[i];
      if (!w) { var o = S.ready.shift(); if (!o) { fb('Sort a load first', '#ffe08a', 70 + i * 127, 250); blip('bad'); return false; } S.wash[i] = { o: o, t: -1 }; o.stage = 'load'; S.pick = { wi: i, step: 0, o: o }; blip('ok'); return true; }
      if (w.t >= 0 && w.t >= WASH) {
        var di = S.dry[0] ? (S.dry[1] ? -1 : 1) : 0; if (di < 0) { fb('Dryers full', '#ffe08a', 70 + i * 127, 250); blip('bad'); return false; }
        S.dry[di] = { o: w.o, k: 0 }; w.o.stage = 'dry'; S.wash[i] = null; blip('thunk'); return true;
      }
      return false;
    }
    function choose(n) {
      var P = S.pick; if (!P || S.over) return false; var o = P.o;
      if (P.step === 0) { P.soap = n; if (n !== o.soap) o.q.soap = 1; P.step = 1; blip(n === o.soap ? 'ok' : 'bad'); return true; }
      if (n !== o.cyc) o.q.cyc = 1; blip(n === o.cyc ? 'ok' : 'bad');
      var w = S.wash[P.wi]; if (w) { w.t = 0; o.stage = 'wash'; } S.pick = null; return true;
    }
    function pull(i, auto) {
      var d = S.dry[i]; if (!d || S.over) return false; var o = d.o, k = d.k;
      if (k < GW[0]) { o.q.damp = 1; fb('Damp!', '#9fd8ff', 70 + i * 127, 400); blip('bad'); }
      else if (k > GW[1]) { o.q.shrunk = 1; fb(auto ? 'Shrunk! (left in)' : 'Shrunk!', '#ffb08a', 70 + i * 127, 400); blip('bad'); }
      else { fb('Just right', '#bfffd0', 70 + i * 127, 400); blip('ok'); }
      o.stage = 'dried'; S.foldQ.push(o); S.dry[i] = null; return true;
    }
    function dryer(i) { return pull(i, false); }
    function swipe(dir) {
      var o = S.foldO; if (!o || S.over || o.stage !== 'fold') return false;
      var want = S.pat[S.foldA];
      if (dir !== want) { o.q.wrinkle = (o.q.wrinkle | 0) + 1; o.wr = (o.wr | 0) + 1; fb('Wrinkled', '#ffb08a', 120, 700); blip('bad'); } else blip('ok');
      S.foldA++;
      if (S.foldA >= S.pat.length) {
        if (o.pocket) { if (!o.wr) S.pocketClean++; o.wr = 0; }
        o.wr = 0; S.foldI++;
        if (S.foldI >= o.keep.length) { o.stage = o.pocket ? 'ring' : 'bag'; S.pat = []; }
        else newPat();
      }
      return true;
    }
    function bag() { var o = S.foldO; if (!o || o.stage !== 'bag' || S.over) return false; o.stage = 'ring'; blip('ok'); return true; }
    function ring() {
      var o = S.foldO; if (!o || o.stage !== 'ring' || S.over) return false; blip('bell');
      if (o.pocket) { S.foldO = null; end(); return true; }
      o.stage = 'done'; var p = orderPay(o); o.paid = p.total; S.pay = shiftPay(S.orders.filter(function (q) { return q.stage === 'done'; }));
      fb('+\u00a5' + p.base + (p.tip ? '  tip +\u00a5' + p.tip : ''), '#ffe08a', 195, 690); S.foldO = null; S.foldI = 0; return true;
    }
    function warp(sec) { S.warp += sec; tick(); }
    function quit() { end(); }
    /* ---- clock: real time capped at 0.5 s a frame (a hidden tab does not fast-forward the shift), stepped in 0.2 s slices ---- */
    var lastF = performance.now();
    function tick() {
      var nowP = performance.now(), dt = Math.max(0, Math.min(0.5, (nowP - lastF) / 1000)) + S.warp; lastF = nowP; S.warp = 0;
      while (dt > 1e-6 && !S.over) { var hh = Math.min(0.2, dt); step(hh); dt -= hh; }
    }
    function step(dt) {
      S.t += dt;
      if (S.over) return;
      /* arrivals (max three tickets live) */
      while (S.next < ARR.length && S.t >= ARR[S.next] && active().length < 3) { var o = newOrder(S.next + 1); S.orders.push(o); S.next++; blip('tap'); }
      /* patience */
      S.orders.forEach(function (o) {
        if (o.stage === 'done' || o.stage === 'gone') return; o.left -= dt;
        if (o.left <= 0) { o.stage = 'gone'; S.left++; fb(o.who + ' left', '#ff9a9a', 195, 120);
          if (S.sortO === o) { S.sortO = null; S.sortI = 0; } S.ready = S.ready.filter(function (q) { return q !== o; }); S.foldQ = S.foldQ.filter(function (q) { return q !== o; });
          S.wash.forEach(function (w, i) { if (w && w.o === o) { S.wash[i] = null; if (S.pick && S.pick.o === o) S.pick = null; } }); S.dry.forEach(function (d, i) { if (d && d.o === o) S.dry[i] = null; });
          if (S.foldO === o) { S.foldO = null; S.foldI = 0; S.pat = []; } }
      });
      /* sort tray takes the oldest waiting basket */
      if (!S.sortO) { var w0 = S.orders.filter(function (o) { return o.stage === 'wait'; })[0]; if (w0) { S.sortO = w0; S.sortI = 0; w0.stage = 'sort'; } }
      /* machines */
      S.wash.forEach(function (w) { if (w && w.t >= 0 && w.t < WASH) { w.t += dt; if (w.t >= WASH) { blip('thunk'); fb('Washer done', '#bfe8ff', 195, 250); } } });
      S.dry.forEach(function (d, i) { if (d) { d.k += dt / DRY; if (d.k >= 1.08) pull(i, true); } });
      /* fold table takes the oldest dried load */
      if (!S.foldO && S.foldQ.length) { S.foldO = S.foldQ.shift(); S.foldO.stage = 'fold'; S.foldI = 0; if (!S.foldO.keep.length) S.foldO.keep = [{ k: 'towel', col: '#f4f1e8' }]; newPat(); }
      if (S.t >= T_END) { end(); return; }
      if (!POCKET && S.next >= ARR.length && !active().length) end();
    }
    function end() {
      if (S.over) return; S.over = true;
      var done = S.orders.filter(function (o) { return o.stage === 'done'; }), pay, res;
      if (POCKET) { pay = pocketPay(S.pocketClean, S.pocketN); res = { mode: 'pocket', pay: pay, clean: S.pocketClean, n: S.pocketN, done: S.pocketClean }; }
      else {
        pay = shiftPay(done); var tips = 0; done.forEach(function (o) { tips += orderPay(o).tip; });
        res = { mode: 'shift', pay: pay, done: done.length, total: S.orders.length, tips: tips, left: S.left, pink: S.orders.filter(function (o) { return o.q.pink; }).length, shrunk: S.orders.filter(function (o) { return o.q.shrunk; }).length, damp: S.orders.filter(function (o) { return o.q.damp; }).length, cap: PAY_CAP };
      }
      SAVE.items = (SAVE.items | 0) + pay; try { bumpItems(); } catch (e) {} try { hud(); } catch (e2) {} sv();
      if (pay) { try { AU.play('coins', { gain: 0.6 }); } catch (e3) {} }
      S.res = res; try { ev('world:ln:shift:end:' + res.mode + ':' + pay); } catch (e4) {}
      showResult();
    }
    /* ---- overlay ---- */
    var ov = document.createElement('div'); ov.id = 'lnShift'; ov.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:9500;background:#120c10;touch-action:none;-webkit-user-select:none;user-select:none';
    (document.body || document.documentElement).appendChild(ov); W.paused = true; W.dlg = true;
    /* the paused world is fully covered: stop painting it (visibility keeps layout) */
    var WV = document.getElementById('wv'), wvVis = WV ? WV.style.visibility : ''; if (WV) WV.style.visibility = 'hidden';
    var cv = document.createElement('canvas'); ov.appendChild(cv);
    var vw = innerWidth, vh = innerHeight, dpr = Math.min(2, root.devicePixelRatio || 1), sc = Math.min(vw / 390, vh / 844), ox = (vw - 390 * sc) / 2, oy = (vh - 844 * sc) / 2;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); cv.style.cssText = 'position:absolute;left:0;top:0;width:' + vw + 'px;height:' + vh + 'px';
    var g = cv.getContext('2d');
    function mkBtn(label, x, y, w, h, fn, id2) { var b = document.createElement('button'); b.textContent = label; if (id2) b.id = id2; b.style.cssText = 'position:absolute;left:' + (ox + x * sc) + 'px;top:' + (oy + y * sc) + 'px;width:' + Math.max(44, w * sc) + 'px;height:' + Math.max(44, h * sc) + 'px;border-radius:12px;border:3px solid #2a211c;background:#fdf8ea;color:#2a211c;font:900 ' + Math.round(15 * sc) + 'px system-ui,sans-serif;z-index:2'; b.addEventListener('click', function (e) { e.stopPropagation(); fn(); }); ov.appendChild(b); return b; }
    var stopB = mkBtn('Stop', 316, 6, 68, 44, function () { quit(); }, 'lnStop');
    /* static plate */
    var plate = document.createElement('canvas'); plate.width = cv.width; plate.height = cv.height; var p = plate.getContext('2d');
    p.fillStyle = '#1a1418'; p.fillRect(0, 0, plate.width, plate.height); p.setTransform(dpr * sc, 0, 0, dpr * sc, ox * dpr, oy * dpr);
    for (var yy = 0; yy < 844; yy += 30) for (var xx = 0, a = 0; xx < 390; xx += 30, a++) { p.fillStyle = ((xx / 30 + yy / 30) | 0) % 2 ? '#d9d3bd' : '#a9bfa4'; p.fillRect(xx, yy, 30, 30); }
    p.fillStyle = 'rgba(20,14,18,.55)'; p.fillRect(0, 0, 390, 844);
    box(p, 4, 4, 382, 48, '#fdf8ea', 3, 10); jp(p, POCKET ? 'POCKET CHANGE' : '\u30b3\u30a4\u30f3\u30e9\u30f3\u30c9\u30ea\u30fc \u00b7 SHIFT', 12, 18, 13, '#c0392b', 'left');
    if (!POCKET) {
      box(p, 4, 58, 382, 116, 'rgba(60,40,30,.75)', 3, 10); jp(p, 'TICKETS', 12, 66, 9, '#f6e6a0', 'left');
      box(p, 4, 180, 382, 144, 'rgba(70,90,100,.65)', 3, 10); jp(p, 'WASHERS \u00b7 tap empty to load', 12, 188, 9, '#dff4ff', 'left');
      box(p, 4, 330, 382, 134, 'rgba(100,70,50,.65)', 3, 10); jp(p, 'DRYERS \u00b7 pull in the green', 12, 338, 9, '#ffe7c8', 'left');
      box(p, 262, 352, 118, 104, 'rgba(0,0,0,.25)', 2, 8); jp(p, 'SORTED', 321, 362, 9, '#bfffd0');
      box(p, 4, 470, 382, 182, 'rgba(50,70,60,.65)', 3, 10); jp(p, 'SORT \u00b7 flick \u2190 whites  colours \u2192', 12, 478, 9, '#d8ffe8', 'left');
      box(p, 10, 492, 98, 152, '#f2efe6', 3, 10); jp(p, 'WHITES', 59, 506, 12, INK); box(p, 282, 492, 98, 152, '#4a6a9a', 3, 10); jp(p, 'COLOURS', 331, 506, 12, '#fdf8ea');
      basketArt(p, 59, 610, 0.9, '#e8e2d2'); basketArt(p, 331, 610, 0.9, '#d0609a');
    }
    var FY = POCKET ? 300 : 658;
    box(p, 4, FY, 382, POCKET ? 420 : 182, 'rgba(120,100,70,.7)', 3, 10); jp(p, 'FOLD \u00b7 swipe the arrows', 12, FY + 8, 9, '#fff2d0', 'left');
    box(p, 12, FY + 22, 228, POCKET ? 300 : 152, '#e8e2d2', 3, 8);
    if (POCKET) { jp(p, 'Rei: \u201cThree from the lost-and-found. Fold them neat.\u201d', 195, 220, 12, '#fdf8ea'); }
    p.setTransform(1, 0, 0, 1, 0, 0);
    /* buttons on canvas: bag + ring (drawn, hit-tested; 116x56 and 116x60 logical) */
    var BAG = POCKET ? null : [250, FY + 26, 128, 62], RING = POCKET ? [250, FY + 230, 128, 80] : [250, FY + 100, 128, 68];
    function inR(r, x, y) { return r && x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]; }
    var WR = [[10, 198, 118, 122], [137, 198, 118, 122], [264, 198, 118, 122]], DR = [[10, 348, 118, 110], [137, 348, 118, 110]];
    var PK = [[14, 196, 118, 58], [136, 196, 118, 58], [258, 196, 118, 58]], PK2 = [[14, 262, 118, 58], [136, 262, 118, 58], [258, 262, 118, 58]];
    /* ---- input ---- */
    var down = null;
    function lp(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / sc, (e.clientY - r.top - oy) / sc]; }
    function onDown(e) { if (S.over) return; e.preventDefault(); down = lp(e); down.t = performance.now(); }
    function onUp(e) {
      if (!down || S.over) { down = null; return; } var q = lp(e), dx = q[0] - down[0], dy = q[1] - down[1], d0 = down; down = null;
      if (Math.hypot(dx, dy) > 26) {
        var dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'L' : 'R') : (dy < 0 ? 'U' : 'D');
        if (!POCKET && d0[1] >= 470 && d0[1] < 652) { if (dir === 'L' || dir === 'R') flick(dir); return; }
        if (d0[1] >= FY) { swipe(dir); return; }
        return;
      }
      tap(d0[0], d0[1]);
    }
    function tap(x, y) {
      if (S.pick) { var row = S.pick.step === 0 ? PK : PK2; for (var i = 0; i < 3; i++) if (inR(row[i], x, y)) { choose(i); return; } return; }
      if (!POCKET) { for (var w = 0; w < 3; w++) if (inR(WR[w], x, y)) { washer(w); return; } for (var d = 0; d < 2; d++) if (inR(DR[d], x, y)) { dryer(d); return; } }
      if (inR(BAG, x, y)) { bag(); return; } if (inR(RING, x, y)) { ring(); return; }
    }
    function key(e) { var k = e.key, m = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }; if (S.over) return; if (m[k]) { e.preventDefault(); if (S.sortO && (k === 'ArrowLeft' || k === 'ArrowRight') && !(S.foldO && S.foldO.stage === 'fold' && e.shiftKey)) flick(m[k]); else swipe(m[k]); } if (k === 'Escape') quit(); }
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', function () { down = null; }); document.addEventListener('keydown', key);
    /* ---- drawing ---- */
    function L(x) { return x; }
    function piece(g2, it, x, y, s) {
      g2.save(); g2.translate(x, y); g2.scale(s, s); g2.fillStyle = it.col; g2.strokeStyle = INK; g2.lineWidth = 3; g2.beginPath();
      var k = it.k;
      if (k === 'shirt' || k === 'tee' || k === 'sweater') { g2.moveTo(-34, -22); g2.lineTo(-14, -28); g2.lineTo(-6, -20); g2.lineTo(6, -20); g2.lineTo(14, -28); g2.lineTo(34, -22); g2.lineTo(44, -2); g2.lineTo(28, 4); g2.lineTo(28, 30); g2.lineTo(-28, 30); g2.lineTo(-28, 4); g2.lineTo(-44, -2); g2.closePath(); }
      else if (k === 'vest') { g2.moveTo(-14, -30); g2.lineTo(-8, -30); g2.quadraticCurveTo(0, -16, 8, -30); g2.lineTo(14, -30); g2.lineTo(26, -8); g2.lineTo(26, 30); g2.lineTo(-26, 30); g2.lineTo(-26, -8); g2.closePath(); }
      else if (k === 'towel' || k === 'sheet') { g2.rect(k === 'sheet' ? -44 : -36, -26, k === 'sheet' ? 88 : 72, 52); }
      else if (k === 'jeans') { g2.moveTo(-26, -30); g2.lineTo(26, -30); g2.lineTo(30, 32); g2.lineTo(8, 32); g2.lineTo(0, -2); g2.lineTo(-8, 32); g2.lineTo(-30, 32); g2.closePath(); }
      else if (k === 'skirt') { g2.moveTo(-18, -24); g2.lineTo(18, -24); g2.lineTo(34, 26); g2.lineTo(-34, 26); g2.closePath(); }
      else if (k === 'sock') { g2.moveTo(-10, -30); g2.lineTo(8, -30); g2.lineTo(8, 8); g2.lineTo(26, 14); g2.lineTo(24, 30); g2.lineTo(-10, 26); g2.closePath(); }
      g2.fill(); g2.stroke();
      if (k === 'towel') { g2.fillStyle = 'rgba(80,140,200,.5)'; g2.fillRect(-36, -18, 72, 6); g2.fillRect(-36, 12, 72, 6); }
      if (k === 'sweater') { g2.strokeStyle = 'rgba(0,0,0,.25)'; for (var r = -12; r < 30; r += 8) { g2.beginPath(); g2.moveTo(-26, r); g2.lineTo(26, r); g2.stroke(); } }
      if (k === 'shirt') { g2.fillStyle = INK; for (var bt = 0; bt < 3; bt++) { g2.beginPath(); g2.arc(0, -10 + bt * 12, 2, 0, 7); g2.fill(); } }
      if (k === 'jeans') { g2.strokeStyle = 'rgba(255,220,140,.6)'; g2.lineWidth = 2; g2.beginPath(); g2.moveTo(-22, -22); g2.lineTo(22, -22); g2.stroke(); }
      g2.restore();
    }
    function arrow(g2, dir, x, y, on1, done1) {
      g2.save(); g2.translate(x, y); g2.rotate({ R: 0, D: Math.PI / 2, L: Math.PI, U: -Math.PI / 2 }[dir]);
      g2.beginPath(); g2.moveTo(-18, -8); g2.lineTo(4, -8); g2.lineTo(4, -18); g2.lineTo(22, 0); g2.lineTo(4, 18); g2.lineTo(4, 8); g2.lineTo(-18, 8); g2.closePath();
      g2.fillStyle = done1 ? '#7ad890' : on1 ? '#ffd860' : 'rgba(255,255,255,.45)'; g2.fill(); g2.lineWidth = 3; g2.strokeStyle = INK; g2.stroke(); g2.restore();
    }
    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(plate, 0, 0);
      g.setTransform(dpr * sc, 0, 0, dpr * sc, ox * dpr, oy * dpr);
      var left = Math.max(0, T_END - S.t);
      jp(g, Math.ceil(left) + 's', 200, 30, 18, left < 15 ? '#c0392b' : INK); if (!POCKET) jp(g, '\u00a5' + S.pay, 270, 30, 18, '#2a7a3a');
      if (!POCKET) {
        /* tickets */
        var tk = active().slice(0, 3);
        for (var i = 0; i < 3; i++) {
          var x = 10 + i * 126, y = 76, o = tk[i];
          if (!o) { box(g, x, y, 118, 92, 'rgba(255,255,255,.08)', 0, 6); continue; }
          box(g, x, y, 118, 92, '#fdf8ea', 3, 6); jp(g, '#' + o.n + ' ' + o.who, x + 6, y + 12, 10, INK, 'left');
          box(g, x + 6, y + 22, 50, 18, o.load === 'W' ? '#f2efe6' : '#4a6a9a', 2, 4); jp(g, o.load === 'W' ? 'WHITES' : 'COLOURS', x + 31, y + 31, 8, o.load === 'W' ? INK : '#fff');
          box(g, x + 60, y + 22, 52, 18, SOAP[o.soap][1], 2, 4); jp(g, SOAP[o.soap][0], x + 86, y + 31, 8, '#fff');
          box(g, x + 6, y + 44, 50, 18, CYC[o.cyc][1], 2, 4); jp(g, CYC[o.cyc][0], x + 31, y + 53, 9, '#fff');
          jp(g, ({ wait: 'waiting', sort: 'sorting', ready: 'to wash', load: 'loading', wash: 'washing', dry: 'drying', dried: 'to fold', fold: 'folding', bag: 'folding', ring: 'ring!' })[o.stage] || o.stage, x + 86, y + 53, 9, '#5a4a3a');
          var f = Math.max(0, o.left / o.pat); box(g, x + 6, y + 70, 106, 12, '#e0d8c8', 2, 6); box(g, x + 6, y + 70, 106 * f, 12, f > 0.5 ? '#5ab86a' : f > 0.25 ? '#e0b23a' : '#d8553a', 0, 6);
        }
        if (S.next < ARR.length) jp(g, (ARR.length - S.next) + ' more today', 380, 66, 9, '#f6e6a0', 'right');
        /* washers */
        for (var w = 0; w < 3; w++) {
          var r = WR[w], m = S.wash[w], cx = r[0] + r[2] / 2, cy = r[1] + 64;
          box(g, r[0], r[1], r[2], r[3], '#ece8dc', 3, 8); box(g, r[0] + 4, r[1] + 4, r[2] - 8, 18, '#d4cfc0', 2, 4); jp(g, 'No.' + (w + 1), r[0] + 10, r[1] + 13, 9, INK, 'left');
          var run = m && m.t >= 0 && m.t < WASH, dn = m && m.t >= WASH;
          circ(g, cx, cy, 38, '#b9bcc2', 3); circ(g, cx, cy, 31, run ? '#3f6f9a' : dn ? '#6aa0c8' : '#26303c', 3);
          if (run) { var an = S.t * 5; for (var b = 0; b < 4; b++) circ(g, cx + Math.cos(an + b * 1.6) * 16, cy + Math.sin(an + b * 1.6) * 12, 6, 'rgba(240,248,255,.75)'); g.strokeStyle = '#7fe08a'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, 43, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (m.t / WASH)); g.stroke(); }
          if (m) jp(g, '#' + m.o.n, r[0] + r[2] - 10, r[1] + 13, 10, INK, 'right');
          if (dn) { if (((S.t * 3) | 0) % 2) box(g, r[0] + 6, r[1] + 102, r[2] - 12, 16, '#ffd860', 2, 6); jp(g, 'DONE \u2192 dryer', cx, r[1] + 110, 9, INK); }
          else if (m && m.t < 0) jp(g, 'soap + cycle', cx, r[1] + 110, 9, '#c0392b');
          else if (!m) jp(g, S.ready.length ? 'tap to load' : 'empty', cx, r[1] + 110, 9, S.ready.length ? '#2a7a3a' : '#8a8478');
        }
        /* dryers + gauge */
        for (var d = 0; d < 2; d++) {
          var q = DR[d], dd = S.dry[d], dx = q[0] + q[2] / 2, dy = q[1] + 46;
          box(g, q[0], q[1], q[2], q[3], '#d9d2c2', 3, 8); circ(g, dx, dy, 34, '#a8abb2', 3); circ(g, dx, dy, 27, dd ? '#e8a050' : '#3a2e2a', 3);
          if (dd) { var rot = S.t * 4; g.fillStyle = '#c0392b'; g.fillRect(dx + Math.cos(rot) * 10 - 6, dy + Math.sin(rot) * 10 - 4, 12, 8); g.fillStyle = '#f4f1e8'; g.fillRect(dx - Math.cos(rot) * 10 - 6, dy - Math.sin(rot) * 10 - 4, 12, 8); jp(g, '#' + dd.o.n, q[0] + q[2] - 8, q[1] + 10, 10, INK, 'right'); }
          var gx = q[0] + 8, gy = q[1] + 88, gw = q[2] - 16;
          box(g, gx, gy, gw, 14, '#3a2e2a', 2, 6); box(g, gx + gw * GW[0], gy + 1, gw * (GW[1] - GW[0]), 12, '#5ad86a', 0, 3);
          if (dd) { var nx = gx + gw * Math.min(1, dd.k); g.fillStyle = '#fff'; g.fillRect(nx - 2, gy - 4, 4, 22); jp(g, 'PULL', dx, q[1] + 10, 10, dd.k >= GW[0] && dd.k <= GW[1] ? '#2a7a3a' : '#8a5a3a'); }
          else jp(g, 'free', dx, q[1] + 10, 9, '#8a8478');
        }
        /* sorted loads waiting */
        S.ready.slice(0, 3).forEach(function (o, k) { var bx = 280 + k * 6, by = 376 + k * 22; box(g, bx, by, 82, 22, o.load === 'W' ? '#f2efe6' : '#4a6a9a', 2, 6); jp(g, '#' + o.n + ' ' + (o.load === 'W' ? 'whites' : 'colours'), bx + 41, by + 11, 9, o.load === 'W' ? INK : '#fff'); });
        /* sort tray */
        if (S.sortO) { var it = S.sortO.items[S.sortI]; jp(g, '#' + S.sortO.n + ' \u00b7 ' + (S.sortI + 1) + '/' + S.sortO.items.length, 195, 500, 11, '#fff'); if (it) { piece(g, it, 195, 566, 1.35); if (it.red) jp(g, 'red sock', 195, 628, 10, '#ffd0d0'); } jp(g, '\u2190  flick  \u2192', 195, 640, 10, 'rgba(255,255,255,.7)'); }
        else jp(g, active().length ? 'next basket\u2026' : 'no baskets waiting', 195, 566, 12, 'rgba(255,255,255,.7)');
      }
      /* fold */
      var fo = S.foldO, py = FY + 22 + (POCKET ? 150 : 76);
      if (fo) {
        var cur = fo.keep[S.foldI];
        jp(g, (fo.pocket ? 'Lost & found' : '#' + fo.n + ' ' + fo.who) + ' \u00b7 ' + Math.min(fo.keep.length, S.foldI + 1) + '/' + fo.keep.length, 126, FY + 34, 10, INK);
        if (fo.stage === 'fold' && cur) { piece(g, cur, 126, py + 6, POCKET ? 1.6 : 1.05); for (var a2 = 0; a2 < S.pat.length; a2++) arrow(g, S.pat[a2], 126 + (a2 - (S.pat.length - 1) / 2) * 58, POCKET ? py - 100 : py - 30, a2 === S.foldA, a2 < S.foldA); }
        else { box(g, 70, py - 24, 112, 56, '#c9a06a', 3, 8); jp(g, fo.stage === 'bag' ? 'folded \u2192 bag' : 'bagged \u2192 ring', 126, py + 4, 11, INK); }
        if (fo.q) { if (fo.q.pink) jp(g, 'pink load', 60, FY + 166, 9, '#d0609a'); if (fo.q.shrunk) jp(g, 'shrunk', 120, FY + 166, 9, '#c0392b'); if (fo.q.damp) jp(g, 'damp', 176, FY + 166, 9, '#3f8fc8'); }
      } else if (!POCKET) jp(g, S.foldQ.length ? '\u2026' : 'nothing dry yet', 126, py, 11, '#8a8478');
      if (BAG) { var bOn = fo && fo.stage === 'bag'; box(g, BAG[0], BAG[1], BAG[2], BAG[3], bOn ? '#ffd860' : '#9a9080', 3, 10); jp(g, '\u888b BAG', BAG[0] + BAG[2] / 2, BAG[1] + BAG[3] / 2, 15, INK); }
      var rOn = fo && fo.stage === 'ring'; box(g, RING[0], RING[1], RING[2], RING[3], rOn ? '#ffd860' : '#9a9080', 3, 10);
      circ(g, RING[0] + 34, RING[1] + RING[3] / 2, 16, rOn ? '#e0b23a' : '#7a7468', 3); jp(g, 'RING', RING[0] + 84, RING[1] + RING[3] / 2, 15, INK);
      /* soap / cycle picker */
      if (S.pick) {
        var o2 = S.pick.o; box(g, 8, 184, 374, 142, 'rgba(253,248,234,.97)', 3, 10);
        jp(g, 'No.' + (S.pick.wi + 1) + ' \u00b7 #' + o2.n + ' ' + (o2.load === 'W' ? 'whites' : 'colours') + ' \u00b7 ' + (S.pick.step === 0 ? 'which soap?' : 'which cycle?'), 195, 190, 11, INK);
        var row = S.pick.step === 0 ? PK : PK2, src = S.pick.step === 0 ? SOAP : CYC;
        for (var k2 = 0; k2 < 3; k2++) { var rb = row[k2]; box(g, rb[0], rb[1], rb[2], rb[3], src[k2][1], 3, 10); jp(g, src[k2][0], rb[0] + rb[2] / 2, rb[1] + rb[3] / 2, 15, '#fff'); }
        if (S.pick.step === 1) { var rs = PK[S.pick.soap]; box(g, rs[0], rs[1], rs[2], rs[3], SOAP[S.pick.soap][1], 3, 10); jp(g, SOAP[S.pick.soap][0] + ' \u2713', rs[0] + rs[2] / 2, rs[1] + rs[3] / 2, 14, '#fff'); }
      }
      /* floaters */
      for (var f2 = S.fb.length - 1; f2 >= 0; f2--) { var F = S.fb[f2]; F.t += 1 / 60; if (F.t > 0.9) { S.fb.splice(f2, 1); continue; } g.globalAlpha = 1 - F.t / 0.9; g.lineWidth = 4; g.strokeStyle = INK; g.font = '900 15px system-ui,sans-serif'; g.textAlign = 'center'; g.strokeText(F.s, F.x, F.y - F.t * 30); g.fillStyle = F.c; g.fillText(F.s, F.x, F.y - F.t * 30); g.globalAlpha = 1; }
    }
    function showResult() {
      if (stopB.parentNode) stopB.remove(); draw();
      var r = S.res; g.setTransform(dpr * sc, 0, 0, dpr * sc, ox * dpr, oy * dpr);
      g.fillStyle = 'rgba(10,6,12,.72)'; g.fillRect(-ox / sc, -oy / sc, vw / sc, vh / sc);
      box(g, 30, 190, 330, 420, '#fdf8ea', 4, 18); box(g, 30, 190, 330, 64, '#2b5f8a', 4, 18);
      jp(g, r.mode === 'pocket' ? 'POCKET CHANGE' : 'SHIFT DONE', 195, 222, 22, '#fdf8ea');
      var rows = r.mode === 'pocket' ? [['Folded neat', r.clean + ' / ' + r.n]] : [['Orders finished', r.done + ' / ' + r.total], ['Tips', '\u00a5' + r.tips], ['Walked out', String(r.left)], ['Pink loads', String(r.pink)], ['Shrunk / damp', r.shrunk + ' / ' + r.damp]];
      rows.forEach(function (q, i) { jp(g, q[0], 60, 286 + i * 34, 15, INK, 'left'); jp(g, q[1], 330, 286 + i * 34, 15, INK, 'right'); });
      g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(56, 470, 278, 3);
      jp(g, 'PAY', 60, 500, 18, INK, 'left'); jp(g, '\u00a5' + r.pay, 330, 500, 28, '#2a7a3a', 'right');
      if (r.mode !== 'pocket') jp(g, 'cap \u00a5' + PAY_CAP + ' a shift', 195, 534, 11, '#8a8478');
      mkBtn('Done', 120, 548, 150, 52, close, 'lnDone');
    }
    function close() {
      if (RUN && RUN.raf) cancelAnimationFrame(RUN.raf); RUN = null; LN.run = null;
      document.removeEventListener('keydown', key); if (ov.parentNode) ov.parentNode.removeChild(ov);
      plate.width = plate.height = 0; cv.width = cv.height = 0; if (WV) WV.style.visibility = wvVis; W.paused = false; W.dlg = false;
      if (onDone) onDone(S.res);
    }
    function frame() { if (!RUN) return; tick(); if (!S.over) { draw(); RUN.raf = requestAnimationFrame(frame); } }
    RUN = { raf: 0 };
    LN.run = { S: S, flick: flick, washer: washer, choose: choose, dryer: dryer, swipe: swipe, bag: bag, ring: ring, warp: warp, quit: quit, close: close, tick: tick, GW: GW, WASH: WASH, DRY: DRY };
    tick(); draw(); RUN.raf = requestAnimationFrame(frame);
  }
  LN.shift = shift;

  /* ---------- hooks ---------- */
  if (typeof c2Tags === 'function') {
    var tags0 = c2Tags;
    c2Tags = function (id2, D) {
      var out = tags0.apply(this, arguments);
      try { if (out) out = out.filter(function (t) { if (!t || !t.key) return true; if (t.key.indexOf(':ln_e_door') >= 0) return on(); if (t.key.indexOf(':ln_rei') >= 0) return room() === 'laundry'; return true; }); } catch (e) {}
      return out;
    };
  }
  if (typeof c2ActC === 'function') {
    var act0 = c2ActC;
    c2ActC = function (k, a) {
      try {
        if (a === 'ln_e_door') {
          if (!isOpen()) { talk([['ryo', 'Coin laundry. Shutter\u2019s half down.'], ['aoi', 'Closed sign. Some other time.']]); return true; }
          c2Enter('laundry'); return true;
        }
        if (a === 'ln_rei') { reiTalk(); return true; }
      } catch (e) { ev('world:ln:err:act:' + (e && e.message)); }
      return act0.apply(this, arguments);
    };
  }
  if (typeof c2Talk === 'function') {
    var tk0 = c2Talk;
    c2Talk = function (s) { try { var who = s && (s.lnid || (s.el && s.el.dataset && s.el.dataset.npc)); if (who === 'npc_stall' && room() === 'laundry') return reiTalk(); } catch (e) {} return tk0.apply(this, arguments); };
  }
  if (typeof c2Pop === 'function') {
    var pop0 = c2Pop;
    c2Pop = function () {
      pop0.apply(this, arguments);
      try { var k = room(); if (k === 'laundry') { sync(); popRoom(); BKEY = -1; paintBaskets(); ambOn(); } else { popRoom(); paintBaskets(); ambOff(); } placeDoor(); } catch (eP) { try { ev('world:ln:err:pop:' + (eP && eP.message)); } catch (e2) {} }
    };
  }
  if (typeof intExit === 'function') { var ix0 = intExit; intExit = function () { try { ambOff(); var el = document.getElementById('lnCounter'); if (el) el.remove(); } catch (e) {} return ix0.apply(this, arguments); }; }
  ev('world:ln:ready');
  } catch (eLN) { try { ev('world:ln:err:init:' + (eLN && eLN.message)); console.warn('LN init', eLN); } catch (e2) {} }
})(window);
/* LAUNDRY_END */
