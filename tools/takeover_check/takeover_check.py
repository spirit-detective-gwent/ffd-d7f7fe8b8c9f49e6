#!/usr/bin/env python3
"""takeover_check (GG-245 PR T1, Issue #31): Chapter 2 street-takeover faction-match check.

Every registered controlling faction in index.html's CH2_TAKEOVER_FACTIONS (keyed by route:
arc Nails / Punks, dep Masa / Riders, bat Goda / Hustlers, neo Jin / Syndicate) must map its
corrupted citizens, ambient callouts, street props / banners / markers and street beats strictly
to that controlling faction: zero cross-faction leaks (for example Nails copy, the Punks crew or
crimson arcade motifs under Masa's Riders route). Nails' existing path (arc) must stay wired 1:1.

Rules
  R1 registry   CH2_TAKEOVER_FACTIONS exists with arc / dep / bat / neo; each entry's route, boss,
                crew sprite, home landmark, legend letter and colour match the faction table
                (STORY_BIBLE 5.2); arc is live.
  R2 citizens   citizens.look / citizens.lines name this faction's boss; the FFF_TERR controller
                lines (L, NARR), the FFF_ROSTER regular lines (REGL) name no other boss / crew.
  R3 ambient    ambient.shout / ambient.warn name this faction's boss; FFF_ROSTER SHOUT / WARN
                callouts name no other boss / crew; on Nails' run the FFF_NT watcher lines
                (SHOUT, MIND) and shop crew call (CREWS.arc) name no other boss / crew except the
                shop call's wrong answers, which list the other crews on purpose.
  R4 props      props.markerAlly is this faction's letter; markerRun is its boss or '' (no markers);
                props.mapPaint, when set, uses this faction's colour; the takeover cinematic
                (FFF_G352) and briefing (FFF_G355) colours for this boss match the faction colour;
                art keys are this boss.
  R5 beats      arc order equals FFF_TKQ.ORDER; beats.briefing keys exist in FFF_G355.RT and are
                briefed by this faction's lieutenant (arc: Flip n13flip, neo: Chip jr_chip);
                beats.homeToll only on arc.
  R6 wiring     the shared helpers resolve through the registry: c2lRivals (c2TakeoverOrder),
                FFF_G352.boss (c2TakeoverBoss), FFF_TURFMAP.def paint (c2TakeoverMapPaint),
                FFF_TURF marker run (c2TakeoverSpec), and the three run-boss lookups in
                c2TerrOwner / FFF_ROSTER.owner / Bunta's owner (c2TakeoverBoss).
  R7 leaks      every string / key inside a faction's spec (except route, and order / beats,
                which name the rival targets and are checked by R5) is scanned for another
                faction's boss, crew, crew sprite, landmark, legend letter or colour.
  R8 self-test  negative self-test (always run; --self-test runs only it): injects a Nails line,
                the Punks crew sprite and Nails' crimson under dep (Masa), and requires a FAIL
                for each.

Usage: takeover_check.py [--root DIR] [--self-test] [--html FILE]
Prints PASS / FAIL rows and a final line: TAKEOVER_CHECK: <PASS> PASS / <WARN> WARN / <FAIL> FAIL
"""
import argparse, copy, json, os, re, subprocess, sys

FAC = {
    'arc': {'boss': 'nails', 'who': ['Nails'], 'crew': ['Punks'], 'sprite': 'c2_punk', 'lm': 'arcade', 'ally': 'P', 'color': '214,36,58', 'lt': ['n13flip']},
    'dep': {'boss': 'masa', 'who': ['Masa'], 'crew': ['Riders'], 'sprite': 'c2_boso', 'lm': 'depot', 'ally': 'R', 'color': '31,122,114', 'lt': ['nq_sada']},
    'bat': {'boss': 'goda', 'who': ['G\u014dda', 'Goda', 'Gōda'], 'crew': ['Hustlers'], 'sprite': 'c2_hustler', 'lm': 'sento', 'ally': 'H', 'color': '232,168,40', 'lt': []},
    'neo': {'boss': 'jin', 'who': ['Jin'], 'crew': ['Syndicate'], 'sprite': 'c2_suit', 'lm': 'game', 'ally': 'S', 'color': '64,112,220', 'lt': ['jr_chip']},
}


