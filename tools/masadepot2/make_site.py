"""TEST ONLY: builds a test site (symlinks to the repo + index.html with tools/masadepot2/bkit_test.js injected) for tools/building_check.
usage: python3 tools/masadepot2/make_site.py OUTDIR"""
import os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = sys.argv[1]; os.makedirs(O, exist_ok=True)
for n in os.listdir(R):
    if n in ('index.html', '.git'): continue
    d = os.path.join(O, n)
    if not os.path.lexists(d): os.symlink(os.path.join(R, n), d)
s = open(os.path.join(R, 'index.html'), encoding='utf-8').read(); k = open(os.path.join(R, 'tools/masadepot2/bkit_test.js'), encoding='utf-8').read()
i = s.index('/* GGD355_BEGIN'); open(os.path.join(O, 'index.html'), 'w', encoding='utf-8').write(s[:i] + k + '\n' + s[i:]); print('site', O)
