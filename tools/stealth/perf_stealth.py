#!/workspace/pwenv/bin/python3
"""4x CPU: each takeover street walk + one street fight, branch vs live 2e63b0c. fps + heat (TaskDuration %/wall).
usage: perf_stealth.py   -> /workspace/fff-testenv/out/v6568/review_stealth/perf_4x.json"""
import asyncio, json, os, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parents[0] / 'hotelpull'))
import sk, chain, h
ROOT = HERE.parents[1]; LIVE = Path('/workspace/fff-testenv/live/index.html'); OUT = Path('/workspace/fff-testenv/out/v6568/review_stealth'); OUT.mkdir(parents=True, exist_ok=True)
WALKS = [('look', (620, 3360), (1200, 3360)), ('west', (1790, 2040), (1790, 2300)), ('west2', (1790, 2260), (1790, 2520)),
         ('cold', (1660, 960), (2120, 960)), ('paint', (330, 1070), (330, 1420)), ('waga', (2570, 3250), (2570, 2960)), ('waga2', (2480, 3180), (2480, 2880))]
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
async def loadwait():
    # 4x numbers only count when the 1-min load is quietly under 5 (a 6.0 dip mid-spike was poisoning pass 1)
    while os.getloadavg()[0] > 5: print('  load', os.getloadavg()[0], 'waiting', flush=True); await asyncio.sleep(20)
async def sample(g, secs=6):
    if not getattr(g, 'pcdp', None): g.pcdp = await g.ctx.new_cdp_session(g.pg); await g.pcdp.send('Performance.enable')
    await g.pg.evaluate(SAMPLER); m0 = {m['name']: m['value'] for m in (await g.pcdp.send('Performance.getMetrics'))['metrics']}; t0 = time.time()
    await g.wait(int(secs * 1000))
    m1 = {m['name']: m['value'] for m in (await g.pcdp.send('Performance.getMetrics'))['metrics']}; wall = time.time() - t0
    await g.pg.evaluate("window.__run=false"); ft = (await g.pg.evaluate("window.__ft"))[2:]
    return dict(fps=round(1000 * len(ft) / max(1, sum(ft)), 1) if ft else 0, heat=round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1))
async def tree(html, tag):
    h.INDEX = html; sk.G.serve_dir = str(ROOT); res = {}
    async with sk.G(out=str(OUT), throttle=4) as g:
        for i, (key, a, b) in enumerate(WALKS):
            await loadwait()
            if i: await g.pg.reload(); await g.wait(2200)
            await sk.boot(g, key, at=a); await g.wait(1500)
            await g.ev("W.path=[[%d,%d]];W.run=false;1" % b); await g.wait(300)
            res[key] = await sample(g, 6); print(' ', tag, key, res[key], flush=True)
        # one street fight: the smoker on Coin Laundry, from behind; sample the battle
        await loadwait(); await g.pg.reload(); await g.wait(2200); await sk.boot(g, 'west'); await g.ev(sk.LIVE)
        if tag == 'live':
            await g.ev("(function(){var f=(W.dgF||[]).filter(function(q){return q.crew==='nq_w1'})[0]; W.ryo.x=f.s.x; W.ryo.y=f.s.y-50; place(W.ryo,0); ambTap({x:f.s.x,y:f.s.y-26}); return 1})()")
        else:
            await chain.freeze(g); await chain.sneak(g, 'nq_w1_1')
        for j in range(40):
            if await g.ev("!!(FFF_UI.ST && FFF_UI.ST.inGame && FFF_UI.ST.b && FFF_UI.ST.phase!=='mull')"): break
            await g.skipall(1); await g.wait(300)
        await g.wait(1500); res['fight'] = await sample(g, 6); print(' ', tag, 'fight', res['fight'], flush=True)
    sk.G.serve_dir = None; return res
async def main():
    print('load', os.getloadavg(), flush=True)
    L = await tree(LIVE, 'live'); B = await tree(ROOT / 'index.html', 'branch')
    out = {'throttle': 4, 'live': L, 'branch': B, 'delta': {}}
    for k in L:
        out['delta'][k] = dict(fps_live=L[k]['fps'], fps=B[k]['fps'], heat_live=L[k]['heat'], heat=B[k]['heat'], heat_d=round(B[k]['heat'] - L[k]['heat'], 1))
        need = 55 if k == 'fight' else 50
        print('%-6s live %5.1f fps %5.1f heat | branch %5.1f fps %5.1f heat | d %+5.1f  %s' % (k, L[k]['fps'], L[k]['heat'], B[k]['fps'], B[k]['heat'], B[k]['heat'] - L[k]['heat'],
              'OK' if B[k]['fps'] >= need and B[k]['heat'] - L[k]['heat'] <= 5 else 'MISS'), flush=True)
    (OUT / 'perf_4x.json').write_text(json.dumps(out, indent=2)); print('wrote', OUT / 'perf_4x.json')
if __name__ == '__main__':
    asyncio.run(main())
