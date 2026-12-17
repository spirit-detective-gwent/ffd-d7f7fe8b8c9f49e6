/* TEST ONLY (MASA-REBUILD): FFF_BKIT, the GGD-371 building test kit, was stripped from release builds (7f074db7). tools/masadepot2/make_site.py injects
 * this copy into a test site so tools/building_check --state can run; it never ships in index.html. masa_depot = the rebuilt 8-room depot. */
/* BKIT_BEGIN (GGD-371): the shared building kit, debug tooling only. DORMANT unless the page URL carries ?bkit=1 (nothing is defined, no button, no menu, no save access in a normal run);
 * strip this whole block before publishing (docs/RELEASE_CHECKLIST.md 3.7). BUILDING(id, def) registers a building as data; describe(id) READS its rooms from the game's own room table
 * (INT / C2R: size, walkable floor, solid blocks, spots, landing, music) so nothing about any room changes. Test-save recipes: stage + route, e.g. "after_boss+nails".
 * FFF_BKIT.jump(id, room, state) backs up the real save once (localStorage tbf_bkit_backup), applies the state, goes to the room; FFF_BKIT.restore() puts the real save back.
 * The jump-to-room entry is a tiny BK button + panel, created only behind the flag. */
(function () {
  var KEY = 'tbf_bkit_backup';
  try { if (!/[?&]bkit=1(&|$)/.test(String(root.location && root.location.search))) return; } catch (e0) { return; }
  var K = root.FFF_BKIT = { v: 1, on: 1, B: {} };
  function ev2(s) { try { root.FFF_UI && FFF_UI.ev('world:bkit:' + s); } catch (e) {} }
  function E() { return c2S().e; }
  function BUILDING(id, def) { def.id = id; K.B[id] = def; return def; }
  K.BUILDING = BUILDING;
  var ROUTES = { nails: 'arc', masa: 'dep', goda: 'bat', jin: 'neo' };
  K.ROUTES = ROUTES;
  var DEPOT_KEYS = { key_cold: 1, key_loft: 1, key_lift: 1, endo: 1, kenta: 'out', six: 1, rag: 1 };
  function clr(e, ks) { ks.forEach(function (k) { delete e[k]; }); }
  function ca(e, o) { e.genji = 1; e.ckSlip = 1; e.ca = Object.assign({}, o); }
  var GB_CREW = ['lm_sento_0', 'lm_sento_1', 'lm_sento_2', 'lm_sento_3', 'lm_sento_4', 'lm_sento_5', 'lm_sento_6', 'lm_sento_7', 'lm_sento_boss', 'hcp_u_2', 'nq_u_0', 'nq_u_1', 'hcp_u_4', 'nq_k_0', 'nq_k_1', 'hcp_k_2'];
  var NA_CREW = ['lm_arcade_0', 'lm_arcade_1', 'lm_arcade_2', 'lm_arcade_3', 'lm_arcade_4', 'lm_arcade_5', 'lm_arcade_6', 'lm_arcade_boss', 'lmdoor_arcade']; /* GGD-388: the arcade's crew + Nails, down after the boss (like gbFlags) */
  function naFlags(on) { try { var f = c2S().f; NA_CREW.forEach(function (k) { if (on) f[k] = 1; else delete f[k]; }); SAVE.mb = SAVE.mb || {}; if (on) SAVE.mb.mb2_arcade = 1; else delete SAVE.mb.mb2_arcade; } catch (e) {} }
  function gbFlags(on) { try { var f = c2S().f; GB_CREW.forEach(function (k) { if (on) f[k] = 1; else delete f[k]; }); SAVE.mb = SAVE.mb || {}; if (on) SAVE.mb.mb2_sento = 1; else delete SAVE.mb.mb2_sento; } catch (e) {} }
  BUILDING('goda_bathhouse', { name: 'Kitsune-no-Yu Bathhouse (G\u014dda\u2019s base)', type: 'base', owner: 'goda', townSpot: 'lm_sento', entry: 'sento', rooms: ['sento', 'sentoU', 'sentoK'], crew: '^(c2_hustler|c2_bath_attendant|c2_doorman|mb2_sento)', boss: 'mb2_sento',
    states: { fresh: function (e) { clr(e, ['gb', 'seal_sento', 'down_bat']); gbFlags(0); }, before_boss: function (e) { clr(e, ['gb', 'seal_sento', 'down_bat']); gbFlags(0); },
      /* GGD-388: the real win (FFF_GB / the Goda quest, ~L82856) sets seal_sento + down_bat, SAVE.mb.mb2_sento and leaves the crew down: so does the test save */
      after_boss: function (e) { e.seal_sento = 1; e.down_bat = 1; gbFlags(1); } } });
  BUILDING('masa_depot', { name: 'Subway Freight Depot (Masa\u2019s base)', type: 'base', owner: 'masa', townSpot: 'lk_depot', entry: 'dyard', rooms: ['dyard', 'dclock', 'dbay', 'dcold', 'dbike', 'dloft', 'dant', 'dshut'], crew: '^(c2_boso|c2_bosoD|mb2_depot)', boss: 'mb2_depot',
    states: { fresh: function (e) { clr(e, ['mdep', 'seal_depot', 'lift']); }, before_boss: function (e) { clr(e, ['seal_depot']); e.ns = e.ns || {}; e.ns.cl = Object.assign(e.ns.cl || {}, DEPOT_KEYS); },
      after_boss: function (e) { this.before_boss(e); e.seal_depot = 1; e.mdep = e.mdep || {}; e.mdep.calm = 1; } } });
  BUILDING('casino_back', { name: 'Club Kitsune back rooms (casino)', type: 'base', owner: 'jin', entry: 'cadoor', rooms: ['cadoor', 'ckback', 'ckoff', 'cacage', 'cacam'], crew: '^(c2_suit|c2_card_sharp|ck_dealer|ck_tetsu)', boss: 'ck_tetsu',
    states: { fresh: function (e) { clr(e, ['ca', 'down_ck']); try { delete SAVE.mb.c2_tetsu; } catch (eM) {} },
      /* GGD-388 D3: the real win (dgAfter ck6 / Punk Tetsu, CHELD) sets down_ck + SAVE.mb.c2_tetsu; ckAfterPunk sets ck.slip/ledger, punk1, ckSlip, punkGone; every back-room group (ck1-ck6) and posted Suit is down */
      after_boss: function (e) { var c = ckSt(), f = c2S().f; ['ck1', 'ck2', 'ck3', 'ck4', 'ck5', 'ck6'].forEach(function (k) { c.f[k] = 1; }); c.slip = 1; c.ledger = 1; c.shut = 0; c.fighting = 0;
        ['hs_c_0', 'hs_c_1', 'hs_m_0', 'hs_m_1', 'ca_g_0', 'ca_g_1', 'punk1'].forEach(function (k) { f[k] = 1; }); e.ckSlip = 1; e.punkGone = 1; e.down_ck = 1; SAVE.mb = SAVE.mb || {}; SAVE.mb.c2_tetsu = 1; },
      ca_talk: function (e) { ca(e, { s: 'talk' }); }, ca_pitch: function (e) { ca(e, { s: 'pitch' }); }, ca_open: function (e) { ca(e, { s: 'open' }); }, ca_night: function (e) { ca(e, { s: 'night' }); },
      cor_in: function (e) { ca(e, { s: 'night', cor: 'in' }); }, cor_past: function (e) { ca(e, { s: 'night', cor: 'past' }); }, betray: function (e) { ca(e, { s: 'night', cor: 'past', betray: 1 }); }, ledger: function (e) { ca(e, { s: 'night', cor: 'past', betray: 1, ledger: 1 }); } } });
  BUILDING('nails_arcade', { name: 'Ginko Sh\u014dtengai Arcade (Nails\u2019 base)', type: 'base', owner: 'nails', townSpot: 'lm_arcade', entry: 'arcade', rooms: ['arcade'], crew: '^(c2_punk|c2_hustler|c2_toll_lookout|mb2_arcade)', boss: 'mb2_arcade',
    states: { fresh: function (e) { clr(e, ['na', 'nat', 'seal_arcade']); naFlags(0); }, before_boss: function (e) { clr(e, ['seal_arcade']); naFlags(0); }, after_boss: function (e) { e.seal_arcade = 1; naFlags(1); if (e.run_fac === 'arc' && (!e.n13 || e.n13 === 'cut')) e.n13 = 'done'; /* Nails' own route: Flip's opening walk is long past by now */ } } });
  BUILDING('gc_back', { name: 'Neon Game Center back rooms', type: 'base', owner: 'jin', entry: 'gcback', rooms: ['gcback', 'gccard', 'gccam'], crew: '^(c2_suit|j6_)', boss: '',
    states: { fresh: function (e) { clr(e, ['seal_game', 'jb']); }, before_boss: function (e) { clr(e, ['seal_game']); }, after_boss: function (e) { e.seal_game = 1; } } });
  BUILDING('kissa_gekko', { name: 'Kissa Gekko (coffee house)', type: 'shop', owner: '', entry: 'gekko', rooms: ['gekko'], crew: '^$', boss: '', states: { fresh: function (e) {} } });
  BUILDING('izakaya_tanuki', { name: 'Izakaya Tanuki (bar)', type: 'shop', owner: '', entry: 'izak', rooms: ['izak'], crew: '^$', boss: '', states: { fresh: function (e) { try { FFF_HH.S().own = 1; } catch (eH) {} } } }); /* GGD-388 D2: declared so npc_feet_not_on_prop covers the bar stools (Hayami sits on one; the counter regulars stand in front) */
  BUILDING('chiyo_wagashi', { name: 'Chiyo Wagashi (sweet shop)', type: 'shop', owner: '', entry: 'waga', rooms: ['waga'], crew: '^$', boss: '', states: { fresh: function (e) {} } });
  K.describe = function (id) { var d = K.B[id]; if (!d) return null; var rooms = d.rooms.map(function (k) { var D = null; try { D = INT[C2R[k]]; } catch (e) {} if (!D) return { key: k, missing: 1 };
      return { key: k, id: C2R[k], name: D.n, size: [D.w, D.h], floor: D.open, solid: D.block || D.base || [], spots: (D.spots || []).map(function (s) { return { id: s.id, at: s.at, lab: s.lab }; }), land: D['in'], safe: !!D.safe, music: D.mus }; });
    return { id: id, name: d.name, type: d.type, owner: d.owner, entry: d.entry, townSpot: d.townSpot || null, crew: d.crew, boss: d.boss, states: Object.keys(d.states), routes: Object.keys(ROUTES), rooms: rooms }; };
  K.list = function () { return Object.keys(K.B); };
  /* state = "stage", "stage+route" or "+route" */
  K.apply = function (id, state) { var d = K.B[id]; if (!d) return 'no building ' + id; var p = String(state || 'fresh').split('+'), st = p[0] || 'fresh', rt = p[1] || '', e = E();
    if (!d.states[st]) return 'no state ' + st;
    if (rt) { if (!ROUTES[rt]) return 'no route ' + rt; delete e.run_fac; c2sLock(ROUTES[rt]); }
    d.states[st].call(d.states, e); try { save(); } catch (e2) {} ev2('apply:' + id + ':' + (state || 'fresh')); return 'ok'; };
  K.backupInfo = function () { try { var r = localStorage.getItem(KEY); if (!r) return null; var b = JSON.parse(r); return { at: b.at, room: b.room, size: r.length }; } catch (e) { return null; } };
  K.backup = function () { if (K.backupInfo()) return false; var room = 'town', at = null; try { room = c2Room(); } catch (e) {} try { at = [Math.round(W.ryo.x), Math.round(W.ryo.y), 0]; } catch (e2) {}
    try { localStorage.setItem(KEY, JSON.stringify({ at: new Date().toISOString(), room: room, pos: at, save: SAVE })); } catch (e3) { return false; } ev2('backup'); return true; };
  K.restore = function () { var r; try { r = localStorage.getItem(KEY); } catch (e) {} if (!r) return false; var b = JSON.parse(r);
    Object.keys(SAVE).forEach(function (k) { delete SAVE[k]; }); Object.keys(b.save).forEach(function (k) { SAVE[k] = b.save[k]; }); try { localStorage.removeItem(KEY); } catch (e3) {} try { W.cut = false; W.dlg = false; c2Go(b.room && b.room !== 'town' ? b.room : 'town', b.pos || [SAVE.x || 2560, SAVE.y || 3300, 0]); } catch (e4) {}
    setTimeout(function () { try { save(); } catch (e2) {} }, 600); /* written after the move, so the stored room is the real one again */ ev2('restore'); return true; };
  K.jump = function (id, room, state) { var d = K.B[id]; if (!d) return 'no building ' + id; room = room || d.entry; if (d.rooms.indexOf(room) < 0) return 'no room ' + room; if (typeof c2On === 'function' && !c2On()) return 'start Chapter 2 first';
    K.backup(); var r = K.apply(id, state); if (r !== 'ok') return r; var D = INT[C2R[room]]; W.cut = false; W.dlg = false; c2Go(room, D && D['in']); ev2('jump:' + id + ':' + room + ':' + (state || 'fresh')); return 'ok'; };
  /* ---- the debug entry: a small BK button and a panel, only behind ?bkit=1 ---- */
  function ui() { if (document.getElementById('bkbtn')) return; var s = document.createElement('style');
    s.textContent = '#bkbtn{position:fixed;left:6px;bottom:84px;z-index:99990;width:34px;height:34px;border-radius:17px;border:1.5px solid #8fd;background:rgba(10,20,30,.8);color:#8fd;font:800 12px/30px system-ui;text-align:center}' +
      '#bkit{position:fixed;inset:0;z-index:99991;background:rgba(6,10,18,.96);color:#dfe;font:600 13px system-ui;overflow:auto;padding:12px 12px 40px;display:none}#bkit.on{display:block}#bkit h3{margin:10px 0 6px;font:800 13px system-ui;color:#8fd;letter-spacing:.06em}' +
      '#bkit .c{display:inline-block;margin:3px 4px 3px 0;padding:8px 11px;border-radius:9px;border:1.5px solid #356;background:#12202e;color:#cde}#bkit .c.s{background:#1d6a5a;border-color:#8fd;color:#fff}#bkit .go{display:block;width:100%;margin:12px 0 6px;padding:13px;border-radius:11px;border:0;background:#2a8a6a;color:#fff;font:800 15px system-ui}#bkit .go.r{background:#7a3a3a}#bkit .st{color:#9bd;margin-top:8px;min-height:34px}';
    document.head.appendChild(s); var b = document.createElement('div'); b.id = 'bkbtn'; b.textContent = 'BK'; document.body.appendChild(b); var p = document.createElement('div'); p.id = 'bkit'; document.body.appendChild(p);
    var sel = { b: K.list()[0], room: '', st: 'fresh', rt: '' };
    function chips(h, items, key, val) { return '<h3>' + h + '</h3>' + items.map(function (x) { return '<span class="c' + (x[0] === val ? ' s' : '') + '" data-k="' + key + '" data-v="' + x[0] + '">' + x[1] + '</span>'; }).join(''); }
    function draw(msg) { var d = K.describe(sel.b); if (!sel.room || d.rooms.every(function (r) { return r.key !== sel.room; })) sel.room = d.entry; if (d.states.indexOf(sel.st) < 0) sel.st = 'fresh'; var bi = K.backupInfo();
      p.innerHTML = '<div style="font:800 17px system-ui;color:#fff">Jump to room <span style="font-size:11px;color:#8fd">(debug, ?bkit=1)</span></div>' +
        chips('BUILDING', K.list().map(function (i) { return [i, K.B[i].name.replace(/ \(.*\)/, '')]; }), 'b', sel.b) + chips('ROOM', d.rooms.map(function (r) { return [r.key, (r.name || r.key).replace(/ \u00b7.*/, '')]; }), 'room', sel.room) +
        chips('STATE', d.states.map(function (x) { return [x, x]; }), 'st', sel.st) + chips('CREW ROUTE', [['', 'none']].concat(Object.keys(ROUTES).map(function (x) { return [x, x]; })), 'rt', sel.rt) +
        '<button class="go" id="bkgo">Jump: ' + sel.room + ' \u00b7 ' + sel.st + (sel.rt ? '+' + sel.rt : '') + '</button><button class="go r" id="bkrs">Restore my real save' + (bi ? ' (backed up ' + bi.at.slice(11, 19) + 'Z)' : ' (nothing backed up)') + '</button><button class="go" id="bkx" style="background:#2a3a4a">Close</button><div class="st">' + (msg || '') + '</div>'; }
    b.addEventListener('click', function () { p.classList.add('on'); draw(''); }); p.addEventListener('click', function (e) { var t = e.target; if (t.dataset && t.dataset.k) { sel[t.dataset.k] = t.dataset.v; draw(''); return; }
      if (t.id === 'bkx') p.classList.remove('on'); else if (t.id === 'bkgo') { var r = K.jump(sel.b, sel.room, sel.st + (sel.rt ? '+' + sel.rt : '')); if (r === 'ok') p.classList.remove('on'); else draw(r); } else if (t.id === 'bkrs') { var q = K.restore(); if (q) p.classList.remove('on'); else draw('no backup to restore'); } }); }
  if (document.body) ui(); else document.addEventListener('DOMContentLoaded', ui);
  setTimeout(ui, 800);
})();
/* BKIT_END */
