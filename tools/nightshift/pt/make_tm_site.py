#!/usr/bin/env python3
"""Test site with the REAL FFF_TURFMAP: a symlink mirror of the worktree whose index.html has /workspace/waga-stealth/wt/tools/turfmap/turfmap.js
inlined (read at build time, never copied into this tree) right before the NSHIFT block, inside the same world closure (exactly where waga-stealth's apply.py puts it,
so c2S / c2Map / c2Pop resolve). usage: make_tm_site.py [out_dir]"""
import os, sys, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT = sys.argv[1] if len(sys.argv) > 1 else '/workspace/night-shift/test/site_tm'
TM = '/workspace/waga-stealth/wt/tools/turfmap/turfmap.js'
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
for n in os.listdir(WT):
    if n in ('index.html', '.git'): continue
    os.symlink(os.path.join(WT, n), os.path.join(OUT, n))
s = open(os.path.join(WT, 'index.html'), encoding='utf-8').read(); js = open(TM, encoding='utf-8').read()
B = '/* NSHIFT_BEGIN night-shift (tools/nightshift) */'
assert s.count(B) == 1
s = s.replace(B, '/* REAL turfmap.js (waga-stealth wt) */\n(function (root) {\n' + js + '\n})(typeof window !== "undefined" ? window : this);\n' + B)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(s); print('site', OUT)
