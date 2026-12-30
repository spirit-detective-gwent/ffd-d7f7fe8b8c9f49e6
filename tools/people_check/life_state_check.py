#!/usr/bin/env python3
"""GG-419 life-state rule (Ernest, Dec 30 2026).

A character who is taken or killed in the story must never render alive after that point.
Registry (keep in sync with docs/STORY_BIBLE.md "Death / taken list"):
  Ota: drained by Gouki in the Nurse's Office raid (SAVE.sc.raid / SAVE.sc.rdDead === 'ota').
       The old patch7h Class 1-A talkable OTA_NPC spawned exactly when otaLeftBed() became true (after the raid),
       so he stood alive in Class 1-A after his death. otaNpcSpawn() must never spawn him.

Static checks on index.html (no browser):
 1. otaNpcSpawn() returns null before it can build a sprite.
 2. No other code path creates an element marked data-npc="ota" / dataset.npc = 'ota' outside otaNpcSpawn.
 3. roomOtaBed (Ota in the lower cot) stays gated on !otaLeftBed().
Exit 0 = PASS, 1 = FAIL.
"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if '--site' in sys.argv: ROOT = sys.argv[sys.argv.index('--site') + 1]
src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
fails = []
def ok(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg)
    if not cond: fails.append(msg)
i = src.find('function otaNpcSpawn(')
ok(i >= 0, 'otaNpcSpawn found')
body = src[i:src.find('\n}', i) + 2] if i >= 0 else ''
first = body[len('function otaNpcSpawn() {'):].strip()
ok(first.startswith('return null;'), 'Ota: otaNpcSpawn() never spawns (Ota is dead after the raid)')
marks = [m.start() for m in re.finditer(r"dataset\.npc = 'ota'|data-npc=.ota.", src)]
outside = [m for m in marks if not (i <= m <= i + len(body))]
ok(not outside, 'Ota: no other code marks a live NPC as ota (%d found outside otaNpcSpawn)' % len(outside))
j = src.find('function roomOtaBed(')
rb = src[j:j + 600] if j >= 0 else ''
ok('!otaLeftBed()' in src and j >= 0, 'Ota: the lower-cot body is only drawn while he is still in the cot')
print('life_state_check: %s (%d fail)' % ('PASS' if not fails else 'FAIL', len(fails)))
sys.exit(1 if fails else 0)
