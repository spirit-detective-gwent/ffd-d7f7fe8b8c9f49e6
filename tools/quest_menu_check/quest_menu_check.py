#!/usr/bin/env python3
"""quest_menu_check: the rendered Quest menu (Menu > Journal) must agree with the Chapter 2 build. Report-only; never edits the game.
See docs/QUEST_MENU_STANDARD.md and tools/quest_menu_check/README.md.

  /workspace/pwenv/bin/python3 tools/quest_menu_check/quest_menu_check.py [--rev REV] [--static] [--quick] [--jobs N] [--accept] ...
"""
import argparse, asyncio, json, os, re, sys, time, difflib, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
WT = os.path.dirname(os.path.dirname(HERE))
REG = json.load(open(os.path.join(HERE, 'registry.json'), encoding='utf-8'))

class Report:
    def __init__(s): s.items = []; s.facts = {}
    def add(s, cid, name, status, info='', bugs=(), where=''):
        s.items.append({'id': cid, 'check': name, 'status': status, 'info': info, 'bugs': list(bugs), 'where': where})
    def counts(s):
        c = {}
        for i in s.items: c[i['status']] = c.get(i['status'], 0) + 1
        return c

def norm(t):
    t = unicodedata.normalize('NFKD', t or ''); t = ''.join(ch for ch in t if not unicodedata.combining(ch))
    t = t.lower().replace('\u2019', ' ').replace("'", ' ').replace('\u2014', ' ').replace('\u00b7', ' ').replace('-', ' ')
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]', ' ', t)).strip()
PLACES = {k: [norm(a) for a in v] for k, v in REG['places'].items()}
def places_of(text):
    t = ' ' + norm(text) + ' '; out = set()
    for k, al in PLACES.items():
        for a in al:
            if ' ' + a + ' ' in t: out.add(k); break
    return out
VAGUE = [re.compile(re.escape(v), re.I) for v in REG['vague']]
def vague_in(text):
    return [p.pattern.replace('\\', '') for p in VAGUE if p.search(text or '')]
def strip_pin(s): return re.sub(r'^[^A-Za-z0-9\u00c0-\u024f]+', '', s or '').strip()

class Src:
    def __init__(s, text): s.t = text; s.nl = [m.start() for m in re.finditer('\n', text)]
    def ln(s, pos):
        import bisect; return bisect.bisect_right(s.nl, pos) + 1
def code_only(line):
    if re.match(r'\s*(\*|/\*|//)', line): return ''
    line = re.sub(r'/\*.*?\*/', '', line); line = re.sub(r'/\*.*$', '', line); line = re.sub(r'(^|\s)//.*$', '', line); return line

# =================================================================== static
BG3_BEGIN = '@@FFF_BG3J_BEGIN'
TRACKED = ['c2QT', 'c2QDetail', 'c2Targets', 'phJournal', 'v640Rows', 'v640From', 'questDetail', 'questDetailHtml', 'mainQuestRows', 'questTargets', 'c2LocksT', 'c2ScoutSync', 'phTrackId', 'c2SqT', 'c2Map', 'c2QDone', 'doneStoryRows']
def g_table(S):
    i = S.t.find(BG3_BEGIN)
    if i < 0: return None, None
    g0 = S.t.find('var G = {', i); g1 = S.t.find('\n  };', g0)
    if g0 < 0 or g1 < 0: return None, None
    blk = S.t[g0:g1]
    pairs = re.findall(r"^\s*'((?:[^'\\]|\\.)*)'\s*:\s*'((?:[^'\\]|\\.)*)'", blk, re.M)
    def un(x):
        try: return json.loads('"' + x.replace('"', '\\"') + '"')
        except Exception: return x
    return [(un(k), un(v), k) for k, v in pairs], (g0, g1)