def find_literal(src, decl):
    """Return the {...} or [...] literal that follows the first occurrence of decl (string-aware bracket match)."""
    i = src.find(decl)
    if i < 0:
        return None
    j = i
    while j < len(src) and src[j] not in '{[':
        j += 1
    if j >= len(src):
        return None
    depth, k, q = 0, j, None
    while k < len(src):
        c = src[k]
        if q:
            if c == '\\':
                k += 2
                continue
            if c == q:
                q = None
        elif c in "'\"`":
            q = c
        elif c in '{[':
            depth += 1
        elif c in '}]':
            depth -= 1
            if depth == 0:
                return src[j:k + 1]
        k += 1
    return None


def js_eval(literals):
    """Evaluate JS object literals with node; literals is {name: source or None}."""
    payload = {k: v for k, v in literals.items()}
    script = "const L=%s;const O={};for(const k in L){O[k]=L[k]==null?null:(new Function('return ('+L[k]+')'))();}\nprocess.stdout.write(JSON.stringify(O));" % json.dumps(payload)
    r = subprocess.run(['node', '-e', script], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=120)
    if r.returncode != 0:
        raise RuntimeError('node failed: ' + r.stderr.decode('utf-8', 'replace')[:400])
    return json.loads(r.stdout.decode('utf-8'))


def strings_of(v, out=None, keys=None):
    out = [] if out is None else out
    if isinstance(v, str):
        out.append(v)
    elif isinstance(v, list):
        for x in v:
            strings_of(x, out)
    elif isinstance(v, dict):
        for kk, x in v.items():
            if keys is not None:
                keys.append(kk)
            strings_of(x, out)
    return out


def foreign_hits(text, route):
    """Names / ids of OTHER factions found in text."""
    hits = []
    for other, f in FAC.items():
        if other == route:
            continue
        for n in f['who'] + f['crew']:
            if re.search(r'(?<![A-Za-z])' + re.escape(n) + r'(?![a-z])', text):
                hits.append(n)
        for n in (f['sprite'], f['boss'], f['lm']):
            if re.search(r'(?<![A-Za-z0-9_])' + re.escape(n) + r'(?![A-Za-z0-9_])', text) and n not in hits:
                # boss / landmark words only count as ids when written as ids (lowercase)
                if n in text.split() or n in text:
                    hits.append(n)
    return hits


def boss_of_key(key):
    return key.split(':')[-1]


class Report:
    def __init__(self):
        self.rows = []

    def ok(self, name, detail=''):
        self.rows.append(('PASS', name, detail))

    def bad(self, name, detail=''):
        self.rows.append(('FAIL', name, detail))

    def check(self, name, cond, detail=''):
        (self.ok if cond else self.bad)(name, detail)

    def counts(self):
        p = sum(1 for r in self.rows if r[0] == 'PASS')
        f = sum(1 for r in self.rows if r[0] == 'FAIL')
        return p, 0, f


def load(html):
    lits = {
        'reg': find_literal(html, 'var CH2_TAKEOVER_FACTIONS ='),
        'order': find_literal(html, 'var ORDER = TK.ORDER ='),
        'narr': find_literal(html, '  var NARR = {\n    nails:'),
        'L': find_literal(html, "  var L = {\n    'npc_clerk:nails'"),
        'regl': find_literal(html, '  var REGL = { nails:'),
        'shout': find_literal(html, "  var SHOUT = { nails: 'Nails!"),
        'warn': find_literal(html, '  var WARN = { nails: ['),
        'ntshout': find_literal(html, "  var SHOUT = ['The new ones!"),
        'ntmind': find_literal(html, "  var MIND = ['I see everything."),
        'crews': find_literal(html, '  var CREWS = {\n    arc: { gang:'),
        'g352col': find_literal(html, "  var COL = { nails: '214,36,58'"),
        'g352art': find_literal(html, "  var ART = { nails: 'world/ggd352_nails"),
        'g355col': find_literal(html, '  var COL = { masa: \'31,122,114\''),
        'rt': find_literal(html, '  var RT = G.RT = {'),
    }
    return lits, js_eval(lits)


