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
      { pre: [['ryo', 'A real bed. With a door. I\u2019m going to sleep like a rock.', { hype: 1 }], ['aoi', 'You sleep like a rock anywhere. Press the button, Ryo.']], post: [['ryo', 'Ding! Fancy.', { hype: 1 }]] },
      { pre: [['ryo', 'Race you to the room!', { hype: 1 }], ['aoi', 'It\u2019s an elevator. Nobody races an elevator.']], post: [['ryo', 'Told you. I win.', { hype: 1 }]] },
      { pre: [['ryo', 'Two whole hours. Not one second less.', { hype: 1 }], ['aoi', 'I\u2019m timing you. Go on, press it.']], post: [['aoi', 'Look at that carpet. We\u2019re underdressed.']] }
    ],
    strategic: [
      { pre: [['aoi', 'Two hours, full recovery. Best yen we\u2019ve spent all week.'], ['ryo', 'Then quit doing math and press the button.']], post: [['aoi', 'One hallway, one exit, good lighting. I approve.']] },
      { pre: [['aoi', 'Quiet floor, a door that locks, no Punks. Perfect.'], ['ryo', 'You\u2019re smiling.'], ['aoi', 'I\u2019m calculating.']], post: [['ryo', 'You rate hotels like crime scenes.']] },
      { pre: [['aoi', 'Lobby, desk, lift. Clean sightlines the whole way up.'], ['ryo', 'It\u2019s a hotel, Aoi. Just press it.']], post: [['aoi', 'Room first. Then the plan.']] }
    ],
    balanced: [
      { pre: [['ryo', 'Ms. Kanda\u2019s treating us right. Let\u2019s not waste it.'], ['aoi', 'Agreed. A proper rest, for both of us.']], post: [['ryo', 'Smells like clean sheets already.']] },
      { pre: [['aoi', 'We earned this, Ryo.'], ['ryo', 'We did. Race you to the bed?'], ['aoi', 'Walk. Together.']], post: [['aoi', 'Together. See, that wasn\u2019t hard.']] },
      { pre: [['ryo', 'Quiet lobby, quiet floor. I think I like this place.'], ['aoi', 'Me too. Go on, partner, press it.']], post: [['ryo', 'Best ding I\u2019ve ever heard.']] }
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
    if (!on) { if (b && b.parentNode) b.parentNode.removeChild(b); return; }
    if (b) return; b = document.createElement('button'); b.id = 'hrskip'; b.type = 'button'; b.textContent = 'Skip';
    b.style.cssText = 'position:fixed;right:10px;top:44px;z-index:92;min-width:64px;min-height:44px;padding:0 16px;border:2px solid #f6f1e4;background:#1a2740;color:#f6f1e4;font:700 14px/1 system-ui,sans-serif;border-radius:10px';
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); ev('world:hr:skip:btn'); skipNow(); }; document.body.appendChild(b); }
  function fadeEl(on, ms) { if (!RUN) return; var f = RUN.fade; if (!f) { f = RUN.fade = document.createElement('div'); f.id = 'hrfade'; f.style.cssText = 'position:fixed;inset:0;z-index:90;background:#000;opacity:0;pointer-events:all;transition:opacity .6s';
      /* inside #world (same stacking context as #wrest, since #app is position:fixed) so the rest meter can sit above the black */
      var wl = document.getElementById('world'); (wl || document.body).appendChild(f); }
    f.style.transitionDuration = (ms || 600) + 'ms'; f.style.pointerEvents = 'all'; requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.opacity = on ? '1' : '0'; }); }); if (!on) setTimeout(function () { f.style.pointerEvents = 'none'; }, (ms || 600) + 60); /* clear again: it must never eat the dialogue taps */ }
  /* one runner for both walkers (the world frame calls W.cutRun(dt) while W.cut) */
  function mover(tg, done) { var fired = false, S = { r: tg.r, a: tg.a }, sp = 150;
    function fin() { if (fired) return; fired = true; if (RUN) RUN.walk = null; W.cutRun = HOLD; done && done(); }
    var run = function (dt) { var all = true; [[W.ryo, tg.r], [W.aoi, tg.a]].forEach(function (p) { var s = p[0], t = p[1]; if (!s || !t) return; var dx = t[0] - s.x, dy = t[1] - s.y, d = Math.hypot(dx, dy), st = sp / Math.max(0.05, cinK()) * dt;
        if (d <= st) { s.x = t[0]; s.y = t[1]; animWalk(s, 0); place(s, 0); return; } all = false; s.x += dx / d * st; s.y += dy / d * st; s.dir = faceDir(s.dir, dx, dy); animWalk(s, st); place(s, 0); }); if (all) fin(); };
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
