"""sun1-kboy perf: 4x CPU throttle, DPR 3, 390x844. Interleaved live vs branch. Usage: perf_kboy.py LIVE_ROOT BRANCH_ROOT OUT.json"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kb_h import *
LIVE, NEW, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
async def one(p, root, tag):
    b, ctx, pg = await open_game(p, root, mobile=True, dsf=3)
    cdp = await ctx.new_cdp_session(pg); r = {}
    await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    fp = pg.evaluate("window.__fps(1800)"); await J(pg, "FFF_HH.practice();1"); r['open_cold'] = await fp
    for _ in range(80):
        if await J(pg, "FFF_HH.cur().st()") == 'play': break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(1500); r['play'] = await pg.evaluate("window.__fps(6000)")
    await J(pg, "FFF_HH.cur().sys&&FFF_HH.cur().sys('start');1"); r['pause'] = await pg.evaluate("window.__fps(2000)"); await J(pg, "FFF_HH.cur().sys&&FFF_HH.cur().sys('start');1")
    await J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(1200)
    fp = pg.evaluate("window.__fps(1500)"); await J(pg, "[...document.querySelectorAll('#j6hh .hhres button')].find(b=>/Again/.test(b.textContent)).click();1"); r['again'] = await fp
    for _ in range(80):
        if await J(pg, "FFF_HH.cur().st()") == 'play': break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(800)
    fp = pg.evaluate("window.__fps(1300)"); await J(pg, "(document.querySelector('#j6hh .hhx')||{click:function(){}}).click();1"); r['shutoff'] = await fp
    await pg.wait_for_timeout(800); await J(pg, HUSH); r['world_after'] = await pg.evaluate("window.__fps(3000)")
    await b.close(); print(tag, json.dumps(r), flush=True); return r
async def main():
    res = {'live': [], 'kboy': []}
    async with async_playwright() as p:
        for i in range(2):
            for tag, root in (('live', LIVE), ('kboy', NEW)):
                while float(open('/proc/loadavg').read().split()[0]) >= 6: await asyncio.sleep(30)
                res[tag].append(await one(p, root, tag))
    json.dump(res, open(OUT, 'w'), indent=1)
asyncio.run(main())
