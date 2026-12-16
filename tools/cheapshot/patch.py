#!/usr/bin/env python3
"""patch.py [extract]: swaps the @@CSC3 block of index.html (from '  /* @@CSC3 (GGD-334' to the end of F.TD2.paintCS) for tools/cheapshot/csc4.js.
'extract' writes the current block to csc4.js instead. Each anchor must match exactly once."""
import sys, re
from pathlib import Path
HERE = Path(__file__).resolve().parent; IDX = HERE.parent.parent / 'index.html'; SRC = HERE / 'csc4.js'
t = IDX.read_text(encoding='utf-8')
A = '  /* @@CSC3 '
B = "/* @@CSC3_END */" if "/* @@CSC3_END */" in IDX.read_text(encoding='utf-8') else "sayaD(g, scr(J2.handR, ro), a.sw.ang, K"
assert t.count(A) == 1, ('start anchor', t.count(A))
i = t.index(A); j = t.index(B, i); j = t.index('\n', j) + 1
if len(sys.argv) > 1 and sys.argv[1] == 'extract':
    SRC.write_text(t[i:j], encoding='utf-8'); print('extracted', j - i, 'chars'); sys.exit()
new = SRC.read_text(encoding='utf-8')
assert new.startswith(A) and '/* @@CSC3_END */' in new
IDX.write_text(t[:i] + new + t[j:], encoding='utf-8'); print('patched', len(new), 'chars (was', j - i, ')')
