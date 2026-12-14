#!/usr/bin/env python3
"""stakes: the "Building stakes" rule of docs/BUILDING_STANDARD.md (section 19, Erik Dec 14, 2026).

Static, report-only, no browser. Every building or base declares its stakes system as data in buildings.json
(a "stakes" object on its entry). Ch1's hush buildings (Library, Art Wing, Cafeteria, Field, Gym) are declared the
same way under "_ch1_hush", pointing at the existing hush code, so they are DETECTED from index.html and never edited.

  python3 tools/building_check/stakes.py                 # every building + every Ch1 hush building, table
  python3 tools/building_check/stakes.py --building masa_depot [--site DIR] [--json]
  python3 tools/building_check/building_check.py --stakes-only [--building ID]   # same, through the main checker

Declaration (all hook strings are literal substrings that must exist in index.html, inside "block" markers if given):
  "stakes": {
    "system": "Shipments",  "theme": "why it fits this boss",  "status": "live" | "planned",
    "block": ["MDEP_BEGIN", "MDEP_END"],                      # optional: only search between these markers
    "triggers": [{"what": "...", "hooks": [...]}, ...],          # >= 2 in-the-moment plays that move it (Library bar)
    "fail": {"kind": ["boss_hp" | "person_lost" | "fight_setup" | "reward_down"], "what": "...", "hooks": [...]},
    "win":  {"kind": ["spirit" | "ally" | "shortcut" | "reward_up" | "fight_edge"], "what": "...", "hooks": [...]},
    "cap":  {"max": 2, "what": "...", "hooks": [...]},
    "visible": {"live": "...", "live_hooks": [...], "recap": "...", "recap_hooks": [...]},
    "boss_payoff": {"what": "...", "hooks": [...]},              # where it lands in the boss fight
    # Erik t2445u / t2447u (Dec 14, 2026): every bond path, clean win not stealth, one themed path-free cooler
    "clean_win": {"no_knockdown": true, "within_rounds": 4, "back_strike_counts": true, "hooks": [...]},
    each trigger also carries: "role": "fail" | "earn" | "cool", "path_free": true, "meet": ["clean_win", "back_strike", "tap", ...],
    and the themed cooler: "role": "cool", "themed": true, "path_free": true
  }
"""
import json, os, re, sys, argparse

HERE = os.path.dirname(os.path.abspath(__file__))
FAIL_KINDS = {'boss_hp', 'person_lost', 'fight_setup', 'reward_down'}
WIN_KINDS = {'spirit', 'ally', 'shortcut', 'reward_up', 'fight_edge'}   # keeping what you'd otherwise lose is NOT a win
BOND_TOKENS = ['acTapUp', 'opnTD', 'opnHas(', 'gskLive', 'AC[k]', "'alleycat'", 'bondPath', 'STORY.bond(']   # bond-gated openers / flags (Alley Cat is bond-only)
STEALTH_MEET = {'back_strike', 'stealth', 'alley_cat', 'unseen', 'from_behind'}    # ways only a stealth player can meet
MANUAL = ['never applied off-screen: every change comes from play Ryo can answer in the moment',
          'at the cap the boss fight is harder but still winnable (recoverable)',
          'Library-level or better (Erik t2440u): real choices, live consequences, a payoff in the boss fight; judge depth and fun by playing it']

def kinds(x):
    k = (x or {}).get('kind') or []
    return [k] if isinstance(k, str) else list(k)

def needs_stakes(cfg):
    """Bases always; a shop only when a fight or a boss can happen in it (S*). A plain shop is n/a."""
    if cfg.get('type', 'base') == 'base': return True
    return bool(cfg.get('boss')) or (cfg.get('crew') not in (None, '', '^$')) or bool(cfg.get('fights'))

class Src:
    def __init__(s, site):
        s.txt = open(os.path.join(site, 'index.html'), encoding='utf-8', errors='replace').read()
    def scope(s, block):
        if not block: return s.txt, ''
        a, b = s.txt.find(block[0]), s.txt.find(block[1])
        if a < 0 or b < 0 or b < a: return s.txt, 'block markers %s not found; searched the whole file' % block
        return s.txt[a:b], ''

