#!/usr/bin/env python3
"""coverage.py: runs coverage.js in the real page for every Ch1 / Ch2 enemy in bodytypes.json; writes coverage.json + coverage.md (per enemy, per build)."""
import json, subprocess, pathlib, collections
HERE = pathlib.Path(__file__).resolve().parent
import sys
CH = [int(c) for c in (sys.argv[sys.argv.index('--ch') + 1].split(',') if '--ch' in sys.argv else ['1', '2'])]
tab = [t for t in json.load(open(HERE / 'bodytypes.json')) if t['ch'] in CH]
keys = [[t['key'], t['k'], t['ch']] for t in tab]  # street scale: hero k x (C2K / 1.15) for Ch2 crews, the hero's own k in Ch1
js = 'window.__KEYS=%s;' % json.dumps(keys) + (HERE / 'coverage.js').read_text()
(pathlib.Path('/tmp') / 'cov_run.js').write_text(js)
SUF = '' if CH == [1, 2] else '_ch' + ''.join(map(str, CH))
# Not overworld enemies: never a Cheap Shot target, reported but kept out of the gate.
EXCL = {'hc_': 'card-battle rival figure (Silent Study regulars; map sprite is an NPC look), not an overworld enemy'}
def excl(k):
    return next((v for p, v in EXCL.items() if k.startswith(p)), None)
if '--reuse' in sys.argv:
    res = json.load(open(HERE / ('coverage%s.json' % SUF)))
else:
  out = subprocess.run(['/workspace/pwenv/bin/python3', 'cslab.py', 'x', 'EVAL', '/tmp/cov_run.js'], cwd=HERE, capture_output=True, text=True, timeout=900).stdout
  res = json.loads([l for l in out.splitlines() if l.startswith('EVAL ')][-1][5:])
json.dump(res, open(HERE / ('coverage%s.json' % SUF), 'w'), indent=1)
ch = {t['key']: t['ch'] for t in tab}
md = ['| key | ch | build | CSAB | CSAF | CSRB | CSRF | flags |', '|---|---|---|---|---|---|---|---|']
byb = collections.defaultdict(lambda: [0, 0]); nbad = 0
for r in res:
    cells = []; ex = excl(r['key'])
    if ex:
        md.append('| %s | %d | %s | excluded | excluded | excluded | excluded | %s |' % (r['key'], ch[r['key']], r['build'], ex)); continue
    for mv in ('CSAB', 'CSAF', 'CSRB', 'CSRF'):
        m = r['moves'][mv]; ok = not m['bad']; byb[(r['build'], mv)][0 if ok else 1] += 1; nbad += 0 if ok else 1
        cells.append('ok (%.2f)' % m['worst'] if ok else 'FAIL: ' + '; '.join(m['bad'][:3]))
    md.append('| %s | %d | %s | %s | %s |' % (r['key'], ch[r['key']], r['build'], ' | '.join(cells), '; '.join(r['flags']) or '-'))
md += ['', '| build | move | pass | fail |', '|---|---|---|---|'] + ['| %s | %s | %d | %d |' % (b, mv, v[0], v[1]) for (b, mv), v in sorted(byb.items())]
(HERE / ('coverage%s.md' % SUF)).write_text('\n'.join(md) + '\n')
print('enemies', len(res), 'excluded', sum(1 for r in res if excl(r['key'])), 'move failures', nbad); print('\n'.join(l for l in md if 'FAIL' in l)[:6000])
sys.exit(1 if nbad else 0)
