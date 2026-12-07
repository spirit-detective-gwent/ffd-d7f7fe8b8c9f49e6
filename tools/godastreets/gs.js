/* FFF_GS (godastreets, goda-arc): Gōda's five streets on Nails' route as stealth street maps (Erik t1501u; design /workspace/goda-plan/GODA_STREETS_DRAFT.md).
 * The Wagashi engine (tools/wagastealth/ws.js) is instanced once per street through the masa-streets MS_HOOK registry (__MSDEF), applied in memory by
 * tools/godastreets/apply.py, so ws.js is untouched on this branch. Each street: its own code-painted art (paint/*.py), battle stage, crew data (Gōda's
 * Hustlers) and twist. The Nails questline (FFF_NQ) is rewired: no town-map crews on the Nails run; each street's win closes the old quest it replaces
 * (Udon Corner = the Lookout Corner beat, West Side Street = Hold the West Street, Hotel Row = Cold Water, West Wall = Wet Paint, Bath Row = The Door Man),
 * so the journal, Ginko stalls, map tally and FFF_NT's turned townsfolk keep working. Order: Udon -> West Side + Hotel Row (either) -> West Wall -> Bath Row.
 * No always-on loops: twists ride the street's own frame (c2Frame); the town flush is a cheap check on the street instance's town tick. */
