#!/usr/bin/env python3
"""RL-23: boss and sub-boss fighter visibility (GGD-571).

Plays the discovered boss and sub-boss fights (including Chapter 2 fights) through real
touch taps on hand cards, and samples the drawn player fighter every ~60 ms from battle start.
After every boss attack (and continuously while the fight runs) the fighter actually drawn on
stage must stay visible: the painted card-battle stand canvas (#p2Stand for Ryo, #p2aStand for
Aoi) with display not none, visibility visible, opacity > 0, a non-empty box inside the viewport,
and drawn pixels. Mizuno's Hand Blast 1 and Hand Blast 2 are required to occur and are checked
explicitly. Player HP is topped up between turns only; boss HP and mechanics are never changed.
"""
import argparse, asyncio, contextlib, io, json, os, re, subprocess, sys, tempfile, time
from pathlib import Path
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
RESET = """(function(){SAVE.dgRf={lib:1,art:1,cafe:1,field:1,gym:1,staff:1};var d=SAVE.dg||{};['lib','art','cafe','field','gym','staff'].forEach(function(k){if(d[k]){d[k].f={};d[k].rf={};}});return 1})()"""
VP = json.loads(os.environ.get('VP', '{"width": 390, "height": 844}'))

VIS = r"""(function(){
 var S=FFF_UI.ST,b=S.b; if(!b) return null;
 var aoi=S.me==='aoi', id=aoi?'p2aStand':'p2Stand';
 var cv=document.getElementById(id);
 var o={t:Math.round(performance.now()),me:S.me,id:id,live:document.body.classList.contains('p2-live'),
   turn:b.turn,busy:!!S.busy,anim:!!S.anim,phase:S.phase,n:b.n,over:!!b.over,hp:b.s[0].hp,
   log:(S.log||[]).length, mode:(aoi?(window.P2A_STAND&&P2A_STAND.state&&P2A_STAND.state()):(window.P2_STAND&&P2_STAND.state&&P2_STAND.state()))||null};
 if(!cv){o.why='no #'+id;o.ok=false;return o;}
 var cs=getComputedStyle(cv), op=1, hidden=false, q=cv;
 while(q&&q.nodeType===1){var c=getComputedStyle(q);op*=+c.opacity;if(c.display==='none')hidden='display';if(c.visibility==='hidden')hidden=hidden||'visibility';q=q.parentElement;}
 var r=cv.getBoundingClientRect(), W=innerWidth, H=innerHeight;
 var inVp=r.width>4&&r.height>4&&r.right>0&&r.bottom>0&&r.left<W&&r.top<H;
 var px=0;
 if(!hidden&&cv.width&&cv.height){try{var d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;for(var i=3;i<d.length;i+=16){if(d[i]>24)px++;}}catch(e){px=-1;}}
 o.display=cs.display;o.vis=cs.visibility;o.op=+op.toFixed(3);o.r=[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];
 o.px=px;
 o.ok=!hidden&&cs.visibility!=='hidden'&&op>0&&inVp&&px>20;
 if(!o.ok)o.why=(hidden||'')+(cs.visibility==='hidden'?' visibility':'')+(op<=0?' opacity':'')+(!inVp?' outside':'')+(px<=20?' blank':'');
 var pf=document.getElementById('pFig');
 if(!o.live&&pf){var pc=getComputedStyle(pf);o.ok=o.ok||(pc.visibility!=='hidden'&&pc.display!=='none');}
 return o;})()"""

ST = "(function(){var S=FFF_UI.ST,b=S.b;return b?{turn:b.turn,busy:!!S.busy,anim:!!S.anim,phase:S.phase,n:b.n,over:!!b.over,hp:b.s[0].hp,foe:b.s[1].hp}:null})()"
LOG = "(FFF_UI.ST.log||[]).map(function(x){return String(x).replace(/<[^>]*>/g,'')})"

# Register every new sub-boss/boss here: stage entry, battle trigger, game fight id,
# signature attacks (log text), and the mechanic element to tap.
STAGES = {
    'mizuno': ("libGo('archive');1", "(function(){if(W.dlg||W.libPend||W._libBossPend)return 'already started on arrival';W.cool=0;libBoss();return 'libBoss'})()"),
    'mai': ("artGo('stage');1", "(function(){if(W.dlg||W.libPend||W._artBossPend)return 'already started on arrival';W.cool=0;artBoss();return 'artBoss'})()"),
    'kurata': ("cafGo('dining');1", "(function(){if(W.dlg||W._cafBossPend)return 'already started on arrival';W.cool=0;cafBoss();return 'cafBoss'})()"),
    'bando': ("(function(){SAVE.mb=SAVE.mb||{};SAVE.mb.mb_field=0;var S=fldS();S.e.entry=1;S.e.surprise=1;S.e.track=1;S.e.crash=1;S.e.bond=1;FLD_SLOTS.forEach(function(k){S.sl[k]=1});save();fldGo('track');return 1})()", "(function(){if(FFF_UI.ST.inGame||W.dlg||W.libPend||W.fldBossT)return 'already started on arrival';W.cool=0;W.fldBossT=0;fldBoss({direct:1});return 'fldBoss'})()"),
    'gouki': ("(function(a){var B=STORY.bond(SAVE);B.path='fierce';B.lock=1;B.picks=B.picks||{};delete B.picks.dg_gouki;delete B.picks.gk_stands;B.px=520;SAVE.gkBC=null;SAVE.gkSaved=null;var l=0;while(STORY.bondLv(SAVE)<5&&l<400){B.px=(B.px|0)+50;l++}SAVE.gouki=0;SAVE.ch1=0;SAVE.gkR2=0;SAVE.gkPh=0;SAVE.gkRevives=0;var S=gymS();GYM_SEALS.forEach(function(k){S.sl[k]=1});S.e.press=1;save();root.FFF_BOND='fierce';root.FFF_NO_VC=1;gymGo('arena');return 1})(1)",
              "(function(){if(FFF_UI.ST.inGame||W.dlg||W.gymBossBusy||W.gkCine||W.gkCineArm)return 'already started on arrival';W.gymBossBusy=0;W.cool=0;gymBoss();return 'gymBoss'})()"),
}
# Gōki's finale adds every unbeaten Chapter 1 sub-boss as a relay partner.
# The Gōki driver verifies that all four are present and monitors the hero throughout their attacks.
JOINT_COVERAGE = {
    'mb_field_j':'gouki', 'mb_cafe_j':'gouki', 'mb_art_j':'gouki', 'mb_lib_j':'gouki',
}

# Fights that use the shared card-battle launcher. Setup opens the encounter; every action is a real card tap.
GENERIC = {
    'hall_mon': ("", "['hall_mon']", "{dg:'art',dgk:'hallb_mon',mini:'hall_mon',keepLead:1}"),
    'mb2_arcade': ("", "['mb2_arcade']", "{dg:'c2',dgk:'lm_arcade_boss',mini:'mb2_arcade',c2lm:'arcade'}"),
    'mb2_game': ("", "['mb2_game']", "{dg:'c2',dgk:'lm_game_boss',mini:'mb2_game',c2lm:'game'}"),
    'mb2_sento': ("", "['mb2_sento']", "{dg:'c2',dgk:'lm_sento_boss',mini:'mb2_sento',c2lm:'sento'}"),
    'mb2_depot': ("", "['mb2_depot']", "{dg:'c2',dgk:'lm_depot_boss',mini:'mb2_depot',c2lm:'depot'}"),
    'c2_boss': ("", "['c2_boss']", "{dg:'c2',dgk:'lm_roof_boss',mini:'c2_boss',c2lm:'roof',c2boss:1}"),
    'c2_doorman': ("", "['c2_doorman']", "{dg:'c2',dgk:'nq_d_0',mini:'c2_doorman'}"),
    'nq_kaji': ("s2LtFoe('nq_kaji','Kaji','Funayado lookout');", "['nq_kaji']", "{dg:'c2',dgk:'s2_lk_0',mini:'nq_kaji'}"),
    'nq_sada': ("s2LtFoe('nq_sada','Sada','Quay garage dispatch');", "['nq_sada']", "{dg:'c2',mini:'nq_sada'}"),
    'chinpira1': ("", "['chinpira1']", "{dg:'c2',dgk:'ck6',mini:'chinpira1'}"),
    'n13flip': ("", "['n13flip']", "{dg:'c2',dgk:'ca_hold_flip',mini:'n13flip'}"),
    # Ban's regular rematch returns control after his attacks; the first alley encounter is a scripted loss.
    'enforcer': ("v640EnforcerFoe(2);", "['enforcer']", "{dg:'c2',dgk:'banre',flv:8,mini:'enforcer',c2ban:1}"),
    'gw_tsuge': ("if(root.GW&&GW.castInit)GW.castInit();", "['gw_tsuge']", "{dg:'c2',mini:'gw_tsuge'}"),
}

FIGHT_IDS = {
    'mizuno':'mb_lib', 'mai':'mb_art', 'kurata':'mb_cafe', 'bando':'mb_field', 'gouki':'gouki',
}
MECHANICS = {
    'mizuno':'#mizCrack', 'mai':'#maiCanvas', 'kurata':'#kurCart',
    'bando':'#banRunnerWrap', 'gouki':'#gkArmL, #gkArmR, #gkBossHitbox',
}
# Signature attacks that must occur during real card play: (name, log text or event: prefix).
ATTACKS = {
    'mizuno': [('Hand Blast', 'Hand Blast'), ('Spirit Surge', 'Spirit Surge')],
    'mai': [('Brushstroke Sweep', 'Brushstroke Sweep')],
    'kurata': [('tray counter', 'Serving Tray counter'), ('AYCE', 'All-You-Can-Eat')],
    'bando': [('regular tackle', 'event:bando:regular:tackle'), ('anchor blitz', 'event:bando:blitz:hit:')],
    'gouki': [('Knuckle Slam', 'event:gouki:atk:knuckle_slam:')],
}


# ---------------------------------------------------------------- RL-23 static scan and discovery
import bisect

STAND_NAME = r'P2A?_STAND'
_LEX = re.compile(r"""/\*[\s\S]*?\*/|//[^\n]*|"[^"\\\n]*(?:\\.[^"\\\n]*)*"|'[^'\\\n]*(?:\\.[^'\\\n]*)*'""")
QUOTES = ('"', "'", chr(96))

def game_sources(site):
    """index.html plus every chapter script and every local game script it loads."""
    found = {}
    def add(rel):
        rel = rel.split('?', 1)[0].split('#', 1)[0]
        if re.match(r'^[a-z]+:', rel, re.I) or rel.startswith('//'):
            return
        rel = os.path.normpath(rel.lstrip('/'))
        if rel.startswith('..') or rel in found:
            return
        path = os.path.join(site, rel)
        if os.path.isfile(path):
            with open(path, encoding='utf-8', errors='replace') as f:
                found[rel] = f.read()
    add('index.html')
    for sub in ('chapters', 'world', 'roster', 'chase', 'silintro'):
        base = os.path.join(site, sub)
        if os.path.isdir(base):
            for dp, dns, fns in os.walk(base):
                dns[:] = sorted(d for d in dns if not d.startswith('.'))
                for fn in sorted(fns):
                    if fn.endswith(('.js', '.mjs')):
                        add(os.path.relpath(os.path.join(dp, fn), site))
    for fn in sorted(os.listdir(site)):
        if fn.endswith(('.js', '.mjs')):
            add(fn)
    done = set()
    while True:
        pending = [k for k in found if k not in done]
        if not pending:
            break
        for k in pending:
            done.add(k)
            for m in re.finditer(r"""<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']|(?:\.src\s*=\s*|import\s*\(\s*|from\s+|import\s+)["']([^"']+\.m?js(?:\?[^"']*)?)["']""", found[k], re.I):
                ref = m.group(1) or m.group(2)
                cand = ref if ref.startswith('/') else os.path.join(os.path.dirname(k), ref)
                add(cand if os.path.isfile(os.path.join(site, cand.lstrip('/'))) else ref)
    return found


