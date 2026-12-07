import json, glob, os, statistics as st
res = {}
for f in sorted(glob.glob('/workspace/rel6582/mem/tw/*/mem.json')):
    n = os.path.basename(os.path.dirname(f)); _, t, i = n.split('_'); d = json.load(open(f))
    size = {tm: (len(g) if g else 0) for tm, g in d['fought']}
    m = {}
    for r in d['rows']:
        l = r['label']; v = r.get('WPEWebProcess', 0)
        k = ('trio_fight' if size.get(l[6:], 0) == 3 else 'solo_pair_fight') if l.startswith('fight_') else l
        m[k] = max(m.get(k, 0), v); m['PEAK'] = max(m.get('PEAK', 0), v)
    m['errs'] = len(d['errs']); res.setdefault(t, []).append(m)
for t, L in res.items():
    print(t, 'runs', len(L), 'errs', [x['errs'] for x in L])
    for k in ['boot', 'walk', 'solo_pair_fight', 'trio_fight', 'ban', 'kagero', 'end', 'PEAK']:
        xs = [x.get(k, 0) for x in L]; print('   %-16s mean %5d max %5d %s' % (k, st.mean(xs), max(xs), xs))
