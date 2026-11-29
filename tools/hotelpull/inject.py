#!/usr/bin/env python3
"""inject tools/hotelpull/hp.js into index.html right after the FFF_QS module (between markers; re-runnable)."""
import sys, re
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
src = open('tools/hotelpull/hp.js', encoding='utf-8').read().rstrip('\n')
h = open(p, encoding='utf-8').read()
A, B = '/* @@FFF_HP_BEGIN */\n', '\n/* @@FFF_HP_END */\n'
if A in h:
    i = h.index(A); j = h.index(B, i) + len(B); h = h[:i] + A + src + B + h[j:]
else:
    k = h.index("  ev('world:qs:ready');"); k = h.index('})(window);\n', k) + len('})(window);\n'); h = h[:k] + A + src + B + h[k:]
open(p, 'w', encoding='utf-8').write(h); print('ok', len(src))

from pathlib import Path as _NqP
import sys as _NqSys
_NqSys.path.insert(0, str(_NqP(__file__).resolve().parents[1] / 'nq'))
import check_premark as _nqpm
_nqpm.check(p)
print('ok: NQ second-guard pre-mark is absent')

from pathlib import Path as _SkP
import sys as _SkSys
_SkSys.path.insert(0, str(_SkP(__file__).resolve().parents[1] / 'stealth'))
import check_turn as _sktn
_sktn.check(p, parts=('hp',))
print('ok: turn-to-face (look/cone/data-dir) is present')
