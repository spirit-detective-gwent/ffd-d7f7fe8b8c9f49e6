#!/workspace/pwenv/bin/python3
"""v6568-hhch2 perf, live vs branch, interleaved: the five customer rooms + the town street + the Neon Game Center.
fps at 1x and 4x CPU throttle; heat = main-thread busy % (TaskDuration / wall) at 4x. usage: perf_hhch2.py LIVE_TREE BRANCH_TREE OUT.json [reps]"""
import asyncio, sys, json, os, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix')); import h
LIVE, BR, OUT = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]; REPS = int(sys.argv[4]) if len(sys.argv) > 4 else 2
SPOTS = [('town', 'town', 1500, 1600), ('gekko', 'gekko', 500, 700), ('waga', 'waga', 800, 760), ('udon', 'udon', 800, 700), ('ramen', 'ramen', 500, 560), ('izak', 'izak', 900, 760), ('gc', 'gc', 650, 420)]
SAMPLER = """()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"""
def fps(ft): ft = ft[2:]; return round(1000 * len(ft) / sum(ft), 1) if ft else 0
async def one(tree, thr):
    h.INDEX = tree / 'index.html'
    async with h.Game(out='/tmp/hhch2_perf_shots') as g:
        await g.boot(); await g.ev("SAVE.hh={own:1,tip:1,beat:{sota:1,rin:1,kaito:1,haru:1,yuto:1,glitch:1}}; try{FFF_HH.S()}catch(e){}; try{FFF_S2P6.setStg('ramen')}catch(e){}; save(); 1")
        cdp = await g.ctx.new_cdp_session(g.pg); await cdp.send('Performance.enable'); res = {}
        if thr > 1: await cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
        for name, k, x, y in SPOTS:
            await g.go(k, x, y); await g.wait(1800); await g.hush()
            n = await g.ev("(W.hhS||[]).filter(function(q){return q.s.el&&q.s.el.parentNode}).length")
            m0 = {q['name']: q['value'] for q in (await cdp.send('Performance.getMetrics'))['metrics']}; t0 = time.time()
            await g.pg.evaluate(SAMPLER); await g.wait(6000); ft = await g.pg.evaluate("()=>{window.__run=false;return window.__ft}")
            m1 = {q['name']: q['value'] for q in (await cdp.send('Performance.getMetrics'))['metrics']}; wall = time.time() - t0
            res[name] = {'fps': fps(ft), 'heat': round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1), 'hh': n}
        res['errs'] = g.errs[:3]
    return res
async def main():
    out = []
    for thr in (1, 4):
        for rep in range(REPS):
            for tag, tree in (('live', LIVE), ('branch', BR)):
                while os.getloadavg()[0] > 6: time.sleep(15)
                r = await one(tree, thr); out.append({'tag': tag, 'thr': thr, 'rep': rep, **r}); print(json.dumps(out[-1]), flush=True)
                json.dump(out, open(OUT, 'w'), indent=1)
    # summary: mean per spot
    S = {}
    for o in out:
        for name, *_ in SPOTS:
            S.setdefault((o['thr'], name, o['tag']), []).append(o[name])
    print('\nspot          thr  live fps/heat     branch fps/heat')
    for thr in (1, 4):
        for name, *_ in SPOTS:
            L, B = S[(thr, name, 'live')], S[(thr, name, 'branch')]
            f = lambda a, k: round(sum(x[k] for x in a) / len(a), 1)
            print(f'{name:12s} {thr}x   {f(L, "fps"):5} / {f(L, "heat"):5}   {f(B, "fps"):5} / {f(B, "heat"):5}   (hh {B[0]["hh"]})')
asyncio.run(main())
