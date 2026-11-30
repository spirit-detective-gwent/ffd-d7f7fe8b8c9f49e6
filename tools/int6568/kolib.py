#!/workspace/pwenv/bin/python3
"""shared helpers lifted from tools/slowmo/test_slowmo.py (serve with a test-only eval hook, boot Ch1/Ch2, play a card)"""
import asyncio, functools, http.server, socketserver, threading, json, sys, socket, time
from pathlib import Path
ROOT = Path('.').resolve()
PORT = 0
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
    h = TS(('127.0.0.1', PORT or 0), functools.partial(Q, directory=str(ROOT))); threading.Thread(target=h.serve_forever, daemon=True).start(); return h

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

async def to_play(pg, ms=20000):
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

