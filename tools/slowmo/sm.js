/* v6.5.68 mockup FFF_SM: GTA-style slow-motion KOs and the match-end "last kill" sequence (Erik t890u-t897u). Mockup branch only.
 *  1. Overkill KO (a plain single attack card from the player, not the match's last KO): 3+ past the HP left = a quick dip
 *     (0.5x, 300 ms); 5+ past = huge (0.25x, 550 ms, push-in on the target, white flash, low thump). One slow-mo at a time; never
 *     with a special, a double / combo close-up, House Rules focus, fast-forward. Cooldowns: small 8 s, huge 4 s. A tap cuts it short.
 *  2. Match end: the last card's contact -> near-freeze (0.08x), flash, push-in, letterbox, desaturate, music ducks to silence;
 *     silent hold 700 ms (mini-boss / boss 1100 ms) -> the music hit (K.O. sting) as time ramps back -> knock-back, down pose, wisp;
 *     the enemy's last words as a translucent caption (top band) -> the camera pans to the winner, the scene dims, a slash wipe in
 *     their colour, the pose slides in, the winner's line as a caption (bottom band) -> grade slam + gong + victory music.
 *  3. Results: FFF_SM_RES = 'A' (default: the scorecard, the pose shrinks into the art slot, rows stagger) or 'B' (GTA overlay over the
 *     dimmed frozen final shot: yen / grade tick up, Bond XP, new card, a 48 px Continue).
 *  Time scale = the House Rules focus clock (hrfRamp -> FFF_HRCLK: the figure + backdrop loops) + playbackRate on the running CSS /
 *  WAAPI animations. Transforms, opacity, filter only; no new loops (timeouts + one-shot animations under a token).
 *  Flags: FFF_SM_OFF = 1 turns all of it off; FFF_SM_RES = 'A' | 'B'. */
