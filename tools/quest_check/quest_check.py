#!/usr/bin/env python3
"""quest_check: automated checks of docs/QUEST_MINIGAME_STANDARD.md for quests and minigames.

  python3 tools/quest_check/quest_check.py                          # everything (static + browser), whole Chapter 2 sweep
  python3 tools/quest_check/quest_check.py --static                 # static checks only (about 2 s, no browser)
  python3 tools/quest_check/quest_check.py --quest cq2_nq_west      # strict mode for ONE new quest (must be in quests.json)
  python3 tools/quest_check/quest_check.py --minigame fizz          # strict mode for ONE new EATG item / minigame
  options: --site DIR  --out DIR  --no-input (skip the real-thumb difficulty probes)  --no-shots  --only quests|minigames|balance

Static checks read index.html and docs/GAME_BALANCE.md and report line numbers. Browser checks start a fresh Chapter 2 save at 390x844 touch,
drive the real quest and minigame code, and take screenshots. Report-only: it never edits the game. See README.md."""
import asyncio, json, os, re, sys, time, argparse, bisect
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from qclib import *
import qcjs as X

REG = json.load(open(os.path.join(HERE, 'quests.json')))
TH = REG['thresholds']

class R:
    def __init__(s): s.items = []; s.ran = []; s.facts = {}; s.shots = []
    def add(s, sec, name, status, info='', where=''):
        s.items.append({'section': sec, 'check': name, 'status': status, 'where': where, 'info': info if isinstance(info, (str, int, float)) else json.dumps(info, ensure_ascii=False)[:1400]})
        L(status, sec, name, where, (info if isinstance(info, str) else json.dumps(info, ensure_ascii=False))[:220])

class Src:
    """index.html text + line lookup"""
    def __init__(s, path):
        s.t = open(path, encoding='utf-8').read(); s.nl = [m.start() for m in re.finditer('\n', s.t)]
    def ln(s, pos): return bisect.bisect_right(s.nl, pos) + 1
    def find(s, pat, flags=0, start=0):
        m = re.compile(pat, flags).search(s.t, start); return m
    def lnm(s, m): return s.ln(m.start()) if m else None

def N(x, d=2): return round(x, d)

# ------------------------------------------------------------------ static: balance (Coin Laundry vs Showdown)
def static_balance(r, S, doc, args):
    t = S.t
    m = S.find(r"var GOOD_W = ([\d.]+), BASE_STEP = (\d+), PERF_BONUS = (\d+), SPOT_BONUS = (\d+), RUN_TIMEOUT = ([\d.]+), BARW = (\d+), FX_T = ([\d.]+), INTRO_T = ([\d.]+), LOAD_T = ([\d.]+)")
    m2 = S.find(r"var INK = '#2a211c', CAP = (\d+), PAY_CAP = (\d+), OPEN_BASKETS = (\d+), SPARE_CAP = (\d+), SPARE_COOL = (\d+)")
    if not (m and m2):
        r.add('balance', 'laundry_constants_found', 'FAIL', 'could not find the FFF_LN pay constants (GOOD_W / BASE_STEP / PAY_CAP / SPARE_CAP ...); the checker needs updating', ''); return
    GW, BASE, PERF, SPOT, TO, BARW, FXT, INTRO, LOADT = float(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(4)), float(m.group(5)), int(m.group(6)), float(m.group(7)), float(m.group(8)), float(m.group(9))
    CAP, PCAP, OPENB, SPCAP, SPCOOL = [int(m2.group(k)) for k in (1, 2, 3, 4, 5)]; lnC = S.lnm(m); lnC2 = S.lnm(m2)
    steps = [(a, float(b), float(c)) for a, b, c in re.findall(r"\{ key: '(\w+)', load: \d, kind: '\w+', name: '[^']*', btn: '[^']*', col: '[^']*', dk: '[^']*', T: ([\d.]+), ph: ([\d.]+) \}", t)]
    NS = len(steps)
    if NS != 10: r.add('balance', 'laundry_steps_found', 'FAIL', 'Spin Cycle STEPS table not parsed to 10 steps (2 loads x 5): got %d' % NS, ''); return
    pmax = NS * (BASE + PERF) + SPOT
    streets = r.facts.get('zones', 6); baskets = OPENB + streets      # 3 at opening + 1 per street
    ltot = baskets * pmax
    r.facts['laundry'] = {'base_step': BASE, 'perfect_bonus': PERF, 'spotless_bonus': SPOT, 'steps_per_shift': NS, 'max_per_shift': pmax, 'pay_cap': PCAP, 'spare_cap': SPCAP, 'spare_cooldown_s': SPCOOL, 'shelf_cap': CAP, 'open_baskets': OPENB, 'baskets_in_chapter': baskets, 'chapter_ceiling': ltot, 'steps': steps, 'good_w': GW, 'lines': lnC}
    r.add('balance', 'laundry_pay_cap_binds', 'PASS' if pmax <= PCAP else 'FAIL', {'max_pay_by_formula': pmax, 'PAY_CAP': PCAP, 'note': 'best shift = %d steps x (%d+%d) + %d Spotless = %d; PAY_CAP %d' % (NS, BASE, PERF, SPOT, pmax, PCAP)}, 'L%s' % lnC2)
    # difficulty of the timing windows (random-tap odds); the needle is a triangle wave, so a random tap lands uniformly on the bar
    pf = [2 * ph for _, _, ph in steps]; pg = [2 * (ph + GW) for _, _, ph in steps]
    exp = sum(pg[i] * BASE + pf[i] * PERF for i in range(NS)); spot = 1.0
    for x in pf: spot *= x
    exp += spot * SPOT
    wide = [steps[i][0] for i in range(NS) if pf[i] > TH['perfect_window_max_frac'] or pg[i] > TH['good_or_better_max_frac']]
    r.add('difficulty', 'laundry_timing_windows_not_wide', 'PASS' if not wide else 'FAIL', {'perfect_window_frac': [N(x) for x in pf], 'good_or_better_frac': [N(x) for x in pg], 'limits': [TH['perfect_window_max_frac'], TH['good_or_better_max_frac']], 'wide_steps': wide}, 'L%s' % lnC)
    r.add('difficulty', 'laundry_random_tap_pay_is_low', 'PASS' if exp <= TH['random_tap_pay_max_frac_of_best'] * pmax else 'FAIL', {'random_tap_expected_pay': N(exp), 'best_pay': pmax, 'frac': N(exp / pmax), 'limit': TH['random_tap_pay_max_frac_of_best']}, 'L%s' % lnC)
    r.add('difficulty', 'laundry_spotless_needs_all_perfects', 'PASS' if spot <= TH['random_spotless_max'] else 'FAIL', {'random_tap_spotless_chance': spot, 'limit': TH['random_spotless_max']}, 'L%s' % lnC)
    win = sum(pg) / NS; lo_w, hi_w = TH.get('laundry_win_rate_min', 0.40), TH.get('laundry_win_rate_max', 0.65)
    r.add('difficulty', 'laundry_random_tap_win_rate_40_65', 'PASS' if lo_w <= win <= hi_w else 'FAIL', {'random_tap_good_or_better_rate': N(win, 3), 'random_tap_perfect_rate': N(sum(pf) / NS, 3), 'allowed': [lo_w, hi_w], 'note': 'a "win" is a step that is Good or Perfect; a random tap lands uniformly on the bar; Perfect alone is the narrow green zone'}, 'L%s' % lnC)
    # the same ratio from the live rate() function, when the page is open
    live = r.facts.get('laundry_live_win')
    if live is not None: r.add('difficulty', 'laundry_live_rate_function_win_rate_40_65', 'PASS' if lo_w <= live['good_or_better'] <= hi_w else 'FAIL', live, 'FFF_LN.rate (10000 uniform needle positions per step)')
    # step pace: every step the same speed, both loads
    pace = sorted(set(round(T, 3) for _, T, _ in steps))
    r.add('balance', 'laundry_steady_pace_both_loads', 'PASS' if len(pace) == 1 else 'FAIL', {'half_period_s_per_step': pace, 'loads': 'Whites steps 0-4 and Colors steps 5-9 must share one needle speed'}, 'L%s' % lnC)
    # Showdown (handheld rematch wagers): finite purses, caps
    pm = re.search(r"var HH_PURSE = \{([^}]*)\};", t); cm = re.search(r"var HH_CAP = \{([^}]*)\};", t)
    pa = re.search(r"Object\.assign\(HH_PURSE, \{([^}]*)\}\)", t); ca = re.search(r"Object\.assign\(HH_CAP, \{([^}]*)\}\)", t); o2 = re.search(r"var HH_ORDER2 = \[([^\]]*)\]", t)
    def kv(x): return {a: int(b) for a, b in re.findall(r"(\w+): (\d+)", x.group(1))} if x else {}
    purse, cap = kv(pm), kv(cm); purse.update(kv(pa)); cap.update(kv(ca)); ch2 = re.findall(r"'(\w+)'", o2.group(1)) if o2 else []
    if not (purse and ch2): r.add('balance', 'showdown_constants_found', 'FAIL', 'HH_PURSE / HH_ORDER2 not parsed', ''); return
    tot = sum(purse[k] for k in ch2); caps = [cap[k] for k in ch2]
    r.facts['showdown'] = {'ch2_players': ch2, 'purses': {k: purse[k] for k in ch2}, 'caps': {k: cap[k] for k in ch2}, 'ch2_purse_total': tot, 'lines': S.lnm(pa)}
    mt = TH['assumed_showdown_match_sec']
    meas = r.facts.get('laundry_measured') or {}
    run_s = meas.get('mean_sec') or TH.get('measured_laundry_run_sec') or 27.0
    over = TH.get('laundry_overhead_sec', 12)
    cyc = run_s + over                                     # one shift: the run itself + walking up, Rei's offer and her line after (Work Again skips most of it)
    spare_cyc = max(cyc, SPCOOL)                           # the spare tray is only back SPARE_COOL s after use
    hh_best = max(caps) * 60.0 / mt; hh_avg = (sum(caps) / len(caps)) * 60.0 / mt
    lb = pmax * 60.0 / cyc; lr = exp * 60.0 / cyc; lo = SPCAP * 60.0 / spare_cyc
    run_lo, run_hi = TH.get('laundry_run_sec_min', 25), TH.get('laundry_run_sec_max', 35)
    src = ('MEASURED in this run: %d shifts with a typical-player bot, real clock, mean %.1f s' % (meas['n'], run_s)) if meas else ('quests.json measured_laundry_run_sec = %s s (recorded from a real-time measurement)' % run_s)
    asm = '%s; + %d s walk-up / Rei talk per shift; Showdown rematch assumed %d s (quests.json)' % (src, over, mt)
    ref = 'GAME_BALANCE.md sect. 1.8 (Showdown) has no Coin Laundry figures' if not re.search(r'laundry|FFF_LN', doc, re.I) else 'see GAME_BALANCE.md'
    margin = TH.get('laundry_chapter_margin', 1.25)
    r.add('balance', 'laundry_shift_length_25_to_35_s', 'PASS' if run_lo <= run_s <= run_hi else 'FAIL', {'run_seconds': N(run_s, 1), 'allowed': [run_lo, run_hi], 'source': src}, 'L%s' % lnC)
    r.add('balance', 'laundry_beats_showdown_per_minute_with_baskets', 'PASS' if lr > hh_best else 'FAIL', {'laundry_random_tap_yen_per_min': N(lr, 1), 'laundry_best_yen_per_min': N(lb, 1), 'showdown_best_yen_per_min': N(hh_best, 1), 'showdown_avg_cap_yen_per_min': N(hh_avg, 1), 'cycle_s': N(cyc, 1), 'assumptions': asm}, 'L%s vs L%s' % (lnC, S.lnm(pa)))
    r.add('balance', 'laundry_beats_showdown_per_minute_empty_shelf', 'PASS' if lo > hh_best else 'FAIL', {'laundry_spare_basket_yen_per_min': N(lo, 1), 'showdown_best_yen_per_min': N(hh_best, 1), 'note': 'empty shelf: the lost-and-found tray pays at most %d yen and is back %d s of real time after use, so the best case is %d yen per %.0f s' % (SPCAP, SPCOOL, SPCAP, spare_cyc), 'assumptions': asm}, 'L%s' % lnC)
    r.add('balance', 'laundry_beats_showdown_over_the_chapter', 'PASS' if ltot > tot else 'FAIL', {'laundry_max_chapter_yen': ltot, 'how': '%d baskets (%d at opening + 1 per street, %d streets) x best shift %d' % (baskets, OPENB, streets, pmax), 'showdown_ch2_purse_total': tot, 'ceiling_vs_ceiling': 'Showdown total needs winning every rematch at the bet cap; Laundry total needs a Spotless shift every basket', 'doc': ref}, 'L%s vs L%s' % (lnC, S.lnm(pa)))
    r.add('balance', 'laundry_chapter_total_clears_showdown_with_margin', 'PASS' if ltot >= margin * tot else 'FAIL', {'laundry_max_chapter_yen': ltot, 'showdown_ch2_purse_total': tot, 'ratio': N(ltot / float(tot), 2), 'required_ratio': margin}, 'L%s' % lnC2)
    docok = bool(re.search(r'laundry|FFF_LN', doc, re.I)) and bool(re.search(r'PAY_CAP 50|\u00a550 a shift|\u00a550 per shift', doc)) and bool(re.search(r'GGD-312', doc))
    r.add('balance', 'balance_doc_has_laundry_figures', 'PASS' if docok else 'WARN', 'docs/GAME_BALANCE.md must carry the current Coin Laundry payout figures (2 loads x 5 steps, PAY_CAP 50, spare tray) and the GGD-312 changelog entry: ' + ref, 'docs/GAME_BALANCE.md')

