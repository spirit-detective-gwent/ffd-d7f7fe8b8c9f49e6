#!/workspace/pwenv/bin/python3
"""v6.5.68 FFF_SM tests: overkill tiers (3+ small / 5+ huge, plain single-hit cards only; not Double / Triple hits or combos),
cooldowns, tap-skip, and the result overlay (Ending B) on street / mini-boss / boss wins in Ch1 and Ch2 with the scorecard's
yen / grade / bond / new cards, then Continue back to the map with no softlock.
usage: test_slowmo.py [worktree] [port] [shots_dir] [only=a,b]
The page gets a test-only eval hook at serve time (as tools/escint does); index.html itself has no test hooks."""
import asyncio, functools, http.server, socketserver, threading, json, sys, socket, time, re
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else '.').resolve()
def freeport():
    k = socket.socket(); k.bind(('127.0.0.1', 0)); p = k.getsockname()[1]; k.close(); return p
PORT = int(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2] != '0' else freeport()
SHOTS = Path(sys.argv[3]) if len(sys.argv) > 3 else None
ONLY = None
for a in sys.argv[4:]:
    if a.startswith('only='): ONLY = a[5:].split(',')
RES = []
def ok(name, cond, info=''):
    RES.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:300] if info else ''), flush=True)

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (ROOT / 'index.html').read_bytes(); n = b'root.WORLD_API = {'
                assert raw.count(n) == 1
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(ROOT))); threading.Thread(target=h.serve_forever, daemon=True).start(); return h

async def ev(pg, code):
    return await pg.evaluate("(c)=>{try{var r=__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Skip|Next|Continue|OK|Close)/.test((e.textContent||'').trim())&&e.offsetParent!==null&&!e.closest('#smRes'));if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def skipall(pg, n=14):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(300); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)

HOOK = """(function(){window.__evs=[];window.__hk=function(){var A=FFF_UI.ST.events;if(!A||A.__hk)return;A.__hk=1;var p=A.push;A.push=function(s){window.__evs.push([Math.round(performance.now()),String(s)]);if(window.__evs.length>4000)window.__evs.splice(0,1000);return p.apply(this,arguments)}};window.__hk();if(!window.__hkI)window.__hkI=setInterval(window.__hk,50);return 1})()"""
QUIET = "(function(){root.FFF_NO_TUT=1;root.FFF_ESC_ROLL=0;root.FFF_AMB_BAN_MS=0;return 1})()"

async def boot(p, ch2=False):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3000)
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
    await ev(pg, QUIET)
    if ch2:
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg)
        await ev(pg, """(function(){SAVE.chapter=2;SAVE.ch1=1;SAVE.ch2=1;SAVE.bond=SAVE.bond||{};SAVE.bond.path='balanced';SAVE.bond.lock=1;try{STORY.ensure(SAVE)}catch(e){}
          var st=c2S();st.e=st.e||{};st.e.arrive=1;st.e.gymIn=1;st.e.genji=1;st.e.c2sRep=1;st.e.roam=1;st.e.called=1;st.e.c2lMap=1;try{c2QSync();save()}catch(e){};return 1})()""")
    else:
        await ev(pg, "(function(){try{unstage&&unstage()}catch(e){};SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()")
    await ev(pg, HOOK)
    return b, pg, errs

async def evs(pg): return await pg.evaluate("()=>window.__evs.slice()")
async def mark(pg): return (await pg.evaluate("()=>window.__evs.length"))
async def since(pg, i): return (await pg.evaluate("(i)=>window.__evs.slice(i)", i))

async def to_play(pg, ms=35000):
    t0 = time.time()
    while time.time() - t0 < ms / 1000:
        s = await ev(pg, "(function(){var S=FFF_UI.ST,b=S.b;return {ph:S.phase,turn:b?b.turn:null,busy:S.busy,over:b?b.over:null,ig:S.inGame}})()")
        if s and s.get('ph') == 'play' and s.get('turn') == 0 and not s.get('busy') and not s.get('over'): return True
        if s and s.get('ph') not in ('play',):
            await ev(pg, "(function(){var a=document.getElementById('btnAct');if(a&&a.offsetParent)a.click();return 1})()")
        await skipall(pg, 2); await pg.wait_for_timeout(350)
    return False

