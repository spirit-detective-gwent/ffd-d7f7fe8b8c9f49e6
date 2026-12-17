#!/usr/bin/env python3
"""menu_tabs_check: the pause-menu tabs Player, Equipment, Bag, Bond and Settings at 390x844 (touch) must agree with the current
Chapter 1 / Chapter 2 build. Report-only: it never edits the game, serves a PRIVATE COPY of index.html, and never writes into the worktree
except its own out/ and (with --accept) golden/ folders.  Companion docs: tools/menu_tabs_check/README.md, docs/handoff/MENU_TABS_FOR_BOT2.md.

  /workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py                 # everything (baseline + tracked known issues)
  ... --only bag.legacy_patch_nan           # one scenario id (repeatable; fnmatch globs like 'bag.*' work)
  ... --strict                              # tracked known issues count as FAIL (use once all fixes landed)
  ... --scenarios my.json --list            # extra/replacement scenario files; list ids
  ... --accept-fixed                        # issues that now pass (FIXED) become required checks in their scenario file
  ... --accept                              # rewrite golden text snapshots for the selected baseline scenarios
  ... --add-scenario my.id --tab bag --fixture pub__ch2_late --preset gear_all --has "Hot Ramen" --not NaN
"""
import argparse, asyncio, json, os, re, sys, time, glob, fnmatch, shutil, subprocess, tempfile, difflib
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
WT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(WT, 'tools', 'save_check'))
import sclib   # shared harness: private-copy site, own Chromium + HTTP server, 390x844 touch context, console capture

TABS = ['home', 'player', 'equip', 'bag', 'bond', 'set', 'saves']
SEVERITIES = ['must', 'should', 'polish', 'decision']
AUTO_ALL = ['console', 'overflow', 'badtext', 'img']

# ------------------------------------------------------------------------------------------------ in-page snippets
JS_SCOPE_TEXT = r"""(sel)=>{var el=null;if(sel){el=document.querySelector(sel)}else{var s=document.querySelector('#settings.on');if(s&&s.offsetParent)el=s;else el=document.querySelector('#wpause.on')||document.querySelector('#wpause')}
 return el?(el.innerText||''):null}"""
JS_AUTO = r"""(sel)=>{var el=sel?document.querySelector(sel):null;if(!el){var s=document.querySelector('#settings.on');if(s&&s.offsetParent)el=s;else el=document.querySelector('#wpause.on')||document.querySelector('#wpause')}
 if(!el)return {none:1};var t=el.innerText||'';var o={bad:[],img:[],ox:[]};
 var m=t.match(/NaN|undefined|\bnull\b|\[object|Infinity/g);if(m)o.bad=m.slice(0,5);
 el.querySelectorAll('img').forEach(function(i){if(i.offsetParent!==null&&(!i.complete||!i.naturalWidth))o.img.push((i.getAttribute('src')||'').slice(-60))});
 el.querySelectorAll('*').forEach(function(e){if(e.offsetParent===null)return;var r=e.getBoundingClientRect();if(r.width&&(r.right>391||r.left<-1)){
   var p=e.parentElement,sc=false;while(p&&p!==el){var ox=getComputedStyle(p).overflowX;if(ox==='auto'||ox==='scroll'||ox==='hidden'){sc=true;break}p=p.parentElement}
   if(!sc)o.ox.push((e.tagName+'.'+String(e.className)).slice(0,40)+':'+Math.round(r.left)+'-'+Math.round(r.right))}});
 o.ox=o.ox.slice(0,6);o.sw=document.documentElement.scrollWidth;return o}"""
JS_VISIBLE_HELPERS = r"""function vis(e){if(!e)return false;var r=e.getBoundingClientRect();if(!(r.width>0&&r.height>0))return false;var cs=getComputedStyle(e);return cs.visibility!=='hidden'&&cs.display!=='none'}
 function pick(a){var l=[].slice.call(document.querySelectorAll(a.sel));if(a.text)l=l.filter(function(e){return (e.textContent||'').indexOf(a.text)>=0});if(a.re)l=l.filter(function(e){return new RegExp(a.re,'i').test(e.textContent||'')});if(!a.hidden_ok)l=l.filter(vis);return l}"""
JS_QUERY = "(a)=>{" + JS_VISIBLE_HELPERS + r"""
 var l=pick(a);
 if(a.q==='count')return {n:l.length};
 if(a.q==='size'){return {n:l.length,sizes:l.map(function(e){var r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),(e.textContent||e.getAttribute('aria-label')||e.className||'').trim().slice(0,24)]})}}
 if(a.q==='viewport'){return {n:l.length,rects:l.map(function(e){var r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),(e.textContent||'').trim().slice(0,24)]}),h:innerHeight}}
 if(a.q==='attr'){return {n:l.length,vals:l.map(function(e){return e.getAttribute(a.attr)||''})}}
 return {n:l.length}}"""