def audit(html, data, rep, label=''):
    reg = data['reg']
    P = (lambda n: label + n)
    if not isinstance(reg, dict):
        rep.bad(P('R1.registry'), 'CH2_TAKEOVER_FACTIONS not found in index.html')
        return
    missing = [r for r in FAC if r not in reg]
    rep.check(P('R1.registry'), not missing, 'routes: ' + ', '.join(sorted(reg)) + (' missing ' + ','.join(missing) if missing else ''))
    rep.check(P('R1.arc_live'), bool(reg.get('arc', {}).get('live')), 'Nails path registered live')
    rep.check(P('R1.dep_live'), bool(reg.get('dep', {}).get('live')), 'Masa Riders path registered live')
    for route, f in FAC.items():
        s = reg.get(route)
        if not isinstance(s, dict):
            continue
        tag = '%s(%s)' % (route, f['boss'])
        # R1 identity
        ident = []
        if s.get('route') != route: ident.append('route=%r' % s.get('route'))
        if s.get('boss') != f['boss']: ident.append('boss=%r' % s.get('boss'))
        if s.get('crewSprite') != f['sprite']: ident.append('crewSprite=%r' % s.get('crewSprite'))
        if s.get('lm') != f['lm']: ident.append('lm=%r' % s.get('lm'))
        if s.get('ally') != f['ally']: ident.append('ally=%r' % s.get('ally'))
        if s.get('color') != f['color']: ident.append('color=%r' % s.get('color'))
        rep.check(P('R1.identity.' + tag), not ident, '; '.join(ident) or 'route/boss/crew/landmark/letter/colour match')
        # R2 citizens
        cit = s.get('citizens') or {}
        probs = []
        for k in ('look', 'lines'):
            if cit.get(k) != f['boss']:
                probs.append('citizens.%s=%r' % (k, cit.get(k)))
        lk = cit.get('lines')
        texts = []
        for key, lines in (data.get('L') or {}).items():
            if boss_of_key(key) == lk:
                texts += strings_of(lines)
        for tbl in ('narr', 'regl'):
            t = data.get(tbl) or {}
            if lk in t:
                texts += strings_of(t[lk])
            elif tbl == 'narr':
                probs.append('FFF_TERR NARR has no %r' % lk)
        if lk not in (data.get('L') or {}) and not any(boss_of_key(k) == lk for k in (data.get('L') or {})):
            probs.append('FFF_TERR L has no lines for %r' % lk)
        for t in texts:
            h = foreign_hits(t, route)
            if h:
                probs.append('citizen line names %s: %s' % ('/'.join(h), t[:70]))
        rep.check(P('R2.citizens.' + tag), not probs, '; '.join(probs[:4]) or '%d controller lines, all %s' % (len(texts), f['boss']))
        # R3 ambient
        amb = s.get('ambient') or {}
        probs = []
        texts = []
        for k, tbl in (('shout', 'shout'), ('warn', 'warn')):
            if amb.get(k) != f['boss']:
                probs.append('ambient.%s=%r' % (k, amb.get(k)))
            t = data.get(tbl) or {}
            if amb.get(k) in t:
                texts += strings_of(t[amb.get(k)])
            else:
                probs.append('FFF_ROSTER %s has no %r' % (tbl.upper(), amb.get(k)))
        if route == 'arc':
            texts += strings_of(data.get('ntshout') or []) + strings_of(data.get('ntmind') or [])
        if s.get('live'):
            c = (data.get('crews') or {}).get(route)
            if not isinstance(c, dict) or not c.get('enabled'):
                probs.append('FFF_NT CREWS.%s missing or not enabled' % route)
            else:
                for k, v in c.items():
                    if k != 'wrong':
                        texts += strings_of(v)
        for t in texts:
            h = foreign_hits(t, route)
            if h:
                probs.append('callout names %s: %s' % ('/'.join(h), t[:70]))
        rep.check(P('R3.ambient.' + tag), not probs, '; '.join(probs[:4]) or '%d callouts, all %s' % (len(texts), f['boss']))
        # R4 props
        pr = s.get('props') or {}
        probs = []
        if pr.get('markerAlly') != f['ally']:
            probs.append('markerAlly=%r' % pr.get('markerAlly'))
        if pr.get('markerRun') not in (f['boss'], ''):
            probs.append('markerRun=%r' % pr.get('markerRun'))
        mp = pr.get('mapPaint')
        if mp is not None and (not isinstance(mp, dict) or mp.get('color') != f['color']):
            probs.append('mapPaint=%r' % (mp,))
        for tbl in ('g352col', 'g355col'):
            c = (data.get(tbl) or {}).get(f['boss'])
            if c is not None and c != f['color']:
                probs.append('%s[%s]=%r' % (tbl, f['boss'], c))
        art = (data.get('g352art') or {}).get(f['boss'])
        if art and f['boss'] not in art:
            probs.append('g352 art %r' % art)
        rep.check(P('R4.props.' + tag), not probs, '; '.join(probs[:4]) or 'markers / map paint / cinematic colours are %s' % f['boss'])
        # R5 beats (order, briefings, lieutenant, and cross-faction leak scan allowing intentional rival targets)
        bt = s.get('beats') or {}
        probs = []
        boss_to_route = {v['boss']: k for k, v in FAC.items()}
        all_lms = {v['lm'] for v in FAC.values()}
        if route == 'arc':
            if s.get('order') != data.get('order'):
                probs.append('order %r != FFF_TKQ.ORDER %r' % (s.get('order'), data.get('order')))
            if not s.get('rivalsFromTkq'):
                probs.append('rivalsFromTkq not set on arc')
        else:
            if s.get('rivalsFromTkq'):
                probs.append('rivalsFromTkq set outside arc')
            if s.get('live'):
                ord_list = s.get('order')
                if not isinstance(ord_list, list) or set(ord_list) != all_lms or len(ord_list) != len(all_lms) or ord_list[-1] != f['lm']:
                    probs.append('live route order %r must list all 4 landmarks ending with %r' % (ord_list, f['lm']))
        # Scan beats metadata (excluding briefing key list which names rival targets) for cross-faction leaks
        bt_meta = {k: v for k, v in bt.items() if k != 'briefing'}
        for t in strings_of(bt_meta):
            h = foreign_hits(t.replace('_', ' '), route)
            if h:
                probs.append('beats meta names %s: %r' % ('/'.join(h), t[:60]))
        rt = data.get('rt') or {}
        for b in bt.get('briefing') or []:
            if b not in rt:
                probs.append('briefing %r not in FFF_G355.RT' % b)
                continue
            entry = rt[b]
            if f['lt'] and entry.get('lt') not in f['lt']:
                probs.append('briefing %r lieutenant %r' % (b, entry.get('lt')))
            target_boss = b.split('_')[0]
            target_route = boss_to_route.get(target_boss)
            allowed_target = set()
            if target_route and target_route in FAC:
                tf = FAC[target_route]
                allowed_target.update([tf['boss'], tf['sprite'], tf['lm']] + tf['who'] + tf['crew'])
            for t in strings_of({k: v for k, v in entry.items() if k in ('banner', 'intro', 'hook', 'after')}):
                hits = [x for x in foreign_hits(t, route) if x not in allowed_target]
                if hits:
                    probs.append('briefing %r leaks %s: %s' % (b, '/'.join(hits), t[:60]))
        if bt.get('homeToll') and route != 'arc':
            probs.append('homeToll outside arc')
        if s.get('live'):
            # GG-245 T2 review: every briefing of a live faction must be STARTED somewhere (a live FFF_G355.run caller,
            # directly or through the FFF_TKQ.g355 handoff helper), not only defined in FFF_G355.RT.
            for b in bt.get('briefing') or []:
                direct = re.search(r"\.run\(\s*['\"]%s['\"]" % re.escape(b), html)
                viakey = re.search(r"g355\(\s*['\"]%s['\"]\s*\)" % re.escape(b), html)
                if not direct and not viakey:
                    probs.append('briefing %r has no FFF_G355.run caller' % b)
        rep.check(P('R5.beats.' + tag), not probs, '; '.join(probs[:4]) or 'order / briefings / beats clean for %s' % f['boss'])
        # R7 leak scan over the spec itself
        keys = []
        # order / beats name the RIVAL targets this faction takes streets from (Nails' order lists depot, sento, game), so they are
        # checked by R5 instead; the leak scan covers the faction's own look, lines, callouts, props and identity.
        vals = strings_of({k: v for k, v in s.items() if k not in ('route', 'order', 'beats')}, keys=keys)
        leaks = []
        for t in vals + [k for k in keys if k != 'route']:
            h = foreign_hits(t, route)
            if h:
                leaks.append('%r names %s' % (t[:60], '/'.join(h)))
            for other, g in FAC.items():
                if other != route and t == g['color']:
                    leaks.append('%r is %s colour' % (t, g['boss']))
        for k in keys:
            if k in FAC and k != route:
                leaks.append('key %r' % k)
        rep.check(P('R7.leaks.' + tag), not leaks, '; '.join(leaks[:4]) or 'no other faction named in the spec')
    # briefing lieutenants: each faction's briefings only by its own lieutenant (checked in R5); arc briefings list
    # R6 wiring
    wires = {
        'c2lRivals': ('function c2lRivals()', 'c2TakeoverOrder('),
        'G352.boss': ('G.boss = function ()', 'c2TakeoverBoss('),
        'TURFMAP.paint': ('function def(id) { var d = DEF[id];', 'c2TakeoverMapPaint('),
        'TURF.markers': ("function run() { try { var ts =", 'c2TakeoverSpec('),
    }
    for name, (anchor, needle) in wires.items():
        i = html.find(anchor)
        seg = html[i:i + 700] if i >= 0 else ''
        rep.check(P('R6.wiring.' + name), needle in seg, needle + ' used' if needle in seg else 'not resolved through the registry')
    n = html.count("typeof c2TakeoverBoss === 'function' && c2TakeoverBoss(")
    rep.check(P('R6.wiring.run_boss_owner'), n >= 3, '%d run-boss owner lookups via c2TakeoverBoss' % n)
    rep.check(P('R6.wiring.nt_owns'), 'function owns() { return liveRun() && !root.FFF_NT_OFF; }' in html and 'function owns() { return nailsRun() && !root.FFF_NT_OFF; }' not in html, 'FFF_NT.owns resolves via CH2_TAKEOVER_FACTIONS (not hardcoded nailsRun)')
    rep.check(P('R6.wiring.order_spec'), 'Array.isArray(s.order) && s.order.length) ? s.order : null' in html, 'c2TakeoverOrder returns spec.order when set')
    rep.check(P('R6.wiring.roster_spec'), "facKey(o, 'citizens', 'look')" in html and "facKey(o, 'citizens', 'lines')" in html and "facKey(o, 'ambient', 'shout')" in html and "facKey(o, 'ambient', 'warn')" in html, 'FFF_ROSTER resolves citizens and ambient via CH2_TAKEOVER_FACTIONS')
    rep.check(P('R6.wiring.turf_masa'), "else if (R === 'masa')" in html and 'ts.props.markerAlly' in html, 'FFF_TURF resolves markerAlly from spec and handles masa')
    rep.check(P('R6.wiring.turfmap_dep'), '.c2map .tmcap.dep{' in html and '31,122,114' in html and 'sp.props.mapPaint && sp.route' in html, 'FFF_TURFMAP styles dep Riders teal (31,122,114) via spec')
    # GG-245 T2 review: the Riders teal/steel look must be dep-scoped; the default [data-terr="masa"] / .c2tspd / NARR.masa stay as on arc.
    unscoped = [sel for sel in ('.c2tw[data-terr="masa"]{', '.c2tw.c2tb[data-terr="masa"]', '.c2tw[data-terr="masa"] .c2tpool', '.c2tw[data-terr="masa"] .c2taura') if sel in html]
    scoped = '.c2tw.c2dep[data-terr="masa"]{' in html and '.c2tw.c2dep[data-terr="masa"] .c2tspd{' in html and "classList.toggle('c2dep', depRun())" in html
    orig_spd = "'.c2tspd{left:-26px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,190,110,0),rgba(255,200,130,.95));box-shadow:0 0 5px 1px rgba(190,100,255,.9)" in html
    orig_narr = "masa: 'They can\\u2019t stand still: heels bouncing, fists opening and closing. A purple glow flickers on them like engine heat.'" in html
    probs = []
    if unscoped: probs.append('unscoped teal rule(s): ' + ', '.join(unscoped))
    if not scoped: probs.append('dep-scoped .c2dep teal rules / toggle missing')
    if not orig_spd: probs.append('default .c2tspd changed from origin/main')
    if not orig_narr: probs.append('default NARR.masa changed from origin/main')
    # GG-245 T2 final review: c2dep must follow run_fac === 'dep' independently of look(), so citizens already dressed before
    # Ryo sides with Masa turn teal with no reload (fxSweep sweep + roster / Bunta sync re-checks + the faction lock sweep).
    i_fx = html.find('function fxSweep() {')
    fx_seg = html[i_fx:html.find('TR.fxWrap = fxWrap;', i_fx)] if i_fx >= 0 else ''
    if not ("var dep = depRun()" in fx_seg and "classList.toggle('c2dep', dep &&" in fx_seg):
        probs.append('fxSweep does not toggle c2dep from run_fac independently of look()')
    if "s.rostO === lk) { try { if (s.el.classList.contains('c2tw')) s.el.classList.toggle('c2dep', TR.depRun());" not in html:
        probs.append('roster sync skips the c2dep update when the look key is unchanged')
    if "else if (s.el && s.el.classList.contains('c2tw')) { try { s.el.classList.toggle('c2dep', c2S().e.run_fac === 'dep');" not in html:
        probs.append('Bunta sync skips the c2dep update when his owner is unchanged')
    i_lk = html.find('function c2sLock(f) {')
    if 'FFF_TERR.fxSweep()' not in (html[i_lk:i_lk + 1600] if i_lk >= 0 else ''):
        probs.append('c2sLock does not sweep c2dep when the faction locks in')
    rep.check(P('R6.wiring.terr_masa_teal'), not probs and '.ntw.nt-masa{' in html, '; '.join(probs) or 'Riders teal/steel masa look is dep-scoped (.c2dep) and c2dep is swept from run_fac independently of look() (no reload); arc default look unchanged')


