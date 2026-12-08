/*MB_BEGIN*/
/* bike-merge (Ernest t3884u): the motor-scooter chase. The Gate Plaza take-out (sotaRackHandoff) leaves Ryo and Aoi seated on the two scooters
 * (world/mb_atlas.webp, tools/mbike); bikeChase() then rides them out east along the plaza and down Gate Avenue (scripted, the map camera follows),
 * the Alley Cat push-in (AMBS.alley: 1.42x on the approach, 1.55x as they pull up to the Front Gate, a 330 ms freeze, a quick fade to black) and
 * the chase itself runs in chase/index.html (tools/mbchase/pack.py: the standalone proto7 chase, art + sounds as files, loaded in an iframe that is
 * preloaded and warmed while the shrine scene reads, or at the pickup on a resume). It plays on the game's own AudioContext (sfx bus + sfx volume). Its lot arrival,
 * dissolve and station card play inside the frame; at END_T.HAND the game's station scene (FFF_DISTRICT.station.play, from the ticket machines)
 * starts under the frame and the frame fades out. LOST + retry, the spirit meters and every sound stay the chase's own.
 * Saves: __chPrep's pickup checkpoint (SAVE.chk) is written at the ride-out, so a reload anywhere from there to the station resumes at the pickup
 * (__chResume -> toPickup -> readyPrompt -> ride); SAVE.chase / SAVE.bike are written when the station scene ends (mbEnd). The old kick-scooter
 * district chase is kept as bikeChaseOld (unused). */
var MB = { src: 'chase/index.html?v=mb1&emb=1', dep0: 12, vmax: 240, acc: 300, ess: { platform: 8, gate: 5 } };
var MBF = null, MBE = null;
function mbAudio() { var A = root.AUDIO && root.AUDIO.st; if (!A || !A.ctx) return null; var c = A.ctx, F = MBF || {};
  try { if (!F.bus || F.bus.context !== c) { F.bus = c.createGain(); F.bus.connect(A.fx || A.master); } F.bus.gain.value = A.sfxOn ? (A.sfxVol == null ? 1 : A.sfxVol) : 0; } catch (e) { return null; }
  return { c: c, o: F.bus }; }
/* the chase frame: created early (the take-out), hidden; its scripts load and wait; the warm-up waits for mbQuiet(), the loop for mbGo() */
function mbPreload() { if (MBF && MBF.fr && MBF.fr.isConnected) return MBF; var F = MBF = { quiet: 0, ready: 0, t0: performance.now() };
  var fr = F.fr = document.createElement('iframe'); fr.id = 'mbfr'; fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1; fr.title = 'The chase';
  fr.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;border:0;margin:0;padding:0;background:#0b0810;z-index:941;opacity:0;visibility:hidden;pointer-events:none;transition:opacity 260ms ease';
  fr.src = MB.src + ((root.FFF_MB_DEMO || root.FFF_BIKE_BOT) ? '&demo=1' : ''); document.body.appendChild(fr); ev('world:mb:preload'); return F; }
function mbQuiet(perm) { var F = MBF; if (!F) return; if (perm) F.quiet = 1; if (F.warmR) { var r = F.warmR; F.warmR = null; ev('world:mb:warm'); r(); } } /* a black screen: a waiting warm-up runs now (perm: from here on, any time) */
function mbGo() { var F = MBF; if (!F) return; F.goNow = 1; if (F.goR) { var r = F.goR; F.goR = null; r(); } }
function mbDrop() { var F = MBF; MBF = null; if (!F) return; try { if (F.win && F.win.SFX && F.win.SFX.dispose) F.win.SFX.dispose(); } catch (e) {} try { if (F.bus) F.bus.disconnect(); } catch (e2) {} if (F.fr) { try { F.fr.src = 'about:blank'; } catch (e3) {} F.fr.remove(); } ev('world:mb:drop'); }
root.FFF_MB = { host: function (win) { var F = MBF || mbPreload(); F.win = win;
    F.end = { title: bkStn().name, sub: bkStn().jp, target: null, onEnd: function (o) { if (F.onEnd) F.onEnd(o); }, onHand: function (o) { if (F.onHand) F.onHand(o); } };
    return { audio: mbAudio, end: F.end, lose: !!root.FFF_MB_LOSE, test: !!root.FFF_MB_TEST,
      reset: function (ph) { if (ph !== 'cmd') ev('world:mb:reset:' + ph); if (F.onReset) F.onReset(ph); },
      warm: function () { return new Promise(function (r) { if (F.quiet) r(); else F.warmR = r; }); },
      wait: function () { F.ready = 1; ev('world:mb:ready'); return new Promise(function (r) { if (F.goNow) r(); else F.goR = r; }); } }; },
  preload: mbPreload, quiet: mbQuiet, go: mbGo, drop: mbDrop, cfg: MB, frame: function () { return MBF; } };
