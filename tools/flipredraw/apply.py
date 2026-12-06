#!/usr/bin/env python3
"""tools/flipredraw/apply.py [index.html]
Inserts (or refreshes) the one marked FFF_FLIPR block in index.html, right after the FFF_YK (Nails questline) module that
used to own Flip's sheets, and points that module's idle-time warm-up at the new files. Idempotent: rerun after editing block.js."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
B0, B1 = '/* @@FFF_FLIPR_BEGIN', '/* @@FFF_FLIPR_END */'
def block():
    b = open(os.path.join(HERE, 'block.js'), encoding='utf8').read().rstrip('\n')
    s2 = os.path.join(HERE, 'block_battle.js')
    b = b.replace('    /*@@STAGE2@@*/', open(s2, encoding='utf8').read().rstrip('\n') if os.path.exists(s2) else '')
    return b
def apply(s):
    if B0 in s:
        i = s.index(B0); j = s.index(B1, i) + len(B1)
        s = s[:i] + s[j + 1 if s[j:j + 1] == '\n' else j:]
    k = s.index("ev('world:yk:err:init:'")
    e = s.index('})();\n', k) + len('})();\n')
    s = s[:e] + block() + '\n' + s[e:]
    s = s.replace("YV.concat(['n13flipY'])", "YV.concat(['n13flipR'])")
    return s
if __name__ == '__main__':
    s = open(P, encoding='utf8').read(); n = apply(s)
    if n != s: open(P, 'w', encoding='utf8').write(n); print('applied')
    else: print('unchanged')
