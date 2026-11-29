/* v6.5.67 FFF_HA: one shared enemy-count rule for every scripted Chapter 2 fight, plus the hotel ambush design (Erik t781u / t783u).
 *  - Count by Difficulty (ST.set.foeStr): Weaker / Normal = 1 enemy, Stronger = 2, Strongest = 3. HA.n() is the one source; HA.fit() sizes an id list.
 *  - How it reaches the fights (all through wrappers, no new loops):
 *      1. the pull (FFF_HP, hp.js): an engagement takes the man you hit + the nearest N-1 men of his crew (street crews, base door groups, patrols,
 *         turf crews, west street, Wagashi, hotel door, west wall);
 *      2. fight(): any Ch2 gang fight (not a boss, spar, lesson or Club Kitsune fight, named lieutenants are never touched) whose group is not N men
 *         is cut to N (extra men who are on the street stay there for the next fight; scripted stand-in men are dropped) or, for a crew / event of 2+,
 *         filled to N (a 2-man crew on Strongest = 3). The round-3 "join in" extra is dropped: the count is exactly N;
 *      3. the guard crews (hotel door, west wall) field 1 guard on Normal (crewSync in the NQ module pre-marks the absent second guard as down).
 *  - Ambush (hotel door / west wall guards): a hit from behind (outside the guard's notice cone, the existing ambSide test) also gives the free first
 *    turn ("Drop on them"); the guards turn from the front (FFF_HP turnTick) and never pull each other; Aoi says it once (replaces the "walk up to take it" line there).
 *  - Kaneda's door trio (Erik t803u): an engagement of the doorman + 2 guards is never trimmed (a named lieutenant is in the group, so the count rule does not touch it: both
 *    guards are always there). It had 6 HP each because a 3-man group with no ctx.toughHp / mini gets Ch1's GROUP3_HP = 6: ctx.hpFoes now sets Kaneda to 40 (lieutenant L5 on the GGD-140 table, like
 *    Ch2's Kaji / Sada lieutenants) and the guards by Difficulty (HA.doorHp). The lone base door guard of Kitsune-no-Yu stays hidden while the wall / door quests run (he is part of the trio).
 * Wraps only; the hint rides c2Frame at 1 Hz (no new rAF / interval). */
