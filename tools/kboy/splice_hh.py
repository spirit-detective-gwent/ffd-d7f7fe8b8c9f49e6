#!/usr/bin/env python3
"""sun1-kboy: re-splice ONLY the HH block (tools/hh/hh.js + hh_banter.js + hh.css) into index.html, in place.
Same assembly as tools/hh/inject.py, without its other side edits (S2ARCFIGHT, portraits), so nothing outside the block moves."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parents[2]; H = R / 'tools/hh'; idx = R / 'index.html'; s = idx.read_text(encoding='utf8')
mod = (H / 'hh.js').read_text(encoding='utf8').replace('/*@@BANTER@@*/', (H / 'hh_banter.js').read_text(encoding='utf8').strip())
mod = mod.replace("'/*@@CSS@@*/'", json.dumps(re.sub(r'\n+', '\n', (H / 'hh.css').read_text(encoding='utf8')).strip()))
B, E = '/* HH_BEGIN v6566-handheld */\n', '\n/* HH_END */\n'
i = s.index(B); j = s.index(E, i) + len(E)
s = s[:i] + B + mod.rstrip('\n') + E + s[j:]
idx.write_text(s, encoding='utf8'); print('spliced', len(mod))
