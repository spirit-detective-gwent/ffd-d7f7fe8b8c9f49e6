#!/workspace/pwenv/bin/python3
"""one tree, 4x CPU throttle: walk fps + heat, hotel room fps, battle fps. usage: FFD_INDEX=index.html perf_one.py <label> <foe>"""
import asyncio, sys, json, os, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); import hz
from hz import h, ST
FPS = """()=>new Promise(r=>{var n=0,t0=performance.now(),last=t0,w=0;function f(t){n++;var d=t-last;last=t;if(d>25)w++;if(t-t0<5000)requestAnimationFrame(f);else r({fps:+(n/((t-t0)/1000)).toFixed(1),slow:w})}requestAnimationFrame(f)})"""
TAP = open(str(Path(__file__).resolve().parent / 'test_hotelambush.py')).read().split("TAP = ", 1)[1].split("\n", 1)[0] if False else None
async def metrics(cdp): return {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
async def main():
    label, foe = sys.argv[1], sys.argv[2]
    while os.getloadavg()[0] > 6: time.sleep(10)
    out = {'label': label, 'foe': foe}
    async with h.Game(out='/tmp/perf_shots') as g:
        await hz.boot(g, ST['cold'], 1890, 1060, foe=foe)
        cdp = await g.ctx.new_cdp_session(g.pg); await cdp.send('Performance.enable')
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        # walk along the frontage (test-only stepper), fps + heat
        await g.ev("window.__wk=setInterval(function(){ var t=Date.now()/1000, x=1700+Math.round(((t*60)%420)), y=1040; W.ryo.x=x; W.ryo.y=y; try{place(W.ryo,0); camera(true)}catch(e){} },50); 1")
        await g.wait(1500); m0 = await metrics(cdp); t0 = time.time()
        out['walk'] = await g.pg.evaluate(FPS)
        m1 = await metrics(cdp); out['heat'] = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / (time.time() - t0), 1)
        await g.ev("clearInterval(window.__wk); 1")
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
        # battle: real engage of the near crew
        await g.ev("W.ryo.x=1890; W.ryo.y=700; place(W.ryo,0); camera(true); 1"); await g.wait(1500)
        n0 = await g.ev("window.__ctxs.length")
        TOUCH = """(function(re){var L=(W.dgF||[]).filter(function(o){return re.test(o.crew)&&o.s&&o.s.el&&o.s.el.parentNode&&!o.gone}); if(!L.length) return null; var f=L[0]; W.ryo.x=f.s.x; W.ryo.y=f.s.y+22; place(W.ryo,0); camera(true); return f.key})(/^nq_c\\d$/)"""
        r = await g.ev(TOUCH); out['engage'] = r
        for i in range(30):
            if await g.ev("window.__ctxs.length") > n0 and await g.ev("document.getElementById('game').classList.contains('on')"): break
            await g.wait(500)
        await g.wait(2500); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        out['battle'] = await g.pg.evaluate(FPS)
        out['foes'] = await g.ev("(function(){var b=FFF_UI.ST.b; return b&&b.grp&&b.grp.length})()")
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
        out['errs'] = len(g.errs)
    print('PERF', json.dumps(out), flush=True)
asyncio.run(main())