# ------------------------------------------------------------------ static: table games (standard section 7, the Club Kitsune bar; GGD-388 D5 3c)
def _fn_body(text, name):
    """body of the LAST 'function NAME(' in text, by brace matching (skips quoted strings)"""
    ms = list(re.finditer(r'function %s\s*\(' % re.escape(name), text))
    if not ms: return None
    i = text.find('{', ms[-1].end())
    if i < 0: return None
    d = 0; q = None; k = i
    while k < len(text):
        ch = text[k]
        if q:
            if ch == '\\': k += 2; continue
            if ch == q: q = None
        elif ch in '\'"' + chr(96): q = ch
        elif ch == '{': d += 1
        elif ch == '}':
            d -= 1
            if d == 0: return text[i:k + 1]
        k += 1
    return None

def _table_region(S, pairs):
    txt, where = '', []
    for p in pairs:
        ms = list(re.finditer(p[0], S.t, re.M))
        if not ms: return None, 'start anchor not found: %s' % p[0]
        m = ms[p[2]] if len(p) > 2 else ms[0]
        e = re.compile(p[1], re.M).search(S.t, m.end())
        if not e: return None, 'end anchor not found: %s' % p[1]
        txt += S.t[m.start():e.start()] + '\n'; where.append('L%d-L%d' % (S.ln(m.start()), S.ln(e.start())))
    return txt, ' + '.join(where)

def table_discover(S):
    """every table-like thing in the build: casino kit seats (CK2_TS keys), casino kit games (CKG.game dispatch), kabu() calls (story / table mode), TABLE_GAME markers"""
    t = S.t; found = {}
    m = re.search(r"var CK2_TS = \{([^}]*)\}", t)
    for k in (re.findall(r"(\w+): \[", m.group(1)) if m else []): found.setdefault('seat:' + k, S.ln(m.start()))
    for mm in re.finditer(r"\bCK2_TS\.(\w+) = ", t): found.setdefault('seat:' + mm.group(1), S.ln(mm.start()))
    for mm in re.finditer(r"CKG\.game === '(\w+)'\) render", t): found.setdefault('game:' + mm.group(1), S.ln(mm.start()))
    for mm in re.finditer(r"(?<!function )\b(?:\w+\.)?kabu\(function", t):
        found.setdefault('kabu:' + ('table' if 'table:' in t[mm.end():t.find('\n', mm.end())] else 'story'), S.ln(mm.start()))
    for mm in re.finditer(r"TABLE_GAME:\s*(\w+)", t): found.setdefault('marker:' + mm.group(1), S.ln(mm.start()))
    return found

