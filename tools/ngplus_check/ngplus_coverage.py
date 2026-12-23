#!/usr/bin/env python3
"""New Game+ coverage check (GG-297).

Every saved progress key must have a recorded New Game+ decision in
tools/ngplus_check/ngplus_decisions.json: which menu row controls it, always kept,
always resets (or the NG+ counter). The check:

  1. finds every saved key in index.html:
       - top-level keys of fresh()
       - runtime SAVE.<key> assignments (keys added after fresh(), saved by save())
       - separate localStorage keys / key prefixes
  2. runs the real ngBuild() from index.html in headless Chromium (a probe hook is
     injected into the served page only, never written to disk) on a marked save,
     for Classic NG+, Fresh Start and every row choice from both presets, and works
     out what really happens to each key;
  3. compares that with the registry.

FAIL: a saved key with no registry decision (new key), a registry key that no longer
      exists (stale), or a registry decision that contradicts what ngBuild does.
WARN: an existing key whose decision is marked needs_ernest (never decided by Ernest).

Usage: python tools/ngplus_check/ngplus_coverage.py [--root DIR] [--observed]
"""
from __future__ import print_function

import argparse
import functools
import http.server
import json
import os
import re
import socketserver
import subprocess
import sys
import threading

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import nested_probe

HERE = os.path.dirname(os.path.abspath(__file__))
REGISTRY = os.path.join(HERE, 'ngplus_decisions.json')


# ---------------------------------------------------------------- static scan

def strip_js_comments(src):
    out = []
    i, n = 0, len(src)
    while i < n:
        c = src[i]
        if c in ('"', "'", '`'):
            j = i + 1
            while j < n and src[j] != c:
                if src[j] == '\\':
                    j += 1
                if src[j] == '\n' and c != '`':
                    break
                j += 1
            out.append(src[i:j + 1])
            i = j + 1
        elif src.startswith('/*', i):
            j = src.find('*/', i + 2)
            j = n if j < 0 else j + 2
            out.append(''.join(ch if ch == '\n' else ' ' for ch in src[i:j]))
            i = j
        elif src.startswith('//', i):
            j = src.find('\n', i)
            j = n if j < 0 else j
            out.append(' ' * (j - i))
            i = j
        else:
            out.append(c)
            i += 1
    return ''.join(out)


def fresh_keys(code):
    m = re.search(r'function\s+fresh\s*\(\s*\)\s*\{\s*return\s*\{', code)
    if not m:
        raise RuntimeError('fresh() not found in index.html')
    i = m.end()
    depth = 1
    keys = []
    expect_key = True
    n = len(code)
    while i < n and depth > 0:
        c = code[i]
        if c in '"\'`':
            j = i + 1
            while j < n and code[j] != c:
                if code[j] == '\\':
                    j += 1
                j += 1
            if depth == 1 and expect_key:
                keys.append(code[i + 1:j])
                expect_key = False
            i = j + 1
            continue
        if c in '{[(':
            depth += 1
        elif c in '}])':
            depth -= 1
            if depth == 0:
                break
        elif depth == 1:
            if c == ',':
                expect_key = True
            elif expect_key and (c.isalpha() or c in '_$'):
                j = i
                while j < n and (code[j].isalnum() or code[j] in '_$'):
                    j += 1
                k = i
                while k < j + 2 and k < n and code[k].isspace():
                    k += 1
                keys.append(code[i:j])
                expect_key = False
                i = j
                continue
        i += 1
    return keys


def runtime_save_keys(code):
    keys = {}
    pats = [
        r'\bSAVE\.([A-Za-z_$][\w$]*)\s*=(?![=>])',
        r'\bSAVE\[\s*[\'"]([\w$]+)[\'"]\s*\]\s*=(?![=>])',
        r'\bSAVE\.([A-Za-z_$][\w$]*)\s*(?:\+=|-=|\|=|\+\+|--)(?!=)',
    ]
    for p in pats:
        for m in re.finditer(p, code):
            keys.setdefault(m.group(1), code.count('\n', 0, m.start()) + 1)
    # keys only read (e.g. legacy migration flags) still count if written through Object.assign on SAVE
    return keys


