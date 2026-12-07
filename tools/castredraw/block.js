/* @@FFF_CASTR_BEGIN (tools/castredraw, cast pass item 8): Bando and Mizuno's overworld sheets re-painted on the shared code-painted rig (tools/ryoaoi/ra.js +
 * cast.js), slim, same layouts as the old embedded sheets. Card-battle art (*_fig, *_down, *_kneel, mb_*) and portraits are untouched. No loops. */
(function () { try {
  var TOK = 'cr4';
  ['walk', 'cw', 'run', 'hurt', 'kn', 'map', 'lie'].forEach(function (s) { IMG['bando_' + s] = 'world/bando_' + s + '.webp?v=' + TOK; });
  ['cw', 'kn', 'walk', 'map'].forEach(function (s) { IMG['mizuno_' + s] = 'world/mizuno_' + s + '.webp?v=' + TOK; });
  /* the shared female-student base (girls.js): Mai, Art Club Girl, Hina, Mio, Kaede, Aya */
  var GS = { mai: ['cw', 'run', 'hurt', 'kn', 'lie'], paint: ['walk', 'run', 'hurt', 'kn', 'lie', 'map'], hina: ['walk', 'run', 'idle', 'map'], mio: ['walk', 'run', 'idle', 'map'], kaedef: ['walk', 'run', 'idle', 'map'], ayaf: ['walk', 'run', 'idle', 'map'] };
  /* shared male base (males.js) + the sukeban on the female base */
  GS.bully1 = GS.bully2 = GS.bully3 = GS.bully4 = ['walk', 'run', 'hurt', 'kn', 'lie', 'map']; GS.hall_mon = ['walk', 'run', 'hurt', 'kn', 'lie', 'map'];
  GS.kenta = GS.yuto = GS.art_stu = GS.cafe_stu = ['walk', 'run', 'idle', 'map']; GS.kurata = ['cw', 'run', 'hurt', 'kn', 'lie', 'map'];
  Object.keys(GS).forEach(function (id) { GS[id].forEach(function (s) { IMG[id + '_' + s] = 'world/' + id + '_' + s + '.webp?v=' + TOK; }); });
} catch (eC) { try { ev('world:castr:err:' + (eC && eC.message)); } catch (e2) {} } })();
/* @@FFF_CASTR_END */
