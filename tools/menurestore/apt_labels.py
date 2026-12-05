#!/usr/bin/env python3
"""menu-restore: Menu > Player Aptitude pills showed 'undefined3 turns · Guard 4' / 'undefinedup to 6' on the Compassionate path:
lvPerks() keys are bulw / reb, the PL label table had no entry for them. Idempotent. Usage: apt_labels.py index.html"""
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
old = "awake: 'Awakening: ' }; /* v6.5.16 Lv 6-10 */"
new = "awake: 'Awakening: ', bulw: 'Bulwark ', reb: 'Rebound ' }; /* v6.5.16 Lv 6-10; menu-restore: bulw/reb labels (were 'undefined') */"
if new in s: print('already applied'); sys.exit(0)
assert s.count(old) == 1, s.count(old)
s = s.replace(old, new)
s = s.replace("return '<span class=\"apt-pill\">' + PL[k] + v + '</span>';", "return '<span class=\"apt-pill\">' + (PL[k] || '') + v + '</span>';", 1)
open(p, 'w', encoding='utf-8').write(s); print('applied')
