#!/usr/bin/env python3
"""Wire one uniform set: every cb_<who>_<set>_<base> image from redraw/sets/<set>/out/cb/ becomes a webp in
cbsets/<set>/. Stills -> IMG URL entries (head of window.ASSETS.img); clip sheets -> tools/cardsets/cbclips.json
({cbid: {b, s, m}}), which inject.py writes into cbsets.js (clips are cloned from the base clip on first use).
Old entries for the set are replaced (idempotent). Then run tools/cardsets/inject.py.
usage: wire_set.py <set>"""
import re, sys, json
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
from PIL import Image
CS = Path(_FFD); S = sys.argv[1]; SRC = Path('/workspace/fff-testenv/work/redraw/sets')/S/'out'/'cb'
sys.path.insert(0, str(CS/'tools/cardsets')); import catalog
CLIPS = set(catalog.RYO_CLIPS + catalog.AOI_CLIPS); TOK = 'rd6568'
D = CS/'cbsets'/S; D.mkdir(parents=True, exist_ok=True)
s = open(CS/'index.html').read()
s = re.sub(r'"cb_(?:ryo|aoi)_%s_[a-z0-9_]+":"cbsets/[^"]+",' % S, '', s)
for old in (CS/'cbsets').glob(f'cb_*_{S}_*.webp'): old.unlink()  # pre-folder layout (yankii stills)
cj = CS/'tools/cardsets/cbclips.json'; cb = json.loads(cj.read_text()) if cj.exists() else {}
cb = {k: v for k, v in cb.items() if f'_{S}_' not in k}
ent = []; tot = 0; n_st = n_cl = 0
def save(im, out, big):
    im.save(out, 'WEBP', quality=80 if big else 88, method=4); return out.stat().st_size
for f in sorted(SRC.glob('cb_*.png')):
    k = f.stem; base = k.split(f'_{S}_', 1)[1]; im = Image.open(f).convert('RGBA')
    out = D/f'{k}.webp'; tot += save(im, out, im.width * im.height > 4e6)
    url = f'cbsets/{S}/{k}.webp?v={TOK}'
    if base in CLIPS:
        spec = {'b': base, 's': url}; mp = SRC/'mob'/f'{k}.png'
        if mp.exists():
            mo = D/f'{k}_mob.webp'; tot += save(Image.open(mp).convert('RGBA'), mo, False); spec['m'] = f'cbsets/{S}/{k}_mob.webp?v={TOK}'
        cb[k] = spec; n_cl += 1
    else:
        ent.append(f'"{k}":"{url}",'); n_st += 1
H = 'window.ASSETS={"img":{'; assert s.count(H) == 1
s = s.replace(H, H + ''.join(ent)); open(CS/'index.html', 'w').write(s)
cj.write_text(json.dumps(cb, indent=0, sort_keys=True))
print(S, 'stills', n_st, 'clips', n_cl, 'bytes', tot)
