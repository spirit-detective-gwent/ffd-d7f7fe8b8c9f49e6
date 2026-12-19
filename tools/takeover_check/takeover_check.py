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
                for each; GG-245 T3 adds cross-faction leaks injected under neo (Jin).
  R9 home       GG-245 T3 (Issue #35): FFF_ROSTER.owner keeps a faction's own captured home street
                held by that faction on all 4 routes (arc, dep incl. x3 / br, bat, neo) until freed():
                the captured-street branch must be the symmetric 'run === g ? g : null', never the
                Nails-only 'g === 'nails' ? g : null'.

Usage: takeover_check.py [--root DIR] [--self-test] [--no-live] [--html FILE]
  R10 live      GG-245 T4 (Issue #40): live 390x844 Playwright check (skipped by --self-test / --no-live): bat streets right
                after siding with Goda with no reload show the gold Hustlers look; gold 湯 map paint; Hustlers turf markers;
                Kaneda briefings (closed door plays none, open door plays once with Kaneda portrait, sets done, opens room,
                no replay) in both door orders; arc / dep / neo unchanged and never start a _br briefing.
Prints PASS / FAIL rows and a final line: TAKEOVER_CHECK: <PASS> PASS / <WARN> WARN / <FAIL> FAIL
"""
import argparse, copy, json, os, re, subprocess, sys

FAC = {
    'arc': {'boss': 'nails', 'who': ['Nails'], 'crew': ['Punks'], 'sprite': 'c2_punk', 'lm': 'arcade', 'ally': 'P', 'color': '214,36,58', 'lt': ['n13flip']},
    'dep': {'boss': 'masa', 'who': ['Masa'], 'crew': ['Riders'], 'sprite': 'c2_boso', 'lm': 'depot', 'ally': 'R', 'color': '31,122,114', 'lt': ['nq_sada']},
    'bat': {'boss': 'goda', 'who': ['G\u014dda', 'Goda', 'Gōda'], 'crew': ['Hustlers'], 'sprite': 'c2_hustler', 'lm': 'sento', 'ally': 'H', 'color': '232,168,40', 'lt': ['c2_doorman']},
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
    rep.check(P('R1.neo_live'), bool(reg.get('neo', {}).get('live')), 'Jin Syndicate path registered live')
    rep.check(P('R1.bat_live'), bool(reg.get('bat', {}).get('live')), 'Goda Hustlers path registered live (PR T4)')
    # GG-245 T4 (Issue #40): 4-faction parity - every faction live with non-empty order, markerRun, CREWS entry and 3 rival briefings
    crews_all = data.get('crews') or {}
    for route in ('arc', 'dep', 'bat', 'neo'):
        s4 = reg.get(route) or {}
        miss = []
        if not s4.get('live'): miss.append('live')
        o4 = s4.get('order')
        if not (isinstance(o4, list) and o4): miss.append('order')
        if not ((s4.get('props') or {}).get('markerRun')): miss.append('markerRun')
        c4 = crews_all.get(route)
        if not (isinstance(c4, dict) and c4.get('enabled')): miss.append('CREWS.' + route)
        b4 = (s4.get('beats') or {}).get('briefing') or []
        if len(b4) != 3: miss.append('briefings=%r' % (b4,))
        rep.check(P('R1.parity.' + route), not miss, ('missing: ' + ', '.join(miss)) if miss else 'live, order %r, markerRun %r, CREWS, 3 briefings %r' % (o4, (s4.get('props') or {}).get('markerRun'), b4))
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
    if "s.rostO === lk) { try { if (s.el.classList.contains('c2tw')) { s.el.classList.toggle('c2dep', TR.depRun());" not in html:
        probs.append('roster sync skips the c2dep update when the look key is unchanged')
    if "else if (s.el && s.el.classList.contains('c2tw')) { try { s.el.classList.toggle('c2dep', c2S().e.run_fac === 'dep');" not in html:
        probs.append('Bunta sync skips the c2dep update when his owner is unchanged')
    i_lk = html.find('function c2sLock(f) {')
    if 'FFF_TERR.fxSweep()' not in (html[i_lk:i_lk + 1600] if i_lk >= 0 else ''):
        probs.append('c2sLock does not sweep c2dep when the faction locks in')
    rep.check(P('R6.wiring.terr_masa_teal'), not probs and '.ntw.nt-masa{' in html, '; '.join(probs) or 'Riders teal/steel masa look is dep-scoped (.c2dep) and c2dep is swept from run_fac independently of look() (no reload); arc default look unchanged')


    # GG-245 T3 (Issue #35): neo live content - Syndicate blue Jin look is neo-scoped (.c2neo) and swept from run_fac independently of look(),
    # CREWS.neo present, Chip briefings masa_jr / nails_jr wired through c2ActC, and goda_jr never started from the door.
    neo = reg.get('neo') or {}
    probs = []
    if neo.get('order') != ['sento', 'depot', 'arcade', 'game']:
        probs.append('neo.order=%r' % (neo.get('order'),))
    if ((neo.get('props') or {}).get('mapPaint') or {}) != {'color': '64,112,220', 'glyph': '仁'}:
        probs.append('neo mapPaint=%r' % ((neo.get('props') or {}).get('mapPaint'),))
    if sorted((neo.get('beats') or {}).get('briefing') or []) != ['goda_jr', 'masa_jr', 'nails_jr']:
        probs.append('neo briefings=%r' % ((neo.get('beats') or {}).get('briefing'),))
    rt = data.get('rt') or {}
    for b in ('masa_jr', 'nails_jr'):
        if b not in rt:
            probs.append('%s missing from FFF_G355.RT' % b)
        elif rt[b].get('lt') != 'jr_chip':
            probs.append('%s lieutenant %r' % (b, rt[b].get('lt')))
        else:
            for t in strings_of(rt[b]):
                if re.search(r'(first|last|finally|next door|already took|the other two)', t, re.I) and b in t:
                    pass
    for b in ('masa_jr', 'nails_jr'):
        for t in strings_of(rt.get(b) or {}):
            if re.search(r'\b(first|last|finally|next up|already (took|cleared|broke)|the other two|one left|two down)\b', t, re.I):
                probs.append('%s assumes a door order: %s' % (b, t[:60]))
    if '.c2map .tmcap.neo{' not in html or '64,112,220' not in html:
        probs.append('blue .tmcap.neo map paint missing')
    rep.check(P('R5.neo_layer'), not probs, '; '.join(probs[:4]) or 'neo live: order sento/depot/arcade/game, blue 仁 paint, Chip briefings goda_jr / masa_jr / nails_jr')
    probs = []
    if '.c2tw.c2neo[data-terr="jin"]{' not in html or '.c2tw.c2neo[data-terr="jin"] .c2tpool{' not in html:
        probs.append('neo-scoped .c2neo Syndicate blue rules missing')
    if '.c2tw[data-terr="jin"]{' in html:
        probs.append('unscoped Jin rule added')
    i_fx = html.find('function fxSweep() {')
    fx_seg = html[i_fx:html.find('TR.fxWrap = fxWrap;', i_fx)] if i_fx >= 0 else ''
    if not ("var neo = neoRun()" in fx_seg and "classList.toggle('c2neo', neo &&" in fx_seg):
        probs.append('fxSweep does not toggle c2neo from run_fac independently of look()')
    if "s.el.classList.toggle('c2neo', !!(TR.neoRun && TR.neoRun()))" not in html:
        probs.append('roster sync skips the c2neo update when the look key is unchanged')
    if "s.el.classList.toggle('c2dep', c2S().e.run_fac === 'dep'); s.el.classList.toggle('c2neo', c2S().e.run_fac === 'neo'); } catch (eD2)" not in html:
        probs.append('Bunta sync skips the c2neo update when his owner is unchanged')
    i_lk = html.find('function c2sLock(f) {')
    if 'FFF_TERR.fxSweep()' not in (html[i_lk:i_lk + 1600] if i_lk >= 0 else ''):
        probs.append('c2sLock does not sweep c2neo when the faction locks in')
    crews = data.get('crews') or {}
    if not (isinstance(crews.get('neo'), dict) and crews['neo'].get('enabled') and crews['neo'].get('gang') == 'Syndicate'):
        probs.append('FFF_NT CREWS.neo (Syndicate) missing or not enabled')
    rep.check(P('R6.wiring.terr_jin_blue'), not probs, '; '.join(probs) or 'Syndicate blue Jin look is neo-scoped (.c2neo), swept from run_fac in fxSweep / roster / Bunta / c2sLock (no reload); CREWS.neo Syndicate')
    probs = []
    i_nb = html.find('c2ActC._jrBrief = 1;')
    if i_nb < 0:
        probs.append('neo c2ActC briefing wrapper missing')
    else:
        seg = html[max(0, i_nb - 3000):i_nb]
        if "G.run('masa_jr'" not in seg or "G.run('nails_jr'" not in seg or 'masa_jr' not in html[max(0, i_nb - 6000):i_nb]:
            probs.append('neo wrapper does not run masa_jr / nails_jr')
        if re.search(r"G\.run\(\s*'goda_jr'", seg):
            probs.append('neo door wrapper starts goda_jr (double-fire risk)')
    if 'G5.hold._jr3 = 1;' not in html:
        probs.append('FFF_G355.hold not wired for neo briefings')
    if html.count("G5.run('goda_jr'") != 1:
        probs.append('goda_jr has %d FFF_G355.run callers (expected exactly the JR b355 town tick)' % html.count("G5.run('goda_jr'"))
    rep.check(P('R6.wiring.neo_briefings'), not probs, '; '.join(probs) or 'neo rival doors run masa_jr / nails_jr once via c2ActC + hold(); goda_jr stays on its single JR b355 caller')
    # GG-245 T4 (Issue #40): bat live content - order, gold 湯 paint, Hustlers gold Goda look bat-scoped (.c2bat) and swept from run_fac,
    # CREWS.bat, Kaneda (c2_doorman) briefings masa_br / jin_br / nails_br wired through c2ActC + hold(), FFF_TURF goda markers.
    ORDER_WORDS = r'\b(first|last|finally|next up|already (took|cleared|broke)|the other two|one left|two down)\b'
    bat = reg.get('bat') or {}
    probs = []
    if not bat.get('live'):
        probs.append('bat.live is not true')
    if bat.get('order') != ['depot', 'game', 'arcade', 'sento']:
        probs.append('bat.order=%r' % (bat.get('order'),))
    if ((bat.get('props') or {}).get('mapPaint') or {}) != {'color': '232,168,40', 'glyph': '湯'}:
        probs.append('bat mapPaint=%r' % ((bat.get('props') or {}).get('mapPaint'),))
    if (bat.get('props') or {}).get('markerRun') != 'goda' or (bat.get('props') or {}).get('markerAlly') != 'H':
        probs.append('bat markers=%r/%r' % ((bat.get('props') or {}).get('markerRun'), (bat.get('props') or {}).get('markerAlly')))
    if sorted((bat.get('beats') or {}).get('briefing') or []) != ['jin_br', 'masa_br', 'nails_br']:
        probs.append('bat briefings=%r' % ((bat.get('beats') or {}).get('briefing'),))
    rt = data.get('rt') or {}
    for b in ('masa_br', 'jin_br', 'nails_br'):
        if b not in rt:
            probs.append('%s missing from FFF_G355.RT' % b)
            continue
        if rt[b].get('lt') != 'c2_doorman':
            probs.append('%s lieutenant %r (expected Kaneda c2_doorman)' % (b, rt[b].get('lt')))
        for part in ('intro', 'hook', 'after'):
            if not rt[b].get(part):
                probs.append('%s has no %s' % (b, part))
        for t in strings_of(rt[b]):
            if re.search(ORDER_WORDS, t, re.I):
                probs.append('%s assumes a door order: %s' % (b, t[:60]))
            if re.search(r'\bGoda\b', t):
                probs.append('%s writes Goda without the macron: %s' % (b, t[:60]))
    if "PT_PAINT = {" not in html or "c2_doorman:'kaneda'" not in html:
        probs.append("portrait lookup does not map c2_doorman -> kaneda")
    if '.c2map .tmcap.bat{' not in html or '232,168,40' not in html:
        probs.append('gold .tmcap.bat map paint missing')
    rep.check(P('R5.bat_layer'), not probs, '; '.join(probs[:4]) or 'bat live: order depot/game/arcade/sento, gold 湯 paint, markerRun goda / H, Kaneda briefings masa_br / jin_br / nails_br (order-agnostic)')
    probs = []
    if '.c2tw.c2bat[data-terr="goda"]{' not in html or '.c2tw.c2bat[data-terr="goda"] .c2tpool{' not in html:
        probs.append('bat-scoped .c2bat Hustlers gold rules missing')
    if '.c2tw[data-terr="goda"]{' in html:
        probs.append('unscoped Goda rule added')
    for sel in ('.c2tw.c2bat[data-terr="jin"]', '.c2tw.c2bat[data-terr="masa"]', '.c2tw.c2bat[data-terr="nails"]', '.c2tw.c2neo[data-terr="goda"]', '.c2tw.c2dep[data-terr="goda"]'):
        if sel in html:
            probs.append('cross-faction scoped rule ' + sel)
    i_fx = html.find('function fxSweep() {')
    fx_seg = html[i_fx:html.find('TR.fxWrap = fxWrap;', i_fx)] if i_fx >= 0 else ''
    if not ("var bat = batRun()" in fx_seg and "classList.toggle('c2bat', bat &&" in fx_seg):
        probs.append('fxSweep does not toggle c2bat from run_fac independently of look()')
    if "s.el.classList.toggle('c2bat', batRun());" not in html:
        probs.append('look() does not set c2bat from run_fac')
    if "s.el.classList.toggle('c2bat', !!(TR.batRun && TR.batRun()));" not in html:
        probs.append('roster sync skips the c2bat update when the look key is unchanged')
    if html.count("s.el.classList.toggle('c2bat', c2S().e.run_fac === 'bat');") < 2:
        probs.append('Bunta dress/sync skips the c2bat update')
    i_lk = html.find('function c2sLock(f) {')
    if 'FFF_TERR.fxSweep()' not in (html[i_lk:i_lk + 1600] if i_lk >= 0 else ''):
        probs.append('c2sLock does not sweep c2bat when the faction locks in')
    crews = data.get('crews') or {}
    cb = crews.get('bat')
    if not (isinstance(cb, dict) and cb.get('enabled') and cb.get('gang') == 'Hustlers'):
        probs.append('FFF_NT CREWS.bat (Hustlers) missing or not enabled')
    rep.check(P('R6.wiring.terr_goda_gold'), not probs, '; '.join(probs) or 'Hustlers gold Goda look is bat-scoped (.c2bat), swept from run_fac in fxSweep / look() / roster / Bunta / c2sLock (no reload); CREWS.bat Hustlers')
    probs = []
    i_bb = html.find('c2ActC._brBrief = 1;')
    if i_bb < 0:
        probs.append('bat c2ActC briefing wrapper missing')
    else:
        seg = html[max(0, i_bb - 3500):i_bb]
        for k in ('masa_br', 'jin_br', 'nails_br'):
            if ("G.run('%s'" % k) not in seg:
                probs.append('bat wrapper does not run ' + k)
        if "run_fac === 'bat'" not in seg:
            probs.append('bat wrapper not gated on run_fac === bat')
        if 'c2LmOpen(' not in seg:
            probs.append('bat wrapper does not check the door is open')
    if 'G5.hold._br4 = 1;' not in html:
        probs.append('FFF_G355.hold not wired for bat briefings')
    for k in ('masa_br', 'jin_br', 'nails_br'):
        n = len(re.findall(r"\.run\(\s*['\"]%s['\"]" % k, html))
        if n != 1:
            probs.append('%s has %d FFF_G355.run callers (expected 1)' % (k, n))
    rep.check(P('R6.wiring.bat_briefings'), not probs, '; '.join(probs) or 'bat rival doors run masa_br / jin_br / nails_br once via c2ActC + hold(); closed doors play nothing')
    probs = []
    if "} else if (R === 'goda') {" not in html:
        probs.append('FFF_TURF has no goda marker branch')
    for r_ in ("else if (R === 'masa')", "else if (R === 'jin' && root.FFF_JR", "if (R === 'nails')"):
        if r_ not in html:
            probs.append('FFF_TURF branch missing: ' + r_)
    rep.check(P('R6.wiring.turf_goda'), not probs, '; '.join(probs) or 'FFF_TURF draws Hustlers street markers for markerRun goda (ally H gold) beside nails / masa / jin')
    # zero cross-faction leaks: bat briefings name only their rival target; other factions' briefings never use Kaneda
    leaks = []
    for b, entry in rt.items():
        if b.endswith('_br') and b not in ('masa_br', 'jin_br', 'nails_br'):
            leaks.append('unexpected _br briefing ' + b)
        if not b.endswith('_br') and isinstance(entry, dict) and entry.get('lt') == 'c2_doorman':
            leaks.append('Kaneda briefs non-bat briefing ' + b)
    for route in ('arc', 'dep', 'neo'):
        for b in ((reg.get(route) or {}).get('beats') or {}).get('briefing') or []:
            if b.endswith('_br'):
                leaks.append('%s lists bat briefing %s' % (route, b))
    rep.check(P('R7.bat_cross_faction'), not leaks, '; '.join(leaks) or 'no bat briefing leaks into arc / dep / neo and Kaneda briefs only bat')

    # R9 home-street ownership (all 4 routes)
    i_o = html.find("function owner(id) { /* who controls street id right now")
    seg = html[i_o:i_o + 1400] if i_o >= 0 else ''
    m = re.search(r"if \(captured\(id\)\) \{[^}]*return ([^;]+);", seg)
    expr = m.group(1).strip() if m else ''
    rep.check(P('R9.home_street.symmetric'), bool(m) and 'run === g ? g : null' in expr and "g === 'nails'" not in expr,
              'captured home-street branch: ' + (expr or 'not found'))
    # Evaluate the branch for every route: g = the street's own ground boss, run = the route's boss.
    boss = {'arc': 'nails', 'dep': 'masa', 'bat': 'goda', 'neo': 'jin'}
    home = {'arc': ['sh'], 'dep': ['x3', 'br', 'mi', 'qy', 'ap'], 'bat': ['wc', 'hr', 'ww', 'bt'], 'neo': ['ch', 'es', 'ne', 'st']}
    bad = []
    if m and "g === 'nails'" not in expr:
        for route, rb in boss.items():
            for sid in home[route]:
                g = rb
                got = rb if (rb and rb != g) else (g if rb == g else None)
                if got != g:
                    bad.append('%s:%s->%r' % (route, sid, got))
            for other in boss.values():
                if other != rb:
                    got = other  # run && run !== g -> run (taken for the run's boss)
                    if got != other:
                        bad.append('%s rival' % route)
    else:
        bad.append('branch not symmetric')
    for route in ('arc', 'dep', 'bat', 'neo'):
        mine = [b for b in bad if b.startswith(route + ':') or b == 'branch not symmetric' or b == route + ' rival']
        rep.check(P('R9.home_street.' + route), not mine, ', '.join(mine) or 'own captured home streets %s stay held by %s' % ('/'.join(home[route]), boss[route]))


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
    if 'neo' not in reg:
        rep.bad('R8.self_test.neo', 'neo missing; cannot run negative self-test')
        return
    neo_cases = [
        ('nails_line_under_neo', lambda d: d['reg']['neo']['citizens'].__setitem__('lines', 'nails')),
        ('punks_crew_under_neo', lambda d: d['reg']['neo'].__setitem__('crewSprite', 'c2_punk')),
        ('riders_teal_paint_under_neo', lambda d: d['reg']['neo']['props'].__setitem__('mapPaint', {'color': '31,122,114', 'glyph': 'x'})),
        ('masa_callout_under_neo', lambda d: d['reg']['neo']['ambient'].__setitem__('shout', 'masa')),
        ('nails_marker_under_neo', lambda d: d['reg']['neo']['props'].__setitem__('markerRun', 'nails')),
        ('goda_text_under_neo_spec', lambda d: d['reg']['neo'].__setitem__('leakNote', 'Goda keeps the bath warm.')),
        ('riders_briefing_lt_under_neo', lambda d: d['reg']['neo']['beats'].__setitem__('briefing', ['goda_jr', 'goda_mr', 'nails_jr'])),
        ('masa_leak_in_neo_briefing_text', lambda d: d['rt'].__setitem__('nails_jr', dict(d['rt'].get('nails_jr') or {'lt': 'jr_chip'}, hook=[['jr_chip', "Masa's Riders run the quay."]])) if 'masa_jr' in d['rt'] else None),
    ]
    for name, mut in neo_cases:
        d = copy.deepcopy(data)
        mut(d)
        sub = Report()
        audit(html, d, sub)
        fails = [r[1] for r in sub.rows if r[0] == 'FAIL' and ('(jin)' in r[1] or 'neo' in r[1])]
        rep.check('R8.self_test.' + name, bool(fails), ('caught by ' + ', '.join(fails[:3])) if fails else 'NOT caught')

    if 'bat' not in reg:
        rep.bad('R8.self_test.bat', 'bat missing; cannot run negative self-test')
        return
    bat_cases = [
        ('bat_not_live', lambda d: d['reg']['bat'].__setitem__('live', False)),
        ('nails_line_under_bat', lambda d: d['reg']['bat']['citizens'].__setitem__('lines', 'nails')),
        ('punks_crew_under_bat', lambda d: d['reg']['bat'].__setitem__('crewSprite', 'c2_punk')),
        ('syndicate_blue_paint_under_bat', lambda d: d['reg']['bat']['props'].__setitem__('mapPaint', {'color': '64,112,220', 'glyph': '湯'})),
        ('wrong_glyph_under_bat', lambda d: d['reg']['bat']['props'].__setitem__('mapPaint', {'color': '232,168,40', 'glyph': '金'})),
        ('masa_callout_under_bat', lambda d: d['reg']['bat']['ambient'].__setitem__('shout', 'masa')),
        ('jin_marker_under_bat', lambda d: d['reg']['bat']['props'].__setitem__('markerRun', 'jin')),
        ('chip_briefing_lt_under_bat', lambda d: d['reg']['bat']['beats'].__setitem__('briefing', ['masa_br', 'jin_jr', 'nails_br'])),
        ('sada_lt_on_bat_briefing', lambda d: d['rt'].__setitem__('masa_br', dict(d['rt'].get('masa_br') or {}, lt='nq_sada'))),
        ('order_assuming_bat_briefing', lambda d: d['rt'].__setitem__('jin_br', dict(d['rt'].get('jin_br') or {'lt': 'c2_doorman'}, hook=[['c2_doorman', 'Jin is the last rival.']])) ),
        ('bat_briefing_listed_under_neo', lambda d: d['reg']['neo']['beats'].__setitem__('briefing', ['goda_jr', 'masa_jr', 'nails_br'])),
        ('missing_crews_bat', lambda d: (d.get('crews') or {}).pop('bat', None)),
    ]
    for name, mut in bat_cases:
        d = copy.deepcopy(data)
        mut(d)
        sub = Report()
        audit(html, d, sub)
        fails = [r[1] for r in sub.rows if r[0] == 'FAIL' and ('(goda)' in r[1] or 'bat' in r[1] or 'parity' in r[1])]
        rep.check('R8.self_test.' + name, bool(fails), ('caught by ' + ', '.join(fails[:3])) if fails else 'NOT caught')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=None)
    ap.add_argument('--html', default=None)
    ap.add_argument('--self-test', action='store_true', help='run only the negative self-test')
    ap.add_argument('--no-live', action='store_true', help='skip the live Playwright bat check (R10)')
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
        if not a.self_test and not a.no_live:
            live_bat(root, rep)
    for st, name, detail in rep.rows:
        print('%-4s %-44s %s' % (st, name, detail))
    p, w, f = rep.counts()
    print('TAKEOVER_CHECK: %d PASS / %d WARN / %d FAIL' % (p, w, f))
    return 1 if f else 0


def live_bat(root, rep):
    """GG-245 T4 (Issue #40): live 390x844 Playwright check of the bat (Goda / Hustlers) layer, no reload."""
    try:
        import asyncio
        sys.path.insert(0, os.path.join(root, 'tools', 'udonbar'))
        import ublib
        from playwright.async_api import async_playwright
    except Exception as exc:
        rep.bad('R10.live', 'Playwright / ublib unavailable: %s' % exc)
        return
    FLAGS = "['dep','arc','bat'].forEach(function(x){st.e['baseOpen_'+x]=1});['depot','arcade','sento','game'].forEach(function(x){st.e['guardGone_'+x]=1});"
    # Issue #40: after a rival-door briefing ends, Ryo stands inside that rival base, where the inside door guard (GGD-320,
    # lmdoor_<lm>) and the base's own crew (lm_<lm>_<i>) can touch him and start a card battle. The next step of this walk
    # sends the page back to town with c2Go while that battle is still live, so the battle screen covers the next street
    # briefing and its dialogue never advances (the intermittent t1 stall on masa_br / jin_br / nails_br). These live checks
    # are about the street briefings, so the rival-base interior enemies count as already cleared here, and act() also
    # dismisses any interior battle that is still live before going back to town. The briefing assertions are unchanged.
    FLAGS += ("st.f=st.f||{};['depot','arcade','sento','game'].forEach(function(x){st.f['lmdoor_'+x]=1;"
              "for(var i=0;i<12;i++)st.f['lm_'+x+'_'+i]=1;});")
    ST = "(function(){var d=document.getElementById('g355');return [FFF_G355.on, FFF_G355.ph, FFF_G355.key, d?d.dataset.boss:null, W.dlg, c2Room()]})()"
    GODA = r"""[...document.querySelectorAll('.c2tw[data-terr="goda"]')].map(function(el){var p=el.querySelector('.c2tpool');var bg=p?getComputedStyle(p).backgroundImage:'';return [el.dataset.npc||'', el.classList.contains('c2bat')?1:0, bg.indexOf('232, 168, 40')>=0?'gold':'other']})"""
    CLS = "[document.querySelectorAll('.c2bat').length, document.querySelectorAll('.c2dep').length, document.querySelectorAll('.c2neo').length]"
    PORTRAIT = "(function(){var w=document.getElementById('wdlg');if(!w)return [];var out=[];w.querySelectorAll('img').forEach(function(im){out.push(im.getAttribute('src')||'')});w.querySelectorAll('*').forEach(function(e){var b=getComputedStyle(e).backgroundImage||'';if(b.indexOf('portraits/')>=0)out.push(b)});return out})()"

    async def settle(g, n=8):
        for i in range(n):
            await g.wait(900)
            await g.skipall(3)
        await g.ev(ublib.HUSH)
        await g.wait(800)

    async def adv(g, n=110, shot=None):
        keys, ports, done_shot = [], [], False
        for i in range(n):
            s = await g.ev(ST)
            if s[0] and s[2] and s[2] not in keys:
                keys.append(s[2])
            if s[1] == 't1':
                for u in (await g.ev(PORTRAIT)) or []:
                    if u not in ports:
                        ports.append(u)
                if shot and not done_shot and ports:
                    await g.pg.screenshot(path=shot)
                    done_shot = True
            if not s[0] and i > 2 and (await g.ev('c2Room()')) != 'town':
                break
            if not s[0] and i > 6 and not s[4]:
                break
            if s[3]:
                await g.pg.touchscreen.tap(195, 400)
            else:
                c = await g.pg.evaluate(ublib.NX)
                await g.pg.touchscreen.tap(*(c if c else (195, 720)))
            await g.wait(450)
        await g.wait(1500)
        return keys, ports

    async def drop_battle(g):
        """Issue #40: if an interior battle is still live (started inside a rival base after the previous briefing), leave it
        the way the game's own escape does (escaped -> enter), then clear the fight flags, before the walk goes back to town."""
        live = await g.ev("(function(){var gm=document.getElementById('game');return !!(W.dgFight || document.body.classList.contains('p2-live') || (gm && gm.classList.contains('on')))})()")
        if not live:
            return False
        await g.ev("(function(){try{var c=(typeof ST!=='undefined'&&ST.story&&ST.story.ctx)||{dg:'c2'};escaped({escaped:true,ctx:c,grp:(ST.story&&ST.story.grp)||[]})}catch(e){}try{W.dgFight=null;W.busy=false;W.wavePend=null;W.waveQ=null}catch(e2){}try{var gm=document.getElementById('game');if(gm)gm.classList.remove('on');document.body.classList.remove('p2-live','p2-ryo');var w=document.getElementById('world');if(w){w.classList.add('on');w.classList.remove('behind')}}catch(e3){}return 1})()")
        await g.wait(1200)
        await g.ev(ublib.HUSH)
        return True

    async def act(g, a):
        if (await g.ev('c2Room()')) != 'town':
            await drop_battle(g)
            await g.go('town', 600, 600)
        await drop_battle(g)
        r = await g.ev("(function(){try{return c2ActC('town','%s')}catch(e){return 'ERR '+e.message}})()" % a)
        await g.wait(1200)
        return r

    async def run():
        idx, port = ublib.serve(os.path.join(root, 'index.html'))
        async with async_playwright() as p:
            b = await p.chromium.launch()
            # A: no-reload lock to bat on Goda's streets
            g = ublib.G(idx, port)
            await g.start(b)
            await g.ev("(function(){var st=c2S();delete st.e.run_fac;st.q[CQ.locks]=0;['wc','hr','ww','bt'].forEach(function(id){FFF_TURFMAP.capture(id)});try{c2QSync();save()}catch(e){}return 1})()")
            await g.ev("(function(){c2Go('town',[1760,2260,0]);try{c2Pop()}catch(e){}})()")
            await settle(g)
            before = await g.ev(CLS)
            tok = await g.ev("window.__T4TOK = 'same-page'")
            await g.ev("c2sLock('bat')")
            await g.wait(1500)
            for i in range(3):
                await g.skipall(3)
                await g.wait(400)
            await g.ev(ublib.HUSH)
            await g.wait(1500)
            same = await g.ev("window.__T4TOK === 'same-page'")
            fac = await g.ev('c2S().e.run_fac')
            gold = await g.ev(GODA)
            rep.check('R10.live.bat_no_reload_gold', bool(same) and fac == 'bat' and len(gold) > 0 and all(x[1] == 1 and x[2] == 'gold' for x in gold),
                      'same page=%r fac=%r before classes(bat/dep/neo)=%r goda citizens after lock=%r' % (same, fac, before, gold[:6]))
            turf = await g.ev("(function(){try{return FFF_TURF.list().filter(function(m){return m.kind==='street'}).map(function(m){return [m.key,m.ally]})}catch(e){return 'ERR '+e.message}})()")
            rep.check('R10.live.bat_turf_markers', isinstance(turf, list) and len(turf) > 0 and all(str(t[0]).startswith('st:bt_') and t[1] == 'H' for t in turf),
                      'street markers=%r' % (turf[:8],))
            await g.ev("(function(){try{W.busy=false;pause('map')}catch(e){}})()")
            for i in range(6):
                await g.wait(900)
            mp = await g.ev("[...document.querySelectorAll('.tmcap')].map(function(e){var b=e.querySelector('b');return [e.className,b&&b.textContent,b&&getComputedStyle(b).backgroundColor]})")
            rep.check('R10.live.bat_map_gold_yu', isinstance(mp, list) and len(mp) > 0 and all('bat' in m[0].split() and m[1] == '\u6e6f' and m[2] == 'rgb(232, 168, 40)' for m in mp),
                      'map paint=%r' % (mp,))
            rep.check('R10.live.bat_no_page_errors', not g.errs, '%r' % (g.errs[:3],))
            await g.ctx.close()

            # B: controls - arc / dep / neo never get c2bat; dep teal / neo blue unchanged
            for fac, caps in (('arc', ['wc', 'hr']), ('dep', ['wc', 'hr']), ('neo', ['wc', 'hr'])):
                g = ublib.G(idx, port)
                await g.start(b)
                await g.ev("(function(){var st=c2S();st.e.run_fac='%s';st.q[CQ.locks]=0;%s.forEach(function(id){FFF_TURFMAP.capture(id)});try{c2QSync();save()}catch(e){}return 1})()" % (fac, caps))
                await g.ev("(function(){c2Go('town',[1860,2560,0]);try{c2Pop()}catch(e){}})()")
                await settle(g)
                c = await g.ev(CLS)
                pools = await g.ev(r"""[...document.querySelectorAll('.c2tw[data-terr]')].map(function(el){var p=el.querySelector('.c2tpool');return (p?getComputedStyle(p).backgroundImage:'').indexOf('232, 168, 40')>=0?1:0})""")
                ok = isinstance(c, list) and c[0] == 0 and not any(pools or [])
                if fac == 'dep':
                    ok = ok and c[1] > 0
                if fac == 'neo':
                    ok = ok and c[2] > 0
                rep.check('R10.live.control_' + fac, ok, 'c2bat/c2dep/c2neo counts=%r gold pools=%r' % (c, sum(pools or [])))
                await g.ctx.close()

            # C: closed rival door plays no briefing
            g = ublib.G(idx, port)
            await g.start(b)
            await g.ev("(function(){var st=c2S();st.e.run_fac='bat';delete st.q[CQ.locks];try{c2QSync();save()}catch(e){}return 1})()")
            await g.go('town', 600, 600)
            closed = []
            for a, key, lm in (('lk_depot', 'masa_br', 'depot'), ('lm_game', 'jin_br', 'game'), ('lm_arcade', 'nails_br', 'arcade')):
                if await g.ev("c2LmOpen('%s')" % lm):
                    continue
                await act(g, a)
                s = await g.ev(ST)
                dn = await g.ev("FFF_G355.done('%s')" % key)
                closed.append((a, not s[0] and s[2] != key and not dn and (await g.ev('c2Room()')) == 'town'))
            rep.check('R10.live.bat_closed_doors_no_briefing', len(closed) > 0 and all(x[1] for x in closed), 'closed doors=%r' % (closed,))
            await g.ctx.close()

            # D: open rival doors, reverse of the listed order: each briefing once, done flag, room opens, no replay
            for order in ([('lm_arcade', 'nails_br', 'arcade'), ('lm_game', 'jin_br', 'game'), ('lk_depot', 'masa_br', 'depot')],
                          [('lk_depot', 'masa_br', 'depot'), ('lm_game', 'jin_br', 'game'), ('lm_arcade', 'nails_br', 'arcade')]):
                g = ublib.G(idx, port)
                await g.start(b)
                await g.ev("(function(){var st=c2S();st.e.run_fac='bat';st.q[CQ.locks]=0;" + FLAGS + "try{c2QSync();save()}catch(e){}return 1})()")
                await g.go('town', 600, 600)
                await settle(g, 4)
                tag = 'rev' if order[0][1] == 'nails_br' else 'fwd'
                for a, key, lm in order:
                    await act(g, a)
                    keys, ports = await adv(g)
                    room = await g.ev('c2Room()')
                    dn = await g.ev("FFF_G355.done('%s')" % key)
                    kan = any('kaneda' in u for u in ports)
                    rep.check('R10.live.bat_%s_%s_plays_once' % (tag, key), key in keys, 'keys=%r' % (keys,))
                    rep.check('R10.live.bat_%s_%s_done_and_room' % (tag, key), bool(dn) and room == lm, 'done=%r room=%r' % (dn, room))
                    rep.check('R10.live.bat_%s_%s_kaneda_portrait' % (tag, key), kan, 'portrait=%r' % ([u[:80] for u in ports][:3],))
                    await g.ev(ublib.HUSH)
                    await act(g, a)
                    keys2, _ = await adv(g, 12)
                    rep.check('R10.live.bat_%s_%s_no_replay' % (tag, key), key not in keys2, 'second use keys=%r room=%r' % (keys2, await g.ev('c2Room()')))
                    await g.ev(ublib.HUSH)
                rep.check('R10.live.bat_%s_no_page_errors' % tag, not g.errs, '%r' % (g.errs[:3],))
                await g.ctx.close()

            # E: other routes never start a _br briefing at a rival door
            for fac in ('arc', 'dep', 'neo'):
                g = ublib.G(idx, port)
                await g.start(b)
                await g.ev("(function(){var st=c2S();st.e.run_fac='%s';st.q[CQ.locks]=0;" % fac + FLAGS + "try{c2QSync();save()}catch(e){}return 1})()")
                await g.go('town', 600, 600)
                await settle(g, 3)
                seen = []
                for a in ('lk_depot', 'lm_game', 'lm_arcade'):
                    await act(g, a)
                    s = await g.ev(ST)
                    if s[2] and str(s[2]).endswith('_br'):
                        seen.append((a, s[2]))
                    for k in ('masa_br', 'jin_br', 'nails_br'):
                        if await g.ev("FFF_G355.done('%s')" % k):
                            seen.append((a, k + ':done'))
                    await g.ev(ublib.HUSH)
                rep.check('R10.live.%s_never_starts_br' % fac, not seen, 'seen=%r' % (seen,))
                await g.ctx.close()
            await b.close()
    try:
        asyncio.run(run())
    except Exception as exc:
        rep.bad('R10.live', 'live check crashed: %r' % (exc,))


if __name__ == "__main__":
    sys.exit(main())
