"""v6568-tourney: every walker sheet for every Ch2 gang uniform set (Ryo + Aoi). Existing sheets are kept; missing ones are painted."""
import json, os
F4 = ['front', 'left', 'right', 'back']
SETS = {'arc': [('yankii', 'ryo', 'aoi', 1), ('yankiil', 'ryoL', 'aoiL', 1)],
        'neo': [('suit', 'ofSuitR', 'ofSuitA', 1), ('kitsune', 'neoBR', 'neoBA', 0)],
        'bat': [('hoodie', 'ofHoodR', 'ofHoodA', 1), ('yuhappi', 'batBR', 'batBA', 0)],
        'dep': [('rider', 'ofRideR', 'ofRideA', 1), ('nightrun', 'depBR', 'depBA', 0)]}
EXTRA = [('yankiis', 'ryoS', 'aoiS', 1)]  # the shades look: not a prize-counter set, still filled so it never falls back
def grid(w, s):
    e, wd = 'ext/', 'world/'
    G = {'walk': (e, 8, 4, 208, 272, F4), 'jog': (e, 12 if w == 'ryo' else 8, 4, 208, 272, F4), 'rdy': (e, 4, 4, 208, 272, F4), 'kn': (e, 4, 4, 208, 272, F4),
         'amb': (e, 5, 2, 384, 320, ['right'] * 2), 'ambv': (wd, 5, 4, 384, 448, ['front', 'front', 'back', 'back']), 'gym': (wd, 8, 3, 208, 272, ['right'] * 3),
         'cact': (e, 6, 5, 208, 272, ['front'] * 5), 'pat': (e, 10, 1, 208, 272, ['right']), 'sparkn': (e, 4, 4, 208, 272, F4),
         'gpick': (e, 6, 1, 208, 272, ['front']), 'gplant': (wd, 6, 1, 208, 272, ['front']), 'ppick': (wd, 6, 1, 208, 272, ['front']), 'cin': (e, 6, 1, 208, 272, ['right'])}
    d, c, r, cw, ch, f = G[s]
    return dict(src=f'{d}{w}_{s}.webp', cols=c, rows=r, cw=cw, ch=ch, faces=f)
OLD = ['walk', 'jog', 'rdy', 'kn', 'amb', 'ambv', 'gym']
NEW = ['cact', 'pat', 'sparkn', 'gpick', 'gplant', 'ppick', 'cin']
CAP = ['walk', 'jog', 'rdy']
def sheets(w): return OLD + [s for s in NEW if not (s == 'cin' and w == 'aoi')]
def all_sets(): return [x for g in SETS.values() for x in g] + EXTRA
if __name__ == '__main__':
    J = {}
    for k, sr, sa, old in all_sets():
        for w, sp in (('ryo', sr), ('aoi', sa)):
            for s in sheets(w):
                key = f'of_{w}_{k}_{s}'
                if old and s in OLD: continue  # keep the approved sheet
                j = dict(spec=sp, **grid(w, s))
                if s in ('amb', 'ambv', 'gym', 'jog'): j['opts'] = {'coatMaxW': 60}
                J[key] = j
    json.dump(J, open('jobs_uni.json', 'w'), indent=0); print(len(J), 'jobs')
