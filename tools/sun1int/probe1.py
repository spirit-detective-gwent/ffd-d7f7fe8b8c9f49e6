import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/live/tools/sun1int'); from pt_lib import *
from playwright.async_api import async_playwright
ROOT = sys.argv[1]
async def main():
    port = serve(ROOT); errs = []
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, errs)
        await shot(pg, 'probe_title')
        print(await J(pg, "JSON.stringify({v:(document.querySelector('#title .vtag')||{}).textContent,b:window.FFF_BUILD})"))
        await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(800)
        await pg.evaluate("WORLD_API.enter(false)"); await pg.wait_for_timeout(2500)
        await shot(pg, 'probe_after_enter')
        for k in range(8):
            ok, taps = await tap_through(pg, 40)
            print(k, taps[-12:], await health(pg)); await shot(pg, 'probe_k%d' % k)
            if not taps: break
        print('errs', errs[:5])
        await b.close()
asyncio.run(main())
