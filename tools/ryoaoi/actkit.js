/* @@FFF_ACTKIT_BEGIN (tools/ryoaoi/actkit.js, nurse-fix, Erik t3897u): the last old-art Ryo sheets are gone. Cabinet / box / wall-kit search poses (ryo_kit),
 * the bandage + potion craft frames (ryo_craft) and the Club Kitsune chair sit (ryo_csit) are baked on the same code-painted rig as the walk sheet
 * (tools/ryoaoi/poses3.js + bake.html jobs kit / craft / csit), one sheet per outfit (of_ryo_<outfit>_<sheet>), swapped by ofApply like every other strip.
 *   ryo_kit   6 cols x 3 rows, cell 208x368: cols stand open reach pocket lift pull, rows left right back
 *   ryo_craft 8 cols x 2 rows, cell 208x272: row 0 = bandage 1-8, row 1 = potion 1-8        ryo_csit 4 x 4 (front left right back), 208x272
 * Re-bake after a rig change:  python3 tools/ryoaoi/bake.py OUT who=ryo of=all jobs=kit,craft,csit ; copy OUT/*.webp to world/ ; bump TOK below. No loops. */
(function () { try {
  var TOK = 'nk4', SHS = ['kit', 'craft', 'csit'],
    OFK = ['hoodie', 'rider', 'suit', 'sukajan', 'peacoat', 'oilskin', 'mariner', 'yankii', 'yankiil', 'yankiis', 'kitsune', 'yuhappi', 'nightrun'];
  function u(k) { return 'world/' + k + '.webp?v=' + TOK; }
  SHS.forEach(function (s) { IMG['ryo_' + s] = u('ryo_' + s); OFK.forEach(function (k) { IMG['of_ryo_' + k + '_' + s] = u('of_ryo_' + k + '_' + s); });
    if (typeof OF_SH !== 'undefined' && OF_SH.indexOf(s) < 0) OF_SH.push(s); });
  SHC.ryo_csit = 4; SHC.ryo_craft = 8; SHC.ryo_kit = 6;
  OFK.forEach(function (k) { SHC['of_ryo_' + k + '_csit'] = 4; SHC['of_ryo_' + k + '_craft'] = 8; SHC['of_ryo_' + k + '_kit'] = 6; });
  window.FFF_ACTKIT = { tok: TOK, sheets: SHS, outfits: OFK,
    kit: { cols: ['stand', 'open', 'reach', 'pocket', 'lift', 'pull'], rows: ['left', 'right', 'back'], cw: 208, ch: 368 }, craft: { cols: 8, rows: 2, cw: 208, ch: 272 } };
  try { if (typeof ofApply === 'function' && typeof W !== 'undefined' && W && W.ryo) ofApply('ryo'); } catch (e1) {}
} catch (eAK) { try { ev('world:actkit:err:' + (eAK && eAK.message)); } catch (e2) {} } })();
/* @@FFF_ACTKIT_END */
