/* FFF_FC (four-corners, next update; Erik t1314u/t1315u, script /workspace/story-arc/ryo_realization_script.md v5):
 *  1) c2sFifth: CH2BAN's Tower/Ban version replaced the c2l wrapper without calling it, so the fifth-line turn-in skipped the journal
 *     bookkeeping. Re-chained here (outermost): solo flag when no crew, A Word for Genji + Four Corners close, The Fifth Line opens.
 *     Four Corners is the OPEN main quest until then by design (seals to Genji + Punk Tetsu's slip = ready for the Tower).
 *  2) Kame-jii, the old noodle-stall man on Nails' block (Lantern Alley, south kerb by the Ginko Arcade side street): brand-new code-painted
 *     sheets (tools/fourcorners/paint_kame.py -> world/fc_kame*). Nails-turned (back to the street, purple) from the start of Ch2 until the
 *     helped boss falls; then he recovers silently with everyone else (no scene on him, Erik t1315u).
 *  3) The Hunting Ban plant: a full-height tripwire on x = 2180 during the hunt's first two steps, once: walk-back onto the lane, camera,
 *     his spin + point + "I see you... I'm watching...", Aoi notices, Ryo brushes him off (three path voices).
 *  4) The three-day wake-up (CH2BAN threeDays hands its lines to FFF_FC.wake): Ryo wants to go straight back, Genji's "ran past everything",
 *     the two-frame flashback card (his art), "the same dark, a different face", the Flame line, "It's for them".
 *  5) The payoff hook: FFF_FC.helpedBossDown(fac): the town-wide clear on every branch (glow off, turned townsfolk released, Kame-jii to his
 *     recovered idle), then Aoi's Ch1 callback. Auto-wired to the Nails Toll climax (world:tk:toll:done from takeover-quest) when present.
 * Wraps only; no new loops: presence + tripwire ride c2Frame throttled (0.2 s); the spin / flashback / clear are finite timers. */
