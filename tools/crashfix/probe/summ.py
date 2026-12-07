import json, glob, os, statistics as st, sys
D = sys.argv[1] if len(sys.argv) > 1 else '/workspace/crash-fix/probe/final'
def moments(rows, mode):
    v = lambda r: r.get('WPEWebProcess', r.get('renderer', 0))
    m = {}
    def put(k, x): m[k] = max(m.get(k, 0), x)
    phase = 'pre'
    for r in rows:
        l = r['label']; x = v(r)
        if mode == 'ch1':
            if l in ('boot',): continue
            if l == 'title': put('title', x)
            elif l == 'newgame' or (l.startswith('ch1:')): put('opening', x)
            elif l.startswith('ch1_battle1'): put('blonde_battle', x)
            elif l.startswith('ch1_after'): put('after_battle', x)
        else:
            if l == 'title': put('title', x)
            elif l in ('c2begin',): put('c2_arrival', x)
            elif l.startswith('ban_battle'): put('ban_battle', x)
            elif l.startswith('gym_battle1'): put('ring_battle', x); phase = 'ring'
            elif l.startswith('gym_after') or (phase == 'ring' and l.startswith('gym:')): put('post_lesson', x)
            elif l.startswith('gym:') or l in ('after_ban', 'lucky7'): put('loss_gym_pre_ring', x)
        if l not in ('boot',): put('PEAK', x)
    return m
res = {}
for f in sorted(glob.glob(D + '/*/mem.json')):
    n = os.path.basename(os.path.dirname(f)); mode, tree, i = n.split('_')
    d = json.load(open(f)); m = moments(d['rows'], mode); m['errs'] = len(d['errs'])
    res.setdefault((mode, tree), []).append(m)
for (mode, tree), L in sorted(res.items()):
    keys = [k for k in L[0] if k != 'errs']
    print(mode, tree, 'runs', len(L), 'errs', [x['errs'] for x in L])
    for k in keys:
        xs = [x.get(k, 0) for x in L]; print('   %-18s mean %5d  max %5d  runs %s' % (k, st.mean(xs), max(xs), xs))
