#!/usr/bin/env python3
"""apply.py: (re)insert tools/hanabi/hanabi2.js (and senko2.js when present) into index.html between their @@ markers, just before the @@FFF_RYOAOI_END line. Idempotent."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); IDX = os.path.join(HERE, '..', '..', 'index.html')
s = open(IDX, encoding='utf-8').read()
for name, b, e in (('hanabi2.js', '/* @@HANABI2_BEGIN', '/* @@HANABI2_END */'), ('senko2.js', '/* @@SENKO2_BEGIN', '/* @@SENKO2_END */'), ('opener2.js', '/* @@OPENER2_BEGIN', '/* @@OPENER2_END */')):
    p = os.path.join(HERE, name)
    if not os.path.exists(p): continue
    blk = open(p, encoding='utf-8').read().rstrip('\n') + '\n'
    if b in s:
        i = s.index(b); j = s.index(e, i) + len(e); j = s.index('\n', j) + 1; s = s[:i] + blk + s[j:]
    else:
        k = s.index('/* @@FFF_RYOAOI_END */'); s = s[:k] + blk + s[k:]
open(IDX, 'w', encoding='utf-8').write(s); print('applied')
