#!/workspace/pwenv/bin/python3
"""last-kill fps / heat at 4x CPU (Erik t1029u timing check): street last kill (short hold) and sub-boss last kill (big hold),
measured from the killing card through the hold, the ease back and the knock-back. usage: perf_lastkill.py <tree> [runs]"""
import asyncio, sys, json, statistics, functools, threading
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
TREE = sys.argv[1]; RUNS = int(sys.argv[2]) if len(sys.argv) > 2 else 3
sys.argv = [sys.argv[0], TREE]
import test_hitko as T
async def measure(pg, cdp, secs):
    m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    n0 = await pg.evaluate("()=>{window.__fc=0;window.__fon=1;(function k(){if(!window.__fon)return;window.__fc++;requestAnimationFrame(k)})();return performance.now()}")
    await pg.wait_for_timeout(int(secs * 1000))
    r = await pg.evaluate("()=>{window.__fon=0;return [window.__fc,performance.now()]}")
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    wall = (r[1] - n0) / 1000
    return r[0] / wall, 100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall
async def one(p, code, secs, kill_grp):
    b, pg, errs = await T.boot(p); cdp = await pg.context.new_cdp_session(pg); await cdp.send('Performance.enable')
    assert await T.fight(pg, code)
    if kill_grp: await T.ev(pg, "(function(){var b=FFF_UI.ST.b;(b.grp||[]).forEach(function(s){if(s!==b.s[1])s.hp=0});return 1})()")
    assert await T.to_play(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    await T.ev(pg, T.PLAY + "(%s)" % json.dumps({'hp': 2, 'v': 8})); r = await measure(pg, cdp, secs)
    await b.close(); return r
async def main():
    h = T.TS(('127.0.0.1', T.PORT), functools.partial(T.Q, directory=str(T.ROOT))); threading.Thread(target=h.serve_forever, daemon=True).start()
    res = {'last_street': [], 'last_mini': []}
    async with T.async_playwright() as p:
        for r in range(RUNS):
            res['last_street'].append(await one(p, "fight(['bully2'],false,{flv:1})", 4.0, True))
            res['last_mini'].append(await one(p, "fight(['mb_field'],false,{mini:'mb_field',flv:3})", 5.0, False))
    out = {k: {'fps': round(statistics.median([a for a, _ in v]), 1), 'heat': round(statistics.median([c for _, c in v]), 1)} for k, v in res.items()}
    print(json.dumps(out), flush=True)
if __name__ == '__main__': asyncio.run(main())
