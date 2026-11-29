#!/workspace/pwenv/bin/python3
"""fps and heat at 1x and 4x CPU in Kitsune-no-Yu, branch vs live.
usage: perf_sento.py LIVE_TREE BRANCH_TREE [OUT.json] [reps] [room]
room is sento (default, main hall) or sentoU (staff side).
Waits while load average is above 6. Reports fps and heat only."""
import asyncio, sys, os, json, time, socket, functools, http.server, socketserver, threading
from pathlib import Path
from playwright.async_api import async_playwright

LIVE, BR = Path(sys.argv[1]), Path(sys.argv[2])
OUT = Path(sys.argv[3] if len(sys.argv) > 3 else '/tmp/interactsfx_perf.json')
REPS = int(sys.argv[4]) if len(sys.argv) > 4 else 2
ROOM = sys.argv[5] if len(sys.argv) > 5 else 'sento'
if ROOM not in ('sento', 'sentoU'):
    raise SystemExit('room must be sento or sentoU, got %r' % ROOM)
# stand still in the room being measured
PLACE = 'W.ryo.x=1200;W.ryo.y=700;' if ROOM == 'sento' else 'W.ryo.x=1000;W.ryo.y=1000;'
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
SETUP = """(function(){
  SAVE.chapter=2; SAVE.ch1=1; SAVE.act='ryo';
  var S=c2S(); S.e=S.e||{}; S.q=S.q||{};
  S.e.genji=1; S.e.sumire=1; S.e.run_fac='arc'; S.e.c2sRep=1; S.e.roam=1; S.e.called=1;
  S.q.cq2_arrive=9; S.q.cq2_hq=9; S.q.cq2_scout=9; S.q.cq2_nq_door=9;
  S.e.baseOpen_bat=1; S.e.guardGone_sento=1; S.e.seal_sento=0;
  try{save()}catch(e){}
  try{W.fading=false;W.dlg=false;W.cut=false;W.busy=false;}catch(e2){}
  try{ if(typeof c2Enter==='function') c2Enter('%s'); else intGo('c2_%s'); }catch(e3){ try{intGo('c2_%s')}catch(e4){} }
  try{%sW.path=[];W.ryo.v=0;if(typeof place==='function')place(W.ryo,0);}catch(e5){}
  try{AU&&AU.mute&&AU.mute()}catch(e6){}
  return (W.inside&&W.inside.id)|| (typeof c2Room==='function'&&c2Room()) || null;
})()""" % (ROOM, ROOM, ROOM, PLACE)
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p

def serve(tree):
    port = free_port()
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (tree / 'index.html').read_bytes()
                n = b'root.WORLD_API = {'
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', port), functools.partial(Q, directory=str(tree)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return h, port

def loadavg():
    return float(open('/proc/loadavg').read().split()[0])

def wait_load():
    while loadavg() > 6:
        print('wait load', loadavg(), flush=True)
        time.sleep(8)

def fps(ft):
    ft = ft[2:]
    return round(1000 * len(ft) / sum(ft), 1) if ft else 0

async def ev(pg, code):
    return await pg.evaluate("(c)=>{try{var r=window.__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)

async def skipall(pg, n=10):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(200); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(200)

async def sample(pg, cdp, secs=7):
    await pg.evaluate(SAMPLER)
    m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    t0 = time.time()
    await pg.wait_for_timeout(int(secs * 1000))
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    wall = time.time() - t0
    ft = await pg.evaluate("()=>{window.__run=false;return window.__ft}")
    heat = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1)
    return {'fps': fps(ft), 'heat': heat}

async def one(p, tree, thr):
    wait_load()
    srv, port = serve(tree)
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
    # 4x via CDP after start
    pg = await ctx.new_page()
    await pg.goto('http://127.0.0.1:%d/index.html' % port)
    await pg.wait_for_timeout(3500)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(2000)
    await skipall(pg, 12)
    cdp = await ctx.new_cdp_session(pg)
    await cdp.send('Performance.enable')
    if thr != 1:
        try:
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
        except Exception:
            pass
    room = await ev(pg, SETUP)
    await pg.wait_for_timeout(800)
    r = await sample(pg, cdp, 7)
    r['room'] = room
    r['thr'] = thr
    r['tree'] = str(tree)
    await b.close(); srv.shutdown()
    return r

async def main():
    out = {'live': {}, 'branch': {}, 'delta': {}}
    async with async_playwright() as p:
        for thr in (1, 4):
            # interleave live then branch
            live = []
            branch = []
            for rep in range(REPS):
                live.append(await one(p, LIVE, thr))
                branch.append(await one(p, BR, thr))
            def avg(rows, k):
                return round(sum(r[k] for r in rows) / len(rows), 1)
            out['live'][str(thr)] = {'fps': avg(live, 'fps'), 'heat': avg(live, 'heat'), 'rows': live}
            out['branch'][str(thr)] = {'fps': avg(branch, 'fps'), 'heat': avg(branch, 'heat'), 'rows': branch}
            out['delta'][str(thr)] = {
                'fps': round(avg(branch, 'fps') - avg(live, 'fps'), 1),
                'heat': round(avg(branch, 'heat') - avg(live, 'heat'), 1)
            }
            print('x%d live fps=%s heat=%s  branch fps=%s heat=%s  dF=%s dH=%s' % (
                thr, out['live'][str(thr)]['fps'], out['live'][str(thr)]['heat'],
                out['branch'][str(thr)]['fps'], out['branch'][str(thr)]['heat'],
                out['delta'][str(thr)]['fps'], out['delta'][str(thr)]['heat']), flush=True)
    OUT.write_text(json.dumps(out, indent=2), encoding='utf-8')
    print('WROTE', OUT)

if __name__ == '__main__':
    asyncio.run(main())