JS_CONTRAST = "(a)=>{" + JS_VISIBLE_HELPERS + r"""
 function parse(c){var m=/rgba?\(([^)]+)\)/.exec(c||'');if(!m)return null;var p=m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
 function lum(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b)}
 function over(fg,bg){var q=fg.a;return {r:fg.r*q+bg.r*(1-q),g:fg.g*q+bg.g*(1-q),b:fg.b*q+bg.b*(1-q),a:1}}
 function bgOf(e){var st=[],n=e,img=false;while(n&&n.nodeType===1){var cs=getComputedStyle(n),c=parse(cs.backgroundColor);if(c&&c.a>0)st.push(c);if(c&&c.a>=1)break;if(cs.backgroundImage&&cs.backgroundImage!=='none'&&!(c&&c.a>=1))img=true;n=n.parentElement}
  var base={r:255,g:255,b:255,a:1};for(var i=st.length-1;i>=0;i--)base=over(st[i],base);return {c:base,img:img}}
 var l=pick(a),worst=null,rows=[];
 l.forEach(function(e){var cs=getComputedStyle(e),fg=parse(cs.color);if(!fg)return;var op=1,n=e;while(n&&n.nodeType===1){op*=parseFloat(getComputedStyle(n).opacity);n=n.parentElement}
  var b=bgOf(e);var f2=over({r:fg.r,g:fg.g,b:fg.b,a:fg.a*op},b.c);var L1=lum(f2),L2=lum(b.c),hi=Math.max(L1,L2),lo=Math.min(L1,L2),ratio=(hi+0.05)/(lo+0.05);
  rows.push({ratio:Math.round(ratio*100)/100,t:(e.textContent||'').trim().slice(0,24),img:b.img});if(!worst||ratio<worst)worst=ratio});
 return {n:l.length,worst:worst===null?null:Math.round(worst*100)/100,rows:rows.slice(0,8)}}"""
JS_TAP_POINT = "(a)=>{" + JS_VISIBLE_HELPERS + r"""
 var l=pick(a),e=l[a.i||0];if(!e)return null;if(a.scroll!==false){var r0=e.getBoundingClientRect();if(r0.top<0||r0.bottom>innerHeight)e.scrollIntoView({block:'nearest'})}var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]}"""
PSTATE = r"""(function(){var T=document.getElementById('title'),r=W.ryo&&W.ryo.el;return {on:!!W.on,titleShown:!!(T&&T.offsetParent!==null&&getComputedStyle(T).display!=='none'),veil:!!document.getElementById('svBoot'),ryo:!!W.ryo}})()"""

def inject_js(storage):
    items = {k: (v if isinstance(v, str) else json.dumps(v, separators=(',', ':'))) for k, v in storage.items()}
    return "(function(){try{if(sessionStorage.getItem('__sc_inj'))return;sessionStorage.setItem('__sc_inj','1');var S=%s;for(var k in S)localStorage.setItem(k,S[k])}catch(e){}})()" % json.dumps(items)

def norm_text(t):
    return ' | '.join(x.strip() for x in re.split(r'\n+', t or '') if x.strip())

# ------------------------------------------------------------------------------------------------ scenario files
def load_scenarios(paths):
    pre, scs, sts = {}, {}, {}
    order = []
    for p in paths:
        d = json.load(open(p, encoding='utf-8'))
        pre.update(d.get('presets', {}))
        for s in d.get('scenarios', []):
            if 'id' not in s: raise SystemExit('%s: a scenario has no id' % p)
            if s['id'] not in scs: order.append(s['id'])
            scs[s['id']] = s
        for s in d.get('static', []):
            if s['id'] not in sts: order.append(s['id'])
            sts[s['id']] = s
    return pre, scs, sts, order

def default_files():
    f = [os.path.join(HERE, 'scenarios.json')]
    f += sorted(glob.glob(os.path.join(HERE, 'scenarios.d', '*.json')))
    return f

# ------------------------------------------------------------------------------------------------ static checks
def fn_bodies(text, name):
    """every definition of function NAME (function NAME(...) { ... } or NAME = function (...) { ... }); body ends at the first line starting with '}'"""
    out = []
    for m in re.finditer(r'(?m)^(?:function\s+%s\s*\(|%s\s*=\s*function\s*\()' % (re.escape(name), re.escape(name)), text):
        e = text.find('\n}', m.start())
        out.append(text[m.start(): (e + 2) if e > 0 else len(text)])
    return out

