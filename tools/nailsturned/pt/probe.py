#!/workspace/pwenv/bin/python3
import asyncio, json, os, sys
sys.path.insert(0, '/workspace/ch1build/run'); import speed
sys.path.insert(0, '/workspace/ch1build/run/pt')
from pt_lib import *
import pt_lib
from pathlib import Path
from playwright.async_api import async_playwright
SITE = os.environ.get('SITE', '/workspace/nails-turned/site'); OUTD = Path('/workspace/nails-turned/shots/survey'); OUTD.mkdir(parents=True, exist_ok=True); pt_lib.OUT = OUTD
errs = []
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, SITE, errs)
        pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
        pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
        await pg.touchscreen.tap(195, 420)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg); await J(pg, HUSH); await J(pg, "root.FFF_NO_TUT=1")
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 12); await close_menu(pg)
        await J(pg, "(function(){var S=c2S(),e=S.e;S.e.c2lMap=1;S.e.roam=1;S.e.called=1;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look','cq2_nq_west','cq2_nq_cold','cq2_nq_paint','cq2_nq_door','cq2_s2_waga'].forEach(function(q){S.q[q]=9});e.n13corner=1;e.nq=e.nq||{};e.nq.won=e.nq.won||{};e.nq.won.x3=1;save();return 1})()")
        for ex in sys.argv[1:]:
            print('>>', ex[:80]); print(await J(pg, ex))
        if os.environ.get('SHOT'): await shot(pg, os.environ['SHOT'])
        print('ERRS', errs)
        await b.close()
asyncio.run(main())