def strip_js_comments(src):
    out, last = [], 0
    for m in _LEX.finditer(src):
        v = m.group(0)
        if v.startswith('/*') or v.startswith('//'):
            out.append(src[last:m.start()])
            out.append(re.sub(r'[^\n]', ' ', v))
            last = m.end()
    out.append(src[last:])
    return ''.join(out)


def balanced(src, pos, limit=None):
    """End index (exclusive) of a bracketed expression starting at pos."""
    if pos < 0 or pos >= len(src) or src[pos] not in '([{':
        return -1
    stack = []
    end = len(src) if limit is None else min(len(src), pos + limit)
    i = pos
    pairs = {'(': ')', '[': ']', '{': '}'}
    while i < end:
        c = src[i]
        if c in QUOTES:
            q = c
            i += 1
            while i < end and src[i] != q:
                if src[i] == chr(92):
                    i += 1
                i += 1
        elif c in pairs:
            stack.append(pairs[c])
        elif c in ')]}':
            if not stack or stack[-1] != c:
                return -1
            stack.pop()
            if not stack:
                return i + 1
        i += 1
    return -1


def split_top(body):
    parts, stack, start, i = [], [], 0, 0
    while i < len(body):
        c = body[i]
        if c in QUOTES:
            q = c
            i += 1
            while i < len(body) and body[i] != q:
                if body[i] == chr(92):
                    i += 1
                i += 1
        elif c in '([{':
            stack.append(c)
        elif c in ')]}':
            if stack:
                stack.pop()
        elif c == ',' and not stack:
            parts.append(body[start:i].strip())
            start = i + 1
        i += 1
    if body[start:].strip():
        parts.append(body[start:i].strip())
    return [p for p in parts if p]


def unquote(v):
    v = v.strip()
    if len(v) >= 2 and v[0] == v[-1] and v[0] in QUOTES:
        return v[1:-1]
    return v


def engine_ranges(raw):
    """Low-level live animation dispatchers; every pose they start is anchored to #pFig."""
    ranges = []
    for m in re.finditer(r'/\* --- p2battle/(p2_live|p2_aoi_live)\.js --- \*/', raw):
        nxt = re.search(r'/\* --- p2battle/[\w.-]+\.js --- \*/', raw[m.end():m.end()+30000])
        end = m.end() + nxt.start() if nxt else min(len(raw), m.end()+30000)
        block = raw[m.start():end]
        if not re.search(r"""function\s+fig\s*\(\s*\)\s*\{\s*return\s+document\.getElementById\(\s*['"]pFig['"]\s*\)""", block):
            continue
        for g in re.finditer(r'function\s+go\s*\(\s*m\s*,\s*off\s*\)\s*\{', block):
            op = m.start() + g.end() - 1
            en = balanced(raw, op, 2000)
            body = raw[op:en]
            if en > 0 and re.search(r'var\s+f\s*=\s*fig\(\)', body):
                for call in re.finditer(r"""root\.P2A?_STAND\.start\(\s*m\s*,\s*f\s*,\s*off\s*\|\|\s*0\s*\)""", body):
                    ranges.append((op + call.start(), op + call.end()))
    return ranges


HERO_TARGET = re.compile(r"""figOf\s*\(\s*0\s*\)|figP|pFig|p2a?Stand|sideEl\s*\(\s*0\s*\)|\bfP\b""", re.I)
HURT_LITERAL = re.compile(r"""['"\x60]hurt['"\x60]""")
IDENT = r'[A-Za-z_$][\w$]*'


