#!/usr/bin/env python3
"""ch2-ban: Chapter 2 Ban revenge arc (CH2_BAN_ARC_DRAFT v3.1), applied to index.html.
Usage (repo root): python3 tools/ch2ban/apply.py [BASE]   BASE defaults to `git show cae5a5c:index.html` (live v6.5.76).
Every edit is an exact-text replace with an asserted count, so a drifted base fails loudly instead of half-applying.
Set CH2BAN_UPTO=<chunk prefix> to stop after a given chunk (used to jscheck chunk by chunk)."""
import subprocess, sys, os, glob, re
from pathlib import Path
R = Path(__file__).resolve().parents[2]
base = sys.argv[1] if len(sys.argv) > 1 else None
s = open(base, encoding='utf8').read() if base else subprocess.check_output(['git', 'show', 'cae5a5c:index.html'], cwd=R).decode('utf8')
LOG = []
def rep(old, new, n=1, tag=''):
    global s
    c = s.count(old)
    if c != n:
        sys.exit('FAIL [%s] expected %d got %d: %r' % (tag, n, c, old[:120]))
    s = s.replace(old, new); LOG.append((tag, n))
def repmin(old, new, tag=''):
    """replace every copy of a phrase that must exist at least once (used for repeated flavour text)"""
    global s
    c = s.count(old)
    if c < 1:
        sys.exit('FAIL [%s] expected >=1 got 0: %r' % (tag, old[:120]))
    s = s.replace(old, new); LOG.append((tag, c))
def span(a, b, new, tag=''):
    """replace the unique text that starts at marker a and ends at the first marker b after it (b included)"""
    global s
    if s.count(a) != 1:
        sys.exit('FAIL [%s] start marker count %d: %r' % (tag, s.count(a), a[:120]))
    i = s.index(a); j = s.find(b, i)
    if j < 0:
        sys.exit('FAIL [%s] end marker missing: %r' % (tag, b[:120]))
    s = s[:i] + new + s[j + len(b):]; LOG.append((tag, 1))
here = Path(__file__).resolve().parent
upto = os.environ.get('CH2BAN_UPTO')
for f in sorted(glob.glob(str(here / 'chunk_*.py'))):
    exec(compile(open(f, encoding='utf8').read(), f, 'exec'))
    if upto and os.path.basename(f).startswith('chunk_' + upto):
        break
(R / 'index.html').write_text(s, encoding='utf8')
print('applied', len(LOG), 'edits:', ', '.join(sorted(set(t.split(':')[0] for t, _ in LOG))))