def static_tables(r, S, doc):
    reg = REG.get('tables') or {}; T = {k: v for k, v in reg.items() if not k.startswith('_') and isinstance(v, dict)}
    skip = reg.get('_not_tables', {}) or {}
    found = table_discover(S)
    claimed = set(x for e in T.values() for x in e.get('finds', []))
    loose = sorted(k for k in found if k not in claimed and k not in skip)
    r.add('table', 'every_table_is_registered', 'PASS' if not loose else 'FAIL', {'unregistered': {k: 'L%s' % found[k] for k in loose}, 'found': {k: 'L%s' % v for k, v in sorted(found.items())}, 'not_tables': skip, 'rule': 'standard section 7: every card or table game is a "tables" entry in tools/quest_check/quests.json (a casino seat, a casino game, a kabu() call or a TABLE_GAME: marker)'}, 'quests.json')
    gone = sorted(x for x in claimed if x not in found)
    if gone: r.add('table', 'registered_tables_still_in_the_build', 'WARN', {'not_found_in_index_html': gone}, 'quests.json')
    css_fly = bool(re.search(r"\.c2\.fly\{animation", S.t)); css_flip = bool(re.search(r"\.c2\.flip\{animation", S.t))
    seats = set(k[5:] for k in found if k.startswith('seat:'))
    kitw = re.search(r"var tbl = s && \(([^)]*)\);", S.t); kitkinds = re.findall(r"s\.kind === '(\w+)'", kitw.group(1)) if kitw else []
    kit_sits = bool(re.search(r"root\.ck2Sit\(id, function", S.t))
    lf = r.facts.get('laundry') or {}
    out = {}
    for tid, e in T.items():
        nm = '%s (%s)' % (tid, e.get('name', ''))
        R_, where = _table_region(S, e.get('regions', []))
        if R_ is None: r.add('table', 'region_found', 'FAIL', {'table': nm, 'error': where, 'fix': 'update the regions anchors in quests.json'}, tid); continue
        fails = []
        def chk(name, ok, info, warn=False):
            st = 'PASS' if ok else ('WARN' if warn else 'FAIL')
            if ok is None: st = 'SKIP'
            r.add('table', '%s__%s' % (tid, name), st, dict(info, table=e.get('name', '')), where)
            if st == 'FAIL': fails.append(name)
        # 1 a sit-down chair starts it
        sk = e.get('seat')
        if sk:
            lit = bool(re.search(r"ck2Sit\('%s'" % re.escape(sk), S.t)); kit = sk in kitkinds and kit_sits
            chk('sit_down_chair_starts_it', sk in seats and (lit or kit), {'seat': sk, 'in_CK2_TS': sk in seats, 'ck2Sit_call': 'literal' if lit else ('casino ckOpen wrapper' if kit else None)})
        elif e.get('sit_re'):
            ok = bool(re.search(e['sit_re'], S.t)); chk('sit_down_chair_starts_it', ok, {'seat': None, 'own_sit': e['sit_re'], 'note': 'its own sit-down, not the casino chair kit'})
        else: chk('sit_down_chair_starts_it', False, {'seat': None, 'note': 'no sit-down chair starts this game'})
        # 2 seated NPC players play their own visible hands and react
        n = int(e.get('npc_seats', 0)); hr = e.get('npc_hand_re'); rr = e.get('npc_react_re')
        hok = bool(hr and re.search(hr, R_)); rok = bool(rr and re.search(rr, R_))
        if e.get('solo'): chk('seated_npc_players_play_and_react', None, {'solo': True, 'why': e.get('solo_why', 'a solo table or a wheel: the seated NPC rule is for multi-seat card tables')})
        else: chk('seated_npc_players_play_and_react', n >= 1 and hok and rok, {'npc_seats': n, 'visible_npc_hands': hok, 'npc_reactions': rok, 'rule': 'at least one seated NPC player with a hand you can see, who reacts when they win or bust'})
        # 3 chip UI + deal and flip animations
        chip = bool(re.search(r"chipRow\(|className = 'chip'|class=\"chip", R_)) and 'ck2t' in R_
        chk('casino_chip_ui', chip, {'chip_row': chip, 'note': 'the casino kit chip buttons on the .ck2t felt'})
        if e.get('kind', 'card') == 'card':
            deal = bool(re.search(r"\.fly = 1|\bfly = 1|\bfly: 1", R_)) and css_fly
            rv = e.get('reveal_re'); rvm = re.search(rv, R_) if rv else None
            kind = None
            if rvm: kind = 'flip' if ('flip = 1' in rvm.group(0) and css_flip) else ('slide' if 'fly = 1' in rvm.group(0) else 'other')
            chk('real_deal_animation', deal, {'deal_fly': deal})
            chk('real_flip_animation', kind == 'flip', {'reveal': kind, 'note': 'the face-down card turns over with the .c2.flip animation' if kind == 'flip' else ('the face-down card is re-dealt with the deal slide, not turned over' if kind == 'slide' else 'no animated reveal of a face-down card')}, warn=(kind is not None))
        else:
            chk('real_deal_animation', None, {'note': 'not a card game (%s)' % e.get('kind')})
        # 4 results, stamps and pops never cover cards or labels
        WIN = r"querySelector\('#winpop'\)[^;]*;\s*if \(w\) \{ w\.textContent = [^;]*; w\.className = 'on'"
        centre = re.search(WIN, R_)
        if not centre and re.search(r"ck2tPop\(", R_):  # the kit pop helper: centre pop only if its body still lights #winpop
            pb = _fn_body(S.t, 'ck2tPop') or ''
            centre = re.search(WIN, pb) or (re.search(r"#winpop", pb) and re.search(r"#winpop", pb))
        chk('pops_never_cover_cards_or_labels', not centre, {'kit_centre_pop': S.ln(S.t.find(centre.group(0))) if centre else None, 'measured': e.get('pop_measured', ''), 'rule': 'the kit centre pop (#winpop, top 34% of the frame) lands on the dealer hand; results go on an edge ribbon or the status row'})
        # 5 yen readable, state saves, a reload cannot dodge a loss
        bar = bool(re.search(r"class=\"yen\"|class=\"purse\"|className = 'yen'|ck2tTop\(", R_)); fmt = bool(re.search(r"yenText\(|\byt\(|\bktYen\(|\\u00a5' \+", R_))
        yen = bar and fmt
        chk('yen_readable', yen, {'yen_shown_on_the_table': bar, 'yen_formatted': fmt})
        if e.get('stakes') == 'story':
            chk('state_saves_no_reload_dodge', None, {'why': e.get('stakes_why', 'story game')})
        else:
            via = e.get('save_via', []); proof = [p for p in e.get('save_proof', []) if not re.search(p, R_)]
            res = {}
            fns = e.get('bet_fn') if isinstance(e.get('bet_fn'), list) else [e.get('bet_fn')]
            for fn in fns + [e.get('result_fn')]:
                b = _fn_body(R_, fn) if fn else None
                res[fn] = bool(b and (re.search(r"fffMoneySave", b) or any(re.search(v, b) for v in via)))  # plain save() is deferred while a table panel is open (W.dlg), so it does not count
            rel = bool(re.search(e['reload_re'], R_)) if e.get('reload_re') else True  # no reload_re: bets come straight out of SAVE.items (no table stack to recover)
            chk('state_saves_no_reload_dodge', all(res.values()) and not proof and rel, {'saves_at': res, 'save_hooks_unproven': proof, 'reload_recovers_stack': rel, 'rule': 'the bet and the result are written when they happen (root.fffMoneySave; a plain save() waits until the panel closes), and a stack left on the table comes back on load, so a reload cannot undo a loss'})
        # 6 high stakes: house edge + nightly cap, documented, below the Coin Laundry
        if e.get('high_stakes'):
            em = re.search(e.get('edge_re', '$^'), R_); cm = re.search(e.get('cap_re', '$^'), R_)
            edge = int(em.group(1)) if em else 0; cap = int(cm.group(1)) if cm else 0
            dm = re.search(e.get('doc_re', '$^'), doc, re.M); dsec = doc[dm.start():dm.start() + 6000] if dm else ''
            dok = bool(dsec and re.search(r'house', dsec, re.I) and re.search(r'cap', dsec, re.I) and ('%d%%' % edge in dsec) and ('\u00a5%d' % cap in dsec))
            best = lf.get('max_per_shift'); baskets = 1 + int(r.facts.get('zones', 6)) // 2      # nights = streets // 2 (nightNow), the +1 is the opening night
            ceil = lf.get('chapter_ceiling') or 0
            under = bool(best) and cap <= best and baskets * cap < ceil
            chk('high_stakes_edge_cap_documented_under_laundry', edge > 0 and cap > 0 and dok and under, {'house_cut_pct': edge, 'nightly_cap_yen': cap, 'doc_section': bool(dm), 'doc_has_numbers': dok, 'laundry_best_basket': best, 'laundry_chapter_ceiling': ceil, 'table_chapter_ceiling': baskets * cap, 'nights': baskets, 'rule': 'cap <= best Laundry basket and nights x cap < the Laundry chapter ceiling (GAME_BALANCE section 7.5)'})
        else:
            chk('high_stakes_edge_cap_documented_under_laundry', None, {'why': e.get('high_stakes_why', 'not a high-stakes table')})
        if fails and e.get('note'): r.add('table', '%s__note' % tid, 'INFO', {'note': e['note'], 'failing': fails}, where)
        out[tid] = fails
    r.facts['tables'] = out
    bad = {k: v for k, v in out.items() if v}
    r.add('table', 'table_games_meet_the_club_kitsune_bar', 'PASS' if not bad else 'FAIL', {'failing': bad, 'passing': sorted(k for k, v in out.items() if not v)}, 'standard section 7')

