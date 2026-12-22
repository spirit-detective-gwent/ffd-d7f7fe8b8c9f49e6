"""cxlib: shared code for codex_check (Tier 0 source, Tier 1 registry, Tier 2 live 390x844, Tier 3 golden)."""
import asyncio, base64, io, json, os, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
WT = HERE.parent.parent
TABS = ['people', 'enemies', 'places', 'items', 'skills', 'tutorials']
CH_TABS = {'enemies', 'places', 'items'}
ARROW = r'(?:\u2192|\u203a|->|&rarr;)'

# ------------------------------------------------------------------ report
class Report:
    def __init__(s):
        s.rows = []; s.ctx = {}; s.info = {}
    def add(s, cid, tier, status, title, items=None, note=''):
        s.rows.append({'id': cid, 'tier': tier, 'status': status, 'title': title, 'items': list(items or []), 'note': note})
    def fails(s):
        return [r for r in s.rows if r['status'] == 'FAIL']
    def print_table(s):
        w = max([len(r['title']) for r in s.rows] + [10])
        print('\ncodex_check  (%s)' % s.info.get('mode', '?'))
        print('%-5s %-3s %-5s %-*s  %s' % ('ID', 'T', 'STAT', w, 'CHECK', 'N  first offenders'))
        for r in s.rows:
            first = '; '.join(r['items'][:4])
            if len(first) > 150: first = first[:147] + '...'
            print('%-5s %-3s %-5s %-*s  %-3s %s' % (r['id'], r['tier'], r['status'], w, r['title'], len(r['items']) or '', first))
        f = len(s.fails()); wn = len([r for r in s.rows if r['status'] == 'WARN'])
        print('\n%d FAIL, %d WARN, %d PASS%s' % (f, wn, len([r for r in s.rows if r['status'] == 'PASS']), ('  ' + s.info.get('summary', '')) if s.info.get('summary') else ''))
    def write(s, out, secs):
        s.info['seconds'] = round(secs, 1)
        (Path(out) / 'report.json').write_text(json.dumps({'info': s.info, 'checks': s.rows}, ensure_ascii=False, indent=1), encoding='utf-8')
        md = ['# codex_check report', '', 'Mode: **%s**. %s' % (s.info.get('mode', '?'), s.info.get('summary', '')), '']
        for r in s.rows:
            md.append('## %s (T%s) %s: %s' % (r['id'], r['tier'], r['status'], r['title']))
            if r['note']: md.append(r['note'])
            for i in r['items']: md.append('- ' + i)
            md.append('')
        (Path(out) / 'report.md').write_text('\n'.join(md), encoding='utf-8')

def status(items, warn=False):
    return 'PASS' if not items else ('WARN' if warn else 'FAIL')

def decode(s):
    return re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), s)

def strip_html(s):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', str(s or ''))).strip()

def lineno(src, pos):
    return src.count('\n', 0, pos) + 1

# ------------------------------------------------------------------ Tier 0: source text
def menu_paths(text):
    """Every 'Menu → A → B' / 'Codex → A' chain in the text: [(chain tuple, count)]."""
    found = {}
    for m in re.finditer(r'\b(Menu|Codex)\b(\s*\(\u2630\))?\s*' + ARROW, text):
        tail = text[m.start():m.start() + 160]
        parts = re.split(r'\s*' + ARROW + r'\s*', tail)
        chain = [m.group(1)]
        for p in parts[1:]:
            lab = re.match(r"[A-Z][\w\u2019']*(?:\s+(?:(?:to|of|and|the|&amp;|&)\s+)?[A-Z][\w\u2019']*)*", p)
            if not lab: break
            v = lab.group(0).strip().replace('&amp;', '&')
            chain.append(v)
            if not re.match(r'\s*$', p[lab.end():]): break
        if len(chain) > 1:
            k = tuple(chain); found[k] = found.get(k, 0) + 1
    return found

def tier0(R, src, rules):
    text = decode(src)
    R.ctx['menu_paths'] = menu_paths(text)
    tg = set()
    for m in re.finditer(r"\b(?:cxAdd|v630Visit|cxSeen)\(\s*'([A-Za-z0-9_]+)'", src): tg.add(m.group(1))
    for m in re.finditer(r"\bcxNote\(\s*\[([^\]]*)\]", src):
        for q in re.findall(r"'([A-Za-z0-9_]+)'", m.group(1)): tg.add(q)
    R.ctx['targets'] = sorted(t for t in tg if not t.endswith('_'))
    R.ctx['helptips'] = sorted(set(re.findall(r"\bhelpTip\(\s*'([A-Za-z0-9_]+)'", src)))
    hits = []
    for rule in rules.get('dialogue_warn', []):
        for m in re.finditer(rule['re'], text):
            hits.append('L%d "%s": %s' % (lineno(text, m.start()), m.group(0), rule['why']))
    R.add('T0', 0, 'PASS' if not hits else 'WARN', 'Source scan (unlock calls, tips, menu paths, dialogue names)',
          hits[:40], 'Collected %d unlock targets, %d helpTip ids, %d menu paths. Dialogue hits are WARN (outside the Codex).' % (len(R.ctx['targets']), len(R.ctx['helptips']), len(R.ctx['menu_paths'])))

# ------------------------------------------------------------------ browser boot
def _bh():
    os.environ.setdefault('FFD', str(WT))
    sys.path.insert(0, str(WT / 'tools' / 'bond'))
    import bh
    return bh

async def _page(p, bh, port, body):
    exe = os.environ.get('CHROME') or os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE')
    kw = {'args': ['--no-sandbox']}
    if exe: kw['executable_path'] = exe
    br = await p.chromium.launch(**kw)
    ctx = await br.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=1)
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await bh.boot(pg, port, body)
    return br, pg, errs

async def inject(pg, codex2, ui, bh=None):
    """CODEX2 data is a plain global script. The UI module reads and reassigns the game's own closure bindings
    (W, SAVE, pause, codexPane ...), so it is evaluated inside the game closure through the bh __ev hook."""
    had = await (bh or _bh()).ev(pg, "typeof CODEX2 !== 'undefined'")  # a closure var in the live game, a global once injected
    if codex2: await pg.add_script_tag(content=Path(codex2).read_text(encoding='utf-8'))
    if ui:
        r = await (bh or _bh()).ev(pg, Path(ui).read_text(encoding='utf-8'))
        if r != 1: raise SystemExit('UI module did not install: %r' % (r,))
    return had

