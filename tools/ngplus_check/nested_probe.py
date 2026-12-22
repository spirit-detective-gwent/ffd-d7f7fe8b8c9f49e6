"""Nested-field probe for ngplus_coverage.py (progress saved inside saved objects).

Fields are found by the static scanner nested_scan.js (node + vendored acorn). Each field gets a
marker value in the probe save, the real ngBuild() is run for Classic, Fresh Start and every row
choice, and the marker shows whether the field survived.
"""
import copy
import json
import os
import shutil
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SCANNER = os.path.join(HERE, 'nested_scan.js')

# Saved objects whose inner fields are checked, besides card copies and per-character records.
TOPS = ('hh', 'dg', 'gear', 'bond', 'sota', 'arcTok', 'ssMods', 'bike', 'chk')
NUM = 987650
FRESH_O = [None]


def static_fields(index_html):
    node = shutil.which('node')
    if not node:
        raise RuntimeError('node is not installed; the nested-field scan needs node')
    p = subprocess.run([node, SCANNER, index_html, 'json'], capture_output=True, text=True, timeout=170)
    if p.returncode != 0:
        raise RuntimeError('nested_scan.js failed: %s' % (p.stderr or p.stdout)[-400:])
    scan = json.loads(p.stdout)
    fields = []
    for cont in sorted(scan):
        if cont in ('card', 'char') or cont.split('.')[0] in TOPS:
            for f in sorted(scan[cont]):
                if f == '*' or f.startswith('['):
                    continue
                fields.append((cont, f))
    return fields, scan


def base_markers(MARKERS):
    B = copy.deepcopy(MARKERS)
    B['cards'] = [{'k': 'c90', 'id': 'r_jab', 'lp': {'pw': 1}, 'pt': 'r_crack', 'enh': ['x1'], 'freeRe': 3},
                  {'k': 'c91', 'id': 'r_crack', 'lp': {}, 'pt': None, 'enh': [], 'freeRe': 0}]
    B['deck'] = ['c90', 'c91']
    B['own'] = {'r_jab': 1, 'r_crack': 1}
    B['nk'] = 93
    B['chars'] = {'aoi': {'deck': ['c92'], 'own': {'a_still': 1},
                          'cards': [{'k': 'c92', 'id': 'a_still', 'lp': {'pw': 1}, 'pt': None, 'enh': ['x1'], 'freeRe': 2}],
                          'nk': 93, 'lv': {}, 'lp': {}, 'sigLv': 3, 'ds': 1, 'hp': 33, 'sp': 7, 'gouki': 1}}
    B['dg'] = {'c2': {'stand': {'arc': 3}, 'e': {}, 'f': {}, 'q': {}, 'sq': {}, 'vm': {}}, 'gym': {'f': {'a': 1}}, 'dclockSeen': 1}
    B['bond'] = {'path': 'fierce', 'px': 420, 'picks': {'q1': 'a'}, 'lock': 1}
    B['sota'] = {'s1': 1}
    B['bike'] = {'runs': 2}
    B['chk'] = {'a': 1}
    B['gear'].update({'later': {'x': 1}, 'hide': {'ryo': {'a': 1}, 'aoi': {}}, 'keys': {'locker': 1}, 'miss': {},
                      'seen': {'band': 1}, 'v': 1, 'capWait': 1, 'lampOk': 1})
    B['arcTok'].update({'tn': {'beaten': {'r1': 1}}, 'mig': 1, 'paidCab': {'c1': 1}})
    return B


def containers(S, cont):
    """The dict(s) inside save S that hold the fields of container `cont`."""
    if not isinstance(S, dict):
        return []
    if cont == 'card':
        out = [r for r in (S.get('cards') or []) if isinstance(r, dict) and r.get('k') == 'c90']
        C = (S.get('chars') or {}).get('aoi') if isinstance(S.get('chars'), dict) else None
        if isinstance(C, dict):
            out += [r for r in (C.get('cards') or []) if isinstance(r, dict) and r.get('k') == 'c92']
        return out
    if cont == 'char':
        C = (S.get('chars') or {}).get('aoi') if isinstance(S.get('chars'), dict) else None
        return [C] if isinstance(C, dict) else []
    parts = cont.split('.')
    o = S.get(parts[0])
    if not isinstance(o, dict):
        return []
    if len(parts) == 1:
        return [o]
    if parts[1] == '*':
        return [v for v in o.values() if isinstance(v, dict)]
    v = o.get(parts[1])
    return [v] if isinstance(v, dict) else []


def marker_containers(M, cont):
    if cont == 'card':
        return [M['cards'][0], M['chars']['aoi']['cards'][0]]
    if cont == 'char':
        return [M['chars']['aoi']]
    parts = cont.split('.')
    top = parts[0]
    if not isinstance(M.get(top), dict):
        M[top] = {}
    if len(parts) == 1:
        return [M[top]]
    if parts[1] == '*':
        return [v for v in M[top].values() if isinstance(v, dict)]
    if not isinstance(M[top].get(parts[1]), dict):
        M[top][parts[1]] = {}
    return [M[top][parts[1]]]


