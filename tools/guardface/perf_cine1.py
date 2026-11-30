#!/workspace/pwenv/bin/python3
"""Quick perf of the Ch2 arrival cine (walk-in + cine1 lines) vs live, 4x throttle.
usage: perf_cine1.py LIVE_DIR BRANCH_DIR [--runs 2] [--throttle 4] [--secs 12] [--out path]
fps + cpu_busy_pct (heat). iPhone 390x844, dpr 3.
"""
import argparse, asyncio, functools, http.server, json, os, socketserver, statistics, threading, time
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('live'); ap.add_argument('br')
ap.add_argument('--runs', type=int, default=2)
ap.add_argument('--throttle', type=float, default=4)
ap.add_argument('--secs', type=float, default=12)
ap.add_argument('--out', default='/workspace/fff-testenv/out/v6568/review_guardface/perf_cine1.json')
ap.add_argument('--live-port', type=int, default=41501)
ap.add_argument('--br-port', type=int, default=41502)
A = ap.parse_args()

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve(root, port):
    raw = (Path(root) / 'index.html').read_bytes()
    n = b'root.WORLD_API = {'
    raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', port), functools.partial(Q, directory=str(root)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return h

SAMPLER = """()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"""
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
NEXT = """(function(){var d=document.getElementById('wdlg');if(!d||!d.classList.contains('on'))return 0;var b=[...d.querySelectorAll('button')].find(e=>/Next|OK/.test(e.textContent||'')&&e.offsetParent);if(b){b.click();return 1}return 0})()"""

def stats(ft):
    ft = ft[2:]
    if not ft:
        return dict(fps=0, low1=0, p95=0, worst=0, frames=0)
    tot = sum(ft); s = sorted(ft, reverse=True); n = max(1, len(ft)//100)
    return dict(fps=round(1000*len(ft)/tot, 1), low1=round(1000/(sum(s[:n])/n), 1),
                p95=round(sorted(ft)[int(len(ft)*0.95)], 2), worst=round(s[0]), frames=len(ft))

async def ev(pg, code):
    return await pg.evaluate(
        "(c)=>{try{var r=__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}",
        code)

async def metrics(cdp):
    m = await cdp.send('Performance.getMetrics')
    return {x['name']: x['value'] for x in m['metrics']}

async def skipall(pg, n=14):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(250)
            c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c)
        await pg.wait_for_timeout(240)
    await pg.evaluate("(()=>{var b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Close'&&e.offsetParent);if(b)b.click()})()")

async def one(p, url, tag):
    b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3,
        is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:180]))
    cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
    await pg.goto(url, wait_until='domcontentloaded', timeout=120000)
    await pg.wait_for_timeout(3500)
    await ev(pg, "(function(){try{root.FFF_SKIP_C2_TRANS=1;root.FFF_SKIP_C2_CINE=1;root.FFF_CIN_K=1;ST.set.cam='on';ST.set.tips=false;ST.set.txt='fast';ST.set.rm=false;ST.set.fx=false;}catch(e){}return 1})()")
    await pg.evaluate('WORLD_API.enter(true)')
    await pg.wait_for_timeout(2500)
    await skipall(pg, 14)
    await ev(pg, 'WORLD_API.c2Begin(true)')
    # wait until we're in town
    t0 = time.time()
    room = None
    while time.time() - t0 < 12:
        room = await ev(pg, "(function(){return {ch:SAVE.chapter,room:typeof c2Room==='function'?c2Room():null,arrive:c2S()&&c2S().e&&c2S().e.arrive|0}})()")
        if isinstance(room, dict) and room.get('ch') == 2 and room.get('room') == 'town':
            break
        await pg.wait_for_timeout(300)
    await pg.wait_for_timeout(800)
    # arm cine again
    await ev(pg, "(function(){root.FFF_SKIP_C2_CINE=0;W._c2SkipCine=0;var S=c2S();S.e.arrive=0;return {room:c2Room(),arrive:S.e.arrive}})()")
    if A.throttle > 1:
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': A.throttle})
    await pg.evaluate(SAMPLER)
    m0 = await metrics(cdp)
    await ev(pg, 'c2Cine()')
    t1 = time.time()
    last_click = 0
    while time.time() - t1 < A.secs:
        if time.time() - last_click > 0.9:
            if await ev(pg, NEXT):
                last_click = time.time()
        await pg.wait_for_timeout(200)
    m1 = await metrics(cdp)
    await pg.evaluate('window.__run=false')
    ft = await pg.evaluate('window.__ft')
    wall = m1['Timestamp'] - m0['Timestamp']
    r = stats(ft)
    r['cpu_busy_pct'] = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1)
    r['heap_mb'] = round(m1['JSHeapUsedSize'] / 1e6, 1)
    r['errs'] = errs
    r['tag'] = tag
    r['load'] = round(os.getloadavg()[0], 2)
    r['setup'] = room
    await ctx.close(); await b.close()
    return r

async def main():
    from playwright.async_api import async_playwright
    serve(A.live, A.live_port); serve(A.br, A.br_port)
    out = []
    async with async_playwright() as p:
        for i in range(A.runs):
            for tag, port in (('live', A.live_port), ('branch', A.br_port)):
                while os.getloadavg()[0] > 6:
                    print('load', os.getloadavg()[0], 'waiting', flush=True)
                    await asyncio.sleep(15)
                r = await one(p, f'http://127.0.0.1:{port}/index.html', tag)
                r['i'] = i
                out.append(r)
                print(json.dumps(r), flush=True)
                Path(A.out).write_text(json.dumps(out, indent=1))
    summary = {}
    for tag in ('live', 'branch'):
        R = [x for x in out if x['tag'] == tag]
        summary[tag] = dict(
            fps_med=statistics.median(x['fps'] for x in R),
            low1_med=statistics.median(x['low1'] for x in R),
            heat_med=statistics.median(x['cpu_busy_pct'] for x in R),
            heat= [x['cpu_busy_pct'] for x in R],
            fps= [x['fps'] for x in R],
        )
        print(tag, 'fps med', summary[tag]['fps_med'], 'heat med', summary[tag]['heat_med'],
              'fps', summary[tag]['fps'], 'heat', summary[tag]['heat'], flush=True)
    if 'live' in summary and 'branch' in summary:
        dfps = summary['branch']['fps_med'] - summary['live']['fps_med']
        dheat = summary['branch']['heat_med'] - summary['live']['heat_med']
        print('delta fps', round(dfps, 1), 'delta heat', round(dheat, 1), flush=True)
        summary['delta'] = dict(fps=round(dfps, 1), heat=round(dheat, 1))
    Path(A.out).write_text(json.dumps({'runs': out, 'summary': summary}, indent=1))

asyncio.run(main())
