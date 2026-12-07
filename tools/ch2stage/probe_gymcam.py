"""Probe: does FFF_SCAM.shot engage in the gym?"""
import sys; sys.path.insert(0, '/workspace/ch2-arrival-582/tools/ch2arr')
from lib2 import *
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot_hunt(p, port, 0)
        await J(pg, "(function(){var S=c2S();S.e.genji=0;S.e.chbGenji=0;S.qa=CQ.arrive;S.q[CQ.arrive]=0;c2QSync();c2Go('gym',[640,780,3]);return 1})()"); await pg.wait_for_timeout(1800)
        L(await J(pg, "JSON.stringify({still:(function(){try{return FFF_SCAM.still&&FFF_SCAM.still()}catch(e){return String(e)}})(),S:W.S,room:c2Room(),vw:W.vw,vh:W.vh,cut:W.cut,ryo:[W.ryo.x|0,W.ryo.y|0],vis:W.ryo.el.style.visibility})"))
        L(await J(pg, "String(FFF_SCAM.shot([W.ryo,W.aoi].filter(Boolean),{z:1.4,ms:600,f:1,gy:0.5}))")); await pg.wait_for_timeout(1000); await sh(pg, 'push')
        L(await J(pg, "JSON.stringify(FFF_SCAM.st.on)"))
        await b.close()
asyncio.run(main())