def run_static(sc, html):
    kind = sc.get('kind', 'regex'); fails = []; notes = []
    if kind == 'version_sync':
        b = re.search(r'window\.FFF_BUILD\s*=\s*"v?([0-9]+)"', html)
        vs = re.findall(r"textContent\s*=\s*'v(\d+\.\d+\.\d+)'", html)
        tag = re.search(r'class="vtag"[^>]*>v(\d+\.\d+\.\d+)<', html)
        if not b: fails.append('window.FFF_BUILD not found')
        if not vs: fails.append("no  $('#ver').textContent = 'vX.Y.Z'  found")
        if not tag: fails.append('title .vtag version text not found')
        if b and vs and tag:
            digs = set([b.group(1)] + [v.replace('.', '') for v in vs] + [tag.group(1).replace('.', '')])
            if len(digs) != 1: fails.append('version mismatch: FFF_BUILD=%s #ver/vtag=%s / %s' % (b.group(1), vs, tag.group(1)))
            else: notes.append('version v%s consistent (FFF_BUILD, #ver, title tag)' % tag.group(1))
        return fails, notes
    rx = re.compile(sc['re'], re.S | (re.I if sc.get('ignore_case') else 0))
    if sc.get('fn'):
        bodies = fn_bodies(html, sc['fn'])
        if not bodies: return ['function %s not found' % sc['fn']], notes
        which = sc.get('which', 'last')
        bodies = bodies[:1] if which == 'first' else bodies[-1:] if which == 'last' else bodies
        region = '\n'.join(bodies)
    else: region = html
    hit = rx.search(region)
    if sc.get('must', 'match') == 'match':
        if not hit: fails.append('expected /%s/ in %s' % (sc['re'], sc.get('fn') and (sc['fn'] + '()') or 'index.html'))
    else:
        if hit: fails.append('/%s/ still present%s: ...%s...' % (sc['re'], sc.get('fn') and (' in ' + sc['fn'] + '()') or '', region[max(0, hit.start() - 30): hit.end() + 30].replace('\n', ' ')))
    return fails, notes

# ------------------------------------------------------------------------------------------------ one runtime scenario
class Ctx:
    def __init__(s, r, pg): s.r, s.pg, s.tab, s.texts, s.autos, s.log = r, pg, None, {}, {}, []

async def boot(sc, p, port, site, presets):
    fx_id = sc.get('fixture')
    if not fx_id: raise RuntimeError('scenario has no "fixture" (a tools/save_check/corpus id such as pub__ch2_late)')
    fp = os.path.join(sclib.CORPUS, fx_id + '.json')
    if not os.path.exists(fp): raise RuntimeError('unknown fixture %s (see tools/save_check/corpus)' % fx_id)
    fx = json.load(open(fp)); storage = dict(fx['storage'])
    for k, v in (sc.get('storage') or {}).items():
        storage[k] = storage[v[1:]] if isinstance(v, str) and v.startswith('@') and v[1:] in storage else v
    r = sclib.Run(p, port, site); pg = await r.open(inject_js(storage))
    await r.goto(); await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(1800)
    c = await pg.evaluate("(function(){var e=document.querySelector('#btnStory');if(!e||e.offsetParent===null)return null;var b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")
    if c: await pg.touchscreen.tap(*c)
    for i in range(60):
        st = await r.ev(PSTATE)
        if isinstance(st, dict) and st.get('on') and st.get('ryo') and not st.get('veil') and not st.get('titleShown'): break
        await sclib.skipall(pg, 1); await pg.wait_for_timeout(400)
    else: raise RuntimeError('game never reached the map (fixture %s)' % fx_id)
    await r.ev("W.dlg=false;W.cut=false;W.busy=false;W.paused=false;1")
    for name in sc.get('presets', []):
        if name not in presets: raise RuntimeError('unknown preset "%s"' % name)
        res = await r.ev(presets[name]['js'])
        if isinstance(res, dict) and '__err' in res: raise RuntimeError('preset %s failed: %s' % (name, res['__err']))
        if isinstance(res, str) and res.startswith('ERR'): raise RuntimeError('preset %s: %s' % (name, res))
    if sc.get('js'):
        res = await r.ev(sc['js'])
        if isinstance(res, dict) and '__err' in res: raise RuntimeError('scenario js failed: %s' % res['__err'])
    return r, pg

JS_SIG = r"""()=>{var el=document.querySelector('#settings.on')||document.querySelector('#wpause')||document.body;return (el.innerText||'').length+':'+el.getElementsByTagName('*').length+':'+(document.querySelector('#wpause')||{}).className}"""
JS_OVERLAY = r"""()=>{var e=document.getElementById('wlvc'),b=e&&e.querySelector('.wnext');if(!e||!b||e.offsetParent===null&&getComputedStyle(e).position!=='fixed')return null;var r=b.getBoundingClientRect();return r.width?[r.x+r.width/2,r.y+r.height/2]:null}"""
async def dismiss_overlays(pg):
    """the game can pop the Bond Level Up card ('Nice!') over a menu (a save whose bond XP crosses a level); tap it away like a player would"""
    for _ in range(3):
        c = await pg.evaluate(JS_OVERLAY)
        if not c: return
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(500)

async def settle(pg, tries=30):
    """wait until the open menu stops changing (same text length / node count / classes for 3 polls ~ 0.45 s); max ~4.5 s"""
    last, n = None, 0
    await dismiss_overlays(pg)
    for _ in range(tries):
        sig = await pg.evaluate(JS_SIG)
        n = n + 1 if sig == last else 0; last = sig
        if n >= 3: return
        await pg.wait_for_timeout(150)