# ------------------------------------------------------------------ static: EATG items, sold food/drink, bot hooks
def static_eatg(r, S):
    t = S.t
    i = t.find('var ITEMS = {\n/* GGD-51 eatg */'); j = t.find('root.EATG = {', i)
    if i < 0 or j < 0: r.add('minigame', 'eatg_table_found', 'FAIL', 'EATG ITEMS table anchor missing', ''); return {}
    blk = t[i:j]; starts = [(m.group(1), m.group(2), m.start()) for m in re.finditer(r"\n  ([a-z0-9_]+): \{ game: '(\w+)'", blk)]
    starts += [(m.group(1), m.group(2), m.start()) for m in re.finditer(r"\n\s*ITEMS\.([a-z0-9_]+) = \{ game: '(\w+)'", blk)]   # GGD-378 ph2: items defined inside the udon IIFE (kake, tsukimi, nabe) and the new drinks
    starts.sort(key=lambda x: x[2])
    items = {}
    for k, (name, game, pos) in enumerate(starts):
        end = starts[k + 1][2] if k + 1 < len(starts) else len(blk); seg = blk[pos:end]; head = seg.split('rows:')[0]
        num = {a: float(b) for a, b in re.findall(r"\b(\w+): (-?\d+(?:\.\d+)?)(?=[,\s}])", head) if a not in ('base', 'startHp', 'startSp')}
        flags = sorted(f for f in ('pull', 'tofu', 'curry', 'ice', 'egg', 'prep') if re.search(r"\b%s: " % f, head))
        tier = (re.search(r"tier: '(\w+)'", head) or [None, ''])[1]; kind = (re.search(r"kind: '(\w+)'", head) or [None, ''])[1]; tw = (re.search(r"\btw: '(\w+)'", head) or [None, ''])[1]; tw = tw or (re.search(r"\bxtw: '(\w+)'", head) or [None, ''])[1] or (re.search(r"\bxtw: '(\w+)'", seg) or [None, ''])[1]   # GGD-378: the bite twist is part of the mechanic
        win = (re.search(r"win: \['WIN', '([^']*)'", seg) or [None, ''])[1]; en = (re.search(r"\ben: '([^']*)'", head) or [None, ''])[1]; tag = (re.search(r"tag: '([^']*)'", head) or [None, ''])[1]
        items[name] = {'game': game, 'tier': tier, 'kind': kind, 'num': num, 'flags': flags, 'win': win, 'en': en, 'tag': tag, 'line': S.ln(i + pos + 1), 'tw': tw, 'sig': json.dumps([game, tier, num, flags, tw], sort_keys=True)}
    r.facts['eatg_items'] = {k: {x: v[x] for x in ('game', 'tier', 'kind', 'win', 'line')} for k, v in items.items()}
    # sold food/drink (shop catalogs) and their minigame link
    eat_game = {}
    m = re.search(r"EAT_GAME = \{([^}]*)\}", t)
    if m: eat_game = {a: b for a, b in re.findall(r"'([^']+)': '(\w+)'", m.group(1))}
    sold = {}; nogame = []; bag = []
    for m in re.finditer(r"\{ id: '(\w+)'([^{}]*)\}", t):
        seg = m.group(2)
        if 'cost:' not in seg: continue
        hp = re.search(r"\bhp: (\d+)", seg); sp = re.search(r"\bsp: (\d+)", seg); dr = re.search(r"\bdrink: 1", seg); kk = re.search(r"\bk: '(\w+)'", seg)
        other = re.search(r"\b(full|tea|spOnly|both): ", seg)
        food = bool((hp and int(hp.group(1))) or (sp and int(sp.group(1))) or dr or other or (kk and kk.group(1) in ('soda', 'heal')))
        if not food or m.group(1) in REG.get('not_food', []): continue
        nm = (re.search(r"\bn: '([^']*)'", seg) or [None, m.group(1)])[1]; eat = re.search(r"\beat: '(\w+)'", seg); line = S.ln(m.start())
        if eat: sold.setdefault(eat.group(1), []).append((m.group(1), nm, line))
        elif m.group(1) in items: sold.setdefault(m.group(1), []).append((m.group(1), nm, line))   # the shop opens EATG with the item id itself (udonGame / bag path)
        elif nm in eat_game: sold.setdefault(eat_game[nm], []).append((m.group(1), nm, line))
        elif kk and kk.group(1) in ('soda', 'heal'): bag.append((m.group(1), nm, line))   # bag items: eaten/drunk through the generic soda / candy EATG path (eatgSoda, candy)
        else: nogame.append((m.group(1), nm, line))
    for v in eat_game.values(): sold.setdefault(v, []).append(('(bag)', v, S.ln(m.start()) if m else 0))
    r.facts['sold'] = {k: [x[2] for x in v] for k, v in sold.items()}; r.facts['sold_via_bag_soda_path'] = bag
    missing = [(a, b, 'L%d' % c) for a, b, c in nogame]
    r.add('minigame', 'every_sold_food_drink_has_a_prep_minigame', 'PASS' if not missing else 'FAIL', {'sold_without_a_minigame': missing, 'rule': 'standard sect. 2: every food or drink a shop sells needs its own fitting prep minigame', 'sold_with_one': sorted(sold)}, 'shop catalogs')
    bad = [k for k in sold if k not in items]
    r.add('minigame', 'sold_items_exist_in_eatg_table', 'PASS' if not bad else 'FAIL', {'missing_in_ITEMS': bad}, 'L%d' % S.ln(i))
    # reskins: items sold from the shops whose mechanics signature is identical
    groups = {}
    for k in sold:
        if k in items: groups.setdefault(items[k]['sig'], []).append(k)
    dup = {tuple(v): [items[x]['line'] for x in v] for v in groups.values() if len(v) > 1}
    r.add('minigame', 'no_reskins_among_sold_items', 'PASS' if not dup else 'FAIL', {'identical_mechanics_sold_as_different_foods': [{'items': list(k), 'lines': v} for k, v in dup.items()], 'rule': 'same game + same tier/flags + same numbers = a reskin; each food needs its own fitting mechanic (innovation allowed)'}, 'L%d' % S.ln(i))
    fam = {}
    for k, v in items.items(): fam.setdefault(v['game'], []).append(k)
    r.add('minigame', 'few_foods_per_game_family', 'WARN' if any(len(v) > 6 for v in fam.values()) else 'PASS', {g: len(v) for g, v in fam.items()}, 'L%d' % S.ln(i))
    dn = [(a, b) for a, b in [(x, y) for x in items for y in items if x < y] if items[a]['en'] and items[a]['en'] == items[b]['en'] and items[a]['tag'] == items[b]['tag']]
    r.add('minigame', 'no_duplicate_table_entries', 'PASS' if not dn else 'WARN', {'same name+tag': [(a, b, items[a]['line'], items[b]['line']) for a, b in dn]}, 'L%d' % S.ln(i))
    # FFF_EATG_BOT / auto-win hooks
    assign = [S.ln(m.start()) for m in re.finditer(r"FFF_EATG_BOT\s*=[^=]", t)]
    uses = [S.ln(m.start()) for m in re.finditer(r"bot: root\.FFF_EATG_BOT", t)]
    ob = S.find(r"o\.bot \? makeBot\(o\.item, o\.bot\)")
    r.add('difficulty', 'no_auto_win_bot_assigned_in_the_build', 'PASS' if not assign else 'FAIL', {'assignments_of_FFF_EATG_BOT': assign}, '')
    r.add('difficulty', 'auto_win_hook_is_reachable_in_production', 'WARN' if uses and ob else 'PASS', {'pass_through_lines': uses, 'open_takes_a_bot_at': S.lnm(ob), 'note': 'anything on the page can set window.FFF_EATG_BOT before a meal and the run plays itself (makeBot, line %s). Gate it behind a test-only flag so a shipped build cannot auto-win.' % S.lnm(ob)}, 'L%s' % S.lnm(ob))
    bt = S.find(r"function biteTap\(\) \{"); be = t.find('function biteUpdate', bt.start()) if bt else -1
    if bt and be > 0:
        body = t[bt.start():be]
        pen = re.search(r"endRun\('bad'", body)
        r.add('difficulty', 'bite_games_penalize_mashing', 'PASS' if pen else 'FAIL', {'tap_handler': 'biteTap L%d' % S.lnm(bt), 'finding': 'no bad-run path inside biteTap: every tap only adds tapP (%s) and the run ends in a win at the fill line; tapping faster can never lose' % (BITE_TIERS(t)), 'tiers': BITE_TIERS(t)}, 'L%d' % S.lnm(bt))
    for k, v in items.items():
        if 'FULL' in v['win'].upper() and v['game'] == 'bite':
            r.add('difficulty', 'full_heal_win_needs_harder_play', 'WARN', {'item': k, 'win_reward': v['win']}, 'L%d' % v['line'])
    return items