(function () {
  try {
  var SM = root.FFF_SM = { v: 1, lock: 0, cdS: 0, cdH: 0, fz: null, tok: 0, last: null, n: { small: 0, huge: 0, fin: 0 } };
  function off() { return !!root.FFF_SM_OFF; }
  function KK() { return root.FFF_KO_K != null ? Math.max(0.05, root.FFF_KO_K) : 1; }
  function camOk() { if (root.FFF_SM_NOCAM) return false; try { return cuStackOK() && !wispRM(); } catch (e) { return true; } }
  function resMode() { var m = root.FFF_SM_RES; if (!m) { try { m = localStorage.getItem('fff_sm_res'); } catch (e) {} } return m === 'B' ? 'B' : 'A'; }
  SM.resMode = resMode;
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
    c.innerHTML = '<b style="color:' + col + '">' + who + '</b><p><span></span></p>'; document.body.appendChild(c); requestAnimationFrame(function () { c.classList.add('on'); });
    var sp = c.querySelector('span'), W8 = root.WORLD_API || {}, tw = null; return { el: c, type: function (done) { sp.textContent = line; if (W8.typewrite) tw = W8.typewrite(sp, done); else { done && done(); } return tw; }, set: function () { sp.textContent = line; } }; }
  function capsOff() { ['smCapE', 'smCapP'].forEach(function (id) { var c = document.getElementById(id); if (c) { c.classList.remove('on'); setTimeout(function () { c.remove(); }, 400); } }); }
  SM.clear = function () { SM.tok++; SM.fz = null; SM.lock = 0; try { camOut(0); } catch (e) {} var g = $('#game'); if (g) g.classList.remove('smdesat', 'smdim', 'smfrz', 'smcam'); var sh = $('#smShade'); if (sh) sh.remove(); lb(false); capsOff();
    if (RATE !== 1) { try { hrfRamp(1, 1); } catch (e) {} cssRate(1); } try { cuMusic(false); } catch (e) {} untap(); var w = $('#smWipe'); if (w) w.remove(); var o = $('#smRes'); if (o) o.remove(); document.body.classList.remove('smon'); };
  /* ---------- tap to cut short ---------- */
  var TAP = null;
  function untap() { if (TAP) { document.removeEventListener('pointerdown', TAP, true); TAP = null; } }
  function onTap(fn) { untap(); TAP = function (e) { e.stopPropagation(); e.preventDefault(); untap(); ev('sm:tap'); fn(); }; setTimeout(function () { if (TAP) document.addEventListener('pointerdown', TAP, true); }, 60); }
  /* a wait that a tap ends early */
  function holdWait(ms) { return new Promise(function (res) { var t = setTimeout(go, ms), d = false; function go() { if (d) return; d = true; clearTimeout(t); untap(); res(); } onTap(go); }); }
  /* ---------- overkill ---------- */
  function koHit(fx) { var V = ST.view, hp = V && V[1] ? V[1].hp : null; if (hp == null || hp <= 0) return null;
    for (var i = 0; i < fx.ev.length; i++) { var e = fx.ev[i]; if (e.t === 'hit' && e.side === 1 && e.n > 0) { if (hp - e.n <= 0) return { ok: e.n - hp, n: e.n, hp: hp }; hp -= e.n; } } return null; }
  function plain(fx) { return fx && fx.si === 0 && fx.card && fx.card.t === 'atk' && !fx.combo && !fx.parts && !fx.sig && !fx.dbl && !fx.sigEnd && !fx.noHurt; }
  function busy() { return !!(CU.on || CF.st || HRF.on || ST.ff || (ST.set && ST.set.fast) || SM.lock); }
  SM.tier = function (ok) { return ok >= 5 ? 'huge' : ok >= 3 ? 'small' : null; };
  function okRun(t, k) { var tok = ++SM.tok, now = performance.now(), F = ctr(sideEl(1).querySelector('.fbody')); SM.lock = 1; SM.n[t]++; SM.last = { t: t, ok: k.ok, at: Date.now() };
    ev('sm:ok:' + t + ':' + k.ok);
    if (t === 'small') { SM.cdS = now + 8000; timeTo(0.5, 40); try { cuMusic(true, 0.55, 2200); } catch (e) {} AU.play('fist', { gain: 0.6, rate: 0.72 }); }
    else { SM.cdH = now + 4000; SM.cdS = now + 8000; timeTo(0.25, 40); flash(0.7, 110); try { cuMusic(true, 0.3, 900); } catch (e) {} camTo(F, 1.22, 180);
      AU.play('fist', { gain: 1, rate: 0.5 }); AU.play('kick', { gain: 0.8, rate: 0.5, delay: 0.03 }); sparks(F.x, F.y, '255,236,190', 20); try { stageShake(); } catch (e) {} }
    var hold = (t === 'small' ? 300 : 550), out = (t === 'small' ? 120 : 200);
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
    try { if (!off() && fx && fx.ev) { var b = ST.b; fin = !!(b && b.over && b.winner === 0 && ST.story && !ST.story.tut && root.FFF_NO_VC == null && fx.si === 0);
        if (plain(fx) && !busy()) { k = koHit(fx); if (k && root.FFF_SM_FORCE != null) k.ok = +root.FFF_SM_FORCE; }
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
    if (off() || lose !== 1) return _fs.apply(this, arguments);
    var g = $('#game'), f = sideEl(lose), body = f.querySelector('.fbody') || f, st = ST.story || {}, big = !!(st.boss || st.mini), rs = body.getBoundingClientRect(), r = unz(rs), K = KK();
    if (st.ctx && st.ctx.gkFin) { try { if (root.DBL && root.DBL.release) root.DBL.release(); } catch (eRel) {} try { body.style.opacity = '0'; } catch (eB) {} }
    var dur = (big ? KO_MS.full : KO_MS.short) * K, dir = -1, kid = ST.foe, key = koKey(kid);
    var figK = (CH[kid] && CH[kid].fig) || '', seq = (IMG[figK + '_down'] && !poseHeld(figK, 'down')) ? ['down'] : (st.boss ? ['kneel'] : big ? ['kneel', 'down'] : ['down']);
    f.classList.remove('ko'); g.classList.add('vfinal'); ev('fin:ui:off'); ev('fin:' + (big ? 'full' : 'short')); ev('fin:sm'); battleWatch(big ? 18000 : 10000);
    figOf(lose).hit = 1.5;
    if (!SM.fz) finIn(null, lose, big); /* a special / combo finish: its own slow-mo already played, the freeze starts here */
    var FZ = SM.fz, tok = FZ.tok, holdMs = (big ? 1100 : 700) * K, left = Math.max(0, holdMs - (performance.now() - FZ.t0));
    ev('fin:stop'); await holdWait(left); if (tok !== SM.tok) return;
    /* the music hit: the K.O. sting as time comes back */
    if (!(ST.story && ST.story.tut)) AU.music(null); setTimeout(function () { try { cuMusic(false); } catch (e) {} }, 350);
    AU.play('roundwin', { gain: 1 }); ev('fin:ko'); ev('sm:fin:hit'); timeTo(1, 350 * K);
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
    /* the enemy's last words, top band (mini-bosses have their own line; others a short groan, placeholder text for review) */
    var say = (st.mini && st.koLine) ? st.koLine : SM.groan(kid), nm = ((CH[kid] && CH[kid].name) || '').split(' ')[0] || 'Thug';
    var ce = null; setTimeout(function () { if (tok !== SM.tok) return; ce = cap('smCapE', nm, say, '#ff6b6b', true); ce.type(function () {}); ev('sm:cap:enemy'); }, Math.round(kb * 0.6));
    await new Promise(function (res) { var d = false, t = setTimeout(fin, (big ? dur + 600 * K : Math.max(dur, 1900 * K)) + 40); function fin() { if (d) return; d = true; clearTimeout(t); untap();
        try { if (an && an.playState !== 'finished') an.finish(); } catch (eF) {} try { for (var i = poses.length; i < seq.length; i++) showP(i); poses.forEach(function (p, j) { p.classList.add('on'); if (j < poses.length - 1) p.classList.add('out'); }); } catch (eP) {}
        if (ce) ce.set(); res(); }
      onTap(fin); });
    if (!poses.length) body.style.opacity = '0';
    ev('fin:down'); SM.fz = null;
  };
  var GROAN = ['Ugh\u2026 not\u2026 fair\u2026', 'Who\u2026 are you\u2026', 'My\u2026 teeth\u2026', 'Okay\u2026 okay\u2026 I\u2019m done\u2026', 'Tell\u2026 the boss\u2026'];
  SM.groan = function (kid) { var i = (SM.gi = ((SM.gi | 0) + 1)) % GROAN.length; return GROAN[i]; };
  /* ---------- victory: hooked once the steps are built ---------- */
  SM.vc = function (o) { if (off()) return; var steps = o.steps, P = o.P, R = o.R, k = o.k, V0 = { };
    var me = o.me, col = me === 'aoi' ? '#7fefff' : '#ffb040', nm = o.duoShow ? 'Ryo + Aoi' : (CH[me].name || '').split(' ')[0];
    var pose = steps.filter(function (s) { return s.k === 'pose'; })[0], grade = steps.filter(function (s) { return s.k === 'grade'; })[0], out = steps.filter(function (s) { return s.k === 'out'; })[0];
    ev('sm:vc:' + resMode());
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
    if (resMode() === 'B' && !o.R.querySelector('#rSub .hswap')) return SM.resB(o, steps, out);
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
  /* ---------- result option B: GTA-style overlay over the frozen final shot ---------- */
  SM.resB = function (o, steps, out) { var R = o.R, k = o.k, st = ST.story || {}, sub = $('#rSub');
    var yen = +((sub.querySelector('.drop u.vn') || {}).textContent || 0), gr = o.gr, bond = sub.querySelector('.vbond'), spot = (o.spot || [])[0], CARDS = E.cards();
    var extra = [].slice.call(sub.querySelectorAll('.vl .gline')).filter(function (x) { return !/^Grade/.test(x.textContent); }).map(function (x) { return x.textContent; });
    var keep = steps.filter(function (s) { return s.k === 'pose' || s.k === 'grade'; }); steps.length = 0; keep.forEach(function (s) { steps.push(s); });
    steps.push({ k: 'gta', linger: 60, go: function (done) { ev('sm:resB'); capsOff(); var P = o.P; P.classList.add('out'); setTimeout(function () { P.className = ''; P.innerHTML = ''; }, 420 * k);
        var ov = mk('div', 'smres'); ov.id = 'smRes'; var title = st.boss || st.mini ? 'BOSS DOWN' : 'STREET CLEARED';
        var h = '<div class="smr-t"><b>' + title + '</b></div><div class="smr-rows">' +
          '<div class="smr-r" data-i="0"><span>Yen</span><b class="smr-yen">+\u00a50</b></div>' +
          (gr ? '<div class="smr-r" data-i="1"><span>Grade</span><b class="smr-g g' + gr.k + '">' + gr.k + '</b><em>' + gr.w + (st.gskip ? '' : ' \u00b7 +' + (st.gbonus | 0) + ' yen') + '</em></div>' : '') +
          extra.map(function (x, i) { return '<div class="smr-r" data-i="' + (2 + i) + '"><span>Bonus</span><em>' + x + '</em></div>'; }).join('') +
          (bond ? '<div class="smr-r" data-i="8"><span>Bond</span><div class="smr-bx"><i style="width:' + Math.round(+bond.dataset.f0 * 100) + '%"></i></div><em class="smr-bl">' + bond.dataset.l0 + '</em></div>' : '') +
          (spot && CARDS[spot] ? '<div class="smr-r smr-card" data-i="9"><span>New card</span><b class="r-' + CARDS[spot].rarity + '">' + CARDS[spot].n + '</b><em>' + (RAR[CARDS[spot].rarity] || '') + '</em></div>' : '') +
          '</div><button type="button" class="smr-go">Continue \u25b8</button>';
        ov.innerHTML = h; document.body.appendChild(ov); var gg = $('#game'); shade(); gg.classList.remove('smdim'); gg.classList.add('smfrz'); if (spot) (root.FFF_SPOTTED = root.FFF_SPOTTED || {})[spot] = 1;
        requestAnimationFrame(function () { ov.classList.add('on'); }); AU.play('gong', { gain: 0.5, rate: 1.3 });
        var rows = [].slice.call(ov.querySelectorAll('.smr-r')), ts = [], tk = null, over = false;
        rows.forEach(function (r0, j) { ts.push(setTimeout(function () { r0.classList.add('in'); AU.play('place', { gain: 0.5, rate: 1 + j * 0.06 });
          if (r0.querySelector('.smr-yen')) { var y = r0.querySelector('.smr-yen'), t0 = performance.now(), D = Math.min(900, 120 * yen + 200) * k, last = -1;
            (function tickY() { if (over) return; var p = Math.min(1, (performance.now() - t0) / D), v = Math.round(yen * (1 - Math.pow(1 - p, 2))); if (v !== last) { last = v; y.textContent = '+\u00a5' + v; AU.play('tick', { gain: 0.3, rate: 1 + p * 0.6 }); } if (p < 1) requestAnimationFrame(tickY); else { AU.play('buff', { gain: 0.5 }); } })(); }
          if (r0.querySelector('.smr-g')) r0.querySelector('.smr-g').classList.add('slam');
          if (r0.querySelector('.smr-bx')) { var bi = r0.querySelector('.smr-bx i'); setTimeout(function () { bi.style.width = Math.round(+bond.dataset.f1 * 100) + '%'; r0.querySelector('.smr-bl').textContent = bond.dataset.l1; }, 80); }
          if (r0.classList.contains('smr-card')) AU.play('deal', { gain: 0.7 }); }, (350 + j * 260) * k)); });
        function all() { over = true; ts.forEach(clearTimeout); rows.forEach(function (r0) { r0.classList.add('in'); var y = r0.querySelector('.smr-yen'); if (y) y.textContent = '+\u00a5' + yen; var bi = r0.querySelector('.smr-bx i'); if (bi) { bi.style.width = Math.round(+bond.dataset.f1 * 100) + '%'; r0.querySelector('.smr-bl').textContent = bond.dataset.l1; } }); }
        ov.querySelector('.smr-go').onclick = function (e) { e.stopPropagation(); all(); ev('sm:resB:go'); leave(); };
        ov.onclick = function (e) { if (e.target.closest('button')) return; all(); };
        var t9 = setTimeout(function () { done(); }, (350 + rows.length * 260 + 600) * k);
        return function () { clearTimeout(t9); all(); done(); }; } });
    o.R.classList.add('smB');
  };
  /* clean-up rides the existing teardown */
  var _fu = finUndo; finUndo = function () { var r = _fu.apply(this, arguments); try { if (!$('#smRes')) SM.clear(); } catch (e) {} return r; };
  var _rh = resultHide; resultHide = function () { try { SM.clear(); } catch (e) {} return _rh.apply(this, arguments); };
  ev('sm:ready');
  } catch (eSM) { try { ev('sm:init:err:' + (eSM && eSM.message)); } catch (e0) {} }
})();
