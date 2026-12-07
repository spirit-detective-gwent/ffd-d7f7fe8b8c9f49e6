#!/usr/bin/env python3
"""jinroute: inject tools/jinroute/jr.js (Jin's crew route, FFF_JR) as /* JR_BEGIN */.../* JR_END */ right after /* CA_END */, plus the optional baked
art (tools/jinroute/art/*.webp -> root.JR_ART). Idempotent. Run after every other apply.py in the build order."""
import pathlib, base64, json
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'; here = root / 'tools/jinroute'
s = idx.read_text()
B, E = '/* JR_BEGIN */\n', '/* JR_END */\n'
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
ART = {}
ad = here / 'art'
if ad.exists():
    for f in sorted(ad.glob('*.webp')): ART[f.stem] = 'data:image/webp;base64,' + base64.b64encode(f.read_bytes()).decode()
js = 'root.JR_ART = ' + json.dumps(ART, separators=(',', ':')) + ';\n' + (here / 'jr.js').read_text()
m = '/* CA_END */\n'; assert s.count(m) == 1; i = s.index(m) + len(m)
s = s[:i] + B + js + ('' if js.endswith('\n') else '\n') + E + s[i:]
idx.write_text(s); print('jr injected', len(js), 'art', len(ART))
