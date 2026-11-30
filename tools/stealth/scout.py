#!/workspace/pwenv/bin/python3
import asyncio, sys, json, os
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); import sk
from sk import h
async def main(keys, tag):
    for k in keys:
        async with h.Game(out=os.environ.get('SK_SHOTS', '/workspace/fff-testenv/out/v6568/stealth_shots')) as g:
            await sk.boot(g, k)
            f = await g.ev(sk.FOES); print(k, json.dumps(f)); 
            await g.ev("try{ var L=(W.dgF||[]).filter(function(o){return o.qsHold&&o.s&&o.s.el&&o.s.el.parentNode}); if(L.length){var cx=0,cy=0; L.forEach(function(o){cx+=o.s.x;cy+=o.s.y}); cx/=L.length; cy/=L.length; W.ryo.x=cx; W.ryo.y=cy+150; place(W.ryo,0); camera(true);} }catch(e){} 1")
            await g.wait(800); await g.shot('%s_%s' % (tag, k)); print('errs', g.errs[:3])
asyncio.run(main(sys.argv[2:], sys.argv[1]))
