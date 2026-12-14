/* Ch2 route on the real build: real xpWin2 (as settle calls it), real STORY.bondPick with the real PAY, real bondGain for the chain
   steps (XP3.CHAIN, reason sqh, as the c2FacComplete wrapper pays) and scene moments. Men counts = model2.py ROUTE. */
(function (o) {
  var P = 'fierce', E = c2S().e;
  ['seal_depot', 'seal_sento', 'seal_game', 'seal_arcade'].forEach(function (k) { delete E[k]; });
  SAVE.chapter = 2; SAVE.xpMode = o.grinder ? 'grinder' : 'normal'; SAVE.ngp = 0; SAVE.c2xp = {}; SAVE.mb = SAVE.mb || {};
  ['mb2_depot', 'mb2_sento', 'mb2_game', 'mb2_casino', 'mb2_arcade', 'c2_ban', 'c2_boss'].forEach(function (k) { delete SAVE.mb[k]; });
  SAVE.bond = { px: (o.px0 || 792), picks: { first: P }, path: P, lock: 1 };
  var src = { pick: 0, boss: 0, sq: 0, fight: 0, scene: 0 }, log = {}, seq = 0;
  function B() { return STORY.bond(SAVE); }
  function lv() { var b = STORY.bondBar(SAVE); return +(b.lv + b.frac).toFixed(3); }
  function gain(n, why, cat) { var g = STORY.bondGain(SAVE, n, why); if (g) src[cat] += g.n; }
  function win(st, res, cat) { var w = xpWin2(st, res || {}); if (w.n) gain(w.n, w.kind, cat); return w; }
  function gr() { return { k: o.grade || 'A' }; }
  function men(arc, k, kind, cat, pre) { if (kind !== 'repeat' && cat !== 'sq') k = Math.round(k * (o.frac == null ? 1 : o.frac)); while (k > 0) { var m = Math.min(3, k), ks = []; for (var i = 0; i < m; i++) ks.push((pre || (kind === 'street' ? 'p_hus_street' : 'm_' + arc)) + '_' + (seq++));
      win({ foes: ks.map(function () { return 'x'; }), grade: gr(), ctx: { dg: 'c2', dgk: ks[0], dgks: ks, c2arc: o.arcTag ? arc : undefined, c2out: kind === 'street' || kind === 'repeat' ? 1 : undefined, ckOffice: arc === 'tetsu' ? 1 : undefined } }, {}, cat || 'fight'); k -= m; } }
  function boss(mini, extra) { win({ mini: mini, foes: ['x'], grade: gr(), ctx: Object.assign({ dg: 'c2', mini: mini }, extra || {}) }, { firstMini: true }, 'boss'); SAVE.mb[mini] = 1; }
  function lt(name) { win({ foes: ['x'], grade: gr(), ctx: { dg: 'c2', dgk: 'lt_' + name, c2lt: name } }, {}, 'boss'); }
  function pick(id) { var r = STORY.bondPick(SAVE, id, o.half ? 'balanced' : P, BOND_MID[id]); if (r) src.pick += r.n; }
  var R = [
    ['open',  [['street', 36]], [], null, [], 0, 15],
    ['masa',  [['street', 33], ['base', 19]], [], 'mb2_depot', ['c2lm_depot', 'c2_masa_after'], 5, 25, 'seal_depot'],
    ['goda',  [['street', 22], ['base', 15]], ['kaneda'], 'mb2_sento', ['c2nq_door', 'c2_goda'], 6, 25, 'seal_sento'],
    ['jin',   [['street', 11], ['base', 20]], ['kanzaki', 'ogata'], 'mb2_game', ['c2lm_game', 'c2_jin_after'], 5, 25, 'seal_game'],
    ['tetsu', [['base', 12]], [], 'mb2_casino', ['c2_ledger'], 0, 20],
    ['nails', [['base', 14]], ['flip'], 'mb2_arcade', ['c2lm_arcade', 'c2_offer'], 6, 20, 'seal_arcade'],
    ['tower', [['base', 23]], ['tsuge'], 'c2_ban', ['c2_eve'], 0, 20]];
  R.forEach(function (a) { var arc = a[0];
    a[1].forEach(function (p) { men(arc, p[1], p[0]); });
    for (var f = 0; f < (o.farm | 0); f++) men(arc, 3, 'repeat', 'fight', 'cx_p_pnk_street');
    a[2].forEach(lt);
    if (o.sq && a[5]) { men(arc, 3, 'base', 'sq', 'fac_' + arc); for (var i = 0; i < a[5]; i++) gain(XP3.CHAIN, 'sqh', 'sq'); }
    if (o.scenes) gain(a[6], 'banter', 'scene');
    if (a[3]) boss(a[3], arc === 'tetsu' ? { ckOffice: 1 } : null);
    a[4].forEach(pick);
    if (a[7]) E[a[7]] = 1;
    log[arc] = lv(); });
  log.arcs = {}; log.roof = lv(); log.roof_px = B().px;
  boss('c2_boss', { c2boss: 1, c2lm: 'roof' }); log.kagero_won = lv(); pick('c2_kagero'); log.end = lv(); log.end_px = B().px; log.src = src;
  return JSON.stringify(log);
})
