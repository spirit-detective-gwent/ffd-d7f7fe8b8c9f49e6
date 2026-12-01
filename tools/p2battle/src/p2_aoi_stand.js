/* painted2 BOARD STANDING / FIELD Aoi (capture/prototype only, not integrated): back turned like every other Aoi view (face only in the
 * portrait); the ONE Aoi painter (p2_aoifig.js) + build. Modes: field (iai guard + ready bounce; relaxed idle after 5 s), idle, guard, hurt,
 * victory, cycle. Draws on its own rAF only while shown; the live layer rides this loop (onFrame), no timers of its own. */
(function (root) {
  var Lb = root.OTS_LIB, AP = root.P2_AOI, PS = AP.P, AF = root.P2_AOIFIG, pose = AP.pose, hiltLocal = AP.hiltLocal;
  var BUILD = AP.BUILD, KSA = BUILD.s;
  var G0R = { rx: 0, rz: 0, cr: 0.07, yh: 0.38, yc: 0.45, ln: 0.08, rl: 0, hy: -0.15, hp: 0.06, fl: [-0.08, 1.45, 0.36], fr: [0.1, 1.42, 0.12], pl: [-0.5, -0.8, -0.1], pr: [0.6, -0.8, -0.2], ftl: [-0.15, 0, 0.26], ftr: [0.17, 0, -0.22] };
  var GUARD = PS.GUARD, GUARD2 = AP.onKatana(pose(GUARD, { cr: 0.19, ln: 0.25 }), 'grip', 'saya'), IDLE = PS.IDLE, IDLE2 = PS.IDLE2, HURT = PS.HURT, HURT2 = PS.HURT2, HIT = PS.HIT, VFLIP = PS.VFLIP, VICT = PS.VICT, VICT2 = PS.VICT2;
  function ez(u) { return u * u * (3 - 2 * u); }
  function loop(a, b, per, n) { var tr = []; for (var i = 0; i <= n; i++) tr.push([i * per, i % 2 ? b : a, 'io']); return tr; }
  /* FIELD: iai guard with a lively ready bounce (knee bob, weight shift, breathing, small grip motion), hands stay on the katana;
     after 5 s without a card touch on the player's turn it eases (300 ms) into the relaxed idle, and snaps back (150 ms) on any poke */
  var IDLE_LOOP = loop(IDLE, IDLE2, 1500, 4), pokeT = (root.performance ? performance.now() : 0), fw = 0, fLast = 0;
  function fieldPose(tt, w) { var T = 2 * Math.PI, b = 0.5 + 0.5 * Math.sin(T * tt / 560), sw = Math.sin(T * tt / 2100), sw2 = Math.sin(T * tt / 2900), br = Math.sin(T * tt / 3300), fm = Math.sin(T * tt / 560 + 0.9);
    var p = pose(GUARD, {}); p.cr += 0.035 * b; p.ln += 0.025 * b; p.rx = (p.rx || 0) + 0.035 * sw; p.rl = (p.rl || 0) + 0.03 * Math.sin(T * tt / 2100 + 0.6); p.yh += 0.04 * sw2; p.yc += 0.05 * sw2; p.hp = (p.hp || 0) + 0.025 * br; p.hy += 0.06 * sw2;
    p.ftl = [p.ftl[0], p.ftl[1], p.ftl[2] + 0.015 * sw]; var m = w > 0.001 ? Lb.mix(p, Lb.sample(IDLE_LOOP, tt % 6000), ez(Math.min(1, w))) : p;
    var h = hiltLocal(m), k = ez(Math.min(1, w)); m.fr = [h.grip[0] + (h.pommel[0] - h.grip[0]) * k, h.grip[1] + (h.pommel[1] - h.grip[1]) * k + 0.008 * fm * (1 - k), h.grip[2] + (h.pommel[2] - h.grip[2]) * k]; m.fl = h.saya; return m; }
  var MODES = {
    idle: function () { return { pose: loop(IDLE, IDLE2, 1500, 12), hits: [], dur: 3000 }; },
    field: function () { return { field: true, hits: [], dur: 1e9 }; },
    guard: function () { return { pose: loop(GUARD, GUARD2, 520, 30), hits: [], dur: 1040 }; },
    hurt: function () { return { pose: [[0, GUARD, 'io'], [240, GUARD, 'o'], [300, HIT, 'o'], [420, HURT, 'o'], [900, HURT2, 'io'], [1500, HURT, 'io'], [2100, HURT2, 'io'], [2600, HURT, 'io']], hits: [{ t: 300, arm: '-', big: 1 }], dur: 2600, shake: 300 }; },
    victory: function () { return { pose: [[0, IDLE, 'io'], [260, IDLE2, 'io'], [480, VFLIP, 'o'], [620, VFLIP, 'l'], [900, VICT, 'io'], [1400, VICT2, 'io'], [1900, VICT, 'io'], [2400, VICT2, 'io']], hits: [{ t: 520, arm: '-', big: 0, flip: 1 }], dur: 2400 }; } };
  var off = null, SCAM = { p: [1.25, 2.35, -5.3], t: [0.0, 1.0, 0.4] }, sfov = 0.45, cv = null, raf = 0, st = null;
  function cam(ax, ay, Ws, Hs) { Lb.setWH(Ws, Hs); return Lb.cam({ p: SCAM.p, t: SCAM.t, fov: sfov, cx: ax / Ws, cy: ay / Hs }); }
  function stageEl() { return document.querySelector('#stage'); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (cv) cv.style.display = 'none'; if (st && st.fr) st.fr.style.visibility = ''; st = null; }
  function start(mode, fr0, tOff) {
    stop(); fr0 = fr0 || (root.__P2AFIG0 && root.__P2AFIG0()); var S = stageEl(), sr = S.getBoundingClientRect(), a = fr0.getBoundingClientRect(), Ws = sr.width, Hs = sr.height, dpr = root.P2_LOWRES ? 1 : Math.min(2, root.devicePixelRatio || 1);
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'p2aStand'; cv.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:59;will-change:transform'; } if (cv.parentNode !== S) S.appendChild(cv);
    var ax = a.left + a.width / 2 - sr.left, ay = a.bottom - sr.top, rh = a.height;
    /* v6.5.70 perf: the canvas covers only the figure's box (device-pixel aligned; same pixels as a full-stage canvas), not the whole stage */
    var BX = Math.floor((ax - rh * 1.0) * dpr), BY = Math.floor((ay - rh * 1.6) * dpr), BW = Math.ceil(rh * 2.0 * dpr), BH = Math.ceil(rh * 1.85 * dpr);
    cv.width = BW; cv.height = BH; cv.style.left = (BX / dpr) + 'px'; cv.style.top = (BY / dpr) + 'px'; cv.style.width = (BW / dpr) + 'px'; cv.style.height = (BH / dpr) + 'px'; cv.style.display = '';
    var gameEl = document.getElementById('game'), HC = { n: 0 }, frozen = false, SIv = [], SIl = 0;
    sfov = 0.45; var B = cam(Ws / 2, Hs / 2, Ws, Hs), J = Lb.solve(G0R, { yaw: 0.24 }), hd = Lb.P(B, Lb.add(J.head, [0, 0.13, 0])), ft = Lb.P(B, [0, 0, 0]); sfov *= rh * (root.P2_STAND_SCALE || 1.18) / Math.max(1, ft.y - hd.y);
    B = cam(Ws / 2, Hs / 2, Ws, Hs); ft = Lb.P(B, [0, 0, 0]); var anc = [ax - (ft.x - Ws / 2), ay - 3 - (ft.y - Hs / 2)];
    fr0.style.visibility = 'hidden'; var seq = mode === 'cycle' ? ['idle', 'guard', 'hurt', 'victory'] : [mode], si = 0, sh = MODES[seq[0]](), t0 = performance.now() - (tOff || 0), g = cv.getContext('2d');
    st = { fr: fr0, mode: seq[0] };
    function frame(now) { if (root.P2A_STAND.onFrame && root.P2A_STAND.onFrame(now, st && st.mode) === true) return; var t = now - t0;
      if (mode === 'cycle' && t > sh.dur) { si = (si + 1) % seq.length; sh = MODES[seq[si]](); t0 = now; t = 0; st.mode = seq[si]; }
      var tt = mode === 'cycle' ? t : (seq[0] === 'idle' || seq[0] === 'guard') ? t % (sh.dur * 4) : (seq[0] === 'victory' || seq[0] === 'hurt') ? (t < sh.dur ? t : sh.dur * 0.42 + (t - sh.dur) % (sh.dur * 0.58)) : t % sh.dur;
      if (sh.field) { tt = t; var dw = Math.min(100, now - (fLast || now)), ok = !!(root.P2A_STAND.ctx && root.P2A_STAND.ctx()) && now - pokeT > 5000; fw = ok ? Math.min(1, fw + dw / 300) : Math.max(0, fw - dw / 150); } fLast = now;
      var poseAt = sh.field ? function (q) { return fieldPose(q, fw); } : function (q) { return Lb.sample(sh.pose, q); };
      var p = poseAt(tt), J = Lb.solve(p, BUILD), sx = 0, sy = 0;
      if (sh.shake && tt > sh.shake && tt < sh.shake + 220) { var k = 1 - (tt - sh.shake) / 220; sx = Math.sin(tt * 0.9) * 4 * k; sy = Math.cos(tt * 1.3) * 2 * k; }
      var Bc = cam(anc[0] + sx, anc[1] + sy, Ws, Hs), f = Lb.P(Bc, [J.pel[0], 0, J.pel[2]]);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, BW, BH); g.setTransform(dpr, 0, 0, dpr, -BX, -BY);
      g.save(); g.globalAlpha = 0.4; g.fillStyle = '#05040a'; g.beginPath(); g.ellipse(f.x, f.y, rh * 0.19 * KSA, rh * 0.043 * KSA, 0, 0, 7); g.fill(); g.restore();
      var hurtFlash = sh.shake && tt > sh.shake && tt < sh.shake + 90;
      /* ponytail spring: weighted screen velocity of the head over ~200 ms (damped) + a whip on the hurt hit / the victory hair flip */
      var hv = [0, 0], ws = 0, hp0 = Lb.P(Bc, J.head), q0 = Math.round(tt / 20), fk = sh.field ? Math.round(fw * 20) : 0; for (var k2 = 1; k2 <= 10; k2++) { var qg = q0 - k2, qt = Math.max(0, qg * 20), hk = qg + ':' + fk, wk = HC[hk]; if (!wk) { wk = HC[hk] = Lb.solve(poseAt(qt), BUILD).head; } var dk = Math.max(0.5, (tt - qt) / 20), pk = Lb.P(Bc, wk), w2 = Math.exp(-dk / 4); hv[0] += (hp0.x - pk.x) / dk * w2; hv[1] += (hp0.y - pk.y) / dk * w2; ws += w2; } if (++HC.n > 120) { var HC2 = { n: 0 }; for (var kk in HC) { if (kk !== 'n' && +kk.split(':')[0] > q0 - 12) HC2[kk] = HC[kk]; } HC = HC2; }
      hv = [-hv[0] / ws * 2.2, -hv[1] / ws * 2.2]; (sh.hits || []).forEach(function (h) { var dh = tt - h.t; if (dh > 0 && dh < 700) { var wh = (1 - Math.exp(-dh / 25)) * Math.exp(-dh / 170) * Math.cos(dh / 52) * (h.flip ? 4.5 : 3.2); hv[0] += h.flip ? wh : wh; hv[1] -= wh * (h.flip ? 0.9 : 0.5); } });
      if (!off) off = document.createElement('canvas'); if (off.width !== cv.width || off.height !== cv.height) { off.width = cv.width; off.height = cv.height; }
      var o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height); o.setTransform(dpr, 0, 0, dpr, -BX, -BY);
      AF.draw(o, Bc, J, { t: now, hairV: hv, drawn: false, glow: 1, swing: hv[0] * 1.3 });
      if (hurtFlash) { o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.globalAlpha = 0.6 * (1 - (tt - sh.shake) / 90); o.fillStyle = '#fff'; o.fillRect(0, 0, off.width, off.height); o.restore(); }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(98,230,255,0.45)'; g.shadowBlur = 3.5 * dpr; g.drawImage(off, 0, 0); g.restore();
      if (!root.P2_LOWRES && SIv) { if (SIl) SIv.push(now - SIl); SIl = now; if (SIv.length >= 16) { var md = SIv.slice().sort(function (x, y) { return x - y; })[8]; if (md > 24) { root.P2_LOWRES = 1; if (!root.P2_OTSRES) root.P2_OTSRES = md > 33 ? 0.5 : 0.75; } SIv = null; } } /* v6.5.70 perf: a device that can't hold ~40 fps -> strikes start at 1x pixels */
      if (gameEl && gameEl.classList.contains('vfinal') && t >= 900) { raf = 0; frozen = true; if (st) st.frozen = 1; return; } /* v6.5.70 perf: the victory screen is up -> keep this last frame, the loop stops */
      raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame); }
  root.P2A_STAND = { start: start, stop: stop, MODES: MODES, fieldPose: fieldPose, state: function () { return st && st.mode; }, poke: function () { pokeT = performance.now(); }, relax: function () { return fw; }, onFrame: null, ctx: null };
})(typeof window !== 'undefined' ? window : this);
