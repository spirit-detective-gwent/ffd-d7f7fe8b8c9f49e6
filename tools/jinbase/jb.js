/* FFF_JB (jinbase, jin-arc): Jin's Neon Game Center as the "House Rules" base on Nails' route (design /workspace/goda-plan/NAILS_ROUTE_FULL_DRAFT.md
 * section 3 + Erik t1545u/t1546u: Jin is hard and plainly evil, the sprite stays; no redemption in his bond moment).
 * Rides s2p6's floor (gc) and prize room (gcback) and adds two rooms behind the staff door: the card room (gccard) and the camera room (gccam).
 * Posted Suits are FFF_HPC posts (cones, "?"/"!", Alley Cat from behind, front fight when seen), never more than 3 in a room. Wall cameras sweep on
 * a clock: held in one = Heat +1. Heat 3 rings the cashier's alarm (the Siren): "The House Takes It" - two Suits walk a gold-score regular to the back;
 * get between them or his score is wiped and Jin gets +5 HP. Taking the camera-room operator down turns the cameras off. Four Ryo/Aoi steps find
 * tonight's prize-room code (no buffs). Five lore cards. Jin's fight: Normal / Alerted / Lockdown (max 3 in the fight, reinforcements counted).
 * The amber medallion on the prize safe; his bond moment comes after it (new choices, nobody helps Jin). Nails debrief 3 (slot 3, the last slot next).
 * No always-on loops: the tick rides c2Frame at 10 Hz and only while a base room is open. */
