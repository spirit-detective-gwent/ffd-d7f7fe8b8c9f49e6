#!/usr/bin/env python3
"""ch1-script (GGD-193 / GGD-195): Chapter 1 script rewrite + shrine/chase music, applied to index.html.
The dread/sota/kboy_script_edits source tools are not in this repo, and tools/hh + tools/staffroom no longer
rebuild the live index.html byte-for-byte, so this tool is the source of record for these edits.
Usage (repo root): python3 tools/ch1script/apply.py [BASE]   BASE defaults to `git show 406af7a:index.html` (live v6.5.75).
Every edit is an exact-text replace with an asserted count, so a drifted base fails loudly instead of half-applying."""
import subprocess, sys, os, glob
from pathlib import Path
R = Path(__file__).resolve().parents[2]
base = sys.argv[1] if len(sys.argv) > 1 else None
s = open(base, encoding='utf8').read() if base else subprocess.check_output(['git', 'show', '406af7a:index.html'], cwd=R).decode('utf8')
LOG = []
def rep(old, new, n=1, tag=''):
    global s
    c = s.count(old)
    if c != n:
        sys.exit('FAIL [%s] expected %d got %d: %r' % (tag, n, c, old[:120]))
    s = s.replace(old, new); LOG.append((tag, n))
here = Path(__file__).resolve().parent
# chunk_w2h_sotafaces.py is a standalone script (own rep(), reads/writes index.html itself), so it is not exec'd here;
# run it after this tool: python3 tools/ch1script/chunk_w2h_sotafaces.py  (wave-1 merge fix, ch1-int)
STANDALONE = {'chunk_w2h_sotafaces.py'}
for f in sorted(glob.glob(str(here / 'chunk_*.py'))):
    if os.path.basename(f) in STANDALONE: continue
    exec(compile(open(f, encoding='utf8').read(), f, 'exec'))
(R / 'index.html').write_text(s, encoding='utf8')
print('applied', len(LOG), 'edits:', ', '.join(sorted(set(t.split(':')[0] for t, _ in LOG))))
