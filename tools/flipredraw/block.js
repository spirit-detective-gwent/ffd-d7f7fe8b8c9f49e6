/* @@FFF_FLIPR_BEGIN (tools/flipredraw: Flip redrawn from scratch, code-painted by flip.js and baked to world/n13flipR_*.webp)
 * Overworld: every scene asks for the n13flip_* keys (walk-up, Gekko, Nails' base, debriefs, the street finales), so pointing those keys at
 * the new files replaces him everywhere. Same sheet layouts as the sheets they replace (8x4 walk/run, 4x4 idle/hurt/kn, 124x192 fig).
 * Scale: the new body is a real adult build at Ryo's cell height, so the size multiplier stays near the old 1.26 (1.28: broad build, a head over the 1.15 Punks). */
(function () {
  try {
    var FR = ['walk', 'idle', 'run', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down'];
    FR.forEach(function (s) { IMG['n13flip_' + s] = wUrl('n13flipR_' + s); });
    SHC.n13flip_walk = SHC.n13flip_run = 8; SHC.n13flip_idle = SHC.n13flip_hurt = SHC.n13flip_kn = 4; if (typeof SHR !== 'undefined') SHR.n13flip_idle = 4;
    C2K.n13flip = 1.28; PT.n13flip = 'n13flip_fig';
    root.FFF_FLIPR = { v: 1, keys: FR };
    /*@@STAGE2@@*/
    ev('world:flipr:ready');
  } catch (eFR) { try { ev('world:flipr:err:' + (eFR && eFR.message)); } catch (e2) {} }
})();
/* @@FFF_FLIPR_END */
