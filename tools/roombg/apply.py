#!/usr/bin/env python3
"""roombg-fix: inject tools/roombg/roombg.js inside the world closure, right after /* CHAL_END */ (after every intGo wrapper). Idempotent."""
import sys, pathlib
here = pathlib.Path(__file__).resolve().parent
idx = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else here.parents[1] / 'index.html')
s = idx.read_text(encoding='utf-8'); js = (here / 'roombg.js').read_text(encoding='utf-8')
if '@@FFF_RBG_BEGIN' in s: print('already applied'); sys.exit(0)
A = '/* CHAL_END */'
assert s.count(A) == 1, s.count(A)
i = s.index(A) + len(A)
assert s[i:i + 40].lstrip().startswith('})(this);'), repr(s[i:i + 40])
s = s[:i] + '\n' + js + s[i:]
idx.write_text(s, encoding='utf-8'); print('applied', idx)
