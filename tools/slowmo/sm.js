/* v6.5.68 FFF_SM: slow-motion overkill KOs and the match-end "last kill" sequence (Erik t894u-t916u).
 *  1. Overkill KO: a plain single-hit attack card from the player (no combo, no Double / Triple, no special) that knocks an
 *     enemy out with 3+ damage past the HP it had left = a quick dip (0.5x, 1.0 s + 0.26 s ease back); 5+ past = huge (0.25x, 1.8 s + 0.42 s ease back, push-in on
 *     the target, white flash, low thump). Not on the battle's last KO (that is part 2). One slow-mo at a time: never with a
 *     special, a double / triple close-up, House Rules focus, fast mode, or in a tutorial fight. Cooldowns: small 8 s,
 *     huge 4 s (a huge one also restarts the small cooldown). A tap cuts it short. No on-screen text.
 *  2. Match end (story wins, not tutorial fights or Gouki's endurance / phase-one loops): the last card's contact ->
 *     near-freeze (0.08x), flash, push-in, letterbox, cool tint, the music ducks to silence; a silent hold -> the K.O. sting
 *     as time ramps back -> knock-back, down pose, spirit wisp; the enemy's last words as a caption (top band; mini-bosses
 *     keep their own KO lines) -> push in on the fallen enemy, dim, a slash wipe in the winner's colour, the pose slides in,
 *     the winner's line as a caption (bottom band) -> grade slam + gong + victory music (the music used to wait for the result).
 *  3. Results: the GTA-style overlay over the frozen final shot (title, yen / grade / bonuses / Bond XP / new cards / found
 *     items, Continue). Falls back to the scorecard (the pose shrinks into the art slot, the rows stagger) only where the
 *     overlay can't stand in for it: the health-item swap prompt, and the first wave of a two-wave fight (its result chains
 *     straight into ROUND 2).
 *  Time scale = the House Rules focus clock (hrfRamp -> FFF_HRCLK: the figure + backdrop loops) + playbackRate on the running
 *  CSS / WAAPI animations. Transforms and opacity only; no new loops (timeouts + one-shot animations under a token).
 *  FFF_SM_OFF = 1 turns all of it off (the old ending plays). */