def self_test(html, data, rep):
    reg = data.get('reg')
    if not isinstance(reg, dict) or 'dep' not in reg:
        rep.bad('R8.self_test', 'registry missing; cannot run negative self-test')
        return
    cases = [
        ('nails_line_under_dep', lambda d: d['reg']['dep']['citizens'].__setitem__('lines', 'nails')),
        ('punks_crew_under_dep', lambda d: d['reg']['dep'].__setitem__('crewSprite', 'c2_punk')),
        ('nails_crimson_paint_under_dep', lambda d: d['reg']['dep']['props'].__setitem__('mapPaint', {'color': '214,36,58', 'glyph': 'x'})),
        ('nails_callout_under_dep', lambda d: d['reg']['dep']['ambient'].__setitem__('shout', 'nails')),
        ('nails_marker_under_dep', lambda d: d['reg']['dep']['props'].__setitem__('markerRun', 'nails')),
        ('nails_line_text_under_dep_spec', lambda d: d['reg']['dep'].__setitem__('leakNote', 'Nails keeps the street.')),
        ('nails_beat_campaign_under_dep', lambda d: d['reg']['dep']['beats'].__setitem__('campaign', 'nails_tkq')),
        ('nails_briefing_lt_under_dep', lambda d: d['reg']['dep']['beats'].__setitem__('briefing', ['goda'])),
        ('nails_leak_in_dep_briefing_text', lambda d: d['rt']['goda_mr']['intro'].append(['nq_sada', 'Nails runs the red street.'])),
    ]
    for name, mut in cases:
        d = copy.deepcopy(data)
        mut(d)
        sub = Report()
        audit(html, d, sub)
        fails = [r[1] for r in sub.rows if r[0] == 'FAIL' and ('(masa)' in r[1] or 'dep' in r[1])]
        rep.check('R8.self_test.' + name, bool(fails), ('caught by ' + ', '.join(fails[:3])) if fails else 'NOT caught')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=None)
    ap.add_argument('--html', default=None)
    ap.add_argument('--self-test', action='store_true', help='run only the negative self-test')
    a = ap.parse_args()
    root = a.root or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    path = a.html or os.path.join(root, 'index.html')
    rep = Report()
    try:
        html = open(path, encoding='utf-8').read()
        lits, data = load(html)
    except Exception as exc:
        rep.bad('load', str(exc))
        data, html = None, ''
    if data is not None:
        for k in ('order', 'narr', 'L', 'shout', 'warn', 'rt'):
            if data.get(k) is None:
                rep.bad('load.' + k, 'table not found in index.html')
        if not a.self_test:
            audit(html, data, rep)
        self_test(html, data, rep)
    for st, name, detail in rep.rows:
        print('%-4s %-44s %s' % (st, name, detail))
    p, w, f = rep.counts()
    print('TAKEOVER_CHECK: %d PASS / %d WARN / %d FAIL' % (p, w, f))
    return 1 if f else 0


if __name__ == '__main__':
    sys.exit(main())