def BITE_TIERS(t):
    m = re.search(r"var BITE_TIER = (\{.*?\}\s*\}), BITE_FLOOR", t)
    return m.group(1)[:200] if m else '?'

# ------------------------------------------------------------------ static: tutorial / quit / sound / arcade / quest completion
def static_ux(r, S, items):
    t = S.t
    ln_ = S.find(r"var INSTR = 'Tap when the needle hits the green zone!'")
    r.add('minigame', 'laundry_tutorial_text_always_on_screen', 'PASS' if ln_ else 'FAIL', 'INSTR line is drawn in the header every shift; Rei also explains the game once (REI_INTRO, L.met)', 'L%s' % S.lnm(ln_))
    esc = S.find(r"function quit\(\) \{ if \(S\.ph === 'card'\) close\(\); else finish\(\); \}")
    qb = S.find(r"quitB\.id = 'lnQuit'")
    r.add('minigame', 'laundry_quit_path', 'PASS' if esc and qb else 'WARN', 'Escape, the on-screen Quit button (tap twice, id lnQuit, 150x46) and the Leave button on the result card (GGD-312)', 'L%s' % S.lnm(esc))
    kd = S.find(r"function kDown\(e\) \{ if \(!S\) return; var k = e\.key;")
    qh = S.find(r"if \(quitHit\(p\[0\], p\[1\]\)\) \{ quitRun\(\); return; \}"); qe = S.find(r"k === 'Escape'\) \{ e\.preventDefault\(\); e\.stopPropagation\(\); quitRun\(\);"); qd = S.find(r"function drawQuit\(\)")
    if qh and qe and qd: r.add('minigame', 'eatg_quit_path', 'PASS', 'GGD-378: an on-screen QUIT pill (drawQuit, hit box quitHit) and Escape end any eating/drinking run: stop eating now and keep what you ate (before the first input it is the normal effect)', 'L%s' % S.lnm(qh))
    else: r.add('minigame', 'eatg_quit_path', 'WARN', 'the eating/drinking overlay has no on-screen quit control (or no Escape); runs end by themselves (bites within 15 s)', 'L%s' % S.lnm(kd))
    hint = S.find(r"ltext\(g === 'noodles' \? 'TAP fast to slurp")
    r.add('minigame', 'eatg_tutorial_text', 'PASS' if hint else 'FAIL', 'a one-line how-to for the game type is drawn at the start of every run (no first-play flag; it is always shown)', 'L%s' % S.lnm(hint))
    for nm, pat in (('laundry', r"var TONE = \{"), ('eatg', r"function sfx\(n, o\)"), ('arcade', r"function tone\(\) \{ if \(A\.tone\)")):
        m = S.find(pat); r.add('minigame', 'sound_present_' + nm, 'PASS' if m else 'FAIL', 'sound code found' if m else 'no sound hook found', 'L%s' % S.lnm(m))
    # arcade: yen never paid, tokens only
    pays = []
    for m in re.finditer(r"/\* S2ARC\w+_BEGIN", t):
        e = t.find('_END */', m.start()); blk = t[m.start():e if e > 0 else m.start() + 400000]
        for mm in re.finditer(r"SAVE\.items\s*(\+=|=\s*\(?\s*\(?SAVE\.items\s*\|\s*0\)?\s*\+)", blk): pays.append(S.ln(m.start() + mm.start()))
    r.add('balance', 'arcade_cabinets_never_pay_yen', 'PASS' if not pays else 'FAIL', {'yen_increments_inside_S2ARC_blocks': pays, 'rule': 'arcade pays tokens only (FFF_TN TN_ECON); yen would compete with the Laundry'}, '')
    m = S.find(r"var TN_ECON = \{"); r.add('balance', 'arcade_token_table_single_source', 'PASS' if m else 'WARN', 'TN_ECON is the one payout table for tokens', 'L%s' % S.lnm(m))
    hw = S.find(r"how to play|HOW TO PLAY", re.I); r.add('minigame', 'arcade_attract_how_to_play', 'PASS' if hw else 'WARN', 'cabinet shell attract loop includes how to play', 'L%s' % S.lnm(hw))
    cc = S.find(r"function contYes\(\)"); r.add('minigame', 'arcade_continue_costs_yen_is_safe', 'INFO', 'CONTINUE? costs 1 yen and is gated by canPay (cannot go below 0)', 'L%s' % S.lnm(cc))

def static_quests(r, S, inv):
    t = S.t
    for q in inv:
        pass