def dynamic_save_writes(code):
    out = []
    for m in re.finditer(r'\bSAVE\[\s*([^\]\'"][^\]]*)\]\s*=(?![=>])', code):
        out.append((code.count('\n', 0, m.start()) + 1, m.group(1).strip()))
    return out


def _consts(code):
    out = {}
    for m in re.finditer(r"\bSVK\s*=\s*\{([^}]*)\}", code):
        for lm in re.finditer(r"(\w+)\s*:\s*['\"]([^'\"]+)['\"]", m.group(1)):
            v = lm.group(2)
            out['SVK.' + lm.group(1)] = v if v.startswith('fff_') else 'fff_world' + v
    for m in re.finditer(r"\bNGP_BAK\s*=\s*['\"]([^'\"]+)['\"]", code):
        out['NGP_BAK'] = m.group(1)
    return out


# Helpers whose key argument is the save itself or a slot / autosave copy of it.
SAVE_COPY_HELPERS = {'svPut', 'svPutPlain', 'slotBlob', 'slotRead', 'slotKey', 'slotWrite', 'slotLoad', 'slotDel', 'autoBlob'}


def _matching(code, i, open_c='(', close_c=')'):
    depth = 0
    j = i
    while j < len(code):
        ch = code[j]
        if ch in ('"', "'", '`'):
            q = ch
            j += 1
            while j < len(code) and code[j] != q:
                if code[j] == '\\':
                    j += 1
                j += 1
        elif ch == open_c:
            depth += 1
        elif ch == close_c:
            depth -= 1
            if depth == 0:
                return j
        j += 1
    return len(code)


def _split_args(s):
    args, depth, cur, q = [], 0, '', None
    for ch in s:
        if q:
            cur += ch
            if ch == q:
                q = None
            continue
        if ch in ('"', "'", '`'):
            q = ch
        elif ch in '([{':
            depth += 1
        elif ch in ')]}':
            depth -= 1
        if ch == ',' and depth == 0:
            args.append(cur.strip())
            cur = ''
        else:
            cur += ch
    if cur.strip():
        args.append(cur.strip())
    return args


