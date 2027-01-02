/* DSP_BEGIN dark-spirit pass (tools/masadepot) */
/* FFF_DSP (masa-depot, next update): the dark-spirit story pass across the Ch2 bases.
 * Reuses the v4.24 spiritWisp (battle) and c2Smoke / sealSmoke (Ch2) effects; adds nothing that runs on its own.
 * 1) the source (Ban, the Alley Enforcer, the Lane Guards, Kagero) never gets the leaving-spirit wisp or seal smoke;
 * 2) the beaten base boss gets the same wisp on the map as his post-fight lines open, then talks like a regular guy and
 *    half-remembers a man in a hat and coat who offered him a deal (never named before the Tower);
 * 3) after each seal, the crew posts that were beaten come back calm (their own full-body map sprites) with Talk lines.
 * Wraps only. Frame work rides the existing c2Frame (one cheap room / seal check). */
(function (root) {
  try {
  if (typeof c2S !== 'function' || typeof INT === 'undefined' || typeof C2R === 'undefined') { try { ev('world:dsp:skip'); } catch (e0) {} return; }
  var D = root.FFF_DSP = { v: 1 };
  function E() { return c2S().e; }
  function DS() { var e = E(); if (!e.dsp || typeof e.dsp !== 'object') e.dsp = {}; return e.dsp; }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function sv() { try { save(); } catch (e) {} }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy); }
  function N(t) { return ['', '<p class="dim">' + t + '</p>']; }

  /* ---------- 1) the source gets no leaving-spirit effect ---------- */
  var SRC = { enforcer: 1, hb_enf: 1, hb_guard: 1, hb_guard2: 1, c2_boss: 1 };
  function srcId(id) { id = String(id || ''); return !!(SRC[id] || SRC[id.replace(/g$/, '')]); }
  D.srcId = srcId;
  /* spiritWisp / sealSmoke live in the battle closure: apply.py adds a tiny DSP_UI shim there that asks FFF_UI.dspSrc first
   * and exports the untouched wisp as FFF_UI.wisp for the map */
  function srcFight(ST) { try { if (!ST) return false; if (srcId(ST.foe)) return true; var st = ST.story, c = st && st.ctx; if (c && (c.c2ban || c.enfDoom || c.hbF)) return true;
      return !!(st && st.foes && st.foes.length && st.foes.every(srcId)); } catch (e) { return false; } }
  if (root.FFF_UI) root.FFF_UI.dspSrc = srcFight;
  var sw0 = function (r, big, tag) { return root.FFF_UI && root.FFF_UI.wisp ? root.FFF_UI.wisp(r, big, tag) : null; };

  /* ---------- 2) the wisp on the map, over the beaten boss ---------- */
  function bossEl(ids) { var q = null;
    ids.forEach(function (id) { if (q) return; var a = document.querySelectorAll('[data-npc="' + id + '"],[data-who="' + id + '"],[data-mb="' + id + '"]'); if (a.length) q = a[a.length - 1]; });
    if (!q) { var l = document.querySelectorAll('.c2lie'); if (l.length) q = l[l.length - 1]; }
    return q; }
  function mapWisp(ids, key) { var now = Date.now(); if (D['_t' + key] && now - D['_t' + key] < 6000) return; D['_t' + key] = now;
    setTimeout(function () { try { var el = bossEl(ids), r = el && el.getBoundingClientRect(), cx, by;
        if (r && r.width && r.bottom > 0 && r.top < innerHeight) { cx = r.left + r.width / 2; by = r.bottom; }
        else if (W.ryo && W.ryo.el) { var q = W.ryo.el.getBoundingClientRect(); cx = q.left + q.width / 2 + 60; by = q.bottom; } else return;
        var R = { left: cx - 48, width: 96, height: 170, top: by - 170, bottom: by };
        var cv = sw0(R, true, 'map:' + key);
        if (cv) { document.body.appendChild(cv); cv.style.zIndex = 60; }
        ev('world:dsp:wisp:' + key + ':' + (el ? 1 : 0)); } catch (e) { ev('world:dsp:err:wisp:' + (e && e.message)); } }, 60); }
  D.mapWisp = mapWisp;

  /* ---------- the four bosses: a regular guy again, and the man with the deal ---------- */
  var B = {
    sento: { ids: ['mb2_sento'], who: 'mb2_sento',
      w: N('A thin thread of dark smoke lifts off G\u014dda and comes apart in the steam. His shoulders drop.'),
      reg: [['mb2_sento', '\u2026My head\u2019s clear. Like a cold plunge after the hot bath.']],
      mem: [['mb2_sento', 'There was a guest. Late, after closing. Long coat, and he kept his hat on in the steam. Nobody does that.'],
        ['mb2_sento', 'He offered me a deal. The fire never goes out. I said yes before he finished the sentence.'],
        ['mb2_sento', '{slow}I can\u2019t see his face. Only the hat, and the steam.{/slow}']] },
    depot: { ids: ['mb2_depot'], who: 'mb2_depot',
      w: N('Masa slumps against the shutter. A thread of dark smoke lifts off his coverall and is gone. He blinks at his own gloves.'),
      reg: [['mb2_depot', '\u2026Why\u2019m I swinging at kids? I drive a forklift. I sign for crates.']],
      mem: [['mb2_depot', 'There was a man at the gate one night. Raining. Coat buttoned up, water running off his hat brim.'],
        ['mb2_depot', 'Said he had a deal for me. The schedule never stops, and neither do I.'],
        ['mb2_depot', '{slow}I shook on it. His hand was cold. That\u2019s all I\u2019ve got.{/slow}']] },
    game: { ids: ['j6_jin', 'mb2_game'], who: 'mb2_game',
      w: N('Jin lets go of the stick. A thread of dark smoke lifts off him and fades into the neon.'),
      reg: [['mb2_game', '\u2026Huh. My hands stopped shaking. They\u2019ve shaken for a year.']],
      mem: [['mb2_game', 'Some guy fed a coin into my cabinet once. Never touched the stick. Hat low, coat collar up, face lost in the screen glare.'],
        ['mb2_game', 'He said, \u201cWant a deal? You never lose again.\u201d Who says no to that?'],
        ['mb2_game', '{slow}I can still hear the coin drop. I can\u2019t hear his voice anymore.{/slow}']] },
    arcade: { ids: ['mb2_arcade'], who: 'mb2_arcade',
      w: N('Nails sits down hard in the toll booth. A thread of dark smoke lifts off him and is gone.'),
      reg: [['mb2_arcade', '\u2026My feet hurt. How long have I been standing in this booth?']],
      mem: [['mb2_arcade', 'A man walked up to the booth once. Hat, long coat. Didn\u2019t pay the toll. Paid me with a deal instead.'],
        ['mb2_arcade', '\u201cEveryone will pay you.\u201d That\u2019s what he said. I remember the hat. I don\u2019t remember the rest.']] } };
  D.B = B;
  function as(id, L) { return L.map(function (l) { return [id].concat(l.slice(1)); }); }
  function memoDone(k) { var d = DS(); d['mem_' + k] = 1; sv(); ev('world:dsp:memory:' + k);
    if (k === 'depot') { try { if (root.FFF_MDEP && root.FFF_MDEP.memo) root.FFF_MDEP.memo(); } catch (e) {} } }

  /* the shared boss-base flow (every route; the Punk-route bathhouse rows end on Goda's bond question) */
  if (typeof c2BossOut === 'function') {
    var bo0 = c2BossOut;
    c2BossOut = function (k) { var L = bo0.apply(this, arguments);
      try { var b = B[k]; if (!b || !Array.isArray(L)) return L; L = L.slice(); mapWisp(b.ids, k); DS()['out_' + k] = 1;
        var head = [b.w].concat(as(b.who, b.reg)), mem = as(b.who, b.mem);
        var bi = -1; L.forEach(function (l, i) { if (bi < 0 && l && l[0] === '@bond') bi = i; });
        if (bi >= 0) { var mi = -1; L.forEach(function (l, i) { if (mi < 0 && l && l[0] === b.who && /Not the medallion/.test(l[1] || '')) mi = i; });
          Array.prototype.splice.apply(L, [mi >= 0 ? mi : bi, 0].concat(mem)); L = head.concat(L); }
        else L = head.concat(L).concat(mem);
        DS()['mem_' + k] = 1; sv(); ev('world:dsp:out:' + k + ':' + L.length); } catch (e) { ev('world:dsp:err:out:' + (e && e.message)); }
      return L; };
  }
  /* the Punk-route depot (FFF_S2P5) and Jin's game center (FFF_S2P6): their own after-win lines */
  function patchVO(VO, key, k, id) { var x = VO && VO[key]; if (!x || x.__dsp) return; var b = B[k];
    ['fierce', 'strategic', 'balanced'].forEach(function (p) { var L = x[p]; if (!Array.isArray(L)) return;
      var nl = [b.w, L[0]].concat(as(id, b.reg), as(id, b.mem), L.slice(1));
      Object.defineProperty(x, p, { configurable: true, enumerable: true, get: function () { mapWisp(b.ids, k); DS()['out_' + k] = 1; memoDone(k); return nl; } }); });
    try { Object.defineProperty(x, '__dsp', { value: 1 }); } catch (e) {} }
  try { if (root.FFF_S2P5 && FFF_S2P5.VO) patchVO(FFF_S2P5.VO, 'wonFight', 'depot', 'mb2_depot'); } catch (e5) { ev('world:dsp:err:p5'); }
  try { if (root.FFF_S2P6 && FFF_S2P6.VO) patchVO(FFF_S2P6.VO, 'gcWon', 'game', 'j6_jin'); } catch (e6) { ev('world:dsp:err:p6'); }

  /* ---------- 3) after the seal: the crew, calm ---------- */
  /* [room, seal flag, beaten flag(s) that must be set, sprite id, x, y, line] (posts reuse each crew's own full-body map sprite) */
  var CALM = [
    ['sentoU', 'seal_sento', ['nq_u_0'], 'c2_hustler', 1380, 1140, 'I don\u2019t even remember signing up for this. I came here to scrub tiles.'],
    ['sentoK', 'seal_sento', ['nq_k_0'], 'c2_hustler', 1720, 860, 'Feels like waking up in somebody else\u2019s jacket. I\u2019m going home to my mom\u2019s.'],
    ['gc', 'seal_game', null, 'c2_suit', 1000, 535, /* GGD-388 D5 3a: his Talk stand point (y + 56) was inside the medal pusher footprint [960,600,1180,760] */ 'I don\u2019t even remember signing up for this. Jin\u2019s guys handed me a tie, and I just\u2026 wore it.'],
    ['gcback', 'seal_game', null, 'c2_suit', 820, 640, 'Prize safe\u2019s open. Nobody wants the stuff. Funny, I guarded it a year.']];
  Object.keys(C2LM || {}).forEach(function (k) { var L = C2LM[k]; if (k === 'roof' || !L || !L.guards) return;
    var lines = { arcade: ['I don\u2019t even remember signing up for this. I just wanted a cheap jacket.', 'Toll\u2019s off. People just walk through now. Weird how normal it looks.'],
      game: ['Feels like I slept a year standing up.', 'I don\u2019t even remember signing up for this. I came in for one game.'],
      sento: ['The old folks are back in the water. I carried the buckets. Felt right.', 'I don\u2019t even remember signing up for this. Since when do I wear a suit?'],
      depot: ['We\u2019re just loading trucks now. That\u2019s all it ever was.', 'Woke up holding a crowbar. Put it down.'] }[k] || [];
    L.guards.slice(0, 2).forEach(function (g, i) { CALM.push([k, 'seal_' + k, ['lm_' + k + '_' + i], g[0], g[1], g[2], lines[i] || 'Long night.']); }); });
  D.CALM = CALM;
  var CREW = [], lastK = null, lastSeal = '';
  function clear() { CREW.forEach(function (s) { try { if (s.el && s.el.parentNode) s.el.remove(); } catch (e) {} }); CREW = []; }
  function sealSig() { var e = E(); return ['sento', 'depot', 'game', 'arcade'].map(function (k) { return e['seal_' + k] ? 1 : 0; }).join(''); }
  function pop() { clear(); var k = room(); if (!k) return; var e = E(), f = c2S().f || {}, Dk = INT[C2R[k]]; if (!Dk) return;
    Dk.spots = (Dk.spots || []).filter(function (s) { return !/^ds_c_/.test(s.id); });
    CALM.forEach(function (c, j) { if (c[0] !== k || !e[c[1]]) return; if (c[2] && !c[2].every(function (q) { return f[q]; })) return;
      try { var s = c2Npc(c[3], c[4], c[5], Math.PI / 2); s.el.classList.add('dscalm'); s.el.dataset.npc = c[3]; s.dsJ = j; CREW.push(s); if (W.ints) W.ints.push({ el: s.el });
        Dk.spots.push({ id: 'ds_c_' + j, r: [c[4] - 40, c[5] - 150, c[4] + 40, c[5] + 10], at: [c[4], c[5] + 56], face: 3, lab: 'Talk' }); } catch (eN) { ev('world:dsp:err:npc:' + c[3] + ':' + (eN && eN.message)); } });
    try { if (typeof tagsBuild === 'function') tagsBuild(); } catch (eT) {}
    if (CREW.length) ev('world:dsp:calm:' + k + ':' + CREW.length); }
  D.pop = pop; D.crew = function () { return CREW; };
  function calmTalk(j) { var c = CALM[j]; if (!c) return; var s = CREW.filter(function (q) { return q.dsJ === j; })[0];
    try { if (s && typeof c2Face === 'function') c2Face(W.ryo, s.x, s.y); } catch (e) {}
    W.dlg = true; scene(null, [[c[3], c[6]]], function () { W.dlg = false; }); ev('world:dsp:calm:talk:' + j); }
  if (typeof c2ActC === 'function') { var act0 = c2ActC;
    c2ActC = function (k, a) { try { if (a && String(a).indexOf('ds_c_') === 0) { if (!busy()) calmTalk(+String(a).slice(5)); return true; } } catch (e) {} return act0.apply(this, arguments); }; }
  if (typeof c2Frame === 'function') { var fr0 = c2Frame;
    c2Frame = function (dt) { fr0.apply(this, arguments);
      try { var k = room(), sg = sealSig(); if (k !== lastK) { lastK = k; lastSeal = sg; D.rt = 0; setTimeout(pop, 600); return; }
        if (CREW.length && D.rt < 3 && !CREW[0].el.isConnected) { D.rt++; pop(); }
        if (sg !== lastSeal) { lastSeal = sg; setTimeout(function () { if (!busy()) pop(); else D.pend = 1; }, 1200); }
        if (D.pend && !busy()) { D.pend = 0; pop(); } } catch (e) { if (!D.ferr) { D.ferr = 1; ev('world:dsp:err:frame:' + (e && e.message)); } } };
  }
  ev('world:dsp:ready');
  } catch (eM) { try { ev('world:dsp:err:init:' + (eM && eM.message)); console.warn('DSP init', eM); } catch (e2) {} }
})(typeof window !== 'undefined' ? window : this);
/* DSP_END */
/* NSHIFT_BEGIN night-shift (tools/nightshift) */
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
    dbay: [{ key: 'ns_bay_0', id: 'c2_boso', x: 900, y: 840, fa: L_, pose: 'phone' }, { key: 'ns_bay_1', id: 'c2_boso', x: 640, y: 600, fa: D_, pose: 'smoke' }, { key: 'ns_crate_0', id: 'c2_boso', x: 480, y: 640, fa: D_, pose: 'snack' }, { key: 'ns_crate_1', id: 'c2_boso', x: 760, y: 860, fa: U_, pose: 'music' }], /* MASA-REBUILD: the crate stacks are part of the Loading bay */
    dbike: [{ key: 'ns_bike_0', id: 'c2_boso', x: 820, y: 700, fa: R_, pose: 'phone' }, { key: 'ns_bike_1', id: 'c2_boso', x: 640, y: 450, fa: D_, pose: 'smoke' }]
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
  var HOT = {}; /* key -> this sighting is already in the alert window (a fight it starts is the same incident) */
  /* CH12-POLISH: Heat in the depot is a call, not a counter. Getting spotted opens an alert window. Heat rises one
   * rank only after the crew keeps you (the call), or you walk into a man, and a room cannot pay again for AL.cd seconds.
   * Several men spotting you from one doorway share that one rank. Breaking line of sight dumps the call; staying unseen
   * cools a rank; clearing a room before the call completes also cools a rank. */
  var AL = NS.alarm = { t: 0, cool: 0, room: '', seers: 0, paid: {}, roomCd: {}, seen: {} };
  var AL_CD = 14, AL_COOL = 18;
  function alRoom() { try { return room(); } catch (e) { return ''; } }
  function payHeat(why) { var k = alRoom(); if (!live() || !inDep()) return false; if ((AL.roomCd[k] || 0) > 0) return false; if (heat() >= 3) { AL.roomCd[k] = AL_CD; return false; }
    setHeat(heat() + 1, why); AL.paid[k] = 1; AL.t = 0; AL.roomCd[k] = AL_CD; AL.cool = 0; return true; }
  NS.payHeat = payHeat;
  function seerN() { var n = 0; (W.dgF || []).forEach(function (f) { if (!f || f.dead || f.downed || !f.s) return; if (!/^(dp356_|dpw2_|ns_)/.test(String(f.key || ''))) return; if (f.st === 'alert' || f.st === 'chase' || f.skSpot) n++; }); return n; }
  function alarmTick(dt) { if (!live() || !inDep() || W.dgFight) { if (W.dgFight) AL.t = Math.max(0, AL.t - (dt || 0)); return; }
    dt = Math.min(Math.max(dt || 0.016, 0), 0.1); var k = alRoom();
    if (k !== AL.room) { AL.room = k; } /* masa-depot-fixes BF-013: a doorway never cancels an active call-in or the cooling clock; AL.t decays only while unseen */
    Object.keys(AL.roomCd).forEach(function (rk) { if (AL.roomCd[rk] > 0) AL.roomCd[rk] = Math.max(0, AL.roomCd[rk] - dt); });
    var n = seerN(); AL.seers = n;
    if (n > 0) { AL.cool = 0; var need = n >= 3 ? 2.8 : n === 2 ? 3.6 : 4.8; AL.t += dt; if (AL.t >= need) payHeat('call:' + k + ':n' + n); }
    else { AL.t = Math.max(0, AL.t - dt * 2.4); if (k !== 'dclock') { AL.cool += dt; if (AL.cool >= AL_COOL && heat() > 0) { setHeat(heat() - 1, 'los:' + k); AL.cool = 0; AL.roomCd[k] = 6; } } } /* masa-depot-fixes BF-013: the 18 s unseen cooldown pauses in the Time clock safe room */
    heatCue(); }
  NS.alarmTick = alarmTick;
  /* masa-depot-fixes BF-013: the Heat chip shows why Heat is changing: the next pip pulses while a crew member is calling you in (AL.t > 0),
   * and a cool blue fade + thin progress line shows the unseen cooldown while heat > 0 and AL.cool > 0 in a live room. */
  function heatCue() { try {
    var calling = AL.t > 0 && AL.seers > 0, cooling = heat() > 0 && AL.cool > 0 && alRoom() !== 'dclock' && !AL.seers;
    var prog = Math.max(0, Math.min(1, AL.cool / AL_COOL));
    [document.getElementById('dpHud') && document.querySelector('#dpHud .ht'), document.getElementById('nsHeat')].forEach(function (el) {
      if (!el) return; var pips = el.querySelectorAll('i'), nx = pips[Math.min(2, heat())];
      pips.forEach(function (p) { if (p !== nx || !calling) p.classList.remove('calling'); }); if (nx && calling) nx.classList.add('calling');
      el.classList.toggle('cooling', !!cooling); el.style.setProperty('--cool', cooling ? prog.toFixed(2) : '0');
    });
    if (!document.getElementById('heatCueCss')) { var st = document.createElement('style'); st.id = 'heatCueCss'; st.textContent =
      '#dpHud .ht i.calling,#nsHeat i.calling{animation:heatCall .55s ease-in-out infinite alternate;background:#ff5a2a!important;box-shadow:0 0 7px #ff3a1a}' +
      '@keyframes heatCall{from{opacity:.35;transform:skewX(-20deg) scaleY(.8)}to{opacity:1;transform:skewX(-20deg) scaleY(1.08)}}' +
      '#nsHeat i.calling{animation-name:heatCall2}@keyframes heatCall2{from{opacity:.35}to{opacity:1}}' +
      '#dpHud .ht.cooling,#nsHeat.cooling{box-shadow:inset 0 -3px 0 rgba(90,180,255,.25),inset 0 0 0 1.5px rgba(120,200,255,.55)}' +
      '#dpHud .ht.cooling::after,#nsHeat.cooling::after{content:"";position:absolute;left:6px;bottom:1px;height:2px;width:calc((100% - 12px) * var(--cool,0));background:#7cc8ff;border-radius:2px;opacity:.9}' +
      '#dpHud .ht,#nsHeat{position:relative}' +
      '@media (prefers-reduced-motion:reduce){#dpHud .ht i.calling,#nsHeat i.calling{animation:none;opacity:.8}}'; document.head.appendChild(st); }
  } catch (e) {} }
  NS.heatCue = heatCue;
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uev0 = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uev0.apply(this, arguments);
      try { if (live() && inDep()) { var m;
          if ((m = /^world:(?:hpc:spot|chase:run):((?:ns|dp356|dpw2)_[a-z0-9_]+)/.exec(k))) { AL.seen[m[1]] = 1; HOT[m[1]] = 1; }
          else if ((m = /^world:hpc:fight:front:((?:ns|dp356|dpw2)_[a-z0-9_]+)/.exec(k)) && !HOT['f:' + m[1]]) { HOT['f:' + m[1]] = 1; payHeat('front:' + m[1]); }
          else if (/^world:amb2:strike:[a-z]+:front:/.test(k) && NS.strike && NS.strike.side === 'front' && Date.now() - NS.strike.t < 3000 && !HOT['f:' + NS.strike.key]) { HOT['f:' + NS.strike.key] = 1; payHeat('front:' + NS.strike.key); } } } catch (e) {}
      return r; }; }
  if (typeof onFightEnd === 'function') { var ofe0 = onFightEnd; onFightEnd = function (win, c) { var r = ofe0.apply(this, arguments);
      try { var ks = c ? (c.dgks || (c.dgk ? [c.dgk] : [])) : []; ks.forEach(function (k) { if (!/^(ns_|dp356_|dpw2_)/.test(String(k))) return;
          if (win && AC[k] && !HOT['f:' + k] && !AL.paid[alRoom()]) { setHeat(Math.max(0, heat() - 1), 'alley:' + k); }
          delete AC[k]; delete HOT[k]; evn('fight:' + (win ? 'won' : 'lost') + ':' + k); });
        if (win && inDep() && !seerN()) { var rk = alRoom(); if (!AL.paid[rk] && heat() > 0 && !AL.cleared) { setHeat(heat() - 1, 'clear:' + rk); } AL.cleared = rk; AL.t = 0; AL.cool = 0; }
        else AL.cleared = ''; } catch (e) { evn('err:fe:' + (e && e.message)); }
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
  function hud(bump) { try { var e0 = E(), ns0 = ST(), masaEnded = !!(sealed() || e0.down_dep || e0.shutterOpen || window.__bmMasaMid || (e0.s2p5 && (e0.s2p5.stg === 'won' || e0.s2p5.stg === 'done')) || (SAVE && SAVE.mb && SAVE.mb.mb2_depot) || ns0.postMasaFlow || ns0.postMasaDone); if (masaEnded) { if (CHIP) CHIP.classList.remove('on'); lastOn = false; return; } var depotOwns = false; try { depotOwns = !sealed() && (P5.KEYS || []).indexOf(room()) >= 0 && !!(root.FFF_S2P5 && FFF_S2P5.depotHud); } catch (eH) {}
      var show = live() && !depotOwns && (nsRoom() || (P5.KEYS || []).indexOf(room()) >= 0); /* CH12-POLISH: the red depot readout is the only Heat on screen */
      if (!CHIP || !CHIP.isConnected) { if (!show) return; css(); var host = document.getElementById('world') || document.body; CHIP = document.createElement('div'); CHIP.id = 'nsHeat'; CHIP.setAttribute('aria-label', 'Heat'); host.appendChild(CHIP); lastH = -1; lastOn = null; }
      var h = heat(); if (h !== lastH) { lastH = h; CHIP.innerHTML = '<b>HEAT</b>' + [0, 1, 2].map(function (i) { return '<i class="' + (i < h ? 'hot' : '') + '"></i>'; }).join(''); }
      if (show !== lastOn) { lastOn = show; CHIP.classList.toggle('on', show); }
      if (bump && show && CHIP.animate) { CHIP.classList.remove('bump'); void CHIP.offsetWidth; CHIP.classList.add('bump'); } } catch (e) { evn('err:hud:' + (e && e.message)); } }
  NS.hud = hud;
  /* room changes: one cheap check inside the existing c2Frame wrap (no loop of our own) */
  var lastK = null;
  if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function (dt) { var r = fr0.apply(this, arguments); try { var k = room(); if (k !== lastK) { lastK = k; if (AL.cleared && AL.cleared !== k) AL.cleared = ''; hud(); } if (live() && nsRoom(k)) mdepQuiet(); alarmTick(dt); } catch (e) { if (!NS.ferr) { NS.ferr = 1; evn('err:frame:' + (e && e.message)); } } return r; }; }

  /* ================= b: "Clock Out" (Ryo and Aoi's bond quest; the steps open the shutter) =================
   * 1 Endo (time clock) tells about Kenta  2 free Kenta from the cold store (sneak him out; a cone touching him = Heat +1)
   * 3 cancel the 6:05 on the dispatch-loft radio  4 tie Flip's red rag to the lift chain. No buffs: Masa is NOT weakened by these steps
   * (only mistakes power him up: sirens, hires taken). Keys: Loft key (a bay man), Cold-store key (a crate-stack man), Lift key (the logbook). */
  function CL() { var s = ST(); if (!s.cl || typeof s.cl !== 'object') s.cl = {}; return s.cl; }
  function clStep() { var c = CL(), hK = function (k) { return haveKey(k) || !!(root.FFF_DEP356 && FFF_DEP356.haveKey && FFF_DEP356.haveKey(k)); }; return c.rag ? 4 : hK('lift') ? 3 : hK('loft') ? 2 : hK('cold') ? 1 : 0; }
  NS.CL = CL; NS.clStep = clStep; NS.clDone = function () { return clStep() >= 4; };
  function pv3(o) { return o; } /* scene() resolves { fierce, strategic, balanced } tables with the locked path (Ch1 style) */
  function T3(f, s2, b) { return { fierce: f, strategic: s2, balanced: b }; }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function snd(n, g) { try { if (root.AUDIO && AUDIO.play) AUDIO.play(n, { gain: g == null ? 0.5 : g }); } catch (e) {} }
  var KEYS_ = P5.KEYS || ['dyard', 'dclock', 'dbay', 'dcold', 'dbike', 'dloft', 'dant', 'dshut'];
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
  var KEYN = { cold: 'Cold-Store Key', loft: 'Loft Key', lift: 'Lift Key', shut: 'Shutter Override' };
  function haveKey(k) { return !!CL()['key_' + k]; }
  function giveKey(k, why) { var c = CL(); if (c['key_' + k]) return false; c['key_' + k] = 1; sv(); evn('key:' + k); snd('pickup', 0.7); try { toast(KEYN[k] + ' \u00b7 ' + why); } catch (e) {} return true; }
  NS.giveKey = giveKey; NS.haveKey = haveKey;
  var DOORS = { s2_d_cold: { room: 'dbay', key: 'cold', line: T3([['ryo', 'Padlocked. Needs the Cold-Store Key.'], ['aoi', 'Clear the Loading Bay crew to drop it.']], [['aoi', 'Padlocked. Clear the Loading Bay for the Cold-Store Key.']], [['aoi', 'Padlocked. Clear the Loading Bay crew for the Cold-Store Key.']]) },
    s2_d_loft: { room: 'dbike', key: 'loft', line: T3([['ryo', 'Chained shut. Needs the Loft Key.'], ['aoi', 'Clear the Cold Store crew to get it.']], [['aoi', 'Chained shut. Clear the Cold Store for the Loft Key.']], [['aoi', 'Locked. Clear the Cold Store crew for the Loft Key.']]) },
    s2_d_ant: { room: 'dloft', key: 'lift', line: T3([['ryo', 'Locked. Needs the Lift Key.'], ['aoi', 'Clear the Bike Bay crew to grab it.']], [['aoi', 'Locked. Clear the Bike Bay for the Lift Key.']], [['aoi', 'Locked. Clear the Bike Bay crew for the Lift Key.']]) },
    s2_d_shut: { room: 'dant', need: 4, line: T3([['ryo', 'Barred shut.'], ['aoi', 'Use the Shutter Override from the Dispatch Office on the chain here to unbar it.']], [['aoi', 'The Lift Shutter is barred. Pull the Shutter Release chain here with the Shutter Override.']], [['aoi', 'Barred shut. Pull the Shutter Release chain here once you have the Shutter Override.']]) } };
  var REVISIT_CLOSED_ROOMS = { dbay: 1, dcold: 1, dbike: 1, dloft: 1, dant: 1, dshut: 1 };
  var REVISIT_CREW_DOORS = { s2_d_bay: 1, s2_d_yside: 1, s2_d_cbay: 1 };
  function revisitLocked() { var s = ST(); return nailsRun() && !!(s.revisit2Room || s.postMasaDone || s.debrief === 'done'); }
  NS.revisitLocked = revisitLocked;
  NS.isNailsRun = nailsRun;
  NS.isClosedRevisitRoom = function (rk) { return revisitLocked() && !!REVISIT_CLOSED_ROOMS[rk]; };
  NS.isCrewOnlyDoor = function (a, k) { return revisitLocked() && !!REVISIT_CREW_DOORS[a]; };
  var CREW_ONLY_LINES = [['', '<p class="dim">A chain and a Punk-red CREW ONLY sign bar the door.</p>'], ['aoi', 'Their rooms now. The yard and the time clock are still open.']];
  NS.sayCrewOnly = function (doorId) {
    try { if (typeof AU !== 'undefined' && AU.play) AU.play('clash', { gain: 0.42 }); } catch (eA) {}
    try { if (doorId && root.FFF_BDOOR && FFF_BDOOR.pop) FFF_BDOOR.pop(doorId); } catch (eP) {}
    evn('revisit:crewonly:' + (doorId || 'door'));
    talk(CREW_ONLY_LINES);
  };
  NS.doorShut = function (a, k) { if (revisitLocked() && REVISIT_CREW_DOORS[a]) return true; var d = DOORS[a]; if (!d || (k || room()) !== d.room || !live()) return false; if (d.key && haveKey(d.key)) return false; if (d.need && clStep() >= d.need) return false; return true; }; /* MASA-REBUILD + GG-276: door kit lock + 2-room revisit */
  function doorBlock(a) { var d = DOORS[a]; if (!d || room() !== d.room || !live()) return false;
    if (d.key && haveKey(d.key)) return false; if (d.need && clStep() >= d.need) return false;
    if (busy()) return true; W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {} snd('clash', 0.3); evn('door:locked:' + a); talk(d.line); return true; }
  /* the keys come off the men (a post down, from behind or in a fight) */
  function keyFromFight(ks) { ks.forEach(function (k) { k = String(k);
      if (/^ns_bay_/.test(k)) giveKey('loft', 'off the loading-bay man');
      if (/^ns_crate_/.test(k)) giveKey('cold', 'off the man by the bay crates'); }); }

  /* ---- Endo, scared behind the time-clock window (step 1) ---- */
  var ENDO = null;
  function endoPop() { try { if (ENDO) { killN(ENDO); ENDO = null; } return; /* MASA-ALARM-RAID: no friendly NPCs during raid */
      if (ENDO && ENDO.el && ENDO.el.parentNode) return; ENDO = mkNpc('nq_depclk', 480, 376, D_, 'nsendo'); } catch (e) { evn('err:endo:' + (e && e.message)); } }
  var ENDO_L = T3([['nq_depclk', '{quiet}Keep your voice down.{/quiet} They don\u2019t look in here. They never look at me.'], ['nq_depclk', 'There\u2019s a kid in the cold store. Kenta. Masa runs him every night, six-oh-five.'], ['nq_depclk', 'The men by the bay crates have the padlock key. The bay men have the loft key.'], ['ryo', 'Where do we start?'], ['nq_depclk', 'Get the kid out. Then the radio, then the lift. I\u2019ll keep the clock honest.']],
    [['nq_depclk', '{quiet}Not so loud.{/quiet} Masa counts everything. He doesn\u2019t count me.'], ['nq_depclk', 'Kenta, the delivery kid. Cold store. He rides the six-oh-five run every night.'], ['nq_depclk', 'Padlock key: the men by the bay crates. Loft key: the bay men.'], ['aoi', 'Kid first. Then the dispatch radio.'], ['nq_depclk', 'Then the lift. I\u2019ll cover the clock.']],
    [['nq_depclk', '{quiet}Please. Quietly.{/quiet} You\u2019re the first people who looked at me tonight.'], ['nq_depclk', 'There\u2019s a boy in the cold store. Kenta. Masa uses him on the six-oh-five run.'], ['nq_depclk', 'The men by the bay crates have the padlock key. The loft key is with the bay men.'], ['aoi', 'We\u2019ll get him out.'], ['nq_depclk', 'Thank you. I\u2019ll mark you down as late. Better than the alternative.']]);
  var ENDO_AGAIN = T3([['nq_depclk', 'The kid. Cold store. Go.']], [['nq_depclk', 'Cold store. The kid is still in there.']], [['nq_depclk', 'Kenta\u2019s still in the cold store. Please.']]);
  function endoTalk() { if (busy()) return true; var c = CL(); W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {}
    if (c.endo) { talk(clStep() >= 4 ? [['nq_depclk', 'Lift is yours. Clock\u2019s honest tonight.']] : ENDO_AGAIN); return true; }
    talk(ENDO_L, function () { c.endo = 1; sv(); evn('clock:1:endo'); try { toast('Clock Out \u00b7 1/4 \u00b7 Endo told you about Kenta'); } catch (e) {} }); return true; }
  NS.endoTalk = endoTalk;

  /* ---- Kenta: cold store -> follows Ryo -> the yard (step 2) ---- */
  var KEN = null, KENR = null, kTick = 0, KFLAG = {};
  function kenAt() { return [330, 520]; }
  function kenPop() { try { if (KEN) { killN(KEN); KEN = null; KENR = null; } return; /* MASA-ALARM-RAID: no Kenta or Flip's Punks during raid */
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
  var SHUTTER_PULL = [['', 'Ryo hauls down the heavy Shutter Release chain. Steel bolts slam back across the Lift Shutter.'], ['aoi', 'Shutter\u2019s unbarred. Masa\u2019s right behind that door.']];
  function ragTry() { var c = CL(); if (!live() || room() !== 'dant' || c.rag) return false; if (busy()) return true; W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {}
    var hasOv = haveKey('shut') || !!(root.FFF_DEP356 && FFF_DEP356.haveKey && FFF_DEP356.haveKey('shut'));
    if (!hasOv) { snd('clash', 0.35); talk([['ryo', 'Chain release is locked down.'], ['aoi', 'We need the Shutter Override — clear the Dispatch Office crew for it.']]); return true; }
    talk(SHUTTER_PULL, function () { c.rag = 1; sv(); evn('clock:4:rag'); snd('gear_off', 0.75); try { toast('Lift Shutter unbarred — face Masa!'); } catch (e) {} hud(); }); return true; }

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
          if (live() && A === 'md_i_dant_hooks' && ragTry()) return true; } } catch (e) { evn('err:act:' + (e && e.message)); }
      return ca0.apply(this, arguments); }; }

  /* ---- journal rows + the pin ride the existing quest (cq2_s2_depot "Masa's Medallion") ---- */
  var CLROWS = [['Get Cold & Loft keys (Loading bay)', 'dbay', 'Clear Masa\u2019s crew in the Loading bay.'], ['Unlock Dispatch office (Bike bay)', 'dbike', 'Use the Loft key on the chained door.'], ['Get the Lift key (Dispatch office)', 'dloft', 'Clear the Dispatch office crew for the Lift key.'], ['Unbar Lift Shutter (Lift anteroom)', 'dant', 'Pull the Shutter Release chain, then face Masa.']];
  function jrows() { var n = clStep(); return CLROWS.map(function (r, i) { return [r[0], i < n]; }); }
  NS.jrows = jrows;
  if (typeof c2QDetail === 'function') { var qd0 = c2QDetail; c2QDetail = function (id, o) { var r = qd0.apply(this, arguments); try { if (id === 'cq2_s2_depot' && nailsRun() && r && !sealed()) { var n = clStep(); r.steps = [['Clock Out', n >= 4]].concat(jrows()).concat([['Beat Masa at the lift shutter', false]]); r.prog = n >= 4 ? 'The shutter is open. Masa is waiting.' : CLROWS[n][2]; r.rich = r.steps.map(function (x, i) { return { lab: x[0], state: x[1] ? 'ok' : 'pend' }; }); } } catch (e) {} return r; }; }
  /* the pin: the next Clock Out room; from another depot room the next door on the way (the depot is a tree of rooms) */
  var UP = { dclock: 'dyard', dbay: 'dyard', dcold: 'dbay', dbike: 'dbay', dloft: 'dbike', dant: 'dloft', dshut: 'dant' }; /* MASA-REBUILD */
  var DOORAT = { 'dyard>dclock': [360, 294], 'dyard>dbay': [900, 294], 'dbay>dcold': [300, 294], 'dbay>dbike': [1236, 600], 'dbike>dloft': [700, 284], 'dloft>dant': [1108, 540], 'dant>dshut': [420, 274] };
  var CHAIN = function (r) { var c = [r]; while (UP[r]) { r = UP[r]; c.unshift(r); } return c; };
  function hop(from, to) { var a = CHAIN(from), b = CHAIN(to), i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; if (a.length > i) return { exit: true }; return { door: DOORAT[a[i - 1] + '>' + b[i]] }; }
  var SPOTID = { dclock: ['s2_depot_shop', 'Endo', [480, 512]], dcold: ['ns_kenta', 'Kenta', [330, 590]], dyard: [null, 'Yard', [672, 820]], dloft: ['md_i_dloft_radio', 'Dispatch radio', [270, 554]], dant: ['md_i_dant_hooks', 'Lifting chain', [360, 580]] };
  function spotAt(k) { var d = SPOTID[k], D = INT[C2R[k]], q = d[0] && D && (D.spots || []).filter(function (z) { return z.id === d[0]; })[0]; return q ? [q.at[0], q.at[1], d[1]] : [(d[2] || [800, 800])[0], (d[2] || [800, 800])[1], d[1]]; }
  function nsTgt() { try { if (!live() || !inDep() || sealed()) return null; var n = clStep(); if (n >= 4) return null; var goal;
      if (n < 2) goal = 'dbay'; else if (n === 2) goal = 'dloft'; else goal = 'dant'; var here = room(), sp = spotAt(goal), loc = 'Masa\u2019s Medallion \u00b7 Raid \u00b7 ' + sp[2];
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
  NS.autoRun = false; var RUNROOMS = { dbay: 0, dbike: 1, dloft: 2 }; /* MASA-ALARM-RAID: no night-run NPCs */
  function runSoon() { var k = room(); if (!NS.autoRun || !live() || !(k in RUNROOMS) || !CL().endo || CL().six) return; var s = ST(); s.runSeen = s.runSeen || {}; if (s.runSeen[k]) return; s.runSeen[k] = 1; sv();
    later(2600, function () { if (room() !== k || RUN) return; if (busy()) { later(2500, function () { if (room() === k && !RUN && !busy() && live() && !CL().six) nightRun(); }); return; } nightRun(); }); }
  /* ---- room pops + the one cheap frame check ---- */
  if (typeof c2Pop === 'function') { var pop1 = c2Pop; c2Pop = function () { var r = pop1.apply(this, arguments); try { if (on()) { endoPop(); kenPop(); if (RUN && RUN.room !== room() && !RUN.fight) resolve('pass'); runSoon(); } } catch (e) {} return r; }; }
  if (typeof c2Frame === 'function') { var fr1 = c2Frame; c2Frame = function (dt) { var r = fr1.apply(this, arguments); try { if (on() && live() && inDep()) { if (KEN) { kenTrail(dt); kenCones(); kenOut(); } else if (CL().endo && CL().kenta !== 'out' && (CL().kenta === 'follow' || room() === 'dcold')) kenPop(); } } catch (e) { if (!NS.ferr2) { NS.ferr2 = 1; evn('err:frame2:' + (e && e.message)); } } return r; }; }
  /* a won post fight also hands over the keys (Alley Cat or front): covered in onFightEnd above */


  /* ================= c: the Siren + 5-man pincer, Masa's tiers, the medallion, the takeover ================= */
  function sirens() { return ST().sirens | 0; }
  NS.sirens = sirens;
  function tier() { var n = sirens(), h = heat(); return (n >= 2 || h >= 3) ? 'lockdown' : (n >= 1 || h >= 2) ? 'alerted' : 'normal'; }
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
  var NAMES_ = { dbay: 'the loading bay', dbike: 'the bike bay', dclock: 'the time clock', dcold: 'the cold store', dloft: 'the loft', dant: 'the lift' };
  /* Heat 3 -> Siren; the siren fight over -> Heat back to 1 (Overtime: every crew +3 HP per Siren, see the fight hook) */
  var setHeat0 = setHeat; setHeat = function (v, why) { var h0 = heat(), r = setHeat0.apply(this, arguments); try { if (r >= 3 && h0 < 3 && live() && !/^siren/.test(String(why || ''))) later(700, siren); } catch (e) {} return r; }; NS.setHeat = setHeat;

  /* ---- the fight hook: Overtime (+3 HP per Siren on every depot crew), the siren pair, and Masa's tiers at the shutter ---- */
  /* HPC (FFF_HPC) owns every Chapter 2 fight HP and clears ctx.toughHp, so bonuses ride ctx.nsBonus (+ HP per foe, nsJoin for the joiners) and are added after HPC has written the table */
  function fightHook() { if (typeof fight !== 'function') return; var f0 = fight;
    fight = function (grp, boss, ctx) { try { if (ctx && on() && live()) { var n = sirens(), isNs = ctx.dgk && /^ns_/.test(String(ctx.dgk));
          if (ctx.nssiren) { var pl = n > 1 ? (n - 1) * 3 : 0; ctx.nsBonus = grp.map(function () { return pl; }); ctx.nsJoin = pl; NS.last = { ids: grp.slice(), ctx: ctx, kind: 'siren' }; }
          else if (isNs && !ctx.nsrun && n > 0) { evn('overtime:none'); NS.last = { ids: grp.slice(), ctx: ctx, kind: 'post' }; } /* GG-241: the hidden +3 HP per Siren Overtime sponge is gone */
          else if (ctx.s2k === 's2_sh') { var t = tier(), tk = NS.taken(), vet = t === 'lockdown' ? 3 : 0, extra = 3 * n + vet;
            /* GG-241: Masa always opens with his two Raiders (3 on screen). Heat 2-3 queues ONE reinforcement Raider that only steps into a slot
             * a downed Raider leaves (never 4+ on screen). The Bike Bay Alarm Breaker cancels it. No Heat / Siren HP bonus on Masa or his crew. */
            grp = ['mb2_depot', 'c2_boso', 'c2_boso']; delete ctx.joinIn;
            var hNow = heat(), cut = false; try { cut = !!(root.FFF_MBAL && FFF_MBAL.breakerCut()); } catch (eC) {}
            ctx.mbHeat = hNow; ctx.mbReinf = (hNow >= 2 && !cut) ? 1 : 0; ctx.mbCut = cut ? 1 : 0;
            delete ctx.nsBonus; delete ctx.nsJoin;
            ctx.nstier = t; NS.last = { ids: grp.slice(), ctx: ctx, kind: 'masa:' + t }; evn('masa:' + t + ':heat' + hNow + ':reinf' + ctx.mbReinf + (ctx.mbCut ? ':cut' : '')); } } } catch (e) { evn('err:fighthook:' + (e && e.message)); }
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
  if (VO.shutter) { Object.defineProperty(VO, 'shutter', { configurable: true, enumerable: true, get: function () { var t = nailsRun() ? tier() : 'normal', o = VO0.shutter, op = t === 'normal' ? ['You slipped through my yard and put my men on the floor. Now you\u2019re on my schedule.'] : ['You tripped my alarms. I heard you coming all the way through the depot. Now you\u2019re on my schedule.'];
      if (!nailsRun()) return o; return ptab(function (p) { return op.map(function (l) { return ['mb2_depot', l]; }).concat(((o && o[p]) || []).slice(1)); }); } }); }
  function wonTab() { return ptab(function (p) { var wl = [['', '<p class="dim">Masa slumps against the shutter. A thread of dark smoke lifts off his coverall and is gone. He doesn\u2019t blink at it.</p>'], ['mb2_depot', 'Take it. It\u2019ll still be mine when you put it down.']];
      if (p === 'fierce') return wl.concat([['ryo', 'It\u2019s not yours anymore. Neither is the yard.'], ['aoi', 'The medallion. Take it.']]);
      if (p === 'strategic') return wl.concat([['aoi', 'The logbook has his hand on every page. He knew exactly what he was signing.'], ['ryo', 'Then we finish it. The medallion first.']]);
      return wl.concat([['ryo', 'Nobody did this to him. He signed for it.'], ['aoi', 'Then he can wake up and live with it. The medallion.']]); }); }
  var WONG = 0;
  function patchVO() { if (!P5.VO) return; var v = P5.VO, oldWon = v.wonFight; try { Object.defineProperty(v, 'wonFight', { configurable: true, enumerable: true, get: function () { if (!nailsRun()) return oldWon || []; try { if (root.FFF_DSP && FFF_DSP.mapWisp) FFF_DSP.mapWisp(['mb2_depot'], 'depot'); } catch (e) {} return wonTab(); } }); } catch (e) { evn('err:vo:' + e.message); }
    v.taken = ptab(function (p) { return [['', 'Masa stays on the floor, breathing, a long way from awake. The yard\u2019s alarm gives one last cough and quits.']]; });
    ['leave', 'notes', 'help'].forEach(function (k) { v[k] = v.taken; }); /* row 77 cut: the old Leave / Notes / Help picks and their fate art are gone */
    v.emptyShutDone = [['', 'The lift shutter is quiet. The gray medallion is off the floor.']]; }
  patchVO();
  /* the medallion scene runs on the existing takeSeal: it never asks the old pick (a 'taken' fate is preset), and its Ch2 "stand down" line is Nails' now */
  function presetFate() { try { if (nailsRun() && E().masaFate !== 'taken') { E().masaFate = 'taken'; sv(); } } catch (e) {} }
  if (typeof onFightEnd === 'function') { var ofe4 = onFightEnd; onFightEnd = function (win, c) { try { if (c && c.s2k === 's2_sh' && win && nailsRun()) presetFate(); } catch (e) {} return ofe4.apply(this, arguments); }; }
  if (typeof scene === 'function') { var sc0 = scene; scene = function (who, lines) { var a = [].slice.call(arguments); try { if (nailsRun() && Array.isArray(lines)) a[1] = lines.map(function (l) { if (l && l[0] === 'ryo' && /stand down now\.$/.test(String(l[1] || '')) && inDep()) { evn('standdown:rewritten'); return ['ryo', 'Same men. Nails\u2019 jackets now. They answer to him.']; } return l; }); } catch (e) {} return sc0.apply(this, a); }; }

  /* ---- nobody is freed: after the medallion the crew stay possessed and move into Nails' hold ---- */
  var HELD = ['Nails says the dock stays quiet. So it stays quiet.', 'New boss. Same shift. I\u2019m on the clock.', 'I count the crates. Then I count them again.', 'Nobody leaves the yard without Nails\u2019 word.', 'Nails\u2019 jacket now. Those are the orders.', 'Gate stays shut. Nails\u2019 orders.', 'I work. That\u2019s all there is to do.', 'Keep moving. The boss is watching.'];
  function heldCrew() { try { var M = root.FFF_MDEP; if (!M || !M.crew || !on() || !sealed() || E().run_fac !== 'arc') return; var n = 0;
      (M.crew() || []).forEach(function (q, i) { if (!q || q.gone) return; var line = HELD[(i * 3 + (q.mdI | 0) + String(q.mdK || '').length) % HELD.length]; try { if (window.FFF_MASA_BM) line = window.FFF_MASA_BM.held(line, i); } catch (eMh) {}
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
    ['br', 'mi', 'qy', 'ap', 'dp'].forEach(function (id) { try { if (!(TM.isCaptured && TM.isCaptured(id))) { TM.capture(id); n++; } } catch (e) {} });
    ST().turfPainted = 1; evn('turf:painted:' + n); return n; }
  NS.paintMasa = paintMasa;
  /* the yard's radio on the next visit, and the held crew's lines on every depot pop */
  if (typeof c2Pop === 'function') { var pop3 = c2Pop; c2Pop = function () { var r = pop3.apply(this, arguments); try { if (on() && sealed() && nailsRun() && inDep()) { heldCrew(); } } catch (e) {} return r; }; }
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uev1 = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uev1.apply(this, arguments); try { if (k === 'world:s2p5:done' && nailsRun() && sealed() && !ST().takeover && !ST().postMasaFlow && !ST().postMasaDone) later(1200, takeover); } catch (e) {} return r; }; }


  /* ================= milestone d (1): the takeover hands off to Nails' debrief =================
   * FFF_TKQ already owns the debrief slot after Masa's medallion (NB.d1, briefDue()==1, the arcade marker, the 'NAILS' ORDERS' banner).
   * Night Shift rewrites those lines: the medallion is turned in and locked away, Nails is paranoid about every rival boss's people,
   * and the next job comes from the one constant NS.NEXT_TARGET ('sento' = Goda's bathhouse). NB.d1 has a setter (the waga-stealth unseen line), so plain assignment keeps it. */
  var NEXT = NS.NEXT = {
    sento: { boss: 'G\u014dda', place: 'his bathhouse', crew: 'Hustlers', banner: 'Kitsune Udon first.',
      E: [['mb2_arcade', 'G\u014dda next. His Hustlers think that bathhouse is neutral water.'], ['mb2_arcade', 'Nothing\u2019s neutral. Start at Kitsune Udon. Take the corner and the west follows. Then you walk into his bathhouse.'],
          ['mb2_arcade', 'And his people? Same as Masa\u2019s. I want every one of them where I can see them.'], ['n13flip', 'Udon corner. I\u2019ll text when the shutter goes up.']] },
    game: { boss: 'Jin', place: 'his Game Center', crew: 'Syndicate', banner: 'Chūō-dōri first.',
      E: [['mb2_arcade', 'Jin next. He thinks he\u2019s the house.'], ['mb2_arcade', 'Chūō-dōri first, then his floor. And his dealers come under my lights like the rest.']] }
  };
  NS.nextTarget = function () { return NEXT[NS.NEXT_TARGET] || NEXT.sento; };
  var D1 = [['', '<p class="dim">Nails turns Masa\u2019s medallion over under the booth lamp. For a moment the light on it goes purple.</p>'],
    ['mb2_arcade', 'Masa\u2019s medallion. And his yard.'], ['mb2_arcade', 'His Riders. Where are they?'], ['ryo', 'Still in their jackets. They answer to you now.'],
    ['mb2_arcade', 'Good. I want them where I can see them. Every one.'], ['mb2_arcade', 'A boss goes down, his people don\u2019t. They wait. They remember who they used to answer to.'],
    ['aoi', 'So you keep them close.'], ['mb2_arcade', '{slow}Closer than that.{/slow} My yard. My lights. My clock.'],
    ['', '<p class="dim">He doesn\u2019t hand it back. He carries it through the curtain into the back room. A key turns. Then another.</p>'],
    ['mb2_arcade', 'It stays in the box. One slot for every one of these crooks. One\u2019s full now.']];
  var D1R = { fierce: [['ryo', 'Fill the rest yourself, then.'], ['mb2_arcade', 'No. You fill them. I watch.']],
    strategic: [['ryo', 'A box in your back room is the first place the coat will look.'], ['mb2_arcade', 'Let him look. Then I\u2019ll know his face.']],
    balanced: [] };
  var A1 = [['ryo', '{quiet}He locked it away like it was already his.{/quiet}'],
    ['ryo', 'He doesn\u2019t want the streets \u2014 he wants people he can watch.'], ['aoi', 'Then we keep counting the slots. Smile. Walk.']];
  function debriefLines() { var TK = root.FFF_TKQ; if (!TK || !TK.NB) return false; var NB = TK.NB;
    try { NB.d1 = D1.slice(); NB.d1R = D1R; NB.d1E = NS.nextTarget().E.slice(); NB.a1 = A1.slice(); NS.debriefWired = 1; evn('debrief:wired:' + NS.NEXT_TARGET); return true; } catch (e) { evn('err:debrief:' + (e && e.message)); return false; } }
  NS.debriefLines = debriefLines;
  if (nailsRun() || true) debriefLines();
  NS.onTakeover = function () { var s = ST(); if (s.debrief) return; s.debrief = 'due'; sv(); debriefLines(); evn('debrief:due'); /* GG-276: old blue radio handoff cut completely; Beat 4 fades directly to Ginko Shotengai Arcade */ };
  FFF_NS.onTakeover = NS.onTakeover;
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uevD = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uevD.apply(this, arguments);
      try { if (k === 'world:tk:briefed:d1' && nailsRun()) { var s = ST(); s.debrief = 'done'; var e = E(); e.nsShrine = e.nsShrine || {}; e.nsShrine.depot = 1; sv(); evn('debrief:done:' + NS.NEXT_TARGET); evn('shrine:placed:depot'); if (typeof NS.shrineSync === 'function') NS.shrineSync(); } } catch (eD) {} return r; }; }

  /* ================= milestone d (2): Nails' back room and the shrine box =================
   * A new small room behind the toll booth ('nback', door at the booth's right end), open once the depot debrief is done.
   * Canvas2D painted once per state (no loop). The box: black lacquer on a red stand, two padlocks and a chain,
   * one slot per boss medallion in FFF_TKQ.ORDER (Masa, Goda, Jin, and a fourth with no name plate). E().nsShrine[k]=1 fills a slot. */
  var BOX = [1305, 500], BOXS = 0.34, BRW = 1600, BRH = 1125, BACK_ID = 'c2_ns_nback', BACK_DOOR = [3396, 224], SLOTS = ['depot', 'sento', 'game', 'arcade'],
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
  var MED_D = 14, GLOW = { depot: [160, 110, 255], sento: [90, 200, 210], game: [64, 112, 220] /* jin-arc: Syndicate blue */, arcade: [235, 70, 70] };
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
  function backDoorSync() { var D = INT.c2_arcade; if (!D || !D.spots) return; var sp = D.spots.filter(function (q) { return q.id === 'ns_back_door'; })[0];
    /* v6.7.26: the Back Room door is always tappable, up onto the painted wooden door (y 66..255); locked until the Depot debrief */
    if (sp) { if (sp.r && sp.r[1] === 66 && sp.r[3] === 255) return; sp.r = [BACK_DOOR[0] - 54, 66, BACK_DOOR[0] + 54, 255]; sp.at = [BACK_DOOR[0], BACK_DOOR[1]]; }
    else D.spots.push({ id: 'ns_back_door', r: [BACK_DOOR[0] - 54, 66, BACK_DOOR[0] + 54, 255], at: [BACK_DOOR[0], BACK_DOOR[1]], face: 3, lab: 'Back room' });
    try { if (room() === 'arcade' && typeof tagsBuild === 'function') tagsBuild(); } catch (e) {} }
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
  function backGo(at) { try { W.path = []; if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {} intFade(function () { try { AU.play('door', { gain: 0.45 }); } catch (e) {} c2Go(at ? 'arcade' : 'nback', at || [800, 1010, 3]); }); }
  if (typeof c2ActC === 'function') { var caB = c2ActC; c2ActC = function (k, a) { try { var A = String(a || '');
        if (A === 'ns_back_door' && backOpen()) { evn('back:enter'); backGo(); return true; }
        if (A === 'ns_back_door' && !backOpen()) { /* v6.7.26: brief locked line before the Depot debrief unlocks it */
          if (busy()) return true; try { if (typeof AU !== 'undefined' && AU.play) AU.play('clash', { gain: 0.42 }); } catch (eL) {}
          evn('back:locked'); talk([['', '<p class="dim">Locked. The back room door stays shut for now.</p>']]); return true; }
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
    if (revisitLocked()) {
      /* GG-276: Punk-red chain, brass padlock, and CREW ONLY sign across sealed tunnel hatch */
      g.strokeStyle = '#15131b'; g.lineWidth = 10; g.beginPath(); g.moveTo(14, 22); g.lineTo(w - 14, h - 22); g.moveTo(w - 14, 22); g.lineTo(14, h - 22); g.stroke();
      g.strokeStyle = '#d6243a'; g.lineWidth = 6; g.setLineDash([8, 4]); g.beginPath(); g.moveTo(14, 22); g.lineTo(w - 14, h - 22); g.moveTo(w - 14, 22); g.lineTo(14, h - 22); g.stroke(); g.setLineDash([]);
      pR(g, w / 2 - 12, h / 2 - 8, 24, 20, '#d8b048', 2);
      g.strokeStyle = '#9aa0a8'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2 - 8, 7, Math.PI, 0); g.stroke();
      pR(g, 14, h - 34, w - 28, 22, '#b8182a', 2); pT(g, 'CREW ONLY', w / 2, h - 23, 12, '#fff5f5');
    } else {
      pE(g, w / 2, h / 2, 16, 16, null, 4); g.strokeStyle = '#d6243a'; g.lineWidth = 6; g.beginPath(); g.moveTo(26, h - 30); g.lineTo(w / 2, 30); g.lineTo(w - 26, h - 30); g.stroke(); pT(g, 'PUNKS', w / 2, h - 18, 14, '#ff4a5a');
    } }
  /* ---- errands ---- */
  var ERR = NS.ERR = [
    { k: 'cold', room: 'dcold', yen: 15, n: 'Count Masa\u2019s crates', d: 'Cold store. Count what\u2019s still in there and come back.' },
    { k: 'spur', room: 'dloft', yen: 15, n: 'Walk the spur', d: 'Check the tunnel hatch on the spur is still shut.' },
    { k: 'ledger', room: 'arcade', yen: 25, n: 'Night ledger to the booth', d: 'Take Endo\u2019s night ledger to Nails\u2019 booth at the arcade.' } ];
  function errS() { var s = ST(); if (!s.err || typeof s.err !== 'object') s.err = {}; return s.err; }
  function errSt(k) { return errS()[k] || ''; }
  function errOn() { var e = errS(); for (var i = 0; i < ERR.length; i++) if (e[ERR[i].k] === 'on' || e[ERR[i].k] === 'done') return ERR[i]; return null; }
  NS.errOn = errOn;
  function errTick() { var a = errOn(); if (!a || errSt(a.k) !== 'on' || room() !== a.room) return; errS()[a.k] = 'done'; sv(); evn('errand:done:' + a.k); try { toast(a.n + ' \u2713 Back to the dispatch board.'); } catch (e) {} }
  function boardOpen() { var a = errOn(); evn('board:open');
    if (a && errSt(a.k) === 'done') { errS()[a.k] = 'paid'; SAVE.items = (SAVE.items | 0) + a.yen; sv(); try { hud(); } catch (e) {} evn('errand:paid:' + a.k); talk([['', '<p class="dim">You pin the slip back on the board, stamped. Endo slides \u00a5' + a.yen + ' across the counter without looking up.</p>']], function () { bpRefresh(); }); return true; }
    if (a) { talk([['', '<p class="dim">Your slip is still up: <b>' + esc(a.n) + '</b>. ' + esc(a.d) + '</p>']]); return true; }
    var open = ERR.filter(function (q) { return !errSt(q.k) && !(window.FFF_DHELD && window.FFF_DHELD.deep(q.room)); }); /* GGD-388 D1: no slips into crew-only rooms */
    if (!open.length) { talk([['', '<p class="dim">The board is empty. Every slip has a stamp on it.</p>']]); return true; }
    var html = '<div class="tw"><p class="q"><b>Dispatch board</b></p>' + open.map(function (q) { return '<p class="vst"><span><b>' + esc(q.n) + '</b> \u00b7 \u00a5' + q.yen + '</span><span>' + esc(q.d) + '</span></p>'; }).join('') + '</div>';
    var btn = [['Not now', null]].concat(open.map(function (q) { return [q.n, function () { errS()[q.k] = 'on'; sv(); evn('errand:take:' + q.k); try { toast('Errand: ' + q.n); } catch (e) {} bpRefresh(); }, 'hot']; }));
    try { dialog(html, btn); } catch (e) { evn('err:board:' + (e && e.message)); } return true; }
  NS.boardOpen = boardOpen;
  /* ---- per-room dressing ---- */
  var BASE_SPOTS = { dyard: [{ id: 'ns_base_punk', r: [560, 560, 720, 720], at: [640, 760], face: 3, lab: 'Talk' }], dclock: [{ id: 'ns_board', r: [780, 86, 1020, 206], at: [900, 380], face: 3, lab: 'Board' }, { id: 'ns_break_heal', r: [900, 590, 1020, 700], at: [960, 736], face: 3, lab: 'Rest' }],
    dloft: [{ id: 'ns_tunnel', r: [930, 710, 1070, 820], at: [1000, 690], face: 0, lab: 'Hatch' }] }; /* MASA-REBUILD: the kettle and rest moved into the Time clock room, the spur hatch into the dispatch loft */
  function spotsFor(k) { var D = INT[C2R[k]]; if (!D || !D.spots) return; var want = based() ? (BASE_SPOTS[k] || []) : [], ids = (BASE_SPOTS[k] || []).map(function (q) { return q.id; });
    var cur = D.spots.filter(function (q) { return ids.indexOf(q.id) < 0; }); D.spots = cur.concat(want); }
  NS.SEATS = [[200, 720], [300, 720], [400, 720]]; /* MASA-REBUILD: Time clock room */ /* break-room crate seats (feet): blocks there are the side table 150-350 x 470-560, the cot 150-410 x 820-940, the card table 590-870 x 670-790 */
  function bpRefresh() { bpClear(); var k = room(); if (BASE_SPOTS[k]) { spotsFor(k); try { if (typeof tagsBuild === 'function') tagsBuild(); } catch (e) {} } if (!based()) return; var hh = hires();
    if (k === 'dyard') { BP.p1 = mkNpc('c2_punk', 640, 660, D_, 'nsbase'); BP.p2 = mkNpc('c2_punk', 1060, 745, L_, 'nsbase'); /* Issue #54 (Erik t2708u): was [960, 700], standing on top of the grey guard desk [770..990 x 672..780]; now on open floor beside it */ }
    if (k === 'dyard' && !ST().greeted) later(1500, punkGreet);
    if (k === 'dclock') BP.board = prop('nsBoard', 900, 206, 240, 120, pBoard); /* Issue #54 (Erik t2708u): mounted up on the north wall (bottom y 206, level with the SAFE ROOM plaque, above the floor seam y 230); was bottom 330, down on the floor */
    if (k === 'dclock') { /* Issue #54 (Erik t2708u): the rough blue kettle/cooler prop is gone; dclock keeps its own drawn room art (+ the floor cards). The Rest spot stays. */ HIRES.forEach(function (n, i) { var st = NS.SEATS[i] || NS.SEATS[0]; if (hh[n] === 'saved') BP['h' + i] = sitNpc(hireId(n), st[0], st[1], 0, 'nsbase'); }); /* v6.5.79: open floor between the side table and the cot, clear of the card table, the lockers and the held men (the old x 1000 seat sat on the lockers) */ }
    if (k === 'dloft') BP.hatch = prop('nsHatch', 1000, 820, 140, 110, pHatch);
    if (k === 'nback') { BP.hatch2 = prop('nsHatch2', 300, 900, 120, 110, pHatch); if (BP.hatch2 && revisitLocked()) BP.hatch2.dataset.crewonly = '1'; }
    syncRevisitBlocks(k);
    evn('base:pop:' + k); }
  function syncRevisitBlocks(k) {
    try {
      var rk = k === 'nback' ? BACK_ID : (C2R && C2R[k]);
      var D = rk && INT[rk];
      if (!D) return;
      D.block = (D.block || []).filter(function (b) { return !(b && b.gg276co); });
      if (revisitLocked()) {
        var add = [];
        /* Solid collision strictly inside the doorway sills / hatch body (keeping standpoints walkable for building_check) */
        if (k === 'dyard') { add.push([848, 226, 952, 260], [1268, 514, 1344, 574]); }
        else if (k === 'dclock') { add.push([1016, 474, 1088, 534]); }
        else if (k === 'nback') { add.push([240, 796, 360, 904]); }
        add.forEach(function (q) { var b = q.slice(); b.gg276co = 1; D.block.push(b); });
      }
      D.G = null;
      if (typeof intGrid === 'function') { D.G = intGrid(D); if (W.inside && W.inside.id === D.id) GRID = D.G.g; }
    } catch (eRb) { evn('err:revblk:' + (eRb && eRb.message)); }
  }
  NS.syncRevisitBlocks = syncRevisitBlocks;
  NS.bpRefresh = bpRefresh;
  (function () { var D = INT[BACK_ID]; if (D && !D.spots.some(function (q) { return q.id === 'ns_hatch'; })) D.spots.push({ id: 'ns_hatch', r: [230, 790, 370, 910], at: [300, 960], face: 3, lab: 'Hatch' }); })();
  /* the first time you come back to the held depot, a Punk at the gate greets you (once per save) */
  function punkGreet() { var s = ST(); if (s.greeted || room() !== 'dyard' || !based()) return; if (busy() || W.c2busy) { if ((NS.greetTry = (NS.greetTry | 0) + 1) < 12) later(1200, punkGreet); return; } s.greeted = 1; sv(); evn('base:greet');
    try { var p = BP.p1, r = W.ryo; if (p && r && typeof waddle === 'function') waddle(p, 0, Math.atan2(r.y - p.y, r.x - p.x)); } catch (e) {}
    talk([['c2_punk', 'Hey. Ryo, right? Flip said you\u2019d be back.'], ['c2_punk', 'Yard\u2019s ours now. Nails\u2019 lights, Nails\u2019 gate. Nobody gets in unless we know the face.'], ['c2_punk', 'Endo\u2019s on the time clock. Board\u2019s by the door. Kettle\u2019s in the time clock room.'], ['ryo', 'And the Riders?'], ['c2_punk', '{quiet}They stand where we tell them. Don\u2019t stare.{/quiet}']]); }
  NS.punkGreet = punkGreet;
  function healTry() { var s = ST(); if (s.healUsed) { talk([['', '<p class="dim">The kettle\u2019s cold. Somebody already had the last cup this shift.</p>'], ['aoi', 'Next time we come in.']]); return true; }
    s.healUsed = 1; sv(); evn('base:heal'); talk([['', '<p class="dim">Somebody left the kettle on. Ryo sits on a crate for a minute.</p>']], function () { try { c2Heal(0); } catch (e) { SAVE.hp = MAXHP; save(); } }); return true; }
  var BASE_L = { punk: [['c2_punk', 'Flip says the yard\u2019s ours till Nails says different.'], ['c2_punk', 'Those Riders? They do what they\u2019re told now. Creeps me out.'], ['ryo', 'Keep the doors shut. And keep an eye on them.']],
    endo: [['nq_depclk', 'Nails put my name on the time clock. I run the floor now.'], ['nq_depclk', 'Same trains, different man\u2019s clock. Board\u2019s by the door if you want work.'], ['ryo', 'And the time clock room?'], ['nq_depclk', 'Kettle\u2019s on. One cup a visit. I\u2019m not running a caf\u00e9.']] };
  if (typeof c2ActC === 'function') { var caH = c2ActC; c2ActC = function (k, a) { try { var A = String(a || ''); if (based()) {
          if (A === 'ns_base_punk') { talk(BASE_L.punk); return true; }
          if (A === 'ns_board') return boardOpen();
          if (A === 'ns_break_heal') return healTry();
          if (A === 's2_depot_shop' && room() === 'dclock' && !ST().endoBase) { ST().endoBase = 1; sv(); evn('base:endo'); talk(BASE_L.endo); return true; }
          if (A === 'ns_tunnel') { if (revisitLocked()) { NS.sayCrewOnly('ns_tunnel'); return true; } evn('base:tunnel:in'); backGo2('nback', [300, 990, 0]); return true; } }
        if (A === 'ns_hatch' && room() === 'nback') {
          if (revisitLocked()) { NS.sayCrewOnly('ns_hatch'); return true; }
          if (!based()) { talk([['', '<p class="dim">A steel hatch in the floor, bolted from below.</p>']]); return true; }
          evn('base:tunnel:out'); backGo2('dloft', [1000, 650, 0]); return true;
        } } catch (e) { evn('err:base:' + (e && e.message)); }
      return caH.apply(this, arguments); }; }
  function backGo2(k, at) { if (revisitLocked() && REVISIT_CLOSED_ROOMS[k]) { NS.sayCrewOnly(k); return; } try { W.path = []; if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e) {} intFade(function () { try { AU.play('door', { gain: 0.45 }); } catch (e) {} c2Go(k, at); }); }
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

  /* ================= GG-276: Post-Masa & Nails' Office 5-Beat Cinematic (Update 1, Nails' route only) ================= */
  function gg276EnsureMasaDown(pos) {
    try {
      if (room() !== 'dshut') return null;
      var host = (typeof layer !== 'undefined' && layer) || document.getElementById('wimap') || document.getElementById('world');
      if (!host) return null;
      var p = pos || window.__gg276MasaPos || [720, 565];
      var ex = document.getElementById('gg276MasaDown'); if (ex) ex.remove();
      var el = document.createElement('div'); el.id = 'gg276MasaDown'; el.className = 'wsp posed'; el.dataset.who = 'mb2_depot'; el.dataset.bmpose = 'down';
      var k = (typeof C2K === 'object' && C2K.mb2_depot) || 1.2;
      var w = SPW * k, h = SPH * k;
      el.style.cssText = 'position:absolute;left:0;top:0;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;pointer-events:none;z-index:' + (100 + Math.round(p[1])) + ';transform:translate3d(' + (p[0] - w / 2).toFixed(1) + 'px,' + (p[1] - h + 4).toFixed(1) + 'px,0)';
      var sh = document.createElement('i'); sh.className = 'wshadow'; sh.style.cssText = 'width:190%;left:-45%;right:-45%;bottom:-3px'; el.appendChild(sh);
      var url = (typeof IMG !== 'undefined' && (IMG.mb2_depot_fig_down || IMG.mb2_depot_fig_hurt)) || '';
      var art = document.createElement('b'); art.className = 'wpose bmMasaPose'; art.dataset.bmposeart = 'down';
      var standLen = h * (178 / 192), dh = standLen / ((226 - 21) / 224), dw = dh * (248 / 224);
      art.style.cssText = 'background-image:url(' + url + ');background-size:contain;background-repeat:no-repeat;background-position:50% 100%;height:' + dh.toFixed(1) + 'px;width:' + dw.toFixed(1) + 'px;bottom:0px';
      el.appendChild(art);
      host.appendChild(el);
      return el;
    } catch (eMd) { evn('err:masadown:' + (eMd && eMd.message)); return null; }
  }
  NS.ensureMasaDown = gg276EnsureMasaDown;

  function gg276EnsureFloorMedallion(pos) {
    var cur = document.getElementById('gg276FloorMedallion');
    if (cur && cur.isConnected) return cur;
    var host = (typeof layer !== 'undefined' && layer) || document.getElementById('wimap') || document.getElementById('world');
    if (!host) return null;
    var p = pos || window.__gg276MedPos || [776, 579];
    var cv = document.createElement('canvas'); cv.id = 'gg276FloorMedallion'; cv.className = 'gg276-med rest'; cv.width = 32; cv.height = 32; cv.dataset.medallion = 'floor';
    var g = cv.getContext('2d');
    if (typeof paintMedal === 'function') paintMedal(g, 16, 16, 1.65, '214,124,62', 3);
    cv.style.cssText = 'position:absolute;left:' + p[0] + 'px;top:' + p[1] + 'px;width:16px;height:16px;margin:-8px 0 0 -8px;z-index:' + (100 + Math.round(p[1]) + 2) + ';pointer-events:none';
    host.appendChild(cv);
    window.__gg276MedPos = [p[0], p[1]];
    return cv;
  }

  function gg276RyoKneel(onFlag, faceDir) {
    var r = W.ryo; if (!r || !r.el) return;
    if (onFlag) {
      var k = r.k || 1, w = (typeof spWho === 'function' ? spWho(r) : 'ryo'), sh = w + '_kn';
      if (typeof IMG !== 'undefined' && IMG[sh] && typeof frameBg === 'function') {
        r.dir = faceDir != null ? faceDir : 1; r.sheet = sh; r.el.style.backgroundImage = 'url(' + IMG[sh] + ')';
        frameBg(r.el, sh, 0, r.dir, SPW * k, SPH * k); r.el.dataset.kn = 'still'; place(r, 0);
      }
      evn('gg276:ryo:kneel');
    } else {
      delete r.el.dataset.kn;
      try { if (typeof v640MapStand === 'function') v640MapStand(r, faceDir != null ? faceDir : 0); else if (typeof animWalk === 'function') { r.dir = faceDir != null ? faceDir : 0; animWalk(r, 0); } } catch (eS) {}
      try { place(r, 0); } catch (eP) {}
      evn('gg276:ryo:stand');
    }
  }

  function gg276GlintAt(x, y, col) {
    try {
      var host = (typeof layer !== 'undefined' && layer) || document.getElementById('wimap') || document.getElementById('world');
      if (!host) return;
      if (!document.getElementById('gg276FxCss')) {
        var st = document.createElement('style'); st.id = 'gg276FxCss';
        st.textContent = '@keyframes gg276GlintPop{0%{transform:translate(-50%,-50%) scale(.25) rotate(0deg);opacity:0}30%{transform:translate(-50%,-50%) scale(1.2) rotate(45deg);opacity:1}100%{transform:translate(-50%,-50%) scale(.5) rotate(120deg);opacity:0}}' +
          '.gg276-glint{position:absolute;width:36px;height:36px;pointer-events:none;z-index:9990;animation:gg276GlintPop .58s ease-out forwards}' +
          '#gg276BoxInsert{position:fixed;left:50%;top:36%;transform:translate(-50%,-50%);z-index:9960;max-width:calc(100vw - 24px);box-sizing:border-box;padding:10px 12px 8px;border-radius:10px;background:rgba(12,10,18,.94);border:2px solid #c9a54a;box-shadow:0 10px 30px rgba(0,0,0,.75);display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}' +
          '#gg276BoxInsert .lbl{font:900 12px/1.2 system-ui,sans-serif;letter-spacing:.12em;color:#f3d68a;text-transform:uppercase}';
        (document.head || document.documentElement).appendChild(st);
      }
      var d = document.createElement('div'); d.id = 'gg276PickupGlint'; d.className = 'gg276-glint';
      d.style.left = x + 'px'; d.style.top = y + 'px';
      var c = col || '#ffe58a';
      d.innerHTML = '<svg viewBox="0 0 36 36" width="36" height="36"><path d="M18 1 L21 15 L35 18 L21 21 L18 35 L15 21 L1 18 L15 15 Z" fill="' + c + '" stroke="#fff" stroke-width="1.2"/></svg>';
      host.appendChild(d);
      setTimeout(function () { if (d && d.parentNode) d.remove(); }, 650);
    } catch (eG) {}
  }

  function gg276ShowBoxCloseup(show) {
    var old = document.getElementById('gg276BoxInsert'); if (old) old.remove();
    if (!show) return;
    try {
      var wrap = document.createElement('div'); wrap.id = 'gg276BoxInsert';
      var cv = document.createElement('canvas'); cv.width = 336; cv.height = 148;
      var g = cv.getContext('2d'); g.lineJoin = g.lineCap = 'round';
      g.fillStyle = '#181320'; g.fillRect(0, 0, 336, 148);
      paintBox(g, 168, 72, 3.3, shrineState());
      g.font = '900 12px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#f3d68a';
      ['MASA', 'G\u014cDA', 'JIN', '\u2014'].forEach(function (nm, i) { g.fillText(nm, 168 + (i - 1.5) * 66, 134); });
      var lb = document.createElement('div'); lb.className = 'lbl'; lb.textContent = 'LACQUER BOX \u00b7 MASA SLOT LOCKED';
      wrap.appendChild(cv); wrap.appendChild(lb);
      document.body.appendChild(wrap);
      evn('gg276:box:closeup');
    } catch (eBx) {}
  }

  function gg276PurpleFlash() {
    try {
      var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:9950;pointer-events:none;background:radial-gradient(circle at 50% 42%,rgba(168,72,255,.34),rgba(70,16,120,.14) 55%,transparent 80%);transition:opacity .65s ease-out';
      document.body.appendChild(o);
      setTimeout(function () { o.style.opacity = '0'; }, 180);
      setTimeout(function () { if (o.parentNode) o.remove(); }, 860);
    } catch (ePf) {}
  }

  function gg276WalkTo(sp, tx, ty, spd, done) {
    var fin = 0, go = function () { if (fin) return; fin = 1; if (done) done(); };
    if (!sp || typeof c2Walk !== 'function') { go(); return; }
    var d = Math.hypot(tx - sp.x, ty - sp.y), ms = Math.max(400, Math.min(4500, Math.round(d / Math.max(40, spd) * 1000) + 700));
    try { c2Walk(sp, tx, ty, spd, go); } catch (eW) { go(); }
    setTimeout(go, ms);
  }

  /* GG-276 polish: c2Face only turns walker sprites (Ryo/Aoi); Nails & Flip are c2Npc map sprites,
     so turn them with waddle(fa) exactly like the local face() helpers elsewhere. Scoped to this sequence. */
  function gg276Face(sp, x, y) { if (!sp) return; if (sp.walker) { if (typeof c2Face === 'function') c2Face(sp, x, y); } else { sp.fa = Math.atan2(y - sp.y, x - sp.x); sp.bwd = null; if (typeof waddle === 'function') waddle(sp, 0, sp.fa); else place(sp, 0); } }

  function gg276FadeSwap(midFn, afterFn) {
    if (typeof intFade === 'function') {
      intFade(function () { try { midFn(); } catch (eM) { evn('err:fade:' + (eM && eM.message)); } }, function () { if (afterFn) afterFn(); });
    } else {
      try { midFn(); } catch (eM2) {}
      setTimeout(function () { if (afterFn) afterFn(); }, 120);
    }
  }

  var GG276_RUN = 0;
  function runPostMasa() {
    if (GG276_RUN || ST().postMasaDone) return;
    if (!nailsRun()) return;
    GG276_RUN = 1;
    var s = ST(); s.postMasaFlow = 1; sv();
    W.cut = true; W.c2busy = 1; W.path = []; try { if (W.ryo) W.ryo.v = 0; stickEnd(); } catch (e0) {}
    try { var dph = document.getElementById('dpHud'); if (dph) dph.style.display = 'none'; var dpa = document.getElementById('dpAlarm'); if (dpa) dpa.className = ''; var nsh = document.getElementById('nsHeat'); if (nsh) nsh.classList.remove('on'); } catch (eHd) {}
    evn('gg276:start');

    /* --- BEAT 2: Medallion Pickup in dshut --- */
    var masaPos = window.__gg276MasaPos || [720, 565];
    var medPos = window.__gg276MedPos || [masaPos[0] + 56, masaPos[1] + 14];
    gg276EnsureMasaDown(masaPos);
    gg276EnsureFloorMedallion(medPos);
    var r = W.ryo, a = W.aoi;
    if (a) a.actMove = 1;
    var pickX = Math.max(180, Math.min(1420, medPos[0] + 30)), pickY = Math.max(380, Math.min(980, medPos[1] + 6));
    evn('gg276:beat2:walk');
    gg276WalkTo(r, pickX, pickY, 130, function () {
      try { if (typeof c2Face === 'function') c2Face(r, medPos[0], medPos[1]); } catch (eF) {}
      gg276RyoKneel(true, medPos[0] < r.x ? 1 : 2);
      later(280, function () {
        gg276GlintAt(medPos[0], medPos[1], '#ffe58a');
        try { AU.play('place', { gain: 0.75 }); } catch (eA) {}
        evn('gg276:beat2:pickup');
        later(260, function () {
          var fm = document.getElementById('gg276FloorMedallion'); if (fm) fm.remove();
          var fs = document.getElementById('gg276FloorMedShadow'); if (fs) fs.remove();
          gg276RyoKneel(false, 0);
          /* Mark seal + Masa defeat state cleanly (without old jacket/bond/radio chain) */
          var e = E();
          e.seal_depot = 1; e.down_dep = 1; e.masaFate = 'taken'; e.baseOpen_arc = 1; e.guardGone_arcade = 1;
          if (e.run_fac && !e.c2sUp) { e.c2sUp = 1; try { if (root.FFF_OPN && typeof C2S_SET === 'object') root.FFF_OPN.grant(C2S_SET[e.run_fac][1]); } catch (eG) {} }
          s.takeover = 1; s.takeoverDone = 1; sv();
          try { if (typeof c2sLocksSync === 'function') c2sLocksSync(); } catch (eS) {}
          try { if (typeof c2SqRefresh === 'function') c2SqRefresh(); } catch (eQ) {}
          try { if (root.FFF_S2P5 && FFF_S2P5.finishQuest) FFF_S2P5.finishQuest(); } catch (eFq) {}
          ev('world:c2:seal:depot:' + (typeof c2Seals === 'function' ? c2Seals() : 1));
          ev('world:s2p5:seal');

          /* Polish Items #4 & #5: Ryo's updated pickup line -> full-screen cinematic territory-burn takeover -> Aoi "That's one." -> Flip walks in */
          talk([
            ['', '<p class="dim">Ryo kneels and pockets the gray medallion off the floor. A small engraved token, a serial on the back.</p>'],
            ['ryo', 'Hold on\u2026 look at the engraving. This is the same kind of medallion G\u014dki had.'],
            ['aoi', 'Same stamp, different boss. Are we really handing this straight to Nails?'],
            ['ryo', 'If we don\u2019t, we blow our cover before we understand why he wants all of these.']
          ], function () {
            /* Silently capture Masa's streets on FFF_TURFMAP (no small Map-menu popup), then play ONLY the full-screen cinematic territory-burn takeover */
            try { if (root.FFF_TURFMAP) paintMasa(); } catch (eTm) {}
            evn('gg276:beat2:turf');
            var afterSting = function () {
              W.cut = true; W.c2busy = 1; W.path = [];
              evn('gg276:beat2:turf_done');
              talk([['aoi', 'That\u2019s one.']], beat3Flip);
            };
            try {
              var NQ = root.FFF_NQ;
              if (NQ && NQ.BLK && typeof NQ.sting === 'function') {
                if (!NQ.BLK.dp) NQ.BLK.dp = { n: 'FREIGHT YARDS', r: [3540, 3300, 4900, 3900] };
                try { var eTk = E(); eTk.tk = eTk.tk && typeof eTk.tk === 'object' ? eTk.tk : {}; eTk.tk.ySt = 1; sv(); } catch (eYs) {} /* Ernest 7889075563 #1: the dp takeover IS the Freight Yards takeover; stamps() must never replay it as 'yards' after the ending */
                NQ.sting('dp', afterSting);
              } else {
                afterSting();
              }
            } catch (eSt) { afterSting(); }
          });
        });
      });
    });

    /* --- BEAT 3: Flip Enters dshut Collision-Free & Leads Out South Door --- */
    function beat3Flip() {
      evn('gg276:beat3:start');
      var flip = mkNpc('n13flip', 800, 1020, -Math.PI / 2, 'gg276');
      var targetX = Math.max(830, Math.min(1060, (W.ryo ? W.ryo.x + 85 : 880))), targetY = Math.max(660, Math.min(780, (W.ryo ? W.ryo.y + 80 : 720)));
      gg276WalkTo(flip, targetX, targetY, 135, function () {
        try {
          if (typeof c2Face === 'function' && W.ryo) { c2Face(W.ryo, flip.x, flip.y); gg276Face(flip, W.ryo.x, W.ryo.y); if (W.aoi) c2Face(W.aoi, flip.x, flip.y); }
        } catch (eF) {}
        evn('gg276:beat3:banter');
        talk([
          ['n13flip', '(brushing off his jacket) Well, well. Look at you two.'],
          ['n13flip', 'Masa face-down by his own lever. Beautiful work, rookies. Really.'],
          ['aoi', 'Where were you, Flip?'],
          ['n13flip', 'Right outside, sweetheart. Somebody had to watch the yard door. That\u2019s the hard part.'],
          ['n13flip', 'Now. That medallion. Nails wants it in his hands tonight, and he\u2019s touchy about who carries it.'],
          ['ryo', 'We\u2019ll carry it.'],
          ['n13flip', 'Course you will. But Nails trusts me with the delicate stuff. Hand it over and I\u2019ll walk it in for you. Looks better for all of us.'],
          ['aoi', 'He wants to hand it over himself.'],
          ['ryo', '\u2026'],
          ['n13flip', 'Come on. I\u2019ll lead you straight to the booth. You\u2019ll get your thank-you from Nails himself.']
        ], function () {
          /* Clean Chained Echoes handover beat (no sprite-to-sprite handoff animations) */
          var r2 = W.ryo;
          gg276WalkTo(r2, flip.x - 42, flip.y + 4, 120, function () {
            try { if (typeof c2Face === 'function') { c2Face(r2, flip.x, flip.y); gg276Face(flip, r2.x, r2.y); } } catch (eF2) {}
            gg276GlintAt((r2.x + flip.x) / 2, r2.y - 26, '#ffe58a');
            try { AU.play('place', { gain: 0.65 }); } catch (eA) {}
            talk([['', '<p class="dim">Handed the Masa Medallion to Flip.</p>']], function () {
              evn('gg276:beat3:exitwalk');
              /* Flip leads Ryo and Aoi out the south door in real walk cycles; keep all sprites visible until fade is 100% opaque */
              var a2 = W.aoi;
              gg276WalkTo(flip, 800, 1035, 130);
              if (a2) { a2.actMove = 1; gg276WalkTo(a2, 835, 990, 125); }
              later(160, function () {
                gg276WalkTo(r2, 775, 995, 125, function () {
                  beat4Transition(flip);
                });
              });
            });
          });
        });
      });
    }

    /* --- BEAT 4: Movie Fade to Black (Masa's Base flips to 2-room revisit) -> Ginko Shotengai Arcade --- */
    function beat4Transition(flipFromDshut) {
      evn('gg276:beat4:fade');
      var flipA = null;
      gg276FadeSwap(function () {
        /* While screen is 100% black (no_early_despawn_before_fade): despawn dshut Flip, switch Masa's Base to 2-room revisit, enter arcade */
        try { if (flipFromDshut) killN(flipFromDshut); } catch (eK) {}
        var md = document.getElementById('gg276MasaDown'); if (md) md.remove();
        s.revisit2Room = 1; s.debrief = 'due'; sv();
        evn('gg276:revisit:armed');
        c2Go('arcade');
        W.cut = true; W.c2busy = 1; W.path = [];
        try {
          var b = (W.c2n && W.c2n.boss) || null;
          var bx = b ? b.x : (C2LM && C2LM.arcade ? C2LM.arcade.bat[0] : 3300);
          var by = b ? b.y : (C2LM && C2LM.arcade ? C2LM.arcade.bat[1] : 520);
          var startY = by + 230;
          if (W.ryo) { W.ryo.x = bx - 30; W.ryo.y = startY; W.ryo.dir = 3; place(W.ryo, 0); }
          if (W.aoi) { W.aoi.actMove = 1; W.aoi.x = bx + 28; W.aoi.y = startY + 6; W.aoi.dir = 3; place(W.aoi, 0); }
          if (typeof c2SideTrail === 'function') c2SideTrail();
          flipA = mkNpc('n13flip', bx - 78, startY - 20, -Math.PI / 2, 'gg276');
          if (typeof camera === 'function') camera(true);
        } catch (ePos) {}
      }, function () {
        /* Fade in inside Ginko Shotengai Arcade: Ryo, Aoi, and Flip walk up together toward Nails' booth (Item #6) */
        evn('gg276:beat4:arcade_in');
        var b = (W.c2n && W.c2n.boss) || null;
        var bx = b ? b.x : (C2LM && C2LM.arcade ? C2LM.arcade.bat[0] : 3300);
        var by = b ? b.y : (C2LM && C2LM.arcade ? C2LM.arcade.bat[1] : 520);
        var startY = by + 230;
        if (!flipA || !flipA.el || !flipA.el.isConnected) flipA = mkNpc('n13flip', bx - 78, startY - 20, -Math.PI / 2, 'gg276');
        if (W.aoi) { W.aoi.actMove = 1; W.aoi.x = bx + 28; W.aoi.y = startY + 6; W.aoi.dir = 3; place(W.aoi, 0); }
        var arrived = 0, need = (W.aoi ? 3 : 2);
        var onArr = function () {
          if (++arrived < need) return;
          try {
            if (typeof c2Face === 'function') {
              c2Face(W.ryo, bx, by);
              if (W.aoi) c2Face(W.aoi, bx, by);
              gg276Face(flipA, bx, by);
            }
          } catch (eF) {}
          beat5Booth(flipA);
        };
        gg276WalkTo(flipA, bx - 78, by + 96, 115, onArr);
        if (W.aoi) {
          /* Ernest 7889075563 #4: Aoi walks straight up beside Ryo (no pathfinding detour west and back), stays under cutscene
             control (actMove held) so nothing walks her off, and finishes beside Ryo facing north toward Nails */
          W.aoi.actMove = 1; W.aoi._noRoute = 1;
          gg276WalkTo(W.aoi, bx + 28, by + 118, 115, function () {
            try { W.aoi._noRoute = 0; W.aoi.actMove = 1; W.aoi.dir = 3; W.aoi.moving = false; if (typeof animWalk === 'function') animWalk(W.aoi, 0); place(W.aoi, 0); evn('gg276:beat4:aoi_beside_ryo'); } catch (eAb) {}
            onArr();
          });
        }
        gg276WalkTo(W.ryo, bx - 22, by + 116, 115, onArr);
      });
    }

    /* --- BEAT 5: Nails' Booth Credit-Steal + Flip Medallion Handoff -> Direct Cut to Back Room Lacquer Box -> Outside Nails' Base Send-Off --- */
    function beat5Booth(flipA) {
      evn('gg276:beat5:booth');
      var b = (W.c2n && W.c2n.boss) || null;
      var bx = b ? b.x : (C2LM && C2LM.arcade ? C2LM.arcade.bat[0] : 3300);
      var by = b ? b.y : (C2LM && C2LM.arcade ? C2LM.arcade.bat[1] : 520);
      talk([
        ['n13flip', 'All wrapped up, boss. Just like I drew it up. I broke Masa\u2019s line, knocked him out, and brought you the medallion myself.'],
        ['ryo', 'What?! You weren\u2019t even\u2014'],
        ['aoi', 'Drop it, Ryo.'],
        ['', '<p class="dim">Nails\u2019 eyes flick from Flip\u2019s spotless jacket to Ryo\u2019s scraped knuckles.</p>']
      ], function () {
        /* Item #7: Flip walks up to Nails (active walk cycle) and visually hands him Masa's medallion */
        gg276WalkTo(flipA, bx - 36, by + 58, 115, function () {
          try { if (typeof c2Face === 'function') gg276Face(flipA, bx, by); } catch (eFf) {}
          gg276GlintAt((flipA.x + bx) / 2, by + 22, '#ffe58a');
          try { AU.play('place', { gain: 0.65 }); } catch (eA) {}
          evn('gg276:beat5:flip_handoff');
          talk([
            ['', '<p class="dim">Flip steps up to the booth and hands Masa\u2019s medallion across to Nails.</p>']
          ], function () {
            gg276PurpleFlash();
            talk([
              ['', '<p class="dim">Nails turns Masa\u2019s medallion over under the booth lamp. For a moment the light on it goes purple.</p>'],
              ['mb2_arcade', 'And these two?'],
              ['n13flip', 'Oh, they took out the basic thugs. Worth keeping \u2019em around for the grunt work.'],
              ['mb2_arcade', 'Masa\u2019s medallion. And Masa himself?'],
              ['ryo', 'He\u2019s down. His yard answers to you now.'],
              ['mb2_arcade', 'Good. I\u2019ll send a couple of my boys to pick Masa up and put him somewhere I can watch him. A boss goes down, his people don\u2019t. They wait. They remember who they used to answer to.'],
              ['aoi', 'So you keep him close.'],
              ['mb2_arcade', '{slow}Closer than that.{/slow} My yard. My lights. My clock.']
            ], function () {
              /* Item #8 (no_early_despawn_before_fade): keep Flip visible in place until fade-to-black is 100% opaque */
              beat5BackRoom(flipA);
            });
          });
        });
      });
    }

    function beat5BackRoom(flipFromArcade) {
      evn('gg276:beat5:nback_cut');
      var nailsB = null, flipB = null;
      gg276FadeSwap(function () {
        /* Despawn arcade Flip only while fade-to-black is 100% opaque */
        try { if (flipFromArcade) killN(flipFromArcade); } catch (eK) {}
        /* Direct cinematic cut straight into Nails' Back Room (no long hallway walk; layout/props untouched) */
        c2Go('nback', [1180, 740, 3]);
        W.cut = true; W.c2busy = 1; W.path = [];
        try {
          if (W.ryo) { W.ryo.x = 1185; W.ryo.y = 745; W.ryo.dir = 3; place(W.ryo, 0); }
          if (W.aoi) { W.aoi.actMove = 1; W.aoi.x = 1265; W.aoi.y = 760; W.aoi.dir = 3; place(W.aoi, 0); }
          if (typeof c2SideTrail === 'function') c2SideTrail();
          nailsB = mkNpc('mb2_arcade', 1305, 625, -Math.PI / 2, 'gg276');
          flipB = mkNpc('n13flip', 1095, 700, 0, 'gg276');
          if (typeof camera === 'function') camera(true);
        } catch (eNb) {}
      }, function () {
        evn('gg276:beat5:nback_in');
        talk([['mb2_arcade', 'Some things you keep where only you can reach them.']], function () {
          /* Lock Masa Medallion into the black lacquer box MASA slot */
          var e = E(); e.nsShrine = e.nsShrine || {}; e.nsShrine.depot = 1; sv();
          if (typeof NS.shrineSync === 'function') NS.shrineSync();
          try { AU.play('place', { gain: 0.8 }); } catch (eA) {}
          gg276ShowBoxCloseup(true);
          evn('gg276:beat5:masa_slot');
          talk([
            ['', '<p class="dim">Nails sets the medallion into the MASA slot of the black lacquer box, closes it, and turns two padlocks. A key turns. Then another.</p>'],
            ['mb2_arcade', 'It stays in the box. One slot for every one of these crooks. One\u2019s full now.']
          ], function () {
            gg276ShowBoxCloseup(false);
            /* Item #9: cut Masa's crew lines; Nails turns to face Ryo & Aoi straight into "Next up is Goda...", then turns to face Flip */
            try {
              if (nailsB && W.ryo && typeof c2Face === 'function') {
                var midX = W.aoi ? (W.ryo.x + W.aoi.x) / 2 : W.ryo.x;
                var midY = W.aoi ? (W.ryo.y + W.aoi.y) / 2 : W.ryo.y;
                gg276Face(nailsB, midX, midY);
              }
            } catch (eFn1) {}
            evn('gg276:beat5:nails_face_duo');
            talk([
              ['mb2_arcade', 'Next up is G\u014dda. He\u2019s been watching me from his bathhouse long enough \u2014 I want G\u014dda\u2019s medallion in the next slot.']
            ], function () {
              try {
                if (nailsB && flipB && typeof c2Face === 'function') {
                  gg276Face(nailsB, flipB.x, flipB.y);
                  gg276Face(flipB, nailsB.x, nailsB.y);
                }
              } catch (eFn2) {}
              evn('gg276:beat5:nails_face_flip');
              talk([
                ['mb2_arcade', 'Flip \u2014 time for the next target. Take these two with you.'],
                ['n13flip', 'Sure thing, boss.']
              ], function () {
                /* no_early_despawn_before_fade: keep Nails and Flip visible until fade-to-black is 100% opaque */
                beat5Overworld(nailsB, flipB);
              });
            });
          });
        });
      });
    }

    function beat5Overworld(nailsFromBack, flipFromBack) {
      evn('gg276:beat5:overworld_cut');
      var flipO = null;
      var ARC_X = 2180, ARC_Y = 3352;
      gg276FadeSwap(function () {
        /* Despawn nback NPCs only while fade-to-black is 100% opaque */
        try { if (nailsFromBack) killN(nailsFromBack); if (flipFromBack) killN(flipFromBack); } catch (eK) {}
        /* Ensure Ginkgo Arcade stays permanently open (no purple Punk doorman, no padlock) */
        var e0 = E(); e0.baseOpen_arc = 1; e0.guardGone_arcade = 1; sv();
        /* Direct cinematic exit straight outside Nails' base in town */
        c2Go('town', [ARC_X, ARC_Y + 64, 0]);
        W.cut = true; W.c2busy = 1; W.path = [];
        try {
          if (W.ryo) { W.ryo.x = ARC_X - 24; W.ryo.y = ARC_Y + 72; W.ryo.dir = 2; place(W.ryo, 0); }
          if (W.aoi) { W.aoi.actMove = 1; W.aoi.x = ARC_X - 68; W.aoi.y = ARC_Y + 78; W.aoi.dir = 2; place(W.aoi, 0); }
          if (typeof c2SideTrail === 'function') c2SideTrail();
          /* Item #11: Flip stands clearly outside Ginkgo Arcade facing Ryo & Aoi */
          flipO = mkNpc('n13flip', ARC_X + 46, ARC_Y + 66, Math.PI, 'gg276');
          if (flipO && flipO.el) { flipO.el.style.visibility = 'visible'; flipO.el.style.display = ''; flipO.el.style.opacity = '1'; }
          if (typeof c2Face === 'function' && W.ryo && flipO) { c2Face(W.ryo, flipO.x, flipO.y); if (W.aoi) c2Face(W.aoi, flipO.x, flipO.y); gg276Face(flipO, W.ryo.x, W.ryo.y); }
          if (typeof camera === 'function') camera(true);
        } catch (eOv) {}
      }, function () {
        if (!flipO || !flipO.el || !flipO.el.isConnected) {
          flipO = mkNpc('n13flip', ARC_X + 46, ARC_Y + 66, Math.PI, 'gg276');
          if (typeof c2Face === 'function' && W.ryo && flipO) { c2Face(W.ryo, flipO.x, flipO.y); if (W.aoi) c2Face(W.aoi, flipO.x, flipO.y); gg276Face(flipO, W.ryo.x, W.ryo.y); }
        }
        evn('gg276:beat5:flip_sendoff');
        talk([
          ['n13flip', 'Alright, you heard Nails \u2014 G\u014dda\u2019s next. Hit his streets, either order, you know how it works. Call me if you need me \u2014 I\u2019ll meet you there.']
        ], function () {
          /* Item #11: Flip walks back inside Ginkgo Arcade with active walk cycle (zero sliding) and clean entry/despawn */
          evn('gg276:beat5:flip_walk_in');
          gg276WalkTo(flipO, ARC_X, ARC_Y - 6, 125, function () {
            try { if (flipO) killN(flipO); } catch (eK) {}
            try { AU.play('door', { gain: 0.45 }); } catch (eDr) {}
            /* Item #12: Ryo & Aoi's quiet overworld aside (purple-hands line cut; keep "He doesn't want the streets — he wants people he can watch." + closing smile / walk-off) */
            try { if (W.ryo && W.aoi && typeof c2Face === 'function') { c2Face(W.ryo, W.aoi.x, W.aoi.y); evn('gg276:beat5:ryo_face_aoi'); } } catch (eRf) {} /* Ernest 7889075563 #6: Ryo turns to face Aoi for the closing aside */
            talk([
              ['ryo', '{quiet}He locked it away like it was already his.{/quiet}'],
              ['ryo', 'He doesn\u2019t want the streets \u2014 he wants people he can watch.'],
              ['aoi', 'Then we keep counting the slots. Smile. Walk.']
            ], function () {
              /* Activate Stage 2 Goda street-takeover quest & unlock player controls immediately */
              var e = E();
              e.tk = e.tk || {}; e.tk.d1 = 1;
              e.nsShrine = e.nsShrine || {}; e.nsShrine.depot = 1;
              s.debrief = 'done'; s.postMasaDone = 1; s.postMasaFlow = 0; s.revisit2Room = 1;
              sv();
              GG276_RUN = 0;
              if (W.aoi) W.aoi.actMove = 0;
              W.cut = false; W.dlg = false; W.c2busy = 0; W.fading = false; W.path = [];
              try { if (typeof cinBars === 'function') cinBars(0); } catch (eCb) {}
              try { if (typeof resetTrail === 'function' && W.ryo) resetTrail(W.ryo.x, W.ryo.y, W.ryo.dir); } catch (eTr) {}
              ev('world:tk:briefed:d1');
              evn('gg276:done');
              try { if (typeof c2SqRefresh === 'function') c2SqRefresh(); } catch (eSq) {}
              try { if (typeof hud === 'function') hud(); } catch (eH) {}
              try { if (typeof qBanner === 'function') qBanner('NAILS\u2019 ORDERS', 'G\u014dda\u2019s Hustlers', 'G\u014dda\u2019s streets \u2014 either order.'); } catch (eQb) {}
            });
          });
        });
      });
    }
  }
  function gg276ShutterWanted() {
    try {
      if (room() !== 'dshut') return false;
      var e = c2S().e || {};
      if (!e.shutterOpen) return false;
      return !!(nailsRun && nailsRun());
    } catch (e) { return false; }
  }
  function gg276FallbackOpenShutter(host) {
    var cv = document.createElement('canvas'); cv.id = 'gg276ShutterOpen'; cv.width = 920; cv.height = 340;
    cv.dataset.open = '1';
    var g = cv.getContext('2d');
    g.fillStyle = '#18181e'; g.fillRect(0, 0, 920, 340);
    g.fillStyle = '#0b0908'; g.fillRect(24, 46, 872, 280);
    for (var j = 0; j < 42; j += 12) { g.fillStyle = j % 24 ? '#6e737b' : '#5d626a'; g.fillRect(24, 8 + j, 872, 10); }
    g.fillStyle = '#e0b02a'; g.fillRect(0, 0, 24, 340); g.fillRect(896, 0, 24, 340);
    g.fillStyle = '#dba31b'; g.fillRect(20, 318, 880, 14);
    cv.style.cssText = 'position:absolute;left:340px;top:14px;width:920px;height:340px;z-index:3;pointer-events:none';
    host.appendChild(cv);
    return cv;
  }
  function syncOpenShutter() {
    try {
      var ex = document.getElementById('gg276ShutterOpen');
      if (!gg276ShutterWanted()) { if (ex) ex.remove(); return; }
      var live = document.querySelector('.bmL:not(#gg276ShutterOpen)');
      if (live) { if (ex) ex.remove(); return; }
      if (ex && ex.isConnected) return;
      var host = (typeof wkitLayer === 'function' && wkitLayer()) || document.getElementById('wisp') || document.getElementById('wimap');
      if (!host) return;
      if (window.__gg276ShutterHTML) {
        var box = document.createElement('div');
        box.innerHTML = window.__gg276ShutterHTML;
        var el = box.firstElementChild;
        if (el) {
          el.id = 'gg276ShutterOpen';
          el.dataset.open = '1';
          if (window.__gg276ShutterTf) el.style.transform = window.__gg276ShutterTf;
          el.style.pointerEvents = 'none';
          el.style.zIndex = '3';
          host.appendChild(el);
          return;
        }
      }
      gg276FallbackOpenShutter(host);
    } catch (eS) { evn('err:shutter:' + (eS && eS.message)); }
  }
  NS.syncOpenShutter = syncOpenShutter;
  if (typeof c2Frame === 'function') { var frSh = c2Frame; c2Frame = function (dt) { var r = frSh.apply(this, arguments); try { syncOpenShutter(); } catch (eF) {} return r; }; }

  NS.runPostMasa = runPostMasa;
  evn('ready');
  } catch (eM) { try { ev('world:ns:err:init:' + (eM && eM.message)); console.warn('NS init', eM); } catch (e2) {} }
})(typeof window !== 'undefined' ? window : this);
/* NSHIFT_END */
/* GW_BEGIN */
root.GW_ART = {"gw_chan_fig":"assets/img/483b99386dc0c87e.webp","gw_chan_fig_hurt":"assets/img/f6290ea646c1c084.webp","gw_chan_hurt":"assets/img/ea0259dca214ff17.webp","gw_chan_idle":"assets/img/121966d33f612572.webp","gw_chan_kn":"assets/img/a38533d1793e467f.webp","gw_chan_lie":"assets/img/c84720fef4f36717.webp","gw_chan_map":"assets/img/beb789b51d7e4087.webp","gw_chan_run":"assets/img/f7daf189a91353a2.webp","gw_chan_walk":"assets/img/492574ceb80e314b.webp","gw_hand_fig":"assets/img/51226d1651eaafb9.webp","gw_hand_fig_hurt":"assets/img/4aba738902458b6a.webp","gw_hand_hurt":"assets/img/3142cd4c4c3ac385.webp","gw_hand_idle":"assets/img/02c4d5a5dd81056d.webp","gw_hand_kn":"assets/img/74d98a8d5a3ec03a.webp","gw_hand_lie":"assets/img/2cd0966d9aa3cdbb.webp","gw_hand_map":"assets/img/44ceefdef08b317f.webp","gw_hand_run":"assets/img/98594c1a2708c80c.webp","gw_hand_walk":"assets/img/339eaf7a84ffa700.webp","gw_port_fig":"assets/img/c70b88baf5856679.webp","gw_port_fig_hurt":"assets/img/db2e63af9de23b41.webp","gw_port_hurt":"assets/img/dd0b50a14802b001.webp","gw_port_idle":"assets/img/3392ed840ca99d1d.webp","gw_port_kn":"assets/img/a0bbbb84c0d30386.webp","gw_port_lie":"assets/img/e1f503aac7857e12.webp","gw_port_map":"assets/img/0aa58f0981a0b347.webp","gw_port_run":"assets/img/6c8f1403ceec6f17.webp","gw_port_walk":"assets/img/fd24bf7095996893.webp","gw_tsuge_fig":"world/gw_tsuge_fig.webp?v=redraw1","gw_tsuge_fig_hurt":"world/gw_tsuge_fig_hurt.webp?v=redraw1","gw_tsuge_hurt":"world/gw_tsuge_hurt.webp?v=redraw1","gw_tsuge_idle":"world/gw_tsuge_idle.webp?v=redraw1","gw_tsuge_kn":"world/gw_tsuge_kn.webp?v=v6722","gw_tsuge_lie":"world/gw_tsuge_lie.webp?v=redraw1","gw_tsuge_map":"world/gw_tsuge_map.webp?v=redraw1","gw_tsuge_run":"assets/img/b82e26c01a882e44.webp","gw_tsuge_walk":"world/gw_tsuge_walk.webp?v=redraw1"};
/* FFF_GW (gwtower): the Gray Wardens' Central Tower base and the Chapter 2 finale. Plan: /workspace/goda-plan/TOWER_CH2_FINALE_DRAFT.md (Option A, "the crack house").
 * After the Fifth Line the tower door opens into a 13-room base (2 safe rooms), Ban waits at the express-lift gate (room 13), Kagero on the roof.
 * Ban only watches from a high window as you go in. Built in phases (NOTES: /workspace/gw-tower/NOTES.md). Wraps only; every hook falls through
 * outside the Tower. No always-on loops: room work rides c2Pop / c2Go / c2ActC; the only tick rides c2Frame and returns at once outside the Tower. */
(function () {
  try {
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || typeof c2Frame !== 'function' || typeof C2W === 'undefined' || !C2W || typeof C2R === 'undefined') { try { ev('world:gw:skip'); } catch (e0) {} return; }
  var PI = Math.PI, U_ = -PI / 2, D_ = PI / 2;
  var GW = root.FFF_GW = { v: 1 };
  var ART = root.GW_ART || {};
  var ARRIVE = GW.ARRIVE = {};
  function evg(k) { try { ev('world:gw:' + k); } catch (e) {} }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evg('err:later:' + (e && e.message)); } }, ms); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy || W.gwBusy || document.getElementById('nqsting')); }
  function talk(L, done) { W.dlg = true; scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  function whenFree(fn, n) { n = n || 0; if (!busy()) { try { fn(); } catch (e) { evg('err:free:' + (e && e.message)); } return; } later(n < 160 ? 250 : 1000, function () { whenFree(fn, n + 1); }); }
  function D(t) { return ['', '<p class="dim">' + t + '</p>']; }
  function lockIn(v) { if (v) { W.cut = true; W.path = []; if (W.ryo) W.ryo.v = 0; try { stickEnd(); } catch (e) {} } else W.cut = false; }
  function path() { var p = 'balanced'; try { p = c2Path(); } catch (e) {} return p === 'fierce' || p === 'strategic' ? p : 'balanced'; }
  function pp(o) { return (o[path()] || o.balanced || []).slice(); }
  function G() { var e = E(); if (!e.gw || typeof e.gw !== 'object') e.gw = { seen: {}, keys: {}, look: {} }; var g = e.gw; g.seen = g.seen || {}; g.keys = g.keys || {}; g.look = g.look || {}; return g; }
  GW.G = G;
  /* the Tower is live from the Fifth Line until Kagero falls (old saves that already beat Ban at the door still climb; his gate is empty) */
  function live() { try { var e = E(); return on() && !!e.roofTold && !e.bossWon && !e.ch2done; } catch (x) { return false; } }
  GW.live = live;
  function owed() { var e = E(); return !!(e.hbDone && (!e.banL2 || !e.banL3)); } /* CH2BAN's street lesson still due: the door Ban plays it first */
  /* ---------------- the Tower room painters (code-drawn, once per entry, one canvas kept: the current room) ----------------
   * Same ink + flat cel kit as the strip interiors (FFF_S2P.p6H). Every room: a wall band (T px), a floor, dark side walls with door gaps,
   * a south lip, and the building's crack: a hairline in the lobby that widens floor by floor (static paint; no loops). */
  var PH = (root.FFF_S2P && root.FFF_S2P.p6H) || null;
  var INK = '#1a1220';
  function hb(g, x, y, w, h, f, lw, r) { if (PH) return PH.box(g, x, y, w, h, f, lw, r); g.fillStyle = f; g.fillRect(x, y, w, h); }
  function he(g, x, y, rx, ry, f, lw) { if (PH) return PH.ell(g, x, y, rx, ry, f, lw); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = f; g.fill(); }
  function ht(g, s, x, y, px, col, wt, al) { if (PH) return PH.tx(g, s, x, y, px, col, wt, al); g.font = (wt || 900) + ' ' + px + 'px sans-serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
  function glow(g, x, y, r, col) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  function rnd(seed) { var v = seed >>> 0 || 1; return function () { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; }
  function marble(g, x, y, w, h, c1, c2, s, seed) { var R = rnd(seed || 3); for (var j = y, b = 0; j < y + h; j += s, b++) for (var i = x, a = 0; i < x + w; i += s, a++) {
      g.fillStyle = (a + b) % 2 ? c1 : c2; g.fillRect(i, j, Math.min(s, x + w - i), Math.min(s, y + h - j));
      g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1.2; g.beginPath(); var vx = i + R() * s; g.moveTo(vx, j); g.bezierCurveTo(vx + 14, j + s * 0.3, vx - 10, j + s * 0.6, vx + R() * 20 - 10, Math.min(y + h, j + s)); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1.5; for (var yy = y; yy <= y + h; yy += s) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); } for (var xx = x; xx <= x + w; xx += s) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); } }
  function concrete(g, x, y, w, h, c, seed) { g.fillStyle = c; g.fillRect(x, y, w, h); var R = rnd(seed || 9); for (var i = 0; i < w * h / 2600; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.04 + R() * 0.06) + ')'; g.fillRect(x + R() * w, y + R() * h, 2 + R() * 5, 2 + R() * 3); }
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (var xx = x + 160; xx < x + w; xx += 160) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); } for (var yy = y + 160; yy < y + h; yy += 160) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); } }
  function planks(g, x, y, w, h, c1, c2, bh) { for (var j = y, n = 0; j < y + h; j += bh, n++) { g.fillStyle = n % 2 ? c1 : c2; g.fillRect(x, j, w, Math.min(bh, y + h - j)); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, j + bh - 2, w, 2); for (var i = x + ((n * 97) % 220); i < x + w; i += 220) g.fillRect(i, j, 2, bh); } }
  function carpet(g, x, y, w, h, c1, c2) { g.fillStyle = c1; g.fillRect(x, y, w, h); g.fillStyle = c2; for (var j = y + 20; j < y + h; j += 40) for (var i = x + ((j / 40) % 2 ? 20 : 0); i < x + w; i += 40) { g.beginPath(); g.moveTo(i, j - 6); g.lineTo(i + 6, j); g.lineTo(i, j + 6); g.lineTo(i - 6, j); g.closePath(); g.fill(); } }
  /* the wall band: panels + skirting; doors are cut into it by the room's door list */
  function wallBand(g, w, T, c1, c2, panel) { g.fillStyle = c1; g.fillRect(90, 0, w - 180, T); for (var x = 90; x < w - 90; x += (panel || 120)) { g.fillStyle = c2; g.fillRect(x, 30, 4, T - 50); }
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(90, 0, w - 180, 26); g.fillStyle = '#16131a'; g.fillRect(90, T - 18, w - 180, 18); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(90, T - 18, w - 180, 2); }
  function sideWalls(g, w, h, T, D) { g.fillStyle = '#17141c'; g.fillRect(0, 0, 90, h); g.fillRect(w - 90, 0, 90, h); g.fillRect(90, h - 50, w - 180, 50);
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(86, T, 4, h - T - 50); g.fillRect(w - 90, T, 4, h - T - 50);
    (D || []).forEach(function (d) { var p = d.p;
      if (d.side === 'W' || d.side === 'E') { var x0 = d.side === 'W' ? 0 : w - 90; g.fillStyle = '#2a2430'; g.fillRect(x0, p - 70, 90, 140); g.fillStyle = 'rgba(255,220,160,.10)'; g.fillRect(x0, p - 70, 90, 140);
        g.fillStyle = '#0e0c12'; g.fillRect(d.side === 'W' ? 0 : w - 18, p - 70, 18, 140); hb(g, x0 + (d.side === 'W' ? 70 : 0), p - 74, 20, 148, '#3a3240', 3, 2); if (d.lab) ht(g, d.lab, d.side === 'W' ? 45 : w - 45, p - 88, 10, '#d8d2c4', 900); }
      else if (d.side === 'S') { g.fillStyle = 'rgba(255,220,160,.10)'; g.fillRect(p - 60, h - 50, 120, 50); g.fillStyle = '#2a2430'; g.fillRect(p - 60, h - 50, 120, 50); g.fillStyle = 'rgba(255,230,190,.10)'; g.fillRect(p - 60, h - 50, 120, 50); }
      else if (d.side === 'N') doorN(g, p, T, d); });
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(90, 2, w - 180, h - 52);
    var vg = g.createRadialGradient(w / 2, h * 0.58, 260, w / 2, h * 0.58, Math.max(w, h) * 0.66); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,6,12,.42)'); g.fillStyle = vg; g.fillRect(0, 0, w, h); }
  function doorN(g, x, T, d) { var k = d.kind || 'door';
    if (k === 'lift' || k === 'freight' || k === 'express') { var wd = k === 'freight' ? 170 : 130; hb(g, x - wd / 2 - 10, T - 190, wd + 20, 190, k === 'express' ? '#6a5222' : '#3a3a42', 4, 3);
      hb(g, x - wd / 2, T - 176, wd / 2 - 1, 176, k === 'express' ? '#c49a3e' : '#7a7c86', 2, 0); hb(g, x + 1, T - 176, wd / 2 - 1, 176, k === 'express' ? '#b08a36' : '#6e7078', 2, 0);
      if (k === 'freight') { g.strokeStyle = 'rgba(20,18,24,.6)'; g.lineWidth = 3; for (var yy = T - 166; yy < T; yy += 18) { g.beginPath(); g.moveTo(x - wd / 2, yy); g.lineTo(x + wd / 2, yy); g.stroke(); } }
      if (k === 'express') { g.strokeStyle = '#3a2a10'; g.lineWidth = 3; for (var xx = x - wd / 2 + 10; xx < x + wd / 2; xx += 16) { g.beginPath(); g.moveTo(xx, T - 176); g.lineTo(xx + 8, T); g.moveTo(xx + 8, T - 176); g.lineTo(xx, T); g.stroke(); } }
      hb(g, x - 34, T - 214, 68, 20, '#1a1620', 2, 3); ht(g, d.dead ? '\u2014 \u2014' : (d.floor || '\u25b2'), x, T - 204, 11, d.dead ? '#6a6a72' : '#ffb84a', 900);
      if (d.dead) { hb(g, x - 50, T - 110, 100, 28, '#e8d24a', 2, 2); ht(g, 'OUT OF ORDER', x, T - 96, 11, '#1a1220', 900); } }
    else if (k === 'stair') { hb(g, x - 70, T - 170, 140, 170, '#141218', 4, 2); for (var i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#2c2834' : '#24202c'; g.fillRect(x - 64, T - 164 + i * 27, 128, 27); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x - 64, T - 164 + i * 27, 128, 2); }
      hb(g, x - 40, T - 200, 80, 22, '#1e5a36', 2, 3); ht(g, '\u975e\u5e38\u53e3 STAIR', x, T - 189, 10, '#d8ffe6', 900); }
    else { hb(g, x - 60, T - 160, 120, 160, '#2c2430', 4, 3); hb(g, x - 50, T - 150, 100, 150, d.col || '#4a4450', 2, 2); he(g, x + 36, T - 70, 4, 4, '#c9a54a', 1.5);
      if (d.lab) { hb(g, x - 46, T - 186, 92, 20, '#1a1220', 2, 3); ht(g, d.lab, x, T - 176, 10, '#e8e0cc', 900); } }
    if (d.reader) { hb(g, x + (d.kind === 'freight' ? 100 : 76), T - 120, 22, 34, '#2a2e36', 2, 3); he(g, x + (d.kind === 'freight' ? 111 : 87), T - 96, 3, 3, d.reader, 1); glow(g, x + (d.kind === 'freight' ? 111 : 87), T - 96, 12, d.reader === '#40e070' ? 'rgba(64,224,112,.5)' : 'rgba(255,60,60,.5)'); } }
  /* the crack: a jagged line, purple-gray light, chalk width ticks and a brass gauge beside it (static) */
  function crack(g, x, y0, y1, wide, seed, gauge) { var R = rnd(seed || 5), pts = [], y = y0, xx = x; while (y < y1) { pts.push([xx, y]); y += 14 + R() * 18; xx += (R() - 0.5) * 22; } pts.push([xx, y1]);
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = 'rgba(150,110,210,.22)'; g.lineWidth = 10 + wide * 10; g.beginPath(); pts.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke();
    g.strokeStyle = '#120c1a'; g.lineWidth = 2 + wide * 3; g.stroke(); g.strokeStyle = 'rgba(200,170,255,.75)'; g.lineWidth = Math.max(1, wide * 1.6); g.stroke(); g.restore();
    if (gauge) { var gy = (y0 + y1) / 2; he(g, x + 34, gy, 13, 13, '#c9a54a', 2); he(g, x + 34, gy, 9, 9, '#f4ecd6', 1.2); g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 34, gy); g.lineTo(x + 34 + 7 * Math.cos(-0.6 - wide), gy + 7 * Math.sin(-0.6 - wide)); g.stroke(); } }
  function crackFloor(g, x0, y0, x1, y1, wide, seed) { var R = rnd(seed || 11), pts = [], n = 12; for (var i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n + (R() - 0.5) * 18, y0 + (y1 - y0) * i / n + (R() - 0.5) * 18]);
    g.save(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(150,110,210,.25)'; g.lineWidth = 14 + wide * 16; g.beginPath(); pts.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke();
    g.strokeStyle = '#0c0812'; g.lineWidth = 3 + wide * 6; g.stroke(); g.strokeStyle = 'rgba(210,180,255,.8)'; g.lineWidth = 1 + wide * 2; g.stroke(); g.restore(); }
  function desk(g, x, y, w, h, c, lw) { hb(g, x, y, w, h, c || '#5a4636', lw || 3, 3); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + 4, y + 4, w - 8, 4); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + h, w, 8); }
  function paper(g, x, y, w, h, rot) { g.save(); g.translate(x, y); g.rotate(rot || 0); hb(g, -w / 2, -h / 2, w, h, '#f2eee2', 1.4, 1); g.fillStyle = '#9a96a0'; for (var i = 0; i < 4; i++) g.fillRect(-w / 2 + 4, -h / 2 + 5 + i * 5, w - 8, 1.4); g.restore(); }
  function crate(g, x, y, s, lab) { hb(g, x, y, s, s * 0.8, '#a07a4a', 3, 2); g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 4, y + 4); g.lineTo(x + s - 4, y + s * 0.8 - 4); g.moveTo(x + s - 4, y + 4); g.lineTo(x + 4, y + s * 0.8 - 4); g.stroke(); hb(g, x, y, s, 10, '#b88a56', 2, 1); if (lab) ht(g, lab, x + s / 2, y + s * 0.4, 10, '#2a1a0e', 900); }
  function disc(g, x, y, r, tint) { he(g, x, y, r, r * 0.9, '#16141a', 1.5); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r * 0.66, r * 0.6, 0, 0, 7); g.stroke(); if (tint) glow(g, x, y, r * 2.2, tint); }
  function screenBank(g, x, y, cols, rows, labs) { for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { var sx = x + c * 92, sy = y + r * 70; hb(g, sx, sy, 84, 62, '#101218', 3, 3); hb(g, sx + 6, sy + 6, 72, 44, ['#1d3a4a', '#22384a', '#2a2a46', '#3a2a40'][(c + r) % 4], 1.2, 1);
      g.fillStyle = 'rgba(160,220,255,.16)'; for (var k = 0; k < 5; k++) g.fillRect(sx + 8, sy + 9 + k * 8, 68, 2); if (labs && labs[r * cols + c]) ht(g, labs[r * cols + c], sx + 42, sy + 56, 8, '#9fd8ff', 800); } glow(g, x + cols * 46, y + rows * 35, cols * 70, 'rgba(120,200,255,.10)'); }
  function lamp(g, x, y, r, col) { glow(g, x, y + 40, r, col || 'rgba(255,226,170,.20)'); he(g, x, y, 26, 8, '#2a2630', 2); }
  function rack(g, x, y, n) { hb(g, x, y, n * 24 + 10, 12, '#3a2e24', 2, 2); for (var i = 0; i < n; i++) { var cx = x + 14 + i * 24; g.fillStyle = '#8a8c94'; g.beginPath(); g.moveTo(cx, y + 10); g.lineTo(cx - 12, y + 60); g.lineTo(cx + 12, y + 60); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(cx - 3, y + 16, 3, 40); } }
  var PAINT = {};
  /* 1. Lobby: dull gray marble, rain on the glass (the south wall), the dead public lift, the tenant board, the reception desk, the hairline crack up the back wall */
  PAINT.lob = function (g, D) { var w = D.w, h = D.h, T = D.T; marble(g, 90, T, w - 180, h - T - 50, '#8a8c92', '#7c7e86', 80, 7);
    wallBand(g, w, T, '#5a5c64', '#4a4c54', 140); crack(g, 760, 26, T - 18, 0.15, 21, 1); crackFloor(g, 760, T, 800, T + 120, 0.08, 22);
    hb(g, 980, 40, 150, 120, '#2a2630', 3, 4); hb(g, 990, 50, 130, 100, '#e8e2d2', 1.5, 2); ht(g, 'TENANTS', 1055, 62, 10, '#3a2a2a', 900); for (var i = 0; i < 6; i++) { g.fillStyle = i === 2 ? '#3a3040' : '#c8c2b4'; g.fillRect(1000, 74 + i * 12, 110, 7); } ht(g, 'KK TRADING', 1055, 103, 8, '#e8e2d2', 900);
    desk(g, 420, 520, 300, 70, '#4a4a52'); hb(g, 440, 500, 80, 20, '#2a2a30', 2, 2); paper(g, 600, 540, 40, 26, 0.1); he(g, 680, 540, 10, 10, '#c9a54a', 1.5);
    [[200, 360], [1080, 360]].forEach(function (p) { hb(g, p[0] - 16, p[1] - 70, 32, 70, '#3a3640', 3, 4); glow(g, p[0], p[1] - 60, 60, 'rgba(255,226,170,.18)'); });
    hb(g, 140, 640, 180, 40, '#3c3a44', 3, 6); hb(g, 960, 640, 180, 40, '#3c3a44', 3, 6);
    g.fillStyle = 'rgba(160,190,230,.18)'; g.fillRect(90, h - 70, w - 180, 20); g.strokeStyle = 'rgba(200,220,255,.25)'; g.lineWidth = 1.4; for (var x = 110; x < w - 90; x += 26) { g.beginPath(); g.moveTo(x, h - 70); g.lineTo(x - 6, h - 52); g.stroke(); }
    lamp(g, 640, 300, 220); };
  /* 2. Security Office: a wall of screens (the four crews), the guard desk, the tape shelf, the keycard locker */
  PAINT.sec = function (g, D) { var w = D.w, h = D.h, T = D.T; planks(g, 90, T, w - 180, h - T - 50, '#4a4250', '#443c4a', 40); wallBand(g, w, T, '#2a2c34', '#22242c', 110);
    screenBank(g, 150, 40, 4, 2, ['ARCADE', 'GAME CTR', 'BATH', 'DEPOT', 'CHUO', 'LOT', 'DOCK', 'LOBBY']); crack(g, 600, 30, T - 18, 0.2, 31, 0);
    desk(g, 200, 330, 380, 70, '#3a3640'); [[260, 345], [330, 350], [480, 345]].forEach(function (p, i) { hb(g, p[0], p[1], 40, 26, i === 1 ? '#1d3a4a' : '#2a2a30', 2, 2); }); hb(g, 380, 410, 44, 34, '#2a3848', 3, 6);
    hb(g, 700, 300, 170, 230, '#3a2e24', 3, 3); for (var r = 0; r < 4; r++) { g.fillStyle = '#2a2018'; g.fillRect(708, 310 + r * 55, 154, 6); ['NAILS', 'MASA', 'G\u014cDA', 'JIN'].forEach(function (n, i) { if (r === 1) { he(g, 730 + i * 38, 340 + r * 55 - 20, 14, 14, '#202024', 2); he(g, 730 + i * 38, 340 + r * 55 - 20, 5, 5, '#8a8c94', 1); ht(g, n, 730 + i * 38, 340 + r * 55 + 2, 7, '#e8e0cc', 900); } else { for (var k = 0; k < 6; k++) { g.fillStyle = ['#5a5a64', '#4a4250', '#3a4a5a'][k % 3]; g.fillRect(714 + k * 24, 322 + r * 55, 18, 26); } } }); }
    hb(g, 140, 600, 110, 160, '#5a5e68', 3, 3); hb(g, 150, 610, 90, 70, '#6a6e78', 1.5, 2); ht(g, 'KEYS', 195, 700, 10, '#1a1a20', 900); he(g, 228, 650, 4, 4, '#c9a54a', 1);
    lamp(g, 420, 290, 200, 'rgba(160,220,255,.12)'); };
  /* 3. Mail & Sorting: pigeonholes of Tetsu's receipts sorted by boss, a sorting table, mail carts */
  PAINT.mail = function (g, D) { var w = D.w, h = D.h, T = D.T; concrete(g, 90, T, w - 180, h - T - 50, '#6a6670', 13); wallBand(g, w, T, '#4e4a44', '#44403a', 100);
    for (var c = 0; c < 4; c++) { var x0 = 140 + c * 190; hb(g, x0, 36, 170, T - 70, '#8a6a46', 3, 2); ht(g, ['NAILS', 'MASA', 'G\u014cDA', 'JIN'][c], x0 + 85, 50, 10, '#2a1a0e', 900);
      for (var j = 0; j < 4; j++) for (var i = 0; i < 5; i++) { hb(g, x0 + 8 + i * 31, 62 + j * 30, 28, 26, '#5a4430', 1.2, 0); if ((i + j + c) % 3) paper(g, x0 + 22 + i * 31, 78 + j * 30, 20, 10, 0); } }
    crack(g, 905, 40, T - 18, 0.25, 41, 1);
    desk(g, 300, 470, 400, 110, '#7a6446'); for (var k = 0; k < 9; k++) paper(g, 330 + (k % 5) * 70, 495 + ((k / 5) | 0) * 46, 34, 22, (k % 3 - 1) * 0.2);
    hb(g, 610, 470, 60, 40, '#5a2a22', 2, 3); ht(g, 'RECEIPTS', 640, 490, 8, '#f4e6c8', 900);
    [[160, 650], [780, 660]].forEach(function (p) { hb(g, p[0], p[1], 120, 70, '#6a6e78', 3, 4); hb(g, p[0] + 6, p[1] + 6, 108, 30, '#c8b896', 1.5, 2); he(g, p[0] + 16, p[1] + 76, 8, 8, '#2a2a30', 2); he(g, p[0] + 104, p[1] + 76, 8, 8, '#2a2a30', 2); });
    lamp(g, 500, 300, 220); };
  /* 4. Loading Dock: the freight lift (to the Ledger Hall), crates in straw, an open crate of blank black discs, a pallet jack, the dock shutter */
  PAINT.dock = function (g, D) { var w = D.w, h = D.h, T = D.T; concrete(g, 90, T, w - 180, h - T - 50, '#5e5a5e', 17); wallBand(g, w, T, '#3a3a40', '#323238', 160);
    g.fillStyle = '#d8b030'; for (var x = 120; x < w - 120; x += 60) { g.beginPath(); g.moveTo(x, T + 6); g.lineTo(x + 30, T + 6); g.lineTo(x + 18, T + 22); g.lineTo(x - 12, T + 22); g.closePath(); g.fill(); }
    hb(g, 120, 40, 260, T - 60, '#4a4a52', 3, 2); g.strokeStyle = '#2a2a30'; g.lineWidth = 3; for (var yy = 52; yy < T - 24; yy += 14) { g.beginPath(); g.moveTo(124, yy); g.lineTo(376, yy); g.stroke(); } ht(g, 'DOCK 2 · \u8377\u53d7', 250, 30, 11, '#e8e0cc', 900);
    crack(g, 1020, 30, T - 18, 0.3, 51, 1);
    [[200, 380, 'T-12'], [290, 400, ''], [200, 470, ''], [1000, 400, 'BLANKS'], [1060, 480, ''], [940, 560, '']].forEach(function (c, i) { g.fillStyle = 'rgba(210,180,90,.5)'; g.fillRect(c[0] - 6, c[1] + 60, 110, 10); crate(g, c[0], c[1], 90, c[2]); });
    hb(g, 560, 560, 170, 110, '#a07a4a', 3, 2); g.fillStyle = '#d8c07a'; g.fillRect(566, 566, 158, 98); for (var i = 0; i < 12; i++) disc(g, 586 + (i % 6) * 26, 590 + ((i / 6) | 0) * 40, 10, 0);
    hb(g, 420, 690, 100, 30, '#c03028', 3, 4); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(470, 690); g.lineTo(470, 640); g.stroke(); he(g, 470, 636, 10, 6, '#c03028', 2);
    paper(g, 760, 400, 44, 30, -0.1); lamp(g, 640, 300, 260, 'rgba(255,220,150,.16)'); };
  function scales(g, x, y) { hb(g, x - 4, y - 60, 8, 60, '#b08a36', 2, 1); hb(g, x - 50, y - 64, 100, 6, '#c9a54a', 2, 2); [x - 44, x + 44].forEach(function (px) { g.strokeStyle = '#7a5a20'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px, y - 58); g.lineTo(px - 12, y - 30); g.moveTo(px, y - 58); g.lineTo(px + 12, y - 30); g.stroke(); he(g, px, y - 28, 16, 5, '#c9a54a', 2); }); hb(g, x - 30, y, 60, 10, '#7a5a20', 2, 2); }
  function vend(g, x, y, food) { hb(g, x, y, 70, 110, food ? '#c8503a' : '#2a6ab0', 3, 4); hb(g, x + 8, y + 10, 54, 60, '#d8e4ee', 2, 2); for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) he(g, x + 18 + i * 17, y + 22 + j * 18, 5, 6, ['#e04040', '#40a0e0', '#f0c040'][(i + j) % 3], 1); hb(g, x + 22, y + 82, 26, 14, '#1a1a20', 1.5, 2); }
  function kitBox(g, x, y) { hb(g, x, y, 60, 42, '#f2efe6', 3, 4); g.fillStyle = '#d02828'; g.fillRect(x + 25, y + 9, 10, 24); g.fillRect(x + 18, y + 16, 24, 10); }
  function standRow(g, x, y, n, labs, slack) { for (var i = 0; i < n; i++) { var sx = x + i * 90; hb(g, sx - 6, y - 70, 12, 70, '#1c1a22', 2, 2); he(g, sx, y - 74, 16, 6, '#2a2630', 2); hb(g, sx - 20, y, 40, 10, '#1c1a22', 2, 2);
      g.strokeStyle = slack && slack[i] ? 'rgba(170,150,210,.35)' : 'rgba(40,24,60,.9)'; g.lineWidth = slack && slack[i] ? 1.4 : 3; g.beginPath(); g.moveTo(sx, y - 74); g.quadraticCurveTo(sx + (slack && slack[i] ? 30 : 8), y + 30, sx + 4, y + 60); g.stroke();
      crackFloor(g, sx - 10, y + 60, sx + 22, y + 80, slack && slack[i] ? 0.05 : 0.2, 60 + i);
      if (labs && labs[i]) { hb(g, sx - 30, y + 14, 60, 16, labs[i] === '\u2014 \u2014 \u2014' ? '#3a3640' : '#e8e0cc', 1.5, 2); ht(g, labs[i], sx, y + 22, 9, labs[i] === '\u2014 \u2014 \u2014' ? '#8a8690' : '#2a1a1a', 900); } } }
  /* 5. Ledger Hall: the clerks' room, the master books on two long desks, the wall board of every deal in town */
  PAINT.ledg = function (g, D) { var w = D.w, h = D.h, T = D.T; planks(g, 90, T, w - 180, h - T - 50, '#5a4636', '#54402f', 36); wallBand(g, w, T, '#4a3a2e', '#3e3026', 120);
    hb(g, 820, 30, 300, T - 60, '#2a3a2e', 4, 3); ht(g, 'DEALS · \u53d6\u5f15', 970, 46, 11, '#e8e0cc', 900); for (var r = 0; r < 6; r++) for (var c = 0; c < 4; c++) { paper(g, 856 + c * 70, 76 + r * 24, 54, 16, 0); g.strokeStyle = 'rgba(220,60,60,.6)'; g.lineWidth = 1.2; if ((r + c) % 3 === 0) { g.beginPath(); g.moveTo(830 + c * 70, 84 + r * 24); g.lineTo(890 + c * 70, 70 + r * 24); g.stroke(); } }
    crack(g, 300, 30, T - 18, 0.35, 71, 1);
    [[220, 380], [220, 560], [760, 380], [760, 560]].forEach(function (p, i) { desk(g, p[0], p[1], 300, 70, '#6a5038'); for (var k = 0; k < 3; k++) { hb(g, p[0] + 20 + k * 90, p[1] + 14, 60, 40, k === 1 && i === 0 ? '#5a1a22' : '#3a2a20', 2, 2); g.fillStyle = '#e8e0cc'; g.fillRect(p[0] + 26 + k * 90, p[1] + 18, 48, 4); }
      lamp(g, p[0] + 150, p[1] - 30, 120, 'rgba(160,230,170,.14)'); he(g, p[0] + 260, p[1] + 10, 12, 8, '#2a6a3a', 2); });
    ht(g, 'MASTER', 310, 386, 8, '#f4e6c8', 900); lamp(g, 640, 300, 240); };
  /* 6. Assay Room: brass scales, glass cases, the colour chart (tint depth vs crack width), the card drawer */
  PAINT.assay = function (g, D) { var w = D.w, h = D.h, T = D.T; marble(g, 90, T, w - 180, h - T - 50, '#d8d4cc', '#ccc8c0', 70, 5); wallBand(g, w, T, '#e2dcd0', '#d0c8b8', 120);
    hb(g, 300, 30, 400, T - 60, '#f4f0e6', 3, 2); ht(g, 'TINT · DEPTH  /  CRACK · WIDTH', 500, 46, 10, '#3a2a2a', 900);
    var tints = ['#c8b0e8', '#a888d8', '#8a60c8', '#6a3aa8', '#4a1a88']; for (var r = 0; r < 5; r++) { for (var c = 0; c < 5; c++) { var on = r + c < 6; hb(g, 320 + c * 74, 62 + r * 28, 60, 20, on ? tints[c] : '#ece8de', 1.2, 2); if (!on) ht(g, 'none', 350 + c * 74, 72 + r * 28, 7, '#9a90a0', 800); } }
    crack(g, 820, 40, T - 18, 0.4, 81, 1);
    desk(g, 200, 380, 260, 80, '#8a6a46'); scales(g, 330, 420); desk(g, 560, 380, 260, 80, '#8a6a46'); for (var i = 0; i < 4; i++) { hb(g, 580 + i * 58, 392, 44, 44, 'rgba(210,230,240,.6)', 2, 3); disc(g, 602 + i * 58, 414, 12, ['rgba(232,170,80,.5)', 'rgba(110,200,255,.5)', 'rgba(255,80,160,.5)', 'rgba(255,176,64,.5)'][i]); }
    hb(g, 150, 620, 140, 100, '#7a6a5a', 3, 3); for (var k = 0; k < 3; k++) { hb(g, 158, 630 + k * 30, 124, 24, '#8a7a6a', 1.5, 2); he(g, 220, 642 + k * 30, 6, 3, '#c9a54a', 1); } ht(g, 'CARDS', 220, 612, 9, '#3a2a2a', 900);
    lamp(g, 500, 300, 240, 'rgba(255,250,230,.20)'); };
  /* 7. Break Room (SAFE A): kettle, a coat rack of gray coats, the calendar with tonight circled, two machines, the first-aid kit */
  PAINT.brk = function (g, D) { var w = D.w, h = D.h, T = D.T; planks(g, 90, T, w - 180, h - T - 50, '#8a7056', '#826a50', 34); wallBand(g, w, T, '#c8b894', '#b8a884', 100);
    hb(g, 640, 40, 120, 150, '#f2efe6', 3, 2); ht(g, 'DECEMBER', 700, 54, 10, '#a02020', 900); for (var r = 0; r < 5; r++) for (var c = 0; c < 7; c++) { g.fillStyle = '#9a96a0'; g.fillRect(652 + c * 15, 70 + r * 22, 10, 10); } g.strokeStyle = '#d02020'; g.lineWidth = 3; g.beginPath(); g.ellipse(717, 96, 12, 10, 0, 0, 7); g.stroke();
    hb(g, 180, 80, 16, 160, '#5a4030', 2, 2); for (var i = 0; i < 4; i++) { g.fillStyle = '#7a7c84'; g.beginPath(); g.moveTo(150 + i * 22, 100); g.lineTo(138 + i * 22, 232); g.lineTo(176 + i * 22, 232); g.lineTo(166 + i * 22, 100); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    desk(g, 400, 330, 200, 60, '#8a6a46'); hb(g, 430, 314, 40, 30, '#c0c4cc', 2, 8); hb(g, 500, 318, 24, 24, '#f2efe6', 1.5, 4); hb(g, 536, 318, 24, 24, '#f2efe6', 1.5, 4);
    desk(g, 360, 520, 280, 120, '#a08060'); [[340, 500], [660, 500], [340, 640], [660, 640]].forEach(function (p) { hb(g, p[0] - 18, p[1] - 14, 36, 28, '#5a6a8a', 2, 6); });
    kitBox(g, 830, 300);
    g.fillStyle = 'rgba(80,200,120,.14)'; g.fillRect(90, T, w - 180, h - T - 50); hb(g, 380, T - 34, 240, 26, '#1e6a3a', 2, 4); ht(g, 'SAFE ROOM', 500, T - 21, 12, '#d8ffe6', 900);
    lamp(g, 500, 300, 260, 'rgba(255,220,160,.22)'); };
  /* 8. Tether Hall: rows of black stands, each thread running down into a floor crack; the four bosses' stands slack and thin */
  PAINT.teth = function (g, D) { var w = D.w, h = D.h, T = D.T; concrete(g, 90, T, w - 180, h - T - 50, '#3e3a44', 23); wallBand(g, w, T, '#2a2632', '#221e2a', 120); crack(g, 980, 30, T - 18, 0.5, 91, 1);
    standRow(g, 260, 420, 4, ['NAILS', 'MASA', 'G\u014cDA', 'JIN'], [1, 1, 1, 1]); standRow(g, 260, 650, 4, ['\u2014 \u2014 \u2014', '\u2014 \u2014 \u2014', '\u2014 \u2014 \u2014', '\u2014 \u2014 \u2014'], 0); standRow(g, 760, 650, 4, 0, 0);
    hb(g, 820, 330, 300, 80, '#3a3040', 3, 3); paper(g, 900, 370, 70, 46, 0.04); ht(g, '+ every use', 1030, 360, 10, '#e8e0cc', 900); ht(g, 'TETHER LOG', 1030, 384, 9, '#c8b8e8', 900);
    glow(g, 640, 560, 420, 'rgba(150,110,210,.10)'); };
  /* 9. Crack Gallery: two cracks climb the wall side by side with chalk width marks and dates; brass gauges; the shaft hatch to the dock */
  PAINT.gal = function (g, D) { var w = D.w, h = D.h, T = D.T; planks(g, 90, T, w - 180, h - T - 50, '#3a3440', '#362f3c', 40); wallBand(g, w, T, '#4a4652', '#403c48', 200);
    [[420, 'G\u014cDA', 0.6, 101], [880, 'MASA', 0.55, 102]].forEach(function (c) { crack(g, c[0], 30, T - 18, c[2], c[3], 1); ht(g, c[1], c[0], 22, 11, '#f4f0e6', 900, 'center');
      for (var i = 0; i < 7; i++) { g.strokeStyle = '#f4f0e6'; g.lineWidth = 2; g.beginPath(); g.moveTo(c[0] - 26 - i * 2, 50 + i * 26); g.lineTo(c[0] + 26 + i * 2, 50 + i * 26); g.stroke(); ht(g, (i + 1) + '/11', c[0] - 50 - i * 2, 50 + i * 26, 8, '#d8d2c4', 800, 'right'); } });
    for (var gx = 200; gx < w - 160; gx += 170) { he(g, gx, 420, 18, 18, '#c9a54a', 3); he(g, gx, 420, 12, 12, '#f4ecd6', 1.5); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(gx, 420); g.lineTo(gx + 9, 412); g.stroke(); hb(g, gx - 4, 438, 8, 30, '#7a5a20', 1.5, 1); }
    hb(g, 1120, 600, 140, 110, '#2a2a30', 4, 4); hb(g, 1132, 612, 116, 86, '#121216', 2, 2); g.strokeStyle = '#d8b030'; g.lineWidth = 4; g.strokeRect(1128, 608, 124, 94); ht(g, 'SHAFT \u2193 DOCK', 1190, 590, 10, '#e8d24a', 900);
    lamp(g, 700, 300, 300, 'rgba(200,180,255,.12)'); };
  /* 10. Trade Counter: a jeweller's counter, velvet trays of deep-tinted "stronger" medallions, each tied by a thread to the gallery wall */
  PAINT.trade = function (g, D) { var w = D.w, h = D.h, T = D.T; carpet(g, 90, T, w - 180, h - T - 50, '#3a1a2a', '#4a2436'); wallBand(g, w, T, '#2a1620', '#22121a', 110);
    hb(g, 380, 60, 240, 120, '#1a1220', 3, 3); hb(g, 392, 72, 216, 96, '#f4ecd6', 1.5, 2); ht(g, 'BRING IT FULL.', 500, 104, 14, '#5a1a22', 900); ht(g, 'WALK OUT STRONGER.', 500, 132, 12, '#5a1a22', 900);
    crack(g, 160, 30, T - 18, 0.65, 111, 0);
    hb(g, 200, 380, 600, 100, '#6a4a30', 4, 4); hb(g, 210, 386, 580, 40, 'rgba(210,230,240,.5)', 2, 3);
    var tints = ['rgba(150,90,255,.55)', 'rgba(120,60,230,.6)', 'rgba(180,80,200,.55)', 'rgba(90,40,200,.6)', 'rgba(160,110,255,.55)'];
    for (var i = 0; i < 5; i++) { hb(g, 226 + i * 112, 392, 96, 28, '#5a1030', 1.5, 3); for (var j = 0; j < 3; j++) disc(g, 246 + i * 112 + j * 28, 406, 9, tints[i]); g.strokeStyle = 'rgba(80,40,120,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(274 + i * 112, 392); g.quadraticCurveTo(274 + i * 112 - 60, 300, 160, T - 20); g.stroke(); }
    he(g, 500, 520, 22, 10, '#2a2a30', 2); hb(g, 480, 500, 40, 20, '#3a3640', 2, 3);
    lamp(g, 500, 320, 260, 'rgba(255,200,150,.18)'); };
  /* 11. Crack Chamber: the widest crack in the building splits the floor; railing, gauges, the standing board */
  PAINT.chamb = function (g, D) { var w = D.w, h = D.h, T = D.T; concrete(g, 90, T, w - 180, h - T - 50, '#34303a', 29); wallBand(g, w, T, '#24202c', '#1e1a26', 150);
    hb(g, 860, 40, 270, T - 70, '#1a1220', 3, 3); ht(g, 'STANDING', 995, 56, 11, '#c9a54a', 900); [['R', '36 / 40', '#ffd27a'], ['N-3', '31', '#d8d2c4'], ['W-7', '29', '#d8d2c4'], ['E-2', '27', '#d8d2c4'], ['S-5', '24', '#d8d2c4']].forEach(function (l, i) { ht(g, l[0], 890, 84 + i * 22, 11, l[2], 900, 'left'); ht(g, l[1], 1100, 84 + i * 22, 11, l[2], 900, 'right'); });
    crackFloor(g, 180, 560, 1100, 520, 1.1, 121); crackFloor(g, 640, T, 640, 540, 0.7, 122); glow(g, 640, 540, 360, 'rgba(170,130,240,.18)');
    g.strokeStyle = '#8a7a50'; g.lineWidth = 6; g.beginPath(); g.moveTo(160, 470); g.lineTo(1120, 440); g.moveTo(160, 640); g.lineTo(1120, 610); g.stroke(); for (var x = 180; x < 1120; x += 80) { hb(g, x - 3, 440, 6, 34, '#6a5a3a', 1.5, 1); hb(g, x - 3, 610, 6, 34, '#6a5a3a', 1.5, 1); }
    [300, 980].forEach(function (x) { he(g, x, 380, 20, 20, '#c9a54a', 3); he(g, x, 380, 13, 13, '#f4ecd6', 1.5); g.strokeStyle = '#c02020'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 380); g.lineTo(x + 11, 372); g.stroke(); });
    hb(g, 180, 300, 70, 50, '#3a3040', 2, 3); he(g, 215, 318, 6, 6, '#c9a54a', 1.5); ht(g, 'KEY', 215, 338, 8, '#c9a54a', 900); };
  /* 12. Meeting Room (SAFE B): a table set for five, the brass tray, the clock at 11:40, two machines, the first-aid kit */
  PAINT.meet = function (g, D) { var w = D.w, h = D.h, T = D.T; carpet(g, 90, T, w - 180, h - T - 50, '#2a2430', '#34303c'); wallBand(g, w, T, '#3a3040', '#322a38', 120);
    he(g, 500, 120, 50, 50, '#f4f0e6', 4); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(500, 120); g.lineTo(500, 82); g.moveTo(500, 120); g.lineTo(530, 104); g.stroke(); ht(g, '11:40', 500, 190, 12, '#e8e0cc', 900);
    hb(g, 300, 400, 400, 160, '#4a2e22', 4, 30); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(320, 410, 360, 8); he(g, 500, 480, 50, 20, '#c9a54a', 3); for (var i = 0; i < 4; i++) he(g, 470 + i * 20, 478, 7, 4, 'rgba(0,0,0,.25)', 0);
    [[360, 380], [500, 380], [640, 380], [360, 580], [640, 580]].forEach(function (p) { hb(g, p[0] - 22, p[1] - 16, 44, 32, '#5a2a30', 2, 6); }); paper(g, 420, 470, 34, 24, -0.1); paper(g, 590, 470, 34, 24, 0.12);
    kitBox(g, 830, 300);
    g.fillStyle = 'rgba(80,200,120,.12)'; g.fillRect(90, T, w - 180, h - T - 50); hb(g, 380, T - 34, 240, 26, '#1e6a3a', 2, 4); ht(g, 'SAFE ROOM', 500, T - 21, 12, '#d8ffe6', 900);
    lamp(g, 500, 300, 260, 'rgba(255,220,160,.20)'); };
  /* 13. Elevator Hall: the brass express lift and its gate; chalk strokes in threes on the west wall */
  PAINT.elev = function (g, D) { var w = D.w, h = D.h, T = D.T; marble(g, 90, T, w - 180, h - T - 50, '#4a4650', '#423e48', 90, 13); wallBand(g, w, T, '#3a3430', '#322c28', 120);
    for (var s = 0; s < 3; s++) { for (var k = 0; k < 3; k++) { g.strokeStyle = '#f4f0e6'; g.lineWidth = 4; g.beginPath(); g.moveTo(150 + s * 64 + k * 12, 60); g.lineTo(156 + s * 64 + k * 12, 130); g.stroke(); } }
    g.strokeStyle = '#f4f0e6'; g.lineWidth = 4; g.beginPath(); g.moveTo(342, 60); g.lineTo(344, 92); g.stroke();
    crack(g, 820, 30, T - 18, 0.8, 131, 0); crackFloor(g, 820, T, 760, 420, 0.4, 132);
    g.strokeStyle = '#b08a36'; g.lineWidth = 4; for (var x = 380; x <= 620; x += 20) { g.beginPath(); g.moveTo(x, T); g.lineTo(x, T + 30); g.stroke(); } g.beginPath(); g.moveTo(370, T + 30); g.lineTo(630, T + 30); g.stroke();
    lamp(g, 500, 300, 240, 'rgba(255,214,140,.20)'); };
  GW.PAINT = PAINT;

  /* ---------------- 1. the rooms ---------------- */
  /* side W/E: p = door centre y; N/S: p = door centre x. to = 'room' (key) or 'town'. lock(): null = open, else the line to say. */
  var R = GW.ROOMS = {
    lob: { n: 'Central Tower \u00b7 Lobby', fl: 'G', w: 1280, h: 900, T: 250, surf: 'stone', block: [[420, 500, 720, 590], [140, 640, 320, 680], [960, 640, 1140, 680], [184, 290, 216, 360], [1064, 290, 1096, 360]],
      doors: [{ id: 'out', side: 'S', p: 640, to: 'town', lab: '' }, { id: 'sec', side: 'W', p: 470, to: 'sec', lab: 'SECURITY' }, { id: 'mail', side: 'E', p: 470, to: 'mail', lab: 'MAIL' },
        { id: 'stair', side: 'N', p: 380, to: 'ledg', kind: 'stair', key: 'cardA', lock: 'The stair door takes a keycard. The reader blinks red.' },
        { id: 'lift', side: 'N', p: 600, kind: 'lift', dead: 1, deadL: [D('The public lift. A sign taped across the doors: OUT OF ORDER. The call button is dead.'), ['aoi', 'They want you on the stairs. Where they can count you.']] }],
      looks: [{ id: 'board', r: [980, 40, 1130, 160], at: [1055, 290], face: 3, lab: 'Read', L: [D('The tenant board. Thirteen floors. One name on every line.'), ['', '<p class="dim"><b>KK TRADING</b></p>'], ['ryo', 'One company. The whole Tower.'], ['aoi', 'Kitsune. Kager\u014d. Same letters on a brass plate.']] },
        { id: 'crack', r: [730, 30, 800, 240], at: [770, 300], face: 3, lab: 'Look', L: [D('A hairline crack runs up the back wall to the ceiling. Faint light breathes in it, purple-gray. A brass gauge is bolted beside it.'), ['aoi', 'Like the one under the main court.'], ['ryo', 'Smaller.'], ['aoi', 'Down here. Look up.']] }] },
    sec: { n: 'Central Tower \u00b7 Security Office', fl: 'G', w: 1000, h: 900, T: 250, surf: 'wood', block: [[200, 330, 580, 400], [700, 300, 870, 530], [140, 600, 250, 760]],
      doors: [{ id: 'lob', side: 'E', p: 470, to: 'lob', lab: 'LOBBY', land: [900, 470, 1] /* final pass: arrive beside the door, not inside the tape shelf [700,300,870,530] */ }],
      looks: [{ id: 'locker', r: [140, 600, 250, 760], at: [290, 680], face: 1, lab: 'Open', key: 'cardA', L: [D('The key locker hangs open. One hook still has a keycard on it, stamped A.'), ['aoi', 'The stair door.']] },
        { id: 'tapes', r: [700, 300, 870, 530], at: [660, 420], face: 2, lab: 'Read', L: [D('A shelf of tape reels, four on the middle row, labelled by hand: NAILS. MASA. G\u014cDA. JIN.'), D('Each one is a month of their best nights. Wins, mostly.'), ['ryo', 'They filmed them winning.'], ['aoi', 'Every win dug a little deeper. They were measuring it.']] },
        { id: 'screens', r: [150, 40, 520, 180], at: [340, 290], face: 3, lab: 'Look', L: [D('Eight screens. The arcade, the Game Center, the bathhouse, the depot. Chūō-dōri. This lobby.'), ['ryo', 'They watched the whole town.'], ['aoi', 'And us, coming in.']] }] },
    mail: { n: 'Central Tower \u00b7 Mail & Sorting', fl: 'G', w: 1000, h: 900, T: 250, surf: 'concrete', block: [[300, 470, 700, 580], [160, 650, 280, 730], [780, 660, 900, 740]],
      doors: [{ id: 'lob', side: 'W', p: 470, to: 'lob', lab: 'LOBBY' }, { id: 'dock', side: 'E', p: 470, to: 'dock', lab: 'DOCK' }],
      looks: [{ id: 'receipts', r: [600, 470, 680, 520], at: [640, 620], face: 3, lab: 'Read', L: [D('Tetsu\u2019s receipt book. Every page stamped in red across the margin: THE HOUSE ALWAYS COLLECTS.'), D('The last line, in pencil: \u201cNails: no word. Box?\u201d'), ['aoi', 'Tetsu never knew Nails kept them.'], ['ryo', 'Nobody tells the bookkeeper anything.']] },
        { id: 'holes', r: [140, 36, 860, 200], at: [500, 290], face: 3, lab: 'Look', L: [D('Pigeonholes in four blocks, one per boss. Receipts in every slot. Dates. Serials. No names.')] }] },
    dock: { n: 'Central Tower \u00b7 Loading Dock', fl: 'G', w: 1280, h: 900, T: 250, surf: 'concrete', block: [[200, 380, 380, 540], [940, 400, 1150, 560], [560, 560, 730, 670], [420, 640, 520, 720]],
      doors: [{ id: 'mail', side: 'W', p: 470, to: 'mail', lab: 'MAIL' }, { id: 'freight', side: 'N', p: 760, to: 'ledg', kind: 'freight', floor: '2', key: 'freight', lock: 'The freight lift is powered down. A key switch on the panel. Someone upstairs holds it.' }],
      looks: [{ id: 'manifest', r: [740, 380, 790, 420], at: [760, 470], face: 3, lab: 'Read', key: 'freight', L: [D('A depot manifest on a clipboard: \u201cBlanks, 30 per crate. Freight lift. Roof.\u201d'), ['ryo', 'The depot crates. They came here.'], ['aoi', 'Blanks. Empty medallions, waiting for a crack.'], D('A lift key hangs off the clipboard on a string. Ryo takes it.')] },
        { id: 'blanks', r: [560, 560, 730, 670], at: [645, 720], face: 3, lab: 'Look', L: [D('An open crate of black discs in straw. Two rings. Ten marks. One cut backwards. No glow at all.'), ['aoi', 'Nothing in them yet.'], ['ryo', 'Yet.']] }] }
  };

  var VS = function (id, x, y, food) { return { id: 'v_' + id, r: [x, y, x + 70, y + 110], at: [x + 35, y + 150], face: 3, vm: food ? 'food' : 'soda' }; };
  var MORE = {
    ledg: { n: 'Central Tower \u00b7 Ledger Hall', fl: '2', w: 1280, h: 900, T: 250, surf: 'wood', block: [[220, 380, 520, 450], [220, 560, 520, 630], [760, 380, 1060, 450], [760, 560, 1060, 630]],
      doors: [{ id: 'stdn', side: 'S', p: 380, to: 'lob', lab: '' }, { id: 'frdn', side: 'S', p: 900, to: 'dock', lab: '' }, { id: 'assay', side: 'W', p: 500, to: 'assay', lab: 'ASSAY' }, { id: 'brk', side: 'E', p: 500, to: 'brk', lab: 'BREAK' },
        { id: 'stup', side: 'N', p: 600, to: 'teth', kind: 'stair', key: 'cardB', lock: 'The stair up takes a second keycard. A small B on the reader.' }],
      looks: [{ id: 'book', r: [240, 390, 320, 440], at: [370, 500], face: 3, lab: 'Read', L: [D('The master book. This batch, line by line: \u201cissued R / placed T\u201d. And beside each one a date to come back. Trade-up: CT, when full.'), ['ryo', 'R gave them out. Tetsu placed them.'], ['aoi', 'And every one of them was coming back here.']] },
        { id: 'deals', r: [820, 30, 1120, 190], at: [970, 300], face: 3, lab: 'Read', L: [D('A wall board of every deal in town. Red lines through the ones that came back full. Four rows near the bottom with no line through them yet.'), ['aoi', 'Ours.']] }] },
    assay: { n: 'Central Tower \u00b7 Assay Room', fl: '2', w: 1000, h: 900, T: 250, surf: 'stone', block: [[200, 380, 460, 460], [560, 380, 820, 460], [150, 620, 290, 720]],
      doors: [{ id: 'ledg', side: 'E', p: 500, to: 'ledg', lab: 'HALL' }],
      looks: [{ id: 'chart', r: [300, 30, 700, 190], at: [500, 300], face: 3, lab: 'Read', L: [D('A colour chart. Tint depth along the top, crack width down the side. The pale rows are filled in. The deepest rows say the same thing in neat print:'), ['', '<p class="dim"><b>none on file. Wider crack needed.</b></p>'], ['ryo', 'Deeper colour, wider crack.'], ['aoi', 'They\u2019re not making them stronger. They\u2019re digging deeper.']] },
        { id: 'drawer', r: [150, 620, 290, 720], at: [220, 770], face: 3, lab: 'Open', key: 'cardB', L: [D('The card drawer. Index cards for every medallion that came back. Under them, a keycard stamped B.'), ['ryo', 'Upstairs.']] },
        { id: 'cases', r: [560, 380, 820, 460], at: [690, 510], face: 3, lab: 'Look', L: [D('Four glass cases, empty, each with a tint card: amber, blue, pink, gold.'), ['aoi', 'Our four. Their places were ready.']] }] },
    brk: { n: 'Central Tower \u00b7 Break Room', fl: '2', w: 1000, h: 900, T: 250, surf: 'wood', safe: 1, mus: 'c2night', block: [[230, 290, 380, 400], [400, 330, 600, 390], [360, 520, 640, 640], [830, 300, 890, 342]],
      doors: [{ id: 'ledg', side: 'W', p: 500, to: 'ledg', lab: 'HALL' }], vend: [VS('gwa1', 230, 290, 0), VS('gwa2', 310, 290, 1)] /* walk-through: in the entry camera's view, clear of the wall edge */, kit: { id: 'kitA', r: [830, 300, 890, 342], at: [860, 400], face: 3 },
      looks: [{ id: 'rota', r: [640, 40, 760, 190], at: [700, 300], face: 3, lab: 'Read', L: [D('The calendar. Tonight is circled twice in red. Under it, the night rota, pinned with a tack:'), ['', '<p class="dim">Eleven-forty. Four, full. <b>Elders\u2019 table: 40.</b></p>'], ['aoi', 'Forty what?'], ['ryo', 'Something he\u2019s counting.']] },
        { id: 'coats', r: [130, 80, 230, 240], at: [180, 300], face: 3, lab: 'Look', L: [D('A coat rack. Four long gray coats on the hooks, damp from the rain. A plain black disc sewn at every collar.'), ['aoi', 'Blanks. The staff don\u2019t want anything. They just carry.']] }] },
    teth: { n: 'Central Tower \u00b7 Tether Hall', fl: '3', w: 1280, h: 900, T: 250, surf: 'concrete', block: [[240, 340, 560, 430], [240, 570, 560, 660], [740, 570, 1060, 660], [820, 330, 1120, 410]],
      doors: [{ id: 'stdn', side: 'S', p: 640, to: 'ledg', lab: '' }, { id: 'gal', side: 'E', p: 480, to: 'gal', lab: 'GALLERY' }, { id: 'stup', side: 'N', p: 600, to: 'chamb', kind: 'stair', key: 'gauge', lock: 'The stair up is chained. A brass padlock shaped like a gauge face.' }],
      looks: [{ id: 'stands', r: [240, 340, 560, 440], at: [400, 490], face: 3, lab: 'Look', L: [D('Black iron stands. A dark thread runs from each one down into its own crack in the floor. Four carry the bosses\u2019 names. Those threads hang slack now, thin as hair.'), ['aoi', 'Our four. The threads went slack when we took them.'], ['ryo', 'And the rest?'], D('Older stands behind them. The names scratched off. Their threads still tight.')] },
        { id: 'log', r: [820, 330, 1120, 410], at: [970, 460], face: 3, lab: 'Read', L: [D('The tether log. Beside each boss, column after column: + every use. The last mark on each line is a night they lost.'), ['ryo', 'The nights we took them.'], ['aoi', 'Every win dug. Every loss stopped it.']] }] },
    gal: { n: 'Central Tower \u00b7 Crack Gallery', fl: '3', w: 1400, h: 900, T: 250, surf: 'wood', block: [[1120, 600, 1260, 710]],
      doors: [{ id: 'teth', side: 'W', p: 480, to: 'teth', lab: 'TETHERS' }, { id: 'trade', side: 'E', p: 480, to: 'trade', lab: 'COUNTER' }],
      looks: [{ id: 'marks', r: [380, 30, 920, 240], at: [650, 300], face: 3, lab: 'Read', L: [D('Two cracks climb the wall side by side, chalk names beside them: G\u014cDA. MASA. Chalk width marks every week, each dated. One mark per win.'), ['aoi', 'They measured them like children on a door frame.'], ['ryo', 'Growing.']] },
        { id: 'gauges', r: [180, 400, 1060, 470], at: [700, 520], face: 3, lab: 'Look', key: 'gauge', L: [D('A row of brass gauges. One hangs crooked, its face loose. Behind it, on a nail, a brass key shaped like a gauge face.'), ['ryo', 'The chain on the stair.']] },
        { id: 'shaft', r: [1120, 600, 1260, 710], at: [1190, 760], face: 3, lab: 'Look' }] },
    trade: { n: 'Central Tower \u00b7 Trade Counter', fl: '3', w: 1000, h: 900, T: 250, surf: 'wood', block: [[200, 380, 800, 480], [470, 500, 530, 530]],
      doors: [{ id: 'gal', side: 'W', p: 480, to: 'gal', lab: 'GALLERY' }],
      looks: [{ id: 'card', r: [380, 60, 620, 180], at: [500, 300], face: 3, lab: 'Read', L: [D('The price card: BRING IT FULL. WALK OUT STRONGER.'), D('On the back, in small print: Each step up = a wider crack.'), ['aoi', 'A stronger one is tied to a wider hole.'], ['ryo', 'So trading up digs faster.']] },
        { id: 'trays', r: [210, 386, 790, 426], at: [500, 530], face: 3, lab: 'Look', L: [D('Velvet trays of medallions in deep tints. Each one is tied by a thread that runs up the wall and out toward the gallery\u2019s widest crack.'), ['ryo', 'Bait.'], ['aoi', 'Don\u2019t touch them.']] }] },
    chamb: { n: 'Central Tower \u00b7 Crack Chamber', fl: '4', w: 1280, h: 900, T: 250, surf: 'concrete', block: [[180, 300, 250, 350], [150, 455, 1130, 475], [150, 625, 1130, 645]],
      open: [[90, 250, 1190, 455], [90, 475, 160, 625], [1120, 475, 1190, 625], [90, 645, 1190, 850], [90, 455, 150, 475], [1130, 455, 1190, 475], [90, 625, 150, 645], [1130, 625, 1190, 645]], /* final pass: the four side-walkway joins at the railing rows, so the stair landing reaches the board, MEETING and the LIFT HALL */
      doors: [{ id: 'stdn', side: 'S', p: 640, to: 'teth', lab: '' }, { id: 'meet', side: 'E', p: 360, to: 'meet', lab: 'MEETING' }, { id: 'elev', side: 'N', p: 600, to: 'elev', lab: 'LIFT HALL', key: 'express', lock: 'The lift hall door has a brass lock. The key isn\u2019t on its hook.' }],
      looks: [{ id: 'board', r: [860, 40, 1130, 180], at: [995, 300], face: 3, lab: 'Read', L: [D('The standing board. One line at the top, in gold: R \u00b7 36 / 40. Other cells listed below it. None above 39.'), ['ryo', 'Thirty-six.'], ['aoi', 'And forty is the Elders\u2019 table. Four short.'], ['ryo', 'Four medallions short.']] },
        { id: 'crack', r: [180, 480, 1100, 620], at: [640, 420], face: 0, lab: 'Look', L: [D('The widest crack in the building splits the floor between the railings. Light breathes up through it, cold and slow.'), ['aoi', 'This one\u2019s old. It goes under the roof.'], ['ryo', 'Don\u2019t lean on the rail.']] },
        { id: 'hook', r: [180, 300, 250, 350], at: [215, 400], face: 3, lab: 'Look', L: function () { return G().keys.express ? [D('A key hook marked EXPRESS. Empty. The key is in Ryo\u2019s pocket now.')] : [D('A key hook marked EXPRESS. Empty.'), ['aoi', 'Someone carries it.'], ['ryo', 'The Keeper.']]; } }] },
    meet: { n: 'Central Tower \u00b7 Meeting Room', fl: '4', w: 1000, h: 900, T: 250, surf: 'wood', safe: 1, mus: 'c2night', block: [[230, 290, 380, 400], [300, 400, 700, 560], [830, 300, 890, 342]],
      doors: [{ id: 'chamb', side: 'W', p: 500, to: 'chamb', lab: 'CHAMBER' }], vend: [VS('gwb1', 230, 290, 0), VS('gwb2', 310, 290, 1)] /* walk-through: in the entry camera's view, clear of the wall edge */, kit: { id: 'kitB', r: [830, 300, 890, 342], at: [860, 400], face: 3 },
      looks: [{ id: 'sched', r: [400, 450, 460, 500], at: [430, 610], face: 3, lab: 'Read', L: [D('The schedule, set at the head of the table: \u201cTrade-up: four, full. T to attend.\u201d'), ['aoi', 'Five chairs. Four bosses and Tetsu.'], ['ryo', 'Nobody\u2019s coming.']] },
        { id: 'letter', r: [570, 450, 630, 500], at: [600, 610], face: 3, lab: 'Read', L: [D('A carbon copy of a letter. To \u201cH, Tide-Gate\u201d. One line underlined:'), ['', '<p class="dim">\u201cThe old blood has woken.\u201d</p>'], ['aoi', 'Old blood. He means the Wardens.'], ['ryo', 'He means you.']] },
        { id: 'clock', r: [450, 70, 550, 170], at: [500, 300], face: 3, lab: 'Look', L: [D('The clock on the wall reads 11:40. It isn\u2019t running. Someone stopped it there.')] }] },
    elev: { n: 'Central Tower \u00b7 Elevator Hall', fl: '4', w: 1000, h: 900, T: 250, surf: 'stone', block: [],
      doors: [{ id: 'chamb', side: 'S', p: 500, to: 'chamb', lab: '' }, { id: 'lift', side: 'N', p: 500, to: 'roof', kind: 'express', floor: 'R' }],
      looks: [{ id: 'ban', r: [440, 260, 560, 400], at: [500, 450], face: 3, lab: 'Ban' }, { id: 'chalk', r: [130, 40, 360, 140], at: [250, 300], face: 3, lab: 'Look', L: [D('Chalk on the wall. Strokes in threes. Three groups of three. A fourth group, begun: one stroke.'), ['ryo', '{quiet}He counts.{/quiet}']] }] }
  };
  Object.keys(MORE).forEach(function (k) { R[k] = MORE[k]; });
  var ORDER = GW.ORDER = ['lob', 'sec', 'mail', 'dock', 'ledg', 'assay', 'brk', 'teth', 'gal', 'trade', 'chamb', 'meet', 'elev'];
  function rid(k) { return 'c2_gw_' + k; }
  function kOf(rk) { var m = /^gw([a-z]+)$/.exec(String(rk || '')); return m && R[m[1]] ? m[1] : null; }
  GW.kOf = kOf;
  function here() { return kOf(room()); }
  GW.here = here;
  function doorSpot(r, d) { var w = r.w, h = r.h, T = r.T, p = d.p;
    if (d.side === 'W') return { r: [0, p - 70, 90, p + 70], at: [120, p], face: 1, land: [140, p, 2] };
    if (d.side === 'E') return { r: [w - 90, p - 70, w, p + 70], at: [w - 120, p], face: 2, land: [w - 140, p, 1] };
    if (d.side === 'N') return { r: [p - 60, T - 160, p + 60, T], at: [p, T + 40], face: 3, land: [p, T + 60, 0] };
    return { r: [p - 65, h - 50, p + 65, h], at: [p, h - 30], face: 0, land: [p, h - 90, 3] }; }
  function defs() { Object.keys(R).forEach(function (k) { var r = R[k], id = rid(k); if (INT[id]) return; C2R['gw' + k] = id;
      var spots = []; r.doors.forEach(function (d) { var q = doorSpot(r, d); if (d.land) q.land = d.land; d.q = q; if (d.to === 'town') { spots.push({ id: 'exit', r: q.r, at: q.at, face: 0 }); return; }
        spots.push({ id: 'gw_d_' + k + '_' + d.id, r: q.r, at: q.at, face: q.face, lab: d.dead ? 'Look' : 'Go' }); });
      (r.vend || []).forEach(function (v) { spots.push(v); }); if (r.kit) spots.push({ id: 'gw_k_' + k, r: r.kit.r, at: r.kit.at, face: r.kit.face, lab: 'First aid' });
      (r.looks || []).forEach(function (l) { spots.push({ id: 'gw_l_' + k + '_' + l.id, r: l.r, at: l.at, face: l.face, lab: l.lab || 'Look' }); });
      var ent = r.doors[0].q.land;
      INT[id] = { id: id, n: r.n, w: r.w, h: r.h, src: 'world/gw_' + k + '.paint', tiles: 1, cell: 15, dg: 'c2', c2: 'gw' + k, deep: 1, safe: r.safe ? 1 : 0, c2lm: r.safe ? 0 : 1, mus: r.mus || 'c2complex', gw: k,
        open: r.open || [[90, r.T, r.w - 90, r.h - 50]], block: r.block.slice(), base: r.block.slice(), 'in': ent, back: ent, spots: spots };
      if (typeof TAGS_IN !== 'undefined') TAGS_IN[id] = {}; });
    var AMB = root.FFF_AMB_X = root.FFF_AMB_X || {};
    Object.keys(R).forEach(function (k) { AMB['gw' + k] = R[k].amb || { top: 'rgba(170,160,210,.16)', bot: 'rgba(20,14,34,.32)', rain: 0, motes: 6, lamps: [] }; });
    evg('rooms:' + Object.keys(R).length); }
  defs();

  /* ---------------- 2. paint: one canvas, the current room only (freed on the way out) ---------------- */
  var CV = null;
  /* the battle wipe snapshots INT[..].src through SWC: point it at the live room canvas, and at a 1px stub when it's freed (no 404) */
  function swc(k, cv) { try { if (typeof SWC !== 'object' || typeof BUILD === 'undefined') return; var src = 'world/gw_' + k + '.paint?v=' + BUILD;
      if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 1; cv.naturalWidth = R[k].w; cv.naturalHeight = R[k].h; } cv.complete = true; if (!cv.naturalWidth) { cv.naturalWidth = R[k].w; cv.naturalHeight = R[k].h; } SWC[src] = cv; } catch (e) {} }
  function freeCanvas() { if (CV) { try { CV.remove(); CV.width = CV.height = 1; } catch (e) {} var k0 = String(CV._gw || '').split(':')[0]; CV = null; if (R[k0]) swc(k0, null); evg('free:canvas'); } }
  function paint() { var k = here(); if (!k) { freeCanvas(); return; } var m = document.getElementById('wimap') || document.getElementById('world'); if (!m) return; var r = R[k], key = k + ':' + (GW.PKEY ? GW.PKEY(k) : '');
    if (!CV || CV._gw !== key) { freeCanvas(); CV = document.createElement('canvas'); CV.width = r.w; CV.height = r.h; CV._gw = key; var g = CV.getContext('2d');
      try { g.save(); (PAINT[k] || function () {})(g, r); g.restore(); sideWalls(g, r.w, r.h, r.T, r.doors.map(function (d) { return { side: d.side, p: d.p, lab: d.lab, kind: d.kind, dead: d.dead, floor: d.floor, reader: d.key ? (G().keys[d.key] ? '#40e070' : '#ff4040') : null }; })); } catch (e) { evg('err:paint:' + k + ':' + (e && e.message)); } }
    CV.id = 'gwRoom'; CV.style.cssText = 'position:absolute;left:0;top:0;width:' + r.w + 'px;height:' + r.h + 'px;pointer-events:none;z-index:1';
    document.querySelectorAll('#gwRoom').forEach(function (o) { if (o !== CV) o.remove(); }); if (CV.parentNode !== m) m.insertBefore(CV, m.firstChild); m.style.backgroundImage = 'none'; swc(k, CV); }
  GW.paint = paint; GW.freeCanvas = freeCanvas; later(0, function () { Object.keys(R).forEach(function (k) { if (!CV || String(CV._gw).split(':')[0] !== k) swc(k, null); }); });
  GW.PKEY = function (k) { return Object.keys(G().keys).sort().join(',') + (G().kit && G().kit[k] ? ':kit' : ''); };
  /* the room's machines + the SAFE ROOM plaque are DOM (the same .wvend tiles as town) */
  function popProps(k) { var r = R[k]; (r.vend || []).forEach(function (v) { var id = v.id.slice(2), e = document.createElement('i'), left = c2VmLeft(id) && c2S().vm[id] !== 0;
      e.className = 'wvend in' + (v.vm === 'food' ? ' food' : '') + (left ? '' : ' empty'); e.dataset.lv = id; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = (v.r[0] + 35) + 'px'; e.style.top = (v.r[3] - 6) + 'px'; e.style.zIndex = 100 + Math.round(v.r[3]); layer.appendChild(e); W.ints.push({ el: e }); }); }
  GW.popProps = popProps;


  /* ---------------- 2b. the staff: Gray Coat Hand / Channeler / Porter, Keeper Tsuge (code-painted rig sheets, tools/gwtower/rig) ---------------- */
  var CAST = GW.CAST = { hand: 'gw_hand', chan: 'gw_chan', port: 'gw_port', tsuge: 'gw_tsuge' };
  var CASTN = { gw_hand: 'Gray Coat Hand', gw_chan: 'Gray Coat Channeler', gw_port: 'Gray Coat Porter', gw_tsuge: 'Keeper Tsuge' };
  function alias(id, base, nm, port) { try {
      ['walk', 'idle', 'map', 'fig', 'kn', 'hurt', 'run', 'sit', 'lie', 'smile', 'fig_hurt'].forEach(function (s) { var own = ART[id + '_' + s]; if (own) IMG[id + '_' + s] = own; else if (IMG[base + '_' + s] && !IMG[id + '_' + s]) IMG[id + '_' + s] = IMG[base + '_' + s];
        if (typeof SHR !== 'undefined' && SHR[base + '_' + s] != null && SHR[id + '_' + s] == null) SHR[id + '_' + s] = SHR[base + '_' + s]; });
      if (typeof SHC !== 'undefined') { var CO = { walk: 8, run: 8, idle: 4, kn: 4, hurt: 4 }; Object.keys(CO).forEach(function (q) { if (ART[id + '_' + q]) SHC[id + '_' + q] = CO[q]; }); }
      if (typeof BW_IDS !== 'undefined') BW_IDS[id] = BW_IDS[base] || 1; if (typeof C2K !== 'undefined') C2K[id] = C2K.mb2_game || 1.15; if (typeof NM !== 'undefined') NM[id] = nm;
      if (typeof PT !== 'undefined') PT[id] = IMG[id + '_fig'] ? id + '_fig' : (PT[base] || base + '_fig');
      if (typeof PT_PAINT !== 'undefined') { if (port) { PT_PAINT[id] = port; PT_PAINT[id + '_fig'] = port; if (typeof PT_HAS !== 'undefined') PT_HAS[port + '_neutral'] = 1; } else if (PT_PAINT[base]) PT_PAINT[id] = PT_PAINT[base]; }
      if (typeof NOTICE !== 'undefined' && NOTICE[base] && !NOTICE[id]) NOTICE[id] = NOTICE[base];
      if (typeof SB_TYPE !== 'undefined') SB_TYPE[id] = id === 'gw_hand' || id === 'gw_chan' ? 'A' : 'G';
    } catch (e) { evg('err:alias:' + id); } }
  /* their cards (ch 'gw': never in Ryo's or Aoi's drop pool) and battle records; HP is the FFF_HPC table by group size, the record value is the solo fallback */
  var CARDS = [
    { id: 'gw_cuff', n: 'Coat Cuff', mv: 'punch', fl: 'Two short hits off the sleeve. No wasted motion.', t: 'atk', v: 4, hits: 2, art: 'gw_hand' },
    { id: 'gw_qstep', n: 'Quiet Step', mv: 'parry', fl: 'Half a step aside, and the hand comes back.', t: 'guard', v: 3, ctr: 2, art: 'gw_hand' },
    { id: 'gw_plain', n: 'Plain Punch', mv: 'punch', fl: 'Straight. Tidy. Nothing to read.', t: 'atk', v: 3, art: 'gw_hand' },
    { id: 'gw_thread', n: 'Draw Thread', mv: 'punch', fl: 'A dark thread pulled through your guard.', t: 'atk', v: 5, pierce: 1, art: 'gw_chan' },
    { id: 'gw_chant', n: 'Gray Chant', mv: 'aura', fl: 'A low murmur. The collar disc warms.', t: 'charge', buff: 2, art: 'gw_chan' },
    { id: 'gw_mend', n: 'Mend Thread', mv: 'heal', fl: 'The thread knits the cut shut.', t: 'heal', v: 4, art: 'gw_chan' },
    { id: 'gw_shell', n: 'Iron Shell', mv: 'aura', fl: 'Forearms up like a shutter.', t: 'guard', v: 5, art: 'gw_port' },
    { id: 'gw_crate', n: 'Crate Swing', mv: 'punch', fl: 'The whole weight of a freight crate, swung.', t: 'atk', v: 8, art: 'gw_port' },
    { id: 'gw_door', n: 'Hold the Door', mv: 'aura', fl: 'He fills the doorway. Nothing gets past.', t: 'guard', v: 6, art: 'gw_port' }];
  var CHR = {
    gw_hand: { title: 'Counter-fighter \u00b7 Central Tower', color: '#8a8d96', color2: '#18181e', hp: 32, tag: 'Counter-fighter: Quiet Step guards that hit back, then Coat Cuff doubles. Cold and tidy. Bait the counter, then hit hard.', quote: 'Floor\u2019s closed.', deck: { gw_cuff: 3, gw_qstep: 2, gw_plain: 2 } },
    gw_chan: { title: 'Caster \u00b7 Central Tower', color: '#9a9ca4', color2: '#1a1a20', hp: 32, gcap: 3, tag: 'Caster: Draw Thread pierces Guard, Gray Chant charges, Mend Thread heals. Low Guard. Take him first.', quote: '\u2026', deck: { gw_thread: 3, gw_chant: 2, gw_mend: 2, b_punch: 1 } },
    gw_port: { title: 'Heavy-Guard Bruiser \u00b7 Central Tower', color: '#7c7f88', color2: '#16161a', hp: 32, gcap: 6, tag: 'Heavy-Guard Bruiser: Iron Shell 5 and Hold the Door 6, then an 8-damage Crate Swing. Pierce breaks the shell.', quote: 'Nobody goes up.', deck: { gw_shell: 2, gw_door: 2, gw_crate: 2, b_punch: 1 } },
    gw_tsuge: { title: 'Lieutenant \u00b7 Crack Chamber', color: '#4e5058', color2: '#121216', hp: 56, gcap: 6, combo: true, tag: 'The Keeper. A Porter\u2019s frame with a Channeler\u2019s chant: Hold the Door 6, Crate Swing 8, one Gray Chant. He keeps the express-lift key.', quote: 'The key stays with me.', deck: { gw_door: 2, gw_crate: 2, gw_shell: 1, gw_chant: 1 } } };
  function castInit() { try {
      var CA = root.ENGINE && ENGINE.cards && ENGINE.cards(), CH = root.ENGINE && ENGINE.chars && ENGINE.chars();
      if (CA) CARDS.forEach(function (c) { if (CA[c.id]) return; var o = Object.assign({ ch: 'gw', rarity: 'common' }, c); o.art = [c.art + '_fig', 50, 26, 1.5]; CA[c.id] = o; });
      if (CH) Object.keys(CHR).forEach(function (id) { if (CH[id]) return; var f = id + '_fig'; CH[id] = Object.assign({ story: 1, voice: 'm', school: 'Central Tower', name: CASTN[id], fig: f, art: f, alt: f }, CHR[id]); });
      alias('gw_hand', 'c2_suit', CASTN.gw_hand, 'gwhand'); alias('gw_chan', 'c2_suit', CASTN.gw_chan, 'gwchan'); alias('gw_port', 'c2_suit', CASTN.gw_port, 'gwport'); /* their own painted portraits (portraits/gw*_neutral.webp), never the c2_suit one */ alias('gw_tsuge', 'c2_suit', CASTN.gw_tsuge, 'gwtsuge');
      if (root.FFF_HPC && FFF_HPC.LT) FFF_HPC.LT.gw_tsuge = 1;
      if (typeof CXD !== 'undefined') { CXD.gw_hand = { n: CASTN.gw_hand, k: 'Central Tower', img: 'gw_hand_fig', a: 'Long gray coat, a plain black disc at the collar. A Tower Hand: counters, then doubles.', b: 'Bait Quiet Step, then hit.' };
        CXD.gw_chan = { n: CASTN.gw_chan, k: 'Central Tower', img: 'gw_chan_fig', a: 'Shaved head, palms together. Draw Thread pierces Guard; Mend Thread heals.', b: 'Take him first.' };
        CXD.gw_port = { n: CASTN.gw_port, k: 'Central Tower', img: 'gw_port_fig', a: 'Huge, shaved, arms folded. Iron Shell and Hold the Door.', b: 'Pierce breaks the shell.' };
        CXD.gw_tsuge = { n: CASTN.gw_tsuge, k: 'Central Tower', img: 'gw_tsuge_fig', a: 'The Keeper of the Crack Chamber. Round specs, a scar through the brow, the express-lift key.', b: 'Break the door, then the chant.' }; }
      GW.castOk = 1; evg('cast:ok'); } catch (e) { evg('err:cast:' + (e && e.message)); } }
  GW.castInit = castInit;

  /* ---------------- 2c. the patrols: 24 men in 14 groups (the plan's room table: 7 solos, 4 pairs, 3 trios), never more than 3 a group.
   * Each group has its own team id, so a touch fight takes exactly that group (the engine's f.team rule) and no one else joins.
   * Floors are level 9 (FFF_HPC: 5 + four medallions). Beaten men stay beaten (G().down). ---------------- */
  var H_ = 'gw_hand', C_ = 'gw_chan', P_ = 'gw_port', T_ = 'gw_tsuge';
  var MEN = GW.MEN = {
    lob: [{ ids: [H_], at: [560, 400], tr: 90 }, { ids: [H_], at: [800, 740], tr: 90 }], /* in the entry camera's view (x ~405-875 from the street door), not off at the wings */
    sec: [{ ids: [P_, H_], at: [500, 650], tr: 140 }],
    mail: [{ ids: [H_], at: [250, 700], tr: 120 }, { ids: [H_, C_], at: [750, 380], tr: 120 }],
    dock: [{ ids: [P_, H_, C_], at: [800, 620], tr: 160 }],
    ledg: [{ ids: [H_], at: [900, 505], tr: 120 }, { ids: [C_, P_], at: [400, 505], tr: 120 }],
    assay: [{ ids: [C_, P_], at: [500, 700], tr: 140 }],
    teth: [{ ids: [C_, C_, H_], at: [650, 500], tr: 180 }],
    gal: [{ ids: [C_], at: [450, 560], tr: 150 }, { ids: [H_], at: [900, 700], tr: 150 }],
    trade: [{ ids: [P_], at: [500, 650], tr: 160 }],
    chamb: [{ ids: [T_, P_, C_], at: [900, 350], tr: 160, keeper: 1 }] };
  function down() { var g = G(); g.down = g.down || {}; return g.down; }
  function free(x, y) { if (okAt(x, y)) return [x, y]; for (var r = 20; r < 200; r += 20) for (var a = 0; a < 6.28; a += 0.5) { var X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (okAt(X, Y)) return [X, Y]; } return [x, y]; }
  function popMen(k) { var L = MEN[k]; if (!L || !live()) return; var Dn = down(), lv = 9; try { lv = FFF_HPC.lv(); } catch (e) {}
    L.forEach(function (gp, gi) { var team = 'gw_' + k + '_' + gi;
      gp.ids.forEach(function (id, i) { var key = team + '_' + i; if (Dn[key]) return; var p = free(gp.at[0] + (i - (gp.ids.length - 1) / 2) * 46, gp.at[1] + (i % 2) * 18);
        var s = intSprite(id + '_map', SPH * (C2K[id] || 1.15), 'dgfoe'); s.el.classList.add('foe', 'c2foe', 'gwfoe'); s.el.dataset.cel = 1; s.x = p[0]; s.y = p[1]; place(s, 0);
        W.dgF.push({ key: key, id: id, s: s, hx: s.x, hy: s.y, tx0: gp.at[0], ty0: gp.at[1], tr: gp.tr, c2: 1, grp: team, crew: team, team: team, gwK: gp.keeper ? 1 : 0, tx: null, ty: null, wait: 0.8 + Math.random() * 1.5, st: 'walk', stun: 0, lv: lv }); }); });
    evg('men:' + k + ':' + W.dgF.length); }
  GW.popMen = popMen;
  function menLeft(k) { var Dn = down(), n = 0; (MEN[k] || []).forEach(function (gp, gi) { gp.ids.forEach(function (id, i) { if (!Dn['gw_' + k + '_' + gi + '_' + i]) n++; }); }); return n; }
  GW.menLeft = menLeft;
  GW.menTotal = function () { var n = 0, g = 0; Object.keys(MEN).forEach(function (k) { MEN[k].forEach(function (gp) { g++; n += gp.ids.length; }); }); return { men: n, groups: g }; };
  function afterWin(ks) { var Dn = down(), keeper = false; ks.forEach(function (k) { if (/^gw_[a-z]+_\d+_\d+$/.test(k)) { Dn[k] = 1; if (/^gw_chamb_0_/.test(k)) keeper = true; } }); sv();
    var rk = here(); if (rk && MEN[rk] && !menLeft(rk)) evg('clear:' + rk);
    if (keeper && !menLeft('chamb') && !G().keys.express) whenFree(function () { lockIn(1);
      talk([D('Tsuge sits down hard against the railing. His specs hang off one ear.'), ['gw_tsuge', 'The key\u2026 was never going to stop you. It was only meant to slow you.'], ['ryo', 'For who?'], ['gw_tsuge', 'He\u2019s counting. Go on. He\u2019s nearly done.'], D('A brass key on a ring slides out of his coat. EXPRESS.')],
        function () { lockIn(0); giveKey('express'); }); }); }
  ARRIVE.chamb = function (first) { if (!first || !live() || G().keys.express) return; lockIn(1);
    var chL = [D('Light breathes up through the crack in the floor. Across the railings, a heavy man in a long gray coat closes a ledger and takes off his specs to clean them.'), ['gw_tsuge', 'Tsuge. I keep this room.'], ['gw_tsuge', 'Four of them were meant to walk in here tonight with their medallions full. Two children walked in instead.'],
      ['aoi', 'The key to the lift.'], ['gw_tsuge', 'On my person. Where it stays.']].concat(pp({ fierce: [['ryo', 'Then we take it off your person.']], strategic: [['aoi', 'He\u2019s a Porter with a Channeler\u2019s chant. Break the guard, then him.']], balanced: [['ryo', 'We\u2019ll see.']] }));
    /* GGD-383: Tsuge's first meeting is a boss arrival like Jin's and Nails's: camera reveal, card, and the gwtsuge_eyes cut-in (BENT_BEAT) on the line where it turns */
    var kp = (W.dgF || []).filter(function (f) { return f && f.id === T_ && f.s; })[0];
    W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (eV) {}
    bossEnt(T_, chL, function () { W.dlg = false; lockIn(0); }, kp ? { spr: kp.s } : {}); };

  /* ---------------- 2d. Ban at the express-lift gate (room 13). CH2BAN's fight (fightBan 4, counters read, Cold Rain) with the plan's HP:
   * 40 / 60 / 72 / 84 (Weaker / Normal / Stronger / Strongest, the level-10 lieutenant row). No adds. Win -> the canon reveal + the Tower
   * additions (the lift takes his dark, Sota, no redemption); loss -> CH2BAN's towerLoss (he hasn't moved from the gate), then try again. ---------------- */
  var BAN_HP = GW.BAN_HP = { weak: 40, normal: 60, strong: 72, max: 84 };
  function banHp() { var d = 'normal'; try { d = FFF_HPC.diff(); } catch (e) {} return BAN_HP[d] || 60; }
  GW.banHp = banHp;
  function banUp() { var e = E(); return live() && !e.banRe; }
  function popBan(k) { if (k !== 'elev' || !banUp()) return; try { var b = c2Npc('enforcer', 500, 352, D_); b.el.classList.add('foe', 'gwban'); W.c2n.ban = b; W.c2n.gwBan = b; } catch (e) { evg('err:ban:pop'); } }
  function banTalk() { var e = E(); if (!banUp() || busy()) return true; if (GW.banGo && (Date.now() - GW.banGo < 6000 || (root.FFF_UI && FFF_UI.ST && FFF_UI.ST.b))) return true; GW.banGo = Date.now(); /* one talk -> one fight (the arrival and a re-pop could both ask) */ var b = W.c2n && W.c2n.gwBan; if (b) try { c2Face(W.ryo, b.x, b.y); } catch (eF) {}
    var L = e.gwBanMet ? [['enforcer', 'Again.'], ['ryo', '{quiet}Together.{/quiet}']]
      : [D('The Elevator Hall. A brass express lift behind a folding gate. Chalk strokes on the wall in threes. Ban stands in front of the gate, hands low. The dark on him is the thickest yet.'), ['enforcer', 'You came.', { cam: 'bars+push', z: 1.5, ms: 2400 }], ['ryo', 'You told me to.'], ['enforcer', 'Count\u2019s at three.'], ['ryo', 'Then I finish it.'],
        ['enforcer', 'Guard. Strike. Reset. You always reset.']].concat(pp({ fierce: [['ryo', '{quiet}Not tonight.{/quiet}']], strategic: [['aoi', 'Strings, then the double. Brace when he starts counting.']], balanced: [['aoi', 'Together.']] }));
    lockIn(1); talk(L, function () { e.gwBanMet = 1; e.banMet = 1; sv(); lockIn(0); evg('ban:fight:' + banHp());
      GW.banGo = Date.now(); try { CH2BAN.fightBan(4, { c2ban: 1, banHp: banHp(), dgm: 'c2_gw_elev', gwBan: 1 }); } catch (eB) { evg('err:ban:fight:' + (eB && eB.message)); } }); return true; }
  GW.banTalk = banTalk;
  ARRIVE.elev = function (first) { if (banUp()) whenFree(banTalk); };
  /* ---------------- v6.7.19 Ban Central Tower burning-punch ending (docs/design/ban_ending/SPEC.md + docs/handoff/ban_ending_poses.md) ---------------- */
  var BAN_END_SHEETS = { ban_kneel: 4, ban_rise: 4, ban_swing: 3, ban_slam: 4, ban_floor_talk: 2, ryo_slip: 3, ryo_punch: 3 };
  var BAN_END_CFG = GW.BAN_END_CFG = {
    banStart: [500, 352],
    banGateY: 282,
    banSlamYs: [332, 282, 286, 290],
    ryoPos: [500, 412],
    aoiPos: [388, 430],
    kneelMs: 135,
    riseMs: 175,
    swingMs: 150,
    slipMs: 140,
    silenceMs: 360,
    punchMs: 130,
    slamMs: 145,
    floorTalkMs: 280,
    postPunchHoldMs: 240,
    darkLiftMs: 1350,
    auraRisePx: 230,
    auraFlareScale: 1.55,
    fistPts: {
      slip2: [168, 142],
      punch0: [168, 142],
      punch1: [187, 94],
      punch2: [181, 13]
    }
  };
  function banEndRegSheets() {
    Object.keys(BAN_END_SHEETS).forEach(function (k) {
      if (!IMG[k]) IMG[k] = wUrl(k);
      SHC[k] = BAN_END_SHEETS[k];
      SHR[k] = 1;
    });
  }
  banEndRegSheets();
  function banEndCss() {
    if (document.getElementById('banEndCss')) return;
    var st = document.createElement('style'); st.id = 'banEndCss';
    st.textContent =
      '.banEndFire{position:absolute;width:30px;height:36px;transform:translate(-50%,-62%);pointer-events:none;z-index:8;border-radius:50% 50% 42% 42%;' +
        'background:radial-gradient(circle at 50% 62%,#fff8d6 0%,#ffbe3b 34%,#ff5a14 66%,rgba(255,48,0,0) 100%);' +
        'box-shadow:0 0 14px 4px rgba(255,112,24,.75),0 0 26px 8px rgba(255,64,0,.42);animation:banFireFlic .18s ease-in-out infinite alternate}' +
      '.banEndFire::before{content:"";position:absolute;left:50%;top:12%;width:58%;height:68%;transform:translateX(-50%);border-radius:50% 50% 40% 40%;' +
        'background:radial-gradient(circle at 50% 68%,#ffffff 0%,#ffe07d 48%,rgba(255,136,24,0) 100%)}' +
      '.banEndFire.hit{width:54px;height:54px;transform:translate(-50%,-50%) scale(1.22);' +
        'box-shadow:0 0 24px 10px rgba(255,214,96,.95),0 0 44px 16px rgba(255,78,10,.72)}' +
      '@keyframes banFireFlic{0%{transform:translate(-50%,-62%) scale(.94,1.05)}100%{transform:translate(-50%,-66%) scale(1.08,.96)}}' +
      '.chbAu.banEndGutter{animation:banAuGut .9s ease-in-out infinite alternate}' +
      '@keyframes banAuGut{0%{opacity:.78;transform:translateX(-50%) scale(.96)}100%{opacity:.34;transform:translateX(-50%) scale(.84)}}' +
      '.chbAu.banEndFlare{opacity:1!important;transform:translateX(-50%) scale(var(--ban-flare,1.55))!important;' +
        'background:radial-gradient(closest-side,rgba(8,0,18,.82),rgba(34,8,54,.46) 58%,rgba(34,8,54,0))!important;transition:transform .24s ease-out,opacity .2s ease-out}' +
      '.chbAu.banEndLift{opacity:0!important;transform:translate(-50%,calc(-1 * var(--ban-rise,230px))) scale(.72,1.9)!important;' +
        'transition:transform var(--ban-lift-ms,1350ms) cubic-bezier(.22,.61,.36,1),opacity var(--ban-lift-ms,1350ms) ease-in}' +
      '.banEndWisp{position:absolute;left:50%;bottom:24%;width:38%;height:62%;transform:translateX(-50%);border-radius:50%;pointer-events:none;z-index:6;' +
        'background:radial-gradient(closest-side,rgba(16,4,30,.78),rgba(42,12,68,.38) 58%,rgba(42,12,68,0));' +
        'animation:banWispUp var(--ban-lift-ms,1350ms) cubic-bezier(.22,.61,.36,1) forwards}' +
      '@keyframes banWispUp{0%{opacity:.92;transform:translate(var(--wx,-50%),0) scale(.85,1)}45%{opacity:.85}100%{opacity:0;transform:translate(var(--wx,-50%),calc(-1 * var(--ban-rise,230px))) scale(.45,2.2)}}' +
      '#world.banEndShake{animation:banEndShk .34s ease-out 1}' +
      '@keyframes banEndShk{0%{transform:translate3d(0,0,0)}18%{transform:translate3d(-5px,-4px,0)}40%{transform:translate3d(5px,3px,0)}65%{transform:translate3d(-3px,2px,0)}100%{transform:translate3d(0,0,0)}}';
    document.head.appendChild(st);
  }
  function banEndPreload(done) {
    banEndRegSheets();
    var keys = Object.keys(BAN_END_SHEETS), left = keys.length, fired = false;
    function fin() { if (fired) return; fired = true; done(); }
    var guard = setTimeout(fin, 900);
    keys.forEach(function (k) {
      var im = new Image();
      var ok = function () { if (--left <= 0) { clearTimeout(guard); fin(); } };
      im.onload = ok; im.onerror = ok;
      im.src = IMG[k];
      if (im.complete) ok();
    });
  }
  function playBanEnd(opts) {
    opts = opts || {};
    banEndRegSheets();
    banEndCss();
    var cfg = BAN_END_CFG;
    var b = opts.ban || (W.c2n && (W.c2n.gwBan || W.c2n.ban));
    if ((!b || !b.el) && !opts.street) {
      try { b = c2Npc('enforcer', cfg.banStart[0], cfg.banStart[1], D_); b.el.classList.add('foe', 'gwban'); W.c2n.ban = b; W.c2n.gwBan = b; } catch (eSp) {}
    }
    var run = { done: false, timers: [], rafs: [], fireEl: null, wisps: [], beat: 'init' };
    GW._banEndRun = run;
    function addTimer(fn, ms) {
      var id = setTimeout(function () { if (run.done) return; fn(); }, ms);
      run.timers.push(id);
      return id;
    }
    function waitPaint(fn) {
      var r1 = requestAnimationFrame(function () {
        if (run.done) return;
        var r2 = requestAnimationFrame(function () {
          if (run.done) return;
          fn();
        });
        run.rafs.push(r2);
      });
      run.rafs.push(r1);
    }
    function setFistFire(pt, hit) {
      if (!W.ryo || !W.ryo.el) return;
      if (!pt) {
        if (run.fireEl) { try { run.fireEl.remove(); } catch (eF) {} run.fireEl = null; }
        return;
      }
      if (!run.fireEl) {
        var fe = document.createElement('i'); fe.className = 'banEndFire';
        W.ryo.el.appendChild(fe); run.fireEl = fe;
      }
      var lx = ((pt[0] - SHG) / 192 * 100).toFixed(2) + '%';
      var ty = ((pt[1] - SHG) / 256 * 100).toFixed(2) + '%';
      run.fireEl.style.left = lx;
      run.fireEl.style.top = ty;
      run.fireEl.classList.toggle('hit', !!hit);
    }
    function getAura() {
      if (!b || !b.el) return null;
      var a = b.el.querySelector('.chbAu');
      if (!a) {
        try { if (root.CH2BAN && CH2BAN.aura) CH2BAN.aura(b, 1); } catch (eA) {}
        a = b.el.querySelector('.chbAu');
        if (!a) { a = document.createElement('i'); a.className = 'chbAu k2'; b.el.appendChild(a); b.el._chbA = 1; }
      }
      a.style.setProperty('--ban-rise', cfg.auraRisePx + 'px');
      a.style.setProperty('--ban-flare', String(cfg.auraFlareScale));
      a.style.setProperty('--ban-lift-ms', cfg.darkLiftMs + 'ms');
      return a;
    }
    function clearAura() {
      run.wisps.forEach(function (w) { try { w.remove(); } catch (eW) {} });
      run.wisps = [];
      if (b && b.el) {
        try { b.el.querySelectorAll('.chbAu,.banEndWisp').forEach(function (x) { x.remove(); }); b.el._chbA = 0; } catch (eC) {}
      }
    }
    function playSheetOnce(spr, sh, frames, ms, onFrame, done) {
      if (!spr || !spr.el || !IMG[sh]) { if (done) waitPaint(done); return; }
      var lastFr = -1, ended = false;
      function finishSheet() {
        if (run.done || ended) return;
        ended = true;
        if (lastFr < frames.length - 1 && onFrame) try { onFrame(frames.length - 1, frames[frames.length - 1]); } catch (eF2) {}
        waitPaint(function () { if (done) done(); });
      }
      function tickFr() {
        if (run.done || ended || !spr.loop || spr.loop.sh !== sh) return;
        var rawIdx = Math.floor((performance.now() - spr.loop.t0) / ms);
        var idx = Math.min(frames.length - 1, rawIdx);
        if (idx !== lastFr) {
          lastFr = idx;
          if (onFrame) try { onFrame(idx, frames[idx]); } catch (eF) {}
        }
        if (rawIdx >= frames.length) { finishSheet(); return; }
        var rid = requestAnimationFrame(tickFr);
        run.rafs.push(rid);
      }
      celLoop(spr, sh, 0, {
        once: true, frames: frames, ms: ms, restart: true,
        done: function () {
          if (run.done || ended) return;
          ended = true;
          if (lastFr < frames.length - 1 && onFrame) try { onFrame(frames.length - 1, frames[frames.length - 1]); } catch (eF2) {}
          waitPaint(function () { if (done) done(); });
        }
      });
      if (onFrame) try { lastFr = 0; onFrame(0, frames[0]); } catch (eF0) {}
      var r0 = requestAnimationFrame(tickFr);
      run.rafs.push(r0);
    }
    function restoreRyo() {
      if (!W.ryo) return;
      celLoopOff(W.ryo);
      W.ryo.sheet = null; W.ryo._shk = null;
      if (W.ryo.el) { delete W.ryo.el.dataset.loop; }
      W.ryo.dir = 3;
      place(W.ryo, 0);
    }
    function cleanupVisuals() {
      run.timers.forEach(function (id) { try { clearTimeout(id); } catch (eT) {} });
      run.rafs.forEach(function (id) { try { cancelAnimationFrame(id); } catch (eR) {} });
      run.timers = []; run.rafs = [];
      setFistFire(null);
      clearAura();
      if (b) celLoopOff(b);
      restoreRyo();
      var wd = document.getElementById('world'); if (wd) wd.classList.remove('banEndShake');
    }
    function finishNow(skipped) {
      if (run.done) return;
      run.done = true;
      run.beat = skipped ? 'skipped' : 'done';
      try { if (root.FFF_NGSKIP && FFF_NGSKIP.disarm) FFF_NGSKIP.disarm('ban_ending'); } catch (eN) {}
      if (skipped) {
        try { W.scGen = (W.scGen | 0) + 1; W.dlg = false; var dl = document.getElementById('wdlg'); if (dl) { dl.classList.remove('on'); dl.innerHTML = ''; } } catch (eD) {}
      }
      cleanupVisuals();
      if (GW._banEndRun === run) GW._banEndRun = null;
      if (opts.onDone) opts.onDone(b);
    }
    function armSkip() {
      try {
        if (root.FFF_NGSKIP && FFF_NGSKIP.arm) {
          FFF_NGSKIP.arm('ban_ending', {
            name: 'ban_ending',
            chapter: 2,
            active: function () { return !run.done; },
            skip: function () { finishNow(true); }
          });
        }
      } catch (eN) {}
    }
    function runTalk(lines, next) {
      if (run.done) return;
      if (root.FFF_NGSKIP && FFF_NGSKIP.ff) { finishNow(true); return; }
      talk(lines, function () {
        if (run.done) return;
        if (root.FFF_NGSKIP && FFF_NGSKIP.ff) { finishNow(true); return; }
        waitPaint(next);
      });
      armSkip();
    }
    function stageActors() {
      if (!opts.street) {
        if (b) { b.x = cfg.banStart[0]; b.y = cfg.banStart[1]; place(b, 0); }
        if (W.ryo) { W.ryo.x = cfg.ryoPos[0]; W.ryo.y = cfg.ryoPos[1]; W.ryo.dir = 3; W.ryo.v = 0; place(W.ryo, 0); }
        if (W.aoi) { W.aoi.x = cfg.aoiPos[0]; W.aoi.y = cfg.aoiPos[1]; W.aoi.dir = 2; W.aoi.v = 0; place(W.aoi, 0); }
      } else {
        if (W.ryo && b) {
          W.ryo.x = b.x; W.ryo.y = b.y + 60; W.ryo.dir = 3; W.ryo.v = 0; place(W.ryo, 0);
          if (W.aoi) { W.aoi.x = b.x - 108; W.aoi.y = b.y + 74; W.aoi.dir = 2; W.aoi.v = 0; place(W.aoi, 0); }
        }
      }
      if (b) celLoop(b, 'ban_kneel', 0, { frames: [0, 1, 2, 3], ms: cfg.kneelMs, restart: true });
      var au = getAura();
      if (au) { au.classList.remove('banEndFlare', 'banEndLift'); au.classList.add('banEndGutter'); }
    }
    armSkip();
    banEndPreload(function () {
      if (run.done) return;
      stageActors();
      run.beat = 'kneel';
      waitPaint(function () {
        var L1 = [
          D('Ban goes to one knee. The dark on him thins and gutters out.'),
          ['enforcer', '{slow}\u2026Four.{/slow}', { cam: 'bars+push', z: 1.5, ms: 2600 }],
          ['enforcer', 'No. That one\u2019s yours.']
        ];
        runTalk(L1, function () {
          run.beat = 'rise_swing';
          var au = getAura();
          if (au) { au.classList.remove('banEndGutter', 'banEndLift'); au.classList.add('banEndFlare'); }
          try { if (root.CH2BAN && CH2BAN.flash && b) CH2BAN.flash(b); } catch (eFl) {}
          playSheetOnce(b, 'ban_rise', [0, 1, 2, 3], cfg.riseMs, null, function () {
            try { AU.play('fist', { gain: 0.42, rate: 0.78 }); } catch (eS1) {}
            var slipStarted = false;
            playSheetOnce(b, 'ban_swing', [0, 1, 2], cfg.swingMs, function (idx) {
              if (idx >= 1 && !slipStarted) {
                slipStarted = true;
                run.beat = 'ryo_slip';
                playSheetOnce(W.ryo, 'ryo_slip', [0, 1, 2], cfg.slipMs, function (sIdx) {
                  if (sIdx === 2) {
                    setFistFire(cfg.fistPts.slip2, false);
                    try { AU.play('fire', { gain: 0.65, dur: 0.75, fadeOut: 0.14 }); } catch (eS2) {}
                  }
                }, function () {
                  setFistFire(cfg.fistPts.slip2, false);
                  run.beat = 'burn_line';
                  waitPaint(function () {
                    runTalk([['ryo', 'Three times, you put me down. Four, I burn.']], function () {
                      run.beat = 'silence';
                      addTimer(function () {
                        run.beat = 'punch_slam';
                        var slamStarted = false;
                        var baseY = b ? b.y : cfg.banStart[1];
                        var slamYs = opts.street ? [baseY - 16, baseY - 48, baseY - 44, baseY - 40] : cfg.banSlamYs;
                        playSheetOnce(W.ryo, 'ryo_punch', [0, 1, 2], cfg.punchMs, function (pIdx) {
                          var pt = pIdx === 0 ? cfg.fistPts.punch0 : pIdx === 1 ? cfg.fistPts.punch1 : cfg.fistPts.punch2;
                          setFistFire(pt, pIdx === 2);
                          if (pIdx === 2 && !slamStarted) {
                            slamStarted = true;
                            try { AU.play('fire_impact', { gain: 0.95 }); AU.play('boom', { gain: 0.85 }); AU.play('fist', { gain: 0.88, rate: 0.56 }); } catch (eS3) {}
                            var wd = document.getElementById('world');
                            if (wd) { wd.classList.remove('banEndShake'); void wd.offsetWidth; wd.classList.add('banEndShake'); }
                            playSheetOnce(b, 'ban_slam', [0, 1, 2, 3], cfg.slamMs, function (bIdx) {
                              if (b) { b.y = slamYs[Math.min(bIdx, slamYs.length - 1)]; place(b, 0); }
                              if (bIdx === 1) { try { AU.play('hit', { gain: 0.72, rate: 0.58 }); } catch (eS4) {} }
                            }, function () {
                              if (b) celLoop(b, 'ban_floor_talk', 0, { frames: [0, 1], ms: cfg.floorTalkMs, restart: true });
                              run.beat = 'dark_lift';
                              setFistFire(null);
                              restoreRyo();
                              var au2 = getAura();
                              if (au2) {
                                au2.classList.remove('banEndGutter');
                                au2.classList.add('banEndFlare');
                                waitPaint(function () {
                                  if (b && b.el) {
                                    ['-68%', '-50%', '-32%'].forEach(function (wx, wi) {
                                      var ws = document.createElement('i'); ws.className = 'banEndWisp';
                                      ws.style.setProperty('--wx', wx);
                                      ws.style.setProperty('--ban-rise', (cfg.auraRisePx + wi * 24) + 'px');
                                      ws.style.setProperty('--ban-lift-ms', cfg.darkLiftMs + 'ms');
                                      ws.style.animationDelay = (wi * 110) + 'ms';
                                      b.el.appendChild(ws); run.wisps.push(ws);
                                    });
                                  }
                                  try { AU.play('whoosh', { gain: 0.42, rate: 0.65 }); } catch (eS5) {}
                                  au2.classList.remove('banEndFlare');
                                  au2.classList.add('banEndLift');
                                  addTimer(function () {
                                    clearAura();
                                    run.beat = 'reveal';
                                    waitPaint(function () {
                                      runTalk(opts.afterLines || [], function () { finishNow(false); });
                                    });
                                  }, cfg.darkLiftMs);
                                });
                              } else {
                                clearAura();
                                run.beat = 'reveal';
                                waitPaint(function () {
                                  runTalk(opts.afterLines || [], function () { finishNow(false); });
                                });
                              }
                            });
                          }
                        }, function () {
                          addTimer(function () { setFistFire(null); }, cfg.postPunchHoldMs);
                        });
                      }, cfg.silenceMs);
                    });
                  });
                });
              }
            }, null);
          });
        });
      });
    });
  }
  GW.playBanEnd = playBanEnd;

  function gwBanWin() { var e = E(), b = W.c2n && W.c2n.gwBan; lockIn(1); evg('ban:won');
    var after = [
      D('Behind the gate the express lift chimes. The fire burns the dark off Ban; the last of it lifts off him like smoke and is drawn up through the ceiling.'),
      D('It is the first time Ryo has seen him without it.'),
      ['ryo', 'He\u2019s taking it back.'], ['enforcer', 'He always does. So do I.'], ['ryo', 'Like you took Gouki\u2019s off Sota.'], ['enforcer', 'Who?']
    ].concat(
      pp({
        fierce: [['ryo', '{shout}Say his name. Sota.{/shout}', { mood: 'rage' }], ['enforcer', 'I don\u2019t keep names. I keep counts.']],
        strategic: [['ryo', '{brisk}You stopped hearing me coming.{/brisk}'], ['enforcer', 'That\u2019s how I knew.']],
        balanced: [D('Ryo turns away from him.'), ['aoi', 'Nobody\u2019s coming back for you, Ban.']]
      }),
      [
        ['enforcer', 'It was never mine.'], ['enforcer', 'I carried it. He gave it.'], ['ryo', 'Who?'], ['enforcer', 'Look up.'], D('The ceiling. The roof above it.'),
        ['enforcer', '{slow}Kager\u014d.{/slow}', { cam: 'bars+push', z: 1.6, ms: 2800 }], ['aoi', '\u2026The roof shrine.'], ['enforcer', 'He\u2019s been waiting for you since the school.'],
        ['ryo', 'Sota. The school. Every kid you handed one to. Would you do it again?'],
        D('Ban looks up at him from the floor. Then he starts counting, out loud, in time with Ryo\u2019s breathing.'),
        ['enforcer', '{slow}One. Two. Three.{/slow}'], ['enforcer', '{quiet}\u2026I\u2019m doing it right now.{/quiet}'],
        D('Cold to the end. The gate stands open.')
      ]
    );
    playBanEnd({
      ban: b,
      afterLines: after,
      onDone: function (banSpr) {
        var bs = banSpr || b;
        e.kgRevealed = 1; e.banRe = 1; sv(); try { CH2BAN.kgSync(); } catch (eK) {} evg('kagero:reveal');
        if (bs && bs.el) { bs.el.classList.add('out'); later(500, function () { try { bs.el.remove(); } catch (eR) {} }); }
        W.c2n.ban = null; W.c2n.gwBan = null;
        try { CXD.enforcer.b = 'Beaten at the Central Tower lift gate. He named the man on the roof, and counted to the end.'; } catch (eC) {}
        try { c2sLocksSync(); } catch (eL) {}
        lockIn(0); paint(); try { toast('The express lift is open. Roof.'); } catch (eT) {}
      }
    });
  }
  GW.banWin = gwBanWin;
  /* Erik (P4 call 1): the lift ride restores Ryo and Aoi to full before Kagero (Aoi's battle HP is per fight; SAVE.hp is the carried one) */
  function liftHeal() { try { var h0 = SAVE.hp; SAVE.hp = MAXHP; save(); hud(); if (typeof vitFlo === 'function' && MAXHP > h0) vitFlo('hp', MAXHP - h0); try { AU.play('pl_heal', { gain: 0.5 }); } catch (eA) {} evg('lift:heal:' + h0 + '>' + MAXHP); } catch (e) { evg('err:heal:' + (e && e.message)); } }
  GW.liftHeal = liftHeal;
  function liftUp() { var e = E(); if (busy()) return true; if (!e.banRe) { if (banUp()) return banTalk(); return true; }
    if (e.bossWon) { lockIn(1); talk([D('The express lift hums. The roof is quiet now.')], function () { lockIn(0); }); return true; }
    lockIn(1); talk([D('The gate folds back. The express lift rises, slow, past the last floor.'), D('Thirteen floors of quiet. Aoi re-tapes Ryo\u2019s knuckles, then her own. Breath comes back. Hands stop shaking.'), ['aoi', 'Full tank. Roof.']], function () { lockIn(0); evg('lift:roof'); liftHeal();
      try { intFade(function () { W.dlg = false; c2Go('roof'); try { AU.play('door', { gain: 0.55 }); } catch (eA) {} }, function () { try { c2Arrive('roof'); } catch (e2) {} }); } catch (eE) { c2Go('roof'); } }); return true; }
  GW.liftUp = liftUp;

  /* ---------------- 2e. battle stages: the Tower's own painted backdrops (FFF_C2BT engine: painted ONCE into its cached still, lights on
   * the battle rAF only, nothing ticks outside a fight). gw_tower = an office floor (every floor patrol, Tsuge), gw_gate = the express-lift
   * gate (Ban), gw_roof = the roof, the chained hokora and the oldest crack (Kagero). 720 x 1280 image space, wall seam H0 = 330. ---------------- */
  var BI = '#1a1220', BH0 = 330, BVP = [360, -260];
  function bR(x, X, Y, w, h, f, lw) { x.fillStyle = f; x.fillRect(X, Y, w, h); if (lw !== 0) { x.strokeStyle = BI; x.lineWidth = lw || 3; x.strokeRect(X, Y, w, h); } }
  function bP(x, P, f, lw) { x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) x.lineTo(P[i][0], P[i][1]); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } if (lw !== 0) { x.strokeStyle = BI; x.lineWidth = lw || 3; x.stroke(); } }
  function bG(x, y0, y1, a, b) { var g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function bPool(x, X, Y, rx, ry, col, a) { x.save(); x.globalCompositeOperation = 'lighter'; x.translate(X, Y); x.scale(1, ry / rx); var g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 6.2832); x.fill(); x.restore(); }
  function bFx(u, y) { return BVP[0] + (u - BVP[0]) * (y - BVP[1]) / (1280 - BVP[1]); }
  function bFloor(x, far, near, line, cols, rows) { x.fillStyle = bG(x, BH0, 1280, far, near); x.fillRect(0, BH0, 720, 950); x.strokeStyle = line; x.lineWidth = 2;
    for (var i = -cols; i <= cols * 2; i++) { var u = -360 + i * (1440 / cols); x.beginPath(); x.moveTo(bFx(u, BH0), BH0); x.lineTo(bFx(u, 1280), 1280); x.stroke(); }
    for (var j = 1; j < rows; j++) { var y = BH0 + 950 * Math.pow(j / rows, 1.55); x.beginPath(); x.moveTo(0, y); x.lineTo(720, y); x.stroke(); }
    x.fillStyle = bG(x, BH0, BH0 + 70, 'rgba(10,6,16,.45)', 'rgba(10,6,16,0)'); x.fillRect(0, BH0, 720, 70); }
  function bVign(x, a) { var g = x.createRadialGradient(360, 760, 300, 360, 760, 900); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,4,14,' + a + ')'); x.fillStyle = g; x.fillRect(0, 0, 720, 1280); }
  function bCrack(x, P, col, w) { x.save(); x.lineJoin = 'round'; x.strokeStyle = 'rgba(' + col + ',.35)'; x.lineWidth = w * 4; x.beginPath(); P.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke();
    x.strokeStyle = 'rgba(' + col + ',1)'; x.lineWidth = w; x.stroke(); x.restore(); }
  function bText(x, s, X, Y, px, col) { x.font = '900 ' + px + 'px "Noto Sans CJK JP",system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, X, Y); }
  function paintBtTower(x) { var i;
    bR(x, 0, 0, 720, BH0, '#3b3f4b', 0); for (i = 0; i < 720; i += 90) bR(x, i, 60, 2, BH0 - 60, 'rgba(10,8,18,.35)', 0);
    bR(x, 0, 0, 720, 58, '#2a2d37', 0); for (i = 0; i < 4; i++) { bR(x, 40 + i * 175, 18, 120, 16, '#e8f0f4', 2); } /* ceiling tubes */
    bR(x, 0, 56, 720, 4, '#1c1e26', 0);
    /* the frosted partition: three glass bays with half-down blinds, a dark office behind */
    for (i = 0; i < 3; i++) { var gx = 150 + i * 145; bR(x, gx, 104, 130, 176, '#5c6b7c', 4); bR(x, gx + 6, 110, 118, 164, '#2b3442', 0); for (var b = 0; b < 9; b++) bR(x, gx + 6, 110 + b * 9, 118, 5, '#9aa8b6', 0); bR(x, gx + 6, 196, 118, 78, 'rgba(160,190,215,.18)', 0); }
    /* the Wardens' notice board (left) + clock, filing cabinets and a water cooler at the wall foot */
    bR(x, 26, 120, 100, 80, '#6a5a44', 3); bR(x, 34, 128, 84, 64, '#c8b892', 0); [[40, 134, '#f4f0e4'], [74, 140, '#e8e0f0'], [48, 164, '#f0e6c8'], [86, 168, '#f4f0e4']].forEach(function (n) { bR(x, n[0], n[1], 26, 20, n[2], 1.5); });
    x.beginPath(); x.arc(636, 120, 24, 0, 6.2832); x.fillStyle = '#e8e4da'; x.fill(); x.strokeStyle = BI; x.lineWidth = 3; x.stroke(); x.beginPath(); x.moveTo(636, 120); x.lineTo(636, 104); x.moveTo(636, 120); x.lineTo(648, 126); x.stroke();
    for (i = 0; i < 2; i++) { bR(x, 20 + i * 62, 226, 58, 110, '#5a6070', 3); for (var d = 0; d < 3; d++) { bR(x, 26 + i * 62, 234 + d * 33, 46, 27, '#6a7080', 2); bR(x, 42 + i * 62, 244 + d * 33, 14, 4, '#c8ccd4', 0); } }
    bR(x, 618, 236, 56, 100, '#d8dce4', 3); bP(x, [[628, 236], [664, 236], [658, 196], [634, 196]], 'rgba(150,200,240,.7)', 3); bR(x, 630, 262, 32, 10, '#3a7ac0', 1.5);
    /* the crack runs up the wall here too: a thin purple seam through the plaster */
    bCrack(x, [[560, BH0], [552, 290], [566, 250], [548, 196], [560, 140], [552, 70]], '190,140,255', 2.5);
    bR(x, 0, BH0 - 8, 720, 8, '#24262e', 0);
    bFloor(x, '#4a4e5a', '#2c2f38', 'rgba(20,18,30,.35)', 8, 12); /* carpet tile */
    for (i = 0; i < 4; i++) bPool(x, 100 + i * 175, BH0 + 40, 210, 60, '232,240,244', 0.1);
    bPool(x, 556, BH0 + 10, 70, 22, '190,140,255', 0.25); bVign(x, 0.55); }
  function paintBtGate(x) { var i;
    bR(x, 0, 0, 720, BH0, '#2b2630', 0); for (i = 0; i < 720; i += 120) { bR(x, i, 0, 118, BH0, i % 240 ? '#332d38' : '#2e2934', 0); bR(x, i + 2, 0, 2, BH0, 'rgba(255,255,255,.05)', 0); } /* dark marble */
    bR(x, 210, 34, 300, 50, '#7a6238', 3); x.beginPath(); x.arc(360, 84, 44, Math.PI, 0); x.fillStyle = '#c8a050'; x.fill(); x.strokeStyle = BI; x.lineWidth = 3; x.stroke(); /* the brass floor dial */
    for (i = 0; i <= 8; i++) { var a = Math.PI + i * Math.PI / 8; x.beginPath(); x.moveTo(360 + Math.cos(a) * 34, 84 + Math.sin(a) * 34); x.lineTo(360 + Math.cos(a) * 42, 84 + Math.sin(a) * 42); x.strokeStyle = '#3a2a14'; x.lineWidth = 2; x.stroke(); }
    x.beginPath(); x.moveTo(360, 84); x.lineTo(360 + Math.cos(-0.35) * 38, 84 + Math.sin(-0.35) * 38); x.strokeStyle = '#8a1a1a'; x.lineWidth = 4; x.stroke(); bText(x, 'EXPRESS', 360, 60, 16, '#f4e4b0');
    bR(x, 230, 96, 260, 234, '#5a5e68', 4); bR(x, 240, 106, 118, 224, '#8a909c', 2); bR(x, 362, 106, 118, 224, '#8a909c', 2); bR(x, 357, 106, 6, 224, '#2a2c34', 0);
    for (i = 0; i < 6; i++) bR(x, 248 + (i % 2) * 122, 120 + Math.floor(i / 2) * 70, 102, 1.5, 'rgba(255,255,255,.18)', 0);
    /* the scissor gate, drawn across the doors (brass lattice) */
    x.save(); x.beginPath(); x.rect(232, 98, 256, 232); x.clip(); x.strokeStyle = '#b8903c'; x.lineWidth = 4; for (i = -6; i < 14; i++) { x.beginPath(); x.moveTo(232 + i * 30, 98); x.lineTo(232 + i * 30 + 116, 330); x.moveTo(232 + i * 30 + 116, 98); x.lineTo(232 + i * 30, 330); x.stroke(); } x.restore();
    for (i = 0; i < 9; i++) bR(x, 232 + i * 31, 96, 6, 236, '#a07a30', 1.5);
    bR(x, 520, 196, 34, 64, '#c8a050', 3); x.beginPath(); x.arc(537, 216, 8, 0, 6.2832); x.fillStyle = '#f0e0b0'; x.fill(); x.stroke(); x.beginPath(); x.arc(537, 242, 8, 0, 6.2832); x.fillStyle = '#5a4020'; x.fill(); x.stroke();
    [[90, 1], [630, -1]].forEach(function (L) { bR(x, L[0] - 16, 90, 32, 48, '#3a3036', 3); bP(x, [[L[0] - 22, 138], [L[0] + 22, 138], [L[0] + 14, 158], [L[0] - 14, 158]], '#e8c88a', 3); });
    bR(x, 0, BH0 - 8, 720, 8, '#1a161e', 0);
    bFloor(x, '#3a3440', '#1c1822', 'rgba(220,200,160,.12)', 6, 10); /* polished stone */
    [[90, '255,200,130'], [630, '255,200,130'], [360, '255,220,160']].forEach(function (s) { x.save(); x.globalCompositeOperation = 'lighter'; var g = x.createLinearGradient(0, BH0, 0, 1000); g.addColorStop(0, 'rgba(' + s[1] + ',.12)'); g.addColorStop(1, 'rgba(' + s[1] + ',0)'); x.fillStyle = g; x.beginPath(); x.ellipse(s[0], 660, 40, 330, 0, 0, 6.2832); x.fill(); x.restore(); });
    bPool(x, 360, 120, 220, 110, '255,210,140', 0.28); bVign(x, 0.65); }
  var ROOF_CRACK = [[205, BH0 + 4], [184, 420], [200, 520], [152, 640], [170, 760], [112, 900], [128, 1040], [70, 1200], [82, 1280]]; /* out from under the shrine, down the left side, clear of the fighters' lane (x 250-470) */
  function paintBtRoof(x) { var i, Rn = 7; function rnd() { Rn = (Rn * 16807) % 2147483647; return (Rn - 1) / 2147483646; }
    x.fillStyle = bG(x, 0, BH0, '#0a0b1a', '#26203a'); x.fillRect(0, 0, 720, BH0);
    for (i = 0; i < 70; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.2 + rnd() * 0.6) + ')'; x.fillRect(rnd() * 720, rnd() * 200, 2, 2); }
    /* the town's lamps far below, over the parapet */
    for (i = 0; i < 14; i++) { var bx = i * 54 - 8, bh = 30 + rnd() * 70; bR(x, bx, 268 - bh, 50, bh + 20, ['#16142a', '#1c1a30', '#141224'][i % 3], 0); for (var w = 0; w < 4; w++) if (rnd() < 0.55) bR(x, bx + 8 + (w % 2) * 20, 278 - bh + Math.floor(w / 2) * 16, 9, 7, rnd() < 0.6 ? '#ffd88a' : '#ff9a6a', 0); }
    for (i = 0; i < 26; i++) bPool(x, rnd() * 720, 262 + rnd() * 20, 18, 8, '255,200,120', 0.35);
    /* parapet + the water tank (right) */
    bR(x, 0, 276, 720, 28, '#4a4654', 3); bR(x, 0, 300, 720, 30, '#3a3644', 0);
    bR(x, 572, 150, 120, 120, '#585462', 3); for (i = 0; i < 4; i++) bR(x, 572, 166 + i * 26, 120, 4, '#403c4a', 0); bR(x, 584, 270, 10, 34, '#2a2632', 2); bR(x, 670, 270, 10, 34, '#2a2632', 2);
    /* the hokora: a small roof shrine, its doors chained and padlocked; the oldest crack runs out from under it */
    bP(x, [[118, 168], [292, 168], [262, 132], [148, 132]], '#5a2a26', 3); bP(x, [[106, 172], [304, 172], [292, 160], [118, 160]], '#3a1a18', 3);
    bR(x, 134, 172, 142, 128, '#7a5236', 3); bR(x, 150, 186, 52, 104, '#4a2c1c', 2); bR(x, 208, 186, 52, 104, '#4a2c1c', 2);
    x.save(); x.strokeStyle = '#8c8c96'; x.lineWidth = 5; x.setLineDash([9, 5]); x.beginPath(); x.moveTo(146, 196); x.lineTo(264, 280); x.moveTo(264, 196); x.lineTo(146, 280); x.stroke(); x.restore();
    bR(x, 196, 228, 18, 20, '#a8a8b0', 2); bR(x, 112, 300, 186, 12, '#2a2026', 2); bR(x, 132, 92, 6, 76, '#c8323a', 2); bR(x, 272, 92, 6, 76, '#c8323a', 2); bR(x, 118, 92, 174, 10, '#c8323a', 2); /* a little torii frame */
    bR(x, 0, BH0 - 6, 720, 6, '#1a1620', 0);
    bFloor(x, '#3e3a46', '#24212a', 'rgba(10,8,16,.4)', 6, 9); /* roof concrete slabs */
    bCrack(x, ROOF_CRACK, '255,210,150', 4); bPool(x, 205, BH0 + 20, 120, 40, '255,200,140', 0.4);
    [[60, 420], [660, 420]].forEach(function (p) { bR(x, p[0] - 5, 330, 10, 90, '#3a3640', 2); bPool(x, p[0], 330, 60, 30, '255,190,120', 0.3); }); /* two roof lamps */
    bVign(x, 0.6); }
  function ropesRoof(x, t) { /* the crack breathes (one stroke a frame, battle rAF only) */ x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.25 + 0.2 * Math.sin(t * 1.7); bCrack(x, ROOF_CRACK, '255,200,140', 6); x.restore(); }
  function btInit() { var BT = root.FFF_C2BT; if (!BT || !BT.ROOMS || BT._gw) return; BT._gw = 1;
    BT.ROOMS.gw_tower = { name: 'Central Tower \u00b7 office floor', paint: paintBtTower, rain: 0, mood: 'room', feet: 52, motes: 8,
      lights: [[100, 26, '232,240,244', 110, 0.22, 'flick'], [275, 26, '232,240,244', 110, 0.22, 'flick'], [450, 26, '232,240,244', 110, 0.22, 'flick'], [625, 26, '232,240,244', 110, 0.22, 'flick'], [556, 200, '190,140,255', 60, 0.18, 'lamp']] };
    BT.ROOMS.gw_gate = { name: 'Central Tower \u00b7 express-lift gate (Ban)', paint: paintBtGate, rain: 0, mood: 'room', feet: 52, motes: 10,
      lights: [[90, 148, '255,200,130', 80, 0.32, 'lantern'], [630, 148, '255,200,130', 80, 0.32, 'lantern'], [360, 84, '255,210,140', 90, 0.2, 'lamp']] };
    BT.ROOMS.gw_roof = { name: 'Central Tower \u00b7 roof (Kager\u014d)', paint: paintBtRoof, rain: 0, mood: 'room', feet: 52, motes: 14, ropes: ropesRoof,
      lights: [[60, 330, '255,190,120', 70, 0.3, 'lamp'], [660, 330, '255,190,120', 70, 0.3, 'lamp'], [205, 340, '255,210,150', 90, 0.3, 'lantern']] };
    BT.KEY.c2_gw_tower = 'gw_tower'; BT.KEY.c2_gw_gate = 'gw_gate'; BT.KEY.c2_gw_roof = 'gw_roof';
    var rm0 = BT.room; BT.room = function (story) { try { if (on()) { var c = (story && story.ctx) || {}, dm = String(c.dgm || ''), hk = here();
          if (c.gwBan || dm === 'c2_gw_elev' || hk === 'elev') return 'c2_gw_gate';
          if (/^c2_gw_/.test(dm) || hk) return 'c2_gw_tower';
          if (c.c2boss || c.c2lm === 'roof' || /lm_roof/.test(String(c.dgk || '')) || c2Room() === 'roof') return 'c2_gw_roof'; } } catch (e) {} return rm0.apply(this, arguments); };
    GW.BT = { tower: paintBtTower, gate: paintBtGate, roof: paintBtRoof }; }
  /* ---------------- 2f. the roof (P4b): Kagero's added lines (plan, Lines); no remorse, no plea ---------------- */
  function roofLines(L) { var out = [], a = { mood: 'calm' };
    L.forEach(function (l) { out.push(l); if (!l || l[0] !== 'c2_boss') return; var t = String(l[1] || '');
      if (/Four of my medallions/.test(t)) out.push(['c2_boss', '{slow}Thirty-six.{/slow}{p} You cost me four.', a]);
      else if (/I only gave this city what it wanted/.test(t)) out.push(['c2_boss', 'Desire isn\u2019t a sin.{p} {slow}It\u2019s a shovel.{/slow}', a]);
      else if (/one door is never enough/.test(t)) out.push(D('Behind him, light leaks between the chained doors of the roof shrine. A thin line, breathing.'), ['c2_boss', 'Look at that light.{p} That is a small crack.{p} {slow}Think what a wide one passes.{/slow}', a]); });
    return out; }
  GW.roofLines = roofLines;
  /* ---------------- 2g. the finale (P4c): stop the flow, close nothing. Kagero's fate stays open (no ash); the rank slip; Genji's strongbox
   * (a seed, e.gwBox); a placeholder wrap card with no Chapter Three link of its own. ---------------- */
  var SLIP = 'R 36. Table of 40: lowest seat, H (41). Tide-Gate.';
  function towerOut() { var c = { mood: 'calm' }, n = { mood: 'neutral' };
    return [D('The gray medallion splits in two. The chains fall off the hokora doors.'),
      D('Behind them the line of light thins, and thins, down to a hairline. It doesn\u2019t close.'),
      ['c2_boss', 'Hah\u2026 blade\u2026 and flame\u2026 still\u2026', c], ['c2_boss', 'This was one door.{p} {slow}My people hold deeper ones.{/slow}', c],
      ['c2_boss', 'You\u2019ve stopped a flow, child.{p} You haven\u2019t shut a thing.{p} {slow}You can\u2019t. Only the table can.{/slow}', c],
      D('Smoke rolls off the roof edge in one long breath. When it clears, the gray coat is gone. Something small and pale lies where he stood.'),
      ['ryo', '\u2026Where did he go?', n], ['aoi', 'Not down the stairs.', n],
      D('Aoi picks it up. A gray card, one line in brush ink: <b>' + SLIP + '</b>'),
      ['aoi', 'Thirty-six. That\u2019s a seat, not a score.', n], ['ryo', 'So he wasn\u2019t the top either.', n], ['aoi', 'Forty seats. And an \u201cH\u201d at the Tide-Gate.', n],
      D('Ryo looks back at the shrine. The hairline is still there, faint, breathing.'),
      ['aoi', 'It\u2019s still there.', n], ['ryo', 'Like the one under the main court.', n],
      ['aoi', '{quiet}Kazan\u2026{/quiet}{p} the city\u2019s lights. They\u2019re warmer.', n], ['ryo', 'Quieter.', n], ['aoi', 'Not finished.{p} Just\u2026 next.', n]]; }
  GW.towerOut = towerOut; GW.SLIP = SLIP;
  /* Erik (P4 call 2): the two "Men in the Dark" (c2_gray) flank Kagero on the roof (a live night-quest pop that only skips them on the NEXT visit,
   * once ch2done). With him gone they no longer fit: they go with his smoke (the smoke line, or ch2done at the latest). */
  function grayOut() { try { if (c2Room() !== 'roof') return; var d = document.getElementById('wdlg'), smoke = d && /Smoke rolls off the roof edge/.test(d.textContent || '');
      if (!smoke && !c2S().e.ch2done) return; var L = document.querySelectorAll('[data-npc="c2_gray"]'); if (!L.length) return;
      Array.prototype.forEach.call(L, function (e) { e.style.transition = 'opacity .6s'; e.style.opacity = '0'; setTimeout(function () { e.remove(); }, 650); }); evg('grays:out:' + L.length); } catch (e) {} }
  GW.grayOut = grayOut;
  function epilogue() { var e = E(), g = G(); if (g.epi) return; g.epi = 1; e.gwSlip = 1; sv(); lockIn(1); evg('epi:start');
    var L = [D('Kurogane Gym. Before dawn. The mat is still cold.'),
      D('Genji sets an iron strongbox on the bench. Four medallions go in, one by one. Then the two halves of the gray one.'),
      ['kurogane', '{slow}Nobody uses these again.{/slow}', { mood: 'neutral' }], ['kurogane', 'Nothing digs.', { mood: 'neutral' }],
      D('He turns the key, threads it on a cord and hangs it round his own neck.'),
      ['aoi', 'And the slip?', { mood: 'neutral' }], ['kurogane', 'Keep it. You read better than I do.', { mood: 'neutral' }],
      D('Down in the town every crack in the Tower is a hairline now. Quiet. Not closed.')];
    var fin = function () { lockIn(0); evg('epi:done'); try { qBanner('THE BLADE AND THE FLAME', 'To be continued', 'Chapter Two: the Gray Wardens\u2019 Tower'); } catch (eQ) {} };
    var play = function () { talk(L, fin); };
    try { intFade(function () { W.dlg = false; try { c2Go('gym'); } catch (eG) { evg('err:epi:go:' + (eG && eG.message)); } later(0, boxProp); }, function () { later(300, play); }); } catch (eF) { play(); } }
  GW.epilogue = epilogue;
  /* the strongbox on Genji's bench (a seed for later chapters): one small code-painted canvas, only in the gym, only after the epilogue */
  function boxProp() { try { if (c2Room() !== 'gym' || !G().epi || document.getElementById('gwBox')) return; var g = W.c2n && W.c2n.genji, bx = g ? g.x + 46 : 760, by = g ? g.y + 2 : 720;
      var c = document.createElement('canvas'); c.width = 48; c.height = 40; c.id = 'gwBox'; var x = c.getContext('2d');
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(24, 36, 22, 4, 0, 0, 6.2832); x.fill();
      x.fillStyle = '#3c3f48'; x.fillRect(3, 14, 42, 22); x.fillStyle = '#4c505a'; x.fillRect(1, 8, 46, 9); x.strokeStyle = '#15121a'; x.lineWidth = 2; x.strokeRect(3, 14, 42, 22); x.strokeRect(1, 8, 46, 9);
      x.fillStyle = '#2a2c33'; x.fillRect(9, 8, 4, 28); x.fillRect(35, 8, 4, 28); x.fillStyle = '#9a9ca6'; [[6, 20], [42, 20], [6, 31], [42, 31], [24, 11]].forEach(function (q) { x.fillRect(q[0] - 1, q[1] - 1, 2, 2); });
      x.fillStyle = '#b8903c'; x.fillRect(20, 18, 8, 9); x.strokeStyle = '#b8903c'; x.beginPath(); x.arc(24, 18, 3, Math.PI, 0); x.stroke(); x.fillStyle = '#15121a'; x.fillRect(23, 21, 2, 3);
      c.style.cssText = 'position:absolute;left:' + (bx - 24) + 'px;top:' + (by - 38) + 'px;width:48px;height:40px;pointer-events:none;z-index:' + (100 + Math.round(by));
      layer.appendChild(c); W.ints.push({ el: c }); evg('box:up'); } catch (e) { evg('err:box:' + (e && e.message)); } }
  GW.boxProp = boxProp;
  /* ---------------- 2h. the Fifth Line (P4d, plan 1b): the decoding beats replace the middle of c2sFifth (from "Genji lays the four tokens"
   * up to Genji's photo); the photo (canon) stays, then the closing beats, then the canon "Go. Both of you. Come back." No markers -> untouched. ---------------- */
  function K(t) { return ['kurogane', t, { mood: 'neutral' }]; }
  function fifthMid() { var n = { mood: 'neutral' };
    return [D('Ryo sets the four medallions on the mat. Genji doesn\u2019t touch them.'), K('Four. Nails\u2019 own too.'), K('A crew that only takes is just another coat.'),
      D('He lays them on Tetsu\u2019s slip. Serials meet lines, one at a time; each tint glows against its row.'), K('Nails. Masa. G\u014dda. Jin.'),
      ['aoi', 'Every row has the same columns. Date lent. Terms. \u201cTrade-up: CT, when full.\u201d', n], K('This isn\u2019t a payoff book. It\u2019s a sales book.'),
      ['aoi', '{slow}\u201cStarter.\u201d{/slow}', n], ['ryo', '\u201cMedallions out, spirit in.\u201d Tetsu said that.', n],
      K('Each of them was told: fill it, bring it to the Tower, trade it in for a stronger one.'), K('Nobody had to drag them up there. They\u2019d have run.'), ['ryo', 'Greed does the walking.', n],
      ['aoi', 'Full of what?', n], K('{slow}Spirit. A little, every win.{/slow}'), K('I\u2019ve seen this before. Every time they used it for what they wanted, something came through from the other side to pay for it.'),
      K('Something has to come through a hole.'), ['aoi', 'Like the crack under the school\u2019s main court.', n], K('They weren\u2019t being armed. {slow}Their wanting was the shovel.{/slow}'), K('The more they want, the wider it gets.'),
      K('All four rows fall due the same night. Tonight. Eleven-forty. CT-R.'), ['aoi', '\u201cFour, full, trade-up. T to attend.\u201d', n], ['ryo', 'CT. Central Tower?', n],
      K('{slow}R is the roof.{/slow} There\u2019s an old shrine up there. The Wardens chained it shut a long time ago. Nothing stirred up there until now.'),
      K('You took them off the men before they were full. And Nails never traded his in. He kept them in a box for himself.'), ['ryo', 'He was going to trade all of them at once.', n],
      K('For something big. Two thieves wrecked the same deal for opposite reasons. One of them was you.'),
      ['aoi', 'There\u2019s a fifth line. No serial.', n], K('And its \u201clent by\u201d is R. Same as the other four.'), ['ryo', 'Ban handed them out.', n],
      K('Ban collected the book. Tetsu handed them out. {slow}And R gave Tetsu the batch.{/slow}'), ['aoi', 'Then Ban isn\u2019t the top.', n], K('Ban works for him. R. The roof.')]
      .concat(pp({ fierce: [['ryo', 'Then I go through Ban to get to him.', n]], strategic: [['aoi', 'Ban reads crews. This time we read him.', n]], balanced: [['ryo', 'Then we end it up there.', n]] })); }
  function fifthEnd() { var n = { mood: 'neutral' };
    return [K('Whatever R gave Ban, it isn\u2019t in this book. R gave it to him by hand. A year ago.'), ['ryo', 'That\u2019s why the dark on him was always thicker.', n],
      K('Ban doesn\u2019t serve R for money. R made \u201cnever go down again\u201d true. And Ban\u2019s paid for it in other people.'), ['ryo', 'He took Gouki\u2019s back. Off Sota.', n],
      K('Then he\u2019s done it before. He\u2019ll come for these.'), D('Next to the fifth line, where a name should be, there\u2019s a number: 36.'), K('A score. I don\u2019t know for what.'),
      K('They know you\u2019re coming. They\u2019ve known since the first crew fell. R is four short tonight. He\u2019ll lock his house.')]; }
  function fifthSwap(L) { if (!Array.isArray(L)) return L; var a = -1, p = -1, z = -1;
    L.forEach(function (l, i) { var t = l && String(l[1] || ''); if (a < 0 && /Genji lays the four tokens/.test(t)) a = i; if (p < 0 && /Genji takes a photo down/.test(t)) p = i; if (/Go\. Both of you\. Come back\./.test(t)) z = i; });
    if (a < 0 || p < a || z < p) { evg('fifth:miss'); return L; } evg('fifth:on');
    return L.slice(0, a).concat(fifthMid(), L.slice(p, z), fifthEnd(), L.slice(z)); }
  GW.fifthSwap = fifthSwap;
  /* ---------------- 3. moving: the tower door, room to room, back out ---------------- */
  function go(k, land) { if (W.fading) return; W.path = []; W.dlg = true; evg('go:' + k);
    try { intFade(function () { W.dlg = false; c2Go('gw' + k, land); try { AU.play('door', { gain: 0.5 }); } catch (eA) {} }, function () { arrive(k); }); }
    catch (eE) { W.dlg = false; c2Go('gw' + k, land); arrive(k); } }
  GW.go = go;
  function landFrom(k, from) { var r = R[k], d = r.doors.filter(function (q) { return q.to === from; })[0] || r.doors[0]; return d.q.land.slice(); }
  function toTown() { var d = null; try { d = c2DoorOf('roof'); } catch (e) {} var o = (d && (d.out || [d.at[0], d.at[1] + 30])) || [3000, 3800]; W.dlg = true; evg('out');
    intFade(function () { W.dlg = false; c2Go('town', [o[0], o[1] + 20, 0]); try { AU.play('exit', { gain: 0.5 }); } catch (e) {} try { c2StepOut(d, [o[0], o[1] + 20]); } catch (eS) {} /* GGD-347 */ }); }
  function useDoor(k, id) { var r = R[k], d = r.doors.filter(function (q) { return q.id === id; })[0]; if (!d || busy()) return true;
    if (k === 'elev' && id === 'lift') return liftUp();
    if (k === 'lob' && id === 'lift' && E().banRe) { lockIn(1); talk([D('The OUT OF ORDER sign has been torn off. The call button glows. The lift runs straight up to the Elevator Hall.')], function () { lockIn(0); go('elev', R.elev.doors[0].q.land); }); return true; }
    if (d.dead) { lockIn(1); talk(d.deadL || [D('Dead.')], function () { lockIn(0); }); return true; }
    if (d.key && !G().keys[d.key]) { try { AU.play('tick'); } catch (e) {} lockIn(1); talk([D(d.lock || 'Locked.')], function () { lockIn(0); }); evg('locked:' + k + ':' + id); return true; }
    if (d.to === 'town') { toTown(); return true; }
    if (!R[d.to]) { lockIn(1); talk([D('The way up is sealed for now.')], function () { lockIn(0); }); return true; }
    go(d.to, landFrom(d.to, k)); return true; }
  function look(k, id) { var l = (R[k].looks || []).filter(function (q) { return q.id === id; })[0]; if (!l || busy()) return true; G().look[k + ':' + id] = 1; sv(); evg('look:' + k + ':' + id);
    if (k === 'gal' && id === 'shaft') { shaft(); return true; }
    if (k === 'elev' && id === 'ban') { if (banUp()) return banTalk(); lockIn(1); talk([D(E().banRe ? 'Where Ban went down there is only a scuff in the chalk dust.' : 'The gate.')], function () { lockIn(0); }); return true; }
    var Ls = typeof l.L === 'function' ? l.L() : l.L; if (l.key && G().keys[l.key]) Ls = Ls.slice(0, 1).concat([D('Nothing else here.')]);
    lockIn(1); talk(Ls, function () { lockIn(0); if (l.key && !G().keys[l.key]) giveKey(l.key); if (l.after) l.after(); }); return true; }
  var KEYN = GW.KEYN = { cardA: 'Keycard A', freight: 'Freight lift key', cardB: 'Keycard B', gauge: 'Gauge key', express: 'Express lift key' };
  function giveKey(id) { G().keys[id] = 1; sv(); evg('key:' + id); try { AU.play('place'); } catch (e) {} try { toast('Got: \ud83d\udd11 ' + KEYN[id]); } catch (e) {} paint(); }
  GW.giveKey = giveKey;
  /* the gallery shaft: a one-way drop back to the loading dock (the shortcut down) */
  function shaft() { lockIn(1); talk([D('A hatch over a shaft. A rope ladder goes straight down into the dark. Stencilled on the lid: DOCK.'), ['aoi', 'A way back down. Not up.']], function () { lockIn(0);
      dialog('<b>The shaft</b><p>Climb down to the Loading Dock? It\u2019s one way: the freight lift brings you back up.</p>', [['Stay', null], ['Climb down', function () { evg('shaft'); go('dock', [900, 700, 3]); }, 'hot']]); }); }
  function kit(k) { var r = R[k], g = G(); if (g.kit && g.kit[k]) { try { toast('The first-aid kit is empty.'); } catch (e) {} return true; }
    g.kit = g.kit || {}; g.kit[k] = 1; var h0 = SAVE.hp | 0; SAVE.hp = Math.max(h0, MAXHP); sv(); try { hud(); } catch (e) {} try { AU.play('pl_heal', { gain: 0.5 }); } catch (e) {} evg('kit:' + k + ':' + h0);
    try { toast('First-aid kit: patched up. Full HP.'); } catch (e) {} return true; }
  function arrive(k) { var g = G(); var first = !g.seen[k]; g.seen[k] = 1; sv(); evg('arrive:' + k + (first ? ':1' : ''));
    try { if (!first) { var qb = document.getElementById('wquest'); if (qb && /^(GROUND FLOOR|FLOOR )/.test(qb.dataset.k || '') && qb.dataset.k.indexOf(R[k].n.split(' \u00b7 ')[1]) < 0) { qb.className = ''; qb.hidden = true; qb.dataset.done = '1'; } } } catch (eQ) {} /* walk-through: a quick hop into a seen room drops the last room's floor banner */
    try { if (typeof qBanner === 'function' && first) qBanner(R[k].fl === 'G' ? 'GROUND FLOOR' : 'FLOOR ' + R[k].fl, R[k].n.split(' \u00b7 ')[1], ''); } catch (e) {}
    if (ARRIVE[k]) whenFree(function () { ARRIVE[k](first); }); }
  ARRIVE.lob = function (first) { if (!first) return; lockIn(1); talk([D('Gray marble. Rain running down the glass behind them. The lobby lights are on, and nobody is at the desk.'), ['aoi', 'Locked from the inside, and every light on.'], ['ryo', 'They know we\u2019re here.'], ['aoi', 'Genji said so. They\u2019ve known since the first crew fell.']].concat(pp({ fierce: [['ryo', 'Good. Saves knocking.']], strategic: [['ryo', 'Security, west. Mail, east. The stair needs a card.']], balanced: [['ryo', 'Stay close. Floor by floor.']] })), function () { lockIn(0); }); };

  /* ---------------- 4. the town: the tower door opens; Ban watches from a high window ---------------- */
  /* the window: the Tower's face is off the south edge of the town map, so the shot is an inset card (code-painted once, removed after the scene) */
  function winOff() { var el = document.getElementById('gwInset'); if (el) { el.style.opacity = '0'; later(400, function () { try { el.remove(); } catch (e) {} }); } }
  function winShow() { if (document.getElementById('gwInset')) return; var c = document.createElement('canvas'); c.width = 240; c.height = 180; var g = c.getContext('2d');
    g.fillStyle = '#2a2c36'; g.fillRect(0, 0, 240, 180); g.fillStyle = '#23252e'; for (var y = 0; y < 180; y += 18) for (var x = (y / 18) % 2 ? -20 : 0; x < 240; x += 40) g.fillRect(x + 1, y + 1, 38, 16);
    [[20, 20], [170, 20], [20, 110], [170, 110]].forEach(function (p) { g.fillStyle = '#14161c'; g.fillRect(p[0], p[1], 50, 56); });
    g.fillStyle = '#1a1220'; g.fillRect(86, 28, 68, 124); var lg = g.createLinearGradient(0, 34, 0, 146); lg.addColorStop(0, '#ffe6a8'); lg.addColorStop(1, '#e0a850'); g.fillStyle = lg; g.fillRect(92, 34, 56, 112);
    g.fillStyle = '#1a1626'; g.beginPath(); g.ellipse(120, 64, 9, 10, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(104, 146); g.lineTo(108, 84); g.quadraticCurveTo(120, 74, 132, 84); g.lineTo(137, 146); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,130,170,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(120, 86); g.lineTo(120, 146); g.stroke(); g.fillStyle = '#1a1220'; g.fillRect(118, 34, 4, 112); g.fillRect(92, 88, 56, 3);
    var rg = g.createRadialGradient(120, 90, 10, 120, 90, 150); rg.addColorStop(0, 'rgba(255,210,140,.25)'); rg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = rg; g.fillRect(0, 0, 240, 180);
    g.strokeStyle = 'rgba(200,215,240,.35)'; g.lineWidth = 1; for (var i = 0; i < 26; i++) { var rx = (i * 37) % 240, ry = (i * 53) % 180; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 4, ry + 14); g.stroke(); }
    c.id = 'gwInset'; c.style.cssText = 'position:fixed;left:50%;top:16%;width:240px;height:180px;margin-left:-120px;border:3px solid #1a1220;border-radius:6px;box-shadow:0 6px 30px rgba(0,0,0,.6);z-index:4400;opacity:0;transition:opacity .4s;pointer-events:none';
    document.body.appendChild(c); requestAnimationFrame(function () { c.style.opacity = '1'; }); evg('win:show'); }
  GW.winShow = winShow;
  function enterTower() { var g = G(), e = E(); if (busy()) return;
    if (!g.in) { g.in = 1; sv(); lockIn(1); try { if (W.c2n && W.c2n.ban && W.c2n.ban.el) { W.c2n.ban.el.remove(); W.c2n.ban = null; } } catch (eB) {}
      var L = e.banRe ? [D('Central Tower. The door Ban kept is unlocked now.'), ['aoi', 'Up. All the way.']]
        : [D('Central Tower. Night. The door is unlocked. Nobody on it.'), ['aoi', 'Ryo. Up there.'], D('High on the Tower\u2019s face, one lit window. A tall man in a long gray coat stands in it, looking down at them. He doesn\u2019t move.'), ['ryo', 'Ban.'], ['aoi', 'He\u2019s not keeping the door tonight.'], ['ryo', '{quiet}No. He\u2019s keeping the top of it.{/quiet}'], D('The figure turns away from the glass. The window goes dark.')];
      var fin = function () { winOff(); lockIn(0); go('lob', R.lob.doors[0].q.land); };
      if (e.banRe) talk(L, fin); else talk(L.slice(0, 2), function () { winShow(); talk(L.slice(2), fin); }); return; }
    go('lob', R.lob.doors[0].q.land); }
  GW.enterTower = enterTower;
  /* the door Ban only pops while CH2BAN still owes the street lesson there */
  if (typeof c2sPopBan === 'function') { var pb0 = c2sPopBan; c2sPopBan = function () { try { if (live() && !owed()) return; } catch (e) {} return pb0.apply(this, arguments); }; }

  /* ---------------- 5. hooks ---------------- */
  function install() { if (GW.installed) return; GW.installed = 1; castInit(); try { btInit(); } catch (eB) { evg('err:bt:' + (eB && eB.message)); }
    if (typeof c2ActC === 'function') { var ac0 = c2ActC; c2ActC = function (k, a) { try {
          if (on() && k === 'town' && a === 'lk_tower' && live() && !owed()) { enterTower(); return true; }
          var rk = kOf(k); if (rk && on()) { if (a === 'exit') { if (!busy()) toTown(); return true; }
            var m = /^gw_d_([a-z]+)_([a-z0-9]+)$/.exec(a); if (m) return useDoor(m[1], m[2]);
            m = /^gw_l_([a-z]+)_([a-z0-9]+)$/.exec(a); if (m) return look(m[1], m[2]);
            if (a === 'gw_k_' + rk) return kit(rk);
            if (GW.ACT && GW.ACT[a]) return GW.ACT[a](rk) !== false; } } catch (e) { evg('err:act:' + (e && e.message)); } return ac0.apply(this, arguments); }; }
    if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { if (on()) { paint(); if (here()) { popProps(here()); popMen(here()); popBan(here()); if (GW.pop) GW.pop(here()); } else if (G().epi) later(0, boxProp); winOff(); } } catch (e) { evg('err:pop:' + (e && e.message)); } return r; }; }
    if (typeof c2Go === 'function') { var go0 = c2Go; c2Go = function () { var r = go0.apply(this, arguments); try { if (on()) later(0, paint); } catch (e) {} return r; }; }
    if (typeof c2DoorOf === 'function') { var dr0 = c2DoorOf; c2DoorOf = function (k) { if (kOf(k)) return dr0('roof'); return dr0.apply(this, arguments); }; }
    if (typeof c2Vend === 'function') { var vd0 = c2Vend; c2Vend = function () { var L = vd0.apply(this, arguments); try { var k = here(); if (k && R[k].vend) { L = L.slice(); R[k].vend.forEach(function (v) { var id = v.id.slice(2); if (c2S().vm[id] == null) c2S().vm[id] = 3; L.push([id, v.vm, v.r[0], v.r[1]]); }); } } catch (e) {} return L; }; }
    if (root.CH2BAN && CH2BAN.towerWin) { var tw0 = CH2BAN.towerWin; CH2BAN.towerWin = function () { try { if (here() === 'elev') return gwBanWin(); } catch (e) {} return tw0.apply(this, arguments); }; }
    if (typeof c2RoofLines === 'function') { var rf0 = c2RoofLines; c2RoofLines = function () { var L = rf0.apply(this, arguments); try { if (on()) return roofLines(L); } catch (e) { evg('err:roof:' + (e && e.message)); } return L; }; }
    if (typeof c2Final === 'function') { var fn0 = c2Final; c2Final = function () { var tw = false; try { tw = on() && !c2S().e.ch2done; if (tw) C2SC.roofOut = towerOut(); } catch (e) {}
        var r = fn0.apply(this, arguments); if (tw) { var wd = function (k) { grayOut(); if (c2S().e.ch2done && !busy()) later(3200, function () { whenFree(epilogue); }); else if (k < 600) later(500, function () { wd(k + 1); }); }; later(0, function () { wd(0); }); } return r; }; }
    if (typeof c2sFifth === 'function') { var ff0 = c2sFifth; c2sFifth = function () { if (!on()) return ff0.apply(this, arguments); var sc0 = scene;
        scene = function (a, L, cb) { scene = sc0; var L2 = L; try { L2 = fifthSwap(L); } catch (e) { evg('err:fifth:' + (e && e.message)); } return sc0.call(this, a, L2, cb); };
        try { return ff0.apply(this, arguments); } finally { if (scene !== sc0) scene = sc0; } }; ['__ca', 'fc'].forEach(function (q) { if (ff0[q]) c2sFifth[q] = ff0[q]; }); }
    if (typeof dgAfter === 'function') { var da0 = dgAfter; dgAfter = function (win, st) { var c = st && st.ctx, ks = c ? (c.dgks || [c.dgk]) : [], r = da0.apply(this, arguments);
        try { if (win && st && !st.escaped && c && /^c2_gw_/.test(String(c.dgm))) afterWin(ks); } catch (e) { evg('err:after:' + (e && e.message)); } return r; }; }
    if (typeof c2Surf === 'function') { var sf0 = c2Surf; c2Surf = function () { var k = here(); if (k) return R[k].surf || 'stone'; return sf0.apply(this, arguments); }; }
    try { (INT.c2_town.spots || []).forEach(function (s) { if (s.id === 'lk_tower') { var l0 = s.lab; s.lab = function () { try { if (live() && !owed()) return 'Enter'; } catch (e) {} return typeof l0 === 'function' ? l0() : (l0 || 'Look'); }; } }); } catch (eL) {}
    if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var r = sg0.apply(this, arguments); try { if (here()) r += ':gw' + JSON.stringify(G().keys).length; } catch (e) {} return r; }; }
    evg('ready'); }
  GW.install = install;
  setTimeout(install, 80);
  } catch (eAll) { try { root.__GW_ERR = (eAll && eAll.stack) || String(eAll); ev('world:gw:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
/* GW_END */
/* TERR_BEGIN */
/* FFF_TERR (Erik t1918u / t1919u): the four everyday townsfolk (Mina, Alley Informant, Kampo Courier, Old Man Tetsuo) are each one boss's person.
 * One stands in each boss's ground (Nails' Shotengai, Masa's Riders' Row, Goda's Bath Row, Jin's Neon Strip), glows medallion-purple (same look as the
 * Nails-turned townsfolk: dark purple outline, purple pool at the feet, faint aura) and acts out the CONTROLLING boss's compulsion:
 *   Nails: back to the room, facing the wall, paranoid.   Masa: wired and itching for a brawl (jitter, speed streaks).
 *   Goda: hunched over a basket of roots, steam.            Jin: counting yen, floating coins.
 * own(slot) says who controls each ground right now: the default boss until that ground is taken (its medallion broken, or every street
 * on it taken for the run's boss), then the run's boss; null once it is freed (or the run boss's own medallion is broken / the Four Corners clear).
 * The look + the talk flip by themselves when the owner changes; owner null = no glow, back to the everyday DAILY lines.
 * Wraps only: sync rides c2Frame throttled (0.4 s), the stance animation 0.06 s and only for a sprite within 700 px of Ryo. Existing sprites only. */
function c2TerrOwner(slot) {
  try {
    var KEY = { nails: 'arcade', masa: 'depot', goda: 'sento', jin: 'game' }, BOSS = { arc: 'nails', dep: 'masa', bat: 'goda', neo: 'jin' };
    var STREETS = { nails: [], masa: ['x3', 'br', 'mi', 'qy', 'ap'], goda: ['ud', 'wc', 'hr', 'ww', 'bt'], jin: ['ch', 'es', 'ne', 'st'] };
    if (!KEY[slot]) return null;
    var S = c2S(); if (!S || !S.e) return slot; var e = S.e;
    try { if (root.FFF_FC && typeof root.FFF_FC.cleared === 'function' && root.FFF_FC.cleared()) return null; } catch (e1) {} /* the helped boss fell: the whole town is freed */
    if (root.FFF_FC_CLEAR || (root.FFF_NT && root.FFF_NT.free)) return null;
    var run = ((typeof c2TakeoverBoss === 'function' && c2TakeoverBoss(e.run_fac)) || BOSS[e.run_fac]) || null, taken = !!e['seal_' + KEY[slot]];
    if (!taken && STREETS[slot].length && root.FFF_TURFMAP && typeof root.FFF_TURFMAP.isCaptured === 'function') taken = STREETS[slot].every(function (id) { return root.FFF_TURFMAP.isCaptured(id); });
    if (!taken) return slot; /* nobody has taken it: its own boss */
    return (run && run !== slot) ? run : (run === slot && slot !== 'nails' ? slot : null); /* taken for the run's boss; GGD-388: the run boss's own taken ground stays HELD (his crew still holds it, corruption stays) until Kagero frees the town above; Nails' home strip is handled by '@nails' */
  } catch (eO) { return slot; }
}
root.c2TerrOwner = c2TerrOwner;
(function () {
  try {
  if (typeof c2S !== 'function' || typeof c2Npc !== 'function' || typeof scene !== 'function' || typeof place !== 'function' || typeof c2Tags !== 'function' || typeof c2Frame !== 'function') { try { ev('world:terr:skip'); } catch (e0) {} return; }
  var SLOT_ST = { nails: 'sh', masa: 'mi', goda: 'bt', jin: 'ne' }; /* GGD-320: each slot townsperson's street (FFF_ROSTER.owner) */
  function own(slot) { try { if (root.FFF_ROSTER && root.FFF_ROSTER.owner) return root.FFF_ROSTER.owner(SLOT_ST[slot]); } catch (e) {} return c2TerrOwner(slot); }
  var TR = root.FFF_TERR = { v: 1, log: [], owner: own }, PI = Math.PI, SLOTS = ['nails', 'masa', 'goda', 'jin'], SP = root.C2TERR_SPOTS || {};
  function evx(t) { try { ev('world:terr:' + t); } catch (e) {} TR.log.push(t); if (TR.log.length > 60) TR.log.shift(); }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function inTown() { try { return c2Room() === 'town'; } catch (e) { return false; } }
  function E() { return c2S().e; }
  function alive(s) { return !!(s && s.el && s.el.parentNode && !s.gone); }
  function wallFa(w) { return w === 'W' ? PI : (w === 'E' ? 0 : (w === 'S' ? PI / 2 : -PI / 2)); }
  function outFa(w) { return w === 'W' ? 0 : (w === 'E' ? PI : (w === 'S' ? -PI / 2 : PI / 2)); }
  function wallXf(w) { return w === 'W' ? 'translateX(-7px)' : (w === 'E' ? 'translateX(7px)' : (w === 'S' ? 'translateY(5px)' : 'translateY(-7px)')); }

  /* ---- the look (static CSS, once). .c2tw = the Nails-turned purple (same drop-shadow stack, pool and aura as FFF_NT's .ntw) ---- */
  (function css() { if (document.getElementById('c2tcss')) return; var st = document.createElement('style'); st.id = 'c2tcss';
    st.textContent = '.c2tw{filter:drop-shadow(0 0 1px #f0d2ff) drop-shadow(0 0 2px #c27bff) drop-shadow(0 0 5px rgba(170,70,255,1)) drop-shadow(0 0 12px rgba(140,40,255,.95)) saturate(.55) brightness(.8)!important}' +
      /* GGD-341: the same look, rendered once. The live filter on the composited sprite was re-run by the compositor every frame; .c2tb moves the body (an inherited copy of the
       * sprite's own background) and its aura / pool / ground shadow into one plain child .c2tfx that carries the identical filter, so it is painted into the sprite's layer once
       * (again only when the walk frame changes) and the layer just moves. Paint order is unchanged: .c2tfx's own background = the body, then the z-index:-1 aura and pool, then the rest. */
      '.c2tw.c2tb{filter:none!important;-webkit-background-clip:text!important;background-clip:text!important}' +
      '.c2tw.c2tb>.c2tfx{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:block;background-image:inherit;background-position:inherit;background-size:inherit;background-repeat:inherit;-webkit-background-clip:border-box;background-clip:border-box;filter:drop-shadow(0 0 1px #f0d2ff) drop-shadow(0 0 2px #c27bff) drop-shadow(0 0 5px rgba(170,70,255,1)) drop-shadow(0 0 12px rgba(140,40,255,.95)) saturate(.55) brightness(.8)}' +
      '.c2tw.c2tb>:not(.c2tfx){filter:drop-shadow(0 0 1px #f0d2ff) drop-shadow(0 0 2px #c27bff) drop-shadow(0 0 5px rgba(170,70,255,1)) drop-shadow(0 0 12px rgba(140,40,255,.95)) saturate(.55) brightness(.8)}' +
      '.c2tpool{position:absolute;left:50%;bottom:-10px;width:92px;height:30px;margin-left:-46px;border-radius:50%;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(200,120,255,.95) 0,rgba(150,60,240,.7) 40%,rgba(100,30,190,0) 72%);z-index:-1}' +
      '.c2taura{position:absolute;left:50%;bottom:0;width:84px;height:118%;margin-left:-42px;border-radius:50% 50% 40% 40%;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(170,80,255,.42) 0,rgba(130,50,230,.22) 45%,rgba(90,20,170,0) 70%);z-index:-1}' +
      '.c2tx{position:absolute;pointer-events:none;display:block}' +
      /* GG-245 T2 review: Masa's Riders (dep) teal/steel (31,122,114) glow, pool, aura & speed streaks, ONLY on dep runs (.c2dep, set by look() when run_fac === 'dep').
       * Non-dep runs (Nails' arc included, Masa-held streets included) keep the original look below unchanged. */
      '.c2tw.c2dep[data-terr="masa"]{filter:drop-shadow(0 0 1px #c8faf4) drop-shadow(0 0 2px #4fd3c6) drop-shadow(0 0 5px rgba(31,122,114,1)) drop-shadow(0 0 12px rgba(24,148,136,.95)) saturate(.78) brightness(.88)!important}' +
      '.c2tw.c2dep.c2tb[data-terr="masa"]>.c2tfx,.c2tw.c2dep.c2tb[data-terr="masa"]>:not(.c2tfx){filter:drop-shadow(0 0 1px #c8faf4) drop-shadow(0 0 2px #4fd3c6) drop-shadow(0 0 5px rgba(31,122,114,1)) drop-shadow(0 0 12px rgba(24,148,136,.95)) saturate(.78) brightness(.88)}' +
      '.c2tw.c2dep[data-terr="masa"] .c2tpool{background:radial-gradient(ellipse at 50% 50%,rgba(79,211,198,.92) 0,rgba(31,122,114,.72) 42%,rgba(16,74,70,0) 72%)}' +
      '.c2tw.c2dep[data-terr="masa"] .c2taura{background:radial-gradient(ellipse at 50% 60%,rgba(64,196,184,.42) 0,rgba(31,122,114,.24) 45%,rgba(16,74,70,0) 70%)}' +
      '.c2tw.c2dep[data-terr="masa"] .c2tspd{background:linear-gradient(90deg,rgba(140,245,235,0),rgba(130,240,228,.95));box-shadow:0 0 5px 1px rgba(31,122,114,.95)}' +
      /* GG-245 T3 (Issue #35): Jin's Syndicate (neo) blue (64,112,220 / #4070dc) glow, pool & aura with gold yen accents, ONLY on neo runs (.c2neo, swept from run_fac === 'neo').
       * Non-neo runs keep the original Jin look (purple glow, gold yen) below unchanged. */
      '.c2tw.c2neo[data-terr="jin"]{filter:drop-shadow(0 0 1px #d6e2ff) drop-shadow(0 0 2px #7fa2ff) drop-shadow(0 0 5px rgba(64,112,220,1)) drop-shadow(0 0 12px rgba(48,90,200,.95)) saturate(.8) brightness(.9)!important}' +
      '.c2tw.c2neo.c2tb[data-terr="jin"]>.c2tfx,.c2tw.c2neo.c2tb[data-terr="jin"]>:not(.c2tfx){filter:drop-shadow(0 0 1px #d6e2ff) drop-shadow(0 0 2px #7fa2ff) drop-shadow(0 0 5px rgba(64,112,220,1)) drop-shadow(0 0 12px rgba(48,90,200,.95)) saturate(.8) brightness(.9)}' +
      '.c2tw.c2neo[data-terr="jin"] .c2tpool{background:radial-gradient(ellipse at 50% 50%,rgba(120,160,255,.92) 0,rgba(64,112,220,.72) 42%,rgba(24,44,110,0) 72%)}' +
      '.c2tw.c2neo[data-terr="jin"] .c2taura{background:radial-gradient(ellipse at 50% 60%,rgba(96,140,240,.42) 0,rgba(64,112,220,.24) 45%,rgba(24,44,110,0) 70%)}' +
      '.c2tw.c2neo[data-terr="jin"] .c2tyen{color:#ffd860;text-shadow:0 0 3px #7a4a00,0 0 8px rgba(255,200,60,.95),0 0 12px rgba(64,112,220,.95)}' +
      /* GG-245 T4 (Issue #40): G\u014dda\u2019s Hustlers (bat) gold (232,168,40 / #e8a828) glow, pool & aura, ONLY on bat runs (.c2bat, swept from run_fac === 'bat').
       * Non-bat runs keep the original G\u014dda look (purple glow, basket + steam) below unchanged. */
      '.c2tw.c2bat[data-terr="goda"]{filter:drop-shadow(0 0 1px #fff3c4) drop-shadow(0 0 2px #ffd25a) drop-shadow(0 0 5px rgba(232,168,40,1)) drop-shadow(0 0 12px rgba(214,146,24,.95)) saturate(.85) brightness(.95)!important}' +
      '.c2tw.c2bat.c2tb[data-terr="goda"]>.c2tfx,.c2tw.c2bat.c2tb[data-terr="goda"]>:not(.c2tfx){filter:drop-shadow(0 0 1px #fff3c4) drop-shadow(0 0 2px #ffd25a) drop-shadow(0 0 5px rgba(232,168,40,1)) drop-shadow(0 0 12px rgba(214,146,24,.95)) saturate(.85) brightness(.95)}' +
      '.c2tw.c2bat[data-terr="goda"] .c2tpool{background:radial-gradient(ellipse at 50% 50%,rgba(255,214,110,.92) 0,rgba(232,168,40,.72) 42%,rgba(120,80,10,0) 72%)}' +
      '.c2tw.c2bat[data-terr="goda"] .c2taura{background:radial-gradient(ellipse at 50% 60%,rgba(255,206,96,.42) 0,rgba(232,168,40,.24) 45%,rgba(120,80,10,0) 70%)}' +
      '.c2tw.c2bat[data-terr="goda"] .c2tbk{box-shadow:0 0 0 1.5px #2a1810,0 0 8px 2px rgba(255,200,80,.85)}' +
      /* Masa: speed streaks behind him */
      '.c2tspd{left:-26px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,190,110,0),rgba(255,200,130,.95));box-shadow:0 0 5px 1px rgba(190,100,255,.9);animation:c2tspd .3s linear infinite}' +
      '@keyframes c2tspd{0%{transform:translateX(10px);opacity:0}30%{opacity:1}100%{transform:translateX(-14px);opacity:0}}' +
      /* Goda: the basket of roots held to the chest + steam */
      '.c2tbk{left:50%;margin-left:-15px;bottom:27%;width:30px;height:16px;border-radius:3px 3px 10px 10px;background:repeating-linear-gradient(90deg,#7a4a28 0 4px,#5a3520 4px 6px);box-shadow:0 0 0 1.5px #2a1810,0 0 8px 2px rgba(190,100,255,.75);z-index:3}' +
      '.c2tbk:before{content:"";position:absolute;left:2px;right:2px;top:-7px;height:9px;border-radius:5px 5px 2px 2px;background:radial-gradient(circle at 25% 60%,#f4f0e6 0 3.2px,transparent 3.7px),radial-gradient(circle at 55% 40%,#e8e2d2 0 3.8px,transparent 4.2px),radial-gradient(circle at 82% 62%,#f4f0e6 0 3.2px,transparent 3.7px);filter:drop-shadow(0 0 1px #2a1810)}' +
      '.c2tst{left:50%;bottom:44%;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:rgba(255,246,255,.7);filter:blur(1.4px);z-index:4;animation:c2tst 1.9s ease-out infinite}' +
      '@keyframes c2tst{0%{transform:translate(0,0) scale(.6);opacity:0}25%{opacity:.8}100%{transform:translate(var(--sx,6px),-46px) scale(1.9);opacity:0}}' +
      /* Jin: yen floating up off him */
      '.c2tyen{left:50%;top:-4px;margin-left:-5px;font:900 15px/1 system-ui,sans-serif;color:#ffd860;text-shadow:0 0 3px #7a4a00,0 0 8px rgba(255,200,60,.95),0 0 12px rgba(170,70,255,.9);z-index:4;animation:c2tyen 1.7s ease-out infinite}' +
      '@keyframes c2tyen{0%{transform:translate(var(--yx,0px),8px) scale(.7);opacity:0}25%{opacity:1}100%{transform:translate(var(--yx,0px),-28px) scale(1.15);opacity:0}}';
    document.head.appendChild(st); })();

  /* ---- who is where ---- */
  function qInf() { var q = W.c2n && W.c2n.informant; return alive(q) ? q : null; }
  function spriteOf(slot) {
    if (slot === 'masa') return qInf(); /* the errand's Alley Informant (the v6.5.60 pack keeps him on the boards at the Lantern Alley east wall for good) */
    var sp = SP[slot], c = sp && W.c2cit && W.c2cit[sp.who]; if (alive(c)) { c.c2terr = slot; return c; } return null;
  }
  TR.spriteOf = spriteOf;
  /* ---- dressing ---- */
  var FXIN = /(^|\s)(c2taura|c2tpool|wshadow|c2tbk)(\s|$)/; /* GGD-341: the still children share the body's one filter pass (Goda's basket included); the animated particles keep their own filter, inside they would put the whole pass back on the compositor */
  function fxWrap(el) { if (!el || !el.classList) return; var w = el.querySelector(':scope>.c2tfx');
    if (!el.classList.contains('c2tw')) { if (w) { while (w.firstChild) el.insertBefore(w.firstChild, w); w.remove(); } el.classList.remove('c2tb'); return; }
    if (!w) { w = document.createElement('i'); w.className = 'c2tfx'; el.insertBefore(w, el.firstChild); }
    var ks = el.children; for (var i = ks.length - 1; i >= 0; i--) { var c = ks[i]; if (c !== w && FXIN.test(c.className)) w.insertBefore(c, w.firstChild); }
    el.classList.add('c2tb'); }
  function fxSweep() { var L = document.querySelectorAll('.wsp.c2tw,.wsp.c2tb'); for (var i = 0; i < L.length; i++) { var e = L[i]; if (!e.classList.contains('c2tb') || !e.classList.contains('c2tw') || e.querySelector(':scope>.c2taura,:scope>.c2tpool,:scope>.wshadow')) fxWrap(e); }
    /* GG-245 T2 final review: c2dep follows run_fac === 'dep' on every dressed citizen (roster, slot townsfolk, Bunta) independently of look(), so siding with Masa turns the Masa-held streets teal with no reload */
    var dep = depRun(), C = document.querySelectorAll('.c2tw,[data-terr],.c2dep'); for (var j = 0; j < C.length; j++) { var c = C[j]; c.classList.toggle('c2dep', dep && c.classList.contains('c2tw') && !!c.dataset.terr); }
    /* GG-245 T3 (Issue #35): c2neo follows run_fac === 'neo' the same way, so siding with Jin turns the Jin-held citizens Syndicate blue with no reload */
    var neo = neoRun(), N = document.querySelectorAll('.c2tw,[data-terr],.c2neo'); for (var jn = 0; jn < N.length; jn++) { var cn = N[jn]; cn.classList.toggle('c2neo', neo && cn.classList.contains('c2tw') && !!cn.dataset.terr); }
    /* GG-245 T4 (Issue #40): c2bat follows run_fac === 'bat' the same way, so siding with G\u014dda turns the G\u014dda-held citizens Hustlers gold with no reload */
    var bat = batRun(), Bt = document.querySelectorAll('.c2tw,[data-terr],.c2bat'); for (var jb = 0; jb < Bt.length; jb++) { var cb = Bt[jb]; cb.classList.toggle('c2bat', bat && cb.classList.contains('c2tw') && !!cb.dataset.terr); } }
  TR.fxWrap = fxWrap; TR.fxSweep = fxSweep;
  function kid(s, cls, css) { var i = document.createElement('i'); i.className = 'c2tx ' + cls; if (css) i.style.cssText = css; s.el.appendChild(i); return i; }
  function clearKids(s) { ['.c2tpool', '.c2taura', '.c2tx'].forEach(function (q) { var xs = s.el.querySelectorAll(q); for (var i = 0; i < xs.length; i++) xs[i].remove(); }); }
  function dress(s, slot, o) { var sp = SP[slot] || {}; s.c2terr = slot; look(s, o, sp.wall || 'N'); evx('dress:' + slot + ':' + o); }
  function look(s, o, wl) { /* GGD-320: THE controller look, shared by the four slot townsfolk and every FFF_ROSTER resident / shop keeper / customer: purple glow + the controlling boss's compulsion; o null = plain, facing the street */
    wl = wl || 'N'; clearKids(s); s.terrO = o; s.terrFa = null; s.terrT = performance.now();
    if (!o) { s.el.classList.remove('c2tw', 'c2dep', 'c2neo', 'c2bat'); fxWrap(s.el); delete s.el.dataset.terr; s.sq = ''; s.el.style.transformOrigin = ''; s.terrFaBase = outFa(wl); try { waddle(s, 0, s.terrFaBase); place(s, 0); } catch (e) {} return; }
    s.el.classList.add('c2tw'); s.el.dataset.terr = o; s.el.classList.toggle('c2dep', depRun()); s.el.classList.toggle('c2neo', neoRun()); s.el.classList.toggle('c2bat', batRun()); s.el.style.transformOrigin = '50% 100%'; /* GG-245 T2 review: dep-scoped Riders teal; T3: neo-scoped Syndicate blue */
    var au = document.createElement('i'); au.className = 'c2taura'; s.el.insertBefore(au, s.el.firstChild); var pl = document.createElement('i'); pl.className = 'c2tpool'; s.el.appendChild(pl);
    if (o === 'masa') { [38, 50, 62].forEach(function (t, i) { kid(s, 'c2tspd', 'top:' + t + '%;width:' + (24 + i * 4) + 'px;animation-delay:-' + (i * 0.1) + 's'); }); }
    else if (o === 'goda') { kid(s, 'c2tbk'); [['-6px', '0s'], ['5px', '-.6s'], ['-1px', '-1.2s']].forEach(function (a) { kid(s, 'c2tst', '--sx:' + a[0] + ';animation-delay:' + a[1]); }); }
    else if (o === 'jin') { [['-9px', '0s'], ['11px', '-.85s']].forEach(function (a) { var y = kid(s, 'c2tyen', '--yx:' + a[0] + ';animation-delay:' + a[1]); y.textContent = '\u00a5'; }); }
    fxWrap(s.el); var fa = o === 'nails' ? wallFa(wl) : outFa(wl); s.terrFaBase = fa; s.sq = o === 'nails' ? wallXf(wl) : ''; try { waddle(s, 0, fa); place(s, 0); } catch (e) {}
  }
  function undress(s, slot) { /* freed: no glow, back to a plain standing townsperson */
    s.terrO = null; s.el.classList.remove('c2tw', 'c2dep', 'c2neo', 'c2bat'); fxWrap(s.el); delete s.el.dataset.terr; clearKids(s); s.sq = ''; s.el.style.transformOrigin = ''; s.terrFa = null;
    try { waddle(s, 0, PI / 2); place(s, 0); } catch (e) {} evx('undress:' + slot);
  }
  function sync() {
    if (!on() || !inTown()) return;
    SLOTS.forEach(function (slot) { var s = spriteOf(slot); if (!s) return; var o = own(slot);
      if (s.terrSet && s.terrO === o && s.c2terr === slot) return; s.terrSet = 1; s.c2terr = slot; if (o) dress(s, slot, o); else undress(s, slot); });
  }
  TR.sync = sync;

  /* ---- the stance animation (JS-driven through s.sq, because the game's place() owns the sprite transform) ---- */
  var jt = 0, acc = 0, fxa = 0;
  function anim() {
    var r = W.ryo, t = performance.now() / 1000; if (!r) return;
    SLOTS.forEach(function (slot) { stance(spriteOf(slot), r, t); });
  }
  function stance(s, r, t) { /* GGD-320: one sprite's compulsion stance (also driven by FFF_ROSTER for its residents) */
    if (!s || !s.terrO || s.hurtA || s.rostBusy) return; if (Math.hypot(r.x - s.x, r.y - s.y) > 700) return; var o = s.terrO, sq = s.sq;
      if (o === 'masa') { var j = Math.floor(t * 14); sq = 'translate(' + (((j * 7) % 5) - 2) * 0.8 + 'px,' + (((j * 3) % 4) - 1.5) * 0.7 + 'px)'; }
      else if (o === 'goda') sq = 'scale(1,' + (0.925 + 0.012 * Math.sin(t * 2.2)).toFixed(3) + ') rotate(2.5deg)';
      else if (o === 'jin') sq = 'translateY(' + (-1.6 * Math.abs(Math.sin(t * 5))).toFixed(2) + 'px) rotate(-2deg)';
      if (o === 'masa' || o === 'jin') { /* wired / greedy eyes: turn to Ryo when he is close, otherwise square to the lane */
        var d = Math.hypot(r.x - s.x, r.y - s.y), fa = d < 230 ? Math.atan2(r.y - s.y, r.x - s.x) : s.terrFaBase, b = Math.round(fa / (PI / 2));
        if (s.terrFa !== b) { s.terrFa = b; try { waddle(s, 0, d < 230 ? fa : s.terrFaBase); } catch (e) {} } }
      if (sq !== s.sq) { s.sq = sq; try { place(s, 0); } catch (e) {} }
  }
  var fr0 = c2Frame;
  c2Frame = function (dt) { var rv = fr0.apply(this, arguments); try { if (on()) { fxa += dt || 0.016; if (fxa >= 0.4) { fxa = 0; fxSweep(); } } if (on() && inTown()) { dt = dt || 0.016; acc += dt; jt += dt; if (acc >= 0.4) { acc = 0; sync(); } if (jt >= 0.06) { jt = 0; anim(); } } } catch (eF) { if (!TR.ferr) { TR.ferr = String(eF && eF.message); evx('err:frame:' + TR.ferr); } } return rv; };

  /* ---- talk ---- */
  var NARR = {
    nails: 'They don\u2019t turn from the wall. A faint purple glow sits on them, like breath on cold glass.',
    masa: 'They can\u2019t stand still: heels bouncing, fists opening and closing. A purple glow flickers on them like engine heat.',
    goda: 'They hold a basket of steaming roots to their chest and sway, steam curling off it. A purple glow sits on them, warm as a bath.',
    jin: 'Their fingers tick over coins that aren\u2019t there. A purple glow pulses on them like a neon sign.' };
  var L = {
    'npc_clerk:nails': ['Don\u2019t stand behind me. Who sent you\u2014did they tell you to watch my register? Keep your hands where I can see them.', 'Someone\u2019s been counting the coins twice. Everybody on this strip is wearing a wire or a lie.', 'Don\u2019t look at the till. Don\u2019t look at me. I\u2019m watching you both. I always am.'],
    'informant:masa': ['Too slow\u2014everybody on this street walks like they\u2019re asleep! Need engines, need noise, need somebody to throw the first punch already.', 'Quit standing there talking\u2014if you\u2019re not moving fast or swinging, get off the strip!', 'Redline or nothing. Slow is how you get left behind. Hit something or get out of my lane!'],
    'informant:nails': ['Don\u2019t walk behind me on the boards. Who sent you up Minato-s\u014d? Nails wants to know who comes and goes.', 'I count every door on this street. Twice. Somebody here is lying, and I\u2019ll find out who.', 'Lived on these boards twenty years. Now I just watch them for him. Keep moving.'],
    'informant:goda': ['Hot water, full bowls, more steam\u2014this street\u2019s never warm enough for him. Never full enough.', 'Bring it all to the bathhouse. My rent, my rice, my evenings. G\u014dda takes care of us. G\u014dda takes it all.', 'One more soak. One more bowl. Nobody on Minato-s\u014d goes to bed hungry, and nobody goes home.'],
    'informant:jin': ['Every room on this boardwalk pays the house now. Mine too. Double, if the neon\u2019s watching.', 'Bet the rent, bet the week\u2014Jin\u2019s house never loses, so why would I?', 'Hear the coins? I hear them all night now. Every step on these boards is a wager.'],
    'npc_courier:goda': ['More ginger, hotter steam, pile the trays higher\u2014it\u2019s never warm enough, never full enough!', 'Don\u2019t touch my trays! Every ladle, every hot towel, every bowl on this block belongs to the bathhouse\u2014mine, all of it.', 'One more helping. One more soak. Nobody leaves this street hungry, and nobody leaves this street.'],
    'npc_ramen:jin': ['Double the stakes on every table\u2014triple them! Every yen crossing the neon belongs to the house.', 'Jackpot\u2019s stacked, chips are piled, and the house is still not taking enough. Raise the bet or step off the strip!', 'Every step on this strip is a bet, kid. The house doesn\u2019t lose. The house only collects.'],
    nails: ['Don\u2019t stand behind me. Who sent you? Who\u2019s been asking about me?', 'Everybody on this street is wearing a wire or a lie. I\u2019m watching all of them.', 'I see everything. I tell him everything. Nails keeps the street.'],
    masa: ['Too slow\u2014everybody on this street walks like they\u2019re asleep! Need engines, need noise, need somebody to throw the first punch already.', 'Quit standing there talking\u2014if you\u2019re not moving fast or swinging, get off the strip!', 'Redline or nothing. Masa says the schedule never stops, and neither do I!'],
    goda: ['More ginger, hotter steam, pile the trays higher\u2014it\u2019s never warm enough, never full enough!', 'Don\u2019t touch my trays! Every ladle, every hot towel, every bowl on this block belongs to the bathhouse\u2014mine, all of it.', 'One more helping. One more soak. G\u014dda says nobody leaves this street hungry.'],
    jin: ['Double the stakes on every table\u2014triple them! Every yen crossing the neon belongs to the house.', 'Jackpot\u2019s stacked, chips are piled, and the house is still not taking enough. Raise the bet or step off the strip!', 'Every step on this strip is a bet. Jin\u2019s house never loses.'] };
  var QUIET = ['Quiet night. Keep it that way.', 'I only watch the street. Nothing more.'];
  var TAROQ = ['Twenty years on the Minato-s\u014d boards. The canal smells the same, at least.', 'Mornings I sweep the walk in front of the lobby. Nobody asks me to. Somebody has to.', 'Quiet night. The boats knock on the pilings like they want in. I like it.']; /* GGD-324: Taro freed = a plain boardwalk resident, not an informant */
  var cnt = {}, seen = {};
  function lines(slot, o) {
    var who = (SP[slot] || {}).who, set = (o && L[who + ':' + o]) || (o && L[o]) || (who === 'informant' ? TAROQ : QUIET), k = slot + ':' + o, i = cnt[k] | 0; cnt[k] = i + 1;
    var out = []; if (o && !seen[who + ':' + o]) { seen[who + ':' + o] = 1; out.push(['', '<p class="dim">' + narrFor(o) + '</p>']); }
    out.push(o && PT_POSS[ptPaintId(who)] ? [who, set[i % set.length], { mood: 'possessed' }] : [who, set[i % set.length]]); return out; } /* GGD-304: while a boss holds the ground the townsperson's possessed 720x960 bust shows; freed = the plain talk (regular bust) */
  var NARR_DEP = { masa: 'They can\u2019t stand still: heels bouncing, fists opening and closing. A cold teal glow flickers on them like steel under engine heat.' }; /* GG-245 T2 review: Riders teal narration, dep runs only */
  function depRun() { try { return c2S().e.run_fac === 'dep'; } catch (e) { return false; } }
  var NARR_NEO = { jin: 'Their fingers tick over coins that aren\u2019t there. A cold blue glow pulses on them like a Syndicate neon sign.' }; /* GG-245 T3 (Issue #35): Syndicate blue narration, neo runs only */
  function neoRun() { try { return c2S().e.run_fac === 'neo'; } catch (e) { return false; } }
  var NARR_BAT = { goda: 'They hold a basket of steaming roots to their chest and sway, steam curling off it. A warm gold glow sits on them, like steam off a bath.' }; /* GG-245 T4 (Issue #40): Hustlers gold narration, bat runs only */
  function batRun() { try { return c2S().e.run_fac === 'bat'; } catch (e) { return false; } }
  function narrFor(o) { return (depRun() && NARR_DEP[o]) || (neoRun() && NARR_NEO[o]) || (batRun() && NARR_BAT[o]) || NARR[o]; }
  TR.neoRun = neoRun; TR.batRun = batRun;
  TR.narr = narrFor; TR.depRun = depRun;
  TR.lines = lines; TR.look = look; TR.stance = stance; TR.L = L; TR.NARR = NARR; /* GGD-320: shared with FFF_ROSTER */
  function talk(slot) {
    var s = spriteOf(slot); if (!s || W.dgFight || W.busy || W.dlg) return; var o = own(slot), sp = SP[slot];
    if (o && root.FFF_ROSTER && root.FFF_ROSTER.firstTalk && root.FFF_ROSTER.firstTalk(s, o, sp && sp.who)) return; /* GGD-320: first talk = the point + the controller's crew */
    try { if (W.ryo && typeof c2Face === 'function') { c2Face(W.ryo, s.x, s.y); if (W.aoi) c2Face(W.aoi, s.x, s.y); } } catch (eF) {}
    evx('talk:' + slot + ':' + o); try { if (o && typeof ptPreload === 'function') ptPreload(PT_POSS[ptPaintId(sp.who)]); } catch (eP) {} scene(null, lines(slot, o)); }
  TR.talk = talk;
  var tg0 = c2Tags;
  c2Tags = function (id, D) {
    var out = tg0.apply(this, arguments);
    try { if (!out || !on() || !inTown()) return out;
      SLOTS.forEach(function (slot) { var sp = SP[slot]; if (!sp) return;
        if (slot === 'masa') { out.forEach(function (t) { if (t && t.key === 'c2_town:informant') { var f1 = t.fn; t.fn = function () { var e = E(); var legacy = !e.fcOn && !(e.informant || e.infPunk || e.ckNamed || e.infLeft) && typeof c2QA === 'function' && typeof CQ !== 'undefined' && c2QA() === CQ.scout; /* GGD-303: only the pre-Four-Corners 'Word on the Street' errand (cq2_scout live, no fcOn) still needs his first-talk scene: it sets e.informant, which opens that errand's report and the roam */ if (spriteOf('masa') && !legacy) return talk('masa'); return f1.apply(this, arguments); /* GGD-324: owned or freed, Taro talks as a Minato-so resident (no informant scene) */ }; } }); return; } /* GGD-303: while a boss holds Riders' Row Taro goes straight to his compulsion lines on the first tap (Four Corners makes the errand optional: his first-talk scene plays once the street is freed) */
        out.forEach(function (t) { if (t && t.key === 'c2_town:cit:' + sp.who) { var f0 = t.fn; t.fn = function () { if (own(slot) && spriteOf(slot)) return talk(slot); return f0.apply(this, arguments); }; } }); });
    } catch (eT) { evx('err:tags:' + (eT && eT.message)); }
    return out; };
  if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var r = sg0.apply(this, arguments); try { if (on() && inTown()) r += ':terr' + (E().informant || E().ckNamed ? 1 : 0) + SLOTS.map(function (k) { return (own(k) || 'x').charAt(0); }).join(''); } catch (e) {} return r; }; }
  TR.state = function () { return SLOTS.map(function (k) { var s = spriteOf(k); return { slot: k, who: (SP[k] || {}).who, owner: own(k), x: s ? Math.round(s.x) : null, y: s ? Math.round(s.y) : null, glow: !!(s && s.el.classList.contains('c2tw')), look: s ? s.terrO || null : null }; }); };
  evx('ready');
  } catch (eAll) { try { root.__TERR_ERR = (eAll && eAll.stack) || String(eAll); ev('world:terr:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
/* TERR_END */
/* ROSTER_BEGIN */
/* FFF_ROSTER (GGD-320, Erik): every Chapter Two street has ONE fixed set of residents (2-3 outdoors per block, each against a building wall, facing the street,
 * >= 160 px apart, clear of doors / alley gates / lanterns / exit landings). A takeover never adds, removes or swaps anyone (outdoors or indoors).
 * What follows the street's CURRENT controller (owner(id): the ground's boss, the run's boss once Ryo takes the street / the ground, null once freed):
 *   the look (FFF_TERR.look - the one shared dressing: purple glow + that boss's compulsion), the lines + the possessed portrait, and the crew the FIRST talk calls in.
 * The four slot townsfolk (Mina / Taro / Hana / Tetsuo) keep FFF_TERR's own sprites and talk, driven by the same owner(). Shop keepers + customers follow their
 * building's controller (IN). Exempt: Showdown players, Genji, the station attendant, Dr. Tsukikage, Sada.
 * Re-dress hook for the takeover animation (GGD-368): FFF_ROSTER.redress(streetId, force) re-applies the current controller's look to that street's residents. */
(function () {
  try {
  if (typeof c2Npc !== 'function' || typeof c2Tags !== 'function' || typeof c2Frame !== 'function' || typeof scene !== 'function' || !root.FFF_TERR || !root.FFF_TERR.look) { try { ev('world:rost:skip'); } catch (e0) {} return; }
  var TR = root.FFF_TERR, PI = Math.PI, RS = root.FFF_ROSTER = { v: 1, log: [], sp: {} };
  function evr(t) { try { ev('world:rost:' + t); } catch (e) {} RS.log.push(t); if (RS.log.length > 80) RS.log.shift(); }
  var GROUND = { masa: ['x3', 'br', 'mi', 'qy', 'ap'], goda: ['ud', 'wc', 'hr', 'ww', 'bt'], jin: ['ch', 'es', 'ne', 'st'], nails: ['sh'] };
  var BOSS = { arc: 'nails', dep: 'masa', bat: 'goda', neo: 'jin' }, CREW = { nails: 'c2_punk', masa: 'c2_boso', goda: 'c2_hustler', jin: 'c2_suit' };
  var NAME = { sh: 'Ch\u016b\u014d Sh\u014dtengai', x3: 'Wagashi Row', br: 'East Canal Bridge', mi: 'Minato-s\u014d Street', qy: 'South Quay', ap: 'Depot Approach', ud: 'Kitsune Udon Corner', wc: 'West Side Street', hr: 'Hotel Row', ww: 'The West Wall', bt: 'Bath Row', ch: 'Ch\u016b\u014d-d\u014dri', es: 'East Side Street', ne: 'North-East Blocks', st: 'The Neon Strip' };
  /* the fixed outdoor residents: wall = the building wall they stand against (they face the street; under Nails they turn to it). terr = an FFF_TERR slot sprite, own = its own module (Bunta) */
  var OUT = {
    sh: [{ who: 'c2r_ikeda', x: 2688, y: 2445, wall: 'E', top: 1 }, { who: 'npc_clerk', terr: 'nails', x: 2575, y: 2238, wall: 'N' }],
    x3: [{ who: 'nq_dagashi', x: 2442, y: 2835, wall: 'W', top: 1 }, { who: 'c2r_kubo', x: 2688, y: 3040, wall: 'E', top: 1 }], /* Ms. Kanda lives at the hotel desk only */
    br: [{ who: 'c2r_midori', x: 3495, y: 3416, wall: 'S' }, { who: 'nq_books', x: 3745, y: 3408, wall: 'S' }], /* against the building south of the canal walk, clear of the bridge gate */
    mi: [{ who: 'c2r_isamu', x: 4878, y: 3315, wall: 'E' }, { who: 'informant', terr: 'masa', x: 4352, y: 3346, wall: 'N' }],
    qy: [{ who: 'c2r_tsuneo', x: 4155, y: 3746, wall: 'S' }, { who: 'c2r_fuyuko', x: 3735, y: 3746, wall: 'S' }],
    ap: [{ who: 'c2r_tamura', x: 4878, y: 3735, wall: 'E' }, { who: 'nq_bunta', own: 1, x: 4600, y: 3686, wall: 'N' }],
    ud: [{ who: 'c2r_noguchi', x: 1185, y: 3416, wall: 'S' }, { who: 'c2r_fujita', x: 1005, y: 3416, wall: 'S' }],
    wc: [{ who: 'c2r_yumi', x: 1908, y: 2535, wall: 'E' }, { who: 'nq_drug', x: 1678, y: 2110, wall: 'W' }], /* Hase lives inside Hase Repair only */
    hr: [{ who: 'c2r_chie', x: 1965, y: 852, wall: 'N' }, { who: 'c2r_masuda', x: 2118, y: 915, wall: 'E' }], /* Nao lives in the Minato-so lobby, Kaji at Funayado */
    ww: [{ who: 'c2r_shige', x: 495, y: 852, wall: 'N' }, { who: 'c2r_tomoko', x: 162, y: 1185, wall: 'W' }], /* Mori-san lives in the Minato-so lobby, Rei at Kirara Coin Laundry */
    bt: [{ who: 'c2r_kenzo', x: 825, y: 1976, wall: 'S' }, { who: 'npc_courier', terr: 'goda', x: 505, y: 1205, wall: 'N', stall: 1 }], /* Machi lives inside Machi Motors only */
    ch: [{ who: 'c2r_kazuki', x: 2235, y: 1976, wall: 'S' }, { who: 'c2r_kobayashi', x: 2028, y: 1965, wall: 'E' }],
    es: [{ who: 'c2r_akio', x: 3492, y: 2535, wall: 'W' }, { who: 'c2r_sayaka', x: 3492, y: 2355, wall: 'W' }],
    ne: [{ who: 'c2r_arisa', x: 4818, y: 1965, wall: 'E' }, { who: 'npc_ramen', terr: 'jin', x: 4132, y: 1640, wall: 'N' }],
    st: [{ who: 'c2r_toshi', x: 2445, y: 1602, wall: 'N' }, { who: 'c2r_rina', x: 2955, y: 1602, wall: 'N' }] };
  var IN = { udon: '@nails', motors: '@nails', waga: 'x3', mshop: 'mi', ramen: 'ch', izak: 'ne' }; /* building -> the street whose controller it follows (Kitsune Udon + Machi Motors: Nails' home strip, GGD-336) */
  RS.OUT = OUT; RS.IN = IN; RS.CREW = CREW; RS.NAME = NAME; RS.GROUND = GROUND;
  /* GGD-320c2: each shop's fixed regular - unnamed townsfolk, one per shop, never a street resident; narrator-only lines (no portrait to mismatch), dressed by the building's controller */
  var REG = { nq_regU: 'the udon regular', nq_regM: 'the motors regular', nq_regW: 'the wagashi regular', nq_regH: 'the store regular', nq_regR: 'the ramen regular', nq_regI: 'the izakaya regular' };
  try { Object.keys(REG).forEach(function (id) { if (typeof IMG === 'undefined' || typeof wUrl !== 'function') return; ['walk', 'idle', 'map', 'fig'].forEach(function (k) { IMG[id + '_' + k] = wUrl(id + '_' + k); });
    IMG[id + '_run'] = IMG[id + '_walk']; ['hurt', 'kn', 'lie', 'fig_hurt', 'fig_down'].forEach(function (k) { IMG[id + '_' + k] = IMG[id + '_fig']; });
    if (typeof SHC !== 'undefined') { SHC[id + '_walk'] = 8; SHC[id + '_idle'] = 4; } if (typeof SHR !== 'undefined') { SHR[id + '_idle'] = 4; if (SHR.c2_punk_walk != null) SHR[id + '_walk'] = SHR.c2_punk_walk; }
    if (typeof BW_IDS !== 'undefined') BW_IDS[id] = 1; if (typeof C2K !== 'undefined') C2K[id] = id === 'nq_regI' ? 1.18 : 1.15; if (typeof NM !== 'undefined') NM[id] = REG[id].replace(/^the /, '').replace(/^./, function (c) { return c.toUpperCase(); }); }); } catch (eR) {}
  var REGL = { nails: 'mutters toward the wall without turning: “Nails keeps the street… pay and go…”', masa: 'checks a clock that isn’t there. “On schedule… Masa’s schedule… don’t make me late.”',
    goda: 'rubs damp hands together, hot and pink. “The water’s warm… Gōda keeps it warm… I owe him for it.”', jin: 'taps a coin on the counter, over and over. “One more round… the house is good to me…”' };
  RS.REG = REG;
  /* GGD-320c2b: 17 permanent named residents so every block has 2-3 outdoors (Erik t2407u). Hand-drawn sheets (world/c2r_*), neutral + possessed portraits
   * (portraits/c2r_*_neutral.webp, c2r_*_possessed_hi.webp); look, lines, portrait and called-in crew follow the street controller like every resident. */
  var NEWR = {"ikeda": "Mr. Ikeda", "midori": "Midori", "isamu": "Isamu", "tamura": "Mr. Tamura", "yumi": "Yumi", "kenzo": "Old Kenzo", "arisa": "Arisa", "kazuki": "Kazuki", "kobayashi": "Mrs. Kobayashi", "akio": "Akio", "sayaka": "Sayaka", "tsuneo": "Tsuneo", "fuyuko": "Fuyuko", "toshi": "Toshi", "rina": "Rina", "noguchi": "Mr. Noguchi", "fujita": "Mrs. Fujita", "kubo": "Mr. Kubo", "chie": "Chie", "masuda": "Mr. Masuda", "shige": "Old Shige", "tomoko": "Tomoko", "hamada": "Mr. Hamada", "ponta": "Ponta"}, PERS = {"c2r_ikeda": "Forty years selling cigarettes on this corner. Never saw the street this quiet.", "c2r_midori": "The canal smells better than it did. I can keep flowers out past dark again.", "c2r_isamu": "Catch came in fresh this morning. First time in weeks nobody took a cut.", "c2r_tamura": "I watch the depot fence all night. Lately I only watch the fence.", "c2r_yumi": "Customers are coming back. They still flinch when the door opens.", "c2r_kenzo": "I fed that boiler thirty years. You can hear when a fire\u2019s wrong.", "c2r_arisa": "Night shift\u2019s long. At least the men in suits stopped coming in at three.", "c2r_kazuki": "I ride every street in this ward. Some I don\u2019t ride after midnight.", "c2r_kobayashi": "Wash, dry, fold. Nobody\u2019s left a purple-stained shirt in a while.", "c2r_akio": "Played this corner since spring. People actually stop to listen now.", "c2r_sayaka": "I take the long way home. The short way goes past the Game Center.", "c2r_tsuneo": "Nets come up empty some nights. Not because of the fish.", "c2r_fuyuko": "Last ferry\u2019s at eleven. I count everyone who gets on, and everyone who doesn\u2019t.", "c2r_toshi": "I fix the cabinets. I don\u2019t ask what the high scores cost.", "c2r_rina": "I hand out flyers. I learned which doors not to hand them to.", "c2r_noguchi": "I delivered letters to every house here. Half the names are gone now.", "c2r_fujita": "Hems, buttons, torn sleeves. Lately a lot of torn sleeves.", "c2r_kubo": "Taught at the ward school thirty-one years. I still know which kids are out too late.", "c2r_chie": "I change the sheets at the hotel. Some rooms nobody sleeps in, and they still pay.", "c2r_masuda": "I drive nights. Fares tip better when they\u2019re scared.", "c2r_shige": "Built half the shutters on this wall. Lately they stay down.", "c2r_tomoko": "Night shift at the clinic. I patch up what this street does to people."};
  try { Object.keys(NEWR).forEach(function (k) { var id = 'c2r_' + k; if (typeof IMG === 'undefined' || typeof wUrl !== 'function') return; ['walk', 'idle', 'map', 'fig'].forEach(function (q) { IMG[id + '_' + q] = wUrl(id + '_' + q); });
    IMG[id + '_run'] = IMG[id + '_walk']; ['hurt', 'kn', 'lie', 'fig_hurt', 'fig_down'].forEach(function (q) { IMG[id + '_' + q] = IMG[id + '_fig']; });
    if (typeof SHC !== 'undefined') { SHC[id + '_walk'] = 8; SHC[id + '_idle'] = 4; } if (typeof SHR !== 'undefined') { SHR[id + '_idle'] = 4; if (SHR.c2_punk_walk != null) SHR[id + '_walk'] = SHR.c2_punk_walk; }
    if (typeof BW_IDS !== 'undefined') BW_IDS[id] = 1; if (typeof C2K !== 'undefined') C2K[id] = 1.15; if (typeof NM !== 'undefined') NM[id] = NEWR[k];
    if (typeof PT !== 'undefined') PT[id] = id + '_fig'; if (typeof PT_PAINT !== 'undefined') PT_PAINT[id] = id; if (typeof PT_HAS !== 'undefined') PT_HAS[id + '_neutral'] = 1;
    if (typeof PT_POSS !== 'undefined') PT_POSS[id] = 'portraits/' + id + '_possessed_hi.webp'; }); } catch (eN) { evr('err:newr:' + (eN && eN.message)); }
  RS.NEWR = NEWR;
  /* GGD-320c3: Ramen Kitsuneya gets its own cook (Mr. Hamada) - Old Man Tetsuo lives outdoors only; Ponta gets his own sheet (was the station attendant's). */
  function repoint(id, src, nm) { try { ['map', 'walk', 'idle', 'fig', 'run', 'hurt', 'kn', 'lie', 'fig_hurt', 'fig_down'].forEach(function (q) { if (IMG[src + '_' + q]) IMG[id + '_' + q] = IMG[src + '_' + q]; });
    if (typeof SHC !== 'undefined') { SHC[id + '_walk'] = 8; SHC[id + '_idle'] = 4; } if (typeof C2K !== 'undefined') C2K[id] = 1.15; if (typeof NM !== 'undefined') NM[id] = nm; if (typeof PT !== 'undefined') PT[id] = src + '_fig';
    if (typeof PT_PAINT !== 'undefined') PT_PAINT[id] = src; if (typeof PT_POSS !== 'undefined') PT_POSS[src] = 'portraits/' + src + '_possessed_hi.webp'; } catch (eP) { evr('err:repoint:' + id); } }
  repoint('j6_tetsuo', 'c2r_hamada', 'Mr. Hamada'); repoint('j6_ponta', 'c2r_ponta', 'Ponta (owner)');
  try { if (typeof PT_POSS !== 'undefined') PT_POSS.chiyo = PT_POSS.nq_chiyo = 'portraits/chiyo_possessed_hi.webp'; } catch (eC) {}
  /* GGD-320c3: one place per person. HOME = the one map each named person lives on; any other copy (a leftover story actor, an old shop customer list, the GGD-336 udon-corner man)
   * is hidden, and a second copy on the home map is hidden too. Cutscenes are left alone. */
  var HOME = { nq_clerk: 'hotel', nq_nao: 'mina', nq_mori: 'mina', nq_kaji: 'boat', npc_stall: 'laundry', nq_hase: 'mshop', nq_mech: 'motors', nq_udon: 'udon', nq_chiyo: 'waga', j6_tetsuo: 'ramen', j6_ponta: 'izak' };
  Object.keys(OUT).forEach(function (id) { OUT[id].forEach(function (p) { HOME[p.who] = 'town'; }); }); Object.keys(REG).forEach(function (id) { HOME[id] = 'reg'; });
  RS.HOME = HOME;
  function homeFix() { if (W.cut || W.dlg || W.dgFight) return; var k = (typeof c2Room === 'function' && c2Room()) || 'town', seen = {};
    (W.ints || []).forEach(function (s) { if (!alive(s) || !s.el || s.el.classList.contains('rostcrew')) return; var id = s.el.dataset.npc || s.el.dataset.who, h = HOME[id]; if (!h || h === 'reg') return;
      var own = (h === 'town' && RS.sp[id]) ? RS.sp[id] === s : !seen[id]; var off = h !== k || !own; if (!off) { seen[id] = 1; return; }
      if (!s.rostHid) { s.rostHid = 1; s.el.style.visibility = 'hidden'; s.el.style.pointerEvents = 'none'; evr('home:hide:' + id + '@' + k); } }); }
  RS.homeFix = homeFix;
  var EX = /^(hc2_|hhch|kb_|kboy|s_boy|j6_gamer|npc_attendant|attendant|genji|kurogane|tsukikage|sumire|nq_sada|tn_emi)/; /* GGD-320c3: Emi (Shonen Showdown) exempt */
  RS.exempt = function (who) { return EX.test(who || ''); };
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function inTown() { try { return c2Room() === 'town'; } catch (e) { return false; } }
  function E() { return c2S().e; }
  function alive(s) { return !!(s && s.el && s.el.parentNode && !s.gone); }
  function kill(s) { try { if (s && s.el) s.el.remove(); } catch (e) {} if (s) s.gone = 1; }
  function hgt(s) { return (typeof SPH === 'number' ? SPH : 96) * (s.k || 1); }
  function whoOf(s) { return s && s.el ? (s.el.dataset.npc || s.el.dataset.who || '') : ''; }
  function outFa(w) { return w === 'W' ? 0 : (w === 'E' ? PI : (w === 'S' ? -PI / 2 : PI / 2)); }
  function freed() { try { if (root.FFF_FC && typeof FFF_FC.cleared === 'function' && FFF_FC.cleared()) return true; } catch (e) {} return !!(root.FFF_FC_CLEAR || (root.FFF_NT && root.FFF_NT.free)); }
  function groundOf(id) { var g = null; Object.keys(GROUND).forEach(function (k) { if (GROUND[k].indexOf(id) >= 0) g = k; }); return g; }
  function captured(id) { try { var T = root.FFF_TURFMAP; if (!T) return false; if (T.isCaptured && T.isCaptured(id)) return true; var d = T.streets && T.streets[id], nt = d && d.nt;
      if (nt && root.FFF_QS) { var z = (FFF_QS.ZONES || []).filter(function (q) { return q.id === nt; })[0]; if (z && typeof z.won === 'function' && z.won()) return true; } } catch (e) {} return false; }
  function owner(id) { /* who controls street id right now ('@nails' = Nails' home strip) */
    if (id === '@nails') return c2TerrOwner('nails');
    if (id === 'ud') return c2TerrOwner('nails'); /* CH2-PLAYTEST-FIX #4: the bottom street in front of Kitsune Udon is Nails' home strip on every route (the shop already follows '@nails', GGD-336); Gōda's look / crew never stands there while Nails holds it */
    var g = groundOf(id); if (!g || freed()) return null;
    var go = c2TerrOwner(g); if (go !== g) return go; /* the whole ground changed hands (its seal broken / every street taken) */
    if (captured(id)) { var run = ((typeof c2TakeoverBoss === 'function' && c2TakeoverBoss(E().run_fac)) || BOSS[E().run_fac]) || null; return run && run !== g ? run : (run === g ? g : null); } /* GG-245 T3 (Issue #35): symmetric home-street rule on all 4 routes - a faction's own captured street stays held by that faction (g) until freed() */
    return g; }
  RS.owner = owner; RS.ownerIn = function (k) { return IN[k] ? owner(IN[k]) : null; };
  RS.streetOf = function (who) { var r = null; Object.keys(OUT).forEach(function (k) { OUT[k].forEach(function (p) { if (p.who === who) r = k; }); }); return r; };
  /* ---- the outdoor residents: always there, the same people, the same spots ---- */
  function foreignMap() { /* GGD-341: who -> the first non-resident live sprite showing that person (same order and test as the old per-resident scan: W.ints, W.c2cit, W.c2n), built once per tick */
    var M = {}; function chk(s) { if (!alive(s) || s.rost) return; var w = whoOf(s); if (!w || M[w] || s.el.classList.contains('foe')) return; M[w] = s; }
    (W.ints || []).forEach(chk); var C = W.c2cit || {}; Object.keys(C).forEach(function (k) { chk(C[k]); }); if (W.c2n) Object.keys(W.c2n).forEach(function (k) { chk(W.c2n[k]); }); return M; }
  function foreign(who) { return foreignMap()[who] || null; }
  RS.foreign = foreign;
  function spawnOut() { var FM = foreignMap();
    Object.keys(OUT).forEach(function (id) { OUT[id].forEach(function (p) { if (p.terr || p.own) return; var who = p.who, s = RS.sp[who];
      if (FM[who]) { if (alive(s)) kill(s); RS.sp[who] = null; return; } /* a story / quest beat already shows this person: never twice */
      if (alive(s)) return;
      s = c2Npc(who, p.x, p.y, outFa(p.wall)); if (!s) return; s.rost = id; s.rostWall = p.wall; s.zTop = p.top ? 9900 : 0; /* no prop over a resident (Erik, t2390u): the covered lanes' banners hang over every spot there */ s.el.dataset.npc = who; s.el.classList.add('rostnpc'); RS.sp[who] = s; if (W.c2n) W.c2n['rost_' + who] = s; evr('spawn:' + id + ':' + who); }); }); }
  RS.spawn = spawnOut;
  function specByBoss(b) { try { var reg = root.CH2_TAKEOVER_FACTIONS; if (!reg || !b) return null; var ks = Object.keys(reg); for (var i = 0; i < ks.length; i++) if (reg[ks[i]] && reg[ks[i]].boss === b) return reg[ks[i]]; } catch (e) {} return null; }
  function facKey(o, grp, fld) { if (!o) return o; var sp = specByBoss(o); return (sp && sp[grp] && sp[grp][fld]) || o; }
  function apply(s, o, wall, force) { if (!alive(s) || RS.exempt(whoOf(s))) return false; var lk = facKey(o, 'citizens', 'look'); if (!force && s.rostSet && s.rostO === lk) { try { if (s.el.classList.contains('c2tw')) { s.el.classList.toggle('c2dep', TR.depRun()); s.el.classList.toggle('c2neo', !!(TR.neoRun && TR.neoRun())); s.el.classList.toggle('c2bat', !!(TR.batRun && TR.batRun())); } } catch (eDp) {} return true; } /* GG-245 T2 final review: c2dep re-synced even when the look key is unchanged */
    s.rostSet = 1; s.rostO = lk; s.rostWall = wall || s.rostWall || 'N'; TR.look(s, lk, s.rostWall); evr('look:' + whoOf(s) + ':' + lk); return true; }
  RS.apply = apply;
  function redress(id, force) { /* THE re-dress hook (GGD-368 animates around it): every resident of street id (all streets when id is omitted) takes the current controller's look */
    var n = 0; Object.keys(OUT).forEach(function (k) { if (id && k !== id) return; var o = owner(k); OUT[k].forEach(function (p) { if (p.terr || p.own) return; var s = RS.sp[p.who]; if (alive(s) && apply(s, o, p.wall, force)) n++; }); });
    try { var I = root.FFF_NT && FFF_NT.IN; if (I && I.k && IN[I.k] && (!id || IN[I.k] === id)) { var oi = owner(IN[I.k]); if (alive(I.keeper)) { apply(I.keeper, oi, I.keeper.rostWall || 'S', force); n++; } (I.cust || []).forEach(function (s) { if (alive(s) && apply(s, oi, s.rostWall || 'N', force)) n++; }); } } catch (eI) {}
    try { if (force) Object.keys(TR.spriteOf ? { nails: 1, masa: 1, goda: 1, jin: 1 } : {}).forEach(function (sl) { var s = TR.spriteOf(sl); if (s) s.terrSet = 0; }); TR.sync(); } catch (e) {} return n; }
  RS.redress = redress;
  /* ---- talk: first talk = the point + the controller's crew called in; later = the possessed lines; freed = everyday lines ---- */
  var DAILY = ['Quiet night on this street. Keep it that way.', 'Evening. Mind the puddles by the drains.', 'Feels like the street can breathe again.'];
  var SHOUT = { nails: 'Nails! Somebody\u2019s asking questions!', masa: 'Riders! Stranger on the strip!', goda: 'G\u014dda\u2019s men! Somebody\u2019s poking around!', jin: 'House! We\u2019ve got a sharp one here!' };
  var WARN = { nails: ['You talk to people on this street, Nails hears about it.', 'Walk on. Don\u2019t make me remember your face.'],
    masa: ['This strip runs on Masa\u2019s clock. You\u2019re slowing it down.', 'Move. Next time I don\u2019t ask.'],
    goda: ['Everybody here is taken care of. By G\u014dda. Nobody needs your questions.', 'Go soak somewhere else, kid.'],
    jin: ['Every word on this street is a bet with the house, and you just lost one.', 'Walk away while you\u2019re still even.'] };
  var cnt = {}, seenN = {};
  function lines(who, o) { var lk = facKey(o, 'citizens', 'lines');
    if (REG[who]) { var dsc = REG[who].replace(/^./, function (c) { return c.toUpperCase(); }); return [['', '<p class="dim">' + dsc + ' ' + (lk ? REGL[lk] || REGL.nails : 'nods at you and goes back to their order. “Quiet night. That’s all I want.”') + '</p>']]; }
    if (!lk && PERS[who] && !cnt[who + ':free']) { cnt[who + ':free'] = 1; return [[who, PERS[who]]]; }
    var set = lk ? ((TR.L && TR.L[lk]) || DAILY) : DAILY, k = who + ':' + lk, i = cnt[k] | 0; cnt[k] = i + 1; var out = [];
    if (lk && !seenN[k] && TR.NARR && TR.NARR[lk]) { seenN[k] = 1; out.push(['', '<p class="dim">' + (TR.narr ? TR.narr(lk) : TR.NARR[lk]) + '</p>']); }
    var pid = who; try { pid = ptPaintId(who); } catch (e) {} var pz = o && typeof PT_POSS !== 'undefined' && PT_POSS[pid]; try { if (pz) ptPreload(PT_POSS[pid]); } catch (eP) {}
    out.push(pz ? [who, set[i % set.length], { mood: 'possessed' }] : [who, set[i % set.length]]); return out; }
  RS.lines = lines;
  function ptMap() { var e = E(); if (!e.rost || typeof e.rost !== 'object') e.rost = { pt: {} }; if (!e.rost.pt) e.rost.pt = {}; return e.rost.pt; }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused); }
  function grid(x, y) { try { var D = INT.c2_town, G = D.G, c = D.cell || 30; if (!G || !G.g) return true; return !G.g[Math.floor(y / c) * G.gw + Math.floor(x / c)]; } catch (e) { return true; } }
  function kids(s) { if (!s.el.querySelector('.nteye')) { var a = document.createElement('i'); a.className = 'nteye rostk'; s.el.appendChild(a); } if (!s.el.querySelector('.ntarm')) { var b = document.createElement('i'); b.className = 'ntarm rostk'; s.el.appendChild(b); } }
  function aim(s, on2) { kids(s); s.el.classList.toggle('rpt', !!on2); s.el.classList.toggle('reye', !!on2); var a = s.el.querySelector('.ntarm'), e = s.el.querySelector('.nteye'); if (e) e.style.top = '14.5%';
    if (a && on2 && W.ryo) { var ang = Math.atan2(W.ryo.y - hgt(W.ryo) * 0.5 - (s.y - hgt(s) * 0.62), W.ryo.x - s.x); a.style.top = '31%'; a.style.transform = 'rotate(' + (ang * 180 / PI).toFixed(1) + 'deg)'; } }
  function say(s, t, ms) { var b = document.createElement('div'); b.className = 'ntsay'; b.textContent = t; b.style.left = s.x + 'px'; b.style.top = (s.y - hgt(s) - 6) + 'px';
    var host = (W.ryo && W.ryo.el && W.ryo.el.parentNode) || document.getElementById('world'); if (host) host.appendChild(b);
    try { var vw = (W.vw || 390) / (W.S || 1), x0 = W.cam ? W.cam.x : 0, hw = b.offsetWidth / 2 + 8; b.style.left = Math.max(x0 + hw, Math.min(x0 + vw - hw, s.x)) + 'px'; } catch (eC) {}
    setTimeout(function () { b.remove(); }, ms || 1800); return b; }
  function face(s, x, y) { try { waddle(s, 0, Math.atan2(y - s.y, x - s.x)); place(s, 0); } catch (e) {} }
  function callIn(s, o, who) { var r = W.ryo; W.cut = true; W.path = []; if (r) r.v = 0; try { stickEnd(); } catch (e) {}
    s.rostBusy = 1; var addC = !s.el.classList.contains('rostnpc'); if (addC) s.el.classList.add('rostnpc'); var sq0 = s.sq; s.sq = ''; face(s, r.x, r.y); try { c2Face(r, s.x, s.y); if (W.aoi) c2Face(W.aoi, s.x, s.y); } catch (e) {}
    var sk = facKey(o, 'ambient', 'shout'), wk = facKey(o, 'ambient', 'warn'), sp = specByBoss(o), crewId = (sp && sp.crewSprite) || CREW[o];
    aim(s, 1); say(s, SHOUT[sk], 2000); try { AU.play('alert', { gain: 0.5 }); } catch (e) {} evr('point:' + who + ':' + o);
    var sx = null, sy = null; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (sx != null) return; var dd = (d[0] && (s.x - r.x) * d[0] > 0) ? -1 : 1; var x = r.x + d[0] * 250 * dd, y = r.y + d[1] * 250; if (grid(x, y) && grid((x + r.x) / 2, (y + r.y) / 2)) { sx = x; sy = y; } });
    if (sx == null) { sx = r.x + 200; sy = r.y; }
    function done() { try { if (alive(P)) { var px = P.x, py = P.y; c2Walk(P, sx, sy, 210, function () { kill(P); }); } } catch (e) { kill(P); } aim(s, 0); s.rostBusy = 0; if (addC) s.el.classList.remove('rostnpc'); s.sq = sq0; s.terrSet = 0; s.rostSet = 0;
      try { if (s.rost) apply(s, owner(s.rost), s.rostWall, true); else TR.sync(); } catch (e) {} W.cut = false; evr('call:done:' + o); }
    var P = null;
    setTimeout(function () { try { P = c2Npc(crewId, sx, sy, Math.atan2(r.y - sy, r.x - sx)); P.el.dataset.npc = crewId; P.el.classList.add('ntpunk', 'rostcrew'); RS.crew = P; evr('crew:' + crewId);
        var tx = r.x + (sx > r.x ? 70 : sx < r.x ? -70 : 0), ty = r.y + (sy > r.y ? 60 : sy < r.y ? -60 : 0);
        c2Walk(P, tx, ty, 230, function () { try { face(P, r.x, r.y); c2Face(r, P.x, P.y); } catch (e) {} var L = WARN[wk]; scene(null, [[crewId, L[0]], ['ryo', '\u2026'], [crewId, L[1]]], done); }); }
      catch (eS) { evr('err:crew:' + (eS && eS.message)); done(); } }, 1100); }
  function firstTalk(s, o, who) { if (!o || !CREW[o] || !inTown() || !alive(s) || !W.ryo) return false; var M = ptMap(), k = who + ':' + o; if (M[k]) return false; M[k] = 1; try { save(); } catch (e) {}
    evr('first:' + who + ':' + o); callIn(s, o, who); return true; }
  RS.firstTalk = firstTalk;
  function talkables() { var L = [];
    if (inTown()) { Object.keys(OUT).forEach(function (id) { OUT[id].forEach(function (p) { var s = RS.sp[p.who]; if (alive(s) && !s.rostBusy && !s.rostHid) L.push({ s: s, who: p.who, st: id }); }); }); }
    else { try { var I = root.FFF_NT && FFF_NT.IN, k = c2Room(); if (I && I.k === k && IN[k]) (I.cust || []).forEach(function (s) { if (alive(s) && !s.ntBusy && !RS.exempt(whoOf(s))) L.push({ s: s, who: whoOf(s), st: IN[k], inside: 1 }); }); } catch (e) {} }
    return L; }
  function talk(q) { var s = q.s; if (!alive(s) || busy()) return; var o = owner(q.st), who = q.who; evr('talk:' + who + ':' + o);
    try { c2Face(W.ryo, s.x, s.y); if (W.aoi) c2Face(W.aoi, s.x, s.y); } catch (e) {}
    if (o && !q.inside && firstTalk(s, o, who)) return;
    scene(null, lines(who, o)); }
  RS.talk = function (who) { var q = talkables().filter(function (x) { return x.who === who; })[0]; if (q) talk(q); return !!q; };
  RS.talkables = talkables;
  var tg0 = c2Tags;
  c2Tags = function (rid, D) { var out = tg0.apply(this, arguments); try { if (!out || !on() || !W.ryo) return out;
      talkables().forEach(function (q) { var s = q.s; if (Math.hypot(W.ryo.x - s.x, W.ryo.y - s.y) > 150) return;
        out.push({ key: 'c2_rost:' + q.who, lab: 'Talk', x: s.x, y: s.y - hgt(s) - 8, below: false, ax: s.x, ay: s.y + 40, R: 90, fn: function () { talk(q); } }); }); } catch (eT) { evr('err:tags:' + (eT && eT.message)); }
    return out; };
  if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var h = sg0.apply(this, arguments); try { if (on() && W.ryo) { var t = talkables().filter(function (q) { return Math.hypot(W.ryo.x - q.s.x, W.ryo.y - q.s.y) <= 150 && !q.s.rostBusy; }).map(function (q) { return q.who; }).join(','); h += ':rost' + t; } } catch (e) {} return h; }; }
  /* ---- frame: keep them there, keep them dressed, animate the stance ---- */
  if (!document.getElementById('rostcss')) { var st = document.createElement('style'); st.id = 'rostcss'; st.textContent = '.rostnpc.rpt .ntarm{display:block}.rostnpc.reye .nteye{display:block}'; document.head.appendChild(st); }
  /* GGD-354 (Erik, Dec 16): every Ch2 citizen the roster does not spawn itself (story, shop-interior, hotel / bathhouse / laundry / lobby / karaoke / izakaya patron, depot clerk, alley queue folk, Kame-jii, Tokuzo-san, Mr. Gekko)
   * carries the glow + the look of the boss who controls the street they live on, exactly like the residents: XT = who -> street id ('@nails' = Nails' home strip), re-dressed every 0.4 s so a new controller shows at once and
   * freed (null) goes plain. Nobody is added or swapped; the sprite is dressed where it already stands. Exempt (RS.exempt): Showdown players, Genji, the attendant, Dr. Tsukikage, Sada. */
  var XT = { nq_mori: 'mi', nq_nao: 'mi', nq_haru: 'mi', dk_toku: 'mi', n13gk: '@nails', fc_kame: '@nails', nq_clerk: 'hr', nq_tome: 'bt', gs_hirata: 'bt', gs_ueda: 'wc', gs_saito: 'wc', gs_naka: 'wc', npc_stall: 'ww', nq_kaji: 'ap', nq_depclk: 'ap', ns_hire_hiro: 'ap',
    j6_sayo: 'st', j6_prize: 'ne', izp_old: 'ne', izp_dock: 'ne', izp_sal: 'ne', izp_gray: 'ne', izp_fish: 'ne', izp_net: 'ne', izp_hat: 'ne', npc_fence: 'st', npc_fence2: 'st', npc_fence3: 'st' };
  var XW = { dk_toku: 'E', izp_old: 'S', izp_dock: 'S', izp_sal: 'S', izp_gray: 'S', izp_fish: 'S', izp_net: 'S', izp_hat: 'S', npc_fence: 'S', npc_fence2: 'S', npc_fence3: 'S' };
  RS.XT = XT;
  RS.xtStreet = function (s) { var w = whoOf(s); return s && s.el && s.el.classList.contains('jsq') ? 'st' : (XT[w] || null); };
  function dressOne(s, st) { if (!alive(s) || s.rostHid || s.rost || s.c2terr) return false; var who = whoOf(s); st = st || RS.xtStreet(s); if (!st || RS.exempt(who)) return false;
    return apply(s, owner(st), XW[who] || (s.el.classList.contains('jsq') ? 'S' : 'N'), false); }
  RS.dressOne = dressOne;
  function xtDress() { var seen = [];
    function one(s) { if (!s || seen.indexOf(s) >= 0) return; seen.push(s); if (!alive(s) || !s.el.classList || s.el.classList.contains('foe') || s.el.classList.contains('rostcrew') || s.el.classList.contains('ntpunk')) return; dressOne(s); }
    (W.ints || []).forEach(one); Object.keys(W.c2cit || {}).forEach(function (k) { one(W.c2cit[k]); }); Object.keys(W.c2n || {}).forEach(function (k) { one(W.c2n[k]); }); }
  RS.xtDress = xtDress;
  /* the ambient flavour talkers (the Izakaya Tanuki patrons) speak their boss's compulsion lines + bark while that boss holds the street; quest people keep their scripted lines (they get the possessed bust below) */
  RS.XF = { izp_old: 1, izp_dock: 1, izp_sal: 1, izp_gray: 1, izp_fish: 1, izp_net: 1, izp_hat: 1 };
  RS.xtLines = function (who) { var st = XT[who], o = st && RS.XF[who] ? owner(st) : null; return o ? lines(who, o) : null; };
  var xbk = {}; RS.xtBark = function (who) { var st = XT[who], o = st && RS.XF[who] ? owner(st) : null, set = o && TR.L && TR.L[o]; if (!set || !set.length) return null; xbk[who] = (xbk[who] | 0) + 1; return set[xbk[who] % set.length]; };
  /* the possessed bust on every talk of a dressed citizen who has one (no flow is touched: only the portrait mood of the line is set) */
  if (typeof scene === 'function') { var sc0 = scene; scene = function (id, pre) { try { if (on() && Array.isArray(pre)) { var a = [].slice.call(arguments);
        a[1] = pre.map(function (l) { if (Array.isArray(l) && l.length >= 2 && l.length <= 3 && typeof l[0] === 'string' && typeof l[1] === 'string' && XT[l[0]] && !(l[2] && l[2].mood)) { var o = owner(XT[l[0]]), pid = ''; try { pid = ptPaintId(l[0]); } catch (eP) {} if (o && typeof PT_POSS !== 'undefined' && PT_POSS[pid]) { try { ptPreload(PT_POSS[pid]); } catch (eQ) {} return [l[0], l[1], Object.assign({}, l[2] || {}, { mood: 'possessed' })]; } } return l; });
        return sc0.apply(this, a); } } catch (eS) {} return sc0.apply(this, arguments); }; }
  var acc = 0, jt = 0, last = null;
  var fr0 = c2Frame;
  c2Frame = function (dt) { var rv = fr0.apply(this, arguments); try { if (!on()) return rv; dt = dt || 0.016; acc += dt; jt += dt; var rm = null; try { rm = c2Room(); } catch (e) {}
      if (rm !== last) { last = rm; acc = 1; }
      if (acc >= 0.4) { acc = 0; if (rm === 'town') { spawnOut(); redress(); } else if (IN[rm]) redress(IN[rm]); xtDress(); homeFix(); }
      if (jt >= 0.06 && W.ryo) { jt = 0; var t = performance.now() / 1000; Object.keys(RS.sp).forEach(function (k) { var s = RS.sp[k]; if (alive(s) && !s.rostBusy) TR.stance(s, W.ryo, t); }); } }
    catch (eF) { if (!RS.ferr) { RS.ferr = String(eF && eF.message); evr('err:frame:' + RS.ferr); } } return rv; };
  evr('ready');
  } catch (eA) { try { ev('world:rost:err:init:' + (eA && eA.message)); } catch (e2) {} }
})();
/* ROSTER_END */
/* B3_BEGIN */
/* Erik t1942u (Ch2 playtest batch 3): the territory townsfolk sit where their lines make sense.
 *   - the NEWS kiosk outside Kitsune-no-Yu becomes a steaming FOOD stall (a code-painted stall + CSS steam over the old kiosk's footprint; Stallkeep Hana tends it)
 *   - the striped STREET stall moves out of the lane by Kame-jii / KISSA to the north Ch\u016b\u014d Sh\u014dtengai arch (right wall); Mina tends it
 * Data edits only (props place + pblock), idempotent, applied before every c2Pop builds the town props. */
(function () {
  try {
  if (typeof c2Pop !== 'function' || typeof c2Room !== 'function') { try { ev('world:b3:skip'); } catch (e0) {} return; }
  var KIOSK = [440, 1180], S_OLD = [2490, 2540], S_NEW = [2630, 2200], FS = { wrap: null, on: 0 };
  function stage() {
    try {
      var P = C2W && C2W.props && C2W.props.place, changed = 0; if (!P) return;
      P.forEach(function (q) {
        if (q[0] === 'kiosk' && q[1] === KIOSK[0] && q[2] === KIOSK[1]) { q[1] = -4000; q[2] = -4000; changed = 1; FS.on = 1; }
        else if (q[0] === 'stall' && q[1] === S_OLD[0] && q[2] === S_OLD[1]) { q[1] = S_NEW[0]; q[2] = S_NEW[1]; changed = 1; }
      });
      (C2W.pblocks || []).forEach(function (b) { if (b[0] === 2430 && b[1] === 2504 && b[2] === 2550 && b[3] === 2544) { b[0] = S_NEW[0] - 60; b[1] = S_NEW[1] - 36; b[2] = S_NEW[0] + 60; b[3] = S_NEW[1] + 4; changed = 1; } });
      if (changed) { try { delete INT.c2_town.G; } catch (eG) {} }
    } catch (eS) {}
  }
  stage();
  function css() { if (document.getElementById('c2foodcss')) return; var st = document.createElement('style'); st.id = 'c2foodcss';
    st.textContent = '.c2food{position:absolute;width:180px;height:190px;pointer-events:none}.c2food canvas{display:block;width:180px;height:190px}' +
      '.c2fs{position:absolute;width:15px;height:22px;margin-left:-7px;border-radius:50%;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(255,255,255,.8),rgba(255,248,236,.32) 55%,rgba(255,255,255,0) 74%);filter:blur(1.5px);opacity:0;animation:c2fs 2.7s ease-out infinite}' +
      '@keyframes c2fs{0%{transform:translate(0,0) scale(.55);opacity:0}20%{opacity:.85}60%{opacity:.5}100%{transform:translate(var(--sx,6px),-64px) scale(1.5,1.9);opacity:0}}';
    document.head.appendChild(st); }
  function paint() {
    var K = 2, c = document.createElement('canvas'); c.width = 180 * K; c.height = 190 * K; var g = c.getContext('2d'); g.scale(K, K); g.lineJoin = 'round'; g.lineCap = 'round';
    var INK = '#2a211c';
    function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function box(x, y, w, h, f, r, lw) { rr(x, y, w, h, r == null ? 3 : r); g.fillStyle = f; g.fill(); g.lineWidth = lw || 3; g.strokeStyle = INK; g.stroke(); }
    function bowl(x, y, w, soup) { g.beginPath(); g.moveTo(x - w, y - 4); g.quadraticCurveTo(x - w, y + 9, x, y + 9); g.quadraticCurveTo(x + w, y + 9, x + w, y - 4); g.closePath(); g.fillStyle = '#f4f0e6'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      g.strokeStyle = '#3b6fb0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - w + 1.5, y + 1); g.quadraticCurveTo(x, y + 6, x + w - 1.5, y + 1); g.stroke();
      g.beginPath(); g.ellipse(x, y - 4, w, 3.2, 0, 0, 7); g.fillStyle = soup; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
    /* ground shadow */
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(90, 184, 82, 6, 0, 0, 7); g.fill();
    /* sign board on two posts */
    box(52, 40, 6, 34, '#3b2a22', 2, 2); box(122, 40, 6, 34, '#3b2a22', 2, 2);
    box(34, 2, 112, 42, '#2a1810', 5, 3); g.strokeStyle = '#a8742f'; g.lineWidth = 1.6; rr(39, 7, 102, 32, 3); g.stroke();
    g.save(); g.font = "900 27px system-ui,-apple-system,'Segoe UI',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,170,60,.95)'; g.shadowBlur = 9; g.fillStyle = '#ffd36b'; g.fillText('FOOD', 90, 24); g.restore();
    /* counter body + warm window */
    box(12, 92, 156, 92, '#5a3822', 5, 3);
    var wg = g.createLinearGradient(0, 100, 0, 146); wg.addColorStop(0, '#ffe7ad'); wg.addColorStop(1, '#f0a24b'); rr(22, 100, 136, 44, 4); g.fillStyle = wg; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#8a5a2c'; g.fillRect(24, 124, 132, 3); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(24, 124, 132, 3);
    /* oden pot (steel, brown broth, daikon / egg / fishcake) */
    box(32, 112, 62, 32, '#9aa3ad', 9, 2.5); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(38, 118, 5, 22);
    g.beginPath(); g.ellipse(63, 113, 29, 6.5, 0, 0, 7); g.fillStyle = '#b5732f'; g.fill(); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke();
    [[50, 113, 6, 3.6, '#f4e9c8'], [64, 112, 4.5, 3.4, '#d9b27a'], [76, 114, 6.5, 3.6, '#e8d3b0'], [58, 115, 4, 2.6, '#f4e9c8']].forEach(function (a) { g.beginPath(); g.ellipse(a[0], a[1], a[2], a[3], 0, 0, 7); g.fillStyle = a[4]; g.fill(); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke(); });
    g.fillStyle = '#6a737d'; g.beginPath(); g.arc(31, 124, 3.4, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(95, 124, 3.4, 0, 7); g.fill(); g.stroke();
    /* stack of bowls + a tray of skewers behind the counter */
    [[116, 140, 14], [117, 133, 12], [118, 126, 10]].forEach(function (b) { rr(b[0] - b[2], b[1] - 5, b[2] * 2, 7, 3); g.fillStyle = '#f4f0e6'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#3b6fb0'; g.fillRect(b[0] - b[2] + 3, b[1] - 1, b[2] * 2 - 6, 1.6); });
    box(136, 132, 20, 8, '#c98a3c', 2, 2);
    [140, 146, 152].forEach(function (x, i) { g.strokeStyle = '#8a5a2c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, 134); g.lineTo(x + 1, 112 + i * 2); g.stroke(); [0, 7, 14].forEach(function (d) { g.beginPath(); g.arc(x + 0.4, 118 + i * 2 + d, 3.3, 0, 7); g.fillStyle = i === 1 ? '#e8a14a' : '#f2d9a0'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); }); });
    /* counter ledge with two filled bowls */
    box(8, 140, 164, 12, '#8e5c2d', 3, 3); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(12, 142, 156, 2);
    bowl(40, 138, 11, '#b5732f'); bowl(72, 138, 11, '#d9a95f'); bowl(150, 138, 10, '#b5732f');
    /* front panel with a cream plate */
    box(12, 152, 156, 32, '#6b4226', 4, 3); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1.4; for (var px = 32; px < 168; px += 20) { g.beginPath(); g.moveTo(px, 155); g.lineTo(px, 182); g.stroke(); }
    box(46, 157, 88, 22, '#f4ecd6', 3, 2.5); g.font = "800 12px system-ui,-apple-system,'Segoe UI',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8a3a1f'; g.fillText('HOT SNACKS', 90, 168.5);
    /* red-and-cream awning over the window */
    for (var i = 0; i < 8; i++) { var xt = 18 + i * 18, xb = 6 + i * 21.75; g.beginPath(); g.moveTo(xt, 60); g.lineTo(xt + 18, 60); g.lineTo(xb + 21.75, 94); g.quadraticCurveTo(xb + 10.9, 104, xb, 94); g.closePath(); g.fillStyle = i % 2 ? '#f3e8cd' : '#c8402f'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
    g.lineWidth = 3; g.beginPath(); g.moveTo(18, 60); g.lineTo(162, 60); g.stroke();
    /* two little red lanterns under the awning corners */
    [[9, 112], [171, 112]].forEach(function (p) { g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p[0], 96); g.lineTo(p[0], 102); g.stroke(); g.beginPath(); g.ellipse(p[0], p[1], 6.5, 8.5, 0, 0, 7); var lg = g.createRadialGradient(p[0], p[1], 1, p[0], p[1], 9); lg.addColorStop(0, '#ffd69a'); lg.addColorStop(1, '#d2382c'); g.fillStyle = lg; g.fill(); g.lineWidth = 2; g.stroke(); });
    return c;
  }
  function build() {
    css(); var w = document.createElement('div'); w.className = 'c2food'; w.id = 'c2food'; w.appendChild(paint());
    [[56, 106, 0, '-5px'], [70, 104, -.9, '4px'], [40, 128, -1.7, '-3px'], [72, 128, -.4, '5px'], [118, 120, -1.3, '3px']].forEach(function (a) { var i = document.createElement('i'); i.className = 'c2fs'; i.style.cssText = 'left:' + a[0] + 'px;top:' + a[1] + 'px;animation-delay:' + a[2] + 's;--sx:' + a[3]; w.appendChild(i); });
    w.style.cssText = 'left:' + (KIOSK[0] - 90) + 'px;top:' + (KIOSK[1] - 184) + 'px;z-index:' + (100 + KIOSK[1]); return w; }
  function mount() {
    if (!FS.on || c2Room() !== 'town' || (typeof chN === 'function' && chN() !== 2) || typeof layer === 'undefined' || !layer) return;
    if (!FS.wrap) FS.wrap = build();
    if (FS.wrap.parentNode !== layer) { layer.appendChild(FS.wrap); try { W.ints.push({ el: FS.wrap }); } catch (eI) {} try { ev('world:b3:foodstall'); } catch (eE) {} }
  }
  root.FFF_B3 = { stage: stage, mount: mount, food: FS };
  var pop0 = c2Pop; c2Pop = function () { stage(); var r = pop0.apply(this, arguments); try { mount(); } catch (eM) { try { ev('world:b3:err:' + (eM && eM.message)); } catch (e2) {} } return r; };
  } catch (eAll) { try { root.__B3_ERR = (eAll && eAll.stack) || String(eAll); ev('world:b3:err:init:' + (eAll && eAll.message)); } catch (e3) {} }
})();
/* B3_END */

/* V6590_BEGIN (Erik v6.5.90 playtest, t1923u-t1925u): the Chapter Two rule for talk bubbles. A person who wears a '!' / '?' quest marker shows NO '...' chat bubble; with no open quest
 * marker the '...' bubble shows (every Ch2 Talk tag; the sprite's own marker is the signal, so every quest giver, story marker and territory person follows it).
 * Kame-jii (the old noodle man) gets his own Talk bubble outside Hunting Ban Step 0 and answers in the voice of the desire he is under (Nails: watching, counting, the wall). */
(function () {
  try {
  if (typeof c2S !== 'function' || typeof c2Tags !== 'function' || typeof c2Frame !== 'function' || typeof c2TagsX !== 'function' || typeof scene !== 'function') { try { ev('world:v6590:skip'); } catch (e0) {} return; }
  function on() { try { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); } catch (e) { return false; } }
  function inTown() { try { return c2Room() === 'town'; } catch (e) { return false; } }
  function alive(s) { return !!(s && s.el && s.el.parentNode); }
  function markOf(s) { var m = s.el.querySelector('.qmark'); if (!m) return ''; var t = (m.textContent || '').replace(/\s+/g, ''); return t === '!' || t === '?' ? t : ''; }
  (function css() { if (document.getElementById('v6590css')) return; var st = document.createElement('style'); st.id = 'v6590css';
    st.textContent = '#wtags .wtag.talk.qmhide span.tb{opacity:0}'; document.head.appendChild(st); })();
  function sprites() { var out = [], seen = []; function add(s) { if (alive(s) && s.x != null && seen.indexOf(s) < 0) { seen.push(s); out.push(s); } }
    [W.c2cit, W.c2n].forEach(function (o) { if (o) Object.keys(o).forEach(function (k) { add(o[k]); }); });
    try { var K = root.FFF_FC; if (K && K.cur) add(K.cur()); } catch (e) {}
    (W.ints || []).forEach(add); return out; }
  var V = root.FFF_V6590 = { v: 1, hidden: 0 };
  function sync() { if (!on() || !W.tagL) return; var sp = sprites().filter(markOf), n = 0;
    W.tagL.forEach(function (t) { if (!t || !t.el || t.lab !== 'Talk' || t.qm) return; var hit = false;
      for (var i = 0; i < sp.length; i++) { var s = sp[i]; if (Math.abs(t.x - s.x) < 40 && t.y <= s.y && s.y - t.y < 230) { hit = true; break; } }
      if (hit) n++; if (t.el.classList.contains('qmhide') !== hit) t.el.classList.toggle('qmhide', hit); }); V.hidden = n; }
  V.sync = sync;
  if (typeof tagsBuild === 'function') { var tb0 = tagsBuild; tagsBuild = function () { var r = tb0.apply(this, arguments); try { sync(); } catch (e) {} return r; }; }
  var acc = 0, fr0 = c2Frame;
  c2Frame = function (dt) { var r = fr0.apply(this, arguments); try { kRoomTick(); acc += dt || 0.016; if (acc >= 0.35) { acc = 0; sync(); } } catch (e) {} return r; };

  /* ---- Kame-jii: a Talk bubble whenever he has no open quest ---- */
  var KP = ['Don\u2019t stand behind me. Somebody is counting my bowls.', 'I see you\u2026 I\u2019m watching\u2026 every bowl, every coin, every face on this street.', 'The bricks listen. The bricks tell him everything. Nails keeps the street.', 'The lantern\u2019s out. Better dark. The dark can\u2019t see me watching.'];
  var KC = ['The lantern\u2019s lit again\u2026 funny. I don\u2019t remember putting it out.', 'My head feels like a rinsed bowl. Sit, eat. The broth is hot.', 'Someone was watching this street. Not me. Not anymore.'];
  var kn = 0, kseen = 0, kRoom = '';
  /* GGD-316b (Erik t2035u/t2036u): Kame-jii is back on the Kissa wall with his old muttered talk; the per-visit eerie beat moved to Tokuzo-san on the Minato-so boardwalk (FFF_DKT below) */
  V.kBeat = 0;
  function kRoomTick() { try { var k = c2Room() || ''; if (k !== kRoom) { if (kRoom && kRoom !== 'town' && k === 'town') { V.kBeat = 0; try { ev('world:v6590:kame:beat:reset'); } catch (eR) {} } kRoom = k; } } catch (e) {} }
  V.kRoomTick = kRoomTick;
  function kameTalk() { var K = root.FFF_FC, s = K && K.cur && K.cur(); if (!s || W.dlg || W.busy || W.cut || W.dgFight || W.fcBusy) return; var cl = K.cleared && K.cleared();
    try { if (W.ryo && typeof c2Face === 'function') { c2Face(W.ryo, s.x, s.y); if (W.aoi) c2Face(W.aoi, s.x, s.y); } } catch (eF) {}
    var set = cl ? KC : KP, out = [];
    if (!cl && !kseen) { kseen = 1; out.push(['', '<p class="dim">The old man doesn\u2019t turn from the wall. Purple comes off him like heat off a road.</p>']); }
    out.push([cl ? 'fc_kame' : 'fc_kameP', set[kn++ % set.length]]); try { ev('world:v6590:kame:' + (cl ? 'ok' : 'turned')); } catch (e) {} scene(null, out); }
  V.kameTalk = kameTalk;
  var tx0 = c2TagsX;
  c2TagsX = function (out) { var r = tx0.apply(this, arguments); try { if (on() && inTown()) { var K = root.FFF_FC, s = K && K.cur && K.cur();
        if (s && !(K.talkable && K.talkable())) out.push({ key: 'c2_town:kame:talk', lab: 'Talk', x: s.x, y: s.y - SPH * 1.15 - 8, below: false, ax: s.x, ay: s.y + 40, R: 110, fn: function () { kameTalk(); } }); } } catch (e) {} return r; };
  if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var r = sg0.apply(this, arguments); try { if (on() && inTown()) { var K = root.FFF_FC; r += ':kt' + (K && K.cur && K.cur() ? 1 : 0) + (K && K.talkable && K.talkable() ? 1 : 0) + (K && K.cleared && K.cleared() ? 1 : 0); } } catch (e) {} return r; }; }
  try { ev('world:v6590:ready'); } catch (e1) {}
  } catch (eAll) { try { root.__V6590_ERR = (eAll && eAll.stack) || String(eAll); ev('world:v6590:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
/* V6590_END */
/* DKT_BEGIN (GGD-316b, Erik t2034u-t2036u): Tokuzo-san, the old Minato-so pier night watchman. A brand-new townsperson (not Kame-jii, who stays the Hunting Ban noodle man
 * on the Kissa wall). He stands on the quiet wooden boardwalk east of Minato-so (4852, 3392), back to the warehouse shutters, only once Ryo has TAKEN Minato-so Alley
 * (FFF_TURFMAP 'mi') and only while the town is still under a boss (Nails' compulsion: watching, the wall); gone once the town is freed. Talk-only (no walk-by trigger).
 * First Talk on each street visit = the eerie beat (breath on cold glass -> mutter -> spin -> finger on Ryo -> 'I see you...' / 'I'm watching...' -> back to the shutters);
 * later Talks in the same visit = his muttered lines; going into any shop / room and back out resets the beat.
 * Sprite: code-painted on the Ch2 cast2.js rig (look TKZ: navy watch cap, mustard oilskin, rubber boots; idle + a real pointing sheet), embedded below.
 * Portrait: portraits/dk_toku_neutral.webp + 720x960 portraits/dk_toku_possessed_hi.webp (PT_POSS). */
(function () {
  try {
  if (typeof c2S !== 'function' || typeof c2Npc !== 'function' || typeof c2TagsX !== 'function' || typeof c2Frame !== 'function' || typeof scene !== 'function') { try { ev('world:dkt:skip'); } catch (e0) {} return; }
  var ID = 'dk_toku', X = 4830, Y = 3398, /* Erik t2051u/t2052u: tucked against the dark east wall right of the shutters; final pass: 96 px clear of Isamu's post (4878, 3315) on the boardwalk's south edge (the outdoor 90 px spacing rule) */ UP = -Math.PI / 2, DOWN = Math.PI / 2, RIGHT = 0, LEFT = Math.PI, PZ = { mood: 'possessed' };
  var ART = { idle: 'data:image/webp;base64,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', point: 'data:image/webp;base64,UklGRjwjAQBXRUJQVlA4WAoAAAAwAAAAPwMAPwQASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIHkAAAAH/JyRI8P94a0Sk7kkM2rYR5PCHve1ezyAiJoAiqjx+8RzRo9fRSx4f2pfgWn9oiWi7R22V13jA/l+1Ev//to1it2J3Jw52x5Q1drdjd73tsWPKrjGxY+zu7rG7RUxERBAUOPs6Kvus9VrrPNeSfb0vI/pPwW0kSZLE2HNmj4StbVZmhNcH5Na2rdrNq0KqTZFSdcXMzMwtKTXb9925zSei/xLcRnIkiTW7e940zExlxHzA+Ob/Kv+V/8p/3/z3zX/lv2/+++a/8l8I3/wXSw0ythk7e8W2/ZuWzhi9eFGteIrpRQxpc3tXKJY9lZEwnRJq3nb+0ev+IWbQoyuHr/lNLYxe843PTRfr/XRP1fQiwF118f3onYgKMW8NxF6LHA02vzJdroe/pkCtSN/1zhDZVoBvx/SK6YVbofarre6qFn/pqdZZMMvSa/Mbk3U9Xd40CV6dnXdTvnW8vPb3ImHrf4M4WuE/twZeq03OFTYErZ9N/pVS83uR4QF3LXai1ZGg59nB6kogv+b3ojdBjmhfKH8hkBGs7OHcghJqfi9K8nudWDUi8mGV5zlBz+96KqcXWH8T9KI9VvUimHJ0ueEMtRiJHpmfFv+TvXJ6YX3MNx38HA2QyueyFqzbzR5AzTNpVl319EK6i3T+SpFjZB6gx+cXiXr+F041nbWgEZxG23uRMogox1M4/c/8AsEneSmY7phUa5q292IVWS86oZQgxEGV416USptkOb6Nq5xeMGeyZhSVxyi1NE2yG6sXSItMutVc03sxirAX5UDaR5jjUJATKeEOOgfV0wuke4RmgRzhcBD2/B5G1UyT8INCz3uR3iTM8TJGjUyLpYhhtRakOabR8l6UsYiR4iwN5IgaqdwQ9SNVSMt70Zw0x9QQDSPlo5wcS3/19KIUxhFcUkUgSrdw/zsiD3dNNNTTC2MHilJoFozFqN7tJdUuWceSMA8G3xDZ8ilFTe9F7MtEJgKdG/pA5OQXOWL8w093VZpBNRX1gimCyHmcipJ9iuP0PdljSTxt70XFL3Mk+CpIHJga0+3CwNSKjJe296ILWY5fDH4rZWc2L0wDyBTT9l4MJ/MdTGPpxqBgmkmmhrb3YrpyerGQTF2Y1pNppu29WEmmIUwbyLSEaSmZBtrei7VkWsC0gEwdmCaQqaieXsR5Xf+Dk2K+CFIGpm5kCmh7LwaT8YapE91UJM59Zrqpb23vRVsyWWGqTyY5TEXopvK1vRe1yXjClI9KsHLmbI4b2t6LHFQCDZwrlMh+oDmeIzJU43sRTDVXDNRhIt2ccB50Un3pSON7sZVIK6D6UG2TAVWBaixS43vRmmpbCai0USSeGwbQnwgksdXQ+F4kpvnixA0D6dpnOgh0gZpjXwqOXGrqRZRmSr3PVPLNlrB4UMWjeNM/Zmh9L7wcJH831nWXwAywOY5xflDwv6Vofi+OEugHVmn+mocmccL6uxfcOW4yFNULaPQUyf8WGQdtMZZwf1DUMtCu3LzFeJXA0P1eDOQVldeAu17RnKFh/Vs4a5HH0P9eXOI0EXCOJfjuq+8SGYDXRi5dja+AXqQJ53LbQLy68BTjQxED8vqXncO5xfxV0IvCPNOR/p6Yi9HZwV6L/AbotZn51w7OGL8OelHwA/uvHkCzS+eT27oYjC/H4Ra1iJOxpHeGWMg0X3EjzP9QN4vvDwyJYnvGqhb9sgr9feDl2yODMyunFzQ5mwzuVNnqF9af9LP4NVujvn2qpES2eTnf/3NOa6tGv5BKb5hivJI62lUlHfPFvG7AhIyolLkZ/QsEbaNfSuY7DDZb/C+xwOILFNWV0wuWVre/COrZuOj/Y6Y+z2R59MssHu25ZY83KAlGh0WPakni6BezkuGZxOId5ac3Frtma5JCeg/2td4Gs7hZ/nLRmmNXfouN9deW4dZRTy9I8hy22pYoFv1imrkeULlvcZ7eI9JqRBLSjFcV66P0h2UsJjp8o6xPA8danM+0sD7IOQToVC32DRf/+f+zuqJrlmYaFp+IT13MgNdRTi9EqWfWUOv/ziPjRO9LV+u/6YnFM338Zda9eATkb7L4UHZ5v8lpcUVXGHs+2NVlzsXB4i7pMse7h6KvEOs34ugXc/y9q8uM9FFOL0D+cxlM5ejrvqWNFlfj8gN+fxxApzKiV0cYoj/BB4nJ0box6ukFx3ThOU6Bs+lvCncNjUlicnTxRpZFc3tRS0SOLh9MUsD54of4VQrNVI3AHC32BjS3F/skyLE1FqlMCazGoqXIHC02y9JqbS/yypDjTgis3nJFYNiwxXI+eMKUouha24tpUtxX40PxSIqed0aigCmO9R50XI3tRcK3UuTYDokf5ej5LSTmm3KsHBrbi06fc1TKTsw2SXqeDIdk7yVRWj29gLjwmQR/MwAW44CmJHyAnNnKkmMefe1FaVlyLIDDRFkAmZf+cjhVgpMnD/X0AhICyOJnt2cxXR8gi3g4JtQExMg6rm9oay9ShssiHY5DGllifI+j5+tkMcjQ1l4MkiXHcBw5HhcHzWikxfeHomSpeWz19AISAsjiAJZDGinO0RLBMEqWn69pqKcXmhBAIYNQ82QxCkaMsZ5Jsilbz7krq5xeQEIAWZyAEWOSUEnMxlGLX+RI8VlW56/a2ovMDlOSZuAYG+opSYxzkEwUy6HFpzN15fQiTQgQlksxhzSLgNQi5+dayDGUr5hezA6SEECSl8hKhmIOaZoD8bck2htIepHmebyFJDnOAJLjWtV8TsR/K4lOyunF9JAmBGhg4DikiXBSywx7R1k2lboi6cVYnsfjhACNcBgpS44dcbgqi55IejGW5/E4IUATIIc0svgVBh9pzgT7KKcXMwwJQ2XRDMchjTQ97wbDCmkMUE4vuuP4Ros0ObaE4YQpzXMWjIniSGkMVk4vesHw1EmWfTIchzSqec7qJU+Ow5TTi74o1JUnx7YozDflec6CMVEsj5HK6cVAFA58opZ9TOchjWKes5Kb8hijnF4MQeGjk1r2mbNJ1POhIPwgkfEwepHmdXDeTzmqZZ+5iURGgNBIIpNh9CLN6+DOn6jlXL2dREaDUEoifyinF7/h+Kcq5hygrETGgpAoSh5/K6cX40DwcpLnnAbFKbREPZ+A4r34tjxmKqcXE5WzD9MbRY6n5TEFhe/lMUc5vZiKwizlnKNld8jzngLjXP2KNBYopxd/wuhFhDxzXTi+1SLPewqOrxm8l8Ui5fRiGgwDpTEIhjj+spiBYy6/mSyWAenFePaROAYJpTmHxpFjUVkmPWcbONY2SaxA0oux7CNxSBMoy5wAkJ6PlcQ8A0gxXsthjXJ6Md9QzYPJcCccTybX5PCPoZpibFBOLxYaqnkwGeXMUTFPJosN1RRjk3J6scSA8mAixxwHlJ6Pk4KvoZpibFNOL5YbUB5MZJmzUcyTyUpDNcXYqZxerDKwPJhIMpeP5clEivd81RRjr3J6sdYA82AixxyUYp5M1huqKcYBNL0YxRwGzIOJHN9rUcyTyUZDNcU4AqcXY5jDqObB5Hc0ORYTb4uhmmIcV04vthpwHkxkmCNUzJPJ9mjUcbx+Wjm92GHAeTCRYM4Tzroq2m5DNcU4r5xe7MGT4ybRpn+mlL2lfYZqinFROb3Y74Tnh8TP4SrmyeSgoZpiXFVOLw4ByrG5DHO4cPaWRO+TAVpNxbqhnF4cRdSLjYLnpBHlWELwPhkiccW6o5xenEAk3QehFhiI1nOhTiGSQKz7mHrRdo4JKcfDYufYIbks1FlEEon1WDm9OAfJMuHfM1DL1uwFRJKI5Y+pF23nmJD4CrUUkutCXUYkuVgvlNOLK5AsF/s9EEhuCnUNkVRivVZOL65DskLs93QguS3UTUTSihWknF7cgmSlUKshuauafeYMYoUopxd3IVkl1FpI7qtmnzmTWGHK6cUDSFYLtR6Sh0I9QiSrWBGYehEnB1gj1EZIHqtmnzmH4MEu5fTiqXJshuSJUM8RyS1YbEi9iJMDrBVqKyRPhXqFSH7B4qmmFwGQrBNqu3LmugIRKSRYQtX04g0k64XaCclLod4iUlSwJKrpRTAkG4TaA0mA2HMaSN8zECy5anoRCsm/Qu2DJFA15zSlBEutml6EQ7JRqAOQBKnmnKa0YOlU04tISDYJdQiSYKEciJQTzAtSL+LkaJuFOgLJO9X0oqJgWSD1Ik6OtkWoY5CEihUXkCqC5YDUizg52lahTkISJlYCQKoLlls5vfBAZJtQpyH5IFYiQGoJll85vfBEZLtQZyGJUM0554+CFVZOL5IiskOo85BEiZUCkDqCFVNOL1IislOoC5Ao55yzvmDeyulFGkR2CXUZkVjKOedsKJiPcnqRHpHdQl1FJI5gGQFpIlg5RL3Ik0PvEeo6IvEEywxIc8EqIupF6xxaNW4ikkCwbIC0EqyqcnqRHZG9Qt1GJKFgOQFpK1gN5fQiFyL7hLqLiKdgeQHpINgPyulFPkT2C/UAkSSCFQCks2C1ldOLgogcEOoRIsmUMyfQVbB6yulFEUQOCuWHSArlzAn0EKyhcnpRHJFDQvkjkkqwkoD0FqwJol7k6XEcFuoZImkE+w6QfoK1QNSL1j0ORI4I9RKRdIKVAWSQYK2V04uyiBwVKgCRDIJVAOR/grVH1IvWPQ5EjgkViIiXYJUBGS5YJ+X0ogoix4UKQiSzYNUAGSVYV+X0ojoiJ4QKRiSrYDUBGSNYT+X0ohYiJ4UKQSS7cuZsxgvWRzm9+BGRU0KFIZJTsJ8BmSTYAES9aN2DQuS0UB8QyS1YXUCmCjYYUS9a96AQOSNUBCJ5BGsAyJ+CDUPUi9Y9KETOChWFSD7BGgMyTbCRiHrRugcFidgcESkgWDNAZgo2Rjm9aI7IObFiA1JIsJaAzBFsvHJ60QqR82LFBaSIYG0AmS/YZOX0oi0kqvmTYoK1A2SRYH8g6kXrHiEiF8TyAKS4YB0BWSzYX8rpRWcd/o3oOU/lmI6oF3nMEmqNgWg9FcsbkF8F662eXiCSqZdAtw0nRC/G6wR61xNSjoOEFn1PRvX0AtNittDqyl6wOmPYBDmy77EQfLfisE2QY0JmBaxMZ7XfJsgxObOEVpqzOmkT5JieVbDlpZVjdckmyDEbq6vWe4Os7sTM5Yhzkn2n9bVFMHpqE+RYlNUCa/cZBdkEOfqwGmntEKOPNkGOlUhGbJcyf+3IHsixFqsa1sawSmoP5FiHVT5rHViltwdybMx8jGatOquc9kCOrRm9cXFtuVkVtgdy7MzoigtxHIx87IEcezLa4erinjGqYg/kOJDRPFdOMfrJHshxBKMRrqxh1MgeyHE8o7auTGG9OHsgxz8YVXOlO6Nu9kCOMxnldeVnRgPsgRz/YT1Gc6Uw66yhPZDjcjaBLi/Og9EkeyDH9Wwuub66N2ym2wM5bmWzzbWLbBbaAznuZTPXtc1sVtkDOR5lM8y16Ww22wM5nmXTxrX+bPbaAzleZlPVtYZsjtsDOd5mk9u1Umwu2AM5PmYTx7W0bG7bAzm+ZBLAcnkRTJ7YAzm+ZXKRxU2202p7IMcPTLay2M0k3B7Ike0BdzaL+WzXZwvkmJDNUBbD2CS2A3JMwaYVi5Zs0tkBOaZnU5lFBTbZ7YAcs7HJxSILm4J2QI75GI/RmC7QwaSUHZBjOSYv2S7wIZM6dkCOXkzOsznCpETMW44ozwFWsVnIJE2Me45kn8+d2LRmEWHEuOf4w56fvdikYXHfHsixHYM7rBd4icGoGLgcTeuga3VZ/ejaTcMmyDGnS2PYL3CsS+Vi4HJUraqR1i5xXF+sy9YczYyYtxxdq7LlGfOVBFwzh7cstTBi3nKUrZ/fRbc3KefQ+57owpyjujFvOdpWhgNfeN+N/wKbB3/hTA4j5i1H3kqWu2yxjHEori9B8VYDfs5mGPZDjt/8X+W/8l/5r/xX/iv/lf/Kf+W/8t/fWr75L1PZpoNmbjl06NCmf8Zl/WqRqGDlypW9s3kqgU+zwbO2XnpjmmbooxPtwMszYuvlV6b1eqWeXvh5NZq84fjt4Oi92A2+5mOPPg8zXS0v3AotexBhMqxnCuqFXNHxJ94wFKMMbBmH34w0WdYj1I3ovjXUZFwvuyVQTS/Yp3na1gfCTbYcU0JWuNvyAJN5nS6HV511zqcQrvWitHJ6Id4Hd1l6n6MWHxdlhfswMsHP5FuOxfGgKuP7zuRfmxMopxdWnu0OsdTC1atxeaRSdr1nEqzgn2BKNvSOSbNCCimnF1A1l0aQ9GI7zBur9waTao0G+Tgy2/lOT7YiyiinF0gJez4iy/GeB0S1TpqEawFAiaeZpCvqZ+X0gvitIW/Yc2Tank0OcB/piEm7tuI79ztrmsS/5FdOL3yKvSDO8Tm+84DHJvWaik55k3w9TaicXvAEkOd4NwG6lxSmnvNuL1VA14tFQeRBbtDtXryiD3Imuhx/XmOa5pOPlDkG4HsUrlDZ50/aYlTV7F6kaLvj0N5NH0l7URPhu+TftD2fAjDGOM9pbVFPL4TH0Zc2xxsIt2Le0nodH5/W1E9aOfS7F0nDiYvxHT6dqJ+EW+NzgTrH6frdi+7UOc7H5xorjhEveFKTvxk/VE8vfDZS88M3ZkO/FRMP3rQ3K54RSfX0wlfAu0qeY2x0ctPLgs5P9DkmUU8veMLJ5UOnLD0fdJrQq6zbvchCn2NPdErQ6wpv9O7PXZe/cnrxmtwMA14xWv9FbC7Ak4BBn5BOe2p4L9I6aG0EmGMPYmcAck6vEp/cangvGhPneA6gI8QHnfcAekvdcw3vxQ5iLwCiHmZ/C5CD2CMN74WfSXwjioNPGPWLZCzVnNy+M9TTCx/y4XyAk130BzXwFKI/WFdPL3wiqOWGJyP5oAC+WlSmfixxvhdrdy/ikd+HksKTj9pjfHyoc9xuaHcvEinnPpSO+nPiLD45qC1STy+Ar4MjqQeLlbNPtg2fJNR6q6cXQIHUg+wAhRIbq5z7ah4N78V9YrMBekasNMJe0D5m+Rvq6UWcXsr3AO0nFRWEsOfTTNInrVmGhvfib2cvKO+r7+MB1IH2NuSLUHXaHGsbGt6LCrQ5rkOYYxpapRBKEEG6qxRXx3sRO5xUOUMxD/Z7DIjrMqUGhpb34jClvRhzHOl8ECa8rWLUgtBJQ8978T2lkhh5hFEeaoBcT6iK7jCLGZrei4d0N6KNKHOc5ETU87eZUfqZrObjDV3vxU9kOb7JgFLij1RBVjNgrltEN9Zdzhi1vRePqQ4BKuDMsTeRCUZ0AGfvaP4h1z0Nfe9F0SgaAwygazfJB8XhWEhzrE0R4x3nQ5bO96IbidVQe5HwFUGMh5IYUNdYfv85Y9T7XmymGMiPjTXHPPzTnmucMYJdy7j/hZ9iVFYvmH8gt+EG2lWV81XF4ZxPw7tGObhi/M0Zo5J6gX0mv2nyFaMZ4GLkf88j0jmehni14+jFxxLOGL8CehGLa/whJB/kYqR7ze5tSgPzKubH6kRyZ4xfB71Ywu6qcxoS9FrtYPwMX27gXj0/MIno4ozxa6EXjV4zHjcNAd5zr/8YD2iygZazVvc/tr9kC3K/enoBP9GHhrE91rv6i4Cernu3mrDxPtutNSwzVvHy/Nhr+o7bfLMCc9XWC2m6Xm/k+tsOtk/yunCf6Ct1mbbHj6vnrxNB45kxf+lajTv1Hz1tycYDl15+oDlS76aeXmglqdB73smQL3Nk/EmQG0sZi1Vv1X/BmWcRJDM2gDJrNmaW75bDFx8EmgSL8ZMidyHvcvlU0gvoc12F3htvR9uA4bsRxcZ1x8lZpl7n4TPWHLwe4KAt+rSOPfoP7ZMaw8vu9Y8nVjwxJVlL1NMLluQFa7YfMXfbhZfRs6SY4vBdt2XPtrpI7qFNxy/advZRmOie+wNQerEp18qunF5wnri/q99jgu+B26ECg4SwI1PnkePWsefS9Pwnt/+ji6Zsq5GyeiG4v44/IcezSW/3V/G0ZD0f5OYKBJn0+Ke71NMLgWq3zAeHA2hz5Nugdfvn3VXS9Xyhmz+GPDbl46ueXvQv306BOTKeELr7CcxhkT1nHrlxb+NNCZ1VTy965zEjynWOwl8k3X2wScKeB7u3LaaMOaqnF71bKWGQ8d1aIedkuoQ5uvfO7GVTxpVROb3o/A8dLGMvSrq1XlL2vJxb2yilKlrZi7gfZdTcvR9LpNTerY2VUhet7IWPlDmOdmujpDTZrWUNldFfWtmL7lJa5d4nglLa5N7P9Z1ltFMre9FQSv+5tfg3ZXTDzfeV5kjovlb2IouUwt18TkDGF8lIdx/I/e6ShBuzWtmLNVL+4uXeNW8eImGOedz+YL1or/WH39KJeHZpH/cISyGt7EWiGzKq6uYtT7+C/qD57DNetSEMRSaczu59wLMXAUH+p31HdmlQPl/Kzxd5kFcD9fSi89bQbQHu+fPq6vYdT9to3u6bBE+3fvsWju1a1/vzKeZqXgNAjBUX6TZt774tqxfNnDJ6cM8OzepWK1c8b5bUidgucRuvYSrqRd/RU/9gVzhusNd2zBnSrIyXYUzj9ffnmgOYLr7hogUv7pzb/+/iv3/r17FRTZ98GVzVfSGvBQbctZbXMgX1ovvqXdWx2zewfpaFPjq/e8W04b2G9ShpOZ4xkdcOFO3N9uOgkX3aNahSKk86D94rnMHrCF6LeZ3W1F70iLa/FOZ3Ye+qGaN7NK1aLBPzJY7gfq7E2/PJvF7gNYt70lNfe1GscoksniTX14/7CTM2XCO5c0wM1xTuHNNpfy+6cCsI1wBuPmJAm86ppP29aM3tF7i6cmsN10BunfWgF7S20RC42nCbAFc3bn9ofy9+5LYYrkbcNsDVlts27e9FZW4nlHMfuqqcnt/V/l6UMrk3ZvHeh/gncfH2nGASV/d7UZB/RCIV3PsQf4454PacP8cCut+L7PzKKuc+9INyel5f93uRjl875dyH+uDtOf/GrO73Igm/SeT6LyLzm0MHxkQbvyW634vY/DailZjfAeX0/KR6esH9heHcrsHNkd9TtDxN/o1Z9fSCK5B/YxauMJN/MhJuz/lXGt3vxRP+HHOi9ZqfN1rv+ZXX/V7c5vcjWo/5tUDrFb+Out+Li8rZyLzJbwxaj/hN1f1eHFfORuZ5fmvQus5vi+73Yq9yNjKP8ruI1ll+t3S/F5v5+aO121TNZORhk2ByVfN7sYpgYzY+WP8S5JgFrFMEOebT/F4sJFACrD0EaoJ1j0Bdze/FegLNwLpKoCfauRQCgzS/F+cIjAYrhMBMrKqaBBaqpxdY7wiswqoyRc/3YjWXwjG970UlihzPYzWbwnWsY/mvKdxRTy+sZlF4gHWsi6Tnj6CqYDoRTEqrpxdxjuMLqEqS9PwVVF1JBGl9L/KR5PgOqpYk3kM1jcRHre9FHZNkQTVWOTnupMkxts73YhCNBEitpZEIqRU0kul8L3rQSIHUdBqpkWpOI4PO96IoDS+0+2RqGexKSSMn2l6EKd4Fk8gNNcfHTooZ9JxEorDW92INiaJQVXNSzCBunKsUfLS+F6mfUSiL9SDtbwoVsOboTaGKinoR5pVwdaw8KNTCKgmFn9TTC2xxNYJAHbA5UqhvYJ28o9BIPb3ACiLQVDmD7C3A5hhOoK3m98KfQHuwXhDoZKhmMrKb5vfiDoEeYN0n0BssPwIDNL8XlwgMAotio3koWDcJjNT8XpwkMBqs0wTGgXWewCTN78V+AlPAOkjgT7COEpiu+b3YQmAWWNsJzAVrF4F/NL8Xqwks/kQto/nLwPqXwErN78UiAmvAWkJgPVi+BDZpfi9mEtgK1iwCO8CaS2CP5vdiCoH9YE0lcBisPwkc1/xejCJwEqzfCJwFayyBC5rfi4EELoE1iMA1sP5H4Jbm96I7gTtg9SDwAKxeBPw0vxftCPgrJ8cXYHUk8Frze9GEQJBycnwHVjMCYZrfi9oEPsLNkWCBVYciR83vRVWKHGMrJ0cPrKpT8NT7XpSmkFQ5OabEqgyFNHrfiyIU0mNVmEImrIpSyKb3vchFIQdWOSnkUU4vCuh9LzJSKIRVBgrFlJOjt973IhmF77BKSqGccnpRUe97EY9CZaxiU6ihnBy/V08vsH9UJIGfwOb4gUBdsDl+JPCL5vfiLYFGYL0h0Ew5ObbU/F48I9AGLH8CHcB6QqCz5vfiHoGuYN0m0FM5OfbR/F5cJtAfrIsEBoN1gcAwze/FKQIjwDpOYIxychyv+b04QGAiWHsJ/A7WHgJ/aX4vthGYBtZmArPB2kRgnub3Yi2BBWCtJLAErBUEfDW/F4sJrATrHwJrwZpPYIPm92IWgU1gTSOwDay/CezU/F5MJbAHrIkEDoI1nsBhze/FbwSOgTWCwBmwhhE4p/m9GEzgAlj9CFwDqw+Bm5rfi54EboPVhcADsDoReKz5vWhP4AlYrQi8AKsFgQDN70VTAoFgNSAQDFY9AiGa34s6BN6D9QOBSLBqmgRL83tRXTm9qEiRY3ysylHw0PtelKGQCKuSFJJhVZRCcr3vRVUKqZRzX02nnN+k1Pte1KfgCfY+pJx9pdIk55x634taBGYpJ8c6qsnxVHbN78X3vK7vqWuoJceto9MpJseGzr9H93uRmVcJw4hxy9G7HJzq2iA5vuHU3QbJ8QynSTZIjms4LbdBcvyL0yEbJMeBnO7ZIDm25BQRM5djliJHGvsjx3zcB2n2R45JuaegYt5yBH83glM3GyTHO5wm2iA5Hubka4PkuJrTQRskxz853bVBchzAe5Bmg+TYnPsgzf7IsQqv4vZHjnl51bY/ckxi8h6kxUTlGCe4DeE0wQbJ8TanZTZIjod4D9JskBxXcrpjg+T4B+9Bmg2SY3/ejZjU9keOzXgVsz9yrMTrZ/sjxzy8utofOSbiNT7mLUfwLwzmtNQGyfEmpwM2SI4HOd22QXJcwXuQZoPkOJX3RTKV/ZFjX15F7YscvWvWbtiifdc+K3n9ZFPk2OSKSba62BI5JvvXDI8iM86WyHGN6aC7Dfl1tyNybP4pRsI12o7I8bRJugbYETl+pNXDhsgxJ22MjlwxbzkKm+u0NhgxbjkSxzAPSBW3JXIcSWm5EeOWIzKF9qPbx9wVy6bIsR5ZjKedI10xbTk6O4Slb38WGRnJOc2x1Ihxy1FaXvdoNH776Sv3n79zzSLYsJ0FjBi8HK1HNGXmvCXK16rfsnOfYb2rpTOMxGmzFyxVIZPhXDZJjt/8X+W/8l/5r/xX/iv/lf/Kf9/8981/drtv/stWNm9Khcgxcedd88XVvQuGNCmhlF4kkaZcp6Gd6pZKrQwdz5tfrBvbZ/Sukl4FXpqWK+Tx2fWzd/bM9VXRi13RO/Hu+r55faokN+JmwS6L6WJFhfjffr+tTVLkQk2m9bJ/vK+GXlRi6MRHM2h1ceCSvviy5y7rcbw0bKn/cZhsy3FjYOGvg14ku8lYizd/wf5Ib3PHZF0f9vyKuOjJZ5tc6+3aeorpBflGVGI9RysCV3b2wuunJybfejIO7BtLrHZBJvcK3+WjmF5od5SpFlm0gvXh5ERrT6iybjc/L95qdAW65ZT5uEmzbv0vmWJ6IR0J/vqWIsfIxdVxamFSrXXeIBWweEMh+MtneGl5Lzw2k+X4sEdCjIY6X/Dp1vEfEKoSbJKu3z31uxcpT1O2ImiAB8B3lIUm7TqYFp7C4SbxOu2hnF745v93iXN8hm9PZoJJve6h4/nQJF+lNbsXCe45c6T+BZ1yDvqeozsX2EIf4zbd7sU800EO3QbmM8oEI56bpnmhDbgca9HW4o+ylSs6N8s0uxc1TNIct+4/tHtSVnD+JH7HR/hSvJM9R8Yhojifc9TsXtyizXERwBjjv6UVHB+f7NQPJc1V1Aveq2DiHwtLhE8H6mfgtvjMps7xP/3uxWLqHDvjc53aGXz8yd/xk2l3L55TWwtPEvo9JXxfOogiV1A9veC9DKaN8fMmDDw56WWDt0tGn2MN9fSCl6lHQzjXhe81kt536NSk11C3ezGQPscM6PSkVxSd/sQu7/rDU0G90IW25F4lRod6pOvP1iXgfY4vJdbn07GGbvdiG+0/NSoFwF78R6wLwBx3ETuh4b24RJxjfYAeEx9z7gPoAnGOgRrei0BimwD6QJyjP0BPiXOM1O9eeFD//AN8ElHnGAJQGPmprXb3Ii+11/gko+YwlDP2kEe7e5GH/NQJYM/JvwKSBuAPUwdZQbt7kZz8nxVLOZ8TufHZTX7KqZ5eAPeR1DwA7ss6VPMbX/IpG/3uxRPqfSWE5zQCfhje3AO1uMrpRZwcLQCgScTeAVSQ2AcN78UCYncAqkDMzwC4/GgftG5peC9qK2cuJXYQ7Rd1diI0n7YXUzS8F/FCaXOchLDnq2l73hqhX2hV0vFebKLNsTRCVWmlRijuA9JtpTg63ouapMIMiOsgpScYc2xK6T8978VhSnsx8qE02MC4zhNqqOe9KEWpyhc9V8iowHsPkMqYDrqPCU3vxTY6d1H2ImcIWc/HGSjXFLJe1ND1XmR+S5ZjTZg9/5lsCNcTplg7yA6dtL0X1aj+wfcMnGsqkTZAc/S8ReJjNo3vxf+INmXzARXnBIktBtKV5R4BRzVD53uxnkRbqDkmPUTguWFgDfISv6GGynohbHNQTKesM8AGuZ7/UzyrNYjHt9wfFUsM3e/FcG73DbhrNudmTERFA+/6zcH1syMN/e9FO84cbyYAXIz6kTxCne+QiNd3EeyiPs2nqa8Xwne4hPLYHwtyMVIGs3uV0sC8Upxm9bCoM8avgl7Ev81uoYF6LWd9yFpuwF7dItmOZ7oaxldDL0Y6GO9C9WHHmJ3xRnTeC3ctGDfLXmz/vXutnF8JvWj1gW3WezDuGDOGs72i3P13fEtvT8zm8x3a3t4xvdePeeIqpBfmjaSDLcdb60bUzW4J6bBAIFfP/XZN61IhLVg9aA7XP7y8eGDjkmmj+3dsVKt0/oye6HuhHStxTQ+9OzG3V4XEaEV7i+TcnX12Zl7/ltWLZUAnfznvQrkzOz8lxKzX9y8e3uI787emGbH3wpikBVJ04Na/PSvkAChtn6H9u3ecwdxu1lflgGsH10wf3rlumRyI7k4rTEnW47ba2osG2/ZsWed7hDDDlxe2zh3ermaBZLA8I+0324vmwzPbFo5tnB6H3KZzSfMH71/um1rya6IXIbcOLJvQo14pNI8kdQS0nPk059f05TGMUjc2ZVtnfHSzF33oMuR7zTw+7jschgirONumjRlysLz7G2FKtwLzamYv5kkT4pPGXmUwnFcvpuk44UOyafomA3O4KcddNr1e9uKAXCm+2pTX/Z2Ur+YH47i586aEa7RyetH7NlK2+1DkXx7uLljCmi9yc+Ey2qCVvUgsYYwr3FwaU8aVx615SZnjBa3shbeMMfZ3bxWk5N6TodVMKX+jlb1owUb4yYB7Pwh3dJLxwcS9Z71NKX9YK3sxRsocS7i1qVIa7tamySg0i1b2Yo2UfnVrW6T0o1vbLSPnAJFW9uKilOq7tVsyuhLfrT2U0HTnvpJ6etH3WFZKGdx6/DZSQuH53LoW8eVL8dLnARWd7EVm5bxG5vuUoWwHacGN3bvnRXgF7Lv0LILWtM+n6lrZi+oyuprQrdXl9ezcU/IUl6XFNrV64PO1pcpXvkHXkcvPPA169eJZwHt2iwds+LvsF1MpWtmL7rz87wlwK7d75ziI10rDMDKWqtt13KL9fh9IRFZGN7W6le1aE6XOkrd4uWp1m3XoOXj0lJmLVm/Zt3datyIWU8V62YvpvP4yDK8yzf83d8f1MCoh/eO6eY4Lef3j4iI9M+TzqdmoY//f/l787/5zd16Eu/j4rlxpcH8vZ8/BTa2uMUQsFfVCNpYdb3WFqUv2HNpt+LQVu88/CuVwN4nb53hc8GuHR7o8par80q7PyEE/ZEXR83PyjQSqqReyseww5svNVKxq0x6jZ6zae8Ev2gfixU5p6o9oksD9cwzgNVFMz6FNec6kp6Ze0MayfWkuPkuJysUsc3TzKVz+E3KsPr+DcOc4mY7SetH5WJZ/ggFujmW59YOrKreR2t+LhtxawtWOWxe4unIboP29GMbtF7gmc2sF19/83xjQ/l4s4/Y9XJu4NYBrF7c22t+L09wqwnVDOfehB9waqqcX3rEst5ICuP1UpJT3IWxTqz/ofi/S8fciP1q5TdXchwrzq6T7vajILytatZVzH2rEz1v3e9GRXxq0BijnPjScXwHd78VUfp5oLeCXGi1fgp7rfi+28IO7DXOEXyK0zhI8l+h+L25xew/XC/77EN5tWYKeK6cXccaYAXCnIvlrEYpWBpO/57rfi7z8OT5GqzS/l2hVIei57veiDr8baLXh9xCtLgQ91/1eDOR3Hq0J/K6h9RdBz9XTizhjzKNobeB3Fq0dBD1XTy/ijDF3o3WN32G07vM7o55exBljbkQrkt8OtFOrBH/nIfX0QjvGJOjFcrByEuS4HqxCBE5ofi98CMwH60dTNffVhgTuaH4vWhNYDVZfApfBGubEP5ei+b0Yb6rmvXgegRCwlpkEq4Le92I9gXdgHaLoeXmsTlGYofe9uECRY1msblCYhtU9Cs/1vhcPKfyN1WPl9PyZSbFKa30vXionxwCSnheF6i2JjlrfixCSHHNBFUaiKdZjThK/a30vTBI/KifHUVDHHmhy3KLzvfCg0Q8pz0/UMsmRnMYSne9FShq/IpWGxp9IZaTRWOd7kYlGQaSymqrZJ8tFI4nO9yIPiUCoj/X5STyCmmMREhO1vhfFSKyAqiSJqlCVpnApjtb3ohyFZ6mhqkiyy4z1GK0qhSKG1veihnLGhr6nEBurnykk1vte1CUQDnZs9RcCH8Hm2JiC5veiGYEAsFoSCAKrHYEwze9FBwKPwepMwB+s7hT3Vc3vRU8CN8HqQ+AOWAMp7qua34vBBP4DaxjFNjNYowjc0Pxe/EbgKFjjCZwAazKBc5rfi6kEdoP1F4F9YM0gcETzezGbwEaw5hHYDNZCAjs1vxdLKKaGwPIlsAqsVQQ2aH4v1hJYANYGAv+AtZnAMs3vxTYCf4O1k8B0sPYSmKP5vThAYAJYRyi+ZQDWCQJ/aH4vThEYDtY5AiPAukhgjOb34jKBfmBdJ9AfrNsEhmh+L+4S+BWshwS6gPWEQE/N78VTAq3AekmgNViBBNprfi/eEmgAVohycgwn0FTzexFJ4AewTAXnWFvvexGPIsdKWCWkUBGrxBSq6X0vklHwxiqVcnJMS6G03vciA4UCWGVWTo7ZKRTR+17kpJANq7wUsmJVkEJOve9FYQppsSpOIQ1WpSik1/te+FDwxKo8hURYVaKQVO97UYUC2G3ZmsrJ8QcKsfW+Fz8TCAOrHoFQsBoQ+KD5vWhM4DVYzQm8AqsVgUDN70VbAn5gdSTwEKxfv3p60Y3ATbB6EbgOVl8CtzS/FwMI/AfWEALnwBr+1dOLkQSOgTWWwGGwJnz19GISgT1g/UFgJ1h/E9it+b2YTmAjWHMIrAdr/ldPL/4hsAKspQSWgbWcwHLN78UqAgvAWkdgDlj/Epin+b3YTGAaWNsJ/AHWLgJ/aX4v9hKYCNYhAmPBOkJgnOb34jiB4WCdITAErHMEhmp+Ly4Q6AfWVQK9wLpBoLfm9+IWgS5g3SfQAaxHBDpqfi/8CLQG6zmBZmC9ItBc83vxmkADsIIJ1AErlEBdze9FGIEfwIokUB0sk0CNr55eVMIqAUWOZbBKSKGs3vciEYWSWCWnUBirFBSK6H0v0lDwwSqdcu5DqSh4630vkprK+eFAAuWUcy5YQvN7sYBAFbAaKCfHnKdU3Avs+nkv99F6VbQ5Zhi9nT9HtMujoXp7wV0leaW1P3Ksx8lh2B859uAUaIPkOJnTSRskxxWcVtkgOR7m9GfMXI5R3goywAbJMYL3ay32R45peY8BKse85RgnRstjf+RYl1di+yPH7pxCDPsjx0mcbtkgOS7ndDDmLcc4MdoKGyTHe5ymxrzlGCdG6xvzlmOcGK2p/ZFjCV4V7Y8c6/DKFfOWIzhG4xXH/shxIqcgw/7I0ZfTDRskx0Oc9tsgOd7l5BvzlmOcGG2y/ZFjGt5tmN72R47FeTWyP3Kszau8/ZFjN1457I8cJ3AfQ9sfOS7jFGjYHzke5HTVBsnxDqc9MW85xonRltofOabmfY2caH/kWIxXz5i3HMUxGu8YYZ+u7Vs0rF2zpH2RY1eTbF1uYlPkOJ5MVLi5PqktkWMPP7obkcNcaUvkONY0KYOsa0fkOMQkXUftiBz70AqxI3IsaNKurDFvOQofW2h52BE5liR1x4hxy9GYPK2kNNSeyDHOAToPjBi3HJndofNkfo55y9FZvlvKOcERGRn52Q1vI8YtR2n7u8jucIvYXHv3/P6V09vGN3BOs8e05ch9A0XmCqUKZkvraRjpq/cZ1qdzi/o1y5fImzml1c6l7ZHjN/9X+a/8V/4r/5X/vvnvm//Kf9/8981//+Ar/yWrN3rG0k37t66YPXby5pbJvk6kyl6sQsncaY1YWdVQ898PX3kUbIb6Xz96NMi3FnrlfO+ZLlbUzkyq6UWA0/yvC1HRS/HGfDEjHXQpqy7yM12ut1NyoJax82Lnz7GtsO19CimmF25ZG81masatfgVB34Car3xosq7QTT0y41XlpMm37rdXTi/Aas1/atEKhnvR+tYJ4Rpm8q7laKUz+VdN5fSCazd3jnfSgpWXoOdtwCpMoLPm96IEQY7dwcpMoDZYno8ZuPx35tH8XiQN5BZZFKx8b/i1A/vrGYKev8+lnF5gNSLoxVqs8rwyCVZjqDaZFOtlAp3vRb1IihxnIpXgix0l/ietnEC1NB0kQc7T+F4UiDCdSylvkjNMmnURp/RvTaJVRTm9gPqPKMeglDCVdTiIghwA0yyTyg1t70U3kyrHZTAdIut5CMo3lfjBDrIgSyinF8yd5AuTbKEc8cpg0vW8CUitTbo1Rz29UFZSCHsxFKRRhDnuBOkUG9YJvPh63ov5hK6DFG0UkmZrKQ1Gzk8JwlVWPb1AHkfKXqQCOaJGuepB5PVljlRv+urpRZz7aimMhwCkBkPUgdQmLe9FdtIcR0HUmdRWiBZb458u1vJe/I/UIYgWKqfnJyk5wuPreC/WkPKD6LqDtOhJEfpokq7COt6Ly1GkvUgIUDzzy6WOUZvExDlWB9qLIFWot7Q55kO4TUasIUA5ibXU8F54KOe+WpRYF4RDasT6a3gv8hFrB1A1YsMB+onYeA3vRQ1iIwH6ntg4gMoQG6jhvahO7DeAvIn1Uc4Pt9bwXhQh1g2gLMSaAZSEWC0N70V6Yg2Usy9bFeG+7AdaxdTTC2LtjlZ55ZwDFIQ490BajA/xdLwXAbTntrkROuygPFYPjQ3xazqktdhl6HgvdpuUOb6FmOMg0p5vhNhzH+LXfB3vRXfSHJdDzLEQqU4Yv9cSRPlgklfLe5GBVCOMPfej7HkGjFYSPpb4G3rei/8cdL2I9MBoGGEttn3uOcSTW7qiDzD0vBcdCXNcCDJHT8KdmCIGyLWeLMaHcTW9F7HvOah+/9ELZc8HktXiXwOlrB+pNDZ0vRdNyXKc9mWOCEfZXznI3vJhrj+J/Gfoey8uEglLgTPHn4lynGgALfoVEm+dZ4KK6oVxlEk0m9LWALqmkDgZC2mOmd5SPNVXNnS+F81IzDegrqMEAlJjzbGcg+KfqPe9mEfgEthepA3i/5jwMT4tldxZZxm634tL3N55oc0x93tePxhwV3MH94mG7vci4V3ef0ImvMXIGMl3V61jWC8FHHcecsao/72I9YYvx8yIi1EyiifGfgbk1ZfjD3c7Y1RcL5RxNM+jcGQRzMUoGsFeC+cOJujVmfmXdc4YFdQL8+M5sw95gX54Z/AumTFO9Kso+IG1Fi0sH/990kKTefCRty/3/5U/+nXUCmESNSj6ZaXsdtg/7LpvUx3uhcV/6Sp9+jbMavE3PGEUbnUgWKXT4MY5kD3KTwr44gBzdNLou0s3mLyuEP06q6/9fB1+c2ElWeN49CIvSBP9WrYwuJEq+jW1D452KTfLqKYXrjPdZ9+XtdhQPPqVrGZyJlX00/cJz7+sRStQkq63eJAP/DH6xfRiGFlbYnGdyyw2ZUbEh+SnCMtDmDwWR+x7HC5mhX6yuAVvsQ43lQ73Iu82q/eq7tEvpvBjl0IsvmrkfdviYg5DuhPFO2SZVoTz2Sn6zWZ8qPUz1rKM0S+ogvWH/N0KgNR38Vbib7VxNMvSZavh4wsu6nJBY3thcZ/0t/7vvCy+xdPK5+uxuOP8Gjva5cQdY92j4KyALHZ1v+lr1XPrw2eru5bL+1NBOEq73BULPX4o2vK3vqseir7uucyxs/b2Is4hV7n4Vo6+NlrfbyyuZqHLh0k8upqi1xoYLF6whOVo8WiWQnd78YfwHP+E47opfBUCI5spfk3Q3F6kiBSfY3UwSgnoOcP7MhgrJPBKc3vRWoIc94Kx3pRgYdkqSx8lQ44tlNMLzChzrww55sFyHhghg4Fgai6DY1raiy8ktA4Z/A1Fdyl6/giJ+OGmFKuAcnpB8avwHL84voZymHaXqufwRvUtN43lMBdwL6BvpbgpR44dgEgtSc+3uD+r8SyRrA+lkiinFxKRcjgPgMUZuSnJyuL+LIaDZMmxm772opgsOZZyd5bTwbIYh0MihyTu6GsvGshisfuzGHEUy3I6NA6OIP1lCbKStvbCSwDWL1QAebAPkyXIZjiMkMVqfe3FR1ly7I/DQlkcBTIVKbTo1uPVKbW1F0c+UctRQJJPLyqSHNUA+dKRLEEO19ZelDdlWbVw9Hy8LGYD2cpsGCWHZ7G0tRenZbEZSM8XCOPy2z0JgQSZ85kcQdbV1l54vJBEVDogPV8kSZBdkZwNtpTDbvX0AhIFhMtyFICk58vkcBWJtnJwZFZOLyTdFIcsRzVIPickuRFVAKKDJDn+rrG9+EeSHJsA0UYSq7DMFksyXaycXkgmS5I4DER7aY5qgHzXQJatpbb62osmyjmq6SRLjkNx6CWL0/rai2aymIlDV2nOonEc1fST5mywuLb2ooWpmqOAHtL0vDYMA6WxVFt70UqaHLvA0NtJMW+S/5NGZBLl9AKSa0gzfAfkOUualRnJ7LcsZ53q6QVjDiNPjt8Dec5SzJvkaHk80NVedPxMktkUGM9Z8niDwjhTnpVcU3vRWR4fURguUc/TgjBRItU0tRddJMoxLwijJFIfhKkSqaOeXihydYm0AWGMRJqD8JdECmpqL3pKpCMI4yVSFITpn8jy5Zb46umFIgeQSGoQJpnyHNSgeI+cLY8bhqb2oq88AlHk+Ls8jqEwTx7ldbUXA+Txp6GY9xRHRhQWSuOSoau9GCTTP0sx7ykrYeS4VBbv02prL4ZIow8Ms2ThFweG5bJoamhrL4ZK8xSMoxdzZXkpLoojx9WS2GaoqBdZepGv0+DwjyTGAOn5OmlqoaReKHJoWR5LIMdxsRyuxQFioyy10Nhe/CbJY4nkvFgmyVMJkhy3SFILne3FWEkeSyRWSGEslJ7vkKQWiuqFoschzWMJZJ8vx1MJFHvkqIWiesHocUjxWGI5L9ZL8VSCJcf9UtRCb3sxRZbHEsk+X4anEjA9PyxFLVTVC0YPSpLHEso+X4anEjCOyVALze3FnxI8lmjOi+3iFUOT4ykJaqG7vZgmftx7QmOX+KcSOD0/J/zHnN9m0d1ezBD/WMI5jntFu2rAcUF8LZTVixg9wh3PcTwofE8JjyuCbTT0txdzhG8qeRwRPc8FqOfXhddCf3sxT7Ap0HE8LnpPCZDbon9MXb2Q9HAleCyJMicrgSjH+2IZOtyLRUK9T4qcFeoppJ4/EiuuDvdiiVC3H45jljnZBUj8xUqgrF7E6LHPklwW6hIkz8VKpKxexOixz5FcE+oKJAFiJdHhXqwSap7kpthtJUiCxEquw71YI9QCyR2hbkDyTqxUOtyLdYKlmTPfgiRMrLQ63It/hVokeSzUHUg+ipVBh3uxSailOHPme5AIHkvJpMO92CLUcpw58wNEYguWVTm9INkm1ArJK6EeIRJPsBzK6QXJDqFWSQKFeoxIQsFyK6cXJLuFWiMJFuoJIokFy6ecXpDsFWqdJFQ1c5HJBSsIqRdxeqv7hdogCRfqOSKpBSuinF6QHBRqkyRCqJeIpBOsuHJ6QXJErDg5TQAiXoJ5K6cXJMeE2hKJJVYgIlkE81FOL0hOCLUdJ6cJQiSHYGWV0wuSU0LtiHiIFYxIbsEqKKcXJGeE2hXxFCsEkfyCVVZOL0jOC7UnklSs94gUFqyacnpBckGofZEUYoUjUkywmsrpBckloQ5E0oj1ERFvwX5QTi9Irgh1KJJerAhEfASrrZxekFwX6ihOzhmFSDnB6imnFyQ3xcqTcyJSSbAGyukFyW2hjkWyCxYLkKqCNVZPL0TuCnUikkuwOIDUFKyZenoh8kCoU5F8gsUD5AfBWqqnFyKPhDoTKShYAkBqC9ZGPb0Q8RPqXKSIYAkBqS9Ye/X0QsRfqAuR4oJ5AtJQsE7q6YXIM6Eu8/QEkgDSVLAu6umFyEuhrkRKC5YMkBaCdVdPL0QChLrO0xNIAUgbwXqppxcigapRUbBUgHQQrK96eiESJNSNSBXBUgPSWbAB6umFyDuhbkWqC5YWkG6CDVZPL0RChboTqSVYekB6CjZUPb0QCRPqXuQnwTIC0lewEerphcgHoR5E6giWCZCBgo1WTy9EIoR6HOL0bLIAMkSwserphYhDqKchTs8mGyDDBZugnl6IiI3xWaSJYDkAGSXYZA3uRWyxXoY4PZtcgIwV7HcN7kVcsV5FWguWB5CJgv2lwb1IoBztBMsHyBTBpmtwLxKK9SbSUbACgPwp2CwN7kUi0eL01AoCMk2wuRrciyRinTGUM6dWCJBZgs1XTy9Ef5Dg30CinPvqHMEWqKcXIhvEvhYj4iPWY0Q59hOsg3p6QVp3BOqVEVKM/UMEWgvpsSTTPpH8+6unFybnWT23urLFrByGYQ/keJR5po5ir8YuyPEAwZF5QWYeNkGOp1k1s5KMWTKbIMcrrMpaXlooq3Q2QY73WHlZus4qq02Q4zNGEdaXtptVXpsgx2BG96wtZFXEJsgxktFBa6NZfWcP5BifNaMl1jqwqmgP5Jic1W/WarGqaQ/k6MWqvbUCrGrbAznmZlXNWlJWjeyBHIuyyuW8OIKDtFb2QI5lWGds47hwjVEneyDH6oyeurq4XYx62AM51mF00pV/GA2wB3Jsymi1K6MYDY+5z5HijGwyzcWNswdy7Mmomys1Gf1uD+Q4mNFPThQHaTPsgRx/Y1TIlYSMFtgDOf7OyMPl1b1l42sP5DibTaDrq7vKZp09kOMSNhecSA7SttgDOa5ls8m1BWz22AM5bmczzYnkIO2IPZDjQTb9XGvP5ow9kONpNg2cSA7SLtkDOV5h4+1afja37IEc77NJ40RykPbIHsjxOZP3LJcXxOSFPZBjMJMbTjQHaUH2QI6RTHax2Mkk3BbIMQHbA+48J6KDNFsgxxRshrIYyThtaAfk6MWmhRPRQVpyOyDHPGzKs6jBJp0dkGMxNpmdiA7SstoBOZZlEvHp+ogO0vLaATk2YvKA7QIDmZS1A3IsyeQwm8tMMtgBOaZlspDNWrZzgBi3HE059EcWLdl0YXHXHsjxAYvUbHKx2G8P5DiawTnWC/RjuV/FwOVoWndcq8GqPsvrpk2QYxWXRrFf4ERXPmSLgctRtZo7rJ3nuL5Y11wctpUxYt5ydK2Wlm4k55p5v27F4WPE3OfINGQbHt1uztH05PuiC/nJiHnL0bZynvtC8C/8F9gt7MtXyPRGzFuOvJW99sCWxeJTXF8cr+JlcyU1DPshx/+3Wd/8ZwBWUDggKOEAALAXA50BKkADQAQ+MRiKRCIhoRGJxLwgAwSzt3ujbyfD77c/ae03Qn/rzFP/X0/sCB2/lv+7/qv+J//9wO/cf5n/Af4D3OfB/9//ufZJ/BP7b/yPz/+cvBU6QDpk5A/tfh7Ink1OClHfzv+h/iB+TOqgfiryhB+viA6MDYK/Li/a/xcvS9DPedenRfrL+B+a3+U94Hl3uK9rfdv8V/xf8Z+4328/1//H/ierHsL/zfdV71PoP7n/wf73/l//Z/df//9h/9P/z/9f/jfh3/gf8t/2Pzo+gf+u/2v/cf43/U/td9Yf+z6n/3m/KD4E/1P+//9//Vfv/8sn/B/7/+r/f/5V/2T/Wf9L/Rf7v///QF/Of7j/1/z/+Zr/sf/b3W/7L/yv/n/x/gS/lH96/8v5//Mt/2P/p/uv91///ph/s//B/+3+4/3n//+U3/Ff+P8//+n9AH/v9qr+Af+31APT/6uf0D8kv6j8SfmH6z/kf79+3X+F9O/yn6V/Ef3v/Of7j+/ftR8h/+r/nfFh6d/Yf9r/cf4D0V/en9L/bv8p/0P77+6/34/oP9//jf3F/ynpP+6fzn/O/w/7v/AR+af1D/Q/md/iPoo+x/63+G/23fSW8/6X5h/AR7efUP9t/hv9J/1f856g3/N6F/pf99/53+K/zf/e/1H/////6A/y3+lf6j+3/u3/mf///1Ps7/g/+/yF/rX++/bj8oPsF/lP9k/4/99/zf/v/2f//+4r+4/8P+g/2v7he7/6e/8v+b/137b/Yh/OP7P/zf8d/qP/t/qf///5PvE/9v/U9/f7kf/7/efB9+xX/z/3IymaypB5LQqYZrKkHktCphmsqQeS0KmGaypB5LQqYZrKkHktCphmsqQeS0KmGaypB5LQqYZrKkHktCphmsqQeS0KmGaypB5LQqYZrKkHjL8+UT6tfC+LluplQaiFISWTyu44O3D4lBe9sEyFA/FsIfKVMM1jgLV1/5SfKFD7/UsLKbRmwf6yBRCqr+yBbDCrkHxqMauWkurdboLCu4fVVf2QH86Gdn3SY0O9ljGhekcThRpISWhUbv9Y7UY4OOU87LZtfhqJb+sUqOKkHjBp7oACnDFrukvPgGz8/AtNpBEvVqqv7ID81YdqMcHHKedls2vw1Et/WKVHFSDxf7/h7I8y/nJm4E+5hp/UfqCcCfiWhUws+JGfGV0e+Jlrnt2qqqKBrvYC7hFOKkHi/gIBW+IQPCr6L//E8wIzvpNdUHktCfvwhld8rT2NyHNleDLOOsJpYPxBVB5LQGmjRarrYDKigTlpui4PjQfdEw8tMQqcZ4Z7rn99vkOPGWHUqYZdLT6szOPAgEN90Yf+O1Cl7C0gi/2hfE4vW9o1LTDs7B1ugQhN5YAHYvGxCAWmnGcKSOmWADEovji/E6ur4tljCEGd8AaB9GVhCBfLAD1/ZAfq+KYz1M9Aa5I6uYqnsP/h2fYYpucwGy2DkgAv+WeuzepmNDb+yDnIXspkZRv7XPS/v3QOVnnFiQXtqu2mzdHqqveoKLViLDKFJuQeSZLE0UdEeZPIivao8bLDTrySzUbUoDJ2IyRuhR6ao46XEkAIeSyV7yTUm8iJQ5e4ONYfTlrIEGuMGfcproGGWa6pyWA0M1jXMoBYSII83KM9RomrFO12w5S2vSr6gzZ5m6FHpqjjpcLVxVf1SfEjSarIeZ3rZIjbHn8oYqf5BIc4BAjeUgaeNVf1RhTYdSvTJX4UwU8JkVjMoPnmcQi16DD5xUgWhW9Z65XXBv0ZdPgQGua7AvIEyOGlRUwt9/regOe6d0ENzqvlXjAW9c/MRtJD6qr+xh5a00lhBbVRfPwJ8T7TBhIkE0KoxBwaucHt3/aUGpLLK8PQDbb+qsrfQlocYwrAzy9CG+aNSkJJj5HKFD2pzW4eyuZHxFw5HDYJJCgKLvpT49hZUolQw7MOKRUlySIYzYCyLTc61WXzjwDONIPJaBuCdmLSUv2rB+CO3L2pXwzA3Fjgvg1X9kDCeYF7ztg7rmvKOpyXWFJXqmpXF65HYqFIRefPXRPoQe1Ki3mpgpaik9w4Lli3jupWKhSEapaCcBowY23tyiP6mX1DPI+1EVK+KCz4qlyDyWTkkaCPAhVH5uxhmOfsePOSNtGVVf1QuPEAMlx00VrC+Y/PAAggAkVXlBipB4013aAlGikfi/tZ3AYgHf3XDD5xUg58z6I0dIyRmFhJXkdQvgPmAQX/5xUgWnn2FtH/pZaU8YCfyrzqvBYeU9vABdAytAdpAIBRXlfhVlZ/pqQYc+OQnO4Dwsl9mv4h84tvp25kdQwc8bwJRW0Mjm1KY1V/Ywew+Lebp8OB6MjAeGZz81lYcPv+lDioUhF6ptk1sex/oQQiS5fY5tTK4DPn/krk1Kqv6iqUBhK50SSu8b+6zsX6RYYRNe8N0pR5qiVB1gAdi2V9CRVJH8srHdeURt9O1BcTaxISeP6MdYAHYnn60zzhxKy180gA5J1Efxxcq3GKiFNlfl8AHhXFfg19V/Ir26AUIvRqUn1e5nk96OEdjVCkJJq8mYJCdlHIsQHMzDiCSEloF8md29ISnryUh/rByXjt7pLWVIOfKEijTePeDfFYHzg7zB9sqq6wAO0AhmXZVv1K85ctLI1YnPP12tkuVtA3Y4m10i0KjzcM07boAu3AlQE4uUkz2hYtJI8LlkahyTCUKQkmkfCuI5qIDI32ITWJAv0Ha5zDio7OxWrtht4AOzzabqagtZ14ZTpVkEjgkz271AZKcMn3PVZaS+cVGAK+GLNT9odSF9f/qJUT/b/WQObXHhZLRbRbvu6fvPR42UZ7/6iTI2ajwsqpcFLffh82oemfcL+YUw6NYqz7Cbv7VX9i+qMf5AyqXe4FfuRQ5llFwtFjobXHhZVipnZCS0KmxANQpCS0M1Yc4qQeS7ok8loVMM1lSDyWhUwzWVIPJaFTDNZUg8loVMM1lSDyWhUwzWVIPJaFTDNZUg8loVMM1lSDyWhSSlP+12/T658HgzpjV6KtAytCphgLlrwVBvu6zo+f+XQ59n0K3guVGGGaympvEC1/u4+HRbAouqJLW/nwy6geD249vABoN2dK4kzN63gBuIYaGDkGtpApQOB4WVRbek56Sbn1IC2D4MjU8KMM/p3JLPNKDfaCjSEloPH1KxACyQeQdpKtUbdGpM5UH0Sbbb5IM4qQdZHAKIsMDOW0gPiiVjPA/MaqXC2yHbFQpCQhnASAfMBMTkz6hvg8Z9O0ZxdWe9G3C/TDNZSIC1avrwwuaJJQ+SFzvjEJKKX8zAswWVbUP9kHklb5gCuxCv872ClacerPzCOoiEvo9aKSxz4APCtbShWXDeEhX2PAyKQ7A4iumt12kYAtmoOS0Kl6q1vhKDcYn1Fjdibt6NhzHYhCZ26E5kke3f9t1A9yNky972og8dMfB68vPYXlniBlD2Rj52O8vHApCHnbwAXCcyhlHvnqCFez0GeyFIeNp5qb5OO+TxWCERiE75ND7yWZG7ONF5GcOmi9sIPb4xnhuoKY6RXKLFnN81ISse57aXJofeS0CsawmFxhlW+ybgaDhvM1g5ptAnFzN/Ugr1k38cwIHvUVMGZTrCvi332tgpdUwpbf2jDJzveIS9OpQIwSD/udEyFDIh5idHJnUHwXx6P9kGDsBAmsmZ5TV+SaWl0hrAY9Im5cgMc0PL2AWyDHuFTLSlazUNBNMuP84p4GPUPbHJtxE4fyfca2lbeP4dhUUkin/4yN7Mfo16HNnz0YcAuojO+j27+VshloP+RaKQIfJ1Pz6cMu8TOl4MQOsW6zPj+bEPs6mvhNbpKIi5QpB5RV+gUyHSBG1AI1mfiJM8IqVPqbCyaW1ZviuSu6a466H1frSXziqOzma7gwy5OI6fss308SjoDM1lLVRk+lhX5FvootUT651fH7ZUg8lkQ67lXfSqiIbsZ3EybH2Er5CS0J+ot6hj4iVi5ZR+4DlAkmygeFlVJj8s1Yk8jkh0zySKIFVn5xUg5dUsjPeIGPJ1nKKdQABd3aUqYZrGyjQLQ7EDbgCCqr+yBQMgs78bsHsRvOvDyWhUdhAK0J69GpCQlGzbyWhUdvRTehc/5NX/1KQktBAIX6wdThUOq/sg6T34QFUe0De9UHktCiUbH6fN5Nq3+W9t4APB6P6RzYjJeSLQqXxECi07/YO8/LdGPp+siWhUwy9mKyoQ+2oiySB2p4GYyKqv7IFQf6IWWy0/bva0BlPLL+kHktCg7uZkO1H6secpqAKdpyiohSElkMQj/8nV/1DpVxtLVRo8YKcVIPF6121S9nceIaZydem3qrYdvdV/ZBy3Pfn3dTOVeaix/w4Z6esJLQqYWZ+uaLpm5k2pPblLShW+owBzVVf2QLWBcr5kXvKbMB/ZNumwsqpiOqJH5nkLmf+mbktCpfFTHVXI7QljrL+uypB5JsXHVXI7EmGKn70g8lmRu2JhQpbuQeN2vx2ftnwrT6qr+xvHalObEPTulpo3RoTYyCuweyDyUpEshf2A3BxrgQa8FqNrquPk7KkHj1fT7uoFrb4/FX5l68gkrbSiFISTWWgPHyUi61y9wlht1QvNbRDMWNSDyWTmgdH03qBH5g1uL92s0IE+IOqmM/OKkCx/tw4ZZt9wkHOTwvZzQLPeCG9Bs48LJcsVALXv5TKJZ0+fbBew+A6kQgmp7IPJaWGefOKkHlJCpHktCpiWfrlISWhWBRg8LKqv7IPJaFTDNZUg8loVMM1lSDyWhUwzWVIPJaFTDNZUg8loVMM1lSDyWhUwzWVIPJaFTDNY4CvLZHxeP+7vSziPs19sfYkJNhZUr2CySj7UROEceD68Xq1KVK2PsSEmwsnwbnsNyw/6otBxILDA3vs9coUT13bP5Q8loVHwfNxGSQtVuEaFCUU9urVOXtn8oeS0KEJK/JEvHyktwFUDwIChHEhfBTvJgMHt4ALsqDBMVUld+/5bdNzIMGv7hQkOX+Ykrr6ahUwy9UJ/JnUMdypjWyMgLJeMukmZlOMQSWhUfB04PDZpuTWXIgZ9DMBDeFXdxB+tQzV61B5LQoW5a8vJ92jNB9T4tkUqH+P8d5afMOdVV/YvXOwRdN7YjQyl8zVVV0MRVkubGO8viWhUvhQovqhdeiLXLyfijrNX5lqZ1XM+3KB4WVKDcUUGpjI77T++OOy4kZzNXDwP/N2oHhZVKYNgOPFJrQ69RE8wDdMlCikiNXuhyYIe+KIUgghOYYFVIdIl2h+GtQ7ZDi0JxZD3hnmP0TvVOJG+sAC7sl3BygO5FAOjiJWrJGTve8kRW77MoW46k4rNzNoYQUWnavgAvAOZZBrSL0FLKcaXP+i9HrWKvdHIggH8a5pX6LF1X9USTBRGS0Ul5RUFewg1lE4rZI8iLUVW3KXRcNuuBKkeMND7pyyaECkHjQdrFoz12UkAj2OrMcVJJ1OhY8Gh4WHQmuVbtGLOgfnt4YNxVydNhXEzvl9tq9pb4BEEZJV2wPj/SX+c9/V82aPXcDA2mjeS4tTvJZOl0HIqo6yMG3SSqgC06WqbQItwt3LDoTXKt2jFnQPz28MG4q5OmwrhwV8qWZ7e/4X93wx/CwKW+E2FcRL4TJBSgS4HJZ/Y8ItpqqmGXq+h+3sLTFvVDuAnlAhHTJAeFcOD4H2g5dm3xiFQnCYaxbqhUvnRRW42TaZZhC36cfehkl0IUDwsqpi2QHHx2xELW+J1L2KYdQW1A8LKqZCkSKOr+BD5//69NOgsMe79RUwzUud3krmDmIQCdPL9CLXdQDkHktCg6zesd7+c4ZClwQxNyWhUvlh7Ywagrs68uD/HIWy5B5LQoOJUTXf2Zs8Sj8ZVxmaypAtUhX8sf7fAnM7c3nvnEFVX9i15ji5n1owmNQzWVIFreWfDeShc39lSDyTZWcEaiLKK8Jf5xUg5+8saj+KZW8loVG47ClDlULqeJiDKxMb34loVMLP98q9Vm7JzzmKoF0/MUpCS0BvWFMA9+cNK1UzG2oXVf2QcvtScmI/GRRT5k9aEnJYRQpCSyIIPVVeAWOJIP0HnX9CxClUHktCfVm4upuftyG+Wt4IIAPOsqq/qHBsaApCNkvzrrglIqfWDghVV/ZAbcC+ar/xY7zixmt19KYZrKUyZv9LbXXVTrcBZUNfwqQktCo+5f/+i7N9IHE8ZiJ/KKZmsqQdBs/sjIX93OaE7gndSyqr+yBenVJMiwo83xlMl5gs5ycCTYWVUwv33ufOBX1AbgWbwte/fZpLN6CQB5LQqPdgCFUqjeAtxqf3kmsN0FApe04rt4APBxsNHA3C8wEtVft85RuFG3IcZ5h4zNZUgWkUfq/dC63h3X95JrDdBQKXtOK7eADwbD3eUiD6X8nmqDR+Xsipwlz7zHWAB4NnB83xAD8LHRPGJu25C/KHcOeXxSDyWgTSlOacxPsfbe/s99//0N3xPi/exgYqFISTH73+UtYL0zcUPFF8tW42+GzoyNPCyqsGvbqr+yDykhUjyWhUxLP1ykJLQrAoweFlVX9kHktCphmsqQeS0KmGaypB5LQqYZrKkHktCphmsqQeS0KmGaypB5LQqYZrKkHktCphmpOkE3gCbS8A8nE+rLA8Ht4AOzYW5mikeFUZpL9vY3ijodV/ZBzsSIRt/qK+4ScE7j/tjlSiphmpOytpjebVFYrJjKiysmRNVV/ZAd2UNV42R1pzuVUzQhGxFC+uvfXVZwz/ZB5JpfBE9d5zEZWWq1a3F0zOmcnMhC/OUpCS0DTRwrdL8PEOVkRgO07ZYjr5LmOviD3dc+ADwrhywawP0RlVRhYeOhsLbtmPaCt6bwc4qQeNMdxImuhr8XfiS5k3ZnpcOKep4WVVciUP89lgzikaFkzasnPZDgDrsXnyRiTYWVKoWBhr+q1gMajaP1/6hT9eEOyDyWTVefz2WDOKRoWTNqyc9kOAOuxefJGJNhZLtuD5HdJPAPcudsqsw93YXSaD9tNoNIA6kn8y1D1dEcH3odISWRKb8dJ2LMLYfBYXaWZWgC6HgdjuzfL16cD9zEmx7ByZB5LIlMhXCvhVnYffxXml3oC0fLKgzzuwLt6vKifH5w+lsg8lkSm/HSdizC2HwWF2lmVoAuh4HY7s3xfi1MkXZZs3ZJIqq/qL2+Dd+UwuWgr4PeiCnjjH2Xjy7MyDWfE7WklaRljGVMTonXxgeFkuvm8T0D7Hug5oarSuhdr40WLqGdAsXlGfjUfPeotvvIRWTipArop+WGB8ZMVqfwTsK85KI6aVaCdQX/4pquf5e1rXbJdssqq5RSqls3e1cAad2qJHVveEFBNkHnFhbotU8gtA6jXr5ciFUKmF07Dr/SZg9PqHVsc8SrPxLHxjh5LSr4WVUwfJI8NJp6i1wgLJDc1PZkCK6L2O99zsqYZfKs5ucVMKIFYvckWIlMO0JoHfbujZlvt1FTC3lH09uk09Ra4LqvdtfqFn3/r6Y14R3fFQpBJvs93oQV5iPcfOVzSswYw7GkRql9zFPRRkDNQqYW8o63RnQMjQhbH5KX7jwl62UufaeoY8AB4V2FfFKjm5etyT9slsQWijCLmS8Z59RxCp7+yDnyjrdGdAyNCFsfkpftPmIGKK7s1rfxAktCgceULRVZqcjCmGbW0OUmHokSbLPdAA8K4satyIfGib7+Mdt1RHw5B5LJLrxvoB5AxRrsLv0V4MUnjSsB4VxY1bkQ+NelUteOfX1X8rjwslyFLoFx8Fh9AXh4KQksnJI/eQ2UFweoPgNDU6yqrkvJsICMnVwz0XPBGfLAA7Pp66UXlwP1ZP5pAhPVVf1QrQ2sWNmhlHEojQFNez7JEG6BUwpItCo9fVKCj6Lw0yz+IArd8VtH/CxLfU2RcDuaQksnJwX7nvgaQXJ5YIpZgOBo5dmyRtQD3JypsLJchSWNbcF9N+xKFgIJDUz0cRLY+krGV6TbyWgU6YAfwHdqdeF0PfQo2ubSfc2DnZUg8ZcYNLVwT8HOOChX/nPSosqPxaHlPZrEoFlSDoD2MUbIVGVDpzo/CV+Bl8KhEdyG34seddlSDneXJLs7QRT8raf+P9nBcukijrGmz6o5WfLFoVHo27PZRgvQXUzAd1i+r7x9kEL3psucVIOgSBHNgFqVpe9oAa18LJQpCSadzV+6h2iFm5u/NsEyt4AO0SlSqq1tIzRyUvkuYTniqQeSavJkEDT7Z/NG1G12YiyuMNSYUgBEJFoVHsCxcShes+pBc+dIKKDIYeXDttjXSLQqPX1UcpL6pv6ugxBvc/XUO3/OfUVZAA8K4v8R8eanVf+fxLt6LcWNlMOT5WOrKqvzZLIVeJJeHiBK3Zri2KgTZz+/ixOMINoVMLZpCGJL9k4f2I5p69vdi5f8U9IzeP0k6FISTHwvKMcBKtxRAEu/nkYrjPrdEcbUX86HVX9kCZmvKMeu6CVq2mXfz/m9CRRbSyYbrhnsgMAD+++gwAAAAAAAAAAe2Dh+SDmoq8XWWbVaty0auQAdVBU4pbHinGskdo4gQqJX2UAHt6hNIPiYmtai2uuqnVf2ysV2cnHoDILPUMFjNnJYwB8FSZxuZKtLmXmSX6ByB1QIDs4t/klTCj3PMXWHGZWa3QrjsbPH5nNKHJQ//s9SVslL3bOVz9TmagIWRzfGCwUmfm+Gs8d4rDo1OC3fqkAhgrxQVrlfGBqJsBEK6XIB2lejb+lZd40w/NVa/aKGP3vwmcrvvqBwSVIpI0zrLBvk7cd0AEfqTNXem/DWM2tJQhN0ecNPns0Cdjo64wRsGe5cKJnFyEl08aMnBCWMYSpiMpZl7V5H/cD98C8YMEz4Sd9tJQYn93L6ASGIfqWLtiDL2x4ifRhkT6CpRCBj+829yduqtgaqr0iUCJwdghF5o8GflHLkEhvrfpW4gidhlDMWiKtXZgilTMjF/W7zi8fMRVWt+A9ZEngSRPtI/7KCbXbC5xpvPqpGAkhyw1z/hxSEnFEigaD6VweJkZDo7ZHmaYLAxfSSr4c1b+NsVirzDgjgdtKkhb9Rj29FFwC76Pj2lRJFtHIXequf3hCGfXPlWo+ur4wFXcTkgg60G0bjECzrDnej37nuWdxxxQ60nOzHCPsUgvEh5cvufrN7rT6T7zuPKVLG34/2iAIqlw5GoRszk4om/pQcFHo7Ed9a5Yjh67sMYfd91D+adZ2rWF4pentaVLPJMr4qX6moCKs3DXv8cs/FVHlOz8SbEf8bGq6xAxl7iV5nI2uJJmLzEYxktxSICMQ/5JCD/19Ijz1jNQq90ghJhPaN4nQlr1D4Ug+cHidMDfdu6CXlozzpLoW8TQhtDWc/6rq3+6ymLC6yyLXl+gp0wgZr0ggcpob9xoLqOQBpYQlBF0xIbPPN5DkGCWHtA3qsNA8WvP+C1kdSVe+BFmffHGm9UkREUyraK7GxkWAokqXA0mxLZHVzutWAV1fQPlN4XjQSEeyk8NoTWkR2kea8UlTKTqpz4WUoUClXL3tVnD+eXJidkKAoRQuvGuKLsCJCtr+p/Paj94JrklGB3PVeuMOLhVvXRXbUcewk8kFW+Xf37U75I8JhA8vvL95CsysrhPFc/zM26BR84197vkly1fVWYpO+OGCN7q6NG7UwKiIdO3nWueln6KK9ZOQDOFFBqWD9DSoAWj65p60jN/lbw4yvDPm3Pf1iqiyO8HYXKmmGxSNKn/JaMGzg0lD+sH5SOIIuDMI3952xYZ2Z7mW5UOYAFCwKxauZjVwh7XiVP3ci0P2ctze2JUpYnHpEt9WeuW1FZf7vghTdEHhRIm4MhQg6PWGrRglSzMzpA1QWhf0PKvVwUskoko3tqEfUBYXXul2zkdoN7V43iezq0hY3MfamlTOQQY9rZqohFwHviiX9uHLA8WvKhhMN/8iIG63peW+CcgsvlHCERh5q+zSs6pwgzuQSqMwnIUfR9/AAemBwxGUgqERrhLAF+wb9oKwcm6BOLA13pBA5TQ37jQXUcgDSwhKCLpiQ2eebyHIMEsPaBvVYaB4tef8FrI6kq98CLM++ONN6pIiIplW0V2NjIsBRJUuBpNiWyOrndasArq+gfKbwvGgkI9lJ4bQmtIjtI814pKmUnVTnwspQoFKuXvarOH88uTE7IUBQihdeNcUXYESFbX9T+e1H7wTXJKMDueq9cYcXCreuiu2o49hJ5IJptu3DVOs7AJqJU7sf8w6VAweMoGe49/nRlMeJCwVVbXw49Nzou+ixNKPqfFVIjIMYzJ5yCZYZ/i8MjRaUbYuZtD+68o/xLKcBJ8mYe07a+pWPspm3DR/sVm5mt22ZAuOzhX0s5TG23TbJXE7kLl/cJngCIaiSb10fz/2UbL8N9iARhLvKfUEpTs39gX5gW9RlbsiqjQBsHngML1bhsFdHTu9ZK9J5B8hk8LtzlEN/qRA10HKUlmRoBjx/4kavV/GtJBCe8pU089uvzMRMAoj1JyuxwLljIDGxtwMl648fLX0BVGCdTizygL2oJlKXc7wqCxS6DtDXP6Mm2vlHZ2vvRloMMobZfd/DfPtFbiw/xUe0P0D4iZp/uoetWnBGZjWHp9LmSiAaLEQLX3l6zDqIleRin7JHr63KqTjYVvAZ0FpBs8BxArO6nYuyg9uZ/SFmldBvrz1MjVYgj4mv69M6i1B9cDSyQPMjMaSl4paNUZB2Vrk+31SgkE17Gdz4uLCOAnXeMtZW9Vb2Ah/BG5UnsGq78p8axShsK5H14YV1yTno9a9f/fcG/bMlXcLhG+IiTk5mGzJWJtyzVZHzWAzfGu+annujsotZoN+7vz/fWRgyf2cLx08tzvDcI9rvw9sggXEfwpYrgOgQZ9WkDEj17reCj6BiX591m1JMcCI7V8oUBqldbdnsgost4dFg16Qvmk676jYI9rO9oVcPC6F1Ef/ayMA8Aain6wnKO8qta9KXkCBzmbz8T/UH8T3wrVevHEqJSlPZoihsEj9y8r+FLwIsEhgmznTYd0/kOC30v7gEgcOE3Lg5tSEngN1kHjqHnrjDkYYEskadq0lP1iFGyk1RV9G32yQYb3c1jhkneQsLDNpTNDMjhak6njzDkPco5GsBUtteHGW1X9VGzPYyVaEn3P0Glv6sUcWSp6HUNqkFuPKma64xX0fdpBNM0OHHgytA4sPpNCT0A4cIm6RkET5qzMBn7fzz7h9i1Fdu9+SVH8k9TID0/UkgXRD2u0ll0oIyWjkJSTCSmzGxs7TXvkW0rzkBib2uNn5oInQgUPGny6F35pjPnXUAOf8uN9GDzoy80iwMi3ulPNzAIBl8iJrPEiViPnVYj9XIsAfoo+vL9OEjL8EuMJ5MlEd4RUVaqZCdh6uion4huvsSFfxKJgtMA0+upHz8XGEGzdOvLb/hgJ9C8sipIVCnIC4UKPp3jxed6n8UbcR4aNb3phfd7rPW/e3lSoWJAryX/3ejlDyfKOHwN40C9+8Zzg48IDWfVn8ytTMosjm3CMvK3QWGIuzl0quWqK6LKyUBww5vEJPPh8d2tza4tqYisqe5xssFxVxtuZQVGVFMhZgbxw1KNEu3H1YVSSzOKhAguhlsoFo8vihhRe++TjHSHkxfzdrJWm4hdfwsR1M4W+wJBNpuK7/CGBqQ8woIxBoXwWjlSOxIP434Qc3xqWPP/nr0bSm9pFX+u7UCcyCKAOeh+UHgS5/QkfIFcNz1SWZ+wJql3nz9gSIrxe0KHDnLPW8Ey/k3dGT3XkAmvS1U47bwTz3hFp7Mf7ArL4J2hriXDS1llCx0D1/mSihG+rGNE8cphVxjwxCmGo5823dkxU4OZDfkg8yRMBJ6SwUXzVmnSKj+O+S+Jel4CizqqJir1cBL7e0vCpz8+bScZa9C8QYH9Cf28/F3so974STfE/O2wxUI1yH3a3mFQ44/U5gGdNRsLRjr9oZ1BN0Xbsju6K1JW7z2Q7BhDmeetXwrw9YRNg4nlgvQ6KwT0qsbU24Fa3D0WkXtOQK657fRNoT+NAfYCl30sinrGMcHEEkUywDeQjRM7JW8G3wI2nY/SUB5RXaOKU/ccXu/U55PfLvWNrPf5pT4ktmbDIzzYBUN3839ST4W9+u47+10+0zVjo/hOLVFx/Uoda0at0wonMHeDs9Shfh8vmn2TSAjZEifm6ccwTHe0spDoCzK5n3lzDGIoRQ2hQ8peQhiJLOorTKLxHjTc44PblzXIy+ITK4Yz8JtyV9EUCkGklCbKvtHKwBDS6vr/PPgW6bxG6IJRObQ+zsoYDppu0RPvrXA66zR2GV1WvihcZvXzocMTB7GpYA3YJ5xBJ36UfGGRH5LbA7EBfwSB/PeBrwjvvSdG6cmhwbUBpLVb6rKy8y5wW+ejuaV0KcvDE9vkR2EDbqTtrdoNzhVsYkCYzY+lgqQEz5DhCm/8/Px65PSjyZy/nNXWHe8dnipRgwzvyz+7gsTuOhE/ENOaysNC64eVvmlhLCxVbb1JTYHnl4lqkBtYILHdV4geINjvHmJPVnawsXayOisZZ0PQPp3wamrqKe9vR+pHthTTa/GTIgwu501fdRZkx9zbKQY4ckidkQdt57RXDxXLh5P4mQ6SbfRCZpRV+TjnQ2f4tCbyrQHhE/wIgmy8UAmnrTdj0nNGjQ3fcSaDW08pT1qUwE5+Y2Vb0emAKsGGSBl+j9/BFpVLGVfEikn8hv5fKYExba5+PFOid18w1+xooMDfHM38HLGZkCYz/eWOx0oCX/TNXTZD046McDDiBXSbpfsvTKFYjr5KZKfi3LdNZjTKHu37BZx+4E2d8yTpz37j9j8YsRcJNtM4lnCWVGBX+2dAONjJEGaO8dEvI4+CxpMs+iwlKvPrva2Lly/zU+CKWcUbaijUl68dJcHH31HxBCe+NrtAM+f3aESvmPQlG9aniG0Y2PptHGoncFjcxyBmkQMHBK1UhM//ylg+HjX7E5GkNhZLICBhhOqAMtyKZwAOqJmZA282gqc2uDMX8Y49p4ETS1b9/xixWSVLLx0297w3m6RvA9DMsgZTh/pIdBcHsTuyI/oAb237jv7+3FLF0AzaNb9e0HzkY6A+OYSoo4v3MNsUbykQ9mk6RZgtvz/3Ymxl/rcTjNdAeGvW20AEyW/9Y1zo8gof80ldvy0lEJkTuv1V6nUt3SPFwSQ3DUxLrOZn0Vu8eMlTy27+lANGgATTOzimXMwyBUCN2vA0YAXtlw+++IXhDvqbNqlWCL6mjlIxiZxlhNf4ds7sdgD9qH6LeN3sXa3d9Uxuuf9FHhXsvWYSvKJvXbX1rpeh2ZEPr6txSD8x1Jojz9HQf+8smEMUrSqIktNHFbU800fZi9r55OLdNR3fWCF43uMsBQ2QeJRTWW0qCdri7BHGNj4LP5WVJeoJ82RVpEhShJLHDB7G2EzG+/seW4TUbX+49E+AfxVsNL9n46OE+uMJtKlb3lafJM4pZKuU6ydxwp7nHOShOxyjslyIblgBNwjwrxqHyTj6K5JHjQ+F1gS5fC1ShCAAXMHS+2gTndRtSOgW2GCSsul2QR9MFLkpwMud/8q7M4VOmC1oe35XM+xArf5K0uM9FoCuCvV9sWEZ+VXTERAWTkT3DF7I3m+7WKHPzLlHiMM6bmHBi1QJeReLoXmjNixpu1uinId/tPfjMFCdn85eUhXoUcjUMj5bMcT+CgjL9SOALAGP+Bqw/k72tjtv72mAU1vE4s7Pufg1t9hkf8cyFDO3NRL/UALW7F0mOBWb2MgxV30Tx+w9PWi4s5JWY3CeiO+gKRYUMmjjxEKI5z+MIdnt0cTBVz8NB88Z4wDx6w94WN9JpqUgtjs/6McBEj+ZpFgRxy9M0CjgG8gqBZ3JEaPa1SHnpvTwtbz9qSmBUX5bnBoxg1UclbYuHSUiyUB21zq8XQZdgu+a+KKir/XfA/9XlIPZu7ta/4HJz3MP1R+X1YgDURb7lXzsk6gVLOEbUEABLiUktzO9Ym7yPcOFjooNKw+npL7aY/z0D6d8Gpq6invb0fqR7YU02vxkyIMLudNX3UWZMfc2ykGOHJInZEHbee0Vw8Vy4eT+JkOkm30QmaUVfk450Nn+LQm8q0B4RP8CIJsvFAJp603Y9JzRo0N33Emg1tPKU9alMBOfmNlW9HpgCrBhkgZfo/fwRaVSxlXxIpJ/Ib+XymBMW2ufjxTondfMNfsaKDA3xzN/ByxmZAmM/3ljsdKAl/0zV02Q9OOjHAw4gV0m6X7L0yhWI6+SmSn4ty3TWY0yh7t+wWcfuBNnfMk6c9+4/Y/GLEXCTbTOJZwllRgV/tnQDjYyRBmjvHRLyOPgsaTLPosJSrz672ti5cv81PgilnFG2oo1JevHSXBx99R8QQnvja7QDPn92hEr5j0JRvWp4htGNj6bRxqJ3BY3McgZpEDBwStVITP/8pYPh41+xORpDYWSyAgYYTqgDLcimcADqiZmQNvNoKnNrgzF/GOPaeBE0tW/f8YsVklSy8dNve8N5ukbwPQzLIGU4f6SHQXB7E7siP6AG9t+47+/txSxdAM2jW/XtB85GOgPjmEqKOL9zDbFG8pEPZpOkWYLb8/92JsZf63E4zXQHhr1ttABMlv/WNc6PIKH/NJXb8tJRCZE7r9Vep1Ld0jxcEkNw1KIfhYmYkdTc27TQe5s6aEecCLURLFkZRfB1nT8Txb5KQUFlED2Uyxc/t3IB72ahln5GzDr6l2Lm6WcOegXVp+naWzrnHeB9oPT1E2vR14M4bo5O3TWzbXt1D3NXshoiYJ2qBPahzXb+taEkNfgqeliTEbYTnBRd18jGXEPh0P40xrPeVxap1Rrvvia4q9dCG04LxlPy3Jcvk/Raf1l9A9vgeT2wo8iGmZs0qF3xgWhIw8+1n/wgxyWZ+fYsBXohwH/8aZ8GOmTGv6J9L4n7SRZaxT5bUE0FD4Io/EX+OZS+iAhpr5n8GC2SuOBQwKU2k8JXFsrH/NL8TGATU6ConbkBiXPWQCAF9KXRMxFbpuPtfFbYgsiyb4T3BOAF1UsypthN9xRlIQM+gWMCVcS1sDHPhICXoB+rEZp7QHLJZ7icl3hnJy6gzA53FcR/OQ8mxTxYURk+bwViDXXHxVp5+5GljikDSanZ/6zZyZ6GldK87QGubLUlsFvRPHU843lCJaC9QPevRatTbbXCXE3rYj/0TsHwMHUYP96/ysyrxLu6VktKv/USbJn0tXjOjM0paSFuEO2cNIGRU7BJJ3MqOA0nFubj7CbnsKCdchxTBUg3OuMDdVWT5/dVYyHIY0+idAdKwY+tQGaZbnOBsFaCV2g7hH6dVRlU5wbKLyRfyywnvpoUeLmrXVeweLDkJqhzWfBfwVDoWAtBk5NqTqEoBO3k0/ZwAUZNBR6g7bREpekpFhvp+wpyBUZfBHvVZIcGs7PafClewOazJKXFHi88o1GDBhMX6gsvZlnP6VPrxQH0oC+eGGoQuOZnpGX5Nu5SW48Qf0zdJhP96Ulje17cyNvZHzQe2BaOfvx5LaMbpH0h90ZnKpDDz7MQIH4CMQRd+VylBmewAbj85dhDIqdpTSWN8yvlLw1rDw4kaQGJjZwgla7zztcPawkj8cd0sd3IRIc5vrnTEfMuZAsmUI3KeL5dFJa6kRjv3AD/4gS2vd3Y/DdKBTbq5t+Bz1k1BxMWFe53rnc7GIwNnUo3V69FZVKOCe2PQxtqRAx9PrkyqmrlexJbMqcxdPQUzyB2MKYfykf3DEYf1PcsRQf7J8kJ9n0RUc7piSOVC7NsBW8n0tQJfb4Wl9/zTQ3FS/rE2QMqRKc1bXeMQB98MZG0/Jnu+SAE1E7idCgCfUchyPVYGyY5T+nCSTCd7jPcYjcbZyhrURlE8mH57YrDxR5+uatAAWiGfOPeBPE0se8ZirtoZM3P0oUEeUksge8LYAsuZYrAmj+vxp4dI+M/RFDzLiD95tHS0HByB/w1ZaAJ5MZ+wudLtkAD/nj8KlAMurp1dToK//aHXbeyZZSr86Va9R/Jy2Iltuh4EIrEEwkjPL/2X8CQ9hbSR7hd65yfvICO+HWV1vBc+Qy2dT2lypXBgNR8xebiAiD0/e08M3KKm/6NMyyBt67GxiVJmbxevyJ57VCBCUE2FVqCPpAgRSk7p9LEfIOfK1D5/CssKiczJdzAXhVUe7EUDqvzeXQccIJoCq02CFgeK6OpAtR47+EVqHNRHBKzrlpC4Grlw7ZZ9mfSqnp1BnW5J3SgHjCwBMIDVRIVEmz3++tS1F4e0VxxnxH95uBCJ3RVRP3vq0gFiBpuTE/9QeXzJxngfccW60pWfhQHkL/IjoiEiMd8875hZ1VWwj4sxNXqxOYPLlXl9RZI1BdYxsorCb/GBNtaIi0O/XjDlBrvrIIxniEq/xC9KTKdE5YFhHij1W1I57dVMRWRtOSdBDHH+YJo6g+kTIyPzlDmSxVq39/5kHVEbsWpu7T1ELHe6TW9rRUF8SW2lNSQbIHdppJk+kfxpWpzLBdv1cuehAMIlRTqLIFBJey5WQCVrQ4ZDVuJ34aF9ZBaZDZGF9+z3vLls2Eg2F1umXkyvjyZm+f0WpERP4w7DergxDo4K2LIsAGIM5dSG7e9Zt00piU/KJ6UO0G69uHj/5chk7HW6jDxg7YgEp74titSW1gm9tsw/3ovvspf+S28PC1HyN1s8v3UKOB7t8LPagYQHo7bQu7ZLxik+IHS508hy3DdG5BG8cfrZkefV00bBqMyhLpAivW34WukxJmwGjyuTdpyzlC5vKUeHtFOX4vWNxuq/FSF/hF+DEtqjFw5ocL2BPl6NpVZzemKNprgQ45mekZfk27lJbjxB/TN0mE/3pSWN7XtzI29kfNB7YFo5+/HktoxukfSH3RmcqkMPPsxAgfgIxBF35XKUGZ7ABuPzl2EMip2lNJY3zK+UvDWsPDiRpAYmNnCCVrvPO1w9rCSPxx3Sx3chEhzm+udMR8y5kCyZQjcp4vl0UlrqRGO/cAP/iBLa93dj8N0oFNurm34HPWTUHExYV7neudzsYjA2dSjdXr0VlUo4J7Y9DG2pEDH0+uTKqauV7ElsypzF09BTPIHYwph/KR/cMRh/U9yxFB/snyQn2fRFRzunrvXHaQhXZ3aRTxlvDZziHSRueym7RNDvU96/VigHB3q3eEejvteyrLkvfJACaidxOhQBPqOQ5HqsDZMcp/ThJJhO9xnuMRuNs5Q1qIyieTD89sVh4o8/XNWgALRDPnHvAniaWPeMxV20Mmbn6UKCPKSWQPeFsAWXMsVgTR/X408OkfGfoih5lxB+82jpaDg5A/4astAE8mM/YXOl2yAB/zx+FSgGXV06up0Ff/tDrtvZMspV+dKteo/k5bES23Q8CEcAnBoWTQtWlKhbXevPCfSXm6dQxPei+03/CAlDe7W080ySLre4zTEnxtaJzWDtdxirSt03yQ5elJb1pbGOO4PrAK1EqH5I2EQQMY6s7UmzpKrnrG0atEKazdDuSXaun+Giva5Hi3/3iWhFcuwlFVda0/em174Vb0wJSi6DoYIc+RvYENOnfoAhoiPSbdC44ZUuY8aQgOlDDmkEmUhY0MYbCnKdC1wOE8wt4jfJ+s/J5Mza4Nvnqa0DnxY3x1cVsyL3bj2IyGXoBOuDxDF5Es+jCAuRB66gd27yHt7qo/s9CHS4DS+drk4YbYMmKw7ojNEIRFtd9rHpUc2vFvoL/I/I0G8DeNaKPmL+cFehfyai6xc2ovwiS6Ash9lXdChXU6KjCVd7f1aElg3V5JzW/mG8/DOBAO1OVki6c8H3JGEgIry+hRNaCfCnzIrecnSxOi0lG1XIiNr7XZZWw38qXCHaGKo2uS7MVUC0ByaXcrXqBM625Whg3M+hunXvOFrrBTDp/HjQ5d7D972OeEd1xwrNg6PW84MPS4mVOU1KXMSv+vXS8h34SEdHDJWg+UT37vbGax6PVWty5vJWjR7WyiIHKHlz9bo3lzxExVqV2ECcGXsVIsFTXuyx83qZ3LNBhCH/qyhF9gHJNMcgXFIRA+RSaVJez1maKFlKiCA6tK6Ys6g+PruLb2AjXv5OqH7mFJ90j6Fmwwn8XVCNwE+2JFGAIM2RaIGg/NK8XMBFYT6BudEKR41OegSeHhH09vWwz+5cIa0JpHGC7YQrZJnmZNqwU1onCMbxzZaTwC4hhTvHF5lzVE5Mg0vXETVuCsESZRkeNjnucziNF78Wc4zMShrzglp74MGiWNrZeDjWwul4L4Ifm3GQXhn6VyYefK590Bvcg5W95/572wXWPHJcuUA198mQHHzX/kC4/9VBXBK00VysRx+QCFB70FQ3BbLUwQGzlykQbSfakXaH7qvAz4niSIl/KpBiw3QO+3cslT+ARBnDLa0zKD+Dyvas1HAJZboz/W2z7Bj8b6yIeeGxY9H85Rh1HhNB6GkTJMTTRQZzX9qph5U2EtIFOtcNEEs1TTdNgAFAJjJ3Rx3RwOQh7r4Yc90/vATpwBblS6OawlIkLUu2BOMGXg03nQeo+YvgYJqZTBK9LAfglkpprUnaW/acAsAz4kNhWca+LGs3NrNyvfVFIZMa5ffoGc6hLH4MzxPwZ5F9SYiLkbFFPGfotZAUSshVQqsmuitrPhfdvdaL6rBuw0GNVBDV6O/+594oa52tV6VXS006h+NvN3EpaqTjHP9gyR8xb5Qnz5zxmGIE+FEd0ekU1dwBN2X6ESiQjhbCyRZZ7W0tVJHQF6oYf8JAXT9r8RIsP8NDye/jZxgv9OPZdXzu90m6wR3QW5fXQ4mVcTzYdrBUuWd3aH4lZa0gUAqn2nHx/HhEGci1fe0jJO2rl7/RKdC7sy31L+wUX71Gh1l/LnZo2bQibaLPTUzeW2nXxRlZVEvbvQFCNwE+2JFWFW7JrCAtIob8EqGQy5LUVsoBOCgjYbcItfavCM6D1VeQLLde0o6mVpKRU1LJchan3WVd+GhBJtjYjuzhMeE+8LkYhz0Ch72hsbZoea+n2sa1/tBN3jNgJock7vMuEDLcHWa+uA+sIMLvpGCN3Fpq0TzF4ksUDTA6O9SMl5zyHSYvJVMNsJfVSIvDBogzyWUVNSHrrj11YYb778gn+piMgA3nLDT+2L+WD1y+WVL9di81eu2CBeYYdeerX7JtkjelSjUswrr6/9sH/QeLtj7xRNG+hfmD7tQWvcFhWidEx7Xb0RWsC89NRjLYSg4YdP50aEu7iOP+x9vzMaETy1OZthKyiOUrHKrDcPktxA+Xbyn8lePO9gZAofI5ghH8aAwICbNJIuEIDcjLnIecT7uIr7A+hwRzK65aHiw513b0HURh732KogodfoHkNwJCfJm0MzAyhBgnpghBAD81vOTo5ZkfwbcqhdbG9b/+BBrFJlBNdjiSAfloD9o9tlj+Z6HeyKR3dScagtYih6kuloeV3HSule+PPewUMxdIqM1hyfk8YxZqpgJN2UOt4jLXFSy6M/MxYwcuurc4fg3FsWLTjMDxC0Wd9qxRykAj7jBl+WE29axLssY4DvKfr3glJ/AHcMxqj7U/UlxEr4cRpG+wPjxeovk5lCYo3FqooNSyRZ7OV+JVcujAV/iNSArDCAHaSRVE2SA9/wqGO4Qkpm/cKgk03mXri2a5fWsKb4fwwCAsbMyuNWHgAreqkMnD45SoMxBRHGX4uvncizLvp4IvP8qDmjedPyZBTHlZijzwKL/OgVCr22jRHY9rvUOe/WKCz5tNjlq+dKxMB3davOw8qQ77AwyEkTs1K327S+T9DPcsV3MBnyzndG+9WuItS52kpoAJKLWjMlL7vF9gXvHViHVzA9yw348XYUTJhcc4UZ1heqHPh1wWTLY4ZB8SHUVknS3w+TiZWEI1o2RgL/ZmRHPIW6Ofa4euo3DBJoNTjiCnIC+E8yk0x4iv6SVhw64MwkdOLYSV6wf2y6B0JPq3C3j3jutljLjB3a2uZ6VFHl6ga6/om3+Lq5hP42UArwHXkV0l9CvGmbONehgfCk2O8D7G1uE600E0A/9W0VOKwJkEiz1U1r9WDXnTXnKNkVYjQ9bBkMQhN4DX94rIX9Ue/GcqrrlrxtrIGe5CLfgbIghdTf4OphOBpP1xoIf3GcGcOu+8bCEM3FG8vukUOAetJs4lkiNBKw1ns6Ca5Kw1nELUVIT8btpc+Ri7gcyXK/aR7hUhTDSxcEoj10UKQlginf2U17q4MPmwrn+a5vG6zdtRbIyu5+eNXSbrkndoObdftb9eaKuv9cOeLi6itrfTNiiNB1X2bqqUSQhRZgCfxniwz/aJkb5qvMOqOwUy1WFTxare5UJvkjbkVO+eoXExJps1X9OVHlo3HI2uGv3qKQLTql/AszgASYl/dMx6wQ8dFn4k1326yof8byrDPOPmrs2QROul9n90h1+dmsk8BP0N4Fnzr+021QQKkLKTbQlLrQyjPWnguX9tkwVSzyTYYC/WDKknElLYdI205/aH9LxqMhUIpc4w4sDwZ29JmBku0q2LJuQJK27igfmpJWjXbYhIh6bRxXhTSCHqZfSfdL/2UaVxXQ/lZ8GHIKUwYD0SliYPdkE3NMDT00A/IrDGno1SWnTGOtqG4zUJr8V5WNP+TwoSHPL96wWtAc2xKnyGY5jXKg5f537+AcCTEV9JASyp5YXnaMUXXc/4+hgv12WFt9ucJHnxbf0nydZKwxpgOdnfcNlJ7+8mONfVj8IRxhegmeq+OwuucUI3/ykOQdOfCaG6WrGylP079zYzMcMKh/ykFjubNe86DiAEwlsAQZUfrWheuEgYJv/NaptOgR/17tZwcID1Pi6ajjk0ZTi3AfIF3Eo40Tj+q2honzEcI8SHtjwF+s0JArulgf4wHkXq3VkG/cex6LTTRjtXHG11eDhyfvE4dVc0WixV4/KInhka1OgjZ3+cj0S6uSfpzIYEleAC6+uvDjtdtwjeCYJ06ZGpfUu/xiUlFtsmKIJhKO20I3CwPx1RBpDIfxrjgsHiwyDlPT5Aho/pg+evrMRTjeNnnAYvPLJUUtx5LKIkTnEnYD3m2nRs2OhEs7SoRiiai/FV/xxRubaEm+Zx0rCkZy1/kqKwk9fz3/+93TF26i3NoLXn9PmDUh5BOah0ZbSZcHEec/PIugipMB59GI2M2KuF3v74vgINdZAlluIqe2tBP84uZxzLtdeue1aQK6Bnuze76ECI9i2EcOCu7a9vIxMKLaOk9wYupt1loZHn8EeaA2xEopNxi6X9mXmA+p9N+Y0NfiW4lrhcQi0nJy00UJGmizY8NBmRwGfXpWpXbmMwMgFqmTX7oRNTZzhrTcM/nve21rxi4jfeBfFjxLHpMjHDOx377wS4fRml401Qp8mLFjCaECkQy/osLI2X+VGIqeH/07h0P5LD06pYo7GNdt+CadpcJEi0wBb0eN5OkuUKen8y6ie8Xyb/IWRiFIzmbUnQiMNH/8zELTcEoxxxlvlRLRC1c8ffqdb/87HBG5uc25j0MhzIN/MUOQ5A5hUFg+KvfO4bm+76mweYytqZAOO57bqbzw4sBInYf9Jdr28nXuJSVCjhwXDVyjSZn32ahAGzYnb0B9QuAAA6+3ntJF8VM2/AlVbgZUjAxVylYTpLoKALbzY4GhtW2FrjQ+EcvB4AtXzOKfTuewwn0vp/OKDom1h/N7TDe9t2nSX0zpSEyJDX8lrgOdRpxQK+r3+YwqSr7FZr+W4RyZ1eV9AqjvSi4LJ2agl49npK+4zupfwA6wnHDSTXO9k3cgYMrhR85Cn2xSi2PGC29LX5o1GTopuvL7enK5EAAqjcuNbgD4l+wp+sBxul/MxC03BKMccZb5US0QtXPH5x77SOqwU06QsaKB/JBvKMT2e5sIPg5cgrc2XXewoxzjFcA7PpM/YXRUaU9YAJiHD/ev8iBhzCb6Et9Nsl04GLpevzqCKBpPLAsMF/aUY6W71yw1/jtaRZbPJ4wf+LtTCv0qXLz7R+LwxuW/GXeOCQ1b8ghpTdBrTWVNZJstCPJTRf0zcOEihH0+e89unQOq/2zPEUDtzGYHURNBqXKQMQUD4GEE5flyQ3n7RASywL7uAYLkAHv7yGUlnyOe3SfLlRKGkgZT5MWLGE0IFIhl5Apq9nZ7BcncQHTRwdNP3tpndgWG/RWdQLU2zeOM699oQK9EajJ0U3QobDBHgtvjA8pyqLfemLcJbxI7hicP6gN/vY/26zr1Ho46gTeAHDoSTYWR6rNRuL4t+UYwPIUbmAdZNIG3GBy/iid5ilThVJ/BjtqvVXmlT70QI6o5e361rEprTYZfbTEIIHGwbGOfQYU3GnHF+f+FhuC0NbKwnCcorQAj1gO44ZGBgyMcmbOt/hF3wnrqlBJyXOy8PIrXeoeQluzmmzrvzhZzNs9LuvY1WSsw5TvSqzJJlT+aAwQBphlCb6OBUPn+sOhu3af81tEqXmh3Tp1PkSBZzhdkFLwyQSwAHioZ2puHVS2OE7K8HuwrgVGC/0smSJkdDH+8S/j/eKrZ3RHz7f43OG/zQPfMewmLQCOKvHyJ29N67LAr/5NKnvBfsaCUHUj6wZYdvXtL7mSs4Z1rtF9ycSXM61V0nNnZRG5ivuEcNyP4wifDH5qxDLspTsvPRiSvLR82Fh0+REX1AAdT3b0ZMkjdEA13bVViXYiQaWLry17seRhVJa9Z3pTIAVHf+BU0tYq9dOJuzjF4Bk5NOMOxbtZRqZpfzCpswbOw3PEcbo7ughyVpEEbRYr5jX3JOuCcDjE/uAjmdvf73U5Crjl9kUhk8J4VdlF+eg4OcxTxh0ljKniTYI90k7swLaV6DqrWc8B/TZEMtv1CqViNlO51HEMjoXmhW/7cBdwI014OYLwrgizBLCFOJfdSV0CtVROzw4mP/2/sjL12vI4/PTYu/hTeCf3G0rQQ+ugcaDA2oyZdi0MUMajeqpXGj1itvYmUHIs6MBCezrbmCJMSQPzrzIU4G+abhbVvWtQH/HwIuM5IE3D1FAen0iAKJ0o+B2UU7utt9XyJsiuH8bKGQU4yzYutGZyFXHL7IpDJ4RdF8eyMVvOnevWpndg4nnhSE9Af89jjJMEC2++HWplg09lvzrtLL46ePqiTkjdlrlxM2xLpj6hKg66a9CSm9FY8gPhiz2WrRObtPsEddQxI/+Ga7YV2zowEwNF1tL6CmVrMIQr9QKWBxoLxsRdjxQIcsS7ESDbOF8kzsM8qEsHwrv8IE/nN3/gVNLWKvXTib3rVhcQLZhlp1MriHHwNuzi7Mwf64Z5m5veA0GmujdKPPV/Ik3rZU84p1zWUN7U9b2DBjoIEgjtVmcwpRzHOgggjdrhH8zRULCflXz34uzuULxvwG8ZOYAEi3rHCSnrJciLfDs7hL32OkIa9DxSjYjQeSjhzjdAAh1JhxKS6zT7dKu6nIaBzP0NqLskfOASCOup5x5jkoUtjS+I5MrDEM5k3YHMHmKi2yOjR4Ew1XXWzK7Ivb3A95j55QRbzj49hI1GoMSwZ/dVfZIobQ0DNggxO1NhBPIeF6KCJ8FsFth5YvveGaHw2AjO4niKRihY/wwB8t16aJUJG1/AuTV0E51tYpAszEP8M7GI1KrGq9VpBHldqrfQedT8hmpPdbqnI4Q1mcozByEJGPQP7mMvDwhce90bwquu7Jsb/mCLW1tIuUloybHnUyyrCr3wBMKMEbdmxPMa2t5lKKj0ySAsHNeDsSoj3kIT6mkHmrP+vgJ9wSe576TGwgDqTmKjd6zJRTCbwwxDS+7OiYD6XWe0ErvwmEHNepT0bt7jT55MZZxl+Csj7A7dqmgqkWOVRu7UOA1oU1bT+LpcCOMBahnrfdh0js1c/w7xA+6KwYB3vvtZ5VlbnC0i6iZkp3l2nRBQYo5D26gIgnCtoqNxIQMepzy/L7SsujD1A+qqFaFkyfgHDG4C7kA0fDPTptA3ZtzOXNvWCRc7y4lwFRM4zWlkOGSi8Ri8jMIMYBsSfc2vGrApJ2h4Xcy7qdoJuLiPN+A5P+HsRwF+HBv7WXiIHWT3mvycWNa9DWBxp8JRcIMkKHscjPIMPjufqXAP4N0G9hBg1nInhR4va/0T0m2TULHSm9x1Cls+sLyMzPdXqosJphQbpiulwccGrxn4OZ6JCZj0DYq+GeIPq2sT8aTtuMU+qta53Bm5Viqa5P+3EXYBi6iFM/ulud4XlsnEOe2SzPvBW3RSpUA9nI16ZSfo4yzdW5GEZcaEIonKhksHm3RosCUcq0f6XgRT13lqkrWZ5skP3mea9Q8ALznmKsYMcNyyXOLC4JDp0dXOL7mG77VPxV7+AfTRt6l+uy66OXQ4AI0dvujyeN6Mok/wLxCp8DKUzTlXRBRlCRWEor4T/EhPFDFPhAhZBjvonNcrHwUFtRk/DKYcYJlJlrZH9d+zhw7lerxiovjl0OY+DLYMFeIru50qBDqG9SzoDKym37ScVaZ4YE/DVkRkmvwfxr+HCnNWV8yLppDra86SGtTJ/4S7r/yUP74GAm+A4mi9W4cKuDytVfMtgcu/WD9dxN1RXuQL36ByTpV0+0QTxdkoQEa4HgUthhzWOkfILX1Ee8Yf5y/q0IOspweY1dgLeUbHT0DbXa6n+pqvKjWHdoKmZlMCtDiHBscL69x3Ty1lkQ8uJNnV+Kg9idebM0abb+zr8a5mV+y62iCoq33ypGMKyvEUc1J5sdexaPgOTSrE58qOzXcIjLLm3rBIsaiDaMdSSrt1lRNGuTSBq6fUZmhTBKdwB6RIelzjYnyh/W9gwY6MsJ+RsjAXJu8qnI8bx50ZKFej1fjCqXhjEXDTPTOkn3JBydvIdupxgEkQEo+OBRw4dfXDLQcZK3eAZ199oY3bzBDQQuF91aT4tiACjiX/NPZZTHtfB3NgYfhFW/8i4cxbRVpgg1z80XM3j+17ql1j64c5vBKBQeJMjn+W/M+/ixWeYIGkD5IZNY3sDO4p6CHYRQmDtwYURNiExQsil41RFy8H+tPn6lLkOF8qFEeP1V39DzU8FkdPAFrVasILukYL6TbNd4zXf8AsMKr1yWPU+ETivm6eCnV9MxpwqPSvuvADOw/MKl3w8ohtPkbsbiIDgULx5cUFSkCfjsfbFqBtZfAmvOTV/L76lHzk96e7VoWmWKEHt/4K5VAbTKV3b5LucK/qU0rRVKwBfRN/ytmQ+iiuN/YgkgT1QMvfJLcLnpGOkJD3XgmxwuVdZWxV5cJcuqz0NDbLZxrTvp2MjK/vKsZQNclkVDTldOUiQ8HMac2G4gFzJBEo2wOGuRJOTcbsAv+XOEE2+MT59uWDqQETuYeKDTBtKsU3Hr6trkLEjPBlFltlKOfBOKcTtAEyb8gGzZ1ZGcc6PmO4IS1MhIOJGNfsuku0WRMBhjbHArQWwrYEYpdos9J7+tbI4ZEfgPdR3oaXixqmfIPdzIKn39MbuSxLXYR8AHXz4mAmU/Rze0t7oxgDEXNXVI1XdWLcsEU4oAshyDXm/pcU6D/ntobYSse/X+OADBW2bYKEm1FdVDIYG9xsNIVeuikKvC/A5HOfI+cY9+S3Zxs7CanITdlrP/wUmQ0HVrm/mT1XnOtTAKzi18+BXDioOzBwmopedIyHQ8w+y7OXh8cAY3aHRVCUgY2bDV7xj0H5cow2Zbba8uZg9delOcTgLOyQ8wDHi88sgw5bmBxuzVA9aEO5xEAdZuV5a7yIA/A83WoyHrR3y7Qk8RZCKsvrUA+IrP6arOZZzSVPHCkRjOygJnqzppg/6gdPlWvN6k40EitVB7r6x5mOQGqc+MyUc5Ho3yLZa7Emr8ID7YPove5iQ6XdUy9zPWTeuop/VvhQTwi0TkKiW/O/xs3yaWlmAurBJpQ9Sp/CLgDmAagVb+WRKxWPD9ie96bkVAP1JMHQiSbwT03JZNuO0wvmuBlAuPCrZjEdH2/SOCqnyGnyPXgdXSquJhtOZogdaNkfIOEm0zlGEtiZh63XzZeb5MeXBiURCyazAwKaVCreZyMSY3TOgZ0wBh0DNeIy0qNQv2eJ9B0tsqi3WFxRTZGIoqpMjGUdC5K9izvhTGuzLEdChCWXNtHGAYjkA3XUJJPWikN1uto9YVg4F96VJHRdQfGyTH1Sa073UOkItB2QgUhbgbOrcUgYstIKyxZLCUTTBJS0Vabm8I194kzJXOUK4lAQAuBC2N4WC4wdj7UW1dH30Ufv8cAGCrBWapKDuUwksfKB57XZiUYOd575JG1dZ1ByK7+oJeX0EKkmUCmm69nKcXiaRpzug/v96I6vHUZRVMH0j3usyg7LOc7QGwvNhuIllZ2yFnmcooMJA9b0Et4AyBAYGvKjAEr9HqzqKpZ5l2s6ZvPX1bXIeWJFawuTmUqHRz4JxThgrx5eI6rRvW2mxdvRbkLMS41sQzTSngqDuFBbthlEtHUW2fCV5noJEKsIIaqxKCe3fU8g20/FOsyfxbAtEvzBIy9Qs0tgcg18VFRoEVPYaxD+FvZGSNNRVUcH8W8F71UPrHQunG4JEh4nv2a6wGoA6b0LuafBSYCZpAjQc+mnksr9C88XVFmjfcklGmiZs7pFGZMntl3c4VIRmYeMHG9LgOlLEUSpPl3/lYfZg3EKMkShbKoCBwmFtySerTZicbrvoi4HnYuyovNEmyH84uET3P7EaUXp3qmts5OI9VbpLdJkHTOZ9z81kI7NeGDhWs1SRzxjh2vbQIBkCWf/s6BSVZjPfDxWQABgcmwiczxbY2iZ3KXj1vNScAbdlrQxnrcB9sSvnPHFn6pyLMKMkSg3lUBA4TC25JPVpsxONnUXdecSPE1YNBsdFwx+Mt14lFQsr4JlNnPyDtazT1Ckd6lLjLAJnqtaYWk6aGJMnW1JJxJoGqvErnG99+608pmM98NzPFAGyhxvUIRQt5OQ90DUEHnZrfnsAZ85kGpvVbF2J8gR9nbEpk2agAMvohVAQOEwtuST1abMTjdePI734xi6xfZE9hrEP4W9kZI01EkL4vGQIxn8iQlc74gdXbqwnL4fqrAq7N098h6WGvAMUjmg69+ICr7UdUJlV94wlatp0/EkQ6/Zkjui43oi1oda3Bz3fLS7F2mQBggMQ8GQqEAT88kZE+Nnyx+VmcS2J5WymgzeHkGb+yV32IhLeo+4S/VZ17jGAdlvQ6sWo9eM4iUU+QftmiN++4GrBiyr1NaeyaQ+AHnI7Mp1HbQEpHuGWtbATwafdmdVMfzdYHPh/JrKzMT0noZSZvt+gccXRBPhisLmv6exoOBxQ5djW6kCBCMSIZXTdr9N94shuRAnCdHurGihMhUH9QE1rAVmDSTMHtUNlcEaMs48jIzSQ3CIbmWKC1PnfW5P3KMGXTGEiUT0R19b0LtAIiAYaekvgqIaYQE/b+HZSo+VKDQgGwoxzq4OXAfvVKSE2wISEumfqjM/SM3HujwAdsEl2+eh0e0V1/t5N/LKjI2H3RNFZ4cExuym+nDg8hxINusw3YFo9+2ZYM9Gj7aaLUCH7gQUU5dmaPNJqeUzEEcv0ATWqZDy+vnsMibzPAb8DOgulvbuJtoj8XmFZvRccS4T9atrMsSWOUAcTz042TlsAMwRgsIRaHs6FScYCiXXMGj17guo4rReKpPdSzKGJFtEXsA285ZelI9wy1rYCeDT980MSiUCw+GMfSsHm2aek9DKTNcLF40RAxeR09ooVRvRVJpX3flSVUn/aQQ8SasuM2Gf0b/zQYaf1FZZYe27A+pphVfoAl9/0vNDE9tWf9VW7Ge8OjXnJRwGJ5WymMXoa5ZPLrswEHxWMMdyfzh1JPPhYAgI9mIeSQr0THqLVmjcG3kwLWx4fFHe4OMnQQrCaQ7z5iPrHQYL4CwH9xbH3vgcmT0ZCXnVo8ToAa6Vg82zT0qGhbIqwmFM3QfSrgA4k0wlTstXmO54ScA6pyxnujchciTdU9LYivghtm/MDSI5H8eR3rsw349XQoCxgfHcY3IsSyaCuNmMdBMiQFF8gCFhUhjkz9wGYjwWYI7kiVLcdnq13qUT5iS4KNRaMYs1MB3oj8LK+dLAJerViJZHMuPu0tWvt09PH6TXOASp2WrzHc8JOAdU5Yzxyo5tdpPXNw8dFaZTPAG29i1TPn/aauGri4JWDgBi6MR1/aCImQwU/6TCMQexf+AFKEiC3oKSbo9FXeYjwWYI7kiVLcdnq13qUT5iS4KNRaMYs1MB3oj8LK+c942oOu+xfpP8kukTimeQARLf4b0CbjM6BQjnGCp0vszYwSkUiBbSySTBKcGUq7ByQEDoAACVYL9iXMjzciKkNBsBh2QpTToRf+0BuMdBMiQFF8gCFhUhjmCOCxSpAyl94OWpxthyASCtbFNHXk2xUyTDa+6iPwsr50sAl6tWIllfBSSzA71Z/bsl29ATcZnQwysmuNxueTbs8oC1sB7FXFQ3aO+lnw5EK57cg35CfwaSV9x0c6F9y1EuEDnTvg9ohgG4x0EyJAUXyAIWFSGOTP2/zH9IsKqpEKFDUN+eOjhx6aR4YxEBrJFA7mJs9EfhZXzpYBL1asTT/jH+uLDSGkpuf72wu/w5gAAAAAAAAAAAAAAAi+zYRYiS4fwrnyvvdDVTxtWGnKgIusalxGCM1HakuqAwvt8Ov9gv8/QMR+6nGvD+KTBSPWoQweGHejKeVB0bbEVyBTBvCvJnVYVvI/AEes9MIBOkJZwtyT/G3by2xX/5VU9fy4mfUwg9yoy1XxiDYYXAgjh1KqLibMJUEdU003XiiqPk+p2o81YHQaz87s+DDxt65Hg2Z36bLxoJqG7LIwxd8OzsGMAvThaKa6x/iu0rxxmxm4ozn7vXpLI6sjsST3My4W0pLTPgGO9kPMS/J1kTdFSUA0QtQbvmg/0tx8cU0+Krv7pOcBBkq10OVwaIZdD+aqUk1lNb5RYb41bDKx5sMcLCRqRMiWKsFWXWDTPMxtKiJ2Z7qaq1Ym5Ld7o7nVvSz6K89kppZEuvf8n+DFfXPDPWzLsP3+4HZFzT4bE1LoLyaIHz6DGgQEFPds3iOx0WAvusShCm7P/IrhFrILJEIVmRHZ1qc1QxnNlUJAXW9YIhu4Jlnm4bCbWGyIZE59EAUmvmpTJgThTw5CbPL/P11IF05n3M8sTpLx9agqRJuBW3tDSEdhRe8TX0CYYWR5BH3W+sGu//wntrb01TcAzjoQLib5aoA8hyeFxWtIuA+19ilL4AfGwH30hf3ZrREt1kaufDY0nsjuEcSLEeg8sB8kvxa96dDfKEhCnT8yozsr+aQwY3GFYbVGDtHtGgdIEObgu7mVUoLyZ34ya4jwF85QVaPVD/j+laXcE6ziiRC4NEMuh/NVKSaymt8osN8athlY82GOFhI1ImRLFWCrLrBpnmY2lRE7M91NVasTclu90dzq3pZ9FeeyU0siXXv+T/BivrnhnrZl2H7/cDsi5p8Nm4jnItpU0jTcyMKfxVTocNK5bpj+jaj4LOcE7GBZUr/izl6HjoKJxgkT1jXD5Ndu8pq7wdz+Qm+xzhhwdvj8KmyC7iWH7J8/qeKsB8nYsJZvelYIR5txwhcsBgWQIqbOnkWYn/lgCWNTjgT5HIprF+fNkz3hwfmTF0LlIEFZVM73e+C4+Q3WNO93OiVlG101xQ5dKYG/JaCxrLUK/KsNSOSO39WcSFgToX/CfH4/utqTwn7Xw0zVmJPzQ7vZ0CXHtbDtpAXrM4mCm8L9v/Q6qNCG8qOiv+btYtiUjC8jFXCn7araQVGSWcFILduD6u6dw4s30Hj4YLBfR9TWfiTcFNzdghJ8zPDVOzpwHohOvlEwFtlGJetcAOXfeja/bgcxGKDR05/WR1qomWNunbzG2wPOQP1KRotBVH7qqfzpbtR2JDI6hsnKeNMkW1TdsUM3jIqfG+OBeEjp4XQzGUT51TWchDxx/ALto4UyzVlcJIV2oXCovfenhaHelAZjNu75Mvn/zNv5RYfpozN4Y3pmGZiTZj5t8+G0Hlu2TdCRWZaxNukA1AjwlFuhBmjkOPCZZcSCLenh4pr6eyQ6q/UhOz1BkilwXEc9nYiBvlfcKGF70/xlnfz4cFeppXRPJS3dxFzNWc76QKOEKEetLJeLhGnABd/HeuZly+4nGBZtTBz+p2NrPDfdpt8WcvcW2o4H/dpXCWibV8JKIDvZEDner4SeioLtdfEplwRA5kGaStpcLzpujQz7QTtYbjOtjpR5phJVncvgtpy3C9JJj6sh6B/RwYAtYh3TNifqzqW5Fk8RWK/xAUuBOLuNIiBbToSEK7dy40jFhJ6lyXrJrdOF9SWbQsD2QkOb5J4se4g+QvmZdcnRjR7bWhgxJDmoDC+xjgQTK7EaYuaVAnRHaIarWCKjNnEPZgDiFK62Dn5gC1/Ed17y+EBLp3s5kPLaSNviirlyMl7EWJACNzAUZ3GleGS+3nHAZhQTz5ONwuPT99Aw5Gc8txbDeokbp2ouCGTs4AFcUPwAFem7w1BAtx4H1wL8QRsD67eDe7vQTr5RMBbZRiXrXADl33o2v24HMRig0dOf1kdaqJljbp28xtsDzkD9SkaLQVR+6qn86W7UdiQyOobJynjTJFtU3bFDN4yKnxvjgXhI6eF0MxlE+dU1nIQ8cfwC7aOFMs1ZXCSFdqFwqL33p4Wh3pQGYzbu+TL5/8zb+UWH6aMzeGN6ZhmYk2Y+bfPhtB5btk3QkVmWsTbpANQI8JRboQZo5DjwmWXEgi3p4eKa+nskOqv1ITs9QZIpcFxHPZ2Igb5X3Chhe9P8ZZ38+HBXqaV0TyUt3cRczVnO+kCjhChHrSyXi4RpwAXfx3rmZcvuJxgWbUwc/qdjazw33abfFnL3F1sA6yfiOVDEpA8jKHNvRnUV8aAhtiw8IuYTAVXochJGgCVU3rOFCb6hIUxRPMrP1F71XLWOOKoUjkD5w8eelx/ObMo3T1VKExXGq9LHOg0B8H11yQudKYIrFxrD+tHp17zdyApHZD1VXjes8NAX0nor2Es7ozLFGg7sVNXTczVjNAvh0QJkrY6xt2fetlSpEz5FKwFsXgxrNi9JjOqS3Iuq54/4bx3JYKofp7TQPjuuknUe1z/wYohUMdFX6ktEfK3JPBu8WAlJiOebEIYw/g+WDcrBfD36W54+8/+YXwlIVAVC7P56T6fSM1pu+2n1Ptr0RjzGP3JNOmfxyBnwAt+Dy/lI9JQ6hRYKaZ1SUL6FxJFWZz9A+mkNHa3Y0RrMUin+PTUolciyh2ePBdipeIGJ1MoTGhvGovZ628IhozOqPOM76M51W0AZP/UTJ+sug9aD7Nr9o72D7WxwpJ5Bwp6u3fQ4Vpi3otbcEjrhQnC6zT6WkHcB0Ww2ADQ2mhavMNXQaycraJtzcIIwEb1GmGLmffOmwV9MOScIzt4OwzzTbsob29C4/ztjyziKel97bw8YT6Wy2wBFN2csvkv2ZB+Vo82heHWsRwVZ+StjYknW2sB6XNkNj+ntjJynBLqdfRDn3Af+EyNtuTbmKJBlkOWnUpnsaxX9LwXaE9QtPlmc9+cOPq4zbar15o84BBEWlnC0NVDSYbC36b8D41xorXrHhk5hNNDUnO3wVKKh6IykRFWYrtDNxf/Llv8QpnIPhVWDDLPysw9CLeOCgnpq7tE1XUH1sZfWzqNr0rLQoFeTiJMFMPmMGpa4KrIQRQdDFm+eM9sVuMPQEsY6HaRYlkkbau0l9xA7bSbAvIfw4mhuDL144Jxhm5quIzD/YLco7gMmCdWnKcs9duj9S4TuN1jKcPkUrERiwYj37ZxVu2BjO/Am8hb+R/bPg5vj1q0lc5lnd5aZJQ9TJP027/SEdy4zL8dfBSGXRs6XnvPIN3lf+WkP6dDX/6c5F72FCCnHMcGRl3cEt9uzFaAFYqKuiGWcGcfyLFSXoX/31pnp7z60tQdpgxK4Id4fYNKuq3hIwp3RU6WLLzECT/bZSbBj6KqvusMHfqHorgT753Hdq25Pymgf92Z77g7WXtiei6kkQecw3T6MqBdWG2qYVwWvaCWDFR/JbUyZsQw+sjEvgfdKTWX1RmsqDTgc7JuU4DMemylW0S+LZuO+/FBzltOqwjk13W5Rh7VKOUSWq2GC1JvE2aiLfk9rlAelf/mZfgLIyKl5M98DuJzmG/fjfCchZrempcgLjo0n43kcpRMzmurcrJt9L/DrGbr/mse9z3wXEj25vhPM4w4Jm4RZ/Ku15dNyIs5hR3zU5ViTcrJpVxuKiiOjkxd+1WgGn5a4gN26vsGYTCJCDPGARISyeoKWUE3AK/6PD9vAXXEuRjeA1z4FghgoceNeWLP2a7Q3B/SFHTMY9Sd96Wmnevy4t93q76DPOhahFytuN4TGwEu0LJr9uT3m7mL11ltVZGg4+liDfGIZBV0hFuNrVinHV2pVdQbZFzLQBIEcekNOqEYev9hFJZ4QCCBRuvnFsxEeGt6n963Mk25/8PrddApuow+tLHB9i/a9DS+hr3Nl6smC8DeaEWk9xmlnoZkaaOyz5f1/TJioL/Bh+2GhEAevB7MN03gyDGN3GRlq9FUj9svb0E3SNaLGRXo4uryJyzbwAugmPkYDru0YuawHr6VMTwmeqqVoFNFPETPxUN5LOzQc37xUtjaQkMH+tlmwtZiEXvCT05UOWTY89Z87bzngQp2BSj1lVYLBaO3WxnlLZc/kwac5z7cbMCNuNl4dEqDPWHZn4COdnZJUtj4UCTb66kqybu6N6ozlLHDOjskBSBAxKsXcjgCCcYnBl+hzBuN1ZyLskx6pxEEE0nvyMcnu+M1W/Z/hNrkPBgc90TxCLUvMrqEdEKvDo6iIgFQvazn1cxL4qAOwGbR5DnTJNZKRO3vjdY0eLHXCCq4M6fJUSOvV8npBz8LdNIElQQGhNRHv/cNj67D2w7xa6bXx30y/KeUsVA/f8gnlDCDo1ujx63fHH2JADlBfAWNmGl5gdSGNrNMrQ86Tr09TvVslTXts8NLLsaxYNAutRqGbS3zyxHzoUuRKKmS0r4rWhFcoNZLBOui29gZ7Ykp13YwpMVCHqjftWOx6Ip+U21kZwIy/XbIY/A/57zm1Nicms3Gs+Qo9R0iZvJsfLqNF1TtBDVxVOV004chdi7mZcrkdeJbr4A38Nwp83W+Ec42qeSHLZ0OBkJAmiJdcuTYAMQQHN1/R3396zGYwCHUWUKcmFLztq6ZN2HEjS9EOeO/ppAqGPUTfxFC/p17KLHx4qV5JRvtHXJejZSjmTB6rO7y3Llr26E/BgyjvwsWmz7jF9sj/hEw7MHGPK7t2W3C4qm+TMCU1NPJUigLbFcQTK3eEgKkDsfJHCb/5ydKpaLWMPg4KtwR+poBHsznUASNWzP5U0+xAm2ZMIClZtjph25sg573O1gdhqS47OQj0rZz9uLol4V+WRnvaVjMIf2MwutdX4B2pfVwYyXDp2wkSP/1lrEzz09npthQIPAxdes+NEcWYZsCunHIiEpDno2XbJu6jEtKP/FUZ8ExMs5sH1Gw0uEhwg0mjjhYYLtX5MUnU/h8FZyBVmQvx4RodzfxUlCUq5jM5JI+hff7b96txq9J3X8a8948shJmz/VKlKGAF+ai8uY3iuI565tjF2tKXf4stjSpa1/LRz75s0EztwrgBjrxa99Hera+dwdUsx9SY78qEEPcPJecXEZ493aU43e8BjooJbgRsG+lJtIATbD7sqA9bQaMTq7E5du03T9/sl1Dm9o9UvnePM7W1S6xu4p4qcoArhqOKaPLXEHL9ZNmiRJxN3wwCtHpoKxOhgO5w7a9U+t/cpmXW/cFJsYHa+xc/rO0BtCWxpbAgNV8ozIkX9Dq/36+qhkiPXbWyWKfs6t6XUdC1rnN/2+bxPt5qm0lHgKpMLn0nNoo/eD6S8aSL36k2k9lH04W3WdmeaFNHIxysBlF0XNhNqsTTr5NdzToNyA2ChPfBXD+c7wmNCCJvOfhwmBxzmk/97hLUEA4wIaUzVkvsswfqL/0KHGVf9zpprhajeDxk5keCyZoB6EYpj8N98MU8nNJhLBcGqoYlXKtXLlBwtORvmAk0O0VQweFN0Yfn4jz3HzdYSHORF1DSUUKBhpo7Ro9X7PmrErPINnM6KB30YhXBimxuAQk6GPQyRxtjwGU2WH4l6vNd3FDMn1o0U1/KhWxmhRKPY6bHwS7qIR1UvA+R/YfFawN9g0e0pZ1EcoYPIbDmCKxtV3hJ9aOcow3PS87lVLt+4NZ+Yzsb9rYlx4B35WFfReZ0mZ/aYrEos9wETi9XOHmI+R0OHyzctljCHa17h45L/X5DWAijiTbc/lxum70SGvnfgsUeiSREgFF/71HJcVU+7TRC4uhB07Q5eakQBCgxe9cyv82yIW+WpQFxX8rMDXd9Pxj2oTVo5E2HilYIiGBrOTg3sI17Sf+dwdtGF4RT1hBkJrfRqw33LDoVXx5wwb7/8wLUyMU2CuQduQOipxTNvVG4hQKDbIMbvwqOveyveowJnYuDNhTrOV0Xs/158duH2gW5L7FQrmBSz7xVcKQtudkjWGhXsPI7LJr3T03VT7eQzAlNTTyVIoC2xXEEyt3hICpA7HyRwm/+cnSqWi1jD4OCrcEfqaAR7M51AEjVsz+VNPsQJsmqL5LeRB6DInJq6nTaL1eWYUmKmMUKxEVb/+a/BmL3Oct+PuB7/Jvo5mp0932Wir5GEa8IayEas7hcy+QCdnAli3uTSoxKdjItd0oYusAExspl7Kbl2/9xZxFkQsevAmiJ4ObpGwUIeIJEOHUTeizqpFBG1NPlx6duRy8fPA/WS6JdwFH8oYLNLD2XRWVKY/sxiSTheGqbdpJTxp2xpnpTr8tiroIXrUyQDx4WTKhrQ1b6tc+AOcud1ElE4saExvn10bvw9HvfgnVR+p1zA1QPX1ZeCwqSxEjmiCHzzwozxS9NLLG6K9kTAMrIOE7jQG3gRFyulVsOJgqDXalBnu/IC5/VxioGIj6q/YaGNpZ71uCbp7rUSm2N2npBnHUb+s0D+Has1iPs1EmwNEmCyG1+FUwqMhd6yWzhLP91gEZEEirBmh+n1qcHslnZ40pfmWhJNtxARI93NKTQNdcBHePaQLY4DrdEjmhzt/ua+KEYb4+W9uBP4AYqT1gvCwpqP81hxuHduYR/2OJ4I3CLH6wMYHBhTk1fLoJrU6c1v7a1xCVwLSxc/1EqMnjggE9xRH65YcszxHi1qjDdXzKunh8w7nbD6dcTnmZIariQZZnZjKpsHLzpL5SrAasisOMZquzjkALCzcT0B07YmDwjn/TsovyoMM7QtQBuTzUKJqmiAbvfAmHag7e5vlso7sDumHw6oXRC6AZB48mE+ffa0tCdZwb2L/NIENUFyVtoAdz4iWgPPo4mxURbhduZjtVj/TuTe9/LaosexCBnH21oQDJ4z31bmgXORHrzHjjeAJ1wPkG5DkQDJftLzkoWhW1zQ36XrTrZ4d1rodkpaOu+Jb/qOuLGKaYFSs8VW8dayLgjlLFzY7eRdK3LHhBu7F5DNFNCU6QiIl9pUkxdNJxGQBG5b0oJRIafMqBDnNpE1A8b8l7XoJco88bEReEmdIEHNPjNRo0hfT+UooLZQazYkegSLcC5JTG2TrnYt+UBkm+5goVjuVfpqj66oY8LEYLCSMkBy3ISKEUGp/1TZ1agK94ltKYor5kOe3zB1GTnUAdE/6TQcQOTwQMnLW6fE8YHsv20ADaJC7Y8aW+GJYHmSn6mS6A2Na/0Br8SUK3YuvNKvhgtOKwJ3bbWPiRAJW/AHhfEu/KIYFms/0tOI82y6+DyGeC6uLovbncxaqAqL/9arD6hk7OAFt45LkMz8YDP3n0oJ7qaru5tCCWDnoeCrAj7l86QbXiVxnp13gKJYnvv9mgWsQ/pm1E7JolruwB5olOIfxXaeKEorqAEtS21LA5jWZBFlo5+2Z1VAQOr6QLl18BLKRI6wvBQrwudHPSezl+u4b7DBRZqIfg3iJ7sx72C01qVa+ly1TNgVrK6G793gpco1KE8zNatqFcjeQHHDfLzvFIu1u62LrKal79mhP/viJt3rw9T6Q10ZKPW8+qFu2wpQbbuodeaKmTbzzzqALabGeUbWufR76tzPo4kW5bEYI4YPe+JcGALyVulPNaM/UgZniIIXx4B0ZJ8dsIirhOw+A612O7Bgyu0SE9uifUM4IUtSiuzU18Xqp5+Nb2SlI8sDX0Cy3iQFHSh1dZywdFx+RAD5KmyWiloLkWOBMetXUZ0DU0rpSPv7X43u4znA9M4XsRfamsnOPjxdNgaSwuDsW9jE9uFpP4602mtcmcq9SLYkgGdfZNHDvlUNGchFAOuyGcrXm/ZYRRzc2dDzcSl+mRVy7ru9IcnTYi+W0alen+UW1CMkFCzOPJtwKzS7EV/WWdBSgbpaDMgtQF9akQiTNIYkE4e3r1ueav+RJ7XVfQ7RMalPdbTuL3Ztfrg6VyTyIh3XFmEpJpWElQ2SQG92i62Q/mEIhjWT6cGMy3bA6KCZeNHhE6BtbOS17+83wyH2yZkjiRH2SpP436qhJ8vqoal9CDium3jpGP4GSBXYd9/0QVEtt+Y9iyFHYp20eRKQsqIGbL2IdHgeO5+Iuwmm0A/mMXTs9MfwNxjZHtKmOn46gGIYSNZYcsL0f6+bosyAt+uFrb54W9R6hwKgBPraQqYNbODwVAWojQ+g57nKaVWBPc89O+govjy7CJvzYH+6wd8ZiSg5CJz9adKIf7ofKRMBaXZzkZy5H1mOwdpQsl9J0tKVWIU90+GvykZ/Clo0ejY51oC/+5AR3qyPCBp0yUfAnlg3y7dBb3lvyrtTPUqfkva9BLlHnjYiLwkzpAg5p8ZqNGkL6fylFBbKDWbEj0CRbgXJKY2ydc7FvygMk33MFCsdyr9NUfXVDHhYjBYSRkgOnHnd75ND6/E/eNvmuwXQcPxUzzUc9vmDqQprZeMFEBv37YvzEEZ9x6O6jdC/l97XbQtC8B9suv2Jxhy8X5jZkKiytZx+6/xJQrdi680q+GC04rAndttY+JEAlb8AeF8S78ohgWaz/S04jzbLr4PIZ4KsrO4VcV8vlfJ9OPiuAs2XRhkK5NsAcaE+3KzUWIidxqq4eI4HUnsdDy++LlkqI4aUoKkYuUcnMY+dd1JGi/x+T723Dz4qIwctex1Dex7h5+uOYgXPuymQEiFIwxnA5jWZBFlo5+2Z1VAQOr6QLl18BLKRI6wvBQrwudHPSezl+u4b7DBRZqIfg3iJ7sx72C01qVa+ly1TNgVrK6G793gpco1KE8zNatqFcjeQHHDfLzvFIu1u7Gp4U+RAopiVPH9jO5CMZJZwzyqK7EwDXb6DrGGajUk7xqPPJr3cWWZrSGxzWvwyD8FlRFy3Bv9qTqVI9OWln9zN3NlS3DTROD6ZFtDlAdfQEQehiSjIR8r8LYLYbUNxSCkVaBHFUfWTYdUIluzmm0LqNtkYe7t0lsxMQ33gTV9xPu9mw+hPDPo7ThvXgw4pQJCv+1iPYjAAArovF4r3goc5sOc0I/7dimIkLegx8MzG97uy/lmZNz5qz4gdjD+fwbYHYnB4socof18WD+Dms1ngjMmhG9yl3J8koYtrs4O7gUh48q93DQ1ie3mdyUlq9m2V1OmdpeMrqbfJDSWdciaooW7TaJ/uihlBueneWyRO0Rh379ICXQ2gDOHN8/TBnKhrdGC1IDjDguLd3dogAbhK8EzgAFJuUWBdHrFzziV0NcuinB8WpeM7J6to/VjYaRXtRYofOIWsnliG/NLyla7mIIxuYorS3PdH0vBjU46UPNakUO3sucuRb8xQbFh8hWEJTlBmhZuVUm6uaWX+9Pgea3JyFCDOM/Pe+7uHCJXK72d8E09lM2dCkR+e0iXvsd3LEEvHlC6TRcIDkucIqmpAb+7NfclRPZSZKYJCHpdvzJG2gHq6ABcmD+brsaA7okgnPsDsQBJZNq0UH/bSzXtxHjPZTl6evTaJdRXfe+fYoIgnP6nxAcGaHwHVCrHzrmHrdKlQbOrVAGK0sutitpPcQ0utlE2MwzyOG1jNEYbIqb7wKsQWlw0FARr0AZZ5cvbPcq2A7Gy94fxkIKeFWvao2OjkdQyUmMD1ynCJCp+I5YDeiea2d701722JIB1jVj3UAADLmWAj0ztmmE1vHGkHGD4/7rcDWmNPoEXxE4HO6KrW3fRlSEdooaZ6ocB++IFI8ZYGxmtw02AIHQuau8ZKRHdD1u8zafuVMygPzh0mHXpNWuSmnufmbvHZYRD2M/KHz8lv/craAroPYD+/Rwj7CzJX9435s6NQPq2Oxx7GlOgZnmaso2Y0WY3rKS/ay7eJ7mOQFDwja7Feiq0Kbd2clFM2mtiegZPEJl2NVc8X+0hvM2u8I90SzyRNY+iPx1Qhe5n6ky6eRgTKxf1WAzeY6y4v1bOSCyhx7qOkYJmJqfh3L/JZbGzrKCIMZkHI5aFPLGuggl4hrXo0qcVFKVPgPDNZO4KxMWPIy89ZZ/QVIINRftDoKIR/i7BdDhrwSKQoREXKhVVAH3kK+QgZmDLIzDPlmv5NQ0zSUbPpmUQyERlLYtAZJESgotVzX6QJwZQQPwo3ngFXGMbD8qfBS09ch7BmRNAcDWVyL7m3qCKoI4DCBNfYc0xdSMyImnekgP0i0jpUA3wEciYyh6+zGhDDzj6y6QvMss9m9rITgf7CgwKrb8RYTK16jGn/1We8Qs1j1Ze9hA+mggk9ITpFWyIuCI/du5Kh3BUvKRT3zU2O1Yp5BQB9y+Mo+umsSa90+8L+bDLWNP0EUtsZaqJnZ4+shP7TowLzX9pZMeP39fZ8i5eih57OthpjjFvonv0gUIyjrWLiz1/rt8psopxUrwid+MSvCovL2hZAUgGJHtbDZNw5owjTOJqrFYNTWnYIbPyHKpb8qIBi8N0z/UfXPlfnRzCfjyzvvZbMA0j4ctjDzp+gV980ZnZcrFNjayhmAumBbdN/VQCdzFzAlwRtYeJu3r3PZQFu7es9Ri2dJoPMin448kk+LN9YgjsHil5ujFqVprq2mEe299skdOwh0DKnpeglHixfvAnFypGK/YbQT4QUNm641X3GXQmYspfnKOkzKCTiB+FSPMon4zV3PCIJRCUouH2gQVssHxdhDiBNT88rG5Rh/vb7aMRspGXI55+rj0N8xJ4bDL5ULSNfZjQhh5x9ZdIXmWWeze1kJwP9hQYFVt+IsJla9RjT/6rPeIWax6svewgfTQQSekJ0irZEXBEfu3clQ7JztzMPtdkGJxWmaTAfwD+Mo+umsVZlFCw+xt3Y/Eov7iUNiMko4sHWQn9p0YF5r+1Cf+bPEz+Ren+PCnL6BHRkj0S6nB+QEutFZ+hogGsigZ+WyhocafNMaF+PGENSk+SV1PALj/keWfq3MviQ80uh+d9bkJlVWaL6RW9Xq5C/xbWJKUBbpuPbungtwuAFVmBf1SJVqICO1EMJy6u0mEbfoMMuS/ffB+yxdWZhwJ+E9BQ/+iXUg3HAUc5M7SNjDKLPrTB5wXAweHAo6cj12nlWtC/E7GE0rcbALG+OhBUrX60KUfpIBlVrspN0g9pQX1w+pBvRhoqGntGSiOkCSqzalyWUMBMOmSt4Tq/eRee80tzjTNEJ27F/SHvyXnYvIeaZ9ZWVSKn1esT6+gDsXSIT3gtvSheJsNSyhIGg65k/ZHl6dlJuMZbMHOdPmv4VaInzquG/h3Yleun9MJiJhJUyTGJSW5/ZRPE7LWgwj6KsIdHQQW+Bkpf1wJ72M7zCB0MQm6B/415TRTZ8CifHwxeOeSE9XqW7fQ60H8HYcSyUsqjR+ku+MDfiLXaZiZSdQPRHz2a2slJFans3Odz2TPwDsJRl6qkES6dGAIQ3uwzUp1yPx085gkFM8npxaF39ZKUCOsUJKgl9AzImAb55JHtPU9rN+XIv2o4venlnKAc1uqJkAxSIWMT+rIuDrcy9tcAaa5JyIp5eBA8rlDATDpkreE6v3kXnvNLc40zRCeIhP+WxTJBX8c/mvkt+kpqDYn8PV5qsQWHAN95NI8YbOxIQkrHDFLqH4BtlFy+HbjGnz+nenzlC+DACj/oSgBQtGhPDjl1GVFkx5LS/p+Ui+5XPC2SU1z0zLxYpwLvJoVsQl1pMNxBFqga9EJk5kz8bzp2AAX+yXNv917puG8HXUv4KqI+LlLwNVNDAD3N8ZHKns7HmnWWqjf1y86rvirxJZB+vlK9CjY/9dORaBLLFbrxG2/WHN+Xk5+tpkavxcvXFMo2wVqlNaqkLWIgkFZvCz5XHHOtPV3G+uga9EJ8PENaDfvCvR2Y+/7KJo+79p2d26eNcQkIyLgo9X3U/Ac2ikm26/qz6Kd7n8VgwLzJbecJdrPRcIRAGKUg6zBSIfqKTd0e0aB0vgvFDf4RaoeW5weWppAcm2KC65QbsrKaojf3ToEER2+RA16IT08TV1zO10KUplPMSERPxOdN87jbtCZ7WGvvP8d6IUo7CJdKExNGyWroYkPu/VWODyCsuCHHuU4jPsfugYeNvuxFEVduGp6ERxJedm0/ei4mnJZhEq1i37MWDrx9XU28LPlccc609Xcb66Br0Qnw8Q1oN+8K9HZkC9b00QwhxljGP9KUataitgH3pU0NutldiOWRpN4P1p2vK7AsLRWhpXxwYvwZqyfhdOZqwGGOeNiIHN5qc4973wXi+Y1T3bqTJLMINg+9fw3CZwXnrzhpZUUpd+f4KdX8bC3e9qjIc0ZmJZhnMFGCi1uYcTfq46RDV/3larJFAbj7j0A4fhjX9XiYlbAbPksEi/TQvY6NWdmqkLiNvgasqyJpop/xzhUkspYULxIMF5HdxHndz8Grb/zVFjVlQ0mQWR2RFXul5BLtjG3s0u9miejHOF3u34ELs9AgHTaKeqK34UGY7wo2taHRWBH6lCNa4dFmafALEakDt3I7ylMv2oqtPA3uU5MipadZq/DA/AYlDOCl1kZC+Mg2KYBsql0BP3jm5T3FUfOYgRtJT3zZYdvekLTEGVkjmFHXODx5k5E5F8d8WAzFb78jQxUaWnOU1oAf3sIMAuyYLP+TCSpUKNw9NDmgctTW2mnUOmlCCZmeALKHDbKdej9CI3VqbWvGShoc5nt3pUpAgUS1zEPU7Iv42xeg3nhqhzawY1DDChqMFQYiby8Cvk4s9nSSeB/RI/nm3fjw5VS/WlUPNrcxC0uBPh1uuOY+YM+ui9XRte/oQfsCoBTIYAwF/agrP0SGc+GZcPpqHaAfE7nTmb9mXMu3KdScl12Blj9UxJbI/SYT2pT8FzGYYWzgtYDZGAJ7hKtQ3V7XtYIjNvuTU3Km2KT6+cmR7VnS25OjIIHzHwwreaiGkj9XNhqZxIUAeQqJ+3MHfuR3lKZftRVaeBvcpyZFS06zV+HkXlpIirs73xZhfGQbFMA2VS6An7yBQN3SFQeoADbBCTc9LfRoyJIgCA82BAGvhRpy9v8qSB8BQfBb04QBY2VCQTZn0KH/iRJ8ZxD0uY9kRYpIUAHakWthiur336j7EPw7bDR9n6bRxE5BZPo/QiN1amzZYBAn5XMvD9OWoUWdRRaonZF/G2L0G7EHHtj1j2BKDAQao/UqqxbPHhtf4Zn/MmbnqjcGLwEE/usgRMI153Y5P/PNgYkLemcPlBwr1qtM3PqmSs/RngJuzdNrODWXfAXerSrzcHbeqaLVrypYrB3eoUhTHGY0H2RBWXPTrWQppfjz/jsnz1v/I8yp3jh+zxLHG0V1UxOeCFkd/wjN8U1nvSgpmayTCMMwAExyH31uae9f2pEIq5Q9S7h0nZ5j/ytiGwyPNN0yMSEh/Y/4TjtcbTgiuQnEARPg1hf0nusY/U8Km6EMI+/D/R9QeqCk1911ik/lIHXGTSZWHT490ffE9Gde9OaEiqyTlqqSP+IUfqIGmTUBkMT9XXRnR7euj30I/WJspAnJYwraIY0ox130vcFIycRvtB8PGcpgn+iWnvgJuMYXa4GrqGO+l72TRHvUjgxPKGuWZRkJhfbDQQZbUH/1TxKD7xdqI9wt/ahbtA/rbnWQGepEwjMKM+sqf5aYAA8xz+SL74xicdcii6w2D2n1A4ouuyaIzAVExcroaqcp406smOySEt+Y/uzGTO4VsbNVOim87FK/ofef1iiC8rkYt0TBb3xoz65LmZeVo9RUHk4IW3xgWa3P3TqdmoNErZHxQZuI+TCJzp5HnmArbdJpLBZmZ7eDCcWByLj4BsMjzTdMjEhIf2P+E47XG04IrkJxAET4NYYLy3nmASJ2OPuVuVe2M/LkPcj8OrDYPafQ5o4wcV02nIXYZQOmd59sqx4vWLTmPjUmDmKC2oRmw42TTvjJkr+h95/VtfSE4r9b1y6M3mnZ3hCOjErNjoP22KTbIvlk8x2yQQnyAGEe27jC7XA1dQshNJc3BGRTha0+nXtbFt28i+2GgXamh4L5/HUD5LR21Ar4ipDN3Kp6dejY2NCIQ8fs+D6lR0vfnS6srXnYnyCkFEpb7pne4nXJkWAMblWkY5ZMG1tGK+l4uNtOiBiBQBUr7GTH4RER4cyHWRswqEAdSI2yNyKOCCNXsBaMIWJqqZHllycbY/JmFBzdf6ROuyE4lDycz/4tjwXR55OZZszSSJ0kQUnuxU8CSN+Lp4QyhsGNrRC9Rb8XptQ9CiShmfXKEKhkIFYXotGsYeGf9nwfTey9kVCH2ybD7ZARLph9LJsfyGPv9unpO5Q7yx/m4rgi+s4mJLsT5HBM/Xgu54CiRWMmPwiIjw5kOsjZhUIA6kRtkbkUcEEavYC0YQsTVUyPLLZ4vAl/iHLsRUxlghxwX8UkoyFbUuncev9d4chI6RSZZtHwN3/lGlnI1sBfVB5QmgZefZ41Rsx27Xv/ygIXeKnlqUyr8+t63ZQeVHyg6g+Gn2wgdOtXWyzu1C2ylMJGdL5mOE/6fVR22dlaABlEhJ1iwYHwBMfp868DnEwTdaauu4AyQyAivl5S6TOn8VGFoxdSFUf2ILjbHun7nVp4llP8O8L04JuPTag9aRALTII2E0DLz7PGqNmyRMvEggQfHGjvyP+nCQlYUwFg7g5EfX8MyUjp4O6/74bZ6l7gceEuefmZpXqpNLSLUXZWgAZRIQNa/wlwIX+xx03gN+bNQhJdxhTV2Qd99whATtfzWFs50Ziy3Qb0KOda7f124BVFiw+/5hY92f0CQbVZzvwG2myJSeAUOZEuWZBBlL0fbms9srAtMTY2IC4AZzZ+TdGsMuVsudpbKVJu1ExBwEu+D8K7Egfse6hAaDFtDw8a5f1i+9i5tqnVyXCznfCRhcIGuCjexZYCr47eJTrJaW5Y/CGjK1iY4pJ6/8Mv9YHWPXW+kUC3QCmDr7Pq5ChioD5gBS9bxO2FsyF7fVZbzGM2Rad+zJ2FWtvPGHTvCLoJ1EQZK8nV/KzQB62x2JgQE6eEmM5IINQca/EnLQpoBO7bK0ADKJCBrX+EuBC/2OOm8BvzZqEJLuMKauyEVt+4QgJ3Iyo8jRNBdMS/VHupLmpC/NKKIYR5d5cq+Crba4mRS4PiGbRVjGekgndgT2yOIby1416reXhVly3XazgWUAw/n9oTL6EIjJG/0D9whJZ9PIIN0GxLx85ggYF/LoOEUXi7NRp3+my8j4qwQqMYYwWMCfYrA/n8wHg9TBJLHIWY7UEAIrXq6H4VjBtHFP8ijdCAul0MAcIBM5L+XZw8BPbI4hvLXjXqt5eFWXLddrOBZQDD+f2hMvoQiMkb/QP3CEln08gfAK6+rqPsGzfMH9Z/KmMvNnwyMrw11zAinqTtYjXDqXnsreto0v/9zl89k5WqoC3sbI+0JRMzcQWpg8DNu1/P2zi4A/yxaMJdkPFS3vbi/omp3es5jdjh+SJTCWFt2wIaPjf0D9LDEp48HSnglK/EHafgvPqYENgIbCI4tens0qolFXv5UlmORsfFi6Hw/Qy/PuwxoZ7lYJHE1Ba+BPY57Iwgm02DW0lyiEbRxT/Io3QgLrEVYHV/N3kZqsOWwXsCWrqNJTKS0I+LJi63cSwtu2BDR8b+gfpYYlPHg6U8EpX4g7T8F59TAhsBBjutWvT2X9zTc0jdu6+sfFi6Hw/Qobwt5vgpKzqhdA4JlGBT/3zlq3yh2vckJIuHwhBjkKKuFTvMPAAAAAAAAAAAAAAAAAAH3ZAXybnF33yQQ/lslLm4SYft6Yf4NzorefZ0ngH30gwIgfK7PgOfbvEGQdm4z9q502dxxTbO5zCUHBqiXQREW9B8obzX4eP03nwn5GK/OGehBtjNSs3U1M2/7yMF/b8PONoBg5e8CvDPkD0zrG3F7fqLDmZOLI5aal0CQOgqWX0HYxH91OooVLIEsM92NwoBAb8quzkckuenOAbVDeAjumntZir5thzZu8wsI5CMmW8CmgSoTMmhR99Di+bTrpHxNrk7WOIjXGRJmXyeWFkBe9HiJqAxCpDB4xqgJ1M3j5GGV9jWmCZkfKQZnGnEili4McVB5Fzv2/lVSvoq51Ls1BZP7zD6BVlVX24liSHb6xtg+bTfMU4YToAY9HC3tMYrjTJv4FrCOM4dwnIy54Bz2QxYblq35Yqkz7KgRRcwzA78tNEK4/Ly0s8iAVn9jKxzXOBjmH2q3L+g97xvkn3/6KjnrjuTmn5mpKFjA7LA1495HSkVrTQ5gN9U8BMgK3+X+iQksTbr5eEtD+kXy1sj4+3LmtTOfVegVPndnG+DW2wrDEOX2lGnxMmNr3QetX4pcUofoG0j6soCKdoI6RkdSESEm8SqFS4XRrgW6ZXG5Rxa0CLgYTIzw/jFVICScbfPJWEoglwGPwmxgX9mAvZ3itVb6cCndhr2w7HMYA54W6paNl6ACue3ZbWqAFgyl48Lyw97oVviNZrCuQ/8ivsgScMuSr2efE7F77BDQTifyaDz0iLOSfKZtUGQ9REmMMLyeDB8OziUgmXQR5LrLgjy5Etg/RT6t//XgpY6g0veoLK+v+y0zZVVKqIma45EG4PuZys3BUA1mR9hqNmaa+GHjc3HkfRoFzRc4P7T8i1idVQOIC6GITnBTeiwqT5wgMrUbrea2qw47LMKkX+RMyaEycBPOd6JjCGm2HAO/SjigyWdhFJMugVRp4HZz5W2szwn0Qt0/I37Yz0rtqb1WAQN6UmeYloV0LPum37WIFASO3S8HyaGZCBTwssRES7f6/wwHCRjFct/5RRNJN/FjZOYU4St6OV+/xJVFs0QMtglWx+74gJ46Gq+/pBTbqhI9QQjC+NJQ80HEINjRVno+y78Qu9Wdn4qGULR4Fk+e0ulFEK5Mn4DzAz97WXbj/uQseSU8Puu4wPTuym3P5jGSQT654S2R5NfJoYdwg+giuCgGsw4qKqnwoh6nNDIpj7bIZf4yqRlqcWOn9UpU9NJMmJzhB//U03xy76wnyKlVRgn8qlZTl6SO604DOgGaxzWuOQ825/NCUSnC3q9OblO+yuhS8nMiW0xT8skmEtKla/8Q5U2/9GON7i8wpjaGMlzhQfb61KMQ4iEZ64I4o8VWBDqE8wgqOUX/1/xnWYVCIQHC/Xna8a7heEdSVXNrp18FYl70Hs9iG4pNfPvN9lLc/MloAGfV98Wi61klBR50S1tI7K4LlsXtCjg7tyafHcQWyXCZXCIClM3uJmPikGf0cVLpWgAFmveZQ7UoCK6c+UGRLPg37ZLivao12qVwoveOyjAK8dAVSOABNy6XLmwn1eMXhaIMY0X38jz3jZzlxQZF99IiR+RwQ8lXtLyFSx5hp+8GmlKWPFH26WcyiZQoC/htVYs2RZuDvWPvtCCpsXFdWLo8mZFEN9LkBGFQJhuDMwJ0WXTD8yyUFd5oiuGRQMJihG4WY9+3IRQMdjbR8qCoZfJPzTuoTZCb/VKaq+byRg6s23+/HpXGYkPcvRXloM/OoyZlRSxvcS/uDFYz2+M6rHGa2BmAG0HZWMZX2h1YDfPKHokraBR9xA+bauwjgg9yzQGVxZtP7UZ5PY15cM0G736+stqOE9uUVoC6eMumg+f6oIRMmnud7Su8/RD6NuAByhzTFfCrS/aTq4hqmmSJceOGpFqvvWbEMHEzTi6CfCc4Qf/1NN8cu+sJ8ipVUYJ/KpWU5ekjutOAzoBmsc1rjkPNufzQlEpwt6vTm5TvsroUvJzIltMU/LJJhLSpWv/EOVNv/Rjje4vMKY2hjJc4UH2+tSjEOIhGeuCOKPFVgQ6hPMIKjlF/9f8Z1mFQiEBwv152vGu4XhHUlVza6dfBWJe9B7PYhuKTXz7zfZS3PzJaABn1ffFoutZJQUedEtbSOyuC5bF7Qo4O7cmnx3EFslwmVwiApTN7iZj4pBn9HFS6VoABZr3mUO1KAiunPlBkSz4N+2S4r2qNdqlcKL3jsowCvHQFUjgALqeTsAhJ/I/S7HZRZ04bDfskAeIZyNop47pCUJUnhb+9UVXQ/07xsC6RnYoI6aU5hoT1clv3vYOatgyL95d31zPYk2mt2ueBGGVC/+BdK0CC1i043M6Vtz4IBM9p8nzE8T4WnAMt07zEObOOBNVI0eA8ADaW3XuZsKuIjADZ3WNb5OWz/funOYZLf5QNYbBSb5jgHVdk/qoCMIWvVwveMOkzsoBrPVs8g3nx2Im4zU1nzzq4kkIykFe2KyMAqZYQ9hm0y6mIeMpMusYZQRoJSbbnuKFGrBVOqcADDO2N3jJyY/+6dPlzoK7hPfjuLiirkpbEEf1EVumNqEfQEPAJAI4bDZ46kI21e9EZnxtrebC8LUfBIUNqA5nHs5N+8wsC3afNO0/+X+fGTLfGpX0R1RngO5NdrZ0eHNnCdRVS+Xg7iI7N4NSVvfnnXpCe9jf7WsEoLZoXexIgLRpfxfDrNnagjP+l5gcXCmToLE7TmeYdZ7iCSrHKaNI2XW9w/CdR6OC2/4JmG80NL0F6N1Dcm996GapxtxpqLtvc5voLDhgDd5p9i58Wbb2WMoQGAj/GxVGLli3o7TCB9mLJjSLLVkKylM74LlHq9W7vwbs7ZoPzozH72xf+b2ArKDYeMIV/8HGExN5VmwNKPgodfiE38zA/+u/UHW6y/FOurIlx8yzJBF4OAF1Q1F5D622awdp81wXDOm7ExWRlTiERWO0Ao6PIC6+q5DCf3WG2d6n7TRfZprOEXveBJJjSO4O59C29BCStnAV1cANbeuO/V0RR1dIe6N26pubJQsBUIHWF33UY+8nYYGHhyWP+U/nayIUzEHtSoY8YTEa4quDg9I/FREKa7ptTENZ6UE3krLICNKapiAM0OsR13hRYqbbGMqalw/Pcn4azdVnIivsOHuOvaG6L6F87KlnngAj++wFZQ+yod/VYGa7BVxqcdt4Fcn/eCoDGdgbkrbSfw/Bt40GZ8ZozDoVD1UagLExn+QZobSRrPcrNJLffsA6OsyF8tsjQ7ZJjh5pfZptf/YUHqcvdPrvhKlnQrBeKw2CxZOXtCFXDuezxDinmnOSDUJTpbYIYBcopM1RRjdbYhwt9IG5clW1tAn5VPtSiUN3rlBwKVrmde1x7FGcG+Y7yrNrXXBOodkFKgFAOacW/lUEnXpllacWv+ArPTSlcaUNaduLwdzEXXZZKkT55aSXDWlTjz8aMRQFK64gJWCR94NBfx1WEkgq5AHqInC63ZaR3Ok5EBRHkwucnAM1PdUtwGIhmfSdnvUww887ES3YAGgGWBNKdoQZ5gg/zlR39FGSry6xxapQrbpxzPj1BkV5+CAd5sJzHyP+aKjAraUns7cwfS9+9+XFo93Tj5ETcgXnNQenlLHvJ0lHbkfu2TjdTqJUyO1mvR6iYz4PTZXx6QlHKSEISJiaOY/sGTpZRbp0AvskjKAgbQa76ilfOLvbH1MvXtG5H49/HyQqXNuKy+vaA3/gDAQa0E+IFVeSgpTiwYI6IGQ6gRJ4fQ7YGY35K3r6yxza2LRmXGpe5dsb9ZmmvPyTrwXL5hOzM5r6CiZUKjKpk+D3bhsKjdfxTp7not+hsqEDsdWz08QokT2uKPz1u4IHbbequvQaAxGbvCcioq5rWPlWjVV/Z6cf1vHwDb3aO+ieOv6g9TPIGXjSFSELYN9L/R5lFLD1vW/uZE6/B9eIWGoLz+ruuHqR1L5bpTI4DGD5XUrv2oTWCz5/83TFmby2GVBvlEHesG4lFZD1Vv06EEvk5yzOjy9Fb0nFlplAdWlrxIsqeRLYyMFtx4RBAV2NOEW+I6vHyBx3Fh+HtzAbqglv9fyAlZgSPyWaJnOl8pcfFylbKX0+xlbm4qtAMMtfi8lnb8/Klz4whAt7uKPv1G1y6QyrqA1xelPz57C63BezrDh2fjP3XaqrfX/HH8FMLpvIJxWIFYy8uPosp8hKF18ImPqth187jaB13jqjQ0OGmgNYE0PTgmxL27aqiXhguYj68lIOWMtsXffAyD0NiXpd3v9t/xbuwcauBwx+F/rAuH2v/ncd+ua0x/SXhggJZBpxk1WyKEIiDkDcxgdUgF9pD8YTiVlC5vR3yBSwBbeHHucoqiMFVGtbhBY3xovd538RpjiPVkbB3a3/3VB3tY5/9FSxG7W44v/ZeMedh0jaujZxw27PGHbfv5Zns5ftIcfTEFcIHCvmxtb006ztDel62k2kKue/9zvjT+IhBgtVPpDkzStcWdTRermu5RET7rHV6eHxn0jDk98O6p/k3DpNLaoyO3fHNA30AXTZ6633c3EEGDAeYhWvwjq631OYykkdRKWWX83QI1RV+Cu7Z8FcP9FsdNCTt41vt/qW5+8cGI9G9Nh4ZeswR/Fj6J0i/Sz3iYngibotLLL2nvWYc7cuUNkRxpIHvv6CPcQ+St1fOrZ6X6LAIHpYfPQ4s7dbn7hrSwGjPdphNEpyPt+Tj2v1CmO4DNEznTh12X3UsvhgJS5Qa7qjWbUs8pki1ht6QhMx8lrpThsICG5zS5/8zUWqCP7MWAwUYQ6RHfodf9C08bLfWXgvhhDeKN2fGdrmREapz8GQZT5d5Hf8+utsAkFZrmJIEgoWmj6uEhrSXdjH9sDXPynaDkacCEdqvGbxXJ+TLsjZL94i4E6Rp1DLOv2rYaDjxoXHc93rOY+2FsFoiGTaw8GvsNUADcZ+74P2c8xGo5QUXOrYovjXDgxQI+TE79F36NSL9/SF10kBkH+6oewJxXnQHpCljZr5VFKbip51+6oKG50RK0c8o1fCdL1GX+oR8eItN2Rj/GstsAI9jAr6KQq9kRnHBT+wZemGJowQhMAQC8xiiWXEDlKzyQ9o15HTt32rgtD7AUO1yb6xEHfOG3nnIpiIlhlkrCAck593OUoBnydR3eyKzMwkOUYB5bSGIVh8W5D7W1RG1WFgRqg0ffevAGcKQmXByM6Bo/Oa2SWsWQyX5/jsVSxp6MTNKYTb9t2o2WcVL5BOtUF7BMYvVq8prfFUNMK7AiT8cxVuSENXunqWPof2ANfhHw3pMiMdrIdnMwc2tFoxFj7aeIHSKbqHnSdE7Q6q8g5CH6DqysVAGXDTaEt/r+QErMCR+SzRM50vlLj4uUrZS+n2Mrc3FVoBhlr8Xks7fn5UufGEIFvdxR9+o2uXSGVdQGuL0p+fPYXW4L2dYcOz8Z+67VVb6/44/gphdN5BOKxArGXlx9FlPkJQuvhEx9VsOvncbQOu8dUaGhw00BrAmh6cE2Je3bVUS8MFzEfXkpByxlti774GQehsS9Lu9/tv+Ld2DjVwOGPwv9YFw+1/87jv1zWmP6S8MEBLINOMmq2RQhEQcgbmMDqkAvtIfjCcSsoXN6O+QKWALbw49zlFURgqo1rcILG+NF7vO/iNMcR6sjYO7W/+6oO9rHP/oqWI3a3HF/7LxjzsOkbV0bOOG3Z4w7b9/LM9nL9pDj6YgrhA4V82NremnWdob0vW0m0hVz3/ud8afxEIMFqp9IcmaVrizqaL1c13KIifdY6vTw+M+kYcnvh3VP8m4dJpbVGR2745oG+gC6bPXW+7m4ggwYDzEK1+EdXW+pzGUkjqJSyy/m6BGqKvwV3bPgrh/otjpoSdvGt9v9S3P3jgxHo3psPDL1mCP4sfROkX6We8TE8ETdFpZZe096zDnblyhsiONJA99/QR7iHyVur51bPS/RYBA9LD56HFnbrc/cNaWA0Z7tMJpybQdv4onL6CLPffJPJeZKYT+IL/yvCCt9ITjgKo6+SHYsAj2Oajhp6PkYL1gk1E5udAwTKCJpL9GxtCJhdiVrtmOcCfSqn6JqZPG6pWkqFjtCSPdd25tr6IdiCAWXopfIQwssRMiY6QzLF2Yu8XhjFEmo7esF3UeI/4u1MaL8lYjkNnE7+DBpbJ6flYdIv3tW98ng5Xduf9uDzC8JKTTKNgrhhqciXTq0XG1DzRYOQf7gHNJVrLNKb1pZDQHpCQdQ8JH2GGl0nHTDgk2dP2Qj/RcPLvcDdP0N4EEDEAtu8sH39lZSJeiI1zGPTiJtBIcA6DiBilztLvXa+31FDLQoDBxDV6sbhTIoFofVEfBKLIM4PwFYE7iEU97lEoJFXYbLHfTu55eQNzM2hyRGF+pPmJCGWsK5D7dTiAG7PlMy+aLL299U9bhxD8pny5AkMp1jSKWgfCpBzKIqgBxZlDxj9dOzAq7UhnE/vlxbbw/ymkJcWT3HoUqcFQkmuTVfnUknX9zC5wUhnXF74O8fRLMK6MjCZOvxZHzZM15wO4yw93Cr1ShoNRZgJByz2nfcZ3f5xRnf5HNII2uvvc4jmS1rggSBlwyWM/75odQaa9jbeivIClMEDRIQznvXhlxBpe5fBXhHqsWnj8giBYwtkqsvTWwWxvq30BciAJJU+oWO59TOz8AeoSgDZJWNG7djwkd0b/yDqCb0gU9aLwyaKQ8BVe1SVLJ7/nomkTmuouJBuGABeb+VDERABbEfFPokM3WNzKnimgqKqmMoGMtBryIWWpcrPLI15mNrO+2A+Ek0oOfqlI9ACXg8u3eObDjuSkkYUYhPSBDt/54kdrNh9NekIjNZEZhH/IOhzN/xrrWCEb2DYU843o1G7xSahckOwhJG75Cc2/ALxOpa0nrLF2AD8XYtdVG2wSETU04Dm53Xfjsc0IJTCj7OS2kiKv2r9Nir7FVjg+lcfQv9feheiXn7sBN4RPCQqQEr2ZsZ9AccFlYzGkcW0adlREO9E9oFosy6x1V2E8kjZCH9DKclWKNU9LqVK7GgiGVPB43Xc/G+U6N513BufKXjmNCM5BPaLqOMVxbm0enwVYB5AqCKHxzKnDqP7biA9uzqJ7WYGWa3TxpU9ZswkF6kWnBvwQQJj3//V5WKH6FCfTmCS+bWMLEa7WHqU5tOoRpIVg4N5ZwrlHvTpSC43lHx3TbeoBapSssHFnyID62SNuGoapYSxQlk5yMwmKK1919QZTPYxXtBbLi86IMn9Wd0tvXbqEhbcONkL1RmTVhy4QjD4NxZdR6ZXYnKHciG4hLPhoIT0Cii88u9qPFmVWLPu/WuSlexTG3msTDbpy4dFc/t8QX4nWGNqAIR6VnWHsb8bUXvDHMIjkNPPYvF5sL6DqrwMJseC8OLOULVIWsfeCwpOFsmYtm0sulfLcgFQhNVMZQMZaDXS4QFAsyRDgvDCkjgLu6mdqwedHWr2+YaygMJA7VKYuIf5w+4CfFckyMN6894ILmfNMGW7uSqjYsI5nUpiceSXVZ79hX0peB1M2tEIUmCOor3vmSqNYxRv2ArygMJSTu5J7Q+Rlw7rO8boYaF0BcdtH8Kq/AfQwm+rRJ1n0Wvv0Q877FmCLuQf19VBMmWbIt/OjXawN4Rp9u/CfAaZ774uz6tSXoKPVyA7uPC+ccPnMdM+Yp0K0y8Xw0quzff+lvvmg7S8n8Ub4DpdcRQOWbDBlGgXgpvZ5slkA5vTbM4nv+RP/cRfZzZw6ZnGGmGTWmV8CJke/lxD2VMlYOlwMQlQNWh8nSuA7RF2VpZ8BZc477uLea4yVz+Uo6cHVzoV44CMBZ2TbRZ3gEZsFVj+HOkzbyUTjA9bO9nEihi0bIuMSjmV/iLRiZP4ROylq5rGRCfumQuZVqhSWRrXM1KCNqNfpDRnNFq2tfEbiPz+SzbeQ/Uc85eT/qj0aHlS5Opd2E+sct2ON6uM3pA6iHA2RuRSt7zRzQ40LKW+fHoqoShMbRq5+knnRIZusbmVPFNBUVVMZQMZaDXkQstS5WeWRrzMbWd9sB8JJpQc/VKR6AEvB5du8c2HHclJIwoxCekCHb/zxI7WbD6a9IRGayIzCP+QdDmb/jXWsEI3sGwp5xvRqN3ik1C5IdhCSN3yE5t+AXidS1pPWWLsAH4uxa6qNtgkImppwHNzuu/HY5oQSmFH2cltJEVftX6bFX2KrHB9K4+hf6+9C9EvP3YCbwieEhUgJXszYz6A44LKxlkwzEvSB2jyGL6AICmDCz8qaciOw4or0l9VivnzVNb1q2mZIJwkCWsqV4JgYEDwPbCBN/kaiMt/oGgyZM6I83H+XzyPtK/dNkRVJ8O6wlP3/K40bZ/5Thn2TXBJLoCL2NZJNqeCOdrkEYofachUfW3ixBfoUJ9OYJL5tYwsRrtYepTm06hGkhWDg3lnCuUe9OlILjeUfHdNt6gFqlKywcWfIgPrZI24ahqlhLFCWTnIzCYorX3X1BlM9jFe0FsuLzogyf1Z3S29duoSFtw42QvVGZNWHLhCMPg3Fl1HpldicodyIbiEs+GghPQKKLzy72o8WZVYs+79a5KV7FMbeaxMNunLh0Vz+3xBfidYY2oAhHpWdYexvxtRe8McwiOQ089i8XmwvoOqvAwmx4Lw4s5QtUhax94LBp16eYFEX6GoAHlSwUw7iaDjI72v+mk0uPZBE7F4SGLsNyCDzRFpk8zsD4EbyAcEHGIY6c2EqTpNlj7LX1qeNnZzBbh8Iyd75suh0o76Mr9+Ec0JVi90CPDa56isvWAnemSbHJaSaZlEMZdbA4hqQv6ogyCjsuR6OfkIfYA6ZJGHYCyT97lcbq97P+EfLbpCi9iXmfauKoij4xJNB6fd2JzRomTIU9YNTAc/4wWiGxNKcNy6lNSqnpkutFaOqKU18HuB7ZlonlAUX+DKUgSpVgF4bMMSwOf2DSDtITPWd8aDcDsGEOWL9UdAAAAlIggcNq65yiyuoBPz7rro3qVId7fSvydc2hrriL+3JWCKMZwz0en7t6Gv8ZM0f8qPmggec8VBzEqut585DAkGUQCM5YdRaxPUENZQMaoPfjLU0DBu3MmMwk5X1OJnmd1QycIRSdI2HSp/M/WisMY58ZaVEGwMmp6Omb0BmssCBAexavL7+iFrQJh/azM6QSengcbzCgMdA8BegmRhGYYExuURsFctfEkTtyX+TumcCrDfql1fCtN2Du3LEPide/ffjST7YkWQkjRgQwR+dpXX7iMKezWbB8hBa297DaAAAAYCfGbV/IlvPfGLoc49l4SEm8xvmVEp1z8klI1jjDSdl49Pdfkk09ZmmLivJ2kcGQLZVqgmPFp8809gOqXO1RVygPc/eRTSpDtuwdRpKjAXfTzQEnm2/w1k4t0oDP2tMcVka1A3kop/nlJ4g2rz0i6lTSoSTa4UldzcKTv6nlKY/aCjBrk2gP1NOVyupuo5X1ZPuWhJcfXCIbCDY1loBJRbwqtcJJ0grwwKU1npGOg8YpDHTFCHWZCYAP9DI9NxdxIOLIzDEZ05mZpJXv8xnEpLGab2S14SoxM9y4Hvb2IzQA010XAbOR/ZXpe1VNzGigne4QgpQbNnxE3KNvicFsHWohJyyiIv5kDZiuxfO/DhwN5P5dl0CJlyrdHIh8pnZWYQ5/jJe+u4t19pkXa8B9BWqEy/sVi7xL3C4zK4QBS6sqi7FxHCqn0xVzc/E6oZS6Yg4AtPzPUiCiDYGTU9HTN6AzWWBAgPYtXl9/RC1oEw/tZmdIJPTwON5hQGOgeAvQTIwjMMGmQWAOQqSqX7nRDFJJBmUsilKVeD0oErn5WWAnD1X1w8JU3fN8GmO5T0BDBH52ldfuIwp7NZsHyEFrb3sNoAAACX3U5ctEx82+RlqynxW2ZwI6wlzpFRnxXrk70AisGKRZh/Y8ZXymY0KIJl1ODDxkpiTD5W0RW0egr1Ijwr52+VDeoQVfi7WwlH0kQFpgud8zmepJtmhl/kY+clxVongChefYbNVjgdSd4783GA8kH4evHA6KKhBBq/SgGWOIqz7i00t5S1JWstxG8G1c9dddG+RRiZc7tk6hYgg/fP4P1zXi6baXTx6022p2jDlO1EkWhz1DzaybNtazY14i42N5nbQTJcy5tUh2df2SmaRYdpEvRMOtauGdx+tDi8PhDtagHv5EnOQ2gwH/NbJhic5d5ofsAKOQYEwDPNlRoch2TB56cNWsTypc+XeKrAtGs7YHdiyF1xpZSlIGZVKEPam6plTrYVHlqzp4g4v+sJtp/VEEw/JbotPb2B3EvvCHpe8c4VMMWGDF7MT4OQ4UPFjx7Xk5iLpaSYesElGvDzhYzjZh/9fD80UycQ2vyRJyhgcQgC5pf8X9DqLk26FemFN6W0J8R2xuRfyjblCikmTtQ5061NsQ8qg1oVeduLcgPPrA2mBz0795l3EILni0gWraaM2AabgJxuZNVT8cMqsiscmy3E2/geY0EyeSXOwSfgYLBE2hao9ibImBFQkA4Xr2WljCTD/QbCFEy57wGvu2j1ZYWz+KEnzXqjyHXvHC3bjyhKxKw1pB4vZe3XQ+DtFzsfcw5ieaUxIeY84i+BMRrePmQyo61aouwVAFpzuuAV0TdtHPbd1UVVIu+dhw7plsVrEYmsohP2ifJB9uBL03kSM8ndMZn/wft8Rzdlt0L9p2DorEcUVw+317jQFTF4ELlSL+VKXKDlaQ6OB6YDypCFYl9TlRfpqTP6Y3ozW6498OtadmSzVLNQNWWQDsWYP0nyrAMmLO8IRBIOWXyHLjbsH/InJ4ntdkt5iUIkzJyzpcVcyQxmXNMRBRR0WGi/1kqVuhFE+Kdq9tKiBnJq5vrCAopeQnU45RDnITKiieE2oVXbyXbs4lcNJgW+Vni39etG4Uaf1DmJ5oFfODxzC7Y0ZJiPrsWcaHOEOJL/A09CPDd9mu9KrmN8HJd1SktSyZQlixUTPRozqXKUJ9cDwRNgMLOFjONlTLVzCWWtJ2w9BMjB4UHxyZyD6vPPQ6i5NuhXphTeltCfEdsbkX8o25QopJk7UOdOtTbEPKoNaFXnbi3IDz6wNpgc9O/eZdxCC5TDMMqJPKRf2qzM4IAN53JNvis1oZn4F9yWV/bA+Ca1G2nfs6EQ8dgdgibQtUexNkTAioSAcL17LSxhJh/oNhMTR7XQ7uCjomIcf1bOPJcJFNQzUXliRoXjXsqb4E7QmbOuf7fxNE0LB6c4swGxFA81dbcMzBoh7Dbxkk8dx/euJJ6B1UyoMBg3ch+TFfwwtpzW41eK6Xyu9RJm4pdcab8j0tXh4Eeffcz3OZRR9OwK7rZgqcvR94tgdIK6/ZGjIbUtoQj3/3Z18oxbukdsJqbxyNHUCIFN4qjEkQ6Ql7PelOFvJ9FBqqBaSf68Q4hxYxA24+CccUQEz7RV+uEJkEKA2ySXf3gklsGE8umhhPOquyaVpkMdy768Z7e5/8a4humF4VsEL9kIkP9nw/u1H+ZB7PXHIjhhJ8g2PBIf63BQhhpziUZYszFStgbLP2tbC2Gfkqn4CZ1B20vPtRlAI53SmYCvqZIc4QvM1yk1GS/Q7NLNWirscBecCyIC4iR0zqwYOQWa3FdCyS7yxmf9CjFzy1zRrhwv9DVhbrCAK4mWXIsZdzKhcTmW6ODvEBwOwiJgniyaVpkMfe47nDIHCZ8c55XyRjg9OjM0UH6WssN+dga8qRKJOiEAfUNwV4RrSCrAfuygtpHoQ99a4aVrHaNskdUSyN+aegENdRaOvqUqHqjmUok0WbSVq33L+HzrdSvj/ge3meFpRdwEEVvbL+T3bp653t7tahlvKevDaQh6sGcpRSa4gE44ogGA5a24o/NcBxLtFrydrfM8geBoClSG0pzkfWq0HCpbM8A+SNTi8a4hul4m0q9wGuAveF+8n7+wA/+n4gJDkLSFU80dmxrxDdneVCZ8fyTNxS65DDoBNYIvPuLRxtKaKSiayLRzFQpJ3U3nI6/mh7miR8yozdFpL9Ds0t3ueHSQZzP9bEXGDbESOmdWDByCzW4roWSXeWMz/oUYueWuaNcODcWPu8kVTQtnzskonMjmhsbCeNRT/oismWm4dfD2J7+GtsCa3ITl9qcBc6jhAI1Sf4lh9GcGoGInPMce6gFB5fPB1Jbhvdgw/DsQBk5ZcBuPQipnyWAuPk9+TtSHCTrSxO9si+vZfjG6t7ROkL3EErNOyaRATgxaiKyOur/7QsrZdNRN5aQIJtXYEhwYRAGsfNN1Rcq0aH/iuaOtP24TdIdrZTMaifo2qg7qVBDwxvH+LfHrfZh9HLTP9QMrDyIhFy+iGNbA3rmywFw10cG125THT+Ue3OVFijmZ0mAtyY8JBM0h82g2Z38jimMLYU/1vqkvQL859LS+/QUaumlv/mH7aiMWCSX9IM/SCQygn39dD7uv0FgCXrTKULXr8eig5uc0pdYKke/h51esqcaoFkXZDDrv3/umc41b3InY+BgkAAeYxi8h94rQUY/wgSHB4yL+i2NjgDu9oDK9AvNOvtGcb9uAG0Vwn/69+0V7wroXJnkAlR/Q0OAzNwcGC83a+WFpL9Lb4wL3OiLvvCeUbBtIgt96dax4RaTckruRaMrJJ3GPxmMTxAJ8ys4m5yQHIplpiBoulHgk6fZ690eFmz8fr7ofFAQ6KSJnhIOpi5aYJixNcuUY5Y4jTIUndx/Yoawj1CzHiJpc7gmv8bhBosk8Yq55oSf1dQzd2pZhxnQiORbkkOMf4B7/LeWLzBS6QAbygbCPdyA8re5erIqq9UrUSe2k/VddwSzfKSyw3x39D4PjVeQ0sOmvwOjM5gb66tx6VZEmrKe0gR6D/Mw2utQxpd6S0/xEdxluz/sIwk1Os0m1A+oP9aCoTgGEAYcYWfGxNDzZC29bj5CzkGNXA1Kn9uLzCGb4wp9sUWgeIz3wq15Jj3LDsCwsSgpcUKGLrwoTln66cv6YpXeyjpw+RVWNCEF7fmUZtW9KYX7U8vFTfo/KRk1tJsOAKZOLZqBoKKp6WUlD8UBYOKKFofVqsaNAaFJ3AquKgVJklT1U2Lr5CPaTI2He9bMSIx8WeH/4kgP+d049bv1GFRvAQ9kRubUZry1NeFAmg1qk4SCSJHGGGmxIdUjE6LaJ24+SnEohQIheN+OHIhvASRPQiJMDXhEnrfX+n1qnZ5xsT1l5Chz5fHecovQpNc0ebprIJhW1KDM0x5oeBiJZiK9FdpfKPfBDOcOz5GLg2pE9ZuzZkwvjx+vyp+2uUmH/Ohl70qLpBIf3XNf+3K2f5aKZLZEdBU3Tz/3Zw2RfydNFEhtvuC5ZMOu7D2Ho4tH+5pUKTd2DWnJD7mNOClrPXev0gwwDBFoL02w5b7N04lJM9X2KJGWaadwVOBauAC6DLEdMWbN6YT8qrJ28yPTrkrj4BAnnGm8kXFSZ7ODHQ0ZXNK0b/QgrlKVlxaHxY2vhfTSmvIVUWiSTjIgpfQfXkQASaFr5mnhJuTKb271NGVnBI6iyjiANpthtbp/j83RTfIugJq/toXSGI1g/qdSm3yBGEICXlxTvoeFcbopTPGmK+fVx6rxCO3zFsvsg3GKp0Gd7HfzkBQsPSLVMXfbMJQN0r2XNcXlb5r/j6N4S5A3tArO3TmNtLpqaTNK8WjU/DG58BJ5XBBe5CMvL3bnJs2zx657MZpyYS90pwlNaoNunhI59wRZU4149DaxTx3CmgJK0IaMTmPUg5KxqlzrjIEDkBso67fklZJS9qrG6ebyZEfDrxjPWphG9fzbpUtthkkFwfb7vAOgKjClblBPOIcieyJWSIpyydQzN8Ydxx/Ybe84G3t4/zy96sH64PfB+M8HC2OhaVNkTKMwUNM2YWc43OcAKZU5J4gpJcZh8PjTXDvpPflvGYep0GGcK18Qv2Q9xnhwCXqebHBkGYSOwospAAxzn6pc+kgnysKdRn2BxElrB/Nx9Pew2WH1fNIUYkgxYriszWg0AkQJCNOnf2kFZaOG2cbbjd7R27K1tsXr50Osexh3BdsQSQqr+hTUDKE4tQZA0pH2QJLw4/qPLO3DVAgo8NNb9Ozph0fc4BQYFKJ5pTVA8n5dp5XBBe4/wEkcXfQXawcwk58xbvg5bQKwoUEBSU4yLYbXJAixUL1VtWrkDTl6TRxrC5r7JcuL8yfNhSpChrjUSIolagX/EfwYhc/lw1mjcJ+wrhzaWLiG6B2YuA1QDHQSKxse+BYsIakFRtYOx9AfFNHQ276TxrnKTskVVRQLz5Geh9KhpSQiuhfKD9cHvg/GeCENY5wgAFf4LJCE8VSAwNKT3qxjNcB951lpc2Tsu+x9ZguPyP5CVHxSwR2AtRyppirPyfisUApKhPbr6ujygDrzVQwgK2OvswUZ22SCgMpbcJzsnJMVYt68Wweh76vIK8hE8NyGcju4ol80ZJOoe7MP1egLmkYZguPyP3Hb+gBWuFUGTdcy401/T2A/BQfQLuEt/QkwUogRCZ7CrijXB3oXXQ8AWTvCI6IZ7QPMMoxHoe9886UEcBKKG1XBwMjregLepeDOq43HHW8n+CFx+R/MNIP05kbAWlVGiNczDTfXvv9gPwUH0CHpqKVSI2bCGYuuD5eRX+aZL/2bP17GMpOKcMavmsoapD/avUA4xK658BMbTzTZrgPvOhWb1xI6EqTohKsg4yjV/pwmH3UcqaYtBlobALzzzyKo/ympsR2E4YpF9CCtUrldpWs40/y+OgGyfIaDMVYprWDeUnsloFsb2kSbPcqfsyDPIf2ct4DWt2mw4/ws7FO4YJVE2oy3Vh8z1+th5Gd67cNS6Qu2qeWNWqRO/GH9oTmlsywNVJ6tOp1gRS7NSFJFDXGDtZNBpPg50HgpLIJ9bcGKB66ztgM19NlRW0zOx+8UppZ/6z39ZQxHwJGe/ZDMRY7GvQO0q5NH97U9ayyEYIoNt24kmazsai2TQbZaO3uje6/04IpkeexZHo+pQLBQagPNjpeNGeEBZWx3hhaQzkHnYtE0c0IANuxe1d3+OwpE1cwio0DRdWQAWdx3JC4B0h0cqhYH92274ldLSyBNZWjfqmH/GO9Q4gQzRkp8zi4rJCEd/t9RpKrq/3lW+9zmsVPrkybmU6b4TyNhOM+YNN7RQXtT2JCDpnxD/KWNe4skq+jofeKmylap4A+xPUZB/aE5pbMsDQRsA/oCF9JMuXHEFk6EvgyZI1zpTE/efBh3x9UXu1VuCY6o8kF1FRnEdmovQTqfrrBoINx9gS9hibSHn8iz+7cvgitVbxCKZjCRLxOTJuZTpvhPI116TDt3IqKC9zn0DsuAYzWVMraiqdCr6Oh94qbKVyHR6aeJc6EzZ2MFN1IRgtWraFI7HibZDST4Gr9MXHuGVvlC0XCmjAyWhNK/mn12U1AZo47vSdP7ChCBwHWiTIbpYEYwoGUcn/DkPm1cVXvIrckLqcesFiBnivrqot6FL5Qy78YzhfMU88+Gsd+JjAzVhXapve/+doGkAK8aBMD8GK2B35SeaUkEwklmLoP5tKBxphMh544qKtMHRDe6nib24KxedjJOzP/oWYLPDjDNadJHmTBXdbbFQS1eoIR3vKyaAhwCcBFj8zOTV3kVuSF1OPWCxAzxX11UbBc1W4JYKMZ1m4Y1osDjkjAX0UWBZDA3C00YoH6wJuiNil/1zagBtIFjTTp7BgL56KzNUJkPPHFRVpicNNriRnWj07LmZRyGNZLBxYcGN1goKmfEa9ml+tP+taNiOeEYGnDEzgaAk3pE/g79YY21WES1TNlOKK+uqjYLmq3BLBRi/TE9+Q49FbfqQ//zux6IkdB9Amg/w4DnM9BCi1QtAtqojWA3FSORcMt87iphX4NXyrvs1tOTYflnTdzKpSWnS/HUodZCqCFFsAgMdsFZSvZRrRERpQtM/gl1AmRvOEl/TpWsNs2uf9HIsGfzVP/caS6seX4OwdOLdqRQrbzn7zp0MlQSgGaq8GI/5PyZ8dJAK9mrYJDvp+MCDAIJ36GLmoJPwrTJGqMVF+LOpCG1tbPc4NkTFIHOel4u2vwiHp4HbZKgMdsFZSvaWR09MTEW8NmQIL1CPbwgAAAAAAAAAAAAAAAAVOJlK9SmVMCRKqYHdIxuQ2kh4hVcUqCA6RFV/T+qWQ+ig0P3Hv/VW8bCjDUjLROr8PAjCfoB/LPXGwWOZ2+UfLzC6qjXckMck/VQACk4wGIzceJ9YYsqbThG4T0NtxBfYCiysAB1X1yaRaS++nEyKVrMuODODcB5wEBtlGd7rAxNwYTy5I0s35KMOxaK+J3yVSulXCT4xv0chXYqJggtYgU1YusxEqvLWsr/0oMg4aHPgePvUGdrtwTSbEYrXEba3F0Vk+W5duOIQeiYcRwSKEsIyWcA4RgacGc+hpAbJ2RaJK/d9yo5UnDDmBYVE/i5T1MIeSfoKQZWt8lUtWo94QbObV/qw5Ibq0zpvYzufZWpc7wHZISEG03LrAmzUANZXL+ibO5N0pVWgs2wPuSWElK44GaKZoZzpapt1KKAoFg0hXCLw4gOimNwBXxgWTz8a3r1nd38SgZapQWy+092H2kr/oZEKOn23/JRh2LRXxO+SqV0q4SfGN+jkK7FRMEFrECmrF1mIlV5a1lf+lBkHDQ58Dx96gztduCaTYjFa4jbW4uisny3LtxxCD0TDiOCRRzAEgPLu1ZwstYSSi+YAWPYD/zBZYevIQqI6RSVo870J+cD0IxO5gr7Oc4zslDIeHOjtjaFU4NBiGufjbgQ0F5+MhUtCDgWgVj8Z545/1QcjbGOfuG/aScb8AfIryT+Qyb2yXztH0B5FnT77M8YiofndicCsrKOsVq0wdNFlDpWJDIkhOj3Uek0q7Vu49ZdFaqWDL7q+FNYr4aVqK498Crpmw1eClnmsnxv++6+phR2/1S7z0Xqh6wEOytfAdB3LwipABcpyNBlKpoCuss48Jc4uq+VFxibzSKDSQttLQHtlEal6kkZKOlrln6i3/9Puvh9maBGbEJ+7T3d8wOP3u3F0WN7/7ZMJcVfzL0nulYShJtugKU8nx7uVz1L6pN46dkEpo2IzvTdxTJbT4x8UDYcIJkyEVMt0BlLrl2nZUWlivgEnti3easlPQuoHQSURg6FJBzJgFirECLPsdaoI6dj5lLf+ux51NctPOqoMw5qIIECkRvuOGSr0BZXGXNhRxltztdN/7lJA+LLrG6i6voBI8SIkB2B7+rJt3O+vbtULkgkWjy+Jd8tfVIT9Idmps/Iz5YP/o+AZQLuZixGFPUGjAX6yZNatlwrsTpLdHjz5e9wvMXaVbTMMoNl4J2YEyngGLk5CVOrPtrGF7lRE2vZVSploeeQjrO5qE6SiCVJvpvWTZgsmPkyHvR1LjF4mLsXuhUe7uRYqucKfcaE8Lo/9E6wYrs41bwAh5BpX5zQCXV8Esns1d41lRCb8K/oUyLGYMkZJUijJ8nGusRLnte0Vp+ZmDFQJyanLGp/RljcPw4H2LrjXXR7Cj+1WekFo9tTTNy/hCykbY/9Puvh9maBGbEJ+7T3d8wOP3u3F0WN7/7ZMJcVfzL0nulYShJtugKU8nx7uVz1L6pN46dkEpo2IzvTdxTJbT4x8UDYcIJkyEVMt0BlLrl2nZUWlivgEnti3easlPQuoHQSURg6FJBzJgFirECLPsdaoI6dj5lLf+ux51NctPOqoMw5qIIECkRvuOGSr0BZXGXNhRxltztdN/7lJA+LLrG6i6voBI8RTNqj1J//kawlCDYmRHdq/ns4y/4l5kSTpI3619ienM7cNAywzOUtoUeJkbhs2Xg4iv4uUXnrwMbQnjbKdtsSSrcGbauuwP/HIGRKXUwyUp5ASQogRp3B3NqPup7XStXL0yR7jLdtpTikA9hrn2Dyt8AEINGxmA3dlIxO9HkHYqUkv/kf2lF+iq6qWwtB+7lBsxkkqbmkl8EPMFv7yMCDuCPtt0GwL0B0sEC1MHUqJhi0jZyNDCSLZocWQNigt5oJI34E0n6BPgqoC2SJR8tS2pR9AfqiMlHrnHzjwj8r9Bwb8yFHJ+p8a0w+455drd9CeyT2cmAQx9JRYGiAQeB493ZXefTvhywELkrY1/zWFotyRPhmCLu1E8cOhAYygJAIQ/As5Tm5/ontC+rNMEYQ7cwC/Zr7gZEb1gHCD30PDvexeN6GmbQAYAh2O6CoP/ZHPlSGIlYPiS4OAWLTt7RvQNGDBNv/zHaJnZDRdgHEJpAnQfnoSLKYrAGbBdueYqgXIQL1rbmZCWov+RY/wn5emzX6hAGlK99CAwot+/gA6yvOPka21MBIDinLu4h3KpOZRK72N6NqGgH2Q9gfSLVb4UVMx9Ox0KbSr7U6EpwbY1ToyV1usqBGmSI9uNaIZZYypmPRWZzTsywQNW4iaWsXskl5tL/xBsAJFvZKtYa0vSqbSE4r65YQcv1nYumZhzZjdQE0OhD45TnwOl3AOf1IO7NG8zLofCxJNgy6UvZVrzp/wjXYR3SfY67m7nEuIbJ/PU/CCAclakKkvmMnVTPs0o+nRmD0YZraTtAeR2FzYPjYgqmLK2w3EWEH7SwLv57Y5DFgIlTKb84SAcA+Cm9sNTNHkyqhoI2/R9tBLSlhpG7M9hU0U0HE8Gxgdb8oRlLeYVFmUgQBgD3xD24dda73Gtq5333whO/M0GAcRJJOqt7t/Ez9nr+A0O7Wf/xT/1wGxOlt7h4zi8SSkMudHDDvg5/gnX8F0tiQGfFgTi/wH2vuq9yXlI5qpsIajtypWm1c9NJXPT/532+onsxhfeJsxB2p0uJiRdXfZdIBzrHlqSbcvhD0QZLpERqCg/zOJwlhP8SBsNkGiIHWmsPzYYUBB5cwSfdCLggjcxa21TMF9bRuVPtxEMdmJptDDAheHFGI4fBClwdi27n6cbAtKYxcD0erXCLn906XXtJM4lNkh/nRdbCwd5btc7oDyJYlqMjDe2s80OEOjGFtWuIY5AUoh1ba2er93TP3IgulP6Bto/z0hEbtXmLq16HnxaJBpRDzdwRh//UHAUt2nthfVUiJ7j9brxNAoJmihyblKHwn8B13T90YgNNK/HluyMS4Oipbl1AueKBsTxjI69/6SQ3rwC7Iuf7RSBoCFXuc3PT9flnhc4YSFWOHmHl1YMfQScCifdzZILssopyePP3Pe91dvAFAVK2vROzSUxWb4v0sDkGyWWUr/IrJlld5IzmHbJ3/iLLs+xLFG377PT1IU5MOch4Av+dXOZ6Xj8d3Wz2ez3sfUQWTYzDAdw6EZ9JsmwaxNB21WMcdW/sBxzcrnqllujDKZS6kYmAU+FVnI5ofl/InBHoFwpRKVwvAi7wjrafLynOow+El7aVREM6q2F9CvFVLNfkU7dfNxFxC2pp0VpDudO1TO+lVRDOtYP4V2wP5NZqGRuGXz0MyPqt+1rWCzMUBOTdCdefDDU6rUEFvgIy5/1g2j9hOgC5HebnmUDCEnT9/xvYkg2BaG/zRG737zr6QNTtfEiRghYARYhJkjoTDqoQFNlSTmfXc47NafNPzpjPREK7XpMEW7kfV4KN60IAlslCWdLoAqc+KMD3GSda7jP24dI1LeZ3sCTXt+Tkk2guW4iKfKqtf92u+ovNHnSq27oJ30D2dIPCgLaPZArBHXfcX0OWNzT9PmmljutP02Gz99dohUAa5owCx3/u8qmEQ+tv1mEo1hIpGtkwd9E9Z6Mbg5aXa+hfFZdSshsdDj0Y0GkxVPFt8B162YMY98Vl7ytaGw5A4CRCSqtqY/FWEFY62QPhB3z447eJ+so7+5uqfvDuSU3InPZhAK9smRivJb9KDgDunT/u+s00FfnCpn3sZDiBcSnNT1l4H2B0EjvJ7zYMHUWgftLB5NZYV9/HXUSBSd0DpPjG5KDU2o2eBWTz3C9/8xieHLzaFApeCnoNJcTV1iw2D2GJ9hvtpmjJdGYKkXiRIKxRfWF2WXvAk29TgLyFbAXPs26kkFJs2K24pkS/FHstfKsrCQveX9KwNbZQj4gmZrfh4RX20Ffjv6d05eMHOMmYbb3eplmBUo4RG1WBLb0/eZc29GUKGyQD9fHGVOyEFVR2Zy1z7gio4OPTo2MPJQ+gWxMd2nGtY5LmLzlIOEnjlfd8043MUbE9Rda4SBuTP5mHZe1z7PHwFDgSLzN1G31hNLPQRx/cHCKh2S5iimKNBAvs4Igg01hAfg1pa3boP2h/CT/qLCbs77EyYD2q1m7tRjj/K53RVMgNzddjujG9QrFLBEiktIcdsg+FNbFboVz1qlUbVfM5SMH9h6Wg0iuuA3oGz3niO+N/d9V3kfE0sfV02LDfNZCwQO224A+wMEOrEOcCFl8KDO1o+bHgkLoDwIbQFm7/AcT8dd4Bi7eIjpT32ETSV4eGP9CUXdZKXlgzdCMz6K8ItZ2NV39Zg2RqDf3XiGdvtW0eGV8DOFg3TOF3zOOZ0jVHrpd/+uu7TVjGi2rRB4ZXx1miLxRe6Ob7ukvHdotWocjdFrrOazeOftRxJ8ULdDHb1Z2oUsXTFIN1m5Ld9jSY744fIXedD1l8s3jSrgJWaqs83Is5m7VhGKCB/rV8kHvaDjmWe3VzM9xuf66N05UgErQOpXMmeiqkz3u9XS2kat5guoHuizOW8NUU3wjmsJyt8EiRXJptbP1ZwmD8i7+TWahkbhl89DMj6rfta1gszFATk3QnXnww1Oq1BBb4CMuf9YNo/YToAuR3m55lAwhJ0/f8b2JINgWhv80Ru9+86+kDU7bhuXWDPhilayR/ColotA+hWl1vZ/EWxfSwovqr9x/vBNKa5SI18CER0W4mmVlWEMYQheIG+pYCPffDyw9bUBMzMe9LeZ3sCTXt+Tkk2guW4lAyESUWMPF8qJFrsY//A0J+oFGmxwe/MN57wfTl606Np40ZMjgJnzTSx3Wn6bDZ++u0QqANc0YBY7/3eVTCIfW36zCUawkUjWyYO+ies9GNwctLtfQvisupWQ2Ohx6MaDSYqni2+A69bMGMe+Ky95WtDYcgcBIhJVW1MfirCCsdbIHwg758cdvE/WUd/c3VeCXtgfbNVZKiEo+1QYOrxSC5tpUG8/1bwmmQvNrJleKOimI5UWEnw0D0l3qjFG4oaS/cH14i4JIR0uSxI5ltt0ECQoPxKse/0OeWzUE8PU3gsJdrg6uq36yNIU+qlzyDXSgdKFQehqJUIglulddpcw44Yymbx3BBjCuqVw7aiktCoY4ezVVCsHmC6PNpccqHzLImYWnQmYzjKnrgVy8ENaBR46zxYL8jMTLPX0qCtbh57hHcGDSo5TLEY9Mr6viIkfOfYt6BaKdmfukm9FzCFdBula3UqxqC3V3RgBoiYBkv4N62rO2Ohrzsfep35f/AMfubq92trtmf5zPcFK5SZTswkNTuzTjhtUE9bq2829At8rq+y67pkMbwyZbAX7fIkFeAjpZBUfDwaRnoIGFA/Ya1uMdtej2hCeblx3yyF4q+ClyXM85nxPYpjIMuMPZCk+fYQJ34qYhCKXvKr1YxzijoOeMnKG3CZBkifNHF38mYJBOUNZhQEicir1/PmjO23wbliODi5wZFtYNbh5C9cb/0GoDX/7LijQGdmnbvHzMgWUS97hfEbvCEW4BvgXZCqK53unWrCdmQ5efHoysibLdG0xyMsvPYLtc4FZyXllB0f3cjDD7/sue5oSBO5UO53evfuNpxorZFl2FAA9SyKPuXPb7JjTYRCZiAJh/7+4ozCQOjzwhMpMsQNPx0LazukTqxpmAws/XKE2ZtOnZlmOWfGWPMpznAWogBf7yZ/gj5VM8HAmII60Onl8hrD3qrAI0UDI7uTiI/7Y+7GETZr7oLVHhEJyqqQo7VEu/SyYPAAn8wDldYAKgeZgJHmjJVncjKbcuLPru3DHRhVod1byiqYCg5RVudRsikXE4yk7/LLnsIVrIECIhEKNtmi3hjvusuuZuIccC7H+bDDERcSSLWrPLNOhHsoCu1lm90KJC1BAFfVO1Tw7UByAYaMRRmVFtfkJwEJAAhUwUlbDSbfMs3gwu9s/ICcuHMTdns9cyOq3qIRhJj9cGWwnrvTYEu/sjNhu34JR7vEYTnK5Ux3EEEOebH8LB3ybgLIWubCbaYLN8IEX+qPjSjvmRrCfPw//PDRWfycVU+1aChFtc5ral6IM769LZCqF6y9PvMyt71RAFM+ZToSV+mx9w9vso03JRbwE432fxW/HWwggrxBDIE85iB2SOmEe5lVsQp93Y2gudBPbak8K3kfRvONOWCaZSELfYPue5GU1x+CH50Jt4r++DLxQl42IbA8PVz8PcHLLpaRnOmZetpSNklQVGS3Cnn+jL8QtzeRf6D8ui99lnobyMk6fPwifh2bAbeUhDk7co/JwXP7YS3rbYB89tORldSTOMi0m4oFD/HGPyV/xNgyExplQqYxrPGmY16qZ5+x8MeFvToeQvaZR5zYF6TNOWy1JloiWQKehzZXZ6pd5uR/Kblou/B1EMRDVXvzNCju0D1l2FqLS20ecrGQTt6fkO1JfEl2l9Zw/r/RNQ/jPE922pY/jIsxmj2wDu8f9sShgILGiF9YXGaYLJh68Xye1jerMnWhelStKIpRZH8r4ZhVPoEXwLshVFc73TrVhOzIcvPj0ZWRNlujaY5GWXnsF2ucCs5Lyyg6P7uRhh9/2XPc0JAncqHc7vXv3G040Vsiy7CgAepZFH3Lnt9kxpsIhMxAEw/9/cUZhIHR54QmUmWIGn46FtZ3SJ1Y0zAYWfrlCbM2nTsyzHLPjLHmU5zgLUOWi6S8G+Um+xgm2GkCuD/QsIncN3UYVNXboEibi06+GuUigZfZr7oLVHhEJ34pwe/EpzQ61qiHWoGej/WJGSBPI2OxAK5SKBqEE3KPycBydrqXaXTiwBMiS52BnwBbpzofEY1RKbnEVR8mLAW4z7HAsKhbCMnDULf8YGItCORME771Y2t1IVBdh6XqDBSxytXxPvHI9vRvNsGVgj0rGXGR6sTknE/RDakauB3s7ZlwJDEbKbuEdOGbrwkjrTORDFD+WXtd5rC8L+O8G2Zcdi/nsOuxteUKZrV1OJoJX3rlScb7r64VDOYPE0gTx7M7ZgQbPTutwHQrijS4/6NZ/dkZvYLWh5+2GE5xit/Ck9KHcCmUx/w1WFq9eLRP+a7G96GSFSxqHEcj0txBGTB1u8EbvOqDwB2WpAVcgipRZWvDo0W1OUy9p0wCR+i//ZqRKD84SxV1EkFXbODaGZZ6IjGVBZ+aC92ABb8+ACK8Pf/cUS+xXtLEzlYfbaGIKVyyI1RBrQBZnxS3NplOd/26/TlbEdXAERM8augy/mQJOxX8LSOVqRmYti0VxlbUJA5mMkasmaPtor9ioDMTJJyUy3TKhHlUicewGTTV087PQBUp4dMw3BXzoYK5Xgtg+0oG5n/WvTMun24G1jcXTbZwfV8EkfKRG/fiLvwpvBgIYncgdjvwN1eFwIFH+AuxMP5/WHqVthEdT7sHUSjUImICdFcHiGBAWKmBJueZNzMQF465brmc4Tcrtx5h6zvZVXFiH3il+ES9gs7lBAzjz+NoOTXvzSio2qLKJMSRZ5fnUZU32t8LFYqFriHxe6PTnyOWEbdcWUH1Rp4SgXMVvgYGtqK/Ep2/1Fcitmdn+osE52SB/vcQP6oZWDuRdcISLenjpPhvzkWSYJhSt9qQ3QiFVpA2ZA9ot6qTGP+6bxdN+dCTWlXrsgmlSlJOE+F6aCzdVV/JbtbJ4Eu1Pw0tbbUVYZ7m4Ubekw6hWGfv7SzyvcxiTOsZ/fMICO2KNjs5IhGTtzqsNgp7wT+jUfCMA/XusLcUXilsHCmNOFiMLgtZQf1yXIMblPs7Kka/3LDSOiSr5f7oaI4/C0Sw686cCzD+MUSBWxXzHZp/2sVWqG+110472nF8/FAYYDcTBtJutsz0p0pwUT0XHhTQKCd8E5Macz6bLYj20N8qV3MQi1qvn4LzNU6ZRC1mi6FkX00K+RCLU6d/TXInI5m/8h8yOM+FfCoxHZlIubE6rgcXE4Mi204mXdihTEuhDHCyAyc3JOH2usq920NDFJxQfgbXzloGuxZgBI73oVQVDG23dCTkBtVqrkq6kzgS2Y1A0CtbGSw7OGFHu7tiFDqu6/YjW+tKDf8rzBlaXZHN9hInIpiPnYxrGPNdBy3OlkQkF/BODtntvKkapLgUe5/iLJc0Fn9JjxZnOsO9ptoJm/ugkFfLETXSnHgyj72KUkF+TSjFrtc3aezlnh1NaaFvw7BWDPs7HRP25JCJnXr6oFdCKd0fdrJ2gSQKiJxBywKlb9rVmeHVszs/1FgnOyQP97iB/VDKwdyLrhCRfpy0gAfL8OwsyowKfRHEWkM/j+RPsWSB2ufD1tvn1RyjM+rUNxFW0pOEaKPNi0Dr/SRC8VxGn7hsmXgqdT7CJUi5hwCZiPFurPZGJxMcc7IQ5WjmAEd5fkIk+szNuxWLRWZ7DKjCTmtwb1603AM8bSevmXRkPXDVaXVfvvhiWVVtdbdcJ/tLB1OMKy1Njhrg4zOQM24kuIYKXs+/J969aRgYUSYiho6Vd9V1YC31hjm2v9bQ/kYqJs77QtWksqDFFP+fauKy3p7czO7sQBBbt1ZXZWJuHPkzV7dF5Ny/Cqqk2HPT5XZF1qiU48AhQner7LeouRhkZHGj829Dw3SzktT4H4tZCs44ro6/usOICb3KZbjjP3xGbmtLPtkT118bKaWmBaWwoMI/niLd0/HALs/S76vOBq4PelYzCXJlBi5vfpLuyzI4I2KZv76xSlrx7pzCiVYOAF5DyXgWz0jTiZoKj2GqFSJUU6F9MweOMd+Qe6flDI1JzpPpaKBnBbVtiZtWO2rAMwXADIFBJL/XhqZhMRKpL/B/9rfSKEhf6zb7TRPbePYuZIe9piZIj6EL+4VYak95aSis/ejXA46dzNDym/dIRNlW2hIMNlE36mA44AaksjHZ9PzCS5yMFROvq0/KXo4b4GjLcIGYROddOUIgjBMisftZabTaQCJ0XUo0Vi1WXCowjoBXF0Vi84pP8tAXhVzEiOWea12UVeEIfaakhULw+ipF94LB2dOGH4pco4+ygXqt44YGqMuIojgR7otBpfEafThWw/euHx23noyjaK/1MC9JAIfH3B2Sjvh9KUkdRjcHGnM4TraOezEO/xKuCEpFhz8glwdOov+pLJGj42JhUkr7/C57OMCreI1LjbMSyI5VvGgQPWzHqqVyqUtDqeE5DJgGX118dRgtHMb4PYJGzPQeBl/0UR/nAbD4U/T7Y9BCXA7btAAzvzSAAIQVAawDzpDuDV7CPbumJ3aTM+rMCoILDS5wBr3SIDeHNf3T5G305I+bq/w2cQhqT4w05tH70a4G+pBXsmVV+gRQEVZrzonoAaVsiLNh2GaRJVYXnEl1laQlnPsxakhxlNZIrzd/KgqovHUYc1NoofEss3ZoXW5+2i6UppbDTEjaVgGUG6523GIz+GMBiBySXBeF8gPUjpnLH76dzOFlyCyccsK30u177JWMx3oSRwFtyYQV4PVJhowbJG6fBvYLUXyoflVBMZshCIfyuQvRVSdrHJPJpbRYIv18UoSmlJ/gr198rxSaHvwplESZED8bzJSCrYOWdaEGicdBxtkOY0hK7FdhupefS3peSBtZsYshkcJa4PjrhTxakHZvdwJp+Yz3LdmmLskfbJVBIgYzDJpw1BR9037Fb3M+J+ElBnL/V3PhNgiBIphb5RMTRv6ZTxlt9rEHSBx40k/UU5D8O/uxVXgdql326qzQhf3CrDUnvLSUVn70a4HHTuZoeU37pCJsq20JBhsom/UwHHADUlkY7Pp+YSXORgqJ19Wn5S9HDfA0ZbhAzCJzrpyhEEYJkVj9rLTabSAROi435sbgBwteUQV/5YKsKtFNZy1gIOFNTZDt+H/EnMCuSE1Zno4DP9c9HcX6lt9Syr7c98lOd/RBS0AC1TqoM5hJbcnH+GglWjFTQizXbjOIgveXs/lcuyXquGCxCPN/+4ePpp3cTR1dq+G0lqyz4+anAQ7DandsdFo1NIx5vCXtNBmio52oUb7y5DL8oizmFIOi6QfNRUqoJd0JGWhh8fyxkOxuil02HA2e7BEl+GGthxA21bhKv60AkteLbhktg0Z7X05knT6fbHoIS4HbdoAEYtKxLJjtxKtrvXLoT918VcPM/BrwiY3moxoGwYwbIav6NNaWhUd9zBMwMnzolIRZfn2vfFNnTf+PUKtoq1Z0oRLXMeJMw3mhl75kZ0slnb29opuqX9OzpLjTeT2jsFutLwYDSyWIQrGiHSCedDLlDYU7Ua/KxolG4DG6E58GeB3ZEMSjRIb49pvJK02obxuNNKi69uGi64hQqG4Z0nXaB1leG5lPsa9KemJH5nim1Xnl5JC3/rhT0rR22Cc+6q2Nb97PJLAAglWBa5FmKLCF7qeaw2LePP9a84wPg3tUBVxVCEV1etJ5SkYheuEuAMcEGxAYcM/dVsTyAHKCpcyxwInWpXRxgsqhu2slwr5UVWxdddYzYWXBFZnad+yAnFRj9dhNfKbJ9RuDqpl7/NmLXGizE+DWpLOYtu/gjm3JbMSrAP2blsbokwhjZj/grD5rm2Rorsk1N70PufNgpkND7oxTlVYjbbtUk+jIi9/ecz6ye8GjrK1WThlrO0L+xYplDc7gpwFSgN0pDJ/wgvAAQYoo2JcM4z73gS7B8F5MzlGNy64Hh+SCuHLuyW9hbMRO36BT7TjEZAxufxNQoViB/ViCxupUlRx3+KJR1qdMDQrzR4U3gn8dWfabWddWnPHh6d1vdTJWQSnqMkwY+PqbWXpGdfWmApQhDN+XeBRpzopxPgn9SbfVqQrs4idiB1KVw6UlTia5+hRDts1Zy95DUCpH7ZhCFwwc708RDItIHAW983dkU3KUx7s3Q1onyUkAPgqT8uiIVmRAXy+T0VgGaaRzcw+VMrELaTzVmhFaOn6TKBwj2uPDfq8bA4EJ9SeUpGIXrhLgDHBBsQGHDP3VbE8gBygqXMscCJ1qV0cYLKobtrJcK+VFVsXXxSV606XapIAOZuhWw7RwA7GFH3sWQuG9J1GXrOvg8LtJwnBX4GzGk/gjm3JbMSrAP2blsbokwhjZj/grD5rm66gQRPDW0PufNgpkND7oxTlVYjbbtUk+jIi9/ecz6ye8GjrK1WThlrO0L+xYplDc7gpwFSgN0pDJ/wgvAARc3Op+Bfx47EHMKuWuRtV1TwWYBnT8iC2AQAaL5NSIuyq2BgVTGOku60RKQc3uHwAhbAKw1WNHu8NsEO0o7bM++O7ZtZHU6BN2Mokh0Cb8NP39L8HkZCshRqP2Sz57HQucNu28sNSjfsrfrabRStUQw/YKln3OgCbEyVxtBg5d1hKbh652J962vlJhKzc4uPZ4kUlEJL5/APJ/LyAUB1VbCtl8eMaRR3f0Gf/ZWDClX6QwpAjwUKXOGdzVyGOJPkpDMTReG3yAwUKreCOBkxRK0QY0+026pp/V2GcIhT26w81PxZtt86sX3K8o6temEeFSdQQYCONNHjzFqGOdChCpCuEZIMAAjCw04rTwWN/zDx+L6UwBtKaSSDcqNo++MpbTBHEgVAbWBNv+YET5b2l+1u+PH3X9M+5w8TFcS1kzARHwCjEkALE7O1qOSCytI2BDoSIVBnA/vDqBl0hvACJUtNDR+8/8d1l2DQmWuOsfTQKWej7XQsvb2cvu4/U07oEPTQfVgjshyShl4m+OoyAx1FsH9k3vyOENfctD01UJcfBCXYnpu8xCqu3+TQllOzPbWEQ8fEDhUdxzkF44TJpkCeast5LZfHjGkUd39Bn/2VgwpV+kMKQI8FClzhnc1chjiT5KQzE0Xht8gMFCq3gjgZMUStEGNPtNuqaf1dhnCIU9usPNT8WbbfOrF9yvKOrXphHhUnUEGAjjTR48xahjnQoQqQrhGSDAAIwsNOK08Fjf8w8fi+lMAbSmkkg3KjaPvjKW0wRxIGNdiGc1PrwziNQM/QHqmHuG9DwKGewXyvGbKxzn4ITaf/d5nRqapLZY+7wcy4xMZK0IFcT99cCsRpH04Y8MpAcQ//Tj4MMUoKDh9DQyJfnqWIgu9xVQiGFiIWDuNkyiRW2890vGZIPrjd1EGElM0aUaFVxq7OKzmTxr2ZwQLhVXAv3MlKwkpOvow3+cAyP5/AzYu3HG+R4a5eXHIu++iVecAb/G6Bc0bwDgH6HsIzy/xTx2oOWxy0sKv8hmviwnibVgcevkwcVowNNaJrHVmqNa7A2kHJp6hhi97m9F96Ic+6sgctffwkfUFkqX5+4wr0/Zs++T5FTrFCY3Szw/z+1TF+WQPUPN6geK/X5u4lXA2+JgZZ5zQ/ogTIekx9nCOvuV8dCRmCgQK8/wZl4nkHjpipf2NO8Xe/+Shch56uc65ORHPN27qdyB27fWNLqvAO3bKckn0yeAjwo+Oo/pmSnyGl4ykedjTU1H8x1zJbNcr/R+HoedyvmgzSlF2ZVEH+RzWIrZXuk5fuH54wtHTxrS/iN1IntO6/z24cowCsvW8pB8LRZ/BiRW3RUrvHPvf9uoP94TFKcG8Vjv85yv8cDPfbKcRKKNNoS8R2jCY1kkbq0gGLpyYG+SL5Qn6srvELBn193oK8VacfuL8fAZT3/X/6XTUWzdQ5oYDlnb9giJuVMe85QogoEpCu+tuzKexKS3AaW31awS219coTdEqnQxWQPHbrI+Z+AFpOcwzmEzTTUNbpVeWxcQg2duwXPnZONVkCVcZXeh2OTfpGMsp6jKjhKlIb0VJO7IGHLXWHMlxumtn35AlQeWZVFuZpTUzM7xWVXxPABAgedtXMUJxzyvyj93NLLxKkqOS6tBYIEKeBDSGlapBpma/EuMh+sKZshce03xMIeDd5jvPxGLWk/NxjBq6CNSCQJmhqk17ZrfVjbWVanA1tRyecXP2A56PclVns/aNXs8hsOsD2U4tDQyK6r6ugHV2Zyhw08Dqc9HXLaPnSHya+y97DglcbmHb7TcIBZ3GGJbps5GlEms6Y2WI7pg/Uie0svLVY7HkyDDkUte8PG+BoDC8DeNdGaS/sKSxaGBh/+ESmu7Q0hnFhowy3pmtJu24JJzbE8X8AsX5hagFpF0QLr7irblrrnpM0UxktU899WeeY74iOte+xO7qRf9914Az92VJXOCbBRawLYkDcslCo4s6XB3xg+2RSCvUyeeCIVmeQd2NemCTtK0Y6tyTBll8/5oF0nKHN5HSSJ7wV0BBswCPUrAMO3VsKID5LjBkQwFbhmaCZAqj2/TTVliqXW+ktotmRSUwia1LGVoA6enj/QYgQgWewNe2FdB01+Dd+PBHFZ4TdHuJjyoqv23fiZ9KG8mLpiYeYDwfZKpSWlMcfr9JF+gW5nfu38ZSjB2Ub5w5scC6eYdo5WriTeARW5JORHG7bosyHLAcGJZudaTLL9VUlKhEubbAaJmTqmZxypm4yY/LgvhwjgbxL+1oHiP2PU1ls7sOR3CmHtvOhuslyB/UZc+EyFioGOBENcNg+FKW3N8m5leuuPbN/Yrie6shIcfxIwEEo0/zhjorvCIGCdW+5R9e62i5Rf3Pv7mufjwFGVCwTCfRi8SlNhlbd2cl4XsJqVFbXhkIMwrmxXlA4DEErs2Yv6wwQGwVHaDjmT95QcwcwnINWOKkWfI4w0croktcoJ9L9XJAFDMpQIfNCWMHmAn2M39gQSqouzsGhX+eUyJlzL4L/sTFovR/00bNvRrTOgfb7Ktnrd41NgP7ou+rpED1dZS/vOC7URGJ49fNW89tTc7QfWQxUH6NbccHv6pTH08vSSQvCTstEo4Ekj2P8lTvb6P/r1BmRWGHmLUAtA1dYSC7rbsEgYG0e6Ytbf9MA2pJ8YSxoE69h4r9e9Y05MsVdzHWwg5LQMUN6D8Mm/HUYefoAE1FCU1XDWnJSLyOFbKt7oOvkEpXpzLl3+PeNPF7TJ+nGibRsK5yHhAkAA+1NBeZH/r/HAjdc0HOWRD7eiE9OBx+8XB4mX19GB08d/kbfYWKzgDHR4twnMNYwNkt/z173+pLK9ZtZtMLhooDV5ouo02ChJfOG3OMvhVs9bvMKBbGLcq467ZBmRY3fXJ2elmxELFGqDyTFKFXhitqdWZAcxclboELuHZPodRfxQQk+ARBw3zzOqKoadOmNJfMW50ooRVeFPBh2BWYfjqxL/yhbOoHPW/cuqmrqRWq7mhbsBBFoNqiQBJVQXOKzQ0ZDO7Swocu5s5csHzqeGde5se1SCupuqp4tlHd6zZ5C3a/EPodjStpaKJAD/kUS4aI/Q6mVYt1pVQUwJQgtLt41g91JPIukEBnsdvLeE0bIR4mRkUxxQS8R/2yJpPskdtz2MsMswHg/d67yk9+harl5pG/A3wLNkCwRmRPCw1YgRFdKszWFAehnyiQ0UZPdFOiGmkQPV1lL+84LtREYnmUFAmCW0IlwxdchVN1m55MpZpnlYT/mlIcEOE06hQDJjcAfXjEDJI8+27w5yAiLzc3MyAhOP+94A+4igzMYMuu/FgAaBLSiNAXDLAuqIMexjYUy+yykBW27TEzOkBIJEudUqc2XpmD19ne6lGH092C68zqltE49tVHWjmaa21/obSFZf+iNjXw+EKY58S4cZiz3HAlabCKFhPNoPFmNmrydIVlkSxucXlEJ1fewzCJe+V36g1ZirqMIxaGHa+ZhgRipnAIjyyDe0XWbVXPnnzDv3hkgXaUD8mhnjUqzeZikM+vcKDXEWDdwJODzXn9ktZAfUc4S4WubnnWjeQ/WHogwtX1KKz8784JYuVmHaDnjXTJcZmcHwDNK+1wLYBVlwo52Qwt8r9WsHY4RsXzDj/r+d7KGkARlIkE55R4hgRipnAIjyyDljfivDEid79hzRbbrzdwFWNECSJc6pVQbqvybiLYk2voA4wmgJODzXh5ywr3ymIWwLtng4YGFDgMWt0GRZSaU9FV0lRuYgelIuPbeecV/TprNYw/JsDtAzo4IqZi9B3QJ1AuEx3nUCymlWV7LjaE5S37CjKRH5ZMUzWTGfwoQmf9lzFUYa/pY+etlhtZcix/zIV9blcngmfDzsNzqsYVw8KDXEWDdwJODzXh5ywr3ymL1TcVJzsb0kro1G13LrKTSnoqv0WNpLTJGEq2sQoT7XFpJ9UIbbSGfYrwGcSWwtFexJH3Ze30aIJiICoFHcpC5aoECQdzNNbhaKCL54ke1/yFuIOo2BSfTO7VLiQWbRsLYj2DSRCwKr0ylhRgtzkrklZMD1/gI+D14z6rZ5x3aAGKl20UwPWemmjVbEAbEM3xgAbUhg++wCfa/Y0HJMdLWlkO1TwVC1Rrz2dV2XtNxsbBokDzztkfYi09LxRvQ607Fa8El19/HN4pcW/8RsOWV3p+/dDS0G904KLYTT9U06rxAhu3aMCVF4iSWXJ7OId+TRF1kcB73QbGDF7Z/jq2Fvp9XPsxhULVYYGTqISoO7ES35TaHhYR8RPcuChBwhWl4PBIq9PpYhRMNLIuk8B4/cKAF86PObiYgeBRzReDQv9i0mFyIfvvPJrdD8FkkmWWcsJJuxOxX7tXLZkituGDUNpCWmpiCgXiFPCbUgcq2lILzoquMH7xEzlCeioJ69ARlw1d4+wT61gLksHI2hLrTneokI6fpnnf6noCkmTCr4/S0fQRuNm5ficFLFOxS8LlqgQJB3MzzusXijydFm10WdIpXCt6gmo9kaIsPNocpgPkvqr2EdcgURPWrSjQFtlkMk2dJ0xRMBp+EObDkbOrWZX2k1ZJte7t4tAhDcdHOHu5/g1lJx7N4+t3SuvCdtdN2ZpITjMdEh9msnfE1vTdKCzQDnRmp7K4HnQooOq3Qsis4ZX7ls1etZVR+iD2fApdGB0RRCoNcrF75mmk1IOkpAJiNTicqHIHStKmsf4RdYy1hLexifgExwtl9NDOjW6OlkU6msLcQcroCrI8vDXkaJCD+3AagRjwhoTMZxFeU/rM3kLpUWe6lkPdWIAruAQxQKeCMbq1e+0h0GUpWPckrNJm5APY5qO1qkUgUvdQYW6wQ39I1mKSK24YNQ1GdFfJuwKewNrymkBPeFs2Cas2SH4sCAJdFHinqmboM0Thy7DdO1dDfXKnldCrSHyZnfFKhf8j4knDu4R+Smyn33r762PI8Ugskd+KlZipH1i4/X4sKrmflYEgQukJyA/DUyBm7fYaxXrAX0vMwqz669FsyWZ+f98tS8PVAYWuJl7G+dqPeBCv7TFdKIrOTMOCeMxrBjaUuJ6AOGNiEG4uYxv29IwhCkeEQ1h/OaB0ei+BHtxS+/YNB11epOJUUR6+ukhaRb6gIKqMYcDCgsOqmE8Zu32IKqzTF49uO1QeWFxJXBKhD538h/3n2Wb3bHidbMuba+DGV9fnN6iBxl9MaDQFRyh0FsF6X70igDeVDo6v8FHxZYrzUIkkVsHOWEUUhMnBwmFqBDYuCUi09l3kz19dJC0i31GcvLacw0zkRuhY6iTLmfX+ESJ9hl4MN5G9AkiFz4shuGq3S9ac5cItAw+oXc8hJ62N9fPY0CLQbs1nGAqCjpmOjnF+9IoA3lQ6Or/ArpY7UjwiGsP9B/htDnXwx7cUwlDUwUskd+KlZGOnpjRjyMtoa3fZblSSGFubGv7/l6GzYeK79q0aH5Zm3WyKCsUlmfoyr65L5RLNRN63IuxmHLpXm1/W6mggXGulU2LXYk2L9DIsH7RQfDlEsYb/6RxjTKW1kf5EIdZV9N0aic8jmRzTXLtDgAA=', map: 'data:image/webp;base64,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', fig: 'data:image/webp;base64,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' };
  var T = root.FFF_DKT = { v: 1, s: null, beat: 0, phase: '', n: 0, log: [], at: [X, Y] };
  function evx(t) { try { ev('world:dkt:' + t); } catch (e) {} T.log.push(t); if (T.log.length > 60) T.log.shift(); }
  function later(ms, f) { return setTimeout(function () { try { f(); } catch (e) { evx('err:' + (e && e.message)); } }, ms); }
  function on() { try { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); } catch (e) { return false; } }
  function room() { try { return c2Room() || ''; } catch (e) { return ''; } }
  function alive(s) { return !!(s && s.el && s.el.parentNode); }
  function freed() { try { if (root.FFF_FC && typeof root.FFF_FC.cleared === 'function' && root.FFF_FC.cleared()) return true; if (root.FFF_FC_CLEAR || (root.FFF_NT && root.FFF_NT.free)) return true; } catch (e) {} return false; }
  function taken() { try { return !!(root.FFF_TURFMAP && typeof root.FFF_TURFMAP.isCaptured === 'function' && root.FFF_TURFMAP.isCaptured('mi')); } catch (e) { return false; } }
  T.want = function () { return on() && room() === 'town' && taken() && !freed(); };
  function reg() { if (typeof IMG === 'undefined') return;
    IMG[ID + '_idle'] = ART.idle; IMG[ID + '_walk'] = ART.idle; IMG[ID + '_run'] = ART.idle; IMG[ID + '_point'] = ART.point; IMG[ID + '_map'] = ART.map; IMG[ID + '_fig'] = ART.fig;
    ['hurt', 'kn', 'lie', 'fig_hurt', 'fig_down'].forEach(function (k) { IMG[ID + '_' + k] = ART.fig; });
    if (typeof SHC !== 'undefined') ['idle', 'walk', 'run', 'point'].forEach(function (k) { SHC[ID + '_' + k] = 4; });
    if (typeof SHR !== 'undefined') { SHR[ID + '_idle'] = 4; SHR[ID + '_point'] = 4; }
    if (typeof BW_IDS !== 'undefined') BW_IDS[ID] = 1;
    if (typeof C2K !== 'undefined') C2K[ID] = 1.08;
    if (typeof NM !== 'undefined') NM[ID] = 'Tokuz\u014d-san';
    if (typeof PT !== 'undefined') PT[ID] = ID + '_fig';
    try { if (typeof PT_PAINT !== 'undefined') PT_PAINT[ID] = ID; if (typeof PT_HAS !== 'undefined') PT_HAS[ID + '_neutral'] = 1; if (typeof PT_POSS !== 'undefined') PT_POSS[ID] = 'portraits/dk_toku_possessed_hi.webp'; } catch (eP) {} }
  reg();
  function glow(s) { if (!s || !s.el) return; var el = s.el; if (root.FFF_ROSTER && root.FFF_ROSTER.dressOne && root.FFF_ROSTER.dressOne(s, 'mi')) { el.classList.remove('fcTurn', 'fcOff'); ['.fcPool', '.fcWisp'].forEach(function (q) { var x = el.querySelector(q); if (x) x.remove(); }); return; } /* GGD-354: the controlling boss's look */
    el.classList.add('fcTurn'); el.classList.remove('fcOff');
    if (!el.querySelector('.fcPool')) { var p = document.createElement('i'); p.className = 'fcPool'; el.appendChild(p); var w = document.createElement('i'); w.className = 'fcWisp'; el.appendChild(w); } }
  function face(s, fa) { if (!s) return; try { if (s.loop && s.loop.sh === ID + '_point') celLoopOff(s); waddle(s, 0, fa); } catch (e) {} }
  function drop() { var s = T.s; if (s && s.el) { try { s.el.remove(); } catch (e) {} try { var i = W.ints.indexOf(s); if (i >= 0) W.ints.splice(i, 1); } catch (e2) {} } T.s = null; T.phase = ''; }
  function spawn() { if (alive(T.s)) return T.s; var s = c2Npc(ID, X, Y, RIGHT); s.el.dataset.npc = ID; s.el.classList.add('dkT'); s.dkT = 1; T.s = s; glow(s); evx('spawn'); return s; }
  T.spawn = spawn; T.drop = drop; T.cur = function () { return alive(T.s) ? T.s : null; };
  /* the spin: shutters -> side -> street -> finger out at Ryo (a real drawn point sheet, finite timers) */
  function toRyo(s) { var r = W.ryo; if (!r) return DOWN; var dx = r.x - s.x, dy = r.y - s.y; return Math.abs(dx) > Math.abs(dy) * 0.6 ? (dx > 0 ? RIGHT : LEFT) : DOWN; }
  function spin(s, done) { T.phase = 'spin'; var to = toRyo(s), side = to === LEFT ? RIGHT : LEFT;
    face(s, side); later(120, function () { face(s, DOWN); later(120, function () { face(s, to); T.phase = 'point'; evx('point');
      try { celLoop(s, ID + '_point', bwDir(s, to), { ms: 260, restart: true }); } catch (eL) {} later(380, done); }); }); }
  function back(s) { T.phase = 'back'; face(s, RIGHT); glow(s); later(200, function () { if (T.phase === 'back') T.phase = ''; }); }
  function D(t) { return ['', '<p class="dim">' + t + '</p>']; }
  var TP = ['Don\u2019t stand behind me. The water counts the boats, and somebody counts the water.', 'I see you\u2026 I\u2019m watching\u2026 every hull, every rope, every face on this pier.',
    'Forty years I watched this pier for the harbor office. Now I watch it for him. Nails keeps the street.', 'The shutters listen. The planks tell him everything.',
    'The lamp\u2019s out on the boat. Better dark. The dark can\u2019t see me watching.'];
  function beat(s) { T.beat = 1; W.dlg = true; W.fcBusy = 1; if (W.ryo) W.ryo.v = 0; W.path = []; evx('beat');
    var fin = function () { scene(null, [[ID, '{slow}I see you\u2026{/slow}', PZ], [ID, '{slow}I\u2019m watching\u2026{/slow}', PZ]], function () { back(s); W.fcBusy = 0; W.dlg = false; evx('beat:done'); }); };
    scene(null, [[ID, '{quiet}\u2026watching\u2026 always watching\u2026{/quiet}', PZ]], function () { /* GGD-352: no narration line */
      W.dlg = true; try { spin(s, fin); } catch (eS) { fin(); } }); }
  function talk() { var s = T.cur(); if (!s || W.dlg || W.busy || W.cut || W.dgFight || W.fcBusy || T.phase) return;
    try { if (W.ryo && typeof c2Face === 'function') { c2Face(W.ryo, s.x, s.y); if (W.aoi) c2Face(W.aoi, s.x, s.y); } } catch (eF) {}
    try { if (typeof ptPreload === 'function') ptPreload(PT_POSS[ID]); } catch (eP) {}
    if (!T.beat) { beat(s); return; }
    evx('talk'); scene(null, [[ID, TP[T.n++ % TP.length], PZ]]); }
  T.talk = talk;
  var tx0 = c2TagsX;
  c2TagsX = function (out) { var r = tx0.apply(this, arguments); try { var s = on() && room() === 'town' && T.cur();
      if (s) out.push({ key: 'c2_town:dkt:talk', lab: 'Talk', x: s.x, y: s.y - SPH * 1.15 - 8, below: false, ax: s.x, ay: s.y + 40, R: 110, fn: function () { talk(); } }); } catch (e) {} return r; };
  if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var r = sg0.apply(this, arguments); try { if (on() && room() === 'town') r += ':dk' + (T.cur() ? 1 : 0); } catch (e) {} return r; }; }
  var acc = 0, rm = '', fr0 = c2Frame;
  c2Frame = function (dt) { var r = fr0.apply(this, arguments);
    try { var k = room(); if (k !== rm) { if (rm && rm !== 'town' && k === 'town' && T.beat) { T.beat = 0; evx('beat:reset'); } rm = k; }
      acc += dt || 0.016; if (acc < 0.25) return r; acc = 0;
      if (!T.want()) { if (T.s && !T.phase && !W.fcBusy) drop(); return r; } spawn(); } catch (e) { if (!T.err) { T.err = 1; evx('err:tick:' + (e && e.message)); } } return r; };
  evx('ready');
  } catch (eAll) { try { root.__DKT_ERR = (eAll && eAll.stack) || String(eAll); ev('world:dkt:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
/* DKT_END */
/* P1FIX_BEGIN (GGD-321/322/323, Erik t2045u-t2052u): Chapter 2 progression + room-switch layer hygiene.
 * 1 Room-switch bleed root cause: every stealth street (Wagashi Row + Masa / Goda / Jin streets) paints its 600 px-wide #wsRoom canvas (and the red
 *   takeover .wsrise / .wswv layers) into #wimap and never removed it on the way out. #wimap is reused by the next interior, so the alley sat over the
 *   left ~half of Kissa Gekko / the Apothecary. On every room change (and cheaply each frame) those layers are removed unless Ryo is in a street room;
 *   street rooms repaint their own canvas on entry. Outdoor rain / ambient-rain canvases are kept hidden in every interior.
 * 2 Night Runs carry-over: the night runs already take the east canal bridge + Minato-so street, so Riders' Ground starts at the south quay;
 *   the yard door (Subway Freight Depot) only waits on the quay + depot approach, never on Minato-so.
 * 3 Movement watchdog: a town cut lock with no dialog / fight / fade / sequence on screen is released after 6 s (the post-bridge soft-lock).
 * 4 Spawn clearance: townsfolk never spawn on top of Ryo. 5 Taro: one sprite (one bubble); Minato-so taken = no Masa glow / lines.
 * 6 Sada: his own garage coveralls sheet (nq_sadam_*), never the turned-purple glow. Wraps only, outermost; no new loops (rides c2Frame). */
(function () {
  try {
  var R = root;
  function on() { try { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); } catch (e) { return false; } }
  function room() { try { return c2Room() || ''; } catch (e) { return ''; } }
  function E() { return c2S().e; }
  function TT() { var e = E(); if (!e.tk || typeof e.tk !== 'object') e.tk = {}; return e.tk; }
  function evp(k) { try { ev('world:p1:' + k); } catch (e) {} }
  var P1 = R.FFF_P1 = { v: 1, n: 0 };
  var STREET_RX = /^(wagast|ms(?!hop)[a-z]|gs[a-z]|js[a-z]|jr[a-z])/; /* GGD-326: 'mshop' (Hase Repair) is an interior, not a Masa stealth street */
  var KNOWN = { gym: 1, clinic: 1, sento: 1, sentoU: 1, sentoK: 1, arcade: 1, game: 1, depot: 1, dyard: 1, dclock: 1, dbay: 1, dcold: 1, dbike: 1, dloft: 1, dant: 1, dshut: 1, hotel: 1, udon: 1, club: 1, ckback: 1, gekko: 1, motors: 1, town: 1, roof: 1 };
  function sweep() {
    var k = room(); if (!k) return 0; var n = 0;
    if (!STREET_RX.test(k)) document.querySelectorAll('#wsRoom, .wsrise, .wswv, .wssnap').forEach(function (e) { try { e.remove(); n++; } catch (x) {} });
    if (k !== 'town' && !STREET_RX.test(k)) {
      ['wrain', 'wfxs'].forEach(function (id) { var e = document.getElementById(id); if (e && e.style.display !== 'none') { e.style.display = 'none'; n++; } });
      /* c2amb: C2AMB now picks a rain-free interior grade itself (GGD-322 INDOOR_G) */
      /* GGD-322: the town-only boardwalk / quay / run-drop overlays outlived the room switch (Minato-so south boardwalk showed in every interior) */
      ['s2MinaSouth', 's2BoatSouth', 's2GarSouth', 's2RunDrop'].forEach(function (id) { var e = document.getElementById(id); if (e && (e.style.visibility !== 'hidden' || e.style.display !== 'none')) { if (!e.dataset.p1h) e.dataset.p1d = e.style.display || ''; e.style.visibility = 'hidden'; e.style.display = 'none'; e.dataset.p1h = '1'; n++; } }); /* C2QUAD: fully out of the interior layout, not just invisible */
    } else if (k === 'town') {
      document.querySelectorAll('[data-p1h]').forEach(function (e) { e.style.visibility = ''; e.style.display = e.dataset.p1d || ''; e.removeAttribute('data-p1h'); e.removeAttribute('data-p1d'); });
    }
    if (n) { P1.n += n; evp('sweep:' + k + ':' + n); }
    return n;
  }
  P1.sweep = sweep;
  /* Night Runs -> Riders' Ground: bridge + Minato-so already taken */
  function nrCarry() {
    if (R.FFF_C2QUAD && R.FFF_C2QUAD.on()) return; /* C2QUAD: Night Runs are out of the takeover flow */
    var TK = R.FFF_TKQ, S = c2S(); if (!TK || S.q.cq2_s2_runs !== 9) return; var t = TT(), ch = 0;
    [['br', 'bridge'], ['mi', 'minato']].forEach(function (p) { if (!t['w_' + p[0]]) { try { TK.quietTake(p[0]); } catch (e) {} ch = 1; }
      var k = 'ms_' + p[1], ms = E()[k]; if (!ms || ms.st !== 'done') { E()[k] = Object.assign(ms && typeof ms === 'object' ? ms : {}, { st: 'done', p1: 1 }); ch = 1; } });
    if (S.q.cq2_tk_dep != null && S.q.cq2_tk_dep !== 9 && (t.dep === 'br' || !t.dep)) { t.dep = 'qy'; S.q.cq2_tk_dep = Math.max(S.q.cq2_tk_dep | 0, 1); SAVE.qs = SAVE.qs || {}; SAVE.qs.cq2_tk_dep = S.q.cq2_tk_dep; ch = 1; evp('dep:qy'); try { TK.crewSync(); } catch (e) {} }
    if (ch) { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e) {} }
  }
  P1.nrCarry = nrCarry;
  try { if (false && R.FFF_TKQ && R.FFF_TKQ.VO) R.FFF_TKQ.VO.depOpen = [['n13flip', 'Masa\u2019s yard door is two streets deep now. The south quay, then the depot approach.'], ['n13flip', 'The bridge and Minato-s\u014d went red on the night runs. Take the quay and the approach and the door\u2019s ours to knock on.'], ['aoi', 'South quay first. The garage street.']]; } catch (eV) {}
  /* movement watchdog */
  var cutT = 0;
  function watchdog(dt) {
    if (!W.cut || room() !== 'town') { cutT = 0; return; }
    var d = document.getElementById('wdlg');
    if (W.dlg || W.dgFight || W.fading || W.paused || W.scr || W.busy || W.ambOn || W.opnOn || (d && d.classList.contains('on')) ||
      document.querySelector('#nqsting, #wsCard, #wsStamp, .wssnap, #tkflip') || (R.FFF_WST && R.FFF_WST.seq && R.FFF_WST.seq())) { cutT = 0; return; }
    cutT += Math.min(0.1, dt || 0.016); if (cutT > 6) { W.cut = false; W.path = []; cutT = 0; evp('unlock'); }
  }
  /* spawn clearance for townsfolk */
  if (typeof c2Npc === 'function' && !c2Npc._p1) { var n0 = c2Npc; c2Npc = function (id, x, y, fa) { try { if (room() === 'town' && W.ryo && /^(npc_ramen|npc_clerk|npc_courier|npc_attendant|nq_[a-z]+)$/.test(String(id)) && Math.hypot(W.ryo.x - x, W.ryo.y - y) < 44) { var g = Math.atan2(y - W.ryo.y, x - W.ryo.x) || 0; x = Math.round(W.ryo.x + Math.cos(g) * 60); y = Math.round(W.ryo.y + Math.sin(g) * 60); evp('clear:' + id); } } catch (e) {} var a = [].slice.call(arguments); a[1] = x; a[2] = y; return n0.apply(this, a); }; c2Npc._p1 = 1; }
  /* Taro */
  if (typeof c2TerrOwner === 'function' && !c2TerrOwner._p1) { var to0 = c2TerrOwner; c2TerrOwner = function (slot) { try { if (slot === 'masa') { var e = E(); if ((e.nq && e.nq.won && e.nq.won.east) || TT().w_mi) { if (R.FFF_FC_CLEAR || (R.FFF_NT && R.FFF_NT.free) || (R.FFF_FC && typeof R.FFF_FC.cleared === 'function' && R.FFF_FC.cleared())) return null; var run = { arc: 'nails', dep: 'masa', bat: 'goda', neo: 'jin' }[e.run_fac] || null; return run && run !== 'masa' ? run : null; } } } catch (x) {} return to0.apply(this, arguments); }; /* GGD-324 (Erik t2104u): Taro is a plain Minato-so boardwalk resident now (no informant exemption): once Minato-so Street is taken he turns under the boss who took it */ c2TerrOwner._p1 = 1; R.c2TerrOwner = c2TerrOwner; if (R.FFF_TERR) R.FFF_TERR.owner = c2TerrOwner; }
  function dedupeInf() { var els = document.querySelectorAll('[data-npc="informant"]'); if (els.length < 2) return; var k = W.c2n && W.c2n.informant && W.c2n.informant.el, kept = k && k.isConnected ? k : els[0];
    [].forEach.call(els, function (el) { if (el !== kept) { try { el.remove(); } catch (x) {} } }); if (W.ints) W.ints = W.ints.filter(function (q) { return !(q && q.el && q.el.dataset && q.el.dataset.npc === 'informant' && q.el !== kept); }); evp('inf:dedupe'); }
  /* Sada: his own coveralls sheet, no purple glow */
  function sadaWire() { if (typeof wUrl !== 'function' || typeof IMG === 'undefined' || P1.sada) return; P1.sada = 1;
    ['walk', 'idle', 'map', 'fig'].forEach(function (sh) { IMG['nq_sada_' + sh] = wUrl('nq_sada_' + sh); /* GGD-320: his own hand-drawn sheet - olive jacket, mustard tee, no cap or beard */ }); IMG.nq_sada_run = IMG.nq_sada_walk; ['hurt', 'kn', 'lie', 'fig_hurt', 'fig_down'].forEach(function (sh) { IMG['nq_sada_' + sh] = IMG.nq_sada_fig; }); }
  sadaWire();
  function sadaClean() { document.querySelectorAll('.s2[data-npc="nq_sada"]').forEach(function (el) { ['c2tw', 'ntw'].forEach(function (c) { el.classList.remove(c); }); el.querySelectorAll('.c2tpool,.c2taura,.ntpool,.ntaura').forEach(function (x) { x.remove(); }); }); }
  var acc = 0;
  if (typeof c2Frame === 'function') { var f0 = c2Frame; c2Frame = function (dt) { f0.apply(this, arguments); try { if (!on()) return; watchdog(dt); acc += (dt || 0.016); if (acc > 0.35) { acc = 0; sweep(); dedupeInf(); sadaClean(); nrCarry(); } } catch (e) { if (!P1.ferr) { P1.ferr = 1; evp('err:frame:' + (e && e.message)); } } }; }
  if (typeof c2Pop === 'function') { var p0 = c2Pop; c2Pop = function () { var r = p0.apply(this, arguments); try { if (on()) { sweep(); nrCarry(); dedupeInf(); sadaClean(); cutT = 0; } } catch (e) { evp('err:pop:' + (e && e.message)); } return r; }; }
  evp('ready');
  } catch (eP) { try { ev('world:p1:err:init:' + (eP && eP.message)); } catch (e2) {} }
})();
/* P1FIX_END */
/* C2QUAD_BEGIN (GGD-326 / GGD-322 / GGD-323, Erik t2069u-t2071u): Chapter 2's clean 4-streets-per-boss quadrant table.
 * ONE data-driven table (FFF_C2QUAD.BOSS) names every boss's four streets inside his own quadrant and the base they unlock:
 *   Goda  NW -> Kitsune-no-Yu:            Hotel Row, West Side Street, The West Wall, Bath Row       (no Udon Corner)
 *   Masa  SE -> Subway Freight Depot:     East Canal Bridge, Minato-so Street, South Quay, Depot Approach
 *   Jin   NE -> Neon Game Center:         Chuo-dori East, East Side Street, North-East Blocks, The Neon Strip
 *   Nails SW -> Ginko Shotengai Arcade:   Kitsune Udon Corner, Lantern Alley, Kissa Gekko Block, Ginko Shotengai Approach
 * No filler quests between the streets: Wagashi Row, Night Runs, the Funayado lookout and Sada's garage never open on Nails' run (their buildings
 * stay visitable); the four SE streets open the yard door directly. Old saves mid Wagashi / Night Runs / Funayado / Sada are migrated onto
 * Masa's br -> mi -> qy -> ap -> depot progression (stale quest rows dropped, stage rebuilt from the streets already won).
 * Street mechanics stay in the existing engines (FFF_MS / FFF_GS / FFF_JS / FFF_JR stealth streets, interactable gates, turned townsfolk,
 * shared room-switch reset P1FIX). Wraps only, outermost; no new loops (rides c2Frame at 2 Hz and c2Pop). */
(function () {
  try {
  var R = root;
  function on0() { try { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); } catch (e) { return false; } }
  function E() { return c2S().e; }
  function S() { return c2S(); }
  function TT() { var e = E(); if (!e.tk || typeof e.tk !== 'object') e.tk = {}; return e.tk; }
  function QS() { var e = E(); if (!e.c2quad || typeof e.c2quad !== 'object') e.c2quad = {}; return e.c2quad; }
  function evq(k) { try { ev('world:quad:' + k); } catch (e) {} }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e) {} }
  function nailsRun() { try { return on0() && E().run_fac === 'arc'; } catch (e) { return false; } }
  function jinRun() { try { return on0() && E().run_fac === 'neo'; } catch (e) { return false; } }
  function gsTook(id) { try { if (R.FFF_GS && (R.FFF_GS.took(id) || R.FFF_GS.did(id))) return true; } catch (e) {} try { var j = E().jr; if (j && j.tk && j.tk[id]) return true; } catch (e2) {} return false; }
  function tkW(id) { return !!TT()['w_' + id]; }
  function own(id) { return !!QS()['w_' + id]; }
  var BOSS = {
    goda: { n: 'G\u014dda', quad: 'NW', base: 'sento', baseName: 'Kitsune-no-Yu', crew: 'Hustlers', streets: [
      { id: 'hr', name: 'Hotel Row', won: function () { return gsTook('hr'); } },
      { id: 'wc', name: 'West Side Street', won: function () { return gsTook('wc'); } },
      { id: 'ww', name: 'The West Wall', won: function () { return gsTook('ww'); } } ] },
    masa: { n: 'Masa', quad: 'SE', base: 'depot', baseName: 'Subway Freight Depot', crew: 'Riders', streets: [
      { id: 'br', name: 'East Canal Bridge', won: function () { return tkW('br'); } },
      { id: 'mi', name: 'Minato-s\u014d Street', won: function () { return tkW('mi'); } },
      { id: 'qy', name: 'South Quay', won: function () { return tkW('qy'); } },
      { id: 'ap', name: 'Depot Approach', won: function () { return tkW('ap'); } } ] },
    jin: { n: 'Jin', quad: 'NE', base: 'game', baseName: 'Neon Game Center', crew: 'Suits', streets: [
      { id: 'ch', name: 'Ch\u016b\u014d-d\u014dri', won: function () { return tkW('ch'); } }, /* CH12-POLISH: same spelling as the roster street */
      { id: 'es', name: 'East Side Street', won: function () { return tkW('es'); } },
      { id: 'ne', name: 'North-East Blocks', won: function () { return tkW('ne'); } },
      { id: 'st', name: 'The Neon Strip', won: function () { return tkW('st'); } } ] },
    nails: { n: 'Nails', quad: 'SW', base: 'arcade', baseName: 'Ginko Sh\u014dtengai Arcade', crew: 'Punks', streets: [
      { id: 'ud', name: 'Kitsune Udon Corner', won: function () { return own('ud'); } },
      { id: 'la', name: 'Lantern Alley', won: function () { return own('la'); } },
      { id: 'kg', name: 'Kissa Gekko Block', won: function () { return own('kg'); } },
      { id: 'ga', name: 'Ginko Sh\u014dtengai Approach', won: function () { return own('ga'); } } ] }
  };
  /* Nails' SW four (routes against Nails): Udon Corner's stealth street already exists (gsudon); the other three are registered here for the
   * map tally / journal / unlock gate; their stealth streets are not built yet, and no current route runs against Nails' streets. */
  var QD = 'cq2_tk_dep', FILLER = ['cq2_s2_waga', 'cq2_s2_runs', 'cq2_s2_boat', 'cq2_s2_gar'];
  var QM = R.FFF_C2QUAD = { v: 1, BOSS: BOSS, FILLER: FILLER };
  QM.on = function () { return nailsRun() || jinRun(); };
  QM.streets = function (b) { return (BOSS[b] ? BOSS[b].streets : []).map(function (s) { return s.name; }); };
  QM.progress = function (b) { var B = BOSS[b]; if (!B) return null; var w = B.streets.filter(function (s) { try { return s.won(); } catch (e) { return false; } }); return { boss: b, base: B.base, baseName: B.baseName, won: w.map(function (s) { return s.id; }), n: w.length, total: B.streets.length, open: w.length === B.streets.length }; };
  QM.baseOpen = function (b) { var p = QM.progress(b); return !!(p && p.open); };
  QM.depotOpen = function () { try { return nailsRun() && (S().q[QD] === 9 || (QM.baseOpen('masa') && !(R.FFF_G355 && R.FFF_G355.hold && R.FFF_G355.hold('masa')))); } /* GGD-355: four streets open the yard only after Flip's briefing (old saves: already briefed) */ catch (e) { return false; } };
  QM.table = function () { var o = {}; Object.keys(BOSS).forEach(function (k) { var B = BOSS[k]; o[k] = { quad: B.quad, base: B.baseName, streets: QM.streets(k), progress: QM.progress(k) }; }); return o; };
  /* old-save migration + flow repair (idempotent) */
  function migrate() {
    if (!nailsRun()) return 0; var s = S(), e = E(), t = TT(), q = QS(), ch = 0;
    FILLER.forEach(function (id) { if (s.q[id] != null && s.q[id] !== 9) { delete s.q[id]; if (SAVE.qs) delete SAVE.qs[id]; if (s.qa === id) { s.qa = ''; SAVE.qa = ''; } q.mig = (q.mig || '') + id.replace('cq2_s2_', '') + ','; q.wantQa = 1; ch = 1; evq('mig:' + id); } });
    /* Kitsune Udon is a normal visitable interior on Nails' run (his own SW ground) */
    var n = e.nq || (e.nq = {}); if (!n.udon) { n.udon = 1; n.udonFin = 1; q.udonOpen = 1; ch = 1; }
    var MSN = { br: 'bridge', mi: 'minato', qy: 'quay', ap: 'approach' };
    Object.keys(MSN).forEach(function (i) { var k = 'ms_' + MSN[i], m = e[k]; if (t['w_' + i] && !(m && m.st === 'done')) { e[k] = Object.assign(m && typeof m === 'object' ? m : {}, { st: 'done', quad: 1 }); ch = 1; } }); /* streets won on an old save count for the yard gate */
    if (!e.seal_depot && s.q[QD] != null && s.q[QD] !== 9 && (q.wantQa || !s.qa || FILLER.indexOf(s.qa) >= 0 || s.q[s.qa] === 9 || s.q[s.qa] == null)) { delete q.wantQa; s.qa = QD; SAVE.qa = QD; SAVE.qTrack = ''; ch = 1; }
    if (false) { s.qa = QD; SAVE.qa = QD; SAVE.qTrack = ''; ch = 1; }
    if (!e.seal_depot && s.q[QD] != null && s.q[QD] !== 9) {
      var ids = ['br', 'mi', 'qy', 'ap'], nx = ids.filter(function (i) { return !t['w_' + i]; })[0];
      var want = !nx ? 'done' : (nx === 'mi' || nx === 'br') ? 'br' : nx;
      if (t.dep !== want) { t.dep = want; ch = 1; evq('dep:' + want); try { R.FFF_TKQ.crewSync(); } catch (x) {} }
      var step = ids.filter(function (i) { return t['w_' + i]; }).length; if ((s.q[QD] | 0) < step && step < 4) { s.q[QD] = step; SAVE.qs = SAVE.qs || {}; SAVE.qs[QD] = step; ch = 1; }
      if (!nx && !(R.FFF_G355 && R.FFF_G355.hold && R.FFF_G355.hold('masa'))) { s.q[QD] = 9; SAVE.qs = SAVE.qs || {}; SAVE.qs[QD] = 9; if (s.qa === QD) { s.qa = (typeof CQ !== 'undefined' && CQ.locks) || 'cq2_locks'; SAVE.qa = s.qa; } ch = 1; evq('dep:closed'); }
    }
    if ((s.q[QD] === 9 || e.seal_depot) && !(e.baseOpen_dep && e.guardGone_depot)) { try { R.FFF_S2P4.openDepot(); ch = 1; evq('depot:open'); } catch (x) {} }
    if (ch) sv(); return ch;
  }
  QM.migrate = migrate;
  var acc = 0;
  /* Erik t2069u review: the NPC '...' talk bubble sat on Ch2 NPC heads (Minato lobby, Funayado, Kissa Gekko, Kitsune Udon). Ch2-scoped lift so it floats clear above the head. */
  try { if (!document.getElementById('c2qBubCss')) { var bs = document.createElement('style'); bs.id = 'c2qBubCss'; bs.textContent = '#wtags.c2q .wtag.talk span{bottom:0}#wtags.c2q .wtag.talk kbd{display:none!important}'; document.head.appendChild(bs); } } catch (eB) {}
  /* GGD-326: on Nails' run Goda's pin is his NW street gate (Hotel Row / West Side Street, then The West Wall, Bath Row), named by street, never an old job name like Cold Water. Kept outermost. */
  function qtWrap() { try { if (typeof c2QT !== 'function' || c2QT._c2q) return; var qtq = c2QT; c2QT = function () { try { if (QM.on() && nailsRun() && R.FFF_GS && R.FFF_GS.marker) { var m = R.FFF_GS.marker(); if (m) { var GN = { cq2_nq_cold: 'Hotel Row', cq2_nq_west: 'West Side Street', cq2_nq_paint: 'The West Wall', cq2_nq_door: 'Bath Row' }; if (GN[m.qid]) m.lab = GN[m.qid]; m.n = m.lab; m.loc = m.lab + ' \u00b7 G\u014dda\u2019s ground'; return m; } } } catch (e) {} return qtq.apply(this, arguments); }; c2QT._c2q = 1; } catch (e) {} }
  QM.qtWrap = qtWrap;
  /* Erik t2086u-t2090u: scrapped filler architecture leaves the Ch2 overworld on the clean 4-street flow: Funayado (boathouse + its small boat + door), Sada's south-quay garage,
     the Night Runs drop boxes and the Wagashi Row front. Hase Repair, Minato-so, the real district buildings and the boss bases stay. */
  var GONE_SP = /^(s2_e_boat|s2_e_gar|s2_e_waga|s2_run\d+)$/;
  try { if (!document.getElementById('c2qGoneCss')) { var gs = document.createElement('style'); gs.id = 'c2qGoneCss'; gs.textContent = 'body.c2quad #s2BoatSouth,body.c2quad #s2GarSouth,body.c2quad #s2RunDrop,body.c2quad #s2WagaDoor,body.c2quad #s2WagaSouth{display:none!important}'; document.head.appendChild(gs); } } catch (eGs) {}
  /* Erik t2094u-t2096u: no glowing proximity border on any Chapter 2 door or object (the tap still works; Chapter 1 keeps its glow) */
  try { if (!document.getElementById('c2qNoGlowCss')) { var ng = document.createElement('style'); ng.id = 'c2qNoGlowCss'; ng.textContent = 'body.c2ch #wtags .wtag.obj.near,body.c2ch #wtags .wtag.obj.vm.near,body.c2ch #wtags .wtag.obj{opacity:0!important;border-color:transparent!important;box-shadow:none!important;animation:none!important}'; document.head.appendChild(ng); } } catch (eNg) {}
  function goneSync() { try { var ch2 = typeof chN === 'function' && chN() === 2; document.body.classList.toggle('c2ch', !!ch2); var on2 = ch2 && QM.on(); document.body.classList.toggle('c2quad', !!on2); if (!on2) return;
    var sp = INT.c2_town.spots; for (var i = sp.length - 1; i >= 0; i--) if (GONE_SP.test(sp[i].id)) sp.splice(i, 1);
    if (typeof TRANS !== 'undefined') ['s2_e_boat', 's2_e_gar', 's2_e_waga'].forEach(function (k) { delete TRANS[k]; }); } catch (e) {} }
  QM.goneSync = goneSync; QM.GONE = ['s2BoatSouth', 's2GarSouth', 's2RunDrop', 's2WagaDoor', 's2WagaSouth'];
  /* staff who work behind a counter that is drawn over their legs (Kissa Gekko, Kitsune Udon, Coin Laundry): marked for the furniture check */
  var BEHIND = { laundry: 'npc_stall', gekko: 'n13gk', udon: 'nq_udon', mina: 'nq_mori', mshop: 'nq_hase' };
  function behindSync() { try { var w = BEHIND[c2Room()]; if (!w) return; document.querySelectorAll('.wsp.c2npc').forEach(function (e) { if ((e.dataset.npc || e.dataset.who) === w && !e.dataset.behind) e.dataset.behind = '1'; }); } catch (e) {} }
  function bubSync() { qtWrap(); goneSync(); behindSync(); try { var wt = document.getElementById('wtags'); if (wt) wt.classList.toggle('c2q', typeof chN === 'function' && chN() === 2); } catch (e) {} }
  QM.bubSync = bubSync; bubSync();
  if (typeof c2Pop === 'function') { var pb0 = c2Pop; c2Pop = function () { var r = pb0.apply(this, arguments); bubSync(); return r; }; }
  if (typeof c2Frame === 'function') { var fb0 = c2Frame; c2Frame = function (dt) { fb0.apply(this, arguments); bubSync(); }; }
  if (typeof c2Frame === 'function') { var f0 = c2Frame; c2Frame = function (dt) { f0.apply(this, arguments); try { acc += dt || 0.016; if (acc < 0.5) return; acc = 0; if (nailsRun()) migrate(); } catch (e) { if (!QM.ferr) { QM.ferr = 1; evq('err:frame:' + (e && e.message)); } } }; }
  if (typeof c2Pop === 'function') { var p0 = c2Pop; c2Pop = function () { try { if (nailsRun()) migrate(); } catch (e) { evq('err:pop:' + (e && e.message)); } return p0.apply(this, arguments); }; }
  try { if (R.FFF_TKQ && R.FFF_TKQ.VO) R.FFF_TKQ.VO.depOpen = [['n13flip', 'Masa\u2019s yard door is four streets deep. The East Canal Bridge, Minato-s\u014d Street, the South Quay, the Depot Approach.'], ['n13flip', 'Riders on all of them. Take the four and the door\u2019s ours to knock on.'], ['aoi', 'Any order. All four are on the Map.']]; } catch (eV) {} /* GG-275 */
  /* Sada's garage is a normal shopfront now: a tap target (like Minato-so / Hase), never a walk-in trigger on the quay -> approach path */
  try { if (typeof TRANS !== 'undefined') delete TRANS.s2_e_gar; } catch (eT) {}
  /* Kaji (Funayado) and Sada (the quay garage) stay on as locals: with their scrapped quests never opening, their Talk tag used to do nothing.
     They now say a short local line that follows Masa's ground (Riders still on the quay / the four streets taken), and nothing else happens. */
  var LOC = {
    s2_talk_kaji: { who: 'nq_kaji', pre: [['nq_kaji', 'Tide’s turning. The Riders run their bikes up the quay at this hour.'], ['nq_kaji', 'Old Funayado’s only good for watching the water now. Mind the boardwalk, it’s slick.']],
      post: [['nq_kaji', 'Quiet on the quay since the Riders lost their streets. Haven’t heard an engine all night.'], ['nq_kaji', 'Sit a while if you like. The water doesn’t care whose name’s on the street.']] },
    s2_talk_sada: { who: 'nq_sada', pre: [['nq_sada', 'Garage is closed to Riders’ business tonight. I just fix what rolls in.'], ['nq_sada', 'Masa’s boys still own the quay outside. Keep your head down out there.']],
      post: [['nq_sada', 'No more Rider bikes in my bay. Funny how fast the oil stains dry.'], ['nq_sada', 'If your scooter coughs, bring it here. Cash, no questions.']] } };
  function fillerOn(id) { var v = S().q[id]; return v != null && v !== 9; }
  if (typeof c2ActC === 'function') { var act0 = c2ActC; c2ActC = function (k, a) {
    try { var L = LOC[a]; if (L && QM.on() && !fillerOn(a === 's2_talk_kaji' ? 'cq2_s2_boat' : 'cq2_s2_gar') && !(W.dlg || W.dgFight || W.cut)) {
      var post = QM.depotOpen() || !!E().seal_depot || QM.progress('masa').n >= 3; W.dlg = true; W.path = [];
      scene(null, post ? L.post : L.pre, function () { W.dlg = false; }); evq('local:' + a + ':' + (post ? 'post' : 'pre')); return true; } } catch (e) { evq('err:local:' + (e && e.message)); W.dlg = false; }
    return act0.apply(this, arguments); }; }
  /* GGD-326 run10: Kaji / Sada Talk tags had no walk-up (Talk tags carry no obj rect), so a tap from the doorway only toasted 'Move closer'. They walk up and talk now.
     Sada's bubble sat on the spot-rect centre (off his sprite, clipped at the left edge): it sits over Sada. The quay garage shopfront is a named tap target ('Garage'), reachable from the quay boardwalk. */
  try { (INT.c2_town.spots || []).forEach(function (s) { if (s.id === 's2_e_gar') { s.lab = 'Garage'; s.r = [s.r[0], Math.min(s.r[1], 3740), s.r[2], s.r[3]]; } }); } catch (eG) {}
  if (typeof c2Tags === 'function' && !c2Tags._c2q) { var tg0 = c2Tags; c2Tags = function (id, D) { var out = tg0.apply(this, arguments) || [];
    try { if (QM.on()) out.forEach(function (t) { var k = String(t.key || ''); if (/:s2_talk_(kaji|sada)$/.test(k)) { t.walkUp = 1; if (/sada$/.test(k)) { t.x = 462; } } }); } catch (e) {} return out; }; c2Tags._c2q = 1; }
  /* geometry checks: a Ch2 NPC sprite keeps a handle to its world sprite (x, y) */
  if (typeof c2Npc === 'function' && !c2Npc._c2q) { var np0 = c2Npc; c2Npc = function () { var s = np0.apply(this, arguments); try { if (s && s.el) s.el._s = s; } catch (e) {} return s; }; c2Npc._c2q = 1; }
  QM.LOC = LOC;
  evq('ready');
  } catch (eQ) { try { ev('world:quad:err:init:' + (eQ && eQ.message)); } catch (e2) {} }
})();
/* C2QUAD_END */
/* C2QUAD_END */
/* C2QUAD_END */
/* C2QUAD_END */
/* C2QUAD_END */
/* C2QUAD_END */
/* C2QUAD_END */
/* C2QUAD_END */
/* C2QUAD_END */
/* DKW_BEGIN (GGD-324, Erik t2104u): Bunta, the Depot Approach yard hand. A brand-new local (the uniformed train attendant stays at the north station only).
 * Sprite: code-painted on the updated Ch2 cast2.js rig (world/nq_bunta_*, registered in the C2RD redraw list). Portraits: portraits/bunta_neutral.webp +
 * 720x960 portraits/bunta_possessed_hi.webp (PT_POSS). He stands on the approach boardwalk clear of the gate lantern; while a boss holds the approach he glows
 * medallion-purple and talks that boss's compulsion: Masa until the approach is taken, then whoever took it for the run (Nails / Goda / Jin); freed = plain talk.
 * Also: FFF_BUB, the Ch2 talk-bubble sweet spot - every '...' bubble is set a few px above the painted head of its NPC (measured from the sprite's own pixels). */
(function () {
  try {
  if (typeof c2S !== 'function' || typeof c2Npc !== 'function' || typeof c2Tags !== 'function' || typeof c2Frame !== 'function' || typeof scene !== 'function') { try { ev('world:dkw:skip'); } catch (e0) {} return; }
  var R = root, ID = 'nq_bunta', X = 4600, Y = 3686, K = 1.04, BOSS = { arc: 'nails', dep: 'masa', bat: 'goda', neo: 'jin' };
  var D = R.FFF_DKW = { v: 1, s: null, log: [], at: [X, Y], id: ID };
  function evx(t) { try { ev('world:dkw:' + t); } catch (e) {} D.log.push(t); if (D.log.length > 40) D.log.shift(); }
  function on() { try { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); } catch (e) { return false; } }
  function town() { try { return c2Room() === 'town'; } catch (e) { return false; } }
  function alive(s) { return !!(s && s.el && s.el.parentNode); }
  function wire() { if (typeof wUrl !== 'function' || typeof IMG === 'undefined') return;
    ['walk', 'idle', 'map', 'fig'].forEach(function (sh) { IMG[ID + '_' + sh] = wUrl(ID + '_' + sh); }); IMG[ID + '_run'] = IMG[ID + '_walk'];
    ['hurt', 'kn', 'lie', 'fig_hurt', 'fig_down'].forEach(function (sh) { IMG[ID + '_' + sh] = IMG[ID + '_fig']; });
    if (typeof SHC !== 'undefined') { SHC[ID + '_walk'] = 8; SHC[ID + '_idle'] = 4; } if (typeof SHR !== 'undefined') { SHR[ID + '_idle'] = 4; if (SHR.c2_punk_walk != null) SHR[ID + '_walk'] = SHR.c2_punk_walk; }
    if (typeof BW_IDS !== 'undefined') BW_IDS[ID] = 1; if (typeof C2K !== 'undefined') C2K[ID] = K; if (typeof PT !== 'undefined') PT[ID] = ID + '_fig';
    if (typeof PT_PAINT !== 'undefined') PT_PAINT[ID] = 'bunta'; if (typeof PT_HAS !== 'undefined') PT_HAS.bunta_neutral = 1; if (typeof PT_POSS !== 'undefined') PT_POSS.bunta = 'portraits/bunta_possessed_hi.webp';
    if (typeof NM !== 'undefined') NM[ID] = 'Bunta'; }
  wire();
  function freed() { try { if (R.FFF_FC && typeof R.FFF_FC.cleared === 'function' && R.FFF_FC.cleared()) return true; if (R.FFF_FC_CLEAR || (R.FFF_NT && R.FFF_NT.free)) return true; } catch (e) {} return false; }
  function owner() { try { var e = c2S().e || {}; if (freed()) return null; var run = ((typeof c2TakeoverBoss === 'function' && c2TakeoverBoss(e.run_fac)) || BOSS[e.run_fac]) || null, t = e.tk || {}; if (t.w_ap || e.seal_depot) return run && run !== 'masa' ? run : (run === 'masa' ? 'masa' : null); /* GGD-388 t2512u: the run boss's own taken ground stays held (his crew still holds it) until Kagero frees the town (freed() above) */ return 'masa'; } catch (e2) { return 'masa'; } }
  D.owner = owner;
  function dress(s, o) { if (R.FFF_TERR && R.FFF_TERR.look) { s.dkwO = o; R.FFF_TERR.look(s, o, 'N'); evx(o ? 'dress:' + o : 'undress'); return; } /* GGD-354: the one shared boss look (Masa = speed streaks ...), not just the glow */
    s.el.querySelectorAll('.c2taura,.c2tpool').forEach(function (x) { x.remove(); }); s.dkwO = o;
    if (!o) { s.el.classList.remove('c2tw'); delete s.el.dataset.terr; evx('undress'); return; }
    s.el.classList.add('c2tw'); s.el.dataset.terr = o; try { s.el.classList.toggle('c2dep', c2S().e.run_fac === 'dep'); s.el.classList.toggle('c2neo', c2S().e.run_fac === 'neo'); } catch (eD) {} try { s.el.classList.toggle('c2bat', c2S().e.run_fac === 'bat'); } catch (eB4) {} /* T4 */ var au = document.createElement('i'); au.className = 'c2taura'; s.el.insertBefore(au, s.el.firstChild); var pl = document.createElement('i'); pl.className = 'c2tpool'; s.el.appendChild(pl); evx('dress:' + o); }
  function sync() { if (!on() || !town()) return; var s = D.s;
    if (!alive(s)) { s = D.s = c2Npc(ID, X, Y, Math.PI / 2); s.el.dataset.npc = ID; s.c2terr = 'dock'; s.el.classList.add('dkw'); s.dkwO = undefined; evx('spawn'); }
    var o = owner(); if (s.dkwO !== o) dress(s, o); else if (s.el && s.el.classList.contains('c2tw')) { try { s.el.classList.toggle('c2dep', c2S().e.run_fac === 'dep'); s.el.classList.toggle('c2neo', c2S().e.run_fac === 'neo'); } catch (eD2) {} try { s.el.classList.toggle('c2bat', c2S().e.run_fac === 'bat'); } catch (eB4) {} /* T4 */ } } /* GG-245 T2 final review: c2dep re-synced even when his owner is unchanged */
  D.sync = sync;
  var NARR = { nails: 'He keeps his back to the pallets and his eyes on everyone. A faint purple glow sits on him, like breath on cold glass.', masa: 'He can\u2019t keep still: boot heels drumming the boards, a crate hook spinning in his fist. A purple glow flickers on him like engine heat.',
    goda: 'He holds a basket of steaming roots to his chest and sways. A purple glow sits on him, warm as a bath.', jin: 'His thumb flicks a coin that isn\u2019t there, over and over. A purple glow pulses on him like a neon sign.' };
  var L = {
    masa: ['Move it, move it! Trucks don\u2019t wait, Masa doesn\u2019t wait, and I don\u2019t stop for schoolkids.', 'Faster! Every crate off the quay by midnight or the whole yard eats it. You want to stand around? Stand somewhere else!', 'Engines all night. I don\u2019t sleep any more. Don\u2019t need to. Masa says the schedule never stops.'],
    nails: ['Who sent you down the approach? Nails counts every crate on this road now. Every face too.', 'Don\u2019t stand behind the pallets. Somebody\u2019s been skimming the loads and I\u2019m watching all of you.', 'I lift, I log, I report. Nails keeps the road. Keep walking.'],
    goda: ['More steam in the break hut, hotter tea, bigger bowls\u2014it\u2019s never warm enough out here!', 'Every crate on this road ends up at the bathhouse. Mine, all of it. G\u014dda takes care of us.', 'One more shift, one more soak. Nobody leaves the yard hungry. Nobody leaves the yard.'],
    jin: ['Every crate on this road is a bet now. Double or nothing on the next truck!', 'The house takes a cut of every load. I hear the coins in the forklift engine.', 'Jin\u2019s house never loses. So I keep betting my wages. Why wouldn\u2019t I?'] };
  var FREE = ['Bunta. I hump crates on the Depot Approach. Thirty years, same pallets, same canal.', 'Night shift\u2019s quiet now. Just the gulls and the forklift. I could get used to quiet.', 'You\u2019re the kids who cleared the road? Hm. Mind the pallet jack on your way down.'];
  var cnt = {}, seen = {};
  function lines() { var o = owner(), set = o ? L[o] : FREE, k = o || 'free', i = cnt[k] | 0; cnt[k] = i + 1; var out = [];
    if (o && !seen[o]) { seen[o] = 1; var nr = NARR[o]; try { if (o === 'masa' && c2S().e.run_fac === 'dep') nr = 'He can\u2019t keep still: boot heels drumming the boards, a crate hook spinning in his fist. A cold teal glow flickers on him like steel under engine heat.'; } catch (eN) {} out.push(['', '<p class="dim">' + nr + '</p>']); }
    out.push(o ? [ID, set[i % set.length], { mood: 'possessed' }] : [ID, set[i % set.length]]); return out; }
  D.lines = lines;
  function talk() { var s = D.s; if (!alive(s) || W.dgFight || W.busy || W.dlg) return; try { if (W.ryo && typeof c2Face === 'function') c2Face(W.ryo, s.x, s.y); } catch (e) {} evx('talk:' + owner()); try { if (owner() && typeof ptPreload === 'function') ptPreload(PT_POSS.bunta); } catch (e2) {} scene(null, lines()); }
  D.talk = talk;
  var tg0 = c2Tags;
  c2Tags = function (id, D0) { var out = tg0.apply(this, arguments); try { if (out && on() && town() && alive(D.s) && !out.some(function (t) { return t && t.key === 'c2_town:dkw'; })) { var s = D.s; out.push({ key: 'c2_town:dkw', lab: 'Talk', x: s.x, y: s.y - SPH * K - 8, below: false, ax: s.x, ay: s.y + 40, R: 96, fn: talk }); } } catch (e) { evx('err:tags:' + (e && e.message)); } return out; };
  if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var r = sg0.apply(this, arguments); try { if (on() && town()) r += ':dkw' + (alive(D.s) ? 1 : 0) + (owner() || 'x').charAt(0); } catch (e) {} return r; }; }
  /* ---- FFF_BUB: the '...' talk bubble sits in the sweet spot above its NPC's painted head ---- */
  var B = R.FFF_BUB = { GAP: 6, cache: {}, n: 0 };
  var cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  function px(v) { return parseFloat(v) || 0; }
  /* the first painted row of the sprite's current cell, as a 0..1 share of its box (null until the sheet has loaded) */
  function headShare(el) { var cs = getComputedStyle(el), bi = cs.backgroundImage, m = /url\("?([^")]+)"?\)/.exec(bi || ''); if (!m) return null;
    var w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return null; var bs = cs.backgroundSize.split(' '), bp = cs.backgroundPosition.split(' ');
    var key = m[1] + '|' + bs.join(',') + '|' + bp.join(',') + '|' + w + 'x' + h; if (B.cache[key] !== undefined) return B.cache[key];
    var im = B.cache['img:' + m[1]]; if (!im) { im = B.cache['img:' + m[1]] = new Image(); im.src = m[1]; } if (!im.complete || !im.naturalWidth) return null;
    var bw = /px/.test(bs[0]) ? px(bs[0]) : im.naturalWidth, bh = /px/.test(bs[1] || '') ? px(bs[1]) : (bs[1] === 'auto' || !bs[1] ? im.naturalHeight * bw / im.naturalWidth : im.naturalHeight);
    cv.width = w; cv.height = h; cx.clearRect(0, 0, w, h); try { cx.drawImage(im, px(bp[0]), px(bp[1] || 0), bw, bh); var d = cx.getImageData(0, 0, w, h).data, x0 = Math.floor(w * 0.2), x1 = Math.ceil(w * 0.8), top = null;
      for (var y = 0; y < h && top == null; y++) for (var x = x0; x < x1; x++) if (d[(y * w + x) * 4 + 3] > 60) { top = y; break; } B.cache[key] = top == null ? null : top / h; } catch (e) { B.cache[key] = null; }
    return B.cache[key]; }
  B.headShare = headShare;
  function headTop(el) { var r = el.getBoundingClientRect(), sh = headShare(el); return sh == null ? null : r.top + sh * r.height; }
  B.headTop = headTop;
  var NR = null; /* Issue #36: fixed world-space head height from frame 0 (no getBoundingClientRect feedback loop or vertical flicker) */
  function npcRects() { var L = []; document.querySelectorAll('#world .wsp.c2npc').forEach(function (e) { if (!e.getClientRects().length) return; L.push([e, e.getBoundingClientRect()]); }); return L; }
  function npcFor(tagEl) { var b = tagEl.getBoundingClientRect(), cxs = b.left + b.width / 2, best = null, bd = 60, L = NR || npcRects();
    for (var i = 0; i < L.length; i++) { var e = L[i][0], r = L[i][1], d = Math.abs(r.left + r.width / 2 - cxs); if (d < bd && r.bottom > b.top) { bd = d; best = e; } } return best; }
  B.npcFor = npcFor;
  function headWorldY(s) {
    if (!s || !s.el) return null;
    var ph = s.el.offsetHeight || (SPH * (s.k || 1.15));
    var sh = headShare(s.el);
    var frac = sh != null ? sh : 0.08;
    return { y: Math.round(s.y - ph + 4 + frac * ph - B.GAP), exact: sh != null };
  }
  B.headWorldY = headWorldY;
  function lockTag(t) {
    if (!t || t.lab !== 'Talk') return false;
    var s = typeof tagNpcSprite === 'function' ? tagNpcSprite(t) : null;
    if (!s || !s.el) return false;
    var hy = headWorldY(s);
    if (!hy) return false;
    if (t.y !== hy.y) { t.y = hy.y; t.sy = null; B.n++; }
    t._bubExact = hy.exact;
    if (t.el) { var sp = t.el.querySelector('span'); if (sp && sp.style.bottom) sp.style.bottom = ''; }
    return hy.exact;
  }
  B.lockTag = lockTag;
  function npcAliveVisible(s) {
    if (!s || !s.el || !s.el.isConnected) return false;
    var st = s.el.style;
    if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
    return true;
  }
  B.npcAliveVisible = npcAliveVisible;
  function bub() {
    var wt = document.getElementById('wtags'); if (!wt) return;
    var list = W.tagL || [];
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (!t || t.lab !== 'Talk' || !t.el) continue;
      var ownSp = typeof tagNpcSprite === 'function' ? tagNpcSprite(t) : null;
      if (!npcAliveVisible(ownSp)) {
        t.el.style.display = 'none';
        t.el.dataset.orphanHidden = '1';
        continue;
      }
      if (t.el.dataset.orphanHidden) { t.el.style.display = ''; delete t.el.dataset.orphanHidden; }
      if (!t._bubExact) lockTag(t);
      var sp = t.el.querySelector('span');
      if (sp) { if (sp.style.bottom) sp.style.bottom = ''; if (sp.getClientRects().length) edge(sp); }
    }
  }
  /* keep every bubble inside the phone screen: one straddling the edge slides in; one whose centre is off-screen is hidden (its NPC is off-screen too) */
  function edge(sp) { var VW = window.innerWidth, b = sp.getBoundingClientRect(), dx0 = sp._bdx || 0, l = b.left - dx0, r = b.right - dx0, c = (l + r) / 2, M = 4, dx = 0, hide = false;
    if (!b.width) return; if (c < 0 || c > VW) hide = true; else if (l < M) dx = M - l; else if (r > VW - M) dx = VW - M - r;
    if (hide !== !!sp._bhid) { sp.style.visibility = hide ? 'hidden' : ''; sp._bhid = hide; }
    if (Math.abs(dx - dx0) > 0.5) { sp.style.translate = dx ? Math.round(dx) + 'px 0' : ''; sp._bdx = dx; } }
  B.sync = bub; B.bub = bub; /* Release 3B: alias so callers/checks using FFF_BUB.bub() run the orphan-bubble sweep */
  var acc = 0, bacc = 0, f0 = c2Frame;
  c2Frame = function (dt) { var r = f0.apply(this, arguments); try { if (on()) { acc += dt || 0.016; bacc += dt || 0.016; if (acc >= 0.4) { acc = 0; sync(); } if (bacc >= 0.12) { bacc = 0; bub(); } } } catch (e) { if (!D.ferr) { D.ferr = 1; evx('err:frame:' + (e && e.message)); } } return r; };
  if (typeof c2Pop === 'function') { var p0 = c2Pop; c2Pop = function () { var r = p0.apply(this, arguments); try { if (on()) { D.s = null; sync(); } } catch (e) {} return r; }; }
  evx('ready');
  } catch (eAll) { try { root.__DKW_ERR = (eAll && eAll.stack) || String(eAll); ev('world:dkw:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
/* DKW_END */

/* @@FFF_DEP356_BEGIN */
/* GGD-356 (Erik): Masa's Subway Freight Depot, Library-style. (1) the Map: a room-by-room floor plan with the current room and a you-marker, like Chapter 1's Library map. */
(function (root) { 'use strict';
  var KEYS = ['dyard', 'dclock', 'dbay', 'dcold', 'dbike', 'dloft', 'dant', 'dshut']; /* MASA-REBUILD */
  function dv(k) { try { ev('world:dep356:' + k); } catch (e) {} }
  function room() { try { return typeof c2Room === 'function' ? c2Room() : null; } catch (e) { return null; } }
  function inDep(k) { return KEYS.indexOf(k == null ? room() : k) >= 0; }
  function E() { var S = c2S(); S.e = S.e || {}; return S.e; }
  function seen() { var e = E(); if (!e.dmap || typeof e.dmap !== 'object') e.dmap = {}; return e.dmap; }
  function mark(k) { if (!inDep(k)) return; var s = seen(); if (!s[k]) { s[k] = 1; try { if (typeof save === 'function') save(); } catch (e) {} dv('map:seen:' + k); } }
  /* the plan: grid cells (col,row), one room per cell; the yard gate at the bottom like the Library foyer */
  var PL = { dshut: [3, 0], dcold: [1, 1], dloft: [2, 1], dant: [3, 1], dclock: [0, 2], dbay: [1, 2], dbike: [2, 2], dyard: [1, 3] }; /* MASA-REBUILD */
  var SHORT = { dyard: 'Yard gate', dclock: 'Time clock', dbay: 'Loading bay', dcold: 'Cold store', dbike: 'Bike bay', dloft: 'Dispatch loft', dant: 'Lift ante', dshut: 'Lift shutter' };
  var LINKS = [['dyard', 'dclock'], ['dyard', 'dbay'], ['dclock', 'dbay'], ['dbay', 'dcold'], ['dbay', 'dbike'], ['dbike', 'dloft'], ['dloft', 'dant'], ['dant', 'dshut']];
  var CW = 1.0, CH = 0.78, GAP = 0.08;
  function cell(k) { var p = PL[k]; return [p[0] * CW, p[1] * CH, p[0] * CW + CW - GAP, p[1] * CH + CH - GAP]; }
  var LOCKF = []; /* later blocks add (room, door id) -> 'lk' | '' */
  function locked(k, id) { for (var i = 0; i < LOCKF.length; i++) { try { if (LOCKF[i](k, id)) return true; } catch (e) {} } return false; }
  var SAFE = { dclock: 1 }; /* MASA-REBUILD: the Time clock room is the safe room */
  function depMap() { var cur = room(), S = seen(); if (cur) S[cur] = 1; var h = '<div class="pmap lmap dmap"><svg viewBox="-0.12 -0.12 4.16 3.3" preserveAspectRatio="xMidYMid meet" aria-label="Freight depot floor plan">';
    LINKS.forEach(function (L) { var a = cell(L[0]), b = cell(L[1]); if (!(S[L[0]] || S[L[1]])) return; h += '<line class="dl" x1="' + ((a[0] + a[2]) / 2).toFixed(3) + '" y1="' + ((a[1] + a[3]) / 2).toFixed(3) + '" x2="' + ((b[0] + b[2]) / 2).toFixed(3) + '" y2="' + ((b[1] + b[3]) / 2).toFixed(3) + '"/>'; });
    KEYS.forEach(function (k) { var c = cell(k), sn = !!S[k], w = c[2] - c[0], hh = c[3] - c[1];
      h += '<rect class="' + (sn ? 'seen' : 'unk') + (SAFE[k] ? ' safe' : '') + (k === cur ? ' cur' : '') + (k === 'dshut' ? ' boss' : '') + '" x="' + c[0].toFixed(3) + '" y="' + c[1].toFixed(3) + '" width="' + w.toFixed(3) + '" height="' + hh.toFixed(3) + '" rx="0.06"/>';
      if (!sn) { h += '<text class="q" x="' + (c[0] + w / 2).toFixed(3) + '" y="' + (c[1] + hh / 2 + 0.06).toFixed(3) + '">?</text>'; return; }
      h += '<text x="' + (c[0] + w / 2).toFixed(3) + '" y="' + (c[1] + hh / 2 + 0.06).toFixed(3) + '">' + SHORT[k] + '</text>';
      var D = INT['c2_nq_' + k]; ((D && D.spots) || []).forEach(function (s) { if (!(s.id === 'exit' || s.id.indexOf('s2_d_') === 0)) return; var dx = c[0] + s.at[0] / (D.w || 1600) * w, dy = c[1] + Math.min(1, s.at[1] / (D.h || 1125)) * hh; var lk = locked(k, s.id);
        h += '<circle class="dr' + (lk ? ' lk' : '') + (s.id === 'exit' && k === 'dyard' ? ' ex' : '') + '" cx="' + dx.toFixed(3) + '" cy="' + dy.toFixed(3) + '" r="0.055"/>'; }); });
    if (cur && PL[cur] && W.ryo) { var c = cell(cur), DC = INT['c2_nq_' + cur] || {}, yx = c[0] + Math.max(0, Math.min(1, W.ryo.x / (DC.w || 1600))) * (c[2] - c[0]), yy = c[1] + Math.max(0, Math.min(1, W.ryo.y / (DC.h || 1125))) * (c[3] - c[1]); h += '<circle class="you" cx="' + yx.toFixed(3) + '" cy="' + yy.toFixed(3) + '" r="0.075"/>'; }
    var n = KEYS.filter(function (k) { return S[k]; }).length;
    dv('map:open:' + cur + ':' + n);
    return h + '</svg></div><p class="pnote">Subway Freight Depot \u00b7 ' + n + '/' + KEYS.length + ' rooms seen \u00b7 <b class="yo">\u25cf</b> you \u00b7 <b class="lk">\u25cf</b> locked \u00b7 <b class="sf">\u25a0</b> safe room \u00b7 <b class="bs">\u25a0</b> Masa. Leave by the Yard gate.</p>'; }
  function css() { if (document.getElementById('dep356Css')) return; var st = document.createElement('style'); st.id = 'dep356Css';
    st.textContent = '.lmap.dmap line.dl{stroke:#d8b98a;stroke-width:.05;opacity:.55}.lmap.dmap text{font-size:.15px}.lmap.dmap text.q{fill:rgba(255,255,255,.35);font-size:.22px}.pnote b.yo{color:#ffd34d}.pnote b.bs{color:#d2a0ff}'; document.head.appendChild(st); }
  if (typeof c2Map === 'function') { var map0 = c2Map; c2Map = function () { try { if (inDep() && c2PlanOk()) { css(); return depMap(); } } catch (e) { dv('err:map:' + (e && e.message)); } return map0.apply(this, arguments); }; }
  if (typeof c2Frame === 'function') { var fr0 = c2Frame; var lastK = null; c2Frame = function () { var r = fr0.apply(this, arguments); try { var k = room(); if (k !== lastK) { lastK = k; mark(k); } } catch (e) {} return r; }; }
  root.FFF_DEP356 = { v: 1, KEYS: KEYS, PL: PL, LINKS: LINKS, map: depMap, seen: seen, LOCKF: LOCKF, SAFE: SAFE, inDep: inDep, room: room };
  dv('ready');
})(window);
/* GGD-356 (2) one canonical Masa Rider layout on every route (Library density: 28 patrolling Riders, 1-4 a room, real sightlines and chase).
 * They are the generic dgF patrol AI (vision cone, "?" then "!", chase, search, group pull, ambush from cover) run in the depot rooms: the
 * rooms are flagged as landmark-style only while that AI runs. Always Masa's orange Riders (c2_bosoD) on the map and in the battle close-up
 * (GGD-319 plumbing: FFF_LOOK at spawn, FFF_GANG_FORCE at the fight). After the seal the depot is empty of patrols, so the approved Nails'-hold
 * purple Riders (FFF_MDEP depLook 'R') are untouched. The Night Shift posts and the old fighting posts give way to this one layout. */
(function (root) { 'use strict';
  var DP = root.FFF_DEP356; if (!DP) return;
  /* GGD-388 D1 (Erik t2452u, Dec 14, 2026): enemy density scales with walkable floor (Library 2.1 per 1M px; the depot's 10.75M px -> 23).
   * Hand-placed, mixed Rider crews: R = Rider (Masa's orange look), L = Rider Loader, M = Rider Mechanic. Break room = safe, Lift shutter = Masa. */
  var KIND_ID = { R: 'c2_boso', L: 'c2_rider_loader', M: 'c2_rider_mechanic' }; /* CH12-POLISH: orange Rider, Loader and Mechanic, each on his own people-standard sheet */
  /* One closed aisle loop per crew room. Three men share it, phased a third of the way apart, so they stay spaced and a flank is always open.
   * Loops sit on open floor: clear of racks, ice, crates, the jack, bikes, the cage, desks and the south doors. */
  var ROUTES = DP.ROUTES = {
    dyard: [[480, 520], [1000, 520], [1000, 600], [480, 600]],
    dbay: [[500, 560], [900, 560], [900, 700], [500, 700]], /* masa-depot-fixes: south leg raised from y 760 so dp356_dbay_2 (starts on it) stays clear of the south exit and its landing */
    dcold: [[280, 420], [860, 420], [860, 640], [280, 640]],
    dbike: [[400, 560], [680, 560], [680, 800], [400, 800]],
    dloft: [[460, 400], [1100, 400], [1100, 780], [460, 780]]
  };
  var RING_N = 3, RING_K = ['R', 'L', 'M'];
  function polyLen(poly) { var n = 0, i; for (i = 0; i < poly.length; i++) { var a = poly[i], b = poly[(i + 1) % poly.length]; n += Math.hypot(b[0] - a[0], b[1] - a[1]); } return n; }
  function polyAt(poly, dist) { var L = polyLen(poly) || 1; dist = ((dist % L) + L) % L; var acc = 0, i;
    for (i = 0; i < poly.length; i++) { var a = poly[i], b = poly[(i + 1) % poly.length], seg = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (acc + seg >= dist - 0.01 || i === poly.length - 1) { var t = Math.max(0, Math.min(1, (dist - acc) / seg)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, i]; } acc += seg; }
    return [poly[0][0], poly[0][1], 0]; }
  /* c2_bosoD's sheet paints tall next to Ryo; NS.K (0.86) brings the painted figure to his height. Loader and Mechanic fill the standard cell, same box as Ryo (dgPop uses SPH). */
  function depH(fid) { if (fid === 'c2_boso') return SPH * 1.08; return SPH; } /* GG-269 #1: c2_bosoD fills 84.2% of 272px cell (229px vs Ryo 243px); 1.08 matches adult scale */
  DP.depH = depH; DP.polyAt = polyAt; DP.polyLen = polyLen;
  var LAYOUT = DP.LAYOUT = {};
  Object.keys(ROUTES).forEach(function (rk) { var poly = ROUTES[rk], per = polyLen(poly); LAYOUT[rk] = [];
    for (var i = 0; i < RING_N; i++) { var at = polyAt(poly, per * i / RING_N); LAYOUT[rk].push([RING_K[i], Math.round(at[0]), Math.round(at[1])]); } }); /* CH12-POLISH: phased on the loop, not clustered homes */
  /* GGD-384: the crate-stack Rider (R) and Mechanic (M) used to roam the bottom row on both sides of the door landing (800,992), so they jumped Ryo
   * about 1.5 s after he walked in, before he could sneak, ambush or look at anything. R now works behind the gray crate, M the top-right corner of the middle aisle,
   * L the aisle between the left stacks: on a fresh walk-in Ryo reads both crates (~13 s) before anyone engages (~21 s), and no two men share a spot. */
  var N = {}; Object.keys(LAYOUT).forEach(function (k) { N[k] = LAYOUT[k].length; }); /* 23 */
  DP.PATROL_N = N; DP.PATROL_TOTAL = Object.keys(N).reduce(function (a, k) { return a + N[k]; }, 0);
  function dv(k) { try { ev('world:dep356:' + k); } catch (e) {} }
  function E() { var S = c2S(); S.e = S.e || {}; return S.e; }
  function on() { try { return (typeof chN !== 'function' || chN() === 2) && !E().seal_depot && !DP.off; } catch (e) { return false; } }
  function pRoom(k) { k = k == null ? DP.room() : k; return on() && N[k] > 0; }
  DP.patrolOn = pRoom;
  function isMine(f) { return !!(f && f.key && /^(dp356_|dpw2_)/.test(String(f.key))); }
  function depLv() { /* hotfix t4646u: depot patrols use HPC.lv() (5 + seals, max 9) instead of a hardcoded lv 6 that pushed the fight level up through HPC.manLv */ try { var H = root.FFF_HPC; if (H && typeof H.lv === 'function') return H.lv() | 0; } catch (e) {} return 5; } /* t4582u: Wave 2 reinforcements run the same patrol AI, so they stride out of the doorway */
  DP.isMine = isMine;
  /* spots: open floor on the live walk grid, clear of every door, the landing and each other; the same in every save (no randomness) */
  var AVOID = { dbay: [[940, 300]], dant: [[760, 280]], dloft: [[130, 300]] }; /* the freight lift and breaker spots (GGD-356 events) */
  function spots(k, n) { var D = INT['c2_nq_' + k], doors = (D.spots || []).filter(function (s) { return s.id === 'exit' || /^s2_d_|^s2_talk|^s2_depot|^dp_/.test(s.id); }).map(function (s) { return s.at; }).concat(AVOID[k] || []), c = [];
    for (var y = 470; y <= 980; y += 64) for (var x = 220; x <= 1380; x += 64) { if (!okAt(x, y) || !okAt(x, y - 24) || !okAt(x + 20, y) || !okAt(x - 20, y)) continue; var dd = 1e9; doors.forEach(function (a) { dd = Math.min(dd, Math.hypot(a[0] - x, a[1] - y)); }); if (dd < 240) continue; if (Math.hypot(x - 800, y - 960) < 300) continue; c.push([x, y, dd]); }
    var out = []; while (out.length < n && c.length) { var best = null, bs = -1; c.forEach(function (p) { var m = out.length ? Math.min.apply(null, out.map(function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]); })) : Math.min(p[2], 600) + Math.abs(p[0] - 800) * 0.01; if (m > bs) { bs = m; best = p; } }); if (!best || (out.length && bs < 200)) break; out.push(best); c = c.filter(function (p) { return p !== best; }); }
    return out; }
  DP.spots = spots;
  function quiet() { var n = 0; try { var M = root.FFF_MDEP; (M && M.crew ? M.crew() : []).forEach(function (s) { if (!s || s.gone || !s.mdKeys) return; s.gone = 1; s.mdFight = 0; try { if (typeof celLoopOff === 'function') celLoopOff(s); } catch (e) {} if (s.el && s.el.parentNode) s.el.remove(); n++; }); } catch (e) {}
    W.dgF = (W.dgF || []).filter(function (f) { if (isMine(f) || !/^(ns_|hc_|hpc)/.test(String(f.key || ''))) return true; try { if (f.s && f.s.el) f.s.el.remove(); } catch (e) {} n++; return false; });
    try { var D = INT[C2R[DP.room()]]; if (D && D.spots) D.spots = D.spots.filter(function (s) { return !/^md_c_/.test(s.id); }); if (typeof tagsBuild === 'function') tagsBuild(); } catch (e) {}
    return n; }
  function popPatrol() { var k = DP.room(); if (!pRoom(k)) return 0; var S = c2S(), qn = quiet(), poly = ROUTES[k], per = polyLen(poly), lk = root.FFF_LOOK, made = 0, placed = [];
    root.FFF_LOOK = { c2_boso: 'c2_bosoD' }; /* look override hits only c2_boso; Loader and Mechanic keep their own sheets */
    try { for (var i = 0; i < RING_N; i++) { var key = 'dp356_' + k + '_' + i; if (S.f[key]) continue;
      var fid = KIND_ID[RING_K[i]] || 'c2_boso', at = polyAt(poly, per * i / RING_N), seg = at[2];
      var xy = [at[0], at[1]]; try { if (root.FFF_M2FIX) xy = root.FFF_M2FIX.open(at[0], at[1]); } catch (eO) {}
      var s = intSprite(fid + '_map', depH(fid), 'dgfoe'); s.el.dataset.who = fid; s.el.classList.add('foe', 'c2foe', 'dp356'); s.el.dataset.cel = 1; s.x = xy[0]; s.y = xy[1]; place(s, 0);
      var nxt = poly[(seg + 1) % poly.length], fa = Math.atan2(nxt[1] - xy[1], nxt[0] - xy[0]);
      try { if (typeof waddle === 'function') waddle(s, 0, fa); } catch (eW) {}
      W.dgF.push({ key: key, id: fid, s: s, hx: xy[0], hy: xy[1], tx0: xy[0], ty0: xy[1], tr: 2000, c2: 1, grp: 'dp356_' + k, crew: null,
        tx: null, ty: null, wait: 0.35 + i * 0.25, st: 'look', stun: 0, lv: depLv(), fa: fa, lk0: fa, dp356: 1,
        dpLoop: 1, dpRoute: poly, route: poly, ri: seg, dpPhase: seg, dirR: 1, goal: nxt });
      placed.push(key); made++; } } finally { root.FFF_LOOK = lk; }
    W.cool = Math.max(W.cool || 0, 2.5); dv('pop:' + k + ':' + made + ':' + RING_N + ':q' + qn); return made; }
  DP.pop = popPatrol;
  /* Night Shift posts (Nails route) give way: the same layout on every route */
  function nsOff() { var NS = root.FFF_NS; if (!NS || !NS.POSTS || !on()) return; Object.keys(NS.POSTS).forEach(function (r) { if (NS.POSTS[r].length) { DP.nsWas = DP.nsWas || {}; DP.nsWas[r] = NS.POSTS[r].slice(); NS.POSTS[r].length = 0; } }); }
  if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { try { nsOff(); } catch (e) {} var r = pop0.apply(this, arguments); try { if (pRoom()) popPatrol(); } catch (e) { dv('err:pop:' + (e && e.message)); } return r; }; }
  /* the patrol AI runs here: the room counts as a crew room (not a hub) only while dgFrame runs; never in the Break room */
  var flag = null;
  if (typeof dgFrame === 'function') { var dg0 = dgFrame; dgFrame = function () { var I = W.inside, D = I && INT[I.id]; if (D && D.s2dep && !D.c2lm && pRoom(D.c2) && (W.dgF || []).some(isMine)) { flag = D; } try { return dg0.apply(this, arguments); } finally { if (flag) { delete flag.c2lm; flag = null; } } }; }
  if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function () { var r = fr0.apply(this, arguments); if (flag && !flag.c2lm) flag.c2lm = 1; return r; }; }
  if (typeof ambCtxOk === 'function') { var ac0 = ambCtxOk; ambCtxOk = function (fq) { var D = W.inside && INT[W.inside.id]; if (fq && isMine(fq) && D && !D.c2lm) { D.c2lm = 1; try { return ac0.apply(this, arguments); } finally { delete D.c2lm; } } return ac0.apply(this, arguments); }; }
  /* the fight: always orange Riders in the close-up, the depot battle room, and the room flag off while the fight is built */
  if (typeof fight === 'function') { var fg0 = fight; fight = function (grp, boss, ctx) { var c = ctx || {}, _ks = (c.dgks && c.dgks.length ? c.dgks : [c.dgk]), mine = _ks.some(function (k) { return /^(dp356_|dpw2_)/.test(String(k || '')); }), D = W.inside && INT[W.inside.id], had = D && D.c2lm === 1 && D.s2dep;
      if (mine) { try { root.FFF_GANG_FORCE = { c2_boso: 'c2_bosoD' }; } catch (e) {} c.dp356 = 1; dv('fight:' + c.dgk + ':' + (grp || []).length); }
      if (had) delete D.c2lm; try { return fg0.apply(this, arguments); } finally { if (had && flag === D) D.c2lm = 1; } }; }
  /* keys and counts after a win: a cleared patrol stays down (c2S().f), the crate-stack men carry the cold-store key, the bay men the loft key */
  var KEYROOM = { dbay: 'cold' }; DP.KEYROOM = KEYROOM; /* MASA-REBUILD: the first Loading-bay man down carries the cold-store key, the second the loft key */
  DP.downIn = function (k) { var S = c2S(); return Object.keys(S.f).filter(function (q) { return q.indexOf('dp356_' + k + '_') === 0 && S.f[q]; }).length; };
  dv('patrol:ready:' + DP.PATROL_TOTAL);
})(window);
/* GGD-356 (3) Masa-themed Library-style events, on every route until the seal:
 *  key gates  - Cold store (padlock: a Crate-stack Rider carries the key), Dispatch loft (chain: a Loading-bay Rider), Lift anteroom (lift gate: Hiro's spare key);
 *  safe room  - the Break room: no patrols, a Rest spot on the futon (hot barley tea, back to full HP) next to the vending machine;
 *  rescue     - Hiro, the depot mechanic, zip-tied to the Parts cage mesh by its two Riders; clear them, cut him free, he gives the lift key;
 *  power      - the Tunnel spur's breaker cabinet (配電盤): throw it and the Loading bay's No. 2 roll door runs as a freight lift to the Lift anteroom and back.
 * Keys are mirrored into the Night Shift clue state (FFF_NS.giveKey) so the Nails route's own door checks open too. */
(function (root) { 'use strict';
  var DP = root.FFF_DEP356; if (!DP) return;
  function dv(k) { try { ev('world:dep356:' + k); } catch (e) {} }
  function E() { var S = c2S(); S.e = S.e || {}; return S.e; }
  function ST() { var e = E(); if (!e.dp || typeof e.dp !== 'object') e.dp = {}; return e.dp; }
  function on() { try { return (typeof chN !== 'function' || chN() === 2) && !E().seal_depot; } catch (e) { return false; } }
  function sv() { try { save(); } catch (e) {} }
  function snd(n, g) { try { AU.play(n, { gain: g == null ? 0.5 : g }); } catch (e) {} }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy); }
  function talk(lines, done) { W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (e) {} scene(null, lines, function () { W.dlg = false; if (done) try { done(); } catch (e) { dv('err:done:' + (e && e.message)); } }); }
  var KEYN = { cold: 'Cold-Store Key', loft: 'Loft Key', lift: 'Lift Key', shut: 'Shutter Override' };
  function haveKey(k) { if (ST()['key_' + k]) return true; try { var NS = root.FFF_NS; if (NS && NS.haveKey && NS.haveKey(k)) return true; } catch (e) {} return false; }
  function giveKey(k, why) { if (haveKey(k)) return false; ST()['key_' + k] = 1; var shown = false; try { var NS = root.FFF_NS; if (NS && NS.giveKey) shown = NS.giveKey(k, why); } catch (e) {} sv(); if (!shown) { snd('pickup', 0.7); try { toast(KEYN[k] + ' \u00b7 ' + why); } catch (e) {} } dv('key:' + k); return true; }
  DP.haveKey = haveKey; DP.giveKey = giveKey; DP.ST = ST;
  var GATES = {
    s2_d_cold: { room: 'dbay', key: 'cold', line: [['ryo', 'Padlocked. Needs the Cold-Store Key.'], ['aoi', 'Clear the Loading Bay crew to drop it.']] },
    s2_d_loft: { room: 'dbike', key: 'loft', line: [['ryo', 'Chained shut. Needs the Loft Key.'], ['aoi', 'Clear the Cold Store crew to get it.']] },
    s2_d_ant: { room: 'dloft', key: 'lift', line: [['ryo', 'Locked. Needs the Lift Key.'], ['aoi', 'Clear the Bike Bay crew to grab it.']] } };
  DP.GATES = GATES;
  function gateShut(k, a) { var g = GATES[a]; return !!(g && g.room === k && on() && !haveKey(g.key)); }
  DP.LOCKF.push(gateShut);
  /* the spots: built on every pop from the save, so tags and the map follow the state */
  var HIRO = [950, 690];
  var DPVM = window.FFF_DPVM = { soda: 392, food: 470, base: 336 }; /* masa-depot-fixes BF-006: machines stand on open floor under the wall, right of the punch-card rack (x 150..320) */
  function spotsFor(k) { var s = ST(), o = [];
    if (k === 'dclock') {
      o.push({ id: 'dp_rest', r: [700, 572, 910, 686], at: [760, 730], face: 3, lab: 'Sit' });
      o.push({ id: 'dp_vsoda', r: [FFF_DPVM.soda - 35, FFF_DPVM.base - 110, FFF_DPVM.soda + 35, FFF_DPVM.base + 10], at: [FFF_DPVM.soda, FFF_DPVM.base + 66], face: 3, lab: 'Soda machine', vm: 'soda' });
      o.push({ id: 'dp_vfood', r: [FFF_DPVM.food - 35, FFF_DPVM.base - 110, FFF_DPVM.food + 35, FFF_DPVM.base + 10], at: [FFF_DPVM.food, FFF_DPVM.base + 66], face: 3, lab: 'Snack machine', vm: 'food' });
      if (!s.dclockBond) o.push({ id: 'dp_bond', r: [190, 520, 340, 650], at: [265, 680], face: 3, lab: 'Barley tea' });
    }
    if (k === 'dyard' && E().seal_depot) o.push({ id: 'dp_yrest', r: [890, 800, 1090, 890], at: [990, 912], face: 3, lab: 'Rest' }); /* GGD-388 D2: the Yard bench rest, open once the depot is taken */
    if (k === 'dbike' && on() && !s.brkCut) o.push({ id: 'dp_breaker', r: [110, 120, 230, 270], at: [170, 310], face: 3, lab: 'Alarm breaker' });
    return o; }
  /* MASA-ALARM-RAID: cut dp_hiro/dp_power/dp_lift; bright stars on rest spots & Bike Bay Alarm Breaker */
  function dpGlints() { if (typeof glintReg !== 'function' || typeof glintAt !== 'function') return false; glintReg('dp356', function () { var live = on(); var k = DP.room(); if (!DP.inDep(k)) return; var D = INT['c2_nq_' + k]; if (!D) return;
      (D.spots || []).forEach(function (q) { if (!q.r || !/^(dp_rest|dp_yrest|dp_vsoda|dp_vfood|dp_bond|dp_breaker|s2_depot_shop)$/.test(q.id)) return; if (live && q.id === 's2_depot_shop') return; var _gk = q.id === 'dp_breaker' ? 'quest' : q.id === 'dp_bond' ? 'bond' : 'look'; glintAt((q.r[0] + q.r[2]) / 2, q.r[1] + 24, _gk, 'dp:' + q.id); }); }); return true; }
  if (!dpGlints()) setTimeout(dpGlints, 0);
  function hiroNpc() { if (!W.c2n) W.c2n = {}; if (W.c2n.hiro && W.c2n.hiro.el && W.c2n.hiro.el.isConnected) return W.c2n.hiro; if (!IMG.ns_hire_hiro_map) { dv('err:hiro:noart'); return null; }
    var s = c2Npc('ns_hire_hiro', HIRO[0], HIRO[1], Math.PI / 2); s.el.classList.add('dp356npc'); W.c2n.hiro = s; (W.ints = W.ints || []).push(s); return s; }
  function dress() { var k = DP.room(); if (!DP.inDep(k)) return; var D = INT['c2_nq_' + k]; if (!D) return;
    D.spots = (D.spots || []).filter(function (q) { return !/^dp_/.test(q.id); }).concat(spotsFor(k));
    /* MASA-ALARM-RAID: no friendly Hiro NPC in dbike */
    if (k === 'dclock' && !ST().safeTip) { ST().safeTip = 1; sv(); setTimeout(function () { try { helpTip('dpsafe', { t: 'Safe room', h: '<p>The Time clock room is a <b>safe room</b>: no patrols come in here.</p><p><b>Sit</b> on the couch for a quiet breather. The <b>food</b> and <b>soda</b> machines still work.</p>' }); } catch (e) {} }, 700); }
    try { if (typeof tagsBuild === 'function') tagsBuild(); } catch (e) {} }
  DP.dress = dress;
  /* keep the Rider spots clear of Hiro in the Parts cage */
  var sp0 = DP.spots; DP.spots = function (k, n) { var r = sp0(k, n + (k === 'dbike' ? 2 : 0)); if (k === 'dbike') r = r.filter(function (p) { return Math.hypot(p[0] - HIRO[0], p[1] - HIRO[1]) > 260; }).slice(0, n); return r; };
  if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { dress(); } catch (e) { dv('err:dress:' + (e && e.message)); } return r; }; }
  /* the patrol key drops: the first Rider down in the room carries it */
  /* a won patrol fight is recorded here too (dgAfter writes c2S().f, or the refill visit when the depot has been refilled) */
  if (typeof dgAfter === 'function') { var da0 = dgAfter; dgAfter = function (win, st) { try { var c = st && st.ctx; if (win && c && !st.escaped && c.dg === 'c2') { var d = ST(); d.down = d.down || {}; (c.dgks || [c.dgk]).forEach(function (k) { if (/^dp356_/.test(String(k))) { d.down[k] = 1; dv('down:' + k); } }); } } catch (e) {} return da0.apply(this, arguments); }; }
  var dn0 = DP.downIn; DP.downIn = function (k) { var d = ST().down || {}; return Math.max(dn0(k), Object.keys(d).filter(function (q) { return q.indexOf('dp356_' + k + '_') === 0; }).length); };
  function roomAllClear(k) {
    var baseN = (DP.PATROL_N && DP.PATROL_N[k]) || 0;
    if (baseN <= 0 || DP.downIn(k) < baseN) return false;
    var h = (root.FFF_NS && FFF_NS.heat) ? (FFF_NS.heat() | 0) : 0;
    var w2n = h >= 1 ? 1 : 0; /* CH12-POLISH: one reinforcement on the loop, not a stack that blocks the aisle */
    if (!w2n) return true;
    var S = c2S(), f = (S && S.f) || {};
    for (var i = 0; i < w2n; i++) if (!f['dpw2_' + k + '_' + i]) return false;
    return true;
  }
  DP.roomAllClear = roomAllClear;
  var KEY_LINES = {
    cold: [['ryo', 'Got it \u2014 Cold Key right off the foreman\u2019s belt.'], ['aoi', 'That unlocks the Cold Store on the north wall. Let\u2019s move.']],
    loft: [['ryo', 'Snagged the Loft Key. Thing\u2019s freezing cold.'], ['aoi', 'That breaks the chain into the Dispatch Office from the Bike Bay.']],
    lift: [['ryo', 'Lift Key\u2019s ours. Dropped right by the racks.'], ['aoi', 'Good \u2014 that opens the door from the Dispatch Office to the Lift Anteroom.']],
    shut: [['ryo', 'Found the Shutter Override on the dispatch desk.'], ['aoi', 'That\u2019s the last one. Take it to the Lift Anteroom and pull the shutter chain \u2014 Masa\u2019s right behind it.']]
  };
  DP.KEY_LINES = KEY_LINES;
  function awardKey(k, why) { if (!giveKey(k, why)) return; if (KEY_LINES[k]) talk(KEY_LINES[k]); }
  function drops() { if (!on() || busy()) return;
    if (roomAllClear('dbay')  && !haveKey('cold')) { awardKey('cold', 'Loading Bay cleared'); return; }
    if (roomAllClear('dcold') && !haveKey('loft')) { awardKey('loft', 'Cold Store cleared'); return; }
    if (roomAllClear('dbike') && !haveKey('lift')) { awardKey('lift', 'Bike Bay cleared'); return; }
    if (roomAllClear('dloft') && !haveKey('shut')) { awardKey('shut', 'Dispatch Office cleared'); return; } }
  if (typeof c2Frame === 'function') { var fr0 = c2Frame, t0 = 0; c2Frame = function () { var r = fr0.apply(this, arguments); var n = Date.now(); if (n - t0 > 400) { t0 = n; try { if (DP.inDep()) drops(); } catch (e) {} } return r; }; }
  function moveRoom(to, at, tag) { if (W.fading) return; W.dlg = true; W.path = []; dv('lift:' + tag);
    var go = function () { try { c2Go(to, at); } catch (e) { dv('err:lift:' + (e && e.message)); } };
    if (typeof intFade === 'function') intFade(function () { W.dlg = false; go(); snd('door', 0.5); }, function () { dv('lift:in:' + to); }); else { W.dlg = false; go(); } }
  function act(k, a) {
    if (gateShut(k, a)) { if (busy()) return true; snd('clash', 0.3); dv('gate:locked:' + a); talk(GATES[a].line); return true; }
    if (a === 'dp_yrest') { dv('yrest'); var fullY = SAVE.hp >= MAXHP; talk(fullY ? [['aoi', 'You\u2019re fine. Sit a second anyway.'], ['', 'Ryo sits on the bench by the burn barrel. The heat comes off it in waves.']] : [['', 'Ryo drops onto the bench by the burn barrel. Aoi hands him a can of warm coffee from the truck cab.'], ['aoi', 'Drink. Then we go.']], function () { if (fullY) return; var L1 = C2_HEAL_LBL; C2_HEAL_LBL = 'Warm coffee\u2026'; try { c2Heal(0); } finally { C2_HEAL_LBL = L1; } dv('yrest:heal'); }); return true; }
    if (a === 'dp_rest') { dv('rest'); if (W.sit && W.sit.phase) return true; if (typeof couchRestPrompt === 'function') { couchRestPrompt(false); return true; } talk([['', 'Ryo and Aoi sit on the gray couch for a minute. Nobody comes in. The kettle ticks quietly.'], ['aoi', 'Catch your breath. Then we finish this.']]); return true; }
    if (a === 'dp_vsoda') { dv('vsoda'); var c = (typeof SODA !== 'undefined' && SODA.cost) || 10, it = SAVE.items | 0;
      dialog('<b>Depot Soda Machine</b><p>Cold ramune cans. Refills your battle sodas.</p>', [['Close', null], [it < c ? 'Buy 1 \u00b7 need \u00a5' + c : 'Buy 1 \u00b7 \u00a5' + c, function () { if (typeof buyTrainSoda === 'function') buyTrainSoda(1); }, 'hot buy', it < c]]); return true; }
    if (a === 'dp_vfood') { dv('vfood'); var fc = 12, it2 = SAVE.items | 0;
      dialog('<b>Depot Snack Machine</b><p>Warm onigiri &amp; melonpan. Restores 35% HP right now.</p>', [['Close', null], [it2 < fc ? 'Buy Snack \u00b7 need \u00a5' + fc : 'Buy Snack \u00b7 \u00a5' + fc, function () { if (SAVE.items < fc) return; SAVE.items -= fc; SAVE.hp = Math.min(MAXHP, (SAVE.hp | 0) + Math.ceil(MAXHP * 0.35)); save(); hud(); snd('pickup', 0.6); try { toast('Ate a warm snack · HP restored!'); } catch (e) {} }, 'hot buy', it2 < fc]]); return true; }
    if (a === 'md_i_dant_hooks' && DP.room() === 'dant' && on()) {
      var nsC = (root.FFF_NS && FFF_NS.CL) ? FFF_NS.CL() : null;
      if (ST().shutOpen || (nsC && nsC.rag)) { talk([['aoi', 'Shutter\u2019s already unbarred. Masa\u2019s right behind that door.']]); return true; }
      if (!haveKey('shut')) { snd('clash', 0.35); talk([['ryo', 'Chain release is locked down.'], ['aoi', 'We need the Shutter Override — clear the Dispatch Office crew for it.']]); return true; }
      talk([['', 'Ryo slots the Shutter Override and hauls down the heavy Shutter Release chain. Steel bolts slam back across the Lift Shutter.'], ['aoi', 'Shutter\u2019s unbarred. Masa\u2019s right behind that door.']], function () {
        ST().shutOpen = 1; if (nsC) nsC.rag = 1; sv(); snd('gear_off', 0.75); try { toast('Lift Shutter unbarred — face Masa!'); } catch (e) {} try { if (root.FFF_S2P5 && FFF_S2P5.depotHud) FFF_S2P5.depotHud(); } catch (e2) {}
      }); return true;
    }
    if (a === 'dp_bond') { if (ST().dclockBond) { talk([['aoi', 'Tea\u2019s cold now. Let\u2019s finish this.']]); return true; }
      dv('bond:dclock'); talk([['', 'Outside the steel door, the depot alarm hums low through the concrete. Inside, the kettle ticks quietly.'], ['aoi', 'Here. Hot barley tea. Take thirty seconds before we go back out into that noise.'], ['ryo', 'Good call. When the alarm\u2019s screaming, it\u2019s easy to swing wild.'], ['aoi', 'Then stay sharp with me. We clear the floor together.']], function () { ST().dclockBond = 1; sv(); try { var g = STORY && STORY.bondGain ? STORY.bondGain(SAVE, 1, 'banter') : null; if (g && typeof bxpPop === 'function') bxpPop(1, g.up); } catch (eG) {} try { toast('Bond Moment · Ryo & Aoi (+1 Bond XP)'); } catch (eT) {} dress(); }); return true; }
    if (a === 'dp_hiro') { var left = (W.dgF || []).filter(function (f) { return DP.isMine(f) && f.key.indexOf('dp356_dbike_') === 0 && !c2S().f[f.key]; }).length;
      if (left) { dv('hiro:wait:' + left); talk([['ns_hire_hiro', 'Behind you! Those two put me in here. Deal with them first!']]); return true; }
      dv('hiro:free'); talk([['', 'The mechanic\u2019s wrists are zip-tied to the cage mesh. Ryo saws the ties through on a cut edge of the wire. The man shakes his hands out.'], ['ns_hire_hiro', 'Hiro. I fix the forklifts, the lift, all of it. Masa\u2019s boys tied me up here when I wouldn\u2019t keep my mouth shut.'],
        ['ns_hire_hiro', 'Here. The spare lift key. And the breaker in the Dispatch office, throw it and the No. 2 bay door runs as a freight lift again.'], ['aoi', 'Get out through the yard. Don\u2019t stop.'], ['ns_hire_hiro', 'Wasn\u2019t planning to.']],
        function () { ST().rescued = 1; giveKey('lift', 'from Hiro'); sv(); var s = W.c2n && W.c2n.hiro; if (s && s.el) { try { s.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }); } catch (e) {} setTimeout(function () { try { s.el.remove(); } catch (e) {} W.c2n.hiro = null; }, 650); } dress(); }); return true; }
    if (a === 'dp_breaker') { if (ST().brkCut) { talk([['', 'The alarm relay is already killed.']]); return true; }
      dv('breaker:kill'); snd('gear_off', 0.7); var h0 = (root.FFF_NS && FFF_NS.heat) ? FFF_NS.heat() : 0;
      talk([['', 'Ryo yanks the main alarm relay in the Bike bay. A breaker pops with a shower of sparks.'], ['aoi', h0 > 0 ? 'That knocked their alarm down a notch. Keep moving.' : 'Relay\u2019s dead. That\u2019ll buy us breathing room.']], function () { ST().brkCut = 1; sv(); if (root.FFF_NS && FFF_NS.setHeat && h0 > 0) FFF_NS.setHeat(Math.max(0, h0 - 1), 'breaker'); try { toast(h0 > 0 ? 'ALARM RELAY KILLED \u00b7 -1 HEAT' : 'ALARM RELAY KILLED'); } catch (e) {} dress(); }); return true; }
    return false; }
  if (typeof c2Act === 'function') { var act0 = c2Act; c2Act = function (a) { try { var k = DP.room(); if (DP.inDep(k) && act(k, a)) return; } catch (e) { dv('err:act:' + (e && e.message)); } return act0.apply(this, arguments); }; }
  DP.act = act;
  /* GG-270: standardize object-interaction sound across all 4 Chapter 2 boss HQs (Masa, Nails, Jin, Goda) to AUDIO.interactSfx; Ch1 untouched */
  (function () {
    var HQ_ROOMS = { dyard: 1, dclock: 1, dbay: 1, dcold: 1, dbike: 1, dloft: 1, dant: 1, dshut: 1, arcade: 1, game: 1, gc: 1, gcback: 1, gccard: 1, gccam: 1, ckback: 1, ckoff: 1, cacage: 1, cacam: 1, sento: 1, sentoU: 1, sentoK: 1 };
    var NON_OBJ = /^(exit|lk_.*|s2_d_.*|s2_talk_.*|jr_gate_.*|jb_door_.*|j6_gc_staff|.*_door|.*_exit|nq_bandai|gb_hirata|dp_hiro|s2_depot_shop)$/; /* GG-270: doors, exits and NPC talks are not object inspections (prefix alternatives must match the rest of the id) */
    function isCh2HqObj(a) {
      if (!a || NON_OBJ.test(String(a))) return false;
      if (typeof chN === 'function' && chN() !== 2) return false;
      var rm = typeof c2Room === 'function' ? c2Room() : '';
      return !!HQ_ROOMS[rm];
    }
    root.FFF_C2HQ_SFX = { HQ_ROOMS: HQ_ROOMS, isCh2HqObj: isCh2HqObj };
    if (typeof c2ActC === 'function') {
      var _acSfx = c2ActC;
      c2ActC = function (k, a) {
        if (isCh2HqObj(a)) { try { if (root.AUDIO && root.AUDIO.interactSfx) root.AUDIO.interactSfx({ gain: 0.8 }); } catch (e) {} }
        return _acSfx.apply(this, arguments);
      };
    }
  })();
  dv('events:ready');
})(window);
/* KURO2_BEGIN (GGD-309): Genji's Chapter 2 redraw on the Ch2 rig goes in under its own keys (kurogane2_*), so Chapter 1's gym keeps its art: on every Chapter 2 room pop IMG.kurogane_fig / idle / map / walk point at the kurogane2 sheets, and back to the Chapter 1 art otherwise. */
(function () { var SH = ['fig', 'idle', 'map', 'walk', 'spar'], OLD = {}; /* CH2-PLAYTEST-FIX #8: + 'spar' - the Ch2 sparring / move-upgrade strip is the current Genji (kurogane2_spar, same 8x1 layout); Ch1 keeps its own */
  function sync() { var c2 = typeof chN === 'function' && chN() === 2; SH.forEach(function (x) { var k = 'kurogane_' + x; if (!(k in OLD)) OLD[k] = IMG[k]; IMG[k] = c2 ? 'world/kurogane2_' + x + '.webp?v=redraw1' : OLD[k]; }); }
  if (typeof c2Pop === 'function') { var p0 = c2Pop; c2Pop = function () { try { sync(); } catch (e) {} return p0.apply(this, arguments); }; }
  root.FFF_KURO2 = { sync: sync };
})();
/* KURO2_END */
/* DHELD_BEGIN (GGD-388 D1, Erik t2487u/t2493u): Masa's depot after the boss follows who holds it. Holder = the boss whose crew took the seal on this run
 * (run_fac arc->Nails, neo->Jin, bat->Goda, dep->Masa). While a crew holds it: only the entrance opens (the Yard and the time-clock room), Endo turns to the
 * holder's controlled look at the end of the takeover (the holder's sparkle stream pours in, then FFF_TERR.look), the Depot Counter is the one service, every
 * deeper door is "crew only" with a sign in the holder's colour, the fight damage stays, and no extra crew is posted. The happy version (plain Endo, rooms open,
 * no damage) comes only after Kagero (SAVE.mb.c2_boss). */
(function () {
  try {
  var root = window;
  if (typeof c2S !== 'function' || typeof c2Pop !== 'function' || typeof c2ActC !== 'function') { try { ev('world:dheld:skip'); } catch (e0) {} return; }
  var HOLD = { arc: 'nails', neo: 'jin', bat: 'goda', dep: 'masa' }, NAME = { nails: 'Nails', jin: 'Jin', goda: 'G\u014dda', masa: 'Masa' };
  var COL = { nails: '#c8283a', masa: '#1f7a72', goda: '#e8a828', jin: '#4070dc' }, RGB = { nails: '214,36,58', masa: '31,122,114', goda: '232,168,40', jin: '64,112,220' };
  var DEP = { dyard: 1, dclock: 1, dbay: 1, dcold: 1, dbike: 1, dloft: 1, dant: 1, dshut: 1 }, OPEN = { dyard: 1, dclock: 1 }; /* MASA-REBUILD */
  function tk(lines, done) { W.dlg = true; scene(null, lines, function () { W.dlg = false; if (done) done(); }); } /* the same full dialog the module-local talk() gives; talk itself is not visible out here */
  function E() { try { return c2S().e || {}; } catch (e) { return {}; } }
  function room() { try { return c2Room(); } catch (e) { return ''; } }
  function evn(t) { try { ev('world:dheld:' + t); } catch (e) {} }
  function sealed() { return !!E().seal_depot; }
  function happy() { try { return !!(SAVE.mb && SAVE.mb.c2_boss); } catch (e) { return false; } }
  function holder() { if (!sealed() || happy()) return null; return HOLD[E().run_fac] || null; }
  function deep(k) { return !!holder() && !!DEP[k] && !OPEN[k]; }
  var DH = root.FFF_DHELD = { v: 1, holder: holder, deep: deep, happy: happy, OPEN: OPEN };
  function map() { return document.getElementById('wimap') || document.getElementById('world'); }
  var PROPS = [];
  function clear() { PROPS.forEach(function (c) { if (c && c.parentNode) c.remove(); }); PROPS = []; }
  function decal(id, x, y, w, h, z, fn) { var m = map(); if (!m) return null; var c = document.createElement('canvas'); c.width = w; c.height = h; c.id = id; c.className = 'dheld';
    c.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;z-index:' + z + ';pointer-events:none'; var g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; fn(g, w, h); m.appendChild(c); PROPS.push(c); return c; }
  function poly(g, pts, fill, line) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 2; g.stroke(); } }
  /* fight damage, painted flat on the floor (walkable, nothing to stand inside): skid marks, a smashed crate, scattered time cards, a cracked clock face */
  function pSkid(g, w, h) { g.strokeStyle = 'rgba(20,18,16,.55)'; g.lineWidth = 9; for (var i = 0; i < 2; i++) { g.beginPath(); g.moveTo(10, 30 + i * 26); g.bezierCurveTo(w * 0.35, 6 + i * 26, w * 0.6, 60 + i * 26, w - 10, 26 + i * 26); g.stroke(); } }
  function pCrate(g, w, h) { var c = ['#9a7146', '#b8875a', '#7d5a36'];
    poly(g, [8, h - 20, 70, h - 34, 82, h - 22, 20, h - 8], c[0], '#4a3420'); poly(g, [60, h - 46, 140, h - 30, 132, h - 18, 54, h - 34], c[1], '#4a3420'); poly(g, [100, h - 14, 170, h - 26, 176, h - 16, 106, h - 4], c[2], '#4a3420');
    g.strokeStyle = '#4a3420'; g.lineWidth = 2; for (var i = 0; i < 5; i++) { var x = 30 + i * 26; g.beginPath(); g.moveTo(x, h - 50 + (i % 2) * 8); g.lineTo(x + 10, h - 40 + (i % 2) * 8); g.stroke(); }
    g.fillStyle = '#c9ccd0'; for (var j = 0; j < 4; j++) { g.beginPath(); g.arc(24 + j * 40, h - 12 - (j % 2) * 18, 2, 0, 6.3); g.fill(); } }
  function pCards(g, w, h) { for (var i = 0; i < 9; i++) { g.save(); g.translate(16 + (i * 37) % (w - 30), 14 + ((i * 53) % (h - 28))); g.rotate((i * 0.7) % 3); g.fillStyle = '#efe6cf'; g.fillRect(-11, -7, 22, 14); g.strokeStyle = '#8b8170'; g.lineWidth = 1; g.strokeRect(-11, -7, 22, 14); g.fillStyle = '#c8283a'; g.fillRect(-9, -5, 6, 3); g.restore(); } }
  function pSign(o) { return function (g, w, h) { g.fillStyle = '#efe6cf'; g.fillRect(2, 2, w - 4, h - 4); g.strokeStyle = COL[o]; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = COL[o]; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText('CREW ONLY', w / 2, 24); g.font = 'bold 12px sans-serif'; g.fillStyle = '#2a1a10'; g.fillText('\u95a2\u4fc2\u8005\u4ee5\u5916\u7acb\u5165\u7981\u6b62', w / 2, 42);
    g.fillStyle = '#888'; g.beginPath(); g.arc(10, 10, 2, 0, 6.3); g.arc(w - 10, 10, 2, 0, 6.3); g.fill(); }; }
  /* GGD-462: post-clear dclock scattered floor card stack (dhCards) — one-time non-battle lore + yen pickup, lighter lore sparkle aligned directly on hotspot */
  var DH_CARDS_SPOT = { id: 'dh_cards', r: [510, 510, 630, 580], at: [570, 545], face: 3, lab: 'Check cards' };
  var DH_CARDS2_SPOT = { id: 'dh_cards2', r: [190, 680, 370, 750], at: [280, 715], face: 3, lab: 'Check corner cards' };
  function cards2Taken() { return !!E().dh_cards2_taken; }
  function cards2Avail() { return room() === 'dclock' && sealed() && !happy() && !cards2Taken(); }
  function cardsTaken() { return !!E().dh_cards_taken; }
  function cardsAvail() { return room() === 'dclock' && sealed() && !happy() && !cardsTaken(); }
  function ensureCardSpot() {
    try {
      var D = typeof INT !== 'undefined' && INT.c2_nq_dclock;
      if (D && Array.isArray(D.spots) && !D.spots.some(function (s) { return s && s.id === 'dh_cards'; })) D.spots.push(DH_CARDS_SPOT);
      if (D && Array.isArray(D.spots) && !D.spots.some(function (s) { return s && s.id === 'dh_cards2'; })) D.spots.push(DH_CARDS2_SPOT);
    } catch (eSp) {}
  }
  ensureCardSpot();
  if (typeof tagDefs === 'function' && !DH._tagW) {
    DH._tagW = 1;
    var tdDH = tagDefs;
    tagDefs = function () {
      var out = tdDH.apply(this, arguments);
      if (out && Array.isArray(out)) out = out.filter(function (t) {
        if (t && t.key && t.key.indexOf(':dh_cards2') >= 0) return cards2Avail();
        if (t && t.key && t.key.indexOf(':dh_cards') >= 0) return cardsAvail();
        return true;
      });
      return out;
    };
  }
  var _dhGl = 0;
  function cardGlintReg() {
    if (_dhGl || typeof glintReg !== 'function' || typeof glintAt !== 'function') return false;
    _dhGl = 1;
    glintReg('dheld_cards', function () {
      if (cardsAvail()) { var r = DH_CARDS_SPOT.r; glintAt((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 'look', 'dh:cards'); }
      if (cards2Avail()) { var r2 = DH_CARDS2_SPOT.r; glintAt((r2[0] + r2[2]) / 2, (r2[1] + r2[3]) / 2, 'look', 'dh:cards2'); }
    });
    return true;
  }
  if (!cardGlintReg()) setTimeout(cardGlintReg, 0);
  function collectCards() {
    if (!cardsAvail()) return true;
    var S0 = c2S(); S0.e = S0.e || {}; S0.e.dh_cards_taken = 1;
    SAVE.items = (SAVE.items | 0) + 200;
    try { if (typeof bumpItems === 'function') bumpItems(); } catch (eB) {}
    try { if (typeof AU !== 'undefined' && AU && AU.play) AU.play('select', { gain: 0.55 }); } catch (eA) {}
    try { if (typeof glintSync === 'function') glintSync(); } catch (eG) {}
    try { save(); } catch (eS) {}
    evn('cards:pickup:200');
    tk([
      ['ryo', 'Scattered time cards and a folded shift slip underneath. Looks like someone dropped two hundred yen in the rush.'],
      ['aoi', 'Masa’s drivers clocked out fast. Pocket the yen — the time cards stay on the floor.']
    ], function () {
      try { if (typeof toast === 'function') toast('Found ¥200 in the scattered time cards'); } catch (eT2) {}
    });
    return true;
  }
  function collectCards2() {
    if (!cards2Avail()) return true;
    var S0 = c2S(); S0.e = S0.e || {}; S0.e.dh_cards2_taken = 1;
    var card = (root.FFF_SS && FFF_SS.giveCard) ? FFF_SS.giveCard('ss_20', true) : null; /* gg259 commit 2: dh_cards2 pinned to #20 Lady Tsukiko */
    try { if (typeof AU !== 'undefined' && AU && AU.play) AU.play('select', { gain: 0.55 }); } catch (eA) {}
    try { if (typeof glintSync === 'function') glintSync(); } catch (eG) {}
    try { save(); } catch (eS) {}
    evn('cards2:pickup:' + (card ? card.id : 'none'));
    var cname = card ? (card.num + ' — ' + card.n) : 'Shōnen Showdown Collector Card';
    tk([
      ['ryo', 'A foil Shōnen Showdown Collector Card slipped under the corner time-card stack: ' + cname + '.'],
      ['aoi', 'Non-battle binder series — Volume I. Nice find.']
    ], function () {
      try { if (typeof toast === 'function') toast('Got Collector Card: ' + cname); } catch (eT2) {}
    });
    return true;
  }
  DH.cardsSpot = DH_CARDS_SPOT; DH.cardsAvail = cardsAvail; DH.cardsTaken = cardsTaken; DH.collectCards = collectCards;
  DH.cards2Spot = DH_CARDS2_SPOT; DH.cards2Avail = cards2Avail; DH.cards2Taken = cards2Taken; DH.collectCards2 = collectCards2;
  function paint() { clear(); ensureCardSpot(); cardGlintReg(); var k = room(); if (!DEP[k] || !sealed() || happy()) return; var o = holder();
    if (k === 'dyard') { decal('dhSkid', 860, 500, 360, 100, 40, pSkid); decal('dhCrate', 360, 860, 190, 90, 41, pCrate); if (o) decal('dhSign', 1120, 150, 130, 54, 120, pSign(o)); }
    if (k === 'dclock') { decal('dhCards', 470, 500, 200, 90, 1, pCards); decal('dhCards2', 190, 690, 180, 60, 1, pCards); /* PR #58 review (Ernest): floor time cards sit under the #wisp sprite layer (z-index 2), so Ryo & Aoi always walk over them */ try { if (typeof glintSync === 'function') glintSync(); } catch (eG2) {} }
    evn('paint:' + k + ':' + (o || 'none')); }
  /* Endo's turn: the first time Ryo sees the held counter, the holder's sparkles pour in from the yard door and settle into him; after that he simply has the look */
  function endo() { var k = room(), o = holder(), s = W.c2n && W.c2n.s2depclk; if (k !== 'dclock' || !s || !s.el) return; var L = root.FFF_TERR && root.FFF_TERR.look; if (!L) return;
    if (!o) { if (s.terrO) { try { L(s, null, 'N'); } catch (e) {} } return; }
    if (s.terrO === o) return; var e = E(); e.dheld_t = e.dheld_t || {};
    if (e.dheld_t[o]) { try { L(s, o, 'N'); } catch (e1) {} evn('endo:look:' + o); return; }
    e.dheld_t[o] = 1; try { save(); } catch (e2) {} evn('endo:turn:' + o); s.terrO = o;
    try { if (root.FFF_G352 && root.FFF_G352.thread) root.FFF_G352.thread([800, 1060], s, RGB[o]); } catch (e3) {}
    try { s.el.animate([{ filter: 'none', transform: s.el.style.transform }, { filter: 'brightness(1.6) drop-shadow(0 0 14px ' + COL[o] + ')', transform: s.el.style.transform }, { filter: 'none', transform: s.el.style.transform }], { duration: 1400, easing: 'ease-in-out' }); } catch (e4) {}
    setTimeout(function () { try { if (s.el && s.el.parentNode) { s.terrO = null; L(s, o, 'N'); evn('endo:look:' + o); } } catch (e5) {} }, 1500); }
  var popH = c2Pop; c2Pop = function () { var r = popH.apply(this, arguments); try { paint(); endo(); } catch (e) { evn('err:pop:' + (e && e.message)); } return r; };
  function crewOnly(o, A) { var on = A === 'ns_board' ? 'pinned over the dispatch board' : (A === 'ns_break_heal' ? 'stuck on the kettle' : 'taped across the door'); try { tk([['', '<p class="dim">A sign in ' + NAME[o] + '\u2019s colours is ' + on + ': CREW ONLY.</p>'], ['aoi', '{quiet}Their place now. The counter\u2019s still open.{/quiet}']]); } catch (e) {} evn('crew_only:' + o); return true; }
  var actH = c2ActC; c2ActC = function (k, a) { try { var A = String(a || ''), o = holder();
      if (A === 'dh_cards') return collectCards();
      if (A === 'dh_cards2') return collectCards2();
      if (o && OPEN[room()] && /^s2_d_/.test(A) && A !== 's2_d_clock') return crewOnly(o, A);
      if (o && /^ns_(hatch|tunnel|board|break_heal)$/.test(A)) { if (/^ns_(hatch|tunnel)$/.test(A) && root.FFF_NS && FFF_NS.revisitLocked && FFF_NS.revisitLocked() && FFF_NS.sayCrewOnly) { FFF_NS.sayCrewOnly(A); return true; } /* GG-276: Nails' route 2-room revisit hatch -> locked chain line + lock rattle + Aoi line */ return crewOnly(o, A); } /* Erik/parent 1:46 AM: the older Nails extras (dispatch board errands, break-room heal, tunnel hatch) are crew-only while a crew holds the depot; all open after Kagero */
    } catch (e) { evn('err:act:' + (e && e.message)); } return actH.apply(this, arguments); };
  evn('on');
  } catch (eT) { try { ev('world:dheld:err:' + (eT && eT.message)); } catch (e9) {} }
})();
/* DHELD_END */
/* GHELD_BEGIN (GGD-388 C, Erik t2487u/t2493u): the bathhouse after the boss follows who holds it, modelled on DHELD. Holder = the boss whose crew took the seal on this run
 * (run_fac arc->Nails, neo->Jin, bat->Goda, dep->Masa). While a crew holds it: the street front wears the holder's colours and signs with one door guard and the fight
 * damage kept; inside only the entrance hall opens, Old Sato (the existing front worker) turns to the holder's controlled look at the end of the takeover and the Counter
 * is the one service; the staff door is "crew only"; the regulars are uneasy; no extra crew is posted. The happy version (plain Sato, rooms open) comes only after Kagero. */
(function () {
  try {
  var root = window;
  if (typeof c2S !== 'function' || typeof c2Pop !== 'function' || typeof c2ActC !== 'function') { try { ev('world:gheld:skip'); } catch (e0) {} return; }
  var HOLD = { arc: 'nails', neo: 'jin', bat: 'goda', dep: 'masa' }, NAME = { nails: 'Nails', jin: 'Jin', goda: 'G\u014dda', masa: 'Masa' };
  var COL = { nails: '#c8283a', masa: '#1f7a72', goda: '#e8a828', jin: '#4070dc' }, RGB = { nails: '214,36,58', masa: '31,122,114', goda: '232,168,40', jin: '64,112,220' };
  var GUARD = { nails: 'c2_punk', jin: 'c2_suit', masa: 'c2_boso', goda: 'c2_hustler' }, SIGNTX = { nails: 'NAILS', jin: 'JIN', masa: 'MASA', goda: 'G\u014cDA' };
  var DOOR = [330, 884];
  function tk(lines, done) { W.dlg = true; scene(null, lines, function () { W.dlg = false; if (done) done(); }); } /* the same full dialog the module-local talk() gives; talk itself is not visible out here */
  function E() { try { return c2S().e || {}; } catch (e) { return {}; } }
  function room() { try { return c2Room(); } catch (e) { return ''; } }
  function evn(t) { try { ev('world:gheld:' + t); } catch (e) {} }
  function sealed() { return !!E().seal_sento; }
  function happy() { try { return !!(SAVE.mb && SAVE.mb.c2_boss); } catch (e) { return false; } }
  function holder() { if (!sealed() || happy()) return null; return HOLD[E().run_fac] || null; }
  function deep(k) { return !!holder() && (k === 'sentoU' || k === 'sentoK'); }
  var LINES = {
    nails: ['Nails\u2019 boys fixed the boiler. The toll\u2019s on the tray now. Mind the wet floor.', 'Nails\u2019 crew holds the door. Soak\u2019s twenty percent off, though.'],
    jin: ['Jin\u2019s suits count the towels now. Every soak gets a slip.', 'Jin\u2019s crew holds the door. They smile a lot. I count the slips.'],
    masa: ['Masa\u2019s crew checks the boiler gauge twice a night. Fair, I suppose.', 'Masa\u2019s crew holds the door. They stack the buckets straight.'],
    goda: ['G\u014dda\u2019s boys hold the door. The water\u2019s hot, that\u2019s all I care about.', 'The Hustlers hold the door. Same tub, same toll.'] };
  var DH = root.FFF_GHELD = { v: 1, holder: holder, deep: deep, happy: happy,
    line: function () { var o = holder(); return o ? LINES[o][0] : null; } };
  function map() { return (W.ryo && W.ryo.el && W.ryo.el.parentNode) || document.getElementById('wimap') || document.getElementById('world'); }
  var PROPS = [];
  function clear() { PROPS.forEach(function (c) { if (c && c.parentNode) c.remove(); }); PROPS = []; [].slice.call(document.querySelectorAll('.gheld')).forEach(function (e) { e.remove(); }); }
  function decal(id, x, y, w, h, z, fn) { var m = map(); if (!m) return null; var c = document.createElement('canvas'); c.width = w; c.height = h; c.id = id; c.className = 'gheld';
    c.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;z-index:' + z + ';pointer-events:none'; var g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; fn(g, w, h); m.appendChild(c); PROPS.push(c); return c; }
  function poly(g, pts, fill, line) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 2; g.stroke(); } }
  function pGlow(o) { return function (g, w, h) { var r = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(' + RGB[o] + ',.42)'); r.addColorStop(1, 'rgba(' + RGB[o] + ',0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }; }
  function pBanner(o) { return function (g, w, h) { g.fillStyle = '#3a2a1c'; g.fillRect(0, 0, w, 6); poly(g, [8, 6, w - 8, 6, w - 8, h - 14, w / 2, h - 4, 8, h - 14], COL[o], '#1b1410'); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(SIGNTX[o], w / 2, h / 2 - 6);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(14, h / 2 + 12, w - 28, 3); }; }
  function pSign(o, st) { return function (g, w, h) { g.fillStyle = '#efe6cf'; g.fillRect(2, 2, w - 4, h - 4); g.strokeStyle = COL[o]; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = COL[o]; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText(st ? 'HELD BY' : 'CREW ONLY', w / 2, 24); g.font = 'bold 12px sans-serif'; g.fillStyle = '#2a1a10'; g.fillText(st ? SIGNTX[o] + ' CREW' : '\u95a2\u4fc2\u8005\u4ee5\u5916\u7acb\u5165\u7981\u6b62', w / 2, 42);
    g.fillStyle = '#888'; g.beginPath(); g.arc(10, 10, 2, 0, 6.3); g.arc(w - 10, 10, 2, 0, 6.3); g.fill(); }; }
  /* the fight damage, flat on the floor (walkable): skid marks, spilled buckets, a smashed crate, scattered towels */
  function pSkid(g, w, h) { g.strokeStyle = 'rgba(20,18,16,.5)'; g.lineWidth = 9; for (var i = 0; i < 2; i++) { g.beginPath(); g.moveTo(10, 30 + i * 26); g.bezierCurveTo(w * 0.35, 6 + i * 26, w * 0.6, 60 + i * 26, w - 10, 26 + i * 26); g.stroke(); } }
  function pBucket(g, w, h) { g.fillStyle = 'rgba(120,170,200,.35)'; g.beginPath(); g.ellipse(70, h - 30, 56, 18, 0, 0, 7); g.fill(); poly(g, [20, h - 50, 48, h - 56, 54, h - 34, 26, h - 28], '#8a8f96', '#2a2b31'); g.fillStyle = '#c8ccd2'; g.beginPath(); g.ellipse(36, h - 44, 12, 4, 0.2, 0, 7); g.fill();
    for (var i = 0; i < 3; i++) { g.save(); g.translate(110 + i * 34, h - 30 - (i % 2) * 14); g.rotate(0.4 + i); g.fillStyle = i % 2 ? '#d8d2c2' : '#f1ecde'; g.fillRect(-14, -7, 28, 14); g.strokeStyle = '#8b8170'; g.lineWidth = 1; g.strokeRect(-14, -7, 28, 14); g.fillStyle = '#3a6fa0'; g.fillRect(-14, -2, 28, 3); g.restore(); } }
  function paint() { clear(); var k = room(), o = holder(); if (!o) return;
    if (k === 'town') {
      decal('ghGlow', DOOR[0] - 190, DOOR[1] - 190, 380, 260, 5, pGlow(o));
      decal('ghBanner', DOOR[0] - 168, 830, 100, 100, 60, pBanner(o));
      decal('ghSign', DOOR[0] - 235, 900, 130, 54, 60, pSign(o, 1));
      decal('ghSkid', DOOR[0] - 150, 900, 300, 90, 6, pSkid);
      decal('ghBuck', DOOR[0] + 100, 890, 190, 80, 6, pBucket);
      guard(o); }
    if (k === 'sento') {
      /* GG-279 Item 7: Mirror Masa's Base 2-room revisit — front lobby (A+B) + 1 calm bath room (C) open;
         deep boiler/boss wing (D+E) closed behind a clean Nails/repairs door; 0 Hustler enemies; no rough filler props;
         purple-coat Nails crew on clear floor tiles (never on furniture/counters) */
      try {
        var sd = INT && INT.c2_sento;
        if (sd && sd.block) {
          sd.block = sd.block.filter(function (b) { return !(b && b.gg279rep); });
          var repDoor = [1572, 412, 1628, 548]; repDoor.gg279rep = 1;
          sd.block.push(repDoor);
          delete sd.G;
        }
        if (W.dgF) {
          W.dgF = W.dgF.filter(function (f) {
            if (f && f.s && f.s.el && f.s.el.parentNode) f.s.el.remove();
            return false;
          });
        }
        /* GG-279 Commit 2 Fix 3: remove standing Goda boss & entrance blackout veil on post-clear revisit */
        if (W.c2n && W.c2n.boss) {
          if (W.c2n.boss.el && W.c2n.boss.el.parentNode) W.c2n.boss.el.remove();
          delete W.c2n.boss;
        }
        [].slice.call(document.querySelectorAll('.c2lmboss,[data-mb="mb2_sento"],#gg279BoilerBlackout')).forEach(function (el) { el.remove(); });
        decal('ghRepairsDoor', 1550, 416, 110, 124, 62, function (g, w, h) {
          g.fillStyle = '#3b2430'; g.fillRect(10, 6, w - 20, h - 12);
          g.strokeStyle = COL[o] || '#c8283a'; g.lineWidth = 3; g.strokeRect(12, 8, w - 24, h - 16);
          g.fillStyle = '#f4ead2'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center';
          g.fillText('NAILS CREW', w / 2, h / 2 - 6);
          g.fillStyle = '#ffb4a2'; g.font = 'bold 10px sans-serif';
          g.fillText('REPAIRS', w / 2, h / 2 + 10);
        });
        if (typeof c2Npc === 'function') {
          var crewSpots = [
            [290, 1180, 0, 'Lobby stays quiet. Customers straight to Old Sato at the counter.'],
            [1140, 1040, Math.PI / 2, 'Changing room\u2019s clean. Boiler wing\u2019s closed for repairs.'],
            [1840, 740, Math.PI, 'Bath hall\u2019s open and hot. Deep wing stays shut on Nails\u2019 orders.']
          ];
          crewSpots.forEach(function (sp, idx) {
            var np = c2Npc(GUARD[o] || 'c2_punk', sp[0], sp[1], sp[2]);
            if (np && np.el) {
              np.el.classList.add('gheld', 'gg279-nails-crew');
              np.el.dataset.npc = GUARD[o] || 'c2_punk';
              np.el.dataset.nailsRevisit = String(idx);
              np.unfightable = 1;
              np.el.style.pointerEvents = 'auto';
              np.el.addEventListener('click', function () {
                if (W.dlg || W.cut || W.busy) return;
                try { tk([[GUARD[o] || 'c2_punk', sp[3]]]); } catch (xT) {}
              });
              PROPS.push(np.el);
            }
          });
        }
      } catch (eRev) { evn('err:revisit:' + (eRev && eRev.message)); }
    }
    if (k === 'sentoU' || k === 'sentoK') return;
    evn('paint:' + k + ':' + o); }
  var GD = null;
  function guard(o) { try { if (typeof c2Npc !== 'function') return; var s = c2Npc(GUARD[o], DOOR[0] + 70, DOOR[1] + 22, Math.PI / 2); if (!s) return; s.el.classList.add('gheld'); s.el.dataset.npc = GUARD[o]; s.unfightable = 1; GD = s;
      s.el.style.pointerEvents = 'auto'; s.el.addEventListener('click', function () { if ((W.dlg || W.cut)) return; try { tk([['aoi', NAME[o] + ' crew holds this door now. Customers still get through to the counter.']]); } catch (e) {} evn('guard:talk:' + o); }); evn('guard:' + o); } catch (e) { evn('err:guard:' + (e && e.message)); } }
  /* the regulars sit uneasy: a small "..." over them every few seconds, no new talk spots */
  var UT = 0;
  function upset() { try { clearInterval(UT); UT = setInterval(function () { if (room() !== 'sento' || !holder()) { clearInterval(UT); return; } if ((W.dlg || W.cut)) return; (W.ints || []).forEach(function (s) { if (s && s.el && s.el.isConnected && /^c2_hustler/.test(String(s.el.dataset.who || s.el.dataset.npc || '')) && !s.el.classList.contains('gheld') && typeof bubbleOn === 'function') { try { bubbleOn(s, '\u2026'); } catch (x) {} } }); /* the seated Hustler sprites in the entrance hall are the uneasy regulars */ }, 5200); evn('uneasy'); } catch (e) {} }
  /* Old Sato's turn: the first time Ryo sees the held counter, the holder's sparkles pour in from the front door and settle into him; after that he simply has the look */
  function sato() { var k = room(), o = holder(), s = W.c2n && W.c2n.nqb; if (k !== 'sento' || !s || !s.el) return; var L = root.FFF_TERR && root.FFF_TERR.look; if (!L) return;
    if (!o) { if (s.terrO) { try { L(s, null, 'N'); } catch (e) {} } return; }
    if (s.terrO === o) return; var e = E(); e.gheld_t = e.gheld_t || {};
    if (e.gheld_t[o]) { try { L(s, o, 'N'); s.terrO = o; } catch (e1) {} evn('sato:look:' + o); return; }
    e.gheld_t[o] = 1; try { save(); } catch (e2) {} evn('sato:turn:' + o); s.terrO = o;
    try { if (root.FFF_G352 && root.FFF_G352.thread) root.FFF_G352.thread([440, 1330], s, RGB[o]); } catch (e3) {}
    try { s.el.animate([{ filter: 'none' }, { filter: 'brightness(1.6) drop-shadow(0 0 14px ' + COL[o] + ')' }, { filter: 'none' }], { duration: 1400, easing: 'ease-in-out' }); } catch (e4) {}
    setTimeout(function () { try { if (s.el && s.el.parentNode) { L(s, o, 'N'); evn('sato:look:' + o); } } catch (e5) {} }, 1500); }
  var popH = c2Pop; c2Pop = function () { var r = popH.apply(this, arguments); try { paint(); setTimeout(sato, 400); } catch (e) { evn('err:pop:' + (e && e.message)); } return r; };
  function crewOnly(o) { try { tk([['aoi', 'A CREW ONLY sign across the staff door, in ' + NAME[o] + ' crew colours.'], ['ryo', 'Their place now. The counter\u2019s still open.']]); } catch (e) { evn('err:crew:' + (e && e.message)); } evn('crew_only:' + o); return true; } DH.crew = crewOnly;
  var actH = c2ActC; c2ActC = function (k, a) { try { var A = String(a || ''), o = holder(); if (o && (A === 'nq_w_staff' || A === 'nq_w_up' || A === 'nq_w_chute')) return crewOnly(o); } catch (e) { evn('err:act:' + (e && e.message)); } return actH.apply(this, arguments); };
  evn('on');
  } catch (eT) { try { ev('world:gheld:err:' + (eT && eT.message)); } catch (e9) {} }
})();
/* GHELD_END */
/* CHELD_BEGIN (GGD-388 D3, Erik t2487u/t2493u): the Club Kitsune back rooms after the boss (Punk Tetsu, ck6) follow who holds them, modelled on DHELD/GHELD.
 * Holder = the boss whose crew took the seal on this run (run_fac arc->Nails, neo->Jin, bat->Goda, dep->Masa). While a crew holds them: the club floor is unchanged
 * (games, bar, coat check all open), the staff door, the street staff door and the corridor's BACK ROOMS door are "crew only" with a sign in the holder's colour,
 * and Tetsu is gone from his desk (he stays only for the ice-pack story scene). Not while Nails' casino job or the hotel story beat is live. Happy (all open) after Kagero.
 * Also: the service corridor's interactables (staff rota, panel, the staff bench Rest), their sparkles, the club floor's light sparkles, and the real win's flags
 * (e.down_ck + SAVE.mb.c2_tetsu, like down_bat / SAVE.mb.mb2_sento). */
(function () {
  try {
  var root = window;
  if (typeof c2S !== 'function' || typeof c2Pop !== 'function' || typeof c2ActC !== 'function') { try { ev('world:cheld:skip'); } catch (e0) {} return; }
  var HOLD = { arc: 'nails', neo: 'jin', bat: 'goda', dep: 'masa' }, NAME = { nails: 'Nails', jin: 'Jin', goda: 'G\u014dda', masa: 'Masa' };
  var COL = { nails: '#c8283a', masa: '#1f7a72', goda: '#e8a828', jin: '#4070dc' };
  function tk(lines, done) { W.dlg = true; scene(null, lines, function () { W.dlg = false; if (done) done(); }); }
  function E() { try { return c2S().e || {}; } catch (e) { return {}; } }
  function S() { try { return c2S() || {}; } catch (e) { return {}; } }
  function room() { try { return c2Room(); } catch (e) { return ''; } }
  function evn(t) { try { ev('world:cheld:' + t); } catch (e) {} }
  function happy() { try { return !!(SAVE.mb && SAVE.mb.c2_boss); } catch (e) { return false; } }
  function beaten() { var s = S(), e = E(); try { if (e.down_ck) return true; if (s.ck && s.ck.f && s.ck.f.ck6) return true; if (s.f && s.f.punk1) return true; var P6 = root.FFF_S2P6; if (P6 && P6.J && P6.J().tetsu) return true; } catch (x) {} return false; }
  function clubLive() { try { var P6 = root.FFF_S2P6; return !!(P6 && P6.qOn && P6.stg && P6.qOn() && P6.stg() === 'hotel'); } catch (e) { return false; } }
  function caLive() { try { var CA = root.FFF_CA; return !!(CA && CA.casLive && CA.casLive()); } catch (e) { return false; } }
  var CH = root.FFF_CHELD = { v: 1, just: null };
  /* Tetsu leaves his desk once he is beaten, except in the ice-pack story scene (the hotel beat) and in the visit where he was just beaten (his own lines play first) */
  function hideTetsu() { return beaten() && !clubLive() && !caLive() && !CH.just; }
  function holder() { if (!beaten() || happy() || caLive() || clubLive()) return null; return HOLD[E().run_fac] || null; }
  CH.holder = holder; CH.beaten = beaten; CH.hideTetsu = hideTetsu; CH.happy = happy;
  function map() { return document.getElementById('wimap') || document.getElementById('world'); }
  var PROPS = [];
  function clear() { PROPS.forEach(function (c) { if (c && c.parentNode) c.remove(); }); PROPS = []; }
  function decal(id, x, y, w, h, z, fn) { var m = map(); if (!m) return null; var c = document.createElement('canvas'); c.width = w; c.height = h; c.id = id; c.className = 'cheld';
    c.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;z-index:' + z + ';pointer-events:none'; var g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; fn(g, w, h); m.appendChild(c); PROPS.push(c); return c; }
  function pSign(o) { return function (g, w, h) { g.fillStyle = '#efe6cf'; g.fillRect(2, 2, w - 4, h - 4); g.strokeStyle = COL[o]; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = COL[o]; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText('CREW ONLY', w / 2, 24); g.font = 'bold 12px sans-serif'; g.fillStyle = '#2a1a10'; g.fillText('\u95a2\u4fc2\u8005\u4ee5\u5916\u7acb\u5165\u7981\u6b62', w / 2, 42);
    g.fillStyle = '#888'; g.beginPath(); g.arc(10, 10, 2, 0, 6.3); g.arc(w - 10, 10, 2, 0, 6.3); g.fill(); }; }
  function paint() { clear(); var k = room(), o = holder(); if (!o) return;
    if (k === 'club') decal('chSign', 236, 40, 128, 50, 120, pSign(o));
    if (k === 'cadoor') decal('chSign2', 386, 150, 128, 50, 120, pSign(o));
    evn('paint:' + k + ':' + o); }
  var popH = c2Pop; c2Pop = function () { var r = popH.apply(this, arguments); try { if (CH.just && room() !== CH.just) CH.just = null; paint(); } catch (e) { evn('err:pop:' + (e && e.message)); } return r; };
  function crewOnly(o, A) { W.doorHold = A; var on = A === 'ca_bk_door' ? 'taped across the BACK ROOMS door' : 'taped across the staff door';
    try { tk([['', '<p class="dim">A sign in ' + NAME[o] + '\u2019s colours is ' + on + ': CREW ONLY.</p>'], ['aoi', '{quiet}Their rooms now. The floor\u2019s still open.{/quiet}']]); } catch (e) {} evn('crew_only:' + o + ':' + A); return true; }
  function heal() { var full = SAVE.hp >= MAXHP;
    if (caLive()) return tk([['aoi', '{quiet}Not with a guard walking the corridor. Later.{/quiet}']]);
    tk(full ? [['aoi', 'You\u2019re fine. Sit a second anyway.'], ['', '<p class="dim">Ryo sits on the staff bench. The bass from the floor hums through the wall.</p>']]
      : [['', '<p class="dim">Ryo drops onto the staff bench. Aoi digs a cold can of oolong out of the crate behind it.</p>'], ['aoi', 'Drink. Then we go.']], function () {
      if (full) return; var L1 = C2_HEAL_LBL; C2_HEAL_LBL = 'Cold oolong\u2026'; try { c2Heal(0); } finally { C2_HEAL_LBL = L1; } evn('rest:heal'); });
    return true; }
  var actH = c2ActC; c2ActC = function (k, a) { try { var A = String(a || ''), o = holder(), r = room();
      if (o && (A === 'j6_e_ckoff' || A === 'ca_bk_door')) return crewOnly(o, A);
      if (r === 'cadoor') {
        if (A === 'ca_bk_door' && !caLive()) { W.doorHold = A; tk([['', '<p class="dim">The BACK ROOMS door. Bolted from the other side tonight.</p>'], ['ryo', 'Nobody back there wants company.']]); return true; }
        if (A === 'ca_rota') { tk([['', '<p class="dim">STAFF \u00b7 ROTA. Bar, floor, door, cage. One column just says \u201cT.\u201d with every night ticked.</p>'], ['aoi', 'Tetsu never takes a night off. Of course he doesn\u2019t.']]); return true; }
        if (A === 'ca_panel') { tk([['', '<p class="dim">The breaker panel. Every switch is labelled in marker: FLOOR, BAR, CAGE, CAMS. The CAMS switch has tape over it.</p>'], ['ryo', 'Someone didn\u2019t want that one flipped by accident.']]); return true; }
        if (A === 'ca_rest') return heal();
      }
      if (r === 'ckoff' && A === 'j6_ck_desk' && hideTetsu()) { tk([['', '<p class="dim">Tetsu\u2019s desk. The chair is empty. A melted ice pack sits in a puddle on the blotter.</p>']]); return true; }
    } catch (e) { evn('err:act:' + (e && e.message)); } return actH.apply(this, arguments); };
  var inst = 0; function install() { if (inst || typeof ckStaff !== 'function') return !!inst; inst = 1;
    var cs0 = ckStaff; ckStaff = function () { var o = holder(); if (o) return crewOnly(o, 'staff'); return cs0.apply(this, arguments); };
    if (typeof ckBackEnter === 'function') { var cb0 = ckBackEnter; ckBackEnter = function () { var o = holder(); if (o && room() !== 'ckback') return crewOnly(o, 'staff'); return cb0.apply(this, arguments); }; }
    if (typeof dgAfter === 'function') { var da = dgAfter; dgAfter = function (win, stt) { var r = da.apply(this, arguments);
      try { var c = stt && stt.ctx; if (win && c && (String(c.dgk || '') === 'ck6' || c.j6nm === 'Punk Tetsu')) { var e = E(); e.down_ck = 1; SAVE.mb = SAVE.mb || {}; SAVE.mb.c2_tetsu = 1; CH.just = room(); try { save(); } catch (x) {} evn('down'); } } catch (e2) {} return r; }; }
    evn('installed'); return true; }
  if (!install()) setTimeout(install, 0);
  /* sparkles: very light on every corridor and club-floor interactable; the BACK ROOMS door (corridor) and the staff door (floor) go medium-heavy only while they are the casino job's target */
  function gl() { if (typeof glintReg !== 'function' || typeof glintAt !== 'function') return false;
    glintReg('cheld', function () { try { var k = room();
      if (k === 'cadoor') { var cl = caLive(); glintAt(215, 154, 'look', 'ch:ca_rota'); glintAt(715, 144, 'look', 'ch:ca_panel'); glintAt(660, 930, 'look', 'ch:ca_rest'); /* a door never gets a sparkle (BUILDING_STANDARD, Erik Dec 14) */ }
      if (k === 'club' && typeof ckSeats === 'function') { ckSeats().forEach(function (s) { glintAt((s.obj[0] + s.obj[2]) / 2, s.obj[1] + 24, 'look', 'ch:' + s.id); });
        glintAt(128, 104, 'look', 'ch:bar'); glintAt(484, 174, 'look', 'ch:cage'); glintAt(106, 1884, 'look', 'ch:coat'); }
    } catch (e) {} }); return true; }
  if (!gl()) setTimeout(gl, 0);
  evn('on');
  } catch (eAll) { try { root.__CHELD_ERR = (eAll && eAll.stack) || String(eAll); ev('world:cheld:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
/* CHELD_END */
/* AHELD_BEGIN (GGD-388 D5, Erik Dec 14, 2026 t2493u): Nails' arcade Hall, every route in Chapter 2.
 * 1. Stall menus: while a nq_gs_* stall line or nq_gk* menu is open, every crew patrol (W.dgF) holds still (f.stun) and an alerted/chasing one drops back to a look-round,
 *    so nobody spots Ryo while he shops; about 1.2 s of grace after the menu closes.
 * 2. A second Look in the Hall: an old cabinet high-score board (own line, the board flashes, a sparkle).
 * 3. The Hall's Rest spot: a red vinyl waiting bench by the KEYS shutter (c2Heal, solid, a sparkle).
 * 4. The arcade's own floor plan (Hall / Street / Toll booth, you, rest bench as the safe spot, Nails' booth as the boss, the front door). Props declared in tools/building_check/buildings.json. */
(function (root) { 'use strict';
  try {
  if (typeof c2Room !== 'function' || typeof c2Pop !== 'function') { try { ev('world:aheld:skip'); } catch (e0) {} return; }
  var A = root.FFF_AHELD = { v: 1 };
  var BRD = { id: 'ah_board', draw: [436, 196, 96, 140], foot: [442, 300, 526, 336], r: [430, 236, 538, 350], at: [484, 370], face: 3 }; /* left of the booth counter (536-744), outside the posted men's sight */
  var BEN = { id: 'ah_rest', draw: [820, 380, 136, 90], foot: [826, 410, 966, 466], r: [816, 380, 968, 476], at: [896, 506], face: 3 }; /* CH2-PLAYTEST-FIX #2: moved right of Nails' booth, out of the Alley Cat teaching scene's staging (Nails 640,300 / Sabu 640,530 / the walk-in up x 560-720); the solid foot now covers the whole seat (no walking through it) */
  var ZONES = [['hall', 'Hall', 95, 1185], ['street', 'Street', 1185, 3170], ['booth', 'Toll booth', 3170, 3505]];
  A.BRD = BRD; A.BEN = BEN; A.ZONES = ZONES;
  function av(k) { try { ev('world:aheld:' + k); } catch (e) {} }
  function room() { try { return c2Room(); } catch (e) { return ''; } }
  function inA() { try { return (typeof chN !== 'function' || chN() === 2) && room() === 'arcade'; } catch (e) { return false; } }
  function D0() { try { return INT[C2R.arcade]; } catch (e) { return null; } }
  function talk(lines, done) { W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (e) {} scene(null, lines, function () { W.dlg = false; if (done) try { done(); } catch (e) { av('err:done:' + (e && e.message)); } }); }
  function snd(n, g) { try { AU.play(n, { gain: g == null ? 0.5 : g }); } catch (e) {} }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy || W.ambOn || W.opnOn); }

  /* ================= 1. stall menus: the crew holds still ================= */
  var SH = { until: 0, iv: 0 };
  function shopOpen() { var m = document.getElementById('wshop'); return !!(m && m.className && m.getClientRects().length); }
  function hush() { (W.dgF || []).forEach(function (f) { if (!f || f.join || f.fldEnt || (f.stun || 0) > 1e8) return; if ((f.stun || 0) < 0.35) f.stun = 0.35;
      if (f.st === 'alert' || f.st === 'chase' || f.st === 'search') { f.st = 'scan'; f.wait = 1; f.lk0 = f.fa || 0; f.path = []; if (f.s) f.s.runK = 0; } f.sus = 0; if (f.st === 'hcp') { f.skM = 0; f.skQ = 0; if (f.skSpot || f.skGoT) { f.skSpot = 0; f.skGoT = 0; } } }); }
  function tick() { var t = Date.now(); if (room() !== 'arcade') { stop(); return; }
    if (shopOpen() || W.dlg) SH.until = t + 1200; if (t < SH.until) hush(); else stop(); }
  function stop() { if (SH.iv) clearInterval(SH.iv); SH.iv = 0; }
  function hold(why) { if (room() !== 'arcade') return; SH.until = Date.now() + 1200; hush(); if (!SH.iv) SH.iv = setInterval(function () { try { tick(); } catch (e) { stop(); } }, 120); av('hold:' + why); }
  A.hold = hold; A.SH = SH;
  if (typeof c2Shop === 'function') { var shopA = c2Shop; c2Shop = function (id) { try { if (/^nq_g[ks]/.test(String(id || ''))) { hold('shop:' + id); var m0 = document.getElementById('wshop'); if (m0 && m0.style.display === 'none') m0.style.display = ''; /* a menu hidden by hand last time must still show this time */ } } catch (e) {} var r = shopA.apply(this, arguments); try { if (/^nq_g[ks]/.test(String(id || ''))) hold('open:' + id); } catch (e) {} return r; }; }
  if (typeof shopClose === 'function') { var closeA = shopClose; shopClose = function () { var was = room() === 'arcade' && shopOpen(); var r = closeA.apply(this, arguments); try { if (was) { hold('close'); setTimeout(unstick, 90); } } catch (e) {} return r; }; }
  /* a stall menu closes onto free walking: an input lock (W.scr) left over from an earlier scene would keep Ryo frozen after Leave, so drop it once nothing is playing */
  function unstick() { try { var d = document.getElementById('wdlg'); if (room() !== 'arcade' || shopOpen() || W.dlg || W.cut || W.busy || W.dgFight || W.fading || W.ambOn || W.opnOn || (d && d.classList.contains('on'))) return; if ((W.scr | 0) > 0) { W.scr = 0; av('unlock:scr'); } } catch (e) {} }

  /* ================= 2 + 3. the board and the bench ================= */
  function host() { return (typeof layer !== 'undefined' && layer) || document.getElementById('wimap'); }
  function mk(P, cls, draw) { var b = P.draw, cv = document.createElement('canvas'); cv.width = b[2] * 2; cv.height = b[3] * 2; cv.className = cls;
    cv.style.cssText = 'position:absolute;left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;pointer-events:none;z-index:' + (100 + b[1] + b[3]) + ';filter:drop-shadow(0 3px 2px rgba(0,0,0,.45))';
    var g = cv.getContext('2d'); g.scale(2, 2); g.lineJoin = g.lineCap = 'round'; draw(g, b[2], b[3]); return cv; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function drawBoard(g, w, h) {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(w / 2, h - 8, w / 2 - 6, 7, 0, 0, 7); g.fill();
    g.fillStyle = '#3a3e46'; g.fillRect(18, 96, 8, h - 104); g.fillRect(w - 26, 96, 8, h - 104); g.fillStyle = '#23262c'; g.fillRect(10, h - 14, 24, 6); g.fillRect(w - 34, h - 14, 24, 6);
    rr(g, 4, 4, w - 8, 100, 6); g.fillStyle = '#1b1530'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#ff4fa8'; g.stroke();
    g.fillStyle = '#ff4fa8'; g.fillRect(8, 8, w - 16, 18); g.fillStyle = '#fff3fa'; g.font = '900 12px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HI-SCORE', w / 2, 17.5);
    g.fillStyle = '#0a0a16'; g.fillRect(10, 30, w - 20, 68);
    var rows = [['1', 'NLS', '99990', '#ffd84a'], ['2', 'NLS', '87400', '#7ff0ff'], ['3', 'NLS', '71250', '#7ff0ff'], ['4', 'NLS', '64100', '#7ff0ff'], ['5', '???', '00000', '#8a90a0']];
    g.font = '800 10px ui-monospace,Menlo,monospace'; rows.forEach(function (q, i) { var y = 39 + i * 13; g.fillStyle = q[3]; g.textAlign = 'left'; g.fillText(q[0] + ' ' + q[1], 14, y); g.textAlign = 'right'; g.fillText(q[2], w - 14, y); });
    g.fillStyle = 'rgba(255,255,255,.07)'; for (var y = 31; y < 98; y += 3) g.fillRect(10, y, w - 20, 1);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w - 30, 66); g.lineTo(w - 22, 74); g.moveTo(w - 22, 66); g.lineTo(w - 30, 74); g.stroke(); /* a punched dent */
    g.fillStyle = '#ff4fa8'; [14, w / 2, w - 14].forEach(function (x) { g.beginPath(); g.arc(x, 102, 2, 0, 7); g.fill(); }); }
  function drawBench(g, w, h) {
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(w / 2, h - 7, w / 2 - 4, 7, 0, 0, 7); g.fill();
    g.fillStyle = '#9aa3ad'; [[12, 44], [w - 18, 44]].forEach(function (p) { g.fillRect(p[0], p[1], 6, h - p[1] - 8); }); g.fillRect(12, h - 22, w - 24, 4);
    rr(g, 6, 6, w - 12, 30, 7); g.fillStyle = '#b8202e'; g.fill(); g.strokeStyle = '#5a0c14'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.5; g.beginPath(); for (var x = 26; x < w - 14; x += 22) { g.moveTo(x, 10); g.lineTo(x, 32); } g.stroke();
    rr(g, 2, 34, w - 4, 18, 6); g.fillStyle = '#d42a38'; g.fill(); g.strokeStyle = '#5a0c14'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(10, 37, w - 20, 3);
    g.fillStyle = '#ffe46a'; rr(g, w / 2 - 22, 13, 44, 15, 3); g.fill(); g.fillStyle = '#2a1a14'; g.font = '900 10px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GAME', w / 2, 21); }
  var EL = { board: null, bench: null };
  function props() { var on = inA(), hst = host();
    [['board', BRD, 'ahboard', drawBoard], ['bench', BEN, 'ahbench', drawBench]].forEach(function (q) { var e = EL[q[0]];
      if (!on || !hst) { if (e && e.parentNode) e.remove(); EL[q[0]] = null; return; }
      if (e && e.isConnected && e.parentNode === hst) return; if (e && e.parentNode) e.remove(); e = mk(q[1], q[2], q[3]); hst.appendChild(e); EL[q[0]] = e; av('prop:' + q[0]); }); }
  function solids() { try { var D = D0(); if (!D || !D.block) return; var has = D.block.some(function (q) { return q.ah; }), want = typeof chN !== 'function' || chN() === 2;
    if (want && !has) { [BRD.foot, BEN.foot].forEach(function (f) { var q = f.slice(); q.ah = 1; D.block.push(q); }); D.G = null; } else if (!want && has) { D.block = D.block.filter(function (q) { return !q.ah; }); D.G = null; } } catch (e) {} }
  function spots() { var D = D0(); if (!D || !D.spots) return; D.spots = D.spots.filter(function (q) { return q.id !== BRD.id && q.id !== BEN.id; });
    if (typeof chN === 'function' && chN() !== 2) return;
    D.spots.push({ id: BRD.id, r: BRD.r.slice(), at: BRD.at.slice(), face: BRD.face, lab: 'Look' }, { id: BEN.id, r: BEN.r.slice(), at: BEN.at.slice(), face: BEN.face, lab: 'Rest' });
    try { if (typeof glintQuiet === 'function') glintQuiet(D.id, [BRD.id, BEN.id]); } catch (e) {} }
  var bn = 0;
  function board() { bn++; av('board:' + bn); snd('tick', 0.45);
    try { if (EL.board && EL.board.animate) EL.board.animate([{ filter: 'drop-shadow(0 3px 2px rgba(0,0,0,.45)) brightness(1)' }, { filter: 'drop-shadow(0 0 10px rgba(255,79,168,.95)) brightness(1.7)' }, { filter: 'drop-shadow(0 3px 2px rgba(0,0,0,.45)) brightness(1)' }], { duration: 520, iterations: 3 }); } catch (e) {}
    talk(bn === 1 ? [['', '<p class="dim">An old high-score board off a game cabinet. Every top row says NLS. Somebody punched a dent into row two.</p>'], ['aoi', 'Nails put his name on every row. Even on games he never played.'], ['ryo', 'Give me ten minutes and a hundred yen.']]
      : [['', '<p class="dim">The board blinks: NLS, NLS, NLS, NLS. The last row is still empty.</p>'], ['ryo', 'Row five has my name on it. Later.']]); return true; }
  function rest() { var full = SAVE.hp >= MAXHP; av('rest:' + (full ? 'full' : 'hurt')); snd('place', 0.4);
    talk(full ? [['aoi', 'You\u2019re not hurt. Sit for a second anyway.'], ['', '<p class="dim">Ryo sits on the red bench in front of the toll booth. The shutters rattle in the draft.</p>']]
      : [['', '<p class="dim">Ryo drops onto the red bench. Aoi gets a cold soda out of the drink machine and pushes it into his hand.</p>'], ['aoi', 'Drink it. Then we move.']], function () {
      if (full) return; var L1 = C2_HEAL_LBL; C2_HEAL_LBL = 'Cold soda\u2026'; try { c2Heal(0); } finally { C2_HEAL_LBL = L1; } av('rest:heal'); });
    return true; }
  A.board = board; A.rest = rest;
  if (typeof c2Act === 'function') { var actA = c2Act; c2Act = function (a) { try { var s = String(a || '');
      if (inA()) { if (s === BRD.id) { if (!busy()) board(); return; } if (s === BEN.id) { if (!busy()) rest(); return; } if (/^nq_gs_/.test(s)) hold('stall:' + s); }
    } catch (e) { av('err:act:' + (e && e.message)); } return actA.apply(this, arguments); }; }
  function gl() { if (typeof glintReg !== 'function' || typeof glintAt !== 'function') return false;
    glintReg('aheld', function () { if (!inA()) return; glintAt(BRD.draw[0] + BRD.draw[2] / 2, BRD.draw[1] + 44, 'look', 'ah:board'); glintAt(BEN.draw[0] + BEN.draw[2] / 2, BEN.draw[1] + 30, 'look', 'ah:rest'); }); return true; }
  if (!gl()) setTimeout(gl, 0);

  /* ================= 4. the arcade's own floor plan ================= */
  function css() { if (document.getElementById('aheldCss')) return; var st = document.createElement('style'); st.id = 'aheldCss';
    st.textContent = '.lmap.amap rect{stroke-width:8}.lmap.amap rect.cur{stroke-width:18}.lmap.amap rect.pf{fill:rgba(20,14,10,.55);stroke:rgba(216,185,138,.45);stroke-width:4}.lmap.amap text{font-size:78px}.lmap.amap text.sm{font-size:46px}'
      + '.lmap.amap circle.you{stroke-width:8}.lmap.amap circle.dr{stroke-width:8}.pnote b.yo{color:#ffd34d}.pnote b.bs{color:#d2a0ff}'; document.head.appendChild(st); }
  function amap() { var cur = room(), rx = W.ryo ? W.ryo.x : 640, ry = W.ryo ? W.ryo.y : 820, D = D0();
    var h = '<div class="pmap lmap amap"><svg viewBox="40 60 3520 900" preserveAspectRatio="xMidYMid meet" aria-label="Ginko Sh\u014dtengai Arcade floor plan">';
    ZONES.forEach(function (z) { var isCur = cur === 'arcade' && rx >= z[2] && rx < z[3];
      h += '<rect class="seen' + (isCur ? ' cur' : '') + (z[0] === 'booth' ? ' boss' : '') + '" x="' + z[2] + '" y="130" width="' + (z[3] - z[2]) + '" height="760" rx="18"/>'; });
    ((D && D.block) || []).forEach(function (q) { if (q.ah) return; h += '<rect class="pf" x="' + q[0] + '" y="' + q[1] + '" width="' + Math.max(8, q[2] - q[0]) + '" height="' + Math.max(8, q[3] - q[1]) + '"/>'; });
    var f = BEN.foot; h += '<rect class="seen safe" x="' + (f[0] - 20) + '" y="' + (f[1] - 30) + '" width="' + (f[2] - f[0] + 40) + '" height="' + (f[3] - f[1] + 60) + '" rx="10"/>';
    var b = BRD.foot; h += '<rect class="pf" x="' + b[0] + '" y="' + b[1] + '" width="' + (b[2] - b[0]) + '" height="' + (b[3] - b[1]) + '"/>';
    ZONES.forEach(function (z) { h += '<text x="' + ((z[2] + z[3]) / 2) + '" y="560">' + z[1] + '</text>'; });
    h += '<text class="sm" x="' + ((f[0] + f[2]) / 2) + '" y="' + (f[3] + 70) + '">Rest</text>';
    h += '<circle class="dr ex" cx="640" cy="905" r="30"/>';
    if (cur === 'arcade') h += '<circle class="you" cx="' + Math.round(rx) + '" cy="' + Math.round(ry) + '" r="40"/>';
    av('map:open');
    return h + '</svg></div><p class="pnote">Ginko Sh\u014dtengai Arcade \u00b7 <b class="yo">\u25cf</b> you \u00b7 <b class="sf">\u25a0</b> rest bench \u00b7 <b class="bs">\u25a0</b> Nails\u2019 toll booth. Leave by the front door.</p>'; }
  A.map = amap;
  if (typeof c2Map === 'function') { var mapA = c2Map; c2Map = function () { try { if (inA() && c2PlanOk()) { css(); return amap(); } } catch (e) { av('err:map:' + (e && e.message)); } return mapA.apply(this, arguments); }; }

  var popA = c2Pop; c2Pop = function () { var r = popA.apply(this, arguments); try { if (room() === 'arcade') { solids(); spots(); if (typeof tagsBuild === 'function') tagsBuild(); } props(); } catch (e) { av('err:pop:' + (e && e.message)); } return r; };
  if (typeof c2Frame === 'function') { var frA = c2Frame, frT = 0; c2Frame = function () { var r = frA.apply(this, arguments); try { var t = Date.now(); if (t - frT > 400) { frT = t; props(); } } catch (e) {} return r; }; }
  av('on');
  } catch (eAll) { try { root.__AHELD_ERR = (eAll && eAll.stack) || String(eAll); ev('world:aheld:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})(window);
/* AHELD held state (GGD-388 D5c, Erik t2487u/t2493u, BUILDING_STANDARD after-boss rules; modelled on DHELD/GHELD/CHELD). Holder = the boss whose crew took the seal
 * on this run (run_fac arc->Nails, neo->Jin, bat->Goda, dep->Masa). While a crew holds the arcade: the street front wears the holder's colours and signs, one door guard,
 * the fight damage kept; inside only the Hall opens: the two calm crew (ds_c) become the holder's friendly posted crew at the rope (no townsfolk added: Ch2 citizens are fixed
 * residents and the arcade has none before the boss), Fumi's stall (nq_gs_n1) is the one service, and a rope with a CREW ONLY sign in the holder's colour closes
 * the Street and the Toll booth (walking into it stops Ryo with a line). No new side quests. The happy version (no holder) comes only after Kagero. */
(function (root) { 'use strict';
  try {
  if (typeof c2S !== 'function' || typeof c2Pop !== 'function') { try { ev('world:aheldh:skip'); } catch (e0) {} return; }
  var HOLD = { arc: 'nails', neo: 'jin', bat: 'goda', dep: 'masa' }, NAME = { nails: 'Nails', jin: 'Jin', goda: 'G\u014dda', masa: 'Masa' };
  var COL = { nails: '#c8283a', masa: '#1f7a72', goda: '#e8a828', jin: '#4070dc' }, RGB = { nails: '214,36,58', masa: '31,122,114', goda: '232,168,40', jin: '64,112,220' };
  var GUARD = { nails: 'c2_punk', jin: 'c2_suit', masa: 'c2_boso', goda: 'c2_hustler' }, SIGNTX = { nails: 'NAILS', jin: 'JIN', masa: 'MASA', goda: 'G\u014cDA' };
  var LINE = 1372, POSTS = [[1326, 520], [1326, 680]];
  var CREWL = {
    nails: ['Nails says you\u2019re fine in the Hall. Past the rope is ours.', 'Toll\u2019s still on, but not for you. Boss\u2019s orders.'],
    jin: ['Mr. Jin says the Hall stays open. Past the rope, please don\u2019t.', 'We keep the books for the stalls now. Very tidy.'],
    masa: ['Masa\u2019s crew runs the street now. Hall\u2019s open. Rope stays up.', 'We load the stall stock at night. Quiet work.'],
    goda: ['G\u014dda\u2019s boys hold the street. You can stand in the Hall.', 'The rope\u2019s ours. The capsule machine is yours.'] };
  function E() { try { return c2S().e || {}; } catch (e) { return {}; } }
  function room() { try { return c2Room(); } catch (e) { return ''; } }
  function evn(t) { try { ev('world:aheldh:' + t); } catch (e) {} }
  function happy() { try { return !!(SAVE.mb && SAVE.mb.c2_boss); } catch (e) { return false; } }
  function holder() { try { if ((typeof chN === 'function' && chN() !== 2) || !E().seal_arcade || happy()) return null; return HOLD[E().run_fac] || null; } catch (e) { return null; } }
  function tk(lines, done) { W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (e) {} scene(null, lines, function () { W.dlg = false; if (done) done(); }); }
  var AH = root.FFF_AHELDH = { v: 1, holder: holder, LINE: LINE };
  /* landing through the town door: Ryo lands a little further in so Aoi (65 px behind him) is clear of the exit doorway (575-705 x 870-950) */
  try { var DL = INT[C2R.arcade]; if (DL && DL['in'] && DL['in'][1] > 790) DL['in'] = [DL['in'][0], 740].concat(DL['in'].slice(2)); } catch (eL) {}
  function map() { return (W.ryo && W.ryo.el && W.ryo.el.parentNode) || document.getElementById('wimap') || document.getElementById('world'); }
  var PROPS = [], NPCS = [];
  function clear() { PROPS.forEach(function (c) { if (c && c.parentNode) c.remove(); }); PROPS = []; NPCS.forEach(function (s) { try { if (s.el && s.el.parentNode) s.el.remove(); } catch (e) {} }); NPCS = [];
    [].slice.call(document.querySelectorAll('.aheldh')).forEach(function (e) { e.remove(); }); }
  function decal(id, x, y, w, h, z, fn) { var m = map(); if (!m) return null; var c = document.createElement('canvas'); c.width = w; c.height = h; c.id = id; c.className = 'aheldh';
    c.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;z-index:' + z + ';pointer-events:none'; var g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; fn(g, w, h); m.appendChild(c); PROPS.push(c); return c; }
  function poly(g, pts, fill, line) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 2; g.stroke(); } }
  function pGlow(o) { return function (g, w, h) { var r = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(' + RGB[o] + ',.42)'); r.addColorStop(1, 'rgba(' + RGB[o] + ',0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }; }
  function pBanner(o) { return function (g, w, h) { g.fillStyle = '#3a2a1c'; g.fillRect(0, 0, w, 6); poly(g, [8, 6, w - 8, 6, w - 8, h - 14, w / 2, h - 4, 8, h - 14], COL[o], '#1b1410'); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(SIGNTX[o], w / 2, h / 2 - 6); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(14, h / 2 + 12, w - 28, 3); }; }
  function pSign(o, st) { return function (g, w, h) { g.fillStyle = '#efe6cf'; g.fillRect(2, 2, w - 4, h - 4); g.strokeStyle = COL[o]; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = COL[o]; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText(st ? 'HELD BY' : 'CREW ONLY', w / 2, 24); g.font = 'bold 12px sans-serif'; g.fillStyle = '#2a1a10'; g.fillText(st ? SIGNTX[o] + ' CREW' : '\u95a2\u4fc2\u8005\u4ee5\u5916\u7acb\u5165\u7981\u6b62', w / 2, 42);
    g.fillStyle = '#888'; g.beginPath(); g.arc(10, 10, 2, 0, 6.3); g.arc(w - 10, 10, 2, 0, 6.3); g.fill(); }; }
  /* the fight damage, flat on the ground (walkable): skid marks, torn toll slips, cracked capsule shells */
  function pSkid(g, w, h) { g.strokeStyle = 'rgba(20,18,16,.5)'; g.lineWidth = 9; for (var i = 0; i < 2; i++) { g.beginPath(); g.moveTo(10, 30 + i * 26); g.bezierCurveTo(w * 0.35, 6 + i * 26, w * 0.6, 60 + i * 26, w - 10, 26 + i * 26); g.stroke(); } }
  function pLitter(g, w, h) { for (var i = 0; i < 7; i++) { g.save(); g.translate(16 + i * 24, 20 + (i * 37 % 40)); g.rotate(i * 1.3); g.fillStyle = i % 2 ? '#efe6cf' : '#f7d6d6'; g.fillRect(-10, -6, 20, 12); g.strokeStyle = '#8b6f5a'; g.lineWidth = 1; g.strokeRect(-10, -6, 20, 12); g.fillStyle = '#a8222c'; g.fillRect(-7, -2, 9, 2); g.restore(); }
    [['#e8484a', 40, h - 14], ['#4aa8e8', 120, h - 10], ['#f2c84a', 150, h - 22]].forEach(function (c) { g.fillStyle = c[0]; g.beginPath(); g.arc(c[1], c[2], 8, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(c[1] + 12, c[2] + 2, 8, 0, Math.PI); g.fill(); }); }
  /* the rope across the Hall's far end: brass posts, a red rope, a CREW ONLY board in the holder's colour */
  function pRope(o) { return function (g, w, h) { var ys = [12, 200, 400, 600]; g.strokeStyle = COL[o]; g.lineWidth = 6; g.beginPath(); for (var i = 0; i < ys.length - 1; i++) { g.moveTo(w / 2, ys[i] + 16); g.quadraticCurveTo(w / 2 + 10, (ys[i] + ys[i + 1]) / 2 + 30, w / 2, ys[i + 1] + 16); } g.stroke();
    ys.forEach(function (y) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(w / 2, y + 62, 14, 5, 0, 0, 7); g.fill(); g.fillStyle = '#b58a2e'; g.fillRect(w / 2 - 4, y + 10, 8, 52); g.fillStyle = '#e2b24a'; g.beginPath(); g.arc(w / 2, y + 10, 7, 0, 7); g.fill(); g.fillStyle = '#8a6420'; g.fillRect(w / 2 - 11, y + 58, 22, 6); }); }; }
  function npc(id, x, y, fa) { try { if (typeof c2Npc !== 'function') return null; var s = c2Npc(id, x, y, fa == null ? Math.PI / 2 : fa); if (!s) return null; s.el.classList.add('aheldh'); s.el.dataset.npc = id; NPCS.push(s); if (W.ints) W.ints.push({ el: s.el }); return s; } catch (e) { evn('err:npc:' + id + ':' + (e && e.message)); return null; } }
  var GD = null;
  function frontGuard(o, D) { var s = npc(GUARD[o], D[0] + 252, D[1] + 16, Math.PI / 2); /* right of the HELD BY sign, never in front of it */ if (!s) return; s.unfightable = 1; GD = s; s.el.style.pointerEvents = 'auto';
    s.el.addEventListener('click', function () { if (W.dlg || W.cut) return; try { tk([['aoi', NAME[o] + '\u2019s crew holds this door now. The Hall inside is still open.']]); } catch (e) {} evn('guard:talk:' + o); }); evn('guard:' + o); }
  function paint() { clear(); var k = room(), o = holder(); if (!o) return;
    if (k === 'town') { var D = (C2W.doors && C2W.doors.arcade && C2W.doors.arcade.at) || [2180, 3352];
      decal('ahGlow', D[0] - 190, D[1] - 230, 380, 260, 5, pGlow(o));
      decal('ahBanner', D[0] - 200, D[1] - 150, 100, 100, 60, pBanner(o));
      decal('ahSign', D[0] + 96, D[1] - 112, 130, 54, 60, pSign(o, 1));
      decal('ahSkid', D[0] - 150, D[1] + 10, 300, 90, 6, pSkid);
      decal('ahLit', D[0] - 260, D[1] + 30, 180, 70, 6, pLitter);
      frontGuard(o, D); }
    if (k === 'arcade') {
      decal('ahRope', LINE - 30, 170, 60, 680, 100 + 820, pRope(o));
      decal('ahSign2', LINE - 65, 196, 130, 54, 100 + 860, pSign(o));
      decal('ahLit2', 760, 760, 180, 70, 6, pLitter);
      /* no townsfolk are added here: Ch2 citizens are fixed residents and the arcade has none of its own before the boss (GGD-388 E) */ }
    evn('paint:' + k + ':' + o); }
  /* the calm crew of the arcade (FFF_DSP.CALM rows for 'arcade') become the holder's posted crew at the rope */
  var ORIG = null;
  function calmRows() { var D = root.FFF_DSP; if (!D || !D.CALM) return []; return D.CALM.filter(function (c) { return c[0] === 'arcade'; }); }
  function swapCalm() { var rows = calmRows(), o = holder(); if (!rows.length) return; if (!ORIG) ORIG = rows.map(function (c) { return c.slice(3, 7); });
    rows.forEach(function (c, i) { var b = ORIG[i]; if (o && i < 2) { c[3] = GUARD[o]; c[4] = POSTS[i][0]; c[5] = POSTS[i][1]; c[6] = CREWL[o][i]; } else { c[3] = b[0]; c[4] = b[1]; c[5] = b[2]; c[6] = b[3]; } }); }
  /* inside, only the Hall opens: the other stalls sit past the rope */
  function spots() { try { var D = INT[C2R.arcade]; if (!D || !D.spots) return; if (holder()) D.spots = D.spots.filter(function (q) { return !/^nq_gs_n[234]$/.test(q.id); }); } catch (e) {} }
  var popH = c2Pop; c2Pop = function () { try { swapCalm(); } catch (e0) {} var r = popH.apply(this, arguments); try { if (room() === 'arcade') { spots(); if (typeof tagsBuild === 'function') tagsBuild(); } paint(); } catch (e) { evn('err:pop:' + (e && e.message)); } return r; };
  /* the soft block: walking into the rope stops Ryo and says why (never a silent wall) */
  var sayT = 0;
  if (typeof c2Frame === 'function') { var frH = c2Frame; c2Frame = function () { var r = frH.apply(this, arguments); try { var o; if (room() === 'arcade' && W.ryo && W.ryo.x > LINE - 18 && (o = holder()) && !W.cut && !W.dgFight) {
        W.ryo.x = LINE - 34; W.path = []; W.ryo.v = 0; try { place(W.ryo, 0); } catch (e1) {}
        var t = Date.now(); if (!W.dlg && t - sayT > 2500) { sayT = t; evn('rope:' + o); tk([['', '<p class="dim">A red rope and a sign in ' + NAME[o] + '\u2019s colours: CREW ONLY.</p>'], ['aoi', '{quiet}The street\u2019s theirs now. The Hall\u2019s still open.{/quiet}']]); } } } catch (e) {} return r; }; }
  evn('on');
  } catch (eAll) { try { root.__AHELDH_ERR = (eAll && eAll.stack) || String(eAll); ev('world:aheldh:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})(window);
/* AHELD_END */
/* GGD-388 F/G: after the boss no hostile crew is left inside the arcade. Once the arcade is sealed (seal_arcade) or Nails is beaten (SAVE.mb.mb2_arcade / beaten), the arcade crew
 * lm_arcade_0-6 (the two patrols, the four Hall posts and the Toll Lookout) are marked down before the room is populated, in a real save as well as the BKIT after_boss save (naFlags). */
(function (root) { try { if (typeof c2LmPop !== 'function' || typeof c2S !== 'function') return; var lp0 = c2LmPop, KEYS = ['lm_arcade_0', 'lm_arcade_1', 'lm_arcade_2', 'lm_arcade_3', 'lm_arcade_4', 'lm_arcade_5', 'lm_arcade_6'];
  function nailsDown() { try { var S = c2S(); if (S.e && S.e.seal_arcade) return true; if (SAVE.mb && SAVE.mb.mb2_arcade) return true; return typeof beaten === 'function' && !!beaten('mb2_arcade'); } catch (e) { return false; } }
  root.FFF_NADOWN = { keys: KEYS, on: nailsDown };
  c2LmPop = function (k) {
    try { if (k === 'arcade' && nailsDown()) { var f = c2S().f; KEYS.forEach(function (q) { f[q] = 1; }); } } catch (e) { try { ev('world:nadown:err:' + (e && e.message)); } catch (e3) {} }
    var r = lp0.apply(this, arguments);
    try { if (k === 'arcade' && nailsDown()) { var gone = 0; W.dgF = (W.dgF || []).filter(function (g) { if (g && KEYS.indexOf(g.key) >= 0) { gone++; try { if (g.skCone) g.skCone.remove(); g.s.el.remove(); } catch (e) {} try { var H = root.FFF_HPC; if (H && H.posts) H.posts = H.posts.filter(function (q) { return q !== g; }); } catch (e2) {} return false; } return true; }); if (gone) ev('world:nadown:' + gone); } } catch (e) {}
    return r; }; } catch (e0) {} })(window);
/* LIFT_BEGIN (GGD-384, Erik Dec 14, 2026): Masa's depot stakes, "The Lift", on EVERY route (docs/BUILDING_STANDARD.md section 19, items 1-9).
 * Masa runs night freight up the lift to the Tower roof ("Up. Always up."). Same pattern as Ch1's hush (LIB_HUSH / HUSH_BOSS {hpPerLost 5, freeAt 2}).
 *  FAIL (a shipment goes up, live, with a line and a chip bump): a Rider patrol in a dock room (yard, loading bay, crate stacks, bike bay) spots Ryo
 *       and gives chase (once per room); Ryo loses or runs from a depot fight; Nails route: a Night Run let pass or lost. Each = Masa +5 HP, cap 2;
 *       at 2 Masa takes a free opening move (ctx.foeOpen).
 *  EARN (clean win, path-neutral, t2447u): a depot fight won without a knockdown (Ryo's side never at 25% HP or lower) OR within 4 rounds; a back
 *       strike also counts, never the only way. Each stopped = Ryo +2 Spirit in Masa's fight (cap +6); 3 stopped = one free redraw.
 *  COOL (themed, path-free, t2445u): the yard lamp breaker on the bike bay's back wall. One pull: one shipment comes back down (at 0, the next is held).
 *  No bond path, bond quest step or Alley Cat is read anywhere here. Save: c2S().e.lift {up, stop, spot, brk, hold}, every field defaults to 0. */
(function (root) { 'use strict';
  var DP = root.FFF_DEP356; if (!DP) return;
  var LIFT_CAP = 2, LIFT_SP_CAP = 6, LIFT = { hp: 5, sp: 2, redrawAt: 3, stopMax: 3, rounds: 4, kd: 0.25 };
  var DOCK = { dyard: 'the yard', dbay: 'the loading bay', dbike: 'the bike bay' };
  var BRK = { room: 'dbike', r: [980, 110, 1070, 262], at: [1025, 290], face: 3, box: [990, 110, 72, 104] }; /* bike bay back wall, right of the loft door (r 775-887) and clear of the wall lamp, on walkable ground y 400 */
  var L = root.FFF_LIFT = { v: 1, CAP: LIFT_CAP, SP_CAP: LIFT_SP_CAP, N: LIFT, BRK: BRK, DOCK: DOCK };
  function lv(k) { try { ev('world:lift:' + k); } catch (e) {} }
  function E() { var S = c2S(); S.e = S.e || {}; return S.e; }
  function ST() { var e = E(); if (!e.lift || typeof e.lift !== 'object') e.lift = {}; var s = e.lift; s.up = Math.max(0, Math.min(LIFT_CAP, s.up | 0)); s.stop = Math.max(0, Math.min(LIFT.stopMax, s.stop | 0)); if (!s.spot || typeof s.spot !== 'object') s.spot = {}; return s; }
  L.ST = ST;
  function on() { try { return (typeof chN !== 'function' || chN() === 2) && !E().seal_depot; } catch (e) { return false; } }
  function room() { try { return DP.room(); } catch (e) { return null; } }
  function inDep(k) { try { return !!DP.inDep(k == null ? room() : k); } catch (e) { return false; } }
  function live() { return on() && inDep(); }
  function sv() { try { save(); } catch (e) {} }
  function snd(n, g) { try { AU.play(n, { gain: g == null ? 0.5 : g }); } catch (e) {} }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy || W.ambOn || W.opnOn); }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { lv('err:later:' + (e && e.message)); } }, ms); }
  function talk(lines, done) { W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (e) {} scene(null, lines, function () { W.dlg = false; if (done) try { done(); } catch (e) { lv('err:done:' + (e && e.message)); } }); }
  /* one in-the-moment line (the comment bubble), retried until the world is free so it never lands on top of a fight or a scene */
  /* queued until the world is free (after a fight: results, XP, level-up cards); retried until the bubble really shows the line, up to ~45 s */
  var SAYQ = [], sayT = 0;
  function sayTxt(lines) { var t = (lines && lines[0] && lines[0][1]) || ''; return String(t).replace(/<[^>]*>/g, '').slice(0, 14); }
  function sayPump() { sayT = 0; if (!SAYQ.length) return; var q = SAYQ[0]; q.n++; if (q.n > 75) { SAYQ.shift(); lv('say:drop'); if (SAYQ.length) sayT = later(600, sayPump); return; }
    if (busy() || typeof comment !== 'function' || !inDep()) { sayT = later(600, sayPump); return; }
    try { comment(q.lines); } catch (e) {}
    later(250, function () { var box = document.getElementById('wcomment'), ok = !!(box && box.textContent && box.textContent.replace(/\u2060/g, '').indexOf(sayTxt(q.lines).replace(/\u2060/g, '')) >= 0);
      if (ok) { SAYQ.shift(); lv('say:shown'); sayT = later(2600, sayPump); } else if (!sayT) sayT = later(600, sayPump); }); }
  function say(lines) { if (on() && !E().seal_depot) { lv('say:raid-cut'); return; } /* MASA-ALARM-RAID: old Lift barks cut */ SAYQ.push({ lines: lines, n: 0 }); if (SAYQ.length > 3) SAYQ.splice(0, SAYQ.length - 3); if (!sayT) sayT = later(SAYQ.length > 1 ? 1200 : 80, sayPump); }
  function pick(a) { return a[(ST().up + ST().stop + (Date.now() >> 10)) % a.length]; }

  /* ================= the counter ================= */
  var SHIP_SAY = {
    dock: [[['aoi', 'They saw us. Somebody\u2019s on the radio. A load just went up the lift.']], [['aoi', 'Spotted. Hear the chain? That\u2019s a crate going up to the Tower.']]],
    chase: [[['aoi', 'They got clear and called it in. Another load\u2019s going up. Up. Always up.']], [['ryo', 'Tch. Fine. Send your stupid box. I\u2019m coming up after it.']]],
    run: null };
  function liftShip(why, who) { var s = ST();
    if (s.hold) { s.hold = 0; sv(); lv('ship:held:' + why); hud(true); say([['aoi', 'They tried to send one up. The lift\u2019s dead on the breaker. It never moved.']]); return s.up; }
    if (s.up >= LIFT_CAP) { lv('ship:cap:' + why); return s.up; }
    s.up++; sv(); lv('ship:' + why + ':' + s.up); hud(true); snd('alert', 0.35); liftBeat();
    var line = why === 'run' ? [['aoi', (who || 'He') + '\u2019s on the six-oh-five. The lift took him. Up. Always up.']] : pick(SHIP_SAY[why] || SHIP_SAY.chase);
    if (s.up >= LIFT_CAP) line = line.concat([['aoi', 'That\u2019s two up the lift. Masa\u2019s fed, Ryo. He\u2019ll swing first.']]);
    say(line); return s.up; }
  function liftBeat() { try { if (on() && !E().seal_depot) return; /* MASA-ALARM-RAID: old Lift beat cut */ var w = document.getElementById('world'); if (!w) return; css(); var d = document.createElement('div'); d.className = 'liftbeat';
      d.innerHTML = '<i></i><span>A LOAD GOES UP THE LIFT</span>'; w.appendChild(d); lv('beat');
      if (d.animate) { var a = d.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.15 }, { opacity: 1, transform: 'translateY(-10px)', offset: 0.75 }, { opacity: 0, transform: 'translateY(-34px)' }], { duration: 2600, fill: 'forwards' }); a.onfinish = function () { d.remove(); }; } else later(2600, function () { d.remove(); }); } catch (e) {} }
  var STOP_SAY = [[['ryo', 'Not tonight, pal. Your boss can carry his own boxes.']], [['ryo', 'That load ain\u2019t going anywhere. Neither are you.']], [['ryo', 'Tell Masa his freight\u2019s running late. Real late.']]];
  function liftStop(how) { var s = ST(); if (s.stop >= LIFT.stopMax) { lv('stop:max:' + how); return s.stop; }
    s.stop++; sv(); lv('stop:' + how + ':' + s.stop); hud(true); snd('pickup', 0.45);
    var line = STOP_SAY[(s.stop - 1) % STOP_SAY.length]; if (s.stop >= LIFT.redrawAt) line = line.concat([['aoi', 'Three loads stopped. He\u2019s short-handed now. Make him feel it.']]);
    say(line); return s.stop; }
  L.ship = liftShip; L.stop = liftStop;
  /* clean win (t2447u): no knockdown OR within N rounds; a back strike is one way to count */
  var KD = C2CW; /* the shared clean win (C2CW_BEGIN): c2CleanWin(win, st0, c) */
  function kdStart() { c2CwStart(); } function kdStop() { c2CwStop(); }
  function liftClean(win, st0, c) { var r = c2CleanWin(win, st0, c); L.last = C2CW.last; return r; }
  L.clean = liftClean; L.KD = KD;
  function depKeys(c) { var ks = c ? (c.dgks || (c.dgk ? [c.dgk] : [])) : []; return ks.filter(function (k) { return /^(dp356_|ns_)/.test(String(k)); }); }
  var HOT = {};

  /* ================= the boss fight: HP, the free move, Spirit, the recap ================= */
  function liftBossCtx(ctx) { var s = ST(); ctx.liftHp = LIFT.hp * s.up; ctx.liftStop = s.stop; if (s.up >= LIFT_CAP) ctx.foeOpen = 1; lv('boss:' + s.up + ':' + s.stop + ':+' + ctx.liftHp + (ctx.foeOpen ? ':free' : '')); return ctx; }
  function liftPst(pst) { try { if (!pst || !on()) return pst; var n = ST().stop; if (n) pst.spPlus = (pst.spPlus | 0) + Math.min(LIFT_SP_CAP, n * LIFT.sp); if (n >= LIFT.redrawAt) pst.freeDisc = Math.max(pst.freeDisc | 0, 1); } catch (e) {} return pst; }
  root.liftPst = liftPst;
  var NUMW = ['No', 'One', 'Two', 'Three'];
  function liftRecap(done) { var s = ST(), up = s.up, st = s.stop, L1;
    if (!up && !st) L1 = [['aoi', 'Nothing went up the lift tonight. Nothing came home, either. It\u2019s just him.']];
    else if (!up) L1 = [['aoi', 'Nothing went up the lift tonight. ' + NUMW[st] + (st === 1 ? ' load' : ' loads') + ' stopped cold. He\u2019ll feel every one.']];
    else L1 = [['aoi', NUMW[up] + (up === 1 ? ' load' : ' loads') + ' went up the lift tonight.' + (st ? ' ' + NUMW[st] + ' never made it.' : '') + (up >= LIFT_CAP ? ' He\u2019s fed, Ryo. He\u2019ll swing first.' : ' He\u2019s a little stronger for it.')]];
    var n = [];
    n.push(up ? up + ' up: Masa +' + (LIFT.hp * up) + ' HP' + (up >= LIFT_CAP ? ', free opening move' : '') : '0 up: Masa as he is');
    n.push(st ? st + ' stopped: Ryo +' + Math.min(LIFT_SP_CAP, st * LIFT.sp) + ' Spirit' + (st >= LIFT.redrawAt ? ', 1 free redraw' : '') : '0 stopped');
    var lines = L1.concat([['', '<p class="dim">THE LIFT \u00b7 ' + n.join(' \u00b7 ') + '</p>'], ['ryo', up >= LIFT_CAP ? 'So he gets a free swing. Whatever. He only gets one.' : 'Good. Forklift guy\u2019s been coasting all night. My turn.']]);
    lv('recap:' + up + ':' + st); talk(lines, done); }
  L.recap = liftRecap;
  var RECAP = 0;
  if (typeof fight === 'function') { var fg0 = fight; fight = function (grp, boss, ctx) { var self = this, args = arguments;
      try { if (ctx && on() && ctx.s2k === 's2_sh') { liftBossCtx(ctx); if (!RECAP && !W.dlg && E().seal_depot) { RECAP = 1; liftRecap(function () { fg0.apply(self, args); }); return; } /* MASA-ALARM-RAID: no Lift recap before Masa */ }
        else if (ctx && depKeys(ctx).length && on()) kdStart(); } catch (e) { lv('err:fight:' + (e && e.message)); }
      return fg0.apply(this, arguments); }; }
  var U0 = root.FFF_UI; if (U0 && typeof U0.startMatch === 'function') { var sm0 = U0.startMatch; U0.startMatch = function (me, story) { var r = sm0.apply(this, arguments);
      try { var c = story && story.ctx; if (c && c.s2k === 's2_sh' && c.liftHp && U0.ST && U0.ST.b && U0.ST.b.grp && !U0.ST.b.liftB) { var b = U0.ST.b, g = b.grp.filter(function (q) { return q && q.ch === 'mb2_depot'; })[0] || b.grp[0];
          b.liftB = 1; /* GG-241: lift crates no longer add hidden HP to Masa */ lv('hp:' + g.max + ':+' + c.liftHp); if (typeof U0.render === 'function') try { U0.render(false); } catch (eR) {} } } catch (e) { lv('err:hp:' + (e && e.message)); } return r; }; }
  /* the fight result (c2Back is every Ch2 dungeon fight's end; st0.rounds / endHp are written by backToMap) */
  if (typeof c2Back === 'function') { var cb0 = c2Back; c2Back = function (win, st0) { var r = cb0.apply(this, arguments);
      try { var c = (st0 && st0.ctx) || {}, ks = depKeys(c); if (ks.length && on()) { kdStop(); var w = !!win && !(st0 && st0.escaped), hot = ks.some(function (k) { return HOT[k]; }); ks.forEach(function (k) { delete HOT[k]; });
          if (w) { if (liftClean(w, st0, c)) liftStop(c.nsrun ? 'run' : 'fight'); else lv('win:messy:' + ks[0] + ':' + JSON.stringify(L.last)); }
          else if (!c.nsrun && !hot) liftShip('chase'); } } catch (e) { lv('err:back:' + (e && e.message)); }
      return r; }; }
  /* spotted on the dock (a patrol goes from "!" to the chase) and the Nails route's Night Runs */
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uev0 = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uev0.apply(this, arguments);
      try { var m; if (typeof k === 'string' && k.indexOf('world:') === 0) {
          if ((m = /^world:chase:run:(dp356_(d[a-z]+)_\d+)/.exec(k)) && live() && DOCK[m[2]]) { var s = ST(); if (!s.spot[m[2]]) { s.spot[m[2]] = 1; HOT[m[1]] = 1; liftShip('dock'); } }
          else if ((m = /^world:ns:run:taken:([A-Za-z]+)/.exec(k)) && on()) liftShip('run', m[1]); } } catch (e) {}
      return r; }; }

  /* ================= the yard lamp breaker (bike bay, themed path-free cool-off) ================= */
  function brkDraw(cv, down) { var g = cv.getContext('2d'), w = cv.width, h = cv.height; g.clearRect(0, 0, w, h);
    g.fillStyle = '#2b2b2e'; g.fillRect(w * 0.44, 0, w * 0.12, h * 0.16); /* conduit up into the ceiling */
    var x = 6, y = h * 0.14, bw = w - 12, bh = h * 0.8; var gr = g.createLinearGradient(x, 0, x + bw, 0); gr.addColorStop(0, '#5d6268'); gr.addColorStop(0.5, '#7b8087'); gr.addColorStop(1, '#4c5056'); g.fillStyle = gr; g.fillRect(x, y, bw, bh);
    g.strokeStyle = '#1d1e21'; g.lineWidth = 3; g.strokeRect(x, y, bw, bh); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.strokeRect(x + 6, y + 18, bw - 12, bh - 24);
    for (var i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#1d1e21' : '#e8b62a'; g.beginPath(); g.moveTo(x + i * bw / 6, y); g.lineTo(x + (i + 1) * bw / 6, y); g.lineTo(x + (i + 0.5) * bw / 6, y + 12); g.lineTo(x + (i - 0.5) * bw / 6, y + 12); g.closePath(); g.fill(); }
    g.fillStyle = '#e9e1cf'; g.fillRect(x + 12, y + 24, bw - 24, 15); g.fillStyle = '#2a2420'; g.font = '700 11px "Hiragino Sans","Noto Sans JP",sans-serif'; g.textAlign = 'center'; g.fillText('\u69cb\u5185\u706f', w / 2, y + 36);
    var px = w / 2, py = y + bh * 0.62; g.fillStyle = '#2a2b2f'; g.fillRect(px - 9, py - 24, 18, 48);
    var a = down ? 0.9 : -0.9, ex = px + Math.sin(a) * 4, ey = py + (down ? 22 : -22); g.strokeStyle = '#c9ccd1'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke();
    g.fillStyle = '#c3242c'; g.beginPath(); g.arc(ex, ey, 7, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(ex - 2, ey - 2, 2.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = down ? '#3a1414' : '#ff5a3a'; g.beginPath(); g.arc(x + bw - 14, y + bh - 12, 4, 0, Math.PI * 2); g.fill(); }
  var BEL = null;
  function brkProp() { var want = on() && room() === BRK.room; if (!want) { if (BEL && BEL.parentNode) BEL.remove(); BEL = null; return; }
    var host = (typeof layer !== 'undefined' && layer) || document.getElementById('wimap'); if (!host) return;
    if (BEL && BEL.isConnected && BEL.parentNode === host) { if ((BEL.dataset.down === '1') !== !!ST().brk) { brkDraw(BEL, !!ST().brk); BEL.dataset.down = ST().brk ? '1' : '0'; } return; }
    if (BEL && BEL.parentNode) BEL.remove(); var b = BRK.box, cv = document.createElement('canvas'); cv.width = b[2]; cv.height = b[3]; cv.className = 'liftbrk'; cv.style.cssText = 'position:absolute;left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;pointer-events:none;z-index:' + (100 + b[1]) + ';filter:drop-shadow(0 3px 2px rgba(0,0,0,.45))';
    brkDraw(cv, !!ST().brk); cv.dataset.down = ST().brk ? '1' : '0'; host.appendChild(cv); BEL = cv; lv('brk:prop'); }
  function brkSpot() { var D = INT[C2R[BRK.room]]; if (!D || !D.spots) return; D.spots = D.spots.filter(function (q) { return q.id !== 'lift_brk'; });
    if (on()) D.spots.push({ id: 'lift_brk', r: BRK.r.slice(), at: BRK.at.slice(), face: BRK.face, lab: 'Look' });
    try { if (typeof glintQuiet === 'function') glintQuiet(D.id, ['lift_brk']); } catch (e) {} }
  function brkDim() { var w = document.getElementById('world'); if (!w) return; var d = document.createElement('div'); d.className = 'liftdim'; d.style.cssText = 'position:absolute;inset:0;z-index:418;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,rgba(4,6,12,.55),rgba(2,3,8,.86));opacity:0';
    w.appendChild(d); if (d.animate) { var a = d.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 5200, fill: 'forwards' }); a.onfinish = function () { d.remove(); }; } else later(5200, function () { d.remove(); }); }
  function liftBreaker() { var s = ST();
    if (s.brk) { lv('brk:spent'); talk([['', 'The lever\u2019s down and taped over. Somebody switched the lift onto a spare line.'], ['ryo', 'Figures. Masa\u2019s guys only fix stuff when it\u2019s bad for me.']]); return true; }
    s.brk = 1; var back = s.up > 0; if (back) s.up--; else s.hold = 1; sv(); lv('brk:pull:' + (back ? 'down' : 'hold') + ':' + s.up);
    try { var NS = root.FFF_NS; if (NS && NS.heat && NS.setHeat && E().run_fac === 'arc' && NS.heat() > 0) NS.setHeat(NS.heat() - 1, 'breaker'); } catch (e) {}
    snd('clash', 0.55); brkDim(); brkProp(); hud(true);
    talk([['', 'A gray breaker box under the \u69cb\u5185\u706f sign. Yard lamps. Ryo hauls the lever down. The floods die with a thunk, and somewhere up the shaft the lift chain grinds to a stop.'],
      ['ryo', 'Lights out. Even Masa can\u2019t count what he can\u2019t see.'],
      ['aoi', back ? 'The last load\u2019s coming back down. That\u2019s one he doesn\u2019t get.' : 'Nothing\u2019s up there yet. Whatever they load next goes nowhere.']]);
    return true; }
  L.breaker = liftBreaker;
  if (typeof c2Act === 'function') { var act0 = c2Act; c2Act = function (a) { try { if (a === 'lift_brk' && on() && room() === BRK.room) { if (!busy()) liftBreaker(); return; } } catch (e) { lv('err:act:' + (e && e.message)); } return act0.apply(this, arguments); }; }
  var glOk = 0; function glintUp() { if (glOk || typeof glintReg !== 'function' || typeof glintAt !== 'function') return; glOk = 1;
    glintReg('lift', function () { if (!on() || room() !== BRK.room || ST().brk) return; glintAt(BRK.box[0] + BRK.box[2] - 10, BRK.box[1] + 30, 'look', 'lift:brk'); }); }

  /* ================= the chip: LIFT (teal crates, 0-2) / STOPPED (gold, 0-3), under the Night Shift Heat chip when that one shows ================= */
  function css() { if (document.getElementById('liftCss')) return; var st = document.createElement('style'); st.id = 'liftCss'; st.textContent = [
    '#liftStk{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 134px);z-index:420;pointer-events:none;display:none;align-items:center;gap:7px;font:800 11px/1 system-ui,sans-serif;color:#f4ead2;background:linear-gradient(rgba(34,26,24,.94),rgba(16,12,12,.94));border-radius:13px;padding:6px 9px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px #1f7a72}',
    '#liftStk.on{display:flex}#liftStk.lo{top:calc(env(safe-area-inset-top,0px) + 164px)}#liftStk b{font-size:7.5px;letter-spacing:.12em;color:#8fe3d6;margin-right:1px}',
    '#liftStk .g{display:flex;gap:3px;align-items:center}#liftStk .sep{width:1px;height:14px;background:rgba(255,255,255,.18)}',
    '#liftStk i{display:block;width:9px;height:9px;border-radius:50%;background:#4a3f3a;box-shadow:inset 0 0 0 1px rgba(0,0,0,.55);transition:background .2s,box-shadow .2s}',
    '#liftStk i.cr{width:12px;height:10px;border-radius:2px}#liftStk i.cr.on{background:linear-gradient(#5fd3c4,#1f7a72);box-shadow:0 0 6px rgba(31,200,180,.7)}',
    '#liftStk i.sp.on{background:linear-gradient(#ffe9a0,#e8a828);box-shadow:0 0 6px rgba(232,168,40,.8)}',
    '#liftStk.bump{animation:liftBump .5s ease-out}@keyframes liftBump{0%{transform:scale(1)}35%{transform:scale(1.2)}100%{transform:scale(1)}}',
    '#world:has(> #liftStk.on) #wcomment{top:calc(env(safe-area-inset-top,0px) + 178px)!important}',
    '.liftbeat{position:absolute;right:10px;top:calc(env(safe-area-inset-top,0px) + 196px);z-index:421;pointer-events:none;display:flex;align-items:center;gap:7px;padding:5px 9px;border-radius:10px;background:rgba(10,22,22,.82);box-shadow:inset 0 0 0 1.5px #1f7a72;font:800 9px/1 system-ui,sans-serif;letter-spacing:.1em;color:#bff3ea}',
    '.liftbeat i{display:block;width:16px;height:13px;border-radius:2px;background:linear-gradient(#5fd3c4,#1f7a72);box-shadow:0 0 8px rgba(31,200,180,.8),inset 0 0 0 1px rgba(0,0,0,.4)}',
    '#world:has(> .liftbeat) #wcomment{top:calc(env(safe-area-inset-top,0px) + 228px)!important}',
    '@media (prefers-reduced-motion:reduce){#liftStk.bump{animation:none}}'].join(''); document.head.appendChild(st); }
  var CHIP = null, lastSig = '', lastOn = null;
  function liftHud(bump) { try { var show = false; /* MASA-ALARM-RAID: replaced by #dpHud */
      if (!CHIP || !CHIP.isConnected) { if (!show) return; css(); var host = document.getElementById('world') || document.body; CHIP = document.createElement('div'); CHIP.id = 'liftStk'; CHIP.setAttribute('aria-label', 'The Lift'); host.appendChild(CHIP); lastSig = ''; lastOn = null; }
      var s = ST(), sig = s.up + ':' + s.stop; if (sig !== lastSig) { lastSig = sig;
        CHIP.innerHTML = '<b>LIFT</b><span class="g">' + [0, 1].map(function (i) { return '<i class="cr' + (i < s.up ? ' on' : '') + '"></i>'; }).join('') + '</span><span class="sep"></span><b>STOPPED</b><span class="g">' + [0, 1, 2].map(function (i) { return '<i class="sp' + (i < s.stop ? ' on' : '') + '"></i>'; }).join('') + '</span>'; }
      var hc = document.getElementById('nsHeat'); CHIP.classList.toggle('lo', !!(hc && hc.classList.contains('on')));
      if (show !== lastOn) { lastOn = show; CHIP.classList.toggle('on', show); }
      if (bump && show && CHIP.animate) { CHIP.classList.remove('bump'); void CHIP.offsetWidth; CHIP.classList.add('bump'); } } catch (e) { lv('err:hud:' + (e && e.message)); } }
  function hud(b) { liftHud(b); }
  L.hud = liftHud;
  if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { if (room() === BRK.room) { brkSpot(); if (typeof tagsBuild === 'function') tagsBuild(); } brkProp(); hud(); } catch (e) { lv('err:pop:' + (e && e.message)); } return r; }; }
  var lastK = null, hudT = 0; if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function () { var r = fr0.apply(this, arguments); try { var k = room(), t = Date.now(); if (k !== lastK) { lastK = k; hud(); brkProp(); } else if (t - hudT > 100) { hudT = t; if (inDep(k)) hud(); } glintUp(); } catch (e) {} return r; }; }
  lv('ready');
})(window);
/* LIFT_END */
/* NA_BEGIN (GGD-384, Erik Dec 14, 2026): Nails' arcade stakes, "The Toll", on EVERY route where the arcade is hostile (neo, dep, bat and solo; on the arc route Nails is Ryo's patron and nothing raids the arcade).
 * Nails collects a toll on every slip. FAIL (live, line + chip bump): a street post or punk in the arcade spots Ryo (once per post per visit), starts a front fight, or Ryo loses / runs from one = TOLL +1 (0-3).
 *  EARN (clean win, path-neutral, c2CleanWin: no knockdown, or within 4 rounds, or a back strike): an arcade fight won clean = TOLL -1 and CLEAN WINS +1 (0-3).
 *  COOL (themed, path-free): the toll box by the gashapon. Tap it, pay 100 yen, one toll off (short on yen: "Can't pay, can't pass").
 *  BOSS (capped, recoverable): Nails +5 HP per toll (cap 2 = +10); Booth Punks join: 1 toll = one on round 3, 2 = one on round 2, 3 = two on round 2 and Nails opens (never past 3 foes);
 *  each clean win = Ryo +2 Spirit (cap +6), 3 clean = one free redraw. Aoi recaps right before Nails. Save: c2S().e.nat {toll, clean, seen, box, rc}, every field defaults to 0.
 *  No bond path, bond step or Alley Cat is read anywhere here. Toll Lookout (prep/ggd388_enemies/toll_lookout): NOT wired (needs a full enemy registry, sprites, battle clips and portraits). */
(function (root) { 'use strict';
  var NA_CAP = 3, NA_HP_CAP = 2, NA_SP_CAP = 6, NA = { hp: 5, sp: 2, redrawAt: 3, fee: 100, rounds: 4 };
  var BOX = { room: 'arcade', draw: [828, 206, 68, 106], r: [812, 250, 912, 340], at: [862, 356], face: 3, foot: [836, 272, 892, 314] }; /* beside the gashapon (block 748-800), on the floor in front of the shop front, clear of the toll booth counter (540-740) */
  var T = root.FFF_NA = { v: 1, CAP: NA_CAP, HP_CAP: NA_HP_CAP, SP_CAP: NA_SP_CAP, N: NA, BOX: BOX };
  function nv(k) { try { ev('world:toll:' + k); } catch (e) {} }
  function E() { var S = c2S(); S.e = S.e || {}; return S.e; }
  function ST() { var e = E(); if (!e.nat || typeof e.nat !== 'object') e.nat = {}; var s = e.nat; s.toll = Math.max(0, Math.min(NA_CAP, s.toll | 0)); s.clean = Math.max(0, Math.min(NA_CAP, s.clean | 0)); if (!s.seen || typeof s.seen !== 'object') s.seen = {}; return s; }
  T.ST = ST;
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function on() { try { var e = E(); return (typeof chN !== 'function' || chN() === 2) && !e.seal_arcade && e.run_fac !== 'arc'; } catch (e2) { return false; } }
  function live() { return on() && room() === 'arcade'; }
  function sv() { try { save(); } catch (e) {} }
  function snd(n, g) { try { AU.play(n, { gain: g == null ? 0.5 : g }); } catch (e) {} }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy || W.ambOn || W.opnOn); }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { nv('err:later:' + (e && e.message)); } }, ms); }
  function talk(lines, done) { W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (e) {} scene(null, lines, function () { W.dlg = false; if (done) try { done(); } catch (e) { nv('err:done:' + (e && e.message)); } }); }
  var SAYQ = [], sayT = 0;
  function sayTxt(lines) { var t = (lines && lines[0] && lines[0][1]) || ''; return String(t).replace(/<[^>]*>/g, '').slice(0, 14); }
  function sayPump() { sayT = 0; if (!SAYQ.length) return; var q = SAYQ[0]; q.n++; if (q.n > 75) { SAYQ.shift(); if (SAYQ.length) sayT = later(600, sayPump); return; }
    if (busy() || typeof comment !== 'function' || room() !== 'arcade') { sayT = later(600, sayPump); return; }
    try { comment(q.lines); } catch (e) {}
    later(250, function () { var box = document.getElementById('wcomment'), ok = !!(box && box.textContent && box.textContent.replace(/\u2060/g, '').indexOf(sayTxt(q.lines).replace(/\u2060/g, '')) >= 0);
      if (ok) { SAYQ.shift(); sayT = later(2600, sayPump); } else if (!sayT) sayT = later(600, sayPump); }); }
  function say(lines) { SAYQ.push({ lines: lines, n: 0 }); if (SAYQ.length > 3) SAYQ.splice(0, SAYQ.length - 3); if (!sayT) sayT = later(SAYQ.length > 1 ? 1200 : 80, sayPump); }

  /* ================= the counter ================= */
  var TOLL_SAY = {
    spot: [[['aoi', 'A booth man saw us. That\u2019s a toll on us. One Booth Punk will be waiting on Nails\u2019 round three.']], [['aoi', 'Spotted. The booths write it down. That\u2019s a toll we owe.']]],
    front: [[['aoi', 'They\u2019ll make us pay for that fight. Nails counts every toll.']]],
    lose: [[['aoi', 'That\u2019s another toll on us. Pay the box by the capsule machine or Nails collects in person.']]] };
  function tollUp(why, key) { var s = ST(); if (key) { if (s.seen[key]) { nv('toll:seen:' + why + ':' + key); return s.toll; } s.seen[key] = 1; }
    if (s.toll >= NA_CAP) { sv(); nv('toll:cap:' + why); return s.toll; }
    s.toll++; sv(); nv('toll:' + why + ':' + s.toll); hud(true); snd('alert', 0.35); tollBeat();
    var a = TOLL_SAY[why] || TOLL_SAY.lose; var line = a[(s.toll + s.clean) % a.length];
    if (s.toll >= NA_CAP) line = line.concat([['aoi', 'Three tolls owed. He\u2019ll open the fight with a free swing, Ryo. Pay the box.']]);
    say(line); return s.toll; }
  function tollBeat() { try { var w = document.getElementById('world'); if (!w) return; css(); var d = document.createElement('div'); d.className = 'natbeat'; d.innerHTML = '<i></i><span>THE BOOTH WRITES YOU UP</span>'; w.appendChild(d);
      if (d.animate) { var a = d.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.15 }, { opacity: 1, transform: 'translateY(-10px)', offset: 0.75 }, { opacity: 0, transform: 'translateY(-34px)' }], { duration: 2400, fill: 'forwards' }); a.onfinish = function () { d.remove(); }; } else later(2400, function () { d.remove(); }); } catch (e) {} }
  var CLEAN_SAY = [[['ryo', 'Tell Nails the toll booth\u2019s staff only. Rest of the night, he\u2019s short a man.']], [['ryo', 'Pay it yourself, pal. I\u2019m not the one with the broken nails.']], [['ryo', 'That one\u2019s off my book. Add it to yours.']]];
  function cleanUp(how) { var s = ST(); var had = s.toll; if (s.toll > 0) s.toll--; if (s.clean < NA_CAP) s.clean++; sv(); nv('clean:' + how + ':' + s.clean + ':' + s.toll); hud(true); snd('pickup', 0.45);
    var line = CLEAN_SAY[(s.clean - 1) % CLEAN_SAY.length]; if (s.clean >= NA.redrawAt) line = line.concat([['aoi', 'Three clean wins. His book is short. Make him feel it.']]); say(line); return s.clean; }
  T.toll = tollUp; T.clean1 = cleanUp;
  var KD = C2CW; /* the shared clean win (C2CW_BEGIN) */
  function naKeys(c) { var ks = c ? (c.dgks || (c.dgk ? [c.dgk] : [])) : []; return ks.filter(function (k) { return /^lm(door)?_arcade(_\d+)?$/.test(String(k)); }); }
  T.clean = function (win, st0, c) { var r = c2CleanWin(win, st0, c); T.last = C2CW.last; return r; };

  /* ================= the boss fight: HP, Booth Punks, the free move, Spirit, redraw, the recap ================= */
  function naBossCtx(ctx) { var s = ST(), n = Math.min(s.toll, NA_HP_CAP); ctx.naBoss = 1; ctx.naHp = NA.hp * n; ctx.naClean = s.clean;
    if (!ctx.joinIn && s.toll >= 1) ctx.joinIn = { id: 'c2_punk', round: s.toll >= 2 ? 2 : 3, n: s.toll >= 3 ? 2 : 1, nm: 'Booth Punk', line: (s.toll >= 3 ? 'Two Booth Punks step up' : 'A Booth Punk steps up') + ' on round ' + (s.toll >= 2 ? 2 : 3) + '.' };
    if (s.toll >= NA_CAP) ctx.foeOpen = 1; nv('boss:' + s.toll + ':' + s.clean + ':+' + ctx.naHp + (ctx.foeOpen ? ':free' : '')); return ctx; }
  function naPst(pst) { try { if (!pst || !on()) return pst; var n = ST().clean; if (n) pst.spPlus = (pst.spPlus | 0) + Math.min(NA_SP_CAP, n * NA.sp); if (n >= NA.redrawAt) pst.freeDisc = Math.max(pst.freeDisc | 0, 1); } catch (e) {} return pst; }
  root.naPst = naPst;
  var NUMW = ['No', 'One', 'Two', 'Three'];
  function naRecap(done) { var s = ST(), t = s.toll, c = s.clean, L1;
    if (!t && !c) L1 = [['aoi', 'Nothing owed, no clean wins yet. The booths never wrote us up. It\u2019s just him.'], ['mb2_arcade', 'Not a single toll owed. Hm. A quiet customer.']];
    else if (!t) L1 = [['aoi', 'Nothing owed. ' + NUMW[c] + (c === 1 ? ' clean win' : ' clean wins') + ' on our side. He\u2019ll feel every one.'], ['mb2_arcade', 'My book\u2019s short. Somebody\u2019s been busy.']];
    else L1 = [['aoi', 'Nails is owed ' + NUMW[t].toLowerCase() + (t === 1 ? ' toll.' : ' tolls.') + (c ? ' But we\u2019ve got ' + NUMW[c].toLowerCase() + (c === 1 ? ' clean win' : ' clean wins') + ' on our side.' : '') + (t >= NA_CAP ? ' He opens with a free swing.' : ' Booth Punks are waiting.')], ['mb2_arcade', (t >= 2 ? 'Two tolls you owe. My Booth Punks are counting.' : 'You owe me ' + t + ' toll. My booths wrote you up.')]];
    var n = []; var hp = NA.hp * Math.min(t, NA_HP_CAP);
    n.push(t ? t + ' owed: Nails +' + hp + ' HP, ' + (t >= NA_CAP ? 'two Booth Punks on round 2, free opening move' : 'a Booth Punk on round ' + (t >= 2 ? 2 : 3)) : '0 owed: Nails as he is');
    n.push(c ? c + ' clean wins: Ryo +' + Math.min(NA_SP_CAP, c * NA.sp) + ' Spirit' + (c >= NA.redrawAt ? ', 1 free redraw' : '') : '0 clean wins');
    var lines = L1.concat([['', '<p class="dim">THE TOLL \u00b7 ' + n.join(' \u00b7 ') + '</p>'], ['ryo', t >= NA_CAP ? 'He gets one free swing. Fine. He only gets one.' : 'Keep the change, Nails. I\u2019m here for the medallion.']]);
    /* a knocked-out Booth Punk from the fight just before still lies at Ryo's feet: clear plain KO bodies before the scene (boss bodies carry data-npc and stay) */
    try { [].forEach.call(document.querySelectorAll('.c2lie:not([data-npc])'), function (el) { el.classList.add('fade'); el.style.display = 'none'; }); } catch (e0) {}
    nv('recap:' + t + ':' + c); talk(lines, done); }
  T.recap = naRecap;
  if (typeof fight === 'function') { var fg0 = fight; fight = function (grp, boss, ctx) { var self = this, args = arguments;
      try { if (ctx && on() && ctx.mini === 'mb2_arcade' && ctx.c2lm === 'arcade') { naBossCtx(ctx); var s = ST(), sig = s.toll + ':' + s.clean; if (s.rc !== sig && !W.dlg) { s.rc = sig; sv(); naRecap(function () { fg0.apply(self, args); }); return; } }
        else if (ctx && on() && naKeys(ctx).length) c2CwStart(); } catch (e) { nv('err:fight:' + (e && e.message)); }
      return fg0.apply(this, arguments); }; }
  var U0 = root.FFF_UI; if (U0 && typeof U0.startMatch === 'function') { var sm0 = U0.startMatch; U0.startMatch = function (me, story) { var r = sm0.apply(this, arguments);
      try { var c = story && story.ctx; if (c && c.naBoss && c.naHp && U0.ST && U0.ST.b && U0.ST.b.grp && !U0.ST.b.naB) { var b = U0.ST.b, g = b.grp.filter(function (q) { return q && q.ch === 'mb2_arcade'; })[0] || b.grp[0];
          g.max = (g.max | 0) + c.naHp; g.hp = (g.hp | 0) + c.naHp; b.naB = 1; nv('hp:' + g.max + ':+' + c.naHp); if (typeof U0.render === 'function') try { U0.render(false); } catch (eR) {} } } catch (e) { nv('err:hp:' + (e && e.message)); } return r; }; }
  /* the fight result (c2Back is every Ch2 dungeon fight's end) */
  if (typeof c2Back === 'function') { var cb0 = c2Back; c2Back = function (win, st0) { var r = cb0.apply(this, arguments);
      try { var c = (st0 && st0.ctx) || {}, ks = naKeys(c); if (ks.length && on()) { c2CwStop(); var w = !!win && !(st0 && st0.escaped);
          if (w) { if (T.clean(w, st0, c)) cleanUp('fight'); else nv('win:messy:' + ks[0] + ':' + JSON.stringify(T.last)); }
          else tollUp('lose', ks[0]); } } catch (e) { nv('err:back:' + (e && e.message)); }
      return r; }; }
  /* the booths: HPC posts lm_arcade_N spot Ryo (the "!") or start a front fight */
  if (root.FFF_UI && typeof FFF_UI.ev === 'function') { var uev0 = FFF_UI.ev; FFF_UI.ev = function (k) { var r = uev0.apply(this, arguments);
      try { var m; if (typeof k === 'string' && k.indexOf('world:hpc:') === 0 && live()) {
          if ((m = /^world:hpc:spot:(lm_arcade_\d+)/.exec(k))) tollUp('spot', m[1]);
          else if ((m = /^world:hpc:fight:front:(lm_arcade_\d+)/.exec(k))) tollUp('front', m[1]); } } catch (e) {}
      return r; }; }

  /* ================= the toll box (themed, path-free cool-off) ================= */
  function boxDraw(cv, owed) { var g = cv.getContext('2d'), w = cv.width, h = cv.height; g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(w / 2 + 3, h - 6, w * 0.4, 6, 0, 0, 7); g.fill();
    g.fillStyle = '#2a2a2e'; g.fillRect(w / 2 - 6, h * 0.62, 12, h * 0.34); g.fillStyle = '#4a4a50'; g.fillRect(w / 2 - 14, h - 14, 28, 8); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(w / 2 - 6, h * 0.62, 2, h * 0.34);
    var x = 6, y = 6, bw = w - 12, bh = h * 0.66; var gr = g.createLinearGradient(x, y, x + bw, y); gr.addColorStop(0, '#a8222c'); gr.addColorStop(0.55, '#c93a42'); gr.addColorStop(1, '#7c161e'); g.fillStyle = gr; g.beginPath(); g.roundRect ? g.roundRect(x, y, bw, bh, 6) : g.rect(x, y, bw, bh); g.fill();
    g.lineWidth = 3; g.strokeStyle = '#1d0c10'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x + 4, y + 4, bw - 8, 4); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 4, y + bh - 8, bw - 8, 4);
    g.fillStyle = '#d4a63a'; g.fillRect(x + 4, y + 11, bw - 8, 3); g.fillRect(x + 4, y + bh - 14, bw - 8, 3);
    g.fillStyle = '#0c0608'; g.fillRect(w / 2 - 15, y + 17, 30, 5); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(w / 2 - 15, y + 22, 30, 1);
    g.fillStyle = '#efe6cf'; g.fillRect(x + 8, y + 28, bw - 16, 24); g.strokeStyle = '#3a2a20'; g.lineWidth = 1.2; g.strokeRect(x + 8.5, y + 28.5, bw - 17, 23);
    g.fillStyle = '#2a1a14'; g.font = '800 11px "Hiragino Sans","Noto Sans JP",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('\u901a\u884c\u6599', w / 2, y + 36); g.font = '900 10px system-ui,sans-serif'; g.fillStyle = '#a8222c'; g.fillText('\u00a5100', w / 2, y + 46);
    g.fillStyle = '#c9ccd1'; g.beginPath(); g.arc(w / 2, y + bh - 5, 0.1, 0, 7); g.fill(); g.fillStyle = '#d4a63a'; g.fillRect(w / 2 - 6, y + bh - 2, 12, 9); g.strokeStyle = '#d4a63a'; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, y + bh - 2, 4, Math.PI, 0); g.stroke();
    if (owed) { g.fillStyle = 'rgba(255,200,70,.9)'; g.beginPath(); g.arc(x + bw - 8, y + 10, 4, 0, 7); g.fill(); } }
  var BEL = null;
  function boxProp() { var want = on() && room() === BOX.room; if (!want) { if (BEL && BEL.parentNode) BEL.remove(); BEL = null; return; }
    var host = (typeof layer !== 'undefined' && layer) || document.getElementById('wimap'); if (!host) return; var owed = ST().toll > 0 ? 1 : 0;
    if (BEL && BEL.isConnected && BEL.parentNode === host) { if (BEL.dataset.owed !== String(owed)) { boxDraw(BEL, owed); BEL.dataset.owed = String(owed); } return; }
    if (BEL && BEL.parentNode) BEL.remove(); var b = BOX.draw, cv = document.createElement('canvas'); cv.width = b[2]; cv.height = b[3]; cv.className = 'natbox'; cv.style.cssText = 'position:absolute;left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;pointer-events:none;z-index:' + (100 + b[1] + b[3]) + ';filter:drop-shadow(0 3px 2px rgba(0,0,0,.45))';
    boxDraw(cv, owed); cv.dataset.owed = String(owed); host.appendChild(cv); BEL = cv; nv('box:prop'); }
  function boxSolid() { try { var D = INT[C2R[BOX.room]]; if (!D || !D.block) return; var has = D.block.some(function (q) { return q.na; }), want = on(); if (want && !has) { var q = BOX.foot.slice(); q.na = 1; D.block.push(q); D.G = null; } else if (!want && has) { D.block = D.block.filter(function (q) { return !q.na; }); D.G = null; } } catch (e) {} }
  function boxSpot() { var D = INT[C2R[BOX.room]]; if (!D || !D.spots) return; D.spots = D.spots.filter(function (q) { return q.id !== 'na_box'; });
    if (on()) D.spots.push({ id: 'na_box', r: BOX.r.slice(), at: BOX.at.slice(), face: BOX.face, lab: 'Look' });
    try { if (typeof glintQuiet === 'function') glintQuiet(D.id, ['na_box']); } catch (e) {} }
  function payBox() { var s = ST(); var yen = SAVE.items | 0;
    if (s.toll <= 0) { nv('box:none'); talk([['', 'A red toll box on a post. A slot, a brass padlock, a plate: \u901a\u884c\u6599 \u00a5100.'], ['aoi', 'We don\u2019t owe a toll. Keep your coins.']]); return true; }
    if (yen < NA.fee) { nv('box:short'); talk([['', 'A red toll box. The plate says \u00a5100 a toll.'], ['ryo', 'Tch. Can\u2019t pay\u2026'], ['aoi', 'Can\u2019t pay, can\u2019t pass. Find a hundred yen, Ryo.']]); return true; }
    SAVE.items = Math.max(0, yen - NA.fee); s.toll--; s.box = (s.box | 0) + 1; sv(); try { if (typeof hud === 'function') hud(); if (typeof bumpItems === 'function') bumpItems(); } catch (e) {}
    nv('box:pay:' + s.toll); snd('pickup', 0.5); boxProp(); hudN(true);
    talk([['', 'A hundred yen drops down the slot. The padlock clicks. Somewhere in the booths, a pen crosses a line out.'], ['ryo', 'One toll paid. Don\u2019t spend it all in one place.'], ['aoi', s.toll ? NUMW[s.toll] + (s.toll === 1 ? ' toll' : ' tolls') + ' still owed.' : 'Book\u2019s clear. Nothing owed.']]);
    return true; }
  T.pay = payBox;
  if (typeof c2Act === 'function') { var act0 = c2Act; c2Act = function (a) { try { if (a === 'na_box' && on() && room() === BOX.room) { if (!busy()) payBox(); return; } } catch (e) { nv('err:act:' + (e && e.message)); } return act0.apply(this, arguments); }; }
  var glOk = 0; function glintUp() { if (glOk || typeof glintReg !== 'function' || typeof glintAt !== 'function') return; glOk = 1;
    glintReg('na_box', function () { if (!on() || room() !== BOX.room) return; glintAt(BOX.draw[0] + BOX.draw[2] / 2, BOX.draw[1] + 40, 'look', 'na:box'); }); }

  /* ================= the chip: TOLL (crimson coins, 0-3) / CLEAN WINS (gold diamonds, 0-3) ================= */
  function css() { if (document.getElementById('natCss')) return; var st = document.createElement('style'); st.id = 'natCss'; st.textContent = [
    '#natStk{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 94px);z-index:420;pointer-events:none;display:none;align-items:center;gap:7px;font:800 11px/1 system-ui,sans-serif;color:#f8e0e0;background:linear-gradient(rgba(44,14,18,.94),rgba(20,8,10,.94));border-radius:13px;padding:6px 9px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px #d02a3a}',
    '#natStk.on{display:flex}#natStk b{font-size:7.5px;letter-spacing:.12em;color:#ff8a94;margin-right:1px}',
    '#natStk .g{display:flex;gap:3px;align-items:center}#natStk .sep{width:1px;height:14px;background:rgba(255,255,255,.18)}',
    '#natStk i{display:block;width:9px;height:9px;border-radius:50%;background:#4a3a3c;box-shadow:inset 0 0 0 1px rgba(0,0,0,.55);transition:background .2s,box-shadow .2s}',
    '#natStk i.tl.on{background:linear-gradient(#ff6a74,#c01c2c);box-shadow:0 0 6px rgba(255,60,80,.8)}',
    '#natStk i.ch{border-radius:1px;transform:rotate(45deg);width:8px;height:8px}#natStk i.ch.on{background:linear-gradient(#ffe9a0,#e8a828);box-shadow:0 0 6px rgba(232,168,40,.8)}',
    '#natStk.bump{animation:natBump .5s ease-out}@keyframes natBump{0%{transform:scale(1)}35%{transform:scale(1.2)}100%{transform:scale(1)}}',
    '#world:has(> #natStk.on) #wcomment{top:calc(env(safe-area-inset-top,0px) + 128px)!important}',
    'body:has(#wpause.on) #natStk{display:none!important}',
    '.natbeat{position:absolute;right:10px;top:calc(env(safe-area-inset-top,0px) + 134px);z-index:421;pointer-events:none;display:flex;align-items:center;gap:7px;padding:5px 9px;border-radius:10px;background:rgba(26,8,10,.84);box-shadow:inset 0 0 0 1.5px #d02a3a;font:800 9px/1 system-ui,sans-serif;letter-spacing:.1em;color:#ffc4c8}',
    '.natbeat i{display:block;width:12px;height:12px;border-radius:50%;background:linear-gradient(#ff6a74,#c01c2c);box-shadow:0 0 8px rgba(255,60,80,.8)}',
    '@media (prefers-reduced-motion:reduce){#natStk.bump{animation:none}}'].join(''); document.head.appendChild(st); }
  var CHIP = null, lastSig = '', lastOn = null;
  function paused() { try { var p = document.getElementById('wpause'); return !!(W.paused || (p && p.classList.contains('on'))); } catch (e) { return false; } }
  function hudN(bump) { try { var show = live() && !W.dlg && !W.cut && !paused(); /* never over a dialogue box, a cutscene or the Map */
      if (!CHIP || !CHIP.isConnected) { if (!show) return; css(); var host = document.getElementById('world') || document.body; CHIP = document.createElement('div'); CHIP.id = 'natStk'; CHIP.setAttribute('aria-label', 'The Toll'); host.appendChild(CHIP); lastSig = ''; lastOn = null; }
      var s = ST(), sig = s.toll + ':' + s.clean; if (sig !== lastSig) { lastSig = sig;
        CHIP.innerHTML = '<b>TOLL</b><span class="g">' + [0, 1, 2].map(function (i) { return '<i class="tl' + (i < s.toll ? ' on' : '') + '"></i>'; }).join('') + '</span><span class="sep"></span><b>CLEAN WINS</b><span class="g">' + [0, 1, 2].map(function (i) { return '<i class="ch' + (i < s.clean ? ' on' : '') + '"></i>'; }).join('') + '</span>'; }
      if (show !== lastOn) { lastOn = show; CHIP.classList.toggle('on', show); }
      if (bump && show && CHIP.animate) { CHIP.classList.remove('bump'); void CHIP.offsetWidth; CHIP.classList.add('bump'); } } catch (e) { nv('err:hud:' + (e && e.message)); } }
  function hud(b) { hudN(b); boxProp(); }
  T.hud = hudN;
  if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { if (room() === BOX.room) { if (lastK !== 'arcade') { ST().seen = {}; sv(); } boxSolid(); boxSpot(); if (typeof tagsBuild === 'function') tagsBuild(); } boxProp(); hud(); } catch (e) { nv('err:pop:' + (e && e.message)); } return r; }; }
  var lastK = null, hudT = 0; if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function () { var r = fr0.apply(this, arguments); try { var k = room(), t = Date.now(); if (k !== lastK) { lastK = k; hud(); } else if (t - hudT > 100) { hudT = t; if (k === 'arcade') hudN(); } glintUp(); } catch (e) {} return r; }; }
  nv('ready');
})(window);
/* NA_END */
/* @@FFF_DEP356_END */
/* @@MASA2_BEGIN */
/* MASA-REBUILD (Erik t4445u-t4448u): the rebuilt depot's doors, the yard gate on the street, and ambush in every crew room.
 * FFF_BDOOR is a reusable door kit generalised from Gouki's side door (.wprop.gkside, gkBarSlide): a DOM leaf over the door painted in the room art,
 * and the lock on it. A locked door shows its lock; a try makes the lock jump and clank, then the door's own line plays. The first time an unlocked lock
 * door is used, the lock comes off (the bar slides out and falls, the padlock drops, the chain slides off, the key box clicks green: the gkBarSlide
 * timing), then the leaf swings and the room fades. An open door stands ajar (it reads as open) and swings wide as Ryo goes through.
 * No sparkle, no label and no marker on any door (GGD-385). Proximity is the Library's: the walk-in fires only inside the threshold rect. */
(function (root) { 'use strict';
  var P5 = root.FFF_S2P5, DP = root.FFF_DEP356; if (!P5 || !P5.DOORS || typeof c2Act !== 'function') { try { ev('world:masa2:skip'); } catch (e) {} return; }
  function dv(k) { try { ev('world:masa2:' + k); } catch (e) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function inDep(k) { return P5.KEYS.indexOf(k == null ? room() : k) >= 0; }
  function depLv() { /* hotfix t4646u: depot patrols use HPC.lv() (5 + seals, max 9) instead of a hardcoded lv 6 */ try { var H = root.FFF_HPC; if (H && typeof H.lv === 'function') return H.lv() | 0; } catch (e) {} return 5; }
  function E() { var S = c2S(); S.e = S.e || {}; return S.e; }
  function ST() { var e = E(); if (!e.dp || typeof e.dp !== 'object') e.dp = {}; return e.dp; }
  function sv() { try { save(); } catch (e) {} }
  function snd(n, g, rate) { try { AU.play(n, { gain: g == null ? 0.5 : g, rate: rate || 1 }); } catch (e) {} }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy); }
  function talk(lines, done) { W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (e) {} scene(null, lines, function () { W.dlg = false; if (done) done(); }); }
  var CSS = '.wprop.bdoor{position:absolute;pointer-events:none;overflow:visible;border-radius:4px 4px 0 0;background:linear-gradient(90deg,#1d2228,#3d4650 30%,#2a3038 70%,#15191e);box-shadow:inset 0 0 0 2px #121018,0 3px 6px rgba(0,0,0,.4)}' +
    '.wprop.bdoor s{position:absolute;left:5px;right:5px;top:5px;bottom:0;background:linear-gradient(180deg,#05070c,#151d2a 60%,#2a2218);box-shadow:inset 0 0 10px rgba(0,0,0,.9)}' +
    '.wprop.bdoor s::after{content:"";position:absolute;left:0;right:0;bottom:0;height:60%;background:linear-gradient(0deg,rgba(255,206,140,.42),rgba(255,206,140,0));opacity:.55;transition:opacity .4s}' +
    '.wprop.bdoor u{position:absolute;top:5px;bottom:0;border-radius:2px 2px 0 0;transition:transform .5s cubic-bezier(.3,.7,.3,1);box-shadow:inset 0 0 0 2px #1c1622;background:linear-gradient(180deg,rgba(255,255,255,0) 0 25%,rgba(0,0,0,.18) 25% 26%,rgba(255,255,255,0) 26% 100%),linear-gradient(90deg,#3c4148,#7d858e 16%,#8f98a1 48%,#78808a 84%,#3c4148)}' +
    '.wprop.bdoor u.a{left:5px;right:5px;transform-origin:0 50%}.wprop.bdoor.two u.a{right:50%}.wprop.bdoor.two u.b{left:50%;right:5px;transform-origin:100% 50%}' +
    '.wprop.bdoor u::before{content:"";position:absolute;left:22%;right:22%;top:9%;height:16%;border:2px solid #1c1622;border-radius:2px;background:linear-gradient(160deg,#c8d9e6,#6f8798 60%,#4c6274)}' +
    '.wprop.bdoor u::after{content:"";position:absolute;right:12%;top:55%;width:9px;height:9px;border-radius:50%;background:#c9b06a;box-shadow:0 0 0 2px #1c1622}' +
    '.wprop.bdoor.two u.b::after{right:auto;left:12%}.wprop.bdoor.k-door u,.wprop.bdoor.k-fire u{background:linear-gradient(180deg,rgba(255,255,255,0) 0 25%,rgba(0,0,0,.18) 25% 26%,rgba(255,255,255,0) 26% 100%),linear-gradient(90deg,#4a3222,#8f5d37 16%,#a26d43 48%,#8a5734 84%,#4a3222)}' +
    '.wprop.bdoor.k-fire u{background:linear-gradient(90deg,#5a1a1c,#a8282c 16%,#b83a32 48%,#9a2626 84%,#5a1a1c)}.wprop.bdoor.k-fire u::before{display:none}' +
    /* POLISH: side-wall doors stand in the side wall at an angle (skewed into the wall plane) inside a steel frame; fire and steel doors carry a push bar */
    '.wprop.bdoor.sE{transform:skewY(-9deg);transform-origin:0 100%}.wprop.bdoor.sW{transform:skewY(9deg);transform-origin:100% 100%}.wprop.bdoor.sE b.key{right:auto;left:-28px}.wprop.bdoor.sE b.bar{left:-24px;right:-6px}.wprop.bdoor.sW b.bar{left:-6px;right:-24px}.wprop.bdoor.sE,.wprop.bdoor.sW{box-shadow:inset 0 0 0 2px #121018,0 0 0 6px #5d636c,0 0 0 8px #121018,0 3px 6px rgba(0,0,0,.4)}' +
    '.wprop.bdoor.k-fire u::before,.wprop.bdoor.k-steel2 u::before{display:block;left:10%;right:10%;top:47%;height:6px;border:2px solid #1c1622;border-radius:3px;background:linear-gradient(180deg,#f1f4f7,#9aa3ad)}' +
    '.wprop.bdoor.k-cold u{background:linear-gradient(90deg,#9fb2bf,#e2ecf2 20%,#f1f6f9 50%,#d7e3ea 80%,#9fb2bf)}.wprop.bdoor.k-cold u::before{top:40%;height:4px;border:0;background:#7a8a96}' +
    '.wprop.bdoor.k-wicket u{background:repeating-linear-gradient(180deg,#7b8088 0 8px,#6a6f77 8px 9px)}.wprop.bdoor.k-wicket u::before{display:none}' +
    '.wprop.bdoor.ajar u.a{transform:perspective(300px) rotateY(42deg) scaleX(.86)}.wprop.bdoor.ajar u.b{transform:perspective(300px) rotateY(-42deg) scaleX(.86)}' +
    /* v6.7.30: north-wall hinged doors swing OUTWARD toward Ryo; hikido doors slide sideways; E/W side doors stay clean flush doors (no 3D swing) */
    '.wprop.bdoor u{transition:transform .24s cubic-bezier(.25,.8,.25,1)}' +
    '.wprop.bdoor.swing:not(.sE):not(.sW):not(.hikido) u.a{transform:perspective(280px) rotateY(-72deg)}.wprop.bdoor.swing:not(.sE):not(.sW):not(.hikido) u.b{transform:perspective(280px) rotateY(72deg)}' +
    '.wprop.bdoor b.noent{left:calc(50% - 13px);top:44%;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,#e23434 0 58%,#b31d1d 100%);border:2px solid #15131b;box-shadow:0 2px 4px rgba(0,0,0,.55)}.wprop.bdoor b.noent::after{content:"";position:absolute;left:4px;right:4px;top:9px;height:4px;border-radius:2px;background:#fff6eb;box-shadow:0 0 0 1px rgba(21,19,27,.45)}' +
    '.wprop.bdoor.hikido{overflow:hidden}.wprop.bdoor.hikido u::after{width:5px;height:18px;border-radius:2px;top:46%;background:#3a281a;box-shadow:inset 0 0 0 1px #1c1622}' +
    '.wprop.bdoor.hikido.swing u.a{transform:translateX(-86%)}.wprop.bdoor.hikido.two.swing u.a{transform:translateX(-90%)}.wprop.bdoor.hikido.two.swing u.b{transform:translateX(90%)}' +
    '.wprop.bdoor.swing s::after,.wprop.bdoor.ajar s::after{opacity:1}' +
    /* locks */
    '.wprop.bdoor b{position:absolute;z-index:3;will-change:transform}' +
    '.wprop.bdoor b.bar{left:-15px;right:-15px;top:46%;height:16px;border-radius:4px;background:repeating-linear-gradient(135deg,#f2c230 0 4px,#1c1622 4px 8px) left/11px 100% no-repeat,repeating-linear-gradient(135deg,#f2c230 0 4px,#1c1622 4px 8px) right/11px 100% no-repeat,linear-gradient(180deg,#f4f7fa 0,#c3cad2 22%,#8a939d 62%,#4d545d 100%);box-shadow:inset 0 0 0 2px #15131b,0 4px 5px rgba(0,0,0,.5)}' +
    '.wprop.bdoor b.pad{left:calc(50% - 12px);top:52%;width:24px;height:22px;border-radius:4px;background:linear-gradient(180deg,#e8c25a,#b8902a);box-shadow:inset 0 0 0 2px #15131b}.wprop.bdoor b.pad::before{content:"";position:absolute;left:4px;top:-12px;width:10px;height:12px;border:3px solid #9aa0a8;border-bottom:0;border-radius:8px 8px 0 0}' +
    '.wprop.bdoor b.chain{left:-6px;right:-6px;top:50%;height:12px;background:repeating-linear-gradient(90deg,#b8bcc4 0 8px,transparent 8px 10px,#7d828a 10px 18px,transparent 18px 20px);transform:rotate(-14deg);filter:drop-shadow(0 2px 1px rgba(0,0,0,.6))}.wprop.bdoor b.chain::after{content:"";position:absolute;left:calc(50% - 11px);top:4px;width:22px;height:20px;border-radius:4px;background:linear-gradient(180deg,#e8c25a,#b8902a);box-shadow:inset 0 0 0 2px #15131b}' +
    '.wprop.bdoor b.crewonly{left:-6px;right:-6px;top:24%;height:62%;pointer-events:none}' +
    '.wprop.bdoor b.crewonly .co-chain{position:absolute;left:0;right:0;top:38%;height:12px;background:repeating-linear-gradient(90deg,#d6243a 0 8px,#15131b 8px 10px,#ff4a5a 10px 18px,#15131b 18px 20px);transform:rotate(-11deg);box-shadow:0 2px 3px rgba(0,0,0,.7)}' +
    '.wprop.bdoor b.crewonly .co-pad{position:absolute;left:calc(50% - 11px);top:42%;width:22px;height:20px;border-radius:4px;background:linear-gradient(180deg,#e8c25a,#b8902a);box-shadow:inset 0 0 0 2px #15131b,0 2px 3px rgba(0,0,0,.6)}' +
    '.wprop.bdoor b.crewonly .co-pad::before{content:"";position:absolute;left:4px;top:-10px;width:10px;height:10px;border:3px solid #c6ccd4;border-bottom:0;border-radius:7px 7px 0 0}' +
    '.wprop.bdoor b.crewonly .co-sign{position:absolute;left:50%;top:6%;transform:translateX(-50%);padding:2px 6px;border-radius:3px;background:#b8182a;border:2px solid #15131b;color:#fff5f5;font:900 10px/1.1 system-ui,sans-serif;letter-spacing:.06em;white-space:nowrap;box-shadow:0 2px 4px rgba(0,0,0,.65);font-style:normal}' +
    '.wprop.bdoor b.key{right:-26px;top:38%;width:20px;height:34px;border-radius:3px;background:#2b2c30;box-shadow:inset 0 0 0 2px #15131b}.wprop.bdoor b.key::after{content:"";position:absolute;left:5px;top:6px;width:10px;height:10px;border-radius:50%;background:#e0402e;box-shadow:0 0 8px #e0402e}.wprop.bdoor b.key.ok::after{background:#3ecf6a;box-shadow:0 0 8px #3ecf6a}' +
    '@keyframes bdPop{0%{transform:translate(0,0) rotate(0)}18%{transform:translate(3px,-7px) rotate(-7deg) scale(1.12)}36%{transform:translate(-3px,-2px) rotate(6deg) scale(1.08)}54%{transform:translate(2px,-4px) rotate(-4deg)}72%{transform:translate(-1px,0) rotate(2deg)}100%{transform:translate(0,0) rotate(0)}}' +
    '.wprop.bdoor b.pop{animation:bdPop .45s ease-out}' +
    '@keyframes bdBarOut{0%{transform:translate(0,0) rotate(0)}14%{transform:translate(2px,-4px) rotate(-1deg)}58%{transform:translate(-78px,-4px) rotate(-2deg)}74%{transform:translate(-92px,46px) rotate(-38deg)}86%{transform:translate(-96px,92px) rotate(-14deg)}93%{transform:translate(-96px,86px) rotate(-10deg)}100%{transform:translate(-96px,90px) rotate(-11deg);opacity:0}}' +
    '@keyframes bdDrop{0%{transform:translate(0,0)}20%{transform:translate(0,-6px) rotate(-10deg)}70%{transform:translate(4px,60px) rotate(30deg)}85%{transform:translate(4px,54px) rotate(24deg)}100%{transform:translate(4px,60px) rotate(28deg);opacity:0}}' +
    '.wprop.bdoor b.bar.slide{animation:bdBarOut .9s cubic-bezier(.4,0,.6,1) forwards}.wprop.bdoor b.pad.slide,.wprop.bdoor b.chain.slide{animation:bdDrop .9s cubic-bezier(.4,0,.6,1) forwards}.wprop.bdoor b.gone{display:none}' +
    /* the yard gate on the street */
    '.wprop.bdgate{position:absolute;pointer-events:none;overflow:visible}.wprop.bdgate .post{position:absolute;top:0;bottom:0;width:22px;background:linear-gradient(90deg,#2a2e34,#5d646d 50%,#2a2e34);box-shadow:inset 0 0 0 2px #15131b}.wprop.bdgate .post.l{left:0}.wprop.bdgate .post.r{right:0}' +
    '.wprop.bdgate .beam{position:absolute;left:-8px;right:-8px;top:0;height:30px;border-radius:3px;background:linear-gradient(180deg,#e8e2d0,#c9c2ae);box-shadow:inset 0 0 0 2px #15131b,0 3px 6px rgba(0,0,0,.4);font:900 17px/30px sans-serif;color:#2a2a30;text-align:center;letter-spacing:2px}' +
    '.wprop.bdgate u{position:absolute;top:34px;bottom:0;width:calc(50% - 22px);transition:transform .55s cubic-bezier(.3,.7,.3,1);background:repeating-linear-gradient(90deg,rgba(170,176,186,.85) 0 3px,transparent 3px 11px),repeating-linear-gradient(0deg,rgba(170,176,186,.55) 0 3px,transparent 3px 22px);box-shadow:inset 0 0 0 3px #4d545d}' +
    '.wprop.bdgate u.a{left:22px;transform-origin:0 50%}.wprop.bdgate u.b{right:22px;transform-origin:100% 50%}.wprop.bdgate.open u.a{transform:perspective(320px) rotateY(-68deg)}.wprop.bdgate.open u.b{transform:perspective(320px) rotateY(68deg)}' +
    '.wprop.bdgate b{position:absolute;left:calc(50% - 30px);width:60px;top:52%;z-index:2}.wprop.bdgate b.chain{height:12px;background:repeating-linear-gradient(90deg,#b8bcc4 0 8px,transparent 8px 10px,#7d828a 10px 18px,transparent 18px 20px);filter:drop-shadow(0 2px 1px rgba(0,0,0,.6))}' +
    '.wprop.bdgate b.chain::after{content:"";position:absolute;left:19px;top:6px;width:22px;height:20px;border-radius:4px;background:linear-gradient(180deg,#e8c25a,#b8902a);box-shadow:inset 0 0 0 2px #15131b}.wprop.bdgate b.pop{animation:bdPop .45s ease-out}.wprop.bdgate b.slide{animation:bdDrop .9s cubic-bezier(.4,0,.6,1) forwards}.wprop.bdgate.open b{display:none}';
  function css() { if (document.getElementById('bdoorcss')) return; var s = document.createElement('style'); s.id = 'bdoorcss'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  function host() { return (typeof layer !== 'undefined' && layer) || document.getElementById('wimap') || document.getElementById('world'); }
  var LOCK = { s2_d_cold: 'pad', s2_d_loft: 'chain', s2_d_ant: 'key', s2_d_shut: 'bar', s2_d_yside: 'bar', s2_d_shside: 'bar' };
  function fireOpen() { return !!ST().fire; }
  function locked(k, id) { if (id === 's2_d_yside') return !fireOpen(); if (id === 's2_d_shside') return false; if (id === 's2_d_shut') return !(ST().shutOpen || (root.FFF_NS && FFF_NS.CL && FFF_NS.CL().rag));
    try { var NS = root.FFF_NS; if (NS && NS.doorShut && NS.doorShut(id, k)) return true; } catch (e) {}
    try { if (DP && DP.LOCKF) for (var i = 0; i < DP.LOCKF.length; i++) if (DP.LOCKF[i](k, id)) return true; } catch (e2) {}
    return false; }
  function lockOn(k, id) { /* the lock still hangs on the door: locked, or unlocked but never opened yet */ var L = LOCK[id]; if (!L) return null; if (id === 's2_d_shside') return fireOpen() ? null : L; if (id === 's2_d_yside') return fireOpen() ? null : L; if (locked(k, id)) return L; return (ST().dopen || {})[id] ? null : L; }
  var EL = {};
  function boxOf(k, d) { var z = P5.SZ[k], w = (P5.DW[d[5]] || 100); if (d[1] === 'N') return [d[2] - w / 2, z[2] - 150, w, 150]; if (d[1] === 'E') return [z[0] - z[3] + 1, d[2] + 10 - 150, 62, 150]; if (d[1] === 'W') return [z[3] - 63, d[2] + 10 - 150, 62, 150]; return null; }
  function build() { Object.keys(EL).forEach(function (id) { var e = EL[id]; if (e && e.parentNode) e.parentNode.removeChild(e); }); EL = {};
    var k = room(); if (!inDep(k)) return; css(); var h = host(); if (!h) return;
    try { if (BAN_RK !== k) { BAN_RK = k; var wb = document.getElementById('dpWaveBan'); if (wb) wb.remove(); } } catch (eB) {} /* t4582u: a Wave 2 banner never follows Ryo into the next room */
    (P5.DOORS[k] || []).forEach(function (d) { var b = boxOf(k, d); if (!b) return; var e = document.createElement('i'), two = d[5] === 'steel2', co = !!(root.FFF_NS && FFF_NS.isCrewOnlyDoor && FFF_NS.isCrewOnlyDoor(d[0], k)), lk = co ? 'crewonly' : lockOn(k, d[0]), shut = co || locked(k, d[0]) || !!lk;
      e.className = 'wprop bdoor k-' + d[5] + (two ? ' two' : '') + (d[1] === 'E' ? ' sE' : d[1] === 'W' ? ' sW' : '') + (co ? ' crewonly' : ''); e.dataset.door = d[0]; if (co) e.dataset.crewonly = '1';
      e.style.left = Math.round(b[0]) + 'px'; e.style.top = Math.round(b[1]) + 'px'; e.style.width = b[2] + 'px'; e.style.height = b[3] + 'px'; e.style.zIndex = 40;
      e.innerHTML = '<s></s><u class="a"></u>' + (two ? '<u class="b"></u>' : '') + (co ? '<b class="crewonly"><i class="co-chain"></i><i class="co-pad"></i><em class="co-sign">CREW ONLY</em></b>' : (lk ? '<b class="' + lk + '"></b>' : ''));
      h.appendChild(e); EL[d[0]] = e; });
    [].slice.call(h.querySelectorAll('.dpsafe')).forEach(function (n) { n.remove(); });
    if (!E().seal_depot && (k === 'dclock' || k === 'dyard')) {
      [].slice.call(document.querySelectorAll('#world .wsp.c2npc')).forEach(function (el) {
        if (!el.classList.contains('foe') && !/^(ryo|aoi|masa|c2_boss|mb2_depot)$/.test(el.dataset.who || '')) el.style.display = 'none';
      });
      try { var DD = INT[C2R[k]]; if (DD && DD.spots && DD.spots.some(function (q) { return /^md_c_/.test(q.id); })) { DD.spots = DD.spots.filter(function (q) { return !/^md_c_/.test(q.id); }); if (typeof tagsBuild === 'function') tagsBuild(); } } catch (eTc) {}
    }
    if (k === 'dclock') {
      var sf = document.createElement('i'); sf.className = 'wsafe dpsafe'; sf.innerHTML = '<b>SAFE ROOM</b>';
      sf.style.cssText = 'left:66px;top:232px;width:956px;height:526px;z-index:35;border-radius:6px'; /* masa-depot-fixes BF-007: flush to the room walls */ h.appendChild(sf);
      var pq = document.createElement('i'); pq.className = 'lplaq dpsafe dclockwall'; pq.textContent = 'SAFE ROOM';
      pq.style.cssText = 'left:690px;top:206px;z-index:45'; h.appendChild(pq); /* GG-272 + Erik t2707u: the Ch1-style lplaq is mounted UP on dclock's north wall (bottom y 206, well above the wall foot / floor seam y 230), right of the clock and the 打刻 sign, left of the wall lamp; the .wsafe <b> label low on the south exit door is hidden below so there is no duplicate */
      [['soda', FFF_DPVM.soda], ['food', FFF_DPVM.food]].forEach(function (v) {
        var vm = document.createElement('i'); vm.className = 'wvend in dpsafe' + (v[0] === 'food' ? ' food' : '');
        if (typeof IMG !== 'undefined' && IMG.vend) vm.style.backgroundImage = 'url(' + IMG.vend + ')';
        vm.style.cssText += ';left:' + v[1] + 'px;top:' + FFF_DPVM.base + 'px;z-index:44'; h.appendChild(vm);
      });
      /* hotfix t4645u + GG-272: vending machines AND the counter/desk [380,412,580,488] are solid; the desk block starts at y 412 so the vending standpoints dp_vsoda/dp_vfood at y 402 stay on open floor (PR #51 review) in the walkability grid */
      try { var VD = INT[C2R.dclock]; if (VD && !VD._dpVend) { VD._dpVend = 1; VD.block = VD.block || [];
        [[FFF_DPVM.soda - 26, FFF_DPVM.base - 60, FFF_DPVM.soda + 26, FFF_DPVM.base + 2], [FFF_DPVM.food - 26, FFF_DPVM.base - 60, FFF_DPVM.food + 26, FFF_DPVM.base + 2], [380, 412, 580, 488]].forEach(function (q) { var b = q.slice(); b.dpv = 1; VD.block.push(b); });
        VD.G = null; if (typeof intGrid === 'function') { VD.G = intGrid(VD); if (W.inside && W.inside.id === VD.id) GRID = VD.G.g; } } } catch (eV) {}
    }
    (P5.DOORS[k] || []).forEach(function (d) { if (d[3] !== 'dclock') return; var b = boxOf(k, d); if (!b) return;
      var dpq = document.createElement('i'); dpq.className = 'lplaq dpsafe'; dpq.textContent = 'SAFE ROOM';
      dpq.style.cssText = 'left:' + Math.round(b[0] + b[2] / 2) + 'px;top:' + Math.max(16, Math.round(b[1] - 4)) + 'px;z-index:46'; h.appendChild(dpq); });
    dv('build:' + k + ':' + Object.keys(EL).length); }
  function lockEl(id) { var e = EL[id]; return e && e.querySelector('b'); }
  function pop(id) { var b = lockEl(id); if (!b) return; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  function unlock(id, done) { var e = EL[id], b = lockEl(id); var r = W.ryo; ST().dopen = ST().dopen || {}; ST().dopen[id] = 1; sv(); dv('unlock:' + id);
    if (r && e) { try { var bx = parseFloat(e.style.left) + parseFloat(e.style.width) / 2, by = parseFloat(e.style.top) + 100; waddle(r, 0, Math.atan2(by - r.y, bx - r.x)); } catch (eF) {} }
    if (!b) { if (e) e.classList.add('swing'); snd('door', 0.7); setTimeout(done, 380); return; }
    if (b.classList.contains('key')) { b.classList.add('ok'); snd('tick', 0.6); setTimeout(function () { if (e) e.classList.add('swing'); snd('door', 0.7); }, 420); setTimeout(done, 900); return; }
    b.classList.add('slide'); snd('gear_off', 0.7, 0.8);
    setTimeout(function () { snd('clash', 0.55, 1.25); dv('clank:' + id); }, 780);
    setTimeout(function () { if (e) e.classList.add('swing'); snd('door', 0.8); }, 1050);
    setTimeout(done, 1650); }
  function through(id, done) { var e = EL[id]; if (e) e.classList.add('swing'); setTimeout(done, 200); }
  P5.bdoor = { build: build, locked: locked, lockOn: lockOn, EL: function () { return EL; } };
  root.FFF_BDOOR = { v: 1, build: build, locked: locked, lockOn: lockOn, pop: pop, CSS: CSS };
  var act0 = c2Act, hold = 0;
  c2Act = function (a) { try { var k = room();
      if (inDep(k) && P5.doorOf(k, a) && a !== 'exit') { var d = P5.doorOf(k, a);
        if (hold || busy()) return; 
        if (root.FFF_NS && FFF_NS.isCrewOnlyDoor && FFF_NS.isCrewOnlyDoor(a, k)) { W.doorHold = a; FFF_NS.sayCrewOnly(a); return; }
        if (locked(k, a)) { W.doorHold = a; pop(a); if (a === 's2_d_yside') { snd('clash', 0.4); dv('fire:barred'); talk([['ryo', 'Barred from the other side.']]); return; } return act0.apply(this, arguments); }
        var lk = lockOn(k, a), args = arguments, self = this; hold = 1; W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (eV) {}
        var go = function () { hold = 0; W.dlg = false; if (a === 's2_d_shside' && !ST().fire) { ST().fire = 1; sv(); dv('fire:open'); } act0.apply(self, args); };
        if (lk) unlock(a, go); else through(a, go); return; } } catch (e) { hold = 0; dv('err:act:' + (e && e.message)); }
    return act0.apply(this, arguments); };
  /* ---- MASA-ALARM-RAID: Persona-style alarm sweep, subtle WebAudio pulse, Raid Clock, Wave 2 scaling & Depot HUD ---- */
  var RAID_CSS = '@keyframes dpSweep{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}' +
    '@keyframes dpStrobe{0%,100%{opacity:.22}50%{opacity:.46}}' +
    '#dpAlarm{position:fixed;inset:0;pointer-events:none;z-index:44;overflow:hidden;display:none}' +
    '#dpAlarm.on{display:block}' +
    '#dpAlarm .sw{position:absolute;left:50%;top:50%;width:160vmax;height:160vmax;margin:-80vmax 0 0 -80vmax;will-change:transform;animation:dpSweep 3.4s linear infinite}' +
    '#dpAlarm.h1 .sw{background:conic-gradient(from 0deg,rgba(255,175,45,0) 0 70%,rgba(255,175,45,.15) 85%,rgba(255,175,45,0) 100%)}' +
    '#dpAlarm.h2 .sw{background:conic-gradient(from 0deg,rgba(235,35,45,0) 0 60%,rgba(235,35,45,.24) 80%,rgba(235,35,45,0) 100%);animation-duration:2.2s}' +
    '#dpAlarm.h3 .sw{background:conic-gradient(from 0deg,rgba(255,25,40,0) 0 42%,rgba(255,25,40,.32) 60%,rgba(255,25,40,0) 74%,rgba(255,25,40,.28) 90%,rgba(255,25,40,0) 100%);animation-duration:1.5s}' +
    '#dpAlarm.h3 .vg{position:absolute;inset:0;background:radial-gradient(circle,transparent 48%,rgba(210,18,30,.38) 100%);animation:dpStrobe 1.1s ease-in-out infinite}' +
    '#dpWaveBan{position:fixed;left:50%;top:44%;transform:translateX(-50%);z-index:88;padding:8px 16px;border-radius:10px;background:rgba(160,18,28,.92);border:2px solid #ffd27a;color:#fff;font:900 13px/1.2 system-ui;letter-spacing:.06em;box-shadow:0 6px 20px rgba(0,0,0,.65);pointer-events:none;white-space:nowrap}';
  function raidCss() { if (document.getElementById('dpRaidCss')) return; var st = document.createElement('style'); st.id = 'dpRaidCss'; st.textContent = RAID_CSS; (document.head || document.documentElement).appendChild(st); }
  function raidHeat() { try { return (root.FFF_NS && FFF_NS.heat) ? (FFF_NS.heat() | 0) : 0; } catch (e) { return 0; } }
  function setRaidHeat(v, why) { try { if (root.FFF_NS && FFF_NS.setHeat) FFF_NS.setHeat(v, why); } catch (e) {} }
  /* subtle low WebAudio alarm pulse tucked under depot music at HEAT >= 2 */
  var aCtx = null, aOsc = null, aGain = null, aLfo = null, aOn = false;
  function alarmAudio(onFlag, h) { try {
    if (!onFlag || h < 2) { if (aGain && aCtx) { aGain.gain.setTargetAtTime(0, aCtx.currentTime, 0.08); } aOn = false; return; }
    var GA = root.AUDIO && root.AUDIO.st; if (!GA || !GA.ctx) return; /* GG-415: game context + fx bus, so the alarm obeys mute, the hold and rebuilds */
    if (aCtx !== GA.ctx) { aCtx = GA.ctx; aOsc = null; aLfo = null; aGain = null; }
    if (aCtx.state !== 'running') return; /* wait for user gesture */
    if (!aOsc) {
      aOsc = aCtx.createOscillator(); var flt = aCtx.createBiquadFilter(); aGain = aCtx.createGain();
      aOsc.type = 'triangle'; aOsc.frequency.value = 196;
      flt.type = 'lowpass'; flt.frequency.value = 420;
      aGain.gain.value = 0;
      aOsc.connect(flt); flt.connect(aGain); aGain.connect((root.AUDIO.getBus && root.AUDIO.getBus('fx')) || GA.fx || aCtx.destination); aOsc.start();
      aLfo = aCtx.createOscillator(); var lg = aCtx.createGain(); aLfo.frequency.value = 0.85; lg.gain.value = 18;
      aLfo.connect(lg); lg.connect(aOsc.frequency); aLfo.start();
    }
    if (aLfo) aLfo.frequency.setTargetAtTime(h >= 3 ? 1.35 : 0.85, aCtx.currentTime, 0.1);
    aGain.gain.setTargetAtTime(h >= 3 ? 0.036 : 0.022, aCtx.currentTime, 0.12); aOn = true;
  } catch (eA) {} }
  var AL = null, AL_H = -1;
  function syncAlarm(k, active) {
    raidCss(); var h = active ? raidHeat() : 0;
    if (!AL || !AL.isConnected) { AL = document.createElement('div'); AL.id = 'dpAlarm'; AL.innerHTML = '<div class="sw"></div><div class="vg"></div>'; (document.getElementById('world') || document.body).appendChild(AL); }
    if (h !== AL_H) { AL_H = h; AL.className = h > 0 ? ('on h' + Math.min(3, h)) : ''; }
    var audOk = active && !busy() && !W.dgFight && k !== 'dclock' && h >= 2;
    alarmAudio(audOk, h);
  }
  function fmtClk(sec) { sec = Math.max(0, Math.floor(sec || 0)); var m = (sec / 60) | 0, r = sec % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
  function raidGoal() {
    var h = function (id) { return !!(DP && DP.haveKey && DP.haveKey(id)); };
    var nsC = (root.FFF_NS && root.FFF_NS.CL) ? root.FFF_NS.CL() : {};
    if (nsC.rag) return 'Lift Shutter open — face Masa';
    if (h('shut') && h('lift')) return 'Pull Shutter Chain (Lift Anteroom)';
    if (h('loft') && !h('shut')) return 'Clear Dispatch Office for Shutter Override';
    if (h('cold') && !h('loft')) return 'Clear Cold Store for Loft Key';
    if (!h('cold')) return 'Clear Loading Bay for Cold Key';
    return 'Clear Bike Bay for Lift Key';
  }
  var KH = null, KH_SIG = '';
  /* ui-dmc-p2 (Ernest t4613u): P2 Persona 5 Street Tag raid HUD. Tilted comic-tag cluster under the top-left portrait
   * (timer + 3 slanted HEAT pips, then 4 colour-coded key badges, dim until found) and one slim borderless objective strip at the very bottom. */
  var P2_CSS = '#dpHud{position:fixed;inset:0;z-index:40;pointer-events:none;display:none}' +
    '#dpHud .p2tag{position:absolute;left:6px;top:calc(env(safe-area-inset-top,0px) + 118px);transform:rotate(-3deg);transform-origin:0 0;filter:drop-shadow(3px 3px 0 rgba(0,0,0,.6))}' +
    '#dpHud .r1{display:flex;gap:5px;align-items:center}' +
    "#dpHud .tm{background:#fff;color:#0a0a0a;font:400 25px/31px 'Bangers','Racing Sans One',Impact,sans-serif;letter-spacing:1.5px;padding:1px 14px 0 11px;height:31px;clip-path:polygon(0 0,100% 0,92% 100%,0 100%);box-shadow:inset 0 -4px 0 #e60012}" +
    "#dpHud .ht{background:#0a0a0a;height:31px;display:flex;align-items:center;gap:4px;padding:0 14px 0 12px;clip-path:polygon(8% 0,100% 0,92% 100%,0 100%);font:400 15px/1 'Bangers','Racing Sans One',Impact,sans-serif;letter-spacing:1px;color:#fff}" +
    '#dpHud .ht b{margin-right:2px;font-weight:400}' +
    '#dpHud .ht i{display:block;width:8px;height:18px;transform:skewX(-20deg);background:#3a3a3a}' +
    '#dpHud .ht i.on{background:#ff1a2a;box-shadow:0 0 5px #ff1a2a}' +
    '#dpHud .ht.h3 i.on{background:#ff3a1a}' +
    '#dpHud .r2{display:flex;gap:4px;margin-top:5px;margin-left:6px}' +
    '#dpHud .k{width:27px;height:25px;background:#0a0a0a;box-shadow:inset 0 0 0 2px var(--c);display:flex;align-items:center;justify-content:center;transform:skewX(-10deg)}' +
    '#dpHud .k svg{width:18px;height:18px;transform:skewX(10deg)}' +
    '#dpHud .k.dim{box-shadow:inset 0 0 0 2px #555;background:#1c1c1c}' +
    "#dpHud .p2obj{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);transform:translateX(-50%) rotate(-1.5deg);background:#0a0a0a;color:#fff;font:400 15px/25px 'Bangers','Racing Sans One',Impact,sans-serif;letter-spacing:.6px;padding:1px 12px 0 12px;height:26px;clip-path:polygon(2% 0,100% 0,98% 100%,0 100%);box-shadow:inset 6px 0 0 #e60012,3px 3px 0 rgba(230,0,18,.8);white-space:nowrap;max-width:94vw}" +
    '#dpHud .p2obj b{color:#ff2a3a;font-weight:400;margin-right:6px}';
  function p2Css() { if (document.getElementById('dpP2Css')) return; var st = document.createElement('style'); st.id = 'dpP2Css'; st.textContent = P2_CSS; (document.head || document.documentElement).appendChild(st); }
  function p2Key(c, dim) { return '<svg viewBox="0 0 24 24"><g fill="none" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="' + (dim ? '.55' : '1') + '"><circle cx="8" cy="12" r="4.2"/><path d="M12.2 12H21M18 12v3.4M15.2 12v2.4"/></g>' + (dim ? '' : '<circle cx="8" cy="12" r="1.4" fill="' + c + '"/>') + '</svg>'; }
  function depotHud() { try {
    var nsSt = (root.FFF_NS && root.FFF_NS.ST) ? root.FFF_NS.ST() : {};
    var masaEnded = !!(E().seal_depot || E().down_dep || E().shutterOpen || window.__bmMasaMid || (E().s2p5 && (E().s2p5.stg === 'won' || E().s2p5.stg === 'done')) || (SAVE && SAVE.mb && SAVE.mb.mb2_depot) || nsSt.postMasaFlow || nsSt.postMasaDone);
    var k = room(), show = inDep(k) && !masaEnded;
    syncAlarm(k, show);
    if (!show) { if (KH) KH.style.display = 'none'; KH_SIG = ''; return; }
    p2Css();
    if (!KH || !KH.isConnected) { KH = document.createElement('div'); KH.id = 'dpHud'; KH.className = 'p2';
      (document.getElementById('world') || document.body).appendChild(KH); }
    var h = function (id) { return !!(DP && DP.haveKey && DP.haveKey(id)); };
    var ks = [['cold', 'Cold Key', '#64b8ff'], ['loft', 'Loft Key', '#f0b84a'], ['lift', 'Lift Key', '#7ae28a'], ['shut', 'Shutter Override', '#ff7aa2']];
    var ht = raidHeat(), clk = (root.FFF_MBAL && FFF_MBAL.clockText) ? FFF_MBAL.clockText(ST().raidSec || 0) : fmtClk(ST().raidSec || 0), goal = raidGoal(); /* GG-241: countdown to the schedule, then OVERTIME */
    var sig = clk + '|' + ht + '|' + ks.map(function (x) { return h(x[0]) ? 1 : 0; }).join(',') + '|' + goal;
    if (sig !== KH_SIG) { KH_SIG = sig;
      var pips = [0, 1, 2].map(function (i) { return '<i class="' + (i < ht ? 'on' : '') + '"></i>'; }).join('');
      var tag = '<div class="p2tag"><div class="r1"><div class="tm">' + clk + '</div><div class="ht' + (ht >= 3 ? ' h3' : '') + '"><b>HEAT</b>' + pips + '</div></div>' +
        '<div class="r2">' + ks.map(function (x) { var got = h(x[0]); return '<span class="k' + (got ? '' : ' dim') + '" style="--c:' + x[2] + '" title="' + x[1] + '" aria-label="' + x[1] + (got ? '' : ' (not found)') + '">' + p2Key(got ? x[2] : '#777', !got) + '</span>'; }).join('') + '</div></div>';
      var obj = '<div class="p2obj"><b>GOAL \u25b8</b>' + String(goal).toUpperCase() + '</div>';
      KH.innerHTML = tag + obj; }
    KH.style.display = (W.dlg || W.cut) ? 'none' : 'block'; var oldH = document.getElementById('nsHeat'); if (oldH) oldH.classList.remove('on'); /* one Heat readout */
  } catch (eK) {} }
  /* Heat-scaled Wave 2 reinforcements per combat room: HEAT 0=3 (12), HEAT 1=5 (+2, 20), HEAT 2=6 (+3, 24), HEAT 3=7 (+4, 28) */
  var W2_POS = { /* t4582u: every landing on open floor, clear of shelves, desks, bikes and walls (runtime snap below is the safety net) */
    dbay:  [[500, 460], [740, 600], [980, 560], [640, 420]],
    dcold: [[420, 480], [500, 620], [800, 450], [540, 560]],
    dbike: [[500, 540], [700, 720], [660, 470], [620, 620]],
    dloft: [[400, 620], [500, 350], [880, 720], [960, 560]]
  };
  /* t4582u runtime guard: open walkable floor with margin, and facing Ryo / the open room (never into a wall) */
  var FIX_ROOMS = ['dbay', 'dcold', 'dbike', 'dloft'];
  function gridSolid(D, x, y) { try { if (!D.G || !D.G.g) D.G = intGrid(D); var G = D.G, c = D.cell || 15, gx = Math.floor(x / c), gy = Math.floor(y / c); if (gx < 0 || gy < 0 || gx >= G.gw || gy >= G.gh) return true; return !!G.g[gy * G.gw + gx]; } catch (e) { return false; } }
  function openFloor(D, x, y, m) { m = m == null ? 22 : m; var pts = [[0, 0], [0, -m], [0, m], [-m, 0], [m, 0], [-m, -m], [m, -m], [-m, m], [m, m]];
    for (var i = 0; i < pts.length; i++) if (gridSolid(D, x + pts[i][0], y + pts[i][1])) return false; return true; }
  function nearestOpen(D, x, y) { if (openFloor(D, x, y)) return [x, y];
    for (var r = 20; r <= 420; r += 20) for (var a = 0; a < 24; a++) { var an = a * Math.PI / 12, nx = Math.round(x + Math.cos(an) * r), ny = Math.round(y + Math.sin(an) * r); if (openFloor(D, nx, ny)) return [nx, ny]; }
    return [x, y]; }
  root.FFF_M2FIX = { open: function (x, y) { var D = INT[C2R[room()]]; return D ? nearestOpen(D, x, y) : [x, y]; } };
  function faceGuard() { try {
    var k = room(); if (FIX_ROOMS.indexOf(k) < 0 || E().seal_depot || !W.ryo) return;
    var D = INT[C2R[k]]; if (!D) return;
    (W.dgF || []).forEach(function (f) {
      if (!f || f.dead || !f.s || !/^(dp356_|dpw2_)/.test(String(f.key || ''))) return;
      var s = f.s;
      if (!openFloor(D, s.x, s.y, 12)) { var o = nearestOpen(D, s.x, s.y); s.x = o[0]; s.y = o[1]; f.hx = o[0]; f.hy = o[1]; f.tx = null; try { place(s, 0); } catch (eP) {} }
      if (/^(dp356_|dpw2_)/.test(String(f.key)) && /^dpw2_/.test(String(f.key))) { /* landing spots of Wave 2 must be open too */
        if (f.hx != null && !openFloor(D, f.hx, f.hy)) { var o2 = nearestOpen(D, f.hx, f.hy); f.hx = o2[0]; f.hy = o2[1]; f.tx0 = o2[0]; f.ty0 = o2[1]; if (f.tx != null) { f.tx = o2[0]; f.ty = o2[1]; } } }
      var dx = W.ryo.x - s.x, dy = W.ryo.y - s.y;
      if (f.st === 'walk' && f.tx != null && Math.hypot(f.tx - s.x, f.ty - s.y) > 12 && /^dpw2_/.test(String(f.key)) && !f._arrived) return; /* still striding in from the door */
      if (/^dpw2_/.test(String(f.key)) && f.tx != null && Math.hypot(f.tx - s.x, f.ty - s.y) <= 12) f._arrived = 1;
      /* CH12-POLISH: facing belongs to the patrol step (dgFrame + waddle). Do not spin an idle man toward the room centre; that stared him into walls and fought the walk cycle. */
    });
  } catch (eF) {} }
  /* faceGuard rides dgFrame. No always-on interval. */
  if (typeof lieEl === 'function') { var lie0 = lieEl; lieEl = function (id) { /* t4582u: a downed depot man lies in Masa's orange look, never the purple K1 sheet */
      try { var k = room(); if (inDep(k) && !E().seal_depot && id === 'c2_boso' && IMG.c2_bosoD_lie) { arguments[0] = 'c2_bosoD'; } } catch (eL) {}
      return lie0.apply(this, arguments); }; }
  function drawnDir(f) { /* t4582u: foes patrol facing where they walk; a man walking toward the north wall showed his back. Depot foes always show the side toward Ryo. */
    try { var s = f.s, e = s.el; if (!e || !W.ryo) return; var dx = W.ryo.x - s.x, dy = W.ryo.y - s.y;
      var want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3);
      if (want === 3) want = 0; /* Ryo north of him: still show the front, never the back into the room */
      var cur = e.getAttribute('data-dir'); if (cur == null || +cur === want) return;
      var bp = e.style.backgroundPosition || ''; var m = /^(\S+)\s+(\S+)$/.exec(bp.trim()); if (!m) return;
      var yv = parseFloat(m[2]); if (!isFinite(yv)) return; var unit = m[2].replace(/[-\d.]/g, '');
      var step = (yv + 3 * (unit === 'px' ? 1 : 1)); /* rows are evenly spaced from -3px */
      var rowH = null; var rows = { 0: -3, 1: -113, 2: -223, 3: -332 };
      var bs = e.style.backgroundSize || '';
      e.style.backgroundPosition = m[1] + ' ' + rows[want] + 'px'; e.setAttribute('data-dir', '' + want); s.bwd = want;
    } catch (eD) {} }
  var fg0 = faceGuard;
  /* hotfix t4646u: no drawnDir override; walking depot foes keep the direction dgFrame / waddle draw for their movement (no moonwalk). */
  if (typeof dgFrame === 'function') { var dgF0 = dgFrame; dgFrame = function () { var r = dgF0.apply(this, arguments); try { faceGuard(); } catch (e) {} return r; }; }
  function waveCount(h) { return h >= 1 ? 1 : 0; } /* CH12-POLISH: one reinforcement on the open loop. A stack of four was blocking the aisle. */
  var BAN_RK = null;
  function waveBanner(txt) { try { BAN_RK = room();
    var old = document.getElementById('dpWaveBan'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'dpWaveBan'; el.textContent = txt;
    (document.getElementById('world') || document.body).appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 6000);
  } catch (e) {} }
  function pickRoomDoors(k) {
    var D = INT['c2_nq_' + k], doors = (D && D.spots || []).filter(function (q) { return q.to && q.at; });
    if (!doors.length) return [[W2_POS[k][0][0], W2_POS[k][0][1]]];
    var rx = (W.ryo && W.ryo.x) || 500, ry = (W.ryo && W.ryo.y) || 500;
    doors.sort(function (a, b) {
      var da = Math.hypot(a.at[0] - rx, a.at[1] - ry), db = Math.hypot(b.at[0] - rx, b.at[1] - ry);
      return db - da; /* farthest doorway from Ryo first */
    });
    return doors.map(function (q) { return [q.at[0], q.at[1]]; });
  }
  function waveFlash() { try {
    var fl = document.createElement('div');
    fl.style.cssText = 'position:fixed;inset:0;z-index:68;pointer-events:none;background:rgba(255,36,48,.28);transition:opacity .45s ease-out';
    (document.getElementById('world') || document.body).appendChild(fl);
    requestAnimationFrame(function () { fl.style.opacity = '0'; });
    setTimeout(function () { if (fl.parentNode) fl.remove(); }, 500);
  } catch (e) {} }
  function waveCheck(k) { try {
    if (!k || E().seal_depot || !W2_POS[k]) return;
    var h = raidHeat(), n = waveCount(h); if (!n) return;
    var st = ST(); st.w2 = st.w2 || {};
    var S = c2S(); S.f = S.f || {};
    var baseN = (DP && DP.PATROL_N && DP.PATROL_N[k]) || 0;
    if (baseN > 0 && DP.downIn(k) < baseN) return; /* wait until Wave 1 cleared */
    var pts = W2_POS[k].slice(0, n), doors = pickRoomDoors(k), spawned = 0;
    W.dgF = W.dgF || [];
    pts.forEach(function (pt, i) {
      var key = 'dpw2_' + k + '_' + i;
      if (S.f[key]) return;
      if (W.dgF.some(function (f) { return f.key === key && !f.dead; })) return;
      var dr = doors[i % doors.length];
      var kinds = ['c2_rider_loader', 'c2_rider_mechanic', 'c2_boso'];
      var fid = kinds[i % kinds.length];
      var lkW = root.FFF_LOOK; root.FFF_LOOK = { c2_boso: 'c2_bosoD' };
      var hgt = (root.FFF_DEP356 && FFF_DEP356.depH) ? FFF_DEP356.depH(fid) : SPH;
      var sp; try { sp = intSprite(fid + '_map', hgt, 'dgfoe'); } finally { root.FFF_LOOK = lkW; }
      sp.el.dataset.who = fid; sp.el.classList.add('foe', 'c2foe', 'dp356', 'dpw2'); sp.el.dataset.cel = 1;
      var poly = root.FFF_DEP356 && FFF_DEP356.ROUTES && FFF_DEP356.ROUTES[k];
      var DD = INT[C2R[k]], xy = dr, seg = 0, goal = pt, ang = Math.atan2(pt[1] - dr[1], pt[0] - dr[0]);
      if (poly && poly.length >= 2) { seg = 0; xy = DD ? nearestOpen(DD, poly[0][0], poly[0][1]) : poly[0]; goal = poly[1]; ang = Math.atan2(goal[1] - xy[1], goal[0] - xy[0]); }
      else { xy = DD ? nearestOpen(DD, pt[0], pt[1]) : pt; }
      var crowded = (W.dgF || []).some(function (f) { return f && f.s && !f.dead && Math.hypot(f.s.x - xy[0], f.s.y - xy[1]) < 140; });
      if (crowded) return;
      sp.x = xy[0]; sp.y = xy[1]; place(sp, 0); try { waddle(sp, 0, ang); } catch (eW) {}
      W.dgF.push({ key: key, id: fid, s: sp, hx: xy[0], hy: xy[1], tx0: xy[0], ty0: xy[1], tr: 2000, c2: 1, grp: 'dpw2_' + k, crew: null, tx: null, ty: null, wait: 0.4, st: 'look', stun: 0, lv: depLv(), fa: ang, lk0: ang, dpLoop: poly ? 1 : 0, dpRoute: poly || null, route: poly || null, ri: seg, dpPhase: seg, dirR: 1, goal: goal });
      spawned++;
    });
    if (spawned && (st.w2[k] || 0) < n) { st.w2[k] = n; sv(); snd('alert', 0.55); waveFlash(); waveBanner('ALARM REINFORCEMENTS! WAVE 2/2 (+' + n + ')'); dv('wave2:' + k + ':' + n); }
  } catch (eW) { dv('err:wave2:' + (eW && eW.message)); } }
  function yardBrief() { try {
    if (room() !== 'dyard' || E().seal_depot || ST().briefed || busy()) return;
    ST().briefed = 1; sv(); dv('yard:brief');
    talk([['aoi', 'Masa\u2019s barred behind the Lift Shutter. Clear each room to unlock the next: Loading Bay for the Cold Key, Cold Store for the Loft Key, Bike Bay for the Lift Key, and Dispatch Office for the Shutter Override.'],
      ['ryo', 'Watch the Raid Clock and alarm. Higher HEAT brings reinforcements rushing in and powers up Masa — finish fights fast or hit the Bike Bay alarm breaker.']]);
  } catch (eB) {} }
  /* Turn-based battle Heat pressure: <=3 turns FAST CLEAR, >=4 turns +1 HEAT */
  if (typeof onFightEnd === 'function') { var ofeR = onFightEnd; onFightEnd = function (win, c) {
    var r = ofeR.apply(this, arguments);
    try { if (win && c && c.dgk && /^(dp356_|dpw2_)/.test(String(c.dgk)) && !E().seal_depot) {
      var b = root.FFF_UI && FFF_UI.ST && FFF_UI.ST.b;
      var turns = (b && b.s && b.s[0] && b.s[0].turns) | 0;
      if (turns >= 4) { setRaidHeat(raidHeat() + 1, 'slow_fight'); try { toast('Crew radioed in (' + turns + ' turns)! +1 HEAT'); } catch (e) {} }
      else if (turns > 0) { try { toast('FAST CLEAR (' + turns + ' turns)! Alarm held steady.'); } catch (e) {} }
      setTimeout(function () { waveCheck(room()); depotHud(); }, 450);
    } } catch (eF) {}
    return r; }; }
  P5.depotHud = depotHud; P5.waveCheck = waveCheck;
  if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { build(); gate(); waveCheck(room()); depotHud(); if (room() === 'dyard' && !ST().briefed) setTimeout(yardBrief, 350); } catch (e) { dv('err:build:' + (e && e.message)); } return r; }; }
  var lastTick = 0;
  if (typeof c2Frame === 'function') { var fk0 = c2Frame; c2Frame = function (dt) { var r = fk0.apply(this, arguments); try {
    var k = room(), inD = inDep(k) && !E().seal_depot;
    if (inD && !busy() && !W.dgFight && k !== 'dclock' && k !== 'dshut') {
      var st = ST(), prev = st.raidSec || 0, next = prev + Math.min(dt || 0.016, 0.1);
      st.raidSec = next;
      var step0 = Math.floor(prev / 150), step1 = Math.floor(next / 150);
      if (step1 > step0) { sv(); } /* GG-241: the Raid Clock no longer raises Heat; past the schedule it is Overtime (FFF_MBAL) */
    }
    var now = performance.now(); if (now - lastTick > 250) { lastTick = now; depotHud(); }
  } catch (e) {} return r; }; }
  /* the yard gate on the street: a real gate in the depot fence. Locked (chain + padlock across the leaves) until the depot opens for this run
   * (Nails' run: p5Enter, the step where "Masa's Medallion" opens; other runs: the landmark rule), open once it does. A locked try makes the padlock jump and clank, then the old line plays. */
  var GEL = null;
  function gateOpen() { try { var nr = (E().run_fac === 'arc'); if (nr) return !!(root.FFF_S2P5 && FFF_S2P5.p5Enter ? FFF_S2P5.p5Enter() : false); return typeof c2LmOpen === 'function' ? !!c2LmOpen('depot') : false; } catch (e) { return false; } }
  function gate() { var k = room(); if (k !== 'town') { if (GEL && GEL.parentNode) GEL.parentNode.removeChild(GEL); GEL = null; return; } css(); var h = host(); if (!h) return; var op = gateOpen();
    if (!GEL || !GEL.isConnected) { GEL = document.createElement('i'); GEL.className = 'wprop bdgate'; var A = P5.DEPOT_DOOR.r; GEL.style.left = (A[0] - 6) + 'px'; GEL.style.width = (A[2] - A[0] + 12) + 'px'; GEL.style.top = (A[1] - 150) + 'px'; GEL.style.height = '186px'; GEL.style.zIndex = Math.round(A[3]) + 400;
      GEL.innerHTML = '<i class="post l"></i><i class="post r"></i><i class="beam">\u8ca8\u7269\u30c7\u30dd</i><u class="a"></u><u class="b"></u><b class="chain"></b>'; h.appendChild(GEL); }
    GEL.classList.toggle('open', op); GEL.dataset.open = op ? 1 : 0; }
  P5.gate = gate; P5.gateOpen = gateOpen;
  if (typeof c2ActC === 'function') { var ac0 = c2ActC; c2ActC = function (k, a) { try { if (a === 'lk_depot' && k === 'town' && !gateOpen() && GEL) { var b = GEL.querySelector('b'); if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } snd('clash', 0.35); dv('gate:locked'); } } catch (e) {} return ac0.apply(this, arguments); }; }
  /* ambush and Alley Cat in every crew room: the depot rooms are crew rooms, not hubs (inSafe false), except the Time clock safe room.
   * Before, inSafe() was true in every Chapter 2 room that is not the town or a landmark, so ambCtxOk() refused the ambush button, tap ambush and Alley Cat
   * (they call it with no foe, between frames, so the GGD-356 landmark flag never covered them). Same rule as the Warehouse / Motors / Gym bases. */
  if (typeof inSafe === 'function') { var sf0 = inSafe; inSafe = function () { try { var k = room(); if (inDep(k) && !(DP && DP.SAFE && DP.SAFE[k])) return false; } catch (e) {} return sf0.apply(this, arguments); }; }
  dv('ready');
})(window);
/* @@MASA2_END */
/* @@BDOOR_ALL_BEGIN */
/* ALL-BUILDINGS FRAMED DOORS (Ernest t4573u-t4575u): themed framed walk-through doors & pop-out locks across all Ch1 & Ch2 buildings.
 * Leaves Masa's depot (dyard..dshut, c2_depot, lk_depot), open outdoor paths, Gouki's existing .gkside, and frozen Ch3 untouched. */
(function (root) { 'use strict';
  if (root.FFF_BDOOR_ALL) return;
  function dv(k) { try { ev('world:bdoorAll:' + k); } catch (e) {} }
  function snd(n, g, rate) { try { AU.play(n, { gain: g == null ? 0.45 : g, rate: rate || 1 }); } catch (e) {} }

  var MASA_IDS = { c2_depot: 1, c2_nq_dyard: 1, c2_nq_dclock: 1, c2_nq_dbay: 1, c2_nq_dcold: 1, c2_nq_dbike: 1, c2_nq_dloft: 1, c2_nq_dant: 1, c2_nq_dshut: 1 };
  var OUTDOOR_IDS = {
    c2_roof: 1, c2_waga_st: 1,
    c2_ms_bridge: 1, c2_ms_minato: 1, c2_ms_quay: 1, c2_ms_approach: 1,
    c2_gs_udon: 1, c2_gs_west: 1, c2_gs_hotel: 1, c2_gs_wall: 1, c2_gs_bath: 1,
    c2_js_chuo: 1, c2_js_eside: 1, c2_js_neblk: 1, c2_js_strip: 1,
    c2_jr_hr: 1, c2_jr_wc: 1, c2_jr_ud: 1, c2_jr_ww: 1, c2_jr_bt: 1
  };
  var TOWN_DOORS = {
    /* Modern shops & hubs (wood / glass) */
    c2gym: { th: 'wood', two: 0 },
    n13gekko: { th: 'wood', two: 0 },
    ln_e_door: { th: 'wood', two: 1 },
    nq_e_hotel: { th: 'wood', two: 1 },
    j6_e_kara: { th: 'wood', two: 1 },
    j6_e_hchuo: { th: 'wood', two: 1 },
    s2_e_mshop: { th: 'wood', two: 0 },
    s2_e_mina: { th: 'wood', two: 0 },
    /* Traditional shops & bathhouse (sliding wood / shoji) */
    c2cli: { th: 'shoji', two: 1 },
    s2_e_waga: { th: 'shoji', two: 1 },
    nq_e_udon: { th: 'shoji', two: 1 },
    j6_e_ramen: { th: 'shoji', two: 1 },
    j6_e_izak: { th: 'shoji', two: 1 },
    lm_sento: { th: 'shoji', two: 1, lm: 'sento', lock: 'chain' },
    s2_e_boat: { th: 'shoji', two: 1 },
    /* Industrial / gang bases / arcade / tower (heavy steel) */
    nq_e_motors: { th: 'steel', two: 1 },
    s2_e_gar: { th: 'steel', two: 1 },
    lm_arcade: { th: 'steel', two: 1, lm: 'arcade', lock: 'pad' },
    lm_game: { th: 'arcade', two: 1, lm: 'game', lock: 'pad' },
    bouncer: { th: 'steel', two: 1 },
    j6_e_ckoff: { th: 'steel', two: 0 },
    lk_tower: { th: 'steel', two: 1, lm: 'roof', lock: 'bar' } /* v6.7.16: roof, not tower */
  };

  var SHOJI_ROOMS = {
    c2_clinic: 1, c2_nq_udon: 1, c2_nq_waga: 1, c2_j6_ramen: 1, c2_j6_izak: 1, c2_nq_boat: 1,
    c2_sento: 1, c2_nq_sentoU: 1, c2_nq_sentoK: 1
  };
  /* v6.7.24: Japanese interiors + Ch1 school rooms use sideways sliding (hikido) doors; standard rooms swing away into the recess */
  var SLIDE_ROOMS = Object.assign({ hall: 1, room: 1, train: 1, c1a: 1, c1b: 1, cmus: 1 }, SHOJI_ROOMS);
  var ARCADE_ROOMS = { c2_game: 1, c2_j6_gc: 1, c2_j6_gcback: 1, c2_j6_gccard: 1, c2_j6_gccam: 1 };
  var STEEL_ROOMS = {
    cf_cooler: 1, cf_dock: 1, dh_field: 1, dr_field: 1,
    c2_nq_motors: 1, c2_nq_gar: 1,
    c2_arcade: 1, c2_j6_castock: 1, c2_j6_cahold: 1, c2_ns_nback: 1,
    c2_club: 1, c2_ckback: 1, c2_j6_ckoff: 1, c2_j6_cadoor: 1, c2_j6_cacage: 1, c2_j6_cacam: 1
  };

  function themeFor(roomId) {
    if (SHOJI_ROOMS[roomId]) return 'shoji';
    if (ARCADE_ROOMS[roomId]) return 'arcade';
    if (STEEL_ROOMS[roomId] || roomId.indexOf('sf_') === 0 || roomId.indexOf('c2_gw_') === 0) return 'steel';
    return 'wood';
  }

  var EXTRA_DOOR_IDS = {
    gN: 1, gS: 1, gE: 1, gW: 1, exit: 1, exit2: 1, exit3: 1, door: 1, ndoor: 1, tdoor: 1, odoor: 1, deep: 1,
    d1: 1, d2: 1, d3: 1, d4: 1, d5: 1, hr_down: 1, mh_door: 1,
    /* v6.7.23: s2_to_lobby & s2_to_shop painted flush on canvas by S2P.minaShop/minaLobby */
    j6_kara_b2: 1, j6_kara_b3: 1, j6_kara_b4: 1,
    j6_h_707: 1, j6_h_door: 1, j6_h_lift: 1,
    j6_gc_staff: 1, jb_door_prize: 1, jb_door_cam: 1,
    nq_w_staff: 1, nq_w_up: 1, nq_w_back_sentoU: 1, nq_w_back_sentoK: 1,
    ca_bk_door: 1, ca_st_door: 1, ca_hd_door: 1, ns_back_exit: 1
  };

  var EXEMPT_PORTAL_RE = /(?:^|_)(?:hr_down|elev|lift|freight|stair|stup|escal|shut|arch)(?:$|_)/i;
  function isExemptPortal(D, sp) {
    var id = typeof sp === 'string' ? sp : (sp && sp.id) || '';
    if (!id) return false;
    if (EXEMPT_PORTAL_RE.test(id)) return true;
    var lab = (sp && typeof sp === 'object' && sp.lab) ? String(sp.lab) : '';
    if (/elevator|lift|stairs|shutter|archway/i.test(lab)) return true;
    return false;
  }
  /* v6.7.23 (Erik duplicate-door rule): Hase Repair <-> Minato-so Lobby connecting doors are painted on the canvas
   * by S2P.minaShop/minaLobby (sideDoor). Never stamp a .bdoor overlay on them, even though TRANS.s2_to_lobby/s2_to_shop are set. */
  var SKIP_BDOOR_IDS = { s2_to_lobby: 1, s2_to_shop: 1 };
  function isIntDoorSpot(id) {
    if (!id) return false;
    if (SKIP_BDOOR_IDS[id]) return false;
    if (isExemptPortal(null, id)) return false;
    if (EXTRA_DOOR_IDS[id]) return true;
    if (id.indexOf('gw_d_') === 0) return true;
    if (typeof TRANS !== 'undefined' && TRANS[id]) return true;
    return false;
  }

  var CSS = '' +
    /* Wood / Glass theme (Ch1 school & dungeons, Ch2 modern shops/hubs) */
    '.wprop.bdoor.t-wood{background:linear-gradient(90deg,#331f12,#694126 30%,#4e2f1b 72%,#26160c);box-shadow:inset 0 0 0 2px #1a100a,0 3px 6px rgba(0,0,0,.42)}' +
    '.wprop.bdoor.t-wood.sE,.wprop.bdoor.t-wood.sW{box-shadow:inset 0 0 0 2px #1a100a,0 0 0 5px #5a3820,0 0 0 7px #1a100a,0 3px 6px rgba(0,0,0,.42)}' +
    '.wprop.bdoor.t-wood u{background:linear-gradient(180deg,rgba(255,235,200,.14) 0 36%,rgba(0,0,0,.22) 36% 38%,rgba(255,255,255,0) 38% 100%),linear-gradient(90deg,#52311c,#8e5934 18%,#a36b42 50%,#87522e 82%,#4a2b18)}' +
    '.wprop.bdoor.t-wood u::before{left:16%;right:16%;top:9%;height:26%;border:2px solid #2b190e;border-radius:2px;background:linear-gradient(145deg,#e2f2fc 0%,#a9cbe0 52%,#7aa1ba 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.55)}' +
    '.wprop.bdoor.t-wood u::after{right:11%;top:54%;width:9px;height:9px;border-radius:50%;background:linear-gradient(180deg,#f5dc82,#b88c2c);box-shadow:0 0 0 2px #24160d}' +
    '.wprop.bdoor.t-wood.two u.b::after{right:auto;left:11%}' +
    /* Traditional Sliding Shoji / Cedar theme (Ch2 Wagashi, Udon, Ramen, Izakaya, Clinic, Bathhouse) */
    '.wprop.bdoor.t-shoji{border-radius:3px 3px 0 0;overflow:hidden;background:linear-gradient(90deg,#3d2616,#754b2c 30%,#5a371f 70%,#301d10);box-shadow:inset 0 0 0 2px #1c110a,inset 0 5px 0 #26160c,0 3px 6px rgba(0,0,0,.4)}' +
    '.wprop.bdoor.t-shoji.sE,.wprop.bdoor.t-shoji.sW{overflow:visible;box-shadow:inset 0 0 0 2px #1c110a,0 0 0 5px #6b4326,0 0 0 7px #1c110a,0 3px 6px rgba(0,0,0,.4)}' +
    '.wprop.bdoor.t-shoji s{background:linear-gradient(180deg,#1a120c,#3b2818 55%,#6b4826);box-shadow:inset 0 0 10px rgba(0,0,0,.8)}' +
    '.wprop.bdoor.t-shoji u{border-radius:0;transition:transform .48s cubic-bezier(.3,.7,.3,1);box-shadow:inset 0 0 0 3px #4b2d18;' +
      'background:linear-gradient(180deg,transparent 0 64%,#5a371f 64% 66%,#7c4f2d 66% 100%),' +
      'repeating-linear-gradient(90deg,transparent 0 15px,rgba(75,45,24,.88) 15px 17px),' +
      'repeating-linear-gradient(180deg,transparent 0 17px,rgba(75,45,24,.88) 17px 19px),' +
      'linear-gradient(180deg,#fbf2dc,#eedbb5 64%,#7c4f2d 64%)}' +
    '.wprop.bdoor.t-shoji u::before{display:none}' +
    '.wprop.bdoor.t-shoji u::after{right:14%;top:53%;width:7px;height:14px;border-radius:2px;background:#2b180d;box-shadow:inset 0 0 0 1px #8c5c36}' +
    '.wprop.bdoor.t-shoji.two u.b::after{right:auto;left:14%}' +
    '.wprop.bdoor.t-shoji.ajar u.a{transform:translateX(-34%)}.wprop.bdoor.t-shoji.ajar u.b{transform:translateX(34%)}' +
    '.wprop.bdoor.t-shoji.swing u.a{transform:translateX(-72%)}.wprop.bdoor.t-shoji.swing u.b{transform:translateX(72%)}' +
    /* Industrial / Gang Base Steel theme (Ch1 Storehouse, Ch2 bases, Central Tower, Club Kitsune) */
    '.wprop.bdoor.t-steel u::before{display:block;left:10%;right:10%;top:47%;height:6px;border:2px solid #1c1622;border-radius:3px;background:linear-gradient(180deg,#f1f4f7,#9aa3ad)}' +
    /* Neon Game Center Arcade Steel variant */
    '.wprop.bdoor.t-arcade{background:linear-gradient(90deg,#1a1728,#362e52 30%,#241f38 70%,#12101d);box-shadow:inset 0 0 0 2px #120f1c,0 0 8px rgba(72,216,255,.35),0 3px 6px rgba(0,0,0,.5)}' +
    '.wprop.bdoor.t-arcade.sE,.wprop.bdoor.t-arcade.sW{box-shadow:inset 0 0 0 2px #120f1c,0 0 0 5px #382f57,0 0 0 7px #120f1c,0 0 8px rgba(72,216,255,.35)}' +
    '.wprop.bdoor.t-arcade u{background:linear-gradient(180deg,rgba(72,216,255,.14) 0 4%,transparent 4% 100%),linear-gradient(90deg,#2c2b3d,#565474 18%,#68658a 50%,#4f4d6b 82%,#262536)}' +
    '.wprop.bdoor.t-arcade u::before{display:block;left:12%;right:12%;top:47%;height:6px;border:2px solid #161224;border-radius:3px;background:linear-gradient(180deg,#b8f2ff,#4ec6e8)}' +
    /* Subtle flush South-wall exit sill (never covers Ryo) */
    '.wprop.bsill{position:absolute;pointer-events:none;border-radius:2px;box-shadow:inset 0 0 0 1px rgba(18,14,22,.7),0 1px 4px rgba(0,0,0,.35)}' +
    '.wprop.bsill.t-wood{background:linear-gradient(180deg,#7a4f2d,#4a2c17)}' +
    '.wprop.bsill.t-shoji{background:linear-gradient(180deg,#9b6a3e,#5e3a1e)}' +
    '.wprop.bsill.t-steel,.wprop.bsill.t-arcade{background:linear-gradient(180deg,#7b848e,#3b414a)}' +
    /* v6.7.30 review: vertical side-wall doors for the 3 review buildings. Slim, no diagonal skew, flush on the east/west wall. */
    '.wprop.bdoor.vside.sW{box-shadow:inset 0 0 0 2px #120c08, inset -3px 0 0 #3a2416, 3px 0 0 #0c0907, 0 2px 3px rgba(0,0,0,.4)!important}' +
    '.wprop.bdoor.vside.sE{box-shadow:inset 0 0 0 2px #120c08, inset 3px 0 0 #3a2416, -3px 0 0 #0c0907, 0 2px 3px rgba(0,0,0,.4)!important}' +
    '.wprop.bdoor.vside{transform:none!important;transition:none!important;overflow:visible!important;border-radius:1px!important;background:#1a120c!important;box-shadow:inset 0 0 0 2px #120c08,0 1px 2px rgba(0,0,0,.35)!important}' +
    '.wprop.bdoor.vside s{left:2px!important;right:2px!important;top:2px!important;bottom:2px!important;background:linear-gradient(90deg,#030407,#0c1016 60%,#05070b)!important}' +
    '.wprop.bdoor.vside s::after{opacity:0!important}' +
    '.wprop.bdoor.vside u.a{top:2px!important;bottom:2px!important;left:2px!important;right:2px!important;width:auto!important;border-radius:1px!important;background:linear-gradient(90deg,rgba(255,255,255,.08),transparent 42%,rgba(0,0,0,.2)),linear-gradient(180deg,#7a4c2c,#9a623a 42%,#84522f 78%,#623c22)!important;box-shadow:inset 0 0 0 1.5px #2a1a10!important;transition:transform .24s cubic-bezier(.25,.8,.25,1),width .24s cubic-bezier(.25,.8,.25,1),left .24s cubic-bezier(.25,.8,.25,1),right .24s cubic-bezier(.25,.8,.25,1)!important}' +
    '.wprop.bdoor.vside u::before{display:block!important;left:34%!important;right:34%!important;top:8%!important;height:22%!important;border:1.5px solid #1c1622!important;border-radius:1px!important;background:linear-gradient(180deg,#e7f2f7,#8eacbb 72%,#67808e)!important}' +
    '.wprop.bdoor.vside.sE u::after{right:auto!important;left:18%!important;top:52%!important;width:4px!important;height:4px!important}' +
    '.wprop.bdoor.vside.sW u::after{left:auto!important;right:18%!important;top:52%!important;width:4px!important;height:4px!important}' +
    '.wprop.bdoor.vside.sW.swing u.a{left:calc(100% - 2px)!important;right:auto!important;width:40px!important;transform-origin:0 50%!important;transform:perspective(180px) rotateY(34deg)!important;box-shadow:inset 0 0 0 1.5px #2a1a10,3px 2px 5px rgba(0,0,0,.4)!important}' +
    '.wprop.bdoor.vside.sE.swing u.a{left:auto!important;right:calc(100% - 2px)!important;width:40px!important;transform-origin:100% 50%!important;transform:perspective(180px) rotateY(-34deg)!important;box-shadow:inset 0 0 0 1.5px #2a1a10,-3px 2px 5px rgba(0,0,0,.4)!important}' +
    '.wprop.bdoor.vside.swing s::after{opacity:.25!important}';

  function ensureCss() {
    if (!document.getElementById('bdoorcss') && root.FFF_BDOOR && root.FFF_BDOOR.CSS) {
      var s0 = document.createElement('style'); s0.id = 'bdoorcss'; s0.textContent = root.FFF_BDOOR.CSS;
      (document.head || document.documentElement).appendChild(s0);
    }
    if (!document.getElementById('bdoorAllCss')) {
      var s = document.createElement('style'); s.id = 'bdoorAllCss'; s.textContent = CSS;
      (document.head || document.documentElement).appendChild(s);
    }
  }

  function host() { return (typeof layer !== 'undefined' && layer) || document.getElementById('wisp') || document.getElementById('wimap'); }

  function doorLockInfo(D, sp) {
    var id = sp.id, rid = D.id;
    /* Ch1 dungeon gates (v6.7.30 3-building split: key-locked pad vs story-locked noent vs preserved unique sub-boss locks) */
    try {
      if (D.lib && typeof LIBG !== 'undefined' && LIBG[D.lib] && LIBG[D.lib].doors && LIBG[D.lib].doors[id]) {
        var lL = LIBG[D.lib].doors[id].lock;
        if (lL === 'okey' || lL === 'akey') {
          var lS = (typeof libS === 'function') ? libS() : null;
          return (lS && lS.e && lS.e['open_' + lL]) ? null : 'pad';
        }
        if (lL === 'jam') {
          var lSj = (typeof libS === 'function') ? libS() : null;
          return (lSj && lSj.jam) ? null : 'noent';
        }
        if (lL === 'gate' || lL === 'boss') return null; /* preserve unique Library sub-boss lock art (dl_chain / headphone cables) */
      }
      if (D.art && typeof ARTG !== 'undefined' && ARTG[D.art] && ARTG[D.art].doors && ARTG[D.art].doors[id] && ARTG[D.art].doors[id].lock === 'wall') {
        return (typeof artMurN === 'function' && artMurN() >= 3) ? null : 'noent';
      }
      if (typeof ch1Gate === 'function') {
        var g = ch1Gate(sp);
        if (g === 'lock') {
          if (D.lib) return 'chain';
          return 'bar';
        }
      }
    } catch (e) {}
    /* Ch1 school hallway story-locked doors (no-entry seal naturally disappears on unlock) */
    if (rid === 'hall') {
      if (id === 'tdoor') { try { return (typeof nurseDone === 'function' && nurseDone()) ? null : 'noent'; } catch (e) { return 'noent'; } }
      if (id === 'd4' || id === 'd5') return 'noent';
    }
    /* Ch2 town landmarks (v6.7.16: consistent with guardOpen + c2LmOpen via c2BossDoorOpen) */
    if (rid === 'c2_town') {
      var td = TOWN_DOORS[id];
      if (td && td.lm) {
        try {
          var open = (typeof c2BossDoorOpen === 'function') ? c2BossDoorOpen(td.lm) : (typeof c2LmOpen === 'function' && c2LmOpen(td.lm));
          return open ? null : (td.lock || 'pad');
        } catch (e) {}
      }
      return null;
    }
    /* Ch2 Karaoke occupied booth */
    if (rid === 'c2_j6_kara' && id === 'j6_kara_b3') return 'pad';
    /* Ch2 Central Tower doors */
    if (rid.indexOf('c2_gw_') === 0 && id.indexOf('gw_d_') === 0) {
      if (sp.lab === 'Look') return 'bar';
      try {
        var gwk = (typeof c2S === 'function' && c2S().e && c2S().e.gw && c2S().e.gw.keys) || {};
        var GW_NEED = { gw_d_lob_stair: 'cardA', gw_d_dock_freight: 'freight', gw_d_ledg_stup: 'cardB', gw_d_teth_stup: 'gauge', gw_d_chamb_elev: 'express' };
        if (GW_NEED[id] && !gwk[GW_NEED[id]]) return 'key';
      } catch (e) {}
    }
    /* Nails' stealth / back room doors */
    try {
      var NS = root.FFF_NS;
      if (NS && NS.doorShut && D.c2 && NS.doorShut(id, D.c2)) return 'pad';
    } catch (e) {}
    return null;
  }

  function wallOf(D, sp) {
    var r = sp.r; if (!r) return null;
    if (D.id === 'c2_town') return 'T';
    var w = D.w || 1280, h = D.h || 900;
    var rw = r[2] - r[0], rh = r[3] - r[1];
    var o0 = D.open && D.open[0];
    /* Explicit directional gate IDs (fixes dl_ante gW etc.) */
    if (sp.id === 'gW') return 'W';
    if (sp.id === 'gE') return 'E';
    if (sp.id === 'gN') return 'N';
    if (sp.id === 'gS') return 'S';
    /* South exit along bottom edge */
    if (r[3] >= h - 68 && (sp.face === 0 || r[1] > h * 0.65)) return 'S';
    /* West side wall (fixes hall/dh_* exit [0,40,112,470] misclassified as North) */
    if (r[0] <= 105 && r[1] >= 20 && r[3] <= h - 50 && rw <= 140 && (r[1] >= 80 || rh >= 180)) return 'W';
    if (o0 && Math.abs(r[0] - o0[0]) <= 60 && rw < rh * 0.85 && r[1] >= 80) return 'W';
    /* East side wall */
    if (r[2] >= w - 105 && r[1] >= 20 && r[3] <= h - 50 && rw <= 140 && (r[1] >= 80 || rh >= 180)) return 'E';
    if (o0 && Math.abs(r[2] - o0[2]) <= 60 && rw < rh * 0.85 && r[1] >= 80) return 'E';
    /* North wall */
    if (r[1] <= h * 0.48) return 'N';
    return null;
  }

  /* v6.7.23 (Erik locked duplicate-door rule): align newer .bdoor wooden/steel/shoji door flush onto
   * the exact wall slot of the old flat painted door so it cleanly covers it (ONE crisp door, never offset/floating). */
  function boxFor(D, sp, side) {
    var r = sp.r, w = D.w || 1280, h = D.h || 900;
    var rw = r[2] - r[0], rh = r[3] - r[1];
    var o0 = D.open && D.open[0];
    if (side === 'T') {
      /* Exterior building entrance on c2_town */
      var bw = Math.min(120, Math.max(78, Math.round(rw)));
      var bh = 104;
      var cx = Math.round((r[0] + r[2]) / 2);
      var bot = (sp.face === 0) ? Math.round(r[1] + 24) : Math.round(r[3] + 2);
      return [Math.round(cx - bw / 2), Math.max(4, bot - bh), bw, bh, 100 + Math.round(bot) - 34];
    }
    if (side === 'N') {
      var ncx = Math.round((r[0] + r[2]) / 2);
      /* Karaoke Kitsune booths: align bottom flush to neon wall foot y=214 */
      if (D.id === 'c2_j6_kara' && /^j6_kara_b[234]$/.test(sp.id)) {
        return [Math.round(ncx - 62), 56, 124, 158, 12];
      }
      /* Train odoor (v6.7.24): compact hikido door strictly inside north wall strip (y=6..94, flush on baseboard o0[1]=96) */
      if (D.id === 'train' && sp.id === 'odoor') {
        return [Math.round(ncx - 38), 6, 76, 88, 12];
      }
      /* Bathhouse staff door: sit on the painted brown STAFF ONLY doorway frame.
         Painted frame is about x 1423..1549, y 146..300. The old 156x150 shoji box
         started at y 205 and left the painted door and glass showing above it. */
      if (D.id === 'c2_sento' && sp.id === 'nq_w_staff') {
        return [1423, 146, 126, 154, 12];
      }
      /* v6.7.24: universal baseboard clamp — bottom sill never hangs below o0[1] onto the wooden floor */
      var wallBot = o0 ? Math.min(Math.round(r[3]), Math.round(o0[1])) : Math.round(r[3]);
      var nw = Math.min(176, Math.max(78, Math.round(rw)));
      var maxH = Math.max(82, wallBot - 4);
      var nh = Math.min(144, maxH, Math.max(92, Math.round(rh)));
      var nt = Math.max(4, wallBot - nh);
      return [Math.round(ncx - nw / 2), nt, nw, nh, 12];
    }
    if (side === 'W') {
      /* v6.7.23: School Hallway west exit - proportional left-wall exit door */
      if (/^(hall|dh_art|dh_cafe|dh_field)$/.test(D.id) && sp.id === 'exit') return [2, 270, 38, 130, 14]; /* Dec 26: sill at floor level y=400 */
      /* v6.7.30: Library west side-door alignments (zero doubled doors) */
      if (D.id === 'dl_hall' && sp.id === 'gW') return [10, 344, 104, 178, 14];
      if (D.id === 'dl_ante' && sp.id === 'gW') return [124, 384, 44, 148, 14];
      if (D.id === 'dl_hall' && sp.id === 'gW') return [12, 346, 40, 174, 14];
      /* Flush on the room's actual west wall (o0[0]) covering the full painted door height */
      var wallL = o0 ? Math.round(o0[0]) : Math.round(r[2]);
      var bwW = Math.max(56, Math.min(76, Math.round(wallL - Math.max(2, r[0])) + 6));
      var wh = Math.min(244, Math.max(132, Math.round(rh)));
      var wy = Math.round((r[1] + r[3]) / 2 - wh / 2);
      var wx = Math.max(2, wallL - bwW + 6);
      return [wx, Math.max(20, Math.min(h - wh - 20, wy)), bwW, wh, 14];
    }
    if (side === 'E') {
      /* v6.7.30: Library east side-door alignments (fixes dl_stacks stray dx=-539 and doubled doors in dl_hall/dl_ante/dl_archive) */
      if (D.id === 'dl_stacks' && sp.id === 'gE') return [782, 426, 38, 130, 14];
      if (D.id === 'dl_hall' && sp.id === 'gE') return [1194, 346, 42, 168, 14];
      if (D.id === 'dl_ante' && sp.id === 'gE') return [1004, 278, 40, 188, 14];
      if (D.id === 'dl_archive' && sp.id === 'gE') return [1234, 346, 44, 214, 14];
      /* Flush on the room's actual east wall (o0[2]) covering the full painted door height */
      var wallR = o0 ? Math.round(o0[2]) : Math.round(r[0]);
      var bwE = Math.max(56, Math.min(76, Math.round(Math.min(w - 2, r[2]) - wallR) + 6));
      var eh = Math.min(244, Math.max(132, Math.round(rh)));
      var ey = Math.round((r[1] + r[3]) / 2 - eh / 2);
      var ex = Math.min(w - bwE - 2, wallR - 6);
      return [ex, Math.max(20, Math.min(h - eh - 20, ey)), bwE, eh, 14];
    }
    if (side === 'S') {
      var sw = Math.min(150, Math.max(86, Math.round(rw)));
      var scx = Math.round((r[0] + r[2]) / 2);
      return [Math.round(scx - sw / 2), Math.min(h - 14, Math.round(r[3] - 12)), sw, 10, 2];
    }
    return null;
  }

  function clearEwPatches(h) {
    try {
      var root = h || host();
      if (!root) return;
      root.querySelectorAll('.ewpatch').forEach(function (o) { o.remove(); });
    } catch (e) {}
  }
  /* Cover a pre-painted side door by copying the adjacent wall/floor from the same row,
     matching each column to the surface that sits at that x on a clean row above the door.
     Horizontal wall bands and baseboards stay aligned, so the patch does not read as a flat rectangle. */
  function paintEwPatches(h, roomId, jobs) {
    clearEwPatches(h);
    /* All resized-door room backgrounds are cleanly repainted offline in world/*.webp; no runtime .ewpatch overlays needed. */
    return;
    var bg = '';
    var bgEl = document.getElementById('wimap') || h;
    try { bg = getComputedStyle(bgEl).backgroundImage || ''; } catch (e) { return; }
    if (!bg || bg === 'none') {
      try { bg = getComputedStyle(h).backgroundImage || ''; } catch (e2) { return; }
    }
    var m = /url\(["']?([^"')]+)["']?\)/.exec(bg);
    if (!m) return;
    var img = new Image();
    img.onload = function () {
      try {
        if (!W.inside || W.inside.id !== roomId) return;
        var hostEl = host();
        if (!hostEl || hostEl !== h) return;
        clearEwPatches(h);
        var cv = document.createElement('canvas');
        cv.width = img.naturalWidth; cv.height = img.naturalHeight;
        var g = cv.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0);
        var sx = cv.width / Math.max(1, bgEl.offsetWidth || h.offsetWidth);
        var sy = cv.height / Math.max(1, bgEl.offsetHeight || h.offsetHeight);
        jobs.forEach(function (job) {
          var ob = job.box;
          if (job.side === 'N') {
            /* Cover the older, wider painted north door frame beside the standardized 88x144 door.
               Each row copies a clean wall column just right of the old frame, so wall bands and baseboard stay aligned. */
            var npx = Math.max(0, ob[0] - 18);
            var npw = ob[2] + 36;
            var npy = 0;
            var nph = Math.min(h.offsetHeight, ob[1] + ob[3] + 10);
            if (npx + npw > h.offsetWidth) npw = h.offsetWidth - npx;
            var npc = document.createElement('canvas');
            npc.width = Math.max(1, Math.round(npw * sx));
            npc.height = Math.max(1, Math.round(nph * sy));
            var npg = npc.getContext('2d');
            var rightEdge = Math.round((npx + npw) * sx);
            var srcX = -1;
            for (var cand = rightEdge + 3; cand < Math.min(cv.width - 3, rightEdge + 60); cand++) {
              var ok = true;
              for (var ty = Math.round(8 * sy); ty < Math.round((nph - 4) * sy); ty += Math.max(1, Math.round(6 * sy))) {
                var a = g.getImageData(cand, ty, 1, 1).data;
                var b2 = g.getImageData(cand + 2, ty, 1, 1).data;
                var dsum = Math.abs(a[0] - b2[0]) + Math.abs(a[1] - b2[1]) + Math.abs(a[2] - b2[2]);
                if (dsum > 36 || (a[0] < 60 && a[1] < 55 && a[2] < 55)) { ok = false; break; }
              }
              if (ok) { srcX = cand; break; }
            }
            if (srcX < 0) srcX = Math.min(cv.width - 1, rightEdge + 4);
            for (var ny = 0; ny < npc.height; ny++) {
              var scol = g.getImageData(srcX, Math.min(cv.height - 1, ny), 1, 1).data;
              npg.fillStyle = 'rgb(' + scol[0] + ',' + scol[1] + ',' + scol[2] + ')';
              npg.fillRect(0, ny, npc.width, 1);
            }
            var npatch = document.createElement('i');
            npatch.className = 'ewpatch';
            npatch.style.cssText = 'position:absolute;pointer-events:none;z-index:1;left:' + npx + 'px;top:' + npy + 'px;width:' + npw + 'px;height:' + nph + 'px;background-image:url(' + npc.toDataURL() + ');background-size:100% 100%;background-repeat:no-repeat;';
            h.insertBefore(npatch, h.firstChild);
            return;
          }
          var padIn = 22, padOut = 8, padY = 12;
          var px, pw;
          if (job.side === 'W') {
            px = Math.max(0, ob[0] - padOut);
            pw = ob[2] + padOut + padIn;
          } else {
            px = Math.max(0, ob[0] - padIn);
            pw = ob[2] + padIn + padOut;
          }
          /* Never paint past the rendered door's wall-side edge onto the wall or bookshelf.
             Leftover old-door pixels are covered only on the room side, or behind the door itself. */
          if (job.door) {
            if (job.side === 'W') {
              var wallL = job.door[0];
              if (px < wallL) { pw -= (wallL - px); px = wallL; }
            } else if (job.side === 'E') {
              var wallR = job.door[0] + job.door[2];
              if (px + pw > wallR) pw = wallR - px;
            }
          }
          if (pw < 1) return;
          var py = Math.max(0, ob[1] - padY);
          var ph = ob[3] + padY * 2;
          if (px + pw > h.offsetWidth) pw = h.offsetWidth - px;
          if (py + ph > h.offsetHeight) ph = h.offsetHeight - py;
          var pc = document.createElement('canvas');
          pc.width = Math.max(1, Math.round(pw * sx));
          pc.height = Math.max(1, Math.round(ph * sy));
          var pg = pc.getContext('2d');
          var refY = Math.round((py - 6) * sy);
          if (refY < 2) refY = Math.min(cv.height - 2, Math.round((py + ph + 6) * sy));
          refY = Math.max(0, Math.min(cv.height - 1, refY));
          var x0 = Math.round(px * sx);
          var x1 = Math.min(cv.width - 1, Math.round((px + pw) * sx));
          function pix(x, y) {
            x = Math.max(0, Math.min(cv.width - 1, x));
            y = Math.max(0, Math.min(cv.height - 1, y));
            var d = g.getImageData(x, y, 1, 1).data;
            return [d[0], d[1], d[2]];
          }
          function dist(a, b) {
            return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
          }
          var ref = [];
          for (var x = 0; x < cv.width; x++) ref.push(pix(x, refY));
          for (var yy = 0; yy < pc.height; yy++) {
            var srcY = Math.max(0, Math.min(cv.height - 1, Math.round(py * sy + yy)));
            for (var xx = 0; xx < pc.width; xx++) {
              var ax = Math.max(0, Math.min(cv.width - 1, x0 + xx));
              var want = ref[ax];
              var best = null, bestD = 1e9;
              var dir = job.side === 'W' ? 1 : -1;
              var start = dir > 0 ? x1 + 2 : x0 - 2;
              for (var k = 0; k < 46; k++) {
                var cx2 = start + dir * k;
                if (cx2 < 0 || cx2 >= cv.width) break;
                var dd = dist(ref[cx2], want);
                if (dd < bestD) { bestD = dd; best = cx2; }
                if (dd <= 12) break;
              }
              /* also try the outer side if interior match is poor */
              if (bestD > 28) {
                var dir2 = -dir;
                var start2 = dir2 > 0 ? x1 + 2 : x0 - 2;
                for (var k2 = 0; k2 < 28; k2++) {
                  var cx3 = start2 + dir2 * k2;
                  if (cx3 < 0 || cx3 >= cv.width) break;
                  var dd2 = dist(ref[cx3], want);
                  if (dd2 < bestD) { bestD = dd2; best = cx3; }
                  if (dd2 <= 12) break;
                }
              }
              var col = best == null ? pix(ax, srcY) : pix(best, srcY);
              pg.fillStyle = 'rgb(' + col[0] + ',' + col[1] + ',' + col[2] + ')';
              pg.fillRect(xx, yy, 1, 1);
            }
          }
          var patch = document.createElement('i');
          patch.className = 'ewpatch';
          patch.style.cssText = 'position:absolute;pointer-events:none;z-index:1;left:' + px + 'px;top:' + py + 'px;width:' + pw + 'px;height:' + ph + 'px;background-image:url(' + pc.toDataURL() + ');background-size:100% 100%;background-repeat:no-repeat;';
          h.insertBefore(patch, h.firstChild);
        });
      } catch (eP) { try { window.__ewPatchErr = String(eP && eP.stack || eP); } catch (eZ) {} }
    };
    img.onerror = function () { window.__ewPatchErr = "img error " + m[1]; };
    img.src = m[1];
  }

  var EL = {};
  var EW_VSIDE = { hall:1, room:1, hstaff:1, dh_art:1, dr_art:1, am_lobby:1, am_clay:1, am_kiln:1, am_hall:1, am_band:1, am_print:1, am_stage:1, dl_foyer:1, dl_hall:1, dl_peri:1, dl_av:1, dl_stacks:1, dl_carrels:1, dl_office:1, dl_copy:1, dl_gallery:1, dl_ante:1, dl_archive:1, dl_safeA:1, dl_safeB:1 }; /* review scope: Nurse, Arts & Crafts, Library only until Erik approves */
  function clear() {
    Object.keys(EL).forEach(function (id) { var e = EL[id]; if (e && e.parentNode) e.parentNode.removeChild(e); });
    EL = {};
    clearEwPatches();
  }

  /* v6.7.23: School Hallway west exit - repaint the old pale-blue glass exit baked into world/int_hall.webp
   * with the west-wall colour so only the one sideways wooden .bdoor shows. The patch is clipped to the painted
   * door's perspective outline (art px TL 36,118 / TR 203,150 / BR 203,903 / BL 36,938; world = art / 2), so no
   * rectangular step shows at its slanted top or bottom. Runs before every early return in build(). */
  function syncHallWestExit() {
    /* world/int_hall.webp west exit is cleanly repainted offline; remove any stale .hallwexit overlay. */
    try {
      var wm = document.getElementById('wimap'); if (!wm) return;
      var hp = wm.querySelector('.hallwexit');
      if (hp) hp.remove();
    } catch (eHW) {}
  }
  /* v6.7.23: leaving an interior for the overworld (intExit) never calls build(), so hide the patch there too. */
  if (typeof intExit === 'function') {
    var hx0 = intExit;
    intExit = function () {
      var r = hx0.apply(this, arguments);
      try { syncHallWestExit(); } catch (eHX) {}
      return r;
    };
  }

  function nUniformOk(rid, sid) {
    if (rid === 'dl_gallery' && sid === 'gN') return false; /* Library sub-boss barred gate */
    if (C2_GANG_BOSS_ROOMS[rid]) return false;
    return true;
  }
  function ewUniformOk(rid, sid) {
  if (rid === 'gy_side' && sid === 'gE') return false;
  if (rid === 'dl_hall' && sid === 'gW') return false; /* Reading Hall west double door */
  if (rid === 'dl_gallery' && sid === 'gN') return false;
  if (C2_GANG_BOSS_ROOMS[rid]) return false;
  return true;
  }
  var C2_GANG_BOSS_ROOMS = {
  c2_arcade:1, c2_j6_castock:1, c2_j6_cahold:1, c2_ns_nback:1,
  c2_game:1, c2_j6_gc:1, c2_j6_gcback:1, c2_j6_gccard:1, c2_j6_gccam:1,
  c2_sento:1, c2_nq_sentoU:1, c2_nq_sentoK:1,
  c2_depot:1, c2_nq_dyard:1, c2_nq_dclock:1, c2_nq_dbay:1, c2_nq_dcold:1, c2_nq_dbike:1, c2_nq_dloft:1, c2_nq_dant:1, c2_nq_dshut:1,
  c2_club:1, c2_ckback:1, c2_j6_ckoff:1, c2_j6_cadoor:1, c2_j6_cacage:1, c2_j6_cacam:1,
  c2_gw_lob:1, c2_gw_sec:1, c2_gw_mail:1, c2_gw_dock:1, c2_gw_ledg:1, c2_gw_assay:1, c2_gw_brk:1, c2_gw_teth:1, c2_gw_gal:1, c2_gw_trade:1, c2_gw_chamb:1, c2_gw_meet:1, c2_gw_elev:1
  };
  function build() {
    clear();
    syncHallWestExit();
    var I = W.inside; if (!I) return;
    var D = INT[I.id]; if (!D || !D.spots) return;
    /* Strict exclusions: Masa's depot, frozen Ch3, open outdoor streets/alleys */
    if (D.c3 || I.id.indexOf('c3_') === 0) { syncHallWestExit(); return; }
    if (MASA_IDS[I.id] || OUTDOOR_IDS[I.id]) { syncHallWestExit(); return; }
    try { var hp = host(); if (hp) hp.querySelectorAll('.wprop.bdoor[data-door]').forEach(function (o) { o.remove(); }); } catch (eC) {}
    ensureCss();
    var h = host(); if (!h) return;
    var isTown = (I.id === 'c2_town');
    var roomTheme = isTown ? null : themeFor(I.id);
    var built = 0;
    var ewPatchQueue = [];

    D.spots.forEach(function (sp) { if (sp) sp._bdoorVis = null; }); /* v6.7.32: activation follows the door drawn this visit */
    D.spots.forEach(function (sp) {
      if (!sp || !sp.r || EL[sp.id]) return;
      if (SKIP_BDOOR_IDS[sp.id]) return; /* v6.7.23: canvas-painted connecting doors, no .bdoor overlay */
      /* Keep Gouki's existing custom .gkside untouched */
      if (I.id === 'gy_side' && sp.id === 'gE') return;
      /* Keep Library sub-boss unique barred gate + dl_chain art untouched */
      if (I.id === 'dl_gallery' && sp.id === 'gN') return;

      var th, two;
      if (isTown) {
        var td = TOWN_DOORS[sp.id];
        if (!td) return;
        th = td.th; two = !!td.two;
      } else {
        if (!isIntDoorSpot(sp.id)) return;
        th = roomTheme;
        two = (th === 'shoji') || ((sp.r[2] - sp.r[0]) >= 112);
      }

      var side = wallOf(D, sp);
      if (!side) return;
      var b = boxFor(D, sp, side);
      if (!b) return;
      /* v6.7.30: regular Ch1/Ch2 East/West single doors match Library West Stacks gE (38x130).
         Keep the wall-side edge and the vertical center.
         Leave unique double doors, Ch1 sub-boss doors, and every Ch2 gang-boss building door untouched. */
      var ewOrig = b.slice();
      var ewUniform = false;
      if ((side === 'E' || side === 'W') && ewUniformOk(I.id, sp.id)) {
        var UW = 38, UH = 130;
        var cy = b[1] + b[3] / 2;
        /* Keep the wall-side edge: West stays on its left edge, East stays on its right edge.
           Centering pulled the resized door off the wall and left a floor strip. */
        if (side === 'E') b[0] = Math.round(b[0] + b[2] - UW);
        else b[0] = Math.round(b[0]);
        b[1] = Math.round(cy - UH / 2);
        b[2] = UW;
        b[3] = UH;
        ewUniform = true;
      }
      /* v6.7.30: regular North single doors match the classroom North single doors (88x144).
         Keep the horizontal center and the bottom sill on the wall foot.
         Leave sliding (hikido) doors, street facades, double doors, Ch1 sub-boss doors, and Ch2 gang-boss building doors untouched. */
      if (side === 'N' && !isTown && !two && !SLIDE_ROOMS[I.id] && nUniformOk(I.id, sp.id)) {
        var ncxU = b[0] + b[2] / 2;
        var nbotU = b[1] + b[3];
        b[0] = Math.round(ncxU - 44);
        b[1] = Math.max(0, Math.round(nbotU - 144)); /* Study Carrels wall is shorter than 144: keep the door inside the room top */
        b[2] = 88;
        b[3] = 144;
        if (ewOrig[2] > 88 || ewOrig[3] < 144) {
          ewPatchQueue.push({ id: sp.id, side: 'N', box: ewOrig });
        }
      }
      /* Regular double doors, including the Nurse's Office double sliding door, share 134x143.
         Keep the horizontal center and the bottom sill on the north wall foot.
         Leave street facades, Chapter 1 sub-boss doors, Chapter 2 gang-boss building doors,
         and the karaoke booth doors (their own neon wall-foot alignment) untouched.
         c2_sento nq_w_staff is aligned to its painted frame above, not to 134x143. */
      var dblUniform = false;
      if (side === 'N' && !isTown && two && I.id !== 'dl_gallery' && !C2_GANG_BOSS_ROOMS[I.id] && I.id !== 'c2_j6_kara') {
        var dcx = b[0] + b[2] / 2;
        var dbot = b[1] + b[3];
        var dOrig = b.slice();
        b[2] = 134;
        b[3] = 143;
        b[0] = Math.round(dcx - 67);
        b[1] = Math.round(dbot - 143);
        if (b[1] < 0) { b[3] = Math.round(dbot); b[1] = 0; }
        dblUniform = true;
        if (dOrig[2] > b[2] + 1 || dOrig[3] + 1 < b[3] || dOrig[0] < b[0] - 1 || dOrig[0] + dOrig[2] > b[0] + b[2] + 1) {
          ewPatchQueue.push({ id: sp.id, side: 'N', box: dOrig, door: b.slice() });
        }
      }
      /* Classroom/hallway single sliding doors share 88x144. hall.sdoor was 90x144.
         train.odoor stays in its compact north-wall strip: 144px tall would hang past baseboard o0[1]=96 onto the floor. */
      if (side === 'N' && I.id === 'hall' && sp.id === 'sdoor') {
        var scxS = b[0] + b[2] / 2;
        b[0] = Math.round(scxS - 44);
        b[2] = 88;
        b[3] = 144;
      }
      /* Hall single sliding doors: top 83 covers the painted frame recess, height 149
         keeps the bottom flush on the floor baseboard at y=232 (83+149=232). */
      if (side === 'N' && I.id === 'hall' && /^(d[1-4]|sdoor|tdoor)$/.test(sp.id)) {
        b[1] = 83;
        b[2] = 88;
        b[3] = 149;
      }
      /* v6.7.30: regular South single exit sills share one 120 CSS px width, centered on the exit.
         Wide lobby/double exits (opening wider than 150) stay wider. Gang-boss building exits untouched. */
      if (side === 'S' && !C2_GANG_BOSS_ROOMS[I.id] && (sp.r[2] - sp.r[0]) <= 150) {
        var scxU = b[0] + b[2] / 2;
        b[0] = Math.round(scxU - 60);
        b[2] = 120;
      }

      var e = document.createElement('i');
      if (side === 'S') {
        e.className = 'wprop bsill t-' + th;
        e.dataset.bdoor = sp.id;
        e.style.left = b[0] + 'px'; e.style.top = b[1] + 'px';
        e.style.width = b[2] + 'px'; e.style.height = b[3] + 'px';
        e.style.zIndex = b[4];
        h.appendChild(e); EL[sp.id] = e; built++;
        return;
      }

      var lk = doorLockInfo(D, sp);
      var shut = !!lk;
      var isSide = (side === 'E' || side === 'W');
      var useTwo = two && !isSide;
      var isSlide = !!(!isTown && SLIDE_ROOMS[I.id] && !isSide);
      var staffWood = (I.id === 'c2_sento' && sp.id === 'nq_w_staff');
      if (staffWood) { th = 'wood'; isSlide = false; useTwo = false; }
      var cls = 'wprop bdoor t-' + th + (th === 'arcade' ? ' t-steel' : '') +
        (isSlide ? ' hikido' : '') +
        (useTwo ? ' two' : '') +
        (side === 'E' ? ' sE' : side === 'W' ? ' sW' : '') +
        (isSide && (ewUniform || EW_VSIDE[I.id]) ? ' vside' : ''); /* v6.7.30: vertical West Stacks style on every uniform E/W single door */
      e.className = cls;
      e.dataset.bdoor = sp.id;
      e.dataset.theme = th;
      e.style.left = b[0] + 'px'; e.style.top = b[1] + 'px';
      e.style.width = b[2] + 'px'; e.style.height = b[3] + 'px';
      e.style.zIndex = b[4];
      e.innerHTML = '<s></s><u class="a"></u>' + (useTwo ? '<u class="b"></u>' : '') + (lk ? '<b class="' + lk + '"></b>' : '');
      h.appendChild(e); EL[sp.id] = e; built++;
      if (side === 'N' || side === 'E' || side === 'W') sp._bdoorVis = { room: I.id, side: side, box: [b[0], b[1], b[2], b[3]] };
      if (ewUniform && (ewOrig[2] > 42 || ewOrig[3] > 138)) {
        ewPatchQueue.push({ id: sp.id, side: side, box: ewOrig, door: b.slice() });
      }
    });
    if (ewPatchQueue.length) paintEwPatches(h, I.id, ewPatchQueue);

    if (built) dv('build:' + I.id + ':' + built);
  }

  function pop(id) {
    var e = EL[id]; if (!e) return;
    var b = e.querySelector('b'); if (!b) return;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    snd('clash', 0.38);
  }

  function swing(id) {
    var e = EL[id]; if (!e || e.classList.contains('bsill')) return;
    if ((e.classList.contains('sE') || e.classList.contains('sW')) && !e.classList.contains('vside')) return;
    e.classList.add('swing');
  }
  function dropLock(id) {
    var e = EL[id]; if (!e) return false;
    var b = e.querySelector('b'); if (!b) return false;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('slide');
    snd('clash', 0.45);
    return true;
  }
  /* v6.7.30: check if door is a key-locked door whose key the player now holds (ready for padlock fall-off) */
  function keyUnlockReady(D, sp) {
    try {
      if (D && D.lib && typeof LIBG !== 'undefined' && LIBG[D.lib] && LIBG[D.lib].doors && LIBG[D.lib].doors[sp.id]) {
        var lL = LIBG[D.lib].doors[sp.id].lock;
        if (lL === 'okey' || lL === 'akey') {
          var lS = (typeof libS === 'function') ? libS() : null;
          return !!(lS && lS[lL] && !(lS.e && lS.e['open_' + lL]));
        }
      }
    } catch (e) {}
    return false;
  }
  function stepTowardSideDoor(sp, side, ms, done) {
    try {
      var r = W.ryo;
      if (!r || !sp || !sp.r) { setTimeout(done, ms); return; }
      var x0 = r.x, y0 = r.y;
      var tx = side === 'W' ? Math.min(x0, Math.round(sp.r[0] + 10)) : Math.max(x0, Math.round(sp.r[2] - 10));
      if (side === 'W') tx = Math.max(tx, x0 - 26); else tx = Math.min(tx, x0 + 26);
      var ty = y0 + (Math.round((sp.r[1] + sp.r[3]) / 2) - y0) * 0.25;
      /* These west exits meet the floor at y=400: step straight through at the same depth. */
      if (W.inside && /^(hall|dh_art|dh_cafe|dh_field)$/.test(W.inside.id) && sp.id === 'exit') ty = y0;
      var t0 = performance.now();
      r.face = side === 'W' ? 1 : 2;
      (function tick() {
        var u = Math.min(1, (performance.now() - t0) / ms);
        r.x = x0 + (tx - x0) * u;
        r.y = y0 + (ty - y0) * u;
        try { if (typeof place === 'function') place(r, 0); if (typeof waddle === 'function') waddle(r, u < 1 ? 0.5 : 0, r.face); } catch (eP) {}
        if (u < 1) requestAnimationFrame(tick); else done();
      })();
    } catch (e) { setTimeout(done, ms); }
  }
  function stepTowardNorthDoor(sp, ms, done) {
    try {
      var r = W.ryo;
      if (!r || !sp || !sp.r) { setTimeout(done, ms); return; }
      var x0 = r.x, y0 = r.y;
      var tx = Math.round((sp.r[0] + sp.r[2]) / 2);
      var ty = Math.max(Math.round(sp.r[3]) - 2, y0 - 22);
      var t0 = performance.now();
      r.face = 3;
      (function tick() {
        var u = Math.min(1, (performance.now() - t0) / ms);
        r.x = x0 + (tx - x0) * u * 0.45;
        r.y = y0 + (ty - y0) * u;
        try { if (typeof place === 'function') place(r, 0); if (typeof waddle === 'function') waddle(r, u < 1 ? 0.5 : 0, 3); } catch (eP) {}
        if (u < 1) requestAnimationFrame(tick); else done();
      })();
    } catch (e) { setTimeout(done, ms); }
  }
  function runDoorEntry(D, sp, proceed) {
    var e = sp && EL[sp.id];
    if (!e || e.classList.contains('bsill')) { proceed(); return false; }
    var lk = doorLockInfo(D, sp);
    var keyReady = lk && keyUnlockReady(D, sp);
    if (lk && !keyReady) { pop(sp.id); proceed(); return false; }
    if (W._doorAnim || W.fading) return true;
    var isSide = e.classList.contains('sE') || e.classList.contains('sW');
    W._doorAnim = sp.id;
    W.doorHold = sp.id;
    try { stickEnd(); W.stv = null; W.path = []; if (W.ryo) W.ryo.v = 0; } catch (eS) {}
    var doneOnce = 0;
    var finish = function () {
      if (doneOnce++) return;
      W._doorAnim = null;
      W._doorDone = sp.id;
      proceed();
    };
    var openAndStep = function () {
      if (isSide && !e.classList.contains('vside')) {
        snd('door', 0.45);
        finish();
        return;
      }
      swing(sp.id);
      snd('door', 0.45);
      setTimeout(function () {
        if (isSide) stepTowardSideDoor(sp, e.classList.contains('sW') ? 'W' : 'E', 140, finish);
        else stepTowardNorthDoor(sp, 140, finish);
      }, 240);
    };
    if (keyReady) {
      dropLock(sp.id);
      setTimeout(function () {
        var b = e.querySelector('b'); if (b) b.classList.add('gone');
        openAndStep();
      }, 540);
    } else {
      openAndStep();
    }
    return true;
  }

  /* Hook intGo so every Ch1 & Ch2 interior builds its themed doors */
  if (typeof intGo === 'function') {
    var ig0 = intGo;
    intGo = function () {
      W._doorAnim = null; W._doorDone = null; W._libBossPend = 0; W._artBossPend = 0; W._cafBossPend = 0;
      var r = ig0.apply(this, arguments);
      try { build(); } catch (e) { dv('err:intGo:' + (e && e.message)); }
      return r;
    };
  }
  /* Hook c2Pop so Ch2 rooms & c2_town refresh doors after props/state load */
  if (typeof c2Pop === 'function') {
    var cp0 = c2Pop;
    c2Pop = function () {
      var r = cp0.apply(this, arguments);
      try { build(); } catch (e) { dv('err:c2Pop:' + (e && e.message)); }
      return r;
    };
  }
  /* Hook useDoor & ch1Act for padlock fall-off -> outward north-wall swing -> Ryo step -> fade */
  if (typeof useDoor === 'function') {
    var ud0 = useDoor;
    useDoor = function (sp) {
      var self = this, args = arguments;
      try {
        if (sp && EL[sp.id] && !EL[sp.id].classList.contains('bsill') && W.inside && INT[W.inside.id]) {
          return runDoorEntry(INT[W.inside.id], sp, function () { ud0.apply(self, args); });
        }
      } catch (e) {}
      return ud0.apply(self, args);
    };
  }
  if (typeof ch1Act === 'function') {
    var ca0 = ch1Act;
    ch1Act = function (id) {
      var self = this, args = arguments;
      try {
        if (W._doorDone === id) { W._doorDone = null; return ca0.apply(self, args); }
        if (id && EL[id] && !EL[id].classList.contains('bsill') && W.inside && INT[W.inside.id]) {
          var sp = (INT[W.inside.id].spots || []).find(function (s) { return s.id === id; });
          if (sp) {
            runDoorEntry(INT[W.inside.id], sp, function () { ca0.apply(self, args); });
            return;
          }
        }
      } catch (e) {}
      return ca0.apply(self, args);
    };
  }

  function syncTownDoors() { /* v6.7.16: refresh Ch2 town boss door lock visuals immediately when unlock state changes */
    try {
      if (!W.inside || W.inside.id !== 'c2_town') return;
      var D = INT.c2_town; if (!D || !D.spots) return;
      D.spots.forEach(function (sp) {
        var td = TOWN_DOORS[sp.id]; if (!td || !td.lm) return;
        var e = EL[sp.id]; if (!e || !e.isConnected) return;
        var lk = doorLockInfo(D, sp);
        var b = e.querySelector('b');
        if (lk) {
          e.classList.remove('ajar');
          if (!b) { b = document.createElement('b'); b.className = lk; e.appendChild(b); }
          else if (!b.classList.contains(lk)) b.className = lk;
        } else {
          e.classList.remove('ajar');
          if (b) b.remove();
        }
      });
    } catch (eS) {}
  }

  root.FFF_BDOOR_ALL = { v: 1, build: build, clear: clear, pop: pop, swing: swing, syncTownDoors: syncTownDoors, themeFor: themeFor, isExemptPortal: isExemptPortal, TOWN_DOORS: TOWN_DOORS, EL: function () { return EL; } };
  /* v6.7.23 Part B: Auto-registering solid floor-furniture footprints across 10 rooms.
   * Emits each floor prop's collision footprint into INT[roomId].block and invalidates INT[roomId].G. */
  (function () {
    function regFurn(roomId, boxes) {
      var D = typeof INT !== 'undefined' && INT[roomId];
      if (!D) return;
      D.block = (D.block || []).slice();
      boxes.forEach(function (b) { D.block.push(b); });
      D.base = D.block;
      delete D.G;
    }
    root.FFF_FURN_BLOCK = regFurn;
    /* 1. Kitsune Udon: 7 red counter stools (shallow boxes keeping counter talk [640,455] & Koji [810,540] walkable) */
    var udonStools = [];
    for (var ux = 260; ux <= 1020; ux += 110) udonStools.push([ux - 18, 456, ux + 18, 476]);
    regFurn('c2_nq_udon', udonStools);
    /* 2. Ramen Kitsuneya: 10 counter stools */
    var ramenStools = [];
    for (var rx = 250; rx <= 950; rx += 100) ramenStools.push([rx - 18, 396, rx + 18, 420]);
    ramenStools.push([1102, 436, 1138, 460], [1102, 516, 1138, 540]);
    regFurn('c2_j6_ramen', ramenStools);
    /* 3 & 4. Hase Repair (c2_nq_mshop) & Minato-so Lobby (c2_nq_mina): all props + stools + plants already solid in roomDef */
    /* 5. Quay Garage Dispatch (c2_nq_gar): chair & floor stool */
    regFurn('c2_nq_gar', [[598, 742, 644, 796], [872, 780, 928, 822]]);
    /* 6. Masa Depot Yard Gate (c2_nq_dyard): 2 stools */
    regFurn('c2_nq_dyard', [[540, 722, 580, 756], [540, 742, 580, 778]]);
    /* 7. Time Clock (c2_nq_dclock): 1 stool */
    regFurn('c2_nq_dclock', [[740, 722, 780, 758]]);
    /* 8. Dispatch Loft (c2_nq_dloft): 2 stools */
    regFurn('c2_nq_dloft', [[500, 702, 540, 738], [880, 662, 920, 698]]);
    /* 9. Kitsune-no-Yu Staff Side (c2_nq_sentoU): potted plant */
    regFurn('c2_nq_sentoU', [[1096, 1268, 1144, 1308]]);
    /* 10. Club Kitsune back office (c2_j6_ckoff): chair & potted plant */
    regFurn('c2_j6_ckoff', [[478, 256, 522, 300], [718, 270, 762, 306]]);
  })();

  dv('ready');
})(window);
/* @@BDOOR_ALL_END */
