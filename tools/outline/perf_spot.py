#!/workspace/pwenv/bin/python3
"""Quick fps/heat spots vs a worktree. usage: perf_spot.py WORKTREE [tag] [port]
Prints JSON {tag, load, spots: {name: {fps, heat}} }."""
import asyncio, json, os, sys, functools, http.server, socketserver, threading
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(sys.argv[1]).resolve()
TAG = sys.argv[2] if len(sys.argv) > 2 else ROOT.name
SAVE = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve(root):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (root / 'index.html').read_bytes()
                n = b'root.WORLD_API = {'
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', 0), functools.partial(Q, directory=str(root)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return h, h.server_address[1]

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""

async def ev(pg, code):
    return await pg.evaluate("(c)=>{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.parse(JSON.stringify(r===undefined?null:r))}catch(e){return String(r)}}", code)

async def sample(pg, cdp, secs=6):
    await pg.evaluate(SAMPLER)
    m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    await pg.wait_for_timeout(int(secs * 1000))
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    await pg.evaluate("window.__run=false")
    ft = (await pg.evaluate("window.__ft"))[2:]
    wall = m1['Timestamp'] - m0['Timestamp'] or 1
    fps = round(1000 * len(ft) / max(1, sum(ft)), 1) if ft else 0
    heat = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1)
    return dict(fps=fps, heat=heat, n=len(ft))

async def boot(pg):
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(1500)
    for i in range(8):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(200); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(200)
    await ev(pg, "W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];W.pan=null;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.intro=1;W.intBul=null;try{AU&&AU.mute&&AU.mute()}catch(e){};1")
    await pg.wait_for_timeout(200)

async def warp(pg, room, x, y):
    await ev(pg, f"W.fading=false;W.dlg=false;W.cut=false;W.busy=false;W.paused=false;intGo('{room}',{{at:[{x},{y},3]}});1")
    await pg.wait_for_timeout(600)
    await ev(pg, f"W.dlg=false;W.cut=false;W.busy=false;W.ryo.x={x};W.ryo.y={y};place(W.ryo,0);camera(true);1")
    await pg.wait_for_timeout(300)

async def main():
    srv, port = serve(ROOT)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        pg = await ctx.new_page()
        await pg.goto(f'http://127.0.0.1:{port}/index.html')
        await pg.wait_for_timeout(2500)
        await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(SAVE))
        await boot(pg)
        cdp = await ctx.new_cdp_session(pg)
        await cdp.send('Performance.enable')
        out = {'tag': TAG, 'load': os.getloadavg()[0], 'spots': {}}
        for name, room, x, y in [
            ('hall', 'hall', 1542, 400),
            ('nurse', 'room', 260, 520),
            ('train', 'train', 268, 500),
        ]:
            await warp(pg, room, x, y)
            out['spots'][name] = await sample(pg, cdp, 6)
        # outdoor school: leave the hall
        await ev(pg, "intGo('hall',{at:[80,400,1]});1")
        await pg.wait_for_timeout(400)
        await ev(pg, "if(typeof intExit==='function'){try{intExit()}catch(e){}} camera(true);1")
        await pg.wait_for_timeout(800)
        out['spots']['school_out'] = await sample(pg, cdp, 6)
        print(json.dumps(out), flush=True)
        await ctx.close(); await b.close()

if __name__ == '__main__':
    asyncio.run(main())