(function () {
  try {
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || !root.FFF_WST || !root.FFF_NQ) { try { ev('world:gs:skip'); } catch (e0) {} return; }
  var GS = root.FFF_GS = { v: 1, live: true, streets: {}, list: [] };
  var ART = /*@GSART@*/null;
  var MK = /*@ENGINE@*/null;
  GS.MK = MK; /* jin-arc: Jin's streets (tools/jinstreets) reuse this engine factory, so no second engine copy ships */
  var NQ = root.FFF_NQ;
  function evg(k) { try { ev('world:gs:' + k); } catch (e) {} }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evg('err:later:' + (e && e.message)); } }, ms); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function nailsRun() { return on() && E().run_fac === 'arc'; }
  function gbusy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.opnOn || document.getElementById('nqsting')); }
  function anySeq() { return GS.list.some(function (D) { var a = GS.streets[D.id].api; return a && a.seq(); }); }
  function talk(L, done) { W.dlg = true; scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  /* ---------------- art ---------------- */
  var IMC = {};
  function img(id, k) { var key = id + ':' + k; if (IMC[key]) return IMC[key]; var a = ART && ART[id] && ART[id][k], im = new Image(); if (a) im.src = a; IMC[key] = im; return im; }
  function paintFrom(D, red) { var c = document.createElement('canvas'); c.width = Math.round(D.street.w * 1.5); c.height = Math.round(D.street.h * 1.5); var im = img(D.art || D.id, red ? 'red' : 'night');
    var draw = function () { try { c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); } catch (e) {} }; if (im.complete && im.naturalWidth) draw(); else im.addEventListener('load', draw, { once: true }); return c; }
  function preload(D) { ['night', 'red', 'bt'].forEach(function (k) { img(D.art || D.id, k); }); }
  /* ---------------- styles: the twist chip sits top-right under the street chip (Erik: small HUD goes top right) ---------------- */
  function css() { if (document.getElementById('gscss')) return; var st = document.createElement('style'); st.id = 'gscss'; st.textContent = [
    '#gsChip{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 134px);z-index:420;pointer-events:none;font:800 12px/1 system-ui,sans-serif;color:#f4ead2;background:linear-gradient(#2a2f55,#181b33);border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(160,170,230,.45);padding:6px 9px;display:none;gap:7px;align-items:center}',
    '#gsChip.on{display:flex}#gsChip b{letter-spacing:.06em}#gsChip i{font-style:normal;color:#aeb6e6}#gsChip i.hot{color:#ffb35a}',
    '#wsHud.ms{left:auto;right:8px;top:calc(env(safe-area-inset-top,0px) + 62px);transform:none;background:linear-gradient(#2a2f55,#181b33);border:0;border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(160,170,230,.45);padding:6px 9px;gap:6px;letter-spacing:.02em}',
    '#wsWh.ms{left:auto;bottom:auto;right:8px;top:calc(env(safe-area-inset-top,0px) + 98px);color:#f4ead2;background:linear-gradient(#2a2f55,#181b33);border:0;border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(160,170,230,.45);padding:6px 10px;font-size:11.5px}',
    '.gsfx{position:absolute;pointer-events:none}',
    '.gspuff{position:absolute;width:80px;height:110px;margin:-100px 0 0 -40px;pointer-events:none;z-index:2400;opacity:0;transition:opacity .35s}.gspuff.on{opacity:1}',
    '.gspuff>i{position:absolute;bottom:0;left:50%;width:44px;height:44px;margin-left:-22px;border-radius:50%;background:radial-gradient(closest-side,rgba(236,236,242,.8),rgba(236,236,242,0));animation:gsPf 1.4s ease-out 4}',
    '.gspuff>i:nth-child(2){animation-delay:.45s;margin-left:-6px}.gspuff>i:nth-child(3){animation-delay:.9s;margin-left:-34px}',
    '@keyframes gsPf{0%{transform:translateY(0) scale(.5);opacity:.95}100%{transform:translateY(-80px) scale(1.7);opacity:0}}',
    '.gssay{position:absolute;z-index:5000;pointer-events:none;transform:translate(-50%,-100%);white-space:nowrap;padding:5px 9px;border-radius:10px;background:rgba(250,244,230,.95);color:#2a211c;font:700 12px/1.1 system-ui,sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.5);transition:opacity .4s}'
  ].join('\n'); document.head.appendChild(st); }
  var CHIP = null;
  function chip(html) { var w = document.getElementById('world'); if (!w) return; if (!html) { if (CHIP) CHIP.classList.remove('on'); return; } css();
    if (!CHIP || !CHIP.isConnected) { CHIP = document.createElement('div'); CHIP.id = 'gsChip'; w.appendChild(CHIP); } if (CHIP._h !== html) { CHIP._h = html; CHIP.innerHTML = html; } CHIP.classList.add('on'); }
  GS.chip = function () { return CHIP && CHIP.isConnected && CHIP.classList.contains('on') ? CHIP.textContent : ''; };
  function el(cls, html) { var e = document.createElement('div'); e.className = cls; if (html) e.innerHTML = html; layer.appendChild(e); W.ints.push({ el: e }); return e; }
  /* ---------------- the chain (state in e.gs; each street's engine state in e.gs_<id>) ---------------- */
  function T() { var e = E(); if (!e.gs || typeof e.gs !== 'object') e.gs = { tk: {} }; if (!e.gs.tk) e.gs.tk = {}; return e.gs; }
  function did(id) { var s = E()['gs_' + id]; return !!(s && s.st === 'done'); }
  function took(id) { return !!T().tk[id]; }
  GS.did = did; GS.took = took;
  function n13done() { return (E().n13 || '') === 'done'; }
  function preSento() { try { return typeof root.FFF_TK_PRE === 'function' ? !!root.FFF_TK_PRE('sento') : true; } catch (e) { return true; } }
  function sealed() { return !!E().seal_sento; }
  function active(id) { if (!nailsRun() || sealed() || did(id)) return false; if (!n13done() || !preSento()) return false;
    if (id === 'ud') return true;
    if (id === 'wc' || id === 'hr') return took('ud');
    if (id === 'ww') return took('wc') && took('hr');
    if (id === 'bt') return took('ww');
    return false; }
  GS.active = active;
  /* the approach to an open street gate belongs to the stealth street: turned townsfolk there don't call Punks on Ryo */
  GS.nearGate = function (x, y, r) { try { return GS.list.some(function (D) { if (!active(D.id)) return false; var g = (D.street || D).gate.at; return Math.hypot(g[0] - x, g[1] - y) < (r || 320); }); } catch (e) { return false; } };
  GS.next = function () { return GS.list.filter(function (D) { return active(D.id); }).map(function (D) { return D.id; }); };
  function banner(a, b, c) { try { qBanner(a, b, c); } catch (e) {} }
  var TAKE = {
    ud: function () { var n = NQ.h.E().nq || (E().nq = {}); n.udon = 1; n.udonFin = 1; n.udonTry = 3; (n.won || (n.won = {})).udon = 1; sv(); try { NQ.openFront(); } catch (e) {}
      NQ.setStg('west', 'gs'); NQ.qOpen('west'); NQ.setStg('cold', 'gs'); NQ.qOpen('cold');
      talk([['n13flip', '{quiet}(on the phone){/quiet} Corner\u2019s Nails\u2019 now. Oda-san\u2019s shutter is up.'], ['n13flip', 'G\u014dda\u2019s still got the west side street and the hotel front. Take them in any order.']], function () { banner('NEW JOB', NQ.Q.west.n + ' \u00b7 ' + NQ.Q.cold.n, 'Flip, for Nails'); }); },
    wc: function () { var n = E().nq; (n.won || (n.won = {})).west = 1; E().vend_x2st = 1; NQ.setStg('west', 'done'); NQ.qClose('west', took('hr') ? null : 'cold'); try { NQ.ginko('Q2', 'dagashi'); } catch (e) {} afterPair(); },
    hr: function () { var n = E().nq; (n.won || (n.won = {})).hotel = 1; NQ.setStg('cold', 3); NQ.qClose('cold', took('wc') ? null : 'west'); try { NQ.ginko('Q3', 'drugstore'); } catch (e) {} afterPair(); },
    ww: function () { var n = E().nq; (n.won || (n.won = {})).wall = 1; n.paintFin = 1; NQ.setStg('paint', 3); NQ.qClose('paint', 'door'); try { NQ.ginko('Q4', 'used-book'); } catch (e) {} NQ.qOpen('door');
      talk([['n13flip', 'Wall\u2019s pink and it\u2019s ours. One left. The bath\u2019s front, and Kaneda on the door.']], function () { banner('NEW JOB', NQ.Q.door.n, 'Flip, for Nails'); }); },
    bt: function () { var e = E(); e.baseOpen_bat = 1; e.guardGone_sento = 1; NQ.qClose('door', 'seal'); NQ.setStg('seal', 'open'); NQ.qOpen('seal'); banner('KITSUNE-NO-YU', 'The door is open.', NQ.Q.seal.n); }
  };
  function afterPair() { var t = T(); if (!(t.tk.wc && t.tk.hr) || t.pairDone) return; t.pairDone = 1; sv(); NQ.setStg('paint', 'gs'); NQ.qOpen('paint');
    talk([['n13flip', 'West street and the hotel. G\u014dda\u2019s boys are down to the wall. They tag it every night, right across the plaza.']], function () { banner('NEW JOB', NQ.Q.paint.n, 'Flip, for Nails'); }); }
  var FL = 0;
  function flush() { /* back on the town map: a street won in its own room moves the Nails chain on (quietly; the street already played its exit + Map paint) */
    if (FL || room() !== 'town' || gbusy() || anySeq() || !nailsRun()) return;
    for (var i = 0; i < GS.list.length; i++) { var D = GS.list[i]; if (!did(D.id) || took(D.id)) continue;
      FL = 1; T().tk[D.id] = Date.now(); sv(); evg('take:' + D.id);
      (function (D) { later(400, function () { try { TAKE[D.id](); } catch (e) { evg('err:take:' + D.id + ':' + (e && e.message)); } FL = 0; }); })(D); return; } }
  GS.flush = flush;
  /* the quest marker: the next open street gate(s) (outermost c2QT wrap, installed after load) */
  function marker() { if (!nailsRun() || room() !== 'town') return null; var L = GS.list.filter(function (D) { return active(D.id); }); if (!L.length) return null;
    var r = W.ryo, D = L.slice().sort(function (a, b) { return r ? Math.hypot(a.street.gate.at[0] - r.x, a.street.gate.at[1] - r.y) - Math.hypot(b.street.gate.at[0] - r.x, b.street.gate.at[1] - r.y) : 0; })[0];
    var qk = { ud: null, wc: 'west', hr: 'cold', ww: 'paint', bt: 'door' }[D.id], Q = qk && NQ.Q[qk];
    return { qid: Q ? Q.id : 'nq_udon', kind: 'main', lab: D.street.name, x: D.street.gate.at[0], y: D.street.gate.at[1] - 70, dg: 'c2', c2: 'town', rooms: [], loc: D.street.name, n: Q ? Q.n : 'Lookout Corner' }; }
  GS.marker = marker;
  later(0, function () { if (typeof c2QT === 'function') { var qt0 = c2QT; c2QT = function () { try { var m = marker(); if (m) return m; } catch (e) {} return qt0.apply(this, arguments); }; } });
  /* ---------------- ambient owners: "It's not mine anymore" once as Ryo passes (scenery, no tag, no talk) ---------------- */
  function owners(D, ns) { var O = [];
    return { pop: function () { O = []; (D.owners || []).forEach(function (p) { try { var s = c2Npc(p.id, p.x, p.y, p.fa); s.el.classList.add('wsnpc', 'gsown'); s.el.style.pointerEvents = 'none'; var k = ns.api && ns.api.CFG ? ns.api.CFG.chK : 1;
        s.k = k; s.el.style.width = (SPW * k) + 'px'; s.el.style.height = (SPH * k) + 'px'; if (p.sit && typeof celLoop === 'function' && IMG[p.id + '_sit']) { var row = Math.cos(p.fa) > 0.5 ? 2 : Math.cos(p.fa) < -0.5 ? 1 : Math.sin(p.fa) < 0 ? 3 : 0; try { s.nqSit = 0; celLoop(s, p.id + '_sit', row, { ms: 600 }); s.gsSit = 1; } catch (e1) {} } if (!s.gsSit) waddle(s, 0, p.fa); place(s, 0); O.push({ s: s, p: p, said: 0 }); } catch (e) { evg('err:owner:' + (e && e.message)); } }); },
      tick: function () { var r = W.ryo; if (!r) return; O.forEach(function (o) { if (o.said || Math.hypot(r.x - o.s.x, r.y - o.s.y) > 120) return; o.said = 1; evg('owner:' + D.id + ':' + o.p.id);
        var b = document.createElement('div'); b.className = 'gssay'; b.textContent = 'It\u2019s not mine anymore.'; b.style.left = o.s.x + 'px'; b.style.top = (o.s.y - SPH * (o.s.k || 1) - 4) + 'px'; css(); layer.appendChild(b); W.ints.push({ el: b });
        later(2600, function () { b.style.opacity = '0'; later(450, function () { b.remove(); }); }); }); },
      leave: function () { O = []; } }; }
  /* ---------------- townsfolk: the shop owners (code-painted sheets world/gs_*, tools/godastreets/folk/folk.py; dialog portraits portraits/gs*_neutral) ---------------- */
  var FOLK = GS.FOLK = { gs_ueda: ['Mrs. Ueda', 0.94, 'gsueda'], gs_saito: ['Saito', 1.06, 'gssaito'], gs_naka: ['Mr. Nakamura', 0.98, 'gsnaka'], gs_hirata: ['Mr. Hirata', 0.95, 'gshirata'] };
  Object.keys(FOLK).forEach(function (id) { try { nqOwnLook(id, id, 'nami'); IMG[id + '_sit'] = wUrl(id + '_sit'); if (typeof SHC !== 'undefined') SHC[id + '_sit'] = 4; if (typeof SHR !== 'undefined') SHR[id + '_sit'] = 4;
    if (typeof C2K !== 'undefined') C2K[id] = FOLK[id][1]; if (typeof NM !== 'undefined') NM[id] = FOLK[id][0]; if (typeof BW_IDS !== 'undefined') BW_IDS[id] = 1;
    if (typeof PT_PAINT !== 'undefined') PT_PAINT[id] = FOLK[id][2]; if (typeof PT_HAS !== 'undefined') PT_HAS[FOLK[id][2] + '_neutral'] = 1; } catch (e) { evg('err:folk:' + id); } });
  /* ---------------- the twists ---------------- */
  var TW = GS.TW = {};
  /*@TWISTS@*/
  /* ---------------- one street = one engine instance ---------------- */
  var BAN = { cloth: '#d6243a', glyph: '\u7d05', slip: '#8a5ad8', lan: '255,60,60', lanFill: '#e0303e' };
  function cnt(base) { return { 1: base, 2: base, 3: base }; }
  function routeOf(D) { return { id: 'nails', live: true, save: 'gs_' + D.id, pre: D.pre, turf: D.id,
    quest: { active: function () { return active(D.id); }, campaign: function () { return false; }, take: function () { evg('took:' + D.id); } },
    defenders: { crew: 'goda', name: 'G\u014dda\u2019s Hustlers', sprite: 'c2_hustler', ground: 'G\u014dda\u2019s ground', alertLabel: 'G\u014dda\u2019s alert',
      groups: D.groups.map(function (g) { var o = Object.assign({}, g); o.count = cnt(g.n); return o; }) },
    attacker: { side: 'nails', introChar: 'n13flip', whistleChar: 'n13flip', endCrew: [], ground: 'Nails\u2019 ground', color: '214,36,58', banner: BAN, shopkeeperRecolor: 'nails_purple',
      intro: D.intro, fin: D.fin, finClean: [['n13flip', 'Nobody saw a thing.']], finSeen: [['n13flip', 'Loud. But it\u2019s ours.']], debrief: {} } }; }
  function btHookFor(D) { return function () { var BT = root.FFF_C2BT; if (!BT || !BT.ROOMS || !BT.KEY) return false; if (BT.ROOMS[D.street.key]) return true; var im = img(D.art || D.id, 'bt'), B = D.bt || {};
    BT.ROOMS[D.street.key] = { name: D.street.name + ' (street)', paint: function (x) { try { x.drawImage(im, 0, 0, 720, 1280); } catch (e) {} }, mood: B.mood || 'night', rain: B.rain || 0, ropes: B.ropes, lights: B.lights || [] };
    BT.KEY[D.street.rid] = D.street.key; var rm0 = BT.room; BT.room = function (story) { var c = (story && story.ctx) || {}; if (c.dgm === D.street.rid) return D.street.rid; return rm0.apply(this, arguments); }; return true; }; }
  function scaled(D) { var k = D.scale || 1; if (D._k) return D._cfg; D._k = k; var st = D.street.stations;
    Object.keys(st).forEach(function (id) { st[id].rng = Math.round(st[id].rng * k); });
    D.street.hides.forEach(function (h) { var q = Math.round(16 * k); h.r = [h.at[0] - q, h.at[1] - q, h.at[0] + q, h.at[1] + q]; });
    D._cfg = Object.assign({ chK: k, hearR: 140 * k, closeR: 100 * k, walkR: 110 * k, acR: 165 * k, acAuto: 58 * k, hideSeeR: 40 * k }, D.cfg || {}); return D._cfg; }
  function build(D) {
    var ns = GS.streets[D.id] = { id: D.id, D: D }, tw = TW[D.twist.type] ? TW[D.twist.type](D, ns) : {}, ow = owners(D, ns);
    try { var TM = root.FFF_TURFMAP; if (TM && TM.register) TM.register(D.id, D.turf); } catch (eT) {}
    var DEF = { ns: ns, id: D.id, gid: 'gs_gate_' + D.id, alertKey: 'gsAlert', caughtN: 3, noExtra: true, street: D.street, cfg: scaled(D), routes: { nails: routeOf(D) },
      paint: function (Tr) { return paintFrom(D, !!Tr); }, waveItems: function () { var a = ART && ART[D.art || D.id]; return ((a && a.wave) || []).slice(); }, btHook: btHookFor(D),
      bind: function (a) { ns.api = a; },
      pop: function () { css(); preload(D); if (ns.api && ns.api.ST().st !== 'done') ow.pop(); if (tw.pop) tw.pop(); },
      tick: function (dt) { ow.tick(); if (tw.tick) tw.tick(dt); },
      leave: function () { chip(''); ow.leave(); if (tw.leave) tw.leave(); },
      town: function () { if (D === GS.list[0]) flush(); if (active(D.id) && !ns._pre) { ns._pre = 1; preload(D); } },
      preFinale: D.exitScene ? function (go) { evg('exitscene:' + D.id); later(450, function () { talk(D.exitScene, function () { evg('exitscene:done:' + D.id); later(200, go); }); }); return true; } : null,
      blind: tw.blind, deaf: tw.deaf, strike: tw.strike || D.strike, tags: tw.tags, tap: tw.tap, glints: tw.glints };
    GS.list.push(D); MK(DEF); evg('built:' + D.id); return ns; }
  GS.STREETS = [];
  /*@STREETS@*/
  GS.STREETS.forEach(build);
  evg('ready:' + GS.list.length);
  } catch (eAll) { try { root.__GS_ERR = (eAll && eAll.stack) || String(eAll); ev('world:gs:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
