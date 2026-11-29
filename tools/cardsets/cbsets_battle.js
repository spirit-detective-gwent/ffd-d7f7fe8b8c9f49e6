/* v6568-cardsets battle-scope bridge. makeFig / artStyle / poseSheet / figAnim / clashAnim / fffCelIm /
 * paintLightblade live in the battle UI scope, not the world scope where cbsets.js (and ofEq) sit, so the
 * swap has to be installed here. Resolution is delegated to root.FFF_CBSETS at call time; with no set
 * equipped (or no variant baked) every call passes the default key straight through. No loops. */
(function () {
  if (root._CBSETS_BATTLE) return; root._CBSETS_BATTLE = [];
  function CB() { return root.FFF_CBSETS || null; }
  function ik(ch, base) { var c = CB(); return c && ch && base ? c.imgKey(ch, base) : base; }
  function cid(ch, id) { var c = CB(); return c && ch && id ? c.clipId(ch, id) : id; }
  function ak(ch, base) { var c = CB(); return c ? c.altKey(ch, base) : null; }
  function has(k) { return !!(k && IMG[k]); }
  root._CBSETS_BATTLE.push('makeFig');
  var make0 = makeFig;
  makeFig = function (canvas, key, dir, ch, flip) {
    if (ch === 'ryo' && key === 'ryo_concept_fig' && typeof RYO_FIST_FX !== 'undefined' && RYO_FIST_FX && IMG.ryo_plain_fig) key = 'ryo_plain_fig';
    return make0(canvas, ch && key ? ik(ch, key) : key, dir, ch, flip);
  };
  if (typeof poseSheet === 'function') {
  root._CBSETS_BATTLE.push('poseSheet');
  var pose0 = poseSheet;
  poseSheet = function (key, pose) {
    var c = CB(), who = c && c.whoFromKey(key), a = who && key && pose ? ak(who, key + '_' + pose) : null;
    if (a && has(a)) return CI.img(IMG[a]);
    return pose0(key, pose);
  };
  }
  if (typeof artStyle === 'function') {
  root._CBSETS_BATTLE.push('artStyle');
  var art0 = artStyle;
  artStyle = function (c) {
    var a0 = c && c.art && c.art[0], cb = CB(), ch = (c && c.ch) || (cb && a0 ? cb.whoFromKey(a0) : null); /* pcArtApply passes {art} only */
    if (ch && a0) { var k = ik(ch, a0); if (k !== a0) { var c2 = {}; for (var p in c) if (Object.prototype.hasOwnProperty.call(c, p)) c2[p] = c[p]; c2.art = c.art.slice(); c2.art[0] = k; return art0(c2); } }
    return art0(c);
  };
  }
  if (typeof figAnim === 'function') {
  root._CBSETS_BATTLE.push('figAnim');
  var anim0 = figAnim;
  figAnim = function (fig, card, onImpact, spMul, noCues) {
    var ch = fig && fig.ch, hold = card && card.clip, c = CB();
    if (ch && card && card.clip) card.clip = cid(ch, card.clip);
    if (c) c.pushWho(ch);
    try { return anim0(fig, card, onImpact, spMul, noCues); } finally { if (c) c.popWho(); if (card) card.clip = hold; }
  };
  }
  if (typeof clashAnim === 'function') {
  root._CBSETS_BATTLE.push('clashAnim');
  var clash0 = clashAnim;
  clashAnim = function (si, card, onImpact, o) {
    var f = typeof figOf === 'function' ? figOf(si) : null, ch = f && f.ch, hold = card && card.clip, c = CB();
    if (ch && card && card.clip) card.clip = cid(ch, card.clip);
    if (c) c.pushWho(ch);
    try { return clash0(si, card, onImpact, o); } finally { if (c) c.popWho(); if (card) card.clip = hold; }
  };
  }
  if (typeof paintLightblade === 'function') {
  root._CBSETS_BATTLE.push('paintLightblade');
  var lb0 = paintLightblade;
  paintLightblade = function (f, body) {
    var k = f && f.ch === 'aoi' ? ik('aoi', 'aoi_lightblade') : 'aoi_lightblade', hold = null;
    if (k !== 'aoi_lightblade' && IMG[k]) { hold = IMG.aoi_lightblade; IMG.aoi_lightblade = IMG[k]; }
    try { return lb0(f, body); } finally { if (hold !== null) IMG.aoi_lightblade = hold; }
  };
  }
})();
