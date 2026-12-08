/* @@FFF_AMB2_BEGIN (tools/takedown/amb2_block.js + amb2.js, wired by tools/takedown/wire_amb2.py; Erik t3885u-t3890u, Dec 7 2026): the NEW regular
 * ambushes. Aoi FRONT: foot-out low ready -> one full spin -> two thrusts with the HILT of her sheathed sword (gut, then chest = the hit).
 * Ryo FRONT: step in, weight drops, lunge + straight gut punch, he folds over the fist (the hit), crumples. Ryo BACK: running lariat across the
 * back of the neck, both feet planted at the hit, he pitches forward face-down. Code-painted live on the shared rig (the Alley Cat rig,
 * FFF_TD3.rig()) on a world-space canvas, both sprites hidden while it plays. Aoi BACK: hilt into his back (the hit), he goes rigid, push-kick,
 * he collapses face-down. Alley Cat routes first
 * (ambStrike -> opnTD) and never reaches here. Hit-stops (70 / 280 ms) and the 'amb2f' sting (1.45x, 120 ms freeze, 650 ms) stay under Alley
 * Cat's (330 ms hit-stop, 1.55x, 140 ms, 850 ms; Erik t3890u); no slow-mo. Outcome is unchanged: KO = he drops and stays
 * down (then the usual ambKO), fight = he staggers back and the battle starts from the existing front sting. impact() fires once at the second
 * thrust, done() once at the end. rAF only while it plays; holds while the game is paused. Non-lethal: no blade, no blood. */