(function () {
  try {
  var SM = root.FFF_SM = { v: 1, lock: 0, cdS: 0, cdH: 0, fz: null, tok: 0, last: null, n: { small: 0, huge: 0, fin: 0 } };
  function off() { return !!root.FFF_SM_OFF; }
  function KK() { return root.FFF_KO_K != null ? Math.max(0.05, root.FFF_KO_K) : 1; }
  function camOk() { try { return cuStackOK() && !wispRM(); } catch (e) { return true; } }
  /* ---------- time scale ---------- */
  var RATE = 1;
  function animsNow() { var a = []; try { a = $('#game').getAnimations({ subtree: true }); } catch (e) {} document.querySelectorAll('.sparks,.kopose,.koshadow,.smfx').forEach(function (n) { try { a = a.concat(n.getAnimations({ subtree: true })); } catch (e) {} }); return a; }
  function cssRate(r) { RATE = r; animsNow().forEach(function (a) { try { if (a.__smKeep) return; a.updatePlaybackRate ? a.updatePlaybackRate(r) : (a.playbackRate = r); } catch (e) {} }); }
  function timeTo(r, ms) { if (HRF.on === 1) return; try { hrfRamp(r, ms); } catch (e) {} if (ms <= 60) { cssRate(r); return; }
    var r0 = RATE, n = 4; for (var i = 1; i <= n; i++) (function (i) { setTimeout(function () { cssRate(r0 + (r - r0) * i / n); }, ms * i / n); })(i); }
  SM.timeTo = timeTo; SM.rate = function () { return RATE; };
  /* ---------- camera (#game transform, one-shot WAAPI) ---------- */
  var CAM = { an: null, z: 1, x: 0, y: 0 };
  function shade() { var g = $('#game'); if (g && !$('#smShade')) { var d = document.createElement('div'); d.id = 'smShade'; g.appendChild(d); void d.offsetWidth; } } /* a plain dark layer instead of a filter over the whole board: filters cost a lot every frame */
  function camTo(F, z, ms, ease, S) { var g = $('#game'); if (!g || !g.animate || !camOk()) return;
    S = S || { x: innerWidth / 2, y: innerHeight * 0.44 }; if (CAM.an) F = unzPt(F); var tx = S.x - z * F.x, ty = S.y - z * F.y; var gw = g.offsetWidth || innerWidth, gh = g.offsetHeight || innerHeight; tx = Math.min(0, Math.max(gw - z * gw, tx)); ty = Math.min(0, Math.max(gh - z * gh, ty)); /* keep the zoomed board covering the screen (no seam with the world behind) */
    var from = CAM.an ? getComputedStyle(g).transform : 'none'; if (!from || from === 'none') from = 'matrix(1,0,0,1,0,0)';
    if (CAM.an) { try { CAM.an.cancel(); } catch (e) {} }
    g.style.transformOrigin = '0 0';
    CAM.an = g.animate([{ transform: from }, { transform: 'matrix(' + z + ',0,0,' + z + ',' + tx + ',' + ty + ')' }], { duration: ms, easing: ease || 'cubic-bezier(.16,.84,.3,1)', fill: 'forwards' }); CAM.an.__smKeep = 1; CAM.z = z; g.classList.add('smcam'); }
  function camOut(ms) { var g = $('#game'); if (!CAM.an || !g) return; var a = CAM.an, from = getComputedStyle(g).transform; try { a.cancel(); } catch (e) {} CAM.an = null; CAM.z = 1;
    if (!ms || !from || from === 'none') { g.style.transformOrigin = ''; return; }
    var b = g.animate([{ transform: from }, { transform: 'matrix(1,0,0,1,0,0)' }], { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)' }); b.__smKeep = 1; b.onfinish = function () { g.style.transformOrigin = ''; }; }
  /* a screen rect -> #game's own (un-zoomed) coordinates: the KO pose / wisp are placed inside the zoomed #game */
  function unz(r) { var g = $('#game'), m = g ? getComputedStyle(g).transform : 'none'; if (!m || m === 'none') return r; var v = m.match(/-?[\d.e]+/g).map(Number), a = v[0] || 1, e = v[4] || 0, f = v[5] || 0;
    var o = { left: (r.left - e) / a, top: (r.top - f) / a, width: r.width / a, height: r.height / a, bottom: (r.bottom - f) / a, right: (r.right - e) / a }; o.x = o.left; o.y = o.top; return o; }
  SM.unz = unz;
  function unzPt(p) { var q = unz({ left: p.x, top: p.y, right: p.x, bottom: p.y, width: 0, height: 0 }); return { x: q.left, y: q.top }; }
  /* run fn with rects of #game's children read un-zoomed (koPose / paintedKo measure the live board) */
  var GBR = Element.prototype.getBoundingClientRect;
  function noCam(fn) { var g = $('#game'); if (!CAM.an || !g) return fn(); Element.prototype.getBoundingClientRect = function () { var r = GBR.call(this); return g.contains(this) ? unz(r) : r; };
    try { return fn(); } finally { Element.prototype.getBoundingClientRect = GBR; } }
  function unzEl(el) { if (el) el.getBoundingClientRect = function () { var r = GBR.call(el); return CAM.an ? unz(r) : r; }; return el; }
  function ctr(el) { if (!el) return { x: innerWidth / 2, y: innerHeight / 2 }; var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.45, r: r }; }
  /* ---------- overlays ---------- */
  function mk(tag, cls, html) { var e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; }
  function flash(a, ms) { var f = mk('div', 'smflash smfx'); f.style.opacity = a; document.body.appendChild(f); var an = f.animate([{ opacity: a }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }); an.__smKeep = 1; an.onfinish = function () { f.remove(); }; setTimeout(function () { f.remove(); }, ms + 400); }
  function lb(on) { var t = $('#smLbT'), b = $('#smLbB'); if (!t) { t = mk('div', 'smlb top'); t.id = 'smLbT'; b = mk('div', 'smlb bot'); b.id = 'smLbB'; document.body.appendChild(t); document.body.appendChild(b); }
    void t.offsetWidth; t.classList.toggle('on', !!on); b.classList.toggle('on', !!on); }
  function cap(id, who, line, col, top) { var c = document.getElementById(id); if (c) c.remove(); c = mk('div', 'smcap ' + (top ? 'top' : 'bot')); c.id = id;
    c.setAttribute('role', 'status'); c.setAttribute('aria-label', who + ': ' + line); c.innerHTML = '<b style="color:' + col + '">' + who + '</b><p><span></span></p>'; document.body.appendChild(c); requestAnimationFrame(function () { c.classList.add('on'); });
    var sp = c.querySelector('span'), W8 = root.WORLD_API || {}, tw = null; return { el: c, type: function (done) { sp.textContent = line; if (W8.typewrite) tw = W8.typewrite(sp, done); else { done && done(); } return tw; }, set: function () { sp.textContent = line; } }; }
  function capsOff() { ['smCapE', 'smCapP'].forEach(function (id) { var c = document.getElementById(id); if (c) { c.classList.remove('on'); setTimeout(function () { c.remove(); }, 400); } }); }
  /* while the result overlay is up the frozen shot sits under it: hold the looping UI glows there (sig pulse, map glow…) so nothing repaints
     a dimmed board every frame; finite animations are left alone so nothing waiting on onfinish can stall. Resumed in SM.clear. */
  SM.held = []; SM.stills = [];
  SM.hold = function () { try { document.getAnimations().forEach(function (a) { var t = a.effect && a.effect.target; if (a.playState !== 'running' || (t && t.closest && t.closest('#smRes'))) return;
      var it = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming().iterations : 1; if (it === Infinity) { a.pause(); SM.held.push(a); } }); } catch (e) {} /* the fighters' paint loop (drawFigs) idles on the hit-stop flag while the shot is frozen under the overlay */
      if (!ST.frz) { ST.frz = true; SM.heldFrz = 1; }
    /* the battle-weather canvases (#bfxA/#bfxB, full-screen) keep repainting every frame and are the expensive part on slow phones: swap in
       a still copy of their current frame (same place, same look) and hide the live ones; their loop goes on drawing off-screen at no cost */
    try { [].slice.call(document.querySelectorAll('#game canvas')).forEach(function (c) { if (c.width < 300 || !c.offsetParent || c.style.visibility === 'hidden') return;
      var cs = getComputedStyle(c), k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.className = 'smstill'; k.setAttribute('aria-hidden', 'true');
      k.style.cssText = 'position:absolute;pointer-events:none;left:' + c.offsetLeft + 'px;top:' + c.offsetTop + 'px;width:' + c.offsetWidth + 'px;height:' + c.offsetHeight + 'px;z-index:' + cs.zIndex + ';opacity:' + cs.opacity + ';mix-blend-mode:' + cs.mixBlendMode + ';filter:' + cs.filter + ';transform:' + cs.transform;
      k.getContext('2d').drawImage(c, 0, 0); c.parentNode.insertBefore(k, c.nextSibling); c.style.visibility = 'hidden'; var pr = [c, k]; SM.stills.push(pr);
      /* a canvas is always its own GPU layer; an <img> of the same pixels is painted once into the board's layer, so idle frames cost next to nothing */
      if (k.toBlob && root.URL && URL.createObjectURL) k.toBlob(function (bl) { if (!bl || !k.isConnected) return; var u = URL.createObjectURL(bl), im = new Image(); im.decoding = 'async';
        im.onload = function () { if (!k.isConnected) { URL.revokeObjectURL(u); return; } im.className = 'smstill'; im.setAttribute('aria-hidden', 'true'); im.alt = ''; im.style.cssText = k.style.cssText; k.parentNode.replaceChild(im, k); pr[1] = im; pr[2] = u; };
        im.src = u; }); }); } catch (e) {} };
  SM.unhold = function () { var h = SM.held; SM.held = []; SM.stills.forEach(function (p) { p[0].style.visibility = ''; p[1].remove(); if (p[2]) URL.revokeObjectURL(p[2]); }); SM.stills = []; if (SM.heldFrz) { SM.heldFrz = 0; ST.frz = false; } h.forEach(function (a) { try { if (a.playState === 'paused') a.play(); } catch (e) {} }); };
  SM.clear = function () { SM.tok++; SM.fz = null; SM.lock = 0; SM.unhold(); try { camOut(0); } catch (e) {} var g = $('#game'); if (g) g.classList.remove('smdesat', 'smdim', 'smfrz', 'smcam'); var sh = $('#smShade'); if (sh) sh.remove(); lb(false); capsOff();
    if (RATE !== 1) { try { hrfRamp(1, 1); } catch (e) {} cssRate(1); } try { cuMusic(false); } catch (e) {} untap(); var w = $('#smWipe'); if (w) w.remove(); var o = $('#smRes'); if (o) { o.id = ''; if (o.classList.contains('out')) { o.classList.add('gone'); setTimeout(function () { o.remove(); }, 420); } else o.remove(); } document.body.classList.remove('smon'); };
  /* ---------- tap to cut short ---------- */
  var TAP = null;
  function untap() { if (TAP) { document.removeEventListener('pointerdown', TAP, true); TAP = null; } }
  function onTap(fn) { untap(); TAP = function (e) { e.stopPropagation(); e.preventDefault(); untap(); ev('sm:tap'); fn(); }; setTimeout(function () { if (TAP) document.addEventListener('pointerdown', TAP, true); }, 60); }
  /* a wait that a tap ends early */
  function holdWait(ms) { return new Promise(function (res) { var t = setTimeout(go, ms), d = false; function go() { if (d) return; d = true; clearTimeout(t); untap(); res(); } onTap(go); }); }
  /* ---------- overkill ---------- */
  function koHit(fx) { var V = ST.view, hp = V && V[1] ? V[1].hp : null; if (hp == null || hp <= 0) return null;
    for (var i = 0; i < fx.ev.length; i++) { var e = fx.ev[i]; if (e.t === 'hit' && e.side === 1 && e.n > 0) { if (hp - e.n <= 0) return { ok: e.n - hp, n: e.n, hp: hp }; hp -= e.n; } } return null; }
  function plain(fx) { return fx && fx.si === 0 && fx.card && fx.card.t === 'atk' && (fx.card.hits || 1) === 1 && !fx.combo && !fx.parts && !fx.sig && !fx.dbl && !fx.sigEnd && !fx.noHurt; }
  function busy() { return !!(CU.on || CF.st || HRF.on || ST.ff || (ST.set && ST.set.fast) || SM.lock || (ST.story && ST.story.tut)); }
  /* the last-kill sequence: story wins that end on the victory cinematic (not tutorial fights, not Gouki's revival loops) */
  function finOk() { var st = ST.story, c = (st && st.ctx) || {}; return !!(st && !st.tut && root.FFF_NO_VC == null && !c.gkLoop && c.gkPhase !== 1); }
  SM.finOk = finOk;
  SM.tier = function (ok) { return ok >= 5 ? 'huge' : ok >= 3 ? 'small' : null; };
  /* overkill slow-mo timings (ms): hold at the slow rate, then the ease back to 1x (Erik t984u: 0.3/0.55 s -> 1.0/1.8 s, slower ease) */
  var OKT = SM.OKT = { small: { hold: 1000, out: 260 }, huge: { hold: 1800, out: 600 } }; /* Erik t1029u: huge ease back 420 -> 600 ms (softer landing), hold unchanged */
  function okRun(t, k) { var tok = ++SM.tok, now = performance.now(), F = ctr(sideEl(1).querySelector('.fbody')); SM.lock = 1; SM.n[t]++; SM.last = { t: t, ok: k.ok, at: Date.now() };
    ev('sm:ok:' + t + ':' + k.ok);
    var hold = OKT[t].hold, out = OKT[t].out, endAt = now + hold + out; /* Erik t984u: longer holds; the cooldowns count from the end */
    if (t === 'small') { SM.cdS = endAt + 8000; timeTo(0.5, 40); try { cuMusic(true, 0.55, 2200); } catch (e) {} AU.play('fist', { gain: 0.6, rate: 0.72 }); }
    else { SM.cdH = endAt + 4000; SM.cdS = endAt + 8000; timeTo(0.25, 40); flash(0.7, 110); try { cuMusic(true, 0.3, 900); } catch (e) {} camTo(F, 1.22, 180);
      AU.play('fist', { gain: 1, rate: 0.5 }); AU.play('kick', { gain: 0.8, rate: 0.5, delay: 0.03 }); sparks(F.x, F.y, '255,236,190', 20); try { stageShake(); } catch (e) {} }
    return holdWait(hold).then(function () { if (tok !== SM.tok) return; timeTo(1, out); try { cuMusic(false); } catch (e) {} if (t === 'huge') camOut(out + 80);
      return new Promise(function (r) { setTimeout(function () { if (tok === SM.tok) SM.lock = 0; ev('sm:ok:end:' + t); r(); }, out); }); }); }
  /* the final KO's contact near-freeze (the rest of the sequence is SM.fin, called from koPhase via finishSlow) */
  function finIn(k, lose, big) { var tok = ++SM.tok, F = ctr(sideEl(lose).querySelector('.fbody')); SM.lock = 1; SM.n.fin++;
    var t = k ? SM.tier(k.ok) : null; SM.fz = { t0: performance.now(), tok: tok, big: big, tier: t, ok: k ? k.ok : 0, F: F, lose: lose };
    ev('sm:fin:in:' + (t || 'plain') + ':' + (k ? k.ok : 0)); document.body.classList.add('smon');
    timeTo(0.08, 50); flash(t === 'huge' ? 0.9 : 0.65, t === 'huge' ? 140 : 90); camTo(F, t === 'huge' ? 1.5 : 1.38, 700);
    var g = $('#game'); shade(); g.classList.add('smdesat'); lb(true);
    try { if (!(ST.story && ST.story.tut)) cuMusic(true, 0.0, 400); } catch (e) {}
    AU.play('fist', { gain: 1, rate: 0.5 }); if (t === 'huge') AU.play('kick', { gain: 0.9, rate: 0.45, delay: 0.04 });
    sparks(F.x, F.y, '255,220,140', t === 'huge' ? 26 : 16); }
  var _ip = impactPhase;
  impactPhase = function (fx, after) {
    var k = null, fin = false, t = null;
    try { if (!off() && fx && fx.ev) { var b = ST.b; fin = !!(b && b.over && b.winner === 0 && finOk() && fx.si === 0);
        if (plain(fx) && !busy()) k = koHit(fx);
        if (!fin && k) { t = SM.tier(k.ok); var now = performance.now(); if (t === 'small' && now < SM.cdS) t = null; if (t === 'huge' && now < SM.cdH) t = null; if (t) ev('sm:ok:go:' + t); else if (k.ok >= 3) ev('sm:ok:cd'); }
        if (fin && plain(fx) && !busy()) { SM.finK = k; }
      } } catch (e) { ev('sm:ip:err'); }
    var p = _ip.apply(this, arguments);
    try { if (fin && SM.finK !== undefined && plain(fx)) { var kk = SM.finK; SM.finK = undefined; finIn(kk, 1, !!(ST.story && (ST.story.boss || ST.story.mini))); }
      else if (t) return Promise.all([p, okRun(t, k)]).then(function () {}); } catch (e2) { ev('sm:ip:err2'); }
    return p; };
  /* sparks: the burst lives as long as its own animations (so a slow-mo stretches it), not a fixed 700 ms */
  var _sp = sparks;
  sparks = function (x, y, col, n) { if (off() || RATE === 1) return _sp(x, y, col, n);
    var before = document.querySelectorAll('body > .sparks').length; _sp(x, y, col, n); var all = document.querySelectorAll('body > .sparks'), s = all[all.length - 1]; if (!s || all.length === before) return;
    var c = s.cloneNode(true); s.replaceWith(c); c.classList.add('smfx'); cssRate(RATE); setTimeout(function () { c.remove(); }, 700 / Math.max(0.08, RATE) + 900); };
  /* ---------- match end ---------- */
  var _fs = finishSlow;
  finishSlow = async function (lose) {
    if (off() || lose !== 1 || !finOk()) return _fs.apply(this, arguments);
    var g = $('#game'), f = sideEl(lose), body = f.querySelector('.fbody') || f, st = ST.story || {}, big = !!(st.boss || st.mini), rs = body.getBoundingClientRect(), r = unz(rs), K = KK();
    if (st.ctx && st.ctx.gkFin) { try { if (root.DBL && root.DBL.release) root.DBL.release(); } catch (eRel) {} try { body.style.opacity = '0'; } catch (eB) {} }
    var dur = (big ? KO_MS.full : KO_MS.short) * K, dir = -1, kid = ST.foe, key = koKey(kid);
    var figK = (CH[kid] && CH[kid].fig) || '', seq = (IMG[figK + '_down'] && !poseHeld(figK, 'down')) ? ['down'] : (st.boss ? ['kneel'] : big ? ['kneel', 'down'] : ['down']);
    f.classList.remove('ko'); g.classList.add('vfinal'); ev('fin:ui:off'); ev('fin:' + (big ? 'full' : 'short')); ev('fin:sm'); battleWatch(big ? 18000 : 10000);
    koRelease(lose); /* sun1-hitko: the held red from the killing blow drains on game time; no second red */
    if (!SM.fz) finIn(null, lose, big); /* a special / combo finish: its own slow-mo already played, the freeze starts here */
    var FZ = SM.fz, tok = FZ.tok, holdMs = (big ? 1600 : 1000) * K /* Erik t1029u: the last kill is the biggest beat: hold 1100/700 -> 1600/1000 ms */, left = Math.max(0, holdMs - (performance.now() - FZ.t0));
    ev('fin:stop'); await holdWait(left); if (tok !== SM.tok) return;
    /* the music hit: the K.O. sting as time comes back */
    if (!(ST.story && ST.story.tut)) AU.music(null); setTimeout(function () { try { cuMusic(false); } catch (e) {} }, 500); /* Erik t1029u: matches the 500 ms ease back */
    AU.play('roundwin', { gain: 1 }); ev('fin:ko'); ev('sm:fin:hit'); timeTo(1, 500 * K); /* Erik t1029u: ease back 350 -> 500 ms */
    var cx = rs.left + rs.width / 2, cy = rs.top + rs.height * 0.42; _sp(cx, cy, '255,200,90', 22); ev('fin:sparks');
    AU.play(hurtOf(lose), { gain: 1, rate: 0.62 }); ev('fin:slow');
    var up = big ? 22 : 14, kb = Math.round(dur * (big ? 0.28 : 0.5));
    var an = body.animate ? body.animate([{ transform: 'none' }, { transform: 'translate(' + (-dir * 3) + 'px,' + (dir * up * 0.6) + 'px)', offset: 0.45 },
      { transform: 'translate(' + (dir * 2) + 'px,' + (dir * up) + 'px) scale(.97)', offset: 0.8 }, { transform: 'none' }], { duration: kb, easing: 'linear', fill: 'forwards' }) : null; ST.koAn = an; if (an) an.__smKeep = 1;
    var flip = !!(figOf(lose) && figOf(lose).flip), poses = [], rr = { left: r.left, width: r.width, height: r.height, bottom: r.bottom };
    ST.koP = poses;
    function showP(i) { if (i >= seq.length) return; var prev = poses[poses.length - 1], el = noCam(function () { return koPose(lose, key, seq[i], rr, flip); }); if (el) { unzEl(el); poses.push(el); if (prev) prev.classList.add('out'); } if (seq[i] === 'down') AU.play('kick', { gain: 0.55, rate: 0.7 }); }
    setTimeout(function () { if (tok === SM.tok) spiritWisp(rr, big, st.boss ? 'boss' : st.mini ? 'mini' : 'bully'); }, Math.round(kb * 0.72));
    setTimeout(function () { if (tok === SM.tok) showP(0); }, Math.round(kb * 0.72));
    if (seq.length > 1) setTimeout(function () { if (tok === SM.tok) showP(1); }, Math.round(dur * 0.62));
    /* the enemy's last words, top band (mini-bosses keep their own KO line; a spar with a friend has none) */
    var say = SM.lastWords(kid, st), nm = foeName(kid) || (CH[kid] && CH[kid].name) || '';
    var ce = null; if (say) setTimeout(function () { if (tok !== SM.tok) return; ce = cap('smCapE', nm, say, '#ff6b6b', true); ce.type(function () {}); ev('sm:cap:enemy:' + kid); }, Math.round(kb * 0.6));
    await new Promise(function (res) { var d = false, t = setTimeout(fin, (big ? dur + 600 * K : Math.max(dur, 1900 * K)) + 40); function fin() { if (d) return; d = true; clearTimeout(t); untap();
        try { if (an && an.playState !== 'finished') an.finish(); } catch (eF) {} try { for (var i = poses.length; i < seq.length; i++) showP(i); poses.forEach(function (p, j) { p.classList.add('on'); if (j < poses.length - 1) p.classList.add('out'); }); } catch (eP) {}
        if (ce) ce.set(); res(); }
      onTap(fin); });
    if (!poses.length) body.style.opacity = '0';
    ev('fin:down'); SM.fz = null;
  };
  /* last words: per enemy, short and in character (the possessed students come to; the street crews keep their pride; the
   * dock crews and the Gray Wardens' people lose their faith in the tide / the cure). One of each enemy's lines, never the same
   * one twice in a row. Mini-bosses with their own KO line (Chapter 1's relay four) use it instead. */
  var U = '\u2026';
  var LW = {
    bully1: ['Hot' + U + ' so hot' + U + ' then nothing' + U, 'Who even' + U + ' are you' + U, 'Keep the' + U + ' lunch money' + U],
    bully2: ['Hit like' + U + ' a truck' + U, 'My jaw' + U + ' quit on me' + U, 'Big' + U + ' mistake' + U + ' mine' + U],
    bully3: ['Tch' + U + ' not bad' + U + ' for a boy' + U, 'The voice' + U + ' it' + '\u2019' + 's gone' + U, 'Tell no one' + U + ' a first-year did this' + U],
    bully4: ['Too fast' + U + ' even for me' + U, 'Where' + U + ' am I' + U, 'I' + '\u2019' + 'll run' + U + ' laps' + U + ' later' + U],
    tut1: ['Ryo' + U + '? What happened' + U], tut2: ['My head' + U + ' it' + '\u2019' + 's clear' + U], tut3: ['Strings' + U + ' cut' + U],
    drum: ['One' + U + ' two' + U + ' three' + U + ' f' + U, 'Lost' + U + ' the beat' + U, 'My sticks' + U + ' where' + U],
    paint: ['Purple' + U + ' everywhere' + U + ' why' + U, 'You smudged' + U + ' everything' + U, 'My hands' + U + ' finally stopped' + U],
    hall_mon: ['You' + '\u2019' + 're both' + U + ' written up' + U, 'No running' + U + ' no' + U + ' fighting' + U],
    gouki: ['The doors' + U + ' are yours' + U + ' Kazan' + U, 'Not' + U + ' one step' + U + ' further' + U],
    mb_field: ['Lane' + U + ' closed' + U], mb_cafe: ['Lunch' + U + ' is over' + U], mb_art: ['Fine' + U + ' off tempo' + U], mb_lib: ['Shh' + U + ' you win' + U],
    mb_field_j: ['Can' + '\u2019' + 't' + U + ' run' + U + ' anymore' + U], mb_cafe_j: ['Nothing left' + U + ' to eat' + U], mb_art_j: ['The drums' + U + ' stopped' + U], mb_lib_j: ['Archive' + U + ' closed' + U],
    chinpira1: ['Schoolkids' + U + ' did this' + U + '?', 'My chain' + U + ' my shirt' + U + ' my rep' + U, 'The seal' + U + ' it burns' + U],
    bouncer: ['You' + '\u2019' + 're on' + U + ' the list now' + U, 'Dress code' + U + ' waived' + U],
    c2_doorman: ['G' + '\u014d' + 'da' + '\u2019' + 's gonna' + U + ' kill me' + U, 'Members only' + U + ' fine' + U + ' you' + '\u2019' + 're members' + U],
    c2_punk: ['Wrong side' + U + ' of my face' + U, 'Tracks' + U + ' spinning' + U, 'Tell nobody' + U + ' a kid did this' + U],
    c2_suit: ['Office' + U + ' closed early' + U, 'The shell' + U + ' cracked' + U, 'Put it' + U + ' on the boss' + '\u2019' + 's tab' + U],
    c2_boso: ['Don' + '\u2019' + 't touch' + U + ' my bike' + U, 'Bridge is yours' + U + ' tonight' + U, 'Revved' + U + ' out' + U],
    c2_hustler: ['Toll' + U + ' waived' + U, 'Should' + '\u2019' + 've' + U + ' kept running' + U, 'Keep' + U + ' the change' + U],
    mb2_arcade: ['Every shutter' + U + ' open' + U + ' happy' + U + '?', 'My nails' + U + ' broke' + U],
    mb2_game: ['Game' + U + ' over' + U + ' for real' + U, 'New' + U + ' high score' + U],
    mb2_sento: ['Boiler' + '\u2019' + 's' + U + ' gone cold' + U, 'Bath' + '\u2019' + 's open' + U + ' go' + U],
    mb2_depot: ['Freight' + '\u2019' + 's late' + U + ' first time' + U, 'Off' + U + ' schedule' + U],
    c2_boss: ['Wardens' + '\u2019' + ' children' + U + ' after all' + U, 'Long' + U + ' enough' + U],
    c3_scout: ['Ring the bell' + U + ' for me' + U, 'Net Lane' + '\u2019' + 's' + U + ' free' + U],
    c3_steve: ['Cargo' + U + ' dropped' + U, 'Heave' + U + ' ho' + U + ' no' + U],
    c3_smug: ['Nothing' + U + ' to declare' + U, 'Customs' + U + ' got me' + U],
    c3_mari: ['Tide' + '\u2019' + 's' + U + ' going out' + U, 'Anchor' + U + ' away' + U],
    c3_acol: ['Preceptor' + U + ' forgive me' + U, 'The litany' + U + ' is empty' + U],
    mb3_market: ['The hand' + U + ' shakes again' + U + ' good' + U, 'Cold' + U + ' so cold' + U],
    mb3_pier: ['Manifest' + U + ' closed' + U, 'My number' + U + ' came up' + U],
    mb3_dock: ['The water' + U + ' decided' + U, 'Sinking' + U + ' finally' + U],
    c3_boss: ['I taught them' + U + ' to bow' + U + ' and you' + U, 'Centuries' + U + ' gone' + U + ' in a breath' + U]
  };
  var LW0 = ['Who' + U + ' are you' + U, 'Not' + U + ' fair' + U, 'I' + '\u2019' + 'm done' + U + ' I' + '\u2019' + 'm done' + U];
  SM.LW = LW;
  function lwKey(id) { if (LW[id]) return id; var b = String(id || '').replace(/g$/, ''); return LW[b] ? b : null; }
  SM.lastWords = function (kid, st) { st = st || {}; var c = st.ctx || {};
    if (c.c2spar || c.matspar) return ''; /* a friendly spar: no last words */
    if (st.mini && st.koLine && String(kid).indexOf(st.mini) === 0) return st.koLine;
    var k = lwKey(kid), L = k ? LW[k] : LW0, last = (SM.lw = SM.lw || {})[k || '_'], i = Math.floor(Math.random() * L.length);
    if (L.length > 1 && L[i] === last) i = (i + 1) % L.length; SM.lw[k || '_'] = L[i]; return L[i]; };
  /* ---------- victory: hooked once the steps are built ---------- */
  SM.vc = function (o) { if (off()) return; var steps = o.steps, P = o.P, R = o.R, k = o.k, V0 = { };
    var me = o.me, col = me === 'aoi' ? '#7fefff' : '#ffb040', nm = o.duoShow ? 'Ryo + Aoi' : (CH[me].name || '').split(' ')[0];
    var pose = steps.filter(function (s) { return s.k === 'pose'; })[0], grade = steps.filter(function (s) { return s.k === 'grade'; })[0], out = steps.filter(function (s) { return s.k === 'out'; })[0];
    var why = SM.whyA(o.R); ev('sm:vc:' + (why ? 'A:' + why : 'B'));
    if (pose) { pose.linger = 900; pose.go = function (done) { var tok = SM.tok, g = $('#game'), ce = $('#smCapE');
        /* camera continuity: pan to the winner, dim, slash wipe, the pose slides in */
        var kp = document.querySelector('#game .kopose.on:not(.out)') || sideEl(1).querySelector('.fbody'); camTo(ctr(kp), CAM.z * 1.12, 520, 'cubic-bezier(.3,.6,.2,1)'); /* the player's own figure is not on the board between moves: keep pushing in on the fallen foe */ shade(); g.classList.add('smdim'); if (ce) ce.classList.add('dim');
        P.className = 'on over smp'; var q = P.querySelector('.q'); if (q) q.style.display = 'none'; var tw = null, typed = false;
        var tw0 = setTimeout(function () { var w = mk('div', 'smwipe smfx'); w.id = 'smWipe'; w.style.setProperty('--c', col); document.body.appendChild(w); setTimeout(function () { w.remove(); }, 900); AU.play('whoosh', { gain: 0.7 }); }, 380 * k);
        var t0 = setTimeout(function () { P.classList.add('dark', 'show'); ev('sm:pose:in'); }, 520 * k);
        var line = (q && q.textContent) || '', c = null;
        var t1 = setTimeout(function () { c = cap('smCapP', nm, line, col, false); tw = c.type(function () { typed = true; P.classList.add('typed'); done(); }); if (!tw && !typed) { typed = true; done(); } }, 900 * k);
        return function () { clearTimeout(tw0); clearTimeout(t0); clearTimeout(t1); P.classList.add('dark', 'show'); if (!c) { c = cap('smCapP', nm, line, col, false); c.set(); done(); } else if (tw && tw.finish) tw.finish(); else done(); }; }; }
    if (grade) { var g0 = grade.go; grade.go = function (done) { lb(false); var r = g0(done); try { o.vmus(); } catch (e) {} return r; }; }
    if (!why) return SM.resB(o, steps, out);
    if (out) { out.go = function (done) { o.reveal(); try { o.vmus(); } catch (e) {} ev('vc:pose:out'); ev('sm:resA');
        var f = P.querySelector('.vpf'), img = P.querySelector('.vpf img'), ra = $('#rArt'); capsOff();
        if (img && ra && f && f.animate && camOk()) { ra.style.backgroundImage = 'url("' + img.src + '")'; ra.classList.add('smart'); var vr = f.getBoundingClientRect(), ar = ra.getBoundingClientRect();
          var s = Math.min(ar.height / Math.max(1, vr.height), ar.width / Math.max(1, vr.width) * 1.0), dx = ar.left + ar.width / 2 - (vr.left + vr.width / 2), dy = ar.top + ar.height / 2 - (vr.top + vr.height / 2);
          P.classList.add('smshrink'); var an = f.animate([{ transform: 'translateX(-50%) scale(1)' }, { transform: 'translate(calc(-50% + ' + dx + 'px),' + dy + 'px) scale(' + s + ')' }], { duration: 560 * k, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
          var t = setTimeout(fin, 580 * k); function fin() { clearTimeout(t); ra.classList.add('smin'); P.className = ''; P.innerHTML = ''; done(); } return fin; }
        P.classList.add('out'); var t2 = setTimeout(function () { P.className = ''; P.innerHTML = ''; done(); }, 420 * k); return function () { clearTimeout(t2); P.className = ''; P.innerHTML = ''; done(); }; }; }
    $('#result').classList.add('smA');
    steps.forEach(function (s) { if (/^row/.test(s.k)) { s.linger = 140; var g1 = s.go; s.go = function (done) { var r = g1(done); return r; }; } });
  };
  /* the scorecard stays only where the overlay can't stand in for it */
  SM.whyA = function (R) { var st = ST.story || {}, c = st.ctx || {};
    if ((R || document).querySelector('#rSub .hswap')) return 'hswap'; /* the health-item swap prompt needs the scorecard's buttons */
    if (c.wave && c.wave.n === 1) return 'wave1'; /* round 1 of 2: the scorecard chains straight into ROUND 2 */
    return ''; };
  /* ---------- the result overlay: GTA-style, over the frozen final shot ---------- */
  function txt(n) { return ((n && n.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* read the scorecard's rows (#rSub, already built by endMatch) into overlay rows, in the same order */
  SM.rowsOf = function (sub, gr, st) { var CARDS = E.cards(), rows = [], lead = [];
    [].slice.call(sub.childNodes).forEach(function (n) { if (n.nodeType === 3 || (n.nodeType === 1 && !n.classList.contains('vl'))) lead.push(txt(n)); });
    [].slice.call(sub.querySelectorAll('.vl')).forEach(function (vl) {
      if (vl.classList.contains('vbond')) { rows.push({ k: 'bond', el: vl }); return; }
      var cid = vl.dataset.card;
      [].slice.call(vl.children).forEach(function (b) { var t = txt(b); if (!t) return;
        var u = b.querySelector('u.vn');
        if (u) { var note = t.replace(/^\+\u00a5\s*\d+\s*yen\s*/, '').replace(/^\u00b7\s*/, ''), n = st && st.drop != null ? st.drop | 0 : +u.textContent || 0; /* what the fight really paid (the scorecard shows the foe count when it paid nothing) */ if (n > 0 || note) rows.push({ k: 'yen', n: n, note: note }); return; }
        if (b.classList.contains('gline')) { if (/^Grade /.test(t) && gr) rows.push({ k: 'grade' }); else if (/^Overkill /.test(t)) rows.push({ k: 'txt', l: 'Overkill', t: t.replace(/^Overkill /, ''), ok: 1 }); else rows.push({ k: 'txt', l: 'Bonus', t: t }); return; }
        if (cid && CARDS[cid]) { rows.push({ k: 'card', c: CARDS[cid] }); return; }
        var m;
        if ((m = /^NEW SIGNATURE: (.+)$/.exec(t))) rows.push({ k: 'txt', l: 'Signature', t: m[1], big: 1 });
        else if ((m = /^NEW CARD! (.+)$/.exec(t))) rows.push({ k: 'txt', l: 'New card', t: m[1], big: 1 });
        else if ((m = /^FOUND: (.+)$/.exec(t))) rows.push({ k: 'txt', l: 'Found', t: m[1] });
        else if (/Spirit Essence$/.test(t)) rows.push({ k: 'txt', l: 'Essence', t: t.replace(/ Spirit Essence$/, ''), big: 1 });
        else if (/^\+\d+ HP$/.test(t)) rows.push({ k: 'txt', l: 'Heal', t: t, big: 1 });
        else if ((m = /^BOND (.+)$/.exec(t))) rows.push({ k: 'txt', l: 'Bond', t: m[1] });
        else rows.push({ k: 'txt', l: 'Reward', t: t }); }); });
    return { lead: lead.filter(Boolean).join(' '), rows: rows }; };
  SM.resB = function (o, steps, out) { var R = o.R, k = o.k, st = ST.story || {}, c = st.ctx || {}, sub = $('#rSub'), gr = o.gr, spot = o.spot || [];
    var keep = steps.filter(function (s) { return s.k === 'pose' || s.k === 'grade'; }); steps.length = 0; keep.forEach(function (s) { steps.push(s); });
    steps.push({ k: 'gta', linger: 60, go: function (done) { ev('sm:resB'); capsOff(); var P = o.P; P.classList.add('out'); setTimeout(function () { P.className = ''; P.innerHTML = ''; }, 420 * k);
        var R0 = SM.rowsOf(sub, gr, st), title = (c.c2spar || c.matspar) ? 'SPAR WON' : (st.boss || c.c2boss) ? 'BOSS DOWN' : st.mini ? 'SUB-BOSS DOWN' : 'STREET CLEARED';
        var ov = mk('div', 'smres'); ov.id = 'smRes'; var h = '<div class="smr-t"><b>' + title + '</b></div>' + (R0.lead ? '<p class="smr-s">' + esc(R0.lead) + '</p>' : '') + '<div class="smr-rows">', yen = 0;
        R0.rows.forEach(function (r, i) {
          if (r.k === 'yen') { yen = r.n; h += '<div class="smr-r" data-k="yen"><span>Yen</span><b class="smr-yen">+\u00a50</b>' + (r.note ? '<em>' + esc(r.note) + '</em>' : '') + '</div>'; }
          else if (r.k === 'grade') h += '<div class="smr-r" data-k="grade"><span>Grade</span><b class="smr-g g' + gr.k + '">' + gr.k + '</b><em>' + esc(gr.w) + (st.gskip ? '' : ' \u00b7 +' + (st.gbonus | 0) + ' yen') + '</em></div>';
          else if (r.k === 'bond') h += '<div class="smr-r smr-bond" data-k="bond" data-i="' + i + '"><span>Bond</span></div>';
          else if (r.k === 'card') h += '<div class="smr-r smr-card" data-k="card"><span>New card</span><b class="r-' + r.c.rarity + '">' + esc(r.c.n) + '</b><em>' + (RAR[r.c.rarity] || '') + '</em></div>';
          else h += '<div class="smr-r' + (r.ok ? ' smr-ok' : '') + '" data-k="' + (r.ok ? 'ok' : 'txt') + '"><span>' + r.l + '</span>' + (r.big ? '<b class="smr-sm">' + esc(r.t) + '</b>' : '<em>' + esc(r.t) + '</em>') + '</div>'; });
        h += '</div><button type="button" class="smr-go">Continue \u25b8</button>';
        ov.innerHTML = h;
        /* the Bond row is the scorecard's own XP bar (level-up fill and all), moved over */
        [].slice.call(ov.querySelectorAll('.smr-bond')).forEach(function (d) { var src = R0.rows[+d.dataset.i].el, cl = src.cloneNode(true); cl.classList.add('in'); d.appendChild(cl); d._row = cl; });
        document.body.appendChild(ov); var gg = $('#game'); shade(); gg.classList.remove('smdim'); gg.classList.add('smfrz');
        spot.forEach(function (id) { (root.FFF_SPOTTED = root.FFF_SPOTTED || {})[id] = 1; }); /* the map won't show the won card again (as the spotlight did) */
        requestAnimationFrame(function () { ov.classList.add('on'); }); setTimeout(function () { if (ov.isConnected && !ov.classList.contains('out')) SM.hold(); }, 450); /* no gong here: the grade slam already rang it (Erik t982u: one win sound) */
        var rows = [].slice.call(ov.querySelectorAll('.smr-r')), ts = [], fills = [], over = false, ended = false;
        function end() { if (ended) return; ended = true; done(); }
        rows.forEach(function (r0, j) { ts.push(setTimeout(function () { if (over) return; r0.classList.add('in'); AU.play('place', { gain: 0.5, rate: 1 + j * 0.06 });
          var y = r0.querySelector('.smr-yen'); if (y) { var t0 = performance.now(), D = Math.min(900, 120 * yen + 200) * k, last = -1;
            (function tickY() { if (over) return; var p = Math.min(1, (performance.now() - t0) / D), v = Math.round(yen * (1 - Math.pow(1 - p, 2))); if (v !== last) { last = v; y.textContent = '+\u00a5' + v; AU.play('tick', { gain: 0.3, rate: 1 + p * 0.6 }); } if (p < 1) requestAnimationFrame(tickY); else AU.play('buff', { gain: 0.5 }); })(); }
          var g = r0.querySelector('.smr-g'); if (g) g.classList.add('slam');
          if (r0._row) fills.push(bondFill(r0._row, k, function () {}));
          if (r0.classList.contains('smr-card')) AU.play('deal', { gain: 0.7 }); }, (350 + j * 260) * k)); });
        function all() { if (over) return; over = true; ts.forEach(clearTimeout); fills.forEach(function (f) { try { f(); } catch (e) {} });
          rows.forEach(function (r0) { r0.classList.add('in'); var y = r0.querySelector('.smr-yen'); if (y) y.textContent = '+\u00a5' + yen; var g = r0.querySelector('.smr-g'); if (g) g.classList.add('slam'); if (r0._row && !fills.length) bondFill(r0._row, 0.01, function () {})(); }); }
        var go = ov.querySelector('.smr-go');
        go.onclick = function (e) { e.stopPropagation(); if (ov.classList.contains('out')) return; all(); end(); ev('sm:resB:go');
          /* through black: the overlay goes opaque first, so the board can't be seen changing under it; it fades off once the map is up */
          ov.classList.add('out'); AU.play('ui_sel');
          setTimeout(function () { leave(); setTimeout(function () { if (document.getElementById('smRes') === ov) { ev('sm:resB:stuck'); SM.clear(); } }, 2400); }, 240); };
        ov.onclick = function (e) { if (e.target.closest('button')) return; all(); };
        var t9 = setTimeout(function () { all(); end(); }, (350 + rows.length * 260 + 900) * k);
        return function () { clearTimeout(t9); all(); end(); }; } });
    o.R.classList.add('smB');
  };
  /* clean-up rides the existing teardown */
  var _fu = finUndo; finUndo = function () { var r = _fu.apply(this, arguments); try { if (!$('#smRes')) SM.clear(); } catch (e) {} return r; };
  var _rh = resultHide; resultHide = function () { try { SM.clear(); } catch (e) {} return _rh.apply(this, arguments); };
  ev('sm:ready');
  } catch (eSM) { try { ev('sm:init:err:' + (eSM && eSM.message)); } catch (e0) {} }
})();
