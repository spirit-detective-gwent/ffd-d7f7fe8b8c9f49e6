#!/usr/bin/env python3
"""export_frames.py LOOK OUTDIR [MOVES] [STEP] [F0,F1]: writes every sampled frame of each move as separate hero / enemy PNGs at their own sheet scale (for tools/sprite_check)."""
import sys, os, json, base64, subprocess, pathlib
HERE = pathlib.Path(__file__).resolve().parent; CS = HERE.parent / 'cheapshot'
look, out = sys.argv[1], sys.argv[2]; moves = (sys.argv[3] if len(sys.argv) > 3 else 'CSAB,CSAF,CSRB,CSRF,AOI,RYO').split(','); step = sys.argv[4] if len(sys.argv) > 4 else '2'
rng = sys.argv[5].split(',') if len(sys.argv) > 5 else None; tmp = '/tmp/mc_exp_%d.js' % os.getpid()
os.makedirs(out, exist_ok=True); n = 0
for mv in moves:
    js = "window.__MV='%s';window.__LOOK='%s';window.__STEP=%s;" % (mv, look, step) + (('window.__F0=%s;window.__F1=%s;' % (rng[0], rng[1])) if rng else '') + (HERE / 'export_frames.js').read_text()
    pathlib.Path(tmp).write_text(js)
    if mv in ('AOI', 'CSAB', 'CSAF'): env = dict(os.environ, LEAD='aoi')
    else: env = dict(os.environ)
    o = subprocess.run(['/workspace/pwenv/bin/python3', 'cslab.py', 'x', 'EVAL', tmp], cwd=CS, capture_output=True, text=True, timeout=900, env=env).stdout
    line = [l for l in o.splitlines() if l.startswith('EVAL ')]
    if not line: print('FAIL export', mv, o[-400:]); continue
    for name, url in json.loads(line[-1][5:]):
        if not url: print('FAIL blank', name); continue
        open(os.path.join(out, name + '.png'), 'wb').write(base64.b64decode(url.split(',', 1)[1])); n += 1
print('frames', n)