# Built-in "did the tap land?" checks for menu taps that flaked under load (the game swallowed the first touch while the pause
# menu was still sliding in / re-rendering). A scenario step can give its own "until" (a JS expression that must turn truthy).
JS_SETTINGS_UP = "(function(){var s=document.getElementById('settings');if(!s)return false;var b=s.querySelector('[data-a=setx]');if(!b)return false;var r=b.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(s).display!=='none'&&getComputedStyle(s).visibility!=='hidden'})()"
def default_until(sel, text):
    if sel.replace(' ', '') in ('[data-a="go"][data-s="set"]', '#wpause[data-a="go"][data-s="set"]'): return JS_SETTINGS_UP
    if '.ph-switch' in sel and text: return "(function(){var e=document.querySelector('.ph-switch .on');return !!e&&e.textContent.trim()===%s})()" % json.dumps(text)
    return None

async def _locate(ctx, sel, text, i, re_, scroll, polls=40):
    c = prev = None
    for _ in range(polls):
        c = await ctx.pg.evaluate(JS_TAP_POINT, {'sel': sel, 'text': text, 're': re_, 'i': i, 'scroll': scroll})
        if c and prev and all(abs(c[k] - prev[k]) < 0.6 for k in range(4)): return c   # found and not moving (menu slide-in animations)
        prev = c; await ctx.pg.wait_for_timeout(120)
    return c

async def _truthy(ctx, expr):
    try:
        v = await ctx.r.ev(expr)
    except Exception:
        return False
    return bool(v) and not (isinstance(v, dict) and '__err' in v)

async def tap(ctx, sel, text=None, i=0, re_=None, wait=600, scroll=True, until=None, tries=3):
    """tap the i-th visible match with a real touch at its centre; polls up to ~8 s for it to appear (slow machines / parallel browsers).
    until: JS expression that must become truthy after the tap (default: built-in check for known menu taps, else none). If it does not
    within ~2.5 s, the target is located again and re-tapped (up to tries times) -- a swallowed touch is a harness timing issue, not a game bug."""
    if until is None: until = default_until(sel, text)
    for attempt in range(max(1, tries if until else 1)):
        await settle(ctx.pg)
        if until and attempt and await _truthy(ctx, until): return
        c = await _locate(ctx, sel, text, i, re_, scroll)
        if not c:
            if until and attempt and await _truthy(ctx, until): return
            raise RuntimeError('tap target not found/visible: %s%s' % (sel, (' text=%r' % text) if text else ''))
        await ctx.pg.touchscreen.tap(c[0], c[1]); await ctx.pg.wait_for_timeout(wait); await settle(ctx.pg)
        if not until: return
        for _ in range(17):
            if await _truthy(ctx, until): await settle(ctx.pg); return
            await ctx.pg.wait_for_timeout(150)
    raise RuntimeError('tap on %s%s did not take effect after %d tries (until: %s)' % (sel, (' text=%r' % text) if text else '', tries, until[:120]))

async def do_open(ctx, tab):
    if tab not in TABS: raise RuntimeError('unknown tab %r (one of %s)' % (tab, TABS))
    res = await ctx.r.ev("(function(){try{pause('%s')}catch(e){return 'ERR '+e.message}return 1})()" % tab)
    if res != 1: raise RuntimeError('pause(%s) failed: %s' % (tab, res))
    await ctx.pg.wait_for_timeout(750); await settle(ctx.pg); ctx.tab = tab

async def scope_text(ctx, sel=None):
    return await ctx.pg.evaluate(JS_SCOPE_TEXT, sel)

