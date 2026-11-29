#!/workspace/pwenv/bin/python3
"""4x fps/heat in sentoU (staff kitchen / office) vs live.
usage: perf_oldwoman.py LIVE_TREE BRANCH_TREE OUT.json [reps]
"""
import asyncio, json, os, sys, time, functools, http.server, socketserver, threading
from pathlib import Path
from playwright.async_api import async_playwright

LIVE, BR, OUT = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
REPS = int(sys.argv[4]) if len(sys.argv) > 4 else 3

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve(tree, port=0):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (tree / 'index.html').read_bytes()
                raw = raw.replace(b'root.WORLD_API = {', b'root.__ev=function(s){return eval(s)};' + b'root.WORLD_API = {', 1)
                if b'root.__ev=' not in raw:
                    raw = raw.replace(b'root.FFF_13U = { CONTEST', b'root.__ev=function(s){return eval(s)};root.FFF_13U = { CONTEST', 1)
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    s = TS(('127.0.0.1', port), functools.partial(Q, directory=str(tree)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{c2AbortTalk()}catch(e){}try{if(typeof phClose==='function')phClose()}catch(e){}
W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];
var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"""
SETUP = r"""(function(){
  SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1;
  try { STORY.ensure(SAVE); } catch(e){}
  var st=c2S(); st.e=st.e||{}; st.f=st.f||{}; st.q=st.q||{};
  st.e.run_fac='arc'; st.e.genji=1; st.e.arrive=1; st.e.gymIn=1; st.e.c2sRep=1; st.e.roam=1;
  st.q.cq2_arrive=9; st.q.cq2_hq=9; st.q.cq2_scout=9;
  st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; st.q.cq2_nq_paint=9; st.q.cq2_nq_door=9;
  st.f.nq_u_0=1; st.f.nq_u_1=1;
  try { c2QSync(); save(); } catch(e){}
  return 1;
})()"""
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

async def boot(p, url):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(url, timeout=120000); await pg.wait_for_timeout(2800)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1200); await skipall(pg)
    await ev(pg, "root.FFF_NO_TUT=1")
    await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2000); await skipall(pg)
    await ev(pg, HUSH)
    await ev(pg, SETUP)
    return b, ctx, pg, errs

async def go_room(pg):
    await ev(pg, HUSH)
    await ev(pg, "c2Go('sentoU',[2020,1290,0]); 1")
    await pg.wait_for_timeout(1400)
    await ev(pg, HUSH)
    await ev(pg, """(function(){
      if(W.ryo){ W.ryo.x=2020; W.ryo.y=1290; W.ryo.v=0; W.path=[]; try{place(W.ryo,0);}catch(e){} }
      try{ if(typeof tagsBuild==='function'){ W.tagSig=''; tagsBuild(); } }catch(e){}
      return c2Room();
    })()""")
    await pg.wait_for_timeout(300)

async def measure(pg, cdp):
    await ev(pg, "W.dlg=false; W.busy=false; W.cut=false; W.path=[]; 1")
    m0 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
    t0 = time.time()
    await pg.evaluate(SAMPLER)
    # walk the kitchen / office loop in sentoU
    path = [(2020, 1290), (2000, 760), (730, 1290), (180, 460), (2020, 1290)]
    for i in range(2):
        for tgt in path:
            await ev(pg, f"W.dlg=false; W.busy=false; walkTo({tgt[0]},{tgt[1]},true); 1")
            await pg.wait_for_timeout(900)
    ft = await pg.evaluate("()=>{window.__run=false;return window.__ft}")
    m1 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
    wall = time.time() - t0
    return {
        'fps': fps(ft),
        'heat': round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1),
        'heap_mb': round(m1.get('JSHeapUsedSize', 0) / 1e6, 1),
        'wall': round(wall, 2)
    }

async def one(p, tree):
    srv = serve(tree)
    url = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
    b, ctx, pg, errs = await boot(p, url)
    cdp = await ctx.new_cdp_session(pg)
    await cdp.send('Performance.enable')
    await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    await go_room(pg)
    rec = await measure(pg, cdp)
    rec['errs'] = errs[:4]
    rec['room'] = await ev(pg, "c2Room()")
    await b.close()
    srv.shutdown(); srv.server_close()
    return rec

def avg(rows, k):
    vs = [r[k] for r in rows if isinstance(r.get(k), (int, float))]
    return round(sum(vs) / len(vs), 1) if vs else None

async def main():
    out = {'live': [], 'fix': []}
    async with async_playwright() as p:
        for i in range(REPS):
            print(f'rep {i+1}/{REPS} live...', flush=True)
            out['live'].append(await one(p, LIVE))
            print('  ', out['live'][-1], flush=True)
            print(f'rep {i+1}/{REPS} fix...', flush=True)
            out['fix'].append(await one(p, BR))
            print('  ', out['fix'][-1], flush=True)
    summary = {
        'live_fps': avg(out['live'], 'fps'), 'fix_fps': avg(out['fix'], 'fps'),
        'live_heat': avg(out['live'], 'heat'), 'fix_heat': avg(out['fix'], 'heat'),
    }
    if summary['live_heat'] is not None and summary['fix_heat'] is not None:
        summary['heat_delta'] = round(summary['fix_heat'] - summary['live_heat'], 1)
    out['summary'] = summary
    Path(OUT).write_text(json.dumps(out, indent=2))
    print('SUMMARY', json.dumps(summary))

if __name__ == '__main__':
    asyncio.run(main())
