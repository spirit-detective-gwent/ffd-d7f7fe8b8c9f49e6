#!/usr/bin/env python3
"""tools/ch2redraw/apply.py [index.html]: inserts (or refreshes) the marked FFF_C2RD block right after the FFF_SUITR block end (falls back to
`/* FFF_GANGS end */`). Idempotent: rerun after a merge."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
B0, B1 = '/* @@FFF_C2RD_BEGIN', '/* @@FFF_C2RD_END */'
s = open(P, encoding='utf8').read(); o = s
if B0 in s:
    i = s.index(B0); j = s.index(B1, i) + len(B1); s = s[:i] + s[j + 1 if s[j:j + 1] == '\n' else j:]
a = '/* @@FFF_SUITR_END */' if '/* @@FFF_SUITR_END */' in s else '/* FFF_GANGS end */'
e = s.index('\n', s.index(a)) + 1
s = s[:e] + open(os.path.join(HERE, 'block.js'), encoding='utf8').read().rstrip('\n') + '\n' + s[e:]
if s != o: open(P, 'w', encoding='utf8').write(s); print('applied')
else: print('unchanged')