async def eval_assert(ctx, a):
    """returns (ok, detail)"""
    t = a['type']; pg = ctx.pg
    if t in ('text_has', 'text_not'):
        txt = await scope_text(ctx, a.get('scope'))
        if txt is None: return False, 'scope %s not found' % (a.get('scope') or 'visible menu/settings')
        flat = norm_text(txt)
        if 're' in a: hit = re.search(a['re'], flat, re.I if a.get('ignore_case', True) else 0); what = '/%s/' % a['re']
        else: hit = a['value'].lower() in flat.lower() if a.get('ignore_case', True) else a['value'] in flat; what = repr(a['value'])
        if t == 'text_has': return bool(hit), ('found %s' % what) if hit else ('missing %s in: %s' % (what, flat[:160]))
        return (not hit), ('absent %s' % what) if not hit else ('unexpected %s%s' % (what, (' -> "%s"' % hit.group(0)) if hasattr(hit, 'group') else ''))
    if t == 'no_bad_text':
        o = await pg.evaluate(JS_AUTO, a.get('scope')); return (not o.get('bad')), ('clean' if not o.get('bad') else 'found %s' % o['bad'])
    if t == 'no_overflow_x':
        o = await pg.evaluate(JS_AUTO, a.get('scope')); return (not o.get('ox')), ('none' if not o.get('ox') else '%s' % o['ox'])
    if t == 'no_broken_img':
        o = await pg.evaluate(JS_AUTO, a.get('scope')); return (not o.get('img')), ('none' if not o.get('img') else '%s' % o['img'])
    if t in ('visible', 'absent'):
        o = await pg.evaluate(JS_QUERY, dict(a, q='count', sel=a['selector']))
        ok = o['n'] > 0 if t == 'visible' else o['n'] == 0
        return ok, '%s x%d' % (a['selector'], o['n'])
    if t == 'count':
        o = await pg.evaluate(JS_QUERY, dict(a, q='count', sel=a['selector'])); n = o['n']
        ok = n >= a.get('min', 0) and n <= a.get('max', 10 ** 9)
        return ok, '%s: %d (want %s..%s)' % (a['selector'], n, a.get('min', 0), a.get('max', 'any'))
    if t == 'attr':
        o = await pg.evaluate(JS_QUERY, dict(a, q='attr', sel=a['selector']))
        if not o['n']: return False, 'no %s' % a['selector']
        ok = any(re.search(a['re'], v) for v in o['vals']); return ok, 'values %s' % [v[:60] for v in o['vals'][:3]]
    if t == 'min_size':
        o = await pg.evaluate(JS_QUERY, dict(a, q='size', sel=a['selector'])); mn = a.get('min', 40); ax = a.get('axis', 'both')
        if not o['n']: return False, 'no visible %s' % a['selector']
        def good(sz): return (sz[0] >= mn if ax in ('both', 'width') else True) and (sz[1] >= mn if ax in ('both', 'height') else True)
        goods = [good(s) for s in o['sizes']]
        ok = any(goods) if a.get('mode') == 'any' else all(goods)
        bad = ['%s %dx%d' % (s[2], s[0], s[1]) for s, g in zip(o['sizes'], goods) if not g]
        return ok, ('all >=%dpx' % mn) if ok else ('under %dpx: %s' % (mn, bad[:5]))
    if t == 'in_viewport':
        o = await pg.evaluate(JS_QUERY, dict(a, q='viewport', sel=a['selector']))
        if not o['n']: return False, 'no visible %s' % a['selector']
        ok = all(r_[0] >= 0 and r_[1] <= o['h'] + 0.5 for r_ in o['rects'])
        return ok, 'top/bottom %s (screen height %d)' % ([r_[:2] for r_ in o['rects'][:3]], o['h'])
    if t == 'contrast':
        o = await pg.evaluate(JS_CONTRAST, dict(a, sel=a['selector']))
        if not o['n']: return False, 'no visible %s' % a['selector']
        mn = a.get('min', 4.5); ok = o['worst'] is not None and o['worst'] >= mn
        return ok, 'worst contrast %s:1 (min %s:1) %s' % (o['worst'], mn, [(x['t'], x['ratio']) for x in o['rows'][:4]])
    if t == 'doll_art':
        key = a['expect']
        res = await ctx.r.ev("(function(){var el=document.querySelector('.doll-art');if(!el)return 'no .doll-art on screen';var bg=el.style.backgroundImage||'';var u=IMG[%s];if(!u)return 'IMG[%s] missing (art not in the build)';return bg.indexOf(u)>=0?'ok':'doll shows '+bg.slice(0,70)+' not '+%s})()" % (json.dumps(key), key, json.dumps(key)))
        return res == 'ok', ('doll art = %s' % key) if res == 'ok' else str(res)
    if t == 'js':
        res = await ctx.r.ev(a['expr'])
        if isinstance(res, dict) and '__err' in res: return False, 'js error: %s' % res['__err']
        ok = bool(res) if 'equals' not in a else (res == a['equals'])
        return ok, '%s -> %s' % (a.get('label') or a['expr'][:70], json.dumps(res)[:100])
    if t == 'tab_visible':
        o = await pg.evaluate(JS_QUERY, {'q': 'count', 'sel': '#wpause [data-a="go"][data-s="%s"]' % a['tab']})
        return o['n'] > 0, 'Menu entry %s x%d' % (a['tab'], o['n'])
    raise RuntimeError('unknown assert type %r' % t)

async def run_auto(ctx, autos, label, res):
    o = await ctx.pg.evaluate(JS_AUTO, None)
    if o.get('none'): return
    if 'badtext' in autos and o['bad']: res.append(('auto:no_bad_text @' + label, False, 'found %s' % o['bad']))
    if 'img' in autos and o['img']: res.append(('auto:no_broken_img @' + label, False, '%s' % o['img']))
    if 'overflow' in autos and o['ox']: res.append(('auto:no_overflow_x @' + label, False, '%s' % o['ox']))

