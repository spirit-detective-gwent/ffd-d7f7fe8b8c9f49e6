#!/usr/bin/env python3
"""Inject tools/takeover/tk.js into index.html just before the FFF_LN block (inside the world closure). Idempotent."""
import sys, re, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'
js = (root / 'tools/takeover/tk.js').read_text()
B, E = '/* TKQ_BEGIN */\n', '/* TKQ_END */\n'
s = idx.read_text()
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
m = '\n/* FFF_LN: the Coin Laundry on Gym Lane'
i = s.index(m) + 1
s = s[:i] + B + js + ('\n' if not js.endswith('\n') else '') + E + s[i:]
idx.write_text(s)
print('injected', len(js), 'at', i)
