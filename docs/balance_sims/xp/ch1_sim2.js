/* Ch1 XP measurement: drives the LIVE build's own xpWin / bondGain / bondPick / dgLvNow / c1eGroupLv in route order.
   Battles are not played: grade is an assumption (opts.grade), and outdoor volume (opts.out groups per trip) is a parameter. */
(function (opts) {
  var seed = opts.seed || 1; function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
  var P = 'fierce', BEST = 'fierce', MID = 'balanced';
  SAVE.chapter = 1; SAVE.bond = { px: 0, picks: {} }; SAVE.mb = {}; SAVE.gouki = 0; SAVE.ch1 = 0; SAVE.ngp = 0; SAVE.sq = {}; SAVE.dgRf = {};
  SAVE.xpMode = opts.grinder ? 'grinder' : 'normal'; SAVE.chars = {};
  var src = { pick: 0, boss: 0, sq: 0, fight: 0, scene: 0, quest: 0 }, wins = 0, log = [];
  function B() { return STORY.bond(SAVE); }
  function gain(n, why, cat) { var g = STORY.bondGain(SAVE, n, why); if (g) src[cat] += g.n; }
  function pick(id, first) { var r = STORY.bondPick(SAVE, id, first ? P : (opts.half ? MID : BEST), (typeof BOND_MID !== 'undefined' && BOND_MID[id]) || undefined); if (r) src.pick += r.n; }
  function win(st, res, cat) { var w = xpWin(st, res || {}); wins++; if (w.n) gain(w.n, w.kind, cat); }
  function grade() { return { k: opts.grade || 'A' }; }
  function foes(n) { var a = []; for (var i = 0; i < n; i++) a.push('x'); return a; }
  function roll(b, calm) { return Math.max(1, b + (!calm && rnd() < LV.vary ? 1 : 0)); }
  function base(dg, nFoes) { var left = Math.round(nFoes * (opts.frac == null ? 1 : opts.frac)); while (left > 0) { var k = Math.min(left > 3 ? 2 : left, 3), o = dgLvNow(dg), L = []; for (var i = 0; i < k; i++) L.push(roll(o.b, o.calm)); win({ foes: foes(k), grade: grade(), ctx: { dg: dg, flv: L[0], flvs: L } }, {}, 'fight'); left -= k; } }
  function outdoor(zone, n) { var G = C1E.GROUPS.filter(function (g) { return g.zone === zone; }); for (var i = 0; i < n; i++) { var g = G[i % G.length], lv = c1eGroupLv(g); win({ foes: foes(g.n), grade: grade(), ctx: { flv: lv } }, {}, 'fight'); } }
  function snap(tag) { log.push({ at: tag, px: B().px, lv: +(STORY.bondLv(SAVE) + (function () { var b = STORY.bondBar(SAVE); return b.frac; })()).toFixed(2), wins: wins }); }
  function cnt(G) { var n = 0; Object.keys(G).forEach(function (k) { n += ((G[k].foes) || []).length; }); return n; }
  var MEN = { lib: cnt(LIBG), art: cnt(ARTG), cafe: cnt(CAFG), field: cnt(FLDG), gym: cnt(GYMG) };
  var SQ = { lib: 'sq_kenta', art: 'sq_aya', cafe: 'sq_riku', field: 'sq_yuto' };
  pick('first', true); snap('courtyard');
  ['lib', 'art', 'cafe', 'field'].forEach(function (dg) { var mb = DG_MB[dg];
    outdoor(mb, opts.out | 0); base(dg, MEN[dg]);
    win({ mini: mb, foes: ['x'], grade: grade(), ctx: {} }, { firstMini: true }, 'boss'); SAVE.mb[mb] = 1;
    pick('mini_' + mb); gain(STORY.BOND.XP.QUEST, 'quest', 'quest');
    if (opts.sq) { var id = SQ[dg]; sqState(id).st = 2; base(dg, opts.linger | 0); win({ foes: ['x'], grade: grade(), ctx: { dg: dg, sqItem: id } }, {}, 'sq'); sqState(id).st = 9; gain(XP2.SQH[id] | 0, 'sqh', 'sq'); }
    if (opts.scenes) { gain(SIT_XP, 'banter', 'scene'); if (dg === 'lib') Object.keys(BX).forEach(function (k) { gain(BX[k][0], 'banter', 'scene'); }); if (dg === 'art') gain(ART_SKETCH_XP, 'banter', 'scene'); }
    snap('after_' + dg); });
  outdoor(null, opts.out | 0); base('gym', MEN.gym); snap('gouki_arrival');
  pick('gk_stands'); win({ boss: 1, foes: ['x'], grade: grade(), ctx: {} }, { first: true }, 'boss'); SAVE.gouki = 1; snap('ch1_end');
  return JSON.stringify({ log: log, src: src, men: MEN });
})
