import asyncio, sys, functools, http.server, socketserver, threading, json
from pathlib import Path
from playwright.async_api import async_playwright
exec(open('/workspace/fff-testenv/out/v6568/tools/shoot2.py').read().split('INB=')[0].split('def serve')[0].split('A=[a for')[0]) if False else None
BTN=[l for l in open('/workspace/fff-testenv/out/v6568/tools/shoot2.py') if l.startswith('BTN')][0]
exec(BTN)
class TS(socketserver.ThreadingTCPServer): allow_reuse_address=True; daemon_threads=True
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS="""()=>new Promise(r=>{var n=0,t0=performance.now(),last=t0,w=0,mx=0;function f(t){n++;var d=t-last;last=t;if(d>mx)mx=d;if(d>20)w++;if(t-t0<6000)requestAnimationFrame(f);else r({fps:n/((t-t0)/1000),longFrames:w,maxMs:mx})}requestAnimationFrame(f)})"""
async def run(root,port):
    h=TS(('127.0.0.1',port),functools.partial(Q,directory=str(root))); threading.Thread(target=h.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(headless=True,args=['--disable-dev-shm-usage'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
        pg=await ctx.new_page(); await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3500)
        await pg.evaluate("document.getElementById('btnNew').click()"); await pg.wait_for_timeout(2500)
        for i in range(30):
            c=await pg.evaluate(BTN,'^Skip')
            if c: await pg.touchscreen.tap(c[0],c[1])
            await pg.wait_for_timeout(450)
        for i in range(12):
            c=await pg.evaluate(BTN,'^(Next|Skip|Continue|OK)')
            if c: await pg.touchscreen.tap(c[0],c[1])
            await pg.wait_for_timeout(650)
        res=[await pg.evaluate(JS) for _ in range(2)]
        await b.close()
    h.shutdown(); return res
async def main():
    out={}
    for name,root,port in (('live_2e63b0c','/workspace/fff-testenv/live',52981),('v6568-students','/workspace/fff-testenv/out/v6568/students',52982),('live_2e63b0c_again','/workspace/fff-testenv/live',52983),('v6568-students_again','/workspace/fff-testenv/out/v6568/students',52984)):
        out[name]=await run(root,port); print(name,out[name],flush=True)
asyncio.run(main())
