/* v6568-cardsets: card-battle transmog swap.
 * When ofEq(ch) is a gang uniform set, board figures, clips, Fox Fire Fist cels, Aoi's lightblade
 * and card-face stills resolve to cb_<who>_<set>_<base> art. That art is a new body painted with
 * the uniform as the actual clothing. If the variant is missing, or no set is equipped, the default
 * key is used unchanged, so the school-uniform fight stays pixel-identical. No new loops. */
(function (root) {
  var SETS = { yankii: 1, yankiil: 1, suit: 1, kitsune: 1, hoodie: 1, yuhappi: 1, rider: 1, nightrun: 1 };
  function setOf(ch) {
    try {
      if (typeof ofEq !== 'function') return null;
      var k = ofEq(ch);
      return k && SETS[k] ? k : null;
    } catch (e) { return null; }
  }
  function altKey(ch, base) {
    var k = setOf(ch);
    if (!k || !base) return null;
    return 'cb_' + ch + '_' + k + '_' + base;
  }
  function hasImg(k) { return !!(k && typeof IMG !== 'undefined' && IMG[k]); }
  function imgKey(ch, base) {
    var a = altKey(ch, base);
    return a && hasImg(a) ? a : base;
  }
  /* baked set clips: cbid -> {b: base clip id, s: sheet url, m: phone (mob) sheet url}. The CLIPS entry is
   * cloned from the base clip on first use (same frames, timing, cues, hand points), only the sheets differ. */
  var CBCLIPS = /*CBCLIPS*/{}/*CBCLIPS_END*/;
  function copyOwn(o) { var c = {}; for (var p in o) if (Object.prototype.hasOwnProperty.call(o, p) && p.charAt(0) !== '_' && p !== 'dur') c[p] = o[p]; return c; }
  function cloneClip(a) {
    var spec = CBCLIPS[a], base = spec && root.CLIPS && root.CLIPS[spec.b]; if (!base) return null;
    var c = copyOwn(base); c.sheet = spec.s;
    if (base.mob) { if (spec.m) { c.mob = copyOwn(base.mob); c.mob.sheet = spec.m; } else delete c.mob; }
    root.CLIPS[a] = c; return c;
  }
  function clipId(ch, id) {
    var a = altKey(ch, id);
    return a && root.CLIPS && (root.CLIPS[a] || (CBCLIPS[a] && cloneClip(a))) ? a : id;
  }
  /* every board-clip lookup goes through root.CUTIN (battle keeps CI = root.CUTIN), so resolve there by the
   * clip's own prefix (ryo_* / aoi_*): covers card clips, warm-up preloads and the signature back clips. */
  function mapClip(id) { var w = typeof id === 'string' && id.indexOf('fff_') !== 0 ? whoFromKey(id) : null; return w ? clipId(w, id) : id; }
  function hookCutin() {
    var CU = root.CUTIN; if (!CU || CU._cbsets) return; CU._cbsets = 1;
    ['sheet', 'boardClip', 'hasBoard'].forEach(function (fn) {
      var f0 = CU[fn]; if (typeof f0 !== 'function') return;
      CU[fn] = function (id) { var a = Array.prototype.slice.call(arguments); a[0] = mapClip(id); return f0.apply(this, a); };
    });
    var p0 = CU.preload;
    if (typeof p0 === 'function') CU.preload = function (card) {
      if (card && card.clip && !(CU.isSig && CU.isSig(card.clip))) { var m = mapClip(card.clip); if (m !== card.clip) return CU.sheet(m); }
      return p0.apply(this, arguments);
    };
  }
  function whoFromKey(key) {
    var s = String(key || '');
    if (s.indexOf('ryo') === 0 || s.indexOf('fff_') === 0) return 'ryo';
    if (s.indexOf('aoi') === 0) return 'aoi';
    return null;
  }
  function pushWho(ch) { root._CBWHO = ch || null; }
  function popWho() { root._CBWHO = null; }

  function hookFns() {
    if (root._CBSETS_HOOKED) return;
    root._CBSETS_HOOKED = 1;
    if (typeof makeFig === 'function') {
      var make0 = makeFig;
      makeFig = function (canvas, key, dir, ch, flip) {
        // keep the v4.33 idle swap (fire-fist concept -> normal fists) before resolving the set key
        if (ch === 'ryo' && key === 'ryo_concept_fig' && typeof RYO_FIST_FX !== 'undefined' && RYO_FIST_FX && IMG.ryo_plain_fig) key = 'ryo_plain_fig';
        if (ch && key) key = imgKey(ch, key);
        return make0(canvas, key, dir, ch, flip);
      };
    }
    if (typeof poseSheet === 'function') {
      var pose0 = poseSheet;
      poseSheet = function (key, pose) {
        var who = whoFromKey(key), base = key && pose ? key + '_' + pose : null;
        if (who && base) {
          var a = altKey(who, base);
          if (a && hasImg(a)) return CI.img(IMG[a]);
        }
        return pose0(key, pose);
      };
    }
    if (typeof figAnim === 'function') {
      var anim0 = figAnim;
      figAnim = function (fig, card, onImpact, spMul, noCues) {
        var ch = fig && fig.ch, hold = card && card.clip;
        if (ch && card && card.clip) card.clip = clipId(ch, card.clip);
        pushWho(ch);
        try { return anim0(fig, card, onImpact, spMul, noCues); }
        finally { popWho(); if (card) card.clip = hold; }
      };
    }
    if (typeof clashAnim === 'function') {
      var clash0 = clashAnim;
      clashAnim = function (si, card, onImpact, o) {
        var ch = (typeof figOf === 'function' && figOf(si) && figOf(si).ch) || (si === 0 && root.ST ? root.ST.me : null);
        var hold = card && card.clip;
        if (ch && card && card.clip) card.clip = clipId(ch, card.clip);
        pushWho(ch);
        try { return clash0(si, card, onImpact, o); }
        finally { popWho(); if (card) card.clip = hold; }
      };
    }
    if (typeof artStyle === 'function') {
      var art0 = artStyle;
      artStyle = function (c) {
        var ch = c && c.ch, a0 = c && c.art && c.art[0];
        if (ch && a0) {
          var k = imgKey(ch, a0);
          if (k !== a0) {
            var c2 = {}; for (var p in c) if (Object.prototype.hasOwnProperty.call(c, p)) c2[p] = c[p];
            c2.art = c.art.slice(); c2.art[0] = k; return art0(c2);
          }
        }
        return art0(c);
      };
    }
    if (typeof fffCelIm === 'function') {
      var cel0 = fffCelIm;
      fffCelIm = function (n) {
        var a = altKey('ryo', 'fff_' + n);
        if (a && hasImg(a)) {
          if (typeof FFF_CEL !== 'undefined' && FFF_CEL[a]) return FFF_CEL[a];
          var src = IMG[a], i = new Image(); i.decoding = 'async'; i.src = src;
          if (typeof FFF_CEL !== 'undefined') FFF_CEL[a] = i;
          return i;
        }
        return cel0(n);
      };
    }
    if (root.CUTIN && typeof CI !== 'undefined' && CI.boardClip) {
      var bc0 = CI.boardClip, sh0 = CI.sheet;
      CI.boardClip = function (id) { var ch = root._CBWHO; return bc0(ch ? clipId(ch, id) : id); };
      CI.sheet = function (id) { var ch = root._CBWHO; return sh0(ch ? clipId(ch, id) : id); };
    }
    if (typeof paintLightblade === 'function') {
      var lb0 = paintLightblade;
      paintLightblade = function (f, body) {
        var hold;
        if (f && f.ch === 'aoi' && typeof IMG !== 'undefined') {
          var k = imgKey('aoi', 'aoi_lightblade');
          if (k !== 'aoi_lightblade' && IMG[k]) { hold = IMG.aoi_lightblade; IMG.aoi_lightblade = IMG[k]; }
        }
        try { return lb0(f, body); }
        finally { if (hold !== undefined) IMG.aoi_lightblade = hold; }
      };
    }
    if (typeof ofApply === 'function') {
      var ap0 = ofApply;
      ofApply = function (ch) {
        var r = ap0.apply(this, arguments);
        try {
          (ch ? [ch] : ['ryo', 'aoi']).forEach(function (w) {
            var k = setOf(w); if (!k) return;
            var bases = w === 'ryo'
              ? ['ryo_plain_fig', 'ryo_concept_fig', 'ryo_concept_fig_hurt', 'ryo_concept_fig_down', 'ryo_concept_fig_kneel']
              : ['aoi_blade_fig', 'aoi_blade_fig_hurt', 'aoi_blade_fig_down', 'aoi_blade_fig_kneel', 'aoi_lightblade'];
            bases.forEach(function (b) {
              var a = 'cb_' + w + '_' + k + '_' + b;
              if (hasImg(a)) { var im = new Image(); im.src = IMG[a]; }
            });
          });
        } catch (e) {}
        return r;
      };
    }
  }

  root.FFF_CBSETS = {
    SETS: SETS, setOf: setOf, altKey: altKey, imgKey: imgKey, clipId: clipId,
    whoFromKey: whoFromKey, pushWho: pushWho, popWho: popWho, hookFns: hookFns,
    ready: function (setId) {
      if (!SETS[setId]) return false;
      var ok = true;
      ['ryo', 'aoi'].forEach(function (w) {
        var bases = w === 'ryo'
          ? ['ryo_plain_fig', 'ryo_jab', 'ryo_haymaker', 'fff_charge']
          : ['aoi_blade_fig', 'aoi_slash', 'aoi_rising'];
        bases.forEach(function (b) {
          var a = 'cb_' + w + '_' + setId + '_' + b;
          if (!(hasImg(a) || (root.CLIPS && root.CLIPS[a]) || CBCLIPS[a])) ok = false;
        });
      });
      return ok;
    }
  };
  try { hookFns(); } catch (e) {}
  try { hookCutin(); } catch (e) {}
})(typeof globalThis !== "undefined" ? globalThis : window);
