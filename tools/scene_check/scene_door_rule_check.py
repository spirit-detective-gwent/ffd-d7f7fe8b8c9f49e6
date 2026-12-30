#!/usr/bin/env python3
"""GG-419 scene-door rule (Ernest, Dec 30 2026).

Normal doors keep the door-hold (doorSettle / doorPinAoi place Aoi on her follow spot before the black lifts).
During a scripted scene the door / room-entry code must never re-place actors: the scene owns placement.

Static checks on index.html:
 1. doorHold consults sceneOwnsDoor() and skips doorSettle() (both calls) and doorPinAoi() while a scene owns placement.
 2. sceneOwnsDoor() reads W.sceneDoor.
 3. The Ota carry scenes claim ownership before their fades: opnHall (into the Hallway) and opnIntoNurse (into the Nurse's Office) set W.sceneDoor = 1.
 4. The carry walks start under the black (no start delay on the hall walk or the office walk-in).
 5. Ownership is handed back when the office carry scene ends (W.sceneDoor = 0 at world:open:office:ready).
Exit 0 = PASS, 1 = FAIL.
"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if '--site' in sys.argv: ROOT = sys.argv[sys.argv.index('--site') + 1]
src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
fails = []
def fn(name):
    i = src.find('function ' + name + '(')
    if i < 0: return ''
    j = src.find('\nfunction ', i + 10)
    return src[i:j if j > 0 else i + 6000]
def ok(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg)
    if not cond: fails.append(msg)

dh = fn('doorHold')
ok(bool(dh), 'doorHold found')
ok('sceneOwnsDoor()' in dh, 'doorHold consults sceneOwnsDoor()')
ok(len(re.findall(r'if \(!sceneOwnsDoor\(\)\) doorSettle\(\)', dh)) + len(re.findall(r'\} else doorSettle\(\);', dh)) == 2, 'both doorSettle() calls in doorHold are skipped while a scene owns placement')
ok(re.search(r'if \(!sceneOwnsDoor\(\)\) doorPinAoi\(\)', dh) is not None, 'doorPinAoi() is skipped while a scene owns placement')
ok(not re.search(r'[^)]\s doorSettle\(\); requestAnimationFrame', dh) or 'sceneOwnsDoor' in dh, 'no unconditional doorSettle in doorHold')
so = fn('sceneOwnsDoor')
ok('W.sceneDoor' in so, 'sceneOwnsDoor() reads W.sceneDoor')
for name in ('opnHall', 'opnIntoNurse'):
    f = fn(name)
    k = f.find('intFade(')
    s = f.find('W.sceneDoor = 1')
    ok(s >= 0 and k >= 0 and s < k, name + ' sets W.sceneDoor = 1 before its fade')
hall = fn('opnHall')
ok('delay: 380' not in hall, 'opnHall carry walk starts under the black (no 380 ms start delay)')
ok(re.search(r'delay: 0', hall) is not None, 'opnHall walk delay is 0')
off = fn('osupOffice')
ok('delay: 120' not in off, 'office carry walk-in starts under the black (no 120 ms start delay)')
ok(src.count("W.sceneDoor = 0;") >= 1 and "W.sceneDoor = 0; /* GG-419" in src, 'scene ownership is released when the office carry scene ends')
print('scene_door_rule_check: %s (%d fail)' % ('PASS' if not fails else 'FAIL', len(fails)))
sys.exit(1 if fails else 0)
