#!/workspace/pwenv/bin/python3
"""Clean before/after stills for review_herbgrow."""
import asyncio, sys, functools, http.server, socketserver, threading
from pathlib import Path
from playwright.async_api import async_playwright

root = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/herbgrow')
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else '/workspace/fff-testenv/out/v6568/review_herbgrow')
OUT.mkdir(parents=True, exist_ok=True)

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (root / 'index.html').read_bytes()
                raw = raw.replace(b'root.WORLD_API = {', b'root.__ev=function(s){return eval(s)};' + b'root.WORLD_API = {', 1)
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    s = TS(('127.0.0.1', 0), functools.partial(Q, directory=str(root)))
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{c2AbortTalk()}catch(e){}try{scKill()}catch(e){}W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};['wquest','wtoast'].forEach(function(id){var q=document.getElementById(id);if(q){q.className='';q.innerHTML='';q.style.display='none';if(q.parentNode)q.parentNode.removeChild(q)}});return 1})()"""

async def ev(pg, c):
    return await pg.evaluate("(c)=>{try{var r=window.__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", c)

async def skipall(pg, n=10):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(250); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(250)

async def go(pg, room):
    await ev(pg, HUSH)
    await ev(pg, f"(function(){{ try{{ if(typeof c2Enter==='function') c2Enter('{room}'); else WORLD_API.c2Go('{room}'); }}catch(e){{ try{{ WORLD_API.c2Go('{room}'); }}catch(e2){{}} }} return c2Room(); }})()")
    await pg.wait_for_timeout(1400)
    await ev(pg, HUSH)

ERIK_POTS = """(function(){
  SAVE.chapter=2; SAVE.ch1=1; SAVE.craft=SAVE.craft||{};
  var S=c2S(); S.e=S.e||{}; S.e.genji=1; S.e.sumire=1; S.e.herbBrief=1; S.e.gardenIntro=1;
  var C=c2Cyc(); C.pots=C.pots||{};
  ['gp1','gp2','gp3','gp4','gp5','gp6','gp7','gp8','gp9'].forEach(function(id){ C.pots[id]={st:'planted'}; });
  ['gg1','gg2','gg3','gg4','gg5','gg6'].forEach(function(id){ C.pots[id]={st:'empty'}; });
  return 1;
})()"""

async def main():
    s = serve(); url = f'http://127.0.0.1:{s.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        await pg.goto(url); await pg.wait_for_timeout(3000)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1200); await skipall(pg)
        await ev(pg, "root.FFF_NO_TUT=1")
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2000); await skipall(pg)
        await ev(pg, HUSH)
        await ev(pg, ERIK_POTS)
        await go(pg, 'clinic')
        await ev(pg, "FFF_S2GARDEN.pop(); W.ryo.x=298; W.ryo.y=430; place(W.ryo,0); 1")
        await ev(pg, HUSH)
        await pg.wait_for_timeout(600)
        await pg.screenshot(path=str(OUT / 'before_clinic_planted.png'))
        await ev(pg, "ev('world:nq:quest:done:cq2_nq_west'); FFF_S2GARDEN.pop(); W.ryo.x=298; W.ryo.y=430; place(W.ryo,0); 1")
        await ev(pg, HUSH)
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=str(OUT / 'after_clinic_bloomed.png'))
        # dock: all picked, then two street takeovers refill the first half (5)
        await ev(pg, """(function(){
          var G=FFF_S2GARDEN, C=c2Cyc();
          C.hb={}; C.hbTake=0; C.hbHalf=0; C.hbTook={};
          G.G.HB_IDS.forEach(function(id){ C.hb[id]=1; });
          return 1;
        })()""")
        await go(pg, 'town')
        await ev(pg, "try{g5HerbsPop()}catch(e){} W.ryo.x=560; W.ryo.y=3620; place(W.ryo,0);")
        await ev(pg, HUSH)
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=str(OUT / 'before_dock_picked.png'))
        n = await ev(pg, """(function(){
          var G=FFF_S2GARDEN;
          G.noteStreet('world:nq:sting:west');
          G.noteStreet('world:nq:sting:hotel');
          try{g5HerbsPop()}catch(e){}
          var o=(W.g5h||[])[0];
          if(o){ W.ryo.x=o.x; W.ryo.y=o.y+70; place(W.ryo,0); }
          return {n:(W.g5h||[]).length, at:o?[o.x,o.y,o.h.id]:null, take:c2Cyc().hbTake, half:c2Cyc().hbHalf};
        })()""")
        print('dock after', n, flush=True)
        await ev(pg, HUSH)
        await pg.wait_for_timeout(600)
        await pg.screenshot(path=str(OUT / 'after_dock_ginger.png'))
        await b.close()
    s.shutdown()
    print('shots in', OUT)

asyncio.run(main())
