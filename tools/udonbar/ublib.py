"""udonbar test lib: serves the index folder on a free port, boots Ch2 (Nails route) via the same hooks as tools/udonborder/test_udon.py."""
import asyncio, sys, os, json, functools, http.server, socketserver, threading, socket
from pathlib import Path
from playwright.async_api import async_playwright
NX = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Next|Skip|Continue|OK)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
SK = NX.replace('Next|Skip|Continue|OK', 'Skip')
HUSH = "(function(){try{if(typeof phClose==='function')phClose()}catch(e){}W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"
SETUP = """(function(){SAVE.chapter=2;SAVE.ch1=1;SAVE.ch2=1;SAVE.bond=SAVE.bond||{};SAVE.bond.path='balanced';SAVE.bond.lock=1;try{STORY.ensure(SAVE)}catch(e){}
var st=c2S();st.e=st.e||{};st.e.arrive=1;st.e.gymIn=1;st.e.genji=1;st.e.c2sRep=1;st.e.roam=1;st.e.called=1;st.e.c2lMap=1;st.e.sealKnown=1;
st.q.cq2_arrive=9;st.q.cq2_hq=9;st.q.cq2_scout=9;st.q.cq2_locks=0;st.qa='cq2_locks';
st.e.run_fac='arc';st.e.n13='done';st.q.cq2_n_look=9;st.e.n13corner='bat';st.e.nq={udon:1,udonFin:1,won:{udon:1}};
try{c2QSync();save()}catch(e){} return 1})()"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
R = []
def chk(name, ok, info=''):
    R.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (' :: ' + str(info) if info and not ok else ''), flush=True)
def serve(index):
    index = Path(index).resolve()
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    srv = TS(('127.0.0.1', port), functools.partial(Q, directory=str(index.parent))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    return index, port
class G:
    def __init__(self, index, port): self.index, self.port = index, port
    async def start(self, b, vw=390, vh=844, dsf=1, record=None):
        self.errs = []
        kw = dict(viewport={'width': vw, 'height': vh}, is_mobile=True, has_touch=True, device_scale_factor=dsf)
        if record: kw['record_video_dir'] = record; kw['record_video_size'] = {'width': vw, 'height': vh}
        self.ctx = await b.new_context(**kw); self.pg = await self.ctx.new_page()
        self.pg.on('pageerror', lambda e: self.errs.append(str(e)))
        html = self.index.read_text(encoding='utf-8').replace('root.FFF_13U = { CONTEST', 'root.__ev=function(s){return eval(s)};root.FFF_13U = { CONTEST', 1)
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await self.pg.route('**/index.html', rt)
        await self.pg.goto(f'http://127.0.0.1:{self.port}/index.html', timeout=120000); await self.pg.wait_for_timeout(2200)
        await self.boot()
    async def ev(self, c):
        return await self.pg.evaluate("(c)=>{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.parse(JSON.stringify(r===undefined?null:r))}catch(e){return String(r)}}", c)
    async def wait(self, ms): await self.pg.wait_for_timeout(ms)
    async def skipall(self, n=8):
        await self.pg.evaluate("() => { if (window.FFF_SILINTRO_STOP) window.FFF_SILINTRO_STOP(); }")
        for i in range(n):
            c = await self.pg.evaluate(SK)
            if not c:
                await self.wait(200); c = await self.pg.evaluate(SK)
                if not c: break
            await self.pg.touchscreen.tap(*c); await self.wait(200)
    async def boot(self):
        pg = self.pg
        await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await self.wait(1500); await self.skipall()
        await self.ev("root.FFF_NO_TUT=1"); await pg.evaluate("WORLD_API.c2Begin(true)"); await self.wait(2500); await self.skipall(); await self.ev(HUSH)
        await self.ev(SETUP)
    async def go(self, room, x, y):
        await self.ev("(function(){c2Go('%s',[%d,%d,0]);try{c2Pop()}catch(e){}})()" % (room, x, y)); await self.wait(1500); await self.ev(HUSH)
