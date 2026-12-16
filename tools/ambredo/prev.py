#!/usr/bin/env python3
"""prev.py MOVE OUT.png F1,F2,... [LOOK] [ZOOM]: quick review strip of one AMB2 move (prev.js via peval.py)."""
import sys, os, json, base64, subprocess, pathlib
HERE = pathlib.Path(__file__).resolve().parent
mv, out, fs = sys.argv[1], sys.argv[2], sys.argv[3]; look = sys.argv[4] if len(sys.argv) > 4 else 'enforcer'; zm = sys.argv[5] if len(sys.argv) > 5 else '2'
tmp = '/tmp/prev_%d.js' % os.getpid(); res = '/tmp/prev_%d.txt' % os.getpid()
pathlib.Path(tmp).write_text("window.__MV='%s';window.__FS=[%s];window.__ZM=%s;" % (mv, fs, zm) + (HERE / 'prev.js').read_text())
o = subprocess.run(['/workspace/pwenv/bin/python3', str(HERE / 'peval.py'), tmp, look, 'aoi' if mv.startswith(('AOI','TD2.AOI')) else 'ryo'], capture_output=True, text=True, timeout=600, env=dict(os.environ, EVAL_OUT=res))
r = open(res).read() if os.path.exists(res) else ''
if not r.startswith('data:'): print('FAIL', r[:300], o.stdout[-500:], o.stderr[-800:]); sys.exit(1)
open(out, 'wb').write(base64.b64decode(r.split(',', 1)[1])); print('ok', out)
