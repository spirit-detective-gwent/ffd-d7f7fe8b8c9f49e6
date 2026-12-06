/* @@FFF_PUNKR_BEGIN (tools/punksredraw: Nails' crew redrawn from scratch, code-painted by punks.js)
 * Overworld + battle stand: the three Yankii looks (Y1 Murasaki, Y2 Leopard, Y3 Hachimaki) keep their file names
 * (world/c2_punkY*_{walk,run,idle,hurt,kn,lie,map,fig,fig_hurt,fig_down}.webp, world/c2x_act_punkY*.webp), repainted in the same layouts,
 * so FFF_YK below wires them exactly as before (no key changes, C2K stays 1.15).
 * This block only adds the battle moves: board clips painted at the figure's scale (pk_Yn_blade / snap / punch / slouch) played when a Punk
 * (c2_punk / c2_punkg) plays Switchblade Rush, Chain Snap, any other attack, or a guard. The Punk cards are shared with Nails, Jin and the
 * Hustlers, so the clip is chosen by who plays the card (figAnim / clashAnim), never written into the card data. */
(function () {
  try {
    var CL = root.CLIPS || (root.CLIPS = {}), LOOKS = ['Y1', 'Y2', 'Y3'];
    var SPEC = { blade: [[140, 120, 140, 150, 170], 0.26, [{ t: 0.12, snd: 'whoosh', gain: 0.7 }, { t: 0.26, snd: 'hit' }]],
      punch: [[140, 120, 140, 150, 170], 0.26, [{ t: 0.12, snd: 'whoosh', gain: 0.6 }, { t: 0.26, snd: 'hit' }]],
      snap: [[160, 150, 140, 170, 180], 0.31, [{ t: 0.16, snd: 'whoosh', gain: 0.8 }, { t: 0.31, snd: 'hit' }]],
      slouch: [[140, 200, 260, 200], 0.3, [{ t: 0.12, snd: 'whoosh', gain: 0.4 }]] };
    LOOKS.forEach(function (v) { Object.keys(SPEC).forEach(function (m) { var s = SPEC[m];
      CL['pk_' + v + '_' + m] = { w: 170, h: 192, sheet: wUrl('c2_punk' + v + '_clip_' + m), blend: 0, frames: s[0].map(function (x) { return { ms: x }; }), impact: s[1], char: 'c2_punk', feet: 192, cx: 62, sh: 192, cues: s[2] }; }); });
    function look() { try { for (var i = 0; i < 3; i++) { var k = 'c2_punk' + LOOKS[i] + '_fig'; if (IMG[k] && IMG.c2_punk_fig === IMG[k]) return LOOKS[i]; } } catch (e) {} return 'Y1'; }
    function pick(ch, card) { if (!card || card.clip || (ch !== 'c2_punk' && ch !== 'c2_punkg')) return null;
      var m = card.id === 'c_blade' ? 'blade' : card.id === 'c_snap' ? 'snap' : card.t === 'atk' ? 'punch' : card.t === 'guard' ? 'slouch' : null;
      return m ? 'pk_' + look() + '_' + m : null; }
    function wrap(name, chOf) { var f0 = root[name]; if (typeof f0 !== 'function') return false;
      root[name] = function (a, card) { var id = pick(chOf(a), card); if (!id) return f0.apply(this, arguments); card.clip = id;
        try { return f0.apply(this, arguments); } finally { if (card.clip === id) delete card.clip; } }; return true; }
    var okA = wrap('figAnim', function (fig) { return fig && fig.ch; });
    var okC = wrap('clashAnim', function (si) { try { var f = typeof figOf === 'function' ? figOf(si) : null; return f && f.ch; } catch (e) { return null; } });
    root.FFF_PUNKR = { v: 1, looks: LOOKS, clips: Object.keys(SPEC), look: look, pick: pick, hooked: [okA, okC] };
    ev('world:punkr:ready:' + (okA ? 'a' : '-') + (okC ? 'c' : '-'));
  } catch (ePR) { try { ev('world:punkr:err:' + (ePR && ePR.message)); } catch (e2) {} }
})();
/* @@FFF_PUNKR_END */
