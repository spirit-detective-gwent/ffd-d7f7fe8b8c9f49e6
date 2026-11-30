#!/workspace/pwenv/bin/python3
import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/out/v6568/hotelambush/tools/hotelambush')
import hz
async def main(tag):
    async with hz.h.Game(out=hz.OUT) as g:
        await hz.boot(g, hz.ST['cold'], 1890, 1060)
        info = await g.ev("(W.dgF||[]).filter(function(o){return /^nq_c/.test(o.crew)}).map(function(o){return [o.key,Math.round(o.s.x),Math.round(o.s.y),o.fa&&+o.fa.toFixed(2)]})")
        print('foes', info)
        for i,(x,y) in enumerate([(1890,1060),(1890,990)]):
            await g.ev("W.ryo.x=%d; W.ryo.y=%d; place(W.ryo,0); if(W.aoi){W.aoi.x=%d-60;W.aoi.y=%d+30;place(W.aoi,0)}; camera(true); 1"%(x,y,x,y)); await g.wait(800)
            await g.shot('%s_%d'%(tag,i))
asyncio.run(main(sys.argv[1]))