def run_static(r, S, args):
    t = S.t
    # S1 registry <-> code
    qj = json.load(open(os.path.join(WT, 'tools', 'quest_check', 'quests.json'), encoding='utf-8')).get('quests', {})
    reg = REG['quests']
    toks = set(re.findall(r"\bcq2_[a-z0-9_]+\b", t)) - set(REG.get('ignore_tokens', []))
    unknown = sorted(x for x in toks if x not in reg and not x.endswith('_'))
    r.add('S1', 'every_cq2_id_in_code_is_in_registry', 'PASS' if not unknown else 'FAIL', {'unregistered': unknown, 'hint': 'add it to tools/quest_menu_check/registry.json (status, giver_ok) so its Journal card is checked'})
    missing = sorted(x for x in reg if x.startswith('cq2_') and x not in toks)
    r.add('S1', 'every_registry_id_exists_in_code', 'PASS' if not missing else 'FAIL', {'missing': missing})
    a, b = sorted(x for x in qj if x not in reg), sorted(x for x in reg if x.startswith('cq2_') and x not in qj)
    r.add('S1', 'quest_check_quests_json_matches_registry', 'PASS' if not (a or b) else 'WARN', {'in_quests_json_only': a, 'in_registry_only': b})
    # S2 BG3 rewrite table, both directions
    pairs, span = g_table(S)
    if not pairs: r.add('S2', 'rewrite_table_found', 'FAIL', 'the BG3 journal G table was not found (marker @@FFF_BG3J_BEGIN / var G = {)')
    else:
        rest = t[:span[0]] + t[span[1]:]
        orph = [k for k, v, raw in pairs if raw not in rest and k not in rest and json.dumps(k)[1:-1] not in rest]
        r.add('S2', 'rewrite_table_no_orphan_keys', 'PASS' if not orph else 'FAIL', {'entries': len(pairs), 'orphans': orph, 'why': 'the key text no longer exists anywhere else in the game, so this rewrite can never fire (a step was reworded and the table was not updated)'}, ['drift'], 'L%s' % S.ln(span[0]))
        from collections import Counter
        dup = [k for k, n in Counter(k for k, v, raw in pairs).items() if n > 1]
        r.add('S2', 'rewrite_table_no_duplicate_keys', 'PASS' if not dup else 'FAIL', {'duplicates': dup})
        ident = [k for k, v, raw in pairs if k == v]
        r.add('S2', 'rewrite_table_no_identity_entries', 'PASS' if not ident else 'WARN', {'identity': ident})
        r.facts['G_entries'] = len(pairs)
    # S3 override allowlist (ratchet: may only go down)
    wf = os.path.join(HERE, 'wrappers.json'); allow = json.load(open(wf)) if os.path.exists(wf) else {}
    seen = {}; 
    for nm in TRACKED:
        ms = [S.ln(m.start()) for m in re.finditer(r"(?<![\w$.])" + re.escape(nm) + r"\s*=\s*function\b", t)]
        seen[nm] = ms
    if args.accept_wrappers:
        json.dump({k: {'count': len(v)} for k, v in seen.items()}, open(wf, 'w'), indent=1); allow = {k: {'count': len(v)} for k, v in seen.items()}
    grew = {k: {'allowed': allow.get(k, {}).get('count'), 'now': len(v), 'lines': v[-6:]} for k, v in seen.items() if k in allow and len(v) > allow[k]['count']}
    newn = {k: {'now': len(v), 'lines': v[-6:]} for k, v in seen.items() if k not in allow and v}
    shrunk = {k: {'allowed': allow[k]['count'], 'now': len(seen[k])} for k in allow if k in seen and len(seen[k]) < allow[k]['count']}
    if not allow: r.add('S3', 'tracked_override_allowlist', 'WARN', {'why': 'no wrappers.json yet; run with --accept-wrappers once to record the reviewed counts', 'now': {k: len(v) for k, v in seen.items()}})
    else:
        r.add('S3', 'tracked_override_allowlist_not_grown', 'PASS' if not (grew or newn) else 'FAIL', {'grew': grew, 'new_untracked': newn, 'why': 'a new wrapper over a Journal / marker / detail function must be reviewed (collapse it into the source of truth instead) and then recorded with --accept-wrappers'}, ['drift'])
        if shrunk: r.add('S3', 'tracked_override_allowlist_ratchet', 'WARN', {'shrunk': shrunk, 'do': 'run --accept-wrappers to lower the allowed count so it cannot grow back'})
    r.facts['override_counts'] = {k: len(v) for k, v in seen.items()}
    # S4 banned / stale wording (code only, comments skipped)
    lines = t.split('\n'); hits = {'nails_s': [], 'poss_runtime': [], 'emblem': [], 'handbook': [], 'book_is_in': []}
    for i, ln in enumerate(lines, 1):
        if 'Nails' not in ln and 'who' not in ln and 'emblem' not in ln.lower() and 'handbook' not in ln.lower() and "book is in" not in ln: continue
        c = code_only(ln)
        if re.search(r"Nails(?:\\u2019|\u2019|')s\b", c): hits['nails_s'].append(i)
        if re.search(r"\.who\s*\+\s*'(?:\\u2019|\u2019|')s\b", c) and not re.search(r"\b(?:poss|c2Poss|qPoss)\(", c): hits['poss_runtime'].append(i)
        if any(re.search(r"\bemblems?\b", lit, re.I) for lit in re.findall(r"'(?:[^'\\]|\\.)*'", c)): hits['emblem'].append(i)
        if re.search(r"handbook", c, re.I): hits['handbook'].append(i)
        if re.search(r"(?:Tetsu(?:\\u2019|\u2019|')s|the) book is in", c): hits['book_is_in'].append(i)
    r.add('S4', 'no_Nails_s_spelling', 'PASS' if not hits['nails_s'] else 'FAIL', {'lines': hits['nails_s'], 'rule': 'the possessive is "Nails\u2019" (no extra s)'}, ['G1'])
    r.add('S4', 'no_runtime_built_possessive_without_helper', 'PASS' if not hits['poss_runtime'] else 'FAIL', {'lines': hits['poss_runtime'], 'rule': "who + '\u2019s' turns Nails into Nails\u2019s; build possessives through one helper that returns Nails\u2019 for Nails"}, ['G1'])
    r.add('S4', 'no_emblem_wording', 'PASS' if not hits['emblem'] else 'FAIL', {'lines': hits['emblem'][:30], 'count': len(hits['emblem']), 'rule': 'the four Chapter 2 tokens are medallions'})
    r.add('S4', 'ledger_not_handbook', 'PASS' if not (hits['handbook'] or hits['book_is_in']) else 'FAIL', {'handbook_lines': hits['handbook'], 'book_is_in_lines': hits['book_is_in'], 'rule': 'Tetsu\u2019s item is the ledger everywhere (quest Tetsu\u2019s Ledger, c2_ledger moment); never handbook / book'}, ['G7'])
    # S5 givers
    ca = re.findall(r"/\^cq2_/\.test\(id\)\)\s*return\s*'([^']*)'", t) + re.findall(r"id === 'cq2_turf' \|\| id === 'cq2_locks' \|\| /\^cq2_/\.test\(id\)\) return '([^']*)'", t)
    r.add('S5', 'no_silent_genji_catch_all_giver', 'PASS' if not ca else 'FAIL', {'catch_all_returns': sorted(set(ca)), 'lines': [S.ln(m.start()) for m in re.finditer(r"/\^cq2_/\.test\(id\)\)\s*return", t)], 'rule': 'every cq2 quest names its own giver; the /^cq2_/ fallback must not exist'}, ['G8'])
    # S6 retired / unreachable
    leg = {k: v for k, v in reg.items() if v.get('status') == 'legacy'}
    for k, v in leg.items():
        starts = len(re.findall(r"c2QStart\('%s'" % k, t)) + len(re.findall(r"c2QStart\(CQ\.%s\b" % k.replace('cq2_', ''), t))
        r.add('S6', 'retired_quest_%s' % k, 'WARN', {'status': 'RETIRED', 'reason': v.get('reason'), 'c2QStart_calls_left_in_code': starts, 'note': ('base code still starts it; confirm a newer override replaces that flow (the live check fails if it ever shows In progress)' if starts else 'nothing starts it'), 'do': 'drop it from C2Q / quests.json once old saves are migrated, or keep it here as legacy'}, ['retired'])
    dead = []
    for k, v in reg.items():
        if v.get('status') != 'active': continue
        n = len(re.findall(r"cq2_" + k[4:] + r"\b", t))
        if n < 2: dead.append((k, n))
    r.add('S6', 'active_quest_has_a_definition_and_a_user', 'PASS' if not dead else 'FAIL', {'unreachable_candidates': dead})
    # S7 registry integrity
    bad = [k for k, v in reg.items() if v.get('status') not in ('active', 'legacy', 'ch3') or (v.get('status') == 'active' and not v.get('giver_ok'))]
    r.add('S7', 'registry_entries_complete', 'PASS' if not bad else 'FAIL', {'bad': bad})
    # S8 vague words in the pin / step tables
    vg = []
    for m in re.finditer(r"C2QLOC(?:\.|\[')(cq2_\w+)(?:'\])?\s*=\s*\[[^\]]*?'([^']*)'\s*\]", t):
        v = vague_in(m.group(2).encode().decode('unicode_escape', 'ignore') if '\\u' in m.group(2) else m.group(2))
        if v: vg.append((m.group(1), m.group(2)[:60], v))
    r.add('S8', 'map_text_has_no_vague_phrase', 'PASS' if not vg else 'FAIL', {'quests': vg, 'rule': 'a Map line names a concrete person or place, never "four landmarks", "a border street"...'}, ['G4'])
    return r


# =================================================================== live
STAGES = ['early', 'seal1', 'seal2', 'seal3', 'seal4', 'ledger', 'delivered', 'roofTold', 'ban', 'kagero', 'post']
QUICK = ['early', 'seal1', 'seal4', 'ledger', 'roofTold', 'post']
ROUTES = ['arc', 'neo', 'bat', 'dep', 'solo']

