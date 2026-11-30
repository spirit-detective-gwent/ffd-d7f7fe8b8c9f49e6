#!/workspace/pwenv/bin/python3
"""quick battle fps / heat: 4x CPU throttle, a fight turn with a plain hit then a group KO, plus 4 s idle.
usage: perf_hitko.py <tree> [runs]. fps = rAF count / s (median of runs); heat = main-thread TaskDuration / wall."""
import asyncio, sys, json, statistics
sys.argv = [sys.argv[0]] + sys.argv[1:]
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
TREE = sys.argv[1]; RUNS = int(sys.argv[2]) if len(sys.argv) > 2 else 3
sys.argv = [sys.argv[0], TREE]
import test_hitko as T  # serves TREE (main() is guarded below)
import functools, threading
async def measure(pg, cdp, secs):
    m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    n0 = await pg.evaluate("()=>{window.__fc=0;window.__fon=1;(function k(){if(!window.__fon)return;window.__fc++;requestAnimationFrame(k)})();return performance.now()}")
    await pg.wait_for_timeout(int(secs * 1000))
    r = await pg.evaluate("()=>{window.__fon=0;return [window.__fc,performance.now()]}")
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    wall = (r[1] - n0) / 1000
    return r[0] / wall, 100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall
async def main():
    h = T.TS(('127.0.0.1', T.PORT), functools.partial(T.Q, directory=str(T.ROOT))); threading.Thread(target=h.serve_forever, daemon=True).start()
    res = {'idle': [], 'hit': [], 'ko': []}
    async with T.async_playwright() as p:
        for r in range(RUNS):
            b, pg, errs = await T.boot(p); cdp = await pg.context.new_cdp_session(pg); await cdp.send('Performance.enable')
            assert await T.fight(pg, "fight(['bully1','bully2','bully3','bully4'],false,{flv:1})")
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            await pg.wait_for_timeout(1500); res['idle'].append(await measure(pg, cdp, 4))
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1}); assert await T.to_play(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            await T.ev(pg, T.PLAY + "(%s)" % json.dumps({'hp': 12, 'v': 3})); res['hit'].append(await measure(pg, cdp, 2.5))
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1}); assert await T.to_play(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            await T.ev(pg, T.PLAY + "(%s)" % json.dumps({'hp': 2, 'v': 4})); res['ko'].append(await measure(pg, cdp, 3.5))
            await b.close()
    out = {k: {'fps': round(statistics.median([a for a, _ in v]), 1), 'heat': round(statistics.median([c for _, c in v]), 1)} for k, v in res.items()}
    print(json.dumps(out), flush=True)
asyncio.run(main())
