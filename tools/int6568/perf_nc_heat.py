#!/workspace/pwenv/bin/python3
"""v6568-int nurse cart heat: 4x CPU, DPR 3, interleaved live vs int (2 runs). Nurse office idle, then cabinet -> (int: cart walk + set-down) -> lesson scene.
usage: perf_nc_heat.py LIVE_DIR INT_DIR OUT_JSON"""
import sys, json, time, socket, asyncio
from pathlib import Path
LIVE, INT, OUTF = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
sys.argv = [sys.argv[0], str(INT), '0']
sys.path.insert(0, str(INT / 'tools' / 'nursecart'))
import nclib as N
from playwright.async_api import async_playwright
SAMP = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
def fp():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
async def boot3(p):
    b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(f'http://127.0.0.1:{N.PORT}/index.html'); await pg.wait_for_timeout(3500)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500); await N.skipall(pg, 12)
    return b, ctx, pg, errs
async def win(pg, cdp, ms):
    await pg.evaluate(SAMP); m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}; t0 = time.time()
    await pg.wait_for_timeout(ms)
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}; wall = time.time() - t0
    await pg.evaluate("window.__run=false"); ft = (await pg.evaluate("window.__ft"))[2:]
    return dict(fps=round(1000 * len(ft) / max(1, sum(ft)), 1) if ft else 0, heat=round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1))
async def tree(p, root, tag):
    N.PORT = fp(); h = N.serve(root, N.PORT)
    b, ctx, pg, errs = await boot3(p); cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
    await N.ev(pg, N.CLR); await N.ev(pg, N.SETUP); await N.go_nurse(pg)
    await N.ev(pg, "(function(){ W.ryo.x=205; W.ryo.y=300; place(W.ryo,0); return 1})()"); await pg.wait_for_timeout(800)
    await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    idle = await win(pg, cdp, 5000)
    await N.ev(pg, "(function(){FFF_UI.ST.events.length=0; root.FFF_FAST_KIT=1; n9Cabinet(); root.FFF_FAST_KIT=0; return 1})()")
    cart = await win(pg, cdp, 6000)
    walked = await N.ev(pg, "(FFF_UI.ST.events||[]).filter(function(e){return /nc:|world:act:/.test(e)}).slice(0,6)")
    await b.close(); h.shutdown(); r = {'idle': idle, 'cart_scene': cart, 'ev': walked, 'errs': errs[:3]}; print(tag, json.dumps(r), flush=True); return r
async def main():
    runs = []
    async with async_playwright() as p:
        for i in range(2):
            runs.append(('live', await tree(p, LIVE, 'live%d' % i))); runs.append(('int', await tree(p, INT, 'int%d' % i)))
    out = {}
    for k in ('idle', 'cart_scene'):
        L = {m: round(sum(x[k][m] for t, x in runs if t == 'live') / 2, 1) for m in ('fps', 'heat')}
        B = {m: round(sum(x[k][m] for t, x in runs if t == 'int') / 2, 1) for m in ('fps', 'heat')}
        out[k] = {'live': L, 'int': B}
        print('nurse_%-10s live %5.1f fps %5.1f heat | int %5.1f fps %5.1f heat | d heat %+5.1f' % (k, L['fps'], L['heat'], B['fps'], B['heat'], B['heat'] - L['heat']), flush=True)
    OUTF.write_text(json.dumps({'runs': runs, 'avg': out}, indent=2)); print('wrote', OUTF)
asyncio.run(main())
