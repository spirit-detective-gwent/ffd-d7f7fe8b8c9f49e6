#!/usr/bin/env python3
"""wire_amb2.py [tree]: (re)inserts the @@FFF_AMB2 block (amb2_block.js with amb2.js embedded) right after @@FFF_TD3_END, and the one-line hook at the
top of the regular ambAnim body that hands Aoi's FRONT, Ryo's FRONT and Ryo's BACK regular ambush to FFF_AMB2.play, plus Aoi's BACK (Genji's lesson,
the scripted scenes and Alley Cat untouched).
Idempotent. Does not touch the @@FFF_TD3 block, wire.py or td3_block.js."""
import sys, os, re
T = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
H = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(H, 'amb2.js')).read()
b = open(os.path.join(H, 'amb2_block.js')).read().strip()
b = b.replace('var SRC = function () { /*@@AMB2@@*/ };', 'var SRC = function () {\n' + src + '\n};')
p = os.path.join(T, 'index.html'); s = open(p).read()
s = re.sub(r'\n?/\* @@FFF_AMB2_BEGIN.*?/\* @@FFF_AMB2_END \*/', '', s, flags=re.S)
m = '/* @@FFF_TD3_END */'; assert s.count(m) == 1; s = s.replace(m, m + '\n' + b, 1)
HOOK = "if ((side === 'front' || side === 'back') && root.FFF_AMB2 && W.ambOn && W.ambOn.side === side && W.ambOn.q && W.ambOn.q.s && s === W.ryo && root.FFF_AMB2.play(s, W.ambOn.q, who, side, flip, impact, done, vdir)) return; /* @@AMB2 hook (Erik t3885u-t3891u): the new regular front / back ambushes for Ryo and Aoi (Alley Cat already took the unlocked back tap in ambStrike) */ "
s = re.sub(r"if \(\(?(?:who === 'aoi' && )?side === 'front'.{0,80}root\.FFF_AMB2 .*?/\* @@AMB2 hook .*?\*/ ", '', s)
sig = 'function ambAnim(s, who, side, flip, impact, done, vdir) { '; assert s.count(sig) == 1
s = s.replace(sig, sig + HOOK, 1)
open(p, 'w').write(s); print('wired amb2', len(b))