def build_states(g, quick):
    """route x stage states, derived from the game's own flag rules (c2lMigrate / c2sDone / c2lWordSync): flags + the quest steps those flags imply"""
    LMK, FAC, ORDER = g['C2LMK'], g['C2S_FAC'], g.get('ORDER') or g['C2LMK']
    out = []
    for f in ROUTES:
        own = None if f == 'solo' else [k for k in LMK if FAC.get(k) == f][0]
        order = [k for k in (ORDER if f == 'arc' else LMK) if k != own] if own else list(LMK)
        seq = ([own] if own else []) + ([k for k in order] if own else [])
        if not own: seq = list(LMK)
        for stg in (QUICK if quick else STAGES):
            n = {'early': 0, 'seal1': 1, 'seal2': 2, 'seal3': 3}.get(stg, 4)
            e = {}; q = {'cq2_word': 0, 'cq2_locks': 0}
            if f == 'solo': e['solo'] = 1
            else: e['run_fac'] = f
            for k in seq[:n]: e['seal_' + k] = 1
            if n >= 1: e['sealKnown'] = 1
            si = STAGES.index(stg)
            if si >= STAGES.index('ledger'): e.update({'ckSlip': 1, 'ckNamed': 1, 'punkGone': 1})
            if si >= STAGES.index('delivered'):
                for k in LMK: e['sealIn_' + k] = 1
                q['cq2_word'] = 9; q['cq2_locks'] = 9
            if si >= STAGES.index('roofTold'): e['roofTold'] = 1; q['cq2_fifth'] = 0
            if si >= STAGES.index('ban'): e['banRe'] = 1; q['cq2_fifth'] = 1
            if si >= STAGES.index('kagero'): e['kgRevealed'] = 1
            if stg == 'post': e.update({'bossWon': 1, 'ch2done': 1}); q['cq2_fifth'] = 9
            if f == 'arc' and 1 <= n <= 1: q['cq2_tk_dep'] = 0
            elif f == 'arc' and n >= 2 and si < STAGES.index('delivered'): q['cq2_tk_dep'] = 9
            qa = ''
            for cand in ('cq2_fifth', 'cq2_tk_dep', 'cq2_word', 'cq2_locks'):
                if cand in q and q[cand] != 9: qa = cand; break
            out.append({'label': 'route:%s:%s' % (f, stg), 'kind': 'route', 'route': f, 'stage': stg, 'e': e, 'q': q, 'qa': qa, 'post': stg == 'post'})
    return out

def storage_for(base, st):
    w = json.loads(base['fff_world']); c2 = w['dg']['c2']
    c2['e'].update(st['e']); c2['q'] = dict(st['q']); c2['qa'] = st['qa']
    w['qs'] = {k: v for k, v in (w.get('qs') or {}).items() if not str(k).startswith('cq2_')}; w['qs'].update(st['q']); w['qa'] = st['qa']
    w['qTrack'] = ''; w['qTrackPick'] = 0
    if st.get('post'): w['ch2'] = 1
    return {'fff_world': w, 'fff_set': base.get('fff_set') or '{}'}

def load_fixtures(only=None):
    d = os.path.join(WT, 'tools', 'save_check', 'corpus'); out = []
    for fn in sorted(os.listdir(d)):
        fx = json.load(open(os.path.join(d, fn), encoding='utf-8'))
        fid = fx['id']
        if 'ch2' not in fid or fx.get('flow', 'continue') != 'continue': continue
        if not fid.startswith(('pub__', 'old_dec05', 'synth__missing', 'synth__svv')): continue
        if only and not any(o in fid for o in only): continue
        out.append({'label': 'fixture:' + fid, 'kind': 'fixture', 'storage': fx['storage'], 'desc': fx.get('label')})
    return out

def rewrite_of(G, s): return G.get(s, s)

def card_id(c): return c.get('q') or c.get('idByName') or ''