def port():
    """A free local port (other agents may be running their own test servers on this box)."""
    import socket
    with socket.socket() as k:
        k.bind(('127.0.0.1', 0)); return k.getsockname()[1]

async def boot_registry(index, codex2, ui):
    from playwright.async_api import async_playwright
    bh = _bh(); pt = port(); bh.serve(pt, str(WT)); body = bh.inject(index)
    async with async_playwright() as p:
        br, pg, errs = await _page(p, bh, pt, body)
        await bh.ch2(pg)
        had = await inject(pg, codex2, ui, bh)
        reg = await bh.ev(pg, (HERE / 'registry.js').read_text(encoding='utf-8'))
        await br.close()
    if not isinstance(reg, dict):
        raise SystemExit('registry dump failed: %r' % (reg,))
    reg['_mode'] = 'live' if had else ('prep' if codex2 else 'legacy')
    reg['_pageerrors'] = errs
    return reg

def load_meta(reg, meta_path):
    if reg.get('codex2') is not None:
        return {'mode': reg['_mode'], 'rows': reg['codex2'], 'alias': reg.get('alias') or {}, 'skip': reg.get('skip') or {},
                'legacy': reg.get('legacy') or {}, 'virtual': reg.get('virtual') or {}, 'src': 'page'}
    js = ("const vm=require('vm'),fs=require('fs');const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);"
          "process.stdout.write(JSON.stringify({rows:c.CODEX2||{},alias:c.CODEX2_ALIAS||{},skip:c.CODEX2_SKIP||{},legacy:c.CODEX2_LEGACY||{},virtual:c.CODEX2_VIRTUAL||{}}))")
    m = {'rows': {}, 'alias': {}, 'skip': {}, 'legacy': {}, 'virtual': {}}
    if meta_path and Path(meta_path).exists():
        r = subprocess.run(['node', '-e', js, meta_path], capture_output=True, text=True)
        if r.returncode == 0: m = json.loads(r.stdout)
    m['mode'] = 'legacy'; m['src'] = meta_path
    return m

# ------------------------------------------------------------------ chapter rules
def chapter_of(kind, eid, rules):
    C = rules['chapter']
    if kind in ('fighter', 'named'):
        if re.search(C['ch3'], eid): return 3
        if re.search(C['ch1_people'], eid): return 1
        if re.search(C['ch2_people'], eid): return 2
        return None
    if kind == 'room':
        if eid.startswith('c3_'): return 3
        return 2 if re.search(C['ch2_rooms'], eid) else 1
    if kind == 'street': return 2
    if kind == 'item': return 1 if re.search(C['ch1_items'], eid) else 2
    if kind == 'guide': return 2 if re.search(C['ch2_guide'], eid) else 1
    return None

# ------------------------------------------------------------------ Tier 1
def legacy_rows(reg, meta):
    """The ids the pre-CODEX2 Codex can list, normalised to CODEX2 ids (report-only baseline)."""
    O = (reg.get('old') or {}).get('rows') or {}
    tabmap = {'foes': 'enemies', 'places': 'places', 'cast': 'people', 'stu': 'people', 'chal': 'people', 'items': 'items', 'guide': 'guide'}
    rows = {}
    for k, ids in O.items():
        for i in ids:
            j = meta['legacy'].get(i, i); j = meta['alias'].get(j, j)
            if k == 'guide' and not re.match(r'(how_|tech_|gsk_|tip_|bond$|guide_|lore_)', j):
                j = 'tip_' + j
            rows.setdefault(j, {'tab': tabmap[k], 'legacy': i})
    # the old Codex only has hand-written text in CXD
    cxd = reg.get('cxd') or {}
    for j, r in rows.items():
        e = cxd.get(r['legacy']) or {}
        r['blurb'] = strip_html(e.get('a', '')); r['name'] = strip_html(e.get('n', ''))
    return rows

