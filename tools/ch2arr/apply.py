#!/usr/bin/env python3
"""CH2ARR v1 (branch ch2-arrival): the Chapter Two arrival -> Hunting Ban bug fixes. Re-runnable: every edit is anchored on exactly one
occurrence of the OLD text (or already contains its NEW text, in which case it is skipped). Run:  python3 tools/ch2arr/apply.py [index.html]
Edits are inside the CH2BAN block of index.html (5: the FFF_FC sprite reg), each tagged /* CH2ARR v1: ... */.
 1 quest marker: c2QT results for the Hunting Ban / Tsukikage steps carried no qid/kind/c2, so c2Targets()/the map dropped them (no ping).
 2 Aoi: no frozen run pose in the Lucky 7 loss (stand, run in, stop, kneel by Ryo; stands again at the gym / on release); she sits beside Ryo at the wake.
 3 Ban: leaves along a walkable stretch of the street (never up through the facade); does not respawn (popHunt guard); camera held on Ryo + Aoi.
 5 Noodle man: the repainted back sheets get their own version tag (-kb2) so cached old sheets are not reused.
 4 Get up: sendoff also runs when the move was learned without lesPend; an on-load/journal repair completes 'Get up' + hands out the next quest (Stop Punk Tetsu).
"""
import sys, pathlib
P = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2] / 'index.html')
t = P.read_text(encoding='utf-8')
EDITS = []
def edit(old, new, tag):
    EDITS.append((old, new, tag))

# ---- 3: popHunt must not put Ban back while his walk-off is running
edit("if (st === 3 && !e.banL1) put('hbBan', 'enforcer', AT.ban1, 'enforcer', 1); else if (!W.chbKeepBan) drop('hbBan');",
     "if (st === 3 && !e.banL1 && !W.chbBanOff /* CH2ARR v1: he walked off; the camera zoom re-ran popHunt and put him back */) put('hbBan', 'enforcer', AT.ban1, 'enforcer', 1); else if (!W.chbKeepBan) drop('hbBan');", 'popHunt')

# ---- helpers (Aoi poses, Ban's exit) after R.lie/R.kneel
HELP = r'''  R.lie = lie; R.kneel = kneel;
  /* CH2ARR v1: Aoi's pose state + Ban's exit path (Erik, v6.5.80: Aoi frozen in a run frame beside Ryo; Ban walked up through the SATO facade) */
  function aoiPose(on1) { var a = W.aoi; if (!a || !a.el) return; try { if (on1) { if (typeof v640Kneel === 'function') v640Kneel('aoi'); } else { a.actMove = 0; a.run = false; if (typeof v640MapStand === 'function') v640MapStand(a, a.dir); } } catch (e) {} }
  function aoiUp() { var a = W.aoi; if (a && a.el && (a.el.dataset.kn || a.run)) aoiPose(0); }
  function aoiTo(x, y, sp, done) { var a = W.aoi; if (!a || !a.el) { if (done) done(); return; } aoiPose(0); c2Walk(a, x, y, sp, function () { if (done) done(); }); }
  function aoiSet(r) { var a = W.aoi; if (!a || !a.el || !r) return; aoiPose(0); a.el.style.visibility = ''; /* she is hidden in the Ch2 town while following; the scene needs her on screen */ a.x = r.x + 40; a.y = r.y + 230; /* runs in from the street, on the open side of the dumpster (the lying figure is drawn east of Ryo's spot) */ a.dir = 2; try { place(a, 0); } catch (e) {} c2Face(a, r.x, r.y); }
  function exitTo(b, r) { var s = b.x >= r.x ? 1 : -1, ds = [[s, 0], [-s, 0], [0, 1], [0, -1]], best = null, bn = 0, i, j, n, x, y;
    for (j = 0; j < ds.length; j++) { n = 0; for (i = 1; i <= 10; i++) { x = b.x + ds[j][0] * 40 * i; y = b.y + ds[j][1] * 40 * i; if (typeof okAt === 'function' && !okAt(x, y)) break; n = i; }
      if (n >= 7) return [b.x + ds[j][0] * 40 * n, b.y + ds[j][1] * 40 * n]; if (n > bn) { bn = n; best = [b.x + ds[j][0] * 40 * n, b.y + ds[j][1] * 40 * n]; } }
    return best; }
  function scAoi(L, eg, cb) { var r = W.ryo, a = W.aoi; if (eg || !a || !a.el || L.length < 2) { sc(L, cb); return; }
    sc(L.slice(0, 1), function () { W.cut = true; W.dlg = true; aoiTo(r.x + 40, r.y + 84, 230, function () { var bb = spr('hbBan'); c2Face(a, bb ? bb.x : r.x + 80, r.y); sc(L.slice(1), cb); }); }); } /* her run-in happens on 'Aoi runs in', then she stands still (idle, facing Ban) */
  R.exitTo = exitTo; R.aoiPose = aoiPose;
'''
edit("  R.lie = lie; R.kneel = kneel;\n", HELP, 'helpers')

