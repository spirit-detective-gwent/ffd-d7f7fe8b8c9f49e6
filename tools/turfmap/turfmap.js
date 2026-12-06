/* FFF_TURFMAP (Erik t1458u / t1459u / t1467u / t1468u): captured streets are red on the Map screen, for EVERY captured street, data-driven by street id.
 *   FFF_TURFMAP.register(id, { name, r: [x0, y0, x1, y1] (town px), from: 'w'|'e'|'n'|'s' (brush start end), color: 'r,g,b', glyph, sealSize })
 *   FFF_TURFMAP.paint(id, { ms, done })  -> capture, then (once per capture) the Map screen opens by itself, the street brushes in red end to end
 *                                          like wet ink (~1 s, eased), FFF_STAMP.seal() lands on it (~0.6 s beat), a tap or ~1.2 s auto-close
 *                                          returns to the overworld, then done(). Off the town map it is queued and plays on the next town arrival.
 *   FFF_TURFMAP.capture(id)              -> capture with no animation (persisted).
 *   FFF_TURFMAP.captured() / isCaptured(id) / def(id) / mapHtml(html) / sync() (plays queued captures on town arrival)
 * Saved in c2S().e.turfmap = { cap: { id: savedAt }, order: [ids], pend: { id: 1 }, shown: { id: playedAt } }.
 * NOTHING is drawn in the overworld / town room (Erik t1467u). The Map screen (c2Map) draws every captured street red with its seal badge.
 * Event-driven: finite WAAPI + timers only, no loops. Events: world:tm:mapopen/paint/seal/mapclose:<id>:<tap|auto>/queued/already/cap. */