def tier1(R, reg, meta, rules, src, wt):
    mode = meta['mode']; R.info['mode'] = mode
    ents = [e for e in reg['ents']]
    alias, skip, legacy, virtual = meta['alias'], meta['skip'], meta['legacy'], meta['virtual']
    rows = meta['rows'] if mode != 'legacy' else legacy_rows(reg, meta)
    prep_rows = meta['rows']  # room->parent map source (CODEX2 in live/prep, the prep file in legacy)
    for e in ents: e['ch'] = chapter_of(e['kind'], e['id'], rules)
    live = [e for e in ents if e['ch'] in (1, 2)]
    reg_ids = {e['id'] for e in ents}
    if mode == 'legacy':
        R.add('K0', 1, 'FAIL', 'CODEX2 table + 6-tab Codex present in index.html',
              ['CODEX2 is not defined in the game (report-only baseline: rows below are measured against the old Codex: CXD, V630_FOES, v630Places, v630Cast, CX_STU, Challengers, v630Items, How to Play)'],
              'Metadata (alias / skip / room parents) read from %s.' % meta.get('src'))
    else:
        miss = [n for n, v in (('CODEX2_ALIAS', reg.get('alias')), ('CODEX2_SKIP', reg.get('skip')), ('CODEX2_LEGACY', reg.get('legacy'))) if v is None]
        R.add('K0', 1, status(miss), 'CODEX2 table + 6-tab Codex present in index.html', ['missing ' + m for m in miss],
              'CODEX2 has %d rows (%s).' % (len(rows), mode))

    def target(i):
        return alias.get(i, i)
    room_parent = {}
    for rid, r in prep_rows.items():
        for rm in (r.get('rooms') or []):
            room_parent.setdefault(rm, rid)

    def covered(e):
        i = e['id']
        if i in skip: return 'skip'
        t = target(i)
        if t in rows: return t
        if e['kind'] in ('room', 'street'):
            p = room_parent.get(i)
            if p and p in rows: return p
            p = alias.get(i)
            if p and p in rows: return p
        return None

    def cover_check(cid, title, kinds):
        miss = []
        n = 0
        for e in live:
            if e['kind'] not in kinds: continue
            n += 1
            if not covered(e):
                miss.append('ch%s %s "%s" [%s]' % (e['ch'], e['id'], e.get('name') or '', ','.join(e['src'])[:60]))
        R.add(cid, 1, status(miss), title, miss, '%d live ids checked.' % n)
        return miss
    R.info['missing'] = {}
    R.info['missing']['enemies'] = len(cover_check('K1', 'Enemies: every Ch1/Ch2 fighter (CD.chars) has a row', ('fighter',)))

    # K2 unlock targets, dead / stale ids
    bad = []
    for t in R.ctx.get('targets', []):
        j = target(legacy.get(t, t))
        if j not in rows and not (t.startswith('c3') or t.startswith('mb3_')):
            why = 'no CXD entry, the call does nothing' if t not in (reg.get('cxd') or {}) else 'CXD entry exists but no Codex list shows it'
            bad.append('%s → %s (%s)' % (t, j, why))
    if mode != 'legacy':
        cxd = reg.get('cxd') or {}
        guide_src = {'tip_' + (reg.get('tipAlias') or {}).get(h, h) for h in R.ctx.get('helptips', [])}
        for rid, r in rows.items():
            if rid in reg_ids or rid in virtual or rid in cxd or rid in guide_src or r.get('rooms'): continue
            if rid in alias.values() and any(k in reg_ids for k, v in alias.items() if v == rid): continue
            if rid in legacy.values(): continue
            bad.append('row %s has no live source (stale id?)' % rid)
        for k, v in alias.items():
            if v not in rows: bad.append('alias %s → %s: target row missing' % (k, v))
        for k in alias:
            if k not in reg_ids and not k.startswith('tip_') and k != 'soda_can': bad.append('alias %s: id no longer in the game (stale)' % k)
        for k in skip:
            if k not in reg_ids: bad.append('skip %s: id no longer in the game (stale)' % k)
            if k in rows: bad.append('skip %s also has a row' % k)
    R.add('K2', 1, status(bad), 'Unlock targets resolve; no dead, stale or unlisted ids', bad)

    R.info['missing']['places'] = len(cover_check('K3', 'Places: every room (INT) and street has a row or a declared parent', ('room', 'street')))

    # K4 place unlockability
    bad = []
    int_ids = {e['id'] for e in ents if e['kind'] == 'room'}
    st_ids = {e['id'] for e in ents if e['kind'] == 'street'}
    lit = set(R.ctx.get('targets', []))
    if mode == 'legacy':
        v = (reg.get('old') or {}).get('v630S') or []
        town = (reg.get('old') or {}).get('v630S_town', 0)
        for pid in ['c2_lane', 'c2_alley', 'c2_market', 'c2_canal']:
            if pid in ((reg.get('old') or {}).get('rows') or {}).get('places', []) and pid not in lit:
                bad.append('%s: unlocks only from hidden search spots in room c2_town, and the build has %d such spots → stays "???" forever' % (pid, town))
        for pid in ['oldwing', 'science', 'pool', 'vend']:
            if pid not in lit: bad.append('%s: no literal unlock call found (WARN-level: may unlock from a dynamic cxAdd)' % pid)
    else:
        for rid, r in rows.items():
            if r.get('tab') != 'places': continue
            u = r.get('unlock', '')
            rm = r.get('rooms') or []
            dead = [x for x in rm if x not in int_ids]
            if dead: bad.append('%s: rooms not in the game: %s' % (rid, ', '.join(dead)))
            if rid.startswith('st_'):
                if rid not in st_ids: bad.append('%s: street id not in FFF_ROSTER / FFF_C2QUAD' % rid)
                continue
            if rm and not dead: continue
            if u == 'chapter': continue
            if u == 'flag' and r.get('flag'): continue
            if rid in lit or any(legacy.get(t) == rid for t in lit): continue
            bad.append('%s: no rooms, no street, no flag and no unlock call → permanently locked' % rid)
    R.add('K4', 1, status(bad), 'Every place row can actually unlock', bad)

    R.info['missing']['people'] = len(cover_check('K5', 'People: every named NPC (NM, roster, challengers, Showdown, students) has a row or a skip reason', ('named',)))

    # K6 portraits
    bad = []
    poss = set(reg.get('possUrls') or [])
    ptmap = reg.get('rowPt') or {}
    entpt = {e['id']: e.get('pt', '') for e in ents}
    for rid, r in rows.items():
        if r.get('tab') not in ('people', 'enemies'): continue
        url = ptmap.get(rid) if mode != 'legacy' else entpt.get(rid, '')
        if url is None: url = ''
        msg = check_image(url, wt)
        if msg: bad.append('%s: %s' % (rid, msg))
        elif url in poss: bad.append('%s: shows the possessed bust (Codex shows the neutral one)' % rid)
    R.add('K6', 1, status(bad), 'Portraits resolve to a real, non-blank file (neutral, not possessed)', bad)

    # K7 names + naming rules
    bad, warn = [], []
    nm = {e['id']: e.get('name', '') for e in ents}
    texts = row_texts(rows)
    if mode == 'legacy':
        for k, e in (reg.get('cxd') or {}).items():
            if re.match(r'(c3|mb3_)', k): continue
            texts.append((k, 'cxd', strip_html(e.get('n', '') + '. ' + e.get('a', '') + ' ' + e.get('b', '')), 2 if re.match(r'(c2|mb2_|enforcer|gw_)', k) else 1))
    for k, v in ((reg.get('texts') or {}).get('help') or {}).items():
        texts.append(('HELP.' + k, 'help', strip_html(' '.join(v) if isinstance(v, list) else v), 1))
    for t in (reg.get('texts') or {}).get('howto') or []:
        texts.append(('HOWTO.' + t[0], 'howto', strip_html(t[1]), 1))
    for rid, fld, txt, ch in texts:
        for rule in rules['banned_codex']:
            if rule.get('ch2only') and ch != 2: continue
            for m in re.finditer(rule['re'], txt):
                (warn if rule.get('level') == 'WARN' else bad).append('%s.%s "%s": %s' % (rid, fld, m.group(0), rule['why']))
        if ch == 2:
            for rule in rules['banned_ch2_rows']:
                for m in re.finditer(rule['re'], txt): bad.append('%s.%s "%s": %s' % (rid, fld, m.group(0), rule['why']))
        for rule in rules['stale_facts']:
            if rule.get('ids') and not re.search(rule['ids'], rid): continue
            for m in re.finditer(rule['re'], txt, re.I if not rule.get('ids') else 0): bad.append('%s.%s "%s": %s' % (rid, fld, m.group(0)[:60], rule['why']))
        for w in rules['plain_language_warn']:
            if re.search(r'\b' + re.escape(w) + r'\b', txt, re.I): warn.append('%s.%s uses "%s" (plain-language rule)' % (rid, fld, w))
    if mode != 'legacy':
        for rid, r in rows.items():
            if r.get('name') and nm.get(rid) and nm[rid] not in ('???', 'Nurse', 'Stranger', 'Regular') and strip_html(r['name']) != nm[rid]:
                warn.append('%s: CODEX2 name "%s" differs from the live name "%s"' % (rid, r['name'], nm[rid]))
    for e in ents:
        if e['kind'] == 'street' and e.get('alt'):
            warn.append('%s: the game spells it "%s" (roster) and "%s" (Four Corners table); pick one' % (e['id'], e['name'], '", "'.join(e['alt'])))
    st = {e['id']: e for e in ents if e['kind'] == 'street'}
    if 'st_sh' in st:
        roster = st['st_sh']['name']
        # The shopping street itself (roster st_sh and the market room) uses one name.
        # The arcade building and the Approach are other places and keep their own names.
        clash = ['%s "%s"' % (e.get('id'), e.get('name')) for e in ents if e.get('id') in ('c2_market', 'st_sh') and e.get('name') and e['name'] != roster]
        if clash:
            warn.append('Shōtengai naming: roster says "%s" but %s' % (roster, '; '.join(clash[:4])))
    R.add('K7', 1, 'FAIL' if bad else ('WARN' if warn else 'PASS'), 'Names match the game; naming rules (emblem, Minato, Arai Sota, title, macrons, plain language)', bad + warn)

    # K8 menu paths
    bad, warn = [], []
    top = (reg.get('menu') or {}).get('top') or []
    M = rules['menu']
    for chain, n in sorted(R.ctx.get('menu_paths', {}).items()):
        s = ' → '.join(chain) + ('  (×%d)' % n if n > 1 else '')
        if chain[0] == 'Menu':
            if chain[1] not in top:
                bad.append('%s: "%s" is not a menu tab (tabs: %s)' % (s, chain[1], ', '.join(top))); continue
            sub = chain[2] if len(chain) > 2 else None
            if chain[1] == 'Player' and sub and sub not in M['player_subs']: bad.append('%s: Player has no "%s"' % (s, sub))
            if chain[1] == 'Codex' and sub and sub not in M['codex_tabs']:
                (warn if (mode == 'legacy' and sub in M['old_codex_labels']) else bad).append('%s: Codex tabs are %s' % (s, ', '.join(M['codex_tabs'])))
        else:
            sub = chain[1]
            if sub not in M['codex_tabs']:
                (warn if (mode == 'legacy' and sub in M['old_codex_labels']) else bad).append('%s: Codex tabs are %s%s' % (s, ', '.join(M['codex_tabs']), ' (valid in the old Codex, stale after the revamp)' if sub in M['old_codex_labels'] else ''))
    R.add('K8', 1, 'FAIL' if bad else ('WARN' if warn else 'PASS'), 'Menu paths in game text match the real menu (Menu → Player → Bond)', bad + warn,
          'Live menu tabs: %s. %d distinct paths found.' % (', '.join(top), len(R.ctx.get('menu_paths', {}))))

    # K9 guide coverage (HOWTO, HELP, helpTip ids, techniques, gang moves)
    ta = reg.get('tipAlias') or {}
    extra = [{'kind': 'guide', 'id': 'tip_' + ta.get(h, h), 'name': h, 'src': ['helpTip()'], 'ch': chapter_of('guide', 'tip_' + ta.get(h, h), rules)} for h in R.ctx.get('helptips', [])]
    seenid = {e['id'] for e in live if e['kind'] == 'guide'}
    live.extend([x for x in extra if x['id'] not in seenid])
    R.info['missing']['guide'] = len(cover_check('K9', 'Guide: every How to Play page, HELP / helpTip tip, technique and gang move has a row', ('guide',)))

    # K10 chapter split
    bad, warn = [], []
    norule = [e['id'] for e in ents if e['ch'] is None]
    if norule: bad.append('no chapter rule (add it to rules.json): ' + ', '.join(sorted(norule)))
    if mode != 'legacy':
        ech = {e['id']: e['ch'] for e in ents}
        for rid, r in rows.items():
            if r.get('ch') not in (1, 2): bad.append('%s: ch=%r (Ch1/Ch2 only until Ch3 starts)' % (rid, r.get('ch')))
            elif rid in ech and ech[rid] in (1, 2, 3) and ech[rid] != r['ch']: bad.append('%s: row ch%s but the game id is ch%s' % (rid, r['ch'], ech[rid]))
            if r.get('tab') not in TABS: bad.append('%s: tab %r' % (rid, r.get('tab')))
    for e in ents:
        if e['ch'] == 3 and any(s.startswith('ROSTER') for s in e['src']):
            warn.append('%s (%s) is a Ch3 id placed on a Ch2 street by %s' % (e['id'], e.get('name', ''), ','.join(e['src'])))
    R.add('K10', 1, 'FAIL' if bad else ('WARN' if warn else 'PASS'), 'Chapter split: every row has ch; Ch3 stays out; ids follow the chapter rules', bad + warn)

    # K11 backfill (static half; the live half is in Tier 2)
    bad = []
    hooks = reg.get('hooks') or {}
    cxd = reg.get('cxd') or {}
    chk_rows = rows if mode != 'legacy' else prep_rows
    for k in sorted(cxd):
        if re.match(r'(c3|mb3_)', k): continue
        j = legacy.get(k, k); j = alias.get(j, j)
        if j not in chk_rows: bad.append('old SAVE.cx key %s has no row and no CODEX2_LEGACY mapping (an old save would lose it)' % k)
    for h in ('cxSeen', 'cxBackfill'):
        if not hooks.get(h): bad.append('%s() is not defined in the game' % h)
    R.add('K11', 1, status(bad), 'Backfill: every old SAVE.cx key maps to a row; cxSeen() + cxBackfill() exist', bad,
          '' if mode != 'legacy' else 'Legacy keys checked against the prep table (%s).' % meta.get('src'))

    # K13 hygiene + required fields, K14 locked rows do not leak (static)
    bad, warn, leak = [], [], []
    numre = re.compile(rules['numbers_in_blurb'])
    for rid, r in rows.items():
        if mode == 'legacy':
            if not r.get('blurb'): bad.append('%s: listed in the old Codex with no article text' % rid)
            elif numre.search(r['blurb']): warn.append('%s: numbers in the article ("%s"); live stats should render them' % (rid, numre.search(r['blurb']).group(0)))
            continue
        for f in ('group', 'role', 'blurb'):
            if not strip_html(r.get(f)): bad.append('%s: missing %s' % (rid, f))
        if (r.get('group') or '').lower() in ('uncategorised', 'uncategorized'): bad.append('%s: group Uncategorised' % rid)
        if not r.get('hint') and r.get('unlock') != 'chapter': bad.append('%s: missing unlock hint' % rid)
        b = r.get('blurb') or ''
        if len(b) > rules['blurb_max']: bad.append('%s: blurb %d chars (max %d)' % (rid, len(b), rules['blurb_max']))
        for f in ('name', 'role', 'blurb', 'hint', 'group'):
            v = r.get(f) or ''
            if re.search(r'<[a-zA-Z/][^>]*>', v): bad.append('%s.%s: HTML tag' % (rid, f))
            if re.search(r'\\u[0-9a-fA-F]{4}', v): bad.append('%s.%s: raw \\u escape' % (rid, f))
            if '  ' in v: bad.append('%s.%s: double space' % (rid, f))
            if re.search(r'\bundefined\b|\bNaN\b|\[object', v): bad.append('%s.%s: template leak' % (rid, f))
        if numre.search(b): bad.append('%s: number in blurb ("%s"): stats must come from live data' % (rid, numre.search(b).group(0)))
        nmv = strip_html(r.get('name') or nm.get(rid) or '')
        h = r.get('hint') or ''
        for tok in re.findall(r'[A-ZŌŪĀ][\w\u0100-\u017f’\-]{3,}', nmv):
            if tok in ('Kitsune', 'Ryo', 'Aoi', 'Genji', 'Gray', 'Coat', 'Club', 'Hotel', 'Street', 'Central', 'Tower', 'Neon', 'Game', 'Center', 'Shōtengai', 'Bath', 'Depot', 'Approach', 'Quay', 'South', 'East', 'West', 'North', 'Side', 'Blocks', 'Strip', 'Wall', 'Corner', 'Udon', 'Canal', 'Bridge', 'Library', 'Cafeteria', 'Storehouse', 'Sports', 'Wing', 'Music', 'Training', 'Room', 'Main', 'Building', 'Staff', 'Nurse', 'Hallway', 'Row', 'Lantern', 'Alley', 'Gouki', 'Nails', 'Masa', 'Gōda', 'Jin'):
                continue
            if r.get('tab') in ('people', 'enemies') and tok in h: leak.append('%s: hint "%s" names "%s"' % (rid, h, tok))
    R.add('K13', 1, 'FAIL' if bad else ('WARN' if warn else 'PASS'), 'Text hygiene: blurb/role/hint/group present; plain text; no stats in blurbs', bad + warn)
    R.add('K14', 1, status(leak), 'Locked rows do not leak: hints never name the person', leak)

    # K15 items
    R.info['missing']['items'] = len(cover_check('K15', 'Items: every snack, shop dish, drink, heal, material, outfit, gear and key item has a row', ('item',)))
    by = {}
    for e in live:
        by.setdefault((e['kind'], e['ch']), 0); by[(e['kind'], e['ch'])] += 1
    R.info['registry'] = {'%s_ch%s' % k: v for k, v in sorted(by.items())}
    R.info['rows'] = {}
    if mode != 'legacy':
        for r in rows.values():
            k = '%s_ch%s' % (r.get('tab'), r.get('ch')); R.info['rows'][k] = R.info['rows'].get(k, 0) + 1
    R.info['summary'] = 'missing rows: ' + ', '.join('%s %d' % kv for kv in R.info['missing'].items())
    R.ctx['rows'] = rows; R.ctx['live'] = live

