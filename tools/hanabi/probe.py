#!/workspace/pwenv/bin/python3
import asyncio, os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib_hb import *
async def main():
    async with async_playwright() as p:
        srv = serve(m.PORT, os.environ['TREE']); errs = []
        b, ctx, pg = await boot(p, errs, ["window.FFF_TIER_FORCE='hi'"])
        st, crew = await setup(pg, 'ryo', False)
        print(await ev(pg, "JSON.stringify((window.__men||[]).map(function(f){return [f.s.el.style.backgroundImage.slice(0,90), f.s.el.style.filter, f.s.sheet, f.pal||f.v||null, Object.keys(f).join(',')]}))"))
        print(await ev(pg, "JSON.stringify(['c2_boso_walk','c2_bosoD_walk','c2_boso_hurt','c2_bosoD_hurt','c2_boso_map','c2_bosoD_map'].map(function(k){return k+'='+IMG[k]+' cols '+shCols(k)}))"))
        print(await ev(pg, "JSON.stringify({S:W.S,cam:W.cam,men:(window.__men||[]).map(function(f){var e=f.s.el,cs=getComputedStyle(e);return {tr:e.style.transform,w:e.style.width,h:e.style.height,cls:e.className,to:cs.transformOrigin,bs:e.style.backgroundSize,k:f.s.k,flip:f.s.flip,inner:e.innerHTML.slice(0,200)}}),ryo:{tr:W.ryo.el.style.transform,w:W.ryo.el.style.width,h:W.ryo.el.style.height,k:W.ryo.k}})"))
        await b.close()
asyncio.run(main())