def scan_hurt(sources):
    fails = []
    for fn, raw in sources.items():
        if 'hurt' not in raw and not re.search(STAND_NAME, raw):
            continue
        src = strip_js_comments(raw)
        allowed = []
        if fn == 'index.html':
            hs = list(re.finditer(r'\bfunction\s+bossHeroHurt\s*\([^)]*\)\s*\{', src))
            if len(hs) == 1:
                h = hs[0]
                en = balanced(src, h.end()-1, 20000)
                body = src[h.start():en]
                if en > 0 and re.search(r"""var\s+pf\s*=\s*document\.getElementById\(\s*['"]pFig['"]\s*\)""", body):
                    # Exempt only the approved calls on #pFig, not arbitrary edits inside the helper.
                    for c in re.finditer(r"""root\.P2A?_STAND\.start\(\s*'hurt'\s*,\s*pf\s*,\s*off\s*\)""", body):
                        allowed.append((h.start()+c.start(), h.start()+c.end()))
            allowed.extend(engine_ranges(raw))
        line_starts = [0] + [m.end() for m in re.finditer('\n', raw)]

        def report(pos, text):
            if any(a <= pos < b for a, b in allowed):
                return
            ln = bisect.bisect_right(line_starts, pos)
            msg = "%s:%d: direct hero hurt start outside bossHeroHurt(): %s" % (
                fn, ln, re.sub(r'\s+', ' ', text).strip()[:220])
            if msg not in fails:
                fails.append(msg)

        aliases = {'P2_STAND', 'P2A_STAND'}
        for _ in range(3):
            changed = False
            names = '|'.join(re.escape(x) for x in sorted(aliases))
            for hit in re.finditer(r'\b(?:%s)\b' % names, src):
                lo = max(0, hit.start()-180)
                seg = src[lo:min(len(src), hit.end()+180)]
                for m in re.finditer(r"""(?<![\w$.])([A-Za-z_$][\w$]*)\s*=(?!=)\s*([^;\n]+)""", seg):
                    name = m.group(1)
                    parts = split_top(m.group(2))
                    expr = parts[0] if parts else ''
                    direct = re.fullmatch(r"""(?:[\w$]+\s*(?:\?\.|\.)\s*)*(?:%s)(?:\s*\|\|\s*(?:[\w$]+\s*\.\s*)*(?:%s))*""" % (names, names), expr)
                    ternary = '?' in expr and ':' in expr and re.search(r'\b(?:%s)\b' % names, expr) and not re.search(r'(?:%s)\s*(?:\.|\[)' % names, expr)
                    if (direct or ternary) and name not in aliases:
                        aliases.add(name)
                        changed = True
            if not changed:
                break

        names = '|'.join(re.escape(x) for x in sorted(aliases))
        stand_ref = r"""(?:\b(?:%s)\b|(?:root|window|globalThis|self)\s*\[\s*['"]P2A?_STAND['"]\s*\])""" % names
        method = r"""(?:\s*(?:\?\.|\.)\s*start\b|\s*(?:\?\.)?\s*\[\s*['"]start['"]\s*\])"""

        def args_at(op):
            en = balanced(src, op, 4000)
            if en < 0:
                return [], op + 1
            return split_top(src[op+1:en-1]), en

        def recent_assignment(var, pos):
            window = src[max(0, pos-1200):pos]
            aa = list(re.finditer(r'(?<![\w$.])' + re.escape(var) + r'\s*=(?!=)\s*([^;\n,]+)', window))
            return aa[-1].group(1) if aa else ''

        def is_hurt(expr, pos):
            e = expr.strip()
            if HURT_LITERAL.search(e):
                return True
            if re.fullmatch(IDENT, e):
                return bool(HURT_LITERAL.search(recent_assignment(e, pos)))
            return False

        def hero_target(expr, pos):
            e = expr.strip()
            if HERO_TARGET.search(e):
                return True
            if re.fullmatch(IDENT, e):
                return bool(HERO_TARGET.search(recent_assignment(e, pos)))
            return False

        seen = set()
        call_rx = re.compile(stand_ref + method + r"""(?P<indirect>\s*\.\s*(?:call|apply|bind))?\s*(?:\?\.)?\s*\(""")
        for m in call_rx.finditer(src):
            op = m.end()-1
            args, en = args_at(op)
            seen.add(op)
            ind = (m.group('indirect') or '').strip()
            if ind.endswith('call') or ind.endswith('bind'):
                args = args[1:]
                if ind.endswith('bind') and not args:
                    report(m.start(), src[m.start():en])
                    continue
            elif ind.endswith('apply') and len(args) > 1:
                args = split_top(args[1].strip()[1:-1])
            if not args:
                continue
            if is_hurt(args[0], m.start()):
                report(m.start(), src[m.start():en])
            elif len(args) > 1 and not re.fullmatch(r"""['"\x60][^'"\x60]+['"\x60]""", args[0]) and hero_target(args[1], m.start()):
                report(m.start(), src[m.start():en])
            elif len(args) > 1 and re.search(r'figOf\s*\(\s*0\s*\)|ST\.figP', args[1]):
                report(m.start(), src[m.start():en])

        # Parenthesized receiver: (ST.me === 'aoi' ? P2A_STAND : P2_STAND).start(...)
        for m in re.finditer(r'\)' + method + r'\s*\(', src):
            receiver = src[max(0, m.start()-200):m.start()].rsplit('(', 1)[-1]
            op = m.end()-1
            if op not in seen and re.search(stand_ref, receiver):
                args, en = args_at(op)
                seen.add(op)
                if args and is_hurt(args[0], m.start()):
                    report(m.start(), src[m.start():en])

        # Equivalent starts through another receiver.
        generic = re.compile(r"""(?:\.|\?\.)\s*start\s*(?:\?\.)?\s*\(|\[\s*['"]start['"]\s*\]\s*\(|(?<![\w$.])start\s*\(""")
        for m in generic.finditer(src):
            op = m.end()-1
            if op in seen or re.search(r'function\s*$', src[max(0,m.start()-12):m.start()]):
                continue
            peek = src[op+1:op+300]
            if 'hurt' not in peek and not re.search(r'figOf\s*\(\s*0|figP', peek):
                continue
            args, en = args_at(op)
            if len(args) > 1 and is_hurt(args[0], m.start()) and hero_target(args[1], m.start()):
                report(m.start(), src[m.start():en])

        # Extracted start methods.
        extracted = set()
        for m in re.finditer(r"""\b([A-Za-z_$][\w$]*)\s*=\s*""" + stand_ref + method, src):
            if not re.match(r'\s*\(', src[m.end():m.end()+12]):
                extracted.add(m.group(1))
        for m in re.finditer(r"""(?:var|let|const)\s*\{([^}]*\bstart\b[^}]*)\}\s*=\s*""" + stand_ref, src):
            for p in m.group(1).split(','):
                bits = [x.strip() for x in p.split(':')]
                if bits and bits[0] == 'start':
                    extracted.add(bits[-1])
        for name in extracted:
            for m in re.finditer(r'\b' + re.escape(name) + r'\s*(?:\.\s*(?:call|apply))?\s*\(', src):
                args, en = args_at(m.end()-1)
                if any(HURT_LITERAL.search(x) for x in args):
                    report(m.start(), src[m.start():en])
        for m in re.finditer(r'Reflect\s*\.\s*apply\s*\(', src):
            args, en = args_at(m.end()-1)
            if len(args) >= 3 and re.search(stand_ref, args[0]) and HURT_LITERAL.search(args[2]):
                report(m.start(), src[m.start():en])
        # ---- Alias and destructuring analysis (RL-23).
        # Track aliases of the hero stand objects and every extracted reference to their start method.
        ID = r'[A-Za-z_$][\w$]*'
        obj_alias = set(aliases) | {'P2_STAND', 'P2A_STAND'}
        fn_alias = {}

        def read_expr(pos):
            depth, i = 0, pos
            while i < len(src) and i < pos + 1500:
                ch = src[i]
                if ch in QUOTES:
                    q = ch
                    i += 1
                    while i < len(src) and src[i] != q:
                        if src[i] == chr(92):
                            i += 1
                        i += 1
                elif ch in '([{':
                    depth += 1
                elif ch in ')]}':
                    if depth == 0:
                        break
                    depth -= 1
                elif depth == 0:
                    if ch in ';,':
                        break
                    if ch == '\n':
                        prev = src[pos:i].rstrip()
                        nxt = src[i:i+200].lstrip()[:2]
                        if not (prev.endswith(('=', '&', '|', '?', ':', '.', '(')) or nxt.startswith(('.', '?', '&&', '||', ':'))):
                            break
                i += 1
            return src[pos:i].strip(), i

        def alt(xs):
            return '|'.join(re.escape(x) for x in sorted(xs, key=lambda z: (-len(z), z)))

        extra_cache = [None, ()]
        def extra_names():
            key = (len(obj_alias), len(fn_alias))
            if extra_cache[0] != key:
                extra_cache[1] = tuple((obj_alias | set(fn_alias)) - {'P2_STAND','P2A_STAND'})
                extra_cache[0] = key
            return extra_cache[1]

        def unwrap(expr):
            e = expr.strip()
            while e.startswith('(') and balanced(e, 0) == len(e):
                e = e[1:-1].strip()
            return e

        def obj_pattern():
            return (r"""(?:(?<![\w$])(?:%s)(?![\w$])|\[\s*['"\x60]P2A?_STAND['"\x60]\s*\])""" % alt(obj_alias))

        START_ACCESS = r"""(?:\s*\??\.\s*start(?![\w$])|\s*(?:\?\.)?\s*\[\s*['"\x60]start['"\x60]\s*\])"""

        kind_cache = {}

        def top_split(e, operators):
            """Split an expression only at top-level operators."""
            parts, last, depth, i = [], 0, 0, 0
            markers = []
            while i < len(e):
                ch = e[i]
                if ch in QUOTES:
                    q = ch
                    i += 1
                    while i < len(e) and e[i] != q:
                        i += 2 if e[i] == chr(92) else 1
                    i += 1
                    continue
                if ch in '([{':
                    depth += 1
                elif ch in ')]}':
                    depth -= 1
                elif depth == 0:
                    found = None
                    for op0 in operators:
                        if e.startswith(op0, i):
                            if op0 == '?' and e[i:i+2] in ('?.', '??') and e[i:i+3] != '??.':
                                continue
                            found = op0
                            break
                    if found:
                        parts.append(e[last:i].strip())
                        markers.append(found)
                        i += len(found)
                        last = i
                        continue
                i += 1
            parts.append(e[last:].strip())
            return parts, markers

        def kind_of(expr):
            key = (expr, len(obj_alias), len(fn_alias))
            if key not in kind_cache:
                kind_cache[key] = kind_of_uncached(expr)
            return kind_cache[key]

        def combine(branches):
            kinds = [kind_of(b) for b in branches if b.strip()]
            if 'fn' in kinds:
                return 'fn'
            if 'obj' in kinds:
                return 'obj'
            return None

        def kind_of_uncached(expr):
            """Return 'obj', 'fn' or None for a hero stand object or its start method."""
            e = unwrap(expr)
            if not e:
                return None
            if 'P2_STAND' not in e and 'P2A_STAND' not in e and not any(x in e for x in extra_names()):
                return None

            parts, marks = top_split(e, ['?', ':'])
            if '?' in marks:
                qi = marks.index('?')
                if ':' in marks[qi+1:]:
                    ci = marks.index(':', qi+1)
                    return combine([':'.join(parts[qi+1:ci+1]), ':'.join(parts[ci+1:])])

            parts, marks = top_split(e, ['||', '??'])
            if marks:
                return combine(parts)
            parts, marks = top_split(e, ['&&'])
            if marks:
                # The last operand is the value when all preceding operands are truthy.
                return kind_of(parts[-1])

            prefix = r'(?:%s\s*(?:\??\.)\s*)*' % ID
            if re.fullmatch(prefix + obj_pattern(), e):
                return 'obj'
            if e in fn_alias:
                return 'fn'

            bm = re.fullmatch(r'([\s\S]+?)\s*\.\s*bind\s*\([\s\S]*\)', e)
            if bm:
                return 'fn' if kind_of(bm.group(1)) == 'fn' else None

            if 'start' in e:
                sm = re.search(START_ACCESS + r'\s*$', e)
                if sm:
                    base = unwrap(e[:sm.start()])
                    if base and kind_of(base) == 'obj':
                        return 'fn'

            rm = re.fullmatch(r'(?:Reflect\s*\.\s*get|Object\s*\.\s*getOwnPropertyDescriptor)\s*\(([\s\S]*)\)(?:\s*\.\s*value)?', e)
            if rm:
                aa = split_top(rm.group(1))
                if len(aa) >= 2 and kind_of(aa[0]) == 'obj' and unquote(aa[1]) == 'start':
                    return 'fn'
            return None

        def opening_brace(close):
            depth = 0
            i = close
            while i >= 0 and close - i < 1500:
                if src[i] == '}':
                    depth += 1
                elif src[i] == '{':
                    depth -= 1
                    if depth == 0:
                        return i
                i -= 1
            return -1

        destructures = []
        if re.search(STAND_NAME, src):
            for dm in re.finditer(r'\}\s*=(?![=>])', src):
                close0 = dm.start()
                op0 = opening_brace(close0)
                if op0 < 0:
                    continue
                pattern = src[op0+1:close0]
                if 'P2_STAND' in pattern or 'P2A_STAND' in pattern or 'start' in pattern or '...' in pattern:
                    rhs, end0 = read_expr(dm.end())
                    destructures.append((op0, close0, pattern, rhs, end0))

        extractions = []

        def add_fn(name, pos, text):
            changed = False
            if name and name not in fn_alias:
                fn_alias[name] = pos
                changed = True
            item = (pos, text)
            if item not in extractions:
                extractions.append(item)
            return changed

        def bind_pattern(pattern, kind, pos, text):
            changed = False
            for part in split_top(pattern):
                part = part.strip()
                if not part:
                    continue
                rest = part.startswith('...')
                if rest:
                    part = part[3:].strip()
                    if re.fullmatch(ID, part) and kind == 'obj':
                        if part not in obj_alias:
                            obj_alias.add(part); changed = True
                    continue
                # Strip default value, without splitting a nested pattern.
                key, target = None, None
                if ':' in part:
                    key, target = part.split(':', 1)
                    key, target = key.strip(), target.strip()
                else:
                    key = part.split('=', 1)[0].strip()
                    target = part.strip()
                key = unquote(key)
                if key.startswith('[') and key.endswith(']'):
                    key = unquote(key[1:-1])
                next_kind = None
                if kind == 'global':
                    if key in ('P2_STAND', 'P2A_STAND'):
                        next_kind = 'obj'
                elif kind == 'obj':
                    if key == 'start':
                        next_kind = 'fn'
                if not next_kind:
                    continue
                if target.startswith('{'):
                    en0 = balanced(target, 0)
                    if en0 > 0:
                        changed = bind_pattern(target[1:en0-1], next_kind, pos, text) or changed
                        if next_kind == 'fn':
                            changed = add_fn('', pos, text) or changed
                    continue
                name = target.split('=', 1)[0].strip()
                if next_kind == 'fn':
                    changed = add_fn(name if re.fullmatch(ID, name) else '', pos, text) or changed
                elif re.fullmatch(ID, name) and name not in obj_alias:
                    obj_alias.add(name)
                    changed = True
            return changed

        def pattern_source(rhs):
            k = kind_of(rhs)
            if k:
                return k
            e = unwrap(rhs)
            if re.fullmatch(r'(?:window|root|globalThis|self)', e):
                return 'global'
            return None

        # Only revisit assignments whose right-hand side contains a relevant identifier.
        if re.search(STAND_NAME, src):
            for iteration in range(12):
                changed = False
                relevant = re.compile(obj_pattern() + ((r'|(?<![\w$])(?:%s)(?![\w$])' % alt(fn_alias)) if fn_alias else ''))
                candidate_positions = [m.start() for m in relevant.finditer(src)]
                for p0 in candidate_positions:
                    # Walk back to the assignment operator on this expression.
                    lo = max(0, p0 - 300)
                    before = src[lo:p0]
                    cut = max(before.rfind(';'), before.rfind('{'), before.rfind('}'))
                    before = before[cut+1:]
                    ams = list(re.finditer(r'(?<![\w$])(' + ID + r')\s*=(?![=>])', before))
                    if not ams:
                        continue
                    am = ams[-1]
                    name = am.group(1)
                    start0 = lo + cut + 1 + am.end()
                    rhs, end0 = read_expr(start0)
                    if start0 > p0 or end0 < p0:
                        continue
                    k = kind_of(rhs)
                    # Property assignments such as holder.x = root.P2_STAND escape simple tracking.
                    prop = src[max(0, lo + cut + 1 + am.start()-1):lo + cut + 1 + am.start()] == '.'
                    if k == 'obj':
                        if name not in obj_alias:
                            obj_alias.add(name)
                            changed = True
                    elif k == 'fn':
                        changed = add_fn(name, lo + cut + 1 + am.start(), src[lo+cut+1+am.start():end0]) or changed

                for op0, close0, pattern, rhs, end0 in destructures:
                    if 'P2_STAND' not in pattern and 'P2A_STAND' not in pattern and 'start' not in pattern and '...' not in pattern:
                        continue
                    k = pattern_source(rhs)
                    if k:
                        changed = bind_pattern(pattern, k, op0, src[op0:end0]) or changed
                if not changed:
                    break

            # Function/arrow parameter destructuring: function f({start: h} = root.P2_STAND)
            # and default parameters are handled by the assignment collector above.

            # Report every extracted start method, including ones passed onward instead of being called locally.
            for pos0, text0 in extractions:
                report(pos0, text0)

            alias_use_cache = {}
            def unrelated_alias(rm):
                """A short alias such as PS can be reused by unrelated local variables elsewhere."""
                am0 = re.match(ID, rm.group(0)) if not rm.group(0).startswith('[') else None
                if not am0:
                    return False
                name = am0.group(0)
                if name in ('P2_STAND', 'P2A_STAND'):
                    return False
                if name not in alias_use_cache:
                    recs = []
                    for q in re.finditer(r'(?<![\w$.])' + re.escape(name) + r'\s*=(?![=>])', src):
                        value, _ = read_expr(q.end())
                        recs.append((q.start(), kind_of(value)))
                    # Include destructured alias bindings.
                    for opd, _, pattern, rhs_d, _ in destructures:
                        if re.search(r'(?<![\w$])' + re.escape(name) + r'(?![\w$])', pattern):
                            if pattern_source(rhs_d) in ('obj', 'global'):
                                recs.append((opd, 'obj'))
                    recs.sort(key=lambda x: x[0])
                    alias_use_cache[name] = recs
                recs = alias_use_cache[name]
                idx = bisect.bisect_right([x[0] for x in recs], rm.start()) - 1
                return idx >= 0 and recs[idx][1] is None

            # Any reference to a start method on a known stand receiver must be an immediate call.
            receiver_rx = re.compile(obj_pattern() + START_ACCESS)
            for rm in receiver_rx.finditer(src):
                if unrelated_alias(rm):
                    continue
                tail = src[rm.end():rm.end()+200]
                if re.match(r'\s*(?:\?\.)?\s*\(', tail):
                    continue
                indirect = re.match(r'\s*\.\s*(call|apply)\s*\(', tail)
                if indirect:
                    op1 = rm.end() + indirect.end() - 1
                    aa, ee = args_at(op1)
                    if indirect.group(1) == 'call':
                        passed = aa[1:]
                    else:
                        passed = split_top(aa[1].strip()[1:-1]) if len(aa) > 1 and aa[1].strip().startswith('[') else []
                    if passed and re.fullmatch(r"""['"\x60](?!hurt['"\x60])[^'"\x60]+['"\x60]""", passed[0]):
                        continue
                    report(rm.start(), src[rm.start():ee])
                    continue
                report(rm.start(), src[rm.start():rm.end()])

            # Parenthesized receiver whose method is extracted: (a ? P2A_STAND : P2_STAND).start
            for rm in re.finditer(r'\)' + START_ACCESS, src):
                tail = src[rm.end():rm.end()+80]
                if re.match(r'\s*(?:\?\.)?\s*\(|\s*\.\s*(?:call|apply)\s*\(', tail):
                    continue
                depth, j = 0, rm.start()
                while j >= 0 and rm.start()-j < 500:
                    if src[j] == ')':
                        depth += 1
                    elif src[j] == '(':
                        depth -= 1
                        if depth == 0:
                            break
                    j -= 1
                if j >= 0 and kind_of(src[j:rm.start()+1]) == 'obj':
                    report(j, src[j:rm.end()])

            # Computed property access can select start dynamically.
            for rm in re.finditer(obj_pattern() + r"""\s*(?:\?\.)?\s*\[""", src):
                op1 = rm.end()-1
                if unrelated_alias(rm):
                    continue
                en1 = balanced(src, op1, 500)
                if en1 > 0:
                    key = src[op1+1:en1-1].strip()
                    if not (literal(key) and re.fullmatch(r"""['"\x60][^'"\x60]+['"\x60]""", key)):
                        report(rm.start(), src[rm.start():en1])

            # Dynamic calls through a known stand: the first argument may be 'hurt'.
            for rm in re.finditer(obj_pattern() + START_ACCESS + r'\s*(?:\?\.)?\s*\(', src):
                if unrelated_alias(rm):
                    continue
                op1 = rm.end()-1
                aa, ee = args_at(op1)
                if aa and (is_hurt(aa[0], rm.start()) or aa[0].startswith('...')):
                    report(rm.start(), src[rm.start():ee])
                elif len(aa) > 1 and not re.fullmatch(r"""['"\x60][^'"\x60]+['"\x60]""", aa[0]) and hero_target(aa[1], rm.start()):
                    # The approved low-level engine dispatchers are exempt through engine_ranges().
                    report(rm.start(), src[rm.start():ee])
    return fails


