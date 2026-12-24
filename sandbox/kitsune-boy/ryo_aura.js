/*!
 * ryo_aura.js — Ryo Spirit Aura drop-in helper (The Blade and the Flame · Kitsune Boy Color transfer bundle)
 * Zero dependencies. Exposes window.FFF_RYO_AURA.
 *
 * What it tints: ONLY Ryo's own personal fire —
 *   'charge'    Battle Charge Aura (standing x2 / x3 Energy stack aura, P2_CHG in index.html)
 *   'ember'     Ember Breaker (r_fff) charge glow & fire burst
 *   'overworld' Overworld Fire Fist (.ffist) charge flame
 * Battle-card flame borders and team doubles are intentionally NOT touched.
 *
 * Unlock rule (Erik, Dec 23 2026): Ryo's aura takes a Kitsune Boy fighter's colour only when BOTH
 *   Spirit Conditioning tier N is reached (pooled stars 3 / 6 / 9 => condLevel 1 / 2 / 3)
 *   AND that fighter is itself at 3 / 6 / 9 stars.
 *   Tier I  = colour shift · Tier II = stronger glow, taller flame tongues, rising embers
 *   Tier III = peak radiant corona + crackling sparks
 * Stars may be fractional (1 + 1/4 per first win); comparisons use >=.
 *
 * Plug-in sketch for the official PR (three aura spots):
 *   var RA = window.FFF_RYO_AURA;
 *   var tier = RA.getRyoAuraTier(avatarId, avatarStars, condLevel);      // 0 = default Ryo fire
 *   var pal  = RA.getRyoAuraPalette(avatarId, tier);                     // { base, hot, deep, core, rgb, hotRgb, deepRgb }
 *   then use pal.rgb in place of Ryo's [255,140,40] and pal.hotRgb in place of [255,214,150]
 *   (P2_CHG COL.ryo / HOT.ryo), pal.base for the Ember Breaker glow() colour, and pal colours for .ffist.
 *   RA.drawAura(g, { ctx:'charge'|'ember'|'overworld', tier, pal, x, y, h, t, fistX, fistY }) is an optional
 *   ready-made renderer (cached sprites, additive blending, no shadowBlur).
 */