(function () { try {
  var SRC = function () { /*@@AMB2@@*/ };
  function rig() { var F = root.FFF_TD3 && root.FFF_TD3.rig ? root.FFF_TD3.rig() : null; if (!F) return null;
    if (!F.AMB2) { try { SRC.call(window); } catch (e) { ev('world:amb2f:err:' + (e && e.message)); return null; } } return F.AMB2 && F.AMB2.AOIF ? F : null; }
  if (!AMBS.amb2f) AMBS.amb2f = { Z: 1.45, fz: 120, T: 650, sh: 2, col: '255,244,220', rg: 3 }; /* new tier; AMBS.alley / front / back untouched */
  var MV = { aoi_front: 'AOIF', ryo_front: 'RYOF', ryo_back: 'RYOB', aoi_back: 'AOIB' }, ME0 = { aoi: 'AOI', ryo: 'RYO' };
  var HK = {}; function hOf(F, who) { if (HK[who]) return HK[who]; F.use(who); var c = F.cellCanvas(400, 520), g = c.getContext('2d'); F.figure(g, F.raIdle(0), { A: 0, cx: 200, gy: 500, k: 1, pitch: 0 });
    var d = g.getImageData(0, 0, 400, 520).data, y0 = 520, y1 = 0; for (var y = 0; y < 520; y++) for (var x = 0; x < 400; x += 2) if (d[(y * 400 + x) * 4 + 3] > 40) { if (y < y0) y0 = y; if (y > y1) y1 = y; } c.width = c.height = 0; return HK[who] = Math.max(60, y1 - y0); }
  function play(r, q, who, side, flip, impact, done, vdir) {
    var F = rig(), s = q && q.s, mk = MV[who + '_' + side]; if (!F || !mk || !F.AMB2[mk] || !s || !s.el || !r || !r.el) return false;
    var M = F.AMB2[mk], ME = ME0[who], aoi = who === 'aoi', A = W.ambOn, ko = !!(A && A.fx && A.fx.ko), vic = root.FFF_TD3.vicOf(q.id), view = vdir === 'up' || vdir === 'down' ? vdir : 'side', mir = view !== 'side' ? false : !!flip, sx = mir ? -1 : 1, N = ko ? M.N : (M.fEnd || M.nFight), stKo = ko || !!M.fightFall; /* fight-start: the fall moves (Aoi / Ryo back) use the knockout fall up to the floor, the battle starts at the moment of impact */
    var ofk = typeof ofEq === 'function' ? ofEq(who) : null, keepV = F.VARS[ME]; if (ofk && F.VARS[ME + '_' + ofk]) F.VARS[ME] = F.VARS[ME + '_' + ofk];
    var K = SPH * (s.k || 1) * (235 / 272) / hOf(F, ME), CW = view === 'side' ? 340 : 200, CH = view === 'side' ? 200 : 300, vxC = view === 'side' ? 190 : 100, gyC = view === 'side' ? CH - 14 : view === 'down' ? CH - 22 : 150, RS = Math.min(4, 2 * Math.max(1, W.S || 1));
    var cv = document.createElement('canvas'); cv.className = 'td3 amb2f'; cv.width = CW * RS; cv.height = CH * RS; var g = cv.getContext('2d');
    cv.style.cssText = 'position:absolute;left:0;top:0;width:' + CW + 'px;height:' + CH + 'px;pointer-events:none;transform:translate3d(' + (s.x - (mir ? CW - vxC : vxC)).toFixed(1) + 'px,' + (s.y - gyC).toFixed(1) + 'px,0)' + (mir ? ' scaleX(-1)' : '') + ';transform-origin:50% 50%;z-index:' + (102 + Math.round(s.y));
    var wv0 = document.getElementById('wv') || document.body, qms = [].slice.call(wv0.querySelectorAll('.qmark,.wemo,[class*="ntc"],[class*="sus"],[class*="qm"]')).concat([].slice.call(wv0.querySelectorAll('i,b,span,div')).filter(function (e) { return !e.childElementCount && /^[!?\u2757\u2753]$/.test((e.textContent || '').trim()); })).filter(function (e) { return e !== cv && e.style.visibility !== 'hidden'; });
    qms.forEach(function (e) { e.style.visibility = 'hidden'; }); /* no ! / ? bubble over the move */
    layer.appendChild(cv); var vis0 = [r.el.style.visibility, s.el.style.visibility]; r.el.style.visibility = 'hidden'; s.el.style.visibility = 'hidden';
    /* the blow is blunt: her old front strike's slash sound and slash arc are skipped, this move plays its own hit */
    var imp = function () { var p0 = AU.play, sf = ambSlashFx; AU.play = function (n) { if (/^(slash|hit|hit_b|fist)$/.test(n)) return null; return p0.apply(this, arguments); };
      ambSlashFx = function () { ev('world:amb2f:noslash'); }; try { impact(); } finally { AU.play = p0; ambSlashFx = sf; } };
    s.x0 = s.x; s.y0 = s.y; var f = 0, last = opnNow(), fz = 0, h1 = false, h2 = false, h3 = false, wh = false, ended = false, tok = W.amb2fTok = (W.amb2fTok || 0) + 1, t0 = last, S = null;
    ev('world:amb2f:start:' + who + ':' + side + ':' + q.id + ':' + vic + ':' + (ko ? 'ko' : 'fight') + ':' + view + ':' + (mir ? 'left' : 'right'));
    var snapOn = false, bu = 9, sl = 9; /* the fight-start snap: freeze + burst ring + flash, then a short slow-mo ramp (real time) */
    function draw() { g.setTransform(RS, 0, 0, RS, 0, 0); g.clearRect(0, 0, CW, CH); S = M.state(f, vic, { vx: vxC, gy: gyC, view: view }, K, stKo); F.AMB2.paint(g, S, K);
      if (snapOn && bu < 0.34) { var pt = F.AMB2.vicPt(S); F.AMB2.burst(g, { x: pt[0], y: pt[1] - 6 * K, u: bu / 0.34, big: true }, K); } return S; }
    function snapStart(stopMs) { if (snapOn || ko) return; snapOn = true; bu = 0; sl = -1; fz = Math.max(fz, stopMs / 1000); try { cv.animate([{ filter: 'brightness(1.9) saturate(1.2)' }, { filter: 'none' }], { duration: 190 }); } catch (eF) {} ev('world:amb2f:snap:' + who + ':' + side + ':' + f.toFixed(1)); }
    function drawVic() { g.setTransform(RS, 0, 0, RS, 0, 0); g.clearRect(0, 0, CW, CH); var v = S.list[1]; F.use(v.who); F.figure(g, JSON.parse(JSON.stringify(v.P)), { A: v.o.A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: v.o.pitch || 0 }); }
    function restore() { F.VARS[ME] = keepV; qms.forEach(function (e) { e.style.visibility = ''; }); }
    function finish() { if (ended) return; ended = true; var a = S.list[0], v = S.list[1];
      var wx = s.x + sx * (a.o.cx - vxC), ex = s.x + sx * (v.o.cx - vxC), wy = s.y + (a.o.gy - gyC), ey = s.y + (v.o.gy - gyC);
      if (typeof okAt !== 'function' || okAt(wx, s.y)) { r.x = wx; r.y = view === 'side' ? s.y : wy; } r.dir = view === 'down' ? 0 : view === 'up' ? 3 : (mir ? 1 : 2); if (ko) r.el.style.visibility = vis0[0]; r.sheet = null; place(r, 0);
      if (typeof okAt !== 'function' || okAt(ex, s.y)) { s.x = ex; if (view !== 'side') s.y = ey; place(s, 0); }
      ev('world:amb2f:end:' + (ko ? 'ko' : 'fight') + ':' + Math.round(opnNow() - t0));
      if (ko) { var cx2 = document.createElement('canvas'); cx2.width = cv.width; cx2.height = cv.height; cx2.className = cv.className; cx2.getContext('2d').drawImage(cv, 0, 0); cx2.style.cssText = cv.style.cssText; cx2.style.zIndex = String((+cv.style.zIndex || 0) + 1); layer.appendChild(cx2); /* no one-frame swap: the last painted pose fades out over ~6 frames above his real standing sprite */
        root.requestAnimationFrame(function () { root.requestAnimationFrame(function () { cx2.style.transition = 'opacity .2s'; cx2.style.opacity = '0'; setTimeout(function () { cx2.remove(); }, 240); }); });
        drawVic(); restore(); /* he stays down on the painted canvas until the usual knockout takes over (its lying cel), then it goes */
        var n = 0; (function off() { var gone = !s.el.isConnected || W.ambOn !== A; if (++n < 50 && !gone) { setTimeout(off, 100); return; }
          if (s.el.isConnected && W.inside) { cv.style.transition = 'opacity .6s'; cv.style.opacity = '0'; setTimeout(function () { cv.remove(); }, 650); } else cv.remove(); })();
        done(); return; }
      F.VARS[ME] = keepV; restore(); /* fight: no vanishing frames (Erik, Dec 7): the painted pair stays on screen (the real sprites stay hidden under it) until the battle screen is up, so the swirl sees exactly the last pose and nothing pops */
      var snapD = null, goFight = function () { done(); var wn = 0, rise = side === 'back'; (function wait() { var gm = document.getElementById('game'), on = gm && gm.classList.contains('on'); if (!on && ++wn < 140) { setTimeout(wait, 50); return; }
        if (rise && on) { try { getUp(0); } catch (eG) {} }
        r.el.style.visibility = vis0[0]; if (s.el) s.el.style.visibility = vis0[1]; place(r, 0); place(s, 0); cv.remove(); if (snapD) snapD.remove(); })(); };
      try { /* the battle swirl re-paints the world from its own sprite list (snapMap draws .wsp images, not canvases): hand it the painted pair as one picture so the swirl sees this exact pose */
        var tc = document.createElement('canvas'); tc.width = cv.width; tc.height = cv.height; var tg = tc.getContext('2d'); if (mir) { tg.translate(tc.width, 0); tg.scale(-1, 1); } tg.drawImage(cv, 0, 0);
        var url = tc.toDataURL('image/png'), im = new Image(); im.src = url; SWC[url] = im; snapD = document.createElement('div'); snapD.className = 'wsp amb2snap';
        snapD.style.cssText = 'position:absolute;left:0;top:0;width:' + CW + 'px;height:' + CH + 'px;opacity:.01;pointer-events:none;background-image:url(' + url + ');background-size:100% 100%;transform:translate3d(' + (s.x0 - (mir ? CW - vxC : vxC)).toFixed(1) + 'px,' + (s.y0 - gyC).toFixed(1) + 'px,0);z-index:' + (101 + Math.round(s.y0));
        layer.appendChild(snapD); (im.decode ? im.decode() : Promise.resolve()).then(goFight, goFight); } catch (eSn) { goFight(); } }
    function getUp(n) { /* the battle opens with the enemy on the floor: squashed flat and low (set before the swirl lifts), then he pushes up and rocks onto his feet in ~440 ms (transform only, on his battle figure) */
      var fe = document.querySelector('#fE .fighter') || document.getElementById('fE'); if (!fe || !fe.animate) return; var FLAT = 'translateY(9%) scale(1.22,.2) rotate(-5deg)';
      if (document.getElementById('wswirl') && (n || 0) < 80) { fe.style.transformOrigin = '50% 100%'; fe.style.transform = FLAT; setTimeout(function () { getUp((n || 0) + 1); }, 40); return; }
      fe.style.transformOrigin = '50% 100%'; fe.style.transform = '';
      fe.animate([{ transform: FLAT, offset: 0 }, { transform: 'translateY(6%) scale(1.14,.46) rotate(4deg)', offset: 0.3 }, { transform: 'translateY(2%) scale(1.04,.82) rotate(-3deg)', offset: 0.62 }, { transform: 'translateY(0) scale(.98,1.04) rotate(1deg)', offset: 0.86 }, { transform: 'none', offset: 1 }], { duration: 440, easing: 'cubic-bezier(.25,.7,.3,1)' }); ev('world:amb2f:getup'); if (window.__GUDBG) { window.__gu = []; var t00 = performance.now(), cn = 0; (function sm() { window.__gu.push([Math.round(performance.now() - t00), getComputedStyle(fe).transform.slice(0, 40), fe.getBoundingClientRect().height | 0]); if (++cn < 40) requestAnimationFrame(sm); })(); } }
    (function tick() { if (W.amb2fTok !== tok) { if (!ended) { restore(); cv.remove(); r.el.style.visibility = vis0[0]; s.el.style.visibility = vis0[1]; } return; }
      var now = opnNow(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (W.paused || root.FFF_MENU_OPEN) { root.requestAnimationFrame(tick); return; } /* holds under the pause / Menu */
      if (snapOn) bu += dt;
      if (fz > 0) { fz -= dt; if (snapOn && bu < 0.34) draw(); root.requestAnimationFrame(tick); return; }
      var ts = 1; if (snapOn) { if (sl < 0) sl = 0; sl += dt; ts = 0.28 + 0.72 * Math.min(1, sl / 0.3) * Math.min(1, sl / 0.3); }
      f += dt * 30 * ts;
      if (!ko && !snapOn && M.snap > 0 && M.snap !== M.ko && f >= M.snap) { f = M.snap; try { AU.play(aoi ? 'opn_blunt' : 'opn_punch', { gain: 0.8 }); } catch (eS2) {} snapStart(Math.min(M.stop || 280, 120)); draw(); root.requestAnimationFrame(tick); return; }
      if (!wh && f >= (aoi ? (side === 'back' ? 6 : 9) : side === 'back' ? 9 : 8)) { wh = true; try { AU.play(aoi ? 'whoosh_b' : 'whoosh', { gain: 0.6 }); } catch (eW) {} }
      if (!h1 && M.hit1 > 0 && f >= M.hit1) { f = M.hit1; h1 = true; fz = 0.07; draw(); try { AU.play('opn_punch', { gain: 0.7 }); } catch (e1) {} try { opnRumble('ambAoiFront'); } catch (eR) {} ev('world:amb2f:hit1'); root.requestAnimationFrame(tick); return; }
      if (!h2 && f >= M.ko) { f = M.ko; h2 = true; fz = (ko ? (M.stop || 280) : Math.min(M.stop || 280, 120)) / 1000; if (!ko && M.snap === M.ko) snapStart(110); draw();
        if (A && !A.stung) { try { if (ambSting('amb2f', s, r)) A.stung = 1; } catch (eS) {} } /* our own lighter sting for KO and fight (impact then skips the old front / back sting) */
        try { AU.play(aoi ? 'opn_blunt' : 'opn_punch', { gain: 0.95 }); } catch (e2) {} imp(); ev('world:amb2f:hit2:' + who + ':' + side); root.requestAnimationFrame(tick); return; }
      if (!h3 && M.hit2 > 0 && f >= M.hit2) { f = M.hit2; h3 = true; fz = 0.06; draw(); try { AU.play('opn_punch', { gain: 0.7 }); } catch (e3) {} ev('world:amb2f:kick'); root.requestAnimationFrame(tick); return; } /* Aoi back: the push-kick */
      if (f >= N) { f = N; draw(); finish(); return; }
      draw(); root.requestAnimationFrame(tick); })();
    return true; }
  root.FFF_AMB2 = { play: play, rig: rig };
  ev('world:amb2f:ready');
} catch (eT) { try { ev('world:amb2f:err:' + (eT && eT.message)); } catch (e2) {} } })();
/* @@FFF_AMB2_END */