def check_state(R, st, cap, G):
    """every per-state invariant (B1-B12); st = state dict, cap = captured page data"""
    lab = st['label']; cards = cap['prog'].get('cards', []); done = cap['done'].get('cards', []); S = cap['state']; fails = {}
    def bad(cid, name, info, bugs=(), status='FAIL'): fails.setdefault((cid, name, status, tuple(bugs)), []).append({'state': lab, **info})
    if cap['prog'].get('err'): bad('B0', 'journal_renders', {'err': cap['prog']['err']})
    track = S.get('trackId') or ''; t = S.get('t'); tracked = S.get('tracked') or []; reg = REG['quests']
    tcount = 0; names = {}
    for c in cards:
        cid = card_id(c); ttl = c['h']; names[ttl] = cid; obj = ' '.join(c['obj']); pick = obj.startswith(REG['pick_any_text'])
        also = c['also']; txt = c['text']; rq = reg.get(cid, {})
        if 'Tracked' in c['badges']: tcount += 1
        # B1 exactly one current objective
        if c['nowN'] != 1 or len(c['obj']) != 1: bad('B1', 'exactly_one_current_objective', {'card': ttl, 'objectives': c['obj'], 'blocks': c['nowN']}, ['G5'])
        # B2 pick-any only with 2+ choices left
        if pick:
            if len(also) < 2: bad('B2', 'pick_any_only_with_two_or_more_choices', {'card': ttl, 'choices_left': also}, ['G6'])
            lazy = [a for a in also if not places_of(a)]
            if lazy: bad('B3', 'next_step_names_a_concrete_person_or_place', {'card': ttl, 'choices_without_a_place': lazy}, ['clarity'])
        else:
            if not places_of(obj): bad('B3', 'next_step_names_a_concrete_person_or_place', {'card': ttl, 'objective': obj}, ['clarity'])
        vg = vague_in(' '.join([obj if not pick else '', ' '.join(c['hint']), c['pin']]))
        if vg: bad('B3', 'no_vague_wording_in_objective_hint_or_pin', {'card': ttl, 'vague': vg, 'pin': c['pin'], 'objective': obj}, ['G4', 'clarity'])
        # B4 agreement: card pin vs objective (every card), then marker/tracker (tracked card)
        pin = strip_pin(c['pin']); want = set()
        for a in (also if pick else [obj]): want |= places_of(a)
        if pin and want and not (places_of(pin) & want): bad('B4', 'card_pin_names_the_place_in_the_objective', {'card': ttl, 'pin': pin, 'objective': obj if not pick else also, 'pin_places': sorted(places_of(pin)), 'objective_places': sorted(want)}, ['G3', 'G4'])
        if not pin and not pick: bad('B4', 'every_card_has_a_pin', {'card': ttl}, ['clarity'], 'WARN')
        if cid == track and t:
            mt = (t.get('lab') or '') + ' ' + (t.get('loc') or '')
            if want and not (places_of(mt) & want): bad('B4', 'marker_names_the_place_in_the_objective', {'card': ttl, 'marker': t.get('loc'), 'marker_label': t.get('lab'), 'objective': obj if not pick else also, 'marker_places': sorted(places_of(mt)), 'objective_places': sorted(want)}, ['G3'])
            if pin and t.get('loc') and pin != t['loc']: bad('B4', 'tracked_card_pin_equals_marker_text', {'card': ttl, 'pin': pin, 'marker': t['loc']}, ['G3', 'G4'])
            if t.get('qid') != track: bad('B5', 'marker_belongs_to_the_tracked_quest', {'tracked': track, 'marker_qid': t.get('qid')}, ['G3'])
        # B8 markup
        if not c['q']: bad('B8', 'every_card_has_its_quest_id', {'card': ttl, 'id_by_name': c['idByName']}, ['G9'])
        if not any(b in ('In progress', 'Ready', 'Tracked') for b in c['badges']) or 'In progress' not in c['badges'] and 'Ready' not in c['badges']: bad('B8', 'every_card_has_a_status_badge', {'card': ttl, 'badges': c['badges']}, ['G9'])
        if not any(b in ('Main', 'Side') for b in c['badges']): bad('B8', 'every_card_has_a_kind_badge', {'card': ttl, 'badges': c['badges']}, ['G9'])
        # B9 giver
        fr = c['from']
        if rq.get('status') == 'active' and rq.get('giver_ok'):
            if 'Genji' not in ' '.join(rq['giver_ok']) and 'Genji Kurogane' in fr: bad('B9', 'card_giver_is_the_real_giver', {'card': ttl, 'from': fr, 'expected_any_of': rq['giver_ok']}, ['G8'])
        # B11 hygiene
        for rx, nm, bg in ((r"\bundefined\b|\bNaN\b|\bnull\b|\[object", 'no_undefined_text', ()), (r"Nails(?:\u2019|')s\b", 'no_Nails_s_in_rendered_text', ('G1',)), (r"(?i)\bhandbook\b|\b(?:Tetsu(?:\u2019|')s )?book is in", 'ledger_not_handbook_in_rendered_text', ('G7',)), (r"(?i)\bemblems?\b", 'no_emblem_in_rendered_text', ()), (r"  +", 'no_double_spaces', ())):
            mm = re.search(rx, txt + ' ' + c['quote'])
            if mm: bad('B11', nm, {'card': ttl, 'match': mm.group(0), 'context': (txt + ' ' + c['quote'])[max(0, mm.start() - 50):mm.end() + 40]}, bg)
        # B6 flags: counters and quote
        m = re.search(r"\((\d) / 4\)", obj)
        if m and S.get('seals') is not None and int(m.group(1)) != S['seals']: bad('B6', 'medallion_counter_matches_the_flags', {'card': ttl, 'shows': m.group(0), 'seals_in_flags': S['seals']})
        qt = c['quote']; e = S.get('e', {})
        if re.search(r"(?:book|ledger) is in", qt) and not e.get('ckSlip'): bad('B6', 'quote_matches_the_flags', {'card': ttl, 'quote': qt, 'ckSlip': e.get('ckSlip'), 'why': 'says the ledger is in but the ledger flag is not set'}, ['G2'])
        if cid and reg.get(cid, {}).get('status') == 'legacy': bad('B7', 'retired_quest_never_in_progress', {'card': ttl, 'id': cid})
    # B5 tracker
    if cards:
        if tcount != 1: bad('B5', 'exactly_one_tracked_card', {'tracked_badges': tcount, 'track_id': track})
        tid_cards = [c for c in cards if card_id(c) == track]
        if track and not tid_cards: bad('B5', 'tracked_quest_has_a_card', {'track_id': track})
        if not tracked and not reg.get(track, {}).get('no_marker_ok'): bad('B5', 'tracked_quest_has_a_marker', {'track_id': track}, ['pin'])
        for tt in tracked:
            if tt.get('qid') != track: bad('B5', 'tracker_targets_only_the_tracked_quest', {'track_id': track, 'target_qid': tt.get('qid')})
    # B6 step vs flags (Four Corners) - after the render above the game has synced
    if S.get('sdone') and S['q'].get('cq2_locks') not in (None, 9) and 'cq2_locks' in S['q']:
        d = S['sdone']; exp = d.index(False) if False in d else len(d) - 1
        if S['q']['cq2_locks'] != exp: bad('B6', 'four_corners_step_matches_the_flags', {'S.q': S['q']['cq2_locks'], 'flags_say': exp, 'sdone': d})
    # B7 completion
    q = S['q']; exp_done = [k for k, v in q.items() if v == 9 and k in reg and reg[k].get('status') == 'active']
    done_t = [c['h'] for c in done]; prog_t = [c['h'] for c in cards]
    for k in exp_done:
        nm = cap['names'].get(k)
        if not nm: continue
        if nm in prog_t: bad('B7', 'finished_quest_leaves_in_progress', {'id': k, 'title': nm})
        if nm not in done_t: bad('B7', 'finished_quest_is_in_completed', {'id': k, 'title': nm, 'completed_tab': done_t[-6:]})
        for tt in (S.get('all') or []):
            if tt.get('qid') == k: bad('B7', 'finished_quest_has_no_marker', {'id': k, 'marker': tt.get('loc')})
    # B12 duplicate pings
    allt = S.get('all') or []
    for i in range(len(allt)):
        for j in range(i + 1, len(allt)):
            a, b = allt[i], allt[j]
            if a.get('room') == b.get('room') and a.get('x') is not None and b.get('x') is not None and abs(a['x'] - b['x']) < 40 and abs(a['y'] - b['y']) < 40 and (a.get('lab') != b.get('lab') or a.get('qid') == b.get('qid')):
                bad('B12', 'no_duplicate_pings_on_one_spot', {'a': [a.get('qid'), a.get('lab'), a.get('x'), a.get('y')], 'b': [b.get('qid'), b.get('lab'), b.get('x'), b.get('y')]}, ['G5'])
    for tt in allt:
        if tt.get('x') is None or tt.get('y') is None: bad('B12', 'every_marker_has_coordinates', {'marker': tt})
        else:
            W_, H_ = (tt['bounds'] if tt.get('bounds') else cap['town'])
            if not (0 <= tt['x'] <= W_ and 0 <= tt['y'] <= H_): bad('B12', 'marker_inside_room_bounds', {'marker': [tt.get('qid'), tt.get('room'), tt['x'], tt['y']], 'bounds': [W_, H_]})
    # strip
    if cap.get('strip') is not None and track and track in [card_id(c) for c in cards]:
        nm = [c['h'] for c in cards if card_id(c) == track][0]
        if cap['strip'] and nm not in cap['strip']: bad('B5', 'tracking_strip_names_the_tracked_card', {'strip': cap['strip'], 'card': nm})
    # taps
    if cap.get('overlay'): bad('B10', 'no_overlay_stuck_over_the_menu', {'overlay': cap['overlay'], 'why': 'a full-screen overlay never cleared, so the player cannot touch the menu'})
    for tp in cap.get('taps', []):
        cid = tp['id']
        if isinstance(tp.get('tapped'), str): bad('B10', 'tap_reaches_the_button', {'card': tp['title'], 'button': tp['kind'], 'covered_by': tp['tapped']}, ['pin']); continue
        if tp['kind'] == 'showmap':
            if not tp.get('mapOpen'): bad('B10', 'show_on_map_opens_the_map', {'card': tp['title'], 'got': tp.get('cls')}, ['pin']); continue
            if tp.get('qTrack') != cid: bad('B10', 'show_on_map_tracks_that_quest', {'card': tp['title'], 'qTrack': tp.get('qTrack'), 'wanted': cid}, ['pin'])
            mine = [p_ for p_ in tp['pings'] if p_.get('q') == cid]
            if not mine and not reg.get(cid, {}).get('no_marker_ok'): bad('B10', 'show_on_map_draws_a_ping_for_that_quest', {'card': tp['title'], 'pings': [(p_['q'], p_['lab']) for p_ in tp['pings']]}, ['pin']); continue
            if len(mine) > 1: bad('B10', 'show_on_map_one_ping_per_quest', {'card': tp['title'], 'pings': [(p_['lab'], p_['l'], p_['t']) for p_ in mine]}, ['G5'])
            tg = tp.get('target')
            for p_ in mine[:1]:
                if tg and p_['lab'] != 'Next: ' + tg['lab'] and p_['lab'] != tg['lab']: bad('B10', 'map_ping_label_is_the_marker_label', {'card': tp['title'], 'ping': p_['lab'], 'marker': tg['lab']}, ['pin'])
                ex = tp.get('expect')
                if ex and p_['l'] is not None and (abs(p_['l'] - ex[0]) > 1.0 or abs(p_['t'] - ex[1]) > 1.0): bad('B10', 'map_ping_is_at_the_target_spot', {'card': tp['title'], 'ping_pct': [p_['l'], p_['t']], 'expected_pct': [round(ex[0], 2), round(ex[1], 2)]}, ['pin'])
                if p_['l'] is None or not (0 <= p_['l'] <= 100 and 0 <= p_['t'] <= 100): bad('B10', 'map_ping_inside_the_map', {'card': tp['title'], 'ping': [p_['l'], p_['t']]})
                for card in cards:
                    if card_id(card) == cid and tg:
                        want2 = set()
                        for a in ((card['also'] if card['obj'] and card['obj'][0].startswith(REG['pick_any_text']) else card['obj'])): want2 |= places_of(a)
                        if want2 and not (places_of(tg['lab'] + ' ' + tg['loc']) & want2): bad('B10', 'map_target_matches_the_card_objective', {'card': tp['title'], 'target': tg['loc'], 'objective': card['obj']}, ['G3'])
            seen = [(p_['l'], p_['t'], p_['lab']) for p_ in tp['pings']]
            for i in range(len(seen)):
                for j in range(i + 1, len(seen)):
                    if abs(seen[i][0] - seen[j][0]) < 0.6 and abs(seen[i][1] - seen[j][1]) < 0.6 and seen[i][2] != seen[j][2]: bad('B12', 'no_duplicate_pings_on_the_map', {'a': seen[i], 'b': seen[j]}, ['G5'])
        elif tp['kind'] == 'track':
            if tp.get('qTrack') != cid: bad('B10', 'track_button_sets_the_tracked_quest', {'card': tp['title'], 'qTrack': tp.get('qTrack'), 'wanted': cid})
            if tp.get('trackedBadges') != [tp['title']]: bad('B10', 'track_button_moves_the_tracked_badge', {'card': tp['title'], 'badge_on': tp.get('trackedBadges')})
    return fails


