"""Ch2 XP model v2: mirrors Ch1's measured ratios (tools/ch2xp/ch1_measured.json) with Ch1's own win rules
(per-foe base by level x grade, 1 level below the party = 50%, 2+ below = flat 1, ceiling, Grinder x0.5 story / xG_REP repeats).
Run: python3 model2.py   (prints the milestone table for every profile and the Ch1 mirror targets)"""
import random, json
NEED = [90, 150, 230, 322]; G = 1.4
def need(l): return NEED[l-1] if l-1 < len(NEED) else round(NEED[-1]*G**(l-len(NEED)))
def tot(l): return sum(need(i) for i in range(1, l))
def lvl(x):
    l = 1
    while x >= tot(l+1): l += 1
    return l
def frac(x): l = lvl(x); return l + (x-tot(l))/need(l)
GM = {'S': 1.0, 'A': 0.75, 'B': 0.5, 'C': 0.25}
# ---- the XP3 tables (what index.html gets) ----
XP3 = dict(
  BASE={5: 4, 6: 5, 7: 6, 8: 7, 9: 8, 10: 9, 11: 10},              # per foe at grade S, by foe level (Ch1: Lv1-5 = 1,1,2,2,3)
  ARC={'open': 5, 'masa': 5, 'goda': 6, 'jin': 7, 'tetsu': 8, 'nails': 9, 'tower': 9, 'kagero': 10},  # grunt level; 40% roll +1
  LT={'kaneda': 15, 'kanzaki': 15, 'ogata': 15, 'flip': 20, 'tsuge': 25},   # first win, flat (Ch1 relays 4-8)
  BOSS={'masa': 25, 'goda': 30, 'jin': 35, 'tetsu': 35, 'nails': 40, 'ban': 40, 'kagero': 100},  # first win, flat (Gouki 50)
  CHAIN=40,                                                        # per faction-chain step, reason 'sqh'
  CEIL=5035, CEIL_N=5, G_HALF=0.5, G_REP=2.25)
PAY = {'c2nq_door': 40, 'c2lm_depot': 20, 'c2lm_game': 20, 'c2lm_arcade': 20, 'c2_masa_after': 300, 'c2_goda': 300, 'c2_jin_after': 310, 'c2_ledger': 320, 'c2_offer': 320, 'c2_eve': 340, 'c2_kagero': 650}
FALL_PICK = {'best': 1, 'mid': .5, 'clash': .2}
START = 792
# route: (arc key, [(kind, count, sub)]) ; kind street = outdoor-like (Grinder x G_REP like Ch1 roamers), base = first clear
ROUTE = [
 ('open',  [('street', 36)], [], None, [], 0, 15),
 ('masa',  [('street', 33), ('base', 19)], [], 'masa', ['c2lm_depot', 'c2_masa_after'], 5, 25),
 ('goda',  [('street', 22), ('base', 15)], ['kaneda'], 'goda', ['c2nq_door', 'c2_goda'], 6, 25),
 ('jin',   [('street', 11), ('base', 20)], ['kanzaki', 'ogata'], 'jin', ['c2lm_game', 'c2_jin_after'], 5, 25),
 ('tetsu', [('base', 12)], [], 'tetsu', ['c2_ledger'], 0, 20),
 ('nails', [('base', 14)], ['flip'], 'nails', ['c2lm_arcade', 'c2_offer'], 6, 20),
 ('tower', [('base', 23)], ['tsuge'], 'ban', ['c2_eve'], 0, 20),
]
CHAIN_FIGHT_MEN = 3      # men in each chain's fight step (the D.fight of facQ), at the arc level
def run(grade='A', answers='best', sq=True, scenes=True, grinder=False, farm=0, seed=1, ceil=True):
    rnd = random.Random(seed); S = dict(px=START, cw=0); src = dict(pick=0, boss=0, sq=0, fight=0, scene=0)
    log = {}
    def add(n, cat, story=False):
        if grinder and story: n = max(1, round(n*0.5))
        S['px'] += n; src[cat] += n
    def foe(L, rep):
        pl = lvl(S['px']); d = pl-L; b = XP3['BASE'][min(11, L)]
        if d >= 2: return 1
        return max(1, b*GM[grade]*(0.5 if d == 1 else 1)*(XP3['G_REP'] if grinder and rep else 1))
    def win(levels, rep, cat='fight'):
        n = sum(foe(L, rep) for L in levels)
        if ceil and not grinder and S['px'] >= XP3['CEIL']:
            S['cw'] += 1; n = 1 if S['cw'] % XP3['CEIL_N'] == 0 else 0
        add(round(n), cat)
    def men(arc, k, rep, cat='fight'):
        a = XP3['ARC'][arc]
        while k > 0:
            m = min(3 if k >= 3 else k, 3); win([a+(1 if rnd.random() < 0.4 else 0) for _ in range(m)], rep, cat); k -= m
    for arc, parts, lts, boss, bonds, chain, ban in ROUTE:
        for kind, k in parts: men(arc, k, kind == 'street')
        for f in range(farm): men(arc, 3, True)               # f repeat groups (held-street callers / garrison refill)
        for lt in lts: add(XP3['LT'][lt]*(XP3['G_HALF'] if grinder else 1), 'boss')
        if sq and chain:
            men(arc, CHAIN_FIGHT_MEN, False, 'sq')
            for i in range(chain): add(XP3['CHAIN'], 'sq', story=True)
        if scenes: add(ban, 'scene', story=True)
        if boss: add(XP3['BOSS'][boss]*(XP3['G_HALF'] if grinder else 1), 'boss')
        for b in bonds: add(PAY[b]*FALL_PICK[answers], 'pick', story=True)
        log[arc] = round(frac(S['px']), 2)
    log['roof'] = round(frac(S['px']), 2); log['roof_px'] = S['px']
    add(XP3['BOSS']['kagero']*(XP3['G_HALF'] if grinder else 1), 'boss'); log['kagero_won'] = round(frac(S['px']), 2)
    add(PAY['c2_kagero']*FALL_PICK[answers], 'pick', story=True); log['end'] = round(frac(S['px']), 2); log['end_px'] = S['px']
    log['src'] = src; return log
