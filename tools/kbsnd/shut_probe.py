import asyncio, sys, os, json
sys.path.insert(0, '/workspace/fff-testenv/live/tools/kboy')
from kb_h import *
async def main(root):
    async with async_playwright() as p:
        for k in range(2):
            b, ctx, pg = await open_game(p, root, mobile=True, dsf=3)
            cdp = await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            await J(pg, "FFF_HH.practice();1")
            for _ in range(80):
                if await J(pg, "FFF_HH.cur().st()") == 'play': break
                await pg.wait_for_timeout(100)
            await pg.wait_for_timeout(1500)
            r = await pg.evaluate("""()=>new Promise(res=>{var S=FFF_S2ARC,c0=S.cue,ct=[];S.cue=function(a,b){var t=performance.now();var r=c0.apply(this,arguments);ct.push([b,+(performance.now()-t).toFixed(1)]);return r};
              var fr=[],l=performance.now();function f(t){fr.push(+(t-l).toFixed(1));l=t;if(fr.length<40)requestAnimationFrame(f);else res({cue:ct,fr:fr})}
              requestAnimationFrame(function(t){l=t;var t0=performance.now();document.querySelector('#j6hh .hhx').click();ct.push(['click',+(performance.now()-t0).toFixed(1)]);requestAnimationFrame(f)})})""")
            print(os.path.basename(root.rstrip('/')), json.dumps(r)); await b.close()
asyncio.run(main(sys.argv[1]))
