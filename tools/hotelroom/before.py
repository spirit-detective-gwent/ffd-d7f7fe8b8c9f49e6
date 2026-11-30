#!/workspace/pwenv/bin/python3
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import h
OUT = os.environ.get('OUT', '/workspace/fff-testenv/out/v6568/review_hotelroom')
async def main(tag):
    async with h.Game(out=OUT) as g:
        await g.boot(); await g.enter('hotel', 640, 600)
        print(await g.ev("(function(){var n=W.c2n&&W.c2n.nq; return [c2Room(), n&&[n.x,n.y], INT[W.inside.id].spots.map(function(s){return s.id+':'+s.r.join(',')})]})()"))
        await g.shot(tag + '_lobby')
        await g.ev("c2Go('hotel',[640,420,0])"); await g.wait(600)
        await g.shot(tag + '_lobby_desk')
asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else 'before'))