def local_storage_keys(code):
    """Returns (literal keys, key prefixes, unresolved dynamic expressions).

    Resolves string literals, 'prefix' + x, constants (NGP_BAK, SVK.x, and plain
    identifiers by the nearest preceding `name = '...'` in the same function),
    NGP_BAK + '_t' suffixes, arrays of literal keys (keys[i]), and helpers that
    receive the key as an argument (vpMem) by following their call sites.
    """
    lits, prefixes, dynamic = set(), set(), []
    consts = _consts(code)
    save_copies = set()

    def resolve(expr, pos):
        expr = expr.strip()
        lm = re.fullmatch(r"['\"]([^'\"]+)['\"]", expr)
        if lm:
            return ('lit', lm.group(1))
        pm = re.match(r"['\"]([^'\"]+)['\"]\s*\+", expr)
        if pm:
            return ('pre', pm.group(1))
        sm = re.fullmatch(r"([A-Za-z_$][\w$.]*)\s*\+\s*['\"]([^'\"]+)['\"]", expr)
        if sm and sm.group(1) in consts:
            return ('lit', consts[sm.group(1)] + sm.group(2))
        if expr in consts:
            return ('lit', consts[expr])
        if expr == 'key' and re.search(r'function svPickAuto\(', code[max(0, pos - 400):pos]):
            return ('list', [consts.get('SVK.a2', 'fff_auto2'), consts.get('SVK.a3', 'fff_auto3')])
        am = re.fullmatch(r'([A-Za-z_$]\w*|SVK\.\w+)\s*\[.+\]', expr)
        if am:
            decls = list(re.finditer(r'\b' + re.escape(am.group(1)) + r'\s*=\s*\[([^\]]*)\]', code[:pos]))
            if decls:
                items = _split_args(decls[-1].group(1))
                vals = []
                for x in items:
                    lm2 = re.fullmatch(r"['\"]([^'\"]+)['\"]", x)
                    if 'SVK.tmp' in x:
                        vals.append('_tmp_skip')
                    else:
                        vals.append(lm2.group(1) if lm2 else consts.get(x.strip()))
                if vals and all(vals):
                    return ('list', [v for v in vals if v != '_tmp_skip'])
        if re.fullmatch(r'[A-Za-z_$]\w*', expr):
            # nearest preceding declaration; accept only if it sits in the same function
            # (no 'function' keyword between declaration and use)
            decls = list(re.finditer(r"\b" + re.escape(expr) + r"\s*=\s*['\"]([^'\"]+)['\"]", code[:pos]))
            if decls:
                # walk back: same function if brace depth never returns above the declaration's depth
                seg = code[decls[-1].start():pos]
                if seg.count('}') <= seg.count('{') + 1 and seg.count('}') <= seg.count('{') + 1:
                    return ('lit', decls[-1].group(1))
        if 'fff_slot' in expr or 'slotKey(' in expr:
            return ('pre', 'fff_slot')
        if 'fff_auto' in expr and 'SVK' not in expr:
            return ('pre', 'fff_auto')
        if 'SVK.a2' in expr and 'SVK.a3' in expr:
            return ('list', [consts.get('SVK.a2', 'fff_auto2'), consts.get('SVK.a3', 'fff_auto3')])
        return None

    def add(r, ln, expr):
        if r is None:
            dynamic.append((ln, expr))
        elif r[0] == 'lit':
            lits.add(r[1])
        elif r[0] == 'list':
            lits.update(r[1])
        else:
            prefixes.add(r[1])

    # helpers taking the storage key as a parameter
    helpers = {}
    for h in re.finditer(r'function\s+(\w+)\s*\(([^)]*)\)\s*\{', code):
        params = [p.strip() for p in h.group(2).split(',')]
        end = _matching(code, h.end() - 1, '{', '}')
        body = code[h.end():end]
        for p in params:
            if p and re.search(r'localStorage\s*\.\s*(setItem|getItem|removeItem)\s*\(\s*' + re.escape(p) + r'\s*[,)]', body):
                helpers[h.group(1)] = (params.index(p), h.start(), end)

    for m in re.finditer(r'(?:localStorage\s*\.\s*(?:setItem|getItem|removeItem)\s*\(|localStorage\s*\[)\s*', code):
        close = _matching(code, m.end() - 1) if m.group(0).rstrip().endswith('(') else code.find(']', m.end())
        expr = _split_args(code[m.end():close])[0] if close > m.end() else ''
        ln = code.count('\n', 0, m.start()) + 1
        if any(a <= m.start() <= b for _, a, b in helpers.values()):
            continue  # parameter; resolved at call sites
        if expr == 'tmp' or expr.endswith('SVK.tmp'):
            continue  # temporary verify copy written and removed within one save
        if expr == 'key' and 'function svPut(' in code[max(0, m.start() - 3000):m.start()]:
            save_copies.add(expr)
            continue  # svPut: fff_world or a slot key
        add(resolve(expr, m.start()), ln, expr)

    for name, (idx, a, b) in helpers.items():
        if name in SAVE_COPY_HELPERS:
            continue
        for m in re.finditer(r'\b' + re.escape(name) + r'\s*\(', code):
            if a <= m.start() <= b or code[max(0, m.start() - 9):m.start()].strip().endswith('function'):
                continue
            close = _matching(code, m.end() - 1)
            args = _split_args(code[m.end():close])
            if idx < len(args):
                add(resolve(args[idx], m.start()), code.count('\n', 0, m.start()) + 1, name + '(' + args[idx])
    if re.search(r"'fff_auto'\s*\+", code):
        prefixes.add('fff_auto')
    if 'fff_world_tmp' in lits:
        lits.discard('fff_world_tmp')
    return lits, prefixes, dynamic


