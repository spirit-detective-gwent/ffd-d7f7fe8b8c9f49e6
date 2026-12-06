#!/usr/bin/env python3
"""tools/punksredraw/apply.py [index.html]
Inserts (or refreshes) the one marked FFF_PUNKR block in index.html, right BEFORE the FFF_YK (Nails questline) module comment
(Flip's FFF_FLIPR block goes right after that module, so the two never touch). Idempotent: rerun after editing block.js or after a merge."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
B0, B1 = '/* @@FFF_PUNKR_BEGIN', '/* @@FFF_PUNKR_END */'
ANCHOR = '/* v6.5.60 FFF_YK (Nails questline)'
E0, E1, EANCHOR = '/* @@FFF_PUNKR_ENGINE_BEGIN', '/* @@FFF_PUNKR_ENGINE_END */', '/* FFF_CBSETS_BATTLE_END */'
def apply_engine(s):
    if E0 in s:
        i = s.index(E0); j = s.index(E1, i) + len(E1)
        s = s[:i] + s[j + 1 if s[j:j + 1] == '\n' else j:]
    k = s.index(EANCHOR) + len(EANCHOR)
    return s[:k] + '\n' + open(os.path.join(HERE, 'engine.js'), encoding='utf8').read().rstrip('\n') + s[k:]
def apply(s):
    s = apply_engine(s)
    if B0 in s:
        i = s.index(B0); j = s.index(B1, i) + len(B1)
        s = s[:i] + s[j + 1 if s[j:j + 1] == '\n' else j:]
    k = s.index(ANCHOR)
    return s[:k] + open(os.path.join(HERE, 'block.js'), encoding='utf8').read().rstrip('\n') + '\n' + s[k:]
if __name__ == '__main__':
    s = open(P, encoding='utf8').read(); n = apply(s)
    if n != s: open(P, 'w', encoding='utf8').write(n); print('applied')
    else: print('unchanged')
