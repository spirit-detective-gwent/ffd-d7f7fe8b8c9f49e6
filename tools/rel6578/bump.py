#!/usr/bin/env python3
"""rel-6578: bump build to v6.5.78 / FFF_BUILD v6578 (3 exact anchors, idempotent). usage: bump.py [index.html]"""
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
s = open(p, encoding='utf-8').read(); s0 = s
for old, new in [('data-build="fff-v4">v6.5.77</span>', 'data-build="fff-v4">v6.5.78</span>'),
                 ('window.FFF_BUILD="v6577";', 'window.FFF_BUILD="v6578";'),
                 ("$('#ver').textContent = 'v6.5.77'; var vtag = document.querySelector('#title .vtag'); if (vtag) vtag.textContent = 'v6.5.77';",
                  "$('#ver').textContent = 'v6.5.78'; var vtag = document.querySelector('#title .vtag'); if (vtag) vtag.textContent = 'v6.5.78';")]:
    if new in s: continue
    assert s.count(old) == 1, old
    s = s.replace(old, new)
open(p, 'w', encoding='utf-8').write(s); print('bump', 'changed' if s != s0 else 'no change')
