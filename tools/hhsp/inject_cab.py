#!/usr/bin/env python3
"""v6568-hhsp: re-inject only the cabinet shell (tools/s2/s2arc_cab.js) between its markers in index.html (tools/s2/build.py rebuilds every S2 block)."""
from pathlib import Path
R = Path(__file__).resolve().parents[2]; idx = R / 'index.html'; s = idx.read_text(encoding='utf8')
B, E = '/* S2ARCCAB_BEGIN v6564-arcade */\n', '\n/* S2ARCCAB_END */\n'
i = s.index(B) + len(B); j = s.index(E, i)
s = s[:i] + (R / 'tools/s2/s2arc_cab.js').read_text(encoding='utf8').rstrip('\n') + s[j:]
idx.write_text(s, encoding='utf8'); print('injected cab')
