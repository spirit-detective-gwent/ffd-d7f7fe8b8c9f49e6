/* FFF_NT (nails-turned, next update; Erik t1296u / t1297u): on the Nails (Punks) run, a street taken for Nails gets NO idle Punk posts.
 * The townsfolk on that street are "turned" by Nails' seal (he wanted never to be betrayed, so his seal makes people his watchers):
 *  - they stand with their backs to the street, facing the shopfronts, with a faint purple dark outline and a purple pool at their feet (static CSS);
 *  - when Ryo comes close, one spins round, purple eyes, points and shouts; a Punk steps out of the nearest door, walks over and QUESTIONS
 *    Ryo and Aoi (no fight: they are on Nails' side, Nails just trusts nobody), then walks back in. First visit per street = the full questioning,
 *    later visits = the spin + a short shout only (cooldown);
 *  - talking to a turned townsperson gives a mindless watcher line.
 *  - root.FFF_NAILS_RETAKE = 1 (off by default): the shout instead brings 1-2 men from the crew that lost the street, a normal street fight.
 * Streets: every won FFF_QS zone (Udon corner, Wagashi Row, West side street, Hotel Row, the west wall, the Kitsune-no-Yu door), every
 * 'hold_<sector>' street the crew holds (the old autoHoldPosts spots), and the takeover-quest streets (tk_*) when that module is present.
 * Wraps only; no new loops: spawn/sync + proximity ride c2Frame throttled (0.25 s); the spin / walk / door are finite one-shot timers / rAF runs.
 * Characters: existing full-body sheets only (nq_* / npc_* townsfolk walk+idle sheets, c2_punk). */