# set the target's HP and play one of the player's attack cards with the given damage (single hit unless hits>1)
PLAY = """(function(o){var S=FFF_UI.ST,b=S.b;var op=b.s[1];op.hp=o.hp;op.guard=0;op.dodge=0;if(op.shell)op.shell=0;var me=b.s[0];me.buff=0;me.spirit=40;if(o.cd){FFF_SM.cdH=performance.now()+3000;FFF_SM.cdS=performance.now()+6000}
  var c=me.hand.find(function(x){return x.t==='atk'})||me.hand[0];c.t='atk';c.v=o.v;c.hits=o.hits||1;delete c.pierce;delete c.crk;c.cost=0;
  if(o.combo){var c2=me.hand.find(function(x){return x!==c});c2.id=c.id;c2.t='atk';c2.v=o.v;c2.hits=1;c2.cost=0;c2.n=c.n;S.sel=c.u;S.combo=[c2.u];FFF_UI.render(false);return FFF_UI.playCommit()?'combo:'+c.id:'nocommit:'+document.getElementById('hint').textContent}
  S.sel=c.u;S.combo=[];FFF_UI.render(false);return FFF_UI.playCommit()?'play:'+c.id+':v'+o.v+':h'+(o.hits||1):'nocommit:'+document.getElementById('hint').textContent})"""
async def play(pg, hp, v, hits=1, combo=False, cd=False):
    assert await to_play(pg), 'not at play'
    return await ev(pg, PLAY + "(%s)" % json.dumps({'hp': hp, 'v': v, 'hits': hits, 'combo': combo, 'cd': cd}))

async def fight(pg, code, n_ok=True):
    await ev(pg, "(function(){" + code + ";return 1})()")
    await pg.wait_for_timeout(1500)
    return await to_play(pg, 25000)

def names(L): return [s for t, s in L]

