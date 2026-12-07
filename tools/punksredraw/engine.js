/* @@FFF_PUNKR_ENGINE_BEGIN (tools/punksredraw: engine-scope hook for the Punk board clips; the clips + pick() live in the FFF_PUNKR block further down)
 * When a Punk (c2_punk / c2_punkg) plays a card that carries no clip of its own, figAnim / clashAnim borrow the look's clip for that move. */
(function () {
  try {
    root._PUNKR_HOOKED = root._PUNKR_HOOKED || [];
    function who(fig) { try { return fig && fig === ST.figE ? ST.foe : fig && fig === ST.figP ? ST.me : (fig && fig.ch) || null; /* fig.ch is the art class ('bully'), the character id is ST.foe / ST.me */ } catch (e) { return null; } }
    function pk(ch, card) { try { return root.FFF_PUNKR && root.FFF_PUNKR.pick(ch, card); } catch (e) { return null; } }
    if (typeof figAnim === 'function') { var fa0 = figAnim; figAnim = function (fig, card) { var id = pk(who(fig), card); if (!id) return fa0.apply(this, arguments); card.clip = id;
      try { return fa0.apply(this, arguments); } finally { if (card.clip === id) delete card.clip; } }; root._PUNKR_HOOKED.push('figAnim'); }
    if (typeof clashAnim === 'function') { var ca0 = clashAnim; clashAnim = function (si, card) { var f = null; try { f = typeof figOf === 'function' ? figOf(si) : null; } catch (e) {} var id = pk(who(f), card); if (!id) return ca0.apply(this, arguments); card.clip = id;
      try { return ca0.apply(this, arguments); } finally { if (card.clip === id) delete card.clip; } }; root._PUNKR_HOOKED.push('clashAnim'); }
    root._PUNKR_FN = { figAnim: function () { return figAnim.apply(this, arguments); }, clashAnim: function () { return clashAnim.apply(this, arguments); } }; /* test handles: the engine-scope functions, through the hooks */
  } catch (ePE) { try { ev('world:punkr:engine:err:' + (ePE && ePE.message)); } catch (e2) {} }
})();
/* @@FFF_PUNKR_ENGINE_END */
