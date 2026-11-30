#!/workspace/pwenv/bin/python3
import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/out/v6568/hotelambush/tools/hotelambush')
import hz
tag = sys.argv[1] if len(sys.argv) > 1 else 'door_before'
async def main():
    async with hz.h.Game(out=hz.OUT) as g:
        extra = hz.ST['paint'].replace("won:{udon:1,west:1,hotel:1}", "won:{udon:1,west:1,hotel:1,wall:1}") + " st.q.cq2_nq_paint=9; st.q.cq2_nq_door=0; st.qa='cq2_nq_door';"
        await hz.boot(g, extra, 330, 1060)
        print(await g.ev("JSON.stringify({g:Object.keys(W.c2baseGuards||{}).map(function(k){var q=W.c2baseGuards[k]; return [k,q&&Math.round(q.x),q&&Math.round(q.y),q&&q.el&&q.el.style.visibility]}), dgF:(W.dgF||[]).filter(function(o){return o.s&&o.s.x<700&&o.s.y<1100&&o.s.y>700}).map(function(o){return [o.key,o.id,Math.round(o.s.x),Math.round(o.s.y)]}), npcs:(typeof FFF_NQ.NPC!=='undefined')?1:0, q:[c2S().qa, c2S().q.cq2_nq_door]})"))
        await g.shot(tag + '_stealth')
asyncio.run(main())
