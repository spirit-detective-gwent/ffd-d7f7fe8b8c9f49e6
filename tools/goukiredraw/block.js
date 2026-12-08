/* @@FFF_GOUKIR_BEGIN (tools/goukiredraw, cast pass item 8): Gouki Daimon's overworld sheets re-painted on the shared code-painted rig (tools/ryoaoi/ra.js +
 * gouki.js), slim: walk / cw / run / hurt / kneel / map / lie, same layouts as the old embedded sheets. Portraits, the kneeling dialog art, gouki_down (a card-battle KO pose) and every
 * card-battle figure are untouched. No loops. */
(function () { try {
  var TOK = 'gk2'; ['walk', 'cw', 'run', 'hurt', 'kn', 'map', 'lie'].forEach(function (s) { IMG['gouki_' + s] = 'world/gouki_' + s + '.webp?v=' + TOK; });
} catch (eG) { try { ev('world:goukir:err:' + (eG && eG.message)); } catch (e2) {} } })();
/* @@FFF_GOUKIR_END */