# ------------------------------------------------------------------ browser: quests
async def run_quests(r, pg, S, doc, only=None):
    d = jl(await J(pg, X.QUEST_INV)); inv = d['qs']; r.facts['zones'] = d['zones']
    r.facts['quest_count'] = len(inv)
    reg = REG.get('quests', {})
    # reward evidence tables
    sqrew = jl(await J(pg, "JSON.stringify(typeof SQ_REW==='object'?SQ_REW:{})")) or {}
    gxp = jl(await J(pg, "JSON.stringify(typeof XP2==='object'&&XP2.GXP||{})")) or {}
    done_calls = set(re.findall(r"c2QDone\('(\w+)'\)", S.t))
    cq_alias = dict(re.findall(r"var CQ = \{([^}]*)\}", S.t) and [(b, a) for a, b in re.findall(r"(\w+): '(cq2_\w+)'", re.search(r"var CQ = \{([^}]*)\}", S.t).group(1))] or [])
    for k, v in cq_alias.items(): pass
    done_cq = set(cq_alias.get(x) for x in re.findall(r"c2QDone\(CQ\.(\w+)\)", S.t)) | set(re.findall(r"c2QDone\(CQ\.(\w+)\)", S.t))
    cq_by_name = {a: b for a, b in re.findall(r"(\w+): '(cq2_\w+)'", re.search(r"var CQ = \{([^}]*)\}", S.t).group(1))} if re.search(r"var CQ = \{([^}]*)\}", S.t) else {}
    done_ids = done_calls | {cq_by_name.get(x) for x in re.findall(r"c2QDone\(CQ\.(\w+)\)", S.t)}
    pm = re.search(r"var PAR = \{([^}]*)\}", S.t); par_ids = set(re.findall(r"(cq2_\w+): 1", pm.group(1))) if pm else set()
    ids = [q['id'] for q in inv if (not only or q['id'] == only)]
    if only and only not in ids: r.add('quest', 'quest_exists', 'FAIL', 'quest id %s is not in C2Q' % only, ''); return
    ok_n = 0; probs = {}
    for q in inv:
        if only and q['id'] != only: continue
        id_ = q['id']; p = jl(await J(pg, X.QUEST_PROBE % id_)) or {}
        await J(pg, HUSH)
        strict = bool(only)
        def bad(name, info, status='FAIL'):
            probs.setdefault(name, []).append((id_, info)); 
        if id_.startswith('cq3_'): probs.setdefault('chapter3_quest_in_chapter2_table', []).append((id_, 'a Chapter 3 id sits in the Ch2 C2Q table (ch3.js swaps them); not run through the Ch2 probes')); continue
        if not q['n']: bad('has_a_name', 'empty n')
        if not q['stepsOk']: bad('has_objective_text_per_step', 'steps=%s' % q['steps'])
        if not q['loc']: bad('has_a_map_marker_text', 'no C2QLOC entry')
        tg = p.get('tgt') or []
        if (not tg or all(x in (None, 'err') for x in tg)) and not (tg and all(x is None for x in tg) and id_ in par_ids): bad('map_marker_target_resolves', 'c2QT() returned %s for every step' % (tg[:2],))
        elif all(x is None for x in tg) and id_ in par_ids: probs.setdefault('pick_one_quest_without_marker', []).append((id_, 'pick-one quest (PAR table): the choices are the markers; confirm by hand that the Map shows each choice'))
        elif any(x == 'err' for x in tg): bad('map_marker_target_resolves', 'c2QT threw: %s' % p.get('err'))
        elif any(x is None for x in tg): bad('map_marker_target_every_step', 'steps without a marker target: %s' % [i for i, x in enumerate(tg) if x is None])
        if p.get('qsSaved') != 1 or p.get('roundtrip') != 1: bad('progress_saved_to_journal_and_survives_a_save_roundtrip', 'SAVE.qs[%s]=%s, after JSON round trip=%s' % (id_, p.get('qsSaved'), p.get('roundtrip')))
        if p.get('oldSave') == 'throws': bad('old_save_without_quest_key_does_not_throw', p.get('err'))
        if p.get('doneT') == 'same-as-last-step': bad('finished_quest_clears_its_marker', 'c2QT() after the quest is done still returns the same target as its last step')
        if id_ not in done_ids: probs.setdefault('completion_call_found', []).append((id_, 'no literal c2QDone(...) for this id (it may finish through a generic helper): verify by hand'))
        rew = sqrew.get(id_) or gxp.get(id_) or (reg.get(id_) or {}).get('reward')
        if not rew: probs.setdefault('reward_declared', []).append((id_, 'no entry in SQ_REW / XP2.GXP / quests.json'))
        if p.get('err'): probs.setdefault('probe_errors', []).append((id_, p['err'][:2]))
    for name in ('has_a_name', 'has_objective_text_per_step', 'has_a_map_marker_text', 'map_marker_target_resolves', 'map_marker_target_every_step', 'progress_saved_to_journal_and_survives_a_save_roundtrip', 'old_save_without_quest_key_does_not_throw', 'finished_quest_clears_its_marker'):
        v = probs.get(name, [])
        r.add('quest', name, 'PASS' if not v else 'FAIL', {'count_failing': len(v), 'of': len([q for q in inv if not q['id'].startswith('cq3_') and (not only or q['id'] == only)]), 'quests': v[:30]})
    for name, st in (('completion_call_found', 'INFO'), ('reward_declared', 'FAIL' if only else 'WARN'), ('probe_errors', 'WARN'), ('pick_one_quest_without_marker', 'INFO'), ('chapter3_quest_in_chapter2_table', 'INFO')):
        v = probs.get(name, [])
        r.add('quest', name, 'PASS' if not v else st, {'count': len(v), 'quests': [(a, b) for a, b in v][:44]})
    r.add('quest', 'soft_lock_and_fail_path', 'MANUAL', 'for each quest: lose the fight or walk away, then come back later and confirm the marker still points at the next step and the quest can finish (standard sect. 1.6). Probes above cover marker and save state only.')
    r.add('quest', 'fresh_save_and_mid_chapter_save', 'MANUAL', 'start the quest from a fresh Chapter 2 save and from the test save for the step before it (standard Process 3); the probes above ran on a fresh save only')

def jl(x):
    if isinstance(x, (dict, list)) or x is None: return x
    try: return json.loads(x)
    except Exception: return x

# ------------------------------------------------------------------ browser: minigames
async def eatg_probe(pg, item, mode, outd, shot=None):
    """open one item (prep off), wait for the play phase, drive it with real pointer events, return the run's result"""
    await J(pg, X.CALM)
    await J(pg, "(function(it){window.__eg=null;EATG.open({item:it,who:'ryo',hp0:12,sp0:5,maxhp:55,spmax:40,prep:false,seed:4242,onEnd:function(res,cause){window.__eg={res:res,cause:cause}}});return 1})('%s')" % item)
    t = 0
    while t < 9000:
        await pg.wait_for_timeout(200); t += 200
        st = await J(pg, "(function(){var s=EATG.state();return s?s.ph:'none'})()")
        if st == 'play': break
    if mode != 'idle': await J(pg, X.EATG_DRIVE % mode)
    t = 0; shot_done = False
    while t < 17000:
        await pg.wait_for_timeout(250); t += 250
        if shot and not shot_done and t >= 1200:
            p = os.path.join(outd, 'shots', shot + '.png'); os.makedirs(os.path.dirname(p), exist_ok=True); await pg.screenshot(path=p); shot_done = True
        s = jl(await J(pg, "JSON.stringify((function(){var s=EATG.state();return s?{ph:s.ph,res:s.res,p:s.p,fizz:s.fizz}:null})())"))
        if s and s.get('ph') == 'result': break
    await J(pg, X.EATG_STOP)
    res = jl(await J(pg, "JSON.stringify(window.__eg)")); st = jl(await J(pg, "JSON.stringify(EATG.state())"))
    out = {'res': (st or {}).get('res') or (res or {}).get('res'), 'p': (st or {}).get('p')}
    await J(pg, "try{EATG.close()}catch(e){};1"); await pg.wait_for_timeout(300)
    return out

BOT_JS = """(function(){clearInterval(window.__lnB);window.__lnB=setInterval(function(){var R=window.FFF_LN&&FFF_LN.run;if(!R)return;var S=R.S;if(S.ph!=='run'){S.__tg=null;return}
 if(S.__tg==null||S.__stp!==S.step){S.__stp=S.step;var c=Math.random()<0.5?0.5:1.5;var z=(Math.random()+Math.random()+Math.random()+Math.random()-2)*0.045*1.7;S.__tg=c+z;}
 if(S.nt>=S.__tg){S.__tg=null;R.hit();}},8);return 1})()"""

