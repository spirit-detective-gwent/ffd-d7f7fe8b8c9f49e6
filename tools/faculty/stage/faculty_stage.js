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
