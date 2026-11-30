/* GGD-50: mugwort garden, chance picks, yard map, meal edge.
 * Injected after S2MENUS. No new always-running loops. */
(function (root) {
  'use strict';

  var G = {
    TAP_R: 22,
    NEAR: 12,
    REACH: 26,
    /* v6.5.66 (Erik t608): pots are forgiving. A tap anywhere on the pot (box) or within TAP_R2 of it picks it; Ryo may stand on its east,
     * west or south side and acts from within REACH2 of that stand (about one tile); a tap anywhere on the pot, its plant or a little around it counts. */
    TAP_R2: 46,
    REACH2: 34,
    NEAR2: 30,
        SKIP_GUARD: 400,
    /* 3x3 pot feet in the clinic nook (paint_garden.py pot_feet) */
    POTS: [
      { id: 'gp1', at: [194, 218] },
      { id: 'gp2', at: [298, 218] },
      { id: 'gp3', at: [402, 218] },
      { id: 'gp4', at: [194, 296] },
      { id: 'gp5', at: [298, 296] },
      { id: 'gp6', at: [402, 296] },
      { id: 'gp7', at: [194, 380] },
      { id: 'gp8', at: [298, 380] },
      { id: 'gp9', at: [402, 380] },
      /* v6564-healstyle (Erik t419): ginger pots in the cot's old floor, bottom rows. Mugwort stays up top. */
      { id: 'gg1', at: [194, 590], kind: 'ginger' },
      { id: 'gg2', at: [298, 590], kind: 'ginger' },
      { id: 'gg3', at: [402, 590], kind: 'ginger' },
      { id: 'gg4', at: [194, 676], kind: 'ginger' },
      { id: 'gg5', at: [298, 676], kind: 'ginger' },
      { id: 'gg6', at: [402, 676], kind: 'ginger' }
    ],
    GINGER_INTRO: [
      ['tsukikage', 'Top rows are mugwort. Bottom rows are ginger. Don\'t mix them.', { mood: 'neutral' }],
      ['tsukikage', 'Mugwort wants lean, dry soil and sun. Ginger wants rich, wet soil and shade. One watering can\'t serve both.', { mood: 'neutral' }],
      ['tsukikage', 'So mugwort seed goes up top, ginger seed down here. Ono sells the ginger seed now. I keep these damp while you\'re out.', { mood: 'neutral' }]
    ],
    /* aisle stand: east of the pot, feet on the boards */
    stand: function (p) { return [p.at[0] + 24, p.at[1] + 1]; },
    INTRO: [
      ['tsukikage', 'That corner gets good light. I\'ve set out pots, if you\'d like mugwort of your own.', { mood: 'neutral' }],
      ['tsukikage', 'Buy seeds, plant them, and I\'ll water and tend them while you\'re out.', { mood: 'neutral' }],
      ['tsukikage', 'Finish whatever job you\'re on, then come back. They\'ll be ready to pick.', { mood: 'neutral' }]
    ],
    BUY_LINE: 'Seeds are ¥1 a packet',
    GINGER_TIP: 'Ginger grows at the water\'s edge — the canal beds, the flower boat, and the pier.',
    MULT_P2: 0.06,
    MULT_P3: 0.01,
    RARE_P: 0.005
  };

  function ev(k) { try { if (typeof root.ev === 'function') root.ev(k); } catch (e) {} }
  function S0() { return typeof c2S === 'function' ? c2S() : (SAVE && SAVE.c2) || {}; }
  function cyc() { return typeof c2Cyc === 'function' ? c2Cyc() : S0(); }
  function met() { var S = S0(); return !!(S && S.e && S.e.sumire); }
  function introDone() { var S = S0(); return !!(S && S.e && S.e.gardenIntro); }

  /* ---------- save: pots + seed herb + migration ---------- */
  function potsS() {
    var S = cyc();
    if (!S.pots || typeof S.pots !== 'object') S.pots = {};
    G.POTS.forEach(function (p) {
      if (!S.pots[p.id]) S.pots[p.id] = { st: 'empty' };
    });
    return S.pots;
  }
  function potSt(id) { return potsS()[id] || { st: 'empty' }; }

  function herbSeed() {
    if (typeof herbS !== 'function') {
      SAVE.herbs = SAVE.herbs && typeof SAVE.herbs === 'object' ? SAVE.herbs : (SAVE.herbs = {});
      SAVE.herbs.seed = SAVE.herbs.seed | 0;
      return SAVE.herbs;
    }
    var h = herbS();
    h.seed = h.seed | 0; h.gseed = h.gseed | 0;
    return h;
  }

  /* enter() is what calls load(). Title boot runs first and SAVE is still fresh();
   * writing the autosave here would wipe a cleared run and lock New Game+ on the title. */
  function saveReady() {
    try { return !!(typeof built !== 'undefined' && built); } catch (e) { return false; }
  }
  function migrateGarden() {
    if (!saveReady()) return;
    var S = cyc();
    if (S.gardenMig) return;
    S.gardenMig = 1;
    /* leftover shop mugwort (mugLeft packets) stays the packet count; the shop now sells seeds */
    if (S.mugLeft == null) S.mugLeft = (typeof C2_MUG !== 'undefined' ? C2_MUG : 3);
    herbSeed();
    /* old saves that still have shop mugwort stock already have mugLeft; seeds are bought from it */
    try { save(); } catch (e) {}
    ev('world:garden:mig');
  }

  /* ---------- clinic geometry ---------- */
  function applyClinic() {
    var H = typeof C2HUB !== 'undefined' && C2HUB.clinic;
    if (!H) return;
    var blocks = (H.block || []).filter(function (b) {
      return !(b[0] === 130 && b[1] === 150 && b[2] === 470 && b[3] === 300) && !(b[0] === 140 && b[1] === 520 && b[2] === 430 && b[3] === 712); /* v6564-healstyle: the cot is gone */
    });
    /* sill + window wall, mini cabinet foot, per-pot footprints */
    blocks.push([132, 40, 464, 172]);
    blocks.push([476, 150, 572, 214]);
    G.POTS.forEach(function (p) {
      var x = p.at[0], y = p.at[1];
      blocks.push([x - 16, y - 20, x + 16, y + 4]);
    });
    H.block = blocks;
    H.spots = (H.spots || []).filter(function (s) { return s.id !== 'drawers' && s.id !== 'cot'; });
    H.spots.push({ id: 'garden', r: [132, 172, 464, 428], at: [336, 400], face: 3, lab: 'Garden' });
    var I = typeof INT !== 'undefined' && INT.c2_clinic;
    if (I) { I.base = I.block = H.block; I.spots = H.spots; }
  }

  /* ---------- pot props ---------- */
  function css() {
    if (G.css) return;
    G.css = 1;
    try {
      var st = document.createElement('style');
      st.textContent = [
        '.g50pot{position:absolute;display:block;pointer-events:none;background-repeat:no-repeat;background-size:100% 100%;z-index:3}',
        '.g50pot.spark .g50sp,.g50glint{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;background:radial-gradient(circle,#fff8d0 0%,#f4d060 40%,rgba(244,200,60,0) 70%);pointer-events:none}',
        '.g50pot.spark .g50sp{animation:g50sp 1.2s ease-in-out infinite}',
        '@keyframes g50sp{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}',
        '.g38sprig.g50pin{box-shadow:0 0 0 2px rgba(232,192,64,.95),0 0 10px 3px rgba(232,192,64,.55);border-radius:2px}',
        '.g50flash{filter:brightness(1.45) saturate(1.15)}',
        '.g50meal{position:absolute;top:8px;right:48px;width:22px;height:22px;z-index:8;pointer-events:none;background:#1a1220;color:#f4d060;border:2px solid #1a1220;box-shadow:0 0 0 1px #e8c040;font:700 11px/18px sans-serif;text-align:center}'
      ].join('');
      document.head.appendChild(st);
    } catch (e) {}
  }

  function potSvg(st, kind) {
    if (kind === 'ginger') return gingerPotSvg(st);
    /* tiny inline cel pot, matches the room painter */
    var plant = '', soil = '<ellipse cx="16" cy="9" rx="10" ry="5" fill="#3a2a1c" stroke="#1a1220" stroke-width="1.5"/>';
    if (st === 'planted') {
      soil = '<ellipse cx="16" cy="9" rx="10" ry="5" fill="#3a2a1c" stroke="#1a1220" stroke-width="1.5"/><ellipse cx="16" cy="7" rx="6" ry="3.5" fill="#5a4030"/><ellipse cx="16" cy="5.5" rx="2" ry="1.5" fill="#d6c48c" stroke="#1a1220" stroke-width="0.8"/>';
    } else if (st === 'bloomed') {
      plant = '<path d="M16 8 C16 2 10 0 8 4 C12 3 14 6 16 8 C16 2 22 0 24 4 C20 3 18 6 16 8 C11 6 9 11 12 13 C14 10 16 10 16 8 C21 6 23 11 20 13 C18 10 16 10 16 8" fill="#6a8a58" stroke="#1a1220" stroke-width="1.2"/><path d="M16 14 L16 8" stroke="#3a5a38" stroke-width="1.4"/>';
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 36" width="32" height="36">' +
      '<ellipse cx="16" cy="33" rx="11" ry="2.4" fill="rgba(90,62,40,.45)"/>' +
      '<path d="M6 14 L26 14 L22 32 L10 32 Z" fill="#c46a3a" stroke="#1a1220" stroke-width="1.6"/>' +
      '<path d="M8 16 L11 30" stroke="#e08a58" stroke-width="1.5"/>' +
      '<ellipse cx="16" cy="14" rx="12" ry="5" fill="#8a4a2c" stroke="#1a1220" stroke-width="1.6"/>' +
      soil + plant + '</svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }

  /* v6564-healstyle: ginger pot. Deeper, dark-glazed (wet soil keeps), lance leaves and a knob of root at the rim when it blooms. */
  function gingerPotSvg(st) {
    var soil = '<ellipse cx="16" cy="9" rx="10" ry="5" fill="#2a1e14" stroke="#1a1220" stroke-width="1.5"/><path d="M9 9.5 q3 1.6 6 .6 M18 10.4 q3 .8 5-.6" stroke="#4a3a2a" stroke-width="1" fill="none"/>', plant = '';
    if (st === 'planted') soil += '<path d="M15 8 q1-4 2.4-5" stroke="#7aa35a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M17.4 3 q2 .4 2.2 2" stroke="#7aa35a" stroke-width="1.2" fill="none"/>';
    else if (st === 'bloomed') plant = '<path d="M16 9 C14 2 11 -2 9 -6 C12 -3 15 2 16 9Z M16 9 C17 1 19 -3 22 -7 C21 -2 18 3 16 9Z M16 9 C15 3 15 -1 16 -8 C17.5 -1 17 3 16 9Z" fill="#6f9a4c" stroke="#1a1220" stroke-width="1.1" stroke-linejoin="round" transform="translate(0 6)"/><path d="M10 10 c1-2.6 4.6-3 6-1.2 c1.6-2 5-1.6 5.6 .8 c1.6 .2 2 2 .6 2.6 H10.6 c-1.4-.2-1.6-1.6-.6-2.2z" fill="#d9a65a" stroke="#1a1220" stroke-width="1.1"/>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -6 32 42" width="32" height="42">' +
      '<ellipse cx="16" cy="33" rx="11" ry="2.4" fill="rgba(40,40,50,.4)"/>' +
      '<path d="M6 14 L26 14 L23.5 32 L8.5 32 Z" fill="#3e5560" stroke="#1a1220" stroke-width="1.6"/>' +
      '<path d="M8.4 17 L10.4 30" stroke="#6f8c98" stroke-width="1.5"/><path d="M7 21 H25" stroke="#2c3e46" stroke-width="1.2"/>' +
      '<ellipse cx="16" cy="14" rx="12" ry="5" fill="#2c3e46" stroke="#1a1220" stroke-width="1.6"/>' + soil + plant + '</svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }

  function standsFor(o) {
    var out = [], D = [[24, 1], [-24, 1], [0, 26]];
    D.forEach(function (d) { var x = o.x + d[0], y = o.y + d[1]; if (typeof okAt !== 'function' || okAt(x, y)) out.push([x, y]); });
    if (!out.length) out.push([o.x + 24, o.y + 1]);
    return out;
  }
  function bestStand(o) {
    var r = W.ryo, best = null, bd = 1e9;
    standsFor(o).forEach(function (s) { var d = Math.hypot(r.x - s[0], r.y - s[1]); if (d < bd) { bd = d; best = s; } });
    return best;
  }
  function gardenPop() {
    hookJobCycle();
    css();
    migrateGarden();
    (W.g50p || []).forEach(function (o) { if (o.el) o.el.remove(); });
    W.g50p = [];
    if (typeof c2Room !== 'function' || c2Room() !== 'clinic') return;
    var box = document.getElementById('wisp') || (typeof layer !== 'undefined' ? layer : null) || document.getElementById('wimap'); /* v6564-healstyle: in the sprite layer so feet-y sorting works */
    if (!box) return;
    var spark = met() && !introDone();
    G.POTS.forEach(function (p, i) {
      var st = potSt(p.id).st || 'empty';
      var e = document.createElement('i');
      e.className = 'g50pot' + (spark && i === 0 ? ' spark' : '');
      e.dataset.gp = p.id;
      e.style.left = (p.at[0] - 16) + 'px';
      e.style.top = (p.at[1] - 32) + 'px';
      e.style.width = '32px';
      e.style.height = '36px';
      if (p.kind === 'ginger') { e.style.top = (p.at[1] - 38) + 'px'; e.style.height = '42px'; }
      e.style.zIndex = String(100 + p.at[1]); /* v6564-healstyle: same rule as place(): 100 + feet y */
      e.style.backgroundImage = potSvg(st, p.kind);
      if (spark && i === 0) {
        var sp = document.createElement('i');
        sp.className = 'g50sp';
        sp.style.left = '26px';
        sp.style.top = '4px';
        e.appendChild(sp);
      }
      box.appendChild(e);
      var stand = G.stand(p);
      var o = { el: e, p: p, x: p.at[0], y: p.at[1], sx: stand[0], sy: stand[1] };
      W.ints.push(o);
      W.g50p.push(o);
    });
    ev('world:garden:pots:' + W.g50p.length);
  }

  function bloomPots() {
    var P = potsS(), n = 0;
    G.POTS.forEach(function (p) {
      var q = P[p.id];
      if (q && q.st === 'planted') { q.st = 'bloomed'; n++; }
    });
    if (n) ev('world:garden:bloom:' + n);
    return n;
  }

  /* ---------- chance pick (once per pick, inside the existing handler) ---------- */
  function rollMult(rand) {
    var r = rand == null ? Math.random() : rand;
    if (r < G.MULT_P3) return 3;
    if (r < G.MULT_P3 + G.MULT_P2) return 2;
    return 1;
  }
  function rollRare(rand) {
    var r = rand == null ? Math.random() : rand;
    if (r >= G.RARE_P) return null;
    var t = Math.random();
    if (t < 0.5) return { k: 'yen', n: 5, t: '¥5 in the dirt.' };
    if (SAVE && SAVE.craft && SAVE.craft.potion && (SAVE.chapter | 0) >= 2) return { k: 'ginger', n: 1, t: 'A ginger root in the mud.' }; /* v6564-healstyle: after the Kampo lesson */
    if (t < 0.75) return { k: 'gauze', n: 1, t: 'A length of gauze in the mud.' };
    return { k: 'tape', n: 1, t: 'A length of tape in the mud.' };
  }

  function fxMult(n) {
    if (n <= 1) return;
    try {
      var el = W.ryo && W.ryo.el;
      if (el) {
        el.classList.add('g50flash');
        setTimeout(function () { try { el.classList.remove('g50flash'); } catch (e) {} }, 280);
      }
    } catch (eF) {}
    try { AU.play('ginger_pick', { gain: 1, rate: n === 3 ? 1.35 : 1.2 }); } catch (eA) {
      try { AU.play('ginger_pick', { gain: 1 }); } catch (e2) {}
    }
  }

  function fxRare(o, find) {
    try {
      if (typeof toast === 'function') toast(find.t);
    } catch (eT) {}
    try { AU.play('pl_heal', { gain: 0.45 }); } catch (eA) {}
    try {
      var host = (o && o.el) || (W.ryo && W.ryo.el);
      if (!host || !host.parentNode) return;
      var g = document.createElement('i');
      g.className = 'g50glint';
      g.style.left = '50%';
      g.style.top = '20%';
      host.appendChild(g);
      setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 420);
    } catch (eG) {}
  }

  function chanceGrant(kind, o, evId) {
    var n = rollMult();
    if (typeof herbAdd === 'function') herbAdd(kind, n);
    else { herbSeed(); SAVE.herbs[kind] = (SAVE.herbs[kind] | 0) + n; }
    fxMult(n);
    var find = rollRare();
    if (find) {
      if (find.k === 'yen') { SAVE.items = (SAVE.items | 0) + find.n; try { if (typeof bumpItems === 'function') bumpItems(); if (typeof hud === 'function') hud(); } catch (eY) {} }
      else if (typeof herbAdd === 'function') herbAdd(find.k, find.n);
      fxRare(o, find);
      ev('world:garden:rare:' + find.k + ':' + (evId || ''));
    }
    ev('world:garden:pick:' + (evId || kind) + ':' + n);
    return { n: n, rare: find };
  }

  /* ---------- plant / pot-pick animation (same act slot as gpick) ---------- */
  function ensureSheets() {
    if (G.sh) return;
    G.sh = 1;
    ['ryo', 'aoi'].forEach(function (w) {
      if (typeof IMG !== 'undefined') {
        if (!IMG[w + '_gplant'] && typeof wUrl === 'function') IMG[w + '_gplant'] = wUrl(w + '_gplant');
        if (!IMG[w + '_ppick'] && typeof wUrl === 'function') IMG[w + '_ppick'] = wUrl(w + '_ppick');
      }
      if (typeof SHC !== 'undefined') { SHC[w + '_gplant'] = 6; SHC[w + '_ppick'] = 6; }
      if (typeof SHR !== 'undefined') { SHR[w + '_gplant'] = 1; SHR[w + '_ppick'] = 1; }
    });
  }

  function gardenAct(s, sh, onLift, done) {
    ensureSheets();
    if (!s || !s.el || !IMG[sh] || !s.walker) {
      if (typeof actPlay === 'function') return actPlay('pick', s, function () { if (onLift) onLift(); if (done) done(); });
      if (onLift) onLift(); if (done) done(); return false;
    }
    if (typeof actStop === 'function') actStop(s, true);
    var a = s.act = { row: 0, fr: 0, n: 6, sh: sh, x: s.x, y: s.y, t: null, done: done, bi: s.el.style.backgroundImage, bs: s.el.style.backgroundSize, dir: s.dir, g50: 1 };
    s.dir = 0; ev('world:act:' + (typeof actWho === 'function' ? actWho(s) : 'ryo') + ':' + sh);
    s.el.classList.add('acting');
    (function step() {
      if (s.act !== a) return;
      if (Math.hypot(s.x - a.x, s.y - a.y) > 2 || a.fr >= a.n) { if (typeof actStop === 'function') actStop(s); return; }
      if (typeof actPaint === 'function') actPaint(s);
      if (a.fr >= 2 && onLift) onLift();
      var ms = (typeof ACT6_MS !== 'undefined' ? ACT6_MS : [300, 340, 380, 400, 400, 440]);
      a.t = setTimeout(function () { a.fr++; step(); }, Math.round(ms[a.fr] * (root.FFF_ACT_K != null ? root.FFF_ACT_K : 1)));
    })();
    return true;
  }

  function doPot(o, kind) {
    var r = W.ryo;
    if (!o || !o.el || o.busy || W.busy || W.dlg) return false;
    var bs = bestStand(o);
    if (Math.hypot(r.x - bs[0], r.y - bs[1]) > G.REACH2) return false;
    o.sx = bs[0]; o.sy = bs[1];
    var st = potSt(o.p.id);
    if (kind === 'plant' && st.st !== 'empty') return false;
    if (kind === 'pick' && st.st !== 'bloomed') return false;
    var pk = o.p.kind === 'ginger' ? 'gseed' : 'seed', other = pk === 'seed' ? 'gseed' : 'seed';
    if (kind === 'plant' && (typeof herbN === 'function' ? herbN(pk) : herbSeed()[pk] | 0) <= 0) {
      var hasOther = (typeof herbN === 'function' ? herbN(other) : herbSeed()[other] | 0) > 0;
      try { if (typeof toast === 'function') toast(hasOther ? (pk === 'gseed' ? 'Ginger pots. Mugwort seed goes in the top rows.' : 'Mugwort pots. Ginger seed goes in the bottom rows.') : (pk === 'gseed' ? 'Need ginger seeds. Ono Drugstore sells them.' : 'Need mugwort seeds.')); } catch (e) {}
      ev('world:garden:wrongseed:' + o.p.id + ':' + (hasOther ? 1 : 0));
      return false;
    }
    o.busy = 1; W.path = []; W.arrive = null;
    r.x = o.sx; r.y = o.sy; r.v = 0; r.moving = false; r.run = false; r.dir = 0;
    if (typeof place === 'function') place(r, 0);
    W.busy = true;
    var who = (typeof actWho === 'function' ? actWho(r) : (SAVE.act || 'ryo'));
    var sh = who + (kind === 'plant' ? '_gplant' : '_ppick');
    ev('world:garden:' + kind + ':start:' + o.p.id);
    var fin = 0, lifted = 0;
    function lift() {
      if (lifted) return; lifted = 1;
      if (kind === 'pick') { st.st = 'empty'; o.el.style.backgroundImage = potSvg('empty', o.p.kind); }
      if (kind === 'plant') { st.st = 'planted'; o.el.style.backgroundImage = potSvg('planted', o.p.kind); }
      ev('world:garden:' + kind + ':lift:' + o.p.id);
    }
    function done() {
      if (fin) return; fin = 1; lift();
      document.removeEventListener('pointerdown', skip, true);
      W.busy = false; o.busy = 0;
      if (kind === 'plant') {
        if (typeof herbAdd === 'function') herbAdd(pk, -1);
        else { var h = herbSeed(); h[pk] = Math.max(0, (h[pk] | 0) - 1); }
        try { save(); } catch (e) {}
        ev('world:garden:planted:' + o.p.id);
      } else {
        chanceGrant(o.p.kind === 'ginger' ? 'ginger' : 'leaf', o, o.p.id);
        try { AU.play('ginger_pick', { gain: 0.9 }); } catch (eA) {}
      }
    }
    function skip(e) {
      if (fin) return;
      G.skipT = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      if (r.act && r.act.g50) { clearTimeout(r.act.t); if (typeof actStop === 'function') actStop(r); }
      done();
    }
    setTimeout(function () { if (!fin) document.addEventListener('pointerdown', skip, true); }, 120);
    if (!gardenAct(r, sh, lift, done)) done();
    return true;
  }

  function potHit(x, y) {
    var best = null;
    (W.g50p || []).forEach(function (o) {
      if (!o.el || !o.el.isConnected || o.busy) return;
      var d = Math.hypot(x - o.x, y - o.y), dc = Math.hypot(x - o.x, y - (o.y - 14));
      var inBox = Math.abs(x - o.x) <= 36 && y >= o.y - 58 && y <= o.y + 22;
      if (!(d <= G.TAP_R || inBox || dc <= G.TAP_R2)) return;
      var sc = Math.min(d, dc);
      if (!best || sc < best.d) best = { o: o, d: sc };
    });
    if (!best) return null;
    /* never steal a tap that lands on a person or another spot (a door, the Exit): only the garden spot is ours */
    try {
      var sp = (typeof intSpotAt === 'function') ? intSpotAt(x, y) : null;
      if (sp && sp.id !== 'garden') return null;
      for (var k in (W.c2n || {})) { var n = W.c2n[k]; if (n && n.el && n.el.parentNode && Math.hypot(x - n.x, y - (n.y - 40)) < 40) return null; }
    } catch (eH) {}
    return best.o;
  }

  function potKind(o) {
    var st = potSt(o.p.id).st;
    if (st === 'bloomed') return 'pick';
    if (st === 'empty') return 'plant';
    return ''; /* planted: she is tending it; no interact */
  }

  function gingerIntro(then) { /* v6564-healstyle: once, after the Kampo lesson, the first time a pot is tapped */
    var S = S0();
    if (!met() || !(SAVE.craft && SAVE.craft.potion) || (S.e && S.e.gingerIntro) || typeof scene !== 'function') { if (then) then(); return; }
    scene(null, G.GINGER_INTRO, function () { S.e.gingerIntro = 1; try { save(); } catch (e) {} ev('world:garden:gingerintro'); if (then) then(); });
  }
  function maybeIntro(then) {
    if (!met() || introDone()) { gingerIntro(then); return; }
    var S = S0();
    if (typeof scene !== 'function') { S.e.gardenIntro = 1; if (then) then(); return; }
    scene(null, G.INTRO, function () {
      S.e.gardenIntro = 1;
      try { save(); } catch (e) {}
      ev('world:garden:intro');
      gardenPop(); /* drop the sparkle */
      if (then) then();
    });
  }

  function potGo(o, run) {
    var r = W.ryo, kind = potKind(o);
    ev('world:garden:tap:' + o.p.id);
    maybeIntro(function () {
      if (!kind) {
        if ((potSt(o.p.id).st || '') === 'planted') plantedHint();
        return;
      }
      var bs = bestStand(o); o.sx = bs[0]; o.sy = bs[1];
      if (Math.hypot(r.x - o.sx, r.y - o.sy) <= G.NEAR2) { doPot(o, kind); return; }
      /* v6563: the 'Garden' spot box covers every pot stand, so a plain walk
       * resolved to that spot (walk to its edge, or 'Nothing useful.' when
       * close) and never reached the pot. Walk to the stand itself. */
      var ok;
      G.noSpot = 1;
      try { ok = (G.walk0 || walkTo)(o.sx, o.sy, true, run); } finally { G.noSpot = 0; }
      if (!ok) return;
      W.arrive = { id: 'g50:' + o.p.id, tagFn: function () { doPot(o, kind); } };
      if (!W.path || !W.path.length) doPot(o, kind);
    });
    return true;
  }

  /* ---------- Tsukikage lines (first scene untouched) ---------- */
  function wrapMugShop() {
    if (G.mug) return; G.mug = 1;
    if (typeof c2MugShop === 'function') {
      var mug0 = c2MugShop, buy0 = c2MugBuy, menu0 = c2SumireMenu;
      c2MugBuy = function (n) {
        var S = cyc();
        n = Math.min(n | 0, S.mugLeft | 0, SAVE.items | 0);
        if (n <= 0) return;
        S.mugLeft -= n; SAVE.items -= n;
        if (typeof herbAdd === 'function') herbAdd('seed', n * (typeof C2_HERB_PER !== 'undefined' ? C2_HERB_PER : 3));
        else { var h = herbSeed(); h.seed = (h.seed | 0) + n * 3; }
        try { if (typeof hud === 'function') hud(); if (typeof bumpItems === 'function') bumpItems(); AU.play('place'); } catch (e) {}
        ev('world:c2:mug:buy:' + n + ':' + S.mugLeft);
        setTimeout(c2MugShop, 0);
      };
      c2MugShop = function () {
        maybeIntro(function () {
          var S = cyc(), m = S.mugLeft | 0, y = SAVE.items | 0, all = Math.min(m, y);
          var tip = introDone() && ((S.gTip = (S.gTip | 0) + 1) % 3 === 0);
          var line = G.BUY_LINE + (tip ? '. ' + G.GINGER_TIP : '');
          var per = typeof C2_HERB_PER !== 'undefined' ? C2_HERB_PER : 3;
          var ic = (typeof herbSvg === 'function') ? herbSvg('seed') : '';
          dialog(ptFace('tsukikage', 'Seeds', IMG.tsukikage_fig) +
            '<div class="tw"><p class="kmug">' + ic + '<span>' + line + ' · ' + per + ' seeds each. <b>' + m + '/' + (typeof C2_MUG !== 'undefined' ? C2_MUG : 3) + '</b> left until the next restock (after a finished quest or side quest).</span></p></div>',
            [['Back', function () { setTimeout(c2SumireMenu, 0); }],
             ['Buy 1 · ¥1', function () { c2MugBuy(1); }, '', !m || y < 1],
             ['Buy ' + (all || m) + ' · ¥' + (all || m), function () { c2MugBuy(all); }, 'hot', all < 2]]);
          try { $('#wdlg').classList.add('scene'); if (typeof ptLift === 'function') ptLift(); } catch (e) {}
          ev('world:c2:mug:open:' + m);
        });
      };
      c2SumireMenu = function () {
        if (!met()) return menu0.apply(this, arguments);
        /* v6565-herbalist (Erik t493): until the Kampo recipe is learned, every
         * visit goes back to her lesson (offer / what's still needed / hand-in),
         * not straight to the seed menu. The seed shop stays a button there. */
        if ((typeof chN !== 'function' || chN() === 2) && !(SAVE.craft && SAVE.craft.potion) && typeof v630PotOffer === 'function') { ev('world:pot:route'); return v630PotOffer(); }
        var S = cyc(), full = SAVE.hp >= (typeof MAXHP !== 'undefined' ? MAXHP : 55), tea = typeof C2_TEA !== 'undefined' ? C2_TEA : 26;
        var poor = (SAVE.items | 0) < tea, m = S.mugLeft | 0;
        /* GGD-51: Full Heal Tea is gone on every route. Seeds and herbs stay. */
        var b = [[full ? 'Full Heal Tea · ¥' + tea + ' (HP full)' : 'Full Heal Tea · ¥' + tea + (poor ? ' (need ¥' + tea + ')' : ''), function () { c2Heal(tea); }, 'hot', full || poor],
          ['Seeds · ' + m + '/' + (typeof C2_MUG !== 'undefined' ? C2_MUG : 3) + ' packets', function () { setTimeout(c2MugShop, 0); }],
          ['Later', null]]; if (window.FFF_TEA_OFF && window.FFF_TEA_OFF()) b.shift();
        var say = (typeof C2_TEA_SAY !== 'undefined' ? C2_TEA_SAY[(S.tsi = ((S.tsi | 0) + 1)) % C2_TEA_SAY.length] : 'Sit. Drink.');
        dialog(ptFace('tsukikage', 'Dr. Tsukikage', IMG.tsukikage_fig) +
          '<div class="tw"><p class="q">“' + say + '”</p><p class="vst"><span>HP <b>' + SAVE.hp + '/' + (typeof MAXHP !== 'undefined' ? MAXHP : 55) + '</b></span><span>¥' + (SAVE.items | 0) + '</span></p></div>', b);
        try { $('#wdlg').classList.add('scene'); if (typeof ptLift === 'function') ptLift(); } catch (e) {}
        ev('world:c2:sumire:menu:' + (full ? 'full' : 'hurt') + ':' + m);
      };
    }
  }

  /* ---------- yard map ---------- */
  function yardActive() {
    var S = cyc();
    return !!(S.yardMap && S.yardMap.cyc === (S.cyc | 0));
  }
  function yardMark() {
    var on = yardActive() && typeof c2Room === 'function' && c2Room() === 'town';
    (W.g5h || []).forEach(function (o) {
      if (o && o.el) o.el.classList.toggle('g50pin', !!on);
    });
  }
  function buyYardMap() {
    var S = cyc();
    S.yardMap = { cyc: S.cyc | 0 };
    try { save(); } catch (e) {}
    ev('world:garden:yardmap:' + S.cyc);
    yardMark();
    try { if (typeof toast === 'function') toast('Yard map: live ginger, this cycle.'); } catch (eT) {}
  }

  /* ---------- meal edge ---------- */
  var SIP_ITEMS = { hojicha: 1, blend: 1, iced: 1, lait: 1, wiener: 1, coffee: 1, cancoffee: 1, ramune: 1, soda: 1, fizz: 1, cola: 1, orange: 1, energy: 1, milk: 1, cmilk: 1, fmilk: 1, coffeemilk: 1, fruitmilk: 1 };
  function mealKind(item) {
    if (!item || item === 'candy') return '';
    if (SIP_ITEMS[item]) return 'sip';
    /* bite / plate meals */
    if (/onigiri|sweetroll|yakisoba|melon|pudding|ramen|curry|don|plate|bentou|bento|wagashi|roll|pan|bread/i.test(item)) return 'plate';
    return 'plate';
  }
  function mealEligible(o) {
    if (!o || o.mealEdge === false || o.from === 'bag' || o.from === 'vend' || o.item === 'candy') return false;
    if (o.mealEdge === true || o.from === 'counter' || o.from === 'restaurant') return true;
    /* default: eat-in if the opener did not mark bag/vend */
    return !!o.item && o.item !== 'candy';
  }
  function grantMeal(o) {
    if (!mealEligible(o)) return;
    var k = mealKind(o.item);
    if (!k) return;
    SAVE.mealEdge = { k: k, item: o.item };
    try { save(); } catch (e) {}
    ev('world:garden:meal:' + k + ':' + o.item);
    try {
      if (typeof toast === 'function') toast(k === 'sip' ? 'First sip' : 'Clean plate');
    } catch (eT) {}
    paintMealIcon();
  }
  function paintMealIcon() {
    var m = SAVE && SAVE.mealEdge;
    var el = document.getElementById('g50meal');
    if (!m) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    if (!el) {
      el = document.createElement('i');
      el.id = 'g50meal';
      el.className = 'g50meal';
      var host = document.getElementById('world') || document.body;
      host.appendChild(el);
    }
    el.textContent = m.k === 'sip' ? 'SP' : 'S+';
    el.title = m.k === 'sip' ? 'First sip' : 'Clean plate';
  }
  function consumeSip() {
    var m = SAVE && SAVE.mealEdge;
    if (!m || m.k !== 'sip') return 0;
    SAVE.mealEdge = null;
    paintMealIcon();
    ev('world:garden:meal:sip:used');
    return 5;
  }
  function consumePlate() {
    var m = SAVE && SAVE.mealEdge;
    if (!m || m.k !== 'plate') return 0;
    SAVE.mealEdge = null;
    paintMealIcon();
    ev('world:garden:meal:plate:used');
    return 2;
  }

  function wrapEatg() {
    if (G.eatg) return;
    function hook() {
      if (!root.EATG || !root.EATG.open || G.eatg) return false;
      G.eatg = 1;
      var open0 = root.EATG.open;
      root.EATG.open = function (o) {
        if (o && !o._g50) {
          o._g50 = 1;
          if (G.denyMeal || o.item === 'candy' || o.from === 'bag' || o.from === 'vend') o.mealEdge = false;
          var prev = o.onEnd;
          o.onEnd = function (res, cause) {
            try { if (res === 'win') grantMeal(o); } catch (e) {}
            if (prev) prev(res, cause);
          };
        }
        return open0.apply(this, arguments);
      };
      return true;
    }
    if (!hook()) setTimeout(hook, 0);
    if (typeof drinkSoda === 'function' && !G.sodaWrap) {
      G.sodaWrap = 1;
      var soda0 = drinkSoda;
      drinkSoda = function () {
        G.denyMeal = 1;
        try { return soda0.apply(this, arguments); }
        finally { /* open() is sync; onEnd reads o.mealEdge already stamped */ }
      };
    }
  }

  function wrapGrade() {
    if (G.grade) return;
    var Eobj = root.ENGINE || root.E;
    var grade0 = (Eobj && Eobj.grade) || (typeof grade === 'function' ? grade : null);
    if (!grade0) return;
    G.grade = 1;
    var ranks = (Eobj && Eobj.GRADE && Eobj.GRADE.ranks) || (typeof GRADE !== 'undefined' && GRADE.ranks);
    var wrapped = function (gs, hpEnd) {
      var gr = grade0(gs, hpEnd);
      var bonus = 0;
      try { bonus = consumePlate(); } catch (e) { bonus = 0; }
      if (bonus && gr) {
        /* +2 after the 70% HP S-gate. Never lower cutoffs. A failed gate cannot become S. */
        var wasS = gr.k === 'S';
        var hpOk = hpEnd >= 0.7 * Math.max(1, (gs && gs.hp0) || 1);
        gr.score = (gr.score | 0) + bonus;
        if (ranks) {
          var r = ranks[0];
          ranks.forEach(function (q) { if (gr.score >= q.min) r = q; });
          if (r.k === 'S' && !hpOk) { /* keep the gated rank */ }
          else { gr.k = r.k; if (r.w != null) gr.w = r.w; if (r.m != null) gr.m = r.m; }
        }
        ev('world:garden:meal:plate:sc:' + gr.score + ':' + gr.k);
      }
      return gr;
    };
    if (Eobj) Eobj.grade = wrapped;
    try { if (typeof grade === 'function') grade = wrapped; } catch (eG) {}
  }

  function wrapFightStart() {
    if (G.fight) return;
    /* +5 SP at story fight start, then consume. Hook common entry points. */
    function apply() {
      var add = consumeSip();
      if (!add) return;
      try {
        var mx = typeof SPMAX !== 'undefined' ? SPMAX : 40;
        var side = (typeof ST !== 'undefined' && ST && ST.b && ST.b.s && ST.b.s[0]) ? ST.b.s[0] : null;
        if (side && side.sp != null) side.sp = Math.min(side.spmax || mx, (side.sp | 0) + add);
        if (SAVE) SAVE.sp = Math.min(mx, (SAVE.sp | 0) + add);
        if (typeof hud === 'function') hud();
        ev('world:garden:meal:sip:sp:' + add);
      } catch (e) {}
    }
    G.fight = 1;
    G.applySip = apply;
    if (typeof root.ev === 'function') {
      /* listen by wrapping ev */
      var ev0 = root.ev;
      root.ev = function (k) {
        var r = ev0.apply(this, arguments);
        if (k && String(k).indexOf('match:start:') === 0) {
          setTimeout(function () {
            try {
              if (typeof ST !== 'undefined' && ST && ST.story && !ST.story.tut && !(ST.story.ctx && ST.story.ctx.c2lesson)) apply();
            } catch (eA) {}
          }, 0);
        }
        return r;
      };
    }
  }

  /* ---------- help / herb copy ---------- */
  function patchCopy() {
    try {
      if (typeof HERB !== 'undefined') {
        HERB.gseed = HERB.gseed || { n: 'Ginger Seeds', d: 'Plant one per ginger pot (bottom rows) at the clinic. They sprout after the next quest.', w: 'Ono Drugstore sells them after Dr. Tsukikage teaches Kampo.' }; /* v6564-healstyle */
        HERB.seed = HERB.seed || { n: 'Mugwort Seeds', d: 'Plant one seed per pot at the clinic. The doctor waters them. They bloom after the next quest.', w: 'Dr. Tsukikage sells packets of 3 for ¥1, up to 3 packets per quest cycle.' };
        if (HERB.leaf) {
          HERB.leaf.d = 'Leaf + Ginger = Kampo Potion (+35% HP). Grown in the clinic garden, or found as a first gift.';
          HERB.leaf.w = 'Buy seeds from Dr. Tsukikage, plant them in her pots, and pick a leaf after the next main or side quest.';
        }
        if (HERB.ginger) {
          HERB.ginger.w = 'Ginger grows wild at the water\'s edge: canal flower beds, the flower boat at the east pier, and other waterfront sprigs. Some ginger comes back every two streets you take. Endō\'s Yard map marks the live spots.';
        }
      }
      if (typeof C2_HERB_NOTE !== 'undefined') {
        /* assigned as a var; reassign on the root if needed */
      }
      try { C2_HERB_NOTE = 'Buy mugwort seeds at the clinic (¥1 a packet of 3), plant them, and pick leaves after the next quest. Ginger grows at the waterfront, and from Ono Drugstore\u2019s seeds in the bottom rows. Brew Kampo at the big bowl: 1 Mugwort + 1 Ginger.'; } catch (eN) {}
      if (typeof herbSvg === 'function' && !G.svg) {
        G.svg = 1;
        var svg0 = herbSvg;
        herbSvg = function (k) {
          if (k === 'seed') return '<svg class="hbsvg" viewBox="0 0 40 40" aria-hidden="true"><rect x="8" y="6" width="24" height="28" rx="3" fill="#c45a3a" stroke="#1a1220" stroke-width="2"/><rect x="11" y="10" width="18" height="10" fill="#f4e6c8" stroke="#1a1220" stroke-width="1.4"/><circle cx="16" cy="26" r="2.2" fill="#5a4030"/><circle cx="20" cy="28" r="2.2" fill="#5a4030"/><circle cx="24" cy="26" r="2.2" fill="#5a4030"/></svg>';
          return svg0(k);
        };
      }
      if (typeof herbS === 'function' && !G.herbS) {
        G.herbS = 1;
        var hs0 = herbS;
        herbS = function () { var h = hs0(); h.seed = h.seed | 0; return h; };
      }
    } catch (e) {}
  }

  /* ---------- wrap world hooks ---------- */
  G.TEND_HINT = 'Dr. Tsukikage is tending them. They\'ll be ready after you finish a job.';
  G.WILD_HINT = 'Some ginger comes back every two streets you take.';
  G.WILD_HINT_JOB = G.WILD_HINT;
  G.WILD_HINT_SEAL = G.WILD_HINT;
  G.HB_IDS = ['hb_p1', 'hb_p2', 'hb_p3', 'hb_p4', 'hb_p5', 'hb_p6', 'hb_p7', 'hb_p8', 'hb_p9'];
  function wildHintLine() { return G.WILD_HINT; }
  /* sun1 (GGD-167): Ch1/Ch2 block #wtoast unless it is on the keep list, so these two hints
   * never showed. Ryo says them in the comment bubble instead (same pattern as "It's empty."). */
  G.TEND_SAY = 'Doc\u2019s tending these. They\u2019ll be ready after we finish a job.';
  G.WILD_SAY = 'Some ginger comes back every two streets we take.';
  function say(line, fallback) {
    try {
      if (typeof comment === 'function') { comment([['ryo', line, { mood: 'neutral' }]]); return; }
      if (typeof toast === 'function') toast(fallback);
    } catch (e) {}
  }
  function plantedHint() {
    say(G.TEND_SAY, G.TEND_HINT);
    ev('world:garden:tendhint');
  }
  function wildHint() {
    var S = S0();
    if (S && S.e && S.e.wildHint) return;
    if (S && S.e) S.e.wildHint = 1;
    try { if (typeof save === 'function') save(); } catch (eS) {}
    say(G.WILD_SAY, wildHintLine());
    ev('world:garden:wildhint');
  }
  /* v6568-herbgrow (Erik t788/t789): wild ginger, not pot bloom. Count each street
   * takeover from the existing turf-sting / seal events (one credit per block, and
   * Gōda's seal + the nw+kissa sting share a credit). After every two, refill one
   * alternating half of the 9 sprigs (5 then 4). Opening the chapter already has
   * all 9 up; finishing the Kampo lesson does not grant a new batch. */
  function halfIds(h) { return (G.HB_IDS || []).slice(h ? 5 : 0, h ? 9 : 5); }
  function streetId(k) {
    k = String(k || '');
    if (k === 'world:nq:sting:done') return '';
    var m = k.match(/^world:nq:sting:(.+)$/);
    if (m) {
      var keys = m[1];
      if (keys === 'nw+kissa' || keys === 'kissa+nw' || keys === 'nw' || keys === 'kissa') return 'seal_sento';
      return 'sting:' + keys;
    }
    m = k.match(/^world:c2:seal:([a-z]+)/);
    return m ? 'seal_' + m[1] : '';
  }
  function refillHalf(h) {
    var S = cyc(), n = 0;
    S.hb = S.hb && typeof S.hb === 'object' ? S.hb : {};
    halfIds(h).forEach(function (id) {
      if (S.hb[id]) { delete S.hb[id]; n++; }
    });
    return n;
  }
  function noteStreet(why) {
    var id = why && String(why).indexOf('world:') === 0 ? streetId(why) : String(why || '');
    if (!id) return 0;
    var S = cyc();
    S.hbTook = S.hbTook && typeof S.hbTook === 'object' ? S.hbTook : {};
    if (S.hbTook[id]) return 0;
    S.hbTook[id] = 1;
    S.hbTake = (S.hbTake | 0) + 1;
    var n = 0;
    if (S.hbTake % 2 === 0) {
      n = refillHalf(S.hbHalf | 0);
      S.hbHalf = (S.hbHalf | 0) ^ 1;
    }
    try { if (typeof save === 'function') save(); } catch (eS) {}
    try { if (typeof c2Room === 'function' && c2Room() === 'town' && typeof g5HerbsPop === 'function') g5HerbsPop(); } catch (eP) {}
    ev('world:garden:street:' + id + ':' + (S.hbTake | 0) + ':' + n);
    return n;
  }
  function hookJobCycle() {
    if (G.evWrap) return true;
    var UI = root.FFF_UI;
    if (!UI || typeof UI.ev !== 'function') return false;
    var ev0 = UI.ev;
    UI.ev = function (k) {
      var r = ev0.apply(this, arguments);
      try {
        if (/^world:(c2|13t|13u|nq|s2|s2p[2-6]):quest:done/.test(String(k || '')) && typeof c2RefreshCycle === 'function') {
          c2RefreshCycle(k);
        }
        if (streetId(k)) noteStreet(k);
        if (String(k || '').indexOf('world:c2:herb:pick:') === 0 && (W.g5h || []).length === 0) wildHint();
      } catch (eE) {}
      return r;
    };
    G.evWrap = 1;
    return true;
  }

  function wrapWorld() {
    if (G.world) return; G.world = 1;
    if (typeof c2PopD === 'function') {
      var pop0 = c2PopD;
      c2PopD = function (k) { var r = pop0.apply(this, arguments); gardenPop(); /* v6564-healstyle: clears the pots out of the sprite layer when leaving */ if (k === 'town') yardMark(); return r; };
    }
    if (typeof c2RefreshCycle === 'function') {
      var ref0 = c2RefreshCycle;
      c2RefreshCycle = function (why) {
        var r = ref0.apply(this, arguments);
        try {
          if (!(why && String(why).indexOf('wake') === 0)) {
            bloomPots();
            try { if (typeof save === 'function') save(); } catch (eS) {}
            var S = cyc();
            if (S.yardMap && S.yardMap.cyc !== (S.cyc | 0)) { /* expired on the new cycle */ }
            gardenPop();
            yardMark();
          }
        } catch (e) {}
        return r;
      };
    }
    /* v6568-herbgrow (Erik t780): the world's ev() lives in the world IIFE and
     * forwards to FFF_UI.ev; window.ev is not that function. Hook the bus itself
     * so c2lDone and the Nails/S2 qClose events actually refresh the cycle. */
    hookJobCycle();
    if (typeof g5HerbTick === 'function' && !G.herbTickWrap) {
      G.herbTickWrap = 1;
      var tick0 = g5HerbTick;
      g5HerbTick = function () {
        var before = (W.g5h || []).length;
        var r = tick0.apply(this, arguments);
        try {
          if (before && (W.g5h || []).length === 0) wildHint();
        } catch (eH) {}
        return r;
      };
    }
    if (typeof c2Tags === 'function' && !G.tagsWrap) {
      G.tagsWrap = 1;
      var tags0 = c2Tags;
      c2Tags = function () {
        var out = tags0.apply(this, arguments);
        (out || []).forEach(function (t) {
          /* the Garden spot's .wtag.obj drew a rounded box over the nook; keep the
           * spot for taps (intSpotAt) but do not paint a highlight. */
          if (t && t.key && /:garden$/.test(t.key)) { t.obj = null; t.lab = ''; t.silent = 1; }
        });
        return out;
      };
    }
    if (typeof intSpotAt === 'function' && !G.spotWrap) {
      G.spotWrap = 1;
      var spot0 = intSpotAt;
      intSpotAt = function () {
        var s = spot0.apply(this, arguments);
        return (G.noSpot && s && s.id === 'garden') ? null : s;
      };
    }
    if (typeof walkTo === 'function') {
      G.walk0 = walkTo;
      walkTo = function (x, y, fromTap, run) {
        if (fromTap && G.skipT && (typeof performance !== 'undefined' ? performance.now() : Date.now()) - G.skipT < G.SKIP_GUARD) return false;
        if (fromTap && !W.busy && !W.dlg && typeof c2Room === 'function' && c2Room() === 'clinic') {
          var o = potHit(x, y); if (o) return potGo(o, run);
        }
        return G.walk0.apply(this, arguments);
      };
    }
    /* chance rolls inside the existing ginger pick handler */
    if (typeof g38gPick === 'function' && !G.pickWrap) {
      G.pickWrap = 1;
      var add0 = herbAdd;
      herbAdd = function (k, n) {
        if (G.inPick && n === 1 && (k === 'ginger' || k === 'leaf')) {
          G.inPick = 0;
          return chanceGrant(k, G.pickObj, G.pickObj && G.pickObj.h && G.pickObj.h.id);
        }
        return add0.apply(this, arguments);
      };
      var pick0 = g38gPick;
      g38gPick = function (o) {
        G.inPick = 1; G.pickObj = o;
        return pick0.apply(this, arguments);
      };
    }
    if (typeof c2Pop === 'function') {
      var cpop0 = c2Pop;
      c2Pop = function () {
        var r = cpop0.apply(this, arguments);
        try {
          if (typeof c2Room === 'function' && c2Room() === 'clinic') gardenPop();
          if (typeof c2Room === 'function' && c2Room() === 'town') yardMark();
        } catch (eP) {}
        return r;
      };
    }
    if (typeof c2Go === 'function') {
      var go0 = c2Go;
      c2Go = function (k, at) {
        var r = go0.apply(this, arguments);
        if (k === 'clinic') setTimeout(gardenPop, 0);
        return r;
      };
    }
    if (typeof enter === 'function' && !G.enterWrap) {
      G.enterWrap = 1;
      var enter0 = enter;
      enter = function () {
        var r = enter0.apply(this, arguments);
        try { migrateGarden(); } catch (eE) {}
        return r;
      };
    }
  }

  /* boot */
  function boot() {
    css();
    applyClinic();
    migrateGarden();
    patchCopy();
    wrapMugShop();
    wrapWorld();
    hookJobCycle();
    wrapEatg();
    wrapGrade();
    wrapFightStart();
    paintMealIcon();
    ev('world:garden:boot');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  root.FFF_S2GARDEN = {
    G: G,
    doPot: doPot, /* v6564-healstyle: tests */
    hit: potHit, /* v6567-outline: tests; same generous pot hit as live v6.5.66 (t608) */
    potsS: potsS,
    potSt: potSt,
    pop: gardenPop,
    bloom: bloomPots,
    rollMult: rollMult,
    rollRare: rollRare,
    chanceGrant: chanceGrant,
    migrate: migrateGarden,
    intro: maybeIntro,
    introDone: introDone,
    plantedHint: plantedHint,
    wildHint: wildHint,
    wildHintLine: wildHintLine,
    halfIds: halfIds,
    streetId: streetId,
    refillHalf: refillHalf,
    noteStreet: noteStreet,
    yardActive: yardActive,
    yardMark: yardMark,
    buyYardMap: buyYardMap,
    mealKind: mealKind,
    grantMeal: grantMeal,
    consumeSip: consumeSip,
    consumePlate: consumePlate,
    mealEligible: mealEligible,
    applyClinic: applyClinic,
    doPot: doPot
  };
})(typeof window !== 'undefined' ? window : this);