# ---------------------------------------------------------------- live ngBuild

INJECT = """try { root.__NGCOV = { fresh: function () { return fresh(); }, ngBuild: function (o, c) { return ngBuild(o, c); }, opts: function () { return NG_OPTS.map(function (d) { return { k: d.k, ch: d.ch.map(function (c) { return c[0]; }) }; }); }, base: function () { return v640NgBase(); }, freshO: function () { return v640NgFresh(); } }; } catch (e) { root.__NGCOV_ERR = String(e); }"""

PROBE_JS = r"""
([extra, markers]) => {
  const N = window.__NGCOV;
  if (!N) return { error: 'probe hook missing: ' + (window.__NGCOV_ERR || '') };
  const F = N.fresh();
  const clone = o => JSON.parse(JSON.stringify(o));
  const old = clone(F);
  const ARRAYS = { cards: 1, deck: 1 };
  Object.keys(F).forEach(k => {
    if (markers[k] !== undefined) { old[k] = clone(markers[k]); return; }
    const v = F[k];
    if (v === null || v === undefined) old[k] = ARRAYS[k] ? ['mk_' + k] : { mk: k };
    else if (Array.isArray(v)) old[k] = ['mk_' + k];
    else if (typeof v === 'object') old[k] = Object.assign({}, clone(v), { mk: k });
    else if (typeof v === 'number') old[k] = v + 7 + (k.length % 3);
    else if (typeof v === 'boolean') old[k] = !v;
    else if (typeof v === 'string') old[k] = 'mk_' + k;
  });
  extra.forEach(k => { if (!(k in old)) old[k] = { mk: k }; });
  const opts = N.opts();
  const base = N.base(), freshO = N.freshO();
  const runs = {};
  const safe = (o, c) => { try { return N.ngBuild(clone(o), c); } catch (e) { return { __error: String(e) }; } };
  runs.classic = safe(old, base);
  runs.fresh = safe(old, freshO);
  opts.forEach(d => d.ch.forEach(v => {
    const o1 = Object.assign({}, base); o1[d.k] = v;
    runs['C ' + d.k + '=' + v] = safe(old, o1);
    const o2 = Object.assign({}, freshO); o2[d.k] = v;
    runs['F ' + d.k + '=' + v] = safe(old, o2);
  }));
  // legacy direct callers still honoured by ngBuild (enh/ess/acc/yen/level/tech/gang/rep)
  ['enh', 'ess', 'acc', 'yen', 'level', 'tech', 'gang', 'rep'].forEach(lk => {
    ['keep', 'reset', 'fresh', 'hide'].forEach(v => {
      const o1 = Object.assign({}, base); o1[lk] = v;
      runs['L ' + lk + '=' + v] = safe(old, o1);
    });
  });
  return { F: F, old: old, runs: runs, opts: opts, base: base, freshO: freshO };
}
"""