/* the scooters' engine on the map (the chase has its own): a two-stroke buzz, a starter whirr before it catches */
function mbEngine(on, v) { var X = sotaAC(); if (on !== 'stop' && !X) return; var c = X ? X.c : null, t = c ? c.currentTime : 0;
  if (on === 'start') { if (MBE) return; ev('world:mb:snd:start'); var tv = X.v;
    var o1 = c.createOscillator(), o2 = c.createOscillator(), lf = c.createOscillator(), lg = c.createGain(), am = c.createGain(), lp = c.createBiquadFilter(), g = c.createGain();
    o1.type = 'sawtooth'; o2.type = 'square'; lf.type = 'sine'; o1.frequency.value = 46; o2.frequency.value = 92.6; lf.frequency.value = 23; lg.gain.value = 0.45; am.gain.value = 0.55; lf.connect(lg); lg.connect(am.gain);
    lp.type = 'lowpass'; lp.frequency.value = 650; lp.Q.value = 1.4; o1.connect(am); o2.connect(am); am.connect(lp); lp.connect(g); g.connect(X.o);
    g.gain.setValueAtTime(0.0001, t); g.gain.setValueAtTime(0.0001, t + 0.32); g.gain.exponentialRampToValueAtTime(0.055 * tv, t + 0.42);
    var s = c.createOscillator(), sg = c.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(22, t); s.frequency.exponentialRampToValueAtTime(64, t + 0.34); sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(0.05 * tv, t + 0.05); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.36); s.connect(sg); sg.connect(X.o); s.start(t); sotaNode(X, s, t + 0.4);
    [o1, o2, lf].forEach(function (n) { n.start(t); X.A.live.push(n); }); MBE = { n: [o1, o2, lf], o1: o1, o2: o2, lf: lf, lp: lp, g: g, X: X }; return; }
  var E = MBE; if (!E) return; c = E.X.c; t = c.currentTime;
  if (on === 'stop') { MBE = null; ev('world:mb:snd:stop'); var d = v || 0.12; try { E.g.gain.cancelScheduledValues(t); E.g.gain.setValueAtTime(Math.max(0.0001, E.g.gain.value), t); E.g.gain.exponentialRampToValueAtTime(0.0001, t + d); } catch (e) {}
    E.n.forEach(function (n) { try { n.stop(t + d + 0.05); } catch (e) {} var i = E.X.A.live.indexOf(n); if (i >= 0) E.X.A.live.splice(i, 1); }); return; }
  v = Math.max(0, Math.min(1, v || 0)); E.o1.frequency.setTargetAtTime(46 + v * 92, t, 0.12); E.o2.frequency.setTargetAtTime(92.6 + v * 184, t, 0.12); E.lf.frequency.setTargetAtTime(23 + v * 38, t, 0.12);
  E.lp.frequency.setTargetAtTime(650 + v * 1500, t, 0.15); E.g.gain.setTargetAtTime((0.055 + v * 0.045) * E.X.v, t, 0.15); }
/* the take-out's sounds, on frame changes */
function mbCue(f, prev) { if (f === prev) return; var m = /_(hel1|grip|bp1|turn1|mount|sit)$/.exec(f || ''); if (!m) return; var k = m[1];
  if (k === 'hel1') sotaSndRack('swish'); else if (k === 'grip') { if (/_hel1$/.test(prev || '')) sotaSndRack('snap'); } else if (k === 'bp1' || k === 'turn1') sotaSndRack('roll'); else if (k === 'mount') sotaSndRack('kick'); else if (k === 'sit' && !MBE) mbEngine('start'); }
