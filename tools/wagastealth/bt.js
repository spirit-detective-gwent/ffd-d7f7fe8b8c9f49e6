  /* ---------------- the live card-battle stage for fights on this street (Erik t1426u) ----------------
     Registered into the existing Ch2 stage engine (FFF_C2BT): paint() runs ONCE into its cached still; lights / rain ride its
     own fx pass and `ropes` (the engine's per-frame custom layer) adds the canal glints and the passing scooter sweep. That pass
     only runs on the battle rAF, so nothing here ticks outside a fight. 720 x 1280 image space, wall seam H0 = 330. */
  function btPaint(x) { var R = rng(4242), WD = 720, HT = 1280, H0 = 330, i;
    /* sky + far bank: dark blocks with lit windows over the canal */
    var sk = x.createLinearGradient(0, 0, 0, 200); sk.addColorStop(0, '#0b0d1c'); sk.addColorStop(1, '#1d1f36'); x.fillStyle = sk; x.fillRect(0, 0, WD, 220);
    for (i = 0; i < 9; i++) { var bx = i * 84 - 10 + R() * 10, bh = 70 + R() * 70; box(x, bx, 150 - bh, 78, bh + 20, ['#1b1a2c', '#22203a', '#191828'][i % 3], 2);
      for (var w = 0; w < 6; w++) if (R() < 0.6) box(x, bx + 8 + (w % 3) * 22, 150 - bh + 12 + Math.floor(w / 3) * 22, 12, 9, R() < 0.5 ? '#ffd88a' : '#8fd0ff', 0); }
    /* canal water */
    var cw = x.createLinearGradient(0, 170, 0, 262); cw.addColorStop(0, '#162238'); cw.addColorStop(1, '#0c1424'); x.fillStyle = cw; x.fillRect(0, 170, WD, 92);
    for (i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,220,150,' + (0.05 + R() * 0.12) + ')'; x.fillRect(R() * WD, 178 + R() * 80, 10 + R() * 30, 2); }
    /* stone embankment + railing */
    box(x, -4, 258, WD + 8, 26, '#4a4652', 2); for (i = 0; i < WD; i += 48) line(x, [i, 258, i, 284], 'rgba(20,16,24,.6)', 2);
    line(x, [0, 236, WD, 236], '#8a8c98', 4); for (i = 12; i < WD; i += 36) line(x, [i, 236, i, 258], '#6e707c', 3);
    /* the row's last shopfronts at the wall seam: a noren door left, two vending machines right */
    box(x, 0, 284, 230, 60, '#3a2a2a', 3); box(x, 40, 288, 90, 48, '#f3e4cf', 2); for (i = 0; i < 3; i++) box(x, 46 + i * 28, 290, 24, 34, '#2a3a6a', 1.5, 2); htext(x, '\u548c\u83d3\u5b50', 85, 307, 14, '#f4ead2');
    [[560, '#c8323a'], [632, '#2a6ab0']].forEach(function (v) { box(x, v[0], 228, 64, 112, v[1], 3, 3); box(x, v[0] + 7, 238, 50, 44, '#1a1520', 2); for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) box(x, v[0] + 10 + c * 15, 242 + r * 19, 11, 14, (r + c) % 2 ? '#f3d7a0' : '#8fd6ff', 0); box(x, v[0] + 18, 300, 28, 10, '#111', 1.5); });
    /* wet asphalt floor in perspective */
    var fl = x.createLinearGradient(0, H0, 0, HT); fl.addColorStop(0, '#24212c'); fl.addColorStop(1, '#3a3644'); x.fillStyle = fl; x.fillRect(0, H0, WD, HT - H0);
    for (i = 0; i < 1500; i++) { x.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.08)'; x.fillRect(R() * WD, H0 + R() * (HT - H0), 2, 2); }
    [-1, 1].forEach(function (sd) { x.beginPath(); x.moveTo(360 + sd * 150, H0); x.lineTo(360 + sd * 520, HT); x.strokeStyle = 'rgba(235,235,240,.35)'; x.lineWidth = 5; x.setLineDash([26, 22]); x.stroke(); x.setLineDash([]); });
    /* puddles with the lamp light in them */
    [[200, 760, 120, 26, '255,200,120'], [520, 980, 140, 30, '120,210,255'], [330, 1160, 110, 22, '255,120,130']].forEach(function (p) { ell(x, p[0], p[1], p[2], p[3], 'rgba(12,16,28,.55)'); var gr = x.createLinearGradient(p[0] - p[2], 0, p[0] + p[2], 0); gr.addColorStop(0, 'rgba(' + p[4] + ',0)'); gr.addColorStop(0.5, 'rgba(' + p[4] + ',.35)'); gr.addColorStop(1, 'rgba(' + p[4] + ',0)'); x.save(); x.beginPath(); x.ellipse(p[0], p[1], p[2], p[3], 0, 0, 6.2832); x.clip(); x.fillStyle = gr; x.fillRect(p[0] - 14, p[1] - p[3], 28, p[3] * 2); x.restore(); });
    /* two street lamps */
    [[96, 1], [624, -1]].forEach(function (L) { var px = L[0]; box(x, px - 6, 120, 12, 360, '#4a4a54', 2); line(x, [px, 124, px + L[1] * 50, 112], '#4a4a54', 7); box(x, px + L[1] * 50 - 18, 104, 36, 14, '#2a2a30', 2, 3); ell(x, px + L[1] * 50, 120, 14, 5, '#fff0c0'); });
    /* a parked scooter (the Riders') */
    x.save(); x.translate(470, 470); ell(x, 0, 60, 24, 24, '#26262e'); ell(x, 120, 60, 24, 24, '#26262e'); box(x, 10, 20, 100, 30, '#b8323a', 3, 8); box(x, 26, 6, 40, 12, '#1a1422', 2, 3); line(x, [110, 22, 128, -10], '#17141a', 5); ell(x, 128, -4, 7, 6, '#fff4b0'); x.restore();
  }
  function btRopes(x, t, s) { /* canal glints + every ~9 s a scooter headlight sweeps the floor and the far bank (finite: the beam is a function of t) */
    var i; x.save(); x.globalCompositeOperation = 'lighter';
    for (i = 0; i < 14; i++) { var ph = (t * 0.6 + i * 0.37) % 1, gx = (i * 151 + Math.floor(t * 0.6 + i * 0.37) * 97) % 720, gy = 186 + (i * 37) % 70; x.globalAlpha = Math.sin(ph * Math.PI) * 0.7; x.fillStyle = 'rgba(255,230,170,1)'; x.fillRect(gx, gy, 14 + (i % 3) * 8, 2); }
    var cyc = t % 9; if (cyc < 2.2) { var u = cyc / 2.2, bx = -300 + u * 1400; x.globalAlpha = Math.sin(u * Math.PI) * 0.5; var g = x.createRadialGradient(bx, 900, 10, bx, 900, 420); g.addColorStop(0, 'rgba(255,248,215,.55)'); g.addColorStop(1, 'rgba(255,248,215,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(bx, 900, 420, 170, 0, 0, 6.2832); x.fill();
      x.globalAlpha = Math.sin(u * Math.PI); x.fillStyle = 'rgba(255,250,220,1)'; x.beginPath(); x.arc(bx * 0.6 + 120, 160, 4, 0, 6.2832); x.fill(); }
    x.restore(); }
  function btHook() { var BT = root.FFF_C2BT; if (!BT || !BT.ROOMS || BT._ws) return !!(BT && BT._ws); BT._ws = 1;
    BT.ROOMS.wagast = { name: 'Wagashi Row (street)', paint: btPaint, mood: 'rain', rain: 60, ropes: btRopes,
      lights: [[146, 120, '255,200,120', 120, 0.34, 'flick'], [574, 120, '255,200,120', 120, 0.34, 'flick'], [592, 260, '255,120,130', 70, 0.22, 'lamp'], [664, 260, '120,200,255', 70, 0.22, 'lamp'], [85, 310, '255,220,170', 80, 0.2, 'lantern']] };
    BT.KEY.c2_wagast = 'wagast';
    var rm0 = BT.room; BT.room = function (story) { var c = (story && story.ctx) || {}; if (c.ws || c.dgm === STREET.rid) return 'c2_wagast'; return rm0.apply(this, arguments); };
    return true; }
  WS.btPaint = btPaint;
