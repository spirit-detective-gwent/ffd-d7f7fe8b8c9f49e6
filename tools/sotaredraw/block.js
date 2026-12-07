/* @@FFF_SOTAR_BEGIN (tools/sotaredraw: Arai Sota redrawn from scratch on Flip's rig, code-painted by sota.js and baked to world/*.webp)
 * Same file names as the sheets they replace (the old bitmaps are overwritten, nothing old is left in world/): s_boy_{walk,idle,map,smile,hurt,kn,lie}.
 * OVERWORLD ONLY (Erik t1702u): the handheld-challenger / card-battle art (hc_sota_*, sota_fig, the challenger seat lshp_boy_sit, dl_boy_sit / dl_boy_sitf)
 * and his challenger portrait mapping stay exactly as in live 15bc4e1. Own cache token for the overworld sheets; the Sota-scene sheets ride SOTA2.v (bumped by apply.py).
 * He is a freshman: ~0.9 of Ryo's height, slimmer shoulders, roomy blazer. Runs once at load, no loops. */
(function () {
  try {
    var V = 'sotar1';
    ['s_boy_walk', 's_boy_idle', 's_boy_map'].forEach(function (k) { IMG[k] = 'world/' + k + '.webp?v=' + V; });
    /* overworld scene art (Dec 7, sota_scenes.js + fit_scenes.py): the gut-punch frames, their close-up, at the piano and the library seated loop, on his own
     * rig in place of the old-model bitmaps (same names / sizes); own token so they refetch */
    ['s_boy_gf', 's_boy_cuhd', 'sota_piano', 'boy_sit'].forEach(function (k) { IMG[k] = 'world/' + k + '.webp?v=sotar2'; });
    root.FFF_SOTAR = { v: 1 };
    ev('world:sotar:ready');
  } catch (eSR) { try { ev('world:sotar:err:' + (eSR && eSR.message)); } catch (e2) {} }
})();
/* @@FFF_SOTAR_END */
