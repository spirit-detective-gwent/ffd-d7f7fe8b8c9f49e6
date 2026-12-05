  /* ===== FFF_NT indoors (nails-indoor, Erik t1361u-t1364u): the turned shopkeepers =====
   * On a street taken for Nails (the same NT.owns() / NT.want() logic as the outdoor turn), the shops and eateries on that street change:
   *  - the shopkeeper glows (same static CSS outline / aura / floor pool as the outdoor folk) and STARES: purple eyes lit, never blinks;
   *  - first talk each visit: the CALL ("Who keeps the street?"). Three answers; "Nails keeps the street." is right (the outdoor Punk's questioning lets it slip).
   *    PASS: this shop gives the crew price for good (SAVE.ntCrew[room] = 1, survives a reload), a chanting line, and the "Nails crew -20%" tag.
   *    FAIL: full price, a flat suspicious line; the shop still sells; it asks again on the NEXT visit (not on every tap of the same visit).
   *  - 1-2 customers per shop are turned too (a mindless line on tap; no fights);
   *  - Kitsune BOY handheld regulars / challengers (hc2_*, the Regular j6_gamer, Sota s_boy ...) are IMMUNE everywhere (NT.immune);
   *  - undone like the outdoor turn: never applied once the town is cleared (NT.freed()), NT.freeAll() covers interiors.
   * ONE rule, ONE knob: NT_CREW_DISC = 0.20. If a shop already has a Nails price, the LARGER discount wins (min of the two prices), never stacked.
   * Per-gang table (CREWS): call, answers, chant lines, colour, discount. Only Nails (run_fac 'arc') is switched on.
   * No always-running loop: rides the c2Frame wrapper (0.25 s tick, room change); shop UIs are patched when they open. */
  var NT_CREW_DISC = 0.20;
  NT.CREW_DISC = function () { var v = root.FFF_NT_CREW_DISC; return typeof v === 'number' ? v : NT_CREW_DISC; };
  function ccost(base) { base = base | 0; if (base <= 0) return base; return Math.max(1, Math.round(base * (1 - NT.CREW_DISC()))); }
  function dtag(c) { return (c && c.gang || 'Nails') + ' crew -' + Math.round(NT.CREW_DISC() * 100) + '%'; }
  var CREWS = {
    arc: { gang: 'Nails', enabled: true, color: '#b874ff',
      calls: ['Who keeps the street?', 'Say it. Who keeps the street?', 'Who keeps this street? Who keeps it?'],
      stare: ['Wide eyes. They don\u2019t blink. The shopkeeper just waits.', 'The shopkeeper stares past your shoulder, then at you. No blink.', 'A long, flat stare. A faint purple glow sits on them like breath on cold glass.'],
      right: 'Nails keeps the street.',
      wrong: ['Nobody owns this street.', 'The Syndicate does.', 'The Hustlers do.', 'The Riders do.'],
      pass: ['Nails\u2019 crew\u2026 Nails\u2019 price. Nails\u2019 crew\u2026 Nails\u2019 price.', 'Crew pays less\u2026 crew pays less. Nails says so.', 'You belong to Nails now\u2026 Everything is cheaper for Nails.', 'Twenty off\u2026 for the crew. The crew is family\u2026 Nails is family.', 'You run with Nails\u2026 Crew price for you\u2026 Crew price for you.', 'Nails\u2019 people don\u2019t pay full\u2026 Twenty off\u2026 Twenty off.'],
      again: ['Crew\u2026 crew price. Crew\u2026 crew price.', 'Nails\u2019 crew. Nails\u2019 price. Nails\u2019 crew. Nails\u2019 price.', 'Crew pays less\u2026 crew pays less.', 'Welcome back\u2026 crew. Twenty off\u2026 twenty off.'],
      fail: ['Not crew\u2026 not crew\u2026 Full price.', 'You don\u2019t smell like Nails\u2026 Full price\u2026 full price.', 'Wrong\u2026 wrong\u2026 Ask me again\u2026 next time.', 'Not his\u2026 not his\u2026 Full price. Full price.'],
      failAgain: ['Full price\u2026 full price\u2026', 'Not crew\u2026 not crew\u2026'],
      aside: ['aoi', '...Did he just say that twice?'],
      mutter: ['Crew? \u2026Crew?', 'Nails hears.', 'Nails hears\u2026 Nails hears.', 'You\u2019re his\u2026 you\u2019re his.', 'I wasn\u2019t listening\u2026 I was listening.', 'Shh\u2026 the wall is talking.'],
      cust: ['Nails keeps the street\u2026 Nails keeps the street\u2026', 'I\u2019m not looking at you\u2026 I\u2019m only looking\u2026 I\u2019m only looking\u2026', 'Eat\u2026 pay\u2026 tell Nails\u2026 Eat\u2026 pay\u2026 tell Nails\u2026', 'The street is safe\u2026 The street is safe\u2026 Buy something\u2026', 'Crew pays less\u2026 I just watch\u2026 I just watch\u2026', 'Nails sees\u2026 Nails sees\u2026 Sit. Eat. Don\u2019t talk.'] }
  };
  NT.CREWS = CREWS;
  function crew() { try { var c = CREWS[E().run_fac]; return c && c.enabled ? c : null; } catch (e) { return null; } }
  /* shops: act = the counter spot, keeper = the sprite id, street = the zone ids (NT.want()) the shop's door is on,
   * kind: nq = FFF_NQ counterMenu (udon), gen = c2Shop SHOPS[gid], s2m = FFF_S2MENUS shop sid. cust = customers to turn / add (full-body townsfolk sheets). */
  /* customers stand against a side wall, face / ear pressed to it (backs to the room), like the outdoor turned folk (Erik t1370u);
   * clear of the door (bottom middle), the counter and the walk line. wall = the wall they face. */
  var CW = function (who, x, y, wall) { return { who: who, x: x, y: y, wall: wall }; };
  var SHOPS_IN = {
    udon: { act: 'nq_udon_order', keeper: 'nq_udon', who: 'Oda-san', street: ['udon'], kind: 'nq', cust: [CW('nq_sada', 130, 760, 'W'), CW('nq_kaji', 1150, 640, 'E')] },
    motors: { act: 'nq_motors_shop', keeper: 'nq_mech', who: 'Mechanic', street: ['udon'], kind: 'gen', gid: 'nq_motors', cust: [CW('nq_drug', 1150, 720, 'E')] },
    waga: { act: 's2_waga_order', keeper: 'nq_chiyo', who: 'Chiyo', street: ['waga'], kind: 's2m', sid: 's2_chiyo', cust: [CW('nq_books', 130, 640, 'W'), CW('nq_mori', 1150, 560, 'E')] },
    mshop: { act: 's2_hase_shop', keeper: 'nq_hase', who: 'Hase', street: ['tk_mi', 'tk_br'], kind: 's2m', sid: 's2_hase', cust: [CW('nq_dagashi', 1150, 680, 'E')] },
    ramen: { act: 'j6_ramen_order', keeper: 'j6_tetsuo', who: 'Tetsuo', street: ['tk_ch'], kind: 's2m', sid: 'j6_ramen', cust: [CW('nq_nao', 130, 640, 'W'), CW('nq_kaji', 1150, 660, 'E')] },
    izak: { act: 'j6_izak_order', keeper: 'j6_ponta', who: 'Ponta', street: ['tk_ne'], kind: 's2m', sid: 'j6_izak', cust: [CW('nq_mori', 130, 700, 'W'), CW('nq_sada', 1150, 720, 'E')] }
  };
  NT.SHOPS_IN = SHOPS_IN;
  var IMMUNE_RE = /^(hc2_|s_boy|j6_gamer|kb_|kboy|hhch)/;
  function immune(s) { try { var id = s && s.el && (s.el.dataset.npc || s.el.dataset.who) || ''; if (IMMUNE_RE.test(id) || (s.el && s.el.dataset && (s.el.dataset.hh || s.el.dataset.kb))) return true; } catch (e) {} return false; }
  NT.immune = immune;
  function streetTurned(k) { var d = SHOPS_IN[k]; if (!d) return false; var w = {}; try { w = want(); } catch (e) {} return d.street.some(function (id) { return !!w[id]; }); }
  function crewOn(k) { return !!(SHOPS_IN[k] && crew() && owns() && !freed() && streetTurned(k)); }
  NT.crewOn = crewOn;
  function pmap() { if (typeof SAVE === 'undefined') return {}; if (!SAVE.ntCrew || typeof SAVE.ntCrew !== 'object') SAVE.ntCrew = {}; return SAVE.ntCrew; }
  function passed(k) { return !!(typeof SAVE !== 'undefined' && SAVE.ntCrew && SAVE.ntCrew[k]); }
  NT.passed = passed;
  NT.fail = {}; /* this visit's fails: { room: W.inside } - W.inside is a fresh object per entry, so a fail only lasts until you walk out */
  function esc2(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function pickN(a, k) { var st = ES(); st.ci = (st.ci | 0) + 1; return a[(st.ci + hash(k || '')) % a.length]; }

  /* ---- indoor CSS (tag + question card; static) ---- */
  (function css2() { if (document.getElementById('nticss')) return; var st = document.createElement('style'); st.id = 'nticss';
    st.textContent = '.ntct{display:inline-block;margin-top:3px;padding:2px 9px;border-radius:9px;background:#2a1240;color:#f0d8ff;font:900 12px/1.2 system-ui,sans-serif;letter-spacing:.3px;border:1.5px solid #b874ff;box-shadow:0 0 8px rgba(170,80,255,.75)}' +
      '#wshop .ntct{margin-left:8px;vertical-align:middle}#wdlg .ntq{color:#d9b8ff;font-style:italic}#wdlg .ntqs{color:#a98fc4;font-size:.92em}';
    document.head.appendChild(st); })();

  /* ---- prices (one rule; min of the existing Nails price and the crew price; never stacked) ---- */
  function applyCost(items, k) { if (!items) return; var on = crewOn(k), ps = on && passed(k);
    items.forEach(function (it) { if (!it) return; if (it.ntC0 == null) it.ntC0 = it.cost; var base = it.base != null ? it.base : it.ntC0;
      it.cost = on ? (ps ? Math.min(it.ntC0, ccost(base)) : base) : it.ntC0; }); }
  NT.applyCost = applyCost;
  function roomOfSid(sid) { var r = null; Object.keys(SHOPS_IN).forEach(function (k) { if (SHOPS_IN[k].sid === sid) r = k; }); return r; }
  function roomOfGid(gid) { var r = null; Object.keys(SHOPS_IN).forEach(function (k) { if (SHOPS_IN[k].gid === gid) r = k; }); return r; }
  function roomOfKeeper(who) { var r = null; Object.keys(SHOPS_IN).forEach(function (k) { if (SHOPS_IN[k].keeper === who) r = k; }); return r; }
  /* FFF_S2MENUS shops: nails() = this shop's crew pass on a turned street; items() = crew price (min with the Nails price) */
  function wrapS2M() { var M = root.FFF_S2MENUS; if (!M || !M.SHOPS) return;
    Object.keys(SHOPS_IN).forEach(function (k) { var d = SHOPS_IN[k]; if (d.kind !== 's2m') return; var sh = M.SHOPS[d.sid]; if (!sh) return;
      if (!sh.__nt) { sh.__nt = { n: sh.nails, i: sh.items }; }
      if (sh.nails !== sh.__ntN) { sh.__nt.n = sh.nails; sh.__ntN = sh.nails = function () { if (crewOn(k)) return passed(k); return sh.__nt.n ? !!sh.__nt.n() : false; }; }
      if (sh.items !== sh.__ntI) { sh.__nt.i = sh.items; sh.__ntI = sh.items = function () { var arr = (typeof sh.__nt.i === 'function' ? sh.__nt.i() : sh.__nt.i) || [];
        if (!crewOn(k) || !passed(k)) return arr;
        return arr.map(function (it) { var o = {}; Object.keys(it).forEach(function (q) { o[q] = it[q]; }); var wasN = false; try { wasN = !!(sh.__nt.n && sh.__nt.n()); } catch (e) {}
          o.cost = Math.min(wasN ? it.cost : it.base, ccost(it.base)); return o; }); }; } }); }
  NT.wrapS2M = wrapS2M;
  /* the tag the shop UIs show (S2MENUS render / NQ counterMenu are patched by apply.py to ask for it) */
  NT.crewTag = function (sid) { try { var k = roomOfSid(sid); if (!k || !crewOn(k) || !passed(k)) return ''; return '<em class="s2m-np ntct">' + esc2(dtag(crew())) + '</em>'; } catch (e) { return ''; } };
  NT.crewLabel = function (o) { try { var k = roomOfKeeper(o && o.who); if (!k || !crewOn(k) || !passed(k)) return ''; return '<p class="nqnpl"><i class="nqnp ntct">' + esc2(dtag(crew())) + '</i></p>'; } catch (e) { return ''; } };
  NT.nailsFor = function (k, dflt) { try { var items = root.FFF_NQ && FFF_NQ.UDON_MENU; if (items && k === 'udon') applyCost(items, k); if (crewOn(k)) return passed(k); } catch (e) {} return dflt; };
  /* generic c2Shop (Machi Motors): costs set before it draws, tag + strike patched after */
  if (typeof c2Shop === 'function') { var cs0 = c2Shop; c2Shop = function (id) { var k = roomOfGid(id), P = (typeof SHOPS !== 'undefined') ? SHOPS[id] : null;
    try { if (k && P) applyCost(P.items, k); } catch (e0) {}
    var r = cs0.apply(this, arguments);
    try { if (k && P && crewOn(k) && passed(k)) { var m = document.getElementById('wshop'); if (m && m.dataset.shop === id) { m.classList.add('ntcrew'); var b = m.querySelector('.shhd b'); if (b && !b.querySelector('.ntct')) b.insertAdjacentHTML('beforeend', ' <i class="ntct">' + esc2(dtag(crew())) + '</i>');
      m.querySelectorAll('.nqnp').forEach(function (e) { e.textContent = dtag(crew()); e.classList.add('ntct'); });
      P.items.forEach(function (it) { if (!(it.base > it.cost)) return; var row = m.querySelector('.shit[data-i="' + it.id + '"]'); var bt = row && row.querySelector('button'); if (bt && !bt.disabled) bt.innerHTML = '<s>\u00a5' + it.base + '</s> \u00a5' + it.cost; }); } } } catch (e1) { ev('world:nt:err:shop:' + (e1 && e1.message)); }
    return r; }; }

  /* ---- the sprites ---- */
  NT.IN = { k: null, keeper: null, cust: [], tries: 0 };
  function mk(tag, cls) { var e = document.createElement(tag); e.className = cls; return e; }
  function dressIn(s, stare) { if (!s || !s.el || immune(s)) return false;
    s.ntw = 1; s.ntIn = 1; s.el.classList.add('ntw'); s.el.dataset.nt = '1';
    if (!s.el.querySelector('.ntpool')) { s.el.appendChild(mk('i', 'ntpool')); s.el.appendChild(mk('i', 'nteye')); s.el.insertBefore(mk('i', 'ntaura'), s.el.firstChild); }
    var e = s.el.querySelector('.nteye'); if (e) e.style.top = (NT.EYE || 14.5) + '%'; s.el.classList.toggle('nton', !!stare); return true; }
  function findWho(id) { var r = null; (W.ints || []).forEach(function (s) { if (!r && alive(s) && s.el && (s.el.dataset.who === id || s.el.dataset.npc === id)) r = s; }); return r; }
  function inClear(kill2) { var I = NT.IN; if (I.keeper) undress(I.keeper); I.cust.forEach(function (s) { if (!alive(s)) return; if (s.ntAdded) { if (kill2) kill(s); else undress(s); } else undress(s); }); NT.IN = { k: null, keeper: null, cust: [], tries: 0 }; }
  /* wall spots computed from the room's own footprints (Erik t1389u): flush against a BARE side-wall stretch, feet on the floor,
   * the sprite box clear of every prop footprint (D.block), every spot rect (exit / interactions), the door / entry point and the other customer.
   * The hand-picked y is only a preference; x always hugs the wall of the floor rect. */
  var NT_SW = 84, NT_SH = 100, NT_PAD = 10;
  function rhit(a, b) { return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]; }
  function cbox(x, y, wall) { /* the drawn sprite incl. the wall lean (sq) */ var l = wall === 'W' ? x - NT_SW / 2 - 8 : x - NT_SW / 2, r = wall === 'W' ? x + NT_SW / 2 : x + NT_SW / 2 + 8; return [l, y - NT_SH, r, y + 4]; }
  NT.cbox = cbox;
  function solidAt(D, x, y) { try { var G = D.G, c = D.cell || 15; if (!G || !G.g) return false; var gx = Math.floor(x / c), gy = Math.floor(y / c); return !!G.g[gy * G.gw + gx]; } catch (e) { return false; } }
  function spotFor(k, c, taken) {
    var D = null; try { D = INT[C2R[k]]; } catch (e) {} if (!D || !D.open) return { x: c.x, y: c.y, ok: 0 };
    var fl = D.open.filter(function (r) { return c.y >= r[1] && c.y <= r[3]; })[0] || D.open[0];
    var x = c.wall === 'W' ? fl[0] + NT_SW / 2 + 10 : fl[2] - NT_SW / 2 - 10;
    var bad = (D.block || []).map(function (r) { return [r[0] - NT_PAD, r[1] - NT_PAD, r[2] + NT_PAD, r[3] + NT_PAD]; });
    (D.spots || []).forEach(function (s) { var r = s.r; if (!r) return; var p = s.id === 'exit' ? 70 : 24; bad.push([r[0] - p, r[1] - p, r[2] + p, r[3] + p]); if (s.at) bad.push([s.at[0] - 40, s.at[1] - 40, s.at[0] + 40, s.at[1] + 40]); });
    (D.open || []).forEach(function (r) { if (r !== fl) bad.push([r[0] - 60, r[1] - 60, r[2] + 60, r[3] + 60]); }); /* the doorway strip */
    if (D['in']) bad.push([D['in'][0] - 140, D['in'][1] - 140, D['in'][0] + 140, D['in'][1] + 140]);
    (taken || []).forEach(function (t) { bad.push([t.x - 70, t.y - 130, t.x + 70, t.y + 130]); });
    var best = null;
    for (var y = fl[1] + NT_SH + 20; y <= fl[3] - 24; y += 10) {
      var b = cbox(x, y, c.wall); if (b[0] < fl[0] - 12 || b[2] > fl[2] + 12) continue;
      if (bad.some(function (r) { return rhit(b, r); })) continue;
      var ix = c.wall === 'W' ? x + 40 : x - 40; if (solidAt(D, x, y - 4) || solidAt(D, ix, y - 4)) continue; /* feet on floor, walkable next to them */
      var d = Math.abs(y - c.y); if (!best || d < best.d) best = { x: x, y: y, d: d };
    }
    return best ? { x: best.x, y: best.y, ok: 1 } : null;
  }
  NT.spotFor = spotFor;
  function inBuild(k) { var d = SHOPS_IN[k], I = NT.IN; if (!d) return;
    var kp = findWho(d.keeper); if (!kp) { I.tries++; return; }
    I.k = k; I.keeper = kp; dressIn(kp, true); I.cust = I.cust || [];
    (d.turn || []).forEach(function (id) { var s = findWho(id); if (s && !immune(s) && I.cust.indexOf(s) < 0 && dressIn(s, false)) { s.ntCust = 1; I.cust.push(s); } });
    var have = I.cust.length;
    (d.cust || []).forEach(function (c, i) { if (have >= 2 || immune({ el: { dataset: { who: c.who } } })) return; if (I.cust.some(function (s) { return s.ntSlot === i; })) return;
      var sp = spotFor(k, c, I.cust.filter(function (q) { return q.ntCust; })); if (!sp) return; /* no clear wall stretch: skip, never on a prop */
      var s = c2Npc(c.who, sp.x, sp.y, wallFa(c.wall)); if (!s) return; s.el.dataset.npc = c.who; s.ntAdded = 1; s.ntCust = 1; s.ntSlot = i; s.el.classList.add('ntnpc'); dress(s, { wall: c.wall }); s.ntIn = 1; I.cust.push(s); have++; });
    ev('world:nt:in:built:' + k + ':' + I.cust.length); }
  function inTick() { var k = room(), d = SHOPS_IN[k], I = NT.IN;
    if (k !== NT.inLast) { NT.inLast = k; if (k) delete NT.fail[k]; if (I.k && I.k !== k) { inClear(false); I = NT.IN; } I.tries = 0; }
    if (!d || !crewOn(k)) { if (I.k) inClear(true); return; }
    try { wrapS2M(); } catch (e) {}
    if (I.k !== k || !alive(I.keeper)) { if (I.k) { inClear(false); I = NT.IN; } if (I.tries < 40) inBuild(k); return; }
    /* re-dress anything the room redraw reset */
    if (!I.keeper.el.classList.contains('ntw')) dressIn(I.keeper, true);
    inProx(I); }
  /* walk-up, indoor scale (Erik t1370u): one customer peels off the wall, turns, purple eyes, mutters, back to the wall. Once per customer per visit; no Punk, no fight */
  function inProx(I) { if (!W.ryo || busy() || NT.inRx) return; var cr = crew(); if (!cr) return;
    I.cust.forEach(function (s) { if (NT.inRx || !alive(s) || !s.ntAdded || s.ntBusy || s.ntRx === W.inside) return; if (Math.hypot(W.ryo.x - s.x, W.ryo.y - s.y) > 120) return;
      s.ntRx = W.inside; s.ntBusy = 1; NT.inRx = s; var st = ES(); st.cr = (st.cr | 0) + 1; var line = cr.mutter[((st.cr | 0) + hash(s.el.dataset.npc || '')) % cr.mutter.length];
      ev('world:nt:in:react'); spin(s, function () { eyes(s, 1); say(s, line, 1700); try { AU.play('alert', { gain: 0.25 }); } catch (e) {}
        later(1800, function () { backToWall(s); NT.inRx = null; ev('world:nt:in:react:done'); }); }); }); }
  NT.inProx = function () { inProx(NT.IN); };
  NT.inTick = inTick;
  /* freeAll covers interiors: everything undressed, the added customers leave */
  if (typeof NT.freeAll === 'function') { var fa0 = NT.freeAll; NT.freeAll = function () { var n = fa0.apply(this, arguments); try { var I = NT.IN; n += (I.keeper ? 1 : 0) + I.cust.length; inClear(true); } catch (e) {} return n; }; }

  /* ---- the call and the answer ---- */
  function faceKeeper(k) { try { var s = NT.IN.keeper; if (alive(s) && W.ryo) c2Face(s, W.ryo.x, W.ryo.y); } catch (e) {} }
  function greet(k, a, proceed) { var d = SHOPS_IN[k], cr = crew(), kp = d.keeper; if (!cr) { proceed(); return; }
    W.dlg = true; W.path = []; try { stickEnd(); } catch (e) {} faceKeeper(k); try { hush(); } catch (e1) {}
    if (passed(k)) { ev('world:nt:in:again:' + k); talk([[kp, pickN(cr.again, k)]], proceed); return; }
    if (NT.fail[k] && NT.fail[k] === W.inside) { ev('world:nt:in:failagain:' + k); talk([[kp, pickN(cr.failAgain, k)]], proceed); return; }
    var call = pickN(cr.calls, k), wr = cr.wrong.slice().sort(function (x, y) { return hash(k + x) - hash(k + y); }).slice(0, 2), opts = [cr.right].concat(wr).sort(function (x, y) { return hash(k + 'q' + x) - hash(k + 'q' + y); });
    var head = ptFace(kp, esc2(d.who), (typeof IMG !== 'undefined' && typeof PT !== 'undefined' && PT[kp]) ? IMG[PT[kp]] : '') + '<div class="tw"><p class="ntqs">' + esc2(pickN(cr.stare, k)) + '</p><p class="q ntq">\u201c' + esc2(call) + '\u201d</p></div>';
    ev('world:nt:in:ask:' + k);
    var rows = opts.map(function (t) { return [t, function () { later(30, function () { answer(k, t === cr.right, proceed); }); }, t === cr.right ? '' : '']; });
    dialog(head, rows); try { var dd = document.getElementById('wdlg'); if (dd) { dd.classList.add('scene'); ptLift(dd); } } catch (e2) {}
    NT.asking = k; }
  function answer(k, right, proceed) { var cr = crew(), d = SHOPS_IN[k], st = ES(), firstEver = !st.cb; NT.asking = null; W.dlg = false;
    var L; if (right) { pmap()[k] = 1; save(); L = [[d.keeper, pickN(cr.pass, k)]]; ev('world:nt:in:pass:' + k); }
    else { NT.fail[k] = W.inside; L = [[d.keeper, pickN(cr.fail, k)]]; ev('world:nt:in:fail:' + k); }
    if (firstEver) { st.cb = 1; save(); L.push([cr.aside[0], cr.aside[1], { mood: 'neutral' }]); }
    talk(L, proceed); }
  if (typeof c2ActC === 'function') { var ca0 = c2ActC; c2ActC = function (k, a) {
    try { if (!NT.bypass) { var d = SHOPS_IN[k]; if (d && d.act === a && crewOn(k) && !W.dlg && !W.busy) { try { wrapS2M(); } catch (e) {}
        greet(k, a, function () { NT.bypass = 1; try { c2Act(a); } catch (e2) { ev('world:nt:err:proceed:' + (e2 && e2.message)); } NT.bypass = 0; }); return true; } } } catch (e) { ev('world:nt:err:act:' + (e && e.message)); }
    return ca0.apply(this, arguments); }; }
  /* a tap on a turned customer */
  var CMIND = '<p class="dim">They peel off the wall, slowly. The glow on them is faint, steady, wrong.</p>';
  function mindIn(s) { if (W.dlg || W.busy || !alive(s)) return; var cr = crew(); if (!cr) return; var st = ES(); st.cm = (st.cm | 0) + 1; save();
    try { c2Face(W.ryo, s.x, s.y); } catch (e) {} ev('world:nt:in:mind'); s.ntBusy = 1;
    spin(s, function () { eyes(s, 1); talk([['', CMIND], [s.el.dataset.npc || s.el.dataset.who, cr.cust[((st.cm | 0) + hash(s.el.dataset.npc || '')) % cr.cust.length]]], function () { backToWall(s); }); }); }
  if (typeof c2TagsX === 'function') { var tx1 = c2TagsX; c2TagsX = function (out) { var r = tx1.apply(this, arguments); try { var k = room(), I = NT.IN; if (k && I.k === k && crewOn(k)) I.cust.forEach(function (s, i) { if (!alive(s) || !s.ntCust || s.ntBusy || !W.ryo || Math.hypot(W.ryo.x - s.x, W.ryo.y - s.y) > 150) return;
      out.push({ key: 'c2_' + k + ':nti:' + i, lab: 'Talk', x: s.x, y: s.y - hgt(s) - 8, below: false, ax: s.x, ay: s.y + 40, R: 90, fn: function () { mindIn(s); } }); }); } catch (e) { ev('world:nt:err:tagsin:' + (e && e.message)); } return r; }; }
  if (typeof c2Frame === 'function') { var fr1 = c2Frame, accI = 0; c2Frame = function (dt) { fr1.apply(this, arguments);
    try { var k = room(); if (k !== NT.inLast) { accI = 1; } accI += dt || 0.016; if (accI < 0.25) return; accI = 0; inTick(); } catch (eI) { if (!NT.ferrI) { NT.ferrI = String(eI && eI.message); ev('world:nt:err:frameIn:' + (eI && eI.message)); } } }; }
