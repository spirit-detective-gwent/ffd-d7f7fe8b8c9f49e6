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
        for pt in [(960,3330),(2690,3190),(1790,2290),(1880,875),(420,1170),(2400,2400),(3300,3360),(1320,880),(2340,1650),(2640,2380)]:
            await J(pg, "(function(){W.path=[];W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);try{camera(true)}catch(e){};return 1})()" % pt)
            await pg.wait_for_timeout(1500)
            lst = await J(pg, """JSON.stringify((W.ints||[]).filter(function(s){return s.el&&s.el.parentNode}).map(function(s){return [s.el.dataset.who||s.el.dataset.npc||'',Math.round(s.x),Math.round(s.y),s.el.className.replace(/\\s+/g,' ')]}))""")
            print('AT', pt, len(lst))
            for x in lst:
                if x[1] is not None and x[2] is not None and abs(x[1]-pt[0])<700 and abs(x[2]-pt[1])<700: print('   ', x)
        print('ERRS', errs)
        await b.close()
asyncio.run(main())
