#!/usr/bin/env python3
"""v6568-enemyroles inject (Erik t840u). Idempotent: run on index.html."""
import sys, re
from pathlib import Path
P = Path(sys.argv[1] if len(sys.argv) > 1 else 'index.html')
s = P.read_text(encoding='utf-8')
n0 = len(s)
def rep(old, new, cnt=1):
    global s
    if new in s: return
    k = s.count(old); assert k == cnt, (old[:80], k)
    s = s.replace(old, new)

# 1. NG+ Sync Break types: Hothead is now a shield (Ryo breaks him), like the Bruiser
rep("var SB_TYPE1 = { tut1: 'A', tut2: 'A', tut3: 'A', bully1: 'A', bully1g: 'A', bully2: 'G', bully2g: 'G',",
    "var SB_TYPE1 = { tut1: 'A', tut2: 'A', tut3: 'A', bully1: 'G', bully1g: 'G', bully2: 'G', bully2g: 'G',")

# 2. roles block, wraps local bindings before E is built (same pattern as the v6.5.37 block)
ROLE = r"""/* v6.5.67 (Erik t840u) Ch1 enemy roles. Shield = Hothead (Taunt) and Bruiser (Haymaker): they come in with Guard up,
 * Cover Up gives them +1 Guard, and they rebuild it before swinging, so Ryo's Pierce has a wall to break (NG+ Sync Break).
 * Attacker = Sukeban (Gang Up) and Shun (Double Jab): no opening Guard, they swing first and Cover Up only when hurt.
 * HP and decks are untouched (19 attack per cycle for all four). Applies in a first run and in NG+. */
var ROLE1 = { bully1: 'S', bully1g: 'S', bully2: 'S', bully2g: 'S', bully3: 'A', bully3g: 'A', bully4: 'A', bully4g: 'A' };
var ROLE = { start: 2, startG: 1, plusG: 1, keepG: 3, guardW: 1.4, atkSlow: 0.3, aGuardX: 0.45, aAtk: 0.6, aHurt: 0.5 };
function roleOf(ch) { return ROLE1[ch] || ''; }
(function () {
  if (typeof newGroup === 'function' && !newGroup._r1) {
    var ng0 = newGroup;
    newGroup = function (pch, foes, hp, pst) { var b = ng0(pch, foes, hp, pst); (b.grp || [b.s[1]]).forEach(function (s) { if (s && roleOf(s.ch) === 'S') { var n = /g$/.test(s.ch) ? ROLE.startG : ROLE.start; s.guard = Math.max(s.guard | 0, Math.min(s.gcap || R.guardCap, n)); } }); return b; };
    newGroup._r1 = 1;
  }
  if (typeof dueJoin === 'function' && !dueJoin._r1) {
    var dj0 = dueJoin;
    dueJoin = function (b) { var n = dj0(b); if (n != null && b && b.grp && b.grp[n]) { var s = b.grp[n]; if (s && roleOf(s.ch) === 'S') { var g = /g$/.test(s.ch) ? ROLE.startG : ROLE.start; s.guard = Math.max(s.guard | 0, Math.min(s.gcap || R.guardCap, g)); } } return n; };
    dueJoin._r1 = 1;
  }
  if (typeof resolve00 === 'function' && !resolve00._r1) {
    var r1 = resolve00;
    resolve00 = function (b, si, me, op, c, fx, add) {
      var g0 = me ? me.guard | 0 : 0, out = r1(b, si, me, op, c, fx, add);
      if (me && c && c.t === 'guard' && c.v > 0 && me.hp > 0 && roleOf(me.ch) === 'S' && (me.guard | 0) > g0) { var x = addGuard(me, ROLE.plusG); if (x && fx) { fx.ev = fx.ev || []; fx.log = fx.log || []; fx.ev.push({ t: 'guard', side: si, n: x }); fx.log.push('Shield: +' + x + ' Guard (' + me.guard + ')'); } }
      return out;
    };
    resolve00._r1 = 1;
  }
  if (typeof cardScore === 'function' && !cardScore._r1) {
    var cs1 = cardScore;
    cardScore = function (b, si, c) {
      var s = cs1(b, si, c), me = b && b.s && b.s[si], ro = me ? roleOf(me.ch) : '';
      if (!ro || !c || s >= 1000) return s;
      if (ro === 'S') { if (c.t === 'guard' && (me.guard | 0) < ROLE.keepG) s += ROLE.guardW; else if (c.t === 'atk') s -= ROLE.atkSlow; }
      else { if (c.t === 'guard') s *= (me.hp < me.max * ROLE.aHurt ? 1 : ROLE.aGuardX); else if (c.t === 'atk') s += ROLE.aAtk; }
      return s;
    };
    cardScore._r1 = 1;
  }
})();
"""
anchor = "    cardScore._t37 = 1;\n  }\n})();\nvar E = { laneOn: laneOn,"
if 'var ROLE1 = {' not in s:
    assert s.count(anchor) == 1, s.count(anchor)
    s = s.replace(anchor, "    cardScore._t37 = 1;\n  }\n})();\n" + ROLE + "var E = { laneOn: laneOn,")
rep("var E = { laneOn: laneOn, dueJoin: dueJoin, SB: SB,", "var E = { laneOn: laneOn, dueJoin: dueJoin, ROLE1: ROLE1, ROLE: ROLE, roleOf: roleOf, SB: SB,")

# 3. codex: say Shield / Attacker first
CX = {
 "a: 'The hothead build. Taunts first: your next hit does 2 less, so make it count. Not Ishida Kenta, the library student.' }":
 "a: 'Shield. Comes in with Guard up and Cover Up gives him Guard 3: crack it with Pierce. The hothead build. Taunts first: your next hit does 2 less, so make it count. Not Ishida Kenta, the library student.' }",
 "a: 'The bruiser build. Slow and heavy: Haymaker":
 "a: 'Shield. Comes in with Guard up and Cover Up gives him Guard 3: crack it with Pierce. The bruiser build. Slow and heavy: Haymaker",
 "a: 'The sukeban build. Fights for the gang:":
 "a: 'Attacker. No opening Guard: she swings first and only covers up when hurt. The sukeban build. Fights for the gang:",
 "a: 'The masked build. Fast hands: Double Jab":
 "a: 'Attacker. No opening Guard: he swings first and only covers up when hurt. The masked build. Fast hands: Double Jab",
}
for o, n in CX.items(): rep(o, n)
P.write_text(s, encoding='utf-8')
print('ok', n0, '->', len(s))