(function () {
  try {
  if (typeof c2S !== 'function' || typeof c2Npc !== 'function' || typeof C2W === 'undefined' || !C2W) { try { ev('world:nt:skip'); } catch (e0) {} return; }
  var NT = root.FFF_NT = { v: 1, L: {}, log: [] };
  function on0() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function E() { return c2S().e; }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function inTown() { return room() === 'town'; }
  function nailsRun() { return on0() && E().run_fac === 'arc'; }
  function owns() { return nailsRun() && !root.FFF_NT_OFF; }
  NT.owns = owns;
  /* FC guard (four-corners payoff, Erik t1315u): once the helped boss falls the whole town is freed; never re-apply the turn after that */
  function freed() { try { return !!(NT.free || root.FFF_FC_CLEAR || (root.FFF_FC && typeof FFF_FC.cleared === 'function' && FFF_FC.cleared())); } catch (e) { return !!NT.free; } }
  NT.freed = freed;
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.c2busy || document.getElementById('nqsting') || (document.getElementById('wdlg') && document.getElementById('wdlg').classList.contains('on'))); }
  function alive(s) { return s && s.el && s.el.parentNode && !s.gone; }
  function kill(s) { if (s && s.el && s.el.parentNode) s.el.remove(); if (s) s.gone = 1; }
  function later(ms, fn) { setTimeout(function () { try { fn(); } catch (e) { ev('world:nt:err:later:' + (e && e.message)); } }, ms); }
  function ES() { var e = E(); if (!e.nt || typeof e.nt !== 'object') e.nt = { q: {}, n: 0 }; if (!e.nt.q) e.nt.q = {}; return e.nt; }
  function path() { var p = 'balanced'; try { p = c2Path(); } catch (e) {} return p === 'fierce' || p === 'strategic' ? p : 'balanced'; }
  var PI = Math.PI;
  function wallFa(w) { return w === 'W' ? PI : (w === 'E' ? 0 : (w === 'S' ? PI / 2 : -PI / 2)); }

  /* ---- the look (static CSS, injected once) ---- */
  (function css() { if (document.getElementById('ntcss')) return; var st = document.createElement('style'); st.id = 'ntcss';
    st.textContent = '.ntw{filter:drop-shadow(0 0 1px #f0d2ff) drop-shadow(0 0 2px #c27bff) drop-shadow(0 0 5px rgba(170,70,255,1)) drop-shadow(0 0 12px rgba(140,40,255,.95)) saturate(.55) brightness(.8)!important}' +
      '.ntpool{position:absolute;left:50%;bottom:-10px;width:92px;height:30px;margin-left:-46px;border-radius:50%;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(200,120,255,.95) 0,rgba(150,60,240,.7) 40%,rgba(100,30,190,0) 72%);z-index:-1}.ntaura{position:absolute;left:50%;bottom:0;width:84px;height:118%;margin-left:-42px;border-radius:50% 50% 40% 40%;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(170,80,255,.42) 0,rgba(130,50,230,.22) 45%,rgba(90,20,170,0) 70%);z-index:-1}' +
      '.nteye{position:absolute;left:50%;width:11px;height:4px;margin-left:-5.5px;pointer-events:none;display:none;z-index:2}' +
      '.nteye:before,.nteye:after{content:"";position:absolute;top:0;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 1px 1px #d08bff,0 0 4px 1px rgba(170,70,255,1)}' +
      '.nteye:before{left:1px}.nteye:after{right:1px}.ntw.nton .nteye{display:block}' +
      '.ntarm{position:absolute;left:50%;height:4px;width:30px;margin-top:-2px;border-radius:3px;background:#5b4670;box-shadow:0 0 0 1.5px #1a1022,0 0 6px 2px rgba(190,100,255,1);z-index:2;transform-origin:0 50%;pointer-events:none;display:none}' +
      '.ntarm:after{content:"";position:absolute;right:-4px;top:-2px;width:7px;height:7px;border-radius:50%;background:#e9c9a8;box-shadow:0 0 3px rgba(190,100,255,.9)}.ntw.ntpt .ntarm{display:block}' +
      '.ntsay{position:absolute;z-index:6000;pointer-events:none;transform:translate(-50%,-100%);white-space:nowrap;padding:7px 13px;border-radius:12px;background:#1d0f2b;color:#f6eaff;font:900 21px/1.15 system-ui,sans-serif;letter-spacing:.2px;' +
      'border:2.5px solid #b874ff;box-shadow:0 0 0 2px #120818,0 0 16px 3px rgba(170,80,255,.75);animation:ntsay .22s ease-out both}' +
      '.ntsay:after{content:"";position:absolute;left:50%;bottom:-11px;margin-left:-8px;border:8px solid transparent;border-top:9px solid #b874ff;border-bottom:0}' +
      '@keyframes ntsay{0%{opacity:0;transform:translate(-50%,-80%) scale(.7)}100%{opacity:1;transform:translate(-50%,-100%) scale(1)}}' +
      '.ntdoor{position:absolute;pointer-events:none;border-radius:3px 3px 0 0;background:linear-gradient(180deg,#ffd994 0,#f0a64a 55%,#a5602a 100%);box-shadow:0 0 0 3px #2a1b12,0 0 22px 6px rgba(255,190,110,.55);transform-origin:50% 100%;transform:scaleX(.05);opacity:0;transition:transform .28s ease-out,opacity .2s}' +
      '.ntdoor.op{transform:scaleX(1);opacity:1}' +
      '.ntdoor:before{content:"";position:absolute;left:0;right:0;bottom:-10px;height:12px;background:radial-gradient(ellipse at 50% 0,rgba(255,200,120,.55),rgba(255,200,120,0) 70%)}';
    document.head.appendChild(st); })();

  /* ---- who lives on each street (existing full-body townsfolk sheets; adults only) ---- */
  var POOL = ['nq_hase', 'nq_mori', 'nq_nao', 'nq_kaji', 'nq_sada', 'nq_dagashi', 'nq_books', 'nq_drug', 'npc_stall', 'nq_mech', 'nq_clerk', 'nq_udon'];
  var CAST = { udon: ['nq_udon', 'nq_mori'], waga: ['nq_dagashi', 'nq_sada'], west: ['nq_hase', 'nq_drug'], hotel: ['nq_nao', 'nq_kaji'], wall: ['nq_books', 'npc_stall'], door: ['nq_mech', 'nq_clerk'] };
  /* the Udon corner had no posts (13u kept its own pair): two spots on the Kitsune Udon front, either side of the door */
  var EXTRA = { udon: [{ x: 862, y: 3326, wall: 'N' }, { x: 1046, y: 3326, wall: 'N' }] };
  /* takeover-quest streets (FFF_TKQ, not in ch1-int yet): the vendor who already stands there is turned in place; plus the old post spot */
  var TKSP = {
    tk_br: [{ x: 3572, y: 3470, wall: 'W' }], tk_mi: [{ x: 4620, y: 3316, wall: 'N' }], tk_qy: [{ x: 4060, y: 3676, wall: 'N' }], tk_ap: [{ x: 4640, y: 3676, wall: 'N' }],
    tk_ch: [{ x: 1800, y: 1660, wall: 'N' }, { x: 1990, y: 1664, wall: 'N' }], tk_es: [{ x: 3520, y: 2240, wall: 'W' }, { x: 3700, y: 2360, wall: 'E' }], tk_ne: [{ x: 4300, y: 1664, wall: 'N' }, { x: 4470, y: 1668, wall: 'N' }]
  };
  var TKV = { tk_br: { who: 'npc_ramen', at: [3566, 3498], wall: 'W' }, tk_mi: { who: 'npc_clerk', at: [4392, 3338], wall: 'N' }, tk_qy: { who: 'npc_courier', at: [3838, 3692], wall: 'W' }, tk_ap: { who: 'npc_attendant', at: [4402, 3692], wall: 'W' } };
  /* the crew that lost each street (for FFF_NAILS_RETAKE) */
  var LOST = { udon: 'c2_hustler', waga: 'c2_boso', west: 'c2_hustler', hotel: 'c2_hustler', wall: 'c2_hustler', door: 'c2_hustler', tk_br: 'c2_boso', tk_mi: 'c2_boso', tk_qy: 'c2_boso', tk_ap: 'c2_boso', tk_ch: 'c2_suit', tk_es: 'c2_suit', tk_ne: 'c2_suit' };
  var GANGID = { H: 'c2_hustler', R: 'c2_boso', S: 'c2_suit', P: 'c2_punk' };
  NT.CAST = CAST; NT.TKSP = TKSP;

  function zones() { var Q = root.FFF_QS; return (Q && Q.ZONES) || []; }
  function wonZ(z) { try { return !!z.won(); } catch (e) { return false; } }
  function holdDefs() { /* the same streets autoHoldPosts posted Punks on: wall events of a sector whose lead is down, outside the quest zones */
    var out = {}, EV = (root.FFF_C2EV && FFF_C2EV.EVENTS) || [], Q = root.FFF_QS;
    EV.forEach(function (e) { if (!e || e.kind !== 'wall' || !e.g) return; if (!(root.FFF_C2TURF && FFF_C2TURF.leadDown && FFF_C2TURF.leadDown(e.g))) return;
      if (root.FFF_C2EV.exclusionAt && FFF_C2EV.exclusionAt(e.x, e.y)) return; if (Q && Q.zoneAt && Q.zoneAt(e.x, e.y)) return;
      var id = 'hold_' + e.sec; (out[id] || (out[id] = { g: e.g, s: [] })).s.length < 2 && out[id].s.push({ x: e.x, y: e.y, wall: (e.y >= 1580 && e.y <= 1680) || (e.y >= 2580 && e.y <= 2780) ? 'N' : 'S' }); });
    return out; }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  /* the full want-list: { zid: { spots: [{x,y,wall,who,vend}], r, lost } } */
  /* waga-stealth (Erik t1496u/t1497u/t1498u): on a street Ryo takes for Nails, the townsfolk who ALREADY stand outdoors on that block turn in place
     (no extras, even if it is just one). Only a block with nobody outdoors gets two added standing townsfolk. Interiors are never touched (town only).
     Nails' own home strip (Machi Motors .. Ginko Arcade, south road) never turns, except the story noodle man at the Kitsune Udon corner (kept as-is). */
  var HOME = [140, 3100, 2380, 3460], HOMEKEEP = { udon: 1 };
  NT.ZR = NT.ZR || {}; NT.ZS = NT.ZS || {}; NT.HOME = HOME;
  function inHome(x, y) { return x >= HOME[0] && x < HOME[2] && y >= HOME[1] && y < HOME[3]; }
  function residents() { var out = [], seen = []; function add(s) { if (!alive(s) || seen.indexOf(s) >= 0 || s.ntnpcAdded || s.el.classList.contains('ntnpc') || s.el.classList.contains('foe') || s.el.classList.contains('ntpunk')) return; seen.push(s); out.push(s); }
    var C = W.c2cit || {}; Object.keys(C).forEach(function (k) { add(C[k]); });
    (W.ints || []).forEach(function (s) { if (s && s.el && s.el.classList && s.el.classList.contains('tk') && s.el.classList.contains('c2npc') && /^npc_/.test(s.el.dataset.npc || s.el.dataset.who || '')) add(s); }); /* takeover-quest shop vendors only (townsfolk sheets), never its story cast or crew */
    return out; }
  function sqOpen(s) { try { var who = s.el.dataset.npc || s.el.dataset.who; return !!(typeof c2SqFor === 'function' && c2SqFor(who)); /* c2SqFor = this NPC's offered / active / ready side quest */ } catch (e) { return false; } }
  NT.sqOpen = sqOpen;
  NT.sqFind = function (who) { try { var r = null; C2SQ_IDS.forEach(function (k) { if (!r && C2SQ[k] && C2SQ[k].who === who) r = k; }); return r; } catch (e) { return null; } };
  NT.sqIds = function () { try { return C2SQ_IDS.slice(); } catch (e) { return null; } }; /* harness: Chapter Two's side-quest id list (empty: the town-NPC job system is gone, Ernest t3003u) */
  NT.sqState = function (id, st) { try { var o = c2Sq(id); if (st != null) o.st = st; return o.st; } catch (e) { return null; } }; /* harness: read / set a side quest's stage */
  function wallFor(r, x, y) { if (!r) return 'N'; return (r[2] - r[0]) > (r[3] - r[1]) ? 'N' : (x - r[0] < r[2] - x ? 'W' : 'E'); }
  function blockSpots(id, r, extra, cast) { /* residents in the block -> turned in place; none -> two added standing townsfolk at the street's spots */
    var R = r ? [r[0] - 30, r[1] - 30, r[2] + 30, r[3] + 30] : null, res = R ? residents().filter(function (s) { return s.x >= R[0] && s.x < R[2] && s.y >= R[1] && s.y < R[3] && !inHome(s.x, s.y); }) : [];
    /* a resident with a live side quest (offered / active / ready to hand in) is never turned (a turned one un-turns when a quest opens), so the quest and its tag keep working;
       they still count as the block's residents (no extras added). They turn once no quest is live for them. */
    if (res.length) return res.filter(function (s) { return !sqOpen(s); }).map(function (s) { var v = TKV[id], who = s.el.dataset.npc || s.el.dataset.who; return { x: s.x, y: s.y, wall: (v && v.who === who) ? v.wall : wallFor(r, s.x, s.y), who: who, vend: 1 }; });
    var zs = NT.ZS && NT.ZS[id]; if (zs && zs.length) { extra = zs; cast = zs.map(function (p, i) { return p.who || (cast || [])[i]; }); } /* a street's own two empty-block spots (FFF_TURFMAP def.empty) */
    var ps = (extra || []).slice(0, 2); if (ps.length === 1) { var q = ps[0], w = q.wall || 'N'; ps.push({ x: q.x + (w === 'N' || w === 'S' ? 48 : 0), y: q.y + (w === 'N' || w === 'S' ? 0 : 48), wall: w }); }
    return ps.map(function (p, i) { return { x: p.x, y: p.y, wall: p.wall || 'N', who: (cast || [])[i] || POOL[(hash(id) + i) % POOL.length] }; }); }
  function want() {
    var W2 = {};
    zones().forEach(function (z) { if (!wonZ(z)) return; var sp = [], r = NT.ZR[z.id] || z.r;
      if (r && inHome((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)) { if (HOMEKEEP[z.id]) { var e0 = ((z.posts && z.posts.length ? z.posts : EXTRA[z.id]) || [])[0]; if (e0) sp.push({ x: e0.x, y: e0.y, wall: e0.wall || 'N', who: (CAST[z.id] || [])[0] || 'nq_udon' }); } }
      else if (/^tk_/.test(z.id)) sp = blockSpots(z.id, r, TKSP[z.id], null);
      else sp = blockSpots(z.id, r, (z.posts && z.posts.length ? z.posts : EXTRA[z.id]) || [], CAST[z.id]);
      if (sp.length) W2[z.id] = { spots: sp, r: z.r, lost: LOST[z.id] || 'c2_hustler', n: z.n }; });
    var H = holdDefs(); Object.keys(H).forEach(function (id) { var d = H[id]; if (d.s.some(function (p) { return inHome(p.x, p.y); })) return; /* Nails' home strip (Ginko shutters) never turns */
      var xs = d.s.map(function (p) { return p.x; }), ys = d.s.map(function (p) { return p.y; }), r = [Math.min.apply(0, xs) - 120, Math.min.apply(0, ys) - 120, Math.max.apply(0, xs) + 120, Math.max.apply(0, ys) + 120];
      var sp = blockSpots(id, r, d.s, d.s.map(function (p, i) { return POOL[(hash(id) + i * 5) % POOL.length]; }));
      W2[id] = { spots: sp, r: null, lost: GANGID[d.g] || 'c2_hustler', n: 'the street' }; });
    return W2;
  }
  NT.want = want;
  /* ---- dressing a turned townsperson ---- */
  function dress(s, p) {
    if (!s || !s.el) return; if (immune(s)) return; /* Kitsune BOY regulars / challengers are IMMUNE (Erik t1361u) */ if (freed()) { restore(s); return; } /* FC guard: freed townsfolk go back to their own spot (waga-stealth) */
    if (!s.ntO) s.ntO = { fa: s.fa != null ? s.fa : Math.PI / 2, x: s.x, y: s.y }; s.ntw = 1; s.ntWall = p.wall; s.ntFa = wallFa(p.wall); s.el.classList.add('ntw'); s.el.dataset.nt = '1';
    if (!s.el.querySelector('.ntpool')) { var a = document.createElement('i'); a.className = 'ntpool'; s.el.appendChild(a); var b = document.createElement('i'); b.className = 'nteye'; s.el.appendChild(b); var c = document.createElement('i'); c.className = 'ntarm'; s.el.appendChild(c); var au = document.createElement('i'); au.className = 'ntaura'; s.el.insertBefore(au, s.el.firstChild); }
    s.sq = wallXf(p.wall); try { waddle(s, 0, s.ntFa); place(s, 0); } catch (e) {}
  }
  function wallXf(w) { return w === 'W' ? 'translateX(-7px)' : (w === 'E' ? 'translateX(7px)' : (w === 'S' ? 'translateY(5px)' : 'translateY(-7px)')); }
  function undress(s) { if (!s || !s.el) return; s.ntw = 0; s.el.classList.remove('ntw', 'nton', 'ntpt'); s.sq = ''; ['.ntpool', '.nteye', '.ntarm', '.ntaura'].forEach(function (q) { var x = s.el.querySelector(q); if (x) x.remove(); }); }
  function restore(s) { /* a freed / released resident goes back to its own pose and spot */ if (!s || !s.el) return; var o = s.ntO; undress(s); try { if (o) { s.x = o.x; s.y = o.y; } waddle(s, 0, o ? o.fa : Math.PI / 2); place(s, 0); } catch (e) {} s.ntO = null; s.ntVend = 0; }
  NT.restore = restore;
  function findVendor(p) { var r = null; residents().forEach(function (s) { if (r) return; if ((s.el.dataset.npc || s.el.dataset.who) === p.who && Math.hypot((s.ntO ? s.ntO.x : s.x) - p.x, (s.ntO ? s.ntO.y : s.y) - p.y) < 60) r = s; }); return r; }
  function clearPosts(Q) { /* no idle Punk posts on a street taken for Nails (Erik t1296u) */
    Q = Q || root.FFF_QS; if (!Q || !Q.NP) return 0; var n = 0;
    Object.keys(Q.NP).forEach(function (id) { (Q.NP[id] || []).forEach(function (s) { if (alive(s)) { kill(s); n++; } }); delete Q.NP[id]; if (Q.HOLD) delete Q.HOLD[id]; });
    if (n) ev('world:nt:posts:cleared:' + n); return n; }
  NT.clearPosts = clearPosts;
  NT.qsSweep = function (Q) { try { clearPosts(Q); } catch (e) {} };
  function sync() {
    var on = owns() && inTown(), w = on ? want() : {}, L = NT.L;
    Object.keys(L).forEach(function (id) { if (!w[id]) { (L[id].sp || []).forEach(function (s) { if (s && s.ntVend) restore(s); else kill(s); }); delete L[id]; } });
    if (!on) return;
    Object.keys(w).forEach(function (id) { var d = w[id], o = L[id] || (L[id] = { sp: [], d: d }); o.d = d;
      d.spots.forEach(function (p, i) { var s = o.sp[i];
        if (p.vend) { var v = findVendor(p); if (s && s.ntVend && s !== v) restore(s); if (v && v !== s) { o.sp[i] = v; v.ntVend = 1; dress(v, p); } else if (!v) o.sp[i] = null; return; }
        if (s && s.ntVend) { restore(s); s = o.sp[i] = null; }
        if (!alive(s)) { var near = W.ryo && Math.hypot(W.ryo.x - p.x, W.ryo.y - p.y) < 1400; if (!near) return; s = c2Npc(p.who, p.x, p.y, wallFa(p.wall)); s.el.classList.add('ntnpc'); s.el.dataset.npc = p.who; s.ntZ = id; s.ntI = i; o.sp[i] = s; dress(s, p); }
        else if (!s.ntBusy && W.ryo && Math.hypot(W.ryo.x - p.x, W.ryo.y - p.y) > 1700) { kill(s); o.sp[i] = null; } });
      o.sp.slice(d.spots.length).forEach(function (s) { if (s && s.ntVend) restore(s); else kill(s); }); o.sp.length = Math.min(o.sp.length, d.spots.length); });
  }
  NT.sync = sync;
  /* FC hook: free every turned townsperson now (the four-corners payoff calls this); idempotent */
  if (typeof NT.freeAll !== 'function') NT.freeAll = function () { NT.free = 1; var n = 0; Object.keys(NT.L).forEach(function (id) { (NT.L[id].sp || []).forEach(function (s) { if (alive(s) && !s.ntBusy) { if (s.ntVend) { restore(s); n++; return; } undress(s); try { waddle(s, 0, Math.PI / 2); place(s, 0); } catch (e) {} n++; } }); }); ev('world:nt:freeall:' + n); return n; };
  NT.live = function () { var o = []; Object.keys(NT.L).forEach(function (id) { (NT.L[id].sp || []).forEach(function (s, i) { if (alive(s)) o.push({ z: id, i: i, who: s.el.dataset.npc || s.el.dataset.who, x: Math.round(s.x), y: Math.round(s.y), wall: s.ntWall, vend: !!s.ntVend }); }); }); return o; };

  /* ---- lines (all new; Erik approved the questioning version, no fight) ---- */
  /* the questioning Punk: c2_punkY1 (black pompadour, long purple coat) is the sheet whose painted portrait is 'c2punk' (PT_PAINT), so sprite and portrait match */
  var QPUNK = (typeof IMG !== 'undefined' && IMG.c2_punkY1_map) ? 'c2_punkY1' : 'c2_punk';
  var SHOUT = ['The new ones! They\u2019re here!', 'Over here! Nails\u2019 new ones!', 'It\u2019s them! The two from the gym!', 'They\u2019re here! Tell him they\u2019re here!'];
  var SHOUT2 = ['They\u2019re back!', 'Back again. I see you.', 'I\u2019ll tell him you came by.'];
  var QV = [
    [['c2_punkY1', 'Nails wants to know where you\u2019ve been.'], ['ryo', 'Taking his streets. Like he asked.'], ['c2_punkY1', 'Then you won\u2019t mind emptying your pockets.'], ['aoi', 'Go ahead. Nothing in them but bus fare.'], ['c2_punkY1', '\u2026Clean. This time. Nails sees everything, new ones.'], ['c2_punkY1', 'Remember who keeps the street. Nails keeps the street.']],
    [['c2_punkY1', 'You two. Where\u2019d you go after the last street?'], ['aoi', 'Straight here. Ask your watchers. They don\u2019t blink.'], ['c2_punkY1', 'I did. Nails still wants to hear it from you.'], ['ryo', 'Then he can ask us himself.'], ['c2_punkY1', 'He will. Don\u2019t make him ask twice.'], ['c2_punkY1', 'Anyone asks, you say it. Nails keeps the street.']],
    [['c2_punkY1', 'Empty your pockets.'], ['ryo', 'We\u2019re on your side.'], ['c2_punkY1', 'Everybody\u2019s on our side. Until they aren\u2019t. Pockets.'], ['aoi', '\u2026There. Happy?'], ['c2_punkY1', 'Nails doesn\u2019t do happy. He does sure.'], ['c2_punkY1', 'Say it with me. Nails keeps the street. Every shopkeeper on it will ask you.']],
    [['c2_punkY1', 'Funny. Nobody on this street ever saw you two before last week.'], ['aoi', 'Now they can\u2019t stop watching us.'], ['c2_punkY1', 'That\u2019s the point. Nails likes to know who\u2019s in his house.'], ['ryo', 'We took the street. That\u2019s all he needs to know.'], ['c2_punkY1', 'That\u2019s for him to say. Walk on.'], ['c2_punkY1', 'One more thing. Who keeps the street? Nails keeps the street. Learn it.']]
  ];
  /* the first questioning only, one time (Erik t1313u, the realization-script beat; Ryo has had the old-man flashback by now) */
  var FIRST = [['ryo', '\u2026Different face. Same as the old man.'], ['aoi', 'We did that.'], ['ryo', '\u2018Some wounds have to open before they can heal.\u2019'], ['aoi', 'I hope he\u2019s right.']];
  var MIND = ['I see everything. I tell him everything.', 'Don\u2019t mind me. I\u2019m just watching.', 'Nails asked me to watch. So I watch.', 'Who were you talking to? I\u2019ll tell him. I tell him everything.', 'My shop? Someone else can mind it. I have to watch.', 'Everyone lies to him. Not me. I see everything.', 'Nails keeps the street. I keep watch.'];
  var MINDN = '<p class="dim">They don\u2019t turn from the wall. A faint purple glow sits on them, like breath on cold glass.</p>';
  var RETAKE = { c2_punk: [['c2_punk', 'You heard her. Nails says nobody walks this street unasked.']], c2_hustler: [['c2_hustler', 'G\u014dda wants his street back. Starting with you two.']], c2_boso: [['c2_boso', 'This was Masa\u2019s road. It still is.']], c2_suit: [['c2_suit', 'Jin doesn\u2019t lose streets. He lends them.']], c2_punk: [['c2_punkY1', 'Wrong street, kids.']] };
  NT.LINES = { SHOUT: SHOUT, SHOUT2: SHOUT2, QV: QV, FIRST: FIRST, MIND: MIND, MINDN: MINDN, RETAKE: RETAKE };
  /* speaker names for the townsfolk (only if the game has none) */
  try { if (typeof NM === 'object' && NM) { var NMS = { nq_hase: 'Neighbor', nq_mori: 'Old Woman', nq_nao: 'Shop Girl', nq_kaji: 'Neighbor', nq_sada: 'Dog Walker', nq_dagashi: 'Sweets Seller', nq_books: 'Bookseller', nq_drug: 'Pharmacist', npc_stall: 'Stall Keeper', nq_mech: 'Mechanic', nq_clerk: 'Clerk', nq_udon: 'Udon Cook' }; Object.keys(NMS).forEach(function (k) { if (!NM[k]) NM[k] = NMS[k]; }); } } catch (eN) {}

  /* ---- world-space bits ---- */
  function wl() { return (W.ryo && W.ryo.el && W.ryo.el.parentNode) || document.getElementById('world'); }
  function hgt(s) { return (typeof SPH === 'number' ? SPH : 96) * (s.k || 1); }
  function say(s, t, ms) { var b = document.createElement('div'); b.className = 'ntsay'; b.textContent = t; b.style.left = s.x + 'px'; b.style.top = (s.y - hgt(s) - 6) + 'px'; wl().appendChild(b); NT.bub = b; try { var vw = (W.vw || 390) / (W.S || 1), x0 = (W.cam ? W.cam.x : 0), hw = b.offsetWidth / 2 + 8, cx = Math.max(x0 + hw, Math.min(x0 + vw - hw, s.x)); b.style.left = cx + 'px'; } catch (eC) {} later(ms || 1900, function () { b.remove(); if (NT.bub === b) NT.bub = null; }); return b; }
  function eyes(s, on, fa) { if (!s || !s.el) return; var e = s.el.querySelector('.nteye'); s.el.classList.toggle('nton', !!on); if (e) e.style.top = (NT.EYE || 14.5) + '%'; }
  function point(s, on) { if (!s || !s.el) return; var a = s.el.querySelector('.ntarm'); s.el.classList.toggle('ntpt', !!on); if (!a || !on || !W.ryo) return;
    var ang = Math.atan2(W.ryo.y - hgt(W.ryo) * 0.5 - (s.y - hgt(s) * 0.62), W.ryo.x - s.x); a.style.top = (NT.ARM || 31) + '%'; a.style.transform = 'rotate(' + (ang * 180 / PI).toFixed(1) + 'deg)'; }
  function spin(s, done) { /* back -> side -> facing Ryo, three finite steps */
    s.sq = '';
    var f0 = s.ntFa, f1 = Math.atan2(W.ryo.y - s.y, W.ryo.x - s.x), mid = Math.cos(f1) >= 0 ? 0 : PI; if (Math.abs(Math.sin(f0)) < 0.5) mid = Math.sin(f1) >= 0 ? PI / 2 : -PI / 2;
    try { waddle(s, 0, mid); place(s, 0); } catch (e) {} later(110, function () { try { waddle(s, 0, f1); place(s, 0); } catch (e) {} if (done) later(90, done); }); }
  function backToWall(s) { if (!alive(s)) return; eyes(s, 0); point(s, 0); s.ntBusy = 0; s.sq = wallXf(s.ntWall); try { waddle(s, 0, s.ntFa); place(s, 0); } catch (e) {} }
  function doorFor(s) { /* the nearest real door within 320 px, else a doorway in the wall the townsperson faces, beside them */
    var best = null, bd = 320; Object.keys(C2W.doors || {}).forEach(function (k) { var d = C2W.doors[k]; if (!d || !d.at) return; var q = Math.hypot(d.at[0] - s.x, d.at[1] - s.y); if (q < bd) { bd = q; best = { x: d.at[0], y: d.at[1] + 4, wall: 'N', real: k }; } });
    if (best) return best; var w = s.ntWall || 'N', side = (W.ryo && W.ryo.x > s.x) ? -1 : 1, sideY = (W.ryo && W.ryo.y > s.y) ? -1 : 1;
    if (w === 'W') return { x: s.x - 10, y: s.y + 56 * sideY, wall: 'W' }; if (w === 'E') return { x: s.x + 10, y: s.y + 56 * sideY, wall: 'E' };
    return { x: s.x + 58 * side, y: s.y - 2, wall: w }; }
  function doorOpen(D) { var d = document.createElement('div'); d.className = 'ntdoor'; var vert = D.wall === 'W' || D.wall === 'E', w = vert ? 14 : 46, h = 70;
    d.style.width = w + 'px'; d.style.height = h + 'px'; d.style.left = (D.x - w / 2) + 'px'; d.style.top = (D.y - h) + 'px'; d.style.zIndex = String(100 + Math.round(D.y) - 2); wl().appendChild(d); void d.offsetWidth; d.classList.add('op');
    try { AU.play('door', { gain: 0.5 }); } catch (e) {} NT.door = d; return d; }
  function doorShut(d) { if (!d) return; d.classList.remove('op'); try { AU.play('door', { gain: 0.35 }); } catch (e) {} later(320, function () { d.remove(); if (NT.door === d) NT.door = null; }); }
  function walkTo(s, x, y, sp, done) { /* one finite rAF run */
    var last = performance.now(); (function step() { if (!alive(s)) { if (done) done(); return; } var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      var dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy), mv = Math.min(d, sp * dt); if (d < 2) { try { waddle(s, 0, Math.atan2(dy || 1, dx)); place(s, 0); } catch (e) {} if (done) done(); return; }
      s.x += dx / d * mv; s.y += dy / d * mv; try { waddle(s, mv, Math.atan2(dy, dx)); place(s, 0); } catch (e) {} requestAnimationFrame(step); })(); }
  function talk(lines, done) { W.dlg = true; W.path = []; try { stickEnd(); } catch (e) {} scene(null, lines, function () { W.dlg = false; if (done) done(); }); }
  function lock(v) { if (v) { W.cut = true; W.path = []; if (W.ryo) W.ryo.v = 0; try { stickEnd(); } catch (e) {} } else { W.cut = false; aoiBack(); } }
  function hush() { /* no leftover Aoi comment / system toast on top of the beat */
    ['wcomment', 'wtoast'].forEach(function (id) { var el = document.getElementById(id); if (el) { el.classList.remove('on', 'go'); if (id === 'wcomment') el.innerHTML = ''; else el.textContent = ''; } }); }
  NT.hush = hush;
  function aoiBeside(px) { try { if (!W.aoi || !W.ryo) return; var sd = px > W.ryo.x ? -1 : 1; if (NT.aoiVis == null) NT.aoiVis = W.aoi.el.style.visibility || ''; W.aoi.x = W.ryo.x + 36 * sd; W.aoi.y = W.ryo.y + 10; W.aoi.el.style.visibility = ''; W.aoi.el.style.display = ''; place(W.aoi, 0); } catch (e) {} }
  function aoiBack() { try { if (NT.aoiVis != null && W.aoi && W.aoi.el) { W.aoi.el.style.visibility = NT.aoiVis; } NT.aoiVis = null; } catch (e) {} }
  function faceAll(x, y) { try { c2Face(W.ryo, x, y); } catch (e) {} try { if (W.aoi) c2Face(W.aoi, x, y); } catch (e2) {} }

  /* ---- the beat ---- */
  NT.cool = 0; NT.vis = {};
  function trigger(id, s, force) {
    var st = ES(), first = !st.q[id], o = NT.L[id]; NT.cool = performance.now() + 25000; NT.vis[id] = 1; s.ntBusy = 1; NT.phase = 'spin'; ev('world:nt:spot:' + id + ':' + (first ? 'q' : 'shout'));
    lock(true); hush(); aoiBeside(s.x); faceAll(s.x, s.y);
    spin(s, function () { hush(); eyes(s, 1); point(s, 1); NT.phase = 'shout';
      var retake = !!root.FFF_NAILS_RETAKE || callP(id); /* waga-stealth (Erik t1470u): on Nails-taken streets the shout calls 1-2 Punks who fight */
      say(s, first || retake ? SHOUT[(st.n | 0) % SHOUT.length] : SHOUT2[(st.n | 0) % SHOUT2.length], first || retake ? 2200 : 1700);
      try { AU.play('alert', { gain: 0.5 }); } catch (e) {}
      if (retake) { later(1600, function () { retakeFight(id, s, o); }); return; }
      if (!first) { later(1700, function () { backToWall(s); lock(false); NT.phase = ''; ev('world:nt:shout:done:' + id); }); return; }
      later(1500, function () { question(id, s, st); }); });
  }
  function question(id, s, st) {
    var D = doorFor(s), d = doorOpen(D), P = c2Npc(QPUNK, D.x, D.y + 2, PI / 2); P.el.classList.add('ntpunk'); NT.punk = P; NT.phase = 'door'; NT.doorAt = D; ev('world:nt:door:' + (D.real || D.wall));
    later(900, function () { NT.phase = 'walk'; var r = W.ryo, ang = Math.atan2(P.y - r.y, P.x - r.x), tx = r.x + Math.cos(ang) * 52, ty = r.y + Math.sin(ang) * 30;
      walkTo(P, tx, ty, 120, function () { try { c2Face(P, r.x, r.y); } catch (e) {} aoiBeside(P.x); faceAll(P.x, P.y); hush(); NT.phase = 'talk';
        var v = QV[(st.n | 0) % QV.length], lines = v.slice(); st.n = (st.n | 0) + 1; st.q[id] = 1; save();
        talk(lines, function () { NT.phase = 'leave'; backToWall(s); ev('world:nt:asked:' + id);
          walkTo(P, D.x, D.y + 2, 130, function () { kill(P); NT.punk = null; doorShut(d);
            var aside = !st.aside; if (aside) { st.aside = 1; save(); }
            later(350, function () { if (aside) talk(FIRST, function () { lock(false); NT.phase = ''; ev('world:nt:done:' + id); }); else { lock(false); NT.phase = ''; ev('world:nt:done:' + id); } }); }); }); }); });
  }
  /* waga-stealth (Erik t1470u): NT.callPunks(id) -> true makes that street's shout bring 1-2 of Nails' Punks (c2_punk) into a real fight; they walk
     out of the nearest door when called and are gone after the fight (beaten, or sent back in if Ryo got away). Unset = the question-only version. */
  function callP(id) { try { return typeof NT.callPunks === 'function' && !!NT.callPunks(id); } catch (e) { return false; } }
  function rtClear(k) { W.dgF = (W.dgF || []).filter(function (f) { if (f && f.ntRt && f.qsCrew === k) { try { f.s.el.remove(); } catch (e) {} f.gone = 1; return false; } return true; });
    try { for (var j = C2CREW.length - 1; j >= 0; j--) if (C2CREW[j].k === k) C2CREW.splice(j, 1); } catch (e2) {} ev('world:nt:retake:clear:' + k); }
  if (typeof c2Back === 'function') { var ntb0 = c2Back; c2Back = function (win, st) { var r = ntb0.apply(this, arguments); try { var c = st && st.ctx, ks = c && (c.dgks || [c.dgk]) || [];
      ks.forEach(function (k) { var m = /^(nt_rt_[a-z0-9]+)_\d+$/.exec(String(k || '')); if (m) later(700, function () { rtClear(m[1]); }); }); } catch (e) {} return r; }; }
  function retakeFight(id, s, o) { /* FFF_NAILS_RETAKE: 1-2 men from the crew that lost the street (max 3); callPunks: 1-2 of Nails' Punks */
    var pk = callP(id), lost = pk ? 'c2_punk' : ((o && o.d && o.d.lost) || 'c2_hustler'), st = ES(), n = (st.rt = (st.rt | 0) + 1), D = doorFor(s), d = doorOpen(D), cnt = Math.min(2, 1 + (n % 2)), k = 'nt_rt_' + id.replace(/[^a-z0-9]/g, '') + n;
    backToWall(s); save();
    if (pk) { talk(RETAKE.c2_punk, function () { punksFight(id, s, o, D, d, cnt, k); }); return; }
    talk(RETAKE[lost] || RETAKE.c2_hustler, function () { lock(false); NT.phase = 'fight';
      try { var c = { k: k, ids: [], at: [D.x, D.y + 20], route: [[D.x - 20, D.y + 20], [D.x + 20, D.y + 20]], tr: 30, z: (o && o.d && o.d.n) || 'the street', n: pk ? 'Nails\u2019 Punks' : 'the old crew', fac: pk ? 'P' : (lost === 'c2_boso' ? 'R' : (lost === 'c2_suit' ? 'S' : 'H')) };
        for (var i = 0; i < cnt; i++) c.ids.push(lost); if (typeof C2CREW !== 'undefined') C2CREW.push(c);
        var f0 = null; c.ids.forEach(function (gid, i) { var f = g38tSpawn(c, gid, i, k + '_' + i); f.c2v2 = 1; f.ntRt = 1; f.qsHold = 1; f.qsCrew = k; if (!f0) f0 = f; });
        try { if (typeof C2V2 !== 'undefined' && C2V2.KIND) C2V2.KIND[k] = 'street'; } catch (eK) {}
        ev('world:nt:retake:' + id + ':' + cnt + (pk ? ':punk' : '')); if (pk) later(30000, function () { if (!W.dgFight) rtClear(k); }); later(250, function () { doorShut(d); NT.phase = ''; if (!f0) return;
          var MEN = [], go = function () { try { var g = c2v2Go(f0, 'tag'); ev('world:nt:retake:go:' + (g === false ? 'no' : 'ok'));
              if (g === false && pk && !W.dgFight) { /* the called Punks are not a posted crew the v2 table knows: open the street fight directly (max 3) */
                var grp = (MEN.length ? MEN : (W.dgF || []).filter(function (q) { return q && q.ntRt && q.qsCrew === k; })).filter(function (q) { return q && q.s && q.s.el; }).slice(0, 3); ev('world:nt:retake:grp:' + grp.length + ':' + MEN.length);
                W.dgF = W.dgF || []; grp.forEach(function (q) { q.gone = 0; if (W.dgF.indexOf(q) < 0) W.dgF.push(q); if (!q.s.el.parentNode) { try { layer.appendChild(q.s.el); } catch (eL) {} } }); W.dgFight = f0; W.path = []; W.ryo.v = 0;
                grp.forEach(function (q) { if (q !== f0 && q.s && q.s.el) q.s.el.style.visibility = 'hidden'; });
                ev('world:nt:retake:fight:' + grp.length);
                fight(grp.map(function (q) { return q.id; }), false, { dg: 'c2', dgk: f0.key, dgks: grp.map(function (q) { return q.key; }), c2pos: grp.map(function (q) { return [q.id, q.s.x, q.s.y]; }), freeOpen: 0 }); } }
            catch (eG) { ev('world:nt:err:retake:' + (eG && eG.message)); } };
          if (!pk) { go(); return; }
          /* the called Punks walk over from the door to Ryo, then the fight opens */
          var r = W.ryo, men = (W.dgF || []).filter(function (q) { return q && q.ntRt && q.qsCrew === k; }), left = men.length; MEN = men.slice();
          men.forEach(function (q, j) { q.wait = 99; var ang = Math.atan2(q.s.y - r.y, q.s.x - r.x) + (j ? 0.5 : -0.2), tx = r.x + Math.cos(ang) * 48, ty = r.y + Math.sin(ang) * 26;
            walkTo(q.s, tx, ty, 150, function () { q.hx = q.s.x; q.hy = q.s.y; try { c2Face(q.s, r.x, r.y); } catch (e) {} if (--left <= 0) later(200, go); }); });
          if (!men.length) go(); });
      } catch (eR) { doorShut(d); NT.phase = ''; ev('world:nt:err:retake:' + (eR && eR.message)); } });
  }
  /* the called Punks (Erik t1470u): plain townsfolk-layer sprites (c2_punk sheets) walk out of the door to Ryo, then a real street fight opens
     (1-2 Punks, max 3); after it they are beaten (gone) or, if Ryo got away, walk back in. Not posted in W.dgF, so no crew sweep touches them. */
  var PK = NT.PK = { k: null, sp: [] };
  function pkGone(win) { var L = PK.sp; PK.sp = []; PK.k = null; L.forEach(function (P) { if (!alive(P)) return; if (win) kill(P); else { var D = NT.doorAt || { x: P.x, y: P.y }; walkTo(P, D.x, D.y + 2, 130, function () { kill(P); }); } }); ev('world:nt:retake:clear:' + (win ? 'beaten' : 'left')); }
  function punksFight(id, s, o, D, d, cnt, k) { NT.phase = 'call'; var r = W.ryo, n = Math.max(1, Math.min(2, cnt)), left; try { if (root.FFF_HA && FFF_HA.n) n = Math.max(1, Math.min(n, FFF_HA.n())); } catch (eH) {} left = n; /* walk in only as many Punks as the headcount rule lets fight */ PK.k = k; PK.sp = [];
    for (var i = 0; i < n; i++) { var P = c2Npc('c2_punk', D.x + (i ? 26 : 0), D.y + 2, PI / 2); P.el.classList.add('ntpunk'); PK.sp.push(P); }
    ev('world:nt:retake:' + id + ':' + n + ':punk'); NT.doorAt = D;
    later(500, function () { PK.sp.forEach(function (P, j) { var ang = Math.atan2(P.y - r.y, P.x - r.x) + (j ? 0.55 : -0.25), tx = r.x + Math.cos(ang) * 50, ty = r.y + Math.sin(ang) * 28;
      walkTo(P, tx, ty, 150, function () { try { c2Face(P, r.x, r.y); } catch (e) {} if (--left > 0) return; doorShut(d); lock(false); NT.phase = 'fight';
        later(250, function () { if (W.dgFight || !PK.sp.length) { pkGone(false); return; } ev('world:nt:retake:fight:' + PK.sp.length);
          later(2500, function () { if (PK.k === k && !W.dgFight && !(FFF_UI.ST.b && !FFF_UI.ST.b.over)) { NT.phase = ''; ev('world:nt:retake:nofight'); pkGone(false); } }); /* watchdog: never leave called Punks standing */
          try { fight(PK.sp.map(function () { return 'c2_punk'; }), false, { dg: 'c2', ntPunks: k, c2pos: PK.sp.map(function (P) { return ['c2_punk', P.x, P.y]; }), freeOpen: 0 }); } catch (eF) { ev('world:nt:err:fight:' + (eF && eF.message)); pkGone(false); } }); }); }); });
  }
  if (typeof c2Back === 'function') { var ntb1 = c2Back; c2Back = function (win, st) { var r = ntb1.apply(this, arguments); try { var c = st && st.ctx; if (c && c.ntPunks && PK.sp.length) { var w = !!(win && !st.escaped); NT.phase = ''; later(600, function () { pkGone(w); }); } } catch (e) {} return r; }; }
  NT.trigger = function (id, i) { var o = NT.L[id], s = o && o.sp[i || 0]; if (!alive(s) || busy()) return false; trigger(id, s, 1); return true; };
  function prox() {
    if (!owns() || freed() || !inTown() || !W.ryo) return; var r = W.ryo; /* FC guard */
    Object.keys(NT.vis).forEach(function (id) { var o = NT.L[id]; if (!o) { delete NT.vis[id]; return; } var far = (o.sp || []).every(function (s) { return !alive(s) || Math.hypot(s.x - r.x, s.y - r.y) > 700; }); if (far) delete NT.vis[id]; });
    if (busy() || performance.now() < NT.cool) return;
    var ids = Object.keys(NT.L); for (var j = 0; j < ids.length; j++) { var id = ids[j]; if (NT.vis[id]) continue; var sp = NT.L[id].sp || [];
      for (var i = 0; i < sp.length; i++) { var s = sp[i]; if (!alive(s) || s.ntBusy) continue; if (Math.hypot(s.x - r.x, s.y - r.y) < 112) { trigger(id, s); return; } } }
  }
  /* ---- talk to a turned townsperson ---- */
  function mind(s) { if (W.dlg || W.busy || !alive(s)) return; var st = ES(), i = ((st.m | 0) + hash(s.el.dataset.npc || '')) % MIND.length; st.m = (st.m | 0) + 1; save();
    try { c2Face(W.ryo, s.x, s.y); } catch (e) {} ev('world:nt:mind:' + i);
    talk([['', MINDN], [s.el.dataset.npc || s.el.dataset.who || 'nq_hase', MIND[i]]], function () {}); }
  NT.mind = mind;
  if (typeof c2TagsX === 'function') { var tx0 = c2TagsX; c2TagsX = function (out) { var r = tx0.apply(this, arguments); try { if (owns() && !freed() && inTown()) Object.keys(NT.L).forEach(function (id) { (NT.L[id].sp || []).forEach(function (s, i) { if (!alive(s) || s.ntBusy || !W.ryo || Math.hypot(W.ryo.x - s.x, W.ryo.y - s.y) > 150) return;
      out.push({ key: 'c2_town:nt:' + id + ':' + i, lab: 'Talk', x: s.x, y: s.y - hgt(s) - 8, below: false, ax: s.x, ay: s.y + 40, R: 90, fn: function () { mind(s); } }); }); }); } catch (e) { ev('world:nt:err:tags:' + (e && e.message)); } return r; }; }
  if (typeof c2SigX === 'function') { var sg0 = c2SigX; c2SigX = function () { var h = sg0.apply(this, arguments); try { if (owns()) { var n = 0; Object.keys(NT.L).forEach(function (id) { (NT.L[id].sp || []).forEach(function (s) { if (alive(s) && !s.ntBusy && W.ryo && Math.hypot(W.ryo.x - s.x, W.ryo.y - s.y) <= 150) n++; }); }); h += ':nt' + n; } } catch (e) {} return h; }; }
  var acc = 0, accS = 0, lastRoom = null;
  if (typeof c2Frame === 'function') { var fr0 = c2Frame; c2Frame = function (dt) { fr0.apply(this, arguments);
    try { if (!owns()) { if (Object.keys(NT.L).length) sync(); return; } var k = room(); if (k !== lastRoom) { lastRoom = k; acc = accS = 1; }
      acc += dt || 0.016; accS += dt || 0.016; if (acc < 0.25) return; acc = 0;
      if (accS >= 0.5) { accS = 0; sync(); clearPosts(); } prox(); } catch (eF) { if (!NT.ferr) { NT.ferr = String(eF && eF.message); ev('world:nt:err:frame:' + (eF && eF.message)); } } }; }
  ev('world:nt:ready');
  } catch (eAll) { try { ev('world:nt:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
