/* FFF_GB (godabath, goda-arc): Kitsune-no-Yu "Steam Hours" on Nails' route (design /workspace/goda-plan/GODA_BASE_REDESIGN_DRAFT.md + Erik decisions).
 * Rides the existing bath (FFF_NQ's three maps: bath side c2_sento, staff side sentoU, upstairs sentoK) and FFF_HPC's posted men (cones, turns, Alley Cat
 * from behind). Adds: the crew per the draft's room table (Hustlers only, never more than 3 in a room), steam clouds that halve a man's sight, the boiler's
 * pressure surge every 20 s (3 s, all floors quiet), wet tile that is loud in the bath hall, Heat (cap 3, top-right chip), the Siren at Heat 3 that starts
 * "The Tab" (two Hustlers walk a regular to the counter: get between them or she is signed over for good), the PA strip (top right, never blocks),
 * labelled room exits, and Flip's red rag on the drying deck. No always-on loops: the tick rides c2Frame at 10 Hz and only while a bath map is open. */
(function () {
  try {
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || !root.FFF_HPC || !root.FFF_NQ || typeof c2Frame !== 'function') { try { ev('world:gb:skip'); } catch (e0) {} return; }
  var HPC = root.FFF_HPC, NQ = root.FFF_NQ, PI = Math.PI, U_ = -PI / 2, D_ = PI / 2, L_ = PI, R_ = 0;
  var GB = root.FFF_GB = { v: 1, heat: 0 };
  function evb(k) { try { ev('world:gb:' + k); } catch (e) {} }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evb('err:later:' + (e && e.message)); } }, ms); }
  function E() { return c2S().e; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function nailsRun() { return on() && E().run_fac === 'arc'; }
  var BATH = { sento: 1, sentoU: 1, sentoK: 1 };
  function inBath() { return nailsRun() && !!BATH[room()] && !E().seal_sento; }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.ambT || W.opnOn || W.scr || document.getElementById('nqsting')); }
  function talk(L, done) { W.dlg = true; scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  function whenFree(fn, n) { n = n || 0; if (!busy()) { try { fn(); } catch (e) { evb('err:free:' + (e && e.message)); } return; } if (n < 160) later(250, function () { whenFree(fn, n + 1); }); }
  function st() { var e = E(); if (!e.gb || typeof e.gb !== 'object') e.gb = { heat: 0, tab: {}, n: 0, sirens: 0 }; return e.gb; }
  GB.st = st;

  /* ---------------- 1. the crew: the draft's room table, Hustlers only, never more than 3 in a room ---------------- */
  /* bath side rooms: A genkan, B changing room, C bath hall, D steam corridor, E boiler room (Gōda, quiet) */
  var ROOMS = GB.ROOMS = {
    sento: { A: [90, 900, 780, 1340], B: [820, 900, 1580, 1340], C: [1620, 300, 2310, 1340], D: [820, 300, 1580, 820], E: [90, 300, 780, 820] },
    sentoU: { laundry: [90, 900, 1180, 1340], kitchen: [1220, 900, 2310, 1340], storeroom: [1220, 300, 2310, 820], stairwell: [90, 300, 1180, 820] },
    sentoK: { godaroom: [90, 900, 1180, 1340], trophy: [1220, 820, 2310, 1340], altar: [1220, 300, 2310, 820], deck: [90, 300, 1180, 820] } };
  var POSTS = GB.POSTS = {
    sento: [
      { id: 'c2_hustler', x: 560, y: 1150, fa: U_, pose: 'phone' },            /* genkan: on the bench */
      { id: 'c2_hustler', x: 950, y: 1080, fa: R_, pose: 'music' },            /* changing room: folding towels */
      { id: 'c2_hustler', x: 1440, y: 1110, fa: L_, pose: 'phone' },           /* changing room: the walker's stop */
      { id: 'c2_hustler', x: 1880, y: 1250, fa: U_, pose: 'smoke' },           /* bath hall: the pair */
      { id: 'c2_hustler', x: 2100, y: 760, fa: L_, pose: 'snack' },
      { id: 'c2_hustler', x: 1980, y: 650, fa: D_, pose: 'music' },            /* bath hall: on the tub edge */
      { id: 'c2_hustler', x: 1000, y: 720, fa: R_, pose: 'smoke' },            /* steam corridor: pacing stop */
      { id: 'c2_hustler', x: 1380, y: 450, fa: R_, pose: 'phone' } ],          /* steam corridor: at the staff door */
    sentoU: [
      { key: 'hcp_u_2', id: 'c2_hustler', x: 220, y: 1112, fa: U_, pose: 'smoke' },   /* laundry: the attendant */
      { key: 'nq_u_0', id: 'c2_hustler', x: 1450, y: 1150, fa: R_, pose: 'snack' },   /* staff kitchen: the pair */
      { key: 'nq_u_1', id: 'c2_hustler', x: 2170, y: 1030, fa: U_, pose: 'phone' },
      { key: 'hcp_u_4', id: 'c2_hustler', x: 2200, y: 640, fa: L_, pose: 'music' } ], /* storeroom: the clerk at the signing table */
    sentoK: [
      { key: 'nq_k_1', id: 'c2_doorman', x: 1760, y: 880, fa: D_, pose: 'smoke' },    /* trophy corridor: Kaneda's two */
      { key: 'nq_k_0', id: 'c2_hustler', x: 1400, y: 1150, fa: U_, pose: 'phone' },
      { key: 'hcp_k_2', id: 'c2_hustler', x: 820, y: 430, fa: U_, pose: 'smoke' } ] }; /* drying deck: the lookout on the rail */
  function roomOf(k, x, y) { var R = ROOMS[k] || {}; for (var n in R) { var r = R[n]; if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return n; } return '?'; }
  GB.roomOf = roomOf;
  GB.cap = function () { var o = {}; Object.keys(POSTS).forEach(function (k) { POSTS[k].forEach(function (p) { var n = k + ':' + roomOf(k, p.x, p.y); o[n] = (o[n] | 0) + 1; }); }); return o; };
  function crew() { var P = HPC.P; if (!P) return; Object.keys(POSTS).forEach(function (k) { P[k] = POSTS[k].map(function (p) { return Object.assign({}, p); }); });
    try { if (typeof C2LM === 'object' && C2LM.sento) C2LM.sento.guards = P.sento.map(function (p) { return [p.id, p.x, p.y, 0]; }); } catch (e) {} evb('crew'); }
  crew();

  /* ---------------- 2. sight: steam halves it, the Heat sharpens noticing ---------------- */
  var CL = [], CEL = [];
  var CLOUDS = { sento: [[1800, 460, 120, 26, 0], [2120, 980, 140, 32, 1.7], [1760, 1120, 110, 22, 3.1], [2050, 700, 90, 28, 4.2], [1050, 520, 160, 34, 0.6], [1380, 680, 120, 30, 2.4]] };
  function cloudAt(c, t) { return [c[0] + Math.sin(t / (c[3] * 1000 / (2 * PI)) + c[4]) * c[2] * 0.5, c[1] + Math.cos(t / (c[3] * 700 / (2 * PI)) + c[4]) * 40]; }
  function inSteam(x, y) { for (var i = 0; i < CL.length; i++) { var p = CL[i]; var dx = (x - p[0]) / 110, dy = (y - p[1]) / 72; if (dx * dx + dy * dy < 1) return true; } return false; }
  GB.inSteam = inSteam;
  HPC.rMul = function (f) { try { if (!inBath()) return 1; var r = W.ryo; if (r && (inSteam(r.x, r.y) || (f && f.s && inSteam(f.s.x, f.s.y)))) return 0.5; } catch (e) {} return 1; };
  var SPOT0 = HPC.V && HPC.V.spot;
  function heatSight() { if (!HPC.V) return; HPC.V.spot = inBath() && st().heat >= 1 ? SPOT0 * 0.8 : SPOT0; }

  /* ---------------- 3. HUD: Heat chip + PA strip (top right), exits ---------------- */
  function css() { if (document.getElementById('gbcss')) return; var s = document.createElement('style'); s.id = 'gbcss'; s.textContent = [
    '#gbHeat{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:420;pointer-events:none;display:none;align-items:center;gap:6px;font:800 12px/1 system-ui,sans-serif;color:#f4ead2;background:linear-gradient(#3a2a22,#1e1612);border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(230,170,120,.45);padding:6px 10px}',
    '#gbHeat.on{display:flex}#gbHeat b{letter-spacing:.08em}#gbHeat i{width:9px;height:9px;border-radius:50%;background:#4a3a32;box-shadow:inset 0 0 0 1.5px rgba(255,210,160,.35)}#gbHeat i.h{background:#ff7a3a;box-shadow:0 0 6px #ff7a3a}#gbHeat.s3{background:linear-gradient(#7a1f18,#3a0e0b)}',
    '#gbPA{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 98px);z-index:420;pointer-events:none;max-width:250px;display:none;font:700 11.5px/1.3 system-ui,sans-serif;color:#f4ead2;background:rgba(18,16,22,.86);border-radius:10px;box-shadow:inset 0 0 0 1.5px rgba(160,200,220,.4);padding:6px 9px 6px 26px}',
    '#gbPA.on{display:block}#gbPA.red{background:rgba(120,20,16,.9);box-shadow:inset 0 0 0 1.5px rgba(255,140,120,.6)}#gbPA:before{content:"\\1F4E2";position:absolute;left:7px;top:6px;font-size:12px}#gbPA em{font-style:normal;font-weight:900;letter-spacing:.08em;color:#9fd8ff;margin-right:5px}#gbPA.red em{color:#ffd0c0}',
    '.gbsteam{position:absolute;width:300px;height:180px;margin:-90px 0 0 -150px;pointer-events:none;z-index:3000;border-radius:50%;background:radial-gradient(closest-side,rgba(250,251,255,.9),rgba(232,236,246,.62) 45%,rgba(220,226,240,.25) 75%,rgba(220,226,240,0));filter:drop-shadow(0 6px 10px rgba(60,70,90,.18));will-change:transform}',
    '.gbexit{position:absolute;pointer-events:none;z-index:2900;transform:translate(-50%,-100%);white-space:nowrap;font:800 13px/1 system-ui,sans-serif;color:#2a1a10;background:#f2e2bc;border-radius:6px;padding:4px 7px;box-shadow:0 2px 0 #6a4a2a,0 3px 6px rgba(0,0,0,.4)}.gbexit.lk{background:#c9b48c;color:#5a3a22}',
    '.gbexit.lk:after{content:" \\1F512"}',
    '#gbSurge{position:fixed;inset:0;pointer-events:none;z-index:410;box-shadow:inset 0 0 70px rgba(255,140,60,.0);transition:box-shadow .25s}#gbSurge.on{box-shadow:inset 0 0 70px rgba(255,140,60,.38);animation:gbSh .11s linear 26}',
    '@keyframes gbSh{0%{transform:translate(0,0)}50%{transform:translate(1.5px,-1px)}100%{transform:translate(0,0)}}',
    '.gbrag{position:absolute;width:46px;height:30px;margin:0 0 0 -4px;pointer-events:none;z-index:2800;background:#d8262a;clip-path:polygon(0 0,100% 10%,85% 55%,100% 100%,10% 85%);transform-origin:0 0;animation:gbRag 1.4s ease-in-out 6 alternate}',
    '@keyframes gbRag{0%{transform:skewY(0)}100%{transform:skewY(8deg)}}',
    '@media (prefers-reduced-motion:reduce){#gbSurge.on{animation:none}.gbrag{animation:none}}'].join(''); document.head.appendChild(s); }
  function hud(id, cls) { var e = document.getElementById(id); if (!e) { css(); e = document.createElement('div'); e.id = id; var host = document.getElementById('wui') || document.body; host.appendChild(e); } if (cls != null) e.className = cls; return e; }
  function heatDraw() { var e = hud('gbHeat'), h = st().heat, show = inBath() && !W.dgFight; e.className = show ? ('on' + (h >= 3 ? ' s3' : '')) : ''; if (!show) return; var k = 'h' + h; if (e._k === k) return; e._k = k;
    e.innerHTML = '<b>HEAT</b>' + [0, 1, 2].map(function (i) { return '<i class="' + (i < h ? 'h' : '') + '"></i>'; }).join(''); }
  var PAT = 0;
  function pa(tag, txt, red) { var e = hud('gbPA'); e.className = 'on' + (red ? ' red' : ''); e.innerHTML = '<em>' + tag + '</em>' + esc0(txt); evb('pa:' + tag); try { sfx('blip', { gain: 0.35 }); } catch (e1) {} if (PAT) clearTimeout(PAT); PAT = later(red ? 5200 : 3800, function () { e.className = ''; }); }
  function esc0(t) { return String(t).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  GB.pa = pa;
  function heat(d, why) { var s = st(), h0 = s.heat; s.heat = Math.max(0, Math.min(3, s.heat + d)); GB.heat = s.heat; if (s.heat !== h0) { sv(); evb('heat:' + s.heat + ':' + why); } heatDraw(); heatSight(); if (s.heat >= 3) later(300, function () { whenFree(siren); }); }
  GB.heatAdd = heat;
  var EXITS = GB.EXITS = {
    sento: [[800, 1080, '\u25c2 Genkan \u00b7 Changing \u25b8'], [1600, 1080, '\u25c2 Changing \u00b7 Bath hall \u25b8'], [1600, 400, '\u25c2 Steam corridor \u00b7 Bath hall \u25b8'], [800, 400, '\u25c2 Boiler room', 'chute'], [440, 1330, '\u25be Lantern Alley'], [1500, 285, '\u25b4 Staff only']],
    sentoU: [[1200, 1080, '\u25c2 Laundry \u00b7 Kitchen \u25b8'], [1200, 400, '\u25c2 Stairwell \u00b7 Storeroom \u25b8', 'uKey'], [1760, 815, '\u25b4 Storeroom \u00b7 Kitchen \u25be'], [440, 1330, '\u25be Steam corridor'], [180, 295, '\u25b4 Upstairs', 'uKey']],
    sentoK: [[1200, 1080, '\u25c2 G\u014dda\u2019s room \u00b7 Trophy corridor \u25b8'], [1760, 815, '\u25b4 Family altar \u00b7 Trophy corridor \u25be', 'kGuard'], [1200, 400, '\u25c2 Drying deck \u00b7 Family altar \u25b8', 'kAltar'], [440, 1330, '\u25be Downstairs'], [200, 295, '\u25be Coal chute', 'deck']] };
  function locked(k) { var e = E(), w = e.nqW || {}, f = c2S().f; if (k === 'chute') return !(w.chute || e.seal_sento); if (k === 'uKey') return !w.uKey; if (k === 'kGuard') return !(f.nq_k_0 && f.nq_k_1); if (k === 'kAltar') return !w.kKey; if (k === 'deck') return !w.deck; return false; }
  var MY = [];
  function mine(el) { MY.push(el); return el; }
  function host() { return (typeof layer !== 'undefined' && layer && layer.parentNode) || document.getElementById('wimap'); }
  function exitsDraw() { var k = room(), L = EXITS[k], h = host(); if (!L || !h) return; L.forEach(function (x) { var d = mine(document.createElement('div')); d.className = 'gbexit' + (x[3] && locked(x[3]) ? ' lk' : ''); d.dataset.lk = x[3] || ''; d.textContent = x[2]; d.style.left = x[0] + 'px'; d.style.top = x[1] + 'px'; h.appendChild(d); }); }
  function exitsRefresh() { MY.forEach(function (d) { if (d.classList && d.classList.contains('gbexit') && d.dataset.lk) d.classList.toggle('lk', locked(d.dataset.lk)); }); }
  GB.exitsRefresh = exitsRefresh;

  /* ---------------- 4. the room: enter / leave ---------------- */
  var IN = null, T0 = 0, SURGE = { on: 0, next: 0, n: 0 }, NOI = {}, RAG = null;
  function enter(k) { leave(); IN = k; T0 = performance.now(); css(); var h = host();
    if (k === 'sento' && h) CLOUDS.sento.forEach(function (c) { var d = mine(document.createElement('div')); d.className = 'gbsteam'; h.appendChild(d); CEL.push({ d: d, c: c }); });
    exitsDraw(); if (k === 'sentoK' && E().nqW && E().nqW.rag) ragDraw();
    SURGE.next = T0 + 20000; SURGE.on = 0; heatDraw(); heatSight(); evb('enter:' + k);
    var s = st(); s.pa = s.pa || {};
    if (!s.pa[k]) { s.pa[k] = 1; sv(); later(1600, function () { if (IN !== k || /red/.test((document.getElementById('gbPA') || {}).className || '')) return; if (k === 'sento') pa('COUNTER', 'Closed to regulars. Staff only.'); else if (k === 'sentoU') pa('HALL', 'Mind the wet floor. Mind the boss.'); else pa('COUNTER', 'Uchi no mono janai. Not ours anymore.'); }); } }
  function leave() { MY.forEach(function (d) { if (d.parentNode) d.remove(); }); MY = []; CEL = []; CL = []; IN = null; tabDrop(); var s = document.getElementById('gbSurge'); if (s) s.className = ''; RAG = null; heatDraw(); heatSight(); }
  GB.leave = leave;
  function ragDraw() { var h = host(); if (!h || RAG) return; RAG = mine(document.createElement('div')); RAG.className = 'gbrag'; RAG.style.left = '560px'; RAG.style.top = '352px'; h.appendChild(RAG); }

  /* ---------------- 5. the tick (c2Frame, 10 Hz, bath maps only) ---------------- */
  var acc = 0, lt = 0, lx = null, ly = null;
  function tick() { var t = performance.now(), dt = lt ? Math.min(0.5, (t - lt) / 1000) : 0; lt = t; acc += dt; if (acc < 0.1) return; var step = acc; acc = 0;
    var k = inBath() ? room() : null; if (k !== IN) { if (k) enter(k); else leave(); } if (!IN) return;
    var r = W.ryo, fz = busy();
    /* steam clouds drift on the clock */
    if (CEL.length) { CL = CEL.map(function (o) { return cloudAt(o.c, t); }); if (!fz || true) CEL.forEach(function (o, i) { var p = CL[i], tx = 'translate3d(' + Math.round(p[0]) + 'px,' + Math.round(p[1]) + 'px,0)'; if (o.d._t !== tx) { o.d._t = tx; o.d.style.transform = tx; o.d.style.left = '0px'; o.d.style.top = '0px'; } }); }
    /* the pressure surge: every 20 s, 3 s of pipe-bang; every floor is quiet while it bangs */
    if (!fz) { if (!SURGE.on && t >= SURGE.next) { SURGE.on = 1; SURGE.end = t + 3000; SURGE.n++; GB.surges = (GB.surges | 0) + 1; var g = hud('gbSurge'); g.className = 'on'; try { sfx('door', { gain: 0.5 }); } catch (e) {} evb('surge:on');
        if (SURGE.n === 1 && !st().pa.boiler) { st().pa.boiler = 1; sv(); pa('BOILER', 'Pressure\u2019s holding. Don\u2019t ask how.'); } }
      else if (SURGE.on && t >= SURGE.end) { SURGE.on = 0; SURGE.next = t + 17000; var g2 = document.getElementById('gbSurge'); if (g2) g2.className = ''; evb('surge:off'); } }
    else if (SURGE.on) SURGE.end += step * 1000, SURGE.next += step * 1000; else SURGE.next += step * 1000;
    GB.surge = !!SURGE.on;
    /* wet tile is loud: moving on the bath-hall tiles near a man who can't see you turns him round (not during a surge, not hidden) */
    var mv = r && lx != null ? Math.hypot(r.x - lx, r.y - ly) / Math.max(step, 0.05) : 0; if (r) { lx = r.x; ly = r.y; }
    if (!fz && r && IN === 'sento' && !SURGE.on && !W.hid && mv > 40 && r.x > 1620 && r.y > 300) {
      (HPC.posts || []).forEach(function (f) { if (!f.s || f.skSpot || !f.skPost) return; var d = Math.hypot(r.x - f.s.x, r.y - f.s.y); if (d > 150 || (HPC.inCone && HPC.inCone(f))) { NOI[f.key] = Math.max(0, (NOI[f.key] || 0) - step); return; }
        NOI[f.key] = (NOI[f.key] || 0) + step; if (NOI[f.key] < 0.5) return; NOI[f.key] = 0; var a = Math.atan2(r.y - f.s.y, r.x - f.s.x); f.skLook = a; f.fa = f.face = a; if (f.skRot) f.skRot.left = Math.max(f.skRot.left, 1.6);
        try { bubbleOn(f.s, '?'); } catch (e) {} try { if (HPC.coneDraw) HPC.coneDraw(f); } catch (e) {} GB.noise = (GB.noise | 0) + 1; evb('noise:' + f.key); }); }
    tabTick(step, fz); ragTick();
    if (!fz) { heatDraw(); exitsRefresh(); } }
  var cf0 = c2Frame; c2Frame = function () { var r = cf0.apply(this, arguments); try { tick(); } catch (e) { if (!GB.terr) { GB.terr = 1; evb('err:tick:' + (e && e.message)); } } return r; };

  /* ---------------- 6. Heat from fights; the Siren; The Tab ---------------- */
  var da0 = dgAfter; dgAfter = function (win, stt) { var r = da0.apply(this, arguments);
    try { var c = stt && stt.ctx; if (c && inBath()) evb('after:' + (win ? 1 : 0) + ':' + Object.keys(c).filter(function (k) { return /amb|hpc|gb|dgk$/.test(k); }).join(','));
      if (c && c.gbTab) tabDone(win, c); else if (c && inBath()) { if (c.hpcPost && !c.amb) heat(1, 'front'); else if (win && c.amb) heat(-1, 'alleycat'); } } catch (e) { evb('err:after:' + (e && e.message)); }
    return r; };
  var REG = GB.REG = [
    { k: 'ueda', id: 'gs_ueda', nm: 'UEDA', name: 'Mrs. Ueda', shop: 'tofu shop', thanks: [['gs_ueda', 'My shop is still mine. Say it again, young man. Still mine.']] },
    { k: 'saito', id: 'gs_saito', twin: 1, nm: 'SAITO', name: 'the Saito twins', shop: 'bicycle shop', thanks: [['gs_saito', 'Both of us, still on the sign. Thanks.']] },
    { k: 'naka', id: 'gs_naka', nm: 'NAKAMURA', name: 'Mr. Nakamura', shop: 'print shop', thanks: [['gs_naka', 'Forty years of presses. I nearly signed them away for a bath.']] }];
  GB.lost = function (k) { return st().tab[k] === 'lost'; };
  GB.lostN = function () { var t = st().tab; return Object.keys(t).filter(function (k) { return t[k] === 'lost'; }).length; };
  function nextReg() { var t = st().tab; for (var i = 0; i < REG.length; i++) if (!t[REG[i].k]) return REG[i]; return null; }
  var PATH = { sento: [[1600, 1160], [1480, 1100], [820, 1160], [700, 1100]], sentoU: [[1700, 1100], [1200, 1160], [700, 1110], [440, 1300]], sentoK: [[1700, 1160], [1200, 1160], [1100, 1270], [440, 1290]] };
  var TAB = null;
  function siren() { var s = st(); if (s.heat < 3 || !inBath()) return; s.heat = 1; s.sirens = (s.sirens | 0) + 1; GB.heat = 1; sv(); heatDraw(); heatSight(); evb('siren:' + s.sirens);
    try { sfx('alarm'); } catch (e) {} var R = nextReg(); if (!R) { pa('COUNTER', 'Every account\u2019s closed. Nobody left to sign.', true); return; } tabStart(R); }
  GB.siren = function () { st().heat = 3; siren(); };
  function tabStart(R) { var k = room(), P = PATH[k]; if (!P || TAB) return; pa('COUNTER', R.nm + '. Your account\u2019s closed. Counter.', true);
    var mk = function (id, i) { var s = c2Npc(id, P[0][0], P[0][1], 0); s.el.classList.add('gbtab'); s.gbI = i; return s; };
    var ppl = [mk('c2_hustler', 0), mk(R.id, 1)]; if (R.twin) ppl.push(mk(R.id, 2)); ppl.push(mk('c2_hustler', 3));
    ppl.forEach(function (s, i) { s.gbD = -i * 46; });
    TAB = { R: R, k: k, P: P, ppl: ppl, d: 0, len: 0, go: 0, t: 0 }; for (var i = 1; i < P.length; i++) TAB.len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    evb('tab:start:' + R.k); later(900, function () { if (TAB && TAB.R === R && !TAB.go) say0([['aoi', 'They\u2019re walking ' + R.name + ' to the counter. Get between them, or she signs it away.'.replace(' she ', R.twin ? ' they ' : ' she ')]]); }); }
  function say0(L) { try { comment(L); } catch (e) {} } /* a bubble: never blocks the walk */
  function atD(P, d) { if (d <= 0) return [P[0][0], P[0][1], Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0])]; for (var i = 1; i < P.length; i++) { var L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= L) { var u = d / L; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u, Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; } d -= L; } var n = P.length - 1; return [P[n][0], P[n][1], 0]; }
  function tabTick(step, fz) { if (!TAB || TAB.go) return; if (fz) return; var r = W.ryo; TAB.d += step * 52;
    TAB.ppl.forEach(function (s) { var p = atD(TAB.P, TAB.d + s.gbD); s.x = p[0]; s.y = p[1]; try { waddle(s, 1, p[2]); } catch (e) {} place(s, 0); });
    if (r && TAB.ppl.some(function (s) { return s.gbD > -TAB.d && Math.hypot(s.x - r.x, s.y - r.y) < 70; })) { tabFight(); return; }
    if (TAB.d + TAB.ppl[TAB.ppl.length - 1].gbD >= TAB.len) tabLost(); }
  function tabFight() { var T = TAB; T.go = 1; evb('tab:fight:' + T.R.k); W.path = []; var men = T.ppl.filter(function (s) { return s.gbI === 0 || s.gbI === 3; }); men.forEach(function (s) { try { waddle(s, 0, Math.atan2(W.ryo.y - s.y, W.ryo.x - s.x)); } catch (e) {} });
    talk([['c2_hustler', 'Account\u2019s closed. Walk on, kid.'], ['ryo', 'Let ' + (T.R.twin ? 'them' : 'her') + ' go.']], function () {
      var keys = ['gb_tab_' + T.R.k + '_0', 'gb_tab_' + T.R.k + '_1'];
      fight(['c2_hustler', 'c2_hustler'], false, { dg: 'c2', dgk: keys[0], dgks: keys, dgm: W.inside && W.inside.id, gbTab: T.R.k, c2pos: men.map(function (s) { return ['c2_hustler', s.x, s.y]; }) }); }); }
  function tabDone(win, c) { var T = TAB; var R = REG.filter(function (q) { return q.k === c.gbTab; })[0]; if (!R) return; var s = st(); if (s.tab[R.k]) return;
    if (win) { s.tab[R.k] = 'saved'; sv(); evb('tab:saved:' + R.k); if (T) T.ppl.forEach(function (p) { if (p.gbI === 0 || p.gbI === 3) { if (p.el) p.el.remove(); p.gone = 1; } });
      whenFree(function () { talk(R.thanks.concat([['aoi', 'Out the back, through the laundry. Flip\u2019s Punks will walk you home.']]), function () { tabDrop(); }); }); }
    else { tabLost(1); } }
  function tabLost(fromFight) { var T = TAB, R = T ? T.R : null; if (!R) return; var s = st(); s.tab[R.k] = 'lost'; sv(); evb('tab:lost:' + R.k); tabDrop();
    pa('COUNTER', 'Signed. ' + R.name.replace(/^the /, '') + '\u2019s ' + R.shop + ' isn\u2019t ' + (R.twin ? 'theirs' : (R.k === 'ueda' ? 'hers' : 'his')) + ' anymore.', true);
    if (!fromFight) whenFree(function () { talk([['aoi', 'We were too slow. ' + R.name.charAt(0).toUpperCase() + R.name.slice(1) + ' signed.'], ['ryo', 'Then G\u014dda\u2019s got one more thing that isn\u2019t his.']]); }); }
  function tabDrop() { if (!TAB) return; TAB.ppl.forEach(function (p) { if (p.el && p.el.parentNode) p.el.remove(); p.gone = 1; }); TAB = null; }
  GB.tab = function () { return TAB ? { k: TAB.R.k, d: Math.round(TAB.d), len: Math.round(TAB.len), go: TAB.go, at: TAB.ppl.map(function (p) { return [Math.round(p.x), Math.round(p.y)]; }) } : null; };

  /* ---------------- 7. Flip's red rag on the drying deck (bond step 4): the deck look ties it; the chute opens after ---------------- */
  function ragTick() { var w = E().nqW || {}; if (IN !== 'sentoK' || !w.deck || w.rag || busy()) return; w.rag = 1; sv(); evb('rag');
    talk([['ryo', 'Flip\u2019s rag. Tied over the alley, where his boys can see it.'], ['aoi', 'When the medallion comes off, they\u2019ll know to walk in.'], ['aoi', 'Then we go down.']], function () { ragDraw(); exitsRefresh(); }); }

  evb('ready');
  } catch (e) { try { root.__GB_ERR = String(e && e.message); ev('world:gb:err:init:' + (e && e.message)); } catch (e1) {} }
})();