/* the riders on the scooters at their map spots (the take-out leaves them up; a resume puts them up) */
function mbSeat(P) { var ry = W.ryo, ao = W.aoi; P = P || [[ry.x, ry.y], [ao.x, ao.y]]; RKS.busy = 1;
  if (!RKS.el.R) rkPut('R', 'ryo_sit', P[0][0], P[0][1]); if (!RKS.el.A) rkPut('A', 'aoi_sit', P[1][0], P[1][1]);
  ry.el.style.visibility = 'hidden'; ao.el.style.visibility = 'hidden'; ev('world:mb:seat'); }
/* the take-out's pull-back lands where the ride's camera starts (centred on the two scooters, leading south), so the ride never swings back */
function mbCamOut(ms) { var c = camAt((RKT.L[0] + RKT.L[1]) / 2 + 16, RKT.AY + 41 + 16); W.cam.x = c[0]; W.cam.y = c[1]; sotaCamBase(ms, null); }
/* the take-out's close shot (a held map animation) hands over to the live camera where it stands: no jump at the ride start */
function mbCamHand() { if (typeof sotaCamNow !== 'function' || !W._sotaAn) return; var c = sotaCamNow();
  if (Math.abs(c.S - W.S) < 0.01) { W.cam.x = c.x; W.cam.y = c.y; sotaCamEnd(); camera(true); return; }
  sotaCamGo([{ S: W.S, x: c.x, y: c.y }], 260, 'ease-out', function () { W.cam.x = c.x; W.cam.y = c.y; sotaCamEnd(); camera(true); }); W.cam.x = c.x; W.cam.y = c.y; }
/* the riders' midpoint on the (unzoomed) screen, from their map spots */
function mbMid(B) { var mx = 0, my = 0; B.ride.forEach(function (q) { var p = mbAt(q.P, q.s); mx += p[0]; my += p[1]; }); return [mx / 2, my / 2 - 10]; }
/* a rounded-corner route east then south: dense points with headings (deg: 0 east, 90 south) */
function mbRoute(x0, y0, lane, y1, rad) { var P = [], i, a; for (var x = x0; x < lane - rad; x += 2) P.push([x, y0, 0]);
  for (i = 0; i <= 16; i++) { a = -Math.PI / 2 + Math.PI / 2 * i / 16; P.push([lane - rad + Math.cos(a) * rad, y0 + rad + Math.sin(a) * rad, 90 * i / 16]); }
  for (var y = y0 + rad + 2; y <= y1; y += 2) P.push([lane, y, 90]); var s = 0; P[0][3] = 0; for (i = 1; i < P.length; i++) { s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); P[i][3] = s; } return P; }