async def measure_laundry(r, pg, n=3):
    """real-clock measurement of a whole shift: a typical-player bot taps a centre crossing (first or second pass, +-45 ms) on every step; durations are the game's own S.res.sec"""
    await J(pg, X.CALM)
    live = jl(await J(pg, "JSON.stringify((function(){var o={n:0,g:0,p:0};for(var s=0;s<FFF_LN.STEPS.length;s++)for(var k=0;k<10000;k++){var q=FFF_LN.rate(k/9999,s);o.n++;if(q!=='miss')o.g++;if(q==='perfect')o.p++}return {good_or_better:Math.round(o.g/o.n*1000)/1000,perfect:Math.round(o.p/o.n*1000)/1000,samples:o.n}})())"))
    r.facts['laundry_live_win'] = live
    secs = []; pays = []; perf = []; good = []
    for k in range(n):
        ok = await J(pg, "(function(){try{FFF_LN.unlock('qc');var L=c2S().e.ln;L.b=3;return FFF_LN.start('shift')?1:0}catch(e){return 'err:'+e.message}})()")
        if str(ok) != '1': break
        await pg.wait_for_timeout(600); await J(pg, BOT_JS)
        t = 0
        while t < 70000:
            await pg.wait_for_timeout(500); t += 500
            if await J(pg, "!!(FFF_LN.run&&FFF_LN.run.S&&FFF_LN.run.S.ph==='card')") is True: break
        await J(pg, "clearInterval(window.__lnB);1")
        fin = jl(await J(pg, "JSON.stringify((function(){var S=FFF_LN.run&&FFF_LN.run.S;return S&&S.res?{sec:S.res.sec,pay:S.res.pay,perfect:S.res.perfect,done:S.res.done,grade:S.res.grade}:null})())"))
        if fin: secs.append(fin['sec']); pays.append(fin['pay']); perf.append(fin['perfect']); good.append(fin['done'])
        await J(pg, X.CALM)
    if secs:
        r.facts['laundry_measured'] = {'n': len(secs), 'secs': secs, 'mean_sec': sum(secs) / len(secs), 'mean_pay': sum(pays) / len(pays), 'mean_perfect_of_10': sum(perf) / len(perf), 'mean_on_target_of_10': sum(good) / len(good), 'pays': pays}
    else: r.add('minigame', 'laundry_measured_run', 'FAIL', 'could not run a measured shift')

async def run_minigames(r, pg, S, items, args, outd, only=None):
    reps = ['shoyu', 'kitsune', 'blend', 'iced', 'fizz', 'energy', 'onigiri', 'karaage']
    if only: reps = [only]
    reps = [x for x in reps if x in items]
    if args.no_input:
        r.add('difficulty', 'real_input_probes', 'SKIP', '--no-input'); 
    else:
        rows = {}
        for it in reps:
            rows[it] = {}
            modes = ['mash:%d' % TH['mash_rate_hz'], 'hold'] + (['idle'] if items[it]['game'] in ('noodles', 'soda', 'coffee', 'bite') and it in ('shoyu', 'fizz', 'blend', 'onigiri') else [])
            for m in modes:
                shot = ('eatg_%s_%s' % (it, m.replace(':', ''))) if (it in ('fizz', 'onigiri') and m.startswith('mash')) and not args.no_shots else None
                rows[it][m] = await eatg_probe(pg, it, m, outd, shot)
                L('PROBE', it, m, rows[it][m])
        r.facts['probes'] = rows
        for it, d in rows.items():
            v = items[it]
            for m, o in d.items():
                may = {'mash': TH['mash_may_win'], 'hold': TH['hold_forever_may_win'], 'idle': TH['idle_may_win']}[m.split(':')[0]]
                if o['res'] == 'win' and not may:
                    r.add('difficulty', 'no_trivial_win_%s_%s' % (it, m.replace(':', '')), 'FAIL', {'item': it, 'game': v['game'], 'input': {'mash': 'mashing at %d taps/s' % TH['mash_rate_hz'], 'hold': 'holding the screen the whole run', 'idle': 'doing nothing'}[m.split(':')[0]], 'result': o['res'], 'win_reward': v['win'], 'rule': 'standard sect. 3: a win must take real skill; mashing, holding and idling must not win'}, 'L%d' % v['line'])
                else:
                    r.add('difficulty', 'no_trivial_win_%s_%s' % (it, m.replace(':', '')), 'PASS', {'item': it, 'result': o['res'], 'p': o['p']}, 'L%d' % v['line'])
    # bot-only win-rate matrix (EATG.sim, headless): lazy / steady / mash taps per second for bite games
    sim = {}
    for it in [k for k, v in items.items() if v['game'] == 'bite'][:40]:
        if only and it != only: continue
        sim[it] = jl(await J(pg, "JSON.stringify((function(it){var o={};[3,6,12].forEach(function(m){var w=0;for(var s=1;s<=12;s++){var r=EATG.sim(it,m,s*7+1);if(r&&r.res==='win')w++}o[m]=w+'/12'});return o})('%s'))" % it))
    if sim:
        easy = sorted(k for k, v in sim.items() if v and v.get('6') == '12/12')
        r.add('difficulty', 'bite_steady_6_taps_per_second_wins_every_time', 'FAIL' if easy else 'PASS', {'items_that_win_12_of_12_at_6_taps_per_s': easy, 'sim_wins_at_3_6_12_taps_per_s': {k: v for k, v in list(sim.items())[:40]}, 'rule': 'a steady relaxed thumb must not 100% a win, and a faster mash must not either'}, 'EATG.sim (bite)')
    r.add('difficulty', 'bigger_reward_means_harder_play', 'MANUAL', 'full-heal wins (win row says FULL HP / FULL SP: kitsune udon, ramen, energy) and 1.5x wins must sit at a lower random/relaxed win rate than the plain +HP win; see the probe rows and sim matrix above and state the intended win rate in the plan')
    # laundry: open a real shift, measure the screen, one mashed shift
    await J(pg, X.CALM)
    ok = await J(pg, "(function(){try{FFF_LN.unlock('qc');var L=c2S().e.ln;L.b=3;var s=FFF_LN.start('shift');return s?1:0}catch(e){return 'err:'+e.message}})()")
    await pg.wait_for_timeout(1800)
    if str(ok) == '1':
        geo = jl(await J(pg, "JSON.stringify((function(){var o={btn:[],text:[]};document.querySelectorAll('#lnStage button').forEach(function(b){var r=b.getBoundingClientRect();if(r.width>0)o.btn.push([(b.textContent||'').trim().slice(0,16),Math.round(r.width),Math.round(r.height),Math.round(r.top)])});var i=document.getElementById('lnInstr');if(i)o.text.push(['instr',parseFloat(getComputedStyle(i).fontSize)]);o.quit=!![].slice.call(document.querySelectorAll('#lnStage *')).filter(function(e){return /^(quit|leave|exit|back|skip|\u00d7|x)$/i.test((e.textContent||'').trim())&&e.getBoundingClientRect().width>0}).length;return o})())"))
        if not args.no_shots:
            p = os.path.join(outd, 'shots', 'laundry_shift_390x844.png'); os.makedirs(os.path.dirname(p), exist_ok=True); await pg.screenshot(path=p); r.shots.append(p)
        small = [b for b in geo['btn'] if min(b[1], b[2]) < TH['tap_target_min_px']]
        r.add('minigame', 'laundry_touch_targets_44px', 'PASS' if geo['btn'] and not small else 'FAIL', {'buttons': geo['btn'], 'too_small': small}, 'L83740 (#lnStage buttons)')
        r.add('minigame', 'laundry_text_readable', 'PASS' if all(x[1] >= TH['text_min_px'] for x in geo['text']) else 'FAIL', {'text_px': geo['text']}, 'lnInstr')
        r.add('minigame', 'laundry_onscreen_quit_during_run', 'PASS' if geo.get('quit') else 'WARN', 'no visible quit control while the needle runs (Escape only)' if not geo.get('quit') else 'quit control visible')
        # mash the one big button as fast as a thumb can for the whole run
        res = jl(await J(pg, "(function(){var R=FFF_LN.run;if(!R)return 'norun';return 'ok'})()"))
        if res == 'ok':
            await J(pg, "window.__lnM=setInterval(function(){try{FFF_LN.run.hit()}catch(e){}},70);1")
            t = 0
            while t < 45000:
                await pg.wait_for_timeout(300); t += 300
                if await J(pg, "!!(FFF_LN.run&&FFF_LN.run.S&&FFF_LN.run.S.ph==='card')") is True: break
            await J(pg, "clearInterval(window.__lnM);1")
            fin = jl(await J(pg, "JSON.stringify((function(){var S=FFF_LN.run&&FFF_LN.run.S;return S&&S.res?{pay:S.res.pay,spot:S.res.spotless,perfect:S.res.perfect,rows:S.res.rows&&S.res.rows.map(function(x){return x.r})}:null})())"))
            best = r.facts['laundry']['max_per_shift']
            r.facts['laundry_mash_run'] = fin
            r.add('difficulty', 'laundry_mashing_does_not_pay_best', 'PASS' if fin and fin.get('pay', 99) < best else 'FAIL', {'mashed_shift': fin, 'best': best}, 'LN.run.hit')
        await J(pg, X.CALM)
    else:
        r.add('minigame', 'laundry_opens', 'FAIL', 'FFF_LN.start returned %s' % ok)
    if not args.no_shots:
        for it in ('fizz', 'onigiri'):
            p = os.path.join(outd, 'shots', 'eatg_%s_mash%d.png' % (it, TH['mash_rate_hz']))
            if os.path.exists(p): r.shots.append(p)