def rule_t2447(st):
    """Erik t2445u + t2447u (Dec 14, 2026). Routes play by enemy type, not all stealth (Jin's route plays a House of Cards
    card style): every trigger works on every bond path, every EARN or COOL trigger can be met by a path-neutral CLEAN WIN
    (no knockdown, or within N rounds; a back strike is one way to count, never the only way), plus one themed path-free cooler."""
    out = []; add = lambda c, s, i='': out.append((c, s, i))
    tr = [t for t in (st.get('triggers') or []) if t.get('hooks')]
    bad = []
    for t in tr:
        hs = ' '.join(t.get('hooks') or [])
        tok = [b for b in BOND_TOKENS if b in hs]
        meet = set(t.get('meet') or [])
        if t.get('path_free') is False: bad.append('"%s": depends on a bond path (path_free false%s)' % (t.get('what', '?')[:60], ', meet ' + ','.join(sorted(meet)) if meet else ''))
        elif t.get('path_free') is not True: bad.append('"%s": path_free not declared true' % t.get('what', '?')[:60])
        elif tok or ('alley_cat' in meet and len(meet) == 1) or 'bond' in meet: bad.append('"%s": depends on a bond path (%s)' % (t.get('what', '?')[:60], ', '.join(tok) or 'meet ' + ','.join(sorted(meet))))
    add('stakes/every_bond_path', 'FAIL' if bad or not tr else 'PASS', '; '.join(bad) or ('no triggers' if not tr else '%d triggers, none read a bond path / bond-only opener' % len(tr)))
    cw = st.get('clean_win') or {}
    cwbad = []
    if not cw: cwbad.append('no "clean_win" declared (win without a knockdown OR within N rounds; back strike one way to count)')
    else:
        if not (cw.get('no_knockdown') is True or isinstance(cw.get('within_rounds'), int)): cwbad.append('clean_win needs no_knockdown true or an int within_rounds')
        if not cw.get('hooks'): cwbad.append('clean_win has no hooks in the game')
    eb = []
    for t in tr:
        if t.get('role') not in ('earn', 'cool') or t.get('themed'): continue
        meet = set(t.get('meet') or [])
        if 'clean_win' not in meet: eb.append('"%s": %s' % (t.get('what', '?')[:60], ('only stealth can meet it (' + ','.join(sorted(meet)) + ')') if meet and meet <= STEALTH_MEET else 'meet does not include clean_win'))
    if not [t for t in tr if t.get('role') == 'earn']: eb.append('no EARN trigger (role "earn") declared')
    add('stakes/clean_win_not_stealth', 'FAIL' if cwbad or eb else 'PASS', '; '.join(cwbad + eb) or 'clean win = %s%s%s' % ('no knockdown' if cw.get('no_knockdown') else '', (' or within %d rounds' % cw['within_rounds']) if isinstance(cw.get('within_rounds'), int) else '', '; back strike also counts' if cw.get('back_strike_counts') else ''))
    co = [t for t in tr if t.get('role') == 'cool' and t.get('themed') and t.get('path_free') is True and not (set(t.get('meet') or []) and set(t.get('meet') or []) <= STEALTH_MEET)]
    add('stakes/themed_path_free_cooler', 'PASS' if co else 'FAIL', ('; '.join(t.get('what', '')[:80] for t in co)) if co else 'no themed path-free cool-off declared (role "cool", themed true, path_free true, not stealth-only)')
    return out

