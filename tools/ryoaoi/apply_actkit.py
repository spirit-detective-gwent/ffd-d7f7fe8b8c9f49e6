#!/usr/bin/env python3
"""apply_actkit.py [tree]: inserts / refreshes the @@FFF_ACTKIT block right after @@FFF_RYOAOI_END (idempotent). Art: bake.py jobs=kit,craft,csit, copy the webps to world/."""
import sys, os, re
T = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
H = os.path.dirname(os.path.abspath(__file__)); p = os.path.join(T, 'index.html'); s = open(p).read(); b = open(os.path.join(H, 'actkit.js')).read().strip()
s = re.sub(r'\s*/\* @@FFF_ACTKIT_BEGIN.*?/\* @@FFF_ACTKIT_END \*/', '', s, flags=re.S)
a = '/* @@FFF_RYOAOI_END */'; assert s.count(a) == 1, 'anchor'
s = s.replace(a, a + ' ' + b); open(p, 'w').write(s); print('applied')
