#!/usr/bin/env python3
"""tools/bossredraw/apply.py [index.html]
Inserts (or refreshes) the one marked FFF_BOSSR block in index.html, right BEFORE the 't3113u: Genji teaching-gym entry camera' comment
(after the BOSSSPEC strike-pose code, so BOSSSPEC.poses exists). It touches nothing else, so it never conflicts with FFF_FLIPR / FFF_PUNKR / FFF_SUITR.
Idempotent: rerun after editing block.js or after a merge."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
B0, B1 = '/* @@FFF_BOSSR_BEGIN', '/* @@FFF_BOSSR_END */'
ANCHOR = '/* t3113u: Genji teaching-gym entry camera.'
def apply(s):
    if B0 in s:
        i = s.index(B0); j = s.index(B1, i) + len(B1)
        s = s[:i] + s[j + 1 if s[j:j + 1] == '\n' else j:]
    k = s.index(ANCHOR)
    return s[:k] + open(os.path.join(HERE, 'block.js'), encoding='utf8').read().rstrip('\n') + '\n' + s[k:]
if __name__ == '__main__':
    s = open(P, encoding='utf8').read(); n = apply(s)
    if n != s: open(P, 'w', encoding='utf8').write(n); print('applied')
    else: print('unchanged')
