#!/usr/bin/env python3
"""export_amb.py OUTDIR [MOVES] [STEP] [LOOK]: writes every sampled frame of the AMB2 ambush takedowns (RYOB, RYOF, AOIB, AOIF) as separate hero / enemy PNGs
at their own sheet scale (for tools/sprite_check), via peval.py + export_amb.js. Env TREE = the tree to serve (default this worktree). Hero PNGs go to OUTDIR/hero,
enemy PNGs to OUTDIR/enemy."""
import sys, os, json, base64, subprocess, pathlib
HERE = pathlib.Path(__file__).resolve().parent
out = sys.argv[1]; mvs = sys.argv[2] if len(sys.argv) > 2 else 'RYOB,RYOF,AOIB,AOIF'; step = sys.argv[3] if len(sys.argv) > 3 else '1'; look = sys.argv[4] if len(sys.argv) > 4 else 'enforcer'
for d in ('hero', 'enemy'): os.makedirs(os.path.join(out, d), exist_ok=True)
n = 0
for mv in mvs.split(','):
    tmp = '/tmp/amb_exp_%d.js' % os.getpid(); res = '/tmp/amb_exp_%d.json' % os.getpid()
    pathlib.Path(tmp).write_text("window.__MVS='%s';window.__STEP=%s;" % (mv, step) + (HERE / 'export_amb.js').read_text())
    who = 'aoi' if mv.startswith('AOI') else 'ryo'
    o = subprocess.run(['/workspace/pwenv/bin/python3', str(HERE / 'peval.py'), tmp, look, who], capture_output=True, text=True, timeout=900, env=dict(os.environ, EVAL_OUT=res))
    if not os.path.exists(res): print('FAIL export', mv, o.stdout[-300:], o.stderr[-300:]); continue
    for name, url in json.loads(open(res).read()):
        if not url: print('FAIL blank', name); continue
        sub = 'hero' if name.startswith(('ryo_', 'aoi_')) else 'enemy'
        open(os.path.join(out, sub, name + '.png'), 'wb').write(base64.b64decode(url.split(',', 1)[1])); n += 1
    os.remove(res)
print('frames', n)
