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
    '.gbshut{position:absolute;width:58px;height:46px;margin:-46px 0 0 -29px;pointer-events:none;z-index:2;border:2px solid #2a2622;border-radius:3px;background:repeating-linear-gradient(#8d9096 0 5px,#6f7277 5px 7px);box-shadow:0 3px 0 rgba(0,0,0,.35)}.gbshut i{position:absolute;left:21px;top:8px;width:14px;height:26px;background:#f4ecd6;border:1px solid #8a2a1a;box-shadow:inset 0 0 0 2px #fff,inset 0 9px 0 -5px #c8281e}',
    '.c2seal.gbmed{background:none;animation:none}.c2seal.gbmed b{display:none}.c2seal.gbmed canvas{position:absolute;left:-10px;top:-10px;width:64px;height:64px}.c2seal.gbmed.broke{animation:gbTake .9s ease-out forwards}.c2seal.gbmed.broke::after{display:none}@keyframes gbTake{0%{transform:none;opacity:1}100%{transform:translateY(-26px) scale(.7);opacity:0}}#wimap.gbwhite{filter:brightness(1.18) saturate(.7);transition:filter 1.2s}',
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
  function leave() { if (HIR) { if (HIR.s.el && HIR.s.el.parentNode) HIR.s.el.remove(); HIR = null; } if (PIN) { PIN.men.forEach(function (q) { if (q.el && q.el.parentNode) q.el.remove(); }); } MY.forEach(function (d) { if (d.parentNode) d.remove(); }); MY = []; CEL = []; CL = []; IN = null; tabDrop(); var s = document.getElementById('gbSurge'); if (s) s.className = ''; RAG = null; heatDraw(); heatSight(); }
  GB.leave = leave;
  function ragDraw() { var h = host(); if (!h || RAG) return; RAG = mine(document.createElement('div')); RAG.className = 'gbrag'; RAG.style.left = '560px'; RAG.style.top = '352px'; h.appendChild(RAG); }

  /* ---------------- 5. the tick (c2Frame, 10 Hz, bath maps only) ---------------- */
  var acc = 0, lt = 0, lx = null, ly = null;
  function tick() { var t = performance.now(), dt = lt ? Math.min(0.5, (t - lt) / 1000) : 0; lt = t; acc += dt; if (acc < 0.1) return; var step = acc; acc = 0;
    var rm = room(); if (rm === 'sento') { benches(); medalDress(); } else if (BEN) benchOff(); if (rm === 'town') shutters(); else if (SH.length) shutOff();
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
    tabTick(step, fz); ragTick(); if (!GB.d2Wired && nailsRun()) d2Wire(); if (IN === 'sentoU') hirPop(); hirTick(fz);
    if (!fz) { heatDraw(); exitsRefresh(); } }
  var cf0 = c2Frame; c2Frame = function () { var r = cf0.apply(this, arguments); try { tick(); } catch (e) { if (!GB.terr) { GB.terr = 1; evb('err:tick:' + (e && e.message)); } } return r; };

  /* ---------------- 6. Heat from fights; the Siren; The Tab ---------------- */
  var da0 = dgAfter; dgAfter = function (win, stt) { var r = da0.apply(this, arguments);
    try { var c = stt && stt.ctx; if (c && inBath()) evb('after:' + (win ? 1 : 0) + ':' + Object.keys(c).filter(function (k) { return /amb|hpc|gb|dgk$/.test(k); }).join(','));
      if (c && c.gbPin != null) pinDone(win); else if (c && c.gbTab) tabDone(win, c); else if (c && inBath()) { if (c.hpcPost && !c.amb) heat(1, 'front'); else if (win && c.amb) heat(-1, 'alleycat'); } } catch (e) { evb('err:after:' + (e && e.message)); }
    return r; };
  var REG = GB.REG = [
    { k: 'ueda', id: 'gs_ueda', nm: 'UEDA', name: 'Mrs. Ueda', shop: 'sweet shop', thanks: [['gs_ueda', 'My shop is still mine. Say it again, young man. Still mine.']] },
    { k: 'saito', id: 'gs_saito', twin: 1, nm: 'SAITO', name: 'the Saito twins', shop: 'fish shop', thanks: [['gs_saito', 'Both of us, still on the sign. Thanks.']] },
    { k: 'naka', id: 'gs_naka', nm: 'NAKAMURA', name: 'Mr. Nakamura', shop: 'watch shop', thanks: [['gs_naka', 'Forty years of watches. I nearly signed them away for a bath.']] }];
  GB.lost = function (k) { return st().tab[k] === 'lost'; };
  GB.lostN = function () { var t = st().tab; return Object.keys(t).filter(function (k) { return t[k] === 'lost'; }).length; };
  function nextReg() { var t = st().tab; for (var i = 0; i < REG.length; i++) if (!t[REG[i].k]) return REG[i]; return null; }
  var PATH = { sento: [[1600, 1160], [1480, 1100], [820, 1160], [700, 1100]], sentoU: [[1700, 1100], [1200, 1160], [700, 1110], [440, 1300]], sentoK: [[1700, 1160], [1200, 1160], [1100, 1270], [440, 1290]] };
  var TAB = null;
  function siren() { var s = st(); if (s.heat < 3 || !inBath()) return; s.heat = 1; s.sirens = (s.sirens | 0) + 1; GB.heat = 1; sv(); heatDraw(); heatSight(); evb('siren:' + s.sirens);
    try { sfx('alarm'); } catch (e) {} pa('BOILER', s.sirens >= 2 ? 'Second whistle. Kaneda\u2019s men are on the stairs.' : 'Whistle\u2019s up. Every door, every man.', true);
    pincer(s.sirens >= 2, function () { var R = nextReg(); if (!R) { pa('COUNTER', 'Every account\u2019s closed. Nobody left to sign.', true); return; } if (s.cut) { pa('HALL', '\u2026The PA\u2019s dead. Nobody can read the names.', false); evb('tab:cut'); return; } tabStart(R); }); }
  /* ---- the pincer: 2 run in on the map, 1 more joins on round 2 (3 in the fight: Erik's cap). 2nd Siren: veterans, same bodies, more HP ---- */
  var PIN = null;
  /* Erik's cap: never more than 3 in a fight. FFF_HA can pad a 2-man group to 3 on the hardest setting; hold it at the group we pass. */
  function gbFight(ids, ctx) { var H = root.FFF_HA, k0 = H && H._keepPosts; if (H) H._keepPosts = 1; try { fight(ids, false, ctx); } finally { if (H) H._keepPosts = k0; } }
  function pincer(vet, then) { var k = room(), P = PATH[k], r = W.ryo; if (!P || !r || PIN) { then(); return; } var n = st().sirens | 0;
    var men = [0, 1].map(function (i) { var s = c2Npc('c2_hustler', P[0][0] + i * 30, P[0][1] + (i - 0.5) * 26, 0); s.el.classList.add('gbpin'); if (vet) s.el.style.filter = 'brightness(.8) contrast(1.15)'; return s; });
    PIN = { men: men, then: then, vet: vet, t: 0 }; evb('pincer:' + (vet ? 'vet' : 'hustlers'));
    var t0 = performance.now(); (function run() { if (!PIN) return; var u = Math.min(1, (performance.now() - t0) / 900); men.forEach(function (s, i) { var tx = r.x + (i - 0.5) * 56, ty = r.y + 52; s.x += (tx - s.x) * u * 0.35; s.y += (ty - s.y) * u * 0.35; try { waddle(s, 1, Math.atan2(r.y - s.y, r.x - s.x)); } catch (e) {} place(s, 0); }); if (u < 1) requestAnimationFrame(run); else go(); })();
    function go() { var keys = [0, 1].map(function (i) { return 'gb_pin_' + n + '_' + i; });
      talk([['c2_hustler', vet ? 'Kaneda\u2019s men don\u2019t buy the happi, kid. Doors are shut.' : 'Whistle\u2019s up! Doors are shut till you\u2019re down!']], function () {
        gbFight(['c2_hustler', 'c2_hustler'], { dg: 'c2', dgk: keys[0], dgks: keys, dgm: W.inside && W.inside.id, gbPin: n, gbHp: vet ? [22, 22] : [15, 15], gbJoinHp: vet ? 18 : 12,
          joinIn: { id: 'c2_hustler', round: 2, n: 1, nm: vet ? 'Veteran' : 'Hustler', line: 'The lights cut. One more comes in from behind.' }, c2pos: men.map(function (s) { return ['c2_hustler', s.x, s.y]; }) }); }); } }
  function pinDone(win) { var P0 = PIN; PIN = null; if (!P0) return; P0.men.forEach(function (s) { if (s.el && s.el.parentNode) s.el.remove(); s.gone = 1; }); evb('pincer:' + (win ? 'won' : 'lost'));
    if (win) whenFree(P0.then); else { var R = nextReg(); if (R && !st().cut) { st().tab[R.k] = 'lost'; sv(); evb('tab:lost:' + R.k); } } }
  /* HP: the pincer's table numbers (and the boss's power-ups) on top of FFF_HPC's curve */
  var U0 = root.FFF_UI; if (U0 && typeof U0.startMatch === 'function') { var sm0 = U0.startMatch; U0.startMatch = function (me, story) { var r = sm0.apply(this, arguments);
      try { var c = story && story.ctx, b = U0.ST && U0.ST.b; if (c && (c.gbPin != null || c.gbTab)) GB.lastB = b; if (c && b && b.grp) { if (c.gbHp) b.grp.forEach(function (q, i) { if (c.gbHp[i]) { q.max = c.gbHp[i]; q.hp = c.gbHp[i]; } });
          if (c.gbJoinHp && b.joinIn) b.joinIn.hp = c.gbJoinHp; if (c.gbHp || c.gbJoinHp) { evb('hp:' + b.grp.map(function (q) { return q.hp; }).join('/') + (b.joinIn ? '+' + (b.joinIn.n || 1) + 'x' + b.joinIn.hp : '')); try { U0.render(false); } catch (e1) {} } } } catch (e) { evb('err:hp:' + (e && e.message)); }
      return r; }; }
  GB.siren = function () { st().heat = 3; siren(); };
  function tabStart(R) { var k = room(), P = PATH[k]; if (!P) return; if (TAB) { evb('tab:busy'); return; } pa('COUNTER', R.nm + '. Your account\u2019s closed. Counter.', true);
    var mk = function (id, i) { var s = folkSize(c2Npc(id, P[0][0], P[0][1], 0)); s.el.classList.add('gbtab'); s.gbI = i; return s; };
    var ppl = [mk('c2_hustler', 0), mk(R.id, 1)]; if (R.twin) ppl.push(mk(R.id, 2)); ppl.push(mk('c2_hustler', 3));
    ppl.forEach(function (s, i) { s.gbD = -i * 46; });
    TAB = { R: R, k: k, P: P, ppl: ppl, d: 0, len: 0, go: 0, t: 0 }; for (var i = 1; i < P.length; i++) TAB.len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    evb('tab:start:' + R.k); later(900, function () { if (TAB && TAB.R === R && !TAB.go) say0([['aoi', 'They\u2019re walking ' + R.name + ' to the counter. Get between them, or she signs it away.'.replace(' she ', R.twin ? ' they ' : ' she ')]]); }); }
  /* the folk sheets draw the figure inside a roomy cell: size them up to stand as tall as the crew (owners do the same on the streets) */
  function folkSize(sp) { try { if (!/^gs_/.test(sp.el.dataset.who || '')) return sp; var k = 1.42; sp.k = k; sp.el.style.width = (SPW * k) + 'px'; sp.el.style.height = (SPH * k) + 'px'; place(sp, 0); } catch (e) {} return sp; }
  GB.folkSize = folkSize;
  /* folk walk with their own 8-frame walk sheet (cel loop by facing row: down, left, right, up) */
  function rowOf(a) { var c = Math.cos(a), n = Math.sin(a); return Math.abs(c) >= Math.abs(n) * 0.9 ? (c < 0 ? 1 : 2) : (n > 0 ? 0 : 3); }
  function folkWalk(sp, moving, a) { var id = sp.el && sp.el.dataset.who; if (!/^gs_/.test(id || '')) { try { waddle(sp, moving ? 1 : 0, a); } catch (e) {} return; }
    var k = moving ? id + '_gbw' : id + '_skI'; if (!IMG[k]) { IMG[k] = wUrl(id + (moving ? '_walk' : '_idle')); SHC[k] = moving ? 8 : 4; try { SHR[k] = 4; } catch (e) {} }
    var row = rowOf(a); if (!sp.loop || sp.loop.sh !== k || sp.loop.row !== row) try { celLoop(sp, k, row, { ms: moving ? 120 : 330, restart: 1 }); } catch (e) {} place(sp, 0); }
  GB.folkWalk = folkWalk;
  function say0(L) { try { comment(L); } catch (e) {} } /* a bubble: never blocks the walk */
  function atD(P, d) { if (d <= 0) return [P[0][0], P[0][1], Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0])]; for (var i = 1; i < P.length; i++) { var L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= L) { var u = d / L; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u, Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; } d -= L; } var n = P.length - 1; return [P[n][0], P[n][1], 0]; }
  function tabTick(step, fz) { if (!TAB || TAB.go) return; if (fz) return; var r = W.ryo; TAB.d += step * 52;
    TAB.ppl.forEach(function (s) { var p = atD(TAB.P, TAB.d + s.gbD); s.x = p[0]; s.y = p[1]; folkWalk(s, 1, p[2]); place(s, 0); });
    if (r && TAB.ppl.some(function (s) { return s.gbD > -TAB.d && Math.hypot(s.x - r.x, s.y - r.y) < 70; })) { tabFight(); return; }
    if (TAB.d + TAB.ppl[TAB.ppl.length - 1].gbD >= TAB.len) tabLost(); }
  function tabFight() { var T = TAB; T.go = 1; evb('tab:fight:' + T.R.k); W.path = []; var men = T.ppl.filter(function (s) { return s.gbI === 0 || s.gbI === 3; }); men.forEach(function (s) { try { waddle(s, 0, Math.atan2(W.ryo.y - s.y, W.ryo.x - s.x)); } catch (e) {} });
    talk([['c2_hustler', 'Account\u2019s closed. Walk on, kid.'], ['ryo', 'Let ' + (T.R.twin ? 'them' : 'her') + ' go.']], function () {
      var keys = ['gb_tab_' + T.R.k + '_0', 'gb_tab_' + T.R.k + '_1'];
      gbFight(['c2_hustler', 'c2_hustler'], { dg: 'c2', dgk: keys[0], dgks: keys, dgm: W.inside && W.inside.id, gbTab: T.R.k, c2pos: men.map(function (s) { return ['c2_hustler', s.x, s.y]; }) }); }); }
  function tabDone(win, c) { var R = REG.filter(function (q) { return q.k === c.gbTab; })[0]; if (!R) return; var s = st(); if (s.tab[R.k]) { evb('tab:dup:' + R.k); return; }
    if (win) { s.tab[R.k] = 'saved'; sv(); evb('tab:saved:' + R.k); var T = TAB; TAB = null; /* the escort is over now: the next Siren can start the next one at once */
      var ppl = T ? T.ppl : []; ppl.forEach(function (p) { if (p.gbI === 0 || p.gbI === 3) { if (p.el) p.el.remove(); p.gone = 1; } });
      var folk = ppl.filter(function (p) { return !p.gone; });
      whenFree(function () { evb('tab:thanks:' + R.k); talk(R.thanks.concat([['aoi', 'Out the back, through the laundry. Flip\u2019s Punks will walk you home.']]), function () {
        folk.forEach(function (p) { if (!p.el) return; p.el.style.transition = 'opacity .6s'; p.el.style.opacity = '0'; later(650, function () { if (p.el && p.el.parentNode) p.el.remove(); p.gone = 1; }); }); }); }); }
    else { tabLost(1); } }
  function tabLost(fromFight) { var T = TAB, R = T ? T.R : null; if (!R) return; var s = st(); s.tab[R.k] = 'lost'; sv(); evb('tab:lost:' + R.k); tabDrop();
    pa('COUNTER', 'Signed. ' + R.name.replace(/^the /, '') + '\u2019s ' + R.shop + ' isn\u2019t ' + (R.twin ? 'theirs' : (R.k === 'ueda' ? 'hers' : 'his')) + ' anymore.', true);
    if (!fromFight) whenFree(function () { talk([['aoi', 'We were too slow. ' + R.name.charAt(0).toUpperCase() + R.name.slice(1) + ' signed.'], ['ryo', 'Then G\u014dda\u2019s got one more thing that isn\u2019t his.']]); }); }
  function tabDrop() { if (!TAB) return; TAB.ppl.forEach(function (p) { if (p.el && p.el.parentNode) p.el.remove(); p.gone = 1; }); TAB = null; }
  GB.tab = function () { return TAB ? { k: TAB.R.k, d: Math.round(TAB.d), len: Math.round(TAB.len), go: TAB.go, at: TAB.ppl.map(function (p) { return [Math.round(p.x), Math.round(p.y)]; }) } : null; };

  /* ---------------- 7. Flip's red rag on the drying deck (bond step 4): the deck look ties it; the chute opens after ---------------- */

  /* ---------------- 8. spots: heal spots (receipts), Hirata, the PA panel ---------------- */
  function D(k) { try { return INT[C2R[k]]; } catch (e) { return null; } }
  var SPOTS = { sento: [{ id: 'gb_milk', r: [1420, 930, 1500, 1010], at: [1460, 1060], face: 0, lab: 'Milk fridge' }],
    sentoU: [{ id: 'gb_miso', r: [1240, 930, 1600, 1010], at: [1420, 1060], face: 0, lab: 'Miso pot' }, { id: 'gb_hirata', r: [1920, 700, 2000, 790], at: [1960, 830], face: 0, lab: 'Talk' }],
    sentoK: [{ id: 'gb_pa', r: [1500, 930, 1680, 1010], at: [1590, 1060], face: 0, lab: 'PA panel' }] };
  Object.keys(SPOTS).forEach(function (k) { var d = D(k); if (!d || !d.spots) return; SPOTS[k].forEach(function (p) { if (!d.spots.some(function (q) { return q.id === p.id; })) d.spots.push(p); }); });
  function spotOk(a) { var s = st(); if (!nailsRun() || E().seal_sento) return false; if (a === 'gb_hirata') return !s.hir; if (a === 'gb_pa') return !s.cut; return true; }
  if (typeof c2Tags === 'function') { var tg0 = c2Tags; c2Tags = function () { var out = tg0.apply(this, arguments); try { if (out) out = out.filter(function (t) { var m = t && t.key && /:(gb_[a-z]+)$/.exec(t.key); return !m || spotOk(m[1]); }); } catch (e) {} return out; }; }
  if (typeof c2ActC === 'function') { var ac0 = c2ActC; c2ActC = function (k, a) { try { if (/^gb_/.test(a || '') && nailsRun()) { act(a); return true; } } catch (e) { evb('err:act:' + (e && e.message)); } return ac0.apply(this, arguments); }; }
  function act(a) { evb('act:' + a); if (!spotOk(a)) return; if (a === 'gb_milk' || a === 'gb_miso') return heal(a); if (a === 'gb_hirata') return hirTalk(); if (a === 'gb_pa') return cutSale(); }
  /* receipts (draft B1 "Bells"): healing writes a receipt on the PA; 3 receipts and the Tab starts early */
  function heal(a) { var s = st(); if (SAVE.hp >= MAXHP) { say0([['aoi', a === 'gb_milk' ? 'You\u2019re fine. Every bottle we open goes on somebody\u2019s tab.' : 'Save it. Tome\u2019s pot writes a receipt too.']]); return; }
    var h0 = SAVE.hp; SAVE.hp = Math.min(MAXHP, SAVE.hp + 10); try { hud(); } catch (e) {} try { if (typeof vitFlo === 'function') vitFlo('hp', SAVE.hp - h0); } catch (e) {} try { AU.play('pl_heal'); } catch (e) {}
    s.rc = (s.rc | 0) + 1; sv(); evb('receipt:' + s.rc); pa('COUNTER', (a === 'gb_milk' ? 'One coffee milk' : 'One bowl of miso') + '. On the tab. Receipt ' + s.rc + ' of 3.', s.rc >= 3);
    if (s.rc >= 3) { s.rc = 0; sv(); var R = nextReg(); if (R && !s.cut) later(1400, function () { whenFree(function () { evb('receipt:tab'); tabStart(R); }); }); } }
  /* Hirata (bond step 2): drop the clerk, then walk him out through the laundry. A cone touching him = Heat +1. */
  var HIR = null;
  function hirPop() { if (HIR && !(HIR.s.el && HIR.s.el.isConnected)) HIR = null; if (HIR || IN !== 'sentoU' || st().hir) return; var h = folkSize(c2Npc('gs_hirata', 1960, 745, -PI / 2)); h.el.classList.add('gbhir'); h.nqSit = 0;
    try { if (IMG.gs_hirata_sit && typeof celLoop === 'function') { celLoop(h, 'gs_hirata_sit', 3, { ms: 600 }); h.gbSit = 1; } } catch (e) {} HIR = { s: h, fol: 0, trail: [], seenT: 0 }; }
  function clerkUp() { return !c2S().f.hcp_u_4; }
  function hirTalk() { if (!HIR) return; if (clerkUp()) { talk([['gs_hirata', 'Not with him watching. He\u2019s got my pen and my shop on that table.']]); return; }
    if (HIR.fol) { say0([['gs_hirata', 'I\u2019m right behind you.']]); return; }
    talk([['gs_hirata', 'They had me signing my keys away. Forty years of locks. My father\u2019s bench.'], ['ryo', 'Stay behind me. Through the laundry, out the back.'], ['aoi', 'Keep out of their eyes. If one of them sees him, the whole house hears it.'], ['gs_hirata', 'I cut keys for this house when he was a boy. I know the floor.']], function () {
      HIR.fol = 1; try { if (typeof celLoopOff === 'function') celLoopOff(HIR.s); } catch (e) {} HIR.s.gbSit = 0; evb('hirata:follow'); }); }
  function hirTick(fz) { if (!HIR || fz) return; var r = W.ryo, h = HIR.s; if (!r || !HIR.fol) return;
    HIR.trail.push([r.x, r.y]); if (HIR.trail.length > 60) HIR.trail.shift(); var tg = HIR.trail[Math.max(0, HIR.trail.length - 9)], d = Math.hypot(tg[0] - h.x, tg[1] - h.y);
    if (d > 4) { var sp = Math.min(d, 26), a = Math.atan2(tg[1] - h.y, tg[0] - h.x); h.x += (tg[0] - h.x) / d * sp; h.y += (tg[1] - h.y) / d * sp; HIR.a = a; folkWalk(h, 1, a); } else folkWalk(h, 0, HIR.a == null ? D_ : HIR.a);
    var t = performance.now(); if (t > HIR.seenT) (HPC.posts || []).forEach(function (f) { if (!f.s || !f.s.el || !f.s.el.isConnected || f.skSpot || t < HIR.seenT) return; var sg = HPC.sight ? HPC.sight(f) : { a: 0.8, r: 150 }, dx = h.x - f.s.x, dy = h.y - f.s.y, dd = Math.hypot(dx, dy);
      var da = Math.atan2(dy, dx) - f.skLook; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI; if (dd < sg.r && Math.abs(da) <= sg.a) { HIR.seenT = t + 4000; try { bubbleOn(f.s, '!'); } catch (e) {} evb('hirata:seen:' + f.key); heat(1, 'hirata'); say0([['aoi', 'He saw Hirata! Move!']]); } });
    if (r.x < 560 && r.y > 1230 && Math.hypot(h.x - r.x, h.y - r.y) < 120) hirFree(); }
  function hirFree() { var H = HIR; H.fol = 0; st().hir = 'freed'; sv(); evb('hirata:freed');
    talk([['aoi', 'Flip\u2019s Punks are at the back door. They\u2019ll walk him home.'], ['gs_hirata', 'My shop opens tomorrow. Tell nobody upstairs.'], ['ryo', 'Upstairs is about to have bigger problems.']], function () { if (H.s.el) { H.s.el.style.transition = 'opacity .6s'; H.s.el.style.opacity = '0'; } later(650, function () { if (H.s.el && H.s.el.parentNode) H.s.el.remove(); }); if (HIR === H) HIR = null; }); }
  GB.hir = function () { return HIR ? { fol: HIR.fol, x: Math.round(HIR.s.x), y: Math.round(HIR.s.y) } : null; };
  /* the PA panel (bond step 3): Kaneda's two down, pull the cable on tonight's sale call. No more names get read. */
  function cutSale() { var f = c2S().f; if (!(f.nq_k_0 && f.nq_k_1)) { say0([['aoi', 'Not with Kaneda\u2019s two standing on it.']]); return; }
    talk([['', '<p class="dim">A gray steel box on the wall, a microphone on a hook. A sheet of names taped beside it, three of them ticked for tonight.</p>'], ['ryo', 'Tonight\u2019s sale.'], ['aoi', 'Pull it.']], function () { var s = st(); s.cut = 1; sv(); evb('cut'); try { sfx('hit'); } catch (e) {} pa('HALL', '\u2026Who cut the sale?', true); }); }

  /* ---------------- 9. the held bath: the regulars nobody signed over sit on the benches ---------------- */
  var BEN = null;
  function benches() { if (BEN && BEN.some(function (b) { return !(b.el && b.el.isConnected); })) benchOff(); if (BEN || room() !== 'sento' || !nailsRun() || !E().seal_sento) return; BEN = []; var t = st().tab, xs = [1040, 1110, 1180, 1250], i = 0;
    REG.forEach(function (R) { if (t[R.k] === 'lost') return; for (var j = 0; j < (R.twin ? 2 : 1); j++) { var x = xs[i++] || 1250, b = folkSize(c2Npc(R.id, x, 1210, D_)); try { if (IMG[R.id + '_sit']) celLoop(b, R.id + '_sit', 0, { ms: 600 }); } catch (e) {} b.el.style.pointerEvents = 'none'; BEN.push(b); } });
    evb('benches:' + BEN.length); }
  function benchOff() { if (BEN) BEN.forEach(function (b) { if (b.el && b.el.parentNode) b.el.remove(); }); BEN = null; }
  GB.benchN = function () { return BEN ? BEN.length : 0; };

  /* ---------------- 10. Gōda's streets: a lost regular's shop stays shuttered for good (an ofuda on the shutter) ---------------- */
  /* [left, top, width, height] in town px: the full shopfront opening. Ueda: the shop left of the kissa; Saito: the shop right of the tree; Nakamura: the right bay of the coin-laundry front (no other free shopfront on Gōda's side of town) */
  var SHUT = { ueda: [1962, 2530, 124, 72], saito: [2300, 2530, 92, 72], naka: [1482, 2528, 128, 72] }, SH = [];
  function shutters() { if (SH.length && !SH[0].isConnected) SH = []; if (SH.length || room() !== 'town' || !nailsRun()) return; var h = (W.ryo && W.ryo.el && W.ryo.el.parentNode) || host(); /* the sprite layer: same px space as Ryo */ if (!h) return; var t = st().tab;
    REG.forEach(function (R) { if (t[R.k] !== 'lost' || !SHUT[R.k]) return; var q = SHUT[R.k], d = document.createElement('div'); d.className = 'gbshut'; d.dataset.k = R.k;
      /* a rolled-down metal shutter over the whole opening: housing box on top, slats, bottom rail, an ofuda on the middle. Inline styles: a town #wimap rule overrides class sizing */
      d.style.cssText = 'position:absolute;display:block;left:0;top:0;margin:0;width:' + q[2] + 'px;height:' + q[3] + 'px;z-index:' + (q[1] + q[3]) + ';opacity:1;filter:none;pointer-events:none;box-sizing:border-box;' +
        'border:2px solid #23201d;border-top:9px solid #4a4d52;border-bottom:5px solid #2e3034;border-radius:2px;' +
        'background:repeating-linear-gradient(180deg,#b9bcc1 0 4px,#9a9ea4 4px 7px,#6d7177 7px 8px);box-shadow:0 0 0 1px rgba(0,0,0,.45),0 4px 0 rgba(0,0,0,.35),inset 0 0 6px rgba(0,0,0,.25)';
      d.style.setProperty('transform', 'translate3d(' + q[0] + 'px,' + q[1] + 'px,0)', 'important'); /* same px space and method as Ryo's sprite */
      d.innerHTML = '<i style="position:absolute;left:50%;top:5px;width:16px;height:' + Math.round(q[3] * 0.62) + 'px;margin-left:-8px;background:#f4ecd6;border:1px solid #8a2a1a;box-shadow:inset 0 0 0 2px #fff,inset 0 9px 0 -5px #c8281e;display:block"></i>' +
        '<b style="position:absolute;left:6px;right:6px;bottom:3px;height:3px;background:#2a2c30;border-radius:1px;display:block"></b>';
      h.appendChild(d); SH.push(d); });
    if (SH.length) evb('shutters:' + SH.length); }
  function shutOff() { SH.forEach(function (d) { if (d.parentNode) d.remove(); }); SH = []; }
  GB.SHUT = SHUT;
  GB.shutN = function () { return SH.filter(function (d) { return d.isConnected; }).length; };

  function ragTick() { var w = E().nqW || {}; if (IN !== 'sentoK' || !w.deck || w.rag || busy()) return; w.rag = 1; sv(); evb('rag');
    talk([['ryo', 'Flip\u2019s rag. Tied over the alley, where his boys can see it.'], ['aoi', 'When the medallion comes off, they\u2019ll know to walk in.'], ['aoi', 'Then we go down.']], function () { ragDraw(); exitsRefresh(); }); }


  /* ================= slice 3: Gōda's fight and his medallion ================= */
  /* the bath's state sets the boiler-room fight (draft section 5, Erik's cap of 3 per fight): Normal = Gōda + the boiler Hustler on round 3;
   * Alerted (1 Siren or 1 signed over) = Gōda + 1 Hustler + 1 joining on round 2; Lockdown (2+) = Gōda + 2 veterans joining on round 2. +5 HP per regular signed over. */
  function tier() { var s = st(), n = (s.sirens | 0) + GB.lostN(); return n >= 2 ? 'lockdown' : n >= 1 ? 'alerted' : 'normal'; }
  GB.tier = tier;
  GB.bossHp = function (base) { return base + 5 * GB.lostN(); };
  var fg0 = fight; fight = function (grp, boss, ctx) { try { if (ctx && ctx.c2lm === 'sento' && nailsRun() && !ctx.gbBoss) { var t = tier(); ctx.gbBoss = t; grp = (grp || []).slice(0, 1);
        if (t === 'normal') ctx.joinIn = { id: 'c2_hustler', round: 3, n: 1, nm: 'Boiler Hustler', line: 'The Hustler at the boiler steps in on round 3.' };
        else if (t === 'alerted') { grp.push('c2_hustler'); ctx.joinIn = { id: 'c2_hustler', round: 2, n: 1, nm: 'Hustler', line: 'You pulled his whistle. One more comes down the chute.' }; }
        else { ctx.joinIn = { id: 'c2_hustler', round: 2, n: 2, nm: 'Veteran', line: 'Lockdown. Two of Kaneda\u2019s veterans step out of the steam.' }; ctx.gbJoinHp = 18; ctx.foeOpen = 1; }
        evb('boss:' + t + ':' + grp.length + '+' + ctx.joinIn.n); var H = root.FFF_HA, k0 = H && H._keepPosts; if (H) H._keepPosts = 1; try { return fg0.call(this, grp, boss, ctx); } finally { if (H) H._keepPosts = k0; } } } catch (e) { evb('err:boss:' + (e && e.message)); }
    return fg0.apply(this, arguments); };
  if (U0 && typeof U0.startMatch === 'function') { var sm1 = U0.startMatch; U0.startMatch = function (me, story) { var r = sm1.apply(this, arguments);
      try { var c = story && story.ctx, b = U0.ST && U0.ST.b; if (c && c.gbBoss && b && b.grp && b.grp[0]) { var g = b.grp[0], add = 5 * GB.lostN(); if (add) { g.max += add; g.hp += add; }
          var dk = (c.gbBoss !== 'normal') ? deckAdd(g) : 0; GB.lastBoss = { dk: dk, fo: c.foeOpen ? 1 : 0, tier: c.gbBoss, hp: g.max, n: b.grp.length, jn: b.joinIn ? (b.joinIn.n || 1) : 0, jr: b.joinIn ? b.joinIn.round : 0, jh: b.joinIn ? b.joinIn.hp : 0 }; evb('boss:hp:' + g.max + ':+' + add); try { U0.render(false); } catch (e1) {} } } catch (e) { evb('err:bosshp:' + (e && e.message)); }
      return r; }; }
  function deckAdd(g) { var all = (g.deck || []).concat(g.hand || []), bk = all.filter(function (c) { return c && c.id === 's_bucket'; })[0], sm = all.filter(function (c) { return c && c.id === 's_steam'; })[0], n = 0;
    var cp = function (c, o) { var d = Object.assign({}, c, o || {}); d.u = (root.__g38U = (root.__g38U || 9000000) + 1); return d; };
    if (!g.deck) g.deck = []; var put = function (d) { g.deck.splice(Math.floor(Math.random() * (g.deck.length + 1)), 0, d); n++; };
    if (bk) { put(cp(bk)); put(cp(bk)); } if (sm) put(cp(sm, { n: 'Stoke the Boiler', v: 7, fl: 'He opens the firebox. The steam thickens around him.' }));
    evb('boss:deck:+' + n); return n; }
  /* his lines: evil by choice, no excuse accepted, no friendly ending (Erik: all main bosses are simply bad) */
  function godaIn() { var t = tier(), lost = REG.filter(function (R) { return GB.lost(R.k); })[0];
    var L = [['mb2_sento', '{slow}Coal chute.{/slow}{p} Nobody\u2019s come down that since my father.'], ['mb2_sento', 'You read my mail. Then you know I signed it myself.']];
    if (t !== 'normal' && (st().sirens | 0)) L.push(['mb2_sento', 'You pulled my whistle. I heard.']);
    if (lost) L.push(['mb2_sento', (lost.k === 'saito' ? 'The Saitos\u2019 shop is mine now. Say it, boys.' : lost.k === 'naka' ? 'Nakamura\u2019s shop is mine now. Say it, Nakamura.' : 'Ueda\u2019s shop is mine now. Say it, Ueda.')]);
    return L.concat([['ryo', 'The letters. The loan. The man in the hat.'], ['mb2_sento', 'He said the water would never go cold. I said yes before he finished.'], ['aoi', 'Nobody forced you.'],
      ['mb2_sento', 'Nobody had to.{p} An \u014dzeki doesn\u2019t step out of the ring. {slow}Come.{/slow}', { cam: 'bars+push', z: 1.6, ms: 2400 }]]); }
  function godaOut() { return [['mb2_sento', '\u2026{p=600}{slow}Thirty years since anyone put me on the clay.{/slow}', { cam: 'bars+pull', z: 1.35, ms: 3600 }],
      ['', '<p class="dim">The last hit knocks the spirit out of him. Smoke lifts off his shoulders and thins to nothing. He doesn\u2019t get up.</p>'],
      ['ryo', 'The medallion. On the boiler door.'], ['aoi', 'Pry it off before he wakes.']]; }
  GB.godaIn = godaIn; GB.godaOut = godaOut;
  if (typeof c2BossOut === 'function') { var bo2 = c2BossOut; c2BossOut = function (k) { if (k === 'sento' && nailsRun()) { try { var e = E(); e.ckNamed = 1; e.nq = e.nq && typeof e.nq === 'object' ? e.nq : {}; e.nq.named = 1; sv(); } catch (x) {} evb('boss:out:nofate'); return godaOut(); } return bo2.apply(this, arguments); }; }
  /* the bond pick (M1 slot c2_goda), after the medallion: what to tell the regulars. No fate choice for Gōda. */
  var GQ = { q: '<b>Aoi asks</b><p>The regulars are waiting on their buckets outside. Their shops aren\u2019t theirs anymore. What do we tell them?</p>',
    o: { fierce: ['The bath is Flip\u2019s now. Touch their tab, answer to us', 'Fierce'], strategic: ['Get them out of the alley before the Punks move in', 'Strategic'], balanced: ['Sit them down in the warm', 'Compassionate'] } };
  var GT = { fierce: [['ryo', 'Tell them the bath is Flip\u2019s now, and anyone touching their tab answers to us.'], ['aoi', 'Loud enough that the Hustlers hear it too.']],
    strategic: [['ryo', 'Get them out of the alley before the Punks move in, so nobody counts them tonight.'], ['aoi', 'Back way. Through the laundry.']],
    balanced: [['ryo', 'Sit them down in the warm. They\u2019ve waited long enough.'], ['aoi', 'I\u2019ll get the buckets.']] };
  function pick(done) { var e = E(); try { if (typeof BOND_Q === 'object') BOND_Q.c2_goda = GQ; if (typeof BOND_TXT === 'object' && BOND_TXT.c2_goda) BOND_TXT.c2_goda._gb = 1; } catch (x) {}
    if (typeof bondAsk !== 'function') { done(); return; }
    bondAsk('c2_goda', function (rows) { var out = [], i; rows = rows || []; for (i = 0; i < rows.length; i++) { if (rows[i] && rows[i][0] === '@fn') break; }  /* the old c2_goda reactions talk to Gōda; on this run only the new lines play */
      var ans = 'balanced'; try { ans = ((STORY.bond(SAVE) || {}).picks || {}).c2_goda || 'balanced'; } catch (x) {}
      delete e.godaFate; delete e.godaSoak; delete e.ckTip; sv(); evb('pick:' + ans); talk(out.concat(GT[ans] || GT.balanced), done); }); }
  GB.pick = pick;
  /* the boss-intro Skip (.iskip) sits over the Menu button (both top right). Tapping Skip twice, or a tap right as the intro ends, fell through to Menu
   * and opened it on top of the next line. Swallow Menu taps for 600ms after any Skip tap or while a Skip is still showing. */
  (function () { var tSk = 0; var on = function (e) { try { var t = e.target; if (t && t.closest && t.closest('.iskip')) { tSk = Date.now(); return; }
        if (t && t.closest && t.closest('#wMenu') && (Date.now() - tSk < 600 || document.querySelector('.iskip:not([hidden])') && document.querySelector('.iskip').offsetParent)) { e.stopPropagation(); e.preventDefault(); evb('menu:swallowed'); } } catch (x) {} };
    ['pointerdown', 'pointerup', 'click', 'touchend'].forEach(function (k) { document.addEventListener(k, on, true); }); })();
  (function () { if (typeof C2SC !== 'object') return; ['lm_sento', 'lm_sento_out'].forEach(function (key) { var d = Object.getOwnPropertyDescriptor(C2SC, key), g0 = d && d.get, v0 = d && !d.get ? d.value : null;
      try { Object.defineProperty(C2SC, key, { configurable: true, get: function () { if (nailsRun()) return key === 'lm_sento' ? godaIn() : godaOut(); return g0 ? g0.call(C2SC) : v0; }, set: function (v) { if (d && d.set) d.set.call(C2SC, v); else v0 = v; } }); } catch (e) { evb('err:lines:' + key); } }); })();
  /* the medallion on the boiler door: Gouki's disc (night-shift NS.paintMedal, d11b91d): coin-sized black body warm like a coal, thin carved rings,
   * ten carved marks with one cut backwards, a faint glow at the edge tinted for Gōda (teal, not purple). Same 44px ring / 28px body as the .c2seal. */
  var GODA_RGB = [90, 200, 210], MED_D = 14;
  function paintMedal(g, cx, cy, sc, rgb, back) { var r = MED_D / 2 * sc, lw = function (v) { return Math.max(0.5, v * sc); }, i;
    /* a soft glow in the boss tint you can actually see: wide, smooth, brightest just outside the edge */
    var gl = g.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 2.15); gl.addColorStop(0, 'rgba(' + rgb + ',.62)'); gl.addColorStop(0.35, 'rgba(' + rgb + ',.28)'); gl.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, r * 2.15, 0, Math.PI * 2); g.fill();
    /* the body: a smooth black disc, a little warm at the heart like a coal; no rim teeth */
    var bd = g.createRadialGradient(cx - r * 0.2, cy - r * 0.25, 0, cx, cy, r); bd.addColorStop(0, '#2e1812'); bd.addColorStop(0.55, '#160d0c'); bd.addColorStop(1, '#060405');
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = bd; g.fill();
    g.beginPath(); g.arc(cx, cy, r - lw(0.3), 0, Math.PI * 2); g.strokeStyle = 'rgba(' + rgb + ',.55)'; g.lineWidth = lw(0.6); g.stroke();
    /* carved into the face: two rings and ten marks between them (dark cut + warm lit lip), one cut backwards */
    var cut = function (draw) { g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = lw(0.7); draw(0.35); g.strokeStyle = 'rgba(178,104,54,.55)'; g.lineWidth = lw(0.4); draw(0); };
    cut(function (o) { g.beginPath(); g.arc(cx, cy + o, r * 0.74, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(cx, cy + o, r * 0.36, 0, Math.PI * 2); g.stroke(); });
    g.lineCap = 'round';
    for (i = 0; i < 10; i++) { (function (i) { var an = i / 10 * Math.PI * 2 - Math.PI / 2, flip = (i === back) ? -1 : 1, u = r * 0.085;
      cut(function (o) { g.save(); g.translate(cx + Math.cos(an) * r * 0.55, cy + Math.sin(an) * r * 0.55 + o); g.rotate(an + Math.PI / 2); g.scale(flip, 1);
        g.beginPath(); g.moveTo(0, -u); g.lineTo(0, u); g.moveTo(0, -u); g.lineTo(u * 0.8, -u * 0.25); g.stroke(); g.restore(); }); })(i); }
    g.beginPath(); g.arc(cx, cy, r * 0.1, 0, Math.PI * 2); g.fillStyle = 'rgba(214,120,60,.45)'; g.fill(); }
  GB.paintMedal = paintMedal; GB.GODA_RGB = GODA_RGB;
  function medalDress() { var se = W.c2n && W.c2n.seal; if (!se || se.gbMed || room() !== 'sento' || !nailsRun()) return; se.gbMed = 1; se.classList.add('gbmed');
    var cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; cv.className = 'gbmedc'; var NSx = root.FFF_NS; (NSx && NSx.paintMedal || paintMedal)(cv.getContext('2d'), 64, 64, 4, GODA_RGB.join(','), 3); /* one drawing for the door and the box when night-shift is merged */ se.appendChild(cv); evb('medal:dressed'); }
  /* the takeover: the medallion comes off, lantern amber goes white, Flip's Punks walk in on the red rag; Kaneda took his coat and went */
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uev = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uev.apply(this, arguments);
      try { if (/^world:c2:seal:sento:/.test(String(k))) { if (nailsRun() && !st().took) { st().took = 1; sv(); later(600, function () { whenFree(takeover); }); } } } catch (e) {}
      return r; }; }
  function takeover() { evb('takeover'); var w = document.getElementById('wimap'); if (w) { w.classList.add('gbwhite'); later(2600, function () { w.classList.remove('gbwhite'); }); }
    talk([['', '<p class="dim">Ryo pries the medallion off the boiler door. It\u2019s small, black, warm in his hand like a coal, with a soft teal glow at its edge.</p>'],
      ['', '<p class="dim">Upstairs the lanterns flicker from amber to white. Feet in the genkan: Flip\u2019s Punks, answering the red rag on the drying line.</p>'],
      ['n13flip', 'Bath\u2019s ours. Hustlers stay where they stand. Faces to the wall.'], ['aoi', 'Kaneda?'],
      ['n13flip', 'Gone. Took his coat off the hook upstairs and walked out the front. Didn\u2019t say a word.'], ['ryo', 'He\u2019ll turn up at another door.'],
      ['aoi', 'G\u014dda?'], ['', '<p class="dim">The boiler-room floor is empty where he lay. Only the smoke is still there.</p>'], ['ryo', 'Gone too. Nails gets the medallion.']], function () { pick(function () { evb('takeover:done'); }); }); }


  /* ================= slice 4: debrief 2 with Nails (built against night-shift ns.js d11b91d; wired at merge on nm-arc-int) =================
   * Gōda's medallion goes into slot 2 of the palm-sized black box (ns.js SLOTS index 1 = 'sento', E().nsShrine.sento = 1), next target Jin / Game Center
   * (NS.NEXT_TARGET = 'game'). Everything touching FFF_NS is guarded so this branch runs without night-shift. */
  var D2 = [['', '<p class="dim">Nails holds out his hand. Ryo puts G\u014dda\u2019s medallion in it. The soft teal glow sits on his palm.</p>'],
    ['mb2_arcade', 'The big man\u2019s water. Clean work.'], ['aoi', 'He went down on the tiles. His Hustlers are still in there, faces to the wall.'],
    ['mb2_arcade', 'Leave them. A bath pays better with the boiler lit.'],
    ['', '<p class="dim">He carries it through the curtain into the back room. The palm-sized black box clicks shut. A key turns. Then another.</p>'],
    ['mb2_arcade', 'Two slots full. {slow}Two to go.{/slow}']];
  var D2R = { fierce: [['ryo', 'Next one comes faster.'], ['mb2_arcade', 'Good. Don\u2019t get loud about it.']],
    strategic: [['ryo', 'G\u014dda had a man in a hat writing him letters. Somebody else is counting too.'], ['mb2_arcade', 'Let them count. I hold the box.']],
    balanced: [['ryo', 'The old folks from the bath got home. Keep the Punks off their shops.'], ['mb2_arcade', 'Open shops pay. Nobody touches them.']] };
  var A2 = [['ryo', '{quiet}Did you see his hand when he took it?{/quiet}'], ['aoi', 'Teal this time. Masa\u2019s was purple.'], ['ryo', 'Two down.'],
    ['ryo', 'He\u2019s counting slots, not streets.'], ['aoi', 'Then we count with him. Smile. Walk.']];
  function d2Wire() { var TK = root.FFF_TKQ; if (!TK || !TK.NB || GB.d2Wired) return !!GB.d2Wired; var NB = TK.NB, NS = root.FFF_NS; try { var e0 = E(); if (NS && e0.nsShrine && e0.nsShrine.sento) NS.NEXT_TARGET = 'game'; } catch (x0) {}
    try { NB.d2 = D2.slice(); NB.d2R = D2R; NB.a2 = A2.slice(); var nx = NS && NS.NEXT && NS.NEXT.game; if (nx && nx.E) NB.d2E = nx.E.slice(); GB.d2Wired = 1; evb('debrief2:wired' + (NS ? ':ns' : '')); return true; } catch (e) { evb('err:d2:' + (e && e.message)); return false; } }
  GB.d2Wire = d2Wire; GB.D2 = D2; GB.A2 = A2;
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uev2 = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uev2.apply(this, arguments);
      try { if (k === 'world:tk:briefed:d2' && nailsRun()) { var e = E(); e.nsShrine = e.nsShrine || {}; e.nsShrine.sento = 1; sv(); var NS = root.FFF_NS;
          if (NS) { NS.NEXT_TARGET = 'game'; if (typeof NS.shrineSync === 'function') NS.shrineSync(); } evb('shrine:placed:sento:' + (NS ? NS.NEXT_TARGET : 'nons')); } } catch (e2) { evb('err:d2done:' + (e2 && e2.message)); }
      return r; }; }

  /* ---------------- 11. the lore reactions: his history explains him, it doesn't excuse him ---------------- */
  (function () { var VO = NQ.VO; if (!VO || !VO.lore) return; var all = function (L) { return { fierce: L, strategic: L, balanced: L }; };
    VO.lore.altar = all([['aoi', 'They offered him help. He didn\u2019t turn up.'], ['ryo', 'Nobody shut that door on him. He shut it on the alley.'], ['ryo', 'Take the key. We\u2019re going down there.', { hype: 1 }]]);
    VO.lore.banzuke = all([['aoi', 'The second-best wrestler in Japan.'], ['ryo', 'And the first one who couldn\u2019t stand being done.']]);
    VO.lore.loan = all([['aoi', 'He read it.'], ['ryo', 'And wrote \u201cfine\u201d next to the part where his men take the alley\u2019s money.']]);
    VO.lore.towels = all([['ryo', 'He still folds their towels.'], ['aoi', 'Because he thinks they\u2019re his. The towels, the shops, the people.']]);
    evb('lore'); })();

  evb('ready');
  } catch (e) { try { root.__GB_ERR = String(e && e.message); ev('world:gb:err:init:' + (e && e.message)); } catch (e1) {} }
})();
