/* @@FFF_SUITR_BEGIN (tools/suitsredraw: the Sinister Suits redrawn, code-painted by suits.js and baked to world/c2_suitN1_* / c2_suitN2_*)
 * Look A (the Suit) and look B (the Kitsune Runner) are wired by the FFF_GANGS block above (file names switched by apply.py). This block adds the two
 * battle board clips per look (Body Hook swing, Iron Shell guard) and puts them on the Suit's own cards only: Iron Shell / Bodyguard Brace /
 * Body Hook / Kidney Shot / Cheap Shot are shared with other decks, so the clip is set on the card copies of c2_suit / c2_suitg sides when a fight is built.
 * Known gap: a Suit that joins mid-fight (engine-built reinforcements) keeps the plain whoosh. */
(function () {
  try {
    var CL = root.CLIPS || (root.CLIPS = {});
    function clip(id, file, ms, impact, cues) { CL[id] = { w: 170, h: 192, sheet: wUrl(file), blend: 0, frames: ms.map(function (m) { return { ms: m }; }), impact: impact, char: 'c2_suit', feet: 192, cx: 62, sh: 192, cues: cues || [] }; }
    [1, 2].forEach(function (n) {
      clip('suit_hook' + n, 'c2_suitN' + n + '_clip_hook', [170, 150, 120, 150, 170], 0.32, [{ t: 0.16, snd: 'whoosh', gain: 0.6 }, { t: 0.32, snd: 'hit' }]);
      clip('suit_shell' + n, 'c2_suitN' + n + '_clip_shell', [130, 130, 260, 220, 150], 0.26, [{ t: 0.14, snd: 'whoosh', gain: 0.4 }]);
    });
    var HOOK = { c_bhook: 1, c_kidney: 1, b_punch: 1 }, SHELL = { c_shell: 1, c_bguard: 1 };
    function look() { return /suitN2/.test(String(IMG.c2_suit_fig || '')) ? 2 : 1; }
    function tag(b) {
      try { var n = look(); (b && b.grp ? b.grp : (b && b.s ? [b.s[1]] : [])).forEach(function (s) { if (!s || !/^c2_suitg?$/.test(s.ch)) return;
        [s.deck, s.hand].forEach(function (L) { (L || []).forEach(function (c) { if (HOOK[c.id]) c.clip = 'suit_hook' + n; else if (SHELL[c.id]) c.clip = 'suit_shell' + n; }); }); }); } catch (e) {}
      return b; }
    var EN = root.ENGINE;
    if (EN && !EN._suitR) { EN._suitR = 1; var ng = EN.newGroup, nb = EN.newBattle;
      if (ng) EN.newGroup = function () { return tag(ng.apply(this, arguments)); };
      if (nb) EN.newBattle = function () { return tag(nb.apply(this, arguments)); }; }
    root.FFF_SUITR = { v: 1, clips: ['suit_hook1', 'suit_shell1', 'suit_hook2', 'suit_shell2'] };
    ev('world:suitr:ready');
  } catch (eSR) { try { ev('world:suitr:err:' + (eSR && eSR.message)); } catch (e2) {} }
})();
/* @@FFF_SUITR_END */