# Registry name -> kind. Registry keys are the game's fight ids unless noted.
ID_REGISTRIES = {
    'BOSS_TRACK':'object', 'SB_BOSS':'object', 'SB_BOSS1':'object',
    'FINAL_BOSS_IDS':'object', 'BOSS_MINI_IDS':'object', 'C2_FOE_BOSS':'array',
    'BOSS_P1_INTRO':'object', 'BOSS_P1_ACT':'object', 'MINIS':'records',
    'SUBBOSS_TRASH':'object', 'SUBBOSS_DEFEAT':'object', 'SUBBOSS_REPLY':'object',
    'CH1_TAKEN_BOSS':'object', 'CH1_BOSS_ROOMS':'rooms', 'CH2_BOSS_ROOMS':'rooms',
}
REQUIRED_REGISTRIES = ['BOSS_TRACK','FINAL_BOSS_IDS','BOSS_MINI_IDS','CH1_BOSS_ROOMS','CH2_BOSS_ROOMS']

# Boss art tables already used by the game. New boss art tables must be attached to a fight
# either by declaring the fight id on the table or by mapping the table here.
ART_TABLES = {
    'MIZ_ART':'mb_lib', 'MAI_ART':'mb_art', 'KUR_ART':'mb_cafe',
    'BAN_ART':'mb_field', 'GK_ART':'gouki', 'MASA_ART':'mb2_depot',
}
NON_BOSS_ART = {
    'RYO_CARD_ART':'Ryo card artwork',
    'FFF_CARD_ART':'shared card artwork',
    'GKEND_ART':'Gōki ending artwork loaded after the fight',
    'KN_ART':'student overworld artwork',
    'LIB_ART':'Library overworld residents',
    'CK2_ART':'Club Kitsune room artwork',
    'N13U_ART':'Chapter 2 location artwork',
    'FFF_MDEP_ART':'depot room artwork',
    'JR_ART':'Chapter 2 shared character artwork',
    'SIT_ART':'seated character poses',
    'GW_ART':'Central Tower shared character artwork',
}
OVERHAUL_SECTIONS = {
    'MIZUNO':'mb_lib','MAI':'mb_art','KURATA':'mb_cafe','BANDO':'mb_field','GOUKI':'gouki',
}
ALIASES = {
    'mizuno':'mb_lib','mai':'mb_art','kurata':'mb_cafe','bando':'mb_field',
    'nails':'mb2_arcade','masa':'mb2_depot','goda':'mb2_sento','jin':'mb2_game',
}

# Shared card-battle fights: the existing launcher starts each fight.
for _fid, (_init, _group, _ctx) in GENERIC.items():
    _entry = "1" if _fid == 'hall_mon' else "(function(){SAVE.ch1=1;c2Enter('clinic');return 1})()"
    _trigger = "(function(){" + _init + "W.cool=0;fight(" + _group + ",false," + _ctx + ");return 'fight'})()"
    STAGES[_fid] = (_entry, _trigger)
    FIGHT_IDS[_fid] = _fid
    MECHANICS[_fid] = '#fv-no-mechanic'
    ATTACKS[_fid] = [('enemy hit on the player fighter', 'event:hit:0:')]

# Known pre-existing failures only. Static scans and every other coverage rule still apply.
ALLOWLIST = {
    'mb_field': "Pre-existing Bando bug also present in f42a9981: after Phantom Lane Stampede the fight stays on Bando's turn and control never returns to the player; the trace also shows a single 50 ms blank redraw. Not caused by bossHeroHurt(). Root cause and proposed fix are recorded under Open notes in docs/REGRESSION_LEDGER.md. Run explicitly with --only bando.",
}


# Bando's driver is retained for explicit diagnostic runs (--only bando); it is not default coverage.
DIAGNOSTIC = {name: table.pop('bando') for name, table in
              (('STAGES', STAGES), ('FIGHT_IDS', FIGHT_IDS), ('MECHANICS', MECHANICS), ('ATTACKS', ATTACKS))}
KNOWN_ISSUES = set(ALLOWLIST)
ACTIVE_DIAGNOSTICS = set()


def object_entries(body):
    out = []
    for p in split_top(body):
        m = re.match(r"""(?:(['"])(.*?)\1|([A-Za-z0-9_$]+)|(\[[^\]]+\]))\s*:\s*([\s\S]*)""", p)
        if m:
            key = m.group(2) if m.group(1) else (m.group(3) or m.group(4))
            out.append((key, m.group(5).strip()))
        else:
            out.append((None, p.strip()))
    return out


def literal(v):
    v = v.strip()
    return len(v) >= 2 and v[0] == v[-1] and v[0] in QUOTES