ROUTES = ('arc', 'neo', 'dep', 'bat', 'solo')
def rule_every_route(st, txt):
    """Erik (Dec 14, 2026, hard rule): stakes must work on EVERY route (Nails arc, Jin neo, Masa dep, Hustlers bat, solo).
    buildings.json stakes.routes declares each route "live" or "n/a: <why the base cannot be reached / is not raided there>";
    stakes.route_gate = {hooks: [...must be in the block], forbid: [...must NOT be in the block]} pins the gate so a route-only
    check (e.g. a nailsRun() gate around Heat / the Tab) cannot come back."""
    rt = st.get('routes') or {}; bad = []; live = []
    for r in ROUTES:
        v = rt.get(r)
        if not v: bad.append('route "%s" not declared' % r)
        elif v == 'live': live.append(r)
        elif not (str(v).startswith('n/a:') and len(str(v)) > 24): bad.append('route "%s": must be "live" or "n/a: <reason>" (got %r)' % (r, str(v)[:40]))
    if len(live) < 3: bad.append('only %d routes live; a base is raided on at least three routes' % len(live))
    g = st.get('route_gate') or {}
    if not g.get('hooks'): bad.append('no route_gate hooks (the gate that makes it run on every live route)')
    for h in g.get('hooks') or []:
        if h not in txt: bad.append('route_gate hook missing: ' + h)
    for h in g.get('forbid') or []:
        if h in txt: bad.append('single-route gate still present: ' + h)
    return ('stakes/every_route', 'FAIL' if bad else 'PASS', '; '.join(bad) or 'live on %s; n/a: %s' % (','.join(live), ','.join(r for r in ROUTES if r not in live) or 'none'))

def check_one(bid, cfg, src, boss_hp_only, group='ch2'):
    """-> list of (check, status, info)"""
    out = []; add = lambda c, st, info='': out.append((c, st, info))
    st = cfg.get('stakes')
    if not needs_stakes(cfg):
        add('stakes/declared', 'SKIP', 'n/a: plain shop (no fight, no boss)' + ('; declared anyway' if st else '')); 
        if not st: return out
    if not st:
        add('stakes/declared', 'FAIL', 'no stakes system declared (buildings.json "stakes"); every building or base needs one (section 19)'); return out
    add('stakes/declared', 'PASS' if st.get('status', 'live') == 'live' else 'WARN', '%s (%s)' % (st.get('system', '?'), st.get('status', 'live')))
    txt, note = src.scope(st.get('block'))
    if note: add('stakes/block_markers', 'WARN', note)
    fk, wk = kinds(st.get('fail')), kinds(st.get('win'))
    bad = []
    if not fk or not (st.get('fail') or {}).get('hooks'): bad.append('no FAIL side (failing inside costs nothing)')
    elif set(fk) - FAIL_KINDS: bad.append('unknown fail kind %s' % sorted(set(fk) - FAIL_KINDS))
    if not wk or not (st.get('win') or {}).get('hooks'): bad.append('no WIN side (doing well earns nothing)')
    elif not (set(wk) & WIN_KINDS): bad.append('win kind %s earns nothing beyond avoiding the loss (need one of %s)' % (wk, sorted(WIN_KINDS)))
    add('stakes/two_way', 'FAIL' if bad else 'PASS', '; '.join(bad) or 'fail %s / win %s' % (fk, wk))
    cap = st.get('cap') or {}
    mx = cap.get('max')
    add('stakes/capped', 'PASS' if isinstance(mx, int) and mx > 0 and cap.get('hooks') else 'FAIL', cap.get('what') or 'no cap declared (a bad run must never make the fight unwinnable)')
    v = st.get('visible') or {}
    miss = [w for w in ('live_hooks', 'recap_hooks') if not v.get(w)]
    add('stakes/visible_live_and_recap', 'FAIL' if miss else 'PASS', ('missing: ' + ', '.join(m.replace('_hooks', '') for m in miss)) if miss else 'live: %s | recap: %s' % (v.get('live', ''), v.get('recap', '')))
    tr = [t for t in (st.get('triggers') or []) if t.get('hooks')]
    bp = st.get('boss_payoff') or {}
    lb = []
    if len(tr) < 2: lb.append('%d in-the-moment trigger(s) declared, Library bar needs >= 2 real choices' % len(tr))
    if not bp.get('hooks'): lb.append('no payoff in the boss fight declared')
    add('stakes/library_bar', 'FAIL' if lb else 'PASS', '; '.join(lb) or '%d triggers; payoff: %s' % (len(tr), bp.get('what', '')))
    hooks = []
    for part, hs in [('fail', (st.get('fail') or {}).get('hooks')), ('win', (st.get('win') or {}).get('hooks')), ('cap', cap.get('hooks')),
                     ('live', v.get('live_hooks')), ('recap', v.get('recap_hooks')), ('boss_payoff', bp.get('hooks')), ('clean_win', (st.get('clean_win') or {}).get('hooks'))] + [('trigger', t.get('hooks')) for t in tr]:
        hooks += [(part, h) for h in (hs or [])]
    missing = [('%s: %s' % (p, h)) for p, h in hooks if h not in txt]
    add('stakes/hooks_exist_in_game', 'FAIL' if missing else ('PASS' if hooks else 'SKIP'), ('not in index.html: ' + ' | '.join(missing)) if missing else '%d hooks found' % len(hooks))
    if fk == ['boss_hp'] and boss_hp_only > 2:
        add('stakes/theme_not_always_boss_hp', 'WARN', '%d buildings use boss HP as their only cost; theme it to this boss (section 19.5)' % boss_hp_only)
    else:
        add('stakes/theme_not_always_boss_hp', 'PASS' if st.get('theme') else 'FAIL', st.get('theme') or 'no theme given')
    if group == 'ch2':
        for c, stt, info in rule_t2447(st): add(c, stt, info)
        add(*rule_every_route(st, txt))
    else:
        add('stakes/every_bond_path', 'SKIP', 'Ch1 reference building (never edited); the t2445u/t2447u rules are checked on Chapter 2 buildings')
    for m in MANUAL: add('stakes/' + m.split(':')[0].split(' (')[0].replace(' ', '_')[:40], 'MANUAL', m)
    return out