async def capture(p, port, site, st, base, args, outd):
    from qmlib import open_save, HUSH, JS_CARDS, JS_STATE, JS_STRIP, JS_MAP, JS_EXPECT_POS, tap_el, wait_clear
    storage = st['storage'] if st['kind'] == 'fixture' else storage_for(base, st)
    r, pg, ok = await open_save(p, port, site, storage)
    cap = {'label': st['label'], 'ok': ok, 'errs': []}
    try:
        if not ok: cap['err'] = 'never reached a playable world'; return cap
        cap['overlay'] = await wait_clear(pg)          # let a new-quest sting finish, as the player does, before any menu tap
        await r.ev(HUSH)
        await r.ev(JS_CARDS % 'progress')            # first render lets the game sync its quest steps, as the player's first menu open does
        cap['prog'] = await r.ev(JS_CARDS % 'progress')
        cap['state'] = await r.ev(JS_STATE)
        cap['done'] = await r.ev(JS_CARDS % 'done'); await r.ev("W.jtab='progress';1")
        cap['names'] = await r.ev("(function(){var o={};Object.keys(C2Q).forEach(function(k){o[k]=C2Q[k].n});return o})()")
        cap['town'] = await r.ev("[C2W.w,C2W.h]")
        async def open_journal():
            await r.ev(HUSH); await wait_clear(pg); await r.ev("W.jtab='progress';pause('journal');1"); await pg.wait_for_timeout(450)   # a sting queued for "menu closed" plays first, as in real play
        # real taps: Menu button -> Journal tab
        await r.ev(HUSH); await wait_clear(pg)
        tapped = await tap_el(pg, '#wMenu'); await pg.wait_for_timeout(700)
        jt = await tap_el(pg, '#wpause [data-a="go"][data-s="journal"]'); await pg.wait_for_timeout(700)
        cap['menu_taps'] = [tapped, jt]
        cap['strip'] = await r.ev(JS_STRIP)
        if not args.no_shots:
            os.makedirs(os.path.join(outd, 'shots'), exist_ok=True)
            await pg.screenshot(path=os.path.join(outd, 'shots', st['label'].replace(':', '_') + '.png'))
        cap['taps'] = []
        if not args.no_taps and cap['prog'].get('cards'):
            cards = cap['prog']['cards']; n = 0
            for c in cards:
                for b in c['btns']:
                    kind, cid = (b.split('|') + [''])[:2]
                    if kind != 'showmap' or not cid or n >= 4: continue
                    n += 1; await open_journal()
                    okt = await tap_el(pg, '#wpause [data-a="showmap"][data-q="%s"]' % cid); await pg.wait_for_timeout(900)
                    mp = await r.ev(JS_MAP) or {}
                    tg = await r.ev("(function(){var t=questTargets(false)[0];return t?{lab:t.lab||'',loc:t.loc||'',qid:t.qid,x:t.x,y:t.y,room:t.room||t.c2||'town'}:null})()")
                    ex = await r.ev(JS_EXPECT_POS % json.dumps(tg)) if tg else None
                    cap['taps'].append({'kind': 'showmap', 'id': cid, 'title': c['h'], 'tapped': okt, 'mapOpen': bool(mp.get('hasMap')), 'cls': mp.get('cls'), 'qTrack': mp.get('track'), 'pings': mp.get('pings', []), 'target': tg, 'expect': ex})
                    await r.ev(HUSH)
            tr = [(c, b.split('|')[1]) for c in cards for b in c['btns'] if b.startswith('track|')][:2]
            for c, cid in tr:
                await open_journal()
                okt = await tap_el(pg, '#wpause [data-a="track"][data-q="%s"]' % cid); await pg.wait_for_timeout(700)
                after = await r.ev(JS_CARDS % 'progress'); trk = await r.ev("SAVE.qTrack||''")
                cap['taps'].append({'kind': 'track', 'id': cid, 'title': c['h'], 'tapped': okt, 'qTrack': trk, 'trackedBadges': [x['h'] for x in (after.get('cards') or []) if 'Tracked' in x['badges']]})
                await r.ev(HUSH)
        cap['errs'] = list(r.errs)[:5]
    except Exception as e:
        cap['err'] = repr(e)
    finally:
        await r.close()
    return cap

def view_of(cap):
    if not cap.get('prog'): return None
    S = cap['state']
    return {'cards': [{'id': card_id(c), 'title': c['h'], 'badges': c['badges'], 'objective': c['obj'], 'hint': c['hint'], 'pin': c['pin'], 'also': c['also'], 'history': len(c['hist']), 'from': c['from'], 'quote': c['quote']} for c in cap['prog'].get('cards', [])],
            'tracked_id': S.get('trackId'), 'marker': {'lab': (S.get('t') or {}).get('lab'), 'loc': (S.get('t') or {}).get('loc')}, 'completed': [c['h'] for c in cap['done'].get('cards', [])]}