async def run_runtime(sc, p, port, site, presets, out_dir, args):
    t0 = time.time(); fails = []; passes = []; err = None; snaps = {}
    tracked_default = bool(sc.get('known_issue')); autos = sc.get('auto', AUTO_ALL)
    r = pg = None
    try:
        r, pg = await boot(sc, p, port, site, presets); ctx = Ctx(r, pg)
        for a in sc.get('setup_asserts', []):
            ok, d = await eval_assert(ctx, a)
            if not ok: raise RuntimeError('setup assert failed (the scenario state is stale): %s' % d)
        steps = list(sc.get('steps', []))
        if sc.get('tabs'): steps = [{'open': t} for t in sc['tabs']] + steps
        elif sc.get('tab'): steps = [{'open': sc['tab']}] + steps
        results = []   # (name, ok, detail, tracked)
        for n, st in enumerate(steps):
            if 'open' in st:
                await do_open(ctx, st['open']); snaps[st['open']] = norm_text(await scope_text(ctx)); tmp = []
                await run_auto(ctx, autos, st['open'], tmp); results += [(a, b, c, False) for a, b, c in tmp]
            elif 'tap' in st: await tap(ctx, st['tap'], st.get('text'), st.get('i', 0), st.get('re'), st.get('wait', 600), st.get('scroll', True), st.get('until'), st.get('tries', 3))
            elif 'eval' in st:
                res = await r.ev(st['eval'])
                if isinstance(res, dict) and '__err' in res: raise RuntimeError('step %d eval failed: %s' % (n, res['__err']))
                await pg.wait_for_timeout(st.get('wait', 200))
            elif 'wait' in st: await pg.wait_for_timeout(int(st['wait']))
            else: raise RuntimeError('step %d: unknown step %s' % (n, list(st.keys())))
            for a in st.get('expect', []):
                ok, d = await eval_assert(ctx, a); results.append((a.get('name') or ('%s %s' % (a['type'], a.get('selector') or a.get('value') or a.get('re') or '')), ok, d, bool(a.get('known_issue', tracked_default))))
        if not sc.get('tabs'): snaps['final'] = norm_text(await scope_text(ctx))
        tmp = []; await run_auto(ctx, autos, 'end', tmp); results += [(a, b, c, False) for a, b, c in tmp]
        for a in sc.get('asserts', []):
            ok, d = await eval_assert(ctx, a)
            results.append((a.get('name') or ('%s %s' % (a['type'], a.get('selector') or a.get('value') or a.get('re') or '')), ok, d, bool(a.get('known_issue', tracked_default))))
        if 'console' in autos and r.errs: results.append(('auto:console_errors', False, '; '.join(r.errs[:3]), False))
        if sc.get('golden'):
            gp = os.path.join(HERE, 'golden', sc['id'] + '.json')
            if args.accept: json.dump(snaps, open(gp, 'w'), indent=1, ensure_ascii=False); results.append(('golden', True, 'accepted -> golden/%s.json' % sc['id'], False))
            elif not os.path.exists(gp): results.append(('golden', False, 'no golden yet: review the output, then run with --accept --only %s' % sc['id'], False))
            else:
                old = json.load(open(gp, encoding='utf-8'))
                if old == snaps: results.append(('golden', True, 'text unchanged (%d views)' % len(snaps), False))
                else:
                    d = []
                    for k in sorted(set(old) | set(snaps)):
                        if old.get(k) != snaps.get(k):
                            a_ = (old.get(k) or '').split(' | '); b_ = (snaps.get(k) or '').split(' | ')
                            ch = [l for l in difflib.unified_diff(a_, b_, lineterm='', n=0) if l[:1] in '+-' and l[:3] not in ('+++', '---')]
                            d.append('%s: %s' % (k, '; '.join(ch[:6])[:300]))
                    results.append(('golden', False, 'text changed (if intended: --accept --only %s) :: %s' % (sc['id'], ' || '.join(d)[:700]), False))
        if args.shots or any((not ok) for _, ok, _, _ in results):
            os.makedirs(out_dir, exist_ok=True); await pg.screenshot(path=os.path.join(out_dir, sc['id'] + '.png'))
    except Exception as e:
        err = '%s: %s' % (type(e).__name__, str(e)[:400]); results = locals().get('results', [])
        try:
            if pg:
                os.makedirs(out_dir, exist_ok=True); await pg.screenshot(path=os.path.join(out_dir, sc['id'] + '.error.png'))
                err += ' | screen: ' + str(await pg.evaluate("(function(){var o=[];document.querySelectorAll('body *').forEach(function(e){var r=e.getBoundingClientRect(),cs=getComputedStyle(e);if(r.width>100&&r.height>100&&cs.visibility!=='hidden'&&cs.display!=='none'&&e.id&&/^(w|wlvc|wdlg|settings|title|svBoot)/.test(e.id)&&e.offsetParent!==null)o.push(e.id+'.'+String(e.className).slice(0,20))});return o.slice(0,8).join(',')})()"))[:200]
        except Exception: pass
    finally:
        if r: await r.close()
    return {'id': sc['id'], 'title': sc.get('title', ''), 'kind': 'runtime', 'severity': sc.get('severity'), 'issue': sc.get('issue'), 'fix': sc.get('fix'),
            'error': err, 'results': [{'name': a, 'ok': b, 'detail': c, 'tracked': d} for a, b, c, d in results], 'secs': round(time.time() - t0, 1), 'known_issue': tracked_default}

def classify(item, strict):
    if item.get('error'): return 'ERROR'
    rs = item['results']; bad = [x for x in rs if not x['ok']]
    hard = [x for x in bad if not x['tracked']]; soft = [x for x in bad if x['tracked']]
    if hard: return 'FAIL'
    if soft: return 'FAIL' if strict else 'KNOWN'
    if any(x['tracked'] for x in rs) or item.get('known_issue'): return 'FIXED'
    return 'PASS'

