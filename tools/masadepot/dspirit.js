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
  function srcFight() { try { if (srcId(ST.foe)) return true; var st = ST.story, c = st && st.ctx; if (c && (c.c2ban || c.enfDoom || c.hbF)) return true;
      return !!(st && st.foes && st.foes.length && st.foes.every(srcId)); } catch (e) { return false; } }
  var sw0 = typeof spiritWisp === 'function' ? spiritWisp : null, onMap = 0;
  if (sw0) spiritWisp = function (r, big, tag) { if (!onMap && srcFight()) { try { ev('wisp:skip:src'); } catch (e) {} return null; } return sw0.apply(this, arguments); };
  if (typeof sealSmoke === 'function') { var ss0 = sealSmoke; sealSmoke = function (side) { if (srcFight()) { try { ev('c2:seal:smoke:skip:src'); } catch (e) {} return; } return ss0.apply(this, arguments); }; }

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
        onMap = 1; var cv = sw0 ? sw0(R, true, 'map:' + key) : null; onMap = 0;
        if (cv) { document.body.appendChild(cv); cv.style.zIndex = 60; }
        ev('world:dsp:wisp:' + key + ':' + (el ? 1 : 0)); } catch (e) { onMap = 0; ev('world:dsp:err:wisp:' + (e && e.message)); } }, 60); }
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
    ['gc', 'seal_game', null, 'c2_suit', 1000, 560, 'I don\u2019t even remember signing up for this. Jin\u2019s guys handed me a tie, and I just\u2026 wore it.'],
    ['gcback', 'seal_game', null, 'c2_suit', 820, 640, 'Prize safe\u2019s open. Nobody wants the stuff. Funny, I guarded it a year.']];
  Object.keys(C2LM || {}).forEach(function (k) { var L = C2LM[k]; if (k === 'roof' || !L || !L.guards) return;
    var lines = { arcade: ['I don\u2019t even remember signing up for this. I just wanted a cheap jacket.', 'Toll\u2019s off. People just walk through now. Weird how normal it looks.'],
      game: ['Feels like I slept a year standing up.', 'I don\u2019t even remember signing up for this. I came in for one game.'],
      sento: ['The old folks are back in the water. I carried the buckets. Felt right.', 'I don\u2019t even remember signing up for this. Since when do I wear a suit?'],
      depot: ['We\u2019re just loading trucks now. That\u2019s all it ever was.', 'Woke up holding a crowbar. Put it down.'] }[k] || [];
    L.guards.forEach(function (g, i) { CALM.push([k, 'seal_' + k, ['lm_' + k + '_' + i], g[0], g[1], g[2], lines[i] || 'Long night.']); }); });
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
      try { var k = room(), sg = sealSig(); if (k !== lastK) { lastK = k; lastSeal = sg; setTimeout(pop, 120); return; }
        if (sg !== lastSeal) { lastSeal = sg; setTimeout(function () { if (!busy()) pop(); else D.pend = 1; }, 1200); }
        if (D.pend && !busy()) { D.pend = 0; pop(); } } catch (e) { if (!D.ferr) { D.ferr = 1; ev('world:dsp:err:frame:' + (e && e.message)); } } };
  }
  ev('world:dsp:ready');
  } catch (eM) { try { ev('world:dsp:err:init:' + (eM && eM.message)); console.warn('DSP init', eM); } catch (e2) {} }
})(typeof window !== 'undefined' ? window : this);