async def run_sweep(p, port, site, R, G):
    from qmlib import fresh_ch2, C2_FLAGS, JS_GLOBALS, JS_STATE, JS_SWEEP, HUSH
    r, pg = await fresh_ch2(p, port, site)
    g = await r.ev(JS_GLOBALS); g = json.loads(g) if isinstance(g, str) else g
    await r.ev(C2_FLAGS)
    base = await pg.evaluate("(()=>{var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o})()")
    st0 = await r.ev(JS_STATE)
    ids = await r.ev("Object.keys(C2Q).filter(function(k){return /^cq2_/.test(k)})")
    reg = REG['quests']; sweeps = {}
    for i in ids: sweeps[i] = await r.ev(JS_SWEEP % i)
    await r.close()
    return g, base, st0, ids, sweeps

def sweep_checks(R, ids, sweeps, from_map, G, town):
    reg = REG['quests']; fails = {}
    def bad(cid, name, info, bugs=(), status='FAIL'): fails.setdefault((cid, name, status, tuple(bugs)), []).append(info)
    unk = [i for i in ids if i not in reg]
    for i in unk: bad('W0', 'sweep_id_in_registry', {'id': i})
    for i in ids:
        rq = reg.get(i, {})
        if rq.get('status') != 'active': continue
        sw = sweeps[i]; tgs = []
        for row in sw['rows']:
            st = row['st']; tag = '%s@%s' % (i, st); t = row.get('t')
            if row.get('err') or row.get('tErr'): bad('W1', 'probe_runs_without_error', {'at': tag, 'err': row.get('err') or row.get('tErr')}); continue
            if st == 9:
                if row.get('inProg'): bad('B7', 'finished_quest_leaves_in_progress', {'at': tag})
                if not row.get('inDone'): bad('B7', 'finished_quest_is_in_completed', {'at': tag, 'title': sw['n']})
                if t and t.get('qid') == i: bad('B7', 'finished_quest_has_no_marker', {'at': tag, 'marker': t.get('loc')})
                continue
            step = sw['steps0'][st] if st < len(sw['steps0']) else ''
            if not row.get('inProg'): bad('B7', 'active_quest_is_in_progress_list', {'at': tag}); continue
            if t and (t.get('lab') == 'Clinic' or t.get('room') == 'clinic') and not re.search(r'clinic|apothecary|tsukikage', (row.get('pin') or '') + ' ' + ' '.join(row.get('obj') or []), re.I):
                bad('B5', 'marker_is_not_the_clinic_door_fallback' if st == 0 else 'marker_is_not_the_clinic_door_fallback_forced_step', {'at': tag, 'marker_label': t.get('lab'), 'marker_text': t.get('loc'), 'objective': ' '.join(row.get('obj') or []), 'why': 'the gold pin lands on the Clinic door, the default when a quest has no target of its own'}, ['G3', 'pin'], 'FAIL' if st == 0 else 'WARN')
            obj = ' '.join(row.get('obj') or []); pin = strip_pin(row.get('pin') or '')
            if not t:
                if not rq.get('no_marker_ok'): bad('B5', 'tracked_quest_has_a_marker', {'at': tag, 'pin': pin}, ['pin'])
            else:
                tgs.append((st, t))
                if t.get('qid') and t['qid'] != i and not rq.get('no_marker_ok'): bad('B5', 'marker_belongs_to_the_tracked_quest', {'at': tag, 'marker_qid': t['qid']}, ['pin'])
                if t.get('x') is None or t.get('y') is None: bad('B12', 'every_marker_has_coordinates', {'at': tag})
                else:
                    W_, H_ = row['bounds'] if row.get('bounds') else town
                    if not (0 <= t['x'] <= W_ and 0 <= t['y'] <= H_): bad('B12', 'marker_inside_room_bounds', {'at': tag, 'marker': [t['room'], t['x'], t['y']], 'bounds': [W_, H_]})
                if row.get('roomOk') is False: bad('B12', 'marker_room_exists', {'at': tag, 'room': t.get('room')})
                if t.get('loc') and pin and strip_pin(t['loc']) != pin and not rq.get('flag_driven'): bad('B4', 'tracked_card_pin_equals_marker_text', {'at': tag, 'pin': pin, 'marker': t['loc']}, ['G3', 'G4'])
            if not rq.get('flag_driven'):
                want = rewrite_of(G, step)
                if G.get(step) is not None and obj != G[step]: bad('S2', 'rewrite_actually_applied', {'at': tag, 'step': step, 'expected': G[step], 'card_shows': obj}, ['drift'])
                elif G.get(step) is None and obj != step: bad('B6', 'card_objective_is_the_quest_step', {'at': tag, 'step': step, 'card_shows': obj, 'why': 'the card is built from another source than C2Q.steps, so quest_check never sees the text the player reads'}, ['drift'], 'WARN')
            if len(row.get('obj') or []) != 1: bad('B1', 'exactly_one_current_objective', {'at': tag, 'objectives': row.get('obj')}, ['G5'])
            if not places_of(obj) and not obj.startswith(REG['pick_any_text']): bad('B3', 'next_step_names_a_concrete_person_or_place', {'at': tag, 'objective': obj}, ['clarity'])
            vg = vague_in(obj + ' ' + pin + ' ' + (t or {}).get('loc', ''))
            if vg: bad('B3', 'no_vague_wording_in_objective_hint_or_pin', {'at': tag, 'vague': vg, 'pin': pin}, ['G4', 'clarity'])
            sev = 'FAIL' if st == 0 else 'WARN'   # a later step forced without its story flags can show a stale marker that real play would not; step 0 needs no flags
            if pin and obj and not obj.startswith(REG['pick_any_text']) and not (places_of(pin) & places_of(obj)): bad('B4', 'card_pin_names_the_place_in_the_objective' if st == 0 else 'card_pin_names_the_place_in_the_objective_forced_step', {'at': tag, 'pin': pin, 'objective': obj}, ['G3', 'G4'], sev)
            if t and obj and not obj.startswith(REG['pick_any_text']) and not (places_of((t.get('lab') or '') + ' ' + (t.get('loc') or '')) & places_of(obj)): bad('B4', 'marker_names_the_place_in_the_objective' if st == 0 else 'marker_names_the_place_in_the_objective_forced_step', {'at': tag, 'marker': t.get('loc'), 'objective': obj}, ['G3'], sev)
        fr = from_map.get(i, '')
        if not fr or fr == 'ERR': bad('B9', 'quest_has_a_giver', {'id': i}, ['G8'])
        elif 'Genji' not in ' '.join(rq.get('giver_ok', [])) and fr == REG['genji_catch_all']: bad('B9', 'card_giver_is_the_real_giver', {'id': i, 'from': fr, 'expected_any_of': rq.get('giver_ok')}, ['G8'])
        elif rq.get('giver_ok') and not any(x.lower() in fr.lower() for x in rq['giver_ok']): bad('B9', 'giver_matches_registry', {'id': i, 'from': fr, 'expected_any_of': rq['giver_ok']}, status='WARN')
    return fails