# Realistic marked values for keys whose code validates contents.
MARKERS = {
    'bond': {'path': 'fierce', 'px': 420, 'picks': {'q1': 'a'}, 'lock': 1},
    'cards': [{'k': 'c90', 'id': 'r_fault', 'lp': {}}, {'k': 'c91', 'id': 'r_jab', 'lp': {}}],
    'deck': ['c90', 'c91'],
    'own': {'r_fault': 1, 'r_jab': 1},
    'nk': 91,
    'chars': {'aoi': {'deck': ['c92'], 'own': {'a_still': 1}, 'cards': [{'k': 'c92', 'id': 'a_still', 'lp': {}}], 'nk': 92, 'lv': {}, 'lp': {}, 'sigLv': 1, 'ds': 0}},
    'lv': {'jab': 2}, 'lp': {'jab': 1}, 'sigLv': 2,
    'books': {'common': 2, 'uncommon': 1},
    'ess': 120, 'seal': 3,
    'c2les': {'assist': 1, 'cover': 1}, 'c2kos': 12,
    'gsk': {'alley': 1, 'hanabi': 1},
    'crewRep': {'arc': 3, 'neo': 2, 'bat': 1, 'dep': 4},
    'dg': {'c2': {'stand': {'arc': 3, 'neo': 2, 'bat': 1, 'dep': 4}}},
    'heal': ['dress'], 'soda': {'ramune': 2}, 'sodaOn': 1, 'sodaK': 'ramune',
    'herbs': {'leaf': 5, 'ginger': 3, 'gauze': 2, 'tape': 1, 'kelp': 1, 'bonito': 1, 'pearl': 1},
    'ssCards': {'ss_c1_01': 1, 'ss_c1_02': 2}, 'ssCardSpots': {'spot_campus_1': 1},
    'gear': {'own': {'band': 1}, 'of': {'team_uni_1': 1}, 'ofNew': {}, 'ofudaHold': 1,
             'eq': {'ryo': {'head': 'band', 'acc': None, 'tm': None}, 'aoi': {'head': None, 'acc': None, 'tm': None}}},
    'items': 2500,
    'hh': {'own': 1, 'qs': {'ryo': 8}, 'beat': {'sota': 1}},
    'arcTok': {'tok': 12, 'spent': 4},
    'ssMods': {'owned': {'mod_kaze_h1': 1}, 'eq': {}},
    'cx': {'ryo': 1, 'gouki': 1}, 'cxNew': {'gsk_alley': 1, 'ryo': 1},
    'journalLog': ['Beat Gouki'],
    'foeStr': 'strong', 'wins': 31, 'losses': 4,
    'ch1': 1, 'gouki': 1, 'intro': 1, 'chapter': 2,
    'x': 920, 'y': 540,
}

# Tokens that prove the old value survived, for keys the game rewrites on load/ensure.
TOKENS = {'foeStr': '"strong"', 'cards': '"c90"', 'deck': '"c90"', 'own': '"r_fault"', 'chars': '"c92"',
          'bond': '420', 'wins': '31', 'losses': '4'}


def run_live(root, extra):
    from playwright.sync_api import sync_playwright

    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
    srv.daemon_threads = True
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(viewport={'width': 390, 'height': 844})

            def route(rt):
                resp = rt.fetch()
                body = resp.text()
                if '/* === NGPLUS_FOLIO_JS_END === */' in body:
                    i = body.index('/* === NGPLUS_FOLIO_JS_END === */')
                else:
                    # builds from before the 9-row Folio menu have no marker: inject at the end of the block that defines ngBuild
                    i = body.index('function ngBuild(')
                j = body.index('\n})();', i)
                body = body[:j + 1] + INJECT + body[j + 1:]
                hdr = {k: v for k, v in resp.headers.items() if k.lower() not in ('content-encoding', 'content-length')}
                rt.fulfill(response=resp, body=body, headers=hdr)

            pg.route('**/index.html', route)
            pg.goto('http://127.0.0.1:%d/index.html' % port, wait_until='load')
            # Classic NG+ keeps the CURRENT difficulty (ngFoeNow reads settings): seed Hard so a kept value is visible.
            pg.evaluate("() => localStorage.setItem('fff_set', JSON.stringify({ foeStr: 'strong' }))")
            pg.reload(wait_until='load')
            pg.wait_for_function('() => !!window.__NGCOV || !!window.__NGCOV_ERR', timeout=20000)
            res = pg.evaluate(PROBE_JS, [sorted(extra), MARKERS])
            b.close()
            return res
    finally:
        srv.shutdown()
        srv.server_close()


def J(v):
    return json.dumps(v, sort_keys=True)


