/* FFF_JS (jinstreets, jin-arc): Jin's four streets on Nails' route as stealth street maps (design /workspace/goda-plan/NAILS_ROUTE_FULL_DRAFT.md section 3).
 * Each street is one more instance of the Wagashi street engine, made by Gōda's engine factory (FFF_GS.MK: the masa-streets MS_HOOK registry plus
 * Gōda's GS_HOOK edits: own Alert key, caught = spotter + zone-mates up to 3, no Alert extras), so no second engine copy ships. Streets: Chuo-dōri
 * (Rush Hour), East Side Street (Neon Flicker), North-East Blocks (Camera Rounds), The Neon Strip (The Queue). The takeover quest cq2_tk_syn
 * (tk.js) is rewired: no town-map Suit crews on the Nails run; each street's win feeds the old chain (ch -> es -> ne), and the Neon Strip is the
 * fourth step before Jin comes down to the floor. No always-on loops: twists ride the street's own frame; the town flush rides the town tick. */
(function () {
  try {
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || !root.FFF_WST || !root.FFF_GS || !root.FFF_GS.MK) { try { ev('world:js:skip'); } catch (e0) {} return; }
  var JS = root.FFF_JS = { v: 1, live: true, streets: {}, list: [] };
  var ART = /*@JSART@*/null;
  var MK = root.FFF_GS.MK;
  function evg(k) { try { ev('world:js:' + k); } catch (e) {} }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evg('err:later:' + (e && e.message)); } }, ms); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function nailsRun() { return on() && E().run_fac === 'arc'; }
  function gbusy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.opnOn || document.getElementById('nqsting')); }
  function anySeq() { return JS.list.some(function (D) { var a = JS.streets[D.id].api; return a && a.seq(); }); }
  function talk(L, done) { W.dlg = true; scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  /* ---------------- art: code-painted webp (tools/jinstreets/paint/*.py), decoded on first use ---------------- */
  var IMC = {};
  function img(id, k) { var key = id + ':' + k; if (IMC[key]) return IMC[key]; var a = ART && ART[id] && ART[id][k], im = new Image(); if (a) im.src = a; IMC[key] = im; return im; }
  function paintFrom(D, red) { var c = document.createElement('canvas'); c.width = Math.round(D.street.w * 1.5); c.height = Math.round(D.street.h * 1.5); var im = img(D.art, red ? 'red' : 'night');
    var draw = function () { try { c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); } catch (e) {} }; if (im.complete && im.naturalWidth) draw(); else im.addEventListener('load', draw, { once: true }); return c; }
  function preload(D) { ['night', 'red', 'bt'].forEach(function (k) { img(D.art, k); }); }
  /* ---------------- the twist chip: top-right under the street chip, same look as Gōda's (Erik: small HUD goes top right) ---------------- */
  function css() { if (document.getElementById('jscss')) return; var st = document.createElement('style'); st.id = 'jscss'; st.textContent = [
    '#jsChip{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 134px);z-index:420;pointer-events:none;font:800 12px/1 system-ui,sans-serif;color:#f4ead2;background:linear-gradient(#2a2f55,#181b33);border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(160,170,230,.45);padding:6px 9px;display:none;gap:7px;align-items:center}',
    '#jsChip.on{display:flex}#jsChip b{letter-spacing:.06em}#jsChip i{font-style:normal;color:#aeb6e6}#jsChip i.jsh{color:#ffb35a}'
  ].join('\n'); document.head.appendChild(st); }
  var CHIP = null;
  function chip(html) { var w = document.getElementById('world'); if (!w) return; if (!html) { if (CHIP) CHIP.classList.remove('on'); return; } css();
    if (!CHIP || !CHIP.isConnected) { CHIP = document.createElement('div'); CHIP.id = 'jsChip'; w.appendChild(CHIP); } if (CHIP._h !== html) { CHIP._h = html; CHIP.innerHTML = html; } CHIP.classList.add('on'); }
  JS.chip = function () { return CHIP && CHIP.isConnected && CHIP.classList.contains('on') ? CHIP.textContent : ''; };
  function el(cls, html) { var e = document.createElement('div'); e.className = cls; if (html) e.innerHTML = html; layer.appendChild(e); W.ints.push({ el: e }); return e; }
  /* ---------------- the chain: tk.js cq2_tk_syn (e.tk.syn = ch -> es -> ne -> st -> done; e.tk.w_<id> = street won) ---------------- */
  var QJ = 'cq2_tk_syn';
  function tkT() { var e = E(); if (!e.tk || typeof e.tk !== 'object') e.tk = {}; return e.tk; }
  function sealed() { return !!E().seal_game; }
  function qOn() { var q = S().q[QJ]; return q != null && q !== 9; }
  function did(id) { var s = E()['js_' + id]; return !!(s && s.st === 'done'); }
  function took(id) { return !!tkT()['w_' + id]; }
  JS.did = did; JS.took = took;
  function active(id) { if (!nailsRun() || sealed() || did(id) || took(id) || !qOn()) return false; return (tkT().syn || '') === id; }
  JS.active = active;
  JS.nearGate = function (x, y, r) { try { return JS.list.some(function (D) { if (!active(D.id)) return false; var g = D.street.gate.at; return Math.hypot(g[0] - x, g[1] - y) < (r || 320); }); } catch (e) { return false; } };
  JS.next = function () { return JS.list.filter(function (D) { return active(D.id); }).map(function (D) { return D.id; }); };
  JS.VO = { ne: [['n13flip', 'North-east\u2019s ours. The Suits fell back to the strip.'], ['aoi', 'The line outside Club Kitsune. That\u2019s the last street in front of his floor.'], ['ryo', 'Then the strip.']] };
  var FL = 0;
  function flush() { /* back on the town map: a street won in its own room moves the old chain on (quietly; the street already played its exit + Map paint) */
    if (FL || room() !== 'town' || gbusy() || anySeq() || !nailsRun() || !qOn()) return; var TK = root.FFF_TKQ; if (!TK || !TK.advance) return;
    for (var i = 0; i < JS.list.length; i++) { var D = JS.list[i]; if (!did(D.id) || took(D.id)) continue;
      FL = 1; var s = S(); for (var k = 0; k < 3; k++) s.f['tk_' + D.tk + '_' + k] = 1; /* the old town crew counts as down */
      if (D.id === 'st') { tkT().w_st = 1; try { var n = E().nq || (E().nq = {}); (n.won || (n.won = {})).strip = 1; if (root.FFF_NQ && root.FFF_NQ.BLK && !root.FFF_NQ.BLK.strip) root.FFF_NQ.BLK.strip = { n: 'NEON STRIP', r: [2100, 1400, 3800, 1800] }; } catch (eS) {} ev('world:tk:street:st'); }
      else if (TK.quietTake) TK.quietTake(D.tk);
      sv(); evg('take:' + D.id);
      (function (D) { later(500, function () { try { if (TK.popStreets) TK.popStreets(); } catch (e) {} later(350, function () { FL = 0; try { TK.advance(D.tk); } catch (e2) { evg('err:adv:' + (e2 && e2.message)); } evg('adv:' + D.tk); }); }); })(D);
      return; } }
  JS.flush = flush;
  /* the quest marker: the open street gate (outermost c2QT wrap, installed after load) */
  function marker() { if (!nailsRun() || room() !== 'town') return null; var L = JS.list.filter(function (D) { return active(D.id); }); if (!L.length) return null; var D = L[0];
    return { qid: QJ, kind: 'main', lab: D.street.name, x: D.street.gate.at[0], y: D.street.gate.at[1] - 70, dg: 'c2', c2: 'town', rooms: [], loc: D.street.name, n: 'Jin\u2019s streets' }; }
  JS.marker = marker;
  later(0, function () { if (typeof c2QT === 'function') { var qt0 = c2QT; c2QT = function () { try { var m = marker(); if (m) return m; } catch (e) {} return qt0.apply(this, arguments); }; } });
  /* the Game Center floor waits for the Neon Strip too (tk.js already holds it for ch / es / ne) */
  later(0, function () { if (typeof c2ActC !== 'function') return; var a0 = c2ActC; c2ActC = function (k, a) { try { if (a === 'lm_game' && nailsRun() && !sealed() && qOn() && tkT().syn === 'st') { talk([['aoi', 'Jin\u2019s Suits still hold the Neon Strip. The line outside the club. He won\u2019t come down while they do.']]); return true; } } catch (e) {} return a0.apply(this, arguments); }; });
  /* ---------------- the twists ---------------- */
  var TW = JS.TW = {};
  /*@TWISTS@*/
  /* ---------------- one street = one engine instance ---------------- */
  var BAN = { cloth: '#d6243a', glyph: '\u7d05', slip: '#8a5ad8', lan: '255,60,60', lanFill: '#e0303e' };
  function cnt(base) { return { 1: base, 2: base, 3: base }; }
  function routeOf(D) { return { id: 'nails', live: true, save: 'js_' + D.id, pre: D.pre, turf: D.id,
    quest: { active: function () { return active(D.id); }, campaign: function () { return false; }, take: function () { evg('took:' + D.id); } },
    defenders: { crew: 'jin', name: 'Jin\u2019s Suits', sprite: 'c2_suit', ground: 'Jin\u2019s ground', alertLabel: 'Jin\u2019s alert',
      groups: D.groups.map(function (g) { var o = Object.assign({}, g); o.count = cnt(g.n); return o; }) },
    attacker: { side: 'nails', introChar: 'n13flip', whistleChar: 'n13flip', endCrew: [], ground: 'Nails\u2019 ground', color: '214,36,58', banner: BAN, shopkeeperRecolor: 'nails_purple',
      intro: D.intro, fin: D.fin, finClean: [['n13flip', 'Nobody saw a thing.']], finSeen: [['n13flip', 'Loud. But it\u2019s ours.']], debrief: {} } }; }
  function btHookFor(D) { return function () { var BT = root.FFF_C2BT; if (!BT || !BT.ROOMS || !BT.KEY) return false; if (BT.ROOMS[D.street.key]) return true; var im = img(D.art, 'bt'), B = D.bt || {};
    BT.ROOMS[D.street.key] = { name: D.street.name + ' (street)', paint: function (x) { try { x.drawImage(im, 0, 0, 720, 1280); } catch (e) {} }, mood: B.mood || 'night', rain: B.rain || 0, ropes: B.ropes, lights: B.lights || [] };
    BT.KEY[D.street.rid] = D.street.key; var rm0 = BT.room; BT.room = function (story) { var c = (story && story.ctx) || {}; if (c.dgm === D.street.rid) return D.street.rid; return rm0.apply(this, arguments); }; return true; }; }
  function scaled(D) { var k = D.scale || 1; if (D._k) return D._cfg; D._k = k; var st = D.street.stations;
    Object.keys(st).forEach(function (id) { st[id].rng = Math.round(st[id].rng * k); });
    D.street.hides.forEach(function (h) { var q = Math.round(16 * k); h.r = [h.at[0] - q, h.at[1] - q, h.at[0] + q, h.at[1] + q]; });
    D._cfg = Object.assign({ chK: k, hearR: 140 * k, closeR: 100 * k, walkR: 110 * k, acR: 165 * k, acAuto: 58 * k, hideSeeR: 40 * k }, D.cfg || {}); return D._cfg; }
  function build(D) {
    var ns = JS.streets[D.id] = { id: D.id, D: D }, tw = TW[D.twist.type] ? TW[D.twist.type](D, ns) : {};
    try { var TM = root.FFF_TURFMAP; if (TM && TM.register) TM.register(D.id, D.turf); } catch (eT) {}
    var DEF = { ns: ns, id: D.id, gid: 'js_gate_' + D.id, alertKey: 'jsAlert', caughtN: 3, noExtra: true, street: D.street, cfg: scaled(D), routes: { nails: routeOf(D) },
      paint: function (Tr) { return paintFrom(D, !!Tr); }, waveItems: function () { var a = ART && ART[D.art]; return ((a && a.wave) || []).slice(); }, btHook: btHookFor(D),
      bind: function (a) { ns.api = a; },
      pop: function () { css(); preload(D); if (tw.pop) tw.pop(); },
      tick: function (dt) { if (tw.tick) tw.tick(dt); var a = ns.api; if (a) for (var i = 0; i < a.MEN.length; i++) { var f = a.MEN[i]; /* a cone never outlives its guard: sprite gone or down = cone gone */
        if (f.cone && f.cone.isConnected && (!f.s || !f.s.el || !f.s.el.isConnected || S().f[f.key])) { f.cone.remove(); if (f.ring) try { f.ring.remove(); } catch (eR) {} evg('cone:drop:' + f.key); } } },
      leave: function () { chip(''); if (tw.leave) tw.leave(); },
      town: function () { if (D === JS.list[0]) flush(); if (active(D.id) && !ns._pre) { ns._pre = 1; preload(D); } },
      preFinale: null,
      blind: tw.blind, deaf: tw.deaf, strike: tw.strike, tags: tw.tags, tap: tw.tap, glints: tw.glints };
    JS.list.push(D); MK(DEF); evg('built:' + D.id); return ns; }
  JS.STREETS = [];
  /*@STREETS@*/
  JS.STREETS.forEach(build);
  evg('ready:' + JS.list.length);
  } catch (eAll) { try { root.__JS_ERR = (eAll && eAll.stack) || String(eAll); ev('world:js:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
