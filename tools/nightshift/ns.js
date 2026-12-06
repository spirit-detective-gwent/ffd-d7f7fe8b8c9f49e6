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

  /* ================= b: "Clock Out" (Ryo and Aoi's bond quest; the steps open the shutter) =================
   * 1 Endo (time clock) tells about Kenta  2 free Kenta from the cold store (sneak him out; a cone touching him = Heat +1)
   * 3 cancel the 6:05 on the dispatch-loft radio  4 tie Flip's red rag to the lift chain. No buffs: Masa is NOT weakened by these steps
   * (only mistakes power him up: sirens, hires taken). Keys: Loft key (a bay man), Cold-store key (a crate-stack man), Lift key (the logbook). */
  function CL() { var s = ST(); if (!s.cl || typeof s.cl !== 'object') s.cl = {}; return s.cl; }
  function clStep() { var c = CL(); return c.rag ? 4 : c.six ? 3 : c.kenta === 'out' ? 2 : c.endo ? 1 : 0; }
  NS.CL = CL; NS.clStep = clStep; NS.clDone = function () { return clStep() >= 4; };
  function pv3(o) { return o; } /* scene() resolves { fierce, strategic, balanced } tables with the locked path (Ch1 style) */
  function T3(f, s2, b) { return { fierce: f, strategic: s2, balanced: b }; }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function snd(n, g) { try { if (root.AUDIO && AUDIO.play) AUDIO.play(n, { gain: g == null ? 0.5 : g }); } catch (e) {} }
  var KEYS_ = P5.KEYS || ['dyard', 'dclock', 'dbay', 'dcrate', 'dcold', 'dcage', 'dbike', 'dloft', 'dbreak', 'dtun', 'dman', 'dant', 'dshut'];
  function inDep() { return KEYS_.indexOf(room()) >= 0; }

  /* ---- the radio box: a slim strip, top right, no portrait; it never blocks (auto-fades) ---- */
  function radioCss() { if (document.getElementById('nsRadioCss')) return; var st = document.createElement('style'); st.id = 'nsRadioCss'; st.textContent = [
    '#nsRadio{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 168px);z-index:421;pointer-events:none;max-width:70%;font:700 11px/1.25 system-ui,sans-serif;color:#d8f2d8;background:rgba(14,22,16,.88);border-radius:8px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(120,220,140,.4);padding:5px 8px;opacity:0;transform:translateY(-4px);transition:opacity .2s,transform .2s}',
    '#nsRadio.on{opacity:1;transform:none}#nsRadio b{color:#8fe3a0;letter-spacing:.1em;font-size:8.5px;margin-right:6px}#nsRadio.red{color:#ffd9d4;background:rgba(40,12,12,.9);box-shadow:inset 0 0 0 1.5px rgba(255,90,80,.55)}#nsRadio.red b{color:#ff8a80}'].join(''); document.head.appendChild(st); }
  var radioT = 0;
  function radio(who, text, o) { try { radioCss(); var e = document.getElementById('nsRadio'); if (!e) { e = document.createElement('div'); e.id = 'nsRadio'; e.setAttribute('role', 'status'); (document.getElementById('world') || document.body).appendChild(e); }
      e.innerHTML = '<b>' + esc(who) + '</b>' + esc(text); e.classList.toggle('red', !!(o && o.red)); void e.offsetWidth; e.classList.add('on'); snd('refresh', 0.3);
      clearTimeout(radioT); radioT = setTimeout(function () { e.classList.remove('on'); }, (o && o.ms) || 3600); evn('radio:' + who); } catch (e2) {} }
  NS.radio = radio;

  /* ---- art: Kenta + the three night-run hires (tools/nightshift/paint_crew.py: each his own code-painted jointed figure, real walk / run / idle / sit /
   * kneel / hurt / lying poses, map + fig + a painted-bust portrait in the PT_PAINT slot) ---- */
  function wireWho(id, name, ck) { try { var KS = ['walk', 'run', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down', 'idle', 'sit'];
      KS.forEach(function (sh) { IMG[id + '_' + sh] = wUrl(id + '_' + sh); if (SHC['c2_punk_' + sh] != null) SHC[id + '_' + sh] = SHC['c2_punk_' + sh]; if (typeof SHR !== 'undefined' && SHR['c2_punk_' + sh] != null) SHR[id + '_' + sh] = SHR['c2_punk_' + sh]; });
      SHC[id + '_walk'] = SHC[id + '_run'] = 8; SHC[id + '_idle'] = SHC[id + '_hurt'] = SHC[id + '_kn'] = SHC[id + '_sit'] = 4; if (typeof SHR !== 'undefined') SHR[id + '_idle'] = SHR[id + '_sit'] = 4;
      BW_IDS[id] = 1; C2K[id] = ck; NM[id] = name; PT[id] = id + '_fig';
      if (typeof PT_PAINT === 'object' && typeof PT_HAS === 'object') { PT_PAINT[id] = id; PT_HAS[id + '_neutral'] = 1; } } catch (e) { evn('err:wire:' + id); } }
  /* a seated figure: the _sit sheet (on his milk crate), one still frame per facing; no loop */
  function sitNpc(id, x, y, dir, cls) { var k = C2K[id] || 1.15, s = sprite(id + '_sit', false, k); frameBg(s.el, id + '_sit', 0, dir || 0, SPW * k, SPH * k); s.x = x; s.y = y; s.k = k;
    s.el.classList.add('c2npc', 'ns'); if (cls) s.el.classList.add(cls); s.el.dataset.npc = id; s.nsid = id; s.nsSit = 1; place(s, 0); (W.ints = W.ints || []).push(s); return s; }
  NS.sitNpc = sitNpc;
  wireWho('ns_kenta', 'Kenta', 1.15 * NS.K * 0.96); ['Hiro', 'Taki', 'Jun'].forEach(function (n) { wireWho('ns_hire_' + n.toLowerCase(), n, 1.15 * NS.K); });
  function hireId(who) { return 'ns_hire_' + String(who || 'hiro').toLowerCase(); }
  function mkNpc(id, x, y, fa, cls) { var k0 = C2K[id], s; if (id === 'c2_bosoD') C2K[id] = (k0 || 1.15) * NS.K; try { s = c2Npc(id, x, y, fa == null ? D_ : fa); } finally { if (id === 'c2_bosoD') C2K[id] = k0; } s.el.classList.add('ns'); if (cls) s.el.classList.add(cls); s.el.dataset.npc = id; s.nsid = id; try { if (typeof waddle === 'function') waddle(s, 0, fa == null ? D_ : fa); } catch (e) {} return s; }
  function killN(s) { if (s && s.el && s.el.parentNode) s.el.remove(); if (s) s.gone = 1; }
  /* the 3-man cap (Erik's rule: no room or map group ever holds more than 3 enemies): live posts in this room, so the night-run escorts and the siren men fill only what is left */
  function livePosts() { var S = c2S(); return (W.dgF || []).filter(function (f) { return isPost(f) && !S.f[f.key] && !f.dead && f.s && f.s.el && f.s.el.parentNode; }); }
  NS.livePosts = livePosts;
  NS.roomFoes = function () { var n = livePosts().length; [].slice.call(document.querySelectorAll('.ns.nsescort,.ns.nssiren')).forEach(function (e) { if (e.parentNode) n++; }); return n; };

  /* ---- keys + locked doors ---- */
  var KEYN = { cold: 'Cold-store key', loft: 'Loft key', lift: 'Lift key' };
  function haveKey(k) { return !!CL()['key_' + k]; }
  function giveKey(k, why) { var c = CL(); if (c['key_' + k]) return false; c['key_' + k] = 1; sv(); evn('key:' + k); snd('pickup', 0.7); try { toast(KEYN[k] + ' \u00b7 ' + why); } catch (e) {} return true; }
  NS.giveKey = giveKey; NS.haveKey = haveKey;
  var DOORS = { s2_d_cold: { room: 'dcrate', key: 'cold', line: T3([['ryo', 'Padlocked. The card players have the key.']], [['aoi', 'A padlock. Whoever deals in the crate stacks carries the key.']], [['aoi', 'Locked. The men in the crate stacks must have the key.']]) },
    s2_d_loft: { room: 'dbike', key: 'loft', line: T3([['ryo', 'Chained. A man in the bay has the key.']], [['aoi', 'The loft is chained. The bay crew would carry the key.']], [['aoi', 'Locked. Somebody in the loading bay carries the key.']]) },
    s2_d_ant: { room: 'dman', key: 'lift', line: T3([['ryo', 'Lift gate. Locked.']], [['aoi', 'Lift gate. The key would be with the paperwork.']], [['aoi', 'Locked. Masa keeps the lift key with his paper, maybe.']]) },
    s2_d_shut: { room: 'dant', need: 4, line: T3([['ryo', 'The lift won\u2019t come down. Not yet.']], [['aoi', 'The shutter stays shut until Clock Out is done.']], [['aoi', 'It won\u2019t open. We still have Clock Out to finish.']]) } };
  function doorBlock(a) { var d = DOORS[a]; if (!d || room() !== d.room || !live()) return false;
    if (d.key && haveKey(d.key)) return false; if (d.need && clStep() >= d.need) return false;
    if (busy()) return true; W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {} snd('clash', 0.3); evn('door:locked:' + a); talk(d.line); return true; }
  /* the keys come off the men (a post down, from behind or in a fight) */
  function keyFromFight(ks) { ks.forEach(function (k) { k = String(k);
      if (/^ns_bay_/.test(k)) giveKey('loft', 'off the loading-bay man');
      if (/^ns_crate_/.test(k)) giveKey('cold', 'off the crate-stack man'); }); }

  /* ---- Endo, scared behind the time-clock window (step 1) ---- */
  var ENDO = null;
  function endoPop() { try { var want = live() && room() === 'dclock'; if (!want) { if (ENDO) { killN(ENDO); ENDO = null; } return; }
      if (ENDO && ENDO.el && ENDO.el.parentNode) return; ENDO = mkNpc('nq_depclk', 688, 648, D_, 'nsendo'); } catch (e) { evn('err:endo:' + (e && e.message)); } }
  var ENDO_L = T3([['nq_depclk', '{quiet}Keep your voice down.{/quiet} They don\u2019t look in here. They never look at me.'], ['nq_depclk', 'There\u2019s a kid in the cold store. Kenta. Masa runs him every night, six-oh-five.'], ['nq_depclk', 'The crate-stack men have the padlock key. The bay men have the loft key.'], ['ryo', 'Where do we start?'], ['nq_depclk', 'Get the kid out. Then the radio, then the lift. I\u2019ll keep the clock honest.']],
    [['nq_depclk', '{quiet}Not so loud.{/quiet} Masa counts everything. He doesn\u2019t count me.'], ['nq_depclk', 'Kenta, the delivery kid. Cold store. He rides the six-oh-five run every night.'], ['nq_depclk', 'Padlock key: the crate-stack men. Loft key: the bay men.'], ['aoi', 'Kid first. Then the dispatch radio.'], ['nq_depclk', 'Then the lift. I\u2019ll cover the clock.']],
    [['nq_depclk', '{quiet}Please. Quietly.{/quiet} You\u2019re the first people who looked at me tonight.'], ['nq_depclk', 'There\u2019s a boy in the cold store. Kenta. Masa uses him on the six-oh-five run.'], ['nq_depclk', 'The crate-stack men have the padlock key. The loft key is with the bay men.'], ['aoi', 'We\u2019ll get him out.'], ['nq_depclk', 'Thank you. I\u2019ll mark you down as late. Better than the alternative.']]);
  var ENDO_AGAIN = T3([['nq_depclk', 'The kid. Cold store. Go.']], [['nq_depclk', 'Cold store. The kid is still in there.']], [['nq_depclk', 'Kenta\u2019s still in the cold store. Please.']]);
  function endoTalk() { if (busy()) return true; var c = CL(); W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {}
    if (c.endo) { talk(clStep() >= 4 ? [['nq_depclk', 'Lift is yours. Clock\u2019s honest tonight.']] : ENDO_AGAIN); return true; }
    talk(ENDO_L, function () { c.endo = 1; sv(); evn('clock:1:endo'); try { toast('Clock Out \u00b7 1/4 \u00b7 Endo told you about Kenta'); } catch (e) {} }); return true; }
  NS.endoTalk = endoTalk;

  /* ---- Kenta: cold store -> follows Ryo -> the yard (step 2) ---- */
  var KEN = null, KENR = null, kTick = 0, KFLAG = {};
  function kenAt() { return [800, 575]; }
  function kenPop() { try { var c = CL(), k = room(); var want = live() && inDep() && c.endo && c.kenta !== 'out' && (c.kenta === 'follow' || k === 'dcold');
      if (!want) { if (KEN) { killN(KEN); KEN = null; KENR = null; } return; }
      if (KEN && KEN.el && KEN.el.parentNode && KENR === k) return; if (KEN) killN(KEN); KENR = k; KFLAG = {};
      if (c.kenta === 'follow' && W.ryo) { KEN = mkNpc('ns_kenta', W.ryo.x - 10, W.ryo.y + 50, D_, 'nskenta'); } else { var a = kenAt(); KEN = sitNpc('ns_kenta', a[0], a[1], 0, 'nskenta'); try { var Dd = INT[C2R.dcold]; if (Dd) { Dd.spots = (Dd.spots || []).filter(function (q) { return q.id !== 'ns_kenta'; }); Dd.spots.push({ id: 'ns_kenta', r: [a[0] - 50, a[1] - 150, a[0] + 50, a[1] + 10], at: [a[0], a[1] + 70], face: 3, lab: 'Talk' }); if (typeof tagsBuild === 'function') tagsBuild(); } } catch (e) {} }
    } catch (e) { evn('err:kenta:' + (e && e.message)); } }
  var KEN_L = T3([['ns_kenta', '{quiet}Please don\u2019t shout.{/quiet} Masa keeps me in here between runs. The cold keeps me awake.'], ['ns_kenta', 'Endo sent you? He\u2019s the only one who talks to me.'], ['ryo', 'Stay close behind me. We\u2019re walking you out.'], ['aoi', 'Keep him out of every guard\u2019s light. If a cone catches him, it counts against us.']],
    [['ns_kenta', '{quiet}Quiet. Please.{/quiet} Masa leaves me in here between runs.'], ['ns_kenta', 'Did Endo send you?'], ['aoi', 'He did. Stay behind us and out of the cones.'], ['ryo', 'We take the south way. One room at a time.']],
    [['ns_kenta', '{quiet}Are you real?{/quiet} I thought Masa sent someone to check on me.'], ['ns_kenta', 'Endo said somebody might come.'], ['aoi', 'We\u2019re here to take you home.'], ['ryo', 'Stay right behind us. We keep you out of the light.']]);
  function kenTalk() { if (busy()) return true; var c = CL(); W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {}
    if (c.kenta === 'follow') { talk([['ns_kenta', 'I\u2019m right behind you.']]); return true; }
    talk(KEN_L, function () { c.kenta = 'follow'; sv(); if (KEN && KEN.nsSit) { killN(KEN); KEN = null; KENR = null; kenPop(); } evn('clock:2:follow'); try { toast('Kenta follows you. Keep him out of the cones.'); } catch (e) {} var Dd = INT[C2R.dcold]; if (Dd) Dd.spots = (Dd.spots || []).filter(function (q) { return q.id !== 'ns_kenta'; }); try { if (typeof tagsBuild === 'function') tagsBuild(); } catch (e2) {} }); return true; }
  NS.kenTalk = kenTalk;
  /* he trails Ryo (rides the existing c2Frame wrap, only while following) and a guard's cone that catches him is +1 Heat (once per man per room) */
  function kenTrail(dt) { if (!KEN || !KEN.el || !KEN.el.parentNode || CL().kenta !== 'follow' || !W.ryo || W.dlg || W.cut) return; var r = W.ryo, d = Math.hypot(r.x - KEN.x, r.y - KEN.y);
    if (d > 54) { var sp = Math.min(d - 54, Math.max(40, (r.v ? 260 : 120)) * Math.min(dt || 0.016, 0.05)), a = Math.atan2(r.y - KEN.y, r.x - KEN.x); var nx = KEN.x + Math.cos(a) * sp, ny = KEN.y + Math.sin(a) * sp; try { if (typeof okAt !== 'function' || okAt(nx, ny)) { KEN.x = nx; KEN.y = ny; } else if (okAt(KEN.x, ny)) KEN.y = ny; else if (okAt(nx, KEN.y)) KEN.x = nx; } catch (e) {} KEN.fa = a; try { place(KEN, 0); waddle(KEN, sp, a); } catch (e2) {} }
    else { try { waddle(KEN, 0, KEN.fa || D_); } catch (e) {} } }
  function kenCones() { if (!KEN || CL().kenta !== 'follow' || !nsRoom() || !HPC.V) return; var now = Date.now(); if (kenCones.t && now - kenCones.t < 250) return; kenCones.t = now;
    (W.dgF || []).forEach(function (f) { if (!isPost(f) || !f.s || f.gone || f.downed || KFLAG[f.key] || f.skSpot) return; var p = f.skPost || {}, v = HPC.V[p.pose] || HPC.V.smoke, rr = v.r * (HPC.VK || 1.5), dx = KEN.x - f.s.x, dy = KEN.y - f.s.y;
        if (Math.hypot(dx, dy) > rr) return; var da = Math.atan2(dy, dx) - (f.skLook || 0); da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > v.a * Math.PI / 180) return;
        try { if (typeof losClear === 'function' && !losClear(f.s.x, f.s.y, KEN.x, KEN.y, okAt)) return; } catch (e) {}
        KFLAG[f.key] = 1; setHeat(heat() + 1, 'kenta:' + f.key); try { bubbleOn(f.s, '?'); toast('A cone caught Kenta. +1 Heat.'); } catch (e2) {} snd('alert', 0.4); }); }
  /* the yard: Flip's Punks walk him home (step 2 done) */
  function kenOut() { var c = CL(); if (c.kenta === 'out' || !KEN || busy() || room() !== 'dyard') return; c.kenta = 'out'; sv(); W.cut = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {}
    var r0 = W.ryo, py = Math.max(560, r0.y - 170); try { KEN.x = r0.x + 46; KEN.y = r0.y - 24; place(KEN, 0); waddle(KEN, 0, -D_); } catch (e0) {}
    var p1 = mkNpc('c2_punk', r0.x - 120, py, 0, 'nsflip'), p2 = mkNpc('c2_punk', r0.x + 150, py, Math.PI, 'nsflip'); evn('clock:2:out');
    var L = T3([['c2_punk', 'Flip says that\u2019s our kid now. Come on, Kenta. Home.'], ['ns_kenta', 'Thank you. Tell Endo\u2026 I\u2019ll be back for him.'], ['ryo', 'Go. We\u2019re not done in here.']], [['c2_punk', 'Flip sent us for the kid. Walk him home, boys.'], ['ns_kenta', 'Thank you. Endo\u2019s still in there.'], ['aoi', 'We know. Go.']], [['c2_punk', 'Flip says the kid\u2019s ours to look after now.'], ['ns_kenta', 'Thank you. I won\u2019t forget this.'], ['aoi', 'Go home. Sleep.']]);
    W.cut = false; talk(L, function () { var k = KEN; (W.c2a = W.c2a || []).push({ s: k, tx: 800, ty: 1110, sp: 160, fa: D_, done: function () { try { k.el.style.transition = 'opacity .35s'; k.el.style.opacity = '0'; } catch (e) {} later(400, function () { killN(k); }); } });
      [p1, p2].forEach(function (q, i) { (W.c2a = W.c2a || []).push({ s: q, tx: 800 + (i ? 60 : -60), ty: 1110, sp: 170, fa: D_, done: function () { later(200, function () { killN(q); }); } }); }); KEN = null; KENR = null;
      try { toast('Clock Out \u00b7 2/4 \u00b7 Kenta is out'); } catch (e) {} radio('GATE', 'Who left the cold store open?', { ms: 3000 }); }); }

  /* ---- the 6:05 (step 3, dispatch loft) and Flip's red rag (step 4, the lift chain) ---- */
  var SIX_L = T3([['', 'Ryo thumbs the dispatch key. The radio crackles: \u201csix-oh-five, lift, no stops.\u201d'], ['ryo', '{quiet}Six-oh-five is cancelled. Nobody rides tonight.{/quiet}', { hype: 1 }], ['aoi', 'That\u2019s his whole night, gone from the board.']], [['', 'Aoi reads the board. Ryo thumbs the dispatch key: \u201csix-oh-five, lift, no stops.\u201d'], ['aoi', 'Cancel it from the loft. Clean code, no name.'], ['ryo', 'Done. It\u2019s off the schedule.']], [['', 'The radio crackles: \u201csix-oh-five, lift, no stops.\u201d'], ['aoi', 'Cancel it. Nobody rides that train tonight.'], ['ryo', 'Done. No more runs.']]);
  function sixTry() { var c = CL(); if (!live() || room() !== 'dloft' || c.six || clStep() < 2) return false; if (busy()) return true; W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {}
    talk(SIX_L, function () { c.six = 1; sv(); evn('clock:3:six'); radio('LIFT', '\u2026Who cancelled the boss\u2019s run?', { red: 1, ms: 4200 }); try { toast('Clock Out \u00b7 3/4 \u00b7 The 6:05 is cancelled'); } catch (e) {} }); return true; }
  var RAG_L = T3([['', 'Ryo ties Flip\u2019s red rag to the lifting chain. It hangs like a flag.'], ['ryo', 'When the seal comes off, Flip\u2019s crew knows where to walk in.'], ['aoi', 'Then we finish it.']], [['', 'Ryo knots Flip\u2019s red rag round the lifting chain, high where it can be seen.'], ['aoi', 'When Masa\u2019s seal comes off, they\u2019ll know which door.'], ['aoi', 'Then we finish it.']], [['', 'Ryo ties Flip\u2019s red rag to the lifting chain.'], ['aoi', 'That\u2019s the signal. Flip will know.'], ['aoi', 'Then we finish it.']]);
  function ragTry() { var c = CL(); if (!live() || room() !== 'dant' || c.rag || clStep() < 3) return false; if (busy()) return true; W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {}
    talk(RAG_L, function () { c.rag = 1; sv(); evn('clock:4:rag'); snd('place', 0.7); try { toast('Clock Out \u00b7 4/4 \u00b7 The shutter is open'); } catch (e) {} hud(); }); return true; }

  /* ---- the five lore pieces (Goda's caption-card style, "n / 5"); they ride the depot's existing Look objects ---- */
  var LORE = { 'md_i_dbike_bike': { n: 1, cap: 'THE OLD CORNER', sub: 'A creased photo tucked in the bike tank: young Masa leaning on a corner vending machine, a pager on his belt.', lines: T3([['', 'A creased photo tucked behind the tank badge. Young Masa, a pager on his belt, slouched against a corner vending machine.'], ['aoi', 'He started out selling on a corner.']], [['', 'A creased photo behind the tank badge: young Masa on a corner, pager on his belt.'], ['aoi', 'He started out selling on a corner.'], ['ryo', 'And never stopped.']], [['', 'A creased photo behind the tank badge: young Masa, a pager on his belt, on a street corner.'], ['aoi', 'He started out selling on a corner.']]) },
    'md_i_dcage_cage': { n: 2, cap: 'THE LABORER\u2019S HARD HAT', sub: 'His first site helmet. \u201cMASA \u00b7 LABORER.\u201d A cash envelope is taped inside.', lines: T3([['', 'A scuffed first helmet: \u201cMASA \u00b7 LABORER.\u201d A cash envelope is taped inside the shell.'], ['ryo', 'New job. Same side business.']], [['', 'His first site helmet, \u201cMASA \u00b7 LABORER.\u201d A cash envelope taped inside.'], ['ryo', 'New job. Same side business.'], ['aoi', 'He built the habit on site.']], [['', 'His first site helmet, \u201cMASA \u00b7 LABORER,\u201d a cash envelope taped inside.'], ['ryo', 'New job. Same side business.']]) },
    'md_i_dclock_window': { n: 3, cap: 'THE FOREMAN\u2019S PLAQUE', sub: '\u201cFOREMAN \u00b7 MASA.\u201d Every time card under it is stamped the same purple.', lines: T3([['', 'A brass plaque: \u201cFOREMAN \u00b7 MASA.\u201d Under it, every time card is stamped in the same purple.'], ['aoi', 'His seal\u2019s on every man here. They don\u2019t work for the site. They work for him.']], [['', 'The plaque reads \u201cFOREMAN \u00b7 MASA.\u201d Every card beneath is stamped the same purple.'], ['aoi', 'His seal\u2019s on every man here. They don\u2019t work for the site. They work for him.'], ['ryo', 'Then the seal is the job.']], [['', 'The plaque reads \u201cFOREMAN \u00b7 MASA.\u201d Every card is stamped in the same purple.'], ['aoi', 'His seal\u2019s on every man here. They work for him, not the site.']]) },
    'md_i_dman_ledger': { n: 4, cap: 'THE LOGBOOK', sub: 'Every load signed \u201cM.\u201d The gray crates signed nothing. Last page: \u201cMan in a hat. Brought the medallion. Took it.\u201d', lines: T3([['', 'Every load is signed \u201cM.\u201d The gray crates are signed nothing. On the last page, in the same square hand: \u201cMan in a hat. Brought the medallion. Took it.\u201d'], ['ryo', 'Nobody made him. He chose it.'], ['', 'A brass key is taped under the cover. LIFT.']], [['', 'Every load signed \u201cM.\u201d The gray crates, nothing. Last page: \u201cMan in a hat. Brought the medallion. Took it.\u201d'], ['ryo', 'Nobody made him. He chose it.'], ['', 'A brass key is taped under the cover. LIFT.']], [['', 'Every load signed \u201cM.\u201d The gray crates, nothing. Last page: \u201cMan in a hat. Brought the medallion. Took it.\u201d'], ['ryo', 'Nobody made him. He chose it.'], ['', 'A brass key is taped under the cover. LIFT.']]), key: 'lift' },
    'md_i_dtun_rails': { n: 5, cap: 'THE 6:05', sub: 'A chalk tally by the rail: one mark for every night the 6:05 carried gray crates up the line.', lines: T3([['', 'A chalk tally scratched by the rail. One mark for every night the six-oh-five has carried gray crates up the line. The marks run off the wall.'], ['aoi', 'That\u2019s his racket. That\u2019s all of him.'], ['ryo', 'Now the shutter.']], [['', 'A chalk tally by the rail: a mark for every night the six-oh-five carried gray crates up the line.'], ['aoi', 'That\u2019s his racket. That\u2019s all of him. Now the shutter.']], [['', 'A chalk tally by the rail: a mark for every night the six-oh-five ran gray crates up the line.'], ['aoi', 'That\u2019s his racket. That\u2019s all of him.'], ['ryo', 'Now the shutter.']]) } };
  NS.LORE = LORE;
  function loreN() { return Object.keys(ST().lore || {}).length; }
  NS.loreN = loreN;
  function loreLook(a) { var L = LORE[a]; if (!L || busy()) return true; var s = ST(); s.lore = s.lore || {}; var first = !s.lore[a]; s.lore[a] = 1; sv(); evn('lore:' + L.n + ':' + (first ? 'new' : 'again'));
    try { if (typeof glintSeen === 'function') glintSeen('md:' + a); } catch (e) {} W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e1) {}
    var ov = document.createElement('div'); ov.id = 'nqlore'; ov.innerHTML = '<div class="nql1"><b>' + esc(L.cap) + '</b></div><div class="nql2"><i>' + esc(L.sub) + '</i></div><em>' + loreN() + ' / 5</em>'; document.body.appendChild(ov); try { if (root.AUDIO && root.AUDIO.interactSfx) root.AUDIO.interactSfx({ gain: 0.8 }); else snd('pickup', 0.6); } catch (e2) {}
    later(1100, function () { talk(L.lines, function () { ov.classList.add('out'); later(260, function () { ov.remove(); }); if (L.key) giveKey(L.key, 'taped under the logbook');
        if (first && loreN() === 5) { try { say && 0; } catch (e) {} later(500, function () { talk([['aoi', 'That\u2019s all five. That\u2019s all of him.']]); }); } }); }); return true; }

  /* ---- action routing (outermost c2ActC: our spots first, then the locked doors, then the lore objects) ---- */
  if (typeof c2ActC === 'function') { var ca0 = c2ActC; c2ActC = function (k, a) {
      try { if (on() && a) { var A = String(a);
          if (DOORS[A] && doorBlock(A)) return true;
          if (LORE[A] && nailsRun()) return loreLook(A);
          if (live() && A === 's2_depot_shop' && room() === 'dclock') return endoTalk();
          if (live() && A === 'ns_kenta') return kenTalk();
          if (live() && A === 'md_i_dloft_radio' && sixTry()) return true;
          if (live() && A === 'md_i_dant_hooks' && ragTry()) return true; } } catch (e) { evn('err:act:' + (e && e.message)); }
      return ca0.apply(this, arguments); }; }

  /* ---- journal rows + the pin ride the existing quest (cq2_s2_depot "Masa's Medallion") ---- */
  var CLROWS = [['Hear Endo at the time clock', 'dclock', 'The window in the first corridor off the yard.'], ['Free Kenta from the cold store', 'dcold', 'Cold-store key off a crate-stack man. Walk him to the yard.'], ['Cancel the 6:05 from the dispatch loft', 'dloft', 'Loft key off a loading-bay man.'], ['Tie Flip\u2019s red rag to the lift chain', 'dant', 'Lift key under the logbook in the manifest office.']];
  function jrows() { var n = clStep(); return CLROWS.map(function (r, i) { return [r[0], i < n]; }); }
  NS.jrows = jrows;
  if (typeof c2QDetail === 'function') { var qd0 = c2QDetail; c2QDetail = function (id, o) { var r = qd0.apply(this, arguments); try { if (id === 'cq2_s2_depot' && nailsRun() && r && !sealed()) { var n = clStep(); r.steps = [['Clock Out', n >= 4]].concat(jrows()).concat([['Beat Masa at the lift shutter', false]]); r.prog = n >= 4 ? 'The shutter is open. Masa is waiting.' : CLROWS[n][2]; r.rich = r.steps.map(function (x, i) { return { lab: x[0], state: x[1] ? 'ok' : 'pend' }; }); } } catch (e) {} return r; }; }
  /* the pin: the next Clock Out room; from another depot room the next door on the way (the depot is a tree of rooms) */
  var UP = { dclock: 'dyard', dbay: 'dyard', dcrate: 'dbay', dcold: 'dcrate', dcage: 'dcold', dbike: 'dbay', dloft: 'dbike', dbreak: 'dloft', dtun: 'dbreak', dman: 'dtun', dant: 'dman', dshut: 'dant' };
  var DOORAT = { 'dyard>dclock': [1181, 388], 'dyard>dbay': [1331, 388], 'dbay>dcrate': [1325, 875], 'dbay>dbike': [275, 875], 'dcrate>dcold': [1368, 388], 'dcold>dcage': [1325, 875], 'dbike>dloft': [831, 388], 'dloft>dbreak': [1368, 388], 'dbreak>dtun': [1368, 388], 'dtun>dman': [1394, 388], 'dman>dant': [1331, 388], 'dant>dshut': [800, 425] };
  var CHAIN = function (r) { var c = [r]; while (UP[r]) { r = UP[r]; c.unshift(r); } return c; };
  function hop(from, to) { var a = CHAIN(from), b = CHAIN(to), i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; if (a.length > i) return { exit: true }; return { door: DOORAT[a[i - 1] + '>' + b[i]] }; }
  var SPOTID = { dclock: ['s2_depot_shop', 'Endo', [688, 975]], dcold: ['ns_kenta', 'Kenta', [800, 645]], dyard: [null, 'Yard', [800, 940]], dloft: ['md_i_dloft_radio', 'Dispatch radio', [260, 830]], dant: ['md_i_dant_hooks', 'Lifting chain', [1180, 990]] };
  function spotAt(k) { var d = SPOTID[k], D = INT[C2R[k]], q = d[0] && D && (D.spots || []).filter(function (z) { return z.id === d[0]; })[0]; return q ? [q.at[0], q.at[1], d[1]] : [(d[2] || [800, 800])[0], (d[2] || [800, 800])[1], d[1]]; }
  function nsTgt() { try { if (!live() || !inDep() || sealed()) return null; var n = clStep(); if (n >= 4) return null; var c = CL(), goal;
      if (n === 0) goal = 'dclock'; else if (n === 1) goal = c.kenta === 'follow' ? 'dyard' : 'dcold'; else if (n === 2) goal = 'dloft'; else goal = 'dant'; var here = room(), sp = spotAt(goal), loc = 'Masa\u2019s Medallion \u00b7 Clock Out \u00b7 ' + sp[2];
      if (here === goal) return { x: sp[0], y: sp[1] - 60, lab: sp[2], loc: loc, room: here };
      var h = hop(here, goal); if (h.exit) return { x: 800, y: 1080, lab: 'Back out', loc: loc, room: here }; return { x: h.door[0], y: h.door[1], lab: sp[2], loc: loc, room: here }; } catch (e) { return null; } }
  NS.nsTgt = nsTgt;
  if (typeof c2LocksT === 'function') { var lt0 = c2LocksT; c2LocksT = function () { try { var t = nsTgt(); if (t) return t; } catch (e) {} return lt0.apply(this, arguments); }; }
  if (typeof c2QT === 'function') { var qt0 = c2QT; c2QT = function () { try { var t = nsTgt(); if (t) return t; } catch (e) {} return qt0.apply(this, arguments); }; }

  /* ---- night-run hires: a radio call, two Riders walk him to the lift; get between them or let them pass.
   * Taken = gone for good (not dead, never back, Masa +5 HP each in the fight tier); saved = he walks home. ---- */
  var HIRES = ['Hiro', 'Taki', 'Jun'];
  function hires() { var s = ST(); if (!s.hires || typeof s.hires !== 'object') s.hires = {}; return s.hires; }
  NS.hires = hires; NS.taken = function () { var h = hires(); return HIRES.filter(function (n) { return h[n] === 'taken'; }).length; };
  NS.gone = function () { var h = hires(); return HIRES.filter(function (n) { return h[n] === 'taken'; }); };
  var RUN = null;
  function nextHire() { var h = hires(); for (var i = 0; i < HIRES.length; i++) if (!h[HIRES[i]]) return HIRES[i]; return null; }
  function askCss() { if (document.getElementById('nsAskCss')) return; var st = document.createElement('style'); st.id = 'nsAskCss'; st.textContent = '#nsAsk{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);z-index:430;display:flex;gap:10px;justify-content:center;padding:0 12px}#nsAsk button{flex:1;max-width:170px;font:800 14px/1.15 system-ui,sans-serif;color:#fff;background:linear-gradient(#3b4a7a,#232c4c);border:2px solid #0d0b0e;border-radius:12px;padding:12px 8px;box-shadow:0 3px 0 #0d0b0e}#nsAsk button.go{background:linear-gradient(#c8402e,#8e2418)}'; document.head.appendChild(st); }
  function nightRun(who) { who = who || nextHire(); if (!who || RUN || busy() || !inDep()) return false; var k = room(); if (k === 'dyard' || k === 'dshut') return false; var nEsc = Math.min(2, 3 - livePosts().length); if (nEsc < 1) { evn('run:full:' + k); return false; } RUN = { who: who, room: k }; evn('run:call:' + who);
    radio('DISPATCH', who.toUpperCase() + '. Night run. Lift.', { red: 1, ms: 5200 }); var r = W.ryo, side = r.x < 800 ? 1 : -1, y = Math.min(960, Math.max(560, r.y + 10));
    var h = mkNpc(hireId(who), 800 - side * 300, y, side > 0 ? 0 : Math.PI, 'nshire'), all = [h]; RUN.esc = nEsc;
    if (nEsc >= 1) all.push(mkNpc('c2_bosoD', 800 - side * 360, y - 8, side > 0 ? 0 : Math.PI, 'nsescort')); if (nEsc >= 2) all.push(mkNpc('c2_bosoD', 800 - side * 240, y + 8, side > 0 ? 0 : Math.PI, 'nsescort')); RUN.n = all; evn('run:escort:' + nEsc);
    all.forEach(function (q) { (W.c2a = W.c2a || []).push({ s: q, tx: 800 + side * 680, ty: y, sp: 70, fa: side > 0 ? 0 : Math.PI, done: function () { RUN && RUN.n && RUN.n.indexOf(q) >= 0 && resolve('pass'); } }); });
    askCss(); var box = document.createElement('div'); box.id = 'nsAsk'; box.innerHTML = '<button class="go" data-a="between">Get between them</button><button data-a="pass">Let them pass</button>'; (document.getElementById('world') || document.body).appendChild(box);
    box.addEventListener('click', function (ev0) { var b = ev0.target.closest && ev0.target.closest('button'); if (b) resolve(b.dataset.a); }); return true; }
  NS.nightRun = nightRun;
  function clearRun() { if (!RUN) return; (RUN.n || []).forEach(killN); (W.c2a || []).length && (W.c2a = (W.c2a || []).filter(function (q) { return !q.s || !q.s.nsid || (!/^ns_hire/.test(q.s.nsid) && q.s.nsid !== 'c2_bosoD'); })); var b = document.getElementById('nsAsk'); if (b) b.remove(); }
  function resolve(how) { if (!RUN) return; var R = RUN, hh = hires(); var b = document.getElementById('nsAsk'); if (b) b.remove();
    if (how === 'pass') { hh[R.who] = 'taken'; sv(); evn('run:taken:' + R.who); clearRun(); RUN = null; hud(true); try { toast(R.who + ' is taken on the run. Gone from the depot. His hard-hat hook is empty.'); } catch (e) {} radio('LIFT', R.who + ' aboard. Six-oh-five rolling.', { red: 1 }); return; }
    evn('run:between:' + R.who); var ne = R.esc || 2, keys = ['ns_run_' + R.who + '_a', 'ns_run_' + R.who + '_b'].slice(0, ne); clearRun(); var pos = [['c2_boso', W.ryo.x - 60, W.ryo.y - 40], ['c2_boso', W.ryo.x + 60, W.ryo.y - 40]].slice(0, ne); R.fight = 1;
    try { FFFcall(function () { fight(['c2_boso', 'c2_boso'].slice(0, ne), false, { dg: 'c2', dgk: keys[0], dgks: keys, s2: 1, s2sh: 1, nsrun: R.who, c2pos: pos }); }); } catch (e) { evn('err:run:fight:' + (e && e.message)); RUN = null; } }
  function FFFcall(fn) { W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {} fn(); }
  if (typeof onFightEnd === 'function') { var ofe1 = onFightEnd; onFightEnd = function (win, c) { var r = ofe1.apply(this, arguments);
      try { if (c && c.nsrun) { var hh = hires(), who = c.nsrun; if (win) { hh[who] = 'saved'; evn('run:saved:' + who); var HL = { Hiro: 'They had my name on a clipboard. I signed up to stack boxes.', Taki: 'Second week on the job. Nobody said anything about the lift.', Jun: 'I don\u2019t even know where that train goes. Thank you.' };
          later(1100, function () { var go = function () { if (busy()) return later(700, go); talk([[hireId(who), HL[who] || 'Thank you.'], ['ryo', 'Go home. Don\u2019t come back tonight.']], function () { try { toast(who + ' is free. He walks home.'); } catch (e) {} }); }; go(); }); } else { hh[who] = 'taken'; evn('run:taken:' + who + ':lost'); } sv(); RUN = null; hud(true); }
        var ks = c ? (c.dgks || (c.dgk ? [c.dgk] : [])) : []; if (win && ks.length) keyFromFight(ks); } catch (e) { evn('err:fe2:' + (e && e.message)); } return r; }; }

  /* the night runs: while the 6:05 is still on the board a radio call fires the first time you enter these rooms (one run per room, one timer, no loop) */
  NS.autoRun = true; var RUNROOMS = { dcrate: 0, dbike: 1, dloft: 2 };
  function runSoon() { var k = room(); if (!NS.autoRun || !live() || !(k in RUNROOMS) || !CL().endo || CL().six) return; var s = ST(); s.runSeen = s.runSeen || {}; if (s.runSeen[k]) return; s.runSeen[k] = 1; sv();
    later(2600, function () { if (room() !== k || RUN) return; if (busy()) { later(2500, function () { if (room() === k && !RUN && !busy() && live() && !CL().six) nightRun(); }); return; } nightRun(); }); }
  /* ---- room pops + the one cheap frame check ---- */
  if (typeof c2Pop === 'function') { var pop1 = c2Pop; c2Pop = function () { var r = pop1.apply(this, arguments); try { if (on()) { endoPop(); kenPop(); if (RUN && RUN.room !== room() && !RUN.fight) resolve('pass'); runSoon(); } } catch (e) {} return r; }; }
  if (typeof c2Frame === 'function') { var fr1 = c2Frame; c2Frame = function (dt) { var r = fr1.apply(this, arguments); try { if (on() && live() && inDep()) { if (KEN) { kenTrail(dt); kenCones(); kenOut(); } else if (CL().endo && CL().kenta !== 'out' && (CL().kenta === 'follow' || room() === 'dcold')) kenPop(); } } catch (e) { if (!NS.ferr2) { NS.ferr2 = 1; evn('err:frame2:' + (e && e.message)); } } return r; }; }
  /* a won post fight also hands over the keys (Alley Cat or front): covered in onFightEnd above */


  /* ================= c: the Siren + 5-man pincer, Masa's tiers, the medallion, the takeover ================= */
  function sirens() { return ST().sirens | 0; }
  NS.sirens = sirens;
  function tier() { var n = sirens(), t = NS.taken(); return (n >= 2 || t >= 2) ? 'lockdown' : (n >= 1 || t >= 1) ? 'alerted' : 'normal'; }
  NS.tier = tier;
  function chHp(id, d) { try { var CH = root.ENGINE && ENGINE.chars && ENGINE.chars(); return ((CH && CH[id] && CH[id].hp) | 0) || d; } catch (e) { return d; } }
  var GB = function () { return typeof GROUP3_HP === 'number' ? GROUP3_HP : 6; };

  /* ---- Siren: Heat 3 = lockdown. A red wash for a few seconds, and five Riders close in from both sides (3 on the map, 2 more on round 2). ---- */
  function redCss() { if (document.getElementById('nsRedCss')) return; var st = document.createElement('style'); st.id = 'nsRedCss'; st.textContent = '#nsRed{position:absolute;inset:0;z-index:419;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(200,20,20,0) 35%,rgba(200,20,20,.5) 100%);opacity:0;animation:nsRedP .8s ease-in-out 4}@keyframes nsRedP{0%{opacity:0}45%{opacity:1}100%{opacity:0}}'; document.head.appendChild(st); }
  var SIR = null;
  function siren() { try { if (!live() || !inDep() || SIR) return false; var k = room(); if (k === 'dyard' || k === 'dshut') { setHeat(2, 'siren:safe'); return false; }
      if (busy()) { NS.sirenTry = (NS.sirenTry | 0) + 1; if (NS.sirenTry < 8) later(1500, siren); return false; } NS.sirenTry = 0;
      var s = ST(); s.sirens = (s.sirens | 0) + 1; sv(); var n = s.sirens; SIR = { n: n, room: k }; evn('siren:' + n); snd('alert', 0.7);
      redCss(); var w = document.getElementById('world') || document.body, red = document.createElement('div'); red.id = 'nsRed'; w.appendChild(red); later(3400, function () { if (red.parentNode) red.remove(); });
      radio('GATE', 'Siren! Lockdown. Everybody to ' + (NAMES_[k] || 'the room') + '.', { red: 1, ms: 3600 });
      var r = W.ryo, y = Math.min(980, Math.max(600, r.y)), L = Math.max(300, r.x - 330), R = Math.min(1300, r.x + 330), keys = ['ns_sir_' + n + '_a', 'ns_sir_' + n + '_b', 'ns_sir_' + n + '_c'], fa = [0, 0, Math.PI];
      var lp = livePosts().slice(0, 3), spots = [[L, y - 30, 0], [L - 10, y + 30, 0], [R, y, Math.PI]], men = spots.slice(0, 3 - lp.length).map(function (q) { return mkNpc('c2_bosoD', q[0], q[1], q[2], 'nssiren'); }); SIR.n2 = men; SIR.posts = lp.map(function (f) { return f.key; }); keys = keys.slice(0, men.length).concat(SIR.posts); evn('siren:men:' + men.length + '+posts:' + lp.length); var fired = 0;
      function fire() { if (fired) return; fired = 1; if (busy() && !W.dgFight) { fired = 0; later(500, fire); return; } men.forEach(killN); (W.c2a = (W.c2a || []).filter(function (q) { return !q.s || !q.s.el || q.s.el.parentNode; })); W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {}
        try { fight(['c2_boso', 'c2_boso', 'c2_boso'], false, { dg: 'c2', dgk: keys[0], dgks: keys, s2: 1, s2sh: 1, nssiren: n, c2pos: [['c2_boso', L, y], ['c2_boso', L - 10, y + 30], ['c2_boso', R, y]],
            joinIn: { id: 'c2_boso', round: 2, n: 2, nm: (typeof NM !== 'undefined' && NM.c2_boso) || 'Rider', line: 'Two more Riders close in from behind.' } }); } catch (e) { SIR = null; evn('err:siren:fight:' + (e && e.message)); } }
      men.forEach(function (q, i) { (W.c2a = W.c2a || []).push({ s: q, tx: r.x + (i < 2 ? -50 : 50), ty: r.y + (i === 1 ? 24 : i === 0 ? -24 : 0), sp: 130, fa: fa[i], done: function () { fire(); } }); }); later(2600, fire); return true; } catch (e) { SIR = null; evn('err:siren:' + (e && e.message)); return false; } }
  NS.siren = siren;
  var NAMES_ = { dbay: 'the loading bay', dcrate: 'the crate stacks', dbike: 'the bike bay', dclock: 'the time clock', dcold: 'the cold store', dcage: 'the parts cage', dloft: 'the loft', dbreak: 'the break room', dtun: 'the spur', dman: 'the manifest office', dant: 'the lift' };
  /* Heat 3 -> Siren; the siren fight over -> Heat back to 1 (Overtime: every crew +3 HP per Siren, see the fight hook) */
  var setHeat0 = setHeat; setHeat = function (v, why) { var h0 = heat(), r = setHeat0.apply(this, arguments); try { if (r >= 3 && h0 < 3 && live() && !/^siren/.test(String(why || ''))) later(700, siren); } catch (e) {} return r; }; NS.setHeat = setHeat;

  /* ---- the fight hook: Overtime (+3 HP per Siren on every depot crew), the siren pair, and Masa's tiers at the shutter ---- */
  /* HPC (FFF_HPC) owns every Chapter 2 fight HP and clears ctx.toughHp, so bonuses ride ctx.nsBonus (+ HP per foe, nsJoin for the joiners) and are added after HPC has written the table */
  function fightHook() { if (typeof fight !== 'function') return; var f0 = fight;
    fight = function (grp, boss, ctx) { try { if (ctx && on() && live()) { var n = sirens(), isNs = ctx.dgk && /^ns_/.test(String(ctx.dgk));
          if (ctx.nssiren) { var pl = n > 1 ? (n - 1) * 3 : 0; ctx.nsBonus = grp.map(function () { return pl; }); ctx.nsJoin = pl; NS.last = { ids: grp.slice(), ctx: ctx, kind: 'siren' }; }
          else if (isNs && !ctx.nsrun && n > 0) { ctx.nsBonus = grp.map(function () { return 3 * n; }); ctx.nsJoin = 3 * n; evn('overtime:' + ctx.nsBonus.join(',')); NS.last = { ids: grp.slice(), ctx: ctx, kind: 'post' }; }
          else if (ctx.s2k === 's2_sh') { var t = tier(), tk = NS.taken(), vet = t === 'lockdown' ? 3 : 0, extra = 3 * n + vet;
            if (t !== 'normal') { grp = ['mb2_depot', 'c2_boso', 'c2_boso'];
              ctx.joinIn = { id: 'c2_boso', round: 2, n: t === 'lockdown' ? 2 : 1, nm: (typeof NM !== 'undefined' && NM.c2_boso) || 'Rider', line: t === 'lockdown' ? 'Two veterans come through the shutter door.' : 'Another Rider steps in.' }; if (t === 'lockdown') ctx.foeOpen = 1; }
            ctx.nsBonus = grp.map(function (id, i) { return i === 0 ? 5 * tk : extra; }); ctx.nsJoin = extra;
            ctx.nstier = t; NS.last = { ids: grp.slice(), ctx: ctx, kind: 'masa:' + t }; evn('masa:' + t + ':' + ctx.nsBonus.join(',')); } } } catch (e) { evn('err:fighthook:' + (e && e.message)); }
      return f0.call(this, grp, boss, ctx); };
    var U = root.FFF_UI; if (U && typeof U.startMatch === 'function') { var sm1 = U.startMatch; U.startMatch = function (me, story) { var r = sm1.apply(this, arguments);
        try { var c = story && story.ctx; if (c && c.nsBonus && U.ST && U.ST.b && U.ST.b.grp) { var b = U.ST.b, nb = c.nsBonus; b.grp.forEach(function (s, i) { var a = nb[i] | 0; if (a) { s.max = (s.max | 0) + a; s.hp = (s.hp | 0) + a; } });
            if (b.joinIn && c.nsJoin && !b.joinIn.nsB) { b.joinIn.hp = (b.joinIn.hp | 0) + c.nsJoin; b.joinIn.nsB = 1; } evn('bonus:' + b.grp.map(function (s) { return s.max; }).join(',')); if (typeof U.render === 'function') try { U.render(false); } catch (eR) {} } } catch (e) { evn('err:bonus:' + (e && e.message)); } return r; }; } }
  fightHook();
  if (typeof onFightEnd === 'function') { var ofe3 = onFightEnd; onFightEnd = function (win, c) { var r = ofe3.apply(this, arguments);
      try { if (c && c.nssiren) { var S0 = SIR; SIR = null; if (S0 && S0.n2) S0.n2.forEach(killN); if (win && S0 && S0.posts && S0.posts.length) { var SF = c2S().f; S0.posts.forEach(function (k) { SF[k] = 1; }); (W.dgF || []).forEach(function (f) { if (S0.posts.indexOf(f.key) >= 0) { f.dead = 1; if (f.s && f.s.el && f.s.el.parentNode) f.s.el.remove(); if (f.skCone && f.skCone.parentNode) f.skCone.remove(); } }); sv(); } setHeat(1, 'siren:over'); evn('siren:over:' + (win ? 'won' : 'lost')); if (win) radio('GATE', 'Lockdown over. Heat is down. They are still looking.', { red: 1, ms: 3500 }); } } catch (e) { evn('err:fe3:' + (e && e.message)); } return r; }; }

  /* ---- Masa: evil by choice, no friendly pick, no regular-guy line, no memory. The medallion (the wisp + smoke are kept) ---- */
  var VO = P5.VO || {}, VO0 = { shutter: VO.shutter };
  function ptab(o) { var r = {}; ['fierce', 'strategic', 'balanced'].forEach(function (p) { r[p] = o(p); }); return r; }
  if (VO.shutter) { Object.defineProperty(VO, 'shutter', { configurable: true, enumerable: true, get: function () { var t = nailsRun() ? tier() : 'normal', o = VO0.shutter, op = t === 'normal' ? ['You took my kid. You killed my run. You put my men on the floor. Now you\u2019re on my schedule.'] : ['You rang my bell. I heard. You took my kid, you killed my run. Now you\u2019re on my schedule.'];
      if (!nailsRun()) return o; return ptab(function (p) { return op.map(function (l) { return ['mb2_depot', l]; }).concat(((o && o[p]) || []).slice(1)); }); } }); }
  function wonTab() { return ptab(function (p) { var wl = [['', '<p class="dim">Masa slumps against the shutter. A thread of dark smoke lifts off his coverall and is gone. He doesn\u2019t blink at it.</p>'], ['mb2_depot', 'Take it. It\u2019ll still be mine when you put it down.']];
      if (p === 'fierce') return wl.concat([['ryo', 'It\u2019s not yours anymore. Neither is the yard.'], ['aoi', 'The medallion. Take it.']]);
      if (p === 'strategic') return wl.concat([['aoi', 'The logbook has his hand on every page. He knew exactly what he was signing.'], ['ryo', 'Then we finish it. The medallion first.']]);
      return wl.concat([['ryo', 'Nobody did this to him. He signed for it.'], ['aoi', 'Then he can wake up and live with it. The medallion.']]); }); }
  var WONG = 0;
  function patchVO() { if (!P5.VO) return; var v = P5.VO, oldWon = v.wonFight; try { Object.defineProperty(v, 'wonFight', { configurable: true, enumerable: true, get: function () { if (!nailsRun()) return oldWon || []; try { if (root.FFF_DSP && FFF_DSP.mapWisp) FFF_DSP.mapWisp(['mb2_depot'], 'depot'); } catch (e) {} return wonTab(); } }); } catch (e) { evn('err:vo:' + e.message); }
    v.taken = ptab(function (p) { return [['', 'Masa stays on the floor, breathing, a long way from awake. The yard\u2019s alarm gives one last cough and quits.']]; });
    ['leave', 'notes', 'help'].forEach(function (k) { v[k] = v.taken; }); /* row 77 cut: the old Leave / Notes / Help picks and their fate art are gone */
    v.emptyShutDone = [['', 'The lift shutter is empty. The cardboard he lay on is still warm.'], ['', '<p class="dim">The depot radio mutters: \u201cMasa woke up and walked.\u201d</p>']]; }
  patchVO();
  /* the medallion scene runs on the existing takeSeal: it never asks the old pick (a 'taken' fate is preset), and its Ch2 "stand down" line is Nails' now */
  function presetFate() { try { if (nailsRun() && E().masaFate !== 'taken') { E().masaFate = 'taken'; sv(); } } catch (e) {} }
  if (typeof onFightEnd === 'function') { var ofe4 = onFightEnd; onFightEnd = function (win, c) { try { if (c && c.s2k === 's2_sh' && win && nailsRun()) presetFate(); } catch (e) {} return ofe4.apply(this, arguments); }; }
  if (typeof scene === 'function') { var sc0 = scene; scene = function (who, lines) { var a = [].slice.call(arguments); try { if (nailsRun() && Array.isArray(lines)) a[1] = lines.map(function (l) { if (l && l[0] === 'ryo' && /stand down now\.$/.test(String(l[1] || '')) && inDep()) { evn('standdown:rewritten'); return ['ryo', 'Same men. Nails\u2019 jackets now. They answer to him.']; } return l; }); } catch (e) {} return sc0.apply(this, a); }; }

  /* ---- nobody is freed: after the medallion the crew stay possessed and move into Nails' hold ---- */
  var HELD = ['Nails says the dock stays quiet. So it stays quiet.', 'New boss. Same shift. I\u2019m on the clock.', 'I count the crates. Then I count them again.', 'Nobody leaves the yard without Nails\u2019 word.', 'Nails\u2019 jacket now. Those are the orders.', 'Gate stays shut. Nails\u2019 orders.', 'I work. That\u2019s all there is to do.', 'Keep moving. The boss is watching.'];
  function heldCrew() { try { var M = root.FFF_MDEP; if (!M || !M.crew || !on() || !sealed() || E().run_fac !== 'arc') return; var n = 0;
      (M.crew() || []).forEach(function (q, i) { if (!q || q.gone) return; var line = HELD[(i * 3 + (q.mdI | 0) + String(q.mdK || '').length) % HELD.length];
        if (q.mdPair) { q.mdLines = [['c2_boso', 'Your deal.'], ['c2_boso', 'Nails\u2019 orders. We finish the hand.']]; if (Array.isArray(q.mdOff)) q.mdOff = [['c2_boso', 'Kettle\u2019s for the night shift.'], ['c2_boso', 'Nails\u2019 orders. Drink and sit.']]; }
        else { q.mdLine = line; if (q.mdOff) q.mdOff = line; } q.nsHeld = 1; n++; }); if (n) evn('held:' + room() + ':' + n); } catch (e) { evn('err:held:' + (e && e.message)); } }
  NS.heldCrew = heldCrew;

  /* ---- the takeover: the whole Masa territory turns Nails' colour on the Map, then Aoi's reworked pick ---- */
  if (typeof BOND_Q === 'object' && typeof BOND_TXT === 'object') {
    BOND_Q.c2_masa_after = { q: '<b>Aoi asks</b><p>The medallion is off the shutter. The Riders haven\u2019t moved. Jackets on, eyes empty. Nails\u2019 hold now. What do we do about them?</p>',
      o: { fierce: ['Let Nails keep them. They\u2019re his to answer for', 'Fierce'], strategic: ['Count them. Names, shifts, who answers to whom', 'Strategic'], balanced: ['Remember their faces. We come back for them', 'Compassionate'] } };
    var LD = { fierce: [['{LEAD}', '{shout}Let Nails keep them. They\u2019re his to answer for.{/shout}', { hype: 1 }]], strategic: [['{LEAD}', '{brisk}Count them. Names, shifts, who answers to whom.{/brisk}']], balanced: [['{LEAD}', '{slow}Remember their faces. We come back for them.{/slow}']] };
    var PT_ = { fierce: { fierce: 'Good. Fewer questions for us.', strategic: 'Keep your list. Nails will want one too.', balanced: '{quiet}Not tonight.{/quiet} But I\u2019ll remember too.' },
      strategic: { fierce: 'That\u2019s how it ends up. We still know where they stand.', strategic: 'I\u2019ll write it in the margin. Every name.', balanced: 'Faces, then names. I\u2019ll keep the list.' },
      balanced: { fierce: '{quiet}Nails keeps them.{/quiet} I\u2019ll watch the door.', strategic: 'Names first. Faces after.', balanced: '{quiet}We will.{/quiet} All of them.' } };
    var T = { _mx: 1, _noReact: 1 }; ['fierce', 'strategic', 'balanced'].forEach(function (o) { T[o] = {}; ['fierce', 'strategic', 'balanced'].forEach(function (p) { T[o][p] = LD[p].concat([['{PARTNER}', PT_[o][p]]]); }); }); BOND_TXT.c2_masa_after = T; }
  var TKW = 0;
  function takeover() { try { var s = ST(); if (s.takeover || !nailsRun() || !sealed()) return; if (busy() || document.getElementById('nqsting') || W.c2busy) { if (TKW++ < 40) later(900, takeover); return; } s.takeover = 1; sv(); evn('takeover:start');
      W.cut = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {}
      var Lx = T3([['aoi', 'The medallion is off. Look at them. Nobody blinked.'], ['ryo', 'Same men. Different boss.'], ['aoi', 'Nails\u2019 hold. Every Rider in this yard answers to him now.']], [['aoi', 'The medallion is off. Look at the Riders. They haven\u2019t moved.'], ['aoi', 'It\u2019s not a break. It\u2019s a transfer. They\u2019re Nails\u2019 men now.'], ['ryo', 'Same men, new boss.']], [['aoi', 'Ryo. They\u2019re still standing there. They didn\u2019t wake up.'], ['ryo', 'No. They answer to Nails now.'], ['aoi', 'The whole yard does.']]);
      W.cut = false; talk(Lx, function () { try { if (root.FFF_TURFMAP) paintMasa(); } catch (e) { evn('err:turf:' + (e && e.message)); } later(300, function () { try { bondAsk('c2_masa_after', function (L2) { if (L2 && L2.length) talk(L2, endT); else endT(); }); } catch (e) { evn('err:bond:' + (e && e.message)); endT(); } }); }); } catch (e) { evn('err:takeover:' + (e && e.message)); } }
  function endT() { var s = ST(); s.takeoverDone = 1; sv(); heldCrew(); evn('takeover:done'); try { if (typeof FFF_NS.onTakeover === 'function') FFF_NS.onTakeover(); } catch (e) {} }
  NS.takeover = takeover;
  /* Masa's territory = the four streets + the freight yard, all in Nails' colour (FFF_TURFMAP; guarded: the module may not be in this tree) */
  function paintMasa() { var TM = root.FFF_TURFMAP; if (!TM || !TM.capture) return 0; var n = 0;
    try { if (TM.register && !(TM.def && TM.def('dp'))) TM.register('dp', { name: 'Freight Yards', r: [4180, 3780, 4900, 3900], from: 'w', glyph: '\u7d05', color: '214,36,58' }); } catch (e) { evn('err:turf:reg'); }
    ['br', 'mi', 'qy', 'ap'].forEach(function (id) { try { if (!(TM.isCaptured && TM.isCaptured(id))) { TM.capture(id); n++; } } catch (e) {} });
    try { if (TM.paint) TM.paint('dp', { ms: 1000, done: function () {} }); else TM.capture('dp'); n++; } catch (e) { evn('err:turf:paint'); }
    ST().turfPainted = 1; evn('turf:painted:' + n); return n; }
  NS.paintMasa = paintMasa;
  /* the yard's radio on the next visit, and the held crew's lines on every depot pop */
  if (typeof c2Pop === 'function') { var pop3 = c2Pop; c2Pop = function () { var r = pop3.apply(this, arguments); try { if (on() && sealed() && nailsRun() && inDep()) { heldCrew(); if (room() === 'dyard' && ST().takeoverDone && !ST().wakeSaid) { ST().wakeSaid = 1; sv(); later(1800, function () { if (room() === 'dyard') radio('GATE', 'Masa woke up and walked.', { red: 1, ms: 4800 }); }); } } } catch (e) {} return r; }; }
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uev1 = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uev1.apply(this, arguments); try { if (k === 'world:s2p5:done' && nailsRun() && sealed() && !ST().takeover) later(1200, takeover); } catch (e) {} return r; }; }


  /* ================= milestone d (1): the takeover hands off to Nails' debrief =================
   * FFF_TKQ already owns the debrief slot after Masa's medallion (NB.d1, briefDue()==1, the arcade marker, the 'NAILS' ORDERS' banner).
   * Night Shift rewrites those lines: the medallion is turned in and locked away, Nails is paranoid about every rival boss's people,
   * and the next job comes from the one constant NS.NEXT_TARGET ('sento' = Goda's bathhouse). NB.d1 has a setter (the waga-stealth unseen line), so plain assignment keeps it. */
  var NEXT = NS.NEXT = {
    sento: { boss: 'G\u014dda', place: 'his bathhouse', crew: 'Hustlers', banner: 'Kitsune Udon first.',
      E: [['mb2_arcade', 'G\u014dda next. His Hustlers think that bathhouse is neutral water.'], ['mb2_arcade', 'Nothing\u2019s neutral. Start at Kitsune Udon. Take the corner and the west follows. Then you walk into his bathhouse.'],
          ['mb2_arcade', 'And his people? Same as Masa\u2019s. I want every one of them where I can see them.'], ['n13flip', 'Udon corner. I\u2019ll text when the shutter goes up.']] },
    game: { boss: 'Jin', place: 'his Game Center', crew: 'Syndicate', banner: 'Chuo-d\u014dri first.',
      E: [['mb2_arcade', 'Jin next. He thinks he\u2019s the house.'], ['mb2_arcade', 'Chuo-d\u014dri first, then his floor. And his dealers come under my lights like the rest.']] }
  };
  NS.nextTarget = function () { return NEXT[NS.NEXT_TARGET] || NEXT.sento; };
  var D1 = [['', '<p class="dim">Nails turns Masa\u2019s medallion over under the booth lamp. For a moment the light on it goes purple.</p>'],
    ['mb2_arcade', 'Masa\u2019s medallion. And his yard.'], ['mb2_arcade', 'His Riders. Where are they?'], ['ryo', 'Still in their jackets. They answer to you now.'],
    ['mb2_arcade', 'Good. I want them where I can see them. Every one.'], ['mb2_arcade', 'A boss goes down, his people don\u2019t. They wait. They remember who they used to answer to.'],
    ['aoi', 'So you keep them close.'], ['mb2_arcade', '{slow}Closer than that.{/slow} My yard. My lights. My clock.'],
    ['', '<p class="dim">He doesn\u2019t hand it back. He carries it through the curtain into the back room. A key turns. Then another.</p>'],
    ['mb2_arcade', 'It stays in the box. One slot for every boss. One\u2019s full now.']];
  var D1R = { fierce: [['ryo', 'Fill the rest yourself, then.'], ['mb2_arcade', 'No. You fill them. I watch.']],
    strategic: [['ryo', 'A box in your back room is the first place the coat will look.'], ['mb2_arcade', 'Let him look. Then I\u2019ll know his face.']],
    balanced: [['ryo', 'Masa\u2019s crew never chose any of this.'], ['mb2_arcade', 'Nobody chooses. They answer. Now they answer to me.']] };
  var A1 = [['ryo', '{quiet}He locked it away like it was already his.{/quiet}'], ['aoi', 'The purple, in his hands again. Same as Masa\u2019s men.'],
    ['ryo', 'He doesn\u2019t want the streets. He wants people he can watch.'], ['aoi', 'Then we keep counting the slots. Smile. Walk.']];
  function debriefLines() { var TK = root.FFF_TKQ; if (!TK || !TK.NB) return false; var NB = TK.NB;
    try { NB.d1 = D1.slice(); NB.d1R = D1R; NB.d1E = NS.nextTarget().E.slice(); NB.a1 = A1.slice(); NS.debriefWired = 1; evn('debrief:wired:' + NS.NEXT_TARGET); return true; } catch (e) { evn('err:debrief:' + (e && e.message)); return false; } }
  NS.debriefLines = debriefLines;
  if (nailsRun() || true) debriefLines();
  NS.onTakeover = function () { var s = ST(); if (s.debrief) return; s.debrief = 'due'; sv(); debriefLines(); evn('debrief:due');
    var fl = function (n) { if (W.paused || document.querySelector('#wpause.on,#wpause .c2map')) { if (n < 8) later(1500, function () { fl(n + 1); }); return; } radio('FLIP', 'Nails wants you at the booth. Bring the medallion.', { ms: 4200 }); }; later(2600, function () { fl(0); }); };
  FFF_NS.onTakeover = NS.onTakeover;
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uevD = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uevD.apply(this, arguments);
      try { if (k === 'world:tk:briefed:d1' && nailsRun()) { var s = ST(); s.debrief = 'done'; var e = E(); e.nsShrine = e.nsShrine || {}; e.nsShrine.depot = 1; sv(); evn('debrief:done:' + NS.NEXT_TARGET); evn('shrine:placed:depot'); if (typeof NS.shrineSync === 'function') NS.shrineSync(); } } catch (eD) {} return r; }; }

  /* ================= milestone d (2): Nails' back room and the shrine box =================
   * A new small room behind the toll booth ('nback', door at the booth's right end), open once the depot debrief is done.
   * Canvas2D painted once per state (no loop). The box: black lacquer on a red stand, two padlocks and a chain,
   * one slot per boss medallion in FFF_TKQ.ORDER (Masa, Goda, Jin, and a fourth with no name plate). E().nsShrine[k]=1 fills a slot. */
  var BOX = [1305, 500], BOXS = 0.34, BRW = 1600, BRH = 1125, BACK_ID = 'c2_ns_nback', BACK_DOOR = [3482, 320], SLOTS = ['depot', 'sento', 'game', 'arcade'],
      SLOTN = { depot: 'MASA', sento: 'G\u014cDA', game: 'JIN', arcade: '' };
  function shrineState() { var e = E(), m = e.nsShrine || {}; return SLOTS.map(function (k) { return m[k] ? 1 : 0; }); }
  NS.shrine = shrineState;
  function backOpen() { var e = E(); return nailsRun() && !!(e.nsShrine && e.nsShrine.depot); }
  function backDef() { if (INT[BACK_ID]) return INT[BACK_ID]; C2R.nback = BACK_ID;
    INT[BACK_ID] = { id: BACK_ID, n: 'Nails\u2019 back room', w: BRW, h: BRH, src: 'world/ns_nback.paint', tiles: 1, cell: 15, dg: 'c2', c2: 'nback', deep: 1, safe: 1, mus: 'c2night', nq: 1,
      open: [[160, 470, 1440, 1062], [725, 1062, 875, 1125]], 'in': [800, 1010, 3], back: [800, 1010, 3],
      block: [[160, 470, 470, 640], [1170, 470, 1440, 600]], spots: [{ id: 'ns_back_exit', r: [719, 1062, 881, 1125], at: [800, 1060], face: 0, lab: 'Arcade' },
        { id: 'ns_shrine', r: [1270, 468, 1340, 520], at: [1305, 670], face: 3, lab: 'Box' }, { id: 'ns_back_desk', r: [1170, 520, 1440, 620], at: [1200, 670], face: 3, lab: 'Ledger' }] };
    INT[BACK_ID].base = INT[BACK_ID].block; try { TAGS_IN[BACK_ID] = {}; } catch (e) {} return INT[BACK_ID]; }
  backDef();
  try { var AMBX = root.FFF_AMB_X = root.FFF_AMB_X || {}; AMBX.nback = { top: 'rgba(255,190,120,.10)', bot: 'rgba(20,18,30,.30)', rain: 0, motes: 5, steamN: 0, lamps: [[1385, 470, '255,214,150', 60, 0.24, 'lamp']] }; } catch (eA) {}
  function pR(g, x, y, w, h, f, lw) { g.fillStyle = f; g.fillRect(x, y, w, h); if (lw !== 0) { g.strokeStyle = '#1a1220'; g.lineWidth = lw || 4; g.strokeRect(x, y, w, h); } }
  function pE(g, x, y, rx, ry, f, lw) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (f) { g.fillStyle = f; g.fill(); } if (lw !== 0) { g.strokeStyle = '#1a1220'; g.lineWidth = lw || 3; g.stroke(); } }
  function pT(g, t, x, y, px, col) { g.font = '900 ' + px + 'px "Noto Sans CJK JP",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); }
  function paintBack(cv, st) { cv.width = BRW; cv.height = BRH; var g = cv.getContext('2d'), i, x; g.lineJoin = g.lineCap = 'round';
    /* walls: dark plywood panels, a strip of red neon spill from the booth curtain */
    pR(g, 0, 0, BRW, 470, '#2b2228', 0); for (i = 0; i < 9; i++) pR(g, 120 + i * 152, 60, 148, 400, i % 2 ? '#3a2d33' : '#342830', 3);
    var gr = g.createLinearGradient(0, 380, 0, 470); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = gr; g.fillRect(0, 380, BRW, 90);
    pR(g, 0, 455, BRW, 18, '#1d161b', 0);
    /* floor: worn lino tiles */
    pR(g, 0, 470, BRW, BRH - 470, '#4a4246', 0); for (i = 0; i < 12; i++) for (x = 0; x < 17; x++) if ((i + x) % 2) pR(g, x * 100 - 20, 470 + i * 56, 100, 56, '#433b40', 0);
    g.strokeStyle = 'rgba(20,14,20,.35)'; g.lineWidth = 2; for (i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 470 + i * 56); g.lineTo(BRW, 470 + i * 56); g.stroke(); }
    /* side walls */
    g.fillStyle = '#231b20'; g.beginPath(); g.moveTo(0, 0); g.lineTo(140, 60); g.lineTo(140, 470); g.lineTo(0, 1125); g.closePath(); g.fill(); g.beginPath(); g.moveTo(BRW, 0); g.lineTo(BRW - 140, 60); g.lineTo(BRW - 140, 470); g.lineTo(BRW, 1125); g.closePath(); g.fill();
    /* the curtain doorway (bottom) back to the booth */
    pR(g, 700, 1062, 200, 63, '#7a1424', 3); for (i = 0; i < 5; i++) pR(g, 704 + i * 39, 1064, 34, 60, i % 2 ? '#8e1c2e' : '#a32436', 0);
    /* left: stacked cash boxes and an arcade cabinet shell; right: Nails' desk, lamp, ledger, phone */
    pR(g, 170, 330, 120, 300, '#1f2a44', 4); pR(g, 186, 352, 88, 70, '#0b0f1a', 3); pR(g, 190, 440, 80, 30, '#3a4a70', 3); pT(g, 'GAME', 230, 500, 26, '#e04060');
    for (i = 0; i < 3; i++) pR(g, 310, 560 - i * 46, 140, 44, '#5b4636', 4); pT(g, '\u00a5', 380, 515, 26, '#d9c27a');
    pR(g, 1170, 470, 270, 120, '#5a3b2a', 4); pR(g, 1170, 590, 24, 50, '#3e281c', 3); pR(g, 1416, 590, 24, 50, '#3e281c', 3);
    pR(g, 1178, 492, 36, 44, '#e8dfc8', 3); g.strokeStyle = '#8b8170'; g.lineWidth = 2; for (i = 0; i < 3; i++) { g.beginPath(); g.moveTo(1183, 503 + i * 11); g.lineTo(1209, 503 + i * 11); g.stroke(); }
    pE(g, 1418, 474, 20, 7, '#2a2a2a', 3); pR(g, 1415, 420, 6, 54, '#2a2a2a', 0); g.fillStyle = '#e0b84a'; g.beginPath(); g.moveTo(1392, 428); g.lineTo(1444, 428); g.lineTo(1430, 402); g.lineTo(1406, 402); g.closePath(); g.fill(); g.strokeStyle = '#1a1220'; g.lineWidth = 3; g.stroke();
    var lg = g.createRadialGradient(1380, 480, 0, 1380, 480, 200); lg.addColorStop(0, 'rgba(255,214,120,.26)'); lg.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = lg; g.fillRect(1165, 250, 440, 440);
    /* Punk red: two posters */
    pR(g, 300, 120, 110, 150, '#c8283a', 3); pT(g, 'PUNKS', 355, 190, 24, '#fff2e0'); pR(g, 1190, 120, 110, 150, '#d6243a', 3); pT(g, '\u738b', 1245, 195, 64, '#1a1220');
    /* the holder: a SMALL black lacquer jewelry box on the desk (no stand, no chain), lid open, four small recesses */
    paintBox(g, BOX[0], BOX[1], BOXS, st);
    return cv; }
  /* ---- the medallions: Gouki's medallion (Ch1: the gray coat's token, a small black disc warm as a coal, ringed with carved marks, one cut backwards, a faint glow)
   * one size for all four = Gouki's in-game disc (the .c2seal ring: 44px glow around a 28px body); each boss only changes the tint of the glow ---- */
  var MED_D = 14, GLOW = { depot: [160, 110, 255], sento: [90, 200, 210], game: [235, 100, 190], arcade: [235, 70, 70] };
  /* goda-arc merge (Erik Dec 6): smooth black coal disc, rings and marks carved INTO the face (no rim teeth), one mark backwards, a clearly visible soft glow in the boss tint */
  function paintMedal(g, cx, cy, s, rgb, back) { var r = MED_D / 2 * s, lw = function (v) { return Math.max(0.5, v * s); }, i;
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
  NS.paintMedal = paintMedal;
  /* one jewelry box: body + open lid tilted back, four recesses; s = scale (1 = in the room, ~5 = the close-up) */
  function paintBox(g, cx, cy, s, st) { var w = 84 * s, h = 26 * s, x0 = cx - w / 2, y0 = cy - h / 2, i;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(cx, y0 + h + 2 * s, w * 0.54, 3.5 * s, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = Math.max(0.6, 1.3 * s); g.strokeStyle = '#1a1220'; g.fillStyle = '#26202c'; g.beginPath(); g.moveTo(x0 + 3 * s, y0 - 17 * s); g.lineTo(x0 + w - 3 * s, y0 - 17 * s); g.lineTo(x0 + w, y0); g.lineTo(x0, y0); g.closePath(); g.fill(); g.stroke(); /* the open lid */
    g.fillStyle = '#3a1a2a'; g.fillRect(x0 + 6 * s, y0 - 14 * s, w - 12 * s, 11 * s); /* red-lined inside of the lid */
    g.fillStyle = '#111017'; g.beginPath(); g.rect(x0, y0, w, h); g.fill(); g.stroke();
    g.fillStyle = '#4a1624'; g.fillRect(x0 + 3 * s, y0 + 3 * s, w - 6 * s, h - 7 * s); /* red velvet bed */
    g.strokeStyle = 'rgba(201,165,74,.8)'; g.lineWidth = Math.max(0.5, 1.2 * s); g.strokeRect(x0 + 1 * s, y0 + 1 * s, w - 2 * s, h - 2 * s); /* gold trim */
    g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x0 + 2 * s, y0 + h - 3 * s, w - 4 * s, 1.5 * s);
    for (i = 0; i < 4; i++) { var mx = cx + (i - 1.5) * 20 * s, my = y0 + h / 2 + 0.5 * s;
      g.beginPath(); g.arc(mx, my, 9 * s, 0, Math.PI * 2); g.fillStyle = '#0a070b'; g.fill(); g.strokeStyle = '#8e6a2e'; g.lineWidth = Math.max(0.5, 1.2 * s); g.stroke();
      if (st[i]) paintMedal(g, mx, my, s, GLOW[SLOTS[i]].join(','), i === 0 ? 3 : (i + 2) % 10); } } 
  NS.paintBox = paintBox;
  NS.paintBack = paintBack;
  var BCV = null, BSIG = '';
  function backPaint() { if (room() !== 'nback') { var o = document.getElementById('nsBackRoom'); if (o) o.remove(); return; }
    var st = shrineState(), sig = st.join(''); if (!BCV || BSIG !== sig) { BCV = paintBack(BCV || document.createElement('canvas'), st); BSIG = sig; evn('shrine:paint:' + sig); }
    var m = document.getElementById('wimap') || document.getElementById('world'); if (!m) return;
    if (BCV.parentNode !== m) { BCV.id = 'nsBackRoom'; BCV.className = 'nqprop'; BCV.style.cssText = 'position:absolute;left:0;top:0;width:' + BRW + 'px;height:' + BRH + 'px;z-index:1;pointer-events:none'; m.insertBefore(BCV, m.firstChild); } }
  NS.shrineSync = function () { BSIG = ''; backPaint(); backDoorSync(); };
  function backDoorSync() { var D = INT.c2_arcade; if (!D || !D.spots) return; var has = D.spots.some(function (q) { return q.id === 'ns_back_door'; }), want = backOpen();
    if (want && !has) D.spots.push({ id: 'ns_back_door', r: [BACK_DOOR[0] - 70, 180, BACK_DOOR[0] + 70, 290], at: [BACK_DOOR[0], BACK_DOOR[1]], face: 3, lab: 'Back room' });
    else if (!want && has) D.spots = D.spots.filter(function (q) { return q.id !== 'ns_back_door'; }); else return; try { if (room() === 'arcade' && typeof tagsBuild === 'function') tagsBuild(); } catch (e) {} }
  /* the close-up: the box and its medallions at ~5x on a dark card, held while the lines play (one canvas, removed after) */
  function closeCss() { if (document.getElementById('nsCloseCss')) return; var st = document.createElement('style'); st.id = 'nsCloseCss'; st.textContent = '#nsClose{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 90px);z-index:420;display:flex;justify-content:center;pointer-events:none;animation:nsClIn .25s ease-out}#nsClose canvas{width:360px;height:260px;border:3px solid #0d0b0e;border-radius:14px;background:#14101a;box-shadow:0 8px 24px rgba(0,0,0,.65)}@keyframes nsClIn{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}'; document.head.appendChild(st); }
  function closeUp(on) { var o = document.getElementById('nsClose'); if (o) o.remove(); if (!on) return; closeCss(); var cv = document.createElement('canvas'); cv.width = 720; cv.height = 520; var g = cv.getContext('2d'), gr = g.createRadialGradient(360, 300, 20, 360, 300, 420); gr.addColorStop(0, '#3a2a30'); gr.addColorStop(1, '#14101a'); g.fillStyle = gr; g.fillRect(0, 0, 720, 520);
    g.fillStyle = '#5a3b2a'; g.fillRect(0, 452, 720, 68); g.fillStyle = 'rgba(255,214,120,.10)'; g.fillRect(0, 452, 720, 6); paintBox(g, 360, 335, 7.4, shrineState()); g.font = '700 22px Georgia,serif'; g.textAlign = 'center'; g.fillStyle = '#c9a54a'; SLOTS.forEach(function (k, i) { g.fillText(SLOTN[k] || '\u2014', 360 + (i - 1.5) * 20 * 7.4, 492); });
    o = document.createElement('div'); o.id = 'nsClose'; o.appendChild(cv); (document.getElementById('world') || document.body).appendChild(o); evn('shrine:closeup'); }
  NS.closeUp = closeUp;
  function shrineLook() { var st = shrineState(), n = st.reduce(function (a, b) { return a + b; }, 0); evn('shrine:look:' + n); closeUp(true);
    talk([['', '<p class="dim">A palm-sized black lacquer box on Nails\u2019 desk, lid thrown back. Four coin-sized recesses in red velvet.</p>'],
      ['', '<p class="dim">' + (n <= 1 ? 'Masa\u2019s medallion sits in the first. A black disc, warm as a coal, ringed with carved marks. One of them is cut backwards. A faint purple breathes off it.' : n + ' recesses are full. Each disc has the same carved ring, the same backwards mark, and its own colour of glow.') + '</p>'],
      ['aoi', '{quiet}The same marks as Gouki\u2019s.{/quiet}'], ['ryo', '{quiet}One recess has no name plate.{/quiet}'], ['aoi', '{quiet}Don\u2019t touch it. He\u2019ll know.{/quiet}']], function () { closeUp(false); }); return true; }
  function backGo(at) { try { W.path = []; if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {} c2Go(at ? 'arcade' : 'nback', at || [800, 1010, 3]); }
  if (typeof c2ActC === 'function') { var caB = c2ActC; c2ActC = function (k, a) { try { var A = String(a || '');
        if (A === 'ns_back_door' && backOpen()) { evn('back:enter'); backGo(); return true; }
        if (A === 'ns_back_exit') { evn('back:exit'); backGo([BACK_DOOR[0], BACK_DOOR[1] + 20, 0]); return true; }
        if (A === 'ns_shrine' && room() === 'nback') return shrineLook();
        if (A === 'ns_back_desk' && room() === 'nback') { talk([['', '<p class="dim">A ledger. Every crew on the map, every name, a tick by the ones already under Punk lights.</p>'], ['ryo', '{quiet}He\u2019s counting people, not streets.{/quiet}']]); return true; } } catch (e) { evn('err:back:' + (e && e.message)); }
      return caB.apply(this, arguments); }; }
  if (typeof c2Pop === 'function') { var popB = c2Pop; c2Pop = function () { var r = popB.apply(this, arguments); try { backDoorSync(); backPaint(); } catch (e) { evn('err:backpop:' + (e && e.message)); } return r; }; }

  /* ================= milestone d (3): the depot as a held base =================
   * After the debrief: Flip's Punks hold the yard, Endo runs the floor from the time clock, the break room heals once per visit
   * (saved hires sit on their milk crates there), a dispatch board hands out small errands, and the spur's hatch is a tunnel
   * shortcut to Nails' back room (and back). Props are small canvases painted once; no loops. */
  function based() { return nailsRun() && sealed() && ST().debrief === 'done'; }
  NS.based = based;
  var BP = {}; /* live base sprites/props for this room */
  function bpClear() { Object.keys(BP).forEach(function (k) { var o = BP[k]; if (o && o.el) killN(o); else if (o && o.parentNode) o.remove(); }); BP = {}; }
  function prop(id, x, y, w, h, fn) { var m = document.getElementById('wimap') || document.getElementById('world'); if (!m) return null; var c = document.createElement('canvas'); c.width = w; c.height = h; c.id = id; c.className = 'nqprop nsprop';
    c.style.cssText = 'position:absolute;left:' + (x - w / 2) + 'px;top:' + (y - h) + 'px;width:' + w + 'px;height:' + h + 'px;z-index:' + (100 + Math.round(y)) + ';pointer-events:none'; var g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; fn(g, w, h); m.appendChild(c); return c; }
  function pBoard(g, w, h) { pR(g, 4, 4, w - 8, h - 8, '#7a5634', 4); pR(g, 14, 14, w - 28, h - 28, '#b98a56', 3); pT(g, 'DISPATCH \u914d\u8eca', w / 2, 30, 18, '#2a1a10');
    var es = ERR, i; for (i = 0; i < es.length; i++) { var x = 30 + i * ((w - 60) / es.length), st = errSt(es[i].k); pR(g, x, 50, (w - 60) / es.length - 12, 70, st === 'paid' ? '#9aa39a' : '#f4ecd8', 2); pE(g, x + 12, 56, 5, 5, '#c8283a', 0);
      g.strokeStyle = '#8b8170'; g.lineWidth = 2; for (var j = 0; j < 3; j++) { g.beginPath(); g.moveTo(x + 8, 76 + j * 12); g.lineTo(x + (w - 60) / es.length - 22, 76 + j * 12); g.stroke(); } if (st === 'paid') pT(g, '\u2713', x + 40, 90, 28, '#2a6a3a'); } }
  function pKettle(g, w, h) { pR(g, 10, h - 46, w - 20, 40, '#3e5a8e', 3); pR(g, 14, h - 34, w - 28, 3, '#2a3e64', 0); g.fillStyle = '#c9ccd0'; g.beginPath(); g.moveTo(w / 2 - 26, h - 46); g.lineTo(w / 2 + 26, h - 46); g.lineTo(w / 2 + 20, h - 86); g.lineTo(w / 2 - 20, h - 86); g.closePath(); g.fill(); g.strokeStyle = '#1a1220'; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.moveTo(w / 2 + 22, h - 70); g.lineTo(w / 2 + 40, h - 84); g.stroke(); g.beginPath(); g.arc(w / 2, h - 92, 12, Math.PI, 0); g.stroke(); pR(g, w / 2 - 34, h - 60, 14, 14, '#f4ecd8', 2); }
  function pHatch(g, w, h) { pR(g, 6, 6, w - 12, h - 12, '#5e646c', 4); pR(g, 18, 18, w - 36, h - 36, '#474c53', 3); for (var i = 0; i < 4; i++) pE(g, [24, w - 24, 24, w - 24][i], [24, 24, h - 24, h - 24][i], 4, 4, '#2a2d31', 0);
    pE(g, w / 2, h / 2, 16, 16, null, 4); g.strokeStyle = '#d6243a'; g.lineWidth = 6; g.beginPath(); g.moveTo(26, h - 30); g.lineTo(w / 2, 30); g.lineTo(w - 26, h - 30); g.stroke(); pT(g, 'PUNKS', w / 2, h - 18, 14, '#ff4a5a'); }
  /* ---- errands ---- */
  var ERR = NS.ERR = [
    { k: 'cold', room: 'dcold', yen: 15, n: 'Count Masa\u2019s crates', d: 'Cold store. Count what\u2019s still in there and come back.' },
    { k: 'spur', room: 'dtun', yen: 15, n: 'Walk the spur', d: 'Check the tunnel hatch on the spur is still shut.' },
    { k: 'ledger', room: 'arcade', yen: 25, n: 'Night ledger to the booth', d: 'Take Endo\u2019s night ledger to Nails\u2019 booth at the arcade.' } ];
  function errS() { var s = ST(); if (!s.err || typeof s.err !== 'object') s.err = {}; return s.err; }
  function errSt(k) { return errS()[k] || ''; }
  function errOn() { var e = errS(); for (var i = 0; i < ERR.length; i++) if (e[ERR[i].k] === 'on' || e[ERR[i].k] === 'done') return ERR[i]; return null; }
  NS.errOn = errOn;
  function errTick() { var a = errOn(); if (!a || errSt(a.k) !== 'on' || room() !== a.room) return; errS()[a.k] = 'done'; sv(); evn('errand:done:' + a.k); try { toast(a.n + ' \u2713 Back to the dispatch board.'); } catch (e) {} }
  function boardOpen() { var a = errOn(); evn('board:open');
    if (a && errSt(a.k) === 'done') { errS()[a.k] = 'paid'; SAVE.items = (SAVE.items | 0) + a.yen; sv(); try { hud(); } catch (e) {} evn('errand:paid:' + a.k); talk([['', '<p class="dim">You pin the slip back on the board, stamped. Endo slides \u00a5' + a.yen + ' across the counter without looking up.</p>']], function () { bpRefresh(); }); return true; }
    if (a) { talk([['', '<p class="dim">Your slip is still up: <b>' + esc(a.n) + '</b>. ' + esc(a.d) + '</p>']]); return true; }
    var open = ERR.filter(function (q) { return !errSt(q.k); });
    if (!open.length) { talk([['', '<p class="dim">The board is empty. Every slip has a stamp on it.</p>']]); return true; }
    var html = '<div class="tw"><p class="q"><b>Dispatch board</b></p>' + open.map(function (q) { return '<p class="vst"><span><b>' + esc(q.n) + '</b> \u00b7 \u00a5' + q.yen + '</span><span>' + esc(q.d) + '</span></p>'; }).join('') + '</div>';
    var btn = [['Not now', null]].concat(open.map(function (q) { return [q.n, function () { errS()[q.k] = 'on'; sv(); evn('errand:take:' + q.k); try { toast('Errand: ' + q.n); } catch (e) {} bpRefresh(); }, 'hot']; }));
    try { dialog(html, btn); } catch (e) { evn('err:board:' + (e && e.message)); } return true; }
  NS.boardOpen = boardOpen;
  /* ---- per-room dressing ---- */
  var BASE_SPOTS = { dyard: [{ id: 'ns_base_punk', r: [560, 560, 720, 720], at: [640, 760], face: 3, lab: 'Talk' }], dclock: [{ id: 'ns_board', r: [1110, 300, 1390, 470], at: [1250, 800], face: 3, lab: 'Board' }],
    dbreak: [{ id: 'ns_break_heal', r: [930, 470, 1070, 630], at: [1000, 690], face: 3, lab: 'Rest' }], dtun: [{ id: 'ns_tunnel', r: [720, 330, 880, 480], at: [800, 560], face: 3, lab: 'Hatch' }] };
  function spotsFor(k) { var D = INT[C2R[k]]; if (!D || !D.spots) return; var want = based() ? (BASE_SPOTS[k] || []) : [], ids = (BASE_SPOTS[k] || []).map(function (q) { return q.id; });
    var cur = D.spots.filter(function (q) { return ids.indexOf(q.id) < 0; }); D.spots = cur.concat(want); }
  NS.SEATS = [[210, 730], [330, 730], [470, 730]]; /* break-room crate seats (feet): blocks there are the side table 150-350 x 470-560, the cot 150-410 x 820-940, the card table 590-870 x 670-790 */
  function bpRefresh() { bpClear(); var k = room(); if (BASE_SPOTS[k]) { spotsFor(k); try { if (typeof tagsBuild === 'function') tagsBuild(); } catch (e) {} } if (!based()) return; var hh = hires();
    if (k === 'dyard') { BP.p1 = mkNpc('c2_punk', 640, 660, D_, 'nsbase'); BP.p2 = mkNpc('c2_punk', 960, 700, L_, 'nsbase'); }
    if (k === 'dyard' && !ST().greeted) later(1500, punkGreet);
    if (k === 'dclock') BP.board = prop('nsBoard', 1250, 470, 300, 150, pBoard);
    if (k === 'dbreak') { BP.kettle = prop('nsKettle', 1000, 640, 120, 120, pKettle); HIRES.forEach(function (n, i) { var st = NS.SEATS[i] || NS.SEATS[0]; if (hh[n] === 'saved') BP['h' + i] = sitNpc(hireId(n), st[0], st[1], 0, 'nsbase'); }); /* v6.5.79: open floor between the side table and the cot, clear of the card table, the lockers and the held men (the old x 1000 seat sat on the lockers) */ }
    if (k === 'dtun') BP.hatch = prop('nsHatch', 800, 480, 140, 130, pHatch);
    if (k === 'nback') BP.hatch2 = prop('nsHatch2', 300, 900, 120, 110, pHatch);
    evn('base:pop:' + k); }
  NS.bpRefresh = bpRefresh;
  (function () { var D = INT[BACK_ID]; if (D && !D.spots.some(function (q) { return q.id === 'ns_hatch'; })) D.spots.push({ id: 'ns_hatch', r: [230, 790, 370, 910], at: [300, 960], face: 3, lab: 'Hatch' }); })();
  /* the first time you come back to the held depot, a Punk at the gate greets you (once per save) */
  function punkGreet() { var s = ST(); if (s.greeted || room() !== 'dyard' || !based()) return; if (busy() || W.c2busy) { if ((NS.greetTry = (NS.greetTry | 0) + 1) < 12) later(1200, punkGreet); return; } s.greeted = 1; sv(); evn('base:greet');
    try { var p = BP.p1, r = W.ryo; if (p && r && typeof waddle === 'function') waddle(p, 0, Math.atan2(r.y - p.y, r.x - p.x)); } catch (e) {}
    talk([['c2_punk', 'Hey. Ryo, right? Flip said you\u2019d be back.'], ['c2_punk', 'Yard\u2019s ours now. Nails\u2019 lights, Nails\u2019 gate. Nobody gets in unless we know the face.'], ['c2_punk', 'Endo\u2019s on the time clock. Board\u2019s by the door. Kettle\u2019s in the break room.'], ['ryo', 'And the Riders?'], ['c2_punk', '{quiet}They stand where we tell them. Don\u2019t stare.{/quiet}']]); }
  NS.punkGreet = punkGreet;
  function healTry() { var s = ST(); if (s.healUsed) { talk([['', '<p class="dim">The kettle\u2019s cold. Somebody already had the last cup this shift.</p>'], ['aoi', 'Next time we come in.']]); return true; }
    s.healUsed = 1; sv(); evn('base:heal'); talk([['', '<p class="dim">Somebody left the kettle on. Ryo sits on a crate for a minute.</p>']], function () { try { c2Heal(0); } catch (e) { SAVE.hp = MAXHP; save(); } }); return true; }
  var BASE_L = { punk: [['c2_punk', 'Flip says the yard\u2019s ours till Nails says different.'], ['c2_punk', 'Those Riders? They do what they\u2019re told now. Creeps me out.'], ['ryo', 'Keep the doors shut. And keep an eye on them.']],
    endo: [['nq_depclk', 'Nails put my name on the time clock. I run the floor now.'], ['nq_depclk', 'Same trains, different man\u2019s clock. Board\u2019s by the door if you want work.'], ['ryo', 'And the break room?'], ['nq_depclk', 'Kettle\u2019s on. One cup a visit. I\u2019m not running a caf\u00e9.']] };
  if (typeof c2ActC === 'function') { var caH = c2ActC; c2ActC = function (k, a) { try { var A = String(a || ''); if (based()) {
          if (A === 'ns_base_punk') { talk(BASE_L.punk); return true; }
          if (A === 'ns_board') return boardOpen();
          if (A === 'ns_break_heal') return healTry();
          if (A === 's2_depot_shop' && room() === 'dclock' && !ST().endoBase) { ST().endoBase = 1; sv(); evn('base:endo'); talk(BASE_L.endo); return true; }
          if (A === 'ns_tunnel') { evn('base:tunnel:in'); backGo2('nback', [300, 990, 0]); return true; } }
        if (A === 'ns_hatch' && room() === 'nback') { if (!based()) { talk([['', '<p class="dim">A steel hatch in the floor, bolted from below.</p>']]); return true; } evn('base:tunnel:out'); backGo2('dtun', [800, 600, 0]); return true; } } catch (e) { evn('err:base:' + (e && e.message)); }
      return caH.apply(this, arguments); }; }
  function backGo2(k, at) { try { W.path = []; if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {} c2Go(k, at); }
  if (typeof c2Enter === 'function') { var enB = c2Enter; c2Enter = function (k) { try { if (k === 'depot' && based()) { ST().healUsed = 0; sv(); evn('base:visit'); } } catch (e) {} return enB.apply(this, arguments); }; }
  if (typeof c2Pop === 'function') { var popH = c2Pop; c2Pop = function () { var r = popH.apply(this, arguments); try { bpRefresh(); errTick(); } catch (e) { evn('err:basepop:' + (e && e.message)); } return r; }; }

  /* ---- d (3): Nails on screen for the debrief. He stands wherever the Nails module put him (FFF_TKQ nailsAt: W.c2n.boss); if Ryo is far
   * (a marker tap from the other end of the arcade, a test jump) he steps up beside him first and the camera follows ---- */
  /* v6.5.79 (Erik): Ryo's debrief spot never lands on Flip (the tk module stands him at the booth, ~110 px left of Nails): the first spot clear of every
     townsperson by 70 px, Aoi's spot (40 px left, 20 down) too */
  function debriefSpot(b) { var C = [[-95, 120], [-10, 125], [30, 130], [-40, 150], [60, 110], [-150, 150]], others = (W.ints || []).filter(function (q) { return q && q.el && q.el.isConnected && q !== b && q.el.classList && q.el.classList.contains('c2npc'); });
    for (var i = 0; i < C.length; i++) { var x = b.x + C[i][0], y = b.y + C[i][1]; if (others.every(function (q) { return Math.hypot(q.x - x, q.y - y) >= 70 && Math.hypot(q.x - (x - 40), q.y - (y + 20)) >= 60; })) return [x, y]; }
    return [b.x + C[0][0], b.y + C[0][1]]; }
  NS.debriefSpot = debriefSpot;
  if (typeof c2LmBoss === 'function') { var lb0 = c2LmBoss; c2LmBoss = function (k) { try { if (k === 'arcade' && nailsRun() && room() === 'arcade' && root.FFF_TKQ && FFF_TKQ.briefDue && FFF_TKQ.briefDue() >= 0 && !W.c2busy && !W.busy) {
          var b = W.c2n && W.c2n.boss, r = W.ryo; if (b && r && Math.hypot(b.x - r.x, b.y - r.y) > 330) { var sp = debriefSpot(b), nx = sp[0], ny = sp[1]; W.path = []; r.v = 0; try { stickEnd(); } catch (e) {} r.x = nx; r.y = ny; try { place(r, 0); } catch (e1) {}
            try { if (W.aoi) { W.aoi.x = nx - 40; W.aoi.y = ny + 20; place(W.aoi, 0); } } catch (e2) {} try { camera(true); } catch (e3) {} evn('debrief:walk_to_nails'); } } } catch (e) { evn('err:nailswalk:' + (e && e.message)); }
      return lb0.apply(this, arguments); }; }
  evn('ready');
  } catch (eM) { try { ev('world:ns:err:init:' + (eM && eM.message)); console.warn('NS init', eM); } catch (e2) {} }
})(typeof window !== 'undefined' ? window : this);
