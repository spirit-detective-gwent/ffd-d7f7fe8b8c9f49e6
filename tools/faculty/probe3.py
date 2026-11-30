import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/live/tools/faculty')
from fh import *
from playwright.async_api import async_playwright
ROOT = sys.argv[1]
async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        print(await J(pg, """JSON.stringify({lib:Object.keys(LIBG).length,art:Object.keys(ARTG).length,cafe:Object.keys(CAFG).length,fld:Object.keys(FLDG).length,gym:typeof GYMG!=='undefined'?Object.keys(GYMG).length:null,
          libsz:Object.keys(LIBG).map(function(k){var R=LIBG[k];return k+':'+(R.w||'')+'x'+(R.h||'')}).slice(0,12),
          ents:(typeof ENTS!=='undefined'?ENTS:(WORLD.ents||[])).filter(function(e){return e.b==='staff'}).map(function(e){return {id:e.id,at:e.at,out:e.out,r:e.r,side:e.side}}),
          bld:(WORLD.buildings||WORLD.bld||[]).filter(function(x){return JSON.stringify(x).indexOf('staff')>=0}).slice(0,3),
          hs:INT.hstaff?[INT.hstaff.w,INT.hstaff.h,INT.hstaff.n]:null, c1a:INT.c1a?[INT.c1a.w,INT.c1a.h]:null, hall:INT.hall?[INT.hall.w,INT.hall.h]:null,
          wkeys:Object.keys(WORLD)})"""))
        await b.close()
asyncio.run(main())
