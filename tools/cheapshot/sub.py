# sub.py EDITS.json : exact unique string replacements in ../../index.html (outside the CSC3 block patch.py owns)
import json, sys, pathlib
p = pathlib.Path(__file__).resolve().parent.parent.parent / 'index.html'
s = p.read_text(encoding='utf-8')
for a, b in json.load(open(sys.argv[1])):
    n = s.count(a)
    if n != 1: sys.exit('count %d for: %s' % (n, a[:80]))
    s = s.replace(a, b)
p.write_text(s, encoding='utf-8'); print('ok', len(s))
