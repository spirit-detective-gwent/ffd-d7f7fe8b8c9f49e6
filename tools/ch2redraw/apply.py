#!/usr/bin/env python3
"""tools/ch2redraw/apply.py [index.html]: inserts (or refreshes) the marked FFF_C2RD block right after the FFF_SUITR block end (falls back to
`/* FFF_GANGS end */`). Idempotent: rerun after a merge."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
B0, B1 = '/* @@FFF_C2RD_BEGIN', '/* @@FFF_C2RD_END */'
s = open(P, encoding='utf8').read(); o = s
if B0 in s:
    i = s.index(B0); j = s.index(B1, i) + len(B1); s = s[:i] + s[j + 1 if s[j:j + 1] == '\n' else j:]
a = '/* @@FFF_SUITR_END */' if '/* @@FFF_SUITR_END */' in s else '/* FFF_GANGS end */'
e = s.index('\n', s.index(a)) + 1
s = s[:e] + open(os.path.join(HERE, 'block.js'), encoding='utf8').read().rstrip('\n') + '\n' + s[e:]
# DOWN_FIT / LIE_FIT entries for the repainted stems (values from fits.py; Ch2 stems only, every other entry is left as it is)
DF = {'c2_bosoK1_fig_down': [0.94, 59, 240, 180], 'c2_bosoK2_fig_down': [0.94, 60, 241, 181], 'c2_hustlerY_fig_down': [0.94, 58, 240, 180], 'mb2_depotK_fig_down': [0.94, 58, 242, 190],
      'mb2_sentoY_fig_down': [0.94, 54, 243, 197], 'n13sbK_fig_down': [0.94, 61, 240, 179], 'c2_doormanY_fig_down': [0.94, 59, 242, 187], 'ck_cashierK_fig_down': [0.94, 67, 240, 177], 'bf_c2_boss_fig_down': [0.94, 55, 240, 181]}
LF = {'c2_bosoK1_lie': 1.0691, 'c2_bosoK2_lie': 1.0646, 'c2_hustlerY_lie': 1.0735, 'mb2_depotK_lie': 1.073, 'mb2_sentoY_lie': 1.0713, 'n13sbK_lie': 1.0743, 'c2_doormanY_lie': 1.0686, 'ck_cashierK_lie': 1.0664, 'c2_boss_lie': 1.0681}
import re
def table(s, head, vals, fmt):
    i = s.index(head); j = s.index('};', i); t = s[i:j]
    for k, v in vals.items():
        val = fmt(v); rx = re.compile("'" + re.escape(k) + r"': (\[[^\]]*\]|[0-9.]+)")
        t = rx.sub("'" + k + "': " + val, t) if rx.search(t) else t + ", '" + k + "': " + val
    return s[:i] + t + s[j:]
s = table(s, 'var DOWN_FIT = {', DF, lambda v: '[' + ', '.join(str(x) for x in v) + ']')
s = table(s, 'var LIE_FIT = {', LF, lambda v: str(v))
if s != o: open(P, 'w', encoding='utf8').write(s); print('applied')
else: print('unchanged')
