#!/usr/bin/env python3
"""chase-handoff (Erik t1331u + the save follow-up):
1) Bond level-up card vs the scooter chase. The card waited for "calm", but the chase is a full-screen #bkui layer (z 940, eats every pointer) and during the
   school leg W.cut drops back to false, so the card (z 85) came up UNDER the chase layer: visible through it, but every tap went to the chase stick, so
   'Nice!' could never be pressed. Now: the card is held through the whole Ch1 -> Ch2 handoff (Gouki down, chase not finished), while the chase / its music /
   its UI exist, and any card already open is put back in the queue when a chase starts; it shows at the next free moment after (the Chapter One card or
   the Ch2 arrival come first). The card sits above every overlay (z 950) and its button answers pointerup as well as click (one take only).
2) The chase starts where Ryo and Aoi pull the scooters out of the Gate Plaza rack (no jump back to the shrine): the school leg is rack -> Gate Avenue ->
   Front Gate. The clock starts later by the skipped ride (the old shrine leg at cruise speed), so the station grades and Ban's timing are unchanged.
3) Save safety: a checkpoint save at ride start (SAVE.chk = pickup + both positions) and SAVE.chase = 1 when the chase finishes. A Continue with Gouki down,
   the ending started and the chase not finished loads at the pickup, ready to ride. The 'Continue to Chapter Two' prompt (Journal / Menu / Title,
   'Continue my save') rides the chase first when it was never finished, then goes on into Chapter Two. Saves that finished it keep the old behaviour.
Usage: apply.py index.html   (idempotent: re-running on an applied file is a no-op)"""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
TAG = '/* CHH_BEGIN chase-handoff */'
if TAG in s:
    print('already applied'); sys.exit(0)

def rep(old, new):
    global s
    assert s.count(old) == 1, ('anchor count', s.count(old), old[:90])
    s = s.replace(old, new)

# level card: above every overlay
rep("#wlvc{position:fixed;inset:0;z-index:85;", "#wlvc{position:fixed;inset:0;z-index:950;")
# the chase UI counts as a modal for the card
rep("#wchT.on,#whelp.on';\nfunction lvCalm() {", "#wchT.on,#whelp.on,#bkui'; /* CHH */\nfunction lvCalm() {")
rep("    if (W.busy || W.cut || W.dlg || W.scr || W.pan || W.fading || W.qBusy) return false;\n",
    "    if (W.busy || W.cut || W.dlg || W.scr || W.pan || W.fading || W.qBusy) return false;\n    if (root.__chHold && root.__chHold()) return false; /* CHH: held through the Ch1 -> Ch2 scooter chase */\n")
rep("function lvShow() { var q = lvQ(); if (!q.length) return;",
    "function lvShow() { var q = lvQ(); if (!q.length) return; if (root.__chHold && root.__chHold()) return; /* CHH */")
rep("  function take() {\n    if (arm.locked()) return;\n",
    "  function take() {\n    if (arm.locked() || b.__took) return; b.__took = 1; /* CHH: one take, by click or pointerup */\n")
rep("  b.onclick = function (ev0) { if (ev0 && ev0.stopPropagation) ev0.stopPropagation(); take(); };\n}\npartyCheer = function (lv, from)",
    "  b.onclick = function (ev0) { if (ev0 && ev0.stopPropagation) ev0.stopPropagation(); take(); };\n  b.addEventListener('pointerup', function (ev0) { if (ev0 && ev0.stopPropagation) ev0.stopPropagation(); take(); }); /* CHH */\n}\npartyCheer = function (lv, from)")
# the chase: start at the pickup
rep("bkClearHaz(); if (root.FFF_DISTRICT && root.FFF_DISTRICT.preload) root.FFF_DISTRICT.preload('world/'); /* perf40 */\n",
    "bkClearHaz(); if (root.FFF_DISTRICT && root.FFF_DISTRICT.preload) root.FFF_DISTRICT.preload('world/'); /* perf40 */\n  if (root.__chPrep) root.__chPrep(opt); /* CHH: start at the scooter pickup */\n")
