"""perf_cheats: handheld fight fps + main-thread heat, live (origin/main) vs this branch, interleaved. Usage: perf_cheats.py LIVE_ROOT NEW_ROOT [runs]
The CPU holder (Glitch config, dbl 'e') fights an idle Ryo for ~20 s per run (its tell included: bar preloaded so it fires early); native and 4x CPU throttle."""
import asyncio, sys, json, statistics
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *; from srv import serve
LIVE, NEW = sys.argv[1], sys.argv[2]; RUNS = int(sys.argv[3]) if len(sys.argv) > 3 else 3
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception: return r
async def one(p, port, root, thr):
    errs = []; b, ctx, pg = await newpage(p, port, root, errs, save=SAVE0)
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await J(pg, "clearRoam();W.spawnT=1e12;1"); await J(pg, HUSH)
    await J(pg, "(function(){var h=FFF_HH.S();h.own=1;FFF_HH.play({foe:'jin',foeSt:2,me:'ryo',ch:'',dbl:'e',title:'PERF',onResult:function(){return []},onEnd:function(){}});return 1})()")
    for i in range(40):
        await pg.wait_for_timeout(500)
        if await J(pg, "FFF_HH.cur()&&FFF_HH.cur().G.phase()") == 'fight': break
    await J(pg, "(function(){var pe=FFF_HH.cur().G._pe();pe[1].meter=62;return 1})()")
    cdp = await ctx.new_cdp_session(pg)
    if thr > 1: await cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
    await cdp.send('Performance.enable')
    await pg.evaluate("()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}")
    m0 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
    # keep Ryo alive and swinging a little, so the CPU keeps fighting
    for i in range(20):
        await J(pg, "(function(){var P=FFF_HH.cur().G._pe()[0];P.hp=P.max;return 1})()"); await pg.wait_for_timeout(1000)
    m1 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
    ft = await pg.evaluate("window.__run=false;window.__ft"); ft = ft[3:]
    wall = m1['Timestamp'] - m0['Timestamp']
    fps = 1000 * len(ft) / sum(ft); heat = 100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall
    await b.close(); return fps, heat, errs
async def main():
    pl, pn = serve(LIVE), serve(NEW)
    res = {}
    async with async_playwright() as p:
        for r in range(RUNS):
            for thr in (1, 4):
                for nm, port, root in (('live', pl, LIVE), ('new', pn, NEW)):
                    fps, heat, errs = await one(p, port, root, thr); res.setdefault((nm, thr), []).append((fps, heat)); print(nm, 'x%d' % thr, 'run', r, 'fps %.1f heat %.1f' % (fps, heat), errs[:2], flush=True)
    for thr in (1, 4):
        for nm in ('live', 'new'):
            v = res[(nm, thr)]; print('MEDIAN', nm, 'x%d' % thr, 'fps %.1f' % statistics.median(a for a, b in v), 'heat %.1f' % statistics.median(b for a, b in v))
        print('DELTA heat x%d: %+.1f' % (thr, statistics.median(b for a, b in res[('new', thr)]) - statistics.median(b for a, b in res[('live', thr)])))
asyncio.run(main())