# ------------------------------------------------------------------------------------------------ add-scenario helper
def add_scenario(args):
    path = args.file or os.path.join(HERE, 'scenarios.d', 'custom.json')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    d = json.load(open(path)) if os.path.exists(path) else {'presets': {}, 'scenarios': []}
    asserts = [{'type': 'text_has', 'value': v} for v in args.has] + [{'type': 'text_not', 'value': v} for v in args.nothas]
    sc = {'id': args.add_scenario, 'title': args.title or ('TODO describe ' + args.add_scenario), 'fixture': args.fixture, 'presets': args.preset, 'tab': args.tab, 'steps': [], 'asserts': asserts or [{'type': 'no_bad_text'}]}
    if args.known_issue: sc['known_issue'] = True; sc['severity'] = 'must'; sc['issue'] = 'TODO where this was reported'
    d.setdefault('scenarios', [])
    d['scenarios'] = [s for s in d['scenarios'] if s.get('id') != sc['id']] + [sc]
    json.dump(d, open(path, 'w'), indent=1, ensure_ascii=False); open(path, 'a').write('\n')
    print('wrote scenario %s -> %s\n%s' % (sc['id'], os.path.relpath(path, WT), json.dumps(sc, indent=1, ensure_ascii=False)))

# ------------------------------------------------------------------------------------------------ --accept-fixed helper
def accept_fixed_one(files, sid):
    """flip known_issue -> false for SID in the LAST scenario file that defines it (later files override earlier ones)"""
    for path in reversed(files):
        d = json.load(open(path, encoding='utf-8'))
        for key in ('scenarios', 'static'):
            for s in d.get(key, []):
                if s.get('id') != sid: continue
                s['known_issue'] = False; s['fixed_on'] = time.strftime('%Y-%m-%d')
                if 'known' in s.get('tags', []): s['tags'] = [t for t in s['tags'] if t != 'known'] + ['fixed']
                for a in s.get('asserts', []) + [x for st in s.get('steps', []) for x in st.get('expect', [])]:
                    if a.get('known_issue'): a['known_issue'] = False
                with open(path, 'w', encoding='utf-8') as f: json.dump(d, f, indent=1, ensure_ascii=False); f.write('\n')
                return '%s is now a required check (known_issue false) in %s' % (sid, os.path.relpath(path, WT))
    return '%s: not found in %s' % (sid, [os.path.relpath(p, WT) for p in files])

