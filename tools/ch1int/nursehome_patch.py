#!/usr/bin/env python3
"""ch1-int wave 2 (ledger MERGE NOTE): after nurse-desk (nurseGoHome) + goike-nurse (raid) are both in, the nurse must never end the raid mid-room.
raidCheck walks her back to the spot she started the check from (mid-room if she was knocked off her desk spot); now she returns to her desk spot (INT.room.nurse)
and raidTail (every path, incl. the no-victim fallback where raidCheck is cut) calls nurseGoHome() as the safety net. Idempotent. Usage (repo root): nursehome_patch.py [index.html]"""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf8').read()
if 'W2-RAIDHOME' in t: print('already applied'); sys.exit(0)
def rep(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a[:80]); t = t.replace(a, b)
rep("var home = [n.x, n.y], k = opnK();\n  opnPath(n, rdPath(n.x, n.y, 398, 300,",
    "var home = (typeof INT !== 'undefined' && INT.room && INT.room.nurse) ? [INT.room.nurse[0], INT.room.nurse[1]] : [n.x, n.y], k = opnK(); /* W2-RAIDHOME: back to her desk spot, not wherever she stood */\n  opnPath(n, rdPath(n.x, n.y, 398, 300,")
rep("function raidTail(next) { scene(null,",
    "function raidTail(next) { if (typeof nurseGoHome === 'function') nurseGoHome(); /* W2-RAIDHOME: safety net (no-op when she is already home): the nurse never stands mid-room after the raid */ scene(null,")
open(P, 'w', encoding='utf8').write(t); print('applied W2-RAIDHOME')
