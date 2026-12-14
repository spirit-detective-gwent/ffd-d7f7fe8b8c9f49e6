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
    ln_ = {}
    m = S.find(r"var GOOD_W = ([\d.]+), BASE_STEP = (\d+), PERF_BONUS = (\d+), SPOT_BONUS = (\d+), RUN_TIMEOUT = ([\d.]+), BARW = (\d+), FX_T = ([\d.]+), OVERTIME_CAP = (\d+)")
    m2 = S.find(r"var INK = '#2a211c', CAP = (\d+), PAY_CAP = (\d+), POCKET_CAP = (\d+)")
    if not (m and m2):
        r.add('balance', 'laundry_constants_found', 'FAIL', 'could not find the FFF_LN pay constants (GOOD_W / BASE_STEP / PAY_CAP ...); the checker needs updating', ''); return
    GW, BASE, PERF, SPOT, TO, BARW, FXT, OT = float(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(4)), float(m.group(5)), int(m.group(6)), float(m.group(7)), int(m.group(8))
    CAP, PCAP, POCK = int(m2.group(1)), int(m2.group(2)), int(m2.group(3)); lnC = S.lnm(m); lnC2 = S.lnm(m2)
    steps = [(a, float(b), float(c)) for a, b, c in re.findall(r"\{ key: '(\w+)', name: '[^']*', btn: '[^']*', col: '[^']*', dk: '[^']*', T: ([\d.]+), ph: ([\d.]+) \}", t)][:3]
    if len(steps) != 3: r.add('balance', 'laundry_steps_found', 'FAIL', 'Spin Cycle STEPS table not parsed', ''); return
    pmax = 3 * (BASE + PERF) + SPOT
    r.facts['laundry'] = {'base_step': BASE, 'perfect_bonus': PERF, 'spotless_bonus': SPOT, 'max_per_shift': pmax, 'pay_cap': PCAP, 'overtime_cap': OT, 'pocket_cap': POCK, 'shelf_cap': CAP, 'steps': steps, 'good_w': GW, 'lines': lnC}
    r.add('balance', 'laundry_pay_cap_binds', 'INFO' if pmax <= PCAP else 'PASS', {'max_pay_by_formula': pmax, 'PAY_CAP': PCAP, 'note': 'the formula tops out at %d, so PAY_CAP %d never binds (the header comment says "max 21; cap 25")' % (pmax, PCAP)}, 'L%s' % lnC2)
    # difficulty of the timing windows (random-tap odds); the needle is a triangle wave, so a random tap lands uniformly on the bar
    pf = [2 * ph for _, _, ph in steps]; pg = [2 * (ph + GW) for _, _, ph in steps]
    exp = sum(pg[i] * BASE + pf[i] * PERF for i in range(3)) + pf[0] * pf[1] * pf[2] * SPOT
    spot = pf[0] * pf[1] * pf[2]
    wide = [steps[i][0] for i in range(3) if pf[i] > TH['perfect_window_max_frac'] or pg[i] > TH['good_or_better_max_frac']]
    r.add('difficulty', 'laundry_timing_windows_not_wide', 'PASS' if not wide else 'FAIL', {'perfect_window_frac': [N(x) for x in pf], 'good_or_better_frac': [N(x) for x in pg], 'limits': [TH['perfect_window_max_frac'], TH['good_or_better_max_frac']], 'wide_steps': wide}, 'L%s' % lnC)
    r.add('difficulty', 'laundry_random_tap_pay_is_low', 'PASS' if exp <= TH['random_tap_pay_max_frac_of_best'] * pmax else 'FAIL', {'random_tap_expected_pay': N(exp), 'best_pay': pmax, 'frac': N(exp / pmax), 'limit': TH['random_tap_pay_max_frac_of_best']}, 'L%s' % lnC)
    r.add('difficulty', 'laundry_spotless_needs_three_perfects', 'PASS' if spot <= TH['random_spotless_max'] else 'FAIL', {'random_tap_spotless_chance': N(spot, 4), 'limit': TH['random_spotless_max']}, 'L%s' % lnC)
    # Showdown (handheld rematch wagers): finite purses, caps
    pm = re.search(r"var HH_PURSE = \{([^}]*)\};", t); cm = re.search(r"var HH_CAP = \{([^}]*)\};", t)
    pa = re.search(r"Object\.assign\(HH_PURSE, \{([^}]*)\}\)", t); ca = re.search(r"Object\.assign\(HH_CAP, \{([^}]*)\}\)", t); o2 = re.search(r"var HH_ORDER2 = \[([^\]]*)\]", t)
    def kv(x): return {a: int(b) for a, b in re.findall(r"(\w+): (\d+)", x.group(1))} if x else {}
    purse, cap = kv(pm), kv(cm); purse.update(kv(pa)); cap.update(kv(ca)); ch2 = re.findall(r"'(\w+)'", o2.group(1)) if o2 else []
    if not (purse and ch2): r.add('balance', 'showdown_constants_found', 'FAIL', 'HH_PURSE / HH_ORDER2 not parsed', ''); return
    tot = sum(purse[k] for k in ch2); caps = [cap[k] for k in ch2]
    r.facts['showdown'] = {'ch2_players': ch2, 'purses': {k: purse[k] for k in ch2}, 'caps': {k: cap[k] for k in ch2}, 'ch2_purse_total': tot, 'lines': S.lnm(pa)}
    cyc = TH['assumed_laundry_cycle_sec']; mt = TH['assumed_showdown_match_sec']
    hh_best = max(caps) * 60.0 / mt; hh_avg = (sum(caps) / len(caps)) * 60.0 / mt
    lb = pmax * 60.0 / cyc; lr = exp * 60.0 / cyc; lo = OT * 60.0 / cyc
    streets = r.facts.get('zones', 6); baskets = 1 + streets // 2
    ltot = baskets * (pmax + POCK)
    asm = 'ASSUMED [unverified]: one Laundry shift cycle = %ds (12 s run + talk/menu), one Showdown rematch = %ds; change with quests.json thresholds' % (cyc, mt)
    ref = 'GAME_BALANCE.md sect. 1.8 (Showdown) has no Coin Laundry figures' if not re.search(r'laundry|FFF_LN', doc, re.I) else 'see GAME_BALANCE.md'
    r.add('balance', 'laundry_beats_showdown_per_minute_with_baskets', 'PASS' if lr > hh_best else 'FAIL', {'laundry_random_tap_yen_per_min': N(lr, 1), 'laundry_best_yen_per_min': N(lb, 1), 'showdown_best_yen_per_min': N(hh_best, 1), 'showdown_avg_cap_yen_per_min': N(hh_avg, 1), 'assumptions': asm}, 'L%s vs L%s' % (lnC, S.lnm(pa)))
    r.add('balance', 'laundry_beats_showdown_per_minute_empty_shelf', 'PASS' if lo > hh_best else 'FAIL', {'laundry_overtime_yen_per_min': N(lo, 1), 'showdown_best_yen_per_min': N(hh_best, 1), 'note': 'with the shelf empty only OVERTIME_CAP=%d yen per shift is paid; the rule says "always", so decide whether the empty-shelf case counts' % OT, 'assumptions': asm}, 'L%s' % lnC)
    r.add('balance', 'laundry_beats_showdown_over_the_chapter', 'PASS' if ltot > tot else 'FAIL', {'laundry_max_chapter_yen': ltot, 'how': '%d baskets (1 at opening + 1 per 2 of %d streets) x (best shift %d + pocket %d)' % (baskets, streets, pmax, POCK), 'showdown_ch2_purse_total': tot, 'ceiling_vs_ceiling': 'Showdown total needs winning every rematch at the bet cap; Laundry total needs a Spotless shift every basket', 'doc': ref}, 'L%s vs L%s' % (lnC, S.lnm(pa)))
    r.add('balance', 'balance_doc_has_laundry_figures', 'PASS' if re.search(r'laundry|FFF_LN', doc, re.I) else 'WARN', 'docs/GAME_BALANCE.md must carry the Coin Laundry payout figures (the Laundry>Showdown rule has nothing to compare against there): ' + ref, 'docs/GAME_BALANCE.md')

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
    r.add('minigame', 'laundry_quit_path', 'PASS' if esc else 'WARN', 'Escape / the Leave button on the result card close it; during the 12 s run there is no on-screen quit control (phone players cannot quit mid-run)', 'L%s' % S.lnm(esc))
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
            while t < 20000:
                await pg.wait_for_timeout(300); t += 300
                if await J(pg, "!!(FFF_LN.run&&FFF_LN.run.S&&FFF_LN.run.S.ph==='card')") is True: break
            await J(pg, "clearInterval(window.__lnM);1")
            fin = jl(await J(pg, "JSON.stringify((function(){var S=FFF_LN.run&&FFF_LN.run.S;return S&&S.res?{pay:S.res.pay,spot:S.res.spot,perfect:S.res.perfect,rows:S.res.rows&&S.res.rows.map(function(x){return x.r})}:null})())"))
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
                static_balance(r, S, doc, a)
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
    verdict, cnt = write_report(r, outd, a, errs)
    L('VERDICT', verdict, cnt, outd)

if __name__ == '__main__':
    asyncio.run(main())
