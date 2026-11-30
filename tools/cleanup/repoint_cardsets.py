#!/usr/bin/env python3
"""One-off (sun2-cleanup): the cardsets/redraw scripts used /workspace/fff-testenv/work/cardsets (a game worktree, deleted)
as their game tree. Point them at $FFD or the repo that holds the script; the redraw code dir is the repo's
tools/cardsets/redraw. Run from the repo root before repoint.py."""
import re, sys
from pathlib import Path
REPO = Path.cwd()
for p in sorted((REPO / 'tools').rglob('*.py')):
    if p.name.startswith('repoint'): continue
    s = p.read_text(encoding='utf8')
    if '/workspace/fff-testenv/work/cardsets' not in s and "'/workspace/fff-testenv/work/redraw'" not in s and 'v6568/redraw/stills.py' not in s: continue
    k = len(p.relative_to(REPO).parts) - 1
    s = s.replace("sys.path.insert(0, '/workspace/fff-testenv/work/redraw')", "sys.path.insert(0, _FFD + '/tools/cardsets/redraw')")
    s = s.replace("'/workspace/fff-testenv/work/redraw/stills.py'", "_FFD + '/tools/cardsets/redraw/stills.py'")
    def rep(m):
        f, rest = m.group(1), m.group(2)
        if f: return "f'{_FFD}" + rest + "'"
        return "(_FFD + '" + rest + "')" if rest else '_FFD'
    s = re.sub(r"(f?)'/workspace/fff-testenv/out/v6568/cardsets([^']*)'", rep, s)
    lines = s.split('\n')
    # insert definition after the first top-level import line
    i = next(i for i, l in enumerate(lines) if re.match(r'(import |from \S+ import )', l) and not l.startswith('from __future__'))
    lines.insert(i + 1, f"import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[{k}])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)")
    p.write_text('\n'.join(lines), encoding='utf8'); print(p.relative_to(REPO), k)