function mbAt(P, s) { var lo = 0, hi = P.length - 1; if (s <= 0) return P[0]; if (s >= P[hi][3]) return P[hi]; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (P[m][3] <= s) lo = m; else hi = m; } var a = P[lo], b = P[hi], f = (s - a[3]) / Math.max(0.001, b[3] - a[3]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
function mbFrame(who, h, t, mv) { var b = mv && (Math.floor(t * 9) % 2); if (h < 24) return who + (b ? '_rideE1' : '_sit'); if (h < 66) return who + '_rideSE'; return who + (b ? '_rideS1' : '_rideS0'); }
function mbScr(els) { var wv = document.getElementById('wv'), vr = wv.getBoundingClientRect(), x = 0, y = 0, n = 0; els.forEach(function (e) { if (!e) return; var r = e.getBoundingClientRect(); x += r.left + r.width / 2; y += r.top + r.height * 0.45; n++; }); return n ? [x / n - vr.left, y / n - vr.top] : [vr.width / 2, vr.height / 2]; }
function mbZoom(B, st) { var wv = document.getElementById('wv'), wd = document.getElementById('world'), P = AMBS.alley, k = cinK(); if (!wv || !wd || !wv.animate || !ambStingOK()) return;
  try { if (st === 1) { var m0 = mbMid(B), o = [(m0[0] - W.cam.x) * W.S, (m0[1] - W.cam.y) * W.S]; B.zo = o; wv.style.transformOrigin = o[0] + 'px ' + o[1] + 'px';
      B.zan = wv.animate([{ scale: 1 }, { scale: P.Z1 }], { duration: Math.round(720 * Math.max(k, 0.3)), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
      var ov = B.zov = document.createElement('div'); ov.id = 'ambFx'; ov.style.cssText = 'position:absolute;inset:0;z-index:6;pointer-events:none;background:radial-gradient(ellipse at ' + o[0] + 'px ' + o[1] + 'px,rgba(0,0,0,0) 30%,rgba(14,8,0,.5) 100%)';
      ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'both' }); wd.appendChild(ov); ev('world:mb:zoom:1'); return; }
    var z0 = 1; try { z0 = parseFloat(getComputedStyle(wv).scale) || P.Z1; } catch (e) {} if (B.zan) { try { B.zan.commitStyles(); } catch (e1) {} B.zan.cancel(); }
    var SAT = 'saturate(.35) contrast(1.1)'; B.zan = wv.animate([{ scale: z0, filter: 'none', easing: 'cubic-bezier(.1,.8,.3,1)' }, { scale: P.Z, filter: SAT, offset: 0.22 }, { scale: P.Z, filter: SAT }], { duration: 330, fill: 'forwards' });
    var o2 = B.zo || mbScr([RKS.el.R, RKS.el.A]), fl = document.createElement('i'); fl.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at ' + o2[0] + 'px ' + o2[1] + 'px,rgba(' + P.col + ',.9),rgba(' + P.col + ',0) 38%)';
    if (B.zov) { B.zov.appendChild(fl); fl.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'both' }); B.zov.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 10, fill: 'forwards' }); }
    if (root.cuMusic) root.cuMusic(true, 0.06, 450); B.hush = 1; ev('world:mb:zoom:2'); } catch (e2) { ev('world:mb:zoom:err'); } }