def build_marked(cov, root, fields, scan):
    base_m = base_markers(cov.MARKERS)
    saved = cov.MARKERS
    try:
        cov.MARKERS = copy.deepcopy(base_m)
        base = cov.run_live(root, set())
        M = copy.deepcopy(base_m)
        objparents = set(k for k in scan if '.' in k)
        extra, types = {}, {}
        for i, (cont, f) in enumerate(fields):
            tag = 'mk%d' % (NUM + i)
            curs = []
            for S in (M, base['old']):
                for o in containers(S, cont):
                    if o.get(f) is not None:
                        curs.append(o.get(f))
            cur = None
            for x in curs:
                if isinstance(x, (dict, list)):
                    cur = x
                    break
            if cur is None and curs:
                cur = curs[0]
            if isinstance(cur, dict) or ('%s.%s' % (cont, f) in objparents) or ('%s.*.%s' % (cont, f) in objparents):
                val = copy.deepcopy(cur) if isinstance(cur, dict) else {}
                val[tag] = {'m': 1}
                t = 'dict'
            elif isinstance(cur, list):
                val = copy.deepcopy(cur) + [tag]
                t = 'list'
            elif isinstance(cur, str) and not (cont == 'card' and f in ('k', 'id')):
                val = tag
                t = 'str'
            elif (cont == 'card' and f in ('k', 'id', 'pt')) or (cont == 'char' and f in ('cards', 'deck', 'own')):
                val = cur
                t = 'id'
            else:
                val = NUM + i
                t = 'num'
            extra[(cont, f)] = (val, tag)
            types[(cont, f)] = t
            if t == 'id' or (t == 'list' and not all(isinstance(x, str) for x in val)):
                continue
            for o in marker_containers(M, cont):
                o[f] = copy.deepcopy(val)
        cov.MARKERS = M
        res = cov.run_live(root, set())
    finally:
        cov.MARKERS = saved
    return res, extra, types


def present(S, cont, f, extra, types):
    t = types[(cont, f)]
    val, tag = extra[(cont, f)]
    cs = containers(S, cont)
    if cont == 'card' and f in ('k', 'id'):
        return bool(cs)
    if cont == 'gear' and f == 'eq':
        # gear.eq is kept as an object in every mode, but Equipment & Yen = Reset empties the worn slots inside it:
        # judge it by the worn pieces (head / acc / tm), not by the object itself.
        for o in cs:
            eq = o.get('eq')
            if isinstance(eq, dict):
                for ch in eq.values():
                    if isinstance(ch, dict) and any(ch.get(sl) for sl in ('head', 'acc', 'tm')):
                        return True
        return False
    if cont == 'char' and f in ('cards', 'deck', 'own'):
        if not cs:
            return False
        C = cs[0]
        if f == 'own':
            return '"a_still"' in json.dumps(C.get('own'))
        return '"c92"' in json.dumps(C.get(f))
    for o in cs:
        if f not in o:
            continue
        v = o[f]
        if t == 'dict':
            if isinstance(v, dict) and tag in v:
                return True
        elif t == 'list':
            if isinstance(v, list) and tag in v:
                return True
        elif json.dumps(v, sort_keys=True) == json.dumps(val, sort_keys=True):
            return True
    return False


def classify(kept):
    menu = {rn: v for rn, v in kept.items() if not rn.startswith('L ')}
    freshO = FRESH_O[0] or {}
    preset_runs = set(rn for rn in kept if rn.startswith('F ') and '=' in rn and freshO.get(rn.split()[1].split('=')[0]) == rn.split('=', 1)[1])
    rows = set()
    for rn in menu:
        if rn in ('classic', 'fresh'):
            continue
        pre = 'classic' if rn[0] == 'C' else 'fresh'
        if kept[rn] != kept[pre]:
            rows.add(rn.split()[1].split('=')[0])
    legacy = set()
    for rn in kept:
        if rn.startswith('L ') and kept[rn] != kept['classic']:
            legacy.add(rn.split()[1].split('=')[0])
    varies = len(set(menu.values())) > 1
    others = [v for rn, v in menu.items() if rn not in ('classic', 'fresh') and rn not in preset_runs]
    if kept['classic'] and not kept['fresh'] and others and all(others):
        beh, rows = 'fresh_reset', set()
    elif rows or varies:
        beh = 'row'
    elif kept['classic'] and kept['fresh']:
        beh = 'always_kept'
    elif not kept['classic'] and not kept['fresh']:
        beh = 'always_reset'
    else:
        beh = 'row'
    return {'behavior': beh, 'rows': sorted(rows), 'classic': kept['classic'], 'fresh': kept['fresh'], 'legacy': sorted(legacy)}


def observe_nested(cov, root, fields, scan):
    res, extra, types = build_marked(cov, root, fields, scan)
    FRESH_O[0] = res.get('freshO')
    errs = [rn for rn, r in res['runs'].items() if '__error' in r]
    if errs:
        raise RuntimeError('ngBuild threw in %s: %s' % (errs[0], res['runs'][errs[0]]['__error']))
    obs, missing = {}, []
    for cont, f in fields:
        key = '%s.%s' % (cont, f)
        if not present(res['old'], cont, f, extra, types):
            missing.append(key)
        kept = {rn: present(R, cont, f, extra, types) for rn, R in res['runs'].items()}
        obs[key] = classify(kept)
    return obs, missing
