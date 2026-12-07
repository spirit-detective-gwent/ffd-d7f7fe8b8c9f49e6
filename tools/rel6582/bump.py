#!/usr/bin/env python3
"""rel-6582 (crash fix GGD-274): bump build to v6.5.82 / FFF_BUILD v6582 (3 exact anchors, idempotent). usage: bump.py [index.html]"""
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
s = open(p, encoding='utf-8').read(); s0 = s
for old, new in [('data-build="fff-v4">v6.5.81</span>', 'data-build="fff-v4">v6.5.82</span>'),
                 ('window.FFF_BUILD="v6581";', 'window.FFF_BUILD="v6582";'),
                 ("$('#ver').textContent = 'v6.5.81'; var vtag = document.querySelector('#title .vtag'); if (vtag) vtag.textContent = 'v6.5.81';",
                  "$('#ver').textContent = 'v6.5.82'; var vtag = document.querySelector('#title .vtag'); if (vtag) vtag.textContent = 'v6.5.82';")]:
    if new in s: continue
    assert s.count(old) == 1, old
    s = s.replace(old, new)
open(p, 'w', encoding='utf-8').write(s); print('bump', 'changed' if s != s0 else 'no change')