(function (root) {
  'use strict';

  var DEFAULT_ID = 'ryo';
  /* Ryo's classic fire (live game P2_CHG: Ryo 255,140,40 / hot 255,214,150) */
  var DEFAULT_COLOR = '#FF8C28';

  var FIGHTERS = {
    shon:   { name: "SHŌN'RYU",   color: '#FF2233', label: 'Crimson' },
    magnus: { name: 'MAGNUS',      color: '#22E5FF', label: 'Mako Cyan' },
    lucien: { name: 'LUCIEN',      color: '#FF33AA', label: 'Rose-Magenta' },
    genzo:  { name: 'SON GENZŌ',   color: '#FFAA11', label: 'Golden-Orange' },
    raven:  { name: 'RAVEN CROSS', color: '#9944FF', label: 'Deep Violet' },
    reika:  { name: 'LADY REIKA',  color: '#4477FF', label: 'Steel-Indigo' }
  };
  var ALIAS = { shonryu: 'shon', "shōn'ryu": 'shon', genzou: 'genzo', son_genzo: 'genzo', raven_cross: 'raven', lady_reika: 'reika', 'default': 'ryo' };

  /* Tier look table: multipliers applied on top of the fighter colour */
  var TIERS = {
    0: { name: 'LOCKED',   glow: 0.55, flame: 0.72, width: 0.92, embers: 0,  sparks: 0,  corona: 0,    core: 0.8 },
    1: { name: 'TIER I',   glow: 0.62, flame: 0.80, width: 0.96, embers: 3,  sparks: 0,  corona: 0,    core: 0.85 },
    2: { name: 'TIER II',  glow: 0.92, flame: 1.08, width: 1.08, embers: 12, sparks: 0,  corona: 0.35, core: 1.0 },
    3: { name: 'TIER III', glow: 1.20, flame: 1.30, width: 1.18, embers: 20, sparks: 14, corona: 1,    core: 1.15 }
  };
  var TIER_STARS = { 1: 3, 2: 6, 3: 9 };

  function normId(id) {
    if (id == null) return DEFAULT_ID;
    var s = String(id).toLowerCase();
    if (ALIAS[s]) s = ALIAS[s];
    return s;
  }
  function hexRgb(hex) {
    var h = String(hex || '#ffffff').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function mix(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }
  function hex(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, v | 0)).toString(16); return v.length < 2 ? '0' + v : v; }).join('').toUpperCase(); }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (Math.round(a * 1000) / 1000) + ')'; }

  /**
   * getRyoAuraTier(fighterId, fighterStars, condLevel) -> 0 | 1 | 2 | 3
   *   fighterId    Kitsune Boy avatar being played ('shon','magnus','lucien','genzo','raven','reika'); 'ryo'/null -> 0
   *   fighterStars that fighter's own stars (1..10, fractions allowed)
   *   condLevel    Spirit Conditioning level reached from pooled stars: 0 none, 1 = I (3 pooled), 2 = II (6), 3 = III (9)
   */
  function getRyoAuraTier(fighterId, fighterStars, condLevel) {
    var id = normId(fighterId);
    if (!FIGHTERS[id]) return 0;
    var fs = +fighterStars || 0, cl = +condLevel || 0, tier = 0;
    for (var t = 1; t <= 3; t++) if (cl >= t && fs >= TIER_STARS[t]) tier = t;
    return tier;
  }
  /** Spirit Conditioning level from pooled stars (3 / 6 / 9). */
  function condLevelFromPooled(pooledStars) {
    var p = +pooledStars || 0;
    return p >= 9 ? 3 : p >= 6 ? 2 : p >= 3 ? 1 : 0;
  }

  /**
   * getRyoAuraPalette(fighterId, tier) -> palette object.
   * tier 0 (or unknown fighter / 'ryo') returns Ryo's classic fire.
   */
  function getRyoAuraPalette(fighterId, tier) {
    var id = normId(fighterId);
    tier = Math.max(0, Math.min(3, tier | 0));
    var known = !!FIGHTERS[id];
    if (!known || tier === 0) { id = DEFAULT_ID; }
    var baseHex = known && tier > 0 ? FIGHTERS[id].color : DEFAULT_COLOR;
    var base = hexRgb(baseHex);
    var hot = mix(base, [255, 255, 255], id === DEFAULT_ID ? 0.5 : 0.55);
    var core = mix(base, [255, 255, 255], 0.86);
    var deep = mix(base, [0, 0, 0], 0.38);
    var T = TIERS[tier];
    return {
      id: id, tier: tier,
      name: id === DEFAULT_ID ? 'DEFAULT (RYO)' : FIGHTERS[id].name,
      base: hex(base), hot: hex(hot), core: hex(core), deep: hex(deep),
      rgb: base, hotRgb: hot, coreRgb: core, deepRgb: deep,
      look: { glow: T.glow, flame: T.flame, width: T.width, embers: T.embers, sparks: T.sparks, corona: T.corona, core: T.core, name: T.name }
    };
  }

  function requirementText(fighterId, tier) {
    var id = normId(fighterId);
    if (!FIGHTERS[id] || !tier) return 'DEFAULT · RYO\'S CLASSIC FIRE — unlock a fighter colour at Spirit Conditioning I + that fighter 3★';
    var n = TIER_STARS[tier], rom = ['', 'I', 'II', 'III'][tier];
    return 'TIER ' + rom + ' · ' + FIGHTERS[id].name + ' — SPIRIT CONDITIONING ' + rom + ' (' + n + '★ POOLED) + ' + FIGHTERS[id].name + ' ' + n + '★';
  }

  /* ---------------- optional ready-made renderer (cached sprites) ---------------- */
  var cache = {};
  function mkCv(w, h) { var c = root.document.createElement('canvas'); c.width = Math.max(2, Math.ceil(w)); c.height = Math.max(2, Math.ceil(h)); return c; }
  /* flame tongue sprite: base at bottom centre, fading upward (same construction as P2_CHG flameSprite) */
  function flameSprite(pal, W, H) {
    var key = 'f|' + pal.base + '|' + Math.round(W) + '|' + Math.round(H);
    if (cache[key]) return cache[key];
    var c = mkCv(W, H), x = c.getContext('2d'), C = pal.rgb, K = pal.hotRgb;
    function tongue(w, h, col0, col1) {
      var g = x.createLinearGradient(0, H, 0, H - h);
      g.addColorStop(0, col0); g.addColorStop(0.45, col1); g.addColorStop(1, rgba(C, 0));
      x.fillStyle = g; x.beginPath(); x.moveTo(W / 2 - w / 2, H);
      x.bezierCurveTo(W / 2 - w * 0.62, H - h * 0.45, W / 2 - w * 0.12, H - h * 0.7, W / 2, H - h);
      x.bezierCurveTo(W / 2 + w * 0.12, H - h * 0.7, W / 2 + w * 0.62, H - h * 0.45, W / 2 + w / 2, H);
      x.closePath(); x.fill();
    }
    tongue(W, H, rgba(C, 0.22), rgba(C, 0.1));
    tongue(W * 0.86, H * 0.94, rgba(C, 0.42), rgba(C, 0.24));
    tongue(W * 0.55, H * 0.72, rgba(K, 0.62), rgba(C, 0.36));
    tongue(W * 0.26, H * 0.4, 'rgba(255,255,255,0.6)', rgba(K, 0.3));
    cache[key] = c; return c;
  }
  function glowSprite(pal, R, kind) {
    var key = 'g|' + kind + '|' + pal.base + '|' + Math.round(R);
    if (cache[key]) return cache[key];
    var c = mkCv(R * 2, R * 2), x = c.getContext('2d'), g = x.createRadialGradient(R, R, 0, R, R, R);
    if (kind === 'dot') { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, rgba(pal.hotRgb, 0.9)); g.addColorStop(1, rgba(pal.rgb, 0)); }
    else { g.addColorStop(0, rgba(pal.coreRgb, 0.85)); g.addColorStop(0.3, rgba(pal.hotRgb, 0.55)); g.addColorStop(0.65, rgba(pal.rgb, 0.25)); g.addColorStop(1, rgba(pal.rgb, 0)); }
    x.fillStyle = g; x.fillRect(0, 0, R * 2, R * 2);
    cache[key] = c; return c;
  }
  function coronaSprite(pal, R) {
    var key = 'c|' + pal.base + '|' + Math.round(R);
    if (cache[key]) return cache[key];
    var c = mkCv(R * 2, R * 2.3), x = c.getContext('2d');
    x.translate(R, R * 1.15); x.scale(1, 1.15);
    var g = x.createRadialGradient(0, 0, R * 0.55, 0, 0, R);
    g.addColorStop(0, rgba(pal.rgb, 0)); g.addColorStop(0.7, rgba(pal.rgb, 0.42)); g.addColorStop(0.86, rgba(pal.hotRgb, 0.5)); g.addColorStop(1, rgba(pal.rgb, 0));
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, Math.PI * 2); x.fill();
    cache[key] = c; return c;
  }

  /* deterministic pseudo-random per particle index */
  function pr(i, k) { var v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }

  /**
   * drawAura(g, o) — draws Ryo's aura for one context. Call BEFORE the sprite for the body aura (behind),
   * and again with o.front = true AFTER the sprite for embers / sparks / fist flames in front.
   *   o.ctx     'charge' | 'ember' | 'overworld'
   *   o.tier    0..3 (0 = classic look at tier-I strength)
   *   o.pal     palette from getRyoAuraPalette
   *   o.x, o.y  feet centre of Ryo (canvas px)      o.h  Ryo's drawn height (px)
   *   o.t       time in seconds
   *   o.fistX, o.fistY  leading fist position (ember / overworld); defaults derived from x,y,h
   *   o.stack   2 or 3 for the Battle Charge Energy stack (default 3)
   */
  function drawAura(g, o) {
    var pal = o.pal || getRyoAuraPalette(DEFAULT_ID, 0);
    var tier = Math.max(0, Math.min(3, o.tier | 0));
    var L = TIERS[tier], t = o.t || 0, h = o.h, x = o.x, y = o.y;
    var kind = o.ctx || 'charge';
    var flick = 0.5 + 0.5 * Math.sin(t * 17.3) * 0.6 + 0.4 * Math.sin(t * 9.1 + 1.3);
    g.save();
    g.globalCompositeOperation = 'lighter';
    if (kind === 'charge') {
      var stack3 = (o.stack || 3) >= 3;
      if (!o.front) {
        /* corona (tier III) behind everything */
        if (L.corona > 0) {
          var cr = h * 0.66 * (1 + 0.03 * Math.sin(t * 5.2)), cs = coronaSprite(pal, h * 0.66);
          g.globalAlpha = Math.min(1, 0.85 * L.corona * (0.85 + 0.15 * flick));
          g.drawImage(cs, x - cr, y - h * 0.52 - cr * 1.15, cr * 2, cr * 2.3);
        }
        /* body glow */
        var gr = h * (0.62 + 0.08 * tier), gs = glowSprite(pal, gr, 'glow');
        g.globalAlpha = Math.min(1, 0.55 * L.glow);
        g.drawImage(gs, x - gr, y - h * 0.5 - gr, gr * 2, gr * 2);
        /* rising flame columns on both sides + centre, like the live ember aura */
        var fh = h * (stack3 ? 1.08 : 0.8) * L.flame, fw = h * (stack3 ? 0.62 : 0.5) * L.width;
        var fs = flameSprite(pal, fw, fh);
        var n1 = Math.sin(t * 17.3) * 0.5 + Math.sin(t * 9.1 + 1.3) * 0.5, n2 = Math.sin(t * 13.7 + 2.1) * 0.5 + Math.sin(t * 6.3) * 0.5;
        var cols = tier >= 2 ? [-0.3, 0.3, 0] : [-0.22, 0.22];
        for (var i = 0; i < cols.length; i++) {
          var side = cols[i], k = side === 0 ? 1 : 0.86;
          var hh = fh * k * (1 + 0.06 * (i % 2 ? n2 : n1)), ww = fw * (side === 0 ? 0.9 : 0.7);
          g.globalAlpha = Math.min(1, (side === 0 ? 0.75 : 0.9) * (0.75 + 0.25 * L.glow) * (0.86 + 0.14 * (i % 2 ? n2 : n1)));
          g.drawImage(fs, x + side * h * 1.0 * 0.5 - ww / 2 + (i % 2 ? n2 : n1) * h * 0.012, y + h * 0.03 - hh, ww, hh);
        }
        /* feet pool */
        var pr2 = h * 0.42, ps = glowSprite(pal, pr2, 'glow');
        g.globalAlpha = Math.min(1, 0.5 * L.glow);
        g.save(); g.translate(x, y + h * 0.01); g.scale(1.25, 0.32); g.drawImage(ps, -pr2, -pr2, pr2 * 2, pr2 * 2); g.restore();
      } else {
        drawParticles(g, pal, L, t, x, y, h, tier);
      }
    } else if (kind === 'ember') {
      var fx = o.fistX != null ? o.fistX : x - h * 0.30, fy = o.fistY != null ? o.fistY : y - h * 0.46;
      if (!o.front) {
        if (L.corona > 0) {
          var cr2 = h * 0.62, cs2 = coronaSprite(pal, cr2);
          g.globalAlpha = Math.min(1, 0.7 * L.corona * (0.85 + 0.15 * flick));
          g.drawImage(cs2, x - cr2, y - h * 0.52 - cr2 * 1.15, cr2 * 2, cr2 * 2.3);
        }
        /* charge glow gathered around the fist + faint body heat */
        var bg = h * 0.5, bgs = glowSprite(pal, bg, 'glow');
        g.globalAlpha = Math.min(1, 0.32 * L.glow); g.drawImage(bgs, x - bg, y - h * 0.55 - bg, bg * 2, bg * 2);
        var R = h * (0.2 + 0.05 * tier) * (0.94 + 0.06 * flick), gsp = glowSprite(pal, R * 1.6, 'glow');
        g.globalAlpha = Math.min(1, 0.9 * Math.min(1.2, L.glow)); g.drawImage(gsp, fx - R * 1.6, fy - R * 1.6, R * 3.2, R * 3.2);
      } else {
        /* fire burst: flame tongues licking up from the fist */
        var burst = 0.5 + 0.5 * Math.sin(t * 6.0); /* charge pulse */
        var bfh = h * (0.26 + 0.07 * tier) * (0.9 + 0.18 * burst), bfw = h * (0.17 + 0.03 * tier) * L.width;
        var bfs = flameSprite(pal, bfw, bfh);
        for (var b = -1; b <= 1; b++) {
          var sc = b === 0 ? 1 : 0.72, rot = b * 0.42;
          g.save(); g.translate(fx, fy + h * 0.035); g.rotate(rot + 0.05 * Math.sin(t * 11 + b));
          g.globalAlpha = Math.min(1, (b === 0 ? 0.95 : 0.75) * (0.8 + 0.2 * L.glow));
          g.drawImage(bfs, -bfw * sc / 2, -bfh * sc, bfw * sc, bfh * sc);
          g.restore();
        }
        var core = h * 0.07 * (1 + 0.12 * tier), cds = glowSprite(pal, core * 1.5, 'dot');
        g.globalAlpha = 0.95; g.drawImage(cds, fx - core * 1.5, fy - core * 1.5, core * 3, core * 3);
        drawParticles(g, pal, L, t, fx, fy + h * 0.04, h * 0.8, tier, true);
      }
    } else { /* overworld fire fist: cel flame at the leading hand */
      var ox = o.fistX != null ? o.fistX : x + h * 0.17, oy = o.fistY != null ? o.fistY : y - h * 0.47;
      if (!o.front) {
        if (L.corona > 0) {
          var cr3 = h * 0.6, cs3 = coronaSprite(pal, cr3);
          g.globalAlpha = Math.min(1, 0.6 * L.corona * (0.85 + 0.15 * flick));
          g.drawImage(cs3, x - cr3, y - h * 0.52 - cr3 * 1.15, cr3 * 2, cr3 * 2.3);
        }
        if (tier >= 2) {
          var hg = h * (tier >= 3 ? 0.42 : 0.32), hgs = glowSprite(pal, hg, 'glow');
          g.globalAlpha = Math.min(1, 0.35 * L.glow); g.drawImage(hgs, ox - hg, oy - hg, hg * 2, hg * 2);
        }
      } else {
        var step = Math.floor(t / 0.16) % 2; /* live .ffist steps(2) flicker */
        var sx = step ? 0.88 : 1, sy = step ? 1.14 : 1, dy = step ? -h * 0.012 : 0;
        var ofh = h * (0.2 + 0.045 * tier) * sy, ofw = h * (0.15 + 0.02 * tier) * sx * L.width;
        var R2 = h * (0.13 + 0.035 * tier), gs2 = glowSprite(pal, R2, 'glow');
        g.globalAlpha = Math.min(1, 0.85 * Math.min(1.2, L.glow)); g.drawImage(gs2, ox - R2, oy - R2, R2 * 2, R2 * 2);
        var ofs = flameSprite(pal, ofw, ofh);
        g.globalAlpha = 0.95; g.drawImage(ofs, ox - ofw / 2, oy + h * 0.05 + dy - ofh, ofw, ofh);
        if (tier >= 2) {
          for (var q = -1; q <= 1; q += 2) {
            g.save(); g.translate(ox, oy + h * 0.05 + dy); g.rotate(q * 0.5);
            g.globalAlpha = 0.7; g.drawImage(ofs, -ofw * 0.35, -ofh * 0.62, ofw * 0.7, ofh * 0.62); g.restore();
          }
        }
        drawParticles(g, pal, L, t, ox, oy + h * 0.03, h * 0.7, tier, true);
      }
    }
    g.restore();
  }

  function drawParticles(g, pal, L, t, x, y, h, tier, fromFist) {
    var dot = glowSprite(pal, 4, 'dot');
    var n = L.embers;
    for (var i = 0; i < n; i++) {
      var life = 0.9 + pr(i, 1) * (tier >= 3 ? 0.8 : 0.5);
      var u = ((t / life) + pr(i, 2)) % 1;
      var spread = fromFist ? 0.16 : 0.36;
      var px = x + (pr(i, 3) - 0.5) * h * spread * 2 + Math.sin(t * 3 + i) * h * 0.03;
      var py = y - pr(i, 4) * h * 0.1 - u * h * (fromFist ? 0.55 : 1.05) * (tier >= 2 ? 1 : 0.8);
      var a = (u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85) * 0.95;
      var r = h * (0.012 + pr(i, 5) * 0.012) * 2.4 * (tier >= 3 ? 1.2 : 1);
      g.globalAlpha = a; g.drawImage(dot, px - r, py - r, r * 2, r * 2);
    }
    /* tier III crackling sparks: short bright streaks that jitter */
    var m = L.sparks;
    if (m) {
      g.lineCap = 'round';
      for (var j = 0; j < m; j++) {
        var ph = ((t * (1.6 + pr(j, 6))) + pr(j, 7)) % 1;
        if (ph > 0.45) continue;
        var ang = pr(j, 8) * Math.PI * 2 + Math.floor(t * 12 + j) * 0.7;
        var rad = h * (fromFist ? 0.12 + pr(j, 9) * 0.16 : 0.3 + pr(j, 9) * 0.22);
        var sx0 = x + Math.cos(ang) * rad * (fromFist ? 1 : 0.9), sy0 = y - (fromFist ? 0 : h * 0.5) + Math.sin(ang) * rad * 1.1;
        var len = h * (0.05 + pr(j, 10) * 0.05);
        var fade = 1 - ph / 0.45;
        g.globalAlpha = fade;
        g.strokeStyle = rgba(pal.hotRgb, 0.55); g.lineWidth = Math.max(2, h * 0.022);
        g.beginPath(); g.moveTo(sx0, sy0); g.lineTo(sx0 + Math.cos(ang) * len, sy0 + Math.sin(ang) * len); g.stroke();
        g.strokeStyle = '#FFFFFF'; g.lineWidth = Math.max(1, h * 0.009);
        g.beginPath(); g.moveTo(sx0, sy0); g.lineTo(sx0 + Math.cos(ang) * len, sy0 + Math.sin(ang) * len); g.stroke();
      }
    }
  }

  root.FFF_RYO_AURA = {
    VERSION: 'v8-wave2',
    FIGHTERS: FIGHTERS,
    FIGHTER_IDS: ['shon', 'magnus', 'lucien', 'genzo', 'raven', 'reika'],
    DEFAULT_COLOR: DEFAULT_COLOR,
    TIER_STARS: TIER_STARS,
    CONTEXTS: ['charge', 'ember', 'overworld'],
    getRyoAuraTier: getRyoAuraTier,
    getRyoAuraPalette: getRyoAuraPalette,
    condLevelFromPooled: condLevelFromPooled,
    requirementText: requirementText,
    drawAura: drawAura
  };
})(typeof window !== 'undefined' ? window : this);