def row_texts(rows):
    out = []
    for rid, r in rows.items():
        for f in ('name', 'role', 'blurb', 'hint', 'group'):
            if r.get(f): out.append((rid, f, strip_html(r[f]), r.get('ch', 1)))
    return out

def check_image(url, wt):
    if not url: return 'no portrait resolves (ptPaintUrl / PT / IMG)'
    try:
        if url.startswith('data:'):
            raw = base64.b64decode(url.split(',', 1)[1])
        else:
            p = Path(wt) / url.split('?')[0].lstrip('/')
            if not p.exists(): return 'file missing: %s' % url
            raw = p.read_bytes()
        from PIL import Image
        im = Image.open(io.BytesIO(raw)).convert('RGBA')
        im.thumbnail((96, 96))
        a = im.getchannel('A').getdata()
        solid = sum(1 for x in a if x > 24)
        if solid < len(a) * 0.04: return 'blank (%.1f%% opaque): %s' % (100.0 * solid / max(1, len(a)), url[:80])
    except Exception as e:
        return 'unreadable image %s (%s)' % (url[:80], e)
    return ''

# ------------------------------------------------------------------ Tier 2: live 390x844
SAVES = {
    'ch2_full': "(function(){SAVE.ch1=1;SAVE.gouki=1;SAVE.mb=SAVE.mb||{};['mb2_arcade','mb2_game','mb2_sento','mb2_depot','c2_boss','c2_tetsu'].forEach(function(k){SAVE.mb[k]=1});SAVE.c2les={sneak:1,assist:1,cover:1};SAVE.craft=Object.assign(SAVE.craft||{},{dress:1,potion:1});if(typeof CX2==='object'&&CX2.unlockAll)CX2.unlockAll();return 1})()",
    'ch2_fresh': "(function(){return 1})()",
    'ch1_mid': None,
    'old_save': "(function(){SAVE.cx=SAVE.cx||{};['gouki','mb_lib','mb_art','mb_cafe','mb_field','library','artwing','cafeteria','storehouse','infirmary','c2_gym','c2_clinic','c2_alley','c2_market','mb2_arcade','c2_punk','tags','bond','genji','c2sneak'].forEach(function(k){SAVE.cx[k]=2});SAVE.mb=SAVE.mb||{};SAVE.mb.mb2_arcade=1;SAVE.c2les={sneak:1};if(typeof cxBackfill==='function')cxBackfill();return 1})()",
}

