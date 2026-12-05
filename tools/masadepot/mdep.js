/* FFF_MDEP (masa-depot, next update): wires FFF_MDEP_ART into Masa's 13-room depot (FFF_S2P5).
 * Painters -> the code-painted kit; collision from prop footprints; Look objects (GLINT twinkle, no chip) with one-shot
 * tap reactions (Web Animations + one sound, then removed); crew posts (Riders / Dock Hands, max 3 per group) that bark and
 * fight like the bathhouse wing guards (proximity checked inside the existing c2Frame wrap, no new loop); off-duty crew;
 * indoor rain off (FFF_AMB_X); hooks only for the dark-spirit pass (FFF_MDEP.hooks). Wraps only. */
(function (root) {
  try {
  var P5 = root.FFF_S2P5, A = root.FFF_MDEP_ART;
  if (!P5 || !A || typeof INT === 'undefined' || typeof C2R === 'undefined') { try { ev('world:mdep:skip'); } catch (e0) {} return; }
  var M = root.FFF_MDEP = { v: 1 };
  var KEYS = P5.KEYS || ['dyard', 'dclock', 'dbay', 'dcrate', 'dcold', 'dcage', 'dbike', 'dloft', 'dbreak', 'dtun', 'dman', 'dant', 'dshut'];
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function MS() { var e = E(); if (!e.mdep || typeof e.mdep !== 'object') e.mdep = {}; return e.mdep; }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function inDep() { return KEYS.indexOf(room()) >= 0; }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy || document.getElementById('nqsting')); }
  function later(ms, fn) { setTimeout(function () { try { fn(); } catch (e) { ev('world:mdep:err:later:' + (e && e.message)); } }, ms); }
  function talk(lines, done) { W.dlg = true; scene(null, lines, function () { W.dlg = false; if (done) done(); }); }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function sealed() { return !!E().seal_depot; }
  function snd(n, g) { try { if (root.AUDIO && AUDIO.play) AUDIO.play(n, { gain: g == null ? 0.5 : g }); } catch (e) {} }

  /* ---------- hooks (dark-spirit pass fills these; nothing listens yet) ---------- */
  var HK = M.hooks = { onMasaDefeat: [], onSealCalm: [], onCrewWin: [], onMasaMemory: [] };
  function fire(n, a) { try { ev('world:mdep:hook:' + n); } catch (e) {} (HK[n] || []).forEach(function (f) { try { f(a); } catch (e) { ev('world:mdep:err:hook:' + n); } }); }
  M.fire = fire;

  /* ---------- Masa's loosened fight figure (tools/masadepot/masafig.py: code-painted body, his drawn head) ---------- */
  try { if (typeof IMG !== 'undefined' && typeof wUrl === 'function') { IMG.mb2_depot_fig = wUrl('mb2_depotM_fig'); IMG.mb2_depot_fig_hurt = wUrl('mb2_depotM_fig_hurt'); } } catch (eI) {}

  /* ---------- painters ---------- */
  var S2P = root.FFF_S2P = root.FFF_S2P || {};
  var FN = { dyard: 'depYard', dclock: 'depClock', dbay: 'depBay', dcrate: 'depCrates', dcold: 'depCold', dcage: 'depCage', dbike: 'depBikes',
    dloft: 'depLoft', dbreak: 'depBreak', dtun: 'depTunnel', dman: 'depManifest', dant: 'depAntero', dshut: 'depShutter' };
  M.old = {};
  Object.keys(FN).forEach(function (k) { M.old[FN[k]] = S2P[FN[k]]; S2P[FN[k]] = function (g, sl) { if (!A.paint(k, g, { sealed: !!sl })) return M.old[FN[k]] && M.old[FN[k]].apply(this, arguments); }; });
  ['leave', 'notes', 'help'].forEach(function (f) { var n = 'depShutter' + f.charAt(0).toUpperCase() + f.slice(1); M.old[n] = S2P[n];
    S2P[n] = function (g, sl) { if (!A.paint('dshut', g, { sealed: !!sl, fate: f })) return M.old[n] && M.old[n].apply(this, arguments); }; });

  /* ---------- collision + Look spots ---------- */
  var ITEMS = {}, OPEN = [[112, 312, 1488, 1062]];
  function inR(r, x, y) { return x >= r[0] && x < r[2] && y >= r[1] && y < r[3]; }
  function walk(k, x, y) { var D = INT[C2R[k]]; if (!OPEN.some(function (r) { return inR(r, x, y); })) return false; return !(D.block || []).some(function (b) { return inR([b[0] - 22, b[1] - 10, b[2] + 22, b[3] + 14], x, y); }); }
  function standAt(k, f) { var cx = f[0] + f[2] / 2, cy = f[1] + f[3] / 2;
    var C = [[cx, f[1] + f[3] + 44, 3], [f[0] + f[2] + 50, cy + 10, 1], [f[0] - 50, cy + 10, 2], [cx, f[1] + f[3] + 90, 3], [f[0] + f[2] + 60, f[1] + f[3] + 30, 1], [f[0] - 60, f[1] + f[3] + 30, 2]];
    for (var i = 0; i < C.length; i++) if (walk(k, C[i][0], C[i][1])) return C[i];
    return [Math.min(1440, Math.max(160, cx)), Math.min(1020, f[1] + f[3] + 44), 3]; }
  function setup() {
    KEYS.forEach(function (k) { var id = C2R[k], D = INT[id]; if (!D) return; var bl = A.blocks(k);
      if (bl) { D.block = bl; D.base = bl; }
      ITEMS[k] = A.items(k); var ids = [];
      ITEMS[k].forEach(function (it) { var f = it.f, sid = 'md_i_' + k + '_' + it.ins.id, st = standAt(k, f), top = Math.max(250, f[1] - 120);
        it.sid = sid; it.at = st; it.r = [f[0], top, f[0] + f[2], f[1] + f[3]];
        if (!D.spots.some(function (s) { return s.id === sid; })) D.spots.push({ id: sid, r: it.r, at: [st[0], st[1]], face: st[2], lab: it.ins.lab || 'Look' });
        ids.push(sid); });
      M.quiet = M.quiet || {}; M.quiet[id] = ids; });
  }
  setup();
  /* GLINT is defined later in the file: register once it exists (first depot frame) */
  function glintUp() { if (M.gl || typeof glintReg !== 'function' || typeof glintAt !== 'function') return; M.gl = 1;
    try { Object.keys(M.quiet || {}).forEach(function (id) { if (typeof glintQuiet === 'function') glintQuiet(id, M.quiet[id]); }); } catch (eQ) {}
    glintReg('mdep', function () { if (!on() || !inDep()) return; var k = room(), seen = MS().seen || {};
      (ITEMS[k] || []).forEach(function (it) { if (seen[it.sid]) return; var r = it.r, tall = r[3] - r[1] > 160; glintAt(tall ? (r[0] + r[2]) / 2 : r[2] - 10, tall ? r[1] + 30 : r[1] + 14, 'look', 'md:' + it.sid); }); });
    ev('world:mdep:glint'); }
  M.glintUp = glintUp;

  /* ---------- one-shot tap reactions (DOM, Web Animations, removed on finish) ---------- */
  var CSS = '.mdfx{position:absolute;pointer-events:none;left:0;top:0;will-change:transform,opacity}.mdfx i{position:absolute;display:block;border-radius:50%}' +
    '.mdfx b{position:absolute;display:block;font:700 22px/1 "Hiragino Sans","Noto Sans JP",sans-serif;color:#fff;text-shadow:0 2px 0 #000,0 0 6px rgba(0,0,0,.8);white-space:nowrap}';
  function css() { if (document.getElementById('mdfxcss')) return; var s = document.createElement('style'); s.id = 'mdfxcss'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  function host() { return (typeof layer !== 'undefined' && layer) || document.getElementById('wimap') || document.getElementById('world'); }
  var RM = false; try { RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  function box(x, y) { css(); var e = document.createElement('div'); e.className = 'mdfx'; e.style.left = Math.round(x) + 'px'; e.style.top = Math.round(y) + 'px'; e.style.zIndex = 100 + Math.round(y) + 400; var h = host(); if (!h) return null; h.appendChild(e); return e; }
  function anim(el, kf, o, last) { if (!el.animate || RM) { if (last) later(o.duration || 600, function () { last(); }); return; } var a = el.animate(kf, Object.assign({ fill: 'forwards', easing: 'ease-out' }, o)); if (last) a.onfinish = last; }
  function dots(e, n, col, sz, dx, dy, dur, spread) { for (var i = 0; i < n; i++) { var d = document.createElement('i'), s = sz * (0.6 + Math.random() * 0.8); d.style.cssText = 'width:' + s + 'px;height:' + s + 'px;margin:-' + s / 2 + 'px;background:' + col; e.appendChild(d);
      var tx = (Math.random() - 0.5) * spread + dx, ty = dy * (0.6 + Math.random() * 0.6); anim(d, [{ transform: 'translate(0,0) scale(.6)', opacity: 0.95 }, { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(1.4)', opacity: 0 }], { duration: dur * (0.7 + Math.random() * 0.5), delay: i * 40 }); } }
  function word(e, t, dur, col) { var b = document.createElement('b'); b.textContent = t; if (col) b.style.color = col; b.style.transform = 'translate(-50%,0)'; e.appendChild(b);
    anim(b, [{ transform: 'translate(-50%,6px) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-14px) scale(1.08)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-34px) scale(1)', opacity: 0 }], { duration: dur }); }
  function shakeRoom(px, ms) { var c = document.querySelector('[id^="s2P5Room_"]'); if (!c || !c.animate || RM) return; c.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + px + 'px,1px)' }, { transform: 'translate(-' + px + 'px,-1px)' }, { transform: 'translate(' + (px / 2) + 'px,0)' }, { transform: 'translate(0,0)' }], { duration: ms }); }
  var FX = {
    truck: function (e) { dots(e, 7, 'rgba(190,190,200,.55)', 26, 40, -40, 1100, 40); word(e, '\u30d6\u30eb\u30eb', 1100); snd('rumble', 0.35); },
    papers: function (e) { dots(e, 5, '#f2efe4', 10, 0, -50, 800, 90); snd('swish', 0.5); },
    fire: function (e) { dots(e, 10, 'rgba(255,170,60,.95)', 9, 0, -110, 1100, 40); snd('fire_whoosh', 0.4); },
    clock: function (e) { word(e, '\u30ac\u30c1\u30e3\u30f3', 900); snd('clash', 0.35); },
    glug: function (e) { dots(e, 6, 'rgba(160,210,255,.9)', 10, 0, -40, 900, 20); word(e, '\u30b4\u30dc\u30c3', 900, '#bfe4ff'); snd('blip', 0.4); },
    horn: function (e) { word(e, '\u30d7\u30c3\uff01', 900, '#ffe27a'); snd('alert', 0.45); },
    rattle: function (e) { dots(e, 6, 'rgba(170,160,140,.6)', 14, 0, -20, 700, 80); word(e, '\u30ac\u30bf\u30c3', 800); snd('hit', 0.3); shakeRoom(2, 260); },
    frost: function (e) { dots(e, 9, 'rgba(225,245,255,.8)', 22, 0, -70, 1300, 70); snd('whoosh', 0.35); },
    bell: function (e) { word(e, '\u30c1\u30ea\u30f3', 900, '#ffe9a8'); snd('tick', 0.5); },
    radio: function (e) { word(e, '\u30b6\u30fc\u30c3', 1000, '#bfe8c8'); snd('refresh', 0.35); },
    can: function (e) { word(e, '\u30b4\u30c8\u30f3', 900); snd('pickup', 0.5); },
    cards: function (e) { dots(e, 4, '#c8302a', 9, 0, -40, 700, 60); snd('deal', 0.5); },
    steam: function (e) { dots(e, 8, 'rgba(240,240,240,.6)', 20, 0, -90, 1400, 30); snd('swish', 0.25); },
    rumble: function (e) { word(e, '\u30b4\u30a5\u30a5\u30f3', 1300); snd('rumble', 0.55); shakeRoom(3, 700); },
    chain: function (e) { word(e, '\u30b8\u30e3\u30e9\u30c3', 1000, '#dde'); snd('clash', 0.25); }
  };
  function react(it) { var r = it.r, e = box((r[0] + r[2]) / 2, r[1] + 30); if (!e) return; try { (FX[it.ins.fx] || FX.rattle)(e); } catch (eF) {} later(1700, function () { if (e.parentNode) e.remove(); }); ev('world:mdep:fx:' + it.ins.fx); }
  M.react = react;
  function look(it) { var m = MS(); m.seen = m.seen || {}; var first = !m.seen[it.sid]; m.seen[it.sid] = 1; sv();
    try { if (typeof glintSeen === 'function') glintSeen('md:' + it.sid); } catch (e) {}
    react(it); ev('world:mdep:look:' + it.sid);
    var L = it.ins.say || []; if (sealed() && it.ins.sayS) L = it.ins.sayS;
    if (!first && it.ins.again) L = [['', it.ins.again]];
    if (L.length) later(260, function () { talk(L); }); }

  /* ---------- crew: posts that fight (max 3), off-duty men that talk ---------- */
  var POST = {
    dbay: [[600, 600], [690, 630]],
    dcrate: [[740, 630], [870, 640]], /* a pair (the HP curve's trio rows pile three attackers on Ryo; balance pass) */
    dtun: [[620, 720], [930, 700]],
    dant: [[720, 690], [880, 690]] /* two, not three: the shutter fight right after is Masa + two */
  };
  var BARK = {
    dbay: [['c2_boso', 'Bay\u2019s closed. Masa\u2019s orders.'], ['ryo', 'Masa can tell us himself.']],
    dcrate: [['c2_boso', 'Two of us, two of you. Fair\u2019s fair, schoolboy.'], ['aoi', 'Nothing about tonight is fair.']],
    dtun: [['c2_boso', 'Nobody walks the spur at night. Nobody comes back up it either.'], ['ryo', 'Then we\u2019ll be the first.']],
    dant: [['c2_boso', 'Last door before the lift. You don\u2019t get past us two.'], ['ryo', 'Watch us.']]
  };
  var OFF = { /* off-duty, never fight: [x, y, act row or -1 for idle, line] */
    dbreak: [[540, 860, 3, 'Off the clock, kid. I don\u2019t get paid to fight in here.'], [880, 640, -1, 'Kettle\u2019s for the night shift. You\u2019re not the night shift.']],
    dbike: [[560, 760, 0, 'Touch the bike and I touch you. Otherwise, I never saw you.']]
  };
  var CALM = { /* after the seal */
    dbay: 'Masa said take it easy tonight. First time in a year.',
    dcrate: 'Feels like waking up. A year of night shifts and I can\u2019t tell you one of them.',
    dtun: 'The spur\u2019s quiet now. I keep listening for it anyway.',
    dant: 'I don\u2019t even remember signing up for this. I came for a forklift ticket.',
    dbreak: 'You two. ...Thanks, I guess. Kettle\u2019s on.',
    dbike: 'Polished the chrome for nobody. Felt good.'
  };
  var CREW = [], WF = 0;
  function cKey(k, i) { return 'md_' + k + '_' + i; }
  function postNpc(k, i, x, y) { var s = c2Npc('c2_boso', x, y, Math.PI / 2); s.el.classList.add('s2', 'mdcrew'); s.s2id = 'c2_boso'; s.mdK = k; s.mdI = i; s.mdKey = cKey(k, i); s.el.dataset.npc = 'c2_boso'; return s; }
  function crewPop() { CREW.forEach(function (s) { if (s && s.el && s.el.parentNode) s.el.remove(); }); CREW = []; WF = 0;
    var k = room(); if (!on() || KEYS.indexOf(k) < 0) return; var sf = S().f, sl = sealed();
    (POST[k] || []).forEach(function (p, i) { var key = cKey(k, i); if (sf[key] && !sl) return; var s = postNpc(k, i, p[0], p[1]); s.mdFight = !sl && !sf[key]; if (!s.mdFight) s.mdCalm = 1; CREW.push(s); });
    (OFF[k] || []).forEach(function (o, i) { var s = postNpc(k, 'o' + i, o[0], o[1]); s.mdOff = o[3]; s.mdFight = 0; if (o[2] >= 0 && typeof celLoop === 'function') { try { celLoop(s, 'c2x_act_boso', o[2], { ms: 340 }); } catch (eL) {} } CREW.push(s); });
    crewSpots(k); ev('world:mdep:crew:' + k + ':' + CREW.length); }
  M.crewPop = crewPop; M.crew = function () { return CREW; };
  function crewSpots(k) { var D = INT[C2R[k]]; if (!D) return; D.spots = D.spots.filter(function (s) { return !/^md_c_/.test(s.id); });
    CREW.forEach(function (s, j) { if (s.mdFight) return; D.spots.push({ id: 'md_c_' + j, r: [s.x - 40, s.y - 150, s.x + 40, s.y + 10], at: [s.x, Math.min(1030, s.y + 56)], face: 3, lab: 'Talk' }); });
    try { if (typeof tagsBuild === 'function') tagsBuild(); } catch (eT) {} }
  function crewTalk(j) { var s = CREW[j]; if (!s) return; var k = room(), line = s.mdOff || 'Masa\u2019s waiting at the shutter. Go on.';
    if (sealed()) line = CALM[k] || 'Long night.';
    try { if (typeof c2Face === 'function') c2Face(W.ryo, s.x, s.y); } catch (e) {}
    talk([['c2_boso', line]]); }
  function crewTick() { if (WF || busy() || !W.ryo || !CREW.length) return; var r = W.ryo, sf = S().f, k = room();
    var gs = CREW.filter(function (s) { return s.mdFight && !s.gone && !sf[s.mdKey]; }); if (!gs.length) return;
    if (!gs.some(function (s) { return Math.hypot(s.x - r.x, s.y - r.y) < 230; })) return;
    gs = gs.slice(0, 3); WF = 1; W.cut = true; W.path = []; r.v = 0; try { stickEnd(); } catch (e) {}
    gs.forEach(function (s) { try { s.fa = Math.atan2(r.y - s.y, r.x - s.x); waddle(s, 0, s.fa); } catch (e) {} });
    snd('alert', 0.4); ev('world:mdep:crew:spot:' + k + ':' + gs.length);
    talk(BARK[k] || [['c2_boso', 'Hey!']], function () { W.cut = false;
      var keys = gs.map(function (s) { return s.mdKey; }), ids = ['c2_boso'], join = null;
      /* balance pass: the pair is staggered with the street crews' own join-in (the second man steps in on round 3), so it is a real
       * two-man fight without two full attackers from turn one. HP still comes from FFF_HPC (solo, then the pair row for the joiner). */
      if (gs.length >= 2) join = { id: 'c2_boso', round: 3, nm: (typeof NM !== 'undefined' && NM.c2_boso) || '', line: 'His partner steps in.' };
      if (gs.length >= 3) ids = ['c2_boso', 'c2_boso'];
      try { fight(ids, false, { dg: 'c2', dgk: keys[0], dgks: keys, s2: 1, s2sh: 1, mdk: k, joinIn: join || undefined, c2pos: gs.map(function (s) { return ['c2_boso', s.x, s.y]; }) }); }
      catch (eF) { WF = 0; ev('world:mdep:err:fight:' + (eF && eF.message)); } }); }
  M.crewTick = crewTick;
  if (typeof onFightEnd === 'function') {
    var ofe0 = onFightEnd;
    onFightEnd = function (win, c) { var r = ofe0.apply(this, arguments);
      try {
        if (c && c.mdk) { if (win) { var sf = S().f; (c.dgks || []).forEach(function (q) { sf[q] = 1; }); sv(); CREW.forEach(function (s) { if (sf[s.mdKey] && s.el && s.el.parentNode) { s.el.remove(); s.gone = 1; } }); fire('onCrewWin', c.mdk); ev('world:mdep:crew:won:' + c.mdk); }
          later(1500, function () { WF = 0; }); }
        if (c && c.s2k === 's2_sh' && win) { MS().masaDown = 1; sv(); fire('onMasaDefeat', { fate: E().masaFate || '' }); }
      } catch (eE) {}
      return r; };
  }

  /* balance pass: the shutter fight keeps Masa + two Riders, but the second Rider steps in on round 3 (the street crews' join-in) */
  if (typeof fight === 'function') {
    var fgt0 = fight;
    fight = function (grp, boss, ctx) {
      try { if (ctx && ctx.s2k === 's2_sh' && Array.isArray(grp) && grp.length === 3 && !ctx.joinIn && !M.noStagger) {
          grp = grp.slice(0, 2); ctx.joinIn = { id: 'c2_boso', round: 3, nm: (typeof NM !== 'undefined' && NM.c2_boso) || '', line: 'Another Rider steps in.' }; ev('world:mdep:boss:stagger'); } } catch (eS) {}
      return fgt0.call(this, grp, boss, ctx); };
  }

  /* ---------- actions ---------- */
  if (typeof c2ActC === 'function') {
    var act0 = c2ActC;
    c2ActC = function (k, a) {
      try {
        if (on() && a && inDep()) {
          if (a.indexOf('md_i_') === 0) { var it = (ITEMS[room()] || []).find(function (q) { return q.sid === a; }); if (it) { look(it); return true; } }
          if (a.indexOf('md_c_') === 0) { crewTalk(+a.slice(5)); return true; }
        }
      } catch (e) { ev('world:mdep:err:act:' + (e && e.message)); }
      return act0.apply(this, arguments); };
  }

  /* ---------- indoor ambience: no rain under the roof ---------- */
  var AMB = root.FFF_AMB_X = root.FFF_AMB_X || {};
  KEYS.forEach(function (k) { var R = A.L[k] || {}, Lt = (R.lights || []).slice(0, 3);
    AMB[k] = { top: R.cold ? 'rgba(150,200,255,.16)' : 'rgba(255,190,120,.12)', bot: 'rgba(20,18,30,.26)', rain: k === 'dyard' ? 10 : 0, motes: R.cold ? 10 : 6, steamN: 0,
      lamps: Lt.map(function (q) { return [q[0], q[1], q[3] || '255,214,150', Math.round(q[2] * 0.22), 0.22, 'lamp']; }) }; });
  M.AMB = AMB;

  /* ---------- frame / pop wraps (no new loops) ---------- */
  var lastK = null, lastSeal = null;
  if (typeof c2Frame === 'function') {
    var fr0 = c2Frame;
    c2Frame = function (dt) { fr0.apply(this, arguments);
      try { if (!on()) return; var k = room(); if (KEYS.indexOf(k) < 0) { if (lastK) { lastK = null; CREW = []; } return; }
        glintUp();
        if (k !== lastK || !CREW.length && (POST[k] || OFF[k]) && !(CREW.k === k)) { lastK = k; crewPop(); CREW.k = k; }
        var sl = sealed(); if (lastSeal === false && sl) { fire('onSealCalm', { room: k }); later(800, crewPop); MS().calm = 1; sv(); } lastSeal = sl;
        crewTick();
      } catch (e) { if (!M.ferr) { M.ferr = 1; ev('world:mdep:err:frame:' + (e && e.message)); } } };
  }
  if (typeof c2Pop === 'function') {
    var pop0 = c2Pop;
    c2Pop = function () { pop0.apply(this, arguments); try { if (on() && inDep()) { lastK = room(); crewPop(); CREW.k = lastK; } } catch (eP) {} };
  }
  /* the half-remembered deal: a flag + hook only (the next pass writes the scene) */
  M.memo = function () { var m = MS(); if (m.memo) return false; m.memo = 1; sv(); fire('onMasaMemory', {}); return true; };
  ev('world:mdep:ready');
  } catch (eM) { try { ev('world:mdep:err:init:' + (eM && eM.message)); console.warn('MDEP init', eM); } catch (e2) {} }
})(typeof window !== 'undefined' ? window : this);
