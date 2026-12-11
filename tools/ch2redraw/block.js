/* @@FFF_C2RD_BEGIN (tools/ch2redraw: Ch2 batch-1 cast redrawn on the shaded/jointed rig - Boso Rider K1, Dock Hand K2, Hustler, Foreman Masa, Goda, Sabu.
 * The sheets are repainted IN PLACE (same file names + layouts, baked by tools/ch2redraw/bake.py), so the wiring above is unchanged; this block only bumps
 * the cache token on those files (and their zoom detail bakes) so a returning player never sees the old cached art. No run-time painting. */
(function () {
  try {
    var RX = /^(world\/(?:zhi\/)?(?:c2_bosoK[12]|c2_hustlerY|mb2_depotK|mb2_depotM|mb2_sentoY|n13sbK|c2x_act_bosoK[12]|c2x_act_hustlerY)(?:_[a-z_0-9]+)?\.webp)\?v=[^&#]*/;
    function bump(T) { if (!T) return 0; var n = 0; Object.keys(T).forEach(function (k) { var u = T[k]; if (typeof u === 'string' && RX.test(u)) { T[k] = u.replace(RX, '$1?v=c2rd1'); n++; } }); return n; }
    var n = bump(typeof IMG !== 'undefined' ? IMG : null) + bump(root.ZHI);
    /* sheets wired later in the file (n13hus, the Hustler act file, ...) go through wUrl: give them the same token */
    if (typeof wUrl === 'function' && !wUrl._c2rd) { var wu0 = wUrl; wUrl = function () { var u = wu0.apply(this, arguments); return typeof u === 'string' && RX.test(u) ? u.replace(RX, '$1?v=c2rd1') : u; }; wUrl._c2rd = 1; }
    root.FFF_C2RD = { v: 1, n: n };
    ev('world:c2rd:ready');
  } catch (eRD) { try { ev('world:c2rd:err:' + (eRD && eRD.message)); } catch (e2) {} }
})();
/* @@FFF_C2RD_END */