PROBE = r"""(function(){
 var root=document.querySelector('#wpause .cx2'); if(!root) return {err:'no .cx2 root'};
 var vw=document.documentElement.clientWidth, o={};
 o.tab=(root.querySelector('[data-cx2-tab].on')||{}).dataset; o.tab=o.tab?o.tab.cx2Tab:'';
 o.ch=(root.querySelector('[data-cx2-ch].on')||{}).dataset; o.ch=o.ch?o.ch.cx2Ch:'';
 var rows=[].slice.call(root.querySelectorAll('[data-cx2-id],[data-cx2-tut]'));
 o.rows=rows.length; o.locked=rows.filter(function(r){return r.classList.contains('locked')}).length;
 o.count=((root.querySelector('.cx2-count')||{}).textContent||'').trim();
 o.secs=[].slice.call(root.querySelectorAll('.cx2-grp')).map(function(g){var n=g.nextElementSibling,rows=0,locked=0;while(n&&!n.classList.contains('cx2-grp')){if(n.matches('[data-cx2-id]')){rows++;if(n.classList.contains('locked'))locked++;}n=n.nextElementSibling;}return [(g.childNodes[0]&&g.childNodes[0].textContent||g.textContent||'').trim(),((g.querySelector('i')||{}).textContent||'').trim(),rows,locked];});
 o.badges=[].slice.call(root.querySelectorAll('[data-cx2-tab]')).map(function(t){return t.dataset.cx2Tab+':'+((t.querySelector('.n')||{}).textContent||'')});
 var over=[], small=[], tiny=[];
 [].slice.call(root.querySelectorAll('*')).forEach(function(el){var r=el.getBoundingClientRect(); if(!r.width||!r.height) return; var cs=getComputedStyle(el); if(cs.visibility==='hidden'||cs.display==='none') return;
   if(r.right>vw+1||r.left<-1) over.push((el.className||el.tagName)+'@'+Math.round(r.left)+'..'+Math.round(r.right));
   if(el.matches('[data-cx2-id],[data-cx2-tab],[data-cx2-ch],[data-cx2-pill],[data-cx2-map],.cx2-back')&&(r.height<44||r.width<44)) small.push((el.dataset.cx2Id||el.dataset.cx2Tab||el.dataset.cx2Ch||el.dataset.cx2Pill||el.className)+' '+Math.round(r.width)+'x'+Math.round(r.height));
   if(el.childNodes.length&&[].some.call(el.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()})&&parseFloat(cs.fontSize)<11) tiny.push((el.className||el.tagName)+' '+cs.fontSize);
 });
 o.hscroll=Math.max(root.scrollWidth-root.clientWidth, document.documentElement.scrollWidth-vw);
 o.over=over.slice(0,8); o.small=small.slice(0,8); o.tiny=tiny.slice(0,8);
 var txt=root.innerText; var m=txt.match(/undefined|NaN|\[object|\\u[0-9a-f]{4}/); o.leak=m?m[0]:'';
 var imgs=[].slice.call(root.querySelectorAll('img')); o.imgs=imgs.length; o.badimg=imgs.filter(function(i){return !(i.complete&&i.naturalWidth>0)}).map(function(i){return (i.getAttribute('src')||'').slice(0,60)}).slice(0,6);
 o.lockleak=rows.filter(function(r){return r.classList.contains('locked')&&!/\?\?\?/.test(r.textContent)}).map(function(r){return r.dataset.cx2Id}).slice(0,6);
 o.ellipsis=rows.filter(function(r){var b=r.querySelector('b');return b&&b.scrollWidth>b.clientWidth+1&&!r.classList.contains('locked')}).map(function(r){return r.dataset.cx2Id}).slice(0,6);
 return o})()"""