def survived(k, out, old, F):
    if k in TOKENS:
        return TOKENS[k] in J(out)
    if k == 'nk':
        return False  # decided by cards token below
    o = old.get(k)
    if isinstance(o, dict) and o.get('mk') == k:
        return isinstance(out, dict) and out.get('mk') == k
    if isinstance(o, str) and o == 'mk_' + k:
        return out == o
    if isinstance(o, list) and o == ['mk_' + k]:
        return isinstance(out, list) and ('mk_' + k) in out
    return J(out) == J(o) and J(o) != J(F.get(k, '<absent>'))


def observe(res, keys):
    F, old, runs = res['F'], res['old'], res['runs']
    errs = [rn for rn, r in runs.items() if '__error' in r]
    if errs:
        raise RuntimeError('ngBuild threw in %s: %s' % (errs[0], runs[errs[0]]['__error']))
    obs = {}
    freshO = res.get('freshO') or {}
    preset_runs = set(rn for rn in runs if rn.startswith('F ') and '=' in rn and freshO.get(rn.split()[1].split('=')[0]) == rn.split('=', 1)[1])
    for k in keys:
        kept = {rn: survived(k, r.get(k, '<absent>'), old, F) for rn, r in runs.items()}
        if k == 'nk':
            kept = {rn: '"c90"' in J(r.get('cards')) for rn, r in runs.items()}
        menu_runs = {rn: v for rn, v in kept.items() if not rn.startswith('L ')}
        rows = set()
        for rn in menu_runs:
            if rn in ('classic', 'fresh'):
                continue
            pre = 'classic' if rn[0] == 'C' else 'fresh'
            if kept[rn] != kept[pre]:
                rows.add(rn.split()[1].split('=')[0])
        legacy = set()
        for rn in kept:
            if rn.startswith('L ') and kept[rn] != kept['classic']:
                legacy.add(rn.split()[1].split('=')[0])
        varies = len(set(menu_runs.values())) > 1
        # F runs that set one row to its Fresh Start value are the Fresh Start preset again
        others = [v for rn, v in menu_runs.items() if rn not in ('classic', 'fresh') and rn not in preset_runs]
        if k == 'ngp':
            beh = 'counter'
        elif kept['classic'] and not kept['fresh'] and others and all(others):
            # Classic keeps it, Fresh Start resets it, every Custom change (a Fresh Start preset with one row changed) keeps it
            beh = 'fresh_reset'
            rows = set()
        elif rows or varies:
            beh = 'row'
        elif kept['classic'] and kept['fresh']:
            beh = 'always_kept'
        elif not kept['classic'] and not kept['fresh']:
            beh = 'always_reset'
        else:
            beh = 'row'
        obs[k] = {'behavior': beh, 'rows': sorted(rows), 'classic': kept['classic'], 'fresh': kept['fresh'], 'legacy': sorted(legacy)}
    return obs


# ---------------------------------------------------------------- nested fields

