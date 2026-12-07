import json, glob, os, statistics as st, sys
D = sys.argv[1]; res = {}
for f in sorted(glob.glob(D + '/jr/*/mem.json')):
    n = os.path.basename(os.path.dirname(f)); _, t, i = n.split('_')
    d = json.load(open(f)); res.setdefault(t, []).append({k: v.get('WPEWebProcess', 0) for k, v in d['peaks'].items()} | {'errs': len(d['errs'])})
keys = list(next(iter(res.values()))[0].keys())
for t, L in sorted(res.items()):
    print(t, 'runs', len(L), 'errs', [x['errs'] for x in L])
    for k in keys:
        if k == 'errs': continue
        xs = [x.get(k, 0) for x in L]; print('   %-18s mean %5d  max %5d  %s' % (k, st.mean(xs), max(xs), xs))
