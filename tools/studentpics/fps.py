#!/workspace/pwenv/bin/python3
"""v6568-studentpics: quick Front Gate fps check. Usage: fps.py <root> <out.json>
Windows (6 s each, rAF count): gate idle, and gate with a student dialogue line + painted bust up. 2 reps each."""
import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *
from srv import serve
ROOT, OUT = sys.argv[1], sys.argv[2]
JS = """()=>new Promise(r=>{var n=0,t0=performance.now(),last=t0,w=0,mx=0;function f(t){n++;var d=t-last;last=t;if(d>mx)mx=d;if(d>20)w++;if(t-t0<6000)requestAnimationFrame(f);else r({fps:+(n/((t-t0)/1000)).toFixed(1),long:w,maxMs:+mx.toFixed(1)})}requestAnimationFrame(f)})"""
async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, ROOT, errs)
        await boot(pg, cont=False); await pg.wait_for_timeout(9000)
        await ev(pg, HUSH); await ev(pg, "(function(){var o=document.getElementById('wintro');if(o)o.remove();try{cinBars(0)}catch(e){}return 1})()")
        res = {'where': await ev(pg, "(document.querySelector('.wloc,#wloc')||{}).textContent||''"), 'idle': [], 'dialog': []}
        for _ in range(2): res['idle'].append(await pg.evaluate(JS))
        await ev(pg, "scene(null,[SCENES.after.filter(function(r){return r[0]==='tut2'})[0]],function(){})"); await pg.wait_for_timeout(800)
        for _ in range(2): res['dialog'].append(await pg.evaluate(JS))
        res['errors'] = errs[:10]; json.dump(res, open(OUT, 'w'), indent=1); print(json.dumps(res))
        await b.close()
asyncio.run(main())
