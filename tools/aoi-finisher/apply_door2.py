#!/usr/bin/env python3
"""v6.5.79 art-door v2 (Erik t1472u): the west door exterior uses the campus side-exit kit (pale planked landing slab flush to
the wall, two end stubs, cast shadow) + the Art & Music main entrance's doorway treatment (ink frame, slate glass leaves, warm
spill). Replaces the v1 steel fire door / EXIT sign overlay. Static canvas painted once, no loop. Idempotent."""
import sys, re
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
s = open(P, encoding='utf8').read()
TAG = '/* v6.5.79 art-door v2'
if TAG in s: print('already applied'); sys.exit(0)
i = s.index('  /* v6.5.79 art-door (Erik t1457u): the Art & Music west entrance was a floating cream box')
end = '    map.appendChild(c); W.exDoor = c; } catch (e) {} })();\n'
j = s.index(end, i) + len(end)
code = open(__file__.replace('apply_door2.py', 'door2.js'), encoding='utf8').read()
s = s[:i] + code + s[j:]
open(P, 'w', encoding='utf8').write(s); print('applied')