(function (root) {
  try {
  if (typeof c2S !== 'function' || typeof fight !== 'function' || typeof G38T === 'undefined' || typeof ambFx !== 'function') { try { ev('world:ha:skip'); } catch (e0) {} return; }
  var HA = root.FFF_HA = { v: 1, trimmed: 0, padded: 0, last: null, back: null };
  function town() { try { return typeof chN === 'function' && chN() === 2 && typeof c2Room === 'function' && c2Room() === 'town'; } catch (e) { return false; } }
  function foeKey() { var u = root.FFF_UI; return (u && u.ST && u.ST.set && u.ST.set.foeStr) || 'normal'; }
  HA.n = function () { var k = foeKey(); return k === 'max' ? 3 : k === 'strong' ? 2 : 1; };
  HA.fit = function (ids) { ids = (ids || []).slice(); var n = HA.n(); if (!ids.length) return ids; if (ids.length > n) return ids.slice(0, n); while (ids.length < n) ids.push(ids[ids.length - 1]); return ids; };
  /* the scripted gang fights this rule covers: Ch2 world fights of plain gang men only (a named lieutenant / boss in the group = untouched) */
  var NOCTX = ['c2spar', 'matspar', 'c2lesson', 'c2boss', 'c2lm', 'c2sparr'];
  function isGen(id) { return !!(G38T.FAC && G38T.FAC[id]); }
  function liveKey(k) { return (W.dgF || []).some(function (o) { return o && o.key === k && o.s && o.s.el && o.s.el.parentNode; }); }
  function covered(grp, boss, ctx) {
    if (boss || !ctx || ctx.dg !== 'c2' || !grp || !grp.length || !town()) return false;
    for (var i = 0; i < NOCTX.length; i++) if (ctx[NOCTX[i]]) return false;
    if (Object.keys(ctx).some(function (k) { return /^ck/.test(k); })) return false;
    return grp.every(isGen); }
  HA.covered = covered;
  function crewTotal(ctx, g) { var c = null, k = String(ctx.dgk || '').replace(/_\d+$/, ''); try { c = typeof c2Crew === 'function' ? c2Crew(k) : null; } catch (e) {} return c && c.ids ? c.ids.length : g.length; }
  /* ---- the count: fight() ---- */
  var f0 = fight;
  fight = function (grp, boss, ctx) {
    try { if (covered(grp, boss, ctx)) {
      var n = HA.n(), g = grp.slice(), was = g.length, ks = (ctx.dgks || (ctx.dgk ? [ctx.dgk] : [])).slice();
      if (g.length > n) {
        g = g.slice(0, n); ctx.dgks = ks.filter(function (k, i) { return i < n || !liveKey(k); }); /* men still standing on the street stay for the next fight; stand-in men go */
        if (ctx.c2pos) ctx.c2pos = ctx.c2pos.slice(0, n); HA.trimmed++; }
      else if (g.length < n && g.length >= 2 && crewTotal(ctx, g) < n) { while (g.length < n) g.push(g[g.length - 1]); HA.padded++; }
      if (g.length !== was) ev('world:ha:count:' + (ctx.dgk || '?') + ':' + was + '>' + g.length);
      if (ctx.joinIn && isGen(ctx.joinIn.id)) { delete ctx.joinIn; ev('world:ha:nojoin:' + (ctx.dgk || '?')); }
      var gk = String(ctx.dgk || '').replace(/_\d+$/, '');
      if (/^nq_[cp]\d$/.test(gk) && HA.back && performance.now() - HA.back.t < 9000 && HA.back.crew === gk) { ctx.freeOpen = 1; HA.back = null; ev('world:ha:backopen:' + gk); }
      HA.last = { n: g.length, from: was, dgk: ctx.dgk || null };
      grp = g; } } catch (e) { try { ev('world:ha:err:fight:' + (e && e.message)); } catch (e1) {} }
    return f0.apply(this, [grp, boss, ctx].concat([].slice.call(arguments, 3))); };
  /* ---- the ambush: a hit from behind a hotel / wall guard gets the free first turn ---- */
  var hq = null, as0 = ambStrike; ambStrike = function (q) { var p = hq; hq = q; try { return as0.apply(this, arguments); } finally { hq = p; } };
  var fx0 = ambFx; ambFx = function (side) { var r = fx0.apply(this, arguments);
    try { var q = hq; if (q && side === 'back' && q.crew && /^nq_[cp]\d$/.test(String(q.crew))) { HA.back = { t: performance.now(), crew: q.crew }; ev('world:ha:back:' + q.key); } } catch (e) {} return r; };
  /* ---- the one-time hint (replaces the QS "walk up to take it" line for the guard crews) ---- */
  var HINT = [['aoi', 'They\u2019re all watching the street. Come at them from behind, along the wall, and the first hit is ours.'], ['aoi', 'Walk up from the front and they turn around. Keep your distance between crews.']];
  var cm0 = typeof comment === 'function' ? comment : null;
  if (cm0) comment = function (lines) { try {
      var s = lines && lines[0] && lines[0][1], r = W.ryo;
      if (typeof s === 'string' && /holding the corner/.test(s) && r && (W.dgF || []).some(function (f) { return f && /^nq_[cp]\d$/.test(String(f.crew)) && f.s && Math.hypot(f.s.x - r.x, f.s.y - r.y) < 320; })) {
        var e = c2S().e || (c2S().e = {}); if (e.haHint) return; e.haHint = 1; try { save(); } catch (e2) {} lines = HINT; ev('world:ha:hint'); } } catch (e) {}
    return cm0.apply(this, [lines].concat([].slice.call(arguments, 1))); };

  /* ---- Kaneda's door trio: per-man HP by Difficulty ---- */
  /* anchors = the GGD-140 table at L5 on Normal (lieutenant 40, trio man 12; FFF_HPC reads its own levels when that module is merged); difficulty steps x0.8 / 1 / 1.1 / 1.2 so Stronger sits between Normal and Strongest */
  HA.doorHp = function () { var k = foeKey(), m = k === 'weak' ? 0.8 : k === 'max' ? 1.2 : k === 'strong' ? 1.1 : 1, lt = 40, tr = 12, H = root.FFF_HPC;
    try { if (H && H.hpOf) { var lv = H.lv({}); lt = H.hpOf('lt', lv); tr = H.hpOf('trio', lv); } } catch (e) {}
    return [Math.round(lt * m), Math.round(tr * m), Math.round(tr * m)]; };
  var f1 = fight;
  fight = function (grp, boss, ctx) { try { if (!boss && ctx && ctx.dg === 'c2' && grp && grp[0] === 'c2_doorman' && /^nq_d_/.test(String(ctx.dgk || ''))) { ctx.hpFoes = HA.doorHp().slice(0, grp.length); ev('world:ha:door:' + ctx.hpFoes.join('-')); } } catch (e) {}
    return f1.apply(this, arguments); };
  var U = root.FFF_UI;
  if (U && typeof U.startMatch === 'function') { var sm0 = U.startMatch; U.startMatch = function (me, story) { var r = sm0.apply(this, arguments);
      try { var hf = story && story.ctx && story.ctx.hpFoes, b = U.ST && U.ST.b; if (hf && b && b.grp) { var AM = story.ctx.amb;
        b.grp.forEach(function (s, i) { if (!hf[i]) return; s.max = hf[i]; s.hp = AM && AM.k ? Math.max(1, Math.round(hf[i] * AM.k)) : hf[i]; }); try { if (U.render) U.render(false); } catch (eR) {} /* the bars were drawn with the old numbers */ ev('match:ha:hp:' + b.grp.map(function (s) { return s.hp + '/' + s.max; }).join(',')); } } catch (e) { try { ev('world:ha:err:hp:' + (e && e.message)); } catch (e1) {} }
      return r; }; }
  /* ---- the lone Kitsune-no-Yu door guard stays out of sight during the wall / door quests: he is inside with Kaneda until the door scene brings all three out ---- */
  var gAcc = 0, fr0 = typeof c2Frame === 'function' ? c2Frame : null;
  if (fr0) c2Frame = function (dt) { var r = fr0.apply(this, arguments);
    try { gAcc += dt || 0; if (gAcc >= 1) { gAcc = 0; if (town() && W.c2baseGuards && W.c2baseGuards.sento && W.c2baseGuards.sento.el) { var S = c2S(), q = S.q || {}, e = S.e || {};
        var qa = function (id) { return q[id] != null && q[id] !== 9; };
        if ((qa('cq2_nq_paint') || qa('cq2_nq_door')) && !e.guardGone_sento && W.c2baseGuards.sento.el.style.visibility !== 'hidden') { W.c2baseGuards.sento.el.style.visibility = 'hidden'; ev('world:ha:guardhide'); } } } } catch (e) {}
    return r; };
  ev('world:ha:ready');
  } catch (eH) { try { ev('world:ha:err:init:' + (eH && eH.message)); } catch (e2) {} }
})(window);
