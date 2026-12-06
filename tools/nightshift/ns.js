/* FFF_NS "Night Shift" (Erik t1477u-t1481u; design /workspace/masa-quest/MASA_DEPOT_QUEST_DRAFT.md + locked changes).
 * Masa's depot as the last site of his territory, played as a stealth base on the Nails run.
 * Milestone a: the gate (the depot opens only after the four Masa streets), FFF_HPC posts on the main line
 * (yard / bay / crate stacks / bike bay; max 3 per room, each man his own group, cones, "?" / "!"), back strike = the real
 * Alley Cat (acTapUp -> opnTD, never a silent KO), front = a normal fight, Heat (cap 3) with a small top-right chip.
 * Wraps only. No loop of its own: the post tick is FFF_HPC's (rides c2Frame); the chip redraws on change. */
(function (root) {
  try {
  var P5 = root.FFF_S2P5, HPC = root.FFF_HPC;
  if (typeof c2S !== 'function' || !P5 || !HPC || typeof INT === 'undefined' || typeof C2R === 'undefined') { try { ev('world:ns:skip'); } catch (e0) {} return; }
  var NS = root.FFF_NS = { v: 1 };
  /* who Nails sends Ryo after once the depot is his (Erik t1481u: Goda). One constant, flip here. */
  NS.NEXT_TARGET = 'sento';
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function E() { return c2S().e; }
  function nailsRun() { return on() && E().run_fac === 'arc'; }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy || W.ambOn || W.opnOn); }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evn('err:later:' + (e && e.message)); } }, ms); }
  function evn(k) { try { ev('world:ns:' + k); } catch (e) {} }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function talk(lines, done) { W.dlg = true; scene(null, lines, function () { W.dlg = false; if (done) done(); }); }
  function ST() { var e = E(); if (!e.ns || typeof e.ns !== 'object') e.ns = {}; return e.ns; }
  function sealed() { return !!E().seal_depot; }
  NS.ST = ST;

  /* ================= the gate: the depot is the last site (four Masa streets first) ================= */
  var STREETS = [['bridge', 'br', 'the bridge'], ['minato', 'mi', 'Minato-s\u014d'], ['quay', 'qy', 'the quay'], ['approach', 'ap', 'the approach']];
  function streetDone(s) { var m = E()['ms_' + s[0]]; if (m && m.st === 'done') return true; try { if (root.FFF_TURFMAP && FFF_TURFMAP.isCaptured && FFF_TURFMAP.isCaptured(s[1])) return true; } catch (e) {} return false; }
  function left() { return STREETS.filter(function (s) { return !streetDone(s); }); }
  function gateOpen() { if (!nailsRun()) return true; if (sealed() || ST().inside) return true; /* saves already past it */ return !left().length; }
  NS.left = function () { return left().map(function (s) { return s[0]; }); }; NS.gateOpen = gateOpen;
  var NUM = ['', 'One', 'Two', 'Three', 'Four'];
  function lockedLines() { var L = left(), n = L.length;
    return [['aoi', NUM[n] + ' of Masa\u2019s streets still ' + (n === 1 ? 'answers' : 'answer') + ' to him. ' + (n === 1 ? 'He\u2019d hear us coming from ' + L[0][2] + '.' : 'He\u2019d hear us coming.')],
      ['ryo', 'Then the streets first. His yard is the last door.']]; }
  var gateT = 0;
  function gateSay() { var t = Date.now(); if (t - gateT < 1500 || busy()) return; gateT = t; evn('gate:locked:' + left().length); W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {} talk(lockedLines()); }
  NS.gateSay = gateSay;
  if (typeof c2Enter === 'function') { var en0 = c2Enter; c2Enter = function (k) { try { if (k === 'depot' && !gateOpen()) { gateSay(); return; } if (k === 'depot' && nailsRun()) { ST().inside = 1; heat0(); } } catch (e) { evn('err:gate:' + (e && e.message)); } return en0.apply(this, arguments); }; }
  if (typeof c2LmOpen === 'function') { var lo0 = c2LmOpen; c2LmOpen = function (k) { try { if (k === 'depot' && !gateOpen()) return false; } catch (e) {} return lo0.apply(this, arguments); }; }

  /* ================= the posts (FFF_HPC, one group each, max 3 per room) ================= */
  var PI = Math.PI, U_ = -PI / 2, D_ = PI / 2, L_ = PI, R_ = 0;
  var POSTS = NS.POSTS = {
    dyard: [{ key: 'ns_yard_0', id: 'c2_boso', x: 560, y: 520, fa: R_, pose: 'smoke' }],
    dbay: [{ key: 'ns_bay_0', id: 'c2_boso', x: 940, y: 820, fa: L_, pose: 'phone' }, { key: 'ns_bay_1', id: 'c2_boso', x: 640, y: 600, fa: D_, pose: 'smoke' }],
    dcrate: [{ key: 'ns_crate_0', id: 'c2_boso', x: 800, y: 470, fa: D_, pose: 'snack' }, { key: 'ns_crate_1', id: 'c2_boso', x: 820, y: 900, fa: U_, pose: 'music' }],
    dbike: [{ key: 'ns_bike_0', id: 'c2_boso', x: 820, y: 700, fa: R_, pose: 'phone' }, { key: 'ns_bike_1', id: 'c2_boso', x: 1000, y: 470, fa: D_, pose: 'smoke' }]
  };
  var ROOMS = NS.ROOMS = Object.keys(POSTS);
  function nsRoom(k) { return ROOMS.indexOf(k == null ? room() : k) >= 0; }
  function live() { return nailsRun() && !sealed(); }
  function isPost(f) { return !!(f && f.key && /^ns_/.test(String(f.key))); }
  NS.isPost = isPost;
  /* HPC reads WING / P at pop time: switch the rooms in only while the stealth depot is live */
  function wire(k) { var want = live() && nsRoom(k); ROOMS.forEach(function (r) { if (want && r === k) { HPC.WING[r] = 1; HPC.P[r] = POSTS[r]; HPC.ROT.rooms[r] = 1; } else if (HPC.P[r] === POSTS[r]) { delete HPC.WING[r]; delete HPC.P[r]; delete HPC.ROT.rooms[r]; } }); }
  NS.wire = wire;
  /* Masa's Riders wear the orange look B (Erik t1452u, never the Nails-purple look A) and stand Ryo's height (within ~5%, Erik's scale rule):
   * both only while HPC builds a depot post (FFF_LOOK is the crew-look picker's override; C2K the map scale it reads) */
  NS.K = 0.86; /* c2_boso map scale vs Ryo in the 1600x1125 depot rooms: measured 70 px vs Ryo 60 px at 1.0 */
  function popDress(fn) { var lk = root.FFF_LOOK, k0 = C2K.c2_boso; root.FFF_LOOK = { c2_boso: 'c2_bosoD' }; C2K.c2_boso = (k0 || 1.15) * NS.K;
    try { return fn(); } finally { root.FFF_LOOK = lk; C2K.c2_boso = k0; } }
  if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var self = this, args = arguments; try { wire(room()); } catch (e) {} var r = (live() && nsRoom()) ? popDress(function () { return pop0.apply(self, args); }) : pop0.apply(this, arguments); try { if (live() && nsRoom()) { mdepQuiet(); hud(); } else hud(); } catch (e2) {} return r; }; }
  /* MDEP's proximity-bark crews (and its off-duty Riders) stay out of the stealth rooms until the seal */
  function mdepQuiet() { var M = root.FFF_MDEP; if (!M || !M.crew || !live() || !nsRoom()) return 0; var n = 0;
    (M.crew() || []).forEach(function (s) { if (!s || s.gone) return; s.gone = 1; s.mdFight = 0; try { if (typeof celLoopOff === 'function') celLoopOff(s); } catch (e) {} if (s.el && s.el.parentNode) s.el.remove(); n++; });
    try { var D = INT[C2R[room()]]; if (D && D.spots) D.spots = D.spots.filter(function (s) { return !/^md_c_/.test(s.id); }); if (n && typeof tagsBuild === 'function') tagsBuild(); } catch (e) {}
    if (n) evn('mdep:quiet:' + room() + ':' + n); return n; }
  NS.mdepQuiet = mdepQuiet;
  /* never a silent knockout on a depot post (Erik's street rule): the strike always opens the fight */
  var noKO = 0;
  if (typeof ambFx === 'function') { var fx0 = ambFx; ambFx = function (side, d) { return fx0.call(this, side, noKO ? Math.max(d, -1) : d); }; }
  function nearPost(r) { var best = null, bd = 1e9; (W.dgF || []).forEach(function (f) { if (!isPost(f) || !f.s) return; var d = Math.hypot(f.s.x - W.ryo.x, f.s.y - W.ryo.y); if (d < bd) { bd = d; best = f; } }); return bd <= (r || 260) ? best : null; }
  if (typeof ambStrike === 'function') { var st0 = ambStrike; ambStrike = function (q, via, sd) {
      if (!isPost(q) || !live()) return st0.apply(this, arguments);
      var side = sd || (typeof ambSide === 'function' ? ambSide(q) : 'back'); NS.strike = { key: q.key, side: side, t: Date.now() };
      evn('strike:' + side + ':' + q.key + ':' + (via || ''));
      noKO = 1; W.wsNoKO = 1; try { return st0.call(this, q, via, sd); } finally { noKO = 0; W.wsNoKO = 0; } }; }
  /* the depot rooms are safe rooms by default; on the stealth main line a man can be jumped (HPC's wing rule, also for the
   * no-argument check acTapUp / opnSnkCtx make, so the tap from behind reaches the Alley Cat) */
  if (typeof ambCtxOk === 'function') { var ac0 = ambCtxOk; ambCtxOk = function (fq) { var D = W.inside && INT[W.inside.id]; if (D && !D.c2lm && live() && nsRoom(D.c2)) { D.c2lm = 1; try { return ac0.apply(this, arguments); } finally { delete D.c2lm; } } return ac0.apply(this, arguments); }; }
  var AC = {};
  if (typeof opnTD === 'function') { var td0 = opnTD; opnTD = function (q) { try { if (isPost(q) && live()) { AC[q.key] = 1; evn('alley:' + q.key); } } catch (e) {} return td0.apply(this, arguments); }; }

  /* ================= Heat (cap 3): spotted / a head-on fight +1, an Alley Cat win -1 ================= */
  function heat() { return Math.max(0, Math.min(3, ST().heat | 0)); }
  function setHeat(v, why) { var s = ST(), h0 = heat(); s.heat = Math.max(0, Math.min(3, v | 0)); if (s.heat !== h0) { sv(); evn('heat:' + h0 + '>' + s.heat + ':' + why); hud(true); } return s.heat; }
  NS.heat = heat; NS.setHeat = setHeat;
  /* the depot opens at the Heat the streets left it (FFF_WST.depotHeat0: the street Alert, capped at 3) */
  function heat0() { var s = ST(); if (s.heat != null) return; var h = 0; try { if (root.FFF_WST && FFF_WST.depotHeat0) h = FFF_WST.depotHeat0() | 0; } catch (e) {} s.heat = Math.max(0, Math.min(3, h)); evn('heat0:' + s.heat); }
  var HOT = {}; /* key -> this incident already counted (spotted then the fight it starts = one Heat) */
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uev0 = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uev0.apply(this, arguments);
      try { if (live() && nsRoom()) { var m;
          if ((m = /^world:hpc:spot:(ns_[a-z]+_\d+)/.exec(k)) && !HOT[m[1]]) { HOT[m[1]] = 1; setHeat(heat() + 1, 'spot:' + m[1]); }
          else if ((m = /^world:hpc:fight:front:(ns_[a-z]+_\d+)/.exec(k)) && !HOT[m[1]]) { HOT[m[1]] = 1; setHeat(heat() + 1, 'front:' + m[1]); }
          else if (/^world:amb2:strike:[a-z]+:front:/.test(k) && NS.strike && NS.strike.side === 'front' && Date.now() - NS.strike.t < 3000 && !HOT[NS.strike.key]) { HOT[NS.strike.key] = 1; setHeat(heat() + 1, 'front:' + NS.strike.key); } } } catch (e) {}
      return r; }; }
  if (typeof onFightEnd === 'function') { var ofe0 = onFightEnd; onFightEnd = function (win, c) { var r = ofe0.apply(this, arguments);
      try { var ks = c ? (c.dgks || (c.dgk ? [c.dgk] : [])) : []; ks.forEach(function (k) { if (!/^ns_/.test(String(k))) return;
          if (win && AC[k] && !HOT[k]) { setHeat(heat() - 1, 'alley:' + k); }
          delete AC[k]; delete HOT[k]; evn('fight:' + (win ? 'won' : 'lost') + ':' + k); }); } catch (e) { evn('err:fe:' + (e && e.message)); }
      return r; }; }

  /* ================= the Heat chip (top right, under the map / menu buttons, styled like the street chip) ================= */
  function css() { if (document.getElementById('nscss')) return; var st = document.createElement('style'); st.id = 'nscss'; st.textContent = [
    '#nsHeat{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 134px);z-index:420;pointer-events:none;font:800 12px/1 system-ui,sans-serif;color:#f4ead2;background:linear-gradient(#3a2a22,#1d1512);border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(255,170,90,.45);padding:6px 9px;display:none;gap:5px;align-items:center}',
    '#nsHeat.on{display:flex}#nsHeat b{font-size:7.5px;letter-spacing:.12em;color:#e8b98c;margin-right:2px}',
    '#nsHeat i{display:block;width:9px;height:12px;border-radius:5px 5px 4px 4px;background:#4a3a32;box-shadow:inset 0 0 0 1px rgba(0,0,0,.5);transition:background .2s,box-shadow .2s}',
    '#nsHeat i.hot{background:linear-gradient(#ffd27a,#ff7a2c 60%,#d6243a);box-shadow:0 0 6px rgba(255,120,40,.85)}',
    '#nsHeat.bump{animation:nsBump .45s ease-out}@keyframes nsBump{0%{transform:scale(1)}35%{transform:scale(1.18)}100%{transform:scale(1)}}',
    '@media (prefers-reduced-motion:reduce){#nsHeat.bump{animation:none}}'].join(''); document.head.appendChild(st); }
  var CHIP = null, lastH = -1, lastOn = null;
  function hud(bump) { try { var show = live() && (nsRoom() || (P5.KEYS || []).indexOf(room()) >= 0);
      if (!CHIP || !CHIP.isConnected) { if (!show) return; css(); var host = document.getElementById('world') || document.body; CHIP = document.createElement('div'); CHIP.id = 'nsHeat'; CHIP.setAttribute('aria-label', 'Heat'); host.appendChild(CHIP); lastH = -1; lastOn = null; }
      var h = heat(); if (h !== lastH) { lastH = h; CHIP.innerHTML = '<b>HEAT</b>' + [0, 1, 2].map(function (i) { return '<i class="' + (i < h ? 'hot' : '') + '"></i>'; }).join(''); }
      if (show !== lastOn) { lastOn = show; CHIP.classList.toggle('on', show); }
      if (bump && show && CHIP.animate) { CHIP.classList.remove('bump'); void CHIP.offsetWidth; CHIP.classList.add('bump'); } } catch (e) { evn('err:hud:' + (e && e.message)); } }
  NS.hud = hud;
  /* room changes: one cheap check inside the existing c2Frame wrap (no loop of our own) */
  var lastK = null;
  if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function (dt) { var r = fr0.apply(this, arguments); try { var k = room(); if (k !== lastK) { lastK = k; hud(); } if (live() && nsRoom(k)) mdepQuiet(); } catch (e) { if (!NS.ferr) { NS.ferr = 1; evn('err:frame:' + (e && e.message)); } } return r; }; }
  evn('ready');
  } catch (eM) { try { ev('world:ns:err:init:' + (eM && eM.message)); console.warn('NS init', eM); } catch (e2) {} }
})(typeof window !== 'undefined' ? window : this);
