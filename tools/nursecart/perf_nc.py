#!/workspace/pwenv/bin/python3
"""v6568-nursecart fps: nurse's office idle, and the cabinet -> cart walk + set-down + scene start. usage: perf_nc.py <worktree> <port> [cpu_rate] [reps]"""
import sys, json
from nclib import *
RATE = float(sys.argv[3]) if len(sys.argv) > 3 else 1; REPS = int(sys.argv[4]) if len(sys.argv) > 4 else 3
FPS_ON = "(function(){ window.__fp=[]; var l=0; window.__fpon=1; (function f(t){ if(!window.__fpon) return; if(l) window.__fp.push(t-l); l=t; requestAnimationFrame(f); })(performance.now()); return 1})()"
FPS_OFF = "(function(){ window.__fpon=0; var a=window.__fp.slice(1), n=a.length, s=a.reduce(function(x,y){return x+y},0); var sorted=a.slice().sort(function(x,y){return x-y}); return {fps: n? Math.round(1000*n/s*10)/10 : 0, p95: sorted.length? Math.round(sorted[Math.floor(sorted.length*0.95)]*10)/10 : 0, worst: sorted.length? Math.round(sorted[sorted.length-1]*10)/10 : 0, n:n}; })()"
async def main():
    h = serve(root, PORT); out = []
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p)
        cdp = await ctx.new_cdp_session(pg)
        for rep in range(REPS):
            await ev(pg, CLR); await ev(pg, SETUP); await go_nurse(pg)
            await ev(pg, "(function(){ W.ryo.x=205; W.ryo.y=300; place(W.ryo,0); return 1})()"); await pg.wait_for_timeout(800)
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': RATE})
            await ev(pg, FPS_ON); await pg.wait_for_timeout(2500); idle = await ev(pg, FPS_OFF)
            await ev(pg, "(function(){FFF_UI.ST.events.length=0; root.FFF_FAST_KIT=1; n9Cabinet(); root.FFF_FAST_KIT=0; return 1})()")
            await ev(pg, FPS_ON)
            for i in range(80):
                await pg.wait_for_timeout(100)
                if await ev(pg, "(FFF_UI.ST.events||[]).some(function(e){return /^world:act:/.test(e)})"): break
            await pg.wait_for_timeout(1200)
            walk = await ev(pg, FPS_OFF)
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
            out.append({'rep': rep, 'idle': idle, 'walk_setdown_scene': walk})
            print(json.dumps(out[-1]), flush=True)
            await ev(pg, "(function(){var o=document.getElementById('hsst'); if(o) o.remove(); return 1})()")
        print('errs', errs); await b.close()
    h.shutdown()
asyncio.run(main())
