/* @@FFF_SOTAR_BEGIN (tools/sotaredraw: Arai Sota redrawn from scratch on Flip's rig, code-painted by sota.js and baked to world/*.webp)
 * Same file names as the sheets they replace (the old bitmaps are overwritten, nothing old is left in world/): s_boy_{walk,idle,map,smile,hurt,kn,lie},
 * hc_sota_{walk,idle,map,fig}. Own cache token for the overworld + handheld sheets; the Sota-scene sheets ride SOTA2.v (bumped by apply.py).
 * He is a freshman: ~0.9 of Ryo's height, slimmer shoulders, roomy blazer. Battle / roster figure = a braced guard stance (no arms-down). Runs once at load, no loops. */
(function () {
  try {
    var V = 'sotar1';
    ['s_boy_walk', 's_boy_idle', 's_boy_map', 'hc_sota_walk', 'hc_sota_idle', 'hc_sota_map', 'hc_sota_fig'].forEach(function (k) { IMG[k] = 'world/' + k + '.webp?v=' + V; });
    IMG.sota_fig = IMG.hc_sota_fig; /* talk / roster figure: the same braced pose (replaces the embedded old model) */
    if (typeof PT_PAINT === 'object') { PT_PAINT.hc_sota = 'sota'; PT_PAINT.hc_sota_fig = 'sota'; PT_PAINT.sota_fig = 'sota'; } /* his painted portrait in the handheld too */
    root.FFF_SOTAR = { v: 1 };
    ev('world:sotar:ready');
  } catch (eSR) { try { ev('world:sotar:err:' + (eSR && eSR.message)); } catch (e2) {} }
})();
/* @@FFF_SOTAR_END */
