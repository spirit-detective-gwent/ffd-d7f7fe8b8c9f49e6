#!/usr/bin/env python3
"""tools/sotaredraw/apply.py [index.html]
Inserts (or refreshes) the one marked FFF_SOTAR block in index.html, right after the handheld challenger module (/* CHAL_END */), and bumps
SOTA2.v sota4 -> sota5 so the Sota-scene sheets (hurt/smile/kn/lie) refetch. Idempotent: rerun after editing block.js."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
B0, B1 = '/* @@FFF_SOTAR_BEGIN', '/* @@FFF_SOTAR_END */'
ANCHOR = '/* CHAL_END */\n'
def apply(s):
    if B0 in s:
        i = s.index(B0); j = s.index(B1, i) + len(B1)
        s = s[:i] + s[j + 1 if s[j:j + 1] == '\n' else j:]
    k = s.index(ANCHOR) + len(ANCHOR)
    s = s[:k] + open(os.path.join(HERE, 'block.js'), encoding='utf8').read().rstrip('\n') + '\n' + s[k:]
    s = re.sub(r'"sota_fig":"data:image/[a-z]+;base64,[A-Za-z0-9+/=]+",?', '', s, count=1) # the old embedded model is deleted (block.js re-points IMG.sota_fig at the new hc_sota_fig)
    s = s.replace("v: 'sota4' };", "v: 'sota5' };")
    return s
if __name__ == '__main__':
    s = open(P, encoding='utf8').read(); n = apply(s)
    if n != s: open(P, 'w', encoding='utf8').write(n); print('applied')
    else: print('unchanged')
