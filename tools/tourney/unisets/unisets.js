/* FFF_UNISETS (v6568-tourney, Erik t709u / t714u): the Ch2 gang uniform SETS. A set is a matched Ryo + Aoi pair; each gang has 2 at the prize counter
 * (arc: yankii / yankiil, neo: suit / kitsune, bat: hoodie / yuhappi, dep: rider / nightrun). Every set covers EVERY walker animation Ryo and Aoi have
 * (review_tourney/ANIM_LIST.txt: Ryo 28 states on 17 sheets, Aoi 27 on 16): the 7 OF_SH strips (walk/idle, run, stance, kneel, both ambush strike
 * sheets, gym) plus the item-use clips (cact), clinic patient (pat), spar kneel (sparkn), ginger / garden / plant picks (gpick, gplant, ppick), Ryo's
 * fox-fire charge (cin) and the cap-gear variants (walk_cap, jog_cap, rdy_cap). Before this, those fell back to the school uniform mid-animation.
 * Art: tools/tourney/unisets (the FFF_YK painter on each character's own sheets, baked once to world/*.webp; nothing is painted at run time). */
(function () { try {
  var SETS = { arc: ['yankii', 'yankiil'], neo: ['suit', 'kitsune'], bat: ['hoodie', 'yuhappi'], dep: ['rider', 'nightrun'] };
  var NEW = { kitsune: ['Syndicate Runner', 'Crimson satin bomber, black collar band and ribbed hem, a gold fox mask on the back. Jin\u2019s floor runners wear it.'],
    yuhappi: ['Yu Happi', 'Indigo happi with a white collar band and the white \u6e6f crest on the back. G\u014dda\u2019s bath-house colours.'],
    nightrun: ['Night Run Tokk\u014dfuku', 'Long charcoal tokk\u014dfuku with orange \u591c\u8d70 down the back, orange lining, an orange hachimaki. Masa\u2019s riders.'] };
  var STRIP = ['walk', 'jog', 'rdy', 'kn', 'amb', 'ambv', 'gym'], FULL = ['cact', 'pat', 'sparkn', 'gpick', 'gplant', 'ppick', 'cin', 'walk_cap', 'jog_cap', 'rdy_cap'];
  var HAS = { yankiis: 1, sukajan: 1, peacoat: 1, oilskin: 1, mariner: 1 }; Object.keys(SETS).forEach(function (g) { SETS[g].forEach(function (k) { HAS[k] = 1; }); });
  function owns(w, s) { return !(s === 'cin' && w === 'aoi'); }
  Object.keys(NEW).forEach(function (k) { if (OF_KEYS.indexOf(k) < 0) OF_KEYS.push(k); OF_N[k] = NEW[k][0]; OF_D[k] = NEW[k][1];
    ['ryo', 'aoi'].forEach(function (w) { STRIP.forEach(function (s) { var key = 'of_' + w + '_' + k + '_' + s; IMG[key] = wUrl(key); if (s === 'gym') { SHC[key] = 8; SHR[key] = 3; } else if (SHC[w + '_' + s]) SHC[key] = SHC[w + '_' + s]; }); }); });
  Object.keys(HAS).forEach(function (k) { ['ryo', 'aoi'].forEach(function (w) { FULL.forEach(function (s) { if (owns(w, s)) IMG['of_' + w + '_' + k + '_' + s] = wUrl('of_' + w + '_' + k + '_' + s); }); }); });
  /* the school-uniform sheets, taken now (before any outfit is applied); the garden sheets load lazily, so their file url stands in */
  var UB = {}; ['ryo', 'aoi'].forEach(function (w) { FULL.forEach(function (s) { if (!owns(w, s)) return; var key = w + '_' + s; UB[key] = IMG[key] || (s === 'gplant' || s === 'ppick' ? wUrl(key) : null); }); });
  var ofa2 = ofApply; ofApply = function (ch) { var r = ofa2.apply(this, arguments);
    try { ['ryo', 'aoi'].forEach(function (w) { /* both, always: FFF_YK's cact hook resets both on every call */ var k = ofEq(w), on = !!(k && HAS[k]);
      FULL.forEach(function (s) { if (!owns(w, s)) return; var key = w + '_' + s, src = on ? IMG['of_' + w + '_' + k + '_' + s] : UB[key];
        if (src && IMG[key] !== src) { IMG[key] = src; if (on && s !== 'gplant' && s !== 'ppick' && s !== 'pat') { var im = new Image(); im.decoding = 'async'; im.src = src; } } });
      var sp = w === 'ryo' ? W.ryo : W.aoi; if (sp && sp.el && !sp.act && !sp.amb) { sp.sheet = null; sp._shk = null; place(sp, 0); } });
      ev('world:unisets:apply:' + (ch || 'both')); } catch (e) { try { ev('world:unisets:err:' + (e && e.message)); } catch (e2) {} }
    return r; };
  window.FFF_UNISETS = { SETS: SETS, NEW: NEW, FULL: FULL, STRIP: STRIP, HAS: HAS, base: UB, sheets: function (w) { return STRIP.concat(FULL).filter(function (s) { return owns(w, s); }); } };
} catch (eU) { try { ev('world:unisets:err:init:' + (eU && eU.message)); } catch (e2) {} } })();