# ---- 3: banWalkOff along the street, camera held on Ryo + Aoi
a = "  function banWalkOff(b, done) { if (!b) { if (done) done(); return; } c2Walk(b, b.x, b.y - 240, 70, function () { try { b.el.style.transition = 'opacity .6s'; b.el.style.opacity = '0'; } catch (e) {} setTimeout(function () { drop('hbBan'); drop('chbBan'); if (done) done(); }, 650); }); }"
assert a in t or 'CH2ARR v1: Ban leaves' in t
edit(a, "  /* CH2ARR v1: Ban leaves along a walkable stretch of the street (was: 240px 'up' straight through the building facade); the camera stays on Ryo + Aoi; popHunt will not put him back */\n  function banWalkOff(b, done) { if (!b) { if (done) done(); return; } W.chbBanOff = 1; var cf = W.camFocus; W.camFocus = [W.ryo, W.aoi].filter(Boolean); var ex = exitTo(b, W.ryo);\n    function fin() { try { b.el.style.transition = 'opacity .6s'; b.el.style.opacity = '0'; } catch (e) {} setTimeout(function () { drop('hbBan'); drop('chbBan'); W.camFocus = cf || null; if (done) done(); }, 650); }\n    if (!ex) { fin(); return; } c2Walk(b, ex[0], ex[1], 90, fin); }", 'banWalkOff')

# ---- 2: l1Walk: Aoi runs to Ryo and kneels while Ban walks off
a = "W.cut = true; W.dlg = true; banWalkOff(b, function () { W.cut = true; W.dlg = true; hhDrop(cb); }); }); }"
edit(a, "W.cut = true; W.dlg = true; var nn = 2, rr = W.ryo; function jn() { if (--nn === 0) { W.cut = true; W.dlg = true; hhDrop(cb); } } /* CH2ARR v1: Aoi runs to Ryo and kneels while Ban walks off */ banWalkOff(b, jn); aoiTo(rr.x + 40, rr.y + 84, 230, function () { aoiPose(1); jn(); }); }); }", 'l1Walk')

# ---- 2: lossBeat: set Aoi up, split the scene so she RUNS IN on 'Aoi runs in' and stops (idle, facing Ban)
edit("function lossBeat(eg) { var b = spr('hbBan'); kneel(0); lie(1); try { wShake(); } catch (e0) {}\n",
     "function lossBeat(eg) { var b = spr('hbBan'); kneel(0); lie(1); try { wShake(); } catch (e0) {} aoiSet(W.ryo); /* CH2ARR v1 */\n", 'lossBeat-a')
edit("      sc(L, function () { W.cut = true; W.dlg = true; l1Walk(b, function () {\n",
     "      scAoi(L, eg, function () { W.cut = true; W.dlg = true; l1Walk(b, function () {\n", 'lossBeat-b')

# ---- 2: the gym: Aoi stands up when the room is staged, and sits beside Ryo at the three-day wake
edit("  function stageGym(withG) { var p = typeof g38Path", "  function stageGym(withG) { aoiUp(); var p = typeof g38Path", 'stageGym')
edit("fadeBlack(function () { stageGym(false); setTimeout(function () { lie(1); }, 60); SAVE.hp = MAXHP; save(); }, function () {",
     "fadeBlack(function () { stageGym(false); setTimeout(function () { lie(1); try { var ra = W.ryo, aa = W.aoi; if (aa && aa.el && ra) { aa.x = ra.x - 34; aa.y = ra.y + 4; aa.dir = 2; place(aa, 0); aoiPose(1); } } catch (eA) {} /* CH2ARR v1: Aoi sits beside him (was: standing stiffly) */ }, 60); SAVE.hp = MAXHP; save(); }, function () {", 'threeDays')
edit("  function release() { lock(0); W.chbKeepEnf = 0;", "  function release() { aoiUp(); lock(0); W.chbKeepEnf = 0;", 'release')

# ---- 4: Get up
edit("g38LessonDone = function (which, after) { var mine = on() && E().lesPend === which;",
     "g38LessonDone = function (which, after) { var mine = on() && (E().lesPend === which || (which === 'assist' && E().huntOn && !E().hbDone /* CH2ARR v1: the move learned without lesPend still sends him off + ticks Get up */));", 'g38LessonDone')
