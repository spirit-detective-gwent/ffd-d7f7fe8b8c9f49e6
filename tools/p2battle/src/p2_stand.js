/* painted2 BOARD STANDING Ryo (mockup, not integrated): back turned to the camera like the close-up Ryo, face never shown.
 * Same code-painted layered figure (OTS_CH.drawRyo from p2_ryo.js) on the v1 rig; poses idle / guard / hurt / victory. */
(function (root) {
  var Lb = root.OTS_LIB, CHR = root.OTS_CH, P2P = root.P2_POSES, RYAW = 0.24;
  function pose(b, o) { var p = JSON.parse(JSON.stringify(b)); for (var k in o) p[k] = o[k]; return p; }
  var G0 = P2P.G0;
  /* slim street-fighter build: shorter torso (legs read longer), narrower shoulders (Erik t1059u) */
  /* Erik t1067u: Ryo a little shorter than most foes (uniform scale about his feet; same proportions in every painter) */
  var KS = root.P2_RYO_SCALE || (root.P2_RYO_SCALE = 0.81);
  var BUILD = { yaw: 0.24, tor: 0.42, sw: 0.155, ua: 0.27, fa: 0.27, s: KS };
  var BASE = pose(G0, { cr: 0.12, rx: 0.04, yh: 0.22, yc: 0.28, ln: 0.12, rl: -0.06, hy: -0.15, hp: 0.06, fl: [-0.12, 1.36, 0.42], fr: [0.26, 1.28, 0.24], pl: [-0.6, -0.8, -0.1], pr: [0.6, -0.8, -0.3], ftl: [-0.2, 0, 0.34], ftr: [0.24, 0, -0.3], kl: [-0.3, 0, 1], kr: [0.3, 0, 1] });
  var IDLE = pose(BASE, { fold: 1, cr: 0.03, rx: 0.06, yh: 0.15, yc: 0.2, ln: -0.04, rl: 0.07, hy: -0.12, hp: -0.06, fl: [0.12, 1.16, 0.2], fr: [-0.13, 1.12, 0.22], pl: [-1, -0.35, 0.35], pr: [1, -0.35, 0.35], ftl: [-0.22, 0, 0.1], ftr: [0.12, 0, -0.06], kl: [-0.3, 0, 1], kr: [0.2, 0, 1] });
  var IDLE2 = pose(IDLE, { cr: 0.045, ln: -0.03, fl: [0.12, 1.18, 0.21], fr: [-0.13, 1.14, 0.23], rl: 0.08 });
  var GUARD = pose(BASE, { cr: 0.18, yh: 0.32, yc: 0.4, ln: 0.18, hy: -0.2, hp: 0.14, fl: [-0.08, 1.46, 0.34], fr: [0.16, 1.42, 0.22], ftl: [-0.2, 0, 0.42], ftr: [0.26, 0, -0.36] });
  var GUARD2 = pose(GUARD, { cr: 0.22, rx: 0.03, fl: [-0.08, 1.43, 0.35], fr: [0.16, 1.39, 0.23] });
  var HURT = pose(BASE, { cr: 0.3, rx: 0.0, yh: 0.18, yc: 0.35, ln: 0.82, rl: 0.06, hy: 0.0, hp: 0.5, fl: [0.02, 0.8, 0.3], fr: [0.22, 0.5, 0.32], pl: [-0.8, -0.4, 0.3], pr: [0.8, 0.2, -0.4], ftl: [-0.2, 0, 0.18], ftr: [0.22, 0, -0.08], kl: [-0.3, 0, 1], kr: [0.3, 0, 1] });
  var HURT2 = pose(HURT, { cr: 0.32, ln: 0.86, hp: 0.56, fl: [0.02, 0.78, 0.31] });
  var HIT = pose(BASE, { cr: 0.16, ln: -0.12, hp: -0.3, rl: 0.06, fl: [-0.3, 1.18, 0.12], fr: [0.36, 1.1, -0.06] });
  var VICT = pose(G0, { pk: 1, cr: 0.02, rx: 0.07, yh: 0.12, yc: 0.2, ln: -0.04, rl: 0.1, hy: 0.85, hp: -0.04, fl: [-0.17, 0.88, 0.03], fr: [0.17, 0.88, 0.03], pl: [-1, 0.05, -0.7], pr: [1, 0.05, -0.7], ftl: [-0.25, 0, 0.14], ftr: [0.09, 0, -0.04], kl: [-0.4, 0, 1], kr: [0.1, 0, 1] });
  var VICT2 = pose(VICT, { cr: 0.035, hy: 0.92, rl: 0.11 });
  root.P2_STAND_POSES = { IDLE: IDLE, GUARD: GUARD, HURT: HURT, VICT: VICT, BUILD: BUILD };
  /* FIELD stance (Erik t1067u): the guard with a lively ready bounce (knee bob, weight shift, breathing, small fist motion);
     after 5 s with no card touch/play on the player's turn it eases (300 ms) into the folded-arm idle, and snaps back (150 ms) on any poke */
  var IDLE_LOOP = null, pokeT = (root.performance ? performance.now() : 0), fw = 0, fLast = 0;
  function ez(u) { return u * u * (3 - 2 * u); }
  function fieldPose(tt, w) { var T = 2 * Math.PI, b = 0.5 + 0.5 * Math.sin(T * tt / 600), sw = Math.sin(T * tt / 2100), sw2 = Math.sin(T * tt / 2900), br = Math.sin(T * tt / 3300), fm = Math.sin(T * tt / 600 + 0.9), fx = Math.sin(T * tt / 1300);
    var p = pose(GUARD, {}); p.cr += 0.035 * b; p.ln += 0.02 * b; p.rx = (p.rx || 0) + 0.03 * sw; p.rl = (p.rl || 0) + 0.025 * Math.sin(T * tt / 2100 + 0.6); p.yh += 0.035 * sw2; p.yc += 0.045 * sw2; p.hp = (p.hp || 0) + 0.02 * br;
    p.fl = [p.fl[0] + 0.012 * fx, p.fl[1] - 0.03 * b + 0.012 * fm, p.fl[2] + 0.01 * fm]; p.fr = [p.fr[0] + 0.012 * Math.sin(T * tt / 1300 + 1.7), p.fr[1] - 0.03 * b - 0.012 * fm, p.fr[2] - 0.01 * fm];
    if (w <= 0.001) return p; if (!IDLE_LOOP) IDLE_LOOP = loop(IDLE, IDLE2, 1500, 4); var m = Lb.mix(p, Lb.sample(IDLE_LOOP, tt % 6000), ez(Math.min(1, w))); if (w > 0.55) m.fold = 1; else delete m.fold; return m; }
  /* tracks: each mode loops; dur = loop length */
  function loop(a, b, per, n) { var tr = []; for (var i = 0; i <= n; i++) tr.push([i * per, i % 2 ? b : a, 'io']); return tr; }
  var MODES = {
    idle: function () { return { pose: loop(IDLE, IDLE2, 1500, 12), hits: [], dur: 3000 }; },
    field: function () { return { field: true, hits: [], dur: 1e9 }; },
    guard: function () { return { pose: loop(GUARD, GUARD2, 520, 30), hits: [], dur: 1040 }; },
    hurt: function () { return { pose: [[0, GUARD, 'io'], [240, GUARD, 'o'], [300, HIT, 'o'], [420, HURT, 'o'], [900, HURT2, 'io'], [1500, HURT, 'io'], [2100, HURT2, 'io'], [2600, HURT, 'io']], hits: [{ t: 300, arm: '-', big: 1 }], dur: 2600, shake: 300 }; },
    victory: function () { return { pose: [[0, IDLE, 'io'], [250, IDLE2, 'io'], [520, VICT, 'o'], [900, VICT2, 'io'], [1400, VICT, 'io'], [1900, VICT2, 'io'], [2400, VICT, 'io']], hits: [], dur: 2400 }; } };
  var off = null, ol = null, SCAM = { p: [1.25, 2.35, -5.3], t: [0.0, 1.0, 0.4] }, sfov = 0.45, cv = null, raf = 0, st = null;
  function cam(ax, ay, Ws, Hs) { Lb.setWH(Ws, Hs); return Lb.cam({ p: SCAM.p, t: SCAM.t, fov: sfov, cx: ax / Ws, cy: ay / Hs }); }
  function stageEl() { return document.querySelector('#stage'); }
  function figCv0() { var s = document.querySelectorAll('.side'); for (var i = 0; i < s.length; i++) { var c = s[i].querySelector('canvas.fig'); if (c && /me|player|left/.test(s[i].className + ' ' + (s[i].id || ''))) return c; } return root.__P2FIG0 ? root.__P2FIG0() : null; }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (cv) cv.style.display = 'none'; if (st && st.fr) st.fr.style.visibility = ''; st = null; }
  function start(mode, fr0, tOff) {
    stop(); fr0 = fr0 || (root.__P2FIG0 && root.__P2FIG0()); var S = stageEl(), sr = S.getBoundingClientRect(), a = fr0.getBoundingClientRect(), Ws = sr.width, Hs = sr.height, dpr = root.P2_LOWRES ? 1 : Math.min(2, root.devicePixelRatio || 1);
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'p2Stand'; cv.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:59;will-change:transform'; } if (cv.parentNode !== S) S.appendChild(cv);
    var ax = a.left + a.width / 2 - sr.left, ay = a.bottom - sr.top, rh = a.height;
    /* v6.5.70 perf: the canvas covers only the figure's box (device-pixel aligned; same pixels as a full-stage canvas), not the whole stage */
    var BX = Math.floor((ax - rh * 1.0) * dpr), BY = Math.floor((ay - rh * 1.6) * dpr), BW = Math.ceil(rh * 2.0 * dpr), BH = Math.ceil(rh * 1.85 * dpr);
    cv.width = BW; cv.height = BH; cv.style.left = (BX / dpr) + 'px'; cv.style.top = (BY / dpr) + 'px'; cv.style.width = (BW / dpr) + 'px'; cv.style.height = (BH / dpr) + 'px'; cv.style.display = '';
    var gameEl = document.getElementById('game'), HC = { n: 0 }, frozen = false, SIv = [], SIl = 0;
    /* calibrate: head top .. feet = 0.96 of the old figure height, feet on the old figure's baseline */
    sfov = 0.45; var B = cam(Ws / 2, Hs / 2, Ws, Hs), J = Lb.solve(G0, { yaw: RYAW }), hd = Lb.P(B, Lb.add(J.head, [0, 0.13, 0])), ft = Lb.P(B, [0, 0, 0]); sfov *= rh * (root.P2_STAND_SCALE || 1.18) / Math.max(1, ft.y - hd.y);
    B = cam(Ws / 2, Hs / 2, Ws, Hs); ft = Lb.P(B, [0, 0, 0]); var anc = [ax - (ft.x - Ws / 2), ay - 3 - (ft.y - Hs / 2)];
    fr0.style.visibility = 'hidden'; var seq = mode === 'cycle' ? ['idle', 'guard', 'hurt', 'victory'] : [mode], si = 0, sh = MODES[seq[0]](), t0 = performance.now() - (tOff || 0), g = cv.getContext('2d');
    sh.who = 'ryo'; st = { fr: fr0, mode: seq[0] };
    function frame(now) { if (root.P2_STAND.onFrame && root.P2_STAND.onFrame(now, st && st.mode) === true) return; /* the live layer may switch modes from the render loop (no extra timers) */ var t = now - t0; if (mode === 'cycle' && t > sh.dur) { si = (si + 1) % seq.length; sh = MODES[seq[si]](); sh.who = 'ryo'; t0 = now; t = 0; st.mode = seq[si]; root.dispatchEvent && root.dispatchEvent(new CustomEvent('p2stand', { detail: seq[si] })); }
      var tt = mode === 'cycle' ? t : t % sh.dur + sh.dur * Math.floor(t / sh.dur > 3 ? 0 : 0);
      if (mode !== 'cycle' && (seq[0] === 'idle' || seq[0] === 'guard')) tt = t % (sh.dur * 4); else if (mode !== 'cycle') tt = t % sh.dur;
      if (sh.field) { tt = t; var dw = Math.min(100, now - (fLast || now)), ok = !!(root.P2_STAND.ctx && root.P2_STAND.ctx()) && now - pokeT > 5000; fw = ok ? Math.min(1, fw + dw / 300) : Math.max(0, fw - dw / 150); } fLast = now;
      var poseAt = sh.field ? function (q) { return fieldPose(q, fw); } : function (q) { return Lb.sample(sh.pose, q); };
      var p = poseAt(tt), J = Lb.solve(p, BUILD), sx = 0, sy = 0;
      if (sh.shake && tt > sh.shake && tt < sh.shake + 220) { var k = 1 - (tt - sh.shake) / 220; sx = Math.sin(tt * 0.9) * 4 * k; sy = Math.cos(tt * 1.3) * 2 * k; }
      var Bc = cam(anc[0] + sx, anc[1] + sy, Ws, Hs), f = Lb.P(Bc, [J.pel[0], 0, J.pel[2]]);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, BW, BH); g.setTransform(dpr, 0, 0, dpr, -BX, -BY);
      g.save(); g.globalAlpha = 0.4; g.fillStyle = '#05040a'; g.beginPath(); g.ellipse(f.x, f.y, rh * 0.2 * KS, rh * 0.045 * KS, 0, 0, 7); g.fill(); g.restore();
      root.P2.s = sh; root.P2.tw = tt; root.P2.tr = now;
      var hurtFlash = sh.shake && tt > sh.shake && tt < sh.shake + 90;
      /* hair spring: weighted screen velocity of the head over ~200 ms (damped), whip on the hurt hit */
      var hv = [0, 0], ws = 0, hp0 = Lb.P(Bc, J.head), q0 = Math.round(tt / 20), fk = sh.field ? Math.round(fw * 20) : 0; for (var k2 = 1; k2 <= 10; k2++) { var qg = q0 - k2, qt = Math.max(0, qg * 20), hk = qg + ':' + fk, wk = HC[hk]; if (!wk) { wk = HC[hk] = Lb.solve(poseAt(qt), BUILD).head; } var dk = Math.max(0.5, (tt - qt) / 20), pk = Lb.P(Bc, wk), w2 = Math.exp(-dk / 4); hv[0] += (hp0.x - pk.x) / dk * w2; hv[1] += (hp0.y - pk.y) / dk * w2; ws += w2; } if (++HC.n > 120) { var HC2 = { n: 0 }; for (var kk in HC) { if (kk !== 'n' && +kk.split(':')[0] > q0 - 12) HC2[kk] = HC[kk]; } HC = HC2; }
      hv = [-hv[0] / ws * 2.2, -hv[1] / ws * 2.2]; if (sh.hits && sh.hits.length) { var dh = tt - sh.hits[0].t; if (dh > 0 && dh < 600) { var wh = (1 - Math.exp(-dh / 25)) * Math.exp(-dh / 170) * Math.cos(dh / 52) * 3.5; hv[0] += wh; hv[1] -= wh * 0.6; } }
      if (!off) { off = document.createElement('canvas'); } if (off.width !== cv.width || off.height !== cv.height) { off.width = cv.width; off.height = cv.height; }
      var o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height); o.setTransform(dpr, 0, 0, dpr, -BX, -BY);
      root.P2_BOARDFIG.draw(o, Bc, J, { t: now, hairV: hv, glow: 1, swing: hv[0] * 1.4 });
      if (hurtFlash) { o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.globalAlpha = 0.6 * (1 - (tt - sh.shake) / 90); o.fillStyle = '#fff'; o.fillRect(0, 0, off.width, off.height); o.restore(); }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(255,130,45,0.55)'; g.shadowBlur = 3.5 * dpr; g.drawImage(off, 0, 0); g.restore();
      if (!root.P2_LOWRES && SIv) { if (SIl) SIv.push(now - SIl); SIl = now; if (SIv.length >= 16) { var md = SIv.slice().sort(function (x, y) { return x - y; })[8]; if (md > 24) { root.P2_LOWRES = 1; if (!root.P2_OTSRES) root.P2_OTSRES = md > 33 ? 0.5 : 0.75; } SIv = null; } } /* v6.5.70 perf: a device that can't hold ~40 fps -> strikes start at 1x pixels */
      if (gameEl && gameEl.classList.contains('vfinal') && t >= 900) { raf = 0; frozen = true; if (st) st.frozen = 1; return; } /* v6.5.70 perf: the victory screen is up -> keep this last frame, the loop stops */
      raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame); }
  root.P2_STAND = { start: start, stop: stop, MODES: MODES, state: function () { return st && st.mode; }, poke: function () { pokeT = performance.now(); }, relax: function () { return fw; }, onFrame: null, ctx: null };
})(typeof window !== 'undefined' ? window : this);