def discover_static(site, sources):
    found, errors = {}, []
    seen_regs = set()

    def add(fid, source):
        if not fid:
            return
        fid = ALIASES.get(fid, fid)
        found.setdefault(fid, set()).add(source)

    def entries_add(kind, value, source, entries=None):
        if entries is None:
            entries = object_entries(value[1:-1])
        for k, v in entries:
            if kind == 'array':
                if literal(v):
                    add(unquote(v), source)
                else:
                    errors.append('%s: cannot read entry %s' % (source, v[:100]))
            elif kind == 'records':
                if v.startswith('{'):
                    d = dict(object_entries(v[1:-1]))
                    ident = d.get('id') or d.get('boss')
                    if ident and literal(ident):
                        add(unquote(ident), source)
                    else:
                        errors.append('%s: record without a literal id' % source)
                else:
                    errors.append('%s: cannot read record %s' % (source, v[:100]))
            elif kind == 'rooms':
                d = dict(object_entries(v[1:-1])) if v.startswith('{') else {}
                boss = d.get('boss')
                if boss and literal(boss):
                    add(unquote(boss), source)
                else:
                    errors.append('%s: room %s has no literal boss id' % (source, k))
            else:
                if k is None or k.startswith('['):
                    errors.append('%s: cannot read entry %s' % (source, (k or v)[:100]))
                elif v.strip().lower() not in ('0','false','null'):
                    add(k, source)

    characters = {}
    for fn, raw in sources.items():
        src = strip_js_comments(raw)
        def loc(pos):
            return '%s:%d' % (fn, src.count('\n',0,pos)+1)

        for m in re.finditer(r'\bCARD_DATA\s*=\s*\{', src):
            try:
                data, _ = json.JSONDecoder().raw_decode(src[m.end()-1:])
            except ValueError as e:
                errors.append('%s: CARD_DATA is not readable JSON (%s)' % (loc(m.start()), e))
                continue
            for k, c in (data.get('chars') or {}).items():
                characters[k] = c
        if fn == 'index.html' and not characters:
            errors.append('CARD_DATA.chars was not found; boss discovery cannot run')

        # Chapter files may define their own character or boss collections.
        for m in re.finditer(r'(?<![\w$.=!])(?:(?:var|let|const)\s+|(?:root|window|globalThis)\.)?([A-Z][A-Z0-9_]*)\s*=(?!=)\s*', src):
            name = m.group(1)
            kind = ID_REGISTRIES.get(name)
            if not kind:
                if re.fullmatch(r'CH\d+_BOSS_ROOMS', name):
                    kind = 'rooms'
                elif re.fullmatch(r'(?:CH\d+|C\d+)_(?:BOSS|BOSSES|SUBBOSSES|SUB_BOSSES|BOSS_IDS|SUBBOSS_IDS|LIEUTENANTS)', name) or \
                     re.fullmatch(r'(?:BOSS_FIGHTS|SUBBOSS_FIGHTS|SUBBOSS_IDS|BOSS_IDS|LIEUTENANT_IDS)', name):
                    p0 = m.end()
                    kind = 'auto' if p0 < len(src) and src[p0] == '[' else 'object'
            if not kind:
                continue
            p = m.end()
            if p >= len(src):
                continue
            if src[p] not in '[{':
                # Exporting an existing registry, e.g. root.CH2_BOSS_ROOMS = CH2_BOSS_ROOMS.
                rest = src[p:p+len(name)+2]
                if re.match(re.escape(name)+r'\b', rest):
                    continue
                errors.append('%s: cannot read registry %s' % (loc(m.start()), name))
                continue
            en = balanced(src,p)
            if en < 0:
                errors.append('%s: unterminated registry %s' % (loc(m.start()),name))
                continue
            seen_regs.add(name)
            value = src[p:en]
            if kind == 'auto':
                items = split_top(value[1:-1])
                kind = 'records' if any(x.startswith('{') for x in items) else 'array'
            entries_add(kind,value,'%s %s' % (name,loc(m.start())))

        registry_names = list(ID_REGISTRIES)
        reg_alt = '|'.join(registry_names)
        # Later additions to existing registries.
        mut = re.compile(r'\b(' + reg_alt + r''')(?:\s*\[\s*(['"])([^'"\]]+)\2\s*\]|\.([A-Za-z_$][\w$]*))\s*=(?!=)\s*''')
        for m in mut.finditer(src):
            name, key = m.group(1), m.group(3) or m.group(4)
            p = m.end()
            en = balanced(src,p) if p < len(src) and src[p] in '[{' else -1
            val = src[p:en] if en > 0 else src[p:p+80].split(';')[0]
            entries = [(None,key and repr(key))]
            if ID_REGISTRIES[name] == 'rooms':
                entries = [(key,val)]
            else:
                entries = [(key,val)] if ID_REGISTRIES[name] != 'records' else [(None,val)]
            if ID_REGISTRIES[name] == 'array':
                q = re.match(r"""['"][^'"]+['"]""",src[p:])
                entries = [(None,q.group(0) if q else val)]
            entries_add(ID_REGISTRIES[name],'',name+' mutation '+loc(m.start()),entries)

        for m in re.finditer(r'Object\.assign\s*\(\s*(?:(?:root|window)\.)?(' + reg_alt + r')\s*,',src):
            op=src.index('(',m.start())
            en=balanced(src,op)
            args=split_top(src[op+1:en-1]) if en>0 else []
            for arg in args[1:]:
                if arg.startswith('{'):
                    entries_add(ID_REGISTRIES[m.group(1)],arg,m.group(1)+' Object.assign '+loc(m.start()))
                else:
                    errors.append('%s: dynamic assignment to %s' % (loc(m.start()),m.group(1)))
        for m in re.finditer(r'\b(' + reg_alt + r')\s*\.\s*(?:push|unshift)\s*\(',src):
            op=m.end()-1
            en=balanced(src,op)
            args=split_top(src[op+1:en-1]) if en>0 else []
            for arg in args:
                kind=ID_REGISTRIES[m.group(1)]
                if kind in ('array','records'):
                    entries_add(kind,'',' %s push %s'%(m.group(1),loc(m.start())),[(None,arg)])
                else:
                    errors.append('%s: unsupported array addition to %s'%(loc(m.start()),m.group(1)))

        # Boss-room registration helpers, including future chapters.
        for m in re.finditer(r'\bc\d*BossRoomReg\s*\(\s*(?!\))',src):
            if re.search(r'function\s*$',src[max(0,m.start()-15):m.start()]):
                continue
            op=m.end()-1
            # m consumes one character after '(' because of the lookahead
            op=src.index('(',m.start())
            en=balanced(src,op)
            args=split_top(src[op+1:en-1]) if en>0 else []
            if len(args)>=2 and args[1].startswith('{'):
                d=dict(object_entries(args[1][1:-1]))
                if d.get('boss') and literal(d['boss']):
                    add(unquote(d['boss']),'boss room '+loc(m.start()))
                else:
                    errors.append('%s: boss room has no literal boss id'%loc(m.start()))
            elif len(args)>=2 and args[1] != 'spec':
                errors.append('%s: cannot read boss-room registration'%loc(m.start()))

        # Art tables.
        art_seen=set()
        for m in re.finditer(r'(?<![\w$])([A-Z][A-Z0-9_]*_ART)\s*=(?!=)\s*',src):
            name=m.group(1)
            if name in ART_TABLES:
                add(ART_TABLES[name],name+' '+loc(m.start()))
            elif name in NON_BOSS_ART:
                continue
            else:
                p=m.end()
                declared=None
                if p<len(src) and src[p]=='{':
                    en=balanced(src,p)
                    if en>0:
                        d=dict(object_entries(src[p+1:en-1]))
                        v=d.get('boss') or d.get('bossId') or d.get('fightId')
                        if v and literal(v):
                            declared=unquote(v)
                if declared:
                    add(declared,name+' '+loc(m.start()))
                elif name not in art_seen:
                    add('ART:'+name,name+' (unmapped art table) '+loc(m.start()))
            art_seen.add(name)

        for m in re.finditer(r'/\*\s*([A-Z0-9]+)_OVERHAUL_JS_BEGIN\b',raw):
            name=m.group(1)
            if name in OVERHAUL_SECTIONS:
                add(OVERHAUL_SECTIONS[name],'%s_OVERHAUL %s'%(name,fn))
            else:
                end=raw.find(name+'_OVERHAUL_JS_END',m.end())
                block=raw[m.end():end if end>=0 else m.end()+5000]
                decl=re.search(r'/\*\s*boss(?:-id)?\s*:\s*([\w]+)\s*\*/',block)
                add(decl.group(1) if decl else 'OVERHAUL:'+name,'%s_OVERHAUL %s'%(name,fn))

        # Explicit boss launches and characters added after CARD_DATA.
        for m in re.finditer(r"""(?<![\w$.])fight\s*\(\s*\[\s*(?:['"][\w]+['"]\s*(?:,\s*)?)+\]\s*,\s*(?:true|1)\b""",src):
            group=re.search(r'\[(.*?)\]',m.group(0),re.S).group(1)
            for fid in re.findall(r"""['"]([\w]+)['"]""",group):
                add(fid,'boss fight launch '+loc(m.start()))

        # Inline character definitions that mark themselves as bosses/sub-bosses.
        for m in re.finditer(r"""(?:['"]?)(?:mini|isBoss|isSubboss|subboss|subBoss|lieutenant)(?:['"]?)\s*:\s*(?:true|1)\b|['"]?role['"]?\s*:\s*['"](?:boss|sub-boss|subboss|lieutenant|final-boss)['"]|['"]?title['"]?\s*:\s*['"][^'"\n]*(?:[Ss]ub-?[Bb]oss|[Bb]oss|[Ll]ieutenant)[^'"\n]*['"]""",src):
            enclosing=enclosing_object(src,m.start())
            if not enclosing:
                continue
            start,end=enclosing
            d=dict(object_entries(src[start+1:end-1]))
            # Only character-like objects; flags on battle contexts are not character definitions.
            if not ('name' in d or 'deck' in d or ('hp' in d and 'title' in d)):
                continue
            prefix=src[max(0,start-160):start]
            km=re.search(r"""(?:['"]([\w]+)['"]|\b([\w]+))\s*:\s*$""",prefix)
            key=None
            if km:
                key=km.group(1) or km.group(2)
            else:
                am=re.search(r"""(?:\[\s*['"]([\w]+)['"]\s*\]|\.([\w]+))\s*=\s*(?:Object\.assign\s*\([\s\S]*)?$""",prefix)
                if am:
                    key=am.group(1) or am.group(2)
                elif d.get('id') and literal(d['id']):
                    key=unquote(d['id'])
            if key:
                add(key,'boss character '+loc(m.start()))

    for k,c in characters.items():
        if character_is_boss(k,c):
            add(k,'CARD_DATA.chars')

    for name in REQUIRED_REGISTRIES:
        if name not in seen_regs:
            errors.append('required boss registry %s was not found'%name)

    # Chapter configuration used by the people standard.
    cfg=os.path.join(site,'tools','people_check','chapters.json')
    if os.path.isfile(cfg):
        try:
            with open(cfg,encoding='utf-8') as f:
                chapters=json.load(f)
            for ch,conf in chapters.items():
                if not isinstance(conf,dict):
                    continue
                for field in ('controllers','bosses','subbosses','lieutenants'):
                    vals=conf.get(field) or []
                    if isinstance(vals,dict):
                        vals=list(vals.keys())
                    for v in vals:
                        if isinstance(v,str):
                            add(v,'tools/people_check/chapters.json chapter %s %s'%(ch,field))
                        elif isinstance(v,dict) and v.get('id'):
                            add(v['id'],'tools/people_check/chapters.json chapter %s %s'%(ch,field))
        except (ValueError,OSError) as e:
            errors.append('cannot read tools/people_check/chapters.json: %s'%e)

    # JSON chapter configurations.
    chdir=os.path.join(site,'chapters')
    if os.path.isdir(chdir):
        for dp,dns,fns in os.walk(chdir):
            for fn in sorted(fns):
                if fn.endswith('.json'):
                    path=os.path.join(dp,fn)
                    try:
                        with open(path,encoding='utf-8') as f:
                            data=json.load(f)
                        walk_chapter_config(data,lambda fid:add(fid,os.path.relpath(path,site)))
                    except (ValueError,OSError) as e:
                        errors.append('cannot read %s: %s'%(path,e))
    return found,errors


def character_is_boss(k,c):
    if not isinstance(c,dict):
        return False
    if any(c.get(x) for x in ('mini','boss','isBoss','isSubboss','subboss','subBoss','lieutenant')):
        return True
    if str(c.get('role','')).lower() in ('boss','sub-boss','subboss','lieutenant','final-boss'):
        return True
    if re.search(r'boss|lieutenant',str(c.get('title','')),re.I):
        return True
    return bool(re.match(r'^mb\d*_',k))


def walk_chapter_config(data,add):
    if isinstance(data,dict):
        for k,v in data.items():
            if k in ('bosses','subbosses','sub_bosses','lieutenants'):
                if isinstance(v,dict):
                    for ident in v: add(ident)
                elif isinstance(v,list):
                    for item in v:
                        if isinstance(item,str): add(item)
                        elif isinstance(item,dict) and item.get('id'): add(item['id'])
            if k=='chars' and isinstance(v,dict):
                for ident,c in v.items():
                    if character_is_boss(ident,c): add(ident)
            walk_chapter_config(v,add)
    elif isinstance(data,list):
        for v in data:
            walk_chapter_config(v,add)


def enclosing_object(src,pos):
    # Search backward a bounded distance for the opening brace of the containing object.
    depth=0
    lo=max(0,pos-6000)
    for i in range(pos-1,lo-1,-1):
        c=src[i]
        if c=='}':
            depth+=1
        elif c=='{':
            if depth==0:
                en=balanced(src,i,20000)
                return (i,en) if en>pos else None
            depth-=1
    return None


RUNTIME_DISCOVERY = r"""(function(){
 var out=[],errors=[];
 function add(id,src){if(id!=null)out.push([String(id),src]);}
 function boss(k,c){if(!c||typeof c!=='object')return false;
   return !!(c.mini||c.boss||c.isBoss||c.isSubboss||c.subboss||c.subBoss||c.lieutenant||
   /^(boss|sub-boss|subboss|lieutenant|final-boss)$/i.test(String(c.role||''))||
   /boss|lieutenant/i.test(String(c.title||''))||/^mb\d*_/.test(k));}
 function chars(c,src){if(c&&typeof c==='object')Object.keys(c).forEach(function(k){if(boss(k,c[k]))add(k,src);});}
 try{chars(CARD_DATA.chars,'runtime CARD_DATA.chars');}catch(e){errors.push('runtime CARD_DATA.chars: '+e);}
 try{if(window.ENGINE&&ENGINE.chars)chars(ENGINE.chars(),'runtime ENGINE.chars');}catch(e){}
 var regs={
 BOSS_TRACK:function(){return typeof BOSS_TRACK!=='undefined'?BOSS_TRACK:null;},
 SB_BOSS:function(){return typeof SB_BOSS!=='undefined'?SB_BOSS:null;},
 SB_BOSS1:function(){return typeof SB_BOSS1!=='undefined'?SB_BOSS1:null;},
 FINAL_BOSS_IDS:function(){return typeof FINAL_BOSS_IDS!=='undefined'?FINAL_BOSS_IDS:null;},
 BOSS_MINI_IDS:function(){return typeof BOSS_MINI_IDS!=='undefined'?BOSS_MINI_IDS:null;},
 C2_FOE_BOSS:function(){return typeof C2_FOE_BOSS!=='undefined'?C2_FOE_BOSS:null;},
 BOSS_P1_INTRO:function(){return typeof BOSS_P1_INTRO!=='undefined'?BOSS_P1_INTRO:null;},
 BOSS_P1_ACT:function(){return typeof BOSS_P1_ACT!=='undefined'?BOSS_P1_ACT:null;},
 MINIS:function(){return typeof MINIS!=='undefined'?MINIS:null;},
 CH1_BOSS_ROOMS:function(){return typeof CH1_BOSS_ROOMS!=='undefined'?CH1_BOSS_ROOMS:null;},
 CH2_BOSS_ROOMS:function(){return typeof CH2_BOSS_ROOMS!=='undefined'?CH2_BOSS_ROOMS:null;}
 };
 Object.keys(regs).forEach(function(n){try{var v=regs[n]();if(!v)return;
   if(/BOSS_ROOMS$/.test(n))Object.keys(v).forEach(function(k){if(v[k]&&v[k].boss)add(v[k].boss,'runtime '+n);});
   else if(n==='MINIS')v.forEach(function(q){if(q&&q.id)add(q.id,'runtime '+n);});
   else if(Array.isArray(v))v.forEach(function(q){add(q,'runtime '+n);});
   else Object.keys(v).forEach(function(k){if(v[k])add(k,'runtime '+n);});
 }catch(e){errors.push('runtime '+n+': '+e);}});
 return {fights:out,errors:errors};
})()"""


