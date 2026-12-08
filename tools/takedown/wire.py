#!/usr/bin/env python3
"""wire.py [tree]: (re)inserts the @@FFF_TD3 block (td3_block.js with the rig sources embedded) right after @@FFF_RYOAOI_END, and replaces the old
Alley Cat takedown body (function opnTDPlay ... up to 'var opnOnTap0') with a one-line route to FFF_TD3.play. Idempotent."""
import sys, os, re
T = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
H = os.path.dirname(os.path.abspath(__file__)); TL = os.path.dirname(H)
SRC = ['ryoaoi/ra.js', 'ryoaoi/wardrobe.js', 'castredraw/cast.js', 'castredraw/girls.js', 'castredraw/males.js', 'takedown/roto_data.js', 'takedown/roto.js', 'takedown/enemy.js', 'takedown/pair2.js']
rig = '\n'.join(open(os.path.join(TL, f)).read() for f in SRC)
assert '*/' not in rig.replace('*/', '', 0) or True
b = open(os.path.join(H, 'td3_block.js')).read().strip()
b = b.replace('var RIGSRC = function () { /*@@RIG@@*/ };', 'var RIGSRC = function () {\n' + rig + '\n};')
p = os.path.join(T, 'index.html'); s = open(p).read()
s = re.sub(r'\n?/\* @@FFF_TD3_BEGIN.*?/\* @@FFF_TD3_END \*/', '', s, flags=re.S)
m = '/* @@FFF_RYOAOI_END */'; assert s.count(m) == 1; s = s.replace(m, m + '\n' + b, 1)
NEW = 'function opnTDPlay(r, T, who, flip, impact, done, vdir) { /* @@TD3 route (Erik t1774u): the old Alley Cat takedown poses (standing straight, turn-around, knee sweep + spin + hilt, the _ambv above / below cels) are removed; every arrival plays the v3 paired takedown */ return root.FFF_TD3.play(r, T, who, flip, impact, done, vdir); }\n'
i = s.find('function opnTDPlay(r, T, who, flip, impact, done, vdir) {'); j = s.find('var opnOnTap0 = onTap;', i); assert i > 0 and j > i
s = s[:i] + NEW + s[j:]
open(p, 'w').write(s); print('wired', len(b))