async def _state(p, bh, index, codex2, ui, name, quick, out):
    pt = port(); bh.serve(pt, str(WT)); body = bh.inject(index)
    br, pg, errs = await _page(p, bh, pt, body)
    res = {'state': name, 'views': [], 'errs': errs, 'detail': [], 'backfill': None}
    try:
        if name != 'ch1_mid': await bh.ch2(pg)
        await inject(pg, codex2, ui, bh)
        if SAVES.get(name): await bh.ev(pg, SAVES[name])
        if not await pg.evaluate("typeof CX2==='object'&&!!CX2&&typeof CX2.open==='function'"):
            res['nocx2'] = True
            await bh.ev(pg, "(function(){try{W.cxDrill=0;pause('codex')}catch(e){}return 1})()")
            await pg.wait_for_timeout(600)
            await pg.screenshot(path=str(Path(out) / ('legacy_%s.png' % name)))
            res['legacy'] = await bh.ev(pg, "(function(){var p=document.getElementById('wpause');if(!p)return {};var vw=document.documentElement.clientWidth;var over=[].slice.call(p.querySelectorAll('*')).filter(function(e){var r=e.getBoundingClientRect();return r.width&&r.right>vw+1}).length;var t=p.innerText;return {over:over,leak:(t.match(/undefined|NaN|\\[object/)||[''])[0],imgs:[].slice.call(p.querySelectorAll('img')).filter(function(i){return !(i.complete&&i.naturalWidth>0)}).length}})()")
            return res
        chs_all = ['2'] if quick else (['1'] if name == 'ch1_mid' else ['2', '1', 'all'])
        for tab in TABS:
            chs = chs_all if tab in CH_TABS else ['all']
            for ch in chs:
                await bh.ev(pg, "CX2.open(%s,%s)" % (json.dumps(tab), json.dumps(ch)))
                await pg.wait_for_timeout(350)
                v = await bh.ev(pg, PROBE); v['want'] = tab + '/' + ch
                pills = await bh.ev(pg, "[].slice.call(document.querySelectorAll('#wpause .cx2 [data-cx2-pill]')).map(function(b){return b.dataset.cx2Pill})")
                v['pills'] = []
                for pl in (pills if isinstance(pills, list) else [])[:6]:
                    await bh.ev(pg, "(function(){var b=document.querySelector('#wpause .cx2 [data-cx2-pill=\"'+%s+'\"]');if(b)b.click();return 1})()" % json.dumps(pl))
                    await pg.wait_for_timeout(150)
                    pv = await bh.ev(pg, PROBE); v['pills'].append([pl, pv.get('rows'), pv.get('hscroll'), pv.get('leak')])
                res['views'].append(v)
                await pg.screenshot(path=str(Path(out) / ('%s_%s_%s.png' % (name, tab, ch))))
            # detail view of the first unlocked row
            d = await bh.ev(pg, """(function(){CX2.open(%s,'all');var r=document.querySelector('#wpause .cx2 [data-cx2-id]:not(.locked)');if(!r)return {none:1};var id=r.dataset.cx2Id;r.click();return {id:id}})()""" % json.dumps(tab))
            await pg.wait_for_timeout(400)
            if isinstance(d, dict) and d.get('id'):
                det = await bh.ev(pg, """(function(){var d=document.querySelector('#wpause .cx2 .cx2-detail');if(!d)return {err:'no .cx2-detail'};var h=d.querySelector('h2');var im=d.querySelector('img.cx2-hero');var mp=d.querySelector('[data-cx2-map]');
                  var vw=document.documentElement.clientWidth;var over=[].slice.call(d.querySelectorAll('*')).filter(function(e){var r=e.getBoundingClientRect();return r.width&&r.right>vw+1}).length;
                  return {h:h?h.textContent.trim():'',img:im?(im.complete&&im.naturalWidth>0):null,map:!!mp,over:over,leak:(d.innerText.match(/undefined|NaN|\\[object/)||[''])[0]}})()""")
                det['id'] = d['id']; det['tab'] = tab
                await pg.screenshot(path=str(Path(out) / ('%s_%s_detail.png' % (name, tab))))
                if det.get('map'):
                    det['mapOk'] = await bh.ev(pg, """(function(){var b=document.querySelector('#wpause .cx2 [data-cx2-map]');var r=b.getBoundingClientRect();b.click();return 1})()""")
                    await pg.wait_for_timeout(500)
                    det['mapOk'] = await bh.ev(pg, "(function(){try{return !!(CX2.lastMap&&CX2.lastMap.ok)}catch(e){return false}})()")
                res['detail'].append(det)
        # locked row hint
        res['lockhint'] = await bh.ev(pg, """(function(){CX2.open('people','all');var r=document.querySelector('#wpause .cx2 [data-cx2-id].locked');if(!r)return {none:1};return {id:r.dataset.cx2Id,txt:r.textContent.trim().slice(0,120),hint:!!r.querySelector('.hint')}})()""")
        res['counts'] = await bh.ev(pg, "(function(){var o={};['people','enemies','places','items','skills','tutorials'].forEach(function(t){['1','2','all'].forEach(function(c){var R=CX2.rows(t,c);o[t+'/'+c]=[R.filter(function(r){return r.ok}).length,R.length]})});return o})()")
        if name == 'old_save':
            res['backfill'] = await bh.ev(pg, "(function(){var want=['gouki','mb_lib','library','infirmary','c2_gym','st_la','st_sh','mb2_arcade','c2_punk','tip_tags','bond','kurogane','tech_sneak'];return want.filter(function(k){return !(SAVE.cx2&&SAVE.cx2[k])})})()")
    finally:
        await br.close()
    return res

