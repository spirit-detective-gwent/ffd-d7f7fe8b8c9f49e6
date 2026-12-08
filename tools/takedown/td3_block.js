/* @@FFF_TD3_BEGIN (tools/takedown, Erik t1773u/t1774u, Dec 7): the Alley Cat takedown IS the approved v3 paired takedown, traced from Erik's reference
 * videos (Ryo: ref_b grab, throw-down, kneeling headlock + neck pull-up KO; Aoi: ref_a sheathed-sword hook behind the knees, hard drop, hilt slam KO).
 * Code-painted at run time on the shared rig (tools/ryoaoi/ra.js + the cast builds + tools/takedown/{roto,enemy,pair2}.js, embedded below by
 * tools/takedown/wire.py). Every arrival (side, above, below) plays this pair; the old straight / knee-sweep / _ambv takedown poses are gone.
 * Cinematic: the Alley Cat sting (medium close-up, now 1.4-1.6x), story time eases to 0.35x into the KO, 330 ms hit-stop with the existing
 * opn_punch / opn_blunt hit, then: KO (lone) = back to 1x, he stays down, the attacker stands, camera eases out; fight (crew) = the battle comes on
 * from the freeze. Non-lethal. rAF only while it plays; nothing keeps running after. */
(function () { try {
  var RIGSRC = function () { /*@@RIG@@*/ };
  var R = null; function rig() { if (R) return R; try { RIGSRC.call(window); R = window.RA; } catch (e) { ev('world:td3:err:rig:' + (e && e.message)); } return R; }
  AMBS.alley.Z = 1.55; AMBS.alley.Z1 = 1.42; /* Erik: medium close-up 1.4-1.6x (was 2.5 / 1.8) */
  /* victim build: the enemy's own painted rig when the cast pass made one, else the nearest generic build (THUG_S slim / THUG_T thick) */
  /* Enemies without their own rig yet (listed in AUDIT.md "Alley Cat takedown builds"): thick = bouncers / doormen / bosozoku; female = the shared
   * female-student base (BULLY3 build) for now; everyone else THUG_S. Bosses and mini-bosses never reach here (opnCheapFoe). */
  var THICK = /^(c2_boso|bouncer|c2_doorman|ck_dealer)/, FEM = /^(c3_mari|ck_hostess|hc2_mayu|tn_emi|tn_kyoko|tn_nene|nami|s_pony|nurse)/;
  function vicOf(id) { var F = rig(), k = String(id || '').toUpperCase(); if (root.FFF_TD3_VIC) return root.FFF_TD3_VIC; if (F.VARS[k]) return k; id = String(id || ''); return THICK.test(id) ? 'THUG_T' : FEM.test(id) ? 'BULLY3' : 'THUG_S'; }
  var HK = {}; function hOf(who) { if (HK[who]) return HK[who]; var F = rig(); F.use(who); var c = F.cellCanvas(400, 520), g = c.getContext('2d'); F.figure(g, F.raIdle(0), { A: 0, cx: 200, gy: 500, k: 1, pitch: 0 });
    var d = g.getImageData(0, 0, 400, 520).data, y0 = 520, y1 = 0; for (var y = 0; y < 520; y++) for (var x = 0; x < 400; x += 2) if (d[(y * 400 + x) * 4 + 3] > 40) { if (y < y0) y0 = y; if (y > y1) y1 = y; } c.width = c.height = 0; return HK[who] = Math.max(60, y1 - y0); }
  var START = { ryo: 18, aoi: 30 };
  function play(r, T, who, flip, impact, done, vdir) {
    var F = rig(), q = T.q, s = q.s, ryo = who !== 'aoi', P = F && F.TD2 && F.TD2[ryo ? 'RYO' : 'AOI'];
    if (!P || !s || !s.el) { ev('world:td3:nofig'); impact(); done(); return; }
    var A = W.ambOn, demo = !A, crew = !demo && typeof opnMates === 'function' ? opnMates(q).filter(function (o) { return o.s && o.s.el && !o.off && !o.downed && !o.ambd; }).length : 0;
    /* Erik t1770u/t1771u: a LONE enemy stays down (KO), a GROUP goes to battle from the hit freeze (free first turn / downed opening still apply).
     * Replaces the level-gap rule for Alley Cat only: fx is the same object ambStrike's done() reads, so it is set in place. */
    if (A && A.fx) { if (!crew) { A.fx.ko = 1; } else if (A.fx.ko) { delete A.fx.ko; var f2 = ambFx('back', 0); for (var kf in f2) A.fx[kf] = f2[kf]; } }
    var ko = demo || !!(A.fx && A.fx.ko), /* no ambOn = the Nails-gang shadow demo (n13 GGD-27): plays through like a lone KO, no sting */ vic = vicOf(q.id), mir = T.x0 > s.x; /* attacker on his right: mirror */
    var ofk = typeof ofEq === 'function' ? ofEq(who) : null, ME = ryo ? 'RYO' : 'AOI', keepV = F.VARS[ME]; if (ofk && F.VARS[ME + '_' + ofk]) F.VARS[ME] = F.VARS[ME + '_' + ofk];
    var K = SPH * (s.k || 1) * (235 / 272) / hOf(ME), CW = 300, CH = 200, vxC = 210, gyC = CH - 14, RS = Math.min(4, 2 * Math.max(1, W.S || 1));
    var cv = document.createElement('canvas'); cv.className = 'td3'; cv.width = CW * RS; cv.height = CH * RS; var g = cv.getContext('2d');
    cv.style.cssText = 'position:absolute;left:0;top:0;width:' + CW + 'px;height:' + CH + 'px;pointer-events:none;transform:translate3d(' + (s.x - (mir ? CW - vxC : vxC)).toFixed(1) + 'px,' + (s.y - gyC).toFixed(1) + 'px,0)' + (mir ? ' scaleX(-1)' : '') + ';transform-origin:50% 50%;z-index:' + (102 + Math.round(s.y));
    var wv0 = document.getElementById('wv') || document.body, qms = [].slice.call(wv0.querySelectorAll('.qmark,.wemo,[class*="ntc"],[class*="sus"],[class*="qm"]')).concat([].slice.call(wv0.querySelectorAll('i,b,span,div')).filter(function (e) { return !e.childElementCount && /^[!?\u2757\u2753]$/.test((e.textContent || '').trim()); })).filter(function (e) { return e !== cv && e.style.visibility !== 'hidden'; }); qms.forEach(function (e) { e.style.visibility = 'hidden'; }); /* no ! / ? bubble over the takedown */
    layer.appendChild(cv); var vis0 = [r.el.style.visibility, s.el.style.visibility]; r.el.style.visibility = 'hidden'; s.el.style.visibility = 'hidden';
    var imp0 = impact; impact = function () { var p0 = AU.play; AU.play = function (n) { if (n === 'hit' || n === 'hit_b') return null; return p0.apply(this, arguments); }; try { imp0(); } finally { AU.play = p0; } }; /* the takedown's own hit sound only */
    var paint = ryo ? F.TD2.paint : F.TD2.paintAoi, f = START[who] || 0, last = opnNow(), fz = 0, hitDone = false, ended = false, tok = W.td3Tok = (W.td3Tok || 0) + 1;
    ev('world:td3:start:' + who + ':' + q.id + ':' + vic + ':' + (ko ? 'ko' : 'fight') + ':' + (vdir || (mir ? 'left' : 'right')));
    if (!demo) { try { ambStingZ1(s, r); } catch (eZ) {} } else cv.style.filter = 'drop-shadow(0 0 5px rgba(150,205,255,.85))';
    function draw() { g.setTransform(RS, 0, 0, RS, 0, 0); g.clearRect(0, 0, CW, CH); var S = P.state(f, vic, { vx: vxC, gy: gyC }, K); paint(g, S, K); return S; }
    function restore() { F.VARS[ME] = keepV; qms.forEach(function (e) { e.style.visibility = ''; }); }
    function finish(S) { if (ended) return; ended = true; restore(); var a = S && S.list[0];
      if (a) { var wx = mir ? s.x + (vxC - a.o.cx) : s.x - (vxC - a.o.cx); if (typeof okAt !== 'function' || okAt(wx, s.y)) r.x = wx; r.y = s.y; r.dir = mir ? 1 : 2; }
      r.el.style.visibility = vis0[0]; r.sheet = null; place(r, 0); T.gone = 1;
      ev('world:td3:end:' + (ko ? 'ko' : 'fight') + ':' + Math.round(opnNow() - t0));
      if (ko) { var I = W.inside, D = I && typeof INT !== 'undefined' ? INT[I.id] : null; s.el.style.visibility = vis0[1];
        if (!demo && D && D.dg && typeof lieEl === 'function') { var lk = lieEl(q.id, s.x, s.y, s.k, !mir, 0); if (lk) { layer.appendChild(lk); s.el.style.visibility = 'hidden'; lk.lieFr(1); setTimeout(function () { lk.classList.add('out'); setTimeout(function () { lk.remove(); }, 700); }, 1600); } }
        cv.remove(); done(); return; }
      /* crew: the battle comes on from the freeze frame; the frozen pair stays on the map until the fight screen covers it */
      done(); var n = 0; (function off() { var gm = document.getElementById('game'); if (++n < 60 && !(gm && gm.classList.contains('on'))) { setTimeout(off, 100); return; } setTimeout(function () { cv.remove(); if (s.el) s.el.style.visibility = vis0[1]; }, 400); })(); }
    var t0 = opnNow();
    (function tick() { if (W.td3Tok !== tok) { restore(); cv.remove(); r.el.style.visibility = vis0[0]; s.el.style.visibility = vis0[1]; return; }
      var now = opnNow(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (fz > 0) { fz -= dt; if (fz <= 0 && !ko) { finish(draw()); return; } root.requestAnimationFrame(tick); return; }
      var ts = 1; if (f > P.ko - 12 && f < P.ko) ts = 1 - 0.65 * Math.min(1, (f - (P.ko - 12)) / 8); else if (f >= P.ko && f < P.ko + 8) ts = 0.35 + 0.65 * (f - P.ko) / 8;
      f += dt * 30 * ts; if (!hitDone && f >= P.ko) { f = P.ko; hitDone = true; fz = 0.33; draw();
        try { AU.play(ryo ? 'opn_punch' : 'opn_blunt', { gain: 0.9 }); } catch (eA) {} impact(); try { opnRumble('ambRyoBack'); } catch (eR) {} ev('world:td3:hit:' + who); root.requestAnimationFrame(tick); return; }
      if (f >= P.N - 1) { f = P.N - 1; finish(draw()); return; }
      draw(); root.requestAnimationFrame(tick); })(); }
  root.FFF_TD3 = { play: play, vicOf: vicOf, rig: rig };
  try { opnTDPlay = play; } catch (eW) {}
  ev('world:td3:ready');
} catch (eT) { try { ev('world:td3:err:' + (eT && eT.message)); } catch (e2) {} } })();
/* @@FFF_TD3_END */
