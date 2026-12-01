/* Painted strike prototype: renderer + shot timelines (pure functions of time; shared by the engine hook and the dev harness).
 * Ryo art = the game's own painted board model: ryo_back clip frames (seen from behind) + the painted rear poses fff_hay / fff_punch.
 * No new character bitmaps: sprites are re-posed (placed, scaled, mirrored, time-sequenced) and FX are drawn in code. */
(function () {
  var root = typeof window !== 'undefined' ? window : this;
  /* ---------------- sprite table (source px of the painted sheets) ---------------- */
  var SP = {
    b0: { im: 'back', f: 0, ax: 90, ay: 246 }, b2: { im: 'back', f: 2, ax: 90, ay: 246, fist: [92, 40] }, b3: { im: 'back', f: 3, ax: 90, ay: 246, fist: [75, 22] },
    b4: { im: 'back', f: 4, ax: 90, ay: 246 }, b5: { im: 'back', f: 5, ax: 90, ay: 246 }, b6: { im: 'back', f: 6, ax: 92, ay: 247, head: [100, 66] }, b7: { im: 'back', f: 7, ax: 92, ay: 247, head: [86, 72] },
    b16: { im: 'back', f: 16, ax: 90, ay: 246, fist: [92, 58], head: [92, 78] }, b17: { im: 'back', f: 17, ax: 90, ay: 246, fist: [113, 52], head: [83, 80] }, b18: { im: 'back', f: 18, ax: 90, ay: 246, fist: [150, 45], head: [78, 84] },
    hay: { im: 'hay', ax: 95, ay: 244, fist: [140, 128], fist2: [53, 42], head: [118, 74], k: 0.897 },
    punch: { im: 'punch', ax: 85, ay: 246, fist: [157, 35], head: [95, 52], k: 0.897 }
  };
  var FOE = { bully1: { fx: 0.57, fy: 0.096, nk: 0.15 } }, FOE0 = { fx: 0.52, fy: 0.1, nk: 0.17 };
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  var E = { o: function (t) { return 1 - (1 - t) * (1 - t); }, o3: function (t) { return 1 - Math.pow(1 - t, 3); }, i: function (t) { return t * t; }, io: function (t) { return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }, l: function (t) { return t; } };
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  /* ---------------- sprite drawing ---------------- */
  function srcRect(R, sp) { var im = R[sp.im]; if (sp.im === 'back') return { im: im, sx: sp.f * 180, sy: 0, sw: 180, sh: 250 }; return { im: im, sx: 0, sy: 0, sw: (im && (im.naturalWidth || im.width)) || 1, sh: (im && (im.naturalHeight || im.height)) || 1 }; }
  /* draw sprite so that its anchor (ax,ay) lands at (x,y); s = px per source px; flip mirrors about the anchor */
  function drawSp(g, R, name, x, y, s, flip, alpha, up) {
    var sp = SP[name], r = srcRect(R, sp); if (!r.im) return; var im = (up && R['up_' + name]) || null;
    g.save(); g.globalAlpha *= alpha == null ? 1 : alpha; g.translate(x, y); if (flip) g.scale(-1, 1);
    if (im) g.drawImage(im, -sp.ax * s, -sp.ay * s, r.sw * s, r.sh * s); else g.drawImage(r.im, r.sx, r.sy, r.sw, r.sh, -sp.ax * s, -sp.ay * s, r.sw * s, r.sh * s);
    g.restore();
  }
  function ptOf(name, key, x, y, s, flip) { var sp = SP[name], p = sp[key] || [sp.ax, sp.ay - 200]; return [x + (flip ? -1 : 1) * (p[0] - sp.ax) * s, y + (p[1] - sp.ay) * s]; }
  /* ---------------- FX ---------------- */
  function fireAt(g, R, x, y, size, t, a, rot) {
    if (a <= 0.01 || size < 1) return; var k = Math.floor(t / 55) % 4, im = R['fire' + [1, 2, 3, 2][k]] || R.fire1, im2 = R['fire' + [3, 1, 2, 1][k]]; if (!im || !im.complete || !im.naturalWidth) return; if (!im2 || !im2.complete || !im2.naturalWidth) im2 = im; /* v6.5.70: not loaded yet / failed = no flame, never a throw */
    g.save(); g.globalAlpha *= a; g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate((rot || -1.9) + Math.sin(t / 37) * 0.12);
    g.drawImage(im, -size / 2, -size / 2, size, size); g.globalAlpha *= 0.55; g.drawImage(im2, -size * 0.36, -size * 0.36, size * 0.72, size * 0.72); g.restore();
    g.save(); g.globalAlpha *= a * 0.5; var gr = g.createRadialGradient(x, y, 0, x, y, size * 0.6); gr.addColorStop(0, 'rgba(255,176,64,.55)'); gr.addColorStop(1, 'rgba(255,106,42,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, size * 0.6, 0, 7); g.fill(); g.restore();
  }
  /* cel fox-fire impact burst: flat flame tongues (#ff6a2a / #ffb040 / #fff1c8) with an ink rim, + splatter */
  function burst(g, x, y, k, big, sd, sc0) {
    if (k <= 0 || k >= 1) return; var r = rnd(sd || 7), R0 = (sc0 || 1) * (big ? 120 : 62) * (0.35 + 0.65 * E.o3(Math.min(1, k * 2.2))), fade = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45, n = big ? 16 : 11;
    g.save(); g.globalAlpha *= fade; g.translate(x, y);
    var cols = ['#1a1220', '#ff6a2a', '#ffb040', '#fff1c8'], sc = [1.08, 1, 0.74, 0.46];
    for (var L = 0; L < 4; L++) { var rr = rnd(sd || 7); g.beginPath(); for (var i = 0; i < n * 2; i++) { var an = i / (n * 2) * Math.PI * 2 + 0.2, len = (i % 2 ? 0.42 : 0.8 + rr() * 0.45) * R0 * sc[L]; var px = Math.cos(an) * len, py = Math.sin(an) * len; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.fillStyle = cols[L]; g.fill(); }
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, R0 * 0.18, 0, 7); g.fill();
    for (var j = 0; j < (big ? 14 : 8); j++) { var a2 = r() * 6.28, d = R0 * (0.9 + r() * 0.9) * (0.6 + k), s2 = ((big ? 5 : 3) * (1 - k) + 1) * (sc0 || 1); g.fillStyle = j % 3 ? '#ffb040' : '#1a1220'; g.beginPath(); g.arc(Math.cos(a2) * d, Math.sin(a2) * d, s2, 0, 7); g.fill(); }
    g.restore();
  }
  function speedLines(g, W, H, cx, cy, a, sd, n) { if (a <= 0.01) return; var r = rnd(sd || 3); g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(255,248,235,.9)';
    for (var i = 0; i < (n || 60); i++) { var an = r() * 6.283, r0 = 0.32 + r() * 0.25, r1 = 1.2, w = 0.004 + r() * 0.01, D = Math.max(W, H);
      g.beginPath(); g.moveTo(cx + Math.cos(an) * D * r0, cy + Math.sin(an) * D * r0); g.lineTo(cx + Math.cos(an + w) * D * r1, cy + Math.sin(an + w) * D * r1); g.lineTo(cx + Math.cos(an - w) * D * r1, cy + Math.sin(an - w) * D * r1); g.closePath(); g.fill(); }
    g.restore(); }
  /* fox-fire smear wipe: a diagonal band of flame streaks sweeping bottom-left -> top-right; k 0..1; full cover around k = 0.5 */
  function smear(g, W, H, k, sd) {
    if (k <= 0 || k >= 1) return; var D = Math.hypot(W, H), r = rnd(sd || 11), c = -D * 1.1 + k * D * 2.2, bw = D * 0.95;
    g.save(); g.translate(W / 2, H / 2); g.rotate(-1.05); /* band runs across the diagonal; travels along +x */
    var gr = g.createLinearGradient(c - bw / 2, 0, c + bw / 2, 0); gr.addColorStop(0, 'rgba(255,106,42,0)'); gr.addColorStop(0.12, '#ff6a2a'); gr.addColorStop(0.55, '#ff8a2a'); gr.addColorStop(0.86, '#ffb040'); gr.addColorStop(0.95, '#fff1c8'); gr.addColorStop(1, 'rgba(255,241,200,0)');
    g.fillStyle = gr; g.fillRect(c - bw / 2, -D, bw, D * 2);
    for (var i = 0; i < 70; i++) { var y = (r() - 0.5) * D * 1.6, x0 = c - bw / 2 + r() * bw * 0.9, L = bw * (0.15 + r() * 0.4), th = 2 + r() * 9; g.fillStyle = ['#fff1c8', '#ffb040', '#ff6a2a', '#c8401a', '#1a1220'][i % 5]; g.globalAlpha = 0.35 + r() * 0.5; g.fillRect(x0, y, L, th); }
    g.restore();
  }
  /* ---------------- enemy (painted): a split at the neck for the head snap; white / red tints ---------------- */
  var TINT = {};
  function tinted(im, col, key) { var id = key + col; if (TINT[id]) return TINT[id]; var c = document.createElement('canvas'), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; c.width = w; c.height = h; var x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); TINT[id] = c; return c; }
  /* draws the image with its foot point (w/2, h) at (x,y) and height hpx; o = {snap 0..1, dir, rot, sq, white, red} */
  /* posed foe (body + snapped head) drawn onto an opaque offscreen copy; hit tint composited source-atop; blitted at full alpha */
  var FOC = null;
  function drawFoe(g, im, key, x, y, hpx, o, info) {
    if (!im) return; info = info || FOE0; var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, nk = info.nk * h, sc = Math.min(1, Math.max(0.25, hpx * 2 / h)), s = sc;
    var ow = Math.ceil(w * 1.5 * sc), oh = Math.ceil(h * 1.2 * sc), ox = ow / 2, oy = oh - 2, hp = h * sc;
    if (!FOC) FOC = document.createElement('canvas'); if (FOC.width !== ow || FOC.height !== oh) { FOC.width = ow; FOC.height = oh; }
    var c = FOC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, ow, oh); c.translate(ox, oy);
    c.drawImage(im, 0, nk, w, h - nk, -w * s / 2, -hp + nk * s, w * s, (h - nk) * s);
    var hx = (info.fx - 0.5) * w * s, hy = -hp + nk * s; c.translate(hx, hy); c.rotate(-(o.snap || 0) * 0.5 * (o.dir || 1)); c.translate((o.dir || 1) * (o.snap || 0) * hp * 0.03, -(o.snap || 0) * hp * 0.03);
    c.drawImage(im, 0, 0, w, nk + 2, -w * s / 2 - hx, -nk * s, w * s, (nk + 2) * s);
    var wt = Math.min(0.9, (o.white || 0) * 0.85), rt = Math.min(0.32, (o.red || 0) * 0.4); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
    if (rt > 0.01) { c.globalAlpha = rt; c.fillStyle = '#ff2a22'; c.fillRect(0, 0, ow, oh); } if (wt > 0.01) { c.globalAlpha = wt; c.fillStyle = '#ffffff'; c.fillRect(0, 0, ow, oh); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    var k = hpx / hp; g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(o.rot || 0); g.scale(k / (o.sq || 1), k * (o.sq || 1)); g.drawImage(FOC, -ox, -oy); g.restore();
  }
  function faceOf(im, x, y, hpx, info) { info = info || FOE0; var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, s = hpx / h; return [x + (info.fx - 0.5) * w * s, y - hpx + info.fy * h * s]; }
  /* ---------------- board timelines (stage px). G = { rx, ry, rh, fx, fy, fh } (feet points, figure heights) ---------------- */
  function kB(G) { return G.rh * 0.94 / 220; }
  function contactFeet(G, name) { var s = kB(G) * (SP[name].k || 1), sp = SP[name], f = sp.fist, faceX = G.fx - G.fh * 0.02, faceY = G.fy - G.fh * 0.84; return [faceX - (f[0] - sp.ax) * s, Math.max(G.fy + 2, faceY - (f[1] - sp.ay) * s)]; }
  function runPose(t, t0, t1, A, B, step) { var p = E.io(seg(t, t0, t1)), ph = Math.floor((t - t0) / (step || 72)); return { spr: ph % 2 ? 'b7' : 'b6', x: lerp(A[0], B[0], p), y: lerp(A[1], B[1], p) - Math.abs(Math.sin((t - t0) / (step || 72) * Math.PI)) * 3, p: p }; }
  function hopHome(t, t0, t1, A, B) { var p = seg(t, t0, t1), q = E.io(p); return { spr: 'b5', x: lerp(A[0], B[0], q), y: lerp(A[1], B[1], q) - Math.abs(Math.sin(p * Math.PI * 2)) * 9 }; }
  function foeHit(t, tc, big) { var u = t - tc; if (u < 0) return null; var k = big ? 1.8 : 1; return { white: u < 55 ? 1 : 0, red: u < 55 ? 0 : Math.max(0, 0.9 - (u - 55) / 400), snap: u < 60 ? E.o(u / 60) : Math.max(0, 1 - (u - 60) / 360), dir: 1, dy: -(big ? 22 : 10) * (u < 90 ? E.o(u / 90) : Math.max(0, 1 - (u - 90) / 420)), dx: (big ? 6 : 3) * (u < 90 ? E.o(u / 90) : Math.max(0, 1 - (u - 90) / 420)), rot: 0.07 * k * (u < 90 ? E.o(u / 90) : Math.max(0, 1 - (u - 90) / 420)), sq: big && u < 140 ? 1 - 0.06 * Math.sin(u / 140 * Math.PI) : 1 }; }
  var SHOT = {};
  /* P1: Street Jab on the board: turn, run up behind him, side-on jab into the face, white frame, head snap, knock-back, hop home */
  SHOT.jab = function (t, G) {
    var H = [G.rx, G.ry], C = contactFeet(G, 'b18'), k = kB(G), tc = 400, st = { dur: 900, k: k, imp: [tc] }, r;
    if (t < 60) r = { spr: 'b5', x: H[0], y: H[1] }; else if (t < 330) r = runPose(t, 60, 330, H, C); else if (t < 365) r = { spr: 'b16', x: C[0], y: C[1] }; else if (t < tc) r = { spr: 'b17', x: C[0] + 2, y: C[1] };
    else if (t < 520) r = { spr: 'b18', x: C[0] + 3, y: C[1] }; else if (t < 560) r = { spr: 'b17', x: C[0] + 2, y: C[1] }; else if (t < 600) r = { spr: 'b16', x: C[0], y: C[1] }; else r = hopHome(t, 600, 880, C, H);
    st.ryo = r; st.foe = foeHit(t, tc, false); st.foeShow = t >= tc && t < 860; if (st.foe) { var f = ptOf('b18', 'fist', C[0] + 3, C[1], k, false); st.fx = [{ x: f[0] + 2, y: f[1], k: (t - tc) / 260, big: 0 }]; }
    st.flash = t >= tc && t < tc + 35 ? 0.35 : 0; return st;
  };
  /* P2: power punch on the board: run up, stop a step short, painted rear wind-up (fff_hay: guard arm up, punching fist chambered at the hip) with fox-fire charging
   * on that fist, step in, painted rear straight (fff_punch) into the face: bigger white frame, stage shake, bigger head snap / knock-back */
  SHOT.power = function (t, G) {
    var H = [G.rx, G.ry], C = contactFeet(G, 'punch'), k = kB(G), C2 = [C[0] - G.rh * 0.16, C[1] + G.rh * 0.1], tc = 700, st = { dur: 1180, k: k, imp: [tc], shake: [tc] }, r;
    if (t < 60) r = { spr: 'b5', x: H[0], y: H[1] }; else if (t < 320) r = runPose(t, 60, 320, H, C2); else if (t < 350) r = { spr: 'b16', x: C2[0], y: C2[1] };
    else if (t < 650) { var q = seg(t, 350, 650); r = { spr: 'hay', x: C2[0] + Math.sin(t / 19) * q * 0.9, y: C2[1] + 1, fire: E.i(q) }; }
    else if (t < tc) r = { spr: 'b17', x: lerp(C2[0], C[0], E.i(seg(t, 650, tc))), y: lerp(C2[1], C[1], seg(t, 650, tc)), fire: 1 };
    else if (t < 860) r = { spr: 'punch', x: C[0], y: C[1], fire: t < 760 ? 1 : 0 }; else if (t < 900) r = { spr: 'b16', x: C[0], y: C[1] }; else r = hopHome(t, 900, 1160, C, H);
    st.ryo = r; st.foe = foeHit(t, tc, true); st.foeShow = t >= tc && t < 1140;
    if (st.foe) { var f = ptOf('punch', 'fist', C[0], C[1], k * 0.897, false); st.fx = [{ x: f[0] + 3, y: f[1], k: (t - tc) / 300, big: 1 }]; }
    st.flash = t >= tc && t < tc + 50 ? 0.85 : 0; return st;
  };
  /* ---------------- close-up (OTS) shots: board run-up -> push-in + speed lines -> fox-fire smear wipe -> painted over-the-shoulder -> white flash -> board ---------------- */
  /* compositions (screen px at 390 x 844): R = over his right shoulder (enemy upper right), L = mirrored (camera hopped to his left shoulder) */
  var CAMR = { head: [112, 452], S: 2.7, face: [281, 404], eh: 350 };
  function otsFoe(cam, flip, o) { var fx = flip ? 390 - cam.face[0] : cam.face[0]; return Object.assign({ face: [fx + (o && o.dx || 0), cam.face[1] + (o && o.dy || 0)], h: cam.eh * (o && o.sc || 1) }, o || {}); }
  function otsRyo(spr, cam, flip, extra) { var S = cam.S / (SP[spr].k ? 1 : 0.897); return Object.assign({ spr: spr, head: [flip ? 390 - cam.head[0] : cam.head[0], cam.head[1]], S: S, flip: flip }, extra || {}); }
  function runIn(t, G, tEnd) { /* board run that the transition interrupts (Ryo is mid-stride when the camera swings behind him) */
    var H = [G.rx, G.ry], C = contactFeet(G, 'b18'); return runPose(t, 60, tEnd, H, C); }
  function trans(t, a) { /* a = transition start; push-in a..a+150, speed lines a+20..a+250, smear a+120..a+250 (covers at a+185) */
    return { zoom: t < a ? 1 : 1 + 1.6 * E.i(seg(t, a, a + 170)), rot: t < a ? 0 : -3 * E.i(seg(t, a, a + 170)), lines: t > a + 20 && t < a + 250 ? Math.min(1, (t - a - 20) / 60) : 0, smear: seg(t, a + 120, a + 250), cut: a + 185 }; }
  SHOT.double = function (t, G) {
    var a = 190, tr = trans(t, a), T0 = tr.cut, u = t - T0, k = kB(G), C = contactFeet(G, 'b18'), st = { dur: 1720, k: k, tr: tr }, tc1 = 120, tc2 = 410, back = 600;
    st.out = T0 + back; st.imp = [T0 + back + 30, T0 + back + 150];
    if (t < T0 || u >= back) { /* board */
      if (t < 60) st.ryo = { spr: 'b5', x: G.rx, y: G.ry }; else if (t < T0) st.ryo = runIn(t, G, a + 240);
      else { var v = t - (T0 + back); st.ryo = v < 260 ? { spr: 'b18', x: C[0] + 3, y: C[1] } : v < 300 ? { spr: 'b16', x: C[0], y: C[1] } : hopHome(t, T0 + back + 300, T0 + back + 580, C, [G.rx, G.ry]);
        st.foe = foeHit(v, 0, true); st.foeShow = v < 520; st.flash = v < 70 ? 0.9 * (1 - v / 70) : 0; }
      return st; }
    /* close-up */
    var o = st.ots = { tint: 0, lines: 0, hits: [], flash: 0, letter: 1 };
    if (u < 250) { /* camera on his LEFT shoulder (mirrored): mid-stride -> left jab */
      if (u < tc1 - 30) { var p = u / (tc1 - 30); o.ryo = otsRyo(p < 0.5 ? 'b6' : 'b7', CAMR, true, { dx: lerp(-60, 0, E.o(p)), dy: lerp(70, 0, E.o(p)), blur: 1 - p }); }
      else if (u < tc1) o.ryo = otsRyo('b17', CAMR, true, { blur: 0.6 });
      else o.ryo = otsRyo('punch', CAMR, true, { dx: u < tc1 + 60 ? 4 : 0 });
      var fh = foeHit(u, tc1, false); o.foe = otsFoe(CAMR, true, fh ? { snap: fh.snap, dir: -1, rot: -fh.rot, white: fh.white, red: fh.red, dx: -fh.dx * 2, dy: fh.dy * 0.8 } : {});
      if (u >= tc1) { var fp = o.ryoFist = true; o.hits.push({ at: 'fist', k: (u - tc1) / 300, big: 0 }); }
      o.lines = u < tc1 ? 0.5 : Math.max(0, 0.9 - (u - tc1) / 200); o.flash = u >= tc1 && u < tc1 + 40 ? 0.7 : 0; o.shake = u >= tc1 && u < tc1 + 90 ? 5 : 0;
    } else { /* hard cut: camera hops to his RIGHT shoulder: chamber (fff_hay, fist at the hip burning) -> cross */
      if (u < tc2) o.ryo = otsRyo('hay', CAMR, false, { fire: 0.35 + 0.65 * seg(u, 250, tc2), dy: 4 * Math.sin(u / 20) * seg(u, 250, tc2) * 0.3 });
      else o.ryo = otsRyo('punch', CAMR, false, { dx: u < tc2 + 70 ? 6 : 0, fire: u < tc2 + 90 ? 1 : 0 });
      var pre = foeHit(u, tc1, false) || {}, fh2 = foeHit(u, tc2, true); o.foe = otsFoe(CAMR, false, fh2 ? { snap: fh2.snap, dir: 1, rot: fh2.rot, white: fh2.white, red: Math.max(fh2.red, 0), dx: fh2.dx * 3, dy: fh2.dy * 1.2, sc: 1 - 0.05 * fh2.snap } : { red: (pre.red || 0) * 0.6, snap: (pre.snap || 0) * 0.5, dir: 1 });
      if (u >= tc2) o.hits.push({ at: 'fist', k: (u - tc2) / 380, big: 1 });
      o.lines = u < tc2 ? 0.25 + 0.5 * seg(u, 250, tc2) : Math.max(0, 1 - (u - tc2) / 260); o.flash = u >= tc2 && u < tc2 + 45 ? 0.95 : u > back - 40 ? (u - (back - 40)) / 40 : 0; o.shake = u >= tc2 && u < tc2 + 140 ? 8 * (1 - (u - tc2) / 140) : 0; o.tint = 0.1;
    }
    st.ev = [[T0 + tc1, 'hit1'], [T0 + tc2, 'hit2']]; return st;
  };
  /* Finisher A: run-up -> transition -> over-the-shoulder hold: the chamber charges big fox-fire on the hip fist (cocky beat), the straight lands,
   * 0.13x slow-mo on the contact, white flash -> board, where the game's KO flash + last-kill freeze take over (Ryo holds the follow-through) */
  SHOT.finA = function (t, G) {
    var a = 190, tr = trans(t, a), T0 = tr.cut, uR = t - T0, k = kB(G), C = contactFeet(G, 'b18'), st = { dur: 0, k: k, tr: tr, kill: 1 }, tc = 560, wa = tc + 30, back = 1600;
    st.out = T0 + back; st.imp = [T0 + back + 20]; st.dur = T0 + back + 40;
    var u = uR < wa ? uR : wa + (uR - wa) * 0.13; /* slow-mo after the contact */
    if (t < T0 || uR >= back) { if (t < 60) st.ryo = { spr: 'b5', x: G.rx, y: G.ry }; else if (t < T0) st.ryo = runIn(t, G, a + 240); else { st.ryo = { spr: 'b18', x: C[0] + 3, y: C[1] }; st.hold = 1; } return st; }
    var o = st.ots = { tint: 0, lines: 0, hits: [], flash: 0, letter: 1 };
    if (u < 100) { var p = u / 100; o.ryo = otsRyo(p < 0.5 ? 'b6' : 'b7', CAMR, false, { dx: lerp(-70, 0, E.o(p)), dy: lerp(80, 0, E.o(p)), blur: 1 - p }); }
    else if (u < tc) { var q = seg(u, 100, tc - 40); o.ryo = otsRyo('hay', CAMR, false, { fire: 0.25 + 0.95 * E.i(q), dx: Math.sin(u / 17) * 2.2 * q, dy: Math.cos(u / 13) * 1.6 * q }); o.push = 0.06 * E.io(q); o.tint = 0.12 * q; o.embers = q; }
    else o.ryo = otsRyo('punch', CAMR, false, { dx: u < tc + 30 ? 7 : 0, fire: u < tc + 60 ? 1.2 : 0 });
    var fh = foeHit(u, tc, true); o.foe = otsFoe(CAMR, false, fh ? { snap: Math.min(1, fh.snap * 1.2), dir: 1, rot: fh.rot * 1.4, white: fh.white, red: fh.red, dx: fh.dx * 4, dy: fh.dy * 1.6, sc: 1 - 0.08 * fh.snap } : {});
    if (u >= tc) o.hits.push({ at: 'fist', k: (u - tc) / 260, big: 2 });
    o.lines = u < tc ? 0.15 + 0.6 * seg(u, 100, tc) : Math.max(0.3, 1 - (u - tc) / 200); o.flash = u >= tc && u < tc + 40 ? 1 : uR > back - 50 ? (uR - (back - 50)) / 50 : 0;
    o.shake = u >= tc && u < tc + 150 ? 9 * (1 - (u - tc) / 150) : 0; o.slow = uR >= wa ? 1 : 0; if (uR >= wa) o.tint = 0.16; o.u = u;
    st.ev = [[T0 + tc, 'hit1']]; return st;
  };
  /* ---------------- renderers ---------------- */
  function drawBoard(g, st, R, G) { /* stage-space canvas, already scaled to CSS px */
    if (st.foeShow && st.foe && R.foeBoard) { var f = st.foe; drawFoe(g, R.foeBoard, 'fb', G.fx + (f.dx || 0), G.fy + (f.dy || 0), G.fhImg || G.fh, f, { fx: 0.5, fy: 0.12, nk: 0.24 }); }
    var r = st.ryo; if (r) { var s = st.k * (SP[r.spr].k || 1);
      g.save(); g.globalAlpha = 0.35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(r.x, r.y - 1, G.rh * 0.26, G.rh * 0.06, 0, 0, 7); g.fill(); g.restore();
      drawSp(g, R, r.spr, r.x, r.y, s, !!r.flip, 1);
      if (r.fire > 0.01) { var fp = ptOf(r.spr, 'fist', r.x, r.y, s, !!r.flip); fireAt(g, R, fp[0], fp[1], G.rh * (0.25 + 0.3 * r.fire), st._t || 0, Math.min(1, r.fire * 1.2)); } }
    (st.fx || []).forEach(function (h) { burst(g, h.x, h.y, h.k, h.big, 5, G.rh / (h.big ? 330 : 260)); });
  }
  function drawOts(g, W, H, st, R, bg) {
    var o = st.ots; if (!o) return; var sh = o.shake ? [(Math.sin((st._t || 0) * 1.7) * o.shake), (Math.cos((st._t || 0) * 2.3) * o.shake)] : [0, 0], pz = 1 + (o.push || 0);
    g.save(); g.translate(W / 2 + sh[0], H / 2 + sh[1]); g.scale(pz, pz); g.translate(-W / 2, -H / 2);
    /* backdrop: the live battle stage, blurred + darkened */
    if (bg) { g.save(); g.filter = 'blur(6px)'; var bs = 1.5, bw = W * bs, bh = H * bs, flipB = o.ryo && o.ryo.flip; g.translate(W / 2, H * 0.42); if (flipB) g.scale(-1, 1); g.drawImage(bg, -bw / 2, -bh * 0.55, bw, bh); g.restore(); }
    else { g.fillStyle = '#2a2a33'; g.fillRect(0, 0, W, H); }
    var vg = g.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, 'rgba(10,8,16,.35)'); vg.addColorStop(0.6, 'rgba(10,8,16,.2)'); vg.addColorStop(1, 'rgba(10,8,16,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    var foeIm = R.foeHi || R.foeBoard, info = R.foeInfo;
    /* enemy: face point at o.foe.face */
    if (o.foe && foeIm) { var fo = o.foe, w = foeIm.naturalWidth || foeIm.width, h = foeIm.naturalHeight || foeIm.height, s = fo.h / h, inf = info || FOE0;
      var fx = fo.face[0] - (inf.fx - 0.5) * w * s, fy = fo.face[1] + (1 - inf.fy) * h * s; g.save(); g.globalAlpha = 0.4; g.fillStyle = '#000'; g.beginPath(); g.ellipse(fx, fy, fo.h * 0.22, fo.h * 0.03, 0, 0, 7); g.fill(); g.restore();
      drawFoe(g, foeIm, 'fh', fx, fy, fo.h, fo, inf); }
    speedLines(g, W, H, o.foe ? o.foe.face[0] : W / 2, o.foe ? o.foe.face[1] : H / 2, o.lines * 0.55, 9, 70);
    /* Ryo (painted rear sprites), head-aligned so the pose changes don't jump */
    var ry = o.ryo; if (ry) { var sp = SP[ry.spr], hd = sp.head || [sp.ax, sp.ay - 190], fl = ry.flip, sw = (sp.im === 'back' ? 180 : (R[sp.im].naturalWidth || R[sp.im].width));
      var hx = ry.head[0] + (ry.dx || 0) * (fl ? -1 : 1), hy = ry.head[1] + (ry.dy || 0), S = ry.S, ax = hx - (fl ? -1 : 1) * (hd[0] - sp.ax) * S, ay = hy - (hd[1] - sp.ay) * S;
      if (ry.blur > 0.02) for (var b = 3; b >= 1; b--) drawSp(g, R, ry.spr, ax - b * 14 * ry.blur * (fl ? -1 : 1), ay + b * 16 * ry.blur, S, fl, 0.18, true);
      drawSp(g, R, ry.spr, ax, ay, S, fl, 1, true);
      if (ry.fire > 0.01) { var fp = ptOf(ry.spr, 'fist', ax, ay, S, fl); fireAt(g, R, fp[0], fp[1] - 6, 70 + 170 * ry.fire, st._t || 0, Math.min(1, ry.fire)); }
      o.hits.forEach(function (hh) { var fp2 = ptOf(ry.spr, 'fist', ax, ay, S, fl); burst(g, fp2[0] + (fl ? -10 : 10), fp2[1] - 4, hh.k, hh.big, 13, 0.72); if (hh.big >= 1 && hh.k < 0.5) fireAt(g, R, fp2[0], fp2[1], 130 * (1 + hh.k * 2), st._t || 0, (1 - hh.k * 2) * 0.8, 0); });
    }
    if (o.embers) { var rr = rnd(21); g.save(); g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 26; i++) { var px = rr() * W, sp2 = 0.08 + rr() * 0.2, py = H - ((st._t || 0) * sp2 + rr() * H) % H; g.fillStyle = 'rgba(255,' + (120 + Math.floor(rr() * 100)) + ',40,' + (0.6 * o.embers) + ')'; g.beginPath(); g.arc(px, py, 1.5 + rr() * 2.5, 0, 7); g.fill(); } g.restore(); }
    if (o.tint) { g.fillStyle = 'rgba(255,110,40,' + o.tint + ')'; g.fillRect(0, 0, W, H); }
    g.restore();
    if (o.letter) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H * 0.065); g.fillRect(0, H * 0.935, W, H * 0.065); }
    if (o.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + Math.min(1, o.flash) + ')'; g.fillRect(0, 0, W, H); }
  }
  function drawTrans(g, W, H, st, focus) { var tr = st.tr; if (!tr) return; var t = st._t; if (tr.lines > 0 && t < tr.cut + 70) speedLines(g, W, H, focus[0], focus[1], tr.lines * 0.8, 4, 80); if (tr.smear > 0 && tr.smear < 1) smear(g, W, H, tr.smear, 17); }
  /* one-time sharpened upscale of the painted sprites for the close-up (Lanczos-like canvas resample + unsharp mask) */
  function upscale(R, name, S) {
    var sp = SP[name], r = srcRect(R, sp); if (!r.im) return; var w = Math.round(r.sw * S), h = Math.round(r.sh * S), c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(r.im, r.sx, r.sy, r.sw, r.sh, 0, 0, w, h); var b = document.createElement('canvas'); b.width = w; b.height = h; var y = b.getContext('2d'); y.filter = 'blur(' + (S * 0.55).toFixed(2) + 'px)'; y.drawImage(c, 0, 0);
    var A = x.getImageData(0, 0, w, h), B = y.getImageData(0, 0, w, h), d = A.data, e = B.data, amt = 0.9; for (var i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; for (var j = 0; j < 3; j++) { var v = d[i + j] + amt * (d[i + j] - e[i + j]); d[i + j] = v < 0 ? 0 : v > 255 ? 255 : v; } }
    x.putImageData(A, 0, 0); var u = document.createElement('canvas'); u.width = w; u.height = h; u.getContext('2d').drawImage(c, 0, 0); u._s = S; return u;
  }
  function prepUp(R) { ['punch', 'hay'].forEach(function (n) { R['up_' + n] = wrapUp(upscale(R, n, CAMR.S), CAMR.S, n); }); ['b6', 'b7', 'b17'].forEach(function (n) { R['up_' + n] = wrapUp(upscale(R, n, CAMR.S / 0.897), CAMR.S / 0.897, n); }); }
  function wrapUp(c, S, n) { return c; }
  /* v6.5.70 perf: device-pixel box around a painted figure (all joints + hair room + extra points), clipped to the canvas, so the glow
     (shadowBlur) and composites touch only the figure's pixels instead of the whole stage */
  /* v6.5.70 perf: preload one image per idle slot (decode off the main thread) so battle start never stalls on art loads */
  var IQ = [], IQon = false;
  function idleLoad(im, src) { IQ.push([im, src]); if (!IQon) { IQon = true; nextIdle(); } return im; }
  function nextIdle() { var ric = root.requestIdleCallback; function run() { var it = IQ.shift(); if (it) { try { it[0].src = it[1]; if (it[0].decode) it[0].decode().catch(function () {}); } catch (e) {} } if (IQ.length) nextIdle(); else IQon = false; }
    if (ric) ric(run, { timeout: 1200 }); else setTimeout(run, 120); }
  function idleRun(fn) { var ric = root.requestIdleCallback; if (ric) ric(function () { try { fn(); } catch (e) {} }, { timeout: 1500 }); else setTimeout(function () { try { fn(); } catch (e) {} }, 150); }
  var FBJ = ['pel', 'che', 'neck', 'head', 'shL', 'shR', 'hpL', 'hpR', 'elL', 'fiL', 'elR', 'fiR', 'knL', 'anL', 'knR', 'anR', 'toL', 'toR'];
  function figBox(B, J, cv, sc, padCss, extra, scr) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, P = root.OTS_LIB.P, k, q;
    function add(v) { q = P(B, v); if (q.x < x0) x0 = q.x; if (q.x > x1) x1 = q.x; if (q.y < y0) y0 = q.y; if (q.y > y1) y1 = q.y; }
    FBJ.forEach(function (n) { if (J[n]) add(J[n]); }); add([J.head[0], J.head[1] + 0.3 * (J.S || 1), J.head[2]]); add([J.pel[0], 0, J.pel[2]]); (extra || []).forEach(add); (scr || []).forEach(function (u) { if (u.x < x0) x0 = u.x; if (u.x > x1) x1 = u.x; if (u.y < y0) y0 = u.y; if (u.y > y1) y1 = u.y; });
    var p = padCss, X = Math.max(0, Math.floor((x0 - p) * sc)), Y = Math.max(0, Math.floor((y0 - p) * sc)), X1 = Math.min(cv.width, Math.ceil((x1 + p) * sc)), Y1 = Math.min(cv.height, Math.ceil((y1 + p) * sc));
    return X1 > X && Y1 > Y ? { x: X, y: Y, w: X1 - X, h: Y1 - Y } : null; }
  root.P_DRAW = { idleRun: idleRun, idleLoad: idleLoad, figBox: figBox, drawFoe: drawFoe, burst: burst, smear: smear, speedLines: speedLines, fireAt: fireAt, SP: SP, SHOT: SHOT, drawBoard: drawBoard, drawOts: drawOts, drawTrans: drawTrans, prepUp: prepUp, FOE: FOE, FOE0: FOE0, CAMR: CAMR, contactFeet: contactFeet };
})();