async def tier2(R, index, codex2, ui, out, quick, jobs, reg):
    from playwright.async_api import async_playwright
    bh = _bh()
    states = ['ch2_full'] if quick else ['ch2_full', 'ch2_fresh', 'ch1_mid', 'old_save']
    sem = asyncio.Semaphore(jobs)
    async with async_playwright() as p:
        async def run(n):
            async with sem:
                try: return await _state(p, bh, index, codex2, ui, n, quick, out)
                except Exception as e: return {'state': n, 'crash': str(e)[:300]}
        res = await asyncio.gather(*[run(n) for n in states])
    (Path(out) / 'tier2.json').write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding='utf-8')
    crash = ['%s: %s' % (r['state'], r['crash']) for r in res if r.get('crash')]
    if any(r.get('nocx2') for r in res):
        lg = ['%s: old Codex %s' % (r['state'], json.dumps(r.get('legacy'))) for r in res if r.get('nocx2')]
        R.add('K12', 2, 'FAIL', 'Counters: header n / m = rows; tab badges add up', ['CX2 (the 5-tab Codex) is not in the game; nothing to count'] + crash)
        R.add('K16', 2, 'FAIL', 'Layout 390×844: 5 tabs × Ch 2 / Ch 1 / All, pills, no overflow, tap ≥44 px, text ≥11 px, portraits load', ['CX2 is not in the game; old Codex smoke test only (screens in out/legacy_*.png)'] + lg + crash)
        R.add('K17', 2, 'FAIL', 'Detail view: heading, hero portrait, Show on map; locked row shows ???+hint; old-save backfill', ['CX2 is not in the game'])
        return {'legacy': True}
    lay, cnt, det = list(crash), [], []
    for r in res:
        if r.get('crash'): continue
        if r['errs']: lay.append('%s: page errors: %s' % (r['state'], '; '.join(r['errs'][:3])))
        for v in r['views']:
            tag = '%s %s' % (r['state'], v.get('want'))
            if v.get('err'): lay.append('%s: %s' % (tag, v['err'])); continue
            want_tab, want_ch = (v.get('want') or '/').split('/', 1)
            if v.get('tab') != want_tab or (want_tab in CH_TABS and v.get('ch') != want_ch): lay.append('%s: opened %s/%s' % (tag, v.get('tab'), v.get('ch')))
            if v.get('hscroll', 0) > 0: lay.append('%s: horizontal overflow %spx' % (tag, v['hscroll']))
            if v.get('over'): lay.append('%s: past the edge: %s' % (tag, ', '.join(v['over'][:3])))
            if v.get('small'): lay.append('%s: tap target < 44px: %s' % (tag, ', '.join(v['small'][:3])))
            if v.get('tiny'): lay.append('%s: text < 11px: %s' % (tag, ', '.join(v['tiny'][:3])))
            if v.get('leak'): lay.append('%s: "%s" on screen' % (tag, v['leak']))
            if v.get('badimg'): lay.append('%s: images not loaded: %s' % (tag, ', '.join(v['badimg'][:3])))
            if v.get('ellipsis'): lay.append('%s: names cut off: %s' % (tag, ', '.join(v['ellipsis'])))
            if v.get('lockleak'): det.append('%s: locked rows without ???: %s' % (tag, ', '.join(v['lockleak'])))
            for pl in v.get('pills', []):
                if pl[2] and pl[2] > 0: lay.append('%s pill %s: overflow' % (tag, pl[0]))
                if pl[3]: lay.append('%s pill %s: "%s"' % (tag, pl[0], pl[3]))
                if pl[1] is not None and pl[1] > v.get('rows', 0): lay.append('%s pill %s: shows more rows than All' % (tag, pl[0]))
            badges = [b for b in (v.get('badges') or []) if b and not str(b).endswith(':')]
            if badges:
                cnt.append('%s: red tab badge present (%s)' % (tag, ', '.join(badges)))
            # Counts the UI still shows: the old header pill (.cx2-count) and the section counts (group headers "n / m")
            hdr = (v.get('count') or '').strip()
            if hdr:
                m = re.match(r'(\d+)\s*/\s*(\d+)', hdr)
                if not m: cnt.append('%s: header count unreadable ("%s")' % (tag, hdr))
                else:
                    n, tot = int(m.group(1)), int(m.group(2))
                    if tot != v.get('rows'): cnt.append('%s: header total %d but %d rows listed' % (tag, tot, v.get('rows')))
                    if n != v.get('rows') - v.get('locked'): cnt.append('%s: header %d unlocked but %d unlocked rows listed' % (tag, n, v.get('rows') - v.get('locked')))
            secs = v.get('secs') or []
            if want_tab in ('people', 'enemies', 'places', 'items') and v.get('rows') and not secs:
                cnt.append('%s: no section counts shown for %d rows' % (tag, v.get('rows')))
            sum_rows = 0
            for sec in secs:
                label, txt, srows, slocked = (list(sec) + ['', '', 0, 0])[:4]
                sum_rows += srows
                m = re.match(r'(\d+)\s*/\s*(\d+)', txt or '')
                if not m: cnt.append('%s: section "%s" count missing ("%s")' % (tag, label, txt)); continue
                n, tot = int(m.group(1)), int(m.group(2))
                if n > tot: cnt.append('%s: section "%s" %d / %d' % (tag, label, n, tot))
                if tot != srows: cnt.append('%s: section "%s" shows total %d but %d rows listed' % (tag, label, tot, srows))
                if n != srows - slocked: cnt.append('%s: section "%s" shows %d unlocked but %d unlocked rows listed' % (tag, label, n, srows - slocked))
            if secs and sum_rows != v.get('rows'): cnt.append('%s: sections hold %d rows but %d rows listed' % (tag, sum_rows, v.get('rows')))
        for d in r.get('detail', []):
            tag = '%s %s detail %s' % (r['state'], d.get('tab'), d.get('id'))
            if d.get('err'): det.append('%s: %s' % (tag, d['err'])); continue
            if not d.get('h'): det.append('%s: no heading' % tag)
            if d.get('tab') in ('people', 'enemies') and not d.get('img'): det.append('%s: hero portrait missing or not loaded' % tag)
            if d.get('tab') == 'places' and not d.get('map'): det.append('%s: no Show on map button' % tag)
            if d.get('map') and not d.get('mapOk'): det.append('%s: Show on map did not land on a walkable target' % tag)
            if d.get('over'): det.append('%s: %d elements past the edge' % (tag, d['over']))
            if d.get('leak'): det.append('%s: "%s" on screen' % (tag, d['leak']))
        lh = r.get('lockhint') or {}
        if not isinstance(lh, dict): det.append('%s: locked-row probe failed: %s' % (r['state'], str(lh)[:160])); lh = {}
        if lh.get('id') and not lh.get('hint'): det.append('%s: locked row %s has no hint' % (r['state'], lh['id']))
        if r.get('backfill'): det.append('old_save: backfill left these locked: %s' % ', '.join(r['backfill']))
    R.add('K12', 2, status(cnt), 'Counters: section n / m = rows listed (unlocked / total); no red tab badges', cnt)
    R.add('K16', 2, status(lay), 'Layout 390×844: 5 tabs × Ch 2 / Ch 1 / All, pills, no overflow, tap ≥44 px, text ≥11 px, portraits load', lay)
    R.add('K17', 2, status(det), 'Detail view: heading, hero portrait, Show on map; locked row shows ???+hint; old-save backfill', det)
    full = [r for r in res if r.get('state') == 'ch2_full' and r.get('counts')]
    return {'counts': full[0]['counts'] if full else {}}