def coverage_errors(found):
    covered = {v:k for k,v in FIGHT_IDS.items()}
    covered.update(JOINT_COVERAGE)
    for stage in ACTIVE_DIAGNOSTICS:
        covered.pop(FIGHT_IDS.get(stage), None)
    errors=[]
    for fid in sorted(found):
        if fid in covered:
            continue
        if fid in ALLOWLIST:
            continue
        sources=sorted(found[fid])
        errors.append("NEW or uncovered sub-boss/boss '%s' was found in game data (%s). Register it in tools/scene_check/ch1_subboss_fighter_visible_check.py: add its stage entry and battle trigger to STAGES, its fight id to FIGHT_IDS, every signature attack to ATTACKS, and its mechanic to MECHANICS. Use bossHeroHurt() for every hit on the player's fighter. Only if the encounter has no player fighter may it be added to ALLOWLIST with a concrete reason." %
                      (fid, '; '.join(sources[:4])))
    for fid,reason in ALLOWLIST.items():
        if not isinstance(reason,str) or not reason.strip():
            errors.append("allowlist entry '%s' needs a reason"%fid)
        if fid in covered:
            errors.append("'%s' is both covered and allowlisted; remove its allowlist entry"%fid)
    for stage in STAGES:
        if stage not in FIGHT_IDS:
            errors.append("STAGES entry '%s' is missing from FIGHT_IDS"%stage)
        if stage not in ATTACKS:
            errors.append("STAGES entry '%s' is missing from ATTACKS"%stage)
        if stage not in MECHANICS:
            errors.append("STAGES entry '%s' is missing from MECHANICS"%stage)
    return errors


