#!/usr/bin/env python3
"""move_check.py: Alley Cat + Cheap Shot move check for Ch1 enemies (Ernest Dec 15 2026). See README.md.
  usage: move_check.py [--keys a,b] [--moves AOI,RYO,CSAB,CSAF,CSRB,CSRF] [--out DIR]
Writes OUT/move_check.json, OUT/move_check.md and one impact sheet per move (OUT/sheet_<MOVE>.png, a row per enemy). Exit 1 on any FAIL."""
import json, sys, subprocess, pathlib, base64, io
from PIL import Image, ImageDraw
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[1]; CS = ROOT / 'tools/cheapshot'
def arg(n, d=None): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
OUT = pathlib.Path(arg('--out', str(HERE / 'out'))); OUT.mkdir(parents=True, exist_ok=True)
MOVES = arg('--moves', 'AOI,RYO,CSAB,CSAF,CSRB,CSRF').split(',')
# Ch1 scope (Gwent Game Double owns Ch2 body types). Not Alley Cat / Cheap Shot targets: Giants, bosses, sub-bosses; card-battle rivals (hc_); the Gray Coats (no hurt / knockdown frames yet).
EXCL = {'hc_': 'card-battle rival figure, not an overworld enemy', 'gw_': 'Gray Coat: no hurt / knockdown frames yet',
        'kurata': 'sub-boss (mb_cafe): never ambushed', 'mai': 'sub-boss (mb_field): never ambushed', 'bando': 'sub-boss (mb_field): never ambushed', 'mizuno': 'sub-boss: never ambushed',
        's_boy': 'library NPC (Sota), not an overworld enemy', 'cafe_stu': 'cafeteria NPC, not an overworld enemy'}
tab = [t for t in json.load(open(CS / 'bodytypes.json')) if t['ch'] == 1]
want = arg('--keys'); skipped = []
keys = []
for t in tab:
    ex = next((v for p, v in EXCL.items() if t['key'].startswith(p)), None) or ('Giant / boss: never ambushed' if t['build'] in ('Giant', 'boss') else None)
    if want and t['key'] not in want.split(','): continue
    if ex: skipped.append((t['key'], ex)); continue
    keys.append([t['key'], t['k'], t['build']])
js = 'window.__KEYS=%s;window.__MVS=%s;' % (json.dumps(keys), json.dumps(MOVES)) + (HERE / 'move_check.js').read_text()
pathlib.Path('/tmp/mc_run.js').write_text(js)
o = subprocess.run(['/workspace/pwenv/bin/python3', 'cslab.py', 'x', 'EVAL', '/tmp/mc_run.js'], cwd=CS, capture_output=True, text=True, timeout=3000).stdout
res = json.loads([l for l in o.splitlines() if l.startswith('EVAL ')][-1][5:])
nbad = 0; md = ['| enemy | build | ' + ' | '.join(MOVES) + ' |', '|---|---|' + '---|' * len(MOVES)]
for r in res:
    cells = []
    for mv in MOVES:
        m = r['moves'][mv]; nbad += 1 if m['bad'] else 0
        cells.append('ok' if not m['bad'] else 'FAIL: ' + '; '.join(m['bad'][:3]))
    md.append('| %s | %s | %s |' % (r['key'], r['build'], ' | '.join(cells)))
md += ['', 'Skipped (not targets): ' + ', '.join('%s (%s)' % s for s in skipped)]
pics = {}
for r in res:
    for mv, u in r.pop('pics', {}).items(): pics.setdefault(mv, []).append(Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert('RGB'))
for mv, ims in pics.items():
    W = 350 * 4; rows = (len(ims) + 3) // 4; sh = Image.new('RGB', (W, 280 * rows), (20, 22, 28))
    for i, im in enumerate(ims): sh.paste(im, ((i % 4) * 350, (i // 4) * 280))
    sh.save(OUT / ('sheet_%s.png' % mv))
json.dump(res, open(OUT / 'move_check.json', 'w'), indent=1); (OUT / 'move_check.md').write_text('\n'.join(md) + '\n')
print('enemies', len(res), 'moves', len(MOVES), 'fails', nbad, 'skipped', len(skipped))
for l in md:
    if 'FAIL' in l: print(l[:600])
sys.exit(1 if nbad else 0)