rep("A: bkPath(BK.A), done: done,", "A: bkPath(opt.path || BK.A), done: done,")
rep("[23, 'Swipe up to hop curbs, rails and cones']];\n",
    "[23, 'Swipe up to hop curbs, rails and cones']];\n  if (B.t > 0) B.tipQ.forEach(function (q) { q[0] += B.t; }); /* CHH: the clock starts later at the pickup, the tips keep their spacing */\n")
rep("SAVE.bike.runs = (SAVE.bike.runs | 0) + 1;", "SAVE.bike.runs = (SAVE.bike.runs | 0) + 1; SAVE.chase = 1; delete SAVE.chk; /* CHH */")
# Continue: resume at the pickup
rep("  if (GK_RESUME) { GK_RESUME = false; setTimeout(function () { gkStuckResume(); }, 450); }",
    "  if (root.__chResume && root.__chResume(resume, cold)) GK_RESUME = false; /* CHH: mid-handoff reload -> the scooter pickup, not the Chapter One card */\n  if (GK_RESUME) { GK_RESUME = false; setTimeout(function () { gkStuckResume(); }, 450); }")
rep("toast('Loaded slot ' + i + '.'); if (GK_RESUME) {", "toast('Loaded slot ' + i + '.'); if (GK_RESUME && root.__chResume && root.__chResume(true, true)) GK_RESUME = false; /* CHH */ if (GK_RESUME) {")
# load() only copies keys that fresh() lists: the two new fields must be listed or a reload drops them
rep("function fresh() { return { arcTok: null", "function fresh() { return { chase: 0, chk: null /* CHH: chase-handoff, listed so load() keeps them */, arcTok: null")