async def run(site, only, aoi=False):
    AOI = [aoi]
    sys.path.insert(0, os.path.join(site, 'tools/testenv/hhtools'))
    import h, srv
    from playwright.async_api import async_playwright
    port = srv.serve(site)
    results = []

    async def evj(pg, code):
        r = await h.ev(pg, code)
        try:
            return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
        except Exception:
            return r

    async def boot(p, save):
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport=VP, is_mobile=True, has_touch=True, device_scale_factor=1)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg._errs = errs
        html = h.body(os.path.join(site, 'index.html'))
        async def rt(route):
            await route.fulfill(body=html, content_type='text/html')
        await pg.route('**/index.html', rt)
        await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=180000)
        await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
        await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(save))
        await pg.reload()
        await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
        await pg.wait_for_timeout(1500)
        await pg.evaluate("WORLD_API.enter(true)")
        await pg.wait_for_timeout(1800)
        await h.skipall(pg)
        await h.ev(pg, h.HUSH)
        await h.ev(pg, "window.FFF_NO_TUT=1")
        return b, pg

    async def tap(pg, x, y):
        await pg.touchscreen.tap(x, y)

    async def leave(pg):
        # Only dismiss a finished battle's results / KO screen. Never tap the world itself:
        # blind taps on the grounds start an outdoor encounter, which then gets fought instead of the room's foe.
        for k in range(20):
            u = await pg.evaluate("()=>[...document.querySelectorAll('button,.smr-go')].filter(e=>e.offsetParent).map(e=>{var r=e.getBoundingClientRect();return [(e.innerText||'').trim(),r.x+r.width/2,r.y+r.height/2]})")
            c = [x for x in u if 'Continue' in x[0]]
            if c:
                await tap(pg, c[0][1], c[0][2]); await pg.wait_for_timeout(2200); continue
            ko = await pg.evaluate("()=>document.querySelectorAll('.kopose').length")
            if ko:
                await tap(pg, 195, 420); await pg.wait_for_timeout(900); continue
            return

    async with async_playwright() as p:
        save = json.load(open(os.path.join(site, 'tools/testenv/hhtools/save_c1.json')))
        save.update(ch1=0, gouki=0, ngp=0, ch2=0)
        save['mb'] = {}
        save['hp'] = 46
        for stage in [s for s in STAGES if (s in only if only else FIGHT_IDS.get(s) not in ALLOWLIST)]:
            b, pg = await boot(p, save)
            res = {'stage': stage, 'fails': [], 'attacks': []}
            def log(*a):
                print(stage, *a, flush=True)
            async def shot(name):
                pass
            def fail(msg):
                res['fails'].append(msg); log('FAIL', msg)
            try:
                runtime = await evj(pg, RUNTIME_DISCOVERY)
                if not isinstance(runtime, dict):
                    raise Exception('runtime boss discovery returned no data')
                runtime_found = {}
                for fid, source in runtime.get('fights', []):
                    fid = ALIASES.get(fid, fid)
                    runtime_found.setdefault(fid, set()).add(source)
                runtime_errors = list(runtime.get('errors', [])) + coverage_errors(runtime_found)
                if runtime_errors:
                    for err in runtime_errors:
                        fail(err)
                    res['abort'] = True
                    raise Exception('runtime discovery found uncovered boss fights')
                await pg.evaluate("""()=>{window.__fvEvents=[];var A=FFF_UI.ST.events;if(!A)return;var p=A.push;A.push=function(){for(var i=0;i<arguments.length;i++)window.__fvEvents.push(String(arguments[i]));return p.apply(this,arguments);};}""")
                await evj(pg, "SAVE.mb=SAVE.mb||{};SAVE.mb.mb_lib=0;SAVE.mb.mb_art=0;SAVE.mb.mb_cafe=0;root.FFF_SKIP_INTRO=1;1")
                if AOI[0]:
                    await pg.wait_for_timeout(500)
                await leave(pg); await h.ev(pg, h.HUSH); await evj(pg, RESET)
                await evj(pg, "SAVE.intro=1;W.tut=false;clearRoam();W.spawnT=1e12;1")
                if AOI[0]:
                    sp = await pg.evaluate("()=>{var e=document.getElementById('wSwap');if(!e)return null;var r=e.getBoundingClientRect();var c=getComputedStyle(e);if(r.width<2||c.visibility==='hidden'||c.display==='none')return {bad:[r.width,c.visibility,c.display]};return [r.x+r.width/2,r.y+r.height/2]}")
                    log('swapbtn', sp)
                    if isinstance(sp, dict):
                        sp = None
                    if not sp:
                        raise Exception('Aoi swap button #wSwap not available')
                    await tap(pg, *sp); await pg.wait_for_timeout(1500)
                    log('swap', await evj(pg, "({act:SAVE.act})"))
                await evj(pg, STAGES[stage][0])
                await pg.wait_for_timeout(1500)
                info = await evj(pg, "(function(){var r=W.dgRelay;return r?{x:r.x,y:r.y}:null})()")
                log('relay', info)
                if info:
                    opts = []
                    for dx, dy in [(0,75),(0,100),(0,55),(-75,0),(75,0),(0,-75),(-55,40),(55,40),(0,130)]:
                        x, y = info['x'] + dx, info['y'] + dy
                        if await evj(pg, "okAt(%f,%f)" % (x, y)):
                            opts.append((x, y))
                    x, y = opts[0] if opts else (info['x'], info['y'] + 75)
                    await evj(pg, "(function(){W.cool=0;W.ryo.x=%f;W.ryo.y=%f;place(W.ryo,0);if(W.aoi){W.aoi.x=%f;W.aoi.y=%f;place(W.aoi,0);}W.path=[];camera(true);SAVE.hp=MAXHP;return 1})()" % (x, y, x, y))
                    await pg.wait_for_timeout(900)
                log('trigger', await evj(pg, STAGES[stage][1]))
                t0 = time.time(); started = False; i = 0
                while time.time()-t0<100:
                    st=await evj(pg,"""(function(){
                      function vis(e){if(!e)return false;var r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>2&&r.height>2&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05;}
                      function pos(e){var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];}
                      var bs=[...document.querySelectorAll('button,[role=button],#wdlg.on .hot')].filter(vis).filter(function(e){var c=pos(e),t=document.elementFromPoint(c[0],c[1]);return !t||t===e||e.contains(t)||t.contains(e);}).map(function(e){return {t:(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,60),p:pos(e),c:String(e.className),id:e.id}});
                      var d=document.getElementById('wdlg');
                      return {ingame:!!FFF_UI.ST.inGame,bs:bs,dlg:vis(d)?(d.innerText||'').replace(/\\s+/g,' ').slice(0,180):null,tags:[...document.querySelectorAll('#wtags .wtag')].filter(vis).map(function(e){return {t:e.innerText.trim(),p:pos(e),c:e.className}})}
                    })()""")
                    s=await evj(pg, ST)
                    if st.get('ingame') and s and await pg.evaluate("async ()=>1") and await pg.evaluate("[...document.querySelectorAll('#hand .card, .card.hand')].filter(e=>e.getBoundingClientRect().width>2).length") and not s['busy']:
                        started=True;break
                    if i%5==0:
                        log('approach',i,json.dumps(st))
                        await shot('approach')
                    i+=1
                    labels={x['t']:x for x in st.get('bs',[])}
                    pick=None
                    for xbtn in st.get('bs',[]):
                        tx=xbtn['t']
                        if re.match(r'^(?:[▸►▶ ]+)?(?:Skip Scene|Fight|Next|OK|Got it|Continue|Start|Begin|Ready|Let.s go|Understood|Close)( |$)',tx,re.I):
                            pick=xbtn['p'];break
                    if not pick and not st.get('ingame'):
                        for tg in st.get('tags',[]):
                            if 'Challenge' in tg['t']:
                                pick=tg['p'];break
                    if pick:
                        await tap(pg,*pick)
                    elif i%8==7 and not st.get('ingame'):
                        log('waiting world',await evj(pg,"({dlg:!!W.dlg,pend:!!W.libPend,cut:!!W.cut,busy:!!W.busy,lib:!!W._libBossPend,art:!!W._artBossPend})"))
                        await shot('approach')
                        await tap(pg,195,670)
                    elif st.get('dlg') or st.get('ingame'):
                        await tap(pg,195,420)
                    elif i<=2:
                        pos=await evj(pg,"(function(){var e=W.dgRelay&&W.dgRelay.el;if(!e)return null;var a=e.getBoundingClientRect();return [a.x+a.width/2,a.y+a.height/2]})()")
                        if pos: await tap(pg,*pos)
                    else:
                        await pg.wait_for_timeout(300)
                    await pg.wait_for_timeout(800)
                if not started:
                    raise Exception('battle did not start')
                log('battle', json.dumps(await evj(pg, "(function(){var S=FFF_UI.ST;return {foe:S.foe,me:S.me,hp:S.b.s.map(q=>[q.hp,q.max])}})()")))
                actual = await evj(pg, "(function(){var S=FFF_UI.ST,b=S.b;return {foe:S.foe,ch:b&&b.s[1]&&b.s[1].ch};})()")
                if isinstance(actual, dict):
                    vals = [actual.get('foe'), actual.get('ch')]
                    if FIGHT_IDS[stage] not in vals:
                        fail('started the wrong fight: expected %s, got %s' % (FIGHT_IDS[stage], json.dumps(actual)))
                        raise Exception('wrong fight; stopping this stage')
                if stage == 'gouki':
                    group = await evj(pg, "(function(){var b=FFF_UI.ST.b;return ((b&&b.grp)||[]).map(function(q){return q.ch});})()")
                    log('gouki group', json.dumps(group))
                    for fid, owner in JOINT_COVERAGE.items():
                        if owner == stage and (not isinstance(group, list) or fid not in group):
                            fail('relay fighter %s was not present in the Gōki fight: %s' % (fid, json.dumps(group)))
                bt = await evj(pg, "FFF_UI.ST.me")
                if AOI[0] and bt != 'aoi':
                    raise Exception('Aoi is not the fighter (me=%s)' % bt)

                REC = os.environ.get('FV_REC') if stage == 'mizuno' else None
                if REC:
                    import base64
                    os.makedirs(REC, exist_ok=True)
                    cdp = await pg.context.new_cdp_session(pg)
                    frames = []
                    async def on_frame(e):
                        frames.append((e['metadata']['timestamp'], base64.b64decode(e['data'])))
                        try:
                            await cdp.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
                        except Exception:
                            pass
                    cdp.on('Page.screencastFrame', lambda e: asyncio.ensure_future(on_frame(e)))
                    await pg.evaluate("()=>{window.__mk={};var A=FFF_UI.ST.events;if(A&&!A.__mk){var p=A.push;A.__mk=1;A.push=function(s){s=String(s);if(/mizuno:blast:fire|hit:0:/.test(s)&&window.__mk[s.split(':').slice(0,2).join(':')+':'+Object.keys(window.__mk).length]===undefined){window.__mk[performance.timeOrigin+performance.now()]=s;}return p.apply(this,arguments)};}}")
                    await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 70, 'everyNthFrame': 1, 'maxWidth': 390, 'maxHeight': 844})
                # in-page sampler: every animation frame-ish 50 ms, keeps a compact trace
                await pg.evaluate("""()=>{window.__fv=[];window.__fvOn=true;(function f(){if(!window.__fvOn)return;try{var v=(%s);if(v)window.__fv.push(v);}catch(e){window.__fv.push({err:String(e)})}setTimeout(f,50)})()}""" % VIS)

                async def state():
                    return await evj(pg, ST)
                def ready(s):
                    return s and s['turn'] == 0 and not s['busy'] and not s['anim'] and s['phase'] == 'play'
                async def settle(prevn=None):
                    t = time.time(); s = None
                    while time.time() - t < 30:
                        s = await state()
                        if s and s['over']:
                            return s
                        if ready(s) and (prevn is None or s['n'] != prevn):
                            await pg.wait_for_timeout(300)
                            s2 = await state()
                            if ready(s2):
                                return s2
                        await pg.wait_for_timeout(150)
                    return s

                async def hand():
                    return await pg.evaluate("""()=>{var S=FFF_UI.ST,h=(S.b&&S.b.s[0].hand)||[],out=[];
                      document.querySelectorAll('#hand .card').forEach(function(e){var c=h.find(function(c){return String(c.u)===String(e.dataset.u)});var r=e.getBoundingClientRect();if(!c||r.width<=2)return;
                      for(var fy of [.5,.7,.3])for(var fx of [.5,.3,.7,.15,.85]){var x=r.x+r.width*fx,y=r.y+r.height*fy,t=document.elementFromPoint(x,y);
                        if(t&&(t===e||e.contains(t))){out.push({n:c.n,t:c.t,x:x,y:y});return;}}});return out}""")

                async def tap_sel(sel):
                    if ',' in sel:
                        for one in sel.split(','):
                            point = await tap_sel(one.strip())
                            if point:
                                return point
                        return None
                    return await pg.evaluate("""(sel)=>{var e=document.querySelector(sel);if(!e)return null;var r=e.getBoundingClientRect();
                      for(var fy of [.5,.3,.7,.15,.85])for(var fx of [.5,.3,.7,.15,.85]){var x=r.x+r.width*fx,y=r.y+r.height*fy,t=document.elementFromPoint(x,y);
                      if(t&&(t===e||e.contains(t)))return [x,y]}return null}""", sel)

                mech = MECHANICS[stage]
                turns = 0
                loglen0 = len(await evj(pg, LOG) or [])
                for step in range(int(os.environ.get('FV_TURNS', '14'))):
                    s = await settle()
                    if not s or s['over']:
                        break
                    # Gōki and his relay partners all attack in one round.
                    if s['hp'] < 25 or (stage == 'gouki' and s['hp'] < 40):
                        await evj(pg, "FFF_UI.ST.b.s[0].hp=FFF_UI.ST.b.s[0].max;1")
                    cs = await hand()
                    if not cs:
                        log('no cards'); break
                    # alternate: attack the mechanic, sometimes a guard/neutral so blocked hits are covered too
                    atk = [c for c in cs if c['t'] in ('atk', 'sig')]
                    oth = [c for c in cs if c['t'] not in ('atk', 'sig')]
                    c = (oth[0] if (step % 3 == 2 and oth) else (atk[0] if atk else cs[0]))
                    if c['t'] in ('atk', 'sig'):
                        pt = await tap_sel(mech)
                        if pt:
                            await tap(pg, *pt); await pg.wait_for_timeout(180)
                    await tap(pg, c['x'], c['y']); await pg.wait_for_timeout(450)
                    pv = await pg.evaluate("""()=>{var best=null;document.querySelectorAll('.card').forEach(e=>{var r=e.getBoundingClientRect();if(r.width>120&&r.height>150&&r.top>60&&r.bottom<700)best=[r.x+r.width/2,r.y+r.height/2]});return best}""")
                    await tap(pg, *(pv or [195, 300]))
                    a = await settle(s['n'])
                    turns += 1
                    log('turn', step, c['n'], c['t'], json.dumps(a))
                    if a and not a.get('over') and not ready(a):
                        # Give a long cinematic one more chance; then report a lost player turn.
                        a2 = await settle()
                        if a2 and not a2.get('over') and not ready(a2):
                            fail('player control did not return after turn %d: %s' % (step, json.dumps(a2)))
                            break
                    lg = await evj(pg, LOG) or []
                    if stage == 'mizuno' and sum(1 for x in lg if 'Hand Blast' in x and ('chips' in x or 'blocked' in x)) >= 2 and any('Spirit Surge' in x for x in lg) and turns >= 6:
                        break
                    if stage in GENERIC and turns >= 3 and not os.environ.get('FV_TURNS'):
                        evs = await pg.evaluate("()=>window.__fvEvents||[]")
                        tr = await pg.evaluate("()=> (window.__fv||[]).some(function(v){return v.mode==='hurt'})")
                        if tr and not missing_attacks(stage, lg, evs):
                            break
                    if stage != 'mizuno' and turns >= 6 and not os.environ.get('FV_TURNS'):
                        evs = await pg.evaluate("()=>window.__fvEvents||[]")
                        tr = await pg.evaluate("()=> (window.__fv||[]).some(function(v){return v.mode==='hurt'})")
                        if tr and not missing_attacks(stage, lg, evs):
                            break
                await pg.wait_for_timeout(500)
                if REC:
                    await cdp.send('Page.stopScreencast')
                    for i, (t, jb) in enumerate(frames):
                        open(os.path.join(REC, '%05d.jpg' % i), 'wb').write(jb)
                    json.dump({'ts': [f[0] for f in frames], 'marks': await pg.evaluate('()=>window.__mk')}, open(os.path.join(REC, 'meta.json'), 'w'))
                    log('recorded', len(frames), 'frames')
                trace = await pg.evaluate("()=>{window.__fvOn=false;return window.__fv}")
                lg = await evj(pg, LOG) or []
                events = await pg.evaluate("()=>window.__fvEvents||[]")
                res['log'] = lg
                # A sample is "gone" when the drawn stand is display:none / hidden / transparent, or shown but blank.
                # Single-sample blanks (~50 ms) happen when the stand canvas is resized between poses; the bug leaves the
                # stand display:none from the hit until well after control returns. Camera moves during cinematics can push
                # the drawn stand partly off-screen while busy; that is only a failure once the player has control again.
                def transient_blank(v):
                    return (v.get('why') or '').strip() == 'blank' and v.get('display') != 'none'
                def gone(v):
                    w = v.get('why') or ''
                    return (not v.get('ok')) and ('display' in w or 'visibility' in w or 'opacity' in w or 'blank' in w or w.startswith('no #'))
                def ready_s(v):
                    return v.get('turn') == 0 and not v.get('busy') and not v.get('anim') and v.get('phase') == 'play' and not v.get('over')
                bad = []
                notes = []
                N = len(trace)
                k = 0
                while k < N:
                    v = trace[k]
                    if v.get('ok'):
                        k += 1; continue
                    j = k
                    while j + 1 < N and not trace[j + 1].get('ok'):
                        j += 1
                    run = trace[k:j + 1]
                    dur = run[-1]['t'] - run[0]['t'] + 50
                    if any(gone(x) for x in run):
                        # hidden only while the game is busy (e.g. the ~1 s stand pause on a stunned boss's skipped turn) and
                        # restored before the player gets control again is not the vanish bug; hidden once control is back is.
                        back = trace[j + 1:]
                        nxt_ready = next((x for x in back if ready_s(x)), None)
                        unrecovered = nxt_ready is None and j + 1 < N and not trace[-1].get('over')
                        if any(ready_s(x) and gone(x) and not transient_blank(x) for x in run) or (nxt_ready is not None and not nxt_ready.get('ok') and not transient_blank(nxt_ready)) or unrecovered:
                            bad.append((run[0], dur, 'gone'))
                        elif dur < 150:
                            notes.append('transient blank %dms n=%s mode=%s' % (dur, run[0].get('n'), run[0].get('mode')))
                        else:
                            notes.append('stand paused %dms n=%s while busy, visible again when control returned' % (dur, run[0].get('n')))
                    else:
                        if any(ready_s(x) for x in run):
                            bad.append((run[0], dur, 'outside viewport with control'))
                        else:
                            notes.append('camera move %dms n=%s (busy)' % (dur, run[0].get('n')))
                    k = j + 1
                settled = [v for v in trace if ready_s(v)]
                # a one-sample (~50 ms) blank while the canvas is displayed and visible is a pose-resize redraw, not a vanish
                settled_bad = [v for v in settled if not v.get('ok') and not transient_blank(v)]
                res['notes'] = notes
                log('notes', json.dumps(notes))
                if settled_bad:
                    fail('fighter not visible on %d samples while the player had control' % len(settled_bad))
                if not settled:
                    fail('no player-control samples')
                res['samples'] = len(trace)
                res['bad'] = len(bad)
                # group bad samples
                for k, v in enumerate(trace):
                    if not v.get('ok'):
                        log('BADSAMPLE', json.dumps(trace[max(0,k-2):k+3]))
                if bad:
                    first = bad[0][0]
                    fail('drawn fighter hidden in %d run(s); first (%s, %dms) at mode=%s n=%s turn=%s why=%s r=%s' % (len(bad), bad[0][2], bad[0][1], first.get('mode'), first.get('n'), first.get('turn'), first.get('why'), first.get('r')))
                # attacks from log
                hb = [x for x in lg if 'Hand Blast' in x and ('chips' in x or 'blocked' in x)]
                if stage == 'mizuno':
                    if len(hb) < 2:
                        fail('fewer than 2 Hand Blasts landed/blocked: %d' % len(hb))
                    res['attacks'] = ['Hand Blast x%d' % len(hb), 'Spirit Surge x%d' % sum(1 for x in lg if 'Spirit Surge' in x and ('hits' in x or 'blocked' in x))]
                else:
                    res['attacks'] = []
                    for name, key in ATTACKS[stage]:
                        if key.startswith('event:'):
                            count=sum(1 for e in events if e.startswith(key[6:]))
                            if count:res['attacks'].append('%s x%d' % (name,count))
                        else:
                            res['attacks'].extend(x for x in lg if key in x)
                    res['attacks']=res['attacks'][:12]
                for attack in missing_attacks(stage, lg, events):
                    fail('required boss attack did not occur: ' + attack)
                boss_events = [e for e in events if re.match(r'^(bando|gouki|mizuno|mai|kurata):', e)]
                if stage in ('bando', 'gouki'):
                    res['attacks'] = [name + ' x%d' % sum(1 for e in events if e.startswith(k[6:])) if k.startswith('event:') else name
                                      for name, k in ATTACKS[stage]]
                    log('boss events', json.dumps(sorted(set(boss_events)))[:4000])
                hits = [v for v in trace if v.get('mode') == 'hurt']
                res['hurt_samples'] = len(hits)
                if not hits:
                    fail('hurt pose never observed on the drawn fighter')
                elif not any(ready_s(v) and v.get('ok') for v in trace[trace.index(hits[0])+1:]):
                    fail('drawn fighter was never visible with player control returned after a hit')
                if pg._errs:
                    fail('page errors: ' + json.dumps(pg._errs[:5]))
                log('summary', json.dumps({k: res[k] for k in ('samples', 'bad', 'attacks', 'hurt_samples')}))
                for x in lg:
                    log('  log:', x)
            except Exception as e:
                import traceback; traceback.print_exc()
                fail('exception ' + repr(e))
            finally:
                await b.close()
            results.append(res)
            if res.get('abort'):
                break
    return results