(function () {
  try {
  if (typeof c2S !== 'function' || typeof c2Npc !== 'function' || typeof scene !== 'function') { try { ev('world:fc:skip'); } catch (e0) {} return; }
  var FC = root.FFF_FC = { v: 1, log: [] };
  var KX = 2150, KY = 2750, CX = 2072, CY = 2754, TRIP = 2180, LANE = [2688, 2748];
  function evx(t) { try { ev('world:fc:' + t); } catch (e) {} FC.log.push(t); }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function E() { var S = c2S(); S.e = S.e || {}; return S.e; }
  function sv() { try { save(); } catch (e) {} }
  function town() { try { return on() && c2Room() === 'town'; } catch (e) { return false; } }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy || W.chbBusy || W.c2lesBusy || W.fcBusy || (document.getElementById('wdlg') && document.getElementById('wdlg').classList.contains('on'))); }
  function P() { var p = 'balanced'; try { p = c2Path(); } catch (e) {} return p === 'fierce' || p === 'strategic' ? p : 'balanced'; }
  function pp(m) { return (m[P()] || m.balanced || []).slice(); }
  function D(t) { return ['', '<p class="dim">' + t + '</p>']; }
  function later(ms, f) { return setTimeout(function () { try { f(); } catch (e) { evx('err:' + (e && e.message)); } }, ms); }
  function whenFree(f, n) { n = n || 0; if (!busy() || n > 60) { f(); return; } later(500, function () { whenFree(f, n + 1); }); }

  /* ---------- sprites: Kame-jii (recovered) + Kame-jii turned/pointing ---------- */
  function reg() {
    if (typeof IMG === 'undefined' || typeof wUrl !== 'function') return;
    var A = { fc_kame: 'fc_kameY', fc_kameP: 'fc_kamePY' };
    Object.keys(A).forEach(function (id) { var pre = A[id];
      IMG[id + '_idle'] = wUrl(pre + '_idle'); IMG[id + '_map'] = wUrl(pre + '_map'); IMG[id + '_fig'] = wUrl(pre + '_fig');
      IMG[id + '_walk'] = id === 'fc_kame' ? wUrl('fc_kameY_walk') : IMG[id + '_idle'];
      IMG[id + '_run'] = IMG[id + '_walk']; ['hurt', 'kn', 'lie', 'fig_hurt', 'fig_down'].forEach(function (sh) { IMG[id + '_' + sh] = IMG[id + '_fig']; });
      if (typeof SHC !== 'undefined') { SHC[id + '_walk'] = id === 'fc_kame' ? 8 : 4; SHC[id + '_idle'] = 4; SHC[id + '_run'] = SHC[id + '_walk']; }
      if (typeof SHR !== 'undefined') SHR[id + '_idle'] = 4;
      if (typeof BW_IDS !== 'undefined') BW_IDS[id] = 1;
      if (typeof C2K !== 'undefined') C2K[id] = 1.08;
      if (typeof NM !== 'undefined') NM[id] = 'Old noodle man';
      if (typeof PT !== 'undefined') PT[id] = id + '_fig'; });
    try { if (typeof PT_PAINT !== 'undefined') { PT_PAINT.fc_kame = 'fc_kame'; PT_PAINT.fc_kameP = 'fc_kameP'; } if (typeof PT_HAS !== 'undefined') { PT_HAS.fc_kame_neutral = 1; PT_HAS.fc_kameP_neutral = 1; } } catch (eP) {} /* painted busts: portraits/fc_kame(P)_neutral.webp */
    IMG.fc_kame_cart_off = wUrl('fc_kame_cart_off'); IMG.fc_kame_cart_on = wUrl('fc_kame_cart_on');
  }
  reg();
  (function css() { if (document.getElementById('fc-css')) return; var s = document.createElement('style'); s.id = 'fc-css';
    s.textContent = [
      '.fcTurn{filter:drop-shadow(0 0 2px rgba(196,110,255,.95)) drop-shadow(0 0 7px rgba(130,50,200,.75));transition:filter .6s}',
      '.fcTurn.fcOff{filter:drop-shadow(0 0 0 rgba(196,110,255,0)) drop-shadow(0 0 0 rgba(130,50,200,0))}',
      '.fcPool{position:absolute;left:-30%;right:-30%;bottom:-6px;height:22px;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,rgba(150,60,220,.55),rgba(90,20,140,.25) 60%,rgba(90,20,140,0));transition:opacity .6s}',
      '.fcWisp{position:absolute;left:8%;right:8%;top:-4%;bottom:4%;pointer-events:none;background:radial-gradient(ellipse 60% 70% at 50% 60%,rgba(150,70,220,.28),rgba(150,70,220,0) 70%);transition:opacity .6s}',
      '.fcOff .fcPool,.fcOff .fcWisp{opacity:0}',
      '.fcCart{position:absolute;left:0;top:0;pointer-events:none;background-size:100% 100%;background-repeat:no-repeat}',
      '#fcFlash{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;pointer-events:none;background:rgba(4,6,10,.62);opacity:0;transition:opacity .35s}',
      '#fcFlash.on{opacity:1}',
      '#fcFlash .card{position:relative;width:340px;height:300px;border-radius:10px;overflow:hidden;box-shadow:0 0 0 3px #d9d4c8,0 10px 30px rgba(0,0,0,.6);background:linear-gradient(#2b2833 0,#3b3644 58%,#57505c 58%,#4a4450 100%)}',
      '#fcFlash .fr{position:absolute;inset:0;opacity:0;transition:opacity .45s}',
      '#fcFlash .fr.on{opacity:1}',
      '#fcFlash .bw{position:absolute;inset:0;filter:grayscale(1) contrast(1.05) brightness(.92)}',
      '#fcFlash .sp{position:absolute;background-repeat:no-repeat}',
      '#fcFlash .wall{position:absolute;left:0;right:0;top:0;height:58%;background:repeating-linear-gradient(90deg,#3a3642 0 46px,#34303c 46px 50px)}',
      '#fcFlash .lan{position:absolute;top:36px;width:16px;height:22px;border-radius:45%;background:#9a9aa0;box-shadow:0 0 0 2px #222}',
      '#fcFlash .cap{position:absolute;left:0;right:0;bottom:10px;text-align:center;color:#d7b6ff;font:italic 15px/1.2 Georgia,serif;text-shadow:0 0 8px rgba(150,70,220,.8);opacity:0;transition:opacity .4s}',
      '#fcFlash .fr.on .cap{opacity:1}',
      '#fcFlash .grain{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(0,0,0,.55));pointer-events:none}'
    ].join('\n'); (document.head || document.documentElement).appendChild(s); })();

  /* ---------- presence: Kame-jii + his cart on the Lantern Alley corner ---------- */
  var K = FC.K = { s: null, cart: null, mode: '' };
  function cleared() { return !!E().kameOk; }
  FC.cleared = cleared;
  function alive(s) { return s && s.el && s.el.parentNode; }
  function glow(s, onn) { if (!s || !s.el) return; var el = s.el;
    if (onn) { el.classList.add('fcTurn'); el.classList.remove('fcOff'); if (!el.querySelector('.fcPool')) { var p = document.createElement('i'); p.className = 'fcPool'; el.appendChild(p); var w = document.createElement('i'); w.className = 'fcWisp'; el.appendChild(w); } }
    else { el.classList.add('fcOff'); later(700, function () { el.classList.remove('fcTurn'); ['.fcPool', '.fcWisp'].forEach(function (q) { var x = el.querySelector(q); if (x) x.remove(); }); }); } }
  function face(s, fa) { if (!s) return; try { waddle(s, 0, fa); } catch (e) {} }
  var UP = -Math.PI / 2, DOWN = Math.PI / 2, RIGHT = 0, LEFT = Math.PI;
  function cartEl(lit) { var host = K.s && K.s.el && K.s.el.parentNode; if (!host) return null;
    var h = (typeof SPH !== 'undefined' ? SPH : 120) * 0.98, w = h * 240 / 232, c = K.cart;
    if (!c || !c.parentNode) { c = K.cart = document.createElement('div'); c.className = 'fcCart'; host.appendChild(c); }
    c.style.width = w.toFixed(1) + 'px'; c.style.height = h.toFixed(1) + 'px'; c.style.transform = 'translate3d(' + (CX - w / 2).toFixed(1) + 'px,' + (CY - h + 6).toFixed(1) + 'px,0)'; c.style.zIndex = 100 + CY;
    var u = 'url(' + IMG[lit ? 'fc_kame_cart_on' : 'fc_kame_cart_off'] + ')'; if (c.style.backgroundImage !== u) c.style.backgroundImage = u; return c; }
  function spawn() { var want = cleared() ? 'ok' : 'turned';
    if (alive(K.s) && K.mode === want) return K.s;
    drop(); var id = want === 'ok' ? 'fc_kame' : 'fc_kameP';
    var s = c2Npc(id, KX, KY, want === 'ok' ? DOWN : UP); s.el.dataset.npc = 'fc_kame'; s.el.classList.add('fcK'); s.fcK = 1; K.s = s; K.mode = want;
    if (want === 'turned') glow(s, true); cartEl(want === 'ok'); evx('spawn:' + want); return s; }
  function drop() { if (K.s && K.s.el) { try { K.s.el.remove(); } catch (e) {} try { var i = W.ints.indexOf(K.s); if (i >= 0) W.ints.splice(i, 1); } catch (e2) {} } K.s = null; K.mode = ''; if (K.cart) { try { K.cart.remove(); } catch (e3) {} K.cart = null; } }
  FC.spawn = spawn; FC.drop = drop;

  /* ---------- the Hunting Ban plant (CH2BAN step 0 / 1, once) ---------- */
  function huntStep() { var S = c2S(); return S.qa === 'cq2_hunt' ? (S.q.cq2_hunt | 0) : -1; }
  var lastX = null;
  function trip() { var r = W.ryo; if (!r) return false; var e = E(); if (e.hbNoodle || cleared()) { lastX = null; return false; }
    var st = huntStep(); if (st !== 0 && st !== 1) { lastX = null; return false; }
    if (busy()) { lastX = r.x; return false; }
    var x0 = lastX; lastX = r.x; if (x0 == null) return false;
    if ((x0 < TRIP && r.x >= TRIP) || (x0 > TRIP && r.x <= TRIP)) { plant(x0 < TRIP ? 1 : -1); return true; } return false; }
  function lock(onn) { W.cut = !!onn; W.dlg = !!onn; W.fcBusy = onn ? 1 : 0; if (W.ryo) W.ryo.v = 0; W.path = []; }
  function plant(dir) { var e = E(), r = W.ryo, a = W.aoi, s = spawn(); if (!s) return; e.hbNoodle = 1; sv(); evx('plant:start'); lock(1);
    /* walk-back: a crossing off the lane (any y) puts them on the lane just past the cart, like laneGate */
    /* the group, out of the crate shadow: Ryo a step past him on the kerb in front of the crates, Aoi between them; a warm pool of light under them */
    /* always the east kerb (the cart is west): Aoi and Ryo stand in the gaps between the hanging lanterns so nothing covers them */
    var rx = KX + 150, ry = 2756; r.x = rx; r.y = ry; try { place(r, 0); } catch (e1) {} try { if (a) { a.x = KX + 75; a.y = ry + 2; place(a, 0); } } catch (e2) {}
    /* she speaks in this beat, so she is on screen for it (prior visibility restored after) */
    var aVis = a && a.el ? a.el.style.visibility : ''; if (a && a.el) a.el.style.visibility = '';
    hi([r, a], true);
    try { if (typeof c2Face === 'function') { c2Face(r, s.x, s.y); if (a) c2Face(a, s.x, s.y); } } catch (eF) {}
    lamp(true, (KX + rx) / 2, ry);
    try { if (typeof resetTrail === 'function') resetTrail(r.x, r.y, 0); } catch (e3) {}
    W.camFocus = [r, a, s].filter(Boolean); /* camera pans (no snap) to the group's centre; restored after the beat */
    var pre = [D('A noodle cart at the mouth of a side street. The lantern on it is out. The old man who runs it stands with his back to the street, face to the wall.'),
      D('Purple is coming off him like heat off a road. He\u2019s muttering at the bricks.'), ['fc_kameP', '{quiet}\u2026watching\u2026 always watching\u2026{/quiet}']];
    scene(null, pre, function () { W.dlg = true; spin(s, dir, function () {
      var L = [['fc_kameP', '{slow}I see you\u2026{/slow}'], ['fc_kameP', '{slow}I\u2019m watching\u2026{/slow}'], ['aoi', 'Ryo. Look at him. The dark\u2019s all over him.']]
        .concat(pp({ fierce: [['ryo', '{fast}Crazy old man. Ban\u2019s this way.{/fast}']], strategic: [['ryo', '{brisk}Street crazy. Not our target. East.{/brisk}']], balanced: [['ryo', '{quiet}\u2026He\u2019s just a crazy old man, Aoi. Come on. We\u2019ll lose him.{/quiet}']] }))
        .concat([D('Aoi looks back once. The old man has already turned back to the wall.')]);
      scene(null, L, function () { FC.phase = 'back'; face(s, UP); glow(s, true); W.camFocus = null; lamp(false); hi([r, a], false); if (a && a.el && aVis === 'hidden') a.el.style.visibility = 'hidden'; lock(0); W.dlg = false; FC.phase = ''; evx('plant:done'); }); }); }); }
  /* the spin: wall -> street -> finger on Ryo (finite timers) */
  function spin(s, dir, done) { FC.phase = 'spin'; var toRyo = W.ryo && W.ryo.x > s.x ? RIGHT : LEFT, side = toRyo === RIGHT ? LEFT : RIGHT;
    face(s, side); later(110, function () { face(s, DOWN); later(110, function () { face(s, toRyo); FC.phase = 'point'; evx('plant:point');
      try { s.el.style.transition = 'transform .12s'; } catch (e) {} later(380, done); }); }); }
  FC.plant = plant;
  /* lift Ryo and Aoi out of the night for the beat (inline filter, cleared after) */
  function hi(L, onn) { L.forEach(function (x) { try { if (x && x.el) x.el.style.filter = onn ? 'brightness(1.4) drop-shadow(0 0 2px rgba(255,228,190,.85))' : ''; } catch (e) {} }); }
  /* a warm lamp pool for the beat (one element, CSS fade, removed after; no loop) */
  function lamp(onn, x, y) { var host = K.s && K.s.el && K.s.el.parentNode;
    if (!onn) { var o = K.lamp; K.lamp = null; if (o) { o.style.opacity = '0'; later(450, function () { try { o.remove(); } catch (e) {} }); } return; }
    if (!host) return; var d = K.lamp || document.createElement('i'); d.className = 'fcLamp'; var w = 300, h = 200;
    d.style.cssText = 'position:absolute;left:0;top:0;width:' + w + 'px;height:' + h + 'px;pointer-events:none;border-radius:50%;mix-blend-mode:screen;opacity:0;transition:opacity .4s;'
      + 'background:radial-gradient(closest-side,rgba(255,214,150,.42),rgba(255,190,120,.18) 55%,rgba(255,190,120,0));transform:translate3d(' + (x - w / 2) + 'px,' + (y - h * 0.72) + 'px,0);z-index:' + (100 + y + 60);
    if (!d.parentNode) host.appendChild(d); K.lamp = d; void d.offsetWidth; d.style.opacity = '1'; }

  /* ---------- the three-day wake-up (CH2BAN threeDays -> FFF_FC.wake(L, fin)) ---------- */
  function idxOf(L, re) { for (var i = 0; i < L.length; i++) if (L[i] && typeof L[i][1] === 'string' && re.test(L[i][1])) return i; return -1; }
  FC.wakeLines = function (L, seen) { L = L.slice();
    var iBag = idxOf(L, /The sound of the bag stops/); if (iBag < 0) return { a: L, b: [] };
    var go = [D('Ryo throws the blanket off and reaches for his shoes.')].concat(pp({ fierce: [['ryo', '{fast}I\u2019m going back to that lane. Now.{/fast}']], strategic: [['ryo', '{brisk}He stands under the last lamp. Same time every night. I\u2019m going back.{/brisk}']], balanced: [['ryo', '{quiet}I have to go back. He\u2019s still out there.{/quiet}']] }));
    L.splice.apply(L, [iBag, 0].concat(go)); iBag += go.length;
    var A = L.slice(0, iBag + 1).concat([['kurogane', '{slow}You chased one man across this town and ran past everything he left behind.{/slow}'], ['ryo', '\u2026What?']]);
    var rest = L.slice(iBag + 1), fb = seen ? [D('The noodle cart. The old man, purple pouring off him, spinning round. His finger, pointed straight at Ryo\u2019s back.'), D('And Ryo, walking away.'), ['aoi', '{quiet}I told you to look at him.{/quiet}']]
      .concat(pp({ fierce: [['ryo', '{quiet}\u2026I called him crazy.{/quiet}']], strategic: [['ryo', '{quiet}I filed him under \u2018not the target.\u2019{/quiet}']], balanced: [['ryo', '{quiet}He was right there. I said he was just crazy.{/quiet}']] }))
      .concat([['kurogane', 'He\u2019s not crazy. He\u2019s carrying it. The same as your school.'], ['ryo', '{slow}\u2026The same dark. A different face.{/slow}']])
      : [['kurogane', 'Every street you ran down, there was someone with the dark on them. You didn\u2019t look.'], ['ryo', '{slow}\u2026The same dark. A different face.{/slow}']];
    var iTurn = idxOf(rest, /^<p class="dim">Genji turns around at last/);
    var re = [['kurogane', 'I\u2019ll train you. I\u2019ll help you beat Ban.'], ['kurogane', 'But Ban is a hand.'], ['kurogane', '{slow}Something is feeding on this town the way Gouki fed on your school.{/slow}'], ['kurogane', 'Your Flame is half a Warden\u2019s seal.'],
      ['kurogane', 'The Flame doesn\u2019t choose someone to settle a grudge.'], ['kurogane', '{slow}It chooses someone to close the door.{/slow}']]
      .concat(pp({ fierce: [['ryo', '\u2026I thought the Flame was for him.'], ['ryo', '{quiet}It\u2019s for them.{/quiet}']], strategic: [['ryo', 'I thought the Flame was for him.'], ['ryo', '{slow}It\u2019s for them. I had the wrong target.{/slow}']], balanced: [['ryo', '{quiet}I thought the Flame was for him.{/quiet}'], ['ryo', 'It\u2019s for them. This whole town.']] }))
      .concat([['aoi', 'We came here for revenge.'], ['aoi', '{slow}We\u2019re staying for them.{/slow}']]);
    if (iTurn >= 0) rest.splice.apply(rest, [iTurn + 1, 0].concat(re));
    rest = rest.map(function (l) { return l && l[0] === 'kurogane' && l[1] === 'I can\u2019t fix that. I can teach you not to land where he did.' ? ['kurogane', 'I can teach you not to land where he did.'] : l; });
    return { a: A, b: fb.concat(rest), fb: !!seen }; };
  FC.wake = function (L, fin) { var seen = !!E().hbNoodle, P2 = FC.wakeLines(L, seen); evx('wake:' + (seen ? 'flash' : 'noflash'));
    scene(null, P2.a, function () { W.dlg = true; var go = function () { scene(null, P2.b, fin); }; if (seen) flash(go); else go(); }); };

  /* the flashback card: two desaturated frames, his art; ~2.6 s at 1x, finite */
  function cell(el, url, cols, rows, col, row, h, cw, ch) { var w = h * (cw || 208) / (ch || 272); el.style.width = w + 'px'; el.style.height = h + 'px'; el.style.backgroundImage = 'url(' + url + ')'; el.style.backgroundSize = (cols * w) + 'px ' + (rows * h) + 'px'; el.style.backgroundPosition = (-col * w) + 'px ' + (-row * h) + 'px'; return w; }
  function ryoSheet() { var r = W.ryo, k = r && r.el && r.el.getAttribute('data-bw'); if (k && IMG[k]) return { url: IMG[k], cols: (typeof shCols === 'function' ? shCols(k) : 8) || 8 }; var k2 = Object.keys(IMG).filter(function (x) { return /^ryo_walk$/.test(x); })[0]; return k2 ? { url: IMG[k2], cols: 8 } : null; }
  function flash(done) { FC.phase = 'flash'; evx('flash:start'); var o = document.createElement('div'); o.id = 'fcFlash';
    o.innerHTML = '<div class="card"><div class="fr f1"><div class="bw"><div class="wall"></div><i class="lan" style="left:40px"></i><i class="lan" style="left:150px"></i><i class="lan" style="left:260px"></i></div></div><div class="fr f2"><div class="bw"><div class="wall"></div><i class="lan" style="left:60px"></i><i class="lan" style="left:200px"></i></div><div class="cap">I see you\u2026</div></div><div class="grain"></div></div>';
    document.body.appendChild(o); var f1 = o.querySelector('.f1'), f2 = o.querySelector('.f2'), R = ryoSheet();
    function sp(par, url, cols, col, row, h, x, y, cls, cw, ch) { var d = document.createElement('i'); d.className = 'sp ' + (cls || ''); cell(d, url, cols, 4, col, row, h, cw, ch); d.style.left = x + 'px'; d.style.top = y + 'px'; par.appendChild(d); return d; }
    var b1 = f1.querySelector('.bw');
    var c1 = document.createElement('i'); c1.className = 'sp'; c1.style.cssText = 'left:6px;top:120px;width:150px;height:145px;background-size:100% 100%;background-image:url(' + IMG.fc_kame_cart_off + ')'; b1.appendChild(c1);
    var k1 = sp(f1, IMG.fc_kameP_idle, 4, 0, 3, 150, 112, 112, 'fcTurn');   /* him: back to the street, purple (colour kept) */
    if (R) sp(b1, R.url, R.cols, 2, 2, 132, 222, 138);                         /* Ryo walking away down the lane */
    var b2 = f2.querySelector('.bw');
    if (R) sp(b2, R.url, R.cols, 2, 2, 84, 268, 166);                          /* Ryo small, further off */
    sp(f2, IMG.fc_kameP_idle, 4, 0, 2, 236, 20, 46, 'fcTurn');                /* him mid-spin, finger out, purple pouring off him */
    void o.offsetWidth; o.classList.add('on'); f1.classList.add('on');
    later(1100, function () { f2.classList.add('on'); f1.classList.remove('on'); evx('flash:f2'); FC.flashF2 = 1;
      later(1300, function () { o.classList.remove('on'); later(380, function () { try { o.remove(); } catch (e) {} FC.phase = ''; evx('flash:end'); done(); }); }); }); }
  FC.flash = flash;

  /* ---------- the payoff: the boss you helped goes down -> the whole town clears (every branch) ---------- */
  var OUTL = { arc: 'Outside, all at once, everyone facing the walls turns round.', bat: 'Outside, all at once, the owners on the kerbs stand up. The Hustlers\u2019 price tags flutter to the floor.',
    neo: 'Outside, the dice stop. People look down at what\u2019s in the circles like they\u2019ve never seen it.', dep: 'Outside, every frozen step finishes at once. The skid marks fade off the road.' };
  function clearVisuals() { var n = 0;
    try { document.querySelectorAll('.fcTurn,.ntw').forEach(function (el) { el.classList.add('fcOff'); el.classList.remove('ntw'); n++; }); } catch (e) {}
    try { if (root.FFF_NT && typeof FFF_NT.freeAll === 'function') FFF_NT.freeAll(); } catch (e2) {}
    later(650, function () { if (town()) { drop(); spawn(); } }); return n; }
  FC.helpedBossDown = function (fac, done) { var e = E(); fac = fac || e.run_fac || 'arc'; if (e.fcClear) { if (done) done(); return false; }
    e.fcClear = fac; e.kameOk = 1; sv(); evx('clear:' + fac); root.FFF_FC_CLEAR = 1;
    whenFree(function () { var n = clearVisuals(); evx('clear:glow:' + n); W.fcBusy = 1;
      try { if (typeof sfx === 'function') sfx('pickup'); } catch (eS) {}
      var L = [D(OUTL[fac] || OUTL.arc), D('Across the whole town, the purple goes out. People blink at the street like they\u2019ve just woken up.'),
        ['aoi', '{quiet}Just like at school. When Gouki fell, the ones he still had his hooks in woke up.{/quiet}'], ['ryo', '{slow}\u2026Same thing here.{/slow}']];
      scene(null, L, function () { W.dlg = false; W.fcBusy = 0; evx('clear:done'); if (done) done(); }); });
    return true; };
  /* auto-wire: the Nails Toll climax (takeover-quest emits world:tk:toll:done after Nails' after-lines) */
  try { if (root.FFF_UI && FFF_UI.ev && !FFF_UI.__fc) { var ev0 = FFF_UI.ev; FFF_UI.__fc = 1;
    FFF_UI.ev = function (k) { var r = ev0.apply(this, arguments); try { if (k === 'world:tk:toll:done' && on() && !E().fcClear) later(900, function () { FC.helpedBossDown('arc'); }); } catch (e) {} return r; }; } } catch (eW) {}

  /* ---------- c2sFifth: re-chain the journal bookkeeping CH2BAN's override dropped ---------- */
  var QWORD = 'cq2_word', QFIFTH = 'cq2_fifth';
  function qDone(id) { var S = c2S(); if (S.q[id] == null || S.q[id] === 9) return false; S.q[id] = 9; SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = 9; evx('q:done:' + id); try { ev('world:c2:quest:done:' + id); } catch (e) {} return true; }
  function qOpen(id) { var S = c2S(); if (S.q[id] == null) S.q[id] = 0; SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = S.q[id] | 0; S.qa = id; SAVE.qa = id; try { ev('world:c2:quest:open:' + id); } catch (e) {} }
  if (typeof c2sFifth === 'function' && !c2sFifth.fc) { var fifth0 = c2sFifth;
    c2sFifth = function (pre) { var S = c2S(), e = E(), closed = [];
      try { if (!e.run_fac && !e.solo) e.solo = 1; if (S.q[CQ.locks] != null && S.q[CQ.locks] !== 9) { try { c2sLocksSync(); } catch (eL) {} }
        if (qDone(QWORD)) closed.push(QWORD); if (qDone(CQ.locks)) closed.push(CQ.locks); qOpen(QFIFTH); if (typeof c2QSync === 'function') c2QSync(); sv(); evx('fifth:book:' + closed.join('+')); } catch (eF) { evx('err:fifth:' + (eF && eF.message)); }
      return fifth0.apply(this, arguments); };
    c2sFifth.fc = 1; }
  /* the journal banner for the close rides the fifth line's own banner (no overlap with the slip scene) */

  /* ---------- branch quests start from Four Corners: a crew lock-in calls the route's registered starter (FFF_FC.BRANCH[fac]) ---------- */
  FC.BRANCH = FC.BRANCH || {};
  FC.branch = function () { var e = E(); return e.fcBranch || ''; };
  if (typeof c2sLock === 'function' && !c2sLock.fc) { var lock0 = c2sLock;
    c2sLock = function (f) { var had = !!E().run_fac, r = lock0.apply(this, arguments);
      try { var e = E(); if (!had && e.run_fac === f) { var fn = FC.BRANCH[f]; if (typeof fn === 'function') { fn(); e.fcBranch = f; sv(); evx('branch:' + f); } else evx('branch:none:' + f); } } catch (eB) { evx('err:branch:' + (eB && eB.message)); }
      return r; };
    c2sLock.fc = 1; }

  /* ---------- the tick: presence + tripwire (rides c2Frame, 0.2 s) ---------- */
  var acc = 0;
  if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function (dt) { var r = fr0.apply(this, arguments);
    try { acc += dt || 0.016; if (acc < 0.2) return r; acc = 0; if (!town()) { if (K.s) drop(); lastX = null; return r; } spawn(); if (K.mode === 'turned' && K.s && !FC.phase && !W.fcBusy) { /* keep his back to the street */ }
      trip(); } catch (e) { if (!FC.err) { FC.err = 1; evx('err:tick:' + (e && e.message)); } } return r; }; }
  evx('ready');
  } catch (eAll) { try { ev('world:fc:err:' + (eAll && eAll.message)); } catch (e9) {} }
})();