# ------------------------------------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(description='Pause-menu tabs checker (Player, Equipment, Bag, Bond, Settings) at 390x844')
    ap.add_argument('--index', help='index.html to test (default <worktree>/index.html). Always served as a private copy')
    ap.add_argument('--rev', help='test this git revision of index.html instead (git show REV:index.html)')
    ap.add_argument('--scenarios', action='append', help='scenario JSON file (repeatable). Replaces scenarios.json + scenarios.d/*.json')
    ap.add_argument('--only', action='append', default=[], help='scenario id or fnmatch glob (repeatable, comma list ok)')
    ap.add_argument('--tag', action='append', default=[], help='only scenarios whose "tags" contain this (e.g. ch1, ch2, baseline, known)')
    ap.add_argument('--severity', action='append', default=[], help='only known-issue scenarios of this severity: must|should|polish|decision')
    ap.add_argument('--strict', action='store_true', help='tracked known issues count as FAIL (release gate once everything is fixed)')
    ap.add_argument('--static', action='store_true', help='static (source) checks only, no browser')
    ap.add_argument('--list', action='store_true', help='list scenario ids and exit')
    ap.add_argument('--accept', action='store_true', help='write golden text snapshots for the selected scenarios that have "golden": true')
    ap.add_argument('--jobs', type=int, default=3, help='parallel browsers (default 3)')
    ap.add_argument('--shots', action='store_true', help='save a screenshot of every scenario (failures always get one) into out/')
    ap.add_argument('--out', default=os.path.join(HERE, 'out'), help='report/screenshots folder (default tools/menu_tabs_check/out, rebuildable; delete before committing)')
    ap.add_argument('--add-scenario', metavar='ID', help='append a skeleton scenario to scenarios.d/custom.json (or --file) and exit')
    ap.add_argument('--file'); ap.add_argument('--title'); ap.add_argument('--tab', default='bag', choices=TABS); ap.add_argument('--fixture', default='pub__ch2_late')
    ap.add_argument('--preset', action='append', default=[]); ap.add_argument('--has', action='append', default=[]); ap.add_argument('--not', dest='nothas', action='append', default=[])
    ap.add_argument('--known-issue', action='store_true')
    ap.add_argument('--accept-fixed', action='store_true', help='for every tracked known issue that now passes (FIXED), flip "known_issue" to false in the scenario file it came from, so it is required from then on')
    args = ap.parse_args()
    if args.add_scenario: return add_scenario(args)
    files = args.scenarios or default_files()
    presets, scs, sts, order = load_scenarios(files)
    only = [x for o in args.only for x in o.split(',') if x]
    def sel(s):
        if only and not any(fnmatch.fnmatch(s['id'], o) for o in only): return False
        if args.tag and not any(t in s.get('tags', []) for t in args.tag): return False
        if args.severity and s.get('severity') not in args.severity: return False
        return True
    run_sc = [scs[i] for i in order if i in scs and sel(scs[i]) and not scs[i].get('disabled')]
    run_st = [sts[i] for i in order if i in sts and sel(sts[i]) and not sts[i].get('disabled')]
    if args.list:
        for i in order:
            s = scs.get(i) or sts.get(i); tg = 'KNOWN-ISSUE' if s.get('known_issue') else 'baseline'
            print('%-44s %-11s %-8s %s%s' % (i, tg, s.get('severity') or '', 'static ' if i in sts else '', s.get('title', '')))
        return 0
    if args.rev: html_bytes = sclib.git_show(WT, args.rev)
    else: html_bytes = open(args.index or os.path.join(WT, 'index.html'), 'rb').read()   # one read = the private copy for this whole run
    html = html_bytes.decode('utf-8')
    items = []
    for s in run_st:
        f, n = run_static(s, html)
        items.append({'id': s['id'], 'title': s.get('title', ''), 'kind': 'static', 'severity': s.get('severity'), 'issue': s.get('issue'), 'fix': s.get('fix'), 'error': None,
                      'results': [{'name': 'static', 'ok': not f, 'detail': (f[0] if f else (n[0] if n else 'ok')), 'tracked': bool(s.get('known_issue'))}], 'secs': 0, 'known_issue': bool(s.get('known_issue'))})
    if not args.static and run_sc:
        tmp = tempfile.mkdtemp(prefix='mtc_site_')
        try:
            site = sclib.make_site(os.path.join(tmp, 'site'), WT, html_bytes); srv, port = sclib.serve(site)
            os.makedirs(os.path.join(HERE, 'golden'), exist_ok=True)
            async def go():
                from playwright.async_api import async_playwright
                sem = asyncio.Semaphore(max(1, args.jobs))
                async with async_playwright() as p:
                    async def one(sc):
                        async with sem:
                            try: return await asyncio.wait_for(run_runtime(sc, p, port, site, presets, args.out, args), 420)
                            except Exception as e:
                                return {'id': sc['id'], 'title': sc.get('title', ''), 'kind': 'runtime', 'severity': sc.get('severity'), 'error': 'timeout/crash: %r' % e, 'results': [], 'secs': 0, 'known_issue': bool(sc.get('known_issue'))}
                    return await asyncio.gather(*[one(s) for s in run_sc])
            items += asyncio.run(go())
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    # ---- report
    cnt = {}; rows = []
    byid = {i: n for n, i in enumerate(order)}
    for it in sorted(items, key=lambda x: byid.get(x['id'], 0)):
        it['status'] = classify(it, args.strict); cnt[it['status']] = cnt.get(it['status'], 0) + 1; rows.append(it)
    mark = {'PASS': 'PASS ', 'FAIL': 'FAIL ', 'ERROR': 'ERROR', 'KNOWN': 'KNOWN', 'FIXED': 'FIXED'}
    for it in rows:
        print('%s %-42s %s %s' % (mark[it['status']], it['id'], ('[%s]' % it['severity']) if it.get('severity') and it['status'] in ('KNOWN', 'FIXED', 'FAIL') and it['known_issue'] else '', it['title'][:70]))
        if it['status'] in ('FAIL', 'ERROR', 'KNOWN'):
            if it.get('error'): print('        error: %s' % it['error'])
            for x in it['results']:
                if not x['ok']: print('        - %s: %s' % (x['name'], x['detail'][:260]))
            if it['status'] in ('KNOWN', 'FAIL') and it.get('issue'): print('        issue: %s' % it['issue'])
            if it['status'] == 'KNOWN' and it.get('fix'): print('        fix  : %s' % it['fix'])
        if it['status'] == 'FIXED': print('        now passes: flip "known_issue" to false (or delete it) in the scenario so it is required from here on')
    summ = ', '.join('%d %s' % (v, k) for k, v in sorted(cnt.items()))
    print('\nmenu_tabs_check: %d scenarios: %s  (%s)' % (len(rows), summ, 'strict' if args.strict else 'known issues tracked, not failing'))
    os.makedirs(args.out, exist_ok=True)
    json.dump({'when': time.strftime('%Y-%m-%d %H:%M:%S'), 'counts': cnt, 'strict': args.strict, 'items': rows}, open(os.path.join(args.out, 'report.json'), 'w'), indent=1, ensure_ascii=False)
    if args.accept_fixed:
        fixed = [it['id'] for it in rows if it['status'] == 'FIXED']
        if not fixed: print('--accept-fixed: nothing is FIXED in this run; no scenario file changed')
        for fid in fixed: print('--accept-fixed: %s' % accept_fixed_one(files, fid))
    return 1 if (cnt.get('FAIL') or cnt.get('ERROR')) else 0

if __name__ == '__main__':
    sys.exit(main())