def missing_attacks(stage, logs, events):
    missing = []
    for name, key in ATTACKS.get(stage, []):
        if key.startswith('event:'):
            hit = any(e.startswith(key[6:]) for e in events)
        else:
            hit = any(key in x for x in logs)
        if not hit:
            missing.append(name)
    return missing


def self_test():
    cases = {
        "root.P2_STAND.start('hurt', figOf(0), 0)": True,
        'window.P2_STAND.start("hurt", document.getElementById("pFig"), 0)': True,
        "root.P2A_STAND.start(\n 'hurt',\n figOf(0), 0)".replace("\\n", "\n"): True,
        "root['P2_STAND']['start']('hurt', figOf(0), 0)": True,
        "root.P2_STAND?.start?.('hurt', figOf(0), 0)": True,
        "var ps=root.P2_STAND; ps.start('hurt',figOf(0),0)": True,
        "root.P2_STAND.start.call(root.P2_STAND,'hurt',figOf(0),0)": True,
        "var m='hurt'; root.P2_STAND.start(m,figOf(0),0)": True,
        "var hero=figOf(0); other.start('hurt',hero,0)": True,
        "const {start: hurtStart}=root.P2_STAND; hurtStart('hurt',figOf(0),0)": True,
        "(root.P2_STAND).start('hurt',figOf(0),0)": True,
        "bossHeroHurt(); ch1SubbossHeroHurt();": False,
        "// root.P2_STAND.start('hurt', figOf(0), 0)": False,
        "other.start('hurt', figOf(1), 0)": False,
        "root.P2_STAND.start('field', document.getElementById('pFig'), 0)": False,
    }
    fails=[]
    for code, want in cases.items():
        got=bool(scan_hurt({'chapters/test.js':code}))
        if got != want:
            fails.append('static scan self-test: %r => %s, expected %s'%(code,got,want))
    fails += new_boss_self_test()
    return fails



def preflight(site):
    sources = game_sources(site)
    errors = scan_hurt(sources)
    found, discovery_errors = discover_static(site, sources)
    errors += discovery_errors + coverage_errors(found)
    # A legacy exemption must end when that boss receives its own overhauled fight.
    for fid in ALLOWLIST:
        if fid in KNOWN_ISSUES:
            continue
        for source in sorted(found.get(fid, [])):
            name = source.split(' ', 1)[0]
            if '_OVERHAUL' in name or (name.endswith('_ART') and name != 'MASA_ART'):
                errors.append("allowlisted fight '%s' now has a dedicated boss fight (%s); add runtime coverage and remove the exemption" % (fid, source))
    return found, errors


def new_boss_self_test(verbose=False):
    """Add new bosses to game data; discovery and the command itself must reject them."""
    fails=[]
    fid='selftest_future_subboss'
    cases=[
        ('registry',"BOSS_TRACK['%s'] = 1;"%fid,None),
        ('future chapter registry',"var CH3_SUBBOSSES = ['%s'];"%fid,None),
        ('future boss room',"c3BossRoomReg('room', {boss:'%s'});"%fid,None),
        ('boss launch',"fight(['%s'], true);"%fid,None),
        ('character data',"var future = {selftest_future_subboss: {name:'Future', hp:40, subboss:true}};",None),
        ('chapter configuration',"",{'bosses':[fid]}),
    ]
    with tempfile.TemporaryDirectory(prefix='fv_newboss_') as td:
        os.makedirs(os.path.join(td,'chapters'))
        def fixture(extra='',config=None):
            index='window.CARD_DATA='+json.dumps({'chars':{'mb_lib':{'mini':True}}})+';\n'
            for name in REQUIRED_REGISTRIES:
                index+='var %s = {};\n'%name
            Path(td,'index.html').write_text(index)
            Path(td,'chapters','future.js').write_text(extra)
            Path(td,'chapters','future.json').write_text(json.dumps(config or {}))
        fixture()
        _,errors=preflight(td)
        if errors:
            fails.append('new-boss self-test: baseline fixture failed: %s'%errors)
        for name,extra,config in cases:
            fixture(extra,config)
            found,errors=preflight(td)
            matching=[e for e in errors if fid in e and 'Register it' in e and 'STAGES' in e and 'ATTACKS' in e]
            if fid not in found or not matching:
                fails.append('new-boss self-test (%s): uncovered boss did not fail with a Register it message: %s'%(name,errors))
            elif verbose:
                print('SELFTEST %s: detected failure: %s'%(name,matching[0]))
            tables=(STAGES,FIGHT_IDS,ATTACKS,MECHANICS)
            values=(STAGES['mizuno'],fid,[('test attack','test attack')],'#test')
            try:
                for table,value in zip(tables,values):table[fid]=value
                _,registered=preflight(td)
                if registered:
                    fails.append('new-boss self-test (%s): registering the boss did not clear failure: %s'%(name,registered))
            finally:
                for table in tables:table.pop(fid,None)
        runtime=coverage_errors({fid:{'runtime BOSS_TRACK'}})
        if not any(fid in e and 'Register it' in e for e in runtime):
            fails.append('new-boss self-test: runtime-only boss did not fail')

        # The actual command must exit nonzero for the injected boss.
        fixture(cases[0][1])
        output=io.StringIO()
        saved=sys.argv
        code=0
        try:
            sys.argv=[saved[0],'--site',td,'--static-only','--_inner-self-test']
            with contextlib.redirect_stdout(output):
                try:main()
                except SystemExit as e:code=e.code
        finally:
            sys.argv=saved
        if code!=1 or fid not in output.getvalue() or 'Register it' not in output.getvalue():
            fails.append('new-boss self-test: command exit=%s output=%s'%(code,output.getvalue()))
        elif verbose:
            print('SELFTEST command: exit code 1 for uncovered boss; all cases passed after registration')
    return fails


def parallel_run(site, stages, aoi, jobs):
    import concurrent.futures
    with tempfile.TemporaryDirectory(prefix='fv_parallel_') as td:
        def worker(stage):
            wt=os.path.join(td,stage)
            os.makedirs(wt,exist_ok=True)
            out=os.path.join(wt,'result.json')
            env=os.environ.copy()
            env.update(FV_WORKER=out,SWEEP_OUT=wt)
            cmd=[sys.executable,'-u',os.path.abspath(__file__),'--site',site,'--only',stage]
            if aoi:cmd.append('--aoi')
            try:
                proc=subprocess.run(cmd,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,timeout=600)
                print(proc.stdout,end='',flush=True)
                if os.path.isfile(out):
                    with open(out) as f:data=json.load(f)
                    if data:return data
                return [{'stage':stage,'fails':['worker exited without a result (exit %s)'%proc.returncode]}]
            except subprocess.TimeoutExpired as e:
                if e.stdout:
                    text=e.stdout.decode(errors='replace') if isinstance(e.stdout,bytes) else e.stdout
                    print(text,end='',flush=True)
                return [{'stage':stage,'fails':['fight check timed out after 600 seconds']}]
        # Start the longest dedicated fights first.
        ordered=sorted(stages,key=lambda st: 0 if st not in GENERIC else 1)
        results=[]
        with concurrent.futures.ThreadPoolExecutor(max_workers=jobs) as pool:
            futures=[pool.submit(worker,st) for st in ordered]
            for f in futures:
                results.extend(f.result())
        results.sort(key=lambda r:stages.index(r['stage']))
        return results


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--site',default=os.path.abspath(os.path.join(HERE,'..','..')))
    ap.add_argument('--only',default='')
    ap.add_argument('--aoi',action='store_true',help='switch the lead to Aoi with the world swap button before the fight')
    ap.add_argument('--static-only',action='store_true',help='run the direct-hurt scan, fight discovery and coverage checks without a browser')
    ap.add_argument('--runtime-on-failure',action='store_true',help='also play the runtime fights if preflight fails (regression diagnosis)')
    ap.add_argument('--self-test',action='store_true',help='print the new-boss discovery self-test')
    ap.add_argument('--jobs',type=int,default=min(3,max(1,os.cpu_count() or 1)),help='number of fights to play in parallel')
    ap.add_argument('--_inner-self-test',dest='inner',action='store_true',help=argparse.SUPPRESS)
    a=ap.parse_args()
    site=os.path.abspath(a.site)
    if a.jobs<1:ap.error('--jobs must be at least 1')
    only=[x for x in a.only.split(',') if x]
    if 'bando' in only:
        tables={'STAGES':STAGES,'FIGHT_IDS':FIGHT_IDS,'MECHANICS':MECHANICS,'ATTACKS':ATTACKS}
        for name,table in tables.items():table['bando']=DIAGNOSTIC[name]
        ACTIVE_DIAGNOSTICS.add('bando')
    unknown=[x for x in only if x not in STAGES]
    if unknown:ap.error('unknown fight(s): '+', '.join(unknown))

    worker=os.environ.get('FV_WORKER')
    if worker:
        with tempfile.TemporaryDirectory(prefix='ch1_fv_') as td:
            os.environ['SWEEP_OUT']=td
            res=asyncio.run(run(site,only,a.aoi))
        with open(worker,'w') as f:json.dump(res,f)
        sys.exit(0)

    if a.self_test:
        tests=self_test()
        tests += new_boss_self_test(verbose=True)
        for err in tests:print('FAIL self-test: '+err)
        print(('FAIL' if tests else 'PASS')+' self-test')
        sys.exit(1 if tests else 0)

    found,errors=preflight(site)
    if not a.inner:
        errors += self_test()
        if not any('self-test' in e for e in errors):
            print('PASS self-test: direct hurt scans and new uncovered boss detection')
    covered={v:k for k,v in FIGHT_IDS.items()}
    covered.update(JOINT_COVERAGE)
    for fid in sorted(found):
        if fid in ALLOWLIST:
            print('DISCOVERED %s: allowlisted: %s'%(fid,ALLOWLIST[fid]))
        elif fid in covered:
            print('DISCOVERED %s: covered by %s'%(fid,covered[fid]))
        else:
            print('DISCOVERED %s: UNCOVERED'%fid)
    for err in errors:
        print('FAIL ch1_subboss_fighter_visible_check static: '+err)
    if not errors:
        print('PASS static hero-hurt scan and boss discovery (%d fights discovered)'%len(found))
    if a.static_only or (errors and not a.runtime_on_failure):
        print(('FAIL ' if errors else 'PASS ')+'ch1_subboss_fighter_visible_check')
        sys.exit(1 if errors else 0)

    stages=[st for st in STAGES if (st in only if only else FIGHT_IDS.get(st) not in ALLOWLIST)]
    if a.jobs>1 and len(stages)>1:
        res=parallel_run(site,stages,a.aoi,a.jobs)
    else:
        with tempfile.TemporaryDirectory(prefix='ch1_fv_') as td:
            os.environ['SWEEP_OUT']=td
            res=asyncio.run(run(site,only,a.aoi))
    ok=not errors and bool(res) and all(not r['fails'] for r in res)
    for r in res:
        print(('PASS ' if not r['fails'] else 'FAIL ')+'ch1_subboss_fighter_visible_check %s: samples=%s hidden=%s attacks=%s hurt=%s %s'%(
            r['stage'],r.get('samples'),r.get('bad'),r.get('attacks'),r.get('hurt_samples'),'; '.join(r['fails'])))
    print(('PASS ' if ok else 'FAIL ')+'ch1_subboss_fighter_visible_check')
    sys.exit(0 if ok else 1)

if __name__=='__main__':
    main()
