#!/usr/bin/env python3
"""limbs.py [OUT.json]: runs limbs.js (every frame of the six ambush takedowns, hero + enemy skeleton segment lengths / standing lengths) and prints the
max ratio per move and every segment over 1.15. Env TREE, LOOK (enforcer), STEP."""
import sys, os, json, subprocess, pathlib
HERE = pathlib.Path(__file__).resolve().parent
tmp = '/tmp/limbs_%d.js' % os.getpid(); res = sys.argv[1] if len(sys.argv) > 1 else '/tmp/limbs_%d.json' % os.getpid()
pathlib.Path(tmp).write_text(os.environ.get("JSPRE", "") + "window.__STEP=%s;window.__MVS=%s;" % (os.environ.get('STEP', '0.25'), json.dumps(os.environ.get('MVS') or '')) + (HERE / 'limbs.js').read_text())
o = subprocess.run(['/workspace/pwenv/bin/python3', str(HERE / 'peval.py'), tmp, os.environ.get('LOOK', 'enforcer'), 'ryo'], capture_output=True, text=True, timeout=900, env=dict(os.environ, EVAL_OUT=res))
try: R = json.load(open(res))
except Exception: print('FAIL', o.stdout[-600:], o.stderr[-900:]); sys.exit(1)
for mv, r in R.items():
    for who in ('hero', 'enemy'):
        m = r.get(who, {}); arms = {k: v for k, v in m.items() if 'arm' in k and '_2d' not in k}; legs = {k: v for k, v in m.items() if 'arm' not in k and '_2d' not in k}; a2 = {k: v for k, v in m.items() if 'arm' in k and '_2d' in k}; m2 = max(a2.items(), key=lambda kv: kv[1][0]) if a2 else None
        ma = max(arms.items(), key=lambda kv: kv[1][0]) if arms else None; ml = max(legs.items(), key=lambda kv: kv[1][0]) if legs else None
        print('%-8s %-5s arm max 3d %s 2d %s  leg max %s' % (mv, who, ma, m2, ml))
    ex = r.get('ex') or []
    if ex and os.environ.get('EX'):
        print('   EXCESS', ' '.join('%s%g:%g' % (sd, f, e) for f, sd, e in ex[::int(os.environ.get('EX'))]))
    mi = r.get('miss') or []
    if mi and os.environ.get('MISS'):
        print('   MISS', ' '.join('%s%g:%g' % (sd, f, e) for f, sd, e in mi))
    ov = r['over']
    if ov:
        segs = {}
        for w, s, f, x, x2 in ov: segs.setdefault((w, s), []).append((f, x, x2))
        for (w, s), L in segs.items(): print('   OVER %s %s f%.2f-%.2f max %.3f (%d frames)' % (w, s, L[0][0], L[-1][0], max(x for _, x, _2 in L), len(L)) + ' 2d max %.3f' % max(x2 for _, _1, x2 in L))
