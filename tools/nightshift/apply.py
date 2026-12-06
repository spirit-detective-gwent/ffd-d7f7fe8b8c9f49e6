#!/usr/bin/env python3
"""night-shift: inject tools/nightshift/ns.js (FFF_NS) into index.html right after /* DSP_END */ (inside the world closure).
Idempotent: an existing NSHIFT block is replaced with the current ns.js, so re-running gives byte-identical output."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
IDX = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
s = open(IDX, encoding='utf-8').read()
js = open(os.path.join(HERE, 'ns.js'), encoding='utf-8').read().rstrip('\n')
B, E = '/* NSHIFT_BEGIN night-shift (tools/nightshift) */', '/* NSHIFT_END */'
blk = B + '\n' + js + '\n' + E
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s2 = s[:a] + blk + s[b:]
else:
    anchor = '/* DSP_END */'
    if s.count(anchor) != 1: sys.exit('anchor /* DSP_END */ not found exactly once')
    i = s.index(anchor) + len(anchor); s2 = s[:i] + '\n' + blk + s[i:]
if s2 != s:
    open(IDX, 'w', encoding='utf-8').write(s2); print('night-shift: injected')
else: print('night-shift: no change')
