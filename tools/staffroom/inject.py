#!/usr/bin/env python3
"""v6568-staffroom (GGD-107): build the Staff Room annex into index.html (idempotent). Run from anywhere.
 1. tools/hh/inject.py (the HH block from tools/hh/hh.js: Sota's quest, key, challenger rooms + gating)
 2. the SR block (tools/staffroom/sr.js + rooms.json) right after HH_END, inside the same main scope."""
import json, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]; S = R / 'tools/staffroom'
subprocess.run([sys.executable, str(R / 'tools/hh/inject.py')], check=True, cwd=str(R))
idx = R / 'index.html'; s = idx.read_text(encoding='utf8')
G = json.loads((S / 'rooms.json').read_text(encoding='utf8')); G.pop('note', None)
js = (S / 'sr.js').read_text(encoding='utf8').replace('/*@@SRG@@*/null', json.dumps(G, ensure_ascii=True, separators=(',', ':')))
B, E = '/* SR_BEGIN v6568-staffroom */\n', '\n/* SR_END */\n'
if B in s:
    i = s.index(B); j = s.index(E, i) + len(E); s = s[:i] + s[j:]
blk = B + "(function () { try {\n" + js.rstrip('\n') + "\n} catch (eSR) { try { console.warn('SR init', eSR); ev('world:sr:err:init:' + (eSR && eSR.message)); } catch (e2) {} } })();" + E
a = '\n/* HH_END */\n'; i = s.index(a) + len(a)
s = s[:i] + blk + s[i:]
assert s.count(B) == 1 and s.count(E) == 1
idx.write_text(s, encoding='utf8'); print('SR injected', len(js), 'bytes')
