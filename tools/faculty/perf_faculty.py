"""sun1-faculty perf: fps + heat (CDP TaskDuration % of wall) at 4x CPU, branch (4 rooms) vs live a9f63ee (6 rooms), walking each annex room.
Room pairs: staff~office, ent~hall, print~copy, prin~vp. Mean of 2 interleaved runs. -> /workspace/sun1/shots/faculty/build/perf_4x.json"""
import asyncio, json, os, sys, time
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *
from srv import serve
from playwright.async_api import async_playwright
BR = os.environ.get('FAC_BR', '/workspace/fff-testenv/live'); LIVE = os.environ.get('FAC_LIVE', '/workspace/fff-testenv/live'); OUT = os.environ.get('PERF_OUT', '/workspace/sun1/shots/faculty/build/perf_4x.json')
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
STATE = """(function(){ SAVE.ch1=0; SAVE.gouki=0; SAVE.ngp=0; SAVE.chapter=1; SAVE.int=null; SAVE.dgRf=null; SAVE.mb={mb_lib:1}; SAVE.hh={tip:1,key:1,ann:1,unl:{ryo:1},qs:{},beat:{},bn:[],cheats:{},bp:{},named:{},gl:{}}; if(SAVE.dg) delete SAVE.dg.staff; save(); return 1; })()"""
# key: (live room, live walk target, branch room, branch walk target)
SC = [('staffwalk', None, [1980, 2050], None, [1980, 2050]), ('staff', 'office', [300, 560], 'staff', [300, 720]), ('ent', 'hall', [900, 450], 'ent', [900, 330]),
      ('print', 'copy', [900, 450], 'print', [600, 440]), ('prin', 'vp', [600, 450], 'prin', [200, 420])]
async def sample(pg, cdp, secs=6):
    await pg.evaluate(SAMPLER); m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}; t0 = time.time()
    await pg.wait_for_timeout(int(secs * 1000))
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}; wall = time.time() - t0
    await pg.evaluate("window.__run=false"); ft = (await pg.evaluate("window.__ft"))[2:]
    return dict(fps=round(1000 * len(ft) / max(1, sum(ft)), 1) if ft else 0, heat=round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1))
async def tree(p, root, tag):
    port = serve(root); errs = []; b, ctx, pg = await newpage(p, port, root, errs, save=SAVE0)
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await ev(pg, STATE); await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await ev(pg, "clearRoam();W.spawnT=1e12;var wc=document.getElementById('wchap'); if(wc) wc.remove();1"); await ev(pg, HUSH)
    cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    if os.environ.get('PERF_DSF'): await cdp.send('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': float(os.environ['PERF_DSF']), 'mobile': True}); await pg.wait_for_timeout(800)  # sun1-int: DPR 3
    res = {}; live = tag.startswith('live')
    for key, lr, lt, br, bt in SC:
        while os.getloadavg()[0] > 6: await asyncio.sleep(20)
        r, to = (lr, lt) if live else (br, bt)
        js = "if(W.inside)intExit(true);" + ("FFF_SR.go('%s');W.cool=99;" % r if r else "W.ryo.x=1980;W.ryo.y=2300;place(W.ryo,0);camera(true);") + "1"
        await ev(pg, HUSH); await ev(pg, js); await pg.wait_for_timeout(1800); await ev(pg, HUSH)
        await ev(pg, "(function(){var p=findPath(W.ryo.x,W.ryo.y,%d,%d);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];return 1})()" % tuple(to))
        res[key] = await sample(pg, cdp, 6); res[key]['in'] = await ev(pg, "W.inside&&W.inside.id"); res[key]['foes'] = await ev(pg, "(W.dgF||[]).length")
        print(tag, key, res[key], flush=True)
    await b.close(); return res, errs
NR = int(os.environ.get('PERF_RUNS', '2'))
async def main():
    print('load', os.getloadavg(), flush=True); runs = []
    async with async_playwright() as p:
        for r in range(NR):
            for tag, root in (('live', LIVE), ('branch', BR)):
                res, errs = await tree(p, root, '%s%d' % (tag, r)); runs.append((tag, res, errs))
    avg = lambda tag, k: {m: round(sum(x[k][m] for t, x, e in runs if t == tag) / NR, 1) for m in ('fps', 'heat')}
    L = {k[0]: avg('live', k[0]) for k in SC}; B = {k[0]: avg('branch', k[0]) for k in SC}
    for k in L: print('%-10s live %5.1f fps %5.1f heat | branch %5.1f fps %5.1f heat | d heat %+5.1f' % (k, L[k]['fps'], L[k]['heat'], B[k]['fps'], B[k]['heat'], B[k]['heat'] - L[k]['heat']), flush=True)
    json.dump({'throttle': 4, 'runs': runs, 'live': L, 'branch': B, 'pairs': 'staff~office, ent~hall, print~copy, prin~vp'}, open(OUT, 'w'), indent=2); print('wrote', OUT)
asyncio.run(main())
