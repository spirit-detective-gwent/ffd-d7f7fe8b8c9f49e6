/* @@FFF_BOSSR_BEGIN (tools/bossredraw: the Chapter 2 bosses redrawn from scratch, code-painted by boss.js and baked to world/)
 * Nails 'Kuroda' (mb2_arcade / kuroda), Street Punk Tetsu (chinpira1 / j6_tetsu), 'High-Score' Jin (mb2_game / j6_jin).
 * The old sheets are embedded in the page, so the new files get new names (world/mb2_arcadeB_*, chinpira1B_*) and every alias key is
 * re-pointed here (same layouts as the sheets they replace: 8x4 walk/run, 4x4 idle/hurt/kn, 124x192 fig, 248x224 fig_down).
 * The special-move strike poses (BOSSSPEC.poses.<cine>.w/.c) are reloaded under a new ?v= so phones drop the old art. */
(function () {
  try {
    var SH = ['walk', 'run', 'idle', 'hurt', 'kn', 'lie', 'down', 'map', 'fig', 'fig_hurt', 'fig_down'];
    var SETS = { 
      nails: { keys: ['mb2_arcade', 'kuroda'], file: 'mb2_arcadeB', cols: [['walk', 8], ['run', 8], ['idle', 4], ['hurt', 4], ['kn', 4]] },
      tetsu: { keys: ['chinpira1', 'j6_tetsu'], file: 'chinpira1B', extra: ['swag'], skip: ['down'], cols: [['walk', 8], ['run', 8], ['swag', 8], ['idle', 4], ['hurt', 4], ['kn', 4]] },
      jin: { keys: ['mb2_game', 'j6_jin'], file: 'mb2_gameKB', skip: ['down'], cols: [['walk', 8], ['run', 8], ['idle', 4], ['hurt', 4], ['kn', 4]] }
    };
    root.FFF_BOSSR = { v: 1, done: [] };
    Object.keys(SETS).forEach(function (src) { var S = SETS[src];
      S.keys.forEach(function (key) { SH.concat(S.extra || []).forEach(function (sh) { if (S.skip && S.skip.indexOf(sh) >= 0) return; IMG[key + '_' + sh] = wUrl(S.file + '_' + sh); }); });
      (S.cols || []).forEach(function (c) { S.keys.forEach(function (key) { SHC[key + '_' + c[0]] = c[1]; if (typeof SHR !== 'undefined' && c[0] === 'idle') SHR[key + '_idle'] = c[1]; }); });
      root.FFF_BOSSR.done.push(src); });
    try { var PZ = root.BOSSSPEC && root.BOSSSPEC.poses; if (PZ) { var POSES = { nails: 'nails', punk: 'punk', jin: 'jin' };
      Object.keys(POSES).forEach(function (k) { if (!PZ[k]) return; ['w', 'c'].forEach(function (q) { var im = PZ[k][q]; if (im) im.src = 'world/bsp_' + POSES[k] + '_' + q + '.webp?v=boss1'; }); }); } } catch (eP) {}
    ev('world:bossr:ready');
  } catch (eBR) { try { ev('world:bossr:err:' + (eBR && eBR.message)); } catch (e2) {} }
})();
/* @@FFF_BOSSR_END */
