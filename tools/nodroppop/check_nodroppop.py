#!/usr/bin/env python3
"""Grep guard (v6568-nodroppop, Erik t905u): enemy drops (street foes 'foe', first mini win 'mini'; Ch1 + Ch2, herbs too) must not
show the centre '+1' pill (#wmatpop). The top-right chips (phMatAdd -> matFlo -> #wmats) must stay. The code is index-only (no
tools/* source writes koQuietMats), so every inject that runs check_premark also runs this.

  python3 tools/nodroppop/check_nodroppop.py [index.html]
or
  import check_nodroppop; check_nodroppop.check(INDEX)
"""
import re, sys

def problems(s):
    bad = []
    if "var KO_DROP_NOPOP = { foe: 1, mini: 1 };" not in s: bad.append('KO_DROP_NOPOP {foe,mini} missing')
    defs = re.findall(r"function koQuietMats\(list, why\) \{[^\n]*", s)
    if len(defs) != 1: bad.append('koQuietMats defined %d times' % len(defs))
    else:
        d = defs[0]; i = d.find("if (KO_DROP_NOPOP[why]) { ev('world:mat:nopop:' + why); return; }"); j = d.find('matPopQ')
        if i < 0 or j < 0 or i > j: bad.append('koQuietMats does not return before queueing the pill for enemy drops')
    if re.search(r"koQuietMats\s*=\s*function[^\n]*matPop", s): bad.append('a koQuietMats wrapper queues the pill itself')
    if re.search(r"healDrops\s*=\s*function[^\n]*(matPopShow|matPopQ)", s): bad.append('healDrops queues the pill directly')
    if not re.search(r"phMatAdd = function \(k, n\) \{\s*var r = _phMatAdd\.apply\(this, arguments\);\s*if \(\(n \| 0\) > 0\) try \{ window\.matFlo\(k, n \| 0\);", s):
        bad.append('phMatAdd -> matFlo top-right chip hook missing')
    return bad

def check(path):
    s = open(str(path), encoding='utf-8').read(); bad = problems(s)
    if bad: raise SystemExit('check_nodroppop FAIL (%s): %s' % (path, '; '.join(bad)))
    return True

if __name__ == '__main__':
    p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
    bad = problems(open(p, encoding='utf-8').read())
    print('check_nodroppop: ' + ('OK' if not bad else 'FAIL ' + '; '.join(bad))); sys.exit(1 if bad else 0)
