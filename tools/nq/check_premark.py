#!/usr/bin/env python3
"""Fail if NQ.crewSync's Normal pre-mark of the second hotel/wall guard is back in index.html.

After every inject into index.html:
  python3 tools/nq/check_premark.py [index.html]
or, from an inject script:
  from pathlib import Path
  import sys
  sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'nq'))
  import check_premark
  check_premark.check(index_path)
"""
import sys
from pathlib import Path

BAD = (
    'absent second guard counts as down',
    "FFF_HA.n() > 1)) want.forEach",
    "!s.f[c.k + '_1']) s.f[c.k + '_1'] = 1",
)

def check(index='index.html'):
    p = Path(index)
    s = p.read_text(encoding='utf-8')
    hits = [pat for pat in BAD if pat in s]
    if hits:
        raise SystemExit('NQ second-guard pre-mark is back in %s: %s' % (p, hits))
    if 'Do not pre-mark the second hotel / wall guard down' not in s:
        raise SystemExit('NQ keep-posts comment missing from %s (crewSync may have been overwritten)' % p)
    return 0

if __name__ == '__main__':
    check(sys.argv[1] if len(sys.argv) > 1 else 'index.html')
    print('ok: NQ second-guard pre-mark is absent')