def nested_compare(args, reg, rows_known, fails, warns, passes):
    """Check progress saved inside saved objects (card copies, per-character records, SAVE.hh, SAVE.dg, ...)."""
    rnest = reg.get('nested_fields')
    f0, w0, p0 = len(fails), len(warns), len(passes)
    if rnest is None:
        fails.append('registry has no nested_fields section: record a New Game+ decision for every field saved inside a saved object')
        return (0, 0, 1)
    index_html = os.path.join(args.root, 'index.html')
    try:
        fields, scan = nested_probe.static_fields(index_html)
        obs, missing = nested_probe.observe_nested(sys.modules[__name__], args.root, fields, scan)
    except Exception as exc:
        fails.append('could not check nested saved fields: %s' % exc)
        return (0, 0, 1)
    if getattr(args, 'observed', False):
        for k in sorted(obs):
            print('OBS nested %-28s %s%s' % (k, describe(obs[k]), ' (marker missing from probe save)' if k in missing else ''))
    found = set(obs)
    for key in sorted(found):
        e = rnest.get(key)
        o = obs[key]
        if key in missing:
            fails.append('nested field %s: its test marker did not survive into the probe save, so its New Game+ behavior cannot be read' % key)
            continue
        if e is None:
            fails.append('nested field %s has no New Game+ decision in ngplus_decisions.json (nested_fields); code today: %s' % (key, describe(o)))
            continue
        dec = e.get('decision')
        bad = None
        if dec == 'row':
            want = sorted(e.get('rows') or ([e['row']] if e.get('row') else []))
            if o['behavior'] != 'row' or want != o['rows']:
                bad = 'registry says row %s, code does %s' % ('+'.join(want) or '?', describe(o))
            elif any(r not in rows_known for r in want):
                bad = 'registry names a menu row that does not exist: %s' % want
            else:
                for fld, ob in (('classic', o['classic']), ('fresh', o['fresh'])):
                    if fld in e and bool(e[fld] == 'keep') != ob:
                        bad = 'registry says %s %s, code %s it' % (fld, e[fld], 'keeps' if ob else 'resets')
        elif dec in ('always_kept', 'always_reset', 'fresh_reset'):
            if o['behavior'] != dec:
                bad = 'registry says %s, code does %s' % (dec, describe(o))
        else:
            bad = 'unknown decision %r' % dec
        if not e.get('reason'):
            bad = bad or 'registry entry has no reason'
        if bad:
            fails.append('nested field %s: %s' % (key, bad))
        elif e.get('status') == 'needs_ernest':
            warns.append('nested field %s: %s; needs Ernest\'s decision (%s)' % (key, describe(o), e.get('reason')))
        else:
            passes.append('nested:' + key)
    for key in sorted(rnest):
        if key not in found:
            fails.append('registry nested field %s is stale: no longer written in index.html' % key)
    return (len(passes) - p0, len(warns) - w0, len(fails) - f0)


# ---------------------------------------------------------------- compare