def emit(R, fails, universe):
    seen = set()
    for (cid, name, status, bugs), exs in sorted(fails.items(), key=lambda kv: (kv[0][0], kv[0][1])):
        seen.add((cid, name))
        R.add(cid, name, status, {'count': len(exs), 'examples': exs[:12]}, bugs)
    for cid, name in universe:
        if (cid, name) not in seen: R.add(cid, name, 'PASS', '')

UNIVERSE = [('B1', 'exactly_one_current_objective'), ('B2', 'pick_any_only_with_two_or_more_choices'), ('B3', 'next_step_names_a_concrete_person_or_place'), ('B3', 'no_vague_wording_in_objective_hint_or_pin'),
  ('B4', 'card_pin_names_the_place_in_the_objective'), ('B4', 'marker_names_the_place_in_the_objective'), ('B4', 'tracked_card_pin_equals_marker_text'), ('B5', 'marker_belongs_to_the_tracked_quest'), ('B5', 'exactly_one_tracked_card'),
  ('B5', 'tracked_quest_has_a_marker'), ('B5', 'tracker_targets_only_the_tracked_quest'), ('B5', 'tracking_strip_names_the_tracked_card'), ('B6', 'medallion_counter_matches_the_flags'), ('B6', 'quote_matches_the_flags'),
  ('B6', 'four_corners_step_matches_the_flags'), ('B6', 'card_objective_is_the_quest_step'), ('B7', 'finished_quest_leaves_in_progress'), ('B7', 'finished_quest_is_in_completed'), ('B7', 'finished_quest_has_no_marker'),
  ('B7', 'retired_quest_never_in_progress'), ('B8', 'every_card_has_its_quest_id'), ('B8', 'every_card_has_a_status_badge'), ('B8', 'every_card_has_a_kind_badge'), ('B9', 'card_giver_is_the_real_giver'),
  ('B10', 'show_on_map_opens_the_map'), ('B10', 'show_on_map_tracks_that_quest'), ('B10', 'show_on_map_draws_a_ping_for_that_quest'), ('B10', 'map_ping_label_is_the_marker_label'), ('B10', 'map_ping_is_at_the_target_spot'),
  ('B10', 'map_target_matches_the_card_objective'), ('B10', 'track_button_sets_the_tracked_quest'), ('B10', 'track_button_moves_the_tracked_badge'), ('B11', 'no_undefined_text'), ('B11', 'no_Nails_s_in_rendered_text'),
  ('B11', 'ledger_not_handbook_in_rendered_text'), ('B11', 'no_emblem_in_rendered_text'), ('B12', 'no_duplicate_pings_on_one_spot'), ('B12', 'no_duplicate_pings_on_the_map'), ('B12', 'marker_inside_room_bounds'),
  ('B12', 'every_marker_has_coordinates'), ('S2', 'rewrite_actually_applied')]

async def run_walk(p, port, site, R, targets):
    from qmlib import fresh_ch2, JS_WALK, HUSH
    r, pg = await fresh_ch2(p, port, site); bad = []; n = 0; near = []
    for (room, x, y, lab, qid) in targets:
        n += 1
        w = await r.ev(JS_WALK % (room, x, y)); await r.ev(HUSH)
        if not isinstance(w, dict) or w.get('err'): bad.append({'target': [room, x, y, lab], 'why': w}); continue
        if w.get('room') and room not in ('town', w.get('room')) and w.get('room') != room: pass
        if not w.get('ok'):
            if w.get('near'): near.append({'target': [qid, room, x, y, lab], 'walkable_within_px': w['near']})
            else: bad.append({'target': [qid, room, x, y, lab], 'why': 'no walkable cell within 80 px'})
    await r.close()
    R.add('B13', 'marker_target_is_walkable', 'PASS' if not bad else 'FAIL', {'checked': n, 'bad': bad[:12], 'count_bad': len(bad)}, ['pin'])
    R.add('B13', 'marker_target_stands_on_walkable_ground', 'PASS' if not near else 'WARN', {'off_by_a_few_px': near[:12], 'count': len(near), 'note': 'the spot itself is blocked (NPC / furniture) but ground is within 80 px: fine for an NPC approach point, fix if it is a floor spot'})

def golden_check(R, caps, args):
    gp = args.golden; views = {c['label']: view_of(c) for c in caps if view_of(c)}
    json.dump(views, open(os.path.join(args.out, 'golden.candidate.json'), 'w'), indent=1, ensure_ascii=False)
    if args.accept:
        json.dump(views, open(gp, 'w'), indent=1, ensure_ascii=False); R.add('G', 'golden_snapshot', 'INFO', {'accepted': len(views), 'file': gp}); return
    if not os.path.exists(gp): R.add('G', 'golden_snapshot_matches', 'WARN', {'why': 'no golden.json yet: review the stills, fix the menu, then run with --accept', 'candidate': os.path.join(args.out, 'golden.candidate.json')}); return
    old = json.load(open(gp, encoding='utf-8')); diffs = []
    for lab, v in views.items():
        if lab not in old: diffs.append({'state': lab, 'diff': 'new state, not in golden'}); continue
        a = json.dumps(old[lab], indent=1, ensure_ascii=False, sort_keys=True).split('\n'); b = json.dumps(v, indent=1, ensure_ascii=False, sort_keys=True).split('\n')
        if a != b: diffs.append({'state': lab, 'diff': [l for l in difflib.unified_diff(a, b, 'golden', 'now', lineterm='', n=0)][:14]})
    for lab in old:
        if lab not in views and not args.only and not args.quick: diffs.append({'state': lab, 'diff': 'state in golden was not captured'})
    R.add('G', 'golden_snapshot_matches', 'PASS' if not diffs else 'FAIL', {'states': len(views), 'changed': len(diffs), 'examples': diffs[:6], 'do': 'if the change is intended: look at out/shots, then re-run with --accept'}, ['drift'])

BUG_NOTES = {'G1': 'Nails\u2019s spelling', 'G2': 'quote contradicts the flags', 'G3': 'pin / marker disagrees with the objective', 'G4': 'vague / generic Four Corners pin', 'G5': 'stacked objectives or duplicate pings', 'G6': 'Pick-any with one choice', 'G7': 'handbook vs ledger', 'G8': 'Genji catch-all giver', 'G9': 'card missing quest id / badge'}

