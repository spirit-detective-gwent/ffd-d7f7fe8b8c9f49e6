#!/usr/bin/env python3
"""tools/suitsredraw/apply.py [index.html]
Points the FFF_GANGS block's Suit files at the new sheets (c2_suitK1/K2 -> c2_suitN1/N2, c2x_act_suitK1/K2 files, bouncerK -> bouncerN, ck_dealerK -> ck_dealerN) and inserts (or refreshes) the one
marked FFF_SUITR block right after `/* FFF_GANGS end */`. Idempotent: rerun after editing block.js and after a merge (jin-arc, casino-arc, flip-redraw)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
B0, B1 = '/* @@FFF_SUITR_BEGIN', '/* @@FFF_SUITR_END */'
SW = [("GPRE = { c2_suit: 'c2_suitK1', c2_suitR: 'c2_suitK2',", "GPRE = { c2_suit: 'c2_suitN1', c2_suitR: 'c2_suitN2',"),
      ("IMG.c2x_act_suit = wUrl('c2x_act_suitK1'); IMG.c2x_act_suitK2 = wUrl('c2x_act_suitK2');", "IMG.c2x_act_suit = wUrl('c2x_act_suitN1'); IMG.c2x_act_suitK2 = wUrl('c2x_act_suitN2');"),
      ("L.push('c2x_act_suitK1', 'c2x_act_suitK2',", "L.push('c2x_act_suitN1', 'c2x_act_suitN2',"),
      ("wire('bouncer', 'bouncerK',", "wire('bouncer', 'bouncerN',"), ("wire('ck_dealer', 'ck_dealerK',", "wire('ck_dealer', 'ck_dealerN',"), ("wire('ck_bartender', 'ck_dealerK',", "wire('ck_bartender', 'ck_dealerN',")]
def apply(s):
    if B0 in s:
        i = s.index(B0); j = s.index(B1, i) + len(B1); s = s[:i] + s[j + 1 if s[j:j + 1] == '\n' else j:]
    for a, b in SW:
        if a in s: s = s.replace(a, b)
        elif b not in s: raise SystemExit('anchor missing: ' + a[:50])
    k = s.index('/* FFF_GANGS end */'); e = s.index('\n', k) + 1
    return s[:e] + open(os.path.join(HERE, 'block.js'), encoding='utf8').read().rstrip('\n') + '\n' + s[e:]
if __name__ == '__main__':
    s = open(P, encoding='utf8').read(); n = apply(s)
    if n != s: open(P, 'w', encoding='utf8').write(n); print('applied')
    else: print('unchanged')