def run(site, only=None):
    reg = json.load(open(os.path.join(HERE, 'buildings.json'), encoding='utf-8'))
    src = Src(site)
    todo = [(k, v, 'ch2') for k, v in reg.items() if not k.startswith('_')] + [(k, v, 'ch1 hush') for k, v in (reg.get('_ch1_hush') or {}).items() if not k.startswith('_')]
    boss_hp_only = sum(1 for k, v, g in todo if g == 'ch2' and kinds((v.get('stakes') or {}).get('fail')) == ['boss_hp'])
    res = {}
    for k, v, g in todo:
        if only and k != only: continue
        res[k] = {'name': v.get('name', k), 'group': g, 'items': check_one(k, v, src, boss_hp_only, 'ch2' if g == 'ch2' else 'ch1')}
    return res

def verdict(items):
    st = [s for _, s, _ in items]
    return 'FAIL' if 'FAIL' in st else 'n/a' if st and st[0] == 'SKIP' and len(st) == 1 else 'PASS'

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--building'); ap.add_argument('--json', action='store_true')
    a = ap.parse_args(); res = run(a.site, a.building)
    if a.building and not res: sys.exit('unknown building id ' + a.building)
    if a.json: print(json.dumps(res, indent=1, ensure_ascii=False)); return
    print('| building | group | stakes | failing checks |'); print('|---|---|---|---|')
    for k, r in res.items():
        fails = [c.split('/')[1] for c, s, _ in r['items'] if s == 'FAIL']
        print('| %s (%s) | %s | %s | %s |' % (k, r['name'], r['group'], verdict(r['items']), ', '.join(fails) or '-'))
    print()
    for k, r in res.items():
        for c, s, info in r['items']:
            if s in ('FAIL', 'WARN'): print('%-5s %-16s %-36s %s' % (s, k, c, str(info)[:300]))
    sys.exit(1 if any(verdict(r['items']) == 'FAIL' for r in res.values()) else 0)

if __name__ == '__main__':
    main()