# ------------------------------------------------------------------ Tier 3: golden snapshot
def snapshot(R, reg, meta, t2):
    regs = {}
    for e in R.ctx.get('live', []):
        regs.setdefault(e['kind'], []).append(e['id'])
    regs = {k: sorted(set(v)) for k, v in regs.items()}
    rows = {}
    if meta['mode'] != 'legacy':
        for rid, r in R.ctx['rows'].items():
            rows.setdefault('%s/ch%s' % (r.get('tab'), r.get('ch')), []).append(rid)
        rows = {k: sorted(v) for k, v in rows.items()}
    return {'registry': regs, 'rows': rows, 't2': (t2 or {}).get('counts') or {}}

def tier3(R, reg, meta, t2, path, accept):
    snap = snapshot(R, reg, meta, t2)
    mode = meta['mode']
    gold = json.loads(Path(path).read_text(encoding='utf-8')) if Path(path).exists() else {}
    if accept:
        gold[mode] = snap
        Path(path).write_text(json.dumps(gold, ensure_ascii=False, indent=1), encoding='utf-8')
        R.add('G1', 3, 'PASS', 'Golden snapshot recorded (--accept)', [], 'Wrote %s [%s]: %d registry ids, %d rows.' % (path.name, mode, sum(len(v) for v in snap['registry'].values()), sum(len(v) for v in snap['rows'].values())))
        return
    g = gold.get(mode)
    if not g:
        R.add('G1', 3, 'WARN', 'Golden snapshot: registry and rows vs the last accepted build', ['no golden for mode %s yet: run with --accept once the build is approved' % mode])
        return
    bad, new = [], []
    for k in set(g['registry']) | set(snap['registry']):
        a, b = set(g['registry'].get(k, [])), set(snap['registry'].get(k, []))
        for x in sorted(a - b): bad.append('registry %s %s disappeared from the game' % (k, x))
        for x in sorted(b - a): new.append('NEW this release: %s %s (must have a row; see K1/K3/K5/K9/K15)' % (k, x))
    for k in set(g['rows']) | set(snap['rows']):
        a, b = set(g['rows'].get(k, [])), set(snap['rows'].get(k, []))
        for x in sorted(a - b): bad.append('row %s %s removed' % (k, x))
    for k, v in (g.get('t2') or {}).items():
        w = (snap.get('t2') or {}).get(k)
        if w and v and w[1] < v[1]: bad.append('Tier 2 %s total dropped %d → %d' % (k, v[1], w[1]))
    R.add('G1', 3, status(bad), 'Golden snapshot: nothing removed since the last accepted build', bad)
    R.add('G2', 3, 'WARN' if new else 'PASS', 'Golden snapshot: new ids since the last accepted build ("new this release")', new)