function mbUnzoom(B) { var wv = document.getElementById('wv'); try { if (B.zan) B.zan.cancel(); } catch (e) {} B.zan = null; if (B.zov) { B.zov.remove(); B.zov = null; } if (wv) { wv.style.transformOrigin = ''; wv.style.scale = ''; wv.style.translate = ''; wv.style.filter = ''; } if (B.hush && root.cuMusic) { root.cuMusic(false); B.hush = 0; } }
function mbDuck(k) { var A = root.AUDIO && root.AUDIO.st; try { if (A && A.ctx && W.ch1Chase && typeof sotaMusLvl === 'function') { var t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setTargetAtTime(sotaMusLvl(A) * k, t, 0.25); } } catch (e) {} }
/* the ride-out: Aoi leads east along the plaza, both swing south onto Gate Avenue; the push-in starts on the avenue, the freeze lands as they pull up to the Front Gate */
function mbRide(B) { var ry = W.ryo, ao = W.aoi, k = Math.max(0.05, cinK()); mbSeat(); ev('world:mb:ride');
  var R = [{ n: 'R', who: 'ryo', P: mbRoute(ry.x, ry.y, 1424, 3990, 34), s: 0, v: 0, d: 0.32 }, { n: 'A', who: 'aoi', P: mbRoute(ao.x, ao.y, 1458, 3990, 40), s: 0, v: 0, d: 0.06 }];
  B.ride = R; B.rt = 0; B.freeze = 0; if (!MBE) mbEngine('start'); B.engT = 0;
  W.pan = { mb: 1, run: function (dt) { if (B.freeze || (W._sotaAn && !B.z1)) return; var m = mbMid(B), c = camAt(m[0], m[1] + 26), f = Math.min(1, dt * (B.z1 ? 9 : 5)); W.cam.x += (c[0] - W.cam.x) * f; W.cam.y += (c[1] - W.cam.y) * f;
    /* the push-in keeps the pair where it found them on screen: the map camera stops at the map's south edge, so the rest is a translate inside the zoom's margin */
    if (B.z1 && B.zo) { var wv = document.getElementById('wv'); if (!wv) return; var s = 1; try { s = parseFloat(getComputedStyle(wv).scale) || 1; } catch (e) {} var o = B.zo, px = (m[0] - W.cam.x) * W.S, py = (m[1] - W.cam.y) * W.S,
      dx = o[0] - (o[0] + s * (px - o[0])), dy = o[1] - (o[1] + s * (py - o[1])), vw = wv.clientWidth || W.vw, vh = wv.clientHeight || W.vh;
      dx = Math.max(-(s - 1) * (vw - o[0]), Math.min((s - 1) * o[0], dx)); dy = Math.max(-(s - 1) * (vh - o[1]), Math.min((s - 1) * o[1], dy)); wv.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px'; } } };
  W.cutRun = function (dt) { if (B.freeze || B.out) return; dt = dt / k; B.rt += dt; var lead = 0, vm = 0;
    R.forEach(function (q, i) { if (B.rt < q.d) { rkPut(q.n, q.who + '_sit', q.P[0][0], q.P[0][1]); return; } var o = R[1 - i], ahead = o.s - q.s;
      var vmax = MB.vmax * (q.who === 'ryo' ? (ahead > 30 ? 1.12 : ahead < 18 ? 0.96 : 1) : 1); q.v = Math.min(vmax, q.v + MB.acc * dt); q.s += q.v * dt;
      var p = mbAt(q.P, q.s); rkPut(q.n, mbFrame(q.who, p[2], B.rt, q.v > 20), p[0], p[1]); lead = Math.max(lead, p[1]); vm = Math.max(vm, q.v); });
    B.engT += dt; if (B.engT > 0.08) { B.engT = 0; mbEngine('set', vm / MB.vmax); }
    if (!B.z1 && lead > 3700) { B.z1 = 1; mbZoom(B, 1); }
    if (!B.z2 && lead > 3872) { B.z2 = 1; B.freeze = 1; mbEngine('stop', 0.09); mbZoom(B, 2); ev('world:mb:freeze');
      setTimeout(function () { rkBlack(1, 250); ev('world:mb:black'); setTimeout(function () { mbOpen(B); }, 300); }, 330); } }; }
/* under the black: the map stops (it idles like the pause menu), the frame warms, then it fades in and the chase starts */
/* a cutscene defers save() until calm (save-solid); the checkpoint and the result are written now, under black, with the pair at the pickup spot */
function mbSave(why) { var S0 = root.FFF_SV && root.FFF_SV.SV; try { if (S0) S0.force = 1; save(); ev('world:mb:save:' + why); } catch (e) {} if (S0) S0.force = 0; }
function mbOpen(B) { if (B.out) return; B.out = 1; W.cutRun = null; mbUnzoom(B); ev('world:mb:open'); if (SAVE.chk) mbSave('chk');
  var wd = document.getElementById('world'); B.hold = { p: W.paused, v: wd ? wd.style.visibility : '' }; W.paused = true; if (wd) wd.style.visibility = 'hidden';
  var e = B.el = document.createElement('div'); e.id = 'bkui'; e.style.background = '#000'; document.body.appendChild(e); rkBlack(0, 30);
  var F = B.F = mbPreload(); F.onEnd = function (o) { B.gap = o && o.gap; B.chaseT = o && o.t; ev('world:mb:end'); };
  F.onHand = function (o) { if (B.gap == null && o) B.gap = o.gap; if (B.chaseT == null && o) B.chaseT = o.t; mbStation(B); };
  F.onReset = function (ph) { B.resets = (B.resets | 0) + 1; };
  mbQuiet(1); var n = 0;
  (function w() { if (W.bike !== B) return; if (!F.ready && ++n < 400) { setTimeout(w, 50); return; } if (!F.ready) { ev('world:mb:frame:timeout'); mbDrop(); mbStation(B); return; }
    try { var DZ = root.FFF_DISTRICT; if (DZ && DZ.stationPrep) DZ.stationPrep({ base: 'world/', station: bkStn(), audio: function () { return typeof sotaAC === 'function' && sotaAC(); } }); } catch (e0) {}
    F.fr.style.visibility = 'visible'; F.fr.style.pointerEvents = 'auto'; mbGo(); try { if (F.win && F.win.SFX) F.win.SFX.unlock(); } catch (e1) {}
    requestAnimationFrame(function () { F.fr.style.opacity = '1'; try { F.fr.contentWindow.focus(); } catch (e2) {} }); mbDuck(0.55); ev('world:mb:go:' + Math.round(performance.now() - F.t0)); })(); }
/* the station (the existing scene, from the ticket machines): its clock is the time since the riders hit the doors; the chase's gap buys a little */
function mbStation(B) { if (B.stnOn) return; B.stnOn = 1; var DZ = root.FFF_DISTRICT, k = cinK(), hold = Math.round(1300 * Math.max(k, 0.4)), F = MBF;
  var bon = Math.max(0, Math.min(1.5, (60 - (B.gap == null ? 60 : B.gap)) / 20)); B.dep = MB.dep0 + bon; ev('world:mb:station:' + B.dep.toFixed(1));
  var drop = function () { if (!F || !F.fr) return; F.fr.style.pointerEvents = 'none'; F.fr.style.transition = 'opacity 450ms ease'; F.fr.style.opacity = '0'; setTimeout(function () { if (MBF === F) mbDrop(); }, 520); };
  if (!(DZ && DZ.station && DZ.station.play)) { drop(); mbEnd(B, 'gate'); return; }
  try { if (DZ.stationPrep) DZ.stationPrep({ base: 'world/', station: bkStn(), audio: function () { return typeof sotaAC === 'function' && sotaAC(); } }); } catch (e0) {}
  new Image().src = 'world/bike_ban_cuhd.webp'; B.el.classList.add('stn'); B.st0 = performance.now();
  B.stn = DZ.station.play({ kind: 'live', from: 'ticket', keep: 1, D: 0, skill: B.botMode ? 'pro' : 'player', parent: B.el, z: 2, clock: function () { return (performance.now() - B.st0) / 1000; }, dep: B.dep,
    onPhase: function (n) { ev('world:bike:station:' + n); if (n === 'platform') sotaChaseCut((B.stn && B.stn.caught) ? 'platform' : 'gate'); },
    onBan: function (rect, k2, cont) { ev('world:bike:ban:window'); var kind = (B.stn && B.stn.caught) ? 'smirk' : 'wave'; setTimeout(function () { bkCloseUp(B, kind, hold, cont); }, Math.round(380 * Math.max(k, 0.3))); },
    covered: function () { return !!B.el.querySelector('.bkcu'); },
    onDone: function () { var ok = !!(B.stn && B.stn.caught); B.stn = null; mbEnd(B, ok ? 'platform' : 'gate'); } });
  mbDuck(0.8); drop(); }
function mbEnd(B, grade) { if (B.end) return; bkDlgUp(B); sotaChaseCut(grade); B.end = grade; ev('world:bike:end:' + grade); var t = B.chaseT || 0, best = (SAVE.bike && SAVE.bike.best) || 0, TD = bkTod(), ST = bkStn();
  SAVE.bike = SAVE.bike && typeof SAVE.bike === 'object' ? SAVE.bike : {}; SAVE.bike.runs = (SAVE.bike.runs | 0) + 1; SAVE.chase = 1; delete SAVE.chk; var GR = { road: 1, gate: 2, platform: 3 };
  if (!SAVE.bike.grade || GR[grade] > GR[SAVE.bike.grade]) SAVE.bike.grade = grade; if (grade === 'platform' && t > 0 && (!best || t < best)) { SAVE.bike.best = Math.round(t * 10) / 10; B.newBest = 1; } mbSave('end');
  var L = { platform: [['', '<p class="dim">They hit the platform as the doors slide shut in their faces.</p>'], ['', '<p class="dim">Behind the glass, the man in the long coat smirks.</p>'], ['aoi', 'Seconds. We missed him by seconds.']],
    gate: [['', '<p class="dim">Up the stairs, ' + TD.train + ' is already sliding out.</p>'], ['', '<p class="dim">From the last car, he watches them. Pleased with himself.</p>'], ['ryo', 'He waited to see us.']] }[grade];
  var n = MB.ess[grade] || 5, tm = Math.floor(t / 60) + ':' + ('0' + (t % 60).toFixed(1)).slice(-4);
  var fin = function () { SAVE.ess = (SAVE.ess | 0) + n; save(); ev('world:ess:' + n + ':bike'); if (typeof hud === 'function') hud(); toast('+' + n + ' Spirit Essence \u00b7 ' + (grade === 'platform' && t > 0 ? 'Time ' + tm + (B.newBest ? ' \u00b7 new best' : '') : 'The station'));
    scene(null, [['', '<p class="dim">Twelve minutes later, the all-stations local slides into Platform 2. Same line, slower.</p>'], ['aoi', 'He thinks he lost us.'], ['ryo', 'Let him think it.'],
      ['', '<p class="dim">The scooters stay in the station lot. They step aboard. The doors close on ' + ST.name + '.</p>']], function () { ev('world:bike:board'); mbClose(B); var d = B.done; if (d) d(); }); };
  var DZ = root.FFF_DISTRICT; if (DZ && DZ.stopSound) DZ.stopSound(); scene(null, L, fin); }
/* the station's last frame and the held map stay up until the stage clears under the next black (sotaShrineOff), so the plaza never flashes back */
function mbClose(B) { if (B.closed) return; B.closed = 1; sotaChaseCut('close'); mbEngine('stop'); mbUnzoom(B); if (B.stn) { try { B.stn.stop(); } catch (x) {} B.stn = null; } var DZ = root.FFF_DISTRICT; if (DZ && DZ.stopSound) DZ.stopSound(); mbDrop();
  [W.ryo, W.aoi].forEach(function (s, i) { s.x = B.home[i][0]; s.y = B.home[i][1]; s.dir = B.home[i][2]; });
  var off = function () { if (B.offDone) return; B.offDone = 1; var wd = document.getElementById('world'); if (B.hold) { W.paused = B.hold.p; if (wd) wd.style.visibility = B.hold.v; B.hold = null; } if (B.el) { B.el.remove(); } bkDlgDown(B); RKS.busy = 0; ev('world:mb:off'); };
  (W.sotaOffQ = W.sotaOffQ || []).push(off); setTimeout(off, 2600);
  W.bike = null; sLock(0, 'bike'); W.cut = false; W.cutRun = null; W.pan = null; camera(true); ev('world:bike:close'); }
function bikeChase(done, opt) { opt = opt || {}; if (W.bike) return; ev('world:bike:start'); if (root.__chPrep) root.__chPrep(opt); /* CHH: the pickup checkpoint */
  var B = W.bike = { mb: 1, t: 0, done: done, log: [], botMode: typeof opt.bot === 'string' ? opt.bot : (root.FFF_BIKE_BOT || '') }, r = W.ryo, a = W.aoi;
  B.home = [[r.x, r.y, r.dir], [a.x, a.y, a.dir]]; W.dlg = true; W.cut = true; sLock(1, 'bike'); W.path = []; W.arrive = null; W.camFocus = null; mbCamHand();
  mbPreload(); if (root.FFF_DISTRICT && root.FFF_DISTRICT.preload) root.FFF_DISTRICT.preload('world/');
  var go = function () { sotaChaseMusic(); mbRide(B); };
  if (opt.handoff || opt.pickup || opt.quick) { go(); return B; }
  scene(null, [['', '<p class="dim">Two scooters stand chained together in the Gate Plaza lot, keys in. Aoi cuts the cable with one strike.</p>'], ['aoi', 'The station\u2019s past the Front Gate. Eight minutes.'], ['ryo', 'Then we ride.']], function () {
    var TA = RKT.aoi, TR = RKT.ryo, A2 = TA[TA.length - 1], R2 = TR[TR.length - 1]; r.x = RKT.L[0] + R2[1]; r.y = RKT.AY + R2[2]; a.x = RKT.L[1] + A2[1]; a.y = RKT.AY + A2[2]; RKS.out = 1; RKS.ok = 0; mbSeat(); W.dlg = true; go(); });
  return B; }
/*MB_END*/
