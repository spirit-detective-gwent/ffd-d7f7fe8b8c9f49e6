/* ===================== v6.5.40 batch 8: Chapter 1 crowds, plan C =====================
   Plan: /workspace/ch1-encounters/plan_c/PLAN.md
   Mutates the plan B C1E already in the v6.5.39 base: 32 s ambush gap and patrol return,
   eight groups of 5 with activities, only two loaded (by next open base), -2 HP on
   Lv 4-5 groups of 5, student thank-you + ¥8 after a bullying win, tags that stay. */
(function () {
  if (typeof C1E === 'undefined' || typeof g38Ch1 !== 'function') { ev('world:c1c:skip'); return; }

  C1E.AMB_GAP = 32;
  C1E.RESPAWN.PT = 32;
  C1E.LIVE = 13;
  C1E.GROUPS = [
    { id: 'G1', n: 3, at: [820, 2640], zone: null, nm: 'Library south mouth', act: 'tag', wall: 'library', face: Math.PI, tagAt: [760, 2580] },
    { id: 'G2', n: 3, at: [2000, 3600], zone: null, nm: 'Gate Plaza bikes', act: 'bikes', face: Math.PI },
    { id: 'G3', n: 3, at: [1720, 1690], zone: null, nm: 'Courtyard east', act: 'bully', face: 0, stu: 'hina' },
    { id: 'G4', n: 3, at: [3120, 2400], zone: null, nm: 'East Gate south', act: 'bully', face: -Math.PI / 2, stu: 'mio' },
    { id: 'G5', n: 3, at: [3640, 1080], zone: 'mb_art', nm: 'Art Road', act: 'tag', wall: 'artwing', face: -Math.PI / 2, tagAt: [3640, 1000] },
    { id: 'G6', n: 3, at: [4440, 2880], zone: 'mb_field', nm: 'Science yard south', act: 'tag', wall: 'science', face: -Math.PI / 2, tagAt: [4440, 2800] },
    { id: 'G7', n: 3, at: [3620, 3140], zone: 'mb_field', nm: 'Storehouse dumpster', act: 'dumpster', face: Math.PI / 2 },
    { id: 'G8', n: 3, at: [350, 3650], zone: 'mb_cafe', nm: 'Back Lot', act: 'bully', face: 0, stu: 'cafe_stu' }
  ];
  C1E.PAIR = { mb_lib: ['G1', 'G2'], mb_art: ['G4', 'G5'], mb_cafe: ['G8', 'G2'], mb_field: ['G6', 'G7'], gouki: ['G3', 'G4'] };
  C1E.TAG_FADE = { G1: 'mb_lib', G5: 'mb_art', G6: 'mb_field' };

  /* rebuild PACK_DEF from the new groups (the plan B forEach already ran on the old list) */
  if (typeof PACK_DEF !== 'undefined') {
    var kept = PACK_DEF.filter(function (d) { return d.id === 'PT'; });
    PACK_DEF.length = 0;
    if (kept[0]) PACK_DEF.push(kept[0]);
    else PACK_DEF.push({ id: 'PT', n: 3, kind: 'path', patrol: 1, pts: C1E.LOOP.concat([C1E.LOOP[0]]) });
    C1E.GROUPS.forEach(function (G) { PACK_DEF.push({ id: G.id, n: G.n, kind: 'talk', fixed: 1, after: 'nurse', pts: [G.at], act: G.act }); });
  }

  function c1cNext() {
    var order = ['mb_lib', 'mb_art', 'mb_cafe', 'mb_field'], i;
    for (i = 0; i < order.length; i++) if (typeof beaten === 'function' && !beaten(order[i])) return order[i];
    return 'gouki';
  }
  function c1cActive() { return (C1E.PAIR[c1cNext()] || C1E.PAIR.gouki).slice(); }
  function c1cGroup(id) { return C1E.GROUPS.find(function (g) { return g.id === id; }); }
  function c1cLiveN() {
    var n = 0;
    (W.roam || []).forEach(function (q) { if (q && q.s && (q.pack === 'PT' || /^(G[1-8]|S_[A-Z0-9]+)$/.test(q.pack || ''))) n++; });
    return n;
  }

  /* ---- spawn a group in its activity pose, plus a student for bullying ---- */
  var c1cOff = {
    tag: [[-28, 4], [-6, 22], [18, 10], [36, 28], [8, 48]],
    bully: [[-34, -6], [34, -4], [-28, 36], [30, 38], [0, 52]],
    bikes: [[-30, 0], [8, 18], [36, 8], [-16, 36], [22, 44]],
    dumpster: [[-24, 8], [20, 0], [36, 24], [-32, 32], [8, 46]]
  };
  function c1cSpawnGroup(G) {
    var lv = c1eGroupLv(G), ids = ['bully1', 'bully2', 'bully3', 'bully4'], grp = { id: G.id, mem: [], act: G.act }, offs = c1cOff[G.act] || c1cOff.tag, fa0 = G.face != null ? G.face : 0;
    for (var i = 0; i < G.n; i++) {
      var off = offs[i] || offs[0], x = G.at[0] + off[0], y = G.at[1] + off[1];
      if (!walkableAt(x, y)) { x = G.at[0]; y = G.at[1] + i * 18; }
      var fa = fa0;
      if (G.act === 'bully') fa = Math.atan2(G.at[1] - y, G.at[0] - x);
      var q = packMember(ids[i % 4], x, y, { pack: G.id, st: 'talk', fa: fa, lv: lv });
      q.talk = 1; q.fixed = 1; q.fa0 = fa; q.s.flip = Math.cos(fa) < 0; q.flip0 = q.s.flip; q.grpO = grp; q.act = G.act;
      grp.mem.push(q); waddle(q.s, 0, fa);
    }
    if (G.act === 'bully') c1cSpawnStu(G, grp);
    ev('world:c1e:group:spawn:' + G.id + ':' + G.n + ':lv' + lv + ':' + (G.act || 'talk'));
  }
  function c1cSpawnStu(G, grp) {
    /* stuSprite0 -> intSprite pushes onto W.ints, which is only created inside a room.
       On the grounds that throws and the student never appears. Use the same outdoor
       sprite() + walk/cower sheets the hall kids already have. */
    try {
      var want = (G && G.stu) || 'cafe_stu', ids = [want, 'cafe_stu', 'art_stu', 'hina', 'mio', 'kenta', 'yuto'], pick = null, i, s, cow;
      for (i = 0; i < ids.length; i++) if (IMG[ids[i] + '_map']) { pick = ids[i]; break; }
      if (!pick || typeof sprite !== 'function') { ev('world:c1c:err:stu:noimg'); return; }
      s = sprite(pick + '_map', false);
      if (!s || !s.el) { ev('world:c1c:err:stu:sprite'); return; }
      s.src = pick + '_map'; s.x = G.at[0]; s.y = G.at[1] + 8; s.c1cStu = G.id; s.id = pick;
      s.el.classList.add('hstu'); s.el.dataset.npc = pick; s.el.dataset.cel = '1'; s.el.style.pointerEvents = 'none';
      if (IMG[pick + '_walk']) { s.bw = pick + '_walk'; s.sheet = pick + '_walk'; }
      if (typeof place === 'function') place(s, 0);
      cow = pick + '_cower';
      if (IMG[cow] && typeof celLoop === 'function') celLoop(s, cow, 0, { ms: 240 });
      else if (typeof waddle === 'function') waddle(s, 0, Math.PI / 2);
      W.c1cStu = W.c1cStu || {}; W.c1cStu[G.id] = s;
      ev('world:c1c:stu:spawn:' + G.id + ':' + pick);
    } catch (eS) { ev('world:c1c:err:stu'); }
  }
  function c1cDropStu(id) {
    try {
      var s = W.c1cStu && W.c1cStu[id];
      if (s) { if (s.el && s.el.parentNode) s.el.remove(); if (W.intStu) W.intStu = W.intStu.filter(function (q) { return q !== s; }); delete W.c1cStu[id]; }
    } catch (eD) {}
  }

  /* only the two active groups load; cap live bodies at 13 */
  function c1cGroupsTick() {
    var r = W.ryo; if (typeof nurseDone === 'function' && !nurseDone()) return;
    var active = c1cActive(), i, G, B, d;
    C1E.GROUPS.forEach(function (g) {
      if (active.indexOf(g.id) >= 0) return;
      c1eBodies(g.id).forEach(dropPack); c1cDropStu(g.id);
    });
    for (i = 0; i < active.length; i++) {
      G = c1cGroup(active[i]); if (!G) continue;
      B = c1eBodies(G.id); d = Math.hypot(r.x - G.at[0], r.y - G.at[1]);
      if (B.length) {
        if (d > C1E.AWAY_R && !visible(G.at[0], G.at[1], 80) && !B.some(function (q) { return q.st === 'force' || W.waveQ && W.waveQ.next && W.waveQ.next.indexOf(q) >= 0; })) {
          B.forEach(dropPack); c1cDropStu(G.id);
        }
        continue;
      }
      if (c1eIsDown(G.id) || d >= C1E.SPAWN_R || visSpawn(G.at[0], G.at[1], 80)) continue;
      if (typeof inEnergyBan === 'function' && inEnergyBan(G.at[0], G.at[1])) continue;
      if (c1cLiveN() + G.n > C1E.LIVE) continue;
      if (typeof packBodies === 'function' && packBodies('path').length + G.n > (typeof PACK_CAP === 'number' ? PACK_CAP : 20)) continue;
      c1cSpawnGroup(G);
    }
  }
  c1eGroupsTick = c1cGroupsTick;
  c1eSpawnGroup = c1cSpawnGroup;
  var c1cSP0 = typeof c1eSpawnPatrol === 'function' ? c1eSpawnPatrol : null;
  if (c1cSP0) c1eSpawnPatrol = function (V) {
    var n = (typeof packLvAt === 'function' && packLvAt(V.x, V.y) >= 4) ? 2 : 3;
    if (c1cLiveN() + n > C1E.LIVE) { ev('world:c1c:cap:patrol'); return; }
    return c1cSP0.apply(this, arguments);
  };

  /* walk-up still starts the fight; keep the existing c1eWalkUpTick / c1eStart */

  /* -2 HP per man on a group of 5 at gang Lv 4-5 */
  var c1cOH = typeof outPairHp === 'function' ? outPairHp : null;
  if (c1cOH) outPairHp = function (n, lv) {
    var h = c1cOH.apply(this, arguments);
    if (W.c1c5 && (lv | 0) >= 4) return Math.max(1, h - 2);
    return h;
  };
  var c1cPF = g38PackFight;
  g38PackFight = function (q, extra) {
    var k = q && q.grpO ? q.grpO.id : q && q.pack, G = k && c1cGroup(k);
    W.c1c5 = !!(G && G.n >= 5);
    return c1cPF.apply(this, arguments);
  };

  /* after a bullying win: thank-you, run off, ¥8. Tags stay. */
  var c1cBack = back;
  back = function (win, st) {
    var k = W.c1eF, G = k && c1cGroup(k), r = c1cBack.apply(this, arguments);
    try {
      if (k && win && st && !st.escaped && G && !W.waveGo) {
        if (G.act === 'bully') c1cRescue(G);
        else c1cDropStu(k);
        if (G.act === 'tag') c1cPaintTag(G);
      }
    } catch (eR) { ev('world:c1c:err:back'); }
    if (!W.waveGo) W.c1c5 = 0;
    return r;
  };
  function c1cRescue(G) {
    try {
      SAVE.items = (SAVE.items | 0) + 8; if (typeof hud === 'function') hud(); if (typeof save === 'function') save();
      ev('world:c1c:yen:8:' + G.id); W.c1cYen = { id: G.id, n: 8, items: SAVE.items }; try { if (root.__evs) root.__evs.push('world:c1c:yen:8:' + G.id); } catch (eY2) {}
      if (typeof toast === 'function') setTimeout(function () { toast('\u00a58'); }, 400);
      if (typeof comment === 'function') comment('Th-thanks!');
      var s = W.c1cStu && W.c1cStu[G.id];
      if (s) {
        if (typeof celLoopOff === 'function') celLoopOff(s);
        if (typeof waddle === 'function') waddle(s, 0, Math.PI / 2);
        var tx = s.x + (Math.random() < 0.5 ? -220 : 220), ty = s.y + 80;
        if (typeof actTo === 'function') actTo(s, tx, ty, 70, function () { c1cDropStu(G.id); });
        else setTimeout(function () { c1cDropStu(G.id); }, 1200);
      }
    } catch (eY) { ev('world:c1c:err:rescue'); }
  }

  /* handmade tag overlay, stays until the zone's base is beaten */
  W.c1cTags = W.c1cTags || {};
  function c1cTagData(variant) {
    var c = document.createElement('canvas'); c.width = 78; c.height = 52;
    var g = c.getContext('2d');
    g.fillStyle = 'rgba(120,70,180,0.85)'; g.strokeStyle = 'rgba(22,14,30,1)'; g.lineWidth = 2;
    if (variant) { g.beginPath(); g.ellipse(39, 26, 28, 16, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.strokeStyle = 'rgba(245,235,250,0.9)'; g.beginPath(); g.ellipse(39, 26, 14, 8, 0, 0, Math.PI * 2); g.stroke(); }
    else { g.beginPath(); g.moveTo(8, 24); g.lineTo(20, 6); g.lineTo(28, 20); g.lineTo(44, 4); g.lineTo(50, 22); g.lineTo(64, 10); g.lineTo(58, 36); g.lineTo(36, 28); g.lineTo(22, 42); g.lineTo(14, 30); g.closePath(); g.fill(); g.stroke(); }
    return c.toDataURL();
  }
  function c1cPaintTag(G) {
    if (!G.tagAt || W.c1cTags[G.id]) return;
    try {
      var el = document.createElement('div'); el.className = 'wsp c1ctag'; el.style.cssText = 'position:absolute;width:78px;height:52px;background:url(' + c1cTagData(G.id === 'G5' ? 1 : 0) + ') no-repeat 50% 50%/contain;pointer-events:none;z-index:3;';
      var s = { el: el, x: G.tagAt[0], y: G.tagAt[1], id: 'tag_' + G.id };
      (W.layer || document.getElementById('world') || document.body).appendChild(el);
      if (typeof place === 'function') place(s, 0);
      W.c1cTags[G.id] = s; ev('world:c1c:tag:' + G.id); try { if (root.__evs) root.__evs.push('world:c1c:tag:' + G.id); } catch (eT2) {}
    } catch (eT) { ev('world:c1c:err:tag'); }
  }
  function c1cTagTick() {
    var k, fade, s;
    for (k in W.c1cTags) {
      fade = C1E.TAG_FADE[k]; s = W.c1cTags[k];
      if (fade && typeof beaten === 'function' && beaten(fade) && s && s.el) {
        s.el.style.opacity = String(Math.max(0, (parseFloat(s.el.style.opacity || '1') - 0.02)));
        if (parseFloat(s.el.style.opacity) <= 0.02) { if (s.el.parentNode) s.el.remove(); delete W.c1cTags[k]; ev('world:c1c:tag:fade:' + k); }
      }
    }
  }

  /* mild bob on an activity so they never look frozen; existing walk waddle only */
  var c1cActT = 0;
  function c1cActTick(dt) {
    c1cActT += dt || 0.016;
    if (!W.roam) return;
    W.roam.forEach(function (q) {
      if (!q || !q.fixed || !q.s || q.st !== 'talk' || q.c1x) return;
      if (typeof visible === 'function' && !visible(q.s.x, q.s.y, 20)) return;
      var bob = Math.sin(c1cActT * 3 + (q.s.x || 0) * 0.01) * 1.2;
      if (typeof waddle === 'function') waddle(q.s, Math.abs(bob) * 0.15, q.fa0 || q.fa || 0);
    });
    c1cTagTick();
  }
  var c1cRoam = roam;
  roam = function (dt) {
    var r = c1cRoam.apply(this, arguments);
    try { if (typeof c1eOn === 'function' && c1eOn()) c1cActTick(dt); } catch (eA) {}
    return r;
  };

  if (root.FFF_T37) root.FFF_T37.outPairHp = outPairHp;
  root.FFF_C1C = { next: c1cNext, active: c1cActive, group: c1cGroup, live: c1cLiveN, C: C1E };
  ev('world:c1c:ready');
})();
SHC.c1x_act = 4; SHR.c1x_act = 5;
['bully1_kn', 'bully2_kn', 'bully3_kn', 'bully4_kn', 'bully1_hurt', 'bully2_hurt', 'bully3_hurt', 'bully4_hurt', 'npc_courier_idle', 'cafe_stu_cower', 'art_stu_cower'].forEach(function (k) { if (IMG[k] && !SHC[k]) SHC[k] = 4; });
/* v6.5.41 batch 8b: Ch1 scene spots (source: ch1fix/world.js) */

/* v6.7.42: Obsolete Ch1 ambient events removed — replaced by handcrafted CH1_DRAG_EVENTS. */
root.FFF_OWD = { OW: { ON: 0 }, T: {}, OLD2NEW: {}, SAY: {}, taken: function () { return (SAVE && SAVE.gndTaken) | 0; }, saved: function () { return (SAVE && SAVE.gndSaved) | 0; }, sync: function () {}, status: function () { return []; }, tick: function () {} };
if (!root.ASSETS) root.ASSETS = {};
if (!root.ASSETS.snd) root.ASSETS.snd = {};
root.ASSETS.snd['opn_blunt'] = 'data:audio/mpeg;base64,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';
if (!root.ASSETS) root.ASSETS = {};
if (!root.ASSETS.snd) root.ASSETS.snd = {};
root.ASSETS.snd['opn_punch'] = 'data:audio/mpeg;base64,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';