def describe(o):
    if o['behavior'] == 'fresh_reset':
        return 'fresh_reset (Classic keeps, Fresh Start resets, Custom keeps)'
    if o['behavior'] == 'row':
        return 'row %s (Classic %s, Fresh %s)' % ('+'.join(o['rows']) or '?', 'keeps' if o['classic'] else 'resets', 'keeps' if o['fresh'] else 'resets')
    return o['behavior']


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.abspath(os.path.join(HERE, '..', '..')))
    ap.add_argument('--registry', default=REGISTRY)
    ap.add_argument('--observed', action='store_true', help='print the observed NG+ behavior of every key')
    args = ap.parse_args()
    html = open(os.path.join(args.root, 'index.html'), encoding='utf-8').read()
    code = strip_js_comments(html)

    fails, warns, passes = [], [], []
    fk = fresh_keys(code)
    rk = runtime_save_keys(code)
    runtime = sorted(k for k in rk if k not in fk)
    lits, prefixes, dynamic = local_storage_keys(code)

    try:
        reg = json.loads(open(args.registry, encoding='utf-8').read())
    except (OSError, ValueError) as exc:
        print('FAIL registry unreadable: %s' % exc)
        print('NGPLUS_COVERAGE: 0 PASS / 0 WARN / 1 FAIL')
        return 1
    rsave = reg.get('save_keys', {})
    rls = reg.get('local_storage', {})

    try:
        res = run_live(args.root, set(runtime))
    except Exception as exc:  # browser missing / hook missing
        print('FAIL could not run the live ngBuild probe: %s' % exc)
        print('NGPLUS_COVERAGE: 0 PASS / 0 WARN / 1 FAIL')
        return 1
    if res.get('error'):
        print('FAIL %s' % res['error'])
        print('NGPLUS_COVERAGE: 0 PASS / 0 WARN / 1 FAIL')
        return 1

    save_keys = sorted(set(fk) | set(runtime) | (set(res['old']) - set(fk)))
    # keys that ngBuild itself creates are covered through the old save; include them if in registry only
    obs = observe(res, sorted(set(save_keys) | set(rsave)))
    rows_known = {d['k'] for d in res['opts']}

    if args.observed:
        for k in sorted(obs):
            src = 'fresh' if k in fk else ('runtime' if k in runtime else 'other')
            print('OBS %-12s %-8s %s' % (k, src, describe(obs[k]) + (' legacy:' + ','.join(obs[k]['legacy']) if obs[k]['legacy'] else '')))
        print('OBS localStorage literals: %s' % ', '.join(sorted(lits)))
        print('OBS localStorage prefixes: %s' % ', '.join(sorted(prefixes)))
        print('OBS dynamic localStorage: %s' % dynamic)
        print('OBS dynamic SAVE writes: %s' % dynamic_save_writes(code))

    for k in save_keys:
        e = rsave.get(k)
        src = 'fresh()' if k in fk else 'runtime SAVE.%s (line %d)' % (k, rk.get(k, 0))
        if e is None:
            fails.append('save key %s (%s) has no New Game+ decision in ngplus_decisions.json; code today: %s' % (k, src, describe(obs[k])))
            continue
        o = obs[k]
        dec = e.get('decision')
        bad = None
        if dec == 'row':
            want = sorted(e.get('rows') or ([e['row']] if e.get('row') else []))
            if o['behavior'] != 'row' or want != o['rows']:
                bad = 'registry says row %s, code does %s' % ('+'.join(want) or '?', describe(o))
            elif any(r not in rows_known for r in want):
                bad = 'registry names a menu row that does not exist: %s' % want
            else:
                for fld, ob in (('classic', o['classic']), ('fresh', o['fresh'])):
                    if fld in e and bool(e[fld] == 'keep') != ob:
                        bad = 'registry says %s %s, code %s it' % (fld, e[fld], 'keeps' if ob else 'resets')
        elif dec in ('always_kept', 'always_reset', 'counter', 'fresh_reset'):
            if o['behavior'] != dec:
                bad = 'registry says %s, code does %s' % (dec, describe(o))
        else:
            bad = 'unknown decision %r' % dec
        if not e.get('reason'):
            bad = bad or 'registry entry has no reason'
        if bad:
            fails.append('save key %s: %s' % (k, bad))
        elif e.get('status') == 'needs_ernest':
            warns.append('save key %s: %s; needs Ernest\'s decision (%s)' % (k, describe(o), e.get('reason')))
        else:
            passes.append(k)

    for k in sorted(rsave):
        if k not in save_keys:
            fails.append('registry save key %s is stale: not found in fresh() or runtime SAVE writes' % k)

    ls_found = set(lits) | set(prefixes)
    for k in sorted(ls_found):
        e = rls.get(k)
        if e is None:
            fails.append('localStorage key %s has no New Game+ decision in ngplus_decisions.json' % k)
        elif not e.get('reason') or e.get('decision') not in ('save_blob', 'save_copy', 'settings', 'device', 'cache', 'progress_kept', 'progress_reset'):
            fails.append('localStorage key %s: registry entry incomplete or unknown decision %r' % (k, e.get('decision')))
        elif e.get('status') == 'needs_ernest':
            warns.append('localStorage key %s: %s; needs Ernest\'s decision (%s)' % (k, e.get('decision'), e.get('reason')))
        else:
            passes.append('ls:' + k)
    for ln, expr in dynamic:
        fails.append('localStorage key expression at index.html line %d cannot be resolved (%s): give it a literal key or add it to the registry by hand' % (ln, expr))
    for k in sorted(rls):
        if k not in ls_found:
            fails.append('registry localStorage key %s is stale: no longer used in index.html' % k)

    nested_counts = nested_compare(args, reg, rows_known, fails, warns, passes)

    for f in fails:
        print('FAIL ' + f)
    for w in warns:
        print('WARN ' + w)
    if nested_counts is not None:
        print('NGPLUS_COVERAGE nested fields: %d PASS / %d WARN / %d FAIL' % nested_counts)
    print('NGPLUS_COVERAGE: %d PASS / %d WARN / %d FAIL' % (len(passes), len(warns), len(fails)))
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
