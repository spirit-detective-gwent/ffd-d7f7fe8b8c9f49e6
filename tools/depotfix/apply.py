#!/usr/bin/env python3
"""depot-seal-fix (idempotent, anchor-based) on index.html:
 1) Masa's Seal: the after-win chain (win lines -> bond -> fate -> seal) waits for the battle's own post-win beats (first-win 'why'
    talk, infirmary hint, card drop) instead of racing them, and resumes by itself in the shutter room if a beat ever swallowed it
    (also un-sticks saves already parked at stage 'won'). Rides the existing c2Frame wrap; no new loop.
 2) Ban pacing: leaving the 13-room depot by the yard counts as leaving the depot base (baseOfRoom knew only the landmark key)."""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf-8').read(); n0 = t
def rep(a, b, tag):
    global t
    if b in t: print('already', tag); return
    c = t.count(a)
    if c != 1: raise SystemExit(f'{tag}: anchor count {c}')
    t = t.replace(a, b); print('ok', tag)
rep("""  function fightWon() {
    fighting = 0;
    if (!won()) { setStg('won'); qStep(2); }
    whenFree(function () {
      talk(pv(VO.wonFight), function () { askBond(); });
    });
  }""", """  function fightWon() {
    fighting = 0;
    if (!won()) { setStg('won'); qStep(2); }
    /* depot-seal-fix: let the battle's own post-win beats (first-win 'why' talk, infirmary hint, card drop) claim the dialog first;
       starting the win lines at the same moment let that beat replace them, the callback was lost and the seal never came (stuck at 'won') */
    P5._wonT = Date.now();
    later(1100, function () { whenFree(function () { P5._wonT = Date.now(); talk(pv(VO.wonFight), function () { askBond(); }); }); });
  }
  /* depot-seal-fix: resume the after-win chain (bond -> fate -> seal) if it ever stalls in the shutter room, e.g. a save parked at 'won'.
     Called from the existing c2Frame wrap; only checks a few flags, fires at most once every 4 s after 1.5 s of idle. */
  function wonResume() {
    if (room() !== 'dshut' || !won() || E().seal_depot || cleared()) { P5._idleT = 0; return; }
    if (fighting || busy() || document.getElementById('nqsting') || (typeof W.c2busy !== 'undefined' && W.c2busy) || document.querySelector('#wdlg .bq, button.bondopt')) { P5._idleT = 0; return; }
    var now = Date.now(); if (P5._wonT && now - P5._wonT < 4000) return;
    if (!P5._idleT) { P5._idleT = now; return; }
    if (now - P5._idleT < 1500) return;
    P5._idleT = 0; P5._wonT = now; ev('world:s2p5:resume'); askBond();
  }
  P5.wonResume = wonResume;""", 'won')
rep("""c2Frame = function (dt) { fr0.apply(this, arguments); try { if (on() && p5Enter()) { chainRepair(); var k = room();""",
    """c2Frame = function (dt) { fr0.apply(this, arguments); try { if (on() && p5Enter()) { chainRepair(); wonResume(); var k = room();""", 'frame')
rep("""  function baseOfRoom(rm) { if (!rm || rm === 'town') return ''; if (rm === 'club' || rm === 'ckback') return 'club'; return""",
    """  function baseOfRoom(rm) { if (!rm || rm === 'town') return ''; if (rm === 'club' || rm === 'ckback') return 'club';
    try { var D = typeof INT !== 'undefined' && typeof C2R !== 'undefined' && INT[C2R[rm]]; if (D && D.s2dep) return 'depot'; } catch (x) {} /* depot-seal-fix: the 13-room depot (yard exit) is the depot base */
    return""", 'base')
if t != n0: open(P, 'w', encoding='utf-8').write(t)