BLOCK = TAG + r"""
/* chase-handoff (Erik t1331u): the scooter chase is the Ch1 -> Ch2 handoff. Checkpoint at the pickup, SAVE.chase when it is done, resume on Continue,
   the Chapter Two prompt rides it first, and the Bond card is held until it is over. */
(function () {
  if (root.__chHold) return;
  function chDone() { try { if (root.FFF_BIKE_OFF || SAVE.chase || (SAVE.bike && (SAVE.bike.runs | 0) > 0)) return true; if (typeof c2On === 'function' && c2On()) return true; if ((SAVE.chapter | 0) >= 2) return true; } catch (e) {} return false; }
  function pending() { return !!(typeof goukiDown === 'function' && goukiDown() && !chDone()); }
  function midHandoff() { return !!(SAVE.gouki && !SAVE.ch1 && pending()); } /* Gouki fell, Chapter One not closed, chase not finished */
  root.__chHold = function () { try { return !!(W.bike || W.chGo || W.ch1Chase || document.getElementById('bkui') || midHandoff()); } catch (e) { return false; } };
  root.FFF_CHASE = { done: chDone, pending: pending };
  function pickPos() {
    if (W.rackRide) return [W.rackRide.ryo, W.rackRide.aoi];
    var c = SAVE.chk; if (c && c.at === 'pickup' && c.r && c.a) return [c.r, c.a];
    var TA = RKT.aoi, TR = RKT.ryo, a = TA[TA.length - 1], r = TR[TR.length - 1];
    return [[RKT.L[0] + r[1], RKT.AY + r[2]], [RKT.L[1] + a[1], RKT.AY + a[2]]]; }
  root.__chPrep = function (opt) {
    try { if (W.lvcOn && root.lvDefer) root.lvDefer(); } catch (e0) {} /* a card already up goes back in the queue */
    if ((opt.s0 || 0) >= 1 || opt.path) return;
    var r = W.ryo, P = pickPos(); if (!(opt.handoff || opt.pickup) || Math.hypot(r.x - P[0][0], r.y - P[0][1]) > 160) return;
    var path = [[r.x, r.y], [1440, r.y], [1440, 3990]]; /* rack -> Gate Avenue -> the Front Gate (the old route's last leg) */
    opt.path = path; if (opt.t0 == null) opt.t0 = Math.max(0, (bkPath(BK.A).len - bkPath(path).len) / BK.vHold);
    if (!chDone()) { SAVE.chk = { at: 'pickup', r: [Math.round(r.x), Math.round(r.y)], a: [Math.round(W.aoi.x), Math.round(W.aoi.y)] }; try { save(); } catch (e1) {} ev('world:chase:checkpoint'); }
    ev('world:chase:from:pickup'); };
  function free() { return !!(W.on && !W.bike && !W.dlg && !W.cut && !W.busy && !W.fading && !W.pan && !document.querySelector('#wdlg.on,#wchap,#wfade,#title.on,#game.on,#result.on,#wpause.on,#wlvc.on,#bkui')); }
  function toPickup(then) {
    fadeBlack(function () { if (W.inside) intExit(true); var P = pickPos(), ry = W.ryo, ao = W.aoi;
      try { RKS.out = 1; RKS.busy = 0; rkBuild(); } catch (e0) {}
      ry.x = P[0][0]; ry.y = P[0][1]; ao.x = P[1][0]; ao.y = P[1][1]; if (Math.hypot(ao.x - ry.x, ao.y - ry.y) < 30) { ao.x = ry.x + 36; ao.y = ry.y; } /* side by side on the plaza, east of Ryo (clear of the rack), never stacked */ ry.dir = 2; ao.dir = 2; resetTrail(ry.x, ry.y, 2); W.path = []; W.arrive = null; W.cut = true; W.cutRun = null; /* held like the live take-out: follow() would walk her onto Ryo's trail point */
      place(ry, 0); place(ao, 0); try { sotaDusk(2); } catch (e1) {} camera(true); ev('world:chase:pickup'); }, then); }
  function ride(done) { W.chGo = 1; W.dlg = true; bikeChase(function () { W.chGo = 0; done(); }, { handoff: 1, pickup: 1 }); }
  function readyPrompt(done) { W.dlg = true; ev('world:chase:ready');
    dialog('<b>The 5:00 Express</b><p>The scooters are out of the rack. Ban\u2019s motorcycle is long gone down Gate Avenue, and the train leaves in eight minutes.</p>',
      [['Ride', function () { ride(done); }, 'hot']], null); }
  function closeCh1() { sotaKbKeyItem(); fadeBlack(sotaShrineOff, chapterCard); } /* the same close as the live ending */
  /* called from enter() (cold = first entry since the page loaded) and from Load slot, BEFORE the v6.5.66 GK_RESUME (gkCardOpen) path: that path
     treats 'Gouki down, ending played, Chapter One not closed' as 'the card never came' and jumps straight to the Chapter One card, which skipped the chase.
     Returns true when it takes the reload over (the caller then drops GK_RESUME). */
  root.__chResume = function (resume, cold) {
    if (!resume || !cold || !SAVE.intro || W.chRes || W.bike || W.chGo || !(midHandoff() && SAVE.sc && SAVE.sc.ending)) return false;
    W.chRes = 1; ev('world:chase:resume:due'); var n = 0; try { RKS.out = 1; RKS.ok = 0; } catch (e0) {} /* the rack stays empty (no cable-locked pair, no rack banter on load) */
    (function wait() { if (W.bike || W.chGo || !midHandoff()) { W.chRes = 0; return; }
      if (!free()) { if (++n < 1200) setTimeout(wait, 250); else W.chRes = 0; return; }
      W.chGo = 1; toPickup(function () { W.chRes = 0; ev('world:chase:resume'); readyPrompt(closeCh1); }); })(); return true; };
  /* 'Continue my save' into Chapter Two with the chase never finished: ride it first, then Chapter Two */
  if (typeof c2Begin === 'function' && !c2Begin._chh) { var c2b0 = c2Begin;
    c2Begin = function (freshStart) {
      if (!freshStart && W.on && !W.bike && pending()) { ev('world:chase:c2gate'); W.chGo = 1;
        toPickup(function () { ride(function () { sotaKbKeyItem(); SAVE.ch1 = 1; SAVE.chase = 1; delete SAVE.chk; save(); ev('world:chase:c2go'); fadeBlack(sotaShrineOff, function () { c2b0(false); }); }); });
        return; }
      return c2b0.apply(this, arguments); };
    c2Begin._chh = 1; }
})();
/* CHH_END */
"""
rep("/*BIKE_END*/\n", "/*BIKE_END*/\n" + BLOCK)
open(p, 'w', encoding='utf-8').write(s)
print('applied')