REPAIR = r"""  /* CH2ARR v1 (Erik's save on v6.5.80 was stuck): 'Get up' only ticked at the very end of sendoff('assist'), AFTER lesson, lesPend and c2les had already been
     committed, so a reload / app switch / skipped scene in those last seconds left the move learned, Hunting Ban open at step 5 and no next quest.
     Repair on journal/map/room load: the move is learned (or a later quest exists) while Hunting Ban is still open -> tick it and hand out the next quest. */
  function guNeed() { try { if (!on()) return false; var S = c2S(), e = S && S.e; if (!S || !e || !e.huntOn || !S.q || S.q[HQ] == null || S.q[HQ] === 9) return false; var L = lessons();
      return !!(L.assist || e.hbDone || e.les_assist_sent || S.q.cq2_scout != null || S.q.cq2_locks != null); } catch (e) { return false; } }
  function getUpRepair() { if (R._gu || !guNeed()) return false; R._gu = 1; var S = c2S(), e = S.e;
    try { e.hbDone = 1; e.banL1 = e.banL1 || 1; if (S.qa === HQ) c2QDone(HQ); else { S.q[HQ] = 9; c2QSync(); }
      var S2 = c2S(); if (S2.q.cq2_scout == null) c2QStart('cq2_scout'); else if (!S2.qa && (S2.q.cq2_scout | 0) !== 9) { S2.qa = 'cq2_scout'; c2QSync(); }
      try { c2ScoutSync(); } catch (e2) {} try { armBan(); } catch (e3) {} retag(); save(); evx('getup:repair'); } catch (e4) { evx('err:getup:' + (e4 && e4.message)); }
    R._gu = 0; return true; }
  R.getUpRepair = getUpRepair; R.guNeed = guNeed;
  function guSoon() { if (R._gup || R._gu || !guNeed()) return; R._gup = 1; setTimeout(function () { R._gup = 0; try { getUpRepair(); } catch (e) {} }, 60); }
  /* CH2ARR v1: the Hunting Ban / Tsukikage markers carried no qid / kind / c2, so c2Targets() and the map dropped them (the journal listed the step, the map showed no ping) */
  if (typeof c2QT === 'function' && !c2QT._arr) { var qtA = c2QT; c2QT = function () { try { guSoon(); } catch (e0) {} var t = qtA.apply(this, arguments);
      try { if (t && t.qid == null && t.room) { var Sx = c2S(), id = Sx.qa; t.qid = id; t.kind = 'main'; t.dg = 'c2'; t.c2 = t.room; t.rooms = []; t.n = (C2Q[id] && C2Q[id].n) || ''; } } catch (e1) {} return t; }; c2QT._arr = 1; }
  castFoes(); kgSync();
  evx('ready');
"""
edit("  castFoes(); kgSync();\n  evx('ready');\n", REPAIR, 'repair+marker')
edit("c2Pop = function () { var r = pop0.apply(this, arguments); try { if (on()) { kgSync(); popHunt();",
     "c2Pop = function () { var r = pop0.apply(this, arguments); try { if (on()) { guSoon(); kgSync(); popHunt();", 'c2Pop')

# ---- 5: cache-bust the repainted noodle-man back sheets (same file names; a phone that cached the v6.5.80 sheets would keep the old back)
edit("    var A = { fc_kame: 'fc_kameY', fc_kameP: 'fc_kamePY' };\n    Object.keys(A).forEach(function (id) { var pre = A[id];\n      IMG[id + '_idle'] = wUrl(pre + '_idle'); IMG[id + '_map'] = wUrl(pre + '_map');",
     "    var A = { fc_kame: 'fc_kameY', fc_kameP: 'fc_kamePY' };\n    var wK = function (k) { return wUrl(k) + '-kb2'; }; /* CH2ARR v1: back view repainted (ch2-arrival) - bump these sheets' version */\n    Object.keys(A).forEach(function (id) { var pre = A[id];\n      IMG[id + '_idle'] = wK(pre + '_idle'); IMG[id + '_map'] = wK(pre + '_map');", 'kame sheet version')
edit("      IMG[id + '_walk'] = id === 'fc_kame' ? wUrl('fc_kameY_walk') : IMG[id + '_idle'];",
     "      IMG[id + '_walk'] = id === 'fc_kame' ? wK('fc_kameY_walk') : IMG[id + '_idle'];", 'kame walk version')

n = 0
for old, new, tag in EDITS:
    if new in t: print('skip (already)', tag); continue
    c = t.count(old)
    if c != 1: print('ANCHOR COUNT', c, tag); sys.exit(1)
    t = t.replace(old, new, 1); n += 1; print('applied', tag)
P.write_text(t, encoding='utf-8'); print('done', n, 'edits')