async def t_overkill(p):
    b, pg, errs = await boot(p)
    ok('ch1 boot', not errs, errs)
    u = await ev(pg, """(function(){var S=FFF_UI.ST,R=document.getElementById('result'),sub=document.getElementById('rSub'),o={};var s0=S.story;
      S.story={ctx:{}};o.plain=FFF_SM.whyA(R);var h=document.createElement('span');h.className='hswap';sub.appendChild(h);o.hswap=FFF_SM.whyA(R);h.remove();
      S.story={ctx:{wave:{n:1}}};o.w1=FFF_SM.whyA(R);S.story={ctx:{wave:{n:2}}};o.w2=FFF_SM.whyA(R);S.story=s0;
      o.lw=Object.keys(FFF_SM.LW).length;o.spar=FFF_SM.lastWords('aoi',{ctx:{c2spar:1}});o.mini=FFF_SM.lastWords('mb_field',{mini:'mb_field',koLine:'KO!'});o.pack=FFF_SM.lastWords('drum',{mini:'hall_mon',koLine:'KO!'});return o})()""")
    ok('fallback to the scorecard only for hswap and wave 1', u and u['plain'] == '' and u['hswap'] == 'hswap' and u['w1'] == 'wave1' and u['w2'] == '', u)
    ok('last words: spar none, mini keeps its KO line, a pack member speaks its own', u and u['spar'] == '' and u['mini'] == 'KO!' and u['pack'] not in ('', 'KO!'), u)
    assert await fight(pg, "fight(['bully1','bully2','bully3','bully4'],false,{flv:1})"), 'fight 1'
    # 2 past = nothing
    i = await mark(pg); r = await play(pg, 2, 4); print('   play', r, flush=True); await pg.wait_for_timeout(2600); E = names(await since(pg, i))
    ok('overkill 2 past: no slow-mo', any(s.startswith('hit:1:4') for s in E) and not any(s.startswith('sm:ok') for s in E), [s for s in E if s.startswith(('hit', 'sm', 'down'))])
    # 3 past = small
    i = await mark(pg); r = await play(pg, 2, 5); await pg.wait_for_timeout(3400); L = await since(pg, i); E = names(L)
    ok('overkill 3 past: small', 'sm:ok:small:3' in E and 'sm:ok:end:small' in E and not any('huge' in s for s in E), [s for s in E if s.startswith('sm')])
    a = [t for t, s in L if s == 'sm:ok:small:3']; z = [t for t, s in L if s == 'sm:ok:end:small']
    ok('small lasts 1.0 s at 0.5x + 0.26 s ease back (measured)', a and z and 1150 <= z[0] - a[0] <= 1600, {'ms': (z[0] - a[0]) if (a and z) else None})
    # again inside 8 s: cooldown
    i = await mark(pg); r = await play(pg, 2, 6); await pg.wait_for_timeout(3400); E = names(await since(pg, i))
    ok('small cooldown (8 s) blocks a second small', 'sm:ok:cd' in E and not any(s.startswith('sm:ok:small') for s in E), [s for s in E if s.startswith('sm')])
    await finish_and_continue(pg)
    # fight 2: huge + tap-skip, Double hit and combo KOs (no overkill slow-mo)
    assert await fight(pg, "fight(['bully1','bully2','bully3','bully4'],false,{flv:1})"), 'fight 2'
    i = await mark(pg); r = await play(pg, 1, 6)
    t0 = None
    for _ in range(80):
        L = await since(pg, i)
        g = [t for t, s in L if s.startswith('sm:ok:huge')]
        if g: t0 = g[0]; break
        await pg.wait_for_timeout(30)
    await pg.wait_for_timeout(120); await pg.touchscreen.tap(195, 300); await pg.wait_for_timeout(1800)
    L = await since(pg, i); E = names(L); te = [t for t, s in L if s == 'sm:ok:end:huge']
    ok('overkill 5 past: huge', any(s.startswith('sm:ok:huge:5') for s in E), [s for s in E if s.startswith('sm')])
    ok('tap cuts the huge slow-mo short (natural 1800+600 ms; tapped at ~120 ms)', 'sm:tap' in E and t0 and te and te[0] - t0 < 900, {'dt': (te[0] - t0) if (t0 and te) else None})
    i = await mark(pg); r = await play(pg, 1, 4, hits=2); await pg.wait_for_timeout(3500); E = names(await since(pg, i))
    cuD = [s for s in E if s.startswith('cu:')]
    ok('Double hit KO (7 past): no overkill slow-mo, its close-up still plays', str(r).startswith('play') and 'down' in E and not any(s.startswith('sm:') for s in E) and ('cu:in' in ' '.join(cuD) or any(s in ('p2:ots:in', 'p2a:ots:in') for s in E)), [r] + [s for s in E if s.startswith(('sm', 'cu:', 'hit', 'down', 'p2'))][:14])  # v6.5.70: painted2 Ryo/Aoi close-up counts (p2:ots:in)
    i = await mark(pg); r = await play(pg, 1, 4, combo=True); await pg.wait_for_timeout(4500); E = names(await since(pg, i))
    ok('combo KO (7 past): no overkill slow-mo', str(r).startswith('combo') and any(s.startswith('combo:start') for s in E) and 'down' in E and not any(s.startswith('sm:') for s in E), [r] + [s for s in E if s.startswith(('sm', 'combo', 'hit', 'down', 'cu:'))][:12])
    await finish_and_continue(pg)
    # fight 3: the small cooldown has run out; huge cooldown (4 s) blocks a second huge (and a small)
    assert await fight(pg, "fight(['bully1','bully2','bully3','bully4','bully1g'],false,{flv:1})"), 'fight 3'
    i = await mark(pg); r = await play(pg, 2, 5); await pg.wait_for_timeout(3400); E = names(await since(pg, i))
    ok('small fires again after its 8 s cooldown', 'sm:ok:small:3' in E, [s for s in E if s.startswith('sm')])
    i = await mark(pg); r = await play(pg, 1, 7)
    for _ in range(150):
        L = await since(pg, i)
        if any(s == 'sm:ok:end:huge' for t, s in L): break
        await pg.wait_for_timeout(40)
    cdl = await ev(pg, "(function(){var S=FFF_SM,n=performance.now();return {h:Math.round(S.cdH-n),s:Math.round(S.cdS-n)}})()")
    await pg.wait_for_timeout(1500); L = await since(pg, i); E = names(L)
    ok('huge fires right after a small (separate cooldowns)', 'sm:ok:huge:6' in E, [s for s in E if s.startswith('sm')])
    a = [t for t, s in L if s == 'sm:ok:huge:6']; z = [t for t, s in L if s == 'sm:ok:end:huge']
    ok('huge lasts 1.8 s at 0.25x + 0.6 s ease back (measured; Erik t1029u)', a and z and 2280 <= z[0] - a[0] <= 2880, {'ms': (z[0] - a[0]) if (a and z) else None})
    ok('cooldowns count from the end: huge 4 s, small restarted to 8 s', cdl and 3700 < cdl['h'] <= 4000 and 7700 < cdl['s'] <= 8000, cdl)
    assert await to_play(pg)
    left = await ev(pg, "Math.round(FFF_SM.cdH-performance.now())")
    i = await mark(pg); r = await play(pg, 1, 7); await pg.wait_for_timeout(3600); E = names(await since(pg, i))
    want_cd = left is not None and left > 300
    ok('next 5+ KO: blocked while the huge cooldown runs, fires once it is over (%s ms left at the next turn)' % left, (('sm:ok:cd' in E and not any(s.startswith('sm:ok:huge') for s in E)) if want_cd else any(s.startswith('sm:ok:huge') for s in E)), [s for s in E if s.startswith('sm')])
    i = await mark(pg); r = await play(pg, 1, 7, cd=True); await pg.wait_for_timeout(3000); E = names(await since(pg, i))
    ok('a 5+ KO inside a running huge cooldown gets no slow-mo', 'sm:ok:cd' in E and not any(s.startswith(('sm:ok:huge', 'sm:ok:small')) for s in E), [s for s in E if s.startswith('sm')])
    await finish_and_continue(pg, tapfin=True)
    ok('no page errors (overkill fight 2)', not errs, errs)
    await b.close()
    return cuD

