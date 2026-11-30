#!/usr/bin/env python3
"""sun1 GGD-173: port selected hunks that f1b9eae dropped back into the tools/ sources (so build.py keeps them).
usage: restore_hunks.py <pre_block.js> <cur_block.js> <tools_file.js> <regex selecting hunks by their pre text> [--dry]
Each selected hunk's current lines are located verbatim in the tools file and replaced by the pre-f1b9eae lines."""
import sys, re, difflib
pre, cur, tool, pat = [open(sys.argv[i], encoding='utf-8').read() if i < 4 else sys.argv[i] for i in range(1, 5)]
dry = '--dry' in sys.argv
P, C = pre.split('\n'), cur.split('\n')
T = open(sys.argv[3], encoding='utf-8').read()
rx = re.compile(pat)
n = 0
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, C, P, autojunk=False).get_opcodes():
    if tag == 'equal': continue
    old, new = C[i1:i2], P[j1:j2]
    if not rx.search('\n'.join(new + old)): continue
    if old:
        o = '\n'.join(old) + '\n'; nw = '\n'.join(new) + ('\n' if new else '')
        if T.count(o) == 0 and T.count(nw) >= 1: print('hunk already restored (repeated line)'); continue
        if T.count(o) != 1 and C.count(old[0]) != T.count(o): sys.exit('hunk not unique/absent in tools (%d): %s' % (T.count(o), old[0][:100]))
    else:  # pure insertion: anchor on the line before
        a = C[i1 - 1] + '\n'; o = a; nw = a + '\n'.join(new) + '\n'
        if T.count(o) != 1: sys.exit('anchor not unique (%d): %s' % (T.count(o), a[:100]))
    T = T.replace(o, nw) if T.count(o) > 1 else T.replace(o, nw, 1); n += 1
    print('hunk', tag, 'cur', i1 + 1, '-', len(old), '+', len(new), '|', (new or old)[0].strip()[:110])
if not dry: open(sys.argv[3], 'w', encoding='utf-8').write(T)
print('applied' if not dry else 'dry', n)
