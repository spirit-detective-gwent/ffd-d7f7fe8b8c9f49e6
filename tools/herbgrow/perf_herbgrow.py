#!/workspace/pwenv/bin/python3
"""4x fps/heat at the herbalist clinic and the south waterfront vs live.
usage: perf_herbgrow.py LIVE_TREE BRANCH_TREE OUT.json [reps]
"""
import asyncio, sys, json, os, time, functools, http.server, socketserver, threading
from pathlib import Path
from playwright.async_api import async_playwright

LIVE, BR, OUT = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
REPS = int(sys.argv[4]) if len(sys.argv) > 4 else 3
BASE_PORT = int(os.environ.get('PORT', '0'))

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve(tree, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (tree / 'index.html').read_bytes()
                raw = raw.replace(b'root.WORLD_API = {', b'root.__ev=function(s){return eval(s)};' + b'root.WORLD_API = {', 1)
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    if port:
        s = TS(('127.0.0.1', port), functools.partial(Q, directory=str(tree)))
    else:
        s = TS(('127.0.0.1', 0), functools.partial(Q, directory=str(tree)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{c2AbortTalk()}catch(e){}try{scKill()}catch(e){}try{if(typeof phClose==='function')phClose()}catch(e){}W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};var q=document.getElementById('wquest');if(q){q.className='';q.innerHTML=''};return 1})()"""
SAMPLER = """()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"""

async def ev(pg, code):
    return await pg.evaluate("(c)=>{try{var r=window.__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)

async def skipall(pg, n=10):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(250); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(250)

def fps(ft):
    ft = ft[2:] if ft else []
    return round(1000 * len(ft) / sum(ft), 1) if ft else 0

def p5(ft):
    ft = sorted((ft or [])[2:])
    return round(1000 / ft[int(len(ft) * 0.95)], 1) if ft else 0

async def boot(p, url):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(url); await pg.wait_for_timeout(3000)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1200); await skipall(pg)
    await ev(pg, "root.FFF_NO_TUT=1")
    await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2000); await skipall(pg)
    await ev(pg, HUSH)
    await ev(pg, """(function(){
      SAVE.chapter=2; SAVE.ch1=1; var S=c2S(); S.e=S.e||{};
      S.e.genji=1; S.e.sumire=1; S.e.herbBrief=1; S.e.gardenIntro=1; S.e.c2sRep=1; S.e.roam=1;
      SAVE.craft=SAVE.craft||{};
      return 1;
    })()""")
    return b, ctx, pg, errs

async def go(pg, room):
    await ev(pg, HUSH)
    await ev(pg, f"(function(){{ try{{ if(typeof c2Enter==='function') c2Enter('{room}'); else WORLD_API.c2Go('{room}'); }}catch(e){{ try{{ WORLD_API.c2Go('{room}'); }}catch(e2){{}} }} return c2Room(); }})()")
    await pg.wait_for_timeout(1400)
    await ev(pg, HUSH)

async def measure(pg, cdp, walk):
    await ev(pg, "W.dlg=false; W.busy=false; W.cut=false; W.path=[]; 1")
    m0 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
    t0 = time.time()
    await pg.evaluate(SAMPLER)
    if walk:
        # waterfront: stroll along the pier / canal beds
        a, b = walk
        for i in range(8):
            tgt = b if i % 2 == 0 else a
            await ev(pg, f"W.dlg=false; W.busy=false; walkTo({tgt[0]},{tgt[1]},true); 1")
            await pg.wait_for_timeout(1000)
    else:
        await pg.wait_for_timeout(8000)
    ft = await pg.evaluate("()=>{window.__run=false;return window.__ft}")
    m1 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
    wall = time.time() - t0
    return {
        'fps': fps(ft), 'p95fps': p5(ft),
        'heat': round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1),
        'heap_mb': round(m1.get('JSHeapUsedSize', 0) / 1e6, 1)
    }

async def one(p, tree, port):
    h = serve(tree, port)
    url = f'http://127.0.0.1:{h.server_address[1]}/index.html'
    b, ctx, pg, errs = await boot(p, url)
    cdp = await ctx.new_cdp_session(pg)
    await cdp.send('Performance.enable')
    await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    res = {}
    await go(pg, 'clinic')
    await ev(pg, "W.ryo.x=298; W.ryo.y=430; if(typeof place==='function')place(W.ryo,0); FFF_S2GARDEN&&FFF_S2GARDEN.pop&&FFF_S2GARDEN.pop(); 1")
    await pg.wait_for_timeout(400)
    res['clinic'] = await measure(pg, cdp, None)
    await go(pg, 'town')
    await ev(pg, "W.ryo.x=1560; W.ryo.y=3340; if(typeof place==='function')place(W.ryo,0); try{g5HerbsPop()}catch(e){} 1")
    await pg.wait_for_timeout(400)
    res['waterfront'] = await measure(pg, cdp, ([1560, 3340], [2810, 3340]))
    res['errs'] = errs
    await b.close(); h.shutdown()
    return res

async def main():
    out = []
    async with async_playwright() as p:
        for rep in range(REPS):
            order = (('live', LIVE), ('branch', BR)) if rep % 2 == 0 else (('branch', BR), ('live', LIVE))
            for tag, tree in order:
                while os.getloadavg()[0] > 6:
                    print('wait load', os.getloadavg()[0], flush=True)
                    time.sleep(15)
                r = await one(p, tree, 0)
                rec = {'tag': tag, 'thr': 4, 'rep': rep, 'load': round(os.getloadavg()[0], 1), **r}
                out.append(rec)
                print(json.dumps(rec), flush=True)
                Path(OUT).write_text(json.dumps(out, indent=1))
    # summary
    def med(tag, room, key):
        xs = sorted(x[room][key] for x in out if x['tag']==tag and room in x)
        return xs[len(xs)//2] if xs else None
    summ = {}
    for room in ('clinic', 'waterfront'):
        summ[room] = {
            'live_fps': med('live', room, 'fps'), 'branch_fps': med('branch', room, 'fps'),
            'live_heat': med('live', room, 'heat'), 'branch_heat': med('branch', room, 'heat'),
        }
        if None not in summ[room].values():
            summ[room]['dfps'] = round(summ[room]['branch_fps'] - summ[room]['live_fps'], 1)
            summ[room]['dheat'] = round(summ[room]['branch_heat'] - summ[room]['live_heat'], 1)
    print('SUMMARY', json.dumps(summ), flush=True)
    Path(OUT).write_text(json.dumps({'runs': out, 'summary': summ}, indent=1))

if __name__ == '__main__':
    asyncio.run(main())