(function () {
  try {
  var P6 = root.FFF_S2P6, HPC = root.FFF_HPC;
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || !P6 || !P6.roomDef || !HPC || !HPC.P || typeof c2Frame !== 'function') { try { ev('world:jb:skip'); } catch (e0) {} return; }
  var PI = Math.PI, U_ = -PI / 2, D_ = PI / 2, L_ = PI, R_ = 0;
  var JB = root.FFF_JB = { v: 1 };
  function evj(k) { try { ev('world:jb:' + k); } catch (e) {} }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evj('err:later:' + (e && e.message)); } }, ms); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function nailsRun() { return on() && E().run_fac === 'arc'; }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.ambT || W.opnOn || W.scr || W.c2busy || document.getElementById('nqsting')); }
  function talk(L, done) { W.dlg = true; scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  function whenFree(fn, n) { n = n || 0; if (!busy()) { try { fn(); } catch (e) { evj('err:free:' + (e && e.message)); } return; } later(n < 160 ? 250 : 1000, function () { whenFree(fn, n + 1); }); } /* never drop the job (a long scene used to swallow House Takes It) */
  function st() { var e = E(); if (!e.jb || typeof e.jb !== 'object') e.jb = { heat: 0, sirens: 0, took: 0, bq: 0, lore: {} }; if (!e.jb.lore) e.jb.lore = {}; return e.jb; }
  JB.st = st;
  var QJ = 'cq2_tk_syn';
  function streetsDone() { return S().q[QJ] === 9; }
  function stg() { try { return P6.stg(); } catch (e) { return ''; } }
  function active() { return nailsRun() && !E().seal_game && streetsDone() && stg() === 'met'; }
  JB.active = active;
  var BASE = { gc: 1, gccard: 1, gccam: 1 };
  function inBase() { return active() && !!BASE[room()]; }
  JB.inBase = inBase;
  function path() { try { return (STORY.bond(SAVE) || {}).path || 'balanced'; } catch (e) { return 'balanced'; } }
  function pp(o) { return (o && (o[path()] || o.balanced)) || []; }

  /* ---------------- 1. the rooms behind the staff door ---------------- */
  var CARD_SP = [
    { id: 'jb_door_prize', r: [440, 120, 560, 250], at: [500, 300], face: 3, lab: function () { return st().bq >= 4 ? 'Prize room' : st().bq >= 3 ? 'Keypad' : 'Staff door'; } },
    { id: 'jb_door_cam', r: [884, 330, 910, 450], at: [850, 390], face: 2, lab: 'Camera room' },
    { id: 'jb_s_shoe', r: [360, 420, 640, 620], at: [500, 670], face: 3, lab: 'Look' },
    { id: 'jb_l_iou', r: [120, 300, 260, 380], at: [190, 430], face: 3, lab: 'Read' },
    { id: 'jb_l_rules', r: [700, 140, 830, 210], at: [765, 300], face: 3, lab: 'Read' }];
  P6.roomDef('gccard', 'Neon Game Center \u00b7 card room', 'ck_backroom', { w: 1000, h: 900, block: [[360, 420, 640, 620], [120, 300, 260, 380]], spots: CARD_SP });
  var CAM_SP = [
    { id: 'jb_s_mon', r: [200, 262, 600, 358], at: [330, 410], face: 3, lab: 'Monitors' },
    { id: 'jb_l_tape', r: [620, 262, 700, 412], at: [590, 450], face: 2, lab: 'Read' }];
  P6.roomDef('gccam', 'Neon Game Center \u00b7 camera room', 'ck_backroom', { w: 800, h: 900, block: [[200, 262, 600, 358], [620, 262, 700, 412], [110, 280, 160, 350]], spots: CAM_SP });
  try { var GCD = INT[C2R.gc]; if (GCD && !GCD._jb) { GCD._jb = 1; GCD.spots.push({ id: 'jb_l_flyer', r: [1150, 560, 1190, 640], at: [1110, 600], face: 2, lab: 'Read' }); }
    var GBD = INT[C2R.gcback]; if (GBD && !GBD._jb) { GBD._jb = 1; GBD.spots.push({ id: 'jb_l_token', r: [130, 60, 210, 180], at: [170, 280], face: 3, lab: 'Read' }); } } catch (eS) { evj('err:spots:' + (eS && eS.message)); }
  P6.SURF.gccard = 'wood'; P6.SURF.gccam = 'concrete';
  try { var AMBX = root.FFF_AMB_X; AMBX.gccard = { top: 'rgba(255,200,120,.20)', bot: 'rgba(40,10,20,.34)', rain: 0, motes: 6, lamps: [[500, 220, '255,220,150', 80, 0.32, 'lamp']] };
    AMBX.gccam = { top: 'rgba(120,200,255,.18)', bot: 'rgba(10,14,30,.36)', rain: 0, motes: 4, lamps: [[400, 120, '120,200,255', 90, 0.3, 'neon']] }; } catch (eA) {}
  P6.OPEN.gccard = function () { return nailsRun(); }; P6.OPEN.gccam = function () { return nailsRun(); };
  P6.PKEY.gccard = function () { return 'b' + Math.min(4, st().bq | 0); }; P6.PKEY.gccam = function () { return 'c' + (camsOff() ? 0 : 1); };
  P6.BT.gccard = { name: 'Neon Game Center \u00b7 card room', lights: [[360, 110, '255,220,150', 100, 0.3, 'lamp']] }; P6.BT.gccam = { name: 'Neon Game Center \u00b7 camera room', lights: [[360, 110, '120,200,255', 100, 0.3, 'neon']] };
  P6.innerBack.gccard = function () { P6.enterRoom('gc', [1120, 300, 0]); }; P6.innerBack.gccam = function () { P6.enterRoom('gccard', [850, 390, 1]); };
  /*@PAINT@*/

  /* ---------------- 2. the posts: Suits on the floor and in the back rooms (FFF_HPC wings), never more than 3 in a room ---------------- */
  var POSTS = JB.POSTS = {
    gc: [{ key: 'jb_f_0', id: 'c2_suit', x: 420, y: 430, fa: R_, pose: 'smoke' }, { key: 'jb_f_1', id: 'c2_suit', x: 880, y: 820, fa: L_, pose: 'phone' }, { key: 'jb_f_2', id: 'c2_suit', x: 1100, y: 540, fa: U_, pose: 'music' }],
    gccard: [{ key: 'jb_c_0', id: 'c2_suit', x: 280, y: 720, fa: R_, pose: 'smoke' }, { key: 'jb_c_1', id: 'c2_suit', x: 760, y: 560, fa: U_, pose: 'phone' }],
    gccam: [{ key: 'jb_m_0', id: 'c2_suit', x: 400, y: 410, fa: U_, pose: 'music' }] };
  JB.cap = function () { var o = {}; Object.keys(POSTS).forEach(function (k) { o[k] = POSTS[k].length; }); return o; };
  function wings() { var a = active(); Object.keys(POSTS).forEach(function (k) { if (a) { HPC.WING[k] = 1; HPC.P[k] = POSTS[k].map(function (p) { return Object.assign({}, p); }); } else { delete HPC.WING[k]; if (HPC.P[k] && HPC.P[k]._jb !== false) delete HPC.P[k]; } }); }
  JB.wings = wings;
  if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { try { wings(); } catch (e) { evj('err:wings:' + (e && e.message)); } var r = pop0.apply(this, arguments); try { popMine(); } catch (e2) { evj('err:pop:' + (e2 && e2.message)); } return r; }; }
  function liveKeys() { return (W.dgF || []).filter(function (f) { return f && f.hcPost && f.s && f.s.el && f.s.el.isConnected && !S().f[f.key]; }).map(function (f) { return f.key; }); }
  JB.liveKeys = liveKeys;
  function camsOff() { return !!S().f.jb_m_0; }
  JB.camsOff = camsOff;

  /* ---------------- 3. HUD: Heat chip + the floor PA (top right, never in the way) ---------------- */
  function css() { if (document.getElementById('jbcss')) return; var s = document.createElement('style'); s.id = 'jbcss'; s.textContent = [
    '#jbHeat{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:420;pointer-events:none;display:none;align-items:center;gap:6px;font:800 12px/1 system-ui,sans-serif;color:#f4ead2;background:linear-gradient(#2a2238,#16121e);border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(255,200,120,.4);padding:6px 9px}',
    '#jbHeat.on{display:flex}#jbHeat b{letter-spacing:.08em}#jbHeat i{width:9px;height:9px;border-radius:50%;background:#3a3242;box-shadow:inset 0 0 0 1.5px rgba(255,210,160,.35)}#jbHeat i.h{background:#ffb02a;box-shadow:0 0 6px #ffb02a}#jbHeat.s3{background:linear-gradient(#7a1f18,#3a0e0b)}#jbHeat u{text-decoration:none;font-weight:700;color:#9fd8ff;margin-left:4px}#jbHeat u.off{color:#7a7a86}',
    '#jbPA{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 98px);z-index:420;pointer-events:none;max-width:250px;display:none;font:700 11.5px/1.3 system-ui,sans-serif;color:#f4ead2;background:rgba(18,16,22,.86);border-radius:10px;box-shadow:inset 0 0 0 1.5px rgba(255,200,120,.4);padding:6px 9px 6px 26px}',
    '#jbPA.on{display:block}#jbPA.red{background:rgba(120,20,16,.9);box-shadow:inset 0 0 0 1.5px rgba(255,140,120,.6)}#jbPA:before{content:"\\1F4E2";position:absolute;left:7px;top:6px;font-size:12px}#jbPA em{font-style:normal;font-weight:900;letter-spacing:.08em;color:#ffd27a;margin-right:5px}#jbPA.red em{color:#ffd0c0}',
    '.jbcam{position:absolute;width:20px;height:14px;margin:-7px 0 0 -10px;pointer-events:none;border-radius:3px;background:#2a2e36;box-shadow:inset 0 0 0 1.5px #0d0e12,0 2px 3px rgba(0,0,0,.6);z-index:2600}',
    '.jbcam>b{position:absolute;left:3px;top:3px;width:4px;height:4px;border-radius:50%;background:#ff3030;box-shadow:0 0 6px 2px rgba(255,48,48,.7)}.jbcam.off>b{background:#333;box-shadow:none}',
    '.jbcone{position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 50%;z-index:95;clip-path:polygon(0 50%,100% 0,100% 100%);background:radial-gradient(farthest-side at 0 50%,rgba(170,220,255,.30),rgba(170,220,255,.06))}',
    '.jbcone.jsh{background:radial-gradient(farthest-side at 0 50%,rgba(255,80,80,.5),rgba(255,80,80,.1))}',
    '.jbalarm{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;pointer-events:none;z-index:2500;border-radius:50%;background:radial-gradient(#ff5040,#8a1010);box-shadow:0 0 0 3px #1a1220,0 0 16px rgba(255,60,40,.7);animation:jbAl .5s steps(2) infinite}@keyframes jbAl{50%{opacity:.35}}',
    '#jbRed{position:absolute;inset:0;z-index:419;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(200,20,20,0) 35%,rgba(200,20,20,.5) 100%);opacity:0;animation:jbRedP .8s ease-in-out 4}@keyframes jbRedP{0%{opacity:0}45%{opacity:1}100%{opacity:0}}',
    '#jbAsk{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);z-index:430;display:flex;gap:10px;justify-content:center;padding:0 12px}#jbAsk button{flex:1;max-width:170px;font:800 14px/1.15 system-ui,sans-serif;color:#fff;background:linear-gradient(#3a3046,#221a2c);border:0;border-radius:12px;padding:12px 10px;box-shadow:0 3px 0 #0e0a14,inset 0 0 0 1.5px rgba(255,210,140,.45)}#jbAsk button.go{background:linear-gradient(#c23a2a,#7a1a12)}',
    '.jbmed{position:absolute;width:64px;height:64px;margin:-32px 0 0 -32px;pointer-events:none;z-index:2400}',
    '.c2seal.jbamb{background:none;animation:none}.c2seal.jbamb b{display:none}.c2seal.jbamb canvas{position:absolute;left:-10px;top:-10px;width:64px;height:64px}.c2seal.jbamb.broke{animation:gbTake .9s ease-out forwards}.c2seal.jbamb.broke::after{display:none}'
  ].join(''); document.head.appendChild(s); }
  function hud(id) { var e = document.getElementById(id); if (!e) { css(); e = document.createElement('div'); e.id = id; (document.getElementById('wui') || document.body).appendChild(e); } return e; }
  function heatDraw() { var e = hud('jbHeat'), h = st().heat | 0, show = inBase() && !W.dgFight; e.className = show ? ('on' + (h >= 3 ? ' s3' : '')) : ''; if (!show) return; var k = 'h' + h + (camsOff() ? 'x' : 'c'); if (e._k === k) return; e._k = k;
    e.innerHTML = '<b>HEAT</b>' + [0, 1, 2].map(function (i) { return '<i class="' + (i < h ? 'h' : '') + '"></i>'; }).join('') + '<u class="' + (camsOff() ? 'off' : '') + '">' + (camsOff() ? 'CAMS OFF' : '\u25cf CAMS') + '</u>'; }
  JB.heatDraw = heatDraw;
  var PAT = 0;
  function pa(tag, txt, red) { var e = hud('jbPA'); e.className = 'on' + (red ? ' red' : ''); e.innerHTML = '<em>' + tag + '</em>' + String(txt).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); evj('pa:' + tag); try { sfx('blip', { gain: 0.35 }); } catch (e1) {} if (PAT) clearTimeout(PAT); PAT = later(red ? 5200 : 3800, function () { e.className = ''; }); }
  JB.pa = pa;
  function heat(d, why) { var s = st(), h0 = s.heat | 0; s.heat = Math.max(0, Math.min(3, h0 + d)); if (s.heat !== h0) { sv(); evj('heat:' + s.heat + ':' + why); } heatDraw(); if (s.heat >= 3 && h0 < 3) later(500, function () { whenFree(siren); }); return s.heat; }
  JB.heat = heat;
  /* seen by a posted Suit = Heat +1 (FFF_HPC's spot opens the front fight as usual) */
  var spot0 = HPC.spot; if (typeof spot0 === 'function') HPC.spot = function (f, why) { var was = f && f.skSpot; var r = spot0.apply(this, arguments); try { if (!was && f && f.skSpot && inBase() && /^jb_/.test(String(f.key))) { heat(1, 'spot:' + f.key); pa('EARPIECE', 'Floor, I\u2019ve got him. ' + (room() === 'gc' ? 'By the cabinets.' : 'In the back.'), false); } } catch (e) {} return r; };

  /* ---------------- 4. the wall cameras: they sweep on a clock; held in one for 0.6 s = Heat +1 (cooldown). The operator down = all dark ---------------- */
  var CAMS = JB.CAMS = { gc: [{ at: [104, 258], a0: 0.05, a1: 0.7, rng: 380, ang: 16, per: 6.5, off: 0 }, { at: [1186, 880], a0: PI * 1.05, a1: PI * 1.42, rng: 360, ang: 16, per: 7.5, off: 2.2 }],
    gccard: [{ at: [900, 262], a0: PI * 0.62, a1: PI * 0.95, rng: 340, ang: 16, per: 6, off: 1 }] };
  var CEL = [], CK = '', ctc = 0, HELD = [], COOL = [];
  function angOf(c, t) { return c.a0 + (c.a1 - c.a0) * (0.5 - 0.5 * Math.cos(2 * PI * (t + c.off) / c.per)); }
  function angD(a, b) { var d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; }
  function hidden() { try { return !!(W.ryo && (W.ryo.hide || W.hide || W.sit)); } catch (e) { return false; } }
  function camSees(c, t) { var r = W.ryo; if (!r) return false; var dx = r.x - c.at[0], dy = (r.y - 8) - c.at[1], d = Math.hypot(dx, dy); if (d > c.rng || d < 1) return false; if (Math.abs(angD(Math.atan2(dy, dx), angOf(c, t))) > c.ang * PI / 180) return false; return !hidden(); }
  JB.camSees = function (i, t) { var L = CAMS[room()] || []; return L[i] ? camSees(L[i], t == null ? ctc : t) : false; };
  JB.camClock = function (t) { if (t != null) ctc = t; return ctc; };
  function camHost() { return (typeof layer !== 'undefined' && layer) || document.getElementById('wimap'); }
  function camsBuild() { var k = room(), sig = k + ':' + (inBase() ? 1 : 0); if (sig === CK && CEL.every(function (o) { return o.box.isConnected; })) return; CK = sig; camsClear(); var L = inBase() && CAMS[k]; if (!L) return; css(); var h0 = camHost(); if (!h0) return;
    CEL = L.map(function (c) { var box = document.createElement('div'); box.className = 'jbcam'; box.innerHTML = '<b></b>'; box.style.left = c.at[0] + 'px'; box.style.top = c.at[1] + 'px'; var cone = document.createElement('div'); cone.className = 'jbcone';
      var h = 2 * c.rng * Math.tan(c.ang * PI / 180); cone.style.width = c.rng + 'px'; cone.style.height = h + 'px'; h0.appendChild(cone); h0.appendChild(box); return { box: box, cone: cone, h: h }; }); HELD = L.map(function () { return 0; }); COOL = L.map(function () { return 0; }); camsDraw(); }
  function camsClear() { CEL.forEach(function (o) { try { o.box.remove(); o.cone.remove(); } catch (e) {} }); CEL = []; }
  function camsDraw() { var L = CAMS[room()] || [], off = camsOff(); CEL.forEach(function (o, i) { var c = L[i]; if (!c) return; var an = angOf(c, ctc); o.box.classList.toggle('off', off); o.cone.style.display = off ? 'none' : '';
      o.cone.style.transform = 'translate3d(' + c.at[0] + 'px,' + (c.at[1] - o.h / 2).toFixed(1) + 'px,0) rotate(' + an.toFixed(3) + 'rad)'; o.box.style.transform = 'rotate(' + an.toFixed(2) + 'rad)'; }); }
  JB.camsEl = function () { return CEL.map(function (o) { return { box: !!(o.box && o.box.isConnected), cone: o.cone && o.cone.isConnected && o.cone.style.display !== 'none' }; }); };
  function camsTick(dt) { var L = CAMS[room()]; if (!L || !CEL.length) return; var off = camsOff(); if (busy() || off) { camsDraw(); return; } ctc += dt; camsDraw();
    L.forEach(function (c, i) { var v = camSees(c, ctc); CEL[i] && CEL[i].cone.classList.toggle('jsh', v); HELD[i] = v ? HELD[i] + dt : 0; COOL[i] = Math.max(0, COOL[i] - dt);
      if (v && HELD[i] >= 0.6 && COOL[i] <= 0) { HELD[i] = 0; COOL[i] = 5; evj('cam:seen:' + room() + ':' + i); heat(1, 'cam:' + i); pa('JIN', ['I see you, kid. Wave for the camera.', 'Camera two. Floor, you\u2019ve got company.', 'Smile. You\u2019re on my screen.'][(st().heat + i) % 3], st().heat >= 3); } }); }

  /* ---------------- 5. the Siren: the cashier's alarm. "The House Takes It": a gold-score regular, two Suits, the staff door ---------------- */
  var RUN = null, ALARM = null;
  function alarmEl(onOff) { if (!onOff) { if (ALARM) { ALARM.remove(); ALARM = null; } return; } if (ALARM && ALARM.isConnected) return; css(); var h0 = camHost(); if (!h0 || room() !== 'gc') return; ALARM = document.createElement('div'); ALARM.className = 'jbalarm'; ALARM.style.left = '340px'; ALARM.style.top = '560px'; h0.appendChild(ALARM); }
  function siren() { if (!inBase()) return false; var s = st(); s.sirens = (s.sirens | 0) + 1; s.heat = 1; sv(); evj('siren:' + s.sirens); heatDraw(); try { AU.play('alert', { gain: 0.7 }); } catch (e) {}
    css(); var w = document.getElementById('world') || document.body, red = document.createElement('div'); red.id = 'jbRed'; w.appendChild(red); later(3400, function () { if (red.parentNode) red.remove(); });
    pa('CASHIER', 'Alarm at the cashier. House rules: the house takes it.', true);
    if (room() === 'gc') later(1200, function () { whenFree(houseTakes); }); else { s.pend = 1; sv(); evj('take:pending'); } return true; }
  JB.siren = function () { st().heat = 3; return siren(); };
  function mkNpc(id, x, y, fa, cls) { var s = c2Npc(id, x, y, fa == null ? D_ : fa); s.el.classList.add('jb'); if (cls) s.el.classList.add(cls); s.el.dataset.npc = id; try { waddle(s, 0, fa == null ? D_ : fa); } catch (e) {} return s; }
  function killN(s) { if (s && s.el && s.el.parentNode) s.el.remove(); if (s) s.gone = 1; }
  function houseTakes() { if (RUN || room() !== 'gc' || !inBase()) return false; var s = st(); s.pend = 0; sv(); var G = P6.G_CAST || {}; if (G.r) { killN(G.r); G.r = null; }
    var nEsc = Math.max(1, Math.min(2, 3 - liveKeys().length)); RUN = { esc: nEsc }; evj('take:start:' + nEsc); alarmEl(true);
    pa('JIN', 'Gold score on Midnight Street. Bring him to my room. He\u2019s won a prize.', true);
    var y0 = 300, reg = mkNpc('j6_gamer', 640, y0 + 30, R_, 'jbreg'), all = [reg]; if (nEsc >= 1) all.push(mkNpc('c2_suit', 590, y0 + 24, R_, 'jbesc')); if (nEsc >= 2) all.push(mkNpc('c2_suit', 690, y0 + 36, R_, 'jbesc')); RUN.n = all;
    all.forEach(function (q, i) { (W.c2a = W.c2a || []).push({ s: q, tx: 1120 + (i - 1) * 26, ty: 300, sp: 46, fa: U_, done: function () { if (RUN && RUN.n && RUN.n.indexOf(q) >= 0 && i === 0) resolve('pass'); } }); });
    css(); var box = document.createElement('div'); box.id = 'jbAsk'; box.innerHTML = '<button class="go" data-a="between">Get between them</button><button data-a="pass">Let them pass</button>'; (document.getElementById('world') || document.body).appendChild(box);
    box.addEventListener('click', function (ev0) { var b = ev0.target.closest && ev0.target.closest('button'); if (b) resolve(b.dataset.a); }); return true; }
  JB.houseTakes = houseTakes;
  function clearRun() { if (!RUN) return; (RUN.n || []).forEach(killN); W.c2a = (W.c2a || []).filter(function (q) { return !q.s || !q.s.el || q.s.el.parentNode; }); var b = document.getElementById('jbAsk'); if (b) b.remove(); alarmEl(false); }
  function resolve(how) { if (!RUN || RUN.done) return; var R = RUN, s = st(); R.done = 1; var b = document.getElementById('jbAsk'); if (b) b.remove();
    if (how === 'pass') { s.took = (s.took | 0) + 1; sv(); evj('take:taken:' + s.took); clearRun(); RUN = null; heatDraw();
      later(300, function () { whenFree(function () { talk([['', '<p class="dim">The staff door shuts behind them. Over the Midnight Street cabinet the board flickers: his initials go out, one by one. JIN fills the gap.</p>'], ['aoi', '{quiet}He just wiped a man off the board for winning.{/quiet}'], ['ryo', 'And he\u2019ll be stronger for it. Every coin on this floor feeds him.']]); }); }); return; }
    evj('take:between'); var n = R.esc || 2, keys = ['jb_take_' + s.sirens + '_a', 'jb_take_' + s.sirens + '_b'].slice(0, n); var pos = [['c2_suit', W.ryo.x - 60, W.ryo.y - 40], ['c2_suit', W.ryo.x + 60, W.ryo.y - 40]].slice(0, n); clearRun(); R.fight = 1;
    W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {}
    try { fight(['c2_suit', 'c2_suit'].slice(0, n), false, { dg: 'c2', dgk: keys[0], dgks: keys, s2: 1, s2sh: 1, jbtake: s.sirens, c2pos: pos }); } catch (e) { evj('err:take:fight:' + (e && e.message)); RUN = null; } }
  JB.resolve = resolve;
  if (typeof onFightEnd === 'function') { var ofe = onFightEnd; onFightEnd = function (win, c) { var r = ofe.apply(this, arguments);
      try { if (c && c.jbtake) { RUN = null; var s = st(); if (win) { evj('take:saved'); later(1100, function () { whenFree(function () { talk([['j6_gamer', 'They said I\u2019d won a prize. The last guy who won a prize never came back out.'], ['ryo', 'Go home. Don\u2019t come back tonight.'], ['j6_gamer', 'I can\u2019t\u2026 my hands keep reaching for the coin slot.'], ['aoi', 'Then walk with your hands in your pockets. Go.']]); }); }); }
          else { s.took = (s.took | 0) + 1; evj('take:taken:lost:' + s.took); } sv(); heatDraw(); } } catch (e) { evj('err:fe:' + (e && e.message)); } return r; }; }

  /* ---------------- 6. the bond quest: four Ryo/Aoi steps to tonight's prize-room code (no buffs) ---------------- */
  var BQ = JB.BQ = [
    [['', '<p class="dim">Every board on the floor. JIN, JIN, JIN. Under each one, a second name that was there yesterday, scratched off the glass.</p>'], ['aoi', 'He doesn\u2019t just beat them. He takes their names down.'], ['ryo', 'The staff door keypad. Three buttons worn white.'], ['aoi', 'Too easy. A man who rigs his own claw machine changes his code.'], ['ryo', 'Then we find out where he keeps tonight\u2019s.']],
    [['', '<p class="dim">The dealer\u2019s shoe. Ryo fans the top cards: queen, queen, queen, queen. The house hand, stacked for the whole night.</p>'], ['ryo', 'Every seat at this table loses. On purpose.'], ['aoi', 'There\u2019s a note under the chip rack. \u201cCODE AT CLOSE. CAMERA ROOM.\u201d'], ['ryo', 'His own men don\u2019t know it till he says so.'], ['aoi', 'He trusts a camera more than a person.']],
    [['', '<p class="dim">Monitor PRIZE. Jin at the inside door of his safe room, punching a code without looking. He knows the camera\u2019s there. He smiles at it.</p>'], ['aoi', 'Four taps. Four. Zero. Nine. Six.'], ['ryo', '4096. That\u2019s on his board. Second place on Kitsune Blaster.'], ['aoi', 'The best score anyone ever put up against him. He made it his door code.'], ['ryo', 'So he can walk over it every night.']],
    [['', '<p class="dim">STAFF ONLY. Ryo taps 4-0-9-6. The light goes green. The lock rolls back.</p>'], ['aoi', 'Whoever put that score up, they\u2019re not on any board now.'], ['ryo', 'Then we put him under it.'], ['aoi', 'Quiet. He\u2019s watching every door but this one.']]];
  function bqDo(i, done) { var s = st(); if ((s.bq | 0) !== i) { if (done) done(false); return; } talk(BQ[i], function () { s.bq = i + 1; sv(); evj('bq:' + s.bq); try { P6.resetPaint(room()); P6.paintRoom(); } catch (e) {} if (done) done(true); }); }
  JB.bqDo = bqDo;

  /* ---------------- 7. the lore: five cards on how a kid with the high score became the house, and chose it ---------------- */
  var LORE = JB.LORE = {
    jb_l_flyer: ['A faded flyer', 'CHUO ARCADE JUNIOR CHAMPIONSHIP. Winner: J. Taped over it, newer: the old owner\u2019s eviction notice. The new owner signed it himself. One letter. J.', [['aoi', 'He was their champion. Then he bought their debt.'], ['ryo', 'And called it in the week the old man got sick.']]],
    jb_l_rules: ['The house rules', '1. The house always wins. 2. Nobody leaves with more than they came in with. 3. See rule 1. Underneath, in marker, in his hand: \u201cPayouts: never.\u201d', [['ryo', 'He put it on the wall so they\u2019d read it and sit down anyway.'], ['aoi', 'That\u2019s the part he likes.']]],
    jb_l_iou: ['The IOU book', 'Names, sums, dates. Every Thursday: \u201ccollect.\u201d The last column is headed \u201csold to.\u201d Ramen Kitsuneya. Karaoke Kitsune. Izakaya Tanuki. Each one: \u201cJ.\u201d', [['aoi', 'He doesn\u2019t lend money. He buys people with it.'], ['ryo', 'And then lets them keep playing.']]],
    jb_l_tape: ['A tape, labelled in marker', '\u201cThe night the old man lost.\u201d On the monitor: the old owner on his knees by a cabinet, begging. A boy in a lime hoodie leans on the machine, rewiring the payout board, laughing.', [['ryo', 'Nobody made him do that. He enjoyed it.'], ['aoi', 'He kept the tape. He watches it.']]],
    jb_l_token: ['The first token', 'In the glass case, alone: one arcade token, and a card in a neat gray hand. \u201cKeep winning.\u201d Under it, in Jin\u2019s: \u201cNo. Make them keep losing.\u201d', [['aoi', 'The man in the hat offered him a win streak.'], ['ryo', 'He asked for everybody else\u2019s losing streak instead. That\u2019s who he is.']]] };
  function lore(id) { var L = LORE[id], s = st(); if (!L) return false; var n0 = Object.keys(s.lore).length, nw = !s.lore[id]; s.lore[id] = 1; sv(); var n = Object.keys(s.lore).length; evj('lore:' + id + ':' + n);
    talk([['', '<p class="dim"><b>' + L[0] + '</b> \u00b7 ' + n + ' / 5</p><p>' + L[1] + '</p>']].concat(nw ? L[2] : []), function () { if (nw && n === 5 && n0 === 4) { try { toast('All five cards on Jin. He chose every step.'); } catch (e) {} } }); return true; }
  JB.lore = lore;

  /* ---------------- 8. the actions: staff door, card room, camera room, keypad, Jin's medallion ---------------- */
  later(0, function () { if (typeof c2ActC !== 'function') return; var a0 = c2ActC; c2ActC = function (k, a) { try { if (nailsRun() && a) { var r = act(k, a); if (r != null) return r; } } catch (e) { evj('err:act:' + (e && e.message)); } return a0.apply(this, arguments); }; evj('act:wired'); });
  function act(k, a) {
    if (LORE[a]) { if (busy()) return true; return lore(a); }
    if (a === 'j6_gc_staff' && active()) { if (busy()) return true; P6.enterRoom('gccard', [500, 820, 3]); return true; }
    if (a === 'j6_gc_board' && active() && (st().bq | 0) === 0) { if (busy()) return true; bqDo(0); return true; }
    if (a === 'jb_s_shoe') { if (busy()) return true; if ((st().bq | 0) === 1) bqDo(1); else talk([['', '<p class="dim">A stacked shoe. The house hand, all night.</p>']]); return true; }
    if (a === 'jb_s_mon') { if (busy()) return true; if (!camsOff()) { talk([['aoi', '{quiet}The operator\u2019s right there. Put him down first.{/quiet}']]); return true; } if ((st().bq | 0) === 2) bqDo(2); else talk([['', '<p class="dim">Dead screens. The floor, the cashier, the card room, the prize room. Nobody watching.</p>']]); return true; }
    if (a === 'jb_door_cam') { if (busy()) return true; P6.enterRoom('gccam', [400, 820, 3]); return true; }
    if (a === 'jb_door_prize') { if (busy()) return true; var b = st().bq | 0;
      if (b >= 4) { P6.enterRoom('gcback', [500, 820, 3]); return true; }
      if (b === 3) { bqDo(3, function () { later(300, function () { whenFree(function () { P6.enterRoom('gcback', [500, 820, 3]); }); }); }); return true; }
      talk([['', '<p class="dim">STAFF ONLY. A keypad. The code changes every night.</p>']].concat(b < 1 ? [['aoi', 'The boards on the floor. Every one says his name. Start there.']] : b < 2 ? [['ryo', 'The dealers come and go through here. They know where it\u2019s kept.']] : [['aoi', 'The camera room. If he sends the code anywhere, it\u2019s there.']])); return true; }
    if (a === 'j6_gc_seal' && stg() === 'won' && !E().seal_game) { if (busy()) return true; takeMedal(); return true; }
    return null; }

  /* ---------------- 9. pops + the one cheap frame check (10 Hz, only in a base room) ---------------- */
  var LASTK = null, ACC = 0, MED = null, MEDL = 0;
  function popMine() { var k = room(); CK = ''; camsBuild(); heatDraw(); alarmEl(false); if (RUN && k !== 'gc' && !RUN.fight) { RUN.done = 0; resolve('pass'); } medalDress(); if (k === 'gc' && st().pend && inBase()) later(900, function () { whenFree(houseTakes); }); }
  /* arrival guard: s2p6's prize-room arrival bails if the room switch lands after its fade (seen under load: Jin stands, no fight, no way to start it).
     If we are in the prize room at 'met', nothing is busy and his fight has not started 2.5 s after entering, run the arrival again (once per entry; never after his fight has started, won or lost). */
  var ENT = 0, AG = 0;
  function arriveGuard() { var t = Date.now(); if (!ENT) ENT = t; if (busy() || (JB.gcFT || 0) >= ENT || t - ENT < 2500 || AG >= ENT) return; AG = t; var f = P6.ARRIVE && P6.ARRIVE.gcback; if (typeof f === 'function') { evj('arrive:retry'); try { f(); } catch (e) { evj('err:arrive:' + (e && e.message)); } } }
  JB.arriveGuard = arriveGuard;
  var fr0 = c2Frame; c2Frame = function (dt) { var r = fr0.apply(this, arguments); try { var k = room(); if (k !== LASTK) { LASTK = k; ENT = 0; if (BASE[k] || k === 'gcback') popMine(); else { camsClear(); heatDraw(); medalOff(); } }
      if (BASE[k] && nailsRun()) { ACC += dt || 0.016; if (ACC >= 0.1) { camsTick(ACC); ACC = 0; heatDraw(); } }
      if (k === 'gcback' && stg() === 'won' && !st().ko) ko();
      if (k === 'gcback' && stg() === 'met') arriveGuard();
      if (E().jinFate === 'help') fixFate(); /* load-time or any-route stray: the help-Jin ending does not exist */
      if (k === 'gcback' && st().ko && !E().seal_game) { var Gk = P6.G_CAST || {}; if (Gk.jb) { killN(Gk.jb); Gk.jb = null; } lieJin(); }
      if (k === 'game' && !MEDL) landMedal(); else if (k !== 'game') MEDL = 0;
    } catch (e) { if (!JB.ferr) { JB.ferr = 1; evj('err:frame:' + (e && e.message)); } } return r; };
  /*@JIN@*/

  evj('ready');
  } catch (e) { try { root.__JB_ERR = (e && e.stack) || String(e); ev('world:jb:err:init:' + (e && e.message)); } catch (e1) {} }
})();