def avg(n=24, **kw):
    R = [run(seed=s, **kw) for s in range(1, n+1)]; o = {}
    for k in R[0]:
        if k == 'src': o[k] = {c: round(sum(r[k][c] for r in R)/n) for c in R[0][k]}
        else: o[k] = round(sum(r[k] for r in R)/n, 2)
    return o
PROFILES = {
 'completionist': dict(),
 'main_path': dict(sq=False, scenes=False),
 'halfway': dict(sq=False, scenes=False, answers='mid'),
 'grinder_first': dict(sq=False, scenes=False, grinder=True),
 'grinder_full': dict(grinder=True),
}
def ch1_targets():
    d = json.load(open(__file__.replace('model2.py', 'ch1_measured.json')))
    c = d['completionist|out3|A']; t = {}
    for p in ('main_path', 'halfway', 'grinder_first', 'grinder_full'):
        v = d[p + '|out3|A']
        t[p] = dict(xp_ratio_arrive=round(v['arrive_px']/c['arrive_px'], 3), gap_span_arrive=round((c['arrive']-v['arrive'])/4, 3),
                    gap_span_end=round((c['end']-v['end'])/4, 3))
    return c, t
if __name__ == '__main__':
    c, t = ch1_targets()
    print('Ch1 completionist (out3, A):', c['arrive'], c['end'], c['src'])
    for p, v in t.items():
        print(f"Ch1 {p:14s} xp ratio at Gouki {v['xp_ratio_arrive']}  gap/span arrive {v['gap_span_arrive']}  end {v['gap_span_end']}"
              f"  -> Ch2 mirror roof {9.6-5*v['gap_span_arrive']:.2f} end {10.0-5*v['gap_span_end']:.2f}")
    print()
    for name, kw in PROFILES.items():
        o = avg(**kw); s = sum(o['src'].values())
        print(f"{name:14s} " + ' '.join(f"{k}={o[k]}" for k in ('open', 'masa', 'goda', 'jin', 'tetsu', 'nails', 'tower', 'roof', 'kagero_won', 'end'))
              + f"  roof_px={o['roof_px']:.0f}  shares " + ' '.join(f"{k} {100*v/s:.0f}%" for k, v in o['src'].items()))
    for f in (2, 4, 6, 8):
        o = avg(sq=False, scenes=False, grinder=True, farm=f); print(f'grinder_first farm {f} groups/arc ({f*3*7} men):', o['roof'], o['end'])
    for g in 'SB':
        print('grade', g, 'completionist', avg(grade=g)['roof'], 'main', avg(grade=g, sq=False, scenes=False)['roof'])
