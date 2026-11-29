#!/usr/bin/env python3
"""wire.py [index.html]: idempotent. (1) FFF_UNISETS block after FFF_YK, (2) the prize counter's UNI = 2 sets per gang, in index.html's S2P6 block
and in tools/s2/s2p6.js (the counter sells sets; no 'needs the tokkofuku' gate, each set stands alone)."""
import sys, re
from pathlib import Path
R = Path(__file__).resolve().parents[3]
IDX = Path(sys.argv[1]) if len(sys.argv) > 1 else R / 'index.html'
B, E = '/* FFF_UNISETS begin */\n', '\n/* FFF_UNISETS end */\n'
blk = (Path(__file__).parent / 'unisets.js').read_text(encoding='utf8').rstrip('\n')
s = IDX.read_text(encoding='utf8')
if B in s:
    i = s.index(B); j = s.index(E, i) + len(E); s = s[:i] + B + blk + E + s[j:]
else:
    k = '/* FFF_GANGS begin */'; i = s.index(k); s = s[:i] + B + blk + E + '\n' + s[i:]
OLD_UNI = "var UNI = { arc: [['of_yankii', 'yankii', 8], ['of_yankiis', 'yankiis', 6], ['of_yankiil', 'yankiil', 8]], neo: [['of_suit', 'suit', 8]], bat: [['of_hoodie', 'hoodie', 8]], dep: [['of_rider', 'rider', 8]] };"
NEW_UNI = ("/* v6568-tourney: each gang's 2 uniform SETS (a Ryo + Aoi pair each; FFF_UNISETS). Bought yankiis stays yours and wearable, it just isn't stocked here. */\n"
           "  var UNI_COST = 14; var UNI = { arc: [['of_yankii', 'yankii', UNI_COST], ['of_yankiil', 'yankiil', UNI_COST]], neo: [['of_suit', 'suit', UNI_COST], ['of_kitsune', 'kitsune', UNI_COST]], bat: [['of_hoodie', 'hoodie', UNI_COST], ['of_yuhappi', 'yuhappi', UNI_COST]], dep: [['of_rider', 'rider', UNI_COST], ['of_nightrun', 'nightrun', UNI_COST]] };")
OLD_NEED = "need = u[1] !== 'yankii' && !ownedOf('yankii') && fac === 'arc';"
NEW_NEED = "need = false; /* v6568-tourney: sets stand alone */"
def patch(t, name):
    if OLD_UNI in t: t = t.replace(OLD_UNI, NEW_UNI)
    elif 'var UNI_COST' not in t: raise SystemExit('UNI line not found in ' + name)
    if OLD_NEED in t: t = t.replace(OLD_NEED, NEW_NEED)
    return t
s = patch(s, str(IDX)); IDX.write_text(s, encoding='utf8')
P6 = R / 'tools/s2/s2p6.js'; P6.write_text(patch(P6.read_text(encoding='utf8'), str(P6)), encoding='utf8')
print('wired FFF_UNISETS into', IDX)