def write_report(r, outd, args, errs):
    cnt = {}
    for it in r.items: cnt[it['status']] = cnt.get(it['status'], 0) + 1
    verdict = 'FAIL' if cnt.get('FAIL') else 'PASS (with warnings)' if cnt.get('WARN') else 'PASS'
    js = {'when': time.strftime('%Y-%m-%d %H:%M %Z'), 'verdict': verdict, 'counts': cnt, 'items': r.items, 'facts': r.facts, 'ran': r.ran, 'shots': r.shots, 'errors': errs[:10]}
    json.dump(js, open(os.path.join(outd, 'report.json'), 'w'), indent=1, ensure_ascii=False)
    out = ['# Quest and minigame check', '', 'Run %s. Verdict: **%s**. %s' % (js['when'], verdict, ', '.join('%s %d' % (k, v) for k, v in sorted(cnt.items()))), '']
    for title, st in (('Failures', 'FAIL'), ('Warnings (review)', 'WARN')):
        out += ['## ' + title, '']
        for it in r.items:
            if it['status'] == st: out.append('- **%s / %s** (%s): %s' % (it['section'], it['check'], it['where'], str(it['info'])[:900]))
        out.append('')
    out += ['## Passed', ''] + ['- %s / %s' % (it['section'], it['check']) for it in r.items if it['status'] == 'PASS'] + ['', '## Needs eyes / info', '']
    out += ['- %s / %s: %s' % (it['section'], it['check'], str(it['info'])[:400]) for it in r.items if it['status'] in ('MANUAL', 'INFO', 'SKIP')]
    out += ['', '## What ran', ''] + ['- ' + x for x in r.ran]
    if r.shots: out += ['', '## Screenshots', ''] + ['- ' + x for x in r.shots]
    open(os.path.join(outd, 'report.md'), 'w').write('\n'.join(out) + '\n')
    return verdict, cnt

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--out', default=None)
    ap.add_argument('--static', action='store_true'); ap.add_argument('--no-input', action='store_true'); ap.add_argument('--no-shots', action='store_true')
    ap.add_argument('--quest'); ap.add_argument('--minigame'); ap.add_argument('--only', choices=['quests', 'minigames', 'balance'])
    a = ap.parse_args()
    outd = a.out or os.path.join(HERE, 'out'); os.makedirs(outd, exist_ok=True)
    path = os.path.join(a.site, 'index.html'); S = Src(path)
    docp = os.path.join(a.site, 'docs', 'GAME_BALANCE.md'); doc = open(docp, encoding='utf-8').read() if os.path.exists(docp) else ''
    r = R(); errs = []
    if a.quest and a.quest not in REG.get('quests', {}): r.add('process', 'new_quest_is_registered', 'FAIL', 'add %s to tools/quest_check/quests.json with its reward and balance source (Process 3)' % a.quest, 'quests.json')
    elif a.quest:
        e = REG['quests'][a.quest]; miss = [k for k in ('reward', 'source', 'start') if not e.get(k)]
        r.add('process', 'new_quest_is_registered', 'PASS' if not miss else 'FAIL', {'missing_fields': miss, 'entry': e}, 'quests.json')
    if a.minigame and a.minigame not in REG.get('minigames', {}): r.add('process', 'new_minigame_is_registered', 'FAIL', 'add %s to tools/quest_check/quests.json (payout, source, tutorial, quit)' % a.minigame, 'quests.json')
    elif a.minigame:
        e = REG['minigames'][a.minigame]; miss = [k for k in ('payout', 'source', 'tutorial', 'quit') if not e.get(k)]
        r.add('process', 'new_minigame_is_registered', 'PASS' if not miss else 'FAIL', {'missing_fields': miss, 'entry': e}, 'quests.json')
    r.facts['zones'] = len(re.findall(r"^\s*\{ id: '(\w+)', n: '[^']*', r: \[", S.t[S.t.find('QS.ZONES = ZONES') - 4000:S.t.find('QS.ZONES = ZONES')], re.M)) or 6
    items = static_eatg(r, S)
    static_ux(r, S, items)
    r.ran.append('static: index.html + docs/GAME_BALANCE.md read (EATG ITEMS table, sold food/drink catalogs, FFF_LN pay constants, HH purses/caps, TN_ECON, FFF_EATG_BOT hooks, tutorial/quit/sound anchors)')
    if not a.static:
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            srv, b, ctx, pg = await boot_ch2(p, a.site, path, errs)
            try:
                r.ran.append('fresh Chapter 2 start, 390x844 touch, 1x clock, own server port %d' % srv.server_address[1])
                if a.only in (None, 'quests') and not a.minigame:
                    await run_quests(r, pg, S, doc, a.quest); r.ran.append('quests: every C2Q id probed (c2QT per step, c2QSync, JSON save round trip, done, old save without the key)')
                    await J(pg, "root.__QCZ=FFF_QS.ZONES.length;1")
                    r.facts['zones'] = r.facts.get('zones') or 6
                if a.only in (None, 'balance') and not a.quest and not a.minigame: await measure_laundry(r, pg); r.ran.append('laundry: %d real-clock shifts played by a typical-player bot (Good/Perfect centre-crossing taps +-45 ms); rate() sampled 10000 x 10 steps' % ((r.facts.get('laundry_measured') or {}).get('n', 0)))
                static_balance(r, S, doc, a)
                static_tables(r, S, doc); r.ran.append('tables: every card or table game against the Club Kitsune bar (standard section 7)')
                if a.only in (None, 'minigames') and not a.quest:
                    await run_minigames(r, pg, S, items, a, outd, a.minigame); r.ran.append('minigames: EATG overlay opened for %s, driven by real pointer events (mash / hold / idle); EATG.sim win matrix for bite foods; Laundry shift opened, measured at 390x844 and mashed' % ('the representative items' if not a.minigame else a.minigame))
                new = [e for e in errs if 'favicon' not in e and 'Failed to load resource' not in e]
                miss = [e for e in errs if 'Failed to load resource' in e]
                r.add('boot', 'no_console_or_page_errors', 'PASS' if not new else 'FAIL', new[:6])
                if miss: r.add('boot', 'asset_404s_on_this_server', 'INFO', {'count': len(miss), 'note': 'the checker serves the worktree root; 404s here are usually assets outside the served folder and are not counted as errors'})
            finally:
                try: await b.close()
                except Exception: pass
                srv.shutdown()
    else:
        static_balance(r, S, doc, a)
        static_tables(r, S, doc); r.ran.append('tables: every card or table game against the Club Kitsune bar (standard section 7)')
    verdict, cnt = write_report(r, outd, a, errs)
    L('VERDICT', verdict, cnt, outd)

if __name__ == '__main__':
    asyncio.run(main())
