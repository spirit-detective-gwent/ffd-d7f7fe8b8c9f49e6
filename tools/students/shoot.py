#!/workspace/pwenv/bin/python3
"""shoot.py <worktree> <outdir> [port] [--swap]  : opening courtyard + tut1..3 battles.
--swap injects /workspace/v6568/art/*.webp over the bully1/4/2 keys (preview only)."""
import asyncio, sys, functools, http.server, socketserver, threading, json, base64, os
from pathlib import Path
from playwright.async_api import async_playwright
A=[a for a in sys.argv[1:] if not a.startswith('--')]; root=Path(A[0]); OUT=Path(A[1]); PORT=int(A[2]) if len(A)>2 else 52961
SWAP='--swap' in sys.argv; OUT.mkdir(parents=True,exist_ok=True)
class TS(socketserver.ThreadingTCPServer): allow_reuse_address=True; daemon_threads=True
def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a): pass
        def do_GET(self):
            if self.path.split('?',1)[0] in ('/','/index.html'):
                raw=(root/'index.html').read_bytes(); n=b'root.WORLD_API = {'
                raw=raw.replace(n,b'root.__ev=function(s){return eval(s)};'+n,1)
                self.send_response(200); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(len(raw))); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h=TS(('127.0.0.1',PORT),functools.partial(Q,directory=str(root))); threading.Thread(target=h.serve_forever,daemon=True).start(); return h
SK="""()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def ev(pg,c): return await pg.evaluate("(c)=>{try{var r=__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e)}}}",c)
async def main():
    h=serve()
    async with async_playwright() as p:
        b=await p.chromium.launch(headless=True,args=['--disable-dev-shm-usage'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3500)
        if SWAP:
            M={}
            for f in Path('/workspace/v6568/art').glob('*.webp'): M[f.stem]='data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode()
            r=await pg.evaluate("""(M)=>{var n=0,ps=[];for(var k in M){var im=new Image();ps.push(new Promise(o=>{im.onload=o;im.onerror=o}));im.src=M[k];
               if(window.ASSETS&&ASSETS.img&&k in ASSETS.img){ASSETS.img[k]=M[k];} try{__ev('IMG')[k]=im;}catch(e){} n++;}
               return Promise.all(ps).then(()=>n)}""",M); print('swapped',r)
        await pg.evaluate("document.getElementById('btnNew').click()"); await pg.wait_for_timeout(2500)
        for i in range(40):
            c=await pg.evaluate(SK)
            if c: await pg.touchscreen.tap(*c)
            await pg.wait_for_timeout(500)
            if i in (6,12,20): await pg.screenshot(path=str(OUT/f'court_{i}.png'))
        await pg.screenshot(path=str(OUT/'court_end.png'))
        NX="""()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Next|Skip|Continue|OK|Fight|Start|Begin)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,b[0].textContent.trim().slice(0,20)]}"""
        for i in range(int(os.environ.get('NSTEP','60'))):
            c=await pg.evaluate(NX)
            if c: await pg.touchscreen.tap(c[0],c[1])
            await pg.wait_for_timeout(700)
            if i%5==4: await pg.screenshot(path=str(OUT/f'step_{i:03d}.png')); print(i,c and c[2],flush=True)
        print(await ev(pg,"({cut:!!W.cut,dlg:!!W.dlg,b:typeof B!=='undefined'})"))
        print(errs[:3])
        await b.close()
    h.shutdown()
asyncio.run(main())
