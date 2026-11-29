#!/usr/bin/env python3
"""v6568-enemyroles inject (Erik t840u; v6568-noguard t902u: no opening Guard). Idempotent: run on index.html (fresh or already-rolled v6.5.67)."""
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
ROLE = r"""/* v6.5.67 (Erik t840u, t902u) Ch1 enemy roles. Shield = Hothead (Taunt) and Bruiser (Haymaker): like the Ch2 shields they
 * start with NO Guard; a Shield simply plays its guard cards (Cover Up) more often and rebuilds Guard before swinging,
 * so Ryo's Pierce gets walls to break (NG+ Sync Break). Attacker = Sukeban (Gang Up) and Shun (Double Jab): they swing first
 * and Cover Up only when hurt. HP and decks are untouched (19 attack per cycle for all four). Applies in a first run and in NG+. */
var ROLE1 = { bully1: 'S', bully1g: 'S', bully2: 'S', bully2g: 'S', bully3: 'A', bully3g: 'A', bully4: 'A', bully4g: 'A' };
var ROLE = { keepG: 3, guardW: 1.4, atkSlow: 0.3, aGuardX: 0.45, aAtk: 0.6, aHurt: 0.5 };
function roleOf(ch) { return ROLE1[ch] || ''; }
(function () {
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
elif 'var ROLE = { start: 2' in s:
    # v6568-noguard migration (Erik t902u): drop the opening Guard (newGroup + dueJoin wrappers) and the Cover Up +1, keep the AI flavor
    i0 = s.index('/* v6.5.67 (Erik t840u) Ch1 enemy roles.'); i1 = s.index('var E = { laneOn: laneOn,', i0)
    assert i1 - i0 < 6000, i1 - i0
    s = s[:i0] + ROLE + s[i1:]
rep("var E = { laneOn: laneOn, dueJoin: dueJoin, SB: SB,", "var E = { laneOn: laneOn, dueJoin: dueJoin, ROLE1: ROLE1, ROLE: ROLE, roleOf: roleOf, SB: SB,")

# 3. codex: say Shield / Attacker first
CX = {
 "a: 'The hothead build. Taunts first: your next hit does 2 less, so make it count. Not Ishida Kenta, the library student.' }":
 "a: 'Shield. No opening Guard, but he plays Cover Up more often: crack it with Pierce. The hothead build. Taunts first: your next hit does 2 less, so make it count. Not Ishida Kenta, the library student.' }",
 "a: 'The bruiser build. Slow and heavy: Haymaker":
 "a: 'Shield. No opening Guard, but he plays Cover Up more often: crack it with Pierce. The bruiser build. Slow and heavy: Haymaker",
 "a: 'The sukeban build. Fights for the gang:":
 "a: 'Attacker. No opening Guard: she swings first and only covers up when hurt. The sukeban build. Fights for the gang:",
 "a: 'The masked build. Fast hands: Double Jab":
 "a: 'Attacker. No opening Guard: he swings first and only covers up when hurt. The masked build. Fast hands: Double Jab",
}
# v6568-noguard: the shield blurb no longer promises an opening Guard or Guard 3
OLD_SH = "a: 'Shield. Comes in with Guard up and Cover Up gives him Guard 3: crack it with Pierce. "
if OLD_SH in s: s = s.replace(OLD_SH, "a: 'Shield. No opening Guard, but he plays Cover Up more often: crack it with Pierce. ")
for o, n in CX.items(): rep(o, n)
P.write_text(s, encoding='utf-8')
print('ok', n0, '->', len(s))
