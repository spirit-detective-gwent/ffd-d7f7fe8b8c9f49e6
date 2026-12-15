#!/usr/bin/env python3
"""coverage.py: runs coverage.js in the real page for every Ch1 / Ch2 enemy in bodytypes.json; writes coverage.json + coverage.md (per enemy, per build)."""
import json, subprocess, pathlib, collections
HERE = pathlib.Path(__file__).resolve().parent
tab = [t for t in json.load(open(HERE / 'bodytypes.json')) if t['ch'] in (1, 2)]
keys = [[t['key'], t['k'], t['ch']] for t in tab]  # street scale: hero k x (C2K / 1.15) for Ch2 crews, the hero's own k in Ch1
js = 'window.__KEYS=%s;' % json.dumps(keys) + (HERE / 'coverage.js').read_text()
(pathlib.Path('/tmp') / 'cov_run.js').write_text(js)
out = subprocess.run(['/workspace/pwenv/bin/python3', 'cslab.py', 'x', 'EVAL', '/tmp/cov_run.js'], cwd=HERE, capture_output=True, text=True, timeout=900).stdout
res = json.loads([l for l in out.splitlines() if l.startswith('EVAL ')][-1][5:])
json.dump(res, open(HERE / 'coverage.json', 'w'), indent=1)
ch = {t['key']: t['ch'] for t in tab}
md = ['| key | ch | build | CSAB | CSAF | CSRB | CSRF | flags |', '|---|---|---|---|---|---|---|---|']
byb = collections.defaultdict(lambda: [0, 0]); nbad = 0
for r in res:
    cells = []
    for mv in ('CSAB', 'CSAF', 'CSRB', 'CSRF'):
        m = r['moves'][mv]; ok = not m['bad']; byb[(r['build'], mv)][0 if ok else 1] += 1; nbad += 0 if ok else 1
        cells.append('ok (%.2f)' % m['worst'] if ok else 'FAIL: ' + '; '.join(m['bad'][:3]))
    md.append('| %s | %d | %s | %s | %s |' % (r['key'], ch[r['key']], r['build'], ' | '.join(cells), '; '.join(r['flags']) or '-'))
md += ['', '| build | move | pass | fail |', '|---|---|---|---|'] + ['| %s | %s | %d | %d |' % (b, mv, v[0], v[1]) for (b, mv), v in sorted(byb.items())]
(HERE / 'coverage.md').write_text('\n'.join(md) + '\n')
print('enemies', len(res), 'move failures', nbad); print('\n'.join(l for l in md if 'FAIL' in l)[:6000])