def write_report(R, args, meta):
    c = R.counts(); verdict = 'FAIL' if c.get('FAIL') else ('PASS (with warnings)' if c.get('WARN') else 'PASS')
    os.makedirs(args.out, exist_ok=True)
    cov = {}
    for g in BUG_NOTES: cov[g] = sorted({'%s/%s' % (i['id'], i['check']) for i in R.items if g in i['bugs'] and i['status'] == 'FAIL'})
    json.dump({'when': time.strftime('%Y-%m-%d %H:%M:%S %Z'), 'verdict': verdict, 'counts': c, 'meta': meta, 'known_bug_coverage': cov, 'items': R.items, 'facts': R.facts}, open(os.path.join(args.out, 'report.json'), 'w'), indent=1, ensure_ascii=False)
    md = ['# Quest menu check', '', 'Run %s. Build: %s. Verdict: **%s**. %s' % (time.strftime('%Y-%m-%d %H:%M %Z'), meta.get('build'), verdict, ', '.join('%s %d' % (k, v) for k, v in sorted(c.items()))), '']
    md += ['## Known Journal bugs (GGD-413) caught', ''] + ['- **%s** %s: %s' % (g, BUG_NOTES[g], ('caught by ' + ', '.join(cov[g])) if cov[g] else '**NOT CAUGHT**') for g in BUG_NOTES] + ['']
    for st in ('FAIL', 'WARN', 'INFO'):
        its = [i for i in R.items if i['status'] == st]
        if not its: continue
        md += ['## ' + {'FAIL': 'Failures', 'WARN': 'Warnings', 'INFO': 'Info'}[st], '']
        for i in its: md.append('- **%s / %s** %s %s' % (i['id'], i['check'], ('[%s]' % ','.join(i['bugs'])) if i['bugs'] else '', json.dumps(i['info'], ensure_ascii=False)[:900]))
        md.append('')
    md += ['## Passed', ''] + ['- %s / %s' % (i['id'], i['check']) for i in R.items if i['status'] == 'PASS']
    open(os.path.join(args.out, 'report.md'), 'w').write('\n'.join(md) + '\n')
    return verdict, cov

async def main_async(args):
    from qmlib import make_site_from, sclib, async_playwright, L
    os.makedirs(args.out, exist_ok=True)
    site, data = make_site_from(args.out, args.rev)
    html = data.decode('utf-8'); S = Src(html); R = Report()
    import hashlib; meta = {'build': (args.rev or 'WORKTREE') + ' sha256:' + hashlib.sha256(data).hexdigest()[:12], 'lines': html.count('\n') + 1}
    run_static(R, S, args)
    pairs, _ = g_table(S); G = {k: v for k, v, raw in (pairs or [])}
    if args.static:
        v, cov = write_report(R, args, meta); return R, v, cov
    srv, port = sclib.serve(site)
    caps = []
    async with async_playwright() as p:
        L('sweep: every cq2 quest at every step')
        g, base, st0, ids, sweeps = await run_sweep(p, port, site, R, G)
        town = g['W']
        if not args.no_sweep:
            f = sweep_checks(R, ids, sweeps, st0.get('from') or {}, G, town); emit(R, f, [('B9', 'card_giver_is_the_real_giver'), ('B4', 'tracked_card_pin_equals_marker_text')])
        json.dump({'ids': ids, 'sweeps': sweeps, 'from': st0.get('from')}, open(os.path.join(args.out, 'sweep.json'), 'w'), ensure_ascii=False)
        states = load_fixtures(args.only.split(',') if (args.only and args.fixtures_only) else None) if not args.routes_only else []
        if not args.fixtures_only: states += build_states(g, args.quick)
        if args.only: states = [s for s in states if any(o in s['label'] for o in args.only.split(','))]
        L('%d states, %d parallel browsers' % (len(states), args.jobs)); sem = asyncio.Semaphore(args.jobs)
        async def one(st):
            async with sem:
                c = await capture(p, port, site, st, base, args, args.out); L('  ', st['label'], 'ok' if not c.get('err') else c['err'][:80]); return c
        caps = await asyncio.gather(*[one(s) for s in states])
        allf = {}; targets = {}
        for st, c in zip(states, caps):
            if c.get('err') or not c.get('prog'): allf.setdefault(('B0', 'state_loads_and_renders', 'FAIL', ()), []).append({'state': st['label'], 'err': c.get('err')}); continue
            for k, v in check_state(R, st, c, G).items(): allf.setdefault(k, []).extend(v)
            for t in (c['state'].get('all') or []):
                if t.get('x') is not None: targets[(t.get('room') or 'town', t['x'], t['y'], t.get('lab'), t.get('qid'))] = 1
        for i in ids:
            for row in (sweeps[i]['rows'] if REG['quests'].get(i, {}).get('status') == 'active' else []):
                t = row.get('t')
                if t and t.get('x') is not None: targets[(t.get('room') or 'town', t['x'], t['y'], t.get('lab'), t.get('qid') or i)] = 1
        emit(R, allf, UNIVERSE + [('B0', 'state_loads_and_renders')])
        # active card census: which active quests were seen In progress in some state
        seen = set(card_id(c_) for c in caps if c.get('prog') for c_ in c['prog'].get('cards', []))
        notseen = sorted(k for k, v in REG['quests'].items() if v.get('status') == 'active' and k not in seen)
        R.add('C', 'active_quests_exercised_by_route_states', 'INFO', {'seen': len(seen), 'not_in_any_state': notseen, 'note': 'these are covered by the forced step sweep only; add a route state when their trigger is scripted'})
        if not args.no_walk:
            L('walk: %d distinct marker targets' % len(targets)); await run_walk(p, port, site, R, sorted(targets.keys(), key=str))
    srv.shutdown()
    golden_check(R, caps, args)
    R.facts['states'] = [c['label'] for c in caps]
    v, cov = write_report(R, args, meta)
    return R, v, cov

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--rev', default='WORKTREE', help='git rev to check (default: the index.html in the worktree right now, copied first so edits do not change the run)')
    ap.add_argument('--static', action='store_true', help='static checks only (about 2 s, no browser)')
    ap.add_argument('--quick', action='store_true', help='fewer route stages (6 instead of 11)')
    ap.add_argument('--only', default='', help='comma list of substrings: only states whose label contains one (e.g. route:arc,fixture:pub__ch2_late)')
    ap.add_argument('--fixtures-only', action='store_true'); ap.add_argument('--routes-only', action='store_true')
    ap.add_argument('--jobs', type=int, default=3); ap.add_argument('--no-taps', action='store_true'); ap.add_argument('--no-shots', action='store_true')
    ap.add_argument('--no-sweep', action='store_true'); ap.add_argument('--no-walk', action='store_true')
    ap.add_argument('--accept', action='store_true', help='write the current rendered menu as the golden snapshot (only after reviewing the stills)')
    ap.add_argument('--accept-wrappers', action='store_true', help='record the current override counts as the reviewed allowlist')
    ap.add_argument('--golden', default=os.path.join(HERE, 'golden.json')); ap.add_argument('--out', default=os.path.join(HERE, 'out'))
    args = ap.parse_args()
    R, v, cov = asyncio.run(main_async(args))
    c = R.counts(); print('\nVERDICT %s  %s' % (v, c))
    for i in R.items:
        if i['status'] == 'FAIL': print('FAIL %-4s %-58s %s %s' % (i['id'], i['check'], ('[%s]' % ','.join(i['bugs'])) if i['bugs'] else '', json.dumps(i['info'], ensure_ascii=False)[:150]))
    print('\nKnown bugs:'); [print('  %s %-45s %s' % (g, BUG_NOTES[g], ', '.join(cov[g]) if cov[g] else 'NOT CAUGHT')) for g in BUG_NOTES]
    print('report: %s' % os.path.join(args.out, 'report.md'))
    sys.exit(1 if c.get('FAIL') else 0)

if __name__ == '__main__': main()