(function () {
  try {
  var TM = root.FFF_TURFMAP = root.FFF_TURFMAP || {};
  var DEF = TM.streets = TM.streets || {};
  function blk(k, f) { try { var b = root.FFF_NQ && root.FFF_NQ.BLK && root.FFF_NQ.BLK[k]; if (b && b.r) return b.r.slice(); } catch (e) {} return f; }
  var D0 = { /* defaults; any branch can register() over them */
    x3: { name: 'Wagashi Row', r: [2420, 2760, 3460, 3300], from: 'w', seal: [2490, 2900], glyph: '\u7d05', color: '214,36,58', blk: 'x3', nt: 'waga',
      /* four more turned townsfolk along the shotengai lane (x 2440-2710), faces to the shop walls; FFF_NT's own two stand at (2666,3168) / (2654,3224) */
      folk: [{ x: 2462, y: 2812, wall: 'W', who: 'nq_books' }, { x: 2688, y: 2900, wall: 'E', who: 'nq_mori' }, { x: 2688, y: 3040, wall: 'E', who: 'nq_hase' }, { x: 2462, y: 3124, wall: 'W', who: 'nq_nao' }] },
    br: { nt: 'tk_br', name: 'East Canal Bridge', r: [3540, 3420, 3720, 3660], from: 'n', glyph: '\u7d05', color: '214,36,58' },
    mi: { nt: 'tk_mi', name: 'Minato-s\u014d Alley', r: [3760, 3300, 4900, 3420], from: 'w', glyph: '\u7d05', color: '214,36,58' },
    qy: { nt: 'tk_qy', name: 'South Quay', r: [3720, 3640, 4180, 3780], from: 'w', glyph: '\u7d05', color: '214,36,58' },
    ap: { nt: 'tk_ap', name: 'Depot Approach', r: [4180, 3640, 4900, 3780], from: 'w', glyph: '\u7d05', color: '214,36,58' } };
  Object.keys(D0).forEach(function (k) { if (!DEF[k]) DEF[k] = D0[k]; });
  function ev2(k) { try { ev('world:tm:' + k); } catch (e) {} }
  function sv2() { try { save(); } catch (e) {} }
  function st() { var e = c2S().e; if (!e.turfmap || typeof e.turfmap !== 'object') e.turfmap = { cap: {}, order: [], pend: {}, shown: {} }; var t = e.turfmap; t.cap = t.cap || {}; t.order = t.order || []; t.pend = t.pend || {}; t.shown = t.shown || {}; return t; }
  function def(id) { var d = DEF[id]; if (!d) return null; var r = d.blk ? blk(d.blk, d.r) : d.r; return { id: id, name: d.name, sealSize: d.sealSize, r: r, from: d.from || ((r[2] - r[0]) >= (r[3] - r[1]) ? 'w' : 'n'), color: d.color || '214,36,58', glyph: d.glyph || '\u7d05', seal: d.seal || [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2] }; }
  TM.def = def;
  /* the turned townsfolk (Erik t1467u): a street taken for Nails fills with possessed townsfolk via FFF_NT (branch nails-turned, reused unchanged).
   * def.nt = the FFF_NT street id ('waga' = the FFF_QS zone, 'tk_br' ... = the takeover-quest streets); def.folk = extra spots [{ x, y, wall, who }]
   * (who = an existing full-body townsfolk sheet). FFF_QS zones: the extra spots ride the zone's posts ONLY while FFF_NT owns the run (no extra
   * idle Punk posts ever); tk_* streets: appended to FFF_NT.TKSP. Idempotent, no loop. */
  function ntFolk() { var NT = root.FFF_NT, Q = root.FFF_QS; if (!NT) return 0; var n = 0;
    /* Erik t1470u: on a Nails-taken street the turned townsperson's shout calls 1-2 of Nails' Punks into a real fight (def.punks: false opts a street out) */
    if (!NT.callPunks) NT.callPunks = function (zid) { if (!root.FFF_NT_PUNKS) return false; /* WIP: the called-Punk fight does not open a battle yet (see HANDOFF); off until fixed */ var off = false; Object.keys(DEF).forEach(function (k) { if (DEF[k] && DEF[k].nt === zid && DEF[k].punks === false) off = true; }); return !off; };
    Object.keys(DEF).forEach(function (id) { var d = DEF[id]; if (!d || !d.nt || !d.folk || !d.folk.length) return;
      if (/^tk_/.test(d.nt)) { var T = NT.TKSP && (NT.TKSP[d.nt] || (NT.TKSP[d.nt] = [])); if (T && !T._tm) { d.folk.forEach(function (p) { T.push({ x: p.x, y: p.y, wall: p.wall || 'N' }); }); T._tm = 1; n++; } return; }
      var z = Q && Q.ZONES && Q.ZONES.filter(function (q) { return q.id === d.nt; })[0]; if (!z || z._tm) return;
      var base = z.posts || []; z._tm = 1; n++;
      Object.defineProperty(z, 'posts', { configurable: true, enumerable: true, get: function () { var o = false; try { o = !!(NT.owns && NT.owns()); } catch (e) {} return o ? base.concat(d.folk) : base; }, set: function (v) { base = v || []; } });
      if (NT.CAST) { var C = NT.CAST[d.nt] || (NT.CAST[d.nt] = []), k0 = base.length; d.folk.forEach(function (p, i) { if (p.who && !C[k0 + i]) C[k0 + i] = p.who; }); } });
    if (n) ev2('nt:folk:' + n); return n; }
  TM.ntFolk = ntFolk;
  TM.register = function (id, d) { DEF[id] = Object.assign({}, DEF[id] || {}, d); try { ntFolk(); } catch (e) {} return DEF[id]; };
  TM.captured = function () { try { return st().order.filter(function (id) { return !!st().cap[id]; }); } catch (e) { return []; } };
  TM.isCaptured = function (id) { try { return !!st().cap[id]; } catch (e) { return false; } };
  function mark(id) { var t = st(); if (!t.cap[id]) { t.cap[id] = Date.now(); t.order.push(id); } sv2(); }
  TM.capture = function (id) { if (!DEF[id]) return false; mark(id); ev2('cap:' + id); TM.sync(); return true; };
  function town() { try { return c2Room() === 'town'; } catch (e) { return false; } }
    /* ---- the capture moment (Erik t1467u / t1468u): NO red in the overworld or town room (no tint, lanterns, banners, flat box or brush).
   * After the takeover exit, the existing Map screen opens by itself; the captured street brushes in red end to end like wet ink (~1 s),
   * the FFF_STAMP seal lands on it (~0.6 s beat), then a tap or an auto-close (~1.2 s) returns to the overworld. Once per capture only
   * (saved in turfmap.shown); later Map opens just draw the red street. Off the town map it is queued and plays on the next town arrival. */
  var EASE = 'cubic-bezier(.55,.06,.3,1)';
  function mapEl() { return document.querySelector('#wpause .c2map'); }
  function openMap() { var b = W.busy; try { W.busy = false; W.phFrom = 'hud'; W.phBack = 'home'; pause('map'); } catch (e) { ev2('err:open:' + (e && e.message)); } W.busy = b; return mapEl(); }
  function closeMap() { try { if (W.ptab === 'map' || document.querySelector('#wpause .c2map')) phClose(); } catch (e) { ev2('err:close:' + (e && e.message)); } }
  function play(id, o) { var t = st(); delete t.pend[id]; t.shown = t.shown || {}; t.shown[id] = Date.now(); sv2(); var d = def(id), ms = o.ms || 1000, fin = false;
    function end(why) { if (fin) return; fin = true; closeMap(); ev2('mapclose:' + id + ':' + why); if (o.done) setTimeout(o.done, 120); }
    var m = openMap(), cap = m && m.querySelector('.tmcap[data-tm="' + id + '"]');
    if (!cap) { ev2('err:nomap:' + id); end('nomap'); return; }
    ev2('mapopen:' + id); var b = cap.querySelector('b'); if (b) b.style.visibility = 'hidden';
    var f = d.from, cl0 = f === 'w' ? 'inset(0 100% 0 0)' : f === 'e' ? 'inset(0 0 0 100%)' : f === 'n' ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)';
    cap.style.clipPath = cl0;
    /* other modules' fill for the same block (FFF_NQ's .nqwon) would hide the wipe: hold it back until the brush has passed */
    var R0 = cap.getBoundingClientRect(), twins = []; m.querySelectorAll('i,div').forEach(function (e) { if (e === cap || cap.contains(e) || e.classList.contains('tmcap')) return; var r = e.getBoundingClientRect(); if (Math.abs(r.left - R0.left) < 3 && Math.abs(r.top - R0.top) < 3 && Math.abs(r.width - R0.width) < 4 && Math.abs(r.height - R0.height) < 4) { twins.push([e, e.style.opacity]); e.style.opacity = '0'; } });
    setTimeout(function () { twins.forEach(function (t2) { t2[0].style.transition = 'opacity .3s'; t2[0].style.opacity = t2[1] || ''; }); }, 380 + ms + 60);
    setTimeout(function () { if (fin) return; ev2('paint:' + id); try { AU.play('place', { gain: 0.35 }); } catch (e) {}
      /* the wet brush: the red block wipes in end to end along the street, a soft wet head riding the leading edge */
      cap.style.clipPath = ''; if (cap.animate) cap.animate([{ clipPath: cl0, filter: 'saturate(1.5) brightness(.85)' }, { clipPath: 'inset(0 0 0 0)', filter: 'saturate(1.5) brightness(.85)', offset: 0.85 }, { clipPath: 'inset(0 0 0 0)', filter: 'none' }], { duration: ms + 250, easing: EASE });
      var hz = f === 'w' || f === 'e', hd = document.createElement('i'); hd.className = 'tmhead';
      hd.style.cssText = 'position:absolute;pointer-events:none;z-index:3;border-radius:50%;background:radial-gradient(closest-side,rgba(' + d.color + ',.9),rgba(' + d.color + ',.4) 60%,rgba(' + d.color + ',0));' + (hz ? 'top:-30%;height:160%;width:14px;margin-left:-7px' : 'left:-30%;width:160%;height:14px;margin-top:-7px');
      cap.appendChild(hd); var k0 = f === 'w' || f === 'n' ? '0%' : '100%', k1 = f === 'w' || f === 'n' ? '100%' : '0%', P = hz ? 'left' : 'top', A = {}, B = {}; A[P] = k0; B[P] = k1; A.opacity = 1; B.opacity = 0.9;
      if (hd.animate) { var ha = hd.animate([A, B, { opacity: 0 }], { duration: ms + 150, easing: EASE, fill: 'both' }); ha.onfinish = function () { hd.remove(); }; } else hd.remove(); }, 380);
    /* the seal lands, a short beat, then tap or auto-close */
    setTimeout(function () { if (fin) return; var F = root.FFF_STAMP, mm = mapEl(); if (F && F.seal && mm) { var r = cap.getBoundingClientRect(), R = mm.getBoundingClientRect(), sz = Math.max(30, Math.min(44, Math.round(Math.min(r.width, r.height) * 1.6)));
        var e = F.seal(mm, r.left - R.left + r.width / 2, r.top - R.top + r.height / 2, { color: d.color, glyph: d.glyph, size: sz, paper: true, seed: id.length * 131 + 7, z: 6 }); if (e) e.classList.add('tmseal'); }
      try { AU.play('gong', { gain: 0.3 }); } catch (e2) {} ev2('seal:' + id);
      var tap = function (ev0) { try { ev0.stopPropagation(); ev0.preventDefault(); } catch (x) {} document.removeEventListener('pointerdown', tap, true); end('tap'); };
      setTimeout(function () { if (!fin) document.addEventListener('pointerdown', tap, true); }, 600);
      setTimeout(function () { document.removeEventListener('pointerdown', tap, true); end('auto'); }, 600 + 1200); }, 380 + ms + 80); }
  TM.sync = function () { if (!town()) return 0; var t = st(), p = Object.keys(t.pend).filter(function (id) { return t.pend[id]; });
    if (p.length) setTimeout(function () { p.forEach(function (id, i) { setTimeout(function () { if (town() && !W.busy && !W.paused) play(id, {}); }, i * 3600); }); }, 900);
    return p.length; };
  TM.paint = function (id, o) { o = o || {}; if (!DEF[id]) { if (o.done) o.done(); return false; } var sh = st().shown || {}; if (sh[id]) { mark(id); ev2('already:' + id); if (o.done) o.done(); return false; } mark(id); if (!town()) { st().pend[id] = 1; sv2(); ev2('queued:' + id); if (o.done) o.done(); return true; } play(id, o); return true; };
  /* the Map screen: captured streets as red ink blocks with a small seal (built with the map html, so no loop) */
  function mapCss() { if (document.getElementById('tmcss')) return; var s = document.createElement('style'); s.id = 'tmcss'; s.textContent =
    '.c2map .tmcap{position:absolute;z-index:2;pointer-events:none;background:repeating-linear-gradient(100deg,rgba(214,36,58,.42) 0 6px,rgba(190,26,48,.52) 6px 9px);box-shadow:inset 0 0 0 1.5px rgba(255,110,110,.85);border-radius:3px}' +
    '.c2map .tmcap b{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;background:#c8243a;color:#fff3e6;font:900 11px/18px serif;text-align:center;border-radius:3px;box-shadow:0 0 0 1px #fff3e6 inset,0 1px 3px rgba(0,0,0,.5);transform:rotate(-6deg)}'; document.head.appendChild(s); }
  function mapAdd(h) { var ids = TM.captured(); if (!ids.length || typeof h !== 'string' || !/class="pmap c2map"/.test(h) || typeof C2W === 'undefined') return h; mapCss(); var add = '';
    ids.forEach(function (id) { var d = def(id); if (!d) return; var r = d.r; add += '<i class="tmcap" data-tm="' + id + '" style="left:' + (r[0] / C2W.w * 100).toFixed(2) + '%;top:' + (r[1] / C2W.h * 100).toFixed(2) + '%;width:' + ((r[2] - r[0]) / C2W.w * 100).toFixed(2) + '%;height:' + ((r[3] - r[1]) / C2W.h * 100).toFixed(2) + '%"><b>' + d.glyph + '</b></i>'; });
    return h.replace(/(<div class="pmap c2map"><img[^>]*>)/, '$1' + add); }
  TM.mapHtml = mapAdd;
  function install() {
    if (typeof c2Map === 'function' && !c2Map._tm) { var m0 = c2Map; c2Map = function () { var h = m0.apply(this, arguments); try { h = mapAdd(h); } catch (e) { ev2('err:map:' + (e && e.message)); } return h; }; c2Map._tm = 1; }
    if (typeof c2Pop === 'function' && !c2Pop._tm) { var p0 = c2Pop; c2Pop = function () { var r = p0.apply(this, arguments); try { TM.sync(); } catch (e) { ev2('err:sync:' + (e && e.message)); } return r; }; c2Pop._tm = 1; }
    try { ntFolk(); } catch (e) { ev2('err:folk:' + (e && e.message)); } try { TM.sync(); } catch (e) {} }
  TM.install = install;
  setTimeout(install, 0);
  } catch (eAll) { try { root.__TM_ERR = (eAll && eAll.stack) || String(eAll); } catch (e2) {} }
})();
