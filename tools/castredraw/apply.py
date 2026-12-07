#!/usr/bin/env python3
"""apply.py [tree]: inserts / refreshes the @@FFF_CASTR block right after @@FFF_GOUKIR_END (idempotent). Art: bake.py <tree>/world."""
import sys, os, re
T = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
H = os.path.dirname(os.path.abspath(__file__)); p = os.path.join(T, 'index.html'); s = open(p).read(); b = open(os.path.join(H, 'block.js')).read().strip()
s = re.sub(r'\n?/\* @@FFF_CASTR_BEGIN.*?/\* @@FFF_CASTR_END \*/', '', s, flags=re.S)
m = '/* @@FFF_GOUKIR_END */'; assert s.count(m) == 1
s = s.replace(m, m + '\n' + b, 1); open(p, 'w').write(s); print('applied')