async def finish_and_continue(pg, quick=False, tapfin=False):
    """play the KO, wait for the overlay, press Continue, wait for the map"""
    assert await to_play(pg)
    i0 = await mark(pg)
    await ev(pg, PLAY + "(%s)" % json.dumps({'hp': 2, 'v': 8}))
    if tapfin:
        th = None
        for _ in range(120):
            L = await since(pg, i0); h = [t for t, s in L if s == 'sm:fin:hit']
            if h: th = h[0]; break
            await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(400); await pg.touchscreen.tap(195, 500); tt = await pg.evaluate("()=>Math.round(performance.now())")
        await pg.wait_for_timeout(1500); L = await since(pg, i0)
        dn = [t for t, s in L if s == 'fin:down']
        ok('tap cuts the last-kill knock-back / last words short (natural >= 1.9 s)', th and dn and 'sm:tap' in names(L) and dn[0] - th < 1200, {'hit_to_down': (dn[0] - th) if (th and dn) else None, 'tap_to_down': (dn[0] - tt) if dn else None})
    for _ in range(140):
        c = await pg.evaluate("()=>{var b=document.querySelector('#smRes.on .smr-go');if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
        if c: break
        await pg.touchscreen.tap(195, 420) if quick else None
        await pg.wait_for_timeout(250)
    if c:
        await pg.wait_for_timeout(300); await pg.touchscreen.tap(*c); await pg.wait_for_timeout(2500)
    return c

CAP_OK = "(function(id,t){var L=FFF_SM.LW[id]||FFF_SM.LW[String(id).replace(/g$/,'')]||[];return L.indexOf(t)>=0})"
async def t_end(p, label, ch2, code, kid, title, shot=None, cardflag=None):
    b, pg, errs = await boot(p, ch2)
    if cardflag: await ev(pg, cardflag)
    y0 = await ev(pg, "SAVE.items|0")
    good = await fight(pg, code)
    ok(label + ': fight started', good, await ev(pg, "FFF_UI.ST.phase"))
    if not good: await b.close(); return
    await ev(pg, "(function(){var b=FFF_UI.ST.b;(b.grp||[]).forEach(function(s){if(s!==b.s[1])s.hp=0});return 1})()")
    i = await mark(pg); await ev(pg, PLAY + "(%s)" % json.dumps({'hp': 2, 'v': 8}))
    got = None; capt = None; shot_pose = False
    for _ in range(200):
        await pg.wait_for_timeout(150)
        if capt is None:
            capt = await pg.evaluate("()=>{var c=document.querySelector('#smCapE');if(!c)return null;var a=c.getAttribute('aria-label')||'',n=c.querySelector('b').textContent;return [n,a.slice(n.length+2)]}")
            if capt and SHOTS and shot and not shot_pose:
                pass
        if SHOTS and shot and not shot_pose:
            if await pg.evaluate("()=>!!document.querySelector('#vPose.smp.show')"):
                await pg.wait_for_timeout(900); await pg.screenshot(path=str(SHOTS / (shot + '_pose.png'))); shot_pose = True
        if await pg.evaluate("()=>!!document.querySelector('#smRes.on .smr-go')"): got = True; break
        if await pg.evaluate("()=>document.getElementById('result').classList.contains('on')"): got = 'A'; break
    L = await since(pg, i); E = names(L)
    ok(label + ': last-kill sequence ran', any(s.startswith('sm:fin:in') for s in E) and 'sm:fin:hit' in E, [s for s in E if s.startswith('sm:fin')])
    big = await ev(pg, "(function(){var s=FFF_UI.ST.story||{};return !!(s.boss||s.mini)})()")
    fi = [t for t, s in L if s.startswith('sm:fin:in')]; fh = [t for t, s in L if s == 'sm:fin:hit']; want = 1600 if big else 1000
    ok(label + ': last-kill hold %d ms before the K.O. sting (Erik t1029u; measured)' % want, fi and fh and want - 50 <= fh[0] - fi[0] <= want + 900, {'big': big, 'ms': (fh[0] - fi[0]) if (fi and fh) else None})
    ok(label + ': ending B shown', got is True and 'sm:vc:B' in E, [s for s in E if s.startswith(('sm:vc', 'vc:step'))])
    tg = [t for t, s in L if s.startswith('vc:grade:')]; tm = [t for t, s in L if s == 'vc:music']; tb = [t for t, s in L if s == 'sm:resB']
    ok(label + ': victory music starts at the grade', tg and tm and tb and tg[0] <= tm[0] < tb[0], {'g': tg[:1], 'm': tm[:1], 'b': tb[:1]})
    capE = await ev(pg, "(function(){var a=FFF_UI.ST.events;return 1})()")
    cap_ev = [s for s in E if s.startswith('sm:cap:enemy:')]
    st = await ev(pg, "(function(){var s=FFF_UI.ST.story||{};return {mini:s.mini||'',ko:s.koLine||''}})()")
    if capt:
        isko = bool(st.get('ko')) and capt[1] == st['ko'] and str(kid).startswith(st.get('mini') or '~')
        inpool = await ev(pg, CAP_OK + "(%s,%s)" % (json.dumps(kid), json.dumps(capt[1])))
        ok(label + ': enemy last words (' + ('own KO line' if isko else 'pool') + ')', (isko or inpool) and cap_ev == ['sm:cap:enemy:' + kid], capt)
    else:
        ok(label + ': enemy last words', False, 'no caption ' + str(cap_ev))
    await pg.wait_for_timeout(3500)  # rows in
    o = await pg.evaluate("""()=>{var R=document.getElementById('smRes'),S=document.getElementById('rSub');if(!R)return null;var q=(s,e)=>(e||R).querySelector(s);
      var rows=[...R.querySelectorAll('.smr-r')].map(r=>({k:r.dataset.k,t:r.textContent.replace(/\\s+/g,' ').trim(),in:r.classList.contains('in')}));
      var go=q('.smr-go').getBoundingClientRect();
      return {title:q('.smr-t').textContent,yen:(q('.smr-yen')||{}).textContent||null,g:(q('.smr-g')||{}).textContent||null,rows:rows,go:[go.width,go.height],
        syen:(S.querySelector('.drop u.vn')||{}).textContent||null,sgr:(S.querySelector('.gline')||{}).textContent||null,
        sbond:!!S.querySelector('.vbond'),bondT:(q('.smr-bond')||{textContent:''}).textContent.replace(/\\s+/g,' ').trim(),sbondT:(S.querySelector('.vbond .bxp em')||{}).textContent||'',
        scards:[...S.querySelectorAll('.vl[data-card]')].map(e=>e.dataset.card),cards:[...R.querySelectorAll('.smr-card b')].map(e=>e.textContent),
        slines:[...S.querySelectorAll('.vl')].length}}""")
    gr = await ev(pg, "(function(){var s=FFF_UI.ST.story||{};return s.grade?{k:s.grade.k,w:s.grade.w,drop:s.drop|0}:null})()")
    cn = await ev(pg, "(function(ids){var C=ENGINE.cards();return ids.map(function(i){return C[i]&&C[i].n})})(%s)" % json.dumps((o or {}).get('scards') or []))
    if SHOTS and shot: await pg.screenshot(path=str(SHOTS / (shot + '_result.png')))
    ok(label + ': title ' + title, o and o['title'] == title, o and o['title'])
    ok(label + ': yen = what the fight paid (story drop)', o and ((o['yen'] is None and gr['drop'] == 0) or o['yen'] == '+\u00a5' + str(gr['drop'])), o and [o['yen'], o['syen'], gr])
    ok(label + ': grade', o and gr and o['g'] == gr['k'], [o and o['g'], gr])
    ok(label + ': bond row iff the scorecard has one (same XP label)', o and (o['sbond'] == bool(o['bondT'])) and (not o['sbond'] or o['sbondT'] in o['bondT']), o and [o['sbond'], o['bondT'], o['sbondT']])
    ok(label + ': new cards = the scorecard\u2019s', o and o['cards'] == cn, o and [o['cards'], cn])
    ok(label + ': every row in, Continue >= 44 px', o and all(r['in'] for r in o['rows']) and o['go'][1] >= 44 and o['go'][0] >= 44, o and o['rows'])
    print('   rows:', json.dumps(o and o['rows'])[:600], flush=True)
    y1 = await ev(pg, "SAVE.items|0")
    ok(label + ': SAVE yen went up by the shown yen', o and y1 - y0 == int((o['yen'] or '+\u00a50')[2:]), [y0, y1, o and o['yen']])
    # Continue: through black, back to the map, no softlock
    c = await pg.evaluate("()=>{var b=document.querySelector('#smRes.on .smr-go');var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    i2 = await mark(pg); await pg.touchscreen.tap(*c)
    blk = []
    for _ in range(14):
        await pg.wait_for_timeout(60)
        blk.append(await pg.evaluate("()=>{var o=document.querySelector('.smres');if(!o)return 'none';var b=getComputedStyle(o,'::before').opacity;return (+getComputedStyle(o).opacity).toFixed(2)+'/'+(+b).toFixed(2)+(o.classList.contains('gone')?'g':'')+'|'+(document.getElementById('game').classList.contains('on')?'G':'')+(document.getElementById('world').classList.contains('on')?'W':'')}"))
    await pg.wait_for_timeout(2500); await skipall(pg, 6); await pg.wait_for_timeout(800)
    E2 = names(await since(pg, i2))
    s = await ev(pg, "(function(){return {ov:!!document.querySelector('.smres'),res:document.getElementById('result').classList.contains('on'),game:document.getElementById('game').className.indexOf(' on')>=0||document.getElementById('game').classList.contains('on'),world:document.getElementById('world').classList.contains('on'),ig:FFF_UI.ST.inGame,won:!!W.on,busy:!!W.busy,dlg:!!W.dlg,smon:document.body.classList.contains('smon'),gt:getComputedStyle(document.getElementById('game')).transform}})()")
    # the board never shows while the overlay is see-through: once the overlay is opaque the swap happens, then it fades
    swap_ok = True; opaque = False
    for x in blk:
        if x == 'none': break
        a, rest = x.split('|'); op, bop = a.split('/'); bop = float(bop.rstrip('g'))
        if bop >= 0.99 and float(op) >= 0.99: opaque = True
        if 'G' not in rest and not opaque: swap_ok = False  # the board left before the overlay was opaque
    ok(label + ': Continue fades through black (map swaps in behind an opaque overlay)', swap_ok and opaque, blk)
    ok(label + ': back on the map, overlay gone, no softlock', 'sm:resB:go' in E2 and 'vc:leave' in E2 and s and not s['ov'] and not s['res'] and s['world'] and not s['ig'] and not s['smon'] and s['gt'] in ('none', 'matrix(1, 0, 0, 1, 0, 0)'), [s, [x for x in E2 if x.startswith(('sm:', 'vc:', 'story:back'))]])
    ok(label + ': no page errors', not errs, errs)
    await b.close()

async def main():
    srv = serve()
    async with async_playwright() as p:
        if not ONLY or 'ok' in ONLY:
            try: await t_overkill(p)
            except Exception as e: ok('overkill suite ran', False, repr(e))
        CASES = [
            ('ch1 street', False, "fight(['bully2'],false,{flv:1})", 'bully2', 'STREET CLEARED', 'ch1_street', "root.FFF_DROP=1"),
            ('ch1 mini-boss', False, "fight(['mb_field'],false,{mini:'mb_field',flv:3})", 'mb_field', 'SUB-BOSS DOWN', None, None),
            ('ch1 boss', False, "fight(['gouki'],true,{gkPhase:2,gkFin:1})", 'gouki', 'BOSS DOWN', None, None),
            ('ch2 street', True, "fight(['c2_punk'],false,{dg:'c2',dgk:'t_sm_punk'})", 'c2_punk', 'STREET CLEARED', 'ch2_street', "root.FFF_DROPR=0.01"),
            ('ch2 mini-boss', True, "fight(['mb2_sento'],false,{dg:'c2',dgk:'lm_sento_boss',mini:'mb2_sento',c2lm:'sento'})", 'mb2_sento', 'SUB-BOSS DOWN', 'ch2_mini', None),
            ('ch2 boss', True, "fight(['c2_boss'],false,{dg:'c2',dgk:'lm_roof_boss',mini:'c2_boss',c2lm:'roof',c2boss:1})", 'c2_boss', 'BOSS DOWN', 'ch2_boss', None),
        ]
        for c in CASES:
            key = c[0].replace(' ', '_').replace('-', '')
            if ONLY and key not in ONLY and 'end' not in ONLY: continue
            try: await t_end(p, c[0], c[1], c[2], c[3], c[4], c[5], c[6])
            except Exception as e: ok(c[0] + ': ran', False, repr(e))
    srv.shutdown()
    n = sum(1 for _, g in RES if g); print(f'RESULT {n}/{len(RES)} passed', flush=True)
    sys.exit(0 if n == len(RES) else 1)
asyncio.run(main())
